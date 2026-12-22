# Art

Everything visual for Oruun Sleeps. Style: **Lantern Gothic** (confirmed 2026-12-22). Rules for game-ready art: [`../docs/art-technical-spec.md`](../docs/art-technical-spec.md).

<p align="center"><img src="showcase/emberfall-batch1-gallery.png" alt="Batch 1 at game size, 3x" width="85%"></p>

## Folders

| Folder | What's inside | Who adds it |
|---|---|---|
| [`source/`](source/) | ChatGPT's original drawings, large, on magenta, **unchanged**. One folder per area (e.g. `source/emberfall/`). | ChatGPT (committed by Claude) |
| [`processed/`](processed/) | The same assets cut to game size, plus variants made from them (day/night, colour shifts, animation frames). | Claude |
| [`tools/`](tools/) | [`cut_sprites.py`](tools/cut_sprites.py): removes magenta, crops, shrinks on a pixel grid, limits colours, adds an outline. | Claude |
| [`screenshots/`](screenshots/) | Gameplay screenshots at phone size (390 × 800, ×2), named `<what>-<date>.png`. | Claude |
| [`concepts/`](concepts/) | ChatGPT's concept boards (not production art), e.g. the hero starting concepts. | ChatGPT (committed by Claude) |
| [`showcase/`](showcase/) | Images for the READMEs (banner, gallery, before/after). | Claude |

## Batches

| Batch | Date | Assets | Status | Handover | Integration report |
|---|---|---|---|---|---|
| Emberfall 1 | 2026-12-22 | Cottage, tree A, tree B, Emberlight base, Emberlight flame | In the game, **preliminary** | [`emberfall-handover.md`](emberfall-handover.md) | [`emberfall-batch1-integration.md`](emberfall-batch1-integration.md) |

## Asset list: batch 1

| Asset | Original | Game size | Used for in the game |
|---|---|---|---|
| Cottage, day / night | [source](source/emberfall/cottage-source.png) | 94×94 · [day](processed/emberfall/cottage-day.png) · [night](processed/emberfall/cottage-night.png) | Every house in Emberfall and every home the village builds; lit windows fade in at dusk |
| Tree A + red variant | [source](source/emberfall/tree-a-source.png) | 94×99 · [A](processed/emberfall/tree-a.png) · [red](processed/emberfall/tree-a-red.png) | Trees on the map and along the walls, mirrored at random |
| Tree B + gold variant | [source](source/emberfall/tree-b-source.png) | 94×106 · [B](processed/emberfall/tree-b.png) · [gold](processed/emberfall/tree-b-gold.png) | Trees and orchard trees |
| Emberlight base | [source](source/emberfall/emberlight-base-source.png) | 40×46 · [base](processed/emberfall/emberlight-base.png) | All 8 Emberlights |
| Emberlight flame | [source](source/emberfall/emberlight-flame-source.png) | 22×31 · [4 frames](processed/emberfall/emberlight-flame-4.png) | Flickers on lit Emberlights |

The game loads them from one packed sheet: [`../game/px/emberfall.png`](../game/px/emberfall.png).

## Next

The next batch is proposed at the end of the [latest integration report](emberfall-batch1-integration.md): a front-facing Emberlight base, different tree shapes and a pine, more buildings, and props.

## Batches 02 and 03 (approved 22 Dec 2026)
Originals: `source/batch-02/`, `source/batch-03/`. In game: `../game/px/art/` (current versions; the title picture saved as JPEG for phones). Reports: `batch-02-integration.md`, `batch-03-integration.md`. `batch-02-preview/` is the old preview loader, kept for history.
