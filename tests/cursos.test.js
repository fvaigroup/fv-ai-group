// Pruebas de /triangular/cursos (21 dic 2026, encargo de Ricardo: llevar al curso en segundos): node tests/cursos.test.js
// «¿Es para ti?» (qué sábado según las respuestas, sin puntaje), tarjeta del curso con y sin cohorte (todo de assets/eventos.js),
// textos prohibidos, un H1, sin fechas en el HTML (sin JS no se anuncia una fecha vencida), HTML = fuente, JSON-LD = lo visible.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const RAIZ = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8').replace(/\r\n/g, '\n');
const CU = require('../assets/cursos.js');
const EV = require('../assets/eventos.js');
const J = require('../scripts/eventos-jsonld.js');

let n = 0;
function ok(c, m) { n++; assert.ok(c, m); }
const visible = h => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const cur = EV.EVENTOS.curso;
const SAB = cur.sabados;

// ---------- 1) ¿Es para ti? ----------
ok(CU.PREGUNTAS.map(q => q.pregunta).join('|') === '¿Cobras en bolívares y en dólares?|¿Cuadras los pagos a mano?|¿Decides cuánto gastar sin saber cuánto te queda?', 'las tres preguntas del encargo');
ok(CU.PREGUNTAS.map(q => q.sabado).join(',') === '1,2,3', 'cada pregunta apunta a un sábado');
const r0 = CU.paraTi({}, SAB);
ok(!r0.completo && r0.sabados.length === 0 && /Responde las tres/.test(r0.texto), 'sin respuestas: pide responder');
const r1 = CU.paraTi({ tasas: 'si', mano: 'no' }, SAB);
ok(!r1.completo && r1.sabados.join() === '1' && /Responde las tres/.test(r1.texto), 'a medias: marca el sábado, el texto espera');
ok(CU.paraTi({ tasas: 'no', mano: 'si', gasto: 'no' }, SAB).texto === 'El que más te sirve: Sábado 2, «Cuentas al día».', 'un sí: ese sábado');
const r2 = CU.paraTi({ tasas: 'si', mano: 'no', gasto: 'si' }, SAB);
ok(r2.completo && r2.sabados.join() === '1,3' && r2.texto.includes('Sábado 1, «Tu dinero claro»') && r2.texto.includes('Sábado 3, «Decidir con números»') && !r2.texto.includes('Sábado 2'), 'dos sí: esos dos sábados');
ok(r2.porque[1] === 'Porque cobras en bolívares y en dólares.' && r2.porque[3] && !r2.porque[2], 'el porqué de cada sábado');
ok(/los tres sábados/.test(CU.paraTi({ tasas: 'si', mano: 'si', gasto: 'si' }, SAB).texto), 'tres sí: los tres sábados');
const rn = CU.paraTi({ tasas: 'no', mano: 'no', gasto: 'no' }, SAB);
ok(rn.completo && rn.sabados.length === 0 && /temario/.test(rn.texto), 'tres no: sin recomendar, invita a ver el temario');
const todos = [];
['si', 'no'].forEach(a => ['si', 'no'].forEach(b => ['si', 'no'].forEach(c => todos.push(CU.paraTi({ tasas: a, mano: b, gasto: c }, SAB)))));
ok(todos.every(r => !/\d+ ?%|puntaje|puntos|aprobad|reprobad|correct/i.test(r.texto)), 'no es un examen: ni puntaje ni porcentajes');
ok(CU.paraTi({ tasas: 'quizás' }, SAB).respondidas === 0, 'ignora valores raros');

