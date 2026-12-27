# The next art order

The Game Master keeps this page up to date. The art department draws from it; the art assistant (scheduled) may prepare drafts and check finished pictures against it. Exact formats: [`art-technical-spec.md`](art-technical-spec.md). Names and sizes: [`ART_SLOTS.md`](ART_SLOTS.md).

**Also ordered: [batch 21, the world remembers](art-order-batch-21.md)** (27 December 2026): boots outside the inn, and a wreck in Hob's marsh. Small; before or after batch 20, as it suits the art department.

## Now: batch 20, Emberfall, a living settlement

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

Tiles are column, row. The hero can walk columns 14 to 18, rows 23 to 27 (the square) and the path at column 16 and row 25 to 26: keep them clear.

| Building | Tile | Picture today |
|---|---|---|
| Inn (you rest here, and read the board) | 16,25 | always restored |
| Chapel | 14,22 | always restored |
| Herbalist (Wenna) | 13,24 | always restored |
| Bakery (Pell stands at 18,25) | 19,24 | always restored |
| Carpenter (Old Bram stands at 17,27) | 19,27 | always restored |
| Blue cottage | 13,27 | always restored |
| Smithy (Benna) | 20,23 | abandoned until the Forge is built |
| The families, in the order they come home | rose 11,23 · thatch 21,24 · thatch 12,27 · rose 20,27 · blue 21,22 · rose 11,26 · rose 15,29 · thatch 21,28 | abandoned, then scaffolding when there is room, then restored |
| Built by the player, other art | watchtower 11,22 · granary 21,23 · lamp hall 12,24 · palisade 11,24 21,25 12,28 20,28 | appear when built |

### For every section

- One sheet and one JSON file for each section (or one for all), as with 18 and 19B: slot, x, y, width, height, frames, frame_ms, still_frame, checksum, message. **Say which section a file answers.**
- Transparent, true pixels, light from the top left, no baked glow, no ground shadow, no text.
- The three states stay: abandoned, under repair, restored. Nothing warm or lived-in at a ruin.
- Looks only. No new rule, menu, timer, resource or blocked tile. A richer village without overloading the game or the phone.

### 20A, roofs and identity

- Keep the cells of 19B: 96 x 96, foot at 48,96, the same door position, the same six pictures in a row (three states by day, the same three by night). Then a new sheet simply replaces the old one.
- Buildings stand **one tile apart, so roofs cover each other**. What a building is has to be readable from its upper half: a sign, a chimney, a colour, a shape on the roof. Three houses use the thatch picture and four the rose one: a second roof for each would help most.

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
- The windmill on the mill road stays, with its turning sails.
- Wanted: the wheel as a loop of its own (it may stand still while the mill is a ruin), a race or bank piece of 32 px tiles, and one or two things that lie about.

### 20E, everyday life

- By day up to five villagers walk the square (one, and one more for each family home). At night and when the Stir is high the square is empty.
- What they have: `npc/basket`, `npc/farmhand` and `npc/watch` with stand (64 x 256), idle (256 x 256) and walk (576 x 256), rows up, left, down, right, 64 px frames, feet at 32,58.
- Best value: short things done on one spot, facing down, 4 to 8 frames in a row: sweeping, hanging washing, kneading, hammering, sawing, drawing water, a cat, hens. Say whose house each belongs to.
- No children who follow the hero, no new named people.

## Good to know

- Numbers in the game: the old valley is 0 to 32, the new land -16 to 48.
- The live game may hold 512 files; it holds 466. One sheet per section is best.
- The new land is for secrets, side quests and beautiful places first; enemies and bosses maybe later (the director, 23 December).

## Do not draw

- Children or helpers for Oruun, or a second, giant Oruun behind his arena. The twelve demigods are his children, and they do not appear in his fight.
- New frames for the menus: the Dark Walnut and Antique Brass set (batch 11) stays.
- New demigods, monsters or named villagers. That needs the director first.

## Checks before delivering

Right size, transparent background with no pale or magenta leftovers, every frame filled, feet on the bottom edge where there are figures, neutral daylight without baked shadows or glows, no text, no signatures, no hidden file information.

## Done

Every finished batch with its report: [`../art/README.md`](../art/README.md). Finished orders: [`archive/`](archive/).
