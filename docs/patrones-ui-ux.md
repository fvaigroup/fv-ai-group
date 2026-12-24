# Patrones de UI y UX de las páginas de referencia

Referencias: **/triangular/cobranza** (`triangular/cobranza.html`, `assets/cobranza*.js`, CSS `.cob-*`) y **/triangular/delta/logistica** (`triangular/delta/logistica.html`, `assets/logistica*.js`, CSS en los bloques `logistica:<clave>` de `src/tailwind.css`, prueba en `tests/logistica.test.js`).

Revisado en el código y en el navegador a 375, 768 y 1280 px (21 dic 2026). Lo que hace buenas a estas dos páginas: **demuestran en vez de describir**. El visitante elige su caso, toca, arrastra, calcula y ve el producto funcionando con datos de ejemplo.

El motor es uno solo desde el 23 dic 2026 (M36): `window.KIT` (`assets/kit.js` + `assets/kit-<efecto>.js`, CSS en los bloques `kit:<clave>`). /triangular/cobranza, /triangular/delta/logistica y /triangular/paginas-web ya no traen copia propia: `window.COB`, `window.LOG` y `window.WEB` solo guardan sus datos y selectores, sus piezas comunes usan `.kit-*` y `[data-kit-ve]`, y lo que hacen distinto está en el bloque `apps:base`. Donde este documento diga `.cob-`, `.log-` o `.web-` seguido de sec, caja, mesh, mancha, velo, vidrio, etq, h2, intro, btn, link, nota, botones, grid o tarjeta, léase `.kit-`.

---

## 1. Estructura

### 1.1 Fórmula de cada sección
- **Qué es:** etiqueta corta en pastilla → H2 que afirma una conclusión («Una sola app. Cambia según tu negocio.», «Todos tus viajes, de un vistazo.») → introducción de 1 o 2 frases → demostración visual → «Ejemplo ilustrativo con datos ficticios.».
- **Problema que resuelve:** el visitante que escanea entiende la idea con solo leer el H2; el que se detiene la ve funcionando.
- **Cómo está hecho:** `.cob-etq` / `.log-etq` (pastilla con ▲ en `::before`), `.cob-h2` / `.log-h2`, `.cob-intro` / `.log-intro`, `.cob-aviso-ej` / `.log-aviso-ej`. En el kit: `.kit-etq`, `.kit-h2`, `.kit-intro`, `.kit-aviso-ej`.
- **Cuándo NO usarlo:** en secciones de dato puro (cifras esenciales: H2 solo para lectores, `sr-only`) y en el cierre (un solo llamado, sin pastilla).

### 1.2 Orden que cuenta una historia
- **Qué es:** promesa (portada) → cifras esenciales → problema («¿Te suena familiar?») → antes y después → cómo funciona → demostraciones → por qué nosotros → calculadora → preguntas → cierre.
- **Problema:** lleva de «¿esto es para mí?» a «¿cuánto me ahorra?» a «¿y si…?» sin saltos. Cada duda se responde antes de pedir el contacto.
- **Cómo:** el orden de los `<section>` de `cobranza.html` (hero, esencial, problema, antes-despues, como-funciona, linea-tiempo, sectores, pasarelas, flujo, funciones, panel, por-que, calculadora, preguntas, demo) y de `logistica.html` (hero, esencial, flota, antes-despues, tablero, viaje, ruta, ganancia, panel, funciones, precios, cierre).
- **Cuándo NO:** en una página de confianza (/nosotros) sobra la calculadora y la venta; se acorta a promesa → cifras → equipo → proceso → razones → dónde estamos → cierre.

### 1.3 Ritmo, alturas y fondos
- **Qué es:** secciones con 5rem de relleno vertical en el celular y 7rem desde 640 px; fondos alternos (transparente y `rgba(13,14,18,.55)`); separador de 1px blanco al 5 %; ancho máximo 80rem con 1,5rem de margen (2rem desde 1024 px).
- **Problema:** el ojo distingue dónde empieza cada idea sin cajas ni líneas gruesas.
- **Cómo:** `.cob-sec` / `.log-sec`, `.log-sec-alt`, `.log-caja`. Kit: `.kit-sec`, `.kit-sec-alt`, `.kit-caja`.
- **Cuándo NO:** una sección con `position: sticky` adentro no puede llevar `overflow: hidden` (rompe el sticky): para esa se usa `.log-sec-libre` (kit: `.kit-sec-libre`).

