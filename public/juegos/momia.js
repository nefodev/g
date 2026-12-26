// Un, dos, tres, momia es: pantalla de la TV y control del celular
JUEGO('momia', {
  tv: function (T) {
    var c = T.c, W, H, F, suave = {}, vuelta = 0, ojo = '', dijo = 0, tiembla = 0, fon = null;
    function noche() { // desierto de noche con pirámides
      if (fon && fon.width === W && fon.height === H) return c.drawImage(fon, 0, 0);
      fon = document.createElement('canvas'); fon.width = W; fon.height = H; var g = fon.getContext('2d'), i;
      g.fillStyle = '#2b2358'; g.fillRect(0, 0, W, H * .4); g.fillStyle = '#fff6e3'; for (i = 0; i < 60; i++) { var r = (i % 3 + 1) * H * .0012; g.fillRect((Math.sin(i * 71.3) * .5 + .5) * W, (Math.sin(i * 33.7) * .5 + .5) * H * .32, r * 2, r * 2); }
      g.beginPath(); g.arc(W * .13, H * .19, H * .055, 0, 7); g.fill(); g.fillStyle = '#2b2358'; g.beginPath(); g.arc(W * .145, H * .175, H * .047, 0, 7); g.fill();
      [[.33, .2, .22], [.52, .28, .3]].forEach(function (p) { var x = W * p[0], h = H * p[1], w = W * p[2]; g.fillStyle = '#6b4a78'; g.beginPath(); g.moveTo(x, H * .4 - h * .8); g.lineTo(x - w / 2, H * .4); g.lineTo(x + w / 2, H * .4); g.fill(); g.fillStyle = '#533763'; g.beginPath(); g.moveTo(x, H * .4 - h * .8); g.lineTo(x + w * .12, H * .4); g.lineTo(x + w / 2, H * .4); g.fill(); });
      g.fillStyle = '#d9a45c'; g.fillRect(0, H * .4, W, H * .6); g.fillStyle = '#e3b06f'; for (i = 0; i < 9; i += 2) g.fillRect(0, H * (.4 + i * .055), W, H * .055);
      c.drawImage(fon, 0, 0);
    }
    function momia(x, y, s, v, t, mira) { // v: 0 de espaldas, 1 de frente
      c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round'; c.lineWidth = s * .06; c.strokeStyle = TINTA; var an = Math.max(.12, Math.abs(Math.cos(v * Math.PI))), fr = v > .5, i;
      c.fillStyle = 'rgba(42,20,32,.3)'; c.beginPath(); c.ellipse(0, 0, s * .8, s * .2, 0, 0, 7); c.fill(); c.scale(an, 1);
      function venda(px, py, w, h) { c.fillStyle = '#f0e6cf'; c.beginPath(); c.rect(px - w / 2, py, w, h); c.fill(); c.save(); c.clip(); c.lineWidth = s * .03; c.strokeStyle = '#a99a7a'; for (var k = 0; k < h / (s * .16) + 1; k++) { c.beginPath(); c.moveTo(px - w / 2, py + k * s * .16); c.lineTo(px + w / 2, py + k * s * .16 + (k % 2 ? 1 : -1) * s * .06); c.stroke(); } c.restore(); c.lineWidth = s * .06; c.strokeStyle = TINTA; c.beginPath(); c.rect(px - w / 2, py, w, h); c.stroke(); }
      venda(-s * .26, -s * .55, s * .3, s * .5); venda(s * .26, -s * .55, s * .3, s * .5);
      var b = mira ? Math.sin(t * 20) * s * .02 : 0; if (fr) { venda(-s * .66, -s * 1.5 + b, s * .3, s * .36); venda(s * .66, -s * 1.5 - b, s * .3, s * .36); } else { venda(-s * .6, -s * 1.45, s * .24, s * .8); venda(s * .6, -s * 1.45, s * .24, s * .8); }
      venda(0, -s * 1.6, s * .98, s * 1.1);
      c.fillStyle = '#f0e6cf'; c.beginPath(); c.ellipse(0, -s * 2.02, s * .52, s * .52, 0, 0, 7); c.fill(); c.save(); c.clip(); c.strokeStyle = '#a99a7a'; c.lineWidth = s * .03; for (i = -3; i < 5; i++) { c.beginPath(); c.moveTo(-s * .6, -s * 2.02 + i * s * .15); c.lineTo(s * .6, -s * 2.02 + i * s * .15 + (i % 2 ? 1 : -1) * s * .08); c.stroke(); }
      if (fr) { c.fillStyle = TINTA; c.fillRect(-s * .6, -s * 2.18, s * 1.2, s * .3); }
      c.restore(); c.strokeStyle = TINTA; c.lineWidth = s * .06; c.beginPath(); c.ellipse(0, -s * 2.02, s * .52, s * .52, 0, 0, 7); c.stroke();
      if (fr) [-1, 1].forEach(function (k) { c.fillStyle = mira ? '#ffc928' : '#fff6e3'; c.beginPath(); c.arc(k * s * .2, -s * 2.03, s * .11, 0, 7); c.fill(); c.fillStyle = '#e8442e'; c.beginPath(); c.arc(k * s * .2 - s * .04, -s * 2.03, s * .055, 0, 7); c.fill(); });
      else { c.fillStyle = '#f0e6cf'; c.lineWidth = s * .05; c.beginPath(); c.moveTo(s * .1, -s * 1.62); c.quadraticCurveTo(s * .5, -s * 1.4, s * .3 + Math.sin(t * 3) * s * .1, -s * 1.1); c.lineTo(s * .18 + Math.sin(t * 3) * s * .1, -s * 1.12); c.quadraticCurveTo(s * .3, -s * 1.4, 0, -s * 1.58); c.closePath(); c.fill(); c.stroke(); }
      c.restore();
    }
    return {
      titulo: 'Un, dos, tres, momia es',
      fase: function (E) { if (E.fase === 'cuenta') { suave = {}; ojo = ''; vuelta = 0; T.borraCuadro(); } },
      dibuja: function (t, dt) {
        W = T.W(); H = T.H(); F = T.F(); var E = T.E(), f = E.fase; noche(); var x0 = W * .09, x1 = W * .77, y0 = H * .45, y1 = H * .86, n = E.juegan.length, i;
        c.fillStyle = '#fff6e3'; for (i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#fff6e3' : '#e8442e'; c.fillRect(x1 + W * .025, H * .41 + i * H * .048, W * .014, H * .048); }
        if (!F) return '';
        if (F.o !== ojo) { if (F.o === 'vigila' && f === 'pelea') { SON.senala(); tiembla = t; } if (F.o === 'canta') dijo = 0; ojo = F.o; }
        if (f === 'pelea' && F.o === 'canta') { var d = Math.min(3, 1 + Math.floor(F.h * 3)); if (d !== dijo) { dijo = d; SON.canta(d - 1); } }
        vuelta += ((F.o === 'vigila' ? 1 : F.o === 'gira' ? .42 * F.h : 0) - vuelta) * Math.min(1, dt * 16);
        if (F.o === 'vigila' && f === 'pelea') { c.fillStyle = 'rgba(255,201,40,.2)'; c.beginPath(); c.moveTo(W * .885, H * .47); c.lineTo(0, H * .36); c.lineTo(0, H * .95); c.fill(); }
        F.l.forEach(function (p, k) {
          var q = suave[p[0]] || (suave[p[0]] = { x: p[1] }), s = Math.min(H * .052, (y1 - y0) / n * .42), y = n === 1 ? (y0 + y1) / 2 : y0 + H * .05 + (y1 - y0 - H * .05) * k / (n - 1), x, gana = E.gana && E.gana[p[0]]; q.x += (p[1] - q.x) * Math.min(1, dt * 9); x = x0 + q.x * (x1 - x0) + (p[1] >= 1 ? W * .055 : 0);
          c.strokeStyle = 'rgba(42,20,32,.18)'; c.lineWidth = H * .003; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.fillStyle = 'rgba(42,20,32,.25)'; c.beginPath(); c.ellipse(x, y, s * 1.1, s * .35, 0, 0, 7); c.fill();
          luchador(c, x + (p[3] ? Math.sin(t * 50) * s * .08 : 0), y - (p[1] >= 1 ? Math.abs(Math.sin(t * 5 + k)) * s * .5 : 0), s, COLORES[p[0]], { t: t * 1.8 + k, mira: 1, anda: p[2], triste: !!p[3], empuja: p[1] >= 1 || F.o === 'vigila' && !p[3] && f === 'pelea' });
          var et = T.jug(p[0]).nombre + (gana ? ' +' + gana : '');
          if (n > 4) { et += p[3] ? ' ¡Te vi!' : ''; c.font = H * .029 + 'px N,sans-serif'; T.nombre(et, x + (p[1] >= 1 ? -1 : 1) * (s * 1.5 + c.measureText(et).width / 2), y - s * .8, H * .029); return; } // con muchos, el nombre va al lado para no tapar al de arriba
          T.nombre(et, x, y - s * 2.75, H * .027); if (p[3]) T.nombre('¡Te vi!', x + s * 3.3, y - s * 1.2, H * .032);
        });
        momia(W * .89, H * .83, H * .17, vuelta, t, F.o === 'vigila' && f === 'pelea');
        if (f === 'cuenta') return Math.ceil(T.resta(t)) || '';
        if (f === 'finRonda') return E.llegan.length ? '¡Llegó ' + T.jug(E.llegan[0]).nombre + '!' : '¡Ganó la momia!';
        return F.o === 'canta' ? ['Un…', 'Un, dos…', 'Un, dos, tres…'][dijo - 1] || '' : F.o === 'vigila' && t - tiembla < 1.1 ? '¡Momia es!' : '';
      },
      suena: function (a, b) { if (a.fase !== b.fase) { if (b.fase === 'pelea') SON.gong(); else if (b.fase === 'finRonda') SON.ronda(); } else if (b.ronda === a.ronda) { if (b.pilladas > a.pilladas) SON.cae(); if (b.llegan.length > a.llegan.length) SON.poder(); } }
    };
  },
  control: function (K) {
    var el = K.el, va = false, tm = null;
    function corre(v) { if (v === va) return; va = v; K.di({ t: 'corre', v: v ? 1 : 0 }); var b = K.$('corre'); if (b && b.className !== 'pillo') b.className = v ? 'va' : ''; }
    addEventListener('blur', function () { corre(false); }); document.addEventListener('visibilitychange', function () { if (document.hidden) corre(false); });
    return {
      fija: true, suelta: function () { corre(false); },
      siempre: function (E) { var b = K.$('corre'); if (!b || !E.quieto || b.className === 'pillo') return; K.vibra(250); b.className = 'pillo'; b.textContent = '¡Te vio!'; clearTimeout(tm); tm = setTimeout(function () { b.className = va ? 'va' : ''; b.textContent = '¡Corre!'; }, E.quieto); },
      clave: function (E) { var l = E.llegan.indexOf(E.yo); return E.juegan.indexOf(E.yo) < 0 ? 'fuera' + E.ronda : E.fase === 'finRonda' ? 'fin' + E.ronda : l >= 0 ? 'llego' + E.ronda : 'control' + E.ronda; },
      pinta: function () {
        var E = K.E(), l = E.llegan.indexOf(E.yo); va = false;
        if (E.juegan.indexOf(E.yo) < 0) return K.pon(K.centro(K.foto(), el('h2', 'Entras en la próxima ronda')));
        if (E.fase === 'finRonda') { var g = E.gana[E.yo] || 0; return K.pon(K.centro(K.foto({ triste: !g }), el('h1', l >= 0 ? (l + 1) + '° lugar' : '¡No alcanzaste!'), el('p', (g ? '+' + g + (g === 1 ? ' punto. ' : ' puntos. ') : '') + (E.pillo ? 'La momia te vio ' + E.pillo + (E.pillo === 1 ? ' vez.' : ' veces.') : '¡La momia nunca te vio!')))); }
        if (l >= 0) { K.vibra([60, 50, 160]); return K.pon(K.centro(K.foto(), el('h1', '¡Llegaste!'), el('p', 'Mira la TV: ¿quién más alcanza?'))); }
        var b = el('button', '¡Corre!'); b.id = 'corre'; b.onpointerdown = function (e) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} corre(true); }; b.onpointerup = b.onpointercancel = function () { corre(false); };
        K.pon(b, el('p', 'Mantén apretado para correr. Suelta cuando la momia se dé vuelta.'));
      }
    };
  }
});
