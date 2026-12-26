// 正式画面：代码绘制的绘本风俯视院子。接口与灰盒 render.js 相同。
import { W, H, HOUSE, DOOR, HOME, SCREEN, CHAIR, STONE, BASKET, GROVE, TREE, STREAM, MUD, GARDEN, BAMBOO, HOTSPRING, STARGAZE, PLAZA, LUNA_HOME, LUNA_POND, KENNEL, TURTLE, PLAY, POND, ORCHARD, WORKSHOPS, SPOTS, UNDERGROUND, MOTO, ECO2, TOILET, BINS, COLLECT, ECO, ENTRANCE, MOAT, MOAT_POND, BRIDGES, BOUNDARY, moatPoint } from './world.js';

const INK = '#5c4a3c';
export const COLORS = {
  ink: INK, vivi: '#e9b48c',
  size: { luna: 34, momo: 22, niki: 18, coco: 16, tony: 16, morning: 13, brownie: 12, vivi: 14 },
};
const COCOA = '#5b4a42', QIZAI = '#a87a4f';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const ell = (ctx, x, y, rx, ry, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// ———— 静态背景（缓存） ————
let bg = null, bgScale = 0;
function buildBg(scale) {
  const c = document.createElement('canvas');
  c.width = W * scale; c.height = H * scale;
  const g = c.getContext('2d'); g.scale(scale, scale);
  paintForest(g); paintRoads(g); paintPlaza(g);
  paintWater(g); paintNorth(g); paintHomes(g); paintFarm(g); paintWorks(g); paintHouseBase(g);
  paintLabels(g);
  return c;
}
const polyPath = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };

