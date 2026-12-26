// Patio de Juegos: servidor con salas por código. Sirve igual en internet o en un computador de la casa.
// Uso: node servidor.js            (elige la dirección de la red solo)
//      node servidor.js 192.168.1.5   (para forzar una dirección)
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { ahora, azar, limpio } = require('./juegos/_util.js');
// cada juego es un archivo de la carpeta juegos (servidor) y otro de public/juegos (pantallas)
// habilidad de los robots, de 0 a 1
const NIVELES = { facil: .3, normal: .62, dificil: .92 }, NOMBRES = ['Tuerca', 'Chispa', 'Tornillo', 'Pila', 'Bujía', 'Resorte', 'Perno', 'Antena'];
const JUEGOS = ['trivia', 'carrera', 'duelo', 'frase', 'sumo', 'mentira', 'impostor', 'telefono', 'artista', 'nave', 'papa', 'momia', 'pinta', 'quien', 'pichanga', 'pintura', 'mimica', 'verdades', 'cartas', 'lince'].map(n => require('./juegos/' + n + '.js'));

const LARGOS = { corta: .5, normal: 1, larga: 1.5 }, TORNEO = { corta: 3, normal: 5, larga: 7 }, LUGAR = [5, 3, 2, 1]; // duración de las partidas, juegos por torneo y puntos por lugar

