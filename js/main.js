import { createState, available, act, ACTIONS, MEMBERS, DAY_SLOTS, WORK_NEEDED, slotTime, ending, unattended, validSave } from './rules.js';
import { W, H, DOOR, HOME, HOUSE, SCREEN, GROVE, MEADOW, ANCHORS, SPOTS, dist, inRect, findPath, isBlocked } from './world.js';
const INTRO_FROM = { x: 560, y: 330 }; // 开场 Luna 从中央庭院走来
import { createRain, rainOptions, rainAct, rainUpdate, homeCount, RAIN_SECONDS, COAX_SECONDS, SPEED } from './rain.js';
import * as R from './render-art.js';
import * as A from './audio.js';
import { createMap } from './map.js';

const SAVE_KEY = 'shanye.save';
const ENDINGS_KEY = 'shanye.endings';
const VIVI_SPEED = 240;
const LINE_SECONDS = 1.8;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const ui = document.getElementById('ui');
const bubbleBox = document.getElementById('bubbles');
const hint = document.getElementById('hint');
// 地图按钮（在声音按钮上面）
const mapBtn = document.createElement('button');
mapBtn.id = 'mapbtn'; mapBtn.textContent = '地图'; mapBtn.setAttribute('aria-label', '打开地图');
document.body.appendChild(mapBtn);

const NAMES = {
  luna: 'Luna · 象宝', momo: 'Momo · 熊猫', niki: 'Niki · 羊驼', coco: 'Coco · 萨摩耶',
  tony: 'Tony · 小野猪', morning: 'Morning · 陆龟', brownie: 'Brownie · 小棕熊', house: '屋里的电脑',
};

let view = { s: 1, ox: 0, oy: 0, dpr: 1, vw: 1280, vh: 800, u: 1, portrait: false };
let cam = { x: W / 2, y: H / 2 };
let scene = 'title';
let S = null;          // 白天规则状态
let E = null;          // 实体位置
let Rn = null;         // 雨中状态
let busy = 0;          // 动画占用秒数
let openFor = null;    // 当前打开行动气泡的对象
let pending = null;    // 走过去后要打开的对象
// 院子里的设施：点了 Vivi 走过去看看，设施动一会儿，她说一句话。不花时间、不改状态（布景互动）
const SPOT_LINES = {
  ws0: ['竹纤维零件还在慢慢打印，嗡嗡的。', '打印机外面包着竹子，不仔细看都认不出来。'],
  ws1: ['晾着的纸快干了，摸起来有竹子的味道。', '风一吹，晾着的纸哗啦啦响。'],
  ws2: ['竹篾泡软了，等闲下来再编。', '刨花卷卷的，Coco 肯定想叼走。'],
  ws3: ['工具都收好了，下雨也不怕。', '仓库里干干的，堆着过冬的柴。'],
  veg: ['菜苗喝饱了水，明天又能长一截。', '萝卜缨子绿油油的，Niki 老想偷吃。'],
  trellis: ['瓜挂满了架子，秋天真的来了。', '最大的那个瓜，留给 Brownie 当座位。'],
  herb: ['掐一片薄荷闻闻，脑子一下就清醒了。', '晒干的草药，冬天拿来泡茶。'],
  glass: ['温室里暖烘烘的，雾气贴在玻璃上。', '小苗在里面过冬，不怕霜。'],
  compost: ['堆肥在慢慢发热，冒着一点白气。', '落叶和果皮，过一阵就变回土。'],
  eco: ['用过的水在这几格里慢慢变清。', '芦苇的根把水滤干净，再流回溪里。'],
  spring: ['泡一下就好了……可惜论文还没跑完。', '水是热的，Luna 肯定想把鼻子伸进来。'],
  star: ['晚上要是不下雨，就来这儿看星星。', '望远镜还对着昨晚那颗星。'],
  pond: ['山泉水攒了一池，菜园不愁了。', '水面上映着云，好像真要下雨了。'],
  play: ['Coco 最爱在平衡木上跑来跑去。', '攀爬架被大家磨得发亮。'],
  grove: ['竹叶沙沙响，这里最安静。', 'Momo 生气的时候，就爱躲进竹林里。'],
  orchard: ['果子快熟了，Brownie 一直盯着呢。', '风一吹，掉下来一个果子。'],
  chime: ['叮——这是 Luna 每天早上碰的风铃。', '风铃一响，Luna 就知道我在家。'],
  screen: ['给 Luna 的屏幕：吃的、喝的，还有一颗心。', '她按那颗心，就是想我了。'],
  tree: ['从老树这儿，能看到上山的最后一段路。', '老树底下最凉快，Brownie 常躲在这儿。'],
  stone: ['青石晒得暖暖的，难怪 Morning 喜欢。', '早上在这儿拉拉筋，整个人都醒了。'],
  luna: ['Luna 的小水塘，她最爱往身上喷水。', '象居的棚子搭得很高，Luna 进出不用低头。'],
  momo: ['竹亭里铺着软垫，是 Momo 的专座。', '亭子边的竹子又被啃掉了一截。'],
  niki: ['草地软软的，Niki 一天要在这儿转好几圈。', 'Niki 最喜欢迎着风站。'],
  tony: ['泥坑又被拱大了一圈。', '泥巴凉凉的，Tony 的发型可别沾上。'],
  coco: ['Coco 的小屋，门口堆着她叼回来的树枝。', '小屋里全是萨摩耶的白毛。'],
  gate: ['门口的路一直通到山下。', '今天谁也不出门，下午要下雨。'],
  toilet: ['干式厕所，不用水，撒一勺木屑就好。', '一点也不臭，木屑和竹炭都管用。'],
  turtle: ['Morning 的龟庭：有晒背的石头，也有泡水的浅池。', '白天她去青石上晒太阳，晚上才回这儿睡。'],
  collect: ['尿液单独导流到这个池子里，兑了水就是好肥料。', '汇集池盖得严严实实，一点味道都没有。'],
  bins: ['分三格慢慢发酵，最后一格已经变回土了。', '处理好的肥，只给果树和竹子用。'],
  under: ['地下是水电和网络的设备，管线都埋在土里。', '机器嗡嗡地转，屋里的电脑就靠它们。'],
  moto: ['摩托车擦得干干净净，下山就靠它。', '今天不骑了，下午要下雨。'],
  bridge: ['木桥踩上去咯吱咯吱响。', '站在桥上，能听见水从脚底下流过去。'],
  water: ['溪水从山上流下来，绕着庭院转一圈。', '水很清，能看到底下的石头。'],
};
const spotSeen = {};
let spotActive = -1, spotHit = 0, spotT = 0;
const isSpot = (k) => typeof k === 'string' && k.startsWith('spot:');
function spotApproach(b, from, stand, at) {
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  if (at && !isBlocked(at) && (dist(from, at) < 8 || findPath(from, at))) return at;
  if (stand && !isBlocked({ x: cx, y: cy }) && (dist(from, { x: cx, y: cy }) < 8 || findPath(from, { x: cx, y: cy }))) return { x: cx, y: cy };
  for (const m of [16, 30, 44]) { // 设施在围院里时，往外多站一点
    const cands = [{ x: cx, y: b.y + b.h + m }, { x: cx, y: b.y - m }, { x: b.x - m, y: cy }, { x: b.x + b.w + m, y: cy },
      { x: b.x + 14, y: b.y + b.h + m }, { x: b.x + b.w - 14, y: b.y + b.h + m }, { x: b.x + 14, y: b.y - m }, { x: b.x + b.w - 14, y: b.y - m }];
    let best = null, bd = Infinity;
    for (const [n, q] of cands.entries()) {
      if (isBlocked(q)) continue;
      const d = dist(from, q) + (n === 2 || n === 3 ? 60 : 0); // 尽量站在正前方或正后方
      if (d < bd && (d < 8 || findPath(from, q))) { best = q; bd = d; }
    }
    if (best) return best;
  }
  return null;
}
function visitSpot(i, h) {
  const sp = SPOTS[i], ls = SPOT_LINES[sp.id];
  spotActive = i; spotHit = h; spotT = 4;
  spotSeen[sp.id] = (spotSeen[sp.id] || 0) + 1;
  say(ls[(spotSeen[sp.id] - 1) % ls.length]);
  if (sp.id === 'chime') A.chime(); else A.soft();
}
let emotes = [];       // {who, kind, t}
let lines = [];        // Vivi 的台词队列 {text, t}
let fx = [];           // 小特效
let clock = 0;
let firstWork = true;
let hintStage = 0;
let keys = {};
let eveningT = 0;
let endingId = null;
let modal = null;
let hintTimer = 0;
let outroT = 0;         // 雨停前的收尾镜头
let viviAuto = false;   // 全员到家后 Vivi 自己走回屋
let remindLuna = false; // 选了“稍后提醒”
let edgeMarks = [];     // 屏幕外家人的边缘标记 {k, x, y}

