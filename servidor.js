// Patio de Juegos: servidor con salas por código. Sirve igual en internet o en un computador de la casa.
// Uso: node servidor.js            (elige la dirección de la red solo)
//      node servidor.js 192.168.1.5   (para forzar una dirección)
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const PREGUNTAS = require('./preguntas.js');

const PUERTO = Number(process.env.PORT) || 3000;
const MAX = 6, MIN = 2;
const SUMO_RONDAS = 3, MENTIRA_RONDAS = 5;
const SEG = { cuenta: 3.5, finRonda: 4, escribir: 75, votar: 45, suspenso: 3.2, redoble: 2.6, revelar: 12 };
// Sumo: segundos con la tarima completa, segundos hasta quedar chica y segundos hasta desaparecer
const TARIMA = { completa: 14, achica: 14, final: 4, chica: .36 };
// peso de los luchadores: menos embestida y rebote, y más freno = más pesados
const PESO = { embiste: 1.35, rebote: .95, extra: .12, freno: 2.6, avance: 3 };
const BARRERA = { tramos: 8, vida: 3 }; // cada tramo aguanta 3 golpes (los fuertes valen por 2)
const PODERES = { grande: 6, rapido: 6, fuerte: 7 }, CADA_PODER = 5; // duración de cada uno y cada cuánto cae uno nuevo

/* ---------- dirección de red ---------- */
function direcciones() {
  const r = [], redes = os.networkInterfaces();
  for (const n in redes) for (const d of redes[n]) {
    if ((d.family !== 'IPv4' && d.family !== 4) || d.internal || d.address.startsWith('169.254')) continue;
    const virtual = /vethernet|virtual|vmware|vbox|docker|wsl|br-|tun|tap|tailscale|zerotier/i.test(n);
    r.push({ ip: d.address, peso: (virtual ? 10 : 0) + (d.address.startsWith('192.168.') ? 0 : 1) });
  }
  return r.sort((a, b) => a.peso - b.peso).map(d => d.ip);
}
const forzada = process.argv[2];
const urlJugar = () => `http://${forzada || direcciones()[0] || 'localhost'}:${PUERTO}`;

/* ---------- archivos ---------- */
const ARCHIVOS = {
  '/': ['control.html', 'text/html; charset=utf-8'], '/tv': ['tv.html', 'text/html; charset=utf-8'],
  '/arte.js': ['arte.js', 'text/javascript; charset=utf-8'], '/sonido.js': ['sonido.js', 'text/javascript; charset=utf-8'], '/qr.js': ['qr.js', 'text/javascript; charset=utf-8'],
  '/titulo.woff2': ['titulo.woff2', 'font/woff2'], '/texto.woff2': ['texto.woff2', 'font/woff2']
};
const servidor = http.createServer((req, res) => {
  const a = ARCHIVOS[req.url.split('?')[0].replace(/(.)\/$/, '$1')];
  if (!a) { res.writeHead(404); return res.end('No existe'); }
  res.writeHead(200, { 'Content-Type': a[1], 'Cache-Control': 'no-cache' });
  fs.createReadStream(path.join(__dirname, 'public', a[0])).pipe(res);
});

