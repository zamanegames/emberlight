# The next art order

The Game Master keeps this page up to date. The art department draws from it; the art assistant (scheduled) may prepare drafts and check finished pictures against it. Exact formats: [`art-technical-spec.md`](art-technical-spec.md). Names and sizes: [`ART_SLOTS.md`](ART_SLOTS.md).

## Batch 16 (open since 23 December 2026): the valley grows to 65 x 65

The director's target is a map of 65 x 65 tiles. Today it is 33 x 33. Nothing of this is in the game yet.

### How it fits

- **16 + 33 + 16 = 65.** Keep today's valley in the middle, columns 16 to 48 and rows 16 to 48, and draw 16 tiles of new land on every side. An old place at (c, r) moves to (c + 16, r + 16). Every demigod, quest, secret and saved game then keeps working. The village can still get its terraces, but each landmark stays on its tile.
- **Fixed places on the new grid** (column, row): Emberfall's brazier 32,41. Vessa 35,45. Hob 21,31. Brakka 43,34. Aldous 21,19. Skarn 46,18. Cinder 19,35. Corve 19,45. The Rust Knight 41,21. The Gate 32,25, Oruun's lake just north of it. The bridge 32,30.
- **Time is distance.** The hero walks about 5 tiles a turn and every turn is an hour; each night the Stir rises. So no required place goes into the new ring: it is for optional things (views, secrets, side quests, later demigod land). Leave at least two ways in from the old valley on each side.
- **The screen shows 12 tiles across.** Put something worth seeing at least every 8 to 10 tiles.
- The Deep (the layer below) stays 33 x 33, under the old valley. No new stairs down.

### How ground works

- One tile is 32 x 32 px. The game builds the map from tiles; one big painted map cannot be used.
- Height is only a look. A cliff is a wall; stairs and ramps are the only ways up, and they walk like a path. No jumping, no bonus for high ground on the map.
- Main roads 3 tiles wide, bridges and stairs 2. Keep a clear 5 x 5 green round Emberfall's brazier. Fights happen on the map itself, so roads and clearings need open floor, at least 7 x 7 now and then.

### What to deliver, in this order

1. **The map as text:** 65 lines of 65 characters, with the letters of `game/src/mapdata.js`. New letters for new ground, each explained in a legend. The old 33 x 33 stays letter for letter unless the change is listed.
2. **One preview picture** of the whole map (2080 x 2080 px or a quarter of that). Reference only.
3. **At most four new PNG sheets.** The live game has room for only five more files, so pack everything:
   - `cliffs`: dark cliff faces with bright grass lips: straight, inner and outer corners, ends, one and two tiles high, 3 variations, plus the foot of a cliff in grass and in water.
   - `crossings`: stairs 2 and 3 wide, ramps, a stone bridge and a wooden bridge (both directions), a quay with posts.
   - `buildings`: the bell tower terrace, the mill, two cottages, low walls, lamps, garden plots. Each with its base on whole tiles.
   - `water`: waterfall top, middle and foot in four frames, and rapids.
   Every sheet on the 32 px grid, with a list: name, x, y, width, height, frames, frame_ms, and which tiles are solid.

One JSON file, as before. Water and grass edges must join the ones in the game (`river-47`, `lake-47`, `grass-outer`, `grass-inner` in `game/px/b6/`).

Batch 16 goes in as a map trial first: the Game Master checks walking, fights, saves, the small map and the length of a game before it replaces the valley.

## With the director

Decided on 23 December: the new land is for **secrets, side quests and beautiful places first**; enemies and bosses maybe later. A richer world, without overloading the game: few, memorable places rather than many small ones, and quiet land between them.

The ambient strips of batch 15 are approved and in the game (v0.66). The small waterfall is waiting for a real drop of water: please mark one or two places for it on the new map.

## Do not draw

- Children or helpers for Oruun. The twelve demigods are his children, and they do not appear in his fight.
- New frames for the menus: the Dark Walnut and Antique Brass set (batch 11) stays.
- New demigods, monsters or villagers for the new land. That needs the director first.

## Checks before delivering

Right size, transparent background with no pale or magenta leftovers, every frame filled, feet on the bottom edge where there are figures, neutral daylight without baked shadows or glows, no text, no signatures, no hidden file information.
