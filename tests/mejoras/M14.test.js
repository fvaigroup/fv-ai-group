// M14: datos que ya se corrigieron y no deben volver a las páginas visibles.
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '../..');
const lee = p => fs.readFileSync(path.join(raiz, p), 'utf8');
const PAGINAS = ['index.html', '404.html', 'contacto.html', 'nosotros.html', 'hexagonal.html', 'hexagonal/consultoria.html', 'hexagonal/capacitacion.html',
  'triangular.html', 'triangular/paginas-web.html', 'triangular/delta.html', 'triangular/cobranza.html', 'triangular/cont-app.html', 'triangular/dist-app.html',
  'triangular/delta/logistica.html', 'triangular/cursos.html', 'triangular/cursos/finanzas-con-ia.html'];
const NO = [[/(consulta|diagnóstico)[^.<]{0,40}\b(15|20) min/i, 'la consulta es de 30 minutos'], [/<!--[^>]*\b(PENDIENTE|EJEMPLO|PROVISIONAL)\b/, 'nota interna en el código'],
  [/priceRange/, 'rango de precios en los datos para Google'], [/exprimir al 100|preparado al 100/i, 'frase de relleno'], [/desde el mes 9\b|19 o 20/, 'cuenta de Página Propia']];
let fallos = 0;
for (const p of PAGINAS) { const h = lee(p); for (const [re, por] of NO) if (re.test(h)) { console.error('FALLA ' + p + ': ' + por); fallos++; } }
for (const p of ['assets/search.js', 'assets/luci.js']) if (NO[0][0].test(lee(p))) { console.error('FALLA ' + p + ': ' + NO[0][1]); fallos++; }
if (fallos) process.exit(1);
console.log('textos: todo en verde');
