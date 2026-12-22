/* /triangular/cursos — lleva al curso en segundos (21 dic 2026). Usa el kit (window.KIT, assets/kit.js + kit-vuelo, kit-escena y kit-marco).
   Se carga con defer DESPUÉS de assets/eventos.js (fechas, cupos, precio y sábados del curso: la única fuente) y del kit.
   Arriba, funciones puras que se prueban en node (tests/cursos.test.js):
     CU.cursos(ev)                  los cursos de la página, en orden: ev.cursos si algún día hay varios; hoy, [ev.curso]
     CU.tarjeta(curso, hoy, calc)   lo que muestra la tarjeta de un curso ese día (fecha o «Próxima fecha por anunciar», cupos, precio,
                                    sábados, WhatsApp de reserva o de aviso)
     CU.lista(hoy, ev, calc)        una tarjeta por curso
     CU.PREGUNTAS / CU.paraTi(resp, sabados)   «¿Es para ti?»: qué sábado te sirve más según tres respuestas de sí o no (sin puntaje)
   Abajo, la página: pinta las tarjetas desde la lista (el HTML trae la del curso sin fechas, para leer sin JS), arma «¿Es para ti?»,
   escribe los datos de ejemplo de la hoja de cálculo de la portada y teclea el pedido a la IA.
   Para sumar otro curso: dale a assets/eventos.js una lista EVENTOS.cursos con objetos de la misma forma que EVENTOS.curso (nombre, url,
   lugar, precio, cuotas, cuposTotales, clases, horasPorClase, resumen, sabados, cohortes); la página clona la tarjeta por cada uno.
   Nombres y montos de ejemplo: ficticios, solo los escribe este archivo, dentro de la maqueta rotulada «Ejemplo ilustrativo».
   Textos redactados para esta página (respuestas de «¿Es para ti?», datos de ejemplo): conviene revisarlos. */
