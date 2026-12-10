import test from "node:test";
import assert from "node:assert/strict";
import {
  newRound,
  tickRound,
  catchObject,
  missObject,
  difficultyProfile,
} from "../js/rules.js";
test("combo increases every 3 fruits and resets on miss", () => {
  let s = newRound("classic");
  for (let i = 0; i < 3; i++) catchObject(s, "apple", 10);
  assert.equal(s.score, 40);
  assert.equal(s.combo, 2);
  missObject(s, "apple");
  assert.equal(s.combo, 1);
  assert.equal(s.lives, 2);
});
test("classic ends after 3 lost lives", () => {
  let s = newRound("classic");
  catchObject(s, "bomb", 0);
  missObject(s, "banana");
  catchObject(s, "bomb", 0);
  assert.equal(s.lives, 0);
  assert.equal(s.ended, true);
});
test("timed bomb removes five seconds; misses do not cost lives", () => {
  let s = newRound("timed");
  tickRound(s, 10);
  catchObject(s, "bomb", 0);
  missObject(s, "apple");
  assert.equal(s.time, 45);
  assert.equal(s.lives, 3);
  tickRound(s, 45);
  assert.equal(s.ended, true);
});
test("zen unlimited and no bomb penalty", () => {
  let s = newRound("zen");
  tickRound(s, 1000);
  missObject(s, "apple");
  catchObject(s, "bomb", 0);
  assert.equal(s.ended, false);
  assert.equal(s.lives, 3);
  assert.deepEqual(
    difficultyProfile(s.level, s.mode, s.elapsed),
    difficultyProfile(s.level, s.mode, 0),
  );
});
test("ice lasts 5 seconds and missed special objects are harmless", () => {
  let s = newRound("classic");
  catchObject(s, "ice", 0);
  tickRound(s, 2);
  assert.equal(s.slow, 3);
  tickRound(s, 3);
  assert.equal(s.slow, 0);
  assert.equal(missObject(s, "ice"), false);
  assert.equal(missObject(s, "bomb"), false);
});
test("combo caps at x4; gold multiplies", () => {
  let s = newRound("zen");
  for (let i = 0; i < 15; i++) catchObject(s, "apple", 10);
  assert.equal(s.combo, 4);
  assert.equal(catchObject(s, "gold", 100).amount, 400);
});

test("difficulty is clamped, rounded and assigned to new rounds", async () => {
  const { normalizeDifficulty } = await import("../js/rules.js");
  assert.equal(normalizeDifficulty(-10), 1);
  assert.equal(normalizeDifficulty(200), 100);
  assert.equal(normalizeDifficulty(49.7), 50);
  assert.equal(newRound("zen", 92).level, 92);
  assert.equal(newRound("classic").level, 50);
});
test("every increase in difficulty raises speed and frequency in all modes", async () => {
  const { difficultyProfile } = await import("../js/rules.js");
  for (const mode of ["classic", "timed", "zen"])
    for (let n = 2; n <= 100; n++) {
      const a = difficultyProfile(n - 1, mode, 60),
        b = difficultyProfile(n, mode, 60);
      assert.ok(b.speed > a.speed);
      assert.ok(b.interval < a.interval);
    }
});
test("classic progression stays bounded and zen remains constant", async () => {
  const { difficultyProfile } = await import("../js/rules.js");
  assert.deepEqual(
    difficultyProfile(100, "classic", 120),
    difficultyProfile(100, "classic", 9999),
  );
  assert.deepEqual(
    difficultyProfile(100, "zen", 0),
    difficultyProfile(100, "zen", 9999),
  );
  assert.ok(difficultyProfile(100, "classic", 9999).speed <= 2.21);
});
test("arrival scheduler leaves time to cross the distance at minimum keyboard speed", async () => {
  const { planArrival } = await import("../js/rules.js");
  const prev = { time: 4, x: -10 };
  const a = planArrival(1, prev, 10, 5, 14, 0.8);
  assert.ok(a.time >= 4 + 20 / 6.48 + 0.18);
  assert.ok(a.delay > 0);
  const b = planArrival(1, null, 0, 5, 14, 0.8);
  assert.equal(b.delay, 0);
});

test("v1.2 increases speed and spawn frequency at every difficulty without exceeding the classic cap", () => {
  for (const mode of ["classic", "timed", "zen"])
    for (let n = 1; n <= 100; n++) {
      const p = (n - 1) / 99;
      const ramp = mode === "classic" ? 1 : 0;
      const oldSpeed = (0.58 + 0.88 * p) * (1 + 0.15 * ramp),
        oldInterval = (2.65 - 1.82 * p) * (1 - 0.12 * ramp);
      const next = difficultyProfile(n, mode, 120);
      assert.ok(next.speed / oldSpeed > 1.3 && next.speed / oldSpeed < 1.4);
      assert.ok(next.interval < oldInterval);
      assert.ok(next.interval >= 0.56 && next.speed <= 2.21);
    }
});
test("arrival planner still permits keyboard travel across successive catches at maximum difficulty", async () => {
  const { planArrival } = await import("../js/rules.js");
  for (const mode of ["classic", "timed", "zen"]) {
    const profile = difficultyProfile(100, mode, 120);
    let now = 0,
      previous = null;
    for (let i = 0; i < 200; i++) {
      const x = Math.sin(i * 1.7) * 12;
      const speed =
        (3.05 + ((i % 7) * 0.55) / 6) * [0.83, 1, 1.13][i % 3] * profile.speed;
      const a = planArrival(now, previous, x, speed, 13.7, profile.interval);
      if (previous) {
        assert.ok(
          a.time - previous.time + 1e-9 >=
            Math.abs(x - previous.x) / 6.48 + 0.18,
        );
        assert.ok(a.time - previous.time + 1e-9 >= profile.interval * 0.72);
      }
      now += a.delay + profile.interval;
      previous = a;
    }
  }
});
test("Interfaz en español sin selector de idioma", async () => {
  const { readFileSync } = await import("node:fs");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="es">/);
  assert.match(html, /Sweet Basket/);
  assert.match(html, /Dificultad/);
  assert.doesNotMatch(html, /data-i18n|id="language"/);
  for (const mode of ["auto", "pc", "touch"])
    assert.ok(html.includes('value="' + mode + '"'));
});
