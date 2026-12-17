// Frostfall math engine. Pure functions, no DOM: the browser and the RTP
// simulator run the same code. A round produces a replayable list of events
// (like a Stake "book"), which the front end animates.

export const COLS = 6;
export const ROWS = 5;
export const MIN_CLUSTER = 5;
export const MAX_WIN = 10000; // x bet
export const FS_SPIN_CAP = 40;

export const LOWS = ['L1', 'L2', 'L3', 'L4'];
export const HIGHS = ['H1', 'H2', 'H3', 'H4'];
export const PAYING = [...LOWS, ...HIGHS];

// Pay in x bet for cluster sizes 5,6,...,14,15+.
export const PAYTABLE = {
  L1: [0.3, 0.4, 0.5, 0.7, 0.8, 1, 1.4, 1.7, 2.5, 3.5, 7],
  L2: [0.4, 0.5, 0.7, 0.8, 1, 1.4, 1.7, 2, 3.5, 4, 8],
  L3: [0.5, 0.7, 0.8, 1, 1.4, 1.7, 2, 2.5, 4, 5, 10],
  L4: [0.7, 0.8, 1, 1.4, 1.7, 2, 2.5, 3.5, 5, 7, 14],
  H1: [0.8, 1, 1.4, 1.7, 2.5, 3.5, 4, 5, 8, 10, 20],
  H2: [1, 1.4, 1.7, 2.5, 3.5, 4, 5, 7, 10, 14, 25],
  H3: [1.4, 1.7, 2.5, 3.5, 4, 5, 7, 8, 14, 17, 40],
  H4: [1.7, 2.5, 3.5, 5, 7, 8, 10, 14, 20, 25, 80],
};

export const SYMBOL_NAMES = {
  L1: 'Ice Shard', L2: 'Mint Crystal', L3: 'Lilac Crystal', L4: 'Rose Crystal',
  H1: 'Snowflake', H2: 'Snowy Pine', H3: 'Golden Bell', H4: 'Snow Queen Crown',
  W: 'Frost Rune (Wild)', S: 'Snowglobe (Scatter)', M: 'Icicle Orb (Multiplier)',
};

// Per-cell symbol weights for each mode.
export const WEIGHTS = {
  base:   { L1: 22, L2: 20, L3: 18, L4: 16, H1: 11, H2: 9, H3: 7, H4: 5, W: 1.35, S: 1.15, M: 0.9 },
  snow:   { L1: 22, L2: 20, L3: 18, L4: 16, H1: 11, H2: 9, H3: 7, H4: 5, W: 5.3, S: 1.0, M: 7.5 },
  aurora: { L1: 22, L2: 20, L3: 18, L4: 16, H1: 11, H2: 9, H3: 7, H4: 5, W: 5, S: 1.0, M: 8 },
};

export const ORB_VALUES = {
  base:   [[2, 400], [3, 250], [4, 150], [5, 100], [10, 50], [15, 20], [20, 12], [25, 8], [50, 4], [100, 1]],
  snow:   [[2, 400], [3, 250], [4, 150], [5, 100], [10, 50], [15, 20], [20, 12], [25, 8], [50, 4], [100, 1]],
  aurora: [[2, 250], [3, 220], [4, 160], [5, 120], [10, 70], [15, 30], [20, 18], [25, 10], [50, 5], [100, 2]],
};

export const FROST_TOUCH_CHANCE = 1 / 18; // base game only
export const DRIFT_THRESHOLD = { base: 22, snow: 15, aurora: 14 };
export const FS_CONFIG = {
  snow:   { name: 'Snowbound', spins: 10, startMult: 1 },
  aurora: { name: 'Aurora Night', spins: 12, startMult: 3 },
};
export const RETRIGGER_SPINS = 5;

// Bonus buy prices (x bet), derived from simulation so the buy RTP is ~96%.
export const BUY_PRICE = { snow: 77, aurora: 134 };

// ---------------------------------------------------------------- RNG
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted(rng, entries, total) {
  let x = rng() * total;
  for (const [v, w] of entries) {
    x -= w;
    if (x < 0) return v;
  }
  return entries[entries.length - 1][0];
}

