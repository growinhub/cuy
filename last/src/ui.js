import { maps } from "./maps.js";
import { wardrobe } from "./character.js";
import { challenges, precise, format, keys } from "./profile.js";
const paths = {
  play: "M6 4L20 12 6 20Z",
  flash: "M13 2L4 14H11L10 22 20 9H13Z",
  clock: "M9 2H15M12 7V13L16 15M18 6L20 4M20 13A8 8 0 1 1 4 13A8 8 0 1 1 20 13",
  target:
    "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M11 12H13",
  shield: "M12 2L21 6V12Q21 18 12 22Q3 18 3 12V6ZM8 12L11 15 16 9",
  gear: "M4 6H11M16 6H20M4 12H7M12 12H20M4 18H14M19 18H20M11 4V8M8 10V14M15 16V20",
  shirt: "M8 3Q12 9 16 3L22 7 19 12 17 10V21H7V10L5 12 2 7Z",
  chart: "M4 21V12H8V21ZM10 21V4H14V21ZM16 21V9H20V21Z",
  trophy:
    "M6 3H18V9Q18 15 12 15Q6 15 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V20M7 21H17",
  shrink: "M9 3V9H3M15 3V9H21M9 21V15H3M15 21V15H21",
  full: "M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15",
  help: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9Q9 5 13 6Q18 8 13 12L12 14M12 17V18",
  pause: "M8 4V20M16 4V20",
  back: "M19 12H4M11 5L4 12 11 19",
  close: "M5 5L19 19M5 19L19 5",
};
export const icon = (k) =>
  `<svg class="icon" viewBox="0 0 24 24" fill="${k === "play" || k === "flash" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="${k === "pause" ? 4 : 2.1}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
export const btn = (id, label, ic = "", cls = "") =>
  `<button data-a="${id}" class="${cls}" aria-label="${label || { gear: "Ajustes", pause: "Pausa", back: "Volver", full: "Pantalla completa", close: "Cerrar" }[ic]}">${ic ? icon(ic) : ""}${label}</button>`;
export const bar = (p) =>
  `<div class="bar"><i style="width:${Math.min(100, p)}%"></i></div>`;
export const panel = (title, body, style = "", back = "home") =>
  `${style === "side" ? "" : '<div class="overlay">'}<section class="panel ${style}"><div class="line"><h2>${title}</h2>${back ? btn(back, "", "close", "muted") : ""}</div>${body}</section>${style === "side" ? "" : "</div>"}`;
export const level = (p) => 1 + Math.floor(p.xp / 300);
export const stars = (p) => `<span class="stars">★ ${p.stars}</span>`;
export function devices(s, touch) {
  return (
    '<div class="line devices">' +
    select("device", "Controles", s.device, ["Automático", "PC", "Móvil"]) +
    "<small>" +
    (touch ? "Móvil" : "PC") +
    "</small></div>"
  );
}
export function home(p, touch) {
  return `<div class="top"><div class="row glass"><div class="badge">${level(p)}</div><div><div class="line"><b>Nivel ${level(p)}</b><small>${p.xp % 300} / 300 XP</small></div>${bar((p.xp % 300) / 3)}</div></div><div class="row"><div class="glass">${stars(p)}</div>${btn("full", "", "full")}${btn("settings", "", "gear")}</div></div>
 <div class="menu"><h1 class="logo" translate="no"><span>Last</span> <span>Standing</span></h1>
 ${btn("play", "JUGAR", "play", "play primary")}
 <div class="grid">${btn("rápida", "Partida rápida", "flash")}${btn("entreno", "Entrenamiento", "target")}${btn("reloj", "Contrarreloj", "clock")}${btn("infinita", "Supervivencia", "shield")}</div>
 </div><div class="charm">${btn("look", "Personalizar", "shirt")} ${btn("deviceMenu", touch ? "Móvil" : "PC")}</div>
 <div class="foot"><div class="row">${btn("stats", "Estadísticas", "chart")}${btn("help", "Cómo jugar", "help")}</div>${btn("privacy", "Política de privacidad y Términos de uso")}</div>`;
}
export const tier = (d) =>
  d === 100
    ? "Maestro"
    : ["Fácil", "Normal", "Avanzado", "Difícil", "Extremo"][
        Math.ceil(d / 20) - 1
      ];
export const difficulty = (p) =>
  `<div class="card"><div class="line"><b>Dificultad de los rivales</b><small id="tier">${tier(p.difficulty)}</small></div><div class="row"><input style="flex:1" type="range" min="1" max="100" id="slider" value="${p.difficulty}"><input type="number" min="1" max="100" id="diff" value="${p.difficulty}"> %</div></div>`;
export function select(k, txt, val, options) {
  return `<div class="line"><label for="${k}">${txt}</label><select id="${k}" data-k="${k}">${options.map((o) => `<option ${o === val ? "selected" : ""}>${o}</option>`).join("")}</select></div>`;
}
export function custom(p, c) {
  return panel(
    "Competición personalizada",
    difficulty(p) +
      select("count", "Participantes", c.count, [8, 16, 24, 32]) +
      select("rounds", "Rondas", c.rounds, [1, 2, 3, 4, 5, 6, 7, 8]) +
      select(
        "limit",
        "Segundos por prueba",
        c.limit,
        [45, 60, 90, 120, 180, 240],
      ) +
      select(
        "intensity",
        "Intensidad (%)",
        c.intensity,
        [60, 80, 100, 120, 150],
      ) +
      select("order", "Orden", c.order, ["Aleatorio", "Por selección"]) +
      `<small>Elige en orden · Se repetirá la lista si hace falta</small><div class="grid">${maps.map((m) => btn("toggle" + m.id, (c.list.includes(m.id) ? c.list.indexOf(m.id) + 1 + ". " : "") + m.name, "", c.list.includes(m.id) ? "secondary" : "muted")).join("")}</div>${btn("startCustom", "Empezar", "play", "primary")}`,
    "",
    "play",
  );
}
export const freeItem = (cat, j) => j < [20, 3, 3, 3, 2, 2, 5][cat];
export function closet(p, cat) {
  const [name, arr] = wardrobe[cat];
  return panel(
    "Personalizar",
    `<div class="line">${stars(p)}<small>Arrastra para girar</small></div><div class="row wrap">${wardrobe.map(([n], i) => btn("cat" + i, n, "", i === cat ? "selected" : "muted")).join("")}</div>
 <h3>${name} · ${cat ? arr[p.look[cat]] : p.look[cat] + 1}</h3>
 <div class="row wrap">${arr
   .map((v, j) => {
     let own = freeItem(cat, j) || p.unlocked.includes(cat + "-" + j),
       cls = j === p.look[cat] ? "selected" : "muted";
     return cat
       ? btn("item" + j, v + (own ? "" : " · 60 ★"), "", cls)
       : `<button class="swatch ${cls}" style="background:#${v}" data-a="item${j}" aria-label="Color ${j + 1}"></button>`;
   })
   .join("")}</div>${btn("home", "Listo", "", "primary")}`,
    "side",
  );
}
export function stats(p) {
  let items = {
    Partidas: p.games,
    Victorias: p.wins,
    Derrotas: p.losses,
    "Victorias (%)":
      Math.round((100 * p.wins) / (p.wins + p.losses || 1)) + " %",
    Finales: p.finals,
    "Rondas superadas": p.rounds,
    "Tiempo jugado": format(p.seconds),
    Supervivencia: precise(p.survival),
    Nivel: level(p),
    Experiencia: p.xp,
    "Cosméticos extra": p.unlocked.length,
    "Dificultad vencida": p.max + " %",
  };
  return panel(
    "Estadísticas",
    `<div class="grid">${Object.entries(items)
      .map(([k, v]) => `<div class="cell">${k}<strong>${v}</strong></div>`)
      .join(
        "",
      )}</div><h3>Desafíos · 50 XP y 25 ★ por logro</h3>${challenges.map(([a, b]) => `<div class="cell ${p.badges.includes(a) ? "good" : ""}">${p.badges.includes(a) ? "✓" : "○"} ${a}<span>${b}</span></div>`).join("")}<h3>Contrarreloj</h3>${maps
      .filter((m) => m.race)
      .map(
        (m) =>
          `<div class="cell">${m.name}<b>${p.records[m.id] ? precise(p.records[m.id]) : "—"}</b></div>`,
      )
      .join(
        "",
      )}<h3>Mejores marcas · Todos los modos salvo entrenamiento</h3>${maps.map((m) => `<div class="cell">${m.name}<b>${p.best[m.id] ? precise(p.best[m.id]) : "—"}</b></div>`).join("")}<h3>Últimas victorias</h3>${p.history.join("<br>") || "Todavía no hay victorias."}<hr><div class="row wrap">${btn("export", "Exportar JSON")}${btn("import", "Importar JSON")}${btn("clear", "Borrar progreso", "", "danger")}</div>`,
  );
}
export const groups = [
  [
    "Gráficos",
    ["quality", "Calidad", ["Automática", "Baja", "Media", "Alta", "Ultra"]],
    ["scale", "Resolución (%)", 45, 150],
    ["shadow", "Sombras", 0, 3],
    ["aa", "Suavizar bordes · requiere reinicio"],
    ["particles", "Partículas"],
    ["reflect", "Reflejos"],
    ["bloom", "Resplandor"],
    ["far", "Distancia visible", 45, 180],
    ["cap", "Límite de FPS · 0 sin límite", [0, 30, 60, 90, 120, 144]],
    ["fps", "Mostrar FPS"],
    ["dynamic", "Resolución dinámica"],
  ],
  [
    "Cámara y control",
    ["mouse", "Ratón", 1, 100],
    ["finger", "Táctil", 1, 100],
    ["pad", "Mando", 1, 100],
    ["invert", "Invertir eje vertical"],
    ["center", "Recentrar cámara"],
    ["fov", "Campo de visión", 42, 88],
    ["distance", "Distancia", 4, 13],
    ["speed", "Velocidad de todos", 8, 10],
    ["cine", "Presentaciones de mapas"],
  ],
  [
    "Sonido",
    ["volume", "General", 0, 100],
    ["music", "Música", 0, 100],
    ["sfx", "Efectos", 0, 100],
    ["ui", "Interfaz", 0, 100],
  ],
  [
    "Accesibilidad",
    ["reduce", "Reducir movimiento"],
    ["flashes", "Reducir destellos"],
    ["vibrate", "Vibración"],
    ["contrast", "Alto contraste"],
    ["size", "Tamaño de texto (%)", 85, 130],
  ],
  ["Teclas"],
];
export const keyName = (k) =>
  ({
    Space: "Espacio",
    ArrowUp: "↑",
    ArrowLeft: "←",
    ArrowDown: "↓",
    ArrowRight: "→",
    Escape: "Esc",
    ShiftLeft: "Mayús izq.",
    ShiftRight: "Mayús der.",
  })[k] || k.replace("Key", "").replace("Digit", "");
export function settings(p, tab, touch) {
  const s = p.settings;
  return panel(
    "Ajustes",
    devices(s, touch) +
      `<div class="row wrap">${groups.map(([name], i) => btn("tab" + i, name, "", i === tab ? "selected" : "muted")).join("")}</div>` +
      (tab === 4
        ? Object.keys(keys)
            .map(
              (k) =>
                `<div class="line">${k}${btn("bind" + k, keyName(p.keys[k]))}</div>`,
            )
            .join("") + btn("defaultKeys", "Restaurar teclas")
        : groups[tab]
            .slice(1)
            .map(([k, name, min, max]) =>
              Array.isArray(min)
                ? select(k, name, s[k], min)
                : `<label class="line">${name}${max ? `<span class="row"><input type="range" data-k="${k}" min="${min}" max="${max}" value="${s[k]}"><output>${s[k]}</output></span>` : `<input type="checkbox" data-k="${k}" ${s[k] ? "checked" : ""}>`}</label>`,
            )
            .join("")) +
      btn("full", "Pantalla completa", "full"),
    "",
    "back",
  );
}

export function legal(section = "privacy") {
  const privacy = section === "privacy";
  const content = privacy
    ? `
 <h3>Tu partida se queda en el navegador</h3>
 <p>Last Standing funciona sin cuenta. Los rivales son personajes controlados por el juego. Esta versión no incorpora publicidad, seguimiento de actividad ni servicios de análisis.</p>
 <h3>Qué se guarda y para qué</h3>
 <p>El juego usa el almacenamiento local del navegador para recordar tus ajustes, teclas, aspecto, Stars, logros, resultados y estadísticas. En contrarreloj guarda también posiciones y giros para reproducir tu mejor intento como fantasma.</p>
 <h3>Qué puedes controlar</h3>
 <p>Los datos permanecen en ese perfil del navegador hasta que los sustituyas o borres, o hasta que el navegador los elimine. En <b>Estadísticas</b> puedes exportar una copia, importar un archivo o borrar tu progreso. Las copias descargadas se eliminan por separado desde tu dispositivo.</p>
 <h3>Ratón y conexión</h3>
 <p>Durante la partida, el juego pide al navegador que capture los movimientos del ratón. Pulsa Esc para liberarlo. En modo móvil se usan controles táctiles. El juego no envía tu progreso a un servidor. Si juegas en una web, el alojamiento puede recibir datos técnicos como tu dirección IP al cargar la página. Consulta el aviso del sitio para conocer sus condiciones y vías de contacto.</p>`
    : `
 <h3>Cómo puedes jugar</h3>
 <p>Puedes jugar gratis para uso personal. Cada partida enfrenta a un jugador con rivales simulados o permite practicar en solitario. Respeta las licencias de los recursos si compartes o adaptas el proyecto.</p>
 <h3>Stars y personalización</h3>
 <p>Las Stars se consiguen jugando. Solo sirven para desbloquear artículos visuales dentro de tu partida. No se compran con dinero real, no se transfieren y no se canjean por dinero ni premios.</p>
 <h3>Progreso y actualizaciones</h3>
 <p>El progreso no se sincroniza entre dispositivos. Exporta una copia antes de cambiar de navegador, dirección web o versión. Importar otro archivo sustituye tus datos actuales. Las actualizaciones pueden cambiar mapas, tiempos y dificultad.</p>
 <h3>Disponibilidad y licencias</h3>
 <p>El rendimiento depende del dispositivo y del navegador. Se necesita WebGL 2. El proyecto utiliza Three.js y las fuentes Nunito Sans y Russo One. Sus licencias están incluidas en la carpeta licencias del proyecto. Estas condiciones no limitan los derechos que te reconozca la ley.</p>`;
  return panel(
    "Privacidad y condiciones",
    `<div class="grid legal-tabs">${btn("privacy", "Política de privacidad", "", privacy ? "secondary" : "muted")}${btn("terms", "Términos de uso", "", privacy ? "muted" : "secondary")}</div><article tabindex="0" class="legal-text">${content}</article>${btn("home", "Volver al menú", "back")}`,
    "legal",
  );
}
