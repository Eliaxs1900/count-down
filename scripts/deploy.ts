/*!
 * Pleno · scripts/deploy.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Copia dist/ a un servidor con rsync. El destino no está en el código:
 * se pasa en la variable PLENO_DEPLOY (por ejemplo «servidor:/ruta/web/»).
 * Lo publicado son ficheros estáticos: basta un servidor web cualquiera.
 *
 * Uso: PLENO_DEPLOY=servidor:/ruta/web/ node scripts/deploy.ts
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const target = process.env.PLENO_DEPLOY;
if (!target) {
  console.error('Falta PLENO_DEPLOY (por ejemplo: PLENO_DEPLOY=servidor:/ruta/web/ npm run deploy)');
  process.exit(1);
}

execFileSync(process.execPath, [join(root, 'scripts', 'build.ts')], { cwd: root, stdio: 'inherit' });
if (!existsSync(join(root, 'dist', 'index.html'))) {
  console.error('dist/ está vacío: la compilación ha fallado.');
  process.exit(1);
}

execFileSync(
  'rsync',
  // Opciones que entienden tanto rsync como openrsync (el de macOS).
  ['-rlt', '--delete', '--stats', `${join(root, 'dist')}/`, target.endsWith('/') ? target : `${target}/`],
  { stdio: 'inherit' },
);
console.log(`\n✓ Publicado en ${target}`);
