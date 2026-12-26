// El impostor: pantalla de la TV y celular
JUEGO('impostor', {
  tv: function (T) {
    return {
      titulo: 'El impostor', panel: true, fondo: ['#6b2346', '#5e1d3c'], reloj: ['charla', 'votar'],
      pintar: function (E) {
        var f = E.fase, r = E.res, o, imp = r && T.jug(r.imp).nombre;
        if (f === 'resultado') {
          o = T.panel({
            cat: 'Estaban en: ' + r.lugar.toLowerCase(), preg: r.tipo === 'se fue' ? 'El impostor se fue de la sala' : '¡El impostor era ' + imp + '!',
            inst: { adivino: 'Adivinó dónde estaban y se lleva la ronda', fallo: 'Dijo “' + (r.dijo || '').toLowerCase() + '” y se equivocó', escapo: r.acusado != null ? 'Acusaron a ' + T.jug(r.acusado).nombre + ' y el impostor se escapó' : 'No se pusieron de acuerdo y el impostor se escapó', atrapado: '¡Lo descubrieron!', 'se fue': 'Esta ronda no suma puntos' }[r.tipo]
          });
          (r.votos || []).forEach(function (v) { var d = T.nodo('div', 'caja op' + (v[1] === r.imp ? ' si' : '')); d.appendChild(T.ficha(v[0])); d.appendChild(document.createTextNode(' votó por ')); d.appendChild(T.ficha(v[1])); o.appendChild(d); });
          return;
        }
        o = T.panel({
          cat: f === 'charla' ? 'Parte preguntando ' + T.jug(E.parte).nombre : '',
          preg: f === 'reparto' ? 'Mira tu carta secreta en el celular' : f === 'votar' ? '¿Quién es el impostor?' : 'Pregunten en voz alta, sin delatar el lugar',
          inst: f === 'reparto' ? 'Todos saben dónde están, menos uno. ¡Que nadie vea tu pantalla!' : f === 'votar' ? 'Voten en su celular' : 'El impostor puede adivinar el lugar en cualquier momento'
        });
        o.className = 'lugares'; E.lista.forEach(function (x) { o.appendChild(T.nodo('div', 'caja op', x)); });
      },
      suena: function (a, b) { if (a.fase === b.fase && a.ronda === b.ronda) return; if (b.fase === 'reparto') SON.pregunta(); else if (b.fase === 'charla') SON.gong(); else if (b.fase === 'votar') SON.alarma(); else if (b.res && (b.res.tipo === 'atrapado' || b.res.tipo === 'fallo')) SON.verdad(); else SON.mentira(); }
    };
  },
  control: function (K) {
    var el = K.el, adivina = false;
    function carta(E) { // se ve solo mientras se mantiene apretada
      var b = el('button'); b.id = 'carta'; tapa();
      function tapa() { b.className = ''; b.textContent = 'Mantén apretado para ver tu carta'; }
      b.onpointerdown = function (e) { e.preventDefault(); b.className = 'abierta' + (E.impostor ? ' malo' : ''); b.textContent = E.impostor ? 'Eres el impostor' : E.lugar; b.appendChild(el('small', E.impostor ? 'Averigua dónde están sin que te descubran' : 'Tu rol: ' + E.rol)); };
      b.onpointerup = b.onpointercancel = b.onpointerleave = b.onblur = tapa; return b;
    }
    function lugares(E) {
      var d = el('div', null, 'dos'); E.lista.forEach(function (x, i) { var b = K.boton(x, function () { if (b.dataset.si) return K.di({ t: 'adivina', i: i }); [].forEach.call(d.children, function (q, n) { q.dataset.si = ''; q.textContent = E.lista[n]; q.style.background = ''; }); b.dataset.si = '1'; b.textContent = '¿Seguro? ' + x; b.style.background = '#ffc928'; }, 'chico'); d.appendChild(b); }); return d;
    }
    return {
      clave: function (E) { return [E.miVoto, E.apuro, E.impostor, E.lugar].join('|'); },
      pinta: function () {
        var E = K.E(), f = E.fase, r = E.res, d;
        if (E.juegan.indexOf(E.yo) < 0) return K.pon(K.centro(K.foto(), el('h2', 'Entras en la próxima ronda'), el('p', 'Mientras, mira y escucha.')));
        if (f === 'reparto') { adivina = false; K.vibra([60, 60, 60]); return K.pon(el('h2', 'Tu carta secreta'), el('p', 'Que nadie más la vea.'), carta(E)); }
        if (f === 'resultado') {
          var g = (E.gana || {})[E.yo] || 0; if (g) K.vibra([60, 50, 120]);
          return K.pon(K.centro(K.foto({ triste: !g }), el('h1', g ? '+' + g + ' puntos' : 'Nada esta vez'), el('p', E.yo === r.imp ? 'El lugar era: ' + r.lugar + '.' : 'El impostor era ' + K.nom(r.imp) + '.'), E.manda ? K.boton('Seguir', function () { K.di({ t: 'seguir' }); }) : null));
        }
        if (adivina && !E.impostor) return K.pon(K.centro(K.foto(), el('h2', 'Solo el impostor puede adivinar'), el('p', 'Este botón lo tienen todos, para que nadie sepa quién es.'), K.boton('Volver', function () { adivina = false; K.repinta(); })));
        if (adivina) return K.pon(el('h2', '¿Dónde están?'), el('p', 'Tienes una sola oportunidad. Toca dos veces para confirmar.'), lugares(E), K.boton('Volver', function () { adivina = false; K.repinta(); }, 'poco'));
        var bt = K.boton('Adivinar el lugar', function () { adivina = true; K.repinta(); }); // lo ven todos: así no delata al impostor
        if (f === 'votar') {
          if (E.miVoto >= 0) return K.pon(K.centro(K.foto(), el('h2', 'Votaste por ' + K.nom(E.miVoto)), el('p', 'Esperando a los demás…'), bt));
          d = el('div'); E.juegan.forEach(function (n) { if (n !== E.yo) d.appendChild(K.conCara(n, K.boton(K.nom(n), function () { K.di({ t: 'voto', n: n }); }, 'voto'))); });
          K.vibra(100); return K.pon(el('h2', '¿Quién es el impostor?'), d, bt);
        }
        K.pon(carta(E), bt, K.boton(E.apuro ? 'Esperar para votar' : 'Quiero votar ya', function () { K.di({ t: 'apura' }); }, 'claro', 'Si más de la mitad quiere, se vota'), el('p', 'Pregunta y responde sin decir más de la cuenta.'));
      }
    };
  }
});
