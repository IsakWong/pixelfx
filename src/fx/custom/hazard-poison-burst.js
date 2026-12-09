import { clamp, ease, fit, rng, TAU } from "../../core/index.js";

// 毒气木桶爆裂瞬间（76×76，与后续 100×100 持续毒雾衔接，彻底区分火焰爆炸）。
const BURST_RADIUS = 35;
const BURST_R2 = BURST_RADIUS * BURST_RADIUS;
const BLISTERS = [
  [-11, -7, 10, 0.38],
  [3, -12, 11, 0.42],
  [12, -3, 9, 0.36],
  [9, 9, 9, 0.35],
  [-5, 11, 10, 0.40],
  [-13, 4, 9, 0.34],
  [0, -1, 14, 0.32],
];

export const meta = {
  name: "危险物·毒气木桶爆裂",
  desc: "酸绿毒核炸裂，鼓胀毒泡爆破化作中空气环，紫绿毒液滴向四周泼溅，无缝衔接地表毒雾。",
  tags: ["custom", "hazard", "poison", "toxic", "environment", "one-shot"],
  size: [76, 76],
  origin: [38, 38],
  duration: 0.50,
  loop: false,
  fps: 24,
  bg: "dark",
  options: {
    // 严格取自 docs/art/palettes/world-master.gpl 38 色世界母盘
    palette: ["#181425", "#68386c", "#193c3e", "#265c42", "#3e8948", "#63c74d", "#b55088", "#fee761", "#ffffff"],
    seed: 313,
  },
};

export function draw(p, t, options) {
  if (t >= meta.duration) return;

  const colors = fit(options.palette, 9);
  drawCenterMiasma(p, t, colors);
  drawToxicWave(p, t, colors);
  drawBlisterCloud(p, t, colors);
  drawVenomDrops(p, t, colors, options.seed);

  // 起爆酸黄毒核闪光
  if (t < 0.065) {
    const flash = 1 - t / 0.065;
    p.glow(0, 0, 18, colors[5], flash * 0.62);
    p.disc(0, 0, 4 + 7 * flash, colors[7], 0.9 * flash);
    p.disc(0, 0, 2 + 4 * flash, colors[8], flash);
  }
}

function drawCenterMiasma(p, t, colors) {
  // 中心弥散绿紫毒雾垫底，填补中心泡破后的过渡空隙
  if (t < 0.04 || t >= 0.42) return;
  const age = (t - 0.04) / 0.38;
  const alpha = Math.sin(age * Math.PI) * 0.45;
  const r = 10 + 18 * ease.outQuad(age);
  p.disc(0, 0, r, colors[3], alpha);
  p.disc(0, 0, r * 0.65, colors[1], alpha * 0.7);
}

function drawToxicWave(p, t, colors) {
  const age = t / 0.24;
  if (age >= 1) return;

  const r = 7 + (BURST_RADIUS - 8) * ease.outQuart(age);
  const thick = 3.0 - 1.7 * age;
  p.shade(-BURST_RADIUS, -BURST_RADIUS, BURST_RADIUS, BURST_RADIUS, (x, y) => {
    const d2 = x * x + y * y;
    if (d2 > BURST_R2) return;

    const a = Math.atan2(y, x);
    const wobble = 1.9 * Math.sin(a * 5 + 0.8) + 0.9 * Math.cos(a * 9 - 0.3);
    const edge = Math.sqrt(d2) - r - wobble;
    if (Math.abs(edge) > thick) return;

    const gap = Math.sin(a * 7 + 0.3) + 0.5 * Math.cos(a * 4);
    if (gap < -1.1 + age * 1.45) return;

    if (edge > thick * 0.25) return colors[age < 0.38 ? 7 : 5];
    if (edge < -thick * 0.25) return colors[1];
    return colors[4];
  });
}

function drawBlisterCloud(p, t, colors) {
  const bloom = ease.outQuart(clamp(t / 0.14));
  const spread = 0.40 + 0.60 * bloom + 0.30 * clamp((t - 0.14) / 0.30);

  for (const [bx, by, br, life] of BLISTERS) {
    if (t >= life) continue;
    const age = t / life;
    const cx = bx * spread;
    const cy = by * spread - 4 * age;
    const r = br * (0.45 + 0.65 * ease.outCubic(Math.min(1, age * 1.5)));

    if (age < 0.72) {
      const alpha = clamp(1 - Math.max(0, (age - 0.45) / 0.3));
      p.disc(cx, cy, r, colors[1], alpha * 0.88);
      p.disc(cx - 0.6, cy - 0.6, Math.max(1, r - 1.5), colors[age < 0.3 ? 5 : 4], alpha * 0.9);
      if (r > 4 && age < 0.55) {
        p.px(cx - r * 0.35, cy - r * 0.35, age < 0.2 ? colors[7] : colors[5]);
      }
    } else {
      const pop = (age - 0.72) / 0.28;
      const pr = r * (1.0 + 0.22 * pop);
      p.shade(Math.floor(cx - pr - 2), Math.floor(cy - pr - 2), Math.ceil(cx + pr + 2), Math.ceil(cy + pr + 2), (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (Math.abs(d - pr) > 1.1) return;
        const a = Math.atan2(y - cy, x - cx);
        if (Math.sin(a * 5 + bx) < -0.2 + pop * 1.1) return;
        return pop < 0.5 ? colors[5] : colors[1];
      });
    }
  }
}

function drawVenomDrops(p, t, colors, seed) {
  for (let i = 0; i < 16; i++) {
    const r = rng(seed, i, 23);
    const delay = r.range(0.0, 0.05);
    const life = r.range(0.20, 0.42);
    const age = (t - delay) / life;
    if (age < 0 || age >= 1) continue;

    const a = (i + r.range(-0.35, 0.35)) * TAU / 16;
    const reach = r.range(17, BURST_RADIUS - 3);
    const dist = 5 + (reach - 5) * ease.outCubic(age);
    const x = clamp(Math.cos(a) * dist, -34, 34);
    const y = clamp(Math.sin(a) * dist - r.range(3, 7) * Math.sin(Math.PI * age), -34, 34);

    const c = age < 0.25 ? colors[7] : age < 0.6 ? colors[5] : i % 3 === 0 ? colors[6] : colors[4];
    p.px(x, y, c);
    if (age < 0.55) {
      p.px(clamp(x - Math.cos(a), -35, 35), clamp(y - Math.sin(a), -35, 35), colors[3]);
    }
  }
}
