/* M29: al tocar un enlace a Hexagonal o Triangular, de ese enlace crece la figura de la línea (el resto está en el CSS de M29). */
(function () {
  'use strict';
  if (!('PageRevealEvent' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var de = null;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    var m = /^\/(hex|tri)(agonal|angular)(\/|$)/.exec(a.pathname);
    if (!m || a.origin !== location.origin || a.pathname === location.pathname) return;
    if (de) de.style.viewTransitionName = '';
    de = a; a.style.viewTransitionName = 'linea-' + m[1];
  });
  // al volver con «atrás» la página puede seguir viva: se deja como estaba
  window.addEventListener('pageshow', function () { if (de) de.style.viewTransitionName = ''; de = null; });
})();
