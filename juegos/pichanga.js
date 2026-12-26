// Pichanga: fútbol en dos equipos que se mezclan en cada partido. Cada arco tiene un arquero automático.
const { azar } = require('./_util.js');
const BASE = 4, MIN = 2, SEG = { cuenta: 3, gol: 2.6, finRonda: 5.5 }, PARTIDO = 45; // segundos de juego: el reloj se detiene en los goles
const CANCHA = { x: 1.6, y: .8 }, ARCO = .42, R = .1, PELOTA = .062, ARQUERO = { x: 1.5, r: .08, vel: .26, refuerzo: .16 }; // refuerzo: el equipo con menos gente tiene un arquero más rápido
const MUEVE = { avance: 5, freno: 4 }, BALON = { freno: .95, rebote: .72, toque: .5, tope: 3.8 }, CHUTE = { alcance: .27, fuerza: 3, cada: .8 };
const PUNTOS = { gano: 3, empate: 1, gol: 1 };

module.exports = { clave: 'pichanga', tipo: 'accion', nombre: 'Pichanga', desc: 'Fútbol en equipos. ¡Chutea al arco!', min: MIN, rondas: BASE, robots: true, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE);
  const S = { ronda: 0, l: [], b: { x: 0, y: 0, vx: 0, vy: 0 }, arq: [0, 0], goles: [0, 0], chutes: 0, junta: {} };
  // equipos parejos: entre varios repartos al azar, el que menos repite compañeros
  function repartir(js) {
    let mejor = null, menos = 1e9;
    for (let k = 0; k < 12; k++) { const l = azar(js), m = Math.random() < .5 ? Math.ceil(l.length / 2) : Math.floor(l.length / 2), e = [l.slice(0, m), l.slice(m)]; let p = 0; e.forEach(q => q.forEach((a, i) => q.slice(i + 1).forEach(b => { p += S.junta[[a.n, b.n].sort()] || 0; }))); if (p < menos) { menos = p; mejor = e; } }
    mejor.forEach(q => q.forEach((a, i) => q.slice(i + 1).forEach(b => { const c = [a.n, b.n].sort(); S.junta[c] = (S.junta[c] || 0) + 1; }))); return mejor;
  }
  function ronda() {
    const js = sala.conectados(); if (js.length < MIN) return sala.volver();
    S.ronda++; S.l = []; S.goles = [0, 0]; S.queda = PARTIDO; S.autor = -1; repartir(js).forEach((e, q) => e.forEach(j => S.l.push({ j, q, x: 0, y: 0, vx: 0, vy: 0, dx: 1, dy: 0, lista: 0, pega: 0 }))); saque();
    sala.pasar('cuenta', SEG.cuenta); sala.avisar();
  }
  function saque() {
    S.b = { x: 0, y: 0, vx: 0, vy: 0 }; S.toco = [null, null]; S.cuando = [0, 0]; S.quieta = 0; S.arq = [0, 0];
    [0, 1].forEach(q => { const e = S.l.filter(p => p.q === q), s = q ? 1 : -1; e.forEach((p, i) => { p.x = s * (.5 + (i % 2) * .4); p.y = (i - (e.length - 1) / 2) * .42; p.vx = p.vy = 0; p.dx = -s; p.dy = 0; }); });
  }
  function chutar(j, t) {
    const p = S.l.find(l => l.j === j), b = S.b; if (sala.fase !== 'pelea' || !p || t < p.lista) return; p.lista = t + CHUTE.cada - .15; p.pega = t + .22;
    if (Math.hypot(b.x - p.x, b.y - p.y) > CHUTE.alcance) return;
    b.vx = p.dx * CHUTE.fuerza + p.vx * .5; b.vy = p.dy * CHUTE.fuerza + p.vy * .5; toca(p); S.chutes++;
  }
  const toca = p => { S.toco[p.q] = p; S.cuando[p.q] = S.queda; };
  // empuja la pelota fuera de un cuerpo redondo
  function choca(x, y, r, vx, vy, quien) {
    const b = S.b, nx = b.x - x, ny = b.y - y, d = Math.hypot(nx, ny) || 1e-6, m = r + PELOTA; if (d >= m) return;
    const ux = nx / d, uy = ny / d, v = (b.vx - vx) * ux + (b.vy - vy) * uy; b.x = x + ux * m; b.y = y + uy * m;
    if (v < 0) { b.vx -= ux * v * (1 + BALON.toque); b.vy -= uy * v * (1 + BALON.toque); } if (quien) toca(quien);
  }
  function paso(dt) {
    const b = S.b, f = Math.exp(-MUEVE.freno * dt);
    for (const p of S.l) {
      const x = p.j.x, y = p.j.y, d = Math.hypot(x, y); if (d > .15) { p.dx = x / d; p.dy = y / d; }
      p.vx = (p.vx + x * MUEVE.avance * dt) * f; p.vy = (p.vy + y * MUEVE.avance * dt) * f; p.x += p.vx * dt; p.y += p.vy * dt;
      p.x = Math.max(-CANCHA.x + R, Math.min(CANCHA.x - R, p.x)); p.y = Math.max(-CANCHA.y + R, Math.min(CANCHA.y - R, p.y));
    }
    for (let i = 0; i < S.l.length; i++) for (let k = i + 1; k < S.l.length; k++) { const p = S.l[i], q = S.l[k], nx = q.x - p.x, ny = q.y - p.y, d = Math.hypot(nx, ny) || 1e-6, s = (R * 2 - d) / 2; if (s > 0) { p.x -= nx / d * s; p.y -= ny / d * s; q.x += nx / d * s; q.y += ny / d * s; } }
    const g = Math.exp(-BALON.freno * dt), v = Math.hypot(b.vx, b.vy), tope = v > BALON.tope ? BALON.tope / v : 1; b.vx *= g * tope; b.vy *= g * tope; b.x += b.vx * dt; b.y += b.vy * dt;
    for (const p of S.l) choca(p.x, p.y, R, p.vx, p.vy, p);
    [0, 1].forEach(q => {
      const n = S.l.filter(p => p.q === q).length, o = S.l.length - n, vel = ARQUERO.vel + (n < o ? ARQUERO.refuerzo : 0), va = Math.max(-ARCO + .05, Math.min(ARCO - .05, b.y)), m = Math.max(-vel * dt, Math.min(vel * dt, va - S.arq[q])), x = (q ? 1 : -1) * ARQUERO.x;
      S.arq[q] += m; choca(x, S.arq[q], ARQUERO.r, 0, m / dt, null);
      if (Math.hypot(b.x - x, b.y - S.arq[q]) < ARQUERO.r + PELOTA + .01 && Math.abs(b.vx) < .7) b.vx = -Math.sign(x) * 1.1; // el arquero despeja
    });
    const ly = CANCHA.y - PELOTA, lx = CANCHA.x - PELOTA; if (Math.abs(b.y) > ly) { b.y = Math.sign(b.y) * ly; b.vy *= -BALON.rebote; }
    if (Math.abs(b.x) > lx) { if (Math.abs(b.y) < ARCO - PELOTA * .5) { if (Math.abs(b.x) > CANCHA.x + PELOTA) return b.x > 0 ? 0 : 1; } else { b.x = Math.sign(b.x) * lx; b.vx *= -BALON.rebote; } }
    return -1;
  }
  function gol(q) { // q: el equipo que lo hizo
    // si alguien del equipo la tocó hace poco, el gol es suyo aunque haya rebotado en un rival
    S.goles[q]++; const suyo = S.toco[q] && S.cuando[q] - S.queda < 4, p = suyo ? S.toco[q] : S.toco[1 - q]; S.autor = p ? p.j.n : -1; S.contra = !!p && !suyo; S.hizo = q; if (p && suyo) p.j.puntos += PUNTOS.gol; sala.pasar('gol', SEG.gol); sala.avisar();
  }
  function cerrar() {
    const [a, b] = S.goles; S.gano = a === b ? -1 : a > b ? 0 : 1; S.l.forEach(p => { p.j.puntos += S.gano < 0 ? PUNTOS.empate : p.q === S.gano ? PUNTOS.gano : 0; }); sala.pasar('finRonda', SEG.finRonda); sala.avisar();
  }
  return {
    empezar() { sala.todos().forEach(j => { j.x = j.y = 0; }); ronda(); },
    mensaje(j, m) {
      if (m.t === 'embiste') return chutar(j, Date.now() / 1000);
      if (m.t !== 'palanca') return;
      let x = Number(m.x) || 0, y = Number(m.y) || 0; const d = Math.hypot(x, y); if (!isFinite(d)) return; if (d > 1) { x /= d; y /= d; } j.x = x; j.y = y;
    },
    seFue(j) { j.x = j.y = 0; },
    tic(t, dt) {
      const f = sala.fase;
      if (f === 'cuenta' && sala.vencio()) { sala.pasar('pelea'); sala.avisar(); }
      else if (f === 'gol' && sala.vencio()) { if (S.queda <= 0) return cerrar(); saque(); sala.pasar('pelea'); sala.avisar(); }
      else if (f === 'finRonda' && sala.vencio()) { if (S.ronda >= RONDAS) return sala.terminar(); return ronda(); }
      else if (f === 'pelea') {
        S.queda -= dt; for (let i = 0; i < 3 && sala.fase === 'pelea'; i++) { const q = paso(dt / 3); if (q >= 0) gol(q); }
        S.quieta = Math.hypot(S.b.vx, S.b.vy) < .05 ? S.quieta + dt : 0; if (S.quieta > 5) saque(); // nadie la toca: al centro
        if (S.queda <= 0 && sala.fase === 'pelea') return cerrar();
      }
      const r = n => Math.round(n * 1000) / 1000;
      sala.cuadro({ q: Math.max(0, Math.ceil(S.queda)), k: S.chutes, b: [r(S.b.x), r(S.b.y)], a: S.arq.map(r), l: S.l.map(p => [p.j.n, r(p.x), r(p.y), r(p.dx), r(p.dy), p.pega > t ? 1 : 0]) });
    },
    robot(j, t, h) {
      if (sala.fase !== 'pelea') { j.x = j.y = 0; return; }
      const p = S.l.find(l => l.j === j), m = j.mem, b = S.b; if (!p || t < (m.piensa || 0)) return; m.piensa = t + .3 - .2 * h + Math.random() * .06;
      const s = p.q ? -1 : 1, bx = b.x + b.vx * .22 * h, by = b.y + b.vy * .22 * h, d = q => Math.hypot(q.x - bx, q.y - by), va = S.l.filter(q => q.q === p.q).sort((x, y) => d(x) - d(y))[0] === p; let x, y;
      if (va) { // va a la pelota por detrás, para empujarla hacia el arco contrario
        const gy = (Math.random() - .5) * ARCO * 1.5, ax = s * CANCHA.x - bx, ay = gy - by, l = Math.hypot(ax, ay) || 1, detras = (bx - p.x) * ax / l + (by - p.y) * ay / l;
        if (detras > .02 && d(p) < CHUTE.alcance) { x = ax; y = ay; if (Math.random() < .25 + .55 * h) { p.dx = ax / l; p.dy = ay / l; chutar(j, t); } }
        else { const lado = Math.abs(by - p.y) < .16 && detras < 0 ? (p.y > by || by < -.6 ? .24 : -.24) : 0; x = bx - ax / l * .17 - p.x; y = by - ay / l * .17 + lado - p.y; }
      } else { x = (bx * .45 - s * .5) - p.x; y = (p.j.n % 2 ? .32 : -.32) + by * .3 - p.y; }
      const a = Math.atan2(y, x) + (Math.random() - .5) * (1 - h) * 1.1, f = Math.min(1, Math.hypot(x, y) * 4) * (.55 + .42 * h); j.x = Math.cos(a) * f; j.y = Math.sin(a) * f;
    },
    vista() { const f = sala.fase, v = { ronda: S.ronda, equipos: S.l.map(p => [p.j.n, p.q]), goles: S.goles, juegan: S.l.map(p => p.j.n) }; if (f === 'gol') Object.assign(v, { autor: S.autor, contra: S.contra, hizo: S.hizo }); if (f === 'finRonda') v.gano = S.gano; return v; }
  };
}
