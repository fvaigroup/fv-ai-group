// Pruebas de /triangular/cursos/finanzas-con-ia (página con el kit) y de assets/finanzas-con-ia.js: node tests/finanzas-con-ia.test.js
//  - Calculadora «¿Cuánto tienes hoy?»: Bs 10.000 a tasa 500 + $50 + 30 USDT = $100; sin tasa (vacía o cero) no suma los bolívares y avisa.
//  - Dos estados, todo desde assets/eventos.js: sin cohorte («Próxima fecha por anunciar», «Avísame de la próxima fecha») y con cohorte
//    (fechas, cupos, contador, «Reservar mi cupo»). Sin JavaScript se ve el estado sin fecha (nunca anuncia una fecha que pudo pasar).
//  - Lo que se escribe en la calculadora no llega a enlaces, URL ni eventos.
//  - Frases quitadas, bloque ejecutivo fuera ($270, $180, /ejecutivos), un solo H1, sin <script> en línea en el body, FAQPage = preguntas visibles.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const FC = require('../assets/finanzas-con-ia.js');
const EV = require('../assets/eventos.js');

const RAIZ = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
let n = 0;
function ok(c, m) { n++; assert.ok(c, m); }

// ---------- 1) parsear ----------
ok(FC.parsear('10.000') === 10000, 'parsear «10.000»');
ok(FC.parsear('10.000,50') === 10000.5, 'parsear «10.000,50»');
ok(FC.parsear('10000.5') === 10000.5, 'parsear «10000.5»');
ok(FC.parsear('500') === 500 && FC.parsear('0') === 0, 'parsear «500» y «0»');
ok(FC.parsear('') === null && FC.parsear('  ') === null && FC.parsear(null) === null, 'vacío → null (cuenta como 0)');
ok(FC.parsear('10,000.50') === 10000.5 && FC.parsear('1,234.5') === 1234.5, 'formato inglés «10,000.50» (Binance, Zelle)');
ok(FC.parsear('1500,') === 1500 && FC.parsear('12.000,') === 12000 && FC.parsear(',') === null, 'número a medio escribir («1500,») no es error');
['abc', '-5', '10 Bs', '1,2,3', '$50'].forEach(x => ok(Number.isNaN(FC.parsear(x)), 'parsear rechaza ' + JSON.stringify(x)));

// ---------- 2) total ----------
const r = FC.total({ bs: 10000, usd: 50, usdt: 30, tasa: 500 });
ok(r.valido && r.dolares === 100, 'Bs 10.000 a tasa 500 + $50 + 30 USDT = $100 (hay ' + r.dolares + ')');
ok(r.bolivares === 50000 && FC.bs(r.bolivares) === 'Bs 50.000,00', 'y equivale a Bs 50.000,00');
ok(FC.usd(r.dolares, 2) === '$100,00' && r.aviso === '' && !r.sinTasa, 'formato $100,00 y sin aviso');
[null, 0, undefined].forEach(t => {
  const s = FC.total({ bs: 10000, usd: 50, usdt: 30, tasa: t });
  ok(s.valido && s.sinTasa && s.faltanBs && s.dolares === 80, 'tasa ' + t + ': no suma los bolívares ($80)');
  ok(s.bolivares === null, 'tasa ' + t + ': no hay total en bolívares');
  ok(/tasa BCV del día/.test(s.aviso) && /bolívares/.test(s.aviso), 'tasa ' + t + ': avisa que falta la tasa');
});
const soloD = FC.total({ bs: null, usd: 20, usdt: null, tasa: null });
ok(soloD.dolares === 20 && !soloD.faltanBs && soloD.aviso, 'sin bolívares ni tasa: suma los dólares y avisa que falta la tasa para el total en Bs');
ok(FC.total({}).vacio && FC.total({}).dolares === 0, 'todo vacío: $0 y «vacío»');
const malo = FC.total({ bs: NaN, usd: 5, tasa: 500 });
ok(!malo.valido && malo.malos.join() === 'bs', 'un campo mal escrito invalida el resultado y se señala');
ok(FC.total({ bs: 1, usd: 0, usdt: 0, tasa: 3 }).dolares === 0.33, 'redondea a 2 decimales');

