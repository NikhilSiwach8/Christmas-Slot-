# Frostfall: art prompt pack

Copy-paste prompts for every art asset in the game. Each prompt stands alone: it already
contains the style, palette and framing, so you can paste it into any image generator
(Midjourney, DALL·E / GPT image, Ideogram, Leonardo, Firefly, Stable Diffusion).

## How to use this pack

- **Style lock.** Generate the **character turnaround (C1)** and **one symbol (S1)** first, then pass them
  as a style or character reference for everything else (Midjourney `--sref` / `--cref`, Leonardo
  "Style Reference", GPT image "match the style of the attached image"). This keeps the set consistent.
- **Text.** Most generators misspell words. For anything with words (logo, banners, win titles),
  use Ideogram or GPT image, or generate the art without text and add the lettering yourself.
- **Transparency.** Prompts ask for a transparent background. If your tool can't do that, replace
  that phrase with "on a plain flat solid mid-grey #808080 background" and remove the background afterwards.
- **Negative prompt** (for tools that take one, such as SD, Leonardo and Firefly):

```
text, watermark, signature, logo, blurry, jpeg artifacts, low resolution, extra limbs, deformed hands, cropped, cut off, frame border, busy background, photorealistic, 3D render plastic, harsh black outlines, muddy colours, monochrome, single flat colour, Disney, Frozen, Elsa, braid, Egyptian, Anubis, pyramid, hieroglyph
```

- **Midjourney users:** add the aspect ratio shown under each prompt, e.g. `--ar 1:1 --style raw --v 7`.

### Palette (used throughout)

| Name | Light | Deep |
|---|---|---|
| Ice blue | #7DD3FC | #2563EB |
| Mint | #5EEAD4 | #0F766E |
| Lilac | #C4B5FD | #6D28D9 |
| Rose | #FDA4AF | #BE123C |
| Gold | #FCD34D | #B45309 |
| Aurora gradient | #67E8F9 → #818CF8 → #E879F9 → #FB7185 | |
| Sky gradient | #0A0F2E → #2F3F8F → #9A93D6 → #FBE3EC | |

---

## 1. Symbols (1024×1024, 1:1, transparent)

All symbols sit centred with about 8% padding so they fit the rounded grid tiles.

### S1: Ice Shard (low)
```
A single faceted hexagonal ice crystal gem, game slot symbol, front view, centred. Glossy translucent ice with internal facets, smooth gradient from frosty white #E0F2FE at the top through sky blue #7DD3FC to deep sapphire #2563EB at the bottom, thin bright white edge highlights, a soft curved specular shine in the upper left, a few tiny frost sparkles. Polished 2.5D casual mobile slot game art, soft vector-painted rendering, smooth gradients, gentle cool rim light, crisp clean silhouette with a subtle white outline. Isolated on a transparent background, no text, high detail.
```

### S2: Mint Crystal (low)
```
A single tall diamond-shaped (rhombus) faceted crystal gem, game slot symbol, front view, centred. Glossy translucent mint crystal, smooth gradient from pale mint #D1FAE5 through bright aqua-mint #5EEAD4 to deep teal #0F766E, white facet lines radiating from the centre, curved specular shine in the upper left, tiny frost sparkles. Polished 2.5D casual mobile slot game art, soft vector-painted rendering, smooth gradients, crisp clean silhouette with a subtle white outline. Isolated on a transparent background, no text, high detail.
```

### S3: Lilac Crystal (low)
```
A single teardrop-shaped faceted crystal gem pointing upward, game slot symbol, front view, centred. Glossy translucent lilac crystal, smooth gradient from pale lavender #F3E8FF through soft lilac #C4B5FD to deep violet #6D28D9, white facet lines, curved specular shine in the upper left, tiny frost sparkles. Polished 2.5D casual mobile slot game art, soft vector-painted rendering, smooth gradients, crisp clean silhouette with a subtle white outline. Isolated on a transparent background, no text, high detail.
```

### S4: Rose Crystal (low)
```
A single heart-shaped faceted crystal gem, game slot symbol, front view, centred. Glossy translucent rose-pink crystal, smooth gradient from blush #FFE4E6 through rose #FDA4AF to deep crimson-rose #BE123C, white facet lines, curved specular shine in the upper left, tiny frost sparkles. Polished 2.5D casual mobile slot game art, soft vector-painted rendering, smooth gradients, crisp clean silhouette with a subtle white outline. Isolated on a transparent background, no text, high detail.
```

