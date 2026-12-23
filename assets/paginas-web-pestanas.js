/* M24 · /triangular/paginas-web en el celular: un plan entero a la vez, con pestañas y el precio siempre a la vista.
   Usa la misma tabla del HTML (no repite precios). Sin JS se ve como antes; en computadora no hace nada. */
(function () {
  'use strict';
  if (!window.matchMedia('(max-width: 767px)').matches) return;
  ['planes', 'propia'].forEach(function (id) {
    var env = document.querySelector('#' + id + ' .web-tabla-3'), t = env && env.querySelector('table');
    if (!t) return;
    var barra = document.createElement('div'), precio = t.querySelector('.web-fila-destaca');
    barra.className = 'm24-pest'; barra.setAttribute('role', 'group'); barra.setAttribute('aria-label', 'Elige el plan que quieres ver');
    var bs = [].slice.call(t.tHead.rows[0].cells, 1).map(function (th, i) {
      var b = document.createElement('button'), n = document.createElement('span'), p = document.createElement('b');
      b.type = 'button'; n.textContent = th.textContent.replace('Propia ', ''); p.textContent = precio.cells[i + 1].textContent + (id === 'planes' ? '/mes' : '');
      b.appendChild(n); b.appendChild(p); barra.appendChild(b);
      b.addEventListener('click', function () { ver(i); });
      return b;
    });
    function ver(i) {
      bs.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
      [].forEach.call(t.rows, function (f) { [].slice.call(f.cells, 1).forEach(function (c, k) { c.hidden = k !== i; }); });
    }
    env.classList.add('m24'); env.parentNode.insertBefore(barra, env); ver(0);
  });
})();
