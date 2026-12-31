# Plan de aprendizaje

Cuántas lecciones hay, por qué, y qué hace la app para que un niño domine algo antes de seguir. Se separa lo que dicen los estudios de lo que decidimos nosotros.

## En corto

- **117 lecciones** en ocho mundos: 75 de letras, sílabas, palabras y repaso, 25 de frases y oraciones, y 17 entrenamientos.
- Con repetición, un niño juega unas **230 veces** (casi dos por lección). Es una estimación nuestra, no un dato de los estudios.
- A una o dos lecciones por día, cinco días por semana, son entre **seis meses y un ciclo escolar**.
- Rinde más un ratito diario, de 10 a 15 minutos, que una sesión larga por semana.
- La app acompaña; no sustituye leer juntos ni a la escuela.

## Qué dice la investigación

| Pregunta | Lo que se encontró | Fuente |
|---|---|---|
| ¿Cuántas lecciones usan los programas serios? | UFLI Foundations (inglés) tiene 128, con repaso acumulado, frases desde temprano y una prueba para elegir dónde empezar. | [Alcance y secuencia de UFLI](https://spellingtestbuddy.com/resources/ufli-scope-and-sequence/) |
| ¿Y en español? | Una propuesta para primero de primaria reparte 94 sesiones en 26 semanas: sílabas directas, luego inversas y trabadas desde la semana 17, con oraciones cortas de letras ya vistas. | [Universidad Católica de Valencia](https://riucv.ucv.es/rest/api/core/bitstreams/04fb732f-e535-49ff-bd6d-437b6b6e93e5/content) |
| ¿Cuándo empiezan las frases? | Kalulu (español, Argentina) enseña dos letras por semana y sus libritos pasan de sílabas a palabras, frases y oraciones desde el inicio. Repasa tres de los cinco días. | [Guía pedagógica de Kalulu](https://kalulu.excellolab.org/wp-content/uploads/sites/2/2025/06/Argentina-Guia_pedagogica.pdf) |
| ¿Conviene ver cada letra una vez, despacio? | No. Dan mejor resultado varias vueltas a buen ritmo: de seis a siete repasos repartidos, contra uno o dos. | [Reutzel, 2015](https://www.uwyo.edu/wsup/_files/docs/esl_conference/reutzel-2015-the_reading_teacher.pdf) |
| ¿Repetir seguido o repartido? | En niños de cinco años, tres ratos de dos minutos al día avanzaron 8.3 puntos en dos semanas; uno solo de seis minutos, 1.3. | [Seabrook, Brown y Solity, 2005](https://gwern.net/doc/psychology/spaced-repetition/2005-seabrook.pdf) |
| ¿Qué tan difícil debe ser? | GraphoGame ajusta sus juegos para que el niño acierte cerca del 80 %. Pide de 10 a 15 minutos al menos una vez al día, y funciona mejor con un adulto cerca. El texto es de sus propios autores. | [Revisión de GraphoGame](https://jyx.jyu.fi/bitstreams/589b33b6-85dd-44d5-be8f-7f1f69d282ae/download) |
| ¿Cuánto tarda el español? | Es de los idiomas más fáciles de leer: al final de primero, los niños leen bien cerca del 95 % de las palabras inventadas. | [Seymour, Aro y Erskine, 2003](https://sites.pitt.edu/~perfetti/PDF/Seymour.pdf) |

Esos estudios son de escuelas, no de esta app. Nadie ha medido todavía cuánto aprende un niño con Aprendiz de Mago.

## Qué se hizo con eso

| Lo que se encontró | Lo que hace la app desde la versión 1.5.0 |
|---|---|
| El salto de vocales a sílabas era brusco | Lección puente «Vocales que se juntan» (au, ia, ui) y un ejercicio nuevo en cada consonante, donde la letra busca a su vocal: m + a, «ma». |
| Las oraciones llegaban hasta el último mundo | 14 lecciones de frases en los mundos 2 al 7, más dos nuevas en el 8. Solo usan letras ya vistas; una prueba automática lo comprueba. |
| Una vuelta por letra no alcanza | 17 entrenamientos repartidos en el camino, que juntan lo nuevo con lo anterior y dan prioridad a lo que a ese niño le cuesta. |
| Repetir en días distintos fija más | Cada lección tiene tres estrellas: una al terminarla y las otras en días distintos. |
| Acertar cerca del 80 % | La segunda y la tercera estrella piden ocho de cada diez respuestas a la primera. |
| Repasar no debe aburrir | Al repetir cambian el orden, las preguntas y los minijuegos, que se sortean entre los que llevan más tiempo sin salir. |
| No todos empiezan en el mismo punto | Prueba de diez preguntas para abrir un mundo cerrado. También lo pueden abrir los papás. Los mundos anteriores quedan libres para repasar. |

Lo que falla un niño vive en cinco cajas: si acierta a la primera, el sonido vuelve a salir más tarde; si necesita ayuda, vuelve pronto. Cuando se juntan cinco cosas flojas, la app sugiere un entrenamiento antes de la siguiente lección. **Nunca lo obliga.**

## Las lecciones por mundo

| Mundo | Lecciones | De frases | Entrenamientos |
|---|---|---|---|
| 1. Las Vocales Mágicas | 10 | 0 | 1 |
| 2. Primeras Consonantes | 15 | 2 | 2 |
| 3. La Gran Expansión | 28 | 4 | 4 |
| 4. Palabras en Marcha | 12 | 2 | 2 |
| 5. Sílabas Cerradas | 13 | 2 | 2 |
| 6. Sílabas Trabadas | 14 | 2 | 2 |
| 7. Palabras Poderosas | 12 | 2 | 2 |
| 8. El Teatro de las Oraciones | 13 | 11 | 2 |

## Para cambiarlo

- Lecciones: `src/data/curriculo.ts`. Las que se agregan en medio llevan `id` propio (`2-f1`, `3-r2`) para no mover el progreso guardado.
- Frases: `src/data/oraciones.ts`.
- Regla de las estrellas: `DOMINIO` y `ESTRELLAS` en `src/core/estado.ts`.
- Cuándo se sugiere entrenar: `tocaEntrenar`, en el mismo archivo.
- Aciertos para abrir un mundo: `PARA_SALTAR` en `src/core/examenes.ts`.
