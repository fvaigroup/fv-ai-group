// Pruebas de /hexagonal/consultoria (22 dic 2026, encargo de Ricardo: rehecha con el kit): node tests/consultoria.test.js
// El mapa «¿Qué tiene a la mano?» (información → lados, tabla exacta del encargo) en assets/consultoria.js y en el HTML, el selector
// «¿Qué le preocupa más hoy?» (lado que abre y mensaje de WhatsApp), los textos que el encargo fija, la ausencia de precios, formas de pago,
// plazos no decididos y palabras prohibidas (HTML, JS y JSON-LD), y que la selección de casillas no vaya a analítica.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const RAIZ = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8').replace(/\r\n/g, '\n');
const C = require('../assets/consultoria.js');

let n = 0;
function ok(c, m) { n++; assert.ok(c, m); }
const igual = (a, b, m) => { n++; assert.deepStrictEqual(a, b, m); };
const sinComentarios = s => s.replace(/<!--[\s\S]*?-->/g, '');
const plano = s => sinComentarios(s).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

const html = leer('hexagonal/consultoria.html');
const head = (html.match(/<head>([\s\S]*?)<\/head>/) || [])[1] || '';
const main = (html.match(/<main id="main-content"[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '';
const txt = plano(main);
const metas = [...head.matchAll(/<(?:title>([^<]*)<\/title|meta [^>]*content="([^"]*)")/g)].map(m => m[1] || m[2]).join(' · ');
const lds = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => m[1]);
const js = leer('assets/consultoria.js');
const jsCodigo = js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const css = leer('src/tailwind.css');
const bloque = (css.match(/\/\* ===== consultoria:base ===== \*\/([\s\S]*?)\/\* ===== \/consultoria:base ===== \*\//) || [])[1] || '';

// ---------- 1) los 6 lados: los del sitio (partials/figura-hex.html), en el mismo orden ----------
const lados = [...leer('partials/figura-hex.html').matchAll(/aria-label="\d\. ([^"]+)" data-lado="\d"/g)].map(m => m[1]);
igual(C.LADOS.map(l => l.nombre), lados, 'los 6 lados con los nombres del sitio');
const NOMBRE = {}; C.LADOS.forEach(l => { NOMBRE[l.id] = l.nombre; });

// ---------- 2) el mapa información → lados: la tabla exacta del encargo ----------
const ENCARGO = [
  ['Ventas por producto y cliente', ['Números y control', 'Clientes y ventas']],
  ['Lista de precios y costos', ['Números y control', 'Competencia']],
  ['Compras y proveedores', ['Números y control', 'Mercado y sector']],
  ['Estados de cuenta del banco', ['Números y control']],
  ['Cuentas por cobrar', ['Números y control', 'Clientes y ventas']],
  ['Redes y anuncios', ['Clientes y ventas', 'Competencia']],
  ['Organigrama y sistemas que usan', ['Procesos y tecnología']],
  ['Metas o presupuesto', ['Estrategia']]
];
igual(Object.keys(C.MAPA).map(k => [C.MAPA[k].nombre, C.MAPA[k].lados.map(l => NOMBRE[l])]), ENCARGO, 'MAPA = la tabla del encargo (8 filas, en orden)');
const casillas = [...main.matchAll(/<input type="checkbox" value="([^"]+)" data-kit-enciende="([^"]+)">\s*([^<]+?)\s*<\/label>/g)];
igual(casillas.map(m => [m[1], m[2].split(' '), m[3]]), Object.keys(C.MAPA).map(k => [k, C.MAPA[k].lados, C.MAPA[k].nombre]), 'las casillas del HTML encienden lo mismo que MAPA');
const sinjs = [...main.matchAll(/<li><b>([^<]+):<\/b> ([^<]+)\.<\/li>/g)].map(m => [m[1], m[2].split(', ')]);
igual(sinjs, ENCARGO, 'la tabla en texto (sin JS) dice lo mismo');
const objetivos = [...new Set([...main.matchAll(/data-kit-objetivo="([^"]+)"/g)].map(m => m[1]))];
igual(objetivos, C.LADOS.map(l => l.id), 'el hexágono tiene un objetivo por lado, en orden');
C.LADOS.forEach(l => ok(new RegExp('data-kit-objetivo="' + l.id + '" data-nombre="' + l.nombre + '"').test(main), 'nombre del lado en el hexágono: ' + l.nombre));
// todas las combinaciones de casillas (2^8): ladosDe = unión de las filas, en el orden de los lados
const claves = Object.keys(C.MAPA);
for (let mask = 0; mask < (1 << claves.length); mask++) {
  const marcadas = claves.filter((k, i) => mask & (1 << i));
  const esperado = C.LADOS.map(l => l.id).filter(id => marcadas.some(k => C.MAPA[k].lados.includes(id)));
  igual(C.ladosDe(marcadas), esperado, 'ladosDe ' + marcadas.join('+'));
}
igual(C.ladosDe([]), [], 'sin marcar nada no se enciende nada');
igual(C.ladosDe(claves), C.LADOS.map(l => l.id), 'con todo, los 6 lados');
ok(/data-vacio="[^"]+"/.test(main) && /<p class="cs-mapa-nota">Nada es obligatorio\. Empezamos con lo que tenga\.<\/p>/.test(main), 'mensaje «Nada es obligatorio. Empezamos con lo que tenga.» visible siempre (también sin JS)');
ok(!/falta|no está listo|incomplet/i.test((main.match(/data-vacio="([^"]+)"/) || [])[1]), 'sin marcar nada no parece que falte algo');

// ---------- 3) mensaje de WhatsApp ----------
ok(C.mensaje(null, []) === 'Hola F&V, quiero conversar sobre consultoría para mi empresa.', 'mensaje base: el de siempre');
ok(C.mensaje(C.BASE_WA, ['ventas', 'metas']) === C.BASE_WA + ' Tengo a la mano: ventas por producto y cliente y metas o presupuesto.', 'mensaje con la lista marcada');
ok(C.mensaje('X.', ['banco', 'zzz']) === 'X. Tengo a la mano: estados de cuenta del banco.', 'ignora claves desconocidas');
const WA = 'https://wa.me/584244125386?text=' + encodeURIComponent(C.BASE_WA).replace(/'/g, '%27');
ok((main.match(new RegExp('href="' + WA.replace(/[.?+]/g, '\\$&') + '"', 'g')) || []).length >= 3, 'portada, mapa y cierre con el mensaje de WhatsApp de siempre (sin JS)');
ok(/<a [^>]*data-cs-mapa-wa[^>]*>/.test(main) && !/<a [^>]*data-cs-mapa-wa[^>]*data-kit-wa|<a [^>]*data-kit-wa[^>]*data-cs-mapa-wa/.test(main), 'el botón del mapa no lleva data-kit-wa (el selector no le borra la lista)');
ok(/la lista va escrita en el mensaje/.test(txt) && /No le pedimos archivos ni datos/.test(txt), 'aviso junto al botón: la lista va en el mensaje, sin archivos');
// 23 dic 2026: GA4 mide los clics salientes con la dirección completa del enlace: la lista no puede ir en el href, solo al abrir WhatsApp
const hrefs = [...jsCodigo.matchAll(/\.href = ([^;]+);/g)].map(m => m[1]);
igual(hrefs, ['KIT.wa(mensaje(d && d.wa, []))'], 'el href del botón del mapa lleva solo el mensaje base, sin la lista marcada');
ok(/preventDefault\(\);\s*window\.open\(KIT\.wa\(mensaje\(d && d\.wa, marcadas\)\), '_blank', 'noopener'\)/.test(jsCodigo) && /\['click', 'auxclick'\]/.test(jsCodigo), 'la lista se agrega al abrir WhatsApp (clic, Enter y botón central)');
ok(!/Tengo a la mano/.test(main.replace(/<[^>]*>/g, '')) && !/href="[^"]*Tengo%20a%20la%20mano/.test(main), 'ningún enlace del HTML lleva la lista');
ok(!/type="file"|<form\b/i.test(main), 'no pide subir archivos ni llenar formularios');
ok(!/gtag|KIT\.evento|sendBeacon|fetch\(|XMLHttpRequest|localStorage|sessionStorage|document\.cookie/.test(jsCodigo), 'consultoria.js no envía ni guarda nada (solo el evento del selector, que manda el kit)');
ok(/data-cs-mapa[^>]*data-clarity-mask="true"/.test(main), 'el mapa enmascarado para Clarity');

// ---------- 4) selector «¿Qué le preocupa más hoy?» ----------
const ops = [...main.matchAll(/data-kit-sel="([^"]+)" aria-pressed="(true|false)">([^<]+)</g)].map(m => [m[1], m[2], m[3]]);
igual(ops.map(o => o[2]), ['Vendo, pero no veo la ganancia', 'No sé por qué bajan las ventas', 'Todo depende de mí', 'Quiero crecer con orden'], 'las 4 opciones del encargo');
ok(ops.every(o => o[1] === 'false'), 'ninguna elegida de entrada (vale el mensaje de siempre)');
igual(Object.keys(C.PREOCUPA).sort(), ['base'].concat(ops.map(o => o[0])).sort(), 'cada opción abre un lado');
ok(C.PREOCUPA.ganancia === 'numeros' && C.PREOCUPA.ventas === 'clientes' && C.PREOCUPA.depende === 'procesos' && C.PREOCUPA.crecer === 'estrategia', 'preocupación → lado');
ok(/evento: 'consultoria_preocupacion'/.test(js) && /KIT\.pestanas\(fichas\)\.elegir\(PREOCUPA\[id\]/.test(js), 'el selector mide con el kit y abre el lado sin evento');
C.LADOS.forEach(l => ok(new RegExp('role="tab" id="cs-t-' + l.id + '" aria-controls="cs-p-' + l.id + '"[^>]*data-pestana="' + l.id + '">' + l.nombre + '<').test(main), 'pestaña del lado ' + l.nombre));
ok(/data-kit-pestanas data-kit-evento="consultoria_hallazgo"/.test(main), 'pestañas medidas con el kit, un solo envío por cambio (23 dic 2026: antes data-evento, que medicion.js enviaba otra vez)');

// ---------- 5) estructura y textos que fija el encargo ----------
const ids = [...main.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]);
igual(ids, ['portada', ...(require('../scripts/mejoras').leerInterruptores().M27 ? [] : ['esencial']), 'hallazgo', 'a-la-mano', 'como-se-hace', 'ia-y-nosotros', 'despues', 'preguntas', 'cierre'], 'las 9 secciones en el orden del encargo');
ok(/<main id="main-content" class="kit linea-hex cs" data-kit data-kit-una-escena>/.test(html), '<main> con el kit, cian y naranja, sin hex-legible y una sola maqueta en movimiento');
ok((html.match(/<h1\b/g) || []).length === 1 && /<span class="kit-marca kit-grad cs-marca" style="--kit-letras:11">Consultoría<\/span><span class="kit-titular">Su empresa desde 6 lados, para decidir con datos\.<\/span><\/h1>/.test(main), 'un solo H1: CONSULTORÍA + titular');
[
  'Consultoría para empresas e instituciones', '¿Qué le preocupa más hoy?', 'Agende su diagnóstico gratis de 30 min', 'Escribir por WhatsApp',
  ...(require('../scripts/mejoras').leerInterruptores().M27 ? [] : ['6 lados', '1 plan de acción', '1 sesión de trabajo']), '30 minutos', 'Diagnóstico gratis',
  'Así se ve un hallazgo.', 'Qué pasa', 'Qué está en juego', 'Qué hacer', 'Quién responde', 'Para cuándo',
  '¿Qué tiene a la mano?', 'Nada es obligatorio. Empezamos con lo que tenga.',
  'Conversamos', 'Reunimos la información', 'Analizamos los 6 lados', 'Le presentamos el plan',
  'Supervisión humana, siempre', 'Después, alguien a su lado.', 'Para que el plan se cumpla y su equipo sepa usarlo.',
  'Revisión trimestral', 'Cada tres meses revisamos los avances del plan y ajustamos el rumbo.',
  'Talleres prácticos de inteligencia artificial para equipos directivos y operativos, en su sede.', 'Ver la capacitación'
].forEach(t => ok(txt.includes(t), 'texto «' + t + '»'));
const FAQ = [
  ['¿Cuánto cuesta?', 'Depende del alcance. Se lo damos después del diagnóstico gratis de 30 minutos, por escrito y sin compromiso.'],
  ['¿Quién hace el trabajo?', 'Los dos socios de F&V, Ricardo Freites y Cristhian Vargas, participan en cada proyecto. Sin subcontratistas. Conózcalos .'],
  ['¿Qué pasa si mis datos están incompletos?', 'Trabajamos con lo que tenga y le decimos con claridad qué no se pudo analizar.'],
  ['¿Reemplaza a mi contador?', 'No. Leemos y explicamos sus números para decidir mejor. Certificar estados financieros le corresponde a su contador público.'],
  ['¿Ustedes también implementan?', 'Sí. Hacemos el ciclo completo: diagnóstico, arquitectura, implementación y soporte continuo, todo resuelto por nosotros, sin subcontratistas. Y nos quedamos después de la implementación para que funcione.']
];
const faqHtml = [...main.matchAll(/<summary>([^<]+)<\/summary><p>([\s\S]*?)<\/p>/g)].map(m => [m[1], plano(m[2]).trim()]);
igual(faqHtml, FAQ, 'las 5 preguntas con los textos del encargo');
const hx = plano(leer('hexagonal.html'));
ok(hx.includes(FAQ[0][1]) && hx.includes(FAQ[1][1].replace(' Conózcalos .', '')), '«¿Cuánto cuesta?» y «¿Quién hace el trabajo?»: el mismo texto de /hexagonal');
ok(!/moneda se paga/i.test(txt), 'sin «¿En qué moneda se paga?» (formas de pago)');
// enlaces y eventos que ya existían
['hexagonal_consultoria_agenda', 'hexagonal_consultoria_whatsapp', 'hexagonal_consultoria_revision_trimestral', 'hexagonal_consultoria_capacitacion', 'hexagonal_consultoria_volver']
  .forEach(e => ok(main.includes('data-evento="' + e + '"'), 'evento conservado: ' + e));
ok(/href="\/hexagonal"[^>]*>Volver a Hexagonal/.test(main) && /href="\/hexagonal\/capacitacion"/.test(main) && /href="\/hexagonal#lados"/.test(main), 'enlaza a /hexagonal y a /hexagonal/capacitacion');
const cierre = (main.match(/<section id="cierre"[\s\S]*?<\/section>/) || [''])[0];
ok((cierre.match(/class="kit-btn"/g) || []).length === 1 && cierre.indexOf('Agende su diagnóstico gratis') < cierre.indexOf('Escribir por WhatsApp'), 'cierre con un solo botón principal, el diagnóstico primero');
// orden de los scripts: kit → efectos → página
const scr = [...html.matchAll(/<script defer src="\/assets\/([^"]+)"/g)].map(m => m[1]);
const iKit = scr.indexOf('kit.js'), iPag = scr.indexOf('consultoria.js');
ok(iKit >= 0 && iPag > iKit && ['kit-escena.js', 'kit-pestanas.js', 'kit-mapa.js', 'kit-tiempo.js', 'kit-marco.js'].every(f => scr.indexOf(f) > iKit && scr.indexOf(f) < iPag), 'scripts: kit → efectos → consultoria.js');
ok(/classList\.add\('kit-js'\)/.test(head) && /rel="preload" as="font"[^>]*plusjakartasans/.test(head), 'kit-js desde el head y Plus Jakarta Sans precargada');
ok(!/const revealEls|<canvas id="constellation-canvas"|<div id="mouse-spotlight"/.test(html), 'sin el script en línea viejo (lo reemplaza kit-marco)');

// ---------- 6) datos de ejemplo: solo en el JS, en maquetas rotuladas ----------
['Distribuidora Ejemplo', 'costo de reposición', 'tardan horas en responderse', 'parados varios días'].forEach(t => {
  ok(js.includes(t), 'el JS trae el ejemplo «' + t + '»');
  ok(!main.includes(t), 'el HTML no trae el ejemplo «' + t + '»');
});
ok(/class="kit-aviso-ej kit-maqueta">Ejemplo ilustrativo con datos ficticios: no corresponde a ningún cliente\./.test(main) && /'Ejemplo ilustrativo'/.test(js), 'las fichas rotuladas «Ejemplo ilustrativo» y sin insinuar un cliente');
ok((main.match(/kit-tiempo-app-cab"><span>[^<]+<\/span><em>Ejemplo ilustrativo<\/em>/g) || []).length === 4, 'cada pantalla de «Cómo se hace» rotulada');

// ---------- 7) sin precios, formas de pago, plazos no decididos ni palabras prohibidas (HTML visible, metas, JS y JSON-LD) ----------
const fuentes = { 'texto visible': txt, 'título y metas': metas, 'JS': js, 'JSON-LD': lds.join('\n') };
const PROHIBIDO = [
  [/\$|\bUSD\b|US\$|\bBs\.?\s?\d|\b\d+,99\b|\b(960|270|180|600)\b/, 'precios'],
  [/Zelle|Pago M[oó]vil|USDT|Binance|transferencia|efectivo|\bcuotas?\b|\d+ ?%|por ciento|reserva/i, 'formas de pago o porcentajes'],
  [/\b10 d[ií]as\b|\b90 d[ií]as\b|confidencialidad|\btablero|kit de prompts|grabaci[oó]n|grabaciones|p[aá]ginas del informe|reuniones/i, 'lo que aún no está decidido'],
  [/auditor[ií]a|audita|asesor[ií]a financiera|asesor financiero|Odoo|Dynamics|\bExpress\b/i, 'palabras prohibidas'],
  [/L[ií]nea Hexagonal|L[ií]nea Triangular/i, '«Línea Hexagonal/Triangular» (solo en el inicio)']
];
Object.keys(fuentes).forEach(f => PROHIBIDO.forEach(([re, que]) => {
  const m = fuentes[f].match(re);
  ok(!m, 'consultoría (' + f + '): sin ' + que + (m ? ' → «' + m[0] + '»' : ''));
}));
ok(!/\b(tú|tu|tus|te|ti|contigo)\b/i.test(txt) && !/\b(tú|tus|contigo)\b/.test(js), 'trato de usted');
const VERDE_MORADO = /#4ade80|#a855f7|74, ?222, ?128|168, ?85, ?247|fv-tri(Green|Purple)|\blinea-tri\b/i;
ok(!VERDE_MORADO.test(main) && !VERDE_MORADO.test(bloque) && !VERDE_MORADO.test(js), 'sin verde ni morado');
ok(bloque.length > 1000 && ![...bloque.matchAll(/linear-gradient\(([^;]*)\)/g)].some(m => /k1|00FFFF|0, ?255, ?255/i.test(m[1]) && /k2|FF8C00|255, ?140, ?0/i.test(m[1]) && !/255, ?255, ?255|#fff/i.test(m[1])), 'degradados cian↔naranja con blanco en medio');

// ---------- 8) SEO: título, descripción, canonical y JSON-LD (Service, BreadcrumbList y FAQPage con las preguntas visibles) ----------
// 22 dic 2026 (encargo de Ricardo, commit 4: SEO): título y descripción nuevos, más precisos; antes «Consultoría con inteligencia artificial para empresas»
ok(/<title>Consultoría con IA: su empresa desde 6 lados \| F&amp;V AI Group<\/title>/.test(head) && /<link rel="canonical" href="https:\/\/www\.fvaigroup\.com\/hexagonal\/consultoria">/.test(head), 'título nuevo y canonical de siempre');
ok(lds.length >= 1, 'tiene JSON-LD');
const grafo = lds.map(s => JSON.parse(s)).flatMap(o => o['@graph'] || [o]);
const tipo = t => grafo.find(o => o['@type'] === t);
ok(tipo('Service') && tipo('Service').url === 'https://www.fvaigroup.com/hexagonal/consultoria' && !tipo('Service').offers, 'Service sin oferta ni precio');
const migas = tipo('BreadcrumbList');
igual(migas && migas.itemListElement.map(i => [i.position, i.name, i.item]), [[1, 'Inicio', 'https://www.fvaigroup.com/'], [2, 'Hexagonal', 'https://www.fvaigroup.com/hexagonal'], [3, 'Consultoría', 'https://www.fvaigroup.com/hexagonal/consultoria']], 'BreadcrumbList Inicio → Hexagonal → Consultoría');
const fq = tipo('FAQPage');
igual(fq && fq.mainEntity.map(q => [q.name, q.acceptedAnswer.text]), FAQ.map(([q, r]) => [q, r.replace(' Conózcalos .', ' Conózcalos.')]), 'FAQPage = las preguntas visibles');

console.log('consultoria: ' + n + ' comprobaciones correctas');
