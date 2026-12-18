// The Snow Queen: painted poses stacked in one box, cross-faded per action.
// Every pose shares the same canvas (feet on one baseline, body centred), so a
// swap never jumps. Motion between and on top of poses is CSS + Web Animations:
// breathing, sway, hops, a glowing staff crystal and particle bursts.
import idle from '../assets/queen/idle.webp';
import bow from '../assets/queen/bow.webp';
import epic from '../assets/queen/epic.webp';
import cheer from '../assets/queen/cheer.webp';
import raise from '../assets/queen/raise.webp';
import swirl from '../assets/queen/swirl.webp';
import point from '../assets/queen/point.webp';
import tap from '../assets/queen/tap.webp';
import hum from '../assets/queen/hum.webp';
import twirl from '../assets/queen/twirl.webp';
import blow from '../assets/queen/blow.webp';
import flake from '../assets/queen/flake.webp';
import wave from '../assets/queen/wave.webp';
import look from '../assets/queen/look.webp';
import { fxOn } from './fx.js';

// Rendered action clips (motion-queen/, HyperFrames). The 640×600 clip holds her
// 352×528 box at its bottom right, so effects can fly out toward the board.
/* global __QFX_BASE__ */
const QFX_BASE = typeof __QFX_BASE__ !== 'undefined' ? __QFX_BASE__ : './assets/queen-fx/';
const FRONT = new Set(['epic', 'bonus', 'bigWin']);

const ABORT = Symbol('abort');
const rand = (a, b) => a + Math.random() * (b - a);

// Box is 440×660. `orb` is the staff crystal in each pose (null when it is
// hidden in a swirl or out of hand), used for the glow and for particles.
const POSES = {
  idle: { src: idle, orb: [87, 145] },
  bow: { src: bow, orb: [64, 50] },
  epic: { src: epic, orb: [182, 78] },
  cheer: { src: cheer, orb: [142, 58] },
  raise: { src: raise, orb: [176, 80] },
  swirl: { src: swirl, orb: [78, 180] },
  point: { src: point, orb: [98, 162] },
  tap: { src: tap, orb: [65, 124] },
  hum: { src: hum, orb: [55, 110] },
  twirl: { src: twirl, orb: null },
  blow: { src: blow, orb: [382, 145] },
  flake: { src: flake, orb: [72, 146] },
  wave: { src: wave, orb: [54, 106] },
  look: { src: look, orb: [85, 135] },
};
const MOUTH = [214, 214], WAVE_HAND = [340, 120], FLAKE_HAND = [362, 160], FOOT = [86, 600], HEART = [220, 300];

const FLAKE = `<svg viewBox="0 0 20 20"><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 1v18M2.2 5.5l15.6 9M2.2 14.5l15.6-9"/></g></svg>`;
const COLORS = ['#ffffff', '#bae6fd', '#c4b5fd', '#f5d0fe', '#a5f3fc'];

export class Character {
  constructor(host) {
    host.innerHTML = `
      <div class="q-aura"></div>
      <div class="q-shadow"></div>
      <div class="q-body">
        <div class="q-breathe">
          ${Object.entries(POSES).map(([k, p]) => `<img class="q-pose" data-pose="${k}" src="${p.src}" alt="" draggable="false" decoding="async">`).join('')}
        </div>
        <i class="q-glow"></i>
      </div>
      <div class="qfx"></div>`;
    this.host = host;
    this.body = host.querySelector('.q-body');
    this.shadow = host.querySelector('.q-shadow');
    this.aura = host.querySelector('.q-aura');
    this.glow = host.querySelector('.q-glow');
    this.fx = host.querySelector('.qfx');
    this.imgs = Object.fromEntries([...host.querySelectorAll('.q-pose')].map((el) => [el.dataset.pose, el]));
    this.token = 0;
    this.anims = new Set();
    this.reacting = false;
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.pose('idle');
    if (fxOn) this.initClips();
    this.ambient();
    this.idle();
  }