---

## 2. Interfaz

### 2.1 Portada a dos columnas con una palabra gigante
- **Qué es:** texto a la izquierda (1.1fr) y maqueta viva a la derecha (.9fr); en el celular se apilan. Una sola palabra en mayúsculas con el degradado de la línea (clamp 2.6–6.5rem, Plus Jakarta Sans 800, interlineado 1) y debajo el titular en blanco (clamp 1.4–2.15rem).
- **Problema:** la marca se recuerda (una palabra) y la promesa se entiende (una frase), y la maqueta prueba la promesa en el primer pantallazo.
- **Cómo:** `.log-hero-grid`, `.log-h1 > .log-marca + .log-titular`. Kit: `.kit-hero-grid`, `.kit-h1`, `.kit-marca`, `.kit-titular`.
- **Cuándo NO:** si la palabra es muy larga para 320 px (se permite `overflow-wrap: break-word`, pero conviene una palabra corta).

### 2.2 Tipografía
- **Qué es:** H2 en mayúscula inicial, nunca todo en mayúsculas (clamp 1.75–3rem, 800, interlineado 1.12, espaciado −.02em, `text-wrap: balance`). Etiquetas, botones y cifras en Space Grotesk; texto en Geist 1.125rem / 1.6.
- **Problema:** las frases completas en mayúscula inicial se leen como afirmaciones y no gritan.
- **Cómo:** `.log-h2`, `.log-intro`, `.log-cifra-n`. Kit: `.kit-h2`, `.kit-intro`, `.kit-cifra-n`.
- **Cuándo NO:** las etiquetas en pastilla sí van en mayúsculas (son rótulos, no frases).

### 2.3 Color por línea
- **Qué es:** cada página usa solo el par de su línea: Triangular verde #4ADE80 y morado #A855F7; Hexagonal y marca madre cian #00FFFF y naranja #FF8C00 (siempre con blanco en medio del degradado: cian y naranja mezclados dan verde).
- **Problema:** el visitante sabe en qué línea está sin leerlo.
- **Cómo:** las referencias escriben los colores a mano (`#4ade80` en cada regla). El kit los toma de las variables del sitio `--acento-1-rgb` / `--acento-2-rgb` (`.linea-hex`, `.linea-tri`) y agrega `--k-grad` (degradado del texto y los botones) y `--k-claro` (el tono claro de las etiquetas).
- **Cuándo NO:** el header, el pie y Luci quedan con la marca madre en todas las páginas.
- **Línea por bloque (22 dic 2026, inicio):** `.kit-linea-hex` y `.kit-linea-tri` fijan las variables del kit (`--k1`, `--k2`, `--k-grad`, `--k-btn`, `--k-claro`, `--k-claro-2`) en un bloque suelto, para mostrar una línea dentro de una página que no es de esa línea (la home es de la marca madre y tiene la tarjeta ⬡ y la franja Delta ▲). Con `.kit-linea-tri` la pastilla `.kit-etq` lleva un triángulo en vez del hexágono. Verde y morado solo dentro de un `.kit-linea-tri`.

### 2.4 Fondo «mesh»
- **Qué es:** dos o tres manchas grandes (34–50vmax) desenfocadas (`blur(70px)`) con los colores de la línea, que flotan en 18, 22 y 26 s (`translate` 4 % / 6 %, alternado). En secciones internas, versión suave (opacidad .28).
- **Problema:** da profundidad y color de línea sin imágenes pesadas.
- **Cómo:** `.log-mesh > .log-mancha-1/2/3` + `.log-velo` (degradado al negro abajo). Se pausa fuera de pantalla (`.is-pausa`, IntersectionObserver en `logistica.js`). Kit: `.kit-mesh`, `.kit-mancha-1/2/3`, `.kit-mesh-suave`, `.kit-velo`.
- **Cuándo NO:** en más de una sección seguida (cansa y cuesta pintar en el celular). Con movimiento reducido las manchas quedan quietas.
- **Versión liviana (22 dic 2026, inicio):** `.kit-mesh-liviana` quita el `filter: blur()` y el `will-change` de las manchas; el difuminado sale del propio `radial-gradient` (paradas intermedias al 38 % y 68 %). Se ve casi igual y no obliga a desenfocar en cada cuadro. Combina con `.kit-mesh-suave`. En la home: portada, manifiesto y cierre (sin la mancha del medio, `.kit-mancha-3`, por pedido de Ricardo).

