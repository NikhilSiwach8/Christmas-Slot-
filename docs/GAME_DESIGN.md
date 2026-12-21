# Frostfall: Clusters of the Snow Queen

An original winter cluster-pays slot. It uses the same family of mechanics as
cluster/tumble games with collected multipliers (the Hand of Anubis style),
but with its own theme, art, features and math.

## At a glance

| | |
|---|---|
| Grid | 6 columns × 5 rows |
| Wins | Clusters of 5+ matching symbols, touching up/down/left/right |
| Simulated RTP | ≈ 96.2% (2M rounds, ±1.4% at 95%) |
| Hit rate | 1 in 3.6 |
| Max win | 10,000x bet (round ends) |
| Free spins | Snowbound 1 in ~250, Aurora Night 1 in ~2,900 |
| Bonus buy | Snowbound 77x, Aurora Night 134x |

## Symbols

| Symbol | Role | Colour |
|---|---|---|
| Ice Shard, Mint Crystal, Lilac Crystal, Rose Crystal | Low pays | ice blue → mint → lilac → rose |
| Snowflake, Snowy Pine, Golden Bell, Snow Queen Crown | High pays | white-sky, emerald, gold, pink-violet |
| Frost Rune | Wild, joins any cluster | aurora gradient |
| Snowglobe | Scatter | red base, glass globe |
| Icicle Orb | Multiplier x2–x100 | colour by value: ice, teal, violet, rose, gold |

Paytable (x bet) by cluster size 5 / 8 / 10 / 12 / 15+ is in `game/src/engine.js` and the in-game info page.

## Symbol art and animation

