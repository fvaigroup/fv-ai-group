// Pruebas de /contacto (rediseño con el kit, 21 dic 2026): node tests/contacto.test.js
// 1) Funciones puras de assets/contacto.js: el mensaje (tildes, «&», emojis, saltos de línea) y sus enlaces de WhatsApp y correo,
//    la conversión de ?interes= (valores viejos incluidos) y el horario con la hora de Venezuela.
// 2) La página: lo que no se puede romper (Cal.com, número, correo, anclas, medición, consentimiento), lo prohibido, «30 minutos», SEO.
const fs = require('fs');
const path = require('path');
const CT = require('../assets/contacto.js');

let n = 0;
function ok(c, m) { n++; if (!c) { console.error('✗ ' + m); process.exitCode = 1; } }
const igual = (a, b, m) => ok(a === b, m + ` (esperado ${JSON.stringify(b)}, salió ${JSON.stringify(a)})`);
const leer = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');

// ---------- 1. el mensaje: una sola función para vista previa, WhatsApp y correo
const d = { nombre: '  José Peña & Hijos 😀 ', negocio: 'Panadería «La Ñ»', interes: 'Cobranza', mensaje: 'Línea 1\r\nLínea 2 con 50 % & más\n' };
const msj = CT.mensaje(d);
igual(msj, 'Hola F&V, soy José Peña & Hijos 😀, de Panadería «La Ñ». Me interesa: Cobranza.\n\nLínea 1\nLínea 2 con 50 % & más', 'mensaje completo (recorta espacios, CRLF → LF)');
igual(CT.mensaje({}), 'Hola F&V, soy [su nombre]. Me interesa: Aún no estoy seguro.', 'mensaje vacío, trato de usted');
igual(CT.mensaje({ trato: 'tu' }), 'Hola F&V, soy [tu nombre]. Me interesa: Aún no estoy seguro.', 'mensaje vacío, trato de tú');
igual(CT.mensaje({ nombre: 'Ana', mensaje: '   ' }), 'Hola F&V, soy Ana. Me interesa: Aún no estoy seguro.', 'sin mensaje no hay párrafo vacío');
const wa = CT.waUrl(d);
ok(wa.startsWith('https://wa.me/584244125386?text='), 'WhatsApp al número de siempre');
igual(decodeURIComponent(wa.split('?text=')[1]), msj, 'WhatsApp lleva exactamente el mensaje de la vista previa');
ok(/%26/.test(wa) && !/&[^=]*=/.test(wa.split('?text=')[1]), 'el «&» va codificado (%26) y no corta el texto');
ok(/%0A%0A/.test(wa), 'los saltos de línea van como %0A');
ok(/%F0%9F%98%80/.test(wa), 'el emoji va codificado en UTF-8');
ok(/Pe%C3%B1a/.test(wa), 'las tildes y la ñ van codificadas en UTF-8');
const mail = CT.correoUrl(d);
ok(mail.startsWith('mailto:contacto@fvaigroup.com?subject='), 'correo a contacto@fvaigroup.com');
const qs = new URLSearchParams(mail.split('?')[1].replace(/\+/g, '%2B'));
igual(qs.get('subject'), 'Consulta desde fvaigroup.com: Cobranza', 'asunto del correo con el interés');
igual(qs.get('body'), msj, 'el correo lleva el mismo mensaje');

