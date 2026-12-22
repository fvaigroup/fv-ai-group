/* Inicio (index.html) — efecto «lineas» del rediseño (24 nov 2026): las dos figuras de #lineas cobran vida.
   - 22 dic 2026 (encargo de Ricardo, la home pasa al kit): las tarjetas ya no llevan malla propia (la malla del kit queda solo en la portada).
   - Al entrar en pantalla los lados se encienden uno por uno (trazo que se dibuja) y los números aparecen al paso.
   - En el hexágono la luciérnaga de la marca recorre el perímetro una vez, mirando hacia donde vuela, y enciende cada lado a su paso.
     6 dic 2026 (pedido de Ricardo): ya no termina en el centro ni se inclina hacia el lado elegido. En el último vértice se despide:
     se eleva un poco, se encoge y se desvanece (~850 ms, ease-out); después se quita del SVG.
     22 dic 2026 (encargo de Ricardo: «sin halos, chispas ni destellos alrededor de la luciérnaga»): sin el halo que la acompañaba ni el destello de la despedida.
     Al terminar avisa con el evento «ini:vuelo-fin» en la tarjeta: assets/inicio.js arranca entonces la maqueta del plan (una sola maqueta en movimiento a la vez).
   - La tarjeta de detalle (la llena assets/inicio.js) entra con una transición y un barrido de luz cada vez que cambia.
   No toca la lógica de assets/inicio.js (elegir lado, tarjeta, WhatsApp, analítica): solo observa el DOM.
   Sin JS no hace nada (la lista de respaldo trae todo). Con prefers-reduced-motion: sin trazo, sin vuelo y sin luciérnaga (los lados ya están dibujados).
   No guarda datos ni llama a servidores. CSS en el bloque inicio:lineas de src/tailwind.css. */
(function () {
  'use strict';
  var I = window.INI;
  var sec = document.getElementById('lineas');
  if (!I || !sec) return;
  var NS = 'http://www.w3.org/2000/svg';
  var reducido = I.reducido();
  var figs = [].slice.call(sec.querySelectorAll('.ini-fig'));
  if (!figs.length) return;

  function el(tag, attrs, padre) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (padre) padre.appendChild(n);
    return n;
  }
  function salida(t) { return 1 - Math.pow(1 - t, 3); }

  /* ---------- trazo de los lados, uno por uno: FIG.preparar / FIG.encender (assets/figuras.js, compartido con /hexagonal y /triangular) ---------- */
  var FIG = window.FIG;
  if (!FIG) return;
  function preparar(art, paso) { return FIG.preparar(art, paso, reducido); }
  var encender = FIG.encender;

  /* ---------- la luciérnaga del hexágono (no se crea con reduced-motion) ---------- */
  var VERT = [[275, 50], [350, 180], [275, 310], [125, 310], [50, 180], [125, 50]]; // vértices en el orden de los lados 0..5
  var TAM = 92; // ancho de la luciérnaga en unidades del viewBox
  var ADIOS = 850; // ms de la despedida
  function luciernaga(art, svg, paso) {
    var g = el('g', { 'class': 'ini-lin-luci', 'aria-hidden': 'true', focusable: 'false' }, svg);
    var mov = el('g', { 'class': 'ini-lin-luci-mov' }, g);
    var img = el('image', { 'class': 'ini-lin-luci-img', width: String(TAM), height: String(TAM), x: String(-TAM / 2), y: String(-TAM * .54), preserveAspectRatio: 'xMidYMid meet' }, mov);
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
        if (p < 1) { I.raf(cuadro); return; }
        if (g.parentNode) g.parentNode.removeChild(g);
        try { art.dispatchEvent(new CustomEvent('ini:vuelo-fin')); } catch (e) {}
      }
      I.raf(cuadro);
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
        if (p < 1) { I.raf(cuadro); return; }
        trazar(n + 1); // todos los lados quedan dibujados
        despedir();
      }
      I.raf(cuadro);
    }
    return { volar: volar };
  }

  /* ---------- tarjeta de detalle: barrido de luz cada vez que cambia ---------- */
  function tarjeta(art) {
    var t = art.querySelector('[data-tarjeta]');
    if (!t || !('MutationObserver' in window)) return;
    new MutationObserver(function () {
      if (!reducido) {
        t.classList.remove('ini-lin-brillo');
        void t.offsetWidth; // reinicia la animación del barrido
        t.classList.add('ini-lin-brillo');
      }
    }).observe(t, { childList: true });
  }

  figs.forEach(function (art) {
    var esHex = art.getAttribute('data-linea') === 'hex';
    var svg = art.querySelector('.ini-svg');
    if (!svg) return;
    var paso = esHex ? .5 : .55;
    preparar(art, paso);
    tarjeta(art);
    if (reducido) return; // sin vuelo ni luciérnaga: los lados ya se ven completos
    var luci = esHex ? luciernaga(art, svg, paso) : null;
    var empezo = false;
    function empezar(ya) {
      if (empezo) return;
      empezo = true;
      if (esHex) luci.volar(); // el hexágono lo dibuja el vuelo de la luciérnaga
      else if (ya) encender(art);
      else setTimeout(function () { encender(art); }, 250); // la Triangular entra un instante después: el hexágono va primero
    }
    I.alVer(svg, function () { empezar(false); }, .45);
    // con el teclado el navegador hace el scroll mínimo y la figura puede no llegar al 45 %: al recibir el foco, la entrada empieza ya
    svg.addEventListener('focusin', function () { empezar(true); });
  });
})();
