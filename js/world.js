// 山居的布局与寻路。坐标是逻辑像素，地图 1280×800，北在上。
export const W = 1280, H = 800;
export const CELL = 20;

// 布局照作者的《Vivi 山居修行基地 · 总平面图》（source/estate-plan.webp）：
// 北面最高处是主人居静修区，中间是古树和中央庭院，四周是家人的内宅，南坡种植，东南是工坊和生态处理区，入口在东南。
export const HOUSE = { x: 530, y: 30, w: 220, h: 136 };          // 主屋（实体）
export const DOOR = { x: 640, y: 190 };                           // 主屋门口（工作、等傍晚）
export const HOME = { x: 480, y: 170, w: 320, h: 62 };            // 屋檐下的平台：算“到家”
export const SCREEN = { x: 792, y: 150 };                         // 书房外的交互屏
export const HOTSPRING = { x: 420, y: 96, r: 34 };                // 温泉小庭
export const STARGAZE = { x: 292, y: 70, r: 42 };                 // 观星台
export const STONE = { x: 466, y: 268 };                          // 青石练功坪（Morning 晒太阳）
export const PLAZA = { x: 640, y: 400, r: 104 };                  // 中央共享生命庭院
export const TREE = { x: 640, y: 388, r: 28 };                    // 古树
export const CHAIR = { x: 846, y: 282 };                          // Momo 熊猫居里的竹椅
export const GROVE = { x: 990, y: 96 };                           // 静竹林深处（Momo 生闷气时去）
export const BASKET = { x: 700, y: 452 };                         // 苹果筐
export const LUNA_HOME = { x: 236, y: 330 };                      // Luna 象居
export const LUNA_POND = { x: 170, y: 392, r: 26 };
export const TURTLE = { x: 70, y: 442, w: 122, h: 96 };            // Morning 龟庭（内宅：晚上和坏天气时住；白天她去青石上晒太阳）
export const KENNEL = { x: 214, y: 486, w: 58, h: 44 };           // Coco 前檐区的小屋
export const PLAY = { x: 400, y: 560 };                           // 公共丰容活动区
export const MEADOW = [{ x: 1010, y: 330 }, { x: 1124, y: 236 }]; // Niki 羊驼庭院的两处站位
export const MUD = { x: 966, y: 492, rx: 78, ry: 42 };            // Tony 野猪坡地的泥坑
export const POND = { x: 612, y: 716, rx: 86, ry: 40 };           // 山泉蓄水池
export const ORCHARD = [[520, 590], [580, 610], [640, 588], [700, 612], [548, 652], [672, 660]];
export const GARDEN = [                                            // 南坡农植区（实体）
  { x: 120, y: 598, w: 150, h: 104, kind: 'veg', name: '菜园' },
  { x: 296, y: 612, w: 118, h: 86, kind: 'trellis', name: '瓜果棚' },
  { x: 150, y: 726, w: 120, h: 50, kind: 'herb', name: '草药圃' },
  { x: 300, y: 724, w: 130, h: 52, kind: 'glass', name: '温室' },
  { x: 752, y: 640, w: 96, h: 56, kind: 'compost', name: '堆肥缓冲区' },
];
export const WORKSHOPS = [                                         // 东南工坊设备区（实体）
  { x: 900, y: 574, w: 118, h: 58, name: '3D 打印工坊' },
  { x: 1040, y: 574, w: 104, h: 54, name: '造纸风干棚' },
  { x: 900, y: 654, w: 92, h: 48, name: '竹编木工区' },
  { x: 1012, y: 652, w: 92, h: 52, name: '仓储库' },
];
export const UNDERGROUND = { x: 1030, y: 742, w: 76, h: 42 };  // 地下设备层的入口（设备在地下，管线都埋着）
export const MOTO = { x: 928, y: 742, w: 84, h: 42 };         // 摩托停车棚
export const ECO2 = { x: 1152, y: 530, w: 104, h: 124 };        // 生态处理区北边的小围院：干式厕所、分级粪便处理、渗尿导流汇集
export const TOILET = { x: 1160, y: 540, w: 36, h: 44 };         // 干式厕所
export const BINS = { x: 1203, y: 542, w: 48, h: 56 };           // 分级粪便处理区（三格）
export const COLLECT = { x: 1158, y: 600, w: 92, h: 48 };        // 渗尿导流汇集区：导流沟 + 加盖的汇集池，出水去湿地
export const ECO = { x: 1118, y: 664, w: 124, h: 112 };           // 生态处理区（最下风）
export const ENTRANCE = { x: 866, y: 790 };
export const BAMBOO = [                                            // 竹丛（实体）
  { x: 806, y: 22, w: 146, h: 96 }, { x: 1032, y: 36, w: 108, h: 118 }, { x: 958, y: 140, w: 64, h: 46 },
  { x: 60, y: 168, w: 74, h: 110 }, { x: 330, y: 400, w: 60, h: 56 },
];
// 溪水：西北山泉流下来，在中央庭院南侧绕半圈，尽头一个小池。桥是能走的缺口。
export const STREAM = [[150, 0], [216, 108], [326, 198], [398, 296], [458, 398], [519, 470]];
export const MOAT = { r: 140, w: 24, from: 150, to: 30 };         // 角度：0 为正东，90 为正南
export const MOAT_POND = { x: 770, y: 478, r: 22 };
export const BRIDGES = [{ x: 394, y: 290 }, { x: 489, y: 434 }, { x: 640, y: 540 }, { x: 720, y: 515 }];
// 基地边界（外面是山林，走不进去）
export const BOUNDARY = [[150, 18], [430, 8], [870, 8], [1160, 40], [1262, 190], [1262, 560], [1250, 792], [150, 792], [36, 640], [26, 300], [70, 110]];

