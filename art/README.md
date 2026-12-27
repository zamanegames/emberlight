# Art

Everything visual for Oruun Sleeps. Style: **Lantern Gothic** (confirmed 2026-12-22). Rules for game-ready art: [`../docs/art-technical-spec.md`](../docs/art-technical-spec.md).

<p align="center"><img src="showcase/v073-oruun.png" alt="Oruun in his four stages" width="100%"></p>
<p align="center"><img src="showcase/v083-village.png" alt="Emberfall coming back to life" width="100%"></p>
<p align="center"><img src="showcase/batch-02-03-gallery.png" alt="Monsters, champions, quest bosses and village buildings, 2x" width="100%"></p>

## Folders

| Folder | What's inside | Who adds it |
|---|---|---|
| [`source/`](source/) | ChatGPT's original drawings, **unchanged**. One folder per batch or area. Since batch 16 a batch is one sheet with a list of its pictures (`manifest.json`). | ChatGPT (committed by Claude) |
| [`processed/`](processed/) | The same assets cut to game size, plus variants made from them (day/night, colour shifts, animation frames). | Claude |
| [`tools/`](tools/) | [`cut_sprites.py`](tools/cut_sprites.py): removes magenta, crops, shrinks on a pixel grid, limits colours, adds an outline. | Claude |
| [`screenshots/`](screenshots/) | Gameplay screenshots at phone size (390 × 800, ×2), named `<what>-<date>.png`. | Claude |
| [`concepts/`](concepts/) | ChatGPT's concept boards (not production art), e.g. the hero starting concepts. | ChatGPT (committed by Claude) |
| [`showcase/`](showcase/) | Images for the READMEs (banner, gallery, before/after). | Claude |

## Batches

| Batch | Date | Assets | Status | Handover | Integration report |
|---|---|---|---|---|---|
| Emberfall 1 | 2026-12-22 | Cottage, tree A, tree B, Emberlight base, Emberlight flame | In the game (base later replaced by the batch 02 basin) | [`emberfall-handover.md`](emberfall-handover.md) | [`emberfall-batch1-integration.md`](emberfall-batch1-integration.md) |
| Weapons 1 | 2026-12-22 | 12 weapons (held drawing and icon) | In the game | [`source/weapons/`](source/weapons/) | [`weapons-batch1-integration.md`](weapons-batch1-integration.md) |
| 02 | 2026-12-22 | Monsters, champions, quest bosses, buildings, trees, props, icons, title | **Approved**, in the game since v0.41 | [`source/batch-02/`](source/batch-02/) | [`batch-02-integration.md`](batch-02-integration.md) |
| 03 | 2026-12-22 | Redraws of champions, floor, walls, stairs, title; Mothling flutter | **Approved**, in the game since v0.41 | [`source/batch-03/`](source/batch-03/) | [`batch-03-integration.md`](batch-03-integration.md) |
| 04 | 2026-12-22 | Villagers, interface frames, meters, icons, cave floor edges | **Approved**, in the game since v0.42 | [`source/batch-04/`](source/batch-04/) | [`batch-04-integration.md`](batch-04-integration.md) |
| 05 | 2026-12-22 | Villager and monster movement, Mothling attack and hurt, deep props, stairs, moss, wall corners | **Approved**, in the game since v0.43 | [`source/batch-05/`](source/batch-05/) | [`batch-05-integration.md`](batch-05-integration.md) |
| 06 | 2026-12-22 | Male Warrior, ground, water, bridge and shore details, villager walks | **Approved**, in the game since v0.44 | [`source/batch-06/`](source/batch-06/) | [`batch-06-integration.md`](batch-06-integration.md) |
| 07 | 2026-12-22 | The underground: Deep floor and walls, six champion dens, fight features, move marks | **Approved**, in the game since v0.45 | [`source/batch-07/`](source/batch-07/) | [`batch-07-integration.md`](batch-07-integration.md) |
| 08 | 2026-12-22 | Vessa, Hob and Cinder, fight effects, monster attacks, scenery, village pieces, landmarks | **Approved**, in the game since v0.46 | [`source/batch-08/`](source/batch-08/) | [`batch-08-integration.md`](batch-08-integration.md) |
| 09 | 2026-12-22 | Flat arenas for Vessa, Hob and Cinder, lamp, pool and coal animations, redrawn hedge | **Approved**, in the game since v0.47 | [`source/batch-09/`](source/batch-09/) | [`batch-09-integration.md`](batch-09-integration.md) |
| 11 | 2026-12-22 | Dark Walnut and Antique Brass interface: frames, icons, fonts, bubble tail, stylesheet | **Approved**, in the game since v0.51 | [`source/batch-11/`](source/batch-11/) | [`batch-11-integration.md`](batch-11-integration.md) |
| 12 (part 1) | 2026-12-22 | Warrior woman (five sheets), Pinning shot icon | **Approved**, in the game since v0.52 | [`source/batch-12/`](source/batch-12/) | [`batch-12-integration.md`](batch-12-integration.md) |
| 12 (complete) | 2026-12-23 | 87 pictures: six heroes, nine demigods, nine arenas, champions' attacks | **Approved**, in the game since v0.57 | [`source/batch-12/complete/`](source/batch-12/complete/) | [`batch-12-integration.md`](batch-12-integration.md) |
| 13 | 2026-12-23 | 45 fight effects | **Approved**, in the game since v0.58 | [`source/batch-13/`](source/batch-13/) | [`batch-13-integration.md`](batch-13-integration.md) |
| 13 (complete) | 2026-12-23 | Oruun and the last fight, 32 icons, two champion attacks, final effects | **Approved**, in the game since v0.59 | [`source/batch-13/complete/`](source/batch-13/complete/) | [`batch-13-integration.md`](batch-13-integration.md) |
| 14 | 2026-12-23 | Nine repainted arenas, eight strips for features that change in a fight | **Approved**, in the game since v0.60 | [`source/batch-14/`](source/batch-14/) | [`batch-14-integration.md`](batch-14-integration.md) |
| 15 | 2026-12-23 | Six floor strips, a lightning bolt and a ghostly bell for the last fight | **Approved**, in the game since v0.65; ambient strips since v0.66 | [`source/batch-15/`](source/batch-15/) | [`batch-15-integration.md`](batch-15-integration.md) |
| 16 | 2026-12-23 | The 65 x 65 map, cliffs, crossings, buildings, water | **Approved**, in the game since v0.67 | [`source/batch-16/`](source/batch-16/) | [`batch-16-integration.md`](batch-16-integration.md) |
| 17 | 2026-12-23 | The four quiet places: 12 pictures in one sheet | **Approved**, in the game since v0.69 | [`source/batch-17/`](source/batch-17/) | [`batch-17-integration.md`](batch-17-integration.md) |
| 18 | 2026-12-24 | Weather and light at the quiet places; the hero stays in sight | **Approved**, in the game since v0.70 | [`source/batch-18/`](source/batch-18/) | [`batch-18-integration.md`](batch-18-integration.md) |
| 19A, 19 | 2026-12-24 | The twelve demigods at map size, columns, two small pieces; Oruun in four stages, his bed, card and end | **Approved**, in the game since v0.73 | [`source/batch-19/`](source/batch-19/) | [`batch-19-integration.md`](batch-19-integration.md) |
| 19B | 2026-12-24 | Emberfall's buildings, ten in three states, day and night | **Approved**, in the game since v0.72 | [`source/batch-19b/`](source/batch-19b/) | [`batch-19b-integration.md`](batch-19b-integration.md) |
| 21 | 2026-12-27 | The world remembers: boots, footprints and two finds; the marsh after Hob and its boat; the quest pin | **Approved**, in the game since v0.78 | [`source/batch-21/`](source/batch-21/) | [`batch-21-integration.md`](batch-21-integration.md) |
| 22 | - | The lands of the demigods and the Glass Fields | **In design:** one review picture first, then the director decides ([brief](../ideas/002-room-to-breathe/claude-polish.md)) | - | - |
| Title | 2026-12-22 | Title screen "Emberfall at Dusk": painted village, logo, buttons | **Approved**, in the game since v0.49 | [`source/title/`](source/title/) | this page |

