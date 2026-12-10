import {
  deviceMode,
  fullscreenController,
  fullLabel,
  isFull,
} from "./display.js";
import { RoundClock, turn, pointerControl } from "./controls.js";
import "./style.css";
import { World, dt } from "./physics.js";
import { View } from "./view.js";
import { maps, symbols, clamp, createMap } from "./maps.js";
import {
  fresh,
  restore,
  key,
  parseProfile,
  format,
  precise,
  keys,
  challenges,
} from "./profile.js";
import { sound, music, unlock } from "./audio.js";
import { botLook, wardrobe } from "./character.js";
import * as U from "./ui.js";
import { btn, panel } from "./ui.js";
const $ = (q) => document.querySelector(q),
  ui = $("#ui"),
  canvas = $("#world");
let p = restore(),
  s = p.settings,
  v;
try {
  v = new View(canvas, s);
} catch (e) {
  ui.innerHTML = panel(
    "No se pudo iniciar WebGL",
    "Activa la aceleración gráfica del navegador y vuelve a abrir el juego.",
    "",
    "",
  );
  throw e;
}
let page,
  world,
  mode,
  plan,
  round,
  ids,
  selected = 0,
  cat = 0,
  tab = 0,
  bind,
  phase = 0,
  watch = false,
  free = false,
  subject,
  paused,
  results,
  toastTime = 0,
  touch = deviceMode(s.device),
  elapsed = 0,
  acc = 0,
  frames = 0,
  prev = 0,
  rec = [],
  xp = 0,
  earned = 0,
  awards = [],
  tutorial = 0,
  finished = false,
  hold = {},
  joy = [0, 0],
  drag,
  stickId,
  board = false,
  lastPad = [],
  lastCam = 0,
  lastStep = 0;
