// 地图：照作者的《Vivi 山居修行基地 · 总平面图》排版——标题、指北针、比例尺、五圈分区、分区面积表和功能分区明细。
// 地图上实时显示家人和 Vivi 的位置；点地图上的地方或右边的名字，Vivi 就走过去。打开地图时游戏暂停。
import { W, H, ECO, BOUNDARY } from './world.js';
import * as R from './render-art.js';

const INK = '#5c4a3c';
// 五圈分区（面积照总平面图）。颜色避开红色和黑色。
export const ZONES = [
  { n: 1, name: '人居静修区', ring: '第一环', area: 700, col: '#7f9f5e', tag: [250, 40],
    poly: [[160, 22], [430, 12], [870, 12], [1150, 44], [1150, 196], [930, 200], [780, 238], [560, 318], [380, 300], [250, 196], [170, 150]],
    items: [['主屋', 110, 'house'], ['温泉小庭', 40, 'spring'], ['观星台', 60, 'star'], ['青石练功坪', 120, 'stone'], ['静竹林及步道', 370, 'grove']] },
  { n: 2, name: '动物共生核心区', ring: '第二环', area: 1400, col: '#d99a4e', tag: [300, 452],
    poly: [[40, 300], [170, 160], [380, 310], [560, 330], [780, 248], [940, 210], [1256, 200], [1256, 548], [880, 548], [780, 560], [700, 548], [470, 590], [300, 600], [40, 580]],
    items: [['中央共享生命庭院', 350, 'tree'], ['Luna 象居', 250, 'luna'], ['Momo 熊猫居', 180, 'momo'], ['Niki 羊驼庭院', 90, 'niki'],
      ['Tony 野猪坡地', 120, 'tony'], ['Coco 前檐区', 50, 'coco'], ['Morning 龟庭', 60, 'morning'], ['公共丰容活动区', 300, 'play']] },
  { n: 3, name: '农植生态区', ring: '第三环', area: 1500, col: '#5f9a5a', tag: [112, 580],
    poly: [[40, 590], [300, 606], [470, 598], [700, 556], [870, 560], [870, 790], [150, 790], [40, 650]],
    items: [['菜园区', 350, 'veg'], ['瓜果棚区', 250, 'trellis'], ['果木林区', 450, 'orchard'], ['草药圃', 150, 'herb'], ['温室', 0, 'glass'],
      ['堆肥缓冲区', 120, 'compost'], ['山泉蓄水池', 180, 'pond']] },
  { n: 4, name: '工坊设备区', ring: '第四环', area: 700, col: '#7f8cc0', tag: [906, 552],
    poly: [[880, 560], [1146, 560], [1146, 652], [1108, 652], [1108, 790], [910, 790], [880, 740]],
    items: [['3D 打印工坊', 180, 'ws0'], ['造纸风干棚', 120, 'ws1'], ['竹编木工区', 80, 'ws2'], ['仓储库', 150, 'ws3'], ['地下设备层', 120, 'under'], ['摩托停车棚', 50, 'moto']] },
  { n: 5, name: '生态处理区', ring: '第五环', area: 500, col: '#4f9c98', tag: [1190, 462],
    poly: [[1148, 486], [1260, 486], [1252, 786], [1110, 786], [1110, 658], [1148, 658]],
    items: [['干式厕所', 25, 'toilet'], ['粪便处理区（分级）', 200, 'bins'], ['渗尿导流汇集区', 75, 'collect'], ['三级湿地净化带', 200, 'eco']] },
];

