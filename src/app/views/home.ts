/*!
 * Pleno · app/views/home.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 */
import { clockText, durationLabel, MINUTE } from '../../core/format.ts';
import { $, h, icon } from '../dom.ts';
import { lang, locale, t } from '../i18n.ts';
import { resolveColor, store, useColor, type SavedTimer } from '../store.ts';
import { swatch, syncChecked } from './palette.ts';

const PRESETS = [1, 5, 10, 25, 45].map((m) => m * MINUTE);

export interface HomeActions {
  startTimer: (t: { duration: number; colorId: string; name: string | null }) => void;
  editTimer: (timer: SavedTimer) => void;
  openPalette: () => void;
}

export function initHome(actions: HomeActions) {
  const panel = $<HTMLButtonElement>('#panel');
  const panelDigits = $('#panel-digits');
  const panelColor = $('#panel-color');
  const presets = $('#presets');
  const quick = $('#quick-swatches');
  const modeToggle = $('#mode-toggle');
  const recentsBlock = $('#recents-block');
  const recents = $('#recents');
  const saved = $('#saved');
  const empty = $('#saved-empty');

  let lastDraft = -1;

  function renderPanel() {
    const { draft, settings } = store.state;
    const c = resolveColor(settings.colorId, lang);
    const text = clockText(draft);
    if (panelDigits.textContent !== text) {
      panelDigits.textContent = text;
      if (lastDraft !== -1) {
        panelDigits.classList.remove('tick');
        void panelDigits.offsetWidth; // reinicia la animación
        panelDigits.classList.add('tick');
      }
    }
    lastDraft = draft;
    panelColor.textContent = `${c.name} · ${t(settings.inverted ? 'mode.blackLong' : 'mode.colorLong')}`;
    panel.setAttribute(
      'aria-label',
      t('home.panelLabel', { time: durationLabel(draft, locale), color: c.name, mode: t(settings.inverted ? 'mode.blackLong' : 'mode.colorLong') }),
    );
    for (const b of presets.querySelectorAll<HTMLButtonElement>('button')) {
      b.setAttribute('aria-pressed', String(Number(b.value) === draft));
    }
  }

  function renderPresets() {
    presets.replaceChildren(
      ...PRESETS.map((ms) => {
        const b = h('button', { type: 'button', value: String(ms), attrs: { 'aria-pressed': 'false' } }, t('home.min', { n: ms / MINUTE }));
        b.addEventListener('click', () => store.set('draft', ms));
        return b;
      }),
    );
  }

  let quickKey = '';
  function renderQuick() {
    const { settings, colors } = store.state;
    const legend = quick.querySelector('legend');
    const ids = settings.quick.includes(settings.colorId) ? settings.quick : [settings.colorId, ...settings.quick].slice(0, 5);
    const key = `${ids.join()}|${colors.map((c) => c.id + c.hex + c.name).join()}`;
    if (key === quickKey) {
      syncChecked(quick, 'quick-color', settings.colorId);
      return;
    }
    quickKey = key;
    const more = h('button', { type: 'button', class: 'swatch-more', title: t('home.moreColors'), attrs: { 'aria-label': t('home.moreColors') } }, icon('more'));
    more.addEventListener('click', actions.openPalette);
    quick.replaceChildren(
      ...(legend ? [legend] : []),
      ...ids.map((id) => swatch(resolveColor(id, lang), 'quick-color', id === settings.colorId, useColor)),
      more,
    );
  }

  function renderMode() {
    const inverted = store.settings.inverted;
    for (const r of modeToggle.querySelectorAll<HTMLInputElement>('input')) r.checked = (r.value === 'black') === inverted;
  }
  modeToggle.addEventListener('change', (e) => {
    store.setting('inverted', (e.target as HTMLInputElement).value === 'black');
  });

  function renderRecents() {
    const list = store.state.recents;
    recentsBlock.hidden = list.length === 0;
    recents.replaceChildren(
      ...list.map((r) => {
        const c = resolveColor(r.colorId, lang);
        const b = h(
          'button',
          { type: 'button', class: 'chip-recent', attrs: { 'aria-label': t('home.recentLabel', { time: durationLabel(r.duration, locale), color: c.name }) } },
          h('span', { class: 'c', style: { '--c': c.hex } }),
          clockText(r.duration),
        );
        b.addEventListener('click', () => {
          store.set('draft', r.duration);
          useColor(c.id);
        });
        return b;
      }),
    );
  }

  function renderSaved() {
    const list = store.state.timers;
    empty.hidden = list.length > 0;
    saved.replaceChildren(
      ...list.map((timer) => {
        const c = resolveColor(timer.colorId, lang);
        const main = h(
          'button',
          { type: 'button', class: 'item-main', attrs: { 'aria-label': t('home.play', { name: timer.name }) } },
          h('span', { class: 'item-swatch', style: { '--c': c.hex } }, icon('play')),
          h(
            'span',
            { class: 'item-text' },
            h('span', { class: 'item-name' }, timer.name),
            h('span', { class: 'item-sub' }, `${clockText(timer.duration)} · ${c.name}`),
          ),
        );
        main.addEventListener('click', () => actions.startTimer({ duration: timer.duration, colorId: c.id, name: timer.name }));
        const edit = h('button', { type: 'button', class: 'icon-btn sm', title: t('home.edit', { name: timer.name }), attrs: { 'aria-label': t('home.edit', { name: timer.name }) } }, icon('edit'));
        edit.addEventListener('click', () => actions.editTimer(timer));
        return h('li', { class: 'item' }, main, edit);
      }),
    );
  }

  renderPresets();
  const all = () => {
    renderPanel();
    renderQuick();
    renderMode();
    renderRecents();
    renderSaved();
  };
  all();
  store.on(['draft', 'settings'], () => {
    renderPanel();
    renderQuick();
    renderMode();
  });
  store.on(['recents', 'colors'], renderRecents);
  store.on(['timers', 'colors'], () => {
    renderSaved();
    renderPanel();
    renderQuick();
  });
  store.on(['settings'], () => {
    renderSaved();
  });
}
