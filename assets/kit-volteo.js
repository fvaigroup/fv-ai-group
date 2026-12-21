/* Kit · tarjetas que se voltean (como el carnet QR de la portada de Cobranza).
   Marcado: [data-kit-volteo] con una cara .kit-volteo-frente y otra .kit-volteo-reverso, y un <button data-kit-volteo-btn aria-pressed>
   que cubre la tarjeta (nombre accesible en su aria-label). Sin JS: las dos caras se leen una debajo de la otra.
   Con JS: clic, toque, Enter o Espacio voltea (aria-pressed); la cara oculta queda inert para el teclado y los lectores.
   Con reduced-motion el cambio es inmediato (sin giro). */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;
  [].forEach.call(KIT.raiz.querySelectorAll('[data-kit-volteo]'), function (card) {
    var btn = card.querySelector('[data-kit-volteo-btn]');
    var frente = card.querySelector('.kit-volteo-frente');
    var reverso = card.querySelector('.kit-volteo-reverso');
    if (!btn || !frente || !reverso) return;
    card.classList.add('kit-volteo-js');
    btn.hidden = false;
    function poner(v, usuario) {
      card.classList.toggle('is-volteada', v);
      btn.setAttribute('aria-pressed', v ? 'true' : 'false');
      // la cara que no se ve no recibe foco ni se lee
      frente.setAttribute('aria-hidden', v ? 'true' : 'false');
      reverso.setAttribute('aria-hidden', v ? 'false' : 'true');
      if ('inert' in frente) { frente.inert = v; reverso.inert = !v; }
      if (usuario) KIT.evento(card.getAttribute('data-evento') || 'tarjeta_volteo', { tarjeta: card.getAttribute('data-tarjeta') || '', cara: v ? 'reverso' : 'frente' });
    }
    btn.addEventListener('click', function () { poner(!card.classList.contains('is-volteada'), true); });
    poner(false, false);
  });
})();
