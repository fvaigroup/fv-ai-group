/* /triangular/cursos/finanzas-con-ia — convencer y conseguir la inscripción (21 dic 2026). Usa el kit (window.KIT, assets/kit.js + kit-vuelo,
   kit-escena, kit-tiempo, kit-antes y kit-marco). Se carga con defer DESPUÉS de assets/eventos.js (fechas, cupos, precio y cuotas: la única
   fuente), de assets/bcv.js (tasa BCV del día) y del kit.
   Arriba, funciones puras que se prueban en node (tests/finanzas-con-ia.test.js):
     FC.parsear(txt)               «10.000», «10.000,50», «10000.5» → número ≥ 0; vacío → null; texto raro → NaN
     FC.total({ bs, usd, usdt, tasa })   «¿Cuánto tienes hoy?»: dólares = bolívares ÷ tasa + dólares + USDT (1 USDT = 1 dólar) y su valor en
                                   bolívares; sin tasa (vacía o cero) no hay resultado en bolívares y se avisa
     FC.estado(hoy, ev, calc)      lo que la página dice ese día: con cohorte abierta (fechas, horario, cupos, contador, «Reservar mi cupo»)
                                   o sin ella («Próxima fecha por anunciar», «Avísame de la próxima fecha»); todo sale de assets/eventos.js
     FC.cuenta(inicioISO, ahora)   días, horas, minutos y segundos que faltan (null si ya empezó: el contador nunca se queda en cero)
     FC.OPCIONES / FC.ejemplos(id, tasa)   selector «¿Qué quieres resolver?» y los datos ficticios de la maqueta de la portada
   Abajo, la página: pinta el estado del día, el selector, la maqueta (conversación con la IA + hoja que se llena), la calculadora, las pantallas
   de los sábados, el comparador, la forma de pago y el contador.
   Privacidad: lo que el visitante escribe en la calculadora NO se guarda ni se envía: no va a la analítica (solo un evento sin montos), ni a la
   URL, ni a ningún mensaje de WhatsApp; el bloque lleva data-clarity-mask para que Clarity no lo grabe.
   Nombres y montos de ejemplo: ficticios, solo los escribe este archivo, dentro de maquetas rotuladas «Ejemplo ilustrativo».
   Textos redactados para esta página (problemas por opción, datos de ejemplo, avisos de la calculadora): conviene revisarlos. */
