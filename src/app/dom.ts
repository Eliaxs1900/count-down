/*!
 * Pleno · app/dom.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Utilidades pequeñas sobre el DOM estándar. Sin framework: lo que hacía
 * falta de uno (crear nodos, transiciones, órdenes declarativas) cabe aquí.
 */

export function $<T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`No existe ${sel}`);
  return el;
}

export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(sel),
];

type Child = Node | string | null | undefined | false;
type Props<K extends keyof HTMLElementTagNameMap> = Partial<Omit<HTMLElementTagNameMap[K], 'style' | 'dataset'>> & {
  class?: string;
  style?: Record<string, string>;
  data?: Record<string, string>;
  attrs?: Record<string, string | boolean>;
};

/** Crea un elemento: h('button', { class: 'btn', onclick }, 'Texto'). */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props<K> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  const { class: cls, style, data, attrs, ...rest } = props;
  if (cls) el.className = cls;
  if (style) for (const [k, v] of Object.entries(style)) el.style.setProperty(k, v);
  if (data) Object.assign(el.dataset, data);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false) continue;
      el.setAttribute(k, v === true ? '' : v);
    }
  }
  Object.assign(el, rest);
  el.append(...children.filter((c): c is Node | string => c !== null && c !== undefined && c !== false));
  return el;
}

const SVG = 'http://www.w3.org/2000/svg';
/** Icono del sprite de index.html. */
export function icon(name: string, cls = 'i'): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', cls);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(SVG, 'use');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
export const canViewTransition = typeof document.startViewTransition === 'function';

/**
 * Cambia la interfaz con la View Transitions API (Baseline 2025) y, si no
 * la hay o se piden menos animaciones, sin transición. `kind` queda en
 * <html data-vt> para que el CSS elija la animación.
 */
export async function transition(update: () => void, kind = 'fade'): Promise<void> {
  if (!canViewTransition || reducedMotion.matches || document.hidden) {
    update();
    return;
  }
  const root = document.documentElement;
  root.dataset.vt = kind;
  try {
    const vt = document.startViewTransition(update);
    await vt.finished;
  } catch {
    // Si la transición se interrumpe, el cambio ya se ha aplicado.
  } finally {
    delete root.dataset.vt;
  }
}

/**
 * Plan B para Invoker Commands (command / commandfor, Baseline 2025) y para
 * <dialog closedby="any">, en navegadores que aún no los traen.
 */
export function installFallbacks() {
  if (!('command' in HTMLButtonElement.prototype)) {
    document.addEventListener('click', (e) => {
      const btn = (e.target as Element | null)?.closest<HTMLButtonElement>('button[commandfor]');
      if (!btn) return;
      const target = document.getElementById(btn.getAttribute('commandfor') ?? '');
      const command = btn.getAttribute('command') ?? '';
      if (!target) return;
      const ev = new CustomEvent('command', { cancelable: true, detail: { command, source: btn } });
      Object.assign(ev, { command, source: btn });
      if (!target.dispatchEvent(ev)) return;
      if (target instanceof HTMLDialogElement) {
        if (command === 'show-modal' && !target.open) target.showModal();
        else if (command === 'close') target.close(btn.value);
        else if (command === 'request-close') target.requestClose?.(btn.value) ?? target.close(btn.value);
      } else if (command === 'toggle-popover') target.togglePopover();
      else if (command === 'show-popover') target.showPopover();
      else if (command === 'hide-popover') target.hidePopover();
    });
  }
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    document.addEventListener('click', (e) => {
      const el = e.target as Element | null;
      if (el instanceof HTMLDialogElement && el.open && el.getAttribute('closedby') === 'any') {
        // El clic cayó en el fondo (fuera del contenido del diálogo).
        const r = el.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside || e.target === el) el.close();
      }
    });
  }
}

/** Aviso breve con acción opcional (Popover API, en la capa superior). */
let toastTimer = 0;
export function toast(message: string, action?: { label: string; run: () => void }, ms = 4200) {
  const el = $('#toast');
  const text = $('#toast-text', el);
  const btn = $<HTMLButtonElement>('#toast-action', el);
  text.textContent = message;
  btn.hidden = !action;
  btn.onclick = null;
  if (action) {
    btn.textContent = action.label;
    btn.onclick = () => {
      el.hidePopover();
      action.run();
    };
  }
  if (el.matches(':popover-open')) el.hidePopover();
  el.showPopover();
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.matches(':popover-open') && el.hidePopover(), ms);
}

/** Abre un diálogo modal y resuelve con su returnValue al cerrarse. */
export function openDialog(dialog: HTMLDialogElement): Promise<string> {
  dialog.returnValue = '';
  const { promise, resolve } = Promise.withResolvers<string>();
  dialog.addEventListener('close', () => resolve(dialog.returnValue), { once: true });
  if (!dialog.open) dialog.showModal();
  return promise;
}
