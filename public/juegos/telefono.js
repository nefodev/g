// Teléfono descompuesto: pantalla de la TV y celular
JUEGO('telefono', {
  tv: function (T) {
    var c = T.c, W, H, listo = [];
    // cada dibujo terminado se guarda como imagen para no repintarlo en cada cuadro
    function imagen(h, i, lado) { var m = listo[i]; if (!m || m.d !== h.d || m.k.width !== lado) { var k = document.createElement('canvas'); k.width = k.height = lado; pintaDibujo(k.getContext('2d'), h.d, 0, 0, lado); listo[i] = m = { d: h.d, k: k }; } return m.k; }
    function letras(t, x, y, w, z, max) {
      c.font = z + 'px T,sans-serif'; var l = [], a = ''; t.split(' ').forEach(function (p) { if (a && c.measureText(a + ' ' + p).width > w) { l.push(a); a = p; } else a = a ? a + ' ' + p : p; }); l.push(a);
      if (l.length > max && z > 12) return letras(t, x, y, w, z * .85, max);
      c.fillStyle = TINTA; c.textAlign = 'center'; l.forEach(function (s, i) { c.fillText(s, x, y + (i - (l.length - 1) / 2) * z * 1.12 + z * .35); });
    }
    function hoja(h, i, x, y, w, parte, e) { // tarjeta cuadrada
      c.save(); c.translate(x + w / 2, y + w / 2); c.scale(e, e); c.rotate((i % 2 ? 1 : -1) * .012); c.translate(-w / 2, -w / 2);
      c.fillStyle = 'rgba(42,20,32,.35)'; c.fillRect(w * .02, w * .03, w, w);
      c.fillStyle = h.tipo === 'texto' ? '#fff6e3' : '#fff'; c.strokeStyle = TINTA; c.lineWidth = Math.max(2, w * .012); c.beginPath(); c.rect(0, 0, w, w); c.fill();
      if (h.tipo === 'texto') letras('“' + h.texto + '”', w / 2, w / 2, w * .84, w * .115, 6);
      else if (parte < 1) pintaDibujo(c, h.d, 0, 0, w, parte); else c.drawImage(imagen(h, i, Math.round(w)), 0, 0, w, w);
      c.strokeRect(0, 0, w, w); c.restore();
      T.nombre(T.jug(h.de).nombre + (h.auto ? ' (ayuda)' : ''), x + w / 2, y + w + H * .045, Math.min(H * .036, w * .12));
    }
    return {
      titulo: function (E) { return 'Teléfono descompuesto · ' + (E.album ? 'cuaderno ' + E.album + ' de ' + E.pasos : 'paso ' + E.paso + ' de ' + E.pasos); },
      reloj: ['frase', 'dibujar', 'adivinar', 'votar'], fondo: ['#6d3fa8', '#63389b'],
      fase: function () { listo = []; },
      dibuja: function (t) {
        W = T.W(); H = T.H(); var E = T.E(), f = E.fase, d = T.desdeEstado(t), i; T.rayos(W / 2, H * 1.1, t, this.fondo);
        if (!E.hojas) { // mientras escriben o dibujan: un lápiz trabajando
          var tx = { frase: 'Escribe una frase absurda', dibujar: '¡A dibujar!', adivinar: '¿Qué será ese dibujo?' }[f], sub = { frase: 'Alguien tendrá que dibujarla', dibujar: 'Tienen 45 segundos. No se vale escribir', adivinar: 'Escribe lo que crees que es' }[f];
          T.nombre(tx, W / 2, H * .3, H * .1); T.nombre(sub, W / 2, H * .39, H * .042);
          var px = W / 2 + Math.sin(t * 2.2) * W * .16, py = H * .74 + Math.sin(t * 5) * H * .03, s = H * .2; c.strokeStyle = '#fff6e3'; c.lineWidth = H * .012; c.lineCap = 'round'; c.beginPath(); for (i = 0; i < 40; i++) { var q = t - i * .03; c.lineTo(W / 2 + Math.sin(q * 2.2) * W * .16, H * .74 + Math.sin(q * 5) * H * .03); } c.stroke();
          c.save(); c.translate(px, py); c.rotate(.5); c.lineWidth = H * .007; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.fillStyle = '#ffd9b0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-s * .11, -s * .25); c.lineTo(s * .11, -s * .25); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffc928'; c.beginPath(); c.rect(-s * .11, -s * 1.05, s * .22, s * .8); c.fill(); c.stroke(); c.fillStyle = '#ff7ac0'; c.beginPath(); c.rect(-s * .11, -s * 1.22, s * .22, s * .17); c.fill(); c.stroke(); c.fillStyle = TINTA; c.beginPath(); c.moveTo(0, 0); c.lineTo(-s * .045, -s * .1); c.lineTo(s * .045, -s * .1); c.fill(); c.restore();
          return '';
        }
        var l = E.hojas, n = l.length, w, x0;
        if (f === 'muestra') { // la hoja anterior y la nueva, lado a lado
          w = Math.min(H * .6, W * .4); var e = Math.min(1, d * 3), y = H * .18; e = 1 - (1 - e) * (1 - e);
          var parte = l[n - 1].tipo === 'dibujo' ? Math.min(1, d / 3) : 1;
          if (n === 1) { hoja(l[0], 0, W / 2 - w / 2, y, w, 1, e); T.nombre('Todo partió con ' + T.jug(E.dueno).nombre, W / 2, H * .14, H * .045); }
          else { hoja(l[n - 2], n - 2, W * .28 - w / 2, y, w, 1, 1); hoja(l[n - 1], n - 1, W * .72 - w / 2, y, w, parte, e); c.fillStyle = '#ffc928'; c.strokeStyle = TINTA; c.lineWidth = H * .007; var a = H * .03; c.beginPath(); c.moveTo(W / 2 - a, y + w / 2 - a); c.lineTo(W / 2 + a, y + w / 2); c.lineTo(W / 2 - a, y + w / 2 + a); c.closePath(); c.fill(); c.stroke(); }
          return '';
        }
        T.nombre(f === 'votar' ? 'Voten por la mejor hoja en su celular' : '¡Aplausos!', W / 2, H * .15, H * .055);
        var col = n > 4 ? 3 : n, fil = Math.ceil(n / col), alto = H * .66 / fil, y0 = H * (fil === 1 ? .28 : .185); w = Math.min(alto * .78, W * .9 / col * .9);
        for (i = 0; i < n; i++) { var fi = Math.floor(i / col), en = Math.min(col, n - fi * col); x0 = W / 2 + ((i % col) - (en - 1) / 2) * Math.min(W * .9 / col, w * 1.35); hoja(l[i], i, x0 - w / 2, y0 + fi * alto, w, 1, 1); if (E.votos) { var v = E.votos.filter(function (q) { return q[1] === i; }).length; if (v) { c.fillStyle = '#ffc928'; c.strokeStyle = TINTA; c.lineWidth = H * .006; c.beginPath(); c.arc(x0 + w / 2, y0 + fi * alto + w * .04, H * .036, 0, 7); c.fill(); c.stroke(); T.nombre('+' + v, x0 + w / 2, y0 + fi * alto + w * .04 + H * .013, H * .036); } } }
        return '';
      },
      suena: function (a, b) {
        if (b.fase === 'muestra' && (a.fase !== 'muestra' || a.ver !== b.ver || a.album !== b.album)) return b.ver ? SON.aparece() : SON.pregunta();
        if (a.fase !== b.fase || a.ronda !== b.ronda) { if (b.fase === 'aplauso') SON.ronda(); else if (b.fase === 'votar') SON.listo(); else SON.pregunta(); }
      }
    };
  },
  control: function (K) {
    var el = K.el, piz = null;
    function espera(t) { return K.pon(K.centro(K.foto(), el('h2', t), el('p', 'Esperando a los demás…'))); }
    function escribe(id, ayuda) {
      var f = el('form'), i = K.campo(id, ayuda, 60); [i, K.error(), el('button', 'Enviar')].forEach(function (x) { f.appendChild(x); });
      f.onsubmit = function (e) { e.preventDefault(); K.$('error').textContent = ''; K.di({ t: 'texto', texto: i.value }); }; return f;
    }
    return {
      clave: function (E) { return [E.lista, E.miVoto, E.fase === 'muestra' ? E.ver : ''].join(); },
      dibujo: function (d) { if (piz && d.length) piz.pon(d); },
      pinta: function () {
        var E = K.E(), f = E.fase, d; piz = null;
        if (f === 'muestra') return K.pon(K.centro(K.foto(), el('h2', 'Cuaderno de ' + K.nom(E.dueno)), el('p', '¡Mira la TV!'), E.manda ? K.boton('Siguiente', function () { K.di({ t: 'seguir' }); }) : null));
        if (f === 'votar') {
          if (E.miVoto >= 0) return espera('¡Votaste!');
          d = el('div'); E.hojas.forEach(function (h) { if (h.de !== E.yo) d.appendChild(K.boton(h.tipo === 'dibujo' ? 'El dibujo de ' + K.nom(h.de) : '“' + h.texto + '”', function () { K.di({ t: 'voto', i: h.i }); }, 'voto', h.tipo === 'dibujo' ? null : 'De ' + K.nom(h.de))); });
          return K.pon(el('h2', '¿Cuál fue la mejor hoja?'), d);
        }
        if (f === 'aplauso') { var g = (E.gana || {})[E.yo] || 0; if (g) K.vibra([60, 50, 120]); return K.pon(K.centro(K.foto(), el('h1', g ? '+' + g + (g === 1 ? ' punto' : ' puntos') : '¡Aplausos!'))); }
        if (!E.toca) return K.pon(K.centro(K.foto(), el('h2', 'Ya empezaron'), el('p', 'Entras en el próximo juego. Podrás votar por las mejores hojas.')));
        if (E.lista) return espera('¡Listo!');
        K.vibra(60);
        if (f === 'frase') return K.pon(el('h2', 'Escribe una frase absurda'), el('p', 'Otra persona la tendrá que dibujar. Por ejemplo: un perro andando en patineta.'), escribe('frase', 'Tu frase'));
        if (f === 'adivinar') { var k = el('canvas', null, 'mira'); requestAnimationFrame(function () { k.width = k.height = k.clientWidth * (window.devicePixelRatio || 1); pintaDibujo(k.getContext('2d'), E.dib, 0, 0, k.width); }); return K.pon(el('h2', '¿Qué es esto?'), k, escribe('adivina', 'Yo creo que es…')); }
        piz = pizarra(K, {}); K.pon(el('h2', E.texto), piz.nodo, K.error(), K.boton('¡Listo!', function () { K.di({ t: 'listo' }); })); K.di({ t: 'miDibujo' });
      }
    };
  }
});
