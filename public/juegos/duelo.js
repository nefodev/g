// Duelo de vaqueros: pantalla de la TV y gatillo del celular
JUEGO('duelo', {
  tv: function (T) {
    var c = T.c, W, H;
    function cactus(x, y, s) {
      c.lineCap = 'round'; [[TINTA, s * .5], ['#3f8f4f', s * .36]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - s * 2.2); c.moveTo(x, y - s * .9); c.quadraticCurveTo(x - s * .8, y - s * .9, x - s * .8, y - s * 1.6); c.moveTo(x, y - s * .7); c.quadraticCurveTo(x + s * .75, y - s * .7, x + s * .75, y - s * 1.3); c.stroke(); });
    }
    function desierto() {
      c.fillStyle = '#ffb14a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffc56b'; c.fillRect(0, H * .3, W, H * .4);
      c.fillStyle = '#fff0b8'; c.beginPath(); c.arc(W * .5, H * .42, H * .17, 0, 7); c.fill();
      function mesa(x, w, h, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, H * .62); c.lineTo(x + w * .14, H * .62 - h); c.lineTo(x + w * .82, H * .62 - h); c.lineTo(x + w, H * .62); c.fill(); }
      mesa(W * .02, W * .26, H * .2, '#e0763c'); mesa(W * .72, W * .3, H * .24, '#e0763c'); mesa(W * .2, W * .2, H * .11, '#c65a2e'); mesa(W * .6, W * .18, H * .1, '#c65a2e');
      c.fillStyle = '#e98f4a'; c.fillRect(0, H * .6, W, H * .4); c.fillStyle = '#d97a38'; c.beginPath(); c.ellipse(W * .5, H * 1.02, W * .75, H * .26, 0, 0, 7); c.fill();
      cactus(W * .07, H * .74, H * .055); cactus(W * .93, H * .7, H * .045); cactus(W * .44, H * .635, H * .018);
    }
    function pistola(x, y, s, dir, pum) { // de juguete: dispara un banderín
      c.save(); c.translate(x, y); c.scale(dir, 1); c.lineWidth = s * .09; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.fillStyle = '#ff7ac0';
      c.beginPath(); c.moveTo(0, -s * .2); c.lineTo(s * .9, -s * .2); c.lineTo(s * .9, s * .04); c.lineTo(s * .3, s * .04); c.lineTo(s * .2, s * .45); c.lineTo(-s * .08, s * .45); c.closePath(); c.fill(); c.stroke();
      if (pum) { c.beginPath(); c.moveTo(s * .9, -s * .08); c.lineTo(s * 1.35, -s * .08); c.stroke(); c.fillStyle = '#fff6e3'; c.beginPath(); c.rect(s * 1.35, -s * .55, s * 1.75, s * .85); c.fill(); c.stroke(); c.scale(dir, 1); c.fillStyle = '#e8442e'; c.font = s * .55 + 'px T,sans-serif'; c.textAlign = 'center'; c.fillText('¡PUM!', dir * s * 2.22, s * .07); }
      c.restore();
    }
    return {
      titulo: function (E) { return 'Duelo de vaqueros · duelo ' + E.ronda + ' de ' + E.rondas; },
      dibuja: function (t) {
        W = T.W(); H = T.H(); var E = T.E(), f = E.fase, d = T.desde(t), r = E.res; desierto();
        if (f === 'fuego' && d < .18) { c.fillStyle = 'rgba(255,246,227,.75)'; c.fillRect(0, 0, W, H); }
        if (f === 'quietos') { var rx = W * 1.1 - (d * W * .28) % (W * 1.3); c.save(); c.translate(rx, H * .8 - Math.abs(Math.sin(d * 4)) * H * .04); c.rotate(-d * 5); c.strokeStyle = '#8a5a2b'; c.lineWidth = H * .006; for (var i = 0; i < 6; i++) { c.beginPath(); c.ellipse(0, 0, H * .035, H * (.01 + i * .005), i * .6, 0, 7); c.stroke(); } c.restore(); }
        E.par.forEach(function (n, i) {
          var j = T.jug(n), dir = i ? -1 : 1, e = f === 'presenta' ? Math.min(1, d * 2.2) : 1, x = W * (i ? .77 : .23) - dir * (1 - e) * W * .4, y = H * .785, s = H * .115, gana = r && r.gana === n, pierde = r && r.gana != null && r.gana !== n, q = pierde ? Math.min(1, d * 2.5) : 0;
          c.fillStyle = 'rgba(42,20,32,.25)'; c.beginPath(); c.ellipse(x, y, s * 1.2, s * .32, 0, 0, 7); c.fill();
          luchador(c, x - dir * q * s * .8, y, s, COLORES[n], { mira: dir, t: t, anda: e < 1 ? 1 : gana ? .8 : .1, triste: pierde, empuja: gana, giro: -dir * q * 1.45 });
          var sy = y - s * 2.12; if (pierde) sombrero(c, x - dir * q * s * 1.4, sy - Math.sin(Math.min(1, d * 1.2) * Math.PI) * s * 2 + Math.min(1, d * 1.2) * s * 1.95, s * .8, COLORES[n]); else sombrero(c, x + dir * s * .16, sy - subeSombrero(COLORES[n], s), s * .8, COLORES[n]);
          if (!pierde && (f === 'fuego' || gana)) pistola(x + dir * s * 1.15, y - s * 1.15, s * .8, dir, gana);
          T.nombre(j.nombre, x, y - s * 3.05, H * .045);
          if (f === 'resultado') { var m = r.ms[n], tx = r.falsa === n ? '¡Se adelantó!' : m != null ? (m / 1000).toFixed(3).replace('.', ',') + ' s' : ''; if (tx) T.nombre(tx, x, y + s * .62, H * .045); }
        });
        if (f === 'presenta') return d > .5 ? 'contra' : '';
        if (f === 'fuego') return '¡FUEGO!';
        if (f === 'resultado') return r.gana != null ? '¡' + T.jug(r.gana).nombre + ' gana!' : r.empate ? '¡Empate!' : 'Nadie disparó';
        return '';
      },
      suena: function (a, b) {
        if (a.fase === b.fase && a.ronda === b.ronda) return;
        if (b.fase === 'presenta') SON.pregunta(); else if (b.fase === 'quietos') SON.viento(); else if (b.fase === 'fuego') SON.gong(); else if (b.res && b.res.falsa != null) SON.mentira(); else if (b.res && b.res.gana != null) { SON.disparo(); setTimeout(SON.ronda, 350); }
      }
    };
  },
  control: function (K) {
    var el = K.el, abre = 0, tiro = false, mueve = false, puede = window.isSecureContext && 'DeviceMotionEvent' in window;
    function dispara(cuando) {
      var E = K.E(); if (tiro || E.par.indexOf(E.yo) < 0 || (E.fase !== 'quietos' && E.fase !== 'fuego')) return;
      tiro = true; var b = K.$('gatillo'), ms = Math.max(0, cuando - abre);
      if (E.fase === 'quietos') { K.di({ t: 'tiro', antes: 1 }); K.vibra(300); if (b) b.textContent = '¡Muy pronto!'; }
      else { K.di({ t: 'tiro', ms: ms }); K.vibra(60); if (b) { b.textContent = '¡Pum!'; b.className = ''; } }
    }
    window.addEventListener('devicemotion', function (e) { var a = e.acceleration; if (mueve && a && Math.hypot(a.x || 0, a.y || 0, a.z || 0) > 14) dispara(performance.now()); });
    function opcion() {
      if (!puede) return null;
      var b = K.boton('', function () {
        var D = window.DeviceMotionEvent; if (mueve) { mueve = false; return txt(); }
        if (D.requestPermission) D.requestPermission().then(function (r) { mueve = r === 'granted'; txt(); }).catch(function () {}); else { mueve = true; txt(); }
      }, 'claro'); function txt() { b.textContent = mueve ? 'Desenfundar con movimiento: sí' : 'Desenfundar con movimiento: no'; } b.style.fontSize = '18px'; txt(); return b;
    }
    return {
      clave: function (E) { return E.par.join(); },
      pinta: function () {
        var E = K.E(), f = E.fase, soy = E.par.indexOf(E.yo) >= 0, otro = K.nom(E.par.filter(function (n) { return n !== E.yo; })[0]), r = E.res;
        if (!soy) return K.pon(K.centro(K.foto(), el('h2', K.nom(E.par[0]) + ' contra ' + K.nom(E.par[1])), el('p', r && r.gana != null ? 'Ganó ' + K.nom(r.gana) + '.' : 'Mira la TV, luego te toca.'), opcion()));
        if (f === 'presenta') { tiro = false; K.vibra([60, 60, 60]); return K.pon(K.centro(K.foto(), el('h1', '¡Te toca!'), el('p', 'Tu rival: ' + otro + '. Toca la pantalla apenas diga ¡FUEGO!, nunca antes.'), opcion())); }
        if (f === 'resultado') { var g = r.gana === E.yo; if (g) K.vibra([60, 50, 160]); return K.pon(K.centro(K.foto({ triste: !g }), el('h1', g ? '¡Ganaste!' : r.gana == null ? 'Sin ganador' : '¡Te ganó!'), el('p', r.falsa === E.yo ? 'Disparaste antes de tiempo.' : r.falsa != null ? otro + ' se adelantó.' : r.ms[E.yo] != null ? 'Tu tiempo: ' + (r.ms[E.yo] / 1000).toFixed(3).replace('.', ',') + ' segundos' : 'No alcanzaste a disparar.'))); }
        var b = el('button', f === 'fuego' ? '¡FUEGO!' : 'Espera…', f === 'fuego' ? 'fuego' : ''); b.id = 'gatillo';
        b.onpointerdown = function (e) { e.preventDefault(); dispara(e.timeStamp > 0 && e.timeStamp <= performance.now() + 5 ? e.timeStamp : performance.now()); };
        K.pon(b); if (f === 'fuego') { abre = performance.now(); requestAnimationFrame(function () { abre = performance.now(); }); K.vibra(200); } else tiro = false;
      }
    };
  }
});