/* ---------- WebSocket mínimo ---------- */
function conectar(socket, alMensaje, alCerrar) {
  let buf = Buffer.alloc(0), viva = true;
  const c = { visto: Date.now(), enviar, cerrar };
  function trama(op, datos) {
    const n = datos.length; let cab;
    if (n < 126) cab = Buffer.from([0x80 | op, n]);
    else if (n < 65536) { cab = Buffer.alloc(4); cab[0] = 0x80 | op; cab[1] = 126; cab.writeUInt16BE(n, 2); }
    else { cab = Buffer.alloc(10); cab[0] = 0x80 | op; cab[1] = 127; cab.writeBigUInt64BE(BigInt(n), 2); }
    if (viva) socket.write(Buffer.concat([cab, datos]));
  }
  function enviar(o, descartable) {
    if (descartable && socket.writableLength > 20000) return; // si va lento, saltamos cuadros
    trama(1, Buffer.from(JSON.stringify(o)));
  }
  function cerrar() { if (!viva) return; viva = false; clearInterval(latido); socket.destroy(); alCerrar(); }
  const latido = setInterval(() => { if (Date.now() - c.visto > 12000) cerrar(); else trama(9, Buffer.alloc(0)); }, 4000);
  socket.setNoDelay(true);
  socket.on('error', cerrar); socket.on('close', cerrar); socket.on('end', cerrar);
  socket.on('data', d => {
    c.visto = Date.now(); buf = Buffer.concat([buf, d]);
    while (viva && buf.length >= 2) {
      const op = buf[0] & 15; let n = buf[1] & 127, i = 2;
      if (!(buf[1] & 128) || n === 127) return cerrar();
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); i = 4; }
      if (n > 4096) return cerrar();
      if (buf.length < i + 4 + n) return;
      const m = buf.subarray(i, i + 4), datos = Buffer.from(buf.subarray(i + 4, i + 4 + n));
      for (let k = 0; k < n; k++) datos[k] ^= m[k & 3];
      buf = buf.subarray(i + 4 + n);
      if (op === 8) return cerrar();
      if (op === 9) trama(10, datos);
      if (op === 1) { let o = null; try { o = JSON.parse(datos.toString()); } catch (e) {} if (o && typeof o === 'object') alMensaje(o); }
    }
  });
  return c;
}
servidor.on('upgrade', (req, socket) => {
  const llave = req.headers['sec-websocket-key'];
  if (!llave) return socket.destroy();
  const ok = crypto.createHash('sha1').update(llave + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + ok + '\r\n\r\n');
  if (req.url.startsWith('/ws-tv')) {
    // la TV puede pedir su código anterior, para volver a su sala si se recarga
    const pedido = codigoLimpio((req.url.split('sala=')[1] || ''));
    const sala = salas.get(pedido) || abrirSala(pedido);
    const c = conectar(socket, () => {}, () => { if (sala) sala.teles.delete(c); });
    if (!sala) { c.enviar({ t: 'ocupado' }); return setTimeout(c.cerrar, 500); }
    sala.teles.add(c); c.enviar(sala.vista(null));
  } else {
    let j = null, sala = null;
    const c = conectar(socket, m => {
      if (m.t === 'hola') {
        const s = salas.get(codigoLimpio(m.sala));
        if (!s) return c.enviar({ t: 'noSala' });
        if (sala && sala !== s && j) sala.desconectar(j, c);
        sala = s; j = s.entrar(c, m);
      } else if (j && j.con === c) sala.mensaje(j, m);
    }, () => { if (j) sala.desconectar(j, c); });
  }
});

/* ---------- salas ---------- */
const salas = new Map(), LETRAS = 'BCDFGHJKLMNPQRSTVWXZ', MAX_SALAS = 300; // sin vocales: no se forman palabras
const codigoLimpio = t => { const c = String(t || '').toUpperCase().slice(0, 4); return c.length === 4 && [...c].every(l => LETRAS.includes(l)) ? c : ''; };
function abrirSala(codigo) {
  if (salas.size >= MAX_SALAS) return null;
  while (!codigo || salas.has(codigo)) codigo = Array.from({ length: 4 }, () => LETRAS[crypto.randomInt(LETRAS.length)]).join('');
  const s = crearSala(codigo); salas.set(codigo, s); return s;
}
const ahora = () => Date.now() / 1000;
const azar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
const limpio = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const R = 0.115; // radio del luchador; la plataforma parte con radio 1
const llano = t => limpio(t, 60).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, '').replace(/^(el|la|los|las|un|una|unos|unas) /, '').trim();

