/* Kit · comparador «Antes / Después» que se arrastra (generaliza assets/cobranza-antes.js y logistica-antes.js).
   Marcado: [data-kit-antes-env] contiene el respaldo de texto (.kit-dos, se lee sin JS) y el marco [data-kit-antes] (hidden en el HTML)
   con el <input type="range" data-kit-antes-rango> (invisible, para teclado y lectores), las dos capas (.kit-antes-despues abajo,
   .kit-antes-caos arriba, recortada con clip-path hasta --kit-antes-x) y la barra decorativa (.kit-antes-mango).
   El texto del rango sale de data-antes y data-despues del marco («Se ve 30 % de antes y 70 % con un plan»).
   La primera vez que se ve, la barra hace 50 → 30 → 70 → 50 como pista (no con reduced-motion ni si ya la tocaron).
   Arrastre con pointer events y touch-action: pan-y (el scroll vertical sigue funcionando); un toque corto salta a ese punto.
   Con JS el respaldo de texto queda solo para lectores de pantalla. Se pausa fuera de pantalla y con la pestaña oculta. */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz || !window.requestAnimationFrame) return;
  [].forEach.call(KIT.raiz.querySelectorAll('[data-kit-antes-env]'), montar);

  function montar(env) {
    var marco = env.querySelector('[data-kit-antes]');
    var rango = marco && marco.querySelector('[data-kit-antes-rango]');
    if (!rango) return;
    var reducir = KIT.reducir;
    var tA = marco.getAttribute('data-antes') || 'antes', tD = marco.getAttribute('data-despues') || 'después';

    var valor = 50, pintado = -1, pedido = false;
    function limitar(v) { return v < 0 ? 0 : v > 100 ? 100 : v; }
    function pintar() {
      pedido = false;
      if (valor === pintado) return;
      pintado = valor;
      marco.style.setProperty('--kit-antes-x', (Math.round(valor * 10) / 10) + '%');
      var r = Math.round(valor);
      if (+rango.value !== r) rango.value = r;
      var txt = 'Se ve ' + r + ' % de ' + tA + ' y ' + (100 - r) + ' % ' + tD;
      if (rango.getAttribute('aria-valuetext') !== txt) rango.setAttribute('aria-valuetext', txt);
    }
    function ponerYa(v) { valor = limitar(v); pintar(); }
    function poner(v) { valor = limitar(v); if (!pedido) { pedido = true; requestAnimationFrame(pintar); } }

    // ---- animación (pista inicial y salto al tocar), pausada fuera de pantalla ----
    var anim = null, raf = 0, ultimo = 0, visible = false, tocado = false, pistaLista = false;
    function curva(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
    function activo() { return visible && !document.hidden; }
    function cuadro(ts) {
      raf = 0;
      if (!anim) return;
      var dt = ultimo ? Math.min(ts - ultimo, 50) : 16;
      ultimo = ts;
      var paso = anim.pasos[anim.i];
      anim.t += dt;
      var k = Math.min(anim.t / paso[1], 1);
      ponerYa(anim.desde + (paso[0] - anim.desde) * curva(k));
      if (k >= 1) {
        anim.i++; anim.t = 0; anim.desde = paso[0];
        if (anim.i >= anim.pasos.length) { anim = null; ultimo = 0; return; }
      }
      if (activo()) raf = requestAnimationFrame(cuadro); else ultimo = 0;
    }
    function seguir() { if (anim && !raf && activo()) { ultimo = 0; raf = requestAnimationFrame(cuadro); } }
    function animar(pasos) {
      if (reducir) { ponerYa(pasos[pasos.length - 1][0]); return; }
      anim = { pasos: pasos, i: 0, t: 0, desde: valor };
      seguir();
    }
    function parar() { anim = null; ultimo = 0; if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    function tocar() { tocado = true; parar(); }
    function pista() {
      if (pistaLista || tocado || reducir) return;
      pistaLista = true;
      setTimeout(function () { if (!tocado) animar([[30, 700], [70, 1000], [50, 700]]); }, 350);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var e = es[es.length - 1];
        visible = e.isIntersecting;
        if (visible && e.intersectionRatio >= 0.5) pista();
        if (visible) seguir();
      }, { threshold: [0, 0.5] }).observe(marco);
    } else visible = true;
    document.addEventListener('visibilitychange', function () { if (!document.hidden) seguir(); });

    // ---- teclado y lectores de pantalla ----
    rango.addEventListener('input', function () { tocar(); ponerYa(+rango.value); });
    rango.addEventListener('focus', tocar);
    rango.addEventListener('keydown', function (e) {
      var k = e.key, d = 0;
      if (k === 'ArrowLeft' || k === 'ArrowDown') d = -5;
      else if (k === 'ArrowRight' || k === 'ArrowUp') d = 5;
      else if (k === 'PageDown') d = -20;
      else if (k === 'PageUp') d = 20;
      if (!d) return;
      e.preventDefault();
      tocar();
      ponerYa(Math.round(valor) + d);
    });

    // ---- arrastre con puntero ----
    var rect = null, idp = null, arrastra = false, espera = false, x0 = 0, y0 = 0;
    function desdeX(cx) { return rect && rect.width ? (cx - rect.left) / rect.width * 100 : valor; }
    function empezar() {
      tocar();
      arrastra = true; espera = false;
      try { marco.setPointerCapture(idp); } catch (er) {}
      marco.classList.add('kit-antes-arrastra');
    }
    function soltar(e) {
      if (e.pointerId !== idp) return;
      if (espera && e.type === 'pointerup') { tocar(); animar([[desdeX(e.clientX), 260]]); }
      arrastra = false; espera = false; idp = null;
      marco.classList.remove('kit-antes-arrastra');
    }
    if (window.PointerEvent) {
      marco.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 || !e.isPrimary) return;
        rect = marco.getBoundingClientRect();
        idp = e.pointerId; x0 = e.clientX; y0 = e.clientY;
        var cerca = Math.abs(e.clientX - (rect.left + rect.width * valor / 100)) < 32;
        if (e.pointerType === 'mouse' || cerca) {
          if (e.pointerType === 'mouse') e.preventDefault();
          empezar();
          poner(desdeX(e.clientX));
        } else espera = true;
      });
      marco.addEventListener('pointermove', function (e) {
        if (e.pointerId !== idp) return;
        if (espera) {
          var dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
          if (dx > 6 && dx > dy) empezar(); else return;
        }
        if (arrastra) poner(desdeX(e.clientX));
      });
      marco.addEventListener('pointerup', soltar);
      marco.addEventListener('pointercancel', soltar);
    }

    marco.hidden = false;
    env.classList.add('kit-antes-listo');
    ponerYa(50);
  }
})();
