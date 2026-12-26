// Ojo de lince: la ficha de la TV y la de cada celular siempre tienen un solo dibujo en común. El primero que lo toca se gana la ficha.
const { azar } = require('./_util.js');
const BASE = 3, MIN = 2, SEG = { cuenta: 4.5, ficha: 15, pilla: 1.7, finRonda: 9 };
const FICHAS = 12, HIELO = 2; // fichas por ronda y segundos sin poder tocar tras equivocarse
const MODOS = ['normal', 'gira', 'sombra'];
// 31 fichas de 6 dibujos: son las rectas de un plano de 5 × 5, y por eso dos cualquiera se cruzan en un solo punto
const TODAS = [[25, 26, 27, 28, 29, 30]];
for (let a = 0; a < 5; a++) { TODAS.push([0, 1, 2, 3, 4].map(y => a * 5 + y).concat(30)); for (let b = 0; b < 5; b++) TODAS.push([0, 1, 2, 3, 4].map(x => x * 5 + (a * x + b) % 5).concat(25 + a)); }

module.exports = { clave: 'lince', tipo: 'mesa', nombre: 'Ojo de lince', desc: 'Halla el dibujo que se repite en la TV', min: MIN, rondas: BASE, robots: true, crear, TODAS };

function crear(sala) {
  const RONDAS = sala.rondas(BASE), S = { ronda: 0, l: [], k: 0 };
  const presentes = () => S.l.filter(p => p.j.con), comun = p => p.carta.i.find(x => S.centro.i.includes(x));
  // g: semilla para ordenar los dibujos, distinta cada vez
  function sacar() { if (!S.mazo.length) { const fuera = S.l.map(p => p.carta.i).concat(S.centro ? [S.centro.i] : []); S.mazo = azar(TODAS.filter(c => !fuera.includes(c))); } return { i: S.mazo.pop(), g: Math.floor(Math.random() * 1e6) }; }
  function ronda() {
    const js = sala.conectados(); if (js.length < MIN) return sala.volver();
    S.ronda++; S.modo = MODOS[(S.ronda - 1) % MODOS.length]; S.mazo = azar(TODAS); S.va = 0; S.ult = null; S.centro = null;
    S.l = js.map(j => ({ j, carta: null, lleva: 0, hielo: 0, fallas: 0 })); S.l.forEach(p => { p.carta = sacar(); });
    sala.pasar('cuenta', SEG.cuenta); sala.avisar();
  }
  function ficha() { S.centro = sacar(); S.va++; S.k++; S.ult = null; S.l.forEach(p => { p.hielo = 0; }); sala.pasar('juega', SEG.ficha); sala.avisar(); }
  function sigue() {
    if (S.gano) { S.gano.carta = { i: S.centro.i, g: Math.floor(Math.random() * 1e6) }; S.gano = null; } // se queda con la ficha que ganó
    if (S.va < FICHAS) return ficha(); S.centro = null; sala.pasar('finRonda', SEG.finRonda); sala.avisar();
  }
  function toca(j, s, t) {
    const p = S.l.find(x => x.j === j); if (!p || t < p.hielo || !p.carta.i.includes(s)) return;
    if (s !== comun(p)) { p.hielo = t + HIELO; p.fallas++; return sala.avisar(); }
    p.lleva++; j.puntos++; S.gano = p; S.ult = { n: j.n, s }; sala.pasar('pilla', SEG.pilla); sala.avisar();
  }
  const seguir = () => S.ronda >= RONDAS ? sala.terminar() : ronda();
  return {
    empezar: ronda,
    // k dice qué ficha estaba viendo: si ya cambió, no cuenta como error
    mensaje(j, m, manda) { if (m.t === 'dibujo' && sala.fase === 'juega' && m.k === S.k) toca(j, m.s, Date.now() / 1000); else if (m.t === 'seguir' && manda && sala.fase === 'finRonda') seguir(); },
    tic(t) {
      if (sala.fase !== 'finRonda' && presentes().length < MIN) {
        if (sala.conectados().length < MIN) return sala.volver();
        S.gano = null; S.centro = null; sala.pasar('finRonda', SEG.finRonda); return sala.avisar(); // quienes esperan entran en la ronda siguiente
      }
      if (!sala.vencio()) return;
      if (sala.fase === 'cuenta') ficha();
      else if (sala.fase === 'juega') { S.ult = { n: -1, s: -1 }; sala.pasar('pilla', SEG.pilla); sala.avisar(); } // nadie lo vio
      else if (sala.fase === 'pilla') sigue(); else seguir();
    },
    robot(j, t, h) {
      const p = S.l.find(x => x.j === j), m = j.mem; if (!p || sala.fase !== 'juega') return;
      if (m.k !== S.k) { m.k = S.k; m.ve = t + 1.7 + (1 - h) * 3.4 + Math.random() * (5 - 2.2 * h); m.falla = Math.random() < .2 * (1 - h) ? m.ve - 1 : 0; }
      if (m.falla && t > m.falla) { m.falla = 0; m.ve += HIELO; return toca(j, p.carta.i.find(x => x !== comun(p)), t); }
      if (t > m.ve) toca(j, comun(p), t);
    },
    vista(j) {
      const t = Date.now() / 1000, p = j && S.l.find(x => x.j === j);
      const v = { ronda: S.ronda, ver: S.k, modo: S.modo, van: S.va, fichas: FICHAS, ult: S.ult, orden: S.l.filter(x => sala.todos().includes(x.j)).map(x => [x.j.n, x.lleva, t < x.hielo ? 1 : 0]) };
      if (!j) v.centro = S.centro; else if (p) Object.assign(v, { carta: p.carta, hielo: Math.max(0, p.hielo - t), fallas: p.fallas }); // la ficha de cada uno va solo a su celular
      return v;
    }
  };
}
