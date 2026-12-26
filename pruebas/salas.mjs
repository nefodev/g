// Prueba el menú: salir, reiniciar, sacar a alguien y sala nueva, y que solo pueda quien manda.
// Uso: node pruebas/salas.mjs   (Node 22 o más nuevo; unos 2 minutos)
import { spawn } from 'node:child_process';
import path from 'node:path';
const PUERTO = 3997, U = 'ws://127.0.0.1:' + PUERTO, pausa = ms => new Promise(r => setTimeout(r, ms));
const srv = spawn(process.execPath, ['servidor.js'], { cwd: path.join(import.meta.dirname, '..'), env: { ...process.env, PORT: PUERTO, MAX_IP: 999, MAX_TV_IP: 99 } });
let errores = '', fallas = 0; srv.stderr.on('data', d => { errores += d; });
await new Promise(r => srv.stdout.once('data', d => { if (/ya está en uso/.test(d)) { console.log(`El puerto ${PUERTO} está ocupado por otro servidor: ciérralo antes de probar.`); process.exit(1); } r(); }));
process.on('exit', () => srv.kill());
const ve = (que, ok) => { if (!ok) fallas++; console.log((ok ? 'BIEN  ' : 'MAL   ') + que); };
const abre = ruta => new Promise(r => { const w = new WebSocket(U + ruta), p = { w, e: null, ult: null, fases: [], di: o => w.send(JSON.stringify(o)) }; w.onmessage = x => { const m = JSON.parse(x.data); if (m.t === 'cuadro' || m.t === 'vivo') return; p.ult = m; if (m.t === 'estado') { p.e = m; p.fases.push(m.fase); } }; w.onopen = () => r(p); });
const entra = async (sala, id, extra = {}) => { const p = await abre('/ws'); p.di({ t: 'hola', id: sala + id, nombre: 'J' + id, sala, ...extra }); await pausa(120); return p; };
async function mesa(sala, n) { const tv = await abre('/ws-tv?sala=' + sala), l = []; for (let i = 0; i < n; i++) l.push(await entra(sala, i)); return [tv, l]; }

{ const [tv, l] = await mesa('BBBB', 3);
  ve('cada juego tiene su tipo', l[0].e.menu.length === 20 && l[0].e.menu.every(g => ['accion', 'conversar', 'dibujar', 'preguntas', 'mesa'].includes(g.tipo)));
  l[1].di({ t: 'nueva' }); l[1].di({ t: 'sacar', n: l[2].e.yo }); for (const n of ['x', null, -1, 99, {}, l[0].e.yo]) l[0].di({ t: 'sacar', n }); l[0].di({ t: 'reinicia' }); await pausa(200);
  ve('quien no manda no puede sacar ni cambiar la sala, y los datos raros se ignoran', tv.e.sala === 'BBBB' && tv.e.jugadores.length === 3 && tv.e.fase === 'sala');
  l[0].di({ t: 'jugar', juego: 'sumo' }); await pausa(5000); const antes = tv.e.fase; tv.fases = [];
  l[1].di({ t: 'reinicia' }); tv.di({ t: 'nueva' }); await pausa(200);
  ve('en plena partida, ni la TV ni quien no manda la cortan', tv.e.fase === antes && !tv.fases.includes('sala') && tv.e.sala === 'BBBB');
  l[0].di({ t: 'reinicia' }); await pausa(200);
  ve('reiniciar parte el mismo juego desde el comienzo', antes === 'pelea' && tv.e.juego === 'sumo' && tv.e.fase === 'cuenta' && tv.e.ronda === 1 && tv.fases[0] === 'sala');
  l[2].di({ t: 'salir' }); await pausa(200);
  ve('al salir uno, los demás siguen jugando', l[2].ult.t === 'pedirNombre' && tv.e.juego === 'sumo' && tv.e.jugadores.filter(j => j.aqui).length === 2);
  l[2].di({ t: 'hola', id: 'BBBB2', nombre: 'J2', sala: 'BBBB' }); await pausa(150); const solo = l[2].ult.t;
  l[2].di({ t: 'hola', id: 'BBBB2', nombre: 'J2', sala: 'BBBB', entra: 1 }); await pausa(150);
  ve('quien salió no vuelve solo, pero puede entrar de nuevo', solo === 'pedirNombre' && l[2].ult.t === 'estado');
  l[0].di({ t: 'salir' }); await pausa(200);
  ve('si sale quien manda, manda otro', l[1].e.manda && tv.e.juego === 'sumo'); }

{ const [tv, l] = await mesa('CCCC', 2);
  l[0].di({ t: 'jugar', juego: 'sumo' }); await pausa(300); l[1].w.close(); await pausa(600);
  const espera = tv.e.juego === 'sumo'; l[0].di({ t: 'sacar', n: 1 }); await pausa(300);
  ve('sacar a alguien que se cortó termina la espera', espera && tv.e.fase === 'sala');
  const p = await entra('CCCC', 1); ve('el sacado no vuelve solo al reconectarse', p.ult.t === 'pedirNombre'); }

