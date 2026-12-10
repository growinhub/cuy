import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { World, dt } from "../src/physics.js";
import { inside, createMap } from "../src/maps.js";
import { hazardContact, doorContact } from "../src/collisions.js";
import { isMobile } from "../src/display.js";
import { fresh, parseProfile } from "../src/profile.js";

test("Controles automáticos, selección manual y guardados anteriores", () => {
  assert.equal(isMobile("Automático", true, false), true);
  assert.equal(isMobile("Automático", false, false), false);
  assert.equal(isMobile("PC", true, true), false);
  assert.equal(isMobile("Móvil", false, false), true);
  const old = fresh();
  delete old.settings.device;
  old.stars = 75;
  const loaded = parseProfile(JSON.stringify(old));
  assert.equal(loaded.settings.device, "Automático");
  assert.equal(loaded.stars, 75);
});
test("El área de apoyo se contrae con el hexágono", () => {
  const m = createMap(1),
    b = m.tiles[0];
  b.breakAt = 1;
  assert.ok(inside(b, b.x + 1, b.z));
  m.update(0.9, dt);
  assert.ok(!inside(b, b.x + 1, b.z));
  assert.ok(inside(b, b.x, b.z));
  m.update(1, dt);
  assert.ok(!inside(b, b.x, b.z));
});
test("El eje de una barra desaparece junto con su disco", () => {
  const m = createMap(8),
    h = m.haz[0],
    p = { x: h.x, y: h.y, z: h.z };
  assert.ok(hazardContact(p, h));
  h.b.active = false;
  assert.ok(!hazardContact(p, h));
});
test("El extremo del martillo y el brazo tienen anchos distintos", () => {
  const h = createMap(0).haz.find((h) => h.type === "hammer");
  h.angle = 0;
  const p = { x: h.x + h.r, z: h.z + 0.95, y: h.y };
  assert.ok(hazardContact(p, h));
  p.x = h.x + h.r * 0.5;
  assert.ok(!hazardContact(p, h));
  p.x = h.x + h.r;
  p.y = h.y + 1.5;
  assert.ok(!hazardContact(p, h));
});
test("Las bolas de nieve y los láseres respetan los bordes y la altura del salto", () => {
  for (const id of [7, 5]) {
    const h = createMap(id).haz.find(
      (h) => h.type === (id === 7 ? "snow" : "laser"),
    );
    const p = { x: h.x + h.r + 0.25, z: h.z, y: h.y };
    assert.ok(hazardContact(p, h));
    p.x += 0.3;
    assert.ok(!hazardContact(p, h));
    p.x = h.x;
    p.y = h.y + (id === 7 ? 2.6 : 0.82);
    assert.ok(!hazardContact(p, h));
  }
});
test("Una puerta cerrada solo tiene colisión a su altura y dentro de su perfil", () => {
  const h = createMap(3).haz[0],
    p = { x: h.x, z: h.z, y: h.y };
  assert.ok(doorContact(p, h));
  p.y = h.y + 4.2;
  assert.ok(!doorContact(p, h));
  p.y = h.y;
  p.z += 0.73;
  p.x += h.r + 0.32;
  assert.ok(!doorContact(p, h));
});
test("Los 32 participantes salen separados y sin tocar los ejes", () => {
  for (const id of [1, 4, 6, 8]) {
    const w = new World({ id, ids: Array.from({ length: 32 }, (_, i) => i) });
    for (const [i, p] of w.players.entries()) {
      assert.ok(inside(p.floor, p.x, p.z));
      assert.ok(!w.m.haz.some((h) => hazardContact(p, h)));
      for (let j = 0; j < i; j++)
        assert.ok(
          Math.hypot(p.x - w.players[j].x, p.z - w.players[j].z) > 0.86,
        );
    }
  }
});
test("La cámara y las sombras siguen al jugador entre rondas con dorsales discontinuos", async () => {
  // Geometrías y cámara de Three.js reales, sin necesidad de GPU en la prueba de Node.
  const gradient = { addColorStop() {} };
  const ctx = {
    createRadialGradient: () => gradient,
    createLinearGradient: () => gradient,
    fillRect() {},
    fillText() {},
    strokeText() {},
  };
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  globalThis.window = new EventTarget();
  try {
    const { View } = await import("../src/view.js");
    class Headless extends View {
      init() {
        this.camera = new T.PerspectiveCamera(54, 1.6, 0.08, 230);
        this.renderer = {
          render: (scene, cam) => {
            cam.updateMatrixWorld();
            scene.updateMatrixWorld();
          },
        };
      }
    }
    const data = fresh(),
      v = new Headless(null, data.settings);
    for (const id of [0, 1, 6, 8, 4, 2, 7, 5, 3, 9]) {
      const w = new World({ id, ids: [0, 31, 9, 13, 22, 17, 5, 4] });
      const p = w.players[0];
      v.load(w.m);
      for (const [state, t] of [
        ["intro", 0.95],
        ["intro", 0.65],
        ["intro", 0.15],
        ["count", 0],
        ["run", 0],
      ]) {
        v.draw(w, p, data.look, dt, state, 1, null, t);
      }
      assert.ok(
        Math.abs(
          v.camera.position.distanceTo(new T.Vector3(p.x, p.y + 1, -p.z)) - 7,
        ) < 0.001,
      );
      assert.ok(v.shadows.has(31));
    }
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
});
