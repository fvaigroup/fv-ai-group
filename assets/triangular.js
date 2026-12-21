/* /triangular (rediseño del 21 dic 2026): triángulo grande (assets/figuras.js, cargado antes) con el lado 1 abierto al cargar.
   Al tocar un lado (clic, Enter o la lista), además de abrir el panel, la página baja con suavidad a su sección: Delta → #delta,
   Páginas web → #paginas-web, Cursos → #cursos. Pasar el mouse solo abre el panel. Con reduced-motion el salto es inmediato. */
(function () {
  'use strict';
  if (!window.FIG) return;
  var SECCION = { 'delta': 'delta', 'paginas-web': 'paginas-web', 'cursos': 'cursos' };
  var reducido = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var espera = 0;
  window.FIG.montar(document.getElementById('fig-tri'), {
    evento: 'triangular_lado_ver', nivel: 'h3', abrir: 0, paso: .5,
    alElegir: function (i, li, usuario) {
      if (!usuario) return;
      var destino = document.getElementById(SECCION[li.getAttribute('data-area')] || '');
      if (!destino) return;
      clearTimeout(espera);
      // un instante para que se vea el panel abierto antes de bajar
      espera = setTimeout(function () {
        // 'instant' y no 'auto': el <html> lleva scroll-smooth, y 'auto' lo heredaría aun con reduced-motion
        destino.scrollIntoView({ behavior: reducido ? 'instant' : 'smooth', block: 'start' });
        // el foco va a la sección, para que con el teclado se siga leyendo desde ahí (Tab no devuelve al triángulo)
        if (!destino.hasAttribute('tabindex')) destino.setAttribute('tabindex', '-1');
        destino.focus({ preventScroll: true });
      }, reducido ? 0 : 450);
    }
  });
})();