{ const [tv, l] = await mesa('DDDD', 2);
  l[0].di({ t: 'nueva' }); await pausa(200); const cod = tv.e.sala;
  ve('sala nueva: cambia el código y salen todos', cod !== 'DDDD' && !tv.e.jugadores.length && l.every(p => p.ult.t === 'cerrada'));
  const p = await entra('DDDD', 0); ve('el código anterior ya no sirve', p.ult.t === 'noSala');
  l[0].di({ t: 'hola', id: 'DDDD0', nombre: 'J0', sala: cod, entra: 1 }); await pausa(150);
  ve('se entra con el código nuevo', l[0].ult.t === 'estado' && tv.e.jugadores.length === 1);
  tv.di({ t: 'nueva' }); await pausa(200); ve('también desde la TV en la sala de espera', tv.e.sala !== cod && l[0].ult.t === 'cerrada'); }

{ const [tv, l] = await mesa('FFFF', 2);
  l[0].di({ t: 'largo', v: 'corta' }); l[0].di({ t: 'torneo' }); await pausa(400); const g = tv.e.juego; l[0].di({ t: 'reinicia' }); await pausa(300);
  ve('en un torneo, reiniciar repite el juego sin perder la cuenta', tv.e.juego === g && tv.e.torneo && tv.e.torneo.van === 1); }

{ const [tv, l] = await mesa('HHHH', 2);
  l[0].di({ t: 'largo', v: 'corta' }); let visto = 0;
  for (let i = 0; i < 300 && tv.e.juego !== 'duelo'; i++) { l[0].di({ t: 'sala' }); l[0].di({ t: 'torneo' }); await pausa(60); } // el primer juego es al azar: se repite hasta que toque uno corto
  for (let i = 0; i < 900 && tv.e.fase !== 'final'; i++) { if (tv.e.fase === 'fuego') l[0].di({ t: 'tiro', ms: 200 }); await pausa(150); }
  if (tv.e.fase === 'final' && !tv.e.torneo.fin) { l[1].w.close(); await pausa(200); l[0].di({ t: 'siguiente' }); await pausa(500); visto = tv.e.fase === 'final' && tv.e.espera && tv.e.espera.length === 1; await entra('HHHH', 1); await pausa(400); }
  ve('«Siguiente» espera a quien se acaba de cortar y el torneo sigue', visto && tv.e.torneo && tv.e.torneo.van === 2 && tv.e.fase !== 'sala'); }

{ const [tv, l] = await mesa('GGGG', 2);
  l[0].di({ t: 'largo', v: 'corta' }); l[0].di({ t: 'jugar', juego: 'duelo' });
  for (let i = 0; i < 900 && tv.e.fase !== 'final'; i++) { if (tv.e.fase === 'fuego') l[0].di({ t: 'tiro', ms: 200 }); await pausa(150); }
  const fin = tv.e.fase; if (fin !== 'final') console.log('      (el duelo no alcanzó a terminar: ' + fin + ')'); l[0].di({ t: 'reinicia' }); await pausa(300);
  ve('la revancha parte de cero', fin === 'final' && tv.e.juego === 'duelo' && tv.e.fase !== 'final' && tv.e.jugadores.every(j => !j.puntos)); }

{ const [tv, l] = await mesa('JJJJ', 2), n0 = l[0].e.yo, n1 = l[1].e.yo;
  l[1].di({ t: 'puesto', n: n0 }); for (const n of [-1, 6, '3', null, 1.5]) l[1].di({ t: 'puesto', n }); await pausa(150);
  const igual = l[1].e.yo === n1 && l[0].e.yo === n0; l[1].di({ t: 'puesto', n: 5 }); await pausa(150);
  ve('se puede elegir un personaje libre, pero no el de otra persona', igual && l[1].e.yo === 5);
  l[0].di({ t: 'robot', v: 1 }); await pausa(150); const r = tv.e.jugadores.find(j => j.robot).n; l[1].di({ t: 'puesto', n: r }); await pausa(150);
  ve('un robot cede su personaje y nadie queda repetido', l[1].e.yo === r && new Set(tv.e.jugadores.map(j => j.n)).size === 3);
  const p = await entra('JJJJ', 7, { n: 4 }), q = await entra('JJJJ', 8, { n: 4 }); ve('al entrar se recibe el favorito solo si está libre', p.e.yo === 4 && q.e.yo !== 4);
  l[0].di({ t: 'robot', v: -1 }); l[0].di({ t: 'jugar', juego: 'sumo' }); await pausa(300); const antes = l[1].e.yo; l[1].di({ t: 'puesto', n: 2 }); await pausa(150);
  ve('en plena partida no se cambia de personaje', tv.e.fase !== 'sala' && l[1].e.yo === antes); }

if (errores) console.log(errores.slice(0, 1500));
const bien = !fallas && !errores; console.log(bien ? '\nTODO BIEN' : '\nHAY FALLAS'); process.exit(bien ? 0 : 1);
