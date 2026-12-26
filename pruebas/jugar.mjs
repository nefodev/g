// Juega partidas completas de todos los juegos con robots y revisa que terminen y que no se filtren secretos.
// Uso: node pruebas/jugar.mjs            (todos)      node pruebas/jugar.mjs sumo trivia   (algunos)
// Necesita Node 22 o más nuevo. Levanta su propio servidor en el puerto 3999. Tarda unos 6 minutos.
import { spawn } from 'node:child_process';
import path from 'node:path';
const raiz = path.join(import.meta.dirname, '..'), PUERTO = 3999, U = 'ws://127.0.0.1:' + PUERTO, LETRAS = 'BCDFGHJKLMNPQRSTVWXZ';
const TODOS = { trivia: [2, 6], carrera: [2, 6], duelo: [2, 3], frase: [3, 6], sumo: [2, 5], mentira: [2, 4], impostor: [3, 6], telefono: [3, 6], artista: [3, 5], nave: [2, 4], papa: [2, 5], momia: [2, 5], pinta: [2, 5], quien: [3, 6], pichanga: [2, 5], pintura: [2, 6], mimica: [4], verdades: [3, 6], cartas: [2, 6], lince: [2, 6], torneo: [3] };
const pedidos = process.argv.slice(2).filter(j => TODOS[j]), lista = pedidos.length ? pedidos : Object.keys(TODOS);
const al = n => Math.floor(Math.random() * n);
const linea = () => { const p = []; let x = 500, y = 500; for (let i = 0; i < 40; i++) { x = Math.max(0, Math.min(1000, x + al(80) - 40)); y = Math.max(0, Math.min(1000, y + al(80) - 40)); p.push(x, y); } return p; };

const palabras = {}; // el dibujante de prueba la deja aquí para que los demás acierten
const CON_ROBOTS = ['trivia', 'carrera', 'duelo', 'sumo', 'mentira', 'nave', 'papa', 'momia', 'pichanga', 'pintura', 'cartas', 'lince']; // una sola persona con 1 y con 5 robots

