// Pruebas de /hexagonal/capacitacion (22 dic 2026, encargo de Ricardo: rehecha con el kit): node tests/capacitacion.test.js
// Los cinco formatos (datos exactos del encargo) en assets/capacitacion.js y en la tabla del HTML; el recomendador «Encuentre su formato»
// con todas las combinaciones (respeta los límites de personas y lugar, y cae en «Formación para su equipo»); los mensajes de WhatsApp;
// la calculadora (5 × 6 = 130 h); los textos que fija el encargo; la ausencia de precios, formas de pago y palabras prohibidas
// (HTML, JS y JSON-LD); y que a analítica no vaya más que el formato.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const RAIZ = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8').replace(/\r\n/g, '\n');
const C = require('../assets/capacitacion.js');

let n = 0;
function ok(c, m) { n++; assert.ok(c, m); }
const igual = (a, b, m) => { n++; assert.deepStrictEqual(a, b, m); };
const sinComentarios = s => s.replace(/<!--[\s\S]*?-->/g, '');
const plano = s => sinComentarios(s).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

const html = leer('hexagonal/capacitacion.html');
const head = (html.match(/<head>([\s\S]*?)<\/head>/) || [])[1] || '';
const main = (html.match(/<main id="main-content"[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '';
const txt = plano(main);
const metas = [...head.matchAll(/<(?:title>([^<]*)<\/title|meta [^>]*content="([^"]*)")/g)].map(m => m[1] || m[2]).join(' · ');
const lds = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => m[1]);
const js = leer('assets/capacitacion.js');
const jsCodigo = js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const jsTextos = [...jsCodigo.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map(m => m[1]).join(' · ');
const css = leer('src/tailwind.css');
const bloque = (css.match(/\/\* ===== capacitacion:base ===== \*\/([\s\S]*?)\/\* ===== \/capacitacion:base ===== \*\//) || [])[1] || '';
const WA = t => 'https://wa.me/584244125386?text=' + encodeURIComponent(t).replace(/'/g, '%27');

// ---------- 1) los cinco formatos: los datos del encargo ----------
const F = {}; C.FORMATOS.forEach(f => { F[f.id] = f; });
igual(C.FORMATOS.map(f => f.nombre), ['Formación ejecutiva 1 a 1', 'Formación para su equipo', 'Masterclass privada', 'Finanzas con IA en su sede', 'Programa ejecutivo entre semana'], 'los cinco formatos, en orden');
ok(F.uno.max === 1 && /Solo usted y el instructor/.test(F.uno.personas) && F.uno.duracion === '8 sesiones de 4 horas' && /explicados para dueños/.test(F.uno.paraQuien), '1 a 1: solo usted y el instructor, 8 sesiones de 4 horas, explicada para dueños');
ok(F.equipo.lugares.join() === 'sede' && /sus propias herramientas/.test(F.equipo.paraQuien) && /según cuántas personas son y qué necesitan aprender/i.test(F.equipo.duracion), 'equipo: en su sede, con sus herramientas, se arma según personas y necesidad');
ok(F.masterclass.max === 8 && F.masterclass.personas === 'Hasta 8 personas' && F.masterclass.duracion === 'Una sesión de 3 horas', 'masterclass: hasta 8 personas, una sesión de 3 horas');
ok(F.finanzas.max === 6 && F.finanzas.lugares.join() === 'sede' && F.finanzas.duracion === '2 sesiones' && /conciliación de pagos con IA/.test(F.finanzas.paraQuien), 'finanzas: conciliación de pagos con IA, hasta 6, 2 sesiones, en su sede');
ok(F.ejecutivo.lugares.join() === 'oficina' && /10 horas en 2 días: martes y jueves en la mañana/.test(F.ejecutivo.duracion) && /Torre Trébol/.test(F.ejecutivo.lugar), 'programa ejecutivo: 10 horas en 2 días, martes y jueves en la mañana, Torre Trébol');
const catalogo = JSON.parse(leer('data/catalogo.json'));
const idsCat = new Set(JSON.stringify(catalogo).match(/"id":\s*"[^"]+"/g).map(s => s.replace(/"id":\s*"|"/g, '')));
C.FORMATOS.forEach(f => ok(idsCat.has(f.product), 'product del catálogo: ' + f.product));
// la tabla del HTML dice lo mismo que FORMATOS (y se lee sin JS)
const filas = [...main.matchAll(/<tr data-cp-formato="([^"]+)">([\s\S]*?)<\/tr>/g)].map(m => {
  const celdas = [...m[2].matchAll(/<td data-l="[^"]+">([\s\S]*?)<\/td>/g)].map(c => plano(c[1]).trim());
  const nombre = plano((m[2].match(/<th scope="row">([^<]+)/) || [])[1] || '').trim();
  const href = (m[2].match(/<a href="([^"]+)"[^>]*data-product="([^"]+)"/) || []);
  return { id: m[1], fila: [nombre].concat(celdas), href: href[1], product: href[2] };
});
igual(filas.map(f => f.id), C.FORMATOS.map(f => f.id), 'la tabla tiene una fila por formato, en orden');
filas.forEach(f => {
  const d = F[f.id];
  igual(f.fila, [d.nombre, d.personas, d.duracion, d.lugar, d.paraQuien], 'fila de la tabla = FORMATOS: ' + d.nombre);
  ok(f.href === WA(C.mensajeFormato(f.id)).replace(/&/g, '&amp;') || f.href === WA(C.mensajeFormato(f.id)), 'WhatsApp por formato con su mensaje: ' + d.nombre);
  ok(f.product === d.product, 'data-product del catálogo en la fila: ' + d.nombre);
});
ok((main.match(/<span class="kit-tabla-marca">Recomendado para usted<\/span>/g) || []).length === 5, 'cada fila puede marcarse como recomendada');

// ---------- 2) el recomendador: todas las combinaciones ----------
const P = C.PREGUNTAS;
igual(P.personas.map(o => o.txt), ['Solo yo', '2 a 6', '7 u 8', 'Más de 8'], 'personas');
igual(P.lugar.map(o => o.txt), ['En nuestra empresa', 'En la oficina de F&V', 'Me da igual'], 'lugar');
igual(P.busca.map(o => o.txt), ['Una introducción práctica', 'Dominar la IA en su gestión', 'Conciliar pagos', 'Algo a la medida'], 'qué busca (las cuatro del encargo)');
Object.keys(P).forEach(k => igual([...main.matchAll(new RegExp('<input type="radio" name="cp-' + k + '" value="([^"]+)"><span>([^<]+)<', 'g'))].map(m => [m[1], m[2].replace(/&amp;/g, '&')]), P[k].map(o => [o.id, o.txt]), 'las respuestas del HTML = PREGUNTAS.' + k));
const HASTA = { uno: 1, seis: 6, ocho: 8, mas: Infinity };
const cabeP = (f, p) => f.max === null ? p === 'uno' : HASTA[p] <= f.max;
const cabeL = (f, l) => l === 'igual' || f.lugares.includes(l);
let combos = 0;
P.personas.forEach(p => P.lugar.forEach(l => P.busca.forEach(b => {
  combos++;
  const r = { personas: p.id, lugar: l.id, busca: b.id }, q = C.recomendar(r), k = p.id + '/' + l.id + '/' + b.id;
  ok(q.completo && F[q.formato], k + ': recomienda un formato');
  ok(q.porque && q.porque.split(/\.\s/).length <= 2 && q.porque.length < 200, k + ': el porqué en una frase');
  if (q.exacto) {
    ok(cabeP(F[q.formato], p.id) && cabeL(F[q.formato], l.id), k + ': el formato respeta personas y lugar');
  } else {
    ok(q.formato === 'equipo' && /Ningún formato fijo encaja exacto/.test(q.porque), k + ': si nada encaja, «Formación para su equipo» y lo dice');
  }
  if (p.id === 'uno') ok(q.formato !== 'equipo' || !q.exacto, k + ': una persona no recibe «para su equipo» como formato exacto');
  if (p.id !== 'uno') ok(q.formato !== 'uno' && q.formato !== 'ejecutivo', k + ': un grupo no recibe el 1 a 1 ni el Programa ejecutivo');
  if (q.formato === 'finanzas') ok(HASTA[p.id] <= 6 && l.id !== 'oficina', k + ': Finanzas con IA solo hasta 6 y en su sede');
  if (q.formato === 'masterclass') ok(HASTA[p.id] <= 8, k + ': Masterclass solo hasta 8');
  if (q.formato === 'ejecutivo') ok(l.id !== 'sede', k + ': Programa ejecutivo solo en Torre Trébol');
  if (q.formato === 'equipo' && q.exacto) ok(l.id !== 'oficina', k + ': Formación para su equipo, en su sede');
  if (q.alterna) {
    const a = F[q.alterna];
    ok(q.alterna !== q.formato, k + ': la alternativa es otra');
    ok(!(q.alterna === 'equipo' && p.id === 'uno'), k + ': «para su equipo» no es la alternativa de una persona');
    ok(/^También le puede servir /.test(q.alternaPorque) && q.alternaPorque.includes(a.nombre), k + ': la alternativa con su porqué');
    ok(cabeL(a, l.id) || /Se dicta en su sede\./.test(q.alternaPorque) || a.id === 'ejecutivo', k + ': si la alternativa es en otro lugar, lo dice');
    ok(cabeP(a, p.id) || /Sería (solo para usted|para un grupo de hasta \d personas de su equipo)\./.test(q.alternaPorque), k + ': si el grupo es más grande, lo dice');
  }
  const m = C.mensaje(r);
  ok(m.startsWith(C.BASE_WA + ' Me interesa ') && m.includes(F[q.formato].nombre) && m.includes(p.wa) && m.includes(l.wa) && m.includes(b.wa), k + ': el WhatsApp lleva el formato y las respuestas');
})));
ok(combos === 48, 'las 48 combinaciones');
// 23 dic 2026: a una sola persona se le escribe en singular
ok(C.mensaje({ personas: 'uno', lugar: 'oficina', busca: 'dominar' }).endsWith('. Es solo para mí, en la oficina de F&V, y busco dominar la IA en la gestión.'), 'mensaje de una persona, en singular');
ok(C.mensaje({ personas: 'seis', lugar: 'sede', busca: 'conciliar' }).endsWith('. Somos de 2 a 6 personas, en nuestra empresa, y buscamos conciliar pagos.'), 'mensaje de un grupo, en plural');
ok(!/su grupo/.test(C.recomendar({ personas: 'uno', lugar: 'oficina', busca: 'conciliar' }).porque), 'a una persona no se le habla de «su grupo»');
// casos fijos
ok(C.recomendar({ personas: 'seis', lugar: 'sede', busca: 'conciliar' }).formato === 'finanzas', '2 a 6, sede, conciliar → Finanzas con IA');
ok(C.recomendar({ personas: 'ocho', lugar: 'sede', busca: 'conciliar' }).formato === 'equipo', '7 u 8 no caben en Finanzas con IA → Formación para su equipo');
ok(C.recomendar({ personas: 'mas', lugar: 'oficina', busca: 'intro' }).formato === 'equipo' && !C.recomendar({ personas: 'mas', lugar: 'oficina', busca: 'intro' }).exacto, 'más de 8 en la oficina: nada encaja → Formación para su equipo');
// 23 dic 2026: antes daba el 1 a 1; el Programa ejecutivo es el único con lugar publicado en la oficina y no salía nunca como principal
const enOficina = C.recomendar({ personas: 'uno', lugar: 'oficina', busca: 'dominar' });
ok(enOficina.formato === 'ejecutivo' && enOficina.alterna === 'uno' && /El lugar se acuerda con usted\./.test(enOficina.alternaPorque), 'solo yo, en la oficina, dominar → Programa ejecutivo, y de alternativa el 1 a 1');
ok(['sede', 'igual'].every(l => C.recomendar({ personas: 'uno', lugar: l, busca: 'dominar' }).formato === 'uno'), 'solo yo, dominar, en su empresa o me da igual → 1 a 1');
const principales = new Set();
P.personas.forEach(p => P.lugar.forEach(l => P.busca.forEach(b => {
  const q = C.recomendar({ personas: p.id, lugar: l.id, busca: b.id });
  principales.add(q.formato);
  if (['uno', 'masterclass'].includes(q.formato)) ok(/el lugar se acuerda con usted/.test(q.porque) === (l.id !== 'igual'), [p.id, l.id, b.id] + ': dice que el lugar se acuerda si pidió uno');
})));
igual([...principales].sort(), C.FORMATOS.map(f => f.id).sort(), 'los cinco formatos salen como recomendación principal en alguna combinación');
ok(C.recomendar({ personas: 'uno', lugar: 'sede', busca: 'dominar' }).alterna === 'ejecutivo', '…y de alternativa el Programa ejecutivo (dice dónde es)');
ok(C.recomendar({ personas: 'ocho', lugar: 'igual', busca: 'intro' }).formato === 'masterclass', '7 u 8, intro → Masterclass');
igual(C.recomendar({ personas: 'uno' }), { completo: false, exacto: false, formato: null, alterna: null, porque: '', alternaPorque: '' }, 'incompleto: no recomienda');
ok(C.mensaje({}) === C.BASE_WA && C.BASE_WA === 'Hola F&V, quiero información sobre capacitación para mi empresa.', 'mensaje base de siempre');
ok(C.mensajeFormato('zzz') === C.BASE_WA, 'formato desconocido → mensaje base');

igual(C.FORMATOS.map(f => C.deArt(f.id)), ['de la Formación ejecutiva 1 a 1', 'de la Formación para su equipo', 'de la Masterclass privada', 'del curso Finanzas con IA en su sede', 'del Programa ejecutivo entre semana'], 'botón del cierre: «del», no «de el»');

// ---------- 3) la calculadora: personas × horas × 52 ÷ 12, solo las horas de hoy ----------
ok(C.horasMes(5, 6).mes === 130, '5 personas × 6 horas = 130 h al mes');
ok(C.horasMes(1, 0).mes === 0 && C.horasMes(10, 10).mes === 433 && C.horasMes(20, 6).mes === 520, 'otros valores');
ok(C.horasMes(-3, 99).personas === 1 && C.horasMes(-3, 99).horas === 60 && C.horasMes('x', 'y').mes === 0, 'límites y valores no numéricos');
ok(/<p class="kit-calc-n kit-grad" data-calc="total" aria-live="polite">130 h<\/p>/.test(main) && /value="5" data-calc-in="personas"/.test(main) && /value="6" data-calc-in="horas"/.test(main), 'sin JS se ve el ejemplo de 130 h');
ok(/Cuenta solo las horas que se van hoy\. No es una promesa de cuánto se ahorra\./.test(txt), 'rotulada: no promete ahorro');
const calcSec = plano((main.match(/<section id="calculadora"[\s\S]*?<\/section>/) || [''])[0]);
ok(!/ahorr(a|o|ará|aría)\s+\d|recupera|\d+ ?%/i.test(calcSec), 'la calculadora no muestra ahorros ni porcentajes');

ok(/addEventListener\('pageshow'/.test(jsCodigo), 'al volver atrás, la recomendación y la calculadora siguen las respuestas restauradas');

// ---------- 4) analítica: solo eventos genéricos, el formato y nada personal ----------
const eventos = [...jsCodigo.matchAll(/KIT\.evento\('([^']+)'(?:,\s*(\{[^}]*\}))?\)/g)].map(m => [m[1], (m[2] || '').replace(/\s/g, '')]);
igual(eventos, [['capacitacion_formato', '{formato:r.formato}'], ['capacitacion_calculadora', '']], 'a analítica: el formato recomendado y la calculadora sin datos');
ok(!/gtag|sendBeacon|fetch\(|XMLHttpRequest|localStorage|sessionStorage|document\.cookie/.test(jsCodigo), 'capacitacion.js no envía ni guarda nada más');
ok(/evento: 'capacitacion_quien'/.test(js), 'el selector mide con el kit (solo la opción)');
ok(/data-cp-rec[^>]*data-clarity-mask="true"/.test(main) && /data-cp-calc[^>]*data-clarity-mask="true"/.test(main), 'recomendador y calculadora enmascarados para Clarity');
ok(/<a [^>]*data-cp-rec-wa/.test(main) && !/<a [^>]*data-cp-rec-wa[^>]*data-kit-wa/.test(main), 'el WhatsApp del recomendador no lleva data-kit-wa (el selector no le borra las respuestas)');

// ---------- 5) estructura y textos que fija el encargo ----------
const ids = [...main.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]);
igual(ids, ['portada', ...(require('../scripts/mejoras').leerInterruptores().M27 ? [] : ['esencial']), 'formato', 'formatos', 'consulta', 'antes-despues', 'calculadora', 'como-se-prepara', 'preguntas', 'cierre'], 'las 10 secciones en el orden del encargo');
ok(/<main id="main-content" class="kit linea-hex cp" data-kit data-kit-una-escena>/.test(html), '<main> con el kit, cian y naranja y una sola maqueta en movimiento');
ok((html.match(/<h1\b/g) || []).length === 1 && /<span class="kit-marca kit-grad cp-marca" style="--kit-letras:12">Capacitación<\/span><span class="kit-titular">Su equipo aprende IA con su propio trabajo\.<\/span><\/h1>/.test(main), 'un solo H1: CAPACITACIÓN + titular');
igual([...main.matchAll(/data-kit-sel="([^"]+)" aria-pressed="(true|false)">([^<]+)</g)].map(m => [m[1], m[2], m[3]]), [['yo', 'false', 'A mí'], ['directivos', 'false', 'A mis directivos'], ['equipo', 'false', 'A mi equipo']], 'selector «¿A quién quiere formar?»: las 3 opciones, ninguna elegida');
ok((main.match(/data-kit-sel-panel="(base|yo|directivos|equipo)"/g) || []).length === 4, 'una pantalla de la maqueta por opción (y la de inicio)');
[
  'Formación en IA para empresas', '¿A quién quiere formar?', 'Ver qué formato me sirve', 'Escribir por WhatsApp',
  'formatos', ...(require('../scripts/mejoras').leerInterruptores().M27 ? [] : ['desde', 'Su sede o nuestra oficina']), 'propias herramientas',
  'Pruebe una consulta', 'Administración', 'Ventas', 'Operaciones', 'Gerencia',
  'No ponga datos confidenciales en una herramienta de IA sin revisar antes su configuración.',
  'Esta página no se conecta a ninguna IA.',
  '¿No sabe qué necesita su empresa?', 'Empiece por el diagnóstico gratis'
].forEach(t => ok(txt.toLowerCase().includes(t.toLowerCase()), 'texto «' + t + '»'));
ok(/<a href="#formato" class="kit-btn"[^>]*>Ver qué formato me sirve<\/a>/.test(main), '«Ver qué formato me sirve» baja al recomendador');
// pruebe una consulta: 4 áreas, pedido vago y bueno, botón de copiar para el bueno
['adm', 'ven', 'ope', 'ger'].forEach(a => {
  ok(new RegExp('role="tab" id="cp-t-' + a + '" aria-controls="cp-p-' + a + '"').test(main), 'pestaña ' + a);
  ok(new RegExp('id="cp-pet-' + a + '"').test(main) && new RegExp('data-kit-copiar="#cp-pet-' + a + '"[^>]*data-anuncio="[^"]+" hidden>').test(main), 'pedido bueno copiable (con aviso accesible): ' + a);
  ok(new RegExp('data-cp-res[^>]*data-cp-area="' + a + '"|data-cp-area="' + a + '"[^>]*data-cp-res').test(main), 'lugar del resultado de ejemplo: ' + a);
});
ok(/data-kit-pestanas data-kit-evento="capacitacion_consulta"/.test(main), 'pestañas medidas con el kit, un solo envío por cambio (23 dic 2026: antes data-evento, que medicion.js enviaba otra vez)');
ok(/data-kit-antes/.test(main), 'comparador antes y después del kit');
// 23 dic 2026: cada resultado de ejemplo cumple lo que pide su petición
const pet = a => plano((main.match(new RegExp('id="cp-pet-' + a + '">([^<]+)<')) || [])[1] || '');
ok(/el cliente más atrasado\. Entrégueme el resultado en una lista/.test(pet('adm')) && (js.match(/Recordatorio para /g) || []).length === 1, 'Administración: pide y recibe un recordatorio, en lista');
ok(/para el primero de la lista/.test(pet('ven')) && (js.match(/Mensaje para /g) || []).length === 1, 'Ventas: pide y recibe un mensaje');
ok(/un responsable sugerido para cada una/.test(pet('ger')) && (js.match(/\(responde [A-Z]/g) || []).length === 3, 'Gerencia: cada decisión con su responsable');
// 23 dic 2026: sin JS no quedan instrucciones para controles que no se ven
ok(![...main.matchAll(/<p class="kit-intro">([\s\S]*?)<\/p>/g)].some(m => /Marque|Arrastre|Ponga/.test(m[1].replace(/<span class="kit-opciones-js">[\s\S]*?<\/span>/g, ''))), 'sin JS: sin instrucciones de controles ocultos');
ok(!/<p class="kit-aviso-ej">/.test(main), 'sin JS: el rótulo de ejemplo se va con su maqueta');
const FAQ = [
  ['¿Hay que saber de tecnología?', 'No. Se explica sin palabras técnicas y con ejemplos de su empresa.'],
  ['¿Mis datos quedan seguros?', null],
  ['¿Pueden ir a nuestra sede?', 'Sí. La Formación para su equipo y Finanzas con IA se dictan en su sede. El Programa ejecutivo entre semana es en nuestra oficina de Torre Trébol, Valencia. En la Formación ejecutiva 1 a 1 y la Masterclass privada, el lugar se acuerda con usted.'],
  ['¿Cuánto cuesta?', 'Depende del formato y del grupo. Se lo decimos por escrito después de conversar.'],
  ['¿Y si soy un negocio pequeño?', 'Para negocios pequeños tenemos cursos presenciales en Valencia, en grupos pequeños y con los números de su propio negocio. Vea los cursos .']
];
const faqHtml = [...main.matchAll(/<summary>([^<]+)<\/summary><p>([\s\S]*?)<\/p>/g)].map(m => [m[1], plano(m[2]).trim()]);
igual(faqHtml.map(q => q[0]), FAQ.map(q => q[0]), 'las 5 preguntas');
FAQ.forEach(([q, r], i) => { if (r) ok(faqHtml[i][1] === r, 'respuesta: ' + q); });
const fe = catalogo.items ? catalogo.items.find(i => i.id === 'formacion-ejecutiva') : null;
const feTxt = JSON.stringify(fe || catalogo);
ok(feTxt.includes('Usted decide qué información comparte, y la usamos solo para su caso.') && faqHtml[1][1].startsWith('Usted decide qué información comparte, y la usamos solo para su caso.'), '«¿Mis datos quedan seguros?»: copiada del catálogo (formacion-ejecutiva)');
ok(/href="\/triangular\/cursos"/.test((main.match(/<summary>¿Y si soy un negocio pequeño\?[\s\S]*?<\/details>/) || [''])[0]), 'negocio pequeño → /triangular/cursos');
// enlaces y eventos
['hexagonal_capacitacion_whatsapp', 'hexagonal_capacitacion_volver'].forEach(e => ok(main.includes('data-evento="' + e + '"'), 'evento conservado: ' + e));
ok(/href="\/hexagonal"[^>]*>Volver a Hexagonal/.test(main) && /href="\/hexagonal\/consultoria"/.test(main) && /href="\/contacto#agenda"/.test(main), 'enlaza a /hexagonal, /hexagonal/consultoria y /contacto#agenda');
const cierre = (main.match(/<section id="cierre"[\s\S]*?<\/section>/) || [''])[0];
ok((cierre.match(/class="kit-btn"/g) || []).length === 1 && /data-cp-cierre/.test(cierre), 'cierre con un solo botón principal, que cambia según lo elegido');
ok(/href="\/contacto#agenda"[^>]*>Empiece por el diagnóstico gratis/.test(cierre), 'cierre: diagnóstico gratis');
ok(/k: \{ cierre: btn \}/.test(js) && js.includes("'Formemos a su equipo'") && /d\.k\.cierre/.test(js), 'el botón del cierre depende de lo elegido');
// orden de los scripts: kit → efectos → página
const scr = [...html.matchAll(/<script defer src="\/assets\/([^"]+)"/g)].map(m => m[1]);
const iKit = scr.indexOf('kit.js'), iPag = scr.indexOf('capacitacion.js');
ok(iKit >= 0 && iPag > iKit && ['kit-vuelo.js', 'kit-escena.js', 'kit-pestanas.js', 'kit-copiar.js', 'kit-antes.js', 'kit-marco.js'].every(f => scr.indexOf(f) > iKit && scr.indexOf(f) < iPag), 'scripts: kit → efectos → capacitacion.js');
ok(/classList\.add\('kit-js'\)/.test(head) && /rel="preload" as="font"[^>]*plusjakartasans/.test(head), 'kit-js desde el head y Plus Jakarta Sans precargada');
ok(!/const revealEls|<canvas id="constellation-canvas"|<div id="mouse-spotlight"/.test(html), 'sin el script en línea viejo');

// ---------- 6) datos de ejemplo: solo en el JS, en maquetas rotuladas ----------
['Distribuidora Ejemplo', 'Comercial Ejemplo', 'Ferretería Modelo', 'Andrea', 'Carmen'].forEach(t => {
  ok(js.includes(t), 'el JS trae el ejemplo «' + t + '»');
  ok(!main.includes(t), 'el HTML no trae el ejemplo «' + t + '»');
});
ok(/class="kit-aviso-ej kit-maqueta">Ejemplo ilustrativo con datos ficticios\./.test(main) && /Ejemplo ilustrativo/.test(js), 'maquetas rotuladas «Ejemplo ilustrativo»');

// ---------- 7) sin precios, formas de pago, plazos ni palabras prohibidas (HTML visible, metas, JS y JSON-LD) ----------
const fuentes = { 'texto visible': txt, 'título y metas': metas, 'textos del JS': jsTextos, 'JSON-LD': lds.join('\n') };
const PROHIBIDO = [
  [/\$|\bUSD\b|US\$|\bBs\.?\s?\d|\b\d+,99\b|\b(960|270|180|600|500|700)\b/, 'precios'],
  [/Zelle|Pago M[oó]vil|USDT|Binance|transferencia|efectivo|\bcuotas?\b|\d+ ?%|por ciento|descuento/i, 'formas de pago o porcentajes'],
  [/\b\d+ d[ií]as h[aá]biles\b|(?<!horas )en \d+ (d[ií]as|semanas)|plazo/i, 'plazos'],
  [/auditor[ií]a|audita|asesor[ií]a financiera|asesor financiero|Odoo|Dynamics|\bExpress\b/i, 'palabras prohibidas'],
  [/L[ií]nea Hexagonal|L[ií]nea Triangular/i, '«Línea Hexagonal/Triangular» (solo en el inicio)'],
  [/certificad|certificaci|alianza|aliado oficial|testimonio/i, 'certificaciones, alianzas o testimonios']
];
Object.keys(fuentes).forEach(f => PROHIBIDO.forEach(([re, que]) => {
  if (que === 'plazos' && f === 'textos del JS') return; // los datos de ejemplo de las maquetas hablan de días (no son plazos de F&V)
  const m = fuentes[f].match(re);
  ok(!m, 'capacitación (' + f + '): sin ' + que + (m ? ' → «' + m[0] + '»' : ''));
}));
['Hola F&V, quiero información sobre capacitación para mi empresa.'].concat(C.FORMATOS.map(f => C.mensajeFormato(f.id))).forEach(m => ok(!/\$|USD|Bs|\d+ ?%/.test(m), 'mensaje sin precios: ' + m));
ok(!/\b(tú|tu|tus|te|ti|contigo)\b/i.test(txt) && !/\b(tú|tus|contigo)\b/.test(jsTextos), 'trato de usted');
const VERDE_MORADO = /#4ade80|#a855f7|74, ?222, ?128|168, ?85, ?247|fv-tri(Green|Purple)|\blinea-tri\b/i;
ok(!VERDE_MORADO.test(main) && !VERDE_MORADO.test(bloque) && !VERDE_MORADO.test(js), 'sin verde ni morado');
ok(bloque.length > 1000 && ![...bloque.matchAll(/linear-gradient\(([^;]*)\)/g)].some(m => /k1|00FFFF|0, ?255, ?255/i.test(m[1]) && /k2|FF8C00|255, ?140, ?0/i.test(m[1]) && !/255, ?255, ?255|#fff/i.test(m[1])), 'degradados cian↔naranja con blanco en medio');
ok(css.lastIndexOf('/* ===== capacitacion:base ===== */') < css.lastIndexOf('finanzas-con-ia'), 'el bloque de capacitación va antes del de finanzas-con-ia');

// ---------- 8) SEO: título, canonical y JSON-LD (Service sin oferta, BreadcrumbList y FAQPage con las preguntas visibles) ----------
// 22 dic 2026 (encargo de Ricardo, commit 4: SEO): título y descripción nuevos, más precisos; antes «Capacitación en inteligencia artificial para empresas»
ok(/<title>Capacitación en IA para empresas: 5 formatos \| F&amp;V AI Group<\/title>/.test(head) && /<link rel="canonical" href="https:\/\/www\.fvaigroup\.com\/hexagonal\/capacitacion">/.test(head), 'título nuevo y canonical de siempre');
ok(lds.length === 1, 'un JSON-LD');
const grafo = lds.map(s => JSON.parse(s)).flatMap(o => o['@graph'] || [o]);
const tipo = t => grafo.find(o => o['@type'] === t);
ok(tipo('Service') && tipo('Service').url === 'https://www.fvaigroup.com/hexagonal/capacitacion' && !tipo('Service').offers, 'Service sin oferta ni precio');
igual(tipo('BreadcrumbList') && tipo('BreadcrumbList').itemListElement.map(i => [i.position, i.name, i.item]), [[1, 'Inicio', 'https://www.fvaigroup.com/'], [2, 'Hexagonal', 'https://www.fvaigroup.com/hexagonal'], [3, 'Capacitación', 'https://www.fvaigroup.com/hexagonal/capacitacion']], 'BreadcrumbList Inicio → Hexagonal → Capacitación');
const fq = tipo('FAQPage');
igual(fq && fq.mainEntity.map(q => [q.name, q.acceptedAnswer.text]), faqHtml.map(([q, r]) => [q, r.replace(' .', '.')]), 'FAQPage = las preguntas visibles');

console.log('capacitacion: ' + n + ' comprobaciones correctas');