// ———— 视口与镜头 ————
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
  canvas.style.width = vw + 'px'; canvas.style.height = vh + 'px';
  const fit = Math.min(vw / W, vh / H);
  const portrait = vw < vh * 0.9;
  // 竖屏：放大地图，镜头跟着 Vivi 左右移动
  const s = portrait ? Math.max(fit, Math.min(vh * 0.74 / H, vw * 2.4 / W)) : fit;
  const u = Math.max(0.62, Math.min(1.15, Math.min(vw / 1280, vh / 800)));
  view = { ...view, s, dpr, vw, vh, u, portrait };
  updateCam(0, true);
  positionBubbles();
}
window.addEventListener('resize', resize);
function camFocus() {
  if (scene === 'intro') return { x: DOOR.x + 60, y: DOOR.y };
  if (scene === 'rain' && Rn) return Rn.vivi;
  if (E) return E.vivi;
  return { x: W / 2, y: H / 2 };
}
function updateCam(dt, snap) {
  const f = camFocus();
  const k = snap ? 1 : Math.min(1, dt * 4);
  cam.x += (f.x - cam.x) * k; cam.y += (f.y - cam.y) * k;
  const { s, vw, vh } = view;
  const axis = (size, vsize, c) => (size * s <= vsize ? (vsize - size * s) / 2 : Math.min(0, Math.max(vsize - size * s, vsize / 2 - c * s)));
  view.ox = axis(W, vw, cam.x); view.oy = axis(H, vh, cam.y);
}
const toWorld = (cx, cy) => ({ x: (cx - view.ox) / view.s, y: (cy - view.oy) / view.s });
const toScreen = (p) => ({ x: p.x * view.s + view.ox, y: p.y * view.s + view.oy });

// ———— 实体 ————
function freshEntities() {
  const e = { vivi: { x: DOOR.x, y: DOOR.y + 20, path: [] } };
  for (const k of MEMBERS) e[k] = { ...ANCHORS[k], path: [] };
  return e;
}
function anchorFor(k) {
  if (k === 'momo' && S.momo.inGrove) return GROVE;
  if (k === 'niki') return MEADOW[S.niki.side];
  if (k === 'luna' && S.luna.atScreen) return { x: SCREEN.x + 70, y: SCREEN.y + 40 };
  return ANCHORS[k];
}
function moveTo(e, p, speedTag) { e.path = findPath(e, p) || []; e.speedTag = speedTag; }
function stepEntity(e, speed, dt) {
  let left = speed * dt;
  while (left > 0 && e.path && e.path.length) {
    const t = e.path[0], d = dist(e, t);
    if (d <= left) { e.x = t.x; e.y = t.y; e.path.shift(); left -= d; }
    else { e.x += (t.x - e.x) / d * left; e.y += (t.y - e.y) / d * left; left = 0; }
  }
}

// ———— 存档 ————
function save() {
  if (!S) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ S, vivi: { x: E.vivi.x, y: E.vivi.y }, firstWork })); } catch (_) {}
}
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw);
    if (!o || !validSave(o.S)) return { stale: true };
    return o;
  } catch (_) { return { stale: true }; }
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (_) {} }
function seenEndings() {
  try { const a = JSON.parse(localStorage.getItem(ENDINGS_KEY) || '[]'); return Array.isArray(a) ? a.filter((x) => ENDINGS[x]) : []; } catch (_) { return []; }
}
function recordEnding(id) {
  const a = seenEndings();
  if (!a.includes(id)) a.push(id);
  try { localStorage.setItem(ENDINGS_KEY, JSON.stringify(a)); } catch (_) {}
  return a;
}

// ———— 标题 ————
function showTitle() {
  scene = 'title';
  closeBubbles(); hideHint();
  const sv = loadSave();
  const stale = sv && sv.stale;
  if (stale) clearSave();
  const canContinue = sv && !sv.stale;
  ui.innerHTML = `
    <div class="title-card">
      <h1>山野家人</h1>
      <p class="sub">雨前回家</p>
      ${canContinue ? `<button class="btn primary" data-act="continue">继续这一天</button>` : ''}
      <button class="btn ${canContinue ? '' : 'primary'}" data-act="new">${canContinue ? '新的一天' : '开始'}</button>
      ${stale ? '<p class="note">存档来自旧版本，已重新开始</p>' : ''}
    </div>`;
  ui.querySelector('[data-act="new"]').onclick = () => { A.unlock(); clearSave(); startIntro(); };
  const c = ui.querySelector('[data-act="continue"]');
  if (c) c.onclick = () => { A.unlock(); resumeFrom(sv); };
}

function resumeFrom(sv) {
  S = sv.S; firstWork = sv.firstWork ?? true;
  E = freshEntities();
  E.vivi.x = sv.vivi.x; E.vivi.y = sv.vivi.y;
  for (const k of MEMBERS) Object.assign(E[k], anchorFor(k));
  ui.innerHTML = '';
  updateCam(0, true);
  if (S.phase === 'rain') { startEvening(true); return; }
  scene = 'day'; hintStage = 2; hideHint();
  if (S.luna.waiting) Object.assign(E.luna, { x: E.vivi.x + 60, y: E.vivi.y + 40 });
}

