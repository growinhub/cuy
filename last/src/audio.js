let ctx,
  settings,
  n = 0,
  when = 0;
export function unlock(s) {
  settings = s;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
  } catch {}
}
function tone(
  freq,
  duration,
  channel = "sfx",
  type = "sine",
  offset = 0,
  gain = 0.16,
) {
  if (!ctx || ctx.state !== "running") return;
  let time = ctx.currentTime + offset,
    o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, time);
  g.gain.linearRampToValueAtTime(
    0.0001 + (gain * settings.volume * settings[channel]) / 10000,
    time + 0.011,
  );
  g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  o.connect(g).connect(ctx.destination);
  o.start(time);
  o.stop(time + duration + 0.01);
}
const notes = {
  jump: [390, 630],
  land: [117],
  dive: [650, 485, 312],
  reset: [190, 290],
  spring: [351, 541, 754],
  door: [204, 310],
  cp: [490, 620, 740],
  hit: [90, 69],
  out: [312, 245, 173, 110],
  finish: [452, 550, 690, 820],
  win: [523, 659, 784, 1046, 784, 1046],
  click: [590, 760],
  get: [740, 980],
  tick: [420],
  go: [860],
  step: [107],
  hover: [660],
};
export function sound(k) {
  notes[k]?.forEach((v, i) =>
    tone(
      v,
      k === "step" ? 0.055 : 0.24,
      k === "click" || k === "hover" ? "ui" : "sfx",
      k === "hit" ? "triangle" : "sine",
      i * 0.075,
      k === "step" || k === "hover" ? 0.042 : 0.18,
    ),
  );
}
export function music(mode) {
  if (!ctx || ctx.currentTime < when || mode === "pause") return;
  const step =
    { home: 0.29, run: 0.19, final: 0.143, intro: 0.24, win: 0.17 }[mode] ||
    0.29;
  when = ctx.currentTime + step;
  const chord = [261.63, 220, 174.61, 196][(n >> 3) % 4];
  tone(
    chord *
      [1, 1.26, 1.5, 2, 1.5, 1.26, 2, 1.5][n % 8] *
      (mode === "win" ? 2 : 1),
    step * 1.6,
    "music",
    "triangle",
  );
  if (n % 2 === 0) tone(chord / 2, step * 2.7, "music");
  if (n % 4 === 0 && mode !== "home") tone(65, 0.16, "music", "sine", 0, 0.28);
  n++;
}
