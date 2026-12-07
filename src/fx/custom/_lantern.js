import { TAU, clamp, ease, fit, lerp, star } from "../../core/index.js";

// 唤灵提灯（魔法图书馆召唤精英 · 32x36 · 38色世界母盘）
export const lanternBase = {
  tags: ["custom", "enemy", "lantern", "summoner", "16ppu", "world-master"],
  size: [32, 36],
  origin: [16, 33],
  bg: "dark",
  options: {
    // 严格来自 world-master.gpl：
    // 0 暗紫描边, 1 深铜影, 2 铜中调, 3 暖铜亮, 4 金高光,
    // 5 深紫腔, 6 暗紫火, 7 玫紫火, 8 深蓝灵, 9 青灵火, 10 亮青核, 11 纯白,
    // 12 羊皮纸亮, 13 羊皮纸暗
    palette: [
      "#181425", "#733e39", "#b86f50", "#e4a672", "#feae34",
      "#262b44", "#68386c", "#b55088", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff",
      "#ead4aa", "#c28569",
    ],
    seed: 7,
  },
};

// 绘制唤灵提灯的统一姿态渲染函数
export function drawLantern(p, o, pose) {
  const c = fit(o.palette, 14);
  const {
    bob = 0,          // 浮空垂直偏移（像素，负值向上）
    tilt = 0,         // 顶部相对底部的水平倾斜（像素）
    flamePower = 1,   // 灵火强度 0..2
    castSpin = 0,     // 施法环绕符文角度
    castGlow = 0,     // 施法聚能光效 0..1
    flash = false,    // 受击/释放亮闪
    blink = false,    // 眨眼
    squash = 1,       // 纵向缩放
    fallY = 0,        // 死亡坠地偏移
    collapsed = 0,    // 0=完好, 0..1=破碎解体进度
    t = 0,
  } = pose;

  const outline = c[0];
  const brassDark = flash ? c[4] : c[1];
  const brassMid = flash ? c[11] : c[2];
  const brassHi = flash ? c[11] : c[3];
  const brassGold = c[4];
  const cavity = c[5];
  const flameDeep = c[6];
  const flameMag = c[7];
  const flameBlue = c[8];
  const flameCyan = c[9];
  const white = c[11];
  const paperHi = c[12];
  const paperLo = c[13];

  // 地面软阴影（随高度微缩）
  const shadowR = clamp(7 - (-bob) * 0.4, 4, 8);
  if (collapsed < 0.85) {
    p.ellipse(0, 0, shadowR, 2.2, c[5]);
  }

  const cy = -15 + bob + fallY;
  const cx = 0;

  // 若处于死亡解体阶段
  if (collapsed > 0.01) {
    const u = clamp(collapsed);
    // 铜帽与底座坠地侧倒
    const drop = lerp(0, 11, ease.inQuad(clamp(u * 1.4)));
    const split = lerp(0, 5, ease.outCubic(u));
    // 铜底座
    p.rect(-6 - split * 0.4, cy + 7 + drop * 0.8, 12, 3, outline);
    p.rect(-5 - split * 0.4, cy + 8 + drop * 0.8, 10, 1, brassMid);
    // 铜帽侧倾落地
    p.poly([
      [cx - 6 + split, cy - 6 + drop],
      [cx + split, cy - 11 + drop],
      [cx + 6 + split, cy - 6 + drop],
    ], outline);
    p.poly([
      [cx - 4 + split, cy - 6 + drop],
      [cx + split, cy - 9 + drop],
      [cx + 4 + split, cy - 6 + drop],
    ], brassMid);
    // 散逸的青紫灵火星点
    if (u < 0.92) {
      for (let i = 0; i < 8; i++) {
        const a = (TAU * i) / 8 + u * 1.8;
        const d = lerp(2, 13, ease.outCubic(u));
        const px = Math.cos(a) * d;
        const py = cy + Math.sin(a) * d * 0.7 - u * 7;
        p.px(px, py, i % 2 === 0 ? flameCyan : flameMag);
      }
    }
    return;
  }

  // 1. 底部三缕羊皮符纸流苏（随时间柔摆）
  const tasselBaseY = cy + Math.round(8 * squash);
  for (let i = -1; i <= 1; i++) {
    const sway = Math.round(Math.sin(t * 7 + i * 1.4) * 1.3) - Math.round(tilt * 0.6);
    const tx = cx + i * 3;
    const len = i === 0 ? 6 : 5;
    for (let k = 0; k < len; k++) {
      const dx = k >= 2 ? sway : 0;
      const py = tasselBaseY + k;
      p.px(tx + dx - 1, py, outline);
      p.px(tx + dx + 1, py, outline);
      const col = (k === 2 && i === 0) ? flameMag : (k < len - 1 ? paperHi : paperLo);
      p.px(tx + dx, py, col);
    }
    p.px(tx + sway, tasselBaseY + len, outline);
  }

  // 2. 顶部黄铜提环（随倾斜微晃）
  const topY = cy - Math.round(12 * squash);
  const ringX = cx + Math.round(tilt * 1.1);
  p.ellipse(ringX, topY - 2, 3, 2.5, outline);
  p.px(ringX - 2, topY - 2, brassMid);
  p.px(ringX + 2, topY - 2, brassMid);
  p.px(ringX - 1, topY - 4, brassHi);
  p.px(ringX, topY - 4, brassGold);
  p.px(ringX + 1, topY - 4, brassHi);
  p.px(ringX, topY - 2, cavity); // 环内镂空感

  // 3. 尖顶黄铜灯帽
  const capY = cy - Math.round(7 * squash);
  const capX = cx + Math.round(tilt * 0.7);
  p.poly([
    [capX - 8, capY + 1],
    [capX - 5, capY - 3],
    [capX, capY - 5],
    [capX + 5, capY - 3],
    [capX + 8, capY + 1],
  ], outline);
  p.poly([
    [capX - 6, capY],
    [capX - 4, capY - 2],
    [capX, capY - 4],
    [capX + 4, capY - 2],
    [capX + 6, capY],
  ], brassDark);
  p.line(capX - 4, capY - 1, capX, capY - 3, brassHi);
  p.line(capX - 5, capY, capX + 5, capY, brassMid);
  p.px(capX - 1, capY - 3, brassGold);

  // 4. 玻璃灯腔主框（6px半宽 x 12px高）
  const bodyTop = capY + 1;
  const bodyH = Math.max(9, Math.round(13 * squash));
  const bodyBot = bodyTop + bodyH;
  const bodyX = cx + Math.round(tilt * 0.35);

  // 外黑描边 + 深紫玻璃腔底
  p.rect(bodyX - 7, bodyTop, 14, bodyH, outline);
  p.rect(bodyX - 6, bodyTop + 1, 12, bodyH - 2, cavity);

  // 腔内灵火（先深紫、再玫紫/深蓝、再青亮心）
  const fH = Math.round((4.5 + Math.sin(t * 11) * 0.8) * flamePower);
  const fW = Math.round((3.8 + Math.cos(t * 9) * 0.5) * Math.min(1.35, flamePower));
  const flameY = bodyBot - 4;
  p.ellipse(bodyX, flameY - 1, fW + 1, fH, flameDeep);
  p.ellipse(bodyX, flameY - 1, fW, Math.max(2, fH - 1), castGlow > 0.3 ? flameMag : flameBlue);
  p.ellipse(bodyX, flameY, Math.max(2, fW - 1), Math.max(2, fH - 2), flameCyan);
  if (flamePower > 1.1 || flash) {
    p.ellipse(bodyX, flameY, Math.max(1, fW - 2), Math.max(1, fH - 3), white);
  }
  // 向上摇曳的灵火舌尖
  const tipX = bodyX + Math.round(Math.sin(t * 13) * 1.2);
  p.px(tipX, flameY - fH, flameCyan);
  p.px(tipX, flameY - fH + 1, white);

  // 灵火中一对青白眼睛（赋予角色灵性）
  const eyeY = flameY - 1;
  if (!blink) {
    p.px(bodyX - 2, eyeY, outline);
    p.px(bodyX + 2, eyeY, outline);
    p.px(bodyX - 2, eyeY - 1, white);
    p.px(bodyX + 2, eyeY - 1, white);
  } else {
    p.line(bodyX - 3, eyeY, bodyX - 1, eyeY, outline);
    p.line(bodyX + 1, eyeY, bodyX + 3, eyeY, outline);
  }

  // 四角黄铜纵棱框架（立体的灯笼轮廓）
  p.line(bodyX - 6, bodyTop + 1, bodyX - 6, bodyBot - 2, brassMid);
  p.line(bodyX + 5, bodyTop + 1, bodyX + 5, bodyBot - 2, brassDark);
  p.px(bodyX - 6, bodyTop + 2, brassHi);
  p.px(bodyX - 6, bodyTop + 5, brassHi);

  // 5. 底部黄铜托座
  p.rect(bodyX - 7, bodyBot - 1, 14, 3, outline);
  p.line(bodyX - 6, bodyBot, bodyX + 5, bodyBot, brassMid);
  p.line(bodyX - 5, bodyBot, bodyX, bodyBot, brassHi);
  p.px(bodyX - 4, bodyBot, brassGold);

  // 6. 施法聚能环绕符文（Cast / Release）
  if (castGlow > 0.05) {
    for (let i = 0; i < 4; i++) {
      const a = castSpin + (TAU * i) / 4;
      const rx = bodyX + Math.cos(a) * lerp(10, 12, castGlow);
      const ry = cy + Math.sin(a) * 6;
      p.px(rx, ry, i % 2 === 0 ? flameCyan : flameMag);
      if (castGlow > 0.5) p.px(rx, ry - 1, white);
    }
    if (flash) {
      p.poly(star(bodyX, flameY, 2, 7, 4, 0), flameCyan);
      p.poly(star(bodyX, flameY, 1, 4, 4, 0), white);
    }
  }
}
