/* Inicio (index.html): lo que es solo de la home y el kit no hace. 22 dic 2026 (encargo de Ricardo, limpieza): la home ya no tiene núcleo propio
   (el núcleo viejo del inicio se eliminó); este archivo usa window.KIT (assets/kit.js) y reúne lo que antes vivía en inicio-lineas.js, inicio-manifiesto.js,
   inicio-guia.js, la parte del manifiesto de inicio.js y el script en línea de index.html:
     1) portada: el giro del hexágono, la levitación de la luciérnaga y el degradado del H1 se pausan fuera de pantalla (.is-pausa)
     2) #lineas: los lados de las dos figuras se encienden y la luciérnaga recorre el hexágono una vez (sin halo ni destello);
        al terminar avisa con «ini:vuelo-fin» (assets/inicio.js arranca entonces la maqueta del plan)
     3) #manifiesto: la frase aparece, la consola de PowerShell se teclea sola y la luciérnaga 3D (assets/fv-logo-3d/) se descarga
        solo cuando la sección está a ~600 px de entrar en pantalla
     4) guía del recorrido (riel con un hexágono por sección, >= 1360 x 640 px)
     5) Luci y «volver arriba» se apartan mientras se ve el pie (assets/luci.js no se toca)
   El botón de subir, la barra de progreso y la barra de carga son de assets/kit-marco.js.
   En el inicio nada sigue al mouse (6 dic 2026, pedido de Ricardo), salvo la constelación de la portada (kit-constelacion.js, 23 dic 2026). Sin JS se lee todo. Con prefers-reduced-motion: estado final, sin animar.
   No guarda datos ni llama a servidores. CSS en los bloques inicio:lineas, inicio:manifiesto e inicio:guia de src/tailwind.css. */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz || !document.getElementById('inicio')) return;
  document.documentElement.classList.add('ini-fx');
  var reducido = function () { return KIT.reducido ? KIT.reducido() : KIT.reducir; };
  var raf = window.requestAnimationFrame ? function (f) { return window.requestAnimationFrame(f); } : function (f) { return setTimeout(function () { f(Date.now()); }, 16); };
  var hayIO = 'IntersectionObserver' in window;

  /* ---------------------------------------------------------------- 1. portada: animaciones en pausa fuera de pantalla */
  [].forEach.call(document.querySelectorAll('[data-ini-pausa]'), function (s) {
    KIT.alVisible(s, function (v) { s.classList.toggle('is-pausa', !v); });
  });

  /* ---------------------------------------------------------------- 2. #lineas: trazo de los lados y vuelo de la luciérnaga */
  (function () {
    var sec = document.getElementById('lineas'), FIG = window.FIG;
    if (!sec || !FIG) return;
    var NS = 'http://www.w3.org/2000/svg', red = reducido();
    var VERT = [[275, 50], [350, 180], [275, 310], [125, 310], [50, 180], [125, 50]]; // vértices en el orden de los lados 0..5
    var TAM = 92, ADIOS = 850; // ancho de la luciérnaga (unidades del viewBox) y ms de la despedida
    function nodo(tag, attrs, padre) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      if (padre) padre.appendChild(n);
      return n;
    }
    function salida(t) { return 1 - Math.pow(1 - t, 3); }

    function luciernaga(art, svg, paso) {
      var g = nodo('g', { 'class': 'ini-lin-luci', 'aria-hidden': 'true', focusable: 'false' }, svg);
      var mov = nodo('g', { 'class': 'ini-lin-luci-mov' }, g);
      var img = nodo('image', { 'class': 'ini-lin-luci-img', width: String(TAM), height: String(TAM), x: String(-TAM / 2), y: String(-TAM * .54), preserveAspectRatio: 'xMidYMid meet' }, mov);
      img.setAttribute('href', '/assets/logo-mark-hex.webp');
      var st = { x: VERT[0][0], y: VERT[0][1], s: .42, r: 0 };
      function poner() { g.setAttribute('transform', 'translate(' + st.x.toFixed(1) + ' ' + st.y.toFixed(1) + ') rotate(' + st.r.toFixed(1) + ') scale(' + st.s.toFixed(3) + ')'); }
      function rumbo(dx, dy) { return Math.atan2(dy, dx) * 180 / Math.PI + 90; } // la cabeza del dibujo mira hacia arriba
      function giro(de, a) { var d = ((a - de) % 360 + 540) % 360 - 180; return de + d; } // el giro más corto
      st.r = rumbo(VERT[1][0] - VERT[0][0], VERT[1][1] - VERT[0][1]);
      poner();

      // despedida en el último vértice: sube un poco, se endereza, se encoge y se apaga (la opacidad es CSS). Sin destello (22 dic 2026).
      function despedir() {
        var t0 = null, o = { x: st.x, y: st.y, s: st.s, r: st.r }, rf = giro(o.r, 0);
        g.classList.remove('ini-lin-luci-vuela');
        g.classList.add('ini-lin-luci-adios');
        function cuadro(t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / ADIOS), e = salida(p);
          st.y = o.y - 18 * e; st.r = o.r + (rf - o.r) * e; st.s = o.s + (.14 - o.s) * e;
          poner();
          if (p < 1) { raf(cuadro); return; }
          if (g.parentNode) g.parentNode.removeChild(g);
          try { art.dispatchEvent(new CustomEvent('ini:vuelo-fin')); } catch (e) {}
        }
        raf(cuadro);
      }

      // vuelo: un lado por «paso»; el mismo cuadro dibuja el lado que va recorriendo (la luz va en la punta del trazo)
      var lados = [].slice.call(svg.querySelectorAll('.ini-lado-svg'));
      var vis = lados.map(function (l) { return l.querySelector('.vis'); });
      var estado = lados.map(function () { return 0; }); // 0 apagado · 1 trazando · 2 encendido
      function trazar(f) {
        lados.forEach(function (l, j) {
          var pr = Math.max(0, Math.min(1, f - j));
          if (pr > 0 && estado[j] === 0) { estado[j] = 1; l.classList.add('ini-lin-ya', 'ini-lin-traza'); }
          if (estado[j] === 1) {
            if (vis[j]) vis[j].style.strokeDashoffset = String(1 - pr);
            if (pr >= 1) { estado[j] = 2; l.classList.remove('ini-lin-traza'); l.classList.add('ini-lin-asienta'); if (vis[j]) vis[j].style.strokeDashoffset = ''; }
          }
        });
      }
      function volar() {
        art.classList.remove('ini-lin-espera');
        art.classList.add('ini-lin-js');
        g.classList.add('ini-lin-luci-vuela');
        var t0 = null, n = VERT.length, total = paso * 1000 * n;
        function cuadro(t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / total), f = p * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
          var a = VERT[i], b = VERT[(i + 1) % n];
          st.x = a[0] + (b[0] - a[0]) * u; st.y = a[1] + (b[1] - a[1]) * u;
          // en cada vértice el giro se adelanta un poco para doblar la esquina con suavidad
          var r1 = rumbo(b[0] - a[0], b[1] - a[1]);
          var c = VERT[(i + 2) % n], r2 = giro(r1, rumbo(c[0] - b[0], c[1] - b[1]));
          st.r = u > .82 && p < 1 ? r1 + (r2 - r1) * ((u - .82) / .18) : r1;
          st.s = .42 + .08 * Math.abs(Math.sin(f * Math.PI)); // late al pasar por cada lado
          poner();
          trazar(f);
          if (p < 1) { raf(cuadro); return; }
          trazar(n + 1); // todos los lados quedan dibujados
          despedir();
        }
        raf(cuadro);
      }
      return { volar: volar };
    }

    // la tarjeta de detalle (la llena assets/figuras.js) entra con un barrido de luz cada vez que cambia
    function tarjeta(art) {
      var t = art.querySelector('[data-tarjeta]');
      if (!t || !('MutationObserver' in window) || red) return;
      new MutationObserver(function () {
        t.classList.remove('ini-lin-brillo');
        void t.offsetWidth; // reinicia la animación del barrido
        t.classList.add('ini-lin-brillo');
      }).observe(t, { childList: true });
    }

    [].forEach.call(sec.querySelectorAll('.ini-fig'), function (art) {
      var esHex = art.getAttribute('data-linea') === 'hex';
      var svg = art.querySelector('.ini-svg');
      if (!svg) return;
      var paso = esHex ? .5 : .55;
      FIG.preparar(art, paso, red);
      tarjeta(art);
      if (red) return; // sin vuelo ni luciérnaga: los lados ya se ven completos
      var luci = esHex ? luciernaga(art, svg, paso) : null;
      var empezo = false;
      function empezar(ya) {
        if (empezo) return;
        empezo = true;
        if (esHex) luci.volar(); // el hexágono lo dibuja el vuelo de la luciérnaga
        else if (ya) FIG.encender(art);
        else setTimeout(function () { FIG.encender(art); }, 250); // la Triangular entra un instante después: el hexágono va primero
      }
      KIT.alVer(svg, function () { empezar(false); }, .45);
      // con el teclado el navegador hace el scroll mínimo y la figura puede no llegar al 45 %: al recibir el foco, la entrada empieza ya
      svg.addEventListener('focusin', function () { empezar(true); });
    });
  })();

  /* ---------------------------------------------------------------- 3. #manifiesto */
  (function () {
    var sec = document.getElementById('manifiesto');
    if (!sec) return;
    KIT.alVisible(sec, function (v) { sec.classList.toggle('ini-mf-quieto', !v); });

    // la frase aparece suave al entrar en pantalla
    var frases = [].slice.call(sec.querySelectorAll('[data-frase]'));
    frases.forEach(function (f) { if (reducido() || !hayIO) f.classList.add('is-in'); else KIT.alVer(f, function () { f.classList.add('is-in'); }, 0.35); });

    // consola de PowerShell que se teclea sola; cada línea se ilumina al aparecer y la consola destella al terminar.
    // Sin JS, o con prefers-reduced-motion, queda todo el texto a la vista.
    var ps = sec.querySelector('[data-ps]');
    if (ps && hayIO && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      var psLineas = [].slice.call(ps.querySelectorAll('.ps-l')).map(function (el) {
        var nodos = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
        while ((n = w.nextNode())) nodos.push({ n: n, t: n.nodeValue });
        return { el: el, nodos: nodos, cmd: el.classList.contains('ps-cmd') };
      });
      var psFin = ps.querySelector('.ps-fin'), psCur = ps.querySelector('.ps-cur');
      var esPrompt = function (x) { return x.n.parentNode.classList.contains('ps-p'); };
      psLineas.forEach(function (l) { l.el.style.visibility = 'hidden'; l.nodos.forEach(function (x) { if (!esPrompt(x)) x.n.nodeValue = ''; }); });
      psFin.style.visibility = 'hidden';
      var psTeclea = function (i) {
        if (i >= psLineas.length) { psFin.style.visibility = 'visible'; psFin.classList.add('ini-mf-vista'); ps.classList.add('ini-mf-listo'); return; }
        var l = psLineas[i], tipo = l.nodos.filter(function (x) { return !esPrompt(x); });
        l.el.style.visibility = 'visible';
        l.el.classList.add('ini-mf-vista');
        l.el.appendChild(psCur);
        var total = tipo.reduce(function (a, x) { return a + x.t.length; }, 0), k = 0;
        var paso = function () {
          k = l.cmd ? k + 1 : total;
          var resto = k;
          tipo.forEach(function (x) { var c = Math.min(resto, x.t.length); x.n.nodeValue = x.t.slice(0, c); resto -= c; });
          if (k < total) setTimeout(paso, 22 + Math.random() * 34);
          else setTimeout(function () { psTeclea(i + 1); }, l.cmd ? 380 : 160);
        };
        setTimeout(paso, i === 0 ? 300 : 120);
      };
      KIT.alVer(ps, function () { psFin.appendChild(psCur); psTeclea(0); }, 0.4);
    }

    // luciérnaga 3D que gira 360° con el scroll: el script (assets/fv-logo-3d/fv-logo-3d.js) solo se descarga cuando la sección
    // está a ~600 px de entrar en pantalla; aparece con un fundido al entrar. Sin JS queda la imagen fija.
    var logo = sec.querySelector('[data-giro-manifiesto]');
    if (!logo) return;
    var giro = logo.closest('.ini-manif-giro') || logo;
    var cargar = function () {
      if (window.customElements && !customElements.get('fv-logo-3d') && !document.querySelector('script[data-fv-logo-3d]')) {
        var s = document.createElement('script'); s.src = '/assets/fv-logo-3d/fv-logo-3d.js'; s.defer = true; s.setAttribute('data-fv-logo-3d', '');
        document.head.appendChild(s);
      }
    };
    if (!hayIO) { cargar(); giro.classList.add('is-in'); return; }
    var ioCarga = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { cargar(); ioCarga.disconnect(); } }, { rootMargin: '600px 0px' });
    ioCarga.observe(sec);
    KIT.alVer(logo, function () { giro.classList.add('is-in'); }, 0.2);
  })();

  /* ---------------------------------------------------------------- 4. guía del recorrido
     En pantallas de 1360 px o más (y 640 px de alto) una columna fina en el margen derecho con un hexágono por sección (Delta lleva un
     triángulo). La luz del riel se llena con el scroll (sin luciérnaga, 21 dic 2026) y el hexágono de la sección actual se enciende
     (aria-current="location"). Clic o Enter lleva a la sección sin quedar bajo la barra fija y le pasa el foco. Sin JS los enlaces funcionan.
     En cada cuadro solo lee scrollY e innerHeight (las medidas van en caché) y escribe transform y clases. */
  (function () {
    var nav = KIT.raiz.querySelector('[data-ini-guia]');
    if (!nav) return;
    var lista = nav.querySelector('.ini-guia-lista');
    var mq = window.matchMedia ? window.matchMedia('(min-width: 1360px) and (min-height: 640px)') : null;
    var REF = 0.4; // la sección «actual» es la que cruza el 40 % de la pantalla
    var pasos = [];
    [].forEach.call(nav.querySelectorAll('a[data-guia]'), function (a) {
      var s = document.getElementById(a.getAttribute('data-guia')), li = a.parentNode;
      if (!s || s.hidden) { li.parentNode.removeChild(li); return; }
      pasos.push({ a: a, li: li, sec: s, top: 0, c: 0 });
    });
    if (pasos.length < 2) return;
    var riel, luz, construido = false, activo = false;
    var c0 = 0, cN = 0, navAbajo = 0, pieTop = Infinity, altoPortada = 0, docAlto = 0, actual = -1, oculto = false, ultP = null;
    var pie = document.querySelector('footer');

    function construir() {
      if (construido) return;
      construido = true;
      riel = document.createElement('span'); riel.className = 'ini-guia-riel'; riel.setAttribute('aria-hidden', 'true');
      luz = document.createElement('span'); luz.className = 'ini-guia-luz';
      riel.appendChild(luz);
      nav.insertBefore(riel, lista);
      nav.classList.add('is-viva');
    }
    function medir() {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var rects = pasos.map(function (p) { return p.sec.getBoundingClientRect().top + y; });
      var centros = pasos.map(function (p) { return p.li.offsetTop + p.li.offsetHeight / 2; });
      var nr = nav.getBoundingClientRect();
      pieTop = pie ? pie.getBoundingClientRect().top + y : Infinity;
      pasos.forEach(function (p, i) { p.top = rects[i]; p.c = centros[i]; });
      c0 = centros[0]; cN = centros[centros.length - 1];
      navAbajo = nr.bottom; altoPortada = pasos[0].sec.offsetHeight; docAlto = document.documentElement.scrollHeight;
      riel.style.top = c0 + 'px';
      riel.style.height = (cN - c0) + 'px';
      ultP = null;
      actualizar();
    }
    function actualizar() {
      if (!activo) return;
      var vh = window.innerHeight, y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var ref = y + vh * REF, n = pasos.length, i = 0;
      while (i < n - 1 && pasos[i + 1].top <= ref) i++;
      var alFinal = y + vh >= docAlto - 2;
      if (alFinal) i = n - 1;
      var pos = pasos[i].c;
      if (!reducido() && i < n - 1 && !alFinal) {
        var f = Math.max(0, Math.min(1, (ref - pasos[i].top) / Math.max(1, pasos[i + 1].top - pasos[i].top)));
        pos = pasos[i].c + (pasos[i + 1].c - pasos[i].c) * f;
      }
      var prog = cN > c0 ? (pos - c0) / (cN - c0) : 0;
      if (prog !== ultP) { luz.style.transform = 'scaleY(' + prog.toFixed(4) + ')'; ultP = prog; }
      if (i !== actual) marcar(i);
      // en la portada manda el hexágono (y la columna no pisa la banda de logos); la guía aparece al dejarla atrás y se esconde ante el pie
      var ocultar = pieTop - y < navAbajo + 16 || (i === 0 && ref < pasos[0].top + altoPortada * 0.75);
      if (ocultar !== oculto) { oculto = ocultar; nav.classList.toggle('is-oculta', ocultar); }
    }
    function marcar(i) {
      var antes = actual;
      actual = i;
      pasos.forEach(function (p, j) {
        p.a.classList.toggle('is-pasada', j < i);
        p.a.classList.toggle('is-actual', j === i);
        if (j === i) p.a.setAttribute('aria-current', 'location'); else p.a.removeAttribute('aria-current');
      });
      if (antes !== -1 && !reducido()) {
        var a = pasos[i].a;
        a.classList.remove('is-llega');
        void a.offsetWidth; // reinicia el destello del hexágono que se enciende
        a.classList.add('is-llega');
      }
    }
    var pedir = KIT.porCuadro(actualizar);
    var pedirMedir = KIT.porCuadro(function () { if (activo) medir(); });
    function encender() {
      var si = !mq || mq.matches;
      if (si === activo) return;
      activo = si;
      if (activo) { construir(); medir(); }
    }
    addEventListener('scroll', function () { if (activo) pedir(); }, { passive: true });
    addEventListener('resize', pedirMedir, { passive: true });
    addEventListener('load', pedirMedir);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(pedirMedir);
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (activo) pedirMedir(); }).observe(KIT.raiz); // el FAQ, el diagnóstico o la calculadora cambian de alto
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', encender); else if (mq.addListener) mq.addListener(encender); }
    encender();

    lista.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-guia]') : null;
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
      var p = null;
      pasos.forEach(function (q) { if (q.a === a) p = q; });
      if (!p) return;
      e.preventDefault();
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var margen = parseFloat(getComputedStyle(p.sec).scrollMarginTop) || 84;
      var destino = p.sec.id === 'inicio' ? 0 : Math.max(0, p.sec.getBoundingClientRect().top + y - margen);
      try { window.scrollTo({ top: destino, behavior: reducido() ? 'instant' : 'smooth' }); } catch (err) { window.scrollTo(0, destino); }
      if (!p.sec.hasAttribute('tabindex')) { p.sec.setAttribute('tabindex', '-1'); p.sec.setAttribute('data-ini-guia-foco', ''); }
      try { p.sec.focus({ preventScroll: true }); } catch (err) { /* navegadores viejos: el scroll ya se hizo */ }
    });
  })();

  /* ---------------------------------------------------------------- 5. Luci y «volver arriba» se apartan mientras se ve el pie
     (antes en el script en línea de index.html; el CSS .avoid-footer sigue en el <style> de la página) */
  (function () {
    var pie = document.querySelector('footer');
    var luci = document.getElementById('luci-widget'), subir = document.getElementById('scroll-top');
    if (!pie || !hayIO || (!luci && !subir)) return;
    new IntersectionObserver(function (es) {
      var ve = es[es.length - 1].isIntersecting;
      if (luci) luci.classList.toggle('avoid-footer', ve);
      if (subir) subir.classList.toggle('avoid-footer', ve);
    }).observe(pie);
  })();

  /* ---------------------------------------------------------------- 6. assets/eventos.js (fechas de cursos) se pide al primer toque, tecla,
     foco o al pasar sobre la lupa (22 dic 2026, rendimiento): la home no muestra fechas y su arranque costaba ~1 s de CPU en móvil. Solo lo leen
     Luci (al responder) y la lupa (al abrirse); los dos tienen texto de respaldo si aún no llegó. Revertir: volver a poner su <script defer>. */
  (function () {
    if (window.FV_EVENTOS) return;
    var hecho = false, tipos = ['pointerdown', 'keydown', 'touchstart', 'focusin'], lupa = document.getElementById('search-trigger');
    function cargar() {
      if (hecho) return; hecho = true;
      tipos.forEach(function (t) { removeEventListener(t, cargar, true); });
      var s = document.createElement('script'); s.src = '/assets/eventos.js'; s.async = true; document.head.appendChild(s);
    }
    tipos.forEach(function (t) { addEventListener(t, cargar, { capture: true, passive: true }); });
    if (lupa) lupa.addEventListener('pointerenter', cargar, { once: true });
  })();
})();
