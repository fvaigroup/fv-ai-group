/* M32 · /hexagonal, #lados: el prisma de los 6 lados. Se carga antes de figuras.js, que sigue eligiendo el lado y escribiendo la tarjeta.
   En computadora: seis caras de vidrio; la elegida se levanta y la luz se mueve hacia ella. En celular y tableta: la lista de seis botones.
   Sin JavaScript queda el hexágono de siempre con su lista. */
(function () {
  'use strict';
  var art = document.querySelector('#fig-hex.m32'); if (!art) return;
  var PREG = {
    mercado: '¿Su mercado está creciendo o se está encogiendo?', competencia: '¿Por qué un cliente le compra a otro y no a usted?',
    clientes: '¿Qué clientes le dejan más y cuáles le cuestan?', numeros: '¿Cuánto le queda de verdad al cerrar el mes?',
    procesos: '¿Qué trabajo se repite a mano todas las semanas?', estrategia: '¿Cuál es el siguiente paso y quién lo lleva?'
  };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  var svg = art.querySelector('.ini-svg'), tarjeta = art.querySelector('[data-tarjeta]'), lis = [].slice.call(art.querySelectorAll('.ini-lado'));
  var esc = el('div', 'm32-esc'), luz = el('i', 'm32-luz'), rueda = el('div', 'm32-rueda');
  rueda.setAttribute('role', 'group'); rueda.setAttribute('aria-label', svg.getAttribute('aria-label')); luz.setAttribute('aria-hidden', 'true');
  var centro = el('span', 'm32-centro', 'Su empresa'); centro.setAttribute('aria-hidden', 'true'); rueda.appendChild(centro);
  var caras = lis.map(function (li, i) {
    var b = li.querySelector('.ini-lado-btn'), c = el('button', 'm32-cara'), a = (i * 60 - 30) * Math.PI / 180;
    c.type = 'button'; c.setAttribute('aria-pressed', 'false'); c.setAttribute('aria-controls', tarjeta.id);
    c.style.setProperty('--x', Math.cos(a).toFixed(3)); c.style.setProperty('--y', Math.sin(a).toFixed(3)); c.style.setProperty('--i', i);
    c.appendChild(el('span', '', b.textContent.replace(/^\s*\d+/, '').trim()));
    c.addEventListener('click', function () { b.click(); });
    rueda.appendChild(c); return c;
  });
  esc.appendChild(luz); esc.appendChild(rueda); svg.parentNode.replaceChild(esc, svg);
  // figuras.js marca el lado elegido y reescribe la tarjeta: aquí se copia el estado a las caras y se agrega la pregunta que responde
  new MutationObserver(function () {
    var nombre = tarjeta.querySelector('.ini-tarj-nombre'); if (!nombre || tarjeta.querySelector('.m32-preg')) return;
    lis.forEach(function (li, i) {
      var si = li.querySelector('.ini-lado-btn').getAttribute('aria-pressed') === 'true';
      caras[i].setAttribute('aria-pressed', String(si)); if (!si) return;
      esc.style.setProperty('--tx', caras[i].style.getPropertyValue('--x')); esc.style.setProperty('--ty', caras[i].style.getPropertyValue('--y'));
      nombre.insertAdjacentElement('afterend', el('p', 'm32-preg', PREG[li.getAttribute('data-area')]));
    });
  }).observe(tarjeta, { childList: true });
})();
