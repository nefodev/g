// Personajes de los jugadores (un animal por color, o un robot), compartidos por la TV y los celulares
var COLORES = ['#2f6bff', '#ffc928', '#1fa35b', '#ff7ac0', '#7b3ff2', '#35c9e8'];
var TINTA = '#2a1420';
// tonos pastel de cada uno: base, sombra y claro. En orden: osito, pollito, ranita, conejo, gatito y shih tzu
var PASTEL = [['#9cc0ff', '#7099ee', '#e6efff'], ['#ffe28f', '#f6bd59', '#fff7dc'], ['#a6e6ad', '#6fc78a', '#ecfbe6'], ['#ffbdd8', '#f48ab5', '#fff0f6'], ['#cfb6ff', '#a583ec', '#f3ecff'], ['#8fe4ee', '#56c3d6', '#ffffff']];
var PELO = ['#fdf1e0', '#e6cdb0', '#ffffff'], CAFE = ['#dfb07a', '#c08a55', '#8f6040']; // shih tzu: crema con manchas café claro y las puntas de las orejas más oscuras (colores elegidos por el dueño)
var ROBOTS = {}; // colores que en esta sala son robots
function anotaRobots(l) { ROBOTS = {}; l.forEach(function (j) { if (j.robot) ROBOTS[COLORES[j.n]] = 1; }); }
// La cabeza y el cuerpo llevan sombra recortada, que es lenta en TV antiguas: se dibujan una vez y se guardan. 1 = tamaño del personaje
var PIEZAS = {}, NPIEZAS = 0;
function pieza(n, rob, parte, s) {
  var z = Math.max(16, Math.ceil(s / 12) * 12), k = [n, rob, parte, z].join(), v = PIEZAS[k]; if (v) return v;
  if (++NPIEZAS > 90) { PIEZAS = {}; NPIEZAS = 1; }
  v = document.createElement('canvas'); v.width = Math.ceil(z * 3.2); v.height = Math.ceil(z * 3.6); var c = v.getContext('2d'), P = !rob && n === 5 ? PELO : PASTEL[n], A = rob ? ['#dfe6f2', '#b3bed4', '#ffffff'] : P;
  c.scale(z, z); c.translate(1.6, 3.35); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = TINTA;
  function f(fn, col, som, lw) { // figura con sombra a la derecha y abajo
    c.beginPath(); fn(); c.fillStyle = col; c.fill();
    if (som) { c.save(); c.clip(); c.beginPath(); c.rect(-4, -6, 8, 8); c.save(); c.translate(-.13, -.13); fn(); c.restore(); c.fillStyle = som; c.fill('evenodd'); c.restore(); }
    if (lw !== 0) { c.beginPath(); fn(); c.lineWidth = lw || .08; c.stroke(); }
  }
  function e(a, b, w, h, g) { g = g || 0; return function () { c.moveTo(a + w * Math.cos(g), b + w * Math.sin(g)); c.ellipse(a, b, w, h, g, 0, 7); }; }
  function par(fn) { fn(-1); fn(1); }
  if (parte === 'cuerpo') {
    if (!rob && n === 4) { c.beginPath(); c.moveTo(.4, -.35); c.bezierCurveTo(1.05, -.2, 1.02, -.95, .78, -1.02); c.lineWidth = .28; c.stroke(); c.lineWidth = .13; c.strokeStyle = P[0]; c.stroke(); c.strokeStyle = TINTA; }
    if (!rob && n === 3) f(e(.56, -.4, .2, .2), '#fff', P[2]);
    if (!rob && n === 5) f(function () { c.moveTo(.35, -.5); c.quadraticCurveTo(.7, -1.25, 1.02, -.95); c.quadraticCurveTo(1.12, -.75, .9, -.7); c.quadraticCurveTo(1, -.5, .75, -.42); c.closePath(); }, CAFE[0], CAFE[1]);
    f(function () { c.moveTo(-.33, -1.05); c.bezierCurveTo(-.78, -.7, -.72, -.1, 0, -.1); c.bezierCurveTo(.72, -.1, .78, -.7, .33, -1.05); c.closePath(); }, A[0], A[1]);
    f(e(0, -.45, .34, .29), rob ? P[0] : P[2], null, 0); if (rob) f(e(0, -.45, .13, .13), P[2], P[1], .05);
    if (!rob && n === 5) {
      c.save(); c.beginPath(); c.moveTo(-.33, -1.05); c.bezierCurveTo(-.78, -.7, -.72, -.1, 0, -.1); c.lineTo(0, -1.05); c.clip(); f(e(-.56, -.42, .26, .24, .4), CAFE[0], null, 0); c.restore();
      var pan = function () { c.moveTo(-.52, -.92); c.quadraticCurveTo(0, -.66, .52, -.92); c.lineTo(.52, -.72); c.quadraticCurveTo(.3, -.6, .17, -.56); c.lineTo(0, -.24); c.lineTo(-.17, -.56); c.quadraticCurveTo(-.3, -.6, -.52, -.72); c.closePath(); };
      f(pan, '#ffc94d', null, 0); c.save(); c.beginPath(); pan(); c.clip(); c.strokeStyle = '#ee5f57'; c.lineWidth = .085; for (var i = -6; i < 7; i++) { c.beginPath(); c.moveTo(i * .17 - .3, -1.1); c.lineTo(i * .17 + .3, -.1); c.stroke(); } c.restore(); c.strokeStyle = TINTA; c.beginPath(); pan(); c.lineWidth = .065; c.stroke();
    }
  } else {
    var hy = -1.62;
    if (rob) { c.lineWidth = .09; c.beginPath(); c.moveTo(0, -2.4); c.lineTo(0, -2.68); c.stroke(); f(e(0, -2.78, .15, .15), P[0], P[1]); par(function (k) { f(e(k * .99, hy, .17, .27), P[0], P[1]); }); }
    else if (n === 0) par(function (k) { f(e(k * .68, -2.28, .31, .31), P[0], P[1]); f(e(k * .68, -2.26, .15, .15), '#ffc9d6', null, 0); });
    else if (n === 1) f(function () { c.moveTo(-.2, -2.42); c.quadraticCurveTo(-.38, -2.85, -.05, -2.72); c.quadraticCurveTo(.05, -3.05, .2, -2.72); c.quadraticCurveTo(.5, -2.8, .2, -2.42); }, P[0], P[1]);
    else if (n === 2) par(function (k) { f(e(k * .5, -2.3, .4, .4), P[0], P[1]); });
    else if (n === 3) par(function (k) { f(e(k * .43, -2.62, .24, .56, k * .16), P[0], P[1]); f(e(k * .43, -2.6, .11, .36, k * .16), '#fff0f6', null, 0); });
    else if (n === 4) par(function (k) { f(function () { c.moveTo(k * .92, -1.95); c.quadraticCurveTo(k * .98, -2.6, k * .8, -2.78); c.quadraticCurveTo(k * .45, -2.65, k * .2, -2.4); c.closePath(); }, P[0], P[1]); f(function () { c.moveTo(k * .8, -2.2); c.lineTo(k * .76, -2.55); c.lineTo(k * .45, -2.4); c.closePath(); }, '#ffc9e4', null, 0); });
    else { // moño del shih tzu, amarrado con una cinta
      f(function () { c.moveTo(-.1, -2.4); c.quadraticCurveTo(-.52, -2.6, -.5, -2.82); c.quadraticCurveTo(-.32, -2.8, -.27, -2.76); c.quadraticCurveTo(-.28, -2.96, -.12, -3.02); c.quadraticCurveTo(-.04, -2.92, .02, -2.88); c.quadraticCurveTo(.12, -3.04, .3, -2.98); c.quadraticCurveTo(.26, -2.82, .28, -2.76); c.quadraticCurveTo(.4, -2.82, .54, -2.76); c.quadraticCurveTo(.44, -2.52, .1, -2.4); c.closePath(); }, P[0], P[1]);
    }
    if (rob) {
      f(function () { c.moveTo(-.6, -2.4); c.lineTo(.6, -2.4); c.quadraticCurveTo(.98, -2.4, .98, -2.02); c.lineTo(.98, -1.22); c.quadraticCurveTo(.98, -.86, .6, -.86); c.lineTo(-.6, -.86); c.quadraticCurveTo(-.98, -.86, -.98, -1.22); c.lineTo(-.98, -2.02); c.quadraticCurveTo(-.98, -2.4, -.6, -2.4); c.closePath(); }, A[0], A[1]);
      f(function () { c.moveTo(-.55, -2.15); c.lineTo(.55, -2.15); c.quadraticCurveTo(.76, -2.15, .76, -1.95); c.lineTo(.76, -1.3); c.quadraticCurveTo(.76, -1.1, .55, -1.1); c.lineTo(-.55, -1.1); c.quadraticCurveTo(-.76, -1.1, -.76, -1.3); c.lineTo(-.76, -1.95); c.quadraticCurveTo(-.76, -2.15, -.55, -2.15); c.closePath(); }, '#4b3a5c', '#3b2a45', .06);
    } else if (n === 5) {
      f(e(0, hy, 1, .84), P[0], P[1]);
      c.save(); c.beginPath(); c.ellipse(0, hy, .96, .8, 0, 0, 7); c.clip(); par(function (k) { f(e(k * .66, -1.93, .48, .6, k * -.35), CAFE[0], null, 0); }); c.restore(); // manchas alrededor de los ojos
      par(function (k) { var oreja = function () { c.moveTo(k * .6, -2.36); c.bezierCurveTo(k * 1.05, -2.5, k * 1.38, -1.9, k * 1.3, -1.32); c.quadraticCurveTo(k * 1.24, -1.0, k * 1.1, -1.06); c.quadraticCurveTo(k * 1.04, -.86, k * .92, -1.02); c.quadraticCurveTo(k * .78, -.96, k * .82, -1.3); c.bezierCurveTo(k * .95, -1.8, k * .85, -2.1, k * .6, -2.36); }; f(oreja, CAFE[0], CAFE[1]); c.save(); c.beginPath(); oreja(); c.clip(); f(e(k * 1.1, -1.02, .42, .55, k * .2), CAFE[2], null, 0); c.restore(); c.beginPath(); oreja(); c.lineWidth = .08; c.stroke(); }); // orejas largas
      par(function (k) { f(function () { c.moveTo(0, -2.44); c.quadraticCurveTo(k * .32, -2.72, k * .36, -2.44); c.quadraticCurveTo(k * .34, -2.2, 0, -2.44); }, '#f0565a', '#c23a48', .06); }); f(e(0, -2.44, .09, .09), '#ff8a86', null, .06);
    } else f(e(0, hy, 1.02, .84), P[0], P[1]);
    if (!rob && n !== 5) { c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(-.55, -2.12, .2, .09, -.6, 0, 7); c.fill(); }
  }
  return (PIEZAS[k] = v);
}
// x,y = punto de apoyo de los pies; s = tamaño. o: t, anda (0 a 1), mira (-1 a 1), empuja (contento), triste, giro, cinto (de sumo)
function luchador(c, x, y, s, color, o) {
  o = o || {}; var n = Math.max(0, COLORES.indexOf(color)), rob = !!ROBOTS[color], P = !rob && n === 5 ? PELO : PASTEL[n], A = rob ? ['#dfe6f2', '#b3bed4'] : P, t = o.t || 0, q = o.anda || 0, fe = o.empuja && !o.triste, tr = o.triste, k, z = s * .83;
  var bote = Math.abs(Math.sin(t * 6)) * q * .12, paso = Math.sin(t * 9) * .17 * q, respira = Math.sin(t * 3) * .025 + (tr ? .07 : 0), X = (o.mira || 0) * .17;
  c.save(); c.translate(x, y); if (o.giro) { c.translate(0, -s); c.rotate(o.giro); c.translate(0, s); } c.scale(z, z); c.translate(0, -bote); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = TINTA;
  function chico(a, b, w, h, g, col) { // pies y manos
    c.beginPath(); c.ellipse(a, b, w, h, g || 0, 0, 7); c.fillStyle = col[1]; c.fill(); c.lineWidth = .08; c.stroke(); c.fillStyle = col[0]; c.beginPath(); c.ellipse(a - .035, b - .03, w * .8, h * .78, g || 0, 0, 7); c.fill();
  }
  function linea(w, col, fn) { c.beginPath(); fn(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  function pon(parte) { c.drawImage(pieza(n, rob, parte, z), -1.6, -3.35, 3.2, 3.6); }
  var pie = !rob && n === 1 ? ['#ffb066', '#ee8b45'] : !rob && n === 5 ? ['#ffffff', '#e6cdb0'] : A;
  chico(-.28 + paso, -.08 - Math.max(0, paso) * .6, .25, .15, 0, pie); chico(.28 - paso, -.08 - Math.max(0, -paso) * .6, .25, .15, 0, pie);
  if (!fe) { chico(-.6, -.6, .17, .31, .5, A); chico(.6, -.6, .17, .31, -.5, A); }
  pon('cuerpo');
  if (o.cinto) { c.save(); c.beginPath(); c.ellipse(0, -.55, .57, .46, 0, 0, 7); c.clip(); c.fillStyle = color; c.fillRect(-.7, -.5, 1.4, .24); c.fillRect(-.14, -.4, .28, .4); linea(.06, TINTA, function () { c.moveTo(-.7, -.5); c.lineTo(.7, -.5); c.moveTo(-.7, -.26); c.lineTo(-.14, -.26); c.lineTo(-.14, 0); c.moveTo(.7, -.26); c.lineTo(.14, -.26); c.lineTo(.14, 0); }); c.restore(); }
  if (fe) { var g = Math.sin(t * 10) * .15; chico(-.78, -.88, .17, .33, -.95 + g, A); chico(.78, -.88, .17, .33, .95 + g, A); }
  c.translate(0, respira); pon('cabeza');
  // cara: se corre un poco hacia donde mira
  var I = rob ? P[0] : TINTA, rana = !rob && n === 2, perro = !rob && n === 5, ey = rana ? -2.3 : -1.68, ex = rana ? .49 : .42;
  for (k = -1; k < 2; k += 2) {
    c.fillStyle = 'rgba(255,110,145,' + (rob ? .6 : .45) + ')'; c.beginPath(); c.ellipse(X + k * .68, -1.4, .15, .095, 0, 0, 7); c.fill();
    var u = X * (rana ? .5 : 1) + k * ex;
    if (tr) linea(.1, I, function () { c.moveTo(u - .13, ey - .11); c.lineTo(u + .13, ey + .11); c.moveTo(u + .13, ey - .11); c.lineTo(u - .13, ey + .11); });
    else if (fe) linea(.11, I, function () { c.moveTo(u - .16, ey + .07); c.quadraticCurveTo(u, ey - .22, u + .16, ey + .07); });
    else { c.fillStyle = I; c.beginPath(); c.ellipse(u, ey, .16, .225, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(u + .05, ey - .09, .07, 0, 7); c.fill(); c.beginPath(); c.arc(u - .05, ey + .1, .035, 0, 7); c.fill(); if (perro) { c.fillStyle = 'rgba(170,98,58,.75)'; c.beginPath(); c.ellipse(u, ey + .1, .1, .075, 0, 0, 7); c.fill(); } }
  }
  var my = -1.4;
  if (!rob && n === 1) { c.beginPath(); c.moveTo(X - .19, my - .06); c.quadraticCurveTo(X, my - .24, X + .19, my - .06); c.quadraticCurveTo(X, my + (fe ? .34 : .16), X - .19, my - .06); c.fillStyle = '#ff9d4d'; c.fill(); c.lineWidth = .065; c.strokeStyle = TINTA; c.stroke(); }
  else {
    if (n === 0 && !rob) { c.fillStyle = P[2]; c.beginPath(); c.ellipse(X, my + .03, .28, .2, 0, 0, 7); c.fill(); }
    if (perro) { my = -1.36; if (!tr) boca(my + .13); [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(X, my - .16); c.bezierCurveTo(X + k * .3, my - .27, X + k * .5, my - .06, X + k * .47, my + .13); c.quadraticCurveTo(X + k * .42, my + .27, X + k * .28, my + .22); c.quadraticCurveTo(X + k * .1, my + .25, X, my + .08); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = .055; c.stroke(); }); my -= .1; } // bigotes
    if (!rob && !rana) { c.beginPath(); c.ellipse(X, my - .07, perro ? .12 : .08, perro ? .085 : .055, 0, 0, 7); c.fillStyle = n === 3 || n === 4 ? '#ff8fb0' : TINTA; c.fill(); if (n === 3 || n === 4) { c.lineWidth = .04; c.strokeStyle = TINTA; c.stroke(); } }
    var ancho = rana ? .34 : .15; if (perro) { if (tr) linea(.07, I, function () { c.moveTo(X - .12, my + .36); c.quadraticCurveTo(X, my + .24, X + .12, my + .36); }); }
    else if (fe) boca(my + (rana || rob ? 0 : .04));
    else if (tr) linea(.075, I, function () { c.moveTo(X - .13, my + .15); c.quadraticCurveTo(X, my, X + .13, my + .15); });
    else if (rana || rob) linea(.07, I, function () { c.moveTo(X - ancho, my); c.quadraticCurveTo(X, my + .2, X + ancho, my); });
    else linea(.065, I, function () { c.moveTo(X - ancho, my + .05); c.quadraticCurveTo(X - ancho / 2, my + .17, X, my + .03); c.quadraticCurveTo(X + ancho / 2, my + .17, X + ancho, my + .05); });
  }
  function boca(m) { c.beginPath(); c.moveTo(X - .18, m); c.quadraticCurveTo(X, m + .05, X + .18, m); c.quadraticCurveTo(X + .13, m + .3, X, m + .3); c.quadraticCurveTo(X - .13, m + .3, X - .18, m); c.fillStyle = '#ff7f9c'; c.fill(); c.lineWidth = .06; c.strokeStyle = TINTA; c.stroke(); }
  c.restore();
}
// íconos de los poderes: arroz (gigante), rayo (rápido) y guante (fuerte)
var COLOR_PODER = { grande: '#fff6e3', rapido: '#ffc928', fuerte: '#e8442e' };
function icono(c, tipo, x, y, s) {
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round'; c.lineWidth = s * .14; c.strokeStyle = TINTA; c.fillStyle = COLOR_PODER[tipo];
  c.beginPath();
  if (tipo === 'grande') {
    c.moveTo(0, -s * .85); c.quadraticCurveTo(s * .3, -s * .85, s * .85, s * .3); c.quadraticCurveTo(s * 1.05, s * .75, s * .55, s * .75);
    c.lineTo(-s * .55, s * .75); c.quadraticCurveTo(-s * 1.05, s * .75, -s * .85, s * .3); c.quadraticCurveTo(-s * .3, -s * .85, 0, -s * .85); c.fill(); c.stroke();
    c.fillStyle = TINTA; c.fillRect(-s * .32, s * .12, s * .64, s * .6);
  } else if (tipo === 'rapido') {
    c.moveTo(s * .25, -s * .95); c.lineTo(-s * .65, s * .12); c.lineTo(-s * .05, s * .12); c.lineTo(-s * .25, s * .95); c.lineTo(s * .65, -s * .18); c.lineTo(s * .05, -s * .18); c.closePath(); c.fill(); c.stroke();
  } else {
    c.ellipse(-s * .5, s * .02, s * .26, s * .34, -.4, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-s * .42, s * .45); c.quadraticCurveTo(-s * .62, -s * .8, s * .12, -s * .82); c.quadraticCurveTo(s * .9, -s * .8, s * .72, 0); c.quadraticCurveTo(s * .62, s * .35, s * .42, s * .45); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff6e3'; c.beginPath(); c.rect(-s * .42, s * .45, s * .84, s * .34); c.fill(); c.stroke();
  }
  c.restore();
}
function retrato(canvas, n, o) {
  var d = window.devicePixelRatio || 1, w = canvas.clientWidth * d, h = canvas.clientHeight * d;
  if (!w || !h) return;
  canvas.width = w; canvas.height = h;
  var s = Math.min(w / 2.4, h / 2.75);
  luchador(canvas.getContext('2d'), w / 2, h - s * .12, s, COLORES[n], o);
}
/* ---- cada juego se registra aquí: { tv: función, control: función } ---- */
var JUEGOS = {};
function JUEGO(clave, partes) { JUEGOS[clave] = partes; }
/* ---- figuras y colores de la trivia ---- */
var TRIVIA = [{ n: 'Estrella', c: '#ff6b4a', t: '#2a1420' }, { n: 'Luna', c: '#2f6bff', t: '#fff' }, { n: 'Corazón', c: '#ffc928', t: '#2a1420' }, { n: 'Gota', c: '#0b7f60', t: '#fff' }];
function forma(c, i, x, y, s, relleno) {
  c.save(); c.translate(x, y); c.beginPath(); c.lineJoin = 'round';
  if (i === 0) for (var k = 0; k < 10; k++) { var r = k % 2 ? s * .45 : s, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  else if (i === 1) { c.arc(0, 0, s * .92, .6, Math.PI * 2 - .6 - .5, false); c.arc(s * .42, -s * .1, s * .72, -.95 - .45, 1.05, true); }
  else if (i === 2) { c.moveTo(0, s * .9); c.bezierCurveTo(-s * 1.5, -s * .1, -s * .75, -s * 1.15, 0, -s * .4); c.bezierCurveTo(s * .75, -s * 1.15, s * 1.5, -s * .1, 0, s * .9); }
  else { c.moveTo(0, -s); c.bezierCurveTo(s * .35, -s * .35, s * .8, 0, s * .72, s * .4); c.arc(0, s * .3, s * .72, .12, Math.PI - .12); c.bezierCurveTo(-s * .8, 0, -s * .35, -s * .35, 0, -s); }
  c.closePath(); c.fillStyle = relleno || '#fff6e3'; c.fill(); c.lineWidth = s * .14; c.strokeStyle = TINTA; c.stroke(); c.restore();
}
function lienzoForma(k, i) { var d = window.devicePixelRatio || 1, w = k.clientWidth * d; if (!w) return; k.width = k.height = w; forma(k.getContext('2d'), i, w / 2, w / 2, w * .4); }
function subeSombrero(color, s) { return color === COLORES[2] && !ROBOTS[color] ? s * .5 : 0; } // la ranita tiene los ojos arriba de la cabeza
function sombrero(c, x, y, s, color) {
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineWidth = s * .09; c.strokeStyle = TINTA; c.fillStyle = '#7a4a24';
  c.beginPath(); c.moveTo(-s * .5, 0); c.quadraticCurveTo(-s * .5, -s * .75, -s * .2, -s * .68); c.quadraticCurveTo(0, -s * .52, s * .2, -s * .68); c.quadraticCurveTo(s * .5, -s * .75, s * .5, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = color; c.fillRect(-s * .5, -s * .2, s, s * .17); c.strokeRect(-s * .5, -s * .2, s, s * .17);
  c.fillStyle = '#7a4a24'; c.beginPath(); c.moveTo(-s * 1.05, -s * .22); c.quadraticCurveTo(-s * .6, s * .12, 0, s * .1); c.quadraticCurveTo(s * .6, s * .12, s * 1.05, -s * .22); c.quadraticCurveTo(s * .7, s * .34, 0, s * .32); c.quadraticCurveTo(-s * .7, s * .34, -s * 1.05, -s * .22); c.closePath(); c.fill(); c.stroke(); c.restore();
}
// cohete del turbo: sale de atrás de la concha. k = cuánto ha salido (0 a 1). Se dibuja antes que el caracol, que lo tapa en parte
function cohete(c, s, t, k) {
  var bx = -s * (.75 + .6 * k), by = -s * 1.02, i;
  for (i = 0; i < 6; i++) { // humo que se queda atrás y se deshace
    var f = (t * 1.7 + i / 6) % 1; c.fillStyle = 'rgba(255,246,227,' + (1 - f) * .6 * k + ')'; c.beginPath(); c.arc(bx - s * (1 + f * 2.5), by + Math.sin(i * 2.4) * s * .2 - f * s * .45, s * (.13 + f * .32), 0, 7); c.fill();
  }
  function llama(largo, ancho, color, borde) { // gota con la punta que tiembla
    var p = bx - s * largo * k * (1 + Math.sin(t * 47) * .1 + Math.sin(t * 31) * .07), m = s * ancho * k, y = by + Math.sin(t * 38) * s * .09;
    c.beginPath(); c.moveTo(bx + s * .1, by - m * .75); c.bezierCurveTo(bx - s * largo * .3, by - m * 1.5, bx - s * largo * .55, by - m * .5, p, y); c.bezierCurveTo(bx - s * largo * .55, by + m * .5, bx - s * largo * .3, by + m * 1.5, bx + s * .1, by + m * .75); c.closePath();
    c.fillStyle = color; c.fill(); if (borde) c.stroke();
  }
  llama(1.75, .42, '#e8442e', 1); llama(1.3, .31, '#ff8a2a'); llama(.9, .21, '#ffc928'); llama(.5, .12, '#fff6e3');
  for (i = 0; i < 4; i++) { var g = (t * 2.6 + i / 4) % 1; c.fillStyle = i % 2 ? '#ffc928' : '#ff8a2a'; c.beginPath(); c.arc(bx - s * (.9 + g * 1.9), by + Math.sin(i * 1.9 + 1) * s * (.2 + g * .5), s * .075 * (1 - g) * k, 0, 7); c.fill(); }
  c.fillStyle = '#8d93a8'; c.beginPath(); c.moveTo(-s * .3, by - s * .3); c.lineTo(bx + s * .22, by - s * .3); c.lineTo(bx, by - s * .42); c.lineTo(bx, by + s * .42); c.lineTo(bx + s * .22, by + s * .3); c.lineTo(-s * .3, by + s * .3); c.closePath(); c.fill(); c.stroke(); // tubo
}
// caracol mirando a la derecha; x,y = panza; o: t, v (velocidad 0-1), pegado, turbo (0 a 1)
function caracol(c, x, y, s, color, o) {
  o = o || {}; var P = PASTEL[Math.max(0, COLORES.indexOf(color))], t = o.t || 0, e = Math.sin(t * 14) * (o.v || 0) * .12;
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round'; c.lineWidth = s * .1; c.strokeStyle = TINTA;
  if (o.turbo > .02) { c.rotate(-.05 * o.turbo); c.translate(0, Math.sin(t * 55) * s * .025 * o.turbo); cohete(c, s, t, o.turbo); }
  c.fillStyle = ROBOTS[color] ? '#dfe6f2' : P[2] === '#ffffff' ? '#effdff' : P[2]; c.beginPath(); c.moveTo(-s * (1.35 + e), 0); c.quadraticCurveTo(-s * .8, -s * .42, 0, -s * .4); c.quadraticCurveTo(s * .75, -s * .4, s * .85, -s * 1.05); c.quadraticCurveTo(s * 1.05, -s * 1.5, s * 1.4, -s * 1.2); c.quadraticCurveTo(s * 1.65, -s * .85, s * (1.35 + e), 0); c.closePath(); c.fill(); c.stroke();
  [[1.05, -.12], [1.38, .12]].forEach(function (q) { var ox = s * (q[0] + q[1] * .4), oy = -s * (1.78 + (o.pegado ? -.25 : 0)); c.beginPath(); c.moveTo(s * q[0], -s * 1.25); c.lineTo(ox, oy); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ox, oy, s * .24, 0, 7); c.fill(); c.stroke(); c.fillStyle = TINTA; c.beginPath(); c.ellipse(ox + s * .05, oy, s * .11, s * .15, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ox + s * .08, oy - s * .06, s * .045, 0, 7); c.fill(); }); c.fillStyle = 'rgba(255,110,145,.5)'; c.beginPath(); c.ellipse(s * .98, -s * .78, s * .13, s * .09, 0, 0, 7); c.fill();
  c.lineWidth = s * .08; c.beginPath(); if (o.pegado) c.arc(s * 1.28, -s * .62, s * .14, Math.PI * 1.1, Math.PI * 1.9); else c.arc(s * 1.25, -s * .85, s * .17, .2, Math.PI - .4); c.stroke();
  c.lineWidth = s * .1; c.save(); c.translate(-s * .15, -s * (1.02 + Math.abs(e) * .5)); c.fillStyle = P[0]; c.beginPath(); c.arc(0, 0, s * .86, 0, 7); c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = P[1]; c.beginPath(); c.rect(-s, -s, s * 2, s * 2); c.arc(-s * .13, -s * .13, s * .86, 0, 7); c.fill('evenodd'); c.restore();
  c.beginPath(); for (var a = 0; a < 11; a += .25) { var r = s * .66 * (1 - a / 12.5); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.strokeStyle = '#fff'; c.lineWidth = s * .12; c.stroke(); c.restore();
  c.restore();
}
function chicle(c, x, y, s) { c.save(); c.translate(x, y); c.fillStyle = '#ff7ac0'; c.strokeStyle = TINTA; c.lineWidth = s * .14; c.beginPath(); for (var i = 0; i <= 24; i++) { var a = i / 24 * Math.PI * 2, r = s * (1 + .2 * Math.sin(a * 5)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r * .75); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-s * .35, -s * .28, s * .22, s * .12, -.5, 0, 7); c.fill(); c.restore(); }
