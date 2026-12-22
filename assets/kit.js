/* Kit compartido de /hexagonal, /triangular y /nosotros: núcleo window.KIT. Generaliza el núcleo de las páginas de referencia
   (window.COB de assets/cobranza.js y window.LOG de assets/logistica.js; patrones en docs/patrones-ui-ux.md). Los textos y datos
   de cada página llegan por configuración desde su propio archivo (assets/hexagonal.js, triangular.js, nosotros.js); los colores
   salen de las variables CSS de la línea (--acento-1-rgb, --acento-2-rgb, --k-grad, --k-claro; CSS en los bloques kit:<clave>).
   Cada efecto vive en assets/kit-<clave>.js y se carga con defer DESPUÉS de este y ANTES del archivo de la página:
     kit-vuelo (luciérnaga) · kit-constelacion (portada) · kit-antes (comparador) · kit-tiempo (línea de tiempo con pantalla fija)
     kit-escena (maquetas por pasos; <main data-kit-una-escena>: solo corre la que más se ve) · kit-pestanas (pestañas) · kit-volteo (tarjetas que se voltean) · kit-tablero (kanban)
     kit-marco (botón de subir, barra de progreso, barra de carga y estela del cursor)
     kit-mapa (casillas que encienden objetivos) · kit-copiar (botón «Copiar» con confirmación anunciada)
   Sin JS se lee todo. Con prefers-reduced-motion: estado final, sin animar. Nada corre fuera de pantalla ni con la pestaña oculta.

   API (window.KIT):
     KIT.raiz                      <main data-kit>
     KIT.reducir                   true con prefers-reduced-motion (también KIT.reducido() para los efectos que lo consultan en vivo)
     KIT.movil() / KIT.mouseFino() < 768 px / mouse fino con hover
     KIT.alVer(el, fn, umbral)     fn() una sola vez cuando el elemento entra en pantalla
     KIT.alVisible(el, fn)         fn(visible) al entrar o salir de pantalla y al ocultar o mostrar la pestaña (para pausar)
     KIT.porCuadro(fn)             agrupa llamadas en un solo requestAnimationFrame
     KIT.contar(el, hasta, ms, fmt?, desde?)  cuenta hasta el valor (fmt(v) da el texto); devuelve una función para cancelar
     KIT.teclear(el, texto, ms, listo)        escribe letra por letra; devuelve una función para cancelar
     KIT.tasa(fn)                  fn({ rate, fecha, live }) con la tasa BCV (assets/bcv.js) cuando la haya
     KIT.num(n) / KIT.miles(n, dec) / KIT.bs(n)  "$1.234" · "1.234,56" · "Bs 1.234,56"
     KIT.wa(texto)                 enlace de WhatsApp de F&V con ese mensaje
     KIT.ejemplos(dic)             datos de ejemplo de la página: llena cada [data-ej="clave"] (dentro de maquetas «Ejemplo ilustrativo»)
     KIT.selector(cfg)             selector que personaliza la página (ver abajo); KIT.sel(), KIT.datos(), KIT.alCambiar(fn)
     KIT.evento(nombre, datos)     gtag si está cargado
     KIT.pestanas(caja)            (kit-pestanas) .elegir(x) / .actual(): elegir una pestaña desde el JS de la página
     KIT.mapa(caja)                (kit-mapa) casillas que encienden objetivos: .marcadas() / .objetivos() / .limpiar(); evento DOM «kit:mapa»
   Selector: cfg = { opciones: { id: { k: {clave: texto}, listas: {clave: [textos]}, ej: {clave: texto}, wa: 'mensaje' } }, inicial, evento }
     [data-kit-sel="id"]           botones (aria-pressed); [data-k="clave"] texto; [data-kit-lista="clave"] cambia el texto de cada <li>;
     [data-kit-wa]                 enlaces de WhatsApp con el mensaje de la opción ([data-kit-wa="clave"] usa k[clave] como mensaje)
     [data-kit-ir="clave"]         enlaces cuyo destino es k[clave] (el botón principal cambia con la opción)
   Marcado del núcleo: [data-kit-ve] (aparece), [data-kit-cuenta="6"] (cuenta; el HTML trae el valor final), .kit-mesh (se pausa
     fuera de pantalla), [data-paralaje="0.2"] (paralaje respecto al centro de su sección). */