const tables = {};
function table(mode) {
  if (!tables[mode]) {
    const sym = Object.entries(WEIGHTS[mode]);
    const orb = ORB_VALUES[mode];
    tables[mode] = {
      sym, symTotal: sym.reduce((a, [, w]) => a + w, 0),
      orb, orbTotal: orb.reduce((a, [, w]) => a + w, 0),
    };
  }
  return tables[mode];
}

let nextId = 1;
function newCell(rng, mode) {
  const t = table(mode);
  const s = pickWeighted(rng, t.sym, t.symTotal);
  const cell = { s, id: nextId++ };
  if (s === 'M') cell.m = pickWeighted(rng, t.orb, t.orbTotal);
  return cell;
}

const cloneGrid = (g) => g.map((col) => col.map((c) => ({ ...c })));

function fillGrid(rng, mode) {
  const g = [];
  for (let c = 0; c < COLS; c++) {
    g.push([]);
    for (let r = 0; r < ROWS; r++) g[c].push(newCell(rng, mode));
  }
  return g;
}

// ---------------------------------------------------------------- clusters
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function payFor(sym, size) {
  return PAYTABLE[sym][Math.min(size, 15) - MIN_CLUSTER];
}

export function findClusters(g) {
  const wins = [];
  for (const sym of PAYING) {
    const seen = new Set();
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        if (g[c][r].s !== sym || seen.has(c * ROWS + r)) continue;
        const local = new Set([c * ROWS + r]);
        const stack = [[c, r]];
        while (stack.length) {
          const [x, y] = stack.pop();
          if (g[x][y].s === sym) seen.add(x * ROWS + y);
          for (const [dx, dy] of DIRS) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
            const k = nx * ROWS + ny;
            if (local.has(k)) continue;
            const s = g[nx][ny].s;
            if (s === sym || s === 'W') { local.add(k); stack.push([nx, ny]); }
          }
        }
        if (local.size >= MIN_CLUSTER) {
          const cells = [...local].map((k) => [Math.floor(k / ROWS), k % ROWS]);
          wins.push({ sym, size: local.size, cells, pay: payFor(sym, local.size) });
        }
      }
    }
  }
  return wins;
}

// Remove cells, let the rest fall, refill from the top.
// fall[c][r] = how many rows the cell now at (c, r) dropped.
function collapse(g, removed, rng, mode) {
  const out = [], fall = [];
  for (let c = 0; c < COLS; c++) {
    const kept = [];
    for (let r = ROWS - 1; r >= 0; r--) if (!removed.has(c * ROWS + r)) kept.push([g[c][r], r]);
    const col = new Array(ROWS), f = new Array(ROWS);
    kept.forEach(([cell, oldR], i) => { const nr = ROWS - 1 - i; col[nr] = cell; f[nr] = nr - oldR; });
    const n = ROWS - kept.length;
    for (let r = 0; r < n; r++) { col[r] = newCell(rng, mode); f[r] = n; }
    out.push(col); fall.push(f);
  }
  return { grid: out, fall };
}

function frostTouch(g, rng) {
  const sym = HIGHS[Math.floor(rng() * HIGHS.length)];
  const size = 5 + Math.floor(rng() * 4);
  const ok = (c, r) => g[c][r].s !== 'S' && g[c][r].s !== 'M';
  let start;
  for (let i = 0; i < 50 && !start; i++) {
    const c = Math.floor(rng() * COLS), r = Math.floor(rng() * ROWS);
    if (ok(c, r)) start = [c, r];
  }
  if (!start) return null;
  const region = [start], inR = new Set([start[0] * ROWS + start[1]]);
  while (region.length < size) {
    const frontier = [];
    for (const [c, r] of region) for (const [dx, dy] of DIRS) {
      const nx = c + dx, ny = r + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || inR.has(nx * ROWS + ny) || !ok(nx, ny)) continue;
      frontier.push([nx, ny]);
    }
    if (!frontier.length) break;
    const pick = frontier[Math.floor(rng() * frontier.length)];
    inR.add(pick[0] * ROWS + pick[1]);
    region.push(pick);
  }
  const grid = cloneGrid(g);
  for (const [c, r] of region) grid[c][r] = { s: sym, id: nextId++ };
  return { sym, cells: region, grid };
}

function blizzard(g) {
  const counts = {};
  for (const col of g) for (const cell of col) if (LOWS.includes(cell.s)) counts[cell.s] = (counts[cell.s] || 0) + 1;
  const sym = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  if (!sym) return null;
  const grid = cloneGrid(g), cells = [];
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    if (grid[c][r].s === sym) { grid[c][r] = { s: 'W', id: nextId++ }; cells.push([c, r]); }
  }
  return { sym, cells, grid };
}

