// The Snow Queen: an SVG character with idle loops, random idle actions and
// reactions to game events. Every timed action runs through a token, so a
// reaction (bonus, epic win...) cleanly interrupts whatever she was doing.

const ABORT = Symbol('abort');
const rand = (a, b) => a + Math.random() * (b - a);
const rot = (deg) => `rotate(${deg}deg)`;

// Rotate point p around centre c by deg (SVG coordinates, clockwise positive).
function rotPt([x, y], [cx, cy], deg) {
  const r = (deg * Math.PI) / 180, dx = x - cx, dy = y - cy;
  return [cx + dx * Math.cos(r) - dy * Math.sin(r), cy + dx * Math.sin(r) + dy * Math.cos(r)];
}

const SHOULDER_L = [96, 166], SHOULDER_R = [144, 166], HAND_L = [77, 254], HAND_R = [160, 246];
const ORB = [77, 86], MOUTH = [120, 124];

const lg = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rg = (id, stops) =>
  `<radialGradient id="${id}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const star = (x, y, s) => `<path d="M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3} Z"/>`;
const hemFur = Array.from({ length: 9 }, (_, i) => `<circle cx="${56 + i * 16}" cy="${380 - Math.abs(4 - i) * 0.6}" r="10"/>`).join('');

const MARKUP = `
<svg viewBox="0 0 240 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Snow Queen">
  <defs>
    ${lg('qCape', [[0, '#5eead4', 0.9], [0.45, '#6366f1', 0.88], [1, '#7c3aed', 0.85]])}
    ${lg('qHair', [[0, '#ffffff'], [0.55, '#e9d5ff'], [1, '#a5b4fc']])}
    ${lg('qGown', [[0, '#a78bfa'], [0.42, '#93c5fd'], [0.8, '#dbeafe'], [1, '#f0f9ff']])}
    ${lg('qBodice', [[0, '#8b5cf6'], [1, '#4f46e5']])}
    ${lg('qSleeve', [[0, '#c4b5fd'], [1, '#818cf8']])}
    ${lg('qRod', [[0, '#ffffff'], [1, '#94a3b8']], 1, 0)}
    ${lg('qCrystal', [[0, '#ffffff'], [0.4, '#67e8f9'], [1, '#8b5cf6']], 0.6, 1)}
    ${lg('qCrown', [[0, '#ffffff'], [0.5, '#f5d0fe'], [1, '#c084fc']])}
    ${lg('qGold', [[0, '#fde68a'], [1, '#d97706']])}
    ${lg('qEye', [[0, '#312e81'], [1, '#7c3aed']])}
    ${lg('qBeam', [[0, '#ffffff', 0], [0.6, '#a5f3fc', 0.85], [1, '#ffffff', 1]])}
    ${rg('qSkin', [[0, '#fff7f3'], [0.8, '#fde4dc'], [1, '#f9cfc6']])}
    ${rg('qGlow', [[0, '#ffffff', 1], [0.35, '#a5f3fc', 0.8], [1, '#67e8f9', 0]])}
    ${rg('qAura', [[0, '#ffffff', 0.7], [0.35, '#a5f3fc', 0.45], [0.65, '#c084fc', 0.3], [1, '#f472b6', 0]])}
    ${rg('qSnow', [[0, '#ffffff'], [0.7, '#e0f2fe'], [1, '#bfdbfe', 0]])}
  </defs>
  <circle id="q-aura" cx="120" cy="210" r="150" fill="url(#qAura)" opacity="0"/>
  <ellipse cx="120" cy="390" rx="104" ry="16" fill="url(#qSnow)"/>
  <ellipse cx="120" cy="386" rx="62" ry="6" fill="#4338ca" opacity=".22"/>
  <g id="q-breathe"><g id="q-root">
    <path id="q-cape" d="M92 160 C70 220 50 300 34 384 Q120 398 206 384 C190 300 170 220 148 160 Z" fill="url(#qCape)"/>
    <g id="q-hairback"><path d="M74 92 C58 150 60 220 78 266 Q120 282 162 266 C180 220 182 150 166 92 Z" fill="url(#qHair)"/></g>

    <g id="q-gown">
      <path d="M100 186 C92 240 70 320 52 378 Q86 390 120 386 Q154 390 188 378 C170 320 148 240 140 186 Z" fill="url(#qGown)"/>
      <path d="M112 200 C108 260 98 320 92 380 M128 200 C132 260 142 320 148 380" stroke="#ffffff" stroke-width="2" opacity=".35" fill="none"/>
      <g fill="#ffffff" opacity=".85">${star(84, 330, 5)}${star(150, 300, 4)}${star(118, 262, 4)}${star(166, 350, 5)}${star(100, 290, 3)}${star(134, 344, 3)}</g>
      <g fill="#ffffff" stroke="#bfdbfe" stroke-width="1.5">${hemFur}</g>
      <path d="M98 158 Q120 150 142 158 L140 190 Q120 196 100 190 Z" fill="url(#qBodice)"/>
      <rect x="99" y="185" width="42" height="7" rx="3.5" fill="url(#qGold)"/>
      <circle cx="120" cy="188.5" r="4.5" fill="#67e8f9" stroke="#fff" stroke-width="1.5"/>
    </g>

    <g id="q-armR">
      <path d="M144 160 C156 180 164 206 166 236 L152 240 C150 214 142 192 134 172 Z" fill="url(#qSleeve)"/>
      <ellipse cx="159" cy="238" rx="11" ry="6" fill="#fff"/>
      <circle cx="160" cy="246" r="8" fill="url(#qSkin)" stroke="#f3b8ae" stroke-width="1"/>
    </g>

    <path d="M90 160 Q120 178 150 160 Q146 148 120 151 Q94 148 90 160 Z" fill="#fff"/>
    <g id="q-head">
      <rect x="113" y="128" width="14" height="26" rx="6" fill="#f9d3ca"/>
      <circle cx="120" cy="98" r="44" fill="url(#qSkin)"/>
      <g id="q-locks">
        <path d="M76 92 C66 120 70 150 62 178 C74 174 84 150 88 120 Z" fill="url(#qHair)"/>
        <path d="M164 92 C174 120 170 150 178 178 C166 174 156 150 152 120 Z" fill="url(#qHair)"/>
      </g>
      <path d="M74 100 C70 56 96 40 120 40 C146 40 172 56 166 100 C158 80 146 70 132 68 C128 80 112 84 96 76 C88 84 80 92 74 100 Z" fill="url(#qHair)"/>
      <path d="M96 88 Q104 84 112 87 M144 88 Q136 84 128 87" stroke="#a78bfa" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      <g id="q-eyes">
        <ellipse cx="104" cy="104" rx="7.5" ry="9.5" fill="url(#qEye)"/>
        <ellipse cx="136" cy="104" rx="7.5" ry="9.5" fill="url(#qEye)"/>
        <g fill="#fff"><circle cx="106.5" cy="100" r="2.8"/><circle cx="138.5" cy="100" r="2.8"/><circle cx="102" cy="108" r="1.3"/><circle cx="134" cy="108" r="1.3"/></g>
        <path d="M95 98 Q99 93 106 94 M145 98 Q141 93 134 94" stroke="#312e81" stroke-width="2" stroke-linecap="round" fill="none"/>
      </g>
      <ellipse cx="95" cy="118" rx="8" ry="4.5" fill="#fb7185" opacity=".35"/>
      <ellipse cx="145" cy="118" rx="8" ry="4.5" fill="#fb7185" opacity=".35"/>
      <path d="M118.5 113 Q120 115.5 121.5 113" stroke="#e8a598" stroke-width="1.5" stroke-linecap="round" fill="none"/>
      <g id="q-mouths">
        <path data-m="smile" d="M112 122 Q120 129 128 122" stroke="#be123c" stroke-width="2.4" stroke-linecap="round" fill="none"/>
        <path data-m="grin" d="M110 120 Q120 135 130 120 Z" fill="#be123c" stroke="#be123c" stroke-width="1.5" stroke-linejoin="round" style="display:none"/>
        <ellipse data-m="open" cx="120" cy="124" rx="5" ry="6" fill="#9f1239" style="display:none"/>
        <ellipse data-m="o" cx="120" cy="124" rx="3.2" ry="4" fill="#9f1239" style="display:none"/>
      </g>
      <g id="q-crown">
        <path d="M92 62 L98 40 L108 54 L120 28 L132 54 L142 40 L148 62 Q120 54 92 62 Z" fill="url(#qCrown)" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="120" cy="50" r="4.2" fill="#67e8f9" stroke="#fff" stroke-width="1.2"/>
        <circle cx="105" cy="56" r="2.6" fill="#fda4af"/><circle cx="135" cy="56" r="2.6" fill="#fda4af"/>
        <circle cx="120" cy="28" r="3" fill="#fff"/><circle cx="98" cy="40" r="2.4" fill="#fff"/><circle cx="142" cy="40" r="2.4" fill="#fff"/>
      </g>
    </g>
    <g id="q-armL">
      <g id="q-staff">
        <rect id="q-beam" x="65" y="-320" width="24" height="406" rx="12" fill="url(#qBeam)" opacity="0"/>
        <rect x="74" y="100" width="6" height="284" rx="3" fill="url(#qRod)" stroke="#64748b" stroke-width=".8"/>
        <circle id="q-orb" cx="77" cy="86" r="30" fill="url(#qGlow)" opacity=".6"/>
        <circle cx="77" cy="86" r="17" fill="none" stroke="url(#qRod)" stroke-width="4"/>
        <path d="M77 62 L90 86 L77 110 L64 86 Z" fill="url(#qCrystal)" stroke="#fff" stroke-width="1.6"/>
        <path d="M77 66 L77 106 M68 86 L86 86" stroke="#fff" stroke-width="1" opacity=".6"/>
      </g>
      <path d="M96 160 C84 180 76 210 72 244 L86 248 C88 216 96 192 106 172 Z" fill="url(#qSleeve)"/>
      <ellipse cx="79" cy="246" rx="11" ry="6" fill="#fff"/>
      <circle cx="77" cy="254" r="8" fill="url(#qSkin)" stroke="#f3b8ae" stroke-width="1"/>
    </g>

  </g></g>