export function createMap({ onTap, onGo, getView }) {
  const root = document.createElement('div');
  root.id = 'map'; root.className = 'map';
  root.innerHTML = `
    <div class="map-card" role="dialog" aria-label="山居地图">
      <div class="map-head">
        <div><h2>Vivi山居修行基地<span>｜总平面图</span></h2>
        <p>总占地面积 4800㎡ ｜ 地势：西北高 → 东南低</p></div>
        <button class="map-close" aria-label="关上地图">关上</button>
      </div>
      <div class="map-body">
        <div class="map-canvas"><canvas></canvas></div>
        <aside class="map-side">
          <div class="map-box"><h3>分区面积总览</h3>
            ${ZONES.map((z) => `<div class="zrow"><b style="background:${z.col}">${z.n}</b><span>${z.name}（${z.ring}）</span><i>${z.area}㎡</i></div>`).join('')}
            <div class="zrow total"><span>合计</span><i>4800㎡</i></div>
          </div>
          <div class="map-box"><h3>功能分区明细 <small>点名字，Vivi 就走过去</small></h3>
            ${ZONES.map((z) => `<div class="zgroup"><div class="zname"><b style="background:${z.col}">${z.n}</b>${z.name}</div>
              <div class="zitems">${z.items.map(([t, a, k]) => `<button data-go="${k}">${t}${a ? `<i>${a}㎡</i>` : ''}</button>`).join('')}</div></div>`).join('')}
          </div>
          <div class="map-box legend"><h3>图例</h3>
            <div class="lrow"><span class="lv"></span>Vivi 现在的位置</div>
            <div class="lrow"><span class="lm"></span>家人现在的位置（头像）</div>
          </div>
        </aside>
      </div>
    </div>`;
  document.body.appendChild(root);
  const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
  const wrap = root.querySelector('.map-canvas');
  let open = false, fit = { s: 1, ox: 0, oy: 0, dpr: 1, w: 0, h: 0 };

  function close() { open = false; root.classList.remove('show'); }
  root.querySelector('.map-close').onclick = (e) => { e.stopPropagation(); close(); };
  root.addEventListener('pointerdown', (e) => { if (e.target === root) close(); });
  root.querySelectorAll('[data-go]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); close(); onGo(b.dataset.go); });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const p = { x: (e.clientX - r.left - fit.ox) / fit.s, y: (e.clientY - r.top - fit.oy) / fit.s };
    if (p.x < 0 || p.y < 0 || p.x > W || p.y > H) return;
    close(); onTap(p);
  });

  function layout() {
    const r = wrap.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w !== fit.w || h !== fit.h || dpr !== fit.dpr) {
      canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    }
    const s = Math.min(w / W, h / H);
    fit = { s, ox: (w - W * s) / 2, oy: (h - H * s) / 2, dpr, w, h };
  }

  function draw(t) {
    if (!open) return;
    layout();
    const { s, ox, oy, dpr, w, h } = fit;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#f3ead6'; ctx.fillRect(0, 0, w, h);
    ctx.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr);
    if (ox > 1 || oy > 1) R.drawSurround(ctx, -ox / s - 2, -oy / s - 2, (w - ox) / s + 2, (h - oy) / s + 2);
    R.drawWorld(ctx, t, null);
    // 五圈分区：淡淡的底色 + 实线描边
    for (const z of ZONES) {
      ctx.beginPath(); z.poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
      ctx.globalAlpha = 0.14; ctx.fillStyle = z.col; ctx.fill();
      ctx.globalAlpha = 0.85; ctx.strokeStyle = z.col; ctx.lineWidth = 3 / Math.max(0.5, s); ctx.stroke(); ctx.globalAlpha = 1;
    }
    // 基地边界
    ctx.beginPath(); BOUNDARY.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.strokeStyle = 'rgba(200,145,63,0.9)'; ctx.lineWidth = 2.4 / Math.max(0.5, s); ctx.stroke();
    // 以下按屏幕像素画（字和头像大小不随地图缩放）
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sc = (x, y) => ({ x: ox + x * s, y: oy + y * s });
    const fs = Math.max(9, Math.min(14, 20 * s)), k = Math.max(0.5, Math.min(1, s / 0.6)); // 小地图上字和图标一起缩小
    ctx.font = `bold ${fs}px "PingFang SC","Microsoft YaHei",sans-serif`; ctx.textBaseline = 'middle';
    for (const z of ZONES) {
      const p = sc(z.tag[0], z.tag[1]), tw = ctx.measureText(z.name).width, bw = fs + 6;
      const x0 = Math.min(w - (bw + tw + 16), Math.max(2, p.x - (bw + tw + 10) / 2));
      ctx.fillStyle = 'rgba(255,250,240,0.92)'; R.roundRect(ctx, x0, p.y - bw / 2 - 2, bw + tw + 14, bw + 4, 6); ctx.fill();
      ctx.strokeStyle = z.col; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = z.col; R.roundRect(ctx, x0 + 2, p.y - bw / 2, bw, bw, 4); ctx.fill();
      ctx.fillStyle = '#fffaf0'; ctx.textAlign = 'center'; ctx.fillText(String(z.n), x0 + 2 + bw / 2, p.y + 1);
      ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(z.name, x0 + bw + 8, p.y + 1);
    }
    // 指北针和比例尺（左上角山林里）
    ctx.save(); ctx.translate(ox + 8 + 26 * k, oy + 64 * k + 30 * s); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(255,250,240,0.85)'; ctx.beginPath(); ctx.arc(0, 4, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(6, 8); ctx.lineTo(0, 4); ctx.lineTo(-6, 8); ctx.closePath(); ctx.fill();
    ctx.font = `bold 11px "PingFang SC","Microsoft YaHei",sans-serif`; ctx.textAlign = 'center'; ctx.fillText('N', 0, 18); ctx.restore();
    // 比例尺：地图宽约 80 米，20 米一段
    const m20 = (W / 80) * 20 * s, bx = ox + 12, by = oy + H * s - 8 - 8 * k;
    ctx.fillStyle = 'rgba(255,250,240,0.85)'; R.roundRect(ctx, bx - 6, by - 6 - 12 * k, m20 + 18 + 12 * k, 12 + 14 * k, 6); ctx.fill();
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#fffaf0' : INK; ctx.fillRect(bx + i * m20 / 4, by - 4, m20 / 4, 5); }
    ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(bx, by - 4, m20, 5);
    ctx.fillStyle = INK; ctx.font = `${Math.round(8 + 2 * k)}px "PingFang SC","Microsoft YaHei",sans-serif`; ctx.textAlign = 'left';
    ctx.fillText('0', bx - 2, by - 10); ctx.fillText('20m', bx + m20 - 6, by - 10);
    // 家人和 Vivi 的位置
    const v = getView();
    const r = Math.max(11, Math.min(17, 26 * s));
    for (const m of v.members) {
      const p = sc(m.x, m.y);
      ctx.save();
      ctx.fillStyle = 'rgba(255,250,240,0.96)'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x, p.y, r - 1, 0, Math.PI * 2); ctx.clip();
      const k = Math.min(0.9, (r * 0.8) / R.COLORS.size[m.k]);
      ctx.translate(p.x, p.y + r * 0.36); ctx.scale(k, k);
      R.drawMember(ctx, m.k, { x: 0, y: 0 }, t, { mood: m.mood });
      ctx.restore();
    }
    const vp = sc(v.vivi.x, v.vivi.y);
    ctx.save();
    ctx.fillStyle = 'rgba(242,196,109,0.35)'; ctx.beginPath(); ctx.arc(vp.x, vp.y, r + 6 + Math.sin(t * 4) * 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#c8913f'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(vp.x, vp.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(vp.x, vp.y, r - 1, 0, Math.PI * 2); ctx.clip();
    const kv = (r * 1.5) / 44; ctx.translate(vp.x, vp.y + r * 0.62); ctx.scale(kv, kv);
    R.drawVivi(ctx, { x: 0, y: 0 }, t, null);
    ctx.restore();
  }

  return {
    get open() { return open; },
    show() { open = true; root.classList.add('show'); layout(); },
    close,
    draw,
    toScreen(x, y) { const r = canvas.getBoundingClientRect(); return { x: r.left + fit.ox + x * fit.s, y: r.top + fit.oy + y * fit.s }; },
  };
}
