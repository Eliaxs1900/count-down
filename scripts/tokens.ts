/*!
 * Pleno · scripts/tokens.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Lee design/tokens.json (DTCG 2025.10), comprueba que cada color de la
 * paleta cumple las reglas y genera, desde esa única fuente:
 *   src/core/tokens.gen.ts             → la web (TypeScript)
 *   src/styles/tokens.css              → la web (CSS)
 *   design/build/tokens.css            → cualquier otra web
 *   design/build/ios/PlenoTokens.swift → iOS (SwiftUI)
 *   design/build/android/PlenoTokens.kt → Android (Jetpack Compose)
 *
 * Uso: node scripts/tokens.ts   (Node ≥ 24 ejecuta TypeScript sin compilar)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrastOnBlack, hexToRgb, rgbToOklch, toCssOklch } from '../src/core/color.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');
const write = (p: string, s: string) => {
  mkdirSync(dirname(join(root, p)), { recursive: true });
  writeFileSync(join(root, p), s);
  console.log(`  ✓ ${p}`);
};

type Json = Record<string, unknown>;
interface Token {
  path: string[];
  type: string;
  value: unknown;
  ext?: Json;
}

/** Recorre el árbol DTCG y hereda $type de los grupos. */
function flatten(node: Json, path: string[] = [], inherited = ''): Token[] {
  const type = typeof node.$type === 'string' ? node.$type : inherited;
  if ('$value' in node) {
    const tok: Token = { path, type, value: node.$value };
    if (node.$extensions) tok.ext = node.$extensions as Json;
    return [tok];
  }
  return Object.entries(node)
    .filter(([k]) => !k.startsWith('$'))
    .flatMap(([k, v]) => flatten(v as Json, [...path, k], type));
}

const tokens = JSON.parse(read('design/tokens.json')) as Json;
const all = flatten(tokens);
const get = (...p: string[]) => {
  const t = all.find((x) => x.path.join('.') === p.join('.'));
  if (!t) throw new Error(`Falta el token ${p.join('.')}`);
  return t;
};
const hexOf = (t: Token) => (t.value as { hex: string }).hex;
const num = (t: Token) =>
  typeof t.value === 'number' ? t.value : (t.value as { value: number }).value;
const bezier = (t: Token) => t.value as [number, number, number, number];
const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const pascal = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ── Reglas y validación de la paleta ────────────────────────────────────────
const rules = {
  minContrastOnBlack: num(get('rules', 'minContrastOnBlack')),
  lightnessMin: num(get('rules', 'customLightnessMin')),
  lightnessMax: num(get('rules', 'customLightnessMax')),
  chromaMax: num(get('rules', 'customChromaMax')),
  endingRatio: num(get('rules', 'endingSoonRatio')),
  endingMin: num(get('rules', 'endingSoonMin')),
  endingMax: num(get('rules', 'endingSoonMax')),
  alarmMax: num(get('rules', 'alarmMax')),
  scaleMin: num(get('rules', 'scaleMin')),
  scaleDefault: num(get('rules', 'scaleDefault')),
  scaleMax: num(get('rules', 'scaleMax')),
};

const palette = all
  .filter((t) => t.path[0] === 'palette')
  .map((t) => {
    const id = t.path[1]!;
    const hex = hexOf(t);
    const name = ((t.ext?.['app.pleno'] as Json | undefined)?.name ?? {}) as { es: string; en: string };
    const rgb = hexToRgb(hex);
    return { id, hex, name, oklch: rgbToOklch(rgb), contrast: contrastOnBlack(rgb) };
  });

console.log('Paleta (contraste con el negro, mínimo %s:1):', rules.minContrastOnBlack);
const bad = palette.filter((p) => p.contrast < rules.minContrastOnBlack);
for (const p of palette) {
  console.log(`  ${p.contrast >= rules.minContrastOnBlack ? '✓' : '✗'} ${p.id.padEnd(10)} ${p.hex}  ${p.contrast.toFixed(2)}:1`);
}
if (bad.length) {
  console.error(`\n✗ ${bad.length} color(es) no cumplen la regla de contraste.`);
  process.exit(1);
}

