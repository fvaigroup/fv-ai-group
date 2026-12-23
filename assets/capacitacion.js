/* /hexagonal/capacitacion (22 dic 2026, encargo de Ricardo) — configuración de la página para el kit compartido (window.KIT, assets/kit.js).
   Responde «¿qué formato le sirve a mi gente?». Se carga con defer DESPUÉS de kit.js, kit-escena, kit-pestanas, kit-copiar, kit-antes y kit-marco.
   Arriba, los datos y las funciones puras (en node este archivo exporta { FORMATOS, PREGUNTAS, BASE_WA, recomendar, mensaje, mensajeFormato,
   horasMes }; pruebas en tests/capacitacion.test.js, que también compara FORMATOS con la tabla del HTML). Abajo, la página:
   - Selector «¿A quién quiere formar?»: cambia la maqueta de la portada (una persona le pide algo a la IA y recibe un resultado útil),
     el mensaje de WhatsApp y el botón del cierre. «A mí» deja marcada «Solo yo» en el recomendador si aún no se respondió.
   - «Encuentre su formato»: tres preguntas → un formato y una alternativa, con el porqué en una frase; resalta la fila en la tabla.
     El WhatsApp lleva el formato y las respuestas (enlace sin data-kit-wa). A analítica solo va el formato recomendado (evento genérico).
   - «Pruebe una consulta»: resultados de ejemplo escritos aquí (contenido fijo: la página no llama a ninguna IA).
   - Comparador del mismo día de trabajo y calculadora de horas: datos de ejemplo y cálculo.
   Los cinco formatos: los datos exactos del encargo (sin precios). Donde el sitio no publica un dato (lugar del 1 a 1 y de la Masterclass,
   personas del Programa ejecutivo) se dice que se acuerda o se confirma al conversar. Textos de ejemplo redactados para esta página: conviene revisarlos. */
