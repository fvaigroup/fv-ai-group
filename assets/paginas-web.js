/* /triangular/paginas-web — precios del encargo y utilidades (window.WEB) para los efectos (assets/paginas-web-<clave>.js, cargados
   con defer DESPUÉS de este). El motor (aparición al bajar, cifras, paralaje, malla fija, tecleo, tasa BCV) es assets/kit.js, que se carga antes (M36).
   Sin JS la página muestra todo su contenido (tablas, 90 funciones, pasos, preguntas y el respaldo estático de cada efecto).
   Con prefers-reduced-motion: sin paralaje, sin conteos, sin apariciones y sin malla animada.

   API (window.WEB):
     WEB.raiz                     <main data-web>
     WEB.reducir                  true con prefers-reduced-motion (mostrar el estado final, sin animar)
     WEB.niveles                  ['basico', 'intermedio', 'avanzado']
     WEB.nombres                  { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado' }
     WEB.precios                  precios EXACTOS del encargo (no inventar otros):
                                    mensual[nivel] = { mes, primer, anual, compra }   (compra = pasar a ser dueño)
                                    propia[nivel]  = { unico, inicio, entrega, mant } (mant = mantenimiento opcional al mes)
                                    modulo = 100 (módulo grande adicional, pago único, solo Avanzado)
     WEB.mensualAl(nivel, n)      acumulado del plan mensual al mes n = primer + mes × (n − 1)   (n ≥ 1)
     WEB.propiaAl(nivel, n, mant) acumulado de Página Propia al mes n = unico (+ mant × n si mant es true)
                                    Ambas: «Cálculo aproximado», sin adicionales ni pago anual (decirlo en pantalla).
     WEB.wa(texto)                URL de WhatsApp (584244125386) con ese mensaje (debe empezar con «Hola F&V»; sin precios)
     WEB.alVer(el, fn, umbral)    fn() una sola vez cuando el elemento entra en pantalla (al instante sin IntersectionObserver)
     WEB.teclear(el, texto, ms, listo)  escribe letra por letra (al instante con reduced-motion); devuelve una función para cancelar
     WEB.tasa(fn)                 fn({ rate, fecha, live }) con la tasa BCV (assets/bcv.js) cuando la haya
     WEB.num(n)                   "$10" · "$2,14" · "$0,71" · "$2.100" (punto de miles, coma decimal, sin decimales si es entero)
     WEB.miles(n, dec?)           "2.100" · "1.234,56" (sin símbolo)
     WEB.bs(n)                    "Bs 1.234,56"
     WEB.contar(el, hasta, ms, fmt?, desde?)  cuenta de «desde» (0) a «hasta» en ms; fmt(v) da el texto (entero por defecto).
                                    Con reduced-motion escribe el valor final al instante. Devuelve una función para cancelar.
     WEB.paralaje(el, v?)         registra una capa de paralaje creada por un efecto (v = fracción; por defecto su data-paralaje).
                                    Las [data-paralaje] que ya están en el HTML las registra el núcleo al cargar. No hace nada con reduced-motion.
     WEB.montar(clave)            el contenedor del efecto: [data-web-hero-escena] (hero), [data-web-formas], [data-web-funciones-ctl],
                                    [data-web-conviene-calc] o [data-web-proceso]. El efecto reemplaza su contenido (el respaldo
                                    estático que hay entre <!-- web:CLAVE:inicio --> y <!-- web:CLAVE:fin -->).
   El marcado común ([data-kit-ve], [data-kit-cuenta], [data-paralaje], .kit-mesh y data-kit-malla-fija) es del kit. */
(function () {
  'use strict';
  var raiz = document.querySelector('[data-web]');
  var KIT = window.KIT;
  if (!raiz || !KIT) return;
  var reducir = KIT.reducir;

  var NIVELES = ['basico', 'intermedio', 'avanzado'];
  var NOMBRES = { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado' };
  var PRECIOS = {
    mensual: {
      basico: { mes: 10, primer: 20, anual: 100, compra: 100 },
      intermedio: { mes: 30, primer: 60, anual: 300, compra: 300 },
      avanzado: { mes: 70, primer: 140, anual: 700, compra: 700 }
    },
    propia: {
      basico: { unico: 100, inicio: 50, entrega: 50, mant: 5 },
      intermedio: { unico: 300, inicio: 150, entrega: 150, mant: 15 },
      avanzado: { unico: 700, inicio: 350, entrega: 350, mant: 35 }
    },
    modulo: 100
  };
  function mensualAl(nivel, n) { var p = PRECIOS.mensual[nivel]; n = Math.max(1, Math.floor(n)); return p.primer + p.mes * (n - 1); }
  function propiaAl(nivel, n, mant) { var p = PRECIOS.propia[nivel]; n = Math.max(0, Math.floor(n)); return p.unico + (mant ? p.mant * n : 0); }

  var MONTAJES = { hero: '[data-web-hero-escena]', formas: '[data-web-formas]', funciones: '[data-web-funciones-ctl]', conviene: '[data-web-conviene-calc]', proceso: '[data-web-proceso]' };
  function montar(clave) { var s = MONTAJES[clave]; return s ? raiz.querySelector(s) : null; }

  window.WEB = {
    raiz: raiz,
    reducir: reducir,
    niveles: NIVELES,
    nombres: NOMBRES,
    precios: PRECIOS,
    mensualAl: mensualAl,
    propiaAl: propiaAl,
    wa: KIT.wa,
    alVer: KIT.alVer,
    teclear: KIT.teclear,
    tasa: KIT.tasa,
    num: KIT.num,
    miles: KIT.miles,
    bs: KIT.bs,
    contar: KIT.contar,
    paralaje: KIT.paralaje,
    montar: montar
  };
})();