</svg>
<div class="qfx" aria-hidden="true"></div>`;

const FLAKE = `<svg viewBox="0 0 20 20"><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 1v18M2.2 5.5l15.6 9M2.2 14.5l15.6-9"/></g></svg>`;

export class Character {
  constructor(host) {
    host.innerHTML = MARKUP;
    this.host = host;
    this.fx = host.querySelector('.qfx');
    this.p = {};
    for (const id of ['root', 'armL', 'armR', 'staff', 'head', 'eyes', 'orb', 'beam', 'aura', 'crown']) this.p[id] = host.querySelector(`#q-${id}`);
    this.mouths = [...host.querySelectorAll('[data-m]')];
    this.token = 0;
    this.anims = new Set();
    this.reacting = false;
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.blink();
    this.idle();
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
  mouth(m) { for (const el of this.mouths) el.style.display = el.dataset.m === m ? '' : 'none'; }
  stop() {
    this.token++;
    for (const a of this.anims) a.cancel();
    this.anims.clear();
    this.mouth('smile');
    this.host.classList.remove('front');
  }
  async run(fn, isReaction) {
    const tok = this.token;
    try { await fn.call(this); } catch (e) { if (e !== ABORT) console.error(e); }
    if (tok === this.token) {
      this.mouth('smile');
      this.host.classList.remove('front');
      if (isReaction) this.reacting = false;
    }
  }

  // Raise or swing the staff arm; the staff counter-rotates so it stays upright
  // unless `tilt` leans it.
  armL(angles, tilts, opts) {
    return Promise.all([
      this.play(this.p.armL, angles.map((a) => ({ transform: rot(a) })), opts),
      this.play(this.p.staff, angles.map((a, i) => ({ transform: rot(-a + (tilts ? tilts[i] : 0)) })), opts),
    ]);
  }
  orbAt(arm = 0, tilt = 0) { return rotPt(rotPt(ORB, HAND_L, -arm + tilt), SHOULDER_L, arm); }

  // Particles, in SVG coordinates. kind: 'flake' | 'spark' | 'puff'.
  burst([x, y], n, { spread = 360, dir = 0, dist = [40, 120], dur = [700, 1300], kind = 'flake', size = [10, 18], delay = 0 } = {}) {
    if (this.reduce) n = Math.ceil(n / 4);
    const k = this.host.clientWidth / 240;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('i');
      el.className = `qp ${kind}`;
      const ang = ((dir + rand(-spread / 2, spread / 2)) * Math.PI) / 180, d = rand(...dist) * k, s = rand(...size);
      const t = rand(...dur);
      el.style.cssText = `left:${x * k}px;top:${y * k}px;width:${s}px;height:${s}px;--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d}px;--t:${t}ms;animation-delay:${delay + i * 25}ms;color:${['#ffffff', '#bae6fd', '#c4b5fd', '#f5d0fe', '#a5f3fc'][i % 5]}`;
      if (kind === 'flake') el.innerHTML = FLAKE;
      this.fx.append(el);
      setTimeout(() => el.remove(), t + delay + i * 25 + 100);
    }
  }

