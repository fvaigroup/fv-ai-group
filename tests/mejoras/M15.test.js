// M15: el recorte de estilos por página no toca lo que la página usa.
const { recortar } = require('../../scripts/css-por-pagina.js');
const css = '@charset "utf-8";.a{b:c}.log-x,.kit-y{d:e}.log-z .kit-y{f:g}@media (min-width:9px){.log-q{h:i}.kit-w{j:k}}.kit-n:not(.log-r){l:m}@media print{.log-s{n:o}}';
const espera = '@charset "utf-8";.a{b:c}.kit-y{d:e}@media (min-width:9px){.kit-w{j:k}}.kit-n:not(.log-r){l:m}';
if (recortar(css, ['log']) !== espera) { console.error('FALLA M15: ' + recortar(css, ['log'])); process.exitCode = 1; }
const h = require('fs').readFileSync(require('path').join(__dirname, '../../assets/luci.js'), 'utf8');
if (/logo-mark-hex\.png/.test(h)) { console.error('FALLA M15: Luci carga la imagen pesada'); process.exitCode = 1; }
