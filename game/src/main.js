import {
  COLS, ROWS, MAX_WIN, PAYTABLE, SYMBOL_NAMES, DRIFT_THRESHOLD, FS_CONFIG, BUY_PRICE,
  FROST_TOUCH_CHANCE, RETRIGGER_SPINS, playRound,
} from './engine.js';
import { SYMBOL_ART, artImg, orbSvg, symbolSvg } from './symbols.js';
import { Character } from './character.js';
import { preloadFx, playFx, startWinFx, playIntro } from './fx.js';

// ---------------------------------------------------------------- helpers
const $ = (id) => document.getElementById(id);
const BETS = [0.2, 0.4, 0.6, 1, 2, 4, 10, 20, 50, 100];
const GLOW = { L1: '#7dd3fc', L2: '#5eead4', L3: '#c4b5fd', L4: '#fda4af', H1: '#e0f2fe', H2: '#6ee7b7', H3: '#fcd34d', H4: '#f0abfc', W: '#e879f9' };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rng = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;

const state = { balance: 1000, betIdx: 3, busy: false, turbo: false, autoLeft: 0, skip: false };
const bet = () => BETS[state.betIdx];
const speed = () => (state.turbo ? 0.4 : 1);
const wait = (ms) => new Promise((res) => setTimeout(res, ms * speed()));

// ---------------------------------------------------------------- snowfall
function snowfall(canvas, count, [rMin, rMax], [aMin, aMax]) {
  const ctx = canvas.getContext('2d');
  let w, h, dpr;
  const flakes = [];
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.width = innerWidth * dpr; h = canvas.height = innerHeight * dpr;
  };
  resize(); addEventListener('resize', resize);
  const n = reduceMotion ? Math.round(count / 3) : count;
  for (let i = 0; i < n; i++) {
    flakes.push({ x: Math.random(), y: Math.random(), r: rMin + Math.random() * (rMax - rMin), a: aMin + Math.random() * (aMax - aMin), s: 0.3 + Math.random() * 0.7, p: Math.random() * 6.28 });
  }
  let t = 0;
  const tick = () => {
    t += 0.01;
    const wind = Math.sin(t * 0.7) * 0.35 + 0.15;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      const v = (reduceMotion ? 0.3 : 1) * f.s * (0.6 + f.r / rMax);
      f.y += v * 0.0016;
      f.x += (wind * 0.0009 + Math.sin(t * 2 + f.p) * 0.0004) * f.s;
      if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      if (f.x > 1.02) f.x = -0.02; else if (f.x < -0.02) f.x = 1.02;
      const x = f.x * w, y = f.y * h, r = f.r * dpr;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${f.a})`);
      g.addColorStop(0.6, `rgba(235,240,255,${f.a * 0.7})`);
      g.addColorStop(1, 'rgba(224,231,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(tick);
  };
  tick();
}
snowfall($('snow-back'), 160, [0.8, 2.6], [0.35, 0.85]);
snowfall($('snow-front'), 28, [2.5, 5], [0.5, 0.9]);

// ---------------------------------------------------------------- grid DOM
const queen = new Character($('queen'));
const gridEl = $('grid'), fxEl = $('fx'), frameEl = document.querySelector('.frame');
const cells = []; // cells[c][r] = { el, sym }
for (let c = 0; c < COLS; c++) cells.push([]);
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const el = document.createElement('div');
    el.className = 'cell'; el.dataset.c = c; el.setAttribute('role', 'gridcell');
    const sym = document.createElement('div');
    sym.className = 'sym';
    el.append(sym); gridEl.append(el);
    cells[c][r] = { el, sym };
  }
}
const step = () => cells[0][1].el.offsetTop - cells[0][0].el.offsetTop;

function setCell(c, r, cell) {
  const { el, sym } = cells[c][r];
  sym.innerHTML = symbolSvg(cell);
  el.setAttribute('aria-label', cell.s === 'M' ? `Icicle Orb x${cell.m}` : SYMBOL_NAMES[cell.s]);
  el.className = 'cell';
  el.dataset.s = cell.s;
  // The light sweep is masked to the symbol's own shape.
  if (SYMBOL_ART[cell.s]) sym.style.setProperty('--img', `url("${SYMBOL_ART[cell.s]}")`);
  else sym.style.removeProperty('--img');
}

// Snow dust where a symbol lands, plus a flash for the special symbols.
const LAND_FLASH = { W: 'land-wild', S: 'land-scatter', M: 'land-orb' };
function landFx(c, r, cell) {
  const { el } = cells[c][r];
  const flash = LAND_FLASH[cell.s];
  if (flash) {
    el.classList.add(flash);
    setTimeout(() => el.classList.remove(flash), 900);
  }
  sprite('land', c, r, { life: 600 });
  if (flash) sprite('orb', c, r, { life: 800 });
}

// Draw a grid, dropping each cell from `fall[c][r]` rows above.
function renderGrid(grid, fall, stagger = 0) {
  const s = step();
  let longest = 0;
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      setCell(c, r, grid[c][r]);
      const f = fall ? fall[c][r] : 0;
      if (!f) continue;
      const delay = (c * stagger + (ROWS - r) * 18) * speed();
      const duration = (300 + f * 60) * speed();
      longest = Math.max(longest, delay + duration);
      // Fall with a slight stretch and blur, squash on impact, then a small bounce.
      cells[c][r].sym.animate(
        [
          { transform: `translateY(${-f * s}px) scale(.94, 1.08)`, filter: 'blur(1.2px)', easing: 'cubic-bezier(.55,0,1,.45)' },
          { transform: 'translateY(0) scale(.95, 1.07)', filter: 'blur(0px)', offset: 0.68, easing: 'ease-out' },
          { transform: 'translateY(0) scale(1.13, .85)', filter: 'blur(0px)', offset: 0.77, easing: 'ease-out' },
          { transform: 'translateY(-8px) scale(.97, 1.04)', filter: 'blur(0px)', offset: 0.88, easing: 'ease-in' },
          { transform: 'translateY(0) scale(1)', filter: 'blur(0px)' },
        ],
        { duration, delay, fill: 'backwards' },
      );
      const cell = grid[c][r];
      setTimeout(() => landFx(c, r, cell), delay + duration * 0.7);
    }
  }
  return new Promise((res) => setTimeout(res, longest + 30));
}

function clearOut() {
  const s = step();
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const a = cells[c][r].sym.animate(
      [{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${(ROWS + 1) * s}px)`, opacity: 0.2 }],
      { duration: 240 * speed(), delay: c * 25 * speed(), easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' },
    );
    a.onfinish = () => a.cancel();
  }
  return wait(240 + COLS * 25);
}

