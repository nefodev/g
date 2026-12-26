// Dibujo del luchador, compartido por la TV y los celulares
var COLORES = ['#2f6bff', '#ffc928', '#1fa35b', '#ff7ac0', '#7b3ff2', '#35c9e8'];
var TINTA = '#2a1420';
// x,y = punto de apoyo de los pies; s = tamaño (radio del cuerpo)
var ROBOTS = {}; // colores que en esta sala son robots
function anotaRobots(l) { ROBOTS = {}; l.forEach(function (j) { if (j.robot) ROBOTS[COLORES[j.n]] = 1; }); }
function luchador(c, x, y, s, color, o) {
  o = o || {};
  var mira = o.mira || 0, t = o.t || 0, bote = Math.abs(Math.sin(t * 6)) * (o.anda || 0) * s * .12;
  c.save(); c.translate(x, y - bote); c.lineJoin = c.lineCap = 'round'; c.lineWidth = s * .09; c.strokeStyle = TINTA;
  if (o.giro) { c.translate(0, -s); c.rotate(o.giro); c.translate(0, s); }
  function elip(ex, ey, rx, ry, col, borde) { c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); if (borde) c.stroke(); }
  var rob = ROBOTS[color], piel = rob ? '#cfd8e8' : '#ffd9b0', sombra = rob ? '#94a1bd' : '#f0b583';
  elip(-s * .45, -s * .12, s * .3, s * .2, sombra, 1); elip(s * .45, -s * .12, s * .3, s * .2, sombra, 1);
  var brazo = o.empuja ? -s * .3 : 0;
  elip(-s * .95, -s * .85 + brazo, s * .26, s * .36, piel, 1); elip(s * .95, -s * .85 + brazo, s * .26, s * .36, piel, 1);
  elip(0, -s * .9, s, s * .82, piel, 1);
  c.save(); c.beginPath(); c.ellipse(0, -s * .9, s * .955, s * .775, 0, 0, Math.PI * 2); c.clip();
  c.fillStyle = sombra; c.globalAlpha = .55; c.beginPath(); c.ellipse(s * .85, -s * .55, s * .6, s, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  c.fillStyle = color; c.fillRect(-s * 1.1, -s * .66, s * 2.2, s * .34);
  c.beginPath(); c.moveTo(-s * 1.1, -s * .66); c.lineTo(s * 1.1, -s * .66); c.stroke();
  c.beginPath(); c.moveTo(-s * 1.1, -s * .32); c.lineTo(s * 1.1, -s * .32); c.stroke();
  c.fillRect(-s * .22, -s * .4, s * .44, s * .5); c.restore();
  // cabeza
  var hx = mira * s * .16, hy = -s * 1.72;
  elip(hx, hy, s * .62, s * .55, piel, 1);
  if (rob) { // antena y tornillos en vez de moño
    c.beginPath(); c.moveTo(hx, hy - s * .52); c.lineTo(hx, hy - s * .82); c.stroke(); elip(hx, hy - s * .92, s * .15, s * .15, color, 1);
    elip(hx - s * .63, hy, s * .11, s * .17, color, 1); elip(hx + s * .63, hy, s * .11, s * .17, color, 1);
  } else {
  c.beginPath(); c.ellipse(hx, hy - s * .12, s * .62, s * .45, 0, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(hx, hy - s * .52, hx - s * .6, hy - s * .15); c.fillStyle = TINTA; c.fill(); c.stroke();
  elip(hx, hy - s * .64, s * .2, s * .15, TINTA, 1);
  c.strokeStyle = color; c.lineWidth = s * .1; c.beginPath(); c.moveTo(hx - s * .13, hy - s * .5); c.lineTo(hx + s * .13, hy - s * .5); c.stroke();
  }
  c.strokeStyle = TINTA; c.lineWidth = s * .08;
  var ex = hx + mira * s * .12;
  if (o.triste) {
    [-1, 1].forEach(function (k) { var q = ex + k * s * .22, e = s * .07; c.beginPath(); c.moveTo(q - e, hy - e); c.lineTo(q + e, hy + e); c.moveTo(q + e, hy - e); c.lineTo(q - e, hy + e); c.stroke(); });
    c.beginPath(); c.arc(ex, hy + s * .35, s * .12, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  } else if (rob) { // ojos de pantalla
    [-1, 1].forEach(function (k) { c.fillStyle = TINTA; c.fillRect(ex + k * s * .22 - s * .11, hy - s * .12, s * .22, s * .24); c.fillStyle = '#7fe3ff'; c.fillRect(ex + k * s * .22 - s * .05, hy - s * .06, s * .1, s * .12); });
    c.beginPath(); c.moveTo(ex - s * .16, hy + s * .27); c.lineTo(ex + s * .16, hy + s * .27); c.stroke();
  } else {
    elip(ex - s * .22, hy + s * .02, s * .065, s * .09, TINTA); elip(ex + s * .22, hy + s * .02, s * .065, s * .09, TINTA);
    c.beginPath(); c.moveTo(ex - s * .34, hy - s * .2); c.lineTo(ex - s * .13, hy - s * .13); c.moveTo(ex + s * .34, hy - s * .2); c.lineTo(ex + s * .13, hy - s * .13); c.stroke();
    c.beginPath(); c.arc(ex, hy + s * .17, s * .13, .15, Math.PI - .15); c.stroke();
  }
  c.fillStyle = 'rgba(232,68,46,.4)'; c.beginPath(); c.arc(ex - s * .38, hy + s * .2, s * .1, 0, 7); c.arc(ex + s * .38, hy + s * .2, s * .1, 0, 7); c.fill();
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
  var s = Math.min(w / 2.6, h / 2.75);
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
  o = o || {}; var t = o.t || 0, e = Math.sin(t * 14) * (o.v || 0) * .12;
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round'; c.lineWidth = s * .1; c.strokeStyle = TINTA;
  if (o.turbo > .02) { c.rotate(-.05 * o.turbo); c.translate(0, Math.sin(t * 55) * s * .025 * o.turbo); cohete(c, s, t, o.turbo); }
  c.fillStyle = ROBOTS[color] ? '#cfd8e8' : '#ffd9b0'; c.beginPath(); c.moveTo(-s * (1.35 + e), 0); c.quadraticCurveTo(-s * .8, -s * .42, 0, -s * .4); c.quadraticCurveTo(s * .75, -s * .4, s * .85, -s * 1.05); c.quadraticCurveTo(s * 1.05, -s * 1.5, s * 1.4, -s * 1.2); c.quadraticCurveTo(s * 1.65, -s * .85, s * (1.35 + e), 0); c.closePath(); c.fill(); c.stroke();
  [[1.05, -.12], [1.38, .12]].forEach(function (q) { var ox = s * (q[0] + q[1] * .4), oy = -s * (1.78 + (o.pegado ? -.25 : 0)); c.beginPath(); c.moveTo(s * q[0], -s * 1.25); c.lineTo(ox, oy); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ox, oy, s * .19, 0, 7); c.fill(); c.stroke(); c.fillStyle = TINTA; c.beginPath(); c.arc(ox + s * .05, oy, s * .08, 0, 7); c.fill(); });
  c.lineWidth = s * .08; c.beginPath(); if (o.pegado) c.arc(s * 1.28, -s * .62, s * .14, Math.PI * 1.1, Math.PI * 1.9); else c.arc(s * 1.25, -s * .85, s * .17, .2, Math.PI - .4); c.stroke();
  c.lineWidth = s * .1; c.save(); c.translate(-s * .15, -s * (1.02 + Math.abs(e) * .5)); c.fillStyle = color; c.beginPath(); c.arc(0, 0, s * .86, 0, 7); c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = 'rgba(42,20,32,.2)'; c.beginPath(); c.arc(s * .25, s * .35, s * .95, 0, 7); c.arc(-s * .12, -s * .12, s * .86, 0, 7, true); c.fill('evenodd'); c.restore();
  c.beginPath(); for (var a = 0; a < 11; a += .25) { var r = s * .66 * (1 - a / 12.5); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.strokeStyle = '#fff6e3'; c.lineWidth = s * .11; c.stroke(); c.restore();
  c.restore();
}
function chicle(c, x, y, s) { c.save(); c.translate(x, y); c.fillStyle = '#ff7ac0'; c.strokeStyle = TINTA; c.lineWidth = s * .14; c.beginPath(); for (var i = 0; i <= 24; i++) { var a = i / 24 * Math.PI * 2, r = s * (1 + .2 * Math.sin(a * 5)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r * .75); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-s * .35, -s * .28, s * .22, s * .12, -.5, 0, 7); c.fill(); c.restore(); }
