#!/usr/bin/env bash
# Patio de Juegos: actualizar a la última versión del repositorio (corta las partidas en curso).
set -euo pipefail
cd "$(dirname "$0")/.."
git pull --ff-only
docker compose up -d --build
bash scripts/esperar.sh
