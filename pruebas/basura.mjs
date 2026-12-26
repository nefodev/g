// Manda miles de mensajes sin sentido a todos los juegos: el servidor no debe caerse ni registrar errores.
// Uso: node pruebas/basura.mjs   (Node 22 o más nuevo; 25 segundos)
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
const raiz = path.join(import.meta.dirname, '..'), PUERTO = 3998, U = 'ws://127.0.0.1:' + PUERTO, L = 'BCDFGHJKLMNPQRSTVWXZ';
const uno = a => a[Math.floor(Math.random() * a.length)];
const VALORES = [0, 1, -1, 3, 99, 1e9, null, true, '', 'x', 'length', '__proto__', 'constructor', 'map', [], [1, 2], [null], {}, 'á'.repeat(200), 1.5, '0'];
const TIPOS = ['dibujo', 'carta', 'roba', 'pasa', 'ultima', 'pilla', 'adivino', 'verdades', 'vivo', 'torneo', 'siguiente', 'largo', 'corre', 'intento', 'palabra', 'tema', 'comodin', 'resp', 'trampa', 'seguir', 'tiro', 'paso', 'turbo', 'chicle', 'frase', 'voto', 'mentira', 'palanca', 'embiste', 'adivina', 'apura', 'texto', 'trazo', 'deshace', 'borra', 'miDibujo', 'listo', 'fuego', 'modo', 'robot', 'nivel', '__proto__'];
const srv = spawn(process.execPath, ['servidor.js'], { cwd: raiz, env: { ...process.env, PORT: PUERTO, MAX_IP: 999, MAX_TV_IP: 99 } });
let errores = '', cayo = false; srv.stderr.on('data', d => { errores += d; }); srv.on('exit', () => { cayo = true; });
await new Promise(r => srv.stdout.once('data', d => { if (/ya está en uso/.test(d)) { console.log(`El puerto ${PUERTO} está ocupado por otro servidor: ciérralo antes de probar.`); process.exit(1); } r(); }));
process.on('exit', () => srv.kill()); // aunque la prueba falle, no queda un servidor abierto
let enviados = 0;
fs.readdirSync(path.join(raiz, 'juegos')).filter(f => f[0] !== '_').forEach((f, a) => {
  const sala = 'X' + L[a % 20] + L[Math.floor(a / 20)] + 'X', juego = f.replace('.js', ''), ws = []; new WebSocket(`${U}/ws-tv?sala=${sala}`);
  for (let i = 0; i < 4; i++) { const w = new WebSocket(U + '/ws'); w.onopen = () => w.send(JSON.stringify({ t: 'hola', id: sala + i, nombre: 'B' + i, sala })); ws.push(w); }
  setTimeout(() => { ws[0].send('{"t":"robot","v":1}'); ws[0].send(JSON.stringify({ t: 'jugar', juego })); }, 800);
  setInterval(() => { for (const w of ws) if (w.readyState === 1) for (let k = 0; k < 4; k++) { const m = { t: uno(TIPOS) }; for (const c of ['i', 'n', 'x', 'y', 'v', 'p', 'f', 'k', 'c', 'g', 'l', 'ms', 'antes', 'texto']) if (Math.random() < .4) m[c] = uno(VALORES); w.send(JSON.stringify(m)); enviados++; } }, 40);
});
setTimeout(() => {
  const bien = !cayo && !errores; console.log(`${enviados} mensajes. ${cayo ? 'EL SERVIDOR SE CAYÓ' : 'El servidor sigue vivo.'}`); if (errores) console.log(errores.slice(0, 1500));
  console.log(bien ? 'TODO BIEN' : 'HAY FALLAS'); srv.kill(); process.exit(bien ? 0 : 1);
}, 25000);
