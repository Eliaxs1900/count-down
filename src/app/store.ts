/*!
 * Pleno · app/store.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Estado de la app. Todo vive en este dispositivo: localStorage para los
 * datos y una cookie propia y anónima (pleno_id) para identificarlo.
 */
import { hexToRgb, meetsRules, type SpectrumPick } from '../core/color.ts';
import { MINUTE } from '../core/format.ts';
import type { TimerState } from '../core/timer.ts';
import { PALETTE, RULES } from '../core/tokens.gen.ts';

export type SoundId = 'classic' | 'soft' | 'digital' | 'notice' | 'chimes' | 'bright' | 'crystal' | 'warm';
export const SOUND_IDS: readonly SoundId[] = ['classic', 'soft', 'digital', 'notice', 'chimes', 'bright', 'crystal', 'warm'];

export interface Settings {
  colorId: string;
  inverted: boolean;
  scale: number;
  stacked: boolean;
  keepAwake: boolean;
  endingCue: boolean;
  alarm: boolean;
  alarmAsked: boolean;
  notify: boolean;
  vibrate: boolean;
  soundId: SoundId;
  volume: number;
  /** Los cinco colores a mano en la tarjeta (los últimos usados). */
  quick: string[];
}

export interface SavedTimer {
  id: string;
  name: string;
  duration: number;
  colorId: string;
}

export interface Recent {
  duration: number;
  colorId: string;
}

export interface CustomColor {
  id: string;
  name: string;
  hex: string;
  pick: SpectrumPick;
}

export interface Session {
  timer: TimerState;
  colorId: string;
  name: string | null;
}

export interface State {
  settings: Settings;
  draft: number;
  timers: SavedTimer[];
  recents: Recent[];
  colors: CustomColor[];
  session: Session | null;
}

export const DEFAULTS: State = {
  settings: {
    colorId: 'red',
    inverted: false,
    scale: RULES.scaleDefault,
    stacked: true,
    keepAwake: true,
    endingCue: true,
    alarm: true,
    alarmAsked: false,
    notify: false,
    vibrate: true,
    soundId: 'classic',
    volume: 0.8,
    quick: ['red', 'blue', 'teal', 'yellow', 'green'],
  },
  draft: 25 * MINUTE,
  timers: [],
  recents: [],
  colors: [],
  session: null,
};

const PREFIX = 'pleno:v1:';
type K = keyof State;

/**
 * Los colores propios vienen de localStorage, que cualquiera puede tocar:
 * solo se aceptan los que siguen cumpliendo la regla de la paleta.
 */
function sanitizeColors(value: unknown): CustomColor[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (c): c is CustomColor =>
      typeof c === 'object' && c !== null &&
      typeof c.id === 'string' && typeof c.name === 'string' && c.name.length <= 30 &&
      typeof c.hex === 'string' && /^#[0-9a-f]{6}$/i.test(c.hex) &&
      meetsRules(hexToRgb(c.hex), { minContrastOnBlack: RULES.minContrastOnBlack }),
  );
}

function load<Key extends K>(key: Key): State[Key] {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return structuredClone(DEFAULTS[key]);
    const value = JSON.parse(raw) as State[Key];
    // Los ajustes se mezclan con los de serie: así las versiones nuevas añaden claves sin romper nada.
    if (key === 'settings') return { ...DEFAULTS.settings, ...(value as Settings) } as State[Key];
    if (key === 'colors') return sanitizeColors(value) as State[Key];
    return value;
  } catch {
    return structuredClone(DEFAULTS[key]);
  }
}

function save<Key extends K>(key: Key, value: State[Key]) {
  try {
    if (value === null) localStorage.removeItem(PREFIX + key);
    else localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Almacenamiento lleno o bloqueado (modo privado): la app sigue funcionando en memoria.
  }
}

export interface ChangeDetail {
  keys: K[];
}

