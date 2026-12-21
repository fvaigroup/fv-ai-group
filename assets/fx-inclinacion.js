/* Efecto compartido · tarjetas [data-fx-inclina]: inclinación 3D hacia el cursor (perspective 1000px, máx. ±3°) y borde iluminado que sigue al cursor
   (--mouse-x / --mouse-y). Solo con mouse fino y sin reduced-motion; al salir vuelve suave a 0. */
(function () {
  'use strict';
  var FX = window.FX;
  if (!FX) return;
  var MAX = 3;
  document.querySelectorAll('[data-fx-inclina]').forEach(function (card) {
    var ultimo = null;
    var aplicar = FX.porCuadro(function () {
      if (!ultimo) return;
      var r = card.getBoundingClientRect();
      var x = ultimo.clientX - r.left, y = ultimo.clientY - r.top;
      card.style.setProperty('--mouse-x', x + 'px');
      card.style.setProperty('--mouse-y', y + 'px');
      if (FX.reducido()) return;
      var rx = ((y / r.height) - 0.5) * -2 * MAX, ry = ((x / r.width) - 0.5) * 2 * MAX;
      card.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
    });
    card.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !FX.mouseFino()) return;
      ultimo = e; card.style.transition = 'transform .12s ease-out'; aplicar();
    }, { passive: true });
    card.addEventListener('pointerleave', function () {
      ultimo = null; card.style.transition = ''; card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    }, { passive: true });
  });
})();
