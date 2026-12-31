# Runbook de Aprendiz de Mago

Comandos para **PowerShell 7 (`pwsh`)**, desde la carpeta del repositorio. Sigue las fases en orden y no pases de un punto **STOP & VERIFY** sin comprobar lo que pide.

| Fase | Para qué | Cambia algo público |
|---|---|---|
| 1 | Preparar la computadora | No |
| 2 | Probar | No |
| 3 | Compilar el APK de prueba | No |
| 4 | Guardar la llave de firma en GitHub (una sola vez) | No |
| 5 | Preparar la versión | No |
| 6 | Publicar | **Sí** |
| 7 | Comprobar lo publicado | No |
| 8 | Grabar voces nuevas (solo si cambias textos) | No |
| 9 | Arreglar o agregar música | No |
| 10 | Cambiar un modelo en 3D | No |

---

## Fase 1. Preparar la computadora

```powershell
winget install --id OpenJS.NodeJS --exact
winget install --id Microsoft.OpenJDK.21 --exact
winget install --id Google.AndroidStudio --exact
winget install --id GitHub.cli --exact
```

- `--id`: nombre exacto del paquete.
- `--exact`: evita instalar otro con nombre parecido.

Abre Android Studio una vez y, en *SDK Manager*, instala **Android SDK Platform 37** y **Build-Tools 37**. Después:

```powershell
git clone https://github.com/isramorante-balrog/aprendiz-mago.git
Set-Location -Path .\aprendiz-mago
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
npm ci
```

- `-Path`: carpeta a la que entras.
- `$env:ANDROID_HOME`: dónde está el SDK; vale solo para esta ventana.
- `npm ci`: instala exactamente las versiones de `package-lock.json`.

**Resultado esperado:** `added … packages` y `found 0 vulnerabilities`.

> **STOP & VERIFY:** confirma que `node --version` empieza con `v24` o mayor y que `java -version` dice `21` antes de seguir.

---

## Fase 2. Probar

```powershell
npm test
npm run build
npm run dev
```

**Resultado esperado:**

- `npm test`: `Test Files 3 passed` y ningún `failed`.
- `npm run build`: `✓ built in …`, sin errores de TypeScript.
- `npm run dev`: una dirección `http://localhost:5173/` que abres en el navegador. Ciérralo con `Ctrl+C`.

Prueba completa opcional, en la que un robot juega todas las lecciones:

```powershell
npm install --global playwright
playwright install chromium
$env:NODE_PATH = (npm root --global)
node scripts/qa.mjs --lecciones 1-1,2-3,8-1
node scripts/qa.mjs --misiones
```

- `--lecciones`: lista separada por comas; sin ella juega las 117.
- `--misiones`: en lugar de lecciones, juega las 16 misiones de números, los 12 exámenes y las 7 pruebas para abrir un mundo (dos minutos). Acepta una lista, por ejemplo `--misiones cien,num3,mundo2,salto4`.
- `--url`: usa un servidor de Vite ya encendido en lugar de abrir uno.
- `--parte 1/4`: juega solo la primera de cuatro partes.
- `--capturas <carpeta>`: en lugar de jugar, guarda una imagen de cada mecánica.

**Resultado esperado:** `Lecciones completadas: 3` y `Sin errores`.

> **STOP & VERIFY:** confirma `0` pruebas fallidas y el texto `✓ built in` antes de compilar.

---

## Fase 3. Compilar el APK de prueba

```powershell
npx cap sync android
Set-Location -Path .\android
.\gradlew.bat assembleDebug
Set-Location -Path ..
Get-Item -Path .\android\app\build\outputs\apk\debug\app-debug.apk
```

- `cap sync android`: copia `dist/` y los plugins al proyecto de Android.
- `assembleDebug`: compila la versión de prueba. Se instala como **Mago (prueba)** junto a la oficial y no toca su progreso.

**Resultado esperado:** `BUILD SUCCESSFUL` y un archivo de varios MB.

