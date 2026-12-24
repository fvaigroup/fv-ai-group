// Interruptor SIEMPRE_ANIMADO (data/mejoras.json). Decisión de Ricardo del 24 dic 2026: el sitio se ve siempre animado, aunque el equipo pida
// «reducir movimiento» (mucha gente lo tiene encendido sin saberlo).   true = siempre animado · false = se respeta la opción del equipo.
//
// Nadie edita regla por regla. Las reglas @media (prefers-reduced-motion) se siguen escribiendo como siempre y aquí se neutralizan en el build:
//   - assets/css/tailwind.css (y de ahí assets/css/p/*.css): las reglas de «reduce» se quitan y las de «no-preference» quedan para todos.
//     Es un archivo que el build rehace completo cada vez, así que con false vuelven solas.
//   - <style> de las páginas y assets/software-planes.css (archivos guardados en git): a cada regla de «reduce» se le antepone una condición que
//     nunca se cumple, (max-width: 0) and …, y con false se le quita.
//   - scripts: todos preguntan a window.fvReducir(), que el build escribe al inicio del <head>. Va en línea, sin descargar nada, y está lista antes que
//     cualquier script y antes del primer pintado: no frena ni hace parpadear la página. Un script nuevo debe usar fvReducir(), no matchMedia.
//
// Uso: node scripts/movimiento.js   (en npm run build, después de tailwindcss y antes de css-por-pagina.js)
const fs = require('fs'), path = require('path');
const { leerInterruptores } = require('./mejoras');
const RAIZ = path.resolve(__dirname, '..');
const NUNCA = '(max-width: 0) and ';
const RE_MEDIA = /@media\s*(?:\(max-width: ?0\) and )?(\(prefers-reduced-motion: ?reduce\))/g;
const RE_FUNCION = /<head>(?:\n<script>function fvReducir\(\)[^\n]*<\/script>)?/;
const SUELTOS = ['assets/software-planes.css', 'demo-catalogo.html'];

const siempre = () => leerInterruptores().SIEMPRE_ANIMADO === true;
const marcarCss = (css, s) => css.replace(RE_MEDIA, (m, q) => '@media ' + (s ? NUNCA : '') + q);

// Una página completa: sus <style> y la función común. s: opcional, para las pruebas
function aplicarPagina(html, s) {
  if (s === undefined) s = siempre();
  const f = `<script>function fvReducir(){return ${s ? 'false' : "matchMedia('(prefers-reduced-motion: reduce)').matches"}}</script>`;
  return html.replace(RE_FUNCION, () => '<head>\n' + f).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, x => marcarCss(x, s));
}

// CSS compilado: quita los bloques de «reduce» y deja para todos los de «no-preference», también dentro de otros @media o @supports
function sinReducir(css) {
  const cierre = i => { // índice de la llave que cierra la abierta en i
    for (let p = 0, com = ''; i < css.length; i++) {
      const c = css[i];
      if (com) { if (c === '\\') i++; else if (c === com) com = ''; }
      else if (c === '"' || c === "'") com = c;
      else if (c === '\\') i++;
      else if (c === '{') p++;
      else if (c === '}' && !--p) return i;
    }
    throw new Error('movimiento: el CSS tiene una llave sin cerrar');
  };
  const re = /@media[^{};]*\(prefers-reduced-motion: ?(reduce|no-preference)\)[^{};]*\{/g;
  let m;
  while ((m = re.exec(css))) {
    const q = m[0].slice(6, -1).trim(), abre = m.index + m[0].length - 1, fin = cierre(abre);
    if (/,|\bnot\b|\bor\b/.test(q)) throw new Error('movimiento: no sé neutralizar «@media ' + q + '»; escríbela sin comas ni not/or');
    let queda = '';
    if (m[1] === 'no-preference') {
      const resto = q.split(/\s+and\s+/).filter(x => !/prefers-reduced-motion/.test(x)).join(' and '), cuerpo = css.slice(abre + 1, fin);
      queda = resto ? `@media ${resto}{${cuerpo}}` : cuerpo;
    }
    css = css.slice(0, m.index) + queda + css.slice(fin + 1);
    re.lastIndex = m.index;
  }
  return css;
}

function main() {
  const s = siempre(), tw = path.join(RAIZ, 'assets/css/tailwind.css');
  for (const f of SUELTOS) {
    const r = path.join(RAIZ, f), a = fs.readFileSync(r, 'utf8'), b = marcarCss(a, s);
    if (a !== b) fs.writeFileSync(r, b);
  }
  if (s) fs.writeFileSync(tw, sinReducir(fs.readFileSync(tw, 'utf8')));
  console.log('movimiento: ' + (s ? 'siempre animado' : 'respeta «reducir movimiento» del equipo'));
}
module.exports = { aplicarPagina, marcarCss, sinReducir, SUELTOS };
if (require.main === module) main();