// ---------- 3) estado sin cohorte (los datos de verdad hoy) y con una cohorte simulada ----------
const sin = FC.estado('2026-12-21', EV.EVENTOS, EV.calcular);
ok(!sin.vigente && sin.fechas === 'Próxima fecha por anunciar', 'sin cohorte: «Próxima fecha por anunciar»');
ok(sin.boton === 'Avísame de la próxima fecha' && sin.evento === 'avisame_curso_finanzas', 'sin cohorte: botón «Avísame de la próxima fecha»');
ok(/^Hola F&V, /.test(sin.wa) && /nueva fecha/.test(sin.wa) && /Finanzas con IA/.test(sin.wa), 'sin cohorte: WhatsApp pide aviso de la próxima fecha');
ok(sin.inicioISO === null && FC.cuenta(sin.inicioISO, Date.now()) === null, 'sin cohorte: no hay contador');
ok(/avisamos/.test(sin.paso1), 'sin cohorte: el paso 1 es «te avisamos»');
ok(sin.horas === EV.EVENTOS.curso.clases * EV.EVENTOS.curso.horasPorClase && sin.horas === 12, '12 horas = clases × horas por clase');
ok(sin.precio === '$299,99' && sin.cuotas.join(' ') === '$100,00 $100,00 $99,99' && sin.cuotasTexto === '$100,00, $100,00 y $99,99', 'precio y cuotas desde eventos.js');

const SIM = JSON.parse(JSON.stringify(EV.EVENTOS));
SIM.curso.cohortes.push({ id: 'prueba', fechas: ['2027-02-06', '2027-02-13', '2027-02-20'], inicio: '14:00', cuposLibres: 4 });
const con = FC.estado('2027-01-10', SIM, EV.calcular);
ok(con.vigente && con.fechas === 'Sábados 6, 13 y 20 de febrero de 2027', 'con cohorte: las fechas (' + con.fechas + ')');
ok(con.boton === 'Reservar mi cupo' && con.evento === 'finanzas_reservar', 'con cohorte: «Reservar mi cupo»');
ok(con.hora === '2:00 a 6:00 pm' && con.cupos === 'Quedan 4 cupos' && con.cuposLibres === 4 && con.aforo === 6, 'con cohorte: horario y cupos (' + con.hora + ' · ' + con.cupos + ')');
ok(/^Hola F&V, /.test(con.wa) && /reservar mi cupo/.test(con.wa) && /Finanzas con IA/.test(con.wa), 'con cohorte: WhatsApp de reserva (medicion.js lo cuenta como reservo_curso)');
ok(con.inicioISO && FC.cuenta(con.inicioISO, new Date('2027-01-10T12:00:00-04:00').getTime()).d === 27, 'con cohorte: contador en días');
ok(FC.cuenta(con.inicioISO, new Date('2027-02-06T14:00:00-04:00').getTime()) === null, 'contador: a la hora de inicio desaparece (nunca queda en cero)');
const despues = FC.estado('2027-02-07', SIM, EV.calcular);
ok(!despues.vigente && despues.boton === 'Avísame de la próxima fecha', 'cohorte ya empezada: vuelve a «Avísame de la próxima fecha»');

// ---------- 4) maqueta: datos de ejemplo que cuadran ----------
const num = t => Number(String(t).replace(/[^\d,]/g, '').replace(',', '.'));
const t = FC.ejemplos('tengo', 0);
ok(t.total === [1, 2, 3, 4].reduce((s, i) => s + num(t['r' + i + 'd']), 0) && t.total === 120, '«Saber cuánto tengo»: las filas suman el total');
ok(t.r1c === 'a tasa BCV', 'sin tasa en vivo, la maqueta no inventa bolívares');
ok(FC.ejemplos('tengo', 500).r1c === 'Bs 20.000,00', 'con tasa en vivo, los bolívares de ejemplo salen de ella');
const p = FC.ejemplos('pagos');
ok(p.total === [1, 2, 3, 4].filter(i => p['r' + i + 'd'] === 'Falta').reduce((s, i) => s + num(p['r' + i + 'b']), 0), '«Cuadrar mis pagos»: el total es lo que falta');
const g = FC.ejemplos('gastar');
ok(num(g.r4d) === g.total && g.respuesta.includes(FC.usd(g.total)), '«Saber cuánto puedo gastar»: el saldo final es el total');
ok(Object.keys(FC.OPCIONES).join() === 'tengo,pagos,gastar' && Object.values(FC.OPCIONES).every(o => o.problemas.length === 4), 'selector: tres opciones con 4 problemas cada una');