  // ---------------------------------------------------------------- loops
  blink() {
    const once = () => this.p.eyes.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)' }, { transform: 'scaleY(1)' }], { duration: 150 });
    const loop = () => {
      once();
      if (Math.random() < 0.25) setTimeout(once, 220);
      setTimeout(loop, rand(2200, 5600));
    };
    setTimeout(loop, 1500);
  }
  async idle() {
    const names = Object.keys(IDLE);
    let last;
    for (;;) {
      await new Promise((r) => setTimeout(r, rand(3200, 7500)));
      if (this.reacting || document.hidden || this.reduce) continue;
      let name;
      do name = names[Math.floor(Math.random() * names.length)]; while (name === last && names.length > 1);
      last = name;
      await this.run(IDLE[name], false);
    }
  }

  // Public: play any action by name (idle or reaction), interrupting the current one.
  perform(name) {
    if (REACTIONS[name]) return this.react(name);
    const fn = IDLE[name];
    if (!fn) return Promise.resolve();
    this.stop();
    this.reacting = true;
    return this.run(fn, true);
  }

  // Public: play a reaction, interrupting anything in progress.
  react(name) {
    const fn = REACTIONS[name];
    if (!fn) return Promise.resolve();
    this.stop();
    this.reacting = true;
    return this.run(fn, true);
  }
}