let custom = {
  count: 16,
  rounds: 3,
  limit: 120,
  intensity: 100,
  order: "Aleatorio",
  list: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
};
const rainbow = ["ff466a", "06ebe3", "ffce09", "99ff4f", "ffffff", "9155ff"];
const trail = [
  "ffffff",
  "ffb60f",
  "ff3881",
  "1beec4",
  "a179ff",
  rainbow,
  "fff534",
  "273771",
];
const titles = {
  clásica: "Clásica",
  rápida: "Partida rápida",
  entreno: "Entrenamiento",
  reloj: "Contrarreloj",
  infinita: "Supervivencia infinita",
  custom: "Personalizada",
};
const competition = () => ["clásica", "custom", "rápida"].includes(mode);
function toast(t, ms = 1600) {
  $("#toast").textContent = t;
  toastTime = performance.now() + ms;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(p));
  } catch {
    toast("No queda espacio para guardar. Exporta el progreso.");
  }
}
function apply() {
  document.body.classList.toggle("contrast", s.contrast);
  document.body.classList.toggle("reduced", s.reduce);
  document.documentElement.style.fontSize =
    s.size === 100 ? "" : s.size * 0.14 + "px";
  document.body.classList.toggle("mobile", touch);
  v.mobile = touch;
  v.resize();
}
const clock = new RoundClock();
const active = () => ["intro", "count", "run"].includes(page);
let unlockTime = -Infinity;
let lastPointer = matchMedia("(pointer:coarse)").matches ? "touch" : "mouse";
const mouse = pointerControl(
  canvas,
  active,
  () => {
    unlockTime = performance.now();
    pause();
  },
  () => toast("Haz clic en el escenario para activar el ratón", 2500),
);
function layoutButtons() {
  for (const b of ui.querySelectorAll('[data-a="full"]')) {
    b.title = fullLabel();
    b.setAttribute("aria-label", fullLabel());
    b.setAttribute("aria-pressed", String(isFull()));
    if (b.classList.contains("full-text") || page !== "home")
      b.innerHTML = U.icon("full") + fullLabel();
    else b.innerHTML = U.icon(isFull() ? "shrink" : "full");
  }
}
const display = fullscreenController(
  () => touch,
  toast,
  () => {
    layoutButtons();
    requestAnimationFrame(() => v.resize());
  },
  () => {
    if (performance.now() - unlockTime > 350) action("Pausa");
  },
);
// En equipos híbridos el toque de Continuar debe conservar accesible la pausa.
function show(next, html) {
  const entering = !active();
  page = next;
  if (!active()) mouse.release();
  else if (entering && !touch && lastPointer === "mouse") mouse.capture();
  drag = null;
  ui.innerHTML = html;
  layoutButtons();
  ui.scrollTop = 0;
  bind = null;
  document.body.classList.toggle("touching", touch && page === "run" && !watch);
  if (next !== "run") {
    hold = {};
    joy = [0, 0];
    stickId = null;
    $("#stick i").style.transform = "";
  }
}
function home() {
  subject = null;
  world = null;
  watch = false;
  free = false;
  tutorial = 0;
  paused = null;
  board = false;
  v.load(null);
  show("home", U.home(p, touch));
  save();
}
function play() {
  show(
    "play",
    panel(
      "Elige competición",
      `<div class="card"><small>Competición clásica</small><h2>32 participantes · 1 corona</h2><p>Supera cinco pruebas. Pasan 24, 16, 8 y 4 a la gran final.</p></div>${U.difficulty(p)}${btn("classic", "Competir", "trophy", "primary")}${btn("custom", "Competición personalizada", "gear")}`,
    ),
  );
}
function choose(k) {
  subject = null;
  mode = k;
  let options = maps.filter((m) =>
    mode === "reloj" ? m.race : mode === "infinita" ? !m.race : true,
  );
  if (!options.includes(maps[selected])) selected = options[0].id;
  let m = maps[selected];
  v.load(createMap(selected));
  show(
    "choose",
    panel(
      titles[k],
      `<div class="grid">${options.map((a) => btn("map" + a.id, a.name, "", a === m ? "selected" : "muted")).join("")}</div><div class="card"><small>${m.race ? "Carrera" : "Supervivencia"} ${k === "reloj" && p.records[selected] ? " · Mejor " + precise(p.records[selected]) : ""}</small><p>${m.goal}</p></div>${mode === "rápida" ? U.difficulty(p) : ""}${btn("single", "Empezar", "play", "primary")}`,
      "side",
    ),
  );
}
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function start(k) {
  mode = k;
  let count = 1;
  if (k === "clásica") {
    const races = shuffle([0, 2, 3, 5, 7]),
      arenas = shuffle([1, 4, 6, 8]);
    plan = [races.pop(), arenas.pop(), races.pop(), arenas.pop(), 9];
    count = 32;
  } else if (k === "custom") {
    let list =
      custom.order === "Aleatorio" ? shuffle(custom.list) : custom.list;
    count = custom.count;
    plan = Array.from(
      { length: custom.rounds },
      (_, i) => list[i % list.length],
    );
  } else {
    plan = [selected];
    if (k === "rápida") count = selected === 9 ? 4 : 32;
  }
  round = 0;
  watch = false;
  finished = false;
  xp = earned = 0;
  awards = [];
  ids = [
    0,
    ...shuffle(Array.from({ length: 31 }, (_, i) => i + 1)).slice(0, count - 1),
  ];
  if (k !== "entreno") p.games++;
  nextRound();
}
function nextRound() {
  const id = plan[round],
    last = round === plan.length - 1;
  const quota =
    mode === "clásica"
      ? [24, 16, 8, 4, 1][round]
      : last
        ? 1
        : Math.max(
            2,
            Math.round(ids.length - (ids.length - 1) / (plan.length - round)),
          );
  if (last && plan.length > 1 && !watch) p.finals++;
  if (!watch) ids = [0, ...ids.filter((n) => n)];
  world = new World(
    {
      id,
      ids,
      mode,
      seed: mode === "reloj" ? 3197 : Math.floor(Math.random() * 1e8),
      quota,
      limit: mode === "custom" ? custom.limit : 120,
      difficulty: p.difficulty,
      speed: mode === "reloj" ? 8 : s.speed,
      intensity: mode === "custom" ? custom.intensity / 100 : 1,
    },
    event,
  );
  subject = watch
    ? world.players[0]
    : (world.players.find((a) => !a.n) ?? world.players[0]);
  lastCam = 0;
  paused = null;
  hold = {};
  joy = [0, 0];
  drag = null;
  stickId = null;
  rec = [];
  free = false;
  board = false;
  results = null;
  acc = 0;
  lastStep = 0;
  v.load(world.m);
  phase = s.cine && !s.reduce ? 2.9 : 0;
  clock.start(phase);
  if (!phase) {
    count();
    return;
  }
  show(
    "intro",
    `${touch ? btn("pause", "", "pause", "phasepause") : ""}<div class="bottom glass"><small>${last && plan.length > 1 ? "¡Última ronda!" : titles[mode]} · ${round + 1}/${plan.length}</small><h2>${world.m.name}</h2><p>${world.m.goal}</p><small>${world.m.race ? "Puedes impulsarte una vez en el aire" : "Arrastra para mirar a tu alrededor"}</small><br>${btn("skip", touch ? "Saltar presentación" : "Saltar · Clic o Espacio", "", "muted")}</div>`,
  );
  save();
}
function count() {
  phase = 3;
  clock.start(3);
  delete ui.dataset.number;
  if (!subject || !world.players.includes(subject)) subject = world.players[0];
  v.yaw = v.goalYaw = subject.face;
  v.pitch = v.goalPitch = world.m.race ? 0.43 : 0.67;
  show("count", touch ? btn("pause", "", "pause", "phasepause") : "");
  v.snap = true;
}
function hud() {
  show(
    "run",
    `<div class="hud"><div class="glass"><small>Ronda ${round + 1}/${plan.length}</small><h3 style="margin:0;color:white">${world.m.name}</h3><div id="goal">${world.m.goal}</div><div id="progress"></div></div><div class="glass clock" id="time"></div><div class="row"><div id="score" class="glass"></div>${btn("pause", "", "pause")}</div></div><div id="rank"></div><div class="bottom" id="hint"></div>`,
  );
  if (watch)
    $("#hint").innerHTML =
      `<div class="row glass">${btn("previous", touch ? "‹" : "‹ Q")}<span id="who"></span>${btn("next", touch ? "›" : "E ›")}${btn("free", (free ? "Seguir" : "Cámara libre") + (touch ? "" : " · C"))}${btn("home", "Salir")}</div>`;
  else if (mode === "entreno" && touch)
    $("#hint").innerHTML = btn("reset", "Reaparecer");
  updateHud();
}
function updateHud() {
  if (page !== "run") return;
  const w = world,
    m = w.m,
    r = w.rank(),
    n = r.indexOf(subject) + 1,
    left = w.players.length - w.out.length;
  $("#time").textContent = competition()
    ? format(Math.ceil(Math.max(0, w.limit - w.time)))
    : precise(w.time);
  $("#score").innerHTML = competition()
    ? `<strong>${n}.º · ${left} en juego</strong><br>${m.race ? "Clasificados " + w.finished.length + "/" + w.quota : "Eliminados " + w.out.length + " · Pasan " + w.quota}`
    : titles[mode];
  if (m.race)
    $("#progress").innerHTML = U.bar(
      (100 * subject.score) / (m.path.length - 0.5),
    );
  if (m.id === 6)
    $("#goal").textContent =
      (m.phase === "show"
        ? "Memoriza"
        : m.phase === "choose"
          ? "Busca " + symbols[m.target]
          : "A salvo") +
      " · " +
      Math.ceil(m.remaining) +
      " s";
  if (subject.done && !watch && competition())
    $("#goal").textContent = "¡Clasificado! Esperando al resto…";
  if (watch)
    $("#who").textContent = free
      ? "WASD · Ratón"
      : subject.name + " · " + n + ".º";
  else if (tutorial) {
    const hints = [
      "",
      "Muévete con WASD, las flechas o el joystick",
      "Salta con Espacio o ↑",
      "Usa Mayús o ➤ para impulsarte",
      "¡Genial! Ahora cruza la meta",
    ];
    $("#hint").innerHTML = `<div class="glass">${hints[tutorial]}</div>`;
  }
  $("#rank").innerHTML = board
    ? `<section class="panel wide center" style="top:50%"><h3>Clasificación</h3>${roster(r, 0)}</section>`
    : "";
}
function event(e, a) {
  if (a !== subject && a.n) return;
  if (a === subject) sound(e);
  if (e === "land") a.land = 0.16;
  if (e === "land" && s.particles && !s.flashes)
    v.ripples.push({ x: a.x, y: a.y, z: a.z, life: 0 });
  if (e === "cp") toast("⚑ ¡Punto de control!");
  if (e === "jump") {
    if (!a.n) p.jumps++;
    if (tutorial === 2) tutorial = 3;
  }
  if (e === "dive" && tutorial === 3) tutorial = 4;
  if (e === "hit" && s.vibrate) navigator.vibrate?.(35);
  if (e === "finish") {
    toast("¡Meta!");
    if (a.n === 0 && mode !== "entreno")
      p.best[world.m.id] = Math.min(p.best[world.m.id] || Infinity, world.time);
  }
  if (e === "reset") v.snap = true;
  v.burst(
    a,
    e === "cp" || e === "finish" ? rainbow : e === "hit" ? "ff3968" : "ffffff",
    e === "cp" || e === "finish" ? 36 : 7,
  );
}
function roster(list, quota) {
  return `<div class="roster">${list.map((a, i) => `<div class="cell ${a.n ? "" : "me"} ${quota ? (i < quota ? "good" : "lost") : ""}"><span>${i + 1}. ${a.name}</span>${quota ? (i < quota ? "✓" : "×") : a.done ? "⚑" : a.out ? "×" : ""}</div>`).join("")}</div>`;
}
function reward(x, y) {
  let old = U.level(p);
  p.xp += x;
  p.stars += y;
  xp += x;
  earned += y;
  for (let [name, , test] of challenges)
    if (!p.badges.includes(name) && test(p)) {
      p.badges.push(name);
      awards.push(name);
      p.xp += 50;
      p.stars += 25;
      xp += 50;
      earned += 25;
    }
  if (U.level(p) > old) {
    p.stars += 40;
    earned += 40;
    awards.push("Nivel " + U.level(p));
  }
  save();
}
function lose() {
  if (!finished) {
    finished = true;
    p.losses++;
    reward(25, 10);
  }
  if (world.ended) results = world.rank();
  show(
    "lost",
    panel(
      "¡Eliminado!",
      `<p>Ronda ${round + 1} · ${world.m.name}</p>${prize()}${btn("spectate", "Continuar como espectador", "play", "primary")}${btn("retry", "Volver a jugar")}${btn("home", "Volver al menú")}`,
      "",
      "",
    ),
  );
}
const prize = () =>
  `<div class="card"><strong>+${xp} XP　 +${earned} ★</strong><p>${awards.join(" · ")}</p></div>`;
