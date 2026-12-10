import test from "node:test";
import assert from "node:assert/strict";
import { RoundClock, turn, pointerControl } from "../src/controls.js";
test("La intro y la cuenta expiran aunque se pierdan fotogramas", () => {
  const clock = new RoundClock();
  clock.start(2.9, 100);
  assert.equal(clock.remaining(1550), 1.45);
  assert.equal(clock.remaining(7321), 0);
  clock.start(3, 7321);
  assert.equal(clock.remaining(10321), 0);
});
test("Pausar durante la presentación o cuenta no consume tiempo", () => {
  const clock = new RoundClock();
  clock.start(3, 200);
  clock.pause(1200);
  assert.equal(clock.remaining(24000), 2);
  clock.resume(24200);
  assert.equal(clock.remaining(25100), 1.1);
  assert.equal(clock.remaining(26200), 0);
});
test("El ratón mira a la derecha y hacia arriba, con inversión vertical opcional", () => {
  const [yaw, pitch] = turn(0, 0.43, 25, -20, 0.005, false);
  assert.ok(yaw > 0 && pitch < 0.43);
  assert.ok(turn(0, 0.43, 25, -20, 0.005, true)[1] > 0.43);
  assert.ok(turn(0, 0.43, 0, 5000, 0.005, false)[1] < Math.PI / 2);
});
test("Salir de la captura mediante Esc pausa una vez y abrir el menú no vuelve a pausar", async () => {
  const doc = (globalThis.document = new EventTarget());
  const set = (v) => {
    doc.pointerLockElement = v;
    doc.dispatchEvent(new Event("pointerlockchange"));
  };
  doc.exitPointerLock = () => set(null);
  let inGame = true,
    pauses = 0,
    errors = 0;
  const canvas = {
    requestPointerLock() {
      set(this);
    },
  };
  const m = pointerControl(
    canvas,
    () => inGame,
    () => pauses++,
    () => errors++,
  );
  m.capture();
  assert.ok(m.locked());
  set(null);
  assert.equal(pauses, 1);
  m.capture();
  inGame = false;
  m.release();
  assert.equal(pauses, 1);
  set(canvas);
  assert.ok(!m.locked());
  canvas.requestPointerLock = () => Promise.reject(Error());
  inGame = true;
  m.capture();
  await Promise.resolve();
  assert.equal(errors, 1);
  delete globalThis.document;
});