function crearSala(codigo) {
const teles = new Set();
let jugadores = [];
let S = { juego: null, fase: 'sala' };
const conectados = () => jugadores.filter(j => j.con);
const anfitrion = () => conectados()[0];
const fase = (f, seg) => { S.fase = f; S.hasta = seg ? ahora() + seg : 0; };

function entrar(con, m) {
  const id = limpio(m.id, 40), nombre = limpio(m.nombre, 12);
  if (!id) return null;
  let j = jugadores.find(x => x.id === id);
  if (!j) {
    if (!nombre) { con.enviar({ t: 'pedirNombre' }); return null; }
    if (jugadores.length >= MAX) { // cede el puesto de alguien que ya se fue
      const ido = jugadores.find(x => !x.con && Date.now() - x.fuera > 20000);
      if (!ido) { con.enviar({ t: 'lleno' }); return null; }
      jugadores = jugadores.filter(x => x !== ido);
    }
    let n = 0; while (jugadores.some(x => x.n === n)) n++;
    j = { id, n, nombre, puntos: 0, x: 0, y: 0 };
    jugadores.push(j);
  } else if (j.con && j.con !== con) { const vieja = j.con; j.con = null; vieja.enviar({ t: 'otra' }); setTimeout(vieja.cerrar, 200); }
  if (nombre) j.nombre = nombre;
  j.con = con; avisar(); return j;
}
function mensaje(j, m) {
  const manda = anfitrion() === j;
  if (m.t === 'palanca' && S.juego === 'sumo') {
    let x = Number(m.x) || 0, y = Number(m.y) || 0; const d = Math.hypot(x, y);
    if (!isFinite(d)) return;
    if (d > 1) { x /= d; y /= d; }
    j.x = x; j.y = y;
  } else if (m.t === 'embiste') embestir(j);
  else if (m.t === 'mentira') recibirMentira(j, m.texto);
  else if (m.t === 'voto') recibirVoto(j, m.i);
  else if (m.t === 'salir') { const c = j.con; j.con = null; jugadores = jugadores.filter(x => x !== j); c.enviar({ t: 'pedirNombre' }); avisar(); }
  else if (!manda) return;
  else if (m.t === 'jugar' && (S.fase === 'sala' || S.fase === 'final') && conectados().length >= MIN) {
    if (m.juego !== 'sumo' && m.juego !== 'mentira') return;
    jugadores = jugadores.filter(x => x.con);
    jugadores.forEach(x => { x.puntos = 0; x.x = x.y = 0; });
    S = { juego: m.juego, ronda: 0 };
    m.juego === 'sumo' ? rondaSumo() : rondaMentira();
  } else if (m.t === 'seguir' && S.fase === 'revelar') { finRevelar(); avisar(); }
  else if (m.t === 'sala') { S = { juego: null, fase: 'sala' }; avisar(); }
}

/* ---------- Sumo ---------- */
function rondaSumo() {
  const l = azar(conectados());
  if (l.length < MIN) { S = { juego: null, fase: 'sala' }; return avisar(); }
  S.ronda++; S.radio = 1; S.ganan = [];
  S.luch = l.map((j, i) => { const a = i / l.length * Math.PI * 2 + Math.PI; return { j, x: Math.cos(a) * .62, y: Math.sin(a) * .62, vx: 0, vy: 0, dx: -Math.cos(a), dy: -Math.sin(a), vivo: true, lista: 0, golpe: 0, poder: null, hasta: 0 }; });
  S.barrera = Array(BARRERA.tramos).fill(BARRERA.vida); S.items = []; S.subita = false; S.proximo = 0;
  fase('cuenta', SEG.cuenta); avisar();
}
function embestir(j) {
  if (S.juego !== 'sumo' || S.fase !== 'pelea') return;
  const p = S.luch.find(l => l.j === j), t = ahora();
  if (!p || !p.vivo || t < p.lista) return;
  p.lista = t + 2; const f = p.poder === 'grande' ? PESO.embiste * .85 : PESO.embiste; p.vx += p.dx * f; p.vy += p.dy * f; p.golpe = t + .35;
}
const radio = p => p.poder === 'grande' ? R * 1.45 : R;
function poderes(t) { // aparecen, se toman y se acaban
  let cambio = false;
  for (const p of S.luch) if (p.poder && t > p.hasta) { p.poder = null; cambio = true; }
  if (t > S.proximo && S.items.length < 2 && S.radio > .45) {
    S.proximo = t + CADA_PODER;
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * S.radio * .72, x = Math.cos(a) * d, y = Math.sin(a) * d;
      if (S.luch.some(p => p.vivo && Math.hypot(p.x - x, p.y - y) < .3) || S.items.some(o => Math.hypot(o.x - x, o.y - y) < .3)) continue;
      S.items.push({ k: S.kItem = (S.kItem || 0) + 1, tipo: azar(Object.keys(PODERES))[0], x, y }); break;
    }
  }
  S.items = S.items.filter(o => {
    if (Math.hypot(o.x, o.y) > S.radio - .04) return false;
    const p = S.luch.filter(l => l.vivo && Math.hypot(l.x - o.x, l.y - o.y) < radio(l) + .07)[0];
    if (!p) return true;
    p.poder = o.tipo; p.hasta = t + PODERES[o.tipo]; cambio = true; return false;
  });
  if (cambio) avisar();
}
const tramo = p => Math.floor(((Math.atan2(p.y, p.x) / (Math.PI * 2) + 1) % 1) * BARRERA.tramos) % BARRERA.tramos;
function paso(dt) {
  const vivos = S.luch.filter(l => l.vivo);
  for (const p of vivos) {
    const { x, y } = p.j, d = Math.hypot(x, y);
    if (d > .15) { p.dx = x / d; p.dy = y / d; }
    const ac = p.poder === 'rapido' ? PESO.avance * 1.45 : PESO.avance; p.vx += x * ac * dt; p.vy += y * ac * dt;
    const f = Math.exp(-PESO.freno * dt); p.vx *= f; p.vy *= f;
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
  for (let i = 0; i < vivos.length; i++) for (let k = i + 1; k < vivos.length; k++) {
    const a = vivos[i], b = vivos[k]; let nx = b.x - a.x, ny = b.y - a.y, d = Math.hypot(nx, ny);
    const toca = radio(a) + radio(b);
    if (d >= toca) continue;
    if (d < 1e-6) { nx = 1; ny = 0; d = 1; } nx /= d; ny /= d;
    // el grande pesa el doble: se mueve menos y empuja más
    const ma = a.poder === 'grande' ? 2.2 : 1, mb = b.poder === 'grande' ? 2.2 : 1, ka = 2 * mb / (ma + mb), kb = 2 * ma / (ma + mb), sep = (toca - Math.min(d, toca)) / 2;
    a.x -= nx * sep * ka; a.y -= ny * sep * ka; b.x += nx * sep * kb; b.y += ny * sep * kb;
    const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (v > 0) { // rebote con un poco de empuje extra para que se sienta
      const fa = a.poder === 'fuerte', fb = b.poder === 'fuerte', ia = (v * PESO.rebote + PESO.extra) * ka * (fb ? 1.75 : 1) * (fa ? .6 : 1), ib = (v * PESO.rebote + PESO.extra) * kb * (fa ? 1.75 : 1) * (fb ? .6 : 1);
      a.vx -= nx * ia; a.vy -= ny * ia; b.vx += nx * ib; b.vy += ny * ib;
      const t = ahora();
      if (v > .5) S.choque = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, k: (S.choque ? S.choque.k : 0) + 1, v: Math.round(v * 10) / 10 };
      if (v > .5) { if (a.golpe > t) a.vx *= .5, a.vy *= .5; if (b.golpe > t) b.vx *= .5, b.vy *= .5; }
    }
  }
  for (const p of vivos) { // la barrera frena, devuelve y se va rompiendo
    const d = Math.hypot(p.x, p.y), tope = S.radio - radio(p) * .6, i = tramo(p);
    if (d <= tope || d < 1e-6 || !S.barrera[i]) continue;
    const nx = p.x / d, ny = p.y / d, v = p.vx * nx + p.vy * ny, t = ahora();
    p.x = nx * Math.max(0, tope); p.y = ny * Math.max(0, tope);
    if (v <= 0) continue;
    p.vx -= nx * v * 1.45; p.vy -= ny * v * 1.45;
    if (v > .22 && t > (p.choco || 0)) { p.choco = t + .25; S.barrera[i] = Math.max(0, S.barrera[i] - (v > .6 || p.poder === 'grande' ? 2 : 1)); }
  }
  let caen = vivos.filter(p => Math.hypot(p.x, p.y) > S.radio);
  // si caen todos los que quedaban a la vez, gana el que estaba más al centro: así no hay empates
  if (caen.length && caen.length === vivos.length) { const mejor = caen.reduce((a, b) => Math.hypot(b.x, b.y) < Math.hypot(a.x, a.y) ? b : a); caen = caen.filter(p => p !== mejor); }
  caen.forEach(p => { p.vivo = false; });
  const quedan = vivos.length - caen.length;
  if (quedan <= 1) {
    const g = vivos.filter(p => p.vivo);
    g.forEach(p => { p.j.puntos += 3; });
    if (S.luch.length > 2) caen.forEach(p => { p.j.puntos += 1; });
    S.ganan = g.map(p => p.j.n);
    fase('finRonda', SEG.finRonda);
  }
  if (caen.length) avisar();
}

