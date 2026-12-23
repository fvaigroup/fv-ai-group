/* Kit · botón «Copiar» accesible (22 dic 2026; generaliza el de assets/contacto.js, que no se tocó). Para llevarse un texto de la
   página (p. ej. la petición bien hecha a la IA de /hexagonal/capacitacion).
   Marcado: <button type="button" class="kit-copiar" data-kit-copiar="#id-del-texto" hidden><span data-kit-copiar-txt>Copiar</span></button>
     data-kit-copiar="#selector"  copia el texto de ese elemento (o su value si es input o textarea); data-kit-copiar-texto="…" copia ese texto.
     data-copiado="Copiado ✓"     rótulo mientras confirma (2,2 s); data-anuncio="Petición copiada." lo que oye el lector de pantalla.
   El botón viene con hidden (sin JS no se ve: el texto sigue ahí para seleccionarlo a mano). Confirmación visible (.is-copiado + rótulo) y
   anunciada en una región aria-live propia. Si el portapapeles falla, selecciona el texto y avisa que lo copie a mano, a la vista
   (rótulo «Texto seleccionado: cópielo», 5 s; se cambia con data-fallo="…") y en la región aria-live.
   Medición: la de siempre, data-evento en el botón (la envía assets/medicion.js); esta pieza no manda nada. Evento DOM «kit:copiado». */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;
  var botones = [].slice.call(KIT.raiz.querySelectorAll('[data-kit-copiar], [data-kit-copiar-texto]'));
  if (!botones.length) return;
  var anuncio = document.createElement('p');
  anuncio.className = 'sr-only';
  anuncio.setAttribute('aria-live', 'polite');
  KIT.raiz.appendChild(anuncio);
  function decir(t) { anuncio.textContent = ''; setTimeout(function () { anuncio.textContent = t; }, 30); }
  function copiarTexto(txt) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(txt);
    return new Promise(function (ok, mal) {
      var a = document.createElement('textarea'); a.value = txt; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0';
      document.body.appendChild(a); a.select();
      try { document.execCommand('copy') ? ok() : mal(); } catch (e) { mal(e); }
      a.remove();
    });
  }
  function seleccionar(el) {
    if (!el) return;
    try {
      if (el.select) { el.select(); return; }
      var r = document.createRange(); r.selectNodeContents(el);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    } catch (e) {}
  }
  botones.forEach(function (b) {
    var etq = b.querySelector('[data-kit-copiar-txt]'), original = etq ? etq.textContent : '', tm = 0;
    b.hidden = false;
    b.addEventListener('click', function () {
      var sel = b.getAttribute('data-kit-copiar'), fuente = sel ? document.querySelector(sel) : null;
      var txt = b.hasAttribute('data-kit-copiar-texto') ? b.getAttribute('data-kit-copiar-texto')
        : fuente ? ('value' in fuente && /^(INPUT|TEXTAREA)$/.test(fuente.tagName) ? fuente.value : fuente.textContent) : '';
      txt = String(txt || '').replace(/[ \t]+\n/g, '\n').trim();
      if (!txt) return;
      copiarTexto(txt).then(function () {
        if (etq) etq.textContent = b.getAttribute('data-copiado') || 'Copiado ✓';
        b.classList.add('is-copiado');
        decir(b.getAttribute('data-anuncio') || 'Texto copiado.');
        clearTimeout(tm);
        tm = setTimeout(function () { if (etq) etq.textContent = original; b.classList.remove('is-copiado'); }, 2200);
        try { b.dispatchEvent(new CustomEvent('kit:copiado', { bubbles: true })); } catch (e) {}
      }, function () {
        seleccionar(fuente);
        if (etq) etq.textContent = b.getAttribute('data-fallo') || 'Texto seleccionado: cópielo';
        clearTimeout(tm);
        tm = setTimeout(function () { if (etq) etq.textContent = original; }, 5000);
        decir('No se pudo copiar. El texto quedó seleccionado: cópielo con su teclado o manteniéndolo presionado.');
      });
    });
  });
})();
