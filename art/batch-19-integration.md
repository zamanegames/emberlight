# Batches 19A and 19: integration report (v0.73, 24 Dec 2026)

Art by ChatGPT, integration by Claude. Originals, unchanged: `art/source/batch-19/`. Both sheets matched their checksum, size and slot bounds.

![The card, his four stages, and his end](showcase/v073-oruun.png)

![Vessa in Emberfall and Aldous in the Sunken Chapel](showcase/v073-small-demigods.png)

## 19A: `game/px/b19a.png`, all 15 slots

- The twelve demigods stand on the map at 64 px, on the surface and in the Deep. In their arenas and portraits nothing changed.
- `prop/column`: the four columns of the Sunken Chapel, one of them broken. They block as before.
- `icon/i_heavy` on the Warrior's Heavy only. `fx/pin` while a foe is pinned; the older arrow is not drawn under it.

## 19: `game/px/b19.png`, all 15 slots

- One Oruun at his real size, four stages, attack, cast, hurt and die. The ring, aura, sigil, whirlpool and flames are still drawn by code.
- The bed (whole, and broken in the last stage), its underside, drifting stones, pillars, the card and the wake.

## Decisions and deviations

- **Solid and raised tiles.** The new floor is bare, but four statues (solid) and two raised tiles (high ground) are rules. Pillars now stand on all eight solid tiles; the raised tiles have a quiet double chevron drawn by code. Only the two pillars at the back are whole, because a whole one elsewhere would hide a tile you can stand on. In stage 4 all are broken.
- **Die** runs at 100 ms a frame, not 120: the ending comes 950 ms after the last blow and was not moved.
- **Attack:** frames 0 to 3 are stretched to his wind-up, so frame 4 is the blow. In the check it came 6 ms after the damage cue.
- **Stage changes** (body, bed, colours, wake) now wait for his roar. Before, the colours changed when you tapped.
- **Drift:** two of the ten stones moved outward so that none lies under the bed.
- **Cache revision:** the game has none; each version of the live page is served fresh.

## First defect

The Heavy kept the old hammer: `ui11.js` put the batch 11 icon over it. Fixed. The fix was checked in code, not on screen.

## Checked

Checksums, bounds, syntax; two bot games without graphics (only the version line changed in `logic.js`); one browser scene: the map at Vessa and Aldous, the card, all four stages, an attack, the death and the ending, without errors.

## Not verified

A real phone; reduced motion; the other ten demigods on the map; the pin and the Heavy icon on screen; the full test.
