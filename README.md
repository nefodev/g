# Patio de Juegos

Dos juegos para 2 a 6 personas. La TV es la pantalla y cada celular es un control. Todos entran a la misma web y se unen con un código de 4 letras.

## Instalarlo en el VPS con Docker

```
git clone https://github.com/nefodev/g.git
cd g
docker compose up -d --build
```

Queda en `http://IP-DEL-SERVIDOR:3000`. Para usar otro puerto, crea un archivo `.env` con `PUERTO=8080`.

Para actualizar cuando haya cambios (corta las partidas en curso):

```
git pull && docker compose up -d --build
```

### Con dominio y HTTPS

El juego usa WebSocket, así que el proxy debe dejarlo pasar. Con Caddy basta con `reverse_proxy localhost:3000`. Con Nginx:

```
location / {
  proxy_pass http://127.0.0.1:3000;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_set_header Host $host;
}
```

Las salas viven en la memoria: usa una sola copia del contenedor.

## Para jugar

1. En la TV entra a la dirección y elige "Usar esta pantalla como TV". También puedes ir directo a la dirección terminada en `/tv`.
2. Cada jugador entra a la misma dirección en su celular y escribe el código, o escanea el QR.
3. El primero en entrar es el anfitrión y elige el juego en su celular.

## Reglas

**Sumo** (3 rondas): arrastra el dedo para moverte y toca "¡Embiste!" para empujar. La tarima se achica desde los 8 segundos. El último en pie gana 3 puntos. Con 3 o más jugadores, el último en caer gana 1. Si los últimos caen juntos, cada uno gana 1.

**El mentiroso** (5 rondas): inventa una respuesta falsa y luego vota por la verdadera. Acertar da 2 puntos y cada persona que engañes te da 1.

## Jugar sin internet

Con Node.js (https://nodejs.org) instalado, abre `Jugar en Windows.bat` o `Jugar en Mac o Linux.command`. Los celulares deben estar en el mismo wifi que el computador. Si Windows pregunta por el firewall, permite el acceso en redes privadas.

## Para cambiar cosas

- Preguntas: `preguntas.js`
- Rondas y tiempos: al inicio de `servidor.js`

Incluye qrcode-generator (licencia MIT) y las fuentes Lilita One y Nunito (licencia OFL).
