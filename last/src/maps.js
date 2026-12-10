export const maps = [
  [
    "Circuito del caos",
    "50bafa",
    "1468cf",
    "00e6bd",
    "ff386d",
    "Corre, salta los huecos y cruza la meta",
  ],
  [
    "Hexágonos del vacío",
    "6547ba",
    "6d40d9",
    "27edff",
    "ff619a",
    "Cambia de baldosa antes de que se rompa",
  ],
  [
    "Torre giratoria",
    "ff9c77",
    "b34bd2",
    "ffc84b",
    "07e2de",
    "Sube por la espiral hasta la cima",
  ],
  [
    "Puertas misteriosas",
    "32d2c8",
    "008ba8",
    "a3f943",
    "ff5463",
    "Busca una puerta que se abra en cada fila",
  ],
  [
    "Océano de plataformas",
    "69ddec",
    "127fd2",
    "ffd24b",
    "ff526d",
    "Salta a tierra firme cuando aparezca el aviso",
  ],
  [
    "Fábrica de neón",
    "241955",
    "272052",
    "00fcff",
    "ff36de",
    "Esquiva las barreras y aprovecha las cintas",
  ],
  [
    "Memoria extrema",
    "fe8aab",
    "7438af",
    "ffdb39",
    "ff426d",
    "Memoriza los símbolos y busca el que se indique",
  ],
  [
    "Tormenta de hielo",
    "91cafa",
    "5487cf",
    "cbffff",
    "ff6449",
    "Frena con tiempo y esquiva las bolas de nieve",
  ],
  [
    "Discos del destino",
    "384dba",
    "5729a9",
    "fff065",
    "fc4279",
    "Salta las barras y evita los discos en alerta",
  ],
  [
    "La corona final",
    "ff995b",
    "8438cb",
    "ffca23",
    "ff4079",
    "¡Sé el primero en tocar la corona!",
  ],
].map(([name, sky, base, accent, danger, goal], id) => ({
  name,
  sky,
  base,
  accent,
  danger,
  goal,
  id,
  race: ![1, 4, 6, 8].includes(id),
}));
export const clamp = (v, l, h) => Math.max(l, Math.min(v, h)),
  tau = Math.PI * 2;
