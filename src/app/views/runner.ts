/*!
 * Pleno · app/views/runner.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * La pantalla del temporizador: el color a pantalla completa, los números
 * tan grandes como se quiera, el modo negro, la recta final y la alarma.
 */
import { chooseLayout, DEFAULT_METRICS, textBox, type GlyphMetrics, type Layout } from '../../core/fit.ts';
import { clockGroups, clockText, durationLabel, MINUTE } from '../../core/format.ts';
import * as T from '../../core/timer.ts';
import { RULES } from '../../core/tokens.gen.ts';
import { audio } from '../audio.ts';
import { $, h, toast, transition } from '../dom.ts';
import { locale, t } from '../i18n.ts';
import * as P from '../platform.ts';
import { pushRecent, store, useColor, type Session } from '../store.ts';

const ENDING: T.EndingRules = { ratio: RULES.endingRatio, min: RULES.endingMin, max: RULES.endingMax };
const clampScale = (v: number) => Math.min(RULES.scaleMax, Math.max(RULES.scaleMin, Math.round(v * 100) / 100));

const app = $('#app');
const home = $('#home');
const el = $('#runner');
const digits = $('#r-digits');
const box = $('#digits-box');
const label = $('#r-label');
const caption = $('#r-caption');
const live = $('#r-live');
const bar = $<HTMLElement>('.progress', el);
const toggleBtn = $<HTMLButtonElement>('[data-r="toggle"]', el);
const softBtn = $<HTMLButtonElement>('[data-r="add"]', el);
const lockBtn = $<HTMLButtonElement>('[data-r="lock"]', el);
const invertBtn = $<HTMLButtonElement>('[data-r="invert"]', el);
const fsBtn = $<HTMLButtonElement>('#fs-btn');
const sizePop = $('#size-pop');
const scaleInput = $<HTMLInputElement>('#runner-scale');

let session: Session | null = null;
let tickTimer = 0;
let endTimer = 0;
let idleTimer = 0;
let alarmTimer = 0;
let ringing = false;
let wasEnding = false;
let metrics: GlyphMetrics = DEFAULT_METRICS;
let structure = '';

// ── Medidas de la fuente ───────────────────────────────────────────────────
/** Mide de verdad la fuente del sistema: ancho de cifra, dos puntos y alto. */
export function measureMetrics(sample: HTMLElement = digits): GlyphMetrics {
  const cs = getComputedStyle(sample);
  // El espaciado llega en px del tamaño actual: se pasa a em para medir a 100 px.
  const size = Number.parseFloat(cs.fontSize);
  const spacing = Number.parseFloat(cs.letterSpacing);
  const tracking = size > 0 && Number.isFinite(spacing) ? spacing / size : 0;
  const probe = h('span', {
    style: {
      position: 'absolute', visibility: 'hidden', 'white-space': 'pre', 'font-size': '100px',
      'font-family': cs.fontFamily, 'font-weight': cs.fontWeight, 'letter-spacing': `${tracking}em`,
      'font-variant-numeric': 'tabular-nums',
    },
  });
  document.body.append(probe);
  probe.textContent = '0000000000';
  const digit = probe.getBoundingClientRect().width / 1000;
  probe.textContent = '00:00';
  const colon = probe.getBoundingClientRect().width / 100 - 4 * digit;
  probe.remove();
  const ctx = document.createElement('canvas').getContext('2d');
  let line = DEFAULT_METRICS.line;
  if (ctx) {
    ctx.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
    const m = ctx.measureText('0123456789');
    const ink = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 100;
    if (ink > 0.3 && ink < 1.2) line = ink;
  }
  const ok = digit > 0.3 && digit < 1 && colon > 0.1 && colon < 0.8;
  return ok ? { digit, colon, line, gap: Math.max(0.1, line * 0.16) } : DEFAULT_METRICS;
}

/** Pone en el elemento las medidas (en em) para que el CSS calcule el tamaño. */
export function applyFit(target: HTMLElement, groups: readonly string[], layout: Layout, m: GlyphMetrics) {
  const b = textBox(groups, layout, m);
  target.style.setProperty('--em-w', b.w.toFixed(4));
  target.style.setProperty('--em-h', b.h.toFixed(4));
  target.style.setProperty('--gap-em', m.gap.toFixed(3));
}

function currentGroups(): string[] {
  if (!session) return ['00', '00'];
  return clockGroups(T.remainingAt(session.timer, Date.now()));
}

