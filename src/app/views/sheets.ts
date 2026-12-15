/*!
 * Pleno · app/views/sheets.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Hojas (diálogos <dialog> nativos): elegir tiempo, guardar temporizador,
 * colores, editor de color personalizado y permiso de la alarma.
 */
import { fromSpectrum, type SpectrumPick, type SpectrumRules } from '../../core/color.ts';
import { clockText, digitsToHms, digitsToMs, fromHms, msToDigits, toHms } from '../../core/format.ts';
import { RULES } from '../../core/tokens.gen.ts';
import { audio } from '../audio.ts';
import type { TimeWheel } from '../components/time-wheel.ts';
import { $, openDialog, toast } from '../dom.ts';
import { fmtNumber, lang, t } from '../i18n.ts';
import { notifyState, requestNotify, supportsNotifications, supportsVibration } from '../platform.ts';
import { allColors, resolveColor, store, useColor, type CustomColor, type SavedTimer } from '../store.ts';
import { renderPalette, swatch, syncChecked } from './palette.ts';

export const SPECTRUM: SpectrumRules = {
  minContrastOnBlack: RULES.minContrastOnBlack,
  lightnessMin: RULES.lightnessMin,
  lightnessMax: RULES.lightnessMax,
  chromaMax: RULES.chromaMax,
};

const finePointer = matchMedia('(pointer: fine)');

// ── Elegir tiempo ──────────────────────────────────────────────────────────
const timeDlg = $<HTMLDialogElement>('#time-dialog');
const timeForm = $<HTMLFormElement>('#time-form');
const timeInput = $<HTMLInputElement>('#time-input');
const timeError = $('#time-error');
const wheels = {
  h: $<TimeWheel>('#wheel-h'),
  m: $<TimeWheel>('#wheel-m'),
  s: $<TimeWheel>('#wheel-s'),
};
let timeValue = 0;
let buffer = '';
/** Tras abrir o mover las ruedas, la primera cifra empieza un tiempo nuevo (como un campo seleccionado). */
let fresh = true;

function showTyped() {
  const { h, m, s } = digitsToHms(buffer);
  const two = (n: number) => String(n).padStart(2, '0');
  timeInput.value = h > 0 ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
}

function setTime(ms: number, from: 'wheels' | 'input' | 'open') {
  timeValue = ms;
  timeError.hidden = true;
  const { h, m, s } = toHms(ms, 'floor');
  if (from !== 'wheels') {
    const smooth = from === 'input';
    wheels.h.setValue(h, { smooth });
    wheels.m.setValue(m, { smooth });
    wheels.s.setValue(s, { smooth });
  }
  if (from === 'input') showTyped();
  else {
    fresh = true;
    buffer = msToDigits(ms);
    timeInput.value = clockText(ms, 'floor');
  }
}

for (const [k, w] of Object.entries(wheels)) {
  const unit = k === 'h' ? 'time.h' : k === 'm' ? 'time.min' : 'time.s';
  const label = k === 'h' ? 'time.hours' : k === 'm' ? 'time.minutes' : 'time.seconds';
  w.setAttribute('unit', t(unit));
  w.setAttribute('label', t(label));
  w.addEventListener('input', () => setTime(fromHms({ h: wheels.h.value, m: wheels.m.value, s: wheels.s.value }), 'wheels'));
}

timeInput.addEventListener('beforeinput', (e) => {
  const type = e.inputType;
  if (type === 'insertLineBreak') return;
  e.preventDefault();
  if (type.startsWith('insert')) {
    const digits = (e.data ?? '').replace(/\D/g, '');
    if (!digits) return;
    buffer = ((fresh ? '' : buffer) + digits).replace(/^0+/, '').slice(-6);
  } else if (type === 'deleteContentBackward') {
    buffer = buffer.slice(0, -1);
  } else if (type.startsWith('delete')) {
    buffer = '';
  }
  fresh = false;
  setTime(digitsToMs(buffer), 'input');
  timeInput.setSelectionRange(timeInput.value.length, timeInput.value.length);
});
timeInput.addEventListener('focus', () => {
  buffer = msToDigits(timeValue);
  fresh = true;
  // Todo seleccionado: se ve que la primera cifra empieza de cero. Luego se
  // escribe como en un microondas, de derecha a izquierda.
  requestAnimationFrame(() => timeInput.select());
});
timeInput.addEventListener('blur', () => (timeInput.value = clockText(timeValue, 'floor')));

timeForm.addEventListener('submit', (e) => {
  if (timeValue <= 0) {
    e.preventDefault();
    timeError.hidden = false;
  }
});

export async function pickTime(initial: number): Promise<number | null> {
  setTime(initial, 'open');
  const result = openDialog(timeDlg);
  if (finePointer.matches) requestAnimationFrame(() => timeInput.focus());
  return (await result) === 'ok' && timeValue > 0 ? timeValue : null;
}

