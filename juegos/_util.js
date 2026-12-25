// Funciones que comparten los juegos
const ahora = () => Date.now() / 1000;
const azar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
const limpio = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const llano = t => limpio(t, 60).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, '').replace(/^(el|la|los|las|un|una|unos|unas) /, '').trim();

module.exports = { ahora, azar, limpio, llano };
