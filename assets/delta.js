/* /triangular/delta — ayuda a elegir la app de Delta (21 dic 2026). Usa el kit (window.KIT, assets/kit.js + kit-vuelo, kit-escena, kit-antes).
   Se carga con defer DESPUÉS del kit y de assets/logistica-calc.js (de ahí salen los precios de Delta Logística: window.LOG_PLANES).
   Arriba, funciones puras que se prueban en node (tests/delta.test.js):
     DL.APPS                       las cuatro apps: nombre, qué resuelve, estado ('demo' | 'pronto') y página
     DL.precioTexto(id, planes)    «Básico $30, Intermedio $90 o Avanzado $210 al mes» · «Precio en tu demo» · «Próximamente»
     DL.mensaje(ids, planes)       el mensaje de WhatsApp de «Arma tu Delta» (empieza con «Hola F&V»; nunca suma un total)
     DL.waUrl(ids, planes)
   Abajo, la página:
     - Selector «¿Qué llevas hoy en cuaderno o Excel?» (KIT.selector): abre la app en la ventana de la portada, cambia los problemas,
       el botón principal y el mensaje de WhatsApp. Sin elegir: la ventana muestra el inicio de Delta con las cuatro apps.
     - Una sola maqueta en movimiento a la vez: de las escenas de la página solo corre la que más se ve (al menos la mitad).
     - «Arma tu Delta»: casillas nativas → resumen, estados, precios de la fuente y mensaje listo.
     - Botón de subir, barra de progreso, barra de carga entre páginas y estela del cursor (lo mismo que /contacto, sin JS en línea).
   Nombres y montos de ejemplo: ficticios, solo los escribe este archivo, dentro de maquetas rotuladas «Ejemplo ilustrativo».
   Textos redactados para esta página (problemas, datos de ejemplo, qué resuelve cada app): conviene revisarlos. */