// ———— 开场：字幕一句一句来，点一下翻下一句 ————
const INTRO = [
  { at: 0, cap: '深秋，山里的家。' },
  { at: 2.8, cap: '天刚亮，象宝 Luna 就来窗下碰风铃。' },
  { at: 5.6, cap: '屋里的 Vivi 迷迷糊糊：“象宝……现在才几点啊……”' },
  { at: 8.6, cap: 'Vivi 答应过大家：今天一整天都在家。' },
  { at: 11.6, cap: '可论文的实验，今天之内也得跑完。' },
];
const INTRO_END = 14.6;
let introT = 0, introIdx = -1, introChimed = false, introLastTap = 0;
function startIntro() {
  S = createState(); E = freshEntities(); firstWork = true; endingId = null; Rn = null;
  lines = []; emotes = []; fx = []; busy = 0;
  ui.innerHTML = `<div class="intro-cap"><p class="cap"></p><span class="intro-skip">点一下继续</span></div>
    <button class="btn small intro-skipbtn" data-act="skip">跳过开场</button>`;
  ui.querySelector('[data-act="skip"]').onclick = (ev) => { ev.stopPropagation(); endIntro(); };
  scene = 'intro'; introT = 0; introIdx = -1; introChimed = false; introLastTap = 0;
  E.luna.x = INTRO_FROM.x; E.luna.y = INTRO_FROM.y;
  updateCam(0, true);
}
function advanceIntro() {
  if (clock - introLastTap < 0.35) return;
  introLastTap = clock;
  const next = INTRO.find((c) => c.at > introT + 0.05);
  if (next) introT = next.at; else endIntro();
}
function updateIntro(dt) {
  introT += dt;
  if (introT >= INTRO_END) { endIntro(); return; }
  let idx = 0;
  INTRO.forEach((c, i) => { if (introT >= c.at) idx = i; });
  if (idx !== introIdx) {
    introIdx = idx;
    const p = ui.querySelector('.cap');
    if (p) { p.textContent = INTRO[idx].cap; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); }
  }
  const sk = ui.querySelector('.intro-skip');
  if (sk) sk.classList.toggle('show', introT > 1.2);
  // Luna 走到窗下
  const tx = DOOR.x + 110, ty = DOOR.y + 48, l = E.luna;
  if (introT < 2.8) { const k = introT / 2.8; l.x = INTRO_FROM.x + (tx - INTRO_FROM.x) * k; l.y = INTRO_FROM.y + (ty - INTRO_FROM.y) * k; } else { l.x = tx; l.y = ty; }
  if (introT >= 2.8 && !introChimed) { introChimed = true; A.chime(); }
}
function endIntro() {
  if (scene !== 'intro') return;
  ui.innerHTML = '';
  E.luna.x = ANCHORS.luna.x; E.luna.y = ANCHORS.luna.y; E.luna.path = [];
  scene = 'day'; hintStage = 0;
  showHint(touchMode() ? '点地面走动，点家人看看它的心事' : '点地面走动（WASD 也行），点家人看看它的心事', 0);
  save();
}

// ———— 提示 ————
function showHint(text, seconds, top) {
  hint.textContent = text; hint.classList.add('show'); hint.classList.toggle('top', !!top);
  hint.style.top = top ? `${Math.round(100 * view.u) + 6}px` : '';
  hintTimer = seconds || 0;
}
function hideHint() { hint.classList.remove('show'); hintTimer = 0; }
const touchMode = () => matchMedia('(pointer: coarse)').matches;

// ———— 输入 ————
canvas.addEventListener('pointerdown', (ev) => {
  A.unlock();
  if (scene === 'intro') { advanceIntro(); return; }
  if (scene !== 'day' && scene !== 'rain') return;
  if (modal || (scene === 'rain' && outroT > 0)) return;
  const p = toWorld(ev.clientX, ev.clientY);
  const mark = edgeMarks.find((m) => Math.hypot(m.x - ev.clientX, m.y - ev.clientY) < 26);
  tapWorld(p, mark ? mark.k : pick(p));
});
function tapWorld(p, hit) {
  closeBubbles();
  if (scene === 'day') {
    if (hit) walkToTarget(hit);
    else if (!isBlocked(p)) { moveTo(E.vivi, p); pending = null; }
  } else {
    if (hit && hit !== 'house') { moveTo(Rn.vivi, approachPoint(Rn.m[hit])); pending = hit; }
    else if (!isBlocked(p)) { Rn.vivi.path = findPath(Rn.vivi, p) || []; pending = null; }
  }
  if (hintStage === 0) {
    hintStage = 1;
    setTimeout(() => { if (scene === 'day') showHint('家人头顶的小图标，是它现在想要的', 4); }, 2200);
  }
}

// ———— 地图 ————
const MAP = createMap({
  onTap: (p) => { if (scene === 'day' || scene === 'rain') tapWorld(p, pick(p)); },
  onGo: (k) => mapGo(k),
  getView: () => {
    const rain = scene === 'rain' || scene === 'ending';
    const ents = rain && Rn ? Rn.m : E;
    return { members: MEMBERS.map((k) => ({ k, x: ents[k].x, y: ents[k].y, mood: S.mood[k] })), vivi: rain && Rn ? Rn.vivi : E.vivi };
  },
});
function mapUsable() { return (scene === 'day' || (scene === 'rain' && outroT <= 0)) && !modal; }
function openMap() { if (!mapUsable()) return; A.unlock(); closeBubbles(); MAP.show(); }
mapBtn.onclick = (e) => { e.stopPropagation(); openMap(); };
function mapGo(k) {
  const multi = (sp) => { // 多处的设施（果树、竹丛、溪水、桥）走去离 Vivi 最近的那一处
    const v = scene === 'rain' ? Rn.vivi : E.vivi; let bh = 0, bd = Infinity;
    sp.hits.forEach((b, h) => { const d = dist(v, { x: b.x + b.w / 2, y: b.y + b.h / 2 }); if (d < bd) { bd = d; bh = h; } });
    return bh;
  };
  const i = SPOTS.findIndex((sp) => sp.id === k);
  if (scene === 'day') {
    if (i >= 0) walkToTarget(`spot:${i}:${multi(SPOTS[i])}`); else walkToTarget(k);
    return;
  }
  if (scene !== 'rain') return;
  closeBubbles();
  if (MEMBERS.includes(k)) { const e = Rn.m[k]; if (!e.home && Rn.carrying !== k) { moveTo(Rn.vivi, approachPoint(e)); pending = k; return; } }
  const q = k === 'house' || MEMBERS.includes(k) ? { x: DOOR.x, y: DOOR.y + 16 } : spotApproach(SPOTS[i].hits[multi(SPOTS[i])], Rn.vivi);
  if (q) { Rn.vivi.path = findPath(Rn.vivi, q) || []; pending = null; }
}

window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === 'Escape') { if (MAP.open) MAP.close(); closeBubbles(); pending = null; }
  if (e.key.toLowerCase() === 'm' && !e.repeat) { if (MAP.open) MAP.close(); else openMap(); }
  if ((e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') && scene === 'intro') advanceIntro();
});
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