// ---------- 5) la página ----------
const html = leer('triangular/cursos/finanzas-con-ia.html');
const body = html.slice(html.indexOf('<body'));
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const sinComentarios = html.replace(/<!--[\s\S]*?-->/g, '');
const visible = main.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
ok(/<main id="main-content" class="kit[^"]*\blinea-tri\b[^"]*" data-kit>/.test(html), 'main con el kit y la línea ▲');
ok((html.match(/<h1\b/g) || []).length === 1 && /<h1[^>]*>[\s\S]*Finanzas[\s\S]*Con IA: 3 sábados para ver tu dinero claro\.[\s\S]*<\/h1>/.test(html), 'un solo H1: «Finanzas» + «Con IA: 3 sábados para ver tu dinero claro.»');
ok(!/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>/.test(body), 'sin <script> en línea en el body');
ok(/<script defer src="\/assets\/finanzas-con-ia\.js[^"]*">/.test(html), 'assets/finanzas-con-ia.js con defer');
ok(/Curso presencial · Valencia/.test(main) && /¿Qué quieres resolver\?/i.test(visible), 'portada: etiqueta y selector');
['Saber cuánto tengo', 'Cuadrar mis pagos', 'Saber cuánto puedo gastar'].forEach(o => ok(main.includes(o), 'selector: ' + o));
ok(/Ejemplo ilustrativo/.test(main), 'la maqueta dice «Ejemplo ilustrativo»');
['El 99%', 'El 1%', 'abrir una terminal', 'operador con superpoderes', 'Cero excepciones', 'Blindar mis Finanzas', 'Programa ejecutivo', 'auditoría', 'audita', 'asesoría financiera', 'asesor financiero', 'Odoo', 'Dynamics 365', 'Línea Hexagonal', 'Línea Triangular']
  .forEach(x => ok(!sinComentarios.toLowerCase().includes(x.toLowerCase()), 'no aparece «' + x + '»'));
ok(!/\$\s?270|\$\s?180|270 ?USD|180 ?USD/.test(html) && !/\/ejecutivos/.test(html), 'sin el bloque ejecutivo: ni $270, ni $180, ni /ejecutivos');
ok(/¿Eres directivo o quieres formar a tu equipo\?[\s\S]{0,80}<a href="\/hexagonal\/capacitacion"[^>]*>Mira la capacitación para empresas<\/a>/.test(main), 'línea a la capacitación para empresas');
ok(!/oct:vigente|curso-oct|data-ev-show/.test(html), 'sin restos de la cohorte vieja');

