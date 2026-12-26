// Pichanga: pantalla de la TV y control del celular
JUEGO('pichanga', {
  tv: function (T) {
    var c = T.c, W, H, U, cx, cy, F, suave = {}, bola = null, gira = 0, kAnt = null, fon = null, papel = [], EQ = ['#ff8a2a', '#ffffff'], NOM = ['Naranjos', 'Blancos'];
    function px(x) { return cx + x * U; } function py(y) { return cy + y * U; }
    function cancha() {
      if (fon && fon.width === W && fon.height === H) return c.drawImage(fon, 0, 0);
      fon = document.createElement('canvas'); fon.width = W; fon.height = H; var g = fon.getContext('2d'), i, z = H * .007, l = px(-1.6), a = py(-.8), w = 3.2 * U, h = 1.6 * U;
      g.fillStyle = '#2f7d46'; g.fillRect(0, 0, W, H); for (i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#3f9a56' : '#48a861'; g.fillRect(l + i * w / 10, a, w / 10 + 1, h); }
      g.strokeStyle = '#fff6e3'; g.lineWidth = z; g.strokeRect(l, a, w, h); g.beginPath(); g.moveTo(cx, a); g.lineTo(cx, a + h); g.stroke(); g.beginPath(); g.arc(cx, cy, U * .28, 0, 7); g.stroke(); g.fillStyle = '#fff6e3'; g.beginPath(); g.arc(cx, cy, z * 1.4, 0, 7); g.fill();
      [-1, 1].forEach(function (s) {
        g.strokeStyle = '#fff6e3'; g.lineWidth = z; g.strokeRect(px(s * 1.6) - (s > 0 ? U * .38 : 0), py(-.56), U * .38, U * 1.12);
        var x = s > 0 ? px(1.6) : px(-1.6) - U * .13, k; g.fillStyle = 'rgba(42,20,32,.45)'; g.fillRect(x, py(-.42), U * .13, U * .84); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = z * .35; for (k = 1; k < 14; k++) { g.beginPath(); g.moveTo(x, py(-.42 + k * .06)); g.lineTo(x + U * .13, py(-.42 + k * .06)); g.stroke(); } for (k = 1; k < 3; k++) { g.beginPath(); g.moveTo(x + k * U * .043, py(-.42)); g.lineTo(x + k * U * .043, py(.42)); g.stroke(); }
        g.lineJoin = 'round'; g.strokeStyle = TINTA; g.lineWidth = z * 2.6; g.strokeRect(x, py(-.42), U * .13, U * .84); g.strokeStyle = EQ[s > 0 ? 1 : 0]; g.lineWidth = z * 1.3; g.strokeRect(x, py(-.42), U * .13, U * .84);
      });
      c.drawImage(fon, 0, 0);
    }
    function anillo(x, y, s, q) { c.lineWidth = s * .34; c.strokeStyle = TINTA; c.beginPath(); c.ellipse(x, y, s * 1.3, s * .5, 0, 0, 7); c.stroke(); c.lineWidth = s * .2; c.strokeStyle = EQ[q]; c.stroke(); }
    function pelota(x, y, r) {
      c.fillStyle = 'rgba(42,20,32,.3)'; c.beginPath(); c.ellipse(x, y + r * .9, r, r * .4, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.strokeStyle = TINTA; c.lineWidth = r * .22; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      c.save(); c.clip(); c.fillStyle = TINTA; for (var i = 0; i < 6; i++) { var a = gira + i * 1.257, d = i ? r * .85 : 0; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * .3, 0, 7); c.fill(); } c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
    }
    function arquero(x, y, s, q) { // un guante grande
      c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineWidth = s * .16; c.strokeStyle = TINTA; c.fillStyle = 'rgba(42,20,32,.25)'; c.beginPath(); c.ellipse(0, s * .8, s, s * .35, 0, 0, 7); c.fill(); c.fillStyle = EQ[q];
      for (var i = 0; i < 4; i++) { c.beginPath(); c.arc((i - 1.5) * s * .42, -s * .75, s * .26, Math.PI, 0); c.lineTo((i - 1.5) * s * .42 + s * .26, 0); c.lineTo((i - 1.5) * s * .42 - s * .26, 0); c.closePath(); c.fill(); c.stroke(); }
      c.beginPath(); c.arc(0, s * .15, s * .82, 0, 7); c.fill(); c.stroke(); c.fillStyle = TINTA; c.beginPath(); c.arc(-s * .28, s * .05, s * .1, 0, 7); c.arc(s * .28, s * .05, s * .1, 0, 7); c.fill(); c.lineWidth = s * .1; c.beginPath(); c.arc(0, s * .25, s * .24, .3, Math.PI - .3); c.stroke(); c.restore();
    }
    function marcador(E) {
      var h = H * .075, w = H * .11, y = H * .035, x = W * .95 - w * 3.1; c.lineWidth = H * .006; c.strokeStyle = TINTA; c.textAlign = 'center'; c.font = h * .82 + 'px T,sans-serif';
      [0, 1].forEach(function (q) { c.fillStyle = EQ[q]; c.beginPath(); c.rect(x + q * w * 2.1, y, w, h); c.fill(); c.stroke(); c.fillStyle = TINTA; c.fillText(E.goles[q], x + q * w * 2.1 + w / 2, y + h * .8); });
      c.fillStyle = TINTA; c.beginPath(); c.rect(x + w, y, w * 1.1, h); c.fill(); c.stroke(); c.fillStyle = F && F.q <= 10 ? '#ffc928' : '#fff6e3'; c.fillText(F ? F.q : '', x + w * 1.55, y + h * .8);
    }
    return {
      titulo: function (E) { return 'Pichanga · partido ' + E.ronda + ' de ' + E.rondas; },
      fase: function (E) { if (E.fase === 'cuenta') { T.borraCuadro(); papel = []; } if (E.fase !== 'gol' && E.fase !== 'finRonda') { suave = {}; bola = null; } },
      dibuja: function (t, dt) {
        W = T.W(); H = T.H(); U = Math.min(W * .435 / 1.6, H * .355 / .8); cx = W / 2; cy = H * .505; F = T.F(); var E = T.E(), f = E.fase, k = 1 - Math.exp(-dt * 22), s = U * .1, cosas = [], eq = {}; cancha(); marcador(E); if (!F) return '';
        E.equipos.forEach(function (p) { eq[p[0]] = p[1]; }); if (kAnt !== null && F.k !== kAnt) SON.golpe(.5); kAnt = F.k;
        if (!bola) bola = { x: F.b[0], y: F.b[1] }; var ax = bola.x; bola.x += (F.b[0] - bola.x) * k; bola.y += (F.b[1] - bola.y) * k; gira += (bola.x - ax) * 14; cosas.push({ y: bola.y - .02, f: function () { pelota(px(bola.x), py(bola.y), U * .062); } });
        F.a.forEach(function (y, q) { cosas.push({ y: y, f: function () { arquero(px((q ? 1 : -1) * 1.5), py(y), U * .075, q); } }); });
        F.l.forEach(function (p) {
          var q = suave[p[0]] || (suave[p[0]] = { x: p[1], y: p[2], m: p[3], r: 0 }), bx = q.x, by = q.y; q.x += (p[1] - q.x) * k; q.y += (p[2] - q.y) * k; q.m += (p[3] - q.m) * .2; q.r += (Math.min(1, Math.hypot(q.x - bx, q.y - by) / Math.max(dt, .001) * 1.4) - q.r) * .2;
          cosas.push({ y: q.y, f: function () {
            var x = px(q.x), y = py(q.y) + s * .45, fiesta = (f === 'gol' && eq[p[0]] === E.hizo) || (f === 'finRonda' && eq[p[0]] === E.gano); anillo(x, y, s, eq[p[0]]);
            if (f === 'pelea') { c.fillStyle = EQ[eq[p[0]]]; c.strokeStyle = TINTA; c.lineWidth = s * .12; c.save(); c.translate(x + p[3] * s * 1.75, y + p[4] * s * 1.1); c.rotate(Math.atan2(p[4], p[3])); c.beginPath(); c.moveTo(s * .4, 0); c.lineTo(-s * .2, -s * .3); c.lineTo(-s * .2, s * .3); c.closePath(); c.fill(); c.stroke(); c.restore(); }
            luchador(c, x, y - (fiesta ? Math.abs(Math.sin(t * 7 + p[0])) * s * .8 : p[5] ? s * .25 : 0), s, COLORES[p[0]], { t: t, mira: q.m, anda: q.r, empuja: fiesta || p[5], triste: f === 'finRonda' && E.gano >= 0 && !fiesta }); T.nombre(T.jug(p[0]).nombre, x, y - s * 2.75, H * .028);
          } });
        });
        cosas.sort(function (a, b) { return a.y - b.y; }).forEach(function (o) { o.f(); });
        if (f === 'gol' && !papel.length && T.desde(t) < .3) for (var i = 0; i < 40; i++) papel.push({ x: px(E.hizo ? -1.6 : 1.6), y: cy, vx: (E.hizo ? 1 : -1) * Math.random() * W * .5, vy: (Math.random() - .8) * H * .9, c: COLORES[i % 6], g: Math.random() * 6 }); if (f !== 'gol') papel = [];
        papel.forEach(function (z) { z.vy += H * .9 * dt; z.x += z.vx * dt; z.y += z.vy * dt; z.g += dt * 7; c.save(); c.translate(z.x, z.y); c.rotate(z.g); c.fillStyle = z.c; c.fillRect(-H * .009, -H * .006, H * .018, H * .012); c.restore(); });
        if (f === 'cuenta') return Math.ceil(T.resta(t)) || ''; if (f === 'pelea' && T.desde(t) < .8) return '¡A jugar!';
        if (f === 'gol') return E.autor < 0 ? '¡Gol!' : E.contra ? '¡Autogol de ' + T.jug(E.autor).nombre + '!' : '¡Gol de ' + T.jug(E.autor).nombre + '!'; return f === 'finRonda' ? (E.gano < 0 ? '¡Empate!' : '¡Ganan los ' + NOM[E.gano] + '!') : '';
      },
      suena: function (a, b) { if (a.fase === b.fase) return; if (b.fase === 'pelea') SON.gong(); else if (b.fase === 'gol') { if (b.contra) SON.mentira(); else SON.verdad(); } else if (b.fase === 'finRonda') SON.ronda(); }
    };
  },
  control: function (K) {
    var el = K.el;
    function equipo(E) { return E.equipos.filter(function (p) { return p[0] === E.yo; })[0]; }
    return {
      fija: true,
      siempre: function (E) { if (E.fase === 'gol' && this.antes !== 'gol') { var q = equipo(E); K.vibra(q && q[1] === E.hizo ? [80, 50, 80, 50, 160] : 60); } this.antes = E.fase; },
      clave: function (E) { return !equipo(E) ? 'fuera' + E.ronda : (E.fase === 'finRonda' ? 'fin' : 'control') + E.ronda; },
      pinta: function () {
        var E = K.E(), q = equipo(E); if (!q) return K.pon(K.centro(K.foto(), el('h2', 'Entras en el próximo partido')));
        if (E.fase === 'finRonda') { var g = E.gano === q[1], e = E.gano < 0; return K.pon(K.centro(K.foto({ triste: !g && !e }), el('h1', g ? '¡Ganaron!' : e ? 'Empate' : 'Perdieron'), el('p', g ? '+3 puntos, y 1 más por cada gol tuyo.' : e ? '+1 punto, y 1 más por cada gol tuyo.' : 'Solo sumas 1 por cada gol tuyo.'))); }
        var d = el('div'), z = palanca(K, COLORES[E.yo]), p = el('div', q[1] ? '← Blancos, ataca a la izquierda' : 'Naranjos, ataca a la derecha →'), b = el('button', '¡Chutea!'); d.id = 'pelea'; p.id = 'poder'; b.id = 'emb'; b.style.background = q[1] ? '#fff' : '#ff8a2a'; z.appendChild(p); d.appendChild(z); d.appendChild(b); K.pon(d);
        b.onpointerdown = function (e) { e.preventDefault(); if (b.disabled || K.E().fase !== 'pelea') return; K.di({ t: 'embiste' }); K.vibra(30); b.disabled = true; setTimeout(function () { b.disabled = false; }, 800); };
      }
    };
  }
});
