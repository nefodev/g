// Revisa las preguntas y palabras de los juegos: formato, repetidas y respuestas iguales. Uso: node pruebas/datos.mjs
import { createRequire } from 'node:module';
const pide = createRequire(import.meta.url), { llano } = pide('../juegos/_util.js'), mal = [];
const temas = pide('../datos/trivia-preguntas.js'), verdad = pide('../datos/trivia-verdad.js'), { banderas, melodias, palabras } = pide('../datos/trivia.js'), mentiras = pide('../datos/mentiroso.js');
const crudo = t => t.trim().toLowerCase();
const repetidas = (l, de) => l.filter((x, i) => l.indexOf(x) !== i).forEach(x => mal.push(`${de}, repetida: ${x}`));
for (const t of temas) for (const q of t.preguntas) {
  if (q.length !== 5 || q.some(x => !x)) mal.push(`${t.nombre}, deben ser una pregunta y 4 respuestas: ${q.join(' | ')}`);
  else if (new Set(q.slice(1).map(crudo)).size !== 4) mal.push(`${t.nombre}, respuestas iguales: ${q[0]}`);
  if (q[0].length > 110 || q.slice(1).some(x => x.length > 36)) mal.push(`${t.nombre}, muy larga para la TV: ${q.join(' | ')}`);
}
repetidas(temas.flatMap(t => t.preguntas.map(q => crudo(q[0]))), 'trivia');
for (const v of verdad) if (v.length !== 2 || !['V', 'F'].includes(v[1])) mal.push('verdadero o falso: ' + v.join(' | '));
repetidas(verdad.map(v => crudo(v[0])), 'verdadero o falso');
repetidas(banderas.map(b => b.pais), 'banderas'); repetidas(banderas.map(b => JSON.stringify(b.d)), 'banderas iguales'); repetidas(melodias.map(m => m.nombre), 'melodías');
for (const g of palabras) { if (g.length < 4 || g.some(p => p.length !== g[0].length || !/^[A-ZÑ]+$/.test(p))) mal.push('palabras de distinto largo: ' + g); repetidas(g.map(p => [...p].sort().join('')), 'palabras con las mismas letras'); }
for (const q of mentiras) { const v = [q.v, ...(q.tambien || [])].map(llano); if (!q.p.includes('____') || q.f.length !== 3 || new Set(q.f.map(llano)).size !== 3 || q.f.some(f => v.includes(llano(f)))) mal.push('El mentiroso: ' + q.p); }
const dib = pide('../datos/dibujables.js'), quien = pide('../datos/quien.js');
repetidas(Object.values(dib).flat().map(llano), 'dibuja y adivina'); Object.values(dib).flat().filter(p => p.length > 22 || llano(p).length < 2).forEach(p => mal.push('dibuja y adivina: ' + p));
repetidas(quien.map(q => q[0]), '¿quién sería?'); repetidas(quien.map(q => q[1]), 'premios'); quien.filter(q => q.length !== 2 || q[0].length > 62 || q[1].length > 30).forEach(q => mal.push('¿quién sería?: ' + q.join(' | ')));
const mim = Object.values(pide('../datos/mimica.js')).flat(); repetidas(mim.map(crudo), 'mímica'); mim.filter(p => p.length > 45 || p.length < 2).forEach(p => mal.push('mímica: ' + p));
console.log(`Trivia: ${temas.reduce((s, t) => s + t.preguntas.length, 0)} preguntas en ${temas.length} temas, ${verdad.length} de verdadero o falso, ${banderas.length} banderas y ${melodias.length} melodías. El mentiroso: ${mentiras.length}. Dibuja y adivina: ${Object.values(dib).flat().length}. ¿Quién sería?: ${quien.length}. Mímica: ${mim.length}.`);
const fichas = pide('../juegos/lince.js').TODAS; if (fichas.length !== 31 || fichas.some((a, i) => new Set(a).size !== 6 || fichas.some((b, k) => k > i && a.filter(x => b.includes(x)).length !== 1))) mal.push('ojo de lince: hay fichas sin un solo dibujo en común');
mal.forEach(m => console.log('MAL  ' + m)); console.log(mal.length ? 'HAY FALLAS' : 'TODO BIEN'); process.exit(mal.length ? 1 : 0);
