#!/usr/bin/env bash
# Nodig (Ubuntu): aapt apksigner zipalign dalvik-exchange libandroid-23-java android-framework-res en een JDK
# Gebruik: KEYSTORE=pad/naar/key.jks KEYPASS=wachtwoord ./build_apk.sh
set -euo pipefail
cd "$(dirname "$0")"
: "${KEYSTORE:?Zet KEYSTORE op je sleutelbestand}" "${KEYPASS:?Zet KEYPASS op het wachtwoord}"
export KEYPASS
J=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
# Nieuwere namen voor het manifest: android:appCategory (nodig voor Android Auto) bestaat nog niet in android-23
R=${ANDROID_RES:-/usr/share/android-framework-res/framework-res.apk}
python3 build.py
T=$(mktemp -d); mkdir "$T/obj" "$T/dex"
javac -nowarn -source 8 -target 8 -bootclasspath "$J" -d "$T/obj" android/java/nl/wiebelwoud/app/MainActivity.java
dalvik-exchange --dex --min-sdk-version=21 --output="$T/dex/classes.dex" "$T/obj"
aapt package -f -M android/AndroidManifest.xml -S android/res -A android/assets -I "$R" -F "$T/u.apk"
(cd "$T/dex" && aapt add ../u.apk classes.dex)
zipalign -f -p 4 "$T/u.apk" "$T/a.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out release/Wiebelwoud.apk "$T/a.apk"
# Zonder deze twee staat de app niet op het scherm van de auto
M=$(aapt dump xmltree release/Wiebelwoud.apk AndroidManifest.xml)
grep -q 'appCategory.*0x0$' <<< "$M" && grep -q 'category.CAR_LAUNCHER"' <<< "$M" || { echo "Het manifest mist appCategory of CAR_LAUNCHER"; exit 1; }
apksigner verify release/Wiebelwoud.apk && echo "Klaar: release/Wiebelwoud.apk"
