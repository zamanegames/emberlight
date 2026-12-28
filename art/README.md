# Art

Style: **Lantern Gothic**, flat top-down pixel art, drawn by ChatGPT, built into the game by Claude. The format: [`../docs/art-technical-spec.md`](../docs/art-technical-spec.md). What to draw next: [`../docs/next-art-order.md`](../docs/next-art-order.md).

<p align="center"><img src="showcase/tree-and-classes.png" alt="The talent tree and the three mixed classes" width="100%"></p>

| Folder | What |
|---|---|
| [`source/`](source/) | ChatGPT's originals, **unchanged**, one folder for each delivery |
| [`showcase/`](showcase/) | Pictures of the game as it is now. Replaced in place, made with `game/tools/showcase.py` |

## What is in the game

| Part of the game | Delivered in | Since | Game file (`game/px/`) |
|---|---|---|---|
| **The twelve spells, Tobit, 55 gear icons** | 26 ([report](batch-26-integration.md)) | v0.99 | `b26.png` |
| **Talent tree; Rogue, Battlemage, Sentinel, their moves and portraits** | 25 ([report](batch-25-integration.md)) | v0.92 | `b25a.png`, `b25b.png` |
| **The lands of the demigods, the Glass Fields and the cathedral** | 22 ([report](batch-22-integration.md)) | v0.88 | `lands002.png` |
| What the world remembers; the quest pin | 21 | v0.78 | `b21.png` |
| Oruun's four stages, his bed and end; the demigods on the map | 19, 19A | v0.73 | `b19.png`, `b19a.png` |
| Emberfall's houses, in three states | 19B | v0.72 | `b19b.png` |
| Weather and light | 18 | v0.70 | `b18.png` |
| The four quiet places | 17 | v0.69 | `b17.png` |
| Land, cliffs, crossings and water of the main map | 16 | v0.67 | `b16.png` |
| Marks of the last fight, life in the land | 15 | v0.65 | `slots/`, `amb15.png` |
| The arenas and what changes in them | 09, 12, 14 | v0.60 | `slots/`, `b9/` |
| Fight effects, icons | 13 | v0.59 | `fx13.png`, `slots/` |
| Warrior, Ranger, Mage; the demigods in their fights | 08, 12 | v0.57 | `slots/`, `b8/` |
| Walnut and brass menus | 11 | v0.51 | `b11/` |
| Title screen | Title | v0.49 | `title/` |
| The Deep and the champions' dens | 03, 05, 07 | v0.45 | `art/`, `b5/`, `b7/` |
| Villagers, monsters, champions, trees, weapons | 1, 02 to 06 | v0.44 | `art/`, `b4/` to `b6/`, `h_*`, `wi_*` |

Reports of the older deliveries: [the repository before the tidy-up of 28 December](https://github.com/zamanegames/emberlight/tree/894e9c7/art).