function pick(p) {
  const list = scene === 'rain' ? MEMBERS.map((k) => [k, Rn.m[k]]) : MEMBERS.map((k) => [k, E[k]]);
  let best = null, bd = Infinity;
  const slack = 18 / Math.min(1, view.s); // 手机上点击范围放宽
  for (const [k, e] of list) {
    if (scene === 'rain' && (e.home || Rn.carrying === k)) continue;
    const d = dist(p, { x: e.x, y: e.y - R.COLORS.size[k] * 0.4 }), r = R.COLORS.size[k] + slack;
    if (d < r && d < bd) { best = k; bd = d; }
  }
  if (best) return best;
  if (scene === 'day') {
    // 点头顶的心事图标也算点到它
    for (const k of MEMBERS) { const e = E[k], top = e.y - R.COLORS.size[k] - 46; if (Math.abs(p.x - e.x) < 22 && p.y > top && p.y < e.y) return k; }
    if (S.luna.atScreen && Math.abs(p.x - SCREEN.x) < 24 && Math.abs(p.y - (SCREEN.y - 44)) < 24) return 'luna';
  }
  const spotAt = (pri) => { for (const [i, sp] of SPOTS.entries()) if (!!sp.pri === pri) for (const [h, b] of sp.hits.entries()) if (inRect(p, { x: b.x - 6, y: b.y - 6, w: b.w + 12, h: b.h + 12 })) return `spot:${i}:${h}`; return null; };
  if (scene === 'day') { const s = spotAt(true); if (s) return s; }
  if (scene === 'day' && ((Math.abs(p.x - DOOR.x) < 50 && p.y > DOOR.y - 100 && p.y < DOOR.y + 30) || inRect(p, HOUSE))) return 'house';
  if (scene === 'day') return spotAt(false);
  return null;
}
function approachPoint(e) {
  const cands = [[-46, 10], [46, 10], [0, 46], [0, -46], [-40, -30], [40, -30]];
  for (const [dx, dy] of cands) { const q = { x: e.x + dx, y: e.y + dy }; if (!isBlocked(q)) return q; }
  return { x: e.x, y: e.y + 40 };
}
function walkToTarget(who) {
  if (isSpot(who)) {
    const [, i, h] = who.split(':').map(Number), q = spotApproach(SPOTS[i].hits[h], E.vivi, SPOTS[i].stand, SPOTS[i].at);
    if (!q) return;
    if (dist(E.vivi, q) < 24) { E.vivi.path = []; pending = null; visitSpot(i, h); return; }
    moveTo(E.vivi, q); pending = who; return;
  }
  const here = who === 'house' ? DOOR : E[who];
  if (dist(E.vivi, here) < 80) {
    E.vivi.path = [];
    if (busy > 0) pending = who; else { pending = null; openBubbles(who); }
    return;
  }
  const target = who === 'house' ? { x: DOOR.x, y: DOOR.y + 22 } : approachPoint(E[who]);
  moveTo(E.vivi, target);
  pending = who;
}

// ———— 行动气泡 ————
function closeBubbles() { openFor = null; bubbleBox.innerHTML = ''; }
function openBubbles(who) {
  if (scene === 'day') {
    const ctxv = proximity();
    if (who === 'niki' && S.coco.following && ctxv.cocoNear.niki) { nikiFlee(); return; }
    const acts = available(S, who, ctxv);
    if (who === 'house' && S.work < WORK_NEEDED && !acts.includes('work')) say('来不及再跑一轮实验了……');
    if (!acts.length) return;
    openFor = who;
    bubbleBox.innerHTML = `<div class="chip">${NAMES[who]}</div><div class="row">${acts.map((a) => `<button class="bub${a === 'leave' ? ' quiet' : ''}" data-a="${a}">${ACTIONS[a].label}${costTag(a)}</button>`).join('')}</div>`;
    bubbleBox.querySelectorAll('button').forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); doAct(who, b.dataset.a); });
  } else {
    const opts = rainOptions(Rn, who);
    if (!opts.length) return;
    openFor = who;
    const label = { callHome: '回家啦', coax: '按住哄一哄', pickUp: '抱起来' };
    bubbleBox.innerHTML = `<div class="chip">${NAMES[who]}</div><div class="row">${opts.map((a) => `<button class="bub${a === 'coax' ? ' hold' : ''}" data-a="${a}"><span class="fill"></span>${label[a]}</button>`).join('')}</div>`;
    bubbleBox.querySelectorAll('button').forEach((b) => {
      const a = b.dataset.a;
      if (a === 'coax') {
        let t0 = 0, raf = 0;
        const stop = () => { cancelAnimationFrame(raf); b.querySelector('.fill').style.width = '0%'; t0 = 0; };
        b.onpointerdown = (ev) => { ev.preventDefault(); ev.stopPropagation(); t0 = performance.now();
          const tick = () => { const k = (performance.now() - t0) / (COAX_SECONDS * 1000);
            b.querySelector('.fill').style.width = Math.min(100, k * 100) + '%';
            if (k >= 1) { stop(); if (rainAct(Rn, who, 'coax')) { emote(who, 'heart'); A.soft(); } closeBubbles(); } else raf = requestAnimationFrame(tick); };
          raf = requestAnimationFrame(tick); };
        b.onpointerup = stop; b.onpointerleave = stop; b.onpointercancel = stop;
      } else b.onclick = (ev) => { ev.stopPropagation(); if (rainAct(Rn, who, a)) { emote(who, a === 'callHome' ? 'home' : 'heart'); A.soft(); } closeBubbles(); };
    });
  }
  positionBubbles();
}
function costTag(a) {
  const c = ACTIONS[a].cost;
  if (c === 'rest') return '';
  return c ? `<i>${c * 30}分钟</i>` : '';
}
function positionBubbles() {
  if (!openFor) return;
  const e = scene === 'rain' ? Rn.m[openFor] : (openFor === 'house' ? { x: DOOR.x, y: DOOR.y - 30 } : E[openFor]);
  if (!e) return;
  const p = toScreen({ x: e.x, y: e.y - (R.COLORS.size[openFor] || 20) - 30 });
  const w = bubbleBox.offsetWidth, h = bubbleBox.offsetHeight, pad = 6;
  const x = Math.min(view.vw - w / 2 - pad, Math.max(w / 2 + pad, p.x));
  const y = Math.min(view.vh - pad, Math.max(h + pad, p.y));
  bubbleBox.style.left = x + 'px'; bubbleBox.style.top = y + 'px';
}
function proximity() {
  return { cocoNear: { momo: dist(E.coco, E.momo) < 170, niki: dist(E.coco, E.niki) < 160 } };
}

function nikiFlee() {
  S.niki.side = 1 - S.niki.side;
  moveTo(E.niki, MEADOW[S.niki.side]);
  emote('niki', 'bang'); emote('coco', 'stick');
  say('Coco 太闹，Niki 躲开了……');
  A.soft();
  save();
}

// ———— 执行行动 ————
function doAct(who, action) {
  if (busy > 0) return;
  const before = S;
  const res = act(S, who, action, proximity());
  closeBubbles();
  if (res.events.some((e) => e.t === 'invalid')) return;
  S = res.state;
  let dur = 0;
  for (const ev of res.events) dur = Math.max(dur, playEvent(ev, who, action, before));
  busy = dur;
  if (remindLuna && !res.events.some((e) => e.t === 'lunaBell')) {
    remindLuna = false;
    setTimeout(() => { if (scene === 'day' && S.luna.atScreen && S.mood.luna !== 'happy') { say('对了，象宝还在屏幕那儿等我'); emote('luna', 'bell'); } }, (dur + 0.2) * 1000);
  }
  if (S.phase === 'rain') setTimeout(() => startEvening(false), (dur + 0.3) * 1000);
  save();
}