// ---------------------------------------------------------------- idle actions
const IDLE = {
  async wave() {
    this.mouth('open');
    await Promise.all([
      this.play(this.p.armR, [0, -150, -125, -152, -125, -150, 0].map((a) => ({ transform: rot(a) })), { duration: 2200 }),
      this.play(this.p.head, [0, 6, 6, 6, 0].map((a) => ({ transform: rot(a) })), { duration: 2200 }),
      this.wait(500).then(() => this.mouth('grin')),
    ]);
  },
  async lookAround() {
    await Promise.all([
      this.play(this.p.head, [0, -8, -8, 7, 7, 0].map((a) => ({ transform: rot(a) })), { duration: 2800 }),
      this.play(this.p.eyes, [0, -3, -3, 3, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 2800 }),
    ]);
  },
  async twirlStaff() {
    this.mouth('grin');
    await this.play(this.p.staff, [{ transform: rot(0) }, { transform: rot(360) }], { duration: 1300, easing: 'cubic-bezier(.6,0,.3,1)' });
    this.burst(ORB, 10, { kind: 'spark', dist: [20, 60], size: [5, 9] });
    await this.play(this.p.orb, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 700 });
  },
  async catchSnowflake() {
    const arm = -45, hand = rotPt(HAND_R, SHOULDER_R, arm);
    const k = this.host.clientWidth / 240;
    const flake = document.createElement('i');
    flake.className = 'qp catch';
    flake.innerHTML = FLAKE;
    flake.style.cssText = `left:${hand[0] * k}px;top:${(hand[1] - 120) * k}px;--fall:${120 * k}px`;
    this.fx.append(flake);
    try {
      await Promise.all([
        this.play(this.p.armR, [0, arm, arm, arm, 0].map((a) => ({ transform: rot(a) })), { duration: 2600 }),
        this.play(this.p.head, [0, 7, 9, 9, 0].map((a) => ({ transform: rot(a) })), { duration: 2600 }),
        this.wait(1500).then(() => { this.mouth('grin'); this.burst(hand, 8, { kind: 'spark', dist: [10, 40], size: [5, 8] }); }),
      ]);
    } finally { flake.remove(); }
  },
  async blowFrost() {
    await Promise.all([
      this.play(this.p.head, [0, -8, -8, -8, 0].map((a) => ({ transform: rot(a) })), { duration: 2000 }),
      this.wait(450).then(() => {
        this.mouth('o');
        this.burst(MOUTH, 14, { dir: 180, spread: 40, dist: [90, 200], dur: [900, 1400], size: [8, 14] });
      }),
      this.wait(1500).then(() => this.mouth('smile')),
    ]);
  },
  async hum() {
    const o = { duration: 2800 };
    await Promise.all([
      this.play(this.p.root, [0, -2.5, 2.5, -2.5, 2.5, 0].map((a) => ({ transform: rot(a) })), o),
      this.play(this.p.head, [0, 5, -5, 5, -5, 0].map((a) => ({ transform: rot(a) })), o),
      this.play(this.p.eyes, [1, 0.25, 0.25, 0.25, 0.25, 1].map((s) => ({ transform: `scaleY(${s})` })), o),
    ]);
  },
  async staffTap() {
    for (let i = 0; i < 2; i++) {
      await this.play(this.p.armL, [{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }], { duration: 480, easing: 'cubic-bezier(.4,0,.8,.4)' });
      this.burst([77, 384], 8, { kind: 'puff', dir: -90, spread: 160, dist: [12, 34], size: [6, 12], dur: [500, 800] });
    }
    this.mouth('grin');
    this.burst(ORB, 8, { kind: 'spark', dist: [20, 50], size: [5, 8] });
    await this.wait(700);
  },
};

