// ¿Quién sería?: todos votan por la persona que mejor calza con la frase. Suma quien vota igual que la mayoría.
const { azar } = require('./_util.js');
const FRASES = require('../datos/quien.js');
const BASE = 10, MIN = 3, SEG = { votar: 25, resultado: 7.5, premios: 14 }, PUNTOS = { mayoria: 2, unanime: 1 };

module.exports = { clave: 'quien', tipo: 'conversar', nombre: '¿Quién sería?', desc: 'Voten por quien mejor calce', min: MIN, rondas: BASE, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE); // según partida corta, normal o larga
  const S = { ronda: 0, votos: new Map(), premios: {} };
  function ronda() {
    const l = sala.conectados(); if (l.length < MIN) return sala.volver();
    S.ronda++; [S.frase, S.premio] = sala.saca('quien', FRASES); S.votos = new Map(); S.ops = azar(l).map(j => j.n); S.ganan = []; sala.pasar('votar', SEG.votar); sala.avisar();
  }
  function cerrar() {
    const c = {}; for (const n of S.votos.values()) c[n] = (c[n] || 0) + 1; const max = Math.max(0, ...Object.values(c));
    S.ganan = max > 1 ? Object.keys(c).map(Number).filter(n => c[n] === max) : []; S.gana = {}; // si nadie repite voto, no hay mayoría
    const todos = S.votos.size > 2 && max === S.votos.size;
    for (const [de, a] of S.votos) if (S.ganan.includes(a)) { const g = PUNTOS.mayoria + (todos ? PUNTOS.unanime : 0), j = sala.todos().find(x => x.n === de); S.gana[de] = g; if (j) j.puntos += g; }
    S.unanime = todos; if (S.ganan.length === 1) (S.premios[S.ganan[0]] = S.premios[S.ganan[0]] || []).push(S.premio);
    sala.pasar('resultado', SEG.resultado); sala.avisar();
  }
  function sigue() { if (S.ronda < RONDAS) return ronda(); if (sala.fase === 'premios' || !Object.keys(S.premios).length) return sala.terminar(); sala.pasar('premios', SEG.premios); sala.avisar(); }
  return {
    empezar: ronda,
    mensaje(j, m, manda) {
      if (m.t === 'voto' && sala.fase === 'votar' && S.ops.includes(m.n) && !S.votos.has(j.n)) { S.votos.set(j.n, m.n); sala.avisar(); }
      else if (m.t === 'seguir' && manda && sala.fase !== 'votar') sigue();
    },
    tic() { if (sala.fase === 'votar') { if (sala.vencio() || sala.conectados().every(j => S.votos.has(j.n))) cerrar(); } else if (sala.vencio()) sigue(); },
    vista(j) {
      const f = sala.fase, v = { ronda: f === 'premios' ? 'premios' : S.ronda, frase: S.frase, quienes: S.ops, listos: f === 'votar' ? [...S.votos.keys()] : [] };
      if (j && S.votos.has(j.n)) v.miVoto = S.votos.get(j.n);
      if (f === 'resultado') Object.assign(v, { votos: [...S.votos], ganan: S.ganan, gana: S.gana, unanime: S.unanime, premio: S.premio });
      if (f === 'premios') v.premios = Object.entries(S.premios).map(([n, l]) => [Number(n), l]); return v;
    }
  };
}
