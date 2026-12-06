/* Inicio (index.html) — efecto «manifiesto» del rediseño (24 nov 2026).
   Lo que ya hacía assets/inicio.js se queda allí: el tecleo de la consola ([data-ps]), el cursor y la luciérnaga 3D que gira con el scroll.
   Este archivo suma, alrededor de esa luciérnaga y de la consola:
     - capas que envuelven a <fv-logo-3d>: paralaje de scroll (INI.paralaje). Sin giro hacia el puntero: en el inicio nada sigue al mouse (6 dic 2026, pedido de Ricardo);
     - un halo cian/blanco/naranja que respira, un aro hexagonal que gira lento y destellos sutiles (todo decorativo, aria-hidden);
     - en la consola: cada línea se ilumina al aparecer, la ✔ «salta» y, al terminar, la consola y el halo dan un destello.
   Usa el núcleo window.INI (assets/inicio-efectos.js). CSS en el bloque inicio:manifiesto de src/tailwind.css (prefijo ini-mf-).
   Sin JS no pasa nada de esto (la consola y la frase ya se leen completas). Con prefers-reduced-motion: halo y aro quietos, sin destellos,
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
  var NS = 'http://www.w3.org/2000/svg';

  function div(cls) { var d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); return d; }

  /* ---------------------------------------------------------------- capas alrededor de la luciérnaga 3D */
  var nucleo = null;
  if (logo && pegado && pegado.classList.contains('ini-manif-giro-pegado')) {
    var capaPar = div('ini-mf-paralaje');       // la mueve INI.paralaje (style.transform propio)
    nucleo = div('ini-mf-nucleo');              // halo, aro, luciérnaga y destellos (tamaño de la escena)
    var halo = div('ini-mf-halo');
    var aro = div('ini-mf-aro');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('focusable', 'false');
    var defs = document.createElementNS(NS, 'defs');
    var lg = document.createElementNS(NS, 'linearGradient');
    lg.id = 'ini-mf-grad'; lg.setAttribute('x1', '0'); lg.setAttribute('y1', '0'); lg.setAttribute('x2', '1'); lg.setAttribute('y2', '1');
    [['0', '#00FFFF'], ['.5', '#FFFFFF'], ['1', '#FF8C00']].forEach(function (p) {
      var s = document.createElementNS(NS, 'stop'); s.setAttribute('offset', p[0]); s.setAttribute('stop-color', p[1]); lg.appendChild(s);
    });
    defs.appendChild(lg); svg.appendChild(defs);
    var hex = document.createElementNS(NS, 'polygon');
    hex.setAttribute('points', '50,3 90.7,26.5 90.7,73.5 50,97 9.3,73.5 9.3,26.5');
    hex.setAttribute('fill', 'none'); hex.setAttribute('stroke', 'url(#ini-mf-grad)'); hex.setAttribute('stroke-width', '.6');
    svg.appendChild(hex);
    var hex2 = hex.cloneNode(); hex2.setAttribute('transform', 'rotate(30 50 50) scale(.82) translate(11 11)'); hex2.setAttribute('stroke-dasharray', '2 4');
    svg.appendChild(hex2);
    aro.appendChild(svg);
    var chispas = div('ini-mf-chispas');
    // 9 destellos en posiciones fijas alrededor de la luciérnaga (x %, y %, tamaño px, retraso s, color)
    [[8, 22, 4, 0, 'c'], [88, 16, 3, 1.1, 'b'], [95, 58, 5, 2.3, 'n'], [76, 90, 3, .6, 'c'], [18, 84, 4, 1.8, 'n'],
     [-4, 52, 3, 2.9, 'b'], [50, -6, 3, 3.4, 'c'], [62, 104, 4, 1.4, 'b'], [32, 4, 3, 2.6, 'n']].forEach(function (c) {
      var s = document.createElement('i');
      s.className = 'ini-mf-chispa ini-mf-' + c[4];
      s.style.left = c[0] + '%'; s.style.top = c[1] + '%'; s.style.width = s.style.height = c[2] + 'px';
      s.style.animationDelay = c[3] + 's';
      chispas.appendChild(s);
    });
    pegado.insertBefore(capaPar, logo);
    capaPar.appendChild(nucleo);
    nucleo.appendChild(halo); nucleo.appendChild(aro);
    nucleo.appendChild(logo);                   // <fv-logo-3d> se re-conecta sin problema (connectedCallback lo contempla)
    nucleo.appendChild(chispas);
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
