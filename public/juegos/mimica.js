// Mímica: pantalla de la TV y celular
JUEGO('mimica', {
  tv: function (T) {
    var c = T.c, W, H, tic = 0;
    return {
      titulo: function (E) { return 'Mímica · turno ' + E.ronda + ' de ' + E.total; }, reloj: ['prepara', 'actua'], fondo: ['#1f8a8a', '#1b7d7d'],
      dibuja: function (t) {
        W = T.W(); H = T.H(); var E = T.E(), f = E.fase, n = E.quien, r = T.resta(t), j = T.jug(n).nombre, s = H * .1, x = W * (f === 'resultado' ? .24 : .5), y = H * .8, ult = E.hechas[E.hechas.length - 1]; T.rayos(x, H * .6, t, this.fondo);
        c.fillStyle = 'rgba(255,246,227,.22)'; c.beginPath(); c.moveTo(x - W * .05, 0); c.lineTo(x + W * .05, 0); c.lineTo(x + W * .19, y + H * .02); c.lineTo(x - W * .19, y + H * .02); c.fill(); T.dohyo(x, y, W * .2, H * .06, H * .05);
        var a = f === 'actua'; luchador(c, x + (a ? Math.sin(t * 3.1) * W * .025 : 0), y - (a ? Math.abs(Math.sin(t * 6)) * H * .05 : 0), s, COLORES[n], { t: t * (a ? 2 : 1), mira: a ? Math.sin(t * 2.3) : 0, anda: a ? 1 : 0, empuja: a && Math.sin(t * 1.7) > 0 });
        if (f === 'prepara') { T.nombre('Va a actuar', W / 2, H * .2, H * .05); T.nombre(j, W / 2, H * .31, H * .11); T.nombre('Sin hablar y sin hacer sonidos. Los demás adivinan en voz alta.', W / 2, H * .4, H * .036); }
        if (a) {
          T.nombre(E.tipo, W / 2, H * .215, H * .11); T.nombre('¿Qué está actuando ' + j + '? ¡Grítenlo!', W / 2, H * .3, H * .042); T.nombre(E.va ? E.hechas.filter(function (h) { return h[1] >= 0; }).length + ' adivinadas' : '', W * .14, H * .5, H * .042);
          if (ult) { T.nombre(ult[1] < 0 ? 'Pasó: ' + ult[0] : '«' + ult[0] + '»', W / 2, H * .4, H * .046); if (ult[1] >= 0) T.nombre('¡Bien, ' + T.jug(ult[1]).nombre + '!', W * .86, H * .5, H * .042); }
          if (r < 5.05) { var q = Math.ceil(r); if (q !== tic) { tic = q; SON.tic(); } return q || ''; }
        }
        if (f === 'resultado') {
          var l = E.hechas, z = Math.min(H * .05, H * .55 / Math.max(1, l.length)), bien = l.filter(function (h) { return h[1] >= 0; }).length; T.nombre(bien ? bien + (bien === 1 ? ' adivinada' : ' adivinadas') : 'Ninguna esta vez', W * .68, H * .22, H * .08);
          l.forEach(function (h, i) { T.nombre(h[0] + (h[1] < 0 ? '  (pasó)' : '  +2 ' + T.jug(h[1]).nombre), W * .68, H * .31 + i * z * 1.15, z * .82); }); if (bien) T.nombre(j + '  +' + bien, x, H * .47, H * .05);
        }
        return '';
      },
      suena: function (a, b) { if (a.fase !== b.fase || a.turno !== b.turno) { if (b.fase === 'actua') SON.gong(); else if (b.fase === 'resultado') SON.ronda(); else SON.pregunta(); } else if (b.hechas.length > a.hechas.length) { if (b.hechas[b.hechas.length - 1][1] >= 0) SON.verdad(); else SON.paso(); } }
    };
  },
  control: function (K) {
    var el = K.el;
    return {
      fija: true, clave: function (E) { return [E.fase, E.turno, E.quien === E.yo && E.va, E.fase === 'resultado' && E.manda, E.fase === 'actua' && E.quien === E.yo && E.jugadores.map(function (j) { return j.n + '' + j.aqui; })].join(); },
      pinta: function () {
        var E = K.E(), f = E.fase, mio = E.quien === E.yo, d;
        if (f === 'resultado') return K.pon(K.centro(K.foto(), el('h2', 'Terminó el turno'), el('p', 'Mira la TV.'), E.manda ? K.boton('Siguiente', function () { K.di({ t: 'seguir' }); }) : null));
        if (!mio) return K.pon(K.centro(K.foto(), el('h2', f === 'prepara' ? K.nom(E.quien) + ' va a actuar' : '¡Adivina en voz alta!'), el('p', f === 'prepara' ? 'Prepárate para adivinar.' : K.nom(E.quien) + ' marca en su celular quién acertó.')));
        K.vibra([80, 50, 80]); if (f === 'prepara') return K.pon(K.centro(K.foto(), el('h1', 'Te toca actuar'), el('p', 'Ponte frente a todos. No puedes hablar ni hacer sonidos. Que nadie vea tu celular.'), K.boton('¡Estoy listo!', function () { K.di({ t: 'listo' }); })));
        d = el('div', null, 'dos'); E.jugadores.forEach(function (j) { if (j.n === E.yo || !j.aqui) return; var b = K.boton(j.nombre, function () { K.di({ t: 'adivino', n: j.n }); }); K.conCara(j.n, b); b.style.background = COLORES[j.n]; if (j.n === 0 || j.n === 2 || j.n > 3) b.style.color = '#fff'; b.style.marginTop = 0; b.style.minHeight = '72px'; d.appendChild(b); });
        K.pon(el('p', 'Actúa: ' + E.tipo.toLowerCase()), el('h1', E.palabra), el('p', '¿Quién adivinó? Toca su nombre:'), d, E.pasa ? K.boton('Pasar (te quedan ' + E.pasa + ')', function () { K.di({ t: 'paso' }); }, 'claro') : null);
      }
    };
  }
});
