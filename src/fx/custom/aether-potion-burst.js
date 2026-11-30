import { clamp, ease, fit, hex, lerp, rng, star } from "../../core/index.js";

// 地面用 3/4 正交投影，96 px 长轴对应自爆半径 3 格（16 PPU）。
const groundY = 0.7;
const blastRadius = 48;
const inkRamp = ["#181425", "#262b44", "#3e2731", "#68386c", "#b55088", "#f6757a", "#ead4aa"];
const glass = ["#262b44", "#5a6988", "#8b9bb4", "#c0cbdc"].map(hex);
const cork = ["#733e39", "#b86f50", "#e4a672"].map(hex);
const amber = hex("#feae34");
const gold = hex("#fee761");
const white = hex("#ffffff");

export const meta = {
  name: "不稳定魔药瓶墨爆",
  desc: "白金瓶口炸开，紫墨和碎玻璃起落，一圈破碎冲击波扫过地面，留下短暂墨渍。",
  tags: ["custom", "explosion", "ink", "liquid", "enemy", "one-shot"],
  size: [112, 120],
  origin: [56, 66],
  duration: 32 / 30,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: inkRamp, seed: 23 },
};

const stainShape = [
  [-24, 1], [-21, -3], [-16, -4], [-13, -9], [-8, -7], [-3, -11], [3, -8],
  [9, -10], [13, -6], [20, -7], [22, -4], [19, -1], [25, 2], [23, 5],
  [15, 5], [10, 9], [3, 8], [-1, 11], [-8, 8], [-14, 9], [-15, 5], [-22, 5],
];
const splashShape = [
  [-25, 3], [-29, -3], [-24, -9], [-27, -18], [-19, -15], [-14, -20],
  [-15, -26], [-8, -23], [-4, -30], [0, -31], [5, -22], [11, -17],
  [15, -23], [22, -22], [20, -13], [29, -15], [32, -10], [28, -5],
  [31, 0], [24, 6], [15, 6], [11, 10], [4, 7], [-4, 11], [-13, 7], [-21, 8],
];
const splashFold = [
  [-24, -9], [-20, -12], [-14, -13], [-10, -20], [-6, -17], [-1, -23],
  [3, -18], [9, -12], [14, -12], [21, -17], [20, -10], [16, -5],
  [8, -8], [2, -4], [-8, -2], [-13, -6], [-20, -5],
];

const inkPaths = [
  // 落点 x、地面 y、抛高、宽度、起飞时刻、滞空时间。
  [-33, -12, 22, 5.5, 0.008, 0.37],
  [28, -18, 19, 6.0, 0.018, 0.38],
  [-16, -24, 29, 5.8, 0.004, 0.46],
  [15, 16, 21, 7.4, 0.014, 0.43],
  [-26, 18, 16, 6.1, 0.026, 0.40],
  [1, 24, 24, 4.8, 0.029, 0.49],
  [9, -12, 33, 4.4, 0.039, 0.47],
  [38, 9, 14, 3.2, 0.043, 0.45],
];

const ringSections = [
  [0.02, 0.62], [0.71, 1.14], [1.24, 1.87], [1.99, 2.60], [2.73, 3.10],
  [3.21, 3.79], [3.94, 4.37], [4.48, 5.12], [5.25, 5.58], [5.75, 6.22],
];

function stamp(p, points, x, y, sx, sy, color) {
  p.poly(points.map(([px, py]) => [x + px * sx, y + py * sy]), color);
}

function drawStain(p, t, colors) {
  if (t < 0.025 || t >= 0.99) return;
  const spread = ease.outCubic(clamp((t - 0.025) / 0.26));
  const dry = ease.inQuad(clamp((t - 0.57) / 0.42));
  const size = (0.32 + spread * 0.68) * (1 - dry);
  stamp(p, stainShape, 0, 0, size, size, colors[0]);
  stamp(p, stainShape, 0, -0.8 * size, 0.88 * size, 0.76 * size, colors[t < 0.59 ? 3 : 1]);
  if (t < 0.70) {
    stamp(p, [[-15, -2], [-10, -5], [-3, -4], [4, -6], [10, -5], [6, -3], [-3, -2], [-7, 0]],
      -1, 0, size, size, colors[t < 0.48 ? 4 : 3]);
    p.polyline([[-13 * size, 3 * size], [-7 * size, 4 * size], [-2 * size, 3 * size]], colors[3]);
    if (t < 0.53) p.line(9 * size, 2 * size, 13 * size, 1 * size, colors[3]);
  }
}

