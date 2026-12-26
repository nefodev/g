# Patio de Juegos

Veinte juegos para 2 a 6 personas. La TV es la pantalla y cada celular es un control. Todos entran a la misma web y se unen con un código de 4 letras.

## Instalarlo en el VPS (https://g.nefo.cl)

1. En el DNS de `nefo.cl`, crea un registro A llamado `g` con la IP del VPS.
2. En el VPS:

   ```
   cd /opt/stacks
   git clone https://github.com/nefodev/g.git
   cd g
   bash scripts/instalar.sh
   ```

El instalador levanta el contenedor `nefo-g` en la red `proxy`, crea `~/proxy/sitios/g.caddy`, valida y recarga Caddy. Si Caddy no acepta el sitio, deshace el cambio.

Para actualizar cuando haya cambios (corta las partidas en curso):

```
cd /opt/stacks/g && bash scripts/actualizar.sh
```

Las salas viven en la memoria: usa una sola copia del contenedor.

## Para jugar

1. En la TV entra a https://g.nefo.cl y elige "Usar esta pantalla como TV". También puedes ir directo a la dirección https://g.nefo.cl/tv.
2. Cada jugador entra a la misma dirección en su celular y escribe el código, o escanea el QR. En la sala puede elegir su personaje.
3. El primero en entrar es el anfitrión y elige el juego en su celular.

## Robots

Para jugar solo o completar el grupo, el anfitrión agrega robots en la sala con el botón **+** y elige el nivel: fácil, normal o difícil. Juegan a Trivia rápida, Carrera de caracoles, Duelo de vaqueros, Sumo, El mentiroso, Defensa de la nave, Papa caliente, Un, dos, tres, momia es, Pichanga, Guerra de pintura, Cartas locas y Ojo de lince. Los otros ocho juegos son solo entre personas. Aunque juegues solo, necesitas una pantalla para la TV y un celular.

## Duración y torneo

Quien manda elige en su celular si las partidas son cortas (la mitad), normales o largas (una vez y media).

**Torneo**: varios juegos cortos seguidos, al azar y sin repetir, según cuántos sean y si hay robots: 3, 5 o 7 juegos con la duración corta, normal o larga. Cada juego da 5, 3, 2 y 1 puntos según el lugar. La nave no entra, porque es cooperativa.

## Reglas

**Trivia rápida** (12 preguntas): quien manda elige en su celular uno de 15 temas, banderas, melodías (con el sonido de la TV activado) o un modo especial: «Mezcla de todo», «Desafíos» (memoria, colores tramposos, letras revueltas, espejo y otros, creados al azar), «Verdadero o falso» y «El último elige», donde cada 4 preguntas elige quien va perdiendo. La TV muestra la pregunta y cada celular, los botones de colores. Acertar da entre 500 y 1.000 puntos según la rapidez; dos preguntas doradas valen doble, desde 3 aciertos seguidos hay 200 de bono y cada persona tiene un comodín «50 y 50» por partida. Al final cada uno escribe una pregunta trampa y gana 400 puntos por cada persona que caiga. Para agregar preguntas: `datos/trivia-preguntas.js`, y después `node pruebas/datos.mjs`.

**Carrera de caracoles** (5 carreras): alterna Izq y Der lo más rápido posible. Al llenar la barra eliges turbo o lanzarle un chicle al rival mejor ubicado. Puntos por lugar: 5, 3, 2 y 1.

**Duelo de vaqueros**: toca cuando diga "¡FUEGO!". Si te adelantas, pierdes. Todos contra todos (al menos 10 duelos). El tiempo se mide en cada celular. Se puede desenfundar con movimiento si se activa en el celular.

**Completa la frase** (4 rondas, desde 3 jugadores): cada voto da 1 punto y la mejor respuesta, 1 extra. La última ronda vale doble.

**Defensa de la nave** (6 oleadas, cooperativo): todos giran alrededor de la nave con la palanca. Cada uno cambia cuando quiera entre torreta, que dispara, y escudo, que tapa un arco. Los meteoritos de hierro solo se paran con escudo. La nave tiene 10 de vida, y la cápsula verde repara 2 si alguien la recoge. En la última oleada viene un meteorito gigante.

**El impostor** (3 rondas, desde 3 jugadores, mejor desde 4): todos reciben un lugar secreto y un rol, menos el impostor. Conversan hasta 5 minutos y votan. Se vota antes si más de la mitad lo pide. El impostor gana 4 puntos si adivina el lugar y 3 si no lo descubren. Si lo atrapan, 2 puntos a quienes votaron por él y 1 al resto del grupo. Si adivina mal, 2 puntos a cada uno del grupo.

**Teléfono descompuesto** (desde 3 jugadores, mejor desde 4): cada uno escribe una frase, otro la dibuja en 60 segundos, el siguiente adivina el dibujo, y así. Al final la TV muestra cada cuaderno y se vota por la mejor hoja (1 punto por voto).

**Artista falsificador** (3 rondas, desde 3 jugadores, mejor desde 4): entre todos hacen un dibujo, un trazo por turno y dos vueltas. Uno no sabe la palabra. Si no lo descubren gana 3 puntos. Si lo descubren puede adivinar la palabra: si acierta gana 2 y el grupo 1; si no, el grupo gana 2.

