// Cartas locas: el juego tradicional de botar por figura o número, con cartas especiales. Cada uno ve su mano en el celular y la mesa está en la TV.
const { ahora, azar } = require('./_util.js');
const BASE = 2, MIN = 2, SEG = { reparte: 3, turno: 20, ausente: 5, resultado: 12 };
const TOPE = { corta: 210, normal: 300 }; // segundos que puede durar una ronda: después gana quien tenga menos cartas
const MANO = [0, 0, 7, 7, 6, 5, 5]; // cartas para empezar, según cuántos juegan
const ULTIMA = { gracia: 1, dura: 7, castigo: 2 }; // desde cuándo y hasta cuándo te pueden pillar sin decir «¡Última!»
const PUNTOS = [5, 3, 2, 1];
// p: figura (0 sol, 1 hoja, 2 gota, 3 corazón, -1 cualquiera). v: 1 a 9, salta, vuelta, +2, loca, +3 o remolino
const MAZO = [];
for (let p = 0; p < 4; p++) for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9, 'salta', 'vuelta', '+2']) MAZO.push([p, v], [p, v]);
for (let i = 0; i < 4; i++) MAZO.push([-1, 'loca'], [-1, '+3']);
MAZO.push([-1, 'remolino'], [-1, 'remolino']);