function ellipseArc(p, r, start, end, color, offsetY = 0) {
  const segments = Math.ceil((end - start) * r / 2);
  const points = Array.from({ length: segments + 1 }, (_, index) => {
    const angle = lerp(start, end, index / segments);
    return [Math.cos(angle) * r, Math.sin(angle) * r * groundY + offsetY];
  });
  p.polyline(points, color);
}

function drawRing(p, t, colors, near) {
  if (t >= 0.235) return;
  const r = lerp(18, blastRadius, ease.outCubic(clamp(t / 0.125)));
  const breakUp = clamp((t - 0.10) / 0.135) * 0.20;
  for (const [start, end] of ringSections) {
    if ((start < Math.PI) !== near || end - start < breakUp * 2 + 0.035) continue;
    const brightSide = start > 1.2 && start < 3.15;
    const edge = t < 0.068 && near && brightSide ? gold : colors[t < 0.13 && near ? 5 : t < 0.14 ? 4 : 3];
    ellipseArc(p, r - 1.7, start + breakUp, end - breakUp, colors[near ? 3 : 1]);
    ellipseArc(p, r, start + breakUp, end - breakUp, edge);
    if (t < 0.095 && near) {
      ellipseArc(p, r - 2.8, lerp(start, end, 0.21), lerp(start, end, 0.8), colors[4], 0.5);
    }
  }
}

function drawCore(p, t, colors) {
  if (t >= 0.225) return;
  const swell = 0.37 + ease.outCubic(clamp(t / 0.09)) * 0.63;
  const cool = ease.inQuad(clamp((t - 0.09) / 0.135));
  const x = swell * (1 - 0.55 * cool);
  const y = swell * (1 - 0.81 * cool);
  const lift = -8 + cool * 4;
  stamp(p, splashShape, 0, lift, x, y, colors[0]);
  stamp(p, splashShape, -0.5, lift - 0.8, x * 0.93, y * 0.89, colors[3]);
  stamp(p, splashFold, -1, lift - 1.5, x, y, colors[t < 0.08 ? 5 : t < 0.153 ? 4 : 3]);
  stamp(p, [[-24, 1], [-18, 1], [-13, -2], [-8, 0], [0, 1], [6, -1],
    [15, 1], [25, -3], [21, 4], [15, 5], [9, 8], [4, 6], [-2, 8], [-12, 5], [-19, 6]],
    0, lift, x, y, colors[1]);
  if (t < 0.155) {
    stamp(p, [[-20, -11], [-14, -14], [-11, -19], [-9, -17], [-13, -10], [-20, -8]],
      -1, lift - 2.5, x, y, colors[t < 0.075 ? 6 : 5]);
    stamp(p, [[-4, -14], [2, -17], [7, -13], [10, -11], [5, -10], [2, -12], [-3, -10]],
      0, lift, x, y, colors[t < 0.075 ? 6 : 4]);
    p.polyline([[-17 * x, lift - 1 * y], [-13 * x, lift - 3 * y], [-7 * x, lift - 3 * y],
      [-3 * x, lift - 1 * y]], colors[4]);
    p.polyline([[12 * x, lift - 3 * y], [17 * x, lift - 4 * y],
      [22 * x, lift - 8 * y]], colors[4]);
  }
}

function flight(x, y, lift, age, height = 13) {
  const drift = ease.outQuad(age);
  return [x * drift, y * groundY * drift - height * (1 - age) - 4 * lift * age * (1 - age)];
}

