/*!
 * Pleno · core/color.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Matemática de color sin DOM: sRGB ⇄ OKLCH, luminancia y contraste WCAG,
 * y el «espectro permitido» de los colores personalizados. Es la referencia
 * para portar el núcleo a iOS (Swift) y Android (Kotlin): mismas fórmulas.
 */

export type Rgb = readonly [r: number, g: number, b: number];
/** OKLCH: L 0–1, C ≥ 0, h en grados 0–360. */
export type Oklch = readonly [l: number, c: number, h: number];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function hexToRgb(hex: string): Rgb {
  const n = hex.replace('#', '');
  const full = n.length === 3 ? [...n].map((ch) => ch + ch).join('') : n;
  const v = Number.parseInt(full, 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

export function rgbToHex([r, g, b]: Rgb): string {
  const to = (v: number) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** Luminancia relativa WCAG 2.2. */
export function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map(toLinear) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Relación de contraste WCAG 2.2 (1–21). */
export function contrast(a: Rgb, b: Rgb): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export const BLACK: Rgb = [0, 0, 0];
export const contrastOnBlack = (rgb: Rgb) => contrast(rgb, BLACK);

/** sRGB (gamma) → OKLCH (Björn Ottosson, 2020). */
export function rgbToOklch(rgb: Rgb): Oklch {
  const [r, g, b] = rgb.map(toLinear) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B);
  const h = C < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  return [L, C, h];
}

/** OKLCH → sRGB lineal sin recortar (puede salirse de 0–1). */
function oklchToLinear([L, C, h]: Oklch): Rgb {
  const rad = (h * Math.PI) / 180;
  const A = C * Math.cos(rad);
  const B = C * Math.sin(rad);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const EPS = 1e-6;
export function inGamut(lch: Oklch): boolean {
  return oklchToLinear(lch).every((v) => v >= -EPS && v <= 1 + EPS);
}

/** OKLCH → sRGB (gamma), recortado a 0–1. */
export function oklchToRgb(lch: Oklch): Rgb {
  return oklchToLinear(lch).map((v) => toGamma(clamp01(v))) as unknown as Rgb;
}

export interface SpectrumRules {
  /** Contraste mínimo con el negro que debe cumplir todo color. */
  readonly minContrastOnBlack: number;
  readonly lightnessMin: number;
  readonly lightnessMax: number;
  readonly chromaMax: number;
}

/** ¿Cumple el color las reglas de la paleta? */
export function meetsRules(rgb: Rgb, rules: Pick<SpectrumRules, 'minContrastOnBlack'>): boolean {
  return contrastOnBlack(rgb) >= rules.minContrastOnBlack - 1e-9;
}

/** Se comprueba sobre el color ya redondeado a hex, que es lo que se guarda y se pinta. */
const valid = (lch: Oklch, rules: SpectrumRules) => inGamut(lch) && meetsRules(hexToRgb(rgbToHex(oklchToRgb(lch))), rules);

/**
 * Croma máximo para una luminosidad y un tono dentro del espectro permitido
 * (sRGB y contraste con el negro). Búsqueda binaria: 24 pasos dan < 1e-7.
 */
export function maxChroma(l: number, h: number, rules: SpectrumRules): number {
  if (!valid([l, 0, h], rules)) return 0;
  let lo = 0;
  let hi = rules.chromaMax;
  if (valid([l, hi, h], rules)) return hi;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (valid([l, mid, h], rules)) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** Luminosidad mínima (dentro del rango) a la que el gris ya cumple las reglas. */
export function minLightness(rules: SpectrumRules): number {
  let lo = rules.lightnessMin;
  let hi = rules.lightnessMax;
  if (valid([lo, 0, 0], rules)) return lo;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (valid([mid, 0, 0], rules)) hi = mid;
    else lo = mid;
  }
  return hi;
}

/**
 * Parámetros del editor de color: tono 0–360, luz 0–1 e intensidad 0–1.
 * Cualquier combinación cae dentro del espectro permitido: la luz recorre
 * [luminosidad mínima válida, máxima] y la intensidad es una fracción del
 * croma máximo válido para esa luz y ese tono.
 */
export interface SpectrumPick {
  readonly hue: number;
  readonly light: number;
  readonly intensity: number;
}

export interface SpectrumColor {
  readonly oklch: Oklch;
  readonly rgb: Rgb;
  readonly hex: string;
  readonly contrast: number;
}

export function fromSpectrum(pick: SpectrumPick, rules: SpectrumRules): SpectrumColor {
  const lMin = minLightness(rules);
  const l = lMin + clamp01(pick.light) * (rules.lightnessMax - lMin);
  const h = ((pick.hue % 360) + 360) % 360;
  let c = maxChroma(l, h, rules) * clamp01(pick.intensity);
  // El contraste no siempre es monótono con el croma: si un valor intermedio
  // falla, se acerca al gris (que sí cumple) hasta que vuelve a cumplir.
  for (let i = 0; i < 64 && c > 0 && !valid([l, c, h], rules); i++) c *= 0.96;
  if (!valid([l, c, h], rules)) c = 0;
  const oklch: Oklch = [l, c, h];
  const hex = rgbToHex(oklchToRgb(oklch));
  const rgb = hexToRgb(hex);
  return { oklch, rgb, hex, contrast: contrastOnBlack(rgb) };
}

/** Lo contrario: a partir de un color válido, los valores del editor. */
export function toSpectrum(hex: string, rules: SpectrumRules): SpectrumPick {
  const [l, c, h] = rgbToOklch(hexToRgb(hex));
  const lMin = minLightness(rules);
  const light = clamp01((l - lMin) / (rules.lightnessMax - lMin));
  const lUsed = lMin + light * (rules.lightnessMax - lMin);
  const cMax = maxChroma(lUsed, h, rules);
  return { hue: h, light, intensity: cMax > 0 ? clamp01(c / cMax) : 0 };
}

/** Formato CSS moderno, para depurar o para hojas generadas. */
export const toCssOklch = ([l, c, h]: Oklch) =>
  `oklch(${(l * 100).toFixed(2)}% ${c.toFixed(4)} ${h.toFixed(2)})`;