module.exports = { clave: 'cartas', tipo: 'mesa', nombre: 'Cartas locas', desc: 'Bota todas tus cartas antes que el resto', min: MIN, rondas: BASE, robots: true, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE), LIMITE = sala.corta() ? TOPE.corta : TOPE.normal;
  const S = { ronda: 0, l: [], ver: 0 };
  const deTurno = () => S.l[S.turno], sirve = c => c.p < 0 || c.p === S.palo || c.v === S.tope.v, puede = p => p.mano.filter(sirve);
  const presentes = () => S.l.filter(p => p.j.con);
  const evento = (tipo, q, o) => { S.ver++; S.ev = { k: S.ver, tipo, q: q.j.n, ...o }; };
  function ronda() {
    const js = azar(sala.conectados()); if (js.length < MIN) return sala.volver();
    S.ronda++; S.mazo = azar(MAZO).map(([p, v], i) => ({ i, p, v })); S.botadas = [];
    S.l = js.map(j => ({ j, mano: S.mazo.splice(0, MANO[js.length]) }));
    S.tope = S.mazo.splice(S.mazo.findIndex(c => typeof c.v === 'number'), 1)[0]; S.palo = S.tope.p;
    S.turno = 0; S.sentido = 1; S.robo = false; S.ultima = null; S.gana = {}; S.ev = null; S.ver++;
    sala.pasar('reparte', SEG.reparte); sala.avisar();
  }
  function dar(p, n) {
    for (let k = 0; k < n; k++) {
      if (!S.mazo.length) { S.mazo = azar(S.botadas); S.botadas = []; }
      if (S.mazo.length) p.mano.push(S.mazo.pop());
    }
    if (S.ultima && S.ultima.p === p) S.ultima = null;
  }
  // el que sigue, saltándose a quienes no están
  function sigue(desde, pasos = 1) { let i = desde; for (let k = 0; pasos && k < S.l.length * 3; k++) { i = (i + S.sentido + S.l.length) % S.l.length; if (S.l[i].j.con) pasos--; } return i; }
  function turno(i) { S.turno = i; S.robo = false; S.va = ahora(); sala.pasar('mesa', SEG.turno); sala.avisar(); }
  function botar(p, c, palo) {
    const i = S.l.indexOf(p); p.mano.splice(p.mano.indexOf(c), 1); S.botadas.push(S.tope); S.tope = c; S.palo = c.p < 0 ? palo : c.p;
    S.ultima = p.mano.length === 1 ? { p, t: ahora(), ver: false } : S.ultima && S.ultima.p === p ? null : S.ultima;
    const solos = presentes().length === 2, o = {}; let pasos = 1;
    if (c.v === 'vuelta') { S.sentido *= -1; if (solos) pasos = 2; } else if (c.v === 'salta') pasos = 2;
    const v = S.l[sigue(i)];
    if (pasos === 2) o.a = v.j.n;
    if (p.mano.length) {
      if (c.v === '+2' || c.v === '+3') { o.a = v.j.n; o.n = Number(c.v); dar(v, o.n); pasos = 2; }
      if (c.v === 'remolino') { const l = presentes(), m = l.map(x => x.mano); l.forEach((x, k) => { x.mano = m[(k - S.sentido + l.length) % l.length]; }); S.ultima = null; } // todos pasan su mano al que sigue
    }
    evento('bota', p, { c: [c.p, c.v], ...o });
    if (!p.mano.length || S.l.some(x => !x.mano.length)) return acabar();
    turno(sigue(i, pasos));
  }
  function robar(p) { dar(p, 1); S.robo = true; evento('roba', p, { n: 1 }); }
  const pasar = () => turno(sigue(S.turno));
  function acabar(porTiempo) {
    S.ultima = null; S.tiempo = !!porTiempo;
    S.l.forEach(p => { const lugar = S.l.filter(x => x.mano.length < p.mano.length).length; S.gana[p.j.n] = p.j.con ? PUNTOS[lugar] || 0 : 0; p.j.puntos += S.gana[p.j.n]; });
    sala.pasar('resultado', SEG.resultado); sala.avisar();
  }
  const seguir = () => S.ronda >= RONDAS ? sala.terminar() : ronda();
  function accion(j, m) {
    if (m.t === 'seguir' && sala.fase === 'resultado') return seguir();
    if (sala.fase !== 'mesa') return;
    const p = S.l.find(x => x.j === j), u = S.ultima; if (!p) return;
    if (m.t === 'ultima') { if (u && u.p === p) { S.ultima = null; evento('ultima', p); sala.avisar(); } return; }
    if (m.t === 'pilla') { if (u && u.p !== p && u.ver) { evento('pilla', p, { a: u.p.j.n, n: ULTIMA.castigo }); dar(u.p, ULTIMA.castigo); sala.avisar(); } return; }
    if (deTurno() !== p) return;
    if (m.t === 'carta') { const c = p.mano.find(x => x.i === m.i); if (c && sirve(c) && (c.p >= 0 || [0, 1, 2, 3].includes(m.p))) botar(p, c, m.p); }
    else if (m.t === 'roba' && !S.robo) { robar(p); if (puede(p).length) sala.avisar(); else pasar(); }
    else if (m.t === 'pasa' && S.robo) pasar();
  }
  return {
    empezar: ronda,
    mensaje(j, m, manda) { if (m.t === 'seguir' && !manda) return; accion(j, m); },
    tic(t) {
      if (sala.fase === 'reparte' && sala.vencio()) { S.fin = t + LIMITE; turno(S.l[0].j.con ? 0 : sigue(0)); }
      else if (sala.fase === 'mesa') {
        if (presentes().length < MIN) return sala.conectados().length < MIN ? sala.volver() : acabar(); // quienes esperan entran en la ronda siguiente
        const u = S.ultima; if (u && !u.ver && t > u.t + ULTIMA.gracia) { u.ver = true; sala.avisar(); } else if (u && t > u.t + ULTIMA.dura) { S.ultima = null; sala.avisar(); }
        if (!deTurno().j.con ? t > S.va + SEG.ausente : sala.vencio()) { if (t > S.fin) return acabar(true); if (deTurno().j.con && !S.robo) robar(deTurno()); pasar(); }
        else if (t > S.fin && S.va > S.fin) acabar(true); // se deja terminar el turno que estaba en juego
      } else if (sala.fase === 'resultado' && sala.vencio()) seguir();
    },
    robot(j, t, h) {
      const p = S.l.find(x => x.j === j), m = j.mem, u = S.ultima; if (sala.fase !== 'mesa' || !p) return;
      if (u && m.u !== u) { m.u = u; m.dice = Math.random() < .55 + .45 * h ? t + .6 + Math.random() * (1.8 - h) : 0; m.pilla = Math.random() < .25 + .6 * h ? t + 1.6 + Math.random() * (4 - 2.5 * h) : 0; }
      if (u && u.p === p && m.dice && t > m.dice) accion(j, { t: 'ultima' }); else if (u && u.p !== p && m.pilla && t > m.pilla) accion(j, { t: 'pilla' });
      if (sala.fase !== 'mesa' || deTurno() !== p) return; if (m.turno !== S.va || m.robo !== S.robo) { m.turno = S.va; m.robo = S.robo; m.piensa = t + 1.3 + Math.random() * 1.2; } if (t < m.piensa) return;
      const l = puede(p); if (!l.length) return accion(j, { t: S.robo ? 'pasa' : 'roba' });
      const tengo = q => p.mano.filter(c => c.p === q).length, apuro = S.l[sigue(S.turno)].mano.length <= 2; // cuántas cartas tiene cada uno se ve en la TV
      const vale = c => Math.random() * (1.2 - h) * 6 + h * (c.p < 0 ? (apuro && c.v === '+3' ? 5 : p.mano.length <= 2 ? 3 : -3) : tengo(c.p) + (typeof c.v === 'number' ? 0 : apuro ? 4 : .5)) - (c.v === 'remolino' && p.mano.length < 4 ? 9 * h : 0);
      const c = l.map(x => [vale(x), x]).sort((a, b) => b[0] - a[0])[0][1];
      accion(j, { t: 'carta', i: c.i, p: [0, 1, 2, 3].map(q => [tengo(q) * h + Math.random(), q]).sort((a, b) => b[0] - a[0])[0][1] });
    },
    vista(j) {
      const aqui = S.l.filter(p => sala.todos().includes(p.j)), p = j && S.l.find(x => x.j === j), u = S.ultima, mesa = sala.fase === 'mesa';
      const v = { ronda: S.ronda, ver: S.ver, orden: aqui.map(x => [x.j.n, x.mano.length]), tope: [S.tope.p, S.tope.v], palo: S.palo, sentido: S.sentido, turno: mesa ? deTurno().j.n : -1, ev: S.ev };
      if (mesa && S.fin - ahora() < 60) v.apuro = true;
      if (u && u.ver) v.pillable = u.p.j.n;
      if (sala.fase === 'resultado') { v.gana = S.gana; v.tiempo = S.tiempo; }
      if (p) { // solo su dueño ve la mano
        v.mano = p.mano.map(c => [c.i, c.p, c.v]);
        if (mesa && deTurno() === p) { v.toca = true; v.robo = S.robo; v.sirven = puede(p).map(c => c.i); }
        if (u && u.p === p) v.miUltima = true;
      }
      return v;
    }
  };
}