function drawInk(p, t, colors, near) {
  for (const [x, y, lift, size, delay, life] of inkPaths) {
    if ((y >= 0) !== near) continue;
    const age = (t - delay) / life;
    if (age < 0) continue;
    if (age > 1) {
      const landed = t - delay - life;
      const wash = 1 - clamp(landed / 0.29);
      const ground = y * groundY;
      if (wash > 0.12) {
        p.ellipse(x, ground, size * 0.88 * wash, size * 0.27 * wash, colors[0]);
        if (wash > 0.58) p.line(x - size * 0.42, ground - 1, x, ground - 1, colors[3]);
      }
      if (landed < 0.068 && size > 4) {
        const spray = 1 + size * clamp(landed / 0.06) * 0.54;
        p.line(x - 1, ground, x - spray, ground - 2, colors[4]);
        p.line(x + 1, ground, x + spray, ground - 1, colors[3]);
      }
      continue;
    }
    const [px, py] = flight(x, y, lift, age);
    if (age > 0.61) {
      const shade = clamp((age - 0.61) / 0.39) * size;
      p.ellipse(px, y * groundY, shade * 0.74, shade * 0.24, colors[0]);
    }
    const [tailX, tailY] = flight(x, y, lift, clamp(age - 0.18 * (1 - age)));
    const angle = Math.atan2(py - tailY, px - tailX);
    const w = size * (0.42 + 0.58 * ease.outQuad(clamp(age / 0.27))) * (1 - 0.66 * age);
    const nx = -Math.sin(angle) * w;
    const ny = Math.cos(angle) * w;
    const body = age < 0.48 ? colors[4] : colors[3];
    if (age < 0.65) {
      p.poly([[tailX, tailY], [px + nx * 0.56, py + ny * 0.56], [px - nx, py - ny]], colors[3]);
    }
    p.ellipse(px, py, w, w * 0.79, colors[0]);
    p.ellipse(px - 0.5, py - 0.7, w * 0.85, w * 0.65, body);
    if (w >= 2.4 && age < 0.72) {
      p.line(px - w * 0.45, py - w * 0.38, px + w * 0.05, py - w * 0.50, colors[age < 0.38 ? 5 : 4]);
    }
  }
}

function drawGlass(p, t, seed) {
  for (let i = 0; i < 10; i++) {
    const random = rng(seed, i, 11);
    const angle = i * Math.PI * 0.2 + random.range(-0.21, 0.21);
    const reach = random.range(24, 41);
    const delay = random.range(0, 0.046);
    const flightTime = random.range(0.24, 0.49);
    const height = random.range(14, 31);
    const isCork = i === 7;
    const age = (t - delay) / flightTime;
    if (age < 0 || age > 1.43) continue;
    const [x, y] = flight(Math.cos(angle) * reach, Math.sin(angle) * reach, height, clamp(age), isCork ? 25 : 13);
    const size = random.range(2.4, 4.6) * (1 - 0.74 * clamp((age - 1) / 0.43));
    const turn = angle + random.range(6, 11) * Math.min(1, age) * (i % 2 ? 1 : -1);
    const dx = Math.cos(turn) * size, dy = Math.sin(turn) * size;
    const rim = [x - dx * 0.45 - dy * 0.57, y - dy * 0.45 + dx * 0.57];
    const tip = [x + dx, y + dy];
    if (isCork) {
      p.poly([tip, [x + dx * 0.4 - dy * 0.6, y + dy * 0.4 + dx * 0.6], rim,
        [x - dx * 0.7 + dy * 0.57, y - dy * 0.7 - dx * 0.57]], cork[0]);
      p.line(rim[0], rim[1] - 1, tip[0], tip[1] - 1, cork[1]);
      p.px(x - 1, y - 1, cork[2]);
      continue;
    }
    p.poly([tip, rim, [x - dx * 0.73 + dy * 0.38, y - dy * 0.73 - dx * 0.38]], i % 3 === 0 && age < 0.75 ? glass[1] : glass[0]);
    p.line(rim[0], rim[1], tip[0], tip[1], glass[age < 0.55 ? 2 : 1]);
    if (age < 0.45) p.px(tip[0], tip[1], glass[3]);
  }
}

function drawFlash(p, t, colors) {
  if (t >= 0.064) return;
  const fall = 1 - t / 0.064;
  p.poly(star(-1, -18, 3 + 5 * fall, 6 + 15 * fall, 6, -0.72), amber);
  p.poly(star(-1, -18, 3 + 4 * fall, 4 + 13 * fall, 6, -0.72), gold);
  p.poly(star(-1, -18, 2 + 3 * fall, 4 + 9 * fall, 6, -0.72), white);
  p.line(-10 * fall, -16, 12 * fall, -16, colors[6]);
  const sweep = 1 - fall;
  p.line(-15 - 7 * sweep, -25 + 2 * sweep, -12 - 8 * sweep, -22, colors[t < 0.035 ? 6 : 5]);
  p.line(15 + 10 * sweep, -14, 20 + 9 * sweep, -16 - 2 * sweep, colors[t < 0.035 ? 6 : 4]);
  p.px(7 + 5 * sweep, -33 - 5 * sweep, gold);
}

export function draw(p, t, options) {
  if (t >= 1.0) return;
  const colors = fit(options.palette, 7);
  drawRing(p, t, colors, false);
  drawStain(p, t, colors);
  drawInk(p, t, colors, false);
  drawCore(p, t, colors);
  drawInk(p, t, colors, true);
  drawGlass(p, t, options.seed);
  drawRing(p, t, colors, true);
  drawFlash(p, t, colors);
}

