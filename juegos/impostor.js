// El impostor: todos conocen el lugar secreto menos uno. Conversan, sospechan y votan.
const { azar } = require('./_util.js');
const LUGARES = require('../datos/lugares.js');
const MIN = 3, BASE = 3, EN_LISTA = 16, SEG = { reparto: 12, charla: 300, votar: 45, resultado: 16, ausente: 15 };
const PUNTOS = { adivina: 4, escapa: 3, acusador: 2, grupo: 1, falla: 2 };

module.exports = { clave: 'impostor', tipo: 'conversar', nombre: 'El impostor', desc: 'Todos saben dónde están, menos uno', min: MIN, rondas: BASE, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE); // según partida corta, normal o larga
  const S = { ronda: 0, fueron: [] };
  const jug = n => sala.todos().find(j => j.n === n);
  function ronda() {
    const l = sala.conectados(); if (l.length < MIN) return sala.volver();
    let c = l.filter(j => !S.fueron.includes(j.n)); if (!c.length) { S.fueron = []; c = l; } // que no se repita el impostor
    S.ronda++; S.imp = azar(c)[0].n; S.fueron.push(S.imp);
    S.lugar = sala.saca('lugar', LUGARES); S.lista = [S.lugar, ...azar(LUGARES.filter(x => x !== S.lugar)).slice(0, EN_LISTA - 1)].map(x => x.lugar).sort((a, b) => a.localeCompare(b, 'es'));
    const roles = azar(S.lugar.roles); S.rol = new Map(); l.forEach((j, i) => { if (j.n !== S.imp) S.rol.set(j.n, roles[i % roles.length]); });
    S.parte = azar(l)[0].n; S.apuran = new Set(); S.votos = new Map(); S.res = null; S.gana = {}; S.ido = 0;
    sala.pasar('reparto', SEG.reparto); sala.avisar();
  }
  function fin(tipo, extra) {
    const suma = (n, k) => { const j = jug(n); if (j) { j.puntos += k; S.gana[n] = (S.gana[n] || 0) + k; } };
    const grupo = [...S.rol.keys()];
    if (tipo === 'adivino') suma(S.imp, PUNTOS.adivina);
    else if (tipo === 'fallo') grupo.forEach(n => suma(n, PUNTOS.falla));
    else if (tipo === 'escapo') suma(S.imp, PUNTOS.escapa);
    else if (tipo === 'atrapado') grupo.forEach(n => suma(n, S.votos.get(n) === S.imp ? PUNTOS.acusador : PUNTOS.grupo));
    S.res = { tipo, imp: S.imp, lugar: S.lugar.lugar, ...extra };
    sala.pasar('resultado', SEG.resultado); sala.avisar();
  }
  function contar() {
    const c = new Map(); for (const v of S.votos.values()) c.set(v, (c.get(v) || 0) + 1);
    const max = Math.max(0, ...c.values()), top = [...c].filter(x => x[1] === max).map(x => x[0]);
    fin(top.length === 1 && top[0] === S.imp ? 'atrapado' : 'escapo', { votos: [...S.votos], acusado: top.length === 1 ? top[0] : null });
  }
  const seguir = () => S.ronda >= RONDAS ? sala.terminar() : ronda();
  const juega = j => j.n === S.imp || S.rol.has(j.n);
  return {
    empezar: ronda,
    mensaje(j, m, manda) {
      if (m.t === 'seguir' && manda && sala.fase === 'resultado') return seguir();
      if (!juega(j)) return;
      if (m.t === 'adivina' && j.n === S.imp && (sala.fase === 'charla' || sala.fase === 'votar') && Number.isInteger(m.i) && S.lista[m.i]) {
        return fin(S.lista[m.i] === S.lugar.lugar ? 'adivino' : 'fallo', { dijo: S.lista[m.i] });
      }
      if (m.t === 'apura' && sala.fase === 'charla') {
        S.apuran.has(j.n) ? S.apuran.delete(j.n) : S.apuran.add(j.n);
        if (S.apuran.size > sala.conectados().filter(juega).length / 2) sala.pasar('votar', SEG.votar);
        sala.avisar();
      } else if (m.t === 'voto' && sala.fase === 'votar' && m.n !== j.n && jug(m.n) && juega(jug(m.n)) && !S.votos.has(j.n)) { S.votos.set(j.n, m.n); sala.avisar(); }
    },
    tic(t) {
      if (sala.fase !== 'resultado') { // si el impostor se va, la ronda se anula
        const i = jug(S.imp); if (i && i.con) S.ido = 0; else if (!S.ido) S.ido = t; else if (t - S.ido > SEG.ausente) return fin('se fue');
      }
      if (sala.fase === 'votar' && sala.conectados().filter(juega).every(j => S.votos.has(j.n))) return contar();
      if (!sala.vencio()) return;
      if (sala.fase === 'reparto') { sala.pasar('charla', SEG.charla); sala.avisar(); }
      else if (sala.fase === 'charla') { sala.pasar('votar', SEG.votar); sala.avisar(); }
      else if (sala.fase === 'votar') contar();
      else seguir();
    },
    vista(j) {
      const v = { ronda: S.ronda, lista: S.lista, parte: S.parte, listos: sala.fase === 'charla' ? [...S.apuran] : sala.fase === 'votar' ? [...S.votos.keys()] : [], juegan: [S.imp, ...S.rol.keys()].sort() };
      if (sala.fase === 'resultado') { v.res = S.res; v.gana = S.gana; }
      if (j && juega(j)) { // el secreto va solo al celular que corresponde
        if (j.n === S.imp) v.impostor = true; else { v.lugar = S.lugar.lugar; v.rol = S.rol.get(j.n); }
        v.apuro = S.apuran.has(j.n); v.miVoto = S.votos.has(j.n) ? S.votos.get(j.n) : -1;
      }
      return v;
    }
  };
}
