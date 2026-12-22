/* Kit · maquetas vivas por pasos. Generaliza lo que hacen los teléfonos de las portadas de Cobranza y Logística (un bucle de
   estados que cuenta una historia): aquí el JS solo avanza data-paso="0…N" y el CSS de cada maqueta dibuja cada paso.
   Marcado: [data-kit-escena] con data-pasos="N" (último paso = estado final), data-ms="1100" (duración de cada paso),
   data-fin="2600" (cuánto se queda en el final) y data-bucle (vuelve a empezar; sin él se queda en el final).
   Un contenedor [data-kit-escena-grupo] corre sus escenas una detrás de otra (nunca dos maquetas en movimiento a la vez).
   Solo corre con al menos la mitad de la maqueta en pantalla y la pestaña visible. Con reduced-motion: estado final, sin animar.
   Sin JS: data-paso no existe y el CSS muestra el estado final. Cada paso emite «kit:paso» (detail = { paso }) en el elemento.
   API: KIT.escena(el) → { reiniciar(), ir(n) } (p. ej. para volver a contar la historia cuando cambia el selector).
   Una sola maqueta en movimiento (22 dic 2026, opt-in): con <main data-kit data-kit-una-escena> solo corre la escena suelta que más se ve
   (con al menos la mitad en pantalla); las demás esperan en su paso. Es el coordinador de assets/delta.js llevado al kit. Las escenas
   de un [data-kit-escena-grupo] no entran (el grupo ya corre una sola a la vez). Sin el atributo, todo sigue como antes. */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;

  function crear(el, alTerminar) {
    var N = parseInt(el.getAttribute('data-pasos'), 10) || 1;
    var ms = parseInt(el.getAttribute('data-ms'), 10) || 1100;
    var fin = parseInt(el.getAttribute('data-fin'), 10) || 2600;
    var bucle = el.hasAttribute('data-bucle');
    var paso = 0, t = 0, encendida = false, visible = false, hecho = false;
    function ir(n) {
      paso = n;
      el.setAttribute('data-paso', String(n));
      try { el.dispatchEvent(new CustomEvent('kit:paso', { detail: { paso: n } })); } catch (e) {}
    }
    function tic() {
      t = 0;
      if (!encendida || !visible || document.hidden) return;
      if (paso < N) { ir(paso + 1); t = setTimeout(tic, paso < N ? ms : fin); return; }
      if (bucle) { ir(0); t = setTimeout(tic, 450); return; }
      hecho = true;
      if (alTerminar) alTerminar();
    }
    function seguir() { if (!t && encendida && visible && !document.hidden && !hecho) t = setTimeout(tic, paso === 0 ? 350 : ms); }
    function pausar() { if (t) { clearTimeout(t); t = 0; } }
    var c = {
      el: el,
      encender: function () { encendida = true; seguir(); },
      apagar: function () { encendida = false; pausar(); },
      reiniciar: function () { pausar(); hecho = false; if (KIT.reducir) { ir(N); return; } ir(0); seguir(); },
      ir: function (n) { pausar(); ir(n); },
      ver: function (v) { visible = v; if (v) seguir(); else pausar(); }
    };
    el._kitEscena = c;
    if (KIT.reducir) { ir(N); return c; }
    ir(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var e = es[es.length - 1];
        c.ver(e.isIntersecting && e.intersectionRatio >= 0.5);
      }, { threshold: [0, 0.5] }).observe(el);
    } else visible = true;
    document.addEventListener('visibilitychange', function () { if (document.hidden) pausar(); else seguir(); });
    return c;
  }

  // escenas sueltas (fuera de un grupo)
  var una = KIT.raiz.hasAttribute('data-kit-una-escena') && !KIT.reducir && 'IntersectionObserver' in window;
  var sueltas = [];
  [].forEach.call(KIT.raiz.querySelectorAll('[data-kit-escena]'), function (el) {
    if (el.closest('[data-kit-escena-grupo]')) return;
    var c = crear(el);
    if (una) sueltas.push({ c: c, r: 0 }); else c.encender();
  });
  // una sola en movimiento: la que más se ve (≥ 50 %) se enciende y las demás se apagan
  if (una && sueltas.length) {
    var elegirUna = KIT.porCuadro(function () {
      var mejor = null;
      sueltas.forEach(function (e) { if (e.r >= 0.5 && (!mejor || e.r > mejor.r)) mejor = e; });
      sueltas.forEach(function (e) { if (e === mejor) e.c.encender(); else e.c.apagar(); });
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { sueltas.forEach(function (e) { if (e.c.el === en.target) e.r = en.isIntersecting ? en.intersectionRatio : 0; }); });
      elegirUna();
    }, { threshold: [0, 0.25, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
    sueltas.forEach(function (e) { io.observe(e.c.el); });
  }
  // grupos: una escena detrás de otra
  [].forEach.call(KIT.raiz.querySelectorAll('[data-kit-escena-grupo]'), function (g) {
    var lista = [].slice.call(g.querySelectorAll('[data-kit-escena]'));
    var i = 0, cs = [];
    lista.forEach(function (el, k) {
      cs.push(crear(el, function () { if (k === i && i < cs.length - 1) { i++; cs[i].encender(); } }));
    });
    if (cs.length && !KIT.reducir) cs[0].encender();
  });

  KIT.escena = function (el) {
    return (el && el._kitEscena) || { reiniciar: function () {}, ir: function () {} };
  };
})();