const LARGO = process.env.LARGO || 'normal'; // LARGO=corta node pruebas/jugar.mjs
function partida(pedido, n, sala, robots = 0, nivel = 'normal') {
  let juego = pedido; // en el torneo va cambiando
  return new Promise(listo => {
    const mal = new Set(), bots = [], abiertos = [], cortes = [];
    let F = null, ultimo = null;
    const fin = ok => { clearTimeout(tope); clearInterval(reloj); cortes.forEach(clearInterval); abiertos.forEach(w => w.close()); listo({ juego: pedido, n, robots, nivel, puntos: ultimo && ultimo.jugadores.map(j => j.nombre + ' ' + j.puntos).join(', '), cierre: ultimo && ultimo.cierre && ultimo.cierre.titulo, ok: ok && !mal.size, mal: [...mal], fase: ultimo && ultimo.fase }); };
    const tope = setTimeout(() => { mal.add('no terminó'); fin(false); }, ['torneo', 'mimica'].includes(pedido) || LARGO === 'larga' ? 560000 : pedido === 'cartas' ? 680000 : 290000);
    const HACEN = { sumo: ['embestir'], carrera: ['usar el turbo', 'tirar chicle'], nave: ['disparar', 'cubrir con el escudo'], papa: ['pasar la papa', 'saltar'], momia: ['ser pillado por la momia', 'llegar a la meta'], pinta: ['ver el dibujo en la TV', 'adivinar'], pichanga: ['chutear', 'hacer un gol'], pintura: ['pintar', 'tirar una bomba'], mimica: ['adivinar', 'pasar'], verdades: ['descubrir la mentira o engañar'], cartas: ['robar', 'botar una especial', 'decir última', 'pillar'], lince: ['ganar una ficha', 'equivocarse'] }, visto = new Set(); // lo que debe pasar al menos una vez
    const mira = m => {
      if (juego === 'sumo' && m.l.some(l => l[6])) visto.add('embestir');
      if (juego === 'carrera') { if (m.l.some(l => l[3])) visto.add('usar el turbo'); if (m.o.length) visto.add('tirar chicle'); }
      if (juego === 'papa') { if (m.k) visto.add('pasar la papa'); if (m.l.some(l => l[4])) visto.add('saltar'); }
      if (juego === 'momia') { if (m.l.some(l => l[3])) visto.add('ser pillado por la momia'); if (m.l.some(l => l[1] === 1)) visto.add('llegar a la meta'); }
      if (juego === 'pinta' && m.l.length) visto.add('ver el dibujo en la TV');
      if (juego === 'pichanga' && m.k) visto.add('chutear');
      if (juego === 'pintura') { if (/[1-6]/.test(m.p)) visto.add('pintar'); if (m.b.length) visto.add('tirar una bomba'); }
      if (juego === 'nave') { if (m.b.length) visto.add('disparar'); if (m.e.some(e => e[1] === 'escudo')) visto.add('cubrir con el escudo'); }
    };
    const tv = new WebSocket(`${U}/ws-tv?sala=${sala}`); abiertos.push(tv);
    tv.onmessage = e => {
      const m = JSON.parse(e.data); if (m.t === 'cuadro') { F = m; mira(m); return; } if (m.t !== 'estado') return; ultimo = m; if (m.juego) juego = m.juego;
      const texto = JSON.stringify(m); // la TV la ven todos: no puede recibir secretos antes de tiempo
      if (!['resultado', 'ultima'].includes(m.fase) && /"(imp|falso|soyFalso|impostor|palabra|lugar|rol)":/.test(texto)) mal.add('la TV recibió un secreto en ' + m.fase);
      if (juego === 'pinta' && (m.listos || []).length) visto.add('adivinar');
      if (juego === 'pichanga' && m.fase === 'gol') visto.add('hacer un gol');
      if (juego === 'mimica') (m.hechas || []).forEach(x => visto.add(x[1] < 0 ? 'pasar' : 'adivinar'));
      if (juego === 'verdades') { if (m.fase === 'resultado' && Object.keys(m.gana).length) visto.add('descubrir la mentira o engañar'); if (m.fase !== 'resultado' && /"(falsa|mias)":/.test(texto)) mal.add('se supo la mentira antes'); }
      if (juego === 'cartas') { if (/"(mano|sirven|miUltima)":/.test(texto)) mal.add('la TV recibió las cartas de alguien'); const e = m.ev; if (e) visto.add({ roba: 'robar', ultima: 'decir última', pilla: 'pillar' }[e.tipo] || (typeof e.c[1] === 'number' ? 'botar' : 'botar una especial')); }
      if (juego === 'lince') { if ('carta' in m) mal.add('la TV recibió la ficha de alguien'); if (m.ult && m.ult.n >= 0) visto.add('ganar una ficha'); if ((m.orden || []).some(o => o[2])) visto.add('equivocarse'); }
      if (juego === 'trivia' && m.fase !== 'solucion' && ('ok' in m || 'fuera' in m)) mal.add('la TV recibió la respuesta antes');
      if (pedido === 'torneo') { if (m.fase === 'final' && m.torneo.fin) { if (m.torneo.van !== 3 || m.torneo.tabla.reduce((a, x) => a + x[1], 0) < 15) mal.add('la cuenta del torneo no calza'); fin(true); } return; }
      if (m.fase === 'final') { (HACEN[juego] || []).filter(x => !visto.has(x) && !(robots && x === 'pillar')).forEach(x => mal.add('nadie logró ' + x)); fin(true); }
    };
    for (let i = 0; i < n; i++) {
      const b = { w: null, i, e: null }; bots.push(b);
      const abrir = () => {
      const w = b.w = new WebSocket(U + '/ws'); abiertos.push(w);
      const di = (o, d = 150 + al(350)) => setTimeout(() => w.readyState === 1 && w.send(JSON.stringify(o)), d);
      w.onopen = () => di({ t: 'hola', id: sala + i, nombre: 'Robot ' + (i + 1), sala }, i * 40);
      w.onmessage = e => {
        const m = JSON.parse(e.data); if (m.t !== 'estado') return;
        const a = b.e, nuevo = !a || ['fase', 'ronda', 'turno', 'ver'].some(k => a[k] !== m[k]), f = m.fase; b.e = m;
        if (f === 'sala' && m.manda && robots && !b.pidio) { b.pidio = true; di({ t: 'nivel', v: nivel }, 100); for (let k = 0; k < robots; k++) di({ t: 'robot', v: 1 }, 150 + k * 40); }
        if (f === 'sala' && m.manda && m.jugadores.length >= n + robots && !b.ya) { b.ya = true; di({ t: 'largo', v: pedido === 'torneo' ? 'corta' : LARGO }, 20); di(pedido === 'torneo' ? { t: 'torneo' } : { t: 'jugar', juego: pedido }); }
        if (f === 'final' && m.manda && m.torneo && !m.torneo.fin && b.van !== m.torneo.van) { b.van = m.torneo.van; di({ t: 'siguiente' }); }
        if (m.juego) juego = m.juego;
        if ((m.impostor && (m.lugar || m.rol)) || (m.soyFalso && m.palabra)) mal.add('el celular recibió un secreto ajeno');
        if (['mentira', 'frase'].includes(juego) && f === 'votar' && m.ops.some(o => 'verdad' in o || 'de' in o)) mal.add('se supo el autor antes de votar');
        if (juego === 'mimica' && m.fase === 'actua') {
          if (m.quien !== m.yo && 'palabra' in m) mal.add('se supo la palabra');
          if (m.palabra && m.palabra !== b.pal) { b.pal = m.palabra; const o = m.jugadores.filter(j => j.n !== m.yo); if (m.va < 5) di(m.va === 1 ? { t: 'paso' } : { t: 'adivino', n: o[al(o.length)].n }, 500); }
        }
        if (juego === 'cartas' && f === 'mesa') {
          if (m.mano && m.mano.length !== m.orden.find(o => o[0] === m.yo)[1]) mal.add('la mano no calza con lo que muestra la TV');
          if (m.miUltima && !b.dicha) { b.dicha = true; if (b.olvida = !b.olvida) di({ t: 'pasa' }); else di({ t: 'ultima' }); } else if (!m.miUltima) b.dicha = false;
          if (m.pillable != null && m.pillable !== m.yo) di({ t: 'pilla' });
          const k = m.ver + ' ' + m.robo; if (m.toca && b.k !== k) { b.k = k; di(m.sirven.length ? { t: 'carta', i: m.sirven[al(m.sirven.length)], p: al(4) } : { t: m.robo ? 'pasa' : 'roba' }, 1300 + al(300)); }
        }
        if (juego === 'lince') {
          if ('centro' in m) mal.add('el celular recibió la ficha de la TV');
          if (f === 'juega' && m.carta && b.k !== m.ver && ultimo && ultimo.ver === m.ver && ultimo.centro) { b.k = m.ver; const s = m.carta.i.filter(x => ultimo.centro.i.includes(x)); if (s.length !== 1) mal.add('dos fichas con ' + s.length + ' dibujos en común'); if (al(4) === 0) di({ t: 'dibujo', k: m.ver, s: m.carta.i.find(x => x !== s[0]) }, 300); di({ t: 'dibujo', k: m.ver, s: s[0] }, 900 + al(2500)); }
        }
        if (!nuevo) return;
        if (juego === 'mimica' && m.fase === 'prepara' && m.quien === m.yo) di({ t: 'listo' });
        if (juego === 'verdades' && m.fase === 'escribir') { di({ t: 'verdades', l: ['una'] }, 50); di({ t: 'verdades', l: ['verdad a' + i, 'verdad b' + i, 'mentira ' + i] }); }
        const otros = (m.orden || m.juegan || m.jugadores.map(j => j.n)).filter(x => x !== m.yo), otro = otros[al(otros.length)], opcion = l => l[al(l.length)].i;
        if (f === 'tema' && m.temas) { b.i % 2 && di({ t: 'tema', i: 'length' }, 50); di({ t: 'tema', i: m.turnos || n + robots < 6 ? m.temas[al(m.temas.length - 1)][0] : 1 }); }
        if (f === 'responder' && m.comodin && al(3) === 0) di({ t: 'comodin' }, 60);
        if (f === 'responder' && m.autor !== m.yo) di({ t: 'resp', i: al(m.nOps) });
        if (f === 'trampa') di({ t: 'trampa', p: 'Pregunta de ' + i, v: 'sí', f: ['no', 'tal vez'] });
        if (f === 'escribir' && juego !== 'verdades') di(juego === 'frase' ? { t: 'frase', texto: 'broma ' + i } : { t: 'mentira', texto: `mentira ${i} ${m.ronda}` });
        if (f === 'votar') di(juego === 'telefono' ? { t: 'voto', i: opcion(m.hojas.filter(h => h.de !== m.yo)) } : m.ops ? { t: 'voto', i: opcion(m.ops.filter(o => !o.mia)) } : { t: 'voto', n: otro });
        if (f === 'charla') { if (m.impostor && al(3) === 0) di({ t: 'adivina', i: al(16) }); di({ t: 'apura' }, 800 + i * 40); }
        if (f === 'frase' || f === 'adivinar') di({ t: 'texto', texto: 'algo raro ' + i });
        if (juego === 'pinta') {
          if (f !== 'resultado' && m.quien !== m.yo && ('palabra' in m || 'ops' in m)) mal.add('se supo la palabra');
          if (m.ops) di({ t: 'palabra', i: al(3) });
          if (f === 'dibujar' && m.palabra) { palabras[sala] = m.palabra; for (let k = 0; k < 4; k++) di({ t: 'trazo', k, c: k, g: 8, p: linea() }, 60 + k * 40); di({ t: 'deshace' }, 400); }
          else if (f === 'dibujar') { di({ t: 'intento', texto: 'zzz ' + i }, 300); di({ t: 'intento', texto: 'x' }, 700); setTimeout(() => di({ t: 'intento', texto: palabras[sala] }, 0), 1500 + i * 300); }
        } else if (f === 'dibujar') { for (let k = 0; k < 4; k++) di({ t: 'trazo', k, c: k, g: 8, p: linea() }, 60 + k * 40); di({ t: 'listo' }, 700); }
        if (f === 'turno' && m.quien === m.yo) { di({ t: 'trazo', k: 1, p: linea() }, 60); di({ t: 'listo' }, 300); }
        if (f === 'ultima' && m.opciones) di({ t: 'adivina', i: al(8) });
        if (f === 'fuego' && juego === 'duelo' && m.par.includes(m.yo)) { const ms = 180 + al(200); di({ t: 'tiro', ms }, ms); }
        if (['solucion', 'resultado', 'muestra', 'revelar', 'premios'].includes(f) && m.manda) di({ t: 'seguir' }, 400);
      };
      };
      abrir();
      if (process.env.CORTES) cortes.push(setInterval(() => { if (ultimo && ultimo.fase !== 'sala' && al(5) === 0) { b.w.close(); b.e = null; b.van = 0; setTimeout(abrir, 300 + al(2500)); } }, 2500));
    }
    let pie = 0;
    const reloj = setInterval(() => { // juegos en tiempo real
      const f = ultimo && ultimo.fase; pie = 1 - pie;
      for (const b of bots) {
        if (!b.e || b.w.readyState !== 1) continue; const env = o => b.w.send(JSON.stringify(o));
        if (f === 'corre') { env({ t: 'paso', l: pie ? 'i' : 'd' }); if (b.e.lleno) env({ t: al(2) ? 'turbo' : 'chicle' }); }
        if (juego === 'momia' && f === 'pelea' && F && F.l) { env({ t: 'corre', v: F.o === 'canta' || (b.i === 0 && al(6) === 0) ? 1 : 0 }); continue; }
        if (juego === 'papa' && f === 'pelea' && F && F.l) { const y = F.l.find(l => l[0] === b.e.yo); if (!y) continue; const q = F.l.find(l => (l[0] === F.p) !== (y[0] === F.p)) || y, s = y[0] === F.p ? 1 : -1; env({ t: 'palanca', x: (q[1] - y[1]) * s * 3, y: (q[2] - y[2]) * s * 3 }); if (al(20) === 0) env({ t: 'embiste' }); continue; }
        if (juego === 'pichanga' && f === 'pelea' && F && F.b) { const y = F.l.find(l => l[0] === b.e.yo); if (!y) continue; const s = b.e.equipos.find(q => q[0] === b.e.yo)[1] ? -1 : 1, atras = (F.b[0] - y[1]) * s > .05, x = F.b[0] - s * .14 - y[1], z = F.b[1] + (atras ? 0 : .22) - y[2], d = Math.hypot(x, z); env({ t: 'palanca', x: d < .1 ? s : x / d, y: d < .1 ? 0 : z / d }); if (d < .16) env({ t: 'embiste' }); continue; }
        if (juego === 'pintura' && f === 'pelea') { const a = Date.now() / 900 + b.i; env({ t: 'palanca', x: Math.cos(a), y: Math.sin(a * 1.3) }); if (al(30) === 0) env({ t: 'embiste' }); continue; }
        if (f === 'pelea' && F && F.l) {
          const y = F.l.find(l => l[0] === b.e.yo), r = F.l.find(l => l !== y && l[3]); if (!y || !y[3]) continue;
          const lejos = Math.hypot(y[1], y[2]) > F.r * .75, x = (lejos || !r ? 0 : r[1]) - y[1], z = (lejos || !r ? 0 : r[2]) - y[2], d = Math.hypot(x, z) || 1;
          env({ t: 'palanca', x: x / d * .8, y: z / d * .8 }); if (al(20) === 0) env({ t: 'embiste' });
        }
        if (f === 'defensa' && F && F.m) {
          if ((b.e.modo === 'escudo') !== (b.i % 2 === 1)) env({ t: 'modo' });
          const m = F.m.filter(x => b.i % 2 || (x[1] !== 'hierro' && x[1] !== 'reparo')).sort((p, q) => Math.hypot(p[2], p[3]) - Math.hypot(q[2], q[3]))[0];
          if (m) { const d = Math.hypot(m[2], m[3]); env({ t: 'palanca', x: m[2] / d, y: m[3] / d }); env({ t: 'fuego', v: 1 }); }
        }
      }
    }, 100);
  });
}

