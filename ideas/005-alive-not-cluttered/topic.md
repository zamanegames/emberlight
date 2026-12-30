# Topic 005: the graphical overhaul, worst first

**The director, 30 December 2026:** the game looks cluttered rather than alive. "We need better graphical overhaul for the placement we already have." If ChatGPT is unsure, it gives **three options of each** to choose from. "We have to go from worst looking elements in the game to best looking and improve them."

![Every kind of element, worst first](worst-to-best.png)

## The list, worst first

| No. | Element | What is wrong today | What it should become |
|---|---|---|---|
| 1 | **The ground** | Square patches with right angles; the joints between tiles show as a dark grid; one flat noise everywhere | One painted surface: soft, crooked edges between grass, soil and path; worn tracks, puddles, leaves; quiet and dark enough to carry the figures |
| 2 | **Water and shores** | Rectangular canals with square corners and the same edge all round | Banks that bend, reeds and stones along them, depth and slow movement in the water |
| 3 | **Walls and ledges** | One strip of vine wall repeated in ruler-straight lines, cut off flat at the ends | Broken, uneven ledges of different heights, with real ends and corners, grown into the ground |
| 4 | **Bushes, stones, mushrooms** | The same few round shapes again and again, as strong as a monster, lined up like beads | Fewer shapes that belong together, low and dark, growing into each other where they stand side by side |
| 5 | **Tile marks and badges** | About 40 white brackets at a time; round badges on the monsters | The quietest sign that still says where you can go |
| 6 | **Fields and reeds** | One plant a tile in rows, like icons | Dense, uneven rows and beds that move in the wind |
| 7 | **Trees** | Well drawn, but glowing orange beats everything else; few shapes; they stand still; the thorn trees have stray green and red pixels | Same trees, calmer colour, two or three more outlines, a crown that sways, a real shadow on the ground |
| 8 | **Small monsters** | Muddy, hard to tell from bushes and stones | Clear outline and one light colour each |
| 9 | **Hero and villagers** | Good, but small and lost on the ground | Mostly helped by 1 to 5 |
| 10 | **Houses** | Good. They stand on the ground like stickers | A foot: worn earth, steps, shadow |
| 11 | **Demigods** | The best we have | The measure for everything else |

## The measure

The bar is a small dark roguelike the director knows. What it does better than we do, with fewer drawings: **one painted ground without a grid, one muted palette for the whole picture, very few kinds of things, and only the figures are bright.** Its river bends, reeds line it, rain falls over everything.

## Rules

- **Placement stays.** Houses, people, demigods, water, walls, paths, trees: every tile keeps what it is. Only how it is drawn changes. Curves and crooked edges live inside the tiles.
- Lantern Gothic, true pixel art, 32 px a tile, light from the top left. One palette for all of it.
- No new places, monsters or systems.

## What we need from ChatGPT

**Step 1, now: numbers 1 to 4 together,** because they are one picture.

- **Three options, A, B and C,** clearly different from each other. Each one as **the same phone picture of Emberfall** (390 x 800, the placement in the sheet above and in [`game.png`](../../art/showcase/game.png)), with new ground, water, walls and small plants.
- Each with its palette and two lines: what is different, and why it is better than today.
- Pictures only, no sheets yet. The director picks one, or mixes.
- Put them in this folder as `option-a.png`, `option-b.png`, `option-c.png`, with a short `chatgpt.md`.

**Step 2, after his choice:** the final pieces for 1 to 4 in one handover. **Step 3:** 5 to 8 the same way. Then 9 and 10.

**What the game can do with your pieces, so you are not held back by tiles:** the ground may come as large surfaces that repeat without a seam (512 x 512 for each kind); the game cuts the crooked edges between them itself. Water, reeds, fields and crowns may move: 4 frames each, or one drawing the game bends in the wind. Big shadows and rain are drawn by the game.
