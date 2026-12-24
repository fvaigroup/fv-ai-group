// Pruebas de la página de inicio (index.html): node tests/inicio.test.js
// Inicio rediseñado (30 oct 2026): hero, franja de logos, las dos líneas (figuras SVG interactivas), diagnóstico de 60 segundos,
// cómo trabajamos, del caos al tablero, franja Delta App, preguntas frecuentes y cierre.
//  - CERO precios en el texto visible: ni «$», ni «USD», ni «Bs.», ni «%», ni «desde»; tampoco «Express», «10x» ni «garantizado»
//  - todo en «usted»; sin métodos de pago ni productos que no existen todavía
//  - cada botón de WhatsApp lleva su mensaje prellenado y su data-evento
//  - JSON-LD: Organization, ProfessionalService y FAQPage (mismas respuestas que la página)
//  - «Línea Hexagonal/Triangular» no está en el encabezado ni en el pie
const fs = require('fs');
const path = require('path');
const B = require('../scripts/build-html.js');

const RAIZ = B.RAIZ;
let n = 0;
function ok(c, m) { n++; if (!c) { console.error('✗ ' + m); process.exitCode = 1; } }
const unix = s => s.replace(/\r\n/g, '\n');
const html = unix(fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8'));
const cssTw = fs.readFileSync(path.join(RAIZ, 'src/tailwind.css'), 'utf8');
const js = fs.readFileSync(path.join(RAIZ, 'assets/inicio.js'), 'utf8');

const decodificar = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const texto = frag => decodificar(frag.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
// La palabra completa (\b) de JavaScript no reconoce las vocales con tilde: esta versión sí (para «tú», «según», etc.)
const LETRA = '[A-Za-z0-9_áéíóúñÁÉÍÓÚÑ]';
const pal = w => new RegExp('(?<!' + LETRA + ')(?:' + w + ')(?!' + LETRA + ')', 'i');

const sinComentariosJs0 = t => t.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>') + 7);
const secciones = [...main.matchAll(/<section\b[^>]*\bid="([^"]+)"[^>]*>/g)].map(m => ({ id: m[1], ini: m.index }));
secciones.forEach(s => { s.fin = main.indexOf('</section>', s.ini) + 10; s.html = main.slice(s.ini, s.fin); });
const sec = id => (secciones.find(s => s.id === id) || { html: '' }).html;

// ------------------------------------------------------------ cabecera de la página
const titulo = decodificar((html.match(/<title>([^<]*)<\/title>/) || [, ''])[1]);
ok(/F&V AI Group/.test(titulo), `título con la marca (${titulo})`);
const descripcion = decodificar((html.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1]);
ok(descripcion.length > 80 && descripcion.length <= 200, `descripción entre 80 y 200 caracteres (${descripcion.length})`);
ok(html.includes('<link rel="canonical" href="https://www.fvaigroup.com/">'), 'canónica del inicio');
ok(html.includes(`<meta property="og:title" content="${titulo.replace(/&/g, '&amp;')}">`) && html.includes(`<meta name="twitter:title" content="${titulo.replace(/&/g, '&amp;')}">`), 'og:title y twitter:title coherentes con el título');
ok(/<!-- header:inicio activo="inicio"/.test(html) && /<!-- footer:inicio/.test(html), 'conserva los marcadores de encabezado y pie');

// ------------------------------------------------------------ orden de las secciones
// 22 dic 2026 (encargo de Ricardo): «Lo esencial» (#esencial, 4 cifras del kit) va entre la portada y las líneas
// 22 dic 2026 (encargo de Ricardo): el orden sigue la estructura del encargo (diagnóstico → antes y después → cómo trabajamos → manifiesto → calculadora)
const ORDEN = ['inicio', 'esencial', 'lineas', 'diagnostico', 'caos-tablero', 'como-trabajamos', 'manifiesto', 'brecha', 'delta-app', 'faq', 'cierre'];
ok(JSON.stringify(secciones.map(s => s.id)) === JSON.stringify(ORDEN), `secciones en orden: ${ORDEN.join(' → ')} (hay: ${secciones.map(s => s.id).join(' → ')})`);
['camino', 'venezuela', 'conversacion', 'servicios-destacados', 'productos-destacados', 'duenos', 'diferencial', 'testimonios', 'proximas-fechas', 'cta-final'].forEach(id => ok(!new RegExp(`id="${id}"`).test(html), `no existe la sección vieja #${id}`));

// ------------------------------------------------------------ 1. hero
const portada = sec('inicio');
ok((html.match(/<h1\b/g) || []).length === 1, 'un solo h1');
const h1 = texto((portada.match(/<h1[\s\S]*?<\/h1>/) || [''])[0]);
ok(h1 === 'Estrategia con inteligencia artificial para empresas', `h1 exacto (hay «${h1}»)`);
ok(/<p class="ini-antetitulo">INTELIGENCIA DE NEGOCIOS<\/p>/.test(portada), 'antetítulo «INTELIGENCIA DE NEGOCIOS»');
ok(texto(portada).includes('Aquí empieza el futuro de su empresa, con decisiones de primer nivel.'), 'subtítulo');
ok(!/escale|10x|Bienvenido|Empezar|No te vendemos|Valencia, Venezuela/.test(texto(portada)), 'el hero ya no trae el párrafo largo, «Empezar», la pastilla ni la nota de cupos');
const botones = [...portada.matchAll(/<a [^>]*class="[^"]*\bini-boton\b[^"]*"[^>]*>[\s\S]*?<\/a>/g)].map(m => m[0]);
ok(botones.length === 1, `un solo botón en el hero (hay ${botones.length})`);
ok(texto(botones[0]) === 'Cómo trabajamos' && /href="#lineas"/.test(botones[0]) && /data-evento="portada_como_trabajamos"/.test(botones[0]), 'botón «Cómo trabajamos» → #lineas con data-evento');
ok(/<img src="assets\/logo-hex-hex\.png" alt="" aria-hidden="true"[^>]*class="ini-hexgiro">/.test(portada) && fs.existsSync(path.join(RAIZ, 'assets/logo-hex-hex.png')), 'hexágono decorativo: alt vacío, aria-hidden y archivo existente');
ok(/\.ini-hexgiro \{[^}]*animation: ini-giro 60s linear infinite/.test(cssTw) && cssTw.includes('prefers-reduced-motion: reduce) { .ini-portada .ini-hexgiro { animation: none'), 'el hexágono gira 60 s lineal y se detiene con prefers-reduced-motion');
// 24 nov 2026 (revisión): la luciérnaga de la portada pasa de PNG (245 KB) a WebP (15 KB), la misma imagen que ya usan la guía y #lineas
ok(/<img src="assets\/logo-mark-hex\.webp" alt="" aria-hidden="true"[^>]*class="ini-hexmarca">/.test(portada) && fs.existsSync(path.join(RAIZ, 'assets/logo-mark-hex.webp')) && /\.ini-hexmarca \{[^}]*top: 54%[^}]*translate\(-50%, -54%\)/.test(cssTw) && /\.ini-hexmarca \{[^}]*animation: ini-levita/.test(cssTw) && !/\.ini-hexmarca \{[^}]*rotate/.test(cssTw) && cssTw.includes('prefers-reduced-motion: reduce) { .ini-portada .ini-hexmarca { animation: none'), 'luciérnaga en el centro del hexágono: decorativa, no gira, levita y se detiene con prefers-reduced-motion');
// 24 nov 2026 (rediseño del inicio): en el celular el hexágono ya NO va detrás del texto (antes: abajo y a opacidad .26). Va arriba, en su propio espacio
// (.ini-hexescena en el flujo), a opacidad completa; así la luciérnaga no se monta sobre el botón y no sobra la franja negra de arriba.
const hexCel = (cssTw.match(/@media \(max-width: 1023px\) \{\s*\.ini-portada \.ini-hero \{[\s\S]*?\n\}/) || [''])[0];
ok(/\.ini-portada \.ini-hero \{[^}]*min-height: 0/.test(hexCel) && /\.ini-portada \.ini-hexescena \{[^}]*position: relative/.test(hexCel) && /\.ini-portada \.ini-hexgiro \{[^}]*opacity: 1/.test(hexCel), 'en el celular el hexágono y la luciérnaga van arriba del texto, en su propio espacio (no detrás del texto ni sobre el botón)');
ok(portada.indexOf('class="ini-hexescena"') > -1 && portada.indexOf('class="ini-hexescena"') < portada.indexOf('<h1') && (portada.replace(/<!-- mejora:inicio id="M34"[\s\S]*?<!-- mejora:fin -->/, "").match(/class="ini-hexcapa" data-paralaje="[\d.]+"/g) || []).length === 2, 'hexágono y luciérnaga en su escena, antes del texto, cada uno en su capa de paralaje'); // sin contar las dos capas que agrega M34
const reglaH1 = (cssTw.match(/\.ini-portada \.ini-h1 \{[^}]*\}/) || [''])[0];
ok(reglaH1.includes("font-family: 'Plus Jakarta Sans'") && reglaH1.includes('text-transform: uppercase') && reglaH1.includes('font-weight: 800'), 'título en Plus Jakarta Sans y mayúsculas');
// 22 dic 2026 (encargo de Ricardo, limpieza): antes esta prueba EXIGÍA declarar y precargar Anton; ningún CSS la usa y era una descarga más antes del primer pintado
ok(!/'Anton'|fonts\.gstatic\.com\/s\/anton\//.test(html), 'la fuente Anton (sin uso) ya no se declara ni se precarga en el inicio');
// 22 dic 2026 (encargo de Ricardo, limpieza): el degradado sigue cian ↔ blanco ↔ naranja; solo el del H1 se mueve (y se pausa fuera de pantalla). Los h2 lo llevan quieto
// (antes los 8 se animaban con background-position y repintaban en cada cuadro)
ok(/\.ini-portada \.ini-h1-grad, h2\.ini-h2 \.ini-h1-grad \{[^}]*linear-gradient\(90deg, #00FFFF, #FFFFFF, #FF8C00, #FFFFFF, #00FFFF\)[^}]*\}/.test(cssTw) && !/h2\.ini-h2 \.ini-h1-grad \{[^}]*animation: ini-grad/.test(cssTw) && !/^\.ini-portada \.ini-h1-grad \{ animation:/m.test(cssTw) && /<section id="inicio"[^>]*data-ini-pausa/.test(html) && cssTw.includes('prefers-reduced-motion: reduce) { .ini-portada .ini-h1-grad, h2.ini-h2 .ini-h1-grad { animation: none'), 'degradado cian ↔ blanco ↔ naranja, sin verde en el medio y quieto (22 dic 2026, revisión de rendimiento: el H1 tampoco anima background-position; quieto con prefers-reduced-motion)');
const reglaHero = (cssTw.match(/\.ini-portada \.ini-hero \{[^}]*\}/) || [''])[0];
ok(reglaHero.includes('min-height: calc(100svh - 4.75rem)') && portada.indexOf('class="ini-hero"') < portada.indexOf('ini-logos-titulo'), 'el hero ocupa la pantalla visible y la franja de logos queda debajo del primer pantallazo');

// CTA del hero sin animaciones (17 nov 2026): ni entrada, ni anillo cian, ni pulso; sigue visible y con su hover; corrido a la derecha para que Luci no lo tape
ok(!/ini-entra|ini-destello|ini-pulso|ini-shine|ini-borde|ini-orbita|cta-shine|cta-ff/.test(cssTw + html + js), 'botón del hero: sin ninguna animación de entrada ni efecto (ni el anillo cian ni el pulso)');
ok(/class="ini-boton ini-boton-pill btn-primary btn-glow-on-hover">Cómo trabajamos<\/a>/.test(portada) && /href="#lineas"/.test(portada) && /data-evento="portada_como_trabajamos"/.test(portada), 'botón del hero: conserva texto, enlace y data-evento');
// 22 dic 2026 (encargo de Ricardo): el botón queda alineado con el título (antes esta prueba EXIGÍA el corrimiento de 84 px); para que Luci no lo tape, el hero deja espacio abajo
ok(!/\.ini-botones \{ margin-left: 84px; \}/.test(cssTw) && /\.ini-portada \.ini-hero \{ padding-bottom: 10rem; \}/.test(cssTw), 'botón del hero: alineado con el título; el hero deja espacio abajo para Luci');
ok(!/luciPulse 3s/.test(html) && !/#luci-toggle[^\n]*hover:scale-105/.test(html) && !/id="luci-toggle"[^>]*hover:scale-105/.test(html), 'icono de Luci del inicio: sin pulso ni zoom');

// ------------------------------------------------------------ 2. franja de logos
ok(/<p class="ini-logos-titulo[^"]*">Marcas con las que hemos trabajado<\/p>/.test(portada) && !/Empresas que confían/.test(html), 'franja de logos: «Marcas con las que hemos trabajado»');
ok(fs.readdirSync(path.join(RAIZ, 'assets/clientes')).length > 0 && /assets\/clientes\/cliente-logo-/.test(portada), 'los logos de clientes siguen como estaban (assets/clientes/ no se toca)');

// ------------------------------------------------------------ 3. las dos líneas
const lineas = sec('lineas');
const figs = [...lineas.matchAll(/<article id="fig-(hex|tri)"[\s\S]*?<\/article>/g)].map(m => ({ k: m[1], html: m[0] }));
ok(figs.length === 2 && figs[0].k === 'hex' && figs[1].k === 'tri', 'dos figuras, la Hexagonal primero');
ok(texto(lineas).includes('DOS LÍNEAS · UNA FORMA DE TRABAJAR') && /Elija el camino que le <span class="ini-h1-grad">corresponde<\/span>/.test(lineas) && texto(lineas).includes('Más de 20 personas, varias sedes o junta directiva: Línea Hexagonal. Si usted decide solo en su negocio: Línea Triangular.'), 'antetítulo, título y ayuda de la sección');
// 21 dic 2026 (encargo de Ricardo): los lados del hexágono son las 6 áreas que analiza la consultoría; los servicios van debajo, cada uno con su WhatsApp
const ESPERADOS = { hex: ['Mercado y sector', 'Competencia', 'Clientes y ventas', 'Números y control', 'Procesos y tecnología', 'Estrategia'], tri: ['Delta', 'Páginas web', 'Cursos'] };
figs.forEach(f => {
  const lados = [...f.html.matchAll(/<g class="ini-lado-svg" role="button" tabindex="0" aria-pressed="false" aria-controls="tarj-\w+" aria-label="([^"]+)" data-lado="(\d)">/g)].map(m => m[1]);
  ok(JSON.stringify(lados) === JSON.stringify(ESPERADOS[f.k].map((x, i) => (i + 1) + '. ' + x)), `${f.k}: lados de la figura, en orden (${lados.join(' | ')})`);
  const lista = [...f.html.matchAll(/<button type="button" class="ini-lado-btn"[^>]*><span class="ini-lado-n" aria-hidden="true">\d<\/span><span>([^<]+)<\/span>/g)].map(m => decodificar(m[1]));
  ok(JSON.stringify(lista) === JSON.stringify(ESPERADOS[f.k]), `${f.k}: la lista de respaldo (sin JS y lectores de pantalla) trae los mismos lados`);
  ok(/<linearGradient id="grad-\w+" gradientUnits="userSpaceOnUse" x1="\d+" y1="\d+" x2="\d+" y2="\d+">/.test(f.html), `${f.k}: el degradado es userSpaceOnUse con coordenadas absolutas (si no, los lados horizontales desaparecen)`);
  ok(/<svg[^>]*viewBox="0 0 400 3\d0" role="group" aria-label="[^"]+">/.test(f.html), `${f.k}: el SVG tiene role="group" y aria-label`);
  const AVISO = { hex: 'Toque un lado para ver qué analizamos en su empresa', tri: 'Toque un lado para ver cada opción' };
  ok(f.html.includes('data-aviso>' + AVISO[f.k] + '</p>') && /data-tarjeta aria-live="polite" hidden>/.test(f.html), `${f.k}: al cargar no hay tarjeta abierta y se invita a tocar un lado`);
  const was = [...f.html.matchAll(/<a class="ini-wa[^"]*" href="(https:\/\/wa\.me\/584244125386\?text=[^"]+)" target="_blank" rel="noopener" (?:data-kit-wa="\w+" )?data-evento="(inicio_(?:lado|servicio|hex)_\w+)"/g)];
  // 22 dic 2026 (encargo de Ricardo): la tarjeta Hexagonal se acorta a un solo WhatsApp (antes 3, uno por servicio)
  const WA_ESPERADOS = { hex: 1, tri: 0 };
  ok(was.length === WA_ESPERADOS[f.k], `${f.k}: botones de WhatsApp (${was.length})`);
  was.forEach(w => { const t = decodeURIComponent(w[1].split('text=')[1]); ok(/^Hola F&V, vi .+ en la web y quiero saber más\.$/.test(t), `${f.k}: mensaje de WhatsApp prellenado y codificado («${t}»)`); });
  ok(new Set(was.map(w => w[1])).size === was.length && new Set(was.map(w => w[2])).size === was.length, `${f.k}: cada botón con mensaje y data-evento distintos`);
});
// Hexagonal: las áreas no llevan botón; debajo, los 3 servicios con su mensaje exacto
const hexLados = [...figs[0].html.matchAll(/<li class="ini-lado"[\s\S]*?<\/li>/g)].map(m => m[0]);
ok(hexLados.length === 6 && hexLados.every(l => !/wa\.me/.test(l)), 'hex: las 6 áreas no llevan WhatsApp');
const AREAS_FRASES = ['Cómo se mueve su sector, qué cambia en el país y qué riesgos conviene vigilar.', 'Qué hacen sus competidores, a qué precio y dónde hay espacio para diferenciarse.', 'Quién le compra, quién dejó de comprar y qué clientes y productos le dejan más.', 'Márgenes, gastos, flujo de caja y cuánto se pierde entre cobrar en bolívares y cambiar.', 'Qué tareas se pueden ordenar o automatizar con IA para ganar horas.', 'Un plan de acción con prioridades, responsables y metas medibles.'];
ok(AREAS_FRASES.every((fr, i) => hexLados[i] && hexLados[i].includes('<p class="ini-lado-frase">' + fr + '</p>')), 'hex: la frase de cada área, en orden');
const servHex = (figs[0].html.match(/<div class="ini-servicios"[\s\S]*?<\/ul>\s*<\/div>/) || [''])[0];
// 22 dic 2026 (encargo de Ricardo): cada servicio en una línea, como enlace a su página (conserva su data-evento); un solo WhatsApp de la línea al pie
[['Consultoría', 'Los 6 lados de su empresa y un plan de acción.', '/hexagonal/consultoria', 'inicio_servicio_hex_consultoria'],
 ['Revisión trimestral', 'Cada tres meses medimos avances y ajustamos.', '/hexagonal/consultoria', 'inicio_servicio_hex_revision_trimestral'],
 ['Capacitación', 'Talleres de IA para su equipo, en su sede.', '/hexagonal/capacitacion', 'inicio_servicio_hex_capacitacion']].forEach(([n, fr, href, ev]) => {
  ok(servHex.includes(`<a class="ini-servicio" href="${href}" data-evento="${ev}"`) && servHex.includes('<b class="ini-servicio-nombre">' + n + '</b><span class="ini-servicio-frase">' + fr + '</span>') && !/wa\.me/.test(servHex), `hex: servicio «${n}» en una línea, con su frase y su enlace`);
});
ok(/<a class="ini-wa[^"]*" href="https:\/\/wa\.me\/584244125386\?text=Hola%20F%26V%2C%20vi%20la%20L%C3%ADnea%20Hexagonal%20en%20la%20web%20y%20quiero%20saber%20m%C3%A1s\." target="_blank" rel="noopener" data-kit-wa="waHex" data-evento="inicio_hex_whatsapp"/.test(figs[0].html), 'hex: un solo WhatsApp de la línea (el selector lo personaliza)');
ok(servHex && figs[0].html.indexOf('ini-servicios') > figs[0].html.indexOf('<ul class="ini-lados"') && figs[0].html.indexOf('ini-servicios') < figs[0].html.indexOf('Ver la Línea Hexagonal'), 'hex: los servicios van debajo del hexágono y antes de «Ver la Línea Hexagonal»');
const figJs = fs.readFileSync(path.join(RAIZ, 'assets/figuras.js'), 'utf8');
ok(/var boton = li\.querySelector\('\.ini-wa'\);/.test(figJs) && /if \(boton\) tarjeta\.appendChild/.test(figJs), 'figuras.js: el panel del lado funciona sin botón (las áreas del hexágono no llevan)');
// 22 dic 2026 (encargo de Ricardo, «nada sigue al mouse»): el inicio activa las figuras con { hover: false } (antes esta prueba pedía FIG.activar(art) sin opciones)
ok(/window\.FIG\.activar\(art, \{ hover: false \}\)/.test(js) && html.indexOf('<script defer src="/assets/figuras.js"></script>') > 0 && html.indexOf('/assets/figuras.js') < html.indexOf('/assets/inicio.js'), 'el inicio usa las figuras compartidas (assets/figuras.js antes de inicio.js)');
ok(/<!-- figura:inicio forma="hex"[^>]*-->/.test(html) && /<!-- figura:inicio forma="tri"[^>]*-->/.test(html), 'los lados del inicio salen de partials/figura-hex.html y figura-tri.html');
ok(figs[0].html.includes('href="/hexagonal"') && figs[0].html.includes('Ver la Línea Hexagonal') && figs[1].html.includes('href="/triangular"') && figs[1].html.includes('Ver la Línea Triangular'), 'enlaces «Ver la Línea Hexagonal» → /hexagonal y «Ver la Línea Triangular» → /triangular');
// Triangular (21 dic 2026): cada lado lleva a su página (sin WhatsApp); fuera Taller de 3 horas y Plan Arranque
// 22 dic 2026 (encargo de Ricardo): el inicio no muestra precios de F&V; el lado «Páginas web» va sin «Desde $10 al mes, o pago único.»
// (el marcador lleva precio="no"; /triangular conserva la frase con el precio, ver tests/hexagonal.test.js)
const triLados = [...figs[1].html.matchAll(/<li class="ini-lado"[\s\S]*?<\/li>/g)].map(m => m[0]);
[['Apps para su negocio: Logística, Cobranza, Distribución y Contabilidad. En dólares y bolívares a la tasa BCV.', '/triangular/delta', 'Conocer Delta'],
 ['Su página lista para vender, con pedidos por WhatsApp y precios en dólares y bolívares.', '/triangular/paginas-web', 'Conocer las páginas web'],
 ['Curso Finanzas con IA para dueños de negocio.', '/triangular/cursos', 'Ver los cursos']].forEach(([fr, h, b], i) => {
  ok(triLados[i] && triLados[i].includes(fr) && triLados[i].includes('href="' + h + '"') && triLados[i].includes('>' + b + '</a>') && !/wa\.me/.test(triLados[i]), `tri: lado ${i + 1} con su frase y «${b}» → ${h}`);
  ok(fs.existsSync(path.join(RAIZ, h.slice(1) + '.html')), `tri: la página ${h} existe`);
});
ok(!/Plan Arranque|Taller de 3 horas/.test(html), 'tri: sin Plan Arranque ni Taller de 3 horas');
ok(/<!-- figura:inicio forma="tri" precio="no"/.test(html) && !/Desde \$10 al mes|pago único/.test(figs[1].html), 'tri: el triángulo del inicio va con precio="no" (sin «Desde $10 al mes, o pago único.»)');
{
  const b = require(path.join(RAIZ, 'scripts/build-html.js'));
  const sinPrecio = b.insertarFiguras('<!-- figura:inicio forma="tri" precio="no" --><!-- figura:fin -->', 'x');
  const conPrecio = b.insertarFiguras('<!-- figura:inicio forma="tri" --><!-- figura:fin -->', 'x');
  ok(!/Desde \$10 al mes/.test(sinPrecio) && /Desde \$10 al mes, o pago único\./.test(conPrecio) && conPrecio.replace(' Desde $10 al mes, o pago único.', '').replace(' precio="no"', '') === sinPrecio.replace(' precio="no"', ''), 'build: precio="no" quita solo la frase con precio y deja igual el resto de la figura');
  let err = ''; try { b.insertarFiguras('<!-- figura:inicio forma="hex" precio="no" --><!-- figura:fin -->', 'x'); } catch (e) { err = e.message; }
  ok(/no se admite/.test(err), 'build: precio="no" con una forma sin lista da error');
  err = ''; try { b.insertarFiguras('<!-- figura:inicio forma="tri" precio="si" --><!-- figura:fin -->', 'x'); } catch (e) { err = e.message; }
  ok(/no se admite/.test(err), 'build: precio con un valor distinto de "no" da error');
}
ok(/<div id="video-socios" class="ini-video" hidden><\/div>/.test(html) && html.indexOf('id="video-socios"') > html.indexOf('id="lineas"') && html.indexOf('id="video-socios"') < html.indexOf('id="diagnostico"') && /<!-- VIDEO: activar cuando exista el archivo/.test(html), 'espacio de video oculto entre las líneas y el diagnóstico');

// ------------------------------------------------------------ 4. diagnóstico de 60 segundos
const quiz = sec('diagnostico');
ok(/¿No sabe por dónde empezar\? Responda 3 preguntas\./.test(texto(quiz)), 'diagnóstico: título');
ok(/data-quiz-sinjs/.test(quiz) && /wa\.me\/584244125386\?text=/.test(quiz) && /data-quiz-ui hidden/.test(quiz), 'sin JS se ve el enlace general de WhatsApp y el cuestionario queda oculto');
['¿Cuántas personas trabajan con usted?', '¿Qué le quita más tiempo o plata?', '¿Qué quiere ver primero?', 'Solo yo o hasta 5', 'De 6 a 20', 'Más de 20 o varias sedes', 'Tenemos junta directiva', 'No sé cuánto gano de verdad', 'Cobrar y conciliar pagos', 'Reportes que llegan tarde', 'Atender clientes por WhatsApp', 'Mis números claros', 'Ahorrar horas de trabajo', 'Vender más', 'Su línea: ', 'Le recomendamos empezar por: ', 'Consultoría', 'Páginas web', 'Hablar por WhatsApp', 'Repetir', 'Hola F&V, hice el diagnóstico en la web. Línea: '].forEach(t => ok(js.includes(t), `inicio.js trae «${t}»`));
['inicio_quiz_inicio', 'inicio_quiz_completo_', 'inicio_quiz_whatsapp'].forEach(e => ok(js.includes(e), `inicio.js envía ${e}`));
ok(/role', 'progressbar'/.test(js) && /\.focus\(/.test(js), 'el cuestionario tiene barra de progreso accesible y mueve el foco');
ok(!/localStorage|sessionStorage|document\.cookie|fetch\(|XMLHttpRequest/.test(js), 'el JS no guarda datos ni llama a servidores');
ok(Buffer.byteLength(js) < 25 * 1024, `assets/inicio.js pesa ${Buffer.byteLength(js)} bytes (< 25 KB)`);
ok(/<script defer src="\/assets\/inicio\.js"><\/script>/.test(html), 'inicio.js se carga con defer');
// 23 dic 2026 (pedido de Ricardo): vuelve de main la figura que se dibuja sola en el resultado del diagnóstico. Se ejecuta figura() tal como está en inicio.js.
{
  const src = (js.match(/function figura\(k\) \{[\s\S]*?\n    \}/) || [''])[0];
  const pinta = k => new Function('el', src + '; return figura(' + JSON.stringify(k) + ');')((tag, clase) => ({ tag, clase, at: {}, setAttribute(a, v) { this.at[a] = v; }, innerHTML: '' }));
  const h = pinta('hex'), t = pinta('tri');
  const colores = f => [...f.innerHTML.matchAll(/<stop offset="([\d.]+)" stop-color="(#\w+)"/g)].map(m => m[1] + m[2]).join(' ');
  ok(h.clase === 'ini-como-fig ini-como-fig-hex' && h.innerHTML.split('d="M32 6H88L114 54L88 102H32L6 54Z"').length === 3 && colores(h) === '0#00FFFF 0.5#FFFFFF 1#FF8C00', 'figura del resultado hexagonal: hexágono con degradado cian, blanco y naranja');
  ok(/<img class="ini-como-fig-luci" src="\/assets\/logo-mark-hex\.webp" alt=""/.test(h.innerHTML) && !/<circle/.test(h.innerHTML) && fs.existsSync(path.join(RAIZ, 'assets/logo-mark-hex.webp')), 'figura del resultado hexagonal: la luciérnaga en el centro');
  ok(t.clase === 'ini-como-fig ini-como-fig-tri' && t.innerHTML.split('d="M60 8L112 100H8Z"').length === 3 && colores(t) === '0#4ade80 0.5#c4b5fd 1#a855f7', 'figura del resultado triangular: triángulo con degradado verde, lila y morado');
  ok(/<circle class="ini-como-fig-punto" cx="60" cy="69" r="7"\/>/.test(t.innerHTML) && !/<img/.test(t.innerHTML), 'figura del resultado triangular: el punto en el centro');
  ok([h, t].every(f => f.at['aria-hidden'] === 'true' && /pathLength="1" stroke="url\(#ini-como-g\)"/.test(f.innerHTML) && /id="ini-como-g"/.test(f.innerHTML) && !/aria-label|<title/.test(f.innerHTML)), 'figuras del resultado: decorativas (aria-hidden, sin texto alternativo) y con trazo que se dibuja');
  const res = (js.match(/function resultado\(\) \{[\s\S]*?\n    \}/) || [''])[0];
  ok(/limpiar\(\);/.test(res) && /caja2\.appendChild\(figura\(k\)\); caja2\.appendChild\(cab\)/.test(res) && !/ini-forma|nav-hex|nav-tri/.test(res), 'resultado: la figura se crea de nuevo en cada resultado y reemplaza al ícono pequeño');
  ok(/\.ini-como-fig-trazo \{[^}]*animation: ini-como-traza 1\.1s \.15s/.test(cssTw) && /\.ini-como-fig-punto \{[^}]*ini-como-brota \.6s 1\.05s/.test(cssTw) && /\.ini-como-fig-luci \{[^}]*ini-como-brota \.7s \.95s/.test(cssTw), 'figuras del resultado: los tiempos de main (trazo 1,1 s y el centro al cerrarse)');
  ok(/prefers-reduced-motion: reduce\) \{\s*\.ini-como-fig-trazo, \.ini-como-fig-fondo, \.ini-como-fig-punto, \.ini-como-fig-luci \{ animation: none; opacity: 1; stroke-dashoffset: 0; transform: none; \}/.test(cssTw), 'figuras del resultado: con reduced-motion salen ya dibujadas');
  ok(/@media \(min-width: 640px\) \{ \.ini-como-fig \{ float: right;/.test(cssTw) && !/\.ini-como-fig \{ position: relative; float/.test(cssTw), 'figuras del resultado: en el celular van en su propia fila, sin apretar el texto');
  ok(!/inicio-como\.js/.test(html) && !/ini-como-(riel|orbe|nodo|via)/.test(html + js + cssTw), 'no vuelven inicio-como.js ni el riel de «Cómo trabajamos»');
}
// Rediseño del 24 nov 2026: núcleo window.INI (assets/inicio-efectos.js) y un archivo por efecto (assets/inicio-<clave>.js), como en Cobranza, Logística y Páginas web
const posIni = k => html.indexOf('<script defer src="/assets/' + k + '.js"></script>');
// 6 dic 2026, pedido de Ricardo: se quitan los efectos «hero» (halo, barrido de luz y tarjetas de vidrio alrededor del hexágono; las chispas
// quedan como CSS de la portada) y «marcas» (la franja de logos vuelve a ser la de main, sin botón de pausa). Sus archivos se borraron.
// 22 dic 2026 (encargo de Ricardo): «como» y «caos» dejan de ser efectos propios: #como-trabajamos usa kit-tiempo y #caos-tablero kit-antes (sus archivos se borran en la limpieza)
// 22 dic 2026 (encargo de Ricardo) (3): «brecha» y «faqcierre» tampoco: la calculadora usa .kit-calc (su parte de navegador vive en assets/brecha.js)
//   y las preguntas y el cierre son del kit (sin barrido de luz); sus archivos se borran en la limpieza
// 22 dic 2026 (encargo de Ricardo, limpieza): la home ya no tiene núcleo propio (window.INI) ni un archivo por efecto. Usa window.KIT y lo que es solo suyo vive en dos archivos:
// assets/inicio.js (selector, diagnóstico, cierre según la elección, avisos de Luci) y assets/inicio-efectos.js (portada, vuelo de la luciérnaga
// de #lineas, manifiesto y luciérnaga 3D, guía, Luci ante el pie). Se borraron inicio-lineas, -manifiesto, -guia, -cierre, -como, -caos, -brecha,
// -faqcierre y linterna.js. efectosIni sigue nombrando los bloques CSS propios de la home; efJs, las partes de inicio-efectos.js.
const efectosIni = ['lineas', 'manifiesto', 'guia'];
const efJsTxt = fs.readFileSync(path.join(RAIZ, 'assets/inicio-efectos.js'), 'utf8');
const parteEf = (a, b) => { const i = efJsTxt.indexOf(a), j = b ? efJsTxt.indexOf(b) : efJsTxt.length; return i > -1 && j > i ? efJsTxt.slice(i, j) : ''; };
const efJs = { lineas: parteEf('2. #lineas', '3. #manifiesto'), manifiesto: parteEf('3. #manifiesto', '4. guía del recorrido'), guia: parteEf('4. guía del recorrido', '5. Luci') };
ok(JSON.stringify(fs.readdirSync(path.join(RAIZ, 'assets')).filter(f => /^inicio(-[a-z]+)?\.js$/.test(f)).sort()) === JSON.stringify(['inicio-efectos.js', 'inicio.js']) && !fs.existsSync(path.join(RAIZ, 'assets/linterna.js')), 'limpieza: solo quedan assets/inicio.js y assets/inicio-efectos.js (los efectos viejos y linterna.js se borraron)');
ok(!/window\.INI\b|\bINI\./.test(js + efJsTxt) && /window\.KIT/.test(efJsTxt) && posIni('kit') > -1 && posIni('kit') < posIni('figuras') && posIni('figuras') < posIni('inicio') && posIni('inicio') < posIni('inicio-efectos') && posIni('inicio-efectos') < posIni('bcv'), 'limpieza: sin window.INI; kit.js → figuras.js → inicio.js → inicio-efectos.js → bcv.js, todos con defer');
ok(['lineas', 'manifiesto', 'guia', 'cierre', 'como', 'caos', 'brecha', 'faqcierre'].every(k => !fs.existsSync(path.join(RAIZ, 'assets/inicio-' + k + '.js')) && !html.includes('/assets/inicio-' + k + '.js')) && !/data-ini-montaje|<!-- ini:|ini-montaje/.test(html), 'limpieza: sin los archivos de efecto viejos ni sus puntos de montaje');
ok(!/localStorage|sessionStorage|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon/.test(efJsTxt) && /!fvReducir\(\)/.test(efJsTxt) && /KIT\.reducido/.test(efJsTxt) && efJsTxt.length > 1500, 'limpieza: inicio-efectos.js respeta reduced-motion, no guarda datos ni llama a servidores');
efectosIni.forEach(k => ok(efJs[k].length > 800 && cssTw.includes('/* ===== inicio:' + k + ' ===== */') && cssTw.includes('/* ===== /inicio:' + k + ' ===== */'), `inicio: «${k}» tiene su parte en inicio-efectos.js y su bloque CSS`));
// 22 dic 2026 (encargo de Ricardo, limpieza): todo el JS en línea pasó a /assets. Solo quedan en el <head> los dos scripts que traen todas las páginas del kit
// (el cargador diferido de Google Analytics y Clarity, y la clase kit-js); el botón de subir, la barra de progreso y la de carga son de kit-marco.js
{
  const enLinea = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const cabeza = html.slice(0, html.indexOf('</head>'));
  ok(enLinea.length === 3 && enLinea.every(t => cabeza.includes(t)) && /^function fvReducir\(\)/.test(enLinea[0]) && /gtag\('config', 'G-KY3QKJPK3K'\)/.test(enLinea[1]) && enLinea[2] === "document.documentElement.classList.add('kit-js')", `limpieza: sin JS en línea en el cuerpo (quedan ${enLinea.length} en el <head>: fvReducir, analítica diferida y kit-js)`);
  // 22 dic 2026 (revisión): el CSS de las barras pasó del <style> en línea al bloque inicio:base de src/tailwind.css (con html.ini-pagina)
  ok(posIni('kit-marco') > posIni('kit') && /:where\(\.ini-pagina\) #scroll-progress \{[^}]*width: 0%/.test(cssTw) && /:where\(\.ini-pagina\) #page-load-bar \{[^}]*width: 0%/.test(cssTw) && /<html [^>]*class="[^"]*\bini-pagina\b/.test(html) && !/scaleX/.test(html), 'limpieza: subir, progreso y carga con kit-marco.js (las barras usan width, como en las demás páginas)');
  ok(!/constellation-canvas|hex-canvas|createParticleField/.test(html + cssTw.slice(cssTw.indexOf('/* Inicio */'), cssTw.indexOf('/* ===== /inicio:guia ===== */'))), 'limpieza: sin los dos lienzos de partículas (constelación y hexágono)');
  ok(!/data-fondo|TEMPORAL: quitar al elegir|ini-polvo|ini-deriva|feTurbulence/.test(cssTw + html + js + efJsTxt), 'limpieza: sin las texturas de prueba ?fondo=a|b|c|d');
  ok(!/<script defer src="\/assets\/publicado\.js">/.test(html) && !/data-publicado/.test(html), 'limpieza: publicado.js no se carga (el inicio no tiene contenido por publicar)');
}
// 6 dic 2026, pedido de Ricardo: la malla ya no lleva la rejilla hexagonal (antes esta prueba EXIGÍA .ini-hexgrid; ahora exige que no esté)
// 22 dic 2026 (encargo de Ricardo, limpieza): sin la malla propia (.ini-mesh con manchas de blur 64 px, malla fija y texturas); queda el vidrio
ok(cssTw.includes('/* ===== inicio:base ===== */') && !/\.ini-mesh\b|\.ini-mancha\b/.test(cssTw) && !/ini-mesh|ini-mancha/.test(html) && !/\.ini-hexgrid\s*\{/.test(cssTw) && /\.ini-vidrio, [^{]*\{[^}]*backdrop-filter: blur\(16px\)/.test(cssTw), 'inicio: sin la malla vieja (ni rejilla hexagonal); el vidrio sigue en el bloque inicio:base');
// 22 dic 2026 (encargo de Ricardo): portada, «Lo esencial» y las líneas usan el kit (portada con .kit-mesh liviana; #esencial con .kit-sec; #lineas sin malla propia)
// 22 dic 2026 (encargo de Ricardo) (2): también el diagnóstico, «Del caos al tablero» y «Cómo trabajamos» (secciones .kit-sec / .kit-sec-libre)
// 22 dic 2026 (encargo de Ricardo) (3): también la calculadora, Delta, las preguntas y el cierre
const KIT_SECS = ['inicio', 'esencial', 'lineas', 'diagnostico', 'caos-tablero', 'como-trabajamos', 'brecha', 'delta-app', 'faq', 'cierre'];
// 22 dic 2026 (encargo de Ricardo, limpieza): la única sección fuera del kit (#manifiesto) también usa la malla liviana del kit
ok(secciones.filter(s => !KIT_SECS.includes(s.id)).every(s => /class="[^"]*\bini-sec\b/.test(s.html) && /<div class="kit-mesh kit-mesh-liviana[^"]*" aria-hidden="true">/.test(s.html)) && /<div class="kit-mesh kit-mesh-liviana" aria-hidden="true">/.test(sec('inicio')) && /class="kit-sec\b/.test(sec('esencial')), 'inicio: todas las mallas son la del kit en su versión liviana (portada, manifiesto, cierre)');
// 6 dic 2026, pedido de Ricardo: el separador hexagonal solo queda arriba y abajo de la franja Delta (antes iba en todas las secciones después de la portada)
ok(JSON.stringify(secciones.filter(s => /class="[^"]*\bini-sep\b/.test(s.html)).map(s => s.id)) === JSON.stringify(['delta-app', 'faq']) && ORDEN.indexOf('faq') === ORDEN.indexOf('delta-app') + 1, 'inicio: separador hexagonal solo en #delta-app y #faq (arriba y abajo de la franja Delta)');
// 22 dic 2026 (encargo de Ricardo): las secciones del kit no llevan las manchas con paralaje de la malla vieja (menos capas que mover al bajar); el vidrio puede ser el del kit
// 22 dic 2026 (encargo de Ricardo) (3): con la calculadora, Delta, preguntas y cierre en el kit quedan menos capas (el encargo pide pocas): de 15 a 6
ok((main.match(/data-paralaje="/g) || []).length >= 6 && (main.match(/ini-vidrio|kit-vidrio/g) || []).length >= 8, 'inicio: paralaje y vidrio en el recorrido');
// 6 dic 2026 (ronda 2), pedido de Ricardo: los h2 pasan a MAYÚSCULAS (antes esta prueba exigía text-transform: none, decisión del 24 nov 2026).
// Las mayúsculas las pone el CSS: el HTML sigue con el texto normal (sin la clase uppercase ni el texto escrito en mayúsculas).
ok(/h2\.ini-h2 \{[^}]*text-transform: uppercase/.test(cssTw) && !/h2\.ini-h2 \{[^}]*text-transform: none/.test(cssTw) && !/<h2[^>]*class="[^"]*\buppercase\b/.test(main), 'inicio: los h2 van en mayúsculas por CSS (6 dic 2026, ronda 2), igual que el h1');
// 6 dic 2026: la regla de reduced-motion ya no nombra .ini-hexgrid (quitada); detiene también las texturas de la malla (::before / ::after).
// 6 dic 2026, pedido de Ricardo (revisión): entre la malla y las apariciones van las reglas TEMPORALES de las texturas C y D (ver prueba de especificidad más abajo)
// 22 dic 2026 (encargo de Ricardo, limpieza): sin malla vieja ni texturas, la regla de reduced-motion del bloque base solo deja visibles las apariciones
ok(/\.ini-fx \[data-ini-ve\] \{ opacity: 0/.test(cssTw) && /prefers-reduced-motion: reduce\) \{\s*\.ini-fx \[data-ini-ve\] \{ opacity: 1/.test(cssTw), 'inicio: apariciones solo con JS (html.ini-fx) y todo visible con prefers-reduced-motion');

// ------------------------------------------------------------ 5 a 9. resto
const como = sec('como-trabajamos');
// 22 dic 2026 (encargo de Ricardo): los tres pasos son ahora los de kit-tiempo (antes eran <li> sueltos)
ok(/Diagnosticar/.test(como) && /Implementar/.test(como) && /Acompañar/.test(como) && (como.match(/<li class="kit-tiempo-paso">/g) || []).length === 3, 'cómo trabajamos: tres pasos');
const caos = sec('caos-tablero');
ok(/Ejemplo ilustrativo con datos ficticios\./.test(caos) && /Antes/.test(caos) && /Después/.test(caos), 'del caos al tablero: antes, después y el rótulo de datos ficticios');
const delta = sec('delta-app');
// 24 nov 2026 (decisión de Ricardo): la franja ya no habla de «Delta App» (clubes, condominios y gimnasios), que contradecía a Delta:
// ahora dice que Delta es la familia de apps ▲ (texto de /triangular/delta) y lleva a /triangular/delta, con el logo ▲ y los colores verde/morado.
// 22 dic 2026 (encargo de Ricardo): Delta deja de ser una franja de texto: ventana pequeña con las cuatro apps (Cont App y Dist App «Próximamente»),
// un solo botón (ahora .kit-btn, antes .ini-btn-tri) y colores ▲ del kit (.kit-linea-tri, antes ini-mesh-tri / ini-vidrio-tri)
ok(texto(delta).includes('Delta es la familia de apps ▲ de F&V AI Group: Cobranza, Cont App, Dist App y Delta Logística.') && /<a href="\/triangular\/delta" class="kit-btn" data-evento="inicio_delta_app" data-cta="inicio_delta">Conocer Delta<\/a>/.test(delta) && (delta.match(/<a\b/g) || []).length === 1 && fs.existsSync(path.join(RAIZ, 'triangular/delta.html')), 'Delta: familia de apps ▲, un solo botón «Conocer Delta» → /triangular/delta (la página existe) con su data-evento y data-cta');
ok(/class="[^"]*\blinea-tri\b/.test(delta) && /class="[^"]*\bkit-linea-tri\b/.test(delta) && !/Software para clubes|href="\/delta-app"/.test(delta), 'Delta: línea Triangular (verde/morado del kit) y sin el texto viejo de Delta App');
// 23 dic 2026 (pedido de Ricardo): sin el logo del triángulo en Delta, en ningún tamaño de pantalla; la etiqueta y el título van alineados con el texto
ok(!/<img\b|logo-full-tri|ini-delta-(logo|marca)/.test(delta) && !/ini-delta-(logo|marca)/.test(cssTw), 'Delta: el logo del triángulo no está en #delta-app ni queda su CSS');
ok(/<div class="ini-delta-txt" data-kit-ve>\s*<p class="kit-etq">Línea Triangular<\/p>\s*<h2 id="delta-titulo"/.test(delta) && fs.existsSync(path.join(RAIZ, 'assets/logo-full-tri.webp')), 'Delta: la etiqueta y el título abren el bloque de texto (la imagen se conserva: la usa otra página)');
ok(/max-width: 639px\) \{[^\n]*\n\s*\.ini-delta-ven \.dl-ven-cuerpo \{[^}]*\} \.ini-delta-ven \.dl-ven-menu \{ display: none; \}/.test(cssTw) && /\.ini-delta\[data-elegida="hex"\] \.ini-delta-ven \{ display: none; \}/.test(cssTw), 'Delta: la ventana y su menú se ocultan igual que antes');
ok(/class="dl-ven\b/.test(delta) && ['Cobranza', 'Delta Logística', 'Cont App', 'Dist App'].every(a => delta.includes('<b>' + a + '</b>')) && (delta.match(/>Próximamente</g) || []).length === 2 && !/data-kit-sel-panel/.test(delta) && texto(delta).includes('Cont App y Dist App todavía no están disponibles.'), 'Delta: ventana con las cuatro apps, Cont App y Dist App «Próximamente» (y dicho también en el texto, que se ve aunque la ventana se oculte)');
ok(/\.ini-delta\[data-elegida="hex"\] \.ini-delta-ven[^{]*\{ display: none/.test(cssTw) && /data-elegida=""/.test(delta), 'Delta: con «gerencia o junta» (data-elegida="hex") la sección se reduce (sin la ventana)');
const faq = sec('faq');
const preguntas = [...faq.matchAll(/<summary><span>([^<]+)<\/span><\/summary>\s*<p>([^<]+)<\/p>/g)].map(m => [decodificar(m[1]), decodificar(m[2])]);
ok(preguntas.length === 4 && /<details>/.test(faq), `FAQ: 4 preguntas en <details> (hay ${preguntas.length})`);
ok(JSON.stringify(preguntas.map(p => p[0])) === JSON.stringify(['¿Cuánto cuesta?', '¿En qué moneda se paga?', '¿Puedo pagar por mes?', '¿Qué pasa después del primer contacto?']), 'FAQ: las 4 preguntas, en orden');
const cierre = sec('cierre');
ok(/Hablemos de <span class="ini-h1-grad">su empresa<\/span>/.test(cierre) && /Escribir por WhatsApp/.test(cierre) && /Agendar diagnóstico gratis/.test(cierre) && !/Agendar consulta gratis/.test(cierre) && /href="\/contacto#agenda"/.test(cierre), 'cierre: título, WhatsApp y «Agendar diagnóstico gratis»');   // 22 dic 2026 (encargo de Ricardo): antes «Agendar consulta gratis», ahora como en el resto del sitio
ok(decodeURIComponent((cierre.match(/wa\.me\/584244125386\?text=([^"]+)/) || [, ''])[1]) === 'Hola F&V, vengo de la página de inicio y quiero conversar.', 'cierre: mensaje de WhatsApp');
ok(!/\bmin\b|minutos/i.test(texto(cierre)), 'el cierre no pone la duración de la consulta (TODO: unificar 20/15/30 minutos)');
// 22 dic 2026 (encargo de Ricardo): el botón principal del cierre depende de la elección (gerencia → agenda; mi negocio → WhatsApp; sin elegir → los dos)
{
  // 22 dic 2026 (encargo de Ricardo, limpieza): la lógica del cierre pasó de assets/inicio-cierre.js (borrado) a assets/inicio.js
  const cierreJs = js.slice(js.indexOf('la parte final sigue la elección'), js.indexOf('Luci con personalidad'));
  ok(/data-elegida=""/.test(cierre) && /class="kit-btn ini-cierre-wa"/.test(cierre) && /class="kit-btn-sec ini-cierre-agenda"/.test(cierre) && /\.ini-cierre\[data-elegida="hex"\] \.ini-cierre-agenda \{ order: -1/.test(cssTw) && /\.ini-cierre\[data-elegida="hex"\] \.ini-cierre-agenda, \.ini-cierre\[data-elegida="tri"\] \.ini-cierre-wa \{[^}]*background: var\(--k-btn\)/.test(cssTw), 'cierre: sin elegir, los dos botones; con «gerencia» manda la agenda y con «mi negocio» el WhatsApp');
  ok(cierreJs.length > 300 && /KIT\.alCambiar/.test(cierreJs) && /gerencia: 'hex', negocio: 'tri'/.test(cierreJs) && !/localStorage|sessionStorage|document\.cookie|fetch\(/.test(cierreJs) && !/\b(tú|tu|tus|te|ti)\b/i.test(cierreJs.replace(/\/\*[\s\S]*?\*\//g, '')), 'cierre: inicio.js sigue la elección sin guardarla y en «usted»');
}

const manifiesto = sec('manifiesto');
const frasesM = [...manifiesto.matchAll(/<p class="ini-frase" data-frase>([\s\S]*?)<\/p>/g)].map(m => texto(m[1]).replace(/\s+([.,;:])/g, '$1'));
ok(JSON.stringify(frasesM) === JSON.stringify(['Decidir con datos no es solo para empresas grandes.']), `manifiesto: una sola frase de texto, la primera (hay: ${frasesM.join(' | ')})`);
ok((manifiesto.match(/<em class="ini-clave">/g) || []).length === 1 && !/<a\b|<button\b/.test(manifiesto), 'manifiesto: una palabra clave resaltada y sin botón ni enlace');
const ps = (manifiesto.match(/<figure class="ini-ps"[\s\S]*?<\/figure>/) || [''])[0];
// 24 nov 2026 (rediseño del inicio): la ventana dejó de imitar «Windows PowerShell» y pasó a ser una consola de vidrio en los colores de la marca.
// 6 dic 2026 (ronda 2), pedido de Ricardo: la barra vuelve a decir «Windows PowerShell» con su logo (el vidrio, los colores y los comandos se quedan).
// Antes esta prueba exigía que «PowerShell» NO estuviera; ahora exige el título exacto en la barra.
ok(texto(ps).includes('La inteligencia artificial es el cómo. Su empresa es el qué.') && /<span class="ini-ps-tit">Windows PowerShell<\/span>/.test(ps) && /Get-Cobranza/.test(ps) && /Conciliar-Pagos/.test(ps) && /Update-Tablero/.test(ps) && !/Nos quedamos/.test(manifiesto), 'manifiesto: la consola lleva la barra «Windows PowerShell» con el mismo código de automatización y se quitó «Nos quedamos…»');
ok(!/#012456/i.test(cssTw) && /\.ini-ps \{[^}]*border-radius/.test(cssTw) && cssTw.includes('.ini-vidrio, .ini-ps {'), 'manifiesto: la consola ya no usa el azul de Windows y lleva el vidrio de la marca');
// 22 dic 2026 (encargo de Ricardo, limpieza): el tecleo de la consola y la carga de la luciérnaga 3D pasaron de inicio.js a inicio-efectos.js
ok(/\[data-ps\]/.test(efJsTxt) && /createTreeWalker/.test(efJsTxt) && /!fvReducir\(\)/.test(efJsTxt.slice(efJsTxt.indexOf('data-ps'), efJsTxt.indexOf('data-ps') + 400)) && /\.ini-frase \{[^}]*Plus Jakarta Sans[^}]*font-weight: 800/.test(cssTw), 'manifiesto: el tecleo arranca al verse, respeta reduced-motion y la frase usa la tipografía del H1');
ok(/\.ini-clave|\.ini-frase em \{[^}]*linear-gradient\(90deg, #00FFFF, #FFFFFF, #FF8C00\)/.test(cssTw) && cssTw.includes('.ini-frase { opacity: 1; transform: none; transition: none; } }') && /\.ini-frase \{[^}]*min-height: 0; padding: 2\.5rem 0 2rem/.test(cssTw), 'manifiesto: tipografía de títulos, palabra clave en cian/naranja, frase con relleno (22 dic 2026: ya no ocupa 78svh en celular, por el alto de la home) y sin animación con prefers-reduced-motion');

// luciérnaga 3D del manifiesto: gira 360° con el scroll, se carga al acercarse y no estorba al texto
const logo3d = fs.readFileSync(path.join(RAIZ, 'assets/fv-logo-3d/fv-logo-3d.js'), 'utf8');
ok(['face.webp', 'edge.webp', 'halo.webp'].every(f => fs.existsSync(path.join(RAIZ, 'assets/fv-logo-3d', f))), 'luciérnaga 3D: están cara, canto y halo en assets/fv-logo-3d/');
ok(/<div class="ini-manif-giro" aria-hidden="true">/.test(manifiesto) && /<fv-logo-3d data-giro-manifiesto base="\/assets\/fv-logo-3d\/" scroll="#manifiesto" aria-hidden="true"><img src="\/assets\/fv-logo-3d\/face\.webp" alt=""[^>]*loading="lazy"/.test(manifiesto), 'luciérnaga 3D: en el manifiesto, decorativa, sigue el scroll de #manifiesto y sin JS queda la imagen fija');
ok(!/fv-logo-3d\.js/.test(html) && /rootMargin: '600px 0px'/.test(efJsTxt) && /\/assets\/fv-logo-3d\/fv-logo-3d\.js/.test(efJsTxt) && !/fv-logo-3d/.test(sinComentariosJs0(js)), 'luciérnaga 3D: el script no está en el HTML; inicio-efectos.js lo descarga al acercarse a la sección');
ok(/_progreso\(\)/.test(logo3d) && /-2 \* Math\.PI \* self\._progreso\(\)/.test(logo3d) && /IntersectionObserver/.test(logo3d) && /reduce = fvReducir\(\)/.test(logo3d), 'luciérnaga 3D: una vuelta (360°) según el avance por la sección, solo dibuja en pantalla y respeta reduced-motion');
ok(/\.ini-manifiesto \{ padding: 1rem 0; overflow: clip; \}/.test(cssTw) && !/id="manifiesto" class="[^"]*overflow-hidden/.test(html) && /\.ini-manif-giro-pegado \{[^}]*position: sticky/.test(cssTw), 'luciérnaga 3D: pegada (sticky) a mitad de pantalla; la sección usa overflow: clip para no romper el sticky');
ok(/\.ini-js \.ini-manif-giro\.is-in fv-logo-3d \{ opacity: 1; transform: none; \}/.test(cssTw) && /prefers-reduced-motion: reduce\) \{ \.ini-js \.ini-manif-giro fv-logo-3d \{ opacity: 1/.test(cssTw), 'luciérnaga 3D: aparece con un fundido al entrar (visible de una vez con reduced-motion)');

// ------------------------------------------------------------ C. Luci con personalidad (avisos por sección)
ok(/lineas: \{ texto: '¿No sabe cuál es la suya\? Le ayudo en 3 preguntas\.', href: '#diagnostico', evento: 'luci_lineas' \}/.test(js), 'Luci #lineas: mensaje y scroll a #diagnostico (luci_lineas)');
ok(/diagnostico: \{ texto: 'Son 3 preguntas\. Menos de un minuto\.', evento: 'luci_diagnostico' \}/.test(js), 'Luci #diagnostico: mensaje (luci_diagnostico)');
ok(/brecha: \{ texto: 'Pruebe con lo que cobró esta semana\.', evento: 'luci_brecha' \}/.test(js), 'Luci #brecha: mensaje (luci_brecha)');
ok(/faq: \{ texto: '¿Otra pregunta\? Escríbame por WhatsApp\.'/.test(js) && js.includes("'Hola F&V, tengo una pregunta que no está en la web.'") && /evento: 'luci_faq'/.test(js), 'Luci #faq: mensaje y WhatsApp con su texto (luci_faq)');
ok(!/cierre:\s*\{/.test(js.slice(js.indexOf('var AVISOS'), js.indexOf('var MAX_AVISOS'))), 'Luci: el cierre no lleva mensaje');
ok(/MAX_AVISOS = 3, ESPERA = 2000, DURACION = 6000/.test(js) && /aria-live', 'polite'/.test(js) && /ini-aviso-x/.test(js) && /apagado = true/.test(js), 'Luci: máximo 3, 2 s de espera, 6 s de duración, aria-live polite, X de cierre y no vuelve si se cierra');
ok(!/\.focus\(\)/.test(js.slice(js.indexOf('var AVISOS'))), 'Luci: el aviso no roba el foco');
ok(/\.ini-aviso-x \{[^}]*width: 44px; min-height: 44px/.test(cssTw) && cssTw.includes('prefers-reduced-motion: reduce) { .ini-aviso { transition: none'), 'Luci: la X mide 44 px y no hay animación con prefers-reduced-motion');
ok(!fs.readFileSync(path.join(RAIZ, 'assets/luci.js'), 'utf8').includes('ini-aviso'), 'assets/luci.js no se tocó para esto');

// ------------------------------------------------------------ D. Linterna del cursor: QUITADA
// 6 dic 2026, pedido de Ricardo («No quiero que nada siga el mouse»): antes estas pruebas exigían que inicio.js cargara assets/linterna.js
// con mouse en escritorio; ahora exigen que no se cargue ni quede su CSS. El archivo assets/linterna.js sigue en el repositorio sin usarse.
ok(!/linterna\.js/.test(js.replace(/\/\*[\s\S]*?\*\//g, '')) && !/linterna/.test(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')) && !/\.ini-linterna\s*\{/.test(cssTw), 'la linterna del cursor ya no se carga en el inicio (ni en inicio.js ni en el HTML) y no queda su CSS');

// ------------------------------------------------------------ degradados cian <-> naranja con blanco en el medio (sin verde)
ok(!/linear-gradient\([^)]*(?:#00FFFF|#0ff)\s*,\s*(?:#FF8C00|#ff8c00)[^)]*\)/i.test(cssTw) && !/linear-gradient\([^)]*(?:#00FFFF|#0ff)\s*,\s*(?:#FF8C00|#ff8c00)[^)]*\)/i.test(html), 'ningún degradado cian→naranja de dos paradas en el CSS ni en el inicio: todos llevan blanco en el medio');

// ------------------------------------------------------------ JSON-LD
const bloquesLd = [...html.matchAll(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g)].map(m => m[1]);
ok(bloquesLd.length === 1, 'un bloque JSON-LD');
let ld = null;
try { ld = JSON.parse(bloquesLd[0]); ok(true, 'JSON-LD válido'); } catch (e) { ok(false, 'el JSON-LD parsea con JSON.parse: ' + e.message); }
if (ld) {
  const g = ld['@graph'];
  ok(JSON.stringify(g.map(x => x['@type'])) === JSON.stringify(['Organization', 'ProfessionalService', 'FAQPage']), `JSON-LD: Organization, ProfessionalService y FAQPage (hay ${g.map(x => x['@type']).join(', ')})`);
  const org = g.find(x => x['@type'] === 'Organization'), neg = g.find(x => x['@type'] === 'ProfessionalService'), f = g.find(x => x['@type'] === 'FAQPage');
  ok(org.email === 'contacto@fvaigroup.com' && org.telephone === '+58-424-412-5386' && neg.address.addressLocality === 'Valencia' && neg.openingHoursSpecification[0].opens === '09:00' && neg.openingHoursSpecification[0].closes === '17:00', 'JSON-LD: datos de contacto, dirección y horario');
  ok(!/L[ií]nea (Hexagonal|Triangular)|Express/.test(JSON.stringify(org)), 'JSON-LD: la descripción de la organización no nombra las líneas');
  ok(f.mainEntity.length === 4 && f.mainEntity.every((q, i) => q.name === preguntas[i][0] && q.acceptedAnswer.text === preguntas[i][1]), 'JSON-LD: las 4 preguntas y respuestas son EXACTAMENTE las de la página');
  // 21 dic 2026 (encargo de Ricardo): «¿Cuánto cuesta?» y «¿En qué moneda se paga?» llevaban precios y formas de pago.
  // 22 dic 2026 (encargo de Ricardo): la home ya no muestra precios de F&V ni enumera métodos de pago; textos exactos del encargo.
  const RESP_NUEVAS = ["Depende de la línea. En la Línea Triangular los precios están publicados en la página de cada producto. En la Línea Hexagonal el precio depende del alcance y se lo damos después del diagnóstico gratis de 30 minutos.","En dólares, a la tasa BCV del día. Le damos las formas de pago por WhatsApp."];
  ok(f.mainEntity[0].acceptedAnswer.text === RESP_NUEVAS[0] && f.mainEntity[1].acceptedAnswer.text === RESP_NUEVAS[1], 'JSON-LD y página: respuestas nuevas de «¿Cuánto cuesta?» y «¿En qué moneda se paga?»');
  ok(!/\$|USD|desde/.test(JSON.stringify(f.mainEntity)), 'JSON-LD: el FAQPage no trae precios (22 dic 2026: tampoco «¿Cuánto cuesta?»)');
  ok(!/Zelle|Pago M[oó]vil|USDT|transferencia/i.test(JSON.stringify(f.mainEntity)), 'JSON-LD: el FAQPage no enumera métodos de pago');
  // TODO del dueño: ProfessionalService.priceRange ($4.99 - $3000) sigue en el JSON-LD; no se toca hasta que decida
}

// ------------------------------------------------------------ reglas del inicio
const visible = texto(main);
// La calculadora de la brecha (#brecha) muestra montos del USUARIO, no precios de F&V: es la ÚNICA zona exenta de la regla de cero precios
const mainSinExcepcion = main.replace(/<section\b[^>]*data-sin-precios-excepcion="brecha"[\s\S]*?<\/section>/, '');
// 21 dic 2026: había frases con precio y formas de pago permitidas fuera de #brecha.
// 22 dic 2026 (encargo de Ricardo): ya no hay ninguna; la home no muestra precios de F&V ni enumera métodos de pago (listas vacías).
const FRASES_CON_PRECIO = [];
const FRASES_PAGO = [];
const quitarFrases = (s, lista) => lista.reduce((acc, f) => acc.split(f).join(' '), s);
const visiblePrecios = quitarFrases(texto(mainSinExcepcion), FRASES_CON_PRECIO.concat(FRASES_PAGO));
ok(mainSinExcepcion.length < main.length && (main.match(/data-sin-precios-excepcion=/g) || []).length === 1, 'solo hay una zona exenta de la regla de precios: #brecha');
ok(!/\$|USD|Bs\.|%|\bdesde\b/i.test(visiblePrecios), 'CERO precios en el texto visible (fuera de #brecha): ni «$», «USD», «Bs.», «%» ni «desde»');
ok(!/\bExpress\b/i.test(texto(html)), '«Express» no existe');
ok(!/10x|garantizad|testimonio|casos? de éxito/i.test(visible), 'sin «10x», «garantizado», testimonios ni casos inventados');
ok(!/Zelle|Pago M[oó]vil|PayPal|Binance|USDT|transferencia|tarjeta|efectivo/i.test(quitarFrases(visible, FRASES_PAGO)), 'no se muestran métodos de pago');
// 22 dic 2026 (encargo de Ricardo): palabras prohibidas en toda la página (texto, metadatos y JSON-LD)
ok(!/auditor[ií]a|audita|asesor[ií]a financiera|asesor financiero|Odoo|Dynamics 365/i.test(html.replace(/<!-- (header|footer):inicio[\s\S]*?<!-- \1:fin -->/g, '')), 'sin «auditoría», «audita», «asesoría financiera», «asesor financiero», «Odoo» ni «Dynamics 365»');
ok(!/precios? (claros )?en d[oó]lares/i.test(titulo + ' ' + descripcion) && !/servicios|productos/i.test(titulo), 'título y descripción sin «servicios»/«productos con precios en dólares»');
ok(!/contabilidad|n[oó]mina|bot 24\/7|lectura mensual|contadores|cupos|quedan \d/i.test(quitarFrases(visible, ['Logística, Cobranza, Distribución y Contabilidad.'])), 'nada de productos que no existen todavía ni de cupos o urgencia');
ok(!pal('tú|tu|tus|ti|puedes|quieres|necesitas|decides|pagas|tienes').test(visible), 'todo el inicio habla de «usted» (sin «tú»)');
ok(!/Asesor F&V|Sesión Clara|datos en vivo/i.test(visible), 'no aparecen «Asesor F&V», «Sesión Clara» ni «datos en vivo»');
const cabecera = (html.match(/<!-- header:inicio[^>]*-->[\s\S]*?<!-- header:fin -->/) || [''])[0];
const pie = (html.match(/<!-- footer:inicio\s*-->[\s\S]*?<!-- footer:fin -->/) || [''])[0];
ok(cabecera.length > 1000 && pie.length > 1000, 'encabezado y pie presentes');
ok(!/L[ií]nea (Hexagonal|Triangular)/.test(texto(cabecera)) && !/L[ií]nea (Hexagonal|Triangular)/.test(texto(pie)), '«Línea Hexagonal/Triangular» no aparece en el encabezado ni en el pie');
ok(/<script defer src="\/assets\/bcv\.js"><\/script>/.test(html) && !/data-bcv-chip|data-usd=/.test(html), 'bcv.js se carga solo para la calculadora: el inicio no muestra montos en bolívares de F&V');

// ------------------------------------------------------------ encabezados y accesibilidad básica
const encabezados = [...main.matchAll(/<h([1-6])\b/g)].map(m => +m[1]);
let salto = false;
encabezados.forEach((nv, i) => { if (i === 0 ? nv !== 1 : nv > encabezados[i - 1] + 1) salto = true; });
ok(!salto, 'los encabezados bajan de a un nivel (h1 → h2 → h3)');
ok(/min-height: 44px/.test((cssTw.match(/\.ini-lado-btn \{[^}]*\}/) || [''])[0]) && /min-height: 52px/.test((cssTw.match(/\.ini-opcion \{[^}]*\}/) || [''])[0]), 'áreas táctiles de al menos 44 px en la lista de lados y las opciones del diagnóstico');
ok(/\.ini-lado-btn:focus-visible[^{]*\{[^}]*outline: 2px solid #fff/.test(cssTw) && /\.ini-lado-svg:focus-visible \.vis/.test(cssTw), 'foco visible en la lista, las opciones y los lados del SVG');


// /triangular/cobranza (app Cobranza, línea Triangular): sin precios, dinámica por sector, con pasarelas de pago y la URL vieja redirigida
const cob = fs.readFileSync(path.join(RAIZ, 'triangular/cobranza.html'), 'utf8');
const cobMain = cob.slice(cob.indexOf('<main'), cob.indexOf('</main>'));
const cobJs = fs.readFileSync(path.join(RAIZ, 'assets/cobranza.js'), 'utf8');
ok(!fs.existsSync(path.join(RAIZ, 'triangular/delta-app.html')) && JSON.parse(fs.readFileSync(path.join(RAIZ, 'vercel.json'), 'utf8')).redirects.some(r => r.source === '/triangular/delta-app' && r.destination === '/triangular/cobranza' && r.permanent), 'cobranza: /triangular/delta-app redirige (301) a /triangular/cobranza');
ok(!/\$\s?\d|\d\s?\$|USD\s?\d|Bs\.?\s?\d/.test(texto(cobMain)), 'cobranza: la página no muestra precios');
ok(/class="kit linea-tri cob"/.test(cobMain) && /<span class="cob-marca kit-grad">Cobranza<\/span>/.test(cobMain) && /pasarelas de pago/i.test(texto(cobMain)), 'cobranza: línea Triangular, la app se llama Cobranza y habla de pasarelas de pago');
['negocio', 'gimnasio', 'condominio', 'club', 'colegio'].forEach(k => ok(cobMain.includes(`data-cob-sector="${k}"`) && cobMain.includes(`data-cob-panel="${k}"`) && cobJs.includes(`${k}: {`), `cobranza: el sector «${k}» tiene botón, panel y textos`));
ok((cobMain.match(/role="tabpanel"[^>]*tabindex="0"/g) || []).length === 5 && /ArrowRight/.test(cobJs), 'cobranza: pestañas accesibles con teclado y paneles enfocables');
ok(/data-paralaje/.test(cobMain) && /kit-mesh/.test(cobMain) && /kit-vidrio/.test(cobMain) && /KIT\.reducir/.test(cobJs), 'cobranza: malla de degradados, vidrio y paralaje (sin paralaje con reduced-motion)');
ok(/<script defer src="\/assets\/cobranza\.js"><\/script>/.test(cob) && /font-family:'Plus Jakarta Sans'/.test(cob), 'cobranza: carga su JS con defer y la fuente de los títulos');

// Un solo motor (M36): las tres apps cargan assets/kit.js antes de su archivo de datos y ya no repiten el núcleo
['triangular/cobranza.html|cobranza', 'triangular/delta/logistica.html|logistica', 'triangular/paginas-web.html|paginas-web'].forEach(x => {
  const [pag, js] = x.split('|'), h = fs.readFileSync(path.join(RAIZ, pag), 'utf8');
  ok(h.indexOf('src="/assets/kit.js"') > -1 && h.indexOf('src="/assets/kit.js"') < h.indexOf(`src="/assets/${js}.js"`) && !/new IntersectionObserver|requestAnimationFrame\(/.test(fs.readFileSync(path.join(RAIZ, `assets/${js}.js`), 'utf8')), `${js}: usa el motor del kit y no trae uno propio`);
});

// Funciones dinámicas de Cobranza: cada una en su sección, con su JS (después del núcleo) y sin animar con reduced-motion
const cobFunciones = { hero: 'data-cob-hero', panel: 'id="panel"', antes: 'id="antes-despues"', chat: 'id="como-funciona"', tiempo: 'id="linea-tiempo"', consola: 'id="pasarelas"', flujo: 'id="flujo"', calc: 'id="calculadora"' };
Object.entries(cobFunciones).forEach(([k, marca]) => {
  const ruta = path.join(RAIZ, `assets/cobranza-${k}.js`);
  const js = fs.existsSync(ruta) ? fs.readFileSync(ruta, 'utf8') : '';
  ok(cobMain.includes(marca) && js && cob.indexOf(`src="/assets/cobranza-${k}.js"`) > cob.indexOf('src="/assets/cobranza.js"') && /COB\.reducir|prefers-reduced-motion/.test(js), `cobranza: la función «${k}» tiene su sección, su JS cargado tras el núcleo y respeta reduced-motion`);
});
ok(cob.indexOf('src="/assets/bcv.js"') > -1 && cob.indexOf('src="/assets/bcv.js"') < cob.indexOf('src="/assets/cobranza.js"') && /window\.COB\s*=/.test(cobJs), 'cobranza: bcv.js se carga antes del núcleo y el núcleo expone window.COB');
ok(!/<section id="linea-tiempo"[^>]*class="[^"]*kit-sec(?![\w-])/.test(cobMain), 'cobranza: la línea de tiempo no usa .kit-sec (su overflow hidden rompe el sticky)');
ok(/Ejemplo ilustrativo/.test(texto(cobMain)) && (texto(cobMain).match(/Ejemplo ilustrativo/g) || []).length >= 6, 'cobranza: las maquetas con datos de ejemplo dicen «Ejemplo ilustrativo»');

// /triangular/delta/logistica (app Delta Logística, línea Triangular): precios exactos del dueño, las 42 funciones con su plan,
// seis tipos de flota, efectos con su JS después del núcleo y la URL vieja de Flet App redirigida
const logHtml = unix(fs.readFileSync(path.join(RAIZ, 'triangular/delta/logistica.html'), 'utf8'));
const logMain = logHtml.slice(logHtml.indexOf('<main'), logHtml.indexOf('</main>'));
const logTxt = texto(logMain);
const logJs = fs.readFileSync(path.join(RAIZ, 'assets/logistica.js'), 'utf8');
const vercelRed = JSON.parse(fs.readFileSync(path.join(RAIZ, 'vercel.json'), 'utf8')).redirects;
ok(/class="kit linea-tri log"/.test(logMain) && /<span class="log-marca kit-grad">Logística<\/span>/.test(logMain) && /Cuánto te deja cada viaje\./.test(logTxt), 'logística: línea Triangular, H1 «Logística» y la frase «Cuánto te deja cada viaje.»');
ok(!/próximamente|avísame|cuando esté list/i.test(texto(logHtml)) && !/pr%C3%B3ximamente|av%C3%ADsame/i.test(logHtml), 'logística: no dice «Próximamente» ni «avísame cuando esté listo» (tampoco en los mensajes de WhatsApp)');
['$30', '$90', '$210', '$14', '$6', '$2', '$300', '$900', '$2.100', '$25', '$75', '$175'].forEach(p => ok(new RegExp('(?<![\\d.,$])' + p.replace(/[$.]/g, '\\$&') + '(?![\\d.,])').test(logTxt), `logística: la tabla muestra el precio ${p}`));
ok(!/\d,99/.test(logTxt), 'logística: los precios no se pasan a ,99');
ok(logTxt.includes('¿Más de 9 camiones? El Intermedio te sale más rentable.'), 'logística: la frase de los 9 camiones va junto a los precios');
ok(logTxt.includes('*Usuarios de oficina: dueño, despachador o administración. Los choferes no cuentan: son ilimitados en todos los planes.'), 'logística: la nota del asterisco de usuarios de oficina');
['Mini Truck / Pick-up', 'Camión 350', 'NPR / Canter', 'Camión 750 / 600', 'Torpedo / 12 Toneladas', 'Gandola (Chuto + Remolque)'].forEach(f => ok(logTxt.includes(f), `logística: el tipo de flota «${f}»`));
ok(!/NRP/.test(logTxt), 'logística: «NPR / Canter», no la errata «NRP»');
const logFns = [...logMain.matchAll(/<li class="log-fn" data-plan="([BIA])"/g)].map(m => m[1]);
ok(logFns.length === 42 && logFns.filter(p => p === 'B').length === 20 && logFns.filter(p => p === 'I').length === 13 && logFns.filter(p => p === 'A').length === 9, `logística: 42 funciones con su plan (20 B, 13 I, 9 A); hay ${logFns.length}`);
ok(/B: 1 · I: 3 · A: sin límite/.test(logTxt) && /I y A: la hace F&V · B: plantilla/.test(logTxt) && /Cada plan incluye lo del anterior\./.test(logTxt), 'logística: leyenda de planes y chips de usuarios y de carga inicial');
ok(/Sujeto a la aprobación de Meta \(WhatsApp\)/.test(logTxt) && /Según tu proveedor de GPS/.test(logTxt) && /En desarrollo/.test(logTxt) && /Después del lanzamiento/.test(logTxt), 'logística: las notas «En desarrollo», «Después del lanzamiento», Meta y GPS');
const logEfectos = ['hero', 'antes', 'tablero', 'viaje', 'ganancia', 'ruta', 'panel', 'planes', 'calc'];
logEfectos.forEach(k => {
  const ruta = path.join(RAIZ, `assets/logistica-${k}.js`);
  const js = fs.existsSync(ruta) ? fs.readFileSync(ruta, 'utf8') : '';
  if (k === 'antes' && require('../scripts/mejoras').leerInterruptores().M27) return; // comparador apagado por M27
  ok(js && logHtml.includes(`<!-- log:${k}:inicio -->`) && logHtml.indexOf(`src="/assets/logistica-${k}.js"`) > logHtml.indexOf('src="/assets/logistica.js"') && /\b(?:LOG|L)\.reducir\b|prefers-reduced-motion/.test(js), `logística: el efecto «${k}» tiene su punto de montaje, su JS cargado tras el núcleo y respeta reduced-motion`);
  ok(cssTw.includes(`/* ===== logistica:${k} ===== */`) && cssTw.includes(`/* ===== /logistica:${k} ===== */`), `logística: el CSS del efecto «${k}» va en su bloque`);
});
ok(logHtml.indexOf('src="/assets/bcv.js"') > -1 && logHtml.indexOf('src="/assets/bcv.js"') < logHtml.indexOf('src="/assets/logistica.js"') && /window\.LOG\s*=/.test(logJs), 'logística: bcv.js se carga antes del núcleo y el núcleo expone window.LOG');
ok((logTxt.match(/Ejemplo ilustrativo/g) || []).length >= 7, 'logística: las maquetas con datos de ejemplo dicen «Ejemplo ilustrativo»');
ok(/data-paralaje/.test(logMain) && /kit-mesh/.test(logMain) && /kit-vidrio/.test(logMain) && /KIT\.reducir/.test(logJs), 'logística: malla de degradados, vidrio y paralaje (sin paralaje con reduced-motion)');
ok(!/<section id="viaje"[^>]*class="[^"]*\bkit-sec(?![\w-])/.test(logMain), 'logística: #viaje no usa .kit-sec (su overflow hidden rompe el sticky)');
ok(/wa\.me\/584244125386\?text=Hola%20F%26V%2C%20quiero%20saber%20de%20Delta%20Log%C3%ADstica/.test(logMain) && ['B%C3%A1sico', 'Intermedio', 'Avanzado'].every(p => logMain.includes('me%20interesa%20Log%C3%ADstica%2C%20plan%20' + p)) && /href="\/triangular\/delta"/.test(logMain), 'logística: WhatsApp general y por plan, y enlace a todas las apps de Delta');
ok(!fs.existsSync(path.join(RAIZ, 'triangular/flet-app.html')) && vercelRed.some(r => r.source === '/triangular/flet-app' && r.destination === '/triangular/delta/logistica' && r.permanent), 'logística: /triangular/flet-app redirige (301) a /triangular/delta/logistica');
ok(/node tests\/logistica\.test\.js/.test(JSON.parse(fs.readFileSync(path.join(RAIZ, 'package.json'), 'utf8')).scripts.test), 'logística: la prueba de la calculadora corre en npm test');
ok(fs.readdirSync(path.join(RAIZ, 'triangular/delta')).every(f => !/^_prueba/.test(f)), 'logística: no quedan páginas de prueba _prueba-*.html');

// /triangular/paginas-web (rediseño del 23 nov 2026, línea Triangular): texto exacto del dueño, precios exactos (sin ,99),
// las 90 funciones con su nivel, los 7 pasos, las 8 preguntas (también en el FAQPage) y los efectos con su JS después del núcleo
const webHtml = unix(fs.readFileSync(path.join(RAIZ, 'triangular/paginas-web.html'), 'utf8'));
const webMain = webHtml.slice(webHtml.indexOf('<main'), webHtml.indexOf('</main>'));
const webTxt = texto(webMain);
const webSec = id => { const i = webMain.search(new RegExp('<section id="' + id + '"')); return i < 0 ? '' : texto(webMain.slice(i, webMain.indexOf('</section>', i))); };
const webJs = fs.readFileSync(path.join(RAIZ, 'assets/paginas-web.js'), 'utf8');
ok(/<main id="main-content" class="kit linea-tri web" data-kit data-kit-malla-fija data-web>/.test(webHtml), 'páginas web: <main> de la línea Triangular con data-web');
ok(/<h1[^>]*>Tu página web, <span class="kit-grad">lista para vender\.<\/span><\/h1>/.test(webMain) && webTxt.includes('Tu página web, lista para vender.'), 'páginas web: título «Tu página web, lista para vender.»');
ok(webTxt.includes('Diseño a la medida, precios en dólares y bolívares, pedidos por WhatsApp y todo lo que tu negocio necesita para que te encuentren en Google. Pagas al mes, o pagas una vez y es tuya para siempre.'), 'páginas web: subtítulo exacto');
ok(/href="#planes"[^>]*>Ver planes</.test(webMain) && />Escríbenos por WhatsApp</.test(webMain), 'páginas web: botones «Ver planes» y «Escríbenos por WhatsApp»');
['inicio-web', 'formas', 'planes', 'propia', 'conviene', 'funciones', 'adicionales', 'proceso', 'preguntas', 'cierre'].forEach(id => ok(new RegExp('<section id="' + id + '"').test(webMain), `páginas web: sección #${id}`));
const precioEn = (txt, p) => new RegExp('(?<![\\d.,$])' + p.replace(/[$.]/g, '\\$&') + '(?![\\d.,])').test(txt);
[['formas', ['Un pago bajo cada mes', 'Un solo pago, en dos partes', 'F&V se encarga de todo: alojamiento, dominio, cambios y seguridad', 'Tu página, tu código y tu dominio son tuyos para siempre']],
 ['planes', ['$10', '$30', '$70', '$20', '$60', '$140', '$100', '$300', '$700', '12 meses por el precio de 10, sin instalación', '5 días hábiles', '10 días hábiles', '20 días hábiles', 'Hasta 4 horas']],
 ['propia', ['$100', '$300', '$700', '$50', '$150', '$350', '$5 al mes', '$15 al mes', '$35 al mes', 'Dominio .com', 'Base de datos (tienda, reservas o área de clientes)', 'Asistente de IA', 'Estos servicios se pagan con tarjeta internacional, a tu nombre.']],
 ['adicionales', ['$10', '$9', '$8', '$5', '$2,14', '$0,71', '$100, pago único', 'El descuento del pago anual no aplica a los adicionales.']]
].forEach(([id, claves]) => { const t = webSec(id); claves.forEach(c => ok(/^\$[\d.,]+$/.test(c) ? precioEn(t, c) : t.includes(c), `páginas web: #${id} muestra «${c}»`)); });
ok(webSec('planes').includes('Pasa a ser dueño cuando quieras: si estás en un plan mensual y quieres quedarte con tu página, la compras por $100 (Básico), $300 (Intermedio) o $700 (Avanzado).'), 'páginas web: «Pasa a ser dueño cuando quieras» exacto');
ok(webSec('conviene').includes('La Básica y la Intermedia salen más baratas que el plan mensual desde el mes 10. Si le sumas el mantenimiento, desde el mes 19.') && /Cálculo aproximado/.test(webSec('conviene')), 'páginas web: ¿Qué me conviene? con el texto del dueño y «Cálculo aproximado»');
ok(!/\d,99/.test(webTxt) && !/\$(14,99|29,99|59,99|99,99)/.test(webHtml) && !/Presencia/.test(webHtml), 'páginas web: sin precios en ,99 ni la oferta vieja «Presencia» (tampoco en el JSON-LD)');
const webFns = [...webMain.matchAll(/<li class="web-fn[^"]*" data-nivel="(todos|intermedio|avanzado)" data-fn="(\d+)"/g)];
const porNivel = k => webFns.filter(m => m[1] === k).length;
ok(webFns.length === 90 && porNivel('todos') === 58 && porNivel('intermedio') === 19 && porNivel('avanzado') === 13, `páginas web: 90 funciones con su nivel (58 todos, 19 intermedio, 13 avanzado); hay ${webFns.length} (${porNivel('todos')}/${porNivel('intermedio')}/${porNivel('avanzado')})`);
ok(webFns.map(m => +m[2]).join() === Array.from({ length: 90 }, (_, i) => i + 1).join(), 'páginas web: las funciones van numeradas del 1 al 90, en orden');
ok((webMain.match(/class="web-chip" data-chip="/g) || []).length >= 93, 'páginas web: cada función lleva su chip de nivel (más los 3 de la leyenda)');
['Dirección, alojamiento y seguridad', 'Diseño', 'Contenido', 'Contacto y ventas', 'Google y visibilidad', 'Medición', 'Correo y presencia', 'Entrega y autonomía', 'Después de publicar'].forEach(c => ok(webSec('funciones').includes(c), `páginas web: categoría «${c}»`));
ok(webTxt.includes('Próximamente: pago con tarjeta en línea, cuando haya una pasarela que funcione en Venezuela.'), 'páginas web: «Próximamente: pago con tarjeta en línea…» del dueño');
const webPasos = [...webMain.matchAll(/<li class="web-paso[^"]*" data-web-paso="(\d)"/g)].map(m => m[1]).join('');
ok(webPasos === '1234567' && ['Conversamos', 'Pagas para empezar:', 'Nos envías tus textos y fotos.', 'Te mostramos la maqueta', 'Construimos tu página', 'Publicamos', 'Te acompañamos:'].every(p => webSec('proceso').includes(p)), 'páginas web: los 7 pasos, en orden');
ok(webSec('proceso').includes('Cómo pagas: En dólares, a la tasa BCV del día. Te damos las formas de pago por WhatsApp.'), 'páginas web: formas de pago exactas');
const WEB_FAQ = [
  ['¿El dominio es mío?', 'Sí, siempre se registra a nombre de tu negocio.'],
  ['¿Hay contrato o permanencia?', 'No. En el plan mensual puedes cancelar cuando quieras.'],
  ['¿Qué pasa si cancelo el plan mensual?', 'Tu dominio sigue siendo tuyo y la página deja de estar publicada. Si quieres quedarte con ella, la compras por el precio de Página Propia de tu nivel.'],
  ['¿Cuánto tardan?', '5, 10 o 20 días hábiles según el plan, contados desde que nos envías tu contenido.'],
  ['¿Puedo cambiar cosas después?', 'Sí. Cada plan incluye cambios al mes, y en el Avanzado tienes un panel para hacerlos tú mismo.'],
  ['¿Me garantizan el primer lugar en Google?', 'Nadie puede garantizarlo. Lo que sí hacemos es dejar tu página preparada para Google, rápida y con SEO local, y medimos cómo te encuentran.'],
  ['¿Qué es Página Propia?', 'Pagas una vez, en dos partes, y tu página, tu código y tu dominio quedan a tu nombre para siempre.'],
  ['¿Tengo que pagar algo más en Página Propia?', 'Solo tu dominio desde el segundo año (unos $1 al mes). En la Avanzada, también la base de datos y la IA si las usas.']
];
const webFaqLd = (() => { for (const m of webHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { const j = JSON.parse(m[1]); if (j['@type'] === 'FAQPage') return j.mainEntity; } catch (e) { /* JSON inválido: falla abajo */ } } return []; })();
ok((webMain.match(/<details class="web-faq\b/g) || []).length === 8 && webFaqLd.length === 8, 'páginas web: 8 preguntas (details.web-faq) y 8 en el FAQPage');
WEB_FAQ.forEach(([q, a], i) => ok(webSec('preguntas').includes(q + ' ' + a) && webFaqLd[i] && webFaqLd[i].name === q && webFaqLd[i].acceptedAnswer.text === a, `páginas web: pregunta ${i + 1} exacta en la página y en el FAQPage («${q}»)`));
ok(webSec('cierre').includes('Tu negocio merece una página que trabaje por ti.') && /Quiero mi página/.test(webSec('cierre')), 'páginas web: cierre «Tu negocio merece una página que trabaje por ti.» con «Quiero mi página»');
const webWa = [...webHtml.matchAll(/https:\/\/wa\.me\/(\d+)\?text=([^"'\s]+)/g)].map(m => [m[1], decodeURIComponent(m[2])]);
ok(webWa.length >= 8 && webWa.every(([num, t]) => num === '584244125386' && /^Hola F&V/.test(t) && !/\$|\d+,\d\d|USD|Bs/.test(t)), 'páginas web: los WhatsApp van al 584244125386, empiezan con «Hola F&V» y no llevan precios');
ok(webWa.some(([, t]) => t === 'Hola F&V, quiero mi página web') && webWa.some(([, t]) => t === 'Hola F&V, me interesa el plan Básico mensual de página web') && webWa.some(([, t]) => t === 'Hola F&V, me interesa la Página Propia Intermedia'), 'páginas web: mensajes de WhatsApp del encargo (general, por plan y por Página Propia)');
const webEfectos = ['hero', 'formas', 'funciones', 'conviene', 'proceso'];
const posScript = s => webHtml.indexOf(`src="/assets/${s}.js"`);
webEfectos.forEach(k => {
  const ruta = path.join(RAIZ, `assets/paginas-web-${k}.js`);
  const js = fs.existsSync(ruta) ? fs.readFileSync(ruta, 'utf8') : '';
  ok(js.length > 500 && webHtml.includes(`<!-- web:${k}:inicio -->`) && webHtml.includes(`<!-- web:${k}:fin -->`) && posScript(`paginas-web-${k}`) > posScript('paginas-web') && /\bWEB\.reducir\b|\bW\.reducir\b|prefers-reduced-motion/.test(js), `páginas web: el efecto «${k}» tiene su punto de montaje, su JS (no un stub) cargado tras el núcleo y respeta reduced-motion`);
  ok(cssTw.includes(`/* ===== paginas-web:${k} ===== */`) && cssTw.includes(`/* ===== /paginas-web:${k} ===== */`), `páginas web: el CSS del efecto «${k}» va en su bloque`);
});
ok(posScript('bcv') > -1 && posScript('bcv') < posScript('paginas-web') && /window\.WEB\s*=/.test(webJs), 'páginas web: bcv.js se carga antes del núcleo y el núcleo expone window.WEB');
ok(webEfectos.every(k => new RegExp(`<script defer src="/assets/paginas-web-${k}\\.js"></script>`).test(webHtml)), 'páginas web: los 5 efectos se cargan con defer');
ok(/class="kit-mesh/.test(webMain) && /kit-vidrio/.test(webMain) && /data-paralaje="/.test(webMain) && /prefers-reduced-motion/.test(cssTw.slice(cssTw.indexOf('/* ===== paginas-web:base ===== */'))) && /KIT\.reducir/.test(webJs), 'páginas web: malla (kit-mesh), vidrio (kit-vidrio), paralaje y prefers-reduced-motion en CSS y JS');
ok((webTxt.match(/Ejemplo ilustrativo/g) || []).length >= 1, 'páginas web: la maqueta del hero dice «Ejemplo ilustrativo»');
ok(/node tests\/paginas-web\.test\.js/.test(JSON.parse(fs.readFileSync(path.join(RAIZ, 'package.json'), 'utf8')).scripts.test), 'páginas web: la prueba de la calculadora corre en npm test');
ok(fs.readdirSync(path.join(RAIZ, 'triangular')).every(f => !/^_prueba/.test(f)), 'páginas web: no quedan páginas de prueba _prueba-*.html');

// ------------------------------------------------------------ rediseño del inicio (24 nov 2026): integración de los 9 efectos
// Cada efecto vive en assets/inicio-<clave>.js (defer, tras el núcleo window.INI), monta su HTML entre <!-- ini:<clave>:inicio/fin --> y
// su CSS en /* ===== inicio:<clave> ===== */. Estas pruebas cuidan el orden de carga, la marca (degradados con blanco en medio),
// la regla de cero precios (también en lo que escribe el JS), reduced-motion y que no queden páginas de prueba.
const sinComentariosJs = s => s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:\'"])\/\/[^\n]*/g, '$1');
const bloqueCss = k => { const a = cssTw.indexOf('/* ===== inicio:' + k + ' ===== */'), b = cssTw.indexOf('/* ===== /inicio:' + k + ' ===== */'); return a > -1 && b > a ? cssTw.slice(a, b) : ''; };
// 22 dic 2026 (encargo de Ricardo, limpieza): sin puntos de montaje; la guía es un <nav> normal en el HTML
const guiaHtml = (html.match(/<nav class="ini-guia"[\s\S]*?<\/nav>/) || [''])[0];
// 22 dic 2026 (encargo de Ricardo, limpieza): el orden de carga y que los efectos no escriban precios se revisa ahora sobre los dos archivos que quedan (prueba de arriba)
ok(!/USD|Bs\.|\$\s?\d|(?<![A-Za-z])desde\s+\$|Express|10x/.test(sinComentariosJs(efJsTxt)), 'rediseño: inicio-efectos.js no escribe precios ni textos prohibidos');
efectosIni.forEach(k => ok(bloqueCss(k).length > 800 && /prefers-reduced-motion/.test(bloqueCss(k)), `rediseño: el CSS de «${k}» está en su bloque y tiene su regla de prefers-reduced-motion`));
const VIDRIO_RE = /\bini-vidrio\b|\bini-pasos-lista\b|\bini-faq-lista\b|class="ini-ps"/;
// 6 dic 2026, pedido de Ricardo: la portada ya no lleva vidrio (las tarjetas del hero se quitaron y la franja de marcas volvió a la de main); malla y paralaje sí
// 22 dic 2026 (encargo de Ricardo, limpieza): la malla de #manifiesto es la del kit (liviana)
secciones.filter(s => !KIT_SECS.includes(s.id)).forEach(s => ok(/<div class="kit-mesh[^"]*" aria-hidden="true">/.test(s.html) && /data-paralaje="-?[\d.]+"/.test(s.html) && (s.id === 'inicio' || VIDRIO_RE.test(s.html)), `rediseño: #${s.id} tiene malla y paralaje${s.id === 'inicio' ? '' : ' y vidrio'}`));
const efCss = efectosIni.map(bloqueCss).join('\n') + bloqueCss('base');
const dosParadas = /(?:linear|radial|conic)-gradient\([^;{}]*?(?:#00FFFF|#0ff\b|rgba?\(0,\s*255,\s*255[^)]*\))\s*(?:\d+%\s*)?,\s*(?:#FF8C00|rgba?\(255,\s*140,\s*0[^)]*\))/i;
ok(!dosParadas.test(efCss) && !dosParadas.test(efJsTxt), 'rediseño: ningún degradado cian→naranja directo en el CSS ni en el JS de los efectos (blanco en medio)');
const svgGrads = [...main.matchAll(/<(linear|radial)Gradient\b[^>]*>([\s\S]*?)<\/\1Gradient>/g)].map(m => [...m[2].matchAll(/stop-color="([^"]+)"/g)].map(x => x[1].toUpperCase()));
// 22 dic 2026 (encargo de Ricardo) (3): la gráfica SVG de la brecha pasó a barras del kit (3 degradados SVG menos): de 4 a 1
ok(svgGrads.length >= 1 && svgGrads.every(c => !c.some((x, i) => x === '#00FFFF' && c[i + 1] === '#FF8C00')), 'rediseño: los degradados SVG del inicio no pasan de cian a naranja sin blanco');
// 22 dic 2026 (encargo de Ricardo): el comparador es el del kit (kit-antes: <input type="range"> para teclado y lectores, marco oculto sin JS)
ok(/Ejemplo ilustrativo con datos ficticios\./.test(texto(caos)) && /<input type="range" class="kit-antes-rango"[^>]*aria-label="Comparar antes y después"/.test(caos) && /data-kit-antes data-antes="antes" data-despues="después" hidden>/.test(caos) && /ArrowLeft/.test(fs.readFileSync(path.join(RAIZ, 'assets/kit-antes.js'), 'utf8')) && posIni('kit-antes') > -1 && posIni('kit-antes') < posIni('inicio'), 'rediseño: comparador antes/después accesible por teclado, oculto sin JS y con el rótulo de datos ficticios');
// 22 dic 2026 (encargo de Ricardo): la calculadora usa .kit-calc (cifra que cuenta y dos barras, sin la gráfica SVG ni el campo de días); el HTML no trae montos;
// los montos no van a la URL ni a la analítica (campos sin name, sin action, data-clarity-mask, eventos solo con { perdio }) y el aviso del WhatsApp va junto al botón
{
  const br = sec('brecha'), brJs = fs.readFileSync(path.join(RAIZ, 'assets/brecha.js'), 'utf8');
  ok(/data-sin-precios-excepcion="brecha"/.test(br) && /class="kit-calc\b[^"]*" data-brecha data-clarity-mask="true"/.test(br) && br.includes('data-brecha-graf') && /class="kit-barras\b/.test(br) && /class="kit-calc-n"/.test(br) && !/\$|Bs\.|%/.test(texto(br)), 'brecha: calculadora del kit (cifra grande y barras), con máscara de Clarity y sin montos en el HTML');
  ok(!/<input\b[^>]*\bname=/.test(br) && !/<form\b[^>]*\baction=/.test(br) && /evento\('inicio_brecha_calculo', \{ perdio: [^}]*\}\)/.test(brJs) && /evento\('inicio_brecha_whatsapp', \{ perdio: [^}]*\}\)/.test(brJs) && !/history\.|location\.(hash|search|href)\s*=/.test(brJs), 'brecha: los montos no van a la URL ni a la analítica (campos sin name, formulario sin action, eventos solo con perdio)');
  ok(/data-brecha-wa-a[^>]*data-product="calculadora-brecha"[^>]*aria-describedby="brecha-wa-aviso"/.test(br) && texto(br).includes('El mensaje lleva su resultado.') && /KIT\.contar/.test(brJs), 'brecha: el botón de WhatsApp avisa que el mensaje lleva el resultado y la cifra cuenta (KIT.contar)');
  ok(!/inicio-brecha\.js|inicio-faqcierre\.js/.test(html), 'brecha y cierre: ya no se cargan inicio-brecha.js ni inicio-faqcierre.js');
}
ok(/href="#delta-app"[^>]*>[\s\S]*?<polygon points="12,3\.5 21,19\.5 3,19\.5"/.test(guiaHtml) && (guiaHtml.match(/data-guia="/g) || []).length === secciones.length - 1 && !/data-guia="esencial"/.test(guiaHtml), 'rediseño: la guía tiene un paso por sección (salvo «Lo esencial», 22 dic 2026) y la franja Delta va con el triángulo ▲');
ok(/href="\/triangular\/delta"/.test(delta) && !/href="\/delta-app"/.test(main), 'rediseño: Delta lleva a /triangular/delta y el inicio ya no enlaza a /delta-app');
// 6 dic 2026 (ronda 2), pedido de Ricardo: «PowerShell» vuelve, pero solo en la consola del manifiesto (barra y aria-label de la figura); el azul de fondo de Windows sigue fuera.
// Se revisa el HTML crudo (atributos, meta, JSON-LD, scripts y comentarios) y sin distinguir mayúsculas, con la misma fuerza que la prueba anterior.
ok(ps.length > 0 && !/PowerShell/i.test(html.replace(ps, ' ')) && !/#012456/i.test(html), 'rediseño: «PowerShell» solo aparece en la consola del manifiesto y sin el azul de fondo de Windows');
ok((html.match(/<p class="ps-l ps-ok"><span class="ps-v">✔<\/span> /g) || []).length === 3, 'rediseño: las 3 líneas ✔ de la consola llevan la marca en cian (.ps-v)');
// 24 nov 2026 (revisión): la guía pasa de >= 1024 px a >= 1360 px (entre 1024 y 1360 pisaba el borde de las tarjetas) y solo se muestra con JS.
ok(/\.ini-guia\.is-oculta \{[^}]*visibility: hidden/.test(cssTw) && /min-width: 1360px\) and \(min-height: 640px\) \{\s*html\.ini-fx \.ini-guia \{\s*display: block/.test(bloqueCss('guia')) && efJs.guia.includes("matchMedia('(min-width: 1360px) and (min-height: 640px)')"), 'rediseño: la guía solo se muestra con JS en escritorio ancho (>= 1360 px) y se esconde (portada y pie)');
ok(!/getBoundingClientRect|offsetHeight|scrollHeight/.test(efJs.guia.slice(efJs.guia.indexOf('function actualizar'), efJs.guia.indexOf('function marcar'))), 'rediseño: la guía no mide el diseño en cada cuadro de scroll (usa las medidas en caché)');
// 24 nov 2026 (revisión adversarial): arreglos de diseño, accesibilidad y rendimiento
ok(/@media \(min-width: 1024px\) \{ \.ini-portada \.ini-h1, \.ini-portada \.ini-sub(?:, \.ini-portada \.ini-desc)? \{ max-width: min\(760px, 58%\); \} \}/.test(cssTw) && /@media \(min-width: 1024px\) and \(max-width: 1279px\) \{ \.ini-portada \.ini-hexgiro \{ left: 84%; width: 560px/.test(cssTw), 'revisión: en escritorio el texto del hero no pasa del borde izquierdo del aro (58 %; entre 1024 y 1279 px el aro va al 84 % y mide 560 px)');
ok(/\.ini-lin-fx \.ini-lado-svg:focus-visible \.vis, [^{]*\{ opacity: 1 !important; \}/.test(cssTw) && /addEventListener\('focusin'/.test(efJs.lineas), 'revisión: el lado de #lineas con foco de teclado siempre se ve y la entrada empieza al recibir el foco');
ok(/@media \(max-width: 1023px\), \(pointer: coarse\) \{\s*\.ini-vidrio, [^{]*\{ -webkit-backdrop-filter: none; backdrop-filter: none; \}/.test(cssTw) && !/\.ini-mancha \{[^}]*will-change/.test(cssTw) && !/\.ini-lin-m \{[^}]*will-change/.test(cssTw), 'revisión: sin backdrop-filter en celular y táctil, y sin will-change permanente en las manchas de la malla');
ok(/tVacia = setTimeout\(vaciar, 350\)/.test(js) && /function vaciar\(\)/.test(js) && /function libre\(id\)/.test(js) && /puede\(\) && libre\(id\)/.test(js), 'revisión: el aviso de Luci no se ve vacío al irse y no sale encima de figuras, enlaces, botones ni campos');
ok(/<span class="ini-ps-rotulo">Ejemplo ilustrativo<\/span>/.test(manifiesto), 'revisión: la consola del manifiesto lleva el rótulo visible «Ejemplo ilustrativo»');
ok(!/logo-mark-hex\.png/.test(main) && !/logo-mark-hex\.png/.test(js), // 23 dic 2026: la figura del resultado del diagnóstico (figura() en inicio.js) usa la versión WebP
   'revisión: el inicio usa la luciérnaga en WebP y el sello del cierre un aro pequeño (256 px)');
// 6 dic 2026, pedido de Ricardo: la estela del cursor se quitó (antes esta prueba cuidaba que se detuviera al alcanzar al mouse)
// 22 dic 2026 (encargo de Ricardo, limpieza): se quitaron los lienzos viejos (partículas del hero y constelación propia).
// 23 dic 2026 (pedido de Ricardo): vuelve la constelación de fondo de la portada, con el efecto del kit. Antes esta prueba prohibía todo <canvas>; ahora
// permite solo ese, y sigue prohibiendo los lienzos viejos y los bucles escritos en el HTML.
{
  const lienzos = main.match(/<canvas\b[^>]*>/g) || [], portadaCv = sec('inicio');
  const deHex = (fs.readFileSync(path.join(RAIZ, 'hexagonal.html'), 'utf8').match(/<canvas\b[^>]*>/) || [''])[0];
  ok(lienzos.length === 1 && /data-kit-constelacion data-kit-colores="0,255,255\|255,140,0" aria-hidden="true"/.test(lienzos[0]) && portadaCv.includes(lienzos[0]) && !/requestAnimationFrame/.test(html), 'constelación: una sola, dentro de #inicio, decorativa y sin bucles en el HTML');
  ok(lienzos[0] === deHex && ['index.html', 'hexagonal.html'].every(f => (fs.readFileSync(path.join(RAIZ, f), 'utf8').match(/<script defer src="\/assets\/kit-constelacion\.js"><\/script>/g) || []).length === 1), 'constelación: el mismo lienzo y el mismo archivo que /hexagonal');
  ok(html.indexOf('/assets/kit.js"') < html.indexOf('/assets/kit-constelacion.js"') && portadaCv.indexOf('class="kit-mesh') < portadaCv.indexOf('<canvas') && portadaCv.indexOf('<canvas') < portadaCv.indexOf('class="ini-hero"'), 'constelación: carga después de kit.js y va detrás del hexágono, el texto y los logos');
  ok(/\.kit-constelacion \{ position: absolute; inset: 0; z-index: 0;[^}]*pointer-events: none;/.test(cssTw) && !/\.ini-[^{}]*\.kit-constelacion/.test(cssTw), 'constelación: no recibe clics y el inicio no cambia su opacidad ni su tamaño');
}
ok(fs.readdirSync(RAIZ).every(f => !/^_prueba-ini-.*\.html$/.test(f)), 'rediseño: no quedan páginas de prueba _prueba-ini-*.html en la raíz');
// 22 dic 2026 (encargo de Ricardo, limpieza): los tres efectos (antes un archivo de < 16 KB cada uno) viven en inicio-efectos.js: < 24 KB entre todos
ok(Buffer.byteLength(js) < 25 * 1024 && Buffer.byteLength(efJsTxt) < 24 * 1024 && efectosIni.every(k => Buffer.byteLength(efJs[k]) < 16 * 1024), 'rediseño: inicio.js < 25 KB, inicio-efectos.js < 24 KB y cada parte < 16 KB');

// ------------------------------------------------------------ ajustes del 6 dic 2026 (8 pedidos de Ricardo sobre la vista previa del rediseño)
const archivosIni = fs.readdirSync(path.join(RAIZ, 'assets')).filter(f => /^inicio(-[a-z]+)?\.js$/.test(f));
const jsIni = Object.fromEntries(archivosIni.map(f => [f, fs.readFileSync(path.join(RAIZ, 'assets', f), 'utf8')]));
const htmlSinComentarios = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1');
// 1. sin rejilla de hexágonos; 4 texturas TEMPORALES para que elija (?fondo=a|b|c|d, sin parámetro = A), en pausa fuera de pantalla y quietas con reduced-motion
ok(!/ini-hexgrid/.test(htmlSinComentarios) && !/\.ini-hexgrid\s*\{/.test(cssTw) && !archivosIni.some(f => /hexgrid/.test(sinComentariosJs(jsIni[f]))), '6 dic: sin la rejilla de hexágonos (.ini-hexgrid) en el HTML, el CSS ni el JS del inicio');
// 22 dic 2026 (encargo de Ricardo, limpieza): las texturas eran TEMPORALES («quitar al elegir»); Ricardo no eligió ninguna y la malla vieja se fue con ellas.
// Antes estas pruebas exigían ?fondo=a|b|c|d, sus reglas en ::before/::after y su pausa; ahora (prueba de «limpieza», arriba) exigen que no estén.
// 2. separador hexagonal: solo arriba y abajo de Delta (la prueba de arriba cuida que esté solo en #delta-app y #faq)
ok(!/\.ini-manifiesto\.ini-sep/.test(cssTw) && /\.ini-sep::before \{[^}]*top: -\.5px/.test(cssTw) && /\.ini-sep::after \{[^}]*top: 0;[^}]*translate\(-50%, -50%\)/.test(cssTw), '6 dic: el separador se dibuja sobre el borde superior de la sección (#delta-app = arriba de Delta, #faq = abajo de Delta)');
// 24 dic 2026: la tarjeta de M28 no puede cortar por la mitad el hexágono ni la línea del separador (#delta-app, #faq)
ok(/\.kit-sec\.ini-sep:has\(\.m28\) \{ overflow-x: clip; overflow-y: visible; \}/.test(fs.readFileSync(require('path').join(__dirname, '..', 'src', 'mejoras', 'global', 'M28.css'), 'utf8')), 'separador: con la tarjeta de WhatsApp al lado, la sección solo recorta a los lados');
// 3 y 6. sin halo, sin barrido de luz y sin las 4 tarjetas de vidrio alrededor del hexágono (el efecto «hero» se quitó entero); las chispas quedan, solo CSS
ok(!/ini-hr[-"\s]/.test(htmlSinComentarios) && !/\.ini-hr[-\s{]/.test(cssTw) && !fs.existsSync(path.join(RAIZ, 'assets/inicio-hero.js')) && !/inicio-hero\.js/.test(html), '6 dic: sin halo, barrido de luz ni tarjetas de vidrio en la portada (ni .ini-hr-* ni assets/inicio-hero.js)');
// 21 dic 2026, pedido de Ricardo: también se quitan las 7 chispas que salían de la luciérnaga
ok(/<div class="ini-hexcapa" data-paralaje="[\d.]+"><img [^>]*class="ini-hexmarca"><\/div>/.test(portada) && !/ini-chispa/.test(html + cssTw) && !/Ejemplo ilustrativo|BCV|WhatsApp/.test(texto(portada.slice(0, portada.indexOf('hero-copy')))), '21 dic: la luciérnaga de la portada ya no suelta chispas y no quedan tarjetas');
// 4. nada sigue al mouse: sin mousemove/pointermove ni coordenadas del cursor, salvo el arrastre del comparador de #caos-tablero
// y (23 dic 2026, excepción pedida por Ricardo) la constelación de la portada, que vive en assets/kit-constelacion.js: aquí no entra ningún otro archivo.
ok(!/mousemove|pointermove|clientX|clientY|mouseAttract|mouse-spotlight|trail-cyan|trail-orange|firefly-trail/.test(htmlSinComentarios), '6 dic: el HTML del inicio no tiene spotlight, estela del cursor ni partículas atraídas por el mouse');
// 22 dic 2026 (encargo de Ricardo): el comparador ahora es assets/kit-antes.js (la excepción de inicio-caos.js queda mientras el archivo exista; no se carga)
archivosIni.filter(f => f !== 'inicio-caos.js').forEach(f => ok(!/mousemove|pointermove|clientX|clientY|\.translate\s*=|rotateX|rotateY/.test(sinComentariosJs(jsIni[f])), `6 dic: ${f} no mueve nada según la posición del cursor`));
{ const kitAntes = fs.readFileSync(path.join(RAIZ, 'assets/kit-antes.js'), 'utf8');
  ok(/marco\.addEventListener\('pointerdown'/.test(kitAntes) && /marco\.addEventListener\('pointermove', function \(e\) \{\s*if \(e\.pointerId !== idp\) return;/.test(kitAntes) && !/inicio-caos\.js/.test(html), '6 dic: el comparador de #caos-tablero se queda (22 dic: el de kit-antes): solo responde al arrastre que empezó sobre él (no sigue al cursor)'); }
ok(!/ini-mf-tilt|ini-fc-brillo|ini-linterna\s*\{/.test(cssTw) && !/puntero\(\)/.test(efJsTxt), '6 dic: sin giro hacia el puntero en el manifiesto, sin brillo que sigue al puntero en el cierre y sin linterna');
// 5 y 7. la franja de marcas es EXACTAMENTE la de main (huella sha256 del bloque); sin efecto «marcas», sin botón de pausa ni pausa al pasar el mouse o con el teclado
const bloqueMarcas = (() => { const a = html.indexOf('<p class="ini-logos-titulo'); return a < 0 ? '' : html.slice(html.lastIndexOf('<div', a), html.indexOf('</section>', a)); })();
ok(require('crypto').createHash('sha256').update(bloqueMarcas).digest('hex') === 'be75c2c090fbabe88c4e6549ef122a059736350a88f8b734a2d0d27924736e9a', '6 dic: la franja «Marcas con las que hemos trabajado» es idéntica a la de main');
ok(!fs.existsSync(path.join(RAIZ, 'assets/inicio-marcas.js')) && !/inicio-marcas|ini-marcas/.test(html) && !/ini-marcas|inicio:marcas/.test(cssTw), '6 dic: sin el efecto «marcas» (ni su JS, ni su montaje, ni su CSS)');
ok(!/ini-marcas-pausa|Pausar el carrusel|Reanudar el carrusel/.test(html) && !/marquee[^{}]*:(hover|focus-within)[^{}]*\{[^}]*animation-play-state/.test(cssTw + html), '6 dic: el carrusel de marcas no tiene botón de pausa ni se pausa al pasar el mouse o con el teclado');
// 8. la luciérnaga de #lineas recorre el perímetro y se despide en el último vértice (no termina en el centro ni se inclina hacia el lado elegido)
ok(!/CENTRO|inclinar|ini-lin-luci-reposo|ini-lin-luci-quieta/.test(efJs.lineas) && /trazar\(n \+ 1\);[^\n]*\n\s*despedir\(\);/.test(efJs.lineas) && /ini-lin-luci-adios/.test(efJs.lineas) && /if \(g\.parentNode\) g\.parentNode\.removeChild\(g\);/.test(efJs.lineas),'6 dic: la luciérnaga de #lineas deja todos los lados dibujados y se despide en el último vértice (no va al centro ni se inclina)');
// 22 dic 2026 (encargo de Ricardo): sin destello, halo ni brillo alrededor de la luciérnaga (antes esta prueba EXIGÍA el destello de 850 ms); al terminar avisa con «ini:vuelo-fin»
ok(/if \(red\) return;[^\n]*\n\s*var luci = esHex \? luciernaga\(/.test(efJs.lineas) && !/destello|halo/i.test(efJs.lineas.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')) && !/ini-lin-luci-destello|ini-lin-luci-halo/.test(cssTw) && /ini:vuelo-fin/.test(efJs.lineas) && /\.ini-lin-luci \{ display: none; \}/.test(bloqueCss('lineas')), '22 dic: la luciérnaga se despide sin destello ni halo; con reduced-motion no aparece');

// ------------------------------------------------------------ ronda 2 del 6 dic 2026 (5 pedidos de Ricardo sobre la vista previa)
// 1. sin la luz del medio del hero: la mancha 3 (blanco/cian, centrada entre el texto y el hexágono) ya no está en la portada; las otras dos sí
{
  // 22 dic 2026 (encargo de Ricardo): la malla de la portada es la del kit (.kit-mesh liviana, dos manchas, sin mancha central)
  const mallaPortada = (portada.match(/<div class="kit-mesh[^"]*" aria-hidden="true">[\s\S]*?<\/div>/) || [''])[0];
  ok(/kit-mancha-1/.test(mallaPortada) && /kit-mancha-2/.test(mallaPortada) && !/mancha-3/.test(mallaPortada) && !/mancha-3/.test(main), 'ronda 2: el hero no tiene la mancha de luz del medio (22 dic 2026, limpieza: ninguna malla del inicio la lleva)');
}
// 2. Cómo trabajamos: íconos y nodos circulares; una luz azul (orbe) recorre el riel en lugar de la imagen de la luciérnaga.
// 22 dic 2026 (encargo de Ricardo): el riel con el orbe se reemplaza por kit-tiempo (pasos + un documento que cambia de pantalla en cada paso). Se cuida lo nuevo:
{
  ok(/<div class="kit-tiempo" data-kit-tiempo>/.test(como) && /class="kit-tiempo-aparato kit-tiempo-doc kit-vidrio"/.test(como) && (como.match(/<div class="kit-tiempo-pant" aria-hidden="true">/g) || []).length === 3 && (como.match(/<em>Ejemplo ilustrativo<\/em>/g) || []).length === 3 && /class="[^"]*\bkit-sec-libre\b/.test(como) && posIni('kit-tiempo') > -1 && posIni('kit-tiempo') < posIni('inicio') && !/ini-como-orbe|ini-como-via|inicio-como\.js/.test(html), '22 dic: cómo trabajamos con kit-tiempo: una pantalla de ejemplo por paso, sección sin overflow (sticky) y sin el riel viejo');
  ok(!/\$|USD|Bs\.|\d+\s*(días|semanas|meses)/.test(texto(como)), '22 dic: cómo trabajamos sin precios ni plazos inventados');
}
// 3. consola: barra de Windows PowerShell con su logo en SVG en línea y los botones de ventana (minimizar, maximizar, cerrar), todo decorativo
{
  const barra = (ps.match(/<div class="ini-ps-barra" aria-hidden="true">[\s\S]*?<\/div>/) || [''])[0];
  ok(/<span class="ini-ps-ico"><svg [^>]*viewBox="0 0 24 24"[\s\S]*?<\/svg><\/span>/.test(barra) && /stop-color="#5391FE"/i.test(barra) && /stroke="#fff"/.test(barra) && !/<img\b|url\((?!#)|https?:/.test(barra), 'ronda 2: el logo de PowerShell (paralelogramo azul con «>_» blanco) va dibujado en SVG en línea, sin imágenes externas');
  ok(/<span class="ini-ps-ctl"><svg class="ini-ps-min"[\s\S]*?<svg class="ini-ps-max"[\s\S]*?<svg class="ini-ps-cerrar"[\s\S]*?<\/span>/.test(barra) && !/<i><\/i>/.test(barra) && !/\.ini-ps-ctl i\b/.test(cssTw), 'ronda 2: los 3 puntos de color se cambiaron por minimizar, maximizar y cerrar, en ese orden');
  ok(barra.indexOf('ini-ps-ico') < barra.indexOf('ini-ps-tit') && barra.indexOf('ini-ps-rotulo') < barra.indexOf('ini-ps-ctl') && /<span class="ini-ps-rotulo">Ejemplo ilustrativo<\/span>/.test(barra) && !/\.ini-ps-ico \{[^}]*clip-path/.test(cssTw), 'ronda 2: logo y título a la izquierda, rótulo «Ejemplo ilustrativo» y botones de ventana a la derecha; sin el hexágono');
  ok(/<figure class="ini-ps" data-ps aria-label="[^"]*Windows PowerShell[^"]*ejemplo ilustrativo\)">/.test(ps), 'ronda 2: el aria-label de la consola habla de Windows PowerShell y de ejemplo ilustrativo');
}
// 4. manifiesto: sin el aro de dos hexágonos (contorno y punteado) alrededor de la luciérnaga 3D; 21 dic 2026: tampoco halo ni destellos
ok(!/ini-mf-aro|polygon|stroke-dasharray/.test(sinComentariosJs(efJs.manifiesto)) && !/\.ini-mf-aro\b|ini-mf-gira/.test(cssTw), 'ronda 2: la luciérnaga 3D del manifiesto ya no tiene los hexágonos de contorno ni punteado');
// 5. todos los h2 del inicio llevan .ini-h2 (para que el CSS los ponga en mayúsculas)
{
  const h2s = main.match(/<h2\b[^>]*>/g) || [];
  ok(h2s.length >= 8 && h2s.every(t => /class="[^"]*\bini-h2\b/.test(t)), `ronda 2: los ${h2s.length} h2 del inicio llevan .ini-h2 (mayúsculas por CSS)`);
}

// 21 dic 2026 (ronda 3), pedidos de Ricardo
ok(!/ini-mf-halo|ini-mf-chispa/.test(sinComentariosJs(efJs.manifiesto) + cssTw), 'ronda 3: la luciérnaga 3D del manifiesto sin halo que respira ni los 9 destellos');
ok(/\.ini-sep::after \{[^}]*url\(/.test(cssTw) && !/%3Ccircle/.test((cssTw.match(/\.ini-sep::after \{[^}]*\}/) || [''])[0]), 'ronda 3: el hexagonito de los separadores (Delta y FAQ) va sin el punto del centro');
{
  const cierre = (main.match(/<section id="cierre"[\s\S]*?<\/section>/) || [''])[0];
  ok(cierre && !/ini-fc-sello|ini-fc-aro|logo-hex|logo-mark/.test(cierre) && !/\.ini-fc-(sello|aro|luci|halo)\b/.test(cssTw), 'ronda 3: el cierre ya no tiene sello hexagonal (ni aro, ni luciérnaga, ni esfera oscura)');
  ok(!/%3Ccircle/.test((cssTw.match(/\.ini-faq \.kit-faq summary::before \{[^}]*\}/) || [''])[0] + (cssTw.match(/\.ini-faq \.kit-faq details\[open\] summary::before \{[^}]*\}/) || [''])[0]), 'ronda 3: el hexagonito de cada pregunta frecuente va sin el punto del centro (cerrada y abierta)');
  // 23 dic 2026 (pedido de Ricardo): vuelve el hexágono de cada pregunta, solo en el inicio
  const hexFaq = (cssTw.match(/\.ini-faq \.kit-faq summary::before \{[^}]*\}/) || [''])[0], hexFaqAb = (cssTw.match(/\.ini-faq \.kit-faq details\[open\] summary::before \{[^}]*\}/) || [''])[0];
  ok(/stop-color='rgb\(0,255,255\)'.*stop-color='white'.*stop-color='rgb\(255,140,0\)'/.test(hexFaq) && /fill='none' stroke='url\(%23g\)'/.test(hexFaq), 'FAQ: hexágono de contorno cian, blanco y naranja en cada pregunta');
  ok(/transform: rotate\(30deg\)/.test(hexFaqAb) && /fill='rgba\(255,140,0,\.12\)'/.test(hexFaqAb) && /drop-shadow\(0 0 6px rgba\(255, 140, 0, \.7\)\)/.test(hexFaqAb), 'FAQ: al abrir, el hexágono gira 30° y se enciende en naranja');
  ok(!/(^|[\n,}]\s*)\.kit-faq [^{]*summary::before/.test(cssTw), 'FAQ: el hexágono no llega a las preguntas de las otras páginas');
  ok(/\.ini-faq \.kit-faq summary > span \{ flex: 1 1 auto;/.test(cssTw) && /reduce\) \{ \.ini-faq \.kit-faq summary::before \{ transition: none; \} \}/.test(cssTw), 'FAQ: el signo + se queda a la derecha y con reduced-motion el hexágono cambia sin animar');
}
ok(!/ini-guia-luci|logo-mark/.test(sinComentariosJs(efJs.guia) + bloqueCss('guia')) && /ini-guia-luz/.test(efJs.guia), 'ronda 3: la guía lateral sin luciérnaga; queda la estela de luz del riel');

// ------------------------------------------------------------ 22 dic 2026 (encargo de Ricardo): portada, «Lo esencial» y «Elija su camino» con el kit
{
  const ese = sec('esencial');
  const cifras = [...ese.matchAll(/data-kit-cuenta="(\d+)"[^>]*>\d+<\/span><span class="kit-cifra-u" aria-hidden="true">([^<]+)<\/span>/g)].map(m => m[1] + ' ' + m[2]);
  ok(JSON.stringify(cifras) === JSON.stringify(['2 líneas', '6 lados', '30 minutos', '1 solo equipo']), `kit: «Lo esencial» con sus 4 cifras (${cifras.join(' · ')})`);
  ok(/<main id="main-content" class="kit" data-kit>/.test(html) && html.indexOf('/assets/kit.js') > 0 && html.indexOf('/assets/kit-escena.js') > 0 && html.indexOf('/assets/kit-escena.js') < html.indexOf('/assets/inicio.js'), 'kit: el inicio carga kit.js y kit-escena.js antes de inicio.js');
  ok(!/kit-palabra|kit-vuelo|id="hex-canvas"/.test(portada), 'kit: la portada sin palabra gigante, sin vuelo del kit y sin el lienzo de partículas');
  const opciones = [...lineas.matchAll(/<button type="button"[^>]*data-kit-sel="(\w+)"[^>]*>([^<]+)<\/button>/g)].map(m => m[1] + ':' + decodificar(m[2]));
  ok(texto(lineas).includes('¿Quién decide en su organización?') && JSON.stringify(opciones) === JSON.stringify(['gerencia:Una gerencia o junta directiva', 'negocio:Yo, es mi negocio', 'nose:No estoy seguro']), `kit: selector «¿Quién decide…?» con sus 3 opciones (${opciones.join(' | ')})`);
  ok(/KIT\.selector\(\{[^}]*evento: 'inicio_quien'/.test(js) && /#diagnostico/.test(js) && /data-elegida/.test(js), 'kit: el selector manda su evento, marca la línea elegida y «No estoy seguro» lleva al diagnóstico');
  // 22 dic 2026 (revisión): sin [data-kit-escena-grupo] (en el celular dejaba las maquetas vacías); el orden lo lleva assets/inicio.js
  ok(/data-ini-maq="hex" data-kit-escena/.test(lineas) && /data-ini-maq="tri" data-kit-escena/.test(lineas) && !/data-kit-escena-grupo/.test(lineas) && /anchoEsc/.test(js) && (lineas.match(/Ejemplo ilustrativo con datos ficticios\./g) || []).length === 2, 'kit: una maqueta por línea (escenas sueltas; inicio.js: en escritorio una sola se mueve a la vez y esperan en su estado final), con su rótulo de datos ficticios');
  ok(!/\$|USD|Bs\./.test(texto(lineas)), 'kit: los montos de las maquetas los escribe el JS (el HTML de #lineas no trae cifras de dinero)');
}
// 22 dic 2026 (encargo de Ricardo) (2): diagnóstico, «Del caos al tablero» y «Cómo trabajamos»
{
  ok(/marcarQuien\(k === 'hex' \? 'gerencia' : 'negocio'\)/.test(js) && /KIT\.poner\(id\)/.test(js) && /if \(desdeQuiz\) return;/.test(js), 'kit: el resultado del diagnóstico marca la opción del selector (KIT.poner) sin llevar al visitante a #lineas');
  ok(/relleno\.style\.transform = 'scaleX\('/.test(js) && !/relleno\.style\.width/.test(js) && /\.ini-quiz \.ini-prog > i \{[^}]*transform: scaleX\(0\)/.test(cssTw), 'kit: la barra del diagnóstico avanza con transform (no con width)');
  const ejs = [...(caos + como).matchAll(/data-ej="(\w+)"/g)].map(m => m[1]);
  const opcion = n => { const m = js.match(new RegExp('var ' + n + ' = \\{([\\s\\S]*?)\\};')); return m ? m[1] : ''; };
  ok(ejs.length >= 12 && ['EJ_GERENCIA', 'EJ_NEGOCIO'].every(n => ejs.every(k => new RegExp('\\b' + k + ':').test(opcion(n)))) && /gerencia: \{ linea: 'hex', ej: EJ_GERENCIA/.test(js) && /negocio: \{ linea: 'tri', ej: EJ_NEGOCIO/.test(js), `kit: los ejemplos de «Del caos al tablero» y «Cómo trabajamos» cambian según la elección (${ejs.length} campos)`);
  const ejTxt = opcion('EJ_GERENCIA') + opcion('EJ_NEGOCIO');
  ok(ejTxt && !/\$|USD|Bs\.|Pago Móvil|Zelle|USDT|transferencia/i.test(ejTxt) && !pal('tú|tu|tus|te|ti|contigo').test(ejTxt.replace(/'[A-Z][a-z]+_[^']*'/g, '')), 'kit: los ejemplos por elección no traen montos ni métodos de pago y van en «usted»');
  ok(!/localStorage|sessionStorage|document\.cookie/.test(js), 'kit: la elección (del selector o del diagnóstico) no se guarda en el navegador');
}

// 22 dic 2026 (encargo de Ricardo) (7): pruebas de cierre del rediseño (selector, sin precios, FAQ, cierre, Delta, anclas, limpieza)
{
  const kitJs = fs.readFileSync(path.join(RAIZ, 'assets/kit.js'), 'utf8');
  const brJs = fs.readFileSync(path.join(RAIZ, 'assets/brecha.js'), 'utf8');
  // un solo h1 exacto y la canónica (SEO del encargo)
  ok((html.match(/<h1\b/g) || []).length === 1 && h1 === 'Estrategia con inteligencia artificial para empresas' && (html.match(/<link rel="canonical"/g) || []).length === 1, '(7) un solo h1, el del encargo, y una sola canónica');
  // FAQ visible con los textos exactos del encargo (el FAQPage ya se compara con lo visible más arriba)
  ok(preguntas[0] && preguntas[0][1] === 'Depende de la línea. En la Línea Triangular los precios están publicados en la página de cada producto. En la Línea Hexagonal el precio depende del alcance y se lo damos después del diagnóstico gratis de 30 minutos.' && preguntas[1] && preguntas[1][1] === 'En dólares, a la tasa BCV del día. Le damos las formas de pago por WhatsApp.', '(7) FAQ visible: «¿Cuánto cuesta?» y «¿En qué moneda se paga?» con el texto exacto del encargo');
  // sin precios de F&V fuera de #brecha: tampoco en el texto que escribe inicio.js fuera de las maquetas (los montos de ejemplo usan KIT.num, dentro de maquetas rotuladas)
  const jsSinCom = sinComentariosJs0(js);
  ok(!/['"][^'"\n]*(\$\s?\d|USD|Bs\.|\bdesde\b)[^'"\n]*['"]/i.test(jsSinCom) && !/Desde \$10 al mes|pago único/.test(main), '(7) sin precios de F&V fuera de #brecha: ni en el HTML ni escritos a mano en inicio.js (los montos de las maquetas salen de KIT.num, rotulados «Ejemplo ilustrativo»)');
  // /triangular conserva el precio de «Páginas web» (el inicio lo quita con precio="no" sin duplicar la figura)
  const tri = unix(fs.readFileSync(path.join(RAIZ, 'triangular.html'), 'utf8'));
  ok((tri.match(/Desde \$10 al mes, o pago único\./g) || []).length === 1 && /<!-- figura:inicio forma="tri" trato="tu" eventos="triangular"/.test(tri) && !/<!-- figura:inicio[^>]*precio="no"/.test(tri), '(7) /triangular conserva «Desde $10 al mes, o pago único.» (su marcador no lleva precio="no")');
  // selector: evento con { opcion } y nada más; los eventos del inicio solo mandan claves sin datos personales; nada se guarda
  ok(/if \(cambio && usuario && cfgSel\.evento\) evento\(cfgSel\.evento, \{ opcion: id \}\);/.test(kitJs), '(7) selector: KIT manda inicio_quien solo con { opcion } y solo si lo eligió el visitante');
  const claves = [...(js + brJs).matchAll(/evento\('[a-z_]+'[^)]*?, \{ ([^}]*) \}\)/g)].map(m => m[1].split(',').map(x => x.split(':')[0].trim())).flat();
  ok(claves.length >= 4 && claves.every(k => ['linea', 'seccion', 'opcion', 'perdio'].includes(k)), `(7) eventos del inicio sin datos personales ni montos (claves: ${[...new Set(claves)].join(', ')})`);
  ok(![js, efJsTxt, brJs].some(t => /localStorage|sessionStorage|document\.cookie/.test(sinComentariosJs0(t))), '(7) inicio.js, inicio-efectos.js y brecha.js no guardan nada en el navegador');
  // cierre según la elección: principal = agenda (gerencia) o WhatsApp (negocio); sin elegir, los dos; en el celular el globo de Luci no tapa el último botón
  ok(/<a href="\/contacto#agenda" class="kit-btn-sec ini-cierre-agenda"[^>]*>Agendar diagnóstico gratis<\/a>/.test(cierre) && /class="kit-btn ini-cierre-wa"[^>]*>Escribir por WhatsApp<\/a>/.test(cierre) && /@media \(max-width: 767px\) \{ \.ini-cierre\.kit-cierre \{ padding-bottom: 9\.5rem; \} \}/.test(cssTw), '(7) cierre: «Agendar diagnóstico gratis» → /contacto#agenda y «Escribir por WhatsApp»; espacio abajo para el globo de Luci en el celular');
  // Delta: Cont App y Dist App «Próximamente», un solo botón
  ok(['Cont App', 'Dist App'].every(a => new RegExp('<b>' + a + '</b>[\\s\\S]{0,200}?>Próximamente<').test(delta)), '(7) Delta: Cont App y Dist App dicen «Próximamente»');
  // limpieza: sin window.INI y sin JS en línea en el <body>
  const cuerpo = html.slice(html.indexOf('<body'));
  ok(!/window\.INI\b/.test(html + js + efJsTxt) && !/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>/.test(cuerpo) && !/\son(click|load|scroll|mouse\w+)=/i.test(cuerpo), '(7) sin window.INI y sin JS en línea en el <body> (ni <script> sin src ni atributos on*)');
  // nada sigue al mouse: las figuras del inicio no se abren al pasar el mouse
  ok(/if \(op\.hover !== false\) g\.addEventListener\('pointerenter'/.test(figJs), '(7) figuras.js respeta hover: false (el inicio no abre lados al pasar el mouse)');
  // anclas: se conservan los id de las secciones y todo enlace interno #x apunta a un id que existe
  ['inicio', 'lineas', 'video-socios', 'diagnostico', 'caos-tablero', 'como-trabajamos', 'manifiesto', 'brecha', 'delta-app', 'faq', 'cierre', 'main-content'].forEach(id => ok(new RegExp('\\sid="' + id + '"').test(html), `(7) se conserva el ancla #${id}`));
  const internos = [...new Set([...html.matchAll(/href="#([\w-]+)"/g), ...js.matchAll(/href: '#([\w-]+)'/g)].map(m => m[1]))];
  ok(internos.length >= 10 && internos.every(id => new RegExp('\\sid="' + id + '"').test(html)), `(7) los enlaces internos del inicio apuntan a anclas que existen (${internos.join(', ')})`);
}

console.log(`inicio: ${n} comprobaciones${process.exitCode ? ' (CON FALLAS)' : ' correctas'}`);