### 2.5 Vidrio
- **Qué es:** degradado blanco 9 % → 3 %, borde blanco 13 %, radio 1.25rem, `backdrop-filter: blur(18px) saturate(150%)`, brillo interno arriba (`inset 0 1px 0`) y sombra `0 20px 50px rgba(0,0,0,.35)`.
- **Cómo:** `.cob-vidrio`, `.log-vidrio`. Kit: `.kit-vidrio`.
- **Cuándo NO:** dentro de otro vidrio (se duplica el desenfoque): las piezas internas usan fondos planos `rgba(255,255,255,.05)`. Tampoco sobre un fondo liso (sin malla ni imagen detrás): el desenfoque no se ve y se recalcula en cada cuadro del scroll. En la home se quita el `backdrop-filter` de `.kit-vidrio` dentro de `.ini-k` y `.ini-esencial` (22 dic 2026).

### 2.6 Botones y estados
- **Qué es:** botón principal con el degradado de la línea, 52px de alto, texto oscuro, sube 2px con el mouse y baja a escala .97 al presionar; foco con contorno blanco de 2px. El secundario es un **enlace subrayado** del color de la línea (44px de alto), no otro botón que compita.
- **Cómo:** `.log-btn`, `.log-link`, `.log-btn-sec` (solo dentro de tarjetas de precio). Kit: `.kit-btn`, `.kit-link`, `.kit-btn-sec`.
- **Cuándo NO:** dos botones llenos juntos.

### 2.7 Curva de movimiento
- **Qué es:** `cubic-bezier(.23, 1, .32, 1)` en entradas, botones y cambios de estado; 0,2 s en botones, 0,45–0,7 s en apariciones.
- **Cuándo NO:** animaciones continuas (manchas, flotar): `ease-in-out`.

---

## 3. Experiencia

### 3.1 Un selector que personaliza toda la página
- **Qué es:** «¿Qué negocio tienes?» (Cobranza, 5 sectores) o «Elige tu flota» (Logística, 6 flotas). Cambia textos (`data-k`), la lista de problemas, los nombres de ejemplo de cada maqueta y el mensaje de WhatsApp de los botones.
- **Problema:** el visitante se ve a sí mismo en cada maqueta («miembros», «propietarios», «socios»).
- **Cómo:** `cobranza.js` (`S` con los textos de cada sector; botones con `aria-pressed`; `COB.alCambiar(fn)`), `logistica.js` (radiogroup con flechas, Inicio y Fin; `LOG.alCambiar`). Kit: `KIT.selector({ opciones, inicial, evento })` con `[data-kit-sel]`, `[data-k]`, `[data-kit-lista]`, `[data-kit-wa]`, `[data-ej]` y `KIT.alCambiar`.
- **Cuándo NO:** en una página de confianza (/nosotros) o cuando las opciones no cambian nada visible.

### 3.2 Cifras esenciales que cuentan
- **Qué es:** 4 tarjetas con una cifra grande en degradado que cuenta de 0 al valor al entrar en pantalla; el HTML ya trae el valor final y un texto para lectores (`sr-only`).
- **Cómo:** `[data-log-cuenta]`, `LOG.contar`. Kit: `[data-kit-cuenta]`, `KIT.contar`.
- **Cuándo NO:** con cifras inventadas o que no se puedan sostener.

### 3.3 Comparador «Antes / Con» que se arrastra
- **Qué es:** dos capas superpuestas recortadas con `clip-path` hasta una barra; la primera vez que se ve, la barra se mueve sola 50 → 30 → 70 → 50 como pista. Un `<input type="range">` invisible encima da el teclado y el lector de pantalla (`aria-valuetext`).
- **Problema:** el contraste entre el caos y el orden se siente, no se lee.
- **Cómo:** `cobranza-antes.js`, `logistica-antes.js` (arrastre con pointer events y `touch-action: pan-y`; un toque corto salta a ese punto; pausa fuera de pantalla). Sin JS: las dos capas una debajo de la otra o dos tarjetas de texto (`.log-dos`). Kit: `kit-antes.js` con `[data-kit-antes]`.
- **Cuándo NO:** si el «después» no es una pantalla real del servicio.

