// Papa caliente: quien la tiene persigue a los demás para pasarla. Cuando explota, todos ganan un punto menos quien la tenía.
const { azar } = require('./_util.js');
const BASE = 10, MIN = 2, SEG = { cuenta: 3, finRonda: 3.6 };
const MECHA = [9, 19]; // segundos que puede durar: nadie sabe cuánto
const CANCHA = { x: 1.6, y: .82 }, R = .1, ARBOL = .17; // medio ancho, medio alto y radios
const MUEVE = { avance: 5.2, freno: 4, papa: 1.17, salto: 2.3, cada: 2.6 }; // quien tiene la papa corre un poco más
const SUELTA = .8; // segundos en que no te la pueden devolver

module.exports = { clave: 'papa', tipo: 'accion', nombre: 'Papa caliente', desc: 'Pásala antes de que explote', min: MIN, rondas: BASE, robots: true, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE); // según partida corta, normal o larga
  const S = { ronda: 0, l: [] };
  const lugar = (l, sep) => { for (let i = 0; ; i++) { const x = (Math.random() * 2 - 1) * (CANCHA.x - .25), y = (Math.random() * 2 - 1) * (CANCHA.y - .22); if (i > 200 || l.every(o => Math.hypot(o.x - x, o.y - y) > sep)) return { x, y }; } };
  function ronda() {
    const js = azar(sala.conectados()); if (js.length < MIN) return sala.volver();
    S.ronda++; S.arboles = []; for (let i = 0; i < 4; i++) S.arboles.push(lugar(S.arboles, .75));
    S.l = []; js.forEach(j => S.l.push({ j, ...lugar(S.l.concat(S.arboles), .42), vx: 0, vy: 0, dx: 0, dy: 1, lista: 0, salta: 0, libre: 0 }));
    // parte con la papa quien la ha tenido menos veces
    S.tuvo = S.tuvo || {}; const p = S.l.reduce((a, b) => (S.tuvo[b.j.n] || 0) < (S.tuvo[a.j.n] || 0) ? b : a); S.tuvo[p.j.n] = (S.tuvo[p.j.n] || 0) + 1;
    S.papa = p.j.n; S.pasa = 0; S.mecha = MECHA[0] + Math.random() * (MECHA[1] - MECHA[0]); S.va = 0; S.pierde = -1;
    sala.pasar('cuenta', SEG.cuenta); sala.avisar();
  }
  function saltar(j, t) { const p = S.l.find(l => l.j === j); if (sala.fase !== 'pelea' || !p || t < p.lista) return; p.lista = t + MUEVE.cada - .2; p.salta = t + .3; p.vx += p.dx * MUEVE.salto; p.vy += p.dy * MUEVE.salto; }
  function paso(t, dt) {
    for (const p of S.l) {
      const x = p.j.x, y = p.j.y, d = Math.hypot(x, y); if (d > .15) { p.dx = x / d; p.dy = y / d; }
      const a = MUEVE.avance * (p.j.n === S.papa ? MUEVE.papa : 1), f = Math.exp(-MUEVE.freno * dt);
      p.vx = (p.vx + x * a * dt) * f; p.vy = (p.vy + y * a * dt) * f; p.x += p.vx * dt; p.y += p.vy * dt;
      for (const o of S.arboles) { const nx = p.x - o.x, ny = p.y - o.y, q = Math.hypot(nx, ny) || 1e-6; if (q < R + ARBOL) { p.x = o.x + nx / q * (R + ARBOL); p.y = o.y + ny / q * (R + ARBOL); } }
      const lx = CANCHA.x - R, ly = CANCHA.y - R;
      if (Math.abs(p.x) > lx) { p.x = Math.sign(p.x) * lx; p.vx *= -.3; } if (Math.abs(p.y) > ly) { p.y = Math.sign(p.y) * ly; p.vy *= -.3; }
    }
    const q = S.l.find(p => p.j.n === S.papa); if (!q) return;
    for (const p of S.l) if (p !== q && t > p.libre && t > S.pasa && Math.hypot(p.x - q.x, p.y - q.y) < R * 2.15) { // la pasó
      q.libre = t + SUELTA; S.pasa = t + .25; S.papa = p.j.n; S.pases = (S.pases || 0) + 1; p.vx *= .2; p.vy *= .2; return sala.avisar();
    }
  }
  return {
    empezar() { sala.todos().forEach(j => { j.x = j.y = 0; }); ronda(); },
    mensaje(j, m) {
      if (m.t === 'embiste') return saltar(j, Date.now() / 1000);
      if (m.t !== 'palanca') return;
      let x = Number(m.x) || 0, y = Number(m.y) || 0; const d = Math.hypot(x, y); if (!isFinite(d)) return;
      if (d > 1) { x /= d; y /= d; } j.x = x; j.y = y;
    },
    tic(t, dt) {
      if (sala.fase === 'cuenta' && sala.vencio()) { sala.pasar('pelea'); sala.avisar(); }
      else if (sala.fase === 'pelea') {
        S.va += dt; for (let i = 0; i < 2; i++) paso(t, dt / 2);
        const q = S.l.find(p => p.j.n === S.papa);
        if (!q || !q.j.con && S.va > 3) S.papa = azar(S.l.filter(p => p.j.con && p !== q)).map(p => p.j.n)[0] ?? S.papa; // si se fue, la recibe otro
        if (S.va >= S.mecha) { S.pierde = S.papa; S.l.forEach(p => { if (p.j.n !== S.pierde) p.j.puntos++; }); sala.pasar('finRonda', SEG.finRonda); sala.avisar(); }
      } else if (sala.fase === 'finRonda' && sala.vencio()) { if (S.ronda >= RONDAS) return sala.terminar(); ronda(); }
      const r = n => Math.round(n * 1000) / 1000;
      // el apuro sube con lo que lleva la mecha, no con lo que le falta: nadie puede saber cuándo explota
      sala.cuadro({ p: S.papa, k: S.pases || 0, a: r(Math.min(1, S.va / MECHA[1])), l: S.l.map(p => [p.j.n, r(p.x), r(p.y), r(p.dx), p.salta > t ? 1 : 0]) });
    },
    seFue(j) { j.x = j.y = 0; },
    robot(j, t, h) {
      if (sala.fase !== 'pelea') { j.x = j.y = 0; return; }
      const p = S.l.find(l => l.j === j), m = j.mem; if (!p || t < (m.piensa || 0)) return; m.piensa = t + .34 - .22 * h + Math.random() * .08;
      const papa = S.l.find(l => l.j.n === S.papa); if (!papa) return; let x, y;
      if (p === papa) { // persigue al más cercano, apuntando a donde va
        const o = S.l.filter(l => l !== p && t > l.libre).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (!o) return;
        x = o.x + o.vx * .25 * h - p.x; y = o.y + o.vy * .25 * h - p.y; if (Math.hypot(x, y) < .5 && Math.random() < .1 + .4 * h) saltar(j, t);
      } else { // huye, sin quedar en las esquinas
        x = p.x - papa.x; y = p.y - papa.y; const d = Math.hypot(x, y) || 1, lejos = d > .4 + .7 * h; x /= d; y /= d;
        x -= Math.pow(p.x / CANCHA.x, 3) * 1.5; y -= Math.pow(p.y / CANCHA.y, 3) * 1.5; if (lejos) { x *= .3; y *= .3; }
        if (d < .38 && Math.random() < .05 + .25 * h) saltar(j, t);
      }
      const a = Math.atan2(y, x) + (Math.random() - .5) * (1 - h) * 1.6, f = Math.min(1, Math.hypot(x, y) * 3) * (.6 + .4 * h); j.x = Math.cos(a) * f; j.y = Math.sin(a) * f;
    },
    vista() { return { ronda: S.ronda, papa: sala.fase === 'finRonda' ? -1 : S.papa, pierde: S.pierde, juegan: S.l.map(p => p.j.n), arboles: S.arboles.map(o => [Math.round(o.x * 1000) / 1000, Math.round(o.y * 1000) / 1000]) }; }
  };
}
