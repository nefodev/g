// Cartas locas: pantalla de la TV y control del celular
(function () {
  var TONO = ['#ffb81f', '#1fa35b', '#2f8fe8', '#ff5fa2'], FIG = ['sol', 'hoja', 'gota', 'corazón'];
  function figura(c, p, x, y, s, borde) {
    var i, a; c.save(); c.translate(x, y); c.beginPath();
    if (p === 0) { for (i = 0; i < 24; i++) { a = i * Math.PI / 12 - Math.PI / 2; var r = i % 2 ? s * .8 : s * 1.04; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }
    else if (p === 1) { c.moveTo(s * .72, -s * .95); c.bezierCurveTo(s * 1.15, s * .3, s * .4, s * 1.05, -s * .72, s * .95); c.bezierCurveTo(-s * 1.15, -s * .3, -s * .4, -s * 1.05, s * .72, -s * .95); }
    else if (p === 2) { c.moveTo(0, -s * 1.12); c.bezierCurveTo(s * .3, -s * .5, s * .88, -s * .15, s * .88, s * .3); c.bezierCurveTo(s * .88, s * 1.2, -s * .88, s * 1.2, -s * .88, s * .3); c.bezierCurveTo(-s * .88, -s * .15, -s * .3, -s * .5, 0, -s * 1.12); }
    else { c.moveTo(0, s); c.bezierCurveTo(-s * 1.55, -s * .05, -s * .85, -s * 1.3, 0, -s * .55); c.bezierCurveTo(s * .85, -s * 1.3, s * 1.55, -s * .05, 0, s); }
    c.closePath(); c.fillStyle = TONO[p]; c.fill(); if (borde !== 0) { c.lineWidth = borde || s * .11; c.lineJoin = 'round'; c.strokeStyle = TINTA; c.stroke(); } c.restore();
  }
  function marco(c, w, h, r, fondo) { c.beginPath(); c.moveTo(-w + r, -h); c.arcTo(w, -h, w, h, r); c.arcTo(w, h, -w, h, r); c.arcTo(-w, h, -w, -h, r); c.arcTo(-w, -h, w, -h, r); c.closePath(); c.fillStyle = fondo; c.fill(); c.lineWidth = h * .055; c.strokeStyle = TINTA; c.stroke(); }
  function letra(c, t, x, y, z) { c.font = z + 'px T,Impact,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .2; c.strokeStyle = TINTA; c.strokeText(t, x, y); c.fillStyle = '#fff'; c.fillText(t, x, y); c.textBaseline = 'alphabetic'; }
  function trazo(c, z, f) { c.beginPath(); f(); c.lineCap = c.lineJoin = 'round'; c.lineWidth = z * .42; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = z * .2; c.strokeStyle = '#fff'; c.stroke(); c.lineCap = 'butt'; }
  function signo(c, v, s) { // lo que va al medio de las especiales
    if (v === 'salta') trazo(c, s * .8, function () { c.arc(0, s * .22, s * .52, Math.PI * 1.02, Math.PI * 1.9); c.moveTo(s * .2, s * .02); c.lineTo(s * .53, s * .12); c.lineTo(s * .62, -s * .24); c.moveTo(-s * .02, s * .42); c.lineTo(s * .02, s * .42); });
    else if (v === 'vuelta') trazo(c, s * .8, function () { c.moveTo(-s * .5, -s * .2); c.lineTo(s * .5, -s * .2); c.moveTo(s * .24, -s * .48); c.lineTo(s * .52, -s * .2); c.lineTo(s * .24, s * .02); c.moveTo(s * .5, s * .36); c.lineTo(-s * .5, s * .36); c.moveTo(-s * .24, s * .12); c.lineTo(-s * .52, s * .36); c.lineTo(-s * .24, s * .62); });
    else if (v === 'remolino') trazo(c, s, function () { for (var i = 0; i <= 40; i++) { var a = i * .38, r = s * .022 * i; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } });
    else if (v === 'loca') { [-1, 1].forEach(function (k) { c.fillStyle = '#fff'; c.strokeStyle = TINTA; c.lineWidth = s * .09; c.beginPath(); c.arc(k * s * .36, -s * .16, s * (k < 0 ? .38 : .28), 0, 7); c.fill(); c.stroke(); c.fillStyle = TINTA; c.beginPath(); c.arc(k * s * .36 + s * .07, -s * .12 + k * s * .06, s * .12, 0, 7); c.fill(); }); trazo(c, s * .5, function () { c.moveTo(-s * .45, s * .42); c.quadraticCurveTo(-s * .22, s * .75, 0, s * .45); c.quadraticCurveTo(s * .22, s * .2, s * .45, s * .5); }); }
    else letra(c, String(v), 0, s * .06, s * (String(v).length > 1 ? 1.05 : 1.3));
  }
  // una carta con el centro en x, y. p: figura (en las comodín, la que se eligió). v nulo: el revés
  function carta(c, x, y, alto, p, v, giro) {
    var h = alto / 2, w = h * .7, com = v === 'loca' || v === '+3' || v === 'remolino', i; c.save(); c.translate(x, y); if (giro) c.rotate(giro);
    if (v == null) { marco(c, w, h, h * .2, '#e8442e'); c.fillStyle = '#fff6e3'; c.beginPath(); c.arc(0, 0, w * .62, 0, 7); c.fill(); c.lineWidth = h * .05; c.stroke(); for (i = 0; i < 4; i++) figura(c, i, (i % 2 ? 1 : -1) * w * .26, (i < 2 ? -1 : 1) * w * .26, w * .19, 0); return c.restore(); }
    marco(c, w, h, h * .2, com ? '#4a2340' : '#fff6e3');
    if (com) { if (p >= 0) figura(c, p, 0, 0, w * .74); else for (i = 0; i < 4; i++) figura(c, i, (i % 2 ? 1 : -1) * w * .56, (i < 2 ? -1 : 1) * h * .64, w * .27); }
    else { figura(c, p, 0, h * .1, w * .74); c.fillStyle = TINTA; c.font = h * .36 + 'px T,Impact,sans-serif'; c.textAlign = 'left'; if (typeof v === 'number' || v === '+2') c.fillText(v, -w * .82, -h * .57); figura(c, p, w * .66, -h * .72, w * .16, h * .025); }
    c.translate(0, com ? 0 : h * .1); signo(c, v, w * .66); c.restore();
  }
  function lienzo(p, v, alto) { var k = document.createElement('canvas'), d = Math.min(3, window.devicePixelRatio || 1) * alto; k.height = d; k.width = Math.round(d * .74); k.style.cssText = 'display:block;margin:0 auto;height:' + alto + 'px;width:' + Math.round(alto * .74) + 'px;pointer-events:none'; carta(k.getContext('2d'), k.width / 2, d / 2, d * .93, p, v); return k; }

  JUEGO('cartas', {
    tv: function (T) {
      var c = T.c, W, H, k = -1, t0 = 0, giro = 0, vuelan = [], dicho = '', antes = null;
      function puesto(E, n) { var l = E.orden.map(function (o) { return o[0]; }), i = l.indexOf(n), a = Math.PI + i * Math.PI * 2 / l.length; return { x: W / 2 + Math.cos(a) * W * .355, y: H * .635 + Math.sin(a) * H * .215 }; }
      function frase(E) {
        var e = E.ev, q, a; if (!e) return ''; q = T.jug(e.q).nombre; a = e.a == null ? '' : T.jug(e.a).nombre;
        if (e.tipo === 'roba') return q + ' roba una'; if (e.tipo === 'ultima') return '¡A ' + q + ' le queda una!'; if (e.tipo === 'pilla') return '¡' + q + ' pilló a ' + a + '! Roba ' + e.n;
        var v = e.c[1], f = e.c[0] < 0 ? ' Ahora manda ' + ['el sol', 'la hoja', 'la gota', 'el corazón'][E.palo] : '';
        return v === 'remolino' ? '¡Remolino! Todos pasan sus cartas.' + f : v === '+2' || v === '+3' ? a ? '¡' + a + ' roba ' + e.n + '!' + f : '' : a ? '¡' + a + ' pierde su turno!' : v === 'vuelta' ? '¡Cambia el sentido!' : f ? '¡Carta loca!' + f : '';
      }
      return {
        titulo: 'Cartas locas', reloj: ['mesa'],
        fase: function (E) { if (E.fase === 'reparte') { k = -1; vuelan = []; dicho = ''; antes = null; } },
        dibuja: function (t, dt) {
          W = T.W(); H = T.H(); var E = T.E(), f = E.fase, cx = W / 2, cy = H * .575, h = H * .225, mx = cx - h * .5, tx = cx + h * .5, n = E.orden.length;
          T.rayos(cx, cy, t, ['#24645a', '#1f5950']);
          c.fillStyle = 'rgba(42,20,32,.25)'; c.beginPath(); c.ellipse(cx, H * .665, W * .3, H * .205, 0, 0, 7); c.fill(); c.fillStyle = '#a8622f'; c.strokeStyle = TINTA; c.lineWidth = H * .008; c.beginPath(); c.ellipse(cx, H * .645, W * .3, H * .2, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#2f8f6b'; c.beginPath(); c.ellipse(cx, H * .63, W * .28, H * .178, 0, 0, 7); c.fill(); c.stroke();
          // flechas que muestran para dónde va el turno
          giro += dt * .5 * E.sentido; for (var i = 0; i < 4; i++) { var a = giro + i * Math.PI / 2, x = cx + Math.cos(a) * W * .225, y = H * .63 + Math.sin(a) * H * .14, b = Math.atan2(Math.cos(a) * H * .14, -Math.sin(a) * W * .225) + (E.sentido < 0 ? Math.PI : 0); c.save(); c.translate(x, y); c.rotate(b); c.fillStyle = 'rgba(255,246,227,.55)'; c.beginPath(); c.moveTo(H * .022, 0); c.lineTo(-H * .014, -H * .02); c.lineTo(-H * .014, H * .02); c.fill(); c.restore(); }
          if (E.ev && E.ev.k !== k) { // lo que acaba de pasar
            if (k >= 0 || f === 'mesa') { var ev = E.ev, q = puesto(E, ev.q); t0 = t; dicho = frase(E); if (ev.tipo === 'bota') vuelan.push({ x: q.x, y: q.y - H * .09, X: tx, Y: cy, p: ev.c[0] < 0 ? E.palo : ev.c[0], v: ev.c[1], t: t, sobre: 1 }); if (ev.n) { q = puesto(E, ev.tipo === 'roba' ? ev.q : ev.a); for (i = 0; i < ev.n; i++) vuelan.push({ x: mx, y: cy, X: q.x, Y: q.y - H * .06, v: null, t: t + .3 + i * .14 }); } } k = E.ev.k;
          }
          var llega = vuelan.some(function (z) { return z.sobre; });
          for (i = 2; i >= 0; i--) carta(c, mx - i * h * .018, cy - i * h * .018, h, 0, null);
          if (!llega) carta(c, tx, cy, h, E.tope[0] < 0 ? E.palo : E.tope[0], E.tope[1], .05); else if (antes) carta(c, tx, cy, h, antes[0], antes[1], .05);
          if (!llega) antes = [E.tope[0] < 0 ? E.palo : E.tope[0], E.tope[1]];
          E.orden.map(function (o) { var z = puesto(E, o[0]); z.n = o[0]; z.k = o[1]; return z; }).sort(function (p, q) { return p.y - q.y; }).forEach(function (o) {
            var s = H * .054, j = T.jug(o.n), toca = E.turno === o.n, gana = f === 'resultado' && E.gana[o.n] === 5, i, m = Math.min(o.k, 12), lado = o.x > cx + 1 ? -1 : 1;
            if (toca) { c.fillStyle = 'rgba(255,201,40,.9)'; c.beginPath(); c.ellipse(o.x, o.y, s * (2 + Math.sin(t * 5) * .15), s * .75, 0, 0, 7); c.fill(); }
            c.fillStyle = 'rgba(42,20,32,.3)'; c.beginPath(); c.ellipse(o.x, o.y, s * 1.1, s * .4, 0, 0, 7); c.fill();
            c.globalAlpha = j.aqui === false ? .4 : 1; luchador(c, o.x, o.y - (gana ? Math.abs(Math.sin(t * 5)) * s : 0), s, COLORES[o.n], { t: t + o.n, anda: toca ? .6 : .2, mira: lado, empuja: gana, triste: f === 'resultado' && !gana });
            var fx = o.x - lado * s * 2.5, z = s * 1.35; for (i = 0; i < m; i++) { var g = (i - (m - 1) / 2) * Math.min(.16, 1.3 / m); carta(c, fx + Math.sin(g) * s * 2.2, o.y - s * .5 - Math.cos(g) * s * .6, z, 0, null, g); }
            if (o.k) letra(c, String(o.k), fx, o.y + s * .3, s * (o.k === 1 ? 1.25 : .95)); c.globalAlpha = 1; T.nombre(j.nombre, o.x, o.y - s * 2.75, H * .031);
            if (E.pillable === o.n) T.nombre('¡No dijo «Última»!', o.x, o.y - s * 3.5, H * (.032 + Math.sin(t * 10) * .002));
          });
          vuelan = vuelan.filter(function (z) { var e = (t - z.t) / .42; if (e < 0) return true; if (e >= 1) return false; e = 1 - (1 - e) * (1 - e); carta(c, z.x + (z.X - z.x) * e, z.y + (z.Y - z.y) * e - Math.sin(e * Math.PI) * H * .06, h * (z.sobre ? .5 + .5 * e : 1 - .65 * e), z.p || 0, z.v, (1 - e) * 2 + .05); return true; });
          if (f === 'reparte') T.nombre('Bota por figura o por número. Con una carta, ¡di «Última»!', cx, H * .165, H * .042);
          else if (f === 'mesa') { if (dicho && t - t0 < 2.6) T.nombre(dicho, cx, H * .165, H * .052); else T.nombre((E.apuro ? '¡Último minuto! ' : '') + 'Juega ' + T.jug(E.turno).nombre, cx, H * .165, H * .04); }
          else if (f === 'resultado') {
            var l = E.orden.slice().sort(function (p, q) { return p[1] - q[1]; }), alto = H * .075, y0 = H * .54 - alto * n / 2; c.fillStyle = 'rgba(42,20,32,.95)'; c.fillRect(W * .27, y0 - H * .13, W * .46, alto * n + H * .16);
            T.nombre(E.tiempo ? 'Se acabó el tiempo' : '¡' + T.jug(l[0][0]).nombre + ' botó todas!', cx, y0 - H * .055, H * .052);
            l.forEach(function (o, i) { var y = y0 + alto * (i + .6); c.font = H * .038 + 'px N,sans-serif'; c.fillStyle = COLORES[o[0]]; c.beginPath(); c.arc(W * .3, y - H * .013, H * .015, 0, 7); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(T.jug(o[0]).nombre, W * .32, y); c.textAlign = 'right'; c.fillText(o[1] === 1 ? '1 carta' : o[1] + ' cartas', W * .63, y); c.fillStyle = '#ffc928'; c.fillText('+' + (E.gana[o[0]] || 0), W * .705, y); });
          }
          return '';
        },
        suena: function (a, b) {
          if (b.fase !== a.fase) { if (b.fase === 'reparte') SON.ronda(); else if (b.fase === 'resultado') return SON.verdad(); }
          var e = b.ev; if (!e || (a.ev && a.ev.k === e.k)) return; if (e.tipo === 'pilla') SON.mentira(); else if (e.tipo === 'ultima') SON.senala(); else if (e.tipo === 'roba') SON.paso(); else if (e.c[1] === 'remolino') SON.viento(); else if (e.n) SON.golpe(); else if (typeof e.c[1] !== 'number') SON.poder(); else SON.listo();
        }
      };
    },
    control: function (K) {
      var el = K.el, elige = null, tuvo = false, k1;
      function frase(E) { return E.fase === 'reparte' ? 'Repartiendo…' : E.toca ? (E.robo ? 'Bótala o pasa' : E.sirven.length ? '¡Te toca!' : 'No te sirve ninguna: roba') : 'Juega ' + K.nom(E.turno); }
      function alDia(E) { // lo que cambia seguido, sin volver a dibujar las cartas
        var s = K.$('caTurno'), t = E.tope.join() + E.palo; if (!s) return; s.textContent = frase(E); K.$('caFig').textContent = 'Manda ' + ['el sol', 'la hoja', 'la gota', 'el corazón'][E.palo] + (typeof E.tope[1] === 'number' ? ' o el ' + E.tope[1] : '');
        if (k1 !== t) { k1 = t; var m = K.$('caTope'); m.textContent = ''; m.appendChild(lienzo(E.tope[0] < 0 ? E.palo : E.tope[0], E.tope[1], 74)); }
        var u = K.$('caUltima'), p = K.$('caPilla'), hay = E.pillable != null && E.pillable !== E.yo; if (E.miUltima && u.style.display === 'none') K.vibra([60, 40, 60]); u.style.display = E.miUltima ? '' : 'none'; p.style.display = hay ? '' : 'none'; if (hay) p.textContent = '¡Pillar a ' + K.nom(E.pillable) + '!';
      }
      return {
        fija: true, siempre: function (E) { if (!E.toca) elige = null; alDia(E); },
        clave: function (E) { return E.mano ? [E.ronda, E.fase === 'resultado' ? 'fin' + E.manda : '', !!E.toca, !!E.robo, elige, E.mano.map(function (c) { return c[0]; }).join('.'), (E.sirven || []).join('.')].join('|') : 'fuera' + E.ronda; },
        pinta: function () {
          var E = K.E(), g; if (!E.mano) return K.pon(K.centro(K.foto(), el('h2', 'Entras en la próxima ronda')));
          if (E.fase === 'resultado') { tuvo = false; g = E.gana[E.yo] || 0; if (g === 5) K.vibra([80, 60, 200]); return K.pon(K.centro(K.foto({ triste: g < 5 }), el('h1', E.mano.length ? (E.mano.length === 1 ? 'Te quedó 1' : 'Te quedaron ' + E.mano.length) : '¡Botaste todas!'), el('p', g ? '+' + g + (g === 1 ? ' punto' : ' puntos') : 'Esta vez no sumas.'), E.manda ? K.boton('Seguir', function () { K.di({ t: 'seguir' }); }) : null)); }
          if (E.toca && !tuvo) K.vibra(70); tuvo = !!E.toca; k1 = null;
          var a = el('div'), tx = el('div'), m = el('div'), pie = el('div'), u = K.boton('¡Última!', function () { K.di({ t: 'ultima' }); }), p = K.boton('', function () { K.di({ t: 'pilla' }); }, 'claro'), d = el('div'), s = el('h2'), q = el('p');
          a.id = 'caArriba'; a.className = E.toca ? 'toca' : ''; m.id = 'caTope'; s.id = 'caTurno'; q.id = 'caFig'; u.id = 'caUltima'; p.id = 'caPilla'; d.id = 'caMano'; pie.id = 'caPie'; u.style.display = p.style.display = 'none'; tx.appendChild(s); tx.appendChild(q); a.appendChild(m); a.appendChild(tx);
          if (elige != null) {
            d.className = 'elige'; FIG.forEach(function (n, i) { var b = el('button'), k = document.createElement('canvas'); k.width = k.height = 160; k.style.cssText = 'width:64px;height:64px;pointer-events:none'; figura(k.getContext('2d'), i, 80, 80, 62); b.appendChild(k); b.setAttribute('aria-label', n); b.onclick = function () { K.di({ t: 'carta', i: elige, p: i }); }; d.appendChild(b); });
            K.pon(a, el('h2', '¿Qué figura manda ahora?'), d, K.boton('Volver', function () { elige = null; K.repinta(); }, 'claro')); pie.appendChild(u); pie.appendChild(p); K.$('m').appendChild(pie); return alDia(E);
          }
          var pocas = E.mano.length <= 8; if (pocas) d.className = 'pocas';
          E.mano.slice().sort(function (x, y) { return (x[1] < 0 ? 9 : x[1]) - (y[1] < 0 ? 9 : y[1]) || (typeof x[2] === 'number' ? x[2] : 20) - (typeof y[2] === 'number' ? y[2] : 20); }).forEach(function (x) {
            var b = el('button'), si = E.toca && E.sirven.indexOf(x[0]) >= 0; b.appendChild(lienzo(x[1], x[2], pocas ? 104 : 82)); b.setAttribute('aria-label', (x[1] < 0 ? '' : FIG[x[1]] + ' ') + x[2]); b.className = E.toca ? si ? 'si' : 'no' : ''; b.disabled = !si;
            b.onclick = function () { if (x[1] < 0) { elige = x[0]; return K.repinta(); } K.di({ t: 'carta', i: x[0] }); }; d.appendChild(b);
          });
          pie.appendChild(u); pie.appendChild(p); if (E.toca) pie.appendChild(K.boton(E.robo ? 'Pasar' : 'Robar una carta', function () { K.di({ t: E.robo ? 'pasa' : 'roba' }); }, 'claro')); K.pon(a, d, pie); alDia(E);
        }
      };
    }
  });
})();
