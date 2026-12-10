import test from "node:test";
import assert from "node:assert/strict";
import { World, dt } from "../src/physics.js";
import { fresh, parseProfile } from "../src/profile.js";
import { createMap, inside, maps } from "../src/maps.js";
const tick = (w, n) => {
  for (let i = 0; i < n && !w.ended; i++) w.tick();
};
const ids = Array.from({ length: 31 }, (_, i) => i + 1);
test("El suelo se mantiene estable y no se puede saltar dos veces en el aire", () => {
  const w = new World({ id: 0, mode: "entreno" }),
    p = w.players[0];
  tick(w, 400);
  assert.equal(p.y, 0);
  p.input.jump = true;
  w.tick();
  tick(w, 10);
  p.input.jump = true;
  tick(w, 15);
  assert.equal(p.jumps, 1);
  assert.ok(p.y > 1.5);
  tick(w, 120);
  assert.equal(p.y, 0);
  assert.equal(p.jumps, 1);
});
test("El salto se puede guardar antes de aterrizar y en el margen al salir", () => {
  const w = new World({ id: 0, mode: "entreno" }),
    p = w.players[0];
  p.x = 11.15;
  p.input.x = 1;
  tick(w, 4);
  assert.equal(p.floor, null);
  p.input.jump = true;
  w.tick();
  assert.ok(p.vy > 0);
  p.x = 0;
  p.input.x = 0;
  p.y = 0.2;
  p.vy = -4;
  p.input.jump = true;
  tick(w, 6);
  assert.equal(p.jumps, 2);
});
test("Punto de control y plataforma móvil", () => {
  const w = new World({ id: 7, mode: "entreno" }),
    p = w.players[0];
  p.cp = 4;
  p.y = -16;
  w.tick();
  assert.equal(p.floor.index, 4);
  let offset = p.x - p.floor.x;
  tick(w, 200);
  assert.ok(Math.abs(p.x - p.floor.x - offset) < 0.00001);
});
test("Las puertas falsas no se atraviesan y las verdaderas se descubren al tocar", () => {
  const w = new World({ id: 3, mode: "entreno" }),
    p = w.players[0];
  const row = w.m.rows[0];
  for (let good of [false, true]) {
    let h = row.find((d) => d.good === good);
    p.z = h.z - 2;
    p.x = h.x;
    p.input.z = 1;
    tick(w, 28);
    assert.equal(p.z > h.z, good);
    assert.equal(h.known, true);
    assert.equal(h.open, good);
  }
});
test("El contrarreloj y el entrenamiento ignoran el temporizador", () => {
  for (let mode of ["entreno", "reloj"]) {
    let w = new World({ id: 0, mode, limit: 1 });
    tick(w, 120);
    assert.ok(!w.ended);
  }
});
test("Caída simultánea y desempate al agotarse el tiempo", () => {
  let w = new World({ id: 4, ids: [0, 1, 2], quota: 1 });
  for (const a of w.players.slice(1)) a.y = -7;
  w.tick();
  assert.ok(w.ended);
  assert.equal(w.rank()[0].n, 0);
  w = new World({ id: 0, ids: [0, 1, 2], limit: dt });
  w.tick();
  assert.ok(w.ended);
  assert.equal(new Set(w.rank()).size, 3);
});
test("La memoria siempre ofrece al menos un panel válido", () => {
  let m = createMap(6);
  for (let i = 0; i < 12000; i++) {
    m.update(i * dt, dt);
    assert.ok(m.tiles.some((b) => b.active && b.symbol === m.target));
  }
});
test("Los cinco pisos de hexágonos se rompen y se regeneran en modo infinito", () => {
  let w = new World({ id: 1, mode: "infinita" }),
    p = w.players[0],
    b = p.floor;
  assert.equal(w.m.tiles.length, 455);
  assert.ok(inside(b, p.x, p.z));
  tick(w, 70);
  assert.ok(!b.active);
  tick(w, 210);
  assert.ok(b.active);
});
test("El progreso exportado se recupera, se rechazan datos inválidos", () => {
  let p = fresh();
  p.stars = 50;
  p.records[2] = 30.5;
  assert.deepEqual(parseProfile(JSON.stringify(p)), p);
  p.look[1] = 100;
  assert.throws(() => parseProfile(JSON.stringify(p)));
});
for (let m of maps)
  test(m.name + " · clasificación con 31 rivales", () => {
    const w = new World({
      id: m.id,
      ids,
      seed: 123,
      difficulty: 55,
      quota: m.race ? (m.id === 9 ? 1 : 24) : 16,
      limit: 120,
    });
    tick(w, 7201);
    assert.ok(w.ended);
    assert.equal(new Set(w.rank()).size, 31);
    assert.ok(w.players.every((p) => Number.isFinite(p.x + p.y + p.z)));
    if (m.race) assert.ok(w.finished.length >= w.quota);
    else assert.ok(w.out.length >= 15);
  });
test("La final se puede ganar en los dos extremos de dificultad", () => {
  for (let difficulty of [1, 100])
    for (let seed = 0; seed < 12; seed++) {
      const w = new World({
        id: 9,
        ids: [1, 2, 3],
        difficulty,
        seed,
        quota: 1,
        limit: 120,
      });
      tick(w, 7201);
      assert.ok(w.finished.length > 0);
    }
});
