// Pruebas comunes de /hexagonal/consultoria y /hexagonal/capacitacion (22 dic 2026, encargo de Ricardo, commit 4: SEO, pruebas y ajustes):
// node tests/hexagonal-sub.test.js
// Complementa tests/consultoria.test.js y tests/capacitacion.test.js con lo que el encargo pide para las dos a la vez:
// SEO (título, descripción, un solo H1, canonical, og/twitter coherentes, JSON-LD que parsea: Service sin precio, migas y FAQPage = preguntas
// visibles); el mapa información → lados escrito aquí tal cual el encargo; el recomendador con todas las combinaciones y los límites del
// encargo (escritos aquí, no tomados del JS); la calculadora con sus bordes; la ausencia de precios, formas de pago, palabras prohibidas y
// lo que aún no está decidido en el HTML, el JS, TODOS los mensajes de WhatsApp posibles y el JSON-LD; y los enlaces cruzados.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const RAIZ = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8').replace(/\r\n/g, '\n');
const CS = require('../assets/consultoria.js');
const CP = require('../assets/capacitacion.js');

let n = 0;
function ok(c, m) { n++; assert.ok(c, m); }
const igual = (a, b, m) => { n++; assert.deepStrictEqual(a, b, m); };
const sinComentarios = s => s.replace(/<!--[\s\S]*?-->/g, '');
const dec = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
const plano = s => dec(sinComentarios(s).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const BASE = 'https://www.fvaigroup.com';

function pagina(slug) {
  const html = leer('hexagonal/' + slug + '.html');
  const head = (html.match(/<head>([\s\S]*?)<\/head>/) || [])[1] || '';
  const main = (html.match(/<main id="main-content"[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '';
  const meta = (attr, k) => dec((head.match(new RegExp('<meta ' + attr + '="' + k + '" content="([^"]*)"')) || [])[1] || '');
  const lds = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const js = leer('assets/' + slug + '.js');
  const jsCodigo = js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const jsTextos = [...jsCodigo.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map(m => m[1]).join(' · ');
  const wa = [...main.matchAll(/href="https:\/\/wa\.me\/\d+\?text=([^"]+)"/g)].map(m => decodeURIComponent(dec(m[1])));
  return { slug, html, head, main, txt: plano(main), meta, lds, js, jsTextos, wa,
    titulo: dec((head.match(/<title>([^<]*)<\/title>/) || [])[1] || ''), canonical: (head.match(/<link rel="canonical" href="([^"]+)">/) || [])[1] };
}
const cs = pagina('consultoria'), cp = pagina('capacitacion');

// ---------- 1) SEO: título, descripción, un solo H1, canonical y og/twitter coherentes ----------
[[cs, 'Consultoría', 'Consultoría'], [cp, 'Capacitación', 'Capacitación']].forEach(([p, palabra, miga]) => {
  const url = BASE + '/hexagonal/' + p.slug, d = p.meta('name', 'description');
  ok(p.titulo.startsWith(palabra) && p.titulo.endsWith(' | F&V AI Group') && p.titulo.length <= 66, p.slug + ': título preciso y corto (' + p.titulo.length + '): ' + p.titulo);
  ok(d.length >= 120 && d.length <= 160, p.slug + ': descripción de 120 a 160 caracteres (' + d.length + ')');
  ok((p.html.match(/<h1\b/g) || []).length === 1 && (p.main.match(/<h1\b/g) || []).length === 1, p.slug + ': un solo H1, dentro de <main>');
  ok(p.canonical === url, p.slug + ': canonical');
  ok(p.meta('property', 'og:url') === url, p.slug + ': og:url = canonical');
  ok(p.meta('property', 'og:title') === p.titulo && p.meta('name', 'twitter:title') === p.titulo, p.slug + ': og:title y twitter:title = título');
  ok(p.meta('property', 'og:description') === d && p.meta('name', 'twitter:description') === d, p.slug + ': og:description y twitter:description = descripción');
  ok(/^https:\/\/www\.fvaigroup\.com\/assets\/compartir\/[a-z-]+\.jpg$/.test(p.meta('property', 'og:image')) && p.meta('name', 'twitter:image') === p.meta('property', 'og:image'), p.slug + ': imagen para compartir propia (sin precios)');
  ok(p.meta('name', 'twitter:card') === 'summary_large_image' && p.meta('property', 'og:locale') === 'es_VE', p.slug + ': twitter:card y og:locale');
  ok(/<html lang="es"/.test(p.html), p.slug + ': lang="es"');
  // JSON-LD: parsea; Service sin oferta ni precio; migas; FAQPage = preguntas visibles
  let grafo = [];
  ok(p.lds.length === 1 && (() => { try { grafo = JSON.parse(p.lds[0])['@graph'] || []; return true; } catch (e) { return false; } })(), p.slug + ': un JSON-LD que parsea');
  igual(grafo.map(o => o['@type']), ['Service', 'BreadcrumbList', 'FAQPage'], p.slug + ': Service, BreadcrumbList y FAQPage');
  const srv = grafo[0] || {};
  ok(srv.url === url && srv.provider && srv.provider.name === 'F&V AI Group' && !/"(offers|price|priceRange|priceCurrency|priceSpecification)"/.test(p.lds[0]), p.slug + ': Service sin offers ni precio');
  igual((grafo[1] || { itemListElement: [] }).itemListElement.map(i => [i.position, i.name, i.item]), [[1, 'Inicio', BASE + '/'], [2, 'Hexagonal', BASE + '/hexagonal'], [3, miga, url]], p.slug + ': migas Inicio → Hexagonal → ' + miga);
  const visibles = [...p.main.matchAll(/<summary>([^<]+)<\/summary><p>([\s\S]*?)<\/p>/g)].map(m => [dec(m[1]).trim(), plano(m[2]).trim().replace(/ \./g, '.')]);
  ok(visibles.length === 5, p.slug + ': 5 preguntas visibles');
  igual((grafo[2] || { mainEntity: [] }).mainEntity.map(q => [q.name, q.acceptedAnswer.text]), visibles, p.slug + ': FAQPage idéntico a las preguntas visibles');
  ok((grafo[2] || { mainEntity: [] }).mainEntity.every(q => q['@type'] === 'Question' && q.acceptedAnswer['@type'] === 'Answer'), p.slug + ': Question/Answer bien tipados');
});
ok(cs.titulo !== cp.titulo && cs.meta('name', 'description') !== cp.meta('name', 'description'), 'títulos y descripciones distintos entre las dos');

// ---------- 2) el mapa información → lados: la tabla del encargo, escrita aquí ----------
const ENCARGO_MAPA = [
  ['Ventas por producto y cliente', ['Números y control', 'Clientes y ventas']],
  ['Lista de precios y costos', ['Números y control', 'Competencia']],
  ['Compras y proveedores', ['Números y control', 'Mercado y sector']],
  ['Estados de cuenta del banco', ['Números y control']],
  ['Cuentas por cobrar', ['Números y control', 'Clientes y ventas']],
  ['Redes y anuncios', ['Clientes y ventas', 'Competencia']],
  ['Organigrama y sistemas que usan', ['Procesos y tecnología']],
  ['Metas o presupuesto', ['Estrategia']]
];
const nombreLado = {}; CS.LADOS.forEach(l => { nombreLado[l.id] = l.nombre; });
const idInfo = {}; Object.keys(CS.MAPA).forEach(k => { idInfo[CS.MAPA[k].nombre] = k; });
igual(Object.keys(CS.MAPA).length, 8, 'mapa: 8 entradas');
ENCARGO_MAPA.forEach(([info, lados]) => {
  const k = idInfo[info];
  ok(k, 'mapa: existe «' + info + '»');
  igual(CS.MAPA[k].lados.map(l => nombreLado[l]).sort(), lados.slice().sort(), 'mapa: «' + info + '» → ' + lados.join(', '));
  igual(CS.ladosDe([k]).map(l => nombreLado[l]).sort(), lados.slice().sort(), 'mapa: marcar solo «' + info + '» enciende ' + lados.join(', '));
  // la casilla del HTML enciende lo mismo y se llama igual
  const casilla = cs.main.match(new RegExp('<input type="checkbox"[^>]*value="' + k + '"[^>]*data-kit-enciende="([^"]+)"[^>]*>\\s*([^<]+?)\\s*</label>'));
  ok(casilla && casilla[1].split(' ').map(l => nombreLado[l]).sort().join() === lados.slice().sort().join() && dec(casilla[2]) === info, 'mapa: la casilla «' + info + '» del HTML');
});
ok(CS.ladosDe([]).length === 0 && /Nada es obligatorio\. Empezamos con lo que tenga\./.test(cs.txt), 'mapa: sin marcar nada no se enciende nada y la página lo dice con calma');
igual(CS.ladosDe(Object.keys(CS.MAPA)), CS.LADOS.map(l => l.id), 'mapa: con todo marcado se encienden los 6 lados');

// ---------- 3) el recomendador: todas las combinaciones, con los límites del encargo escritos aquí ----------
// personas: 1 a 1 → solo 1; Masterclass → hasta 8; Finanzas con IA → hasta 6 y en su sede; Formación para su equipo → en su sede (cualquier
// tamaño); Programa ejecutivo → en la oficina de Torre Trébol (el encargo no da cupo: se recomienda solo para 1 persona).
const LIMITES = {
  'Formación ejecutiva 1 a 1': { max: 1, lugares: ['sede', 'oficina'] },
  'Formación para su equipo': { max: Infinity, lugares: ['sede'] },
  'Masterclass privada': { max: 8, lugares: ['sede', 'oficina'] },
  'Finanzas con IA en su sede': { max: 6, lugares: ['sede'] },
  'Programa ejecutivo entre semana': { max: 1, lugares: ['oficina'] }
};
const nombreF = {}; CP.FORMATOS.forEach(f => { nombreF[f.id] = f.nombre; });
igual(Object.keys(LIMITES).sort(), CP.FORMATOS.map(f => f.nombre).sort(), 'recomendador: los 5 formatos del encargo');
const TAM = { uno: 1, seis: 6, ocho: 8, mas: 9 };
const respeta = (id, p, l) => TAM[p] <= LIMITES[nombreF[id]].max && (l === 'igual' || LIMITES[nombreF[id]].lugares.includes(l));
let total = 0, exactos = 0, aEquipo = 0;
CP.PREGUNTAS.personas.forEach(p => CP.PREGUNTAS.lugar.forEach(l => CP.PREGUNTAS.busca.forEach(b => {
  total++;
  const k = p.id + '/' + l.id + '/' + b.id, q = CP.recomendar({ personas: p.id, lugar: l.id, busca: b.id });
  const alguno = CP.FORMATOS.some(f => respeta(f.id, p.id, l.id));
  ok(q.completo && nombreF[q.formato], k + ': recomienda uno de los 5 formatos');
  if (q.exacto) { exactos++; ok(respeta(q.formato, p.id, l.id), k + ': el recomendado respeta personas y lugar'); }
  else { aEquipo++; ok(q.formato === 'equipo', k + ': si nada encaja exacto, «Formación para su equipo»'); }
  if (!alguno) ok(!q.exacto && q.formato === 'equipo', k + ': ningún formato cabe → «Formación para su equipo», sin decir que encaja');
  ok(q.alterna && nombreF[q.alterna] && q.alterna !== q.formato, k + ': siempre hay una alternativa distinta');
  ok(typeof q.porque === 'string' && q.porque.length > 10 && (q.porque.match(/[.!?](\s|$)/g) || []).length <= 2, k + ': explica el porqué en una frase');
  if (b.id === 'conciliar' && respeta('finanzas', p.id, l.id)) ok(q.formato === 'finanzas', k + ': conciliar pagos y cabe → Finanzas con IA');
})));
ok(total === 48 && exactos + aEquipo === 48, 'recomendador: 4 × 3 × 4 = 48 combinaciones');
ok(CP.recomendar({}).formato === null && CP.recomendar({ personas: 'uno', lugar: 'sede' }).formato === null && CP.recomendar({ personas: 'x', lugar: 'y', busca: 'z' }).formato === null, 'recomendador: incompleto o con respuestas desconocidas no recomienda');

// ---------- 4) la calculadora: personas × horas × 52 ÷ 12, solo las horas de hoy ----------
const H = (a, b) => CP.horasMes(a, b).mes;
ok(H(5, 6) === 130 && H('5', '6') === 130, 'calculadora: 5 personas y 6 horas → 130 h al mes (también como texto del control)');
ok(H(1, 1) === 4 && H(12, 1) === 52 && H(3, 4) === 52, 'calculadora: la fórmula (1×1×52/12 = 4,33 → 4; 12×1 → 52; 3×4 → 52)');
ok(H('', '') === 0 && H(undefined, undefined) === 0 && H(null, null) === 0, 'calculadora: vacíos → 0 h (una persona, 0 horas)');
ok(H(0, 0) === 0 && H(5, 0) === 0, 'calculadora: 0 horas → 0 h');
igual(CP.horasMes(0, 6), { personas: 1, horas: 6, mes: 26 }, 'calculadora: 0 personas cuenta como 1 (el control empieza en 1)');
igual(CP.horasMes(-4, -2), { personas: 1, horas: 0, mes: 0 }, 'calculadora: negativos → el mínimo de cada control');
igual(CP.horasMes(2.4, 6), { personas: 2, horas: 6, mes: 52 }, 'calculadora: personas con decimales se redondean');
igual(CP.horasMes(5, 6.5), { personas: 5, horas: 6.5, mes: 141 }, 'calculadora: horas con decimales se respetan (5 × 6,5 × 52 ÷ 12 = 140,8 → 141)');
igual(CP.horasMes('abc', 'NaN'), { personas: 1, horas: 0, mes: 0 }, 'calculadora: texto que no es número → el mínimo');
igual(CP.horasMes(1e9, 1e9), { personas: CP.LIM.personas[1], horas: CP.LIM.horas[1], mes: Math.round(CP.LIM.personas[1] * CP.LIM.horas[1] * 52 / 12) }, 'calculadora: valores enormes se limitan');
ok(Number.isInteger(H(7, 3.3)) && H(7, 3.3) === 100, 'calculadora: siempre horas enteras (7 × 3,3 × 52 ÷ 12 = 100,1 → 100)');
const sCalc = plano((cp.main.match(/<section id="calculadora"[\s\S]*?<\/section>/) || [''])[0]);
ok(!/ahorr(a|o|ar|ará|aría)\b(?! se)|\d+ ?%|por ciento|recuper/i.test(sCalc.replace(/No es una promesa de cuánto se ahorra\./, '')), 'calculadora: no promete ahorro ni muestra porcentajes');

// ---------- 5) sin precios, formas de pago, palabras prohibidas ni lo que aún no está decidido ----------
// Todos los mensajes de WhatsApp posibles: los del HTML y los que arma el JS (consultoría: 5 preocupaciones × 256 combinaciones del mapa;
// capacitación: las 48 respuestas, los 5 formatos y el mensaje base)
const subconjuntos = a => a.reduce((acc, x) => acc.concat(acc.map(s => s.concat([x]))), [[]]);
const basesCs = [CS.BASE_WA].concat([...cs.jsTextos.matchAll(/(?:^| · )( (?:Me preocupa|Quiero)[^·]+?\.)(?= · |$)/g)].map(m => CS.BASE_WA + m[1]));
ok(basesCs.length === 5, 'consultoría: el mensaje base y las 4 preocupaciones');
const waCs = cs.wa.slice();
basesCs.forEach(b => subconjuntos(Object.keys(CS.MAPA)).forEach(s => waCs.push(CS.mensaje(b, s))));
const waCp = cp.wa.concat([CP.BASE_WA], CP.FORMATOS.map(f => CP.mensajeFormato(f.id)));
CP.PREGUNTAS.personas.forEach(p => CP.PREGUNTAS.lugar.forEach(l => CP.PREGUNTAS.busca.forEach(b => waCp.push(CP.mensaje({ personas: p.id, lugar: l.id, busca: b.id })))));
ok(cs.wa.length >= 3 && waCs.length === cs.wa.length + 5 * 256 && waCp.length >= 54, 'mensajes de WhatsApp reunidos: ' + waCs.length + ' y ' + waCp.length);
[[cs, waCs], [cp, waCp]].forEach(([p, msgs]) => msgs.forEach(m => ok(/^Hola F&V/.test(m), p.slug + ': el WhatsApp empieza con «Hola F&V»')));

const PROHIBIDO = [
  [/\$\s?\d|\bUSD\b|US\$|\bBs\.?\s?\d|\b\d+,99\b|\b(960|270|180|600)\b|precio de|cuesta \d/i, 'precios'],
  [/Zelle|Pago M[oó]vil|USDT|Binance|transferencia|efectivo|\bcuotas?\b|\d+ ?%|por ciento|descuento|tasa BCV|reembols/i, 'formas de pago, descuentos o porcentajes'],
  [/\b10 d[ií]as\b|\b90 d[ií]as\b|acuerdo de confidencialidad|confidencialidad|grabaci[oó]n|grabaciones|kit de prompts|p[aá]ginas del informe/i, 'lo que aún no está decidido'],
  [/auditor[ií]a|audita|asesor[ií]a financiera|asesor financiero|Odoo|Dynamics 365|Dynamics|\bExpress\b/i, 'palabras prohibidas'],
  [/L[ií]nea Hexagonal|L[ií]nea Triangular/i, '«Línea Hexagonal/Triangular»'],
  [/certificad[oa]s? (por|en)|alianza|aliado oficial|testimonio|nuestros clientes (dicen|logran)/i, 'certificaciones, alianzas o testimonios']
];
[[cs, waCs], [cp, waCp]].forEach(([p, msgs]) => {
  const fuentes = {
    'texto visible': p.txt,
    'HTML de <main> (comentarios y atributos de texto incluidos; sin estilos, SVG, enlaces (sus mensajes se revisan aparte) ni atributos numéricos)': dec(p.main.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/\b(style|href|viewBox|width|height|min|max|step|value|data-kit-puntos(?:-movil)?)="[^"]*"/g, '')),
    'título y metas': [p.titulo].concat([...p.head.matchAll(/<meta [^>]*content="([^"]*)"/g)].map(m => dec(m[1]))).join(' · '),
    'textos del JS': p.jsTextos,
    'JSON-LD': p.lds.join('\n'),
    'mensajes de WhatsApp': msgs.join(' · ')
  };
  Object.keys(fuentes).forEach(f => PROHIBIDO.forEach(([re, que]) => {
    // «confidenciales» es el aviso que pide el encargo en «Pruebe una consulta» (no es un acuerdo de confidencialidad)
    const s = fuentes[f].replace(/datos confidenciales/g, 'datos reservados');
    const m = s.match(re);
    ok(!m, p.slug + ' (' + f + '): sin ' + que + (m ? ' → «' + m[0] + '»' : ''));
  }));
  // el catálogo tiene precios de estos formatos: ninguno llega a la página
  const catalogo = leer('data/catalogo.json');
  const preciosCat = [...new Set([...catalogo.matchAll(/\$\s?(\d[\d.,]*)/g)].map(m => m[1].replace(/[.,]$/, '')))].filter(x => x.length >= 2);
  ok(preciosCat.length >= 5, 'se leyeron los precios del catálogo (' + preciosCat.length + ')');
  const visibleYDatos = p.txt + ' · ' + p.jsTextos + ' · ' + msgs.join(' · ') + ' · ' + p.lds.join(' ');
  const choca = preciosCat.filter(x => new RegExp('(^|[^\\d.,])\\$\\s?' + x.replace(/[.]/g, '\\.') + '(?![\\d])').test(visibleYDatos));
  ok(choca.length === 0, p.slug + ': ningún precio del catálogo en la página, el JS, los mensajes ni el JSON-LD' + (choca.length ? ' → ' + choca.join(', ') : ''));
  ok(!/\b(tú|tus|contigo)\b/i.test(p.txt) && !/\b(tú|tus|contigo)\b/.test(p.jsTextos) && !/\b(tú|tus|contigo)\b/i.test(msgs.join(' ')), p.slug + ': trato de usted (página, JS y mensajes)');
  ok(/class="kit linea-hex /.test(p.html), p.slug + ': clase linea-hex');
});
ok(!/tablero/i.test(cs.txt + cs.jsTextos + cs.lds.join('')), 'consultoría: sin «tablero» (aún no decidido)');
ok(!/\breuniones\b|\d+ reuni/i.test(cs.txt + ' ' + cs.jsTextos + ' ' + cs.lds.join('')), 'consultoría: sin cantidad de reuniones');
ok(/30 minutos|30 min/.test(cs.txt) && !/\b(15|20) min/.test(cs.txt + cp.txt), 'el diagnóstico dura 30 minutos');

// ---------- 6) datos de ejemplo: escritos por JS, en maquetas rotuladas ----------
[cs, cp].forEach(p => {
  ok(/Ejemplo ilustrativo/.test(p.txt) && /Ejemplo ilustrativo/.test(p.js), p.slug + ': maquetas rotuladas «Ejemplo ilustrativo»');
  ['Distribuidora Ejemplo', 'Comercial Ejemplo', 'Ferretería Modelo', 'Panadería Demo'].forEach(t => ok(!p.main.includes(t), p.slug + ': el HTML no trae el nombre ficticio «' + t + '» (lo escribe el JS)'));
});

// ---------- 7) enlaces cruzados entre las dos páginas y con /hexagonal ----------
const enlaces = p => [...p.main.matchAll(/<a [^>]*href="([^"#?]+)(?:[#?][^"]*)?"/g)].map(m => m[1]);
ok(enlaces(cs).includes('/hexagonal/capacitacion') && enlaces(cs).includes('/hexagonal'), 'consultoría enlaza a /hexagonal/capacitacion y a /hexagonal');
ok(enlaces(cp).includes('/hexagonal/consultoria') && enlaces(cp).includes('/hexagonal'), 'capacitación enlaza a /hexagonal/consultoria y a /hexagonal');
ok(enlaces(cs).includes('/contacto') && enlaces(cp).includes('/contacto'), 'las dos llevan al diagnóstico gratis (/contacto#agenda)');
ok(enlaces(cp).includes('/triangular/cursos'), 'capacitación: «¿Y si soy un negocio pequeño?» → /triangular/cursos');
const hx = leer('hexagonal.html');
ok(/href="\/hexagonal\/consultoria"/.test(hx) && /href="\/hexagonal\/capacitacion"/.test(hx), '/hexagonal enlaza a las dos');
// enlaces internos que existen
[cs, cp].forEach(p => enlaces(p).filter(h => h.startsWith('/') && !h.startsWith('//')).forEach(h => {
  const f = h === '/' ? 'index.html' : h.slice(1) + '.html';
  ok(fs.existsSync(path.join(RAIZ, f)), p.slug + ': el enlace ' + h + ' lleva a una página que existe');
}));
// anclas internas que existen
[cs, cp].forEach(p => [...p.main.matchAll(/href="#([^"]+)"/g)].forEach(m => ok(new RegExp('id="' + m[1] + '"').test(p.html), p.slug + ': el ancla #' + m[1] + ' existe')));

// ---------- 8) rendimiento y Luci (ajustes del commit 4, 22 dic 2026) ----------
const css = leer('src/tailwind.css');
[[cs, 'cs', 'consultoria'], [cp, 'cp', 'capacitacion']].forEach(([p, c, b]) => {
  const bloque = (css.match(new RegExp('/\\* ===== ' + b + ':base ===== \\*/([\\s\\S]*?)/\\* ===== /' + b + ':base ===== \\*/')) || [])[1] || '';
  ok(bloque.includes('.' + c + ' > section:not(#portada) { content-visibility: auto; contain-intrinsic-block-size: auto var(--cv, 900px); }'), p.slug + ': las secciones de abajo con content-visibility (la portada no)');
  const ids = [...p.main.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]).filter(id => id !== 'portada');
  // 23 dic 2026: con #ancla en la dirección no se aplica content-visibility (con altos estimados, el navegador se pasaba de largo)
  ok(bloque.includes('.con-ancla .' + c + ' > section:not(#portada) { content-visibility: visible; }') && /if\(location\.hash\)document\.documentElement\.classList\.add\('con-ancla'\)/.test(p.head), p.slug + ': los enlaces con ancla llegan a su sección');
  ids.forEach(id => ok(new RegExp('\\.' + c + ' > #' + id + ' \\{ --cv: \\d+px; \\}[\\s\\S]*@media \\(min-width: 768px\\) \\{[^\\n]*\\.' + c + ' > #' + id + ' \\{ --cv: \\d+px; \\}').test(bloque), p.slug + ': alto reservado de #' + id + ' en el celular y en escritorio'));
  ok(/<svg class="kit-vuelo" data-kit-vuelo data-kit-vuelo-diferido /.test(p.main), p.slug + ': la luciérnaga arranca con el primer gesto');
  ok(bloque.includes('@media (max-width: 767px) { .' + c + '-hero .kit-pregunta, .' + c + '-opciones { padding-left: 4.5rem; } }'), p.slug + ': en el celular la pregunta de la portada va a la derecha de Luci');
});
ok(/svg\.hasAttribute\('data-kit-vuelo-diferido'\)\) \{ primero\(\); return; \}/.test(leer('assets/kit-vuelo.js')), 'kit-vuelo: sin el atributo arma al cargar, como antes');

console.log('hexagonal-sub: ' + n + ' comprobaciones correctas');
