/* Talleres y cursos: fechas, horas, precios y cupos en UN solo lugar.
   >>> Para cambiar una fecha, un precio o los cupos libres, edita SOLO el bloque EVENTOS de abajo. <<<
   Las páginas (curso Finanzas con IA, detalle del taller), Luci, el buscador y el build (JSON-LD del curso, scripts/eventos-jsonld.js)
   leen estos datos; el HTML trae un texto por defecto sin fechas para quien no tiene JavaScript.

   Abrir una cohorte nueva: agrega una línea a "cohortes" con sus fechas (AAAA-MM-DD, una por sábado), la hora de inicio (24 h)
   y los cupos libres. La hora de fin y las horas totales salen solas de "clases" y "horasPorClase" (3 sábados de 4 horas = 12 horas).
   Después corre el build (npm run build) para que el JSON-LD de la página la anuncie; Vercel lo corre en cada despliegue.

   Reglas de fechas (se comparan con la fecha de HOY en Venezuela, America/Caracas):
     - El taller se ofrece hasta su día inclusive.
     - Una cohorte se ofrece para reservar hasta el día de su PRIMERA clase inclusive; si ya empezó, deja de ofrecerse.
     - Si no queda ninguna cohorte por empezar, el curso dice «Próxima fecha por anunciar» (y no hay contador ni JSON-LD con fechas).
     - Si no queda NINGUNA fecha futura (ni taller ni cohortes), se muestra «Próximas fechas: escríbenos por WhatsApp».

   Marcado que entiende:
     data-ev="curso.fechas"                    -> escribe el dato en el elemento (ver la lista de claves en "datos")
                                                  curso.* = la PRÓXIMA cohorte vigente; curso.<id>.* = una cohorte concreta (p. ej. curso.nov.fechas)
     data-ev="eventos.proximas"                -> «Próximas fechas: escríbenos por WhatsApp»
     data-ev="eventos.resumen"                 -> resumen de lo que viene, o «Próximas fechas: escríbenos por WhatsApp» si no hay nada
     data-ev-show="clave"                      -> muestra el elemento si la clave es verdadera; si no, le pone la clase "hidden".
                                                  Claves: taller:vigente | taller:pasado | taller:sin-fechas
                                                          curso:vigente  | curso:pasado  | curso:sin-fechas   (alguna cohorte por empezar o ninguna)
                                                          <id>:vigente | <id>:pasado                       (una por cohorte, con su id)
                                                          eventos:con-fechas | eventos:sin-fechas         (cualquier taller o cohorte por venir, o nada)
                                                  En el HTML, lo que depende de una fecha se escribe ya con la clase "hidden" y sin fechas,
                                                  para que sin JavaScript no se anuncie una fecha pasada.
     data-ev-wa="taller|curso|curso-<id>|proximas"
                                               -> enlace de WhatsApp con el mensaje del evento (o el de «avísame» si ya pasó);
                                                  "proximas" pide las próximas fechas de cursos y talleres.
   Para Luci y el buscador: window.FV_EVENTOS.proximas() devuelve la lista de lo que viene (vacía si no hay nada).
   En node: const { EVENTOS, calcular, hoyCaracas } = require('./assets/eventos.js'); calcular('2026-12-21') da el mismo estado,
   datos, lista y cursoProximo() que ve el navegador ese día (calcular(hoy, otrosEventos) para probar con datos simulados). */
