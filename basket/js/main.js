import * as T from "three";
import {
  fruitInfo,
  fruitModel,
  basketModel,
  buildWorld,
  particleModel,
  disposeModels,
} from "./models.js";
import { storage, number } from "./storage.js";
import { setupControls } from "./controls.js";
import { unlock, setSound, sound } from "./audio.js";
import {
  newRound,
  tickRound,
  catchObject,
  missObject,
  normalizeDifficulty,
  difficultyProfile,
  planArrival,
} from "./rules.js";
const $ = (s) => document.querySelector(s),
  game = $("#game"),
  container = $("#scene");
const defaults = {
  control: "auto",
  sensitivity: 2,
  quality: "high",
  sound: true,
  theme: "day",
  difficulty: 50,
};
const settings = { ...defaults, ...storage.get("settings", {}) };
let records = { classic: 0, timed: 0, zen: 0, ...storage.get("records", {}) };
let mode = "classic",
  state = "menu",
  round = newRound(mode),
  limit = 8,
  spawnTimer = 0,
  shake = 0,
  targetX = 0,
  raf = 0,
  startingRecord = 0;
let items = [],
  particles = [],
  fallClock = 0,
  lastArrival = null,
  pendingSpawn = null;
const keys = new Set();
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const scene = new T.Scene();
scene.fog = new T.Fog(0xd3edce, 32, 75);
const camera = new T.OrthographicCamera(-12, 12, 8, -8, 0.1, 100);
camera.position.set(0, 10.6, 28);
camera.lookAt(0, 7.3, 0);
const cameraBase = camera.position.clone();
const renderer = new T.WebGLRenderer({
  antialias: !matchMedia("(pointer:coarse)").matches,
  alpha: true,
});
renderer.setClearColor(0, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
container.appendChild(renderer.domElement);
const hemi = new T.HemisphereLight(0xfff4df, 0x8abf75, 2.1);
scene.add(hemi);
const sun = new T.DirectionalLight(0xfff1c7, 2.6);
sun.position.set(-8, 18, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {
  left: -20,
  right: 20,
  top: 17,
  bottom: -17,
  near: 0.5,
  far: 65,
});
sun.shadow.normalBias = 0.035;
sun.shadow.bias = -0.0002;
scene.add(sun);
const clouds = buildWorld(scene);
const basket = basketModel();
basket.position.set(0, 0, 0);
scene.add(basket);
let dirty = true;
function resize() {
  dirty = true;
  const w = container.clientWidth,
    h = container.clientHeight;
  if (!w || !h) return;
  const aspect = w / h;
  const halfH = Math.max(8.15, 3.8 / aspect);
  camera.left = -halfH * aspect;
  camera.right = halfH * aspect;
  camera.top = halfH;
  camera.bottom = -halfH;
  camera.updateProjectionMatrix();
  // Al girar el móvil, conserva la separación entre las frutas.
  const oldLimit = limit;
  limit = Math.max(1.7, Math.min(22, halfH * aspect - 1.25));
  const scale = Math.min(1, limit / oldLimit);
  targetX *= scale;
  basket.position.x = targetX;
  for (const item of items) item.mesh.position.x *= scale;
  if (lastArrival) lastArrival.x *= scale;
  if (pendingSpawn) pendingSpawn.x *= scale;
  const cap = settings.quality === "high" ? 2100000 : 850000;
  const ratio = Math.min(
    devicePixelRatio,
    settings.quality === "high" ? 1.75 : 1,
    Math.sqrt(cap / (w * h)),
  );
  if (
    renderer.getPixelRatio() !== ratio ||
    renderer.domElement.width !== Math.floor(w * ratio) ||
    renderer.domElement.height !== Math.floor(h * ratio)
  )
    renderer.setDrawingBufferSize(w, h, ratio);
}
window.addEventListener("resize", resize);
function applySettings() {
  settings.difficulty = normalizeDifficulty(settings.difficulty);
  settings.sensitivity = T.MathUtils.clamp(
    Number(settings.sensitivity) || 2,
    1,
    3,
  );
  settings.quality = settings.quality === "low" ? "low" : "high";
  settings.theme = settings.theme === "sunset" ? "sunset" : "day";
  settings.sound = !!settings.sound;
  const high = settings.quality === "high";
  renderer.shadowMap.enabled = high;
  sun.castShadow = high;
  if (!high) clearParticles();
  const sunset = settings.theme === "sunset";
  game.classList.toggle("sunset", sunset);
  sun.color.set(sunset ? 0xffab68 : 0xfff1c7);
  sun.intensity = sunset ? 2.45 : 2.6;
  hemi.color.set(sunset ? 0xffc4a5 : 0xfff4df);
  scene.fog.color.set(sunset ? 0xf5c49a : 0xd3edce);
  setSound(settings.sound);
  $("#sensitivity").value = settings.sensitivity;
  $("#quality").value = settings.quality;
  $("#theme").value = settings.theme;
  $("#sound").checked = settings.sound;
  updateSensitivity();
  resize();
  storage.set("settings", settings);
}
function updateSensitivity() {
  $("#sensitivityLabel").textContent = ["Baja", "Media", "Alta"][
    settings.sensitivity - 1
  ];
}
function updateMenu() {
  $("#menuRecord").textContent = number(records[mode]);
  document.querySelectorAll("[data-mode]").forEach((b) => {
    const selected = b.dataset.mode === mode;
    b.classList.toggle("active", selected);
    b.setAttribute("aria-pressed", String(selected));
  });
}
const hud = {
  score: $("#score"),
  combo: $("#combo"),
  label: $("#statusLabel"),
  value: $("#statusValue"),
  power: $("#power"),
  bar: $("#powerBar"),
};
let prevScore, prevCombo, prevMode, prevValue, prevSlow;
function updateHUD() {
  if (prevScore !== round.score)
    hud.score.textContent = number((prevScore = round.score));
  if (prevCombo !== round.combo)
    hud.combo.textContent = "×" + (prevCombo = round.combo);
  const value =
    round.mode === "classic" ? Math.max(0, round.lives) : Math.ceil(round.time);
  if (prevMode !== round.mode || prevValue !== value) {
    prevMode = round.mode;
    prevValue = value;
    hud.label.textContent = { classic: "Vidas", timed: "Tiempo", zen: "Zen" }[
      round.mode
    ];
    hud.value.classList.toggle("hearts", round.mode === "classic");
    hud.value.textContent =
      round.mode === "classic"
        ? "♥".repeat(value) + "♡".repeat(3 - value)
        : round.mode === "timed"
          ? value + " s"
          : "∞";
  }
  if (prevSlow !== round.slow) {
    hud.power.hidden = round.slow <= 0;
    hud.bar.style.transform = "scaleX(" + round.slow / 5 + ")";
    prevSlow = round.slow;
  }
}
function updateResults() {
  $("#finalScore").textContent = number(round.score);
  $("#finalCaught").textContent = number(round.caught);
  $("#finalRecord").textContent = number(records[mode]);
}

function show(next) {
  dirty = true;
  state = next;
  game.dataset.state = next;
  if (next === "play") last = performance.now();
  for (const [name, id] of [
    ["menu", "#menu"],
    ["pause", "#pauseMenu"],
    ["over", "#gameOver"],
  ])
    $(id).hidden = next !== name;
  $("#hud").hidden = !["play", "pause"].includes(next);
  keys.clear();
  if (next === "menu") updateMenu();
}
function clearParticles() {
  for (const p of particles) scene.remove(p.mesh);
  particles = [];
}
function clearItems() {
  for (const i of items) scene.remove(i.mesh);
  items = [];
  clearParticles();
  $("#effects").replaceChildren();
}
function saveRecord() {
  const old = records[mode];
  if (round.score > old) {
    records[mode] = round.score;
    storage.set("records", records);
    return true;
  }
  return false;
}
function start() {
  commitDifficulty();
  unlock();
  sound("click");
  clearItems();
  round = newRound(mode, settings.difficulty);
  fallClock = 0;
  lastArrival = null;
  pendingSpawn = null;
  startingRecord = records[mode];
  basket.position.x = 0;
  targetX = 0;
  spawnTimer = 0.45;
  shake = 0;
  show("play");
  updateHUD();
}
function finish() {
  if (state !== "play") return;
  saveRecord();
  $("#newRecord").hidden = round.score <= startingRecord;
  updateResults();
  show("over");
  sound("over");
}
function home() {
  if (state === "pause") saveRecord();
  clearItems();
  show("menu");
}
function togglePause() {
  if ($("#settings").open) return;
  if (state === "play") show("pause");
  else if (state === "pause") {
    unlock();
    show("play");
  }
}
function openSettings() {
  unlock();
  if (state === "play") show("pause");
  $("#settings").showModal();
  $("#settings").scrollTop = 0;
}
for (const button of document.querySelectorAll("[data-mode]"))
  button.addEventListener("click", () => {
    mode = button.dataset.mode;
    unlock();
    sound("click");
    updateMenu();
  });
function setDifficulty(value) {
  settings.difficulty = normalizeDifficulty(value);
  $("#difficultyNumber").value = settings.difficulty;
  $("#difficultyRange").value = settings.difficulty;
  storage.set("settings", settings);
}
function commitDifficulty() {
  const field = $("#difficultyNumber");
  setDifficulty(field.value === "" ? settings.difficulty : field.value);
}
$("#difficultyRange").oninput = (e) => setDifficulty(e.target.value);
$("#difficultyNumber").oninput = (e) => {
  const n = e.target.valueAsNumber;
  if (Number.isInteger(n) && n >= 1 && n <= 100) {
    settings.difficulty = n;
    $("#difficultyRange").value = n;
    storage.set("settings", settings);
  }
};
$("#difficultyNumber").onchange = commitDifficulty;
$("#play").onclick = start;
$("#replay").onclick = start;
$("#pause").onclick = togglePause;
$("#resume").onclick = togglePause;
$("#pauseHome").onclick = home;
$("#overHome").onclick = home;
$("#settingsOpen").onclick = openSettings;
$("#pauseSettings").onclick = openSettings;
$("#closeSettings").onclick = $("#saveSettings").onclick = () =>
  $("#settings").close();
$("#sensitivity").oninput = (e) => {
  settings.sensitivity = +e.target.value;
  applySettings();
};
$("#quality").onchange = (e) => {
  settings.quality = e.target.value;
  applySettings();
};
$("#theme").onchange = (e) => {
  settings.theme = e.target.value;
  applySettings();
};
$("#sound").onchange = (e) => {
  settings.sound = e.target.checked;
  applySettings();
  unlock();
  sound("click");
};
$("#inSettings").onclick = $("#overSettings").onclick = openSettings;
setupControls({
  settings,
  keys,
  openSettings,
  togglePause,
  canvas: renderer.domElement,
  playing: () => state === "play",
  move: (nx) => {
    targetX = T.MathUtils.clamp(nx * camera.right, -limit, limit);
    basket.position.x = targetX;
    keys.clear();
  },
  pause: () => {
    keys.clear();
    if (state === "play") show("pause");
  },
});
function randomType() {
  const candidates = Object.entries(fruitInfo).filter(
    ([k]) => round.mode !== "zen" || k !== "bomb",
  );
  let pick = Math.random() * candidates.reduce((a, [, v]) => a + v.weight, 0);
  for (const [k, v] of candidates) {
    pick -= v.weight;
    if (pick <= 0) return k;
  }
  return "apple";
}
function spawnNext() {
  const profile = difficultyProfile(round.level, round.mode, round.elapsed);
  if (!pendingSpawn) {
    const type = randomType(),
      info = fruitInfo[type],
      speed = (3.05 + Math.random() * 0.55) * info.speed * profile.speed;
    const radius = lastArrival ? profile.interval * 5.2 : limit * 2;
    const left = lastArrival
        ? Math.max(-limit, lastArrival.x - radius)
        : -limit,
      right = lastArrival ? Math.min(limit, lastArrival.x + radius) : limit;
    const x = left + Math.random() * (right - left);
    pendingSpawn = { type, info, speed, x };
  }
  const { type, info, speed, x } = pendingSpawn;
  const arrival = planArrival(
    fallClock,
    lastArrival,
    x,
    speed,
    15.2 - (1.08 + info.radius * 0.65),
    profile.interval,
  );
  if (arrival.delay > 0.001) {
    spawnTimer = arrival.delay;
    return;
  }
  const mesh = fruitModel(type);
  mesh.position.set(x, 15.2, 0);
  mesh.rotation.set(Math.random() * 0.6, Math.random() * Math.PI, 0);
  scene.add(mesh);
  items.push({
    type,
    info,
    mesh,
    rotation: (Math.random() > 0.5 ? 1 : -1) * (0.8 + Math.random()),
    speed,
  });
  lastArrival = {
    time: fallClock + (15.2 - (1.08 + info.radius * 0.65)) / speed,
    x,
  };
  pendingSpawn = null;
  spawnTimer = profile.interval * (0.9 + Math.random() * 0.2);
}
function floating(text, pos, color = "#fff") {
  const v = pos.clone().project(camera),
    el = document.createElement("span");
  el.className = "floating";
  el.textContent = text;
  el.style.left = (v.x * 0.5 + 0.5) * 100 + "%";
  el.style.top = (-v.y * 0.5 + 0.5) * 100 + "%";
  el.style.color = color;
  $("#effects").appendChild(el);
  el.addEventListener("animationend", () => el.remove(), { once: true });
  setTimeout(() => el.remove(), 950);
}
function burst(pos, color) {
  if (settings.quality !== "high" || reduceMotion) return;
  for (let i = 0; i < 12; i++) {
    const mesh = particleModel(color);
    mesh.position.copy(pos);
    scene.add(mesh);
    particles.push({
      mesh,
      v: new T.Vector3(
        (Math.random() - 0.5) * 5,
        1.5 + Math.random() * 3,
        (Math.random() - 0.5) * 3,
      ),
      life: 0.55 + Math.random() * 0.2,
    });
  }
}
function catchItem(item) {
  const result = catchObject(round, item.type, item.info.points);
  const p = item.mesh.position.clone();
  burst(p, item.info.color);
  if (result.kind === "bomb") {
    shake = reduceMotion ? 0 : 0.24;
    floating(round.mode === "timed" ? "−5 s" : "−1 ♥", p, "#ffb3a5");
    sound("bomb");
  } else if (result.kind === "ice") {
    floating("❄ " + "¡Tiempo lento!", p, "#a8eeff");
    sound("ice");
  } else if (result.kind === "fruit") {
    floating("+" + number(result.amount), p, "#fff6b0");
    sound(item.type === "gold" ? "gold" : "catch", round.combo);
    saveRecord();
  }
}
function updateGame(dt, realDt) {
  tickRound(round, realDt);
  if (round.ended) {
    updateHUD();
    finish();
    return;
  }
  const movement =
    Number(keys.has("d") || keys.has("arrowright")) -
    Number(keys.has("a") || keys.has("arrowleft"));
  const sensitivity = [0.72, 1, 1.45][settings.sensitivity - 1];
  if (movement)
    targetX = T.MathUtils.clamp(
      targetX + movement * dt * 9 * sensitivity,
      -limit,
      limit,
    );
  basket.position.x = targetX;
  const slow = round.slow > 0 ? 0.47 : 1;
  fallClock += dt * slow;
  spawnTimer -= dt * slow;
  if (spawnTimer <= 0) spawnNext();
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i],
      m = item.mesh;
    const prev = m.position.y;
    m.position.y -= item.speed * slow * dt;
    m.rotation.y += item.rotation * dt;
    m.rotation.z += item.rotation * 0.27 * dt;
    const contact = 1.08 + item.info.radius * 0.65;
    if (
      prev >= contact &&
      m.position.y <= contact &&
      Math.abs(m.position.x - basket.position.x) <=
        1.03 + item.info.radius * 0.52
    ) {
      catchItem(item);
      scene.remove(m);
      items.splice(i, 1);
    } else if (m.position.y < -0.38) {
      if (missObject(round, item.type)) {
        floating(
          round.mode === "classic" ? "−1 ♥" : "¡Perdida!",
          new T.Vector3(m.position.x, 0.6, 0),
          "#ffd0bc",
        );
        sound("miss");
      }
      scene.remove(m);
      items.splice(i, 1);
    }
    if (round.ended) break;
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
      continue;
    }
    p.v.y -= 7 * dt;
    p.mesh.position.addScaledVector(p.v, dt);
    p.mesh.scale.setScalar(Math.min(1, p.life * 3));
    p.mesh.rotation.x += dt * 4;
  }
  updateHUD();
  if (round.ended) finish();
}
let lastMenu = 0,
  last = performance.now();
