// 全部用 WebAudio 现场合成，不加载音频文件
let ac = null, muted = false, rainNode = null;
export function unlock() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { ac = null; } }
  if (ac && ac.state === 'suspended') ac.resume();
}
export function setMuted(m) { muted = m; if (rainNode) rainNode.gain.gain.value = m ? 0 : 0.08; }
export const isMuted = () => muted;
function tone(freq, dur, type = 'sine', vol = 0.12, delay = 0) {
  if (!ac || muted) return;
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
}
export function chime() { [1568, 2093, 1760, 2349].forEach((f, i) => tone(f, 1.6, 'sine', 0.06, i * 0.12)); }
export function happy() { tone(660, 0.25, 'triangle', 0.08); tone(880, 0.35, 'triangle', 0.07, 0.1); }
export function soft() { tone(520, 0.15, 'sine', 0.06); }
export function rainStart() {
  if (!ac || rainNode) return;
  const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
  const g = ac.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(muted ? 0 : 0.08, ac.currentTime + 3);
  src.connect(f).connect(g).connect(ac.destination); src.start();
  rainNode = { src, gain: g };
}
export function rainStop() { if (rainNode) { try { rainNode.src.stop(ac.currentTime + 1.5); } catch (_) {} rainNode = null; } }
