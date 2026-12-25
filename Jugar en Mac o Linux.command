#!/bin/bash
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Falta instalar Node.js: https://nodejs.org"; read -r; exit 1; }
ABRIR=1 node servidor.js
