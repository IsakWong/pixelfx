import { Rng, clamp, ease, fit, lerp, smooth } from "../../core/index.js";

const base = {
  size: [74, 30],
  origin: [5, 15],
  fps: 60,
  loop: false,
  bg: "dark",
  tags: ["wand", "melee", "thrust", "directional"],
};

export function drawThrust(p, t, options, perfect) {
  const c = fit(options.palette, 5);
  const reach = lerp(perfect ? 41 : 30, 60, ease.outCubic(clamp(t / 0.046)));
  const retreat = smooth(0.036, perfect ? 0.184 : 0.146, t);
  const tail = lerp(0, reach - 4, retreat);
  const length = reach - tail;
  const width = (perfect ? 4.8 : 3.4) * (1 - 0.85 * retreat);

  if (perfect && t < 0.207) drawShockRing(p, t, c);

  if (retreat < 1) {
    // 亮面靠上，暗边沿下缘收细。尾端追上尖端时，先断开外侧的短风线。
    const shoulder = tail + length * 0.79;
    p.poly([[tail, 0], [shoulder - length * 0.32, -width * 0.76],
      [shoulder, -width], [reach, 0], [shoulder - length * 0.12, width],
      [tail + length * 0.19, width * 0.48]], c[retreat > 0.68 ? 0 : 1]);
    p.poly([[tail + length * 0.13, 0], [shoulder, -width * 0.7], [reach, 0],
      [shoulder - length * 0.07, width * 0.43]], c[retreat > 0.68 ? 1 : 2]);
    if (retreat < 0.74) {
      p.poly([[tail + length * 0.34, -0.25], [shoulder, -width * 0.47],
        [reach - 0.6, 0], [shoulder, width * 0.12]], c[retreat < 0.3 ? 4 : 3]);
    }
    p.line(tail + length * 0.27, 0, reach - 1, 0, c[retreat < 0.46 ? 3 : 2]);

    const flare = (1 - retreat) * (perfect ? 3.7 : 1.6);
    p.tri(reach - 5, 0, reach - 1, -flare, reach + 2, 0, c[retreat < 0.59 ? 4 : 2]);
    p.tri(reach - 5, 0, reach + 2, 0, reach - 1, flare * 0.72, c[retreat < 0.52 ? 3 : 1]);
    if (perfect && retreat < 0.6) {
      const arm = 8.4 * (1 - retreat);
      p.tri(reach - 1, -arm, reach + 1.4, 0, reach - 3, 0, c[4]);
      p.tri(reach - 1, arm * 0.8, reach - 2.6, 0, reach + 1.4, 0, c[3]);
      p.line(reach - 9, 0, reach + 4, 0, c[4]);
    }

    if (retreat < 0.78) {
      const spread = 1 + retreat * 0.5;
      const offset = reach * retreat * 0.31;
      p.polyline([[reach * 0.11 + offset, -3.7 * spread], [reach * 0.37 + offset, -6.2 * spread],
        [reach * 0.58 + offset, -6.7 * spread]], c[retreat < 0.36 ? 2 : 1]);
      p.line(reach * 0.68 + offset, -6.1 * spread, reach * 0.84 + offset, -3.1 * spread,
        c[retreat < 0.48 ? 2 : 1]);
      p.polyline([[reach * 0.21 + offset, 7.0 * spread], [reach * 0.58 + offset, 5.8 * spread],
        [reach * 0.76 + offset, 4.2 * spread]], c[retreat < 0.38 ? 3 : 1]);
      p.line(reach * 0.075 + offset, 4.7 * spread, reach * 0.24 + offset, 3.7 * spread, c[1]);
    }
  }

  drawSparks(p, t, options.seed, c, perfect);
}

function drawShockRing(p, t, c) {
  const progress = clamp(t / 0.207);
  const drift = ease.outCubic(progress);
  const x = lerp(30, 54, drift);
  const rx = lerp(3.5, 7.8, drift);
  const ry = lerp(6.6, 12.9, ease.outQuart(progress));
  // 环绕突刺轴的椭圆。亮弧随外扩变短，最后留下上下两道断开的余波。
  for (const side of [-1, 1]) {
    const rim = [];
    for (let step = 0; step <= 8; step++) {
      const angle = lerp(0.09 + progress * 1.15, 1.74 + (1 - progress) * 0.24, step / 8);
      const y = side * ry * Math.sin(angle);
      rim.push([x + rx * Math.cos(angle) - y * 0.14, y]);
    }
    p.polyline(rim, c[progress < 0.26 ? 3 : progress < 0.58 ? 2 : 1]);
    if (progress < 0.25) {
      const [tipX, tipY] = rim[4];
      p.line(tipX, tipY - side, tipX - 1, tipY + side * 2, c[4]);
    }
    if (t < 0.108) {
      const farRim = rim.map(([px, py]) => [2 * x - px - 2, py * 0.83]);
      p.polyline(farRim, c[t < 0.049 ? 2 : 0]);
    }
  }
}

function drawSparks(p, t, seed, c, perfect) {
  const rng = new Rng(seed);
  for (let i = 0; i < (perfect ? 16 : 9); i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const start = rng.range(4, 53);
    const delay = rng.range(0.013, 0.062);
    const life = rng.range(0.105, perfect ? 0.3 : 0.218);
    const velocity = rng.range(37, 114);
    const spread = rng.range(4.5, perfect ? 12.5 : 9.7);
    const age = (t - delay) / life;
    if (age < 0 || age >= 1) continue;

    const drift = ease.outQuart(age);
    const x = start + Math.min(64 - start, velocity * life * 0.82) * drift;
    const y = side * lerp(1.4, spread, drift);
    const length = velocity * (1 - age) * (perfect ? 0.065 : 0.047);
    if (length > 1.1) {
      p.line(x - length, y - side * 1.2, x, y, c[age < 0.36 ? 2 : 1]);
    }
    p.px(x, y, c[age < 0.25 ? 4 : age < 0.59 ? 3 : age < 0.82 ? 2 : 1]);
    if (perfect && length > 2.8 && i % 5 === 0) {
      p.px(x - 1, y - side, c[age < 0.25 ? 3 : 2]);
    }
  }
}

export const meta = {
  ...base,
  name: "魔杖冲锋突刺",
  desc: "蓝青色锋芒沿瞄准方向刺出，收束成细风线和短火星。",
  duration: 0.3,
  options: { palette: ["#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"], seed: 41 },
};

export function draw(p, t, options) {
  drawThrust(p, t, options, false);
}
