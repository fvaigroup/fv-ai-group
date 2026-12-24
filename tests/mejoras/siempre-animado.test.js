// SIEMPRE_ANIMADO (24 dic 2026, decisión de Ricardo): el sitio se anima aunque el equipo pida «reducir movimiento», y con false vuelve a respetarlo.
const fs = require('fs'), path = require('path');
const V = require('../../scripts/movimiento.js'), B = require('../../scripts/build-html.js'), M = require('../../scripts/mejoras.js');
const ok = (c, m) => { if (!c) { console.error('FALLA siempre animado: ' + m); process.exitCode = 1; } };
const leer = f => fs.readFileSync(path.join(B.RAIZ, f), 'utf8').replace(/\r\n/g, '\n');
const s = M.leerInterruptores().SIEMPRE_ANIMADO;
ok(typeof s === 'boolean', 'falta el interruptor en data/mejoras.json');

// CSS compilado
const css = '.a{b:c}@media (prefers-reduced-motion: reduce){.a{b:d}@media (min-width:9px){.a{x:y}}}@media (min-width:9px){.b{c:d}@media (prefers-reduced-motion:reduce){.b{c:e}}}@media (prefers-reduced-motion:no-preference){.c{d:e}}@media (min-width:9px) and (prefers-reduced-motion:no-preference){.d{e:f}}';
ok(V.sinReducir(css) === '.a{b:c}@media (min-width:9px){.b{c:d}}.c{d:e}@media (min-width:9px){.d{e:f}}', 'sinReducir: ' + V.sinReducir(css));

// páginas: en la versión que dice el interruptor, y se puede ir y volver sin pérdidas
B.listarPaginas().forEach(f => {
  const h = leer(f), si = V.aplicarPagina(h, true), no = V.aplicarPagina(h, false);
  ok(h === (s ? si : no), `${f}: no está como dice el interruptor (npm run build)`);
  ok(V.aplicarPagina(no, true) === si && V.aplicarPagina(si, false) === no, `${f}: no se puede ir y volver`);
  ok((h.match(/function fvReducir\(\)/g) || []).length === 1 && h.indexOf('fvReducir') < h.indexOf('<script', h.indexOf('fvReducir')), `${f}: fvReducir va una vez y antes que los demás scripts`);
  ok(/function fvReducir\(\)\{return false\}/.test(si) && !/@media \(prefers-reduced-motion/.test(si.replace(/<!--[\s\S]*?-->/g, '')), `${f}: queda una regla de «reducir» activa con true`);
  ok(/return matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches\}/.test(no) && !/max-width: 0\)/.test(no), `${f}: con false no respeta la opción del equipo`);
  ok(!/matchMedia\([^)]*reduced-motion/.test(si), `${f}: un script de la página pregunta por su cuenta; debe usar fvReducir()`);
});
// scripts: una sola función común (kit.js escucha el cambio de la opción, pero decide con fvReducir)
const js = d => fs.readdirSync(path.join(B.RAIZ, d)).filter(f => /\.js$/.test(f)).map(f => d + '/' + f);
js('assets').concat(js('assets/fv-logo-3d')).forEach(f => {
  const t = leer(f).replace(/\/\*[\s\S]*?\*\//g, '').replace("var mqReducido = window.matchMedia('(prefers-reduced-motion: reduce)');", '');
  ok(!/matchMedia\([^)]*reduced-motion|@media[^{]*reduced-motion/.test(t), `${f}: debe usar fvReducir()`);
});

// nada destella más de 3 veces por segundo: ninguna animación sin fin que cambie la opacidad, el brillo o el fondo dura menos de 1/3 s por vuelta
const todo = ['src/tailwind.css', 'scripts/catalogo/base.css'].concat(fs.readdirSync(path.join(B.RAIZ, 'src/mejoras/global')).map(f => 'src/mejoras/global/' + f), fs.readdirSync(path.join(B.RAIZ, 'src/mejoras')).filter(f => /\.css$/.test(f)).map(f => 'src/mejoras/' + f)).map(leer).join('\n');
const parpadea = n => { const i = todo.search(new RegExp('@keyframes ' + n + '\\b')); return i > -1 && /opacity|filter|background|visibility/.test(todo.slice(i, todo.indexOf('}\n', i))); };
[...todo.matchAll(/animation:\s*([^;}]*\binfinite\b[^;}]*)/g)].forEach(m => m[1].split(/,(?![^(]*\))/).filter(x => /infinite/.test(x)).forEach(a => {
  const d = a.match(/(?:^|\s)(\d*\.?\d+)(m?s)\b/), n = a.trim().split(/\s+/).find(x => /^[a-zA-Z][\w-]*$/.test(x) && !/^(infinite|linear|ease|ease-in-out|ease-in|ease-out|alternate|alternate-reverse|reverse|both|forwards|paused|running)$/.test(x));
  ok(!d || (+d[1] * (d[2] === 'ms' ? 1 : 1000)) >= 334 || !parpadea(n), 'destella más de 3 veces por segundo: ' + a.trim());
}));
