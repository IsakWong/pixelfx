// 随身风圈始终贴地，冰爆在圈内各自的固定地面坐标展开。
import { clamp, ease, fit, lerp, rng, smooth, TAU, wrap } from "../../core/index.js";

const FPS = 30;
const FRAMES = { spawn: 10, idle: 72, die: 12 };
const RADIUS = 52; // 16 PPU 下 3.25 格，外边线由游戏按实时半径绘制
const PALETTE = ["#262b44", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"];

export function blizzardMeta(stage, name, desc) {
  const loop = stage === "idle";
  return {
    name: "移动暴风雪 · " + name, desc,
    tags: ["ice", "blizzard", "aura", "field", stage, loop ? "loop" : "one-shot", "custom"],
    size: [144, 144], origin: [72, 72], fps: FPS, bg: "dark", loop,
    duration: FRAMES[stage] / FPS,
    // 末帧直接接下一段，不重复采样终点。
    frameTicks: Array(FRAMES[stage]).fill(1),
    options: { palette: PALETTE, radius: RADIUS, seed: 19 },
  };
}

// 带翻边的风弧。用连续的透明度保住细线，让最亮的白色留给冰簇破开的瞬间。
function gust(p, C, r, head, span, strength, wide) {
  const steps = Math.ceil(r * span * 1.5);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, a = head - span * u;
    const d = r - 4 * u * u, x = Math.cos(a), y = Math.sin(a);
    const alpha = strength * Math.min(1, 0.16 + u * 9, (1 - u) * 1.45);
    p.blend(d * x, d * y, u < 0.36 ? C[3] : C[2], alpha);
    if (!wide) continue;
    if (u > 0.08 && u < 0.58) p.blend((d - 1) * x, (d - 1) * y, C[2], alpha * 0.9);
    if (u > 0.10 && u < 0.22) p.blend((d + 1) * x, (d + 1) * y, C[5], alpha * 0.85);
    if (u > 0.33 && u < 0.85) p.blend((d - 4) * x, (d - 4) * y, C[3], alpha * 0.52);
  }
}

function wind(p, C, r, angle, alpha) {
  for (let i = 0; i < 3; i++) {
    const a = angle + i * TAU / 3;
    gust(p, C, r - 2, a, 1.24 + 0.14 * i, alpha, true);
    gust(p, C, r - 1, a + 0.55, 0.45, 0.72 * alpha, false);
    gust(p, C, r * 0.73, a + angle * 0.5, 0.78, 0.54 * alpha, false);
  }
}

// 每根冰棱的根部偏移、高度和尖端横向偏移。不同形状交替，避免连续重复。
const FAN = [[-5, 7, -8], [4, 11, 8], [-2, 12, -4], [0, 17, 1]];
const SWEEP = [[4, 8, -2], [-4, 7, -10], [1, 15, -6], [-2, 12, -8]];
const SPLIT = [[-4, 8, -7], [4, 6, 9], [-2, 14, -3], [2, 14, 5]];
// 起始帧、地面 x/y、大小、形状。末组从起风跨入循环。
const BLOOMS = [
  [ 1,  26, -21, 0.78, SWEEP],
  [11,  22,  30, 0.97, SPLIT], [15, -14, -29, 0.74, FAN],
  [26, -33,  -4, 0.96, FAN],
  [35,  32,  10, 1.04, SWEEP], [40, -23,  28, 0.76, SPLIT],
  [52,  10, -32, 0.94, FAN], [56,  31, -13, 0.62, SPLIT],
  [68, -29,  19, 1.02, FAN],
];

// 地面冰裂从爆心沿六条分叉扩散，外沿是一圈短促、不闭合的冰蓝碎弧。
function fracture(p, C, x, y, age, size, seed) {
  const r = 15 * size * ease.outCubic(clamp((age + 1) / 7));
  const fade = 1 - smooth(4, 12, age);
  for (let i = 0; i < 6; i++) {
    const g = rng(seed, i);
    const a = TAU * (i + g.range(-0.25, 0.25)) / 6;
    const d = r * g.range(0.72, 1.05);
    const dx = d * Math.cos(a), dy = d * Math.sin(a) * 0.52;
    const bend = [x + dx * 0.54 - dy * 0.22, y + dy * 0.54 + dx * 0.09];
    p.polyline([[x, y], bend, [x + dx, y + dy]], age < 3 ? C[3] : C[2], fade * 0.85);
    p.line(...bend, x + dx * 0.66 - dy * 0.6, y + dy * 0.66 + dx * 0.23, C[3], fade * 0.7);
  }
  if (age < 7) {
    for (let i = 0; i < 64; i++) {
      const a = TAU * i / 64;
      if (Math.cos(5 * a) > 0.95 - age * 0.19) continue;
      p.blend(x + r * Math.cos(a), y + 0.45 * r * Math.sin(a), C[3], 1 - age / 7);
    }
  }
  if (age < 3) {
    const w = 12 * size * (1 - age * 0.23);
    p.poly([[x - w, y], [x, y - 3], [x + w, y], [x, y + 2]], C[3], 0.9 - age * 0.3);
    p.line(x - w, y, x + w, y, C[5], 1 - age * 0.3);
    p.line(x - w * 0.6, y + 3, x + w * 0.5, y - 3, C[4], 0.95 - age * 0.3);
  }
}

