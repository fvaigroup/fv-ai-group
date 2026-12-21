/* Kit · línea de tiempo con pantalla fija (generaliza assets/logistica-viaje.js y cobranza-tiempo.js).
   Marcado: [data-kit-tiempo] con ol > li.kit-tiempo-paso (texto .kit-tiempo-txt + pantalla .kit-tiempo-pant > .kit-tiempo-app)
   y el aparato fijo .kit-tiempo-lado (teléfono, documento .kit-tiempo-doc o portátil .kit-tiempo-portatil) con [data-kit-tiempo-capas]
   y la barra de avance [data-kit-tiempo-prog].
   - Celular, tableta, sin sticky posible o sin JS: lista; la pantalla de cada paso se anima una vez al verse (.is-activo).
   - Escritorio (≥1024 px y ≥640 px de alto, sin reduced-motion): .is-fijo; copia las pantallas al aparato y, al bajar, activa el paso
     cuyo borde superior pasó la mitad de la ventana. Solo escucha el scroll con la sección en pantalla.
   - reduced-motion: todas las pantallas en su estado final. */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;
  [].forEach.call(KIT.raiz.querySelectorAll('[data-kit-tiempo]'), montar);

  function montar(raiz) {
    var sec = raiz.closest('section') || raiz;
    var pasos = [].slice.call(raiz.querySelectorAll('.kit-tiempo-paso'));
    var pants = pasos.map(function (li) { return li.querySelector('.kit-tiempo-pant'); });
    var capasEl = raiz.querySelector('[data-kit-tiempo-capas]');
    var progEl = raiz.querySelector('[data-kit-tiempo-prog]');
    if (pasos.length < 2) return;
    function animar(caja) { caja.classList.remove('is-activo'); void caja.offsetWidth; caja.classList.add('is-activo'); }

    if (KIT.reducir) { pants.forEach(function (p) { if (p) p.classList.add('is-activo'); }); return; }
    raiz.classList.add('kit-tiempo-js');

    var vistas = [];
    pants.forEach(function (p, i) {
      if (p) KIT.alVer(p, function () { vistas[i] = true; if (!fijoOn) animar(p); }, 0.35);
    });

    function stickyPosible() {
      if (!(window.CSS && CSS.supports && CSS.supports('position', 'sticky'))) return false;
      for (var el = raiz.parentElement; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
        var cs = getComputedStyle(el);
        if (/auto|scroll|hidden/.test(cs.overflowX + ' ' + cs.overflowY)) return false;
      }
      return true;
    }
    var mq = window.matchMedia('(min-width: 1024px) and (min-height: 640px)');
    var fijoOn = false, visible = false, activo = -1, capas = [];
    var progLis = progEl ? [].slice.call(progEl.children) : [];

    function armarCapas() {
      if (capas.length || !capasEl) return;
      pants.forEach(function (p) {
        var c = document.createElement('div');
        c.className = 'kit-tiempo-capa';
        var app = p && p.querySelector('.kit-tiempo-app');
        if (app) c.appendChild(app.cloneNode(true));
        capasEl.appendChild(c);
        capas.push(c);
      });
    }
    function activar(i) {
      activo = i;
      pasos.forEach(function (li, j) {
        li.classList.toggle('is-activo', j === i);
        if (j === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      progLis.forEach(function (li, j) { li.classList.toggle('is-hecho', j <= i); });
      capas.forEach(function (c, j) { if (j === i) animar(c); else c.classList.remove('is-activo'); });
    }
    var pintar = KIT.porCuadro(function () {
      if (!fijoOn || document.hidden) return;
      var linea = window.innerHeight * 0.5, i = 0;
      for (var j = 0; j < pasos.length; j++) if (pasos[j].getBoundingClientRect().top <= linea) i = j;
      if (i !== activo) activar(i);
    });
    function escuchar(si) {
      if (si) { window.addEventListener('scroll', pintar, { passive: true }); pintar(); }
      else window.removeEventListener('scroll', pintar);
    }
    function encender() { fijoOn = true; armarCapas(); raiz.classList.add('is-fijo'); activo = -1; if (visible) escuchar(true); }
    function apagar() {
      fijoOn = false;
      escuchar(false);
      raiz.classList.remove('is-fijo');
      pasos.forEach(function (li) { li.classList.remove('is-activo'); li.removeAttribute('aria-current'); });
      capas.forEach(function (c) { c.classList.remove('is-activo'); });
      activo = -1;
      pants.forEach(function (p, i) { if (p && vistas[i]) p.classList.add('is-activo'); });
    }
    function evaluar() {
      var quiere = mq.matches && stickyPosible();
      if (quiere && !fijoOn) encender(); else if (!quiere && fijoOn) apagar();
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[es.length - 1].isIntersecting;
        if (fijoOn) escuchar(visible);
      }, { rootMargin: '100px 0px' }).observe(sec);
    } else visible = true;
    if (mq.addEventListener) mq.addEventListener('change', evaluar); else if (mq.addListener) mq.addListener(evaluar);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && fijoOn && visible) pintar(); });
    evaluar();
  }
})();
