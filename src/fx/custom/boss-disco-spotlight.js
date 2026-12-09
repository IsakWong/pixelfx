// Boss 迪斯科聚光灯安全区：16 PPU 下 128×128 对应半径 4 格贴地安全圆盘。
// 严格使用 JASA 世界母盘（ENDESGA 32）高饱和霓虹色，四拍轮转闪烁舞池棋盘格、旋转彩光束与星芒。
import { cycle, hex, TAU, WHITE } from "../../core/index.js";

export const meta = {
  name: "Boss 迪斯科聚光灯",
  desc: "贴地迪斯科安全区：四拍轮转霓虹棋盘舞池格、旋转虚线边界环、舞台光束与闪烁星芒。",
  tags: ["boss", "disco", "spotlight", "zone", "loop", "custom"],
  size: [128, 128],
  origin: [64, 64],
  duration: 1.6,
  loop: true,
  fps: 20,
  bg: "dark",
  options: {
    seed: 42,
  },
};

// 世界母盘 ENDESGA 32 霓虹四拍色组：[暗底, 主色, 高光]
const BEATS = [
  [hex("#68386c"), hex("#ff0044"), hex("#f6757a")], // 品红霓虹
  [hex("#124e89"), hex("#0099db"), hex("#2ce8f5")], // 电光青蓝
  [hex("#b55088"), hex("#feae34"), hex("#fee761")], // 舞台金黄
  [hex("#262b44"), hex("#b55088"), hex("#2ce8f5")], // 紫青霓虹
];

const DEEP_RIM = hex("#181425");
const SILVER = hex("#c0cbdc");
const GREEN_ACCENT = hex("#63c74d");

const OUTER_RADIUS = 61;
const INNER_RADIUS = 56;
const TILE_SIZE = 10;

function drawDiscoFloor(p, phase, beatIdx, beatFrac) {
  const cur = BEATS[beatIdx];
  const alt = BEATS[(beatIdx + 1) % BEATS.length];
  const accent = BEATS[(beatIdx + 2) % BEATS.length];
  const pulse = Math.pow(Math.max(0, 1 - beatFrac * 1.4), 2);
  const sweepPos = ((phase * 2) % 1) * 150 - 75;
  const rot = phase * TAU;

  p.each(-OUTER_RADIUS, -OUTER_RADIUS, OUTER_RADIUS, OUTER_RADIUS, (x, y, sx, sy) => {
    const dist = Math.sqrt(x * x + y * y);
    if (dist > OUTER_RADIUS) return;

    // 1. 清晰安全边界环（让玩家在暗场一眼辨识安全区边缘）
    if (dist >= INNER_RADIUS) {
      const depth = OUTER_RADIUS - dist;
      const angle = Math.atan2(y, x) + rot * 1.5;
      const seg = Math.floor((((angle / TAU) % 1) + 1) % 1 * 16);
      const isLitSeg = (seg + beatIdx) % 2 === 0;
      if (depth < 1.2) {
        p.blendPx(sx, sy, DEEP_RIM, 0.92);
      } else if (depth < 3.2) {
        const rimColor = isLitSeg ? (pulse > 0.55 ? WHITE : cur[2]) : alt[1];
        p.blendPx(sx, sy, rimColor, isLitSeg ? 0.96 : 0.78);
      } else {
        p.blendPx(sx, sy, isLitSeg ? cur[1] : alt[0], isLitSeg ? 0.85 : 0.55);
      }
      return;
    }

    // 2. 内部像素舞池棋盘格（10×10 px）
    const tx = Math.floor((x + 64) / TILE_SIZE);
    const ty = Math.floor((y + 64) / TILE_SIZE);
    const lx = ((x + 64) % TILE_SIZE + TILE_SIZE) % TILE_SIZE;
    const ly = ((y + 64) % TILE_SIZE + TILE_SIZE) % TILE_SIZE;

    // 格子间暗缝保留像素舞池网格感
    if (lx === 0 || ly === 0) {
      p.blendPx(sx, sy, DEEP_RIM, 0.34);
      return;
    }

    const checker = (tx + ty) & 1;
    const hash = (tx * 17 + ty * 31 + beatIdx * 13) & 7;
    let tileColor = checker === 0 ? cur[1] : alt[1];
    let tileAlpha = checker === 0 ? (0.34 + 0.18 * pulse) : 0.20;

    if (hash === 0) {
      tileColor = cur[2];
      tileAlpha = 0.52 + 0.22 * pulse;
    } else if (hash === 3) {
      tileColor = accent[2];
      tileAlpha = 0.40 + 0.16 * pulse;
    } else if (hash === 6) {
      tileColor = GREEN_ACCENT;
      tileAlpha = 0.28 + 0.12 * pulse;
    }

    // 格子内边框像素高光（立体舞池发光灯砖感）
    const isInnerHighlight = (lx === 1 || ly === 1) && lx < TILE_SIZE - 1 && ly < TILE_SIZE - 1;
    if (isInnerHighlight && hash <= 3) {
      p.blendPx(sx, sy, hash === 0 ? WHITE : tileColor, Math.min(0.82, tileAlpha + 0.24));
    } else {
      p.blendPx(sx, sy, tileColor, tileAlpha);
    }

    // 柔和对角舞台扫光带
    const diag = x * 0.72 + y * 0.69 - sweepPos;
    if (Math.abs(diag) < 9) {
      const bandK = Math.pow(1 - Math.abs(diag) / 9, 2);
      p.blendPx(sx, sy, bandK > 0.6 ? WHITE : cur[2], bandK * 0.34);
    }

    // 4 道旋转舞台聚光扇影
    const angle = Math.atan2(y, x) - rot;
    const beam = Math.max(0, Math.cos(4 * angle));
    if (beam > 0.68) {
      const bk = (beam - 0.68) / 0.32;
      const radialFade = 1 - (dist / INNER_RADIUS) * 0.45;
      p.blendPx(sx, sy, cur[2], bk * radialFade * 0.28);
    }
  });
}

