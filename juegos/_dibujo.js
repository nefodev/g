// Un dibujo es una lista de trazos: [color, grosor, [x, y, x, y, ...]] con coordenadas de 0 a 1000
const COLORES = 9, MAX = 16000; // números por dibujo
function nuevo() {
  const t = []; let n = 0, ult = null;
  return {
    trazos: t,
    recibe(m) { // el celular manda cada trazo por partes, con el mismo número k
      const p = m.p;
      if (!Array.isArray(p) || p.length < 2 || p.length % 2 || p.length > 400 || n + p.length > MAX) return false;
      if (!p.every(v => Number.isInteger(v) && v >= 0 && v <= 1000)) return false;
      if (m.k !== ult || !t.length) { t.push([Number.isInteger(m.c) && m.c >= 0 && m.c < COLORES ? m.c : 0, [8, 22, 60].includes(m.g) ? m.g : 8, []]); ult = m.k; }
      t[t.length - 1][2].push(...p); n += p.length; return true;
    },
    deshace() { const x = t.pop(); if (x) n -= x[2].length; ult = null; },
    borra() { t.length = 0; n = 0; ult = null; }
  };
}
module.exports = { nuevo };
