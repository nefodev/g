// Dos verdades y una mentira: pantalla de la TV y celular
JUEGO('verdades', {
  tv: function (T) {
    return {
      titulo: function (E) { return 'Dos verdades y una mentira' + (E.autor == null ? '' : ' · ' + E.ronda + ' de ' + E.total); }, panel: true, reloj: ['escribir', 'votar'],
      pintar: function (E) {
        var f = E.fase, a = E.autor == null ? '' : T.jug(E.autor).nombre;
        if (f === 'escribir') return T.panel({ preg: 'Escribe dos verdades y una mentira sobre ti', inst: 'Mientras más raras las verdades, mejor. Los demás buscarán la mentira.' });
        var o = T.panel({ cat: a, preg: f === 'votar' ? '¿Cuál es la mentira de ' + a + '?' : 'La mentira era…', inst: f === 'votar' ? 'Voten en su celular. ' + a + ', ¡cara de póker!' : '' });
        E.ops.forEach(function (x) {
          var d = T.nodo('div', 'caja op' + (f === 'resultado' ? (x.falsa ? ' si' : '') : ''), x.texto);
          if (f === 'resultado') { var q = T.nodo('small'); q.appendChild(document.createTextNode(x.falsa ? '¡Mentira! ' : 'Verdad. ')); x.votos.forEach(function (v) { q.appendChild(T.ficha(v)); }); d.appendChild(q); } o.appendChild(d);
        });
      },
      suena: function (a, b) { if (a.fase === b.fase && a.ronda === b.ronda) return; if (b.fase === 'resultado') SON.verdad(); else SON.pregunta(); }
    };
  },
  control: function (K) {
    var el = K.el, idea = Math.floor(Math.random() * 24);
    return {
      clave: function (E) { return [!!E.mias, E.miVoto].join('|'); },
      pinta: function () {
        var E = K.E(), f = E.fase, d;
        if (f === 'escribir') {
          if (E.mias) return K.pon(K.centro(K.foto(), el('h2', '¡Listo!'), el('p', 'Esperando a los demás… Que nadie adivine cuál es la falsa.')));
          var fo = el('form'), l = [K.campo('v1', 'Una verdad', 70), K.campo('v2', 'Otra verdad', 70), K.campo('v3', 'La mentira', 70)], er = K.error(), b = K.boton('Dame una idea', function () { var v = l.filter(function (i) { return !i.value; })[0] || l[2]; v.value = E.ideas[idea++ % E.ideas.length].replace('…', ' '); v.oninput(); v.focus(); }, 'poco'); b.type = 'button'; l[2].style.background = '#ffe3a3';
          l.concat([er, el('button', 'Enviar'), b]).forEach(function (x) { fo.appendChild(x); }); fo.onsubmit = function (e) { e.preventDefault(); er.textContent = ''; K.di({ t: 'verdades', l: l.map(function (i) { return i.value; }) }); }; K.vibra(60); return K.pon(el('h2', 'Dos verdades y una mentira'), el('p', 'Sobre ti. Después se muestran revueltas.'), fo);
        }
        if (f === 'votar') {
          if (E.autor === E.yo) return K.pon(K.centro(K.foto(), el('h2', 'Están leyendo lo tuyo'), el('p', '¡Que no se te note cuál es la mentira!')));
          if (E.miVoto != null) return K.pon(K.centro(K.foto(), el('h2', 'Votaste: “' + E.ops[E.miVoto].texto + '”'), el('p', 'Esperando a los demás…')));
          K.vibra(60); d = el('div'); E.ops.forEach(function (o) { d.appendChild(K.boton(o.texto, function () { K.di({ t: 'voto', i: o.i }); }, 'voto')); }); return K.pon(el('h2', '¿Cuál es la mentira de ' + K.nom(E.autor) + '?'), d);
        }
        var g = E.gana[E.yo] || 0, mio = E.autor === E.yo; if (g) K.vibra([60, 50, 120]);
        K.pon(K.centro(K.foto({ triste: !g }), el('h1', g ? '+' + g + (g === 1 ? ' punto' : ' puntos') : 'Nada esta vez'), el('p', mio ? (g ? 'Engañaste a ' + g + (g === 1 ? ' persona.' : ' personas.') : 'Todos te descubrieron.') : g ? '¡La descubriste!' : 'La mentira era: ' + E.ops.filter(function (o) { return o.falsa; })[0].texto + '.'), E.manda ? K.boton('Seguir', function () { K.di({ t: 'seguir' }); }) : null));
      }
    };
  }
});