// ---------------------------------------------------------------- fx
// Sprite effects rendered with HyperFrames (motion-reels/): shatter, land, sparkle, orb.
function sprite(kind, c, r, { color, loop = false, life } = {}) {
  if (reduceMotion) return null;
  const { el } = cells[c][r];
  const { x, y } = rectIn(el);
  const p = document.createElement('i');
  p.className = `sprite ${kind}${loop ? ' loop' : ''}`;
  p.style.left = `${x}px`; p.style.top = `${y + (kind === 'land' ? el.offsetHeight * 0.12 : 0)}px`;
  if (color) p.style.setProperty('--c', color);
  fxEl.append(p);
  if (!loop) setTimeout(() => p.remove(), life || 800);
  return p;
}

function rectIn(el) {
  const a = el.getBoundingClientRect(), b = fxEl.getBoundingClientRect();
  return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
}
function shards(c, r, color) {
  if (reduceMotion) return;
  const { x, y } = rectIn(cells[c][r].el);
  for (let i = 0; i < 6; i++) {
    const p = document.createElement('i');
    p.className = 'shard';
    const ang = Math.random() * 6.28, d = 30 + Math.random() * 40;
    p.style.cssText = `left:${x}px;top:${y}px;--c:${color};--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d}px`;
    fxEl.append(p);
    setTimeout(() => p.remove(), 700);
  }
}
function twinkle(c, r, color) {
  if (reduceMotion) return;
  const { x, y } = rectIn(cells[c][r].el), h = cells[c][r].el.offsetHeight;
  for (let i = 0; i < 3; i++) {
    const p = document.createElement('i');
    p.className = 'twinkle';
    p.style.cssText = `left:${x + (Math.random() - 0.5) * h * 0.9}px;top:${y + (Math.random() - 0.5) * h * 0.9}px;--c:${color};animation-delay:${i * 180 + Math.random() * 120}ms`;
    fxEl.append(p);
    setTimeout(() => p.remove(), 1400);
  }
}
function tag(text, positions) {
  const pts = positions.map(([c, r]) => rectIn(cells[c][r].el));
  const x = pts.reduce((a, p) => a + p.x, 0) / pts.length, y = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  const t = document.createElement('div');
  t.className = 'win-tag'; t.textContent = text;
  t.style.left = `${x}px`; t.style.top = `${y}px`;
  fxEl.append(t);
  setTimeout(() => t.remove(), 1200);
}
const calloutEl = $('callout');
async function callout(html, ms = 1300) {
  calloutEl.innerHTML = html;
  calloutEl.classList.remove('show'); void calloutEl.offsetWidth; calloutEl.classList.add('show');
  await wait(ms);
}

