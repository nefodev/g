// Defensa de la nave: pantalla de la TV y mando del celular
JUEGO('nave', {
  tv: function (T) {
    var c = T.c, W, H, U, CX, CY, pos = {}, ang = {}, visto = 0, efectos = [], sacude = 0, flash = 0, estrellas = [], i;
    for (i = 0; i < 90; i++) estrellas.push([Math.random(), Math.random(), .5 + Math.random() * 1.6]);
    function X(x) { return CX + x * U; } function Y(y) { return CY + y * U; }
    function fondo(t) {
      c.fillStyle = '#151b41'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#1d2554'; c.beginPath(); c.ellipse(W * .2, H * .25, W * .3, H * .22, -.4, 0, 7); c.fill(); c.beginPath(); c.ellipse(W * .82, H * .75, W * .28, H * .24, -.4, 0, 7); c.fill();
      estrellas.forEach(function (e, i) { c.fillStyle = i % 9 ? '#cfd6ff' : '#ffc928'; c.globalAlpha = .45 + .45 * Math.sin(t * 1.5 + i); c.beginPath(); c.arc(e[0] * W, e[1] * H, e[2] * H / 720, 0, 7); c.fill(); }); c.globalAlpha = 1;
      c.fillStyle = '#ff9d6e'; c.beginPath(); c.arc(W * .08, H * .8, H * .1, 0, 7); c.fill(); c.strokeStyle = '#ffd1b8'; c.lineWidth = H * .012; c.beginPath(); c.ellipse(W * .08, H * .8, H * .16, H * .035, -.3, 0, 7); c.stroke();
    }
    function nave(t, v, tope) {
      var r = U * .15; c.save(); c.translate(X(0), Y(0)); c.lineWidth = r * .09; c.strokeStyle = TINTA; c.lineJoin = 'round';
      c.save(); c.rotate(t * .15); for (var i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.fillStyle = i % 2 ? '#e8442e' : '#ffc928'; c.beginPath(); c.arc(r * .95, 0, r * .2, 0, 7); c.fill(); c.stroke(); } c.restore();
      c.fillStyle = flash > 0 ? '#ff9d8c' : '#fff6e3'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
      c.fillStyle = 'rgba(42,20,32,.14)'; c.beginPath(); c.arc(0, 0, r * .95, .1, Math.PI * .9); c.arc(0, -r * .3, r * .95, Math.PI * .8, .2, true); c.fill();
      c.fillStyle = '#7fd4f0'; c.beginPath(); c.arc(0, 0, r * .6, 0, 7); c.fill(); c.stroke();
      c.fillStyle = TINTA; var mal = v <= tope * .3; [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(k * r * .2, -r * .06, r * .06, r * (mal ? .12 : .09), 0, 0, 7); c.fill(); }); c.lineWidth = r * .06; c.beginPath(); if (mal) c.arc(0, r * .32, r * .13, Math.PI * 1.1, Math.PI * 1.9); else c.arc(0, r * .1, r * .16, .2, Math.PI - .2); c.stroke();
      c.strokeStyle = TINTA; c.lineWidth = r * .05; for (i = 0; i < (tope - v) / 2 - .5; i++) { var a = i * 1.35 + .5; c.beginPath(); c.moveTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95); c.lineTo(Math.cos(a + .1) * r * .8, Math.sin(a + .1) * r * .8); c.lineTo(Math.cos(a - .06) * r * .68, Math.sin(a - .06) * r * .68); c.stroke(); }
      c.restore();
    }
    function roca(tipo, k, x, y, hp, t) {
      var r = U * { roca: .055, grande: .1, hierro: .065, gigante: .24, reparo: .06 }[tipo], i, a, q; c.save(); c.translate(x, y); c.lineWidth = Math.max(2, r * .1); c.strokeStyle = TINTA; c.lineJoin = 'round';
      if (tipo === 'reparo') { c.rotate(Math.sin(t * 3) * .3); c.fillStyle = '#1fa35b'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(-r * .18, -r * .6, r * .36, r * 1.2); c.fillRect(-r * .6, -r * .18, r * 1.2, r * .36); c.restore(); return; }
      c.rotate((k % 2 ? 1 : -1) * t * (tipo === 'gigante' ? .2 : .9) + k); var n = tipo === 'hierro' ? 16 : 10;
      c.fillStyle = tipo === 'hierro' ? '#a9b8c9' : tipo === 'gigante' ? '#9b5fc0' : tipo === 'grande' ? '#c07a4a' : '#d99a62'; c.beginPath();
      for (i = 0; i < n; i++) { a = i / n * Math.PI * 2; q = tipo === 'hierro' ? (i % 2 ? .82 : 1.22) : .88 + .2 * Math.abs(Math.sin(k * 3.1 + i * 2.3)); c.lineTo(Math.cos(a) * r * q, Math.sin(a) * r * q); } c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(42,20,32,.25)'; [[.35, .2, .22], [-.35, -.25, .27], [-.1, .5, .15]].forEach(function (h) { c.beginPath(); c.arc(h[0] * r, h[1] * r, h[2] * r, 0, 7); c.fill(); });
      if (tipo === 'hierro') { c.strokeStyle = '#fff'; c.lineWidth = r * .14; c.beginPath(); c.arc(0, 0, r * .55, 3.5, 4.6); c.stroke(); }
      c.restore();
      if (tipo === 'gigante') { // cara enojada y barra de resistencia
        c.fillStyle = '#fff'; c.strokeStyle = TINTA; c.lineWidth = r * .05; [-1, 1].forEach(function (z) { c.beginPath(); c.arc(x + z * r * .33, y - r * .08, r * .19, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.fillStyle = TINTA; c.beginPath(); c.arc(x + z * r * .28, y - r * .04, r * .08, 0, 7); c.fill(); c.lineWidth = r * .09; c.beginPath(); c.moveTo(x + z * r * .58, y - r * .4); c.lineTo(x + z * r * .16, y - r * .24); c.stroke(); c.lineWidth = r * .05; }); c.lineWidth = r * .08; c.beginPath(); c.arc(x, y + r * .55, r * .24, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
        c.fillStyle = TINTA; c.fillRect(x - r, y - r * 1.4, r * 2, r * .18); c.fillStyle = '#e8442e'; c.fillRect(x - r * .96, y - r * 1.37, r * 1.92 * hp, r * .12);
      }
    }
    function pod(n, a, esc) {
      var x = X(Math.cos(a) * .29), y = Y(Math.sin(a) * .29), r = U * .045, col = COLORES[n]; c.lineJoin = c.lineCap = 'round';
      if (esc) { var baja = esc === 2; c.strokeStyle = col; c.globalAlpha = baja ? .1 : .35; c.lineWidth = U * .075; c.beginPath(); c.arc(X(0), Y(0), U * .37, a - .36, a + .36); c.stroke(); c.globalAlpha = baja ? .3 : 1; c.strokeStyle = TINTA; c.lineWidth = U * .036; c.beginPath(); c.arc(X(0), Y(0), U * .38, a - .38, a + .38); c.stroke(); c.strokeStyle = col; c.lineWidth = U * .022; c.beginPath(); c.arc(X(0), Y(0), U * .38, a - .38, a + .38); c.stroke(); c.globalAlpha = 1; }
      c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = TINTA; c.lineWidth = r * .22; if (!esc) { c.fillStyle = '#cfd6ff'; c.beginPath(); c.rect(r * .4, -r * .3, r * 1.35, r * .6); c.fill(); c.stroke(); } c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke(); c.restore();
      c.fillStyle = ROBOTS[col] ? '#cfd8e8' : '#ffd9b0'; c.beginPath(); c.arc(x, y, r * .62, 0, 7); c.fill(); c.fillStyle = TINTA; c.beginPath(); c.arc(x, y - r * .1, r * .62, Math.PI * 1.1, Math.PI * 1.9); c.fill(); [-1, 1].forEach(function (k) { c.beginPath(); c.arc(x + k * r * .22, y + r * .1, r * .1, 0, 7); c.fill(); });
      T.nombre(T.jug(n).nombre, x, y + r * 2.1, H * .025);
    }
    function suaviza(k, x, y, f) { var q = pos[k]; if (!q) return pos[k] = { x: x, y: y, u: 1 }; q.x += (x - q.x) * f; q.y += (y - q.y) * f; q.u = 1; return q; }
    return {
      titulo: function (E) { return 'Defensa de la nave · oleada ' + E.ronda + ' de ' + E.rondas; },
      fase: function (E) { if (E.fase === 'cuenta') { if (E.ronda === 1) { visto = 0; ang = {}; } pos = {}; efectos = []; T.borraCuadro(); } },
      dibuja: function (t, dt) {
        W = T.W(); H = T.H(); U = Math.min(W / 3.2, H / 1.8); CX = W / 2; CY = H / 2; var E = T.E(), F = T.F(), f = E.fase, r = T.resta(t), k = 1 - Math.exp(-dt * 24), i;
        sacude = Math.max(0, sacude - dt * 2.5); flash = Math.max(0, flash - dt * 3); fondo(t); c.save(); c.translate(Math.sin(t * 90) * sacude * H * .012, Math.cos(t * 77) * sacude * H * .012);
        c.strokeStyle = 'rgba(207,214,255,.22)'; c.lineWidth = H * .003; c.setLineDash([H * .012, H * .012]); c.beginPath(); c.arc(X(0), Y(0), U * .29, 0, 7); c.stroke(); c.setLineDash([]);
        nave(t, F ? F.v : E.vida, E.tope);
        if (F && F.p) {
          for (i in pos) pos[i].u = 0;
          F.b.forEach(function (b) { if (!pos[b[0]]) SON.laser(); var q = suaviza(b[0], b[2], b[3], k); c.strokeStyle = COLORES[b[1]]; c.lineWidth = U * .02; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(q.x), Y(q.y)); c.lineTo(X(q.x - Math.cos(b[4]) * .05), Y(q.y - Math.sin(b[4]) * .05)); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = U * .008; c.stroke(); });
          F.m.forEach(function (m) { var q = suaviza(m[0], m[2], m[3], k); roca(m[1], m[0], X(q.x), Y(q.y), m[4], t); });
          for (i in pos) if (!pos[i].u) delete pos[i];
          F.p.forEach(function (p) { var a = ang[p[0]]; if (a == null) a = p[1]; a += Math.atan2(Math.sin(p[1] - a), Math.cos(p[1] - a)) * k; ang[p[0]] = a; pod(p[0], a, p[2]); });
          F.e.forEach(function (e) {
            if (e[0] <= visto) return; visto = e[0]; var g = e[1]; efectos.push({ g: g, x: e[2], y: e[3], n: e[4], v: 0 });
            if (g === 'pum') SON.explota(); else if (g === 'gran') { SON.explota(1); sacude = 1; } else if (g === 'escudo' || g === 'rebota') SON.metal(); else if (g === 'reparo') SON.poder(); else if (g === 'choque') { SON.explota(1); sacude = 1; flash = 1; }
          });
        }
        efectos = efectos.filter(function (e) {
          e.v += dt * (e.g === 'gran' ? .8 : 2); if (e.v > 1) return false; var x = X(e.x), y = Y(e.y), g = { pum: .1, toque: .035, rebota: .04, escudo: .08, reparo: .12, choque: .14, gran: .5 }[e.g] * U; c.globalAlpha = 1 - e.v;
          c.strokeStyle = e.g === 'reparo' ? '#5fe08f' : e.g === 'escudo' ? COLORES[e.n] : '#ffc928'; c.lineWidth = g * .22 * (1 - e.v) + 1; c.beginPath(); c.arc(x, y, g * (.3 + e.v), 0, 7); c.stroke();
          if (e.g !== 'reparo') for (var a = 0; a < 6.2; a += .8) { c.fillStyle = a % 1.6 < .8 ? '#e8442e' : '#fff6e3'; c.beginPath(); c.arc(x + Math.cos(a + e.x * 9) * g * (.4 + e.v * 1.3), y + Math.sin(a + e.x * 9) * g * (.4 + e.v * 1.3), g * .16 * (1 - e.v), 0, 7); c.fill(); } c.globalAlpha = 1; return true;
        });
        c.restore();
        for (i = 0; i < E.tope; i++) forma(c, 2, W * .965 - (E.tope - 1 - i) * H * .05, H * .058, H * .018, i < E.vida ? '#e8442e' : '#3a4274'); // la vida de la nave
        if (f === 'cuenta') { if (E.ronda === 2) T.nombre('¡Cuidado con los de hierro! Solo los para un escudo', W / 2, H * .83, H * .045); else if (E.ronda === 1) T.nombre('Repártanse: unos disparan y otros cubren con el escudo', W / 2, H * .83, H * .045); else if (E.ronda === E.rondas) T.nombre('Última oleada: viene uno gigante', W / 2, H * .83, H * .045); return r > 1.2 ? 'Oleada ' + E.ronda : '¡Atentos!'; }
        return f === 'pausa' ? '¡Oleada superada!' : '';
      },
      suena: function (a, b) { if (a.fase === b.fase) return; if (b.fase === 'cuenta') SON.alarma(); else if (b.fase === 'pausa') SON.ronda(); }
    };
  },
  control: function (K) {
    var el = K.el, E, vida = null, fuego = false;
    function dispara(v) { if (fuego === v) return; fuego = v; K.di({ t: 'fuego', v: v ? 1 : 0 }); }
    function estado() {
      var b = K.$('barraVida'); if (vida != null && E.vida < vida) K.vibra(250); vida = E.vida; if (!b) return;
      b.style.width = E.vida / E.tope * 100 + '%'; b.className = E.vida <= E.tope * .3 ? 'poca' : '';
      var m = K.$('modo'), d = K.$('fuego'), esc = E.modo === 'escudo'; m.textContent = esc ? 'Ser torreta' : 'Ser escudo'; d.disabled = esc; d.textContent = esc ? 'Cubriendo' : 'Disparar'; if (esc) dispara(false);
    }
    return {
      fija: true, // la pantalla solo cambia con su clave: no se suelta la palanca
      siempre: function () { E = K.E(); estado(); },
      clave: function (E) { return E.dentro ? 'mando' : 'fuera' + E.ronda; },
      suelta: function () { dispara(false); },
      pinta: function () {
        if (!E.dentro) return K.pon(K.centro(K.foto(), el('h2', 'Entras en la próxima oleada')));
        var d = el('div'), v = el('div', null, 'vida'), i = el('i'), dos = el('div', null, 'dos'), f = el('button', 'Disparar'), m = el('button', 'Ser escudo'); d.id = 'mando'; i.id = 'barraVida'; f.id = 'fuego'; m.id = 'modo'; v.appendChild(i); v.setAttribute('aria-label', 'Vida de la nave');
        f.onpointerdown = function (e) { e.preventDefault(); try { f.setPointerCapture(e.pointerId); } catch (_) {} dispara(true); }; f.onpointerup = f.onpointercancel = function () { dispara(false); };
        m.onpointerdown = function (e) { e.preventDefault(); K.di({ t: 'modo' }); K.vibra(40); };
        dos.appendChild(m); dos.appendChild(f); [v, palanca(K, COLORES[E.yo]), dos].forEach(function (x) { d.appendChild(x); }); K.pon(d); fuego = false; estado();
      }
    };
  }
});
