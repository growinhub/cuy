import * as T from "three";
const mats = new Map(),
  geos = new Map();
function mat(color, extra = {}) {
  const key = JSON.stringify([color, extra]);
  if (!mats.has(key))
    mats.set(
      key,
      new T.MeshStandardMaterial({
        color,
        roughness: 0.78,
        flatShading: true,
        ...extra,
      }),
    );
  return mats.get(key);
}
function geo(key, factory) {
  if (!geos.has(key)) geos.set(key, factory());
  return geos.get(key);
}
function mesh(g, m, p, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  p.add(o);
  return o;
}
function ball(p, c, x, y, z, sx, sy = sx, sz = sx, extra = {}) {
  const o = mesh(
    geo("sphere", () => new T.SphereGeometry(1, 12, 9)),
    mat(c, extra),
    p,
    x,
    y,
    z,
  );
  o.scale.set(sx, sy, sz);
  return o;
}
function cyl(p, c, x, y, z, rt, rb, h, n = 12) {
  return mesh(
    geo(`c${rt},${rb},${h},${n}`, () => new T.CylinderGeometry(rt, rb, h, n)),
    mat(c),
    p,
    x,
    y,
    z,
  );
}
function ring(p, c, r, t, y = 0) {
  let m = mesh(
    geo(`r${r},${t}`, () => new T.TorusGeometry(r, t, 6, 36)),
    mat(c),
    p,
    0,
    y,
    0,
  );
  m.rotation.x = Math.PI / 2;
  return m;
}
function box(p, c, x, y, z, sx, sy, sz) {
  let o = mesh(
    geo("box", () => new T.BoxGeometry(1, 1, 1)),
    mat(c),
    p,
    x,
    y,
    z,
  );
  o.scale.set(sx, sy, sz);
  return o;
}
function leaf(p, x, y, z, sx = 0.24, sy = 0.09, sz = 0.12) {
  const o = ball(p, 0x459e44, x, y, z, sx, sy, sz);
  o.rotation.z = 0.45;
  return o;
}
export const fruitInfo = {
  apple: { points: 10, color: 0xef4944, radius: 0.52, speed: 1, weight: 38 },
  banana: {
    points: 20,
    color: 0xffd538,
    radius: 0.59,
    speed: 1.13,
    weight: 24,
  },
  watermelon: {
    points: 35,
    color: 0x58b549,
    radius: 0.68,
    speed: 0.83,
    weight: 17,
  },
  gold: { points: 100, color: 0xffc638, radius: 0.59, speed: 1, weight: 3 },
  bomb: { points: 0, color: 0x42404c, radius: 0.51, speed: 1.05, weight: 13 },
  ice: { points: 0, color: 0x70d9ff, radius: 0.51, speed: 0.95, weight: 5 },
};
const templates = {};
function makeFruit(type) {
  const g = new T.Group();
  switch (type) {
    case "apple":
      ball(g, 0xe74139, -0.14, 0, 0, 0.42, 0.49, 0.43);
      ball(g, 0xf34d43, 0.15, 0, 0, 0.4, 0.48, 0.43);
      cyl(g, 0x79502c, 0, 0.49, 0, 0.045, 0.06, 0.24, 7).rotation.z = -0.2;
      leaf(g, 0.21, 0.56, 0);
      break;
    case "banana": {
      const points = [];
      for (let i = 0; i <= 12; i++) {
        const a = -Math.PI * 0.82 + (i / 12) * Math.PI * 0.99;
        points.push(
          new T.Vector3(Math.cos(a) * 0.59, Math.sin(a) * 0.59 + 0.3, 0),
        );
      }
      let tube = mesh(
        geo(
          "banana",
          () =>
            new T.TubeGeometry(
              new T.CatmullRomCurve3(points),
              16,
              0.17,
              7,
              false,
            ),
        ),
        mat(0xffd633),
        g,
      );
      tube.rotation.z = -0.4;
      for (const p of [points[0], points.at(-1)]) {
        let v = p.clone().applyAxisAngle(new T.Vector3(0, 0, 1), -0.4);
        ball(g, 0x8c642c, v.x, v.y, 0, 0.105, 0.1, 0.11);
      }
      break;
    }
    case "watermelon":
      ball(g, 0x4ea84b, 0, 0, 0, 0.65, 0.59, 0.65);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const s = mesh(
          geo(
            "stripe",
            () => new T.SphereGeometry(1, 5, 12, 0, 0.19, 0, Math.PI),
          ),
          mat(0x26783a),
          g,
        );
        s.scale.set(0.655, 0.595, 0.655);
        s.rotation.y = a;
      }
      break;
    case "gold":
      ball(g, 0xffc02b, 0, -0.04, 0, 0.45, 0.6, 0.45, {
        emissive: 0xffa51b,
        emissiveIntensity: 0.42,
      });
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 8; i++) {
          let a = ((i + j * 0.5) * Math.PI) / 4,
            y = -0.39 + j * 0.24,
            r = 0.43 * Math.sqrt(1 - (y / 0.67) ** 2);
          let o = box(
            g,
            0xf1a42b,
            Math.cos(a) * r,
            y,
            Math.sin(a) * r,
            0.14,
            0.14,
            0.065,
          );
          o.rotation.y = Math.PI / 2 - a;
          o.rotateZ(Math.PI / 4);
        }
      for (let i = 0; i < 6; i++) {
        let a = (i * Math.PI) / 3;
        let o = ball(
          g,
          0x4aa64a,
          Math.cos(a) * 0.15,
          0.62,
          Math.sin(a) * 0.15,
          0.1,
          0.29,
          0.12,
        );
        o.rotation.z = Math.sin(a) * 0.6;
        o.rotation.x = Math.cos(a) * 0.6;
      }
      break;
    case "bomb":
      ball(g, 0x343744, 0, 0, 0, 0.49, 0.49, 0.49, { roughness: 0.45 });
      cyl(g, 0x77798b, 0, 0.48, 0, 0.14, 0.17, 0.13, 8);
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(0, 0.52, 0),
        new T.Vector3(0.05, 0.7, 0),
        new T.Vector3(0.23, 0.76, 0),
      ]);
      mesh(
        geo("cartoonFuse", () => new T.TubeGeometry(curve, 6, 0.037, 5, false)),
        mat(0xd0a76e),
        g,
      );
      ball(g, 0xffa92c, 0.25, 0.77, 0, 0.09, 0.13, 0.09, {
        emissive: 0xff7800,
        emissiveIntensity: 1,
      });
      break;
    case "ice": {
      const o = mesh(
        geo("ice", () => new T.BoxGeometry(0.83, 0.83, 0.83)),
        mat(0x65caff, {
          transparent: true,
          opacity: 0.85,
          emissive: 0x218bdb,
          emissiveIntensity: 0.35,
        }),
        g,
      );
      o.rotation.set(0.18, 0.22, 0.12);
      for (let i = 0; i < 3; i++) {
        let r = box(g, 0xe9fbff, 0, 0, 0.48, 0.09, 0.6, 0.03);
        r.rotation.z = (i * Math.PI) / 3;
      }
      break;
    }
  }
  return g;
}
export function fruitModel(type) {
  templates[type] ??= makeFruit(type);
  return templates[type].clone(true);
}
export function basketModel() {
  const g = new T.Group();
  let body = cyl(g, 0xa0522d, 0, 0.53, 0, 1.08, 0.72, 1.03, 32);
  body.scale.z = 0.72;
  let bottom = cyl(g, 0x79502d, 0, 0.08, 0, 0.73, 0.72, 0.15, 32);
  bottom.scale.z = 0.72;
  for (let j = 0; j < 7; j++) {
    const r = 0.76 + j * 0.052;
    const o = ring(g, j % 2 ? 0xc58a4d : 0x985328, r, 0.061, 0.17 + j * 0.125);
    o.scale.y = 0.72;
  }
  for (let i = 0; i < 28; i++) {
    const a = (i * 2 * Math.PI) / 28;
    let o = ball(
      g,
      i % 2 ? 0xb6753d : 0xd19a5c,
      Math.cos(a) * 0.93,
      0.55,
      Math.sin(a) * 0.67,
      0.065,
      0.49,
      0.065,
    );
    o.rotation.z = -Math.cos(a) * 0.28;
    o.rotation.x = Math.sin(a) * 0.24;
  }
  let rim = ring(g, 0xe1ad6f, 1.08, 0.12, 1.04);
  rim.scale.y = 0.72;
  let inner = cyl(g, 0x744522, 0, 1.02, 0, 0.99, 0.99, 0.015, 32);
  inner.scale.z = 0.72;
  batch(g);
  return g;
}
function tree(x, z, scale, shade) {
  const g = new T.Group();
  g.position.set(x, -0.1, z);
  g.scale.setScalar(scale);
  cyl(g, 0x94633f, 0, 0.8, 0, 0.15, 0.24, 1.6, 7);
  for (const [a, b, c, r] of [
    [0, 2.1, 0, 1.02],
    [-0.65, 1.75, 0, 0.72],
    [0.65, 1.85, 0.05, 0.79],
    [0.12, 2.7, -0.12, 0.72],
  ])
    ball(g, shade, a, b, c, r, r * 0.94, r);
  return g;
}
export function buildWorld(parent) {
  const scene = new T.Group();
  parent.add(scene);
  const ground = mesh(
    geo("ground", () => new T.PlaneGeometry(200, 100)),
    mat(0x91ce67),
    scene,
    0,
    -0.15,
    -14,
  );
  ground.rotation.x = -Math.PI / 2;
  ground.castShadow = false;
  const hills = new T.Group();
  scene.add(hills);
  for (let i = 0; i < 11; i++) {
    let x = (i - 5) * 6.8;
    ball(
      hills,
      i % 2 ? 0x8ac56b : 0x9bd27d,
      x,
      -0.4,
      -21 - (i % 3) * 3,
      6.8,
      2.9 + (i % 3) * 0.65,
      4.2,
    );
  }
  for (let i = 0; i < 12; i++) {
    let x = (i - 5.5) * 3.9,
      z = -7.5 - (i % 3) * 2.8;
    scene.add(
      tree(x, z, 0.85 + (i % 4) * 0.17, [0x62ae50, 0x7dba4d, 0x4d9f51][i % 3]),
    );
  }
  for (let i = 0; i < 80; i++) {
    let x = Math.sin(i * 12.9898) * 22,
      z = -2 - ((i * 7.37) % 15);
    let g = new T.Group();
    g.position.set(x, -0.13, z);
    cyl(g, 0x5ca448, 0, 0.12, 0, 0.02, 0.025, 0.24, 5);
    ball(
      g,
      [0xfff2b0, 0xf5b3cf, 0xfff8ef][i % 3],
      0,
      0.24,
      0,
      0.105,
      0.055,
      0.105,
    );
    ball(g, 0xf4c842, 0, 0.29, 0, 0.045, 0.035, 0.045);
    scene.add(g);
  }
  batch(scene);
  const clouds = [];
  for (let i = 0; i < 7; i++) {
    const g = new T.Group();
    g.position.set(-25 + i * 8.6, 11 + (i % 3) * 2, -19 - (i % 2) * 4);
    for (let j = 0; j < 5; j++) {
      let o = ball(
        g,
        0xfffdfa,
        (j - 2) * 0.82,
        Math.sin((j * Math.PI) / 4) * 0.45,
        0,
        1.15,
        0.63 + 0.15 * (j % 2),
        0.75,
      );
      o.castShadow = false;
    }
    parent.add(g);
    clouds.push(g);
  }
  return clouds;
}
export function particleModel(color) {
  const o = new T.Mesh(
    geo("particle", () => new T.IcosahedronGeometry(0.095, 0)),
    mat(color, { emissive: color, emissiveIntensity: 0.25 }),
  );
  return o;
}
// All geometries and materials are shared and retained only for this scene's lifetime.
export function disposeModels() {
  for (const g of geos.values()) g.dispose();
  for (const m of mats.values()) m.dispose();
  geos.clear();
  mats.clear();
}

// Agrupa objetos inmóviles que comparten geometría y material.
function batch(group) {
  group.updateMatrixWorld(true);
  const batches = new Map();
  group.traverse((o) => {
    if (!o.isMesh) return;
    const key = o.geometry.id + "-" + o.material.id;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(o);
  });
  for (const meshes of batches.values()) {
    if (meshes.length < 2) continue;
    const first = meshes[0],
      combined = new T.InstancedMesh(
        first.geometry,
        first.material,
        meshes.length,
      );
    combined.castShadow = first.castShadow;
    combined.receiveShadow = first.receiveShadow;
    meshes.forEach((o, i) => {
      combined.setMatrixAt(i, o.matrixWorld);
      o.removeFromParent();
    });
    group.add(combined);
  }
}
