/* /hexagonal (rediseño del 21 dic 2026): hexágono grande con el lado 1 abierto al cargar (assets/figuras.js, cargado antes)
   y línea de tiempo de «Cómo trabajamos» que se ilumina con el scroll (--hx-avance de 0 a 1; cada paso se enciende cuando la luz llega).
   Scroll pasivo + requestAnimationFrame. Sin JS o con reduced-motion la línea se ve encendida entera. CSS: bloques hexagonal:<clave>. */
(function () {
  'use strict';
  if (window.FIG) window.FIG.montar(document.getElementById('fig-hex'), { evento: 'hexagonal_lado_ver', nivel: 'h3', abrir: 0, paso: .4 });

  var lista = document.querySelector('[data-hx-pasos]');
  if (!lista) return;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  if (mq.matches) return;
  var pasos = [].slice.call(lista.querySelectorAll('.hx-paso'));
  var pendiente = false;
  lista.classList.add('hx-pasos-js');
  function pintar() {
    pendiente = false;
    var r = lista.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight;
    // la luz baja cuando la línea pasa por el 65 % de la pantalla
    var avance = Math.max(0, Math.min(1, (vh * .65 - r.top) / Math.max(1, r.height)));
    lista.style.setProperty('--hx-avance', avance.toFixed(3));
    pasos.forEach(function (p) {
      var centro = (p.offsetTop + 14) / Math.max(1, lista.offsetHeight);
      p.classList.toggle('is-on', avance >= centro);
    });
  }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir, { passive: true });
  pintar();
})();
