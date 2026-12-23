/* M23 · /triangular/delta/logistica en el celular: funciones cerradas por grupo y atajo «Ver precios» entre la portada y los precios.
   Sin JS se ven todas las funciones. En computadora no hace nada. */
(function () {
  'use strict';
  if (!window.matchMedia('(max-width: 767px)').matches) return;
  var cats = document.querySelector('[data-log-funciones]'), precios = document.getElementById('precios'), portada = document.getElementById('inicio-logistica');
  if (cats) {
    cats.classList.add('m23');
    [].forEach.call(cats.querySelectorAll('.log-cat'), function (c, i) {
      var h = c.querySelector('.log-cat-t'), b = document.createElement('button');
      b.type = 'button'; b.className = 'm23-cerrable'; b.setAttribute('aria-expanded', 'false');
      while (h.firstChild) b.appendChild(h.firstChild);
      h.appendChild(b);
      var l = c.querySelector('.log-fns'); l.id = l.id || 'log-fns-' + (i + 1); b.setAttribute('aria-controls', l.id);
      b.addEventListener('click', function () { b.setAttribute('aria-expanded', String(c.classList.toggle('is-abierta'))); });
    });
  }
  if (!precios || !portada || !('IntersectionObserver' in window)) return;
  var a = document.createElement('a'), v = {};
  a.className = 'm23-precios'; a.href = '#precios'; a.textContent = 'Ver precios'; a.setAttribute('data-evento', 'delta_logistica_ver_precios');
  document.body.appendChild(a);
  // visible después de la portada y hasta llegar a los precios
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { v[e.target.id] = e.isIntersecting || e.boundingClientRect.top < 0 && e.target === precios; });
    a.classList.toggle('is-visible', !v[portada.id] && !v[precios.id]);
  });
  io.observe(portada); io.observe(precios);
})();
