/* /hexagonal — configuración de la página para el kit compartido (window.KIT, assets/kit.js) y el hexágono (window.FIG, assets/figuras.js).
   Se carga con defer DESPUÉS del kit y de figuras.js.
   - Selector «¿Qué organización dirige?»: textos (data-k), problemas (data-kit-lista="problemas"), mensaje de WhatsApp y datos de ejemplo.
   - Datos de ejemplo (nombres ficticios, sin cifras reales): solo los escribe este archivo, dentro de maquetas rotuladas «Ejemplo ilustrativo».
   - Los 6 lados: el panel de cada lado suma una maqueta pequeña que muestra qué se encuentra en él.
   - Plan de acción: tablero de ejemplo (KIT.tablero, assets/kit-tablero.js). Textos redactados para esta página: conviene revisarlos. */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;

  function plan(a, b, c) { return { p1: a[0], r1: 'Responsable: ' + a[1], m1: a[2], p2: b[0], r2: 'Responsable: ' + b[1], m2: b[2], p3: c[0], r3: 'Responsable: ' + c[1], m3: c[2] }; }
  function junta(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  var CAMBIO = 'Cambiar los bolívares el mismo día del cobro';
  var O = {
    empresa: {
      k: { org: 'empresa' },
      listas: { problemas: [
        'Ventas, administración y gerencia traen reportes con cifras que no coinciden.',
        'Las decisiones grandes se toman por intuición, sin datos a la mano.',
        'Hay clientes que dejaron de comprar sin que nadie lo notara.',
        'Lo que cobra en bolívares pierde valor antes de cambiarlo.'] },
      wa: 'Hola F&V, dirijo una empresa y quiero conversar sobre la consultoría.',
      ej: junta({ ini: 'EE', org: 'Empresa Ejemplo', tema: 'Ventas que no cuadran', hoja1: 'ventas_gerencia_FINAL.xlsx', hoja2: 'ventas_admin_v3.xlsx', chat: 'Gerencia' },
        plan(['Un solo reporte de ventas para todas las áreas', 'Administración', 'Listo cada lunes'],
             ['Llamar a los clientes que dejaron de comprar', 'Gerencia comercial', 'Lista revisada cada mes'],
             [CAMBIO, 'Finanzas', 'Cero días de espera']))
    },
    club: {
      k: { org: 'club' },
      listas: { problemas: [
        'Administración y junta directiva manejan cifras distintas de las mismas cuotas.',
        'La junta decide por intuición, sin datos de morosidad, uso ni gastos.',
        'Hay socios que dejaron de pagar o de venir sin que nadie lo notara.',
        'Las cuotas cobradas en bolívares pierden valor antes de cambiarse.'] },
      wa: 'Hola F&V, dirijo un club social y quiero conversar sobre la consultoría.',
      ej: junta({ ini: 'CE', org: 'Club Ejemplo', tema: 'Morosidad de las cuotas', hoja1: 'cuotas_junta_FINAL.xlsx', hoja2: 'cuotas_admin_v2.xlsx', chat: 'Junta directiva' },
        plan(['Un solo reporte de cuotas para la junta', 'Administración', 'Listo cada mes'],
             ['Contactar a los socios que dejaron de venir', 'Junta directiva', 'Lista revisada cada mes'],
             [CAMBIO, 'Tesorería', 'Cero días de espera']))
    },
    colegio: {
      k: { org: 'colegio' },
      listas: { problemas: [
        'Administración y dirección tienen reportes de matrícula que no coinciden.',
        'Las decisiones de cada año escolar se toman por intuición.',
        'Hay representantes que se atrasan o se van sin que nadie lo vea venir.',
        'Las mensualidades cobradas en bolívares pierden valor antes de cambiarse.'] },
      wa: 'Hola F&V, dirijo un colegio y quiero conversar sobre la consultoría.',
      ej: junta({ ini: 'CE', org: 'Colegio Ejemplo', tema: 'Mensualidades atrasadas', hoja1: 'matricula_direccion.xlsx', hoja2: 'matricula_admin_v4.xlsx', chat: 'Dirección' },
        plan(['Un solo reporte de matrícula y pagos', 'Administración', 'Listo cada mes'],
             ['Hablar con los representantes atrasados', 'Dirección', 'Lista revisada cada mes'],
             [CAMBIO, 'Administración', 'Cero días de espera']))
    },
    clinica: {
      k: { org: 'clínica' },
      listas: { problemas: [
        'Caja, administración y gerencia médica traen cifras que no coinciden.',
        'Se decide por intuición qué servicio crecer y cuál ajustar.',
        'Hay pacientes que no volvieron sin que nadie lo notara.',
        'Lo que cobra en bolívares pierde valor antes de cambiarlo.'] },
      wa: 'Hola F&V, dirijo una clínica y quiero conversar sobre la consultoría.',
      ej: junta({ ini: 'CL', org: 'Clínica Ejemplo', tema: 'Servicios que no rinden', hoja1: 'caja_gerencia_FINAL.xlsx', hoja2: 'caja_admin_v2.xlsx', chat: 'Gerencia médica' },
        plan(['Un solo reporte de caja para la gerencia', 'Administración', 'Listo cada lunes'],
             ['Llamar a los pacientes que no volvieron', 'Atención al paciente', 'Lista revisada cada mes'],
             [CAMBIO, 'Finanzas', 'Cero días de espera']))
    },
    condominios: {
      k: { org: 'administradora' },
      listas: { problemas: [
        'La administradora y cada junta de condominio manejan cifras distintas.',
        'Se decide por intuición qué edificio atender primero.',
        'Hay propietarios que dejan de pagar sin que nadie lo note a tiempo.',
        'Las cuotas cobradas en bolívares pierden valor antes de cambiarse.'] },
      wa: 'Hola F&V, dirijo una administradora de condominios y quiero conversar sobre la consultoría.',
      ej: junta({ ini: 'AE', org: 'Administradora Ejemplo', tema: 'Cobranza por edificio', hoja1: 'cobranza_edificios.xlsx', hoja2: 'cobranza_juntas_v3.xlsx', chat: 'Junta de condominio' },
        plan(['Un reporte de cobranza por edificio', 'Administración', 'Listo cada mes'],
             ['Avisar a tiempo a los propietarios atrasados', 'Cobranza', 'Lista revisada cada mes'],
             [CAMBIO, 'Finanzas', 'Cero días de espera']))
    }
  };
  // Totales que no coinciden en las dos hojas del «antes» (ficticios: ilustran el desorden, no son datos de nadie)
  KIT.ejemplos({ tot1: '18.400', tot2: '21.250', doc: 'informe.pdf' });
  KIT.selector({ opciones: O, inicial: 'empresa', evento: 'hexagonal_organizacion' });

  // la historia de la portada vuelve a empezar con la organización elegida
  var hero = KIT.raiz.querySelector('.hxm');
  if (hero && KIT.escena) KIT.alCambiar(function () { KIT.escena(hero).reiniciar(); });

  // ---------- los 6 lados: hexágono grande + una maqueta pequeña por lado ----------
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function filas(lista, fn) { var c = el('div', 'hx-mini-filas'); lista.forEach(function (x, i) { var f = fn(x, i); f.style.setProperty('--i', i); c.appendChild(f); }); return c; }
  function fila(t, pill, dos) { var f = el('p', 'hx-mini-fila'); f.appendChild(el('span', '', t)); f.appendChild(el('b', 'kit-pill' + (dos ? ' kit-pill-2' : ''), pill)); return f; }
  var MINI = {
    mercado: function () {
      return filas([['Demanda del sector', 'Sube'], ['Costos de importación', 'Suben', 1], ['Riesgo cambiario', 'Vigilar', 1]], function (x) { return fila(x[0], x[1], x[2]); });
    },
    competencia: function () {
      var t = el('div', 'hx-mini-tabla');
      [['', 'Precio', 'Entrega', 'Servicio'], ['Su empresa', 2, 2, 3], ['Competidor A', 3, 1, 2], ['Competidor B', 1, 3, 1]].forEach(function (r, i) {
        r.forEach(function (c, j) {
          var s = el('span', i === 0 ? 'hx-mini-th' : (j === 0 ? 'hx-mini-nom' : 'hx-mini-pts'));
          if (i > 0 && j > 0) { for (var k = 0; k < 3; k++) s.appendChild(el('i', k < c ? 'is-on' : '')); }
          else s.textContent = c;
          s.style.setProperty('--i', i);
          t.appendChild(s);
        });
      });
      return t;
    },
    clientes: function () {
      return filas([['Cliente A', 'Dejó de comprar', 1], ['Cliente B', 'Compra menos', 1], ['Cliente C', 'Le deja más']], function (x) { return fila(x[0], x[1], x[2]); });
    },
    numeros: function () {
      return filas([['Línea A', 78], ['Línea B', 52], ['Línea C', 24]], function (x) {
        var f = el('div', 'hx-mini-barra'); f.appendChild(el('span', '', 'Margen · ' + x[0]));
        var p = el('span', 'kit-barra-pista'), b = el('i', 'kit-barra-fill hx-mini-fill'); b.style.setProperty('--w', x[1] + '%'); p.appendChild(b); f.appendChild(p); return f;
      });
    },
    procesos: function () {
      return filas([['Conciliar los pagos del día', 'Automatizable'], ['Armar el reporte semanal', 'Automatizable'], ['Atender un reclamo', 'Criterio humano', 1]], function (x) { return fila(x[0], x[1], x[2]); });
    },
    estrategia: function () {
      var d = (KIT.datos() || O.empresa).ej;
      return filas([[d.p1, d.m1], [d.p2, d.m2], [d.p3, d.m3]], function (x, i) {
        var f = el('p', 'hx-mini-fila'); var s = el('span', 'hx-mini-plan'); s.appendChild(el('b', 'kit-orden-p', String(i + 1))); s.appendChild(el('span', '', x[0])); f.appendChild(s); f.appendChild(el('b', 'kit-pill', x[1])); return f;
      });
    }
  };
  var fig = document.getElementById('fig-hex');
  function mini(li) {
    var tarjeta = fig && fig.querySelector('[data-tarjeta]');
    var hacer = MINI[li.getAttribute('data-area')];
    if (!tarjeta || !hacer) return;
    var caja = el('div', 'hx-mini');
    caja.setAttribute('aria-hidden', 'true');
    var cab = el('p', 'hx-mini-cab'); cab.appendChild(el('span', '', 'Lo que encontramos')); cab.appendChild(el('em', '', 'Ejemplo ilustrativo'));
    caja.appendChild(cab);
    caja.appendChild(hacer());
    if (!KIT.reducir) caja.classList.add('is-entra');
    tarjeta.appendChild(caja);
  }
  if (window.FIG && fig) {
    window.FIG.montar(fig, { evento: 'hexagonal_lado_ver', nivel: 'h3', abrir: 0, paso: .4, alElegir: function (i, li) { mini(li); } });
    KIT.alCambiar(function () {
      // el lado «Estrategia» muestra el plan de la organización elegida: si está abierto, se rehace
      var btn = fig.querySelector('.ini-lado[data-area="estrategia"] .ini-lado-btn');
      var tarjeta = fig.querySelector('[data-tarjeta]');
      var vieja = tarjeta && tarjeta.querySelector('.hx-mini');
      if (btn && btn.getAttribute('aria-pressed') === 'true' && vieja) { vieja.remove(); mini(btn.closest('.ini-lado')); }
    });
  }

  // ---------- plan de acción: tablero de ejemplo ----------
  var env = KIT.raiz.querySelector('[data-kit-tablero]');
  if (env && KIT.tablero) {
    var d = O.empresa.ej;
    KIT.tablero(env, {
      titulo: 'Plan de acción', sub: 'Empresa Ejemplo · por prioridad',
      columnas: [{ t: 'Por hacer', d: 'Las tareas del plan, por prioridad.' }, { t: 'En curso', d: 'Lo que su equipo ya está haciendo.' }, { t: 'Cumplido', d: 'Metas alcanzadas.' }],
      tarjetas: [
        { t: d.p1, r: 'Administración', m: d.m1, col: 0 },
        { t: d.p2, r: 'Gerencia comercial', m: d.m2, col: 0 },
        { t: 'Automatizar la conciliación de pagos', r: 'Tecnología', m: 'Sin cuadre manual', col: 0 },
        { t: d.p3, r: 'Finanzas', m: d.m3, col: 1 },
        { t: 'Revisar márgenes por línea de producto', r: 'Gerencia general', m: 'Decidir qué crecer', col: 1 }
      ]
    });
  }
})();
