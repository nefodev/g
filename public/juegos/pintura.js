// Guerra de pintura: pantalla de la TV y control del celular
JUEGO('pintura', {
  tv: function (T) {
    var c = T.c, W, H, U, cx, cy, F, suave = {}, tela = document.createElement('canvas'), antes = '', nb = 0, globos = [], tic = 0;
    function px(x) { return cx + x * U; } function py(y) { return cy + y * U; }
    function piso(E) { // solo se repinta lo que cambió
      var w = Math.round(3.2 * U), h = Math.round(1.6 * U), a = E.piso[0], k = tela.getContext('2d'), z = w / a, i, p = F.p;
      if (tela.width !== w || tela.height !== h || !antes || (antes !== p && p.indexOf('1') < 0 && p.search(/[1-6]/) < 0)) { tela.width = w; tela.height = h; k.fillStyle = '#fff6e3'; k.fillRect(0, 0, w, h); k.strokeStyle = 'rgba(42,20,32,.07)'; k.lineWidth = 1; for (i = 0; i <= a; i += 2) { k.beginPath(); k.moveTo(i * z, 0); k.lineTo(i * z, h); k.stroke(); k.beginPath(); k.moveTo(0, i * z); k.lineTo(w, i * z); k.stroke(); } antes = ''; }
      if (antes === p) return; for (i = 0; i < p.length; i++) if (p[i] !== '0' && p[i] !== antes[i]) { k.fillStyle = COLORES[p[i] - 1]; k.beginPath(); k.arc((i % a + .5) * z, (Math.floor(i / a) + .5) * z, z * .82, 0, 7); k.fill(); } antes = p;
    }
    return {
      titulo: 'Guerra de pintura',
      fase: function (E) { if (E.fase === 'cuenta') { suave = {}; antes = ''; globos = []; T.borraCuadro(); } },
      dibuja: function (t, dt) {
        W = T.W(); H = T.H(); U = Math.min(W * .45 / 1.6, H * .36 / .8); cx = W / 2; cy = H * .505; F = T.F(); var E = T.E(), f = E.fase, k = 1 - Math.exp(-dt * 20), s = U * .1, r = T.resta(t); T.rayos(cx, cy, t, ['#5a3fa0', '#523894']); if (!F) return f === 'cuenta' ? Math.ceil(r) || '' : '';
        piso(E); c.fillStyle = TINTA; c.fillRect(px(-1.6) - H * .012, py(-.8) - H * .012, 3.2 * U + H * .024, 1.6 * U + H * .024); c.drawImage(tela, px(-1.6), py(-.8));
        F.b.forEach(function (b) { if (b[0] > nb) { nb = b[0]; globos.push({ x: px(b[2]), y: py(b[3]), c: COLORES[b[1]], t: t }); SON.explota(.35); } });
        globos = globos.filter(function (g) { var e = (t - g.t) / .45; if (e >= 1) return false; c.fillStyle = g.c; c.strokeStyle = TINTA; c.lineWidth = H * .004; for (var i = 0; i < 12; i++) { var a = i * .524 + g.t, d = U * .42 * e; c.beginPath(); c.arc(g.x + Math.cos(a) * d, g.y + Math.sin(a) * d - Math.sin(e * Math.PI) * U * .12, U * .045 * (1.2 - e), 0, 7); c.fill(); c.stroke(); } return true; });
        F.l.slice().sort(function (a, b) { return a[2] - b[2]; }).forEach(function (p) {
          var q = suave[p[0]] || (suave[p[0]] = { x: p[1], y: p[2], m: 0, r: 0 }), ax = q.x, ay = q.y, x, y, g = f === 'finRonda' && E.gana[p[0]] === 5; q.x += (p[1] - q.x) * k; q.y += (p[2] - q.y) * k; q.m += (p[3] - q.m) * .2; q.r += (Math.min(1, Math.hypot(q.x - ax, q.y - ay) / Math.max(dt, .001) * 1.4) - q.r) * .2; x = px(q.x); y = py(q.y) + s * .45;
          c.fillStyle = 'rgba(42,20,32,.3)'; c.beginPath(); c.ellipse(x, y, s * 1.1, s * .42, 0, 0, 7); c.fill(); luchador(c, x, y - (g ? Math.abs(Math.sin(t * 6)) * s * .8 : 0), s, COLORES[p[0]], { t: t, mira: q.m, anda: q.r, empuja: g || f === 'pelea', triste: !!p[4] }); T.nombre(T.jug(p[0]).nombre, x, y - s * 2.75, H * .033);
          if (f === 'pelea' && !p[4]) { c.save(); c.translate(x + (q.m >= 0 ? 1 : -1) * s * 1.35, y - s * .5); c.rotate((q.m >= 0 ? -1 : 1) * .5 + Math.sin(t * 16) * q.r * .3); c.lineWidth = s * .1; c.strokeStyle = TINTA; c.fillStyle = '#a8622f'; c.fillRect(-s * .08, -s * 1.1, s * .16, s * .9); c.strokeRect(-s * .08, -s * 1.1, s * .16, s * .9); c.fillStyle = COLORES[p[0]]; c.beginPath(); c.rect(-s * .42, -s * .25, s * .84, s * .38); c.fill(); c.stroke(); c.restore(); }
        });
        if (f === 'finRonda') { // barras con cuánto pintó cada uno
          var l = E.juegan.slice().sort(function (a, b) { return E.area[b] - E.area[a]; }), n = l.length, h = Math.min(H * .085, H * .5 / n), y0 = H * .5 - h * n / 2, e = Math.min(1, T.desde(t) / 1.6), m = Math.max(1, E.area[l[0]]);
          c.fillStyle = 'rgba(42,20,32,.92)'; c.fillRect(W * .2, y0 - H * .03, W * .6, h * n + H * .06); l.forEach(function (j, i) { var y = y0 + i * h, w = W * .3 * E.area[j] / m * e; c.fillStyle = COLORES[j]; c.strokeStyle = '#fff6e3'; c.lineWidth = H * .004; c.fillRect(W * .37, y + h * .18, w, h * .64); c.strokeRect(W * .37, y + h * .18, w, h * .64); c.font = h * .45 + 'px N,sans-serif'; c.fillStyle = '#fff6e3'; c.textAlign = 'right'; c.fillText(T.jug(j).nombre, W * .36, y + h * .66); c.textAlign = 'left'; c.fillText(String(Math.round(E.area[j] * e * 10) / 10).replace('.', ',') + ' %' + (e === 1 && E.gana[j] ? '   +' + E.gana[j] : ''), W * .378 + w, y + h * .66); });
          return '';
        }
        if (f === 'cuenta') return Math.ceil(r) || ''; if (T.desde(t) < .9) return '¡A pintar!'; if (r < 5.05) { var q = Math.ceil(r); if (q !== tic) { tic = q; SON.tic(); } return q || ''; } return '';
      },
      reloj: ['pelea'],
      suena: function (a, b) { if (a.fase === b.fase) return; if (b.fase === 'pelea') SON.gong(); else if (b.fase === 'finRonda') SON.redoble(); }
    };
  },
  control: function (K) {
    var el = K.el;
    return {
      fija: true, clave: function (E) { return E.juegan.indexOf(E.yo) < 0 ? 'fuera' + E.ronda : (E.fase === 'finRonda' ? 'fin' : 'control') + E.ronda; },
      pinta: function () {
        var E = K.E(); if (E.juegan.indexOf(E.yo) < 0) return K.pon(K.centro(K.foto(), el('h2', 'Entras en la próxima ronda')));
        if (E.fase === 'finRonda') { var g = E.gana[E.yo] || 0; if (g === 5) K.vibra([80, 60, 200]); return K.pon(K.centro(K.foto({ triste: !g }), el('h1', String(E.area[E.yo]).replace('.', ',') + ' %'), el('p', (g === 5 ? '¡Pintaste más que nadie! ' : '') + (g ? '+' + g + (g === 1 ? ' punto' : ' puntos') : 'Esta vez no sumas.')))); }
        var d = el('div'), z = palanca(K, COLORES[E.yo]), p = el('div', 'Pinta todo de tu color'), b = el('button', '¡Bomba de pintura!'); d.id = 'pelea'; p.id = 'poder'; b.id = 'emb'; b.style.fontSize = '28px'; z.appendChild(p); d.appendChild(z); d.appendChild(b); K.pon(d);
        b.onpointerdown = function (e) { e.preventDefault(); if (b.disabled || K.E().fase !== 'pelea') return; K.di({ t: 'embiste' }); K.vibra(40); b.disabled = true; setTimeout(function () { b.disabled = false; }, 4000); };
      }
    };
  }
});