**Sumo** (5 rondas): arrastra el dedo para moverte y toca "¡Embiste!" para empujar. Una barrera de paja protege el borde: cada uno de sus 8 tramos aguanta 3 golpes (los fuertes valen por 2) y, cuando se rompe, por ahí se puede caer. La tarima se achica desde los 14 segundos y a los 28 empieza la muerte súbita, sin barrera, así que una ronda nunca pasa de 32. El último en pie gana 3 puntos. Con 3 o más jugadores, el último en caer gana 1.

Los poderes caen a la tarima y duran unos segundos: el arroz te hace gigante, el rayo te hace más rápido y el guante te hace empujar más fuerte.

**El mentiroso** (5 rondas): inventa una respuesta falsa y luego vota por la verdadera. Las mentiras que engañaron a alguien se revelan de a una y la verdad al final. Acertar da 2 puntos y cada persona que engañes te da 1.

**Papa caliente** (10 rondas): quien tiene la papa corre un poco más y debe tocar a otro para pasarla. Nadie sabe cuándo explota (entre 9 y 19 segundos). Todos ganan 1 punto, menos quien la tenía. "¡Salta!" da un impulso.

**Un, dos, tres, momia es** (4 rondas): mantén apretado para correr y suelta cuando la momia se dé vuelta. Si te ve moviéndote, retrocedes. Puntos por llegada: 5, 3, 2 y 1.

**Dibuja y adivina** (desde 2 jugadores): por turnos, uno elige entre 3 palabras y la dibuja en su celular mientras se ve en vivo en la TV. Los demás escriben qué es: hasta 100 puntos según la rapidez, y 40 para quien dibuja por cada acierto. Las difíciles valen una vez y media.

**¿Quién sería?** (10 rondas, desde 3 jugadores): todos votan por quien mejor calce con la frase. Votar igual que la mayoría da 2 puntos, y 3 si es unánime. Al final se entregan los premios.

**Pichanga** (4 partidos de 45 segundos): fútbol en dos equipos que se mezclan en cada partido. Cada arco tiene un arquero automático, más rápido si el equipo tiene menos gente. Ganar da 3 puntos, empatar 1 y cada gol propio 1.

**Guerra de pintura** (3 rondas de 40 segundos): cada uno pinta el piso por donde pasa. "¡Bomba de pintura!" mancha un círculo y frena a quien esté debajo. Puntos por superficie: 5, 3, 2 y 1.

**Mímica** (desde 3 jugadores): por turnos de 1 minuto, uno actúa sin hablar lo que dice su celular y los demás adivinan en voz alta. Quien actúa toca el nombre de quien acertó: 2 puntos para esa persona y 1 para quien actúa. Se puede pasar 2 veces por turno.

**Dos verdades y una mentira** (desde 3 jugadores): cada uno escribe tres cosas sobre sí mismo y los demás buscan la falsa. Descubrirla da 2 puntos, y engañar 1 por persona.

**Cartas locas** (2 rondas): el juego tradicional de botar por figura o por número. Cada uno ve sus cartas en el celular y la mesa está en la TV. Hay cartas para saltar a alguien, cambiar el sentido, hacer robar 2 o 3, elegir la figura que manda (carta loca) y el remolino, en que todos pasan su mano al que sigue. Quien queda con una carta debe tocar "¡Última!": si otro lo pilla antes, roba 2. Puntos según las cartas que quedan: 5, 3, 2 y 1. Cada turno dura 20 segundos y cada ronda, unos 5 minutos como máximo.

**Ojo de lince** (3 rondas de 12 fichas): la TV muestra una ficha con 6 dibujos y cada celular tiene otra. Siempre hay un solo dibujo repetido entre las dos: el primero que lo toca en su celular gana la ficha y 1 punto. Equivocarse deja 2 segundos sin poder tocar. En la segunda ronda la ficha gira y en la tercera sale sin colores.

**Si a la TV le sale el protector de pantalla**: la página trata de evitarlo, pero algunas TV no hacen caso. En Android TV, busca en Configuración «Protector de pantalla» o «Modo ambiente» y elige «Nunca» o el tiempo más largo.

**Sonido**: en la TV, presiona OK (o haz clic) en "Activar sonido".

## Jugar sin internet

Con Node.js (https://nodejs.org) instalado, abre `Jugar en Windows.bat` o `Jugar en Mac o Linux.command`. Los celulares deben estar en el mismo wifi que el computador. Si Windows pregunta por el firewall, permite el acceso en redes privadas.

## Para cambiar cosas

- Cada juego tiene dos archivos: `juegos/NOMBRE.js` (reglas, tiempos y puntos, al inicio) y `public/juegos/NOMBRE.js` (pantallas de la TV y del celular)
- Para agregar un juego: crea esos dos archivos y suma su nombre a la lista `JUEGOS` de `servidor.js` y a los `<script>` de `public/tv.html` y `public/control.html`
- Preguntas y frases: carpeta `datos`
- Logo e íconos: `public/marca`
- Sonidos: `public/sonido.js`

Para programar o seguir con una IA: `AGENTS.md`. Pruebas: `node pruebas/datos.mjs`, `node pruebas/salas.mjs`, `node pruebas/basura.mjs` y `node pruebas/jugar.mjs`.

Licencias de los componentes usados: `LICENCIAS.txt`.
