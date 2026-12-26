// Guerra de pintura: cada uno pinta el piso por donde pasa. Gana quien tenga más superficie al terminar.
const BASE = 3, MIN = 2, SEG = { cuenta: 3, finRonda: 7 }, DURA = 40;
const PISO = { a: 40, b: 20 }, MEDIO = { x: 1.6, y: .8 }, CELDA = MEDIO.x * 2 / PISO.a, R = .1; // casillas a lo ancho y a lo alto
const MUEVE = { avance: 4.6, freno: 4, propio: 1.15, ajeno: .72 }, BROCHA = .135; // en pintura ajena se resbala menos y se va más lento
const BOMBA = { cada: 4, radio: .36, lejos: .42, mancha: 1.1 }; // mancha: segundos lento si te cae encima
const PUNTOS = [5, 3, 2, 1, 0, 0];

module.exports = { clave: 'pintura', tipo: 'accion', nombre: 'Guerra de pintura', desc: 'Pinta más piso que los demás', min: MIN, rondas: BASE, robots: true, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE), N = PISO.a * PISO.b;
  const S = { ronda: 0, l: [], piso: new Uint8Array(N), bombas: [], nb: 0 };
  const celda = (x, y) => { const a = Math.floor((x + MEDIO.x) / CELDA), b = Math.floor((y + MEDIO.y) / CELDA); return a < 0 || b < 0 || a >= PISO.a || b >= PISO.b ? -1 : b * PISO.a + a; };
  function pinta(x, y, r, color) {
    for (let b = Math.max(0, Math.floor((y - r + MEDIO.y) / CELDA)); b < PISO.b && b * CELDA - MEDIO.y < y + r; b++) for (let a = Math.max(0, Math.floor((x - r + MEDIO.x) / CELDA)); a < PISO.a && a * CELDA - MEDIO.x < x + r; a++)
      if (Math.hypot((a + .5) * CELDA - MEDIO.x - x, (b + .5) * CELDA - MEDIO.y - y) < r) S.piso[b * PISO.a + a] = color;
  }
  function cuentas() { const c = {}; S.l.forEach(p => { c[p.j.n] = 0; }); for (const v of S.piso) if (v && c[v - 1] != null) c[v - 1]++; for (const n in c) c[n] = Math.round(c[n] / N * 1000) / 10; return c; }
  function ronda() {
    const js = sala.conectados(); if (js.length < MIN) return sala.volver();
    S.ronda++; S.piso.fill(0); S.bombas = []; const g = Math.random() * 6.28;
    S.l = js.map((j, i) => { const a = g + i * 6.283 / js.length; return { j, x: Math.cos(a) * 1.15, y: Math.sin(a) * .55, vx: 0, vy: 0, dx: -Math.cos(a), dy: -Math.sin(a), lista: 0, lento: 0 }; }); sala.pasar('cuenta', SEG.cuenta); sala.avisar();
  }
  function bomba(j, t) {
    const p = S.l.find(l => l.j === j); if (sala.fase !== 'pelea' || !p || t < p.lista) return; p.lista = t + BOMBA.cada - .2;
    const x = Math.max(-MEDIO.x, Math.min(MEDIO.x, p.x + p.dx * BOMBA.lejos)), y = Math.max(-MEDIO.y, Math.min(MEDIO.y, p.y + p.dy * BOMBA.lejos)); pinta(x, y, BOMBA.radio, j.n + 1);
    S.l.forEach(q => { if (q !== p && Math.hypot(q.x - x, q.y - y) < BOMBA.radio) q.lento = t + BOMBA.mancha; }); S.bombas.push([++S.nb, j.n, Math.round(x * 100) / 100, Math.round(y * 100) / 100]); S.bombas = S.bombas.slice(-6);
  }
  function cerrar() {
    S.area = cuentas(); S.gana = {}; S.l.forEach(p => { const g = PUNTOS[S.l.filter(q => S.area[q.j.n] > S.area[p.j.n]).length]; S.gana[p.j.n] = g; p.j.puntos += g; }); sala.pasar('finRonda', SEG.finRonda); sala.avisar();
  }
  return {
    empezar() { sala.todos().forEach(j => { j.x = j.y = 0; }); ronda(); },
    mensaje(j, m) {
      if (m.t === 'embiste') return bomba(j, Date.now() / 1000);
      if (m.t !== 'palanca') return;
      let x = Number(m.x) || 0, y = Number(m.y) || 0; const d = Math.hypot(x, y); if (!isFinite(d)) return; if (d > 1) { x /= d; y /= d; } j.x = x; j.y = y;
    },
    seFue(j) { j.x = j.y = 0; },
    tic(t, dt) {
      const f = sala.fase;
      if (f === 'cuenta' && sala.vencio()) { sala.pasar('pelea', DURA); sala.avisar(); }
      else if (f === 'finRonda' && sala.vencio()) { if (S.ronda >= RONDAS) return sala.terminar(); return ronda(); }
      else if (f === 'pelea') {
        for (const p of S.l) {
          const x = p.j.x, y = p.j.y, d = Math.hypot(x, y), en = S.piso[Math.max(0, celda(p.x, p.y))], k = Math.exp(-MUEVE.freno * dt), a = MUEVE.avance * (en === p.j.n + 1 ? MUEVE.propio : en ? MUEVE.ajeno : 1) * (p.lento > t ? .4 : 1) * dt; if (d > .15) { p.dx = x / d; p.dy = y / d; }
          p.vx = (p.vx + x * a) * k; p.vy = (p.vy + y * a) * k; p.x = Math.max(-MEDIO.x + R * .6, Math.min(MEDIO.x - R * .6, p.x + p.vx * dt)); p.y = Math.max(-MEDIO.y + R * .6, Math.min(MEDIO.y - R * .6, p.y + p.vy * dt));
        }
        for (const p of [...S.l].sort(() => Math.random() - .5)) if (p.j.con) pinta(p.x, p.y, BROCHA, p.j.n + 1); // al azar, para que nadie gane siempre los encuentros
        if (sala.vencio()) return cerrar();
      }
      const r = n => Math.round(n * 1000) / 1000, o = { b: S.bombas, l: S.l.map(p => [p.j.n, r(p.x), r(p.y), r(p.dx), p.lento > t ? 1 : 0]) };
      if (t > (S.manda || 0)) { S.manda = t + .1; S.texto = S.piso.join(''); } o.p = S.texto; // el piso completo: si la TV pierde un cuadro, no queda mal pintado
      sala.cuadro(o);
    },
    robot(j, t, h) {
      if (sala.fase !== 'pelea') { j.x = j.y = 0; return; }
      const p = S.l.find(l => l.j === j), m = j.mem; if (!p || t < (m.piensa || 0)) return; m.piensa = t + .42 - .2 * h + Math.random() * .1;
      let mejor = -1, dir = 0; // prueba varios rumbos y elige el que tiene más piso por pintar
      for (let i = 0; i < 12; i++) { const a = i * .5236 + Math.random() * .3; let v = Math.random() * (1.6 - h) * 5; for (let d = .15; d < .75; d += .1) { const c = celda(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d); if (c < 0) { v -= 1; break; } const q = S.piso[c]; if (q !== j.n + 1) v += q ? 1.3 : 1; } v += (Math.cos(a) * p.dx + Math.sin(a) * p.dy) * .8; if (v > mejor) { mejor = v; dir = a; } }
      const f = .62 + .36 * h; j.x = Math.cos(dir) * f; j.y = Math.sin(dir) * f; if (mejor > 5 && Math.random() < .1 + .4 * h) bomba(j, t);
    },
    vista() { const v = { ronda: S.ronda, piso: [PISO.a, PISO.b], juegan: S.l.map(p => p.j.n) }; if (sala.fase === 'finRonda') { v.area = S.area; v.gana = S.gana; } return v; }
  };
}