// ---------------------------------------------------------------- one spin
// mode: 'base' | 'snow' | 'aurora'. globalMult is the free-spin multiplier
// before this spin (ignored in base).
export function playSpin(rng, mode = 'base', globalMult = 1) {
  let grid = fillGrid(rng, mode);
  const initial = cloneGrid(grid);
  const events = [];
  let baseWin = 0, cleared = 0, blizzardUsed = false;

  if (mode === 'base' && rng() < FROST_TOUCH_CHANCE) {
    const ft = frostTouch(grid, rng);
    if (ft) { events.push({ type: 'frostTouch', ...ft }); grid = ft.grid; }
  }

  for (let guard = 0; guard < 200; guard++) {
    const wins = findClusters(grid);
    if (wins.length) {
      const removed = new Set();
      let win = 0;
      for (const w of wins) { win += w.pay; for (const [c, r] of w.cells) removed.add(c * ROWS + r); }
      baseWin += win;
      cleared += removed.size;
      const { grid: next, fall } = collapse(grid, removed, rng, mode);
      events.push({ type: 'tumble', wins, win, cleared, grid: next, fall });
      grid = next;
      continue;
    }
    if (!blizzardUsed && cleared >= DRIFT_THRESHOLD[mode]) {
      blizzardUsed = true;
      const bz = blizzard(grid);
      if (bz) { events.push({ type: 'blizzard', ...bz }); grid = bz.grid; continue; }
    }
    break;
  }

  const orbs = [];
  let scatters = 0;
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    if (grid[c][r].s === 'M') orbs.push({ c, r, m: grid[c][r].m });
    if (grid[c][r].s === 'S') scatters++;
  }
  const orbSum = orbs.reduce((a, o) => a + o.m, 0);

  let total = baseWin, newGlobal = globalMult, applied = 1;
  if (baseWin > 0) {
    if (mode === 'base') {
      if (orbSum > 0) { applied = orbSum; total = baseWin * orbSum; }
    } else {
      // Orbs feed the persistent multiplier; it starts at x1 (Snowbound) or x3 (Aurora).
      newGlobal = globalMult + orbSum;
      applied = newGlobal;
      total = baseWin * newGlobal;
    }
  }
  if (baseWin > 0 && orbs.length) events.push({ type: 'orbs', orbs, orbSum, applied, mode });

  return { mode, initial, events, final: grid, baseWin, orbSum, applied, total, scatters, cleared, globalMult: newGlobal };
}

// ---------------------------------------------------------------- free spins
export function playFreeSpins(rng, kind) {
  const cfg = FS_CONFIG[kind];
  let left = cfg.spins, played = 0, global = cfg.startMult, total = 0;
  const spins = [];
  while (left > 0 && played < FS_SPIN_CAP) {
    left--; played++;
    const s = playSpin(rng, kind, global);
    global = s.globalMult;
    total += s.total;
    let retrigger = 0;
    if (s.scatters >= 3 && played + left < FS_SPIN_CAP) {
      retrigger = Math.min(RETRIGGER_SPINS, FS_SPIN_CAP - played - left);
      left += retrigger;
    }
    spins.push({ ...s, retrigger, spinsLeft: left, runningTotal: total });
    if (total >= MAX_WIN) { total = MAX_WIN; break; }
  }
  return { kind, name: cfg.name, spins, total, globalMult: global };
}

// ---------------------------------------------------------------- full round
// Returns everything in x bet. buy: undefined | 'snow' | 'aurora'.
export function playRound(rng, buy) {
  if (buy) {
    const fs = playFreeSpins(rng, buy);
    return { base: null, fs, total: Math.min(fs.total, MAX_WIN), capped: fs.total >= MAX_WIN };
  }
  const base = playSpin(rng, 'base');
  let total = base.total, fs = null;
  if (total < MAX_WIN && base.scatters >= 3) {
    fs = playFreeSpins(rng, base.scatters >= 4 ? 'aurora' : 'snow');
    total += fs.total;
  }
  const capped = total >= MAX_WIN;
  return { base, fs, total: Math.min(total, MAX_WIN), capped };
}
