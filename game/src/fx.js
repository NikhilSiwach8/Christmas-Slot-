// Full-screen effect clips rendered with HyperFrames (see /motion): transparent
// VP9 WebM files played over the game. Where a browser can't show VP9 alpha
// (Safari) or the player asked for reduced motion, every call resolves at once
// (or after the clip's time where the game needs to wait) and the CSS
// animations carry the moment instead.
/* global __FX_BASE__ */
const BASE = typeof __FX_BASE__ !== 'undefined' ? __FX_BASE__ : './assets/fx/';
const DUR = { intro: 4.5, wipe: 1.6, blizzard: 2, burst: 2.4, loop: 3 };

const ua = navigator.userAgent;
const safari = /safari/i.test(ua) && !/chrome|chromium|android|crios|fxios|edg/i.test(ua);
const probe = document.createElement('video');
export const fxOn = !safari && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !!probe.canPlayType('video/webm; codecs="vp09.00.10.08"');

const vids = {};
function video(name) {
  if (vids[name]) return vids[name];
  const v = document.createElement('video');
  v.src = `${BASE}${name}.webm`;
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  v.setAttribute('aria-hidden', 'true');
  v.className = `fx fx-${name}`;
  v.addEventListener('error', () => { v.dataset.broken = '1'; });
  vids[name] = v;
  return v;
}

// Start downloading the clips early so they play the moment they're needed.
export function preloadFx(host) {
  if (!fxOn) return;
  for (const n of ['wipe', 'blizzard', 'burst', 'loop']) host.append(video(n));
}

// Play a clip once inside `host`. Resolves when it ends (or would have ended);
// `marks` is { seconds: fn } for things that must happen at a point in the clip,
// such as swapping the scene while the frost covers the screen.
export function playFx(name, host, marks = {}, { hold = false } = {}) {
  const v = fxOn ? video(name) : null;
  const pending = Object.entries(marks).map(([t, fn]) => ({ t: +t, fn, done: false }));
  const fire = (now) => { for (const m of pending) if (!m.done && now >= m.t) { m.done = true; m.fn(); } };
  if (!v || v.dataset.broken) {
    fire(Infinity);
    return Promise.resolve();
  }
  if (v.parentNode !== host) host.append(v);
  v.loop = false;
  v.currentTime = 0;
  v.classList.add('on');
  return new Promise((res) => {
    let raf, timer;
    const finish = () => {
      if (!v.classList.contains('on')) return;
      cancelAnimationFrame(raf); clearTimeout(timer);
      fire(Infinity);
      if (!hold) v.classList.remove('on');
      res();
    };
    const tick = () => { fire(v.currentTime); raf = requestAnimationFrame(tick); };
    v.onended = finish;
    // Never let a stalled clip hold the game.
    timer = setTimeout(finish, (DUR[name] + 1.5) * 1000);
    v.play().then(tick, finish);
  });
}

// The big-win backdrop: the burst once, then the seamless loop until stopped.
export function startWinFx(host, tier) {
  if (!fxOn) return () => {};
  host.dataset.tier = tier;
  const loop = video('loop');
  if (loop.parentNode !== host) host.append(loop);
  loop.loop = true;
  let stopped = false;
  playFx('burst', host).then(() => {
    if (stopped) return;
    loop.currentTime = 0;
    loop.classList.add('on');
    loop.play().catch(() => {});
  });
  return () => {
    stopped = true;
    vids.burst?.classList.remove('on');
    loop.classList.remove('on');
    setTimeout(() => { if (!loop.classList.contains('on')) loop.pause(); }, 400);
  };
}

// The splash: resolves when the player taps through (or the clip can't play).
export function playIntro(overlay) {
  const btn = overlay.querySelector('.intro-play');
  overlay.hidden = false;
  return new Promise((res) => {
    let done = false;
    const close = () => {
      if (done) return;
      done = true;
      overlay.classList.add('out');
      setTimeout(() => { overlay.hidden = true; overlay.remove(); }, 600);
      res();
    };
    overlay.addEventListener('click', close);
    const showButton = () => btn.classList.add('show');
    if (!fxOn) { overlay.classList.add('static'); showButton(); return; }
    const host = overlay.querySelector('.intro-clip');
    playFx('intro', host, { 3.4: showButton }, { hold: true }).then(showButton);
  });
}