// ---------- 2) Tarjeta del curso: los dos estados de fecha, todo de eventos.js ----------
const sin = CU.lista('2026-12-21', EV.EVENTOS);
ok(sin.length === 1 && sin[0].nombre === cur.nombre && sin[0].url === EV.URL_CURSO, 'un solo curso, con su página');
ok(!sin[0].vigente && sin[0].fecha === EV.POR_ANUNCIAR && sin[0].hora === '', 'sin cohorte: «Próxima fecha por anunciar», sin hora');
ok(sin[0].aforo === 'Máximo ' + cur.cuposTotales + ' personas' && sin[0].precio === '$299,99' && sin[0].pago === 'en 3 cuotas', 'aforo y precio de la fuente');
ok(sin[0].duracion === cur.clases + ' sábados de ' + cur.horasPorClase + ' horas' && sin[0].modalidad === 'Presencial en ' + cur.lugar, 'duración y lugar de la fuente');
ok(/^Hola F&V, avísame/.test(sin[0].wa) && sin[0].waTexto === 'Avísame de la próxima fecha', 'sin cohorte: WhatsApp de aviso');
ok(sin[0].sabados.map(s => s.titulo).join('|') === 'Tu dinero claro|Cuentas al día|Decidir con números', 'los tres sábados desde los datos');
const sim = JSON.parse(JSON.stringify(EV.EVENTOS));
sim.curso.cohortes.push({ id: 'feb', fechas: ['2027-02-06', '2027-02-13', '2027-02-20'], inicio: '14:00', cuposLibres: 4 });
const con = CU.lista('2026-12-21', sim)[0];
ok(con.vigente && con.fecha === 'Sábados 6, 13 y 20 de febrero de 2027' && con.hora === '2:00 a 6:00 pm', 'con cohorte: fechas y horario calculados');
ok(con.aforo === 'Quedan 4 cupos' && /^Hola F&V, quiero reservar mi cupo/.test(con.wa) && con.waTexto === 'Reservar por WhatsApp', 'con cohorte: cupos y WhatsApp de reserva');
ok(!CU.lista('2027-02-07', sim)[0].vigente, 'una cohorte ya empezada deja de anunciarse');
sim.cursos = [sim.curso, Object.assign({}, sim.curso, { nombre: 'Otro curso', url: '/triangular/cursos/otro' })];
ok(CU.lista('2026-12-21', sim).map(t => t.nombre).join('|') === 'Finanzas con IA|Otro curso', 'admite una lista de cursos (EVENTOS.cursos)');

