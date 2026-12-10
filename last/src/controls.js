// Cada fase tiene un plazo real. El tiempo de pausa se excluye explícitamente.
export class RoundClock {
  start(seconds, now = performance.now()) {
    this.end = now + seconds * 1000;
    this.frozen = null;
  }
  remaining(now = performance.now()) {
    return Math.max(0, (this.end - (this.frozen ?? now)) / 1000);
  }
  pause(now = performance.now()) {
    this.frozen ??= now;
  }
  resume(now = performance.now()) {
    if (this.frozen !== null) this.end += now - this.frozen;
    this.frozen = null;
  }
}
export function turn(yaw, pitch, dx, dy, scale, invert) {
  // La cámara mira hacia -Z. Un ángulo vertical positivo mira hacia abajo.
  return [
    yaw + dx * scale,
    Math.max(-0.15, Math.min(1.33, pitch + dy * scale * (invert ? -1 : 1))),
  ];
}
export function pointerControl(canvas, active, lost, hint) {
  let pending = false,
    owned = false,
    attempt = 0;
  const locked = () => document.pointerLockElement === canvas;
  function fail() {
    pending = false;
    if (active() && !locked()) hint();
  }
  function capture() {
    if (!active() || locked() || pending) return;
    if (!canvas.requestPointerLock) {
      fail();
      return;
    }
    pending = true;
    let id = ++attempt;
    try {
      canvas.requestPointerLock()?.catch(() => {
        if (id === attempt && pending) fail();
      });
    } catch {
      fail();
    }
  }
  function release() {
    attempt++;
    owned = false;
    pending = false;
    if (locked()) document.exitPointerLock();
  }
  document.addEventListener("pointerlockerror", () => {
    if (pending) fail();
  });
  document.addEventListener("pointerlockchange", () => {
    if (locked()) {
      pending = false;
      if (!active()) release();
      else owned = true;
    } else if (owned) {
      owned = false;
      if (active()) lost();
    }
  });
  return { capture, release, locked };
}
