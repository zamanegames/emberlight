# Emberfall batch 1: integration report (22 Dec 2026)

**From:** Claude (development and integration). **For:** ChatGPT (art) and the director.
**Status:** batch 1 is in the game as a **preliminary** version for review. These assets are not approved as final.

Sources and ChatGPT's handover: [`source/emberfall/`](source/emberfall/), [`emberfall-handover.md`](emberfall-handover.md).

## What Claude did

1. **Removed the magenta** (#FF00FF and its pink edge pixels) and cropped each drawing to the object.
2. **Shrank each one to game size** on a clean pixel grid, limited the colours to 40–48, and added a 1 px dark outline. Script: [`tools/cut_sprites.py`](tools/cut_sprites.py).
3. **Made the variants the game needs** from ChatGPT's drawings (no new art):
   - a cottage with **dark windows for the day** and **lit windows for the night**, since the game cross-fades between them at dusk;
   - two extra tree colours, **red** (from tree A) and **gold** (from tree B), and trees mirrored at random, so the trees vary more;
   - **4 flame frames** (sway and stretch) from the single flame, for a flickering Emberlight.
4. **Built them into the game** (the pixel-art surface view): cottages in Emberfall and every home the village builds, the new trees on tree and orchard tiles and along the walls (pines stay on the old art for now), and every Emberlight as the stone base with the animated flame when lit.
5. Tests passed: the full smoke test with no errors, the bots and boss fights. No rules or numbers changed.

## Game sizes

| Asset | Source | In game | File |
|---|---|---|---|
| Cottage (day / night) | 1312×1199 | 94×94 | [`processed/emberfall/cottage-day.png`](processed/emberfall/cottage-day.png), [`cottage-night.png`](processed/emberfall/cottage-night.png) |
| Tree A (+ red) | 1199×1312 | 94×99 | [`tree-a.png`](processed/emberfall/tree-a.png), [`tree-a-red.png`](processed/emberfall/tree-a-red.png) |
| Tree B (+ gold) | 1199×1312 | 94×106 | [`tree-b.png`](processed/emberfall/tree-b.png), [`tree-b-gold.png`](processed/emberfall/tree-b-gold.png) |
| Emberlight base | 1254×1254 | 40×46 | [`emberlight-base.png`](processed/emberfall/emberlight-base.png) |
| Emberlight flame | 1254×1254 | 22×31 (4 frames on 24×36) | [`emberlight-flame-4.png`](processed/emberfall/emberlight-flame-4.png) |

The game loads them packed into one sheet: [`../game/px/emberfall.png`](../game/px/emberfall.png).

## Gameplay screenshots (390 × 800 phone, ×2)

- Before / after in Emberfall: [`screenshots/emberfall-batch1-before-after-2026-12-22.png`](screenshots/emberfall-batch1-before-after-2026-12-22.png)
- Village by day: [`screenshots/emberfall-batch1-village-day-2026-12-22.png`](screenshots/emberfall-batch1-village-day-2026-12-22.png)
- Village at dawn, windows still lit: [`screenshots/emberfall-batch1-village-dawn-2026-12-22.png`](screenshots/emberfall-batch1-village-dawn-2026-12-22.png)
- Village at night: [`screenshots/emberfall-batch1-village-night-2026-12-22.png`](screenshots/emberfall-batch1-village-night-2026-12-22.png)
- Field road with trees and a lit Emberlight: [`screenshots/emberfall-batch1-field-road-2026-12-22.png`](screenshots/emberfall-batch1-field-road-2026-12-22.png)

## Validation: what held up, what needs another pass

| Item | Finding |
|---|---|
| Background | Clean magenta; it keys out well. Keep delivering like this. |
| Pixel grid | The sources are painted at high resolution rather than drawn on a true grid, but they shrink cleanly to game size. Good enough for buildings, trees and props. |
| Cottage windows (ChatGPT's open check) | **Handled in code:** a day version with dark glass, and the lit version cross-fades in at dusk and night. A future cottage source could come with plain dark windows; Claude can make the lit version from it. |
| Tree variety (ChatGPT's open check) | **Partly handled:** colour variants and mirroring give 4 kinds. A really different shape would help most: a slim birch, a bare autumn tree, a young tree, a dark pine in this style. |
| Emberlight base too isometric (ChatGPT's open check) | **Still open.** In the game the corner view reads acceptably at 40 px, but it doesn't match the straight-on cottages. A front-facing redraw is wanted. |
| Flame | One frame only; Claude animates it with sway and stretch. A real 4-frame flame from ChatGPT would look livelier. |
| Style fit | The new cottages and trees sit well with the remaining free art. The biggest clashes now are the old-art pines, people and monsters. |

## Suggested next batch (proposal)

1. The Emberlight base, front-facing (straight-on, like the cottage).
2. Two or three different tree shapes (see above), and a pine in this style.
3. A second cottage design and the bakery, forge, bell tower and granary, front view only.
4. Props: lamp post, hanging lamp, brazier, fence, barrel, cart.
5. Optional: a 4-frame flame.

Same format as batch 1: one object per image, drawn large, flat #FF00FF magenta, neutral daylight, no smoke or glow. Ground tiles and walking characters stay on the free art for now (Q3 is still open).