Con el teléfono conectado y la depuración USB activa:

```powershell
& "$env:ANDROID_HOME\platform-tools\adb.exe" install -r .\android\app\build\outputs\apk\debug\app-debug.apk
```

- `-r`: reemplaza la versión anterior y conserva sus datos.

> **STOP & VERIFY:** confirma que la app abre, que **se oye la voz en español** y que una lección termina con su moneda de plata.

---

## Fase 4. Guardar la llave de firma en GitHub (una sola vez)

Android solo acepta una actualización firmada con la **misma llave** que la versión instalada. La llave y su contraseña están en los archivos del proyecto, en `aprendiz-mago/firma/`:

- `aprendiz-mago.jks`
- `keystore.properties`

Guarda una copia en un lugar seguro. **Si se pierde, nadie podrá actualizar sin desinstalar y perder el progreso. Nunca la subas al repositorio.**

```powershell
$Llave = 'C:\ruta\segura\aprendiz-mago.jks'
gh auth login
[Convert]::ToBase64String([IO.File]::ReadAllBytes($Llave)) | gh secret set MAGO_KEYSTORE_BASE64 --repo isramorante-balrog/aprendiz-mago
gh secret set MAGO_KEYSTORE_PASSWORD --repo isramorante-balrog/aprendiz-mago
gh secret list --repo isramorante-balrog/aprendiz-mago
```

- `$Llave`: ruta de tu copia de la llave.
- `gh secret set <nombre>`: guarda un secreto cifrado. El segundo comando pregunta el valor: pega el que está después de `MAGO_KEYSTORE_PASSWORD=` en `keystore.properties`.
- `--repo`: repositorio donde se guarda.

**Resultado esperado:** la lista muestra `MAGO_KEYSTORE_BASE64` y `MAGO_KEYSTORE_PASSWORD`.

> **STOP & VERIFY:** confirma que aparecen los dos secretos antes de publicar. Sin ellos la publicación automática falla con un mensaje claro y el APK se adjunta a mano.

---

## Fase 5. Preparar la versión

```powershell
$Version = '1.2.1'
npm version $Version --no-git-tag-version
Copy-Item -Path .\docs\releases\v1.6.0.md -Destination ".\docs\releases\v$Version.md"
```

- `$Version`: tres números. Sube el último para correcciones, el de en medio para novedades.
- `--no-git-tag-version`: cambia `package.json` sin crear todavía la etiqueta.

Edita las notas nuevas: es el texto que verán los papás dentro de la app. Luego:

```powershell
npm test
npm run build
git add package.json package-lock.json docs/releases
git commit -m "Prepara la versión $Version"
git push origin main
gh run watch --repo isramorante-balrog/aprendiz-mago
```

**Resultado esperado:** los trabajos *Probar y compilar el APK* y *Abrir la app en Android* terminan con `✓`.

> **STOP & VERIFY:** confirma que la ejecución de `main` terminó en verde y prueba en un teléfono el APK del artefacto `aprendiz-mago-apk` antes de crear la etiqueta.

---

## Fase 6. Publicar

Desde aquí la versión es pública y la app empieza a avisar a quienes la tienen instalada.

```powershell
git tag "v$Version"
git push origin "v$Version"
gh run watch --repo isramorante-balrog/aprendiz-mago
```

- `git tag`: marca el commit. Debe ser `v` más la versión de `package.json`; si no coinciden, la compilación se detiene.

**Resultado esperado:** el trabajo *Adjuntar al Release* termina con `✓` y crea el Release con `aprendiz-mago-<versión>.apk` y `SHA256SUMS.txt`.

**Sin los secretos de la Fase 4:** crea el Release en la página de GitHub con la misma etiqueta y adjunta ahí el APK firmado **antes** de oprimir *Publish release*.

---

## Fase 7. Comprobar lo publicado

