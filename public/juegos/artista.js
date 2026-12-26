// Artista falsificador: pantalla de la TV y celular
JUEGO('artista', {
  tv: function (T) {
    var c = T.c, W, H;
    function taller() {
      c.fillStyle = '#2f7f86'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a747b'; for (var i = 0; i < 10; i += 2) c.fillRect(i * W / 10, 0, W / 10, H * .8);
      c.fillStyle = '#a8622f'; c.fillRect(0, H * .8, W, H * .2); c.fillStyle = '#95552a'; for (i = 0; i < 9; i++) c.fillRect(0, H * (.8 + i * .045), W, H * .004);
      if (T.E().orden.length < 5) [['#ffc928', .06, .22], ['#e8442e', .92, .28]].forEach(function (q) { var x = q[1] * W, y = q[2] * H, s = H * .075; c.fillStyle = '#fff6e3'; c.strokeStyle = TINTA; c.lineWidth = H * .006; c.beginPath(); c.rect(x - s, y - s, s * 2, s * 2); c.fill(); c.stroke(); c.fillStyle = q[0]; c.beginPath(); c.arc(x, y, s * .55, 0, 7); c.fill(); c.stroke(); });
    }
    return {
      titulo: 'Artista falsificador', reloj: ['turno', 'votar', 'ultima'],
      fase: function () { T.borraCuadro(); },
      dibuja: function (t) {
        W = T.W(); H = T.H(); var E = T.E(), F = T.F(), f = E.fase, r = E.res, w = H * .6, x = W / 2 - w / 2, y = H * .2; taller();
        c.lineCap = 'round'; [[TINTA, .034], ['#c98f5a', .022]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = H * q[1]; c.beginPath(); c.moveTo(W / 2 - w * .3, H * .16); c.lineTo(W / 2 - w * .5, H * .93); c.moveTo(W / 2 + w * .3, H * .16); c.lineTo(W / 2 + w * .5, H * .93); c.stroke(); });
        c.fillStyle = '#fff'; c.strokeStyle = TINTA; c.lineWidth = H * .01; c.beginPath(); c.rect(x, y, w, w); c.fill(); c.save(); c.clip();
        E.dib.forEach(function (s) { trazo(c, s[1], x, y, w, COLORES[s[0]], 14); });
        if (f === 'turno' && F && F.n === E.quien && F.p) trazo(c, F.p, x, y, w, COLORES[F.n], 14);
        c.restore(); c.beginPath(); c.rect(x, y, w, w); c.stroke();
        c.fillStyle = '#2a1420'; var tx = r ? r.palabra : 'Tema: ' + E.tema; c.font = H * .045 + 'px T,sans-serif'; var a = c.measureText(tx).width + H * .06; c.beginPath(); c.rect(W / 2 - a / 2, H * .13, a, H * .066); c.fill(); c.fillStyle = r ? '#ffc928' : '#fff6e3'; c.textAlign = 'center'; c.fillText(tx, W / 2, H * .178);
        E.orden.forEach(function (n, i) { // los artistas a los lados del atril
          var izq = i < Math.ceil(E.orden.length / 2), k = izq ? i : i - Math.ceil(E.orden.length / 2), tot = izq ? Math.ceil(E.orden.length / 2) : Math.floor(E.orden.length / 2), s = H * .062, ax = W * (izq ? .14 : .86) + (tot > 2 ? (k % 2 ? 1 : -1) * W * .035 : 0), ay = H * (.86 - (tot - 1 - k) * (tot > 2 ? .2 : .26)), toca = E.quien === n, malo = r && r.falso === n;
          c.fillStyle = 'rgba(42,20,32,.25)'; c.beginPath(); c.ellipse(ax, ay, s * 1.1, s * .3, 0, 0, 7); c.fill();
          luchador(c, ax, ay - (toca ? Math.abs(Math.sin(t * 5)) * H * .018 : 0), s * (toca ? 1.15 : 1), COLORES[n], { t: t, mira: izq ? .8 : -.8, triste: malo && r.tipo === 'fallo', empuja: toca });
          if (malo) sombrero(c, ax + (izq ? 1 : -1) * s * .13, ay - s * 2.1 - subeSombrero(COLORES[n], s), s * .85, '#e8442e');
          T.nombre(T.jug(n).nombre, ax, ay - s * (toca ? 3.2 : 2.8) - (malo ? s * .5 : 0), H * .034);
        });
        var m = f === 'reparto' ? 'Mira tu celular: hay un falsificador' : f === 'turno' ? 'Dibuja ' + T.jug(E.quien).nombre + ' · trazo ' + (E.turno + 1) + ' de ' + E.total : f === 'votar' ? 'Conversen y voten: ¿quién está fingiendo?' : f === 'ultima' ? '¡Descubierto! ' + T.jug(E.falso).nombre + ' intenta adivinar la palabra…' : { escapo: '¡' + T.jug(r.falso).nombre + ' los engañó a todos!', adivino: T.jug(r.falso).nombre + ' cayó, pero adivinó la palabra', fallo: '¡Descubrieron a ' + T.jug(r.falso).nombre + '!' }[r.tipo];
        T.nombre(m, W / 2, H * .865, H * .046); return '';
      },
      suena: function (a, b) { if (a.fase === b.fase && a.turno === b.turno && a.ronda === b.ronda) return; if (b.fase === 'turno') SON.listo(); else if (b.fase === 'reparto') SON.pregunta(); else if (b.fase === 'votar') SON.gong(); else if (b.fase === 'ultima') SON.redoble(); else if (b.res.tipo === 'fallo') SON.verdad(); else SON.mentira(); }
    };
  },
  control: function (K) {
    var el = K.el;
    return {
      clave: function (E) { return [E.miVoto, E.quien === E.yo ? E.turno : 'mira' + (E.fase === 'turno' ? E.quien : ''), E.soyFalso, E.palabra].join('|'); },
      pinta: function () {
        var E = K.E(), f = E.fase, r = E.res, d, dentro = E.orden.indexOf(E.yo) >= 0;
        if (!dentro) return K.pon(K.centro(K.foto(), el('h2', 'Entras en la próxima ronda')));
        var sec = E.soyFalso ? 'Tú eres el falsificador' : E.palabra;
        if (f === 'reparto') { K.vibra([60, 60, 60]); return K.pon(K.centro(K.foto(), el('p', 'Tema: ' + E.tema), el('h1', sec), el('p', E.soyFalso ? 'No sabes la palabra. Haz un trazo que parezca convincente y que no te descubran.' : 'Un trazo por turno. Que se note que la sabes, pero sin regalarle la palabra al falsificador.'))); }
        if (f === 'turno') {
          if (E.quien !== E.yo) return K.pon(K.centro(K.foto(), el('h2', 'Dibuja ' + K.nom(E.quien)), el('p', 'Tema: ' + E.tema + '. ' + (E.soyFalso ? 'Eres el falsificador: observa bien.' : 'Tu palabra: ' + E.palabra + '.'))));
          K.vibra([80, 60, 80]); var ok = K.boton('¡Listo!', function () { K.di({ t: 'listo' }); }), otra = K.boton('Repetir', function () { piz.borra(); ok.disabled = otra.disabled = true; }, 'claro'), dos = el('div', null, 'dos');
          ok.disabled = otra.disabled = true; ok.style.marginTop = otra.style.marginTop = 0; dos.appendChild(otra); dos.appendChild(ok);
          var piz = pizarra(K, { uno: true, color: COLORES[E.yo], fondo: function (c, l) { E.dib.forEach(function (s) { trazo(c, s[1], 0, 0, l, COLORES[s[0]], 14); }); }, alSoltar: function () { ok.disabled = otra.disabled = false; } });
          return K.pon(el('h2', E.soyFalso ? 'Disimula: haz un trazo' : 'Haz un trazo de: ' + E.palabra), piz.nodo, dos, K.error());
        }
        if (f === 'votar') {
          if (E.miVoto >= 0) return K.pon(K.centro(K.foto(), el('h2', 'Votaste por ' + K.nom(E.miVoto)), el('p', 'Esperando a los demás…')));
          d = el('div'); E.orden.forEach(function (n) { if (n !== E.yo) d.appendChild(K.conCara(n, K.boton(K.nom(n), function () { K.di({ t: 'voto', n: n }); }, 'voto'))); });
          K.vibra(100); return K.pon(el('h2', '¿Quién es el falsificador?'), el('p', E.soyFalso ? 'Disimula y vota por otra persona.' : 'La palabra era: ' + E.palabra + '.'), d);
        }
        if (f === 'ultima') {
          if (!E.soyFalso) return K.pon(K.centro(K.foto(), el('h2', '¡Era ' + K.nom(E.falso) + '!'), el('p', 'Tiene una oportunidad para adivinar la palabra.')));
          d = el('div', null, 'dos'); E.opciones.forEach(function (x, i) { d.appendChild(K.boton(x, function () { K.di({ t: 'adivina', i: i }); }, 'chico')); });
          K.vibra(300); return K.pon(el('h2', '¡Te descubrieron!'), el('p', 'Última oportunidad: ¿qué estaban dibujando?'), d);
        }
        var g = (E.gana || {})[E.yo] || 0; if (g) K.vibra([60, 50, 120]);
        K.pon(K.centro(K.foto({ triste: !g }), el('h1', g ? '+' + g + (g === 1 ? ' punto' : ' puntos') : 'Nada esta vez'), el('p', E.yo === r.falso ? 'La palabra era: ' + r.palabra + '.' : 'El falsificador era ' + K.nom(r.falso) + '.'), E.manda ? K.boton('Seguir', function () { K.di({ t: 'seguir' }); }) : null));
      }
    };
  }
});