function paintForest(g) {
  // 基地外：成片的山林树冠
  g.fillStyle = '#7d9f62'; g.fillRect(0, 0, W, H);
  const r = rng(11);
  for (let i = 0; i < 260; i++) {
    const x = r() * W, y = r() * H, rr = 22 + r() * 26;
    g.fillStyle = ['#6f9658', '#86ac69', '#79a05f', '#93b874'][i % 4];
    ell(g, x, y, rr, rr * 0.86); g.fill();
  }
  g.strokeStyle = 'rgba(92,74,60,0.35)'; g.lineWidth = 1.4;
  const r3 = rng(5);
  for (let i = 0; i < 120; i++) { const x = r3() * W, y = r3() * H, rr = 22 + r3() * 20; g.beginPath(); g.ellipse(x, y, rr, rr * 0.86, 0, Math.PI * 0.9, Math.PI * 2.05); g.stroke(); }
  // 基地内的草地
  g.save(); polyPath(g, BOUNDARY); g.clip();
  const grd = g.createLinearGradient(0, 0, W * 0.4, H);
  grd.addColorStop(0, '#c9dcaa'); grd.addColorStop(1, '#aec68e');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  const r2 = rng(7);
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,250,220,0.10)' : 'rgba(90,120,70,0.07)';
    ell(g, r2() * W, r2() * H, 90 + r2() * 140, 40 + r2() * 70, r2() * 3); g.fill();
  }
  // 草丛（V 形线）
  g.strokeStyle = 'rgba(79,122,98,0.4)'; g.lineWidth = 1.5; g.lineCap = 'round';
  const r4 = rng(19);
  for (let i = 0; i < 70; i++) {
    const x = r4() * W, y = r4() * H;
    if (Math.hypot(x - PLAZA.x, y - PLAZA.y) < 160 || (y < 240 && x > 470 && x < 810)) continue;
    g.beginPath(); g.moveTo(x - 5, y - 8); g.lineTo(x, y); g.lineTo(x + 5, y - 9); g.moveTo(x, y); g.lineTo(x + 1, y - 11); g.stroke();
  }
  for (const [x, y] of [[150, 450], [330, 520], [520, 520], [800, 400], [1180, 330], [1100, 470], [760, 560], [180, 230]]) flower(g, x, y, '#f3d27a');
  g.restore();
  // 边界：一圈矮竹篱
  g.strokeStyle = '#b79a6e'; g.lineWidth = 4; polyPath(g, BOUNDARY); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
}
function flower(g, x, y, col) {
  g.fillStyle = col;
  for (let a = 0; a < 5; a++) { const t = a * Math.PI * 2 / 5; ell(g, x + Math.cos(t) * 4, y + Math.sin(t) * 4, 3.4, 2.2, t); g.fill(); }
  g.fillStyle = '#c8913f'; ell(g, x, y, 2, 2); g.fill();
}
const ROADS = [
  [[640, 232], [640, 300]],
  [[548, 360], [470, 318], [394, 290], [300, 322], [256, 330]],
  [[566, 334], [500, 292], [466, 268], [420, 200], [360, 130], [300, 96]],
  [[540, 432], [489, 434], [404, 470], [262, 506]],
  [[404, 470], [400, 548]],
  [[716, 330], [790, 300], [846, 290], [900, 210], [990, 112]],
  [[744, 392], [880, 360], [1010, 334], [1124, 240]],
  [[738, 440], [860, 470], [940, 488]],
  [[640, 504], [640, 610], [760, 716], [866, 792]],
  [[640, 610], [470, 600], [280, 584], [140, 576]],
  [[140, 576], [134, 542]],
  [[720, 515], [810, 566], [880, 610], [880, 720], [1110, 720]],
  [[640, 610], [560, 682]],
];
function paintRoads(g) {
  for (const [w, col] of [[34, '#d9c49c'], [24, '#ecdcba']]) {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const rd of ROADS) { g.beginPath(); rd.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  }
}
function paintPlaza(g) {
  const { x, y, r } = PLAZA;
  g.fillStyle = '#e4d8bf'; ell(g, x, y, r, r); g.fill();
  g.strokeStyle = 'rgba(92,74,60,0.22)'; g.lineWidth = 1.2;
  for (const rr of [r * 0.42, r * 0.72]) { ell(g, x, y, rr, rr); g.stroke(); }
  for (let a = 0; a < 12; a++) { const t = a * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(t) * r * 0.42, y + Math.sin(t) * r * 0.42); g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 1.8; ell(g, x, y, r, r); g.stroke();
}
function waterStroke(g, draw, w) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#d9c49c'; g.lineWidth = w + 8; draw(); g.stroke();
  g.strokeStyle = INK; g.lineWidth = w + 3; draw(); g.stroke();
  g.strokeStyle = '#8fbfd8'; g.lineWidth = w; draw(); g.stroke();
}
function waterBlob(g, x, y, rx, ry) {
  g.fillStyle = '#d9c49c'; ell(g, x, y, rx + 5, ry + 5); g.fill();
  g.fillStyle = '#8fbfd8'; ell(g, x, y, rx, ry); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; ell(g, x - rx * 0.3, y - ry * 0.35, rx * 0.35, ry * 0.18, -0.2); g.fill();
}
function paintWater(g) {
  const rad = (d) => d * Math.PI / 180;
  waterStroke(g, () => { g.beginPath(); STREAM.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.arc(PLAZA.x, PLAZA.y, MOAT.r, rad(MOAT.from), rad(MOAT.to), true); }, 22);
  waterBlob(g, MOAT_POND.x, MOAT_POND.y, MOAT_POND.r, MOAT_POND.r * 0.8);
  waterBlob(g, POND.x, POND.y, POND.rx, POND.ry);
  waterBlob(g, LUNA_POND.x, LUNA_POND.y, LUNA_POND.r, LUNA_POND.r * 0.75);
  // 桥
  for (const b of BRIDGES) {
    let ang;
    const d = Math.hypot(b.x - PLAZA.x, b.y - PLAZA.y);
    if (Math.abs(d - MOAT.r) < 20) ang = Math.atan2(b.y - PLAZA.y, b.x - PLAZA.x);
    else { let best = 0, bd = Infinity; for (let i = 1; i < STREAM.length; i++) { const mx = (STREAM[i][0] + STREAM[i - 1][0]) / 2, my = (STREAM[i][1] + STREAM[i - 1][1]) / 2, dd = Math.hypot(mx - b.x, my - b.y); if (dd < bd) { bd = dd; best = i; } }
      ang = Math.atan2(STREAM[best][1] - STREAM[best - 1][1], STREAM[best][0] - STREAM[best - 1][0]) + Math.PI / 2; }
    g.save(); g.translate(b.x, b.y); g.rotate(ang);
    g.fillStyle = 'rgba(92,74,60,0.2)'; roundRect(g, -20, -11, 44, 26, 5); g.fill();
    g.fillStyle = '#c9a26c'; roundRect(g, -22, -13, 44, 26, 5); g.fill();
    g.strokeStyle = 'rgba(92,74,60,0.45)'; g.lineWidth = 1.2; for (let i = -14; i <= 14; i += 7) { g.beginPath(); g.moveTo(i, -12); g.lineTo(i, 12); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 1.6; roundRect(g, -22, -13, 44, 26, 5); g.stroke();
    g.restore();
  }
}
function paintNorth(g) {
  // 温泉小庭
  g.fillStyle = '#c3bfb2'; ell(g, HOTSPRING.x, HOTSPRING.y, HOTSPRING.r + 10, HOTSPRING.r + 6); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
  waterBlob(g, HOTSPRING.x, HOTSPRING.y, HOTSPRING.r, HOTSPRING.r * 0.8);
  // 观星台：圆形木平台 + 望远镜
  const s = STARGAZE;
  g.fillStyle = '#d8b98a'; ell(g, s.x, s.y, s.r, s.r * 0.8); g.fill();
  g.strokeStyle = 'rgba(92,74,60,0.3)'; g.lineWidth = 1.2; for (let i = -s.r + 12; i < s.r; i += 12) { g.beginPath(); g.moveTo(s.x + i, s.y - Math.sqrt(Math.max(0, s.r * s.r - i * i)) * 0.8 + 3); g.lineTo(s.x + i, s.y + Math.sqrt(Math.max(0, s.r * s.r - i * i)) * 0.8 - 3); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 1.8; ell(g, s.x, s.y, s.r, s.r * 0.8); g.stroke();
  g.save(); g.translate(s.x + 6, s.y - 4); g.rotate(-0.6);
  g.fillStyle = '#9fb7c4'; roundRect(g, -4, -16, 9, 26, 3); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); g.restore();
  g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(s.x + 6, s.y); g.lineTo(s.x - 2, s.y + 14); g.moveTo(s.x + 6, s.y); g.lineTo(s.x + 14, s.y + 14); g.stroke();
  // 青石练功坪
  const st = STONE;
  g.fillStyle = 'rgba(92,74,60,0.15)'; ell(g, st.x + 6, st.y + 10, 66, 26); g.fill();
  g.fillStyle = '#c8c5ba';
  g.beginPath(); g.moveTo(st.x - 62, st.y - 4); g.quadraticCurveTo(st.x - 44, st.y - 30, st.x + 12, st.y - 28);
  g.quadraticCurveTo(st.x + 64, st.y - 24, st.x + 62, st.y + 4); g.quadraticCurveTo(st.x + 44, st.y + 26, st.x - 12, st.y + 24);
  g.quadraticCurveTo(st.x - 64, st.y + 18, st.x - 62, st.y - 4); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke();
  g.strokeStyle = 'rgba(92,74,60,0.28)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(st.x - 20, st.y - 22); g.lineTo(st.x - 8, st.y - 2); g.lineTo(st.x + 20, st.y + 8); g.moveTo(st.x + 26, st.y - 20); g.lineTo(st.x + 34, st.y - 6); g.stroke();
}
function fenceOval(g, x, y, rx, ry) {
  g.strokeStyle = '#b48d5e'; g.lineWidth = 3; ell(g, x, y, rx, ry); g.stroke();
  g.fillStyle = '#9b7652';
  for (let a = 0; a < 18; a++) { const t = a * Math.PI * 2 / 18; roundRect(g, x + Math.cos(t) * rx - 2.5, y + Math.sin(t) * ry - 5, 5, 9, 1.5); g.fill(); }
}
function roofHut(g, x, y, w, h, col) {
  g.fillStyle = 'rgba(92,74,60,0.18)'; roundRect(g, x + 5, y + 7, w, h, 6); g.fill();
  g.fillStyle = col; roundRect(g, x, y, w, h, 6); g.fill();
  g.strokeStyle = 'rgba(255,240,215,0.22)'; g.lineWidth = 2; for (let yy = y + 7; yy < y + h - 3; yy += 8) { g.beginPath(); g.moveTo(x + 4, yy); g.lineTo(x + w - 4, yy); g.stroke(); }
  g.fillStyle = 'rgba(70,52,40,0.35)'; g.fillRect(x, y + h / 2 - 2, w, 4);
  g.strokeStyle = INK; g.lineWidth = 1.8; roundRect(g, x, y, w, h, 6); g.stroke();
}
function paintHomes(g) {
  // Luna 象居：围栏草场 + 遮阳棚
  g.fillStyle = 'rgba(160,130,90,0.18)'; ell(g, LUNA_HOME.x, LUNA_HOME.y + 10, 112, 82); g.fill();
  fenceOval(g, LUNA_HOME.x, LUNA_HOME.y + 10, 112, 82);
  roofHut(g, LUNA_HOME.x - 92, LUNA_HOME.y - 50, 60, 40, '#a8825e');
  // Momo 熊猫居：竹亭
  roofHut(g, CHAIR.x + 34, CHAIR.y - 52, 64, 40, '#8f9a5a');
  // Niki 羊驼庭院：一片软草地
  g.fillStyle = 'rgba(214,232,170,0.7)'; ell(g, 1068, 292, 110, 74, -0.5); g.fill();
  g.strokeStyle = 'rgba(92,74,60,0.3)'; g.lineWidth = 1.4; ell(g, 1068, 292, 110, 74, -0.5); g.stroke();
  // Tony 野猪坡地
  g.fillStyle = 'rgba(190,160,110,0.35)'; ell(g, MUD.x, MUD.y, MUD.rx + 34, MUD.ry + 24, -0.1); g.fill();
  g.fillStyle = '#9c7a58'; ell(g, MUD.x, MUD.y, MUD.rx, MUD.ry, -0.1); g.fill();
  g.fillStyle = '#8b6b4c'; ell(g, MUD.x + 10, MUD.y + 6, MUD.rx * 0.7, MUD.ry * 0.6, -0.1); g.fill();
  g.fillStyle = 'rgba(200,225,240,0.45)'; ell(g, MUD.x - 30, MUD.y - 14, 26, 9, -0.2); g.fill();
  g.strokeStyle = INK; g.lineWidth = 1.5; ell(g, MUD.x, MUD.y, MUD.rx, MUD.ry, -0.1); g.stroke();
  // Coco 前檐区：小木屋
  const k = KENNEL;
  g.fillStyle = 'rgba(92,74,60,0.18)'; roundRect(g, k.x + 5, k.y + 6, k.w, k.h, 6); g.fill();
  g.fillStyle = '#e3cfa6'; roundRect(g, k.x, k.y + 14, k.w, k.h - 14, 4); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
  g.fillStyle = '#9b7652'; g.beginPath(); g.moveTo(k.x - 6, k.y + 18); g.lineTo(k.x + k.w / 2, k.y - 6); g.lineTo(k.x + k.w + 6, k.y + 18); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#8a6a4c'; roundRect(g, k.x + k.w / 2 - 9, k.y + k.h - 18, 18, 18, 8); g.fill();
  // Morning 龟庭：矮木栏围起的一块沙地，一角浅水池，中间一块晒背的平石，靠里一个半截木头搭的小窝
  { const t = TURTLE;
    g.fillStyle = 'rgba(92,74,60,0.14)'; roundRect(g, t.x + 4, t.y + 6, t.w, t.h, 16); g.fill();
    g.fillStyle = '#e6d3a8'; roundRect(g, t.x, t.y, t.w, t.h, 16); g.fill();
    g.strokeStyle = '#9b7652'; g.lineWidth = 5; roundRect(g, t.x, t.y, t.w, t.h, 16); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = '#b8cf8e'; ell(g, t.x + 26, t.y + 24, 20, 12, -0.3); g.fill();
    waterBlob(g, t.x + 30, t.y + t.h - 26, 24, 15);
    g.fillStyle = '#8fbf6e'; ell(g, t.x + 22, t.y + t.h - 28, 5, 3.4, 0.4); g.fill(); g.strokeStyle = 'rgba(92,74,60,0.5)'; g.lineWidth = 0.8; g.stroke();
    g.fillStyle = 'rgba(92,74,60,0.18)'; ell(g, t.x + 68, t.y + 54, 22, 9); g.fill();
    g.fillStyle = '#c8c5ba'; g.beginPath(); g.moveTo(t.x + 48, t.y + 46); g.quadraticCurveTo(t.x + 54, t.y + 34, t.x + 70, t.y + 35);
    g.quadraticCurveTo(t.x + 88, t.y + 36, t.x + 88, t.y + 46); g.quadraticCurveTo(t.x + 80, t.y + 56, t.x + 66, t.y + 55); g.quadraticCurveTo(t.x + 50, t.y + 54, t.x + 48, t.y + 46); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(t.x + 56, t.y + 42); g.quadraticCurveTo(t.x + 64, t.y + 38, t.x + 74, t.y + 40); g.stroke();
    const hx = t.x + t.w - 30, hy = t.y + 20;
    g.fillStyle = '#9b7652'; roundRect(g, hx - 18, hy - 10, 36, 22, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = '#5f4a3a'; ell(g, hx, hy + 6, 9, 6); g.fill();
    g.strokeStyle = 'rgba(255,240,215,0.35)'; g.lineWidth = 1.1; for (const dx of [-11, 11]) { g.beginPath(); g.moveTo(hx + dx, hy - 7); g.lineTo(hx + dx, hy + 9); g.stroke(); }
    g.strokeStyle = '#7fae5d'; g.lineWidth = 1.6; g.lineCap = 'round';
    for (const [x, y] of [[t.x + 100, t.y + 70], [t.x + 106, t.y + 76], [t.x + 54, t.y + 80]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y - 7); g.moveTo(x + 2, y); g.lineTo(x + 4, y - 6); g.stroke(); }
    g.lineCap = 'butt'; }
  // 公共丰容活动区：攀爬架和平衡木
  g.fillStyle = 'rgba(214,190,140,0.5)'; roundRect(g, PLAY.x - 70, PLAY.y - 34, 140, 66, 22); g.fill();
  g.strokeStyle = '#9b7652'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(PLAY.x - 54, PLAY.y + 16); g.lineTo(PLAY.x - 34, PLAY.y - 22); g.lineTo(PLAY.x - 14, PLAY.y + 16); g.moveTo(PLAY.x - 46, PLAY.y); g.lineTo(PLAY.x - 22, PLAY.y); g.stroke();
  g.beginPath(); g.moveTo(PLAY.x + 4, PLAY.y + 6); g.lineTo(PLAY.x + 58, PLAY.y - 10); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.moveTo(PLAY.x + 10, PLAY.y + 4); g.lineTo(PLAY.x + 10, PLAY.y + 16); g.moveTo(PLAY.x + 52, PLAY.y - 8); g.lineTo(PLAY.x + 52, PLAY.y + 4); g.stroke();
}
function paintFarm(g) {
  for (const b of GARDEN) {
    if (b.kind === 'veg' || b.kind === 'herb') {
      g.fillStyle = '#a88763'; roundRect(g, b.x, b.y, b.w, b.h, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
      for (let y = b.y + 14; y < b.y + b.h - 6; y += 20) {
        g.strokeStyle = 'rgba(92,74,60,0.35)'; g.beginPath(); g.moveTo(b.x + 8, y + 6); g.lineTo(b.x + b.w - 8, y + 6); g.stroke();
        for (let x = b.x + 16; x < b.x + b.w - 8; x += 20) leafSprout(g, x, y, b.kind === 'herb' ? '#9db878' : '#7fae5d');
      }
    } else if (b.kind === 'trellis') {
      g.fillStyle = '#b7cf8f'; roundRect(g, b.x, b.y, b.w, b.h, 6); g.fill();
      g.strokeStyle = '#a07a52'; g.lineWidth = 3; for (let x = b.x + 10; x < b.x + b.w; x += 24) { g.beginPath(); g.moveTo(x, b.y + 4); g.lineTo(x, b.y + b.h - 4); g.stroke(); }
      for (let y = b.y + 12; y < b.y + b.h; y += 24) { g.beginPath(); g.moveTo(b.x + 4, y); g.lineTo(b.x + b.w - 4, y); g.stroke(); }
      for (const [dx, dy] of [[22, 30], [70, 20], [46, 58], [94, 62]]) { g.fillStyle = '#e8c062'; ell(g, b.x + dx, b.y + dy, 6, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); }
      g.strokeStyle = INK; g.lineWidth = 1.5; roundRect(g, b.x, b.y, b.w, b.h, 6); g.stroke();
    } else if (b.kind === 'glass') {
      for (let i = 0; i < 3; i++) { const x = b.x + i * (b.w / 3); g.fillStyle = '#d6e6ea'; roundRect(g, x + 2, b.y, b.w / 3 - 4, b.h, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
        g.strokeStyle = 'rgba(92,74,60,0.3)'; g.lineWidth = 1; for (let y = b.y + 9; y < b.y + b.h; y += 9) { g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x + b.w / 3 - 6, y); g.stroke(); } }
    } else if (b.kind === 'compost') {
      for (let i = 0; i < 3; i++) { const x = b.x + i * (b.w / 3); g.fillStyle = '#b58c5e'; roundRect(g, x + 2, b.y, b.w / 3 - 4, b.h, 4); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
        g.fillStyle = '#7d5e44'; roundRect(g, x + 6, b.y + 6, b.w / 3 - 12, b.h - 12, 3); g.fill(); }
    }
  }
  // 果木林
  for (const [x, y] of ORCHARD) {
    g.fillStyle = 'rgba(92,74,60,0.18)'; ell(g, x + 6, y + 12, 22, 8); g.fill();
    g.fillStyle = '#8a6a4c'; g.fillRect(x - 3, y, 6, 12);
    g.fillStyle = '#7fa463'; ell(g, x, y - 8, 22, 18); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = 'rgba(200,225,160,0.45)'; ell(g, x - 6, y - 13, 10, 7); g.fill();
    for (const [dx, dy] of [[-8, -4], [7, -12], [10, 0]]) { g.fillStyle = '#e8b45c'; ell(g, x + dx, y - 8 + dy, 3.6, 3.6); g.fill(); }
  }
}
function leafSprout(g, x, y, col = '#7fae5d') {
  g.fillStyle = col;
  ell(g, x - 4, y, 5, 2.6, -0.6); g.fill(); ell(g, x + 4, y, 5, 2.6, 0.6); g.fill();
}
function paintWorks(g) {
  const cols = ['#8e8578', '#a1906f', '#9b8a6a', '#8a8072'];
  WORKSHOPS.forEach((b, i) => roofHut(g, b.x, b.y, b.w, b.h, cols[i % cols.length]));
  // 生态处理区：围起来的分级湿地
  const e = ECO;
  g.fillStyle = '#c9b48e'; roundRect(g, e.x, e.y, e.w, e.h, 8); g.fill();
  g.strokeStyle = '#9b7652'; g.lineWidth = 4; roundRect(g, e.x, e.y, e.w, e.h, 8); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
  const cw = (e.w - 24) / 2, chh = (e.h - 34) / 2;
  for (let i = 0; i < 4; i++) {
    const x = e.x + 8 + (i % 2) * (cw + 8), y = e.y + 26 + Math.floor(i / 2) * (chh + 6);
    g.fillStyle = i < 2 ? '#9cc4c8' : '#a9cc8a'; roundRect(g, x, y, cw, chh, 5); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = i < 2 ? 'rgba(255,255,255,0.6)' : '#6f9658'; g.lineWidth = 1.4;
    for (let k = 0; k < 3; k++) { const yy = y + 6 + k * (chh - 10) / 2; g.beginPath(); g.moveTo(x + 6, yy); g.quadraticCurveTo(x + cw / 2, yy + 4, x + cw - 6, yy); g.stroke(); }
  }
  // 生态处理区北边的小围院：左边干式厕所，右边三格分级处理（从新到熟，颜色由深变浅，最后一格长出小苗）
  { const e2 = ECO2;
    g.fillStyle = '#d3c19c'; roundRect(g, e2.x, e2.y, e2.w, e2.h, 8); g.fill();
    g.strokeStyle = '#9b7652'; g.lineWidth = 4; roundRect(g, e2.x, e2.y, e2.w, e2.h, 8); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
    const t = TOILET;
    g.fillStyle = 'rgba(92,74,60,0.18)'; roundRect(g, t.x + 3, t.y + 5, t.w, t.h, 4); g.fill();
    g.fillStyle = '#c8a476'; roundRect(g, t.x, t.y + 12, t.w, t.h - 12, 3); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = '#8f6f50'; g.beginPath(); g.moveTo(t.x - 4, t.y + 16); g.lineTo(t.x + t.w / 2, t.y - 2); g.lineTo(t.x + t.w + 4, t.y + 16); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,240,215,0.35)'; g.lineWidth = 1.2; for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo(t.x + t.w / 2 - k * 6, t.y + 2 + k * 4); g.lineTo(t.x + t.w / 2 + k * 6, t.y + 2 + k * 4); g.stroke(); }
    const dx = t.x + 9, dy = t.y + 20, dw = 18, dh = t.h - 21;
    g.fillStyle = '#a8825e'; roundRect(g, dx, dy, dw, dh, 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.1; g.stroke();
    g.fillStyle = '#f3e3b4'; g.beginPath(); g.arc(dx + dw / 2, dy + 6, 3.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#a8825e'; g.beginPath(); g.arc(dx + dw / 2 + 1.8, dy + 5, 3, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9c9488'; g.fillRect(t.x + t.w - 7, t.y + 2, 4, 12); g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(t.x + t.w - 7, t.y + 2, 4, 12);
    const b = BINS, bw = (b.w - 6) / 3, soil = ['#6f513b', '#8a6a4c', '#a88763'];
    for (let i = 0; i < 3; i++) {
      const x = b.x + i * (bw + 3);
      g.fillStyle = '#b58c5e'; roundRect(g, x, b.y, bw, b.h, 3); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
      g.fillStyle = soil[i]; roundRect(g, x + 3, b.y + 4, bw - 6, b.h - 8, 2); g.fill();
      g.strokeStyle = 'rgba(255,240,215,0.3)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { const yy = b.y + k * b.h / 4; g.beginPath(); g.moveTo(x + 4, yy); g.lineTo(x + bw - 4, yy); g.stroke(); }
    }
    leafSprout(g, b.x + 2 * (bw + 3) + bw / 2, b.y + 14, '#7fae5d'); leafSprout(g, b.x + 2 * (bw + 3) + bw / 2, b.y + 36, '#7fae5d');
    g.fillStyle = INK; g.font = 'bold 9px "PingFang SC","Microsoft YaHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    ['一', '二', '三'].forEach((c, i) => { const x = b.x + i * (bw + 3) + bw / 2; g.fillStyle = 'rgba(255,250,240,0.85)'; roundRect(g, x - 6, b.y + b.h - 13, 12, 11, 3); g.fill(); g.fillStyle = INK; g.fillText(c, x, b.y + b.h - 7); });
    // 渗尿导流汇集区：厕所底下一条加盖的石沟，拐到加盖的圆形汇集池，池子再用一根管子通到南边的湿地
    const c = COLLECT, sx = TOILET.x + TOILET.w / 2, cy0 = c.y + c.h / 2 + 4, px = c.x + c.w - 26;
    g.fillStyle = '#cfc6b4'; roundRect(g, c.x, c.y, c.w, c.h, 6); g.fill(); g.strokeStyle = 'rgba(92,74,60,0.45)'; g.lineWidth = 1; g.stroke();
    g.strokeStyle = '#a79d8b'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(sx, TOILET.y + TOILET.h - 2); g.lineTo(sx, cy0); g.lineTo(px - 14, cy0); g.stroke();
    g.strokeStyle = '#d9d1c1'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = 'rgba(92,74,60,0.45)'; g.lineWidth = 1; for (let x = sx + 10; x < px - 16; x += 9) { g.beginPath(); g.moveTo(x, cy0 - 3); g.lineTo(x, cy0 + 3); g.stroke(); }
    for (let y = TOILET.y + TOILET.h + 6; y < cy0 - 4; y += 9) { g.beginPath(); g.moveTo(sx - 3, y); g.lineTo(sx + 3, y); g.stroke(); }
    g.strokeStyle = '#9c9488'; g.lineWidth = 4; g.beginPath(); g.moveTo(px, cy0 + 12); g.lineTo(px, ECO.y + 4); g.stroke();
    g.fillStyle = '#b9b3a6'; g.beginPath(); g.arc(px, cy0, 15, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = '#a8825e'; g.beginPath(); g.arc(px, cy0, 11, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.1; g.stroke();
    g.strokeStyle = 'rgba(255,240,215,0.45)'; g.lineWidth = 1.2; for (const dx of [-5, 0, 5]) { g.beginPath(); g.moveTo(px + dx, cy0 - 9); g.lineTo(px + dx, cy0 + 9); g.stroke(); }
    g.fillStyle = '#7d6a58'; roundRect(g, px - 4, cy0 - 2, 8, 4, 2); g.fill();
    g.lineCap = 'butt'; g.lineJoin = 'miter'; }
  // 地下设备层入口：覆土绿顶的小门房，前面一段往下走的台阶，侧面一排通风百叶
  { const u = UNDERGROUND;
    g.fillStyle = 'rgba(92,74,60,0.18)'; roundRect(g, u.x + 4, u.y + 6, u.w, u.h, 6); g.fill();
    g.fillStyle = '#b9b3a6'; roundRect(g, u.x, u.y, u.w, u.h, 6); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = '#93b874'; roundRect(g, u.x + 4, u.y + 3, u.w - 8, u.h * 0.5, 5); g.fill();
    g.strokeStyle = '#6f9658'; g.lineWidth = 1.4; for (let x = u.x + 12; x < u.x + u.w - 8; x += 12) { g.beginPath(); g.moveTo(x, u.y + u.h * 0.42); g.quadraticCurveTo(x + 2, u.y + u.h * 0.26, x + 4, u.y + u.h * 0.18); g.stroke(); }
    const dx = u.x + 10, dy = u.y + u.h * 0.58, dw = 26, dh = u.h * 0.42 - 3;
    g.fillStyle = '#8a8072'; roundRect(g, dx, dy, dw, dh, 3); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = 'rgba(255,250,235,0.55)'; g.lineWidth = 1.2; for (let k = 1; k < 4; k++) { const yy = dy + k * dh / 4; g.beginPath(); g.moveTo(dx + 3, yy); g.lineTo(dx + dw - 3, yy); g.stroke(); }
    g.strokeStyle = 'rgba(92,74,60,0.6)'; g.lineWidth = 1.4; for (let k = 0; k < 4; k++) { const x = u.x + u.w - 32 + k * 7; g.beginPath(); g.moveTo(x, dy + 2); g.lineTo(x, dy + dh - 2); g.stroke(); } }
  // 摩托停车棚：一面坡的木棚，棚下停着一辆浅蓝的小摩托
  { const m = MOTO;
    g.fillStyle = 'rgba(92,74,60,0.16)'; roundRect(g, m.x + 4, m.y + 6, m.w, m.h, 6); g.fill();
    g.fillStyle = '#ddd2bd'; roundRect(g, m.x, m.y, m.w, m.h, 6); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
    const bx = m.x + m.w * 0.58, by = m.y + m.h * 0.64;
    g.fillStyle = '#6b5646'; ell(g, bx - 17, by, 6, 4); g.fill(); ell(g, bx + 17, by, 6, 4); g.fill();
    g.fillStyle = '#9fc3d6'; roundRect(g, bx - 15, by - 5, 30, 10, 5); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = '#7d6a58'; roundRect(g, bx - 6, by - 4, 11, 8, 3); g.fill();
    g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(bx + 13, by - 8); g.lineTo(bx + 13, by + 8); g.stroke();
    g.fillStyle = '#a98a64'; roundRect(g, m.x - 2, m.y - 2, m.w + 4, m.h * 0.34, 4); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
    g.strokeStyle = 'rgba(255,240,215,0.35)'; g.lineWidth = 1.4; for (let x = m.x + 8; x < m.x + m.w - 4; x += 10) { g.beginPath(); g.moveTo(x, m.y); g.lineTo(x, m.y + m.h * 0.3); g.stroke(); }
    g.fillStyle = '#8a6a4c'; for (const px of [m.x + 3, m.x + m.w - 7]) { g.fillRect(px, m.y + m.h - 8, 4, 7); } }
  // 入口：两根门柱
  const n = ENTRANCE;
  for (const dx of [-34, 34]) { g.fillStyle = '#9b7652'; roundRect(g, n.x + dx - 6, n.y - 26, 12, 24, 3); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); }
}
function paintHouseBase(g) {
  const { x, y, w, h } = HOUSE;
  // 屋檐下的木平台
  g.fillStyle = '#d9b98c'; roundRect(g, HOME.x, HOME.y, HOME.w, HOME.h, 10); g.fill();
  g.strokeStyle = 'rgba(92,74,60,0.25)'; g.lineWidth = 1.2;
  for (let px = HOME.x + 24; px < HOME.x + HOME.w; px += 24) { g.beginPath(); g.moveTo(px, HOME.y + 4); g.lineTo(px, HOME.y + HOME.h - 4); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 2; roundRect(g, HOME.x, HOME.y, HOME.w, HOME.h, 10); g.stroke();
  g.fillStyle = 'rgba(92,74,60,0.18)'; roundRect(g, x + 10, y + 16, w, h, 10); g.fill();
  const wallTop = y + 90;
  g.fillStyle = '#dcc39a'; g.fillRect(x, wallTop, w, h - 90);
  g.strokeStyle = 'rgba(92,74,60,0.25)'; g.lineWidth = 1.2;
  for (let i = x + 12; i < x + w; i += 12) { g.beginPath(); g.moveTo(i, wallTop); g.lineTo(i, y + h); g.stroke(); }
  for (const wx of [x + 16, x + w - 76]) {
    g.fillStyle = '#f7e3b0'; roundRect(g, wx, wallTop + 10, 60, h - 90 - 14, 4); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(92,74,60,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(wx + 30, wallTop + 10); g.lineTo(wx + 30, y + h - 4); g.stroke();
  }
  g.fillStyle = '#9b7652'; roundRect(g, DOOR.x - 20, y + h - 44, 40, 44, 6); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#e8c062'; ell(g, DOOR.x + 11, y + h - 22, 2.6, 2.6); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, wallTop, w, h - 90);
  g.fillStyle = '#8a6a50'; roundRect(g, x - 16, y - 10, w + 32, 106, 12); g.fill();
  g.strokeStyle = 'rgba(255,240,215,0.18)'; g.lineWidth = 3;
  for (let ry = y + 4; ry < y + 92; ry += 12) { g.beginPath(); g.moveTo(x - 10, ry); g.lineTo(x + w + 10, ry); g.stroke(); }
  g.fillStyle = '#6f5440'; g.fillRect(x - 16, y + 40, w + 32, 8);
  g.strokeStyle = INK; g.lineWidth = 2.2; roundRect(g, x - 16, y - 10, w + 32, 106, 12); g.stroke();
  // 屋檐下的风铃
  g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.moveTo(DOOR.x + 90, y + 96); g.lineTo(DOOR.x + 90, y + 110); g.stroke();
  g.fillStyle = '#9fc6d6'; g.beginPath(); g.moveTo(DOOR.x + 84, y + 116); g.quadraticCurveTo(DOOR.x + 90, y + 104, DOOR.x + 96, y + 116); g.closePath(); g.fill(); g.stroke();
}
// 地名牌：照总平面图上的分区名
const LABELS = [
  ['主屋', HOUSE.x + HOUSE.w / 2, HOUSE.y + 26], ['温泉小庭', HOTSPRING.x, HOTSPRING.y + 50], ['观星台', STARGAZE.x, STARGAZE.y + 50],
  ['青石练功坪', STONE.x, STONE.y + 40], ['静竹林', 880, 128], ['中央庭院', PLAZA.x, PLAZA.y + 82],
  ['Luna 象居', LUNA_HOME.x, LUNA_HOME.y - 82], ['Momo 熊猫居', CHAIR.x + 66, CHAIR.y - 64], ['Niki 羊驼庭院', 1082, 382],
  ['Tony 野猪坡地', MUD.x, MUD.y - 58], ['Coco 前檐区', KENNEL.x + KENNEL.w / 2, KENNEL.y + KENNEL.h + 16], ['Morning 龟庭', TURTLE.x + TURTLE.w / 2, TURTLE.y - 8], ['公共丰容区', PLAY.x, PLAY.y + 46],
  ['果木林', 486, 640], ['山泉蓄水池', POND.x, POND.y + 2], ['生态处理区', ECO.x + ECO.w / 2, ECO.y + 13], ['入口', ENTRANCE.x, ENTRANCE.y - 8],
];
function plaque(g, text, x, y) {
  g.font = 'bold 12px "PingFang SC","Microsoft YaHei",sans-serif';
  const w = g.measureText(text).width + 14;
  g.fillStyle = 'rgba(255,250,240,0.86)'; roundRect(g, x - w / 2, y - 9, w, 18, 6); g.fill();
  g.strokeStyle = 'rgba(92,74,60,0.55)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 0.5);
}
function paintLabels(g) {
  for (const [t, x, y] of LABELS) plaque(g, t, x, y);
  for (const b of GARDEN) plaque(g, b.name, b.x + b.w / 2, b.y + b.h + 12);
  for (const b of WORKSHOPS) plaque(g, b.name, b.x + b.w / 2, b.y + b.h / 2);
  plaque(g, '地下设备层', UNDERGROUND.x + UNDERGROUND.w / 2, UNDERGROUND.y + 10);
  plaque(g, '摩托停车棚', MOTO.x + MOTO.w / 2, MOTO.y + 8);
  plaque(g, '干式厕所', TOILET.x + TOILET.w / 2 + 2, ECO2.y - 12);
  plaque(g, '粪便处理区', BINS.x + BINS.w / 2 + 8, ECO2.y - 32);
  plaque(g, '渗尿导流汇集区', ECO2.x + ECO2.w / 2 + 4, ECO2.y + ECO2.h + 2);
}

// ———— 动态层 ————
let ripplePts = null;
function ripples() {
  if (ripplePts) return ripplePts;
  ripplePts = [];
  for (let i = 1; i < STREAM.length; i++) for (let k = 0; k < 2; k++) { const t = (k + 0.5) / 2; ripplePts.push([STREAM[i - 1][0] + (STREAM[i][0] - STREAM[i - 1][0]) * t, STREAM[i - 1][1] + (STREAM[i][1] - STREAM[i - 1][1]) * t]); }
  for (let d = MOAT.from - 10; d > MOAT.to; d -= 16) { const p = moatPoint(d); ripplePts.push([p.x, p.y]); }
  return ripplePts;
}
// 竖屏时地图上下露出的空白：铺一片可无缝平铺的山林树冠
let surround = null;
export function drawSurround(ctx, x0, y0, x1, y1) {
  if (!surround) {
    const T = 320, c = document.createElement('canvas'); c.width = c.height = T;
    const g = c.getContext('2d');
    g.fillStyle = '#7d9f62'; g.fillRect(0, 0, T, T);
    const r = rng(23), cols = ['#6f9658', '#86ac69', '#79a05f', '#93b874'];
    for (let i = 0; i < 40; i++) {
      const x = r() * T, y = r() * T, rr = 22 + r() * 26;
      g.fillStyle = cols[i % 4];
      for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) { ell(g, x + dx, y + dy, rr, rr * 0.86); g.fill(); }
    }
    surround = ctx.createPattern(c, 'repeat');
  }
  ctx.fillStyle = surround; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
}

export function drawWorld(ctx, t, sky) {
  const scale = Math.min(2, Math.max(1, (ctx.getTransform().a || 1)));
  if (!bg || bgScale !== scale) { bg = buildBg(scale); bgScale = scale; }
  ctx.drawImage(bg, 0, 0, W, H);
  // 水波和温泉的热气
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  ripples().forEach(([x, y], i) => { const k = (t * 0.6 + i * 0.37) % 1; const dx = -6 + k * 12; ctx.globalAlpha = Math.sin(k * Math.PI); ctx.beginPath(); ctx.moveTo(x + dx - 5, y); ctx.quadraticCurveTo(x + dx, y + 3, x + dx + 5, y); ctx.stroke(); });
  ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const k = (t * 0.35 + i / 3) % 1, x = HOTSPRING.x - 14 + i * 14, y = HOTSPRING.y - 6 - k * 34; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.8;
    ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.quadraticCurveTo(x + 5, y + 5, x, y); ctx.quadraticCurveTo(x - 5, y - 5, x, y - 10); ctx.stroke(); }
  ctx.restore();
  drawBasket(ctx); drawChair(ctx); drawScreen(ctx, t);
  drawBamboo(ctx, t); drawTree(ctx, t);
  if (sky) { ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H); }
}

// ———— 设施的小动静：工坊平时就有一点动静；其他设施被点到时才动 ————
export function drawSpots(ctx, t, active, hit, left) {
  SPOTS.forEach((sp, i) => {
    const a = active === i ? Math.max(0, Math.min(1, left, (4 - left) * 3)) : 0;
    const b = sp.hits[active === i ? hit : 0];
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const fx = SPOT_FX[sp.id];
    if (fx && (a > 0 || sp.id.startsWith('ws'))) fx(ctx, b, t, a, left);
    ctx.restore();
    if (a > 0) { // 点亮：一圈暖黄描边
      ctx.save(); ctx.globalAlpha = 0.75 * a; ctx.strokeStyle = '#f2c46d'; ctx.lineWidth = 3;
      if (sp.shape === 'none') { /* 溪水只起波纹，不描边 */ }
      else if (sp.shape === 'ell') { ell(ctx, b.x + b.w / 2, b.y + b.h / 2, b.w / 2 + 5, b.h / 2 + 5); ctx.stroke(); }
      else { roundRect(ctx, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 9); ctx.stroke(); }
      ctx.restore();
    }
  });
}
function wisp(ctx, x, y, k, alpha, len = 26) {
  const yy = y - k * len; ctx.globalAlpha = Math.sin(k * Math.PI) * alpha;
  ctx.beginPath(); ctx.moveTo(x, yy + 8); ctx.quadraticCurveTo(x + 4, yy + 4, x, yy); ctx.quadraticCurveTo(x - 4, yy - 4, x, yy - 8); ctx.stroke();
}
function rings(ctx, x, y, t, rx, ry, a, n = 2) {
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6;
  for (let j = 0; j < n; j++) { const k = (t * 0.7 + j / n) % 1; ctx.globalAlpha = (1 - k) * a; ell(ctx, x, y, rx * (0.2 + k), ry * (0.2 + k)); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function star4(ctx, x, y, r) {
  ctx.beginPath();
  for (let j = 0; j < 8; j++) { const ang = j * Math.PI / 4 - Math.PI / 2, rr = j % 2 ? r * 0.38 : r; ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); }
  ctx.closePath();
}
function steam(ctx, xs, y, t, a, len = 26) {
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
  xs.forEach((x, j) => wisp(ctx, x + Math.sin(t * 2 + j) * 2, y, (t * 0.6 + j / xs.length) % 1, 0.9 * a, len));
  ctx.globalAlpha = 1;
}
const SPOT_FX = {
  ws0: (ctx, b, t, a, left) => wsPrinter(ctx, b, t, a, left),
  ws1: (ctx, b, t, a) => wsPaper(ctx, b, t, a),
  ws2: (ctx, b, t, a) => wsBamboo(ctx, b, t, a),
  ws3: (ctx, b, t, a) => wsStore(ctx, b, t, a),
  veg: (ctx, b, t, a) => watering(ctx, b, t, a),
  herb: (ctx, b, t, a) => watering(ctx, b, t, a),
  trellis: (ctx, b, t, a) => { // 一只浅黄的蝴蝶绕着瓜架飞
    const ang = t * 1.4, x = b.x + b.w / 2 + Math.cos(ang) * b.w * 0.32, y = b.y + b.h / 2 + Math.sin(ang * 1.3) * b.h * 0.3;
    const f = Math.abs(Math.sin(t * 14)) * 0.8 + 0.2;
    ctx.globalAlpha = a; ctx.fillStyle = '#f6dc8a'; ctx.strokeStyle = INK; ctx.lineWidth = 1;
    for (const s of [-1, 1]) { ell(ctx, x + s * 5 * f, y - 2, 5 * f, 6, s * 0.4); ctx.fill(); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 4); ctx.stroke();
  },
  glass: (ctx, b, t, a) => { // 温室里暖光一亮一亮，顶上冒水汽
    ctx.globalAlpha = 0.25 * a * (0.7 + 0.3 * Math.sin(t * 3)); ctx.fillStyle = '#ffe2a6';
    for (let i = 0; i < 3; i++) { roundRect(ctx, b.x + i * (b.w / 3) + 2, b.y, b.w / 3 - 4, b.h, 10); ctx.fill(); }
    ctx.globalAlpha = 1; steam(ctx, [0, 1, 2].map((i) => b.x + (i + 0.5) * (b.w / 3)), b.y + 4, t, a, 20);
  },
  compost: (ctx, b, t, a) => steam(ctx, [0, 1, 2].map((i) => b.x + (i + 0.5) * (b.w / 3)), b.y + 8, t, a, 22),
  eco: (ctx, b, t, a) => { // 上面两格水面泛起波纹，下面两格芦苇摆动
    const cw = (b.w - 12) / 2;
    for (let j = 0; j < 2; j++) rings(ctx, b.x + 6 + cw * (j + 0.5), b.y + 46, t + j * 0.4, cw * 0.4, 9, a);
    ctx.globalAlpha = a; ctx.strokeStyle = '#6f9a58'; ctx.lineWidth = 2.4;
    for (let j = 0; j < 6; j++) { const x = b.x + 14 + j * (b.w - 28) / 5, y = b.y + b.h - 10, sw = Math.sin(t * 2.4 + j) * 4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw * 0.5, y - 12, x + sw, y - 24); ctx.stroke(); }
    ctx.globalAlpha = 1;
  },
  spring: (ctx, b, t, a) => { const cx = b.x + b.w / 2, cy = b.y + b.h / 2; rings(ctx, cx, cy, t, 26, 20, a); steam(ctx, [cx - 20, cx - 6, cx + 8, cx + 22], cy - 4, t, a, 38); },
  star: (ctx, b, t, a) => { // 望远镜上方亮起几颗星
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    [[-26, -46, 7, 0], [6, -58, 9, 1.3], [30, -40, 6, 2.6]].forEach(([dx, dy, r, ph]) => {
      ctx.globalAlpha = a * (0.55 + 0.45 * Math.sin(t * 4 + ph)); ctx.fillStyle = '#ffe6a0'; ctx.strokeStyle = '#c9a25e'; ctx.lineWidth = 1.2;
      star4(ctx, cx + dx, cy + dy, r * (0.85 + 0.15 * Math.sin(t * 4 + ph))); ctx.fill(); ctx.stroke(); });
    ctx.globalAlpha = 1;
  },
  pond: (ctx, b, t, a) => { // 水波 + 一条小鱼跃出水面
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2; rings(ctx, cx - 20, cy, t, 40, 16, a); rings(ctx, cx + 30, cy + 6, t + 0.5, 28, 11, a);
    const k = (t * 0.5) % 1; if (k < 0.5) { const u = k / 0.5, x = cx - 30 + u * 60, y = cy - Math.sin(u * Math.PI) * 26;
      ctx.save(); ctx.translate(x, y); ctx.rotate((u - 0.5) * 1.6); ctx.globalAlpha = a; ctx.fillStyle = '#e8a66a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ell(ctx, 0, 0, 8, 4); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-13, -4); ctx.lineTo(-13, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  },
  play: (ctx, b, t, a) => { // 一个小皮球在平衡木上滚来滚去
    const x0 = b.x + 74, y0 = b.y + 40, x1 = b.x + 128, y1 = b.y + 24, u = 0.5 + 0.5 * Math.sin(t * 2.2);
    const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - 7;
    ctx.globalAlpha = a; ctx.fillStyle = '#9fc3d6'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ell(ctx, x, y, 6, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, 3.4, t * 6, t * 6 + 2); ctx.stroke(); ctx.globalAlpha = 1;
  },
  grove: (ctx, b, t, a) => leaves(ctx, b, t, a, '#8dbb6a'),
  tree: (ctx, b, t, a) => leaves(ctx, b, t, a, '#86ac69'),
  momo: (ctx, b, t, a) => leaves(ctx, { x: b.x - 10, y: b.y - 20, w: b.w + 20, h: b.h }, t, a, '#8dbb6a'),
  orchard: (ctx, b, t, a, left) => { // 树冠晃一晃，掉下一个果子弹两下
    const x = b.x + b.w / 2, y = b.y + 28, k = Math.max(0, Math.min(1, (4 - left) / 1.4));
    ctx.globalAlpha = a * 0.5; ctx.strokeStyle = '#5f8a4a'; ctx.lineWidth = 2;
    const sw = Math.sin(t * 10) * 3 * (1 - k); ctx.beginPath(); ctx.arc(x + sw, y - 8, 20, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    const fy = y - 6 + Math.min(1, k * 1.6) * 22 - Math.abs(Math.sin(Math.max(0, k * 1.6 - 1) * Math.PI * 2)) * 6 * (1 - k);
    ctx.globalAlpha = a; ctx.fillStyle = '#e8b45c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ell(ctx, x + 12, fy, 4.5, 4.5); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 1;
  },
};
function leaves(ctx, b, t, a, col) { // 叶子慢慢飘下来
  ctx.fillStyle = col; ctx.strokeStyle = 'rgba(92,74,60,0.5)'; ctx.lineWidth = 1;
  for (let j = 0; j < 4; j++) { const k = (t * 0.35 + j / 4) % 1, x = b.x + (j + 0.5) * b.w / 4 + Math.sin(t * 2 + j * 2) * 8, y = b.y + 6 + k * (b.h + 20);
    ctx.globalAlpha = a * Math.sin(k * Math.PI); ell(ctx, x, y, 6, 2.2, Math.sin(t * 3 + j)); ctx.fill(); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
Object.assign(SPOT_FX, {
  chime: (ctx, b, t, a) => { // 风铃两边一圈圈“叮”的声波
    const x = DOOR.x + 90, y = HOUSE.y + 112;
    ctx.strokeStyle = '#7fb0c6'; ctx.lineWidth = 1.8;
    for (let j = 0; j < 3; j++) { const k = (t * 1.2 + j / 3) % 1, r = 8 + k * 16; ctx.globalAlpha = a * (1 - k);
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x, y, r, s < 0 ? Math.PI * 0.8 : -Math.PI * 0.2, s < 0 ? Math.PI * 1.2 : Math.PI * 0.2); ctx.stroke(); } }
    ctx.globalAlpha = 1;
  },
  screen: (ctx, b, t, a) => { // 三个按钮依次亮一圈
    const { x, y } = SCREEN, pts = [[x - 8, y - 8], [x + 8, y - 8], [x, y + 7]], on = Math.floor(t * 2.5) % 3;
    ctx.strokeStyle = '#f2c46d'; ctx.lineWidth = 2.2; ctx.globalAlpha = a;
    ctx.beginPath(); ctx.arc(pts[on][0], pts[on][1], 7.5, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  },
  stone: (ctx, b, t, a) => { // 石面上晒出来的热气和一点反光
    ctx.strokeStyle = 'rgba(255,250,235,0.9)'; ctx.lineWidth = 1.6;
    for (let j = 0; j < 3; j++) { const k = (t * 0.5 + j / 3) % 1, x = STONE.x - 30 + j * 30, y = STONE.y - 10 - k * 24; ctx.globalAlpha = a * Math.sin(k * Math.PI);
      ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.quadraticCurveTo(x - 4, y - 4, x, y); ctx.quadraticCurveTo(x + 4, y + 4, x + 8, y); ctx.stroke(); }
    ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(t * 5)); ctx.fillStyle = '#fff6d8'; star4(ctx, STONE.x + 34, STONE.y - 14, 6); ctx.fill(); ctx.globalAlpha = 1;
  },
  luna: (ctx, b, t, a) => { // 小水塘起波纹，溅起一道水花
    rings(ctx, LUNA_POND.x, LUNA_POND.y, t, 22, 16, a);
    const k = (t * 0.8) % 1; ctx.strokeStyle = 'rgba(150,200,230,0.95)'; ctx.lineWidth = 2; ctx.globalAlpha = a * Math.sin(k * Math.PI);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(LUNA_POND.x, LUNA_POND.y - 4); ctx.quadraticCurveTo(LUNA_POND.x + s * 10, LUNA_POND.y - 18 - k * 10, LUNA_POND.x + s * 18, LUNA_POND.y - 4 - k * 4); ctx.stroke(); }
    ctx.globalAlpha = 1;
  },
  niki: (ctx, b, t, a) => { // 软草被风吹得一起往一边倒
    ctx.strokeStyle = '#7fae5d'; ctx.lineWidth = 2.2;
    for (let j = 0; j < 9; j++) { const x = 1010 + (j % 3) * 50 + (j > 2 ? 14 : 0), y = 262 + Math.floor(j / 3) * 26, sw = Math.sin(t * 2.6 + j * 0.5) * 5 + 3;
      ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.quadraticCurveTo(x + sw * 0.4, y, x + sw, y - 6); ctx.moveTo(x + 4, y + 8); ctx.quadraticCurveTo(x + 4 + sw * 0.4, y + 1, x + 4 + sw, y - 3); ctx.stroke(); }
    ctx.globalAlpha = 1;
  },
  tony: (ctx, b, t, a) => { // 泥面上慢慢冒起又散开的泥圈
    ctx.save(); ctx.strokeStyle = 'rgba(120,88,60,0.9)'; ctx.lineWidth = 1.6;
    [[-36, -6], [30, 10], [-6, 16]].forEach(([dx, dy], j) => { const k = (t * 0.6 + j / 3) % 1; ctx.globalAlpha = a * (1 - k); ell(ctx, MUD.x + dx, MUD.y + dy, 4 + k * 14, 2 + k * 6); ctx.stroke(); });
    ctx.restore();
  },
  coco: (ctx, b, t, a) => { // 小屋门口飘起几缕白毛
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2;
    for (let j = 0; j < 3; j++) { const k = (t * 0.45 + j / 3) % 1, x = KENNEL.x + KENNEL.w / 2 - 12 + j * 12 + Math.sin(t * 2 + j) * 6, y = KENNEL.y + KENNEL.h - 6 - k * 30;
      ctx.globalAlpha = a * Math.sin(k * Math.PI); ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.quadraticCurveTo(x, y - 4, x + 4, y); ctx.stroke(); }
    ctx.globalAlpha = 1;
  },
  gate: (ctx, b, t, a) => { // 门柱上的小灯笼轻轻晃
    for (const dx of [-34, 34]) {
      ctx.save(); ctx.globalAlpha = a; ctx.translate(ENTRANCE.x + dx, ENTRANCE.y - 28); ctx.rotate(Math.sin(t * 3 + dx) * 0.25);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -8); ctx.stroke();
      ctx.fillStyle = '#f2c46d'; ell(ctx, 0, -14, 6, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  },
  turtle: (ctx, b, t, a) => { // 浅池起波纹，晒背石上一闪一闪的阳光，小窝门口冒出一片新叶
    const tt = TURTLE; rings(ctx, tt.x + 30, tt.y + tt.h - 26, t, 18, 11, a);
    ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(t * 5)); ctx.fillStyle = '#fff6d8'; star4(ctx, tt.x + 80, tt.y + 38, 6); ctx.fill();
    ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,214,140,0.9)'; ctx.lineWidth = 1.6;
    for (let j = 0; j < 3; j++) { const ang = -Math.PI / 2 + (j - 1) * 0.5, r0 = 26, r1 = 32 + Math.sin(t * 4 + j) * 2;
      ctx.beginPath(); ctx.moveTo(tt.x + 68 + Math.cos(ang) * r0, tt.y + 45 + Math.sin(ang) * r0); ctx.lineTo(tt.x + 68 + Math.cos(ang) * r1, tt.y + 45 + Math.sin(ang) * r1); ctx.stroke(); }
    ctx.globalAlpha = 1;
  },
  toilet: (ctx, b, t, a) => { // 屋顶排气管冒一缕气，月亮窗亮起暖光
    const tt = TOILET; steam(ctx, [tt.x + tt.w - 5], tt.y, t, a, 22);
    ctx.globalAlpha = a * (0.6 + 0.3 * Math.sin(t * 4)); ctx.fillStyle = '#ffe2a6'; ctx.beginPath(); ctx.arc(tt.x + 18, tt.y + 26, 5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  },
  collect: (ctx, b, t, a) => { // 沟里一串小箭头顺着流向走，汇集池盖上的小指示条一格格亮
    const sx = TOILET.x + TOILET.w / 2, cy0 = COLLECT.y + COLLECT.h / 2 + 4, px = COLLECT.x + COLLECT.w - 26;
    const pts = [[sx, TOILET.y + TOILET.h + 2], [sx, cy0], [px - 14, cy0]], L1 = cy0 - pts[0][1], L2 = px - 14 - sx, L = L1 + L2;
    ctx.strokeStyle = '#7fb0c6'; ctx.lineWidth = 1.8;
    for (let j = 0; j < 4; j++) {
      const d = ((t * 22 + j * L / 4) % L), down = d < L1, x = down ? sx : sx + (d - L1), y = down ? pts[0][1] + d : cy0;
      ctx.globalAlpha = a; ctx.beginPath();
      if (down) { ctx.moveTo(x - 3, y - 2); ctx.lineTo(x, y + 1); ctx.lineTo(x + 3, y - 2); } else { ctx.moveTo(x - 2, y - 3); ctx.lineTo(x + 1, y); ctx.lineTo(x - 2, y + 3); }
      ctx.stroke();
    }
    const lv = Math.floor(t * 2) % 4;
    for (let k = 0; k < 3; k++) { ctx.globalAlpha = a * (k < lv ? 1 : 0.25); ctx.fillStyle = '#8fd0e6'; ctx.fillRect(px - 7 + k * 5, cy0 + 4, 4, 2.5); }
    ctx.globalAlpha = 1;
  },
  bins: (ctx, b, t, a) => { // 前两格在发酵冒热气，第三格的小苗晃一晃
    const bw = (BINS.w - 6) / 3; steam(ctx, [BINS.x + bw / 2, BINS.x + bw * 1.5 + 3], BINS.y + 8, t, a, 24);
    const x = BINS.x + 2 * (bw + 3) + bw / 2, sw = Math.sin(t * 5) * 0.4;
    ctx.globalAlpha = a; ctx.fillStyle = '#93c46e';
    for (const yy of [BINS.y + 14, BINS.y + 36]) { ell(ctx, x - 4, yy - 2, 5.5, 2.8, -0.6 + sw); ctx.fill(); ell(ctx, x + 4, yy - 2, 5.5, 2.8, 0.6 + sw); ctx.fill(); }
    ctx.globalAlpha = 1;
  },
  under: (ctx, b, t, a) => { // 门拉开露出往下的台阶和蓝色指示灯，百叶口冒一点热气
    const u = UNDERGROUND, dx = u.x + 10, dy = u.y + u.h * 0.58, dw = 26, dh = u.h * 0.42 - 3, o = a * 0.9;
    ctx.globalAlpha = a; ctx.fillStyle = '#4e5d6b'; roundRect(ctx, dx, dy, dw, dh, 3); ctx.fill();
    ctx.fillStyle = '#d9cdb6'; for (let k = 0; k < 3; k++) ctx.fillRect(dx + 3, dy + 3 + k * (dh - 4) / 3, dw - 6, 2);
    for (let k = 0; k < 3; k++) { ctx.globalAlpha = a * (0.4 + 0.6 * ((Math.floor(t * 3) + k) % 3 === 0 ? 1 : 0.2)); ctx.fillStyle = '#8fd0e6'; ctx.fillRect(dx + 4 + k * 7, dy + 2, 5, 2); }
    ctx.globalAlpha = 1; ctx.fillStyle = '#8a8072'; roundRect(ctx, dx + o * dw, dy, dw * (1 - o) + 0.01, dh, 3); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; roundRect(ctx, dx, dy, dw, dh, 3); ctx.stroke();
    steam(ctx, [u.x + u.w - 26, u.x + u.w - 12], dy - 2, t, a, 20);
  },
  moto: (ctx, b, t, a) => { // 车灯亮起一束暖光，车身轻轻晃
    const m = MOTO, bx = m.x + m.w * 0.58, by = m.y + m.h * 0.64;
    ctx.globalAlpha = a * (0.55 + 0.2 * Math.sin(t * 6)); ctx.fillStyle = '#ffe2a6';
    ctx.beginPath(); ctx.moveTo(bx + 15, by - 2); ctx.lineTo(bx + 46, by - 12); ctx.lineTo(bx + 46, by + 10); ctx.lineTo(bx + 15, by + 2); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = '#ffd98a'; ell(ctx, bx + 15, by, 3, 3); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
    ctx.globalAlpha = 1;
  },
  bridge: (ctx, b, t, a) => { // 桥两侧水波 + 木板“咯吱”的小弧线
    const x = b.x + b.w / 2, y = b.y + b.h / 2; rings(ctx, x - 20, y + 6, t, 14, 8, a); rings(ctx, x + 20, y - 4, t + 0.5, 14, 8, a);
    ctx.strokeStyle = 'rgba(92,74,60,0.75)'; ctx.lineWidth = 1.4;
    for (let j = 0; j < 2; j++) { const k = (t * 1.5 + j / 2) % 1; ctx.globalAlpha = a * (1 - k); ctx.beginPath(); ctx.arc(x + (j ? 10 : -10), y - 22 - k * 8, 4 + k * 3, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    ctx.globalAlpha = 1;
  },
  water: (ctx, b, t, a) => { // 点到的那一段水起波纹，漂过一片叶子
    const x = b.x + b.w / 2, y = b.y + b.h / 2; rings(ctx, x, y, t, 16, 10, a);
    const k = (t * 0.3) % 1; ctx.globalAlpha = a * Math.sin(k * Math.PI); ctx.fillStyle = '#d9b77c'; ctx.strokeStyle = 'rgba(92,74,60,0.6)'; ctx.lineWidth = 1;
    ell(ctx, x - 12 + k * 24, y - 3 + k * 6, 5, 2.2, 0.6); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
  },
});
function watering(ctx, b, t, a) { // 右上角一把浅蓝喷壶，水线落到菜畦上
  const x = b.x + b.w - 10, y = b.y - 4;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-0.35 + Math.sin(t * 3) * 0.05);
  ctx.fillStyle = '#9fc3d6'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3; roundRect(ctx, -8, -8, 16, 14, 4); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(-20, -9); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = 'rgba(150,200,230,0.95)'; ctx.lineWidth = 1.6;
  for (let j = 0; j < 4; j++) { const k = (t * 1.6 + j / 4) % 1, sx = x - 24 - j * 3, sy = y - 6 + k * 34;
    ctx.globalAlpha = a * Math.sin(k * Math.PI); ctx.beginPath(); ctx.moveTo(sx - k * 6, sy); ctx.lineTo(sx - k * 6 - 2, sy + 7); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function wsPrinter(ctx, b, t, a, left) {
  // 屋顶右上角的排气口：平时偶尔一缕白气，看的时候连着冒；旁边一盏指示灯
  const vx = b.x + b.w - 16, vy = b.y + 10;
  ctx.fillStyle = '#9c9488'; roundRect(ctx, vx - 7, vy - 5, 14, 10, 3); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3; roundRect(ctx, vx - 7, vy - 5, 14, 10, 3); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
  const n = a > 0 ? 3 : 1, sp = a > 0 ? 0.9 : 0.35;
  for (let j = 0; j < n; j++) {
    const k = (t * sp + j / n) % 1, x = vx + Math.sin((t + j) * 2) * 2, y = vy - 6 - k * 26;
    ctx.globalAlpha = Math.sin(k * Math.PI) * (a > 0 ? 0.9 : 0.45);
    ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.quadraticCurveTo(x + 4, y + 4, x, y); ctx.quadraticCurveTo(x - 4, y - 4, x, y - 8); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // 屋檐下的小窗：打印头左右走，竹绿色的零件慢慢长高
  const wx = b.x + 8, wy = b.y + b.h - 18, ww = 26, wh = 14;
  ctx.fillStyle = '#eef3e6'; roundRect(ctx, wx, wy, ww, wh, 3); ctx.fill();
  const grow = a > 0 ? 3 + (1 - Math.min(1, left / 4)) * 7 : 3;
  ctx.fillStyle = '#8fb26a'; ctx.fillRect(wx + ww / 2 - 4, wy + wh - 1 - grow, 8, grow);
  const hx = wx + ww / 2 + Math.sin(t * (a > 0 ? 7 : 1.2)) * (a > 0 ? 9 : 3);
  ctx.strokeStyle = '#7d6a58'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(wx + 2, wy + 3); ctx.lineTo(wx + ww - 2, wy + 3); ctx.stroke();
  ctx.fillStyle = '#7d6a58'; ctx.fillRect(hx - 2.5, wy + 2, 5, 5);
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3; roundRect(ctx, wx, wy, ww, wh, 3); ctx.stroke();
}
function wsPaper(ctx, b, t, a) {
  // 棚子北边的晾纸绳：三张奶白的竹纸跟着风晃
  const y0 = b.y - 8, x0 = b.x + 10, x1 = b.x + b.w - 10;
  ctx.strokeStyle = '#7d6a58'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x0, y0 - 10); ctx.lineTo(x0, y0 + 4); ctx.moveTo(x1, y0 - 10); ctx.lineTo(x1, y0 + 4); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0, y0 - 8); ctx.quadraticCurveTo((x0 + x1) / 2, y0 - 3, x1, y0 - 8); ctx.stroke();
  const amp = 0.06 + a * 0.32, sp = 1.6 + a * 4;
  for (let j = 0; j < 3; j++) {
    const px = x0 + 12 + j * ((x1 - x0 - 24) / 2), py = y0 - 6;
    ctx.save(); ctx.translate(px, py); ctx.rotate(Math.sin(t * sp + j * 1.3) * amp);
    ctx.fillStyle = ['#fbf3e2', '#f3ead2', '#f7efdc'][j]; ctx.fillRect(-8, 0, 16, 16);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.strokeRect(-8, 0, 16, 16);
    ctx.strokeStyle = 'rgba(150,170,110,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-5, 6); ctx.lineTo(5, 6); ctx.moveTo(-5, 10); ctx.lineTo(3, 10); ctx.stroke();
    ctx.restore();
  }
}
function wsBamboo(ctx, b, t, a) {
  // 西侧靠着一捆竹竿；看的时候最上面一根一下一下地被削，卷起长长的刨花
  const x = b.x - 14, y = b.y + 6;
  for (let j = 0; j < 4; j++) {
    const lift = j === 3 ? Math.abs(Math.sin(t * 5)) * 4 * a : 0;
    ctx.save(); ctx.translate(x + j * 3, y + j * 2 - lift); ctx.rotate(0.12);
    ctx.fillStyle = ['#a9c47a', '#9dbb6c', '#b3cc86', '#c3d696'][j]; roundRect(ctx, -3, 0, 6, b.h - 10, 3); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.1; roundRect(ctx, -3, 0, 6, b.h - 10, 3); ctx.stroke();
    ctx.strokeStyle = 'rgba(92,74,60,0.45)'; ctx.beginPath(); ctx.moveTo(-3, (b.h - 10) * 0.4); ctx.lineTo(3, (b.h - 10) * 0.4); ctx.stroke();
    ctx.restore();
  }
  if (a > 0) {
    ctx.globalAlpha = a; ctx.strokeStyle = '#d9b77c'; ctx.lineWidth = 2;
    for (let j = 0; j < 2; j++) {
      const k = (t * 0.8 + j / 2) % 1, cx = x + 16 + k * 14, cy = y + 8 + j * 14 - k * 8, r = 3 + k * 3;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 1.6); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}
function wsStore(ctx, b, t, a) {
  // 正面的推拉门：看的时候拉开，露出暖色的货架
  const dw = 30, dh = 14, dx = b.x + b.w / 2 - dw / 2, dy = b.y + b.h - 4;
  ctx.fillStyle = '#f1d9a8'; roundRect(ctx, dx, dy, dw, dh, 3); ctx.fill();
  ctx.fillStyle = '#b98f5e'; for (let j = 0; j < 3; j++) ctx.fillRect(dx + 3 + j * 9, dy + 3, 7, 8);
  ctx.strokeStyle = 'rgba(92,74,60,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(dx + 2, dy + 7); ctx.lineTo(dx + dw - 2, dy + 7); ctx.stroke();
  const open = a * 0.85;
  ctx.fillStyle = '#9c7b58'; roundRect(ctx, dx + open * dw, dy, dw * (1 - open) + 0.01, dh, 3); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3; roundRect(ctx, dx, dy, dw, dh, 3); ctx.stroke();
  if (open < 0.95) { ctx.beginPath(); ctx.moveTo(dx + open * dw + 4, dy + 4); ctx.lineTo(dx + open * dw + 4, dy + dh - 4); ctx.stroke(); }
}

function drawBasket(ctx) {
  const { x, y } = BASKET;
  ctx.fillStyle = 'rgba(92,74,60,0.18)'; ell(ctx, x + 3, y + 12, 22, 7); ctx.fill();
  ctx.fillStyle = '#c99a5b'; roundRect(ctx, x - 20, y - 12, 40, 26, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(92,74,60,0.35)'; ctx.lineWidth = 1; for (let i = -14; i <= 14; i += 7) { ctx.beginPath(); ctx.moveTo(x + i, y - 10); ctx.lineTo(x + i, y + 12); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6; roundRect(ctx, x - 20, y - 12, 40, 26, 8); ctx.stroke();
  for (const [dx, dy] of [[-9, -10], [3, -13], [11, -8]]) { ctx.fillStyle = '#a9cc66'; ell(ctx, x + dx, y + dy, 6.5, 6); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); }
}
function drawChair(ctx) {
  const { x, y } = CHAIR;
  ctx.fillStyle = 'rgba(92,74,60,0.18)'; ell(ctx, x + 4, y + 18, 28, 8); ctx.fill();
  ctx.fillStyle = '#dcc27a'; roundRect(ctx, x - 26, y - 22, 52, 40, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(92,74,60,0.35)'; ctx.lineWidth = 1.2; for (let i = -18; i <= 18; i += 9) { ctx.beginPath(); ctx.moveTo(x + i, y - 18); ctx.lineTo(x + i, y + 14); ctx.stroke(); }
  ctx.fillStyle = '#c8ad62'; roundRect(ctx, x - 26, y - 30, 52, 12, 5); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8; roundRect(ctx, x - 26, y - 22, 52, 40, 8); ctx.stroke(); roundRect(ctx, x - 26, y - 30, 52, 12, 5); ctx.stroke();
}
function drawScreen(ctx, t) {
  const { x, y } = SCREEN;
  ctx.fillStyle = '#b8945e'; ctx.fillRect(x - 2, y + 18, 4, 22);
  ctx.fillStyle = '#c9a56a'; roundRect(ctx, x - 22, y - 24, 44, 46, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#cfe6ef'; roundRect(ctx, x - 17, y - 19, 34, 36, 4); ctx.fill();
  drawIcon(ctx, 'leafIcon', x - 8, y - 8, 0.55); drawIcon(ctx, 'drop', x + 8, y - 8, 0.55); drawIcon(ctx, 'heart', x, y + 7, 0.6);
}
function drawBamboo(ctx, t) {
  const r = rng(3);
  for (const b of BAMBOO) {
    ctx.fillStyle = 'rgba(70,110,60,0.25)'; roundRect(ctx, b.x - 4, b.y + 6, b.w + 8, b.h, 20); ctx.fill();
    const n = Math.round((b.w * b.h) / 900);
    for (let i = 0; i < n; i++) {
      const x = b.x + 8 + r() * (b.w - 16), y = b.y + 10 + r() * (b.h - 16), hgt = 26 + r() * 22;
      const sway = Math.sin(t * 1.2 + x * 0.05) * 2.5;
      ctx.strokeStyle = '#6f9a58'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sway, y - hgt); ctx.stroke();
      ctx.strokeStyle = 'rgba(92,74,60,0.35)'; ctx.lineWidth = 1.2;
      for (let k = 1; k < 3; k++) { const yy = y - hgt * k / 3; ctx.beginPath(); ctx.moveTo(x - 3 + sway * k / 3, yy); ctx.lineTo(x + 3 + sway * k / 3, yy); ctx.stroke(); }
      ctx.fillStyle = i % 2 ? '#8dbb6a' : '#7aa95c';
      for (const s of [-1, 1]) { ell(ctx, x + sway + s * 9, y - hgt + 4, 10, 3.2, s * 0.5); ctx.fill(); }
    }
  }
  // 竹林空地
  ctx.strokeStyle = 'rgba(92,74,60,0.25)'; ctx.setLineDash([]); ctx.lineWidth = 1.5; ell(ctx, GROVE.x, GROVE.y, 46, 30); ctx.stroke();
}
function drawTree(ctx, t) {
  const { x, y, r } = TREE;
  ctx.fillStyle = 'rgba(92,74,60,0.2)'; ell(ctx, x + 18, y + 26, r + 40, r + 16); ctx.fill();
  ctx.fillStyle = '#8a6a4c'; roundRect(ctx, x - 9, y - 4, 18, 36, 6); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  const blobs = [[0, -24, 44], [-34, -6, 32], [34, -4, 34], [-14, 14, 30], [20, 18, 28], [0, -50, 28]];
  const sway = Math.sin(t * 0.8) * 1.5;
  for (const [dx, dy, rr] of blobs) { ctx.fillStyle = '#6f9658'; ell(ctx, x + dx + sway, y + dy - 10, rr, rr * 0.9); ctx.fill(); }
  for (const [dx, dy, rr] of blobs) { ctx.fillStyle = 'rgba(190,220,150,0.35)'; ell(ctx, x + dx - rr * 0.25 + sway, y + dy - 10 - rr * 0.25, rr * 0.55, rr * 0.45); ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8; for (const [dx, dy, rr] of blobs) { ctx.beginPath(); ctx.ellipse(x + dx + sway, y + dy - 10, rr, rr * 0.9, 0, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke(); }
}

// ———— 角色 ————
function shadow(ctx, rx, ry, oy) { ctx.fillStyle = 'rgba(92,74,60,0.2)'; ell(ctx, 3, oy, rx, ry); ctx.fill(); }
function eyes(ctx, dx, y, r = 1.8, happy = false) {
  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) {
    if (happy) { ctx.beginPath(); ctx.arc(s * dx, y + 1, r + 0.6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else { ell(ctx, s * dx, y, r * 0.8, r); ctx.fill(); }
  }
}
function stroke(ctx, w = 1.8) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.stroke(); }

export function drawMember(ctx, k, e, t, opts = {}) {
  const sulky = opts.mood === 'sulky', happy = opts.mood === 'happy';
  const bob = Math.sin(t * 2.2 + COLORS.size[k]) * 1;
  ctx.save(); ctx.translate(e.x, e.y + bob);
  if (e.flip) ctx.scale(-1, 1);
  const back = opts.sulky; // 背对
  ({ luna, momo, niki, coco, tony, morning, brownie })[k](ctx, t, { sulky, happy, back, flat: opts.flat });
  if (opts.sulky) { ctx.restore(); ctx.save(); ctx.translate(e.x, e.y + bob); drawIcon(ctx, 'cloud', 0, -COLORS.size[k] - 14, 1); }
  ctx.restore();
}

function luna(ctx, t, o) {
  shadow(ctx, 40, 12, 28);
  ctx.fillStyle = '#a7a199';
  for (const [x, y] of [[-20, 22], [-6, 26], [8, 26], [22, 22]]) { roundRect(ctx, x - 6, y - 10, 12, 16, 5); ctx.fill(); stroke(ctx, 1.5); }
  ctx.fillStyle = '#b3ada5'; ell(ctx, 0, 2, 38, 26); ctx.fill(); stroke(ctx, 2);
  const flap = Math.sin(t * 2.5) * 0.12;
  ctx.fillStyle = '#c4bdb2';
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 20, -14); ctx.rotate(s * (0.3 + flap)); ell(ctx, s * 8, 0, 16, 20); ctx.fill(); stroke(ctx, 1.8); ctx.fillStyle = '#d8cfc2'; ell(ctx, s * 8, 2, 9, 12); ctx.fill(); ctx.restore(); ctx.fillStyle = '#c4bdb2'; }
  ctx.fillStyle = '#b8b2aa'; ell(ctx, 0, -12, 18, 16); ctx.fill(); stroke(ctx, 2);
  if (!o.back) {
    eyes(ctx, 8, -16, 2, o.happy);
    ctx.strokeStyle = '#b8b2aa'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -4);
    if (o.happy) ctx.bezierCurveTo(2, 8, 14, 10, 12, 0); else ctx.bezierCurveTo(0, 8, -2, 14, 3, 20);
    ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-4, -4);
    if (o.happy) ctx.bezierCurveTo(-2, 12, 18, 14, 16, -2); else ctx.bezierCurveTo(-4, 10, -6, 16, -1, 22);
    ctx.moveTo(4, -4); if (o.happy) ctx.bezierCurveTo(6, 4, 10, 6, 8, 0); else ctx.bezierCurveTo(4, 8, 2, 14, 7, 19);
    ctx.stroke();
  }
}
function momo(ctx, t, o) {
  const dark = o.sulky ? QIZAI : COCOA, white = o.sulky ? '#f1e2cc' : '#fbf8f1';
  shadow(ctx, 24, 8, 18);
  ctx.fillStyle = dark; for (const s of [-1, 1]) { ell(ctx, s * 13, 14, 7, 6); ctx.fill(); }
  ctx.fillStyle = white; ell(ctx, 0, 4, 21, 16); ctx.fill(); stroke(ctx);
  ctx.fillStyle = dark; roundRect(ctx, -21, -4, 42, 9, 4); ctx.fill();
  ctx.fillStyle = dark; for (const s of [-1, 1]) { ell(ctx, s * 11, -24, 6, 6); ctx.fill(); }
  ctx.fillStyle = white; ell(ctx, 0, -14, 15, 13); ctx.fill(); stroke(ctx);
  if (!o.back) {
    ctx.fillStyle = dark; for (const s of [-1, 1]) { ell(ctx, s * 6, -15, 4.5, 5.5, s * 0.5); ctx.fill(); }
    ctx.fillStyle = '#fffaf0'; for (const s of [-1, 1]) { ell(ctx, s * 6, -16, 1.4, 1.6); ctx.fill(); }
    ctx.fillStyle = dark; ell(ctx, 0, -8, 2.6, 1.8); ctx.fill();
  } else { ctx.fillStyle = dark; ell(ctx, 0, 12, 4, 3); ctx.fill(); }
}
function niki(ctx, t, o) {
  shadow(ctx, 20, 7, 16);
  ctx.fillStyle = '#efe5d2'; for (const s of [-1, 1]) { roundRect(ctx, s * 9 - 3, 6, 6, 12, 3); ctx.fill(); }
  ctx.fillStyle = '#fbf5e8';
  for (const [x, y, r] of [[-10, 4, 10], [0, 0, 12], [10, 4, 10], [-4, 9, 9], [6, 9, 9]]) { ell(ctx, x, y, r, r * 0.9); ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 4, 17, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.fillStyle = '#fbf5e8'; roundRect(ctx, -5, -22, 10, 22, 5); ctx.fill(); stroke(ctx, 1.4);
  ctx.fillStyle = '#fbf5e8'; ell(ctx, 0, -24, 8, 7); ctx.fill(); stroke(ctx, 1.6);
  ctx.fillStyle = '#efe5d2'; for (const s of [-1, 1]) { ell(ctx, s * 6, -31, 2.4, 4.5, s * 0.4); ctx.fill(); stroke(ctx, 1.2); }
  if (!o.back) { eyes(ctx, 3.4, -25, 1.3, o.happy); ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-1.5, -20); ctx.lineTo(0, -19); ctx.lineTo(1.5, -20); ctx.stroke(); }
}
function coco(ctx, t, o) {
  // 萨摩耶：侧身、长吻、卷尾、咧嘴笑
  shadow(ctx, 22, 6, 14);
  const wag = Math.sin(t * 9) * 0.35;
  ctx.fillStyle = '#f4efe6';
  for (const x of [-9, -3, 6, 12]) { roundRect(ctx, x - 2.6, 5, 5.2, 10, 2.6); ctx.fill(); stroke(ctx, 1.2); }
  ctx.fillStyle = '#ffffff'; ell(ctx, 3, 2, 16, 9.5); ctx.fill(); stroke(ctx);
  ctx.save(); ctx.translate(16, -5); ctx.rotate(wag);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(1, -4, 6.5, Math.PI * 0.6, Math.PI * 2.3); ctx.quadraticCurveTo(4, 2, -3, 1); ctx.closePath(); ctx.fill(); stroke(ctx, 1.4);
  ctx.restore();
  ctx.fillStyle = '#ffffff'; ell(ctx, -8, -3, 10, 10); ctx.fill(); stroke(ctx);
  for (const x of [-12, -5]) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - 3.5, -16); ctx.quadraticCurveTo(x - 0.5, -26, x + 3, -16); ctx.closePath(); ctx.fill(); stroke(ctx, 1.3);
    ctx.fillStyle = '#f3dccb'; ctx.beginPath(); ctx.moveTo(x - 1.6, -17); ctx.quadraticCurveTo(x - 0.3, -22, x + 1.2, -17); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#ffffff'; ell(ctx, -8, -11, 9, 8); ctx.fill(); stroke(ctx);
  ctx.fillStyle = '#ffffff'; ell(ctx, -17, -8, 6.5, 4.4); ctx.fill(); stroke(ctx, 1.4);
  ctx.fillStyle = '#ffffff'; ell(ctx, -12, -8, 4, 4); ctx.fill();
  if (!o.back) {
    ctx.fillStyle = INK; ell(ctx, -22.5, -9.5, 2, 1.6); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    for (const x of [-12, -5.5]) { ctx.beginPath(); ctx.arc(x, -12, 1.8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-21, -6); ctx.quadraticCurveTo(-16, -2.5, -12, -6); ctx.stroke();
    ctx.fillStyle = '#eba980'; ell(ctx, -16, -3.2, 2, 2.6); ctx.fill(); ctx.lineWidth = 1; ctx.stroke();
  }
}
function tony(ctx, t, o) {
  shadow(ctx, 18, 6, 13);
  ctx.fillStyle = '#7d5e44'; for (const s of [-1, 1]) { roundRect(ctx, s * 8 - 3, 6, 6, 9, 2); ctx.fill(); }
  ctx.fillStyle = '#987454'; ell(ctx, 0, 2, 16, 11); ctx.fill(); stroke(ctx);
  ctx.fillStyle = '#a07c5a'; ell(ctx, -6, -8, 11, 9); ctx.fill(); stroke(ctx);
  ctx.fillStyle = '#c9a07c'; ell(ctx, -12, -4, 5, 4); ctx.fill(); stroke(ctx, 1.3);
  ctx.fillStyle = INK; for (const s of [-1.5, 1.5]) { ell(ctx, -12 + s, -4, 0.9, 1.3); ctx.fill(); }
  if (!o.back) eyes(ctx, 4, -10, 1.4, o.happy);
  // 发型：三撮或压塌
  ctx.fillStyle = '#6f5038';
  if (o.sulky && o.flat !== false) { roundRect(ctx, -12, -19, 14, 4, 2); ctx.fill(); }
  else for (const dx of [-10, -5, 0]) { ctx.beginPath(); ctx.moveTo(dx - 3, -14); ctx.lineTo(dx, -26); ctx.lineTo(dx + 3, -14); ctx.closePath(); ctx.fill(); stroke(ctx, 1.1); }
  ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(15, 0); ctx.quadraticCurveTo(21, -2, 19, 4); ctx.stroke();
}
function morning(ctx, t, o) {
  shadow(ctx, 16, 5, 10);
  ctx.fillStyle = '#b9a372'; for (const [x, y] of [[-11, 6], [11, 6], [-11, -4], [11, -4]]) { ell(ctx, x, y, 4.5, 3.5); ctx.fill(); }
  const neck = o.happy ? 4 : 0;
  ctx.fillStyle = '#c4ad7a'; roundRect(ctx, -4, -18 - neck, 8, 10 + neck, 4); ctx.fill(); stroke(ctx, 1.2);
  ctx.fillStyle = '#c4ad7a'; ell(ctx, 0, -20 - neck, 6, 5); ctx.fill(); stroke(ctx, 1.4);
  if (!o.back) eyes(ctx, 2.6, -21 - neck, 1, o.happy);
  ctx.fillStyle = '#c9a15a'; ell(ctx, 0, 1, 14, 11); ctx.fill(); stroke(ctx);
  ctx.strokeStyle = 'rgba(92,74,60,0.6)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(5, -6); ctx.lineTo(8, 1); ctx.lineTo(5, 8); ctx.lineTo(-5, 8); ctx.lineTo(-8, 1); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(-10, -5); ctx.moveTo(5, -6); ctx.lineTo(10, -5); ctx.moveTo(-5, 8); ctx.lineTo(-9, 8); ctx.moveTo(5, 8); ctx.lineTo(9, 8); ctx.stroke();
}
function brownie(ctx, t, o) {
  shadow(ctx, 13, 5, 11);
  ctx.fillStyle = '#9a6a42'; for (const s of [-1, 1]) { ell(ctx, s * 7, 9, 4, 3.5); ctx.fill(); }
  ctx.fillStyle = '#b07a4c'; ell(ctx, 0, 3, 11, 9); ctx.fill(); stroke(ctx);
  ctx.fillStyle = '#b07a4c'; for (const s of [-1, 1]) { ell(ctx, s * 7, -15, 4, 4); ctx.fill(); stroke(ctx, 1.3); }
  ctx.fillStyle = '#b98656'; ell(ctx, 0, -8, 10, 9); ctx.fill(); stroke(ctx);
  if (!o.back) {
    ctx.fillStyle = '#e3c39a'; ell(ctx, 0, -5, 4.5, 3.5); ctx.fill();
    eyes(ctx, 4, -10, 1.3, o.happy);
    ctx.fillStyle = INK; ell(ctx, 0, -6, 1.5, 1.1); ctx.fill();
  }
}

export function drawVivi(ctx, e, t, carrying) {
  ctx.save(); ctx.translate(e.x, e.y);
  shadow(ctx, 13, 5, 14);
  ctx.fillStyle = '#e7d7bc'; for (const s of [-1, 1]) { roundRect(ctx, s * 5 - 3, 4, 6, 12, 3); ctx.fill(); stroke(ctx, 1.2); }
  ctx.fillStyle = '#e9b48c'; roundRect(ctx, -11, -10, 22, 18, 8); ctx.fill(); stroke(ctx);
  if (carrying) { ctx.fillStyle = '#e9b48c'; roundRect(ctx, -10, -4, 20, 6, 3); ctx.fill(); stroke(ctx, 1.2); }
  ctx.fillStyle = '#f5dcc6'; ell(ctx, 0, -19, 10, 10); ctx.fill(); stroke(ctx);
  ctx.fillStyle = '#6b5240'; ctx.beginPath(); ctx.arc(0, -21, 10.5, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ell(ctx, 0, -31, 6, 5); ctx.fill(); stroke(ctx, 1.3);
  ctx.fillStyle = INK; for (const s of [-1, 1]) { ell(ctx, s * 4, -17, 1.2, 1.5); ctx.fill(); }
  ctx.fillStyle = 'rgba(233,180,140,0.8)'; for (const s of [-1, 1]) { ell(ctx, s * 6.5, -14, 2.2, 1.4); ctx.fill(); }
  ctx.restore();
}

// ———— 气泡与图标 ————
export function drawEmote(ctx, x, y, kind, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
  ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  roundRect(ctx, -17, -17, 34, 30, 11); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-5, 12.5); ctx.lineTo(0, 19); ctx.lineTo(5, 12.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(-6, 10, 12, 4);
  drawIcon(ctx, kind, 0, -2, 1);
  ctx.restore();
}

export function drawIcon(ctx, kind, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  switch (kind) {
    case 'vivi': ctx.fillStyle = '#f5dcc6'; ell(ctx, 0, 1, 8, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6b5240'; ctx.beginPath(); ctx.arc(0, 0, 8.5, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); ell(ctx, 0, -9, 4.5, 3.6); ctx.fill(); break;
    case 'apple': ctx.fillStyle = '#a9cc66'; ell(ctx, 0, 1, 7.5, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(1, -10); ctx.stroke(); ctx.fillStyle = '#7fae5d'; ell(ctx, 4, -8, 3.4, 1.8, -0.5); ctx.fill(); break;
    case 'comb': ctx.fillStyle = '#d8b06a'; roundRect(ctx, -10, -7, 20, 6, 2); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 1.8; for (let i = -8; i <= 8; i += 4) { ctx.beginPath(); ctx.moveTo(i, -1); ctx.lineTo(i, 6); ctx.stroke(); } break;
    case 'stick': ctx.strokeStyle = '#8a6a4c'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(9, -6); ctx.moveTo(2, -1); ctx.lineTo(5, 4); ctx.stroke();
      ctx.fillStyle = '#7fae5d'; ell(ctx, 7, 5, 3.4, 1.8, 0.6); ctx.fill(); break;
    case 'pinecone': ctx.fillStyle = '#a67c52'; ell(ctx, 0, 1, 6.5, 9); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(0, 0); ctx.lineTo(6, -3); ctx.moveTo(-6, 3); ctx.lineTo(0, 6); ctx.lineTo(6, 3); ctx.stroke(); break;
    case 'sun': ctx.fillStyle = '#f2c35b'; ell(ctx, 0, 0, 6, 6); ctx.fill(); ctx.strokeStyle = '#d9a23a'; ctx.lineWidth = 2;
      for (let a = 0; a < 8; a++) { const r = a * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(r) * 8.5, Math.sin(r) * 8.5); ctx.lineTo(Math.cos(r) * 11.5, Math.sin(r) * 11.5); ctx.stroke(); } break;
    case 'cloud': ctx.fillStyle = '#9aa3ae'; ctx.beginPath(); ctx.arc(-5, 2, 6, 0, 7); ctx.arc(2, -2, 7, 0, 7); ctx.arc(8, 3, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#9aa3ae'; ctx.fillRect(-5, 2, 13, 6); break;
    case 'heart': ctx.fillStyle = '#eba980'; ctx.beginPath(); ctx.moveTo(0, 7); ctx.bezierCurveTo(-12, -2, -5, -11, 0, -4); ctx.bezierCurveTo(5, -11, 12, -2, 0, 7); ctx.fill(); ctx.stroke(); break;
    case 'bell': ctx.fillStyle = '#e8c062'; ctx.beginPath(); ctx.moveTo(-7, 5); ctx.quadraticCurveTo(-7, -8, 0, -8); ctx.quadraticCurveTo(7, -8, 7, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3, 8); ctx.quadraticCurveTo(0, 11, 3, 8); ctx.stroke(); break;
    case 'dots': ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-7, 2); ctx.lineTo(7, 2); ctx.stroke(); break;
    case 'bang': ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 2); ctx.stroke(); ctx.fillStyle = INK; ell(ctx, 0, 7, 1.8, 1.8); ctx.fill(); break;
    case 'laptop': ctx.fillStyle = '#a9c6d4'; roundRect(ctx, -8, -8, 16, 11, 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d6c4a8'; roundRect(ctx, -11, 3, 22, 4, 2); ctx.fill(); ctx.stroke(); break;
    case 'home': ctx.fillStyle = '#f0cf7e'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(0, -9); ctx.lineTo(9, 0); ctx.lineTo(7, 0); ctx.lineTo(7, 8); ctx.lineTo(-7, 8); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9b7652'; ctx.fillRect(-2, 2, 4, 6); break;
    case 'leafIcon': ctx.fillStyle = '#7fae5d'; ell(ctx, 0, 0, 9, 5, -0.6); ctx.fill(); ctx.stroke(); break;
    case 'sparkle': ctx.fillStyle = '#f2c35b'; ctx.beginPath();
      for (let i = 0; i < 8; i++) { const r = i % 2 ? 3.2 : 10, a = i * Math.PI / 4 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f7dc95'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 1.4 : 4.2, a = i * Math.PI / 4 - Math.PI / 2; ctx.lineTo(8 + Math.cos(a) * r, -7 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); break;
    case 'drop': ctx.fillStyle = '#8fbfd8'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(8, 2, 0, 7); ctx.quadraticCurveTo(-8, 2, 0, -9); ctx.fill(); ctx.stroke(); break;
  }
  ctx.restore();
}