### S5: Snowflake (high)
```
A large ornate six-armed snowflake, game slot symbol, front view, perfectly symmetrical, centred. Thick rounded crystalline arms with small branches, glossy ice material, gradient from pure white at the centre to icy sky blue #BAE6FD and soft periwinkle #818CF8 at the tips, a glowing white core, a soft pale halo glow behind it, tiny sparkles. Polished 2.5D casual mobile slot game art, soft vector-painted rendering, smooth gradients, crisp clean silhouette. Isolated on a transparent background, no text, high detail.
```

### S6: Snowy Pine (high)
```
A cute stylised snow-covered pine tree with three layered tiers, game slot symbol, front view, centred. Emerald to deep teal gradient foliage (#6EE7B7 to #064E3B), thick soft white snow caps draped on each tier with pale blue shading, a small golden star on top, a short warm brown trunk, a few tiny snowflakes around it. Polished 2.5D casual mobile slot game art, soft vector-painted rendering, smooth gradients, crisp clean silhouette with a subtle white outline. Isolated on a transparent background, no text, high detail.
```

### S7: Golden Bell (high)
```
A shiny golden festive bell with a rose-red satin ribbon bow on top and a round clapper below, game slot symbol, front view, centred. Polished gold metal with a smooth gradient from cream #FEF3C7 through warm gold #FBBF24 to amber #B45309, a bright white specular highlight, a soft snow rim along the bottom lip of the bell, tiny sparkles. Polished 2.5D casual mobile slot game art, soft vector-painted rendering, smooth gradients, crisp clean silhouette with a subtle white outline. Isolated on a transparent background, no text, high detail.
```

### S8: Snow Queen Crown (top symbol)
```
An elegant ice-crystal tiara crown with five pointed spires, game slot symbol, front view, centred, the most valuable symbol. Pearlescent material with a gradient from white through pale pink-lilac #F5D0FE to orchid violet #C084FC and deep violet #7C3AED, a large cyan gemstone in the centre, two small rose-pink gems at the sides, white pearls on each spire tip, faint frost filigree, a soft magical glow and sparkles. Polished 2.5D casual mobile slot game art, soft vector-painted rendering, smooth gradients, crisp clean silhouette with a subtle white outline. Isolated on a transparent background, no text, high detail.
```

### S9: Frost Rune Wild
```
A round glowing magic rune medallion, game slot wild symbol, front view, centred. A disc filled with a smooth swirling aurora gradient of cyan #67E8F9, periwinkle #818CF8, orchid #E879F9 and rose #FB7185, a thick white glossy rim, faint white six-pointed rune lines etched inside, a soft inner glow, sparkles around the edge. Bold white letters "WILD" across the centre with a thin deep-violet outline. Polished 2.5D casual mobile slot game art, soft vector-painted rendering, smooth gradients, crisp clean silhouette. Isolated on a transparent background, high detail.
```

### S10: Snowglobe Scatter
```
A magical snowglobe, game slot bonus scatter symbol, front view, centred. A clear glass sphere with a cute snowy pine tree and soft snow drifts inside, falling snowflakes suspended in the glass, a pale icy blue glow inside, a bright curved reflection on the glass, sitting on a glossy red base (#F87171 to #991B1B) with a thin gold trim band. Small bold white letters "BONUS" on the base. Polished 2.5D casual mobile slot game art, soft vector-painted rendering, smooth gradients, crisp clean silhouette with a subtle white outline. Isolated on a transparent background, high detail.
```

