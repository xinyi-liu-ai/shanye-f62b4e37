// 白天的规则结算：纯逻辑，不碰画面，便于回归测试。
export const SAVE_VERSION = 1;
export const DAY_SLOTS = 16;          // 09:00–17:00，每段 30 分钟
export const WORK_NEEDED = 4;
export const LUNA_EVENT_SLOTS = [2, 8]; // 10:00、13:00
export const LUNA_GRACE = 2;          // 按铃之后 2 个时段内没去找她，算冷落一次

export const MEMBERS = ['luna', 'momo', 'niki', 'coco', 'tony', 'morning', 'brownie'];

export const ACTIONS = {
  hug:      { label: '抱抱', cost: 1 },
  trunk:    { label: '抱鼻子', cost: 1 },
  sit:      { label: '坐一会儿', cost: 2 },
  apple:    { label: '给苹果', cost: 1 },
  comb:     { label: '梳毛', cost: 2 },
  stick:    { label: '扔树枝', cost: 2 },
  stay:     { label: '在这儿等我', cost: 0 },
  come:     { label: '一起走', cost: 0 },
  praise:   { label: '夸夸', cost: 1 },
  bask:     { label: '陪晒太阳', cost: 2 },
  baskWork: { label: '带电脑陪晒', cost: 2 },
  work:     { label: '跑实验', cost: 2 },
  rest:     { label: '等傍晚', cost: 'rest' },
  leave:    { label: '不打扰', cost: 0 },
};

