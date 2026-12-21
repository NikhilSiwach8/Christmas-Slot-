// The Snow Queen as a skeletal cut-out rig (queen-rig/, Spine 4.1 JSON). Her
// painting is split into body, head, arms and staff on seven bones, and every
// action is a keyframed animation that can be opened and edited in the Spine
// animator. This file plays those animations on a canvas, blends between them,
// and fires snow effects from the bones (staff crystal, hand, mouth) on cue.
import rigJson from '../assets/queen-rig/queen.json';
import bodyImg from '../assets/queen-rig/body.webp';
import headImg from '../assets/queen-rig/head.webp';
import armImg from '../assets/queen-rig/arm_l.webp';
import foreImg from '../assets/queen-rig/forearm_l.webp';
import staffImg from '../assets/queen-rig/staff.webp';
import handImg from '../assets/queen-rig/hand_r.webp';
import { SpineRig } from './spine-lite.js';

const ABORT = Symbol('abort');
const rand = (a, b) => a + Math.random() * (b - a);
const SRC = { body: bodyImg, head: headImg, arm_l: armImg, forearm_l: foreImg, staff: staffImg, hand_r: handImg };

// The rig is laid out on the 440×660 painting with her feet at (210, 640).
const FEET = [210, 640];
const toPaint = ([x, y]) => [FEET[0] + x, FEET[1] - y];
const toRig = ([x, y]) => [x - FEET[0], FEET[1] - y];
// The canvas reaches past her box so raised arms, the staff and hops never clip.
const PAD = { l: 0.45, r: 0.2, t: 0.16, b: 0.03 };
const MIX = 0.2; // seconds of cross-fade between animations
const PS = 1.6;  // particle size boost

const FLAKE = `<svg viewBox="0 0 20 20"><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 1v18M2.2 5.5l15.6 9M2.2 14.5l15.6-9"/></g></svg>`;
const COLORS = ['#ffffff', '#bae6fd', '#c4b5fd', '#f5d0fe', '#a5f3fc'];

export class Character {
  constructor(host) {
    host.innerHTML = `
      <div class="q-aura"></div>
      <div class="q-shadow"></div>
      <canvas class="q-rig" aria-hidden="true"></canvas>
      <i class="q-glow"></i>
      <div class="qfx"></div>`;
    host.setAttribute('role', 'img');
    host.setAttribute('aria-label', 'The Snow Queen');
    this.host = host;
    this.canvas = host.querySelector('.q-rig');
    this.ctx = this.canvas.getContext('2d');
    this.shadow = host.querySelector('.q-shadow');
    this.aura = host.querySelector('.q-aura');
    this.glow = host.querySelector('.q-glow');
    this.fx = host.querySelector('.qfx');
    this.token = 0;
    this.anims = new Set();
    this.reacting = false;
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const images = {};
    for (const [k, src] of Object.entries(SRC)) { const im = new Image(); im.src = src; images[k] = im; }
    this.rig = new SpineRig(rigJson, images);
    // Effect anchors: bone-local points taken from the painting in the setup pose.
    const at = (bone, p) => [bone, ...this.rig.toLocal(bone, ...toRig(p))];
    this.points = {
      orb: ['staff', this.rig.bones[this.rig.index.staff].length, 0],
      tip: at('staff', [138, 604]),
      hand: at('forearm_l', [298, 418]),
      mouth: at('head', [212, 206]),
      note: at('head', [262, 176]),
      heart: at('body', [210, 300]),
    };
    this.state = { name: 'idle', start: performance.now(), from: null, mixStart: 0 };
    new ResizeObserver(() => this.resize()).observe(host);
    this.resize();
    this.frame = this.frame.bind(this);
    requestAnimationFrame(this.frame);
    this.idle();
  }

