// 院子的布局与寻路。坐标是逻辑像素，地图 1280×800，北在上。
export const W = 1280, H = 800;
export const CELL = 20;

export const HOUSE = { x: 430, y: 40, w: 300, h: 170 };          // 主屋（实体）
export const DOOR = { x: 580, y: 236 };                           // 主屋门口（工作、等傍晚）
export const HOME = { x: 400, y: 214, w: 360, h: 74 };            // 屋檐下：算“到家”
export const SCREEN = { x: 770, y: 120 };                         // 书房窗外的交互屏
export const CHAIR = { x: 800, y: 300 };                          // Vivi 的竹椅
export const STONE = { x: 330, y: 230 };                          // 青石板
export const BASKET = { x: 450, y: 330 };                         // 苹果筐
export const GROVE = { x: 150, y: 210 };                          // 竹林空地（Momo 生闷气时去）
export const TREE = { x: 1010, y: 170, r: 34 };                   // 老树
export const STREAM = { x: 1150, w: 70 };                         // 溪水（竖向）
export const MEADOW = [{ x: 230, y: 620 }, { x: 110, y: 470 }];   // Niki 的两处站位
export const MUD = { x: 950, y: 650, rx: 90, ry: 55 };            // 泥坑
export const GARDEN = [{ x: 520, y: 520, w: 110, h: 70 }, { x: 660, y: 520, w: 110, h: 70 }];
export const BAMBOO = [
  { x: 30, y: 40, w: 90, h: 140 }, { x: 160, y: 30, w: 150, h: 80 },
  { x: 30, y: 270, w: 80, h: 110 }, { x: 220, y: 280, w: 60, h: 60 },
];

export const ANCHORS = {
  luna: { x: 1060, y: 430 },
  momo: { x: CHAIR.x, y: CHAIR.y },
  niki: MEADOW[0],
  coco: { x: 620, y: 300 },
  tony: { x: MUD.x, y: MUD.y },
  morning: { x: STONE.x, y: STONE.y },
  brownie: { x: BASKET.x + 34, y: BASKET.y + 6 },
};
export const HIDE = { momo: GROVE, brownie: { x: TREE.x, y: TREE.y - 10 }, tony: { x: MUD.x + 20, y: MUD.y } };
export const HOME_SPOTS = {
  luna: { x: 720, y: 262 }, momo: { x: 660, y: 262 }, niki: { x: 440, y: 262 }, coco: { x: 560, y: 268 },
  tony: { x: 500, y: 262 }, morning: { x: 430, y: 232 }, brownie: { x: 610, y: 262 }, vivi: { x: 580, y: 250 },
};

export const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// —— 寻路网格 ——
const GW = W / CELL, GH = H / CELL;
const blocked = new Uint8Array(GW * GH);
function blockRect(r, pad = 0) {
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    const cx = gx * CELL + CELL / 2, cy = gy * CELL + CELL / 2;
    if (cx > r.x - pad && cx < r.x + r.w + pad && cy > r.y - pad && cy < r.y + r.h + pad) blocked[gy * GW + gx] = 1;
  }
}
blockRect(HOUSE, 6);
BAMBOO.forEach((b) => blockRect(b, 4));
GARDEN.forEach((g) => blockRect(g, 2));
blockRect({ x: STREAM.x, y: 0, w: STREAM.w, h: H });
for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
  const cx = gx * CELL + CELL / 2, cy = gy * CELL + CELL / 2;
  if (Math.hypot(cx - TREE.x, cy - TREE.y) < TREE.r + 6) blocked[gy * GW + gx] = 1;
  if (cx < 12 || cy < 12 || cx > W - 12 || cy > H - 12) blocked[gy * GW + gx] = 1;
}
export const isBlocked = (p) => {
  const gx = Math.floor(p.x / CELL), gy = Math.floor(p.y / CELL);
  if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return true;
  return !!blocked[gy * GW + gx];
};

function nearestFree(gx, gy) {
  if (!blocked[gy * GW + gx]) return [gx, gy];
  for (let r = 1; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const x = gx + dx, y = gy + dy;
    if (x >= 0 && y >= 0 && x < GW && y < GH && !blocked[y * GW + x]) return [x, y];
  }
  return [gx, gy];
}

// A*，返回逻辑坐标路径点（不含起点）
export function findPath(from, to) {
  const clampG = (v, m) => Math.max(0, Math.min(m - 1, v));
  let [sx, sy] = nearestFree(clampG(Math.floor(from.x / CELL), GW), clampG(Math.floor(from.y / CELL), GH));
  const [tx, ty] = nearestFree(clampG(Math.floor(to.x / CELL), GW), clampG(Math.floor(to.y / CELL), GH));
  const N = GW * GH, g = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const open = [sy * GW + sx]; g[sy * GW + sx] = 0;
  const h = (i) => Math.hypot((i % GW) - tx, Math.floor(i / GW) - ty);
  const goal = ty * GW + tx;
  while (open.length) {
    let bi = 0, bf = Infinity;
    for (let k = 0; k < open.length; k++) { const f = g[open[k]] + h(open[k]); if (f < bf) { bf = f; bi = k; } }
    const cur = open.splice(bi, 1)[0];
    if (cur === goal) break;
    closed[cur] = 1;
    const cx = cur % GW, cy = Math.floor(cur / GW);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
      const ni = ny * GW + nx;
      if (blocked[ni] || closed[ni]) continue;
      if (dx && dy && (blocked[cy * GW + nx] || blocked[ny * GW + cx])) continue; // 不切墙角
      const ng = g[cur] + (dx && dy ? 1.414 : 1);
      if (ng < g[ni]) { g[ni] = ng; came[ni] = cur; if (!open.includes(ni)) open.push(ni); }
    }
  }
  if (came[goal] === -1 && goal !== sy * GW + sx) return null;
  const pts = [];
  for (let i = goal; i !== -1 && i !== sy * GW + sx; i = came[i]) pts.push({ x: (i % GW) * CELL + CELL / 2, y: Math.floor(i / GW) * CELL + CELL / 2 });
  pts.reverse();
  // 终点用真实目标（如果可走）
  if (!isBlocked(to) && pts.length) pts[pts.length - 1] = { x: to.x, y: to.y };
  return smooth(pts, from);
}

function lineFree(a, b) {
  const n = Math.ceil(dist(a, b) / (CELL / 3));
  for (let i = 1; i < n; i++) { const t = i / n; if (isBlocked({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })) return false; }
  return true;
}
function smooth(pts, from) {
  if (pts.length < 2) return pts;
  const out = []; let anchor = from, i = 0;
  while (i < pts.length) {
    let j = pts.length - 1;
    while (j > i && !lineFree(anchor, pts[j])) j--;
    out.push(pts[j]); anchor = pts[j]; i = j + 1;
  }
  return out;
}
