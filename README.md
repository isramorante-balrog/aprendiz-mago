<div align="center">
<img src="docs/imagenes/icono.png" width="128" alt="">

# Aprendiz de Mago

**App libre para Android que enseña a leer y escribir en español de México, pensada para niñas y niños de 4 a 7 años.**

Sin anuncios, sin cuentas, sin rastreo y sin internet.

[Descargar el APK](https://github.com/isramorante-balrog/aprendiz-mago/releases/latest) · [Guía de operación](docs/RUNBOOK.md) · [Notas de versiones](docs/releases)
</div>

![Entrada con todas las aventuras](docs/imagenes/portada.png)

| | |
|---|---|
| ![Camino de lecciones](docs/imagenes/camino.png) | ![Batalla de robots](docs/imagenes/batalla.png) |
| ![Rompe los cubos](docs/imagenes/cubos.png) | ![Olla mágica](docs/imagenes/olla.png) |
| ![Atrapa criaturas](docs/imagenes/criaturas.png) | ![La serpiente](docs/imagenes/serpiente.png) |
| ![Tiros a gol](docs/imagenes/goles.png) | ![Trazo Mágico](docs/imagenes/trazo.png) |
| ![Teatro de Oraciones](docs/imagenes/teatro.png) | ![Cuento](docs/imagenes/cuento.png) |

## Cómo enseña

- **Primero el sonido.** Cada letra se presenta con su sonido alargado («mmm», «eee») y una palabra ancla; su nombre no se usa para enseñar a leer.
- **Todo se puede leer.** Las palabras y los cuentos solo usan letras y sílabas ya vistas. Una prueba automática revisa cada palabra del currículo.
- **Equivocarse no duele.** No hay tache rojo, vidas ni reloj. La opción se mueve suave, la voz repite el sonido y, al segundo intento, la respuesta brilla.
- **Repaso silencioso.** Lo que cuesta trabajo regresa antes; lo dominado se espacia. El niño nunca ve una calificación.
- **De leer con ayuda a leer solo.** En los mundos 1 a 3 la voz lee; del 4 al 8 el niño lee y la voz confirma. Se puede cambiar.

| Mundo | Contenido | Lecciones |
|---|---|---|
| 1. Las Vocales Mágicas | a, e, i, o, u | 8 |
| 2. Primeras Consonantes | m, p, s, l, t, d, n | 9 |
| 3. La Gran Expansión | f, r, rr, b, v, c, q, g, j, ñ, ch, ll, y, h, z, k, w, x | 19 |
| 4. Palabras en Marcha | tres y cuatro sílabas | 7 |
| 5. Sílabas Cerradas | sol, pan, tambor | 8 |
| 6. Sílabas Trabadas | tren, dragón, blusa | 9 |
| 7. Palabras Poderosas | diptongos y palabras largas | 7 |
| 8. El Teatro de las Oraciones | oraciones completas y comprensión | 9 |

Son 76 lecciones de 2 a 4 minutos y ocho cuentos en los que cada palabra suena al tocarla.

## A qué se juega

Las lecciones mezclan seis mecánicas de lectura y escritura (trazar, construir palabras, encontrar la sílaba perdida, parejas, detective y teatro) con **trece minijuegos de acción**. En todos se gana leyendo u oyendo, y en ninguno se pierde:

| Minijuego | Qué hace el niño |
|---|---|
| Mina de cubos | Rompe a golpes los cubos con la letra o sílaba correcta |
| Olla mágica | Echa a la olla todo lo que empieza con un sonido y sale un platillo |
| Criaturas | Lanza un orbe con el dedo para atraparlas |
| Corta frutas | Corta en el aire las que suenan bien |
| Serpiente | La guía para que coma y crezca |
| Corredor | Salta cactus y alcanza letras |
| Que no caiga el globo | Lo golpea hacia arriba para tocar estrellas |
| Goles y canastas | Jala el balón, mide la fuerza y apunta |
| Linterna | Busca en la oscuridad |
| El piso es lava | Salta de piedra en piedra |
| Pastel | Suelta las capas para que caigan parejas |
| Garra | Saca cápsulas de la máquina |

## Lo que motiva

- **Once aventuras** que se cambian cuando quieran: carros y máquinas, robots gigantes, dinosaurios, caballeros y dragones, espacio, deportes, magia, princesas, pasteles, sirenas, y unicornios y hadas. Cada acierto arma, mueve o enciende algo.
- **Siempre distinto.** Dieciséis robots, dieciséis kaijus y dieciséis ataques que se combinan en ocho escenarios; las demás aventuras también cambian de vehículo, criatura, color y final.
- **Treinta y dos personajes** para elegir. El que escojan camina por el mapa y cruza regiones con ríos y puentes.
- **Monedas de plata**, una por lección, para el Taller. Con ellas se consiguen 23 piezas que se admiran y mueven en el Garaje, incluido un Mega Robot de seis partes.
- **Monedas de oro**, una por mundo terminado, para la Bóveda de Oro. Ahí están los premios reales que ustedes definen, con foto, y que se entregan con su PIN.

## Para mamá y papá

En el mapa, toca **Papás**. La primera vez resuelves una cuenta y creas tu PIN. Adentro encuentras el avance por letra y sílaba, los premios, el historial, las monedas, los ajustes de lectura y sonido, los perfiles y las actualizaciones.

**Voz en español.** Todas las frases vienen grabadas dentro de la app y suenan igual en cualquier teléfono, sin internet. Es una voz generada por computadora; así se creó: [scripts/voces](scripts/voces). La voz del teléfono solo se usa para leer los premios que ustedes escriben.

**Privacidad.** El progreso, los nombres y las fotos se quedan en el dispositivo y no se copian a la nube. La única conexión es una consulta a GitHub para saber si hay una versión nueva.

## Instalar

1. En el teléfono o tableta (Android 8 o posterior), abre [la última versión](https://github.com/isramorante-balrog/aprendiz-mago/releases/latest) y descarga el archivo `.apk`.
2. Ábrelo y permite la instalación desde tu navegador cuando Android lo pida.
3. Para actualizar, repite los pasos: la app avisa a los papás cuando hay versión nueva y el progreso se conserva.

La app necesita Android System WebView 111 o posterior. Si es más antiguo, muestra cómo actualizarlo.

## Desarrollo

Necesitas Node 24, Java 21 y el SDK de Android (plataforma 37).

```bash
npm ci
npm run dev          # abre la app en el navegador
npm test             # currículo, repaso, economía, actualizaciones y audio
npm run build        # revisa tipos y genera dist/
npm run apk:debug    # APK de prueba en android/app/build/outputs/apk/debug/
npm run qa           # un robot juega las 76 lecciones (requiere Playwright global)
```

Los comandos para PowerShell 7, la firma y la publicación están paso a paso en el [runbook](docs/RUNBOOK.md).

### Arquitectura

| Carpeta | Qué contiene |
|---|---|
| `src/data` | Currículo, oraciones, cuentos, colección y trazos de cada letra. Para ampliar el contenido se edita aquí. |
| `src/core` | Lógica sin pantalla: silabeo, repaso espaciado, creación de retos, estado, guardado y actualizaciones. |
| `src/audio` | Web Audio: efectos y música generados al momento, y reproductor de la voz grabada. |
| `src/art` | Más de 250 ilustraciones vectoriales, una por palabra o personaje. |
| `src/scenes` | Escenas animadas en Canvas de cada aventura, modelos por piezas, garaje y decorados del teatro. |
| `src/games` | Las mecánicas de lectura y, en `arcade/`, los trece minijuegos. |
| `public/voz` | Los clips de voz. `src/data/voces.json` dice cuál es cada uno. |
| `scripts/voces` | Cómo se graba y se comprueba la voz. |
| `src/screens`, `src/ui` | Pantallas y componentes. |
| `android` | Proyecto de Capacitor. La versión se toma de `package.json`. |

Está hecha con React, TypeScript, Vite, Tailwind y Capacitor. No usa imágenes externas: todo se dibuja desde el código. Los efectos y la música también se generan ahí, y todo funciona sin conexión.

### Agregar contenido

Añade una fila con `leccion(...)` en `src/data/curriculo.ts`, en el orden en que se enseña, y corre `npm test`. La prueba avisa si una palabra usa algo que todavía no se ha visto, si le falta su ilustración o si falta grabar su voz. Para grabarla, sigue la [Fase 8 del runbook](docs/RUNBOOK.md#fase-8-grabar-voces-nuevas).

## Licencia

Código e ilustraciones bajo [licencia MIT](LICENSE). Las letras [Andika](https://software.sil.org/andika/) y [Fredoka](https://fonts.google.com/specimen/Fredoka) usan la licencia SIL Open Font 1.1.

La voz se generó con [Supertonic 3](https://github.com/supertone-inc/supertonic) de Supertone Inc. (código MIT, modelo OpenRAIL-M). El modelo no se incluye; solo los clips que creó. Los nombres de los minijuegos describen lo que se hace: la app no tiene relación con ninguna marca ni personaje comercial.
