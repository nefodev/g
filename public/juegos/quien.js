// ¿Quién sería?: pantalla de la TV y celular
JUEGO('quien', {
  tv: function (T) {
    var c = T.c, W, H;
    function parrafo(t, y, z, max) { c.font = z + 'px T,sans-serif'; var l = [], a = ''; t.split(' ').forEach(function (p) { if (a && c.measureText(a + ' ' + p).width > W * .86) { l.push(a); a = p; } else a = a ? a + ' ' + p : p; }); l.push(a); if (l.length > max) return parrafo(t, y, z * .88, max); c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = z * .16; c.strokeStyle = TINTA; c.fillStyle = '#fff6e3'; l.forEach(function (s, i) { c.strokeText(s, W / 2, y + i * z * 1.1); c.fillText(s, W / 2, y + i * z * 1.1); }); }
    function copa(x, y, s) { c.fillStyle = '#ffc928'; c.strokeStyle = TINTA; c.lineWidth = s * .12; c.lineJoin = 'round'; [-1, 1].forEach(function (k) { c.beginPath(); c.arc(x + k * s * .62, y - s * .55, s * .3, 0, 7); c.stroke(); }); c.beginPath(); c.moveTo(x - s * .65, y - s); c.lineTo(x + s * .65, y - s); c.quadraticCurveTo(x + s * .6, y, x + s * .12, y + s * .1); c.lineTo(x + s * .12, y + s * .4); c.lineTo(x + s * .45, y + s * .6); c.lineTo(x - s * .45, y + s * .6); c.lineTo(x - s * .12, y + s * .4); c.lineTo(x - s * .12, y + s * .1); c.quadraticCurveTo(x - s * .6, y, x - s * .65, y - s); c.closePath(); c.fill(); c.stroke(); }
    return {
      titulo: function (E) { return '¿Quién sería?' + (E.fase === 'premios' ? ' · premiación' : ' · ronda ' + E.ronda + ' de ' + E.rondas); }, reloj: ['votar'], fondo: ['#d9822b', '#cf7720'],
      dibuja: function (t) {
        W = T.W(); H = T.H(); var E = T.E(), f = E.fase, d = T.desde(t), l = f === 'premios' ? E.premios.map(function (p) { return p[0]; }) : E.quienes, n = l.length, s = H * .072; T.rayos(W / 2, H * .7, t, this.fondo); T.dohyo(W / 2, H * .84, W * .47, H * .1, H * .05);
        if (f === 'premios') T.nombre('Premios de la noche', W / 2, H * .18, H * .085); else { T.nombre('¿Quién…', W / 2, H * .155, H * .045); parrafo(E.frase + '?', H * .235, H * .075, 2); }
        l.forEach(function (m, i) {
          var x = W / 2 + (i - (n - 1) / 2) * W * Math.min(.17, .9 / n), v = f === 'resultado' ? E.votos.filter(function (q) { return q[1] === m; }) : [], g = f === 'resultado' && d > .9 && E.ganan.indexOf(m) >= 0, y = H * .85 - (g ? Math.abs(Math.sin(t * 5)) * H * .035 : 0), z = s * (g ? 1.15 : 1);
          c.fillStyle = 'rgba(42,20,32,.25)'; c.beginPath(); c.ellipse(x, H * .85, s, s * .28, 0, 0, 7); c.fill(); luchador(c, x, y, z, COLORES[m], { t: t + i, anda: .2, empuja: g || f === 'premios' }); T.nombre(T.jug(m).nombre, x, y - z * 2.75, H * .034);
          v.forEach(function (q, k) { if (d < .15 + k * .16) return; c.fillStyle = COLORES[q[0]]; c.strokeStyle = TINTA; c.lineWidth = H * .005; c.beginPath(); c.arc(x + ((k % 3) - (Math.min(3, v.length) - 1) / 2) * H * .05, H * .545 - Math.floor(k / 3) * H * .05, H * .021, 0, 7); c.fill(); c.stroke(); });
          if (f === 'premios') { copa(x, H * .56, H * .035); E.premios[i][1].slice(-4).forEach(function (p, k, a) { var w = H * .027; c.font = w + 'px N,sans-serif'; w = Math.min(w, w * W * Math.min(.17, .9 / n) * .94 / c.measureText(p).width); T.nombre(p, x, H * (.49 - (a.length - 1 - k) * .042), w); }); }
        });
        if (f === 'resultado' && d > 1) T.nombre(E.ganan.length === 1 ? (E.unanime ? '¡Por unanimidad! ' : '') + T.jug(E.ganan[0]).nombre + ' gana el premio «' + E.premio + '»' : E.ganan.length ? '¡Empate! Nadie se lleva el premio' : 'Cada uno votó distinto: nadie suma', W / 2, H * .42, H * .042);
        return '';
      },
      suena: function (a, b) { if (a.fase === b.fase && a.ronda === b.ronda) return; if (b.fase === 'votar') SON.pregunta(); else if (b.fase === 'premios') SON.gana(); else if (b.ganan.length) SON.verdad(); else SON.mentira(); }
    };
  },
  control: function (K) {
    var el = K.el;
    return {
      clave: function (E) { return [E.miVoto, E.quienes.join('')].join('|'); },
      pinta: function () {
        var E = K.E(), f = E.fase, sig = E.manda ? K.boton('Siguiente', function () { K.di({ t: 'seguir' }); }) : null;
        if (f === 'premios') { var p = E.premios.filter(function (x) { return x[0] === E.yo; })[0]; return K.pon(K.centro(K.foto(), el('h2', p ? 'Tus premios' : 'Esta vez, sin premios'), el('p', p ? p[1].join(' · ') : 'Pasaste desapercibido.'), sig)); }
        if (f === 'resultado') { var g = E.gana[E.yo] || 0, gane = E.ganan.length === 1 && E.ganan[0] === E.yo; if (gane) K.vibra([80, 60, 200]); return K.pon(K.centro(K.foto({ triste: !g && !gane }), el('h1', gane ? '¡Eres tú!' : g ? '+' + g + ' puntos' : 'Otra vez será'), el('p', gane ? 'Ganaste el premio «' + E.premio + '»' + (g ? ' y ' + g + ' puntos.' : '.') : g ? 'Votaste igual que la mayoría.' : 'No votaste con la mayoría.'), sig)); }
        if (E.miVoto != null) return K.pon(K.centro(K.foto(), el('h2', 'Votaste por ' + (E.miVoto === E.yo ? 'ti' : K.nom(E.miVoto))), el('p', 'Esperando a los demás…')));
        K.vibra(50); var d = el('div', null, 'dos'); E.quienes.forEach(function (n) { var b = K.boton(K.nom(n) + (n === E.yo ? ' (yo)' : ''), function () { K.di({ t: 'voto', n: n }); }); K.conCara(n, b); b.style.background = COLORES[n]; if (n === 0 || n === 2 || n > 3) b.style.color = '#fff'; b.style.minHeight = '84px'; b.style.marginTop = 0; d.appendChild(b); });
        K.pon(el('h2', '¿Quién ' + E.frase + '?'), el('p', 'Sumas si votas igual que la mayoría.'), d);
      }
    };
  }
});
