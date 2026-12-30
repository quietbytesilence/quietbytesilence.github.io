#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
BT="${BT:-${ANDROID_HOME}/build-tools/35.0.0}"
JAR="${JAR:-${ANDROID_HOME}/platforms/android-35/android.jar}"
: "${IGAPO_KEY:?caminho do certificado PKCS12}" "${IGAPO_PASS:?arquivo com a senha}"
BUILD="$(mktemp -d)"
trap 'rm -rf "$BUILD"' EXIT
mkdir "$BUILD/classes"
"$BT/aapt2" compile --dir res -o "$BUILD/res.zip"
"$BT/aapt2" link -o "$BUILD/unsigned.apk" -I "$JAR" --manifest AndroidManifest.xml -A assets "$BUILD/res.zip"
java com.sun.tools.javac.Main -source 8 -target 8 -bootclasspath "$JAR:$BT/core-lambda-stubs.jar" -d "$BUILD/classes" src/br/com/quietbyte/igapo/MainActivity.java
"$BT/d8" --lib "$JAR" --min-api 26 --output "$BUILD" "$BUILD"/classes/br/com/quietbyte/igapo/*.class
(cd "$BUILD" && zip -q unsigned.apk classes.dex)
"$BT/zipalign" -f -p 4 "$BUILD/unsigned.apk" "$BUILD/aligned.apk"
"$BT/apksigner" sign --ks "$IGAPO_KEY" --ks-pass "file:$IGAPO_PASS" --out "$BUILD/Igapo.apk" "$BUILD/aligned.apk"
"$BT/apksigner" verify --verbose --print-certs "$BUILD/Igapo.apk"
cp "$BUILD/Igapo.apk" "${OUT:-Igapo.apk}"