// ---------- 3) La página ----------
const html = leer('triangular/cursos.html');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const txt = visible(main);
const metas = (html.match(/<title>[^<]*<\/title>|<meta [^>]*content="[^"]*"/g) || []).join(' ');
const js = leer('assets/cursos.js');
ok(/<main id="main-content" class="kit cu linea-tri" data-kit>/.test(html), '<main> con el kit en verde y morado');
ok(/<script>document\.documentElement\.classList\.add\('kit-js'\)<\/script>/.test(html.slice(0, html.indexOf('</head>'))), 'kit-js en el head');
ok(/rel="preload" as="font"[^>]*plusjakartasans/.test(html), 'Plus Jakarta Sans 800 precargada');
ok((html.match(/<!DOCTYPE html>/g) || []).length === 1, 'un solo <!DOCTYPE>');
const PROHIBIDOS = [/auditor[íi]a/i, /\baudita/i, /asesor[íi]a financiera/i, /asesor financiero/i, /\bOdoo\b/i, /Dynamics 365/i, /L[íi]nea (Triangular|Hexagonal)/i, /[Tt]aller/];
PROHIBIDOS.forEach(re => { ok(!re.test(txt) && !re.test(metas), 'sin ' + re.source); ok(!re.test(js.replace('{ taller: null, curso: c }', '')), 'cursos.js sin ' + re.source); });
ok(!/\busted\b/i.test(txt), 'trato de «tú»');
const t = (html.match(/<title>([^<]*)<\/title>/) || [])[1].replace(/&amp;/g, '&');
const d = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
ok(t.length <= 75 && d.length >= 60 && d.length <= 165, 'título y descripción con largo útil');
ok(/<link rel="canonical" href="https:\/\/www\.fvaigroup\.com\/triangular\/cursos">/.test(html) && /og:url" content="https:\/\/www\.fvaigroup\.com\/triangular\/cursos"/.test(html), 'canonical y og:url propios');
ok((html.match(/<h1\b/g) || []).length === 1 && /<span class="kit-marca kit-grad" style="--kit-letras:6">Cursos<\/span><span class="kit-titular">Aprende a ver tu plata clara y a usar la IA sin depender de nadie\.<\/span><\/h1>/.test(main), 'un solo H1 con CURSOS y el titular');
ok(/<p class="kit-etq">Presenciales en Valencia<\/p>/.test(main), 'etiqueta de portada');
const ids = [...main.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]);
ok(ids.join(',') === 'portada,curso,para-ti,como-es,empresas,cierre', 'secciones en orden (' + ids.join(',') + ')');
ok(/href="\/triangular\/cursos\/finanzas-con-ia" class="kit-btn"[^>]*>Ver el curso</.test(main), 'portada: «Ver el curso» al curso');
ok(/href="\/hexagonal\/capacitacion"/.test(main) && txt.includes('¿Quieres formar a tu equipo?'), 'línea para empresas');
['cursos_finanzas_ia', 'cursos_volver', 'cursos_whatsapp', 'cursos_capacitacion'].forEach(e => ok(main.includes('data-evento="' + e + '"'), 'evento ' + e));
ok(/KIT\.evento\('cursos_para_ti'/.test(js), 'evento al responder «¿Es para ti?»');
['Grupo pequeño', 'Con tus propios datos', 'Solo llevas tu laptop'].forEach(x => ok(txt.includes(x), 'cómo es: «' + x + '»'));
for (const m of main.matchAll(/https:\/\/wa\.me\/(\d+)\?text=([^"]+)/g)) {
  const w = decodeURIComponent(m[2]);
  ok(m[1] === '584244125386' && /^Hola F&V/.test(w), 'WhatsApp con «Hola F&V»: ' + w.slice(0, 40));
}
// sin JS no se anuncia ninguna fecha (ni vencida ni futura): las fechas solo las escribe cursos.js
ok(!/\b\d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b|\b20\d\d-\d\d-\d\d\b/i.test(txt), 'el HTML no trae fechas');
ok(txt.includes(EV.POR_ANUNCIAR), 'sin JS: «Próxima fecha por anunciar»');
// el HTML de la tarjeta = la fuente (para leer sin JS)
const card = sin[0];
['nombre', 'resumen', 'modalidad', 'duracion', 'aforo', 'precio', 'pago', 'fecha'].forEach(k => ok(main.includes('data-cu="' + k + '">' + card[k] + '<'), 'tarjeta sin JS = fuente: ' + k + ' (' + card[k] + ')'));
SAB.forEach((s, i) => {
  ok(main.includes('<b data-cu-sab="titulo">' + s.titulo + '</b><span data-cu-sab="resumen">' + s.resumen + '</span>'), 'tarjeta: sábado ' + (i + 1) + ' como en los datos');
  ok(main.includes('data-cu-parati-sab="' + (i + 1) + '"><span class="cu-sab-n">Sábado ' + (i + 1) + '</span><b data-cu-sab="titulo">' + s.titulo + '</b>'), '¿Es para ti?: sábado ' + (i + 1) + ' como en los datos');
});
// los sábados de los datos son los de la página del curso
const pagCurso = leer('triangular/cursos/finanzas-con-ia.html');
SAB.forEach((s, i) => ok(new RegExp('Sábado ' + (i + 1) + '</p>\\s*<h3[^>]*>' + s.titulo + '</h3>\\s*<p[^>]*>' + s.resumen.replace(/[()]/g, '\\$&') + '</p>').test(pagCurso), 'página del curso: sábado ' + (i + 1) + ' igual que en eventos.js'));
ok(EV.EVENTOS.curso.resumen === card.resumen, 'resumen del curso desde los datos');
// solo los efectos que se usan
const scripts = [...html.matchAll(/<script defer src="\/assets\/([^"]+)\.js"/g)].map(m => m[1]);
ok(scripts.join(',') === 'eventos,estados,kit,kit-vuelo,kit-escena,kit-marco,cursos,luci,medicion,search', 'scripts: ' + scripts.join(','));
ok(!/<script>(?!document\.documentElement\.classList)/.test(html.slice(html.indexOf('<body'))), 'sin JS en línea en el body');
// montos de ejemplo: solo en el JS, dentro de la maqueta rotulada
ok(!/\$\s?\d/.test(txt.replace('$299,99', '')) && /Ejemplo ilustrativo con datos ficticios\./.test(txt), 'sin montos de ejemplo en el HTML; maqueta rotulada');
ok(!/FAQPage/.test(html), 'sin FAQPage (no hay preguntas frecuentes visibles)');

// ---------- 4) JSON-LD: ItemList de Course = lo visible ----------
const ld = JSON.parse((html.match(/<!-- curso-jsonld:inicio lista="cursos" -->\n<script type="application\/ld\+json">\n([\s\S]*?)\n<\/script>/) || [])[1]);
ok(JSON.stringify(ld) === JSON.stringify(J.listaCursosJsonLd()), 'el JSON-LD es el que genera el build');
const it = ld.itemListElement[0].item;
ok(ld['@type'] === 'ItemList' && it['@type'] === 'Course' && it.name === card.nombre && it.url.endsWith(card.url), 'ItemList con el Course de la tarjeta');
ok(it.offers.price === cur.precio.toFixed(2) && it.offers.priceCurrency === 'USD' && !it.hasCourseInstance, 'precio de la fuente y sin fechas (van en la página del curso)');

console.log('cursos: ' + n + ' comprobaciones correctas');
