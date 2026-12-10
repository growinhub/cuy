import { clamp } from "./maps.js";
// Cuerpo vertical de pie. Las orejas, sombreros y animaciones no cambian la ventaja.
export const radius = 0.43,
  height = 1.6;
export const beam = { halfDepth: 0.21, base: 0.31, top: 0.79 };
export const gate = { halfDepth: 0.31, inset: 0.03, height: 4.11 };
export function doorContact(p, h) {
  if (!h.b.active || h.open || p.y >= h.y + gate.height || p.y + height <= h.y)
    return false;
  const dx = Math.abs(p.x - h.x) - (h.r - gate.inset);
  const dz = Math.abs(p.z - h.z) - gate.halfDepth;
  return Math.max(0, dx) ** 2 + Math.max(0, dz) ** 2 < radius ** 2;
}
export function hazardContact(p, h) {
  if (!h.b.active || h.open || h.type === "door" || h.type === "gate")
    return false;
  // El eje y se mide desde el anclaje visible, también en las rampas.
  const x = p.x - h.x,
    z = p.z - h.z,
    y = p.y - h.y;
  if (
    y + height < -0.25 ||
    y > 2.6 ||
    Math.abs(x) > h.r + 1.15 ||
    Math.abs(z) > h.r + 1.15
  )
    return false;
  if (h.type === "laser") {
    return (
      y < beam.top &&
      y + height > beam.base &&
      Math.max(0, Math.abs(x) - h.r) ** 2 +
        Math.max(0, Math.abs(z) - beam.halfDepth) ** 2 <
        radius ** 2
    );
  }
  if (h.type === "snow") {
    const dy = 1.21 - clamp(1.21, y, y + height);
    return Math.max(0, Math.hypot(x, z) - radius) ** 2 + dy * dy < h.r * h.r;
  }
  const ax = Math.cos(h.angle),
    az = Math.sin(h.angle);
  const along = x * ax + z * az,
    perp = z * ax - x * az;
  if (y < 1.24 && y + height > -0.02 && x * x + z * z < (0.485 + radius) ** 2)
    return true;
  if (
    h.type === "hammer" &&
    y < 1.425 &&
    y + height > -0.225 &&
    (Math.abs(along) - h.r) ** 2 + perp * perp < (0.7 + radius) ** 2
  )
    return true;
  return (
    y < 0.895 &&
    y + height > 0.305 &&
    Math.max(0, Math.abs(along) - h.r - 0.13) ** 2 + perp * perp <
      (0.295 + radius) ** 2
  );
}