class Store extends EventTarget {
  #state: State = {
    settings: load('settings'),
    draft: load('draft'),
    timers: load('timers'),
    recents: load('recents'),
    colors: load('colors'),
    session: load('session'),
  };

  get state(): Readonly<State> {
    return this.#state;
  }

  get settings(): Readonly<Settings> {
    return this.#state.settings;
  }

  set<Key extends K>(key: Key, value: State[Key]) {
    this.#state = { ...this.#state, [key]: value };
    save(key, value);
    this.dispatchEvent(new CustomEvent<ChangeDetail>('change', { detail: { keys: [key] } }));
  }

  setting<S extends keyof Settings>(key: S, value: Settings[S]) {
    if (this.#state.settings[key] === value) return;
    this.set('settings', { ...this.#state.settings, [key]: value });
  }

  /** Escucha cambios de ciertas claves. Devuelve la función para dejar de escuchar. */
  on(keys: K[], fn: (detail: ChangeDetail) => void, signal?: AbortSignal) {
    const handler = (e: Event) => {
      const d = (e as CustomEvent<ChangeDetail>).detail;
      if (d.keys.some((k) => keys.includes(k))) fn(d);
    };
    this.addEventListener('change', handler, signal ? { signal } : undefined);
    return () => this.removeEventListener('change', handler);
  }

  /** Borra todos los datos de este dispositivo. */
  reset() {
    for (const k of Object.keys(DEFAULTS) as K[]) localStorage.removeItem(PREFIX + k);
    this.#state = structuredClone(DEFAULTS);
    this.dispatchEvent(new CustomEvent<ChangeDetail>('change', { detail: { keys: Object.keys(DEFAULTS) as K[] } }));
  }
}

export const store = new Store();

// ── Colores ────────────────────────────────────────────────────────────────
export interface ResolvedColor {
  id: string;
  hex: string;
  name: string;
  custom: boolean;
}

export function resolveColor(id: string, lang: 'es' | 'en'): ResolvedColor {
  const preset = PALETTE.find((p) => p.id === id);
  if (preset) return { id, hex: preset.hex, name: preset.name[lang], custom: false };
  const custom = store.state.colors.find((c) => c.id === id);
  if (custom) return { id, hex: custom.hex, name: custom.name, custom: true };
  const first = PALETTE[0]!;
  return { id: first.id, hex: first.hex, name: first.name[lang], custom: false };
}

export function allColors(lang: 'es' | 'en'): ResolvedColor[] {
  return [
    ...PALETTE.map((p) => ({ id: p.id, hex: p.hex, name: p.name[lang], custom: false })),
    ...store.state.colors.map((c) => ({ id: c.id, hex: c.hex, name: c.name, custom: true })),
  ];
}

/** Elige un color y lo pone el primero entre los rápidos. */
export function useColor(id: string) {
  const s = store.settings;
  const quick = s.quick.includes(id) ? s.quick : [id, ...s.quick].slice(0, 5);
  store.set('settings', { ...s, colorId: id, quick });
}

export function pushRecent(duration: number, colorId: string) {
  const next = [{ duration, colorId }, ...store.state.recents.filter((r) => r.duration !== duration)].slice(0, 6);
  store.set('recents', next);
}

// ── Cookie de identidad ────────────────────────────────────────────────────
const COOKIE = 'pleno_id';
const YEAR_S = 60 * 60 * 24 * 365;

interface CookieStoreLike {
  get(name: string): Promise<{ value: string } | null>;
  set(opts: { name: string; value: string; expires: number; path: string; sameSite: 'lax' }): Promise<void>;
  delete(name: string): Promise<void>;
}
const cookieStore = (globalThis as unknown as { cookieStore?: CookieStoreLike }).cookieStore;

function readCookie(): string | null {
  const m = document.cookie.match(/(?:^|;\s*)pleno_id=([^;]+)/);
  return m?.[1] ? decodeURIComponent(m[1]) : null;
}

/** Identificador anónimo del dispositivo (Cookie Store API, Baseline 2025, con plan B). */
export async function ensureIdentity(): Promise<string> {
  try {
    const existing = cookieStore ? ((await cookieStore.get(COOKIE))?.value ?? null) : readCookie();
    if (existing) return existing;
    const id = crypto.randomUUID();
    if (cookieStore) {
      await cookieStore.set({ name: COOKIE, value: id, expires: Date.now() + YEAR_S * 1000, path: '/', sameSite: 'lax' });
    } else {
      const secure = location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${COOKIE}=${id}; Max-Age=${YEAR_S}; Path=/; SameSite=Lax${secure}`;
    }
    return id;
  } catch {
    return readCookie() ?? '—';
  }
}

export async function forgetIdentity() {
  try {
    if (cookieStore) await cookieStore.delete(COOKIE);
  } finally {
    document.cookie = `${COOKIE}=; Max-Age=0; Path=/`;
  }
}
