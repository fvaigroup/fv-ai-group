// Datos del curso Finanzas con IA (assets/eventos.js, parte pura) y su JSON-LD generado en el build (scripts/eventos-jsonld.js).
//  - Estados con una cohorte futura y sin ninguna, simulando la fecha de hoy y los datos (sin tocar el archivo).
//  - La cohorte se puede reservar hasta su primer día inclusive.
//  - JSON-LD: con cohorte abierta lleva hasCourseInstance y InStock; sin ella, ni instancias ni InStock.
//  - 12 horas: 3 sábados × 4 horas, y la hora de fin sale de la de inicio.
//  - Las páginas usan los marcadores y --check no depende del día (regenera con la fecha anotada).
// Uso: node tests/cursos-datos.test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { spawnSync } = require('child_process');
const RAIZ = path.join(__dirname, '..');
const EV = require('../assets/eventos.js');
const J = require('../scripts/eventos-jsonld.js');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');

let n = 0;
function ok(c, m) { n++; assert.ok(c, m); }

// datos simulados: los de verdad con una cohorte futura (de mentira) agregada
function conCohorte(c) {
  const e = JSON.parse(JSON.stringify(EV.EVENTOS));
  e.curso.cohortes.push(c);
  return e;
}
const FUTURA = { id: 'prueba', fechas: ['2027-02-06', '2027-02-13', '2027-02-20'], inicio: '14:00', cuposLibres: 4 };
const SIM = conCohorte(FUTURA);

// ---------- 1) API y fuente única ----------
ok(typeof EV.calcular === 'function' && typeof EV.hoyCaracas === 'function' && EV.EVENTOS && EV.EVENTOS.curso, 'eventos.js exporta EVENTOS, calcular y hoyCaracas');
ok(/^\d{4}-\d{2}-\d{2}$/.test(EV.hoyCaracas()), 'hoyCaracas() da AAAA-MM-DD');
ok(EV.hoyCaracas(new Date('2026-12-22T03:30:00Z')) === '2026-12-21', 'hoyCaracas: 11:30 p.m. en Caracas sigue siendo el 21');
ok(!EV.EVENTOS.curso.cohortes.some(c => c.id === 'oct'), 'la cohorte de octubre ya no está');

// ---------- 2) 12 horas ----------
const cur = EV.EVENTOS.curso;
ok(cur.clases * cur.horasPorClase === 12, 'el curso son 12 horas (3 sábados × 4 h)');
EV.EVENTOS.curso.cohortes.concat([FUTURA]).forEach(c => ok(c.fechas.length === cur.clases, `cohorte ${c.id}: ${cur.clases} fechas`));
ok(EV.sumarHoras('14:00', 4) === '18:00' && EV.horario('14:00', '18:00') === '2:00 a 6:00 pm', 'de 2:00 a 6:00 pm');
ok(EV.horario('08:00', '12:00') === '8:00 am a 12:00 pm', 'de 8:00 am a 12:00 pm');
{
  const r = EV.calcular('2027-01-10', SIM);
  ok(r.datos['curso.horas'] === '12 horas' && r.datos['curso.clases'] === '3 sábados', 'datos curso.horas y curso.clases');
  const c = r.cursoProximo();
  ok(c.horas === 12 && c.fin === '18:00' && c.hora === '2:00 a 6:00 pm', 'cursoProximo: 12 horas, termina a las 6 pm');
}

// ---------- 3) Con cohorte futura ----------
{
  const r = EV.calcular('2027-01-10', SIM);
  ok(r.estado['curso:vigente'] === true && r.estado['curso:sin-fechas'] === false && r.estado['prueba:vigente'] === true, 'con cohorte futura: curso vigente');
  ok(r.estado['nov:pasado'] === true, 'noviembre ya pasó');
  const c = r.cursoProximo();
  ok(c.vigente && c.id === 'prueba' && c.inicioISO === '2027-02-06T14:00:00-04:00' && c.cuposLibres === 4, 'cursoProximo = la cohorte de prueba');
  ok(c.fechasTexto === 'sábados 6, 13 y 20 de febrero de 2027', 'fechas en texto: ' + c.fechasTexto);
  ok(r.datos['curso.fechas'] === c.fechasTexto && r.datos['curso.cupos'] === 'Quedan 4 cupos', 'datos curso.fechas y curso.cupos');
  ok(r.datos['curso.nov.fechas'] === EV.POR_ANUNCIAR, 'una cohorte pasada no escribe su fecha');
  ok(r.lista.length === 1 && r.lista[0].url === '/triangular/cursos/finanzas-con-ia', 'lista: una cohorte, con la URL nueva del curso');
  ok(/6, 13 y 20 de feb/.test(r.waDe('curso')) && /^Hola F&V/.test(r.waDe('curso')), 'WhatsApp de reserva con las fechas');
}

