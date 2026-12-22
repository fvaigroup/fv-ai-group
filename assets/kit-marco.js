/* Kit · el marco de la página (21 dic 2026): botón de subir (#scroll-top), barra de progreso (#scroll-progress), barra de carga entre
   páginas (#page-load-bar) y estela del cursor (#trail-cyan, #trail-orange). Es el mismo código que traen assets/contacto.js y
   assets/delta.js, en un solo archivo para las páginas nuevas (lo usa /triangular/cursos); esas dos páginas no se tocaron.
   Se carga con defer después de assets/kit.js. Sin JS: el botón de subir queda oculto y nada más cambia.
   Con reduced-motion: subir sin animación y sin estela. La estela solo con mouse (no en pantallas táctiles). */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;
  var reducir = KIT.reducir;

  // ---------- botón de subir y barra de progreso ----------
  var subir = document.getElementById('scroll-top');
  var barraP = document.getElementById('scroll-progress');
  var alScroll = KIT.porCuadro(function () {
    var y = window.scrollY;
    if (subir) {
      var ver = y > 500;
      subir.classList.toggle('opacity-0', !ver);
      subir.classList.toggle('pointer-events-none', !ver);
      subir.classList.toggle('translate-y-3', !ver);
    }
    if (barraP) {
      var alto = document.documentElement.scrollHeight - window.innerHeight;
      barraP.style.width = (alto > 0 ? (y / alto) * 100 : 0) + '%';
    }
  });
  addEventListener('scroll', alScroll, { passive: true });
  addEventListener('resize', alScroll, { passive: true });
  alScroll();
  if (subir) subir.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reducir ? 'instant' : 'smooth' }); });

  // ---------- estela de la luciérnaga que sigue al cursor (solo mouse, sin reduced-motion) ----------
  (function () {
    var a = document.getElementById('trail-cyan'), b = document.getElementById('trail-orange');
    if (!a || !b || reducir || window.matchMedia('(pointer: coarse)').matches) return;
    var mx = -100, my = -100, ax = -100, ay = -100, bx = -100, by = -100, activo = false, corriendo = false;
    function lerp(p, q, n) { return p + (q - p) * n; }
    function cuadro() {
      ax = lerp(ax, mx, 0.35); ay = lerp(ay, my, 0.35); bx = lerp(bx, mx, 0.15); by = lerp(by, my, 0.15);
      a.style.transform = 'translate(' + (ax - 3.5) + 'px, ' + (ay - 3.5) + 'px)';
      b.style.transform = 'translate(' + (bx - 2.5) + 'px, ' + (by - 2.5) + 'px)';
      if (Math.abs(bx - mx) + Math.abs(by - my) > 0.5) requestAnimationFrame(cuadro); else corriendo = false;
    }
    addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!activo) { activo = true; a.style.opacity = '0.9'; b.style.opacity = '0.6'; }
      if (!corriendo) { corriendo = true; requestAnimationFrame(cuadro); }
    }, { passive: true });
  })();

  // ---------- barra de carga entre páginas ----------
  (function () {
    var bar = document.getElementById('page-load-bar');
    if (!bar) return;
    function interno(a) {
      if (!a.href || a.target === '_blank') return false;
      try { var u = new URL(a.href, location.href); return u.origin === location.origin && a.href.indexOf('mailto:') !== 0 && !a.hash; } catch (e) { return false; }
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (!a || !interno(a)) return;
      bar.style.opacity = '1';
      requestAnimationFrame(function () { bar.style.width = '75%'; });
      setTimeout(function () { bar.style.width = '92%'; }, 300);
    });
    addEventListener('pageshow', function () {
      bar.style.transition = 'none'; bar.style.width = '0%'; bar.style.opacity = '1';
      requestAnimationFrame(function () { bar.style.transition = ''; });
    });
  })();
})();
