/* Tiny chiptune synth. All tunes are original; nothing is sampled. */
(() => {
'use strict';
const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
/* "o4 l8 c e g+ r c4" -> [[midi|null, beats]] */
function mml(src) {
  let oct = 4, len = 8; const out = [];
  for (const tk of src.trim().split(/\s+/)) {
    let m;
    if ((m = tk.match(/^o(\d)$/))) oct = +m[1];
    else if ((m = tk.match(/^l(\d+)$/))) len = +m[1];
    else if (tk === '>') oct++;
    else if (tk === '<') oct--;
    else if ((m = tk.match(/^([a-gr])([+-]?)(\d*)(\.?)$/))) {
      const n = m[1] === 'r' ? null : 12 * (oct + 1) + NOTE[m[1]] + (m[2] === '+' ? 1 : m[2] === '-' ? -1 : 0);
      out.push([n, 4 / (+m[3] || len) * (m[4] ? 1.5 : 1)]);
    }
  }
  return out;
}
const TUNES = {
  field: { bpm: 132, lead: 'o5 l8 g4 e c d e f4 e d e4 c < a > c4 r4 g4 e c d e a4 g e f4 d < b > c4 r4', bass: 'o3 l4 c g c g f > c < f > c < a > e < a > e < g > d < g > d <' },
  town: { bpm: 104, lead: 'o5 l8 e4 g4 f e d4 c4 e4 d2 d4 f4 e d c4 < b4 > d4 c2', bass: 'o3 l4 c e g e < g b > d < b > < g b > d < b > c e g e' },
  battle: { bpm: 176, lead: 'o4 l8 a a > c < a > d < a > e d c < b a g+ a4 r4 a a > c < a > d < a > f e d c < b > c < b4 g+4', bass: 'o2 l8 a > a < a > a < a > a < a > a < f > f < f > f < e > e < e > e < a > a < a > a < f > f < f > f < d > d < d > d < e > e < e > e <' },
  boss: { bpm: 152, lead: 'o4 l8 e e f e r e b- a e e f e > d4 c+4 < e e f e r e b- a g f e d+ e4 r4', bass: 'o2 l8 e e e e e e f f e e e e b- b- a a e e e e e e f f c c < b b > e e e e' },
  race: { bpm: 184, lead: 'o5 l8 e r e d e g r4 a r a g a b r4 e r e d e g a b > c < b a g f+ d4.', bass: 'o3 l8 e e e e g g g g a a a a b b b b e e e e g g g g a a a a b b b b' },
  spooky: { bpm: 84, lead: 'o4 l8 b4 r > c < b4 r4 f+4 r g f+4 r4 b > c d c < b4 r4', bass: 'o2 l2 b > c < b a+ b b' },
  sad: { bpm: 76, lead: 'o5 l8 e4 d c < b4 > c4 d4 c < b a2 > c4 < b a g4 a4 b4 g+4 a2', bass: 'o3 l2 a e d a f g e a' },
  space: { bpm: 90, lead: 'o5 l4 c e- g b- a- g f d', bass: 'o3 l2 c a- f g' },
  puzzle: { bpm: 120, lead: 'o5 l8 c e g e d f a f e g > c < g f d < b4 > c e g e a g f e d4 g4 c4 r4', bass: 'o3 l4 c c d d e e g g c c f f g g c c' },
  shop: { bpm: 126, lead: 'o5 l8 c c e g a g e4 f f a > c d c < a4 g g b > d f d < b4 > c4 e4 c4 r4', bass: 'o3 l4 c g c g f > c < f > c < g > d < g > d < c g c g' },
  fanfare: { bpm: 150, once: true, lead: 'o5 l8 c c c c4. < a-4. b-4. > c < b- > c2', bass: 'o3 l4 c c a- b- > c2' },
  win: { bpm: 160, once: true, lead: 'o5 l8 g a b > d4 < b > d2', bass: 'o3 l4 g d g g' },
  lose: { bpm: 90, once: true, lead: 'o4 l8 e d+ d c+ c2', bass: 'o3 l4 c < b- a- g' },
  item: { bpm: 170, once: true, lead: 'o5 l8 c e g > c4 < g > c2', bass: 'o3 l4 c g c c' },
};
const FX = {
  blip: ['square', 620, 620, .025, .05], cursor: ['square', 880, 880, .035, .1], ok: ['square', 700, 1050, .07, .12], cancel: ['square', 500, 320, .08, .12],
  jump: ['square', 260, 700, .16, .12], coin: ['square', 1000, 1500, .14, .12], hit: ['noise', 900, 200, .14, .32], slash: ['noise', 5000, 1200, .1, .2],
  boom: ['noise', 500, 40, .7, .5], miss: ['sine', 700, 380, .14, .2], bad: ['square', 160, 90, .35, .2], fall: ['sine', 900, 120, 1.1, .2],
  door: ['noise', 300, 90, .3, .3], shot: ['square', 1400, 260, .09, .1], step: ['noise', 260, 120, .035, .12], warp: ['sine', 300, 1800, .5, .18],
  zap: ['sawtooth', 1200, 80, .3, .16], heal: ['sine', 600, 1300, .4, .2], magic: ['triangle', 500, 1700, .5, .25], bump: ['square', 130, 90, .07, .18],
  cat: ['sawtooth', 700, 480, .3, .1], beep: ['square', 1000, 1000, .12, .12], bell: ['sine', 1560, 1540, .6, .2], cry: ['sawtooth', 300, 90, .5, .2],
};
class Sound {
  constructor() { this.on = true; this.ac = null; this.tune = null; this.rate = 1; }
  unlock() {
    if (!this.ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      this.ac = new A(); this.out = this.ac.createGain(); this.out.gain.value = this.on ? .5 : 0; this.out.connect(this.ac.destination);
      const n = this.ac.createBuffer(1, this.ac.sampleRate, this.ac.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = n; this.timer = setInterval(() => this.pump(), 50);
    }
    if (this.ac.state === 'suspended') this.ac.resume();
  }
  toggle(on) { this.on = on; if (this.out) this.out.gain.value = on ? .5 : 0; if (!on) window.speechSynthesis?.cancel(); }
  hush(quiet) { if (this.out) this.out.gain.value = quiet || !this.on ? 0 : .5; }
  sfx(name) {
    const f = FX[name]; if (!f || !this.ac || !this.on) return;
    const [type, f0, f1, dur, vol] = f, ac = this.ac, now = ac.currentTime, g = ac.createGain();
    let src, freq;
    if (type === 'noise') { src = ac.createBufferSource(); src.buffer = this.noise; src.loop = true; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; src.connect(lp); lp.connect(g); freq = lp.frequency; }
    else { src = ac.createOscillator(); src.type = type; src.connect(g); freq = src.frequency; }
    freq.setValueAtTime(f0, now); freq.exponentialRampToValueAtTime(Math.max(20, f1), now + dur);
    g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(.001, now + dur);
    g.connect(this.out); src.start(now); src.stop(now + dur + .02);
  }
  bgm(name, { rate = 1 } = {}) {
    this.rate = rate;
    if (!name) { this.tune = null; this.silence(); return; }
    if (this.tune?.name === name && !TUNES[name].once) return;
    this.silence();
    const t = TUNES[name]; this.tune = { name, ...t, tracks: [[mml(t.lead), 'square', .055], [mml(t.bass), 'triangle', .16]].map(([notes, wave, vol]) => ({ notes, wave, vol, i: 0, at: 0 })) };
  }
  silence() { for (const o of this.live || []) try { o.stop(); } catch {} this.live = []; }
  pump() {
    const t = this.tune, ac = this.ac; if (!t || !ac || ac.state !== 'running' || this.stuck) return;
    for (const tr of t.tracks) {
      if (tr.at < ac.currentTime) tr.at = ac.currentTime + .05;
      while (tr.at < ac.currentTime + .16) {
        if (tr.i >= tr.notes.length) { if (t.once) { tr.at = Infinity; break; } tr.i = 0; }
        const [n, beats] = tr.notes[tr.i++], dur = beats * 60 / t.bpm / this.rate;
        if (n !== null) this.tone(tr.wave, 440 * 2 ** ((n - 69) / 12) * (this.detune || 1), tr.at, dur * .92, tr.vol);
        tr.at += dur;
      }
    }
  }
  tone(wave, freq, at, dur, vol) {
    const ac = this.ac, o = ac.createOscillator(), g = ac.createGain();
    o.type = wave; o.frequency.value = freq; g.gain.setValueAtTime(vol, at); g.gain.setValueAtTime(vol, at + dur * .7); g.gain.linearRampToValueAtTime(0, at + dur);
    o.connect(g); g.connect(this.out); o.start(at); o.stop(at + dur + .01);
    this.live = (this.live || []).filter(x => x.ends > ac.currentTime); o.ends = at + dur; this.live.push(o);
  }
  /* The infamous frozen-console drone: the last sound buffer looping forever. */
  drone() {
    if (!this.ac) return; this.tune = null; this.silence();
    const o = this.ac.createOscillator(), o2 = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = 'square'; o.frequency.value = 233; o2.type = 'square'; o2.frequency.value = 29; g.gain.value = .05; o.connect(g); o2.connect(g); g.connect(this.out); o.start(); o2.start();
    this.droning = [o, o2];
  }
  stop() { for (const o of this.droning || []) try { o.stop(); } catch {} this.droning = null; this.detune = 1; this.tune = null; this.silence(); window.speechSynthesis?.cancel(); }
}
window.KL.Sound = Sound;
})();