function animate(now) {
  raf = requestAnimationFrame(animate);
  if (
    state !== "play" &&
    !dirty &&
    (state !== "menu" || reduceMotion || now - lastMenu < 1000 / 20)
  )
    return;
  dirty = false;
  lastMenu = now;
  const realDt = Math.max(0, (now - last) / 1000),
    dt = Math.min(0.05, realDt);
  last = now;
  if (state === "play") updateGame(dt, realDt);
  if (state !== "pause" && !reduceMotion)
    for (const cloud of clouds) {
      cloud.position.x += dt * 0.32;
      if (cloud.position.x > 31) cloud.position.x = -31;
    }
  camera.position.copy(cameraBase);
  if (shake > 0 && state === "play") {
    shake = Math.max(0, shake - dt);
    camera.position.x += (Math.random() - 0.5) * shake * 0.8;
    camera.position.y += (Math.random() - 0.5) * shake * 0.5;
  }
  renderer.render(scene, camera);
}
window.removeEventListener("error", window.loadError);
applySettings();
setDifficulty(settings.difficulty);
updateMenu();
updateHUD();
show("menu");
raf = requestAnimationFrame(animate);
window.addEventListener("pagehide", (e) => {
  if (e.persisted) return;
  cancelAnimationFrame(raf);
  clearItems();
  disposeModels();
  renderer.dispose();
});
