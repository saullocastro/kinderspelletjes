package nl.wiebelwoud.app;

import android.app.Activity;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.DocumentsContract;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final int FOTO = 7, TEKENING = 8;
    private WebView web;
    private ValueCallback<Uri[]> gekozen;
    private TextToSpeech tts;
    private volatile boolean gestart = false;             // de spraakmotor is klaar om te kiezen
    private volatile String taal = "nl-NL";               // de taal van het spel; de app zegt het als die verandert
    private volatile boolean ready = false;
    private int nachtBits;

    public class Bridge {
        @JavascriptInterface public void zeg(String t) { if (ready) tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "w"); }
        @JavascriptInterface public void stil() { if (ready) tts.stop(); }
        // De taal van het spel. Mag ook komen voordat de spraakmotor klaar is.
        @JavascriptInterface public void taal(String t) { if (!isTaal(t) || t.equals(taal)) return; taal = t; if (gestart) kiesStem(); }
        // Is er een stem voor deze taal? 0 = ja, 1 = de stem moet nog worden opgehaald, 2 = nee, -1 = nog niet bekend
        @JavascriptInterface public int stem(String t) { return !isTaal(t) ? 2 : !gestart ? -1 : stand(tts.isLanguageAvailable(Locale.forLanguageTag(t))); }
        // Eén woord uit een andere taal. De spraakmotor onthoudt de taal per zin, dus daarna kan de eigen taal meteen terug.
        @JavascriptInterface public void zegIn(String t, String anders) {
            if (!gestart || stem(anders) != 0) return;
            synchronized (MainActivity.this) { tts.setLanguage(Locale.forLanguageTag(anders)); tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "w"); kiesStem(); }
        }
        // Staat de tablet op donker? De WebView zegt dat niet zelf, omdat de app een licht thema heeft.
        @JavascriptInterface public boolean nacht() { return systeemNacht(); }
        // Onthoudt de keuze (1 donker, 0 licht, -1 zoals de tablet), zodat de app de volgende keer meteen met de goede kleur opent
        @JavascriptInterface public void achter(int keuze, final boolean donker) {
            getPreferences(MODE_PRIVATE).edit().putInt("keuze", keuze).apply();
            runOnUiThread(new Runnable() { @Override public void run() { web.setBackgroundColor(donker ? 0xFF12232A : 0xFFBFE8EE); } });
        }
        // Tijdens een spel gaat het scherm niet uit, op het beginscherm wel
        @JavascriptInterface public void wakker(final boolean aan) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (aan) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }

        // Bewaart een tekening. Vanaf Android 10 direct in Downloads/Wiebelwoud, zonder toestemming.
        // Op oudere tablets kies je zelf een plek.
        @JavascriptInterface public void bewaar(String naam, String tekst) {
            bewaarBestand(naam, tekst.getBytes(java.nio.charset.Charset.forName("UTF-8")), "image/svg+xml");
        }

        // Hetzelfde voor een PNG, zoals een diploma. De inhoud komt als base64.
        @JavascriptInterface public void bewaarPlaatje(String naam, String base64) {
            byte[] b;
            try { b = android.util.Base64.decode(base64, android.util.Base64.DEFAULT); } catch (IllegalArgumentException e) { meld("fout"); return; }
            bewaarBestand(naam, b, "image/png");
        }

        private void bewaarBestand(String naam, byte[] b, final String soort) {
            final String n = naam.replaceAll("[^A-Za-z0-9._-]", "-");
            if (Build.VERSION.SDK_INT >= 29) {
                Uri u = null;
                try {
                    ContentValues v = new ContentValues();
                    v.put("_display_name", n);
                    v.put("mime_type", soort);
                    v.put("relative_path", "Download/Wiebelwoud");
                    v.put("is_pending", 1);
                    u = getContentResolver().insert(Uri.parse("content://media/external/downloads"), v);
                    schrijf(u, b);
                    v = new ContentValues();
                    v.put("is_pending", 0);
                    getContentResolver().update(u, v, null, null);
                    meld("map");
                    return;
                } catch (Exception e) {
                    if (u != null) try { getContentResolver().delete(u, null, null); } catch (RuntimeException f) { }
                }
            }
            try (OutputStream o = new FileOutputStream(wacht())) { o.write(b); } catch (IOException e) { meld("fout"); return; }
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(soort).putExtra(Intent.EXTRA_TITLE, n);
                    try { startActivityForResult(i, TEKENING); } catch (RuntimeException e) { meld("fout"); }
                }
            });
        }
    }

    private File wacht() { return new File(getCacheDir(), "tekening.svg"); }

    private void schrijf(Uri u, byte[] b) throws IOException {
        if (u == null) throw new IOException("geen plek");
        try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) {
            if (o == null) throw new IOException("geen plek");
            o.write(b);
        }
    }

    // Vertelt het spel hoe het bewaren ging: map, ok, nee of fout
    private void meld(final String hoe) {
        runOnUiThread(new Runnable() {
            @Override public void run() { if (web != null) web.evaluateJavascript("window.bewaard&&bewaard('" + hoe + "')", null); }
        });
    }

    private void bewaarGekozen(final Uri u) {
        new Thread(new Runnable() {
            @Override public void run() {
                try (InputStream in = new FileInputStream(wacht())) {
                    ByteArrayOutputStream o = new ByteArrayOutputStream();
                    byte[] d = new byte[8192];
                    for (int n; (n = in.read(d)) > 0; ) o.write(d, 0, n);
                    schrijf(u, o.toByteArray());
                    meld("ok");
                } catch (IOException | RuntimeException e) {
                    try { DocumentsContract.deleteDocument(getContentResolver(), u); } catch (Exception f) { }
                    meld("fout");
                }
            }
        }).start();
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        tts = new TextToSpeech(getApplicationContext(), new TextToSpeech.OnInitListener() {
            @Override public void onInit(int s) {
                if (s != TextToSpeech.SUCCESS) return;
                tts.setSpeechRate(0.95f);
                gestart = true;
                kiesStem();
            }
        });
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        // Nodig voor het fotoalbum: laat de foto's van de tablet kiezen. Hiervoor is geen toestemming nodig.
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (gekozen != null) gekozen.onReceiveValue(null);
                gekozen = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try { startActivityForResult(i, FOTO); } catch (RuntimeException e) { gekozen.onReceiveValue(null); gekozen = null; }
                return true;
            }
        });
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        int keuze = getPreferences(MODE_PRIVATE).getInt("keuze", -1);
        nachtBits = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        web.setBackgroundColor(keuze == 1 || (keuze != 0 && systeemNacht()) ? 0xFF12232A : 0xFFBFE8EE);
        web.addJavascriptInterface(new Bridge(), "Android");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }
    private boolean systeemNacht() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }
    // De tablet gaat van licht naar donker of terug
    @Override public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        int n = c.uiMode & Configuration.UI_MODE_NIGHT_MASK;   // draaien of een toetsenbord telt niet
        if (n == nachtBits) return;
        nachtBits = n;
        if (web != null) web.evaluateJavascript("window.nachtVeranderd&&nachtVeranderd()", null);
    }
    @Override public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override protected void onActivityResult(int vraag, int antwoord, Intent data) {
        super.onActivityResult(vraag, antwoord, data);
        if (vraag == TEKENING) {
            if (antwoord == RESULT_OK && data != null && data.getData() != null) bewaarGekozen(data.getData()); else meld("nee");
            return;
        }
        if (vraag != FOTO || gekozen == null) return;
        Uri[] uit = null;
        if (antwoord == RESULT_OK && data != null) {
            ClipData c = data.getClipData();
            if (c != null) { uit = new Uri[c.getItemCount()]; for (int i = 0; i < uit.length; i++) uit[i] = c.getItemAt(i).getUri(); }
            else if (data.getData() != null) uit = new Uri[] { data.getData() };
        }
        gekozen.onReceiveValue(uit);
        gekozen = null;
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.terug&&terug()", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); }
        });
    }
    private static boolean isTaal(String t) { return t != null && t.matches("[a-z]{2}-[A-Z]{2}"); }
    private static int stand(int r) { return r == TextToSpeech.LANG_MISSING_DATA ? 1 : r == TextToSpeech.LANG_NOT_SUPPORTED ? 2 : 0; }
    // Een stem van een andere taal leest alles verkeerd voor, dus dan liever geen stem
    private synchronized void kiesStem() { ready = stand(tts.setLanguage(Locale.forLanguageTag(taal))) == 0; }

    @Override protected void onPause() { super.onPause(); if (ready) tts.stop(); web.onPause(); web.pauseTimers(); }
    @Override protected void onResume() { super.onResume(); web.resumeTimers(); web.onResume(); }
    @Override protected void onDestroy() { if (tts != null) tts.shutdown(); web.destroy(); super.onDestroy(); }
}