  // ---------------------------------------------------------------- rendered clips
  // Every action has its own clip; the idle clip loops between them. The painted
  // poses above stay underneath as the fallback if a clip can't play.
  initClips() {
    const box = document.createElement('div');
    box.className = 'q-clips';
    this.host.append(box);
    this.clips = {};
    for (const name of ['idle', ...Object.keys(IDLE), ...Object.keys(REACTIONS)]) {
      const v = document.createElement('video');
      v.src = `${QFX_BASE}${name}.webm`;
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.className = 'qclip';
      v.setAttribute('aria-hidden', 'true');
      v.addEventListener('error', () => { v.dataset.broken = '1'; });
      box.append(v);
      this.clips[name] = v;
    }
    const idle = this.clips.idle;
    idle.loop = true;
    idle.addEventListener('playing', () => { idle.classList.add('on'); this.host.classList.add('clipmode'); }, { once: true });
    idle.play().catch(() => {});
  }
  usable(name) {
    const v = this.clips?.[name];
    return v && !v.dataset.broken && this.host.classList.contains('clipmode') && v.readyState >= 2;
  }
  async playClip(name) {
    const v = this.clips[name], idle = this.clips.idle, tok = this.token;
    if (FRONT.has(name)) this.host.classList.add('front');
    v.currentTime = 0;
    try { await v.play(); } catch { throw ABORT; }
    v.classList.add('on');
    idle.classList.remove('on');
    await new Promise((res, rej) => {
      const done = () => { clearInterval(watch); v.onended = null; res(); };
      v.onended = done;
      // Interrupted by another action, or stalled: hand back control.
      const limit = performance.now() + (v.duration || 5) * 1000 + 1500;
      const watch = setInterval(() => {
        if (tok !== this.token) { clearInterval(watch); v.onended = null; rej(ABORT); }
        else if (performance.now() > limit) done();
      }, 100);
    }).finally(() => {
      // The clip ends on the idle pose; restart the loop from that frame and cross-fade.
      // If another action took over, stop() has already brought the idle loop back.
      if (tok === this.token) this.showIdle(true);
      v.classList.remove('on');
      setTimeout(() => { if (!v.classList.contains('on')) v.pause(); }, 200);
    });
  }
  showIdle(restart) {
    const idle = this.clips?.idle;
    if (!idle) return;
    if (restart) idle.currentTime = 0;
    idle.play().catch(() => {});
    idle.classList.add('on');
  }

  // ---------------------------------------------------------------- plumbing
  pose(name) {
    if (this.current === name) return;
    this.current = name;
    for (const [k, el] of Object.entries(this.imgs)) el.classList.toggle('on', k === name);
    const orb = POSES[name].orb;
    this.glow.classList.toggle('off', !orb);
    if (orb) { this.glow.style.left = `${(orb[0] / 440) * 100}%`; this.glow.style.top = `${(orb[1] / 660) * 100}%`; }
    // A small settle on every change so the swap reads as movement, not a cut.
    if (!this.reduce && name !== 'idle') {
      this.host.querySelector('.q-breathe').animate(
        [{ transform: 'scale(.975, 1.02)' }, { transform: 'scale(1.012, .99)', offset: 0.55 }, { transform: 'none' }],
        { duration: 360, easing: 'ease-out', composite: 'add' },
      );
    }
  }
  play(el, frames, opts = {}) {
    const tok = this.token;
    const a = el.animate(frames, { duration: 600, easing: 'ease-in-out', ...opts });
    this.anims.add(a);
    return a.finished.then(
      () => { this.anims.delete(a); if (tok !== this.token) throw ABORT; },
      () => { this.anims.delete(a); throw ABORT; },
    );
  }
  wait(ms) {
    const tok = this.token;
    return new Promise((res, rej) => setTimeout(() => (tok === this.token ? res() : rej(ABORT)), ms));
  }
  stop() {
    this.token++;
    if (this.clips) {
      for (const [k, v] of Object.entries(this.clips)) if (k !== 'idle') v.classList.remove('on');
      this.showIdle(false);
    }
    for (const a of this.anims) a.cancel();
    this.anims.clear();
    this.host.classList.remove('front', 'charged');
  }
  async run(fn, isReaction, name) {
    const tok = this.token;
    try {
      if (name && this.usable(name)) await this.playClip(name);
      else await fn.call(this);
    } catch (e) { if (e !== ABORT) console.error(e); }
    if (tok === this.token) {
      this.pose('idle');
      this.host.classList.remove('front', 'charged');
      if (isReaction) this.reacting = false;
    }
  }
  orb() { return POSES[this.current].orb || HEART; }