```powershell
gh release view "v$Version" --repo isramorante-balrog/aprendiz-mago --json tagName,isDraft,assets --jq '{tag: .tagName, borrador: .isDraft, archivos: [.assets[].name]}'
gh release download "v$Version" --repo isramorante-balrog/aprendiz-mago --pattern '*.apk' --dir .\comprobar
Get-FileHash -Path .\comprobar\*.apk -Algorithm SHA256
$Firma = Get-ChildItem -Path "$env:ANDROID_HOME\build-tools" | Sort-Object -Property Name | Select-Object -Last 1
& "$($Firma.FullName)\apksigner.bat" verify --print-certs (Get-Item .\comprobar\*.apk).FullName
```

- `--json` y `--jq`: piden solo esos datos.
- `--pattern`: qué archivos bajar. `--dir`: dónde guardarlos.
- `-Algorithm SHA256`: tipo de huella que se calcula.

**Resultado esperado:**

```json
{ "tag": "v1.2.1", "borrador": false, "archivos": ["aprendiz-mago-1.2.1.apk", "SHA256SUMS.txt"] }
```

> **STOP & VERIFY:** confirma que la huella del certificado es la de [`huella-firma.txt`](huella-firma.txt) (empieza con `80f03f73`). Si es otra, borra el APK del Release: los teléfonos lo rechazarían.

En un teléfono con la versión anterior, entra a **Papás → Actualizaciones → Buscar actualizaciones ahora**. Debe mostrar la versión nueva, sus notas y el botón **Descargar el APK**.

---

## Fase 8. Grabar voces nuevas

