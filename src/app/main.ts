/*!
 * Pleno · app/main.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Punto de entrada. Es un módulo ES que se ejecuta al importarse:
 *   <script type="module" src="app/main.js"></script>
 * No hay servidor de aplicación: todo son ficheros estáticos.
 */
import './components/time-wheel.ts';
import { $, canViewTransition, installFallbacks, toast, transition } from './dom.ts';
import { lang, t, translate } from './i18n.ts';
import { resolveColor, store } from './store.ts';
import { initHome } from './views/home.ts';
import * as runner from './views/runner.ts';
import { initSettings } from './views/settings.ts';
import { askAlarm, editTimer, openPalette, pickTime } from './views/sheets.ts';
import { audio } from './audio.ts';

const root = document.documentElement;
const app = $('#app');
const home = $('#home');
const settings = $('#settings');
const sizePop = $('#size-pop');

// ── Apariencia: color, modo y tamaño como variables CSS ────────────────────
let lastFavicon = '';
function favicon(hex: string) {
  if (hex === lastFavicon) return;
  lastFavicon = hex;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9.5" fill="#14302a"/><circle cx="16" cy="16" r="8.4" fill="none" stroke="#f6f5f1" stroke-width="2.2"/><path d="M16 16V9.6A6.4 6.4 0 0 1 22.4 16Z" fill="${hex}"/></svg>`;
  $<HTMLLinkElement>('#favicon').href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function applyAppearance() {
  const s = store.settings;
  const color = resolveColor(s.colorId, lang);
  root.style.setProperty('--timer', color.hex);
  root.style.setProperty('--scale', String(s.scale));
  root.dataset.mode = s.inverted ? 'black' : 'color';
  favicon(color.hex);
}

// ── Navegación (con historial: el botón «atrás» funciona como se espera) ───
type View = 'home' | 'settings';

async function show(view: View, kind: 'forward' | 'back') {
  if (app.dataset.view === view) return;
  await transition(() => {
    home.hidden = view !== 'home';
    settings.hidden = view !== 'settings';
    app.dataset.view = view;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, kind);
  const focus = view === 'settings' ? $('[data-action="back"]') : $('[data-action="settings"]');
  focus.focus({ preventScroll: true });
}

function openSettings() {
  history.pushState({ view: 'settings' }, '', '#ajustes');
  void show('settings', 'forward');
}

function closeSettings() {
  if (history.state?.view === 'settings') history.back();
  else {
    history.replaceState({ view: 'home' }, '', location.pathname + location.search);
    void show('home', 'back');
  }
}

addEventListener('popstate', (e) => {
  const view = (e.state as { view?: string } | null)?.view;
  if (runner.isOpen() && view !== 'runner') {
    void runner.close();
    return;
  }
  if (view === 'runner' && !runner.isOpen()) {
    history.replaceState({ view: 'home' }, '');
    return;
  }
  if (view === 'settings') void show('settings', 'forward');
  else void show('home', 'back');
});

// ── Empezar (y la pregunta de la alarma, solo la primera vez) ──────────────
async function start(opts: { duration: number; colorId: string; name: string | null }) {
  if (opts.duration <= 0) return;
  audio.unlock(); // dentro del gesto del usuario: así la alarma podrá sonar
  if (!store.settings.alarmAsked) await askAlarm();
  await runner.open(opts);
}

document.addEventListener('click', (e) => {
  const el = (e.target as Element | null)?.closest<HTMLElement>('[data-action]');
  if (!el) return;
  switch (el.dataset.action) {
    case 'settings':
      openSettings();
      break;
    case 'back':
      closeSettings();
      break;
    case 'edit-time':
      void pickTime(store.state.draft).then((ms) => ms && store.set('draft', ms));
      break;
    case 'start':
      void start({ duration: store.state.draft, colorId: store.settings.colorId, name: null });
      break;
    case 'new-timer':
      void editTimer();
      break;
  }
});

// ── Teclado ────────────────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
  if (document.querySelector('dialog[open]')) return;
  const target = e.target as HTMLElement;
  const typing = Boolean(target.closest('input:not([type="radio"]):not([type="checkbox"]), textarea, time-wheel'));

  if (runner.isOpen()) {
    if (sizePop.matches(':popover-open') && e.key === 'Escape') return;
    if (typing && e.key !== 'Escape') return;
    // Con el foco en un botón, Espacio pulsa ese botón (lo normal en la web).
    if (e.key === ' ' && target.closest('button, a, summary')) return;
    const actions: Record<string, () => void> = {
      ' ': runner.toggle,
      Escape: () => (runner.isLocked() ? runner.lock(false) : runner.requestClose()),
      '+': () => runner.resize(0.1),
      '=': () => runner.resize(0.1),
      '-': () => runner.resize(-0.1),
      _: () => runner.resize(-0.1),
      i: runner.invert,
      f: runner.fullscreen,
      l: () => runner.lock(),
      m: runner.addMinute,
    };
    const run = actions[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (run) {
      e.preventDefault();
      run();
    }
    return;
  }

  if (typing || app.dataset.view !== 'home') return;
  if (e.key === ' ' && !target.closest('button, a, label')) {
    e.preventDefault();
    void start({ duration: store.state.draft, colorId: store.settings.colorId, name: null });
  } else if (e.key.toLowerCase() === 'i') {
    store.setting('inverted', !store.settings.inverted);
  }
});

// ── Service worker: funciona sin conexión y se puede instalar ──────────────
async function registerServiceWorker() {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if (!('serviceWorker' in navigator) || !isSecureContext || local) return;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
    reg.addEventListener('updatefound', () => {
      const next = reg.installing;
      next?.addEventListener('statechange', () => {
        if (next.state === 'installed' && navigator.serviceWorker.controller) {
          toast(t('toast.updated'), { label: t('toast.reload'), run: () => location.reload() }, 12000);
        }
      });
    });
  } catch {
    /* Sin service worker la app funciona igual, solo que no sin conexión. */
  }
}

// ── Arranque ───────────────────────────────────────────────────────────────
translate();
installFallbacks();
if (canViewTransition) root.classList.add('vt');
applyAppearance();
store.on(['settings', 'colors'], applyAppearance);

initHome({
  startTimer: (o) => void start(o),
  editTimer: (timer) => void editTimer(timer),
  openPalette,
});
initSettings();

if (location.hash === '#ajustes') {
  history.replaceState({ view: 'settings' }, '', '#ajustes');
  home.hidden = true;
  settings.hidden = false;
  app.dataset.view = 'settings';
} else {
  history.replaceState({ view: 'home' }, '');
}

const saved = store.state.session;
const restoring = saved ? runner.restore(saved) : Promise.resolve();

// Sin transiciones hasta que todo está en su sitio: al recargar con una
// cuenta en marcha no se ve cómo cambia el modo ni cómo crecen los números.
void Promise.all([restoring, document.fonts?.ready]).finally(() =>
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('booting'))),
);

void registerServiceWorker();
