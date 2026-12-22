/* Inicio (index.html): figuras de las dos líneas con el selector del kit, diagnóstico de 3 preguntas (marca el selector), la parte final
   según la elección (Delta y cierre) y los avisos de Luci. Lo que es solo efecto visual (vuelo de la luciérnaga, manifiesto, guía) está en
   assets/inicio-efectos.js (22 dic 2026: la home ya no tiene núcleo propio, usa window.KIT).
   «Del caos al tablero» y «Cómo trabajamos» usan el kit (kit-antes y kit-tiempo); sus ejemplos los pone este archivo (22 dic 2026).
   Mejora progresiva: sin este archivo el inicio se lee completo (las listas de cada línea traen todo el texto y el enlace a WhatsApp).
   No guarda nada en el navegador ni en un servidor. Los textos de los lados salen de las listas del HTML (#lineas): se editan allí. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  raiz.classList.add('ini-js');
  var WA = 'https://wa.me/584244125386?text=';
  var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* La linterna del cursor (assets/linterna.js) ya no se carga: en el inicio nada sigue al mouse (6 dic 2026, pedido de Ricardo). */

  function evento(nombre, datos) {
    if (window.KIT && window.KIT.evento) { window.KIT.evento(nombre, datos || {}); return; }
    if (typeof window.gtag === 'function') window.gtag('event', nombre, datos || {});
  }

  /* ----- las dos líneas */
  // La lógica de las figuras es compartida con /hexagonal y /triangular: assets/figuras.js (window.FIG), cargado antes que este archivo.
  // 22 dic 2026 (encargo de Ricardo, «nada sigue al mouse»): en el inicio pasar el mouse sobre un lado no lo abre (hover: false); se abre con clic,
  // toque o teclado. Así la tarjeta tampoco cambia de alto si el puntero queda encima al bajar por la página.
  if (window.FIG) [].slice.call(document.querySelectorAll('.ini-fig')).forEach(function (art) { window.FIG.activar(art, { hover: false }); });

  /* ----- #lineas con el kit (22 dic 2026, encargo de Ricardo)
     Selector «¿Quién decide en su organización?» (KIT.selector; evento inicio_quien con { opcion }, sin datos personales; la elección no se guarda).
     La línea elegida se destaca y la otra queda visible, más tenue (#lineas[data-elegida]); sin elegir, las dos iguales. Siempre «usted».
     «No estoy seguro» lleva al diagnóstico de 3 preguntas. Maquetas (kit-escena; en escritorio una sola en movimiento a la vez): primero la
     luciérnaga recorre el hexágono (assets/inicio-efectos.js avisa con «ini:vuelo-fin»), después el plan de acción y después el teléfono.
     Al elegir una línea, su maqueta vuelve a contar su historia y la otra queda quieta en su estado final.
     Datos de ejemplo (ficticios): solo los escribe este archivo, dentro de maquetas rotuladas «Ejemplo ilustrativo». */
  var KIT = window.KIT, secLin = document.getElementById('lineas');
  var marcarQuien = null; // la define el selector de #lineas (si el kit cargó); la usa el diagnóstico
  if (KIT && KIT.raiz && secLin) {
    var WA_HEX = 'Hola F&V, vi la Línea Hexagonal en la web y quiero saber más.';
    /* Ejemplos de «Del caos al tablero» (c*) y «Cómo trabajamos» (t*) según la elección (22 dic 2026): nombres ficticios, solo en maquetas
       rotuladas «Ejemplo ilustrativo». Sin elegir (o «No estoy seguro») se ven los de EJ_BASE. Siempre «usted». */
    var EJ_GERENCIA = {
      cIni: 'EE', cOrg: 'Empresa Ejemplo · Gerencia', cB1: 'Ventas por sede', cNota: 'Un solo reporte para la junta directiva.',
      cCuad: 'Pendientes de cada área', cHoja: 'Ventas_sedes_final_v3.xlsx', cChatDe: 'Gerencia comercial', cChat: '¿Cuál de los dos números es el bueno?', cRepDe: 'Administración',
      tOrg: 'Empresa Ejemplo', tTema: 'Cifras distintas en cada área', tI1: 'Un solo reporte de ventas para todas las áreas', tI2: 'Tablero para la junta directiva',
      tI3: 'Cierre del mes automatizado', tS1: 'Ajuste del tablero de la junta', tS2: 'Nuevo indicador por sede', tDoc: 'Proyecto · Empresa Ejemplo'
    };
    var EJ_NEGOCIO = {
      cIni: 'GE', cOrg: 'Gimnasio Ejemplo', cB1: 'Mensualidades', cNota: 'Sabe quién pagó y quién debe, sin revisar chats.',
      cCuad: 'Quién pagó este mes', cHoja: 'Mensualidades_v3.xlsx', cChatDe: 'María P.', cChat: 'Ya le pagué, ¿le llegó?', cRepDe: 'Contador',
      tOrg: 'Gimnasio Ejemplo', tTema: 'Cobrar y conciliar pagos', tI1: 'Cobranza con recordatorios por WhatsApp', tI2: 'Página web del gimnasio',
      tI3: 'Conciliación con la tasa BCV', tS1: 'Ajuste de los recordatorios', tS2: 'Nuevo plan de membresía', tDoc: 'Proyecto · Gimnasio Ejemplo'
    };
    var QUIEN = {
      ninguna: { linea: '', k: { nota: '', waHex: WA_HEX } },
      gerencia: { linea: 'hex', ej: EJ_GERENCIA, k: { nota: 'Le corresponde la Línea Hexagonal. La Triangular sigue a la vista, por si le sirve.', waHex: 'Hola F&V, en mi organización decide una gerencia o junta directiva. Vi la Línea Hexagonal en la web y quiero saber más.' } },
      negocio: { linea: 'tri', ej: EJ_NEGOCIO, k: { nota: 'Le corresponde la Línea Triangular. La Hexagonal sigue a la vista, por si su negocio crece.', waHex: WA_HEX } },
      nose: { linea: '', k: { nota: 'Responda 3 preguntas y le decimos qué línea le corresponde.', waHex: WA_HEX } }
    };
    var num = KIT.num;
    KIT.ejemplos({
      // plan de acción (Hexagonal): el mismo ejemplo de /hexagonal
      ini: 'EE', org: 'Empresa Ejemplo',
      p1: 'Un solo reporte de ventas', r1: 'Administración', m1: 'Cada lunes', // textos cortos: la maqueta es pequeña (22 dic 2026)
      p2: 'Llamar a clientes inactivos', r2: 'Gerencia comercial', m2: 'Cada mes',
      p3: 'Cambiar el día del cobro', r3: 'Finanzas', m3: 'Sin espera',
      // teléfono (Triangular): un cobro y un viaje, como en /triangular
      appCob: 'Cobranza', negCob: 'Gimnasio Ejemplo', cobTotal: num(1240),
      cobI1: 'MP', cobN1: 'María P.', cobM1: 'Mensualidad · ' + num(30),
      cobI2: 'JR', cobN2: 'José R.', cobM2: 'Vence hoy · ' + num(30),
      cobI3: 'AL', cobN3: 'Ana L.', cobM3: 'Mensualidad · ' + num(30),
      appLog: 'Delta Logística', negLog: 'Transporte Ejemplo', logRuta: 'Valencia → Maracay', logCamion: 'Camión NPR · Chofer: Luis M.',
      logFlete: num(180), logGastos: '−' + num(62), logGana: num(118),
      // «Del caos al tablero» y «Cómo trabajamos» sin elegir
      cIni: 'EE', cOrg: 'Empresa Ejemplo', cB1: 'Ventas', cNota: 'Las mismas cifras para todos, con la tasa del día.',
      cCuad: 'Cuentas por cobrar a mano', cHoja: 'Ventas_final_v3.xlsx', cChatDe: 'Socio', cChat: '¿Cuál de los dos números es el bueno?', cRepDe: 'Administración',
      tOrg: 'Empresa Ejemplo', tTema: 'Reportes que llegan tarde', tI1: 'Tablero de ventas', tI2: 'Recordatorios de cobro por WhatsApp',
      tI3: 'Conciliación con la tasa BCV', tS1: 'Ajuste del tablero', tS2: 'Nuevo reporte mensual', tDoc: 'Proyecto · Empresa Ejemplo'
    });

    var figLin = { hex: document.getElementById('fig-hex'), tri: document.getElementById('fig-tri') };
    var maq = { hex: secLin.querySelector('[data-ini-maq="hex"]'), tri: secLin.querySelector('[data-ini-maq="tri"]') };
    var esc = function (k) { return maq[k] && KIT.escena ? KIT.escena(maq[k]) : null; };
    var vueloListo = !!KIT.reducir, elegida = '';
    /* Maquetas (22 dic 2026): escenas sueltas (el grupo las dejaba vacías en el celular). Esperan en su estado final, arrancan una vez al
       verse a la mitad (el plan, tras el vuelo); en escritorio el teléfono espera al plan. Al elegir una línea, su maqueta se repite. */
    var LIN = ['hex', 'tri'], anchoEsc = window.matchMedia('(min-width: 1024px)');
    var pend = { hex: true, tri: true }, ve = { hex: false, tri: false }, corre = { hex: false, tri: false };
    function pasosDe(k) { return parseInt(maq[k].getAttribute('data-pasos'), 10) || 1; }
    function quieta(k) { var e = esc(k); corre[k] = false; if (e && e.apagar) { e.apagar(); e.ir(pasosDe(k)); } }
    function puede(k) {
      if (!pend[k] || !ve[k]) return false;
      if (k === 'hex') return vueloListo && !corre.tri;
      return !anchoEsc.matches || elegida === 'tri' || (!pend.hex && !corre.hex);
    }
    function probar() {
      LIN.forEach(function (k) {
        var e = esc(k);
        if (!e || !e.encender || !puede(k)) return;
        pend[k] = false; corre[k] = true;
        e.reiniciar(); e.encender();
      });
    }
    function jugar(k) {
      var o = k === 'hex' ? 'tri' : 'hex';
      if (KIT.reducir || !esc(k) || !esc(k).encender) return;
      pend[o] = false; quieta(o);
      pend[k] = true; quieta(k);
      probar();
    }
    if (!KIT.reducir) LIN.forEach(function (k) {
      if (!maq[k] || !esc(k) || !esc(k).apagar) return;
      quieta(k);
      maq[k].addEventListener('kit:paso', function (ev) {
        if (corre[k] && ev.detail && ev.detail.paso >= pasosDe(k)) { corre[k] = false; probar(); }
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          var e = es[es.length - 1];
          ve[k] = e.isIntersecting && e.intersectionRatio >= 0.5;
          if (!ve[k] && corre[k]) { quieta(k); pend[k] = true; } // salió a medias: vuelve al final y se repite al volver
          probar();
        }, { threshold: [0, 0.5] }).observe(maq[k]);
      } else { ve[k] = true; }
    });
    if (figLin.hex) figLin.hex.addEventListener('ini:vuelo-fin', function () { vueloListo = true; probar(); });

    KIT.selector({ opciones: QUIEN, inicial: 'ninguna', evento: 'inicio_quien' });
    // «No estoy seguro» lleva al diagnóstico en CADA clic (KIT.alCambiar solo avisa si la opción cambia). 22 dic 2026
    var btnNose = secLin.querySelector('[data-kit-sel="nose"]');
    if (btnNose) btnNose.addEventListener('click', function () {
      var diag = document.getElementById('diagnostico');
      if (!diag) return;
      var reducir = KIT.reducido ? KIT.reducido() : KIT.reducir;
      diag.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'start' });
      var foco = document.getElementById('quiz-pregunta') || diag;
      if (foco === diag && !diag.hasAttribute('tabindex')) diag.setAttribute('tabindex', '-1');
      setTimeout(function () { try { foco.focus({ preventScroll: true }); } catch (e) {} }, reducir ? 0 : 450);
    });
    // el diagnóstico marca la opción con desdeQuiz = true: la página se personaliza sin mover al visitante
    var desdeQuiz = false;
    marcarQuien = function (id) { desdeQuiz = true; try { KIT.poner(id); } finally { desdeQuiz = false; } };
    KIT.alCambiar(function (id) {
      var o = QUIEN[id]; if (!o) return;
      elegida = o.linea;
      secLin.setAttribute('data-elegida', o.linea);
      var reducir = KIT.reducido ? KIT.reducido() : KIT.reducir;
      if (!o.linea) return; // «No estoy seguro» (o sin elegir): el clic en el botón lleva al diagnóstico (abajo)
      jugar(o.linea);
      if (desdeQuiz) return;
      // si la tarjeta de la línea elegida no está a la vista (en el celular la Triangular queda debajo de la Hexagonal), se lleva a ella
      var art = figLin[o.linea], r = art && art.getBoundingClientRect();
      if (r && (r.top > window.innerHeight * 0.7 || r.bottom < 120)) {
        art.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'start' });
        try { art.focus({ preventScroll: true }); } catch (e) {}
      }
    });
  }

  /* ----- diagnóstico de 3 preguntas */
  var caja = document.querySelector('[data-quiz]');
  if (caja) {
    var ui = caja.querySelector('[data-quiz-ui]');
    var sinJs = caja.querySelector('[data-quiz-sinjs]');
    var PREGUNTAS = [
      { q: '¿Cuántas personas trabajan con usted?', o: [
        { t: 'Solo yo o hasta 5', linea: 'tri' }, { t: 'De 6 a 20', linea: 'tri' },
        { t: 'Más de 20 o varias sedes', linea: 'hex' }, { t: 'Tenemos junta directiva', linea: 'hex' }] },
      { q: '¿Qué le quita más tiempo o plata?', o: [
        { t: 'No sé cuánto gano de verdad' }, { t: 'Cobrar y conciliar pagos' },
        { t: 'Reportes que llegan tarde' }, { t: 'Atender clientes por WhatsApp' }] },
      { q: '¿Qué quiere ver primero?', o: [
        { t: 'Mis números claros' }, { t: 'Ahorrar horas de trabajo' }, { t: 'Vender más' }] },
    ];
    // 21 dic 2026: catálogo nuevo. Hexagonal empieza por la Consultoría. Triangular: Páginas web si lo que más le cuesta es atender
    // clientes por WhatsApp o quiere vender más; si no, Delta (apps de cobranza, contabilidad, logística y distribución).
    var RECOMIENDA = { hex: { linea: 'Hexagonal', empezar: 'Consultoría', clase: 'linea-hex' }, tri: { linea: 'Triangular', empezar: 'Delta', clase: 'linea-tri' } };
    function empezarPor(k) {
      if (k === 'tri' && (resp[1].t === 'Atender clientes por WhatsApp' || resp[2].t === 'Vender más')) return 'Páginas web';
      return RECOMIENDA[k].empezar;
    }
    var paso = 0, resp = [], empezo = false;

    function el(tag, clase, texto) { var n = document.createElement(tag); if (clase) n.className = clase; if (texto) n.textContent = texto; return n; }
    // una sola barra de progreso, que avanza con transform (22 dic 2026); qCuerpo: no confundir con el cuerpo del aviso de Luci
    var progTxt = el('p', 'ini-prog-txt');
    var barra = el('div', 'ini-prog'); barra.setAttribute('role', 'progressbar');
    barra.setAttribute('aria-label', 'Progreso del diagnóstico'); barra.setAttribute('aria-valuemin', '0'); barra.setAttribute('aria-valuemax', String(PREGUNTAS.length));
    var relleno = el('i'); barra.appendChild(relleno);
    var qCuerpo = el('div', 'ini-quiz-qCuerpo');
    ui.appendChild(progTxt); ui.appendChild(barra); ui.appendChild(qCuerpo);
    function avance(n) {
      barra.setAttribute('aria-valuenow', String(n));
      relleno.style.transform = 'scaleX(' + (n / PREGUNTAS.length) + ')';
    }
    function limpiar() { while (qCuerpo.firstChild) qCuerpo.removeChild(qCuerpo.firstChild); }

    function pintarPregunta() {
      var p = PREGUNTAS[paso];
      limpiar();
      progTxt.textContent = 'Pregunta ' + (paso + 1) + ' de ' + PREGUNTAS.length;
      avance(paso);
      var titulo = el('h3', 'ini-pregunta', p.q); titulo.tabIndex = -1; titulo.id = 'quiz-pregunta';
      var lista = el('div', 'ini-opciones'); lista.setAttribute('role', 'group'); lista.setAttribute('aria-labelledby', 'quiz-pregunta');
      p.o.forEach(function (op) {
        var b = el('button', 'ini-opcion', op.t); b.type = 'button';
        b.addEventListener('click', function () { responder(op); });
        lista.appendChild(b);
      });
      qCuerpo.appendChild(titulo); qCuerpo.appendChild(lista);
      if (paso > 0 || empezo) titulo.focus({ preventScroll: true });
    }

    function responder(op) {
      if (!empezo) { empezo = true; evento('inicio_quiz_inicio'); }
      resp[paso] = op;
      paso++;
      if (paso < PREGUNTAS.length) pintarPregunta(); else resultado();
    }

    function resultado() {
      var k = resp[0].linea, r = RECOMIENDA[k];
      var msg = 'Hola F&V, hice el diagnóstico en la web. Línea: ' + r.linea + '. Equipo: ' + resp[0].t + '. Lo que más me cuesta: ' + resp[1].t + '. Quiero: ' + resp[2].t + '.';
      limpiar();
      progTxt.textContent = 'Listo: 3 de 3';
      avance(PREGUNTAS.length);
      // 22 dic 2026 (encargo de Ricardo): el resultado marca el selector de #lineas (y los ejemplos de la página)
      var y0 = caja.getBoundingClientRect().top; // lo de arriba (#lineas) puede cambiar de alto: el visitante no debe moverse
      if (marcarQuien) marcarQuien(k === 'hex' ? 'gerencia' : 'negocio');
      var caja2 = el('div', 'ini-resultado ' + r.clase);
      var cab = el('div', 'ini-resultado-cab');
      var forma = el('span', 'ini-forma nav-forma ' + (k === 'hex' ? 'nav-hex' : 'nav-tri')); forma.setAttribute('aria-hidden', 'true');
      var h = el('h3', null, 'Su línea: ' + r.linea); h.tabIndex = -1; h.id = 'quiz-resultado';
      cab.appendChild(forma); cab.appendChild(h);
      var p = el('p', null, 'Le recomendamos empezar por: ' + empezarPor(k));
      var p2 = el('p', 'ini-resultado-nota', marcarQuien ? 'Marcamos su línea en «Elija el camino que le corresponde» y los ejemplos de la página ahora son de un caso como el suyo.' : '');
      var botones = el('div', 'ini-resultado-botones');
      var a = el('a', 'ini-wa btn-linea estado-interactivo', 'Hablar por WhatsApp');
      a.href = WA + encodeURIComponent(msg); a.target = '_blank'; a.rel = 'noopener';
      a.setAttribute('data-evento', 'inicio_quiz_whatsapp'); a.setAttribute('data-cta', 'inicio_quiz'); a.setAttribute('data-linea', k);
      a.addEventListener('click', function () { evento('inicio_quiz_whatsapp', { linea: k }); });
      var ver = el('a', 'kit-link ini-resultado-ver', 'Ver la Línea ' + r.linea);
      ver.href = k === 'hex' ? '/hexagonal' : '/triangular';
      ver.setAttribute('data-evento', 'inicio_quiz_ver_linea'); ver.setAttribute('data-cta', 'inicio_quiz'); ver.setAttribute('data-linea', k);
      var rep = el('button', 'ini-repetir', 'Repetir'); rep.type = 'button';
      rep.addEventListener('click', function () { paso = 0; resp = []; pintarPregunta(); });
      botones.appendChild(a); botones.appendChild(ver); botones.appendChild(rep);
      caja2.appendChild(cab); caja2.appendChild(p); if (p2.textContent) caja2.appendChild(p2); caja2.appendChild(botones);
      qCuerpo.appendChild(caja2);
      var dy = caja.getBoundingClientRect().top - y0;
      if (Math.abs(dy) > 1) window.scrollBy({ top: dy, behavior: 'instant' });
      h.focus({ preventScroll: true });
      evento('inicio_quiz_completo_' + k);
    }

    if (sinJs) sinJs.hidden = true;
    ui.hidden = false;
    pintarPregunta();
  }

  /* ----- la parte final sigue la elección de «¿Quién decide en su organización?» (22 dic 2026)
     #delta-app[data-elegida="hex"] (gerencia o junta) se reduce: sin la ventana de las apps (CSS; el texto nombra las cuatro).
     #cierre[data-elegida]: el botón principal es «Agendar diagnóstico gratis» (hex) o «Escribir por WhatsApp» (tri); sin elegir, los dos (CSS).
     El WhatsApp del cierre lleva un mensaje según la elección (sin datos personales; la opción no se guarda). Siempre «usted». */
  if (KIT && KIT.alCambiar) {
    var LINEA = { gerencia: 'hex', negocio: 'tri' };
    var WA_CIERRE = {
      gerencia: 'Hola F&V, vengo de la página de inicio. En mi organización decide una gerencia o junta directiva y quiero conversar.',
      negocio: 'Hola F&V, vengo de la página de inicio. Tengo un negocio y quiero conversar.'
    };
    var WA_CIERRE_BASE = 'Hola F&V, vengo de la página de inicio y quiero conversar.';
    var secsFin = [document.getElementById('delta-app'), document.getElementById('cierre')];
    var waCierre = document.querySelector('#cierre [data-cierre-wa]');
    KIT.alCambiar(function (id) {
      var l = LINEA[id] || '';
      secsFin.forEach(function (s) { if (s) s.setAttribute('data-elegida', l); });
      if (waCierre) waCierre.href = KIT.wa(WA_CIERRE[id] || WA_CIERRE_BASE);
    });
  }

  /* ----- Luci con personalidad: un aviso según la sección que se está viendo
     El globo «¿Dudas?» del primer pantallazo sigue siendo el de assets/luci.js (5 s después de cargar, se va a los 15 s).
     Aquí solo se añaden los avisos por sección. Reglas: cada mensaje sale una sola vez por visita (sin guardar nada),
     ~2 s después de llegar a la sección, dura ~6 s, máximo 3 en total, no roba el foco, se cierra con la X y, si se cierra, no vuelve.
     Oculto lleva aria-hidden y su enlace se quita al terminar el fundido (22 dic 2026). */
  var AVISOS = {
    lineas: { texto: '¿No sabe cuál es la suya? Le ayudo en 3 preguntas.', href: '#diagnostico', evento: 'luci_lineas' },
    diagnostico: { texto: 'Son 3 preguntas. Menos de un minuto.', evento: 'luci_diagnostico' },
    brecha: { texto: 'Pruebe con lo que cobró esta semana.', evento: 'luci_brecha' },
    faq: { texto: '¿Otra pregunta? Escríbame por WhatsApp.', href: WA + encodeURIComponent('Hola F&V, tengo una pregunta que no está en la web.'), externo: true, evento: 'luci_faq' }
    // El cierre no lleva mensaje.
  };
  var MAX_AVISOS = 3, ESPERA = 2000, DURACION = 6000;
  var widgetLuci = document.getElementById('luci-widget');
  if (widgetLuci && 'IntersectionObserver' in window) {
    var aviso = document.createElement('div');
    aviso.className = 'ini-aviso'; aviso.setAttribute('data-aviso-luci', ''); aviso.setAttribute('aria-hidden', 'true');
    var cuerpo = document.createElement('div'); cuerpo.className = 'ini-aviso-cuerpo';
    var vivo = document.createElement('span'); vivo.className = 'ini-aviso-texto'; vivo.setAttribute('aria-live', 'polite'); vivo.setAttribute('aria-atomic', 'true');
    cuerpo.appendChild(vivo);
    var equis = document.createElement('button'); equis.type = 'button'; equis.className = 'ini-aviso-x'; equis.setAttribute('aria-label', 'Cerrar aviso de Luci'); equis.textContent = '×'; equis.tabIndex = -1;
    aviso.appendChild(cuerpo); aviso.appendChild(equis);
    document.body.appendChild(aviso);

    var vistos = {}, enPantalla = {}, esperas = {}, mostrados = 0, apagado = false, pieVisible = false, tOculta = null, abierto = false;

    var tVacia = null;
    function vaciar() {
      if (abierto) return;
      if (parseFloat(getComputedStyle(aviso).opacity) > 0) { tVacia = setTimeout(vaciar, 150); return; } // el fundido aún no acaba
      vivo.textContent = '';
      var el = cuerpo.querySelector('.ini-aviso-link');
      if (el) { cuerpo.insertBefore(vivo, el); cuerpo.removeChild(el); }
    }
    function ocultar() {
      clearTimeout(tOculta); abierto = false;
      aviso.classList.remove('is-visible'); aviso.setAttribute('aria-hidden', 'true'); equis.tabIndex = -1;
      // el texto se borra cuando el fundido (0,3 s) terminó de verdad: si se borrara ya, se vería una caja vacía con la X
      clearTimeout(tVacia); tVacia = setTimeout(vaciar, 350);
      var a = cuerpo.querySelector('a, [data-evento]'); if (a) a.tabIndex = -1;
    }
    function puede() {
      var pastilla = document.getElementById('luci-pill');
      var panel = document.getElementById('luci-panel');
      return !apagado && !abierto && !pieVisible && mostrados < MAX_AVISOS
        && !(pastilla && pastilla.classList.contains('is-visible'))
        && !(panel && panel.classList.contains('is-open'))
        && !widgetLuci.classList.contains('avoid-footer');
    }
    // el globo (fijo abajo a la izquierda) no sale encima de algo que se usa o se mira en esa sección: figuras, enlaces, botones,
    // campos o preguntas. Si lo taparía, se espera (se reintenta cada segundo mientras se siga en la sección).
    var EVITAR = 'a[href], button, input, select, textarea, summary, svg, [role="slider"], .ini-fig, img';
    function libre(id) {
      var sec = document.getElementById(id); if (!sec) return true;
      var vw = window.innerWidth, vh = window.innerHeight;
      var g = { l: 24, r: 24 + Math.min(300, vw - 48), b: vh - 118, t: vh - 118 - 80 };
      var els = sec.querySelectorAll(EVITAR);
      for (var i = 0; i < els.length; i++) {
        var r = els[i].getBoundingClientRect();
        if (r.width && r.height && r.left < g.r && r.right > g.l && r.top < g.b && r.bottom > g.t) return false;
      }
      return true;
    }
    function mostrar(id) {
      var m = AVISOS[id];
      clearTimeout(tVacia);
      vistos[id] = true; mostrados++; abierto = true;
      aviso.removeAttribute('aria-hidden');
      cuerpo.textContent = ''; vivo.textContent = '';
      var el;
      if (m.href) { el = document.createElement('a'); el.href = m.href; if (m.externo) { el.target = '_blank'; el.rel = 'noopener'; } }
      else { el = document.createElement('span'); }
      el.className = 'ini-aviso-link'; el.setAttribute('data-evento', m.evento); el.setAttribute('data-cta', 'luci_aviso');
      el.appendChild(vivo); cuerpo.appendChild(el);
      el.addEventListener('click', function () { ocultar(); });
      vivo.textContent = m.texto;
      equis.tabIndex = 0;
      aviso.classList.add('is-visible');
      clearTimeout(tOculta); tOculta = setTimeout(ocultar, DURACION);
      evento('inicio_luci_aviso', { seccion: id });
    }
    equis.addEventListener('click', function () { apagado = true; ocultar(); });

    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var id = e.target.id;
        enPantalla[id] = e.isIntersecting;
        clearTimeout(esperas[id]);
        if (e.isIntersecting && !vistos[id]) {
          esperas[id] = setTimeout(function intentar() {
            if (!enPantalla[id] || vistos[id] || apagado || mostrados >= MAX_AVISOS) return;
            if (puede() && libre(id)) mostrar(id); else esperas[id] = setTimeout(intentar, 1000); // otro globo ocupa la pantalla: se reintenta mientras siga en la sección
          }, ESPERA);
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 }); // la sección cruza la franja central de la pantalla = el visitante la está viendo
    Object.keys(AVISOS).forEach(function (id) { var s = document.getElementById(id); if (s) io2.observe(s); });

    var pie = document.querySelector('footer');
    if (pie) new IntersectionObserver(function (es) { pieVisible = es[0].isIntersecting; if (pieVisible) ocultar(); }).observe(pie);
    window.addEventListener('pagehide', function () { clearTimeout(tOculta); });
  }

})();
