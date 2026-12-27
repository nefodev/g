# Contexto para asistentes de IA (y personas) que trabajen en Patio de Juegos

## Qué es
Plataforma de juegos de grupo, de 2 a 6 jugadores. La TV abre `/tv` y muestra el juego; cada celular es un control. Todos entran a la misma web y se juntan con un código de 4 letras o un QR. Dirección: `g.nefo.cl`. **Este repositorio es público**: nunca subir claves, direcciones IP ni datos del servidor.

## Cómo trabaja el dueño
- Escribe en español (Chile). Respuestas claras, sin jerga; comandos exactos.
- Cambio nuevo: hacerlo en una rama, probarlo, mostrar **capturas de la TV y del celular** y subir a `main` **solo con su «sí»**.
- Le gustan las tablas para comparar y una recomendación clara (★).

## Cómo está armado
Node.js **sin dependencias** ni compilación. Todo vive en la memoria: una sola copia del contenedor, y al actualizar se cortan las partidas.

| Pieza | Qué es |
|---|---|
| `servidor.js` | Archivos, WebSocket propio, salas, jugadores, límites por conexión. No tiene reglas de juegos |
| `juegos/NOMBRE.js` | Reglas de cada juego. Tiempos y puntos en constantes al inicio |
| `juegos/_util.js`, `_dibujo.js` | Funciones compartidas |
| `juegos/_desafios.js` | Desafíos de la trivia creados al azar (figuras: `figura()` en `public/juegos/trivia.js`) |
| `datos/` | Preguntas, frases, lugares y palabras |
| `public/tv.html`, `public/control.html` | Base de la TV y del celular |
| `public/juegos/NOMBRE.js` | Las dos pantallas de cada juego: `JUEGO('clave', { tv, control })` |
| `public/arte.js`, `sonido.js`, `dibujo.js`, `palanca.js` | Personajes (`luchador`: un animal por color o un robot; cabeza y cuerpo se guardan ya dibujados en `PIEZAS`), sonidos hechos con el navegador, pizarra y palanca |
| `scripts/`, `caddy/` | Instalación y actualización en el VPS (Docker, Caddy compartido, red `proxy`) |

### Agregar un juego
1. `juegos/x.js` exporta `{ clave, tipo, nombre, desc, min, rondas, crear(sala) }`. `tipo` es la pestaña de la lista: `accion`, `conversar`, `dibujar`, `preguntas` o `mesa`. `crear` devuelve `{ empezar, mensaje(j, m, manda), tic(t, dt), vista(j), seFue?, robot? }`.
2. `public/juegos/x.js` con `tv(T)` y `control(K)`.
3. Sumar la clave a `JUEGOS` en `servidor.js` y el `<script>` en `tv.html` y `control.html`.
4. Sumarlo a `TODOS` en `pruebas/jugar.mjs` y describirlo en `README.md`.

De `sala` se usa: `pasar(fase, segundos)`, `vencio()`, `avisar()` (manda el estado a todos), `cuadro(o)` (solo a la TV, 30 por segundo), `terminar({ gano, titulo })`, `volver()`, `conectados()`, `saca(clave, lista)` (sin repetir), `rondas(n)` (ajusta la cantidad a partida corta, normal o larga: usarla siempre) y `corta()`. Un juego cooperativo exporta `coop: true` y no entra al torneo.

### Robots
Son jugadores con `robot: true` y una conexión falsa (`servidor.js`, `ponerRobot`). Un juego los admite si exporta `robots: true` y devuelve `robot(j, t, h)`, que corre 30 veces por segundo: `h` es la habilidad (0 a 1, `NIVELES`), `j.mem` su memoria, y actúa por las mismas funciones que un celular. No deben usar secretos de otros jugadores. Nunca son anfitriones, ceden su puesto en la sala si llega una persona, y si no queda ninguna persona el juego termina a los 30 segundos. En pantalla se dibujan distintos con `anotaRobots`.

