/* Inicio (index.html): la parte final de la página sigue la elección de «¿Quién decide en su organización?» (KIT.selector de assets/inicio.js).
   22 dic 2026 (encargo de Ricardo):
   - #delta-app[data-elegida="hex"] (gerencia o junta): la sección se reduce (CSS: sin la ventana de las apps; el texto nombra las cuatro).
   - #cierre[data-elegida]: el botón principal es «Agendar diagnóstico gratis» (hex) o «Escribir por WhatsApp» (tri); sin elegir, los dos (CSS).
   - El WhatsApp del cierre lleva un mensaje según la elección (sin datos personales; la opción no se guarda en el navegador).
   Siempre «usted». Sin este archivo, o sin JS, se ve la versión «sin elegir». */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.alCambiar) return;
  var LINEA = { gerencia: 'hex', negocio: 'tri' };
  var WA_CIERRE = {
    gerencia: 'Hola F&V, vengo de la página de inicio. En mi organización decide una gerencia o junta directiva y quiero conversar.',
    negocio: 'Hola F&V, vengo de la página de inicio. Tengo un negocio y quiero conversar.'
  };
  var WA_BASE = 'Hola F&V, vengo de la página de inicio y quiero conversar.';
  var secs = [document.getElementById('delta-app'), document.getElementById('cierre')];
  var wa = document.querySelector('#cierre [data-cierre-wa]');
  KIT.alCambiar(function (id) {
    var l = LINEA[id] || '';
    secs.forEach(function (s) { if (s) s.setAttribute('data-elegida', l); });
    if (wa) wa.href = KIT.wa(WA_CIERRE[id] || WA_BASE);
  });
})();
