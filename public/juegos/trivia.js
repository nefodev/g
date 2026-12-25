// Trivia rápida: pantalla de la TV y botones del celular
JUEGO('trivia', {
  tv: function (T) {
    function figura(E) {
      var k = T.$('fig'), w = k.width = k.clientWidth, h = k.height = k.clientHeight, c = k.getContext('2d'), f = E.fig, i;
      if (!w) return;
      if (E.son) { // una nota musical
        c.fillStyle = '#fff6e3'; c.strokeStyle = TINTA; c.lineWidth = h * .03; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(w * .38, h * .2); c.lineTo(w * .68, h * .1); c.lineTo(w * .68, h * .26); c.lineTo(w * .38, h * .36); c.closePath(); c.fill(); c.stroke();
        [[.38, .3, .78], [.68, .18, .68]].forEach(function (q) { c.beginPath(); c.rect(w * q[0] - w * .02, h * q[1], w * .04, h * (q[2] - q[1])); c.fill(); c.stroke(); c.beginPath(); c.ellipse(w * q[0] - w * .05, h * q[2], w * .08, h * .1, -.3, 0, 7); c.fill(); c.stroke(); });
        return;
      }
      if (f.tipo === 'cuenta') { c.fillStyle = '#0a4456'; c.fillRect(0, 0, w, h); f.pts.forEach(function (p, n) { forma(c, 0, p[0] * w, p[1] * h, h * .065, ['#ffc928', '#fff6e3', '#ff7ac0'][n % 3]); }); return; }
      if (f.tipo === 'color' || f.tipo === 'texto') {
        var tx = f.texto || f.t, z = h * .62; c.font = z + 'px T,sans-serif'; z = Math.min(z, z * w * .9 / c.measureText(tx).width); c.font = z + 'px T,sans-serif';
        c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = z * .16; c.strokeStyle = TINTA; c.fillStyle = f.tinta || '#fff6e3'; c.translate(w / 2, h / 2 + z * .35); if (f.espejo) c.scale(-1, 1); c.strokeText(tx, 0, 0); c.fillText(tx, 0, 0); return;
      }
      if (f.tipo === 'figuras') { f.l.forEach(function (q, n) { forma(c, q[0], w * (n + .5 + (6 - f.l.length) / 2) / 6, h / 2, Math.min(h * .4, w * .065), q[1]); }); return; }
      if (f.tipo === 'circulos') { f.r.forEach(function (q, n) { var x = w * (.17 + n * .22), z = h * .5 * q; c.fillStyle = TRIVIA[n].c; c.strokeStyle = TINTA; c.lineWidth = h * .025; c.beginPath(); c.arc(x, h / 2, z - h * .02, 0, 7); c.fill(); c.stroke(); c.fillStyle = TRIVIA[n].t; c.font = h * .3 + 'px T,sans-serif'; c.textAlign = 'center'; c.fillText(n + 1, x, h * .6); }); return; }
      function astro(x, y, r, col) { c.fillStyle = col; c.beginPath(); for (var k = 0; k < 10; k++) { var q = k % 2 ? r * .39 : r, g = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(x + Math.cos(g) * q, y + Math.sin(g) * q); } c.fill(); }
      var d = f.d, l = d.v || d.h, p = d.p || l.map(function () { return 1; }), tot = p.reduce(function (a, b) { return a + b; }), a = 0;
      for (i = 0; i < l.length; i++) { c.fillStyle = l[i]; if (d.v) c.fillRect(Math.floor(a / tot * w), 0, Math.ceil(p[i] / tot * w) + 1, h); else c.fillRect(0, Math.floor(a / tot * h), w, Math.ceil(p[i] / tot * h) + 1); a += p[i]; }
      if (d.disco) { c.fillStyle = d.disco; c.beginPath(); c.arc(w * (d.dx || .5), h / 2, h * (d.dr || .3), 0, 7); c.fill(); }
      if (d.cruz) { c.fillStyle = d.cruz; c.fillRect(w * .3, 0, h * .2, h); c.fillRect(0, h * .4, w, h * .2); }
      if (d.cruz2) { c.fillStyle = d.cruz2; c.fillRect(w * .3 + h * .05, 0, h * .1, h); c.fillRect(0, h * .45, w, h * .1); }
      if (d.tri) { c.fillStyle = d.tri; c.beginPath(); c.moveTo(0, 0); c.lineTo(h * (d.tx || .8), h / 2); c.lineTo(0, h); c.fill(); if (d.triAstro) astro(h * .27, h / 2, h * .16, d.triAstro); }
      if (d.astro) astro(w / 2, h / 2, h * (d.ar || .17), d.astro);
      if (d.mas) { c.fillStyle = d.mas; c.fillRect(w / 2 - h * .1, h * .2, h * .2, h * .6); c.fillRect(w / 2 - h * .3, h * .4, h * .6, h * .2); }
      if (d.canton) { c.fillStyle = d.canton; c.fillRect(0, 0, h / 2, h / 2); }
      if (d.estrella) astro(h / 4, h / 4, h * .145, d.estrella);
      c.strokeStyle = TINTA; c.lineWidth = h * .025; c.strokeRect(0, 0, w, h);
    }
    return {
      panel: true, fondo: ['#0f6e84', '#0c6276'], reloj: ['tema', 'responder', 'trampa'],
      titulo: function (E) { return 'Trivia' + (E.fase === 'trampa' || E.fase === 'tema' ? '' : E.trampa ? ' · pregunta trampa ' + E.trampa[0] + ' de ' + E.trampa[1] : ' · ' + E.tema + ' · ' + E.ronda + ' de ' + E.rondas); },
      pintar: function (E) {
        if (E.fase === 'trampa') return void T.panel({ cat: 'Preguntas trampa', preg: 'Ahora las preguntas las hacen ustedes', inst: 'Escribe en tu celular una pregunta y respuestas falsas que parezcan verdaderas. Ganas 400 puntos por cada persona que caiga.' });
        if (E.fase === 'tema') {
          var q = T.panel({ cat: E.turnos && !E.parte ? '¡El último elige!' : '', preg: T.jug(E.elige).nombre + ' elige el tema', inst: E.turnos ? 'Vale por las próximas ' + E.bloque + ' preguntas' : 'Lo elige en su celular' }); q.className = 'lugares';
          E.temas.forEach(function (x) { q.appendChild(T.nodo('div', 'caja op' + (x[0] < 4 ? ' si' : ''), x[1])); }); return;
        }
        var f = E.fase, o = T.panel({ cat: (E.dorada ? '¡Pregunta dorada, vale doble! · ' : '') + E.categoria, preg: E.pregunta, fig: E.son ? 'nota' : !E.fig ? '' : E.fig.tipo === 'bandera' || E.fig.tipo === 'cuenta' ? E.fig.tipo : 'ancha', inst: E.autor >= 0 ? 'La escribió ' + T.jug(E.autor).nombre : f === 'leer' && !E.son ? 'Prepara los dedos…' : f === 'leer' ? 'Escucha con atención…' : f === 'solucion' && E.rachas.length ? E.rachas.map(function (x) { return T.jug(x[0]).nombre + ' lleva ' + x[1] + ' seguidas'; }).join(' · ') : '' });
        if (E.dorada) T.$('cat').style.cssText = 'background:#ffc928;color:#2a1420'; else T.$('cat').style.background = T.$('cat').style.color = '';
        if (E.son || E.fig) figura(E);
        if (f === 'leer') return;
        o.className = 'cuatro';
        E.ops.forEach(function (x, i) {
          var d = T.nodo('div', 'caja op' + (f === 'solucion' ? (i === E.ok ? ' bien' : ' mal') : '')), k = T.nodo('canvas'), q = T.nodo('small');
          d.style.background = TRIVIA[i].c; d.style.color = TRIVIA[i].t; d.appendChild(k); d.appendChild(T.nodo('span', '', x));
          if (f === 'solucion') { E.votos.forEach(function (v) { if (v[1] === i) q.appendChild(T.ficha(v[0])); }); d.appendChild(q); }
          o.appendChild(d); lienzoForma(k, i);
        });
      },
      suena: function (a, b) {
        if (a.fase === b.fase && a.ronda === b.ronda) return;
        if (b.fase === 'leer') { if (b.son) SON.melodia(b.son.notas, b.son.pulso); else if (b.dorada) SON.poder(); else SON.pregunta(); } else if (b.fase === 'responder') SON.aparece(); else if (b.fase === 'solucion') SON.verdad(); else if (b.fase === 'trampa') SON.alarma(); else if (b.fase === 'tema') SON.listo();
      }
    };
  },
  control: function (K) {
    var el = K.el, IDEAS = ['¿Cuál es mi comida favorita?', '¿Qué me da más miedo?', '¿Qué quería ser cuando chico?', '¿Qué talento oculto tengo?', '¿Qué fue lo último que rompí?', '¿Qué canción canto en la ducha?', '¿Qué comida no soporto?', '¿Qué hice el fin de semana?'], idea = Math.floor(Math.random() * 8);
    function trampa(E) {
      if (E.lista) return K.pon(K.centro(K.foto(), el('h2', '¡Trampa lista!'), el('p', 'Esperando a los demás…'), saltar(E)));
      var f = el('form'), p = K.campo('tp', 'Tu pregunta', 90), v = K.campo('tv', 'Respuesta correcta', 30), a = K.campo('ta', 'Respuesta falsa', 30), b = K.campo('tb', 'Otra falsa (opcional)', 30), c = K.campo('tc', 'Otra falsa (opcional)', 30), id = K.boton('Dame una idea', function () { p.value = IDEAS[idea++ % IDEAS.length]; p.oninput(); v.focus(); }, 'poco');
      id.type = 'button'; v.style.background = '#d8f5e3';
      [p, id, v, a, b, c, K.error(), el('button', 'Enviar pregunta')].forEach(function (x) { f.appendChild(x); });
      f.onsubmit = function (e) { e.preventDefault(); K.$('error').textContent = ''; K.di({ t: 'trampa', p: p.value, v: v.value, f: [a.value, b.value, c.value] }); };
      K.vibra(60); K.pon(el('h2', 'Inventa una pregunta trampa'), el('p', 'Puede ser sobre ti. Ganas puntos si los demás se equivocan.'), f, saltar(E));
    }
    function racha(E) { var r = E.rachas.filter(function (x) { return x[0] === E.yo; })[0]; return r ? r[1] : 0; }
    function saltar(E) { return E.manda ? K.boton('Seguir sin esperar', function () { K.di({ t: 'seguir' }); }, 'poco') : null; }
    return {
      clave: function (E) { return [E.mia, E.lista, E.autor === E.yo, E.trampa && E.trampa[0], E.elige === E.yo, E.turnos, (E.fuera || []).length].join(); },
      pinta: function () {
        var E = K.E(), f = E.fase, suya = E.autor === E.yo, i;
        if (f === 'trampa') return trampa(E);
        if (f === 'tema') {
          if (E.elige !== E.yo) return K.pon(K.centro(K.foto(), el('h2', K.nom(E.elige) + ' elige el tema'), el('p', 'Mira la TV y dale tu opinión.')));
          var g2 = el('div', null, 'dos'); K.vibra([60, 60, 60]);
          E.temas.forEach(function (x) { var b = K.boton(x[1], function () { K.$('error').textContent = ''; K.di({ t: 'tema', i: x[0] }); }, 'chico'); if (x[0] < 4) b.style.background = '#ffc928'; g2.appendChild(b); });
          return K.pon(el('h2', 'Elige el tema'), el('p', E.turnos ? (E.parte ? 'Partes tú. Después elige quien vaya perdiendo.' : 'Vas al final, así que eliges tú.') : 'Los amarillos son modos especiales.'), K.error(), g2);
        }
        if (f === 'solucion') {
          var g = (E.gana || {})[E.yo] || 0, bien = E.mia === E.ok; if (g) K.vibra([60, 50, 120]);
          return K.pon(K.centro(K.foto({ triste: !g }), el('h1', g ? '+' + g : suya ? 'Nadie cayó' : E.mia == null ? '¡Se acabó el tiempo!' : '¡Casi!'), el('p', suya ? (g ? '¡Los engañaste!' : 'Todos la sabían.') : bien ? (racha(E) ? '¡' + racha(E) + ' seguidas! Bono de 200' : '¡Correcto!') + (E.dorada ? ' Valía doble.' : '') : 'Era: ' + E.textoOk), E.manda ? K.boton('Seguir', function () { K.di({ t: 'seguir' }); }) : null));
        }
        if (suya) return K.pon(K.centro(K.foto(), el('h2', 'Es tu pregunta'), el('p', 'Pon cara de inocente…')));
        if (f === 'leer') return K.pon(K.centro(K.foto(), el('h2', E.dorada ? '¡Pregunta dorada!' : 'Mira la TV'), el('p', E.dorada ? 'Vale el doble.' : 'Los botones aparecen en un momento.')));
        if (E.mia != null) return K.pon(K.centro(K.foto(), el('h2', '¡Enviado!'), el('p', 'Elegiste: ' + TRIVIA[E.mia].n)));
        var d = el('div'); d.id = 'cuatro'; K.vibra(40);
        for (i = 0; i < E.nOps; i++) (function (i) {
          var b = el('button'), k = el('canvas'); b.style.background = TRIVIA[i].c; b.setAttribute('aria-label', TRIVIA[i].n); b.appendChild(k); if (E.nOps === 3 && i === 2) b.style.gridColumn = '1 / 3';
          if (E.nOps === 2) b.appendChild(el('span', i ? 'Falso' : 'Verdadero')); if (E.fuera.indexOf(i) >= 0) { b.disabled = true; b.style.opacity = .15; }
          b.onclick = function () { K.di({ t: 'resp', i: i }); K.vibra(30); }; d.appendChild(b); requestAnimationFrame(function () { lienzoForma(k, i); });
        })(i);
        if (E.nOps === 2) d.className = 'par';
        K.pon(d, E.comodin ? K.boton('Comodín 50 y 50', function () { K.di({ t: 'comodin' }); }, 'claro comodin') : null);
      }
    };
  }
});
