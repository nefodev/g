#!/usr/bin/env bash
# Espera a que el juego responda dentro del contenedor.
for _ in $(seq 1 30); do
  if docker exec nefo-g wget -qO /dev/null http://127.0.0.1:3000/ 2>/dev/null; then printf "\033[32mEl juego responde.\033[0m\n"; exit 0; fi
  sleep 1
done
printf "\033[31mEl juego no respondió. Revisa: docker logs nefo-g\033[0m\n"; exit 1
