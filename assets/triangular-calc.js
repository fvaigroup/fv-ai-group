/* /triangular — calculadora «¿Mensual o Página Propia?» (#calculadora, [data-tr-calc]).
   Plan mensual al mes n   = primer pago + cuota × (n − 1) = cuota × (n + 1)   (el primer pago lleva la instalación)
   Página Propia al mes n  = pago único (+ mantenimiento × n si se suma)
   Precios: los de /triangular/paginas-web (assets/paginas-web.js, WEB.precios). Si no coinciden, gana esa página:
   tests/hexagonal.test.js compara los dos archivos. Prueba del encargo: Básico, igual al mes 9 ($100) sin mantenimiento
   y al mes 18 ($190) con mantenimiento. En node este archivo exporta { mensualAl, propiaAl, calcular, PRECIOS }. */
(function () {
  'use strict';
  var PRECIOS = {
    basico: { nombre: 'Básico', mes: 10, primer: 20, unico: 100, mant: 5 },
    intermedio: { nombre: 'Intermedio', mes: 30, primer: 60, unico: 300, mant: 15 },
    avanzado: { nombre: 'Avanzado', mes: 70, primer: 140, unico: 700, mant: 35 }
  };
  var MESES = [1, 60];
  function meses(n) { n = Math.round(Number(n)); if (!isFinite(n)) n = 12; return Math.min(MESES[1], Math.max(MESES[0], n)); }
  function mensualAl(plan, n) { var p = PRECIOS[plan]; n = meses(n); return p.primer + p.mes * (n - 1); }
  function propiaAl(plan, n, mant) { var p = PRECIOS[plan]; n = meses(n); return p.unico + (mant ? p.mant * n : 0); }
  // primer mes en que Página Propia sale igual o más barata (null si no ocurre dentro del límite)
  function cruce(plan, mant) { for (var n = 1; n <= MESES[1]; n++) if (propiaAl(plan, n, mant) <= mensualAl(plan, n)) return n; return null; }
  function calcular(plan, n, mant) {
    if (!PRECIOS[plan]) plan = 'basico';
    n = meses(n);
    var m = mensualAl(plan, n), pr = propiaAl(plan, n, mant);
    return { plan: plan, meses: n, mant: !!mant, mensual: m, propia: pr, mejor: pr < m ? 'propia' : (m < pr ? 'mensual' : 'igual'), cruce: cruce(plan, mant) };
  }
  var API = { PRECIOS: PRECIOS, mensualAl: mensualAl, propiaAl: propiaAl, cruce: cruce, calcular: calcular };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }

  var KIT = window.KIT;
  var caja = document.querySelector('[data-tr-calc]');
  if (!KIT || !caja) return;
  function q(s) { return caja.querySelector(s); }
  var inN = q('[data-calc-in="meses"]'), inM = q('[data-calc-in="mant"]');
  var oN = q('[data-calc-out="meses"]'), eM = q('[data-calc="mensual"]'), eP = q('[data-calc="propia"]');
  var bM = q('[data-calc-barra="mensual"]'), bP = q('[data-calc-barra="propia"]');
  var eF = q('[data-calc="frase"]'), eW = q('[data-calc="wa"]');
  var tEv = 0;
  function plan() { var r = q('[data-calc-in="plan"]:checked'); return r ? r.value : 'basico'; }
  function mesesTxt(n) { return n + (n === 1 ? ' mes' : ' meses'); }
  function pintar(usuario) {
    var r = calcular(plan(), inN.value, inM.checked), nom = PRECIOS[r.plan].nombre;
    oN.textContent = mesesTxt(r.meses);
    eM.textContent = KIT.num(r.mensual);
    eP.textContent = KIT.num(r.propia);
    var tope = Math.max(r.mensual, r.propia) || 1;
    bM.querySelector('.kit-barra-fill').style.width = (r.mensual / tope * 100) + '%';
    bP.querySelector('.kit-barra-fill').style.width = (r.propia / tope * 100) + '%';
    bM.classList.toggle('is-mejor', r.mejor === 'mensual');
    bP.classList.toggle('is-mejor', r.mejor === 'propia');
    var desde = r.cruce ? (r.mant ? ' Con el mantenimiento, Página Propia sale igual o más barata desde el mes ' + r.cruce + '.' : ' Página Propia sale igual o más barata desde el mes ' + r.cruce + '.') : '';
    eF.textContent = (r.mejor === 'igual'
      ? 'En ' + mesesTxt(r.meses) + ', el plan ' + nom + ' te sale igual de las dos formas: ' + KIT.num(r.mensual) + '.'
      : 'En ' + mesesTxt(r.meses) + ', el plan ' + nom + ' te sale más barato ' + (r.mejor === 'propia' ? 'como Página Propia' : 'mensual') + ': ' + KIT.num(Math.min(r.mensual, r.propia)) + ' contra ' + KIT.num(Math.max(r.mensual, r.propia)) + '.') + desde;
    eW.href = KIT.wa('Hola F&V, usé la calculadora de la web: quiero una página del plan ' + nom + ' por unos ' + mesesTxt(r.meses) + (r.mejor === 'igual' ? ' y me sale igual mensual o como Página Propia' : ' y me conviene ' + (r.mejor === 'mensual' ? 'el plan mensual' : 'Página Propia')) + '. ¿Me ayudan?');
    if (usuario) { clearTimeout(tEv); tEv = setTimeout(function () { KIT.evento('triangular_calculadora', { plan: r.plan, meses: r.meses, mantenimiento: r.mant, conviene: r.mejor }); }, 800); }
  }
  caja.addEventListener('input', function () { pintar(true); });
  caja.addEventListener('change', function () { pintar(true); });
  pintar(false);
})();