The 10 symbols are painted images in `game/assets/symbols/` (256px WebP, trimmed and centred; the
pine's baked-in checkerboard was removed). Multiplier orbs stay code-drawn so their numbers can change.

- **Landing:** symbols fall with a slight stretch and blur, squash on impact, bounce, and kick up snow dust.
  Wilds, Snowglobes and orbs flash a coloured ring when they land; Snowglobes also shake.
- **Winning ("hot") symbols:** a coloured glow behind the cell, a light sweep clipped to the symbol's shape,
  sparkles, and a movement per symbol: crystals pulse, the snowflake spins, the pine sways, the bell swings,
  the crown bobs and the wild wobbles with a colour shift.
- **Idle:** between spins a random symbol catches the light every second or so.

## Features

1. **Avalanche.** Winning symbols shatter, the rest fall, new symbols drop in, repeat.
2. **Icicle Orbs.** Orbs never shatter. When the avalanche ends with a win, all orb values on the grid are added and multiply the spin win.
3. **Snowdrift → Blizzard** *(new)*. Every shattered symbol fills the meter. If it's full when the avalanche stops (22 base / 15 Snowbound / 14 Aurora), the most common crystal on the grid turns Wild and the avalanche restarts. Once per spin.
4. **Frost Touch** *(new)*. 1 in 18 base spins: a connected patch of 5–8 cells freezes into one premium symbol before wins are counted.
5. **Free spins.** 3 Snowglobes → *Snowbound*: 10 spins, persistent multiplier from x1. 4+ → *Aurora Night*: 12 spins, multiplier from x3, more and richer orbs. In both, orb sums on winning spins add to the persistent multiplier. 3+ Snowglobes in the bonus = +5 spins (40 max).

## The Snow Queen (character)

An original chibi Snow Queen stands to the right of the board (above its top-right corner on phones):
silver-lilac hair, a tiara, a lilac-to-ice gown with a fur hem, a teal-to-violet cape and a crystal staff.
She is a skeletal cut-out rig in Spine 4.1 JSON (`game/assets/queen-rig/queen.json`), built from the idle painting
(`game/assets/queen/idle.webp`, 440×660) and drawn on a canvas by `game/src/spine-lite.js`.

| Bone | Part image | What it does |
|---|---|---|
| `root` | | Hops (translate y) and side steps (translate x) |
| `body` | `body` | Leans from the feet, breathes, squashes and stretches; a quick flip of scale y reads as a twirl |
| `head` | `head` | Tilts, nods and dips for the bow |
| `arm_r` | `hand_r` | The arm that holds the staff |
| `staff` | `staff` | Turns in her hand; spins for the twirl |
| `arm_l`, `forearm_l` | `arm_l`, `forearm_l` | The free arm: waves, catches the snowflake, hand to heart |

`queen-rig/parts.py` cuts the parts from the painting and fills the areas they covered (texture mirrored from the other
side of the gown, blended in), so a moving limb never leaves a hole. `queen-rig/rig.py` places the bones, writes the
region attachments and all 17 animations, and writes `queen-rig/frostfall-queen.json`: the same rig with the part
images embedded, for the Spine animator.

Animations blend into each other over 0.2 s, and each one starts and ends on the setup pose. Snow effects fire from the
bones on cue (the staff crystal, the free hand, her mouth, the staff tip), so they follow her wherever the pose puts them.

- **Always:** a 4 s idle loop (breathing, a slow sway, a hand drift), a soft floor shadow that shrinks as she hops,
  a pulsing glow that follows the staff crystal, and sparkles drifting off it.
- **Random idle actions** every 3–7 s, never the same twice in a row: wave, look around, twirl the staff,
  catch a falling snowflake, blow frost toward the board, hum (music notes float up), tap the staff into the snow.
- **Reactions** interrupt whatever she's doing:

| Game event | Reaction |
|---|---|
| Small win | Waves with a little hop |
| Icicle Orbs multiply a win | Swirl pose, the crystal flares and sparkles |
| Frost Touch | Points the staff at the board, ice sparks fly |
| Blizzard | Winds up, raises the staff, snow gusts across the board |
| Free spins triggered or bought | Steps in front of the overlay: swirl, staff raised with aura and snow bursts, then a cheer |
| Retrigger | Jumping cheer |
| Big / Mega win (20x+) | In front of the overlay: jumping cheer, aura, snow burst |
| Epic win (100x+) | In front of the overlay: swirl, big jump with repeated bursts, aura, then a cheer |
| Bonus ends | Curtsy, then wave (or full celebration if the bonus paid 20x+) |

With reduced motion turned on, the random idle actions stop and particle counts drop; reactions still play.
`queen.perform(name)` plays any action by name.

### Editing her animations

1. Open the Spine animator artifact, choose **Import**, then **Load Snow Queen rig** (or import `queen-rig/frostfall-queen.json`).
2. Pick an animation, pose and retime it, or describe a change and press **Generate** with **Edit current**.
3. **Export**, and save the file as `queen-rig/animations.json`.
4. Run `python3 queen-rig/rig.py` and rebuild the game. Animations in that file replace the ones written in `rig.py`.

## HyperFrames effect clips

The big full-screen moments are short clips made with HyperFrames (HTML scenes rendered to video) in `motion/`.
`motion/index.html` mounts the five scenes back to back so they can be previewed together, and `motion/render.sh`
renders each one to a transparent VP9 WebM in `game/assets/fx/`. The build copies them to `dist/fx/` next to the page.

| Clip | Length | Where it plays |
|---|---|---|
| `intro` | 4.5 s | Splash over a frosted view of the game: ice shards converge, the logo bursts in with a shine, the Snow Queen rises, casts and cheers. A Play button appears; a tap anywhere closes it and she waves. |
| `wipe` | 1.6 s | Entering and leaving free spins: frost creeps in from the edges, cracks and shatters. The scene switches to the bonus (or back) at 0.8 s, while the screen is covered. |
| `blizzard` | 2 s | Blizzard feature: a snow gust with wind streaks sweeps from the queen's side across the board. |
| `burst` | 2.4 s | Start of a Big / Mega / Epic win: flash, shockwave ring, light rays and a shower of gems and snowflakes. |
| `loop` | 3 s, seamless | Follows the burst for as long as the win counter runs: turning rays, pulsing glow, rising sparkles. |

The win backdrop is tinted per tier (Big icy, Mega gold, Epic cycling aurora colours) and sits behind a dark plate so the title stays readable.
Overlays now fade in and out instead of snapping.
Safari (no VP9 transparency) and reduced-motion players skip the clips; the game waits the same way and the CSS effects carry those moments.

To change a clip, edit its scene in `motion/compositions/`, preview with `npx hyperframes preview` in `motion/`, then run `motion/render.sh` and rebuild the game.

### Reel effects (HyperFrames)

One more HyperFrames project feeds the game:

- `motion-reels/` renders four cell-sized effects as PNG frames and packs each into a WebP sprite strip
  (`game/assets/reel-fx/`, `motion-reels/render.sh`). The board steps through them with CSS:
  - **land** (0.5 s): snow splash and dust under every symbol that lands.
  - **sparkle** (1 s, seamless loop): twinkling stars on every winning cell while the win is shown, tinted to the symbol.
  - **shatter** (0.6 s): flash, shockwave ring and flying ice shards as a winning cluster clears.
  - **orb** (0.7 s): rings, light rays and flakes for Wild, Snowglobe and Icicle Orb landings, orb hits and symbols turning Wild.
- `motion-queen/` is the earlier HyperFrames version of her actions (painted poses cross-faded in rendered clips).
  The game no longer ships those clips; the rig above replaced them.

## How it differs from Hand of Anubis-style games

- Snowdrift meter and Blizzard wild conversion, a feature driven by how much a spin clears.
- Frost Touch random premium patch in the base game.
- Two bonuses chosen by scatter count, with different starting multipliers instead of separate mechanics.
- Original winter art, palette and names; nothing taken from the reference game.

## Visual direction

Smooth, multi-hue winter palette instead of a single colour. The scene is painted art in
`game/assets/bg/`: a moonlit valley with teal and violet aurora (`main.webp`, with a
portrait crop `main-portrait.webp` for tall screens), drifting very slowly. During Aurora
Night free spins it cross-fades to the pink aurora landscape (`aurora.webp`); Snowbound
keeps the main scene. Two canvas layers of falling snow sit on top. Each board cell sits on
the frosted ice tile (`game/assets/ui/tile.webp`).

Painted UI in `game/assets/ui/`, all nine-sliced with CSS `border-image` so corners keep their shape at any size:

| Piece | Used for | Motion |
|---|---|---|
| `frame.webp` | Board frame | Light glint sweeps along the ice every 8 s; water drips from the two long icicles; sparkles on the snow cap; shifts to violet in Aurora Night; warm glow behind it during free spins |
| `meter.webp` + `meter-snow.webp` | Snowdrift meter (vertical on desktop, slim bar on phones) | Snow rises with a bouncy ease and a bright surface line that bursts on each gain; glitter inside; the whole tube and its snowflake crown pulse when full |
| `bar.webp` | Controls bar (desktop) | — |
| `panel-wide.webp` | Banners, autoplay dialog, controls on phones | Drops in like a slab of ice and settles with a bounce |
| `panel-tall.webp` | Free-spins display, rules page | Drops in |
| `card-snow.webp`, `card-aurora.webp` | Bonus Buy options (price and spins go in the empty box) | Cards swing in, float, shine sweeps across them; snow falls inside the Snowbound globe; the Aurora Night x3 orb pulses with sparks; hover lifts and tilts |

| `logo.webp` | Title (text kept for screen readers) | Floats; its glow breathes between ice blue and pink (drawn in CSS so it can move); a shine sweeps across the lettering; the snowflake twinkles |
| `btn-buy.webp` | Buy Bonus button | Breathes and shines; tilts on hover; greys out while a round plays |
| `btn-info.webp` | Rules button | Tips and grows on hover |
| `btn-spin.webp`, `btn-spin-swirl.webp` | Spin button | Glow pulses between cyan and pink at rest; while a round plays the swirling art fades in and turns the way the arrow points |
| `toggle-off.webp`, `toggle-on.webp` | Turbo, Auto, Start/Collect, Cancel, autoplay counts | Frosted when off, glowing when on, cross-fading between the two; the glowing state pulses |

All of it stops under reduced-motion settings.

The logo and pill art came with a painted checkerboard instead of transparency, and soft glows over it.
The cut-out keeps only the solid art (a flood from the edges that stops at the art's outline or snow), and the glows are redrawn in CSS. The machine is
frosted glass with a snow cap; each column carries its own faint tint (ice → mint → indigo →
violet → orchid → rose). Every symbol uses its own gradient.

## Files

- `game/src/engine.js`: math model, the same code for the browser and the simulator; each round is a replayable event list.
- `game/src/symbols.js`: symbol art (painted images from `game/assets/symbols/`; orbs are still SVG).
- `game/src/character.js`: the Snow Queen: plays her rig's animations and fires effects on cue.
- `game/src/spine-lite.js`: a small Spine 4.1 JSON player (bones, region attachments, rotate/translate/scale timelines).
- `queen-rig/`: builds her rig from the painting (`parts.py`, `rig.py`); `frostfall-queen.json` opens in the Spine animator.
- `game/src/fx.js`: plays the HyperFrames clips (intro, frost wipe, blizzard, win burst and loop).
- `motion/`, `motion-reels/`: the HyperFrames projects the full-screen clips and reel sprites are rendered from (each has a `render.sh`). `motion-queen/` holds the retired queen clips.
- `game/src/main.js`, `game/src/styles.css`, `game/index.html`: front end.
- `game/sim.mjs`: RTP simulation. `game/build.mjs`: builds `dist/frostfall.html` with the clips beside it in `dist/fx/`.
- `docs/mechanics_spec.json`: state graph, validated with the slot-mechanics-designer skill.

## Not done yet

- The RTP is from simulation, not certified. Stake Engine publishing needs books and lookup tables
  generated with the Math SDK or `@slot-engine/core`, and an RGS-backed front end (`stake-engine` client).
- No sound yet.
- Max win (10,000x) was never reached in simulation (highest seen ≈ 2,100x), so its real odds are very long.
