// Papa caliente: pantalla de la TV y control del celular
JUEGO('papa', {
  tv: function (T) {
    var c = T.c, W, H, U, cx, cy, F, suave = {}, kAnt = null, mechaT = 0, boom = 0, trozos = [], fon = null;
    function px(x) { return cx + x * U; } function py(y) { return cy + y * U; }
    function plaza() { // pasto, reja y flores: se dibuja una vez
      if (fon && fon.width === W && fon.height === H) return c.drawImage(fon, 0, 0);
      fon = document.createElement('canvas'); fon.width = W; fon.height = H; var g = fon.getContext('2d'), i, x0 = px(-1.6), y0 = py(-.82), w = 3.2 * U, h = 1.64 * U;
      g.fillStyle = '#3f8f4f'; g.fillRect(0, 0, W, H); g.fillStyle = '#48a05a'; for (i = 0; i < 16; i += 2) g.fillRect(i * W / 16, 0, W / 16, H);
      g.fillStyle = '#c98a4b'; g.strokeStyle = TINTA; g.lineWidth = H * .008; g.beginPath(); g.rect(x0 - U * .05, y0 - U * .05, w + U * .1, h + U * .1); g.fill(); g.stroke();
      g.fillStyle = '#e3b06f'; g.fillRect(x0, y0, w, h); g.fillStyle = 'rgba(168,98,47,.28)'; for (i = 0; i < 70; i++) { var a = Math.sin(i * 91.7) * .5 + .5, b = Math.sin(i * 47.3 + 2) * .5 + .5; g.beginPath(); g.ellipse(x0 + a * w, y0 + b * h, U * .03, U * .013, 0, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(255,246,227,.55)'; g.lineWidth = H * .006; g.beginPath(); g.ellipse(cx, cy, U * .42, U * .32, 0, 0, 7); g.stroke();
      c.drawImage(fon, 0, 0);
    }
    function papa(x, y, s, t, apuro) {
      var late = 1 + Math.sin(t * (6 + apuro * 26)) * (.05 + apuro * .1); c.save(); c.translate(x, y); c.scale(late, late); c.lineJoin = c.lineCap = 'round'; c.lineWidth = s * .13; c.strokeStyle = TINTA;
      c.beginPath(); c.moveTo(0, -s * .8); c.quadraticCurveTo(s * .1, -s * 1.25, s * .5, -s * 1.3); c.stroke();
      var k = s * (.24 + Math.abs(Math.sin(t * 31)) * .16); c.fillStyle = '#ffc928'; c.beginPath(); for (var i = 0; i < 10; i++) { var r = i % 2 ? k * .5 : k * 1.3, a = i * .628 + t * 5; c.lineTo(s * .5 + Math.cos(a) * r, -s * 1.3 + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = s * .07; c.stroke();
      c.lineWidth = s * .13; c.fillStyle = apuro > .55 && Math.sin(t * 22) > 0 ? '#e8442e' : '#c98a4b'; c.beginPath(); c.ellipse(0, 0, s, s * .78, -.25, 0, 7); c.fill(); c.stroke();
      c.fillStyle = 'rgba(42,20,32,.4)'; [[-.5, -.2], [.35, .3], [-.15, .42], [.45, -.28]].forEach(function (q) { c.beginPath(); c.arc(q[0] * s, q[1] * s, s * .07, 0, 7); c.fill(); });
      c.fillStyle = TINTA; c.beginPath(); c.arc(-s * .22, -s * .02, s * .1, 0, 7); c.arc(s * .2, -s * .06, s * .1, 0, 7); c.fill(); c.lineWidth = s * .08; c.beginPath(); c.arc(0, s * .24, s * .13, Math.PI, 0); c.stroke(); c.restore();
    }
    function arbol(x, y, s) {
      c.lineWidth = H * .006; c.strokeStyle = TINTA; c.fillStyle = 'rgba(42,20,32,.25)'; c.beginPath(); c.ellipse(x, y + s * .35, s * 1.1, s * .5, 0, 0, 7); c.fill();
      c.fillStyle = '#a8622f'; c.beginPath(); c.rect(x - s * .2, y - s * .9, s * .4, s * 1.2); c.fill(); c.stroke();
      c.fillStyle = '#1fa35b'; [[-.55, -1.25, .6], [.55, -1.25, .6], [0, -1.8, .75]].forEach(function (q) { c.beginPath(); c.arc(x + q[0] * s, y + q[1] * s, q[2] * s, 0, 7); c.fill(); c.stroke(); });
      c.beginPath(); c.arc(x, y - s * 1.35, s * .62, 0, 7); c.fill();
    }
    return {
      titulo: 'Papa caliente',
      fase: function (E) { if (E.fase === 'cuenta') { suave = {}; trozos = []; boom = 0; T.borraCuadro(); } },
      dibuja: function (t, dt) {
        W = T.W(); H = T.H(); U = Math.min(W * .45 / 1.6, H * .355 / .82); cx = W / 2; cy = H * .51; F = T.F(); var E = T.E(), f = E.fase, k = 1 - Math.exp(-dt * 20), cosas = [], s = U * .1; plaza(); if (!F) return '';
        if (kAnt !== null && F.k !== kAnt) { SON.paso(); } kAnt = F.k;
        if (f === 'pelea') { mechaT -= dt; if (mechaT <= 0) { SON.mecha(); mechaT = .62 - F.a * .5; } }
        E.arboles.forEach(function (o) { cosas.push({ y: o[1], f: function () { arbol(px(o[0]), py(o[1]), U * .15); } }); });
        F.l.forEach(function (p) {
          var q = suave[p[0]]; if (!q) q = suave[p[0]] = { x: p[1], y: p[2], m: 0, r: 0 }; var ax = q.x, ay = q.y; q.x += (p[1] - q.x) * k; q.y += (p[2] - q.y) * k; q.m += (p[3] - q.m) * .2; q.r += (Math.min(1, Math.hypot(q.x - ax, q.y - ay) / Math.max(dt, .001) * 1.4) - q.r) * .2;
          cosas.push({ y: q.y, f: function () {
            var x = px(q.x), y = py(q.y) + s * .5, tiene = f === 'pelea' && p[0] === F.p, pierde = f === 'finRonda' && p[0] === E.pierde;
            c.fillStyle = 'rgba(42,20,32,.25)'; c.beginPath(); c.ellipse(x, y, s * 1.1, s * .42, 0, 0, 7); c.fill();
            if (tiene) { c.strokeStyle = '#e8442e'; c.lineWidth = H * .009; c.beginPath(); c.ellipse(x, y, s * 1.45, s * .6, 0, 0, 7); c.stroke(); }
            if (p[4]) { c.strokeStyle = 'rgba(255,246,227,.8)'; c.lineWidth = H * .005; for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - q.m * s * 1.4, y - s * (.4 + i * .6)); c.lineTo(x - q.m * s * 2.4, y - s * (.4 + i * .6)); c.stroke(); } }
            luchador(c, x, y - (f === 'finRonda' && !pierde ? Math.abs(Math.sin(t * 6 + p[0])) * s * .7 : 0), s, COLORES[p[0]], { t: t, mira: q.m, anda: q.r, empuja: tiene || (f === 'finRonda' && !pierde), triste: pierde });
            if (pierde) { c.fillStyle = 'rgba(42,20,32,.5)'; c.beginPath(); c.ellipse(x, y - s * .9, s * .8, s * .6, 0, 0, 7); c.fill(); }
            T.nombre(T.jug(p[0]).nombre, x, y - s * (tiene ? 4.6 : 2.75), H * .03);
            if (tiene) papa(x, y - s * 3.2, s * .8, t, F.a);
          } });
        });
        cosas.sort(function (a, b) { return a.y - b.y; }).forEach(function (o) { o.f(); });
        if (f === 'finRonda' && !boom) { boom = t; var g = suave[E.pierde]; if (g) for (var i = 0; i < 26; i++) { var a = Math.random() * 6.3, v = H * (.2 + Math.random() * .6); trozos.push({ x: px(g.x), y: py(g.y) - s * 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - H * .25, r: s * (.12 + Math.random() * .22), c: i % 3 ? '#ffe08a' : '#c98a4b' }); } }
        if (boom && t - boom < .35 && suave[E.pierde]) { var e = (t - boom) / .35; c.fillStyle = 'rgba(255,201,40,' + (1 - e) + ')'; c.beginPath(); c.arc(px(suave[E.pierde].x), py(suave[E.pierde].y) - s, H * .32 * e, 0, 7); c.fill(); }
        trozos = trozos.filter(function (z) { z.vy += H * 1.5 * dt; z.x += z.vx * dt; z.y += z.vy * dt; c.fillStyle = z.c; c.strokeStyle = TINTA; c.lineWidth = H * .003; c.beginPath(); c.arc(z.x, z.y, z.r, 0, 7); c.fill(); c.stroke(); return z.y < H * 1.1; });
        if (f === 'cuenta') return Math.ceil(T.resta(t)) || '';
        if (f === 'pelea' && T.desde(t) < .9) return '¡Corran!';
        return f === 'finRonda' && T.desde(t) > .25 ? '¡Puré de ' + T.jug(E.pierde).nombre + '!' : '';
      },
      suena: function (a, b) { if (a.fase !== b.fase) { if (b.fase === 'pelea') SON.gong(); else if (b.fase === 'finRonda') SON.explota(1); } }
    };
  },
  control: function (K) {
    var el = K.el;
    return {
      fija: true,
      siempre: function (E) { var p = K.$('poder'), t = E.fase === 'pelea' && E.papa === E.yo; if (p && p.tiene !== t) { if (t) K.vibra([70, 40, 70]); p.tiene = t; p.textContent = t ? '¡Tienes la papa! Pásala' : 'Arranca'; K.$('zona').style.background = t ? '#e8442e' : ''; p.style.color = t ? '#fff6e3' : ''; } },
      clave: function (E) { var d = E.juegan.indexOf(E.yo) >= 0; return !d ? 'fuera' + E.ronda : E.fase === 'finRonda' ? 'fin' + E.ronda : 'control'; },
      pinta: function () {
        var E = K.E(); if (E.juegan.indexOf(E.yo) < 0) return K.pon(K.centro(K.foto(), el('h2', 'Entras en la próxima ronda')));
        if (E.fase === 'finRonda') { var mal = E.pierde === E.yo; K.vibra(mal ? 400 : 40); return K.pon(K.centro(K.foto({ triste: mal }), el('h1', mal ? '¡Pum!' : '¡Te salvaste!'), el('p', mal ? 'Te explotó la papa.' : '+1 punto'))); }
        var d = el('div'), z = palanca(K, COLORES[E.yo]), p = el('div'), b = el('button', '¡Salta!'); d.id = 'pelea'; p.id = 'poder'; p.setAttribute('role', 'status'); b.id = 'emb'; z.appendChild(p); d.appendChild(z); d.appendChild(b); K.pon(d); this.siempre(E);
        b.onpointerdown = function (e) { e.preventDefault(); if (b.disabled || K.E().fase !== 'pelea') return; K.di({ t: 'embiste' }); K.vibra(30); b.disabled = true; setTimeout(function () { b.disabled = false; }, 2600); };
      }
    };
  }
});