export const ANCHORS = {
  luna: { x: LUNA_HOME.x + 20, y: LUNA_HOME.y },
  momo: { x: CHAIR.x, y: CHAIR.y },
  niki: MEADOW[0],
  coco: { x: 596, y: 252 },
  tony: { x: MUD.x, y: MUD.y },
  morning: { x: STONE.x, y: STONE.y },
  brownie: { x: BASKET.x + 32, y: BASKET.y - 4 },
};
export const HIDE = { momo: GROVE, brownie: { x: TREE.x, y: TREE.y - 10 }, tony: { x: MUD.x + 20, y: MUD.y } };
export const HOME_SPOTS = {
  luna: { x: 762, y: 206 }, momo: { x: 702, y: 210 }, niki: { x: 518, y: 206 }, coco: { x: 640, y: 214 },
  tony: { x: 578, y: 210 }, morning: { x: 510, y: 190 }, brownie: { x: 676, y: 214 }, vivi: { x: 640, y: 204 },
};

// 能点的设施（布景互动）：hits 是点击范围，shape 决定被点亮时描边的形状
const box = (c, rx, ry = rx) => ({ x: c.x - rx, y: c.y - ry, w: rx * 2, h: ry * 2 });
// 溪水和护院水的点击范围：沿水道每隔一段放一个小方块，桥附近留给走路
const waterHits = (() => {
  const pts = [];
  for (let i = 1; i < STREAM.length; i++) {
    const [x0, y0] = STREAM[i - 1], [x1, y1] = STREAM[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 30));
    for (let k = 0; k < n; k++) pts.push({ x: x0 + (x1 - x0) * k / n, y: y0 + (y1 - y0) * k / n });
  }
  for (let d = MOAT.from; d >= MOAT.to; d -= 12) pts.push({ x: PLAZA.x + Math.cos(d * Math.PI / 180) * MOAT.r, y: PLAZA.y + Math.sin(d * Math.PI / 180) * MOAT.r });
  return pts.filter((p) => p.y > 14 && BRIDGES.every((b) => Math.hypot(p.x - b.x, p.y - b.y) > 30))
    .map((p) => ({ x: p.x - 15, y: p.y - 15, w: 30, h: 30 })).concat([box(MOAT_POND, MOAT_POND.r + 4)]);
})();
export const SPOTS = [
  // pri：比主屋的点击范围优先
  { id: 'chime', name: '风铃', hits: [{ x: DOOR.x + 76, y: HOUSE.y + 88, w: 28, h: 34 }], shape: 'rect', pri: true },
  { id: 'screen', name: '交互屏', hits: [{ x: SCREEN.x - 24, y: SCREEN.y - 26, w: 48, h: 66 }], shape: 'rect', pri: true },
  ...WORKSHOPS.map((b, i) => ({ id: 'ws' + i, name: b.name, hits: [b], shape: 'rect' })),
  { id: 'under', name: '地下设备层', hits: [UNDERGROUND], shape: 'rect' },
  { id: 'moto', name: '摩托停车棚', hits: [MOTO], shape: 'rect' },
  ...GARDEN.map((b) => ({ id: b.kind, name: b.name, hits: [b], shape: 'rect' })),
  { id: 'eco', name: '三级湿地净化带', hits: [ECO], shape: 'rect' },
  { id: 'toilet', name: '干式厕所', hits: [TOILET], shape: 'rect' },
  { id: 'bins', name: '粪便处理区', hits: [BINS], shape: 'rect' },
  { id: 'collect', name: '渗尿导流汇集区', hits: [COLLECT], shape: 'rect', at: { x: 1140, y: 642 } }, // at：固定站位（围院西边栅栏外）
  { id: 'spring', name: '温泉小庭', hits: [box(HOTSPRING, HOTSPRING.r + 10, HOTSPRING.r + 6)], shape: 'ell' },
  { id: 'star', name: '观星台', hits: [box(STARGAZE, STARGAZE.r)], shape: 'ell' },
  { id: 'pond', name: '山泉蓄水池', hits: [box(POND, POND.rx, POND.ry)], shape: 'ell' },
  { id: 'play', name: '公共丰容区', hits: [{ x: PLAY.x - 70, y: PLAY.y - 34, w: 140, h: 66 }], shape: 'rect' },
  { id: 'grove', name: '静竹林', hits: BAMBOO.slice(0, 3), shape: 'rect' },
  { id: 'tree', name: '古树', hits: [{ x: TREE.x - 50, y: TREE.y - 68, w: 100, h: 100 }], shape: 'ell' },
  { id: 'stone', name: '青石练功坪', hits: [box(STONE, 62, 28)], shape: 'ell' },
  { id: 'luna', name: 'Luna 象居', hits: [{ x: LUNA_HOME.x - 92, y: LUNA_HOME.y - 50, w: 60, h: 40 }, box(LUNA_POND, LUNA_POND.r + 4)], shape: 'rect' },
  { id: 'momo', name: 'Momo 熊猫居', hits: [{ x: CHAIR.x + 34, y: CHAIR.y - 52, w: 64, h: 40 }], shape: 'rect' },
  { id: 'niki', name: 'Niki 羊驼庭院', hits: [box({ x: 1068, y: 292 }, 70, 44), { x: 1032, y: 372, w: 100, h: 20 }], shape: 'ell' },
  { id: 'tony', name: 'Tony 野猪坡地', hits: [box(MUD, MUD.rx, MUD.ry)], shape: 'ell' },
  { id: 'turtle', name: 'Morning 龟庭', hits: [TURTLE], shape: 'rect' },
  { id: 'coco', name: 'Coco 前檐区', hits: [{ x: KENNEL.x - 6, y: KENNEL.y - 6, w: KENNEL.w + 12, h: KENNEL.h + 6 }], shape: 'rect' },
  { id: 'gate', name: '入口', hits: [{ x: ENTRANCE.x - 46, y: ENTRANCE.y - 30, w: 92, h: 30 }], shape: 'rect' },
  { id: 'bridge', name: '木桥', hits: BRIDGES.map((b) => box(b, 18)), shape: 'ell', stand: true }, // stand：Vivi 直接走上桥
  { id: 'water', name: '溪水', hits: waterHits, shape: 'none' },
  { id: 'orchard', name: '果木林', hits: ORCHARD.map(([x, y]) => ({ x: x - 22, y: y - 28, w: 44, h: 42 })), shape: 'ell' },
];

