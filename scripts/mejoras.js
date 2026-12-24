// Interruptores de las mejoras del camino C (23 dic 2026). Se cambian en data/mejoras.json: true = versión nueva, false = la anterior.
//
// HTML. En la página (o en partials/header.html y footer.html):
//     <!-- mejora:inicio id="M20" pieza="capas" -->  ...  <!-- mejora:fin -->
//   El build pone ahí partials/mejoras/M20-capas.html si M20 es true, o partials/mejoras/M20-capas-antes.html si es false.
//   Si falta uno de los dos archivos, esa versión no pone nada (la mejora agrega o quita una pieza), pero al menos uno tiene que existir.
//   Dentro de una pieza, {{css:M20.css}} se cambia por un <style> con src/mejoras/M20.css: solo lo descarga quien ve esa página.
//   Las <script defer> propias de cada versión van dentro de su pieza.
// CSS. src/mejoras/global/MNN*.css se agrega al final de src/tailwind.css, en orden de número. Un archivo cuyo nombre termina en -antes.css
//   se usa solo con el interruptor en false; los demás, solo en true. Las mejoras sin interruptor se usan siempre (se quitan con git revert).
//   Resultado: assets/css/entrada.css (no se sube a git), que es lo que compila Tailwind.
//
// SIEMPRE_ANIMADO, en el mismo data/mejoras.json, no tiene piezas ni CSS: lo aplica scripts/movimiento.js.
//
// Uso: node scripts/mejoras.js   escribe assets/css/entrada.css
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const ARCHIVO = path.join(RAIZ, 'data/mejoras.json');
const PIEZAS = path.join(RAIZ, 'partials/mejoras');
const CSS = path.join(RAIZ, 'src/mejoras');
const RE = /([ \t]*)<!-- mejora:inicio id="(M\d+)" pieza="([a-z0-9-]+)" -->[\s\S]*?<!-- mejora:fin -->/g;

function leerInterruptores() {
  let d;
  try { d = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')); }
  catch (e) { throw new Error('data/mejoras.json no se puede leer. Cada línea debe ser "M20": true, o "M20": false, (con coma, menos la última). ' + e.message); }
  for (const k of Object.keys(d)) if (typeof d[k] !== 'boolean') throw new Error(`data/mejoras.json: ${k} debe ser true o false, sin comillas`);
  return d;
}
const leer = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const compacto = css => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{};,]) ?/g, '$1').replace(/: /g, ':').replace(/;}/g, '}').trim();

function pieza(id, nombre, activa) {
  const f = s => path.join(PIEZAS, `${id}-${nombre}${s}.html`);
  if (!fs.existsSync(f('')) && !fs.existsSync(f('-antes'))) throw new Error(`falta partials/mejoras/${id}-${nombre}.html`);
  const a = f(activa ? '' : '-antes');
  if (!fs.existsSync(a)) return '';
  return leer(a).replace(/\n+$/, '').replace(/\{\{css:([\w.-]+)\}\}/g, (m, c) => `<style>${compacto(leer(path.join(CSS, c)))}</style>`);
}

// Pone en el HTML la versión que toca de cada pieza. estados: opcional, para las pruebas
function insertarMejoras(html, archivo, estados) {
  const E = estados || leerInterruptores();
  return html.replace(RE, (m, sangria, id, nombre) => {
    if (!(id in E)) throw new Error(`${archivo || '(página)'}: ${id} no está en data/mejoras.json`);
    const c = pieza(id, nombre, E[id]);
    return `${sangria}<!-- mejora:inicio id="${id}" pieza="${nombre}" -->\n${c ? c + '\n' : ''}${sangria}<!-- mejora:fin -->`;
  });
}

function cssActivo(estados) {
  const E = estados || leerInterruptores();
  const dir = path.join(CSS, 'global');
  const num = f => +f.match(/^M(\d+)/)[1];
  const lista = !fs.existsSync(dir) ? [] : fs.readdirSync(dir).filter(f => /^M\d+.*\.css$/.test(f)).sort((a, b) => num(a) - num(b) || (a < b ? -1 : 1));
  return lista.filter(f => { const id = 'M' + num(f), antes = /-antes\.css$/.test(f); return id in E ? E[id] !== antes : !antes; });
}
function escribirCss() {
  const partes = [leer(path.join(RAIZ, 'src/tailwind.css'))].concat(cssActivo().map(f => leer(path.join(CSS, 'global', f))));
  fs.mkdirSync(path.join(RAIZ, 'assets/css'), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, 'assets/css/entrada.css'), partes.join('\n'));
}

module.exports = { leerInterruptores, insertarMejoras, cssActivo, escribirCss, compacto, RE };
if (require.main === module) {
  try { escribirCss(); const E = leerInterruptores(); console.log('mejoras: ' + Object.keys(E).map(k => k + (E[k] ? ' sí' : ' NO')).join(' · ')); }
  catch (e) { console.error('mejoras: ' + e.message); process.exitCode = 1; }
}
