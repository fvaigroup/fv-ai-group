// M9: cada página visible tiene su imagen para compartir, existe y pesa menos de 150 KB.
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '../..');
const P = ['index', 'nosotros', 'contacto', 'hexagonal', 'hexagonal/consultoria', 'hexagonal/capacitacion', 'triangular', 'triangular/delta', 'triangular/cobranza', 'triangular/delta/logistica',
  'triangular/cont-app', 'triangular/dist-app', 'triangular/paginas-web', 'triangular/cursos', 'triangular/cursos/finanzas-con-ia'], vistas = new Set();
P.forEach(p => {
  const m = fs.readFileSync(path.join(raiz, p + '.html'), 'utf8').match(/og:image" content="https:\/\/www\.fvaigroup\.com\/(assets\/compartir\/[^"]+)/), f = m && path.join(raiz, m[1]);
  if (!f || vistas.has(f) || !fs.existsSync(f) || fs.statSync(f).size > 150 * 1024) { console.error('FALLA M9 ' + p); process.exitCode = 1; }
  vistas.add(f);
});