/* ---------- El mentiroso ---------- */
let mazo = [];
function rondaMentira() {
  if (conectados().length < MIN) { S = { juego: null, fase: 'sala' }; return avisar(); }
  if (!mazo.length) mazo = azar(PREGUNTAS);
  S.ronda++; S.q = mazo.pop(); S.mentiras = new Map(); S.votos = new Map(); S.ops = null;
  fase('escribir', SEG.escribir); avisar();
}
function recibirMentira(j, texto) {
  if (S.fase !== 'escribir') return;
  texto = limpio(texto, 40).replace(/\.$/, ''); const ll = llano(texto), error = e => j.con.enviar({ t: 'error', texto: e });
  if (!ll) return error('Escribe algo primero.');
  if ([S.q.v].concat(S.q.tambien || []).some(v => llano(v) === ll)) return error('¡Muy cerca de la verdad! Inventa otra.');
  for (const [k, t] of S.mentiras) if (k !== j.n && llano(t) === ll) return error('Alguien ya escribió eso. Inventa otra.');
  S.mentiras.set(j.n, texto); revisar(); avisar();
}
function abrirVotos() {
  const ops = [{ texto: S.q.v, verdad: true, de: null }];
  for (const [n, texto] of S.mentiras) ops.push({ texto, de: n });
  for (const f of azar(S.q.f)) if (ops.length < 5 && !ops.some(o => llano(o.texto) === llano(f))) ops.push({ texto: f, de: null });
  S.ops = azar(ops); fase('votar', SEG.votar);
}
function recibirVoto(j, i) {
  if (S.fase !== 'votar' || !Number.isInteger(i) || !S.ops[i] || S.ops[i].de === j.n || S.votos.has(j.n)) return;
  S.votos.set(j.n, i); revisar(); avisar();
}
function suspenso() { // primero las mentiras que engañaron a alguien, una por una; la verdad al final
  const veces = new Map(); for (const i of S.votos.values()) veces.set(i, (veces.get(i) || 0) + 1);
  S.orden = [...veces.keys()].filter(i => !S.ops[i].verdad).sort((a, b) => veces.get(a) - veces.get(b));
  S.paso = 0; pasoSuspenso();
}
function pasoSuspenso() { // cada mentira: primero se señala con sus votos y luego se dice de quién es
  if (S.paso >= S.orden.length * 2) { if (S.paso > S.orden.length * 2) return revelar(); fase('suspenso', SEG.redoble); }
  else fase('suspenso', S.paso % 2 ? SEG.suspenso * .55 : SEG.suspenso * .45);
}
function revelar() {
  S.gana = {};
  const suma = (n, k) => { const j = jugadores.find(x => x.n === n); if (j) { j.puntos += k; S.gana[n] = (S.gana[n] || 0) + k; } };
  for (const [n, i] of S.votos) { const o = S.ops[i]; if (o.verdad) suma(n, 2); else if (o.de != null) suma(o.de, 1); }
  fase('revelar', SEG.revelar);
}
function finRevelar() { if (S.ronda >= MENTIRA_RONDAS) fase('final'); else rondaMentira(); }
function revisar() {
  const c = conectados(); if (!c.length) return;
  if (S.fase === 'escribir' && c.every(j => S.mentiras.has(j.n))) abrirVotos();
  else if (S.fase === 'votar' && c.every(j => S.votos.has(j.n))) suspenso();
}

