// Pruebas de las piezas del kit con lógica pura (22 dic 2026, subpáginas de Hexagonal): node tests/kit.test.js
// kit-mapa: qué objetivos se encienden, cuántas casillas encienden cada uno, la lista en español y el resumen con sus plantillas.
// También vigila que las piezas nuevas sean opt-in (solo actúan con su atributo) y que kit-mapa no mande nada a analítica.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const RAIZ = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8').replace(/\r\n/g, '\n');
const MAPA = require('../assets/kit-mapa.js');

let n = 0;
function ok(c, m) { n++; assert.ok(c, m); }
const igual = (a, b, m) => { n++; assert.deepStrictEqual(a, b, m); };

// ---------- kit-mapa: funciones puras ----------
const ORDEN = ['a', 'b', 'c', 'd'];
igual(MAPA.encendidos([], ORDEN), [], 'sin casillas marcadas no se enciende nada');
igual(MAPA.encendidos(['b a'], ORDEN), ['a', 'b'], 'respeta el orden de los objetivos, no el de la casilla');
igual(MAPA.encendidos(['a b', 'b c', ['d']], ORDEN), ['a', 'b', 'c', 'd'], 'une sin repetir (texto o arreglo)');
igual(MAPA.encendidos(['a  z'], ORDEN), ['a'], 'ignora objetivos que no existen y espacios dobles');
igual(MAPA.encendidos(['c a']), ['c', 'a'], 'sin orden: el de aparición');
igual(MAPA.veces(['a b', 'b', 'b b']), { a: 1, b: 3 }, 'veces: cuántas casillas encienden cada objetivo (una casilla cuenta una vez)');
ok(MAPA.unir([]) === '' && MAPA.unir(['A']) === 'A' && MAPA.unir(['A', 'B']) === 'A y B' && MAPA.unir(['A', 'B', 'C']) === 'A, B y C', 'lista en español');
const P = { vacio: 'Nada es obligatorio.', uno: 'Se puede estudiar {n} de {total}: {lista}.', varios: 'Se pueden estudiar {n} de {total}: {lista}.' };
ok(MAPA.frase([], 6, P) === 'Nada es obligatorio.', 'vacío: la frase amable');
ok(MAPA.frase(['Estrategia'], 6, P) === 'Se puede estudiar 1 de 6: Estrategia.', 'uno');
ok(MAPA.frase(['A', 'B', 'C'], 6, P) === 'Se pueden estudiar 3 de 6: A, B y C.', 'varios');
ok(MAPA.frase(['A'], 6, { vacio: 'x', varios: '{n}/{total}' }) === '1/6', 'sin plantilla «uno» usa «varios»');

// ---------- opt-in y privacidad ----------
const js = leer('assets/kit-mapa.js');
ok(!/gtag|KIT\.evento|sendBeacon|fetch\(|XMLHttpRequest|localStorage|sessionStorage|cookie/.test(js.replace(/\/\*[\s\S]*?\*\//g, '')), 'kit-mapa no envía ni guarda la selección');
ok(/querySelectorAll\('\[data-kit-mapa\]'\)/.test(js), 'kit-mapa solo actúa dentro de [data-kit-mapa]');
ok(/addEventListener\('pageshow', pintar\)/.test(js), 'kit-mapa vuelve a pintar al volver atrás (casillas restauradas por el navegador)');
const css = leer('src/tailwind.css');
['kit:mapa', 'kit:copiar', 'kit:tabla'].forEach(b => ok(css.includes('/* ===== ' + b + ' ===== */') && css.includes('/* ===== /' + b + ' ===== */'), 'bloque CSS ' + b));

// kit-copiar: sin JS no se ve (viene con hidden y el CSS respeta [hidden]); no manda el texto copiado a analítica
const cop = leer('assets/kit-copiar.js').replace(/\/\*[\s\S]*?\*\//g, '');
ok(/b\.hidden = false/.test(cop) && /\.kit-copiar\[hidden\] \{ display: none; \}/.test(css), 'kit-copiar: oculto sin JS');
ok(!/gtag|KIT\.evento/.test(cop), 'kit-copiar: no envía el texto a analítica');
ok(/getAttribute\('data-kit-evento'\) \|\| caja\.getAttribute\('data-evento'\)/.test(leer('assets/kit-pestanas.js')), 'kit-pestanas: data-kit-evento opcional; sin él, el data-evento de siempre');
ok(/etq\.textContent = b\.getAttribute\('data-fallo'\) \|\| 'Texto seleccionado: cópielo'/.test(cop), 'kit-copiar: si no se puede copiar, el aviso también se ve en el botón');
// kit-escena: «una sola maqueta en movimiento» solo con el atributo en <main> (las páginas que no lo ponen no cambian)
const esc = leer('assets/kit-escena.js');
ok(/hasAttribute\('data-kit-una-escena'\)/.test(esc) && /if \(una\) sueltas\.push\(\{ c: c, r: 0 \}\); else c\.encender\(\);/.test(esc), 'kit-escena: coordinador opt-in');

console.log('kit.test.js: ' + n + ' comprobaciones OK');
