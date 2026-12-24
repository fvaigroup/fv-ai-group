// Interruptores del camino C (data/mejoras.json): node tests/mejoras.test.js
const fs = require('fs');
const path = require('path');
const B = require('../scripts/build-html.js');
const M = require('../scripts/mejoras.js');
let n = 0;
function ok(c, m) { n++; if (!c) { console.error('✗ ' + m); process.exitCode = 1; } }
const RAIZ = B.RAIZ;
const E = M.leerInterruptores();
ok(Object.values(E).every(v => typeof v === 'boolean'), 'cada interruptor es true o false');

const todas = v => Object.fromEntries(Object.keys(E).map(k => [k, v]));
const fuentes = B.listarPaginas().map(f => [f, fs.readFileSync(path.join(RAIZ, f), 'utf8')])
  .concat(['header.html', 'footer.html'].map(f => ['partials/' + f, fs.readFileSync(path.join(RAIZ, 'partials', f), 'utf8')]));
const usadas = new Set();
fuentes.forEach(([f, h]) => {
  const abre = (h.match(/<!-- mejora:inicio/g) || []).length;
  ok(abre === (h.match(/<!-- mejora:fin -->/g) || []).length && abre === (h.match(M.RE) || []).length, `${f}: cada mejora:inicio tiene id, pieza y su mejora:fin`);
  if (!abre) return;
  [...h.matchAll(M.RE)].forEach(m => usadas.add(`${m[2]}-${m[3]}`));
  // las dos versiones se pueden construir y volver a la activa deja la página igual
  const nueva = M.insertarMejoras(h, f, todas(true)), antes = M.insertarMejoras(h, f, todas(false));
  ok(nueva !== antes, `${f}: la versión nueva y la anterior son distintas`);
  ok(M.insertarMejoras(antes, f, todas(true)) === nueva && M.insertarMejoras(nueva, f, todas(false)) === antes, `${f}: se puede ir y volver sin pérdidas`);
  [nueva, antes].forEach(x => {
    const ids = [...x.replace(/<!--[\s\S]*?-->/g, '').matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    ok(new Set(ids).size === ids.length, `${f}: sin id repetidos (${ids.filter((v, i) => ids.indexOf(v) !== i).join(', ')})`);
    [...x.matchAll(/<script[^>]+src="(\/assets\/[^"]+)"/g)].forEach(m => ok(fs.existsSync(path.join(RAIZ, m[1])), `${f}: existe ${m[1]}`));
  });
});
(fs.existsSync(path.join(RAIZ, 'partials/mejoras')) ? fs.readdirSync(path.join(RAIZ, 'partials/mejoras')) : []).filter(f => /\.html$/.test(f)).forEach(f => ok(usadas.has(f.replace(/(-antes)?\.html$/, '')), `partials/mejoras/${f} se usa en alguna página`));
console.log(`mejoras: ${n} comprobaciones${process.exitCode ? ' (CON FALLAS)' : ' correctas'}`);
// una prueba por mejora, en su propio archivo: al revertir la mejora se va con ella
if (fs.existsSync(path.join(__dirname, 'mejoras'))) fs.readdirSync(path.join(__dirname, 'mejoras')).sort().forEach(f => require('./mejoras/' + f));