// ── Guardar temporizador ───────────────────────────────────────────────────
const saveDlg = $<HTMLDialogElement>('#save-dialog');
const saveForm = $<HTMLFormElement>('#save-form');
const saveTitle = $('#save-title');
const saveName = $<HTMLInputElement>('#save-name');
const saveCount = $('#save-count');
const saveTime = $<HTMLButtonElement>('#save-time');
const saveTimeValue = $('#save-time-value');
const saveSwatches = $('#save-swatches');
const saveDelete = $<HTMLButtonElement>('#save-delete');
const saveError = $('#save-name-error');
let draft: SavedTimer = { id: '', name: '', duration: 0, colorId: '' };

saveName.addEventListener('input', () => {
  saveCount.textContent = `${saveName.value.length}/30`;
  if (saveName.value.trim()) saveError.classList.remove('show');
});
saveTime.addEventListener('click', async () => {
  const ms = await pickTime(draft.duration);
  if (ms) {
    draft.duration = ms;
    saveTimeValue.textContent = clockText(ms);
  }
});
saveForm.addEventListener('submit', (e) => {
  if (!saveName.value.trim()) {
    e.preventDefault();
    saveError.classList.add('show');
    saveName.focus();
  }
});

function renderSaveSwatches() {
  saveSwatches.replaceChildren(
    ...allColors(lang).map((c) => swatch(c, 'save-color', c.id === draft.colorId, (id) => (draft.colorId = id))),
  );
}

export async function editTimer(existing?: SavedTimer) {
  const { draft: current, settings } = store.state;
  draft = existing
    ? { ...existing }
    : { id: `t-${crypto.randomUUID().slice(0, 8)}`, name: '', duration: current, colorId: settings.colorId };
  saveTitle.textContent = t(existing ? 'save.edit' : 'save.new');
  saveName.value = draft.name;
  saveCount.textContent = `${draft.name.length}/30`;
  saveError.classList.remove('show');
  saveTimeValue.textContent = clockText(draft.duration);
  saveDelete.hidden = !existing;
  renderSaveSwatches();

  saveDelete.onclick = () => {
    const before = store.state.timers;
    store.set('timers', before.filter((x) => x.id !== draft.id));
    saveDlg.close('delete');
    toast(t('toast.deleted'), { label: t('toast.undo'), run: () => store.set('timers', before) });
  };

  const result = openDialog(saveDlg);
  if (!finePointer.matches && !existing) {
    // En móvil no abrimos el teclado de golpe: tapa media hoja.
  } else requestAnimationFrame(() => saveName.focus());
  if ((await result) !== 'save') return;
  const timer: SavedTimer = { ...draft, name: saveName.value.trim().slice(0, 30) };
  const list = store.state.timers;
  store.set('timers', existing ? list.map((x) => (x.id === timer.id ? timer : x)) : [...list, timer]);
  toast(t('toast.saved'));
}

// ── Colores ────────────────────────────────────────────────────────────────
const paletteDlg = $<HTMLDialogElement>('#palette-dialog');
const paletteGrid = $('#dialog-palette');
const dialogMode = $('#dialog-mode');

dialogMode.addEventListener('change', (e) => store.setting('inverted', (e.target as HTMLInputElement).value === 'black'));

function renderDialogPalette() {
  renderPalette(paletteGrid, {
    group: 'dialog-palette',
    selected: store.settings.colorId,
    onPick: (id) => {
      useColor(id);
      window.setTimeout(() => paletteDlg.close(), 220);
    },
    onEdit: (id) => void editColor(id),
    onCreate: () => void editColor(),
  });
  for (const r of dialogMode.querySelectorAll<HTMLInputElement>('input')) r.checked = (r.value === 'black') === store.settings.inverted;
}

export function openPalette() {
  renderDialogPalette();
  void openDialog(paletteDlg);
}

store.on(['colors'], () => {
  if (paletteDlg.open) renderDialogPalette();
});
store.on(['settings'], () => {
  if (!paletteDlg.open) return;
  syncChecked(paletteGrid, 'dialog-palette', store.settings.colorId);
  for (const r of dialogMode.querySelectorAll<HTMLInputElement>('input')) r.checked = (r.value === 'black') === store.settings.inverted;
});

// ── Editor de color personalizado ──────────────────────────────────────────
const edDlg = $<HTMLDialogElement>('#editor-dialog');
const edTitle = $('#editor-title');
const edHue = $<HTMLInputElement>('#ed-hue');
const edIntensity = $<HTMLInputElement>('#ed-intensity');
const edLight = $<HTMLInputElement>('#ed-light');
const edName = $<HTMLInputElement>('#ed-name');
const edContrast = $('#editor-contrast');
const edDelete = $<HTMLButtonElement>('#ed-delete');
let pick: SpectrumPick = { hue: 20, light: 0.5, intensity: 0.85 };

