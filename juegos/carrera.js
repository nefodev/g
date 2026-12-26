// Carrera de caracoles: alterna izquierda y derecha lo más rápido posible. Con energía llena, turbo o chicle.
const MIN = 2, BASE = 5, SEG = { cuenta: 3.5, finRonda: 5.5, maximo: 75, cierre: 9 };
const FISICA = { empuje: .0165, freno: 2.5, turbo: 1.7, turboSeg: 2.6, chicleSeg: 1.4, inmune: 3, energia: 22, colaza: .55 };
const TOQUES = { porSeg: 22, juntos: 6 }; // tope de toques; deja pasar varios juntos, porque el wifi a veces los entrega así
const PUNTOS = [5, 3, 2, 1, 0, 0];

module.exports = { clave: 'carrera', tipo: 'accion', nombre: 'Carrera de caracoles', desc: 'Alterna los botones y tira chicles', min: MIN, rondas: BASE, robots: true, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE); // según partida corta, normal o larga
  const S = { ronda: 0, tiros: [] };
  let reloj = 0;
  function ronda() {
    const l = sala.conectados();
    if (l.length < MIN) return sala.volver();
    S.ronda++; S.llegaron = []; S.tiros = []; S.lugares = null;
    S.c = l.map(j => ({ j, x: 0, v: 0, lado: '', cupo: TOQUES.juntos, e: 0, turbo: 0, pegado: 0, inmune: 0 }));
    sala.pasar('cuenta', SEG.cuenta); sala.avisar();
  }
  const orden = () => [...S.llegaron, ...S.c.filter(c => !S.llegaron.includes(c)).sort((a, b) => b.x - a.x)];
  function fin() {
    S.lugares = orden().map(c => c.j.n);
    orden().forEach((c, i) => { c.j.puntos += PUNTOS[i]; });
    sala.pasar('finRonda', SEG.finRonda); sala.avisar();
  }
  const juego = {
    empezar: ronda,
    mensaje(j, m) {
      if (sala.fase !== 'corre') return;
      const c = S.c.find(x => x.j === j); if (!c || c.x >= 1) return;
      if (m.t === 'paso') {
        if ((m.l !== 'i' && m.l !== 'd') || m.l === c.lado || c.cupo < 1 || c.pegado > reloj) return;
        c.lado = m.l; c.cupo--;
        const punta = Math.max(...S.c.map(o => o.x));
        c.v += FISICA.empuje * (c.turbo > reloj ? FISICA.turbo : 1) * (1 + (punta - c.x) * FISICA.colaza); // el que va atrás recibe una ayudita
        if (c.e < FISICA.energia && ++c.e === FISICA.energia) sala.avisar();
      } else if (c.e >= FISICA.energia && (m.t === 'turbo' || m.t === 'chicle')) {
        if (m.t === 'turbo') { c.turbo = reloj + FISICA.turboSeg; c.v += .05; }
        else { // al rival mejor ubicado que no esté pegado
          const b = orden().filter(o => o !== c && o.x < 1 && o.pegado < reloj && o.inmune < reloj)[0]; if (!b) return sala.error(j, 'Ahora no hay a quién lanzarle.');
          S.tiros.push({ k: S.k = (S.k || 0) + 1, de: c.j.n, a: b.j.n, llega: reloj + .55 });
        }
        c.e = 0; sala.avisar();
      }
    },
    tic(t, dt) {
      reloj = t;
      if (sala.fase === 'cuenta' && sala.vencio()) { sala.pasar('corre', SEG.maximo); sala.avisar(); }
      else if (sala.fase === 'corre') {
        for (const c of S.c) {
          c.cupo = Math.min(TOQUES.juntos, c.cupo + TOQUES.porSeg * dt);
          if (c.x >= 1) continue;
          c.v *= Math.exp(-FISICA.freno * (c.pegado > t ? 5 : 1) * dt); c.x = Math.min(1, c.x + c.v * dt);
          if (c.x >= 1) { S.llegaron.push(c); if (S.llegaron.length === 1) sala.pasar('corre', SEG.cierre); sala.avisar(); }
        }
        let cambio = false;
        S.tiros = S.tiros.filter(o => {
          if (o.llega > t) return true;
          const b = S.c.find(c => c.j.n === o.a); if (b && b.x < 1) { b.pegado = t + FISICA.chicleSeg; b.inmune = b.pegado + FISICA.inmune; b.turbo = 0; b.lado = ''; cambio = true; setTimeout(() => { if (sala.fase === 'corre') sala.avisar(); }, FISICA.chicleSeg * 1000 + 40); }
          return false;
        });
        if (cambio) sala.avisar();
        if (sala.vencio() || S.c.filter(c => c.x < 1 && c.j.con).length <= (S.c.length > 2 || S.llegaron.length ? 1 : 0) && S.llegaron.length) fin();
      } else if (sala.fase === 'finRonda' && sala.vencio()) { if (S.ronda >= RONDAS) return sala.terminar(); return ronda(); }
      const r = n => Math.round(n * 1000) / 1000, l = orden();
      sala.cuadro({ l: S.c.map(c => [c.j.n, r(c.x), r(c.v), c.turbo > t ? 1 : 0, c.pegado > t ? 1 : 0, l.indexOf(c) + 1, r(c.e / FISICA.energia)]), o: S.tiros.map(o => [o.k, o.de, o.a, r(1 - (o.llega - t) / .55)]) });
    },
    vista(j) {
      const v = { ronda: S.ronda, corren: S.c.map(c => c.j.n), lugares: S.lugares, llegaron: S.llegaron.map(c => c.j.n) }, c = j && S.c.find(x => x.j === j);
      if (c) { v.lleno = c.e >= FISICA.energia; v.pegado = c.pegado > reloj; }
      return v;
    }
  };
  juego.robot = (j, t, h) => { // toca a su ritmo y a veces se equivoca de botón
    const c = S.c.find(x => x.j === j), m = j.mem; if (sala.fase !== 'corre' || !c || c.x >= 1) return;
    if (!m.ritmo || m.ronda !== S.ronda) { m.ronda = S.ronda; m.ritmo = (.215 - .105 * h) * (.93 + Math.random() * .14); m.sig = t + .15 + Math.random() * .3; }
    if (t >= m.sig) { m.sig = Math.max(t, m.sig + m.ritmo * (.8 + Math.random() * .4)); juego.mensaje(j, { t: 'paso', l: (c.lado === 'i') !== (Math.random() < .06 * (1 - h)) ? 'd' : 'i' }); }
    if (c.e < FISICA.energia) m.usa = 0; else if (!m.usa) m.usa = t + .4 + Math.random() * 3 * (1.2 - h);
    else if (t > m.usa) { m.usa = t + 1; juego.mensaje(j, { t: orden()[0] === c || Math.random() < .5 ? 'turbo' : 'chicle' }); }
  };
  return juego;
}
