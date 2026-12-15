/*!
 * Pleno · app/platform.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * Lo que depende del dispositivo: pantalla encendida (Screen Wake Lock),
 * pantalla completa (Fullscreen), avisos (Notifications) y vibración.
 * Cada función comprueba si existe antes de usarla.
 */

// ── Pantalla encendida ─────────────────────────────────────────────────────
let lock: WakeLockSentinel | null = null;
let wanted = false;

export const supportsWakeLock = 'wakeLock' in navigator;

export async function keepAwake(on: boolean) {
  wanted = on;
  if (!supportsWakeLock) return;
  if (on && !lock && document.visibilityState === 'visible') {
    try {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => (lock = null), { once: true });
    } catch {
      lock = null; // Batería baja o política del sistema: no pasa nada.
    }
  } else if (!on && lock) {
    await lock.release().catch(() => undefined);
    lock = null;
  }
}

// El sistema suelta el bloqueo al ocultar la pestaña: se recupera al volver.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wanted) void keepAwake(true);
});

// ── Pantalla completa ──────────────────────────────────────────────────────
interface WebkitDoc {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void>;
}
interface WebkitEl {
  webkitRequestFullscreen?: () => Promise<void>;
}

const wdoc = document as Document & WebkitDoc;
export const supportsFullscreen = Boolean(document.fullscreenEnabled || wdoc.webkitFullscreenEnabled);
export const fullscreenElement = () => document.fullscreenElement ?? wdoc.webkitFullscreenElement ?? null;

export async function toggleFullscreen(el: HTMLElement) {
  try {
    if (fullscreenElement()) await (document.exitFullscreen?.() ?? wdoc.webkitExitFullscreen?.());
    else await (el.requestFullscreen?.({ navigationUI: 'hide' }) ?? (el as HTMLElement & WebkitEl).webkitRequestFullscreen?.());
  } catch {
    /* El usuario o el sistema lo han rechazado. */
  }
}

export async function exitFullscreen() {
  if (fullscreenElement()) await (document.exitFullscreen?.() ?? wdoc.webkitExitFullscreen?.())?.catch?.(() => undefined);
}

// ── Avisos del sistema ─────────────────────────────────────────────────────
export type NotifyState = 'granted' | 'default' | 'denied' | 'unsupported';

export const supportsNotifications = 'Notification' in globalThis;

export const notifyState = (): NotifyState =>
  supportsNotifications ? (Notification.permission as NotifyState) : 'unsupported';

/** Pide permiso. Solo se llama tras un gesto explícito del usuario. */
export async function requestNotify(): Promise<NotifyState> {
  if (!supportsNotifications) return 'unsupported';
  if (Notification.permission !== 'default') return Notification.permission as NotifyState;
  try {
    return (await Notification.requestPermission()) as NotifyState;
  } catch {
    return notifyState();
  }
}

export async function notify(title: string, body: string) {
  if (notifyState() !== 'granted') return;
  const options: NotificationOptions = { body, tag: 'pleno-alarm', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png' };
  try {
    // En Android solo valen las notificaciones del service worker.
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) await reg.showNotification(title, { ...options, requireInteraction: true } as NotificationOptions);
    else new Notification(title, options);
  } catch {
    /* Sin aviso: la pantalla y el sonido siguen avisando. */
  }
}

// ── Vibración ──────────────────────────────────────────────────────────────
export const supportsVibration = typeof navigator.vibrate === 'function' && matchMedia('(pointer: coarse)').matches;

export function vibrate(on: boolean) {
  if (!supportsVibration) return;
  navigator.vibrate(on ? [500, 250, 500, 250, 900] : 0);
}
