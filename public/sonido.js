// Sonidos de la TV, hechos con el propio navegador (sin archivos). El navegador exige un clic o el botón OK para partir.
var SON = (function () {
  var A = window.AudioContext || window.webkitAudioContext, a = null, sale, mudo = false, ruidoB = null, ult = 0, ultL = 0;
  try { mudo = localStorage.getItem('patio-mudo') === '1'; } catch (e) {}
  function crear() {
    if (a || !A) return;
    a = new A(); sale = a.createDynamicsCompressor(); var g = a.createGain(); g.gain.value = .55; sale.connect(g); g.connect(a.destination);
    a.onstatechange = function () { yo.alCambiar(); };
  }
  function activo() { return !!a && a.state === 'running' && !mudo; }
  function nota(f, en, dura, tipo, vol, f2) {
    if (!activo()) return;
    var t = a.currentTime + en, o = a.createOscillator(), g = a.createGain();
    o.type = tipo || 'triangle'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dura);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .3, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dura);
    o.connect(g); g.connect(sale); o.start(t); o.stop(t + dura + .02);
  }
  function ruido(en, dura, vol, corte) {
    if (!activo()) return;
    if (!ruidoB) { ruidoB = a.createBuffer(1, a.sampleRate, a.sampleRate); var d = ruidoB.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var t = a.currentTime + en, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = ruidoB; f.type = 'lowpass'; f.frequency.value = corte; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dura);
    s.connect(f); f.connect(g); g.connect(sale); s.start(t, Math.random() * .3); s.stop(t + dura);
  }
  function notas(l, paso, dura, tipo, vol) { l.forEach(function (f, i) { if (f) nota(f, i * paso, dura, tipo, vol); }); }
  var yo = {
    alCambiar: function () {}, activo: activo,
    cambiar: function (listo) {
      crear(); if (!a) return;
      mudo = activo();
      try { localStorage.setItem('patio-mudo', mudo ? '1' : '0'); } catch (e) {}
      a.resume().then(function () { listo(); yo.entra(); });
    },
    entra: function () { notas([523, 784], .09, .18, 'triangle', .3); },
    cuenta: function () { nota(440, 0, .16, 'square', .12); },
    tic: function () { nota(980, 0, .06, 'square', .1); },
    gong: function () { [130, 196, 277, 392].forEach(function (f, i) { nota(f, 0, 1.6 - i * .25, 'sine', .32 - i * .05); }); ruido(0, .25, .25, 1200); },
    golpe: function (v) {
      var t = Date.now(); if (t - ult < 70) return; ult = t; v = Math.min(1, (v || .8) / 2.2);
      nota(170, 0, .16, 'sine', .3 + v * .5, 55); ruido(0, .09, .15 + v * .4, 900 + v * 1500);
    },
    barrera: function () { ruido(0, .12, .45, 1800); nota(210, 0, .12, 'square', .12, 120); },
    quiebre: function () { ruido(0, .4, .7, 3200); ruido(.08, .3, .5, 900); nota(150, 0, .3, 'sawtooth', .16, 60); },
    cae: function () { nota(900, 0, .75, 'triangle', .28, 110); ruido(.7, .3, .5, 500); },
    aparece: function () { notas([1175, 1568], .06, .12, 'sine', .14); },
    poder: function () { notas([392, 523, 659, 1047], .06, .16, 'square', .11); },
    alarma: function () { notas([740, 554, 740, 554], .16, .16, 'sawtooth', .13); },
    ronda: function () { notas([523, 659, 784], .11, .3, 'triangle', .3); },
    pregunta: function () { notas([659, 494, 587], .1, .22, 'triangle', .26); },
    listo: function () { nota(660, 0, .1, 'sine', .25, 990); },
    senala: function () { nota(247, 0, .3, 'triangle', .3); },
    mentira: function () { nota(311, 0, .28, 'sawtooth', .14, 277); nota(262, .26, .6, 'sawtooth', .15, 185); },
    redoble: function () { for (var i = 0; i < 46; i++) ruido(i * .052, .06, .1 + i * .006, 1100); },
    verdad: function () { ruido(0, .5, .3, 6000); notas([784, 988, 1175, 1568], .07, .5, 'triangle', .28); },
    disparo: function () { ruido(0, .22, .9, 5000); nota(220, 0, .18, 'square', .25, 60); },
    laser: function () { var t = Date.now(); if (t - ultL < 90) return; ultL = t; nota(880, 0, .07, 'square', .035, 420); },
    explota: function (g) { ruido(0, g ? .8 : .28, g ? .8 : .4, g ? 1400 : 1800); nota(g ? 90 : 140, 0, g ? .6 : .2, 'sine', .4, 40); },
    metal: function () { nota(1250, 0, .16, 'triangle', .2, 900); nota(1870, 0, .1, 'sine', .1); },
    paso: function () { nota(300, 0, .09, 'sine', .3, 760); },
    mecha: function () { nota(1500, 0, .035, 'square', .06); },
    canta: function (n) { nota([392, 440, 494, 523][n] || 523, 0, .2, 'triangle', .22); },
    viento: function () { ruido(0, 2.2, .1, 500); },
    chicle: function () { nota(500, 0, .22, 'sine', .3, 140); ruido(.02, .12, .25, 700); },
    turbo: function () { nota(180, 0, .5, 'sawtooth', .16, 900); },
    melodia: function (notas, pulso) { var t = .1; notas.forEach(function (n) { var f = 261.63 * Math.pow(2, n[0] / 12); nota(f, t, n[1] * pulso * .95, 'triangle', .42); nota(f * 2, t, n[1] * pulso * .5, 'sine', .1); t += n[1] * pulso; }); },
    gana: function () { notas([523, 523, 523, 698, 0, 659, 698, 880], .13, .32, 'triangle', .32); notas([262, 0, 262, 349, 0, 0, 349, 440], .13, .3, 'square', .09); }
  };
  if (!mudo) { crear(); if (a) a.resume(); } // si ya hubo un toque en esta web, algunos navegadores lo dejan partir solo
  function toque(e) { if (e.target.id !== 'son' && !mudo && a && a.state !== 'running') a.resume(); }
  addEventListener('pointerdown', toque); addEventListener('keydown', toque);
  return yo;
})();
