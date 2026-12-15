/*!
 * Pleno · app/components/time-wheel.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * <time-wheel max="59" value="25" label="Minutos" unit="min">
 * Rueda de selección con scroll-snap nativo (táctil, rueda del ratón y
 * trackpad), accesible como spinbutton (flechas, Re Pág/Av Pág, Inicio/Fin).
 * Emite «input» mientras gira y «change» al detenerse.
 */

const HAS_SCROLLEND = 'onscrollend' in globalThis;
const ITEM = 44;

export class TimeWheel extends HTMLElement {
  static observedAttributes = ['max', 'value', 'label', 'unit'];

  #max = 59;
  #value = 0;
  #list = document.createElement('div');
  #unit = document.createElement('span');
  #raf = 0;
  #settle = 0;
  #silent = false;
  #silentTimer = 0;
  #ready = false;

  connectedCallback() {
    if (this.#ready) return;
    this.#ready = true;
    this.tabIndex = 0;
    this.setAttribute('role', 'spinbutton');
    this.setAttribute('aria-valuemin', '0');
    this.#list.className = 'wheel-list';
    this.#unit.className = 'wheel-unit';
    this.#unit.setAttribute('aria-hidden', 'true');
    this.append(this.#list, this.#unit);
    this.#render();

    this.#list.addEventListener('scroll', () => this.#onScroll(), { passive: true });
    if ('onscrollend' in window) this.#list.addEventListener('scrollend', () => this.#onSettle());
    this.#list.addEventListener('click', (e) => {
      const item = (e.target as HTMLElement).closest<HTMLElement>('[data-v]');
      if (item) this.setValue(Number(item.dataset.v), { smooth: true, emit: true });
    });
    this.addEventListener('keydown', (e) => this.#onKey(e));
    // Coloca la rueda cuando ya tiene tamaño (p. ej., al abrirse el diálogo).
    new ResizeObserver(() => this.#scrollTo(this.#value, false)).observe(this);
  }

  attributeChangedCallback(name: string, _old: string | null, next: string | null) {
    if (name === 'max') {
      this.#max = Math.max(0, Number(next ?? 59));
      this.setAttribute('aria-valuemax', String(this.#max));
      if (this.#ready) this.#render();
    } else if (name === 'value') {
      this.setValue(Number(next ?? 0));
    } else if (name === 'label') {
      this.setAttribute('aria-label', next ?? '');
    } else if (name === 'unit') {
      this.#unit.textContent = next ?? '';
    }
  }

  get value() {
    return this.#value;
  }

  set value(v: number) {
    this.setValue(v);
  }

  setValue(v: number, opts: { smooth?: boolean; emit?: boolean } = {}) {
    const next = Math.min(this.#max, Math.max(0, Math.round(Number.isFinite(v) ? v : 0)));
    const changed = next !== this.#value;
    this.#value = next;
    this.#aria();
    if (this.#ready) this.#scrollTo(next, opts.smooth ?? false);
    if (changed && opts.emit) {
      this.dispatchEvent(new Event('input', { bubbles: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  #render() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i <= this.#max; i++) {
      const item = document.createElement('div');
      item.className = 'wheel-item';
      item.dataset.v = String(i);
      item.textContent = String(i).padStart(2, '0');
      frag.append(item);
    }
    this.#list.replaceChildren(frag);
    this.#aria();
  }

  #aria() {
    this.setAttribute('aria-valuenow', String(this.#value));
    this.setAttribute('aria-valuetext', `${this.#value} ${this.getAttribute('unit') ?? ''}`.trim());
    for (const el of this.#list.children) el.classList.toggle('is-current', Number((el as HTMLElement).dataset.v) === this.#value);
  }

  /** Los desplazamientos hechos por código no emiten eventos: solo los del usuario. */
  #scrollTo(v: number, smooth: boolean) {
    if (Math.abs(this.#list.scrollTop - v * ITEM) < 1) return;
    this.#silent = true;
    clearTimeout(this.#silentTimer);
    this.#silentTimer = window.setTimeout(() => (this.#silent = false), smooth ? 700 : 80);
    this.#list.scrollTo({ top: v * ITEM, behavior: smooth ? 'smooth' : 'instant' });
  }

  #onScroll() {
    if (this.#silent) return;
    cancelAnimationFrame(this.#raf);
    this.#raf = requestAnimationFrame(() => {
      const v = Math.min(this.#max, Math.max(0, Math.round(this.#list.scrollTop / ITEM)));
      if (v !== this.#value) {
        this.#value = v;
        this.#aria();
        this.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    // Plan B para navegadores sin «scrollend».
    if (!HAS_SCROLLEND) {
      clearTimeout(this.#settle);
      this.#settle = setTimeout(() => this.#onSettle(), 140);
    }
  }

  #onSettle() {
    if (this.#silent) {
      this.#silent = false;
      clearTimeout(this.#silentTimer);
      return;
    }
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #onKey(e: KeyboardEvent) {
    const step: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 };
    let next: number | null = null;
    if (e.key in step) next = this.#value + step[e.key]!;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = this.#max;
    if (next === null) return;
    e.preventDefault();
    this.setValue(next, { smooth: true, emit: true });
  }
}

customElements.define('time-wheel', TimeWheel);

declare global {
  interface HTMLElementTagNameMap {
    'time-wheel': TimeWheel;
  }
}
