/* Kit compartido: núcleo window.KIT, el único motor del sitio (M36). Cobranza, Logística y Páginas web lo usan desde sus propios archivos
   (window.COB, window.LOG y window.WEB: solo datos y selectores; patrones en docs/patrones-ui-ux.md). Los textos y datos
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
     KIT.contar(el, hasta, ms, fmt?)  pone el valor final y lo hace entrar con un desenfoque corto (fmt(v) da el texto); devuelve una función para cancelar
     KIT.teclear(el, texto, ms, listo)        escribe letra por letra; devuelve una función para cancelar
     KIT.tasa(fn)                  fn({ rate, fecha, live }) con la tasa BCV (assets/bcv.js) cuando la haya
     KIT.num(n) / KIT.miles(n, dec) / KIT.bs(n)  "$1.234" · "1.234,56" · "Bs 1.234,56"
     KIT.wa(texto)                 enlace de WhatsApp de F&V con ese mensaje
     KIT.ejemplos(dic)             datos de ejemplo de la página: llena cada [data-ej="clave"] (dentro de maquetas «Ejemplo ilustrativo»)
     KIT.selector(cfg)             selector que personaliza la página (ver abajo); KIT.sel(), KIT.datos(), KIT.alCambiar(fn)
     KIT.evento(nombre, datos)     gtag si está cargado
     KIT.paralaje(el, v?)          registra una capa creada por un efecto (v = fracción; por defecto su data-paralaje)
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
  var reducir = fvReducir(); // función común del <head> (scripts/movimiento.js); mqReducido solo sirve para enterarse si cambia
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
    }, { threshold: Math.min(umbral == null ? 0.3 : umbral, 0.2) }); // M7: basta con ver un 20 %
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
  // M5: el valor final está desde el primer cuadro (nunca un número falso); la cifra solo entra con un desenfoque corto
  function contar(el, hasta, ms, fmt) {
    if (!el) return function () {};
    el.textContent = fmt ? fmt(hasta) : String(Math.round(hasta));
    if (reducir || !el.animate) return function () {};
    var a = el.animate([{ opacity: .2, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 420, easing: 'cubic-bezier(.22, .8, .3, 1)' });
    return function () { a.cancel(); };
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
    reducido: function () { return fvReducir(); },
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
    }, { rootMargin: '0px 0px 300px 0px' }); // M7: se adelanta 300 px
    ves.forEach(function (el) { io.observe(el); });
  }

  // ---------- cifras: el HTML ya trae el valor final; al verse entran con un desenfoque ----------
  [].forEach.call(raiz.querySelectorAll('[data-kit-cuenta]'), function (n) {
    var hasta = parseFloat(n.getAttribute('data-kit-cuenta'));
    if (isNaN(hasta) || reducir || !('IntersectionObserver' in window)) return;
    alVer((n.closest && n.closest('li')) || n, function () { contar(n, hasta); }, 0.5);
  });

  // ---------- las manchas de la malla se pausan fuera de pantalla ----------
  if (!reducir && 'IntersectionObserver' in window) {
    var mo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('is-pausa', !e.isIntersecting); });
    }, { rootMargin: '150px 0px' });
    [].forEach.call(raiz.querySelectorAll('.kit-mesh'), function (m) { mo.observe(m); });
  }

  // ---------- malla fija en secciones altas (más de 2 pantallas), solo con <main data-kit-malla-fija>: la malla pasa a un bloque sticky de 100vh ----------
  // Si no, en una sección de miles de píxeles las manchas quedan arriba y abajo y nunca se ven, pero siguen animándose.
  if (raiz.hasAttribute('data-kit-malla-fija')) {
    var mallas = [].slice.call(raiz.querySelectorAll('.kit-sec > .kit-mesh'));
    var clipDeOrigen = mallas.map(function (m) { return m.parentNode.classList.contains('kit-sec-clip'); });
    var fijarMallas = function () {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var altos = mallas.map(function (m) { return m.parentNode.offsetHeight; }); // primero se lee todo…
      mallas.forEach(function (m, i) { // …y después se escribe
        var fija = altos[i] > vh * 2;
        m.classList.toggle('kit-mesh-fija', fija);
        m.parentNode.classList.toggle('kit-sec-clip', fija || clipDeOrigen[i]); // overflow:clip para que el sticky funcione
      });
    };
    fijarMallas();
    addEventListener('resize', porCuadro(fijarMallas), { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fijarMallas);
  }

  // ---------- paralaje: cada capa se mueve respecto al centro de su sección (o de su malla, si es fija) ----------
  // Primero se leen todos los rectángulos (uno por sección) y después se escriben todos los transform.
  var capas = [], escuchando = false, acotar = raiz.hasAttribute('data-kit-malla-fija');
  var pintar = porCuadro(function () {
    var vh = window.innerHeight, refs = [], cajas = [];
    var rects = capas.map(function (c) {
      if (!c.el.isConnected) return null;
      var ref = c.malla && c.malla.classList.contains('kit-mesh-fija') ? c.malla : c.sec, j = refs.indexOf(ref);
      if (j === -1) { j = refs.push(ref) - 1; cajas.push(ref.getBoundingClientRect()); }
      return cajas[j];
    });
    capas.forEach(function (c, i) {
      var r = rects[i];
      if (!r || r.bottom < -200 || r.top > vh + 200) return;
      var d = (r.top + r.height / 2) - vh / 2;
      if (acotar) d = Math.max(-vh, Math.min(vh, d));
      c.el.style.transform = 'translate3d(0,' + (-d * c.v).toFixed(1) + 'px,0)';
    });
  });
  // M19: tres velocidades para todo el sitio. Fondo: las manchas. Medio: maquetas (data-paralaje positivo). Frente: piezas flotantes (negativo).
  // En el celular no hay paralaje. El inicio conserva las de su hexágono.
  var VEL = { fondo: 0.2, medio: 0.05, frente: -0.14 }, SIN_PARALAJE = window.matchMedia('(max-width: 767px)').matches, delInicio = !/linea-(hex|tri)/.test(raiz.className);
  function velocidad(el) {
    var n = parseFloat(el.getAttribute('data-paralaje')) || 0;
    return delInicio || !n ? n : el.classList.contains('kit-mancha') ? VEL.fondo : n > 0 ? VEL.medio : VEL.frente;
  }
  function paralaje(el, v) {
    if (reducir || !el || SIN_PARALAJE) return;
    if (v == null) v = velocidad(el);
    capas.push({ el: el, v: v, sec: el.closest('section') || raiz, malla: el.closest('.kit-mesh') });
    if (!escuchando) { escuchando = true; addEventListener('scroll', pintar, { passive: true }); addEventListener('resize', pintar, { passive: true }); }
    pintar();
  }
  window.KIT.paralaje = paralaje;
  [].forEach.call(raiz.querySelectorAll('[data-paralaje]'), function (el) { paralaje(el); });

  // ---------- avance: [data-avance] recibe --p de 0 a 1 mientras cruza la pantalla (láminas que se separan, escáner…). Sin JS o con movimiento
  // reducido queda en 1, el estado final. data-avance="0.8,0.3": empieza cuando su borde superior va por el 80 % de la pantalla y termina al 30 %. ----------
  var av = [].slice.call(raiz.querySelectorAll('[data-avance]')).map(function (el) { var q = (el.getAttribute('data-avance') || '').split(','); return { el: el, a: +q[0] || 0.85, b: +q[1] || 0.25, v: false }; });
  if (av.length && !reducir && 'IntersectionObserver' in window) {
    var avanzar = porCuadro(function () {
      var h = window.innerHeight, L = av.filter(function (o) { return o.v; }), T = L.map(function (o) { return o.el.getBoundingClientRect().top; });
      L.forEach(function (o, k) { o.el.style.setProperty('--p', Math.max(0, Math.min(1, (h * o.a - T[k]) / (h * (o.a - o.b)))).toFixed(3)); });
    });
    var ao = new IntersectionObserver(function (es) { es.forEach(function (e) { av.forEach(function (o) { if (o.el === e.target) { o.v = e.isIntersecting; if (!o.v && e.boundingClientRect.top > 0) o.el.style.setProperty('--p', 0); } }); }); avanzar(); }, { rootMargin: '60px 0px' });
    av.forEach(function (o) { ao.observe(o.el); });
    addEventListener('scroll', avanzar, { passive: true });
  }
})();
