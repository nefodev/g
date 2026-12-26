// Un, dos, tres, momia es: se corre cuando la momia no mira. Si te ve moviéndote, retrocedes.
const BASE = 4, MIN = 2, SEG = { cuenta: 3, finRonda: 5.5 };
const MIRA = { canta: [1.5, 4.6], gira: .5, vigila: [1.3, 2.6] }; // segundos cantando, avisando que se da vuelta y mirando
const GRACIA = .4;   // después de darse vuelta, para que la conexión no castigue a nadie
const CORRE = { max: .085, sube: 3.2, baja: 7 }, CASTIGO = .22, TOPE = 80, CIERRE = 7; // velocidad (la pista mide 1), cuánto retrocede y segundos máximos
const PUNTOS = [5, 3, 2, 1];

module.exports = { clave: 'momia', tipo: 'accion', nombre: 'Un, dos, tres, momia es', desc: 'Corre, y quédate quieto cuando mire', min: MIN, rondas: BASE, robots: true, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE); // según partida corta, normal o larga
  const S = { ronda: 0, l: [] }, entre = ([a, b]) => a + Math.random() * (b - a);
  function ronda() {
    const js = sala.conectados(); if (js.length < MIN) return sala.volver();
    S.ronda++; S.l = js.map(j => ({ j, x: 0, v: 0, corre: false, pillo: 0, veces: 0 })); S.llegan = []; S.va = 0; S.fin = TOPE; cambia('canta');
    sala.pasar('cuenta', SEG.cuenta); sala.avisar();
  }
  function cambia(e) { S.ojo = e; S.lleva = 0; S.dura = e === 'gira' ? MIRA.gira : entre(MIRA[e]); }
  function cerrar() {
    const orden = S.llegan.concat(S.l.filter(p => !S.llegan.includes(p)).sort((a, b) => b.x - a.x));
    S.gana = {}; orden.forEach((p, i) => { const g = (S.llegan.includes(p) ? PUNTOS[i] : PUNTOS[i] > 1 ? 1 : 0) || 0; if (g) { S.gana[p.j.n] = g; p.j.puntos += g; } });
    sala.pasar('finRonda', SEG.finRonda); sala.avisar();
  }
  return {
    empezar: ronda,
    mensaje(j, m) { if (m.t === 'corre') { const p = S.l.find(l => l.j === j); if (p) p.corre = !!m.v; } },
    seFue(j) { const p = S.l.find(l => l.j === j); if (p) p.corre = false; },
    tic(t, dt) {
      if (sala.fase === 'cuenta') { if (sala.vencio()) { sala.pasar('pelea'); sala.avisar(); } }
      else if (sala.fase === 'finRonda') { if (sala.vencio()) { if (S.ronda >= RONDAS) return sala.terminar(); return ronda(); } }
      else if (sala.fase === 'pelea') {
        S.va += dt; S.lleva += dt; if (S.lleva >= S.dura) cambia({ canta: 'gira', gira: 'vigila', vigila: 'canta' }[S.ojo]);
        let cambio = false;
        for (const p of S.l) {
          if (S.llegan.includes(p)) continue;
          const corre = p.corre && t > p.pillo; p.v += ((corre ? 1 : 0) - p.v) * Math.min(1, dt * (corre ? CORRE.sube : CORRE.baja));
          p.x = Math.max(0, p.x + p.v * CORRE.max * dt);
          if (S.ojo === 'vigila' && S.lleva > GRACIA && p.corre && t > p.pillo) { p.pillo = t + 1.6; p.v = 0; p.x = Math.max(0, p.x - CASTIGO); p.veces++; cambio = true; }
          if (p.x >= 1) { p.x = 1; S.llegan.push(p); if (S.llegan.length === 1) S.fin = Math.min(S.fin, S.va + CIERRE); cambio = true; }
        }
        if (S.va >= S.fin || S.l.every(p => S.llegan.includes(p) || (!p.j.con && Date.now() - p.j.fuera > 8000))) return cerrar(); // un corte breve no termina la ronda
        if (cambio) sala.avisar();
      }
      const r = n => Math.round(n * 1000) / 1000;
      sala.cuadro({ o: S.ojo, h: r(S.lleva / S.dura), l: S.l.map(p => [p.j.n, r(p.x), r(p.v), p.pillo > t ? 1 : 0]) });
    },
    robot(j, t, h) {
      const p = S.l.find(l => l.j === j), m = j.mem; if (!p) return; if (sala.fase !== 'pelea') { p.corre = false; return; }
      if (m.ojo !== S.ojo) { m.ojo = S.ojo; m.en = t + (S.ojo === 'canta' ? .2 : .12) + Math.random() * (1.15 - .85 * h); m.miedo = Math.random() < .55 ? 1.8 + Math.random() * (1 + 2 * h) : 99; } // reacciona con atraso, y a veces frena por si acaso
      if (t < m.en) return; p.corre = S.ojo === 'canta' && S.lleva < m.miedo;
    },
    vista(j) {
      const t = Date.now() / 1000, v = { ronda: S.ronda, juegan: S.l.map(p => p.j.n), llegan: S.llegan.map(p => p.j.n), pilladas: S.l.reduce((s, p) => s + p.veces, 0) };
      if (sala.fase === 'finRonda') v.gana = S.gana; const p = j && S.l.find(l => l.j === j); if (p) v.pillo = p.veces; if (p && p.pillo > t) v.quieto = Math.round((p.pillo - t) * 1000); return v;
    }
  };
}
