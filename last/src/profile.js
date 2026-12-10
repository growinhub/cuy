export const defaults = {
  device: "Automático",
  quality: "Automática",
  scale: 100,
  shadow: 2,
  aa: true,
  particles: true,
  reflect: true,
  bloom: true,
  far: 115,
  cap: 0,
  fps: false,
  dynamic: true,
  mouse: 50,
  finger: 50,
  pad: 50,
  invert: false,
  center: true,
  fov: 57,
  distance: 7,
  cine: true,
  reduce: false,
  flashes: false,
  vibrate: true,
  contrast: false,
  size: 100,
  volume: 60,
  music: 35,
  sfx: 75,
  ui: 50,
  speed: 8,
};
export const keys = {
  Avanzar: "KeyW",
  Retroceder: "KeyS",
  Izquierda: "KeyA",
  Derecha: "KeyD",
  Saltar: "Space",
  Impulso: "ShiftLeft",
  Reaparecer: "KeyR",
  Pausa: "Escape",
  Pantalla: "KeyF",
  Clasificación: "Tab",
};
export const fresh = () => ({
  version: 1,
  difficulty: 50,
  xp: 0,
  stars: 0,
  games: 0,
  wins: 0,
  losses: 0,
  finals: 0,
  rounds: 0,
  seconds: 0,
  survival: 0,
  hex: 0,
  jumps: 0,
  max: 0,
  history: [],
  badges: [],
  unlocked: [],
  look: [0, 0, 0, 0, 0, 0, 0],
  records: {},
  best: {},
  ghosts: {},
  settings: { ...defaults },
  keys: { ...keys },
});
export function parseProfile(raw) {
  const data = JSON.parse(raw),
    model = fresh();
  if (data.version !== 1) throw Error();
  for (let k in model) {
    if (
      typeof model[k] === "number" &&
      (!Number.isFinite(data[k]) || data[k] < 0 || data[k] > 1e10)
    )
      throw Error();
    if (Array.isArray(model[k]) && !Array.isArray(data[k])) throw Error();
  }
  if (
    data.look.length !== 7 ||
    data.look.some(
      (v, i) =>
        !Number.isInteger(v) || v < 0 || v >= [20, 16, 10, 10, 8, 8, 5][i],
    )
  )
    throw Error();
  data.settings.device ??= "Automático";
  if (!["Automático", "PC", "Móvil"].includes(data.settings.device))
    throw Error();
  for (let k in defaults) {
    const v = data.settings[k];
    if (
      typeof v !== typeof defaults[k] ||
      (typeof v === "number" && (!Number.isFinite(v) || v < 0 || v > 240))
    )
      throw Error();
  }
  if (
    !["Automática", "Baja", "Media", "Alta", "Ultra"].includes(
      data.settings.quality,
    ) ||
    data.settings.scale < 30 ||
    data.settings.speed < 7 ||
    data.settings.speed > 10 ||
    data.settings.fov < 35 ||
    data.settings.distance < 3
  )
    throw Error();
  for (let k in keys)
    if (!/^[a-zA-Z0-9]{1,28}$/.test(data.keys[k])) throw Error();
  for (let [k, g] of Object.entries(data.ghosts))
    if (
      !/^\d$/.test(k) ||
      !Array.isArray(g) ||
      !g.every(
        (row) =>
          Array.isArray(row) && row.length === 4 && row.every(Number.isFinite),
      )
    )
      throw Error();
  data.best ??= {};
  if (
    !Number.isInteger(data.difficulty) ||
    data.difficulty < 1 ||
    data.difficulty > 100 ||
    data.settings.scale > 150 ||
    data.settings.fov > 88 ||
    data.settings.size < 85 ||
    data.settings.size > 130
  )
    throw Error();
  for (let v of [...Object.values(data.best), ...Object.values(data.records)])
    if (!Number.isFinite(v)) throw Error();
  if (
    ![...data.badges, ...data.history, ...data.unlocked].every(
      (v) => typeof v === "string" && !/[<>&"]/.test(v),
    )
  )
    throw Error();
  return data;
}
export const challenges = [
  ["Primera victoria", "Gana una partida", (p) => p.wins],
  ["Maestro de los saltos", "Salta 100 veces", (p) => p.jumps >= 100],
  ["Superviviente", "Resiste 60 segundos", (p) => p.survival >= 60],
  [
    "Campeón de la corona",
    "Gana una final clásica",
    (p) => p.history.some((v) => v.includes("Clásica")),
  ],
  [
    "Récord de velocidad",
    "Registra un tiempo inferior a 30 s",
    (p) => Object.values(p.records).some((v) => v < 30),
  ],
  ["Experto en hexágonos", "Resiste 30 s sobre hexágonos", (p) => p.hex >= 30],
  ["Finalista veterano", "Llega a 5 finales", (p) => p.finals >= 5],
  ["Sin miedo", "Gana al 100 %", (p) => p.max === 100],
];
export const key = "last-standing-es-1";
export function restore() {
  try {
    return parseProfile(localStorage.getItem(key));
  } catch {
    return fresh();
  }
}
export const format = (n) =>
  String(Math.floor(n / 60)).padStart(2, "0") +
  ":" +
  String(Math.floor(n % 60)).padStart(2, "0");
export const precise = (n) =>
  format(n) + "," + String(Math.floor(n * 100) % 100).padStart(2, "0");
