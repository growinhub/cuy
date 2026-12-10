export const MODES = ["classic", "timed", "zen"];
export function newRound(mode, level = 50) {
  return {
    mode,
    level: normalizeDifficulty(level),
    score: 0,
    streak: 0,
    combo: 1,
    lives: 3,
    time: 60,
    caught: 0,
    slow: 0,
    elapsed: 0,
    ended: false,
  };
}
export function tickRound(s, dt) {
  if (s.ended) return;
  s.elapsed += dt;
  s.slow = Math.max(0, s.slow - dt);
  if (s.mode === "timed") {
    s.time = Math.max(0, s.time - dt);
    if (s.time === 0) s.ended = true;
  }
}
export function catchObject(s, type, points) {
  if (s.ended) return { kind: "none", amount: 0 };
  if (type === "bomb") {
    if (s.mode === "zen") return { kind: "none", amount: 0 };
    s.streak = 0;
    s.combo = 1;
    if (s.mode === "classic") s.lives--;
    else s.time = Math.max(0, s.time - 5);
    s.ended = s.lives <= 0 || (s.mode === "timed" && s.time <= 0);
    return { kind: "bomb", amount: s.mode === "timed" ? -5 : -1 };
  }
  if (type === "ice") {
    s.slow = 5;
    return { kind: "ice", amount: 0 };
  }
  s.streak++;
  s.caught++;
  s.combo = Math.min(4, 1 + Math.floor(s.streak / 3));
  let amount = points * s.combo;
  s.score += amount;
  return { kind: "fruit", amount };
}
export function missObject(s, type) {
  if (s.ended || type === "ice" || type === "bomb") return false;
  s.streak = 0;
  s.combo = 1;
  if (s.mode === "classic") {
    s.lives--;
    s.ended = s.lives <= 0;
  }
  return true;
}

export function normalizeDifficulty(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(100, Math.max(1, Math.round(n))) : 50;
}
// Bounded progression: the 100% setting never grows without limit.
export function difficultyProfile(level, mode = "zen", elapsed = 0) {
  const p = (normalizeDifficulty(level) - 1) / 99;
  const ramp = mode === "classic" ? Math.min(1, Math.max(0, elapsed) / 120) : 0;
  return {
    speed: (0.8 + 1.12 * p) * (1 + 0.15 * ramp),
    interval: (2.2 - 1.56 * p) * (1 - 0.12 * ramp),
  };
}
// Reserve landing times in simulation seconds; allow keyboard travel even at its lowest speed.
export function planArrival(now, previous, x, speed, fallDistance, interval) {
  const travel = fallDistance / speed;
  const natural = now + travel;
  const arrival = previous
    ? Math.max(
        natural,
        previous.time +
          Math.max(interval * 0.72, Math.abs(x - previous.x) / 6.48 + 0.18),
      )
    : natural;
  return { time: arrival, x, delay: Math.max(0, arrival - natural) };
}
