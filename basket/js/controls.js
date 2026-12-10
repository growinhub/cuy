import { storage } from "./storage.js";
export function setupControls({
  settings,
  keys,
  togglePause,
  canvas,
  playing,
  move,
  pause,
}) {
  const $ = (s) => document.querySelector(s),
    dialog = $("#settings"),
    select = $("#control"),
    full = $("#full"),
    info = $("#fullInfo");
  const coarse = matchMedia("(pointer:coarse)"),
    hover = matchMedia("(hover:hover)");
  const active = () =>
    !!(document.fullscreenElement || document.webkitFullscreenElement);
  const root = document.documentElement;
  const request = root.requestFullscreen || root.webkitRequestFullscreen;
  const leave = document.exitFullscreen || document.webkitExitFullscreen;
  let touch,
    hold = 0,
    locked = false,
    revision = 0;
  function cancelHold() {
    clearTimeout(hold);
    hold = 0;
  }
  function describe() {
    full.textContent = active() ? "Salir" : "Activar";
    full.setAttribute("aria-pressed", String(active()));
    info.textContent =
      !request || !leave
        ? "Este navegador no permite la pantalla completa."
        : touch
          ? "Activa o desactiva esta opción desde Ajustes."
          : !active()
            ? "Mantén Esc durante 1 segundo para salir si el navegador lo permite."
            : locked
              ? "Mantén Esc durante 1 segundo para salir."
              : "El navegador puede salir con un solo toque de Esc.";
    full.disabled = !request || !leave;
  }
  async function sync() {
    const current = ++revision;
    cancelHold();
    locked = false;
    describe();
    if (!active() || touch) {
      navigator.keyboard?.unlock?.();
      return;
    }
    try {
      if (navigator.keyboard?.lock) {
        await navigator.keyboard.lock(["Escape"]);
        if (current === revision) {
          locked = true;
          describe();
        }
      }
    } catch {
      /* El navegador conserva su atajo para salir. */
    }
  }
  function controls() {
    touch =
      settings.control === "touch" ||
      (settings.control === "auto" &&
        (coarse.matches || (!hover.matches && navigator.maxTouchPoints > 0)));
    keys.clear();
    $("#game").dataset.control = touch ? "touch" : "pc";
    $("#keyboardSpeed").hidden = touch;
    const help = touch
      ? "Toca o arrastra el dedo a cualquier altura para mover la cesta."
      : "Usa el ratón, las flechas o A y D. Pulsa P para pausar.";
    $(".hint").textContent = help;
    $("#controlInfo").textContent = (touch ? "Táctil · " : "PC · ") + help;
    sync();
  }
  if (!["auto", "touch", "pc"].includes(settings.control))
    settings.control = "auto";
  select.value = settings.control;
  controls();
  select.onchange = () => {
    settings.control = select.value;
    storage.set("settings", settings);
    controls();
  };
  for (const query of [coarse, hover])
    query.addEventListener("change", () => {
      if (settings.control === "auto") controls();
    });
  for (const event of ["fullscreenchange", "webkitfullscreenchange"])
    document.addEventListener(event, sync);
  async function toggleFull() {
    try {
      if (active()) await leave.call(document);
      else await request.call(root);
    } catch {
      info.textContent =
        "El navegador ha bloqueado el cambio. Revisa los permisos de pantalla completa.";
    }
  }
  full.onclick = toggleFull;
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "escape" && active() && !touch) {
      e.preventDefault();
      if (!hold && !e.repeat)
        hold = setTimeout(() => {
          if (active() && !touch) toggleFull();
        }, 1000);
      return;
    }
    if (dialog.open || e.target.matches("input,select,textarea") || touch)
      return;
    if (k === "p" || k === "escape") {
      e.preventDefault();
      if (!e.repeat) togglePause();
    } else if (playing() && ["arrowleft", "arrowright", "a", "d"].includes(k)) {
      e.preventDefault();
      keys.add(k);
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "Escape") cancelHold();
    keys.delete(e.key.toLowerCase());
  });
  function suspend() {
    cancelHold();
    pause();
  }
  window.addEventListener("blur", suspend);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) suspend();
  });
  function pointer(e) {
    if (!playing() || !e.isPrimary) return;
    const mouse = e.pointerType === "mouse";
    if (!mouse && !e.buttons) return;
    if (touch && mouse && !e.buttons) return;
    if (!touch && !mouse && settings.control !== "auto") return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width) move((2 * (e.clientX - rect.left)) / rect.width - 1);
  }
  canvas.addEventListener("pointermove", pointer);
  canvas.addEventListener("pointerdown", (e) => {
    if (playing() && e.isPrimary) {
      canvas.setPointerCapture(e.pointerId);
      pointer(e);
    }
  });
}
