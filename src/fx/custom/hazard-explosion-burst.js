import { clamp, ease, fit, rng, star, TAU } from "../../core/index.js";

// 爆炸桶引爆（ExplosionRadius = 2.5 → 16 PPU 下 40px 半径，画布 84×84 留足边缘）。
const BLAST_RADIUS = 39;
const BLAST_R2 = BLAST_RADIUS * BLAST_RADIUS;
const LOBES = [
  [-12, -8, 12, 0.44],
  [2, -13, 13, 0.48],
  [13, -5, 11, 0.42],
  [10, 8, 11, 0.40],
  [-4, 11, 11, 0.41],
  [-14, 5, 10, 0.38],
  [0, -2, 17, 0.34],
];

export const meta = {
  name: "危险物·爆炸桶引爆",
  desc: "白热星芒闪核起爆，锯齿冲击波扫至 2.5 格判定边缘，多瓣火球翻涌并冷却为暗灰滚烟与飞散火星。",
  tags: ["custom", "hazard", "explosion", "fire", "environment", "one-shot"],
  size: [84, 84],
  origin: [42, 42],
  duration: 0.54,
  loop: false,
  fps: 24,
  bg: "dark",
  options: {
    // 严格取自 docs/art/palettes/world-master.gpl 38 色世界母盘
    palette: ["#181425", "#3e2731", "#733e39", "#a22633", "#e43b44", "#f77622", "#feae34", "#fee761", "#ffffff"],
    seed: 107,
  },
};

export function draw(p, t, options) {
  if (t >= meta.duration) return;

  const colors = fit(options.palette, 9);
  drawShockwave(p, t, colors);
  drawFireball(p, t, colors);
  drawSparksAndChar(p, t, colors, options.seed);

  // 前两帧高对比白热星芒冲击核心
  if (t < 0.068) {
    const flash = 1 - t / 0.068;
    p.glow(0, -1, 22, colors[5], flash * 0.68);
    p.poly(star(0, -1, 4 + 5 * flash, 10 + 11 * flash, 6, 0.25), colors[7]);
    p.poly(star(0, -1, 2 + 3 * flash, 6 + 7 * flash, 6, 0.25), colors[8]);
  }
}

function drawShockwave(p, t, colors) {
  const age = t / 0.22;
  if (age >= 1) return;

  const r = 9 + (BLAST_RADIUS - 10) * ease.outQuart(age);
  const thick = 2.8 - 1.6 * age;
  p.shade(-BLAST_RADIUS, -BLAST_RADIUS, BLAST_RADIUS, BLAST_RADIUS, (x, y) => {
    const d2 = x * x + y * y;
    if (d2 > BLAST_R2) return;

    const a = Math.atan2(y, x);
    const waveOffset = 1.1 * Math.sin(a * 8 + 0.5) + 0.5 * Math.cos(a * 13 - 0.8);
    const edge = Math.sqrt(d2) - r - waveOffset;
    if (Math.abs(edge) > thick) return;

    const gap = Math.sin(a * 6 - 0.4) + 0.45 * Math.cos(a * 11 + 0.9);
    if (gap < -1.15 + age * 1.45) return;

    if (edge < -thick * 0.25) return colors[age < 0.45 ? 4 : 2];
    return colors[age < 0.30 ? 7 : age < 0.62 ? 5 : 3];
  });
}