const srv = spawn(process.execPath, ['servidor.js'], { cwd: raiz, env: { ...process.env, PORT: PUERTO, MAX_IP: 999, MAX_TV_IP: 99 } });
let errores = ''; srv.stderr.on('data', d => { errores += d; });
await new Promise(r => srv.stdout.once('data', d => { if (/ya está en uso/.test(d)) { console.log(`El puerto ${PUERTO} está ocupado por otro servidor: ciérralo antes de probar.`); process.exit(1); } r(); }));
process.on('exit', () => srv.kill()); // aunque la prueba falle, no queda un servidor abierto
const r = await Promise.all(lista.flatMap((j, a) => TODOS[j].map((n, b) => partida(j, n, 'Z' + LETRAS[a % 20] + LETRAS[b] + LETRAS[Math.floor(a / 20)])).concat(CON_ROBOTS.includes(j) || j === 'torneo' ? [[1, 'dificil'], [5, 'facil']].map(([k, v], b) => partida(j, 1, 'R' + LETRAS[a % 20] + LETRAS[b] + LETRAS[Math.floor(a / 20)], k, v)) : [])));
srv.kill();
r.forEach(x => console.log(`${x.ok ? 'BIEN' : 'MAL '}  ${x.juego} con ${x.n}${x.robots ? ` y ${x.robots} robot${x.robots > 1 ? 's' : ''} (${x.nivel})` : ''}${process.env.PUNTOS ? '  ' + (x.cierre || '') + ' ' + x.puntos : ''}${x.ok ? '' : '  -> ' + x.mal.join('; ') + ' (fase ' + x.fase + ')'}`));
if (errores) console.log('Errores del servidor:\n' + errores.slice(0, 1500));
const bien = !errores && r.every(x => x.ok); console.log(bien ? '\nTODO BIEN' : '\nHAY FALLAS'); process.exit(bien ? 0 : 1);