### 3.4 Línea de tiempo con pantalla fija
- **Qué es:** en escritorio (≥1024 px y ≥640 px de alto) los pasos van a la izquierda y un teléfono *sticky* a la derecha cambia de pantalla según el paso que pasa la mitad de la ventana; en el celular, una lista normal con la pantalla de cada paso debajo.
- **Cómo:** `logistica-viaje.js` (`.is-fijo`, copia las pantallas a capas; solo escucha el scroll con la sección en pantalla), `cobranza-tiempo.js`. Kit: `kit-tiempo.js` con `[data-kit-tiempo]`; el aparato puede ser teléfono, documento o portátil (`.kit-tiempo-doc`).
- **Cuándo NO:** con menos de 3 pasos o pasos sin pantalla propia.

### 3.5 Consola que teclea
- **Qué es:** un cálculo que se escribe línea por línea (`COB.teclear`), con la tasa BCV en vivo.
- **Cuándo NO:** cuando no hay un cálculo que explicar.

### 3.6 Tablero que se mueve solo
- **Qué es:** kanban (Programado → En ruta → Entregado → Cobrado) cuyas tarjetas avanzan solas con FLIP; panel con pestañas, barras que crecen y cifras que cuentan.
- **Cómo:** `logistica-tablero.js`, `logistica-panel.js`, `cobranza-panel.js`. Kit: `kit-tablero.js` (`[data-kit-tablero]`) y `kit-pestanas.js` (`[role=tablist]`).

### 3.7 Calculadora con los números del visitante
- **Qué es:** entradas nativas (range, radios, checkbox), resultado grande que cuenta, explicación en una frase, rótulo de «cálculo aproximado» y el resultado copiado al mensaje de WhatsApp.
- **Cómo:** `cobranza-calc.js`, `logistica-calc.js` (la fórmula es una función pura exportada con `module.exports` y probada en `tests/logistica.test.js`). Kit: `hexagonal-calc.js` y `triangular-calc.js` siguen ese mismo patrón y tienen su prueba.
- **Cuándo NO:** si la fórmula no está respaldada por precios o datos publicados.

### 3.8 Reducción de dudas y camino al contacto
- **Qué es:** preguntas frecuentes en `<details>` (acordeón nativo, foco visible, «+» que gira); nota de horario bajo el botón («Respondemos el mismo día…»); cierre con un solo llamado a la acción.
- **Cómo:** `.cob-faq`; kit: `.kit-faq`.
- **Figura de la línea:** cada pregunta lleva a la izquierda un hexágono (cian → blanco → naranja; al abrir gira 30° y se enciende en naranja) o, dentro de `.linea-tri`, un triángulo (verde → morado; gira 180° y se enciende en morado). La pone sola el bloque `kit:figura-preguntas` de `src/tailwind.css` en `.kit-faq`, `.web-faq` y `.x-faq`; un acordeón suelto usa la clase `.preg`. No copiar reglas por página. `tests/preguntas.test.js` recorre todas las páginas con preguntas.

### 3.9 Tasa BCV en vivo
- **Qué es:** los montos en bolívares de las maquetas se calculan con la tasa del día (`assets/bcv.js` → `FV_BCV.onChange`) y solo se muestran si la tasa llegó en vivo.
- **Cómo:** `COB.tasa(fn)`, `LOG.tasa(fn)`; kit: `KIT.tasa(fn)`.

### 3.10 Pestañas que abre otra pieza de la página (kit, 22 dic 2026)
- **Qué es:** las pestañas de `kit-pestanas.js` se pueden elegir desde el JS de la página, no solo con clic o teclado. Ejemplo: en /hexagonal/consultoria la preocupación elegida en la portada abre primero el lado del hexágono que le corresponde en «Así se ve un hallazgo».
- **Cómo:** `KIT.pestanas(caja).elegir(x, usuario)` con `x` = índice, `id` del botón o su `data-pestana`; `usuario` en `false` (por defecto) no manda el evento de medición ni anima la entrada, y no mueve el foco. `KIT.pestanas(caja).actual()` devuelve la pestaña elegida. Típico: dentro de `KIT.alCambiar(function (id) { KIT.pestanas(caja).elegir(LADO[id]); })`.
- **Marcado:** el mismo de siempre (`[data-kit-pestanas][data-evento]`, `[role=tablist]`, `button[role=tab][aria-controls][data-pestana]`, `[role=tabpanel]`). En páginas nuevas, `data-kit-evento` en vez de `data-evento`: así el evento sale una sola vez, al cambiar de pestaña (con `data-evento` también lo envía `medicion.js` con cualquier clic dentro del contenedor).
- **Cuándo NO:** para cambiar la pestaña mientras el visitante la está leyendo (solo al cambiar una opción de más arriba), ni para rotarlas solas.

