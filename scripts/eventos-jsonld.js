// JSON-LD de los cursos, generado en el build desde assets/eventos.js (la única fuente de fechas, horas, precio y cupos).
//
// Marcadores (en el <head> de la página; scripts/build-html.js rellena lo que haya entre ellos):
//   <!-- curso-jsonld:inicio curso="finanzas-con-ia" fecha="AAAA-MM-DD" -->  ...  <!-- curso-jsonld:fin -->   Course del curso
//   <!-- curso-jsonld:inicio lista="cursos" -->  ...  <!-- curso-jsonld:fin -->                               ItemList de /triangular/cursos
//
// El Course depende de la fecha: solo si hay una cohorte que aún se puede reservar (hasta su primer día inclusive) lleva
// hasCourseInstance (fechas, horario, ubicación) y offers con availability InStock. Sin cohorte abierta: sin instancias ni InStock.
//
// La fecha de referencia («hoy») queda escrita en el marcador (fecha="…"), así el resultado es reproducible:
//   - node scripts/build-html.js         genera con la fecha de HOY en Venezuela (o FV_HOY=AAAA-MM-DD para simular otro día).
//                                        Si con hoy sale lo mismo que con la fecha anotada, conserva la anotada (no ensucia git cada día).
//   - node scripts/build-html.js --check vuelve a generar con la fecha ANOTADA: solo falla si cambiaron los datos o el código,
//                                        no porque haya pasado un día. Vercel corre el build en cada despliegue, con la fecha del día.
const path = require('path');
const EV = require(path.join(__dirname, '..', 'assets', 'eventos.js'));

const SITIO = 'https://www.fvaigroup.com';
const PROVEEDOR = { '@type': 'Organization', name: 'F&V AI Group', sameAs: SITIO + '/' };
// Datos de ubicación que no cambian con cada cohorte
const LUGARES = { Valencia: { nombre: 'F&V AI Group, Valencia', region: 'Carabobo', pais: 'VE' } };
// Cursos con página propia. descripcion: texto del JSON-LD; las cifras salen de eventos.js.
const CURSOS = {
  'finanzas-con-ia': {
    url: SITIO + EV.URL_CURSO,
    descripcion: c => `Curso presencial en ${c.lugar} de ${c.clases} sábados y máximo ${c.cuposTotales} personas: control de tu dinero en varias tasas con Google Sheets, prompts para finanzas, cuadre de cuentas y proyección de caja.`,
  },
};

const RE_MARCA = /([ \t]*)<!-- curso-jsonld:inicio([^>]*?)-->[\s\S]*?<!-- curso-jsonld:fin -->/g;
const RE_FECHA = /^\d{4}-\d{2}-\d{2}$/;

function leerAtributos(texto) {
  const a = {};
  texto.replace(/([a-z]+)="([^"]*)"/g, (m, k, v) => { a[k] = v; return m; });
  return a;
}

// Hoy para el build: FV_HOY (AAAA-MM-DD) si está definida; si no, la fecha de hoy en Venezuela
function hoyBuild() {
  const f = process.env.FV_HOY;
  if (f) { if (!RE_FECHA.test(f)) throw new Error('FV_HOY debe tener la forma AAAA-MM-DD'); return f; }
  return EV.hoyCaracas();
}

function precio(n) { return n.toFixed(2); }

