@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Falta instalar Node.js. Descargalo gratis en https://nodejs.org y vuelve a abrir este archivo.
  pause
  exit /b
)
set ABRIR=1
node servidor.js
pause
