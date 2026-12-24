// Pruebas de /hexagonal y /triangular (rediseño del 21 dic 2026, encargo de Ricardo): node tests/hexagonal.test.js
// Cada línea con sus reglas: Hexagonal = usted, cian/naranja, sin precios; Triangular = tú, verde/morado, precios publicados.
// En ninguna: auditoría, asesoría/asesor financiero, Odoo ni Dynamics. Componentes compartidos con /nosotros (assets/kit*.js) y con el inicio
// (partials/figura-*.html y assets/figuras.js). Header, footer, Luci y el botón de volver arriba quedan fuera de la revisión de colores.
const fs = require('fs');
const path = require('path');

let n = 0;
function ok(c, m) { n++; if (!c) { console.error('✗ ' + m); process.exitCode = 1; } }
const leer = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
const sinComentarios = s => s.replace(/<!--[\s\S]*?-->/g, '');
const plano = s => sinComentarios(s).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const css = leer('src/tailwind.css');
const bloque = k => ((css.match(new RegExp('/\\* ===== ' + k + ' ===== \\*/([\\s\\S]*?)/\\* ===== /' + k + ' ===== \\*/')) || [])[1] || '');

function pagina(f) {
  const html = leer(f);
  const main = (html.match(/<main id="main-content"[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '';
  const head = (html.match(/<head>([\s\S]*?)<\/head>/) || [])[1] || '';
  const metas = [...head.matchAll(/<(?:title>([^<]*)<\/title|meta [^>]*content="([^"]*)")/g)].map(m => m[1] || m[2]).join(' · ');
  const ld = (head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1];
  return { html, main, txt: plano(main), metas, ld };
}
const TODAS = [[/auditor[ií]a|audita/i, '«auditoría» o «audita»'], [/asesor[ií]a financiera|asesor financiero/i, '«asesoría/asesor financiero»'], [/Odoo|Dynamics/i, 'Odoo o Dynamics 365']];
const VERDE_MORADO = /#4ade80|#a855f7|74, ?222, ?128|168, ?85, ?247|fv-tri(Green|Purple)|\blinea-tri\b|\bfx-tri\b/i;
const CIAN_NARANJA = /#00FFFF|#FF8C00|#00CCFF|0, ?255, ?255|255, ?140, ?0|fv-(cyan|orange)|\blinea-hex\b/i;

// =========================================================== /hexagonal (segundo encargo del 21 dic 2026: patrones de Cobranza y Logística con el kit)
{
  const p = pagina('hexagonal.html');
  const calc = (p.main.match(/<section id="calculadora"[\s\S]*?<\/section>/) || [''])[0];
  const sinCalc = plano(p.main.replace(calc, ''));
  ok(p.main.length > 2000, 'hexagonal: se encuentra el <main>');
  TODAS.concat([[/\b(tú|tu|tus|te|ti|contigo)\b/i, 'trato de «tú»']]).forEach(([re, que]) => {
    ok(!re.test(p.txt), 'hexagonal (texto visible): sin ' + que + (re.test(p.txt) ? ' → «' + p.txt.match(re)[0] + '»' : ''));
    ok(!re.test(p.metas), 'hexagonal (título y metas): sin ' + que);
  });
  const PRECIO = /\$|\bUSD\b|US\$|Bs\.?\s?\d|\b\d+,99\b/;
  ok(!PRECIO.test(sinCalc) && !PRECIO.test(p.metas), 'hexagonal: sin precios fuera de la calculadora' + (PRECIO.test(sinCalc) ? ' → «' + sinCalc.match(PRECIO)[0] + '»' : ''));
  ok(/data-sin-precios-excepcion="calculadora"/.test(calc), 'hexagonal: la calculadora marcada como excepción');
  [TODAS[0][0], TODAS[1][0], TODAS[2][0], /\b(tú|tus|contigo)\b/].forEach(re => ok(!re.test(leer('assets/hexagonal.js')) && !re.test(leer('assets/hexagonal-calc.js')), 'hexagonal (JS): sin ' + re.source));
  ok(!VERDE_MORADO.test(p.main) && !VERDE_MORADO.test(bloque('hexagonal:base') + bloque('hexagonal:lados')) && !VERDE_MORADO.test(leer('assets/hexagonal.js')), 'hexagonal: sin verde ni morado');
  ok(/<main id="main-content" class="kit linea-hex" data-kit>/.test(p.html), 'hexagonal: <main> con el kit en cian y naranja');
  const ids = [...p.main.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]);
  ok(ids.filter(i => i !== 'antes-despues').join(',') === 'portada,esencial,problema,lados,como-trabajamos,plan,calculadora,servicios,preguntas,cierre', 'hexagonal: secciones en el orden del encargo (' + ids.join(',') + ')');
  ok((p.main.match(/<h1\b/g) || []).length === 1 && /<span class="kit-marca kit-grad" style="--kit-letras:9">Hexagonal<\/span><span class="kit-titular">Su empresa vista desde 6 lados\.<\/span><\/h1>/.test(p.main), 'hexagonal: un solo H1 con «HEXAGONAL» y el titular');
  [
    'Línea para empresas e instituciones', 'Consultoría estratégica con inteligencia artificial para empresas e instituciones con varias áreas, sedes o junta directiva.',
    '¿Qué organización dirige?', 'Empresa', 'Club social', 'Colegio', 'Clínica', 'Condominios',
    'Agende su diagnóstico gratis de 30 min', 'Escribir por WhatsApp', '¿Le suena familiar?', 'Qué analizamos en su empresa.',
    'Diagnóstico gratis', 'Consultoría', 'Revisión trimestral', 'Capacitación',
    'El análisis de los 6 lados de su empresa, con plan de acción y sesión de trabajo con la gerencia.', 'Ver la consultoría',
    'Cada tres meses revisamos los avances del plan y ajustamos el rumbo.',
    'Talleres prácticos de inteligencia artificial para equipos directivos y operativos, en su sede.', 'Ver la capacitación',
    'Cálculo aproximado con la variación que usted indique. No es una predicción ni una recomendación financiera.',
    '¿Cuánto cuesta?', 'Depende del alcance. Se lo damos después del diagnóstico gratis de 30 minutos, por escrito y sin compromiso.',
    '¿En qué moneda se paga?', 'En dólares, a la tasa BCV del día. Le damos las formas de pago por WhatsApp.',
    '¿Quién hace el trabajo?', 'Sin subcontratistas', '¿Y si mi negocio es pequeño?'
  ].forEach(t => ok(p.txt.includes(t), 'hexagonal: texto «' + t.slice(0, 60) + '»'));
  ok((p.main.match(/data-kit-sel="/g) || []).length === 5 && /aria-pressed="true"[^>]*data-kit-sel="empresa"|data-kit-sel="empresa"[^>]*aria-pressed="true"/.test(p.main), 'hexagonal: selector de 5 organizaciones, «Empresa» elegida');
  ok((p.main.match(/href="\/contacto#agenda"/g) || []).length >= 2, 'hexagonal: botones de diagnóstico a /contacto#agenda');
  ok(/href="\/hexagonal\/consultoria"/.test(p.main) && /href="\/hexagonal\/capacitacion"/.test(p.main) && /href="\/triangular"/.test(p.main) && /href="\/nosotros"/.test(p.main), 'hexagonal: enlaces a consultoría, capacitación, /triangular y /nosotros');
  // 22 dic 2026 (encargo de Ricardo): el inicio ya no tiene un WhatsApp por servicio (la tarjeta Hexagonal lleva uno solo); se compara con el mensaje que tenía
  const waInicio = 'Hola F&V, vi la Revisión trimestral en la web y quiero saber más.';
  const wa = [...p.main.matchAll(/wa\.me\/584244125386\?text=([^"]+)/g)].map(m => decodeURIComponent(m[1]));
  ok(wa.includes(waInicio), 'hexagonal: Revisión trimestral con el mismo WhatsApp que tenía el inicio');
  ok(wa.every(t => /^Hola F&V/.test(t)), 'hexagonal: los WhatsApp empiezan con «Hola F&V»');
  // medición
  ['data-evento', 'data-cta', 'data-product'].forEach(a => ok((p.main.match(new RegExp(a + '="', 'g')) || []).length >= 3, 'hexagonal: botones con ' + a));
  // maquetas: rotuladas, ocultas a lectores y sin JS
  ok((p.main.match(/Ejemplo ilustrativo/g) || []).length >= 2, 'hexagonal: maquetas con «Ejemplo ilustrativo»');
  ok(/class="kit-maq hxm kit-maqueta"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*class="kit-maq hxm/.test(p.main) || /hxm[^"]*"[^>]*aria-hidden="true"/.test(p.main), 'hexagonal: la maqueta de portada con aria-hidden');
  ok(require('../scripts/mejoras').leerInterruptores().M27 || /<input[^>]*type="range"[^>]*data-kit-antes-rango|data-kit-antes-rango[^>]*type="range"/.test(p.main) && /class="kit-dos/.test(p.main), 'hexagonal: comparador con input range y respaldo sin JS');
  ok(/data-kit-tiempo/.test(p.main) && /kit-tiempo-doc/.test(p.main), 'hexagonal: línea de tiempo sobre un documento (no un teléfono)');
  ok(/data-kit-tablero\b/.test(p.main) && /data-kit-tablero-resp/.test(p.main), 'hexagonal: tablero del plan con respaldo legible');
  // hexágono: el mismo del inicio
  const parcial = leer('partials/figura-hex.html').trim();
  ok(p.main.includes(parcial) && /<!-- figura:inicio forma="hex"/.test(p.main), 'hexagonal: el hexágono es el mismo del inicio (partials/figura-hex.html)');
  ['Mercado y sector', 'Competencia', 'Clientes y ventas', 'Números y control', 'Procesos y tecnología', 'Estrategia'].forEach((l, i) =>
    ok(new RegExp('aria-label="' + (i + 1) + '\\. ' + l + '" data-lado="' + i + '"').test(p.main), 'hexagonal: lado ' + (i + 1) + ' «' + l + '» con nombre accesible'));
  ok(/abrir: 0/.test(leer('assets/hexagonal.js')), 'hexagonal: el lado 1 abierto al cargar');
  // scripts: solo los que usa, con defer y en orden; nada de fx*
  ['kit', 'kit-vuelo', 'kit-constelacion', 'kit-escena', 'kit-antes', 'kit-tiempo', 'kit-tablero', 'figuras', 'hexagonal', 'hexagonal-calc'].filter(k => k !== 'kit-antes' || !require('../scripts/mejoras').leerInterruptores().M27).reduce((prev, k) => {
    const i = p.html.indexOf('<script defer src="/assets/' + k + '.js"></script>');
    ok(i > prev, 'hexagonal: carga assets/' + k + '.js (con defer y en orden)');
    return i;
  }, 0);
  ok(!/assets\/(fx[.-]|kit-pestanas|kit-volteo)/.test(p.html), 'hexagonal: no carga efectos que no usa');
  ok(/data-kit-constelacion data-kit-colores="0,255,255\|255,140,0"/.test(p.main), 'hexagonal: constelación cian y naranja (solo en la portada)');
  ok((p.main.match(/data-kit-constelacion/g) || []).length === 1, 'hexagonal: una sola constelación');
  ok(/<path id="firefly-path"/.test(p.main) && /stop-color="#00FFFF"[\s\S]*stop-color="#FF8C00"/.test(p.main.slice(0, p.main.indexOf('</svg>'))), 'hexagonal: vuelo de la luciérnaga con estela cian → naranja');
  // título, meta y JSON-LD
  ok(/<title>[^<]*Hexagonal[^<]*<\/title>/.test(p.html) && /consultor[ií]a/i.test(p.metas) && !/Línea Hexagonal/.test(p.metas), 'hexagonal: título y meta descripción nuevos (sin «Línea Hexagonal»)');
  const lds = [...p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => { try { return JSON.parse(m[1]); } catch (e) { return null; } });
  const web = lds.find(x => x && x['@type'] === 'WebPage'), faq = lds.find(x => x && x['@type'] === 'FAQPage');
  ok(web && web.mainEntity.itemListElement.map(x => x.item.name).join(',') === 'Consultoría,Revisión trimestral,Capacitación', 'hexagonal: JSON-LD con los 3 servicios');
  ok(faq && faq.mainEntity.length === 4 && faq.mainEntity.every(q => p.txt.includes(q.name)), 'hexagonal: FAQPage con las 4 preguntas visibles');
  ok(!/"price"|"offers"/.test(p.html.match(/<head>[\s\S]*<\/head>/)[0]), 'hexagonal: JSON-LD sin precios');
  // calculadora (fórmula del encargo)
  const c = require('../assets/hexagonal-calc.js');
  ok(c.calcular(10000, 15, 0.10).perdida === 465, 'hexagonal: calculadora $10.000, 15 días, 10 % → $465 (da ' + c.calcular(10000, 15, 0.10).perdida + ')');
  ok(c.calcular(10000, 30, 0.10).perdida === 909 && c.calcular(5000, 15, 0).perdida === 0, 'hexagonal: calculadora 30 días → $909 y sin variación → $0');
  ok(c.calcular(-5, 999, 5).dias === 60 && c.calcular(-5, 999, 5).variacion === 0.3 && c.calcular(-5, 0, 0).monto === 100, 'hexagonal: la calculadora limita las entradas');
  ok(/data-calc="wa"/.test(calc) && /KIT\.wa\(/.test(leer('assets/hexagonal-calc.js')), 'hexagonal: el resultado pasa al mensaje de WhatsApp');
  ok(/type="range"[^>]*aria-describedby|aria-valuetext|<label/.test(calc), 'hexagonal: controles de la calculadora con etiqueta');
}

// =========================================================== /triangular (segundo encargo del 21 dic 2026: patrones de Cobranza y Logística con el kit)
{
  const p = pagina('triangular.html');
  const js = leer('assets/triangular.js');
  ok(p.main.length > 2000, 'triangular: se encuentra el <main>');
  TODAS.concat([[/\busted(es)?\b/i, 'trato de «usted»']]).forEach(([re, que]) => {
    ok(!re.test(p.txt), 'triangular (texto visible): sin ' + que + (re.test(p.txt) ? ' → «' + p.txt.match(re)[0] + '»' : ''));
    ok(!re.test(p.metas), 'triangular (título y metas): sin ' + que);
  });
  [TODAS[0][0], TODAS[1][0], TODAS[2][0], /\busted\b/i].forEach(re => ok(!re.test(js) && !re.test(leer('assets/triangular-calc.js')), 'triangular (JS): sin ' + re.source));
  ok(!CIAN_NARANJA.test(p.main) && !CIAN_NARANJA.test(bloque('triangular:base')) && !CIAN_NARANJA.test(js), 'triangular: sin cian ni naranja' + (CIAN_NARANJA.test(p.main) ? ' → «' + p.main.match(CIAN_NARANJA)[0] + '»' : ''));
  ok(/<main id="main-content" class="kit linea-tri" data-kit>/.test(p.html), 'triangular: <main> con el kit en verde y morado');
  const ids = [...p.main.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]);
  ok(ids.filter(i => !['esencial', 'antes-despues'].includes(i)).join(',') === 'portada,problema,triangulo,delta,paginas-web,calculadora,cursos,preguntas,cierre', 'triangular: secciones en el orden del encargo (' + ids.join(',') + ')');
  ok((p.main.match(/<h1\b/g) || []).length === 1 && /<span class="kit-marca kit-grad" style="--kit-letras:10">Triangular<\/span><span class="kit-titular">Herramientas para tu negocio\.<\/span><\/h1>/.test(p.main), 'triangular: un solo H1 con «TRIANGULAR» y el titular');
  [
    'Línea para negocios pequeños', 'Para negocios pequeños donde tú decides: apps, páginas web y cursos, en dólares y bolívares con la tasa BCV del día.',
    '¿Qué quieres resolver?', 'Cobrar a tiempo', 'Controlar mi flota', 'Vender en internet', 'Aprender a usar la IA', 'Escríbenos por WhatsApp',
    '¿Te suena familiar?', 'Delta es la familia de apps de F&V AI Group. Empiezas con la que necesitas hoy y sumas otra cuando crezcas.',
    'Delta Logística', 'Cuánto te deja cada viaje.', 'Cobranza', 'Cont App', 'Dist App', 'Pide tu demo', 'Próximamente', 'Desde $30 al mes', 'Conoce Delta',
    'desde $10 al mes', 'desde $100, pago único y es tuya para siempre', 'Ver planes y precios', '12 meses por el precio de 10',
    'Cursos presenciales en Valencia, en grupos pequeños, para usar la IA sin depender de nadie.', 'Finanzas con IA', 'Ver los cursos',
    '¿Cuánto cuesta?', '¿En qué moneda se paga?', '¿Puedo empezar con una sola app?', '¿Mi empresa es más grande?',
    'Escríbenos y te decimos qué te sirve, sin compromiso.'
  ].forEach(t => ok(p.txt.includes(t), 'triangular: texto «' + t.slice(0, 60) + '»'));
  ok(!/[Tt]aller de 3 horas|La plata de tu negocio clara/.test(p.txt), 'triangular: sin el taller de 3 horas');
  // precios: los mismos de sus páginas, y solo esos en el texto
  ok(/\$30/.test(leer('triangular/delta/logistica.html')) && /\$10\b/.test(leer('triangular/paginas-web.html')) && /\$100\b/.test(leer('triangular/paginas-web.html')), 'triangular: precios copiados de logística y páginas web');
  ok([...new Set(p.txt.match(/\$\d+/g) || [])].every(x => ['$10', '$30', '$100', '$5', '$15', '$300', '$35', '$70', '$700'].includes(x)), 'triangular: solo precios publicados en sus páginas (' + [...new Set(p.txt.match(/\$\d+/g) || [])].join(',') + ')');
  ['/hexagonal', '/triangular/delta', '/triangular/delta/logistica', '/triangular/cobranza', '/triangular/cont-app', '/triangular/dist-app', '/triangular/paginas-web', '/triangular/cursos', '/triangular/cursos/finanzas-con-ia'].forEach(u =>
    ok(p.main.includes('href="' + u + '"'), 'triangular: enlace a ' + u));
  ok(/id="productos"/.test(p.main), 'triangular: se conserva el ancla #productos');
  const wa = [...p.main.matchAll(/wa\.me\/584244125386\?text=([^"]+)/g)].map(m => decodeURIComponent(m[1]));
  ok(wa.every(t => /^Hola F&V/.test(t)) && wa.includes('Hola F&V, vengo de la Línea Triangular y quiero saber qué me sirve.'), 'triangular: WhatsApp con «Hola F&V» y el cierre de siempre');
  // selector: 4 opciones, cada una con su pantalla, botón, destino y mensaje
  ok((p.main.match(/data-kit-sel="/g) || []).length === 4 && (p.main.match(/data-kit-sel-panel="/g) || []).length === 4, 'triangular: selector de 4 opciones con una pantalla cada una');
  ['/triangular/cobranza', '/triangular/delta/logistica', '/triangular/paginas-web', '/triangular/cursos/finanzas-con-ia'].forEach(u => ok(js.includes("url: '" + u + "'"), 'triangular: el botón principal puede llevar a ' + u));
  ok(/data-kit-ir="url"/.test(p.main) && /data-kit-ir/.test(leer('assets/kit.js')), 'triangular: el botón principal cambia de destino con la opción');
  // Delta: pestañas accesibles; Próximamente en gris y sin maqueta
  ok(/role="tablist"/.test(p.main) && (p.main.match(/role="tab"/g) || []).length === 4 && (p.main.match(/role="tabpanel"/g) || []).length === 4, 'triangular: Delta con pestañas (tablist, tab, tabpanel)');
  const cont = (p.main.match(/<div class="kit-pestana tr-app tr-app-pronto[\s\S]*?id="app-cont"[\s\S]*?<\/div>\s*<p class="tr-pronto">/) || [''])[0];
  ok(cont && !/data-tr-mini/.test(cont), 'triangular: Cont App sin maqueta');
  ok(/\.tr-app\[hidden\] \{ display: none; \}/.test(bloque('triangular:base')) && /\.trm-pant\[hidden\] \{ display: none; \}/.test(bloque('triangular:base')), 'triangular: paneles ocultos de verdad');
  // maquetas rotuladas y comparador con input range
  ok((p.main.match(/[Ee]jemplo ilustrativo/g) || []).length >= 3, 'triangular: maquetas con «Ejemplo ilustrativo»');
  ok(require('../scripts/mejoras').leerInterruptores().M27 || /<input[^>]*type="range"[^>]*data-kit-antes-rango/.test(p.main) && /class="kit-dos/.test(p.main), 'triangular: comparador con input range y respaldo sin JS');
  ['data-evento', 'data-cta', 'data-product'].forEach(a => ok((p.main.match(new RegExp(a + '="', 'g')) || []).length >= 3, 'triangular: botones con ' + a));
  // triángulo: el mismo del inicio, en «tú»
  ok(/<!-- figura:inicio forma="tri" trato="tu" eventos="triangular"/.test(p.main) && /<article id="fig-tri"/.test(p.main), 'triangular: el triángulo del inicio con trato="tu"');
  [/\bToque\b/, /\b[Ss]u negocio\b/, /\bSu página\b/].forEach(re => ok(!re.test(p.txt), 'triangular: el triángulo sin «usted» (' + re.source + ')'));
  const inicioTri = plano(leer('index.html'));
  ok(inicioTri.includes('Apps para su negocio:') && inicioTri.includes('Su página lista para vender'), 'inicio: el triángulo sigue en «usted», como se dictó');
  ['Delta', 'Páginas web', 'Cursos'].forEach((l, i) => ok(new RegExp('aria-label="' + (i + 1) + '\\. ' + l + '" data-lado="' + i + '"').test(p.main), 'triangular: lado ' + (i + 1) + ' «' + l + '» con nombre accesible'));
  ok(/abrir: 0/.test(js) && /alElegir/.test(js) && /if \(!usuario\) return/.test(js) && /scrollIntoView/.test(js), 'triangular: lado 1 abierto; al tocar un lado baja a su sección');
  ['delta', 'paginas-web', 'cursos'].forEach(a => ok(new RegExp('data-area="' + a + '"').test(p.main) && p.main.includes('<section id="' + a + '"'), 'triangular: el lado «' + a + '» tiene su sección'));
  ['triangular_delta', 'triangular_cursos'].forEach(e => ok(new RegExp('<div class="kit-botones mt-7">\\s*<a [^>]*class="kit-btn-sec" data-evento="' + e + '"').test(p.main), 'triangular: el botón ' + e + ' va separado de la tarjeta de arriba (28 px)'));
  // scripts: solo los que usa
  ['bcv', 'kit', 'kit-vuelo', 'kit-constelacion', 'kit-escena', 'kit-pestanas', 'kit-antes', 'figuras', 'triangular', 'triangular-calc'].filter(k => k !== 'kit-antes' || !require('../scripts/mejoras').leerInterruptores().M27).reduce((prev, k) => {
    const i = p.html.indexOf('<script defer src="/assets/' + k + '.js"></script>');
    ok(i > prev, 'triangular: carga assets/' + k + '.js (con defer y en orden)');
    return i;
  }, 0);
  ok(!/assets\/(fx[.-]|kit-tiempo|kit-volteo|kit-tablero)/.test(p.html), 'triangular: no carga efectos que no usa');
  ok(/data-kit-constelacion data-kit-colores="74,222,128\|168,85,247"/.test(p.main) && (p.main.match(/data-kit-constelacion/g) || []).length === 1, 'triangular: una constelación verde y morada (solo en la portada)');
  ok(/stop-color="#4ade80"[\s\S]*stop-color="#a855f7"/.test(p.main.slice(0, p.main.indexOf('</svg>'))), 'triangular: estela de la luciérnaga verde → morado');
  ok(/#trail-cyan \{ background: #4ade80/.test(p.html) && /from-fv-triGreen via-white to-fv-triPurple/.test(p.html), 'triangular: rastro y volver arriba en verde y morado');
  // título, metas y JSON-LD
  ok(/<title>Triangular: [^<]*<\/title>/.test(p.html) && !/Línea Triangular/.test(p.metas), 'triangular: título nuevo (sin «Línea Triangular»)');
  const lds = [...p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => { try { return JSON.parse(m[1]); } catch (e) { return null; } });
  const web = lds.find(x => x && x['@type'] === 'WebPage'), faq = lds.find(x => x && x['@type'] === 'FAQPage');
  ok(web && web.mainEntity.itemListElement.map(x => x.item.name).join(',') === 'Delta,Páginas web,Cursos', 'triangular: JSON-LD con los 3 lados');
  ok(faq && faq.mainEntity.length === 4 && faq.mainEntity.every(q => p.txt.includes(q.name)), 'triangular: FAQPage con las 4 preguntas visibles');
  ok(!/"price"|"offers"/.test(p.html.match(/<head>[\s\S]*<\/head>/)[0]), 'triangular: JSON-LD sin precios');
  // calculadora «¿Mensual o Página Propia?»: precios iguales a los de /triangular/paginas-web y casos del encargo
  const c = require('../assets/triangular-calc.js');
  const fuente = leer('assets/paginas-web.js');
  ['basico', 'intermedio', 'avanzado'].forEach(n => {
    const m = fuente.match(new RegExp(n + ': \\{ mes: (\\d+), primer: (\\d+)')), pr = fuente.match(new RegExp(n + ': \\{ unico: (\\d+), inicio: \\d+, entrega: \\d+, mant: (\\d+)'));
    ok(m && pr && +m[1] === c.PRECIOS[n].mes && +m[2] === c.PRECIOS[n].primer && +pr[1] === c.PRECIOS[n].unico && +pr[2] === c.PRECIOS[n].mant, 'triangular: precios del plan ' + n + ' iguales a los de /triangular/paginas-web');
  });
  ok(c.mensualAl('basico', 9) === 100 && c.propiaAl('basico', 9, false) === 100 && c.calcular('basico', 9, false).mejor === 'igual', 'triangular: Básico sin mantenimiento, igual al mes 9 ($100)');
  ok(c.mensualAl('basico', 18) === 190 && c.propiaAl('basico', 18, true) === 190 && c.cruce('basico', true) === 18, 'triangular: Básico con mantenimiento, igual al mes 18 ($190)');
  ok(c.cruce('basico', false) === 9 && c.calcular('basico', 10, false).mejor === 'propia' && c.calcular('basico', 3, false).mejor === 'mensual', 'triangular: antes del mes 9 conviene el mensual; desde el 10, Página Propia');
  ok(c.mensualAl('basico', 1) === 20 && c.calcular('basico', 999, false).meses === 60, 'triangular: primer pago con instalación y meses limitados');
  ok(/data-calc="wa"/.test(p.main) && /KIT\.wa\(/.test(leer('assets/triangular-calc.js')), 'triangular: el resultado pasa al mensaje de WhatsApp');
}

// =========================================================== /hexagonal/consultoria (sección 7.1 del encargo)
{
  const p = pagina('hexagonal/consultoria.html');
  [/Asesor financiero con IA/i, /Acompañamiento Estándar|Acompañamiento Prioritario|Estándar y Prioritario/i, /Director de IA/i].concat(TODAS.map(x => x[0])).forEach(re =>
    ok(!re.test(p.txt) && !re.test(p.metas), 'consultoría: sin ' + re.source));
  ok(p.txt.includes('Para que el plan se cumpla y su equipo sepa usarlo.'), 'consultoría: subtítulo de «Después, alguien a su lado»');
  ok(p.txt.includes('Revisión trimestral') && p.txt.includes('Cada tres meses revisamos los avances del plan y ajustamos el rumbo.'), 'consultoría: tarjeta Revisión trimestral');
  // 22 dic 2026 (encargo de Ricardo): el inicio ya no tiene ese botón; se compara con el mensaje que tenía
  const waInicio = 'https://wa.me/584244125386?text=' + encodeURIComponent('Hola F&V, vi la Revisión trimestral en la web y quiero saber más.');
  ok(p.main.includes('href="' + waInicio + '"'), 'consultoría: Revisión trimestral con el WhatsApp que tenía el inicio');
  ok(p.txt.includes('Talleres prácticos de inteligencia artificial para equipos directivos y operativos, en su sede.') && /href="\/hexagonal\/capacitacion"[^>]*>Ver la capacitación/.test(p.main), 'consultoría: tarjeta Capacitación con «Ver la capacitación»');
}

// =========================================================== /triangular/cursos (sección 7.2 del encargo)
{
  const p = pagina('triangular/cursos.html');
  ok(!/[Tt]aller|plata de tu negocio clara|3 horas presenciales|Reserva tu cupo/.test(p.txt) && !/[Tt]aller/.test(p.metas), 'cursos: sin el taller de 3 horas (página y metas)');
  // 21 dic 2026: rehecha con el kit (tests/cursos.test.js); una tarjeta por curso, pintada desde assets/eventos.js
  ok((p.main.match(/data-cu-curso="/g) || []).length === 1 && p.txt.includes('Finanzas con IA'), 'cursos: solo Finanzas con IA');
  ok(/data-cu-curso="finanzas-con-ia"[\s\S]*?href="\/triangular\/cursos\/finanzas-con-ia"/.test(p.main), 'cursos: la tarjeta lleva al curso');
}

// =========================================================== /hexagonal/consultoria (sección 7.3 del encargo)
{
  const p = pagina('hexagonal/consultoria.html');
  [/Empiece por el diagnóstico/i, /un día en su empresa/i, /En qué se va la plata de su empresa/i, /próximos 30 días/i, /\$270/].forEach(re =>
    ok(!re.test(p.txt) && !re.test(p.metas), 'consultoría: sin ' + re.source));
  ok(p.txt.includes('Diagnóstico gratis de 30 minutos') && p.txt.includes('Conversamos sobre su empresa y le decimos si podemos ayudarle y cómo.'), 'consultoría: paso 1, diagnóstico gratis');
  ok(/href="\/contacto#agenda"[^>]*>Agende su diagnóstico gratis/.test(p.main), 'consultoría: «Agende su diagnóstico gratis» → /contacto#agenda');
  ok(p.txt.includes('El análisis de los 6 lados de su empresa, con plan de acción y sesión de trabajo con la gerencia.'), 'consultoría: paso 2, consultoría');
  const lados = [...leer('partials/figura-hex.html').matchAll(/aria-label="([^"]+)" data-lado="\d"/g)].map(m => m[1]);
  const lista = ((p.main.match(/<!-- lados:inicio[^>]*-->\s*<ul[^>]*>([\s\S]*?)<\/ul>/) || [])[1] || '').match(/<li>([^<]+)<\/li>/g) || [];
  ok(lados.length === 6 && lista.map(x => x.replace(/<\/?li>/g, '')).join('|') === lados.join('|'), 'consultoría: los 6 lados salen del mismo partial del inicio');
}

// =========================================================== revisión del 21 dic 2026 (hallazgos corregidos)
{
  const hx = pagina('hexagonal.html'), tr = pagina('triangular.html');
  ok(!/hex-legible/.test(hx.html.match(/<main[^>]*>/)[0]), 'hexagonal: <main> sin hex-legible (agrandaba las etiquetas fx)');
  const cierre = (hx.main.match(/<section id="cierre"[\s\S]*?<\/section>/) || [''])[0];
  ok(cierre.indexOf('Agende su diagnóstico gratis') !== -1 && cierre.indexOf('Agende su diagnóstico gratis') < cierre.indexOf('Escribir por WhatsApp'), 'hexagonal: en el cierre va primero «Agende su diagnóstico gratis»');
  ok(!/og-triangular\.png/.test(tr.html), 'triangular: imagen para compartir sin el precio viejo de og-triangular.png');
  ok(!/"@type": "Product"/.test(tr.ld || ''), 'triangular: JSON-LD sin Product sin oferta');
  ok(/forma="tri" trato="tu" eventos="triangular"/.test(tr.main) && !/inicio_lado_tri_|data-cta="inicio_lineas"/.test(tr.main), 'triangular: la analítica del triángulo con nombre de /triangular');
  ok(!/#86efac/.test(bloque('triangular:base')), 'triangular: solo el verde exacto de la línea (#4ade80)');
  const js = leer('assets/triangular.js');
  ok(/behavior: reducido \? 'instant'/.test(js) && /destino\.focus\(\{ preventScroll: true \}\)/.test(js), 'triangular: con reduced-motion el salto es inmediato y el foco pasa a la sección');
  ok(/nivel: 'h3'/.test(leer('assets/hexagonal.js')) && /nivel: 'h3'/.test(js) && /createElement\(op\.nivel \|\| 'h4'\)/.test(leer('assets/figuras.js')), 'figuras grandes: el nombre del lado es h3 bajo su h2 (el inicio sigue con h4)');
  const b = require('../scripts/build-html.js');
  let err = ''; try { b.insertarFiguras('<!-- figura:inicio forma="hex" trato="tu" --><!-- figura:fin -->', 'x'); } catch (e) { err = e.message; }
  ok(/no se admite/.test(err), 'build: trato="tu" con una forma sin lista da error');
  err = ''; try { b.insertarFiguras('<!-- figura:inicio forma="tri" trato="tú" --><!-- figura:fin -->', 'x'); } catch (e) { err = e.message; }
  ok(/no se admite/.test(err), 'build: trato con otro valor da error');
}

if (!process.exitCode) console.log(`✓ hexagonal y triangular: ${n} comprobaciones`);
