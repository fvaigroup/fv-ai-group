/* /nosotros — datos de ejemplo de las maquetas (window.KIT, assets/kit.js). Se carga con defer DESPUÉS del kit.
   Nombres ficticios: solo los escribe este archivo, dentro de maquetas rotuladas «Ejemplo ilustrativo».
   Textos redactados para esta página: conviene revisarlos. */
(function () {
  'use strict';
  var KIT = window.KIT;
  if (!KIT || !KIT.raiz) return;
  KIT.ejemplos({
    cliente: 'Empresa Ejemplo',
    // línea de tiempo (portátil)
    d1: 'Costos y sistemas', d2: 'Marca y ventas',
    i1: 'Conciliación automática', i2: 'Panel de ventas', i3: 'Asistente de IA',
    s1: 'Ajuste del reporte semanal', s2: 'Capacitación del equipo',
    // antes y después: proveedores ficticios
    prov1: 'Agencia de diseño', prov2: 'Programador externo', prov3: 'Proveedor de software'
  });
})();