// ---------- 4) Hasta el primer día inclusive ----------
ok(EV.calcular('2027-02-06', SIM).estado['curso:vigente'] === true, 'el día de la primera clase todavía se reserva');
ok(EV.calcular('2027-02-07', SIM).estado['curso:vigente'] === false, 'al día siguiente ya no');
ok(EV.calcular('2026-11-07').estado['nov:vigente'] === true && EV.calcular('2026-11-08').estado['nov:vigente'] === false, 'noviembre: hasta el 7 inclusive');

// ---------- 5) Sin ninguna cohorte (hoy, 21 dic 2026, con los datos reales) ----------
{
  const r = EV.calcular('2026-12-21');
  ok(r.estado['curso:vigente'] === false && r.estado['curso:sin-fechas'] === true, 'sin cohortes: curso sin fechas');
  const c = r.cursoProximo();
  ok(c.vigente === false && c.inicioISO === null && c.fechasTexto === 'Próxima fecha por anunciar' && c.hora === 'Por confirmar', 'sin cohortes: «Próxima fecha por anunciar», sin inicio (no hay contador)');
  ok(c.cuposLibres > 0 && c.aforo > 0, 'ningún contador de cupos en cero ni negativo');
  ok(r.datos['curso.fechas'] === 'Próxima fecha por anunciar' && r.lista.length === 0, 'datos y lista sin fechas');
  ok(Object.values(r.datos).every(v => !/de (?:octubre|noviembre) de 2026/.test(v)), 'ningún dato anuncia octubre ni noviembre');
  ok(/avísame/.test(r.waDe('curso')), 'el WhatsApp pide aviso');
}
// con cupos en cero la cohorte se anuncia sin «Quedan 0»: se ve en el texto
ok(EV.calcular('2027-01-10', conCohorte(Object.assign({}, FUTURA, { cuposLibres: 1 }))).datos['curso.cupos'] === 'Quedan 1 cupo', 'singular de cupo');

// ---------- 6) JSON-LD ----------
{
  const con = J.cursoJsonLd('finanzas-con-ia', '2027-01-10', SIM);
  ok(con['@type'] === 'Course' && con.provider && con.provider.name === 'F&V AI Group', 'Course con provider');
  ok(con.offers.price === '299.99' && con.offers.priceCurrency === 'USD' && con.offers.availability === 'https://schema.org/InStock', 'con cohorte: offers InStock al precio de eventos.js');
  ok(Array.isArray(con.hasCourseInstance) && con.hasCourseInstance.length === 1, 'con cohorte: una instancia');
  const i = con.hasCourseInstance[0];
  ok(i.startDate === '2027-02-06' && i.endDate === '2027-02-20' && i.courseMode === 'Onsite', 'instancia: fechas y modo');
  ok(i.courseSchedule.startTime === '14:00' && i.courseSchedule.endTime === '18:00' && i.courseSchedule.repeatCount === 3 && i.courseWorkload === 'PT12H', 'instancia: horario y 12 horas');
  ok(i.location.address.addressLocality === 'Valencia' && i.offers.availability === 'https://schema.org/InStock' && i.offers.validThrough === '2027-02-06', 'instancia: ubicación y oferta hasta el primer día');
  ok(J.cursoJsonLd('finanzas-con-ia', '2027-02-06', SIM).hasCourseInstance, 'JSON-LD: el primer día aún lleva la instancia');

  const sin = J.cursoJsonLd('finanzas-con-ia', '2026-12-21');
  const txt = JSON.stringify(sin);
  ok(!sin.hasCourseInstance && !/InStock/.test(txt), 'sin cohorte: ni instancias ni InStock');
  ok(sin.offers && sin.offers.price === '299.99', 'sin cohorte: el precio sigue (es visible en la página)');
  ok(!J.cursoJsonLd('finanzas-con-ia', '2027-02-07', SIM).hasCourseInstance, 'JSON-LD: al día siguiente del inicio ya no hay instancia');
  ok(J.listaCursosJsonLd().itemListElement[0].item.url === 'https://www.fvaigroup.com/triangular/cursos/finanzas-con-ia' && J.listaCursosJsonLd().itemListElement[0].item["@type"] === 'Course', 'ItemList de Course de /triangular/cursos');
}

