// Teléfono descompuesto: una frase se dibuja, el dibujo se adivina, y así hasta dar la vuelta completa.
const { azar, limpio } = require('./_util.js');
const Dibujo = require('./_dibujo.js');
const IDEAS = require('../datos/ideas.js');
const MIN = 3, SEG = { frase: 60, dibujar: 60, adivinar: 40, texto: 4.2, dibujo: 6.5, votar: 25, aplauso: 5 };

module.exports = { clave: 'telefono', tipo: 'dibujar', nombre: 'Teléfono descompuesto', desc: 'Dibuja, adivina y ríanse del resultado', min: MIN, rondas: 0, crear };

function crear(sala) {
  // cada cuaderno guarda sus hojas: { de, tipo: 'texto' | 'dibujo', texto | d }
  const S = { paso: 0, listos: new Set(), album: 0, ver: 0 };
  const jug = n => sala.todos().find(j => j.n === n);
  const cuaderno = n => S.libros[(S.orden.indexOf(n) + S.paso) % S.orden.length]; // el que le toca ahora
  const ultimaFrase = l => [...l].reverse().find(h => h.tipo === 'texto').texto;
  function paso() {
    S.listos = new Set(); S.hojas = new Map();
    const f = S.paso === 0 ? 'frase' : S.paso % 2 ? 'dibujar' : 'adivinar';
    if (f === 'dibujar') S.orden.forEach(n => S.hojas.set(n, Dibujo.nuevo()));
    sala.pasar(f, SEG[f]); sala.avisar();
  }
  function cerrarPaso() {
    const nuevas = S.orden.map(n => {
      const l = cuaderno(n), h = S.hojas.get(n);
      if (sala.fase === 'dibujar') return [l, { de: n, tipo: 'dibujo', d: h.trazos }];
      return [l, { de: n, tipo: 'texto', texto: h || (S.paso ? ultimaFrase(l) : sala.saca('idea', IDEAS)), auto: !h }]; // quien no alcanzó, recibe ayuda
    });
    nuevas.forEach(([l, h]) => l.push(h));
    if (++S.paso < S.orden.length) return paso();
    S.album = 0; mostrar(0);
  }
  function mostrar(i) { S.ver = i; const h = S.libros[S.album][i]; sala.pasar('muestra', SEG[h.tipo]); sala.avisar(); }
  function avanza() {
    if (S.ver + 1 < S.libros[S.album].length) return mostrar(S.ver + 1);
    S.votos = new Map(); sala.pasar('votar', SEG.votar); sala.avisar();
  }
  function cerrarVotos() {
    S.gana = {}; for (const i of S.votos.values()) { const n = S.libros[S.album][i].de, j = jug(n); S.gana[n] = (S.gana[n] || 0) + 1; if (j) j.puntos++; }
    sala.pasar('aplauso', SEG.aplauso); sala.avisar();
  }
  const activos = () => sala.conectados().filter(j => S.orden.includes(j.n));
  return {
    empezar() { S.orden = azar(sala.conectados()).map(j => j.n); S.libros = S.orden.map(() => []); paso(); },
    mensaje(j, m, manda) {
      const f = sala.fase, toca = S.orden.includes(j.n) && !S.listos.has(j.n);
      if (m.t === 'texto' && toca && (f === 'frase' || f === 'adivinar')) {
        const x = limpio(m.texto, 60); if (x.length < 2) return sala.error(j, 'Escribe algo primero.');
        S.hojas.set(j.n, x); S.listos.add(j.n); sala.avisar();
      } else if (f === 'dibujar' && toca) {
        const d = S.hojas.get(j.n);
        if (m.t === 'trazo') d.recibe(m); else if (m.t === 'deshace') d.deshace(); else if (m.t === 'borra') d.borra();
        else if (m.t === 'miDibujo') sala.decir(j, { t: 'dibujo', d: d.trazos });
        else if (m.t === 'listo') { if (!d.trazos.length) return sala.error(j, 'Dibuja algo primero.'); S.listos.add(j.n); sala.avisar(); }
      } else if (m.t === 'voto' && f === 'votar') {
        const h = Number.isInteger(m.i) && S.libros[S.album][m.i]; if (!h || h.de === j.n || S.votos.has(j.n)) return;
        S.votos.set(j.n, m.i); sala.avisar();
      } else if (m.t === 'seguir' && manda && f === 'muestra') avanza();
    },
    tic() {
      const f = sala.fase;
      if (f === 'frase' || f === 'dibujar' || f === 'adivinar') { if (sala.vencio() || (activos().length ? activos().every(j => S.listos.has(j.n)) : false)) cerrarPaso(); }
      else if (f === 'muestra') { if (sala.vencio()) avanza(); }
      else if (f === 'votar') { if (sala.vencio() || sala.conectados().every(j => S.votos.has(j.n))) cerrarVotos(); }
      else if (f === 'aplauso' && sala.vencio()) { if (++S.album < S.libros.length) mostrar(0); else sala.terminar(); }
    },
    vista(j) {
      const f = sala.fase, muestra = f === 'muestra' || f === 'votar' || f === 'aplauso';
      const v = { ronda: muestra ? 'a' + S.album : 'p' + S.paso, paso: S.paso + 1, pasos: S.orden.length, listos: f === 'votar' ? [...S.votos.keys()] : muestra ? [] : [...S.listos] };
      if (muestra) {
        const l = S.libros[S.album]; v.album = S.album + 1; v.ver = S.ver; v.dueno = l[0].de;
        if (!j) v.hojas = l.slice(0, S.ver + 1); else if (f === 'votar') { v.hojas = l.map((h, i) => ({ i, de: h.de, tipo: h.tipo, texto: h.texto })); v.miVoto = S.votos.has(j.n) ? S.votos.get(j.n) : -1; }
        if (f === 'aplauso') { v.gana = S.gana; if (!j) v.votos = [...S.votos]; }
      } else if (j) {
        v.toca = S.orden.includes(j.n); v.lista = S.listos.has(j.n);
        if (v.toca && !v.lista && S.paso) { const h = cuaderno(j.n)[S.paso - 1]; if (f === 'dibujar') v.texto = h.texto; else v.dib = h.d; }
      }
      return v;
    }
  };
}
