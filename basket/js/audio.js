let ctx,
  enabled = true;
export function setSound(value) {
  enabled = value;
  if (!value && ctx) ctx.suspend().catch(() => {});
}
export function unlock() {
  if (!enabled) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
  } catch {}
}
function tone(freq, end, duration, offset = 0, type = "sine", volume = 0.09) {
  if (!enabled || !ctx || ctx.state !== "running") return;
  const start = ctx.currentTime + offset;
  const osc = ctx.createOscillator(),
    gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(20, end),
    start + duration,
  );
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.01);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
}
export function sound(kind, combo = 1) {
  switch (kind) {
    case "catch":
      tone(350 + combo * 85, 850 + combo * 80, 0.13);
      break;
    case "gold":
      tone(523, 523, 0.15);
      tone(659, 659, 0.15, 0.09);
      tone(784, 1046, 0.25, 0.18);
      break;
    case "bomb":
      tone(130, 38, 0.3, 0, "triangle", 0.13);
      tone(90, 30, 0.2, 0, "sawtooth", 0.025);
      break;
    case "miss":
      tone(260, 130, 0.18, 0, "triangle", 0.05);
      break;
    case "ice":
      tone(880, 1100, 0.22);
      tone(1320, 1500, 0.28, 0.1);
      break;
    case "over":
      [392, 330, 294, 262].forEach((n, i) =>
        tone(n, n, 0.25, i * 0.13, "triangle", 0.07),
      );
      break;
    case "click":
      tone(520, 700, 0.07);
      break;
  }
}
