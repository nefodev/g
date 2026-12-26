// Trivia rápida: 4 botones de colores. Mientras antes aciertas, más puntos. Se juega por temas, y al final cada jugador escribe su pregunta trampa.
const { ahora, azar, limpio, llano } = require('./_util.js');
const { DESAFIOS, opciones } = require('./_desafios.js');
const { banderas, melodias } = require('../datos/trivia.js');
const TEMAS = require('../datos/trivia-preguntas.js'), VERDAD = require('../datos/trivia-verdad.js');
const MIN = 2, BASE = 12, SEG = { tema: 40, leer: 3.2, responder: 14, solucion: 6, trampa: 110 };
const PUNTOS = { dorada: 2, racha: 200, desde: 3, engano: 400 }; // la racha suma desde 3 aciertos seguidos
// qué se puede elegir. plan: tipos de pregunta que se van turnando ('tema' = del tema elegido, 'todas' = de cualquiera)
const MENU = [
  { nombre: 'Mezcla de todo', plan: ['todas', 'verdad', 'desafio', 'todas', 'bandera', 'todas', 'desafio', 'melodia', 'todas', 'verdad', 'desafio', 'todas'] },
  { nombre: 'El último elige', turnos: true },
  { nombre: 'Desafíos', plan: ['desafio'] },
  { nombre: 'Verdadero o falso', plan: ['verdad'] },
  ...TEMAS.map(t => ({ nombre: t.nombre, tema: t, plan: { 'Mundo': ['tema', 'tema', 'bandera', 'tema'], 'Arte y música': ['tema', 'tema', 'melodia', 'tema'] }[t.nombre] || ['tema', 'tema', 'tema', 'tema', 'tema', 'desafio'] })),
  { nombre: 'Banderas', plan: ['bandera'] }, { nombre: 'Melodías', plan: ['melodia'], sonido: true }
];

