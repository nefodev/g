// Ojo de lince: dibujos, pantalla de la TV y control del celular
(function () {
  var I = TINTA, N = null;
  // cada dibujo mide 20 × 20 y es una lista de [color, trazos, grosor]. O es un óvalo: x, y, ancho y alto. Sin color, solo la línea
  var DIB = [
    ['la luna', ['#ffc928', 'M3 -9C-9 -8 -11 8 3 9C9 9 9 6 8 6C-1 6 -3 -5 4 -8Q5 -9 3 -9Z']],
    ['la estrella', ['#ff8a3c', 'M0 -10L2.7 -3.7L9.5 -3.1L4.4 1.4L5.9 8.1L0 4.6L-5.9 8.1L-4.4 1.4L-9.5 -3.1L-2.7 -3.7Z']],
    ['la nube', ['#8fd3f4', 'M-6 6C-11 6 -11 -1 -6 -1C-6 -7 2 -8 4 -3C9 -4 11 1 9 4Q8 6 6 6Z']],
    ['el rayo', ['#ffe14d', 'M2 -10L-6 1L-1 1L-3 10L7 -2L1 -2L5 -10Z']],
    ['el paraguas', [N, 'M0 -8L0 7Q0 9.5 2.5 9.5Q5 9.5 5 7', 1.6], ['#7b3ff2', 'M-10 1C-9 -11 9 -11 10 1Q7.5 -2 5 1Q2.5 -2 0 1Q-2.5 -2 -5 1Q-7.5 -2 -10 1Z']],
    ['el corazón', ['#e8442e', 'M0 9C-15 -1 -8 -12 0 -5C8 -12 15 -1 0 9Z']],
    ['el pino', ['#a8622f', 'M-2 5L2 5L2 10L-2 10Z'], ['#1fa35b', 'M0 -10L5 -4L3 -4L7 1L5 1L9 6L-9 6L-5 1L-7 1L-3 -4L-5 -4Z']],
    ['la flor', ['#ff7ac0', 'O0 -5.7 3.9 3.9'], ['#ff7ac0', 'O5.4 -1.8 3.9 3.9'], ['#ff7ac0', 'O3.4 4.6 3.9 3.9'], ['#ff7ac0', 'O-3.4 4.6 3.9 3.9'], ['#ff7ac0', 'O-5.4 -1.8 3.9 3.9'], ['#ffc928', 'O0 0 3.2 3.2']],
    ['el hongo', ['#fff', 'M-3 0L3 0Q3 6 4.5 9L-4.5 9Q-3 6 -3 0Z'], ['#ff8a3c', 'M-10 1C-9 -12 9 -12 10 1Z'], ['#ffe3a3', 'O-4 -3.2 1.6 1.6'], ['#ffe3a3', 'O3.5 -4.3 2 2']],
    ['la manzana', ['#e8442e', 'M0 -4C5 -8 11 -4 8 4C6 10 3 10 0 8C-3 10 -6 10 -8 4C-11 -4 -5 -8 0 -4Z'], [N, 'M0 -4Q0 -7 1 -9', 1.6], ['#1fa35b', 'M1 -6Q3 -10 7 -9Q6 -5 1 -6Z']],
    ['la sandía', ['#1fa35b', 'M-10 -4C-9 11 9 11 10 -4Z'], ['#ff5a6b', 'M-7.5 -4C-6.5 7 6.5 7 7.5 -4Z'], [I, 'O-3 -1 .5 .9'], [I, 'O3 -1 .5 .9'], [I, 'O0 2 .5 .9']],
    ['el helado', ['#e9b872', 'M-5 0L5 0L0 10Z'], ['#ff9fd0', 'M-6 1C-8 -4 -4 -5 -4 -5C-4 -11 4 -11 4 -5C4 -5 8 -4 6 1Z']],
    ['el queso', ['#ffe14d', 'M-10 -1L6 -8Q10 -6 10 -1Z'], ['#ffb81f', 'M-10 -1L10 -1L10 7L-10 7Z'], ['#fff6e3', 'O-4 3 2 2'], ['#fff6e3', 'O5 3 1.6 1.6']],
    ['el pez', ['#35c9e8', 'M10 0C5 -8 -3 -7 -5 -1L-10 -6L-10 6L-5 1C-3 7 5 8 10 0Z'], [I, 'O5 -1.5 .8 .8'], [N, 'M1 -4Q-1 0 1 4']],
    ['el gato', ['#ff8a3c', 'M-8 -9L-3 -5Q0 -6 3 -5L8 -9L9 1C9 10 -9 10 -9 1Z'], [I, 'O-3.5 0 .8 1.3'], [I, 'O3.5 0 .8 1.3'], [N, 'M-2.4 4Q-1.2 6 0 4Q1.2 6 2.4 4']],
    ['la casa', ['#ffe3a3', 'M-7 -1L7 -1L7 9L-7 9Z'], ['#e8442e', 'M-10 0L0 -9L10 0Z'], ['#a8622f', 'M-2 3L2 3L2 9L-2 9Z']],
    ['el auto', ['#2f6bff', 'M-10 5L-10 0Q-9 -2 -6 -2L-4 -6L4 -6L7 -2Q10 -1 10 2L10 5Z'], ['#dff4ff', 'M-3.5 -2L-2.5 -4.5L3 -4.5L4.5 -2Z'], [I, 'O-5 5 2.4 2.4'], [I, 'O5 5 2.4 2.4']],
    ['el velero', ['#fff', 'M1 -10L1 2L9 2Q8 -6 1 -10Z'], ['#ff7ac0', 'M-1 -7L-1 2L-8 2Z'], ['#a8622f', 'M-10 4L10 4Q8 9 5 9L-5 9Q-8 9 -10 4Z']],
    ['la llave', ['#ffc928', 'M-1 -1.5L10 -1.5L10 5L7.5 5L7.5 1.5L5.5 1.5L5.5 4L3 4L3 1.5L-1 1.5Z'], ['#ffc928', 'O-5 0 5 5'], ['#fff6e3', 'O-5 0 1.8 1.8']],
    ['el candado', [N, 'M-5 0L-5 -4C-5 -10.5 5 -10.5 5 -4L5 0', 2.6], ['#35c9e8', 'M-8 -1L8 -1L8 9L-8 9Z'], [I, 'O0 3 1.2 1.2'], [N, 'M0 3L0 6', 1.6]],
    ['la campana', [I, 'O0 8 1.8 1.8'], ['#ffc928', 'M-9 7Q-6 4 -6 -1C-6 -12 6 -12 6 -1Q6 4 9 7Z']],
    ['el dado', ['#fff', 'M-8 -8L8 -8L8 8L-8 8Z'], [I, 'O-4 -4 1.1 1.1'], [I, 'O4 -4 1.1 1.1'], [I, 'O0 0 1.1 1.1'], [I, 'O-4 4 1.1 1.1'], [I, 'O4 4 1.1 1.1']],
    ['la corona', ['#ffc928', 'M-9 8L-10 -6L-4 0L0 -9L4 0L10 -6L9 8Z'], ['#e8442e', 'O0 4 1.7 1.7']],
    ['la taza', [N, 'M5 -2C12 -4 12 6 4 5', 1.9], ['#1fa35b', 'M-8 -5L6 -5L5 6Q4 9 1 9L-3 9Q-6 9 -7 6Z'], [N, 'M-3 -7Q-5 -8.5 -3 -10M1 -7Q-1 -8.5 1 -10']],
    ['el lápiz', ['#ffc928', 'M-3 -6L3 -6L3 4L-3 4Z'], ['#ff7ac0', 'M-3 -10L3 -10L3 -6L-3 -6Z'], ['#ffe3a3', 'M-3 4L3 4L0 10Z'], [I, 'M-.8 8.4L.8 8.4L0 10Z']],
    ['el reloj', ['#7b3ff2', 'O0 0 9.4 9.4'], ['#fff', 'O0 0 6.6 6.6'], [N, 'M0 -4.5L0 0L3.5 2', 1.5]],
    ['los lentes', [N, 'M-2 -1Q0 -3 2 -1M-9 -1L-10 -5M9 -1L10 -5', 1.6], ['#2f6bff', 'O-5.5 1 4.2 4.2'], ['#2f6bff', 'O5.5 1 4.2 4.2']],
    ['el volantín', [N, 'M0 3Q5 5 1 7Q-4 8 -1 10'], ['#e8442e', 'M0 -10L7 -3L0 4L-7 -3Z'], ['#fff', 'M0 -10L7 -3L0 -3Z'], ['#2f6bff', 'M0 4L-7 -3L0 -3Z']],
    ['la vela', ['#ff8a3c', 'M0 -10C5 -5 3 -2 0 -2C-3 -2 -5 -5 0 -10Z'], ['#8fd3f4', 'M-3.5 0L3.5 0L3.5 9L-3.5 9Z']],
    ['el fantasma', ['#fff', 'M-8 9L-8 -1C-8 -12 8 -12 8 -1L8 9L4 6L0 9L-4 6Z'], [I, 'O-3 -2 1 1.5'], [I, 'O3 -2 1 1.5'], [I, 'O0 2.5 1.3 .9']],
    ['el cactus', ['#1fa35b', 'M-2.5 8L-2.5 4L-8 4L-8 -3L-5 -3L-5 1L-2.5 1L-2.5 -7Q0 -11 2.5 -7L2.5 -1L5 -1L5 -5L8 -5L8 2L2.5 2L2.5 8Z'], ['#e08a4c', 'M-5 6L5 6L4 10L-4 10Z']]
  ];
  function dibujo(c, n, x, y, r, giro, sombra) {
    c.save(); c.translate(x, y); c.rotate(giro || 0); c.scale(r / 10.5, r / 10.5); c.lineJoin = c.lineCap = 'round';
    DIB[n].slice(1).forEach(function (p) {
      c.beginPath(); p[1].replace(/([MLQCZO])([^MLQCZO]*)/g, function (_, o, a) { a = a.trim().split(/ +/).map(Number); if (o === 'M') c.moveTo(a[0], a[1]); else if (o === 'L') c.lineTo(a[0], a[1]); else if (o === 'Q') c.quadraticCurveTo(a[0], a[1], a[2], a[3]); else if (o === 'C') c.bezierCurveTo(a[0], a[1], a[2], a[3], a[4], a[5]); else if (o === 'O') c.ellipse(a[0], a[1], a[2], a[3], 0, 0, 7); else c.closePath(); });
      if (p[0]) { c.fillStyle = sombra ? (p[0] === I ? '#fff6e3' : '#5b3350') : p[0]; c.fill(); }
      c.lineWidth = p[2] || (sombra ? .7 : 1.1); c.strokeStyle = !sombra || !p[0] ? (sombra ? '#5b3350' : I) : '#fff6e3'; c.stroke();
    }); c.restore();
  }
  // dónde va cada uno de los 6 dibujos: uno al medio y cinco alrededor, con tamaños y giros que dependen de la semilla
  function lugares(o) {
    var g = o.g, l = o.i.slice(), i, k, z, a; function az() { g = (g * 16807 + 11) % 2147483647; return g / 2147483647; } az(); az();
    for (i = 5; i > 0; i--) { k = Math.floor(az() * (i + 1)); z = l[i]; l[i] = l[k]; l[k] = z; } a = az() * 7;
    return l.map(function (n, j) { var r = j ? .23 + az() * .1 : .24 + az() * .04, d = j ? .62 : 0, b = a + j * Math.PI * .4; return { n: n, x: Math.cos(b) * d, y: Math.sin(b) * d, r: r, giro: (az() - .5) * 2.6 }; });
  }
  function ficha(c, x, y, R, o, color, giro, sombra, marca) { // una tapa de botella con los dibujos
    var i, a, r; c.save(); c.translate(x, y); c.rotate(giro || 0); c.lineJoin = 'round'; c.beginPath(); for (i = 0; i <= 84; i++) { a = i / 84 * Math.PI * 2; r = R * (1 + .035 * Math.cos(a * 21)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath();
    c.fillStyle = color; c.fill(); c.lineWidth = R * .025; c.strokeStyle = I; c.stroke(); c.beginPath(); c.arc(0, 0, R * .915, 0, 7); c.fillStyle = '#fff6e3'; c.fill(); c.stroke();
    if (o) lugares(o).forEach(function (l) {
      if (marca && marca.s === l.n) { c.fillStyle = marca.c; c.beginPath(); c.arc(l.x * R * .93, l.y * R * .93, l.r * R * (1.12 + Math.sin(marca.t * 9) * .05), 0, 7); c.fill(); }
      c.globalAlpha = marca && marca.s >= 0 && marca.s !== l.n && marca.apaga ? .3 : 1; dibujo(c, l.n, l.x * R * .93, l.y * R * .93, l.r * R * .93, l.giro, sombra); c.globalAlpha = 1;
    }); c.restore();
  }
  var MODO = { normal: ['Busca el dibujo que se repite', 'Tócalo en tu celular antes que el resto'], gira: ['¡La ficha gira!', 'Que no te maree: hay un solo dibujo repetido'], sombra: ['¡Sin colores!', 'Ahora fíjate solo en la forma'] };

  JUEGO('lince', {
    tv: function (T) {
      var c = T.c;
      return {
        titulo: 'Ojo de lince',
        dibuja: function (t) {
          var W = T.W(), H = T.H(), E = T.E(), f = E.fase, cx = W / 2, cy = H * .5, R = H * .33, e = T.desdeEstado(t), n = E.orden.length, u = E.ult, i; T.rayos(cx, cy, t, ['#f08a24', '#e67f1a']);
          E.orden.forEach(function (o, i) { // los jugadores a los lados
            var iz = i % 2 === 0, fila = Math.floor(i / 2), hay = Math.ceil((n - (iz ? 0 : 1)) / 2), x = cx + (iz ? -1 : 1) * W * .36, y = H * (.56 + (fila - (hay - 1) / 2) * .25 + .04), s = H * .062, g = f === 'pilla' && u && u.n === o[0], j = T.jug(o[0]);
            c.fillStyle = 'rgba(42,20,32,.28)'; c.beginPath(); c.ellipse(x, y, s * 1.1, s * .4, 0, 0, 7); c.fill(); c.globalAlpha = j.aqui === false ? .4 : 1;
            luchador(c, x, y - (g ? Math.abs(Math.sin(t * 7)) * s * .7 : 0), s, COLORES[o[0]], { t: t + i, anda: .25, mira: iz ? 1 : -1, empuja: g, triste: !!o[2] }); c.globalAlpha = 1; T.nombre(o[2] ? '¡No era ese!' : j.nombre, x, y - s * 2.75, H * .034);
            var fx = x + (iz ? -1 : 1) * s * 2.1; ficha(c, fx, y - s * .8, s * .72, null, COLORES[o[0]]); T.nombre(String(o[1]), fx, y - s * .8 + H * .015, H * .042);
          });
          if (f === 'cuenta') { ficha(c, cx, cy, R, null, '#2a1420'); c.font = H * .034 + 'px N,sans-serif'; c.textAlign = 'center'; c.fillStyle = I; c.fillText(MODO[E.modo][0], cx, H * .38); T.nombre(MODO[E.modo][1], cx, H * .885, H * .038); c.font = H * .24 + 'px T,Impact,sans-serif'; c.fillStyle = I; c.fillText(Math.max(1, Math.ceil(T.resta(t) - .3)), cx, H * .64); return ''; }
          if (E.centro) {
            var z = f === 'juega' ? Math.min(1, e / .22) : 1, gira = E.modo === 'gira' ? t * .55 : 0, X = cx, Y = cy, sale = f === 'pilla' && u && u.n >= 0 ? Math.max(0, e - 1.2) / .45 : 0;
            if (sale) { i = E.orden.map(function (o) { return o[0]; }).indexOf(u.n); X += (i % 2 ? 1 : -1) * W * .36 * Math.min(1, sale); z = Math.max(.12, 1 - sale); }
            ficha(c, X, Y, R * (.6 + .4 * z) * (sale ? z : 1), E.centro, '#e8442e', gira, E.modo === 'sombra' && f === 'juega', f === 'pilla' && u ? { s: u.s, c: COLORES[u.n], t: t, apaga: 1 } : null);
          }
          if (f === 'pilla' && u) T.nombre(u.n < 0 ? 'Nadie lo vio. ¡Va otra!' : '¡' + T.jug(u.n).nombre + ' vio ' + DIB[u.s][0] + '!', cx, H * .9 - H * .025, H * .05);
          else if (f === 'juega') T.nombre('Ficha ' + E.van + ' de ' + E.fichas, cx, H * .875, H * .034);
          if (f === 'finRonda') {
            var l = E.orden.slice().sort(function (p, q) { return q[1] - p[1]; }), alto = H * .075, y0 = H * .54 - alto * n / 2; c.fillStyle = 'rgba(42,20,32,.95)'; c.fillRect(W * .29, y0 - H * .13, W * .42, alto * n + H * .16);
            T.nombre('Fichas ganadas', cx, y0 - H * .055, H * .05); l.forEach(function (o, i) { var y = y0 + alto * (i + .6); c.font = H * .038 + 'px N,sans-serif'; c.fillStyle = COLORES[o[0]]; c.beginPath(); c.arc(W * .32, y - H * .013, H * .015, 0, 7); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(T.jug(o[0]).nombre, W * .34, y); c.textAlign = 'right'; c.fillStyle = '#ffc928'; c.fillText(o[1], W * .685, y); });
          }
          return '';
        },
        suena: function (a, b) {
          if (b.fase !== a.fase || b.ver !== a.ver) { if (b.fase === 'cuenta') SON.ronda(); else if (b.fase === 'juega') SON.aparece(); else if (b.fase === 'pilla') { if (b.ult.n < 0) SON.viento(); else SON.poder(); } else if (b.fase === 'finRonda') SON.verdad(); }
          else if (b.orden.filter(function (o) { return o[2]; }).length > (a.orden || []).filter(function (o) { return o[2]; }).length) SON.metal();
        }
      };
    },
    control: function (K) {
      var el = K.el, tm = null, fallas = 0, toque = -1, visto = '';
      function pinta() { var E = K.E(), k = K.$('linFicha'); if (!k || !E.carta) return; var d = Math.min(3, window.devicePixelRatio || 1), w = Math.round((k.clientWidth || 300) * d); k.width = k.height = w; ficha(k.getContext('2d'), w / 2, w / 2, w * .475, E.carta, COLORES[E.yo], 0, false, toque >= 0 ? { s: toque, c: '#ffc928', t: 0 } : null); }
      function alDia(E) { // el texto y el castigo, sin volver a dibujar la ficha
        var s = K.$('linTexto'), k = K.$('linFicha'), u = E.ult, ahora = E.fase + E.ver; if (!s || !k) return; if (visto !== ahora) { if (visto && toque >= 0 && E.fase === 'juega') { toque = -1; pinta(); } visto = ahora; }
        if (E.fallas > fallas) K.vibra([40, 40, 160]); fallas = E.fallas; clearTimeout(tm); var h = E.fase === 'juega' && E.hielo > 0; k.style.opacity = h ? .3 : 1; if (h) tm = setTimeout(function () { toque = -1; pinta(); var x = K.E(); x.hielo = 0; alDia(x); }, E.hielo * 1000);
        s.textContent = E.fase === 'cuenta' ? '¡Prepárate! Esta es tu ficha' : h ? '¡No era ese! Espera…' : E.fase === 'pilla' ? u.n === E.yo ? '¡Lo viste primero!' : u.n < 0 ? 'Nadie lo vio' : K.nom(u.n) + ' lo vio primero' : 'Toca el que también está en la TV';
      }
      return {
        fija: true, siempre: alDia, clave: function (E) { return E.carta ? E.fase === 'finRonda' ? 'fin' + E.ronda + E.manda : E.ronda + 'f' + E.carta.g : 'fuera' + E.ronda; },
        pinta: function () {
          var E = K.E(); if (!E.carta) return K.pon(K.centro(K.foto(), el('h2', 'Entras en la próxima ronda')));
          if (E.fase === 'finRonda') { var m = Math.max.apply(null, E.orden.map(function (o) { return o[1]; })), y = E.orden.filter(function (o) { return o[0] === E.yo; })[0][1], g = y === m && m > 0; if (g) K.vibra([80, 60, 200]); return K.pon(K.centro(K.foto({ triste: !g }), el('h1', y + (y === 1 ? ' ficha' : ' fichas')), el('p', g ? '¡Ojo de lince! Fuiste de los mejores.' : 'La mejor marca fue ' + m + '.'), E.manda ? K.boton('Seguir', function () { K.di({ t: 'seguir' }); }) : null)); }
          if (toque >= 0) K.vibra(60); toque = -1; var s = el('h2'), k = el('canvas'); s.id = 'linTexto'; k.id = 'linFicha'; k.setAttribute('aria-label', 'Tu ficha'); K.pon(s, k); pinta(); alDia(E);
          k.onpointerdown = function (e) {
            e.preventDefault(); var E = K.E(), b = k.getBoundingClientRect(), R = b.width * .475 * .93, x = (e.clientX - b.left - b.width / 2) / R, z = (e.clientY - b.top - b.height / 2) / R; if (E.fase !== 'juega' || E.hielo > 0) return;
            var l = lugares(E.carta).map(function (o) { return [Math.hypot(o.x - x, o.y - z) - o.r, o.n]; }).sort(function (p, q) { return p[0] - q[0]; })[0]; if (l[0] > .1) return; toque = l[1]; pinta(); K.vibra(20); K.di({ t: 'dibujo', s: toque, k: E.ver });
          };
        }
      };
    }
  });
})();