function endRound() {
  const w = world,
    r = w.rank(),
    me = w.players.find((a) => !a.n);
  results = r;
  if (!competition()) {
    let title = mode === "infinita" ? "Fin de la prueba" : "¡Meta!";
    if (
      mode === "reloj" &&
      (!p.records[w.m.id] || w.time < p.records[w.m.id])
    ) {
      p.records[w.m.id] = w.time;
      p.ghosts[w.m.id] = rec;
      title = "¡Nuevo récord!";
      reward(70, 30);
    } else if (mode !== "entreno") reward(35, 15);
    save();
    v.burst(me, rainbow, 65);
    show(
      "result",
      panel(
        title,
        `<h2>${precise(w.time)}</h2>${mode === "entreno" ? "" : prize()}${btn("retry", "Volver a jugar", "play", "primary")}${btn("home", "Volver al menú")}`,
        "",
        "",
      ),
    );
    return;
  }
  const pass = r.slice(0, w.quota);
  if (!watch && !pass.includes(me)) {
    lose();
    return;
  }
  if (!watch) {
    p.rounds++;
    reward(45, 15);
    v.burst(me, rainbow, 65);
  }
  if (round === plan.length - 1) {
    win(r[0]);
    return;
  }
  ids = pass.map((a) => a.n);
  sound("finish");
  show(
    "qualified",
    panel(
      watch ? "Clasificación" : "¡Clasificado!",
      `<p>${ids.length} pasan a la siguiente ronda · ${maps[plan[round + 1]].name}</p>${roster(r, w.quota)}${watch ? "" : prize()}${btn("advance", "Siguiente ronda", "play", "primary")}${btn("leave", "Salir")}`,
      "wide",
      "",
    ),
  );
}
function win(winner) {
  if (!watch) {
    p.wins++;
    p.max = Math.max(p.max, p.difficulty);
    p.history.unshift(
      new Date().toLocaleDateString("es-ES") +
        " · " +
        titles[mode] +
        " · " +
        p.difficulty +
        " %",
    );
    p.history = p.history.slice(0, 40);
    reward(125, 75);
  }
  sound("win");
  subject = winner;
  v.load(null);
  v.burst({ x: 0, y: 0, z: 0 }, rainbow, 110);
  show(
    "win",
    panel(
      watch ? "Gana " + winner.name : "¡Victoria!",
      `<h3>♛ ${titles[mode]} · ${plan.length} ronda(s)</h3>${watch ? "" : prize()}${btn("retry", "Volver a jugar", "play", "primary")}${btn("stats", "Estadísticas", "chart")}${btn("look", "Personalizar", "shirt")}${btn("home", "Volver al menú")}`,
      "side",
      "",
    ),
  );
}
function cycle(dir) {
  let live = world.rank().filter((a) => !a.out && !a.done && a.n);
  if (live.length)
    subject = live[(live.indexOf(subject) + dir + live.length) % live.length];
  free = false;
  v.snap = true;
}
function pause() {
  if (!["run", "intro", "count", "pause"].includes(page)) return;
  if (page !== "pause") {
    clock.pause();
    paused = { page, html: ui.innerHTML };
  }
  board = false;
  save();
  show(
    "pause",
    panel(
      "En pausa",
      btn("resume", "Continuar", "play", "primary") +
        btn("full", fullLabel(), "full", "full-text") +
        U.devices(s, touch) +
        (mode === "entreno" && paused?.page === "run"
          ? btn("reset", "Punto de control")
          : "") +
        btn("restart", "Reiniciar partida") +
        btn("settings", "Ajustes", "gear") +
        btn("leave", "Abandonar", "", "danger"),
      "",
      "resume",
    ),
  );
}
function resume() {
  if (!paused) return;
  clock.resume();
  prev = performance.now();
  if (paused.page === "run") hud();
  else {
    show(paused.page, paused.html);
    ui.querySelector(".phasepause")?.remove();
    if (touch)
      ui.insertAdjacentHTML(
        "beforeend",
        btn("pause", "", "pause", "phasepause"),
      );
    const skip = ui.querySelector('[data-a="skip"]');
    if (skip)
      skip.textContent = touch
        ? "Saltar presentación"
        : "Saltar · Clic o Espacio";
  }
  paused = null;
}
function full() {
  if (touch && active() && isFull()) {
    pause();
    return;
  }
  display.toggle();
}
function chooseDevice() {
  show(
    "deviceMenu",
    panel(
      "Controles",
      U.devices(s, touch) +
        "<p>El modo automático detecta si usas una pantalla táctil. Puedes cambiar los controles desde la pausa sin perder la partida.</p>" +
        btn("home", "Listo", "", "primary"),
    ),
  );
}
function closet() {
  show("look", U.closet(p, cat));
}
function config() {
  show("settings", U.settings(p, tab, touch));
}
// Los cuadros pertenecen al juego. Escape siempre conserva el estado anterior.
function dismiss() {
  const d = document.getElementById("question");
  if (d) {
    d.close();
    d.remove();
  }
}
function ask(title, body, label, proceed, danger = false) {
  dismiss();
  const d = document.createElement("dialog");
  d.id = "question";
  d.setAttribute("aria-labelledby", "questionTitle");
  d.innerHTML =
    '<section class="panel"><h2 id="questionTitle"></h2><p></p><div class="grid">' +
    btn("cancel", "Cancelar", "", "muted") +
    btn("accept", label, "", danger ? "danger" : "primary") +
    "</div></section>";
  d.querySelector("h2").textContent = title;
  d.querySelector("p").textContent = body;
  d.oncancel = (e) => {
    e.preventDefault();
    dismiss();
  };
  d.onclick = (e) => {
    const action = e.target.closest("button")?.dataset.a;
    if (!action) return;
    sound("click");
    dismiss();
    if (action === "accept") proceed();
  };
  document.body.append(d);
  d.showModal();
}
function click(a, accepted = false) {
  if (a === "home") home();
  else if (a === "play") play();
  else if (a === "classic") start("clásica");
  else if (a === "custom") show("custom", U.custom(p, custom));
  else if (a.startsWith("toggle")) {
    let i = +a.slice(6),
      list = custom.list;
    if (list.includes(i)) list.splice(list.indexOf(i), 1);
    else list.push(i);
    click("custom");
  } else if (a === "startCustom") {
    if (custom.list.length) start("custom");
    else toast("Elige al menos una prueba");
  } else if (["rápida", "entreno", "reloj", "infinita"].includes(a)) choose(a);
  else if (a.startsWith("map")) {
    selected = +a.slice(3);
    choose(mode);
  } else if (a === "single") start(mode);
  else if (a === "skip") count();
  else if (a === "advance") {
    round++;
    nextRound();
  } else if (a === "spectate") {
    watch = true;
    if (world.ended) endRound();
    else {
      cycle(1);
      hud();
    }
  } else if (a === "previous" || a === "next") {
    cycle(a === "next" ? 1 : -1);
    hud();
  } else if (a === "free") {
    free = !free;
    v.free = v.camera.position.clone();
    hud();
  } else if (a === "pause") pause();
  else if (a === "resume") resume();
  else if (a === "back") {
    if (paused) {
      page = "pause";
      pause();
    } else home();
  } else if (a === "restart" || a === "leave") {
    if (!watch && !accepted) {
      const leave = a === "leave";
      return ask(
        leave ? "¿Abandonar la partida?" : "¿Reiniciar la partida?",
        competition()
          ? "La partida actual contará como derrota."
          : "Perderás el avance de este intento.",
        leave ? "Abandonar" : "Reiniciar",
        () => click(a, true),
        true,
      );
    }
    if (!watch && competition() && !finished) p.losses++;
    if (a === "leave") home();
    else click("retry");
  } else if (a === "retry") {
    paused = null;
    start(mode);
  } else if (a === "reset") {
    world.reset(subject);
    if (page === "pause") resume();
  } else if (a === "deviceMenu") chooseDevice();
  else if (a === "full") full();
  else if (a === "stats") {
    v.load(null);
    show("stats", U.stats(p));
  } else if (a === "look") {
    v.load(null);
    cat = 0;
    closet();
  } else if (a.startsWith("cat")) {
    cat = +a.slice(3);
    closet();
  } else if (a.startsWith("item")) {
    let j = +a.slice(4),
      code = cat + "-" + j;
    if (!U.freeItem(cat, j) && !p.unlocked.includes(code)) {
      if (p.stars < 60) {
        toast("Necesitas 60 Stars. ¡Consíguelas jugando!");
        return;
      }
      if (!accepted)
        return ask(
          "Desbloquear " + wardrobe[cat][1][j],
          "Cuesta 60 Stars. Después de la compra tendrás " +
            (p.stars - 60) +
            " Stars.",
          "Desbloquear",
          () => click(a, true),
        );
      toast("✓ " + wardrobe[cat][1][j] + " desbloqueado");
      p.stars -= 60;
      p.unlocked.push(code);
      sound("get");
    }
    p.look[cat] = j;
    save();
    closet();
    if (cat === 5) v.burst({ x: 0, y: 0.5, z: 0 }, trail[j], 30);
  } else if (a === "settings") {
    tab = 0;
    config();
  } else if (a.startsWith("tab")) {
    tab = +a.slice(3);
    config();
  } else if (a.startsWith("bind")) {
    bind = a.slice(4);
    toast("Pulsa una tecla");
  } else if (a === "defaultKeys") {
    p.keys = { ...keys };
    save();
    config();
  } else if (a === "help")
    show(
      "help",
      panel(
        "Cómo jugar",
        `<p>Corre hasta la meta o aguanta sobre la arena. En las carreras, al caer vuelves al último control. Si se agota el tiempo se usa el avance o la altura y la cercanía al centro.</p><div class="grid">${Object.entries(
          p.keys,
        )
          .map(
            ([k, b]) =>
              `<span class="cell">${k} <strong>${U.keyName(b)}</strong></span>`,
          )
          .join(
            "",
          )}</div><p>Mueve el ratón para mirar sin pulsar botones. Esc pausa y libera el cursor. En pantalla completa, mantén Esc un segundo para salir si el navegador permite capturar la tecla. También puedes salir desde la pausa. Si el navegador no lo captura, haz clic en el escenario. Como espectador, cambia de rival con Q y E o pulsa C para alternar la cámara libre. En móvil, mueve el joystick, arrastra a la derecha y toca ↑ o ➤.</p><p>Mando · Palanca izquierda para correr, derecha para mirar, ✕ / A para saltar, ○ / B para impulso y Opciones para pausar.</p>${btn("tutorial", "Tutorial interactivo", "play", "primary")}`,
      ),
    );
  else if (a === "tutorial") {
    tutorial = 1;
    selected = 0;
    start("entreno");
  } else if (a === "privacy" || a === "terms") show("legal", U.legal(a));
  else if (a === "export") {
    const link = document.createElement("a");
    link.download = "Last-Standing-progreso.json";
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(p)], { type: "application/json" }),
    );
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  } else if (a === "import") {
    const file = document.createElement("input");
    file.type = "file";
    file.accept = ".json";
    file.onchange = async () => {
      try {
        let next = parseProfile(await file.files[0].text());
        ask(
          "¿Importar el progreso?",
          "Se sustituirán los datos actuales por los del archivo seleccionado.",
          "Importar",
          () => {
            p = next;
            save();
            location.reload();
          },
          true,
        );
      } catch {
        toast("Archivo de progreso no válido");
      }
    };
    file.click();
  } else if (a === "clear") {
    ask(
      "¿Borrar todo tu progreso?",
      "Se eliminarán los récords, las Stars, los artículos y los ajustes de este navegador. Esta acción no se puede deshacer.",
      "Borrar todo",
      () => {
        p = fresh();
        save();
        location.reload();
      },
      true,
    );
  }
}
ui.onclick = (e) => {
  let b = e.target.closest("button");
  if (b) {
    sound("click");
    click(b.dataset.a);
  }
};
ui.onpointerover = (e) => {
  if (e.target.matches("button")) sound("hover");
};
ui.oninput = (e) => {
  const el = e.target,
    k = el.dataset.k;
  if (["slider", "diff"].includes(el.id)) {
    if (!el.value) return;
    p.difficulty = clamp(Math.round(+el.value), 1, 100);
    $("#tier").textContent = U.tier(p.difficulty);
    $("#slider").value = $("#diff").value = p.difficulty;
    save();
    return;
  }
  if (!k) return;
  if (k === "device") {
    s.device = el.value;
    touch = deviceMode(s.device);
    hold = {};
    joy = [0, 0];
    drag = null;
    stickId = null;
    if (touch) mouse.release();
    save();
    apply();
    display.change();
    const label = el.closest(".devices")?.querySelector("small");
    if (label) label.textContent = touch ? "Móvil" : "PC";
    toast(touch ? "Controles de móvil activados" : "Controles de PC activados");
    el.blur();
    return;
  }
  let obj = page === "custom" ? custom : s;
  obj[k] =
    el.type === "checkbox"
      ? el.checked
      : typeof obj[k] === "number"
        ? +el.value
        : el.value;
  if (el.type === "range") el.nextElementSibling.textContent = el.value;
  if (k === "quality") {
    const i = ["Baja", "Media", "Alta", "Ultra"].indexOf(s.quality);
    Object.assign(s, {
      scale: [60, 80, 100, 130][i] || 100,
      particles: i !== 0,
      reflect: i !== 0,
      bloom: i !== 0,
      shadow: i + 1 || 2,
      dynamic: i < 0,
    });
    v.res = 1;
    config();
  }
  if (k === "dynamic") v.res = 1;
  save();
  apply();
  if (k === "aa") {
    if (paused) toast("Se aplicará al volver a abrir el juego.");
    else location.reload();
  }
};

