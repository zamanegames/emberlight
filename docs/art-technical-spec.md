# Oruun Sleeps: technical spec for art (22 Dec 2026)

> **Status (24 Dec 2026, v0.73):** the format rules below apply. Lantern Gothic is chosen and nearly everything in the list further down is drawn and in the game ([`../art/`](../art/)); the list stays as a record. What is wanted now: [`next-art-order.md`](next-art-order.md). **Since batch 16 the best delivery is one sheet per batch, transparent, inside one JSON file** with slot, x, y, width, height, frames, frame_ms and still_frame for every picture, a checksum and a message.

The game's story, world and characters are in `docs/art-brief-for-chatgpt.md`. This page adds the **technical side**: what the game is now, how it draws things, and the exact format art needs to be in so Claude can build it in.

## Where things are in this repository

| Path | What |
|---|---|
| `game/index.html` + `game/game.js` | The current build. Open `game/index.html` in a browser (it needs internet for three.js). Phone-size window (390 × 844) is best. |
| `art/showcase/` | The game as it looks now (the files with the highest version number). |
| `game/px/` | The pixel art the game uses now, so you can see sizes and sheet layouts. **Nearly all of it is our own. The loose sheets terrain, trees, plants, rocks, mush, props and houses are free third-party art (LPC, see `game/px/CREDITS.txt`): don't copy them.** |
| `game/src/` | The full source. The rendering code for the new look is `px.js` (also inside `world.js`). |
| `docs/game-bible.md` | Every rule, monster, boss, place and number. |

## How the game draws things (the technical limits)

- **Platform:** a web page (HTML, CSS and JavaScript) for phones in portrait, later wrapped as an app. No game engine.
- **World view:** a flat 2D canvas, top-down three-quarter view (like Stardew Valley), drawn at a low resolution and scaled up crisp (nearest-neighbour). The world view is **384 pixels wide** (12 tiles), and its height follows the phone.
- **Tiles:** 32 × 32 px, square grid. The surface map is 65 × 65 tiles; the Deep is 33 × 33. Ground types blend at their edges with **autotiles** (see below).
- **Characters:** drawn in **64 × 64 px frames**, with feet about 4 px from the bottom and the body about 40 to 48 px tall. Big bosses: 128 × 128 or 192 × 192 frames.
- **Light is done in code.** The game tints everything for dusk (gold) or night (blue) and adds light pools for lamps, windows and fires. So **draw all assets in neutral daylight.** No baked night, no baked glows around lamps (the flame itself can be bright), and **no baked ground shadows** (the game adds soft shadows under characters).
- **Effects are done in code:** particles, arrows, slashes, damage numbers, screen shake and hit flashes. Painted effect sheets (fire, magic, impacts) are welcome as extras.
- **The UI is HTML and CSS**, not part of the canvas. For UI we need: panel frames as images that can stretch (9-slice: corners fixed, edges repeat), button frames (normal and pressed), icons at 24 × 24 or 32 × 32, a font suggestion (free, pixel or serif), and a colour palette with hex codes.

## The format we need (please follow it exactly)