(function () {
  'use strict';

  // ---------- funciones puras ----------
  var WA = 'https://wa.me/584244125386?text=';
  var EVM = (typeof module !== 'undefined' && module.exports) ? require('./eventos.js') : (typeof window !== 'undefined' ? window.FV_EVENTOS : null);
  var URL_CURSO = '/triangular/cursos/finanzas-con-ia';

  function cursos(ev) { return ev && Array.isArray(ev.cursos) && ev.cursos.length ? ev.cursos : (ev && ev.curso ? [ev.curso] : []); }
  function mayus(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function slug(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  function tarjeta(c, hoy, calc) {
    calc = calc || (EVM && EVM.calcular);
    var R = calc(hoy, { taller: null, curso: c });
    var p = R.cursoProximo();
    var cuotas = (c.cuotas || []).length;
    return {
      id: c.id || slug(c.nombre),
      nombre: c.nombre,
      url: c.url || URL_CURSO,
      resumen: c.resumen || '',
      modalidad: 'Presencial en ' + c.lugar,
      duracion: c.clases + ' sábados de ' + c.horasPorClase + ' horas',
      aforo: R.datos['curso.cupos'],                     // «Máximo 6 personas» o «Quedan 4 cupos» (de la cohorte abierta)
      precio: R.datos['curso.precio'],
      pago: cuotas > 1 ? 'en ' + cuotas + ' cuotas' : '',
      vigente: p.vigente,
      fecha: mayus(p.fechasTexto),                       // «Sábados 6, 13 y 20 de febrero de 2027» o «Próxima fecha por anunciar»
      hora: p.vigente ? p.hora : '',
      wa: R.waDe('curso'),                               // reserva (con cohorte) o «avísame cuando haya nueva fecha»
      waTexto: p.vigente ? 'Reservar por WhatsApp' : 'Avísame de la próxima fecha',
      sabados: (c.sabados || []).map(function (s, i) { return { n: i + 1, titulo: s.titulo, resumen: s.resumen }; })
    };
  }
  function lista(hoy, ev, calc) { return cursos(ev).map(function (c) { return tarjeta(c, hoy, calc); }); }

  // «¿Es para ti?»: cada pregunta apunta a un sábado. No es un examen: no hay puntaje ni respuesta correcta.
  var PREGUNTAS = [
    { id: 'tasas', pregunta: '¿Cobras en bolívares y en dólares?', sabado: 1, porque: 'Porque cobras en bolívares y en dólares.' },
    { id: 'mano', pregunta: '¿Cuadras los pagos a mano?', sabado: 2, porque: 'Porque cuadras los pagos a mano.' },
    { id: 'gasto', pregunta: '¿Decides cuánto gastar sin saber cuánto te queda?', sabado: 3, porque: 'Porque decides cuánto gastar sin saber cuánto te queda.' }
  ];
  // resp = { tasas: 'si'|'no', mano: …, gasto: … }; sabados = [{ titulo }] (de los datos del curso)
  function paraTi(resp, sabados) {
    resp = resp || {};
    sabados = sabados || [];
    var respondidas = PREGUNTAS.filter(function (q) { return resp[q.id] === 'si' || resp[q.id] === 'no'; }).length;
    var si = PREGUNTAS.filter(function (q) { return resp[q.id] === 'si'; });
    var nums = si.map(function (q) { return q.sabado; });
    function nombre(n) { var s = sabados[n - 1]; return 'Sábado ' + n + (s ? ', «' + s.titulo + '»' : ''); }
    var completo = respondidas === PREGUNTAS.length, texto;
    if (!completo) texto = 'Responde las tres y te decimos qué sábado te sirve más.';
    else if (!nums.length) texto = 'Con tres «no», parece que ya llevas tu plata en orden. Revisa el temario por si algo más te sirve.';
    else if (nums.length === 1) texto = 'El que más te sirve: ' + nombre(nums[0]) + '.';
    else if (nums.length === PREGUNTAS.length) texto = 'Te sirven los tres sábados: el curso completo es para ti.';
    else texto = 'Los que más te sirven: ' + nums.map(nombre).join(' y ') + '.';
    return {
      completo: completo,
      respondidas: respondidas,
      sabados: nums,                                       // los sábados que te sirven (los de cada «sí»)
      porque: PREGUNTAS.reduce(function (o, q) { if (resp[q.id] === 'si') o[q.sabado] = q.porque; return o; }, {}),
      texto: texto
    };
  }

  var CU = { cursos: cursos, tarjeta: tarjeta, lista: lista, PREGUNTAS: PREGUNTAS, paraTi: paraTi, WA: WA };
  if (typeof module !== 'undefined' && module.exports) { module.exports = CU; return; }
  if (typeof document === 'undefined') return;
  window.CU = CU;

  var KIT = window.KIT;
  if (!KIT || !KIT.raiz || !EVM) return;
  var R = KIT.raiz, num = KIT.num;
  function $(s, c) { return (c || R).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || R).querySelectorAll(s)); }
  function poner(el, t) { if (el && t != null && el.textContent !== t) el.textContent = t; }

  // ---------- las tarjetas de los cursos, desde los datos (el HTML trae la del curso sin fechas) ----------
  var hoy = EVM.hoy;
  var TARJETAS = lista(hoy, EVM.eventos, EVM.calcular);
  var caja = $('[data-cu-cursos]');
  var plantilla = caja && $('[data-cu-curso]', caja);
  function pintar(el, t) {
    el.setAttribute('data-cu-curso', t.id);
    el.classList.toggle('is-vigente', t.vigente);
    ['nombre', 'resumen', 'modalidad', 'duracion', 'aforo', 'precio', 'pago', 'fecha', 'hora'].forEach(function (k) { poner($('[data-cu="' + k + '"]', el), t[k]); });
    $$('[data-cu-url]', el).forEach(function (a) { a.href = t.url; a.setAttribute('data-product', t.id); });
    var wa = $('[data-cu-wa]', el);
    if (wa && t.wa) { wa.href = WA + encodeURIComponent(t.wa); poner(wa, t.waTexto); wa.setAttribute('data-product', t.id); wa.setAttribute('data-estado', t.vigente ? 'con-fecha' : 'sin-fecha'); }
    var ol = $('[data-cu-sabados]', el), li0 = ol && ol.children[0];
    if (ol && li0 && t.sabados.length) {
      while (ol.children.length > t.sabados.length) ol.removeChild(ol.lastElementChild);
      t.sabados.forEach(function (s, i) {
        var li = ol.children[i] || ol.appendChild(li0.cloneNode(true));
        poner($('[data-cu-sab="n"]', li), 'Sábado ' + s.n);
        poner($('[data-cu-sab="titulo"]', li), s.titulo);
        poner($('[data-cu-sab="resumen"]', li), s.resumen);
      });
    }
  }
  if (plantilla && TARJETAS.length) {
    TARJETAS.forEach(function (t, i) {
      var el = i === 0 ? plantilla : caja.appendChild(plantilla.cloneNode(true));
      pintar(el, t);
    });
  }
  // aforo de la sección «Cómo es» (sillas) y los datos sueltos del primer curso
  var primero = TARJETAS[0];
  if (primero) {
    var aforo = EVM.eventos.curso.cuposTotales;
    $$('[data-cu-sillas]').forEach(function (s) {
      if (s.children.length === aforo) return;
      s.textContent = '';
      for (var i = 0; i < aforo; i++) s.appendChild(document.createElement('i'));
    });
    $$('[data-cu-dato="aforo"]').forEach(function (el) { poner(el, 'Máximo ' + aforo + ' personas'); });
  }

  // ---------- «¿Es para ti?» ----------
  var pt = $('[data-cu-parati]');
  var ultimo = '';
  function respuestas() {
    var r = {};
    PREGUNTAS.forEach(function (q) { var i = $('input[name="cu-' + q.id + '"]:checked', pt); if (i) r[q.id] = i.value; });
    return r;
  }
  function pintarParaTi() {
    var sab = (EVM.eventos.curso.sabados || []);
    var res = paraTi(respuestas(), sab);
    poner($('[data-cu-parati-texto]', pt), res.texto);
    $$('[data-cu-parati-sab]', pt).forEach(function (li) {
      var n = parseInt(li.getAttribute('data-cu-parati-sab'), 10);
      var si = res.sabados.indexOf(n) > -1;
      li.classList.toggle('is-si', si);
      var p = $('[data-cu-parati-porque]', li);
      if (p) { poner(p, si ? res.porque[n] : ''); p.hidden = !si; }
    });
    var clave = res.completo ? (res.sabados.join(',') || 'ninguno') : '';
    if (clave && clave !== ultimo) KIT.evento('cursos_para_ti', { sabados: clave });
    ultimo = clave;
  }
  if (pt) {
    // títulos de los sábados desde los datos (el HTML trae los mismos)
    (EVM.eventos.curso.sabados || []).forEach(function (s, i) { poner($('[data-cu-parati-sab="' + (i + 1) + '"] [data-cu-sab="titulo"]', pt), s.titulo); });
    $$('input[type="radio"]', pt).forEach(function (i) { i.addEventListener('change', pintarParaTi); });
    pintarParaTi();
  }

  // ---------- portada: hoja de cálculo desordenada que se ordena mientras se le pide ayuda a la IA (datos ficticios) ----------
  var M = { harina: 45, zelle: 30, usdt: 20, luzBs: 3000, luz: 15, pmBs: 12000, pm: 60 };
  var queda = M.zelle + M.usdt + M.pm - M.harina - M.luz;
  var PEDIDO = 'Ordena por fecha, pásalo todo a dólares y dime cuánto me queda.';
  KIT.ejemplos({
    hojaT: 'Caja de diciembre · Bodega Ejemplo',
    // desordenada: fechas en cualquier formato, monedas mezcladas, conceptos a medias
    c1f: '12/12', c1c: 'pago movil jose', c1m: 'Bs ' + KIT.miles(M.pmBs),
    c2f: '5 dic', c2c: 'Zelle maria', c2m: String(M.zelle),
    c3f: '03-12', c3c: 'PROVEEDOR harina', c3m: '-' + M.harina + '$',
    c4f: '8/12', c4c: 'usdt ana', c4m: M.usdt + ' usdt',
    c5f: '¿?', c5c: 'luz', c5m: '-' + KIT.miles(M.luzBs),
    // ordenada: por fecha, con la moneda de origen y todo en dólares
    o1f: '03/12', o1c: 'Proveedor de harina', o1u: '$', o1m: '−' + num(M.harina),
    o2f: '05/12', o2c: 'Zelle · María P.', o2u: '$', o2m: '+' + num(M.zelle),
    o3f: '08/12', o3c: 'USDT · Ana L.', o3u: 'USDT', o3m: '+' + num(M.usdt),
    o4f: '10/12', o4c: 'Luz', o4u: 'Bs', o4m: '−' + num(M.luz),
    o5f: '12/12', o5c: 'Pago Móvil · José R.', o5u: 'Bs', o5m: '+' + num(M.pm),
    oTotT: 'Te queda este mes', oTot: num(queda),
    pedido: PEDIDO,
    respuesta: 'Listo: ordené tus 5 movimientos y los pasé a dólares. Este mes te quedan ' + num(queda) + '.'
  });
  var hoja = $('[data-cu-hoja]');
  if (hoja && !KIT.reducir) {
    var pedido = $('[data-ej="pedido"]', hoja), tot = $('[data-ej="oTot"]', hoja), parar = null;
    hoja.addEventListener('kit:paso', function (e) {
      var paso = e.detail && e.detail.paso;
      if (paso === 0) { if (parar) parar(); parar = null; if (pedido) pedido.textContent = ''; }
      if (paso === 1 && pedido) parar = KIT.teclear(pedido, PEDIDO, 14);
      if (paso === 4 && tot) KIT.contar(tot, queda, 700, function (v) { return num(Math.round(v)); });
    });
  }
})();
