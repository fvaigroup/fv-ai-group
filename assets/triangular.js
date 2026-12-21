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
    evento: 'triangular_lado_ver', abrir: 0, paso: .5,
    alElegir: function (i, li, usuario) {
      if (!usuario) return;
      var destino = document.getElementById(SECCION[li.getAttribute('data-area')] || '');
      if (!destino) return;
      clearTimeout(espera);
      // un instante para que se vea el panel abierto antes de bajar
      espera = setTimeout(function () { destino.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' }); }, reducido ? 0 : 450);
    }
  });
})();
