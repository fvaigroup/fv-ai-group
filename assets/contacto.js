/* /contacto — la página donde el visitante actúa (encargo de Ricardo, 21 dic 2026). Usa el kit (window.KIT, assets/kit.js).
   Antes este código vivía en línea en contacto.html; se trajo aquí sin cambiar lo que hace (formulario, Cal.com con su esqueleto y
   respaldo de 8 s, botón de subir, barra de progreso, barra de carga entre páginas, estela del cursor y pulso de éxito).
   Arriba, funciones puras que se prueban en node (tests/contacto.test.js):
     CT.mensaje(datos)     el texto del mensaje (una sola función para la vista previa, WhatsApp y el correo)
     CT.waUrl(datos) / CT.correoUrl(datos)
     CT.convertirInteres(valor)  ?interes= (valores viejos incluidos) → opción vigente del formulario
     CT.horario(fecha)     { abierto } con la hora de Venezuela (America/Caracas), lunes a viernes de 9:00 a 17:00
   Abajo, la página: selector «¿Quién decide…?» (KIT.selector), puertas, calendario diferido, vista previa en vivo, copiar.
   Privacidad: a la analítica nunca va el nombre ni el mensaje del visitante (solo el interés elegido de la lista). */
(function () {
  'use strict';

  // ---------- funciones puras ----------
  var WA = 'https://wa.me/584244125386?text=';
  var CORREO = 'contacto@fvaigroup.com';
  var EMPRESAS = ['Consultoría', 'Revisión trimestral', 'Capacitación'];
  var NEGOCIOS = ['Delta Logística', 'Cobranza', 'Páginas web', 'Cursos'];
  var NO_SE = 'Aún no estoy seguro';
  var INTERESES = EMPRESAS.concat(NEGOCIOS, [NO_SE]);

  function norm(t) { return String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[⬡▲()]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function limpio(t) { return String(t == null ? '' : t).replace(/\r\n?/g, '\n').trim(); }

  // «Hola F&V, soy Ana, de Panadería & Café. Me interesa: Cobranza.» + el mensaje en otro párrafo. Sin nombre: «[su nombre]» / «[tu nombre]».
  function mensaje(d) {
    d = d || {};
    var nombre = limpio(d.nombre), negocio = limpio(d.negocio), texto = limpio(d.mensaje);
    var interes = limpio(d.interes) || NO_SE;
    var hueco = d.trato === 'tu' ? '[tu nombre]' : '[su nombre]';
    return 'Hola F&V, soy ' + (nombre || hueco) + (negocio ? ', de ' + negocio : '') + '. Me interesa: ' + interes + '.' + (texto ? '\n\n' + texto : '');
  }
  function waUrl(d) { return WA + encodeURIComponent(mensaje(d)); }
  function correoUrl(d) {
    var interes = limpio((d || {}).interes) || NO_SE;
    return 'mailto:' + CORREO + '?subject=' + encodeURIComponent('Consulta desde fvaigroup.com: ' + interes) + '&body=' + encodeURIComponent(mensaje(d));
  }

  // Valores de ?interes=: los vigentes (con o sin tildes, mayúsculas o la forma ⬡/▲) y los viejos convertidos.
  var ALIAS = [
    [/^(formacion|formaciones|programa ejecutivo|capacitacion|masterclass)/, 'Capacitación'],
    [/(^| )(software|club|clubes|condominio|condominios|gym|gimnasio|gimnasios)( |$)/, 'Cobranza'],
    [/^(plan arranque|presencia|pagina web|paginas web|web)( |$)/, 'Páginas web'],
    [/^(curso|cursos)( |$)/, 'Cursos'],
    [/^(delta logistica|logistica|delta flota|flet app)$/, 'Delta Logística'],
    [/^cobranza$/, 'Cobranza'],
    [/^consultoria$/, 'Consultoría'],
    [/^revision trimestral$/, 'Revisión trimestral']
  ];
  function convertirInteres(v) {
    var n = norm(v);
    if (!n) return NO_SE;
    for (var i = 0; i < INTERESES.length; i++) if (norm(INTERESES[i]) === n) return INTERESES[i];
    for (var j = 0; j < ALIAS.length; j++) if (ALIAS[j][0].test(n)) return ALIAS[j][1];
    return NO_SE;
  }
  function grupoDe(interes) { return EMPRESAS.indexOf(interes) > -1 ? 'empresas' : NEGOCIOS.indexOf(interes) > -1 ? 'negocios' : ''; }

  // Hora de Venezuela (America/Caracas, UTC−4 todo el año). Abierto de lunes a viernes, de 9:00 a 16:59.
  var DIAS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function horaCaracas(fecha) {
    try {
      var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Caracas', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(fecha);
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      if (o.weekday in DIAS) return { dia: DIAS[o.weekday], minutos: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) {}
    var c = new Date(fecha.getTime() - 4 * 3600000);   // respaldo: Caracas no cambia de hora
    return { dia: c.getUTCDay(), minutos: c.getUTCHours() * 60 + c.getUTCMinutes() };
  }
  function horario(fecha) {
    var h = horaCaracas(fecha || new Date());
    return { abierto: h.dia >= 1 && h.dia <= 5 && h.minutos >= 9 * 60 && h.minutos < 17 * 60, dia: h.dia, minutos: h.minutos };
  }

  var CT = { mensaje: mensaje, waUrl: waUrl, correoUrl: correoUrl, convertirInteres: convertirInteres, grupoDe: grupoDe, horario: horario, EMPRESAS: EMPRESAS, NEGOCIOS: NEGOCIOS, NO_SE: NO_SE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = CT; return; }
  window.CT = CT;

  // ---------- la página ----------
  var KIT = window.KIT;
  var reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raiz = document.querySelector('[data-kit]');
  var trato = 'usted';
  function $(s, ctx) { return (ctx || document).querySelector(s); }
  function $$(s, ctx) { return [].slice.call((ctx || document).querySelectorAll(s)); }
  function evento(n, d) { if (typeof window.gtag === 'function') { try { window.gtag('event', n, d || {}); } catch (e) {} } }

  // Textos que cambian con el trato (el selector de la portada decide: «Yo, es mi negocio» → tú; el resto → usted)
  var T = {
    usted: {
      h: 'Elija cómo empezar. Respondemos el mismo día.',
      lead: 'De lunes a viernes, de 9:00 a 17:00. Fuera de ese horario le atiende Luci y le escribimos el siguiente día hábil.',
      abierto: 'Estamos en horario de respuesta', cerrado: 'Fuera de horario: le escribimos el siguiente día hábil',
      formT: 'Déjenos sus datos y le armamos el mensaje.',
      formI: 'Lo que escriba aparece en el teléfono tal como nos llegará.',
      lInteres: '¿Qué le interesa?', phNombre: 'Su nombre', phNegocio: 'Nombre de su empresa o negocio', phMensaje: 'Cuéntenos su caso en una o dos líneas',
      nada: 'Nada se envía hasta que usted toque Enviar en WhatsApp.',
      errNombre: 'Escriba su nombre.', errConsent: 'Marque la casilla para poder continuar.',
      revise: 'Revise el campo marcado en rojo antes de continuar.', abriendo: 'Abriendo WhatsApp con su mensaje… ', toque: '¿No se abrió? Toque aquí',
      copiado: 'Copiado', copiadoSr: 'Copiado al portapapeles: '
    },
    tu: {
      h: 'Elige cómo empezar. Respondemos el mismo día.',
      lead: 'De lunes a viernes, de 9:00 a 17:00. Fuera de ese horario te atiende Luci y te escribimos el siguiente día hábil.',
      abierto: 'Estamos en horario de respuesta', cerrado: 'Fuera de horario: te escribimos el siguiente día hábil',
      formT: 'Déjanos tus datos y te armamos el mensaje.',
      formI: 'Lo que escribas aparece en el teléfono tal como nos llegará.',
      lInteres: '¿Qué te interesa?', phNombre: 'Tu nombre', phNegocio: 'Nombre de tu negocio', phMensaje: 'Cuéntanos tu caso en una o dos líneas',
      nada: 'Nada se envía hasta que toques Enviar en WhatsApp.',
      errNombre: 'Escribe tu nombre.', errConsent: 'Marca la casilla para poder continuar.',
      revise: 'Revisa el campo marcado en rojo antes de continuar.', abriendo: 'Abriendo WhatsApp con tu mensaje… ', toque: '¿No se abrió? Toca aquí',
      copiado: 'Copiado', copiadoSr: 'Copiado al portapapeles: '
    }
  };
  function t(k) { return T[trato][k]; }

  // ---------- horario en vivo (hora de Venezuela, no la del visitante) ----------
  var elHor = $('[data-ct-horario]');
  function pintarHorario() {
    if (!elHor) return;
    var h = horario(new Date());
    elHor.classList.toggle('is-abierto', h.abierto);
    elHor.classList.toggle('is-cerrado', !h.abierto);
    var tx = $('[data-ct-horario-estado]', elHor);
    if (tx) tx.textContent = h.abierto ? t('abierto') : t('cerrado');
  }
  pintarHorario();
  setInterval(function () { if (!document.hidden) pintarHorario(); }, 60000);

  // ---------- formulario (validación, consentimiento, errores, correo y respaldo: igual que antes) ----------
  var contactForm = document.getElementById('contact-form');
  var formStatus = document.getElementById('form-status');
  var mailAlt = document.getElementById('mailto-alt');
  var vista = $('[data-ct-vista]');

  function triggerSuccessPulse(button) {
    if (!button || reducir) return;
    if (getComputedStyle(button).position === 'static') button.style.position = 'relative';
    ['#00FFFF', '#FF8C00'].forEach(function (color, i) {
      var ring = document.createElement('span');
      ring.className = 'success-pulse-ring';
      ring.style.border = '2px solid ' + color;
      ring.style.animation = 'successPulseRing .9s ease-out ' + (i * 0.15) + 's forwards';
      button.appendChild(ring);
      ring.addEventListener('animationend', function () { ring.remove(); });
    });
  }
  function datosForm() {
    var f = contactForm;
    return { nombre: f.nombre.value, negocio: f.negocio.value, interes: f.interes.value, mensaje: f.mensaje.value, trato: trato };
  }
  function anunciarForm(txt) { var a = $('[data-ct-anuncio]'); if (!a) return; a.textContent = ''; setTimeout(function () { a.textContent = txt; }, 30); }
  function clearFieldError(field) {
    field.classList.remove('input-error'); field.removeAttribute('aria-invalid');
    var errEl = document.getElementById('err-' + field.name);
    if (errEl) errEl.classList.add('hidden');
  }
  // Vista previa: el texto del visitante siempre como texto (textContent), nunca como HTML
  var tEscribe = 0;
  function pintarVista(escribiendo) {
    if (!vista) return;
    var msj = $('[data-ct-vista-msj]', vista);
    if (msj) msj.textContent = mensaje(datosForm());
    var esc = $('[data-ct-vista-escribe]', vista);
    if (esc && escribiendo && !reducir) {
      esc.hidden = false;
      clearTimeout(tEscribe);
      tEscribe = setTimeout(function () { esc.hidden = true; }, 900);
    }
  }
  function actualizarMailto() { if (mailAlt) mailAlt.href = correoUrl(datosForm()); }

  if (contactForm) {
    contactForm.nombre.addEventListener('input', function () { clearFieldError(contactForm.nombre); });
    contactForm.consent.addEventListener('change', function () { clearFieldError(contactForm.consent); });
    ['input', 'change'].forEach(function (ev) { contactForm.addEventListener(ev, function (e) { actualizarMailto(); pintarVista(ev === 'input' && e.target.tagName !== 'SELECT'); }); });

    if (mailAlt) mailAlt.addEventListener('click', function (e) {
      if (!contactForm.consent.checked) {
        e.preventDefault();
        var ec = document.getElementById('err-consent');
        ec.textContent = t('errConsent');
        ec.classList.remove('hidden');
        contactForm.consent.focus();
      }
    });

    // Preselección desde ?interes= (también los valores viejos: formaciones → Capacitación; Club, Condominio y Gym → Cobranza;
    // Plan Arranque → Páginas web; lo demás → Aún no estoy seguro)
    var pedido = '';
    try { pedido = new URLSearchParams(location.search).get('interes') || ''; } catch (e) {}
    if (pedido) contactForm.interes.value = convertirInteres(pedido);

    // El botón llega deshabilitado en el HTML: así nadie envía el formulario «a pelo» (GET con el nombre y el mensaje en la URL)
    // antes de que este archivo cargue. Con el botón deshabilitado, Enter en un campo tampoco envía.
    var btnListo = contactForm.querySelector('button[type="submit"]'); if (btnListo) btnListo.disabled = false;
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      formStatus.classList.add('hidden');
      formStatus.classList.remove('is-success', 'is-error');
      formStatus.textContent = '';
      var d = datosForm();
      var errEl = document.getElementById('err-nombre');

      if (!limpio(d.nombre)) {
        f.nombre.classList.add('input-error'); f.nombre.setAttribute('aria-invalid', 'true');
        errEl.textContent = t('errNombre');
        errEl.classList.remove('hidden');
        f.nombre.focus();
        formStatus.textContent = t('revise');
        anunciarForm(t('revise'));
        formStatus.classList.remove('hidden');
        formStatus.classList.add('is-error');
        return;
      }
      clearFieldError(f.nombre);
      if (!f.consent.checked) {
        var ec = document.getElementById('err-consent');
        ec.textContent = t('errConsent');
        ec.classList.remove('hidden');
        f.consent.setAttribute('aria-invalid', 'true');
        f.consent.focus();
        formStatus.textContent = 'Falta aceptar la Política de Privacidad y los Términos.';
        anunciarForm(formStatus.textContent);
        formStatus.classList.remove('hidden');
        formStatus.classList.add('is-error');
        return;
      }

      var url = waUrl(d);
      formStatus.append(t('abriendo'));
      var fallback = document.createElement('a');
      fallback.href = url;
      fallback.target = '_blank';
      fallback.rel = 'noopener';
      fallback.dataset.cta = 'formulario_respaldo';
      fallback.dataset.product = d.interes;          // así la medición no saca el «producto» del texto del visitante
      fallback.textContent = t('toque');
      formStatus.appendChild(fallback);
      anunciarForm(formStatus.textContent);
      formStatus.classList.remove('hidden');
      formStatus.classList.add('is-success');
      var btnEnviar = f.querySelector('button[type="submit"]');
      triggerSuccessPulse(btnEnviar);

      if (typeof window.gtag === 'function') {
        window.gtag('event', 'whatsapp_click', { cta_location: 'formulario', product: d.interes, page: 'contacto' });
        window.gtag('event', 'generate_lead', { method: 'whatsapp_form', interest: d.interes });
      }
      // Sin 'noopener' en las features: con él window.open devuelve siempre null y se navegaría también en esta pestaña.
      if (window.FV_ESTADOS && btnEnviar) { window.FV_ESTADOS.setCargando(btnEnviar, true, 'Abriendo WhatsApp…'); setTimeout(function () { window.FV_ESTADOS.setCargando(btnEnviar, false); }, 1000); }
      var w = window.open(url, '_blank');
      if (w) { try { w.opener = null; } catch (err) {} }
      if (!w) window.location.href = url;
    });
    actualizarMailto();
    pintarVista(false);
  }

  // El teclado del teléfono no tapa el campo activo: al enfocarlo (y si el teclado achica la ventana) se lleva al centro
  if (contactForm && window.visualViewport) {
    var activo = null;
    contactForm.addEventListener('focusin', function (e) { activo = e.target; });
    contactForm.addEventListener('focusout', function () { activo = null; });
    window.visualViewport.addEventListener('resize', function () {
      if (!activo || !/^(INPUT|TEXTAREA|SELECT)$/.test(activo.tagName)) return;
      var r = activo.getBoundingClientRect(), vv = window.visualViewport;
      if (r.bottom > vv.height - 16 || r.top < 80) activo.scrollIntoView({ block: 'center', behavior: reducir ? 'auto' : 'smooth' });
    });
  }

  // ---------- copiar teléfono y correo (confirmación visible y anunciada) ----------
  var anuncio = $('[data-ct-anuncio]');
  function copiarTexto(txt) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(txt);
    return new Promise(function (ok, mal) {
      var a = document.createElement('textarea'); a.value = txt; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0';
      document.body.appendChild(a); a.select();
      try { document.execCommand('copy') ? ok() : mal(); } catch (e) { mal(e); }
      a.remove();
    });
  }
  $$('[data-ct-copiar]').forEach(function (b) {
    b.hidden = false;
    var etq = $('[data-ct-copiar-txt]', b), original = etq ? etq.textContent : '', tm = 0;
    b.addEventListener('click', function () {
      var txt = b.getAttribute('data-ct-copiar');
      copiarTexto(txt).then(function () {
        if (etq) etq.textContent = t('copiado') + ' ✓';
        b.classList.add('is-copiado');
        if (anuncio) { anuncio.textContent = ''; setTimeout(function () { anuncio.textContent = t('copiadoSr') + txt; }, 30); }
        clearTimeout(tm);
        tm = setTimeout(function () { if (etq) etq.textContent = original; b.classList.remove('is-copiado'); }, 2200);
        evento('contacto_copiar', { dato: b.getAttribute('data-ct-dato') || '' });
      }, function () { if (anuncio) anuncio.textContent = 'No se pudo copiar. ' + txt; });
    });
  });

  // ---------- Cal.com: se carga cuando la puerta se acerca a la pantalla (o de inmediato con #agenda) ----------
  // El esqueleto con forma de calendario queda hasta que cargue; si no carga en 8 s (contados desde que empieza a cargar),
  // botón para agendar por WhatsApp. La caja tiene su alto reservado: nada se mueve cuando llega el iframe.
  var calIniciar = function () {};
  (function () {
    var fr = document.getElementById('cal-frame'), sk = document.getElementById('cal-skeleton'); if (!fr || !sk) return;
    var caja = fr.parentNode, hecho = false, iniciado = false, t8 = 0;
    function quitarSkeleton() { sk.style.opacity = '0'; sk.style.pointerEvents = 'none'; setTimeout(function () { sk.remove(); }, 320); }
    fr.addEventListener('load', function () { if (hecho || !iniciado) return; hecho = true; clearTimeout(t8); caja.removeAttribute('aria-busy'); quitarSkeleton(); });
    calIniciar = function () {
      if (iniciado) return; iniciado = true;
      caja.setAttribute('aria-busy', 'true');
      fr.src = fr.getAttribute('data-src');
      t8 = setTimeout(function () {
        if (hecho) return;
        hecho = true; // un load tardío (incluida la página de error del navegador) ya no quita el respaldo
        caja.removeAttribute('aria-busy');
        sk.setAttribute('aria-hidden', 'false'); sk.setAttribute('role', 'alert'); sk.id = 'cal-respaldo'; sk.className = 'ct-cal-respaldo';
        sk.textContent = '';
        var p = document.createElement('p'); p.textContent = 'No pudimos cargar el calendario.';
        var a = document.createElement('a');
        a.href = WA + encodeURIComponent('Hola F&V, quiero agendar el diagnóstico gratis de 30 minutos');
        a.target = '_blank'; a.rel = 'noopener'; a.className = 'kit-btn';
        a.setAttribute('data-cta', 'agenda_respaldo'); a.setAttribute('data-evento', 'agenda_respaldo_whatsapp'); a.setAttribute('data-product', 'diagnostico');
        a.textContent = 'Agendar por WhatsApp';
        sk.appendChild(p); sk.appendChild(a);
      }, 8000);
    };
    var conAncla = location.hash === '#agenda';
    if (conAncla) { calIniciar(); return; }
    function cuandoCerca() {
      if (!('IntersectionObserver' in window)) { calIniciar(); return; }
      var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); calIniciar(); } }, { rootMargin: '300px 0px' });
      o.observe(caja);
    }
    // no compite con la carga de la página: espera a que termine
    if (document.readyState === 'complete') cuandoCerca(); else window.addEventListener('load', cuandoCerca, { once: true });
  })();
  window.addEventListener('hashchange', function () { if (location.hash === '#agenda') { calIniciar(); if (KIT && KIT.sel && KIT.sel() === 'ninguna') KIT.poner('gerencia'); } });

  // ---------- selector «¿Quién decide en su organización?»: personaliza la página ----------
  var puertas = $('[data-ct-puertas]'), pEmp = $('#agenda'), pNeg = $('#negocios');
  var selInteres = contactForm ? contactForm.interes : null;
  var ogEmp = selInteres ? $('optgroup[data-grupo="empresas"]', selInteres) : null, ogNeg = selInteres ? $('optgroup[data-grupo="negocios"]', selInteres) : null;
  var etiquetas = {
    interes: $('label[for="interes"]'), nombre: $('#nombre'), negocio: $('#negocio'), mensaje: $('#mensaje'),
    formT: $('[data-ct-form-t]'), formI: $('[data-ct-form-i]'), nada: $('[data-ct-nada]'), h: $('[data-ct-titular]'), lead: $('[data-ct-lead]')
  };
  var GRAD = { hex: ['#00FFFF', '#FFFFFF', '#FF8C00'], tri: ['#4ade80', '#FFFFFF', '#a855f7'] };
  function ponerTrato(tr, linea) {
    trato = tr;
    if (raiz) { raiz.classList.toggle('linea-tri', linea === 'tri'); raiz.classList.toggle('linea-hex', linea !== 'tri'); }
    var g = document.getElementById('kit-estela-grad');
    if (g) [].forEach.call(g.querySelectorAll('stop'), function (s, i) { s.setAttribute('stop-color', GRAD[linea === 'tri' ? 'tri' : 'hex'][i] || '#FFFFFF'); });
    if (etiquetas.h) etiquetas.h.textContent = t('h');
    if (etiquetas.lead) etiquetas.lead.textContent = t('lead');
    if (etiquetas.interes) etiquetas.interes.textContent = t('lInteres');
    if (etiquetas.nombre) etiquetas.nombre.placeholder = t('phNombre');
    if (etiquetas.negocio) etiquetas.negocio.placeholder = t('phNegocio');
    if (etiquetas.mensaje) etiquetas.mensaje.placeholder = t('phMensaje');
    if (etiquetas.formT) etiquetas.formT.textContent = t('formT');
    if (etiquetas.formI) etiquetas.formI.textContent = t('formI');
    if (etiquetas.nada) etiquetas.nada.textContent = t('nada');
    pintarHorario();
    pintarVista(false);
    actualizarMailto();
  }
  function ordenar(primero) {
    if (!puertas || !pEmp || !pNeg) return;
    // se mueve la puerta de negocios (nunca la del calendario: mover un iframe lo recarga)
    if (primero === 'negocios' && pNeg.nextElementSibling !== pEmp) puertas.insertBefore(pNeg, pEmp);
    if (primero !== 'negocios' && pEmp.nextElementSibling !== pNeg) puertas.insertBefore(pNeg, pEmp.nextElementSibling);
    pEmp.classList.toggle('is-elegida', primero === 'empresas');
    pNeg.classList.toggle('is-elegida', primero === 'negocios');
    puertas.setAttribute('data-primera', primero || '');
    if (selInteres && ogEmp && ogNeg) {
      if (primero === 'negocios' && ogNeg.nextElementSibling !== ogEmp) selInteres.insertBefore(ogNeg, ogEmp);
      if (primero !== 'negocios' && ogEmp.nextElementSibling !== ogNeg) selInteres.insertBefore(ogEmp, ogNeg);
    }
  }
  function enlazar(a, href) {
    var wa = /^https:\/\/wa\.me\//.test(href);
    a.href = href;
    if (wa) { a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); a.removeAttribute('rel'); }
  }

  if (KIT && KIT.raiz) {
    var W = {
      general: KIT.wa('Hola F&V, tengo una consulta.'),
      gerencia: KIT.wa('Hola F&V, quiero agendar el diagnóstico gratis de 30 minutos para mi organización.'),
      negocio: KIT.wa('Hola F&V, tengo un negocio y quiero saber qué me sirve.')
    };
    // Mensajes de la conversación de ejemplo (maqueta «Ejemplo ilustrativo»; nombres y casos ficticios)
    var CHAT = {
      ninguna: ['Hola, ¿cómo empiezo con ustedes?', '¡Hola! Cuéntenos de su organización y le decimos el mejor camino.', 'Somos una empresa con dos sedes.', 'Entonces le conviene el diagnóstico gratis de 30 minutos. Elija la hora en el calendario.'],
      gerencia: ['Hola, dirijo un colegio con dos sedes y queremos ordenar los reportes.', '¡Hola! El primer paso es el diagnóstico gratis de 30 minutos, por videollamada.', 'Perfecto. ¿Cómo agendo?', 'Elija el día y la hora en el calendario. Después le enviamos la propuesta por escrito.'],
      negocio: ['Hola, tengo una panadería y cobro todo por WhatsApp.', '¡Hola! Te podemos ayudar a cobrar sin perseguir a nadie.', '¿Cuánto cuesta?', 'Te mando la demo de Cobranza y el plan con su precio publicado.'],
      nose: ['Hola, no sé qué me corresponde.', '¡Hola! Le hacemos dos preguntas y le recomendamos el camino.', 'Somos 12 personas y una sola sede.', 'Entonces le conviene empezar por WhatsApp y ver la demo.']
    };
    function ej(id) { var c = CHAT[id]; return { c1: c[0], c2: c[1], c3: c[2], c4: c[3] }; }
    var PASOS_EMP = { pasosT: 'Qué pasa después.', p1t: 'Agenda', p1d: 'Elija el día y la hora en el calendario.', p2t: 'Conversamos 30 minutos', p2d: 'Por videollamada, para entender su organización y decirle si podemos ayudarle.', p3t: 'Recibe la propuesta por escrito', p3d: 'Con alcance, tiempos y costo.' };
    var PASOS_NEG = { pasosT: 'Qué pasa después.', p1t: 'Escribes', p1d: 'Por WhatsApp, con tus palabras.', p2t: 'Te decimos qué te sirve', p2d: 'La app, la página web o el curso que encaja con tu negocio.', p3t: 'Ves la demo o eliges tu plan', p3d: 'Con precio publicado.' };
    function mezcla(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
    var OPC = {
      ninguna: { trato: 'usted', linea: 'hex', primera: '', k: mezcla(PASOS_EMP, { b1: 'Agendar diagnóstico gratis', ir1: '#agenda', b2: 'Escribir por WhatsApp', ir2: W.general, cierreT: 'Su primer paso toma 30 minutos.', cierreB: 'Agendar diagnóstico gratis', irC: '#agenda' }), ej: ej('ninguna') },
      gerencia: { trato: 'usted', linea: 'hex', primera: 'empresas', k: mezcla(PASOS_EMP, { b1: 'Agendar diagnóstico gratis', ir1: '#agenda', b2: 'Prefiero escribir por WhatsApp', ir2: W.gerencia, cierreT: 'Su primer paso toma 30 minutos.', cierreB: 'Agendar diagnóstico gratis', irC: '#agenda' }), ej: ej('gerencia') },
      negocio: { trato: 'tu', linea: 'tri', primera: 'negocios', k: mezcla(PASOS_NEG, { b1: 'Escribir por WhatsApp', ir1: W.negocio, b2: 'Prefiero agendar una llamada', ir2: '#agenda', cierreT: 'Tu primer paso es un mensaje.', cierreB: 'Ir a WhatsApp', irC: W.negocio }), ej: ej('negocio') },
      nose: { trato: 'usted', linea: 'hex', primera: '', k: mezcla(PASOS_EMP, { b1: 'Agendar diagnóstico gratis', ir1: '#agenda', b2: 'Escribir por WhatsApp', ir2: W.general, cierreT: 'Su primer paso toma 30 minutos.', cierreB: 'Agendar diagnóstico gratis', irC: '#agenda' }), ej: ej('nose') }
    };
    KIT.alCambiar(function (id) {
      var o = OPC[id]; if (!o) return;
      ponerTrato(o.trato, o.linea);
      ordenar(o.primera);
      $$('[data-ct-ir]').forEach(function (a) { var u = o.k[a.getAttribute('data-ct-ir')]; if (u) enlazar(a, u); a.setAttribute('data-sector', id); });
      // la acción principal y su medición: calendario (diagnostico_gratis) o WhatsApp (whatsapp_contacto)
      $$('[data-ct-ir]').forEach(function (a) {
        var esWa = /wa\.me/.test(a.href), esAgenda = /#agenda$/.test(a.getAttribute('href'));
        a.setAttribute('data-evento', esWa ? 'whatsapp_contacto' : esAgenda ? 'diagnostico_gratis' : 'contacto_ir_puerta');
        a.setAttribute('data-product', esWa ? (id === 'negocio' ? 'consulta_negocio' : id === 'gerencia' ? 'diagnostico' : 'consulta_general') : esAgenda ? 'diagnostico' : 'negocios');
      });
      var chat = $('[data-ct-chat]');
      if (chat && KIT.escena) KIT.escena(chat).reiniciar();
      if (id === 'nose') reco(true);
    });
    var inicial = 'ninguna';
    if (location.hash === '#agenda') inicial = 'gerencia';   // quien llega a /contacto#agenda cae en el calendario, puerta de empresas activa
    else if (pedido) { var gr = grupoDe(convertirInteres(pedido)); if (gr === 'negocios') inicial = 'negocio'; else if (gr === 'empresas') inicial = 'gerencia'; }
    KIT.selector({ opciones: OPC, inicial: inicial, evento: 'contacto_quien' });
  }
  // Con #agenda se baja al calendario sin animación (el desplazamiento suave del navegador a veces se corta en el celular).
  // Se repite al terminar la carga, salvo que el visitante ya se haya movido por su cuenta.
  if (location.hash === '#agenda') {
    var movido = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (e) { addEventListener(e, function () { movido = true; }, { once: true, passive: true }); });
    var irAgenda = function () {
      var a = document.getElementById('agenda'); if (!a || movido) return;
      var mt = parseFloat(getComputedStyle(a).scrollMarginTop) || 0;
      if (Math.abs(a.getBoundingClientRect().top - mt) > 24) a.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    irAgenda();
    if (document.readyState === 'complete') setTimeout(irAgenda, 0); else addEventListener('load', function () { setTimeout(irAgenda, 0); }, { once: true });
  }

  // ---------- «No estoy seguro»: dos preguntas; un «sí» → Hexagonal, dos «no» → Triangular ----------
  var ultimaReco = '';
  function reco(sinEvento) {
    var caja = $('[data-ct-reco]'); if (!caja) return;
    var r1 = $('input[name="ct-p1"]:checked'), r2 = $('input[name="ct-p2"]:checked');
    var si = (r1 && r1.value === 'si') || (r2 && r2.value === 'si');
    var no = r1 && r2 && r1.value === 'no' && r2.value === 'no';
    var hex = $('[data-ct-reco-hex]', caja), tri = $('[data-ct-reco-tri]', caja), espera = $('[data-ct-reco-espera]', caja);
    if (hex) hex.hidden = !si;
    if (tri) tri.hidden = !(no && !si);
    if (espera) espera.hidden = si || no;
    var linea = si ? 'hexagonal' : no ? 'triangular' : '';
    if (linea && linea !== ultimaReco && sinEvento !== true) evento('contacto_recomendacion', { linea: linea });
    if (sinEvento !== true) ultimaReco = linea;
  }
  $$('input[name="ct-p1"], input[name="ct-p2"]').forEach(function (i) { i.addEventListener('change', function () { reco(); }); });

  // ---------- botón de subir y barra de progreso (antes en línea) ----------
  var scrollTopBtn = document.getElementById('scroll-top');
  if (scrollTopBtn) {
    window.addEventListener('scroll', function () {
      var show = window.scrollY > 500;
      scrollTopBtn.classList.toggle('opacity-0', !show);
      scrollTopBtn.classList.toggle('pointer-events-none', !show);
      scrollTopBtn.classList.toggle('translate-y-3', !show);
    }, { passive: true });
    scrollTopBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
  (function () {
    var bar = document.getElementById('scroll-progress');
    if (!bar) return;
    function updateProgress() {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0) + '%';
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  })();

  // ---------- estela de la luciérnaga que sigue al cursor (antes en línea; solo mouse, sin reduced-motion) ----------
  (function () {
    var cyanDot = document.getElementById('trail-cyan'), orangeDot = document.getElementById('trail-orange');
    if (!cyanDot || !orangeDot || reducir) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    var mouseX = -100, mouseY = -100, cyanX = -100, cyanY = -100, orangeX = -100, orangeY = -100, active = false, corriendo = false;
    function lerp(a, b, n) { return a + (b - a) * n; }
    function animateTrail() {
      cyanX = lerp(cyanX, mouseX, 0.35); cyanY = lerp(cyanY, mouseY, 0.35);
      orangeX = lerp(orangeX, mouseX, 0.15); orangeY = lerp(orangeY, mouseY, 0.15);
      cyanDot.style.transform = 'translate(' + (cyanX - 3.5) + 'px, ' + (cyanY - 3.5) + 'px)';
      orangeDot.style.transform = 'translate(' + (orangeX - 2.5) + 'px, ' + (orangeY - 2.5) + 'px)';
      // se detiene cuando alcanzó al cursor (no corre en vano)
      if (Math.abs(orangeX - mouseX) + Math.abs(orangeY - mouseY) > 0.5) requestAnimationFrame(animateTrail); else corriendo = false;
    }
    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX; mouseY = e.clientY;
      if (!active) { active = true; cyanDot.style.opacity = '0.9'; orangeDot.style.opacity = '0.6'; }
      if (!corriendo) { corriendo = true; requestAnimationFrame(animateTrail); }
    }, { passive: true });
  })();

  // ---------- barra de carga entre páginas (antes en línea) ----------
  (function () {
    var bar = document.getElementById('page-load-bar');
    if (!bar) return;
    function isInternalLink(a) {
      if (!a.href || a.target === '_blank') return false;
      try {
        var url = new URL(a.href, window.location.href);
        return url.origin === window.location.origin && a.href.indexOf('mailto:') !== 0 && a.href.indexOf('tel:') !== 0 && !a.hash;
      } catch (e) { return false; }
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a || !isInternalLink(a)) return;
      bar.style.opacity = '1';
      requestAnimationFrame(function () { bar.style.width = '75%'; });
      setTimeout(function () { bar.style.width = '92%'; }, 300);
    });
    window.addEventListener('pageshow', function () {
      bar.style.transition = 'none';
      bar.style.width = '0%';
      bar.style.opacity = '1';
      requestAnimationFrame(function () { bar.style.transition = ''; });
    });
  })();
})();