const banner = (c: string) =>
  `${c} Generado por scripts/tokens.ts desde design/tokens.json. No lo edites a mano.\n${c} © 2026 Elías Martín. Todos los derechos reservados (ver LICENSE).\n`;

// ── TypeScript ──────────────────────────────────────────────────────────────
const motion = {
  fast: num(get('motion', 'fast')),
  base: num(get('motion', 'base')),
  slow: num(get('motion', 'slow')),
  expand: num(get('motion', 'expand')),
};

write(
  'src/core/tokens.gen.ts',
  `${banner('//')}
export interface PaletteColor {
  readonly id: string;
  readonly hex: string;
  readonly oklch: readonly [number, number, number];
  readonly name: { readonly es: string; readonly en: string };
}

export const PALETTE: readonly PaletteColor[] = ${JSON.stringify(
    palette.map(({ id, hex, oklch, name }) => ({ id, hex, oklch: oklch.map((v) => +v.toFixed(5)), name })),
    null,
    2,
  )};

export const RULES = ${JSON.stringify(rules, null, 2)} as const;

export const MOTION = ${JSON.stringify(motion, null, 2)} as const;
`,
);

// ── CSS ─────────────────────────────────────────────────────────────────────
const light = all.filter((t) => t.path[0] === 'color' && t.path[1] === 'light');
const css: string[] = [];
css.push(banner('/*').replaceAll('\n/*', '\n *').replace(/\n$/, '\n */\n').replace('/* Generado', '/*\n * Generado'));
css.push('@layer tokens {\n  :root {\n    color-scheme: light dark;');
for (const t of light) {
  const key = t.path[2]!;
  const dark = get('color', 'dark', key);
  css.push(`    --${kebab(key)}: light-dark(${hexOf(t)}, ${hexOf(dark)});`);
}
css.push(`    --timer-ink: ${hexOf(get('color', 'timer', 'ink'))};`);
css.push(`    --timer-black: ${hexOf(get('color', 'timer', 'black'))};`);
for (const p of palette) css.push(`    --palette-${p.id}: ${toCssOklch(p.oklch)}; /* ${p.hex} */`);
for (const group of ['radius', 'space', 'size'] as const) {
  for (const t of all.filter((x) => x.path[0] === group)) {
    css.push(`    --${group}-${kebab(t.path[1]!)}: ${num(t)}px;`);
  }
}
for (const t of all.filter((x) => x.path[0] === 'font' && x.path[1] === 'size')) {
  css.push(`    --font-size-${kebab(t.path[2]!)}: ${num(t)}px;`);
}
const fam = (t: Token) => (t.value as string[]).map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ');
css.push(`    --font-family: ${fam(get('font', 'family'))};`);
css.push(`    --font-display: ${fam(get('font', 'display'))};`);
for (const w of ['Regular', 'Medium', 'Semibold', 'Bold']) css.push(`    --font-weight-${w.toLowerCase()}: ${num(get('font', `weight${w}`))};`);
css.push(`    --digits-weight: ${num(get('font', 'digitsWeight'))};`);
css.push(`    --digits-tracking: ${num(get('font', 'digitsTracking'))}em;`);
for (const k of ['fast', 'base', 'slow', 'expand'] as const) css.push(`    --motion-${k}: ${motion[k]}ms;`);
for (const k of ['easeOut', 'easeInOut', 'easeStandard']) {
  css.push(`    --${kebab(k)}: cubic-bezier(${bezier(get('motion', k)).join(', ')});`);
}
css.push('  }\n}\n');
const cssOut = css.join('\n');
write('src/styles/tokens.css', cssOut);
write('design/build/tokens.css', cssOut);

