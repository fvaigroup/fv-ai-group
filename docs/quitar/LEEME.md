# Quitar una mejora del camino C

`node scripts/quitar.js M16` quita solo esa mejora en un commit nuevo. Después: `npm run build && npm test` y `git push`. Para arrepentirse: `git revert HEAD`.

- M20, M27, M29, M32, M33 y M34 tienen interruptor: cambia `true` por `false` en `data/mejoras.json`, guarda y sube.
- Los archivos `.patch` de esta carpeta son para las mejoras que comparten líneas con otra (M1, M4, M10, M11, M13, M14, M15, M20, M33). El comando los usa solo.
- M36 (un solo motor para las páginas) es la base de todo lo demás y no se quita sola.
- Cada mejora se probó por separado. Si se quitan varias que comparten líneas, el comando avisa y no modifica nada.