// ---------- 2. ?interes=
const TABLA = [
  ['Consultoría', 'Consultoría'], ['consultoria', 'Consultoría'], ['Revisión trimestral', 'Revisión trimestral'], ['Capacitación', 'Capacitación'],
  ['Delta Logística', 'Delta Logística'], ['delta logistica', 'Delta Logística'], ['Cobranza', 'Cobranza'], ['Páginas web', 'Páginas web'], ['Cursos', 'Cursos'],
  ['Aún no estoy seguro', 'Aún no estoy seguro'],
  // viejos
  ['formaciones', 'Capacitación'], ['Formación ejecutiva', 'Capacitación'], ['Programa ejecutivo', 'Capacitación'], ['⬡ Formación para su equipo', 'Capacitación'],
  ['Club', 'Cobranza'], ['Condominio', 'Cobranza'], ['Gym', 'Cobranza'], ['Software para clubes', 'Cobranza'], ['gimnasio', 'Cobranza'],
  ['Plan Arranque', 'Páginas web'], ['Presencia Catálogo', 'Páginas web'], ['Curso', 'Cursos'],
  // cualquier otro
  ['Asesor financiero', 'Aún no estoy seguro'], ['Express', 'Aún no estoy seguro'], ['Caja Clara', 'Aún no estoy seguro'], ['', 'Aún no estoy seguro'], [null, 'Aún no estoy seguro'],
  ['<script>alert(1)</script>', 'Aún no estoy seguro'],
];
for (const [v, e] of TABLA) igual(CT.convertirInteres(v), e, `?interes=${v}`);
igual(CT.grupoDe('Capacitación'), 'empresas', 'Capacitación es de empresas');
igual(CT.grupoDe('Cobranza'), 'negocios', 'Cobranza es de negocios');
igual(CT.grupoDe('Aún no estoy seguro'), '', 'Aún no estoy seguro no es de ningún grupo');

// ---------- 3. horario con la hora de Venezuela (UTC−4), no la del visitante
const caracas = s => new Date(s + '-04:00');
const HORAS = [
  ['2026-12-21T08:59:00', false, 'lunes 8:59'], ['2026-12-21T09:00:00', true, 'lunes 9:00'], ['2026-12-21T16:59:00', true, 'lunes 16:59'],
  ['2026-12-21T17:00:00', false, 'lunes 17:00'], ['2026-12-25T12:00:00', true, 'viernes 12:00'], ['2026-12-26T12:00:00', false, 'sábado 12:00'],
  ['2026-12-27T10:00:00', false, 'domingo 10:00'], ['2026-12-21T23:30:00', false, 'lunes 23:30 (martes 3:30 en UTC)'],
];
for (const [s, e, m] of HORAS) igual(CT.horario(caracas(s)).abierto, e, 'horario ' + m);
igual(CT.horario(new Date('2026-12-21T13:00:00Z')).abierto, true, 'lunes 13:00 UTC son las 9:00 en Caracas');

