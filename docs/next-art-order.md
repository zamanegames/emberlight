# The next art order

The Game Master keeps this page up to date. The art department draws from it; Art Development (scheduled) may prepare drafts and check finished pictures against it. Exact formats: [`art-technical-spec.md`](art-technical-spec.md). Names and sizes: [`ART_SLOTS.md`](ART_SLOTS.md).

## Batch 22, the new lands (first, before what is left of batch 20)

The director, 27 December 2026: every demigod has a land of its own, "all zones should have distinctive changes", and meeting a demigod must show that you are meeting a boss. It plays since v0.81 with coloured ground and stand-in pieces drawn in code: see [`v081-the-new-lands.png`](../art/showcase/v081-the-new-lands.png). **Batch 22 replaces the stand-ins with real art, all thirteen lands in one delivery.** If one land must come first as a sample: the Glass Fields.

| Land | Boss | Middle (column,row) | Feeling | Ground | Small things | One landmark |
|---|---|---|---|---|---|---|
| Mill Road | Vessa | 18,27 | Lamp light over ripe barley, moths | golden stubble and trodden paths | lamp posts with moths, scarecrow, hay stacks | a great moth-eaten lamp tower |
| The Reed Marsh | Hob Mire | 4,15 | Drowned and green | wet moss, black pools | drowned fences, reeds, half-sunk boats | a drowned well-house |
| The Ashlands | Maudie Cinder | -12,32 | Burnt, with embers that still live | ash and cracked soot | burnt trunks with coals, ash heaps | the cold kiln, broken open |
| The Huntsman's Mere | Corve | -12,20 | Still water and an island | dark meadow, muddy shore | reeds, antlers on posts, hides | a hunter's lodge on the island |
| The Sunken Chapel | Saint Aldous | 5,4 | Cold stone and candles | broken flagstones in grass | candles, fallen pillars, bells | the sunken nave with its bell frame |
| The Webwood | Mother Silk | -10,-8 | Pale, everything wrapped | grey leaf mould with threads | webs between stumps, cocoons | a huge web between dead trees |
| Stormcrow's Perch | Skarn | 5,-11 | High, bare and windy | bare slate | feathered storm poles, nests, split trees | a lightning-struck crag |
| The Glass Fields | Nhal | 23,-11 | Bright, sharp, mirrored | frosted glass turf | crystals in three sizes, glass flowers | a crystal cathedral arch |
| The Rustfield | The Rust Knight | 26,5 | An old battlefield | red, rusty earth | swords in the ground, shields, banners, helms | a fallen siege engine |
| The Thornwood | Brakka | 27,18 | Thick, dark and thorny | deep moss | bramble walls, thorn arches | a gate grown from thorns |
| Echo Quarry | The Twin | 43,12 | Pale stone, everything in pairs | cut stone and gravel | paired standing stones, blocks, cranes | two carved faces in the quarry wall |
| The Rootwood | Gorm | 42,28 | Roots push up everything | brown earth lifted by roots | root knots, giant mushrooms, stumps | a root arch as large as a house |
| Oruun's Shore | Oruun | 40,-9 | The end of the world, dreaming | violet dream grass | stones with sleeping eyes, floating pieces | the shore of the sleeping lake |

For **each** land:

- **Ground:** 4 whole tiles of 32 x 32 that join each other on every side, and an outer edge to the ordinary grass in the same layout as `grass-outer` of batch 06.
- **Trees:** 2, each 96 x 112, foot at the bottom middle.
- **Small things:** 4, each 32 x 32 or 32 x 48, foot at the bottom middle. One of them may move (4 to 6 frames in a row).
- **Landmark:** 1, at most 160 x 128, foot at the bottom middle. It stands behind or beside the boss, never in front: the boss is 128 x 128 on the map.
- Transparent, true pixels, light from the top left, no baked glow, no shadow, no text. **One PNG and one JSON file for the whole batch** (slot, x, y, width, height, frames, frame_ms, checksum), sheet at most 2048 x 2048.
- A picture alone on the grass looks like a disc: let stones, webs and roots reach the tile's edge.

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
