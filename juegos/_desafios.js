// Desafíos de la trivia que se crean al azar, así nunca se repiten. Cada uno devuelve una pregunta:
// { c: título, p, p2?: pregunta cuando aparecen las respuestas, fig?: lo que dibuja la TV, leer?: segundos para mirar, ops, ok }
// fig.solo = la figura se esconde al responder
const { azar } = require('./_util.js');
const { palabras } = require('../datos/trivia.js');
const al = n => Math.floor(Math.random() * n);
const opciones = (ok, otras) => { const l = azar([ok, ...otras]); return { ops: l, ok: l.indexOf(ok) }; };
const cerca = (n, saltos) => azar(saltos).slice(0, 3).map(k => String(n + k));
const COLORES = [['Rojo', '#e8442e', 'roja'], ['Azul', '#2f6bff', 'azul'], ['Amarillo', '#ffc928', 'amarilla'], ['Verde', '#1fa35b', 'verde'], ['Rosado', '#ff7ac0', 'rosada'], ['Morado', '#7b3ff2', 'morada']];
const FORMAS = ['Estrella', 'Luna', 'Corazón', 'Gota'], MASC = 2; // el corazón es el único masculino
const llama = ([f, k]) => FORMAS[f] + ' ' + (f === MASC ? COLORES[k][0].toLowerCase() : COLORES[k][2]);

const DESAFIOS = {
  estrellas() {
    const n = 9 + al(9), pts = [];
    for (let i = 0; pts.length < n && i < 4000; i++) { const x = .05 + Math.random() * .9, y = .12 + Math.random() * .76; if (pts.every(q => Math.hypot((q[0] - x) * 2.6, q[1] - y) > .19)) pts.push([Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]); }
    return { c: 'Buena vista', p: '¿Cuántas estrellas hay? ¡Se van a esconder!', p2: '¿Cuántas estrellas había?', fig: { tipo: 'cuenta', pts, solo: true }, leer: 3.6, ...opciones(String(pts.length), cerca(pts.length, [-3, -2, -1, 1, 2, 3])) };
  },
  tramposo() { // la palabra dice un color y está pintada de otro
    const [dice, tinta, a, b] = azar(COLORES), pinta = Math.random() < .5;
    return { c: 'Color tramposo', p: pinta ? '¿De qué COLOR está pintada la palabra?' : '¿Qué DICE la palabra?', fig: { tipo: 'color', texto: dice[0].toUpperCase(), tinta: tinta[1] }, leer: 1.8, ...opciones((pinta ? tinta : dice)[0], [pinta ? dice : tinta, a, b].map(x => x[0])) };
  },
  memoria() { // ¿cuál no estaba?
    const todas = azar(FORMAS.flatMap((_, f) => COLORES.map((_, k) => [f, k]))), estan = todas.slice(0, 6);
    return { c: 'Memoria', p: 'Memoriza estas figuras…', p2: '¿Cuál NO estaba?', fig: { tipo: 'figuras', l: estan.map(([f, k]) => [f, COLORES[k][1]]), solo: true }, leer: 5, ...opciones(llama(todas[6]), azar(estan).slice(0, 3).map(llama)) };
  },
  testigo() { // ¿de qué color era?
    const col = azar(COLORES), l = azar([0, 1, 2, 3]).map((f, i) => [f, col[i]]), [f, c] = azar(l)[0];
    return { c: 'Testigo', p: 'Mira bien los colores…', p2: `¿De qué color era ${f === MASC ? 'el' : 'la'} ${FORMAS[f].toLowerCase()}?`, fig: { tipo: 'figuras', l: l.map(([x, y]) => [x, y[1]]), solo: true }, leer: 3.2, ...opciones(c[0], l.filter(x => x[0] !== f).map(x => x[1][0])) };
  },
  letras() {
    const [ok, ...otras] = azar(azar(palabras)[0]); let rev = ok; while (rev === ok) rev = azar([...ok]).join('');
    return { c: 'Letras revueltas', p: '¿Qué palabra se esconde aquí?', fig: { tipo: 'texto', t: [...rev].join(' ') }, leer: 2.4, ...opciones(ok, otras.slice(0, 3)) };
  },
  espejo() {
    const [ok, ...otras] = azar(azar(palabras)[0]);
    return { c: 'Espejo', p: '¿Qué dice en el espejo?', fig: { tipo: 'texto', t: ok, espejo: true, solo: true }, leer: 1.7, ...opciones(ok, otras.slice(0, 3)) };
  },
  circulos() {
    const r = .8 + Math.random() * .08, gana = al(4);
    return { c: 'Ojo de águila', p: '¿Cuál círculo es el más grande?', fig: { tipo: 'circulos', r: [0, 1, 2, 3].map(i => i === gana ? r * 1.08 : r * (.94 + Math.random() * .06)) }, leer: 1.6, ops: ['El 1', 'El 2', 'El 3', 'El 4'], ok: gana };
  },
  suma() {
    const n = [5 + al(12), 3 + al(9), 2 + al(9), 1 + al(9)], v = n[0] + n[1] + n[2] - n[3];
    return { c: 'Cálculo relámpago', p: `${n[0]} + ${n[1]} + ${n[2]} − ${n[3]} = ?`, leer: 2, ...opciones(String(v), cerca(v, [-10, -2, -1, 1, 2, 10])) };
  },
  serie() {
    const a = 1 + al(9), d = 2 + al(8), baja = Math.random() < .4, f = i => baja ? a + d * (5 - i) : a + d * i, v = f(4);
    return { c: '¿Qué sigue?', p: [0, 1, 2, 3].map(f).join(', ') + ', …', leer: 2, ...opciones(String(v), cerca(v, [-2, -1, 1, 2, d + 3])) };
  }
};
module.exports = { DESAFIOS, opciones };
