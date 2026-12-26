// Dibuja y adivina: pantalla de la TV y celular
JUEGO('pinta', {
  tv: function (T) {
    var c = T.c, W, H, F = null, dib = [], tela = document.createElement('canvas'), turno = -1, k = tela.getContext('2d');
    var NIVEL = { facil: 'Fácil', media: 'Media', dificil: 'Difícil, vale más' };
    function globo(m, x, y, w) { // intentos: el texto va en canvas, nunca como HTML
      var j = T.jug(m[0]), bien = m[2], z = H * .034, tx = bien ? '¡adivinó!' : m[1]; c.font = z + 'px N,sans-serif'; while (c.measureText(j.nombre + ': ' + tx).width > w - H * .05 && tx.length > 3) tx = tx.slice(0, -2) + '…';
      c.fillStyle = bien ? '#ffc928' : '#fff6e3'; c.strokeStyle = TINTA; c.lineWidth = H * .005; c.beginPath(); c.rect(x, y, w, H * .062); c.fill(); c.stroke(); c.fillStyle = COLORES[m[0]]; c.fillRect(x + H * .004, y + H * .003, H * .014, H * .056); c.fillStyle = TINTA; c.textAlign = 'left'; c.fillText(j.nombre + ': ' + tx, x + H * .032, y + H * .043);
    }
    return {
      titulo: function (E) { return 'Dibuja y adivina · turno ' + E.ronda + ' de ' + E.total; }, reloj: ['elige', 'dibujar'], fondo: ['#c2437a', '#b53a70'],
      fase: function (E) { if (E.turno !== turno) { turno = E.turno; dib = []; F = null; T.borraCuadro(); tela.width = 0; } },
      dibuja: function (t) {
        W = T.W(); H = T.H(); var E = T.E(), f = E.fase, q = T.F(), w = Math.round(Math.min(H * .62, W * .46)), x = W * .07, y = H * .125, cx = x + w + (W - x - w) / 2, lw = W * .93 - (x + w) - W * .03, lx = cx - lw / 2; T.rayos(W / 2, H * 1.1, t, this.fondo);
        if (tela.width !== w || (q && q !== F && q.q === E.turno)) { if (q && q !== F && q.q === E.turno) { F = q; dib = dib.slice(0, q.i).concat(q.l); } tela.width = tela.height = w; k.fillStyle = '#fff'; k.fillRect(0, 0, w, w); pintaDibujo(k, dib, 0, 0, w); }
        c.fillStyle = 'rgba(42,20,32,.35)'; c.fillRect(x + H * .012, y + H * .014, w, w); c.drawImage(tela, x, y); c.strokeStyle = TINTA; c.lineWidth = H * .01; c.strokeRect(x, y, w, w);
        var n = E.quien, s = H * .05, tx = f === 'resultado' ? E.palabra : f === 'dibujar' ? E.pista.split('').join(' ').replace(/ {3}/g, '    ') : '';
        c.fillStyle = 'rgba(42,20,32,.25)'; c.beginPath(); c.ellipse(cx, H * .3, s * 1.1, s * .3, 0, 0, 7); c.fill(); luchador(c, cx, H * .3, s, COLORES[n], { t: t, mira: -.9, empuja: f === 'dibujar', anda: f === 'dibujar' ? .4 : 0 }); T.nombre(f === 'elige' ? T.jug(n).nombre + ' elige qué dibujar' : 'Dibuja ' + T.jug(n).nombre, cx, H * .35, H * .038);
        if (tx) { var z = H * .075; c.font = z + 'px T,sans-serif'; z = Math.min(z, z * W * .86 / c.measureText(tx).width); c.font = z + 'px T,sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = z * .18; c.strokeStyle = TINTA; c.fillStyle = f === 'resultado' ? '#ffc928' : '#fff6e3'; c.strokeText(tx, W / 2, H * .845); c.fillText(tx, W / 2, H * .845); }
        if (f === 'dibujar') { T.nombre(NIVEL[E.nivel] + ' · ' + E.pista.replace(/ /g, '').length + ' letras', cx, H * .4, H * .028); E.chat.forEach(function (m, i) { globo(m, lx, H * .425 + i * H * .068, lw); }); if (!E.chat.length) T.nombre('Escriban en su celular qué es', cx, H * .52, H * .034); }
        if (f === 'resultado') { E.gana.forEach(function (g, i) { T.nombre(T.jug(g[0]).nombre + '  +' + g[1], cx, H * (.44 + i * .055), H * .042); }); T.nombre(E.gana.length ? T.jug(n).nombre + ' (dibujo)  +' + E.pago : 'Nadie adivinó', cx, H * (.44 + E.gana.length * .055), H * .042); }
        return '';
      },
      suena: function (a, b) {
        if (a.fase !== b.fase || a.turno !== b.turno) { if (b.fase === 'resultado') return b.gana.length ? SON.verdad() : SON.mentira(); return SON.pregunta(); }
        if (b.fase === 'dibujar') { if (b.chat.length !== a.chat.length && b.listos.length === a.listos.length) SON.paso(); if (b.pista !== a.pista) SON.aparece(); }
      }
    };
  },
  control: function (K) {
    var el = K.el, piz = null, NIVEL = { facil: 'Fácil', media: 'Media', dificil: 'Difícil: vale una vez y media' };
    return {
      fija: true,
      clave: function (E) { return [E.fase, E.turno, E.gane, E.fase === 'resultado' && E.manda].join(); },
      dibujo: function (d) { if (piz && d.length) piz.pon(d); },
      pinta: function () {
        var E = K.E(), f = E.fase, mio = E.quien === E.yo, d, i, fo, er; piz = null;
        if (f === 'elige') {
          if (!mio) return K.pon(K.centro(K.foto(), el('h2', K.nom(E.quien) + ' va a dibujar'), el('p', 'Prepárate para adivinar.')));
          K.vibra([80, 60, 80]); d = K.centro(el('h2', 'Te toca dibujar'), el('p', 'Elige una palabra. Que nadie vea tu celular.')); E.ops.forEach(function (o, i) { d.appendChild(K.boton(o[0], function () { K.di({ t: 'palabra', i: i }); }, null, NIVEL[o[1]])); }); return K.pon(d);
        }
        if (f === 'resultado') { var g = mio ? E.pago : (E.gana.filter(function (x) { return x[0] === E.yo; })[0] || [0, 0])[1]; if (g) K.vibra([60, 50, 120]); return K.pon(K.centro(K.foto({ triste: !g }), el('p', 'Era:'), el('h1', E.palabra), el('p', g ? '+' + g + ' puntos' : mio ? 'Nadie adivinó.' : 'No alcanzaste.'), E.manda ? K.boton('Siguiente', function () { K.di({ t: 'seguir' }); }) : null)); }
        if (mio) { piz = pizarra(K, {}); K.pon(el('h2', E.palabra), piz.nodo, el('p', 'No escribas letras ni números.')); return K.di({ t: 'miDibujo' }); }
        if (E.gane) { K.vibra([60, 50, 120]); return K.pon(K.centro(K.foto(), el('h1', '¡Adivinaste!'), el('p', '+' + E.gane + ' puntos. No cuentes qué era.'))); }
        fo = el('form'); i = K.campo('intento', '¿Qué es?', 30); er = K.error(); [i, er, el('button', 'Probar')].forEach(function (x) { fo.appendChild(x); });
        fo.onsubmit = function (e) { e.preventDefault(); if (!i.value.trim()) return; er.textContent = ''; K.di({ t: 'intento', texto: i.value }); i.value = ''; i.oninput(); i.focus(); };
        K.pon(el('h2', '¿Qué dibuja ' + K.nom(E.quien) + '?'), el('p', 'Mira la TV y prueba todas las veces que quieras.'), fo);
      }
    };
  }
});
