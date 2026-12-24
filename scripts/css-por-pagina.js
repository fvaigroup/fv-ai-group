// M15: cada página visible descarga solo su parte de assets/css/tailwind.css (de 488 KB a unos 150).
// Quita los estilos de las familias propias de otras páginas (.log- es de Logística, .cob- de Cobranza…) cuando ni la página ni sus scripts
// nombran esa familia. Lo demás queda igual y en el mismo orden. Corre al final del build y escribe assets/css/p/<página>.css (no se sube a git).
const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '..');
const FAMILIAS = ['log', 'cob', 'ini', 'web', 'dl', 'fc', 'ct', 'cs', 'cp', 'cu', 'nos', 'det', 'tr', 'hx', 'trm', 'nhm', 'lst', 'trw', 'ap', 'ca', 'da', 'm23', 'm24', 'm28', 'm31'];
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');

// [{ cabeza, cuerpo }] de un CSS minificado; cuerpo null = regla sin bloque (@charset…)
function reglas(css) {
  const r = []; let i = 0, ini = 0, prof = 0, abre = 0, com = '';
  for (; i < css.length; i++) {
    const c = css[i];
    if (com) { if (c === '\\') i++; else if (c === com) com = ''; continue; }
    if (c === '"' || c === "'") com = c;
    else if (c === '\\') i++;
    else if (c === '/' && css[i + 1] === '*') { i = css.indexOf('*/', i) + 1; if (!prof) ini = i + 1; }
    else if (c === '{') { if (!prof++) abre = i; }
    else if (c === '}') { if (!--prof) { r.push({ cabeza: css.slice(ini, abre).trim(), cuerpo: css.slice(abre + 1, i) }); ini = i + 1; } }
    else if (c === ';' && !prof) { r.push({ cabeza: css.slice(ini, i).trim(), cuerpo: null }); ini = i + 1; }
  }
  return r;
}
function selectores(s) {
  const r = []; let p = 0, ini = 0;
  for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '\\') i++; else if (c === '(' || c === '[') p++; else if (c === ')' || c === ']') p--; else if (c === ',' && !p) { r.push(s.slice(ini, i)); ini = i + 1; } }
  return r.concat(s.slice(ini));
}
function sinParentesis(s) { let p = 0, r = ''; for (const c of s) { if (c === '(') p++; if (!p) r += c; if (c === ')') p--; } return r; }

function recortar(css, fuera) {
  const re = new RegExp('\\.(' + fuera.join('|') + ')-'), quita = s => re.test(sinParentesis(s));
  return reglas(css).map(({ cabeza, cuerpo }) => {
    if (cuerpo === null) return cabeza + ';';
    if (/^@(media|supports|layer|container)/.test(cabeza)) { const d = recortar(cuerpo, fuera); return d ? cabeza + '{' + d + '}' : ''; }
    if (cabeza[0] === '@') return cabeza + '{' + cuerpo + '}';
    const s = selectores(cabeza).filter(x => !quita(x));
    return s.length ? s.join(',') + '{' + cuerpo + '}' : '';
  }).join('');
}
// La página, sus scripts y los scripts que esos cargan
function contenido(html) {
  // sin comentarios: nombran archivos y clases de otras páginas
  const limpio = x => x.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}])\/\/[^\n]*/g, '$1');
  const vistos = new Set(), cola = [...html.matchAll(/["']\/?assets\/([\w-]+\.js)/g)].map(m => m[1]); let t = limpio(html);
  while (cola.length) {
    const f = cola.pop(); if (vistos.has(f) || !fs.existsSync(path.join(RAIZ, 'assets', f))) continue;
    vistos.add(f); const js = limpio(leer('assets/' + f)); t += js; for (const m of js.matchAll(/["']\/?assets\/([\w-]+\.js)/g)) cola.push(m[1]);
  }
  return t;
}
const nombre = p => p.replace(/\.html$/, '').replace(/\//g, '-');
function paginas() {
  return ['', 'hexagonal', 'triangular', 'triangular/delta', 'triangular/cursos'].flatMap(d => fs.readdirSync(path.join(RAIZ, d)).filter(f => /\.html$/.test(f)).map(f => d ? d + '/' + f : f))
    .filter(p => leer(p).includes(`/assets/css/p/${nombre(p)}.css`));
}
function main() {
  const css = leer('assets/css/tailwind.css'), dir = path.join(RAIZ, 'assets/css/p'), pesos = [];
  fs.mkdirSync(dir, { recursive: true });
  for (const p of paginas()) {
    const t = contenido(leer(p)), fuera = FAMILIAS.filter(f => !new RegExp('(^|[^a-z/])' + f + '-').test(t));
    let r = recortar(css, fuera);
    r = reglas(r).filter(x => { const k = x.cabeza.match(/^@(?:-webkit-)?keyframes\s+(\S+)/); return !k || r.split(k[1]).length > 2 || t.includes(k[1]); }).map(x => x.cabeza + (x.cuerpo === null ? ';' : '{' + x.cuerpo + '}')).join('');
    fs.writeFileSync(path.join(dir, nombre(p) + '.css'), r); pesos.push(nombre(p) + ' ' + Math.round(r.length / 1024));
  }
  console.log('css por página (KB; completo ' + Math.round(css.length / 1024) + '): ' + pesos.join(' · '));
}
module.exports = { recortar, reglas, paginas, nombre };
if (require.main === module) main();