Solo hace falta si cambias un texto que la app dice o agregas palabras. Necesitas Python 3.11 o mayor, [FFmpeg](https://ffmpeg.org), 16 GB de memoria y unos 3 GB de disco para el modelo, que **no** se guarda en el repositorio. No necesitas tarjeta gráfica.

La voz se diseñó con una descripción escrita; no es de ninguna persona. Su grabación de referencia está en `scripts/voces/referencia.wav`: con ella, las frases nuevas suenan igual que las anteriores.

**8.1 Preparar el taller de voz**

```powershell
$Voz = "$HOME\voz"
New-Item -ItemType Directory -Force -Path $Voz | Out-Null
python -m venv "$Voz\v"
& "$Voz\v\Scripts\python.exe" -m pip install qwen-tts faster-whisper librosa pyworld "setuptools<81"
& "$Voz\v\Scripts\hf.exe" download Qwen/Qwen3-TTS-12Hz-0.6B-Base --local-dir "$Voz\base"
```

- `$Voz`: carpeta del taller, fuera del repositorio.
- `-m venv`: crea un Python aparte para no tocar el tuyo.
- `"setuptools<81"`: `pyworld` todavía lo necesita.
- `--local-dir`: dónde queda el modelo de voz, de 2.5 GB.

El reconocedor que revisa cada clip se descarga solo la primera vez.

> **STOP & VERIFY:** confirma que `Test-Path "$Voz\base\model.safetensors"` dice `True` antes de grabar.

**8.2 Reunir los textos**

```powershell
node scripts/voces/frases.mjs --salida "$Voz\frases.json"
```

- `--salida`: archivo con todo lo que la app puede decir. Tarda alrededor de un minuto.

**8.3 Grabar**

Los clips que ya están en `--salida` no se repiten. Para grabar solo lo nuevo, conserva esa carpeta de una vez a otra.

```powershell
$env:VOZ_BASE = "$Voz\base"
$env:VOZ_REF = "scripts/voces/referencia.wav"
$env:VOZ_DICE = Get-Content scripts/voces/referencia.txt -Raw -Encoding utf8
$Python = "$Voz\v\Scripts\python.exe"
& $Python scripts/voces/grabar_viva.py --frases "$Voz\frases.json" --modelos $Voz --salida "$Voz\clips" --base $env:VOZ_BASE --ref $env:VOZ_REF --dice $env:VOZ_DICE
$env:VOZ_FONOS = "$Voz\fonos"
& $Python scripts/voces/letras.py --salida "$Voz\letras" --tomas "$Voz\tomas-letras"
```

- `--frases`: la lista del paso 8.2.
- `--modelos`: carpeta del taller.
- `--salida`: dónde quedan los clips.
- `VOZ_FONOS` y `--tomas`: solo para las letras. La primera es la carpeta del oído fonético; la segunda guarda las grabaciones completas para no repetirlas.
- `--solo a,m,f` y `--veces 4`: rehacer solo esas letras y cuántas tomas grabar de cada una. Para tomas nuevas, borra antes las de esa letra en `tomas-letras`.
- `--base`: carpeta del modelo de voz.
- `--ref` y `--dice`: la grabación de referencia y, exactamente, lo que dice.
- `--fonos <carpeta>`: opcional. Oído que revisa las sílabas sonido por sonido; es el modelo `facebook/wav2vec2-lv-60-espeak-cv-ft`, de 1.2 GB, y se descarga igual que el del paso 8.1.
- `--lote 12`: cuántos textos graba a la vez. Bájalo a `4` si te falta memoria.
- `--tipo silaba`: graba solo `silaba`, `palabra` o `frase`.
- `--lista <archivo>`: vuelve a grabar solo los textos de ese archivo, uno por línea.

**Resultado esperado:** el avance, como `120/2618 400 s`, y una línea por cada clip dudoso. Todo desde cero toma varias horas; si lo detienes, sigue donde iba. Junto a cada clip queda su ficha:

```json
{ "texto": "¡Vamos a jugar!", "tipo": "frase", "nota": 1.0, "oyo": "¡Vamos a jugar!", "tono": 310, "dura": 1.42 }
```

`nota` va de 0 a 1 y dice qué tan claro lo entendió el reconocedor.

> **STOP & VERIFY:** escucha los clips con nota menor a `0.8`. Las sílabas sueltas sacan notas bajas aunque suenen bien; ahí decide tu oído.

**8.4 Pasarlos a la app**

Este paso reemplaza por completo `public/voz`.

```powershell
node scripts/voces/empacar.mjs --frases "$Voz\frases.json" --clips "$Voz\clips" --letras "$Voz\letras"
npm test
```

- `--clips` y `--letras`: las dos carpetas del paso 8.3.

**Resultado esperado:** `… clips en public/voz. No falta ninguno.` y todas las pruebas en verde.

> **STOP & VERIFY:** si dice `Faltan`, no compiles: repite el paso 8.3.

**8.5 Cambiar de voz (opcional)**

```powershell
& "$Voz\v\Scripts\hf.exe" download Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign --local-dir "$Voz\diseno"
& $Python scripts/voces/disenar.py --modelo "$Voz\diseno" --salida "$Voz\tomas" --voz "Cheerful, playful young woman" --tomas 4
```

- `--voz`: cómo es la voz, en inglés. El acento mexicano se agrega solo.
- `--tomas`: cuántas versiones crear para escoger.

Recorta la toma que te guste justo después de «¡muy bien!», guárdala como `scripts/voces/referencia.wav`, **mueve** los clips anteriores a otra carpeta y repite desde el paso 8.3.

> **STOP & VERIFY:** escucha la referencia completa antes de grabar: su ánimo y su acento pasan a todas las frases.

---

## Fase 9. Arreglar o agregar música

Las 16 melodías son de dominio público y sus arreglos se escriben como código en `scripts/musica/arreglos.py`. Necesitas Python 3.11 o mayor, [FFmpeg](https://ffmpeg.org) y [FluidSynth](https://www.fluidsynth.org) con el banco **FluidR3 GM** (licencia MIT), que no se guarda en el repositorio.

**9.1 Preparar**

```powershell
$Mus = "$HOME\musica"
$Banco = "$Mus\FluidR3_GM.sf2"
New-Item -ItemType Directory -Force -Path $Mus | Out-Null
python -m venv "$Mus\v"
& "$Mus\v\Scripts\python.exe" -m pip install mido
```

- `$Mus`: carpeta de trabajo, fuera del repositorio.
- `$Banco`: dónde guardaste el banco de instrumentos.

> **STOP & VERIFY:** confirma que `Test-Path $Banco` dice `True` y que `fluidsynth --version` y `ffmpeg -version` responden.

**9.2 Tocar en una carpeta aparte**

```powershell
& "$Mus\v\Scripts\python.exe" scripts/musica/arreglos.py --salida "$Mus\sal" --banco $Banco --solo jarabe,rema
```

- `--salida`: dónde quedan el MIDI, el WAV y el `.ogg`. No toca la app.
- `--banco`: archivo `.sf2` con los instrumentos.
- `--solo`: melodías separadas por comas; sin él toca las 16 (unos tres minutos).

**Resultado esperado:** una línea por melodía con duración, tamaño y número de instrumentos:

```text
olas 144.149625,1350681 canales 12
```

> **STOP & VERIFY:** escucha los `.ogg` antes de copiarlos. Solo agrega melodías cuyo autor haya muerto hace más de cien años, o tradicionales con origen documentado.

**9.3 Pasarlas a la app**

```powershell
Copy-Item -Path "$Mus\sal\*.ogg" -Destination .\public\musica
npm test
```

Una melodía nueva también lleva su ficha y su lugar en `src/data/musica.ts` (`MELODIAS` y `LISTAS`).

**Resultado esperado:** la prueba `cada melodía tiene su archivo y suena en algún lado` en verde.

---

## Fase 10. Cambiar un modelo en 3D

Los personajes, robots, kaijus y piezas se esculpen con código en `arte3d/`. Necesitas **Python 3.13**, porque Blender se instala como biblioteca.

**10.1 Esculpir**

```powershell
$Arte = "$HOME\arte3d"
py -3.13 -m venv $Arte
& "$Arte\Scripts\python.exe" -m pip install bpy numpy scikit-image fast-simplification
Set-Location -Path .\arte3d
& "$Arte\Scripts\python.exe" robots.py 0
& "$Arte\Scripts\python.exe" kaijus.py 3
& "$Arte\Scripts\python.exe" personas.py maga
& "$Arte\Scripts\python.exe" supremos.py magico
& "$Arte\Scripts\python.exe" bichos.py 0
& "$Arte\Scripts\python.exe" heroes.py centella
& "$Arte\Scripts\python.exe" maquinas.py cargador
& "$Arte\Scripts\python.exe" dinos.py ptero
& "$Arte\Scripts\python.exe" mega.py
Set-Location -Path ..
```

- El número o nombre dice cuál rehacer; sin él se rehacen todos los de ese archivo. `cosas.py`, `fauna.py` y `coleccion.py` funcionan igual.
- `supremos.py`: el Kaiju Supremo (`kaiju16`) y el Unicornio Mágico (`magico`), que se arman por piezas en el Taller.
- `bichos.py`: las doce criaturas para atrapar, con números del 0 al 11 (`bicho0.mag` a `bicho11.mag`).
- `heroes.py`: los diez superhéroes, la Superheroína (`heroina`) y la Bailarina Radiante (`radiante`).
- `maquinas.py`: autos, máquinas de construcción y naves. `dinos.py`: los dinosaurios. `mega.py`: la Mega Excavadora.
- En un vehículo, cada eje de llantas es un hueso aparte (`ruedas1`, `ruedas2`…): así cada par gira en su lugar.
- El resultado reemplaza el `.mag` de `public/modelos`.

> **STOP & VERIFY:** corre `git status` y confirma que solo cambiaron los modelos que querías. Para deshacer uno: `git checkout -- public/modelos/<nombre>.mag`.

**10.2 Volver a sacar sus retratos**

Con `npx vite --port 5170` abierto en otra ventana y Playwright instalado (Fase 2):

```powershell
node arte3d/hojas.mjs --url http://localhost:5170/ maga
node arte3d/fondos.mjs --url http://localhost:5170/
```

- `--url`: dirección del servidor local.
- `hojas.mjs`: crea las figuras animadas de menús y minijuegos. `--faltan` hace solo las que no existen.
- `fondos.mjs`: crea los escenarios de los minijuegos.

Para ver una película de armado sin jugar, abre `http://localhost:5170/arte3d/viaje.html?arma=mecha` (`mecha`, `heroina`, `mega`, `radiante`, `titan`, `magico` o `caballeros`); con `?arma=mecha&gran` se ve la gran batalla.

**Resultado esperado:** archivos nuevos en `public/figuras` y `public/fondos`. Ábrelos y compáralos antes de guardar el cambio.

---

**10.3 Dibujos de las palabras**

Las palabras usan imágenes con volumen en `public/dibujos`. Los 57 animales se esculpen uno por uno en `arte3d/zoo.py`; lo demás se levanta en relieve a partir de `src/art`.

```powershell
Set-Location -Path .\arte3d
& "$Arte\Scripts\python.exe" zoo.py oso gato_duerme
Set-Location -Path ..
node arte3d/zoo.mjs --url http://localhost:5170/ oso gato_duerme
node arte3d/relieve.mjs --url http://localhost:5170/ --faltan
```

- `oso gato_duerme`: qué rehacer; sin nombres se rehacen todos. `_duerme` es la versión acostada y con los ojos cerrados.
- `zoo.mjs`: toma el retrato de cada animal. Necesita el modelo que deja `zoo.py` en `arte3d/zoo`, que no se guarda en el repositorio.
- `relieve.mjs`: hace los demás dibujos y los adornos del camino. `--faltan` crea solo los que no existen. Nunca toca a los animales.

**Resultado esperado:** `2 animales` y `0 dibujos` si no faltaba ninguno.

> **STOP & VERIFY:** abre las imágenes nuevas de `public/dibujos` antes de guardar el cambio.

**10.4 Ver un final sin jugar**

Abre `http://localhost:5170/arte3d/viaje.html?t=dragones&v=0&a=mago&n=4` y en la consola del navegador escribe `await final()` y luego `avanza(1.5)` cuantas veces quieras.

- `t`: aventura. `v`: vuelta, que cambia rival y colores. `a`: personaje. `n`: cuántas piezas se arman.
- `avanza(1.5)`: adelanta segundo y medio de película.

---

## Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| La app no habla | El volumen de la voz está en cero o el teléfono en silencio | *Papás → Ajustes → Voz* y sube el volumen multimedia |
| No suena la música | El volumen de la música está en cero | *Papás → Música* |
| La app va lenta en un teléfono viejo | Pocos recursos para el 3D | La app baja sola la calidad; cierra otras apps |
| No se oye el nombre de un premio | El teléfono no tiene voz en español | Instala una en los ajustes de texto a voz de Android |
| `trae grabado todo lo que se dice` falla en `npm test` | Falta grabar una frase | Fase 8 |
| «App no instalada» al actualizar | El APK tiene otra firma | Usa el APK del Release oficial; revisa la Fase 7 |
| Aviso de WebView antiguo | Android System WebView menor a 111 | Actualízalo en Play Store |
| `The Capacitor CLI requires NodeJS >=…` | Node anterior a 24 | Repite la Fase 1 |
| Olvidé mi PIN | | En el teclado, toca *Olvidé mi PIN*, resuelve la cuenta y crea otro |
| La compilación dice que la etiqueta no coincide | `package.json` tiene otra versión | Corrige la versión y crea la etiqueta correcta |

## Datos

La app solo consulta `https://api.github.com/repos/isramorante-balrog/aprendiz-mago/releases/latest`, al abrir y cuando los papás lo piden. No envía nombres, progreso ni fotos.

En *Papás → Reportes e ideas* la app prepara un texto y abre el menú de compartir o la página de GitHub. No manda nada sola: la persona lo revisa y lo envía. Los reportes de GitHub llegan a [Issues](https://github.com/isramorante-balrog/aprendiz-mago/issues).
