// Dibujo del luchador, compartido por la TV y los celulares
var COLORES = ['#2f6bff', '#ffc928', '#1fa35b', '#ff7ac0', '#7b3ff2', '#35c9e8'];
var TINTA = '#2a1420';
// x,y = punto de apoyo de los pies; s = tamaño (radio del cuerpo)
function luchador(c, x, y, s, color, o) {
  o = o || {};
  var mira = o.mira || 0, t = o.t || 0, bote = Math.abs(Math.sin(t * 6)) * (o.anda || 0) * s * .12;
  c.save(); c.translate(x, y - bote); c.lineJoin = c.lineCap = 'round'; c.lineWidth = s * .09; c.strokeStyle = TINTA;
  if (o.giro) { c.translate(0, -s); c.rotate(o.giro); c.translate(0, s); }
  function elip(ex, ey, rx, ry, col, borde) { c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); if (borde) c.stroke(); }
  var piel = '#ffd9b0', sombra = '#f0b583';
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
  c.beginPath(); c.ellipse(hx, hy - s * .12, s * .62, s * .45, 0, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(hx, hy - s * .52, hx - s * .6, hy - s * .15); c.fillStyle = TINTA; c.fill(); c.stroke();
  elip(hx, hy - s * .64, s * .2, s * .15, TINTA, 1);
  c.strokeStyle = color; c.lineWidth = s * .1; c.beginPath(); c.moveTo(hx - s * .13, hy - s * .5); c.lineTo(hx + s * .13, hy - s * .5); c.stroke();
  c.strokeStyle = TINTA; c.lineWidth = s * .08;
  var ex = hx + mira * s * .12;
  if (o.triste) {
    [-1, 1].forEach(function (k) { var q = ex + k * s * .22, e = s * .07; c.beginPath(); c.moveTo(q - e, hy - e); c.lineTo(q + e, hy + e); c.moveTo(q + e, hy - e); c.lineTo(q - e, hy + e); c.stroke(); });
    c.beginPath(); c.arc(ex, hy + s * .35, s * .12, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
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