// sin JavaScript: estado sin fecha
ok(/<span id="cohorte-fechas"[^>]*>Próxima fecha por anunciar<\/span>/.test(main), 'sin JS: «Próxima fecha por anunciar»');
const ctas = [...main.matchAll(/<a [^>]*data-fc-cta[^>]*>[\s\S]*?<\/a>/g)].map(m => m[0]);
ok(ctas.length >= 3 && ctas.every(a => /Avísame de la próxima fecha/.test(a) && /data-evento="avisame_curso_finanzas"/.test(a) && /data-product="finanzas-con-ia"/.test(a)), 'sin JS: todos los botones del curso dicen «Avísame de la próxima fecha» (' + ctas.length + ')');
ok(ctas.every(a => /href="https:\/\/wa\.me\/584244125386\?text=Hola%20F%26V/.test(a)), 'botones a WhatsApp con «Hola F&V»');
ok(/<div[^>]*data-fc-contador hidden>/.test(main), 'sin JS: el contador va oculto');
ok(!/Reservar mi cupo/.test(main.replace(/<!--[\s\S]*?-->/g, "")), 'sin JS: no dice «Reservar mi cupo» (lo pone el JS si hay cohorte)');
ok(!/de (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) de 20\d\d/.test(visible), 'sin JS: no anuncia ninguna fecha');
// los valores por defecto del HTML son los de la fuente
[...main.matchAll(/data-fc="(\w+)"[^>]*>([^<]*)</g)].forEach(([, k, v]) => {
  if (sin[k] != null && typeof sin[k] !== 'object') ok(String(sin[k]) === v, 'por defecto ' + k + ' = «' + sin[k] + '» (hay «' + v + '»)');
});
[...main.matchAll(/data-fc-cuota="(\d)">([^<]*)</g)].forEach(([, i, v]) => ok(sin.cuotas[+i] === v, 'cuota ' + i + ' = ' + v));
ok(/divide tus bolívares entre la tasa BCV del día y súmale tus dólares y tus USDT/.test(visible) && /Contamos 1 USDT como 1 dólar/.test(visible), 'la calculadora explica la fórmula (Bs ÷ tasa + $ + USDT) y que 1 USDT = $1');

// calculadora: lo que se escribe no sale de la página
const calc = main.slice(main.indexOf('data-fc-calc'), main.indexOf('</form>', main.indexOf('data-fc-calc')));
ok(/data-fc-calc data-clarity-mask="true"/.test(main), 'calculadora enmascarada para Clarity');
ok(!/<input[^>]*\bname=/.test(calc) && /autocomplete="off"/.test(calc) && !/\baction=/.test(calc), 'campos sin name, sin autocompletar y el formulario sin action (no va a la URL)');
ok([...calc.matchAll(/<input[^>]*>/g)].every(m => /font-size|kit-num/.test(m[0])), 'campos con la clase del kit (16 px)');
const js = leer('assets/finanzas-con-ia.js');
ok(/KIT\.evento\('finanzas_calculadora'\)/.test(js), 'la calculadora manda un solo evento sin datos');
ok(!/KIT\.evento\([^)]*(?:dolares|bolivares|campos|valor|\bv\b)/.test(js), 'ningún evento lleva montos de la calculadora');
ok(!/history\.|location\.(?:hash|search)\s*=|localStorage|sessionStorage|wa\.me[^']*'\s*\+\s*(?:campos|v\.)/.test(js), 'los montos no van a la URL, al almacenamiento ni a WhatsApp');
ok(/a\.href = WA \+ encodeURIComponent\(E\.wa\)/.test(js), 'los enlaces de WhatsApp salen solo de eventos.js');

// FAQ visible = FAQPage
const faqVis = [...main.matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)].map(m => [m[1].trim(), m[2].replace(/<[^>]+>/g, '').trim()]);
const lds = [...html.matchAll(/<script type="application\/ld\+json">\n?([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
const faq = lds.find(l => l['@type'] === 'FAQPage');
const SIN_CONFIRMAR = ['¿Hay reembolso?', '¿Qué pasa si no se llena el grupo?', '¿Emiten factura?'];   // políticas pendientes del dueño: visibles, pero fuera del FAQPage
ok(faqVis.length === 5 && faq && faq.mainEntity.length === 2, 'FAQPage con las 2 preguntas confirmadas de las 5 visibles');
faq.mainEntity.forEach(q => ok(!SIN_CONFIRMAR.includes(q.name) && faqVis.some(f => f[0] === q.name && f[1] === q.acceptedAnswer.text), 'FAQPage = pregunta visible: ' + q.name));
['¿Hay reembolso?', '¿Qué pasa si no se llena el grupo?', '¿Emiten factura?', '¿Necesito saber de contabilidad o programación?', '¿Qué tengo que llevar?'].forEach(q => ok(faqVis.some(f => f[0] === q), 'pregunta: ' + q));
ok(lds.filter(l => l['@type'] === 'Course').length === 1, 'un JSON-LD de Course (el generado en el build)');

// SEO
const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
ok(title.length > 0 && title.length <= 75, 'title ≤ 75 (' + title.length + ')');
ok(desc.length >= 60 && desc.length <= 165, 'description 60–165 (' + desc.length + ')');
ok(/<link rel="canonical" href="https:\/\/www\.fvaigroup\.com\/triangular\/cursos\/finanzas-con-ia">/.test(html) && /property="og:title"/.test(html), 'canonical y Open Graph');
ok(/class="kit-js"|classList\.add\('kit-js'\)/.test(html.slice(0, html.indexOf('</head>'))), 'script del head que agrega kit-js');
ok(/rel="preload" as="font"[^>]*plusjakartasans/.test(html), 'Plus Jakarta Sans 800 precargada');

// ---------- 6) CSS en su bloque ----------
const css = leer('src/tailwind.css');
ok(css.includes('/* ===== finanzas-con-ia:base ===== */') && css.trimEnd().endsWith('/* ===== /finanzas-con-ia:base ===== */'), 'CSS en el bloque finanzas-con-ia:base al final de src/tailwind.css');

// metas y textos fijos del head = la fuente (eventos.js): si cambian precio o aforo, esto falla
{
  const cur = EV.EVENTOS.curso, precio = '$' + cur.precio.toFixed(2).replace('.', ',');
  const head = html.slice(0, html.indexOf('</head>'));
  const precios = [...head.matchAll(/\$\d+(?:[.,]\d+)?/g)].map(m => m[0]);
  ok(precios.every(x => x === precio), 'los precios del head son ' + precio + ' (eventos.js): ' + precios.join(' '));
  const aforos = [...head.matchAll(/(\d+) personas/g)].map(m => Number(m[1]));
  ok(aforos.every(x => x === cur.cuposTotales), 'el aforo del head es ' + cur.cuposTotales + ' (eventos.js)');
}

console.log('finanzas-con-ia: ' + n + ' comprobaciones correctas');
