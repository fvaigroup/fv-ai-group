/* Quita una mejora del camino C sin tocar las demás:   node scripts/quitar.js M16
   Hace un commit nuevo en la rama actual (no sube nada). Para arrepentirse: git revert HEAD.
   Casi todas se quitan con git revert de su commit. Las que comparten líneas con otra mejora usan el parche ya probado de docs/quitar/.
   M20, M27, M29, M32, M33 y M34 también se apagan sin quitar nada: true -> false en data/mejoras.json (M34 ya está en false).
   SIEMPRE_ANIMADO, en el mismo archivo, no es una mejora MNN: solo se apaga con false. */
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), m = (process.argv[2] || '').toUpperCase();
const git = (...a) => spawnSync('git', a, { cwd: raiz, encoding: 'utf8' });
const fin = t => { console.error(t); process.exit(1); };
if (!/^M\d+$/.test(m)) fin('Uso: node scripts/quitar.js M16');
if (m === 'M36') fin('M36 es la base de todas las demás: no se quita sola. Para volver a todo lo anterior, usa la rama main o la etiqueta antes-camino-c.');
if (git('status', '--porcelain').stdout.trim()) fin('Hay cambios sin guardar. Haz commit primero y vuelve a correrlo.');
const inicio = git('rev-parse', 'HEAD').stdout.trim();
const log = git('log', '--format=%h %s', 'antes-camino-c..HEAD').stdout.split('\n').filter(l => new RegExp('[ "]' + m + ':').test(l));
if (log[0] && new RegExp('^\\w+ ' + m + ': se quita').test(log[0])) fin(m + ' ya se quitó.');
const commits = log.filter(l => new RegExp('^\\w+ ' + m + ':').test(l) && !l.includes('se quita')).map(l => l.split(' ')[0]);
if (!commits.length) fin('No encuentro commits de ' + m + '.');
const parche = 'docs/quitar/' + m + '.patch';
let r;
if (fs.existsSync(path.join(raiz, parche))) r = git('apply', '--3way', '--index', parche);
else r = git('revert', '--no-commit', ...commits);
if (r.status !== 0) {
  git('revert', '--quit'); git('reset', '--hard', inicio); // el árbol estaba limpio: solo se descarta este intento
  fin(m + ' choca con otra mejora que ya se quitó o cambió. No se modificó nada.\n' + r.stderr);
}
r = git('commit', '-m', m + ': se quita');
if (r.status !== 0) fin(r.stderr || r.stdout);
console.log(m + ' quitada en un commit nuevo. Ahora: npm run build && npm test, y si todo está bien, git push.\nPara arrepentirse: git revert HEAD');
