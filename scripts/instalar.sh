#!/usr/bin/env bash
# Patio de Juegos: instalación en el servidor (Docker + Caddy compartido en la red «proxy»).
# Uso:  bash scripts/instalar.sh
# Opcionales: G_DOMINIO=g.nefo.cl  G_SITIOS=/ruta/a/sitios (por defecto ~/proxy/sitios)  G_CADDY=caddy (nombre del contenedor)
# Se puede repetir sin problema: si el sitio ya existe, no lo toca.
set -euo pipefail
cd "$(dirname "$0")/.."
verde(){ printf "\033[32m%s\033[0m\n" "$*"; }
rojo(){ printf "\033[31m%s\033[0m\n" "$*"; }
paso(){ printf "\n\033[1m== %s ==\033[0m\n" "$*"; }

DOM="${G_DOMINIO:-g.nefo.cl}"; CADDY="${G_CADDY:-caddy}"; SITIOS="${G_SITIOS:-$HOME/proxy/sitios}"
[[ "$DOM" =~ ^[a-z0-9]([a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$ ]] || { rojo "La dirección '$DOM' no parece válida."; exit 1; }

paso "1. Revisando el servidor"
docker compose version >/dev/null 2>&1 || { rojo "Falta Docker o 'docker compose', o tu usuario no puede usarlos."; exit 1; }
docker network inspect proxy >/dev/null 2>&1 || { rojo "No existe la red 'proxy' del Caddy compartido (mira: docker network ls)."; exit 1; }
[[ -d "$SITIOS" ]] || { rojo "No existe la carpeta de sitios de Caddy: $SITIOS (indícala con G_SITIOS=/ruta)."; exit 1; }
docker ps --format '{{.Names}}' | grep -qx "$CADDY" || { rojo "Caddy no está corriendo con el nombre '$CADDY' (indícalo con G_CADDY=nombre)."; exit 1; }
verde "Docker, red y Caddy listos."

paso "2. Levantando el juego"
docker compose up -d --build
bash scripts/esperar.sh

paso "3. Publicando en Caddy"
ARCH="$SITIOS/${DOM%%.*}.caddy"
recargar(){ docker exec "$CADDY" caddy validate --config /etc/caddy/Caddyfile && docker exec "$CADDY" caddy reload --config /etc/caddy/Caddyfile; }
if [[ -e "$ARCH" ]]; then
  if grep -q 'nefo-g:3000' "$ARCH"; then verde "El sitio ya existía: $ARCH"
  else rojo "Ya existe $ARCH y es de otra cosa. No lo toco: revísalo antes de seguir."; exit 1; fi
else
  sed "s/g\.nefo\.cl/$DOM/g" caddy/g.caddy | grep -v '^#' > "$ARCH"
  # si el Caddyfile del servidor no define el bloque «registro», se quita esa línea
  grep -qs '^(registro)' "$(dirname "$SITIOS")/Caddyfile" || sed -i '/import registro/d' "$ARCH"
  if SALIDA="$(recargar 2>&1)"; then verde "Sitio creado y Caddy recargado."
  else
    rm -f "$ARCH"; docker exec "$CADDY" caddy reload --config /etc/caddy/Caddyfile >/dev/null 2>&1 || true
    rojo "Caddy no aceptó el sitio. Se deshizo el cambio y tus otras webs siguen igual. Detalle:"; echo "$SALIDA" | tail -5; exit 1
  fi
fi

paso "Listo"
if getent hosts "$DOM" >/dev/null 2>&1; then verde "En la TV: https://$DOM/tv     En los celulares: https://$DOM"
else rojo "Falta el DNS: '$DOM' todavía no apunta a ningún servidor. Crea el registro A con la IP de este servidor."; fi
