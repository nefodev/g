// Dibujar en el celular y mostrar dibujos en cualquier pantalla. Coordenadas de 0 a 1000.
var TIZAS = ['#2a1420', '#e8442e', '#ff9d2e', '#ffc928', '#1fa35b', '#2f6bff', '#7b3ff2', '#a8622f', '#ffffff'];
function trazo(c, p, x, y, w, color, grosor, hasta) {
  var k = w / 1000, n = hasta == null ? p.length : Math.min(p.length, hasta); if (n < 2) return;
  c.strokeStyle = c.fillStyle = color; c.lineWidth = grosor * k; c.lineJoin = c.lineCap = 'round'; c.beginPath();
  if (n < 4) { c.arc(x + p[0] * k, y + p[1] * k, grosor * k / 2, 0, 7); c.fill(); return; }
  c.moveTo(x + p[0] * k, y + p[1] * k);
  for (var i = 2; i < n - 2; i += 2) c.quadraticCurveTo(x + p[i] * k, y + p[i + 1] * k, x + (p[i] + p[i + 2]) / 2 * k, y + (p[i + 1] + p[i + 3]) / 2 * k);
  c.lineTo(x + p[n - 2] * k, y + p[n - 1] * k); c.stroke();
}
// parte: de 0 a 1, para que el dibujo aparezca como si lo estuvieran haciendo
function pintaDibujo(c, d, x, y, w, parte) {
  var tot = 0, van = 0; d.forEach(function (t) { tot += t[2].length; }); var lim = parte == null ? tot : tot * parte;
  c.save(); c.beginPath(); c.rect(x, y, w, w); c.clip();
  d.some(function (t) { if (van >= lim) return true; trazo(c, t[2], x, y, w, TIZAS[t[0]] || TIZAS[0], t[1], Math.max(2, 2 * Math.round((lim - van) / 2))); van += t[2].length; });
  c.restore();
}
/* Pizarra del celular. o: { fondo: función(c, lado), color fijo, uno: un solo trazo } */
function pizarra(K, o) {
  var el = K.el, caja = el('div'), k = el('canvas'), d = [], act = null, dedo = null, kk = Date.now() % 1e6, col = 0, gr = 8, pend = [], c = k.getContext('2d'), lado = 0;
  caja.id = 'pizarra'; k.setAttribute('aria-label', 'Zona para dibujar con el dedo'); caja.appendChild(k);
  function todo() { if (!lado) return; c.fillStyle = '#fff'; c.fillRect(0, 0, lado, lado); if (o.fondo) o.fondo(c, lado); if (o.uno) d.forEach(function (t) { trazo(c, t[2], 0, 0, lado, o.color, 14); }); else pintaDibujo(c, d, 0, 0, lado); }
  function medir() { var w = k.clientWidth * (window.devicePixelRatio || 1); if (w && w !== lado) { lado = k.width = k.height = Math.round(w); todo(); } }
  function manda() { if (pend.length) { K.di({ t: 'trazo', k: kk, c: col, g: gr, p: pend.splice(0, 300) }); } }
  function punto(e) {
    var q = k.getBoundingClientRect(), x = Math.max(0, Math.min(1000, Math.round((e.clientX - q.left) / q.width * 1000))), y = Math.max(0, Math.min(1000, Math.round((e.clientY - q.top) / q.height * 1000))), p = act[2], n = p.length;
    if (n && Math.abs(p[n - 2] - x) + Math.abs(p[n - 1] - y) < 10) return;
    p.push(x, y); pend.push(x, y);
  }
  k.onpointerdown = function (e) { e.preventDefault(); if (dedo !== null || (o.uno && d.length)) return; dedo = e.pointerId; try { k.setPointerCapture(dedo); } catch (_) {} kk++; act = [col, gr, []]; d.push(act); punto(e); todo(); };
  k.onpointermove = function (e) { if (e.pointerId !== dedo) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(punto); if (!act[2].length) return; todo(); };
  k.onpointerup = k.onpointercancel = function (e) { if (e.pointerId !== dedo) return; dedo = null; while (pend.length) manda(); if (o.alSoltar) o.alSoltar(); };
  var tm = setInterval(function () { if (!document.body.contains(caja)) return clearInterval(tm); medir(); manda(); }, 60);
  function borra() { d.length = 0; pend = []; K.di({ t: 'borra' }); todo(); }
  if (!o.uno) {
    var pal = el('div'), her = el('div'); pal.id = 'paleta'; her.id = 'herramientas';
    var bs = TIZAS.map(function (x, i) { var b = el('button', i === 8 ? 'Goma' : ''); b.type = 'button'; b.style.background = x; b.setAttribute('aria-label', ['Negro', 'Rojo', 'Naranjo', 'Amarillo', 'Verde', 'Azul', 'Morado', 'Café', 'Goma'][i]); b.onclick = function () { col = i; gr = i === 8 ? 60 : grueso ? 22 : 8; marca(); }; pal.appendChild(b); return b; }), grueso = false;
    var g = K.boton('Grueso', function () { grueso = !grueso; gr = col === 8 ? 60 : grueso ? 22 : 8; marca(); }), u = K.boton('Deshacer', function () { if (dedo !== null || !d.length) return; d.pop(); K.di({ t: 'deshace' }); todo(); }), z = K.boton('Borrar', borra);
    [g, u, z].forEach(function (b) { b.className = 'claro'; her.appendChild(b); });
    var marca = function () { bs.forEach(function (b, i) { b.className = i === col ? 'elegido' : ''; }); g.className = grueso ? '' : 'claro'; }; marca();
    caja.appendChild(pal); caja.appendChild(her);
  }
  requestAnimationFrame(medir);
  return { nodo: caja, borra: borra, pon: function (x) { d = x; todo(); } };
}
