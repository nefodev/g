// Completa la frase: la respuesta más graciosa gana los votos.
const { limpio, azar } = require('./_util.js');
const FRASES = require('../datos/frases.js');
const MIN = 3, BASE = 4, SEG = { escribir: 75, votar: 45, resultado: 14 };

module.exports = { clave: 'frase', tipo: 'conversar', nombre: 'Completa la frase', desc: 'La respuesta más graciosa gana', min: MIN, rondas: BASE, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE); // según partida corta, normal o larga
  const S = { ronda: 0 };
  function ronda() {
    if (sala.conectados().length < MIN) return sala.volver();
    S.ronda++; S.frase = sala.saca('frase', FRASES); S.resp = new Map(); S.votos = new Map(); S.ops = null; S.gana = {};
    sala.pasar('escribir', SEG.escribir); sala.avisar();
  }
  const pueden = () => sala.conectados().filter(j => S.ops.some(o => o.de !== j.n));
  function abrir() {
    S.ops = azar([...S.resp].map(([de, texto]) => ({ de, texto })));
    if (S.ops.length < 2) return cerrar(); // no hay entre qué elegir
    sala.pasar('votar', SEG.votar); sala.avisar();
  }
  function cerrar() {
    const vale = S.ronda === RONDAS ? 2 : 1; // la última ronda vale doble
    S.ops.forEach(o => { o.votos = [...S.votos].filter(v => S.ops[v[1]] === o).map(v => v[0]); });
    const max = Math.max(0, ...S.ops.map(o => o.votos.length));
    S.ops.forEach(o => { o.mejor = max > 0 && o.votos.length === max; const j = sala.todos().find(x => x.n === o.de), k = (o.votos.length + (o.mejor ? 1 : 0)) * vale; if (j && k) { j.puntos += k; S.gana[j.n] = k; } });
    sala.pasar('resultado', SEG.resultado); sala.avisar();
  }
  const seguir = () => S.ronda >= RONDAS ? sala.terminar() : ronda();
  return {
    empezar: ronda,
    mensaje(j, m, manda) {
      if (m.t === 'frase' && sala.fase === 'escribir') {
        const x = limpio(m.texto, 60); if (!x) return sala.error(j, 'Escribe algo primero.');
        S.resp.set(j.n, x); sala.avisar();
      } else if (m.t === 'voto' && sala.fase === 'votar') {
        if (!Number.isInteger(m.i) || !S.ops[m.i] || S.ops[m.i].de === j.n || S.votos.has(j.n)) return;
        S.votos.set(j.n, m.i); sala.avisar();
      } else if (m.t === 'seguir' && manda && sala.fase === 'resultado') seguir();
    },
    tic() {
      if (sala.fase === 'escribir' && (sala.vencio() || sala.conectados().every(j => S.resp.has(j.n)))) abrir();
      else if (sala.fase === 'votar' && (sala.vencio() || pueden().every(j => S.votos.has(j.n)))) cerrar();
      else if (sala.fase === 'resultado' && sala.vencio()) seguir();
    },
    vista(j) {
      const v = { ronda: S.ronda, frase: S.frase, doble: S.ronda === RONDAS, listos: sala.fase === 'escribir' ? [...S.resp.keys()] : sala.fase === 'votar' ? [...S.votos.keys()] : [] };
      if (sala.fase === 'votar') v.ops = S.ops.map((o, i) => ({ i, texto: o.texto, mia: !!j && o.de === j.n })); // sin decir de quién es
      if (sala.fase === 'resultado') { v.ops = S.ops.map((o, i) => ({ i, ...o })); v.gana = S.gana; }
      if (j) { v.mia = S.resp.get(j.n) || ''; v.miVoto = S.votos.has(j.n) ? S.votos.get(j.n) : -1; }
      return v;
    }
  };
}
