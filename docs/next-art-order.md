# The next art order

The Game Master keeps this page up to date. The art department draws from it; Art Development (scheduled) may prepare drafts and check finished pictures against it. Exact formats: [`art-technical-spec.md`](art-technical-spec.md). Names and sizes: [`ART_SLOTS.md`](ART_SLOTS.md).

## Now: topic 004, the final parts (approved by the director, 28 December 2026)

He likes the look of the tree ([`01-Wheel`](../ideas/004-talents-and-builds/concepts/01-Wheel.png), [`02-Guile`](../ideas/004-talents-and-builds/concepts/02-Guile.png), [`03-Fork`](../ideas/004-talents-and-builds/concepts/03-Fork.png)) and of the three classes ([`04-Mixed-builds`](../ideas/004-talents-and-builds/concepts/04-Mixed-builds.png)). The tree works in the game since v0.90 with simple art: [`in-game-v090.png`](../ideas/004-talents-and-builds/in-game-v090.png). Draw to these pictures. No text in the art. One PNG and one JSON for each of the two files.

**File 25A, the tree**

| Part | Size | How many |
|---|---|---|
| The board: dark wood, roots at the edges, rings; without talents and links | 1024 x 1024 | 1 |
| Rims, middle clear, for small, strong, great and start | 96 x 96 | 4 kinds in 4 states: out of reach, can be taken, yours, closed for good |
| Link between two talents, seamless along its length | 64 x 16 | 2: dark, lit |
| Icons: 24 wheels, 12 great talents, 6 moves | 64 x 64, clear at 32 | 42; names and order as in [`tree.js`](../ideas/004-talents-and-builds/tree.js) (`TSIDE` order: Might, Wrath, Arcana, Vigil, Craft, Guile) |

The game adds glow, side colour, curves, counts and all words itself.

**File 25B, Rogue, Battlemage and Sentinel**

| Part | Size | How many |
|---|---|---|
| Hero sheets, woman and man | same five sheets as today's heroes: walk 576 x 256, slash 384 x 256, shoot 832 x 256, spellcast 448 x 256, hurt 384 x 64; frames of 64 x 64, rows up, left, down, right, feet at (32,58), empty hands, with the hand positions ([`ART_SLOTS.md`](ART_SLOTS.md)) | 3 classes x 2 |
| The move, woman and man | 8 frames x 4 directions; frames of 128 x 128 so smoke, flame and arrows fit | Vanish, Flame cut, Three seals |
| A portrait for the class | as today's | 3 x 2 |

If B is too much for one file, start with the Rogue, complete. Rogue first in any case: Vanish is what players reach first.

**Everything below is put aside** ([`../NOW.md`](../NOW.md)): do not draw from it until this page says so.

### Batch 22, the lands improved (topic 002)

What plays today is a basic idea. The director likes the direction, and **the art department improves it as it sees fit.** Starting points, the few things that must hold, and how it goes: [`../ideas/002-room-to-breathe/claude-polish.md`](../ideas/002-room-to-breathe/claude-polish.md).

First **one review picture**, before and after, for the director. After his yes, one PNG and one JSON file. Art already drawn for batch 22 is used wherever it fits.

Then **one prototype board, "ways back"**: shortcuts that open after a land's boss, and twelve small land badges. Prototypes only: [`../ideas/002-room-to-breathe/claude-ways-back.md`](../ideas/002-room-to-breathe/claude-ways-back.md).

**Batch 23, the world awakens** (movement when a boss is near), needs no pictures and is built when the director asks for it.

## Later: batch 24, lands you enter (waits until the Glass Fields are complete to play)

The director, 27 December 2026: you enter something, and a completely new map loads. The first land plays since v0.82 with stand-ins drawn in code: [`v082-the-glass-fields.png`](../art/showcase/v082-the-glass-fields.png). 24A follows the look approved in topic 002. What topic 002 has already delivered is not drawn again. Pieces of batch 22 that fit may be used again: say so in the JSON instead of drawing them twice.

Two deliveries, each **one PNG sheet (at most 2048 x 2048) and one JSON file**: slot, x, y, width, height, foot_x, foot_y, frames, frame_ms, checksum, message.

### 24A, the Glass Fields complete (the pattern for all lands)

