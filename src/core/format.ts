/*!
 * Pleno · core/format.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Tiempo ⇄ texto, sin DOM.
 */

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
/** Tope del selector: 23:59:59. */
export const MAX_MS = 23 * HOUR + 59 * MINUTE + 59 * SECOND;

export interface Hms {
  readonly h: number;
  readonly m: number;
  readonly s: number;
}

/** Milisegundos → horas, minutos y segundos (redondeo hacia arriba: 0,2 s se ve como 0:01). */
export function toHms(ms: number, round: 'ceil' | 'floor' = 'ceil'): Hms {
  const total = Math.max(0, round === 'ceil' ? Math.ceil(ms / SECOND - 1e-9) : Math.floor(ms / SECOND));
  return { h: Math.floor(total / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 };
}

export const fromHms = ({ h, m, s }: Hms) => Math.min(MAX_MS, (h * 3600 + m * 60 + s) * SECOND);

const two = (n: number) => String(n).padStart(2, '0');

/** Grupos del reloj: ["35", "00"] o ["1", "05", "00"]. */
export function clockGroups(ms: number, round: 'ceil' | 'floor' = 'ceil'): string[] {
  const { h, m, s } = toHms(ms, round);
  return h > 0 ? [String(h), two(m), two(s)] : [two(m), two(s)];
}

export const clockText = (ms: number, round: 'ceil' | 'floor' = 'ceil') => clockGroups(ms, round).join(':');

/**
 * Entrada «de microondas»: los dígitos tecleados se leen de derecha a
 * izquierda como ss, mm, hh. «1500» → 15:00; «130» → 1:30.
 */
export function digitsToMs(digits: string): number {
  const d = digits.replace(/\D/g, '').slice(-6).padStart(6, '0');
  const h = Number(d.slice(0, 2));
  const m = Number(d.slice(2, 4));
  const s = Number(d.slice(4, 6));
  return fromHms({ h: Math.min(h, 23), m, s });
}

/** Lo contrario de digitsToMs, sin ceros a la izquierda. */
export function msToDigits(ms: number): string {
  const { h, m, s } = toHms(ms);
  return `${two(h)}${two(m)}${two(s)}`.replace(/^0+/, '');
}

/** Interpretación «hh mm ss» de un búfer de dígitos, para pintarlo mientras se teclea. */
export function digitsToHms(digits: string): Hms {
  const d = digits.replace(/\D/g, '').slice(-6).padStart(6, '0');
  return { h: Number(d.slice(0, 2)), m: Number(d.slice(2, 4)), s: Number(d.slice(4, 6)) };
}

interface DurationFormatLike {
  format(d: { hours?: number; minutes?: number; seconds?: number }): string;
}
type DurationFormatCtor = new (locale: string, opts: { style: 'long' | 'short' | 'narrow' }) => DurationFormatLike;

/** «35 minutos», «1 h 5 min»… con Intl.DurationFormat (Baseline 2025) y un plan B. */
export function durationLabel(ms: number, locale: string, style: 'long' | 'short' = 'long'): string {
  const { h, m, s } = toHms(ms);
  const parts: { hours?: number; minutes?: number; seconds?: number } = {};
  if (h) parts.hours = h;
  if (m) parts.minutes = m;
  if (s || (!h && !m)) parts.seconds = s;
  const DF = (Intl as unknown as { DurationFormat?: DurationFormatCtor }).DurationFormat;
  if (DF) return new DF(locale, { style }).format(parts);
  const es = locale.startsWith('es');
  const out: string[] = [];
  if (h) out.push(`${h} h`);
  if (m) out.push(`${m} min`);
  if (parts.seconds !== undefined) out.push(`${s} ${es ? 's' : 's'}`);
  return out.join(' ');
}
