import {
  doorContact,
  hazardContact,
  gate,
  radius,
  height,
} from "./collisions.js";
import { createMap, inside, top, local, rng, clamp } from "./maps.js";
import { decide } from "./ai.js";
export const dt = 1 / 60;
export const names =
  "Tú Nube Píxel Kora Trueno Kiwi Rayo Brisa Zeta Pipa Chispa Menta Nilo Luna Atlas Coco Vega Sushi Lima Rizo Nébula Bongo Foco Sombra Nano Cobre Tito Mimo Duna Sol Orión Chicle".split(
    " ",
  );
export class World {
  constructor(
    {
      id,
      ids = [0],
      seed = 123,
      difficulty = 50,
      intensity = 1,
      mode = "rápida",
      limit = 130,
      quota = 1,
      speed = 8,
    },
    event = () => {},
  ) {
    this.m = createMap(
      id,
      seed,
      intensity,
      mode === "infinita" || mode === "entreno",
    );
    this.event = event;
    this.skill = difficulty / 100;
    this.rand = rng(seed + 999);
    this.mode = mode;
    this.speed = speed;
    this.limit = limit;
    this.quota = quota;
    this.time = this.frame = 0;
    this.finished = [];
    this.out = [];
    this.players = ids.map((n, i) => {
      let p = {
        n,
        name: names[n],
        style: n % 6,
        lane: this.rand() * 2 - 1,
        progress: 0,
        cp: 0,
        input: {},
        buff: 0,
        cool: 0,
        dive: 0,
        hit: 0,
        spawn: 0,
        stuck: 0,
        jumps: 0,
        face: 0,
        score: 0,
        think: i % 7,
        pace: n
          ? Math.min(
              1,
              0.72 +
                0.2 * this.skill +
                this.rand() * 0.09 +
                [0.03, -0.04, 0.02, 0, -0.02, 0][n % 6],
            )
          : 1,
      };
      this.reset(p, i);
      return p;
    });
  }
  reset(p, i = -1) {
    const m = this.m;
    let b = m.tiles[p.cp],
      u = 0,
      v = 0;
    if (!m.race) {
      let safe = m.tiles.filter(
        (c) => c.active && !c.warning && !c.bridge && !c.layer,
      );
      // Distribución sin repetir una casilla hasta haber recorrido la arena.
      const centre = safe.reduce(
        (a, c) =>
          !a || Math.hypot(c.x, c.z + 4) < Math.hypot(a.x, a.z + 4) ? c : a,
        null,
      );
      const slot = Math.max(i, 0);
      b =
        safe[(safe.indexOf(centre) + slot * 17) % safe.length] ||
        m.tiles.find((c) => c.active);
      if (i >= 0 && m.id === 4) u = slot < safe.length ? -0.61 : 0.61;
    } else if (i >= 0) {
      let cols = m.id === 2 ? 7 : 9;
      u =
        (((i + Math.floor(cols / 2)) % cols) - Math.floor(cols / 2)) *
        (m.id === 2 ? 1.18 : 2.1);
      v = (m.id === 2 ? 2 : 3) - Math.floor(i / cols) * (m.id === 2 ? 1.12 : 2);
    } else {
      u = (this.rand() - 0.5) * Math.min(b.w * 0.6, 5);
      if (m.haz.some((h) => h.b === b)) v = -b.d * 0.32;
    }
    if (m.id === 8) {
      // La salida no debe coincidir con el pivote de la barra.
      const bar = m.haz.find((h) => h.b === b);
      if (bar) {
        const lane = i < 0 ? 0 : Math.floor(i / 9);
        const angle = bar.angle + ((lane % 2 ? -1 : 1) * Math.PI) / 2;
        const reach = 2.1 + Math.floor(lane / 2) * 1.25;
        u = Math.cos(angle) * reach;
        v = Math.sin(angle) * reach;
      }
    }
    p.x = b.x + u * b.c + v * b.s;
    p.z = b.z + v * b.c - u * b.s;
    p.y = top(b, p.x, p.z);
    p.px = p.x;
    p.py = p.y;
    p.pz = p.z;
    p.floor = b;
    p.vx = p.vy = p.vz = p.dive = p.hit = p.cool = p.buff = p.stuck = 0;
    p.coyote = 0.1;
    p.progress = b.index;
    p.goal = null;
    p.face = b.rot;
    if (i < 0) {
      p.spawn = 0.65;
      this.event("reset", p);
    }
  }
  rank() {
    const active = this.players.filter((p) => !p.out && !p.done);
    active.sort((a, b) => b.score - a.score || b.y - a.y || a.n - b.n);
    return this.finished.concat(active, this.out.slice().reverse());
  }
  tick() {
    if (this.ended) return;
    const m = this.m;
    this.frame++;
    this.time = this.frame * dt;
    m.update(this.time, dt);
    for (const p of this.players) {
      if (p.done || p.out) continue;
      p.px = p.x;
      p.py = p.y;
      p.pz = p.z;
      if (p.n && --p.think <= 0) {
        decide(p, this);
        p.think = 3 + Math.floor((1 - this.skill) * 8 + this.rand() * 3);
      }
      this.move(p);
    }
    for (let i = 0; i < this.players.length; i++) {
      let a = this.players[i];
      if (a.done || a.out) continue;
      for (let j = 0; j < i; j++) {
        const b = this.players[j];
        if (b.done || b.out || Math.abs(a.y - b.y) >= height) continue;
        let dx = a.x - b.x,
          dz = a.z - b.z,
          l = dx * dx + dz * dz;
        if (l >= (2 * radius) ** 2) continue;
        let r = Math.sqrt(l) || 0.001,
          k = ((2 * radius - r) * 0.45) / r;
        if (!l) dx = 0.001;
        for (const p of [a, b]) {
          let s = p === a ? k : -k;
          p.x += dx * s;
          p.z += dz * s;
          this.solid(p);
        }
      }
    }
    const solo = ["entreno", "reloj", "infinita"].includes(this.mode);
    if (
      !solo &&
      (this.time >= this.limit ||
        (m.race
          ? this.finished.length >= this.quota
          : this.players.length - this.out.length <= this.quota))
    )
      this.ended = true;
    if (solo && (this.out.length || this.finished.length)) this.ended = true;
  }
  solid(p) {
    for (let h of this.m.haz) {
      if ((h.type !== "door" && h.type !== "gate") || !doorContact(p, h))
        continue;
      if (h.type === "door") {
        h.known = true;
        if (h.good) {
          h.open = true;
          this.event("door", p);
          continue;
        }
      }
      if (Math.abs(p.px - h.x) >= h.r - gate.inset + radius) {
        p.x = h.x + Math.sign(p.px - h.x) * (h.r - gate.inset + radius);
        p.vx = 0;
      } else {
        p.z = h.z + (p.pz <= h.z ? -1 : 1) * (gate.halfDepth + radius + 0.0001);
        p.vz = 0;
      }
    }
  }
  move(p) {
    let m = this.m,
      b = p.floor,
      a = p.input;
    p.land = Math.max(0, (p.land || 0) - dt);
    p.hit -= dt;
    p.spawn -= dt;
    p.dive -= dt;
    p.cool -= dt;
    p.buff -= dt;
    if (a.jump) p.buff = 0.135;
    if (b && !b.active) {
      p.floor = b = null;
      p.coyote = 0;
    }
    if (b) {
      p.x += b.dx;
      p.y += b.dy;
      p.z += b.dz;
      if (b.omega) {
        const dx = p.x - b.x,
          dz = p.z - b.z;
        const angle = b.omega * dt,
          sn = Math.sin(angle),
          cs = Math.cos(angle);
        p.x = b.x + dx * cs - dz * sn;
        p.z = b.z + dz * cs + dx * sn;
      }
      p.coyote = 0.105;
    } else p.coyote -= dt;
    if (p.buff > 0 && p.coyote > 0 && p.hit < 0) {
      p.vy = 8.65;
      p.floor = b = null;
      p.coyote = p.buff = 0;
      p.jumps++;
      this.event("jump", p);
    }
    let x = a.x || 0,
      z = a.z || 0,
      len = Math.max(1, Math.hypot(x, z));
    if (x || z) p.face = Math.atan2(x, z);
    if (a.dive && p.cool <= 0 && p.hit < 0) {
      p.dive = 0.31;
      p.cool = 1.15;
      p.vy = Math.max(2.4, p.vy * 0.5);
      p.floor = b = null;
      p.coyote = 0;
      this.event("dive", p);
    }
    a.jump = a.dive = false;
    let f =
        1 -
        Math.exp(-dt * (p.hit > 0 ? 1 : b?.kind === "ice" ? 3 : b ? 19 : 5.8)),
      speed = (this.speed * p.pace) / len;
    p.vx += (x * speed - p.vx) * f;
    p.vz += (z * speed - p.vz) * f;
    if (p.dive > 0) {
      p.vx = Math.sin(p.face) * 13;
      p.vz = Math.cos(p.face) * 13;
    }
    p.x += (p.vx + (b?.kind === "wind" ? 4.5 : 0)) * dt;
    p.z += (p.vz + (b?.kind === "belt" ? 3 : b?.kind === "boost" ? 5 : 0)) * dt;
    this.solid(p);
    p.vy -= 22 * dt;
    p.y += p.vy * dt;
    let floor = null,
      height = -Infinity;
    for (const c of m.tiles) {
      if (Math.abs(c.y - p.y) > 3 || !inside(c, p.x, p.z, 0.12)) continue;
      let h = top(c, p.x, p.z);
      if (
        h >= height &&
        p.vy <= 0 &&
        p.y <= h + 0.015 &&
        p.py >= h - (b ? 0.28 : 0.12)
      ) {
        height = h;
        floor = c;
      }
    }
    p.floor = floor;
    if (floor) {
      if (!b && p.vy < -3) this.event("land", p);
      p.y = height;
      p.vy = 0;
      if (m.id === 1 && floor.breakAt === Infinity)
        floor.breakAt =
          this.time + Math.max(0.19, 0.83 - this.time * 0.006) / m.intensity;
      if (m.race) {
        p.progress = floor.index;
        if (floor.cp && floor.index > p.cp) {
          p.cp = floor.index;
          this.event("cp", p);
        }
        if (floor.kind === "spring" && p.z > floor.z + 4.85 && p.vz > 2) {
          p.vy = 12.4;
          p.floor = null;
          p.coyote = 0;
          this.event("spring", p);
        }
        if (
          floor.finish &&
          (m.id === 9
            ? Math.hypot(p.x - floor.x, p.z - floor.z) < 2.5
            : local(floor, p.x, p.z)[1] >= 0)
        ) {
          p.done = true;
          p.time = this.time;
          this.finished.push(p);
          this.event("finish", p);
          return;
        }
      }
    }
    if (m.race) {
      let c = m.path[p.progress],
        v = local(c, p.x, p.z)[1];
      p.score = p.progress + clamp(0.5 + v / c.d, 0, 0.99);
      p.stuck = Math.hypot(p.x - p.px, p.z - p.pz) < 0.022 ? p.stuck + dt : 0;
    } else p.score = p.y + 0.001 * Math.hypot(p.x, p.z) * -1;
    for (const h of m.haz) {
      if (p.hit > 0 || !hazardContact(p, h)) continue;
      let dx = p.x - h.x,
        dz = p.z - h.z;
      if (h.type === "bar" || h.type === "hammer") {
        const ax = Math.cos(h.angle),
          az = Math.sin(h.angle);
        const direction = Math.sign(h.speed * (dx * ax + dz * az)) || 1;
        dx = -az * direction;
        dz = ax * direction;
      }
      p.hit = 0.42;
      p.dive = 0;
      p.vy = 5.1;
      p.floor = null;
      p.coyote = 0;
      p.vx = (dx / Math.max(1, Math.hypot(dx, dz))) * 7;
      p.vz = (dz / Math.max(1, Math.hypot(dx, dz))) * 7;
      this.event("hit", p);
    }
    if (p.y < m.bottom || (m.id === 2 && p.y < m.path[p.cp].y - 6)) {
      if (m.race || this.mode === "entreno") this.reset(p);
      else {
        p.out = true;
        p.time = this.time;
        this.out.push(p);
        this.event("out", p);
      }
    }
  }
}
