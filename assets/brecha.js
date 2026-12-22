/* Calculadora «¿Cuánto se le va entre que cobra y cambia?» (inicio, sección #brecha).
   Muestra los montos del USUARIO, no precios de F&V. No guarda nada en el navegador ni en servidores.
   La tasa del día en que cobró se prellena con la tasa BCV en vivo que ya obtiene assets/bcv.js (window.FV_BCV); si no hay tasa en vivo,
   el campo queda vacío y editable: nunca se inventa un valor.
   El cálculo vive en funciones puras (parsear, formato, calcular) para poder probarlas con Node: tests/brecha.test.js. */
(function (raiz) {
  'use strict';

  // «10.000,50», «10000,5» y «10000.50» valen lo mismo; «10.000» (puntos de miles) también. Devuelve un número > 0 o null.
  function parsear(txt) {
    var t = String(txt == null ? '' : txt).replace(/\s+/g, '');
    if (!t || !/^[0-9.,]+$/.test(t)) return null;
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    if (!/^(\d+(\.\d+)?|\.\d+)$/.test(t)) return null;
    var n = parseFloat(t);
    return isFinite(n) && n > 0 ? n : null;
  }

  // 1234.5 -> «1.234,50» (formato venezolano, 2 decimales)
  function formato(n) {
    var s = (Math.round(n * 100 + 1e-9) / 100).toFixed(2).split('.');
    return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + s[1];
  }

  function calcular(monto, tasaCobro, tasaCompra) {
    var siCambiaba = monto / tasaCobro;
    var recibio = monto / tasaCompra;
    var diferencia = siCambiaba - recibio;
    return { siCambiaba: siCambiaba, recibio: recibio, diferencia: diferencia, porcentaje: diferencia / siCambiaba * 100, perdio: tasaCompra > tasaCobro };
  }

  var api = { parsear: parsear, formato: formato, calcular: calcular };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  raiz.FV_BRECHA = api;
  if (typeof document === 'undefined') return;

  var WA = 'https://wa.me/584244125386?text=';
  var WA_FIJO = WA + encodeURIComponent('Hola F&V, quiero calcular cuánto pierdo entre que cobro y cambio.'); // el mismo del aviso sin JS
  function evento(nombre, datos) { if (typeof window.gtag === 'function') window.gtag('event', nombre, datos || {}); }

  /* Parte de navegador (22 dic 2026, encargo de Ricardo): estilo de las calculadoras del kit (.kit-calc): la cifra grande cuenta (KIT.contar) y dos
     barras comparan lo que habría recibido el día del cobro con lo que recibió. Absorbe lo que hacía assets/inicio-brecha.js (ya no se carga).
     Privacidad: los campos no tienen name, el formulario no tiene action (nada va a la URL), la caja lleva data-clarity-mask y la analítica solo
     recibe { perdio: 'si' | 'no' }. El resultado va en el mensaje de WhatsApp (avisado junto al botón; el enlace lleva data-product fijo).
     22 dic 2026 (revisión): el href del botón NO lleva montos (Analytics registra los clics salientes con su URL). Queda fijo con WA_FIJO
     y el mensaje con el resultado se arma solo al hacer clic (preventDefault + window.open). Con Ctrl/Cmd/Mayús o clic medio se abre el
     enlace fijo, sin resultado. */
  function iniciar() {
    var caja = document.querySelector('[data-brecha]');
    if (!caja) return;
    var KIT = window.KIT;
    var q = function (s) { return caja.querySelector(s); };
    var form = q('[data-brecha-form]');
    var sinJs = document.querySelector('[data-brecha-sinjs]');
    var chip = q('[data-brecha-bcv]');
    var eN = q('[data-brecha-n]'), eFrase = q('[data-brecha-frase]'), graf = q('[data-brecha-graf]');
    var eV1 = q('[data-brecha-v1]'), eV2 = q('[data-brecha-v2]'), eF1 = q('[data-brecha-f1]'), eF2 = q('[data-brecha-f2]');
    var cajaWa = q('[data-brecha-wa]'), eWa = q('[data-brecha-wa-a]');
    var campos = { monto: document.getElementById('brecha-monto'), t1: document.getElementById('brecha-t1'), t2: document.getElementById('brecha-t2') };
    var NOMBRES = { monto: 'el monto que cobró', t1: 'la tasa del día en que cobró', t2: 'la tasa del día en que compró los dólares' };
    var FRASE0 = eFrase ? eFrase.textContent : '';
    var calculado = false, mostrado = 0, parar = function () {}, ultimo = null, ultimoMsg = '';

    function error(k, msg) {
      var p = document.getElementById('brecha-' + k + '-err');
      p.textContent = msg || '';
      if (msg) campos[k].setAttribute('aria-invalid', 'true'); else campos[k].removeAttribute('aria-invalid');
    }
    function leer() {
      var v = {}, bueno = true;
      Object.keys(campos).forEach(function (k) {
        var crudo = campos[k].value.trim();
        var n = parsear(crudo);
        if (!crudo) { error(k, 'Escriba ' + NOMBRES[k] + '.'); bueno = false; }
        else if (n === null) { error(k, 'Use solo números mayores que cero (por ejemplo 10.000,50).'); bueno = false; }
        else { error(k, ''); v[k] = n; }
      });
      return bueno ? v : null;
    }
    function limpiar() {
      parar(); mostrado = 0; ultimo = null;
      eN.textContent = formato(0);
      eFrase.textContent = FRASE0;
      eF1.style.width = '0'; eF2.style.width = '0'; eV1.textContent = ''; eV2.textContent = '';
      caja.classList.remove('is-calculado', 'is-sin-perdida');
      cajaWa.hidden = true;
      ultimoMsg = '';
    }

    function pintar(v, animar) {
      var r = calcular(v.monto, v.t1, v.t2);
      ultimo = r;
      var perdida = r.perdio && r.diferencia > 0;
      var dolares = formato(Math.abs(r.diferencia)), pct = formato(Math.abs(r.porcentaje));
      var texto, msg;
      if (perdida) {
        texto = 'Se le fueron ' + dolares + ' dólares (' + pct + ' %) solo por esperar.';
        msg = 'Hola F&V, usé la calculadora de la web: se me fueron ' + dolares + ' dólares (' + pct + ' %) esperando para cambiar. Quiero ordenar eso.';
      } else {
        texto = 'Esta vez no perdió por la tasa. ¿Siempre es así?';
        msg = 'Hola F&V, usé la calculadora de la web y esta vez no perdí por la tasa. Quiero revisar si siempre es así.';
      }
      // la cifra grande cuenta desde lo que mostraba (el texto completo, para lectores de pantalla, está en la frase)
      var hasta = perdida ? r.diferencia : 0;
      parar();
      if (KIT && KIT.contar && animar) parar = KIT.contar(eN, hasta, 700, formato, mostrado);
      else eN.textContent = formato(hasta);
      mostrado = hasta;
      eFrase.textContent = texto;
      // barras: lo que habría recibido el día del cobro contra lo que recibió (la más larga ocupa todo el ancho)
      var max = Math.max(r.siCambiaba, r.recibio);
      eV1.textContent = formato(r.siCambiaba) + ' dólares';
      eV2.textContent = formato(r.recibio) + ' dólares';
      eF1.style.width = (r.siCambiaba / max * 100).toFixed(2) + '%';
      eF2.style.width = (r.recibio / max * 100).toFixed(2) + '%';
      caja.classList.add('is-calculado');
      caja.classList.toggle('is-sin-perdida', !perdida);
      ultimoMsg = msg;
      eWa.href = WA_FIJO; // sin montos en la URL: el resultado se agrega solo al hacer clic (abajo)
      cajaWa.hidden = false;
      return r;
    }

    eWa.addEventListener('click', function (e) {
      evento('inicio_brecha_whatsapp', { perdio: ultimo && ultimo.perdio ? 'si' : 'no' });
      if (!ultimoMsg || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return; // abre el enlace fijo
      e.preventDefault();
      var url = WA + encodeURIComponent(ultimoMsg);
      var w = window.open(url, '_blank');
      if (w) { try { w.opener = null; } catch (x) {} } else location.assign(url);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = leer();
      if (!v) { limpiar(); var mal = form.querySelector('[aria-invalid="true"]'); if (mal) mal.focus(); return; }
      var r = pintar(v, true);
      calculado = true;
      evento('inicio_brecha_calculo', { perdio: r.perdio ? 'si' : 'no' });
    });
    // Después del primer cálculo, el resultado se actualiza solo al cambiar un número válido (sin disparar eventos otra vez)
    form.addEventListener('input', function () {
      if (!calculado) return;
      var n1 = parsear(campos.monto.value), n2 = parsear(campos.t1.value), n3 = parsear(campos.t2.value);
      if (n1 && n2 && n3) { Object.keys(campos).forEach(function (k) { error(k, ''); }); pintar({ monto: n1, t1: n2, t2: n3 }, true); }
      else limpiar();
    });

    // Tasa BCV de hoy (solo si llegó en vivo)
    function tasaBcv(est) {
      if (!est || !est.live || !est.rate) return;
      var f = '';
      try { f = new Date(est.fecha).toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Caracas' }); } catch (x) { f = ''; }
      if (chip) chip.textContent = 'Tasa BCV de hoy: ' + formato(est.rate) + (f ? ' (' + f + ')' : '') + ' · fuente: BCV, consultada vía dolarapi';
      if (!campos.t1.value) campos.t1.value = formato(est.rate);
    }
    if (window.FV_BCV) window.FV_BCV.onChange(tasaBcv);

    limpiar();
    if (sinJs) sinJs.hidden = true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})(typeof window !== 'undefined' ? window : this);
