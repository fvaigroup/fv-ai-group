/* Kit · casillas que encienden objetivos (22 dic 2026, para «¿Qué tiene a la mano?» de /hexagonal/consultoria).
   El visitante marca lo que tiene (casillas nativas) y se encienden las piezas que eso permite (los lados de un hexágono, columnas, etc.),
   con un resumen en texto que se anuncia (aria-live). No guarda nada, no envía nada y NUNCA manda la selección a analítica: si la página
   quiere usarla (p. ej. en el mensaje de WhatsApp), escucha el evento DOM «kit:mapa» y arma su propio enlace (sin data-kit-wa).
   Marcado:
     [data-kit-mapa]                                     contenedor
       input[type=checkbox][data-kit-enciende="a b"]     cada casilla enciende uno o más objetivos (ids separados por espacio)
       [data-kit-objetivo="a"][data-nombre="Nombre"]     las piezas que se encienden (.is-on y data-veces = cuántas casillas lo encienden)
       [data-kit-mapa-res]                               resumen (aria-live="polite"); plantillas en data-vacio, data-uno y data-varios
                                                         con {n} (encendidos), {total} y {lista} («A, B y C»). El HTML trae el texto de vacío.
   Sin JS: las casillas no hacen nada; la página las oculta (.kit-opciones-js) y muestra la tabla en texto.
   Evento DOM «kit:mapa» en el contenedor: detail = { marcadas: [value de cada casilla], objetivos: [ids], nombres: [nombres] }.
   API: KIT.mapa(caja) → { marcadas(), objetivos(), limpiar() }.
   Funciones puras (en node este archivo exporta { encendidos, veces, unir, frase }; prueba en tests/kit.test.js). */
(function () {
  'use strict';
  function ids(s) { return String(s || '').split(/\s+/).filter(Boolean); }
  // listas: un arreglo por casilla marcada (ids o texto «a b»); orden: todos los objetivos en el orden en que se muestran
  function encendidos(listas, orden) {
    var on = {};
    (listas || []).forEach(function (l) { (Array.isArray(l) ? l : ids(l)).forEach(function (id) { on[id] = true; }); });
    return (orden || Object.keys(on)).filter(function (id) { return on[id]; });
  }
  function veces(listas) {
    var c = {};
    (listas || []).forEach(function (l) {
      var vistos = {};
      (Array.isArray(l) ? l : ids(l)).forEach(function (id) { if (!vistos[id]) { vistos[id] = 1; c[id] = (c[id] || 0) + 1; } });
    });
    return c;
  }
  function unir(a) {
    a = a || [];
    if (a.length < 2) return a.join('');
    return a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  }
  // plantillas = { vacio, uno, varios }
  function frase(nombres, total, plantillas) {
    var n = nombres.length, p = plantillas || {};
    var t = n === 0 ? p.vacio : n === 1 ? (p.uno || p.varios) : p.varios;
    return String(t || '').replace(/\{n\}/g, n).replace(/\{total\}/g, total).replace(/\{lista\}/g, unir(nombres));
  }
  var API = { encendidos: encendidos, veces: veces, unir: unir, frase: frase };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }

  var KIT = window.KIT;
  if (!KIT) return;
  var cajas = KIT.raiz ? [].slice.call(KIT.raiz.querySelectorAll('[data-kit-mapa]')) : [];
  cajas.forEach(function (caja) {
    var casillas = [].slice.call(caja.querySelectorAll('input[type="checkbox"][data-kit-enciende]'));
    var objs = [].slice.call(caja.querySelectorAll('[data-kit-objetivo]'));
    var res = caja.querySelector('[data-kit-mapa-res]');
    var orden = [], nombre = {};
    objs.forEach(function (o) {
      var id = o.getAttribute('data-kit-objetivo');
      if (orden.indexOf(id) < 0) orden.push(id);
      if (!nombre[id] && o.getAttribute('data-nombre')) nombre[id] = o.getAttribute('data-nombre');
    });
    var plant = res ? { vacio: res.getAttribute('data-vacio') || res.textContent.trim(), uno: res.getAttribute('data-uno'), varios: res.getAttribute('data-varios') } : null;
    var ultimo = null;
    function marcadas() { return casillas.filter(function (c) { return c.checked; }); }
    function pintar() {
      var m = marcadas(), listas = m.map(function (c) { return c.getAttribute('data-kit-enciende'); });
      var on = encendidos(listas, orden), cuenta = veces(listas);
      objs.forEach(function (o) {
        var id = o.getAttribute('data-kit-objetivo'), v = cuenta[id] || 0;
        o.classList.toggle('is-on', v > 0);
        if (v) o.setAttribute('data-veces', String(v)); else o.removeAttribute('data-veces');
      });
      caja.classList.toggle('is-vacio', !m.length);
      var nombres = on.map(function (id) { return nombre[id] || id; });
      if (res && plant) {
        var t = frase(nombres, orden.length, plant);
        if (t !== ultimo) { res.textContent = t; ultimo = t; }
      }
      try { caja.dispatchEvent(new CustomEvent('kit:mapa', { detail: { marcadas: m.map(function (c) { return c.value; }), objetivos: on, nombres: nombres } })); } catch (e) {}
    }
    casillas.forEach(function (c) { c.addEventListener('change', pintar); });
    caja._kitMapa = {
      marcadas: function () { return marcadas().map(function (c) { return c.value; }); },
      objetivos: function () { return encendidos(marcadas().map(function (c) { return c.getAttribute('data-kit-enciende'); }), orden); },
      limpiar: function () { casillas.forEach(function (c) { c.checked = false; }); pintar(); }
    };
    caja.classList.add('kit-mapa-js');
    ultimo = res ? res.textContent : null;
    pintar();
    window.addEventListener('pageshow', pintar); // al volver atrás, el navegador restaura las casillas marcadas después de cargar este archivo
  });
  KIT.mapa = function (caja) {
    return (caja && caja._kitMapa) || { marcadas: function () { return []; }, objetivos: function () { return []; }, limpiar: function () {} };
  };
})();
