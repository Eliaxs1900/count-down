/*!
 * Pleno · app/audio.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Sonidos sintetizados con la Web Audio API: sin ficheros que descargar.
 * El contexto se crea con el primer gesto del usuario (los navegadores no
 * dejan sonar nada antes).
 */
import type { SoundId } from './store.ts';

type Voice = 'sine' | 'square' | 'triangle' | 'sawtooth';

interface Note {
  /** Inicio, en segundos desde el comienzo del patrón. */
  at: number;
  freq: number;
  dur: number;
  type?: Voice;
  gain?: number;
  /** Ataque en segundos. */
  attack?: number;
  /** Parciales extra (múltiplos de la frecuencia) para sonidos de campana. */
  partials?: readonly (readonly [ratio: number, gain: number])[];
  /** Deslizamiento de tono hasta este múltiplo. */
  glide?: number;
}

interface Pattern {
  notes: readonly Note[];
  /** Duración del patrón (segundos) antes de repetirse. */
  length: number;
}

const bell = [
  [2, 0.35],
  [3, 0.18],
  [4.2, 0.08],
] as const;
const glass = [
  [2.76, 0.4],
  [5.4, 0.2],
  [8.93, 0.08],
] as const;

const PATTERNS: Record<SoundId, Pattern> = {
  classic: {
    length: 1.4,
    notes: [0, 0.22, 0.44].map((at) => ({ at, freq: 880, dur: 0.14, type: 'square' as const, gain: 0.18 })),
  },
  soft: {
    length: 1.6,
    notes: [
      { at: 0, freq: 660, dur: 0.32, gain: 0.5, attack: 0.03 },
      { at: 0.42, freq: 660, dur: 0.32, gain: 0.5, attack: 0.03 },
    ],
  },
  digital: {
    length: 1.1,
    notes: [0, 0.12, 0.24, 0.36].map((at, i) => ({
      at,
      freq: i % 2 ? 1320 : 1040,
      dur: 0.08,
      type: 'square' as const,
      gain: 0.14,
    })),
  },
  notice: {
    length: 1.6,
    notes: [
      { at: 0, freq: 1046.5, dur: 0.18, gain: 0.45, type: 'triangle' },
      { at: 0.16, freq: 1318.5, dur: 0.34, gain: 0.45, type: 'triangle' },
    ],
  },
  chimes: {
    length: 2.2,
    notes: [
      { at: 0, freq: 784, dur: 1.2, gain: 0.32, partials: bell },
      { at: 0.28, freq: 988, dur: 1.2, gain: 0.3, partials: bell },
      { at: 0.56, freq: 1175, dur: 1.4, gain: 0.3, partials: bell },
    ],
  },
  bright: {
    length: 1.2,
    notes: [
      { at: 0, freq: 740, dur: 0.22, type: 'sawtooth', gain: 0.12, glide: 1.5 },
      { at: 0.3, freq: 740, dur: 0.22, type: 'sawtooth', gain: 0.12, glide: 1.5 },
    ],
  },
  crystal: {
    length: 2,
    notes: [
      { at: 0, freq: 1568, dur: 1.4, gain: 0.26, partials: glass },
      { at: 0.5, freq: 2093, dur: 1.2, gain: 0.2, partials: glass },
    ],
  },
  warm: {
    length: 2.4,
    notes: [392, 493.9, 587.3].map((freq, i) => ({
      at: i * 0.06,
      freq,
      dur: 1.3,
      type: 'triangle' as const,
      gain: 0.22,
      attack: 0.12,
    })),
  },
};

class AudioEngine {
  #ctx: AudioContext | null = null;
  #master: GainNode | null = null;
  #alarm: { stop: () => void } | null = null;

  /** Llamar dentro de un gesto del usuario (clic, tecla). */
  unlock() {
    if (!this.#ctx) {
      this.#ctx = new AudioContext({ latencyHint: 'interactive' });
      this.#master = this.#ctx.createGain();
      this.#master.connect(this.#ctx.destination);
    }
    if (this.#ctx.state === 'suspended') void this.#ctx.resume();
  }

  get ready() {
    return this.#ctx !== null;
  }

  #play(pattern: Pattern, start: number, volume: number, nodes: AudioScheduledSourceNode[]) {
    const ctx = this.#ctx!;
    for (const n of pattern.notes) {
      const t0 = start + n.at;
      const env = ctx.createGain();
      const peak = (n.gain ?? 0.3) * volume;
      const attack = n.attack ?? 0.008;
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + n.dur);
      env.connect(this.#master!);
      const voices: readonly (readonly [number, number])[] = [[1, 1], ...(n.partials ?? [])];
      for (const [ratio, g] of voices) {
        const osc = ctx.createOscillator();
        osc.type = n.type ?? 'sine';
        osc.frequency.setValueAtTime(n.freq * ratio, t0);
        if (n.glide) osc.frequency.exponentialRampToValueAtTime(n.freq * ratio * n.glide, t0 + n.dur);
        const pg = ctx.createGain();
        pg.gain.value = g;
        osc.connect(pg).connect(env);
        osc.start(t0);
        osc.stop(t0 + n.dur + 0.05);
        nodes.push(osc);
      }
    }
  }

  /** Suena una vez (vista previa en Ajustes). */
  preview(id: SoundId, volume: number) {
    this.unlock();
    this.stop();
    const nodes: AudioScheduledSourceNode[] = [];
    this.#play(PATTERNS[id], this.#ctx!.currentTime + 0.02, volume, nodes);
    this.#alarm = { stop: () => nodes.forEach((n) => n.stop()) };
  }

  /** Alarma: repite el patrón hasta `maxMs` o hasta stop(). */
  startAlarm(id: SoundId, volume: number, maxMs: number) {
    if (!this.#ctx) return;
    this.stop();
    const ctx = this.#ctx;
    const pattern = PATTERNS[id];
    const nodes: AudioScheduledSourceNode[] = [];
    const t0 = ctx.currentTime + 0.05;
    const repeats = Math.max(1, Math.floor(maxMs / 1000 / pattern.length));
    for (let i = 0; i < repeats; i++) this.#play(pattern, t0 + i * pattern.length, volume, nodes);
    this.#alarm = {
      stop: () => {
        for (const n of nodes) {
          try {
            n.stop();
          } catch {
            /* ya parado */
          }
        }
      },
    };
  }

  stop() {
    this.#alarm?.stop();
    this.#alarm = null;
  }
}

export const audio = new AudioEngine();