### 3.11 Casillas que encienden objetivos (`kit-mapa`, 22 dic 2026)
- **Qué es:** el visitante marca lo que tiene (casillas nativas) y se encienden las piezas que eso permite (lados de un hexágono, columnas, tarjetas), con un resumen en texto que se anuncia. Ejemplo: «¿Qué tiene a la mano?» de /hexagonal/consultoria (información → lados que se pueden estudiar).
- **Problema:** el visitante ve que puede empezar con lo que ya tiene; nada le pide subir archivos ni datos.
- **Cómo:** `assets/kit-mapa.js` (defer, después de `kit.js`) y CSS `kit:mapa`. Funciones puras exportadas en node (`encendidos`, `veces`, `unir`, `frase`; prueba en `tests/kit.test.js`); la tabla propia de cada página (qué enciende cada casilla) va en el HTML y se prueba en la prueba de la página.
- **Marcado mínimo:**
  ```html
  <div class="kit-mapa" data-kit-mapa>
    <fieldset class="kit-mapa-casillas kit-opciones-js"><legend>Marque lo que tiene</legend>
      <label class="kit-check"><input type="checkbox" value="ventas" data-kit-enciende="numeros clientes"> Ventas por producto y cliente</label> …
    </fieldset>
    <svg aria-hidden="true"> <path data-kit-objetivo="numeros" data-nombre="Números y control" …/> … </svg>
    <p class="kit-mapa-res" data-kit-mapa-res aria-live="polite" data-vacio="Nada es obligatorio. Empezamos con lo que tenga."
       data-uno="Con eso se puede estudiar {n} de {total} lados: {lista}." data-varios="Con eso se pueden estudiar {n} de {total} lados: {lista}.">Nada es obligatorio. Empezamos con lo que tenga.</p>
  </div>
  ```
  Objetivo encendido: `.is-on` y `data-veces="2"` (cada página decide cómo se ve). Contenedor: `.kit-mapa-js` con JS e `.is-vacio` sin casillas marcadas. Sin JS: la página oculta las casillas (`.kit-opciones-js`) y muestra la tabla en texto.
- **Eventos:** ninguno de medición: la pieza **nunca** manda la selección a analítica ni la guarda. Emite el evento DOM `kit:mapa` (`detail = { marcadas, objetivos, nombres }`) para que la página arme, si quiere, su mensaje de WhatsApp (en un enlace sin `data-kit-wa`, avisando junto al botón que la lista va en el mensaje). `KIT.mapa(caja)` → `{ marcadas(), objetivos(), limpiar() }`.
- **Cuándo NO:** si marcar no cambia nada visible, o si la selección es un dato sensible que el visitante no esperaría ver en un mensaje.

### 3.12 Botón «Copiar» (`kit-copiar`, 22 dic 2026)
- **Qué es:** un botón para llevarse un texto de la página (la petición bien hecha a la IA de /hexagonal/capacitacion), con confirmación visible («Copiado ✓», 2,2 s) y anunciada (región `aria-live` propia). Generaliza el de `contacto.js` (teléfono y correo), que no se tocó.
- **Cómo:** `assets/kit-copiar.js` (defer, después de `kit.js`) y CSS `kit:copiar`. Portapapeles con respaldo `execCommand`; si los dos fallan, deja el texto seleccionado y avisa que lo copie a mano.
- **Marcado mínimo:** `<p id="peticion-buena">…</p>` + `<button type="button" class="kit-copiar" data-kit-copiar="#peticion-buena" data-evento="<pagina>_copiar" data-anuncio="Petición copiada." hidden><span data-kit-copiar-txt>Copiar</span></button>`. También `data-kit-copiar-texto="…"` (texto fijo) y `data-copiado` (rótulo de confirmación). Viene con `hidden`: sin JS no se ve y el texto se selecciona a mano.
- **Eventos:** el `data-evento` del botón lo manda `assets/medicion.js` como cualquier clic (sin el texto copiado); la pieza no manda nada. Evento DOM `kit:copiado`.
- **Cuándo NO:** para copiar datos del visitante ni textos largos que no se vayan a pegar en otro lado.

