// Completa la frase: pantalla de la TV y celular
JUEGO('frase', {
  tv: function (T) {
    return {
      titulo: function (E) { return 'Completa la frase · ronda ' + E.ronda + ' de ' + E.rondas + (E.doble ? ' · ¡vale doble!' : ''); },
      panel: true, fondo: ['#2456a6', '#1f4c95'], reloj: ['escribir', 'votar'],
      pintar: function (E) {
        var f = E.fase, max = 0, o = T.panel({ preg: E.frase.replace(/_+/, '______'), inst: f === 'escribir' ? 'Escribe en tu celular la respuesta más graciosa' : f === 'votar' ? '¿Cuál es la mejor? Vota en tu celular' : !E.ops.length ? 'Nadie escribió nada…' : '' });
        if (f === 'escribir') return;
        E.ops.slice().sort(function (a, b) { return f === 'resultado' ? b.votos.length - a.votos.length : 0; }).forEach(function (x) {
          var d = T.nodo('div', 'caja op' + (f === 'resultado' ? (x.mejor ? ' si' : x.votos.length ? '' : ' nada') : ''), x.texto);
          if (f === 'resultado') { var q = T.nodo('small', '', 'De ' + T.jug(x.de).nombre + '. ' + (x.votos.length ? 'Votos: ' : 'Sin votos')); x.votos.forEach(function (v) { q.appendChild(T.ficha(v)); }); d.appendChild(q); }
          o.appendChild(d);
        });
      },
      suena: function (a, b) { if (a.fase === b.fase && a.ronda === b.ronda) return; if (b.fase === 'resultado') SON.verdad(); else SON.pregunta(); }
    };
  },
  control: function (K) {
    var el = K.el;
    return {
      clave: function (E) { return [E.mia, E.miVoto].join('|'); },
      pinta: function () {
        var E = K.E(), f = E.fase, h = el('h2', E.frase.replace(/_+/, '______'));
        if (f === 'escribir') {
          if (E.mia) return K.pon(K.centro(K.foto(), el('h2', '“' + E.mia + '”'), el('p', 'Esperando a los demás…')));
          var fo = el('form'), i = K.campo('frase', 'Tu respuesta', 60); [i, K.error(), el('button', 'Enviar')].forEach(function (x) { fo.appendChild(x); });
          fo.onsubmit = function (e) { e.preventDefault(); K.$('error').textContent = ''; K.di({ t: 'frase', texto: i.value }); };
          K.vibra(60); return K.pon(h, el('p', 'Escribe lo más gracioso que se te ocurra. Nadie sabrá que fuiste tú hasta el final.'), fo);
        }
        if (f === 'votar') {
          if (E.miVoto >= 0) return K.pon(K.centro(K.foto(), el('h2', 'Votaste: “' + E.ops[E.miVoto].texto + '”'), el('p', 'Esperando a los demás…')));
          var d = el('div'); E.ops.forEach(function (o) { if (!o.mia) d.appendChild(K.boton(o.texto, function () { K.di({ t: 'voto', i: o.i }); }, 'voto')); });
          K.vibra(60); return K.pon(h, el('p', '¿Cuál es la mejor?'), d);
        }
        var g = (E.gana || {})[E.yo] || 0, m = E.ops.filter(function (o) { return o.de === E.yo; })[0]; if (g) K.vibra([60, 50, 120]);
        K.pon(K.centro(K.foto({ triste: !g }), el('h1', g ? '+' + g + (g === 1 ? ' punto' : ' puntos') : 'Sin votos esta vez'), el('p', m && m.mejor ? '¡La tuya fue la mejor!' : m && m.votos.length ? 'Votaron por ti: ' + m.votos.map(K.nom).join(', ') : ''), E.manda ? K.boton('Seguir', function () { K.di({ t: 'seguir' }); }) : null));
      }
    };
  }
});