const gradient = (stops: string[]) => `linear-gradient(to right, ${stops.join(', ')})`;

function renderEditor() {
  const c = fromSpectrum(pick, SPECTRUM);
  edDlg.style.setProperty('--ed', c.hex);
  const level = c.contrast >= 7 ? t('editor.aaa') : t('editor.aa');
  edContrast.textContent = t('editor.contrast', { ratio: fmtNumber(c.contrast, 1), level });
  const at = (p: Partial<SpectrumPick>) => fromSpectrum({ ...pick, ...p }, SPECTRUM).hex;
  edHue.style.setProperty('--gradient', gradient(Array.from({ length: 13 }, (_, i) => at({ hue: i * 30 }))));
  edIntensity.style.setProperty('--gradient', gradient([0, 0.25, 0.5, 0.75, 1].map((v) => at({ intensity: v }))));
  edLight.style.setProperty('--gradient', gradient([0, 0.25, 0.5, 0.75, 1].map((v) => at({ light: v }))));
}

edHue.addEventListener('input', () => ((pick = { ...pick, hue: edHue.valueAsNumber }), renderEditor()));
edIntensity.addEventListener('input', () => ((pick = { ...pick, intensity: edIntensity.valueAsNumber / 100 }), renderEditor()));
edLight.addEventListener('input', () => ((pick = { ...pick, light: edLight.valueAsNumber / 100 }), renderEditor()));

export async function editColor(id?: string) {
  const existing = id ? store.state.colors.find((c) => c.id === id) : undefined;
  pick = existing?.pick ?? { hue: Math.round(Math.random() * 359), light: 0.45, intensity: 0.9 };
  edTitle.textContent = t(existing ? 'editor.edit' : 'editor.new');
  edHue.value = String(Math.round(pick.hue));
  edIntensity.value = String(Math.round(pick.intensity * 100));
  edLight.value = String(Math.round(pick.light * 100));
  edName.value = existing?.name ?? '';
  edDelete.hidden = !existing;
  renderEditor();

  edDelete.onclick = () => {
    if (!existing) return;
    const s = store.settings;
    store.set('colors', store.state.colors.filter((c) => c.id !== existing.id));
    store.set('settings', {
      ...s,
      colorId: s.colorId === existing.id ? 'red' : s.colorId,
      quick: s.quick.filter((q) => q !== existing.id),
    });
    edDlg.close('delete');
    toast(t('toast.deleted'));
  };

  if ((await openDialog(edDlg)) !== 'save') return;
  const c = fromSpectrum(pick, SPECTRUM);
  const color: CustomColor = {
    id: existing?.id ?? `c-${crypto.randomUUID().slice(0, 8)}`,
    name: edName.value.trim().slice(0, 20) || t('editor.custom'),
    hex: c.hex,
    pick,
  };
  const list = store.state.colors;
  store.set('colors', existing ? list.map((x) => (x.id === color.id ? color : x)) : [...list, color]);
  useColor(color.id);
  toast(t('toast.colorSaved'));
}

// ── Permiso de la alarma (la primera vez que se usa) ───────────────────────
const alarmDlg = $<HTMLDialogElement>('#alarm-dialog');
const alarmBody = $('#alarm-body');

export type AlarmAnswer = 'yes' | 'no' | 'dismiss';

/**
 * Se muestra solo la primera vez que se va a usar la alarma (al pulsar
 * «Empezar»), nunca al cargar la página. Si el usuario acepta, en ese mismo
 * gesto se pide el permiso de avisos del sistema.
 */
export async function askAlarm(): Promise<AlarmAnswer> {
  alarmBody.textContent =
    t('alarm.body') +
    (supportsVibration ? t('alarm.vibrate') : '') +
    (supportsNotifications && notifyState() !== 'denied' ? t('alarm.notify') : '');

  let answer: AlarmAnswer = 'dismiss';
  for (const b of alarmDlg.querySelectorAll<HTMLButtonElement>('[data-alarm]')) {
    b.onclick = () => {
      audio.unlock();
      answer = b.dataset.alarm === 'yes' ? 'yes' : 'no';
      if (answer === 'yes') {
        store.set('settings', { ...store.settings, alarm: true, alarmAsked: true });
        if (supportsNotifications) {
          // Dentro del mismo clic: los navegadores exigen un gesto del usuario.
          void requestNotify().then((state) => store.setting('notify', state === 'granted'));
        }
      } else {
        store.set('settings', { ...store.settings, alarm: false, alarmAsked: true, notify: false });
      }
      alarmDlg.close(answer);
    };
  }
  await openDialog(alarmDlg);
  return answer;
}

export const colorName = (id: string) => resolveColor(id, lang).name;
