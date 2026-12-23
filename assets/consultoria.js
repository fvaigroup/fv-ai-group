/* /hexagonal/consultoria (22 dic 2026, encargo de Ricardo) — configuración de la página para el kit compartido (window.KIT, assets/kit.js).
   Se carga con defer DESPUÉS de kit.js, kit-escena, kit-pestanas, kit-mapa, kit-tiempo y kit-marco.
   Arriba, los datos y las funciones puras (en node este archivo exporta { LADOS, MAPA, PREOCUPA, BASE_WA, ladosDe, unir, mensaje };
   prueba en tests/consultoria.test.js, que también compara MAPA con los data-kit-enciende del HTML). Abajo, la página:
   - Selector «¿Qué le preocupa más hoy?»: cambia el hallazgo de la maqueta de la portada, los ejemplos del plan, el mensaje de WhatsApp
     y abre primero, en «Así se ve un hallazgo», el lado que más le corresponde (KIT.pestanas(caja).elegir, sin evento de medición).
     Sin elegir nada vale la opción «base» (sin botón): el mensaje de WhatsApp de siempre.
   - Fichas de ejemplo de los 6 lados: las escribe este archivo, dentro de una maqueta rotulada «Ejemplo ilustrativo» (nombres ficticios).
   - «¿Qué tiene a la mano?»: kit-mapa enciende los lados. La lista marcada solo va al mensaje de WhatsApp del botón de esa sección
     (enlace sin data-kit-wa, avisado junto al botón) y se agrega al momento de abrirlo: el href lleva solo el mensaje base, porque GA4 mide
     los clics salientes con la dirección completa del enlace. No se guarda, no se envía a analítica y no se piden archivos.
   Textos de ejemplo redactados para esta página: conviene revisarlos. */