export function slotTime(slot) {
  const m = 9 * 60 + slot * 30;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function createState() {
  const mood = {};
  for (const k of MEMBERS) mood[k] = 'calm';
  mood.momo = 'sulky';
  return {
    v: SAVE_VERSION,
    phase: 'day',
    slot: 0,
    work: 0,
    mood,
    luna: { atScreen: false, pendingUntil: null, ignores: 0, waiting: false },
    momo: { hugTries: 0, inGrove: false },
    coco: { following: true },
    niki: { side: 0 },
    did: {},            // 每个家人今天被怎样陪过（结局卡用）
    log: [],
  };
}

const clone = (s) => JSON.parse(JSON.stringify(s));

// ctx: { cocoNear: { momo: bool, niki: bool } } —— 由画面层根据位置算好传入
export function available(s, who, ctx = {}) {
  if (s.phase !== 'day') return [];
  const left = DAY_SLOTS - s.slot;
  return availableRaw(s, who, ctx).filter((a) => ACTIONS[a].cost === 'rest' || ACTIONS[a].cost <= left);
}

function availableRaw(s, who, ctx) {
  if (who === 'house') {
    const a = [];
    if (s.work < WORK_NEEDED) a.push('work');
    a.push('rest');
    return a;
  }
  if (who === 'niki' && s.coco.following && ctx.cocoNear?.niki) return []; // 她先躲开了
  switch (who) {
    case 'luna': return ['trunk', 'leave'];
    case 'momo': return ['hug', 'sit', 'leave'];
    case 'brownie': return ['apple', 'hug', 'leave'];
    case 'niki': return ['comb', 'hug', 'leave'];
    case 'coco': return ['hug', 'stick', s.coco.following ? 'stay' : 'come', 'leave'];
    case 'tony': return ['praise', 'hug', 'leave'];
    case 'morning': {
      const a = ['bask'];
      if (s.work < WORK_NEEDED) a.push('baskWork');
      a.push('leave');
      return a;
    }
  }
  return [];
}

// 返回 { state, events }；events 是给画面层播的反馈
export function act(s0, who, action, ctx = {}) {
  const s = clone(s0);
  const ev = [];
  if (s.phase !== 'day') return { state: s0, events: [] };
  if (!available(s0, who, ctx).includes(action)) return { state: s0, events: [{ t: 'invalid', who, action }] };
  const def = ACTIONS[action];
  const set = (k, m) => { if (s.mood[k] !== m) { s.mood[k] = m; ev.push({ t: 'mood', who: k, mood: m }); } };
  const mark = (k, how) => { if (!s.did[k]) s.did[k] = how; };

  switch (`${who}:${action}`) {
    case 'luna:trunk':
      if (s.mood.luna !== 'happy') { set('luna', 'happy'); mark('luna', 'trunk'); }
      s.luna.waiting = false; s.luna.atScreen = false; s.luna.pendingUntil = null;
      ev.push({ t: 'anim', who: 'luna', name: 'trunk' });
      break;
    case 'momo:hug':
      if (s.mood.momo === 'happy') { ev.push({ t: 'anim', who: 'momo', name: 'hug' }); break; }
      s.momo.hugTries++;
      if (s.momo.hugTries >= 2 && !s.momo.inGrove) {
        s.momo.inGrove = true;
        ev.push({ t: 'anim', who: 'momo', name: 'runGrove' });
      } else ev.push({ t: 'anim', who: 'momo', name: 'turnAway' });
      break;
    case 'momo:sit':
      if (s.mood.momo !== 'happy') { set('momo', 'happy'); mark('momo', 'sit'); }
      ev.push({ t: 'anim', who: 'momo', name: 'scootOver' });
      break;
    case 'coco:hug':
      if (s.mood.momo === 'sulky' && ctx.cocoNear?.momo) {
        set('momo', 'happy'); mark('momo', 'squeeze');
        ev.push({ t: 'anim', who: 'momo', name: 'squeezeIn' });
      }
      if (s.mood.coco !== 'happy') { set('coco', 'happy'); mark('coco', 'hug'); }
      ev.push({ t: 'anim', who: 'coco', name: 'hug' });
      break;
    case 'coco:stick':
      if (s.mood.coco !== 'happy') { set('coco', 'happy'); mark('coco', 'stick'); }
      ev.push({ t: 'anim', who: 'coco', name: 'stick' });
      break;
    case 'coco:stay': s.coco.following = false; ev.push({ t: 'anim', who: 'coco', name: 'sit' }); break;
    case 'coco:come': s.coco.following = true; ev.push({ t: 'anim', who: 'coco', name: 'wag' }); break;
    case 'brownie:apple':
      if (s.mood.brownie !== 'happy') { set('brownie', 'happy'); mark('brownie', 'apple'); }
      ev.push({ t: 'anim', who: 'brownie', name: 'apple' });
      break;
    case 'niki:comb':
      if (s.mood.niki !== 'happy') { set('niki', 'happy'); mark('niki', 'comb'); }
      ev.push({ t: 'anim', who: 'niki', name: 'comb' });
      break;
    case 'tony:praise':
      if (s.mood.tony !== 'happy') { set('tony', 'happy'); mark('tony', 'praise'); }
      ev.push({ t: 'anim', who: 'tony', name: 'proud' });
      break;
    case 'tony:hug':
      if (s.mood.tony !== 'happy') { set('tony', 'sulky'); ev.push({ t: 'anim', who: 'tony', name: 'flattened' }); }
      else ev.push({ t: 'anim', who: 'tony', name: 'hug' });
      break;
    case 'morning:bask':
      if (s.mood.morning !== 'happy') { set('morning', 'happy'); mark('morning', 'bask'); }
      ev.push({ t: 'anim', who: 'morning', name: 'bask' });
      break;
    case 'morning:baskWork':
      if (s.mood.morning !== 'happy') { set('morning', 'happy'); mark('morning', 'baskWork'); }
      s.work = Math.min(WORK_NEEDED, s.work + 1);
      ev.push({ t: 'anim', who: 'morning', name: 'baskWork' }, { t: 'work', work: s.work });
      break;
    case 'house:work':
      s.work = Math.min(WORK_NEEDED, s.work + 1);
      ev.push({ t: 'anim', who: 'house', name: 'work' }, { t: 'work', work: s.work });
      break;
    case 'house:rest':
      break;
    default:
      if (action === 'hug') ev.push({ t: 'anim', who, name: 'hug' });
      if (action === 'leave') ev.push({ t: 'close', who });
  }

  const cost = def.cost === 'rest' ? DAY_SLOTS - s.slot : def.cost;
  s.log.push(`${slotTime(s.slot)} ${who}:${action}`);
  if (cost > 0) advance(s, cost, ev, { workingWhenEvent: action === 'work' });
  return { state: s, events: ev };
}

// 时段推进；在原地修改 s
export function advance(s, n, ev = [], opts = {}) {
  for (let i = 0; i < n && s.slot < DAY_SLOTS; i++) {
    s.slot++;
    // 冷落判定
    if (s.luna.pendingUntil !== null && s.slot >= s.luna.pendingUntil) {
      s.luna.pendingUntil = null;
      s.luna.atScreen = false;
      if (s.mood.luna !== 'happy') {
        s.luna.ignores++;
        ev.push({ t: 'lunaIgnored', ignores: s.luna.ignores });
        if (s.luna.ignores >= 2 && !s.luna.waiting) {
          s.luna.waiting = true;
          ev.push({ t: 'lunaWaiting' });
        }
      }
    }
    // Luna 按铃
    if (LUNA_EVENT_SLOTS.includes(s.slot) && s.mood.luna !== 'happy' && !s.luna.waiting) {
      s.luna.atScreen = true;
      s.luna.pendingUntil = s.slot + LUNA_GRACE;
      ev.push({ t: 'lunaBell', duringWork: !!opts.workingWhenEvent });
    }
  }
  if (s.slot >= DAY_SLOTS) toEvening(s, ev);
  return ev;
}

function toEvening(s, ev) {
  if (s.phase !== 'day') return;
  if (s.luna.waiting && s.mood.luna !== 'happy') { s.mood.luna = 'sulky'; }
  s.phase = 'rain';
  ev.push({ t: 'evening' });
}

// 下雨时每个家人的回家方式
export function rainPlan(s) {
  const m = s.mood;
  const plan = {};
  plan.coco = 'self';
  plan.morning = m.morning === 'happy' ? 'already' : 'carry';
  plan.luna = m.luna === 'happy' ? 'self' : 'call';
  if (m.momo === 'happy') plan.momo = m.luna === 'happy' ? 'ride' : 'self';
  else plan.momo = m.momo === 'sulky' ? 'hide' : 'call';
  for (const k of ['niki', 'tony', 'brownie']) plan[k] = m[k] === 'happy' ? 'self' : m[k] === 'sulky' ? 'hide' : 'call';
  return plan;
}

// 今天没被陪到的家人（17:00 时不是 happy）。Coco 不计入：她怎样都开心，只是锦上添花。
export function unattended(s) {
  return MEMBERS.filter((k) => k !== 'coco' && s.mood[k] !== 'happy');
}

export function ending(s, homeCount) {
  if (homeCount < MEMBERS.length) return 'search';
  if (s.work < WORK_NEEDED) return 'leave';
  return unattended(s).length ? 'busy' : 'stay';
}

export function validSave(obj) {
  return !!obj && obj.v === SAVE_VERSION && typeof obj.slot === 'number' && obj.mood && MEMBERS.every((k) => obj.mood[k]);
}