  // ---------------------------------------------------------------- drawing
  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    const cw = w * (1 + PAD.l + PAD.r), ch = h * (1 + PAD.t + PAD.b);
    Object.assign(this.canvas.style, { left: `${-PAD.l * w}px`, top: `${-PAD.t * h}px`, width: `${cw}px`, height: `${ch}px` });
    this.canvas.width = Math.round(cw * dpr); this.canvas.height = Math.round(ch * dpr);
    this.scale = (w / 440) * dpr;
    this.origin = [(PAD.l * w + (FEET[0] / 440) * w) * dpr, (PAD.t * h + (FEET[1] / 660) * h) * dpr];
  }
  frame(now) {
    requestAnimationFrame(this.frame);
    if (document.hidden || !this.scale) return;
    const s = this.state, A = this.rig.animations[s.name];
    let t = (now - s.start) / 1000;
    if (s.name === 'idle') t %= A.duration; else t = Math.min(t, A.duration);
    const mix = s.from ? Math.max(0, 1 - (now - s.mixStart) / (MIX * 1000)) : 0;
    this.rig.setPose(s.name, t, s.from, mix);
    if (!mix) s.from = null;
    const { ctx, canvas } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.rig.draw(ctx, this.origin[0], this.origin[1], this.scale);
    // The glow sits on the crystal; the shadow shrinks as she leaves the ground.
    const [ox, oy] = this.at('orb');
    this.glow.style.left = `${(ox / 440) * 100}%`;
    this.glow.style.top = `${(oy / 660) * 100}%`;
    const lift = Math.max(0, this.rig.local[this.rig.index.root].y);
    this.shadow.style.transform = `scale(${Math.max(0.45, 1 - lift / 70)})`;
    this.shadow.style.opacity = String(Math.max(0.3, 1 - lift / 60));
  }
  // Painting coordinates of a named effect anchor in the current pose.
  at(name) {
    const [bone, x, y] = this.points[name];
    return toPaint(this.rig.toWorld(bone, x, y));
  }
  setAnim(name) {
    if (!this.rig.animations[name]) name = 'idle';
    const now = performance.now();
    this.state = { name, start: now, from: this.rig.local.map((l) => ({ ...l })), mixStart: now };
  }

  // ---------------------------------------------------------------- plumbing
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
    for (const a of this.anims) a.cancel();
    this.anims.clear();
    this.host.classList.remove('front', 'charged');
    if (this.state.name !== 'idle') this.setAnim('idle');
  }
  // Play one action: its animation, its effect cues, then back to the idle loop.
  async run(name, isReaction) {
    const tok = this.token, spec = ACTIONS[name] || {}, A = this.rig.animations[name];
    try {
      if (spec.front) this.host.classList.add('front');
      if (spec.charged) this.host.classList.add('charged');
      if (spec.aura) this.auraPulse(...spec.aura);
      this.setAnim(name);
      const cues = (spec.fx || []).map(([t, fn]) => this.wait(t * 1000).then(() => fn(this)).catch(() => {}));
      await Promise.all([this.wait((A?.duration || 1) * 1000), ...cues]);
    } catch (e) { if (e !== ABORT) console.error(e); }
    if (tok === this.token) {
      this.setAnim('idle');
      this.host.classList.remove('front', 'charged');
      if (isReaction) this.reacting = false;
    }
  }
  auraPulse(duration, peak = 1) {
    return this.play(this.aura, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: peak, transform: 'scale(1.12)', offset: 0.25 }, { opacity: peak * 0.85, transform: 'scale(1)', offset: 0.8 }, { opacity: 0, transform: 'scale(1.05)' }], { duration }).catch(() => {});
  }

  // Particles, in painting coordinates. kind: 'flake' | 'spark' | 'puff' | 'note'.
  burst(from, n, { spread = 360, dir = 0, dist = [40, 120], dur = [700, 1300], kind = 'flake', size = [10, 18], delay = 0, rise = 0 } = {}) {
    const [x, y] = typeof from === 'string' ? this.at(from) : from;
    if (this.reduce) n = Math.ceil(n / 4);
    const k = this.host.clientWidth / 440;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('i');
      el.className = `qp ${kind}`;
      const ang = ((dir + rand(-spread / 2, spread / 2)) * Math.PI) / 180, d = rand(...dist) * k, s = rand(...size) * PS;
      const t = rand(...dur), dl = delay + i * 25;
      el.style.cssText = `left:${x * k}px;top:${y * k}px;width:${s}px;height:${s}px;--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d - rise * k}px;--t:${t}ms;animation-delay:${dl}ms;color:${COLORS[i % 5]}`;
      if (kind === 'flake') el.innerHTML = FLAKE;
      if (kind === 'note') { el.textContent = i % 2 ? '♪' : '♫'; el.style.fontSize = `${s}px`; }
      this.fx.append(el);
      setTimeout(() => el.remove(), t + dl + 100);
    }
  }
  // A snowflake that drifts down into her hand at the moment of the catch.
  catchFlake(atTime) {
    const k = this.host.clientWidth / 440, { name } = this.state;
    const keep = this.rig.local;
    this.rig.setPose(name, atTime);
    const [x, y] = this.at('hand');
    this.rig.setPose(name, 0);
    this.rig.local = keep;
    const el = document.createElement('i');
    el.className = 'qp catch';
    el.innerHTML = FLAKE;
    el.style.cssText = `left:${x * k}px;top:${(y - 10) * k}px;--fy:${-170 * k}px;width:${16 * PS}px;height:${16 * PS}px`;
    this.fx.append(el);
    setTimeout(() => el.remove(), 1700);
  }

  // ---------------------------------------------------------------- loops
  async idle() {
    let last;
    // A few sparkles drift off the crystal all the time.
    const sparkle = () => {
      if (!document.hidden && !this.reduce) this.burst('orb', 1, { kind: 'spark', dist: [14, 40], dur: [900, 1500], size: [4, 7], rise: 20 });
      setTimeout(sparkle, rand(500, 1100));
    };
    setTimeout(sparkle, 800);
    for (;;) {
      await new Promise((r) => setTimeout(r, rand(3200, 7000)));
      if (this.reacting || document.hidden || this.reduce) continue;
      let name;
      do name = IDLE[Math.floor(Math.random() * IDLE.length)]; while (name === last && IDLE.length > 1);
      last = name;
      await this.run(name, false);
    }
  }

  // Public: play any action by name (idle or reaction), interrupting the current one.
  perform(name) {
    if (!ACTIONS[name]) return Promise.resolve();
    this.stop();
    this.reacting = true;
    return this.run(name, true);
  }
  react(name) { return this.perform(name); }
}

