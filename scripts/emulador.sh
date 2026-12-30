#!/usr/bin/env bash
# Instala la versión de prueba en el emulador, la abre y toca «Jugar».
set -euo pipefail
app=com.isramorante.aprendizmago.prueba
mkdir -p emulador
adb install -r salida/*-prueba.apk
adb logcat -c
adb shell am start -W -n "$app/com.isramorante.aprendizmago.MainActivity"
sleep 40
foto() { adb exec-out screencap -p > "emulador/$1.png"; }
foto 1-portada
adb shell dumpsys package com.google.android.webview | grep versionName | head -1 || true
# Al terminar la entrada animada, Jugar queda a la derecha del centro
read -r ancho alto <<< "$(adb shell wm size | sed 's/.*: //; s/x/ /')"
adb shell input tap $((ancho * 65 / 100)) $((alto * 39 / 100))
sleep 12
foto 2-despues-de-jugar
# Lee el texto que el niño ve dentro de la app para confirmar que cargó de verdad
adb forward tcp:9222 "localabstract:webview_devtools_remote_$(adb shell pidof "$app" | tr -d '\r')"
node scripts/leer-pantalla.mjs 'llamas'
adb logcat -d > emulador/logcat.txt
adb shell pidof "$app" > /dev/null || { echo 'La app se cerró'; exit 1; }
if grep -E "FATAL EXCEPTION|Uncaught (Reference|Type|Syntax)Error" emulador/logcat.txt; then echo 'La app tuvo errores'; exit 1; fi
if cmp -s emulador/1-portada.png emulador/2-despues-de-jugar.png; then echo 'La pantalla no reaccionó al toque'; exit 1; fi
