// Artista falsificador: entre todos hacen un dibujo, un trazo por turno. Uno no sabe qué están dibujando.
const { azar } = require('./_util.js');
const Dibujo = require('./_dibujo.js');
const TEMAS = require('../datos/temas.js');
const MIN = 3, BASE = 3, VUELTAS = 2, SEG = { reparto: 9, turno: 22, votar: 60, ultima: 25, resultado: 15 };
const PUNTOS = { escapa: 3, adivina: 2, grupoGana: 2, grupoCasi: 1 };

module.exports = { clave: 'artista', tipo: 'dibujar', nombre: 'Artista falsificador', desc: 'Todos dibujan lo mismo, uno está fingiendo', min: MIN, rondas: BASE, crear };

function crear(sala) {
  const RONDAS = sala.rondas(BASE); // según partida corta, normal o larga
  const S = { ronda: 0, fueron: [] };
  const jug = n => sala.todos().find(j => j.n === n);
  const ausente = j => !j || (!j.con && Date.now() - j.fuera > 5000); // un corte breve no hace perder el turno
  function ronda() {
    const l = sala.conectados(); if (l.length < MIN) return sala.volver();
    let c = l.filter(j => !S.fueron.includes(j.n)); if (!c.length) { S.fueron = []; c = l; }
    S.ronda++; S.falso = azar(c)[0].n; S.fueron.push(S.falso); S.orden = azar(l).map(j => j.n);
    if (S.orden[0] === S.falso) S.orden.push(S.orden.shift()); // el falsificador nunca parte
    const t = sala.saca('tema', TEMAS); S.tema = t.tema; S.palabra = azar(t.palabras)[0]; S.opciones = azar([S.palabra, ...azar(t.palabras.filter(x => x !== S.palabra)).slice(0, 7)]);
    S.hechos = []; S.turno = -1; S.votos = new Map(); S.res = null; S.gana = {};
    sala.pasar('reparto', SEG.reparto); sala.avisar();
  }
  function turno() {
    if (S.actual && S.actual.trazos.length) S.hechos.push([quien(), S.actual.trazos[0][2]]);
    do S.turno++; while (S.turno < S.orden.length * VUELTAS && ausente(jug(quien())));
    S.actual = null;
    if (S.turno >= S.orden.length * VUELTAS) { sala.pasar('votar', SEG.votar); return sala.avisar(); }
    S.actual = Dibujo.nuevo(); sala.pasar('turno', SEG.turno); sala.avisar();
  }
  const quien = () => S.orden[S.turno % S.orden.length];
  function contar() {
    const c = new Map(); for (const v of S.votos.values()) c.set(v, (c.get(v) || 0) + 1);
    const max = Math.max(0, ...c.values()), top = [...c].filter(x => x[1] === max).map(x => x[0]);
    if (top.length === 1 && top[0] === S.falso) { sala.pasar('ultima', SEG.ultima); sala.avisar(); } else fin('escapo');
  }
  function fin(tipo, dijo) {
    const suma = (n, k) => { const j = jug(n); if (j) { j.puntos += k; S.gana[n] = k; } }, grupo = S.orden.filter(n => n !== S.falso);
    if (tipo === 'escapo') suma(S.falso, PUNTOS.escapa);
    else if (tipo === 'adivino') { suma(S.falso, PUNTOS.adivina); grupo.forEach(n => suma(n, PUNTOS.grupoCasi)); }
    else grupo.forEach(n => suma(n, PUNTOS.grupoGana));
    S.res = { tipo, dijo, falso: S.falso, palabra: S.palabra, votos: [...S.votos] };
    sala.pasar('resultado', SEG.resultado); sala.avisar();
  }
  const seguir = () => S.ronda >= RONDAS ? sala.terminar() : ronda();
  return {
    empezar: ronda,
    mensaje(j, m, manda) {
      if (m.t === 'seguir' && manda && sala.fase === 'resultado') return seguir();
      if (sala.fase === 'turno' && j.n === quien()) {
        if (m.t === 'trazo') { if (S.actual.k !== m.k) { S.actual = Dibujo.nuevo(); S.actual.k = m.k; } if (S.actual.recibe({ ...m, c: 0, g: 8 })) S.nuevo = true; } // un solo trazo por turno
        else if (m.t === 'borra') { S.actual = Dibujo.nuevo(); S.nuevo = true; }
        else if (m.t === 'listo') { if (!S.actual.trazos.length) return sala.error(j, 'Haz tu trazo primero.'); turno(); }
      } else if (m.t === 'voto' && sala.fase === 'votar' && S.orden.includes(j.n) && S.orden.includes(m.n) && m.n !== j.n && !S.votos.has(j.n)) { S.votos.set(j.n, m.n); sala.avisar(); }
      else if (m.t === 'adivina' && sala.fase === 'ultima' && j.n === S.falso && Number.isInteger(m.i) && S.opciones[m.i]) fin(S.opciones[m.i] === S.palabra ? 'adivino' : 'fallo', S.opciones[m.i]);
    },
    tic() {
      const f = sala.fase;
      if (f === 'turno') {
        if (S.nuevo) { S.nuevo = false; sala.cuadro({ n: quien(), p: (S.actual.trazos[0] || [0, 0, []])[2] }); }
        if (sala.vencio() || ausente(jug(quien()))) turno();
      } else if (f === 'reparto') { if (sala.vencio()) turno(); }
      else if (f === 'votar') { if (sala.vencio() || sala.conectados().filter(j => S.orden.includes(j.n)).every(j => S.votos.has(j.n))) contar(); }
      else if (f === 'ultima') { if (sala.vencio() || ausente(jug(S.falso))) fin('fallo'); }
      else if (f === 'resultado' && sala.vencio()) seguir();
    },
    vista(j) {
      const f = sala.fase, v = { ronda: S.ronda, tema: S.tema, orden: S.orden, turno: S.turno, total: S.orden.length * VUELTAS, quien: f === 'turno' ? quien() : -1, listos: f === 'votar' ? [...S.votos.keys()] : [] };
      if (!j || f === 'turno' || f === 'votar') v.dib = S.hechos; // [de quién, puntos]
      if (f === 'ultima') v.falso = S.falso;
      if (f === 'resultado') { v.res = S.res; v.gana = S.gana; }
      if (j && S.orden.includes(j.n)) {
        if (j.n === S.falso) { v.soyFalso = true; if (f === 'ultima') v.opciones = S.opciones; } else v.palabra = S.palabra;
        v.miVoto = S.votos.has(j.n) ? S.votos.get(j.n) : -1;
      }
      return v;
    }
  };
}