module.exports = { clave: 'trivia', tipo: 'preguntas', nombre: 'Trivia rápida', desc: 'Elige un tema y responde rápido', min: MIN, rondas: BASE, robots: true, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE); // según partida corta, normal o larga
  const BLOQUE = Math.ceil(RONDAS / 3); // en «El último elige», cada cuántas preguntas se cambia de tema
  const S = { ronda: 0, q: null, trampas: null, cola: [], hechas: 0, menu: null, turnos: false, usados: [], elige: -1, racha: {}, comodin: new Set(), fuera: new Map(), doradas: [Math.round(RONDAS * (.4 + Math.random() * .25)), RONDAS] };
  const gente = () => sala.conectados().filter(j => !j.robot);
  const pregunta = t => { const [p, ok, ...f] = sala.saca('trivia ' + t.nombre, t.preguntas); return { c: t.nombre, p, ...opciones(ok, f) }; };
  function hacer(tipo) {
    if (tipo === 'melodia' && !sala.sonido()) tipo = S.menu.tema ? 'tema' : 'todas'; // sin sonido en la TV no se puede escuchar
    if (tipo === 'tema') return pregunta(S.menu.tema);
    if (tipo === 'desafio') return DESAFIOS[sala.saca('desafio', Object.keys(DESAFIOS))]();
    if (tipo === 'verdad') { const [p, v] = sala.saca('verdad', VERDAD); return { c: '¿Verdadero o falso?', p, leer: 3.6, ops: ['Verdadero', 'Falso'], ok: v === 'V' ? 0 : 1 }; }
    if (tipo === 'bandera') { const b = sala.saca('bandera', banderas); return { c: 'Banderas', p: '¿De qué país es esta bandera?', fig: { tipo: 'bandera', d: b.d }, leer: 1.6, ...opciones(b.pais, azar(banderas.filter(x => x !== b)).slice(0, 3).map(x => x.pais)) }; }
    if (tipo === 'melodia') {
      const m = sala.saca('melodia', melodias), dura = m.notas.reduce((s, n) => s + n[1], 0) * m.pulso;
      return { c: 'Música', p: '¿Qué melodía es?', son: { notas: m.notas, pulso: m.pulso }, leer: dura + .8, ...opciones(m.nombre, azar(melodias.filter(x => x !== m)).slice(0, 3).map(x => x.nombre)) };
    }
    return pregunta(sala.saca('trivia tema', TEMAS));
  }
  /* elegir el tema: parte quien manda; en «El último elige», después elige la persona que va perdiendo */
  const puede = i => Number.isInteger(i) && !!MENU[i] && !S.usados.includes(i) && !(S.turnos && MENU[i].turnos);
  const sirve = i => puede(i) && !(MENU[i].sonido && !sala.sonido());
  function pedirTema(j) { S.elige = j.n; sala.pasar('tema', SEG.tema); sala.avisar(); }
  function elegir(i) {
    if (sala.conectados().length < MIN) return sala.volver();
    if (MENU[i].turnos) { S.turnos = true; return pedirTema(sala.todos().find(j => j.n === S.elige)); }
    S.menu = MENU[i]; S.usados.push(i); S.elige = -1; siguiente();
  }
  const alAzar = () => elegir(azar(MENU.map((_, i) => i).filter(i => sirve(i) && !MENU[i].turnos))[0]);
  function siguiente() {
    if (sala.conectados().length < MIN) return sala.volver();
    S.resp = new Map(); S.gana = {}; S.fuera = new Map();
    if (S.turnos && S.ronda && S.ronda < RONDAS && S.ronda % BLOQUE === 0 && S.pedido !== S.ronda) { // toca cambiar de tema
      const l = azar(gente()).sort((a, b) => a.puntos - b.puntos); S.pedido = S.ronda; if (l.length) return pedirTema(l[0]); return alAzar();
    }
    if (S.ronda < RONDAS) { S.q = hacer(S.menu.plan[S.ronda % S.menu.plan.length]); S.q.dorada = S.doradas.includes(++S.ronda); }
    else if (!S.trampas && (gente().length < 2 || sala.corta())) return sala.terminar(); // jugando solo no hay a quién engañar, y la partida corta va al grano
    else if (!S.trampas) { S.trampas = new Map(); S.q = null; sala.pasar('trampa', SEG.trampa); return sala.avisar(); }
    else if (S.cola.length) { S.q = S.cola.shift(); S.hechas++; }
    else return sala.terminar();
    sala.pasar('leer', S.q.leer || SEG.leer); sala.avisar();
  }
  function solucion() {
    const suma = (j, k) => { j.puntos += k; S.gana[j.n] = (S.gana[j.n] || 0) + k; };
    for (const [n, r] of S.resp) {
      const j = sala.todos().find(x => x.n === n), autor = S.q.autor != null && sala.todos().find(x => x.n === S.q.autor);
      if (r.i === S.q.ok) {
        if (!j) continue;
        S.racha[n] = (S.racha[n] || 0) + 1;
        suma(j, Math.round((1000 - 500 * Math.min(1, r.s / SEG.responder)) / 10) * 10 * (S.q.dorada ? PUNTOS.dorada : 1) + (S.racha[n] >= PUNTOS.desde ? PUNTOS.racha : 0));
      } else { S.racha[n] = 0; if (autor) suma(autor, PUNTOS.engano); }
    }
    for (const j of responden()) if (!S.resp.has(j.n)) S.racha[j.n] = 0;
    sala.pasar('solucion', SEG.solucion); sala.avisar();
  }
  function trampas() { S.cola = azar([...S.trampas.values()]); S.total = S.cola.length; siguiente(); }
  const responden = () => sala.conectados().filter(j => j.n !== S.q.autor);
  const juego = {
    empezar() { pedirTema(gente()[0] || sala.conectados()[0]); },
    mensaje(j, m, manda) {
      if (m.t === 'tema' && sala.fase === 'tema' && j.n === S.elige) {
        if (!puede(m.i)) return;
        if (!sirve(m.i)) return sala.error(j, 'Primero activa el sonido en la TV (botón OK).');
        elegir(m.i);
      } else if (m.t === 'comodin' && sala.fase === 'responder') { // 50 y 50: una vez por partida
        if (S.comodin.has(j.n) || S.resp.has(j.n) || S.q.ops.length !== 4 || S.q.autor != null) return;
        S.comodin.add(j.n); S.fuera.set(j.n, azar([0, 1, 2, 3].filter(i => i !== S.q.ok)).slice(0, 2)); sala.avisar();
      } else if (m.t === 'resp' && sala.fase === 'responder') {
        if (!Number.isInteger(m.i) || m.i < 0 || m.i >= S.q.ops.length || S.resp.has(j.n) || j.n === S.q.autor || (S.fuera.get(j.n) || []).includes(m.i)) return;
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
      if (sala.fase === 'tema') { const q = sala.todos().find(x => x.n === S.elige); if (sala.vencio() || !q || (!q.con && Date.now() - q.fuera > 5000)) alAzar(); }
      else if (sala.fase === 'leer' && sala.vencio()) { S.abrio = ahora(); sala.pasar('responder', SEG.responder); sala.avisar(); }
      else if (sala.fase === 'responder') { const r = responden(); if (sala.vencio() || !r.length || r.every(j => S.resp.has(j.n))) solucion(); }
      else if (sala.fase === 'solucion' && sala.vencio()) siguiente();
      else if (sala.fase === 'trampa' && (sala.vencio() || gente().every(j => S.trampas.has(j.n)))) trampas();
    },
    vista(j) {
      if (sala.fase === 'tema') { const v = { ronda: 'e' + S.ronda + (S.turnos ? 't' : ''), parte: !S.ronda, elige: S.elige, turnos: S.turnos, bloque: BLOQUE }; if (!j || j.n === S.elige) v.temas = MENU.map((x, i) => [i, x.nombre]).filter(x => puede(x[0])); return v; }
      if (sala.fase === 'trampa') return { ronda: 'T', listos: [...S.trampas.keys()], lista: !!j && S.trampas.has(j.n) };
      const q = S.q, v = { tema: S.menu.nombre, dorada: !!q.dorada, ronda: S.ronda + S.hechas, trampa: S.hechas ? [S.hechas, S.total] : null, categoria: q.c, autor: q.autor != null ? q.autor : -1, listos: [...S.resp.keys()], nOps: q.ops.length };
      if (!j) { v.pregunta = sala.fase !== 'leer' && q.p2 || q.p; if (q.fig && (sala.fase === 'leer' || sala.fase === 'solucion' || !q.fig.solo)) v.fig = q.fig; if (q.son) v.son = q.son; if (sala.fase !== 'leer') v.ops = q.ops; }
      if (j) { v.comodin = !S.comodin.has(j.n) && q.ops.length === 4 && q.autor == null; v.fuera = S.fuera.get(j.n) || []; }
      if (j && S.resp.has(j.n)) v.mia = S.resp.get(j.n).i;
      if (sala.fase === 'solucion') { v.ok = q.ok; v.textoOk = q.ops[q.ok]; v.gana = S.gana; v.rachas = Object.entries(S.racha).filter(x => x[1] >= PUNTOS.desde).map(x => [Number(x[0]), x[1]]); v.votos = [...S.resp].map(([n, r]) => [n, r.i]); }
      return v;
    }
  };
  juego.robot = (j, t, h) => {
    const m = j.mem; if (sala.fase !== 'responder' || S.q.autor === j.n || S.resp.has(j.n)) return;
    if (m.q !== S.q) { m.q = S.q; m.cuando = t + (1.6 + 2.4 * (1 - h)) + Math.random() * (2.5 + 4.5 * (1 - h)); }
    if (t < m.cuando) return;
    if (S.q.ops.length === 2) return juego.mensaje(j, { t: 'resp', i: Math.random() < .5 + .4 * h ? S.q.ok : 1 - S.q.ok });
    const sabe = Math.random() < (S.q.autor != null ? .3 : .2 + .65 * h), otras = S.q.ops.map((_, i) => i).filter(i => i !== S.q.ok);
    juego.mensaje(j, { t: 'resp', i: sabe ? S.q.ok : azar(otras)[0] });
  };
  return juego;
}