### 3.13 Tabla que en el celular se vuelve tarjetas (`kit-tabla`, 22 dic 2026)
- **Qué es:** comparación de opciones (personas, duración, lugar, para quién) en una tabla desde 768 px y en tarjetas en el celular, con la opción recomendada resaltada. Ejemplo: «Los cinco formatos» de /hexagonal/capacitacion. La `.web-tabla` de /triangular/paginas-web, en cambio, se desplaza de lado.
- **Cómo:** solo CSS (`kit:tabla`). La página pone o quita `.is-recomendado` en la fila desde su JS (p. ej. cuando el recomendador decide).
- **Marcado mínimo:**
  ```html
  <div class="kit-tabla-caja">
    <table class="kit-tabla"><caption>…</caption>
      <thead><tr><th scope="col">Formato</th><th scope="col">Personas</th>…</tr></thead>
      <tbody><tr data-formato="masterclass"><th scope="row">Masterclass privada<span class="kit-tabla-marca">Recomendado para usted</span></th>
        <td data-l="Personas">Hasta 8</td>… <td data-l="Contacto"><a class="kit-link" href="…" data-evento="…">Preguntar por WhatsApp</a></td></tr></tbody>
    </table>
  </div>
  ```
  Cada `<td>` lleva `data-l` (su rótulo en la tarjeta). La marca solo se ve (y se lee) en la fila `.is-recomendado`.
- **Eventos:** ninguno propio; los enlaces de cada fila llevan su `data-evento`, `data-cta` y `data-product`.
- **Cuándo NO:** con más de 5 o 6 columnas (en escritorio no cabe sin desplazar) o si las filas no se comparan entre sí.

### 3.14 Una sola maqueta en movimiento (`data-kit-una-escena`, 22 dic 2026)
- **Qué es:** cuando una página tiene varias maquetas por pasos (`[data-kit-escena]`), solo corre la que más se ve (con al menos la mitad en pantalla); las demás esperan en su paso y siguen cuando vuelven a ser la principal. Es el coordinador que tenía `delta.js`, llevado al kit como opción.
- **Cómo:** `<main id="main-content" class="kit linea-hex" data-kit data-kit-una-escena>`; lo hace `assets/kit-escena.js`. Sin el atributo, cada escena corre sola como antes (las páginas que ya usan el kit no cambian; /triangular/delta conserva su propio coordinador). Con movimiento reducido no hace falta: todas quedan en su estado final.
- **Marcado:** ninguno extra en las escenas. Las de un `[data-kit-escena-grupo]` no entran (el grupo ya corre una sola a la vez): en una página con `data-kit-una-escena`, mejor escenas sueltas.
- **Eventos:** ninguno (sigue `kit:paso` en cada escena).
- **Cuándo NO:** si la página tiene una sola escena (no hace nada) o si dos maquetas cuentan juntas la misma historia (entonces van en un grupo).

### 3.15 Luciérnaga que arranca con el primer gesto (`data-kit-vuelo-diferido`, 22 dic 2026)
- **Qué es:** el primer armado del recorrido de la luciérnaga (`assets/kit-vuelo.js`: mide las secciones y calcula cientos de puntos del trazo) es la tarea más larga del arranque en el celular. Con este atributo espera al primer gesto del visitante (scroll, toque, puntero o tecla) o a 8 s después de «load», como la analítica; mientras tanto la luciérnaga no se ve.
- **Cómo:** `<svg class="kit-vuelo" data-kit-vuelo data-kit-vuelo-diferido aria-hidden="true" …>`. Sin el atributo, todo sigue como antes (arma al terminar la carga).
- **Eventos:** ninguno.
- **Dónde:** /hexagonal/consultoria y /hexagonal/capacitacion (Lighthouse móvil: el tiempo de bloqueo bajaba sobre todo por esto).
- **Cuándo NO:** si la luciérnaga tiene que verse en la portada desde el primer segundo (p. ej. cuando la página la presenta).

---

