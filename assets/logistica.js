/* /triangular/delta/logistica — datos y selector de flota (window.LOG) para los efectos (assets/logistica-<clave>.js, cargados con
   defer DESPUÉS de este). El motor (aparición al bajar, cifras, paralaje, tecleo, tasa BCV) es assets/kit.js, que se carga antes (M36).
   Sin JS la página muestra todo su contenido (las seis flotas en lista y el respaldo estático de cada maqueta).
   Con prefers-reduced-motion: cambia la flota igual, pero sin paralaje, sin conteos y sin animaciones.

   API (window.LOG):
     LOG.raiz                    <main data-log>
     LOG.reducir                 true con prefers-reduced-motion (mostrar el estado final, sin animar)
     LOG.flotas                  [{ clave, nombre, corto, sil }] las seis flotas, en orden:
                                   mini · 350 · npr · 750 · torpedo · gandola   (sil = id del <symbol> SVG, p. ej. "log-sil-npr")
     LOG.flota()                 clave de la flota elegida (por defecto "350")
     LOG.datosFlota(clave?)      el objeto de LOG.flotas de esa clave (o de la elegida)
     LOG.ponerFlota(clave)       elige una flota desde código (actualiza los radios de #flota y avisa a los oyentes)
     LOG.alCambiar(fn)           fn(clave, datos) cada vez que cambia la flota; además se emite el evento
                                   «log:flota» en LOG.raiz con detail = { clave, datos }
     LOG.silueta(clave, clase?)  devuelve un <svg> nuevo con la silueta de esa flota (<use href="#log-sil-…">)
     LOG.alVer(el, fn, umbral)   fn() una sola vez cuando el elemento entra en pantalla (al instante sin IntersectionObserver)
     LOG.teclear(el, texto, ms, listo)  escribe letra por letra (al instante con reduced-motion); devuelve una función para cancelar
     LOG.tasa(fn)                fn({ rate, fecha, live }) con la tasa BCV (assets/bcv.js) cuando la haya
     LOG.num(n)                  "$2.100" · "$25" · "$12,50" (punto de miles, coma decimal, sin decimales si es entero)
     LOG.miles(n, dec?)          "2.100" · "1.234,56" (sin símbolo)
     LOG.bs(n)                   "Bs 1.234,56"
     LOG.contar(el, hasta, ms, fmt?, desde?)  cuenta de «desde» (0) a «hasta» en ms; fmt(v) da el texto (entero por defecto).
                                   Con reduced-motion escribe el valor final al instante. Devuelve una función para cancelar.
   Marcado propio (el común, [data-kit-ve], [data-kit-cuenta] y [data-paralaje], es del kit):
     #flota [data-log-flota]     radios del selector de flota; [data-log-flota-escena] con [data-log-flota-sil],
                                   [data-log-flota-nombre] y [data-log-flota-texto] muestra la elegida */
