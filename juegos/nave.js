// Defensa de la nave: todos juntos contra los meteoritos. Cada jugador gira alrededor de la nave como torreta o como escudo.
const MIN = 2, SEG = { cuenta: 4, pausa: 4.5 };
const VIDA = 10, BASE = 6;
// dificultad: meteoritos de base y por oleada, velocidad de base y por oleada, y cuánto crece la cantidad con más jugadores
const DUREZA = { base: 6, suma: 3, vel: .12, velSuma: .018, equipo: .85, porJugador: .17 };
const NAVE = .15, ORBITA = .29, ESCUDO = { radio: .37, arco: .38, pausa: .45 }; // medidas: la pantalla va de -1,6 a 1,6 y de -0,9 a 0,9
const GIRO = { torreta: 4.2, escudo: 3.4 }, CADENCIA = .24, BALA = 1.9, CAMBIO = .5;
// hp: disparos que aguanta; dano: vida que quita; el de hierro solo se para con escudo
const TIPOS = {
  roca: { r: .055, hp: 1, dano: 1, vel: 1, pts: 10 }, grande: { r: .1, hp: 4, dano: 2, vel: .72, pts: 25 }, hierro: { r: .065, hp: Infinity, dano: 2, vel: .95, pts: 20 },
  gigante: { r: .24, hp: 11, dano: 5, vel: .3, pts: 100 }, reparo: { r: .06, hp: Infinity, dano: 0, vel: .8, pts: 15 }
};

module.exports = { clave: 'nave', tipo: 'accion', nombre: 'Defensa de la nave', desc: 'Todos juntos contra los meteoritos', min: MIN, rondas: BASE, coop: true, robots: true, crear };

