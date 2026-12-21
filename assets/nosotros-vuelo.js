/* /nosotros · vuelo de la luciérnaga: capa SVG detrás del contenido (z-index 0), del alto de todo el <main> (absolute: se desplaza con la página
   sin retraso; fija y movida por JS temblaba contra las tarjetas). En el celular la estela va sin feGaussianBlur (costaba el doble por cuadro).
   El path #firefly-path se arma en coordenadas del <main> a partir de las secciones (data-nos-ancla): baja desde la portada,
   pasa por detrás de las tarjetas del equipo y termina en «¿Por qué elegir a F&V?» y el cierre. En < 768 px usa menos curvas.
   La luciérnaga (assets/logo-mark-hex.webp, la misma del inicio) va al punto del path que queda a media pantalla y la estela se
   dibuja hasta ahí (stroke-dashoffset). Al dejar de hacer scroll 150 ms flota (0 → -4 px → 0, 3 s) con un pulso leve.
   Con reduced-motion: quieta en la portada y sin recorrido. Scroll pasivo + requestAnimationFrame. */
(function () {
  'use strict';
  var NOS = window.NOS;
  var svg = document.querySelector('[data-nos-vuelo]');
  if (!NOS || !svg) return;
  var mundo = svg.querySelector('[data-nos-mundo]');
  var path = document.getElementById('firefly-path');
  var luci = svg.querySelector('[data-nos-luci]');
  var grad = svg.querySelector('[data-nos-grad]');
  if (!mundo || !path || !luci || typeof path.getTotalLength !== 'function') return;

  var main = svg.parentElement;
  var filtro = path.getAttribute('filter');
  var tabla = [], largo = 0, yIni = 0, yFin = 0, idx = 0, altoDoc = 0, anchoPrevio = 0, timerReposo = 0, topMain = 0;

  function anclas() {
    var w = document.documentElement.clientWidth, base = main.getBoundingClientRect().top, pts = [];
    function sec(n) { var el = document.querySelector('[data-nos-ancla="' + n + '"]'); if (!el) return null; var r = el.getBoundingClientRect(); return { top: r.top - base, h: r.height }; }
    var por = sec('portada'), eq = sec('equipo'), hi = sec('historia'), ub = sec('ubicacion'), di = sec('diferencial'), ci = sec('cierre');
    if (!por || !ci) return pts;
    if (NOS.movil()) {
      // celular: pocas curvas y amplias
      pts.push([w * 0.84, por.top + por.h * 0.2]);
      if (eq) pts.push([w * 0.88, eq.top + eq.h * 0.5]);
      if (ub) pts.push([w * 0.12, ub.top + ub.h * 0.5]);
      pts.push([w * 0.5, ci.top + ci.h * 0.5]);
    } else {
      pts.push([w * 0.8, por.top + por.h * 0.42]);
      if (eq) { pts.push([w * 0.62, eq.top + eq.h * 0.3]); pts.push([w * 0.4, eq.top + eq.h * 0.72]); }
      if (hi) pts.push([w * 0.1, hi.top + hi.h * 0.5]);
      if (ub) pts.push([w * 0.88, ub.top + ub.h * 0.35]);
      if (di) { pts.push([w * 0.62, di.top + di.h * 0.35]); pts.push([w * 0.3, di.top + di.h * 0.75]); }
      pts.push([w * 0.5, ci.top + ci.h * 0.5]);
    }
    return pts;
  }

  // Catmull-Rom → Bézier cúbicas: curvas orgánicas suaves que pasan por cada punto
  function aPath(p) {
    if (!p.length) return 'M 0 0';
    var d = 'M ' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }

  function armar() {
    topMain = main.getBoundingClientRect().top + window.scrollY;
    svg.style.height = main.offsetHeight + 'px';
    if (NOS.movil()) path.removeAttribute('filter'); else if (filtro) path.setAttribute('filter', filtro);
    var p = anclas();
    path.setAttribute('d', aPath(p));
    largo = path.getTotalLength();
    tabla = [];
    var n = NOS.movil() ? 160 : 320;
    for (var i = 0; i <= n; i++) { var L = largo * i / n, q = path.getPointAtLength(L); tabla.push([L, q.x, q.y]); }
    yIni = p.length ? p[0][1] : 0; yFin = p.length ? p[p.length - 1][1] : 0; idx = 0;
    altoDoc = document.documentElement.scrollHeight;
    if (grad) { grad.setAttribute('y1', String(Math.round(yIni))); grad.setAttribute('y2', String(Math.round(yFin))); }
    path.style.strokeDasharray = largo.toFixed(1);
    pintar();
    svg.classList.add('is-lista');
  }

  // Punto de la tabla cuyo y es el objetivo (el path baja casi siempre; se busca desde el último índice)
  function puntoEn(y) {
    if (!tabla.length) return [0, 0, 0];
    while (idx < tabla.length - 1 && tabla[idx + 1][2] <= y) idx++;
    while (idx > 0 && tabla[idx][2] > y) idx--;
    var a = tabla[idx], b = tabla[Math.min(idx + 1, tabla.length - 1)];
    var t = b[2] > a[2] ? Math.min(1, Math.max(0, (y - a[2]) / (b[2] - a[2]))) : 0;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  function pintar() {
    var s = window.scrollY - topMain;
    var pt;
    if (NOS.reducido()) {
      pt = tabla.length ? [0, tabla[0][1], tabla[0][2]] : [0, 0, 0];
      path.style.strokeDashoffset = largo.toFixed(1);
    } else {
      var objetivo = Math.min(yFin, Math.max(yIni, s + window.innerHeight * 0.5));
      pt = puntoEn(objetivo);
      path.style.strokeDashoffset = Math.max(0, largo - pt[0]).toFixed(1);
    }
    luci.setAttribute('transform', 'translate(' + pt[1].toFixed(1) + ' ' + pt[2].toFixed(1) + ')' + (NOS.movil() ? ' scale(0.75)' : ''));
  }

  var alScroll = NOS.porCuadro(pintar);
  window.addEventListener('scroll', function () {
    alScroll();
    if (NOS.reducido()) return;
    svg.classList.remove('is-reposo');
    clearTimeout(timerReposo);
    timerReposo = setTimeout(function () { svg.classList.add('is-reposo'); }, 150);
  }, { passive: true });

  var rearmar = NOS.porCuadro(function () {
    var w = window.innerWidth, hDoc = document.documentElement.scrollHeight;
    if (w === anchoPrevio && hDoc === altoDoc) { pintar(); return; }
    anchoPrevio = w; armar();
  });
  window.addEventListener('resize', rearmar, { passive: true });
  window.addEventListener('load', function () { anchoPrevio = 0; rearmar(); });
  if ('ResizeObserver' in window) new ResizeObserver(rearmar).observe(document.body);
  if (NOS.mqReducido.addEventListener) NOS.mqReducido.addEventListener('change', pintar);

  anchoPrevio = window.innerWidth;
  armar();
  if (!NOS.reducido()) svg.classList.add('is-reposo');
})();
