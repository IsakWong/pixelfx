import { fit, TAU } from "../../core/index.js";
import { Layer } from "../pickups/_lib.js";

// 晶体色阶与铜座色均取自 JASA 的 docs/art/palettes/world-master.gpl。
const crystalRamp = ["#262b44", "#68386c", "#124e89", "#b55088", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"];
const metal = {
  "#": "#181425", b: "#733e39", t: "#b86f50", g: "#e4a672", G: "#ead4aa",
  s: "#262b44", n: "#3a4466", d: "#124e89", u: "#0099db",
};
const frameCount = 24;
const fps = 10;

export const meta = {
  name: "魔法水晶 · Idle",
  desc: "一枚蓝晶悬在铜座上，缓慢起伏、微转，折光穿过晶心后在顶棱收成一颗星。",
  tags: ["custom", "magic", "crystal", "idle", "hover", "topdown"],
  size: [32, 40], origin: [16, 30], pixelsPerUnit: 16,
  duration: frameCount / fps, fps, loop: true, bg: "dark",
  options: { palette: crystalRamp },
};

const socket = [
  "....##....##....",
  "...#Gt####tg#...",
  "..#tgbggttbgt#..",
  ".#ttssnnnnssbt#.",
  "#gtssnnddnnsstb#",
  "#tbnnndudnnnnbt#",
  ".#gbnnndnnnnbg#.",
  ".#bgtbbssbbtgb#.",
  "..#bgggttgggb#..",
  "...##btggtb##...",
  ".....######.....",
];

// 四条平行的晶棱落在同一正交投影下。坐标依次为横向、地面纵深和高度。
const farTip = [0, -12, 0.5];
const nearTip = [-1, 9.5, -0.5];
const shoulders = [[-7, -4.5, 0], [-3.5, -5.2, 3.8], [3.5, -4.8, 3.4], [7, -4.2, 0]];
const hips = [[-7, 3.8, 0], [-3.5, 4.6, 3.8], [3.5, 4.9, 3.4], [7, 4.1, 0]];
const crownTones = [6, 5, 4];
const prismTones = [5, 4, 2];
const pointTones = [4, 2, 1];
const stone = new Layer(28, 30);
const elevation = 58 * Math.PI / 180;
const depthScale = Math.sin(elevation), heightScale = Math.cos(elevation);
const glintRadii = [0, 1, 2, 1, 0];
// 每个点记录光屑的位置、色阶与拖尾长度，末帧先收暗再回到空白。
const mote = [
  [-7, -5, 2, 0], [-8, -6, 4, 0], [-9, -7, 4, 0], [-10, -9, 6, 1],
  [-10, -10, 6, 1], [-11, -12, 4, 0], [-11, -13, 2, 0],
];

function pose(t) {
  const tick = Math.floor(t * fps + 1e-7) % frameCount;
  const phase = tick / frameCount;
  const turn = 0.34 + 0.13 * Math.sin(phase * TAU - 0.45);
  const lift = Math.round(1.5 - 1.5 * Math.cos(phase * TAU));
  return { tick, turn, y: -14 - lift };
}

function projection(turn) {
  const cosine = Math.cos(turn), sine = Math.sin(turn);
  return ([x, depth, height]) => [
    x * cosine - depth * sine,
    (x * sine + depth * cosine) * depthScale - height * heightScale,
  ];
}

export function drawBack(p) {
  p.sprite(socket, metal, -8, -4);
}

export function drawCrystal(p, t, o) {
  const { tick, turn, y } = pose(t);
  const colors = fit(o.palette, crystalRamp.length);
  const project = projection(turn);
  const far = project(farTip), near = project(nearTip);
  const top = shoulders.map(project), foot = hips.map(project);
  const girdle = [farTip, shoulders[3], hips[3], nearTip, hips[0], shoulders[0]];
  const lower = girdle.map(([x, depth, h]) => project([x, depth, h - 2.8]));
  const q = stone.begin(-14, -15);

  // 前缘在大切面下面露出一条薄薄的紫边。
  q.poly(lower, colors[1]);
  q.poly([foot[3], near, lower[3], lower[2]], colors[3]);
  for (let i = 0; i < 3; i++) {
    q.poly([far, top[i], top[i + 1]], colors[crownTones[i]]);
  }
  for (let i = 0; i < 3; i++) {
    q.poly([top[i], top[i + 1], foot[i + 1], foot[i]], colors[prismTones[i]]);
    q.poly([foot[i], foot[i + 1], near], colors[pointTones[i]]);
  }
  const table = [top[1], top[2], foot[2], foot[1]];
  // 晶面内部的深色包体和两条断开的折射带跟随晶体一起转动。
  const inTable = ([x, depth]) => project([x, depth, 3.6]);
  q.poly([[-3.4, 1.5], [0.4, -2.1], [3.4, -3.4], [3.4, -1.4], [-2, 3.8], [-3.4, 4.1]].map(inTable), colors[2]);
  q.poly([[-3.4, 0.6], [0.5, -3.4], [2.6, -4.1], [-0.5, -0.5], [-3.4, 1.7]].map(inTable), colors[5]);
  q.poly([[4, 0, 3], [6.7, -2.5, 0.4], [6.8, 0, 0.2], [4.7, 2, 2.3]].map(project), colors[4]);
  q.poly([foot[2], foot[3], project([3.1, 6.7, 0])], colors[2]);
  q.polyline([project([-2, 3.5, 3.7]), foot[1], foot[2]], colors[5]);
  q.polyline([top[1], project([-1.3, -5, 3.7]), project([1, -5, 3.5])], colors[6]);
  q.line(...project([-3.5, -4, 3.8]), ...project([-3.5, -1.8, 3.8]), colors[7]);
  q.line(...project([4.2, 6.1, 0.2]), ...project([1.6, 7.8, 0.2]), colors[3]);

  // 反光仅扫过台面，棱线和背光面保持可读。
  if (tick >= 6 && tick <= 14) {
    const centre = 9 - (tick - 6) * 2;
    q.poly(table, (x, z) => {
      const distance = Math.abs(z + 0.55 * x - centre);
      if (distance < 0.48) return colors[6];
      if (distance < 1.45) return colors[5];
      return 0;
    });
  }
  stone.outline(colors[0]).draw(p, 0, y);
}

export function drawGlints(p, t, o) {
  const { tick, turn, y } = pose(t);
  const colors = fit(o.palette, crystalRamp.length);
  const radius = glintRadii[tick - 13];
  if (radius !== undefined) {
    const [sx, sy] = projection(turn)(shoulders[0]);
    const x = Math.round(sx) - 1, cy = Math.round(sy) + y - 1;
    p.line(x, cy - radius, x, cy + radius, colors[5]);
    p.line(x - radius, cy, x + radius, cy, colors[6]);
    p.px(x, cy, radius ? colors[7] : colors[5]);
  }
  const spark = mote[tick - 17];
  if (spark) {
    const [x, cy, tone, tail] = spark;
    p.px(x, cy, colors[tone]);
    if (tail) p.px(x, cy + tail, colors[4]);
  }
}

export function draw(p, t, o) {
  drawCrystal(p, t, o);
  drawGlints(p, t, o);
}
