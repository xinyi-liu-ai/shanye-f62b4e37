// 正式画面：代码绘制的绘本风俯视院子。接口与灰盒 render.js 相同。
import { W, H, HOUSE, DOOR, HOME, SCREEN, CHAIR, STONE, BASKET, GROVE, TREE, STREAM, MEADOW, MUD, GARDEN, BAMBOO } from './world.js';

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
  paintGround(g); paintGarden(g); paintMud(g); paintStream(g); paintStone(g); paintHouseBase(g);
  return c;
}

function paintGround(g) {
  const grd = g.createLinearGradient(0, 0, W * 0.3, H);
  grd.addColorStop(0, '#c4d8a4'); grd.addColorStop(1, '#a9c48a');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  // 大块的明暗草色（大形状，不是点）
  const r = rng(7);
  for (let i = 0; i < 14; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,250,220,0.10)' : 'rgba(90,120,70,0.07)';
    ell(g, r() * W, r() * H, 90 + r() * 140, 40 + r() * 70, r() * 3); g.fill();
  }
  // 小路：外缘 + 内面
  const roads = [
    [[DOOR.x, DOOR.y + 30], [DOOR.x, 470], [640, 790]],
    [[DOOR.x, 400], [860, 420], [1110, 430]],
    [[DOOR.x, 400], [400, 470], [250, 580]],
    [[DOOR.x - 160, 300], [DOOR.x + 160, 300]],
    [[DOOR.x + 160, 300], [CHAIR.x + 40, CHAIR.y]],
  ];
  for (const [w, col] of [[40, '#d9c49c'], [30, '#ecdcba']]) {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const rd of roads) { g.beginPath(); rd.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  }
  // 草丛（V 形线）
  g.strokeStyle = 'rgba(79,122,98,0.45)'; g.lineWidth = 1.6; g.lineCap = 'round';
  const r2 = rng(19);
  for (let i = 0; i < 90; i++) {
    const x = r2() * W, y = r2() * H;
    if (Math.abs(x - DOOR.x) < 40 || (y < 260 && x > 380 && x < 780) || x > STREAM.x - 20) continue;
    g.beginPath(); g.moveTo(x - 5, y - 8); g.lineTo(x, y); g.lineTo(x + 5, y - 9); g.moveTo(x, y); g.lineTo(x + 1, y - 11); g.stroke();
  }
  // 草地上的野花（零星几朵）
  const flowers = [[200, 690], [300, 560], [120, 600], [90, 420], [380, 720], [860, 560], [1040, 300], [760, 720]];
  for (const [x, y] of flowers) flower(g, x, y, '#f3d27a');
  // 屋檐下的木平台
  g.fillStyle = '#d9b98c'; roundRect(g, HOME.x, HOME.y, HOME.w, HOME.h, 10); g.fill();
  g.strokeStyle = 'rgba(92,74,60,0.25)'; g.lineWidth = 1.2;
  for (let x = HOME.x + 24; x < HOME.x + HOME.w; x += 24) { g.beginPath(); g.moveTo(x, HOME.y + 4); g.lineTo(x, HOME.y + HOME.h - 4); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 2; roundRect(g, HOME.x, HOME.y, HOME.w, HOME.h, 10); g.stroke();
}
function flower(g, x, y, col) {
  g.fillStyle = col;
  for (let a = 0; a < 5; a++) { const t = a * Math.PI * 2 / 5; ell(g, x + Math.cos(t) * 4, y + Math.sin(t) * 4, 3.4, 2.2, t); g.fill(); }
  g.fillStyle = '#c8913f'; ell(g, x, y, 2, 2); g.fill();
}
function paintGarden(g) {
  for (const b of GARDEN) {
    g.fillStyle = '#a88763'; roundRect(g, b.x, b.y, b.w, b.h, 8); g.fill();
    g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
    for (let row = 0; row < 3; row++) {
      const y = b.y + 14 + row * 21;
      g.strokeStyle = 'rgba(92,74,60,0.35)'; g.beginPath(); g.moveTo(b.x + 8, y + 6); g.lineTo(b.x + b.w - 8, y + 6); g.stroke();
      for (let x = b.x + 16; x < b.x + b.w - 8; x += 20) leafSprout(g, x, y);
    }
  }
}
function leafSprout(g, x, y) {
  g.fillStyle = '#7fae5d';
  ell(g, x - 4, y, 5, 2.6, -0.6); g.fill(); ell(g, x + 4, y, 5, 2.6, 0.6); g.fill();
}
function paintMud(g) {
  g.fillStyle = '#9c7a58'; ell(g, MUD.x, MUD.y, MUD.rx, MUD.ry, -0.1); g.fill();
  g.fillStyle = '#8b6b4c'; ell(g, MUD.x + 10, MUD.y + 6, MUD.rx * 0.7, MUD.ry * 0.6, -0.1); g.fill();
  g.fillStyle = 'rgba(200,225,240,0.45)'; ell(g, MUD.x - 30, MUD.y - 14, 26, 9, -0.2); g.fill();
  g.strokeStyle = INK; g.lineWidth = 1.5; ell(g, MUD.x, MUD.y, MUD.rx, MUD.ry, -0.1); g.stroke();
}
function paintStream(g) {
  g.fillStyle = '#8fbfd8';
  g.beginPath(); g.moveTo(STREAM.x + 6, 0);
  for (let y = 0; y <= H; y += 40) g.lineTo(STREAM.x + Math.sin(y / 70) * 8, y);
  for (let y = H; y >= 0; y -= 40) g.lineTo(STREAM.x + STREAM.w + Math.sin(y / 60 + 1) * 8, y);
  g.closePath(); g.fill();
  g.strokeStyle = '#d9c49c'; g.lineWidth = 6; g.stroke();
  g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
  // 河石
  for (const [x, y, r] of [[STREAM.x - 8, 120, 10], [STREAM.x + STREAM.w + 6, 300, 12], [STREAM.x - 6, 560, 9], [STREAM.x + STREAM.w + 4, 700, 11]]) {
    g.fillStyle = '#c9c4b8'; ell(g, x, y, r * 1.3, r); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
  }
}
function paintStone(g) {
  g.fillStyle = 'rgba(92,74,60,0.15)'; ell(g, STONE.x + 6, STONE.y + 10, 46, 20); g.fill();
  g.fillStyle = '#c3c1b6';
  g.beginPath(); g.moveTo(STONE.x - 44, STONE.y - 6); g.quadraticCurveTo(STONE.x - 30, STONE.y - 26, STONE.x + 10, STONE.y - 24);
  g.quadraticCurveTo(STONE.x + 46, STONE.y - 20, STONE.x + 44, STONE.y + 4); g.quadraticCurveTo(STONE.x + 30, STONE.y + 22, STONE.x - 10, STONE.y + 20);
  g.quadraticCurveTo(STONE.x - 46, STONE.y + 16, STONE.x - 44, STONE.y - 6); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke();
  g.strokeStyle = 'rgba(92,74,60,0.3)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(STONE.x - 10, STONE.y - 18); g.lineTo(STONE.x - 2, STONE.y - 2); g.lineTo(STONE.x + 14, STONE.y + 6); g.stroke();
}
function paintHouseBase(g) {
  const { x, y, w, h } = HOUSE;
  g.fillStyle = 'rgba(92,74,60,0.18)'; roundRect(g, x + 10, y + 16, w, h, 10); g.fill();
  // 前墙（竹木）
  const wallTop = y + 96;
  g.fillStyle = '#dcc39a'; g.fillRect(x, wallTop, w, h - 96);
  g.strokeStyle = 'rgba(92,74,60,0.25)'; g.lineWidth = 1.2;
  for (let i = x + 12; i < x + w; i += 12) { g.beginPath(); g.moveTo(i, wallTop); g.lineTo(i, y + h); g.stroke(); }
  // 落地窗（暖光）
  for (const wx of [x + 26, x + w - 106]) {
    g.fillStyle = '#f7e3b0'; roundRect(g, wx, wallTop + 12, 80, h - 96 - 16, 4); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(92,74,60,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(wx + 40, wallTop + 12); g.lineTo(wx + 40, y + h - 4); g.stroke();
  }
  // 门
  g.fillStyle = '#9b7652'; roundRect(g, DOOR.x - 22, y + h - 54, 44, 54, 6); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#e8c062'; ell(g, DOOR.x + 12, y + h - 26, 2.6, 2.6); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, wallTop, w, h - 96);
  // 屋顶（俯视）
  g.fillStyle = '#8a6a50'; roundRect(g, x - 16, y - 10, w + 32, 112, 12); g.fill();
  g.strokeStyle = 'rgba(255,240,215,0.18)'; g.lineWidth = 3;
  for (let ry = y + 4; ry < y + 98; ry += 12) { g.beginPath(); g.moveTo(x - 10, ry); g.lineTo(x + w + 10, ry); g.stroke(); }
  g.fillStyle = '#6f5440'; g.fillRect(x - 16, y + 42, w + 32, 8);
  g.strokeStyle = INK; g.lineWidth = 2.2; roundRect(g, x - 16, y - 10, w + 32, 112, 12); g.stroke();
  // 屋檐下的风铃
  g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.moveTo(DOOR.x + 90, y + 102); g.lineTo(DOOR.x + 90, y + 116); g.stroke();
  g.fillStyle = '#9fc6d6'; g.beginPath(); g.moveTo(DOOR.x + 84, y + 122); g.quadraticCurveTo(DOOR.x + 90, y + 110, DOOR.x + 96, y + 122); g.closePath(); g.fill(); g.stroke();
}

// ———— 动态层 ————
export function drawWorld(ctx, t, sky) {
  const scale = Math.min(2, Math.max(1, (ctx.getTransform().a || 1)));
  if (!bg || bgScale !== scale) { bg = buildBg(scale); bgScale = scale; }
  ctx.drawImage(bg, 0, 0, W, H);
  // 溪水波纹
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const y = ((i * 97 + t * 30) % (H + 40)) - 20, x = STREAM.x + 14 + (i * 23) % (STREAM.w - 28);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6, y + 5, x + 12, y); ctx.stroke();
  }
  ctx.restore();
  drawBasket(ctx); drawChair(ctx); drawScreen(ctx, t);
  drawBamboo(ctx, t); drawTree(ctx, t);
  if (sky) { ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H); }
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
