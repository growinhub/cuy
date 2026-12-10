import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export const colors =
  "ff455c 1ddad4 ffb612 7d59ff 48a2ff b0ee38 ff77bf ffffff 334071 fc7834 21cb73 922bd9 eec488 96eeff d64126 00a6a6 ffd45a f1349e aeaafa 82ad42".split(
    " ",
  );
export const wardrobe = [
  ["Color", colors],
  [
    "Cabeza",
    "Orejas Corona Casco Auriculares Chistera Gafas Gorra Antenas Cuernos Unicornio Halo Chef Lazo Visera Explorador Satélite".split(
      " ",
    ),
  ],
  [
    "Dibujo",
    "Liso Rayas Cruz Lunares Corazón Rayo Dorsal Cuadros Estrella Diamante".split(
      " ",
    ),
  ],
  [
    "Traje",
    "Corredor Astronauta Deportivo Dragón Marinero Esquí Ninja Abeja Piloto Fiesta".split(
      " ",
    ),
  ],
  ["Gesto", "Rebote Giro Baile Ola Vuelo Trompo Saludo Fiesta".split(" ")],
  ["Estela", "Nieve Sol Fresa Menta Cosmos Arcoíris Chispa Noche".split(" ")],
  ["Mirada", "Alegre Atenta Guiño Valiente Soñadora".split(" ")],
];
const cache = {};
export function geo(type) {
  return (cache[type] ??=
    type === "ball"
      ? new T.SphereGeometry(0.5, 14, 10)
      : type === "pill"
        ? new RoundedBoxGeometry(1, 1, 1, 2, 0.38)
        : type === "soft"
          ? new RoundedBoxGeometry(1, 1, 1, 1, 0.14)
          : type === "disc"
            ? new T.CylinderGeometry(0.5, 0.5, 1, 36)
            : type === "hex"
              ? new T.CylinderGeometry(0.5, 0.5, 1, 6)
              : type === "cone"
                ? new T.ConeGeometry(0.5, 1, 10)
                : type === "ring"
                  ? new T.TorusGeometry(0.45, 0.05, 8, 36)
                  : new T.BoxGeometry());
}
const dummy = new T.Object3D(),
  color = new T.Color();