| Slot | Size | Foot | How many | What |
|---|---|---|---|---|
| `land/nhal/paint` | 432 x 720 | - | 1 | The loading painting: the fields at night, the cathedral far away, a tiny hero. The lowest quarter stays quiet: the name stands there |
| `land/nhal2/paint` | 432 x 720 | - | 1 | The loading painting of the cathedral: inside, looking up the nave towards the light |
| `land/nhal/gate` | 128 x 144 | 64,138 | 1, and 6 frames of the light between | The way in on the main map. The hero walks into its middle |
| `land/nhal/cathedral` | 384 x 352 | 192,342 | 1 | The front of the cathedral. Door in the middle, about 48 wide and 90 high; the hero walks in at its foot |
| `land/nhal/crystal-1` to `-4` | 80 x 136 | 40,128 | 4 | Tall crystals: one spire, a pair, a great cluster, a low one |
| `land/nhal/tree-1`, `-2` | 96 x 112 | 48,108 | 2 | Trees turned to glass |
| `land/nhal/small-1` to `-6` | 32 x 48 | 16,46 | 6 | Glass flowers, shards, a frozen bird, a cracked mirror; one moves (4 to 6 frames) |
| `land/nhal/ground-1` to `-4` | 32 x 32 | - | 4 | Frosted turf; they join on every side |
| `land/nhal/path-1` to `-4` | 32 x 32 | - | 4 | The road of worn glass; joins itself and the turf |
| `land/nhal/bridge` | 32 x 32 | - | left, right, and both ends | A bridge two tiles wide, running north to south |
| `land/nhal/drop-1` to `-4` | 32 x 64 | - | 4 | The broken face under the southern edge; they join side by side and fade out below |
| `land/nhal/rim` | 32 x 32 | - | north, west, east, and the four corners | The lit rim of the land, clear inside |
| `land/nhal/mirror` | 32 x 32 | - | 4 frames, and a bank for each side and corner | The mirror lake |
| `land/nhal2/floor-1` to `-4` | 32 x 32 | - | 4 | The cathedral's floor, a little cracked |
| `land/nhal2/carpet` | 32 x 32 | - | left, middle, right, and the end | The carpet up the nave, three tiles wide |
| `land/nhal2/wall-1` to `-4` | 32 x 64 | - | 4 | The wall with coloured windows, seen from the front |
| `land/nhal2/pillar` | 48 x 160 | 24,156 | 1 whole, 1 broken | The pillars of the nave |

If one piece must come first as a sample: the cathedral's front.

### 24B, a way in and a painting for every other land

For each land below: **the way in**, 160 x 160, foot at 80,154, the opening in the middle and about 40 wide, readable from 18 tiles away by its outline alone; and **its loading painting**, 432 x 720, as above. The full art of each land is ordered when its map is built.

| Land | Boss | The way in (a start, not a rule) |
|---|---|---|
| Mill Road | Vessa | the door of a windmill whose sails are moth wings |
| The Reed Marsh | Hob Mire | a well-house sunk to its roof, steps going down into green water |
| The Ashlands | Maudie Cinder | a kiln as large as a house, split open and glowing |
| The Huntsman's Mere | Corve | a landing stage with a boat, two antler posts |
| The Sunken Chapel | Saint Aldous | a chapel door half under the earth, a bell above it |
| The Webwood | Mother Silk | a hollow tree wrapped in web, the opening like a tunnel |
| Stormcrow's Perch | Skarn | a stair cut into a crag, feathers on ropes |
| The Rustfield | The Rust Knight | a broken fortress gate, spears leaning on it |
| The Thornwood | Brakka | an arch of living thorns, dark behind it |
| Echo Quarry | The Twin | two stone faces, the way in between them |
| The Rootwood | Gorm | a cave between the roots of a giant tree |
| Oruun's Shore | Oruun | the edge of a lake that stands upright like a mirror |

### For both

