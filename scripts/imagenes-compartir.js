// M9: imagen de 1200x630 que sale al compartir cada página (WhatsApp, Instagram, LinkedIn). Uso: node scripts/imagenes-compartir.js [clave ...]
// Sin precios a propósito: si cambia un precio, la imagen no queda vieja. Requiere Playwright, como scripts/imagenes-redes.js.
const fs = require('fs'), os = require('os'), path = require('path');
const { pathToFileURL } = require('url');
const RAIZ = path.resolve(__dirname, '..');
const url = r => pathToFileURL(path.join(RAIZ, r)).href;
// clave: [línea, palabra grande, frase]
const PAGINAS = {
  inicio: ['marca', '', 'Estrategia con inteligencia artificial para empresas'],
  nosotros: ['marca', 'Nosotros', 'Un equipo de Valencia que se queda después de entregar'],
  contacto: ['marca', 'Hablemos', 'Diagnóstico gratis de 30 minutos'],
  hexagonal: ['hex', 'Hexagonal', 'Su empresa vista desde 6 lados'],
  consultoria: ['hex', 'Consultoría', 'Su empresa desde 6 lados, para decidir con datos'],
  capacitacion: ['hex', 'Capacitación', 'Su equipo aprende IA con su propio trabajo'],
  triangular: ['tri', 'Triangular', 'Apps, páginas web y cursos para tu negocio'],
  delta: ['tri', 'Delta', 'Todas las apps de tu negocio, hechas para trabajar juntas'],
  cobranza: ['tri', 'Cobranza', 'Cobra lo que te deben cada mes sin perseguir a nadie'],
  logistica: ['tri', 'Logística', 'Cuánto te deja cada viaje'],
  'cont-app': ['tri', 'Cont App', 'Tu contabilidad por WhatsApp. Próximamente'],
  'dist-app': ['tri', 'Dist App', 'Pedidos y cobranza de tu distribuidora. Próximamente'],
  'paginas-web': ['tri', 'Páginas web', 'Tu página web, lista para vender'],
  cursos: ['tri', 'Cursos', 'Aprende a ver tu plata clara y a usar la IA'],
  'finanzas-con-ia': ['tri', 'Finanzas con IA', '3 sábados para ver tu dinero claro'],
};
const HEX = 'M200 30 347 115V285L200 370 53 285V115Z', TRI = 'M200 45 375 348H25Z';
const figura = l => {
  const [a, b] = l === 'tri' ? ['#4ade80', '#a855f7'] : ['#00FFFF', '#FF8C00'];
  const medio = l === 'tri' ? '' : '<stop offset=".5" stop-color="#fff"/>';
  const d = l === 'tri' ? TRI : HEX;
  const radios = l === 'tri' ? 'M200 45V247M375 348 200 247M25 348 200 247' : 'M200 30V200M347 115 200 200M347 285 200 200M200 370V200M53 285 200 200M53 115 200 200';
  return `<svg class="fig" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/>${medio}<stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <path d="${d}" fill="rgba(255,255,255,.05)" stroke="url(#g)" stroke-width="7" stroke-linejoin="round"/><path d="${radios}" stroke="url(#g)" stroke-width="1.5" opacity=".5"/></svg>`;
};
const html = ([l, palabra, frase]) => {
  const [c1, c2] = l === 'tri' ? ['74,222,128', '168,85,247'] : ['0,255,255', '255,140,0'];
  const grad = l === 'tri' ? 'linear-gradient(100deg,#4ade80,#a855f7)' : 'linear-gradient(100deg,#00FFFF,#fff 50%,#FF8C00)';
  return `<!doctype html><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Space+Grotesk:wght@500;700&display=block');
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;position:relative;color:#fff;font-family:'Space Grotesk',sans-serif;
background:radial-gradient(ellipse 55% 75% at 88% 30%,rgba(${c1},.26),transparent 70%),radial-gradient(ellipse 45% 60% at 60% 105%,rgba(${c2},.24),transparent 70%),radial-gradient(ellipse 40% 50% at 0 0,rgba(${c2},.10),transparent 70%),#05070B}
.logo{position:absolute;left:72px;top:58px;display:flex;align-items:center;gap:16px;font-weight:700;font-size:32px}.logo img{height:64px}
.txt{position:absolute;left:72px;bottom:112px;width:690px}
.pal{font-family:Anton,sans-serif;font-size:112px;line-height:1.12;text-transform:uppercase;white-space:nowrap;background:${grad};-webkit-background-clip:text;background-clip:text;color:transparent;display:inline-block;padding-top:.06em}
.fra{font-weight:700;font-size:${palabra ? 46 : 70}px;line-height:1.14;margin-top:14px;text-wrap:balance}
.pie{position:absolute;left:72px;bottom:52px;font-size:25px;color:#cbd5e1}.fig{position:absolute;right:56px;top:132px;width:366px}
</style><div class="logo"><img src="${url('assets/logo-mark-' + (l === 'tri' ? 'tri' : 'hex') + '.png')}">F&amp;V AI Group</div>
<div class="txt">${palabra ? `<div class="pal">${palabra}</div>` : ''}<div class="fra">${frase}</div></div><div class="pie">fvaigroup.com · Valencia, Venezuela</div>${figura(l)}`;
};
async function main() {
  let pw; for (const r of ['playwright-core', 'playwright', path.join(process.env.APPDATA || '', 'npm/node_modules/@playwright/cli/node_modules/playwright-core')]) { try { pw = require(r); break; } catch (e) { /* siguiente */ } }
  if (!pw) throw new Error('No encontré Playwright.');
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  fs.mkdirSync(path.join(RAIZ, 'assets/compartir'), { recursive: true });
  const tmp = path.join(os.tmpdir(), `fv-compartir-${process.pid}.html`);
  for (const k of (process.argv.length > 2 ? process.argv.slice(2) : Object.keys(PAGINAS))) {
    fs.writeFileSync(tmp, html(PAGINAS[k])); await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
    await p.evaluate(async () => { await document.fonts.ready; const w = document.querySelector('.pal'); if (w && w.offsetWidth > 690) w.style.fontSize = Math.floor(112 * 690 / w.offsetWidth) + 'px'; });
    const sal = path.join(RAIZ, 'assets/compartir', k + '.jpg'); await p.screenshot({ path: sal, type: 'jpeg', quality: 86 });
    console.log(k, Math.round(fs.statSync(sal).size / 1024) + ' KB');
  }
  fs.unlinkSync(tmp); await b.close();
}
if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
module.exports = { PAGINAS };