(function () {
  'use strict';
  var raiz = document.querySelector('[data-kit]');
  var mqReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqFino = window.matchMedia('(hover: hover) and (pointer: fine)');
  var mqMovil = window.matchMedia('(max-width: 767px)');
  var reducir = !!mqReducido.matches;
  if (raiz) document.documentElement.classList.add('kit-js');
  var raf = window.requestAnimationFrame ? function (f) { return window.requestAnimationFrame(f); } : function (f) { return setTimeout(function () { f(Date.now()); }, 16); };

  // ---------- formatos (venezolanos: punto de miles, coma decimal) ----------
  function miles(n, dec) {
    n = Number(n) || 0;
    var neg = n < 0; n = Math.abs(n);
    if (dec == null) dec = Math.round(n * 100) % 100 === 0 ? 0 : 2;
    var s = n.toFixed(dec), p = s.split('.');
    return (neg ? '-' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec ? ',' + p[1] : '');
  }
  function num(n) { var s = miles(n); return s.charAt(0) === '-' ? '-$' + s.slice(1) : '$' + s; }
  function bs(n) { return 'Bs ' + miles(n, 2); }

  function alVer(el, fn, umbral) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var o = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { o.disconnect(); fn(); }
    }, { threshold: umbral == null ? 0.3 : umbral });
    o.observe(el);
  }
  function alVisible(el, fn) {
    var enVista = true;
    function avisar() { fn(enVista && !document.hidden); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { enVista = es[es.length - 1].isIntersecting; avisar(); }, { rootMargin: '80px 0px' }).observe(el);
    }
    document.addEventListener('visibilitychange', avisar);
  }
  function porCuadro(fn) {
    var pendiente = false;
    return function () {
      if (pendiente) return;
      pendiente = true;
      raf(function () { pendiente = false; fn(); });
    };
  }
  function suave(t) { return 1 - Math.pow(1 - t, 3); }
  function contar(el, hasta, ms, fmt, desde) {
    if (!el) return function () {};
    fmt = fmt || function (v) { return String(Math.round(v)); };
    desde = desde || 0;
    if (reducir) { el.textContent = fmt(hasta); return function () {}; }
    var vivo = true, t0 = null, ultimo = fmt(desde);
    el.textContent = ultimo;
    function paso(t) {
      if (!vivo) return;
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / (ms || 1200));
      var s = fmt(desde + (hasta - desde) * suave(p));
      if (s !== ultimo) { el.textContent = s; ultimo = s; }
      if (p < 1) raf(paso);
    }
    raf(paso);
    return function () { vivo = false; };
  }
  function teclear(el, texto, ms, listo) {
    var vivo = true, i = 0;
    if (reducir) { el.textContent = texto; if (listo) listo(); return function () {}; }
    el.textContent = '';
    (function paso() {
      if (!vivo) return;
      i++;
      el.textContent = texto.slice(0, i);
      if (i < texto.length) setTimeout(paso, (ms || 28) + Math.random() * 30);
      else if (listo) listo();
    })();
    return function () { vivo = false; };
  }
  function tasa(fn) {
    var intentos = 0;
    (function esperar() {
      if (window.FV_BCV) { window.FV_BCV.onChange(function (st) { if (st && st.rate) fn({ rate: st.rate, fecha: st.fecha, live: st.live }); }); return; }
      if (++intentos < 40) setTimeout(esperar, 250);
    })();
  }
  function evento(nombre, datos) {
    if (typeof window.gtag === 'function') { try { window.gtag('event', nombre, datos || {}); } catch (e) {} }
  }
  var WA = 'https://wa.me/584244125386?text=';
  function wa(texto) { return WA + encodeURIComponent(texto); }

  // ---------- datos de ejemplo: base de la página + los de la opción elegida ----------
  var base = {}, actualEj = {};
  function llenarEj() {
    if (!raiz) return;
    [].forEach.call(raiz.querySelectorAll('[data-ej]'), function (el) {
      var k = el.getAttribute('data-ej');
      var t = actualEj[k] != null ? actualEj[k] : base[k];
      if (t != null && el.textContent !== String(t)) el.textContent = t;
    });
  }
  function ejemplos(dic) { base = dic || {}; llenarEj(); }

  // ---------- selector que personaliza la página ----------
  var cfgSel = null, actual = null, oyentes = [];
  function poner(id, usuario) {
    if (!cfgSel || !cfgSel.opciones[id]) return;
    var d = cfgSel.opciones[id], cambio = id !== actual;
    actual = id;
    var k = d.k || {};
    [].forEach.call(raiz.querySelectorAll('[data-k]'), function (el) {
      var t = k[el.getAttribute('data-k')];
      if (t != null && el.textContent !== t) el.textContent = t;
    });
    var listas = d.listas || {};
    [].forEach.call(raiz.querySelectorAll('[data-kit-lista]'), function (ul) {
      var l = listas[ul.getAttribute('data-kit-lista')];
      if (l) [].forEach.call(ul.children, function (li, i) {
        var dest = li.querySelector('[data-kit-item]') || li;
        if (l[i] != null && dest.textContent !== l[i]) dest.textContent = l[i];
      });
    });
    [].forEach.call(raiz.querySelectorAll('[data-kit-wa]'), function (a) {
      var clave = a.getAttribute('data-kit-wa');
      var msj = clave ? k[clave] : d.wa;
      if (msj) a.href = wa(msj);
      a.setAttribute('data-sector', id);
    });
    [].forEach.call(raiz.querySelectorAll('[data-kit-ir]'), function (a) {
      var u = k[a.getAttribute('data-kit-ir')];
      if (u) a.href = u;
      a.setAttribute('data-sector', id);
    });
    [].forEach.call(raiz.querySelectorAll('[data-kit-sel]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-kit-sel') === id ? 'true' : 'false');
    });
    [].forEach.call(raiz.querySelectorAll('[data-kit-sel-panel]'), function (p) {
      var si = p.getAttribute('data-kit-sel-panel') === id;
      p.hidden = !si;
      if (si && cambio && usuario && !reducir) { p.classList.remove('is-in'); void p.offsetWidth; p.classList.add('is-in'); }
    });
    actualEj = d.ej || {};
    llenarEj();
    if (cambio) oyentes.forEach(function (fn) { try { fn(id, d); } catch (e) {} });
    if (cambio && usuario && cfgSel.evento) evento(cfgSel.evento, { opcion: id });
  }
  function selector(cfg) {
    if (!raiz || !cfg || !cfg.opciones) return;
    cfgSel = cfg;
    [].forEach.call(raiz.querySelectorAll('[data-kit-sel]'), function (b) {
      b.addEventListener('click', function () { poner(b.getAttribute('data-kit-sel'), true); });
    });
    poner(cfg.inicial || Object.keys(cfg.opciones)[0], false);
  }

  window.KIT = {
    raiz: raiz,
    reducir: reducir,
    reducido: function () { return mqReducido.matches; },
    mouseFino: function () { return mqFino.matches; },
    movil: function () { return mqMovil.matches; },
    mqReducido: mqReducido,
    mqMovil: mqMovil,
    alVer: alVer,
    alVisible: alVisible,
    porCuadro: porCuadro,
    contar: contar,
    teclear: teclear,
    tasa: tasa,
    num: num,
    miles: miles,
    bs: bs,
    wa: wa,
    evento: evento,
    ejemplos: ejemplos,
    selector: selector,
    sel: function () { return actual; },
    datos: function () { return cfgSel && actual ? cfgSel.opciones[actual] : null; },
    poner: function (id) { poner(id, false); },
    alCambiar: function (fn) { if (typeof fn === 'function') oyentes.push(fn); }
  };
  if (!raiz) return;

  // ---------- aparición suave al entrar en pantalla ----------
  var ves = [].slice.call(raiz.querySelectorAll('[data-kit-ve]'));
  if (reducir || !('IntersectionObserver' in window)) ves.forEach(function (el) { el.classList.add('is-in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    ves.forEach(function (el) { io.observe(el); });
  }

  // ---------- cifras que cuentan (el HTML ya trae el valor final) ----------
  [].forEach.call(raiz.querySelectorAll('[data-kit-cuenta]'), function (n) {
    var hasta = parseFloat(n.getAttribute('data-kit-cuenta'));
    var desde = parseFloat(n.getAttribute('data-kit-desde')) || 0;
    if (isNaN(hasta) || reducir || !('IntersectionObserver' in window)) return;
    n.textContent = String(desde);
    alVer((n.closest && n.closest('li')) || n, function () { contar(n, hasta, Math.abs(hasta - desde) > 9 ? 1400 : 900, null, desde); }, 0.5);
  });

  // ---------- las manchas de la malla se pausan fuera de pantalla ----------
  if (!reducir && 'IntersectionObserver' in window) {
    var mo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('is-pausa', !e.isIntersecting); });
    }, { rootMargin: '150px 0px' });
    [].forEach.call(raiz.querySelectorAll('.kit-mesh'), function (m) { mo.observe(m); });
  }

  // ---------- paralaje ----------
  if (reducir) return;
  var capas = [].slice.call(raiz.querySelectorAll('[data-paralaje]')).map(function (el) {
    return { el: el, v: parseFloat(el.getAttribute('data-paralaje')) || 0, sec: el.closest('section') || raiz };
  });
  if (!capas.length) return;
  var pintar = porCuadro(function () {
    var vh = window.innerHeight;
    capas.forEach(function (c) {
      var r = c.sec.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var d = (r.top + r.height / 2) - vh / 2;
      c.el.style.transform = 'translate3d(0,' + (-d * c.v).toFixed(1) + 'px,0)';
    });
  });
  addEventListener('scroll', pintar, { passive: true });
  addEventListener('resize', pintar, { passive: true });
  pintar();
})();
