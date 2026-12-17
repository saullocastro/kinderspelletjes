package nl.wiebelwoud.app;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final int FOTO = 7;
    private WebView web;
    private ValueCallback<Uri[]> gekozen;
    private TextToSpeech tts;
    private volatile boolean ready = false;

    public class Bridge {
        @JavascriptInterface public void zeg(String t) { if (ready) tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "w"); }
        @JavascriptInterface public void stil() { if (ready) tts.stop(); }
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        tts = new TextToSpeech(getApplicationContext(), new TextToSpeech.OnInitListener() {
            @Override public void onInit(int s) {
                if (s != TextToSpeech.SUCCESS) return;
                int r = tts.setLanguage(new Locale("nl", "NL"));
                ready = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
                tts.setSpeechRate(0.95f);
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
        web.setBackgroundColor(0xFFBFE8EE);
        web.addJavascriptInterface(new Bridge(), "Android");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }
    @Override public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override protected void onActivityResult(int vraag, int antwoord, Intent data) {
        super.onActivityResult(vraag, antwoord, data);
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
    @Override protected void onPause() { super.onPause(); if (ready) tts.stop(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { if (tts != null) tts.shutdown(); web.destroy(); super.onDestroy(); }
}
