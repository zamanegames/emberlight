# Oruun Sleeps: technical spec for art

**The best delivery is one sheet per section, transparent, inside one JSON file** with slot, x, y, width, height, frames, frame_ms and still_frame for every picture, a checksum and a message. What is wanted now: [`next-art-order.md`](next-art-order.md).

The game's story, world and characters are in `docs/art-brief.md`. This page adds the **technical side**: what the game is now, how it draws things, and the exact format art needs to be in so Claude can build it in.

## Where things are in this repository

| Path | What |
|---|---|
| `game/index.html` + `game/game.js` | The current build. Open `game/index.html` in a browser (it needs internet for three.js). Phone-size window (390 × 844) is best. |
| `art/showcase/` | The game as it looks now. |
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

## Weapons

The hero is a body sheet with empty hands plus **one drawing of the weapon**; the code holds it, turns it through swings and adds trails and glow. Exception: the three moves of batch 25 carry their weapon in the picture.

- `game/px/h_<id>.png`: the held weapon, pointing straight up, handle at the bottom, 22 to 40 px tall. `game/px/wi_<id>.png`: its icon, 32 x 32, handle bottom left.
- Bows with the limb on the left and the string on the right. No glow.
- The twelve weapons and all gear stand in [`game-bible.md`](game-bible.md).
