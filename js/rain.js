// 傍晚下雨回家：实时模拟（不依赖画面，可单测）
import { MEMBERS, rainPlan } from './rules.js';
import { HOME, HOME_SPOTS, HIDE, inRect, dist, findPath } from './world.js';

export const RAIN_SECONDS = 80;
export const COAX_SECONDS = 1.5;
export const SPEED = { vivi: 200, luna: 75, momo: 85, niki: 80, coco: 230, tony: 95, morning: 40, brownie: 90 };
export const CARRY_FACTOR = 0.6;

export function createRain(dayState, pos) {
  const plan = rainPlan(dayState);
  const R = { t: 0, plan, vivi: { ...pos.vivi, path: [] }, carrying: null, m: {}, done: false };
  for (const k of MEMBERS) {
    const p = pos[k];
    const e = { x: p.x, y: p.y, path: [], mode: plan[k], home: false, follow: false, rider: null };
    R.m[k] = e;
  }
  for (const k of MEMBERS) {
    const e = R.m[k], mode = e.mode;
    if (mode === 'already') { Object.assign(e, HOME_SPOTS[k]); e.home = true; }
    else if (mode === 'self') goHome(e, k);
    else if (mode === 'ride') { e.rider = 'luna'; }
    else if (mode === 'hide') e.path = findPath(e, HIDE[k]) || [];
  }
  return R;
}

function goHome(e, k) { e.path = findPath(e, HOME_SPOTS[k]) || [{ ...HOME_SPOTS[k] }]; e.mode = 'walkingHome'; }

function step(e, speed, dt) {
  let left = speed * dt;
  while (left > 0 && e.path.length) {
    const t = e.path[0], d = dist(e, t);
    if (d <= left) { e.x = t.x; e.y = t.y; e.path.shift(); left -= d; }
    else { e.x += (t.x - e.x) / d * left; e.y += (t.y - e.y) / d * left; left = 0; }
  }
}

// Vivi 能对某个家人做什么（下雨时）
export function rainOptions(R, k) {
  const e = R.m[k];
  if (e.home || e.follow || R.carrying === k) return [];
  if (dist(R.vivi, e) > 80) return [];
  if (e.mode === 'call') return ['callHome'];
  if (e.mode === 'hide') return ['coax'];
  if (e.mode === 'carry' && !R.carrying) return ['pickUp'];
  return [];
}

export function rainAct(R, k, action) {
  const e = R.m[k];
  if (!rainOptions(R, k).includes(action)) return false;
  if (action === 'callHome') goHome(e, k);
  if (action === 'coax') { e.follow = true; e.mode = 'following'; e.path = []; }
  if (action === 'pickUp') { R.carrying = k; e.mode = 'carried'; }
  return true;
}

export function rainUpdate(R, dt) {
  if (R.done) return;
  R.t += dt;
  const carrySlow = R.carrying ? CARRY_FACTOR : 1;
  step(R.vivi, SPEED.vivi * carrySlow, dt);
  const viviHome = inRect(R.vivi, HOME);
  // 抱着的放下
  if (R.carrying && viviHome) {
    const e = R.m[R.carrying];
    Object.assign(e, HOME_SPOTS[R.carrying]); e.home = true; e.mode = 'home'; R.carrying = null;
  }
  let followIdx = 0;
  for (const k of MEMBERS) {
    const e = R.m[k];
    if (e.home) continue;
    if (e.mode === 'carried') { e.x = R.vivi.x; e.y = R.vivi.y - 18; continue; }
    if (e.rider) { const l = R.m[e.rider]; e.x = l.x; e.y = l.y - 22; if (l.home) e.home = true; continue; } // 到家了也还骑在 Luna 背上
    if (e.follow) {
      followIdx++;
      if (viviHome || inRect(e, HOME)) { e.follow = false; goHome(e, k); }
      else {
        const target = { x: R.vivi.x - 30 * followIdx, y: R.vivi.y + 26 };
        const d = dist(e, target);
        if (d > 24) { e.path = [target]; step(e, Math.max(SPEED.vivi * 0.95, SPEED[k]), dt); }
      }
      continue;
    }
    step(e, SPEED[k], dt);
    if (e.mode === 'walkingHome' && !e.path.length) { e.home = true; e.mode = 'home'; }
  }
  const allHome = MEMBERS.every((k) => R.m[k].home);
  if ((allHome && viviHome) || R.t >= RAIN_SECONDS) R.done = true;
}

export const homeCount = (R) => MEMBERS.filter((k) => R.m[k].home).length;
