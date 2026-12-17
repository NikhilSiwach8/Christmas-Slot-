// Frostfall symbol art: inline SVG, each symbol with its own smooth gradient
// so the board reads as a range of winter colours rather than one blue.

const lg = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops
    .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rg = (id, stops, cx = 0.35, cy = 0.3) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="0.8">${stops
    .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
const svg = (defs, body) =>
  `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
const shine = `<path d="M30 26 Q38 18 50 17" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/>`;

// A faceted gem shape used by the four low symbols, tinted per symbol.
function gem(id, top, mid, bottom, shape) {
  const defs = lg(`${id}a`, [[0, top], [0.5, mid], [1, bottom]], 0.4, 1) + lg(`${id}b`, [[0, '#ffffff'], [1, top]]);
  const shapes = {
    hex: ['M50 8 L86 29 L86 71 L50 92 L14 71 L14 29 Z', 'M50 8 L50 50 M86 29 L50 50 M14 29 L50 50 M50 92 L50 50 M86 71 L50 50 M14 71 L50 50'],
    diamond: ['M50 6 L90 50 L50 94 L10 50 Z', 'M10 50 L90 50 M50 6 L35 50 L50 94 M50 6 L65 50 L50 94'],
    drop: ['M50 6 C70 32 86 48 86 64 A36 30 0 0 1 14 64 C14 48 30 32 50 6 Z', 'M50 6 L50 94 M22 56 L50 72 L78 56'],
    heart: ['M50 90 L14 54 C2 40 10 14 32 14 C42 14 48 22 50 28 C52 22 58 14 68 14 C90 14 98 40 86 54 Z', 'M50 28 L50 90 M14 54 L50 50 L86 54'],
  };
  const [outline, facets] = shapes[shape];
  return svg(defs,
    `<path d="${outline}" fill="url(#${id}a)" stroke="#ffffffaa" stroke-width="2.5" stroke-linejoin="round"/>
     <path d="${facets}" stroke="#ffffff" stroke-width="1.6" opacity=".45" fill="none"/>
     <path d="${outline}" fill="url(#${id}b)" opacity=".18"/>${shine}`);
}

const snowflakeArm = (a) =>
  `<g transform="rotate(${a} 50 50)"><path d="M50 50 L50 10 M50 22 L41 14 M50 22 L59 14 M50 34 L40 27 M50 34 L60 27" /></g>`;

export const SYMBOL_SVG = {
  L1: gem('l1', '#e0f2fe', '#7dd3fc', '#2563eb', 'hex'),
  L2: gem('l2', '#d1fae5', '#5eead4', '#0f766e', 'diamond'),
  L3: gem('l3', '#f3e8ff', '#c4b5fd', '#6d28d9', 'drop'),
  L4: gem('l4', '#ffe4e6', '#fda4af', '#be123c', 'heart'),

  H1: svg(lg('h1', [[0, '#ffffff'], [0.55, '#bae6fd'], [1, '#818cf8']]) + rg('h1g', [[0, '#ffffff'], [1, '#c7d2fe00']]),
    `<circle cx="50" cy="50" r="44" fill="url(#h1g)" opacity=".55"/>
     <g stroke="url(#h1)" stroke-width="7" stroke-linecap="round" fill="none">${[0, 60, 120, 180, 240, 300].map(snowflakeArm).join('')}</g>
     <circle cx="50" cy="50" r="8" fill="#fff"/>`),

  H2: svg(lg('h2', [[0, '#6ee7b7'], [0.6, '#059669'], [1, '#064e3b']]) + lg('h2s', [[0, '#ffffff'], [1, '#dbeafe']]) + lg('h2t', [[0, '#a16207'], [1, '#713f12']]),
    `<rect x="44" y="80" width="12" height="14" rx="2" fill="url(#h2t)"/>
     <path d="M50 6 L80 44 L66 44 L88 72 L12 72 L34 44 L20 44 Z" fill="url(#h2)" stroke="#ecfeff" stroke-width="2" stroke-linejoin="round"/>
     <path d="M50 6 L64 24 Q57 28 50 24 Q43 28 36 24 Z M34 44 L22 44 L28 37 Q40 42 50 38 Q60 42 72 37 L78 44 L66 44 Q58 49 50 46 Q42 49 34 44 Z M12 72 L22 59 Q36 66 50 62 Q64 66 78 59 L88 72 Q70 78 50 75 Q30 78 12 72 Z" fill="url(#h2s)"/>
     <path d="M50 2 l3 6 6 1 -4.5 4.5 1 6.5 -5.5 -3 -5.5 3 1 -6.5 -4.5 -4.5 6 -1z" fill="#fde68a"/>`),

  H3: svg(lg('h3', [[0, '#fef3c7'], [0.45, '#fbbf24'], [1, '#b45309']], 0.6, 1) + lg('h3r', [[0, '#fb7185'], [1, '#be123c']]),
    `<path d="M50 14 C30 14 24 32 24 50 C24 64 18 70 12 76 L88 76 C82 70 76 64 76 50 C76 32 70 14 50 14 Z" fill="url(#h3)" stroke="#fff7ed" stroke-width="2.5"/>
     <circle cx="50" cy="84" r="8" fill="url(#h3)" stroke="#fff7ed" stroke-width="2"/>
     <path d="M30 30 Q36 20 46 19" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>
     <path d="M50 14 C40 4 28 8 34 16 Z M50 14 C60 4 72 8 66 16 Z" fill="url(#h3r)"/>
     <path d="M14 74 Q50 66 86 74 L88 76 L12 76 Z" fill="#fff" opacity=".9"/>`),

  H4: svg(lg('h4', [[0, '#ffffff'], [0.4, '#f5d0fe'], [0.75, '#c084fc'], [1, '#7c3aed']]) + lg('h4j', [[0, '#a5f3fc'], [1, '#0891b2']]),
    `<path d="M10 78 L16 30 L34 52 L50 14 L66 52 L84 30 L90 78 Z" fill="url(#h4)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>
     <rect x="10" y="74" width="80" height="12" rx="4" fill="url(#h4)" stroke="#fff" stroke-width="2"/>
     <circle cx="50" cy="56" r="8" fill="url(#h4j)" stroke="#fff" stroke-width="2"/>
     <circle cx="30" cy="64" r="5" fill="#fda4af" stroke="#fff" stroke-width="1.5"/>
     <circle cx="70" cy="64" r="5" fill="#fda4af" stroke="#fff" stroke-width="1.5"/>
     <circle cx="50" cy="14" r="5" fill="#fff"/><circle cx="16" cy="30" r="4" fill="#fff"/><circle cx="84" cy="30" r="4" fill="#fff"/>`),

  W: svg(lg('w', [[0, '#67e8f9'], [0.35, '#818cf8'], [0.7, '#e879f9'], [1, '#fb7185']], 1, 1) + rg('wg', [[0, '#ffffff'], [1, '#ffffff00']]),
    `<circle cx="50" cy="50" r="44" fill="url(#w)" stroke="#fff" stroke-width="3"/>
     <circle cx="50" cy="50" r="44" fill="url(#wg)" opacity=".5"/>
     <g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55" fill="none">${[0, 60, 120].map((a) => `<path transform="rotate(${a} 50 50)" d="M50 12 L50 88"/>`).join('')}</g>
     <text x="50" y="59" text-anchor="middle" font-size="25" font-weight="900" fill="#fff" stroke="#4c1d95" stroke-width="1.2" font-family="system-ui, sans-serif" letter-spacing="1">WILD</text>`),

  S: svg(rg('sg', [[0, '#ffffff'], [0.6, '#bae6fd'], [1, '#60a5fa']]) + lg('sb', [[0, '#f87171'], [1, '#991b1b']]) + lg('st', [[0, '#34d399'], [1, '#065f46']]),
    `<rect x="20" y="74" width="60" height="18" rx="6" fill="url(#sb)" stroke="#fde68a" stroke-width="2.5"/>
     <circle cx="50" cy="44" r="36" fill="url(#sg)" opacity=".92" stroke="#fff" stroke-width="3"/>
     <path d="M50 22 L64 46 L58 46 L68 62 L32 62 L42 46 L36 46 Z" fill="url(#st)"/>
     <path d="M20 60 Q50 52 80 60 Q72 74 50 78 Q28 74 20 60 Z" fill="#fff"/>
     <g fill="#fff">${[[34, 30], [62, 28], [28, 46], [72, 44], [46, 18], [56, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2"/>`).join('')}</g>
     <path d="M28 30 Q34 16 48 12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>
     <text x="50" y="88" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="system-ui, sans-serif">BONUS</text>`),
};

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

export const symbolSvg = (cell) => (cell.s === 'M' ? orbSvg(cell.m) : SYMBOL_SVG[cell.s]);