function fit() {
  const groups = currentGroups();
  const r = box.getBoundingClientRect();
  const layout = r.width && r.height ? chooseLayout(groups, { w: r.width, h: r.height }, metrics, store.settings.stacked) : 'line';
  el.dataset.layout = layout;
  applyFit(digits, groups, layout, metrics);
}
new ResizeObserver(() => session && fit()).observe(box);

function renderDigits(groups: string[]) {
  const shape = groups.map((g) => g.length).join('-');
  if (shape !== structure) {
    structure = shape;
    digits.replaceChildren(
      ...groups.flatMap((g, i) => (i ? [h('span', { class: 'sep' }, ':'), h('span', {}, g)] : [h('span', {}, g)])),
    );
    fit();
    return;
  }
  const spans = digits.querySelectorAll<HTMLElement>(':scope > span:not(.sep)');
  groups.forEach((g, i) => {
    const s = spans[i];
    if (s && s.textContent !== g) s.textContent = g;
  });
}

// ── Pintar ─────────────────────────────────────────────────────────────────
function setButton(btn: HTMLButtonElement, iconName: string, text: string, aria?: string) {
  btn.querySelector('use')?.setAttribute('href', `#i-${iconName}`);
  const span = btn.querySelector('span');
  if (span) span.textContent = text;
  if (aria) btn.setAttribute('aria-label', aria);
  else btn.removeAttribute('aria-label');
}

function persist() {
  store.set('session', session);
}

function render() {
  if (!session) return;
  const now = Date.now();
  const settled = T.settle(session.timer, now);
  if (settled !== session.timer) {
    session = { ...session, timer: settled };
    persist();
    onDone(true);
  }
  const timer = session.timer;
  const remaining = T.remainingAt(timer, now);
  renderDigits(clockGroups(remaining));

  const ending = store.settings.endingCue && T.isEnding(timer, now, ENDING);
  const inverted = store.settings.inverted !== ending;
  el.dataset.state = timer.status;
  el.dataset.mode = inverted ? 'black' : 'color';
  if (ending) el.dataset.phase = 'ending';
  else delete el.dataset.phase;
  invertBtn.setAttribute('aria-pressed', String(store.settings.inverted));

  label.textContent =
    timer.status === 'done'
      ? t('runner.done')
      : timer.status === 'paused'
        ? t('runner.paused')
        : ending
          ? t('runner.ending')
          : (session.name ?? t('runner.running'));
  caption.textContent =
    timer.status === 'done'
      ? t('runner.over', { time: clockText(T.overtime(timer, now), 'floor') })
      : t('runner.of', { total: clockText(timer.total) });
  bar.style.setProperty('--p', T.progress(timer, now).toFixed(4));

  if (timer.status === 'done') {
    setButton(softBtn, 'restart', t('runner.restart'));
    setButton(toggleBtn, 'check', t('runner.finish'));
  } else {
    setButton(softBtn, 'plus', t('runner.addMin'), t('runner.addMinLabel'));
    if (timer.status === 'running') setButton(toggleBtn, 'pause', t('runner.pause'));
    else setButton(toggleBtn, 'play', t('runner.resume'));
  }

  document.title = timer.status === 'done' ? `${t('runner.done')} · Pleno` : `${clockText(remaining)} · ${session.name ?? 'Pleno'}`;
  themeColor(getComputedStyle(el).backgroundColor);

  if (ending && !wasEnding && timer.status === 'running') announce(t('a11y.ending', { time: durationLabel(remaining, locale) }));
  wasEnding = ending;
}

/** Barra del navegador del color de la pantalla (móviles). */
function themeColor(color: string | null) {
  let meta = document.getElementById('theme-runner') as HTMLMetaElement | null;
  if (!color) {
    meta?.remove();
    return;
  }
  if (!meta) {
    meta = h('meta', { name: 'theme-color', id: 'theme-runner' });
    document.head.prepend(meta);
  }
  meta.content = color;
}

function announce(text: string) {
  live.textContent = '';
  requestAnimationFrame(() => (live.textContent = text));
}

// ── Reloj ──────────────────────────────────────────────────────────────────
/** Un tic justo en cada cambio de segundo, sin contar «ticks». */
function loop() {
  clearTimeout(tickTimer);
  if (!session) return;
  render();
  if (!session || document.hidden) return;
  const s = session.timer;
  if (s.status === 'paused' || s.status === 'idle') return;
  const ms = s.status === 'running' ? T.remainingAt(s, Date.now()) % 1000 || 1000 : 1000 - (T.overtime(s, Date.now()) % 1000);
  tickTimer = window.setTimeout(loop, ms + 12);
}