(function () {
  'use strict';

  // ---------- funciones puras ----------
  var WA = 'https://wa.me/584244125386?text=';
  var APPS = [
    { id: 'cobranza', nombre: 'Cobranza', resuelve: 'Cobra lo recurrente: recuerda por WhatsApp y te dice quién debe.', estado: 'demo', url: '/triangular/cobranza' },
    { id: 'logistica', nombre: 'Delta Logística', resuelve: 'Te dice cuánto te deja cada viaje y cada camión.', estado: 'demo', url: '/triangular/delta/logistica' },
    { id: 'cont-app', nombre: 'Cont App', resuelve: 'Tus facturas por foto y cuánto ganas en dólares.', estado: 'pronto', url: '/triangular/cont-app' },
    { id: 'dist-app', nombre: 'Dist App', resuelve: 'Pedidos con el precio del día, almacén y margen.', estado: 'pronto', url: '/triangular/dist-app' }
  ];
  var ESTADO = { demo: 'Pide tu demo', pronto: 'Próximamente' };
  function app(id) { for (var i = 0; i < APPS.length; i++) if (APPS[i].id === id) return APPS[i]; return null; }
  function dolares(n) { return '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function precioTexto(id, planes) {
    var a = app(id);
    if (!a) return '';
    if (a.estado === 'pronto') return 'Próximamente';
    if (id === 'logistica') {
      if (!planes || !planes.length) return 'Precio publicado en su página';
      var p = planes.map(function (x) { return x.nombre + ' ' + dolares(x.base); });
      return p.slice(0, -1).join(', ') + ' o ' + p[p.length - 1] + ' al mes';
    }
    return 'Precio en tu demo';
  }
  // Una línea por app, en el orden de APPS. Sin total: solo Delta Logística tiene precio publicado.
  function mensaje(ids, planes) {
    var sel = APPS.filter(function (a) { return (ids || []).indexOf(a.id) >= 0; });
    if (!sel.length) return 'Hola F&V, quiero saber qué app de Delta me sirve.';
    var lineas = sel.map(function (a) {
      if (a.estado === 'pronto') return '• ' + a.nombre + ': próximamente, avísame cuando esté lista';
      if (a.id === 'logistica') return '• ' + a.nombre + ': ' + (planes && planes.length ? 'desde ' + dolares(planes[0].base) + ' al mes' : 'precio publicado en su página');
      return '• ' + a.nombre + ': quiero ver el precio en la demo';
    });
    return 'Hola F&V, quiero armar mi Delta con ' + (sel.length === 1 ? 'esta app' : 'estas apps') + ':\n' + lineas.join('\n') + '\n¿Me ayudas a empezar?';
  }
  function waUrl(ids, planes) { return WA + encodeURIComponent(mensaje(ids, planes)); }

  var DL = { APPS: APPS, ESTADO: ESTADO, precioTexto: precioTexto, mensaje: mensaje, waUrl: waUrl };
  if (typeof module !== 'undefined' && module.exports) { module.exports = DL; return; }
  if (typeof document === 'undefined') return;
  window.DL = DL;

  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;
  var num = KIT.num, R = KIT.raiz, reducir = KIT.reducir;
  var PLANES = (window.LOG_PLANES && window.LOG_PLANES.PLANES) || null;
  function $(s, c) { return (c || R).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || R).querySelectorAll(s)); }

  // ---------- precios de Delta Logística desde su fuente (el HTML trae los mismos para leer sin JS; la prueba los compara) ----------
  if (PLANES) $$('[data-dl-precio]').forEach(function (el) {
    var k = el.getAttribute('data-dl-precio');
    PLANES.forEach(function (p) { if (p.k === k && el.textContent !== dolares(p.base)) el.textContent = dolares(p.base); });
  });

  // ---------- selector «¿Qué llevas hoy en cuaderno o Excel?» ----------
  var O = {
    todas: {
      k: { btn: 'Ver las cuatro apps', url: '#apps', wtxt: 'Escríbenos por WhatsApp' },
      listas: { problemas: [
        'Los cobros del mes viven en un cuaderno y no sabes quién te debe.',
        'No sabes cuánto te dejó cada viaje después de gasoil, peajes y viáticos.',
        'Las facturas se acumulan en una caja hasta fin de mes.',
        'Anotas los pedidos en el chat y no sabes qué queda en el almacén.'] },
      wa: 'Hola F&V, quiero saber qué app de Delta me sirve.'
    },
    cobranza: {
      k: { btn: 'Conoce Cobranza', url: '/triangular/cobranza', wtxt: 'Pide tu demo por WhatsApp' },
      listas: { problemas: [
        'Pasas el día escribiéndole a cada cliente para recordarle que pague.',
        'Te mandan la captura del Pago Móvil y tienes que buscarla en el banco.',
        'El cuaderno dice que José pagó, pero no recuerdas si fue este mes o el pasado.',
        'Cuando sube la tasa, recalculas a mano lo que te debe cada uno.'] },
      wa: 'Hola F&V, quiero una demo de Cobranza.'
    },
    logistica: {
      k: { btn: 'Conoce Delta Logística', url: '/triangular/delta/logistica', wtxt: 'Pide tu demo por WhatsApp' },
      listas: { problemas: [
        'Sabes cuánto cobraste por el flete, pero no cuánto te quedó.',
        'Los recibos de gasoil y peajes se pierden entre la cabina y la oficina.',
        'Para saber en qué va un viaje tienes que llamar al chofer.',
        'No sabes qué camión te deja más y cuál te cuesta.'] },
      wa: 'Hola F&V, quiero una demo de Delta Logística.'
    },
    'cont-app': {
      k: { btn: 'Conoce Cont App', url: '/triangular/cont-app', wtxt: 'Avísame cuando esté listo' },
      listas: { problemas: [
        'Las facturas de compra se acumulan en una caja o en el chat.',
        'Tu contador te pide los papeles cada mes y siempre falta alguno.',
        'Vendes en bolívares y en dólares, y no sabes cuánto ganas en dólares.',
        'Pasas las facturas a una hoja de Excel, una por una.'] },
      wa: 'Hola F&V, quiero saber de Cont App'
    },
    'dist-app': {
      k: { btn: 'Conoce Dist App', url: '/triangular/dist-app', wtxt: 'Avísame cuando esté listo' },
      listas: { problemas: [
        'Tus vendedores toman pedidos con la lista de precios de la semana pasada.',
        'No sabes qué queda en el almacén hasta que vas a contar.',
        'La mercancía en consignación se anota en un cuaderno aparte.',
        'Vendes mucho, pero no sabes cuánto margen te deja cada pedido.'] },
      wa: 'Hola F&V, quiero saber de Dist App'
    }
  };
  var PRODUCTO = { todas: 'delta', cobranza: 'cobranza', logistica: 'delta-logistica', 'cont-app': 'cont-app', 'dist-app': 'dist-app' };

  // ---------- datos de ejemplo (ficticios) ----------
  var V = { tarifa: 220, gasoil: 48, peajes: 27, venta: 186, costo: 150, cajas: 12, stock: 40 };
  KIT.ejemplos({
    // ventana de la portada
    vCobNeg: 'Academia Ejemplo', vCobN1: 'María P.', vCobN2: 'José R.', vCobN3: 'Ana L.',
    vCobM1: 'Mensualidad · ' + num(30), vCobM2: 'Vence hoy · ' + num(30), vCobM3: 'Pago Móvil · ' + num(30), vCobTotal: num(1240),
    vLogNeg: 'Transporte Ejemplo', vLogR1: 'Valencia → Maracay', vLogR2: 'Valencia → Puerto Cabello', vLogR3: 'Valencia → Barquisimeto',
    vLogG1: '+' + num(118), vLogG2: '+' + num(145), vLogG3: '+' + num(210), vLogTotal: num(473),
    vContNeg: 'Bodega Ejemplo', vContF1: 'Distribuidora Ejemplo', vContF2: 'Ferretería Ejemplo', vContF3: 'Papelería Ejemplo',
    vContM1: 'Compra · ' + num(186), vContM2: 'Compra · ' + num(42), vContM3: 'Gasto · ' + num(15), vContTotal: '3 facturas',
    vDistNeg: 'Distribuidora Ejemplo', vDistP1: 'Bodega Ejemplo', vDistP2: 'Abasto Ejemplo', vDistP3: 'Panadería Ejemplo',
    vDistM1: '12 cajas · ' + num(186), vDistM2: '8 cajas · ' + num(124), vDistM3: '5 cajas · ' + num(77), vDistTotal: num(64),
    // Cobranza: recordatorio → pago → al día
    cobNeg: 'Academia Ejemplo', cobIni: 'JR', cobCli: 'José R.', cobConcepto: 'Mensualidad de diciembre · ' + num(30),
    cobRecordatorio: 'Hola José, tu mensualidad de ' + num(30) + ' vence hoy. Puedes pagar por Pago Móvil o Zelle.',
    cobRespuesta: 'Listo, ya pagué por Pago Móvil.', cobMonto: num(30), cobFinal: 'José R. pasó a «Al día».',
    // Delta Logística: tarifa − gastos = ganancia
    logNeg: 'Transporte Ejemplo', logRuta: 'Viaje 128 · Valencia → Puerto Cabello', logCamion: 'Camión NPR · Chofer: Luis M.',
    logTarifa: num(V.tarifa), logGasoil: '−' + num(V.gasoil), logPeajes: '−' + num(V.peajes), logGana: num(V.tarifa - V.gasoil - V.peajes),
    // Cont App: foto de la factura → registro
    contNeg: 'Bodega Ejemplo', contProv: 'Distribuidora Ejemplo', contItem1: 'Harina (10)', contItem2: 'Aceite (6)',
    contI1: num(120), contI2: num(66), contTotal: num(186), contFecha: '18/12', contCat: 'Compras', contFinal: 'Registrada en tus compras del mes.',
    // Dist App: pedido → almacén → margen
    distNeg: 'Distribuidora Ejemplo', distCli: 'Bodega Ejemplo', distProd: V.cajas + ' cajas de harina', distPrecio: 'Precio del día · ' + num(V.venta),
    distAlm: 'Almacén Valencia', distAntes: String(V.stock), distDespues: (V.stock - V.cajas) + ' cajas',
    distVenta: num(V.venta), distCosto: '−' + num(V.costo), distMargen: num(V.venta - V.costo)
  });
  // barra de la tarifa: cuánto se va en cada gasto y cuánto queda
  var barra = $('[data-dl-barra]');
  if (barra) {
    barra.style.setProperty('--dl-g1', (V.gasoil / V.tarifa * 100).toFixed(1) + '%');
    barra.style.setProperty('--dl-g2', (V.peajes / V.tarifa * 100).toFixed(1) + '%');
  }

  var ven = $('[data-dl-ven]');
  var btn = $('#portada .kit-btn[data-kit-ir]');
  KIT.alCambiar(function (id) {
    if (ven) ven.setAttribute('data-dl-app', id);
    if (btn) btn.setAttribute('data-product', PRODUCTO[id] || id);
    $$('#portada [data-kit-wa], #cierre [data-kit-wa]').forEach(function (a) { a.setAttribute('data-product', PRODUCTO[id] || id); });
    if (ven && KIT.escena) KIT.escena(ven).reiniciar();
    marcarDesdeSelector(id);
  });
  KIT.selector({ opciones: O, inicial: 'todas', evento: 'delta_cuaderno' });

  // ---------- una sola maqueta en movimiento: corre la escena que más se ve (con al menos la mitad en pantalla) ----------
  var escenas = $$('[data-kit-escena]').map(function (el) { return { el: el, r: 0 }; });
  if (!reducir && escenas.length && 'IntersectionObserver' in window && KIT.escena) {
    escenas.forEach(function (e) { var c = KIT.escena(e.el); if (c.apagar) c.apagar(); });
    var elegir = KIT.porCuadro(function () {
      var mejor = null;
      escenas.forEach(function (e) { if (e.r >= 0.5 && (!mejor || e.r > mejor.r)) mejor = e; });
      escenas.forEach(function (e) {
        var c = KIT.escena(e.el);
        if (!c.encender) return;
        if (e === mejor) c.encender(); else c.apagar();
      });
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { escenas.forEach(function (e) { if (e.el === en.target) e.r = en.isIntersecting ? en.intersectionRatio : 0; }); });
      elegir();
    }, { threshold: [0, 0.25, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
    escenas.forEach(function (e) { io.observe(e.el); });
  }
  // Delta Logística: la ganancia cuenta al llegar al último paso
  var logEsc = $('[data-dl-log]'), logGana = logEsc && $('[data-ej="logGana"]', logEsc);
  if (logEsc && logGana && !reducir) logEsc.addEventListener('kit:paso', function (e) {
    if (e.detail && e.detail.paso === 4) KIT.contar(logGana, V.tarifa - V.gasoil - V.peajes, 700, function (v) { return num(Math.round(v)); });
  });

  // ---------- «Arma tu Delta» ----------
  var arma = $('[data-dl-arma]');
  var tocado = false;
  function marcadas() { return arma ? $$('input[name="dl-app"]:checked', arma).map(function (i) { return i.value; }) : []; }
  function pintarArma() {
    if (!arma) return;
    var ids = marcadas();
    var lista = $('[data-dl-arma-sel]', arma), vacio = $('[data-dl-arma-vacio]', arma), nota = $('[data-dl-arma-nota]', arma);
    var msj = $('[data-dl-arma-msj]', arma), wa = $('[data-dl-arma-wa]', arma), cuenta = $('[data-dl-arma-cuenta]', arma);
    if (lista) {
      lista.textContent = '';
      APPS.forEach(function (a) {
        if (ids.indexOf(a.id) < 0) return;
        var li = document.createElement('li');
        li.className = 'dl-sel dl-sel-' + a.estado;
        var b = document.createElement('b'); b.textContent = a.nombre; li.appendChild(b);
        var e = document.createElement('span'); e.className = 'kit-pill' + (a.estado === 'pronto' ? ' kit-pill-2' : ''); e.textContent = ESTADO[a.estado]; li.appendChild(e);
        var r = document.createElement('span'); r.className = 'dl-sel-r'; r.textContent = a.resuelve; li.appendChild(r);
        var p = document.createElement('span'); p.className = 'dl-sel-p'; p.textContent = precioTexto(a.id, PLANES); li.appendChild(p);
        lista.appendChild(li);
      });
    }
    if (vacio) vacio.hidden = ids.length > 0;
    // sin total: si hay alguna marcada sin precio publicado, se dice por qué
    if (nota) nota.hidden = !ids.some(function (id) { return id !== 'logistica'; });
    if (cuenta) cuenta.textContent = ids.length ? (ids.length === 1 ? '1 app marcada' : ids.length + ' apps marcadas') : 'Ninguna app marcada';
    var t = mensaje(ids, PLANES);
    if (msj && msj.textContent !== t) msj.textContent = t;
    if (wa) { wa.href = waUrl(ids, PLANES); wa.setAttribute('data-product', ids.length ? ids.join(',') : 'delta'); }
  }
  function marcarDesdeSelector(id) {
    if (!arma || tocado) return;
    $$('input[name="dl-app"]', arma).forEach(function (i) { i.checked = i.value === id; });
    pintarArma();
  }
  if (arma) {
    arma.classList.add('dl-arma-js');
    $$('input[name="dl-app"]', arma).forEach(function (i) {
      i.addEventListener('change', function () {
        tocado = true;
        pintarArma();
        KIT.evento('delta_arma', { apps: marcadas().join(',') || 'ninguna' });
      });
    });
    pintarArma();
  }

  // ---------- botón de subir y barra de progreso (lo mismo que /contacto) ----------
  var subir = document.getElementById('scroll-top');
  var barraP = document.getElementById('scroll-progress');
  var alScroll = KIT.porCuadro(function () {
    var y = window.scrollY;
    if (subir) {
      var ver = y > 500;
      subir.classList.toggle('opacity-0', !ver);
      subir.classList.toggle('pointer-events-none', !ver);
      subir.classList.toggle('translate-y-3', !ver);
    }
    if (barraP) {
      var alto = document.documentElement.scrollHeight - window.innerHeight;
      barraP.style.width = (alto > 0 ? (y / alto) * 100 : 0) + '%';
    }
  });
  addEventListener('scroll', alScroll, { passive: true });
  addEventListener('resize', alScroll, { passive: true });
  alScroll();
  if (subir) subir.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reducir ? 'instant' : 'smooth' }); });

  // ---------- estela de la luciérnaga que sigue al cursor (solo mouse, sin reduced-motion) ----------
  (function () {
    var a = document.getElementById('trail-cyan'), b = document.getElementById('trail-orange');
    if (!a || !b || reducir || window.matchMedia('(pointer: coarse)').matches) return;
    var mx = -100, my = -100, ax = -100, ay = -100, bx = -100, by = -100, activo = false, corriendo = false;
    function lerp(p, q, n) { return p + (q - p) * n; }
    function cuadro() {
      ax = lerp(ax, mx, 0.35); ay = lerp(ay, my, 0.35); bx = lerp(bx, mx, 0.15); by = lerp(by, my, 0.15);
      a.style.transform = 'translate(' + (ax - 3.5) + 'px, ' + (ay - 3.5) + 'px)';
      b.style.transform = 'translate(' + (bx - 2.5) + 'px, ' + (by - 2.5) + 'px)';
      if (Math.abs(bx - mx) + Math.abs(by - my) > 0.5) requestAnimationFrame(cuadro); else corriendo = false;
    }
    addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!activo) { activo = true; a.style.opacity = '0.9'; b.style.opacity = '0.6'; }
      if (!corriendo) { corriendo = true; requestAnimationFrame(cuadro); }
    }, { passive: true });
  })();

  // ---------- barra de carga entre páginas ----------
  (function () {
    var bar = document.getElementById('page-load-bar');
    if (!bar) return;
    function interno(a) {
      if (!a.href || a.target === '_blank') return false;
      try { var u = new URL(a.href, location.href); return u.origin === location.origin && a.href.indexOf('mailto:') !== 0 && !a.hash; } catch (e) { return false; }
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (!a || !interno(a)) return;
      bar.style.opacity = '1';
      requestAnimationFrame(function () { bar.style.width = '75%'; });
      setTimeout(function () { bar.style.width = '92%'; }, 300);
    });
    addEventListener('pageshow', function () {
      bar.style.transition = 'none'; bar.style.width = '0%'; bar.style.opacity = '1';
      requestAnimationFrame(function () { bar.style.transition = ''; });
    });
  })();
})();
