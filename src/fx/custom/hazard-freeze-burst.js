import { clamp, ease, fit, rand, rng, star, TAU } from "../../core/index.js";

// 冷冻罐引爆（FreezeRadius = 2.0 → 16 PPU 下 32px 半径，画布 68×68）。
const FREEZE_RADIUS = 31;
const FREEZE_R2 = FREEZE_RADIUS * FREEZE_RADIUS;
const SPIKE_COUNT = 6;

export const meta = {
  name: "危险物·冷冻罐冰爆",
  desc: "中心六芒雪星闪爆，六向锐利冰棱突刺并伴随六边形冰霜冲击波扩至 2.0 格边界，尾段碎冰与雪屑飘散。",
  tags: ["custom", "hazard", "freeze", "ice", "environment", "one-shot"],
  size: [68, 68],
  origin: [34, 34],
  duration: 0.56,
  loop: false,
  fps: 24,
  bg: "dark",
  options: {
    // 严格取自 docs/art/palettes/world-master.gpl 38 色世界母盘
    palette: ["#181425", "#262b44", "#3a4466", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 211,
  },
};

export function draw(p, t, options) {
  if (t >= meta.duration) return;

  const colors = fit(options.palette, 8);
  drawFrostFloorRing(p, t, colors);
  drawIceShockwave(p, t, colors);
  drawIceSpikes(p, t, colors, options.seed);
  drawIceShards(p, t, colors, options.seed);

  // 起爆瞬间六芒冰晶白闪
  if (t < 0.08) {
    const flash = 1 - t / 0.08;
    p.glow(0, 0, 20, colors[5], flash * 0.65);
    p.poly(star(0, 0, 3 + 3 * flash, 10 + 9 * flash, 6, 0), colors[5]);
    p.poly(star(0, 0, 1.5 + 2 * flash, 6 + 6 * flash, 6, 0), colors[7]);
  }
}

function drawFrostFloorRing(p, t, colors) {
  if (t < 0.04 || t >= 0.52) return;
  const grow = ease.outQuart(clamp((t - 0.04) / 0.16));
  const fade = 1 - ease.inQuad(clamp((t - 0.22) / 0.30));
  if (fade <= 0.02) return;

  const outer = 10 + (FREEZE_RADIUS - 11) * grow;
  p.each(-FREEZE_RADIUS, -FREEZE_RADIUS, FREEZE_RADIUS, FREEZE_RADIUS, (x, y, sx, sy) => {
    const d2 = x * x + y * y;
    if (d2 > FREEZE_R2) return;
    const d = Math.sqrt(d2);
    const a = Math.atan2(y, x);
    // 六边形雪晶调制边界
    const hexEdge = outer + 1.8 * Math.cos(a * 6);
    if (d > hexEdge) return;

    const rim = d > hexEdge - 2.6;
    // 六向放射霜纹 + 有机像素霜点（避免规则格网斑点）
    const vein = Math.abs(Math.sin(a * 3)) < 0.14 && d > 5 && d < hexEdge - 2;
    const h = rand(x * 19 + y * 37, 11);
    const norm = d / Math.max(1, hexEdge);

    if (rim) {
      p.blendPx(sx, sy, colors[fade > 0.55 ? 5 : 4], 0.58 * fade);
    } else if (vein) {
      p.blendPx(sx, sy, colors[5], 0.34 * fade * (1 - norm * 0.35));
    } else if (h < 0.10 * fade) {
      p.blendPx(sx, sy, colors[6], 0.36 * fade);
    } else {
      // 柔和的整片霜面底晕（中心自然衰减，无硬挖空洞）
      p.blendPx(sx, sy, colors[3], (0.14 + 0.10 * norm) * fade);
    }
  });
}

function drawIceShockwave(p, t, colors) {
  const age = t / 0.24;
  if (age >= 1) return;

  const r = 6 + (FREEZE_RADIUS - 7) * ease.outQuart(age);
  const thick = 2.6 - 1.5 * age;
  p.shade(-FREEZE_RADIUS, -FREEZE_RADIUS, FREEZE_RADIUS, FREEZE_RADIUS, (x, y) => {
    const d2 = x * x + y * y;
    if (d2 > FREEZE_R2) return;

    const a = Math.atan2(y, x);
    const hexMod = 1.4 * Math.cos(a * 6);
    const edge = Math.sqrt(d2) - r - hexMod;
    if (Math.abs(edge) > thick) return;

    if (edge > 0.35) return colors[age < 0.38 ? 7 : 5];
    if (edge < -thick * 0.3) return colors[age < 0.5 ? 3 : 2];
    return colors[age < 0.55 ? 5 : 4];
  });
}

function drawIceSpikes(p, t, colors, seed) {
  if (t < 0.02 || t >= 0.46) return;
  const pop = ease.outBack(clamp((t - 0.02) / 0.11), 1.8);
  const melt = ease.inQuad(clamp((t - 0.21) / 0.25));
  const scale = clamp(pop) * (1 - melt);
  if (scale <= 0.08) return;

  for (let i = 0; i < SPIKE_COUNT; i++) {
    const r = rng(seed, i, 7);
    const a = (i * TAU) / SPIKE_COUNT + r.range(-0.14, 0.14);
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const px = -sa;
    const py = ca;

    const baseDist = 4 + r.range(0, 3);
    const len = r.range(13, 19) * scale;
    const halfW = r.range(3.0, 4.2) * (1 - melt * 0.4);

    const bx = ca * baseDist;
    const by = sa * baseDist;
    const tipX = ca * (baseDist + len);
    const tipY = sa * (baseDist + len);
    const midX = ca * (baseDist + len * 0.35);
    const midY = sa * (baseDist + len * 0.35);

    p.poly([
      [bx, by],
      [midX - px * halfW, midY - py * halfW],
      [tipX, tipY],
    ], colors[3]);
    p.poly([
      [bx, by],
      [midX + px * halfW, midY + py * halfW],
      [tipX, tipY],
    ], t < 0.12 ? colors[7] : colors[5]);
    p.line(bx + ca * 2, by + sa * 2, tipX, tipY, colors[t < 0.18 ? 7 : 6]);
  }
}

function drawIceShards(p, t, colors, seed) {
  for (let i = 0; i < 16; i++) {
    const r = rng(seed, i, 13);
    const delay = r.range(0.01, 0.08);
    const life = r.range(0.24, 0.46);
    const age = (t - delay) / life;
    if (age < 0 || age >= 1) continue;

    const a = (i + r.range(-0.35, 0.35)) * TAU / 16;
    const reach = r.range(16, FREEZE_RADIUS - 2);
    const dist = 5 + (reach - 5) * ease.outCubic(age);
    const x = Math.cos(a) * dist;
    const y = Math.sin(a) * dist - r.range(2, 6) * Math.sin(Math.PI * age);

    const twinkle = Math.sin(age * Math.PI * 5 + i) > 0.3;
    const c = twinkle && age < 0.7 ? colors[7] : age < 0.45 ? colors[5] : colors[4];
    p.px(x, y, c);
    if (age < 0.55 && i % 2 === 0) {
      p.px(x + 1, y, colors[6]);
      p.px(x, y - 1, colors[4]);
    }
  }
}