/**
 * Un temporizador aparte, programado desde el gesto del usuario, para el
 * final: no forma cadena con los tics y el navegador no lo retrasa tanto
 * en segundo plano.
 */
function scheduleEnd() {
  clearTimeout(endTimer);
  if (session?.timer.status !== 'running') return;
  endTimer = window.setTimeout(loop, Math.max(0, session.timer.endsAt - Date.now()) + 15);
}

document.addEventListener('visibilitychange', () => {
  if (!session) return;
  if (!document.hidden) {
    loop();
    if (store.settings.keepAwake) void P.keepAwake(true);
  }
});

function onDone(live = false) {
  clearTimeout(endTimer);
  if (!live || !session) return;
  const { settings } = store;
  if (settings.alarm) {
    audio.startAlarm(settings.soundId, settings.volume, RULES.alarmMax);
    ringing = true;
    clearTimeout(alarmTimer);
    alarmTimer = window.setTimeout(() => (ringing = false), RULES.alarmMax);
  }
  if (settings.vibrate) P.vibrate(true);
  if (settings.notify && (document.hidden || !document.hasFocus())) {
    const time = durationLabel(session.timer.total, locale);
    void P.notify(t('notify.title'), session.name ? t('notify.body', { name: session.name, time }) : t('notify.bodyPlain', { time }));
  }
  announce(t('a11y.done'));
}

function silence() {
  if (!ringing) return;
  ringing = false;
  audio.stop();
  P.vibrate(false);
}

// ── Abrir y cerrar ─────────────────────────────────────────────────────────
async function show(animated: boolean) {
  structure = '';
  await (animated ? transition : (f: () => void) => Promise.resolve(f()))(() => {
    el.hidden = false;
    app.dataset.view = 'runner';
    home.inert = true;
    $('#settings').inert = true;
    render();
    fit();
  }, 'open');
  syncScale();
  toggleBtn.focus({ preventScroll: true });
  if (store.settings.keepAwake) void P.keepAwake(true);
}

export function isOpen() {
  return session !== null;
}

export async function open(opts: { duration: number; colorId: string; name: string | null }) {
  audio.unlock();
  useColor(opts.colorId);
  const now = Date.now();
  session = { timer: T.start(T.idle(opts.duration), now), colorId: opts.colorId, name: opts.name };
  wasEnding = false;
  persist();
  pushRecent(opts.duration, opts.colorId);
  history.pushState({ view: 'runner' }, '');
  await show(true);
  scheduleEnd();
  loop();
  announce(t('a11y.started', { time: durationLabel(opts.duration, locale) }));
}

/** Vuelve a la cuenta atrás que había (al recargar o al deshacer). */
export async function restore(saved: Session, animated = false) {
  session = saved;
  wasEnding = false;
  persist();
  if (history.state?.view !== 'runner') history.pushState({ view: 'runner' }, '');
  await show(animated);
  scheduleEnd();
  loop();
}

/** Lo llama el botón «Terminar»: pasa por el historial para que «atrás» y la X hagan lo mismo. */
export function requestClose() {
  if (history.state?.view === 'runner') history.back();
  else void close();
}

export async function close(opts: { undo?: boolean } = {}) {
  if (!session) return;
  const prev = session;
  session = null;
  clearTimeout(tickTimer);
  clearTimeout(endTimer);
  silence();
  audio.stop();
  void P.keepAwake(false);
  await P.exitFullscreen();
  if (sizePop.matches(':popover-open')) sizePop.hidePopover();
  delete el.dataset.locked;
  persist();
  await transition(() => {
    el.hidden = true;
    app.dataset.view = 'home';
    home.inert = false;
    $('#settings').inert = false;
  }, 'close');
  themeColor(null);
  document.title = 'Pleno';
  if ((opts.undo ?? true) && prev.timer.status !== 'done') {
    toast(t('toast.stopped'), { label: t('toast.undo'), run: () => void restore(prev, true) }, 6000);
  }
}

// ── Acciones ───────────────────────────────────────────────────────────────
function update(next: T.TimerState) {
  if (!session) return;
  session = { ...session, timer: next };
  persist();
  scheduleEnd();
  loop();
}

