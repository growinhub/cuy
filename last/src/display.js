export function isMobile(mode, coarse, phone) {
  return mode === "Móvil" || (mode === "Automático" && (coarse || phone));
}
export function deviceMode(mode) {
  return isMobile(
    mode,
    matchMedia("(pointer:coarse)").matches,
    navigator.userAgentData?.mobile ||
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent),
  );
}
export const isFull = () =>
  Boolean(document.fullscreenElement || document.webkitFullscreenElement);
export const fullLabel = () =>
  isFull() ? "Salir de pantalla completa" : "Entrar en pantalla completa";

// Las pulsaciones breves se resuelven al soltar. Una pulsación larga nunca reanuda una partida en pausa.
export function fullscreenController(mobile, notify, refresh, shortPress) {
  let timer = null,
    held = false,
    exited = false,
    generation = 0;
  const hint = document.getElementById("escapeHold");
  const stop = () => {
    clearTimeout(timer);
    timer = null;
    hint.hidden = true;
  };
  const cancel = () => {
    stop();
    held = false;
  };
  async function change() {
    const token = ++generation;
    refresh();
    if (!isFull() || mobile()) {
      navigator.keyboard?.unlock?.();
      if (held) {
        exited = true;
        stop();
      }
      return;
    }
    try {
      if (!navigator.keyboard?.lock) throw Error();
      await navigator.keyboard.lock(["Escape"]);
      if (token !== generation) return;
      notify("Esc para pausar · Mantén Esc 1 segundo para salir", 2600);
    } catch {
      if (isFull() && token === generation)
        notify("Tu navegador controla Esc en pantalla completa", 2600);
    }
  }
  async function toggle() {
    try {
      if (isFull()) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        await exit.call(document);
      } else {
        const root = document.documentElement;
        const enter = root.requestFullscreen || root.webkitRequestFullscreen;
        if (!enter) throw Error();
        await enter.call(root);
      }
    } catch {
      notify("Pantalla completa no disponible en este navegador");
    }
  }
  function down(e) {
    if (e.code !== "Escape" || mobile() || (!isFull() && !held)) return false;
    e.preventDefault();
    if (held || e.repeat) return true;
    held = true;
    exited = false;
    timer = setTimeout(() => {
      if (held && isFull()) hint.hidden = false;
    }, 170);
    const start = performance.now();
    function check() {
      if (!held || exited || start !== pressStart) return;
      if (performance.now() - start >= 1000) {
        exited = true;
        stop();
        if (isFull()) toggle();
      } else requestAnimationFrame(check);
    }
    pressStart = start;
    requestAnimationFrame(check);
    return true;
  }
  let pressStart = 0;
  function up(e) {
    if (!held || e.code !== "Escape") return false;
    e.preventDefault();
    // Un fotograma lento no debe convertir una pulsación larga en una pausa.
    const pending = !exited && isFull();
    const tap = pending && performance.now() - pressStart < 1000;
    cancel();
    if (tap) shortPress();
    else if (pending) toggle();
    return true;
  }
  document.addEventListener("fullscreenchange", change);
  document.addEventListener("webkitfullscreenchange", change);
  window.addEventListener("blur", cancel);
  return { toggle, change, down, up };
}