function crear(sala) {
  const OLEADAS = sala.rondas(BASE), dura = () => S.ola * BASE / OLEADAS; // la última oleada es igual de difícil en una partida corta o larga
  const S = { ola: 0, vida: VIDA, m: [], b: [], ev: [], p: new Map(), k: 0 };
  let reloj = 0;
  const r3 = n => Math.round(n * 1000) / 1000;
  const evento = (tipo, x, y, n) => { S.ev.push([++S.k, tipo, r3(x), r3(y), n]); if (S.ev.length > 10) S.ev.shift(); };
  const jug = n => sala.todos().find(j => j.n === n);
  function piloto(j, i, tot) { if (!S.p.has(j.n)) S.p.set(j.n, { a: -Math.PI / 2 + i / tot * Math.PI * 2, x: 0, y: 0, modo: 'torreta', fuego: false, listo: 0, cambio: 0 }); return S.p.get(j.n); }
  function oleada() {
    const l = sala.conectados(); if (l.length < MIN) return sala.volver();
    S.ola++; l.forEach((j, i) => piloto(j, i, l.length));
    const o = dura(), n = l.length, cuantos = Math.round((DUREZA.base + DUREZA.suma * o) * (DUREZA.equipo + DUREZA.porJugador * n)), cola = [];
    for (let i = 0; i < cuantos; i++) { const z = Math.random(); cola.push(o >= 2 && z < .1 + .02 * o ? 'hierro' : o >= 2 && z < .24 + .05 * o ? 'grande' : 'roca'); }
    if (o >= 2 && !cola.includes('hierro')) cola[Math.floor(cola.length / 2)] = 'hierro';
    if (o % 2 === 0) cola.splice(Math.floor(cola.length * .6), 0, 'reparo');
    if (S.ola === OLEADAS) cola.splice(Math.floor(cola.length * .35), 0, 'gigante');
    S.cola = cola; S.cada = (15 + o) / cola.length; S.sig = 0; S.m = []; S.b = [];
    sala.pasar('cuenta', SEG.cuenta); sala.avisar();
  }
  function lanzar(tipo) {
    const a = Math.random() * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), d = Math.min(1.6 / Math.max(.001, Math.abs(c)), .9 / Math.max(.001, Math.abs(s))) + TIPOS[tipo].r;
    poner(tipo, c * d, s * d);
  }
  function poner(tipo, x, y) {
    const T = TIPOS[tipo], d = Math.hypot(x, y), n = sala.conectados().length, v = (DUREZA.vel + DUREZA.velSuma * dura()) * T.vel * (.9 + Math.random() * .25) * (d / 1.2 * .4 + .6);
    S.m.push({ k: ++S.k, tipo, x, y, vx: -x / d * v, vy: -y / d * v, hp: tipo === 'gigante' ? T.hp * n : T.hp, max: tipo === 'gigante' ? T.hp * n : T.hp });
  }
  function puntos(n, k) { const j = jug(n); if (j) j.puntos += k; }
  function perdio() { sala.terminar({ gano: false, titulo: 'La nave cayó en la oleada ' + S.ola }); }
  function revienta(m) { if (m.tipo === 'grande') { const a = Math.atan2(m.y, m.x), d = Math.hypot(m.x, m.y); if (d > .5) [-.22, .22].forEach(q => poner('roca', Math.cos(a + q) * d, Math.sin(a + q) * d)); } }
  function paso(t, dt) {
    if (S.cola.length && t >= S.sig) { S.sig = t + S.cada * (.6 + Math.random() * .8); lanzar(S.cola.shift()); }
    for (const [n, p] of S.p) {
      const j = jug(n); if (!j || !j.con) continue;
      if (Math.hypot(p.x, p.y) > .25) { // gira hacia donde apunta la palanca, por el camino más corto
        const q = Math.atan2(Math.sin(Math.atan2(p.y, p.x) - p.a), Math.cos(Math.atan2(p.y, p.x) - p.a)), g = GIRO[p.modo] * dt; p.a += Math.max(-g, Math.min(g, q));
      }
      if (p.modo === 'torreta' && p.fuego && t >= p.listo) { p.listo = t + CADENCIA; S.b.push({ k: ++S.k, n, x: Math.cos(p.a) * (ORBITA + .06), y: Math.sin(p.a) * (ORBITA + .06), vx: Math.cos(p.a) * BALA, vy: Math.sin(p.a) * BALA }); }
    }
    for (const b of S.b) { b.x += b.vx * dt; b.y += b.vy * dt; }
    let aviso = false;
    for (const m of S.m) {
      m.x += m.vx * dt; m.y += m.vy * dt; const T = TIPOS[m.tipo];
      for (const b of S.b) if (!b.fin && !m.fin && m.tipo !== 'reparo' && Math.hypot(b.x - m.x, b.y - m.y) < T.r + .022) {
        b.fin = true;
        if (m.tipo === 'hierro') { evento('rebota', b.x, b.y, b.n); continue; }
        if (--m.hp <= 0) { m.fin = true; puntos(b.n, T.pts); evento(m.tipo === 'gigante' ? 'gran' : 'pum', m.x, m.y, b.n); revienta(m); aviso = true; } else { if (m.tipo === 'gigante') puntos(b.n, 2); evento('toque', b.x, b.y, b.n); }
      }
      if (m.fin) continue;
      const d = Math.hypot(m.x, m.y), a = Math.atan2(m.y, m.x);
      if (d - T.r < ESCUDO.radio + .015 && d > ORBITA - .04) for (const [n, p] of S.p) {
        const j = jug(n); if (!j || !j.con) continue;
        const q = Math.abs(Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a)));
        if (m.tipo === 'reparo') { if (q < (p.modo === 'escudo' ? ESCUDO.arco : .26)) { m.fin = true; S.vida = Math.min(VIDA, S.vida + 2); puntos(n, T.pts); evento('reparo', m.x, m.y, n); aviso = true; break; } continue; }
        if (p.modo !== 'escudo' || q > ESCUDO.arco || t < p.listo) continue;
        p.listo = t + ESCUDO.pausa; // después de cada golpe el escudo se apaga un instante
        if (m.tipo === 'gigante') { if (t > (m.freno || 0)) { m.freno = t + .5; m.x *= 1.12; m.y *= 1.12; evento('escudo', m.x * .6, m.y * .6, n); } break; } // el escudo lo empuja, pero no lo rompe
        m.fin = true; puntos(n, T.pts * 2); evento('escudo', m.x, m.y, n); aviso = true; break;
      }
      if (!m.fin && d < NAVE + T.r * .7) { m.fin = true; aviso = true; if (T.dano) { S.vida = Math.max(0, S.vida - T.dano); evento('choque', m.x, m.y, -1); } }
    }
    S.m = S.m.filter(m => !m.fin); S.b = S.b.filter(b => !b.fin && Math.abs(b.x) < 1.7 && Math.abs(b.y) < 1);
    if (aviso) sala.avisar();
    if (S.vida <= 0) return perdio();
    if (!S.cola.length && !S.m.length) { if (S.ola >= OLEADAS) return sala.terminar({ gano: true, titulo: '¡Salvaron la nave!' }); sala.pasar('pausa', SEG.pausa); sala.avisar(); }
  }
  const juego = {
    empezar: oleada,
    mensaje(j, m) {
      const p = S.p.get(j.n); if (!p) return;
      if (m.t === 'palanca') { const x = Number(m.x) || 0, y = Number(m.y) || 0; if (isFinite(x) && isFinite(y)) { p.x = Math.max(-1, Math.min(1, x)); p.y = Math.max(-1, Math.min(1, y)); } }
      else if (m.t === 'fuego') p.fuego = !!m.v;
      else if (m.t === 'modo' && reloj > p.cambio) { p.cambio = reloj + CAMBIO; p.modo = p.modo === 'torreta' ? 'escudo' : 'torreta'; sala.avisar(); }
    },
    seFue(j) { const p = S.p.get(j.n); if (p) { p.x = p.y = 0; p.fuego = false; } },
    tic(t, dt) {
      reloj = t;
      if (sala.fase === 'cuenta' && sala.vencio()) { sala.pasar('defensa'); sala.avisar(); }
      else if (sala.fase === 'pausa' && sala.vencio()) return oleada();
      else if (sala.fase === 'defensa') for (let i = 0; i < 2 && sala.fase === 'defensa'; i++) paso(t, dt / 2);
      else for (const p of S.p.values()) if (Math.hypot(p.x, p.y) > .25) { const q = Math.atan2(Math.sin(Math.atan2(p.y, p.x) - p.a), Math.cos(Math.atan2(p.y, p.x) - p.a)); p.a += Math.max(-GIRO[p.modo] * dt, Math.min(GIRO[p.modo] * dt, q)); }
      if (sala.fase === 'final') return;
      sala.cuadro({ v: S.vida, p: [...S.p].filter(x => { const j = jug(x[0]); return j && j.con; }).map(([n, p]) => [n, r3(p.a), p.modo === 'escudo' ? (t < p.listo ? 2 : 1) : 0]), m: S.m.map(m => [m.k, m.tipo, r3(m.x), r3(m.y), m.max === Infinity ? 1 : r3(m.hp / m.max)]), b: S.b.map(b => [b.k, b.n, r3(b.x), r3(b.y), r3(Math.atan2(b.vy, b.vx))]), e: S.ev });
    },
    vista(j) {
      const p = j && S.p.get(j.n), v = { ronda: S.ola, vida: S.vida, tope: VIDA };
      if (j) { v.dentro = !!p; if (p) v.modo = p.modo; }
      return v;
    }
  };
  juego.robot = (j, t, h) => { // completa lo que falta: escudo si nadie cubre, torreta si sobran
    const p = S.p.get(j.n), m = j.mem; if (!p || sala.fase !== 'defensa') { if (p) p.fuego = false; return; }
    if (t > (m.rol || 0)) {
      m.rol = t + 1.5 + Math.random() * 1.5; const l = [...S.p].filter(x => { const q = jug(x[0]); return q && q.con; }), e = l.filter(x => x[1].modo === 'escudo').length, falta = Math.floor(l.length / 2);
      if ((p.modo === 'torreta' && e < falta) || (p.modo === 'escudo' && e > falta + (l.length % 2))) juego.mensaje(j, { t: 'modo' });
    }
    if (t < (m.piensa || 0)) return; m.piensa = t + .07 + .6 * (1 - h);
    const esc = p.modo === 'escudo', tomados = sala.conectados().filter(q => q !== j && q.robot).map(q => q.mem.obj);
    let mejor = null, min = 9;
    for (const o of S.m) {
      if (!esc && (o.tipo === 'hierro' || o.tipo === 'reparo')) continue;
      const d = Math.hypot(o.x, o.y) - (esc && o.tipo === 'hierro' ? .35 : esc && o.tipo === 'reparo' ? .2 : 0) + (tomados.includes(o.k) ? .5 : 0); if (d < min) { min = d; mejor = o; }
    }
    m.obj = mejor && mejor.k; p.fuego = !esc && !!mejor; if (!mejor) return;
    const a = Math.atan2(mejor.y, mejor.x) + (Math.random() - .5) * (1 - h) * .4; p.x = Math.cos(a); p.y = Math.sin(a);
  };
  return juego;
}