/* ---------- lo que ve cada pantalla ---------- */
function vista(j) {
  const a = anfitrion();
  const v = {
    t: 'estado', juego: S.juego, fase: S.fase, ronda: S.ronda, resta: S.hasta ? Math.max(0, S.hasta - ahora()) : 0,
    rondas: S.juego === 'sumo' ? SUMO_RONDAS : MENTIRA_RONDAS, min: MIN, sala: codigo, local: j ? undefined : urlJugar(),
    jugadores: jugadores.map(p => ({ n: p.n, nombre: p.nombre, puntos: p.puntos, aqui: !!p.con, manda: p === a }))
  };
  if (S.juego === 'sumo' && S.luch) {
    v.vivos = S.luch.filter(l => l.vivo).map(l => l.j.n); v.pelean = S.luch.map(l => l.j.n); v.ganan = S.ganan; v.subita = S.subita;
    const l = j && S.luch.find(p => p.j === j);
    if (l && l.poder) v.poder = { tipo: l.poder, resta: Math.max(0, l.hasta - ahora()) };
  }
  if (S.juego === 'mentira' && S.q && S.fase !== 'final') {
    v.pregunta = S.q.p; v.categoria = S.q.c;
    v.listos = S.fase === 'escribir' ? [...S.mentiras.keys()] : S.fase === 'votar' ? [...S.votos.keys()] : [];
    if (S.fase === 'votar') v.ops = S.ops.map((o, i) => ({ i, texto: o.texto, mia: !!j && o.de === j.n }));
    if (S.fase === 'suspenso') { // no se manda a nadie lo que todavía no se revela
      const s = Math.floor(S.paso / 2); v.paso = S.paso; v.redoble = s >= S.orden.length; v.actual = v.redoble ? -1 : S.orden[s];
      v.ops = S.ops.map((o, i) => {
        const k = S.orden.indexOf(i), votos = [...S.votos].filter(x => x[1] === i).map(x => x[0]);
        if (k < 0 || k > s) return { i, texto: o.texto };
        return k < s || S.paso % 2 ? { i, texto: o.texto, dicha: true, de: o.de, votos } : { i, texto: o.texto, votos };
      });
    }
    if (S.fase === 'revelar') {
      v.ops = S.ops.map((o, i) => ({ i, texto: o.texto, verdad: !!o.verdad, de: o.de, votos: [...S.votos].filter(x => x[1] === i).map(x => x[0]) }));
      v.gana = S.gana;
    }
    if (j) { v.miMentira = S.mentiras.get(j.n) || ''; v.miVoto = S.votos.has(j.n) ? S.votos.get(j.n) : -1; }
  }
  if (j) { v.yo = j.n; v.manda = j === a; }
  return v;
}
function avisar() {
  teles.forEach(c => c.enviar(vista(null)));
  jugadores.forEach(j => { if (j.con) j.con.enviar(vista(j)); });
}