function drawSparkCross(p, x, y, size, color, alpha) {
  p.dot(x, y, WHITE, alpha);
  for (let d = 1; d <= size; d++) {
    const a = alpha * (1 - d / (size + 1.1));
    p.dot(x + d, y, color, a);
    p.dot(x - d, y, color, a);
    p.dot(x, y + d, color, a);
    p.dot(x, y - d, color, a);
  }
}

export function draw(p, t, o) {
  const phase = (t / meta.duration) % 1;
  const beatPos = phase * BEATS.length;
  const beatIdx = Math.floor(beatPos) % BEATS.length;
  const beatFrac = beatPos - Math.floor(beatPos);
  const cur = BEATS[beatIdx];
  const alt = BEATS[(beatIdx + 1) % BEATS.length];

  // 中心舞池彩光底晕
  p.glow(0, 0, 58, cur[1], 0.22);

  // 舞池棋盘格 + 旋转边界环 + 舞台光扇
  drawDiscoFloor(p, phase, beatIdx, beatFrac);

  // 边界四向节拍菱形星标
  const markerAngle = phase * TAU;
  for (let i = 0; i < 4; i++) {
    const a = markerAngle + (i * TAU) / 4;
    const mx = Math.cos(a) * (OUTER_RADIUS - 2);
    const my = Math.sin(a) * (OUTER_RADIUS - 2);
    drawSparkCross(p, mx, my, i % 2 === 0 ? 4 : 3, i % 2 === 0 ? cur[2] : alt[2], 0.96);
  }

  // 光区内跳动闪烁的迪斯科星芒粒子
  cycle(t, meta.duration, 28, o.seed, (r) => r.range(0.55, 0.95), (age, life, r, i) => {
    const angle = r.range(0, TAU) + age * r.range(-0.6, 0.6);
    const dist = Math.sqrt(r.range(0.04, 0.88)) * (INNER_RADIUS - 4);
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist - age * r.range(3, 7);
    const u = age / life;
    const fade = Math.min(1, u / 0.2, (1 - u) / 0.3);
    if (fade <= 0.05) return;

    const palettePick = BEATS[(i + beatIdx) % BEATS.length];
    const big = i % 3 === 0 && u > 0.2 && u < 0.78;
    if (big) {
      drawSparkCross(p, x, y, 3, palettePick[2], fade * 0.96);
    } else {
      p.dot(x, y, i % 3 === 1 ? SILVER : palettePick[2], fade * 0.9);
    }
  });
}
