/* Inicio (index.html) — efecto «manifiesto» del rediseño (24 nov 2026).
   Lo que ya hacía assets/inicio.js se queda allí: el tecleo de la consola ([data-ps]), el cursor y la luciérnaga 3D que gira con el scroll.
   Este archivo suma, alrededor de esa luciérnaga y de la consola:
     - capas que envuelven a <fv-logo-3d>: paralaje de scroll (INI.paralaje). Sin giro hacia el puntero: en el inicio nada sigue al mouse (6 dic 2026, pedido de Ricardo);
     - nada alrededor de la luciérnaga: 6 dic 2026 (ronda 2) se quitó el aro de dos hexágonos y 21 dic 2026 el halo que respiraba y los 9 destellos (pedidos de Ricardo);
     - en la consola: cada línea se ilumina al aparecer, la ✔ «salta» y, al terminar, la consola da un destello.
   Usa el núcleo window.INI (assets/inicio-efectos.js). CSS en el bloque inicio:manifiesto de src/tailwind.css (prefijo ini-mf-).
   Sin JS no pasa nada de esto (la consola y la frase ya se leen completas). Con prefers-reduced-motion: sin destellos en la consola,
   sin paralaje y sin observar el tecleo. Fuera de pantalla se pausan las animaciones CSS (clase ini-mf-quieto).
   No guarda datos ni llama a servidores. */
(function () {
  'use strict';
  var INI = window.INI;
  var sec = document.getElementById('manifiesto');
  if (!INI || !sec) return;
  var logo = sec.querySelector('[data-giro-manifiesto]');
  var pegado = logo && logo.parentNode;
  var reducido = INI.reducido();

  function div(cls) { var d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); return d; }

  /* ---------------------------------------------------------------- capas alrededor de la luciérnaga 3D */
  var nucleo = null;
  if (logo && pegado && pegado.classList.contains('ini-manif-giro-pegado')) {
    var capaPar = div('ini-mf-paralaje');       // la mueve INI.paralaje (style.transform propio)
    nucleo = div('ini-mf-nucleo');              // la luciérnaga (tamaño de la escena)
    // 21 dic 2026, pedido de Ricardo: sin halo que respira ni destellos alrededor de la luciérnaga.
    pegado.insertBefore(capaPar, logo);
    capaPar.appendChild(nucleo);
    nucleo.appendChild(logo);                   // <fv-logo-3d> se re-conecta sin problema (connectedCallback lo contempla)
    capaPar.setAttribute('data-paralaje', '0.06');
    INI.paralaje(capaPar, 0.06);
    sec.classList.add('ini-mf-on');
  }

  /* ---------------------------------------------------------------- pausa fuera de pantalla */
  INI.enPantalla(sec, function (si) { sec.classList.toggle('ini-mf-quieto', !si); });

  /* ---------------------------------------------------------------- consola: líneas que se iluminan al aparecer
     El tecleo lo hace assets/inicio.js mostrando cada línea con style.visibility; aquí solo se mira ese cambio. */
  var ps = sec.querySelector('[data-ps]');
  if (!ps || reducido || !window.MutationObserver) return;
  var lineas = [].slice.call(ps.querySelectorAll('.ps-l, .ps-fin'));
  var mo = new MutationObserver(function (cambios) {
    cambios.forEach(function (c) {
      var el = c.target;
      if (el.style.visibility !== 'visible' || el.classList.contains('ini-mf-vista')) return;
      el.classList.add('ini-mf-vista');
      if (el.classList.contains('ps-fin')) {
        ps.classList.add('ini-mf-listo');
        if (nucleo) nucleo.classList.add('ini-mf-listo');
        mo.disconnect();
      }
    });
  });
  lineas.forEach(function (el) { mo.observe(el, { attributes: true, attributeFilter: ['style'] }); });
})();
