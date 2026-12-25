# Patio de Juegos

Dos juegos para 2 a 6 personas. La TV es la pantalla y cada celular es un control. Todos entran a la misma web y se unen con un código de 4 letras.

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
2. Cada jugador entra a la misma dirección en su celular y escribe el código, o escanea el QR.
3. El primero en entrar es el anfitrión y elige el juego en su celular.

## Reglas

**Sumo** (3 rondas): arrastra el dedo para moverte y toca "¡Embiste!" para empujar. Una barrera de paja protege el borde: cada uno de sus 8 tramos aguanta 3 golpes (los fuertes valen por 2) y, cuando se rompe, por ahí se puede caer. La tarima se achica desde los 14 segundos y a los 28 empieza la muerte súbita, sin barrera, así que una ronda nunca pasa de 32. El último en pie gana 3 puntos. Con 3 o más jugadores, el último en caer gana 1.

Los poderes caen a la tarima y duran unos segundos: el arroz te hace gigante, el rayo te hace más rápido y el guante te hace empujar más fuerte.

**El mentiroso** (5 rondas): inventa una respuesta falsa y luego vota por la verdadera. Las mentiras que engañaron a alguien se revelan de a una y la verdad al final. Acertar da 2 puntos y cada persona que engañes te da 1.

**Sonido**: en la TV, presiona OK (o haz clic) en "Activar sonido".

## Jugar sin internet

Con Node.js (https://nodejs.org) instalado, abre `Jugar en Windows.bat` o `Jugar en Mac o Linux.command`. Los celulares deben estar en el mismo wifi que el computador. Si Windows pregunta por el firewall, permite el acceso en redes privadas.

## Para cambiar cosas

- Preguntas (112, por categoría): `preguntas.js`
- Rondas, tiempos, poderes, peso de los luchadores (`PESO`) y barrera (`BARRERA`): al inicio de `servidor.js`
- Sonidos: `public/sonido.js`

Incluye qrcode-generator (licencia MIT) y las fuentes Lilita One y Nunito (licencia OFL).