## Asset list: batch 1

| Asset | Original | Game size | Used for in the game |
|---|---|---|---|
| Cottage, day / night | [source](source/emberfall/cottage-source.png) | 94×94 · [day](processed/emberfall/cottage-day.png) · [night](processed/emberfall/cottage-night.png) | Every house until v0.72; now only if `b19b.png` fails to load |
| Tree A + red variant | [source](source/emberfall/tree-a-source.png) | 94×99 · [A](processed/emberfall/tree-a.png) · [red](processed/emberfall/tree-a-red.png) | Trees on the map and along the walls, mirrored at random |
| Tree B + gold variant | [source](source/emberfall/tree-b-source.png) | 94×106 · [B](processed/emberfall/tree-b.png) · [gold](processed/emberfall/tree-b-gold.png) | Trees and orchard trees |
| Emberlight base | [source](source/emberfall/emberlight-base-source.png) | 40×46 · [base](processed/emberfall/emberlight-base.png) | All 8 Emberlights |
| Emberlight flame | [source](source/emberfall/emberlight-flame-source.png) | 22×31 · [4 frames](processed/emberfall/emberlight-flame-4.png) | Flickers on lit Emberlights |

The game loads them from one packed sheet: [`../game/px/emberfall.png`](../game/px/emberfall.png).

## In-game files

| Batches | Game copies |
|---|---|
| 02, 03 | [`../game/px/art/`](../game/px/art/) (the title picture is saved as JPEG for phones) |
| 04 to 09, 11 | `../game/px/b4/` to `b9/`, `b11/` |
| 12 to 15 | `../game/px/slots/`, `fx13.png`, `amb15.png` |
| 16 to 19B, 21 | `../game/px/b16.png`, `b17.png`, `b18.png`, `b19b.png`, `b19a.png`, `b19.png`, `b21.png` |

`batch-02-preview/` is the old preview loader, kept for history.

## Next

Batch 20, Emberfall as a living settlement: [`../docs/next-art-order.md`](../docs/next-art-order.md).