const PUERTO = Number(process.env.PORT) || 3000;
const MAX = 6, MIN = 2;
// límites para que nadie acapare el servidor: conexiones por dirección de internet y mensajes por segundo
const MAX_IP = Number(process.env.MAX_IP) || 40, MAX_TV_IP = Number(process.env.MAX_TV_IP) || 12, MAX_MENSAJES = 150, porIP = new Map();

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
  '/arte.js': ['arte.js', 'text/javascript; charset=utf-8'], '/sonido.js': ['sonido.js', 'text/javascript; charset=utf-8'], '/palanca.js': ['palanca.js', 'text/javascript; charset=utf-8'], '/dibujo.js': ['dibujo.js', 'text/javascript; charset=utf-8'], '/qr.js': ['qr.js', 'text/javascript; charset=utf-8'],
  '/titulo.woff2': ['titulo.woff2', 'font/woff2'], '/texto.woff2': ['texto.woff2', 'font/woff2']
};
const TIPOS = { svg: 'image/svg+xml', png: 'image/png', ico: 'image/x-icon', webmanifest: 'application/manifest+json', webm: 'video/webm', mp4: 'video/mp4' };
fs.readdirSync(path.join(__dirname, 'public/marca')).forEach(f => { ARCHIVOS['/marca/' + f] = ['marca/' + f, TIPOS[f.split('.').pop()]]; });
ARCHIVOS['/favicon.ico'] = ARCHIVOS['/marca/favicon.ico'];
JUEGOS.forEach(g => { ARCHIVOS['/juegos/' + g.clave + '.js'] = ['juegos/' + g.clave + '.js', 'text/javascript; charset=utf-8']; });
// huella de las pantallas: si cambia tras actualizar, la TV y los celulares abiertos se recargan solos
const VERSION = (() => { const h = crypto.createHash('sha1'); [...new Set(Object.values(ARCHIVOS).map(a => a[0]))].sort().forEach(f => h.update(fs.readFileSync(path.join(__dirname, 'public', f)))); return h.digest('hex').slice(0, 10); })();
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
  let seg = 0, van = 0; // tope de mensajes por segundo de cada pantalla
  const seguro = (f, ...a) => { try { f(...a); } catch (e) { console.error(e); } }; // un error en una sala no puede botar a las demás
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
  function cerrar() { if (!viva) return; viva = false; clearInterval(latido); socket.destroy(); seguro(alCerrar); }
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
      const s = Math.floor(Date.now() / 1000); if (s !== seg) { seg = s; van = 0; } if (++van > MAX_MENSAJES) continue;
      if (op === 1) { let o = null; try { o = JSON.parse(datos.toString()); } catch (e) {} if (o && typeof o === 'object') seguro(alMensaje, o); }
    }
  });
  return c;
}
servidor.on('upgrade', (req, socket) => {
  const llave = req.headers['sec-websocket-key'], esTV = req.url.startsWith('/ws-tv');
  if (!llave) return socket.destroy();
  // la dirección real la agrega el proxy al final de X-Forwarded-For
  const ip = String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() || socket.remoteAddress, k = (esTV ? 'tv ' : '') + ip, hay = porIP.get(k) || 0;
  if (hay >= (esTV ? MAX_TV_IP : MAX_IP)) { socket.on('error', () => {}); return socket.end('HTTP/1.1 429 Too Many Requests\r\nConnection: close\r\n\r\n'); }
  porIP.set(k, hay + 1); socket.on('close', () => { const n = porIP.get(k) - 1; n > 0 ? porIP.set(k, n) : porIP.delete(k); });
  const ok = crypto.createHash('sha1').update(llave + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + ok + '\r\n\r\n');
  if (esTV) {
    // la TV puede pedir su código anterior, para volver a su sala si se recarga
    const pedido = codigoLimpio((req.url.split('sala=')[1] || ''));
    const sala = salas.get(pedido) || abrirSala(pedido);
    const c = conectar(socket, m => {
      if (m.t === 'son') c.son = !!m.v; else if (m.t === 'vivo') c.enviar({ t: 'vivo' });
      else if (m.t === 'nueva' && c.sala && c.sala.enEspera()) salaNueva(c.sala); // desde la TV, solo si nadie está jugando
    }, () => { if (c.sala) c.sala.teles.delete(c); });
    c.sala = sala;
    if (!sala) { c.enviar({ t: 'ocupado' }); return setTimeout(c.cerrar, 500); }
    sala.teles.add(c); c.enviar(sala.vista(null));
  } else {
    let j = null, sala = null;
    const c = conectar(socket, m => {
      if (m.t === 'vivo') { if (j && j.con === c) sala.alDia(j, m); return c.enviar({ t: 'vivo' }); }
      if (m.t === 'hola') {
        const s = salas.get(codigoLimpio(m.sala));
        if (!s) return c.enviar({ t: 'noSala', version: VERSION });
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
// cambia el código: las TV pasan a una sala vacía y los celulares deben entrar de nuevo
function salaNueva(vieja) {
  salas.delete(vieja.codigo); const s = abrirSala();
  [...vieja.teles].forEach(c => { vieja.teles.delete(c); c.sala = s; s.teles.add(c); c.enviar(s.vista(null)); });
  vieja.cerrar();
}
function crearSala(codigo) {
const teles = new Set(), usados = {}, salieron = new Set(); // salieron: quienes se fueron o fueron sacados; no vuelven solos, tienen que tocar «Entrar»
let jugadores = [], juego = null, G = null, faseA = 'sala', hasta = 0, cierre = null, partieron = new Set(), nivel = 'normal', solos = 0, largo = 'normal', torneo = null, espera = false;
const ESPERA = 20000; // milisegundos que se espera a alguien antes de cancelar la partida
const seCortaron = () => jugadores.filter(j => !j.con && Date.now() - j.fuera < ESPERA);
const conectados = () => jugadores.filter(j => j.con);
const personas = () => conectados().filter(j => !j.robot);
const anfitrion = () => personas()[0];
function ponerRobot() {
  if (jugadores.length >= MAX) return;
  let n = 0; while (jugadores.some(x => x.n === n)) n++;
  const libres = NOMBRES.filter(x => !jugadores.some(j => j.nombre === x));
  jugadores.push({ id: 'robot ' + crypto.randomUUID(), n, nombre: azar(libres)[0], puntos: 0, robot: true, mem: {}, con: { enviar() {}, cerrar() {} } });
}
function sacarRobot() { const i = jugadores.map(j => !!j.robot).lastIndexOf(true); if (i >= 0) jugadores.splice(i, 1); return i >= 0; }

/* torneo: varios juegos cortos seguidos, al azar y sin repetir. Cada juego da puntos según el lugar */
const sirve = g => !g.coop && conectados().length >= g.min && (g.robots || !conectados().some(j => j.robot));
function elegirSiguiente() { const l = JUEGOS.filter(sirve), nuevos = l.filter(g => !torneo.van.includes(g.clave)); torneo.sigue = azar(nuevos.length ? nuevos : l)[0] || null; }
function aLaSala() { torneo = null; juego = G = null; faseA = 'sala'; hasta = 0; espera = false; avisar(); }
function jugar(g) {
  espera = false; jugadores = conectados(); jugadores.forEach(x => { x.puntos = 0; x.mem = {}; }); partieron = new Set(jugadores.map(x => x.n));
  juego = g; G = g.crear(sala); G.empezar();
}
function seguirTorneo() {
  torneo.pide = conectados().length < MIN && seCortaron().length > 0; if (torneo.pide) { espera = true; return avisar(); } // se cortaron justo ahora: parte solo cuando vuelvan (tic)
  if (!torneo.sigue || !sirve(torneo.sigue)) elegirSiguiente(); // cambió la gente: puede que ese juego ya no sirva
  if (!torneo.sigue) return aLaSala();
  torneo.van.push(torneo.sigue.clave); torneo.gana = {}; jugar(torneo.sigue);
}
function anotarTorneo() {
  torneo.gana = {};
  for (const j of jugadores) { const g = LUGAR[jugadores.filter(x => x.puntos > j.puntos).length] || 0; torneo.gana[j.n] = g; torneo.puntos[j.id] = (torneo.puntos[j.id] || 0) + g; }
  if (torneo.van.length < torneo.total) elegirSiguiente(); else torneo.fin = true;
}

/* lo que cada juego puede usar */
const sala = {
  get fase() { return faseA; },
  pasar(f, seg) { espera = false; faseA = f; hasta = seg ? ahora() + seg : 0; },
  vencio: () => hasta > 0 && ahora() >= hasta,
  conectados, todos: () => jugadores, avisar,
  rondas: n => Math.max(1, Math.round(n * LARGOS[torneo ? 'corta' : largo])), corta: () => !!torneo || largo === 'corta',
  // los juegos la llaman cuando queda muy poca gente. Si alguien se acaba de cortar, se le espera: el juego vuelve a preguntar en el cuadro siguiente
  volver() { if (seCortaron().length) { if (!espera) { espera = true; avisar(); } } else aLaSala(); },
  terminar(c) { faseA = 'final'; hasta = 0; cierre = c || null; if (torneo) anotarTorneo(); avisar(); }, // c = { gano, titulo } en los juegos cooperativos
  cuadro(o) { o.t = 'cuadro'; teles.forEach(c => c.enviar(o, true)); },
  error(j, texto) { if (j.con) j.con.enviar({ t: 'error', texto }); },
  decir(j, o) { if (j.con) j.con.enviar(o); },
  sonido: () => [...teles].some(c => c.son),
  saca(k, lista) { if (!usados[k] || !usados[k].length) usados[k] = azar(lista); return usados[k].pop(); } // sin repetir hasta usarlas todas
};

// cada puesto es un personaje con su color. Se elige en la sala: los robots y quienes se cortaron ceden el suyo; las personas no
function cambiarPuesto(j, n) {
  if (faseA !== 'sala' || !Number.isInteger(n) || n < 0 || n >= MAX || n === j.n) return false;
  const otro = jugadores.find(x => x.n === n); if (otro && otro.con && !otro.robot) return false;
  if (otro) otro.n = j.n; j.n = n; return true;
}
function entrar(con, m) {
  const id = limpio(m.id, 40), nombre = limpio(m.nombre, 12);
  if (!id) return null;
  let j = jugadores.find(x => x.id === id);
  if (salieron.has(id) && !(m.entra && nombre)) { con.enviar({ t: 'pedirNombre', version: VERSION }); return null; }
  salieron.delete(id);
  if (!j) {
    if (!nombre) { con.enviar({ t: 'pedirNombre', version: VERSION }); return null; }
    if (jugadores.length >= MAX && (faseA === 'sala' || faseA === 'final')) sacarRobot(); // una persona vale más que un robot
    if (jugadores.length >= MAX) { // cede el puesto de alguien que ya se fue
      const ido = jugadores.find(x => !x.con && Date.now() - x.fuera > 20000);
      if (!ido) { con.enviar({ t: 'lleno' }); return null; }
      jugadores = jugadores.filter(x => x !== ido);
    }
    // quien llega a mitad de juego no hereda el puesto (ni el secreto) de alguien que se fue, si queda otro libre
    const libre = q => { let n = 0; while (q(n)) n++; return n; }, usado = n => jugadores.some(x => x.n === n);
    let n = libre(k => usado(k) || (G && faseA !== 'final' && partieron.has(k))); if (n >= MAX) n = libre(usado);
    j = { id, n, nombre, puntos: 0 };
    jugadores.push(j); if (faseA === 'sala') cambiarPuesto(j, m.n); // su personaje de la última vez, si está libre
  } else if (j.con && j.con !== con) { const vieja = j.con; j.con = null; vieja.enviar({ t: 'otra' }); setTimeout(vieja.cerrar, 200); }
  if (nombre) j.nombre = nombre;
  j.con = con; avisar(); return j;
}
// alguien se va o lo sacan. En plena partida queda anotado como ausente (el juego puede estar usando sus datos) y no se le espera
function quitar(j, aviso) {
  const c = j.con; if (salieron.size > 50) salieron.clear(); salieron.add(j.id); j.con = null; j.fuera = 0;
  if (faseA === 'sala') jugadores = jugadores.filter(x => x !== j); else if (c && G && faseA !== 'final' && G.seFue) G.seFue(j);
  if (c) c.enviar({ t: 'pedirNombre', aviso });
  if (G && faseA !== 'final' && faseA !== 'sala' && conectados().length < juego.min && !seCortaron().length) return aLaSala(); // no alcanza la gente: no se espera al fin de la ronda
  avisar();
}
// empieza de nuevo el mismo juego. Pasa por la sala de espera para que las pantallas partan limpias
function reiniciar() {
  const g = juego, to = torneo;
  if (!g || (to && faseA === 'final') || conectados().length < g.min || (!g.robots && conectados().some(j => j.robot))) return;
  aLaSala(); torneo = to; jugar(g);
}
function mensaje(j, m) {
  const manda = anfitrion() === j;
  if (m.t === 'salir') return quitar(j);
  if (m.t === 'puesto') { cambiarPuesto(j, m.n); return avisar(); }
  if (manda && m.t === 'sala') return aLaSala();
  if (manda && m.t === 'reinicia') return reiniciar();
  if (manda && m.t === 'nueva') return salaNueva(esta);
  if (manda && m.t === 'sacar') { const x = jugadores.find(p => p.n === m.n && p !== j && !p.robot); return x && quitar(x, 'Te sacaron de la sala. Si fue un error, puedes volver a entrar.'); }
  if (manda && (faseA === 'sala' || faseA === 'final')) {
    if (m.t === 'robot') { m.v > 0 ? ponerRobot() : sacarRobot(); return avisar(); }
    if (m.t === 'nivel' && Object.prototype.hasOwnProperty.call(NIVELES, m.v)) { nivel = m.v; return avisar(); }
    if (m.t === 'largo' && Object.prototype.hasOwnProperty.call(LARGOS, m.v)) { largo = m.v; return avisar(); }
    if (m.t === 'torneo' && (!torneo || torneo.fin) && conectados().length >= MIN) { torneo = { van: [], total: TORNEO[largo], puntos: {}, gana: {} }; return seguirTorneo(); }
    if (m.t === 'siguiente' && torneo && !torneo.fin) return seguirTorneo();
  }
  if (manda && m.t === 'jugar' && (faseA === 'sala' || faseA === 'final')) {
    const g = JUEGOS.find(x => x.clave === m.juego);
    if (!g || conectados().length < g.min || (!g.robots && conectados().some(j => j.robot))) return;
    torneo = null; return jugar(g);
  }
  if (G && faseA !== 'final') G.mensaje(j, m, manda);
}

function vista(j) {
  const a = anfitrion();
  const v = {
    t: 'estado', version: VERSION, juego: juego && juego.clave, fase: faseA, resta: hasta ? Math.max(0, hasta - ahora()) : 0,
    rondas: juego && juego.rondas && sala.rondas(juego.rondas), min: MIN, sala: codigo, local: j ? undefined : urlJugar(),
    jugadores: jugadores.map(p => ({ n: p.n, nombre: p.nombre, puntos: p.puntos, aqui: !!p.con, manda: p === a, robot: !!p.robot }))
  };
  if (j && j === a && !(G && faseA !== 'final')) v.menu = JUEGOS.map(g => ({ clave: g.clave, tipo: g.tipo, nombre: g.nombre, desc: g.desc, min: g.min, robots: !!g.robots }));
  if (v.menu) Object.assign(v, { nivel, largo, enTorneo: TORNEO[largo] });
  if (torneo) v.torneo = { van: torneo.van.length, total: torneo.total, fin: !!torneo.fin, sigue: faseA === 'final' && torneo.sigue && !torneo.fin ? torneo.sigue.nombre : '', tabla: jugadores.map(p => [p.n, torneo.puntos[p.id] || 0, torneo.gana[p.n] || 0]) };
  if (G && faseA !== 'final') Object.assign(v, G.vista(j));
  if (espera && !j) v.espera = seCortaron().map(p => p.nombre);
  if (faseA === 'final' && cierre) v.cierre = cierre;
  if (j) { v.yo = j.n; v.manda = j === a; }
  return v;
}
function avisar() {
  teles.forEach(c => c.enviar(vista(null)));
  jugadores.forEach(j => { if (j.con) j.con.enviar(vista(j)); });
}

let antes = ahora(), vacia = 0;
function tic() {
  const t = ahora(), dt = Math.min(.1, t - antes); antes = t;
  if (faseA === 'sala') {
    const n = jugadores.length;
    jugadores = jugadores.filter(j => j.con || Date.now() - j.fuera < 20000);
    if (jugadores.length !== n) avisar();
  } else if (faseA === 'final' && torneo && torneo.pide) {
    if (conectados().length >= MIN || !seCortaron().length) seguirTorneo();
  } else if (G && faseA !== 'final') {
    if (personas().length) solos = 0; else if (!solos) solos = t; else if (t - solos > 30) { solos = 0; return aLaSala(); } // los robots no siguen jugando solos
    G.tic(t, dt);
    for (const j of jugadores) if (j.robot && G && G.robot && faseA !== 'final' && faseA !== 'sala') G.robot(j, t, NIVELES[nivel]);
  }
}
function desconectar(j, c) { if (j.con !== c) return; j.con = null; j.fuera = Date.now(); if (G && G.seFue) G.seFue(j); avisar(); }
// una sala sin nadie se cierra a los 5 minutos
function sobra() { if (teles.size || personas().length) vacia = 0; else if (!vacia) vacia = ahora(); return vacia && ahora() - vacia > 300; }
// el celular cuenta qué está mostrando: si no es lo que corresponde, se le manda de nuevo
function alDia(j, m) { if (m.f !== faseA || m.g !== (juego ? juego.clave : null)) j.con.enviar(vista(j)); }
function cerrar() { jugadores.forEach(j => { const c = j.con; j.con = null; if (c && !j.robot) c.enviar({ t: 'cerrada' }); }); jugadores = []; juego = G = null; faseA = 'sala'; }
const esta = { codigo, teles, vista, entrar, alDia, mensaje, desconectar, tic, sobra, cerrar, enEspera: () => faseA === 'sala' };
return esta;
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
