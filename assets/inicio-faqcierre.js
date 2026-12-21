/* Inicio (index.html) — efecto «faqcierre» del rediseño (24 nov 2026).
   #faq: acordeón de vidrio (CSS del bloque inicio:faqcierre). La apertura suave la hace el script en línea de index.html; este archivo solo
         marca .is-cerrando para que el × vuelva a + (y la viñeta hexagonal se apague) en cuanto empieza a cerrarse.
   #cierre: el sello (solo el hexágono girando; 21 dic 2026 se quitaron la luciérnaga y la esfera oscura) es HTML+CSS del marcador ini:faqcierre.
         Este archivo agrega un barrido de luz periódico en «Escribir por WhatsApp» (CSS; se pausa fuera de pantalla por data-ini-pausa de #cierre).
         6 dic 2026 (pedido de Ricardo): se quitó el brillo que seguía al puntero en los dos botones; en el inicio nada sigue al mouse.
   Usa window.INI (assets/inicio-efectos.js). No guarda datos ni llama a servidores. No cambia textos ni enlaces. */
(function () {
  'use strict';
  var INI = window.INI;
  if (!INI) return;

  /* ---------- FAQ: estado «cerrando» para el ícono ----------
     La altura ya la anima el script en línea de index.html («FAQ con transición suave»: height + opacity, respeta reduced-motion);
     aquí no se intercepta el clic (dos animaciones chocarían). Solo se marca .is-cerrando desde el clic hasta que <details> se cierra
     de verdad, para que el × vuelva a + y el hexágono se apague al empezar a cerrar y no al final. */
  var lista = document.querySelector('#faq .ini-faq-lista');
  if (lista) {
    Array.prototype.forEach.call(lista.querySelectorAll(':scope > details'), function (d) {
      var s = d.querySelector('summary');
      if (!s) return;
      // En captura sobre <details>: corre ANTES que el clic del script en línea (que cambia [open]), así lee el estado previo.
      d.addEventListener('click', function (e) { if (d.open && s.contains(e.target)) d.classList.add('is-cerrando'); }, true);
      d.addEventListener('toggle', function () { d.classList.remove('is-cerrando'); });
    });
  }

  /* ---------- Cierre: barrido de luz en el botón de WhatsApp ---------- */
  var cierre = document.getElementById('cierre');
  if (!cierre) return;
  var wa = cierre.querySelector('.ini-cierre-botones > a');
  if (!wa || INI.reducido()) return;
  wa.classList.add('ini-fc-btn');
  var barrido = document.createElement('span');
  barrido.className = 'ini-fc-barrido';
  barrido.setAttribute('aria-hidden', 'true');
  wa.appendChild(barrido);
})();
