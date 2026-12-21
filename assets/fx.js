/* Efectos «tech-luxury» compartidos (/nosotros, /hexagonal, /triangular): núcleo window.FX. Cada efecto vive en assets/fx-<clave>.js
   y se carga con defer después de este: fx-constelacion.js (portada), fx-inclinacion.js (tarjetas 3D con borde que sigue al cursor)
   y fx-vuelo.js (recorrido de la luciérnaga). Los colores de cada línea salen del HTML (data-fx-colores, degradado del SVG) y del CSS
   (bloques «fx:<clave>» de src/tailwind.css; .fx-tri = verde y morado).
   Sin dependencias. Respeta prefers-reduced-motion, mouse fino y pestaña oculta. */
(function () {
  'use strict';
  var mqReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqFino = window.matchMedia('(hover: hover) and (pointer: fine)');
  var mqMovil = window.matchMedia('(max-width: 767px)');
  window.FX = {
    reducido: function () { return mqReducido.matches; },
    mouseFino: function () { return mqFino.matches; },
    movil: function () { return mqMovil.matches; },
    mqReducido: mqReducido,
    mqMovil: mqMovil,
    // Llama a fn(visible) cuando el elemento entra o sale de la pantalla (o la pestaña se oculta)
    alVer: function (el, fn) {
      var enVista = true;
      function avisar() { fn(enVista && !document.hidden); }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { enVista = es[0].isIntersecting; avisar(); }).observe(el);
      }
      document.addEventListener('visibilitychange', avisar);
    },
    // Agrupa llamadas en un solo requestAnimationFrame
    porCuadro: function (fn) {
      var pendiente = false;
      return function () {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(function () { pendiente = false; fn(); });
      };
    }
  };
})();