/* ---------- reloj ---------- */
let antes = ahora(), empezo = 0, vacia = 0;
function tic() {
  const t = ahora(), dt = Math.min(.1, t - antes); antes = t;
  if (S.fase === 'sala') {
    const n = jugadores.length;
    jugadores = jugadores.filter(j => j.con || Date.now() - j.fuera < 20000);
    if (jugadores.length !== n) avisar();
    return;
  }
  const vencio = S.hasta && t >= S.hasta;
  if (S.juego === 'sumo') {
    if (S.fase === 'cuenta' && vencio) { fase('pelea'); empezo = t; avisar(); }
    else if (S.fase === 'pelea') {
      const e = t - empezo - TARIMA.completa;
      S.radio = e < 0 ? 1 : e < TARIMA.achica ? 1 - (1 - TARIMA.chica) * e / TARIMA.achica : Math.max(0, TARIMA.chica * (1 - (e - TARIMA.achica) / TARIMA.final));
      if (!S.subita && e >= TARIMA.achica) { S.subita = true; S.barrera.fill(0); avisar(); }
      if (!S.proximo) S.proximo = t + 2;
      poderes(t);
      for (let i = 0; i < 3 && S.fase === 'pelea'; i++) paso(dt / 3);
    } else if (S.fase === 'finRonda' && vencio) { if (S.ronda >= SUMO_RONDAS) { fase('final'); avisar(); } else rondaSumo(); }
    if (S.luch && S.fase !== 'final') {
      const r = n => Math.round(n * 1000) / 1000;
      const f = { t: 'cuadro', r: r(S.radio), c: S.choque, a: S.radio < 1 ? 1 : 0, b: S.barrera.join(''), p: S.items.map(o => [o.k, o.tipo, r(o.x), r(o.y)]), l: S.luch.map(p => [p.j.n, r(p.x), r(p.y), p.vivo ? 1 : 0, r(p.dx), r(p.dy), p.golpe > t ? 1 : 0, p.poder || 0]) };
      teles.forEach(c => c.enviar(f, true));
    }
  } else if (S.juego === 'mentira') {
    if (S.fase === 'escribir' || S.fase === 'votar') { const f = S.fase; revisar(); if (S.fase !== f) avisar(); }
    if (vencio && S.hasta && t >= S.hasta) {
      if (S.fase === 'escribir') abrirVotos(); else if (S.fase === 'votar') suspenso(); else if (S.fase === 'suspenso') { S.paso++; pasoSuspenso(); } else if (S.fase === 'revelar') finRevelar();
      avisar();
    }
  }
}
function desconectar(j, c) { if (j.con === c) { j.con = null; j.fuera = Date.now(); j.x = j.y = 0; avisar(); } }
// una sala sin nadie se cierra a los 5 minutos
function sobra() { if (teles.size || conectados().length) vacia = 0; else if (!vacia) vacia = ahora(); return vacia && ahora() - vacia > 300; }
return { teles, vista, entrar, mensaje, desconectar, tic, sobra };
}
setInterval(() => salas.forEach((s, k) => { try { s.tic(); } catch (e) { console.error(e); } if (s.sobra()) salas.delete(k); }), 33);

servidor.on('error', e => { console.log(e.code === 'EADDRINUSE' ? `El puerto ${PUERTO} ya está en uso. ¿Quizás el juego ya está abierto en otra ventana?` : e.message); process.exit(1); });
servidor.listen(PUERTO, '0.0.0.0', () => {
  console.log('\n  PATIO DE JUEGOS\n\n  En la TV y en los celulares abre:  ' + urlJugar());
  const otras = direcciones().slice(1);
  if (!forzada && otras.length) console.log('\n  Si no conecta, cierra y prueba:  node servidor.js ' + otras.join('   o   node servidor.js '));
  console.log('\n  Deja esta ventana abierta mientras juegan.\n');
  if (process.argv.includes('--abrir') || process.env.ABRIR) {
    const u = `http://localhost:${PUERTO}/tv`, w = process.platform;
    require('child_process').exec(w === 'win32' ? `start "" "${u}"` : w === 'darwin' ? `open "${u}"` : `xdg-open "${u}"`, () => {});
  }
});