export function rng(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const symbols = ["★", "●", "▲", "◆", "✚", "☾"],
  hues = ["ff4161", "00bdff", "ffa400", "9846f3", "00c792", "ed52b4"];
export function createMap(id, seed = 1, intensity = 1, endless = false) {
  const rand = rng(seed),
    tiles = [],
    haz = [],
    rows = [],
    path = [],
    m = {
      ...maps[id],
      tiles,
      haz,
      rows,
      path,
      intensity,
      endless,
      phase: "",
      target: 0,
      round: 0,
      remaining: 3,
    };
  function tile(x, z, y, w, d, opt = {}) {
    const b = {
      x,
      z,
      y,
      w,
      d,
      X: x,
      Z: z,
      Y: y,
      dx: 0,
      dz: 0,
      dy: 0,
      rot: 0,
      slope: 0,
      tilt: 0,
      active: true,
      warning: false,
      index: tiles.length,
      kind: "floor",
      ...opt,
    };
    b.c = Math.cos(b.rot);
    b.s = Math.sin(b.rot);
    tiles.push(b);
    return b;
  }
  function hazard(type, b, x, z, r, speed, extra = {}) {
    let h = {
      type,
      x,
      z,
      X: x,
      Z: z,
      y: b.Y,
      r,
      speed,
      angle: 0,
      phase: rand() * tau,
      b,
      ...extra,
    };
    haz.push(h);
    return h;
  }
  if (m.race) {
    let y = 0,
      z = 0,
      N = [15, 0, 24, 14, 0, 16, 0, 15, 0, 13][id];
    for (let i = 0; i < N; i++) {
      const tower = id === 2,
        last = i === N - 1,
        a = (i * Math.PI) / 12;
      let gap = 0,
        w = 22,
        d = 12,
        x = 0,
        opt = { cp: i % 4 === 0, finish: last };
      if (tower) {
        x = 21 * (1 - Math.cos(a));
        z = 21 * Math.sin(a);
        w = 10;
        d = 6.9;
        y = i * 1.03;
        opt.rot = a;
        opt.slope = 0.15;
        if (i % 6 === 3) {
          opt.kind = "lift";
          opt.slope = 0;
        }
        if (i % 6 === 5) {
          opt.kind = "spin";
          opt.omega = 0.63;
          opt.circle = true;
          d = w = 9;
        }
        if (i % 6 === 4) opt.kind = "move";
      } else {
        if (i && !last) {
          if (id === 0) {
            opt.kind = [
              "",
              "belt",
              "floor",
              "move",
              "floor",
              "wind",
              "floor",
              "ramp",
              "floor",
              "spring",
              "floor",
              "move",
              "floor",
              "floor",
            ][i];
            if ([3, 4, 10, 11, 12].includes(i)) gap = i === 10 ? 3.5 : 2.5;
            if ([3, 11].includes(i)) w = 14;
          }
          if (id === 5) {
            opt.kind = ["belt", "lift", "ice", "floor", "boost"][i % 5];
            gap = opt.kind === "lift" ? 2 : 0;
          }
          if (id === 7) {
            opt.kind = i % 4 === 0 ? "move" : "ice";
            w = i % 3 === 0 ? 9 : 17;
            gap = i % 4 === 0 ? 2.3 : 0;
          }
          if (id === 9) {
            w = i % 3 === 0 ? 15 : 10;
            gap = i % 3 === 0 ? 0 : 2.1;
            x = i % 3 === 1 ? -1.5 : i % 3 === 2 ? 1.5 : 0;
            opt.kind = i % 3 === 0 ? "boost" : "move";
          }
          if (
            (id === 7 && i % 5 === 2) ||
            opt.kind === "ramp" ||
            (id === 9 && i % 3 === 0)
          )
            opt.slope = 0.18;
        }
        if (i) z += d + gap;
        y += opt.slope ? (opt.slope * d) / 2 : 0;
      }
      const b = tile(x, z, y, w, d, opt);
      path.push(b);
      if (!tower) y += (b.slope * d) / 2;
      if (!i || last) continue;
      if (
        (id === 0 && [2, 6, 8, 12, 13].includes(i)) ||
        (id === 9 && i % 3 === 0) ||
        (tower && i % 4 === 2)
      ) {
        if (!tower && w > 14) {
          for (const s of [-1, 1])
            hazard(
              i === 6 ? "hammer" : "bar",
              b,
              x + (s * w) / 4,
              z,
              w / 4,
              s * (1.3 + rand()),
            );
        } else hazard("bar", b, x, z, w * 0.47, 1.45);
      }
      if (id === 3 && i % 2) {
        let row = [],
          good = Math.floor(rand() * 5);
        for (let j = 0; j < 5; j++)
          row.push(
            hazard("door", b, (j - 2) * 4.4, z, 2.2, 0, {
              good: j === good || j === (good + 2 + Math.floor(rand() * 2)) % 5,
              known: false,
              open: false,
            }),
          );
        rows.push(row);
        b.row = row;
      }
      if (id === 5 && i % 5 === 3) hazard("gate", b, 0, z, 5, 1.55);
      if (id === 5 && i % 5 === 4) hazard("laser", b, 0, z, 9, 1.25);
      if (id === 7 && i % 3 !== 0) hazard("snow", b, 0, z, 1.35, 1.4 + rand());
    }
    // Tramos laterales opcionales que vuelven a la ruta principal.
    if (id === 9)
      for (let i of [1, 2, 4, 5, 7, 8, 10, 11]) {
        const b = path[i],
          side = i % 3 === 1 ? 1 : -1;
        tile(side * 9, b.z, b.y, 3.8, 10.6, {
          index: i,
          kind: "belt",
          detour: true,
        });
      }
    if (id === 2)
      for (let i of [3, 9, 15, 21]) {
        const b = path[i];
        tile(b.x + 7 * b.c, b.z - 7 * b.s, b.y, 3, 7, {
          rot: b.rot,
          slope: 0.15,
          index: i,
          kind: "ramp",
          detour: true,
        });
      }
  } else if (id === 1) {
    for (let layer = 0; layer < 5; layer++)
      for (let q = -5; q <= 5; q++)
        for (let r = -5; r <= 5; r++)
          if (Math.abs(q + r) <= 5)
            tile((q + r * 0.5) * 2.6, r * 2.252, -layer * 5, 2.58, 3, {
              hex: true,
              layer,
              breakAt: Infinity,
            });
  } else if (id === 8) {
    for (let x = -1; x <= 1; x++)
      for (let z = -1; z <= 1; z++) {
        let b = tile(x * 10, z * 10, 0, 9.6, 9.6, {
          circle: true,
          omega: (x + z) % 2 ? 1 : -1,
        });
        hazard("bar", b, b.x, b.z, 4.7, b.omega * 1.5);
        if (x < 1) tile(b.x + 5, b.z, 0, 2, 2, { bridge: true });
        if (z < 1) tile(b.x, b.z + 5, 0, 2, 2, { bridge: true });
      }
  } else {
    const n = id === 6 ? 6 : 5;
    for (let x = 0; x < n; x++)
      for (let z = 0; z < n; z++)
        tile((x - (n - 1) / 2) * 5, (z - (n - 1) / 2) * 5, 0, 4.94, 4.94, {
          dist: Math.max(Math.abs(x - 2), Math.abs(z - 2)),
          temp: id === 4 && (x + z) % 3 === 0,
        });
  }
  m.bottom = id === 1 ? -25 : -5;
  m.update = (time, dt) => {
    m.now = time;
    const t = time * intensity,
      heat = Math.min(3, t / 45);
    if (id === 6) {
      m.remaining -= dt * intensity;
      if (!m.phase || m.remaining <= 0) {
        if (!m.phase || m.phase === "drop") {
          m.phase = "show";
          m.round++;
          m.remaining = Math.max(1.2, 3.8 - 0.22 * m.round);
          const n = Math.min(6, 2 + Math.ceil(m.round / 2));
          m.target = Math.floor(rand() * n);
          for (const b of tiles) b.symbol = Math.floor(rand() * n);
          tiles[Math.floor(rand() * tiles.length)].symbol = m.target;
        } else if (m.phase === "show") {
          m.phase = "choose";
          m.remaining = Math.max(1.1, 3.4 - 0.26 * m.round);
        } else {
          m.phase = "drop";
          m.remaining = 2;
        }
      }
    }
    for (const b of tiles) {
      const { x, y, z, index: k } = b;
      if (b.kind === "move") {
        let v = Math.sin(t * 1.15 + k) * (id === 2 ? 1.7 : id === 9 ? 2.45 : 3);
        b.x = b.X + b.c * v;
        b.z = b.Z - b.s * v;
      }
      if (b.kind === "lift") b.y = b.Y + 0.95 * Math.sin(1.6 * t);
      if (id === 1) {
        if (time >= b.breakAt) {
          b.active = false;
          if (endless && time > b.breakAt + 3.3) {
            b.active = true;
            b.breakAt = Infinity;
          }
        }
        b.warning = b.active && b.breakAt < Infinity;
        b.scale = b.warning ? clamp((b.breakAt - time) * 2.5, 0.03, 1) : 1;
      }
      if (id === 4) {
        let f = Math.min(1, t / 40),
          u = t * (1 + 0.004 * t) + k * 3.1;
        b.x = b.X * (1 + f * 0.23) + Math.sin(u) * 0.5;
        b.z = b.Z * (1 + f * 0.21) + Math.cos(u) * 0.5;
        b.tilt = 0.18 * Math.sin(u);
        b.y = 0.46 * Math.cos(u);
        let cycle = (t + k * 2.73) % 9,
          sink = (b.dist > 0 || t > 35) && (b.temp || t > 15);
        b.active = !sink || cycle < 6.6;
        b.warning = sink && cycle > 4.7 && b.active;
        if (b.dist === 2 && t > 32) b.active = false;
        if (b.dist === 2 && t > 30) b.warning = true;
      }
      if (id === 6) {
        b.active = m.phase !== "drop" || b.symbol === m.target;
        b.warning = m.phase === "choose" && m.remaining < 0.5;
      }
      if (id === 8 && b.bridge) {
        let phase = (t + k * 0.89) % 12;
        b.active = t < 12 || phase < 8;
        b.warning = t >= 10 && phase > 6 && phase < 8;
      }
      if (id === 8 && !b.bridge) {
        let u = (t + k * 1.62) % 10;
        b.active = t < 6 || u < 8;
        b.warning = t >= 4 && u > 6 && u < 8;
        b.omega = (k % 2 ? 1 : -1) * Math.cos(t * 0.32) * (0.65 + heat);
      }
      if (b.omega) b.rotation = ((b.rotation || 0) + b.omega * dt) % tau;
      b.dx = b.x - x;
      b.dy = b.y - y;
      b.dz = b.z - z;
    }
    for (const h of haz) {
      h.angle =
        h.phase +
        h.speed * (id === 8 ? Math.sin(0.36 * t) * (5 + 0.12 * t) : t);
      if (["laser", "snow"].includes(h.type))
        h.x = Math.sin(h.angle) * (h.b.w / 2 - 1);
      if (h.type === "gate") h.open = Math.sin(h.angle) > 0.06;
    }
  };
  m.update(0, 0);
  return m;
}
export function local(b, x, z) {
  return [(x - b.x) * b.c - (z - b.z) * b.s, (z - b.z) * b.c + (x - b.x) * b.s];
}
export function top(b, x, z) {
  return (
    b.y + ((z - b.z) * b.c + (x - b.x) * b.s) * b.slope + (x - b.x) * b.tilt
  );
}
export function inside(b, x, z, pad = 0) {
  if (!b.active) return false;
  if (b.circle) return (x - b.x) ** 2 + (z - b.z) ** 2 <= (b.w / 2 + pad) ** 2;
  let u = Math.abs((x - b.x) * b.c - (z - b.z) * b.s),
    v = Math.abs((z - b.z) * b.c + (x - b.x) * b.s);
  if (b.hex) {
    const R = 1.5 * (b.scale ?? 1);
    return u <= (R * Math.sqrt(3)) / 2 + pad && v + u / Math.sqrt(3) <= R + pad;
  }
  return u <= b.w / 2 + pad && v <= b.d / 2 + pad;
}
