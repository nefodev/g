// Mímica: por turnos, una persona actúa sin hablar lo que dice su celular y el resto adivina en voz alta.
const { azar } = require('./_util.js');
const COSAS = require('../datos/mimica.js');
const MIN = 3, VUELTAS = [0, 0, 2, 2, 1, 1, 1], SEG = { prepara: 25, actua: 60, resultado: 8 }, PASAR = 2; // cuántas veces se puede pasar por turno
const PUNTOS = { adivina: 2, actua: 1 };

module.exports = { clave: 'mimica', tipo: 'conversar', nombre: 'Mímica', desc: 'Actúa sin hablar y que adivinen', min: MIN, rondas: 0, crear };

function crear(sala) {
  const S = { turno: -1, orden: [], hechas: [] }, jug = n => sala.todos().find(j => j.n === n), quien = () => S.orden[S.turno], ausente = j => !j || (!j.con && Date.now() - j.fuera > 8000);
  const otra = () => { const [tipo] = S.actual ? azar(Object.keys(COSAS).filter(k => k !== S.actual.tipo)) : azar(Object.keys(COSAS)); S.actual = { tipo, que: sala.saca('mimica ' + tipo, COSAS[tipo]) }; };
  function turno() {
    if (sala.conectados().length < MIN) return sala.volver();
    do S.turno++; while (S.turno < S.orden.length && ausente(jug(quien()))); if (S.turno >= S.orden.length) return sala.terminar();
    S.hechas = []; S.pasa = PASAR; S.actual = null; otra(); sala.pasar('prepara', SEG.prepara); sala.avisar();
  }
  return {
    empezar() { const l = azar(sala.conectados()).map(j => j.n); for (let i = 0; i < sala.rondas(VUELTAS[l.length]); i++) S.orden.push(...l); turno(); },
    mensaje(j, m, manda) {
      const f = sala.fase, mio = j.n === quien();
      if (f === 'resultado' && manda && m.t === 'seguir') return turno();
      if (f === 'prepara' && mio && m.t === 'listo') { sala.pasar('actua', SEG.actua); return sala.avisar(); }
      if (f !== 'actua' || !mio) return;
      if (m.t === 'adivino') { // quien actúa dice quién acertó
        const q = jug(m.n); if (!q || q === j || !q.con) return; q.puntos += PUNTOS.adivina; j.puntos += PUNTOS.actua; S.hechas.push([S.actual.que, q.n]); otra(); sala.avisar();
      } else if (m.t === 'paso' && S.pasa > 0) { S.pasa--; S.hechas.push([S.actual.que, -1]); otra(); sala.avisar(); }
    },
    tic() {
      const f = sala.fase; if (f === 'resultado') { if (sala.vencio()) turno(); return; }
      if (ausente(jug(quien()))) return turno();
      if (!sala.vencio()) return; sala.pasar(f === 'prepara' ? 'actua' : 'resultado', f === 'prepara' ? SEG.actua : SEG.resultado); sala.avisar();
    },
    vista(j) {
      const f = sala.fase, v = { ronda: S.turno + 1, total: S.orden.length, turno: S.turno, quien: quien(), hechas: S.hechas };
      if (f === 'actua') { v.tipo = S.actual.tipo; v.va = S.hechas.length; if (j && j.n === quien()) { v.palabra = S.actual.que; v.pasa = S.pasa; } } return v;
    }
  };
}
