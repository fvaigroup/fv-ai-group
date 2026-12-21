/* /nosotros · portada: constelación de puntos y líneas finas (cian y naranja, baja opacidad) en canvas 2D.
   Con el mouse, los nodos cercanos se conectan al cursor y se iluminan un poco hacia él.
   Pocos nodos en el celular; se pausa fuera de pantalla o con la pestaña oculta; con reduced-motion se dibuja quieta. */
(function () {
  'use strict';
  var NOS = window.NOS;
  var cv = document.querySelector('[data-nos-constelacion]');
  if (!NOS || !cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var sec = cv.parentElement;
  var CIAN = '0,255,255', NARANJA = '255,140,0';
  var nodos = [], w = 0, h = 0, dpr = 1, corriendo = false, visible = true, raf = 0;
  var mouse = { x: -9999, y: -9999, activo: false };
  var ENLACE = 130, RADIO_MOUSE = 170;

  function crear() {
    var r = sec.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = NOS.movil() ? 26 : Math.min(80, Math.round(w * h / 16000));
    nodos = [];
    for (var i = 0; i < n; i++) {
      nodos.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
        r: 1 + Math.random() * 1.2, c: i % 3 === 0 ? NARANJA : CIAN, brillo: 0
      });
    }
  }

  function dibujar(mover) {
    ctx.clearRect(0, 0, w, h);
    var i, j, a, b, dx, dy, d;
    for (i = 0; i < nodos.length; i++) {
      a = nodos[i];
      if (mover) {
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
        var objetivo = 0;
        if (mouse.activo) {
          dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < RADIO_MOUSE) { objetivo = 1 - d / RADIO_MOUSE; a.x += dx * 0.004; a.y += dy * 0.004; }
        }
        a.brillo += (objetivo - a.brillo) * 0.08;
      }
    }
    ctx.lineWidth = 0.6;
    for (i = 0; i < nodos.length; i++) {
      a = nodos[i];
      for (j = i + 1; j < nodos.length; j++) {
        b = nodos[j];
        dx = a.x - b.x; dy = a.y - b.y; d = dx * dx + dy * dy;
        if (d < ENLACE * ENLACE) {
          var al = (1 - Math.sqrt(d) / ENLACE) * (0.14 + 0.3 * Math.max(a.brillo, b.brillo));
          ctx.strokeStyle = 'rgba(' + a.c + ',' + al.toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      if (a.brillo > 0.02) {
        ctx.strokeStyle = 'rgba(' + a.c + ',' + (a.brillo * 0.4).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(' + a.c + ',' + (0.35 + 0.5 * a.brillo).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r + a.brillo * 1.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  function cuadro() {
    dibujar(true);
    raf = corriendo ? requestAnimationFrame(cuadro) : 0;
  }
  function arrancar() {
    if (NOS.reducido()) { corriendo = false; dibujar(false); return; }
    if (corriendo || !visible) return;
    corriendo = true; raf = requestAnimationFrame(cuadro);
  }
  function parar() { corriendo = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

  crear(); dibujar(false);
  NOS.alVer(sec, function (v) { visible = v; if (v) arrancar(); else parar(); });
  var anchoPrevio = window.innerWidth;
  window.addEventListener('resize', NOS.porCuadro(function () {
    // en el celular la barra del navegador cambia el alto al hacer scroll: solo se recrea si cambia el ancho
    if (window.innerWidth === anchoPrevio && nodos.length) return;
    anchoPrevio = window.innerWidth; crear(); dibujar(false);
  }), { passive: true });
  // si la portada cambia de alto sin cambiar el ancho (fuentes, ventana de escritorio), se recrea para no deformar los puntos
  if ('ResizeObserver' in window) new ResizeObserver(NOS.porCuadro(function () {
    if (Math.abs(sec.getBoundingClientRect().height - h) > 1) { crear(); dibujar(false); }
  })).observe(sec);
  if (NOS.mqReducido.addEventListener) NOS.mqReducido.addEventListener('change', function () { parar(); arrancar(); });
  if (NOS.mouseFino()) {
    sec.addEventListener('pointermove', function (e) {
      var r = sec.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.activo = true;
    }, { passive: true });
    sec.addEventListener('pointerleave', function () { mouse.activo = false; }, { passive: true });
  }
  arrancar();
})();
