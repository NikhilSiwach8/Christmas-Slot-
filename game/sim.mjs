// RTP simulation: node game/sim.mjs [rounds] [seed]
import { playRound, playFreeSpins, mulberry32, MAX_WIN } from './src/engine.js';

const N = Number(process.argv[2] || 1_000_000);
const seed = Number(process.argv[3] || 12345);
const rng = mulberry32(seed);

let total = 0, baseTotal = 0, fsTotal = 0, hits = 0, snow = 0, aurora = 0, frost = 0, bliz = 0, maxWin = 0, capped = 0;
let sq = 0;
const buckets = { '0': 0, '<1x': 0, '1-5x': 0, '5-20x': 0, '20-100x': 0, '100-1000x': 0, '1000x+': 0 };
for (let i = 0; i < N; i++) {
  const r = playRound(rng);
  total += r.total; sq += r.total * r.total;
  baseTotal += r.base.total;
  if (r.fs) { fsTotal += r.total - r.base.total; r.fs.kind === 'snow' ? snow++ : aurora++; }
  if (r.total > 0) hits++;
  if (r.base.events.some((e) => e.type === 'frostTouch')) frost++;
  if (r.base.events.some((e) => e.type === 'blizzard')) bliz++;
  if (r.capped) capped++;
  maxWin = Math.max(maxWin, r.total);
  const t = r.total;
  buckets[t === 0 ? '0' : t < 1 ? '<1x' : t < 5 ? '1-5x' : t < 20 ? '5-20x' : t < 100 ? '20-100x' : t < 1000 ? '100-1000x' : '1000x+']++;
}
const pct = (x) => (100 * x).toFixed(2) + '%';
const sd = Math.sqrt(sq / N - (total / N) ** 2);
console.log(`Rounds: ${N.toLocaleString()}  seed ${seed}`);
console.log(`RTP total: ${pct(total / N)}   (base ${pct(baseTotal / N)}, free spins ${pct(fsTotal / N)})`);
console.log(`RTP 95% CI: ±${pct(1.96 * sd / Math.sqrt(N))}   std dev ${sd.toFixed(2)}x`);
console.log(`Hit rate: 1 in ${(N / hits).toFixed(2)}`);
console.log(`Snowbound: 1 in ${(N / snow).toFixed(0)}   Aurora Night: 1 in ${(N / aurora).toFixed(0)}`);
console.log(`Frost Touch: 1 in ${(N / frost).toFixed(1)}   Blizzard: 1 in ${(N / bliz).toFixed(1)}`);
console.log(`Max win seen: ${maxWin.toFixed(2)}x   hit ${MAX_WIN}x cap: ${capped}`);
console.log('Distribution:', Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, pct(v / N)])));

const B = Math.max(20000, Math.floor(N / 20));
for (const kind of ['snow', 'aurora']) {
  let s = 0;
  for (let i = 0; i < B; i++) s += Math.min(playFreeSpins(rng, kind).total, MAX_WIN);
  const avg = s / B;
  console.log(`${kind} bonus avg: ${avg.toFixed(1)}x  -> price for 96% RTP: ${(avg / 0.96).toFixed(0)}x`);
}
