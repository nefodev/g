// Duelo de vaqueros: espera el "¡FUEGO!" y toca antes que tu rival. El tiempo lo mide cada celular, así la conexión no influye.
const { ahora, azar } = require('./_util.js');
const MIN = 2, SEG = { presenta: 3, minimo: 1.8, extra: 4.2, fuego: 3, gracia: .6, resultado: 3.8 };

module.exports = { clave: 'duelo', tipo: 'accion', nombre: 'Duelo de vaqueros', desc: 'Espera el ¡FUEGO! y dispara primero', min: MIN, rondas: 0, robots: true, crear };

function crear(sala) {
  const S = { ronda: 0, pares: [], aparte: [] }; // aparte: duelos entre robots, que no se muestran
  function armar() { // todos contra todos, con las vueltas necesarias para que haya al menos 10 duelos (5 en la partida corta); de a dos son impares, para que no empaten
    const l = sala.conectados().map(j => j.n), p = [];
    for (let i = 0; i < l.length; i++) for (let k = i + 1; k < l.length; k++) { if (jug(l[i]).robot && jug(l[k]).robot) { S.aparte.push([l[i], l[k]]); continue; } p.push(Math.random() < .5 ? [l[i], l[k]] : [l[k], l[i]]); }
    const veces = S.veces = p.length === 1 ? sala.rondas(10) | 1 : Math.ceil(sala.rondas(10) / p.length);
    for (let v = 0; v < veces; v++) S.pares.push(...azar(p));
    S.total = S.pares.length;
  }
  const jug = n => sala.todos().find(j => j.n === n);
  function siguiente() {
    if (sala.conectados().length < MIN) return sala.volver();
    let par; do par = S.pares.shift(); while (par && !par.every(n => jug(n) && jug(n).con) && ++S.ronda);
    if (!par) { for (let v = 0; v < S.veces; v++) S.aparte.forEach(q => { const j = jug(azar(q)[0]); if (j) j.puntos++; }); return sala.terminar(); }
    S.ronda++; S.par = par; S.tiros = {}; S.res = null;
    sala.pasar('presenta', SEG.presenta); sala.avisar();
  }
  function resultado(res) {
    S.res = res; if (res.gana != null && jug(res.gana)) jug(res.gana).puntos++;
    sala.pasar('resultado', SEG.resultado); sala.avisar();
  }
  function decidir() {
    const [a, b] = S.par, x = S.tiros[a], y = S.tiros[b];
    resultado({ gana: x == null && y == null ? null : y == null || x < y ? a : x == null || y < x ? b : null, empate: x != null && x === y, ms: S.tiros });
  }
  const juego = {
    empezar() { armar(); siguiente(); },
    mensaje(j, m) {
      if (m.t !== 'tiro' || !S.par.includes(j.n)) return;
      const otro = S.par.find(n => n !== j.n);
      if (sala.fase === 'quietos' || (sala.fase === 'fuego' && m.antes)) return resultado({ gana: otro, falsa: j.n, ms: {} });
      if (sala.fase !== 'fuego' || S.tiros[j.n] != null) return;
      const ms = Number(m.ms); if (!isFinite(ms)) return;
      S.tiros[j.n] = Math.round(Math.max(80, Math.min(ms, (ahora() - S.fuego) * 1000 + 30)));
      if (S.tiros[otro] != null) decidir();
    },
    tic(t) {
      if (sala.fase === 'presenta' && sala.vencio()) { sala.pasar('quietos'); S.cuando = t + SEG.minimo + Math.random() * SEG.extra; sala.avisar(); }
      else if (sala.fase === 'quietos' && t >= S.cuando) { S.fuego = t; sala.pasar('fuego', SEG.fuego); sala.avisar(); }
      else if (sala.fase === 'fuego') { const uno = Object.values(S.tiros)[0]; if (sala.vencio() || (uno != null && t - S.fuego > uno / 1000 + SEG.gracia)) decidir(); }
      else if (sala.fase === 'resultado' && sala.vencio()) siguiente();
    },
    vista: () => ({ ronda: S.ronda, rondas: S.total, par: S.par, res: S.res })
  };
  juego.robot = (j, t, h) => {
    const m = j.mem; if (!S.par.includes(j.n)) return;
    if (m.duelo !== S.ronda) { m.duelo = S.ronda; m.ms = 560 - 330 * h + Math.random() * (210 - 90 * h); m.antes = Math.random() < .13 - .1 * h ? SEG.minimo * .6 + Math.random() * 3 : 0; m.desde = 0; }
    if (sala.fase === 'quietos' && m.antes) { m.desde = m.desde || t; if (t - m.desde > m.antes) { m.antes = 0; juego.mensaje(j, { t: 'tiro', antes: 1 }); } } // a veces se adelanta
    else if (sala.fase === 'fuego' && S.tiros[j.n] == null && (t - S.fuego) * 1000 >= m.ms) juego.mensaje(j, { t: 'tiro', ms: m.ms });
  };
  return juego;
}