(function () {
  'use strict';

  // ---------- datos ----------
  // Los cinco formatos (encargo del 22 dic 2026: no cambiar ni agregar datos). product = id del catálogo (para medir el WhatsApp).
  // max: personas como máximo (null = el sitio no lo publica: solo se recomienda para una persona). lugares: dónde se puede dictar
  // ('sede' = en su empresa, 'oficina' = Torre Trébol); el 1 a 1 y la Masterclass no publican lugar: se acuerda con usted.
  var FORMATOS = [
    { id: 'uno', product: 'formacion-ejecutiva', art: 'la', nombre: 'Formación ejecutiva 1 a 1', max: 1, lugares: ['sede', 'oficina'],
      personas: 'Solo usted y el instructor', duracion: '8 sesiones de 4 horas', lugar: 'Se acuerda con usted',
      paraQuien: 'El dueño: los temas de su empresa, explicados para dueños.' },
    { id: 'equipo', product: 'formacion-equipo', art: 'la', nombre: 'Formación para su equipo', max: Infinity, lugares: ['sede'],
      personas: 'Según cuántas personas son', duracion: 'Se arma según cuántas personas son y qué necesitan aprender', lugar: 'En su sede',
      paraQuien: 'Su equipo, sobre sus propias herramientas.' },
    { id: 'masterclass', product: 'masterclass-privada', art: 'la', nombre: 'Masterclass privada', max: 8, lugares: ['sede', 'oficina'],
      personas: 'Hasta 8 personas', duracion: 'Una sesión de 3 horas', lugar: 'Se acuerda con usted',
      paraQuien: 'Un grupo que quiere ver la IA aplicada al trabajo de su empresa.' },
    { id: 'finanzas', product: 'finanzas-ia-sede', art: 'el curso', nombre: 'Finanzas con IA en su sede', max: 6, lugares: ['sede'],
      personas: 'Hasta 6 personas', duracion: '2 sesiones', lugar: 'En su sede',
      paraQuien: 'Quienes concilian los pagos de su empresa: conciliación de pagos con IA.' },
    { id: 'ejecutivo', product: 'programa-ejecutivo', art: 'el', nombre: 'Programa ejecutivo entre semana', max: null, lugares: ['oficina'],
      personas: 'Se confirma al conversar', duracion: '10 horas en 2 días: martes y jueves en la mañana', lugar: 'En nuestra oficina de Torre Trébol, Valencia',
      paraQuien: 'Directivos que quieren ver sus números con IA y recibir sus reportes por WhatsApp.' }
  ];
  var POR_ID = {};
  FORMATOS.forEach(function (f) { POR_ID[f.id] = f; });
  function conArt(id) { var f = POR_ID[id]; return f.art + ' ' + f.nombre; }

  function deArt(id) { return ('de ' + conArt(id)).replace(/^de el /, 'del '); }

  // «Encuentre su formato»: tres preguntas (las del encargo). hasta = personas como máximo de esa respuesta (Infinity = más de 8).
  var PREGUNTAS = {
    personas: [
      { id: 'uno', txt: 'Solo yo', hasta: 1, wa: 'solo para mí' },
      { id: 'seis', txt: '2 a 6', hasta: 6, wa: 'de 2 a 6 personas' },
      { id: 'ocho', txt: '7 u 8', hasta: 8, wa: '7 u 8 personas' },
      { id: 'mas', txt: 'Más de 8', hasta: Infinity, wa: 'más de 8 personas' }
    ],
    lugar: [
      { id: 'sede', txt: 'En nuestra empresa', wa: 'en nuestra empresa' },
      { id: 'oficina', txt: 'En la oficina de F&V', wa: 'en la oficina de F&V' },
      { id: 'igual', txt: 'Me da igual', wa: 'me da igual el lugar' }
    ],
    busca: [
      { id: 'intro', txt: 'Una introducción práctica', wa: 'una introducción práctica' },
      { id: 'dominar', txt: 'Dominar la IA en su gestión', wa: 'dominar la IA en la gestión' },
      { id: 'conciliar', txt: 'Conciliar pagos', wa: 'conciliar pagos' },
      { id: 'medida', txt: 'Algo a la medida', wa: 'algo a la medida' }
    ]
  };
  var BASE_WA = 'Hola F&V, quiero información sobre capacitación para mi empresa.';

  // ---------- funciones puras ----------
  function opcion(preg, id) { return (PREGUNTAS[preg] || []).filter(function (o) { return o.id === id; })[0] || null; }
  // ¿el formato admite este lugar? ('igual' admite cualquiera)
  function cabeLugar(f, lugar) { return lugar === 'igual' || f.lugares.indexOf(lugar) >= 0; }
  // ¿el formato admite este número de personas? (sin máximo publicado → solo una persona)
  function cabePersonas(f, personas) {
    var o = opcion('personas', personas); if (!o) return false;
    return f.max === null ? o.hasta === 1 : o.hasta <= f.max;
  }
  function cabe(f, r) { return cabeLugar(f, r.lugar) && cabePersonas(f, r.personas); }

  // Lo que se busca → formatos que lo resuelven, en orden de preferencia
  function preferidos(r) {
    var uno = r.personas === 'uno';
    return {
      intro: ['masterclass'],
      // en nuestra oficina, el Programa ejecutivo es el único con ese lugar publicado: va primero (23 dic 2026)
      dominar: !uno ? ['equipo'] : r.lugar === 'oficina' ? ['ejecutivo', 'uno'] : ['uno', 'ejecutivo'],
      conciliar: ['finanzas'],
      medida: uno ? ['uno'] : ['equipo']
    }[r.busca] || [];
  }
  // Orden en que se busca la alternativa
  // (primero los que resuelven lo que busca, aunque se dicten en otro lugar: la frase lo dice; «Formación para su equipo» nunca es
  // la alternativa de una sola persona)
  var ALTERNAS = {
    intro: ['equipo', 'ejecutivo', 'uno'],
    dominar: ['ejecutivo', 'uno', 'masterclass', 'equipo'],
    conciliar: ['equipo', 'uno', 'masterclass'],
    medida: ['masterclass', 'equipo', 'ejecutivo', 'uno']
  };
  var EN_LUGAR = { sede: ' Se dicta en su sede.', oficina: '' }; // el Programa ejecutivo ya lo dice en su frase
  // Por qué, en una frase (formato recomendado)
  var PORQUE = {
    uno: 'Es solo para usted y el instructor: 8 sesiones de 4 horas con los temas de su empresa, explicadas para dueños.',
    equipo: 'Se arma en su sede, sobre sus propias herramientas, según cuántas personas son y qué necesitan aprender.',
    masterclass: 'Una sola sesión de 3 horas, para hasta 8 personas: la forma más directa de ver la IA aplicada a su trabajo.',
    finanzas: 'Es el curso de conciliación de pagos con IA, en su sede, para hasta 6 personas en 2 sesiones.',
    ejecutivo: 'Son 10 horas en 2 días, martes y jueves en la mañana, en nuestra oficina de Torre Trébol, para ver sus números con IA.'
  };
  // Por qué, como alternativa
  var ALT = {
    uno: 'si prefiere formarse usted primero, a fondo y con los temas de su empresa.',
    equipo: 'si quiere algo armado a la medida de su equipo, en su sede.',
    masterclass: 'si quiere empezar con una sola sesión de 3 horas.',
    finanzas: 'si lo que más pesa es conciliar los pagos.',
    ejecutivo: 'si prefiere venir a nuestra oficina entre semana.'
  };
  // Para un grupo más grande que el formato: la alternativa vale para una parte del grupo
  function parte(f, r) {
    if (cabePersonas(f, r.personas)) return '';
    if (f.id === 'uno') return ' Sería solo para usted.';
    if (f.max) return ' Sería para un grupo de hasta ' + f.max + ' personas de su equipo.';
    return null;
  }

  // El 1 a 1 y la Masterclass no publican lugar: si la persona pidió uno, se le dice que se acuerda
  function porAcordar(id, lugar) { return lugar !== 'igual' && (id === 'uno' || id === 'masterclass'); }

  // r = { personas, lugar, busca } (ids de PREGUNTAS). Devuelve { completo, exacto, formato, alterna, porque, alternaPorque }.
  // Respeta los límites: el formato recomendado siempre admite esas personas y ese lugar, salvo cuando nada encaja exacto:
  // entonces es «Formación para su equipo» (exacto = false) y la frase lo dice. La alternativa admite el lugar; si el grupo es más
  // grande que el formato, la frase dice que sería para una parte del grupo.
  function recomendar(r) {
    r = r || {};
    var completo = !!(opcion('personas', r.personas) && opcion('lugar', r.lugar) && opcion('busca', r.busca));
    if (!completo) return { completo: false, exacto: false, formato: null, alterna: null, porque: '', alternaPorque: '' };
    var formato = null;
    preferidos(r).some(function (id) { if (cabe(POR_ID[id], r)) { formato = id; return true; } return false; });
    var exacto = !!formato;
    var porque;
    if (exacto) porque = porAcordar(formato, r.lugar) ? PORQUE[formato].replace(/\.$/, '; el lugar se acuerda con usted.') : PORQUE[formato];
    else {
      formato = 'equipo';
      porque = r.lugar === 'oficina'
        ? 'Ningún formato fijo encaja exacto con lo que marcó. Esta se arma a la medida de ' + (r.personas === 'uno' ? 'lo que necesita' : 'su grupo') + ' y se dicta en su sede.'
        : 'Ningún formato fijo encaja exacto con lo que marcó. Esta se arma a la medida: según cuántas personas son y qué necesitan aprender.';
    }
    var alterna = null, alternaPorque = '';
    var pref = preferidos(r);
    pref.concat(ALTERNAS[r.busca] || []).some(function (id) {
      if (id === formato) return false;
      if (id === 'equipo' && r.personas === 'uno') return false;
      var f = POR_ID[id], nota = '';
      if (!cabeLugar(f, r.lugar)) {
        if (pref.indexOf(id) < 0) return false;
        nota = EN_LUGAR[f.lugares[0]];
      }
      var p = parte(f, r);
      if (p === null) return false;
      if (porAcordar(id, r.lugar)) nota = ' El lugar se acuerda con usted.';
      alterna = id;
      alternaPorque = 'También le puede servir ' + conArt(id) + ', ' + ALT[id] + p + nota;
      return true;
    });
    return { completo: true, exacto: exacto, formato: formato, alterna: alterna, porque: porque, alternaPorque: alternaPorque };
  }

  // Mensaje de WhatsApp con el formato y las respuestas (nada personal: solo lo que marcó)
  function mensaje(r) {
    var rec = recomendar(r);
    if (!rec.completo) return BASE_WA;
    var uno = r.personas === 'uno';
    return BASE_WA + ' Me interesa ' + conArt(rec.formato) + (uno ? '. Es ' : '. Somos ') + opcion('personas', r.personas).wa +
      ', ' + opcion('lugar', r.lugar).wa + (uno ? ', y busco ' : ', y buscamos ') + opcion('busca', r.busca).wa + '.';
  }
  // Mensaje de WhatsApp de cada formato (tabla)
  function mensajeFormato(id) {
    var f = POR_ID[id];
    return f ? 'Hola F&V, quiero información sobre ' + conArt(id) + ' para mi empresa.' : BASE_WA;
  }
  // Calculadora: horas al mes que se van HOY en tareas repetidas = personas × horas por semana × 52 ÷ 12 (redondeado)
  var LIM = { personas: [1, 500], horas: [0, 60] };
  function limitar(v, r) { v = Number(v); if (!isFinite(v)) v = r[0]; return Math.min(r[1], Math.max(r[0], v)); }
  function horasMes(personas, horas) {
    var p = Math.round(limitar(personas, LIM.personas)), h = limitar(horas, LIM.horas);
    return { personas: p, horas: h, mes: Math.round(p * h * 52 / 12) };
  }

  var API = { FORMATOS: FORMATOS, PREGUNTAS: PREGUNTAS, BASE_WA: BASE_WA, LIM: LIM, cabe: cabe, recomendar: recomendar, mensaje: mensaje, mensajeFormato: mensajeFormato, deArt: deArt, horasMes: horasMes };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }

  // ---------- página ----------
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;
  var raiz = KIT.raiz;
  function $(s, c) { return (c || raiz).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || raiz).querySelectorAll(s)); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  // ---- Portada: una persona le pide algo a la IA en su puesto y recibe un resultado útil (ficticio, rotulado «Ejemplo ilustrativo») ----
  function op(quien, puesto, ini, pide, r1, r2, r3, rev, sufijo, btn) {
    return {
      k: { cierre: btn },
      wa: BASE_WA + sufijo,
      pant: { pQuien: quien, pPuesto: puesto, pIni: ini, pPide: pide, pR1: r1, pR2: r2, pR3: r3, pRev: rev }
    };
  }
  var O = {
    base: op('Andrea', 'Coordinación de operaciones', 'A',
      'Con el registro de entregas de la semana, dígame qué rutas se retrasan más y en qué días.',
      'Ruta Norte: llega tarde martes y jueves.', 'Ruta Centro: a tiempo toda la semana.', 'Sugerencia: salir más temprano esos dos días.',
      'Revisado por Andrea', '', 'Pregunte por WhatsApp'),
    yo: op('Luis', 'Dueño y gerente general', 'L',
      'Resuma las ventas de la semana y dígame qué productos dejaron de venderse.',
      'Tres productos no se vendieron en 15 días.', 'Dos clientes compraron menos que el mes pasado.', 'Para el lunes: revisar esos tres productos.',
      'Revisado por Luis', ' Quiero formarme yo.', 'Hablemos de su formación'),
    directivos: op('Carmen', 'Gerencia de ventas', 'C',
      'Prepare los puntos de la reunión del lunes con el reporte de ventas y el de cobranza.',
      'Lo que mejoró: ventas de la zona centro.', 'Lo que empeoró: cobros con más de 30 días.', 'Tres decisiones para la reunión.',
      'Revisado por Carmen', ' Quiero formar a mis directivos.', 'Formemos a sus directivos'),
    equipo: op('José', 'Asistente administrativo', 'J',
      'Ordene estas facturas por días de atraso y redacte un recordatorio cordial para cada cliente.',
      'Comercial Ejemplo: 42 días de atraso.', 'Ferretería Modelo: 18 días de atraso.', 'Tres recordatorios listos para revisar.',
      'Revisado por José', ' Quiero formar a mi equipo.', 'Formemos a su equipo')
  };
  // cada pantalla de la portada con su texto (todas escritas desde el principio: el alto de la maqueta es el de la más larga)
  $$('[data-cp-pant]').forEach(function (p) {
    var d = O[p.getAttribute('data-cp-pant')];
    if (d) $$('[data-cp]', p).forEach(function (e) { var t = d.pant[e.getAttribute('data-cp')]; if (t != null) e.textContent = t; });
  });

  // ---- «Pruebe una consulta»: resultado de ejemplo de la petición vaga y de la bien hecha, por área ----
  var CONSULTA = {
    adm: {
      vaga: ['Aquí tiene algunos consejos generales para mejorar la cobranza:', 'Lleve un registro de lo que le deben.', 'Llame a sus clientes con frecuencia.', 'Considere usar un sistema de cobranza.'],
      buena: ['Facturas por cobrar, de la más atrasada a la más reciente:', 'Comercial Ejemplo · 42 días · Más de 30 días', 'Ferretería Modelo · 35 días · Más de 30 días', 'Panadería Demo · 12 días', 'Recordatorio para Comercial Ejemplo: «Buenos días. Le escribimos por la factura pendiente del mes pasado. ¿Nos confirma cuándo podemos esperar el pago?»']
    },
    ven: {
      vaga: ['Para vender más puede:', 'Mejorar su presencia en redes.', 'Ofrecer un mejor servicio.', 'Conocer mejor a sus clientes.'],
      buena: ['Clientes que compraron menos que el mes pasado:', 'Bodega Ejemplo · compró la mitad · no pidió aceite', 'Mercado Modelo · dejó de pedir hace 3 semanas', 'Abastos Demo · bajó sus pedidos a uno por semana', 'Mensaje para Bodega Ejemplo: «Hola, vimos que este mes no pidió aceite. ¿Le preparamos el pedido de siempre?»']
    },
    ope: {
      vaga: ['Para mejorar las entregas le recomiendo:', 'Planificar mejor las rutas.', 'Comunicarse con los choferes.', 'Revisar los tiempos con regularidad.'],
      buena: ['Rutas que más se retrasan esta semana:', 'Ruta Norte · martes y jueves · salida tardía del depósito', 'Ruta Este · viernes · espera en la carga', 'Ruta Centro · sin retrasos', 'Recomendación: cargar la Ruta Norte la tarde anterior.']
    },
    ger: {
      vaga: ['Resumen de la empresa:', 'La empresa tiene varias áreas.', 'Es importante revisar los números.', 'Se recomienda mejorar la comunicación.'],
      buena: ['Puntos para la reunión de gerencia del lunes:', 'Mejoró: ventas de la zona centro.', 'Empeoró: cobros con más de 30 días.', 'Compras: dos proveedores subieron sus tiempos de entrega.', 'Decisiones: llamar a los clientes atrasados (responde Administración), pedir otra cotización a esos proveedores (responde Compras) y revisar el avance el próximo lunes (responde Gerencia).']
    }
  };
  $$('[data-cp-res]').forEach(function (caja) {
    var d = CONSULTA[caja.getAttribute('data-cp-area')], tipo = caja.getAttribute('data-cp-res');
    var l = d && d[tipo];
    if (!l || caja.firstChild) return;
    var cab = el('p', 'cp-salida-cab');
    cab.appendChild(el('span', null, 'Resultado de ejemplo'));
    cab.appendChild(el('em', null, 'Ejemplo ilustrativo'));
    caja.appendChild(cab);
    caja.appendChild(el('p', 'cp-salida-t', l[0]));
    var ul = el('ul', 'cp-salida-l');
    l.slice(1).forEach(function (t) { ul.appendChild(el('li', null, t)); });
    caja.appendChild(ul);
  });

  // ---- Datos de ejemplo del comparador (el mismo día de trabajo) ----
  KIT.ejemplos({
    org: 'Distribuidora Ejemplo', h1: '8:00', h2: '10:30', h3: '14:00', h4: '16:30',
    dPie: 'Las mismas tareas: la IA hace el primer borrador y una persona revisa y decide.',
    a1: 'Copiar los pedidos del WhatsApp a la hoja', a2: 'Cuadrar los pagos uno por uno', a3: 'Armar el reporte de ventas a mano',
    a4: 'Buscar la factura que pidió un cliente', a5: '¿Ya mandaron el reporte?',
    d1: 'La IA ordena los pedidos del día', d2: 'La IA cruza los pagos con el banco', d3: 'La IA arma el borrador del reporte',
    d4: 'Respuesta al cliente, lista para enviar'
  });

  // ---- Recomendador ----
  var rec = $('[data-cp-rec]');
  var tabla = $('[data-cp-tabla]');
  var cierre = $('[data-cp-cierre]');
  var resp = { personas: null, lugar: null, busca: null };
  var tEv = 0, ultimoEv = '';
  function leerResp() {
    if (!rec) return;
    Object.keys(resp).forEach(function (k) { var i = $('input[name="cp-' + k + '"]:checked', rec); resp[k] = i ? i.value : null; });
  }
  function pintarRec(usuario) {
    if (!rec) return;
    var r = recomendar(resp);
    var eT = $('[data-cp-rec-t]', rec), eP = $('[data-cp-rec-porque]', rec), eA = $('[data-cp-rec-alt]', rec), eW = $('[data-cp-rec-wa]', rec);
    rec.classList.toggle('is-completo', r.completo);
    if (!r.completo) {
      var faltan = Object.keys(resp).filter(function (k) { return !resp[k]; }).length;
      eT.textContent = faltan === 3 ? 'Responda las tres preguntas y le decimos qué formato le sirve.' : (faltan === 1 ? 'Falta una pregunta.' : 'Faltan ' + faltan + ' preguntas.');
      eP.textContent = ''; eA.textContent = '';
    } else {
      eT.textContent = 'Le recomendamos ' + conArt(r.formato) + '.';
      eP.textContent = r.porque;
      eA.textContent = r.alternaPorque;
    }
    eW.href = KIT.wa(mensaje(resp));
    eW.setAttribute('data-product', r.completo ? POR_ID[r.formato].product : 'capacitacion');
    $$('tr[data-cp-formato]', tabla || raiz).forEach(function (tr) { tr.classList.toggle('is-recomendado', r.completo && tr.getAttribute('data-cp-formato') === r.formato); });
    pintarCierre();
    clearTimeout(tEv);
    if (usuario && r.completo && r.formato !== ultimoEv) {
      tEv = setTimeout(function () { ultimoEv = r.formato; KIT.evento('capacitacion_formato', { formato: r.formato }); }, 1500);
    }
  }
  // Cierre: un botón principal según lo elegido (el formato recomendado o, si no, a quién quiere formar)
  function pintarCierre() {
    if (!cierre) return;
    var r = recomendar(resp), d = KIT.datos();
    var txt, msj;
    if (r.completo) { txt = 'Pedir información ' + deArt(r.formato); msj = mensaje(resp); }
    else { txt = (d && d.k && d.k.cierre) || 'Pregunte por WhatsApp'; msj = (d && d.wa) || BASE_WA; }
    if (cierre.textContent !== txt) cierre.textContent = txt;
    cierre.href = KIT.wa(msj);
    cierre.setAttribute('data-product', r.completo ? POR_ID[r.formato].product : 'capacitacion');
  }
  if (rec) {
    rec.addEventListener('change', function () { leerResp(); pintarRec(true); });
    leerResp();
  }

  // ---- Selector «¿A quién quiere formar?» ----
  var maq = $('[data-cp-maq]');
  var listo = false, recalcular = null;
  KIT.alCambiar(function (id) {
    if (listo && maq) KIT.escena(maq).reiniciar();
    if (listo && id === 'yo' && rec && !resp.personas) {
      var i = $('input[name="cp-personas"][value="uno"]', rec);
      if (i) { i.checked = true; leerResp(); pintarRec(false); }
    }
    pintarCierre();
  });
  KIT.selector({ opciones: O, inicial: 'base', evento: 'capacitacion_quien' });
  listo = true;
  pintarRec(false);

  // Al volver atrás, el navegador restaura las respuestas después de cargar este archivo: la recomendación y la calculadora las siguen
  window.addEventListener('pageshow', function () {
    if (rec) { leerResp(); pintarRec(false); }
    if (recalcular) recalcular(false);
  });

  // La petición se escribe letra por letra cuando la maqueta llega al paso 1 (con reduced-motion ya está escrita)
  if (maq && !KIT.reducir) {
    var cancelar = null;
    maq.addEventListener('kit:paso', function (e) {
      if (!e.detail || e.detail.paso !== 1) return;
      var pide = $('[data-kit-sel-panel]:not([hidden]) [data-cp="pPide"]', maq);
      var d = KIT.datos();
      if (cancelar) cancelar();
      if (pide && d && d.pant) cancelar = KIT.teclear(pide, d.pant.pPide, 18);
    });
  }

  // ---- Calculadora: horas al mes en tareas repetidas (solo las de hoy; sin ahorro ni porcentajes) ----
  var calc = $('[data-cp-calc]');
  if (calc) {
    var inP = $('[data-calc-in="personas"]', calc), inH = $('[data-calc-in="horas"]', calc);
    var oP = $('[data-calc-out="personas"]', calc), oH = $('[data-calc-out="horas"]', calc);
    var eN = $('[data-calc="total"]', calc), eF = $('[data-calc="frase"]', calc), eW = $('[data-calc="wa"]', calc);
    var mostrado = 0, parar = null, tCalc = 0;
    var horasTxt = function (h) { return String(h).replace('.', ',') + (h === 1 ? ' hora' : ' horas'); };
    var calcular = function (animar) {
      var r = horasMes(inP.value, inH.value);
      oP.textContent = r.personas + (r.personas === 1 ? ' persona' : ' personas');
      oH.textContent = horasTxt(r.horas);
      if (parar) parar();
      if (animar && !KIT.reducir) parar = KIT.contar(eN, r.mes, 600, function (v) { return KIT.miles(Math.round(v), 0) + ' h'; }, mostrado);
      else eN.textContent = KIT.miles(r.mes, 0) + ' h';
      mostrado = r.mes;
      eF.textContent = r.mes === 0
        ? 'Si nadie dedica horas a tareas repetidas, no hay horas que contar. Pruebe con las de su equipo.'
        : (r.personas === 1 ? 'Una persona' : r.personas + ' personas') + ' con ' + horasTxt(r.horas) + ' por semana cada una en tareas que se repiten: unas ' + KIT.miles(r.mes, 0) + ' horas al mes de su equipo, hoy.';
      eW.href = KIT.wa('Hola F&V, usé la calculadora de la web: en mi empresa ' + (r.personas === 1 ? 'una persona dedica' : r.personas + ' personas dedican') + ' unas ' + horasTxt(r.horas) + ' por semana' + (r.personas === 1 ? '' : ' cada una') + ' a tareas repetidas, unas ' + KIT.miles(r.mes, 0) + ' horas al mes. Quiero saber qué formato de capacitación nos sirve.');
      clearTimeout(tCalc);
      if (animar) tCalc = setTimeout(function () { KIT.evento('capacitacion_calculadora'); }, 1500);
    };
    [inP, inH].forEach(function (i) { i.addEventListener('input', function () { calcular(true); }); });
    calcular(false);
    recalcular = calcular;
  }
})();