// 根部固定，尖端只向外生长。尖端停住后，冰簇从根部碎开，在原处淡去。
function eruption(p, C, x, y, age, size, spikes) {
  const rise = ease.outCubic(clamp((age + 0.35) / 3.35));
  const split = smooth(5, 9, age);
  if (split >= 1) return;
  const k = 1 - split;
  for (const [offset, h, lean] of spikes) {
    const base = x + offset * size;
    const dx = lean * size * rise, dy = -h * size * rise;
    const tip = [base + dx, y + dy];
    const root = [base + dx * split, y + dy * split];
    const cut = 0.32 + 0.68 * split;
    const mx = base + dx * cut, my = y + dy * cut;
    const w = 3.7 * size * k * rise / Math.hypot(dx, dy);
    const left = [mx + dy * w, my - dx * w], right = [mx - dy * w, my + dx * w];
    p.poly([root, left, tip], C[3], k);
    p.poly([root, right, tip], C[2], k);
    p.poly([root, left, [mx, my]], C[2], k);
    p.line(...root, ...right, C[1], k);
    p.line(...left, ...tip, age < 4 ? C[5] : C[4], k);
    p.line(mx, my, ...tip, C[5], k);
  }
}

// 碎片沿地面向两侧迸开，在扩散途中消失。
function splinters(p, C, x, y, age, size, seed) {
  const u = (age - 2) / 9;
  if (u <= 0 || u >= 1) return;
  const fade = 1 - smooth(0.25, 1, u);
  for (let i = 0; i < 10; i++) {
    const g = rng(seed, i, 83);
    const a = TAU * (i + g.next() * 0.5) / 10;
    const dx = Math.cos(a), dy = 0.47 * Math.sin(a);
    const r = (4 + g.range(8, 14) * ease.outQuad(u)) * size;
    const px = x + r * dx, py = y + r * dy;
    const reach = g.range(2, 5) * fade * size;
    p.line(px, py, px + dx * reach, py + dy * reach, i % 2 ? C[5] : C[3], fade);
    p.blend(px, py + 1, C[2], fade);
  }
}

export function drawBlizzard(p, t, o, stage) {
  const tick = Math.round(t * FPS * 1e6) / 1e6;
  if (stage !== "idle" && tick >= FRAMES[stage]) return;
  const spawn = stage === "spawn", die = stage === "die";
  const phase = wrap(spawn ? tick - FRAMES.spawn : tick, FRAMES.idle);
  const C = fit(o.palette, 6), radius = clamp(o.radius, 36, 60);
  const growth = spawn ? ease.outCubic(clamp(tick / 8)) : 1;
  const fade = die ? 1 - smooth(0, FRAMES.die - 1, tick) : 1;
  const r = lerp(12, radius, growth) + (die ? 8 * (1 - fade) : 0);
  const angle = phase / FRAMES.idle * TAU * 2 - (1 - growth) * 0.8;
  // 按 Aseprite 的图层顺序合成。收尾只保留逐渐消散的风沿。
  if (!o.pass || o.pass === "wind") wind(p, C, r, angle, fade);
  if (die || o.pass === "wind") return;
  const scale = radius / RADIUS;
  for (const [start, bx, by, size, spikes] of BLOOMS) {
    const age = wrap(phase - start, FRAMES.idle);
    if (age >= 12 || (spawn && age > tick)) continue;
    const x = bx * scale, y = by * scale, s = size * scale;
    if (!o.pass || o.pass === "ground") fracture(p, C, x, y, age, s, o.seed + start);
    if (!o.pass || o.pass === "bloom") eruption(p, C, x, y, age, s, spikes);
    if (!o.pass || o.pass === "chips") splinters(p, C, x, y, age, s, o.seed + start);
  }
}
