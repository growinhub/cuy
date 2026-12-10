import * as T from "three";
import { Batch, actor, botLook } from "./character.js";
import { clamp, tau, symbols, hues, top, rng, inside } from "./maps.js";
const white = "ffffff",
  ink = "172560",
  gold = "ffbe16",
  pink = "ff346a",
  mint = "12e6d6";
function canvasTex(paint) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  paint(c.getContext("2d"));
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const gradient = canvasTex((g) => {
  const a = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  a.addColorStop(0, "#fff");
  a.addColorStop(0.63, "#ffffffaa");
  a.addColorStop(1, "#ffffff00");
  g.fillStyle = a;
  g.fillRect(0, 0, 256, 256);
});
const plane = new T.PlaneGeometry();
const target = new T.Vector3(),
  desired = new T.Vector3(),
  pos = new T.Vector3();
export class View {
  constructor(canvas, s) {
    this.s = s;
    this.canvas = canvas;
    this.res = 1;
    this.anchor = new T.Vector3();
    this.startRotation = new T.Quaternion();
    this.axis = new T.Vector3(1, 0, 0);
    this.init();
    this.goalYaw = this.yaw = 0;
    this.pitch = 0.39;
    this.turn = 0.36;
    this.clock = 0;
    window.addEventListener("resize", () => this.resize());
  }
  init() {
    this.renderer?.dispose();
    this.renderer = new T.WebGLRenderer({
      canvas: this.canvas,
      antialias: this.s.aa,
      powerPreference: "high-performance",
    });
    this.camera = new T.PerspectiveCamera(54, 1, 0.08, 230);
    this.resize();
  }
  resize() {
    this.renderer.setPixelRatio(
      ((Math.min(this.mobile ? 1.45 : 2, devicePixelRatio) * this.s.scale) /
        100) *
        this.res,
    );
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
  }
  load(m) {
    this.m = m;
    this.snap = true;
    this.goalYaw = this.yaw = 0;
    this.goalPitch = this.pitch = m && !m.race ? 0.67 : 0.43;
    this.turn = 0.38;
    this.fx = [];
    this.ripples = [];
    for (const b of this.batches || []) b.dispose();
    for (const t of this.disposeList || []) t.dispose();
    this.disposeList = [];
    this.scene = new T.Scene();
    const scene = this.scene;
    this.batches = [new Batch(scene), new Batch(scene), new Batch(scene, true)];
    this.tiles = [];
    this.sprites = [];
    // Los identificadores de los clasificados no son consecutivos.
    this.shadows = new Map();
    this.arm = this.s.distance;
    this.anchor.set(0, 0, 0);
    this.free = null;
    const sky = m?.sky || "249bff",
      night = m?.id === 5 || m?.id === 8;
    let bg = canvasTex((g) => {
      let a = g.createLinearGradient(0, 0, 0, 256);
      a.addColorStop(0, "#" + sky);
      a.addColorStop(
        0.68,
        night
          ? "#6440b5"
          : m && [9, 2, 6].includes(m.id)
            ? "#ffe3b3"
            : "#99ecff",
      );
      a.addColorStop(1, night ? "#181546" : "#efffff");
      g.fillStyle = a;
      g.fillRect(0, 0, 256, 256);
    });
    this.disposeList.push(bg);
    scene.background = bg;
    scene.fog = new T.FogExp2(
      night ? 0x593690 : 0xc2ecff,
      m?.race ? 0.01 : 0.015,
    );
    scene.add(new T.HemisphereLight(0xfffaff, 0xacc4ff, 1.94));
    const sun = new T.DirectionalLight(0xfff5dd, 2.38);
    sun.position.set(-6, 11, 7);
    scene.add(sun);
    const rim = new T.DirectionalLight(0x99ecff, 2);
    rim.position.set(1, 4, -7);
    scene.add(rim);
    const [B] = this.batches,
      put = B.put.bind(B),
      rand = rng(338);
    this.clouds = [];
    for (let i = 0; i < 34; i++) {
      let x = rand() * 110 - 55,
        z = m?.race ? rand() * 230 - 18 : rand() * 90 - 20,
        y = rand() * 23 - 14;
      if (Math.abs(x) < 17) x += x < 0 ? -27 : 27;
      if (m?.id === 5) {
        put("box", ink, x, -6, -z, 9, rand() * 44, 8);
        for (let k = 0; k < 4; k++)
          put("box", k % 2 ? mint : pink, x, k * 3 - 3, -z, 9.12, 0.33, 8.12);
      } else if (m?.id === 7 || m?.id === 4) {
        put("cone", m.id === 4 ? "23d694" : "72a8e1", x, -8, -z, 17, 30, 17);
        put("cone", m.id === 4 ? "86fa4b" : white, x, 4, -z, 6.1, 10.6, 6.1);
      } else this.clouds.push({ x, y, z });
    }
    if (!m) {
      for (const [x, y, z, r] of [
        [-5, -2, 7, 3],
        [4, -1.7, 6, 2.35],
        [-2, -3, 3, 1.82],
        [8, 0.3, 13, 3],
        [-9, 2, 15, 2],
        [0, -1.9, 17, 3],
      ]) {
        put("disc", "3546be", x, y - 0.5, -z, r * 2, 0.85, r * 2);
        put("disc", mint, x, y, -z, r * 2, 0.22, r * 2);
        put("disc", white, x, y - 0.22, -z, r * 2 + 0.025, 0.16, r * 2 + 0.025);
      }
      for (let i = 0; i < 3; i++)
        put(
          "ring",
          i === 1 ? white : gold,
          4.7,
          1.6,
          -7 - i * 1.7,
          3.8,
          3.8,
          3.8,
          0,
          -0.55,
        );
      for (let i = 0; i < 4; i++)
        put(
          "disc",
          [ink, "4563ff", white, "16d8ea"][i],
          0,
          -0.64 + i * 0.18,
          0,
          3.3 - i * 0.055,
          0.22,
          3.3 - i * 0.055,
        );
      put("disc", "92fbff", 0, -0.043, 0, 2.75, 0.085, 2.75);
      for (let i = 0; i < 32; i++) {
        const a = (i * tau) / 32;
        put(
          "box",
          white,
          1.56 * Math.cos(a),
          -0.18,
          1.56 * Math.sin(a),
          0.12,
          0.13,
          0.14,
          0,
          -a,
        );
      }
      for (let i = 0; i < 32; i++)
        put(
          "box",
          [gold, white, pink, mint][i % 4],
          rand() * 9 - 4.5,
          rand() * 5 - 1,
          -rand() * 6 - 1,
          0.073,
          0.21,
          0.03,
          rand() * 4,
          rand() * 4,
          rand() * 4,
        );
    } else {
      if (m.id === 4) put("box", "189ed9", 0, -4, 0, 165, 0.3, 165);
      for (let b of m.tiles) {
        if (!m.race || b.detour) continue;
        let { X: x, Y: y, Z: z, w, d, rot: a, s, c } = b;
        const at = (type, col, u, v, l, W, H, D, r = 0) =>
          put(
            type,
            col,
            x + c * u + s * l,
            y + v + b.slope * l,
            -z + s * u - c * l,
            W,
            H,
            D,
            Math.atan(b.slope),
            -a,
            r,
          );
        if (b.finish || b.cp) {
          for (let side of [-1, 1]) {
            at("disc", white, side * (w * 0.5 - 0.24), 2, 0, 0.26, 4, 0.26);
            at(
              "ball",
              b.finish ? gold : mint,
              side * (w * 0.5 - 0.24),
              4,
              0,
              0.63,
              0.63,
              0.63,
            );
          }
          for (let k = 0; k < 20; k++)
            for (let j = 0; j < 2; j++)
              at(
                "box",
                (k + j) % 2 ? ink : white,
                ((k - 9.5) * w) / 20,
                0.025,
                j * 0.45,
                w / 20,
                0.04,
                0.45,
              );
          if (b.finish) at("soft", gold, 0, 4.2, 0, w, 0.65, 0.51);
        }
        if (m.id === 5 && b.kind === "boost")
          for (let j = -4; j <= 4; j += 2) {
            for (let s of [-1, 1]) at("box", mint, s * 10, 3, j, 0.23, 6, 0.22);
            at("box", pink, 0, 6, j, 20, 0.17, 0.22);
          }
        if (m.id === 2 && b.index === 0)
          put("disc", m.base, 21, 10, 0, 21, 36, 21);

        if (!b.finish && b.index % 2 === 0 && m.id !== 2) {
          for (let side of [-1, 1]) {
            at("disc", ink, side * (w / 2 + 1), 0.63, 0, 0.16, 4.2, 0.16);
            at("soft", m.danger, side * (w / 2 + 1), 2, 0, 1.33, 2, 0.19);
            at(
              "box",
              white,
              side * (w / 2 + 1),
              2,
              0,
              0.7,
              0.35,
              0.23,
              side * 0.67,
            );
          }
        }
      }
      if (m.id === 6) {
        put("soft", ink, 0, 6, -17.4, 11, 7, 0.6);
        for (let sign of [-1, 1])
          put("disc", gold, sign * 4, 2, -17.4, 0.48, 6, 0.48);
        this.board = this.label("?", 8);
        this.board.position.set(0, 6, -17);
        for (let i = 0; i < 6; i++) this.tiles.push(this.makeLabel(symbols[i]));
        for (const b of m.tiles) {
          const s = this.label("", 3);
          s.rotation.x = -Math.PI / 2;
          s.position.set(b.x, 0.02, -b.z);
          b.label = s;
        }
      }
      if (m.id === 3)
        for (const h of m.haz) {
          h.label = this.label("?", 2.4);
          h.label.position.set(h.x, 2, -h.z + 0.37);
        }
    }
    B.end();
    this.shadowMat = new T.MeshBasicMaterial({
      map: gradient,
      transparent: true,
      color: 0x101542,
      opacity: 0.38,
      depthWrite: false,
    });
    this.disposeList.push(this.shadowMat);
    const pointerTex = this.makeLabel("▼");
    const pointerMat = new T.SpriteMaterial({
      map: pointerTex,
      color: 0xffe041,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    });
    this.pointer = new T.Sprite(pointerMat);
    this.pointer.renderOrder = 10;
    this.pointer.visible = false;
    this.pointer.scale.setScalar(0.68);
    scene.add(this.pointer);
    this.disposeList.push(pointerMat);
    this.glows = [];
    const halo = new T.SpriteMaterial({
      map: gradient,
      color: 0xfff6af,
      blending: T.AdditiveBlending,
      opacity: 0.48,
      depthWrite: false,
    });
    this.disposeList.push(halo);
    for (const h of m?.haz || []) {
      if (!["bar", "laser", "hammer"].includes(h.type)) continue;
      const orb = new T.Sprite(halo);
      orb.scale.set(2, 2, 1);
      scene.add(orb);
      this.glows.push([orb, h]);
    }
    this.pool = Array.from({ length: 160 }, () => ({}));
  }
  makeLabel(text) {
    const tex = canvasTex((g) => {
      g.fillStyle = "white";
      g.strokeStyle = "#18215b";
      g.lineWidth = 15;
      g.font = "bold 174px sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.strokeText(text, 128, 135);
      g.fillText(text, 128, 135);
    });
    this.disposeList.push(tex);
    return tex;
  }
  label(text, size) {
    const mat = new T.MeshBasicMaterial({
      map: this.makeLabel(text),
      transparent: true,
      side: T.DoubleSide,
    });
    const obj = new T.Mesh(plane, mat);
    obj.scale.setScalar(size);
    this.scene.add(obj);
    this.disposeList.push(mat);
    return obj;
  }
  shadow(i, x, y, z, w = 1.35) {
    let sh = this.shadows.get(i);
    if (!sh) {
      sh = new T.Mesh(plane, this.shadowMat);
      this.shadows.set(i, sh);
      sh.rotation.x = -Math.PI / 2;
      this.scene.add(sh);
    }
    sh.visible = this.s.shadow > 0;
    sh.position.set(x, y + 0.046, -z);
    sh.scale.setScalar(w);
    sh.material.opacity = 0.19 * this.s.shadow;
  }
  burst(p, col = gold, count = 12) {
    if (!this.s.particles || this.s.flashes) return;
    for (let j = 0; j < count && this.fx.length < 160; j++) {
      let a = Math.random() * tau,
        s = Math.random() * 3;
      this.fx.push(
        Object.assign(this.pool.pop(), {
          x: p.x,
          y: p.y + 0.25,
          z: p.z,
          vx: s * Math.sin(a),
          vz: s * Math.cos(a),
          vy: Math.random() * (count > 25 ? 10 : 4),
          col: Array.isArray(col) ? col[j % col.length] : col,
          life: count > 25 ? 2 : 0.54,
        }),
      );
    }
  }
  draw(world, focus, look, delta, mode, alpha = 1, ghost = null, intro = 0) {
    const s = this.s,
      m = this.m,
      cam = this.camera,
      [, B, G] = this.batches,
      put = B.put.bind(B);
    this.clock += delta;
    const t = this.clock;
    B.begin();
    G.begin();
    for (const sh of this.shadows.values()) sh.visible = false;
    B.mat.metalness = s.reflect ? 0.115 : 0;
    B.mat.roughness = s.reflect ? 0.55 : 0.84;
    if (!m) {
      const portrait = innerWidth < 740 && innerHeight > innerWidth;
      cam.fov = portrait ? 54 : 38;
      cam.position.set(0, 1.51, portrait ? 5.7 : 4.85);
      cam.lookAt(0, 0.84, 0);
      cam.setViewOffset(
        innerWidth,
        innerHeight,
        portrait
          ? mode === "home"
            ? -innerWidth * 0.085
            : 0
          : -innerWidth * 0.205,
        portrait ? innerHeight * 0.19 : 0,
        innerWidth,
        innerHeight,
      );
      actor(
        B,
        look,
        0,
        0,
        0,
        Math.PI + this.turn + (!s.reduce ? 0.084 * Math.sin(t) : 0),
        t,
        {},
        mode === "win" || mode === "dance",
      );
      this.shadow(0, 0, 0, 0, 1.7);
      for (let j = 0; j < 3; j++) {
        let x = [-5, 4, 0][j],
          z = [7, 6, 17][j],
          y = [-1.6, -1.28, -1.42][j];
        put("pill", pink, x, y, -z, 5, 0.36, 0.38, 0, t + j);
        put("disc", gold, x, y, -z, 0.72, 1.4, 0.72);
      }
      if (mode === "win") this.crown(put, 0, 2.35, 0, 0.64, t);
    } else {
      cam.clearViewOffset();
      cam.fov = s.fov;
      focus ??= { px: 0, x: 0, py: 0, y: 0, pz: 0, z: 0 };
      const x = focus.px + (focus.x - focus.px) * alpha,
        y = focus.py + (focus.y - focus.py) * alpha,
        z = focus.pz + (focus.z - focus.pz) * alpha;
      if (mode === "preview" || (mode === "intro" && !s.reduce && s.cine)) {
        let q = mode === "preview" ? 1 : intro;
        let b = m.race
          ? m.path[Math.floor((m.path.length - 1) * q)]
          : m.tiles[0];
        if (mode === "preview" || !m.race) {
          const tower = m.id === 2,
            tx = tower ? 21 : 0,
            tz = m.race && !tower ? -30 : 0;
          cam.position.set(
            tx + Math.sin(t * 0.22) * 29 + 9,
            tower ? 39 : 19,
            tz + 29,
          );
          cam.lookAt(tx, tower ? 13 : 0, tz);
        } else {
          let k = ((m.path.length - 1) * q) % 1,
            n = m.path[b.index + 1] || b;
          let X = b.x + (n.x - b.x) * k,
            Z = b.z + (n.z - b.z) * k;
          let Y = b.y + (n.y - b.y) * k;
          cam.position.set(X + 9, Y + 8, -Z + 13);
          cam.lookAt(X, Y, -Z);
        }
        if (mode === "intro") {
          // Aterrizar en el encuadre del jugador sin depender de un evento de animación.
          let blend = 1 - clamp(q / 0.32, 0, 1);
          blend = blend * blend * (3 - 2 * blend);
          const d = s.distance * (cam.aspect < 0.8 ? 1.1 : 1);
          desired.set(
            x,
            y + 1 + d * Math.sin(this.pitch),
            -z + d * Math.cos(this.pitch),
          );
          cam.position.lerp(desired, blend);
          cam.quaternion.slerp(
            this.startRotation.setFromAxisAngle(this.axis, -this.pitch + 0.07),
            blend,
          );
        }
        this.snap = true;
      } else {
        const dist = s.distance * (cam.aspect < 0.8 ? 1.1 : 1);
        target.set(x, y + 1, -z);
        if (mode === "free") target.copy(this.free);
        if (this.snap || this.anchor.distanceToSquared(target) > 16)
          this.anchor.copy(target);
        else this.anchor.lerp(target, 1 - Math.exp(-delta * 26));
        target.copy(this.anchor);
        desired.set(
          -Math.sin(this.yaw) * Math.cos(this.pitch),
          Math.sin(this.pitch),
          Math.cos(this.yaw) * Math.cos(this.pitch),
        );
        let range = dist;
        for (let i = 0.45; i < dist && mode !== "free"; i += 0.28) {
          pos.copy(target).addScaledVector(desired, i);
          if (
            m.haz.some(
              (h) =>
                !h.open &&
                ["door", "gate"].includes(h.type) &&
                Math.abs(h.x - pos.x) < h.r + 0.15 &&
                Math.abs(h.z + pos.z) < 0.62 &&
                pos.y < h.y + 4.4,
            ) ||
            m.tiles.some(
              (b) =>
                Math.abs(pos.y - b.y) < 0.8 &&
                inside(b, pos.x, -pos.z) &&
                pos.y < top(b, pos.x, -pos.z) + 0.1,
            )
          ) {
            range = Math.max(0.4, i - 0.25);
            break;
          }
        }
        // El brazo sigue la rotación en el mismo fotograma y solo suaviza la salida de una colisión.
        this.arm = this.snap
          ? range
          : Math.min(
              range,
              this.arm + (range - this.arm) * (1 - Math.exp(-delta * 12)),
            );
        cam.position.copy(desired).multiplyScalar(this.arm).add(target);
        this.snap = false;
        cam.rotation.order = "YXZ";
        cam.rotation.set(-this.pitch + 0.07, -this.yaw, 0, "YXZ");
      }
      cam.far = s.far;
      this.course(put, m, t, cam);
      this.pointer.visible = false;
      if (world)
        for (const p of world.players) {
          if (
            p.out ||
            (p.done && p !== focus) ||
            (mode === "intro" && intro > 0.4 && m.race && p !== focus)
          )
            continue;
          const X = p.px + (p.x - p.px) * alpha,
            Y = p.py + (p.y - p.py) * alpha,
            Z = p.pz + (p.z - p.pz) * alpha;
          let far =
            p !== focus &&
            (X - x) ** 2 + (Z - z) ** 2 >
              (s.quality === "Baja" ? 6 : this.mobile ? 10 : 21) ** 2;
          if (
            (X - cam.position.x) ** 2 + (Z + cam.position.z) ** 2 >
            s.far ** 2
          )
            continue;
          actor(
            B,
            p.n ? botLook(p.n) : look,
            X,
            Y,
            Z,
            p.face,
            t,
            p,
            p.done,
            far,
          );
          if (p.floor) this.shadow(p.n, X, Y, Z);
          else if (p === focus) {
            let base = -Infinity;
            for (const b of m.tiles)
              if (inside(b, X, Z) && top(b, X, Z) < Y)
                base = Math.max(base, top(b, X, Z));
            if (base > -Infinity) this.shadow(p.n, X, base, Z, 1.05);
          }
          if (p === focus) {
            this.pointer.visible = true;
            this.pointer.position.set(X, Y + 2.39, -Z);
          }
        }
      if (ghost) actor(G, look, ...ghost, t);
    }
    cam.updateProjectionMatrix();
    for (let c of this.clouds) {
      let x = c.x + Math.sin(t * 0.19 + c.z) * 2;
      for (let j = -1; j < 2; j++)
        put("ball", white, x + j * 3, c.y - Math.abs(j) * 1.3, -c.z, 7, 5, 5);
    }
    for (let j = this.ripples.length - 1; j >= 0; j--) {
      let r = this.ripples[j];
      r.life += delta;
      if (r.life > 0.22) {
        this.ripples.splice(j, 1);
        continue;
      }
      const size = 0.6 + 7 * r.life;
      put("ring", white, r.x, r.y + 0.065, -r.z, size, size, 0.28, Math.PI / 2);
    }
    if (s.particles)
      for (let f of this.fx) {
        f.x += f.vx * delta;
        f.z += f.vz * delta;
        f.y += f.vy * delta;
        f.vy -= 11 * delta;
        f.life -= delta;
        put("box", f.col, f.x, f.y, -f.z, 0.094, 0.15, 0.07, t * 4, f.x * 3, t);
      }
    for (let i = this.fx.length - 1; i >= 0; i--)
      if (this.fx[i].life <= 0 || !s.particles)
        this.pool.push(...this.fx.splice(i, 1));
    for (const [orb, h] of this.glows) {
      orb.visible = h.b.active && s.bloom && !s.flashes;
      orb.position.set(h.x, h.y + 1.15, -h.z);
    }
    B.end();
    G.end();
    this.renderer.render(this.scene, cam);
  }
  crown(put, x, y, z, k, t) {
    put("disc", gold, x, y, -z, k, 0.35 * k, k);
    for (let j = 0; j < 7; j++) {
      let a = (j * tau) / 7 + t;
      put(
        "cone",
        gold,
        x + 0.38 * k * Math.sin(a),
        y + 0.32 * k,
        -z + 0.38 * k * Math.cos(a),
        0.4 * k,
        0.78 * k,
        0.4 * k,
      );
      put(
        "ball",
        white,
        x + 0.38 * k * Math.sin(a),
        y + 0.71 * k,
        -z + 0.38 * k * Math.cos(a),
        0.116 * k,
        0.116 * k,
        0.116 * k,
      );
    }
  }
  course(put, m, t, cam) {
    const { accent, danger, base } = m;
    if (m.id === 6) {
      this.board.visible = m.phase !== "show";
      this.board.material.map = this.tiles[m.target];
    }
    for (const b of m.tiles) {
      const { x, y, z, w, d, rot: a, kind } = b;
      if (b.label) {
        b.label.visible = m.phase !== "choose" && b.active;
        b.label.material.map = this.tiles[b.symbol];
      }
      if (!b.active && b.wasActive && b.hex) this.burst(b, accent, 5);
      b.wasActive = b.active;
      if (!b.active || Math.abs(cam.position.z + z) > this.s.far) continue;
      let g = b.circle ? "disc" : b.hex ? "hex" : "box",
        W = b.hex ? 3 : w,
        D = b.hex ? 3 : d;
      let color = b.hex
        ? hues[(b.layer + 1) % 6]
        : m.id === 6
          ? m.phase === "choose"
            ? base
            : hues[b.symbol]
          : kind === "ice"
            ? "9eeeff"
            : kind === "spring"
              ? gold
              : kind === "boost"
                ? mint
                : kind === "move" || kind === "lift"
                  ? accent
                  : b.index % 2
                    ? base
                    : m.id === 5
                      ? "473587"
                      : m.id === 7
                        ? "d3f4ff"
                        : m.id === 4
                          ? "ffb34e"
                          : m.id === 8
                            ? "9965f6"
                            : "388de5";
      if (b.warning)
        color = this.s.flashes ? danger : Math.sin(t * 10) > 0 ? danger : gold;
      let r = Math.atan(b.slope),
        k = Math.atan(b.tilt);
      if (b.hex && b.warning) {
        let size = b.scale;
        W *= size;
        D *= size;
      }
      put(g, color, x, y - 0.19, -z, W, 0.38, D / Math.cos(r), r, -a, k);
      if (!b.hex) {
        put(
          g,
          ink,
          x,
          y - 0.49,
          -z,
          W * 0.996,
          0.26,
          D / Math.cos(r),
          r,
          -a,
          k,
        );
        put(g, accent, x, y - 0.66, -z, W * 0.97, 0.13, D, r, -a, k);
      }
      if (m.race) {
        for (let sign of [-1, 1]) {
          if (!b.circle)
            put(
              "box",
              accent,
              x + sign * b.c * (w / 2 - 0.17),
              y + 0.01,
              -z + sign * b.s * (w / 2 - 0.17),
              0.32,
              0.055,
              d,
              r,
              -a,
            );
          if (!b.finish && !b.cp)
            for (let j of ["belt", "spring", "boost"].includes(kind)
              ? [-3, 0, 3]
              : [0]) {
              put(
                "box",
                white,
                x + b.c * sign * 0.56 + j * b.s,
                y + 0.046 + j * b.slope,
                -z + b.s * sign * 0.56 - j * b.c,
                0.29,
                0.054,
                1.69,
                r,
                -a + sign * 0.78,
              );
            }
        }
        if (kind === "belt" || kind === "boost") {
          for (let j = 0; j < 4; j++)
            for (let sign of [-1, 1]) {
              let l = ((t * 5 + 3 * j) % 11) - 5.5;
              put(
                "box",
                kind === "belt" ? mint : gold,
                x + sign * w * 0.36,
                y + 0.04 + l * b.slope,
                -z - l,
                w * 0.2,
                0.04,
                0.32,
                r,
              );
            }
        }
        if (kind === "wind")
          for (let j = -1; j <= 1; j++) {
            put(
              "disc",
              ink,
              x - w / 2,
              y + 1,
              -z + j * 3,
              2.7,
              0.3,
              2.7,
              0,
              0,
              1.57,
            );
            for (let k = 0; k < 3; k++)
              put(
                "pill",
                white,
                x - w / 2 + 0.24,
                y + 1,
                -z + j * 3,
                0.16,
                2.4,
                0.22,
                t * 5 + k * 1.047,
              );
          }
        if (m.id === 9 && b.finish)
          this.crown(put, x, y + 1.6 + 0.15 * Math.sin(t * 3), z, 3, t);
      }
      if ((m.id === 4 || m.id === 8) && b.warning) {
        put("box", ink, x, y + 0.08, -z, 0.36, 0.1, 1.8, 0, 0, k);
        put("box", ink, x, y + 0.08, -z + 1.45, 0.38, 0.1, 0.38, 0, 0, k);
      }
      if (b.circle)
        put(
          "box",
          white,
          x,
          y + 0.015,
          -z,
          w * 0.96,
          0.04,
          0.21,
          0,
          b.rotation ?? 0,
        );
    }
    for (const h of m.haz) {
      const { x, y, z, r, angle: a, type } = h;
      if (h.label) h.label.visible = !h.open;
      if (h.open || !h.b.active) continue;
      if (type === "door" || type === "gate") {
        put(
          "soft",
          h.known ? ink : danger,
          x,
          y + 2,
          -z,
          r * 2 - 0.06,
          4,
          0.62,
        );
        put("box", accent, x, y + 4, -z, r * 2, 0.22, 0.71);
      } else if (type === "snow")
        put("ball", white, x, y + 1.21, -z, 2 * r, 2 * r, 2 * r);
      else if (type === "laser") {
        put("pill", danger, x, y + 0.55, -z, 2 * r, 0.48, 0.42);
        put("box", white, x, y + 0.58, -z, 2 * r, 0.11, 0.44);
      } else {
        put("disc", gold, x, y + 0.61, -z, 0.97, 1.26, 0.97);
        put("pill", danger, x, y + 0.6, -z, r * 2, 0.53, 0.53, 0, a);
        for (let sign of [-1, 1])
          for (let j = 1; j <= 4; j++) {
            const u = (sign * r * j) / 4,
              end = j === 4 && type === "hammer";
            put(
              "disc",
              j === 4 ? gold : white,
              x + u * Math.cos(a),
              y + 0.6,
              -z - u * Math.sin(a),
              end ? 1.4 : 0.59,
              end ? 1.65 : 0.26,
              end ? 1.4 : 0.59,
              0,
              a,
              end ? 0 : 1.571,
            );
          }
      }
    }
    if (m.id === 7 && this.s.particles)
      for (let i = 0; i < 180; i++)
        put(
          "box",
          white,
          Math.sin(i * 9.8) * 16,
          13 - ((i * 2.7 + t * 3) % 15),
          cam.position.z - (i % 42),
          0.098,
          0.098,
          0.098,
        );
    if (m.id === 4)
      for (let i = 0; i < 55; i++)
        put(
          "pill",
          white,
          Math.cos(i * 13.8) * 25,
          -3.73 + 0.13 * Math.cos(i + t),
          Math.sin(i * 9) * 25,
          2,
          0.14,
          0.31,
        );
  }
}