export class Batch {
  constructor(scene, ghost = false) {
    this.scene = scene;
    this.groups = {};
    this.mat = new T.MeshStandardMaterial({
      roughness: 0.48,
      metalness: 0.035,
      transparent: ghost,
      opacity: ghost ? 0.35 : 1,
      depthWrite: !ghost,
    });
  }
  begin() {
    for (let obj of Object.values(this.groups)) obj.count = 0;
  }
  put(type, col, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, parent) {
    let obj = this.groups[type];
    if (!obj || obj.count === obj.instanceMatrix.count) {
      const next = new T.InstancedMesh(
        geo(type),
        this.mat,
        obj ? obj.count * 2 : 128,
      );
      next.count = obj?.count || 0;
      next.frustumCulled = false;
      if (obj) {
        next.instanceMatrix.array.set(obj.instanceMatrix.array);
        next.setColorAt(0, color);
        next.instanceColor.array.set(obj.instanceColor.array);
        this.scene.remove(obj);
        obj.dispose();
      }
      obj = this.groups[type] = next;
      this.scene.add(obj);
    }
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(rx, ry, rz, "YXZ");
    dummy.updateMatrix();
    if (parent) dummy.matrix.premultiply(parent);
    obj.setMatrixAt(obj.count, dummy.matrix);
    obj.setColorAt(obj.count++, color.setHex(parseInt(col, 16)));
  }
  end() {
    for (const o of Object.values(this.groups)) {
      o.instanceMatrix.needsUpdate = true;
      if (o.instanceColor) o.instanceColor.needsUpdate = true;
    }
  }
  dispose() {
    for (const o of Object.values(this.groups)) {
      this.scene.remove(o);
      o.dispose();
    }
    this.mat.dispose();
  }
}
const body = new T.Object3D();
export function actor(
  batch,
  look,
  x,
  y,
  z,
  face,
  t,
  p = {},
  dance = false,
  lod = false,
) {
  const [c, hat, pattern, suit, emote, , eyes] = look,
    C = colors[c],
    black = "101939",
    white = "ffffff",
    gold = "ffbd17",
    cyan = "50ffff",
    pink = "ff5b83";
  let pace = Math.min(1, Math.hypot(p.vx || 0, p.vz || 0) / 7),
    swing = Math.sin(t * 15) * pace,
    air = p.vy > 1 || p.vy < -2,
    beat = Math.sin(t * (5 + emote * 0.6));
  const lift = dance ? Math.abs(beat) * (0.12 + (emote % 3) * 0.1) : 0;
  let scale = p.spawn > 0 ? Math.min(1, 1.14 - p.spawn) : 1;
  body.position.set(
    x,
    y + 0.76 + lift + Math.sin(t * 3) * 0.018 + Math.abs(swing) * 0.05,
    -z,
  );
  body.scale.setScalar(scale);
  body.scale.y *= 1 - (p.land || 0) * 0.82;
  body.rotation.set(
    p.dive > 0 ? 1.26 : air ? -0.11 : pace * 0.14,
    Math.PI - face + (dance && [1, 5, 7].includes(emote) ? t * 4 : 0),
    p.hit > 0 ? Math.sin(t * 18) * 0.5 : dance ? beat * (emote + 1) * 0.056 : 0,
    "YXZ",
  );
  body.updateMatrix();
  const add = (g, col, X, Y, Z, w, h, d, rx = 0, ry = 0, rz = 0) =>
    batch.put(g, col, X, Y, Z, w, h, d, rx, ry, rz, body.matrix);
  const accent = [
    gold,
    white,
    "45ffbf",
    "a6ff37",
    "fafafa",
    "9fefff",
    "292551",
    black,
    "ff7946",
    "ff75dd",
  ][suit];
  add("pill", suit === 1 ? white : C, 0, -0.17, 0, 0.79, 0.78, 0.62);
  add("pill", C, 0, 0.415, 0, 1.12, 0.93, 0.91);
  for (let s of [-1, 1]) {
    add(
      "pill",
      black,
      s * 0.21,
      -0.57 + Math.max(0, swing * s) * 0.21,
      s * swing * 0.21,
      0.34,
      0.35,
      0.47,
    );
    add(
      "pill",
      white,
      s * 0.21,
      -0.686 + Math.max(0, swing * s) * 0.21,
      s * swing * 0.21,
      0.35,
      0.106,
      0.47,
    );
    const up = dance || air || p.dive > 0;
    add(
      "pill",
      C,
      s * (up ? 0.6 : 0.49),
      up ? 0.04 : -0.16,
      -s * swing * 0.24,
      0.27,
      0.54,
      0.32,
      -s * swing,
      0,
      s * (up ? -1.12 : 0.33),
    );
    if (!lod)
      add(
        "ball",
        accent,
        s * (up ? 0.79 : 0.54),
        up ? 0.13 : -0.33,
        -s * swing * 0.32,
        0.32,
        0.32,
        0.36,
      );
  }
  add("pill", black, 0, 0.408, 0.298, 1.013, 0.673, 0.428);
  for (let s of [-1, 1]) {
    let close = (eyes === 2 && s > 0) || t % 4.5 < 0.12 || eyes === 4;
    add(
      "pill",
      eyes === 3 ? gold : cyan,
      s * 0.193,
      0.43,
      0.514,
      0.116,
      close ? 0.05 : eyes === 1 ? 0.26 : 0.208,
      0.054,
      0,
      0,
      eyes === 3 ? s * 0.32 : 0,
    );
    if (!lod) add("ball", pink, s * 0.306, 0.306, 0.49, 0.108, 0.054, 0.04);
  }
  add("pill", accent, 0, 0.013, 0, 0.91, 0.165, 0.748);
  if (lod) return;
  add("pill", accent, -0.28, -0.04, -0.422, 0.24, 0.45, 0.12, -0.49, 0, -0.5);
  add("pill", accent, 0, -0.407, 0, 0.75, 0.095, 0.604);
  if (suit === 1 || suit === 8)
    add("soft", black, 0, -0.14, -0.34, 0.49, 0.52, 0.27);
  if (suit === 3 || suit === 7)
    for (let s of [-1, 1])
      add(
        "cone",
        accent,
        s * 0.35,
        0.0,
        -0.46,
        0.41,
        0.8,
        0.2,
        0,
        0,
        -s * 0.85,
      );
  if (suit === 4 || suit === 9)
    for (let s of [-1, 1])
      add("ball", pink, s * 0.09, -0.09, 0.34, 0.2, 0.17, 0.1);
  if (suit === 2 || suit === 5 || suit === 6)
    add(
      "pill",
      black,
      0,
      -0.18,
      0.32,
      0.11,
      0.39,
      0.04,
      0,
      0,
      suit === 2 ? 0 : 0.7,
    );
  for (let s of [-1, 1]) {
    add("cone", C, s * 0.387, 0.864, 0, 0.346, 0.45, 0.38, 0, 0, -s * 0.28);
    add(
      "cone",
      pink,
      s * 0.404,
      0.89,
      0.091,
      0.205,
      0.28,
      0.23,
      0,
      0,
      -s * 0.28,
    );
  }
  if (pattern) {
    // Dibujo de píxeles en ambos lados del traje
    let bits = [
      "",
      "111000111",
      "010111010",
      "101010101",
      "101111010",
      "011010110",
      "110010011",
      "101010101",
      "010111101",
      "010101010",
    ][pattern];
    for (let i = 0; i < 9; i++)
      if (bits[i] === "1")
        for (let s of [-1, 1])
          add(
            pattern === 3 ? "ball" : "box",
            pattern === 7 ? black : white,
            ((i % 3) - 1) * 0.09,
            -0.12 - Math.floor(i / 3) * 0.087,
            s * 0.313,
            0.079,
            0.077,
            0.034,
          );
  }
  if (hat === 1) {
    add("disc", gold, 0, 0.9, 0, 0.73, 0.19, 0.73);
    for (let j = 0; j < 6; j++)
      add(
        "cone",
        gold,
        0.29 * Math.cos(j * 1.047),
        1.08,
        0.29 * Math.sin(j * 1.047),
        0.25,
        0.36,
        0.25,
      );
  }
  if (hat === 2 || hat === 6 || hat === 14 || hat === 11 || hat === 4) {
    const h =
      hat === 4 ? black : hat === 14 ? "cb893d" : hat === 6 ? "276aff" : white;
    add("disc", h, 0, 0.86, hat === 6 ? 0.19 : 0, 1.21, 0.085, 1.18);
    add(
      hat === 4 ? "disc" : "pill",
      h,
      0,
      1,
      0,
      0.88,
      hat === 4 ? 0.66 : 0.43,
      0.85,
    );
    if (hat === 11)
      for (let k = -1; k <= 1; k++)
        add("ball", white, k * 0.3, 1.19, 0, 0.58, 0.5, 0.65);
  }
  if (hat === 3 || hat === 7 || hat === 8 || hat === 15)
    for (let s of [-1, 1]) {
      if (hat === 3) {
        add("pill", black, 0.556 * s, 0.46, 0, 0.23, 0.48, 0.48);
        add("ball", gold, 0.652 * s, 0.46, 0, 0.11, 0.31, 0.31);
      } else {
        add(
          "cone",
          hat === 8 ? gold : black,
          0.32 * s,
          1,
          0,
          hat === 8 ? 0.28 : 0.12,
          0.65,
          0.25,
          0,
          0,
          -s * 0.39,
        );
        if (hat !== 8)
          add(
            hat === 7 ? "ball" : "soft",
            hat === 7 ? cyan : gold,
            0.432 * s,
            1.24,
            0,
            0.23,
            0.24,
            0.24,
          );
      }
    }
  if (hat === 9) add("cone", gold, 0, 1, 0.21, 0.23, 0.63, 0.24);
  if (hat === 10) add("ring", gold, 0, 1.2, 0, 1, 0.9, 0.95, Math.PI / 2);
  if (hat === 12)
    for (let s of [-1, 1])
      add("pill", pink, s * 0.18, 0.94, 0.25, 0.35, 0.28, 0.19, 0, 0, s * 0.42);
  if (hat === 5)
    for (let s of [-1, 1])
      add("ring", gold, s * 0.208, 0.433, 0.543, 0.43, 0.39, 0.3);
  if (hat === 13) add("pill", "6251d9", 0, 0.474, 0.543, 1, 0.326, 0.07);
}
export const botLook = (n) => [
  n % 20,
  n % 16,
  n % 10,
  (n * 7) % 10,
  n % 8,
  n % 8,
  n % 5,
];
