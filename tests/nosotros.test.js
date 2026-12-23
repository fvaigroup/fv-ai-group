// Pruebas de /nosotros (rediseño con los patrones de Cobranza y Logística, 21 dic 2026): node tests/nosotros.test.js
// Página corporativa: sin precios, sin productos ▲, sin Odoo ni Dynamics, sin «auditoría», trato de «usted», cian/naranja (sin verde ni morado).
// Usa el kit compartido (assets/kit*.js, CSS en los bloques kit:<clave>) y su CSS propio en el bloque nosotros:base de src/tailwind.css.
const fs = require('fs');
const path = require('path');

let n = 0;
function ok(c, m) { n++; if (!c) { console.error('✗ ' + m); process.exitCode = 1; } }
const leer = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');

const html = leer('nosotros.html');
const main = (html.match(/<main id="main-content"[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '';
const mainTag = (html.match(/<main id="main-content"[^>]*>/) || [''])[0];
ok(main.length > 1000, 'nosotros: se encuentra el <main>');
const sinComentarios = s => s.replace(/<!--[\s\S]*?-->/g, '');
const plano = s => sinComentarios(s).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const txt = plano(main);
const head = (html.match(/<head>([\s\S]*?)<\/head>/) || [])[1] || '';
const metas = [...head.matchAll(/<(?:title>([^<]*)<\/title|meta [^>]*content="([^"]*)")/g)].map(m => m[1] || m[2]).join(' · ');
const jsNos = leer('assets/nosotros.js');

// ---------- prohibido en la página (texto visible, metas y datos de ejemplo del JS)
const PROHIBIDO = [
  [/\$|\bUSD\b|US\$|Bs\.?\s?\d/, 'precios ($, USD, Bs)'],
  [/\b\d+,99\b/, 'precios terminados en ,99'],
  [/Plan Arranque/i, 'Plan Arranque'],
  [/Odoo|Dynamics/i, 'Odoo o Dynamics 365'],
  [/auditor[ií]a|audita/i, '«auditoría» o «audita»'],
  [/asesor(ía|es)? financier[oa]/i, '«asesoría financiera» o «asesor financiero»'],
  [/Delta|Cobranza|Presencia|Club|Condominio|Gym|Cont App|Dist App/, 'productos ▲'],
  [/\b(tú|tu|tus|te|ti|contigo)\b/i, 'trato de «tú» (la página va de «usted»)'],
  [/calculadora/i, 'calculadora (no lleva)']
];
PROHIBIDO.forEach(([re, que]) => {
  ok(!re.test(txt), 'nosotros (texto visible): sin ' + que + (re.test(txt) ? ' → «' + (txt.match(re) || [''])[0] + '»' : ''));
  ok(!re.test(metas), 'nosotros (título y metas): sin ' + que);
  if (!/tú/.test(String(re))) ok(!re.test(jsNos), 'nosotros (assets/nosotros.js): sin ' + que);
});
ok(!/href="\/triangular|href="\/productos|href="\/servicios/.test(main), 'nosotros: sin enlaces a /triangular, /productos ni /servicios');
ok(!/data-kit-sel=/.test(main), 'nosotros: sin selector de organización');

// ---------- colores: cian/naranja, sin verde ni morado
const css = leer('src/tailwind.css');
const bloque = (css.match(/\/\* ===== nosotros:base ===== \*\/([\s\S]*?)\/\* ===== \/nosotros:base ===== \*\//) || [])[1] || '';
ok(bloque.length > 500, 'nosotros: CSS propio en el bloque nosotros:base');
ok(!/\/\* ===== (fx|nosotros):(?!base)\w+ ===== \*\//.test(css.replace(/\/\* ===== fx:\w+ ===== \*\/[\s\S]*?\/\* ===== \/fx:\w+ ===== \*\//g, '')), 'nosotros: ya no quedan los bloques viejos nosotros:equipo/historia/diferencial');
ok(/class="kit linea-hex"/.test(mainTag), 'nosotros: <main> del kit con los colores de la marca madre (linea-hex)');
const VERDE_MORADO = /#4ade80|#22c55e|#16a34a|#a855f7|#9333ea|#7c3aed|#8b5cf6|\b(green|purple|violet)\b|fv-green|fv-purple|linea-tri/i;
ok(!VERDE_MORADO.test(main) && !VERDE_MORADO.test(bloque) && !VERDE_MORADO.test(jsNos), 'nosotros: sin verde ni morado');
ok(!/linear-gradient\([^)]*#00FFFF\s*,\s*#FF8C00/i.test(bloque) && !/linear-gradient\([^)]*#FF8C00\s*,\s*#00FFFF/i.test(bloque), 'nosotros: ningún degradado cian↔naranja directo (blanco en medio)');

// ---------- SEO
ok((html.match(/<h1[\s>]/g) || []).length === 1, 'nosotros: un solo H1');
ok(/<title>Nosotros: el equipo de F&V AI Group en Valencia, Venezuela<\/title>/.test(head), 'nosotros: título');
ok(/<meta name="description" content="[^"]{80,170}">/.test(head), 'nosotros: meta description de 80 a 170 caracteres');
const ld = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
const about = ld.find(x => x['@type'] === 'AboutPage');
ok(about && about.mainEntity && /F&V/.test(JSON.stringify(about)), 'nosotros: JSON-LD AboutPage');
ok(!ld.some(x => x['@type'] === 'FAQPage'), 'nosotros: sin FAQPage (la página no tiene preguntas)');
ok(/Ricardo Freites/.test(JSON.stringify(about)) && /Cristhian Vargas/.test(JSON.stringify(about)), 'nosotros: el JSON-LD nombra a los dos socios');

// ---------- secciones en orden
const M27 = require('../scripts/mejoras').leerInterruptores().M27; // comparador (false) o «un solo equipo» (true)
const SECCIONES = ['portada', 'esencial', 'equipo', 'proceso', M27 ? 'un-equipo' : 'antes-despues', 'diferencial', 'historia', 'ubicacion', 'cierre'];
const pos = SECCIONES.map(id => main.indexOf('<section id="' + id + '"'));
ok(pos.every(p => p >= 0) && pos.every((p, i) => i === 0 || p > pos[i - 1]), 'nosotros: secciones en orden ' + SECCIONES.join(', '));

// ---------- textos que se conservan
[
  'Valencia, Venezuela',
  'Un equipo de Valencia que se queda después de entregar.',
  'Consultoría estratégica de IA, automatización e ingeniería web para empresas que exigen resultados medibles.',
  'Agende su diagnóstico gratis',
  'Dos socios, un mismo estándar en cada proyecto. Quienes fundamos F&V somos quienes lideramos su solución.',
  'Ricardo Freites', 'Fundador · Dirección técnica y finanzas',
  'Dirige la arquitectura técnica, la ingeniería de IA y la estructura financiera de cada proyecto. Su obsesión: que cada implementación entregue resultados medibles, estables y sin fricción.',
  'Cristhian Vargas', 'Socio · Marketing, diseño y legal',
  'Lidera la dirección visual, la experiencia de usuario, la estrategia comercial y los marcos legales. Se asegura de que cada solución sea clara, cumpla lo prometido y eleve el valor percibido del negocio.',
  'Criterios estrictos que guían cada proyecto, grande o mediano.',
  'Independientes de proveedor', 'Elegimos la herramienta o el software según lo que de verdad le convenga a su empresa, sin amarrarlo a una marca ni a licencias.',
  'Ciclo completo, un solo equipo', 'Diagnóstico, arquitectura, implementación y soporte continuo. Todo resuelto por nosotros, sin subcontratistas.',
  'Supervisión humana, siempre', 'La IA potencia la velocidad, pero el criterio es humano. Validamos cada flujo y cada número antes de entregar.',
  'Resultados verificables', 'Cero promesas vacías. Cada ahorro de tiempo y de recursos se mide y se demuestra con datos.',
  'Torre Trébol', 'estacionamiento gratuito', 'Valencia 2001, Carabobo, Venezuela',
  ...(M27 ? ['Un solo responsable por el resultado.'] : ['Con varios proveedores', 'Con un solo equipo']),
  'Diagnóstico', 'Arquitectura', 'Implementación', 'Soporte continuo',
  'Escribir por WhatsApp'
].forEach(t => ok(txt.includes(t), 'nosotros: texto «' + t.slice(0, 60) + '»'));
ok(/<span class="kit-marca kit-grad"[^>]*>F&amp;V<\/span>/.test(main), 'nosotros: palabra gigante «F&V» en el hero');
ok(/href="\/contacto#agenda"/.test(main) && /href="https:\/\/wa\.me\/584244125386\?text=/.test(main), 'nosotros: diagnóstico en /contacto#agenda y WhatsApp del sitio');
ok(/maps\.app\.goo\.gl/.test(main) && /target="_blank" rel="noopener"/.test(main), 'nosotros: enlace a Google Maps');
// M14: la nota interna PENDIENTE se quitó por pedido de Ricardo (la historia queda con su texto)

// ---------- lo esencial: 2 · 1 · 0 · 30
const cuentas = [...main.matchAll(/data-kit-cuenta="(\d+)"/g)].map(m => m[1]).join(',');
ok(cuentas === '2,1,0,30', 'nosotros: lo esencial cuenta 2 socios · 1 equipo · 0 subcontratistas · 30 min (' + cuentas + ')');

// ---------- equipo: tarjetas que se voltean (botón con nombre accesible, oculto sin JS)
const volteos = main.match(/<article class="kit-volteo nos-socio" data-kit-volteo[\s\S]*?<\/article>/g) || [];
ok(volteos.length === 2, 'nosotros: dos tarjetas que se voltean');
ok(volteos.every(v => /<button type="button" class="kit-volteo-btn" data-kit-volteo-btn aria-pressed="false" aria-label="Ver qué hace [^"]+ en su proyecto" hidden><\/button>/.test(v) && /kit-volteo-frente/.test(v) && /kit-volteo-reverso/.test(v)), 'nosotros: cada tarjeta con botón accesible (aria-pressed, aria-label, oculto sin JS), frente y reverso');

// ---------- proceso, comparador, por qué, mapa
ok((main.match(/class="kit-tiempo-paso"/g) || []).length === 4 && /data-kit-tiempo/.test(main), 'nosotros: línea de tiempo con 4 etapas');
ok((main.match(/class="nos-quien"/g) || []).length === 4, 'nosotros: en cada etapa se dice qué hace cada socio');
ok(M27 || /<input type="range" class="kit-antes-rango"[^>]*aria-label="[^"]+"[^>]*data-kit-antes-rango>/.test(main), 'nosotros: comparador sobre un input range con nombre accesible');
ok(/data-kit-escena-grupo/.test(main) && (main.match(/class="nos-demo nos-demo-\w+ kit-maqueta" aria-hidden="true" data-kit-escena/g) || []).length === 4, 'nosotros: las 4 razones con su demo (una animación a la vez)');
ok(/class="nos-mapa kit-vidrio" aria-hidden="true" data-kit-escena/.test(main) && /Mapa ilustrativo, no a escala/.test(main), 'nosotros: mapa ilustrado (visible sin JS) y aviso «no a escala»');
ok((main.match(/Ejemplo ilustrativo/g) || []).length >= 2, 'nosotros: las maquetas dicen «Ejemplo ilustrativo»');
ok(/KIT\.ejemplos\(/.test(jsNos) && /Empresa Ejemplo/.test(jsNos), 'nosotros: los datos de ejemplo los escribe el JS (nombres ficticios)');
ok(!/id="mapa-embed"|<iframe/.test(main), 'nosotros: sin iframe de Google Maps (pesa y mueve la página)');

// ---------- medición
ok((main.match(/data-evento="/g) || []).length >= 6 && /data-cta="nosotros_portada"/.test(main) && /data-product="diagnostico"/.test(main), 'nosotros: atributos de medición (data-evento, data-cta, data-product)');

// ---------- scripts: solo los efectos que usa, con defer y el núcleo primero
const JS = ['kit', 'kit-vuelo', 'kit-constelacion', 'kit-escena', 'kit-volteo', 'kit-tiempo', ...(M27 ? [] : ['kit-antes']), 'nosotros'];
const orden = JS.map(k => html.indexOf('<script defer src="/assets/' + k + '.js"></script>'));
ok(orden.every(i => i > 0) && orden.every((v, i) => i === 0 || v > orden[i - 1]), 'nosotros: scripts del kit con defer y el núcleo primero');
ok(!/assets\/(fx[.-]|kit-pestanas|kit-tablero|bcv)/.test(html), 'nosotros: no carga efectos que no usa');
ok(/<script>document\.documentElement\.classList\.add\('kit-js'\)<\/script>/.test(head), 'nosotros: marca kit-js en el <head> (sin saltos de diseño)');
ok(!/id="constellation-canvas"|id="mouse-spotlight"/.test(html), 'nosotros: sin la constelación vieja de toda la página ni la luz que seguía al mouse');

if (!process.exitCode) console.log(`✓ nosotros: ${n} comprobaciones`);
