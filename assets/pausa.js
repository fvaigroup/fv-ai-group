/* M13: botón «Pausar movimiento» del pie, recordado entre páginas (localStorage «fv-pausa»).
   En pausa el sitio se comporta como si el equipo pidiera menos movimiento: matchMedia lo dice así a los demás scripts y las reglas CSS
   de prefers-reduced-motion se aplican. Va primero (defer, al inicio del encabezado: no frena la página) para que los demás ya lo encuentren hecho.
   Si el equipo ya pide menos movimiento, el botón no hace falta y no se muestra. */
(function () {
  'use strict';
  var CLAVE = 'fv-pausa', R = 'prefers-reduced-motion', nada = function () {}, pausa, mq = window.matchMedia;
  try { pausa = localStorage.getItem(CLAVE) === '1'; } catch (e) { return; }
  function reglas(h) {
    try {
      [].forEach.call(h.cssRules, function (r) {
        if (r.media && r.media.mediaText.indexOf(R) > -1) {
          var t = r.media.mediaText;
          r.media.mediaText = /no-preference/.test(t) ? 'not all' : t.replace(/\(prefers-reduced-motion: *reduce\)/, '(min-width: 0px)');
        }
        if (r.cssRules && r.cssRules.length) reglas(r);
      });
    } catch (e) { /* hoja de otro dominio (fuentes) */ }
  }
  if (pausa) {
    document.documentElement.classList.add('fv-pausa');
    window.matchMedia = function (q) {
      if (q.indexOf(R) < 0) return mq.call(window, q);
      return { matches: !/no-preference/.test(q), media: q, addListener: nada, removeListener: nada, addEventListener: nada, removeEventListener: nada };
    };
    [].forEach.call(document.styleSheets, reglas);
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (pausa) [].forEach.call(document.styleSheets, reglas);
    var b = document.getElementById('fv-pausar');
    if (!b || (!pausa && mq.call(window, '(' + R + ': reduce)').matches)) return;
    b.hidden = false;
    if (pausa) b.textContent = 'Reanudar movimiento';
    b.addEventListener('click', function () {
      if (pausa) localStorage.removeItem(CLAVE); else localStorage.setItem(CLAVE, '1');
      location.reload();
    });
  });
})();
