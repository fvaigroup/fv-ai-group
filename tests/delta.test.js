// Pruebas de /triangular/delta (21 dic 2026, encargo de Ricardo: ayudar a elegir la app de Delta): node tests/delta.test.js
// Mensaje de «Arma tu Delta» (lista, estados, Logística con su precio de assets/logistica-calc.js, sin total, «Hola F&V»), textos prohibidos,
// un H1, Cont App y Dist App «Próximamente» con los mismos mensajes de sus páginas, sin inicio de sesión único, precios del HTML = fuente.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const RAIZ = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8').replace(/\r\n/g, '\n');
const DL = require('../assets/delta.js');
const LOGC = require('../assets/logistica-calc.js');
const PLANES = LOGC.PLANES;

let n = 0;
function ok(c, m) { n++; assert.ok(c, m); }
const visible = h => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const usd = v => '$' + v;

// ---------- 1) Mensaje de «Arma tu Delta» (función pura) ----------
const todas = DL.APPS.map(a => a.id);
ok(todas.join(',') === 'cobranza,logistica,cont-app,dist-app', 'las cuatro apps en orden');
ok(DL.APPS.filter(a => a.estado === 'pronto').map(a => a.id).join(',') === 'cont-app,dist-app', 'solo Cont App y Dist App están «Próximamente»');
const vacio = DL.mensaje([], PLANES);
ok(vacio === 'Hola F&V, quiero saber qué app de Delta me sirve.', 'sin apps marcadas: mensaje general');
const m4 = DL.mensaje(todas, PLANES);
ok(/^Hola F&V/.test(m4) && /^Hola F&V/.test(vacio), 'el mensaje empieza con «Hola F&V»');
ok(['Cobranza', 'Delta Logística', 'Cont App', 'Dist App'].every(t => m4.includes('• ' + t + ':')), 'el mensaje lista cada app marcada');
ok(/Cont App: avísame cuando esté listo/.test(m4) && /Dist App: avísame cuando esté listo/.test(m4), 'Cont App y Dist App piden aviso con el mismo «Avísame cuando esté listo» de sus botones');
ok(m4.includes('Delta Logística: desde ' + usd(PLANES[0].base) + ' al mes'), 'Logística con su precio desde la fuente (' + usd(PLANES[0].base) + ')');
ok(/Cobranza: quiero ver el precio en la demo/.test(m4), 'Cobranza: precio en la demo');
ok(!/total|suma/i.test(m4) && (m4.match(/\$\d+/g) || []).length === 1, 'sin total: el único monto es el de Logística');
ok(DL.mensaje(['dist-app', 'cobranza'], PLANES).indexOf('Cobranza') < DL.mensaje(['dist-app', 'cobranza'], PLANES).indexOf('Dist App'), 'el orden del mensaje es el de las apps, no el de los clics');
ok(/con esta app:/.test(DL.mensaje(['logistica'], PLANES)) && /con estas apps:/.test(m4), 'singular y plural');
ok(!DL.mensaje(['cobranza', 'inventada'], PLANES).includes('inventada'), 'ignora valores que no son apps');
ok(DL.mensaje(['logistica'], null).includes('precio publicado en su página'), 'sin la fuente de precios no inventa un monto');
ok(decodeURIComponent(DL.waUrl(todas, PLANES).split('text=')[1]) === m4 && DL.waUrl([], PLANES).startsWith('https://wa.me/584244125386?text='), 'waUrl lleva el mismo mensaje al número de F&V');
ok(DL.precioTexto('logistica', PLANES) === PLANES.map(p => p.nombre + ' ' + usd(p.base)).slice(0, -1).join(', ') + ' o ' + PLANES[2].nombre + ' ' + usd(PLANES[2].base) + ' al mes', 'precio de Logística: los tres planes de la fuente');
ok(DL.precioTexto('cobranza', PLANES) === 'Precio en tu demo' && DL.precioTexto('cont-app', PLANES) === 'Próximamente' && DL.precioTexto('dist-app', PLANES) === 'Próximamente', 'estados de precio del resto');
[m4, vacio].concat(DL.APPS.map(a => a.resuelve)).forEach(t => ok(!/L[íi]nea (Triangular|Hexagonal)/.test(t), 'el mensaje no dice «Línea Triangular»'));

