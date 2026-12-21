// Pruebas de /nosotros (rediseño del 21 dic 2026, encargo de Ricardo): node tests/nosotros.test.js
// Página 100 % corporativa: sin precios, sin productos de la línea Triangular, sin Odoo ni Dynamics, sin «auditoría», trato de «usted»,
// sin verde ni morado. Textos exactos del encargo. Efectos compartidos con /hexagonal y /triangular (assets/fx*.js; CSS en los bloques fx:<clave>)
// y CSS propio en los bloques nosotros:<clave> de src/tailwind.css.
const fs = require('fs');
const path = require('path');

let n = 0;
function ok(c, m) { n++; if (!c) { console.error('✗ ' + m); process.exitCode = 1; } }
const leer = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');

const html = leer('nosotros.html');
const main = (html.match(/<main id="main-content"[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '';
ok(main.length > 1000, 'nosotros: se encuentra el <main>');
// texto visible del main (sin comentarios, scripts, estilos ni etiquetas) y del <head> (título y descripciones)
const sinComentarios = s => s.replace(/<!--[\s\S]*?-->/g, '');
const plano = s => sinComentarios(s).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const txt = plano(main);
const head = (html.match(/<head>([\s\S]*?)<\/head>/) || [])[1] || '';
const metas = [...head.matchAll(/<(?:title>([^<]*)<\/title|meta [^>]*content="([^"]*)")/g)].map(m => m[1] || m[2]).join(' · ');

// ---------- prohibido en la página
const PROHIBIDO = [
  [/\$|USD|US\$|Bs\.?\s?\d/, 'precios ($, USD, Bs)'],
  [/\b\d+,99\b/, 'precios terminados en ,99'],
  [/Plan Arranque/i, 'Plan Arranque'],
  [/Odoo|Dynamics/i, 'Odoo o Dynamics 365'],
  [/auditor[ií]a|audita/i, '«auditoría» o «audita»'],
  [/Delta|Cobranza|Presencia|Club|Condominio|Gym|Cont App|Dist App/, 'productos de la línea Triangular'],
  [/\b(tú|tu|tus|te|ti|contigo)\b/i, 'trato de «tú» (la página va de «usted»)']
];
PROHIBIDO.forEach(([re, que]) => {
  ok(!re.test(txt), 'nosotros (texto visible): sin ' + que + (re.test(txt) ? ' → «' + (txt.match(re) || [''])[0] + '»' : ''));
  if (!/\$|USD/.test(String(re))) ok(!re.test(metas), 'nosotros (título y metas): sin ' + que);
});
ok(!/href="\/triangular|href="\/productos|href="\/servicios/.test(main), 'nosotros: sin enlaces a /triangular, /productos ni /servicios');
ok(!/wa\.me\/\d+\?text=[^"]*(%24|\$)/.test(main), 'nosotros: los mensajes de WhatsApp no nombran precios');

// ---------- sin verde ni morado (ni en la página ni en su CSS ni en sus efectos)
const css = leer('src/tailwind.css');
const bloquesNos = [...css.matchAll(/\/\* ===== (fx|nosotros):(\w+) ===== \*\/([\s\S]*?)\/\* ===== \/\1:\2 ===== \*\//g)].map(b => [b[1] + ':' + b[2], b[3]]);
ok(bloquesNos.map(b => b[0]).join(',') === 'fx:base,fx:portada,fx:tarjetas,fx:cierre,fx:vuelo,nosotros:equipo,nosotros:historia,nosotros:diferencial', 'nosotros: bloques de CSS compartidos (fx) y propios');
const cssNos = bloquesNos.map(b => b[1]).join('\n');
const cssNosSinTri = cssNos.replace(/\/\* Triangular:[^*]*\*\/\n\.fx-main\.fx-tri \{[^}]*\}/, ''); // la variante verde/morado es de /triangular
const JS = ['fx', 'fx-constelacion', 'fx-inclinacion', 'fx-vuelo'];
const js = Object.fromEntries(JS.map(k => [k, leer('assets/' + k + '.js')]));
const VERDE_MORADO = /#4ade80|#22c55e|#16a34a|#a855f7|#9333ea|#7c3aed|#8b5cf6|\b(green|purple|violet)\b|fv-green|fv-purple|linea-tri/i;
ok(!VERDE_MORADO.test(main) && !VERDE_MORADO.test(cssNosSinTri) && !JS.some(k => VERDE_MORADO.test(js[k])), 'nosotros: sin verde ni morado');
ok(!/linear-gradient\([^)]*#00FFFF\s*,\s*#FF8C00/i.test(cssNos), 'nosotros: ningún degradado cian→naranja directo (blanco en medio)');
ok(!/linear-gradient\([^)]*#FF8C00\s*,\s*#00FFFF/i.test(cssNos) && !/#FF8C00"\/>\s*<stop[^>]*#00FFFF/i.test(main), 'nosotros: ni naranja→cian directo (esa mezcla da verde)');

// ---------- sistema visual
ok(/\.fx-main \{[^}]*--fx-grad: linear-gradient\(120deg, #00FFFF, #FFFFFF, #FF8C00, #FFFFFF, #00FFFF\)/.test(cssNos) && /\.fx-grad \{[^}]*background-image: var\(--fx-grad\)[^}]*background-size: 300% 100%[^}]*animation: fx-shimmer 8s linear infinite/.test(cssNos) && !/fx-tri/.test(main), 'degradado insignia 120deg con shimmer de 8 s lineal');
ok(/@keyframes fx-shimmer \{ from \{ background-position: 0% 50%; \} to \{ background-position: 300% 50%; \} \}/.test(cssNos), 'shimmer de 0 % a 300 %');
ok(/\.fx-vidrio \{[^}]*background: rgba\(10, 10, 10, \.6\)[^}]*backdrop-filter: blur\(12px\)[^}]*border: 1px solid rgba\(255, 255, 255, \.08\)/.test(cssNos), 'tarjetas de vidrio oscuro');
ok(/\.fx-main \{[^}]*background: #000;/.test(cssNos), 'fondo negro absoluto');
ok(/prefers-reduced-motion: reduce\) \{ \.fx-grad \{ animation: none/.test(cssNos), 'sin shimmer con reduced-motion');

// ---------- textos exactos del encargo
[
  'VALENCIA, VENEZUELA',
  'Consultoría estratégica de IA, automatización e ingeniería web para empresas que exigen resultados medibles.',
  'Agende su diagnóstico gratis →', '[ 2 SOCIOS, UN MISMO ESTÁNDAR ]', '[ ACOMPAÑAMIENTO DESPUÉS DE ENTREGAR ]',
  'SCROLL PARA VER NUESTRO RECORRIDO ↓', 'NUESTRO EQUIPO',
  'Dos socios, un mismo estándar en cada proyecto. Quienes fundamos F&V somos quienes lideramos su solución.',
  'RICARDO FREITAS', 'FUNDADOR · DIRECCIÓN TÉCNICA Y FINANZAS',
  'Dirige la arquitectura técnica, la ingeniería de IA y la estructura financiera de cada proyecto. Su obsesión: que cada implementación entregue resultados medibles, estables y sin fricción.',
  'CRISTHIAN VARGAS', 'SOCIO · MARKETING, DISEÑO Y LEGAL',
  'Lidera la dirección visual, la experiencia de usuario, la estrategia comercial y los marcos legales. Se asegura de que cada solución sea clara, cumpla lo prometido y eleve el valor percibido del negocio.',
  'Criterios estrictos que guían cada proyecto, grande o mediano.',
  'INDEPENDIENTES DE PROVEEDOR', 'Elegimos la herramienta o el software según lo que de verdad le convenga a su empresa, sin amarrarlo a una marca ni a licencias.',
  'CICLO COMPLETO, UN SOLO EQUIPO', 'Diagnóstico, arquitectura, implementación y soporte continuo. Todo resuelto por nosotros, sin subcontratistas.',
  'SUPERVISIÓN HUMANA, SIEMPRE', 'La IA potencia la velocidad, pero el criterio es humano. Validamos cada flujo y cada número antes de entregar.',
  'RESULTADOS VERIFICABLES', 'Cero promesas vacías. Cada ahorro de tiempo y de recursos se mide y se demuestra con datos.',
  'Escribir por WhatsApp', 'Agendar diagnóstico gratis',
  'Torre Trébol', 'estacionamiento gratuito'
].forEach(t => ok(txt.includes(t), 'nosotros: texto «' + t.slice(0, 60) + '»'));
ok(/UN EQUIPO DE <span class="fx-grad">VALENCIA<\/span> QUE SE QUEDA DESPUÉS DE ENTREGAR<\/h1>/.test(main), 'H1 con «VALENCIA» en el degradado');
ok(/EL EQUIPO <span class="fx-grad">DETRÁS DE F&amp;V<\/span><\/h2>/.test(main), 'H2 del equipo con «DETRÁS DE F&V» en el degradado');
ok(/¿POR QUÉ <span class="fx-grad">ELEGIR A F&amp;V<\/span>\?<\/h2>/.test(main), 'H2 «¿POR QUÉ ELEGIR A F&V?» con «ELEGIR A F&V» en el degradado');
ok(/HABLEMOS DE <span class="fx-grad">SU EMPRESA<\/span>/.test(main), 'cierre «HABLEMOS DE SU EMPRESA»');
ok((main.match(/href="\/contacto#agenda"/g) || []).length === 2, 'los dos botones de diagnóstico llevan a /contacto#agenda');
ok(/href="https:\/\/wa\.me\/584244125386\?text=/.test(main), 'cierre con el WhatsApp del sitio');
ok(/id="mapa-embed"/.test(main) && /maps\.app\.goo\.gl/.test(main), 'el mapa de Torre Trébol sigue');
ok((main.match(/class="fx-vidrio fx-criterio"/g) || []).length === 4 && (main.match(/<svg class="fx-icono"[^>]*aria-hidden="true"/g) || []).length === 4, '4 criterios con ícono de línea (aria-hidden)');
ok((main.match(/data-fx-inclina/g) || []).length === 2 && /class="fx-vidrio fx-luz nos-socio"[\s\S]*RF[\s\S]*class="fx-vidrio fx-luz fx-luz-2 nos-socio"[\s\S]*CV/.test(main), 'dos socios: Ricardo cian (RF) y Cristhian naranja (CV)');

// ---------- efectos
ok(/<svg class="fx-vuelo" data-fx-vuelo aria-hidden="true"/.test(main) && /<path id="firefly-path"/.test(main), 'capa del vuelo aria-hidden con #firefly-path');
ok(/\.fx-vuelo \{ position: absolute; top: 0; left: 0; z-index: 0;[^}]*pointer-events: none/.test(cssNos) && /\.fx-main > section \{ position: relative; z-index: 1; \}/.test(cssNos), 'capa detrás (z 0, del alto del main) y contenido encima (z 1)');
ok(/href="\/assets\/logo-mark-hex\.webp"/.test(main), 'la luciérnaga es la misma del inicio (logo-mark-hex.webp)');
ok(/feGaussianBlur/.test(main) && /\.fx-estela \{ opacity: \.3\d?; \}/.test(cssNos), 'estela con desenfoque sutil y opacidad baja');
ok(/@keyframes fx-flota \{ 0%, 100% \{ transform: translateY\(0\); \} 50% \{ transform: translateY\(-4px\); \} \}/.test(cssNos) && /fx-flota 3s ease-in-out infinite/.test(cssNos), 'en reposo flota 0 → -4 px → 0 en 3 s');
ok(/setTimeout\(function \(\) \{ svg\.classList\.add\('is-reposo'\); \}, 150\)/.test(js['fx-vuelo']), 'reposo a los 150 ms sin scroll');
ok(/strokeDashoffset/.test(js['fx-vuelo']) && /FX\.movil\(\)/.test(js['fx-vuelo']), 'estela con stroke-dashoffset y path más simple en celular');
ok(/addEventListener\('scroll'[\s\S]*?\{ passive: true \}/.test(js['fx-vuelo']) && /requestAnimationFrame/.test(js.fx), 'scroll pasivo y requestAnimationFrame');
ok(/FX\.reducido\(\)/.test(js['fx-vuelo']) && /FX\.reducido\(\)/.test(js['fx-constelacion']) && /FX\.reducido\(\)/.test(js['fx-inclinacion']), 'los tres efectos respetan reduced-motion');
ok(/visibilitychange/.test(js.fx) && /IntersectionObserver/.test(js.fx) && /FX\.alVer\(sec/.test(js['fx-constelacion']), 'la constelación se pausa fuera de vista y con la pestaña oculta');
ok(/perspective\(1000px\)/.test(js['fx-inclinacion']) && /var MAX = 3;/.test(js['fx-inclinacion']) && /--mouse-x/.test(js['fx-inclinacion']), 'inclinación 3D ±3° y borde que sigue al cursor');
ok(/\(hover: hover\) and \(pointer: fine\)/.test(js.fx) && /@media \(hover: hover\) and \(pointer: fine\) \{ \.fx-luz:hover::before/.test(cssNos), 'efectos de mouse solo con puntero fino');
ok(/transition: opacity \.4s cubic-bezier\(\.16, 1, \.3, 1\)/.test(cssNos) && /\.fx-criterio:hover \.fx-icono \{ transform: translateY\(-2px\); \}/.test(cssNos), 'criterios: borde en degradado y el ícono sube 2 px');
// orden de carga: núcleo antes de los efectos, todos con defer
const orden = JS.map(k => html.indexOf('<script defer src="/assets/' + k + '.js"></script>'));
ok(orden.every(i => i > 0) && orden.every((v, i) => i === 0 || v > orden[i - 1]), 'scripts de /nosotros con defer y el núcleo primero');
ok(!fs.existsSync(path.join(__dirname, '..', 'assets/nosotros.js')), 'los efectos ya no viven en archivos exclusivos de /nosotros');
ok(/data-fx-ancla data-fx-puntos="0\.8,0\.42" data-fx-puntos-movil="0\.84,0\.2"/.test(main) && (main.match(/data-fx-ancla/g) || []).length === 6, 'el vuelo pasa por las 6 secciones (puntos declarados en el HTML)');
ok(!/id="constellation-canvas"|id="mouse-spotlight"/.test(html), 'sin la constelación vieja de toda la página ni la luz que seguía al mouse');

if (!process.exitCode) console.log(`✓ nosotros: ${n} comprobaciones`);