// ---------- 4. la página
const html = leer('contacto.html');
const main = (html.match(/<main id="main-content"[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '';
ok(main.length > 1000, 'contacto: se encuentra el <main>');
const head = (html.match(/<head>([\s\S]*?)<\/head>/) || [])[1] || '';
const sinComentarios = s => s.replace(/<!--[\s\S]*?-->/g, '');
const plano = s => sinComentarios(s).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const txt = plano(main);
const metas = [...head.matchAll(/<(?:title>([^<]*)<\/title|meta [^>]*content="([^"]*)")/g)].map(m => m[1] || m[2]).join(' · ');
const js = leer('assets/contacto.js');

// prohibido (texto visible, metas y textos del JS)
const PROHIBIDO = [
  [/auditor[ií]a|audita/i, '«auditoría» o «audita»'], [/asesor(ía|es)? financier[oa]/i, '«asesoría financiera» o «asesor financiero»'],
  [/Odoo|Dynamics/i, 'Odoo o Dynamics 365'], [/20 minutos/, '«20 minutos»'], [/Express/, 'Express'], [/en l[ií]nea/i, '«en línea»'],
  [/desde \$4,99|\$4\.99/, '«desde $4,99»'], [/Independientes|Ciclo completo|Supervisi[oó]n humana/, 'la franja vieja'],
  [/Plan Arranque|Caja Clara|Tablero Ejecutivo|Asistente IA|Formaci[oó]n ejecutiva|Programa ejecutivo/, 'productos viejos'],
];
for (const [re, m] of PROHIBIDO) {
  ok(!re.test(txt), 'contacto (texto): ' + m);
  ok(!re.test(metas), 'contacto (metas): ' + m);
  ok(!re.test(js.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/\[\/\^[^\]]*\]|\/[^/\n]*\/[gimsuy]*,/g, '')), 'contacto.js: ' + m);
}
ok(!/href="\/productos/.test(main), 'sin enlaces a /productos');
ok(!/href="\/(club|condominio|gym)"/.test(main), 'sin enlaces al software viejo');
ok(/href="\/triangular\/cobranza"/.test(main), 'el software de clubes, condominios y gimnasios lleva a /triangular/cobranza');

// 30 minutos en todas partes
ok(/30 minutos/.test(head.match(/<title>[^<]*<\/title>/)[0]), 'título con 30 minutos');
ok(/30 minutos/.test((head.match(/name="description" content="([^"]*)"/) || [])[1]), 'descripción con 30 minutos');
ok(/<iframe[^>]*title="[^"]*30 minutos[^"]*"/.test(main), 'título del iframe con 30 minutos');
ok(/diagn%C3%B3stico%20gratis%20de%2030%20minutos|diagnóstico gratis de 30 minutos/.test(js), 'respaldo del calendario con 30 minutos');

// portada
ok(/<h1[\s\S]*?Hablemos[\s\S]*?Elija cómo empezar\. Respondemos el mismo día\.[\s\S]*?<\/h1>/.test(main), 'H1 «Hablemos» + titular');
igual((html.match(/<h1\b/g) || []).length, 1, 'un solo H1');
ok(/De lunes a viernes, de 9:00 a 17:00\. Fuera de ese horario le atiende Luci y le escribimos el siguiente día hábil\./.test(txt), 'lead con el horario');
ok(/data-ct-horario-estado/.test(main) && /Lunes a viernes, de 9:00 a 17:00/.test(txt), 'indicador de horario (sin JS: solo el horario)');
ok(/Estamos en horario de respuesta/.test(js) && /Fuera de horario: le escribimos el siguiente día hábil/.test(js), 'textos del indicador');
ok(/America\/Caracas/.test(js), 'el horario usa la hora de Caracas');
for (const o of ['Una gerencia o junta directiva', 'Yo, es mi negocio', 'No estoy seguro']) ok(main.includes(o), 'selector: ' + o);
ok(/¿Quién decide en su organización\?/.test(txt), 'pregunta del selector');
ok(/Ejemplo ilustrativo/.test(txt), 'la conversación dice «Ejemplo ilustrativo»');
ok(/¿Son más de 20 personas\?/.test(txt) && /varias sedes o junta directiva/.test(txt), '«No estoy seguro»: las dos preguntas');

// las dos puertas
ok(/<section id="agenda"[^>]*>[\s\S]*Agende su diagnóstico gratis de 30 minutos/.test(main), 'puerta de empresas con id="agenda"');
ok(main.indexOf('id="agenda"') < main.indexOf('id="negocios"'), 'Hexagonal primero en el HTML');
ok(/id="cal-frame"[^>]*data-src="https:\/\/cal\.com\/f-v-ai-group\/contacto"/.test(main), 'Cal.com diferido (data-src)');
ok(/id="cal-skeleton"/.test(main), 'esqueleto del calendario');
ok(/\.ct-cal \{[^}]*height: 640px/.test(leer('src/tailwind.css')), 'alto del calendario reservado (sin saltos)');
ok(/\}, 8000\);/.test(js) && /agenda_respaldo_whatsapp/.test(js), 'respaldo por WhatsApp a los 8 s');
ok(/href="https:\/\/cal\.com\/f-v-ai-group\/contacto" target="_blank"/.test(main), 'enlace para abrir el calendario en otra pestaña');
ok(/Después: la consultoría/.test(txt) && /href="\/hexagonal\/consultoria"/.test(main), '«Después: la consultoría»');
ok(/Escríbenos y te decimos qué te sirve/.test(txt), 'puerta de negocios');
for (const a of ['Cobranza', 'Delta Logística', 'Páginas web', 'Cursos']) ok(new RegExp('class="ct-atajo"[^>]*>' + a + '<').test(main), 'atajo: ' + a);
ok(/href="\/triangular"/.test(main), 'enlace a /triangular');

// formulario
ok(/Déjenos sus datos y le armamos el mensaje\./.test(txt), 'título del formulario');
ok(/Nada se envía hasta que usted toque Enviar en WhatsApp\./.test(txt), 'nota «Nada se envía…»');
const sel = (main.match(/<select[^>]*id="interes"[\s\S]*?<\/select>/) || [''])[0];
ok(/<optgroup label="Para empresas"[\s\S]*Consultoría[\s\S]*Revisión trimestral[\s\S]*Capacitación[\s\S]*<\/optgroup>/.test(sel), 'grupo «Para empresas»');
ok(/<optgroup label="Para negocios pequeños"[\s\S]*Delta Logística[\s\S]*Cobranza[\s\S]*Páginas web[\s\S]*Cursos[\s\S]*<\/optgroup>/.test(sel), 'grupo «Para negocios pequeños»');
ok(/value="Aún no estoy seguro" selected/.test(sel), '«Aún no estoy seguro» elegido por defecto');
igual((sel.match(/<option\b/g) || []).length, 8, 'ocho opciones (las viejas, fuera)');
ok(/id="consent"[^>]*required/.test(main) && /id="err-consent"/.test(main) && /id="err-nombre"/.test(main), 'consentimiento obligatorio y mensajes de error');
ok(/id="mailto-alt"/.test(main), 'alternativa por correo');
ok(/textContent/.test(js) && !/innerHTML\s*=\s*[^'"]*(nombre|mensaje|negocio)/.test(js), 'lo del visitante entra con textContent');
ok(/location\.href\s*=/.test(js), 'respaldo si el navegador bloquea la ventana de WhatsApp');
ok(/data-ct-copiar="\+58 424 412 5386"/.test(main) && /data-ct-copiar="contacto@fvaigroup\.com"/.test(main) && /aria-live="polite" data-ct-anuncio/.test(main), 'botones de copiar con aviso a lectores de pantalla');

// no se puede romper
ok((main.match(/wa\.me\/584244125386/g) || []).length >= 4 && !/wa\.me\/(?!584244125386)/.test(html), 'número 584244125386');
ok(/contacto@fvaigroup\.com/.test(txt), 'correo visible');
for (const id of ['agenda', 'formulario', 'mapa']) ok(new RegExp(`id="${id}"`).test(main), 'ancla #' + id);
ok(/'whatsapp_click'/.test(js) && /'generate_lead'/.test(js), 'eventos whatsapp_click y generate_lead');
ok(!/gtag\([^)]*(nombre|mensaje|negocio)\b/.test(js), 'a la analítica no va el nombre ni el mensaje');
ok(/Edificio Torre Trébol/.test(txt) && /estacionamiento gratuito/i.test(txt) && /maps\.app\.goo\.gl/.test(main), 'dirección, estacionamiento y Google Maps');

// preguntas
ok(/En dólares a la tasa BCV del día\. Puede pagar por Pago Móvil, transferencia, Zelle o USDT\./.test(txt), '¿Cómo se paga?');
ok(/apps de Delta desde \$30 al mes y páginas web desde \$10 al mes/.test(txt), 'negocios pequeños: Delta desde $30 y páginas desde $10');
igual((main.match(/<details\b/g) || []).length, 4, 'cuatro preguntas');

// scripts: sin JS en línea en el cuerpo, con el kit
const cuerpo = html.slice(html.indexOf('<body'));
igual((cuerpo.match(/<script>/g) || []).length, 0, 'sin <script> en línea en el cuerpo');
for (const s of ['kit', 'kit-vuelo', 'kit-escena', 'contacto', 'luci', 'medicion']) ok(cuerpo.includes(`<script defer src="/assets/${s}.js"></script>`), 'carga ' + s + '.js');
ok(cuerpo.indexOf('/assets/kit.js') < cuerpo.indexOf('/assets/contacto.js'), 'kit.js antes de contacto.js');

// SEO
const t = (head.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
ok(t.length <= 75, 'título ≤ 75 caracteres');
const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
const nodos = ld.flatMap(x => x['@graph'] || [x]);
ok(nodos.some(x => x['@type'] === 'ContactPage'), 'JSON-LD ContactPage');
const neg = nodos.find(x => x['@type'] === 'ProfessionalService');
ok(neg && neg.telephone === '+58-424-412-5386' && neg.email === 'contacto@fvaigroup.com' && /Torre Trébol/.test(neg.address.streetAddress), 'JSON-LD negocio local con datos visibles');
const faq = nodos.find(x => x['@type'] === 'FAQPage');
ok(faq && faq.mainEntity.length === 4 && faq.mainEntity.every(q => main.includes('<summary>' + q.name + '</summary>')), 'FAQPage solo con las preguntas visibles');

console.log(`contacto: ${n} comprobaciones${process.exitCode ? ' (con fallos)' : ' OK'}`);
