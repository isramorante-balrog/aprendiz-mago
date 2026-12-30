#!/usr/bin/env bash
# Instala la versión de prueba en el emulador, la abre y toca «Jugar».
set -euo pipefail
app=com.isramorante.aprendizmago.prueba
mkdir -p emulador
adb install -r salida/*-prueba.apk
adb logcat -c
adb shell am start -W -n "$app/com.isramorante.aprendizmago.MainActivity"
sleep 20
foto() { adb exec-out screencap -p > "emulador/$1.png"; }
adb shell dumpsys package com.google.android.webview | grep versionName | head -1 || true
# La entrada animada tarda distinto en cada emulador: se espera a que aparezca Jugar
adb forward tcp:9222 "localabstract:webview_devtools_remote_$(adb shell pidof "$app" | tr -d '\r')"
punto=$(node scripts/tocar-pantalla.mjs 'Jugar')
sleep 3
foto 1-portada
read -r x y <<< "$punto"
adb shell input tap "$x" "$y"
sleep 12
foto 2-despues-de-jugar
# Lee el texto que el niño ve dentro de la app para confirmar que cargó de verdad
node scripts/leer-pantalla.mjs 'llamas'
adb logcat -d > emulador/logcat.txt
adb shell pidof "$app" > /dev/null || { echo 'La app se cerró'; exit 1; }
if grep -E "FATAL EXCEPTION|Uncaught (Reference|Type|Syntax)Error" emulador/logcat.txt; then echo 'La app tuvo errores'; exit 1; fi
if cmp -s emulador/1-portada.png emulador/2-despues-de-jugar.png; then echo 'La pantalla no reaccionó al toque'; exit 1; fi
