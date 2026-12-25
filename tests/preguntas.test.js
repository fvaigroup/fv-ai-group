// La figura de la línea en las preguntas frecuentes: node tests/preguntas.test.js
const fs = require('fs'), path = require('path');
let n = 0;
function ok(c, m) { n++; if (!c) { console.error('✗ ' + m); process.exitCode = 1; } }
const RAIZ = path.resolve(__dirname, '..');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const sinComentarios = s => s.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '');

const HEX = 'hexágono', TRI = 'triángulo';
// Cada página con preguntas y su figura. Una página nueva se agrega aquí.
const ESPERADO = {
  'index.html': HEX, 'hexagonal.html': HEX, 'hexagonal/consultoria.html': HEX, 'hexagonal/capacitacion.html': HEX, 'contacto.html': HEX,
  'triangular.html': TRI, 'triangular/delta.html': TRI, 'triangular/cobranza.html': TRI, 'triangular/paginas-web.html': TRI, 'triangular/cursos/finanzas-con-ia.html': TRI,
  // ocultas
  'calculadora.html': TRI, 'productos/taller-plata-clara.html': TRI,
  'productos.html': TRI, // su sección de preguntas es de la línea Triangular
  'ejecutivos.html': HEX, 'servicios/acompanamiento.html': HEX, 'servicios/diagnostico.html': HEX, 'servicios/formacion-ejecutiva.html': HEX,
  'club.html': HEX, 'condominio.html': HEX, 'gym.html': HEX // sirven a las dos líneas
};

const paginas = (dir = '') => fs.readdirSync(path.join(RAIZ, dir), { withFileTypes: true }).flatMap(e => {
  const r = dir ? dir + '/' + e.name : e.name;
  if (e.isDirectory()) return /^(\.|node_modules$|docs$|tests$|partials$)/.test(e.name) ? [] : paginas(r);
  return /\.html$/.test(e.name) ? [r] : [];
});

const conPreguntas = [];
for (const f of paginas()) {
  const h = sinComentarios(leer(f));
  const preguntas = [...h.matchAll(/<details\b([^>]*)>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>/g)].filter(m => m[2].includes('?'));
  if (!preguntas.length) continue;
  conPreguntas.push(f);
  // cada pregunta está en un formato que el kit reconoce
  const dentroKit = [...h.matchAll(/<div class="kit-faq"[\s\S]*?<\/div>/g)].map(m => [m.index, m.index + m[0].length]);
  preguntas.forEach(m => ok(/class="[^"]*\b(web-faq|x-faq|preg)\b/.test(m[1]) || dentroKit.some(([a, b]) => m.index > a && m.index < b),
    `${f}: «${m[2].replace(/<[^>]+>/g, '').trim()}» no recibe la figura (usa .kit-faq, .web-faq, .x-faq o .preg)`));
  // la línea la pone el <main> o la sección que contiene las preguntas
  const enTri = i => { const s = h.slice(0, i).match(/<section\b[^>]*>(?![\s\S]*<section\b)/); return /<main\b[^>]*class="[^"]*\blinea-tri\b/.test(h) || /\blinea-tri\b/.test(s ? s[0] : ''); };
  const lineas = [...new Set(preguntas.map(m => enTri(m.index) ? TRI : HEX))];
  const linea = lineas.join(' y ');
  ok(ESPERADO[f] === linea, `${f}: por sus clases de línea lleva ${linea}; se esperaba ${ESPERADO[f] || 'que esté en la lista de esta prueba'}`);
  ok(/href="\/?assets\/css\/(tailwind|p\/[\w-]+)\.css/.test(h), `${f}: carga el CSS del sitio`);
}
ok(Object.keys(ESPERADO).every(f => conPreguntas.includes(f)), 'faltan preguntas en: ' + Object.keys(ESPERADO).filter(f => !conPreguntas.includes(f)).join(', '));

const css = leer('src/tailwind.css');
const bloque = (css.match(/\/\* ===== kit:figura-preguntas ===== \*\/[\s\S]*?\/\* ===== \/kit:figura-preguntas ===== \*\//) || [''])[0];
const regla = ini => bloque.split(/\r?\n/).find(l => l.startsWith(ini)) || '';
const hex = regla(':root, .linea-hex {'), tri = regla('.linea-tri {');
ok(/stop-color='rgb\(0,255,255\)'.*stop-color='white'.*stop-color='rgb\(255,140,0\)'/.test(hex) && /--preg-giro: 30deg/.test(hex) && /fill='rgba\(255,140,0,\.12\)'/.test(hex) && /--preg-brillo: rgba\(255, 140, 0, \.7\)/.test(hex), 'hexágono: cian, blanco y naranja; al abrir gira 30° y se enciende en naranja');
ok(/stop-color='rgb\(74,222,128\)'.*stop-color='rgb\(168,85,247\)'/.test(tri) && /--preg-giro: 180deg/.test(tri) && /fill='rgba\(168,85,247,\.12\)'/.test(tri) && /--preg-brillo: rgba\(168, 85, 247, \.7\)/.test(tri) && /M12 3\.9 22\.5 22\.1H1\.5z/.test(tri), 'triángulo: verde a morado; al abrir gira 180° y se enciende en morado');
ok([hex, tri].every(r => (r.match(/stroke-width='1\.8'/g) || []).length === 2 && !/%3Ccircle/.test(r)), 'las dos figuras con el mismo grosor y sin punto en el centro');
ok(/summary::before \{ content: ""; flex: none; width: 18px; height: 20px;/.test(bloque), 'figura vacía (decorativa), de 18 × 20 y sin encogerse');
ok(/summary::after \{ margin-left: auto; \}/.test(bloque) && /> span:not\(\[aria-hidden\]\) \{ flex: 1 1 auto; min-width: 0; \}/.test(bloque), 'el signo + se queda a la derecha');
ok(/> p \{ padding-left: calc\(var\(--preg-px, 0px\) \+ 18px \+ \.875rem\); \}/.test(bloque), 'la respuesta queda alineada con la pregunta');
ok(/reduce\) \{ :is\([^)]*\) > summary::before \{ transition: none; \} \}/.test(bloque), 'con reducir movimiento la figura cambia sin animar');
if (!process.exitCode) console.log(`preguntas: ${n} comprobaciones bien (${conPreguntas.length} páginas)`);
