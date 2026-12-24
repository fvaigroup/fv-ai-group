// M10: títulos y descripciones que Google no corta; datos de las apps sin precio ni disponibilidad.
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '../..');
const dec = t => t.replace(/&amp;/g, '&');
const P = ['index', 'contacto', 'nosotros', 'hexagonal', 'hexagonal/consultoria', 'hexagonal/capacitacion', 'triangular', 'triangular/paginas-web', 'triangular/delta', 'triangular/cobranza',
  'triangular/cont-app', 'triangular/dist-app', 'triangular/delta/logistica', 'triangular/cursos', 'triangular/cursos/finanzas-con-ia'];
const APPS = ['triangular/cobranza', 'triangular/delta/logistica', 'triangular/cont-app', 'triangular/dist-app'];
const mal = m => { console.error('FALLA M10 ' + m); process.exitCode = 1; };
P.forEach(p => {
  const h = fs.readFileSync(path.join(raiz, p + '.html'), 'utf8');
  const t = dec(h.match(/<title>([^<]*)/)[1]), d = dec(h.match(/name="description" content="([^"]*)/)[1]);
  if (t.length > 60) mal(p + ': título de ' + t.length);
  if (d.length > 155) mal(p + ': descripción de ' + d.length);
  const g = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m => { const o = JSON.parse(m[1]); return o['@graph'] || [o]; });
  if (APPS.includes(p)) {
    const a = g.find(o => o['@type'] === 'SoftwareApplication');
    if (!a) mal(p + ': falta SoftwareApplication');
    if (/"(offers|price|availability|aggregateRating|review)"/.test(JSON.stringify(g))) mal(p + ': oferta o calificación en los datos');
  }
  const f = g.find(o => o['@type'] === 'FAQPage');
  if (f && f.mainEntity.length !== (h.match(/<summary>/g) || []).length && APPS.includes(p)) mal(p + ': las preguntas para Google no son las visibles');
});
