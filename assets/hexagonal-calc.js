/* /hexagonal — calculadora «¿Cuánto pierde entre que cobra y cambia?» (#calculadora, [data-hx-calc]).
   Pérdida al mes = monto × (1 − 1 / (1 + variación)^(días / 30))
     monto: lo que cobra al mes en bolívares, expresado en dólares · días: lo que tarda en cambiarlo · variación: mensual del dólar, la que el visitante suponga.
   Ejemplo del encargo: $10.000, 15 días y 10 % → $465. «Cálculo aproximado con la variación que usted indique. No es una predicción ni una recomendación financiera.»
   El resultado pasa al mensaje de WhatsApp. Sin JS se lee la fórmula (.kit-calc-resp). Con reduced-motion, sin conteo.
   La fórmula se prueba en tests/hexagonal.test.js (en node este archivo exporta { perdida, calcular }). */
(function () {
  'use strict';
  var LIM = { monto: [100, 10000000], dias: [1, 60], variacion: [0, 0.3] };
  function limitar(v, r) { v = Number(v); if (!isFinite(v)) v = r[0]; return Math.min(r[1], Math.max(r[0], v)); }
  function perdida(monto, dias, variacion) {
    return monto * (1 - 1 / Math.pow(1 + variacion, dias / 30));
  }
  // variacion en fracción (0.1 = 10 %); devuelve la pérdida redondeada a dólares y la fracción perdida
  function calcular(monto, dias, variacion) {
    var m = limitar(monto, LIM.monto), d = Math.round(limitar(dias, LIM.dias)), v = limitar(variacion, LIM.variacion);
    var p = perdida(m, d, v);
    return { monto: m, dias: d, variacion: v, perdida: Math.round(p), fraccion: m ? p / m : 0 };
  }
  var API = { perdida: perdida, calcular: calcular, LIM: LIM };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }

  var KIT = window.KIT;
  var caja = document.querySelector('[data-hx-calc]');
  if (!KIT || !caja) return;
  function q(s) { return caja.querySelector(s); }
  var inM = q('[data-calc-in="monto"]'), inD = q('[data-calc-in="dias"]'), inV = q('[data-calc-in="var"]');
  var oD = q('[data-calc-out="dias"]'), oV = q('[data-calc-out="var"]');
  var eT = q('[data-calc="total"]'), eF = q('[data-calc="frase"]'), eW = q('[data-calc="wa"]');
  var mostrado = 0, parar = null, tEv = 0;
  function pct(v) { return String(Math.round(v * 1000) / 10).replace('.', ',') + ' %'; }
  function pintar(animar) {
    var r = calcular(inM.value, inD.value, (parseFloat(inV.value) || 0) / 100);
    oD.textContent = r.dias + (r.dias === 1 ? ' día' : ' días');
    oV.textContent = pct(r.variacion);
    if (parar) parar();
    if (animar && !KIT.reducir) parar = KIT.contar(eT, r.perdida, 700, function (v) { return KIT.num(Math.round(v)); }, mostrado);
    else eT.textContent = KIT.num(r.perdida);
    mostrado = r.perdida;
    eF.textContent = r.variacion === 0
      ? 'Si el dólar no varía, no pierde nada por esperar. Pruebe con la variación que usted espera.'
      : 'Si cobra el equivalente a ' + KIT.num(r.monto) + ' y lo cambia ' + r.dias + (r.dias === 1 ? ' día' : ' días') + ' después, con una variación del ' + pct(r.variacion) + ' al mes pierde unos ' + KIT.num(r.perdida) + ' cada mes (' + pct(r.fraccion) + ' de lo que cobra).';
    eW.href = KIT.wa('Hola F&V, usé la calculadora de la web: cobro el equivalente a ' + KIT.num(r.monto) + ' al mes, tardo ' + r.dias + (r.dias === 1 ? ' día' : ' días') + ' en cambiarlo y, con una variación del ' + pct(r.variacion) + ', pierdo unos ' + KIT.num(r.perdida) + ' al mes. Quiero el diagnóstico gratis.');
    clearTimeout(tEv);
    if (animar) tEv = setTimeout(function () { KIT.evento('hexagonal_calculadora', { dias: r.dias, variacion: r.variacion }); }, 1500);
  }
  [inM, inD, inV].forEach(function (i) { i.addEventListener('input', function () { pintar(true); }); });
  inM.addEventListener('change', function () { var r = calcular(inM.value, 1, 0); if (+inM.value !== r.monto) inM.value = r.monto; pintar(true); });
  pintar(false);
  KIT.alVer(caja, function () { if (!KIT.reducir) { mostrado = 0; pintar(true); } }, 0.4);
})();