function playEvent(ev, who, action, before) {
  switch (ev.t) {
    case 'mood':
      if (ev.mood === 'happy') { emote(ev.who, 'heart'); A.happy(); }
      if (ev.mood === 'sulky') emote(ev.who, 'cloud');
      return 1;
    case 'work':
      say(firstWork ? '怎么又有三十七条跑失败了……' : (ev.work >= WORK_NEEDED ? '全部跑通了！' : `又跑通一批（${ev.work}/${WORK_NEEDED}）`));
      firstWork = false;
      return 1.2;
    case 'lunaBell':
      A.chime();
      say('象宝在按铃找我？');
      fx.push({ kind: 'bell', x: SCREEN.x, y: SCREEN.y - 40, t: 4 });
      moveTo(E.luna, anchorFor('luna'));
      if (ev.duringWork) setTimeout(() => showBellChoice(), 1500);
      return 0.5;
    case 'lunaIgnored':
      emote('luna', 'dots');
      moveTo(E.luna, ANCHORS.luna);
      return 0.5;
    case 'lunaWaiting':
      emote('luna', 'dots');
      say('象宝一直跟着我……');
      return 0.5;
    case 'anim': return playAnim(ev.who, ev.name);
    case 'close': return 0;
  }
  return 0;
}

function playAnim(who, name) {
  const e = E[who];
  switch (name) {
    case 'turnAway': emote('momo', 'cloud'); say('嘴硬……'); return 1;
    case 'runGrove': emote('momo', 'cloud'); moveTo(E.momo, GROVE); say('Momo！'); return 1.2;
    case 'squeezeIn': { const p = { x: E.vivi.x + 22, y: E.vivi.y + 8 }; E.momo.path = [p]; setTimeout(() => moveTo(E.momo, anchorFor('momo')), 1800); say('哎呀，挤进来了'); return 1.4; }
    case 'scootOver': { const p = { x: E.vivi.x + 24, y: E.vivi.y + 4 }; E.momo.path = [p]; setTimeout(() => moveTo(E.momo, anchorFor('momo')), 2000); return 1.6; }
    case 'trunk': say('象宝～'); fx.push({ kind: 'trunk', x: e.x, y: e.y, t: 1.2 }); if (!S.luna.atScreen) setTimeout(() => moveTo(E.luna, ANCHORS.luna), 1500); return 1.2;
    case 'flattened': say('啊，发型塌了……'); return 1;
    case 'proud': say('好帅的新发型！'); fx.push({ kind: 'sparkle', x: e.x, y: e.y - 20, t: 1.2 }); return 1;
    case 'apple': say('给，Brownie'); fx.push({ kind: 'apple', x: e.x, y: e.y - 6, t: 1.2 }); return 1;
    case 'comb': fx.push({ kind: 'comb', x: e.x, y: e.y, t: 1.2 }); return 1.2;
    case 'stick': fx.push({ kind: 'stick', x: E.vivi.x, y: E.vivi.y, t: 1.2 }); A.soft(); return 1.2;
    case 'sit': emote('coco', 'dots'); return 0.4;
    case 'wag': emote('coco', 'heart'); return 0.4;
    case 'bask': fx.push({ kind: 'sun', x: e.x, y: e.y, t: 1.2 }); return 1.2;
    case 'baskWork': fx.push({ kind: 'sun', x: e.x, y: e.y, t: 1.2 }); fx.push({ kind: 'laptop', x: E.vivi.x, y: E.vivi.y, t: 1.2 }); return 1.2;
    case 'work': fx.push({ kind: 'laptop', x: DOOR.x, y: DOOR.y - 50, t: 1.2 }); A.soft(); return 1.2;
    case 'hug': fx.push({ kind: 'hug', x: e.x, y: e.y, t: 1 }); return 0.9;
  }
  return 0.5;
}

