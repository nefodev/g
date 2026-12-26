// Carrera de caracoles: pantalla de la TV y botones del celular
JUEGO('carrera', {
  tv: function (T) {
    var c = T.c, W, H, suave = {}, tiros = {}, pego = {}, turbo = {};
    function pasto() {
      c.fillStyle = '#6bb04a'; c.fillRect(0, 0, W, H); c.fillStyle = '#5da23f'; for (var i = 0; i < 12; i += 2) c.fillRect(i * W / 12, 0, W / 12, H);
      [[.03, .15], [.97, .3], [.025, .55], [.975, .72], [.5, .13], [.75, .875], [.2, .88]].forEach(function (q, k) { var x = q[0] * W, y = q[1] * H, s = H * .014; for (var a = 0; a < 5; a++) { c.fillStyle = k % 2 ? '#fff6e3' : '#ffd1e8'; c.beginPath(); c.arc(x + Math.cos(a * 1.257) * s, y + Math.sin(a * 1.257) * s, s * .7, 0, 7); c.fill(); } c.fillStyle = '#ffc928'; c.beginPath(); c.arc(x, y, s * .6, 0, 7); c.fill(); });
    }
    return {
      titulo: 'Carrera de caracoles',
      fase: function (E) { if (E.fase === 'cuenta') { suave = {}; tiros = {}; pego = {}; turbo = {}; T.borraCuadro(); } },
      dibuja: function (t, dt) {
        W = T.W(); H = T.H(); var E = T.E(), F = T.F(), f = E.fase, r = T.resta(t); pasto();
        var n = E.corren.length, y0 = H * .165, alto = H * .68 / n, xa = W * .13, xb = W * .86, s = Math.min(alto * .29, H * .08), pos = {}, k = 1 - Math.exp(-dt * 14);
        c.fillStyle = '#c98f5a'; c.strokeStyle = TINTA; c.lineWidth = H * .007; c.beginPath(); c.rect(W * .055, y0, W * .89, alto * n); c.fill(); c.stroke();
        for (var i = 0; i < n; i++) { if (i % 2) { c.fillStyle = '#bf834e'; c.fillRect(W * .0575, y0 + alto * i, W * .885, alto); } if (i) { c.setLineDash([H * .025, H * .02]); c.strokeStyle = '#fff6e3'; c.lineWidth = H * .004; c.beginPath(); c.moveTo(W * .06, y0 + alto * i); c.lineTo(W * .94, y0 + alto * i); c.stroke(); c.setLineDash([]); } }
        var q = alto * n / Math.round(alto * n / (H * .03)); for (i = 0; i * q < alto * n - 1; i++) for (var z = 0; z < 2; z++) { c.fillStyle = (i + z) % 2 ? TINTA : '#fff'; c.fillRect(xb + s * 1.4 + z * q, y0 + i * q, q, q); }
        E.corren.forEach(function (id, i) {
          var p = F && F.l.filter(function (l) { return l[0] === id; })[0] || [id, 0, 0, 0, 0, 0, 0], u = suave[id] || (suave[id] = { x: 0, turbo: 0 }); u.x += (p[1] - u.x) * k; u.turbo += (p[3] - u.turbo) * k; // el cohete sale y se guarda de a poco
          var x = xa + u.x * (xb - xa), y = y0 + alto * (i + .88), j = T.jug(id); pos[id] = [x, y - s];
          c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(xa - s, y + s * .06); c.lineTo(x, y - s * .1); c.lineTo(x, y + s * .16); c.closePath(); c.fill();
          c.fillStyle = 'rgba(42,20,32,.25)'; c.beginPath(); c.ellipse(x, y + s * .05, s * 1.6, s * .2, 0, 0, 7); c.fill();
          if (p[3] && !turbo[id]) SON.turbo(); turbo[id] = p[3];
          caracol(c, x, y, s, COLORES[id], { t: t, v: Math.min(1, p[2] * 14), pegado: p[4], turbo: u.turbo, jinete: 1, gana: f === 'finRonda' && E.lugares && E.lugares[0] === id });
          if (p[4]) { chicle(c, x + s * .1, y - s * .05, s * .95); if (!pego[id]) { pego[id] = 1; SON.chicle(); } } else pego[id] = 0;
          var et = j.nombre + (p[5] && f !== 'cuenta' ? ' · ' + p[5] + '°' : ''), z = Math.min(H * .036, alto * .3), lado = u.x > .7 ? -1 : 1; c.font = z + 'px N,sans-serif'; T.nombre(et, x + lado * (s * (lado > 0 ? 1.9 : 2) + c.measureText(et).width / 2), y - s * .7, z);
        });
        (F && F.o || []).forEach(function (o) { var a = pos[o[1]], b = pos[o[2]]; if (!a || !b) return; if (!tiros[o[0]]) { tiros[o[0]] = 1; SON.aparece(); } chicle(c, a[0] + (b[0] - a[0]) * o[3], a[1] + (b[1] - a[1]) * o[3] - Math.sin(o[3] * Math.PI) * H * .16, s * .5); });
        if (f === 'cuenta') return r > .5 ? Math.ceil(r - .5) : '¡Listos!';
        if (f === 'corre' && !E.llegaron.length && T.desde(t) < .9) return '¡Ya!';
        return f === 'finRonda' && E.lugares ? '¡Ganó ' + T.jug(E.lugares[0]).nombre + '!' : '';
      },
      suena: function (a, b) {
        if (b.llegaron && a.llegaron && b.llegaron.length > a.llegaron.length) SON.entra();
        if (a.fase === b.fase) return; if (b.fase === 'corre') SON.gong(); else if (b.fase === 'finRonda') SON.ronda();
      }
    };
  },
  control: function (K) {
    var el = K.el, lado = '', cuenta = 0, E;
    function pista() {
      var d = el('div'), pies = el('div'), b = [el('button', 'Izq'), el('button', 'Der')], ex = el('div'), tu = el('button', '¡Turbo!'), ch = el('button', '¡Chicle!'), ba = el('div'), av = K.error();
      d.id = 'pista'; pies.id = 'pies'; ex.id = 'extras'; ba.id = 'barra'; tu.id = 'turbo'; ch.id = 'chicle'; ch.style.background = '#ff7ac0'; lado = ''; cuenta = 0; ba.appendChild(el('i')); ba.setAttribute('aria-hidden', 'true');
      b.forEach(function (x, i) {
        x.style.background = COLORES[E.yo]; if (E.yo === 0 || E.yo === 2 || E.yo > 3) x.style.color = '#fff'; var l = i ? 'd' : 'i';
        x.onpointerdown = function (e) { e.preventDefault(); if (K.E().fase !== 'corre' || lado === l || K.E().pegado) return; lado = l; K.di({ t: 'paso', l: l }); if (cuenta < 20) cuenta++; K.$('barra').firstChild.style.width = cuenta / 22 * 100 + '%'; b[i].style.opacity = .55; b[1 - i].style.opacity = 1; };
        pies.appendChild(x);
      });
      [[tu, 'turbo'], [ch, 'chicle']].forEach(function (q) { q[0].onpointerdown = function (e) { e.preventDefault(); if (q[0].disabled) return; av.textContent = ''; K.di({ t: q[1] }); K.vibra(50); }; ex.appendChild(q[0]); });
      [ba, ex, av, pies].forEach(function (x) { d.appendChild(x); }); K.pon(d); estado();
    }
    function estado() {
      if (!K.$('pista')) return; var a = K.$('turbo'), b = K.$('chicle'), ya = E.fase === 'corre' && E.lleno;
      if (a.disabled === false && !ya) { cuenta = 0; K.$('barra').firstChild.style.width = 0; } a.disabled = b.disabled = !ya; if (ya) { cuenta = 22; K.$('barra').firstChild.style.width = '100%'; }
      if (E.pegado && !estado.antes) { K.vibra(400); K.$('error').textContent = '¡Te pegaron un chicle!'; } if (!E.pegado && estado.antes) K.$('error').textContent = ''; estado.antes = E.pegado;
    }
    function corre() { return E.corren.indexOf(E.yo) >= 0; }
    return {
      siempre: function () { E = K.E(); estado(); },
      clave: function () { return [corre(), E.llegaron.indexOf(E.yo) >= 0].join() + (E.fase === 'cuenta' || E.fase === 'corre' ? 'pista' : ''); },
      pinta: function () {
        if (!corre()) return K.pon(K.centro(K.foto(), el('h2', 'Entras en la próxima carrera')));
        if (E.fase === 'finRonda') { var l = E.lugares.indexOf(E.yo) + 1; if (l === 1) K.vibra([60, 50, 160]); return K.pon(K.centro(K.foto({ triste: l > 1 && l === E.lugares.length }), el('h1', l + '° lugar'), el('p', '+' + [5, 3, 2, 1, 0, 0][l - 1] + ' puntos'))); }
        if (E.llegaron.indexOf(E.yo) >= 0) { K.vibra([60, 50, 160]); return K.pon(K.centro(K.foto(), el('h1', '¡Llegaste!'), el('p', 'Lugar ' + (E.llegaron.indexOf(E.yo) + 1)))); }
        pista();
      }
    };
  }
});