## 4. Creatividad: maquetas vivas y qué comunica cada una

| Maqueta | Dónde | Qué comunica |
|---|---|---|
| Teléfono que cobra solo (recordatorio → pasarela → pago → recibo) | Cobranza, portada | «Cobras sin escribir un mensaje» |
| Título que se descifra | portadas de ambas | marca tecnológica, una sola vez al cargar |
| Carnet QR que voltea | Cobranza, portada | el acceso del miembro sale del mismo pago |
| Chat de WhatsApp | Cobranza, cómo funciona | cómo lo vive el cliente |
| Partículas de pago | Cobranza, flujo | el dinero llega solo a tu cuenta |
| App del chofer en bucle | Logística, portada | el viaje se registra desde el teléfono |
| Kanban que avanza | Logística, tablero | ves en qué va cada viaje sin llamar |
| Mapa sin señal | Logística, ruta | funciona en la carretera |
| Consola de ganancia | Logística, ganancia | cuánto te deja cada viaje |

Regla de las dos: cada animación explica algo; todo dato de ejemplo vive dentro de una maqueta rotulada «Ejemplo ilustrativo» y lo escribe el JS.

---

## 5. Infraestructura

- **Marco de la página (21 dic 2026):** `assets/kit-marco.js` reúne el botón de subir, la barra de progreso, la barra de carga entre páginas y la estela del cursor (el mismo código que traen `contacto.js` y `delta.js`, que no se tocaron). Lo usa /triangular/cursos; las páginas nuevas lo cargan con defer después de `kit.js` en vez de copiar ese código.
- **Núcleo + un archivo por efecto:** `cobranza.js` / `logistica.js` crean `window.COB` / `window.LOG` (raíz, `reducir`, `alCambiar`, `alVer`, `teclear`, `contar`, `tasa`, formatos). Cada efecto es `assets/<pagina>-<clave>.js` con `defer` después del núcleo. Kit: `window.KIT` en `assets/kit.js` y `assets/kit-<efecto>.js`.
- **Mejora progresiva:** sin JS se lee todo (las maquetas tienen respaldo de texto o quedan `hidden`); la clase `.cob-js` / `.log-js` (kit: `.kit-js`) activa las apariciones.
- **Siempre animado (decisión de Ricardo, 24 dic 2026):** el sitio muestra todas las animaciones aunque el equipo pida «reducir movimiento». Se controla solo con `"SIEMPRE_ANIMADO"` en `data/mejoras.json` (`false` = se respeta la opción del equipo). Lo aplica `scripts/movimiento.js` en el build; no se edita regla por regla.
  - Se siguen escribiendo las reglas `@media (prefers-reduced-motion: reduce)` con su estado final: son las que valen con el interruptor en `false`.
  - Los scripts preguntan con `fvReducir()` (o `KIT.reducir` / `KIT.reducido()`), nunca con `matchMedia`. La función la escribe el build al inicio del `<head>`.
  - Nada destella más de 3 veces por segundo, con el interruptor en cualquier posición.
- **Pausas:** IntersectionObserver + `visibilitychange`: nada corre fuera de pantalla ni con la pestaña oculta.
- **Cifras ficticias:** solo las escribe el JS, dentro de maquetas rotuladas; el HTML no las trae (las pruebas de precios lo vigilan).

**Cuándo NO** crear un efecto nuevo: si un efecto del kit ya lo hace con otra configuración.

---

## 6. Visibilidad

- **Jerarquía:** un H1 por página (palabra gigante + titular dentro del mismo H1), H2 por sección, H3 en tarjetas; las cifras grandes llevan `aria-hidden` y su versión `sr-only`.
- **SEO:** título y descripción propios, `canonical`, Open Graph, JSON-LD acorde al contenido visible (FAQPage solo si las preguntas están en la página).
- **Accesibilidad:** todo con teclado (radiogroup y pestañas con flechas, Inicio y Fin), foco visible, objetivos de 44 px, maquetas `aria-hidden` con su resumen `sr-only`, comparador con `input range`, contraste AA (`#cbd5e1` y `#94a3b8` sobre negro).
- **Medición:** `data-evento` en cada enlace y botón, `data-cta` (dónde está), `data-product` (qué producto); `gtag('event', '<pagina>_sector' | '<pagina>_flota')` al usar el selector. Lo envía `assets/medicion.js`.
