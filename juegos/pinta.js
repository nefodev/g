// Dibuja y adivina: una persona dibuja en su celular, se ve en vivo en la TV y los demás escriben qué es.
const { ahora, azar, limpio, llano } = require('./_util.js');
const Dibujo = require('./_dibujo.js');
const PALABRAS = require('../datos/dibujables.js');
const MIN = 2, VUELTAS = [0, 0, 3, 2, 1, 1, 1]; // vueltas según cuántos juegan
const SEG = { elige: 14, dibujar: 75, resultado: 6 }, PISTAS = [.45, .72]; // en qué parte del tiempo aparece una letra
const PUNTOS = { base: 50, rapido: 50, dibuja: 40, dificil: 1.5 };

module.exports = { clave: 'pinta', tipo: 'dibujar', nombre: 'Dibuja y adivina', desc: 'Uno dibuja y el resto adivina', min: MIN, rondas: 0, crear };

// cuántas letras hay que cambiar para pasar de una palabra a la otra
function lejos(a, b) { let f = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const g = [i]; for (let k = 1; k <= b.length; k++) g[k] = Math.min(g[k - 1] + 1, f[k] + 1, f[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1)); f = g; } return f[b.length]; }

function crear(sala) {
  const S = { turno: -1, orden: [], chat: [], freno: {} };
  const jug = n => sala.todos().find(j => j.n === n), quien = () => S.orden[S.turno], ausente = j => !j || (!j.con && Date.now() - j.fuera > 5000);
  const adivinan = () => sala.conectados().filter(j => j.n !== quien());
  function turno() {
    if (sala.conectados().length < MIN) return sala.volver();
    do S.turno++; while (S.turno < S.orden.length && ausente(jug(quien())));
    if (S.turno >= S.orden.length) return sala.terminar();
    S.ops = ['facil', 'media', 'dificil'].map(k => ({ p: sala.saca('pinta ' + k, PALABRAS[k]), k })); S.pal = null; S.chat = []; S.bien = new Map(); S.d = Dibujo.nuevo(); S.muestra = new Set(); S.dada = 0; S.sucio = true;
    sala.pasar('elige', SEG.elige); sala.avisar();
  }
  function elegir(i) { S.pal = S.ops[i]; S.empezo = ahora(); sala.pasar('dibujar', SEG.dibujar); sala.avisar(); }
  const nivel = () => S.pal.k === 'dificil' ? PUNTOS.dificil : 1;
  function cerrar() { const j = jug(quien()), n = S.bien.size; S.pago = Math.round(PUNTOS.dibuja * n * nivel()); if (j) j.puntos += S.pago; sala.pasar('resultado', SEG.resultado); sala.avisar(); }
  function letra() { const l = [...S.pal.p].map((_, i) => i).filter(i => S.pal.p[i] !== ' ' && !S.muestra.has(i)); if (l.length > 2) { S.muestra.add(azar(l)[0]); sala.avisar(); } }
  return {
    empezar() { const l = azar(sala.conectados()).map(j => j.n); for (let i = 0; i < sala.rondas(VUELTAS[l.length]); i++) S.orden.push(...l); turno(); },
    mensaje(j, m, manda) {
      const f = sala.fase, mio = j.n === quien();
      if (f === 'elige' && mio && m.t === 'palabra' && Number.isInteger(m.i) && S.ops[m.i]) return elegir(m.i);
      if (f === 'resultado' && manda && m.t === 'seguir') return turno();
      if (f !== 'dibujar') return;
      if (mio) {
        if (m.t === 'trazo') S.d.recibe(m); else if (m.t === 'deshace') { S.d.deshace(); S.todo = true; } else if (m.t === 'borra') { S.d.borra(); S.todo = true; } else if (m.t === 'miDibujo') return sala.decir(j, { t: 'dibujo', d: S.d.trazos }); else return;
        S.sucio = true; return;
      }
      if (m.t !== 'intento' || S.bien.has(j.n) || ahora() < (S.freno[j.n] || 0)) return;
      const x = limpio(m.texto, 30), a = llano(x), b = llano(S.pal.p); if (!a) return; S.freno[j.n] = ahora() + .35;
      if (a === b || a.replace(/ /g, '') === b.replace(/ /g, '') || a === b + 's' || a + 's' === b) {
        const g = Math.round((PUNTOS.base + PUNTOS.rapido * Math.max(0, 1 - (ahora() - S.empezo) / SEG.dibujar)) * nivel()); S.bien.set(j.n, g); j.puntos += g; S.chat.push([j.n, '', 1]);
      } else if (lejos(a, b) <= (b.length > 5 ? 2 : 1) || (b.length > 3 && a.includes(b))) return sala.error(j, `«${x}» está muy cerca…`); // no se muestra en la TV, para no regalar la respuesta
      else { S.chat.push([j.n, x, 0]); sala.error(j, `No es «${x}».`); }
      S.chat = S.chat.slice(-6); sala.avisar();
    },
    tic(t) {
      const f = sala.fase;
      if (f === 'elige') { if (ausente(jug(quien()))) turno(); else if (sala.vencio()) elegir(0); }
      else if (f === 'dibujar') {
        const parte = (t - S.empezo) / SEG.dibujar; if (S.dada < PISTAS.length && parte > PISTAS[S.dada]) { S.dada++; letra(); }
        const l = adivinan(); if (sala.vencio() || ausente(jug(quien())) || (l.length && l.every(j => S.bien.has(j.n)))) return cerrar();
      } else if (f === 'resultado' && sala.vencio()) return turno();
      // el dibujo viaja por partes: desde el penúltimo trazo, y cada 2 segundos completo, por si la TV perdió algo
      if (S.d && t > (S.manda || 0) && (S.sucio || t > (S.completo || 0))) {
        S.manda = t + .1; const l = S.d.trazos, todo = S.todo || t > (S.completo || 0); if (todo) { S.completo = t + 2; S.todo = false; } S.sucio = false;
        const i = todo ? 0 : Math.max(0, l.length - 2); sala.cuadro({ i, l: l.slice(i), q: S.turno });
      }
    },
    vista(j) {
      const f = sala.fase, v = { ronda: S.turno + 1, total: S.orden.length, turno: S.turno, quien: quien(), listos: [...(S.bien || new Map()).keys()] };
      if (f === 'elige' && j && j.n === quien()) v.ops = S.ops.map(o => [o.p, o.k]);
      if (f === 'dibujar') { v.pista = [...S.pal.p].map((x, i) => x === ' ' ? ' ' : S.muestra.has(i) ? x : '_').join(''); v.nivel = S.pal.k; if (!j) v.chat = S.chat; else if (j.n === quien()) v.palabra = S.pal.p; else v.gane = S.bien.get(j.n) || 0; }
      if (f === 'resultado') { v.palabra = S.pal.p; v.gana = [...S.bien]; v.pago = S.pago; }
      return v;
    }
  };
}
