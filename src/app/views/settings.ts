/*!
 * Pleno · app/views/settings.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 */
import { RULES } from '../../core/tokens.gen.ts';
import { audio } from '../audio.ts';
import { $, h, icon, toast } from '../dom.ts';
import { fmtNumber, t, type Key } from '../i18n.ts';
import * as P from '../platform.ts';
import { ensureIdentity, forgetIdentity, SOUND_IDS, store, useColor, type Settings } from '../store.ts';
import { applyFit, measureMetrics } from './runner.ts';
import { editColor } from './sheets.ts';
import { renderPalette, syncChecked } from './palette.ts';

export const VERSION = '1.0.0';

const setFill = (input: HTMLInputElement) => {
  const min = Number(input.min || 0);
  const max = Number(input.max || 1);
  input.style.setProperty('--fill', `${((input.valueAsNumber - min) / (max - min)) * 100}%`);
};

export function initSettings() {
  const palette = $('#settings-palette');
  $('#s-color-sub').textContent = t('settings.colorSub', { ratio: fmtNumber(RULES.minContrastOnBlack, 1) });
  $('#alarm-sub').textContent = t('settings.alarmOnSub', { s: RULES.alarmMax / 1000 });
  $('#about-version').textContent = t('settings.version', { v: VERSION });

  function renderColors() {
    renderPalette(palette, {
      group: 'settings-palette',
      selected: store.settings.colorId,
      onPick: useColor,
      onEdit: (id) => void editColor(id),
      onCreate: () => void editColor(),
    });
  }

  // Interruptores sencillos ligados a un ajuste.
  const switches: [string, keyof Settings][] = [
    ['#set-inverted', 'inverted'],
    ['#set-stacked', 'stacked'],
    ['#set-awake', 'keepAwake'],
    ['#set-ending', 'endingCue'],
    ['#set-vibrate', 'vibrate'],
  ];
  for (const [sel, key] of switches) {
    const input = $<HTMLInputElement>(sel);
    input.addEventListener('change', () => store.setting(key, input.checked as never));
  }
  if (!P.supportsWakeLock) $('#row-awake').hidden = true;
  if (!P.supportsVibration) $('#row-vibrate').hidden = true;

  // Alarma: activarla aquí también cuenta como «primer uso».
  const alarm = $<HTMLInputElement>('#set-alarm');
  alarm.addEventListener('change', () => {
    audio.unlock();
    store.set('settings', { ...store.settings, alarm: alarm.checked, alarmAsked: true });
  });

  // Avisos del sistema: el permiso se pide solo al activarlo.
  const notify = $<HTMLInputElement>('#set-notify');
  const notifySub = $('#notify-sub');
  function renderNotify() {
    const state = P.notifyState();
    const on = store.settings.notify && state === 'granted';
    notify.checked = on;
    notify.disabled = state === 'unsupported' || state === 'denied';
    const key: Key = state === 'granted' ? (on ? 'settings.notify.granted' : 'settings.notify.off') : (`settings.notify.${state}` as Key);
    notifySub.textContent = t(key);
  }
  notify.addEventListener('change', async () => {
    if (!notify.checked) {
      store.setting('notify', false);
      return;
    }
    const state = await P.requestNotify();
    store.setting('notify', state === 'granted');
    renderNotify();
  });

  // Tamaño de los números, con vista previa a escala.
  const scale = $<HTMLInputElement>('#set-scale');
  scale.min = String(RULES.scaleMin);
  scale.max = String(RULES.scaleMax);
  scale.addEventListener('input', () => {
    store.setting('scale', scale.valueAsNumber);
    setFill(scale);
  });
  const mini = $('.mini-digits');
  const fitMini = () => applyFit(mini, ['25', '00'], 'line', measureMetrics(mini));
  fitMini();
  document.fonts?.ready.then(fitMini);

  // Volumen y sonidos.
  const volume = $<HTMLInputElement>('#set-volume');
  volume.addEventListener('input', () => {
    store.setting('volume', volume.valueAsNumber);
    setFill(volume);
  });
  volume.addEventListener('change', () => audio.preview(store.settings.soundId, store.settings.volume));

  const sounds = $('#sounds');
  const legend = sounds.querySelector('legend');
  sounds.replaceChildren(
    ...(legend ? [legend] : []),
    ...SOUND_IDS.map((id) => {
      const name = t(`sound.${id}` as Key);
      const radio = h('input', { type: 'radio', name: 'sound', value: id, class: 'radio' });
      radio.addEventListener('change', () => {
        store.setting('soundId', id);
        audio.preview(id, store.settings.volume);
      });
      const play = h('button', { type: 'button', class: 'icon-btn sm', title: t('settings.preview', { name }), attrs: { 'aria-label': t('settings.preview', { name }) } }, icon('sound'));
      play.addEventListener('click', () => audio.preview(id, store.settings.volume));
      return h('div', { class: 'row sound' }, h('label', { class: 'sound-pick' }, radio, h('span', {}, name)), play);
    }),
  );

  function render() {
    const s = store.settings;
    for (const [sel, key] of switches) $<HTMLInputElement>(sel).checked = Boolean(s[key]);
    alarm.checked = s.alarm;
    scale.value = String(s.scale);
    setFill(scale);
    volume.value = String(s.volume);
    setFill(volume);
    for (const r of sounds.querySelectorAll<HTMLInputElement>('input[name="sound"]')) r.checked = r.value === s.soundId;
    renderNotify();
  }

  // Privacidad: identificador y borrado en dos pasos.
  void ensureIdentity().then((id) => ($('#device-id').textContent = id));
  const clear = $<HTMLButtonElement>('#clear-data');
  const clearLabel = $('span', clear);
  let armed = 0;
  clear.addEventListener('click', async () => {
    if (!armed) {
      clearLabel.textContent = t('settings.clearConfirm');
      armed = window.setTimeout(() => {
        armed = 0;
        clearLabel.textContent = t('settings.clear');
      }, 4000);
      return;
    }
    clearTimeout(armed);
    armed = 0;
    clearLabel.textContent = t('settings.clear');
    store.reset();
    await forgetIdentity();
    $('#device-id').textContent = await ensureIdentity();
    toast(t('toast.cleared'));
  });

  renderColors();
  render();
  store.on(['colors'], renderColors);
  store.on(['settings', 'colors'], () => {
    syncChecked(palette, 'settings-palette', store.settings.colorId);
    render();
  });
}
