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
```

- `--lecciones`: lista separada por comas; sin ella juega las 76.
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
$Version = '1.0.1'
npm version $Version --no-git-tag-version
Copy-Item -Path .\docs\releases\v1.0.0.md -Destination ".\docs\releases\v$Version.md"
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
{ "tag": "v1.0.1", "borrador": false, "archivos": ["aprendiz-mago-1.0.1.apk", "SHA256SUMS.txt"] }
```

> **STOP & VERIFY:** confirma que la huella del certificado es la de [`huella-firma.txt`](huella-firma.txt) (empieza con `80f03f73`). Si es otra, borra el APK del Release: los teléfonos lo rechazarían.

En un teléfono con la versión anterior, entra a **Papás → Actualizaciones → Buscar actualizaciones ahora**. Debe mostrar la versión nueva, sus notas y el botón **Descargar el APK**.

---

## Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| La app no habla | No hay voz en español | *Papás → Ajustes → Instalar voces*, y luego *Volver a buscar* |
| Una letra suelta suena rara | El sintetizador de la app | *Ajustes → Sonido de las letras sueltas → Del teléfono* |
| «App no instalada» al actualizar | El APK tiene otra firma | Usa el APK del Release oficial; revisa la Fase 7 |
| Aviso de WebView antiguo | Android System WebView menor a 111 | Actualízalo en Play Store |
| `The Capacitor CLI requires NodeJS >=…` | Node anterior a 24 | Repite la Fase 1 |
| Olvidé mi PIN | | En el teclado, toca *Olvidé mi PIN*, resuelve la cuenta y crea otro |
| La compilación dice que la etiqueta no coincide | `package.json` tiene otra versión | Corrige la versión y crea la etiqueta correcta |

## Datos

La app solo consulta `https://api.github.com/repos/isramorante-balrog/aprendiz-mago/releases/latest`, al abrir y cuando los papás lo piden. No envía nombres, progreso ni fotos.