function rotate(dx, dy, scale) {
  if (!Number.isFinite(dx + dy)) return;
  [v.goalYaw, v.goalPitch] = turn(
    v.goalYaw,
    v.goalPitch,
    dx,
    dy,
    scale,
    s.invert,
  );
  lastCam = performance.now();
}
function action(k) {
  if (k === "Pantalla") full();
  if (k === "Pausa") {
    if (page === "pause") resume();
    else if (page === "settings") click("back");
    else if (["run", "count", "intro"].includes(page)) pause();
    else if (!world) home();
  }
  if (page !== "run") return;
  if (k === "Clasificación") {
    board = true;
    updateHud();
  }
  if (watch) {
    if (k === "Izquierda" || k === "Derecha")
      if (!free) cycle(k === "Derecha" ? 1 : -1);
    return;
  }
  if (k === "Saltar") subject.input.jump = true;
  if (k === "Impulso") subject.input.dive = true;
  if (k === "Reaparecer" && mode === "entreno") world.reset(subject);
}
const extra = {
  ArrowUp: "Avanzar",
  ArrowDown: "Retroceder",
  ArrowLeft: "Izquierda",
  ArrowRight: "Derecha",
  ShiftRight: "Impulso",
};
const mapping = (code) =>
  Object.keys(p.keys).find((k) => p.keys[k] === code) || extra[code];