(function () {
  'use strict';

  // ---------- datos ----------
  // Los 6 lados, con los nombres del sitio (partials/figura-hex.html, el mismo orden)
  var LADOS = [
    { id: 'mercado', nombre: 'Mercado y sector' },
    { id: 'competencia', nombre: 'Competencia' },
    { id: 'clientes', nombre: 'Clientes y ventas' },
    { id: 'numeros', nombre: 'Números y control' },
    { id: 'procesos', nombre: 'Procesos y tecnología' },
    { id: 'estrategia', nombre: 'Estrategia' }
  ];
  // «¿Qué tiene a la mano?»: información → lados que se pueden estudiar con ella (tabla exacta del encargo)
  var MAPA = {
    ventas: { nombre: 'Ventas por producto y cliente', lados: ['numeros', 'clientes'] },
    precios: { nombre: 'Lista de precios y costos', lados: ['numeros', 'competencia'] },
    compras: { nombre: 'Compras y proveedores', lados: ['numeros', 'mercado'] },
    banco: { nombre: 'Estados de cuenta del banco', lados: ['numeros'] },
    cobrar: { nombre: 'Cuentas por cobrar', lados: ['numeros', 'clientes'] },
    redes: { nombre: 'Redes y anuncios', lados: ['clientes', 'competencia'] },
    organigrama: { nombre: 'Organigrama y sistemas que usan', lados: ['procesos'] },
    metas: { nombre: 'Metas o presupuesto', lados: ['estrategia'] }
  };
  // Preocupación de la portada → lado que se abre primero en «Así se ve un hallazgo»
  var PREOCUPA = { base: 'numeros', ganancia: 'numeros', ventas: 'clientes', depende: 'procesos', crecer: 'estrategia' };
  var BASE_WA = 'Hola F&V, quiero conversar sobre consultoría para mi empresa.';

  // ---------- funciones puras ----------
  function unir(a) {
    a = a || [];
    if (a.length < 2) return a.join('');
    return a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  }
  // lados que se encienden con la información marcada (ids de MAPA), en el orden de LADOS y sin repetir
  function ladosDe(marcadas) {
    var on = {};
    (marcadas || []).forEach(function (m) { if (MAPA[m]) MAPA[m].lados.forEach(function (l) { on[l] = true; }); });
    return LADOS.filter(function (l) { return on[l.id]; }).map(function (l) { return l.id; });
  }
  // mensaje de WhatsApp: el de la opción elegida y, si marcó algo, la lista de lo que tiene a la mano
  function mensaje(base, marcadas) {
    var nombres = (marcadas || []).filter(function (m) { return MAPA[m]; }).map(function (m) {
      var t = MAPA[m].nombre; return t.charAt(0).toLowerCase() + t.slice(1);
    });
    return (base || BASE_WA) + (nombres.length ? ' Tengo a la mano: ' + unir(nombres) + '.' : '');
  }
  var API = { LADOS: LADOS, MAPA: MAPA, PREOCUPA: PREOCUPA, BASE_WA: BASE_WA, ladosDe: ladosDe, unir: unir, mensaje: mensaje };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }

  // ---------- página ----------
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;
  var raiz = KIT.raiz;

  // Fichas de ejemplo, una por lado: qué pasa · qué está en juego · qué hacer · quién responde · para cuándo (ficticias)
  var FICHAS = {
    mercado: ['La demanda del sector se movió a presentaciones más pequeñas y el inventario sigue en las grandes.',
      'Mercancía que rota lento y capital detenido en el depósito.',
      'Probar la presentación pequeña en las dos tiendas que más venden.',
      'Gerencia comercial', 'Antes del próximo pedido al proveedor'],
    competencia: ['La lista de precios se fijó hace meses; la competencia ajusta la suya cada semana.',
      'Ventas perdidas donde usted quedó más caro y margen regalado donde quedó más barato.',
      'Comparar cada semana los precios de los productos que más se piden.',
      'Gerencia comercial', 'Desde la próxima lista de precios'],
    clientes: ['Ocho clientes concentran la mayor parte de la ganancia, y nadie los llama si dejan de comprar.',
      'Si uno de ellos se va, la ganancia del mes cae y nadie lo nota a tiempo.',
      'Asignar un responsable a cada uno y revisar sus compras cada mes.',
      'Gerencia de ventas', 'Antes del cierre de este mes'],
    numeros: ['Cinco productos se venden por debajo de su costo de reposición.',
      'Cada venta de esos productos deja menos de lo que cuesta volver a comprarlos.',
      'Actualizar sus precios con el costo de reposición, no con el de compra.',
      'Administración', 'Antes de la próxima compra'],
    procesos: ['Los mensajes de WhatsApp de los clientes tardan horas en responderse, porque todo pasa por una sola persona.',
      'Pedidos que se van a la competencia mientras esperan respuesta.',
      'Respuestas listas para las preguntas más comunes y un responsable por turno.',
      'Coordinación de ventas', 'Desde la próxima semana'],
    estrategia: ['La meta del año existe, pero cada área la mide distinto y nadie sabe cómo va.',
      'Decisiones grandes que se toman sin saber si acercan o alejan la meta.',
      'Tres indicadores comunes para toda la empresa, revisados cada mes por la gerencia.',
      'Gerencia general', 'En la próxima reunión de gerencia']
  };
  var PARTES = ['Qué pasa', 'Qué está en juego', 'Qué hacer', 'Quién responde', 'Para cuándo'];
  var nombreLado = {};
  LADOS.forEach(function (l) { nombreLado[l.id] = l.nombre; });
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  [].forEach.call(raiz.querySelectorAll('[data-cs-ficha]'), function (panel) {
    var id = panel.getAttribute('data-cs-ficha'), f = FICHAS[id];
    if (!f || panel.firstChild) return;
    var art = el('article', 'cs-ficha kit-vidrio');
    var cab = el('p', 'cs-ficha-cab');
    cab.appendChild(el('span', 'cs-ficha-lado', 'Hallazgo · ' + nombreLado[id]));
    cab.appendChild(el('em', null, 'Ejemplo ilustrativo'));
    art.appendChild(cab);
    var dl = el('dl', 'cs-ficha-dl');
    PARTES.forEach(function (p, i) {
      var d = el('div', 'cs-parte' + (i === 0 ? ' cs-parte-que' : ''));
      var dt = el('dt');
      dt.appendChild(el('span', 'cs-parte-n', String(i + 1)));
      dt.appendChild(document.createTextNode(p));
      d.appendChild(dt);
      d.appendChild(el('dd', null, f[i]));
      dl.appendChild(d);
    });
    art.appendChild(dl);
    panel.appendChild(art);
  });

  // Datos de ejemplo de la portada (documentos → informe → hallazgo) y de las pantallas de «Cómo se hace»
  KIT.ejemplos({
    ini: 'DE', org: 'Distribuidora Ejemplo',
    doc1: 'ventas_2026.xlsx', doc2: 'Chat de ventas', doc3: 'lista_precios.pdf', doc4: 'estado_cuenta.pdf', doc5: 'cuentas_por_cobrar.xlsx',
    doc1c: 'Ventas', doc2c: 'Chat', doc3c: 'Precios', doc4c: 'Banco', // los mismos, cortos, para la portada en el celular
    t1c: 'Ventas, precios y banco', t1d: 'Podemos ayudarle. Siguiente paso: reunir la información.',
    t3a: 'Analizado', t3b: 'Analizado', t3c: 'Analizado', t3d: 'Analizado', t3e: 'Analizado', t3f: 'Analizado',
    t4b: 'Ajustar precios al costo de reposición', t4bq: 'Administración · Antes de la próxima compra',
    t4c: 'Un responsable para cada cliente clave', t4cq: 'Gerencia de ventas · Este mes'
  });

  function op(nota, t1b, lado, que, acc, quien, wa) {
    return {
      k: { nota: nota },
      wa: wa,
      ej: { hLado: nombreLado[lado], hQue: que, hAcc: acc, hQuien: 'Responde: ' + quien, t1b: t1b, t4a: acc, t4aq: quien }
    };
  }
  var NOTA = function (lado) { return 'Por lo que eligió arriba, abrimos primero ' + nombreLado[lado] + '.'; };
  var O = {
    base: op('Elija arriba qué le preocupa y abrimos primero el lado que más le corresponde.', 'Ver la empresa completa', 'numeros',
      'Los bolívares cobrados quedan parados varios días antes de usarse.',
      'Usar los bolívares el mismo día del cobro', 'Administración · Este mes', BASE_WA),
    ganancia: op(NOTA('numeros'), 'No ve la ganancia', 'numeros',
      'Cinco productos se venden por debajo de su costo de reposición.',
      'Ajustar sus precios al costo de reponerlos', 'Administración · Esta semana',
      BASE_WA + ' Me preocupa que vendo, pero no veo la ganancia.'),
    ventas: op(NOTA('clientes'), 'Bajan las ventas', 'clientes',
      'Ocho clientes concentran la ganancia y tres dejaron de comprar.',
      'Llamar a esos tres clientes', 'Gerencia de ventas · Este mes',
      BASE_WA + ' Me preocupa no saber por qué bajan las ventas.'),
    depende: op(NOTA('procesos'), 'Todo depende del dueño', 'procesos',
      'Los mensajes de WhatsApp tardan horas: todo pasa por una persona.',
      'Respuestas listas y un responsable por turno', 'Ventas · Desde la próxima semana',
      BASE_WA + ' Me preocupa que todo depende de mí.'),
    crecer: op(NOTA('estrategia'), 'Crecer con orden', 'estrategia',
      'La meta del año existe, pero cada área la mide distinto.',
      'Tres indicadores comunes para la gerencia', 'Gerencia general · Este trimestre',
      BASE_WA + ' Quiero crecer con orden.')
  };
  // t4b del plan de ejemplo repite la acción de «ganancia»: si esa es la primera fila, la segunda muestra la de los bolívares
  O.ganancia.ej.t4b = 'Usar los bolívares el mismo día del cobro';
  O.ganancia.ej.t4bq = 'Administración · Este mes';

  var fichas = raiz.querySelector('[data-cs-fichas]');
  var maq = raiz.querySelector('[data-cs-maq]');
  var mapa = raiz.querySelector('[data-cs-mapa]');
  var waMapa = raiz.querySelector('[data-cs-mapa-wa]');
  var listo = false;

  // href: solo el mensaje base (nunca la lista marcada). La lista se agrega al abrir WhatsApp (clic, Enter o botón central del ratón).
  function pintarWaMapa() {
    if (!waMapa) return;
    var d = KIT.datos();
    waMapa.href = KIT.wa(mensaje(d && d.wa, []));
  }
  function abrirWaMapa(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var marcadas = KIT.mapa(mapa).marcadas(), d = KIT.datos();
    if (!marcadas.length) return; // sin nada marcado, el enlace normal
    e.preventDefault();
    window.open(KIT.wa(mensaje(d && d.wa, marcadas)), '_blank', 'noopener');
  }
  KIT.alCambiar(function (id) {
    if (fichas) KIT.pestanas(fichas).elegir(PREOCUPA[id] || 'numeros');
    pintarWaMapa();
    if (listo && maq) KIT.escena(maq).reiniciar();
  });
  KIT.selector({ opciones: O, inicial: 'base', evento: 'consultoria_preocupacion' });
  listo = true;
  if (waMapa) ['click', 'auxclick'].forEach(function (t) { waMapa.addEventListener(t, abrirWaMapa); });
})();
