// Sumo: empuja a los demás fuera de la tarima. Gana el último en pie.
const { ahora, azar } = require('./_util.js');
const BASE = 5, MIN = 2, SEG = { cuenta: 3.5, finRonda: 4 };
// Sumo: segundos con la tarima completa, segundos hasta quedar chica y segundos hasta desaparecer
const TARIMA = { completa: 14, achica: 14, final: 4, chica: .36 };
// peso de los luchadores: menos embestida y rebote, y más freno = más pesados
const PESO = { embiste: 1.35, rebote: .95, extra: .12, freno: 2.6, avance: 3 };
const BARRERA = { tramos: 8, vida: 3 }; // cada tramo aguanta 3 golpes (los fuertes valen por 2)
const PODERES = { grande: 6, rapido: 6, fuerte: 7 }, CADA_PODER = 5; // duración de cada uno y cada cuánto cae uno nuevo
const R = 0.115; // radio del luchador; la tarima parte con radio 1

module.exports = { clave: 'sumo', tipo: 'accion', nombre: 'Sumo', desc: 'Empuja a los demás fuera de la tarima', min: MIN, rondas: BASE, robots: true, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE); // según partida corta, normal o larga
  const S = { ronda: 0 };
  let empezo = 0;
  function rondaSumo() {
    const l = azar(sala.conectados());
    if (l.length < MIN) return sala.volver();
    S.ronda++; S.radio = 1; S.ganan = [];
    S.luch = l.map((j, i) => { const a = i / l.length * Math.PI * 2 + Math.PI; return { j, x: Math.cos(a) * .62, y: Math.sin(a) * .62, vx: 0, vy: 0, dx: -Math.cos(a), dy: -Math.sin(a), vivo: true, lista: 0, golpe: 0, poder: null, hasta: 0 }; });
    S.barrera = Array(BARRERA.tramos).fill(BARRERA.vida); S.items = []; S.subita = false; S.proximo = 0;
    sala.pasar('cuenta', SEG.cuenta); sala.avisar();
  }
  function embestir(j) {
    if (sala.fase !== 'pelea') return;
    const p = S.luch.find(l => l.j === j), t = ahora();
    if (!p || !p.vivo || t < p.lista) return;
    p.lista = t + 1.8; const f = p.poder === 'grande' ? PESO.embiste * .85 : PESO.embiste; p.vx += p.dx * f; p.vy += p.dy * f; p.golpe = t + .35;
  }
  const radio = p => p.poder === 'grande' ? R * 1.45 : R;
  function poderes(t) { // aparecen, se toman y se acaban
    let cambio = false;
    for (const p of S.luch) if (p.poder && t > p.hasta) { p.poder = null; cambio = true; }
    if (t > S.proximo && S.items.length < 2 && S.radio > .45) {
      S.proximo = t + CADA_PODER;
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * S.radio * .72, x = Math.cos(a) * d, y = Math.sin(a) * d;
        if (S.luch.some(p => p.vivo && Math.hypot(p.x - x, p.y - y) < .3) || S.items.some(o => Math.hypot(o.x - x, o.y - y) < .3)) continue;
        S.items.push({ k: S.kItem = (S.kItem || 0) + 1, tipo: azar(Object.keys(PODERES))[0], x, y }); break;
      }
    }
    S.items = S.items.filter(o => {
      if (Math.hypot(o.x, o.y) > S.radio - .04) return false;
      const p = S.luch.filter(l => l.vivo && Math.hypot(l.x - o.x, l.y - o.y) < radio(l) + .07)[0];
      if (!p) return true;
      p.poder = o.tipo; p.hasta = t + PODERES[o.tipo]; cambio = true; return false;
    });
    if (cambio) sala.avisar();
  }
  const tramo = p => Math.floor(((Math.atan2(p.y, p.x) / (Math.PI * 2) + 1) % 1) * BARRERA.tramos) % BARRERA.tramos;
  function paso(dt) {
    const vivos = S.luch.filter(l => l.vivo);
    for (const p of vivos) {
      const { x, y } = p.j, d = Math.hypot(x, y);
      if (d > .15) { p.dx = x / d; p.dy = y / d; }
      const ac = p.poder === 'rapido' ? PESO.avance * 1.45 : PESO.avance; p.vx += x * ac * dt; p.vy += y * ac * dt;
      const f = Math.exp(-PESO.freno * dt); p.vx *= f; p.vy *= f;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (let i = 0; i < vivos.length; i++) for (let k = i + 1; k < vivos.length; k++) {
      const a = vivos[i], b = vivos[k]; let nx = b.x - a.x, ny = b.y - a.y, d = Math.hypot(nx, ny);
      const toca = radio(a) + radio(b);
      if (d >= toca) continue;
      if (d < 1e-6) { nx = 1; ny = 0; d = 1; } nx /= d; ny /= d;
      // el grande pesa el doble: se mueve menos y empuja más
      const ma = a.poder === 'grande' ? 2.2 : 1, mb = b.poder === 'grande' ? 2.2 : 1, ka = 2 * mb / (ma + mb), kb = 2 * ma / (ma + mb), sep = (toca - Math.min(d, toca)) / 2;
      a.x -= nx * sep * ka; a.y -= ny * sep * ka; b.x += nx * sep * kb; b.y += ny * sep * kb;
      const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (v > 0) { // rebote con un poco de empuje extra para que se sienta
        const fa = a.poder === 'fuerte', fb = b.poder === 'fuerte', ia = (v * PESO.rebote + PESO.extra) * ka * (fb ? 1.75 : 1) * (fa ? .6 : 1), ib = (v * PESO.rebote + PESO.extra) * kb * (fa ? 1.75 : 1) * (fb ? .6 : 1);
        a.vx -= nx * ia; a.vy -= ny * ia; b.vx += nx * ib; b.vy += ny * ib;
        const t = ahora();
        if (v > .5) S.choque = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, k: (S.choque ? S.choque.k : 0) + 1, v: Math.round(v * 10) / 10 };
        if (v > .5) { if (a.golpe > t) a.vx *= .5, a.vy *= .5; if (b.golpe > t) b.vx *= .5, b.vy *= .5; }
      }
    }
    for (const p of vivos) { // la barrera frena, devuelve y se va rompiendo
      const d = Math.hypot(p.x, p.y), tope = S.radio - radio(p) * .6, i = tramo(p);
      if (d <= tope || d < 1e-6 || !S.barrera[i]) continue;
      const nx = p.x / d, ny = p.y / d, v = p.vx * nx + p.vy * ny, t = ahora();
      p.x = nx * Math.max(0, tope); p.y = ny * Math.max(0, tope);
      if (v <= 0) continue;
      p.vx -= nx * v * 1.45; p.vy -= ny * v * 1.45;
      if (v > .22 && t > (p.choco || 0)) { p.choco = t + .25; S.barrera[i] = Math.max(0, S.barrera[i] - (v > .6 || p.poder === 'grande' ? 2 : 1)); }
    }
    let caen = vivos.filter(p => Math.hypot(p.x, p.y) > S.radio);
    // si caen todos los que quedaban a la vez, gana el que estaba más al centro: así no hay empates
    if (caen.length && caen.length === vivos.length) { const mejor = caen.reduce((a, b) => Math.hypot(b.x, b.y) < Math.hypot(a.x, a.y) ? b : a); caen = caen.filter(p => p !== mejor); }
    caen.forEach(p => { p.vivo = false; });
    const quedan = vivos.length - caen.length;
    if (quedan <= 1) {
      const g = vivos.filter(p => p.vivo);
      g.forEach(p => { p.j.puntos += 3; });
      if (S.luch.length > 2) caen.forEach(p => { p.j.puntos += 1; });
      S.ganan = g.map(p => p.j.n);
      sala.pasar('finRonda', SEG.finRonda);
    }
    if (caen.length) sala.avisar();
  }
  function tic(t, dt) {
    if (sala.fase === 'cuenta' && sala.vencio()) { sala.pasar('pelea'); empezo = t; sala.avisar(); }
    else if (sala.fase === 'pelea') {
      const e = t - empezo - TARIMA.completa;
      S.radio = e < 0 ? 1 : e < TARIMA.achica ? 1 - (1 - TARIMA.chica) * e / TARIMA.achica : Math.max(0, TARIMA.chica * (1 - (e - TARIMA.achica) / TARIMA.final));
      if (!S.subita && e >= TARIMA.achica) { S.subita = true; S.barrera.fill(0); sala.avisar(); }
      if (!S.proximo) S.proximo = t + 2;
      poderes(t);
      for (let i = 0; i < 3 && sala.fase === 'pelea'; i++) paso(dt / 3);
    } else if (sala.fase === 'finRonda' && sala.vencio()) { if (S.ronda >= RONDAS) return sala.terminar(); rondaSumo(); }
    const r = n => Math.round(n * 1000) / 1000;
    sala.cuadro({ r: r(S.radio), c: S.choque, a: S.radio < 1 ? 1 : 0, b: S.barrera.join(''), p: S.items.map(o => [o.k, o.tipo, r(o.x), r(o.y)]), l: S.luch.map(p => [p.j.n, r(p.x), r(p.y), p.vivo ? 1 : 0, r(p.dx), r(p.dy), p.golpe > t ? 1 : 0, p.poder || 0]) });
  }
  return {
    empezar() { sala.todos().forEach(j => { j.x = j.y = 0; }); rondaSumo(); }, tic,
    mensaje(j, m) {
      if (m.t === 'embiste') return embestir(j);
      if (m.t !== 'palanca') return;
      let x = Number(m.x) || 0, y = Number(m.y) || 0; const d = Math.hypot(x, y);
      if (!isFinite(d)) return;
      if (d > 1) { x /= d; y /= d; }
      j.x = x; j.y = y;
    },
    robot(j, t, h) { // persigue al rival o al poder más cercano, y se cuida de los hoyos de la barrera
      if (sala.fase !== 'pelea') { j.x = j.y = 0; return; }
      const p = S.luch.find(l => l.j === j), m = j.mem; if (!p || !p.vivo || t < (m.piensa || 0)) return;
      m.piensa = t + .42 - .32 * h + Math.random() * .08;
      const d = Math.hypot(p.x, p.y), hoyo = !S.barrera[tramo(p)], cerca = l => l.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
      const o = cerca(S.items.slice()), q = cerca(S.luch.filter(l => l.vivo && l !== p)); if (!q) return;
      const peligro = d > S.radio * (hoyo ? .5 + .1 * (1 - h) : .82) && Math.random() < .35 + .65 * h;
      let tx = 0, ty = 0;
      if (!peligro) { const x = o && Math.hypot(o.x - p.x, o.y - p.y) < .3 + .5 * h ? o : q; tx = x.x; ty = x.y; }
      const a = Math.atan2(ty - p.y, tx - p.x) + (Math.random() - .5) * (1 - h) * 1.3, f = .55 + .45 * h;
      j.x = Math.cos(a) * f; j.y = Math.sin(a) * f;
      if (!peligro && Math.hypot(q.x - p.x, q.y - p.y) < .45 && Math.random() < .08 + .3 * h) { p.dx = Math.cos(a); p.dy = Math.sin(a); embestir(j); }
    },
    seFue(j) { j.x = j.y = 0; },
    vista(j) {
      const v = { ronda: S.ronda, vivos: S.luch.filter(l => l.vivo).map(l => l.j.n), pelean: S.luch.map(l => l.j.n), ganan: S.ganan, subita: S.subita };
      const l = j && S.luch.find(p => p.j === j);
      if (l && l.poder) v.poder = { tipo: l.poder, resta: Math.max(0, l.hasta - ahora()) };
      return v;
    }
  };
}
