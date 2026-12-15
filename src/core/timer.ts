/*!
 * Pleno · core/timer.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Motor del temporizador: una máquina de estados pura y serializable.
 * Nunca cuenta «ticks»: guarda la hora de fin, así que sobrevive a pestañas
 * en segundo plano, a recargas y a la suspensión del equipo.
 */

export type Status = 'idle' | 'running' | 'paused' | 'done';

export interface TimerState {
  readonly status: Status;
  /** Duración total (incluye los minutos añadidos). */
  readonly total: number;
  /** Lo que queda cuando no está en marcha. */
  readonly remaining: number;
  /** Hora (epoch ms) a la que termina, si está en marcha. */
  readonly endsAt: number;
  /** Hora (epoch ms) a la que terminó, si ha terminado. */
  readonly doneAt: number;
}

export const idle = (total: number): TimerState => ({ status: 'idle', total, remaining: total, endsAt: 0, doneAt: 0 });

export function start(s: TimerState, now: number): TimerState {
  if (s.status === 'running') return s;
  const remaining = s.status === 'done' ? s.total : s.remaining;
  if (remaining <= 0) return s;
  return { ...s, status: 'running', remaining, endsAt: now + remaining, doneAt: 0 };
}

export function pause(s: TimerState, now: number): TimerState {
  if (s.status !== 'running') return s;
  return { ...s, status: 'paused', remaining: Math.max(0, s.endsAt - now), endsAt: 0 };
}

export const toggle = (s: TimerState, now: number) => (s.status === 'running' ? pause(s, now) : start(s, now));

/** Suma tiempo. Si ya había terminado, arranca una prórroga de esa duración. */
export function addTime(s: TimerState, ms: number, now: number): TimerState {
  switch (s.status) {
    case 'running':
      return { ...s, total: s.total + ms, endsAt: s.endsAt + ms };
    case 'paused':
    case 'idle':
      return { ...s, total: s.total + ms, remaining: s.remaining + ms };
    case 'done':
      return { status: 'running', total: ms, remaining: ms, endsAt: now + ms, doneAt: 0 };
  }
}

export function remainingAt(s: TimerState, now: number): number {
  if (s.status === 'running') return Math.max(0, s.endsAt - now);
  if (s.status === 'done') return 0;
  return s.remaining;
}

/** Pasa a «terminado» si ya ha llegado la hora. */
export function settle(s: TimerState, now: number): TimerState {
  if (s.status === 'running' && now >= s.endsAt) {
    return { ...s, status: 'done', remaining: 0, doneAt: s.endsAt, endsAt: 0 };
  }
  return s;
}

/** Tiempo pasado desde que terminó (para mostrar «+0:12»). */
export const overtime = (s: TimerState, now: number) => (s.status === 'done' ? Math.max(0, now - s.doneAt) : 0);

export function progress(s: TimerState, now: number): number {
  if (s.total <= 0) return 0;
  return Math.min(1, Math.max(0, 1 - remainingAt(s, now) / s.total));
}

export interface EndingRules {
  readonly ratio: number;
  readonly min: number;
  readonly max: number;
}

/** Umbral de la recta final: un porcentaje del total, acotado. */
export const endingThreshold = (total: number, r: EndingRules) => Math.min(r.max, Math.max(r.min, total * r.ratio));

export function isEnding(s: TimerState, now: number, r: EndingRules): boolean {
  if (s.status !== 'running' && s.status !== 'paused') return false;
  const left = remainingAt(s, now);
  return left > 0 && left <= endingThreshold(s.total, r);
}