// ── Swift (SwiftUI) ─────────────────────────────────────────────────────────
const swiftHex = (hex: string) => `0x${hex.slice(1).toUpperCase()}`;
const swift = `${banner('//')}
import SwiftUI

public struct PlenoColor: Identifiable, Hashable, Sendable {
    public let id: String
    public let hex: UInt32
    public let nameEs: String
    public let nameEn: String
    public var color: Color { Color(plenoHex: hex) }
}

public extension Color {
    init(plenoHex hex: UInt32) {
        self.init(.sRGB,
                  red: Double((hex >> 16) & 0xFF) / 255,
                  green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255,
                  opacity: 1)
    }
}

public enum PlenoTokens {
    public enum Palette {
${palette.map((p) => `        public static let ${p.id} = PlenoColor(id: "${p.id}", hex: ${swiftHex(p.hex)}, nameEs: "${p.name.es}", nameEn: "${p.name.en}")`).join('\n')}
        public static let all: [PlenoColor] = [${palette.map((p) => p.id).join(', ')}]
    }

    /// Colores de la interfaz: (claro, oscuro).
    public enum Chrome {
${light.map((t) => `        public static let ${t.path[2]} = (light: Color(plenoHex: ${swiftHex(hexOf(t))}), dark: Color(plenoHex: ${swiftHex(hexOf(get('color', 'dark', t.path[2]!)))}))`).join('\n')}
    }

    public enum Rules {
${Object.entries(rules).map(([k, v]) => `        public static let ${k}: Double = ${v}`).join('\n')}
    }

    public enum Radius {
${all.filter((t) => t.path[0] === 'radius').map((t) => `        public static let ${t.path[1]}: CGFloat = ${num(t)}`).join('\n')}
    }

    public enum Space {
${all.filter((t) => t.path[0] === 'space').map((t) => `        public static let s${t.path[1]}: CGFloat = ${num(t)}`).join('\n')}
    }

    public enum Motion {
${Object.entries(motion).map(([k, v]) => `        public static let ${k}: Double = ${v / 1000}`).join('\n')}
${['easeOut', 'easeInOut', 'easeStandard'].map((k) => { const [a, b, c, d] = bezier(get('motion', k)); return `        public static let ${k} = Animation.timingCurve(${a}, ${b}, ${c}, ${d}, duration: base)`; }).join('\n')}
    }

    public enum Digits {
        public static let weight: Font.Weight = .semibold
        public static let tracking: CGFloat = ${num(get('font', 'digitsTracking'))}
    }
}
`;
write('design/build/ios/PlenoTokens.swift', swift);

// ── Kotlin (Jetpack Compose) ────────────────────────────────────────────────
const ktHex = (hex: string) => `0xFF${hex.slice(1).toUpperCase()}`;
const kotlin = `${banner('//')}
package app.pleno.design

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

data class PlenoColor(val id: String, val color: Color, val nameEs: String, val nameEn: String)

data class ChromeColor(val light: Color, val dark: Color)

object PlenoTokens {
    object Palette {
${palette.map((p) => `        val ${pascal(p.id)} = PlenoColor("${p.id}", Color(${ktHex(p.hex)}), "${p.name.es}", "${p.name.en}")`).join('\n')}
        val all = listOf(${palette.map((p) => pascal(p.id)).join(', ')})
    }

    object Chrome {
${light.map((t) => `        val ${pascal(t.path[2]!)} = ChromeColor(Color(${ktHex(hexOf(t))}), Color(${ktHex(hexOf(get('color', 'dark', t.path[2]!)))}))`).join('\n')}
    }

    object Rules {
${Object.entries(rules).map(([k, v]) => `        const val ${kebab(k).replaceAll('-', '_').toUpperCase()}: Double = ${Number.isInteger(v) ? v.toFixed(1) : v}`).join('\n')}
    }

    object Radius {
${all.filter((t) => t.path[0] === 'radius').map((t) => `        val ${pascal(t.path[1]!)} = ${num(t)}.dp`).join('\n')}
    }

    object Space {
${all.filter((t) => t.path[0] === 'space').map((t) => `        val S${t.path[1]} = ${num(t)}.dp`).join('\n')}
    }

    object Motion {
${Object.entries(motion).map(([k, v]) => `        const val ${kebab(k).toUpperCase()}_MS = ${v}`).join('\n')}
${['easeOut', 'easeInOut', 'easeStandard'].map((k) => `        val ${pascal(k)} = CubicBezierEasing(${bezier(get('motion', k)).map((n) => `${n}f`).join(', ')})`).join('\n')}
    }

    object Digits {
        const val WEIGHT = ${num(get('font', 'digitsWeight'))}
        const val TRACKING_EM = ${num(get('font', 'digitsTracking'))}f
    }
}
`;
write('design/build/android/PlenoTokens.kt', kotlin);
console.log('Tokens generados.');