### S11: Icicle Orb multiplier (make 5 colour tiers)
Generate once per tier, swapping the colour words and the number. Tiers: **x2–x4 ice blue** (#E0F2FE → #38BDF8 → #1E40AF), **x5 teal** (#CCFBF1 → #2DD4BF → #115E59), **x10–x20 violet** (#F3E8FF → #A78BFA → #5B21B6), **x25 rose** (#FFE4E6 → #FB7185 → #9F1239), **x50–x100 gold** (#FEF9C3 → #FACC15 → #A16207).
```
A glossy glowing magic orb with three small icicles hanging upward from its top like a little crown, game slot multiplier symbol, front view, centred. The orb has a smooth radial gradient in ice blue (#E0F2FE centre, #38BDF8 middle, #1E40AF edge), a bright curved white reflection in the upper left, a soft outer glow, frosty sparkles. Large bold white number "x10" in the centre with a thick dark navy outline. Polished 2.5D casual mobile slot game art, soft vector-painted rendering, smooth gradients, crisp clean silhouette. Isolated on a transparent background, high detail.
```
*Tip: for clean numbers, generate the orb without the number ("no text") and add the numbers in code, as the game does now.*

### S12: Symbol tile (grid cell background)
```
A single empty rounded-square game tile, front view, centred, frosted glass material, very subtle white-to-transparent radial gradient, thin soft white inner border, faint frost texture in the corners, gentle cool glow. Minimal and clean so a symbol can sit on top. Casual mobile slot game UI art. Isolated on a transparent background, no text.
```
1:1

---

## 2. Backgrounds

### B1: Main background, desktop (16:9, 3840×2160)
```
Wide winter night landscape background for a casual slot game, no characters. A smooth vertical sky gradient from deep midnight indigo #0A0F2E at the top through royal blue #2F3F8F and soft periwinkle #9A93D6 to a rosy dawn blush #FBE3EC near the horizon. Flowing northern lights ribbons in teal-green and violet-pink across the upper sky, a glowing full moon in the upper right, scattered tiny stars. Layered snowy mountain range in lilac and soft blue tones in the middle distance, rolling soft white snow hills with pale blue shadows in the foreground, a few small snow-covered pine trees at the far left and right edges. The centre is calm and uncluttered for the game board. Dreamy, magical, soft painterly 2.5D game art, smooth gradients, no text.
```
16:9

### B2: Main background, mobile (9:16, 1440×2560)
```
Tall portrait winter night landscape background for a mobile casual slot game, no characters. A smooth vertical sky gradient from deep midnight indigo #0A0F2E at the top through royal blue #2F3F8F and soft periwinkle #9A93D6 to a rosy dawn blush #FBE3EC near the bottom. Flowing northern lights in teal-green and violet-pink at the top, a small glowing moon in the top right, tiny stars. Snowy lilac and blue mountains in the lower third, soft rolling white snow hills along the bottom. The middle is calm and uncluttered for the game board. Dreamy, magical, soft painterly 2.5D game art, smooth gradients, no text.
```
9:16

### B3: Free spins background, Aurora Night variant (16:9)
```
Wide winter night landscape for the free spins mode of a casual slot game, no characters. A deeper, richer sky gradient from deep violet-navy #1E1B4B to magenta-violet #6D28D9 to rose #FB7185 at the horizon, with intense swirling aurora curtains of cyan #67E8F9, periwinkle #818CF8, orchid #E879F9 and rose #FB7185 filling the sky, brighter stars, glowing snow-covered mountains reflecting the aurora colours, sparkling snow in the foreground, magical floating light particles. The centre is calm for the game board. Dreamy, magical, soft painterly 2.5D game art, smooth gradients, no text.
```
16:9

### B4: Parallax layers (optional, for animation)
Generate each separately with the same wording, so the layers can move independently:
```
Layer 1 of a parallax winter game background: only the sky, a smooth vertical gradient from deep indigo #0A0F2E through royal blue #2F3F8F and periwinkle #9A93D6 to rosy blush #FBE3EC, teal and violet-pink northern lights, a full moon, tiny stars. No mountains, no ground. Soft painterly 2.5D game art, no text.
```
```
Layer 2 of a parallax winter game background: only a snowy mountain range silhouette in lilac #C4B5FD to soft indigo #6366F1 gradients with white snow caps, spanning the full width, isolated on a transparent background, nothing above or below. Soft painterly 2.5D game art, no text.
```
```
Layer 3 of a parallax winter game background: only soft rolling foreground snow hills, white with pale blue #DBEAFE shading, a few small snowy pine trees at the left and right edges, spanning the full width, isolated on a transparent background. Soft painterly 2.5D game art, no text.
```
21:9

---

## 3. Board frame and UI panels

### F1: Board frame
```
An ornate frosted-glass game board frame for a 6-by-5 slot grid, front view, landscape rectangle with rounded corners, empty transparent centre. Translucent frosted ice glass border with a soft gradient from icy white to pale lilac and faint rose, delicate frost filigree and small ice crystals at the four corners, thick soft fluffy snow piled along the top edge with small drips, a subtle magical cyan glow on the edges. Casual mobile slot game UI art, soft vector-painted rendering, smooth gradients. Isolated on a transparent background, no text, no symbols inside.
```
6:5

### F2: Glass panel (Snowdrift meter and free-spins display)
```
An empty vertical frosted-glass UI panel with rounded corners for a winter slot game, front view. Translucent glass with a smooth gradient from icy white to soft lilac to faint rose, thin bright white border, small frost crystals in the top corners, a soft snow cap on top. Clean and empty for text. Casual mobile slot game UI art. Isolated on a transparent background, no text.
```
1:2

### F3: Snowdrift meter
```
A vertical progress meter for a winter slot game, front view: a rounded glass tube in a frosted ice casing with a small snowflake emblem at the top. Show it about 70% full of glowing fluffy snow that fades from white at the bottom to lilac #A5B4FC and pink-orchid #F0ABFC at the top, sparkles on the surface. Casual mobile slot game UI art, soft vector-painted rendering, smooth gradients. Isolated on a transparent background, no text.
```
1:3

### F4: Bottom control bar
```
A long horizontal pill-shaped control bar for a casual slot game UI, front view, empty. Frosted dark glass with a smooth gradient from deep navy #0F1748 through indigo #312E81 to deep plum #701A75, a thin bright white border, a soft snow rim along the top edge, faint frost sparkle in the corners. Clean and empty for buttons and text. Isolated on a transparent background, no text.
```
8:1

---

## 4. Buttons

### U1: Spin button (normal)
```
A round spin button for a casual slot game, front view, centred. A glossy pearl-white to pale ice-blue and lavender dome (#FFFFFF to #E0F2FE to #C7D2FE) with a circular-arrow "replay" icon in deep indigo #312E81 in the centre, surrounded by a thick glowing ring with a smooth rainbow aurora gradient of cyan, periwinkle, orchid, rose and gold, soft outer glow, small frost sparkles. Polished 2.5D game UI art, smooth gradients. Isolated on a transparent background, no text.
```
1:1

### U2: Spin button (pressed or spinning)
```
The same round slot spin button, pressed state: the pearl-white dome slightly darker and smaller, the circular arrow icon blurred with motion as if spinning, the aurora ring glowing brighter with swirling light streaks. Polished 2.5D game UI art, smooth gradients. Isolated on a transparent background, no text.
```
1:1

### U3: Buy Bonus button
```
A chunky rounded-rectangle "Buy Bonus" button for a winter slot game, front view. Glossy candy-like surface with a warm gradient from soft gold #FDE68A through orange #FB923C to rose-crimson #E11D48, a thick cream-white border, a soft snow cap on the top edge, a bright gloss highlight along the top, tiny sparkles. Two lines of bold white text with a dark red shadow: small "BUY" above, large "BONUS" below. Polished 2.5D game UI art. Isolated on a transparent background.
```
2:1

### U4: Small round buttons (info, plus, minus)
Generate once per icon: swap "a white lowercase italic i" for "a bold white plus sign" or "a bold white minus sign".
```
A small round icon button for a winter slot game UI, front view, centred. Frosted translucent glass disc with a soft white-to-lilac gradient, a thin bright white rim, a subtle inner glow, a white lowercase italic "i" symbol in the centre. Clean, minimal, casual mobile game UI art. Isolated on a transparent background.
```
1:1

### U5: Toggle pills (Turbo and Auto)
```
Two small horizontal pill-shaped toggle buttons for a slot game UI, side by side, front view. Left pill: off state, translucent frosted glass with a thin white border. Right pill: on state, a glowing gradient from cyan #67E8F9 to lilac #A78BFA with a white border and soft glow. Both empty, no text. Casual mobile game UI art. Isolated on a transparent background.
```
3:1

---

## 5. Bonus buy cards

### K1: Snowbound card
```
A vertical game card for buying a free spins bonus called "Snowbound", front view, rounded corners. Card background with a cool gradient from sky blue #38BDF8 to indigo #6366F1, a thick white frosted border with snow on the top edge. In the upper half, an illustration of a glowing snowglobe with a snowy pine tree and falling snow, with ice blue and white sparkles. The title "SNOWBOUND" in bold white rounded letters across the middle, an empty frosted strip near the bottom for the price. Polished 2.5D casual slot game art, smooth gradients.
```
3:4

### K2: Aurora Night card
```
A vertical game card for buying a premium free spins bonus called "Aurora Night", front view, rounded corners. Card background with a rich gradient from lilac #A78BFA through magenta-rose #DB2777 to warm amber #F59E0B, a thick white-and-gold frosted border with snow on the top edge. In the upper half, an illustration of swirling northern lights in cyan, orchid and rose over a snowy mountain peak, with a glowing multiplier orb marked "x3" floating in front, gold sparkles. The title "AURORA NIGHT" in bold white rounded letters across the middle, an empty frosted strip near the bottom for the price. Polished 2.5D casual slot game art, smooth gradients, more luxurious than the blue Snowbound card.
```
3:4

### K3: Buy Bonus window background
```
An empty wide pop-up window panel for a slot game "Buy Bonus" screen, front view, rounded corners. Frosted glass with a smooth gradient from pale ice blue through soft lilac to faint rose, a bright white border, thick snow on the top edge with small icicles hanging below it, frost filigree in the corners, soft glow. Empty centre for two cards. Casual mobile game UI art. Isolated on a transparent background, no text.
```
4:3

---

## 6. Logo

### L1: Main logo
```
Game logo for a winter slot game, the word "FROSTFALL" in large bold chunky rounded capital letters, front view, centred. The letters are glossy ice with a smooth vertical gradient from pure white at the top through pale icy blue #E0F2FE and periwinkle #A5B4FC to soft orchid pink #F0ABFC at the bottom, a thick deep indigo #312E81 outline and 3D bevel, soft fluffy snow piled on top of the letters with small icicles hanging from the bottom edges, a small sparkling snowflake ornament at the top right of the final "L", a soft magical cyan and pink glow behind. Below it, a thin elegant banner with the smaller words "CLUSTERS OF THE SNOW QUEEN" in white with wide letter spacing. Polished 2.5D casual slot game logo art. Isolated on a transparent background.
```
2:1

### L2: Compact logo or app icon
```
Square app icon for a winter slot game called Frostfall. A cute chibi Snow Queen with long silver-lilac hair and an ice crystal tiara smiling and holding a glowing crystal staff, in front of a round frosted badge with a swirling aurora gradient (cyan, periwinkle, orchid, rose), snowflakes around her, a thick white rounded border. Polished 2.5D casual mobile game icon art, bright and readable at small size, smooth gradients. No text.
```
1:1

---

## 7. The Snow Queen (character)

**Character description** (inside every prompt below): *a cute chibi Snow Queen, about 3 heads tall, friendly and kind, big sparkling indigo-violet eyes, rosy cheeks, small smile, long straight silver-white hair with a soft lilac gradient (no braid), a pearl and crystal tiara with a cyan centre gem, a white fur collar, a fitted violet bodice with a gold belt and cyan gem, a long bell-shaped gown that fades from lilac #A78BFA through ice blue #93C5FD to white, with small white star embroidery and a fluffy white fur hem, a flowing teal-to-violet cape (#5EEAD4 to #6366F1 to #7C3AED), lilac sleeves with fur cuffs, holding a tall silver staff topped with a glowing diamond-shaped cyan ice crystal inside a silver ring.*

### C1: Character turnaround sheet (generate this first)
```
Character design turnaround sheet of a cute chibi Snow Queen for a casual slot game: front view, three-quarter view, side view and back view standing side by side in a neutral standing pose, full body, same character in every view. She is about 3 heads tall, friendly and kind, with big sparkling indigo-violet eyes, rosy cheeks, a small smile, long straight silver-white hair with a soft lilac gradient (no braid), a pearl and crystal tiara with a cyan centre gem, a white fur collar, a fitted violet bodice with a gold belt and cyan gem, a long bell-shaped gown fading from lilac through ice blue to white with small white star embroidery and a fluffy white fur hem, a flowing teal-to-violet cape, lilac sleeves with fur cuffs, and a tall silver staff topped with a glowing diamond-shaped cyan ice crystal in a silver ring held in her right hand. Polished 2.5D casual mobile game character art, soft vector-painted rendering, smooth gradients, gentle rim light, clean silhouettes. Plain light background, no text.
```
16:9

### C2: Expression sheet
```
Expression sheet of the same cute chibi Snow Queen (big indigo-violet eyes, rosy cheeks, long silver-lilac hair, pearl and crystal tiara), head and shoulders only, 8 expressions in a 4-by-2 grid: calm smile, eyes closed humming, big happy open-mouth grin, surprised "o" mouth, blowing a cold breath with puffed lips, wink, amazed star-struck eyes, gentle bow with eyes closed. Consistent design in every panel. Polished 2.5D casual mobile game character art, soft vector-painted rendering, smooth gradients. Plain light background, no text.
```
2:1

### C3: Idle pose (main in-game pose)
```
Full-body cute chibi Snow Queen for a casual slot game, standing relaxed in a three-quarter front view, facing slightly to the left toward a game board off-screen, a gentle smile, holding her tall silver staff with the glowing cyan crystal upright in her right hand, her other hand resting by her side. She is about 3 heads tall, with big sparkling indigo-violet eyes, rosy cheeks, long straight silver-white hair with a lilac gradient (no braid), a pearl and crystal tiara, a white fur collar, a violet bodice with a gold belt, a long gown fading from lilac through ice blue to white with star embroidery and a fur hem, and a teal-to-violet cape. Standing on a small soft snow mound. Polished 2.5D casual mobile game character art, soft vector-painted rendering, smooth gradients, gentle cool rim light. Isolated on a transparent background, no text.
```
3:5

### C4: Action poses (one image per pose)
Use C3 as a character reference and swap in one action line each time:

```
Full-body cute chibi Snow Queen for a casual slot game, [ACTION]. She is about 3 heads tall, with big sparkling indigo-violet eyes, rosy cheeks, long straight silver-white hair with a lilac gradient (no braid), a pearl and crystal tiara, a white fur collar, a violet bodice with a gold belt, a long gown fading from lilac through ice blue to white with star embroidery and a fur hem, a teal-to-violet cape, and a tall silver staff with a glowing diamond-shaped cyan ice crystal. Polished 2.5D casual mobile game character art, soft vector-painted rendering, smooth gradients, gentle rim light, dynamic but readable silhouette. Isolated on a transparent background, no text.
```

Replace `[ACTION]` with:

| Game moment | ACTION text |
|---|---|
| Wave (idle) | `waving cheerfully with her free hand raised high, head tilted, open happy smile, staff held upright in the other hand` |
| Catch snowflake (idle) | `holding her free hand out palm up as a single sparkling snowflake lands on it, looking at it with delight` |
| Blow frost (idle) | `leaning slightly to the left and blowing a gentle stream of sparkling snowflakes and frosty mist from puckered lips` |
| Twirl staff (idle) | `spinning her silver staff around in one hand, the crystal leaving a curved trail of cyan sparkles` |
| Hum (idle) | `swaying happily with her eyes closed, humming, small musical snowflakes floating around her head` |
| Staff tap (idle) | `tapping the base of her staff on the snow, a little puff of snow bursting up around it, smiling` |
| Frost Touch | `pointing her staff forward and to the left, the crystal shooting a beam of icy blue sparkles, focused expression` |
| Blizzard | `swinging her staff in a wide arc to the left, a swirling gust of snowflakes and wind blasting from the crystal, hair and cape blowing, surprised "o" mouth` |
| Bonus trigger | `raising her staff high above her head with both arms, the crystal blazing with light and a tall beam of white-cyan light shooting into the sky, an aurora glow around her, joyful open-mouth expression` |
| Big win | `jumping in the air with both arms raised in celebration, staff held high, big grin, snowflakes bursting around her` |
| Epic win | `twirling mid-air in celebration with her cape and gown flaring out, staff raised, eyes sparkling like stars, surrounded by a radiant aurora halo, a beam of light and an explosion of snowflakes and sparkles` |
| Bonus end | `giving a graceful curtsy bow, one hand holding her gown, eyes closed, gentle smile` |

### C5: Animation rig parts (for the in-game puppet)
The game animates her in separate pieces: body, head, arms and staff. To swap in painted art, generate the pieces:
```
Game character rigging sprite sheet of a cute chibi Snow Queen, front three-quarter view, separated into clean individual parts laid out apart with space between them on one sheet: 1) head with face, tiara and front hair, 2) back hair, 3) torso with violet bodice, fur collar and gold belt, 4) long gown with fur hem, 5) cape, 6) left arm with lilac sleeve, fur cuff and hand, 7) right arm with lilac sleeve, fur cuff and open hand, 8) tall silver staff with a glowing cyan diamond crystal, 9) eyes open, 10) eyes closed, 11) four mouths: smile, grin, open, small "o". Same design as the character turnaround: silver-white hair with lilac gradient, gown fading lilac to ice blue to white, teal-to-violet cape. Polished 2.5D casual game art, flat even lighting, clean edges for cutting out. Isolated on a transparent background, no text.
```
1:1

### C6: Sprite-sheet animation (optional, for frame-by-frame instead of a rig)
```
Sprite sheet for a 2D game: the same cute chibi Snow Queen (silver-lilac hair, crystal tiara, lilac-to-ice-blue gown, teal-violet cape, silver staff with a cyan crystal) performing an idle breathing loop in 8 frames arranged in a single horizontal row, identical size and position in every frame, only subtle motion (breathing, hair and cape sway, crystal glow pulsing). Consistent character, clean edges, polished 2.5D casual game art. Isolated on a transparent background, no text.
```
8:1 (repeat with "waving", "raising staff in celebration" and so on for other loops)

---

## 8. Intro screen and feature screens

### I1: Loading / intro splash (16:9)
```
Splash loading screen for a winter slot game called "FROSTFALL". On the right, the cute chibi Snow Queen (silver-lilac hair, crystal tiara, lilac-to-ice-blue gown, teal-violet cape) holding up her glowing crystal staff and smiling at the viewer. On the left, the glossy ice logo "FROSTFALL" in chunky rounded capitals with a white-to-periwinkle-to-orchid gradient, a deep indigo outline and snow on top, with the small subtitle "CLUSTERS OF THE SNOW QUEEN" below it. Below the logo, an empty frosted-glass progress bar filled one third with glowing aurora colours. Background: a winter night with a sky gradient from midnight indigo to periwinkle to rosy dawn, teal and pink northern lights, snowy lilac mountains, falling snowflakes and floating game symbols (ice crystals, a snowflake, a golden bell, a snowglobe) around the edges. Polished 2.5D casual mobile slot game key art, smooth gradients, magical and inviting.
```
16:9 (make a 9:16 version with the logo on top and the Queen below)

### I2: Feature intro screen ("how to play" carousel), one per feature
```
A feature explanation panel for a winter slot game intro screen, front view: a frosted-glass rounded card with a soft white-to-lilac-to-rose gradient and snow on its top edge. Inside, a clear illustration of [FEATURE], with a short bold white title "[TITLE]" at the top. Polished 2.5D casual mobile slot game UI art, smooth gradients, readable at phone size.
```
3:4

| TITLE | FEATURE |
|---|---|
| `AVALANCHE` | `a 6-by-5 grid of colourful ice crystals where a group of matching blue crystals shatters into sparkling shards and new crystals drop in from the top` |
| `ICICLE ORBS` | `three glowing multiplier orbs labelled x2, x5 and x10 on a game grid, with light streams joining into one big "x17" above` |
| `BLIZZARD` | `a filling snow meter beside a game grid, with a swirling blizzard turning pink heart crystals into rainbow WILD medallions` |
| `FROST TOUCH` | `the Snow Queen's glowing hand touching a game grid, freezing a patch of neighbouring cells into matching golden crowns` |
| `FREE SPINS` | `three snowglobes glowing on a grid, opening into a portal of northern lights, with a growing multiplier counter` |

### I3: Free spins intro banner, Snowbound
```
Full-screen free spins announcement for a winter slot game. In the centre, a large frosted-glass banner with thick snow on top and icicles below, and the word "SNOWBOUND" in huge glossy ice letters with a white-to-sky-blue-to-periwinkle gradient and a deep indigo outline, with "10 FREE SPINS" below in bold white. Behind it, a giant glowing snowglobe with a snowy pine inside and snow swirling outward, rays of soft blue light, the cute chibi Snow Queen raising her glowing staff at the right side. Dark blurred winter night background. Polished 2.5D casual slot game art, smooth gradients, celebratory.
```
16:9

### I4: Free spins intro banner, Aurora Night
```
Full-screen premium free spins announcement for a winter slot game. In the centre, a large frosted-glass banner edged in gold and snow, the words "AURORA NIGHT" in huge glossy letters with a gradient from white to orchid #F0ABFC to rose #FB7185 and a deep violet outline, with "12 FREE SPINS · x3 START" below in bold white. Behind it, intense swirling northern lights in cyan, periwinkle, orchid and rose filling the sky, a glowing x3 multiplier orb, gold and white sparkles, the cute chibi Snow Queen at the right raising her staff with a beam of light. Polished 2.5D casual slot game art, smooth gradients, luxurious and celebratory.
```
16:9

### I5: Bonus complete screen
```
Bonus total screen for a winter slot game: a frosted-glass trophy panel with snow on top and icicles below, the words "BONUS COMPLETE" in glossy ice-white letters with a lilac gradient, a large empty glowing gold plate in the middle for the win amount, falling snowflakes and gold coins with snowflake engravings, the cute chibi Snow Queen giving a happy curtsy on the right. Dreamy winter night background, blurred. Polished 2.5D casual slot game art, smooth gradients.
```
16:9

---

## 9. Win celebrations and callouts

### W1: Win titles (one per tier)
```
Game win title text "[WORD]" in huge bold chunky rounded capitals for a winter slot game, front view, centred. Glossy letters with a smooth gradient from white at the top through [COLOURS], a thick deep violet #4C1D95 outline and 3D bevel, snow piled on top of the letters, icicles hanging below, bursting snowflakes, sparkles and light rays behind. Polished 2.5D casual slot game typography art. Isolated on a transparent background.
```
2:1

| WORD | COLOURS |
|---|---|
| `BIG WIN` | `icy sky blue #7DD3FC to periwinkle #818CF8` |
| `MEGA WIN` | `orchid #E879F9 to rose #FB7185` |
| `EPIC WIN` | `gold #FDE68A to rose #F472B6 with a rainbow aurora shimmer` |

### W2: Feature callout plates
```
A glossy rounded game callout plate for a winter slot game, front view: a pill-shaped badge with a smooth gradient from teal #0E7490 through violet #5B21B6 to crimson-rose #BE123C, a thick white border, snow on its top edge, and the bold white text "[TEXT]" with a small icon of [ICON] on the left. Polished 2.5D casual slot game UI art. Isolated on a transparent background.
```
4:1

| TEXT | ICON |
|---|---|
| `FROST TOUCH!` | `a glowing frosty hand print` |
| `BLIZZARD!` | `a swirling snow tornado` |
| `+5 FREE SPINS` | `a small snowglobe` |
| `x17 MULTIPLIER` | `an icicle orb` |

---

## 10. Particles and effects (sprite sheets, transparent)

### P1: Snowflakes
```
Sprite sheet of 12 different small snowflakes for game particles, arranged in a 4-by-3 grid with space between them, each a clean six-armed crystal in white with faint ice blue and lilac tints and a soft glow, varied designs from simple to ornate. Flat, clean, game-ready. Isolated on a transparent background, no text.
```
4:3

### P2: Ice shards (symbol break effect)
```
Sprite sheet of 12 sharp ice shard fragments for a game shatter effect, arranged in a 4-by-3 grid, translucent glossy ice in four colour sets (ice blue, mint, lilac, rose), white edge highlights. Clean, game-ready. Isolated on a transparent background, no text.
```
4:3

### P3: Sparkles and glows
```
Sprite sheet of 9 magical sparkle effects for a game, arranged in a 3-by-3 grid: four-pointed stars, soft round glows, lens flares and small bursts in white, cyan #67E8F9, orchid #E879F9 and gold #FCD34D. Clean, game-ready. Isolated on a transparent background, no text.
```
1:1

### P4: Snow puff
```
Sprite sheet of a soft snow puff burst animation in 6 frames in a single row, from a small cloud of snow to a wide fading spray of powder and tiny flakes, white with pale blue shading. Clean, game-ready. Isolated on a transparent background, no text.
```
6:1

---

## 11. Lobby tile and promo

### T1: Lobby thumbnail (1:1 and 16:9)
```
Promotional lobby tile for a winter slot game called "FROSTFALL". The cute chibi Snow Queen (silver-lilac hair, crystal tiara, lilac-to-ice-blue gown, teal-violet cape) in the foreground, smiling and raising her glowing crystal staff, surrounded by flying ice crystal gems in blue, mint, lilac and rose, a golden bell, a snowflake and a glowing x100 multiplier orb. The glossy ice logo "FROSTFALL" at the top. A winter night sky with teal and pink northern lights and snowy mountains behind. Polished 2.5D casual slot game key art, vibrant smooth gradients, eye-catching at small size.
```
1:1 and 16:9

---

## Asset checklist

| ID | Asset | Size | Used in |
|---|---|---|---|
| S1–S11 | 8 pay symbols, wild, scatter, 5 orb tiers | 1024² | grid |
| S12 | Cell tile | 1024² | grid |
| B1–B4 | Backgrounds and parallax layers | 3840×2160 / 1440×2560 | page |
| F1–F4 | Frame, panels, meter, control bar | various | UI |
| U1–U5 | Spin, buy, round and toggle buttons | various | UI |
| K1–K3 | Bonus buy cards and window | 3:4, 4:3 | Buy Bonus |
| L1–L2 | Logo and icon | 2:1, 1:1 | header, app |
| C1–C6 | Queen sheet, expressions, poses, rig, sprite loops | various | character |
| I1–I5 | Splash, feature cards, FS banners, bonus complete | 16:9, 3:4 | overlays |
| W1–W2 | Win titles and callouts | 2:1, 4:1 | celebrations |
| P1–P4 | Particles | sheets | effects |
| T1 | Lobby tile | 1:1, 16:9 | store |