// ---------- 2) La página ----------
const html = leer('triangular/delta.html');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const txt = visible(main);
const metas = (html.match(/<title>[^<]*<\/title>|<meta [^>]*content="[^"]*"/g) || []).join(' ');
const js = leer('assets/delta.js');
ok(/<main id="main-content" class="kit dl linea-tri" data-kit>/.test(html), '<main> con el kit en verde y morado');
ok(/<script>document\.documentElement\.classList\.add\('kit-js'\)<\/script>/.test(html.slice(0, html.indexOf('</head>'))), 'kit-js en el head');
ok(/rel="preload" as="font"[^>]*plusjakartasans/.test(html), 'Plus Jakarta Sans 800 precargada');
const PROHIBIDOS = [/auditor[íi]a/i, /\baudita/i, /asesor[íi]a financiera/i, /asesor financiero/i, /\bOdoo\b/i, /Dynamics 365/i, /L[íi]nea (Triangular|Hexagonal)/i];
PROHIBIDOS.forEach(re => { ok(!re.test(txt) && !re.test(metas), 'sin ' + re.source); ok(!re.test(js), 'delta.js sin ' + re.source); });
ok(!/\busted\b/i.test(txt), 'trato de «tú»');
ok((html.match(/<h1\b/g) || []).length === 1 && /<span class="kit-marca kit-grad" style="--kit-letras:5">Delta<\/span><span class="kit-titular">Todas las apps de tu negocio, hechas para trabajar juntas\.<\/span><\/h1>/.test(main), 'un solo H1 con DELTA y el titular');
ok(txt.includes('Delta es la familia de apps de F&V AI Group. Empiezas con la que tu negocio necesita hoy y sumas otra cuando crezca.'), 'conserva el párrafo de portada');
const ids = [...main.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]);
// capas (M20), esencial y antes-despues (M27) dependen de su interruptor en data/mejoras.json
ok(ids.filter(i => !['capas', 'esencial', 'antes-despues'].includes(i)).join(',') === 'portada,problema,apps,arma,como-empiezas,preguntas,cierre', 'secciones en orden (' + ids.join(',') + ')');
ok(['cobranza', 'logistica', 'cont-app', 'dist-app'].every(i => main.includes('<article id="' + i + '"')), 'un bloque por app');
ok((main.match(/data-kit-sel="/g) || []).length === 4 && (main.match(/data-kit-sel-panel="/g) || []).length === 5, 'selector de 4 opciones (+ inicio sin elegir)');
['Los cobros del mes', 'Los viajes de mis camiones', 'Las facturas y cuentas', 'Los pedidos y el almacén', '¿Qué llevas hoy en cuaderno o Excel?'].forEach(t => ok(txt.includes(t), 'selector: «' + t + '»'));
['/triangular/cobranza', '/triangular/delta/logistica', '/triangular/cont-app', '/triangular/dist-app', '/triangular'].forEach(u => ok(main.includes('href="' + u + '"'), 'enlace a ' + u));
['delta_app_cobranza', 'delta_app_logistica', 'delta_app_cont_app', 'delta_app_dist_app', 'delta_volver'].forEach(e => ok(main.includes('data-evento="' + e + '"'), 'conserva el evento ' + e));
ok(/evento: 'delta_cuaderno'/.test(js) && /KIT\.evento\('delta_arma'/.test(js), 'eventos del selector y de «Arma tu Delta»');

// Cont App y Dist App: «Próximamente» visible y el mismo «Avísame» de sus páginas
[['cont-app', 'Cont App'], ['dist-app', 'Dist App']].forEach(([id, nombre]) => {
  const art = main.slice(main.indexOf('<article id="' + id + '"'), main.indexOf('</article>', main.indexOf('<article id="' + id + '"')));
  ok(/dl-estado-pronto">Próximamente</.test(art) && /dl-app-pronto/.test(art), nombre + ': rótulo «Próximamente» y bloque apagado');
  const suya = leer('triangular/' + id + '.html');
  const avisa = (suya.match(/href="(https:\/\/wa\.me\/[^"]+)"[^>]*>Avísame cuando esté listo</) || [])[1];
  ok(avisa && art.includes('href="' + avisa + '"') && /Avísame cuando esté listo<\/a>/.test(art), nombre + ': «Avísame cuando esté listo» con el mismo mensaje de su página');
  ok(!/Pide tu demo/.test(art), nombre + ': no ofrece demo');
});
ok(!/inicio de sesi[óo]n [úu]nico|un solo (usuario|inicio de sesi[óo]n|acceso)|misma (cuenta|contrase[ñn]a)|single sign|\bSSO\b|se pasan solos|pasan solos de una app|sincroniza/i.test(txt + js), 'sin inicio de sesión único ni datos que pasan solos entre apps');

// WhatsApp: todos empiezan con «Hola F&V» y van al número de F&V
for (const m of main.matchAll(/https:\/\/wa\.me\/(\d+)\?text=([^"]+)/g)) {
  const t = decodeURIComponent(m[2]);
  ok(m[1] === '584244125386' && /^Hola F&V/.test(t), 'WhatsApp con «Hola F&V»: ' + t.slice(0, 40));
}
ok(/wa: 'Hola F&V, quiero saber de Cont App'/.test(js) && /wa: 'Hola F&V, quiero saber de Dist App'/.test(js), 'el selector usa los mismos mensajes de Cont App y Dist App');

// Precios: los del HTML son los de la fuente; ningún otro monto en el HTML
for (const m of main.matchAll(/data-dl-precio="([BIA])">\$(\d+)</g)) ok(+m[2] === PLANES.find(p => p.k === m[1]).base, 'precio ' + m[1] + ' del HTML = fuente');
ok(require('../scripts/mejoras').leerInterruptores().M27 || /data-kit-cuenta="(\d+)"[^>]*aria-hidden="true">\1<\/span><span class="kit-cifra-u" aria-hidden="true">al mes/.test(main) && main.includes('data-kit-cuenta="' + PLANES[0].base + '"'), 'cifra «desde $… al mes» = Básico de la fuente');
const montos = [...new Set(txt.match(/\$\d+/g) || [])];
ok(montos.every(x => PLANES.some(p => usd(p.base) === x)), 'solo precios de Logística en el HTML (' + montos.join(',') + ')');
ok(/window\.LOG_PLANES = API/.test(leer('assets/logistica-calc.js')), 'logistica-calc.js expone sus precios a otras páginas');
ok(/12 meses por el precio de 10/.test(txt) && /12 meses por el precio de 10/.test(leer('triangular/delta/logistica.html')), 'anual de Logística: 12 meses por el precio de 10 (como su página)');

// Preguntas: las cuatro visibles = FAQPage
const faqLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])).find(o => o['@type'] === 'FAQPage');
const qs = [...main.matchAll(/<summary>([^<]+)<\/summary><p>([\s\S]*?)<\/p>/g)].map(m => [m[1], m[2].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim()]);
ok(qs.map(q => q[0]).join('|') === '¿Puedo usar una sola app?|¿Cuánto cuesta?|¿Tengo que descargar algo?|¿Cuándo salen Cont App y Dist App?', 'las cuatro preguntas del encargo');
ok(faqLd.mainEntity.length === qs.length && faqLd.mainEntity.every((q, i) => q.name === qs[i][0] && q.acceptedAnswer.text === qs[i][1]), 'FAQPage = preguntas visibles');
ok(!/\b(20\d\d|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/i.test(qs[3][1]), 'sin fecha para Cont App y Dist App');

// SEO
const titulo = (html.match(/<title>([^<]*)<\/title>/) || [])[1].replace(/&amp;/g, '&');
const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1].replace(/&amp;/g, '&');
ok(titulo.length <= 75 && desc.length >= 60 && desc.length <= 165, 'título y descripción con largo útil');
ok(/<link rel="canonical" href="https:\/\/www\.fvaigroup\.com\/triangular\/delta">/.test(html) && /og:url" content="https:\/\/www\.fvaigroup\.com\/triangular\/delta"/.test(html), 'canonical y OG propios');

// Ejemplos: solo los escribe el JS, rotulados
ok((main.match(/Ejemplo ilustrativo/g) || []).length >= 5, 'maquetas rotuladas «Ejemplo ilustrativo»');
ok(!/data-ej="[^"]+">[^<\s]/.test(main), 'el HTML no trae datos de ejemplo (los escribe el JS)');

// Rendimiento y kit: solo los efectos que se usan, con defer y en orden; nada de JS en línea en el body
const cuerpo = html.slice(html.indexOf('<body'));
ok(!/<script>(?!\s*<\/script>)/.test(cuerpo.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')), 'sin JS en línea en el body');
['kit', 'kit-vuelo', 'kit-escena', 'kit-antes', 'logistica-calc', 'delta'].filter(k => k !== 'kit-antes' || !require('../scripts/mejoras').leerInterruptores().M27).reduce((prev, k) => {
  const i = html.indexOf('<script defer src="/assets/' + k + '.js"></script>');
  ok(i > prev, 'carga assets/' + k + '.js con defer y en orden'); return i;
}, -1);
ok(!/assets\/(kit-constelacion|kit-tiempo|kit-volteo|kit-tablero|kit-pestanas|bcv)\.js/.test(html) && !/data-kit-constelacion/.test(html), 'no carga efectos que no usa');
ok(!/#00FFFF|#FF8C00|0, ?255, ?255|255, ?140, ?0/i.test(main + (leer('src/tailwind.css').match(/\/\* ===== delta:base ===== \*\/[\s\S]*?\/\* ===== \/delta:base ===== \*\//) || [''])[0]), 'sin cian ni naranja');

{ const h = fs.readFileSync(path.join(__dirname, '..', 'triangular/delta.html'), 'utf8'); ok((h.match(/<!DOCTYPE/gi) || []).length === 1 && (h.match(/^<head>/gm) || []).length === 1, 'un solo DOCTYPE y un solo <head>'); }

console.log('delta: ' + n + ' comprobaciones correctas');