export function toggle() {
  if (!session) return;
  const now = Date.now();
  const s = session.timer;
  if (s.status === 'done') {
    requestClose();
    return;
  }
  update(T.toggle(s, now));
  announce(
    session.timer.status === 'paused'
      ? t('a11y.paused', { time: durationLabel(T.remainingAt(session.timer, now), locale) })
      : t('a11y.resumed'),
  );
}

export function soft() {
  if (!session) return;
  const now = Date.now();
  const s = session.timer;
  silence();
  if (s.status === 'done') {
    update(T.start(T.idle(s.total), now));
    wasEnding = false;
    announce(t('a11y.started', { time: durationLabel(s.total, locale) }));
  } else update(T.addTime(s, MINUTE, now));
}

export function addMinute() {
  if (session && session.timer.status !== 'done') soft();
}

export function invert() {
  store.setting('inverted', !store.settings.inverted);
}

export function resize(delta: number) {
  store.setting('scale', clampScale(store.settings.scale + delta));
}

export function lock(force?: boolean) {
  const on = force ?? !('locked' in el.dataset);
  if (on) el.dataset.locked = '';
  else delete el.dataset.locked;
  lockBtn.setAttribute('aria-pressed', String(on));
  setButton(lockBtn, on ? 'lock' : 'unlock', '', t(on ? 'runner.unlock' : 'runner.lock'));
  lockBtn.title = t(on ? 'runner.unlock' : 'runner.lock');
  if (on && sizePop.matches(':popover-open')) sizePop.hidePopover();
  wake();
}

export const isLocked = () => 'locked' in el.dataset;

export function fullscreen() {
  void P.toggleFullscreen(el);
}

function syncScale() {
  scaleInput.value = String(store.settings.scale);
  scaleInput.style.setProperty('--fill', `${((store.settings.scale - RULES.scaleMin) / (RULES.scaleMax - RULES.scaleMin)) * 100}%`);
}

/** Muestra el candado (y el cursor) un momento tras tocar o mover. */
function wake() {
  delete el.dataset.idle;
  clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => {
    if (session && (isLocked() || session.timer.status === 'running')) el.dataset.idle = '';
  }, 2600);
}

// ── Eventos ────────────────────────────────────────────────────────────────
el.addEventListener('click', (e) => {
  const btn = (e.target as Element).closest<HTMLButtonElement>('[data-r]');
  if (!btn) return;
  const action = btn.dataset.r;
  if (action === 'close') requestClose();
  else if (action === 'toggle') toggle();
  else if (action === 'add') soft();
  else if (action === 'invert') invert();
  else if (action === 'fullscreen') fullscreen();
  else if (action === 'lock') lock();
  else if (action === 'smaller') resize(-0.1);
  else if (action === 'bigger') resize(0.1);
});
el.addEventListener('pointerdown', () => {
  silence();
  wake();
});
el.addEventListener('pointermove', wake, { passive: true });
scaleInput.addEventListener('input', () => store.setting('scale', clampScale(scaleInput.valueAsNumber)));

// Pellizcar para cambiar el tamaño (táctil) y gesto de zoom del trackpad.
const pointers = new Map<number, { x: number; y: number }>();
let pinch: { dist: number; scale: number } | null = null;
const stage = $('.stage', el);
const distance = () => {
  const [a, b] = [...pointers.values()];
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
};
stage.addEventListener('pointerdown', (e) => {
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) pinch = { dist: distance(), scale: store.settings.scale };
});
stage.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && pinch.dist > 0) store.setting('scale', clampScale((pinch.scale * distance()) / pinch.dist));
});
const lift = (e: PointerEvent) => {
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinch = null;
};
stage.addEventListener('pointerup', lift);
stage.addEventListener('pointercancel', lift);
el.addEventListener(
  'wheel',
  (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    store.setting('scale', clampScale(store.settings.scale - e.deltaY * 0.01));
  },
  { passive: false },
);

document.addEventListener('fullscreenchange', () => {
  const on = Boolean(P.fullscreenElement());
  setButton(fsBtn, on ? 'collapse' : 'expand', '', t(on ? 'runner.exitFullscreen' : 'runner.fullscreen'));
  fsBtn.title = t(on ? 'runner.exitFullscreen' : 'runner.fullscreen');
});
if (!P.supportsFullscreen) fsBtn.hidden = true;

store.on(['settings'], () => {
  if (!session) return;
  render();
  fit();
  syncScale();
});

document.fonts?.ready.then(() => {
  metrics = measureMetrics();
  if (session) fit();
});