// ---------- 7) Marcadores y fecha de referencia ----------
{
  const plantilla = '<head>\n<!-- curso-jsonld:inicio curso="finanzas-con-ia" fecha="2026-11-01" -->\nviejo\n<!-- curso-jsonld:fin -->\n</head>';
  const chk = J.insertarCursosJsonLd(plantilla, { check: true, hoy: '2026-12-21' });
  ok(/fecha="2026-11-01"/.test(chk) && /"hasCourseInstance"/.test(chk), '--check regenera con la fecha anotada (1 nov: noviembre aún abierta)');
  const nuevo = J.insertarCursosJsonLd(plantilla, { hoy: '2026-12-21' });
  ok(/fecha="2026-12-21"/.test(nuevo) && !/InStock/.test(nuevo), 'el build normal usa hoy si cambia el resultado');
  const igual = J.insertarCursosJsonLd(nuevo.replace('2026-12-21', '2026-12-10'), { hoy: '2026-12-21' });
  ok(/fecha="2026-12-10"/.test(igual), 'si con hoy sale lo mismo, conserva la fecha anotada (sin cambios en git cada día)');
  ok(J.insertarCursosJsonLd(nuevo, { hoy: '2026-12-21' }) === nuevo, 'idempotente');
}
{
  const html = leer('triangular/cursos/finanzas-con-ia.html');
  const m = html.match(/<!-- curso-jsonld:inicio curso="finanzas-con-ia" fecha="(\d{4}-\d{2}-\d{2})" -->\n<script type="application\/ld\+json">\n([\s\S]*?)\n<\/script>\n<!-- curso-jsonld:fin -->/);
  ok(m, 'finanzas-con-ia.html: JSON-LD entre los marcadores, con su fecha');
  ok(JSON.stringify(JSON.parse(m[2])) === JSON.stringify(J.cursoJsonLd('finanzas-con-ia', m[1])), 'finanzas-con-ia.html: el JSON-LD es el que genera eventos.js para su fecha');
  const bloques = [...html.matchAll(/<script type="application\/ld\+json">\n?([\s\S]*?)<\/script>/g)].map(x => JSON.parse(x[1]));
  ok(bloques.filter(b => !b['@graph']).length === 2 && bloques.filter(b => b['@type'] === 'Course').length === 1 && bloques.filter(b => b['@type'] === 'FAQPage').length === 1, 'finanzas-con-ia.html: un JSON-LD de Course (el generado) y uno de FAQPage, más las migas (M10)');
  ok(/<!-- curso-jsonld:inicio lista="cursos" -->/.test(leer('triangular/cursos.html')), 'cursos.html: ItemList generado');
  // --check no falla solo porque pasó el tiempo
  const r = spawnSync(process.execPath, [path.join(RAIZ, 'scripts/build-html.js'), '--check'], { encoding: 'utf8', env: Object.assign({}, process.env, { FV_HOY: '2030-01-01' }) });
  ok(r.status === 0, '--check con otra fecha (FV_HOY=2030-01-01) no encuentra cambios: ' + (r.stderr || r.stdout).trim());
}

// cohorte sin cupos: no se ofrece (ni reserva, ni contador, ni InStock)
{
  const AGOT = conCohorte(Object.assign({}, FUTURA, { cuposLibres: 0 }));
  const r0 = EV.calcular('2027-01-10', AGOT);
  ok(!r0.estado['curso:vigente'] && !r0.cursoProximo().vigente && r0.cursoProximo().cuposLibres > 0, 'cohorte con 0 cupos: no se anuncia y nada dice «Quedan 0 cupos»');
  ok(!/Quedan 0/.test(JSON.stringify(r0.datos)), 'ningún dato dice «Quedan 0»');
  const JL = require('../scripts/eventos-jsonld.js');
  ok(!/InStock/.test(JSON.stringify(JL.cursoJsonLd('finanzas-con-ia', '2027-01-10', AGOT))), 'JSON-LD sin InStock con la cohorte agotada');
}

console.log('cursos-datos: ' + n + ' comprobaciones correctas');