// ---------------------------------------------------------------- HUD
function updateHud() {
  $('balance').textContent = fmt(state.balance);
  $('bet').textContent = fmt(bet());
  $('price-snow').textContent = fmt(BUY_PRICE.snow * bet());
  $('price-aurora').textContent = fmt(BUY_PRICE.aurora * bet());
  document.querySelectorAll('[data-buy]').forEach((b) => { b.disabled = BUY_PRICE[b.dataset.buy] * bet() > state.balance; });
}
function setWin(v) { $('win').textContent = fmt(v); }
function setDrift(cleared, mode) {
  const th = DRIFT_THRESHOLD[mode], pct = Math.min(cleared / th, 1) * 100;
  const track = $('drift-track'), prev = parseFloat(track.style.getPropertyValue('--fill')) || 0;
  track.style.setProperty('--fill', `${pct}%`);
  track.classList.toggle('full', pct >= 100);
  if (pct > prev && !reduceMotion) { // a little snow burst at the surface as it rises
    track.classList.remove('gain'); void track.offsetWidth; track.classList.add('gain');
  }
  $('drift-num').textContent = `${Math.min(cleared, th)} / ${th}`;
}
function bump(el, text) { el.textContent = text; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

// ---------------------------------------------------------------- play one spin
async function animateSpin(spin, fsCtx) {
  const b = bet();
  const mode = spin.mode;
  setDrift(0, mode);
  await clearOut();
  await renderGrid(spin.initial, spin.initial.map((col) => col.map(() => ROWS)), 70);
  let shown = fsCtx ? fsCtx.before : 0;

  for (const ev of spin.events) {
    if (ev.type === 'frostTouch') {
      queen.react('frostTouch');
      callout(`Frost Touch!<small>${SYMBOL_NAMES[ev.sym]} spreads</small>`, 0);
      for (const [c, r] of ev.cells) cells[c][r].el.classList.add('frosted');
      await wait(380);
      for (const [c, r] of ev.cells) { setCell(c, r, ev.grid[c][r]); cells[c][r].el.classList.add('to-wild'); sprite('orb', c, r); }
      await wait(900);
    } else if (ev.type === 'tumble') {
      const inWin = new Set();
      for (const w of ev.wins) for (const [c, r] of w.cells) {
        inWin.add(c * ROWS + r);
        cells[c][r].el.classList.add('win');
        cells[c][r].el.style.setProperty('--glow', GLOW[w.sym]);
      }
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (!inWin.has(c * ROWS + r)) cells[c][r].el.classList.add('dim');
      for (const w of ev.wins) tag(`${w.size}× ${fmt(w.pay * b)}`, w.cells);
      const sparkles = [];
      for (const w of ev.wins) for (const [c, r] of w.cells) { twinkle(c, r, GLOW[w.sym]); sparkles.push(sprite('sparkle', c, r, { color: GLOW[w.sym], loop: true })); }
      shown += ev.win * b;
      setWin(shown);
      await wait(state.turbo ? 700 : 950);
      for (const p of sparkles) p?.remove();
      for (const w of ev.wins) for (const [c, r] of w.cells) { cells[c][r].el.classList.add('shatter'); sprite('shatter', c, r, { color: GLOW[w.sym], life: 700 }); shards(c, r, GLOW[w.sym]); }
      await wait(330);
      setDrift(ev.cleared, mode);
      await renderGrid(ev.grid, ev.fall);
      await wait(120);
    } else if (ev.type === 'blizzard') {
      frameEl.classList.add('blizzard');
      playFx('blizzard', $('fx-mid'));
      queen.react('blizzard');
      await callout(`Blizzard!<small>${SYMBOL_NAMES[ev.sym]} freeze into Wilds</small>`, 900);
      for (const [c, r] of ev.cells) { setCell(c, r, ev.grid[c][r]); cells[c][r].el.classList.add('to-wild'); sprite('orb', c, r); }
      await wait(900);
      frameEl.classList.remove('blizzard');
    } else if (ev.type === 'orbs') {
      for (const o of ev.orbs) { cells[o.c][o.r].el.classList.add('orb-hit'); sprite('orb', o.c, o.r); }
      queen.react('cast');
      if (ev.mode === 'base') {
        await callout(`Icicle Orbs x${ev.orbSum}`, 900);
      } else {
        await callout(`+x${ev.orbSum}<small>Multiplier now x${ev.applied}</small>`, 900);
        bump($('fs-mult'), `x${ev.applied}`);
      }
    }
  }
  // Small wins get a nod; big ones are celebrated by bigWin().
  if (spin.total > 0 && spin.total < 20 && !spin.events.some((e) => e.type === 'blizzard' || e.type === 'orbs')) queen.react('win');
  const end = (fsCtx ? fsCtx.after : spin.total) * b;
  if (spin.total > 0) setWin(fsCtx ? Math.min(end, MAX_WIN * b) : end);
  return spin.total;
}

// ---------------------------------------------------------------- overlays
// Fade an overlay out, then hide it.
function hideOverlay(el) {
  el.classList.add('out');
  el._hideT = setTimeout(() => { el.hidden = true; el.classList.remove('out'); }, 280);
}
function showOverlay(el) {
  clearTimeout(el._hideT);
  el.classList.remove('out');
  el.hidden = false;
}

function banner(kicker, title, text, button = 'Continue', autoMs = 0) {
  $('banner-kicker').textContent = kicker; $('banner-title').textContent = title; $('banner-text').innerHTML = text;
  $('banner-go').textContent = button;
  showOverlay($('banner'));
  return new Promise((res) => {
    let timer;
    const done = () => { clearTimeout(timer); hideOverlay($('banner')); $('banner-go').onclick = null; res(); };
    $('banner-go').onclick = done;
    $('banner-go').focus();
    if (autoMs) timer = setTimeout(done, autoMs);
  });
}

function bigWin(amount, x) {
  if (x < 20) return Promise.resolve();
  const tier = x >= 100 ? 'EPIC WIN' : x >= 50 ? 'MEGA WIN' : 'BIG WIN';
  queen.react(x >= 100 ? 'epic' : 'bigWin');
  $('bigwin-tier').textContent = tier;
  showOverlay($('bigwin'));
  const stopFx = startWinFx($('bigwin-fx'), x >= 100 ? 'epic' : x >= 50 ? 'mega' : 'big');
  const amt = $('bigwin-amt');
  const dur = (state.turbo ? 1200 : 2600) * (x >= 100 ? 1.4 : 1);
  return new Promise((res) => {
    const t0 = performance.now();
    let skipped = false;
    const finish = () => { stopFx(); hideOverlay($('bigwin')); $('bigwin').onclick = null; setTimeout(res, 280); };
    $('bigwin').onclick = () => { if (skipped) finish(); skipped = true; };
    const tick = (now) => {
      const p = skipped ? 1 : Math.min((now - t0) / dur, 1);
      amt.textContent = fmt(amount * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 1300);
    };
    requestAnimationFrame(tick);
  });
}

// ---------------------------------------------------------------- free spins
async function playBonus(fs, auto) {
  const b = bet(), cfg = FS_CONFIG[fs.kind];
  await banner('Free Spins', cfg.name,
    `<b>${cfg.spins}</b> free spins. The multiplier starts at <b>x${cfg.startMult}</b> and every Icicle Orb on a winning spin adds to it for the rest of the bonus.`,
    'Start', auto ? 2600 : 0);
  // Frost sweeps over the screen; the scene turns into the bonus while it's covered.
  await playFx('wipe', $('fx-top'), { 0.8: () => {
    frameEl.classList.add('free');
    document.body.classList.add('fs-' + fs.kind);
    $('fs-hud').hidden = false;
  } });
  $('fs-name').textContent = cfg.name;
  $('fs-mult').textContent = `x${cfg.startMult}`;
  $('fs-win').textContent = fmt(0);
  let before = 0, global = cfg.startMult;
  for (const s of fs.spins) {
    $('fs-left').textContent = s.spinsLeft - s.retrigger;
    setWin(before * b);
    await animateSpin(s, { before: before * b, after: s.runningTotal });
    global = s.globalMult;
    $('fs-mult').textContent = `x${global}`;
    before = Math.min(s.runningTotal, MAX_WIN);
    $('fs-win').textContent = fmt(before * b);
    if (s.retrigger) { queen.react('cheer'); await callout(`+${s.retrigger} Free Spins!`, 1200); bump($('fs-left'), s.spinsLeft); }
    await wait(350);
  }
  frameEl.classList.remove('free');
  queen.react(fs.total >= 20 ? 'bigWin' : 'bow');
  await banner('Bonus complete', fmt(Math.min(fs.total, MAX_WIN) * b),
    `${fs.spins.length} spins played · final multiplier x${global}${fs.total >= MAX_WIN ? ' · <b>Max win reached!</b>' : ''}`,
    'Collect', auto ? 2600 : 0);
  await playFx('wipe', $('fx-top'), { 0.8: () => {
    document.body.classList.remove('fs-' + fs.kind);
    $('fs-hud').hidden = true;
  } });
}

// ---------------------------------------------------------------- round
async function play(buy) {
  if (state.busy) return;
  const b = bet(), cost = buy ? BUY_PRICE[buy] * b : b;
  if (cost > state.balance) { callout('Not enough balance'); stopAuto(); return; }
  state.busy = true;
  $('spin').classList.add('busy'); $('spin').disabled = true; $('buy-btn').disabled = true;
  state.balance -= cost; updateHud(); setWin(0);

  const round = playRound(rng, buy);
  if (round.base) {
    await animateSpin(round.base);
    if (round.fs) {
      queen.react('bonus');
      await callout(`${round.base.scatters} Snowglobes!`, 1300);
      await bigWin(round.base.total * b, round.base.total);
    }
  }
  if (buy) queen.react('bonus');
  if (round.fs) await playBonus(round.fs, state.autoLeft > 0);

  const won = round.total * b;
  setWin(won);
  await bigWin(won, round.total);
  state.balance += won;
  updateHud();
  state.busy = false;
  $('spin').classList.remove('busy'); $('spin').disabled = false; $('buy-btn').disabled = false;

  if (state.autoLeft > 0) {
    if (round.fs || round.total >= 50) return stopAuto();
    state.autoLeft--;
    $('auto').textContent = state.autoLeft ? `Auto ${state.autoLeft}` : 'Auto';
    if (state.autoLeft > 0) setTimeout(() => play(), 250 * speed()); else stopAuto();
  }
}
function stopAuto() { state.autoLeft = 0; $('auto').textContent = 'Auto'; $('auto').setAttribute('aria-pressed', 'false'); }

// ---------------------------------------------------------------- info page
function buildInfo() {
  const sizes = [5, 8, 10, 12, 15];
  const icon = (s) => `<div class="ico">${artImg(s)}</div>`;
  const pays = Object.keys(PAYTABLE).reverse().map((s) => `
    <div class="pay-item">${icon(s)}<div><b>${SYMBOL_NAMES[s]}</b>
      <small>${sizes.map((n) => `${n}${n === 15 ? '+' : ''}: ${PAYTABLE[s][Math.min(n, 15) - 5]}x`).join('<br>')}</small></div></div>`).join('');
  $('info-body').innerHTML = `
    <p>A 6×5 grid. Wins are <b>clusters of 5 or more</b> matching symbols touching up, down, left or right. Pays are multiples of the bet.</p>
    <div class="pay-grid">${pays}</div>
    <div class="pay-grid">
      <div class="pay-item">${icon('W')}<div><b>Frost Rune</b><small>Wild. Joins any cluster.</small></div></div>
      <div class="pay-item">${icon('S')}<div><b>Snowglobe</b><small>3 = Snowbound, 4+ = Aurora Night.</small></div></div>
      <div class="pay-item"><div class="ico">${orbSvg(10)}</div><div><b>Icicle Orb</b><small>x2 to x100. Stays through the avalanche.</small></div></div>
    </div>
    <h3>Avalanche</h3><p>Winning symbols shatter, the rest fall, and new symbols drop in. This repeats while new clusters form.</p>
    <h3>Icicle Orbs</h3><p>When the avalanche stops, if the spin won anything, the values of all orbs on the grid are added together and multiply the spin's win.</p>
    <h3>Snowdrift &amp; Blizzard</h3><p>Every shattered symbol fills the Snowdrift meter. If it's full when the avalanche stops (${DRIFT_THRESHOLD.base} in the base game, ${DRIFT_THRESHOLD.snow} in Snowbound, ${DRIFT_THRESHOLD.aurora} in Aurora Night), a Blizzard turns the most common crystal on the grid Wild and the avalanche continues. Once per spin.</p>
    <h3>Frost Touch</h3><p>On about 1 in ${Math.round(1 / FROST_TOUCH_CHANCE)} base spins, the Snow Queen's touch freezes a patch of 5 to 8 neighbouring cells into the same premium symbol.</p>
    <h3>Free Spins</h3><p><b>Snowbound:</b> ${FS_CONFIG.snow.spins} spins, multiplier starts at x${FS_CONFIG.snow.startMult}. <b>Aurora Night:</b> ${FS_CONFIG.aurora.spins} spins, multiplier starts at x${FS_CONFIG.aurora.startMult}, and orbs are more frequent with higher values. In both, orb values on a winning spin are added to a multiplier that persists for the whole bonus. 3+ Snowglobes during free spins add ${RETRIGGER_SPINS} spins (40 spins at most).</p>
    <h3>Limits</h3><p>Maximum win ${MAX_WIN.toLocaleString()}x the bet; the round ends when it is reached. Simulated RTP ≈ 96% (base game and both bonus buys). Demo credits only, no real money.</p>`;
}
buildInfo();

// ---------------------------------------------------------------- wiring
function openModal(id) { $(id).hidden = false; }
document.querySelectorAll('.overlay [data-close]').forEach((b) => b.addEventListener('click', () => { b.closest('.overlay').hidden = true; }));
$('spin').addEventListener('click', () => play());
$('bet-down').addEventListener('click', () => { if (!state.busy && state.betIdx > 0) { state.betIdx--; updateHud(); } });
$('bet-up').addEventListener('click', () => { if (!state.busy && state.betIdx < BETS.length - 1) { state.betIdx++; updateHud(); } });
$('turbo').addEventListener('click', () => { state.turbo = !state.turbo; $('turbo').setAttribute('aria-pressed', state.turbo); });
$('auto').addEventListener('click', () => { if (state.autoLeft) stopAuto(); else if (!state.busy) openModal('auto-modal'); });
document.querySelectorAll('[data-auto]').forEach((b) => b.addEventListener('click', () => {
  $('auto-modal').hidden = true;
  state.autoLeft = Number(b.dataset.auto);
  $('auto').textContent = `Auto ${state.autoLeft}`; $('auto').setAttribute('aria-pressed', 'true');
  play();
}));
$('buy-btn').addEventListener('click', () => { if (!state.busy) { updateHud(); openModal('buy-modal'); } });
document.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', () => { $('buy-modal').hidden = true; play(b.dataset.buy); }));
$('info-btn').addEventListener('click', () => openModal('info-modal'));
addEventListener('keydown', (e) => {
  if (e.code !== 'Space') return;
  const open = [...document.querySelectorAll('.overlay')].find((o) => !o.hidden);
  if (open || $('intro')) return;
  e.preventDefault();
  play();
});

// Between spins, a random symbol catches the light now and then.
setInterval(() => {
  if (state.busy || document.hidden || reduceMotion) return;
  const { el } = cells[Math.floor(Math.random() * COLS)][Math.floor(Math.random() * ROWS)];
  if (el.dataset.s === 'M' || el.classList.contains('glint')) return;
  el.classList.add('glint');
  setTimeout(() => el.classList.remove('glint'), 1100);
}, 1300);

// Keep balance and bet across page reloads where the host supports it.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ balance: state.balance, betIdx: state.betIdx }));
const restore = (d) => {
  if (d && Number.isFinite(d.balance)) state.balance = d.balance;
  if (d && Number.isInteger(d.betIdx) && d.betIdx >= 0 && d.betIdx < BETS.length) state.betIdx = d.betIdx;
  updateHud();
};
if (hot?.ready) hot.ready(restore); else restore(hot?.data);

// Opening board.
const intro = [];
for (let c = 0; c < COLS; c++) {
  intro.push([]);
  for (let r = 0; r < ROWS; r++) intro[c].push({ s: ['L1', 'L2', 'H1', 'L3', 'H2', 'L4', 'H3', 'H4'][(c * 3 + r * 5) % 8] });
}
intro[2][2] = { s: 'W' }; intro[4][1] = { s: 'S' }; intro[1][3] = { s: 'M', m: 10 };
updateHud();
setDrift(0, 'base');
renderGrid(intro, intro.map((col) => col.map(() => ROWS)), 80);

// HyperFrames clips: fetch early, then the splash; the queen greets the player when it closes.
preloadFx($('fx-mid'));
playIntro($('intro')).then(() => queen.perform('wave'));
// Test hook: ?debug exposes a few moments so they can be triggered on demand.
if (new URLSearchParams(location.search).has('debug')) window.__ff = { bigWin, playFx, queen };
