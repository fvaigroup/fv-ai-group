/* Luci: asistente virtual de F&V (compartida por todas las páginas).
   No es un modelo de IA: busca palabras clave en la pregunta y responde con textos preparados por el equipo.
   Solo habla de lo que está publicado: Consultoría, Capacitación, las cuatro apps de Delta, páginas web y cursos.
   Cada respuesta termina con un botón: una página visible o WhatsApp. En las páginas ▲ (/triangular…) trata de «tú»; en el resto, de «usted»:
   txt('versión de usted', 'versión de tú').
   Para cambiar un precio, un plazo o una respuesta, edita la lista RESPUESTAS (tests/buscador-luci.test.js avisa si un precio no coincide con el de
   su página, si vuelve una palabra que no se usa o si un botón lleva a una página oculta). Las fechas de cursos salen de assets/eventos.js. */
(function () {
  'use strict';
  var toggle = document.getElementById('luci-toggle'), panel = document.getElementById('luci-panel');
  if (!toggle || !panel) return;
  var closeBtn = document.getElementById('luci-close'), messages = document.getElementById('luci-messages'),
      quick = document.getElementById('luci-quick'), form = document.getElementById('luci-form'), input = document.getElementById('luci-input');
  var WA = 'https://wa.me/584244125386?text=';
  var TEXTO_BOTON = '¿Dudas? Pregúntale a Luci (responde al instante)'; // etiqueta completa del botón (lectores de pantalla)
  var TEXTO_GLOBO = '¿Dudas?'; // lo único que se ve en el globo
  var RUTA = location.pathname.replace(/\/$/, '') || '/';
  var TRI = /^\/triangular(\/|$)/.test(RUTA); // páginas ▲: de «tú»
  function txt(usted, tu) { return TRI ? tu : usted; }
  var HORARIO = 'Respondemos el mismo día de lunes a viernes de 9:00 a 17:00. Fuera de ese horario ' + txt('le atiende', 'te atiende') + ' Luci, nuestra asistente virtual, y ' + txt('le escribimos', 'te escribimos') + ' el siguiente día hábil.';

  function wa(m) { return WA + encodeURIComponent(m); }
  function ev(k, d) { try { var v = window.FV_EVENTOS && window.FV_EVENTOS.datos[k]; return v !== undefined ? v : d; } catch (e) { return d; } }
  function sinFechas() { return (window.FV_EVENTOS && window.FV_EVENTOS.sinFechas) || 'Próximas fechas: escríbenos por WhatsApp'; }
  function estado(k) { try { return window.FV_EVENTOS ? window.FV_EVENTOS.estado[k] : true; } catch (e) { return true; } }
  function pedir(texto, mensaje) { return { l: texto, h: wa('Hola F&V, ' + mensaje), wa: true }; }
  var HEX = { l: 'Ver Hexagonal', h: '/hexagonal' }, TRIA = { l: 'Ver Triangular', h: '/triangular' };
  var LINEA = TRI ? TRIA : HEX;
  var CONSULTORIA = { l: 'Ver la consultoría', h: '/hexagonal/consultoria' };
  var CAPACITACION = { l: 'Ver la capacitación', h: '/hexagonal/capacitacion' };
  var DELTA = { l: 'Ver Delta', h: '/triangular/delta' };
  var WEBS = { l: 'Ver las páginas web', h: '/triangular/paginas-web' };
  var DIAG = { l: 'Agendar diagnóstico gratis de 30 minutos', h: '/contacto#agenda' };
  var ESCRIBIR = { l: 'Escribir por WhatsApp', h: wa('Hola F&V, tengo una consulta'), wa: true };

  // k = palabras clave (sin tildes, en minúsculas; coincide con el inicio de una palabra, así "curso" también encuentra "cursos")
  // g = respuesta general: pierde contra la de un producto o servicio concreto (puntaje × 0,5, o × f si lo trae)
  var RESPUESTAS = [
    { g: 1, k: ['hola', 'buenas', 'buenos dias', 'buenas tardes', 'buenas noches', 'saludos'], a: txt('Hola, ¿en qué le ayudo? Puedo contarle de la consultoría, la capacitación, las apps de Delta, las páginas web y los cursos.', 'Hola, ¿en qué te ayudo? Puedo contarte de las apps de Delta, las páginas web, los cursos, los precios y los plazos.'), c: LINEA },
    { k: ['eres una ia', 'eres ia', 'eres un bot', 'eres humano', 'eres real', 'eres una persona', 'quien eres', 'que eres', 'robot', 'persona real', 'luci'], a: 'Soy Luci, una asistente virtual: respondo al instante y a cualquier hora con respuestas que preparó el equipo de F&V. No soy una persona. Para algo más específico ' + txt('escríbanos por WhatsApp y le respondemos', 'escríbenos por WhatsApp y te respondemos') + ' el mismo día de lunes a viernes.', c: ESCRIBIR },
    { k: ['horario', 'responden', 'respuesta', 'atienden', 'atencion', 'abren', 'fin de semana', 'domingo'], a: HORARIO, c: ESCRIBIR },
    // ▲ Delta: las cuatro apps
    { k: ['delta', 'delta app', 'software', 'aplicacion', 'aplicaciones', 'app', 'apps', 'sistema para mi negocio'], a: 'Delta es nuestra familia de apps para negocios: Delta Logística (viajes y camiones), Cobranza (cuotas y mensualidades), Cont App (contabilidad) y Dist App (distribuidoras). Las dos últimas dicen «Próximamente». ' + txt('Puede empezar con la que necesita', 'Puedes empezar con la que necesitas') + ' hoy y sumar otra después. Se abren desde el navegador, sin descargar nada.', c: DELTA },
    { k: ['cuando esta lista', 'cuando esta listo', 'cuando estara', 'cuando sale', 'cuando salen', 'cuando lanzan', 'cuando esta disponible', 'esta disponible', 'esta lista delta', 'ya esta lista', 'ya funciona', 'lanzamiento', 'fecha de lanzamiento', 'fecha de salida'], a: 'No tengo una fecha para ' + txt('darle', 'darte') + ' por aquí. ' + txt('Escríbanos por WhatsApp, díganos', 'Escríbenos por WhatsApp, dinos') + ' qué app ' + txt('le interesa', 'te interesa') + ' y una persona del equipo ' + txt('le cuenta', 'te cuenta') + ' cómo va.', c: pedir('Preguntar por WhatsApp', 'quiero saber cuándo está lista la app de Delta que me interesa') },
    { k: ['logistica', 'delta logistica', 'camion', 'camiones', 'flota', 'transporte', 'transportista', 'viaje', 'viajes', 'chofer', 'choferes', 'fletes', 'flete', 'gasoil', 'despacho'], a: 'Delta Logística es la app para dueños de camiones: viajes, gastos, choferes y cuánto deja cada viaje. Básico $30 al mes (5 camiones), Intermedio $90 (15 camiones) y Avanzado $210 (35 camiones); cada camión extra cuesta $14, $6 o $2 al mes según el plan. Choferes ilimitados en todos. El pago anual es 12 meses por el precio de 10.', c: { l: 'Ver Delta Logística', h: '/triangular/delta/logistica' } },
    { k: ['cobranza', 'app de cobranza', 'cobranza recurrente', 'mensualidades', 'cobrar mensualidades', 'cobrar cuotas', 'cobrar', 'me deben', 'morosidad', 'cuentas por cobrar', 'pasarela', 'pasarelas', 'pasarela de pago', 'colegio', 'academia', 'alquileres', 'suscripciones', 'club', 'clubes', 'cuotas de socios', 'cuotas del club', 'condominio', 'condominios', 'alicuota', 'edificio', 'gym', 'gimnasio', 'gimnasios', 'membresia', 'membresias'], a: 'Cobranza es nuestra app para cobrar lo que se repite: cuotas, mensualidades, membresías, alquileres o suscripciones. Recuerda por WhatsApp, recibe los pagos y dice quién debe, en dólares o bolívares con la tasa BCV. Se adapta a gimnasios, condominios, clubes, colegios y academias. El precio depende del tamaño del negocio: ' + txt('se lo decimos', 'te lo decimos') + ' en la demo.', c: { l: 'Ver Cobranza', h: '/triangular/cobranza' } },
    { k: ['cont app', 'contabilidad', 'contador', 'contadores', 'libros contables', 'facturas', 'cuadre', 'cuanto gano', 'caja clara'], a: 'Cont App es la app de contabilidad de Delta: la foto de las facturas entra por WhatsApp, se registran ventas y cobros, y el contador recibe los libros listos. Dice «Próximamente» y todavía no tiene fecha: ' + txt('le avisamos', 'te avisamos') + ' por WhatsApp cuando esté lista.', c: { l: 'Ver Cont App', h: '/triangular/cont-app' } },
    { k: ['dist app', 'distribuidora', 'distribuidoras', 'distribucion', 'inventario', 'stock', 'almacen', 'almacenes', 'vendedores', 'consignacion'], a: 'Dist App es la app de Delta para distribuidoras: pedidos con el precio del día, varios almacenes, consignación y cobranza por WhatsApp. Dice «Próximamente» y todavía no tiene fecha: ' + txt('le avisamos', 'te avisamos') + ' por WhatsApp cuando esté lista.', c: { l: 'Ver Dist App', h: '/triangular/dist-app' } },
    { k: ['demo', 'probar', 'prueba gratis', 'ver la app', 'mostrar la app'], a: 'La demo es gratis y se pide por WhatsApp. ' + txt('Díganos qué app le interesa y cómo es su negocio, y le escribimos', 'Dinos qué app te interesa y cómo es tu negocio, y te escribimos') + ' para acordarla.', c: pedir('Pedir la demo', 'quiero una demo de Delta') },
    // ▲ páginas web
    { k: ['pagina web', 'paginas web', 'sitio web', 'una web', 'presencia', 'google maps', 'maps', 'verificacion', 'tienda online', 'tienda', 'dominio', 'hosting', 'alojamiento', 'pagina propia', 'mi pagina'], a: txt('Hacemos su página web', 'Tu página web') + ', de dos formas. Plan mensual: Básico $10, Intermedio $30 y Avanzado $70 al mes; el primer pago (mes más instalación) es de $20, $60 o $140, o se paga el año: 12 meses por el precio de 10, sin instalación. Página Propia: un solo pago de $100, $300 o $700, en dos partes (50 % al empezar y 50 % al entregar), y ' + txt('la página, el código y el dominio quedan a su nombre', 'tu página, tu código y tu dominio quedan a tu nombre') + ' para siempre. En los dos casos el dominio se registra a nombre ' + txt('de su negocio', 'de tu negocio') + '. Entrega en 5, 10 o 20 días hábiles según el plan, y sin permanencia mínima.', c: WEBS },
    { k: ['catalogo', 'menu digital', 'bodegon', 'qr'], a: 'El catálogo de productos con precios y el menú digital con código QR vienen en las páginas web desde el plan Intermedio ($30 al mes, o Página Propia Intermedia de $300, un solo pago): precios en dólares y bolívares a la tasa BCV del día, y pedido por WhatsApp desde el catálogo.', c: WEBS },
    // ▲ cursos
    { k: ['finanzas con ia', 'curso', 'cursos', 'clases', 'aprender ia', 'profesor', 'cohorte', 'sabados', 'reservar', 'reservo', 'cupo', 'cupos', 'certificado', 'proxima cohorte', 'fechas', 'calendario', 'cuando empieza', 'taller', 'talleres'], a: function () {
        var s = 'Finanzas con IA son 3 sábados presenciales en Valencia, máximo 6 personas. ';
        var cohortes = window.FV_EVENTOS && window.FV_EVENTOS.proximas ? window.FV_EVENTOS.proximas().filter(function (e) { return e.tipo === 'curso'; }) : [];
        s += cohortes.length ? 'Próximas cohortes: ' + cohortes.map(function (e) { return e.texto; }).join('; ') + '. ' : sinFechas() + '. ';
        return s + 'Cuesta ' + ev('curso.precio', '$299,99') + ' en 3 cuotas (' + ev('curso.cuotas', '$100,00, $100,00 y $99,99') + ', una por sábado). Para equipos de empresas hay capacitación en su sede.'; },
      c: { l: 'Ver el curso', h: '/triangular/cursos/finanzas-con-ia' } },
    // descuentos, condiciones y plazos
    { k: ['descuento', 'descuentos', 'adelantado', 'por adelantado', '12 meses', 'pago anual', 'anual', 'promocion', 'oferta'], a: 'En Delta Logística y en las páginas web el pago anual es 12 meses por el precio de 10. Y quien llega recomendado por un cliente de F&V tiene 10 % de descuento en su primer pago.', c: TRIA },
    // ---- cómo se le paga a F&V ----
    //
    { k: ['pago', 'pagar', 'pagos', 'forma de pago', 'formas de pago', 'usdt', 'zinli', 'binance', 'efectivo', 'pago movil', 'transferencia', 'zelle', 'adelanto', 'cuotas', 'contado', 'anticipo'], a: txt('En dólares, a la tasa BCV del día. Le damos las formas de pago por WhatsApp.', 'En dólares, a la tasa BCV del día. Te damos las formas de pago por WhatsApp.'), c: ESCRIBIR },
    //
    // ---- fin de cómo se le paga ----
    { k: ['permanencia', 'cancelar', 'cancelo', 'cancelacion', 'pausa', 'pausan', 'contrato'], a: 'Delta Logística y los planes mensuales de páginas web no tienen permanencia: ' + txt('cancela cuando quiera', 'cancelas cuando quieras') + '. ' + txt('Si cancela', 'Si cancelas') + ' la página web, el dominio sigue siendo ' + txt('suyo', 'tuyo') + '.', c: LINEA },
    { k: ['garantia', 'devolucion', 'reembolso', 'no me gusta', 'no me sirve', 'devuelven', 'devolver'], a: 'En las páginas web la garantía es de 30 días: cualquier error del primer mes se corrige sin costo. En el curso Finanzas con IA, ' + txt('si cancela', 'si cancelas') + ' hasta 5 días antes del primer sábado, ' + txt('le devolvemos', 'te devolvemos') + ' el 100 % de lo pagado.', c: ESCRIBIR },
    { k: ['cuanto tarda', 'tarda', 'tardan', 'plazo', 'plazos', 'entrega', 'demora', 'cuando lo tengo', 'dias'], a: 'Las páginas web tardan 5, 10 o 20 días hábiles según el plan, contados desde que ' + txt('nos envía sus textos', 'nos envías tus textos') + ' y fotos. En una empresa el primer paso es el diagnóstico gratis de 30 minutos; el plazo del resto se da por escrito en la propuesta.', c: txt(DIAG, WEBS) },
    // ⬡ empresas
    { k: ['diagnostico', 'agendar', 'agenda', 'cita', 'llamada', 'reunion', 'videollamada', 'cuanto cuesta el diagnostico', 'que es el diagnostico'], a: 'El diagnóstico es gratis y dura 30 minutos: conversamos sobre ' + txt('su empresa y le decimos si podemos ayudarle', 'tu negocio y te decimos si podemos ayudarte') + ' y cómo. ' + txt('Elija el horario que le convenga', 'Elige el horario que te convenga') + ' en el calendario de Contacto.', c: DIAG },
    { k: ['consultoria', 'cuanto cuesta la consultoria', 'evaluacion', 'inteligencia de negocios', '6 lados', 'seis lados', 'asesor', 'asesores', 'asesoria', 'finanzas de mi empresa', 'finanzas de la empresa', 'kpi', 'kpis', 'indicadores', 'margenes', 'rentabilidad'], a: 'La Consultoría es para empresas e instituciones: el análisis de los 6 lados de la empresa, con plan de acción y sesión de trabajo con la gerencia. El precio depende del alcance: se da después del diagnóstico gratis de 30 minutos, por escrito y sin compromiso.', c: CONSULTORIA },
    { k: ['tablero', 'tableros', 'dashboard', 'conciliacion', 'agente de ia', 'reportes automaticos', 'automatizacion', 'automatizaciones', 'automatizar', 'chatbot', 'bot de whatsapp', 'asistente ia', 'asistente de whatsapp', 'crm', 'erp', 'odoo', 'dynamics', 'n8n', 'implementacion', 'sistema completo', 'desarrollo a medida', 'a la medida', 'empresa grande', 'empresas'], a: 'Para empresas e instituciones armamos tableros, automatizaciones y sistemas a la medida, siempre después del diagnóstico gratis de 30 minutos. Hacemos el ciclo completo: diagnóstico, arquitectura, implementación y soporte continuo, sin subcontratistas.', c: CONSULTORIA },
    { k: ['revision trimestral', 'trimestral', 'revision', 'seguimiento', 'soporte', 'soporte tecnico', 'acompanamiento', 'despues del', 'mantenimiento'], a: 'Después de la consultoría está la Revisión trimestral: cada tres meses revisamos los avances del plan y ajustamos el rumbo. Las páginas web por plan mensual incluyen cambios al mes.', c: pedir('Preguntar por WhatsApp', 'vi la Revisión trimestral en la web y quiero saber más.') },
    { k: ['capacitacion', 'capacitar', 'habilitacion', 'equipo', 'formacion', 'formacion para su equipo', 'formacion del equipo', 'formacion ejecutiva', 'programa ejecutivo', 'entre semana', 'masterclass', 'masterclasses', 'workshop', '1 a 1', 'uno a uno', 'clases privadas', 'curso privado', 'curso en la empresa', 'finanzas con ia en su sede', 'en sus oficinas', 'en su sede', 'dueno de empresa', 'ejecutivo', 'ejecutivos', 'directivo', 'directivos', 'gerente', 'gerentes', 'gerencia', 'presidente'], a: 'La Capacitación para empresas tiene formatos para el dueño, la gerencia y el equipo: Formación para su equipo y Finanzas con IA en su sede, Programa ejecutivo entre semana en nuestra oficina de Valencia, Formación ejecutiva 1 a 1 y Masterclass privada. El precio depende del formato y del grupo: se da por escrito después de conversar.', c: CAPACITACION },
    // qué me conviene
    { k: ['diferencia', 'hexagonal', 'triangular', 'tipo de negocio', 'cual me conviene', 'cual me corresponde', 'cual es para mi', 'que me recomiendan', 'que me recomiendas', 'que recomiendan', 'recomiendan', 'no se cual'], a: 'Hexagonal es para empresas e instituciones: más de 20 personas, varias sedes o junta directiva. Ahí están la Consultoría y la Capacitación. Triangular es para negocios donde decide el dueño: las apps de Delta, las páginas web y los cursos, con el precio publicado en su página.', c: LINEA },
    { g: 1, k: ['servicios', 'servicio', 'que servicios', 'productos', 'producto', 'que productos', 'tienen', 'ofrecen', 'que hacen', 'a que se dedican'], a: 'Para empresas e instituciones: Consultoría de los 6 lados y Capacitación. Para negocios pequeños: las apps de Delta (Logística, Cobranza, Cont App y Dist App), páginas web y el curso Finanzas con IA.', c: LINEA },
    { g: 1, k: ['empezar', 'primer paso', 'arrancar', 'como empiezo', 'dueno', 'duenos'], a: txt('Si tiene una empresa con áreas, sedes o junta directiva, empiece', 'Si tu empresa tiene áreas, sedes o junta directiva, empieza') + ' con el diagnóstico gratis de 30 minutos. Para un negocio pequeño, ' + txt('mire', 'mira') + ' Triangular: apps, páginas web y cursos con el precio publicado.', c: txt(DIAG, TRIA) },
    { g: 1, f: 0.3, k: ['precio', 'precios', 'cuanto cuesta', 'cuesta', 'costo', 'costos', 'tarifa', 'vale', 'cuanto', 'barato'], a: 'Delta Logística va desde $30 al mes y las páginas web desde $10 al mes o desde $100 en un solo pago. El precio de Cobranza depende del tamaño del negocio y se da en la demo. En la Consultoría y la Capacitación para empresas depende del alcance: se da por escrito y sin compromiso, después de conversar.', c: LINEA },
    // F&V
    { k: ['donde', 'ubicacion', 'direccion', 'oficina', 'valencia', 'carabobo', 'venezuela', 'fuera de'], a: 'Estamos en Valencia, Carabobo (Av. La Rosario, Edif. Torre Trébol, Urb. Lomas del Este) y atendemos negocios y empresas de toda Venezuela por WhatsApp y videollamada.', c: { l: 'Ver el mapa', h: '/contacto#mapa' } },
    { k: ['quien hace el trabajo', 'socios', 'fundador', 'fundadores', 'ricardo', 'cristhian', 'equipo de f', 'nosotros', 'subcontratan'], a: 'Los dos socios de F&V, Ricardo Freites y Cristhian Vargas, participan en cada proyecto. Sin subcontratistas.', c: { l: 'Conocer al equipo', h: '/nosotros' } },
    { k: ['privacidad', 'mis datos', 'datos seguros', 'confidencial', 'seguridad'], a: txt('Usted decide qué información comparte', 'Tú decides qué información compartes') + ', y la usamos solo para ' + txt('su caso', 'tu caso') + '. No vendemos, alquilamos ni compartimos información con terceros.', c: { l: 'Ver la política de privacidad', h: '/privacidad' } },
    { k: ['recomendado', 'recomendados', 'recomendacion', 'recomendar a', 'recomiendo a', 'recomiendas a', 'si te recomiendo', 'si los recomiendo', 'refiere', 'referir', 'referido', 'referidos', 'comision', 'comisiones', 'traer un cliente'], a: 'Quien llega recomendado recibe 10 % de descuento en su primer pago. A quien recomienda no le ofrecemos dinero ni porcentaje.', c: pedir('Quiero recomendar a alguien', 'quiero recomendar a alguien') },
    { k: ['caso', 'casos', 'clientes', 'testimonio', 'testimonios', 'resultados', 'referencias'], a: 'Las marcas con las que hemos trabajado están en el inicio. Para hablar de un caso parecido ' + txt('al suyo, escríbanos', 'al tuyo, escríbenos') + ' por WhatsApp.', c: ESCRIBIR },
    { g: 1, k: ['contacto', 'humano', 'persona', 'hablar', 'whatsapp', 'llamar', 'telefono', 'correo', 'email'], a: 'Con gusto. ' + txt('Escríbanos', 'Escríbenos') + ' por WhatsApp (+58 424 412 5386) y ' + txt('le respondemos el mismo día de lunes a viernes, o agende su', 'te respondemos el mismo día de lunes a viernes, o agenda tu') + ' diagnóstico gratis de 30 minutos.', c: ESCRIBIR },
    { k: ['hablar con un asesor', 'hablar con una persona', 'hablar con alguien'], a: 'Con gusto. ' + txt('Escríbanos por WhatsApp y le respondemos', 'Escríbenos por WhatsApp y te respondemos') + ' el mismo día de lunes a viernes.', c: ESCRIBIR },
    { g: 1, k: ['gracias', 'chao', 'adios', 'hasta luego', 'listo'], a: txt('Con gusto. Si le surge otra duda, aquí estoy.', 'Con gusto. Si te surge otra duda, aquí estoy.'), c: LINEA }
  ];

  function normalizar(t) { return ' ' + String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9$ ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function buscar(texto) {
    var n = normalizar(texto), mejor = null, puntaje = 0;
    RESPUESTAS.forEach(function (r) {
      var p = 0;
      r.k.forEach(function (kw) { if (n.indexOf(' ' + kw) !== -1) p = Math.max(p, kw.length + (n.indexOf(' ' + kw + ' ') !== -1 ? 2 : 0)); });
      if (r.g) p = p * (r.f || 0.5); // las respuestas generales pierden contra las de un producto concreto (f = factor propio: «cuánto cuesta Club» es de Club)
      if (p > puntaje) { puntaje = p; mejor = r; }
    });
    return mejor;
  }

  /* ---------- interfaz ---------- */
  var path = RUTA;
  var QUICK_HEX = ['¿Qué es la consultoría?', '¿Dan capacitación?', '¿Cuánto cuesta?', '¿Dan soporte después?'];
  var QUICK_TRI = ['¿Qué es Delta?', '¿Cuánto cuesta una página web?', '¿Cómo pago?', '¿Cuándo es el próximo curso?'];
  var QUICK = {
    '/triangular/delta/logistica': ['¿Cuánto cuesta Logística?', '¿Hay permanencia?', 'Quiero una demo', '¿Cómo pago?'],
    '/triangular/cobranza': ['¿Sirve para mi gimnasio?', '¿Cuánto cuesta Cobranza?', 'Quiero una demo', '¿Cómo pago?'],
    '/triangular/paginas-web': ['¿Cuánto cuesta una página web?', '¿Cuánto tarda?', '¿El dominio es mío?', '¿Qué es Página Propia?'],
    '/triangular/cursos/finanzas-con-ia': ['¿Cuándo empieza?', '¿Cuánto cuesta el curso?', '¿Cómo reservo mi cupo?'],
    '/triangular/cursos': ['¿Cuándo empieza?', '¿Cuánto cuesta el curso?', '¿Cómo reservo mi cupo?'],
    '/contacto': ['¿Cómo agendo el diagnóstico?', '¿En cuánto tiempo responden?', '¿Dónde están?']
  };
  var quickReplies = QUICK[path] || (TRI ? QUICK_TRI : /^\/hexagonal/.test(path) ? QUICK_HEX : ['¿Qué servicios tienen?', '¿Qué es Delta?', '¿Cuál me conviene?', '¿Cómo pago?']);

  var css = document.createElement('style');
  css.textContent = '.luci-cta{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:8px 12px;border-radius:8px;font-family:"Space Grotesk",sans-serif;font-size:12.5px;font-weight:600;background:rgba(var(--acento-1-rgb),.12);border:1px solid rgba(var(--acento-1-rgb),.5);color:var(--acento-1);text-decoration:none;transition:background-color .18s cubic-bezier(.23,1,.32,1),transform .18s cubic-bezier(.23,1,.32,1)}.luci-cta:active{transform:scale(.97)}@media (hover:hover) and (pointer:fine){.luci-cta:hover{background:rgba(var(--acento-1-rgb),.22)}}' +
    '.luci-wrap{max-width:85%}.luci-wrap .luci-bubble-bot{max-width:100%}#luci-pill{position:absolute;left:calc(100% + 12px);top:50%;transform:translateY(-50%);white-space:nowrap;background:#0D0E12;border:1px solid rgba(0,255,255,.35);color:#fff;font:600 12.5px "Space Grotesk",sans-serif;padding:9px 14px;min-height:44px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.5);cursor:pointer;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .3s ease,visibility 0s linear .3s}#luci-pill.is-visible{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .3s ease}' + (window.fvReducir && window.fvReducir() ? '#luci-pill,#luci-pill.is-visible{transition:none}' : '');
  css.textContent += '#luci-toggle{width:68px!important;height:68px!important;background:none!important;box-shadow:none!important;animation:none!important;border-radius:0!important}@media(min-width:768px){#luci-toggle{width:80px!important;height:80px!important}}#luci-toggle img{width:100%!important;height:100%!important;object-fit:contain}#luci-pill{left:0;top:auto;bottom:calc(100% + 4px);transform:none}';
  // El icono es la luciérnaga en PNG (con fondo transparente)
  var imgToggle = toggle.querySelector('img'); if (imgToggle) { imgToggle.src = '/assets/logo-mark-hex.webp'; imgToggle.removeAttribute('loading'); }
  document.head.appendChild(css);

  toggle.setAttribute('aria-label', TEXTO_BOTON); toggle.setAttribute('title', TEXTO_BOTON); toggle.setAttribute('aria-expanded', 'false');
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Luci, asistente virtual de F&V');
  messages.setAttribute('role', 'log'); messages.setAttribute('aria-live', 'polite');
  input.setAttribute('placeholder', txt('Escriba su pregunta...', 'Escribe tu pregunta...')); input.setAttribute('aria-label', txt('Escriba su pregunta para Luci', 'Escribe tu pregunta para Luci'));
  var sub = panel.querySelector('p.text-\\[11px\\]'); if (sub) sub.textContent = 'Asistente virtual · responde al instante';
  // Globo «¿Dudas?» junto al avatar: aparece a los 5 s de cargar la página y se va 15 s después (a los 20 s). Si se abre el chat, se oculta de
  // inmediato. Es decorativo (aria-hidden): el botón del avatar conserva su etiqueta completa. El avatar no se oculta nunca.
  var pill = document.createElement('button'); pill.type = 'button'; pill.id = 'luci-pill'; pill.textContent = TEXTO_GLOBO; pill.setAttribute('tabindex', '-1'); pill.setAttribute('aria-hidden', 'true');
  toggle.parentNode.appendChild(pill);
  pill.addEventListener('click', function () { abrir(); });
  var tMostrar = null, tOcultar = null, globoCerrado = false;
  function ocultarGlobo() { globoCerrado = true; clearTimeout(tMostrar); clearTimeout(tOcultar); pill.classList.remove('is-visible'); }
  // Globo «¿Dudas?» ARRIBA del icono: sale en cuanto carga la página y se va a los 5 s (cambio del 17 nov 2026)
  function yaSalio() { try { if (sessionStorage.getItem('fv-luci-globo')) return true; sessionStorage.setItem('fv-luci-globo', '1'); } catch (e) {} return false; } // M6: una sola vez por visita
  function armarGlobo() { if (globoCerrado || yaSalio()) return; pill.classList.add('is-visible'); tOcultar = setTimeout(ocultarGlobo, 5000); }
  if (document.readyState === 'complete') armarGlobo(); else window.addEventListener('load', armarGlobo); // el reloj arranca al terminar de cargar la página
  window.addEventListener('pagehide', ocultarGlobo); // limpieza de los temporizadores al salir de la página

  function mensaje(texto, de, cta) {
    var box = document.createElement('div');
    if (de === 'user') { box.className = 'luci-bubble-user'; box.textContent = texto; messages.appendChild(box); }
    else {
      box.className = 'luci-wrap';
      var b = document.createElement('div'); b.className = 'luci-bubble-bot'; b.textContent = texto; box.appendChild(b);
      if (cta) {
        var a = document.createElement('a'); a.className = 'luci-cta'; a.href = cta.h; a.textContent = cta.l + ' →';
        if (/^https?:/.test(cta.h)) { a.target = '_blank'; a.rel = 'noopener'; }
        a.setAttribute('data-cta', 'luci');
        if (cta.p) a.setAttribute('data-product', cta.p);
        if (cta.ev) a.setAttribute('data-ev-wa', cta.ev);
        box.appendChild(a);
      }
      messages.appendChild(box);
    }
    messages.scrollTop = messages.scrollHeight;
  }
  function opciones(lista) {
    quick.innerHTML = '';
    lista.forEach(function (t) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'luci-quick-btn'; b.textContent = t;
      b.addEventListener('click', function () { preguntar(t); });
      quick.appendChild(b);
    });
  }
  function escribiendo() {
    var t = document.createElement('div'); t.className = 'luci-typing'; t.setAttribute('role', 'status'); t.setAttribute('aria-label', 'Luci está escribiendo'); t.innerHTML = '<span></span><span></span><span></span>';
    messages.appendChild(t); messages.scrollTop = messages.scrollHeight; return t;
  }
  var respondiendo = false;
  function preguntar(texto) {
    mensaje(texto, 'user'); quick.innerHTML = '';
    if (respondiendo) return; respondiendo = true;
    var enviar = form.querySelector('button[type="submit"]'); if (enviar) enviar.disabled = true; messages.setAttribute('aria-busy', 'true');
    var r = buscar(texto), t = escribiendo();
    setTimeout(function () {
      t.remove(); respondiendo = false; if (enviar) enviar.disabled = false; messages.removeAttribute('aria-busy');
      if (r) mensaje(typeof r.a === 'function' ? r.a() : r.a, 'bot', r.c);
      else mensaje('No tengo una respuesta preparada para eso todavía. ' + txt('Escríbanos por WhatsApp y una persona del equipo le responde', 'Escríbenos por WhatsApp y una persona del equipo te responde') + ' el mismo día de lunes a viernes.', 'bot', ESCRIBIR);
      opciones(quickReplies.slice(0, 3));
      if (window.FV_EVENTOS && window.FV_EVENTOS.refrescar) window.FV_EVENTOS.refrescar();
    }, 400 + Math.round(Math.random() * 300)); // 400 a 700 ms de "escribiendo…" antes de cada respuesta
  }

  var iniciado = false;
  function abrir() {
    panel.classList.add('is-open'); toggle.setAttribute('aria-expanded', 'true'); ocultarGlobo();
    if (!iniciado) {
      iniciado = true;
      mensaje('Hola, soy Luci, la asistente virtual de F&V. Respondo al instante, las 24 horas. ' + txt('¿En qué le ayudo?', '¿En qué te ayudo?'), 'bot');
      opciones(quickReplies);
    }
    setTimeout(function () { input.focus(); }, 80);
  }
  function cerrar() { panel.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
  toggle.addEventListener('click', function () { panel.classList.contains('is-open') ? cerrar() : abrir(); });
  closeBtn.addEventListener('click', cerrar);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ''; preguntar(v); });
  /* ---------- M6: Luci y «subir» no tapan nada ----------
     En el celular y la tableta (< 1024 px) se esconden al bajar y vuelven al subir. En cualquier ancho, si el sitio que ocupan tiene debajo un botón,
     un enlace o un campo, esperan escondidas hasta que quede libre. Con el chat abierto o el foco del teclado puesto, no se esconden. */
  (function () {
    var w = toggle.parentNode, sube = document.getElementById('scroll-top');
    if (!document.elementsFromPoint || !window.requestAnimationFrame) return;
    var yPrev = window.scrollY, baja = false, tFin = 0, chico = window.matchMedia('(max-width: 1023px)');
    var TOCABLE = 'a[href], label, button, input, select, textarea, summary, [role="slider"], [role="button"]';
    function pisa(el, objetivo) {
      var r = objetivo.getBoundingClientRect(), xs = [r.left + 3, (r.left + r.right) / 2, r.right - 3], ys = [r.top + 3, (r.top + r.bottom) / 2, r.bottom - 3];
      var que = window.scrollY < 80 ? TOCABLE + ', main p, main li, main h1, main h2' : TOCABLE; // en la portada tampoco tapa texto
      for (var i = 0; i < 9; i++) {
        var pila = document.elementsFromPoint(xs[i % 3], ys[(i / 3) | 0]);
        for (var j = 0; j < pila.length; j++) if (!el.contains(pila[j]) && !(w.contains(pila[j])) && pila[j].closest(que)) return true;
      }
      return false;
    }
    function revisar() {
      var abierto = panel.classList.contains('is-open') || w.contains(document.activeElement);
      var oculta = chico.matches && baja;
      w.classList.toggle('is-lejos', !abierto && (oculta || pisa(w, toggle)));
      if (!w.classList.contains('is-lejos') && pill.classList.contains('is-visible') && pisa(w, pill)) ocultarGlobo();
      if (sube) sube.classList.toggle('is-lejos', document.activeElement !== sube && (oculta || pisa(sube, sube)));
    }
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (Math.abs(y - yPrev) > 6) {
        var antes = baja; baja = y > yPrev && y > 80; yPrev = y;
        if (antes !== baja && chico.matches) revisar();
      }
      clearTimeout(tFin); tFin = setTimeout(revisar, 140); // al terminar de moverse se mira qué hay debajo
    }, { passive: true });
    window.addEventListener('resize', function () { clearTimeout(tFin); tFin = setTimeout(revisar, 140); }, { passive: true });
    w.addEventListener('focusin', revisar);
    window.addEventListener('load', revisar);
    revisar();
  })();
  window.FV_LUCI = { buscar: buscar, abrir: abrir, respuestas: RESPUESTAS };
})();