// ---------------------------------------------------------------- actions
// Each action is the animation of the same name in queen.json plus effect cues
// [seconds, fn]. Idle actions play at random; reactions answer the game.
const sparks = (from, n, o = {}) => (q) => q.burst(from, n, { kind: 'spark', dist: [16, 50], size: [5, 8], ...o });
const ACTIONS = {
  wave: { fx: [[0.3, sparks('hand', 6)], [1.1, sparks('hand', 5)]] },
  lookAround: { fx: [[0.5, sparks('orb', 4, { dist: [12, 34] })]] },
  twirlStaff: { fx: [[0.25, sparks('orb', 10, { dist: [30, 100], size: [5, 9] })], [0.8, (q) => q.burst('orb', 8, { dist: [30, 90], size: [8, 13] })], [1.4, sparks('orb', 8)]] },
  catchSnowflake: { fx: [[0, (q) => q.catchFlake(1.25)], [1.25, sparks('hand', 10, { dist: [10, 44] })]] },
  blowFrost: { fx: [[0.45, (q) => q.burst('mouth', 14, { kind: 'puff', dir: 180, spread: 28, dist: [80, 180], dur: [800, 1200], size: [10, 20] })], [0.55, (q) => q.burst('mouth', 12, { dir: 182, spread: 36, dist: [110, 240], dur: [900, 1400], size: [8, 14] })]] },
  hum: { fx: [0.2, 0.9, 1.6, 2.3].map((t) => [t, (q) => q.burst('note', 2, { kind: 'note', dir: -60, spread: 50, dist: [50, 100], dur: [1300, 1700], size: [16, 22] })]) },
  staffTap: { fx: [[0.44, (q) => q.burst('tip', 10, { kind: 'puff', dir: -90, spread: 170, dist: [16, 50], size: [8, 16], dur: [500, 900] })], [0.46, sparks('orb', 8, { dist: [20, 56] })]] },
  win: { fx: [[0.3, sparks('hand', 8)]] },
  cast: { charged: true, fx: [[0.35, sparks('orb', 14, { dist: [20, 80], size: [5, 9] })]] },
  frostTouch: { charged: true, fx: [[0.2, sparks('orb', 16, { dir: 190, spread: 30, dist: [120, 260], dur: [700, 1000], size: [6, 10] })]] },
  blizzard: { charged: true, fx: [0.5, 0.83, 1.16, 1.5].map((t, i) => [t, (q) => q.burst('orb', 10, { dir: 195 + (i % 2) * 20, spread: 60, dist: [200, 420], dur: [800, 1200], size: [10, 18] })]) },
  bigWin: { front: true, aura: [2300, 0.7], fx: [[0.4, (q) => q.burst('heart', 22, { dist: [60, 180], size: [10, 18] })], [0.9, sparks('orb', 12, { dist: [30, 110] })]] },
  cheer: { fx: [[0.3, (q) => q.burst('heart', 12, { dist: [40, 110] })]] },
  epic: { front: true, charged: true, aura: [5200, 1], fx: [[1.05, (q) => q.burst('heart', 36, { dist: [120, 280], dur: [1100, 1700], size: [12, 22] })], [1.5, sparks('orb', 24, { dist: [40, 150], size: [6, 11] })], [2.4, (q) => q.burst('orb', 24, { dist: [80, 220], size: [10, 18] })], [4.0, sparks('heart', 16, { dist: [40, 140], size: [6, 10] })]] },
  bonus: { front: true, charged: true, aura: [3800, 0.9], fx: [[0.9, (q) => q.burst('orb', 30, { dist: [60, 200], size: [10, 18] })], [1.8, sparks('orb', 20, { dist: [40, 130], size: [6, 10] })]] },
  bow: { fx: [[2.15, sparks('hand', 6)], [2.7, sparks('hand', 5)]] },
};
const IDLE = ['wave', 'lookAround', 'twirlStaff', 'catchSnowflake', 'blowFrost', 'hum', 'staffTap'];

export const CHARACTER_ACTIONS = { idle: IDLE, reactions: Object.keys(ACTIONS).filter((k) => !IDLE.includes(k)) };
