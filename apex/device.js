// Detección de dispositivo táctil y utilidades de pantalla completa. Sin dependencias del juego.

// Decide si el dispositivo es táctil. El puntero principal manda: un portátil con
// pantalla táctil sigue siendo "PC" porque su puntero principal es el ratón/trackpad.
export function detectTouchDevice(win = globalThis) {
  const mq = q => { try { return !!win.matchMedia?.(q).matches; } catch { return false; } };
  if (mq('(pointer: coarse)')) return true;
  if (mq('(pointer: fine)') || mq('(any-pointer: fine)')) return false;
  if (mq('(hover: none)')) return true;
  return (win.navigator?.maxTouchPoints || 0) > 0;
}

// Ajuste 'auto' | 'pc' | 'touch' -> 'pc' | 'touch'
export function resolveInputMode(setting, detectedTouch) {
  if (setting === 'pc') return 'pc';
  if (setting === 'touch') return 'touch';
  return detectedTouch ? 'touch' : 'pc';
}

// Escucha cambios del tipo de puntero (p. ej. conectar un ratón a una tablet).
export function watchPointerChanges(callback, win = globalThis) {
  const lists = [];
  for (const q of ['(pointer: coarse)', '(any-pointer: fine)', '(hover: none)']) {
    try {
      const m = win.matchMedia?.(q);
      if (!m) continue;
      m.addEventListener ? m.addEventListener('change', callback) : m.addListener?.(callback);
      lists.push(m);
    } catch { /* navegador antiguo */ }
  }
  return () => lists.forEach(m => m.removeEventListener ? m.removeEventListener('change', callback) : m.removeListener?.(callback));
}

// ---------- Pantalla completa ----------
const root = () => document.documentElement;

export const fullscreenSupported = () =>
  !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) &&
  !!(root().requestFullscreen || root().webkitRequestFullscreen);

export const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

// En Chrome/Edge, bloquear la tecla Esc hace que el navegador exija mantenerla pulsada
// (~1 s) para salir de la pantalla completa; una pulsación corta llega al juego (pausa).
// En Firefox/Safari no existe esta API y Esc sale de la pantalla completa de forma nativa.
async function lockEscape() {
  try { await navigator.keyboard?.lock?.(['Escape']); return true; } catch { return false; }
}
function unlockEscape() {
  try { navigator.keyboard?.unlock?.(); } catch { /* sin soporte */ }
}

export async function enterFullscreen() {
  if (isFullscreen()) return true;
  const el = root();
  try {
    const result = (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' });
    if (result?.then) await result;
  } catch {
    return false;
  }
  await lockEscape();
  return isFullscreen();
}

export async function exitFullscreen() {
  unlockEscape();
  if (!isFullscreen()) return true;
  try {
    const result = (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    if (result?.then) await result;
  } catch {
    return false;
  }
  return !isFullscreen();
}

// Avisa de cualquier cambio (también cuando el usuario sale con Esc mantenida).
export function onFullscreenChange(callback) {
  const handler = () => { if (!isFullscreen()) unlockEscape(); callback(isFullscreen()); };
  document.addEventListener('fullscreenchange', handler);
  document.addEventListener('webkitfullscreenchange', handler);
  return () => {
    document.removeEventListener('fullscreenchange', handler);
    document.removeEventListener('webkitfullscreenchange', handler);
  };
}
