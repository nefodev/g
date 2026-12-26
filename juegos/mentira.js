// El mentiroso: inventa una respuesta falsa y descubre la verdadera.
const { azar, limpio, llano } = require('./_util.js');
const PREGUNTAS = require('../datos/mentiroso.js');
const BASE = 5, MIN = 2, SEG = { escribir: 75, votar: 45, suspenso: 3.2, redoble: 2.6, revelar: 12 };

module.exports = { clave: 'mentira', tipo: 'preguntas', nombre: 'El mentiroso', desc: 'Inventa mentiras y halla la verdad', min: MIN, rondas: BASE, robots: true, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE); // según partida corta, normal o larga
  const S = { ronda: 0 };
  function rondaMentira() {
    if (sala.conectados().length < MIN) return sala.volver();
    S.ronda++; S.q = sala.saca('mentira', PREGUNTAS); S.mentiras = new Map(); S.votos = new Map(); S.ops = null;
    sala.pasar('escribir', SEG.escribir); sala.avisar();
  }
  function recibirMentira(j, texto) {
    if (sala.fase !== 'escribir') return;
    texto = limpio(texto, 40).replace(/\.$/, ''); const ll = llano(texto), error = e => sala.error(j, e);
    if (!ll) return error('Escribe algo primero.');
    if ([S.q.v].concat(S.q.tambien || []).some(v => llano(v) === ll)) return error('¡Muy cerca de la verdad! Inventa otra.');
    for (const [k, t] of S.mentiras) if (k !== j.n && llano(t) === ll) return error('Alguien ya escribió eso. Inventa otra.');
    S.mentiras.set(j.n, texto); revisar(); sala.avisar();
  }
  function abrirVotos() {
    const ops = [{ texto: S.q.v, verdad: true, de: null }];
    for (const [n, texto] of S.mentiras) ops.push({ texto, de: n });
    for (const f of azar(S.q.f)) if (ops.length < 5 && !ops.some(o => llano(o.texto) === llano(f))) ops.push({ texto: f, de: null });
    S.ops = azar(ops); sala.pasar('votar', SEG.votar);
  }
  function recibirVoto(j, i) {
    if (sala.fase !== 'votar' || !Number.isInteger(i) || !S.ops[i] || S.ops[i].de === j.n || S.votos.has(j.n)) return;
    S.votos.set(j.n, i); revisar(); sala.avisar();
  }
  function suspenso() { // primero las mentiras que engañaron a alguien, una por una; la verdad al final
    const veces = new Map(); for (const i of S.votos.values()) veces.set(i, (veces.get(i) || 0) + 1);
    S.orden = [...veces.keys()].filter(i => !S.ops[i].verdad).sort((a, b) => veces.get(a) - veces.get(b));
    S.paso = 0; pasoSuspenso();
  }
  function pasoSuspenso() { // cada mentira: primero se señala con sus votos y luego se dice de quién es
    if (S.paso >= S.orden.length * 2) { if (S.paso > S.orden.length * 2) return revelar(); sala.pasar('suspenso', SEG.redoble); }
    else sala.pasar('suspenso', S.paso % 2 ? SEG.suspenso * .55 : SEG.suspenso * .45);
  }
  function revelar() {
    S.gana = {};
    const suma = (n, k) => { const j = sala.todos().find(x => x.n === n); if (j) { j.puntos += k; S.gana[n] = (S.gana[n] || 0) + k; } };
    for (const [n, i] of S.votos) { const o = S.ops[i]; if (o.verdad) suma(n, 2); else if (o.de != null) suma(o.de, 1); }
    sala.pasar('revelar', SEG.revelar);
  }
  function finRevelar() { if (S.ronda >= RONDAS) sala.terminar(); else rondaMentira(); }
  function revisar() {
    const c = sala.conectados(); if (!c.length) return;
    if (sala.fase === 'escribir' && c.every(j => S.mentiras.has(j.n))) abrirVotos();
    else if (sala.fase === 'votar' && c.every(j => S.votos.has(j.n))) suspenso();
  }
  return {
    empezar: rondaMentira,
    mensaje(j, m, manda) {
      if (m.t === 'mentira') recibirMentira(j, m.texto);
      else if (m.t === 'voto') recibirVoto(j, m.i);
      else if (m.t === 'seguir' && manda && sala.fase === 'revelar') finRevelar();
    },
    robot(j, t, h) { // miente con las respuestas falsas del juego y vota con más o menos puntería
      const m = j.mem, k = sala.fase + S.ronda; if (sala.fase !== 'escribir' && sala.fase !== 'votar') return;
      if (m.k !== k) { m.k = k; m.cuando = t + (sala.fase === 'escribir' ? 5 : 3) + Math.random() * 7; }
      if (t < m.cuando) return; m.cuando = t + .5;
      if (sala.fase === 'escribir' && !S.mentiras.has(j.n)) {
        const usadas = [...S.mentiras.values()].map(llano), otras = azar(PREGUNTAS.filter(q => q.c === S.q.c && q !== S.q)).slice(0, 4).flatMap(q => q.f);
        const x = azar(S.q.f).concat(otras).find(f => !usadas.includes(llano(f))); if (x) recibirMentira(j, x);
      } else if (sala.fase === 'votar' && !S.votos.has(j.n)) {
        const l = S.ops.map((_, i) => i).filter(i => S.ops[i].de !== j.n), v = S.ops.findIndex(o => o.verdad);
        recibirVoto(j, Math.random() < .12 + .45 * h ? v : azar(l)[0]);
      }
    },
    tic() {
      if (sala.fase === 'escribir' || sala.fase === 'votar') { const f = sala.fase; revisar(); if (sala.fase !== f) return sala.avisar(); }
      if (!sala.vencio()) return;
      if (sala.fase === 'escribir') abrirVotos(); else if (sala.fase === 'votar') suspenso(); else if (sala.fase === 'suspenso') { S.paso++; pasoSuspenso(); } else if (sala.fase === 'revelar') return finRevelar();
      sala.avisar();
    },
    vista(j) {
      const v = { ronda: S.ronda };
      v.pregunta = S.q.p; v.categoria = S.q.c;
      v.listos = sala.fase === 'escribir' ? [...S.mentiras.keys()] : sala.fase === 'votar' ? [...S.votos.keys()] : [];
      if (sala.fase === 'votar') v.ops = S.ops.map((o, i) => ({ i, texto: o.texto, mia: !!j && o.de === j.n }));
      if (sala.fase === 'suspenso') { // no se manda a nadie lo que todavía no se revela
        const s = Math.floor(S.paso / 2); v.paso = S.paso; v.redoble = s >= S.orden.length; v.actual = v.redoble ? -1 : S.orden[s];
        v.ops = S.ops.map((o, i) => {
          const k = S.orden.indexOf(i), votos = [...S.votos].filter(x => x[1] === i).map(x => x[0]);
          if (k < 0 || k > s) return { i, texto: o.texto };
          return k < s || S.paso % 2 ? { i, texto: o.texto, dicha: true, de: o.de, votos } : { i, texto: o.texto, votos };
        });
      }
      if (sala.fase === 'revelar') {
        v.ops = S.ops.map((o, i) => ({ i, texto: o.texto, verdad: !!o.verdad, de: o.de, votos: [...S.votos].filter(x => x[1] === i).map(x => x[0]) }));
        v.gana = S.gana;
      }
      if (j) { v.miMentira = S.mentiras.get(j.n) || ''; v.miVoto = S.votos.has(j.n) ? S.votos.get(j.n) : -1; }
      return v;
    }
  };
}