function drawFireball(p, t, colors) {
  const bloom = ease.outQuart(clamp(t / 0.13));
  const spread = 0.38 + 0.62 * bloom + 0.32 * clamp((t - 0.13) / 0.35);
  const heat = clamp(1 - t / 0.26);
  const puffs = [];

  for (const [lx, ly, lr, life] of LOBES) {
    if (t >= life) continue;
    const cool = clamp((t - 0.11) / (life - 0.11));
    // 尾段保留较饱满的暗烟团轮廓，最后 30% 快速收束散开，避免变成孤立小圆点
    const shrink = cool < 0.65 ? ease.outQuad(cool / 0.65) * 0.35 : 0.35 + 0.65 * ease.inQuad((cool - 0.65) / 0.35);
    const sz = lr * (0.48 + 0.52 * bloom) * (1 - 0.88 * shrink);
    if (sz < 1.5) continue;
    puffs.push({ x: lx * spread, y: ly * spread - 5 * cool, r2: sz * sz, cool });
  }
  if (puffs.length === 0) return;

  p.shade(-36, -37, 36, 35, (x, y) => {
    if (x * x + y * y > BLAST_R2) return;

    let cov = -0.22;
    let bestCool = 0;
    for (const puff of puffs) {
      const dx = x - puff.x;
      const dy = y - puff.y;
      const c = 1 - (dx * dx + dy * dy) / puff.r2;
      if (c > cov) {
        cov = c;
        bestCool = puff.cool;
      }
    }
    const ripple = Math.sin(x * 0.52 + y * 0.34 + t * 15) * 0.09 + Math.cos(y * 0.58 - x * 0.26) * 0.05;
    cov += ripple;
    if (cov <= 0.06) return;

    // 尾段烟团中心挖空成卷烟环，更有爆后烟尘消散质感
    if (t >= 0.28 && cov > 0.58 && bestCool > 0.45) return;

    const topLeftLight = clamp(0.56 - (x * 0.45 + y * 0.72) / 68);
    if (t >= 0.25) {
      if (t >= 0.39 || cov < 0.18) return colors[0];
      return colors[cov * topLeftLight > 0.36 && t < 0.32 ? 2 : 1];
    }

    if (cov < 0.14) return colors[t < 0.13 ? 3 : 1];
    const inner = clamp(1 - ((x + 3) * (x + 3) + (y + 3) * (y + 3)) / 620);
    const level = Math.floor(2 + heat * 2.9 + inner * 1.85 + cov * 0.95 + topLeftLight * 0.85 + ripple * 2.8);
    return colors[Math.min(t < 0.055 ? 8 : 7, level)];
  });
}

function drawSparksAndChar(p, t, colors, seed) {
  // 18 颗外飞火星拖尾（严格约束在画布内）
  for (let i = 0; i < 18; i++) {
    const r = rng(seed, i, 5);
    const delay = r.range(0.0, 0.045);
    const life = r.range(0.18, 0.42);
    const age = (t - delay) / life;
    if (age < 0 || age >= 1) continue;

    const angle = (i + r.range(-0.35, 0.35)) * TAU / 18;
    const reach = r.range(22, BLAST_RADIUS - 3);
    const dist = 6 + (reach - 6) * ease.outCubic(age);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const x = clamp(dx * dist, -38, 38);
    const y = clamp(dy * dist - r.range(2, 5) * Math.sin(Math.PI * age), -38, 38);
    const c = colors[age < 0.25 ? 7 : age < 0.52 ? 6 : age < 0.78 ? 5 : 3];
    const tail = r.range(3, 6) * (1 - age);
    if (age < 0.72) {
      const tx = clamp(x - dx * tail, -39, 39);
      const ty = clamp(y - dy * tail, -39, 39);
      p.line(tx, ty, x, y, colors[age < 0.38 ? 5 : 3]);
    }
    p.px(x, y, c);
  }

  // 8 块木桶焦屑碎点
  for (let i = 0; i < 8; i++) {
    const r = rng(seed, i, 19);
    const age = t / r.range(0.24, 0.46);
    if (age >= 1) continue;

    const angle = (i + r.range(-0.3, 0.3)) * TAU / 8 + 0.4;
    const dist = 5 + r.range(15, 31) * ease.outQuad(age);
    const x = clamp(Math.cos(angle) * dist, -38, 38);
    const y = clamp(Math.sin(angle) * dist - r.range(4, 8) * Math.sin(Math.PI * age), -38, 38);
    const c = age < 0.4 ? colors[2] : colors[1];
    p.px(x, y, c);
    if (age < 0.6) p.px(x + 1, y, colors[0]);
  }
}