(function () {
  'use strict';
  var raiz = document.querySelector('[data-log]');
  var KIT = window.KIT;
  if (!raiz || !KIT) return;
  var reducir = KIT.reducir;
  var SVGNS = 'http://www.w3.org/2000/svg';

  var FLOTAS = [
    { clave: 'mini', nombre: 'Mini Truck / Pick-up', corto: 'Pick-up', sil: 'log-sil-mini' },
    { clave: '350', nombre: 'Camión 350', corto: '350', sil: 'log-sil-350' },
    { clave: 'npr', nombre: 'NPR / Canter', corto: 'NPR', sil: 'log-sil-npr' },
    { clave: '750', nombre: 'Camión 750 / 600', corto: '750', sil: 'log-sil-750' },
    { clave: 'torpedo', nombre: 'Torpedo / 12 Toneladas', corto: 'Torpedo', sil: 'log-sil-torpedo' },
    { clave: 'gandola', nombre: 'Gandola (Chuto + Remolque)', corto: 'Gandola', sil: 'log-sil-gandola' }
  ];
  function datosFlota(clave) {
    for (var i = 0; i < FLOTAS.length; i++) if (FLOTAS[i].clave === clave) return FLOTAS[i];
    return null;
  }

  function silueta(clave, clase) {
    var d = datosFlota(clave) || FLOTAS[1];
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 120 48');
    svg.setAttribute('class', clase || 'log-sil');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var u = document.createElementNS(SVGNS, 'use');
    u.setAttribute('href', '#' + d.sil);
    svg.appendChild(u);
    return svg;
  }

  // ---------- selector de flota (#flota): radiogroup con flechas, Inicio y Fin ----------
  var radios = [].slice.call(raiz.querySelectorAll('[data-log-flota]'));
  var escena = raiz.querySelector('[data-log-flota-escena]');
  var actual = '350';
  var oyentes = [];
  function pintarEscena(d, animar) {
    if (!escena) return;
    var sil = escena.querySelector('[data-log-flota-sil]');
    var nom = escena.querySelector('[data-log-flota-nombre]');
    if (sil) { var u = sil.querySelector('use'); if (u) u.setAttribute('href', '#' + d.sil); }
    if (nom) nom.textContent = d.nombre;
    if (animar && !reducir) [sil, nom].forEach(function (el) { if (!el) return; el.classList.remove('is-cambia'); void el.getBoundingClientRect(); el.classList.add('is-cambia'); });
  }
  function ponerFlota(clave, origen) {
    var d = datosFlota(clave);
    if (!d) return;
    var cambio = clave !== actual;
    actual = clave;
    radios.forEach(function (r) {
      var si = r.getAttribute('data-log-flota') === clave;
      r.setAttribute('aria-checked', si ? 'true' : 'false');
      r.tabIndex = si ? 0 : -1;
    });
    pintarEscena(d, cambio);
    if (!cambio) return;
    oyentes.forEach(function (fn) { try { fn(clave, d); } catch (e) {} });
    try { raiz.dispatchEvent(new CustomEvent('log:flota', { detail: { clave: clave, datos: d } })); } catch (e) {}
    if (origen) KIT.evento('logistica_flota', { flota: clave });
  }
  radios.forEach(function (r, i) {
    r.addEventListener('click', function () { ponerFlota(r.getAttribute('data-log-flota'), true); });
    r.addEventListener('keydown', function (e) {
      var k = e.key, j = -1;
      if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % radios.length;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + radios.length) % radios.length;
      else if (k === 'Home') j = 0;
      else if (k === 'End') j = radios.length - 1;
      else if (k === ' ' || k === 'Enter') { e.preventDefault(); ponerFlota(r.getAttribute('data-log-flota'), true); return; }
      if (j < 0) return;
      e.preventDefault();
      radios[j].focus();
      ponerFlota(radios[j].getAttribute('data-log-flota'), true);
    });
  });
  // estado inicial (sin avisar: no es un cambio). Los roles se ponen aquí: sin JS es una lista simple de las seis flotas.
  var grupo = raiz.querySelector('[data-log-flotas]');
  if (grupo) {
    grupo.setAttribute('role', 'radiogroup');
    [].forEach.call(grupo.children, function (li) { li.setAttribute('role', 'none'); });
  }
  radios.forEach(function (r) {
    r.setAttribute('role', 'radio');
    var si = r.getAttribute('data-log-flota') === actual;
    r.setAttribute('aria-checked', si ? 'true' : 'false');
    r.tabIndex = si ? 0 : -1;
  });
  if (escena) escena.hidden = false;
  pintarEscena(datosFlota(actual), false);

  window.LOG = {
    raiz: raiz,
    reducir: reducir,
    flotas: FLOTAS,
    flota: function () { return actual; },
    datosFlota: function (clave) { return datosFlota(clave || actual); },
    ponerFlota: function (clave) { ponerFlota(clave, false); },
    alCambiar: function (fn) { if (typeof fn === 'function') oyentes.push(fn); },
    silueta: silueta,
    alVer: KIT.alVer,
    teclear: KIT.teclear,
    tasa: KIT.tasa,
    num: KIT.num,
    miles: KIT.miles,
    bs: KIT.bs,
    contar: KIT.contar
  };
})();
