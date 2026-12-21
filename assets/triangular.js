/* /triangular — configuración de la página para el kit compartido (window.KIT, assets/kit.js) y el triángulo (window.FIG, assets/figuras.js).
   Se carga con defer DESPUÉS del kit y de figuras.js.
   - Selector «¿Qué quieres resolver?»: pantalla del teléfono (data-kit-sel-panel), botón principal (texto y destino), mensaje de
     WhatsApp y los problemas de «¿Te suena familiar?».
   - Datos de ejemplo (nombres ficticios): solo los escribe este archivo, dentro de maquetas rotuladas «Ejemplo ilustrativo».
     Los bolívares de ejemplo se calculan con la tasa BCV del día (assets/bcv.js) solo si llega; si no, se dice «a tasa BCV».
   - Delta: una maqueta pequeña por app que se puede pedir (Logística y Cobranza). Cont App y Dist App no tienen maqueta.
   - Triángulo: al tocar un lado baja a su sección (Delta → #delta, Páginas web → #paginas-web, Cursos → #cursos).
   Textos redactados para esta página (problemas por opción, datos de las maquetas): conviene revisarlos. */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;
  var num = KIT.num;

  var O = {
    cobrar: {
      k: { btn: 'Conoce Cobranza', url: '/triangular/cobranza' },
      listas: { problemas: [
        'Pasas el mes escribiéndole a cada cliente para recordarle que te pague.',
        'Te mandan la captura del Pago Móvil y tienes que buscarla en el banco.',
        'No sabes quién te debe sin revisar el cuaderno.',
        'Cobras en bolívares y, cuando cambias, ya valen menos.'] },
      wa: 'Hola F&V, quiero cobrar a tiempo en mi negocio. ¿Me muestras Cobranza?'
    },
    flota: {
      k: { btn: 'Conoce Delta Logística', url: '/triangular/delta/logistica' },
      listas: { problemas: [
        'No sabes cuánto te dejó cada viaje después de gasoil, peajes y viáticos.',
        'Los recibos de gastos se pierden entre la cabina y la oficina.',
        'Pagas a los fleteros sin un registro claro de lo que se les debe.',
        'Cobras los fletes tarde y en bolívares que ya valen menos.'] },
      wa: 'Hola F&V, quiero controlar mi flota. ¿Me muestras Delta Logística?'
    },
    web: {
      k: { btn: 'Ver las páginas web', url: '/triangular/paginas-web' },
      listas: { problemas: [
        'Tus clientes te piden la lista de precios por WhatsApp una y otra vez.',
        'Cambias los precios en bolívares cada vez que se mueve la tasa.',
        'Si te buscan en Google, no apareces.',
        'Tu catálogo vive en estados de WhatsApp que duran 24 horas.'] },
      wa: 'Hola F&V, quiero vender en internet con una página web.'
    },
    ia: {
      k: { btn: 'Ver el curso Finanzas con IA', url: '/triangular/cursos/finanzas-con-ia' },
      listas: { problemas: [
        'Usas la IA solo para preguntas sueltas y no para tu negocio.',
        'Tus números están en varias tasas y no sabes cuánto ganas en dólares.',
        'Pasas horas armando cuentas que la IA podría hacer por ti.',
        'No sabes por dónde empezar ni a quién preguntar.'] },
      wa: 'Hola F&V, quiero aprender a usar la IA en mi negocio.'
    }
  };
  // el evento del botón principal dice qué producto se eligió
  var PRODUCTO = { cobrar: 'cobranza', flota: 'delta-logistica', web: 'paginas-web', ia: 'finanzas-con-ia' };

  // ---------- datos de ejemplo (ficticios) ----------
  var PRODUCTOS = [['Pan de jamón', 12], ['Golfeados (6)', 5], ['Torta de chocolate', 18]];
  function bsDe(usd, rate) { return rate ? KIT.bs(usd * rate) : 'Bs a tasa BCV'; }
  function base(rate) {
    var d = {
      // teléfono · Cobranza
      negCob: 'Gimnasio Ejemplo', cobTotal: num(1240),
      cobI1: 'MP', cobN1: 'María P.', cobM1: 'Mensualidad · ' + num(30),
      cobI2: 'JR', cobN2: 'José R.', cobM2: 'Vence hoy · ' + num(30),
      cobI3: 'AL', cobN3: 'Ana L.', cobM3: 'Por confirmar · ' + num(30),
      // teléfono · Delta Logística
      negLog: 'Transporte Ejemplo', logRuta: 'Valencia → Maracay', logCamion: 'Camión NPR · Chofer: Luis M.',
      logFlete: num(180), logGastos: '−' + num(62), logGana: num(118),
      // teléfono y navegador · página web
      webUrl: 'panaderiaejemplo.com', webNeg: 'Panadería Ejemplo', webLema: 'Pan dulce y salado, hecho cada mañana.',
      // teléfono · curso
      iaP: '¿Cuánto gané esta semana en dólares?',
      iaR1: 'Pasé cada venta en bolívares a dólares con la tasa de su día.',
      iaR2: 'Le resté tus gastos de la semana.', iaTotal: num(310),
      // antes y después
      ini: 'NE', negocio: 'Negocio Ejemplo',
      ord1: 'María P.', ord1s: 'Mensualidad · ' + num(30) + ' · Pago Móvil',
      ord2: 'Carlos D.', ord2s: 'Mensualidad · ' + num(30) + ' · Zelle',
      ord3: 'José R.', ord3s: 'Vence hoy · recordatorio por WhatsApp',
      cua1: 'José → debe 2 meses', cua2: 'Ana pagó ¿15 o 20?', cua3: 'María 30', chat1: 'Cliente', chat2: 'Otro cliente'
    };
    PRODUCTOS.forEach(function (p, i) { d['webP' + (i + 1)] = p[0]; d['webU' + (i + 1)] = num(p[1]); d['webB' + (i + 1)] = bsDe(p[1], rate); });
    return d;
  }
  KIT.ejemplos(base(0));
  if (KIT.tasa) KIT.tasa(function (t) { if (t && t.live && t.rate) KIT.ejemplos(base(t.rate)); });

  KIT.selector({ opciones: O, inicial: 'cobrar', evento: 'triangular_resolver' });

  // el botón principal lleva el producto elegido en la medición; el teléfono vuelve a contar su historia
  var btn = KIT.raiz.querySelector('#portada .kit-btn[data-kit-ir]');
  var tel = KIT.raiz.querySelector('.trm-tel');
  KIT.alCambiar(function (id) {
    if (btn) btn.setAttribute('data-product', PRODUCTO[id] || id);
    if (tel && KIT.escena) KIT.escena(tel).reiniciar();
  });

  // ---------- Delta: maqueta pequeña por app (se arma una vez; entra con suavidad al elegir la pestaña) ----------
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function fila(a, b, pill) {
    var f = el('p', 'tr-mini-fila');
    f.appendChild(el('span', '', a));
    f.appendChild(el('b', pill ? 'kit-pill' + (pill === 2 ? ' kit-pill-2' : '') : '', b));
    return f;
  }
  var MINI = {
    logistica: function (c) {
      c.appendChild(el('p', 'tr-mini-sub', 'Viaje 128 · Valencia → Puerto Cabello'));
      [['Flete', num(220)], ['Gasoil', '−' + num(48)], ['Peajes y viáticos', '−' + num(27)]].forEach(function (x) { c.appendChild(fila(x[0], x[1])); });
      var t = el('p', 'tr-mini-fila tr-mini-total'); t.appendChild(el('span', '', 'Te deja este viaje')); t.appendChild(el('b', 'kit-grad', num(145))); c.appendChild(t);
      c.appendChild(el('p', 'tr-mini-sub', 'Ganancia del mes por camión'));
      [['NPR 1', 82], ['Canter 2', 61]].forEach(function (x) {
        var b = el('div', 'tr-mini-barra'); b.appendChild(el('span', '', x[0]));
        var p = el('span', 'kit-barra-pista'), f = el('i', 'kit-barra-fill tr-mini-fill'); f.style.setProperty('--w', x[1] + '%'); p.appendChild(f); b.appendChild(p); c.appendChild(b);
      });
    },
    cobranza: function (c) {
      c.appendChild(el('p', 'tr-mini-sub', 'Academia Ejemplo · este mes'));
      [['María P.', 'Pagó', 1], ['Carlos D.', 'Pagó', 1], ['José R.', 'Recordatorio enviado', 2], ['Ana L.', 'Pago Móvil por confirmar', 2]].forEach(function (x) { c.appendChild(fila(x[0], x[1], x[2])); });
      var w = el('p', 'tr-mini-wa'); w.appendChild(el('b', '', 'WhatsApp a José R.')); w.appendChild(el('span', '', 'Hola José, tu mensualidad vence hoy. Puedes pagar por Pago Móvil o Zelle.')); c.appendChild(w);
    }
  };
  [].forEach.call(KIT.raiz.querySelectorAll('[data-tr-mini]'), function (c) {
    var hacer = MINI[c.getAttribute('data-tr-mini')];
    if (!hacer) return;
    var cab = el('p', 'tr-mini-cab'); cab.appendChild(el('span', '', c.getAttribute('data-tr-mini') === 'logistica' ? 'Delta Logística' : 'Cobranza')); cab.appendChild(el('em', '', 'Ejemplo ilustrativo'));
    c.appendChild(cab);
    var cuerpo = el('div', 'tr-mini-cuerpo'); hacer(cuerpo); c.appendChild(cuerpo);
    [].forEach.call(cuerpo.children, function (h, i) { h.style.setProperty('--i', i); });
  });
  var delta = KIT.raiz.querySelector('[data-kit-pestanas]');
  if (delta) delta.addEventListener('kit:pestana', function (e) {
    var tab = delta.querySelectorAll('[role="tab"]')[e.detail.i];
    var panel = tab && document.getElementById(tab.getAttribute('aria-controls'));
    var m = panel && panel.querySelector('.tr-mini');
    if (!m || KIT.reducir) return;
    m.classList.remove('is-entra'); void m.offsetWidth; m.classList.add('is-entra');
  });

  // ---------- triángulo: al tocar un lado, baja con suavidad a su sección (inmediato con reduced-motion) ----------
  var SECCION = { 'delta': 'delta', 'paginas-web': 'paginas-web', 'cursos': 'cursos' };
  var reducido = KIT.reducir;
  var espera = 0;
  if (window.FIG) window.FIG.montar(document.getElementById('fig-tri'), {
    evento: 'triangular_lado_ver', nivel: 'h3', abrir: 0, paso: .5,
    alElegir: function (i, li, usuario) {
      if (!usuario) return;
      var destino = document.getElementById(SECCION[li.getAttribute('data-area')] || '');
      if (!destino) return;
      clearTimeout(espera);
      // un instante para que se vea el panel abierto antes de bajar
      espera = setTimeout(function () {
        // 'instant' y no 'auto': el <html> lleva scroll-smooth, y 'auto' lo heredaría aun con reduced-motion
        destino.scrollIntoView({ behavior: reducido ? 'instant' : 'smooth', block: 'start' });
        // el foco va a la sección, para que con el teclado se siga leyendo desde ahí
        if (!destino.hasAttribute('tabindex')) destino.setAttribute('tabindex', '-1');
        destino.focus({ preventScroll: true });
      }, reducido ? 0 : 450);
    }
  });
})();
