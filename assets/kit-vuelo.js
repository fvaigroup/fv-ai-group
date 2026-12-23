/* Efecto compartido · vuelo de la luciérnaga: capa SVG detrás del contenido (z-index 0), del alto de todo el <main> (absolute: se desplaza con la página
   sin retraso; fija y movida por JS temblaba contra las tarjetas). En el celular la estela va sin feGaussianBlur (costaba el doble por cuadro).
   El path #firefly-path se arma en coordenadas del <main> con los puntos que declara cada sección, en el orden de la página:
     data-kit-ancla data-kit-puntos="0.8,0.42;0.4,0.72" data-kit-puntos-movil="0.84,0.2"
   (x = fracción del ancho de la pantalla, y = fracción del alto de la sección; en < 768 px se usan los «-movil», con menos curvas; sin ellos la sección no suma puntos).
   La luciérnaga (assets/logo-mark-hex.webp, la misma del inicio) va al punto del path que queda a media pantalla y la estela se
   dibuja hasta ahí (stroke-dashoffset). El color de la estela es el degradado del SVG de cada página. Al dejar de hacer scroll 150 ms flota
   (0 → -4 px → 0, 3 s) con un pulso leve. Con reduced-motion: quieta en la portada y sin recorrido. Scroll pasivo + requestAnimationFrame.
   Opcional: data-kit-vuelo-diferido en el <svg> retrasa el primer armado hasta el primer gesto o 8 s (ver arrancar, al final). */
(function () {
  'use strict';
  var KIT = window.KIT;
  var svg = document.querySelector('[data-kit-vuelo]');
  if (!KIT || !svg) return;
  var mundo = svg.querySelector('[data-kit-mundo]');
  var path = document.getElementById('firefly-path');
  var luci = svg.querySelector('[data-kit-luci]');
  var grad = svg.querySelector('[data-kit-grad]');
  if (!mundo || !path || !luci || typeof path.getTotalLength !== 'function') return;

  var main = svg.parentElement;
  var filtro = path.getAttribute('filter');
  var tabla = [], largo = 0, yIni = 0, yFin = 0, idx = 0, altoDoc = 0, anchoPrevio = 0, timerReposo = 0, topMain = 0;

  function anclas() {
    var w = document.documentElement.clientWidth, base = main.getBoundingClientRect().top, pts = [], movil = KIT.movil();
    [].forEach.call(main.querySelectorAll('[data-kit-ancla]'), function (el) {
      var lista = el.getAttribute(movil ? 'data-kit-puntos-movil' : 'data-kit-puntos');
      if (!lista) return;
      var r = el.getBoundingClientRect(), top = r.top - base;
      lista.split(';').forEach(function (par) {
        var xy = par.split(',');
        pts.push([w * parseFloat(xy[0]), top + r.height * parseFloat(xy[1])]);
      });
    });
    return pts.length > 1 ? pts : [];
  }

  // Catmull-Rom → Bézier cúbicas: curvas orgánicas suaves que pasan por cada punto
  function aPath(p) {
    if (!p.length) return 'M 0 0';
    // la curva queda dentro de sus puntos de control: se limitan al ancho visible para que la luciérnaga no salga de pantalla
    var W = document.documentElement.clientWidth, mx = Math.max(24, W * 0.03);
    function cx(x) { return Math.min(W - mx, Math.max(mx, x)); }
    var d = 'M ' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      var c1x = cx(p1[0] + (p2[0] - p0[0]) / 6), c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = cx(p2[0] - (p3[0] - p1[0]) / 6), c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }

  function armar() {
    topMain = main.getBoundingClientRect().top + window.scrollY;
    svg.style.height = main.offsetHeight + 'px';
    if (KIT.movil()) path.removeAttribute('filter'); else if (filtro) path.setAttribute('filter', filtro);
    var p = anclas();
    path.setAttribute('d', aPath(p));
    largo = path.getTotalLength();
    tabla = [];
    var n = KIT.movil() ? 160 : 320;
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
    if (KIT.reducido()) {
      pt = tabla.length ? [0, tabla[0][1], tabla[0][2]] : [0, 0, 0];
      path.style.strokeDashoffset = largo.toFixed(1);
    } else {
      var objetivo = Math.min(yFin, Math.max(yIni, s + window.innerHeight * 0.5));
      pt = puntoEn(objetivo);
      path.style.strokeDashoffset = Math.max(0, largo - pt[0]).toFixed(1);
    }
    luci.setAttribute('transform', 'translate(' + pt[1].toFixed(1) + ' ' + pt[2].toFixed(1) + ')' + (KIT.movil() ? ' scale(0.75)' : ''));
  }

  var alScroll = KIT.porCuadro(pintar);
  window.addEventListener('scroll', function () {
    alScroll();
    if (KIT.reducido()) return;
    svg.classList.remove('is-reposo');
    clearTimeout(timerReposo);
    timerReposo = setTimeout(function () { svg.classList.add('is-reposo'); }, 150);
  }, { passive: true });

  // Rearmar el recorrido es caro (maquetación forzada + cientos de getPointAtLength): se agrupan los cambios de tamaño
  // (las maquetas animadas y las fuentes cambian el alto de la página a menudo) y se rearma una sola vez, 250 ms después.
  var timerArmar = 0, armado = false;
  function rearmar() {
    if (!armado) return;
    clearTimeout(timerArmar);
    timerArmar = setTimeout(function () {
      var w = window.innerWidth, hDoc = document.documentElement.scrollHeight;
      if (w === anchoPrevio && Math.abs(hDoc - altoDoc) < 2) { pintar(); return; }
      anchoPrevio = w; armar();
    }, 250);
  }
  window.addEventListener('resize', rearmar, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(rearmar).observe(document.body);
  if (KIT.mqReducido.addEventListener) KIT.mqReducido.addEventListener('change', pintar);

  // el primer armado espera a que la página termine de cargar (fuentes e imágenes ya en su sitio): no compite con el primer pintado
  function primero() { anchoPrevio = window.innerWidth; armar(); armado = true; if (!KIT.reducido()) svg.classList.add('is-reposo'); }
  // Opcional (22 dic 2026, /hexagonal/consultoria y /hexagonal/capacitacion): con data-kit-vuelo-diferido en el <svg>, el primer armado
  // (la tarea más larga del arranque en el celular) espera al primer gesto del visitante (scroll, toque, puntero o tecla) o a 8 s después
  // de «load», como la analítica. Mientras tanto la luciérnaga no se ve. Sin el atributo, todo sigue igual que antes.
  function arrancar() {
    if (!svg.hasAttribute('data-kit-vuelo-diferido')) { primero(); return; }
    var hecho = false, gestos = ['scroll', 'pointerdown', 'touchstart', 'keydown'], t = 0;
    function ir() {
      if (hecho) return; hecho = true; clearTimeout(t);
      gestos.forEach(function (g) { window.removeEventListener(g, ir); });
      primero();
    }
    gestos.forEach(function (g) { window.addEventListener(g, ir, { passive: true }); });
    t = setTimeout(ir, 8000);
  }
  if (document.readyState === 'complete') arrancar(); else window.addEventListener('load', arrancar, { once: true });
})();
