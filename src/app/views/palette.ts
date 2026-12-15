/*!
 * Pleno · app/views/palette.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Muestras y cuadrícula de colores. Son radios nativos: el teclado, los
 * lectores de pantalla y el foco funcionan sin código extra.
 */
import { h, icon } from '../dom.ts';
import { lang, t } from '../i18n.ts';
import { allColors, type ResolvedColor } from '../store.ts';

export function swatch(c: ResolvedColor, group: string, checked: boolean, onPick: (id: string) => void): HTMLLabelElement {
  const input = h('input', { type: 'radio', name: group, value: c.id, checked, attrs: { 'aria-label': c.name } });
  input.addEventListener('change', () => input.checked && onPick(c.id));
  return h('label', { class: 'swatch', title: c.name, style: { '--c': c.hex } }, input, h('span', { class: 'chip' }, icon('check')));
}

export interface PaletteOptions {
  group: string;
  selected: string;
  onPick: (id: string) => void;
  onEdit: (id: string) => void;
  onCreate: () => void;
}

export function renderPalette(root: HTMLElement, o: PaletteOptions) {
  const items = allColors(lang).map((c) => {
    const input = h('input', { type: 'radio', name: o.group, value: c.id, checked: c.id === o.selected, attrs: { 'aria-label': c.name } });
    input.addEventListener('change', () => input.checked && o.onPick(c.id));
    const label = h(
      'label',
      { class: 'pal', style: { '--c': c.hex } },
      input,
      h('span', { class: 'pal-preview', attrs: { 'aria-hidden': 'true' } }, '25:00'),
      h('span', { class: 'pal-name' }, c.name),
    );
    if (!c.custom) return label;
    const edit = h('button', { type: 'button', class: 'pal-edit', attrs: { 'aria-label': t('editor.editColor', { name: c.name }) } }, icon('edit'));
    edit.addEventListener('click', () => o.onEdit(c.id));
    return h('div', { class: 'pal-wrap' }, label, edit);
  });
  const create = h('button', { type: 'button', class: 'pal-new' }, icon('plus'), h('span', {}, t('settings.create')));
  create.addEventListener('click', o.onCreate);
  root.replaceChildren(...items, create);
}

/** Marca el color elegido sin volver a pintar (así no se pierde el foco del teclado). */
export function syncChecked(root: ParentNode, group: string, id: string) {
  for (const r of root.querySelectorAll<HTMLInputElement>(`input[name="${group}"]`)) r.checked = r.value === id;
}