  // Body moves: hops lift the body and shrink the shadow together.
  hop(heights, duration, delay = 0) {
    const body = heights.map((y) => ({ transform: `translateY(${-y}px)` }));
    const shadow = heights.map((y) => ({ transform: `scale(${1 - y / 70})`, opacity: 1 - y / 60 }));
    return Promise.all([
      this.play(this.body, body, { duration, delay, easing: 'ease-out', composite: 'add' }),
      this.play(this.shadow, shadow, { duration, delay, easing: 'ease-out' }),
    ]);
  }
  sway(degs, duration, opts = {}) {
    return this.play(this.body, degs.map((d) => ({ transform: `rotate(${d}deg)` })), { duration, composite: 'add', ...opts });
  }
  auraPulse(duration, peak = 1) {
    return this.play(this.aura, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: peak, transform: 'scale(1.12)', offset: 0.25 }, { opacity: peak * 0.85, transform: 'scale(1)', offset: 0.8 }, { opacity: 0, transform: 'scale(1.05)' }], { duration }).catch(() => {});
  }

  // Particles, in pose-box coordinates. kind: 'flake' | 'spark' | 'puff' | 'note'.
  burst([x, y], n, { spread = 360, dir = 0, dist = [40, 120], dur = [700, 1300], kind = 'flake', size = [10, 18], delay = 0, rise = 0 } = {}) {
    if (this.reduce) n = Math.ceil(n / 4);
    const k = this.host.clientWidth / 440;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('i');
      el.className = `qp ${kind}`;
      const ang = ((dir + rand(-spread / 2, spread / 2)) * Math.PI) / 180, d = rand(...dist) * k, s = rand(...size);
      const t = rand(...dur), dl = delay + i * 25;
      el.style.cssText = `left:${x * k}px;top:${y * k}px;width:${s}px;height:${s}px;--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d - rise * k}px;--t:${t}ms;animation-delay:${dl}ms;color:${COLORS[i % 5]}`;
      if (kind === 'flake') el.innerHTML = FLAKE;
      if (kind === 'note') el.textContent = i % 2 ? '♪' : '♫';
      this.fx.append(el);
      setTimeout(() => el.remove(), t + dl + 100);
    }
  }

  // ---------------------------------------------------------------- loops
  // A few sparkles drift off the crystal all the time so she never looks frozen.
  ambient() {
    const loop = () => {
      if (!document.hidden && !this.reduce && !this.host.classList.contains('clipmode') && POSES[this.current]?.orb) {
        this.burst(this.orb(), 1, { kind: 'spark', dist: [14, 40], dur: [900, 1500], size: [4, 7], rise: 20 });
      }
      setTimeout(loop, rand(500, 1100));
    };
    setTimeout(loop, 800);
  }
  async idle() {
    const names = Object.keys(IDLE);
    let last;
    for (;;) {
      await new Promise((r) => setTimeout(r, rand(3200, 7000)));
      if (this.reacting || document.hidden || this.reduce) continue;
      let name;
      do name = names[Math.floor(Math.random() * names.length)]; while (name === last && names.length > 1);
      last = name;
      await this.run(IDLE[name], false, name);
    }
  }

  // Public: play any action by name (idle or reaction), interrupting the current one.
  perform(name) {
    if (REACTIONS[name]) return this.react(name);
    const fn = IDLE[name];
    if (!fn) return Promise.resolve();
    this.stop();
    this.reacting = true;
    return this.run(fn, true, name);
  }

  // Public: play a reaction, interrupting anything in progress.
  react(name) {
    const fn = REACTIONS[name];
    if (!fn) return Promise.resolve();
    this.stop();
    this.reacting = true;
    return this.run(fn, true, name);
  }
}

