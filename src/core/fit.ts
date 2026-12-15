/*!
 * Pleno · core/fit.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Tamaño de los números: cuánto pueden crecer para llenar la pantalla.
 * Todo en «em» (múltiplos del tamaño de letra), así que vale para cualquier
 * fuente: solo hace falta medir el ancho de una cifra y el de los dos puntos.
 */

export interface GlyphMetrics {
  /** Ancho de una cifra tabular, en em. */
  readonly digit: number;
  /** Ancho de los dos puntos, en em. */
  readonly colon: number;
  /** Alto visible de una línea de cifras, en em. */
  readonly line: number;
  /** Separación entre líneas apiladas, en em. */
  readonly gap: number;
}

/** Valores de una fuente de sistema típica; la web los mide de verdad. */
export const DEFAULT_METRICS: GlyphMetrics = { digit: 0.6, colon: 0.3, line: 0.74, gap: 0.12 };

export type Layout = 'line' | 'stacked';

export interface Box {
  readonly w: number;
  readonly h: number;
}

/** Caja que ocupa el texto, en em. Margen de respiro incluido. */
export function textBox(groups: readonly string[], layout: Layout, m: GlyphMetrics): Box {
  const pad = 1.06;
  if (layout === 'stacked') {
    const widest = Math.max(...groups.map((g) => g.length));
    return { w: widest * m.digit * pad, h: (groups.length * m.line + (groups.length - 1) * m.gap) * pad };
  }
  const digits = groups.reduce((n, g) => n + g.length, 0);
  return { w: (digits * m.digit + (groups.length - 1) * m.colon) * pad, h: m.line * pad };
}

/** Tamaño de letra (px) para una escala 0–1, donde 1 llena el área disponible. */
export const fitSize = (box: Box, area: Box, scale: number) => scale * Math.min(area.w / box.w, area.h / box.h);

/**
 * Apila las cifras (minutos encima de segundos) cuando la pantalla es alta
 * y así crecen bastante más. En horizontal siempre van en una línea.
 */
export function chooseLayout(groups: readonly string[], area: Box, m: GlyphMetrics, allowStacked: boolean): Layout {
  if (!allowStacked || area.h < area.w * 1.15) return 'line';
  const line = fitSize(textBox(groups, 'line', m), area, 1);
  const stacked = fitSize(textBox(groups, 'stacked', m), area, 1);
  return stacked > line * 1.25 ? 'stacked' : 'line';
}