(function () {
  // ======================= EDITA AQUÍ =======================
  var EVENTOS = {
    taller: {
      nombre: 'La plata de tu negocio clara',
      fecha: '2026-10-17',                // sábado
      hora: '3:00 a 6:00 pm',
      inicio: '15:00',                    // hora de inicio (24 h)
      duracion: '3 horas',
      lugar: 'Valencia',
      precio: 24.99,                      // USD por persona
      cuposTotales: 6,
      cuposLibres: 6                      // <- actualiza esto cuando se reserve un cupo
    },
    curso: {
      nombre: 'Finanzas con IA',
      lugar: 'Valencia',
      precio: 299.99,                     // USD en 3 cuotas, una por sábado
      cuotas: [100, 100, 99.99],          // USD de cada cuota (suman el precio)
      cuposTotales: 6,
      clases: 3,                          // sábados por cohorte
      horasPorClase: 4,                   // horas de cada sábado (3 × 4 = 12 horas)
      resumen: 'Ve tu dinero claro en varias tasas y pídele a la IA el trabajo pesado.',
      // Qué se hace cada sábado: lo muestra /triangular/cursos (tests/cursos.test.js comprueba que coincida con la página del curso)
      sabados: [
        { titulo: 'Tu dinero claro', resumen: 'Ve tu dinero claro en varias tasas (bolívares, dólares y USDT) y aprende a pedirle cosas a la IA.' },
        { titulo: 'Cuentas al día', resumen: 'Cuadra tus cuentas y arma reportes automáticos con IA y hojas de cálculo.' },
        { titulo: 'Decidir con números', resumen: 'Proyecta tu caja y decide con números: cuánto puedes gastar sin quedarte corto.' }
      ],
      cohortes: [                         // en orden de fecha; cada una con sus cupos. Las que ya empezaron no se anuncian.
        { id: 'nov', fechas: ['2026-11-07', '2026-11-14', '2026-11-21'], inicio: '14:00', cuposLibres: 6 }
      ]
    }
  };
  // ==========================================================

  var TZ = 'America/Caracas';
  var WA = 'https://wa.me/584244125386?text=';
  var SIN_FECHAS = 'Próximas fechas: escríbenos por WhatsApp';
  var POR_ANUNCIAR = 'Próxima fecha por anunciar';
  var URL_CURSO = '/triangular/cursos/finanzas-con-ia';

  // Fecha de hoy en Venezuela (AAAA-MM-DD); "ahora" opcional (Date), si no, el reloj del equipo
  function hoyCaracas(ahora) { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ahora || new Date()); }
  function d(iso) { return new Date(iso + 'T12:00:00-04:00'); }
  function larga(iso) { return d(iso).toLocaleDateString('es-VE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ }).replace(',', ''); }
  function sinAnio(iso) { return d(iso).toLocaleDateString('es-VE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }).replace(',', ''); }
  function diaMes(iso) { return d(iso).toLocaleDateString('es-VE', { day: 'numeric', month: 'long', timeZone: TZ }); }
  function dias(c) { return c.fechas.map(function (f) { return String(Number(f.slice(8, 10))); }); }
  function mesDe(iso) { return d(iso).toLocaleDateString('es-VE', { month: 'long', timeZone: TZ }); }
  function fechasCurso(c) {
    var ds = dias(c), ultimo = ds.pop();
    return 'sábados ' + (ds.length ? ds.join(', ') + ' y ' : '') + ultimo + ' de ' + mesDe(c.fechas[0]) + ' de ' + c.fechas[0].slice(0, 4);
  }
  // '14:00' + 4 h -> '18:00'
  function sumarHoras(hhmm, h) {
    var m = Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5)) + Math.round(h * 60);
    return ('0' + Math.floor(m / 60) % 24).slice(-2) + ':' + ('0' + m % 60).slice(-2);
  }
  // '14:00' -> '2:00' y 'pm'
  function hora12(hhmm) {
    var h = Number(hhmm.slice(0, 2)), m = hhmm.slice(3, 5);
    return { t: (h % 12 || 12) + ':' + m, p: h < 12 ? 'am' : 'pm' };
  }
  // '14:00', '18:00' -> '2:00 a 6:00 pm'; '08:00', '12:00' -> '8:00 am a 12:00 pm'
  function horario(ini, fin) {
    var a = hora12(ini), b = hora12(fin);
    return a.p === b.p ? a.t + ' a ' + b.t + ' ' + b.p : a.t + ' ' + a.p + ' a ' + b.t + ' ' + b.p;
  }
  // Los precios de los productos ▲ terminan en ,99: siempre con coma decimal y 2 decimales
  function usd(n) { return '$' + n.toFixed(2).replace('.', ','); }
  // "Quedan 6 de 6" sugiere que nadie se ha inscrito: mientras todos los cupos estén libres se dice solo el máximo
  function cupos(libres, total) { return libres >= total ? 'Máximo ' + total + ' personas' : 'Quedan ' + libres + ' ' + (libres === 1 ? 'cupo' : 'cupos'); }

  // Todo lo que depende de la fecha, sin tocar el DOM. hoy = 'AAAA-MM-DD' (hora de Venezuela); ev = datos (por defecto, EVENTOS).
  function calcular(hoy, ev) {
    ev = ev || EVENTOS;
    var t = ev.taller, cur = ev.curso;
    var horasTotales = cur.clases * cur.horasPorClase;
    // cada cohorte con lo que se deriva de sus datos: hora de fin, horario en texto, horas y fecha de la última clase
    var coh = cur.cohortes.map(function (c) {
      var fin = sumarHoras(c.inicio, cur.horasPorClase);
      return { id: c.id, fechas: c.fechas.slice(), inicio: c.inicio, fin: fin, hora: horario(c.inicio, fin), horas: c.fechas.length * cur.horasPorClase,
        ultima: c.fechas[c.fechas.length - 1], cuposLibres: c.cuposLibres };
    });
    // una cohorte se puede reservar hasta el día de su primera clase (inclusive); si ya empezó, no
    function abierta(c) { return hoy <= c.fechas[0] && c.cuposLibres > 0; }   // sin cupos = no se ofrece (se pide aviso de la próxima)
    var abiertas = coh.filter(abierta);
    var proxima = abiertas[0] || null;   // la primera que no ha empezado; null si no queda ninguna
    var tallerVigente = !!t && hoy <= t.fecha;
    var cursoVigente = abiertas.length > 0;
    var hayFechas = tallerVigente || cursoVigente;

    var estado = {
      'taller:vigente': tallerVigente,
      'taller:pasado': !tallerVigente,
      'taller:sin-fechas': !tallerVigente,
      'taller:anticipado': false,         // ya no hay fecha límite ni descuento por pagar de contado
      'curso:vigente': cursoVigente,
      'curso:pasado': !cursoVigente,
      'curso:sin-fechas': !cursoVigente,
      'eventos:con-fechas': hayFechas,
      'eventos:sin-fechas': !hayFechas
    };
    coh.forEach(function (c) { estado[c.id + ':vigente'] = abierta(c); estado[c.id + ':pasado'] = !abierta(c); });

    var datos = {
      'curso.nombre': cur.nombre, 'curso.lugar': cur.lugar, 'curso.precio': usd(cur.precio),
      'curso.cuotas': cur.cuotas.slice(0, -1).map(usd).join(', ') + ' y ' + usd(cur.cuotas[cur.cuotas.length - 1]), 'curso.cuposTotales': String(cur.cuposTotales),
      'curso.clases': cur.clases + ' sábados', 'curso.horasPorClase': cur.horasPorClase + ' horas', 'curso.horas': horasTotales + ' horas',
      'curso.porAnunciar': POR_ANUNCIAR,
      'eventos.proximas': SIN_FECHAS
    };
    if (t) {
      datos['taller.nombre'] = t.nombre; datos['taller.fecha'] = larga(t.fecha); datos['taller.fechaCorta'] = sinAnio(t.fecha); datos['taller.diaMes'] = diaMes(t.fecha);
      datos['taller.hora'] = t.hora; datos['taller.duracion'] = t.duracion; datos['taller.lugar'] = t.lugar; datos['taller.precio'] = usd(t.precio);
      datos['taller.cupos'] = cupos(t.cuposLibres, t.cuposTotales); datos['taller.cuposTotales'] = String(t.cuposTotales);
      // si el taller ya pasó, ningún lugar que muestre su fecha sin ocultarse debe anunciar una fecha vieja
      if (!tallerVigente) { datos['taller.fecha'] = datos['taller.fechaCorta'] = datos['taller.diaMes'] = 'nueva fecha por anunciar'; }
    }
    // una cohorte concreta (curso.<id>.*) que ya empezó tampoco anuncia su fecha
    function volcar(prefijo, c, vigente) {
      datos[prefijo + '.fechas'] = vigente ? fechasCurso(c) : POR_ANUNCIAR;
      datos[prefijo + '.hora'] = vigente ? c.hora : 'Por confirmar';
      datos[prefijo + '.cupos'] = cupos(vigente ? c.cuposLibres : cur.cuposTotales, cur.cuposTotales);
      datos[prefijo + '.inicio'] = vigente ? larga(c.fechas[0]) : 'Por anunciar';
    }
    coh.forEach(function (c) { volcar('curso.' + c.id, c, abierta(c)); });
    if (proxima) volcar('curso', proxima, true);
    else volcar('curso', null, false);

    // lo que viene, en orden de fecha (para el resumen, Luci y el buscador)
    var lista = [];
    if (tallerVigente) lista.push({ tipo: 'taller', id: 'taller', nombre: 'Taller «' + t.nombre + '»', fechaISO: t.fecha, inicioISO: t.fecha + 'T' + t.inicio + ':00-04:00', texto: sinAnio(t.fecha) + ', ' + t.hora, url: '/productos/taller-plata-clara' });
    abiertas.forEach(function (c) { lista.push({ tipo: 'curso', id: c.id, nombre: cur.nombre, fechaISO: c.fechas[0], inicioISO: c.fechas[0] + 'T' + c.inicio + ':00-04:00', texto: fechasCurso(c).replace(/ de 20\d\d$/, '') + ', ' + c.hora, url: URL_CURSO }); });
    lista.sort(function (a, b) { return a.fechaISO < b.fechaISO ? -1 : a.fechaISO > b.fechaISO ? 1 : 0; });
    datos['eventos.resumen'] = lista.length ? lista.map(function (e) { return e.nombre + ': ' + e.texto; }).join(' · ') : SIN_FECHAS;

    function msgCurso(c) {
      var ds = dias(c).join(', ').replace(/, (\d+)$/, ' y $1');
      return 'Hola F&V, quiero reservar mi cupo en ' + cur.nombre + ' (' + ds + ' de ' + mesDe(c.fechas[0]).slice(0, 3) + '). ¿Cómo pago: en 3 cuotas o de contado?';
    }
    var mensajes = {
      curso: { ok: proxima ? msgCurso(proxima) : '', pasado: 'Hola F&V, avísame cuando haya nueva fecha de ' + cur.nombre },
      proximas: { ok: 'Hola F&V, quiero saber las próximas fechas de los cursos y talleres', pasado: 'Hola F&V, quiero saber las próximas fechas de los cursos y talleres' }
    };
    if (t) mensajes.taller = { ok: 'Hola F&V, quiero un cupo en el taller «' + t.nombre + '» del ' + sinAnio(t.fecha) + ' (▲, ' + usd(t.precio) + ')', pasado: 'Hola F&V, avísame cuando haya nueva fecha del taller «' + t.nombre + '» (▲)' };
    coh.forEach(function (c) { mensajes['curso-' + c.id] = { ok: msgCurso(c), pasado: mensajes.curso.pasado }; });
    function vigenteDe(k) {
      if (k === 'proximas') return true;
      if (k === 'taller') return estado['taller:vigente'];
      if (k === 'curso') return estado['curso:vigente'];
      return !!estado[k.replace('curso-', '') + ':vigente'];
    }
    function waDe(k) { return mensajes[k] ? (vigenteDe(k) ? mensajes[k].ok : mensajes[k].pasado) : null; }

    // la próxima cohorte, para la página del curso y el JSON-LD. Sin cohorte por empezar: vigente = false, sin fechas ni inicioISO.
    function cursoProximo() {
      var base = { aforo: cur.cuposTotales, lugar: cur.lugar, clases: cur.clases, horasPorClase: cur.horasPorClase, horas: horasTotales };
      if (!proxima) return Object.assign(base, { id: null, vigente: false, fechas: [], fechasTexto: POR_ANUNCIAR, hora: 'Por confirmar', inicio: null, fin: null, inicioISO: null, cuposLibres: cur.cuposTotales });
      return Object.assign(base, { id: proxima.id, vigente: true, fechas: proxima.fechas.slice(), fechasTexto: fechasCurso(proxima), hora: proxima.hora, inicio: proxima.inicio, fin: proxima.fin,
        inicioISO: proxima.fechas[0] + 'T' + proxima.inicio + ':00-04:00', cuposLibres: proxima.cuposLibres });
    }

    return { hoy: hoy, eventos: ev, estado: estado, datos: datos, lista: lista, mensajes: mensajes, waDe: waDe,
      cohortes: coh, abiertas: abiertas, proxima: proxima, cursoProximo: cursoProximo };
  }

  var api = { EVENTOS: EVENTOS, calcular: calcular, hoyCaracas: hoyCaracas, horario: horario, sumarHoras: sumarHoras, SIN_FECHAS: SIN_FECHAS, POR_ANUNCIAR: POR_ANUNCIAR, URL_CURSO: URL_CURSO };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  // ---------------------------------------------------------------- navegador
  if (typeof window === 'undefined' || typeof document === 'undefined' || window.FV_EVENTOS) return; // en node, o si la página lo carga dos veces
  var win = window, doc = document;
  var R = calcular(hoyCaracas());

  function render() {
    doc.querySelectorAll('[data-ev]').forEach(function (el) {
      var k = el.getAttribute('data-ev');
      if (R.datos[k] !== undefined) el.textContent = R.datos[k];
    });
    doc.querySelectorAll('[data-ev-show]').forEach(function (el) {
      el.classList.toggle('hidden', !R.estado[el.getAttribute('data-ev-show')]);
    });
    doc.querySelectorAll('[data-ev-wa]').forEach(function (el) {
      var m = R.waDe(el.getAttribute('data-ev-wa'));
      if (m) el.setAttribute('href', WA + encodeURIComponent(m));
    });
  }

  win.FV_EVENTOS = {
    eventos: EVENTOS, estado: R.estado, datos: R.datos, refrescar: render, hoy: R.hoy, sinFechas: SIN_FECHAS, porAnunciar: POR_ANUNCIAR, calcular: calcular,
    // lo que viene, en orden de fecha: [{ tipo, id, nombre, fechaISO, inicioISO, texto, url }] (vacía si no hay fechas)
    proximas: function () { return R.lista.slice(); },
    // la cohorte vigente para la página del curso. Sin ninguna por empezar: vigente = false, fechasTexto = «Próxima fecha por anunciar», inicioISO = null.
    cursoProximo: R.cursoProximo
  };
  // Estado de carga: las fechas, horas y precios se marcan como skeleton (el texto de respaldo mantiene el tamaño) hasta que se pintan, y entran con un fundido
  function pintarConEstado() {
    var els = doc.querySelectorAll('[data-ev]');
    els.forEach(function (el) { el.classList.add('skeleton'); el.setAttribute('aria-busy', 'true'); });
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      render();
      els.forEach(function (el) { el.classList.remove('skeleton'); el.removeAttribute('aria-busy'); el.classList.add('fade-in'); setTimeout(function () { el.classList.remove('fade-in'); }, 320); });
    }); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', pintarConEstado); else pintarConEstado();
})();