// Objeto Course de un curso para la fecha "hoy". eventos: opcional (pruebas); por defecto, los de assets/eventos.js
function cursoJsonLd(id, hoy, eventos) {
  const info = CURSOS[id];
  if (!info) throw new Error(`curso-jsonld: no hay un curso "${id}" (cursos: ${Object.keys(CURSOS).join(', ')})`);
  if (!RE_FECHA.test(hoy || '')) throw new Error('curso-jsonld: la fecha de referencia debe tener la forma AAAA-MM-DD');
  const R = EV.calcular(hoy, eventos);
  const cur = R.eventos.curso;
  const lugar = LUGARES[cur.lugar] || { nombre: 'F&V AI Group, ' + cur.lugar, region: '', pais: 'VE' };
  const oferta = { '@type': 'Offer', category: 'Paid', price: precio(cur.precio), priceCurrency: 'USD', url: info.url };
  const curso = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: cur.nombre,
    description: info.descripcion(cur),
    url: info.url,
    inLanguage: 'es',
    provider: PROVEEDOR,
    offers: R.abiertas.length ? Object.assign({}, oferta, { availability: 'https://schema.org/InStock' }) : oferta,
  };
  if (R.abiertas.length) {
    curso.hasCourseInstance = R.abiertas.map(c => ({
      '@type': 'CourseInstance',
      courseMode: 'Onsite',
      startDate: c.fechas[0],
      endDate: c.ultima,
      courseWorkload: 'PT' + c.horas + 'H',
      courseSchedule: {
        '@type': 'Schedule',
        repeatFrequency: 'P1W',
        repeatCount: c.fechas.length,
        byDay: 'https://schema.org/Saturday',
        startTime: c.inicio,
        endTime: c.fin,
        scheduleTimezone: 'America/Caracas',
      },
      location: {
        '@type': 'Place',
        name: lugar.nombre,
        address: Object.assign({ '@type': 'PostalAddress', addressLocality: cur.lugar }, lugar.region ? { addressRegion: lugar.region } : {}, { addressCountry: lugar.pais }),
      },
      // se puede reservar hasta el día de la primera clase inclusive
      offers: Object.assign({}, oferta, { availability: 'https://schema.org/InStock', validThrough: c.fechas[0] }),
    }));
  }
  return curso;
}

// ItemList de Course de la página /triangular/cursos: lo mismo que muestra cada tarjeta (nombre, resumen, lugar, precio).
// No depende de la fecha: las fechas de cada cohorte van en el Course de la página del curso (cursoJsonLd).
function listaCursosJsonLd(eventos) {
  const cur = (eventos || EV.EVENTOS).curso;
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: Object.keys(CURSOS).map((id, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Course',
        name: cur.nombre,
        description: CURSOS[id].descripcion(cur),
        url: CURSOS[id].url,
        inLanguage: 'es',
        provider: PROVEEDOR,
        offers: { '@type': 'Offer', category: 'Paid', price: precio(cur.precio), priceCurrency: 'USD', url: CURSOS[id].url },
      },
    })),
  };
}

function bloque(obj, sangria) {
  const json = JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
  return `${sangria}<script type="application/ld+json">\n${json}\n${sangria}</script>`;
}

// Rellena los marcadores curso-jsonld de una página. opciones: { archivo, hoy, check }
//   check = true: usa la fecha anotada en el marcador (si la hay); si no, hoy.
function insertarCursosJsonLd(html, opciones) {
  opciones = opciones || {};
  const archivo = opciones.archivo || '(página)';
  if (!RE_MARCA.test(html)) return html;
  RE_MARCA.lastIndex = 0;
  return html.replace(RE_MARCA, (m, sangria, attrs) => {
    const a = leerAtributos(attrs);
    if (a.lista) {
      if (a.lista !== 'cursos') throw new Error(`${archivo}: curso-jsonld:inicio lista="${a.lista}" no existe (use lista="cursos")`);
      return `${sangria}<!-- curso-jsonld:inicio lista="cursos" -->\n${bloque(listaCursosJsonLd(), sangria)}\n${sangria}<!-- curso-jsonld:fin -->`;
    }
    if (!a.curso) throw new Error(`${archivo}: el marcador curso-jsonld:inicio necesita curso="..." o lista="cursos"`);
    if (a.fecha && !RE_FECHA.test(a.fecha)) throw new Error(`${archivo}: curso-jsonld:inicio fecha="${a.fecha}" debe ser AAAA-MM-DD`);
    const hoy = opciones.hoy || hoyBuild();
    let fecha;
    if (opciones.check) fecha = a.fecha || hoy;
    else {
      const conHoy = JSON.stringify(cursoJsonLd(a.curso, hoy));
      fecha = a.fecha && JSON.stringify(cursoJsonLd(a.curso, a.fecha)) === conHoy ? a.fecha : hoy;
    }
    return `${sangria}<!-- curso-jsonld:inicio curso="${a.curso}" fecha="${fecha}" -->\n${bloque(cursoJsonLd(a.curso, fecha), sangria)}\n${sangria}<!-- curso-jsonld:fin -->`;
  });
}

module.exports = { CURSOS, cursoJsonLd, listaCursosJsonLd, insertarCursosJsonLd, hoyBuild };