window.addEventListener("keydown", (e) => {
  unlock(s);
  if (document.querySelector("#question")) {
    if (e.code === "Escape") dismiss();
    return;
  }
  if (!bind && display.down(e)) return;
  if (page === "intro" && e.code === "Space") {
    e.preventDefault();
    count();
    return;
  }
  if (
    page === "pause" &&
    e.code === "Escape" &&
    performance.now() - unlockTime < 350
  )
    return;
  if (
    watch &&
    page === "run" &&
    !e.repeat &&
    ["KeyQ", "KeyE", "KeyC"].includes(e.code)
  ) {
    click({ KeyQ: "previous", KeyE: "next", KeyC: "free" }[e.code]);
    return;
  }
  if (bind) {
    e.preventDefault();
    if (!/^[a-zA-Z0-9]{1,28}$/.test(e.code)) return;
    const other = Object.keys(p.keys).find((k) => p.keys[k] === e.code);
    if (other) p.keys[other] = p.keys[bind];
    p.keys[bind] = e.code;
    save();
    config();
    toast("Tecla guardada");
    return;
  }
  if (e.target.matches("input,select") || e.ctrlKey || e.metaKey) return;
  let k = mapping(e.code);
  if (k && page === "run") e.preventDefault();
  hold[e.code] = true;
  if (!e.repeat && k) action(k);
});
window.addEventListener("keyup", (e) => {
  if (display.up(e)) return;
  delete hold[e.code];
  if (mapping(e.code) === "Clasificación") board = false;
});
window.addEventListener("pointerdown", (e) => {
  lastPointer = e.pointerType;
  if (e.pointerType === "touch" && mouse.locked()) {
    mouse.release();
    pause();
    return;
  }
  unlock(s);
  if (e.target === canvas && e.pointerType === "mouse" && active() && !touch) {
    mouse.capture();
    if (page === "intro" && e.button === 0) count();
    return;
  }
  const b = e.target.closest("button");
  if (b?.id === "jump") action("Saltar");
  if (b?.id === "dash") action("Impulso");
  if (e.target.closest("#stick")) {
    stickId = e.pointerId;
    $("#stick").setPointerCapture(e.pointerId);
    updateStick(e);
  } else if (e.target === canvas)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
// Los eventos relativos siguen llegando aunque el puntero esté en el borde.
window.addEventListener("mousemove", (e) => {
  if (page !== "run" || touch || (!mouse.locked() && e.target !== canvas))
    return;
  rotate(e.movementX, e.movementY, s.mouse * 0.000073);
});
function updateStick(e) {
  let a = $("#stick").getBoundingClientRect(),
    r = a.width * 0.39,
    dx = e.clientX - a.left - a.width / 2,
    dy = e.clientY - a.top - a.height / 2,
    l = Math.max(r, Math.hypot(dx, dy));
  joy = [dx / l, -dy / l];
  $("#stick i").style.transform = `translate(${joy[0] * r}px,${-joy[1] * r}px)`;
}
window.addEventListener("pointermove", (e) => {
  if (e.pointerId === stickId) updateStick(e);
  if (drag?.id !== e.pointerId) return;
  let x = e.clientX - drag.x,
    y = e.clientY - drag.y;
  drag.x = e.clientX;
  drag.y = e.clientY;
  if (page === "look" || page === "home") v.turn -= x * 0.013;
  if (page === "run" && (touch || e.pointerType !== "mouse"))
    rotate(
      x,
      y,
      (e.pointerType === "touch" ? s.finger * 1.65 : s.mouse) * 0.0001,
    );
});
for (let name of ["pointerup", "pointercancel"])
  window.addEventListener(name, (e) => {
    if (drag?.id === e.pointerId) drag = null;
    if (stickId === e.pointerId) {
      stickId = null;
      joy = [0, 0];
      $("#stick i").style.transform = "";
    }
  });
function input(delta) {
  if (document.querySelector("#question")) return;
  let pad = navigator.getGamepads?.()?.find?.((g) => g);
  const axis = (i) => (Math.abs(pad?.axes[i] || 0) > 0.16 ? pad.axes[i] : 0);
  if (pad) {
    for (let [i, k] of [
      [0, "Saltar"],
      [1, "Impulso"],
      [9, "Pausa"],
      [8, "Clasificación"],
    ]) {
      const down = pad.buttons[i]?.pressed;
      if (down && !lastPad[i]) action(k);
      if (!down && lastPad[i] && i === 8) board = false;
      lastPad[i] = down;
    }
  }
  if (page !== "run") return;
  if (axis(2) || axis(3)) rotate(axis(2), axis(3), delta * s.pad * 0.06);
  const down = (k) =>
    +(
      !!hold[p.keys[k]] ||
      Object.keys(extra).some(
        (code) => extra[code] === k && hold[code] && mapping(code) === k,
      )
    );
  let x = down("Derecha") - down("Izquierda") + axis(0) + joy[0],
    z = down("Avanzar") - down("Retroceder") - axis(1) + joy[1];
  if (
    s.center &&
    !mouse.locked() &&
    world.m.race &&
    !watch &&
    performance.now() - lastCam > 1800 &&
    z > 0.1
  ) {
    const target = world.m.id === 2 ? (subject.floor?.rot ?? v.goalYaw) : 0;
    const diff = target - v.goalYaw;
    v.goalYaw +=
      Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-delta * 3));
  }
  const follow = 1 - Math.exp(-delta * 46);
  v.yaw += (v.goalYaw - v.yaw) * follow;
  v.pitch += (v.goalPitch - v.pitch) * follow;
  let a = x * Math.cos(v.yaw) + z * Math.sin(v.yaw),
    b = z * Math.cos(v.yaw) - x * Math.sin(v.yaw);
  if (free) {
    v.free.x += a * delta * 14;
    v.free.z -= b * delta * 14;
    v.free.y = clamp(
      v.free.y - z * Math.sin(v.pitch - 0.4) * 12 * delta,
      1,
      45,
    );
  }
  if (watch) return;
  subject.input.x = a;
  subject.input.z = b;
  if (tutorial === 1 && Math.hypot(x, z) > 0.3) tutorial = 2;
}
function tick() {
  world.tick();
  const m = world.m;
  if (!watch) {
    p.seconds += dt;
    if (!m.race && mode !== "entreno") {
      p.survival = Math.max(p.survival, world.time);
      p.best[m.id] = Math.max(p.best[m.id] || 0, world.time);
      if (m.id === 1) p.hex = Math.max(p.hex, world.time);
    }
    if (mode === "reloj" && world.frame % 6 === 0 && rec.length < 9000)
      rec.push(
        [subject.x, subject.y, subject.z, subject.face].map(
          (n) => Math.round(n * 100) / 100,
        ),
      );
    if (subject.dive > 0 && world.frame % 2 === 0)
      v.burst(subject, trail[p.look[5]], 2);
    if (
      subject.floor &&
      Math.hypot(subject.vx, subject.vz) > 4 &&
      world.time - lastStep > 0.28
    ) {
      sound("step");
      lastStep = world.time;
    }
    if (
      subject.out &&
      competition() &&
      (!world.ended || world.rank().indexOf(subject) >= world.quota)
    ) {
      lose();
      return;
    }
  } else if ((subject.out || subject.done) && !free) cycle(1);
  if (world.ended) {
    endRound();
    return;
  }
  if (world.frame % 6 === 0) updateHud();
}
function ghost() {
  const list = p.ghosts[world.m.id],
    f = world.time * 10 - 1,
    i = Math.floor(f);
  if (!list?.[i + 1]) return null;
  return list[i].map((n, j) => n + (list[i + 1][j] - n) * (f - i));
}
function frame(ms) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  if (s.cap && ms - prev < 1000 / s.cap - 0.7) return;
  let delta = Math.min(0.25, (ms - prev) / 1000);
  prev = ms;
  frames++;
  elapsed += delta;
  if (ms > toastTime && $("#toast").textContent) $("#toast").textContent = "";
  if (elapsed >= 1) {
    const rate = frames / elapsed;
    $("#fps").textContent = s.fps ? Math.round(rate) + " FPS" : "";
    if (s.dynamic) {
      let old = v.res;
      if (rate < Math.min(43, (s.cap || 60) * 0.78))
        v.res = Math.max(0.56, v.res - 0.09);
      else if (rate > 56) v.res = Math.min(1, v.res + 0.035);
      if (v.res !== old) v.resize();
    }
    elapsed = frames = 0;
  }
  music(
    page === "run"
      ? round === plan.length - 1
        ? "final"
        : "run"
      : page === "count"
        ? "intro"
        : page,
  );
  input(delta);
  if (page === "intro" && (phase = clock.remaining()) <= 0) count();
  if (page === "count") {
    phase = clock.remaining();
    const n = Math.max(0, Math.ceil(phase));
    if (n <= 3 && ui.dataset.number !== String(n)) {
      ui.dataset.number = n;
      ui.innerHTML = `${touch ? btn("pause", "", "pause", "phasepause") : ""}<div class="center"><div class="count">${n || "¡YA!"}</div></div>`;
      sound(n ? "tick" : "go");
    }
    if (phase <= 0) {
      acc = 0;
      delta = 0;
      v.snap = true;
      hud();
      toast("¡YA!", 550);
    }
  }
  if (page === "run") {
    acc += delta;
    while (acc >= dt && page === "run") {
      acc -= dt;
      tick();
    }
  }
  const state =
    page === "run" && free
      ? "free"
      : page === "choose"
        ? "preview"
        : page === "look" && cat === 4
          ? "dance"
          : page;
  if (page === "pause" || (paused && page === "settings")) return;
  v.draw(
    world,
    subject,
    page === "win" && subject.n ? botLook(subject.n) : p.look,
    s.reduce && !world ? 0 : delta,
    state,
    page === "run" ? acc / dt : 1,
    mode === "reloj" && page === "run" ? ghost() : null,
    clamp(phase / 2.9, 0, 1),
  );
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && ["run", "intro", "count"].includes(page)) pause();
  prev = performance.now();
});
window.addEventListener("blur", () => {
  hold = {};
  joy = [0, 0];
  stickId = null;
  drag = null;
  $("#stick i").style.transform = "";
});
window.addEventListener("pagehide", save);
apply();
home();
requestAnimationFrame(frame);
