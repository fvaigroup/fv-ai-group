/* Kit · pestañas accesibles (patrón de #panel de Logística). Marcado sin JS: una lista de paneles que se leen uno debajo del otro.
   [data-kit-pestanas] contiene [role=tablist] con botones [role=tab][aria-controls] y los paneles [role=tabpanel].
   Con JS: solo el panel elegido queda visible; flechas, Inicio y Fin mueven el foco y eligen (activación automática).
   Al elegir emite «kit:pestana» (detail = { id }) en el contenedor y gtag(data-evento del contenedor, { pestana }). */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;
  [].forEach.call(KIT.raiz.querySelectorAll('[data-kit-pestanas]'), function (caja) {
    var tabs = [].slice.call(caja.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    var paneles = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var ev = caja.getAttribute('data-evento');
    caja.classList.add('kit-pestanas-js');
    function elegir(i, usuario) {
      tabs.forEach(function (t, j) {
        var si = j === i;
        t.setAttribute('aria-selected', si ? 'true' : 'false');
        t.tabIndex = si ? 0 : -1;
        if (paneles[j]) {
          paneles[j].hidden = !si;
          if (si && usuario && !KIT.reducir) { paneles[j].classList.remove('is-in'); void paneles[j].offsetWidth; paneles[j].classList.add('is-in'); }
        }
      });
      try { caja.dispatchEvent(new CustomEvent('kit:pestana', { detail: { id: tabs[i].id, i: i } })); } catch (e) {}
      if (usuario && ev) KIT.evento(ev, { pestana: tabs[i].getAttribute('data-pestana') || tabs[i].id });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { elegir(i, true); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, j = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % tabs.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = tabs.length - 1;
        if (j < 0) return;
        e.preventDefault();
        tabs[j].focus();
        elegir(j, true);
      });
    });
    var ini = 0;
    tabs.forEach(function (t, i) { if (t.getAttribute('aria-selected') === 'true') ini = i; });
    elegir(ini, false);
  });
})();