(function () {
  'use strict';

  var NODE = typeof module !== 'undefined' && module.exports;
  var EVM = NODE ? require('./eventos.js') : (typeof window !== 'undefined' ? window.FV_EVENTOS : null);
  var WA = 'https://wa.me/584244125386?text=';
  var POR_ANUNCIAR = 'Próxima fecha por anunciar';

  // ---------- formatos (venezolanos: punto de miles, coma decimal) ----------
  function miles(n, dec) {
    n = Number(n) || 0;
    var neg = n < 0; n = Math.abs(n);
    if (dec == null) dec = Math.round(n * 100) % 100 === 0 ? 0 : 2;
    var s = (Math.round(n * Math.pow(10, dec) + 1e-9) / Math.pow(10, dec)).toFixed(dec), p = s.split('.');
    return (neg ? '-' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec ? ',' + p[1] : '');
  }
  function usd(n, dec) { return '$' + miles(n, dec); }            // $100 · $299,99
  function usd2(n) { return '$' + miles(n, 2); }                  // $100,00 (precios y cuotas del curso)
  function bs(n) { return 'Bs ' + miles(n, 2); }
  function mayus(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function r2(n) { return Math.round(n * 100 + 1e-9) / 100; }

  // ---------- calculadora «¿Cuánto tienes hoy, en una sola cifra?» ----------
  function parsear(txt) {
    var t = String(txt == null ? '' : txt).replace(/\s+/g, '');
    if (!t) return null;
    if (!/^[0-9.,]+$/.test(t)) return NaN;
    t = t.replace(/[.,]$/, '');                                   // «1500,» a medio escribir cuenta como 1500
    if (!t) return null;
    var pc = t.lastIndexOf(','), pp = t.lastIndexOf('.');
    if (pc >= 0 && pp > pc) t = t.replace(/,/g, '');             // formato inglés «10,000.50» (Binance, Zelle)
    else if (pc >= 0) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    if (!/^(\d+(\.\d+)?|\.\d+)$/.test(t)) return NaN;
    var n = parseFloat(t);
    return isFinite(n) && n >= 0 ? n : NaN;
  }
  // e = { bs, usd, usdt, tasa }: números (null o vacío = 0; la tasa vacía o cero = sin tasa). NaN en un campo = ese campo está mal escrito.
  function total(e) {
    e = e || {};
    var campos = ['bs', 'usd', 'usdt', 'tasa'], malos = campos.filter(function (k) { return typeof e[k] === 'number' && isNaN(e[k]); });
    if (malos.length) return { valido: false, malos: malos };
    var b = e.bs || 0, d = e.usd || 0, t = e.usdt || 0, tasa = e.tasa > 0 && isFinite(e.tasa) ? e.tasa : 0;
    var dolares = r2(d + t + (tasa ? b / tasa : 0));
    var r = { valido: true, malos: [], vacio: !b && !d && !t, sinTasa: !tasa, faltanBs: !tasa && b > 0, dolares: dolares, bolivares: tasa ? r2(dolares * tasa) : null, aviso: '' };
    if (!tasa) r.aviso = b > 0 ? 'Escribe la tasa BCV del día para sumar tus bolívares y ver el total en bolívares.' : 'Escribe la tasa BCV del día para ver el total en bolívares.';
    return r;
  }

  // ---------- el estado del día: con cohorte abierta o sin ella (todo de assets/eventos.js) ----------
  function estado(hoy, ev, calc) {
    ev = ev || (EVM && (EVM.EVENTOS || EVM.eventos));
    calc = calc || (EVM && EVM.calcular);
    var R = calc(hoy, ev), p = R.cursoProximo(), cur = ev.curso, d = R.datos, vig = !!p.vigente;
    var horas = vig && R.proxima ? R.proxima.horas : p.horas;
    var fechas = vig ? mayus(p.fechasTexto) : POR_ANUNCIAR;
    return {
      vigente: vig,
      fechas: fechas,                                      // «Sábados 6, 13 y 20 de febrero de 2027» o «Próxima fecha por anunciar»
      fechasCorto: vig ? fechas.replace(/ de 20\d\d$/, '') : POR_ANUNCIAR,
      hora: p.hora,                                        // «2:00 a 6:00 pm» o «Por confirmar»
      cupos: d['curso.cupos'],                             // «Máximo 6 personas» o «Quedan 4 cupos»
      cuposLibres: p.cuposLibres, aforo: p.aforo, lugar: p.lugar,
      inicioISO: vig ? p.inicioISO : null,
      clases: cur.clases, horasPorClase: cur.horasPorClase, horas: horas,
      precio: d['curso.precio'], cuotas: cur.cuotas.map(usd2), cuotasTexto: d['curso.cuotas'],
      boton: vig ? 'Reservar mi cupo' : 'Avísame de la próxima fecha',
      wa: R.waDe('curso'),                                 // reserva (con cohorte) o «avísame cuando haya nueva fecha»
      evento: vig ? 'finanzas_reservar' : 'avisame_curso_finanzas',
      paso1: vig ? 'Escríbenos por WhatsApp y confirma que hay cupo disponible.' : 'Escríbenos por WhatsApp y te avisamos apenas abra la próxima fecha.',
      cuando: vig ? fechas.replace(/ de 20\d\d$/, '') + ' · ' + p.hora + ' · ' + d['curso.cupos'] : POR_ANUNCIAR + ' · ' + d['curso.cupos'],
      cierre: vig ? 'Escríbenos y te ayudamos a reservar tu cupo.' : 'Escríbenos y te avisamos apenas abra la próxima fecha.'
    };
  }
  // cuánto falta para el inicio; null si no hay fecha o ya empezó (el contador se oculta, nunca queda en cero)
  function cuenta(inicioISO, ahora) {
    if (!inicioISO) return null;
    var fin = new Date(inicioISO).getTime(), dif = fin - (ahora == null ? Date.now() : ahora);
    if (isNaN(fin) || dif <= 0) return null;
    return { d: Math.floor(dif / 86400000), h: Math.floor(dif / 3600000) % 24, m: Math.floor(dif / 60000) % 60, s: Math.floor(dif / 1000) % 60 };
  }

  // ---------- selector «¿Qué quieres resolver?» ----------
  var OPCIONES = {
    tengo: {
      sabado: 1,
      problemas: [
        'Tienes plata en el banco, en efectivo y en USDT, y no sabes cuánto suma.',
        'Cada vez que cambia la tasa, tus cuentas en bolívares dicen otra cosa.',
        'Anotas en un cuaderno, en el teléfono y en la cabeza.',
        'Para saber cuánto tienes, tienes que sentarte a sacar cuentas.'
      ]
    },
    pagos: {
      sabado: 2,
      problemas: [
        'Te mandan la captura del Pago Móvil y tienes que buscarla en el banco.',
        'Cruzas comprobantes y estados de cuenta a mano.',
        'Al final del mes no sabes quién te pagó y quién no.',
        'Un pago repetido o que nunca llegó se te pasa sin darte cuenta.'
      ]
    },
    gastar: {
      sabado: 3,
      problemas: [
        'Decides cuánto gastar sin saber cuánto te queda.',
        'Llega el alquiler o el proveedor y te agarra corto.',
        'No sabes si este mes te alcanza para comprar más mercancía.',
        'Ves los números del mes cuando el mes ya pasó.'
      ]
    }
  };
  // Datos ficticios de la maqueta de la portada (conversación + hoja). tasa: la BCV en vivo si llegó (los bolívares de ejemplo se calculan con
  // ella); sin tasa en vivo, la celda dice «a tasa BCV». Las filas cuadran con el total (lo comprueba la prueba).
  function ejemplos(id, tasa) {
    function bsDe(n) { return tasa ? bs(n * tasa) : 'a tasa BCV'; }
    if (id === 'pagos') {
      var P = [['María P.', 30, true], ['José R.', 30, false], ['Ana L.', 25, true], ['Carlos D.', 40, true]];
      var falta = P.filter(function (x) { return !x[2]; });
      var ej = { hojaT: 'Pagos de diciembre · Gimnasio Ejemplo', h1: 'Cliente', h2: 'Reportó', h3: 'En el banco', h4: 'Estado',
        pedido: 'Cruza los pagos que me reportaron con el estado de cuenta y dime cuáles faltan.',
        respuesta: 'Cuadran ' + (P.length - falta.length) + ' de ' + P.length + ' pagos. Falta el de ' + falta[0][0] + ': ' + usd(falta[0][1]) + '.',
        totT: 'Por confirmar', total: falta.reduce(function (s, x) { return s + x[1]; }, 0) };
      P.forEach(function (x, i) { var n = i + 1; ej['r' + n + 'a'] = x[0]; ej['r' + n + 'b'] = usd(x[1]); ej['r' + n + 'c'] = x[2] ? usd(x[1]) : '—'; ej['r' + n + 'd'] = x[2] ? 'Cuadra' : 'Falta'; });
      return ej;
    }
    if (id === 'gastar') {
      var G = [['Hoy tienes', 'Sem. 1', 120], ['Te pagan', 'Sem. 2', 180], ['Alquiler', 'Sem. 3', -150], ['Proveedor', 'Sem. 4', -70]];
      var saldo = 0;
      var eg = { hojaT: 'Caja del mes · Bodega Ejemplo', h1: 'Concepto', h2: 'Cuándo', h3: 'Monto', h4: 'Te queda',
        pedido: 'Con lo que tengo, lo que me van a pagar y lo que debo este mes, ¿cuánto puedo gastar sin quedarme corto?', totT: 'Puedes gastar' };
      G.forEach(function (x, i) { var n = i + 1; saldo += x[2]; eg['r' + n + 'a'] = x[0]; eg['r' + n + 'b'] = x[1]; eg['r' + n + 'c'] = (x[2] < 0 ? '−' : i ? '+' : '') + usd(Math.abs(x[2])); eg['r' + n + 'd'] = usd(saldo); });
      eg.total = saldo;
      eg.respuesta = 'Si guardas lo del alquiler y el proveedor, este mes puedes gastar hasta ' + usd(saldo) + ' sin quedarte corto.';
      return eg;
    }
    var T = [['Banco', 'Bs', 40], ['Efectivo', '$', 35], ['Binance', 'USDT', 25], ['Zelle', '$', 20]];
    var et = { hojaT: 'Mi dinero hoy · Bodega Ejemplo', h1: 'Dónde', h2: 'Moneda', h3: 'Monto', h4: 'En $',
      pedido: 'Tengo plata en el banco, en efectivo y en USDT. ¿Cuánto tengo en total, en dólares?', totT: 'Tienes hoy' };
    T.forEach(function (x, i) { var n = i + 1; et['r' + n + 'a'] = x[0]; et['r' + n + 'b'] = x[1]; et['r' + n + 'c'] = x[1] === 'Bs' ? bsDe(x[2]) : x[1] === 'USDT' ? x[2] + ' USDT' : usd(x[2]); et['r' + n + 'd'] = usd(x[2]); });
    et.total = T.reduce(function (s, x) { return s + x[2]; }, 0);
    et.respuesta = 'Sumé tus cuatro cuentas y pasé los bolívares a dólares con la tasa del día: hoy tienes ' + usd(et.total) + '.';
    return et;
  }

  var FC = { parsear: parsear, total: total, estado: estado, cuenta: cuenta, OPCIONES: OPCIONES, ejemplos: ejemplos, miles: miles, usd: usd, usd2: usd2, bs: bs, WA: WA };
  if (NODE) { module.exports = FC; return; }
  if (typeof document === 'undefined') return;
  window.FC = FC;

  var KIT = window.KIT;
  if (!KIT || !KIT.raiz || !EVM) return;
  var R = KIT.raiz;
  function $(s, c) { return (c || R).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || R).querySelectorAll(s)); }
  function poner(el, t) { if (el && t != null && el.textContent !== String(t)) el.textContent = t; }

  // ---------- 1) el estado del día (con fecha o sin fecha) ----------
  var E = estado(EVM.hoy, EVM.eventos, EVM.calcular);
  R.classList.toggle('fc-con-fecha', E.vigente);
  $$('[data-fc]').forEach(function (el) { var k = el.getAttribute('data-fc'); if (E[k] != null) poner(el, E[k]); });
  $$('[data-fc-cuota]').forEach(function (el) { poner(el, E.cuotas[+el.getAttribute('data-fc-cuota')]); });
  $$('[data-fc-solo]').forEach(function (el) { el.hidden = (el.getAttribute('data-fc-solo') === 'con') !== E.vigente; });
  $$('[data-fc-cta]').forEach(function (a) {
    a.href = WA + encodeURIComponent(E.wa);
    poner($('[data-fc-cta-t]', a) || a, E.boton);
    a.setAttribute('data-evento', E.evento);
    a.setAttribute('data-estado', E.vigente ? 'con-fecha' : 'sin-fecha');
    if (E.vigente && a.getAttribute('data-cta') === 'curso_sin_fechas') a.setAttribute('data-cta', 'fecha');
  });
  // cifras de «Lo esencial»: el valor de la fuente; cuentan al verse (con reduced-motion, directo)
  $$('[data-fc-cuenta]').forEach(function (el) {
    var v = Number(E[el.getAttribute('data-fc-cuenta')]);
    if (!v) return;
    poner(el, v);
    if (!KIT.reducir) { poner(el, 0); KIT.alVer(el.closest('li') || el, function () { KIT.contar(el, v, v > 9 ? 1400 : 900); }, 0.5); }
  });
  // sillas: una por persona del aforo; las ocupadas se ven apagadas (solo con una cohorte abierta)
  $$('[data-fc-sillas]').forEach(function (s) {
    s.textContent = '';
    var ocupadas = E.vigente ? Math.max(0, E.aforo - E.cuposLibres) : 0;
    for (var i = 0; i < E.aforo; i++) { var x = document.createElement('i'); if (i >= E.aforo - ocupadas) x.className = 'is-ocupada'; s.appendChild(x); }
  });

  // contador hasta el inicio (solo con una cohorte abierta y mientras falte; nunca se queda en cero)
  (function () {
    var box = $('[data-fc-contador]');
    if (!box || !E.inicioISO || !cuenta(E.inicioISO)) { if (box) box.hidden = true; return; }
    var celdas = { d: $('[data-cd="d"]', box), h: $('[data-cd="h"]', box), m: $('[data-cd="m"]', box), s: $('[data-cd="s"]', box) };
    var lector = $('[data-fc-contador-sr]', box), timer = 0;
    function dos(n) { return (n < 10 ? '0' : '') + n; }
    function tic() {
      var c = cuenta(E.inicioISO);
      if (!c) { box.hidden = true; parar(); return; }
      poner(celdas.d, dos(c.d)); poner(celdas.h, dos(c.h)); poner(celdas.m, dos(c.m)); poner(celdas.s, dos(c.s));
      poner(lector, 'Faltan ' + c.d + ' días y ' + c.h + ' horas para el primer sábado.');
    }
    function parar() { if (timer) { clearInterval(timer); timer = 0; } }
    tic();
    box.hidden = false;
    KIT.alVisible(box, function (v) { if (v && !box.hidden) { tic(); if (!timer) timer = setInterval(tic, 1000); } else parar(); });
  })();

  // ---------- 2) selector + maqueta de la portada (conversación con la IA y hoja que se llena) ----------
  var tasaViva = 0;
  var O = {};
  function armarO() {
    Object.keys(OPCIONES).forEach(function (id) {
      var op = OPCIONES[id], s = (EVM.eventos.curso.sabados || [])[op.sabado - 1];
      var ej = ejemplos(id, tasaViva);
      O[id] = O[id] || {};
      O[id].k = { sabado: 'Sábado ' + op.sabado + (s ? ': «' + s.titulo + '»' : '') };
      O[id].listas = { problemas: op.problemas };
      O[id].ej = ej;
    });
  }
  armarO();
  var maq = $('[data-fc-maq]');
  function marcar() { $$('[data-fc-celda]', maq || R).forEach(function (c) { c.classList.toggle('is-mal', c.textContent === 'Falta'); }); }
  KIT.selector({ opciones: O, inicial: 'tengo', evento: 'finanzas_resolver' });
  marcar();
  if (window.FV_BCV) window.FV_BCV.onChange(function (st) {
    if (!st || !st.live || !st.rate || st.rate === tasaViva) return;
    tasaViva = st.rate; armarO(); KIT.poner(KIT.sel()); marcar();
  });
  if (maq) {
    var pedido = $('[data-fc-pedido]', maq), tot = $('[data-fc-total]', maq), cancelar = null;
    var actual = function () { return O[KIT.sel()] ? O[KIT.sel()].ej : ejemplos('tengo', 0); };
    var N = parseInt(maq.getAttribute('data-pasos'), 10) || 4;
    maq.addEventListener('kit:paso', function (e) {
      var paso = e.detail && e.detail.paso, ej = actual();
      if (paso === 0) { if (cancelar) cancelar(); cancelar = null; poner(pedido, ''); poner(tot, ''); }
      if (paso === 1 && !KIT.reducir) cancelar = KIT.teclear(pedido, ej.pedido, 16);
      if (paso >= N) {
        if (KIT.reducir || !pedido.textContent) poner(pedido, ej.pedido);
        KIT.contar(tot, ej.total, 700, function (v) { return usd(Math.round(v)); });
      }
    });
    if (maq.getAttribute('data-paso') === String(N)) { poner(pedido, actual().pedido); poner(tot, usd(actual().total)); }
    KIT.alCambiar(function () { marcar(); if (KIT.escena) KIT.escena(maq).reiniciar(); });
  }

  // ---------- 3) datos de ejemplo de las pantallas de los sábados y del comparador (ficticios) ----------
  function bsDe(n) { return tasaViva ? bs(n * tasaViva) : 'a tasa BCV'; }
  function pantallas() {
    KIT.ejemplos({
      // Sábado 1: hoja multitasas
      s1T: 'Mi dinero · Bodega Ejemplo', s1a: bsDe(40), s1b: usd(40), s1c: usd(35), s1d: '25 USDT', s1e: usd(25), s1Tot: usd(100),
      // Sábado 2: pagos que se emparejan con el estado de cuenta
      s2T: 'Pagos · Gimnasio Ejemplo', s2n1: 'María P.', s2n2: 'Ana L.', s2n3: 'José R.', s2m1: usd(30), s2m2: usd(25), s2m3: usd(30),
      s2b1: 'Ref. 4821', s2b2: 'Ref. 7730', s2b3: 'Sin movimiento',
      // Sábado 3: proyección de caja
      s3T: 'Caja de 4 semanas · Bodega Ejemplo', s3w1: usd(120), s3w2: usd(300), s3w3: usd(150), s3w4: usd(80), s3Tot: usd(80),
      // antes y después
      aHoja: 'Pagos dic.', aChat1: 'María P.', aChat2: 'José R.', aCap: 'Pago Móvil · Ref. 4821',
      dNeg: 'Pagos de diciembre · Gimnasio Ejemplo', d1: 'María P.', d1s: usd(30) + ' · Pago Móvil · Ref. 4821', d2: 'Ana L.', d2s: usd(25) + ' · Zelle',
      d3: 'Carlos D.', d3s: usd(40) + ' · Pago Móvil · Ref. 1187', d4: 'José R.', d4s: usd(30) + ' · no aparece en el banco'
    });
  }
  pantallas();
  if (window.FV_BCV) window.FV_BCV.onChange(function (st) { if (st && st.live && st.rate) pantallas(); });

  // ---------- 4) calculadora: lo que escribes no se guarda ni se envía ----------
  (function () {
    var caja = $('[data-fc-calc]');
    if (!caja) return;
    var form = $('form', caja);
    var campos = {}; $$('[data-fc-campo]', caja).forEach(function (i) { campos[i.getAttribute('data-fc-campo')] = i; });
    var outUsd = $('[data-fc-res="usd"]', caja), outBs = $('[data-fc-res="bs"]', caja), outAviso = $('[data-fc-res="aviso"]', caja), outDet = $('[data-fc-res="detalle"]', caja);
    var chip = $('[data-fc-tasa-estado]', caja);
    var tocadaTasa = false, usado = false;
    function error(k, msg) {
      var p = $('[data-fc-err="' + k + '"]', caja);
      poner(p, msg || '');
      if (msg) campos[k].setAttribute('aria-invalid', 'true'); else campos[k].removeAttribute('aria-invalid');
    }
    function pintar() {
      var v = {};
      Object.keys(campos).forEach(function (k) { v[k] = parsear(campos[k].value); });
      var r = total(v);
      Object.keys(campos).forEach(function (k) { error(k, typeof v[k] === 'number' && isNaN(v[k]) ? 'Usa solo números (por ejemplo 10.000,50).' : ''); });
      if (!r.valido) { poner(outUsd, '—'); poner(outBs, ''); poner(outAviso, 'Revisa el campo marcado.'); poner(outDet, ''); return; }
      poner(outUsd, usd(r.dolares, 2));
      poner(outBs, r.bolivares != null && !r.vacio ? 'Equivale a ' + bs(r.bolivares) : '');
      poner(outAviso, r.aviso);
      poner(outDet, r.faltanBs ? 'Este total aún no cuenta tus bolívares.' : r.vacio ? 'Escribe lo que tienes en cada moneda.' : '');
      if (!usado && !r.vacio) { usado = true; KIT.evento('finanzas_calculadora'); } // sin montos: solo que se usó
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); pintar(); });
    form.addEventListener('input', function (e) { if (e.target === campos.tasa) tocadaTasa = true; pintar(); });
    // tasa BCV: solo se prellena si llegó en vivo; si no carga, el visitante la escribe (nunca una tasa vieja sin avisar)
    var vivo = false;
    function fecha(iso) { try { return new Date(iso).toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Caracas' }); } catch (e) { return ''; } }
    function sinTasa() { if (!vivo) poner(chip, 'No pudimos cargar la tasa BCV de hoy. Escríbela tú para ver el total.'); caja.classList.add('is-sin-tasa'); }
    if (window.FV_BCV) {
      window.FV_BCV.onChange(function (st) {
        if (st && st.live && st.rate) {
          vivo = true; caja.classList.remove('is-sin-tasa');
          var f = fecha(st.fecha);
          poner(chip, 'Tasa BCV de hoy' + (f ? ' (' + f + ')' : '') + ': ' + bs(st.rate) + '. Puedes cambiarla.');
          if (!tocadaTasa && !campos.tasa.value) { campos.tasa.value = miles(st.rate, 2); pintar(); }
        } else if (st && !st.cargando) sinTasa();
      });
    }
    setTimeout(function () { if (!vivo) sinTasa(); }, window.FV_BCV ? 9000 : 0);
    pintar();
  })();

  // ---------- 5) forma de pago sobre los tres sábados ----------
  (function () {
    var caja = $('[data-fc-pago]');
    if (!caja) return;
    $$('input[name="fc-forma"]', caja).forEach(function (i) {
      i.addEventListener('change', function () {
        if (!i.checked) return;
        caja.setAttribute('data-forma', i.value);
        KIT.evento('finanzas_forma_pago', { forma: i.value });
      });
    });
  })();
})();
