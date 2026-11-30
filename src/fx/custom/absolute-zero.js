// 绝对零度：死亡点冷白闪光，霜环向四周崩开，碎晶飞散后收掉。
import { Rng, TAU, band, clamp, ease, fit, flare } from "../../core/index.js";

const radius = 48; // 3 个世界单位，16 PPU。
const duration = 0.7;

export const meta = {
  name: "绝对零度",
  desc: "冷白冰爆，外扩霜环与径向碎晶。",
  tags: ["ice", "frost", "explosion", "aoe", "one-shot", "custom"],
  size: [112, 112],
  origin: [56, 56],
  duration,
  loop: false,
  fps: 24,
  bg: "dark",
  options: {
    palette: ["#262b44", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 31,
  },
};

export function create(o) {
  const colors = fit(o.palette, 6);
  const rng = new Rng(o.seed);
  const fragments = [];
  for (let i = 0; i < 34; i++) {
    const large = i % 3 === 0;
    fragments.push({
      angle: (i / 34) * TAU + rng.range(-0.22, 0.22),
      reach: rng.range(19, radius - 7),
      size: large ? rng.range(4.5, 8.5) : rng.range(0.6, 2),
      lift: rng.range(2, 10),
      spin: rng.range(-1.6, 1.6),
      delay: rng.range(0, large ? 0.04 : 0.09),
      life: rng.range(0.34, 0.61),
      glint: rng.range(0.14, 0.36),
    });
  }

  const frostSplinters = Array.from({ length: 12 }, (_, index) => ({
    angle: (index / 12) * TAU + rng.range(-0.15, 0.15),
    distance: rng.range(2, 6),
    length: rng.range(2, 6),
  }));

  let time = 0;
  return {
    update(dt) {
      time += dt;
    },
    draw(p) {
      if (time >= duration) return;

      const progress = clamp(time / 0.19);
      const edge = 6 + (radius - 6) * ease.outCubic(progress);
      const waveAlpha = 1 - clamp((time - 0.14) / 0.24);
      if (waveAlpha > 0) {
        // 外缘清晰，内缘逐步碎裂，避免末尾停留成范围预警圈。
        band(p, 0, 0, edge, 1, 1.5 + 3.5 * (1 - progress), waveAlpha, colors,
          (angle) => Math.cos(angle * 9 + 0.4) < 0.12 + 0.86 * waveAlpha,
          time < 0.08);
        if (progress < 1) {
          const innerEdge = edge * 0.73;
          band(p, 0, 0, innerEdge, 1, 2, 0.55 * (1 - progress), colors,
            (angle) => Math.cos(angle * 7 - 0.5) < 0.3);
        }

        const splinterAlpha = waveAlpha * clamp((edge - 12) / 17);
        for (const splinter of frostSplinters) {
          const cos = Math.cos(splinter.angle);
          const sin = Math.sin(splinter.angle);
          const x = cos * (edge - splinter.distance);
          const y = sin * (edge - splinter.distance);
          p.line(x, y, x - cos * splinter.length + sin * 2, y - sin * splinter.length - cos * 2,
            colors[2], splinterAlpha);
          p.dot(x, y, colors[4], splinterAlpha);
        }
      }

      if (time < 0.13) {
        const flash = 1 - time / 0.13;
        p.circle(0, -3, 8 * flash, colors[3], flash);
        p.circle(0, -3, 4 * flash, colors[5], flash);
        flare(p, 0, -3, 19 * flash, flash, colors);
      }

      for (const fragment of fragments) {
        const age = time - fragment.delay;
        if (age < 0 || age >= fragment.life) continue;

        const phase = age / fragment.life;
        const distance = 3 + fragment.reach * ease.outCubic(clamp(age / 0.45));
        const x = Math.cos(fragment.angle) * distance;
        const y = Math.sin(fragment.angle) * distance - Math.sin(phase * Math.PI) * fragment.lift;
        const alpha = 1 - clamp((phase - 0.46) / 0.54);
        const glint = Math.abs(phase - fragment.glint) < 0.07;
        const size = fragment.size * (1 - phase * 0.4);

        if (size < 2) {
          p.dot(x, y, glint ? colors[5] : colors[3], alpha);
          continue;
        }

        // 两个明暗面随碎片翻转，白色只留给瞬时的冰棱高光。
        const rotation = fragment.angle + fragment.spin * phase;
        const dx = Math.cos(rotation) * size;
        const dy = Math.sin(rotation) * size;
        const tip = [x + dx, y + dy];
        const back = [x - dx * 0.5, y - dy * 0.5];
        const near = [x + dy * 0.4 - dx * 0.4, y - dx * 0.4 - dy * 0.4];
        const far = [x - dy * 0.4, y + dx * 0.4];
        p.poly([tip, near, back], glint ? colors[5] : colors[4], alpha);
        p.poly([tip, far, back], colors[2], alpha);
        p.line(...tip, ...back, glint ? colors[5] : colors[3], alpha);
      }
    },
  };
}
