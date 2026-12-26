// Dos verdades y una mentira: cada uno escribe tres cosas sobre sí mismo y los demás buscan la falsa.
const { azar, limpio, llano } = require('./_util.js');
const IDEAS = require('../datos/verdades.js');
const MIN = 3, BASE = 1, SEG = { escribir: 170, votar: 40, resultado: 10 }, PUNTOS = { acierta: 2, engana: 1 }, LARGO = 70;

module.exports = { clave: 'verdades', tipo: 'conversar', nombre: 'Dos verdades y una mentira', desc: 'Descubre cuál es la falsa', min: MIN, rondas: 0, crear };

function crear(sala) {
  const VUELTAS = sala.rondas(BASE), S = { vuelta: 0, van: 0, textos: new Map(), cola: [], votos: new Map(), ops: [] };
  const votan = () => sala.conectados().filter(j => j.n !== S.autor);
  function escribir() { if (sala.conectados().length < MIN) return sala.volver(); S.vuelta++; S.textos = new Map(); S.autor = null; sala.pasar('escribir', SEG.escribir); sala.avisar(); }
  function siguiente() {
    if (!S.cola.length) return S.vuelta < VUELTAS ? escribir() : sala.terminar();
    S.autor = S.cola.shift(); S.van++; S.votos = new Map(); S.ops = azar(S.textos.get(S.autor).map((texto, k) => ({ texto, falsa: k === 2 }))); sala.pasar('votar', SEG.votar); sala.avisar();
  }
  function barajar() { S.cola = azar([...S.textos.keys()]); S.total = S.van + S.cola.length; siguiente(); }
  function cerrar() {
    const a = sala.todos().find(j => j.n === S.autor); S.gana = {}; const suma = (j, g) => { j.puntos += g; S.gana[j.n] = (S.gana[j.n] || 0) + g; };
    for (const [n, i] of S.votos) { const j = sala.todos().find(q => q.n === n); if (S.ops[i].falsa) { if (j) suma(j, PUNTOS.acierta); } else if (a) suma(a, PUNTOS.engana); } sala.pasar('resultado', SEG.resultado); sala.avisar();
  }
  return {
    empezar: escribir,
    mensaje(j, m, manda) {
      if (m.t === 'verdades' && sala.fase === 'escribir') {
        const l = Array.isArray(m.l) ? m.l.slice(0, 3).map(x => limpio(x, LARGO)) : [];
        if (l.length < 3 || l.some(x => llano(x).length < 2)) return sala.error(j, 'Completa las tres.'); if (new Set(l.map(llano)).size < 3) return sala.error(j, 'Escribe tres cosas distintas.');
        S.textos.set(j.n, l); sala.avisar();
      } else if (m.t === 'voto' && sala.fase === 'votar' && j.n !== S.autor && !S.votos.has(j.n) && Number.isInteger(m.i) && S.ops[m.i]) { S.votos.set(j.n, m.i); sala.avisar(); }
      else if (m.t === 'seguir' && manda && sala.fase === 'resultado') siguiente();
    },
    tic() {
      const f = sala.fase;
      if (f === 'escribir') { if (sala.vencio() || sala.conectados().every(j => S.textos.has(j.n))) { if (S.textos.size) barajar(); else sala.terminar(); } }
      else if (f === 'votar') { if (sala.vencio() || votan().every(j => S.votos.has(j.n))) cerrar(); } else if (f === 'resultado' && sala.vencio()) siguiente();
    },
    vista(j) {
      const f = sala.fase, v = { ronda: f === 'escribir' ? 'e' + S.vuelta : S.van, listos: f === 'escribir' ? [...S.textos.keys()] : [...S.votos.keys()] };
      if (f === 'escribir') { if (j) { v.mias = S.textos.get(j.n) || null; v.ideas = IDEAS; } return v; }
      v.total = S.total; v.autor = S.autor; v.ops = S.ops.map((o, i) => ({ i, texto: o.texto })); if (j && S.votos.has(j.n)) v.miVoto = S.votos.get(j.n);
      if (f === 'resultado') { v.ops.forEach((o, i) => { o.falsa = S.ops[i].falsa; o.votos = [...S.votos].filter(x => x[1] === i).map(x => x[0]); }); v.gana = S.gana; } return v;
    }
  };
}