1. **PNG, true pixel art:** every pixel deliberate, hard edges, no blur, no smooth gradients, no anti-aliased edges. One art pixel = one game pixel (don't upscale; or if you do, say by how much, e.g. ×4).
2. **Background:** transparent if you can make it. If not, **flat #FF00FF magenta**, with nothing touching that colour.
3. **Grid alignment:** every frame or tile sits on an exact grid with no gaps (32 px for tiles, 64 px for characters). No labels or text inside the sheet.
4. **Animated characters:** one sheet per action. **Rows = direction: up, left, down, right** (4 rows). Columns = frames.
   - walk: 8 frames (plus 1 standing frame first, so 9 columns)
   - attack: 6 frames (melee swing, bow shot or spell cast)
   - hurt / fall: 6 frames, facing down only (1 row)
   - idle: 2 to 4 frames, optional
   - If 4 directions is too much at first: down, plus left (we mirror left to get right), plus up.
5. **Monsters:** same as characters. Flying ones (moths) can have a 4-frame flutter loop instead of walking.
6. **Ground tiles (autotile set), per ground type** (grass over dirt, water over grass, dream haze over grass):
   - a 3 × 3 block of 32 px tiles: a patch of the ground with its edges and corners (the centre tile is plain fill),
   - a 2 × 2 block for the inside corners (the fill with a small bite out of each corner),
   - 3 to 6 plain fill variations so large areas don't look tiled.
   The edge line runs through the middle of the edge tiles. `game/px/terrain.png` shows exactly this layout (top-left: the grass patch; below it at y = 192: the inside corners).
7. **Objects** (trees, houses, lamps, rocks, graves): any size; the base sits on a 32 px tile. Trees about 96 px wide and 112 px tall. Cottages about 96 × 96 px (3 × 3 tiles), larger buildings up to 128 × 112 px.
8. **Consistent everything:** one palette, one outline rule (e.g. dark coloured outline, not black), light always from the top left.

## The list made at the start (22 Dec; almost all done)

- **Hero:** 3 paths (Warrior with axe, Ranger with bow, Mage with staff). Walk, attack, hurt. Later: Rogue and Sentinel.
- **Villagers:** Old Bram, Hild, Pell the baker, Master Orrin, Benna the smith, 2 generic villagers, a guard of the watch (with lantern). Walk and idle.
- **Monsters (7):** Mothling, Bog-spawn, Stone-kin, Thornling, Crypt Ghoul, Silkling, Nightmare. Plus 3 quest bosses (the Stump-father, the Lamp-eater, the Drain-mouth) and 6 crowned champions (bigger, crowned versions).
- **Demigods (12) and Oruun:** big sprites, idle plus attack plus hurt, and a **portrait** each (about 128 × 128) for the boss entrance card.
- **Surface tiles:** grass, dirt path, barley field, marsh and reeds, water, the star lake, quarry sand, dream haze, hedge and cliff walls, a bridge, stairs down.
- **The Deep tiles:** cave floor, cave wall, crystals, glowing moss, mushrooms, webs, roots.
- **Boss arenas (13):** a ground set plus 2 to 4 props each (see the arena list in `game-bible.md`).
- **Buildings in Emberfall:** cottages (2 to 3 kinds), bell tower, granary, hall, forge, palisade, the hearth, plus "built" and "not built yet" looks.
- **Props:** Emberlight (lit and unlit), lamp posts, braziers, graves, statues/idols, fences, gate (shut and open), chests, dream shards, beehives, kiln, windmill, trees (4 to 6 kinds), bushes, rocks, flowers.
- **UI:** panel and button frames, about 40 icons (gold, potion, seal, health, gear slots, styles: melee/ranged/magic, damage types: slash/crush/arrow/fire/water/air/earth, body types), the Stir meter, the minimap frame.
- **Title screen:** Oruun rising from the lake (a painted key art is fine here; it doesn't have to be pixel-grid).

## Claude's ideas for the direction (take or leave)

- **Light is the story.** The whole game is lamplight against a spreading dream. A style where warm lamplight looks precious and the violet dream looks beautiful-but-wrong will carry everything.
- **Two worlds in one palette:** an earthy autumn palette for the waking valley, and a separate dream palette (violet, pink, star-white) that only Oruun's things use. When dream things appear, the player should *feel* it in the colours.
- **Silhouettes first:** at 64 px on a phone, each monster and demigod has to read from its shape alone (moth wings, a bell, a hedge-back, a crown of roots).
- **Demigods should feel like Pokémon legendaries:** each one with a signature colour and a shape you could draw from memory.
- **Readable tactics:** whatever the style, move tiles (blue), danger tiles (red) and loot (gold) must pop against the ground.

## Order of work suggested at the start (done)

1. The 5 direction mockups from the brief (one image per message).
2. The director picks one (done: Lantern Gothic).
3. First production batch in that style: **grass, path and water autotiles, 2 trees, 1 cottage, the Warrior's walk sheet and the Mothling.** Claude builds them in straight away and sends back screenshots, so we confirm the format works before making the rest.
4. Then everything else, area by area.