### Menú
Botón «Menú» del celular (`verMenu` en `control.html`) y «Sala nueva» en la TV (solo en la sala de espera). Lo que corta la partida o saca a alguien se toca dos veces.
- Quien sale o es sacado (`quitar`) queda en `salieron`: no vuelve solo al reconectarse, tiene que tocar «Entrar» (`entra: 1`). En plena partida queda como ausente y no se le espera; si no alcanza la gente, se vuelve a la sala.
- `reiniciar` pasa por `aLaSala()` para que las pantallas partan limpias; en un torneo conserva la cuenta. También lo usa «Revancha», en los resultados.
- `salaNueva` cambia el código: las TV pasan a la sala nueva y los celulares reciben `cerrada`.

### Personajes
El puesto `n` (0 a 5) es a la vez color y animal. Se elige en la sala (`puesto`, `cambiarPuesto`): los robots y los cortados ceden el suyo, las personas no, y en plena partida no se cambia. El celular recuerda el favorito (`patio-animal`) y lo manda en `hola` como `n`. En pantalla: `luchador` (cuerpo entero), `carita` (solo la cara, en canvas), `caraWeb` (la cara como elemento de la página) y `K.conCara` (botón con la cara de alguien).

### Torneo
Vive en `servidor.js` (`torneo`, `seguirTorneo`, `anotarTorneo`). Usa siempre partidas cortas. La fase `final` lleva `torneo: { van, total, fin, sigue, tabla: [[n, total, ganó]] }`.

### Cortes
Si un juego llama a `sala.volver()` por falta de gente y alguien se cortó hace menos de 20 segundos, la sala lo espera: no cambia nada y el juego debe volver a preguntar en el `tic` siguiente. En un torneo, «Siguiente» hace lo mismo (`torneo.pide`). Por eso, revisar cuánta gente hay **antes** de cambiar el estado de la ronda.

### Conexión
- Un celular dormido puede creer que sigue conectado. TV y celulares mandan `vivo` cada 4 segundos y, si el servidor no responde en 7, se reconectan. El celular dice además qué está mostrando (`f`, `g`) y `alDia` le reenvía el estado si no calza.
- La TV guarda su código en `localStorage` (`patio-tv`) y vuelve a la misma sala aunque se cierre el navegador.
- Si la pantalla de un juego falla en el celular, se recarga una vez y después muestra «Recargar» (`pintar` envuelve a `dibujar`).
- Protector de pantalla: `wakeLock` más un video negro a pantalla completa detrás del juego (`#vela`, `public/marca/despierta.*`). Tiene que ser grande y con pista de sonido, porque el navegador ignora los chicos.

### Versión
El servidor manda `version` (huella de `public/`). Si una pantalla abierta recibe otra distinta al reconectarse, se recarga sola.

## Reglas que no hay que romper
- **Secretos**: `vista(j)` arma lo que ve cada uno (`j` nulo = TV). Nunca mandar a la TV ni a otro celular algo que todavía es secreto; no basta con ocultarlo en pantalla.
- **Mensajes de los celulares**: son datos sin confianza. Validar tipo y rango; el servidor decide siempre.
- **Texto de los jugadores**: con `textContent` o canvas, nunca como HTML.
- **TV antiguas**: el código de `public/` es ES5 (sin `=>`, `let`, `?.`). Nada de servicios externos: fuentes y librerías van en el repositorio.
- **Celular**: todo botón debe alcanzarse en 360×560. Lo que se arrastra lleva `touch-action: none`; el resto debe poder deslizarse.
- La pantalla del celular se redibuja solo si cambia `clave()`: así no se borra lo escrito ni se suelta la palanca. Con `fija: true` se ignoran además la ronda, la fase y quién manda.
- El sonido exige un toque en la TV, y la pantalla encendida y el movimiento exigen https.
- Marcas y personajes conocidos no: los dibujos son propios y las melodías, de dominio público.

