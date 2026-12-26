// Palanca flotante: aparece donde se pone el dedo. K.di manda { t: 'palanca', x, y } hasta 30 veces por segundo.
function palanca(K, color) {
  var el = K.el, z = el('div'), b = el('div'), p = el('div'), dedo = null, ox = 0, oy = 0, x = 0, y = 0, sucio = false;
  z.id = 'zona'; b.id = 'base'; p.id = 'perilla'; p.style.background = '#fff6e3'; p.style.borderColor = color; p.style.borderWidth = '6px'; p.appendChild(caraWeb(K.E().yo, 76, { sola: 1 })); z.setAttribute('aria-label', 'Palanca: arrastra el dedo'); z.appendChild(b); z.appendChild(p);
  function mueve(e) { var q = z.getBoundingClientRect(), dx = e.clientX - q.left - ox, dy = e.clientY - q.top - oy, l = Math.hypot(dx, dy), R = 80; if (l > R) { dx *= R / l; dy *= R / l; } x = dx / R; y = dy / R; sucio = true; p.style.left = ox + dx + 'px'; p.style.top = oy + dy + 'px'; }
  z.onpointerdown = function (e) { if (dedo !== null) return; e.preventDefault(); dedo = e.pointerId; try { z.setPointerCapture(dedo); } catch (_) {} var q = z.getBoundingClientRect(); ox = e.clientX - q.left; oy = e.clientY - q.top; b.style.left = ox + 'px'; b.style.top = oy + 'px'; mueve(e); };
  z.onpointermove = function (e) { if (e.pointerId === dedo) mueve(e); };
  z.onpointerup = z.onpointercancel = function (e) { if (e.pointerId !== dedo) return; dedo = null; sucio = false; K.di({ t: 'palanca', x: 0, y: 0 }); b.style.left = b.style.top = p.style.left = p.style.top = '50%'; };
  var tm = setInterval(function () { if (!document.body.contains(z)) { if (dedo !== null) K.di({ t: 'palanca', x: 0, y: 0 }); return clearInterval(tm); } if (sucio) { sucio = false; K.di({ t: 'palanca', x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 }); } }, 33);
  return z;
}
