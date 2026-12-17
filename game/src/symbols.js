// Frostfall symbol art: painted images for the symbols, SVG for the
// multiplier orbs (their numbers change, so they're drawn in code).
import l1 from '../assets/symbols/l1.webp';
import l2 from '../assets/symbols/l2.webp';
import l3 from '../assets/symbols/l3.webp';
import l4 from '../assets/symbols/l4.webp';
import h1 from '../assets/symbols/h1.webp';
import h2 from '../assets/symbols/h2.webp';
import h3 from '../assets/symbols/h3.webp';
import h4 from '../assets/symbols/h4.webp';
import w from '../assets/symbols/w.webp';
import sc from '../assets/symbols/s.webp';

const rg = (id, stops, cx = 0.35, cy = 0.3) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="0.8">${stops
    .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
const svg = (defs, body) =>
  `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
// Painted symbol art (game/assets/symbols). The build inlines each file as a
// data URL; at start-up they become short blob URLs so the 30 grid cells
// don't each carry a copy of the image text.

function toBlobUrl(url) {
  if (!url.startsWith('data:')) return url;
  try {
    const comma = url.indexOf(',');
    const mime = url.slice(5, url.indexOf(';'));
    const bin = atob(url.slice(comma + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  } catch {
    return url;
  }
}

export const SYMBOL_ART = Object.fromEntries(
  Object.entries({ L1: l1, L2: l2, L3: l3, L4: l4, H1: h1, H2: h2, H3: h3, H4: h4, W: w, S: sc })
    .map(([k, v]) => [k, toBlobUrl(v)]),
);
export const artImg = (s) => `<img src="${SYMBOL_ART[s]}" alt="" draggable="false">`;

// Multiplier orbs change colour by value tier: ice, teal, violet, rose, gold.
const ORB_TIERS = [
  [2, ['#e0f2fe', '#38bdf8', '#1e40af']],
  [5, ['#ccfbf1', '#2dd4bf', '#115e59']],
  [10, ['#f3e8ff', '#a78bfa', '#5b21b6']],
  [25, ['#ffe4e6', '#fb7185', '#9f1239']],
  [50, ['#fef9c3', '#facc15', '#a16207']],
];
export function orbSvg(value) {
  let cols = ORB_TIERS[0][1];
  for (const [min, c] of ORB_TIERS) if (value >= min) cols = c;
  const id = `o${value}`;
  return svg(rg(id, [[0, cols[0]], [0.55, cols[1]], [1, cols[2]]]),
    `<path d="M24 14 L30 30 M50 4 L50 22 M76 14 L70 30" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/>
     <circle cx="50" cy="56" r="38" fill="url(#${id})" stroke="#fff" stroke-width="3"/>
     <path d="M28 42 Q36 26 52 24" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>
     <text x="50" y="${value >= 100 ? 66 : 68}" text-anchor="middle" font-size="${value >= 100 ? 24 : 30}" font-weight="900" fill="#fff" stroke="#0f172a" stroke-width="1.4" paint-order="stroke" font-family="system-ui, sans-serif">x${value}</text>`);
}

export const symbolSvg = (cell) => (cell.s === 'M' ? orbSvg(cell.m) : artImg(cell.s));
