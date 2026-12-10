import { clamp, local, inside } from "./maps.js";
export const styles = [
  "Competitivo",
  "Prudente",
  "Impulsivo",
  "Estratégico",
  "Explorador",
  "Saltador",
];
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// Grafo local de saltos. Valorar dos movimientos evita preferir una isla sin salida.
function options(m, b) {
  if (!b.links)
    b.links = m.tiles.filter(
      (c) =>
        c !== b &&
        c.Y === b.Y &&
        Math.hypot(b.X - c.X, b.Z - c.Z) <
          (m.id === 1 ? 4 : m.id === 8 ? 10.2 : 7.3),
    );
  return b.links;
}
function escape(p, m, b, world) {
  let best = -Infinity,
    goal = b;
  for (let c of options(m, b)) {
    if (!c.active || c.warning) continue;
    let free = 0;
    for (let d of options(m, c)) if (d.active && !d.warning) free++;
    const near = world.players.some(
      (q) => q !== p && !q.out && dist(q, c) < 1.6,
    );
    const score =
      free * (p.style === 3 ? 1 : 0.4) +
      world.rand() * 3 -
      (near ? 2 : 0) -
      (p.style === 1 ? 0.12 : 0) * Math.hypot(c.x, c.z) -
      (c === p.last ? 3 : 0);
    if (score > best) {
      best = score;
      goal = c;
    }
  }
  p.last = b;
  return goal;
}
export function decide(p, w) {
  const m = w.m,
    d = w.skill,
    r = w.rand,
    b = p.floor || m.tiles[p.progress] || m.tiles[0],
    input = p.input;
  let x = b.x,
    z = b.z,
    jump = false,
    go = true;
  if (m.race) {
    const i = p.progress,
      next = m.path[i + 1] || b;
    const track = m.path[i];
    x = next.x + next.dx * 14;
    z = next.z + next.dz * 14;
    let side =
      p.lane * Math.max(0, next.w / 2 - 1.6) * (m.id === 2 ? 0.35 : 0.85);
    x += side * next.c;
    z -= side * next.s;
    if (m.id === 3) {
      const row = m.rows.find((row) => row[0].z > p.z - 0.8);
      if (row) {
        let open = row.filter((h) => h.open),
          list =
            open.length && p.style !== 4
              ? open
              : row.filter((h) => !h.known || h.open);
        if (
          p.row !== row ||
          (p.door.known && !p.door.open) ||
          (open.length && !p.door.open && p.style !== 4)
        ) {
          p.row = row;
          p.door = list
            .map((h) => [
              h,
              Math.abs(h.x - p.x) + r() * (p.style === 4 ? 15 : 6 - d * 5),
            ])
            .sort((a, b) => a[1] - b[1])[0][0];
        }
        x = p.door.x;
        z = row[0].z + 1;
        if (Math.abs(x - p.x) > 1.4 && z - p.z < 2) z = p.z;
      }
    }
    let edge = track.d / 2 - local(track, p.x, p.z)[1];
    if (
      p.floor &&
      edge < (m.id === 9 ? 1.5 : 1.12) + (1 - d) * 0.3 &&
      i < m.path.length - 1
    ) {
      const gap =
        Math.hypot(track.x - next.x, track.z - next.z) - (next.d + track.d) / 2;
      if (
        gap > 0.25 ||
        next.kind === "lift" ||
        track.kind === "lift" ||
        (m.id === 2 && next.y - p.y > 0.55)
      ) {
        if (Math.abs(x - p.x) > 6 && m.id !== 2 && edge > 0.55) z = p.z;
        else jump = true;
      }
    }
    if (track.kind === "spring") jump = false;
    for (const h of m.haz) {
      if (Math.abs(h.z - p.z) > 6 || h.type === "door") continue;
      if (
        h.type === "gate" &&
        !h.open &&
        h.z > p.z &&
        h.z - p.z < 2 &&
        Math.abs(p.x) < 5.4
      )
        go = false;
      if (
        (h.type === "snow" || h.type === "laser") &&
        h.z > p.z &&
        h.z - p.z < 4 &&
        Math.abs(h.x - p.x) < h.r + 2
      ) {
        if (h.type === "snow") x = h.x > 0 ? -5 : 5;
        jump = true;
      }
      if (
        (h.type === "bar" || h.type === "hammer") &&
        dist(p, h) < h.r + 1.5 &&
        h.z - p.z > -1.2
      )
        jump = true;
    }
    if (i === m.path.length - 1) {
      x = track.x;
      z = track.z;
    }
    if (m.id === 9 && i < m.path.length - 1) {
      x =
        next.X +
        Math.sin((w.time + 0.68) * m.intensity * 1.15 + next.index) *
          (next.kind === "move" ? 2.45 : 0) +
        side * 0.32;
      if (edge > 2 && Math.abs(x - p.x) > 2.1) z = p.z + 3;
      if (
        !p.floor &&
        p.hit <= 0 &&
        p.vy < 0 &&
        edge < 0 &&
        next.z - next.d / 2 > p.z + 0.28 &&
        p.y > next.y
      )
        input.dive = true;
    }
    if (p.stuck > 1) {
      p.lane = r() * 2 - 1;
      jump = true;
      p.stuck = 0;
    }
    if (
      p.floor &&
      edge > 6 &&
      d > 0.76 &&
      p.style !== 1 &&
      m.id !== 3 &&
      m.id !== 2 &&
      r() < 0.08
    )
      input.dive = true;
  } else if (m.id === 6) {
    if (p.phase !== m.phase) {
      p.phase = m.phase;
      if (m.phase === "choose") {
        const choices = m.tiles.filter((c) => c.symbol === m.target);
        p.goal =
          r() < 0.03 + 0.25 * (1 - d)
            ? m.tiles[Math.floor(r() * m.tiles.length)]
            : choices.sort((a, b) => dist(p, a) - dist(p, b))[0];
        p.wait = w.time + r() * (1.15 - d);
      } else p.goal = null;
    }
    if (p.goal && w.time > p.wait) {
      x = p.goal.x;
      z = p.goal.z;
    } else if (!p.goal) {
      x = b.x;
      z = b.z;
    }
  } else {
    if (
      p.floor &&
      (!p.goal ||
        !p.goal.active ||
        p.goal.warning ||
        dist(p, p.goal) < 1.25 ||
        w.time > p.until)
    ) {
      p.goal = escape(p, m, b, w);
      p.until = w.time + 1.3;
      if (m.id !== 1 && !b.warning && r() < 0.55) p.goal = b;
    }
    if (p.goal) {
      x = p.goal.x;
      z = p.goal.z;
    }
    if (m.id === 8) jump = r() < 0.32 + d * 0.45;
    if (
      m.id === 4 &&
      p.floor &&
      p.goal !== b &&
      Math.hypot(p.x - b.x, p.z - b.z) > 1.35
    )
      jump = true;
    if (m.id === 1 && p.floor && p.style === 5) jump = true;
  }
  let dx = x - p.x,
    dz = z - p.z,
    len = Math.hypot(dx, dz);
  if (r() < 0.022 * (1 - d) && p.floor) {
    go = false;
    jump = false;
  }
  if (len < 0.32) go = false;
  input.x = go ? dx / len : 0;
  input.z = go ? dz / len : 0;
  if (jump && p.floor && r() < 0.8 + 0.2 * d) input.jump = true;
  p.state = go ? (jump ? "saltar" : "avanzar") : "esperar";
}
