/* Figuras interactivas de las líneas (hexágono y triángulo), compartidas por el inicio (#lineas), /hexagonal y /triangular: window.FIG.
   El marcado y los textos de los lados salen de partials/figura-hex.html y partials/figura-tri.html (el build los inserta en cada página).
   Cada figura es un elemento .ini-fig con data-linea (hex | tri), data-nombre-linea y data-para, que contiene el SVG (.ini-lado-svg),
   el aviso [data-aviso], la tarjeta [data-tarjeta] y la lista de lados (.ini-lado). Se carga con defer ANTES de quien lo use.

   FIG.activar(art, op)   elegir un lado con clic, Enter/Espacio o (con mouse) al pasar por encima; llena la tarjeta con su texto y botón.
     op.evento            nombre del evento de analítica (por defecto «inicio_lado_ver»)
     op.abrir             índice del lado abierto al cargar (por defecto ninguno)
     op.hover             false = pasar el mouse no elige (por defecto true)
     op.nivel                    etiqueta del nombre en el panel (h4 por defecto; h3 en las figuras grandes, bajo su h2)
     op.alElegir(i, li, usuario)  después de elegir; usuario = true si fue un clic o el teclado
   FIG.preparar(art, paso, reducido)  prepara la entrada (lados que se dibujan uno por uno; «paso» en segundos). Con reducido, todo queda dibujado.
   FIG.encender(art)      arranca esa entrada. CSS: bloque inicio:lineas de src/tailwind.css (.ini-lin-espera / .ini-lin-on).
   FIG.montar(art, op)    figura grande de /hexagonal y /triangular: activar + entrada al verse (op.paso en segundos). CSS: bloque figuras:grande. */
(function () {
  'use strict';
  function evento(nombre, datos) {
    if (typeof window.gtag === 'function') window.gtag('event', nombre, datos || {});
  }

  function activar(art, op) {
    op = op || {};
    var lados = [].slice.call(art.querySelectorAll('.ini-lado-svg'));
    var items = [].slice.call(art.querySelectorAll('.ini-lado'));
    var botones = items.map(function (li) { return li.querySelector('.ini-lado-btn'); });
    var tarjeta = art.querySelector('[data-tarjeta]');
    var aviso = art.querySelector('[data-aviso]');
    var actual = -1;

    function elegir(i, desdeTeclado, usuario) {
      // ya abierto (p. ej. el mouse lo abrió al pasar): un clic igual avisa a alElegir (en /triangular baja a su sección)
      if (i === actual && !desdeTeclado) { if (usuario && op.alElegir) op.alElegir(i, items[i], true); return; }
      actual = i;
      lados.forEach(function (g, k) { var on = k === i; g.classList.toggle('is-activo', on); g.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      botones.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      var li = items[i];
      tarjeta.textContent = '';
      var linea = document.createElement('p'); linea.className = 'ini-tarj-linea';
      linea.textContent = art.getAttribute('data-nombre-linea') + ' · ' + art.getAttribute('data-para');
      var nombre = document.createElement(op.nivel || 'h4'); nombre.className = 'ini-tarj-nombre';
      nombre.textContent = botones[i].textContent.replace(/^\d+/, '').trim();
      var frase = li.querySelector('.ini-lado-frase').cloneNode(true);
      // el botón es opcional: las 6 áreas del hexágono no llevan (los servicios van aparte); en el triángulo es un enlace a su página
      var boton = li.querySelector('.ini-wa');
      tarjeta.appendChild(linea); tarjeta.appendChild(nombre); tarjeta.appendChild(frase);
      if (boton) tarjeta.appendChild(boton.cloneNode(true));
      tarjeta.hidden = false;
      if (aviso) aviso.hidden = true;
      if (usuario !== false) evento(op.evento || 'inicio_lado_ver', { linea: art.getAttribute('data-linea'), lado: li.getAttribute('data-area') || (boton && boton.getAttribute('data-product')) || String(i) });
      if (op.alElegir) op.alElegir(i, li, !!usuario);
    }

    lados.forEach(function (g, i) {
      g.addEventListener('click', function () { elegir(i, false, true); });
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); elegir(i, true, true); }
      });
      if (op.hover !== false) g.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') elegir(i); });
    });
    botones.forEach(function (b, i) { b.addEventListener('click', function () { elegir(i, true, true); }); });
    if (typeof op.abrir === 'number' && items[op.abrir]) elegir(op.abrir, false, false);
  }

  function preparar(art, paso, reducido) {
    art.classList.add('ini-lin-fx');
    var lados = [].slice.call(art.querySelectorAll('.ini-lado-svg'));
    lados.forEach(function (g, i) {
      var vis = g.querySelector('.vis');
      if (vis) vis.setAttribute('pathLength', '1');
      g.style.setProperty('--i', i);
    });
    art.style.setProperty('--paso', paso + 's');
    if (!reducido) art.classList.add('ini-lin-espera');
    return lados;
  }
  function encender(art) {
    art.classList.remove('ini-lin-espera');
    art.classList.add('ini-lin-on');
  }

  // Figura grande de /hexagonal y /triangular: activa los lados (op igual que en activar), oculta el detalle de la lista
  // (queda en la tarjeta) y dibuja los lados uno por uno cuando la figura entra en pantalla. Con reduced-motion ya están dibujados.
  function montar(art, op) {
    if (!art) return;
    var reducido = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    art.classList.add('fig-js');
    activar(art, op);
    preparar(art, (op && op.paso) || .4, reducido);
    if (reducido) return;
    var svg = art.querySelector('.ini-svg') || art;
    if (!('IntersectionObserver' in window)) { encender(art); return; }
    var o = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { o.disconnect(); encender(art); }
    }, { threshold: .35 });
    o.observe(svg);
    // con el teclado el navegador hace el scroll mínimo: al recibir el foco, la entrada empieza ya
    svg.addEventListener('focusin', function () { o.disconnect(); encender(art); });
  }

  window.FIG = { activar: activar, preparar: preparar, encender: encender, montar: montar };
})();