// ---------------------------------------------------------------- idle actions
const IDLE = {
  async wave() {
    this.pose('wave');
    this.burst(WAVE_HAND, 6, { kind: 'spark', dist: [16, 46], size: [5, 8], delay: 200 });
    await this.sway([0, 2.2, -1.2, 2.2, -1.2, 0], 1900, { delay: 100 });
  },
  async lookAround() {
    this.pose('look');
    await this.play(this.body, [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)', offset: 0.3 }, { transform: 'translateX(-6px)', offset: 0.7 }, { transform: 'translateX(0)' }], { duration: 2200, composite: 'add' });
  },
  async twirlStaff() {
    this.pose('twirl');
    this.burst([200, 150], 12, { kind: 'spark', dist: [40, 120], size: [5, 9] });
    await Promise.all([this.sway([0, -2, 2, 0], 1500), this.wait(600).then(() => this.burst([110, 130], 8, { dist: [30, 90], size: [8, 13] }))]);
  },
  async catchSnowflake() {
    const k = this.host.clientWidth / 440;
    const el = document.createElement('i');
    el.className = 'qp catch';
    el.innerHTML = FLAKE;
    el.style.cssText = `left:${FLAKE_HAND[0] * k}px;top:${FLAKE_HAND[1] * k}px;--fy:${-150 * k}px`;
    this.fx.append(el);
    setTimeout(() => el.remove(), 1700);
    await this.wait(1250);
    this.pose('flake');
    this.burst(FLAKE_HAND, 10, { kind: 'spark', dist: [10, 44], size: [5, 8] });
    await this.hop([0, 5, 0], 500);
    await this.wait(1300);
  },
  async blowFrost() {
    this.pose('blow');
    await this.wait(250);
    this.burst(MOUTH, 14, { kind: 'puff', dir: 180, spread: 28, dist: [80, 180], dur: [800, 1200], size: [10, 20] });
    this.burst(MOUTH, 12, { dir: 182, spread: 36, dist: [110, 240], dur: [900, 1400], size: [8, 14], delay: 150 });
    await this.sway([0, -1.5, -1.5, 0], 1700);
  },
  async hum() {
    this.pose('hum');
    const notes = [0, 600, 1200].map((t) => this.wait(t).then(() => this.burst([250, 190], 2, { kind: 'note', dir: -60, spread: 50, dist: [50, 100], dur: [1300, 1700], size: [16, 22] })));
    await Promise.all([...notes, this.sway([0, 2.5, -2.5, 2.5, -2.5, 0], 2600)]);
  },
  async staffTap() {
    this.pose('tap');
    await this.hop([0, 4, 0], 360);
    this.burst(FOOT, 10, { kind: 'puff', dir: -90, spread: 170, dist: [16, 50], size: [8, 16], dur: [500, 900] });
    this.burst(this.orb(), 8, { kind: 'spark', dist: [20, 56], size: [5, 8] });
    await this.play(this.body, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.985)' }, { transform: 'scaleY(1)' }], { duration: 300, composite: 'add' });
    await this.wait(1000);
  },
};

// ---------------------------------------------------------------- reactions
const REACTIONS = {
  async win() {
    this.pose('wave');
    this.burst(WAVE_HAND, 8, { kind: 'spark', dist: [16, 50], size: [5, 8] });
    await Promise.all([this.hop([0, 6, 0], 420), this.sway([0, 2, -1, 0], 1100)]);
  },
  async cast() {
    this.pose('swirl');
    this.host.classList.add('charged');
    this.burst(this.orb(), 14, { kind: 'spark', dist: [20, 80], size: [5, 9] });
    await this.sway([0, -2, 0], 1000);
  },
  async frostTouch() {
    this.pose('point');
    this.host.classList.add('charged');
    await this.wait(200);
    this.burst([30, 150], 16, { kind: 'spark', dir: 185, spread: 26, dist: [120, 260], dur: [700, 1000], size: [6, 10] });
    await this.play(this.body, [{ transform: 'translateX(0)' }, { transform: 'translateX(5px)', offset: 0.15 }, { transform: 'translateX(0)' }], { duration: 1200, composite: 'add' });
  },
  async blizzard() {
    this.pose('swirl');
    this.host.classList.add('charged');
    await this.wait(500);
    this.pose('raise');
    for (let i = 0; i < 4; i++) {
      this.burst(this.orb(), 10, { dir: 190 + (i % 2) * 20, spread: 60, dist: [200, 420], dur: [800, 1200], size: [10, 18] });
      await this.wait(330);
    }
    await this.wait(200);
  },
  async bigWin() {
    this.host.classList.add('front');
    this.pose('cheer');
    this.auraPulse(1900, 0.7);
    this.burst([220, 200], 22, { dist: [60, 180], size: [10, 18], delay: 300 });
    await this.hop([0, 22, 0, 16, 0], 1500);
    await this.wait(300);
  },
  async cheer() {
    this.pose('cheer');
    this.burst([200, 160], 12, { dist: [40, 110] });
    await this.hop([0, 18, 0], 700);
    await this.wait(250);
  },
  async epic() {
    this.host.classList.add('front', 'charged');
    this.auraPulse(5200);
    this.pose('swirl');
    await this.sway([0, -4, 4, 0], 700);
    this.pose('epic');
    this.burst([220, 330], 36, { dist: [120, 280], dur: [1100, 1700], size: [12, 22] });
    await Promise.all([
      this.hop([0, 30, 4, 24, 2, 16, 0], 2400),
      this.wait(400).then(() => this.burst(this.orb(), 24, { kind: 'spark', dist: [40, 150], size: [6, 11] })),
      this.wait(1300).then(() => this.burst(this.orb(), 24, { dist: [80, 220], size: [10, 18] })),
    ]);
    this.pose('cheer');
    this.burst([220, 200], 16, { kind: 'spark', dist: [40, 140], size: [6, 10] });
    await this.hop([0, 14, 0], 700);
    await this.wait(400);
  },
  async bonus() {
    this.host.classList.add('front', 'charged');
    this.auraPulse(3600, 0.9);
    this.pose('swirl');
    await this.wait(500);
    this.pose('raise');
    await Promise.all([
      this.hop([0, 10, 10, 10, 0], 2600),
      this.wait(400).then(() => this.burst(this.orb(), 30, { dist: [60, 200], size: [10, 18] })),
      this.wait(1300).then(() => this.burst(this.orb(), 20, { kind: 'spark', dist: [40, 130], size: [6, 10] })),
    ]);
    this.pose('cheer');
    await this.wait(500);
  },
  async bow() {
    this.pose('bow');
    await this.play(this.body, [{ transform: 'translateY(0)' }, { transform: 'translateY(6px)', offset: 0.4 }, { transform: 'translateY(6px)', offset: 0.7 }, { transform: 'translateY(0)' }], { duration: 1700, composite: 'add' });
    await IDLE.wave.call(this);
  },
};

export const CHARACTER_ACTIONS = { idle: Object.keys(IDLE), reactions: Object.keys(REACTIONS) };