- True pixels, transparent (not the paintings), light from the top left, no baked glow, no ground shadow, no text in any picture.
- **The first glimpse (ChatGPT's G-6):** a tall piece must read by its outline at 12 and at 18 tiles across. Nothing busy directly behind a boss: he is 128 x 128 on the map.
- Each land has its own colours; put the main ones into the JSON (`palette`), so that light and weather can follow.
- No demigod and no Oruun in the paintings. A hint of them is fine.

## Batch 20, Emberfall, a living settlement

The art department is producing it (the director, 24 December 2026). It is approved when the director hands it over.

| Section | Focus |
|---|---|
| **20A** | Architectural identity and roof improvements |
| **20B** | Enhanced night light |
| **20C** | Things that belong to each property |
| **20D** | The watermill: surroundings, and prototypes of where it could stand |
| **20E** | Everyday village animations |

What follows is **what the game expects today (v0.73)**, so that it goes in without corrections. It is not a second order.

### Who lives where

Tiles are column, row. **Emberfall moved in v0.81; these are the new places.** The square is columns -2 to 4, rows 42 to 44; roads run north at column 1, west to east at row 42. Keep them clear.

| Building | Tile | Picture today |
|---|---|---|
| Inn (you rest here, and read the board) | 1,41 | always restored |
| Chapel | -3,37 | always restored |
| Herbalist (Wenna) | -4,40 | always restored |
| Bakery (Pell stands at 5,42) | 6,41 | always restored |
| Carpenter (Old Bram stands at 6,44) | 8,46 | always restored |
| Blue cottage | -7,45 | always restored |
| Smithy (Benna) | 9,39 | abandoned until the Forge is built |
| The families, in the order they come home | rose 5,36 · thatch 10,36 · thatch 12,40 · rose -3,46 · blue 1,47 · rose -7,37 · rose -1,33 · thatch 11,44 | abandoned, then scaffolding when there is room, then restored |
| Built by the player, other art | watchtower 3,33 · granary -8,40 · lamp hall -7,39 · palisade -1,35 13,43 -7,47 9,47 | appear when built |

### For every section

- One sheet and one JSON file for each section (or one for all), as with 18 and 19B: slot, x, y, width, height, frames, frame_ms, still_frame, checksum, message. **Say which section a file answers.**
- Transparent, true pixels, light from the top left, no baked glow, no ground shadow, no text.
- The three states stay: abandoned, under repair, restored. Nothing warm or lived-in at a ruin.
- Looks only. No new rule, menu, timer, resource or blocked tile. A richer village without overloading the game or the phone.

### 20A, roofs and identity

- Keep the cells of 19B: 96 x 96, foot at 48,96, the same door position, the same six pictures in a row (three states by day, the same three by night). Then a new sheet simply replaces the old one.
- Since v0.81 the houses stand further apart; roofs rarely cover each other. What a building is has to be readable from its upper half: a sign, a chimney, a colour, a shape on the roof. Three houses use the thatch picture and four the rose one: a second roof for each would help most.

### 20B, night light

- The game lays the night over everything afterwards and adds soft light itself: about 66 px round a lived-in house, 34 px round a work lantern. Faint things lose about half their brightness: draw them stronger.
- Windows go dark when the Stir is Rising. So window light must be separable: a full night picture (as in 19B) or a layer of lit windows alone, not both.
- Useful as extra pictures: lanterns on posts, light falling from a door, the glow in the smithy and the oven as short loops (4 to 6 frames, 120 to 180 ms).

### 20C, things that belong to each home

- At most two for each building, 32 x 32 or 32 x 48, foot at the bottom middle, one picture for a ruin and one for a restored home where it makes sense.
- They stand beside a house, never in front of its door, and the hero can walk through their tile. So keep them low, or narrow.

### 20D, the watermill

- The mill picture of 19B is in the game's files and is not placed yet. Rivers are 1 to 3 tiles wide and run north to south: the southern one at columns 15 to 17, rows 33 to 47 (Orchard Spring lies at 15,36, a bridge at row 40), the northern one at columns 13 to 17, rows -15 to -1 (Pinefall at 16,-3). In Emberfall itself there is no building by the water.
- A prototype is a picture for the director to choose from. He has not decided where the mill goes; nothing is built from it until he does.
- The windmill in the fields of the Mill Road (13,25) stays, with its turning sails.
- Wanted: the wheel as a loop of its own (it may stand still while the mill is a ruin), a race or bank piece of 32 px tiles, and one or two things that lie about.

### 20E, everyday life

- By day up to five villagers walk the square (one, and one more for each family home). At night and when the Stir is high the square is empty.
- What they have: `npc/basket`, `npc/farmhand` and `npc/watch` with stand (64 x 256), idle (256 x 256) and walk (576 x 256), rows up, left, down, right, 64 px frames, feet at 32,58.
- Best value: short things done on one spot, facing down, 4 to 8 frames in a row: sweeping, hanging washing, kneading, hammering, sawing, drawing water, a cat, hens. Say whose house each belongs to.
- No children who follow the hero, no new named people.

## Good to know

- Numbers in the game: the old valley is 0 to 32, the new land -16 to 48.
- The live game may hold 512 files; it holds 473. One sheet per section is best.
- Every demigod has a land of its own now (the director, 27 December). The four quiet places stay free of enemies.

## Do not draw

- Children or helpers for Oruun, or a second, giant Oruun behind his arena. The twelve demigods are his children, and they do not appear in his fight.
- New frames for the menus: the Dark Walnut and Antique Brass set (batch 11) stays.
- New demigods, monsters or named villagers. That needs the director first.

## Checks before delivering

Right size, transparent background with no pale or magenta leftovers, every frame filled, feet on the bottom edge where there are figures, neutral daylight without baked shadows or glows, no text, no signatures, no hidden file information.

## Done

Every finished batch with its report: [`../art/README.md`](../art/README.md). Finished orders: [`archive/`](archive/).
