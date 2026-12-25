// Trivia rápida: 4 botones de colores. Mientras antes aciertas, más puntos. Al final, los jugadores escriben sus preguntas trampa.
const { ahora, azar, limpio, llano } = require('./_util.js');
const D = require('../datos/trivia.js');
const MIN = 2, SEG = { leer: 3.2, responder: 14, solucion: 6, trampa: 110 };
const PLAN = ['texto', 'bandera', 'texto', 'melodia', 'texto', 'cuenta', 'texto', 'bandera', 'texto', 'melodia', 'texto', 'texto'];

module.exports = { clave: 'trivia', nombre: 'Trivia rápida', desc: 'Responde rápido y engaña al resto', min: MIN, rondas: PLAN.length, robots: true, crear };

function crear(sala) {
  const S = { ronda: 0, q: null, trampas: null, cola: [], hechas: 0 };
  const gente = () => sala.conectados().filter(j => !j.robot);
  const opciones = (ok, otras) => { const l = azar([ok, ...otras]); return { ops: l, ok: l.indexOf(ok) }; };
  function hacer(tipo) {
    if (tipo === 'melodia' && !sala.sonido()) tipo = 'texto'; // sin sonido en la TV no se puede escuchar
    if (tipo === 'bandera') {
      const b = sala.saca('bandera', D.banderas);
      return { c: 'Banderas', p: '¿De qué país es esta bandera?', fig: { tipo: 'bandera', d: b.d }, leer: 1.6, ...opciones(b.pais, azar(D.banderas.filter(x => x !== b)).slice(0, 3).map(x => x.pais)) };
    }
    if (tipo === 'melodia') {
      const m = sala.saca('melodia', D.melodias), dura = m.notas.reduce((s, n) => s + n[1], 0) * m.pulso;
      return { c: 'Música', p: '¿Qué melodía es?', son: { notas: m.notas, pulso: m.pulso }, leer: dura + .8, ...opciones(m.nombre, azar(D.melodias.filter(x => x !== m)).slice(0, 3).map(x => x.nombre)) };
    }
    if (tipo === 'cuenta') {
      const n = 9 + Math.floor(Math.random() * 9), otras = azar([-3, -2, -1, 1, 2, 3]).slice(0, 3).map(k => String(n + k)), pts = [];
      for (let i = 0; pts.length < n && i < 4000; i++) { const x = .05 + Math.random() * .9, y = .12 + Math.random() * .76; if (pts.every(q => Math.hypot((q[0] - x) * 2.6, q[1] - y) > .19)) pts.push([Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]); }
      return { c: 'Buena vista', p: '¿Cuántas estrellas hay? ¡Se van a esconder!', p2: '¿Cuántas estrellas había?', fig: { tipo: 'cuenta', pts, solo: true }, leer: 3.6, ...opciones(String(pts.length), otras.map(x => String(Number(x) + pts.length - n))) };
    }
    const [c, p, ok, ...f] = sala.saca('trivia', D.preguntas);
    return { c, p, ...opciones(ok, f) };
  }
  function siguiente() {
    if (sala.conectados().length < MIN) return sala.volver();
    S.resp = new Map(); S.gana = {};
    if (S.ronda < PLAN.length) S.q = hacer(PLAN[S.ronda++]);
    else if (!S.trampas && gente().length < 2) return sala.terminar(); // jugando solo no hay a quién engañar
    else if (!S.trampas) { S.trampas = new Map(); S.q = null; sala.pasar('trampa', SEG.trampa); return sala.avisar(); }
    else if (S.cola.length) { S.q = S.cola.shift(); S.hechas++; }
    else return sala.terminar();
    sala.pasar('leer', S.q.leer || SEG.leer); sala.avisar();
  }
  function solucion() {
    const suma = (j, k) => { j.puntos += k; S.gana[j.n] = (S.gana[j.n] || 0) + k; };
    for (const [n, r] of S.resp) {
      const j = sala.todos().find(x => x.n === n), autor = S.q.autor != null && sala.todos().find(x => x.n === S.q.autor);
      if (r.i === S.q.ok) { if (j) suma(j, Math.round((1000 - 500 * Math.min(1, r.s / SEG.responder)) / 10) * 10); }
      else if (autor) suma(autor, 400);
    }
    sala.pasar('solucion', SEG.solucion); sala.avisar();
  }
  function trampas() { S.cola = azar([...S.trampas.values()]); S.total = S.cola.length; siguiente(); }
  const responden = () => sala.conectados().filter(j => j.n !== S.q.autor);
  const juego = {
    empezar: siguiente,
    mensaje(j, m, manda) {
      if (m.t === 'resp' && sala.fase === 'responder') {
        if (!Number.isInteger(m.i) || m.i < 0 || m.i >= S.q.ops.length || S.resp.has(j.n) || j.n === S.q.autor) return;
        S.resp.set(j.n, { i: m.i, s: ahora() - S.abrio }); sala.avisar();
      } else if (m.t === 'trampa' && sala.fase === 'trampa') {
        const p = limpio(m.p, 90), v = limpio(m.v, 30), f = (Array.isArray(m.f) ? m.f : []).slice(0, 3).map(x => limpio(x, 30)).filter(Boolean);
        if (p.length < 5) return sala.error(j, 'Escribe tu pregunta.');
        if (!v) return sala.error(j, 'Falta la respuesta correcta.');
        if (!f.length) return sala.error(j, 'Escribe al menos una respuesta falsa.');
        if (new Set([v, ...f].map(llano)).size !== f.length + 1) return sala.error(j, 'Hay dos respuestas iguales.');
        S.trampas.set(j.n, { c: 'Pregunta trampa', p, autor: j.n, ...opciones(v, f) }); sala.avisar();
      } else if (m.t === 'seguir' && manda) {
        if (sala.fase === 'solucion') siguiente(); else if (sala.fase === 'trampa') trampas();
      }
    },
    tic() {
      if (sala.fase === 'leer' && sala.vencio()) { S.abrio = ahora(); sala.pasar('responder', SEG.responder); sala.avisar(); }
      else if (sala.fase === 'responder') { const r = responden(); if (sala.vencio() || !r.length || r.every(j => S.resp.has(j.n))) solucion(); }
      else if (sala.fase === 'solucion' && sala.vencio()) siguiente();
      else if (sala.fase === 'trampa' && (sala.vencio() || gente().every(j => S.trampas.has(j.n)))) trampas();
    },
    vista(j) {
      if (sala.fase === 'trampa') return { ronda: 'T', listos: [...S.trampas.keys()], lista: !!j && S.trampas.has(j.n) };
      const q = S.q, v = { ronda: S.ronda + S.hechas, trampa: S.hechas ? [S.hechas, S.total] : null, categoria: q.c, autor: q.autor != null ? q.autor : -1, listos: [...S.resp.keys()], nOps: q.ops.length };
      if (!j) { v.pregunta = sala.fase !== 'leer' && q.p2 || q.p; if (q.fig && (sala.fase === 'leer' || sala.fase === 'solucion' || !q.fig.solo)) v.fig = q.fig; if (q.son) v.son = q.son; if (sala.fase !== 'leer') v.ops = q.ops; }
      if (j && S.resp.has(j.n)) v.mia = S.resp.get(j.n).i;
      if (sala.fase === 'solucion') { v.ok = q.ok; v.textoOk = q.ops[q.ok]; v.gana = S.gana; v.votos = [...S.resp].map(([n, r]) => [n, r.i]); }
      return v;
    }
  };
  juego.robot = (j, t, h) => {
    const m = j.mem; if (sala.fase !== 'responder' || S.q.autor === j.n || S.resp.has(j.n)) return;
    if (m.q !== S.q) { m.q = S.q; m.cuando = t + (1.6 + 2.4 * (1 - h)) + Math.random() * (2.5 + 4.5 * (1 - h)); }
    if (t < m.cuando) return;
    const sabe = Math.random() < (S.q.autor != null ? .3 : .2 + .65 * h), otras = S.q.ops.map((x, i) => i).filter(i => i !== S.q.ok);
    juego.mensaje(j, { t: 'resp', i: sabe ? S.q.ok : azar(otras)[0] });
  };
  return juego;
}