function showBellChoice() {
  if (scene !== 'day' || !S.luna.atScreen) return;
  modal = true;
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="note-card"><div class="nc-head">象宝 Luna 按了「Vivi」</div>
    <div class="nc-row"><button class="btn primary" data-a="go">去找她</button><button class="btn" data-a="later">稍后提醒</button></div></div>`;
  ui.appendChild(m);
  m.querySelector('[data-a="go"]').onclick = () => { m.remove(); modal = null; walkToTarget('luna'); };
  m.querySelector('[data-a="later"]').onclick = () => { m.remove(); modal = null; remindLuna = true; say('等我五分钟啊……'); };
}

function emote(who, kind) { emotes.push({ who, kind, t: 1.8 }); }
function say(text) {
  if (lines.length && lines[lines.length - 1].text === text) return;
  lines.push({ text, t: LINE_SECONDS });
  if (lines.length > 2) lines.splice(0, lines.length - 2);
}

// ———— 傍晚与下雨 ————
function startEvening(resumed) {
  closeBubbles(); hideHint();
  scene = 'evening'; eveningT = 0;
  if (!resumed) save();
  A.rainStart();
}
function beginRain() {
  const pos = { vivi: { x: E.vivi.x, y: E.vivi.y } };
  for (const k of MEMBERS) pos[k] = { x: E[k].x, y: E[k].y };
  Rn = createRain(S, pos);
  scene = 'rain'; outroT = 0; viviAuto = false;
  say('下雨了！大家快回家！');
  showHint('下雨了：把还在外面的家人带回屋檐下（门口暖光处）', 7, true);
}
function finishRain() {
  const n = homeCount(Rn);
  endingId = ending(S, n);
  scene = 'ending';
  closeBubbles(); hideHint();
  A.rainStop();
  clearSave();
  showEnding(n);
}

const ENDINGS = {
  stay: { title: '明天也在家', lines: ['雨下了一整夜，屋里很暖。', '天亮时，Luna 走到窗下，抬起鼻子——', '又轻轻放下了。今天不用敲风铃。'] },
  leave: { title: '明天还得下山', lines: ['雨下了一整夜，屋里很暖。', '实验没跑完。天亮时，Vivi 背上电脑包。', 'Luna 碰了碰风铃。“很快回来。”'] },
  busy: { title: '论文赶完了', lines: ['雨下了一整夜，屋里很暖。', '论文终于跑完了。可今天，还有家人没顾上。', '天亮时，Luna 又来窗下碰风铃——', '这一次，Vivi 先推开了门。'] },
  search: { title: '雨里的寻找', lines: ['Vivi 提着灯回到雨里，', '把还在外面的家人一个个找了回来。', '火塘边，大家的毛慢慢烤干了。'] },
};
function showEnding(n) {
  const e = ENDINGS[endingId];
  const extra = endingId === 'search' ? (S.work >= WORK_NEEDED ? '论文也赶完了。明天，一整天都在家。' : '论文没赶完。不过今晚，谁也不用再等了。') : '';
  const missed = endingId === 'busy' || endingId === 'leave' ? unattended(S).map((k) => NAMES[k].split(' · ')[0]) : [];
  const total = Object.keys(ENDINGS).length;
  const seen = recordEnding(endingId);
  ui.innerHTML = `<div class="ending">
    <canvas id="endcv" width="1280" height="600"></canvas>
    <h2>${e.title}</h2>
    ${e.lines.map((l) => `<p>${l}</p>`).join('')}${extra ? `<p>${extra}</p>` : ''}
    ${missed.length ? `<p class="missed">今天没顾上：${missed.join('、')}</p>` : ''}
    <p class="collect">已看到的结局 ${seen.length}/${total}${seen.length < total ? ' · 换个做法，这一天也许会有别的结局' : ' · 全部看到啦'}</p>
    <button class="btn primary" data-act="again">再过一次这一天</button></div>`;
  drawEndingCard(document.getElementById('endcv'));
  ui.querySelector('[data-act="again"]').onclick = () => { clearSave(); S = null; showTitle(); };
}
function drawEndingCard(cv) {
  const c = cv.getContext('2d');
  c.scale(2, 2);
  c.fillStyle = '#f6ecd8'; c.fillRect(0, 0, 640, 300);
  c.fillStyle = 'rgba(255,214,140,0.5)'; c.beginPath(); c.arc(320, 170, 150, 0, 7); c.fill();
  const order = ['luna', 'momo', 'niki', 'coco', 'tony', 'morning', 'brownie'];
  const icon = { trunk: 'heart', squeeze: 'heart', sit: 'heart', comb: 'comb', hug: 'heart', stick: 'stick', apple: 'apple', praise: 'sparkle', bask: 'sun', baskWork: 'laptop' };
  order.forEach((k, i) => {
    const x = 80 + i * 80, y = 200;
    R.drawMember(c, k, { x, y }, 0, { mood: S.mood[k] });
    const how = S.did[k];
    if (how) R.drawEmote(c, x, y - R.COLORS.size[k] - 30, icon[how] || 'heart');
  });
  R.drawVivi(c, { x: 320, y: 110 }, 0);
}

// ———— 主循环 ————
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now; clock += dt;
  mapBtn.classList.toggle('show', mapUsable());
  if (MAP.open) { // 看地图时游戏暂停（下雨的倒计时也停）
    if (!mapUsable()) MAP.close(); else { MAP.draw(clock); requestAnimationFrame(frame); return; }
  }
  if (spotT > 0) { spotT -= dt; if (spotT <= 0) spotActive = -1; }
  update(dt); draw();
  requestAnimationFrame(frame);
}
function update(dt) {
  busy = Math.max(0, busy - dt);
  emotes = emotes.filter((m) => (m.t -= dt) > 0);
  if (lines.length && (lines[0].t -= dt) <= 0) lines.shift();
  fx = fx.filter((f) => (f.t -= dt) > 0);
  if (hintTimer > 0 && (hintTimer -= dt) <= 0) hideHint();
  if (scene === 'intro') updateIntro(dt);
  else if (scene === 'day') updateDay(dt);
  else if (scene === 'evening') { eveningT += dt; if (eveningT > 2.6) beginRain(); }
  else if (scene === 'rain') updateRain(dt);
  updateCam(dt, false);
  positionBubbles();
}
function keyMove(e, dt, speed) {
  let dx = 0, dy = 0;
  if (keys.w || keys.arrowup) dy -= 1; if (keys.s || keys.arrowdown) dy += 1;
  if (keys.a || keys.arrowleft) dx -= 1; if (keys.d || keys.arrowright) dx += 1;
  if (!dx && !dy) return false;
  const l = Math.hypot(dx, dy), n = { x: e.x + dx / l * speed * dt, y: e.y + dy / l * speed * dt };
  if (!isBlocked(n)) { e.x = n.x; e.y = n.y; } else if (!isBlocked({ x: n.x, y: e.y })) e.x = n.x; else if (!isBlocked({ x: e.x, y: n.y })) e.y = n.y;
  e.path = []; pending = null; closeBubbles();
  return true;
}
function updateDay(dt) {
  if (!modal) keyMove(E.vivi, dt, VIVI_SPEED);
  stepEntity(E.vivi, VIVI_SPEED, dt);
  if (pending && !E.vivi.path.length && busy <= 0) {
    const who = pending; pending = null;
    if (isSpot(who)) { const [, i, h] = who.split(':').map(Number); visitSpot(i, h); }
    else { const target = who === 'house' ? DOOR : E[who];
    if (dist(E.vivi, target) < 90) openBubbles(who); }
  }
  // 家人移动
  for (const k of MEMBERS) {
    const e = E[k];
    if (k === 'coco' && S.coco.following) {
      const t = { x: E.vivi.x - 36, y: E.vivi.y + 22 };
      if (dist(e, t) > 50 && (!e.path.length || dist(e.path[e.path.length - 1], t) > 60)) moveTo(e, t);
      stepEntity(e, 270, dt); continue;
    }
    if (k === 'luna' && S.luna.waiting) {
      const t = { x: E.vivi.x + 70, y: E.vivi.y + 30 };
      if (dist(e, t) > 90 && (!e.path.length || dist(e.path[e.path.length - 1], t) > 80)) moveTo(e, isBlocked(t) ? E.vivi : t);
      stepEntity(e, 140, dt); continue;
    }
    stepEntity(e, SPEED[k] * 1.4, dt);
    if (!e.path.length && dist(e, anchorFor(k)) > 4 && busy <= 0 && openFor !== k) moveTo(e, anchorFor(k));
  }
  // Niki 远远看见跟来的 Coco 就挪开
  if (S.coco.following && dist(E.vivi, E.niki) < 130 && dist(E.coco, E.niki) < 170 && !E.niki.path.length && openFor !== 'niki') nikiFlee();
}
function updateRain(dt) {
  if (outroT > 0) { outroT -= dt; if (outroT <= 0) finishRain(); return; }
  if (keyMove(Rn.vivi, dt, Rn.carrying ? 120 : 200)) pending = null;
  rainUpdate(Rn, dt);
  if (pending && !Rn.vivi.path.length) { const who = pending; pending = null; openBubbles(who); }
  if (openFor && !rainOptions(Rn, openFor).length) closeBubbles();
  const allIn = MEMBERS.every((k) => Rn.m[k].home);
  if (allIn && !viviAuto && !Rn.done && !inRect(Rn.vivi, HOME)) {
    // 家人都到了，Vivi 自己也走回屋檐下
    viviAuto = true; pending = null; closeBubbles();
    Rn.vivi.path = findPath(Rn.vivi, { x: DOOR.x, y: DOOR.y + 16 }) || [];
    say('大家都到家了，我也回屋！');
  }
  if (Rn.done) {
    closeBubbles(); hideHint();
    outroT = allIn ? 3.5 : 2.2;
    say(allIn ? '都回来了。' : '天黑了……还有家人在外面。');
  }
}

// ———— 绘制 ————
function skyTint() {
  if (scene === 'intro') return `rgba(70,90,130,${0.42 * (1 - Math.min(1, introT / INTRO_END)) + 0.06})`;
  if (scene === 'evening') return `rgba(80,100,130,${Math.min(0.35, eveningT * 0.14)})`;
  if (scene === 'rain') return `rgba(70,90,125,${0.35 + Math.min(0.3, Rn.t / RAIN_SECONDS * 0.3)})`;
  if (scene === 'ending') return 'rgba(52,66,102,0.62)';
  if (!S) return null;
  const k = S.slot / DAY_SLOTS;
  return k > 0.6 ? `rgba(240,170,90,${(k - 0.6) * 0.35})` : null;
}
function workCue() {
  return scene === 'day' && S.work < WORK_NEEDED && openFor !== 'house' && available(S, 'house', proximity()).includes('work');
}
function draw() {
  const { s, ox, oy, dpr } = view;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#e4d6b8'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr);
  const vx0 = -ox / s, vy0 = -oy / s, vx1 = (canvas.width / dpr - ox) / s, vy1 = (canvas.height / dpr - oy) / s;
  if (vx0 < 0 || vy0 < 0 || vx1 > W || vy1 > H) R.drawSurround(ctx, vx0 - 2, vy0 - 2, vx1 + 2, vy1 + 2);
  if (scene === 'title' || !E) { R.drawWorld(ctx, clock, 'rgba(246,236,216,0.35)'); return; }
  R.drawWorld(ctx, clock, null);
  R.drawSpots(ctx, clock, scene === 'day' ? spotActive : -1, spotHit, spotT);
  const night = (scene === 'rain' || scene === 'ending') && Rn;
  const ents = night ? Rn.m : E;
  const vivi = night ? Rn.vivi : E.vivi;
  // 排序按 y
  const list = MEMBERS.map((k) => [k, ents[k]]);
  list.push(['vivi', vivi]);
  const sortY = (e) => (e.rider ? ents[e.rider].y + 1 : e.y);
  list.sort((a, b) => sortY(a[1]) - sortY(b[1]));
  for (const [k, e] of list) {
    if (scene === 'intro' && k !== 'luna' && (k !== 'vivi' || introT < 8.6)) continue;
    if (k === 'vivi') { R.drawVivi(ctx, e, clock, scene === 'rain' && Rn.carrying); continue; }
    const mood = S.mood[k];
    R.drawMember(ctx, k, e, clock, { mood, sulky: scene === 'day' && mood === 'sulky' });
  }
  // 心事气泡（白天，常驻但小）
  if (scene === 'day') {
    const need = { luna: 'vivi', momo: null, niki: 'comb', coco: 'stick', tony: 'sparkle', morning: 'sun', brownie: 'apple' };
    for (const k of MEMBERS) {
      if (S.mood[k] !== 'calm' || openFor === k || !need[k]) continue;
      if (emotes.some((m) => m.who === k)) continue;
      const e = E[k];
      R.drawEmote(ctx, e.x, e.y - R.COLORS.size[k] - 24, need[k], 0.9);
    }
    if (S.luna.atScreen && S.mood.luna !== 'happy') R.drawEmote(ctx, SCREEN.x, SCREEN.y - 44, 'bell', 0.5 + 0.5 * Math.abs(Math.sin(clock * 3)));
    if (workCue()) {
      const allDone = MEMBERS.every((k) => S.mood[k] === 'happy');
      R.drawEmote(ctx, DOOR.x, DOOR.y - 78, 'laptop', allDone ? 0.6 + 0.4 * Math.abs(Math.sin(clock * 2.5)) : 0.8);
    }
  }
  if (scene === 'rain') {
    for (const k of MEMBERS) {
      const e = Rn.m[k];
      if (e.home || e.follow || Rn.carrying === k || e.rider) continue;
      if (['call', 'hide', 'carry'].includes(e.mode)) R.drawEmote(ctx, e.x, e.y - R.COLORS.size[k] - 24, e.mode === 'hide' ? 'cloud' : 'home', 0.9);
    }
  }
  for (const m of emotes) { const e = scene === 'rain' ? Rn.m[m.who] : E[m.who]; if (e) R.drawEmote(ctx, e.x, e.y - (R.COLORS.size[m.who] || 16) - 26 - (1.8 - m.t) * 6, m.kind, Math.min(1, m.t * 2)); }
  for (const f of fx) R.drawIcon(ctx, { trunk: 'heart', sparkle: 'sparkle', apple: 'apple', comb: 'comb', stick: 'stick', sun: 'sun', laptop: 'laptop', hug: 'heart', bell: 'bell' }[f.kind], f.x + 18, f.y - 30 - (1.4 - f.t) * 10, 1.3);
  // 天色
  const sky = skyTint();
  const bx0 = Math.min(0, vx0 - 2), by0 = Math.min(0, vy0 - 2), bx1 = Math.max(W, vx1 + 2), by1 = Math.max(H, vy1 + 2);
  if (sky) { ctx.fillStyle = sky; ctx.fillRect(bx0, by0, bx1 - bx0, by1 - by0); }
  if (scene === 'rain' || scene === 'evening' || night) drawRain(by0 < 0 || by1 > H);
  if (night) { ctx.fillStyle = scene === 'ending' ? 'rgba(255,214,140,0.38)' : 'rgba(255,214,140,0.28)'; ctx.fillRect(HOME.x, HOME.y, HOME.w, HOME.h); }
  if (scene === 'intro') drawIntro();
  // 屏幕空间：台词与 HUD
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (lines.length && scene !== 'intro' && scene !== 'ending') drawLine(vivi, lines[0]);
  drawHud();
  drawEdgeMarks();
}
function drawLine(v, l) {
  const fs = Math.round(15 * Math.max(0.95, view.u));
  ctx.save(); ctx.font = `${fs}px "PingFang SC","Microsoft YaHei",sans-serif`;
  const p = toScreen({ x: v.x, y: v.y + 14 });
  const w = ctx.measureText(l.text).width + fs * 1.6, h = fs * 2;
  // 站在工坊北边看时，台词放到头顶，别挡住工坊
  const wsb = scene === 'day' && spotActive >= 0 ? SPOTS[spotActive].hits[spotHit] : null;
  const above = wsb && v.y < wsb.y + wsb.h / 2;
  const x = Math.min(view.vw - w - 8, Math.max(8, p.x - w / 2));
  const y = above ? Math.max(8, toScreen({ x: v.x, y: v.y - 52 }).y - h) : Math.min(view.vh - h - 60, p.y + 8);
  ctx.globalAlpha = Math.min(1, l.t * 3, (LINE_SECONDS - l.t) * 6 + 0.2);
  ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = R.COLORS.ink; ctx.lineWidth = 1.5;
  R.roundRect(ctx, x, y, w, h, h / 2.4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = R.COLORS.ink; ctx.textBaseline = 'middle'; ctx.fillText(l.text, x + fs * 0.8, y + h / 2 + 1);
  ctx.restore();
}
let drops = Array.from({ length: 140 }, (_, i) => ({ x: (i * 97) % W, y: (i * 53) % H, l: 10 + (i % 7) * 2 }));
function drawRain(bands) {
  const k = scene === 'evening' ? Math.min(1, eveningT / 2.6) * 0.5 : 0.5 + Math.min(0.5, Rn.t / RAIN_SECONDS);
  ctx.save(); ctx.strokeStyle = `rgba(220,232,245,${0.5 * k})`; ctx.lineWidth = 1.5;
  const n = Math.floor(drops.length * k);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const d = drops[i]; d.y += 14; d.x -= 3; if (d.y > H) { d.y = -20; d.x = (d.x + 413) % W; } if (d.x < 0) d.x += W;
    ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3, d.y + d.l);
    // 竖屏时地图上下的山林也下雨
    if (bands) { ctx.moveTo(d.x, d.y - H); ctx.lineTo(d.x - 3, d.y - H + d.l); ctx.moveTo(d.x, d.y + H); ctx.lineTo(d.x - 3, d.y + H + d.l); }
  }
  ctx.stroke();
  ctx.restore();
}
function drawIntro() {
  // 清晨：Luna 在窗下碰风铃，屋里的 Vivi 嘟囔
  if (introT > 2.8 && introT < 5.8) R.drawEmote(ctx, DOOR.x + 90, DOOR.y - 44, 'bell', 1);
  if (introT > 5.6 && introT < 8.8) {
    ctx.save(); ctx.font = '18px "PingFang SC","Microsoft YaHei",sans-serif';
    const t = '象宝……现在才几点啊……'; const w = ctx.measureText(t).width + 28;
    ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = R.COLORS.ink; ctx.lineWidth = 1.5;
    R.roundRect(ctx, DOOR.x - w / 2, HOUSE.y + 8, w, 36, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = R.COLORS.ink; ctx.textBaseline = 'middle'; ctx.fillText(t, DOOR.x - w / 2 + 14, HOUSE.y + 26); ctx.restore();
  }
}
// 竖屏时镜头外的家人：在屏幕边缘画一个小头像，点它就走过去
function drawEdgeMarks() {
  edgeMarks = [];
  if ((scene !== 'day' && scene !== 'rain') || (scene === 'rain' && outroT > 0)) return;
  const { vw, vh, dpr, u } = view;
  const ents = scene === 'rain' ? Rn.m : E;
  const top = 100 * u + 8, bottom = vh - (scene === 'rain' ? 80 * u + 8 : 56), r = 19;
  for (const k of MEMBERS) {
    const e = ents[k];
    if (scene === 'rain' ? (e.home || e.follow || Rn.carrying === k || e.rider) : S.mood[k] === 'happy') continue;
    const p = toScreen(e);
    if (p.x > 8 && p.x < vw - 8 && p.y > 8 && p.y < vh - 8) continue;
    const x = Math.min(vw - r - 6, Math.max(r + 6, p.x)), y = Math.min(bottom - r, Math.max(top + r, p.y - 10));
    edgeMarks.push({ k, x, y });
    const a = Math.atan2(p.y - y, p.x - x);
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(255,250,240,0.95)'; ctx.strokeStyle = R.COLORS.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9));
    ctx.lineTo(x + Math.cos(a + 0.5) * (r - 2), y + Math.sin(a + 0.5) * (r - 2));
    ctx.lineTo(x + Math.cos(a - 0.5) * (r - 2), y + Math.sin(a - 0.5) * (r - 2)); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r - 1, 0, Math.PI * 2); ctx.clip();
    const sc = Math.min(0.9, 15 / R.COLORS.size[k]);
    ctx.translate(x, y + 7); ctx.scale(sc, sc);
    R.drawMember(ctx, k, { x: 0, y: 0 }, clock, { mood: S.mood[k] });
    ctx.restore();
  }
}
function panel(x, y, w, h) {
  ctx.fillStyle = 'rgba(255,250,240,0.92)'; ctx.strokeStyle = R.COLORS.ink; ctx.lineWidth = 2;
  R.roundRect(ctx, x, y, w, h, 16); ctx.fill(); ctx.stroke();
}
function drawHud() {
  if (!S || scene === 'intro' || scene === 'ending' || scene === 'title') return;
  const { u, vw, vh, dpr } = view;
  const UW = vw / u, UH = vh / u;
  ctx.save(); ctx.setTransform(u * dpr, 0, 0, u * dpr, 0, 0);
  // 日晷：太阳从左走到右，右边是傍晚的雨云
  ctx.save(); ctx.translate(70, 62);
  panel(-58, -48, 116, 84);
  ctx.strokeStyle = '#d8c3a0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 4, 38, Math.PI, 0); ctx.stroke();
  const k = scene === 'day' ? S.slot / DAY_SLOTS : 1;
  const a = Math.PI + k * Math.PI;
  R.drawIcon(ctx, 'cloud', 38, 4, 0.85);
  R.drawIcon(ctx, 'sun', Math.cos(a) * 38, 4 + Math.sin(a) * 38, 0.85);
  ctx.fillStyle = R.COLORS.ink; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(scene === 'day' ? slotTime(S.slot) : '17:00', 0, 8);
  ctx.font = '12px "PingFang SC","Microsoft YaHei",sans-serif'; ctx.globalAlpha = 0.8;
  ctx.fillText('17:00 会下雨', 0, 28);
  ctx.restore();
  // 实验进度
  ctx.save(); ctx.translate(UW - 80, 62);
  panel(-68, -48, 136, 84);
  R.drawIcon(ctx, 'laptop', -42, -14, 1.4);
  for (let i = 0; i < WORK_NEEDED; i++) {
    ctx.fillStyle = i < S.work ? '#4f7a62' : '#e1d6c2';
    ctx.save(); ctx.translate(-14 + i * 18, -14); ctx.rotate(-0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, 5, 10, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = R.COLORS.ink; ctx.textAlign = 'center';
  ctx.font = '13px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(`论文实验 ${S.work}/${WORK_NEEDED}`, 0, 24);
  ctx.restore();
  // 雨中：谁到家了 + 剩余时间
  if (scene === 'rain') {
    const n = MEMBERS.length, gap = 50;
    ctx.save(); ctx.translate(UW / 2 - (n - 1) * gap / 2, UH - 40);
    panel(-30, -32, (n - 1) * gap + 60, 58);
    MEMBERS.forEach((m, i) => {
      const sz = R.COLORS.size[m], sc = Math.min(1, 17 / sz);
      ctx.save(); ctx.globalAlpha = Rn.m[m].home ? 1 : 0.3;
      ctx.translate(i * gap, 6); ctx.scale(sc, sc);
      R.drawMember(ctx, m, { x: 0, y: 0 }, 0, {});
      ctx.restore();
    });
    ctx.restore();
    const left = Math.max(0, 1 - Rn.t / RAIN_SECONDS);
    ctx.save(); ctx.strokeStyle = '#e1d6c2'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(UW / 2 - 110, 28); ctx.lineTo(UW / 2 + 130, 28); ctx.stroke();
    ctx.strokeStyle = '#4f7a62'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(UW / 2 - 110, 28); ctx.lineTo(UW / 2 - 110 + 240 * left, 28); ctx.stroke();
    R.drawIcon(ctx, 'cloud', UW / 2 - 132, 28, 1);
    ctx.restore();
  }
  ctx.restore();
}

// ———— 调试只读接口（端到端验证用，不改状态） ————
window.__game = {
  get scene() { return scene; }, get state() { return S && JSON.parse(JSON.stringify(S)); },
  get busy() { return busy; }, get openFor() { return openFor; }, get endingId() { return endingId; },
  pos(k) { const src = scene === 'rain' ? (k === 'vivi' ? Rn.vivi : Rn.m[k]) : (k === 'vivi' ? E.vivi : k === 'house' ? { x: DOOR.x, y: DOOR.y - 30 } : E[k]); return src && toScreen(src); },
  rain() { return Rn && { t: Rn.t, home: MEMBERS.filter((k) => Rn.m[k].home), plan: Rn.plan, carrying: Rn.carrying }; },
  get lastRain() { return this.rain(); },
  toScreen(x, y) { return toScreen({ x, y }); },
  get edgeMarks() { return edgeMarks.map((m) => ({ ...m })); },
  get mapOpen() { return MAP.open; }, get pending() { return pending; },
  mapPos(x, y) { return MAP.toScreen(x, y); },
  get spot() { return { active: spotActive >= 0 ? SPOTS[spotActive].id : null, hit: spotHit, t: spotT, seen: { ...spotSeen } }; },
  spots() { return SPOTS.map((sp) => ({ id: sp.id, name: sp.name, n: sp.hits.length })); },
  spotPos(id, h = 0) { const b = SPOTS.find((sp) => sp.id === id).hits[h]; return toScreen({ x: b.x + b.w / 2, y: b.y + b.h / 2 }); },
};

resize();
showTitle();
requestAnimationFrame(frame);
