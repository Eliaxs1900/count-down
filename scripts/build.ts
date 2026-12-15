/*!
 * Pleno · scripts/build.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Compila la web en dist/: ficheros estáticos, listos para cualquier
 * alojamiento (no hay servidor de aplicación).
 *   1. Genera los tokens (scripts/tokens.ts).
 *   2. Compila TypeScript con tsc (módulos ES, mapas con el código fuente).
 *   3. Copia HTML, CSS, iconos y manifiesto.
 *   4. Pone la versión y la lista de ficheros en el service worker.
 *
 * Uso: node scripts/build.ts
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = join(root, 'dist');
const run = (args: string[]) => execFileSync(process.execPath, args, { cwd: root, stdio: 'inherit' });

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

export function copyStatic(file?: string) {
  const files = file ? [file] : walk(src);
  for (const f of files) {
    if (extname(f) === '.ts' || f.endsWith('.DS_Store')) continue;
    cpSync(f, join(dist, relative(src, f)));
  }
}

export function stampServiceWorker() {
  const swPath = join(dist, 'sw.js');
  if (!existsSync(swPath)) return;
  const assets = walk(dist)
    .map((f) => relative(dist, f).split(sep).join('/'))
    .filter((f) => f !== 'sw.js' && !f.endsWith('.map') && !f.endsWith('.txt'))
    .sort();
  const hash = createHash('sha256');
  for (const a of assets) hash.update(a).update(readFileSync(join(dist, a)));
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string };
  const version = `${pkg.version}-${hash.digest('hex').slice(0, 10)}`;
  const list = JSON.stringify(['./', ...assets.map((a) => `./${a}`)]);
  const code = readFileSync(swPath, 'utf8').replace("'__VERSION__'", JSON.stringify(version)).replace("['__ASSETS__']", list);
  writeFileSync(swPath, code);
  return { version, count: assets.length };
}

const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc');

if (import.meta.main) {
  const t0 = performance.now();
  rmSync(dist, { recursive: true, force: true });
  run([join(root, 'scripts', 'tokens.ts')]);
  run([tsc, '-p', 'tsconfig.json']);
  run([tsc, '-p', 'tsconfig.sw.json']);
  copyStatic();
  cpSync(join(root, 'LICENSE'), join(dist, 'LICENSE.txt'));
  const sw = stampServiceWorker();
  const bytes = walk(dist)
    .filter((f) => !f.endsWith('.map'))
    .reduce((n, f) => n + statSync(f).size, 0);
  console.log(
    `\n✓ dist/ listo en ${Math.round(performance.now() - t0)} ms · ${(bytes / 1024).toFixed(0)} KB sin mapas · service worker ${sw?.version} (${sw?.count} ficheros)`,
  );
}