// ---------------------------------------------------------------- reactions
const REACTIONS = {
  async win() {
    this.mouth('grin');
    await Promise.all([
      this.play(this.p.head, [0, 5, 0, 5, 0].map((a) => ({ transform: rot(a) })), { duration: 1000 }),
      this.play(this.p.orb, [{ transform: 'scale(1)' }, { transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: 900 }),
    ]);
  },
  async cast() {
    this.mouth('open');
    this.burst(ORB, 12, { kind: 'spark', dist: [20, 70], size: [5, 9] });
    await this.play(this.p.orb, [{ transform: 'scale(1)' }, { transform: 'scale(1.9)' }, { transform: 'scale(1)' }], { duration: 850 });
  },
  async frostTouch() {
    const arm = 50, tilt = -40;
    this.mouth('o');
    const go = this.armL([0, arm, arm, arm, 0], [0, tilt, tilt, tilt, 0], { duration: 1500 });
    await this.wait(450);
    this.burst(this.orbAt(arm, tilt), 16, { kind: 'spark', dir: 190, spread: 30, dist: [120, 260], dur: [700, 1000], size: [6, 10] });
    await go;
  },
  async blizzard() {
    const arm = 60, t1 = -30, t2 = -55;
    this.mouth('o');
    const swing = this.armL([0, arm, arm, arm, arm, 0], [0, t1, t2, t1, t2, 0], { duration: 1900 });
    this.play(this.p.head, [0, -7, -7, -7, 0].map((a) => ({ transform: rot(a) })), { duration: 1900 }).catch(() => {});
    for (let i = 0; i < 4; i++) {
      await this.wait(330);
      this.burst(this.orbAt(arm, i % 2 ? t2 : t1), 10, { dir: 185, spread: 50, dist: [220, 420], dur: [800, 1200], size: [10, 18] });
    }
    await swing;
  },
  async bigWin() {
    this.mouth('grin');
    const up = { duration: 1800 };
    await Promise.all([
      this.armL([0, 150, 150, 150, 0], null, up),
      this.play(this.p.armR, [0, -150, -150, -150, 0].map((a) => ({ transform: rot(a) })), up),
      this.play(this.p.root, [0, -22, 0, -16, 0].map((y) => ({ transform: `translateY(${y}px)` })), { duration: 1400, delay: 200, easing: 'ease-out' }),
      this.wait(500).then(() => this.burst([120, 150], 22, { dist: [60, 160], size: [10, 18] })),
    ]);
  },
  async cheer() {
    this.mouth('grin');
    await Promise.all([
      this.play(this.p.armR, [0, -150, 0].map((a) => ({ transform: rot(a) })), { duration: 900 }),
      this.play(this.p.root, [0, -18, 0].map((y) => ({ transform: `translateY(${y}px)` })), { duration: 700, easing: 'ease-out' }),
    ]);
    this.burst([120, 120], 12, { dist: [40, 100] });
  },
  async epic() {
    this.host.classList.add('front');
    this.mouth('grin');
    this.play(this.p.aura, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.2 }, { opacity: 0.85, transform: 'scale(1)', offset: 0.85 }, { opacity: 0 }], { duration: 4400 }).catch(() => {});
    // Twirl: a quick flip reads as a spin.
    await this.play(this.p.root, [1, -1, 1, -1, 1].map((s) => ({ transform: `scaleX(${s})` })), { duration: 1100 });
    this.burst([120, 200], 36, { dist: [120, 260], dur: [1100, 1700], size: [12, 22] });
    const raised = this.orbAt(150);
    await Promise.all([
      this.armL([0, 150, 150, 150, 150, 0], null, { duration: 2600 }),
      this.play(this.p.armR, [0, -150, -150, -150, -150, 0].map((a) => ({ transform: rot(a) })), { duration: 2600 }),
      this.play(this.p.beam, [{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 2600 }),
      this.play(this.p.root, [0, -26, 0, -20, 0, -14, 0].map((y) => ({ transform: `translateY(${y}px)` })), { duration: 2200, delay: 200 }),
      this.wait(400).then(() => this.burst(raised, 24, { kind: 'spark', dist: [40, 140], size: [6, 11] })),
      this.wait(1300).then(() => this.burst(raised, 24, { dist: [80, 200], size: [10, 18] })),
    ]);
  },
  async bonus() {
    this.host.classList.add('front');
    this.mouth('open');
    const raised = this.orbAt(150);
    await Promise.all([
      this.armL([0, 150, 150, 150, 150, 0], null, { duration: 3400 }),
      this.play(this.p.armR, [0, -95, -95, -95, 0].map((a) => ({ transform: rot(a) })), { duration: 3400 }),
      this.play(this.p.orb, [{ transform: 'scale(1)', opacity: 0.6 }, { transform: 'scale(2.6)', opacity: 1, offset: 0.35 }, { transform: 'scale(2.2)', opacity: 1, offset: 0.8 }, { transform: 'scale(1)', opacity: 0.6 }], { duration: 3400 }),
      this.play(this.p.beam, [{ opacity: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1, offset: 0.4 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 3400 }),
      this.play(this.p.aura, [{ opacity: 0 }, { opacity: 0.9, offset: 0.4 }, { opacity: 0.8, offset: 0.8 }, { opacity: 0 }], { duration: 3400 }),
      this.wait(900).then(() => { this.mouth('grin'); this.burst(raised, 30, { dist: [60, 180], size: [10, 18] }); }),
      this.wait(1700).then(() => this.burst(raised, 20, { kind: 'spark', dist: [40, 120], size: [6, 10] })),
    ]);
  },
  async bow() {
    this.mouth('grin');
    await Promise.all([
      this.play(this.p.head, [0, 14, 14, 0].map((a) => ({ transform: rot(a) })), { duration: 1600 }),
      this.play(this.p.root, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.95)' }, { transform: 'scaleY(.95)' }, { transform: 'scaleY(1)' }], { duration: 1600 }),
      this.play(this.p.armR, [0, -30, -30, 0].map((a) => ({ transform: rot(a) })), { duration: 1600 }),
    ]);
    await IDLE.wave.call(this);
  },
};

export const CHARACTER_ACTIONS = { idle: Object.keys(IDLE), reactions: Object.keys(REACTIONS) };