## Probar antes de subir
```
node pruebas/datos.mjs      # al instante: revisa preguntas repetidas o mal escritas
node pruebas/salas.mjs      # unos 2 minutos: salir, reiniciar, sacar y sala nueva
node pruebas/basura.mjs     # 25 segundos
node pruebas/jugar.mjs      # unos 8 minutos; también acepta nombres de juegos, LARGO=corta o larga y CORTES=1 (celulares que se cortan y vuelven)
```
`jugar.mjs` también falla si una acción nunca ocurre (embestir, turbo, chicle, disparar, escudo, gol, pintar…): el botón de embestir estuvo roto sin que nadie lo notara. Al sumar una acción, agregarla a `HACEN`.

Las cuatro deben terminar en «TODO BIEN» (Node 22 o más nuevo). Después, mirar capturas en 1280×720 y 390×760. La imagen de Docker se prueba en el servidor.

## Decisiones del dueño
- Sumo: luchadores pesados y barrera que se rompe a golpes, porque con un toque quedaban casi afuera (dic 2026).
- Partidas de 2 minutos y medio a 5 en los juegos de acción (dic 2026): 5 rondas en Sumo y Carrera, al menos 10 duelos, 12 preguntas en Trivia. La nave se ajustó para que un equipo de robots normales gane unas 7 de cada 10 veces, con 2 o con 6.
- Trivia por temas y con muchas preguntas, lo más creativa y entretenida posible (dic 2026). Preguntas solo de datos que no cambian con el tiempo.
- Cartas locas (dic 2026): estilo propio, sin nombre, colores ni diseño de juegos de marca. Las figuras son sol, hoja, gota y corazón. La mano de cada uno va solo a su celular.
- Ojo de lince (dic 2026): el dueño lo prefirió a Dudo. Nombre, dibujos (`DIB` en `public/juegos/lince.js`) y fichas con forma de tapa son propios; no usar el nombre ni el diseño del juego de marca.
- Robots en doce juegos; Completa la frase, El impostor, Teléfono descompuesto, Artista falsificador, Dibuja y adivina, ¿Quién sería?, Mímica y Dos verdades y una mentira quedan solo entre personas (dic 2026).
- ¿Quién sería?: frases divertidas, sin apariencia, plata, salud, pareja ni política (dic 2026).
- Personajes (dic 2026): estilo caricatura tierna, línea oscura, sombra simple y tonos pastel. Osito, pollito, ranita, conejo, gatito y perrito (café claro con cinta roja; decirle «perrito», sin raza). Todos con el mismo nivel de detalle: sin manchas ni accesorios que hagan que uno parezca de otro juego. En Sumo llevan cinturón. El sexto color de jugador es rojo (antes celeste) para que calce con el perrito, y los robots van enteros de su color, para que nadie se confunda.
- Duración a elección y modo torneo (dic 2026).
- Logo: control de juego con antenas de TV; debe decir «plataforma de juegos», no un juego en particular (dic 2026). Tiene cara como los personajes (ojos grandes, mejillas, sombra). El nombre va en dos líneas del mismo ancho, «Patio de» en crema y «Juegos» en amarillo, para que «Patio» no resalte más que «Juegos». El ícono del celular va sin cruceta ni botones y el de la pestaña, solo con antenas y ojos, para que se lean en chico. Si cambia `icono.svg`, rehacer los PNG y `favicon.ico` de `public/marca/`.

## Pendiente
- Afinar con partidas reales: sonido, dibujo con el dedo, dificultad de la nave y de los robots, duración de El impostor.
- Juegos propuestos y no hechos: Sillas musicales, Culebras, Palabra prohibida, ¿Qué prefieres?, Dudo (cacho), Bachillerato, Lotería, Dominó y Ludo
- Ideas: tarimas distintas en Sumo, última ronda doble en El mentiroso.