export const moatPoint = (deg, r = MOAT.r) => ({ x: PLAZA.x + Math.cos(deg * Math.PI / 180) * r, y: PLAZA.y + Math.sin(deg * Math.PI / 180) * r });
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
WORKSHOPS.forEach((b) => blockRect(b, 4));
blockRect(ECO, 2);
blockRect(ECO2, 2);
blockRect(UNDERGROUND, 3);
blockRect(MOTO, 3);
blockRect(KENNEL, 2);
blockRect(TURTLE, 2);
function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / l2));
  return Math.hypot(p.x - a[0] - t * dx, p.y - a[1] - t * dy);
}
function inPoly(p, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p.y) !== (yj > p.y) && p.x < (xj - xi) * (p.y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
export function inWater(p) {
  if (BRIDGES.some((b) => Math.hypot(p.x - b.x, p.y - b.y) < 24)) return false;
  for (let i = 1; i < STREAM.length; i++) if (segDist(p, STREAM[i - 1], STREAM[i]) < 13) return true;
  const d = Math.hypot(p.x - PLAZA.x, p.y - PLAZA.y);
  let ang = Math.atan2(p.y - PLAZA.y, p.x - PLAZA.x) * 180 / Math.PI; if (ang < 0) ang += 360;
  if (Math.abs(d - MOAT.r) < MOAT.w / 2 + 2 && ang >= MOAT.to && ang <= MOAT.from) return true;
  for (const c of [HOTSPRING, LUNA_POND, MOAT_POND]) if (Math.hypot(p.x - c.x, p.y - c.y) < c.r + 4) return true;
  if (((p.x - POND.x) / (POND.rx + 4)) ** 2 + ((p.y - POND.y) / (POND.ry + 4)) ** 2 < 1) return true;
  return false;
}
for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
  const p = { x: gx * CELL + CELL / 2, y: gy * CELL + CELL / 2 };
  if (Math.hypot(p.x - TREE.x, p.y - TREE.y) < TREE.r + 6) blocked[gy * GW + gx] = 1;
  if (!inPoly(p, BOUNDARY) || inWater(p)) blocked[gy * GW + gx] = 1;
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
