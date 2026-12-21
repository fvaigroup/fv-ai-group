/* Kit · tablero por columnas cuyas tarjetas avanzan solas (generaliza assets/logistica-tablero.js).
   KIT.tablero(env, cfg) arma la maqueta dentro de env ([data-kit-tablero], hidden en el HTML; al lado va el respaldo sin JS):
     cfg.titulo, cfg.sub          cabecera del tablero
     cfg.columnas  [{ t: 'Por hacer', d: 'descripción corta' }, …]
     cfg.tarjetas  [{ t: 'Tarea', r: 'Responsable', m: 'Meta', col: 0 }, …]   (datos de ejemplo: solo los escribe el JS)
     cfg.ms        cada cuánto avanza una tarjeta (2200 por defecto)
   Las tarjetas avanzan de columna con FLIP (Web Animations) solo con el tablero en pantalla y la pestaña visible; cuando todas
   llegan a la última columna, vuelven a su lugar y empieza otra vez. Con reduced-motion: tablero quieto. La maqueta es aria-hidden. */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT) return;
  var EASE = 'cubic-bezier(.23,1,.32,1)';
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  KIT.tablero = function (env, cfg) {
    if (!env || !cfg || env.getAttribute('data-listo')) return;
    env.setAttribute('data-listo', '1');
    var caja = el('div', 'kit-tab kit-vidrio');
    caja.setAttribute('aria-hidden', 'true');
    var cab = el('div', 'kit-tab-cab');
    var ct = el('div');
    ct.appendChild(el('p', 'kit-tab-t', cfg.titulo || 'Tablero'));
    if (cfg.sub) ct.appendChild(el('p', 'kit-tab-s', cfg.sub));
    cab.appendChild(ct);
    cab.appendChild(el('span', 'kit-tab-ej', 'Ejemplo ilustrativo'));
    caja.appendChild(cab);
    var scroll = el('div', 'kit-tab-scroll');
    var cols = el('div', 'kit-tab-cols');
    cols.style.setProperty('--kit-tab-n', cfg.columnas.length);
    var listas = [], cuentas = [];
    cfg.columnas.forEach(function (c, i) {
      var col = el('div', 'kit-tab-col');
      col.setAttribute('data-col', i);
      var h = el('p', 'kit-tab-col-t');
      h.appendChild(el('span', '', c.t));
      var n = el('b', 'kit-tab-n', '0');
      h.appendChild(n);
      col.appendChild(h);
      if (c.d) col.appendChild(el('p', 'kit-tab-col-d', c.d));
      var l = el('div', 'kit-tab-lista');
      col.appendChild(l);
      cols.appendChild(col);
      listas.push(l); cuentas.push(n);
    });
    scroll.appendChild(cols);
    caja.appendChild(scroll);
    env.appendChild(caja);

    var tarjetas = cfg.tarjetas.map(function (t) {
      var c = el('div', 'kit-tab-card');
      c.appendChild(el('p', 'kit-tab-card-t', t.t));
      var f = el('p', 'kit-tab-card-f');
      f.appendChild(el('span', 'kit-tab-quien', t.r));
      c.appendChild(f);
      if (t.m) c.appendChild(el('p', 'kit-tab-meta', t.m));
      return { el: c, ini: t.col || 0, col: t.col || 0 };
    });
    function colocar() {
      listas.forEach(function (l) { l.textContent = ''; });
      tarjetas.forEach(function (t) { t.col = t.ini; listas[t.col].appendChild(t.el); t.el.classList.toggle('is-fin', t.col === listas.length - 1); });
      contar();
    }
    function contar() { cuentas.forEach(function (n, i) { n.textContent = String(listas[i].children.length); }); }
    colocar();
    env.hidden = false;
    var resp = env.parentElement && env.parentElement.querySelector('[data-kit-tablero-resp]');
    if (resp) resp.classList.add('sr-only');
    if (KIT.reducir) return;

    var ms = cfg.ms || 2200, t = 0, visible = false, tocado = 0;
    scroll.addEventListener('pointerdown', function () { tocado = Date.now(); }, { passive: true });
    function mover() {
      t = 0;
      if (!visible || document.hidden) return;
      var cand = null;
      for (var i = 0; i < tarjetas.length; i++) if (tarjetas[i].col < listas.length - 1) { cand = tarjetas[i]; break; }
      if (!cand) { colocar(); t = setTimeout(mover, ms); return; }
      var antes = cand.el.getBoundingClientRect();
      cand.col++;
      var dest = listas[cand.col];
      dest.insertBefore(cand.el, dest.firstChild);
      cand.el.classList.toggle('is-fin', cand.col === listas.length - 1);
      contar();
      var despues = cand.el.getBoundingClientRect();
      if (cand.el.animate) {
        cand.el.animate([
          { transform: 'translate(' + (antes.left - despues.left) + 'px,' + (antes.top - despues.top) + 'px)' },
          { transform: 'none' }
        ], { duration: 650, easing: EASE });
      }
      // en el celular las columnas se desplazan: se acerca la columna que cambió (si no la tocaron hace poco)
      if (scroll.scrollWidth > scroll.clientWidth + 4 && Date.now() - tocado > 4000) {
        var col = dest.parentElement;
        scroll.scrollTo({ left: Math.max(0, col.offsetLeft - 12), behavior: 'smooth' });
      }
      t = setTimeout(mover, ms);
    }
    KIT.alVisible(caja, function (v) { visible = v; if (v && !t) t = setTimeout(mover, 900); else if (!v && t) { clearTimeout(t); t = 0; } });
  };
})();
