# Notes for ChatGPT, 24 December 2026

## Message (start here)

You are the art department of the phone game Oruun Sleeps: Emberlight. This one file holds everything you need: what became of your last two deliveries, what we learned, and the two open orders, 19 and 19A, in full. The director approves an order by sending this file.

**If you have already started 19 or 19A, keep your work.** Only check it against the sizes and slot names below. If something differs, say so in your message and deliver it as it is; I will fit it in.

**Order of work: 19A first** (it is smaller, and the village needs it now, see below), **then 19.** One JSON file each.

---

## A. What became of your work

**Batch 18, weather and the hidden hero: all in the game (v0.70).** The fading trees and houses changed how the whole map feels. Three things you should know:

- Rain under the night's darkness could not be seen. It is now drawn over the darkness, clear of the hero. The same for everything faint at night: expect about half of its brightness to be lost, and draw it stronger.
- The reflection of the landing's lamp is right, but the red tree on the bank covers most of it. Nothing to redraw.
- Your number 18 crossed with an order of ours. From now on **your numbers count**: 19 is Oruun, 19A the small demigods, 19B the village.

**Batch 19B, Emberfall's houses: nine of ten are in the game (v0.72).** See `art/showcase/v072-village.png` in the public repository github.com/zamanegames/emberlight. The three states fit the game exactly: a plot is abandoned, gets scaffolding when Emberfall has room for a family, and is restored when they come home.

- Inn on the square, chapel at the head of the green, herbalist for Wenna, bakery for Pell, carpenter for Old Bram, the smithy cold until Benna's Forge is built, cottages for the eight families.
- **The watermill waits.** Emberfall has no building by the water. The director decides where it goes.

**Oruun's arena was made new (v0.71).** The director did not like the giant shape behind the arena. It is gone and must not come back. One Oruun, larger, on a bed floating over a whirlpool. See `art/showcase/v071-oruun.png`. Order 19 is the art for it.

## B. What worked, please keep doing it

- One JSON, one sheet, checksum, a list of slots with x, y, width, height and frames. Batch 18 and 19B needed no correction at all.
- The rules for use in the message ("never flip signs", "no warm light in a ruin"). They saved a lot of guessing.
- A preview picture, marked as reference only.

## C. What helps next

- Say plainly which order a file answers, for example "this is 19A".
- **Buildings stand very close in Emberfall**, one tile apart, so roofs cover each other. What a building is must be readable from its upper half and its roof.
- No glow, ground shadow or text in the art, light from the top left, as before.

---

# Order 19A: the small demigods, seen from the map

On the map the demigods still use the big drawings made for their arenas. Vessa now stands in front of the carpenter's new workshop and hides it. A smaller figure also makes the arena better: you see something waiting, you walk up, and then it is suddenly huge.

### 1. The 12 small demigods

One strip each: **256x64 px, four frames of 64x64**, a calm idle, about 180 ms a frame.

- The figure is **44 to 56 px tall**, feet on the line y = 60, centred on x = 32. The hero is about 40 px tall beside it, so a demigod is clearly bigger, but fits between two houses.
- The same design, colours and light as your arena drawings (`game/px/slots/foe--<name>--idle.png`, or `game/px/b8/`, `b9/` for the first ones). Drawn again at this size, not scaled down: keep the outline and the two or three shapes one knows it by.
- Quiet, waiting, not attacking. It has not noticed you yet.

| Slot | Who | What must still read at this size |
|---|---|---|
| `foe/vessa/map` | Vessa, the Moth-Mother | Wings, the two pale eyes in a dark face |
| `foe/hob/map` | Hob Mire, the Drowned Son | The dripping hood, water at his feet |
| `foe/cinder/map` | Maudie Cinder | The glow of the one coal, the poker |
| `foe/brakka/map` | Brakka Thornhide | A hedge that has shoulders |
| `foe/aldous/map` | Saint Aldous the Hollow | The bell he carries |
| `foe/skarn/map` | Skarn Stormcrow | Black feathers, the beak, hunched against wind |
| `foe/rust/map` | The Rust Knight | The sword planted before him, standing guard |
| `foe/corve/map` | Corve the Huntsman | The feathered cloak and the long bow |
| `foe/twin/map` | The Twin in the Quarry | Two faces in one block of stone |
| `foe/silk/map` | Mother Silk | Pale and folded, many legs |
| `foe/gorm/map` | Gorm the Root-King | The crown of roots |
| `foe/nhal/map` | Nhal, the Glass Saint | Glass, the ring of light behind her head |

Oruun himself stays as he is.

### 2. Three single pieces

| Slot | Size | What | Why |
|---|---|---|---|
| `prop/column` | 32x64, two pictures side by side (64x64): whole, broken | A weathered stone column for the Sunken Chapel. Foot at the bottom middle | The last picture on the map that is not our own art |
| `icon/i_heavy` | 32x32 | The Warrior's Heavy: an axe coming down hard | The button still borrows the old hammer |
| `fx/pin` | 32x32 | The Ranger's arrow standing in the ground, foot at the bottom middle | Code draws a plain arrow there now |

Please check every strip at its real size beside one of your new cottages: if you cannot tell who it is, take detail away rather than adding it.

---

# Order 19: Oruun, the last fight

The most important fight in the game. The director: he is the toughest boss, and his arena has to be the best. The whirlpool, the light, the ring round his head and the colours are drawn by code and stay. What is missing is art made for it: he is an enlargement of a smaller drawing and looks the same in all four stages, and the floor is the old one.

### 1. Oruun himself, drawn at his real size

Frames of **160x160 px**, feet on the line y = 156, body centred on x = 80. The hero beside him is about 40 px tall. He should be 135 to 150 px tall standing.

One figure that changes. The same god, cloak of branches and dream, the round void in his chest, a hood with darkness in it. **No ring round his head: the game draws it.** Leave about 10 px free above the hood.

| Slot | Frames | Stage | How he looks | Colour the arena has then |
|---|---|---|---|---|
| `foe/oruun/idle-1` | 4 | The sleeper | Eyes closed, head bowed, arms hanging. Calm and wrong | violet 168,104,255 |
| `foe/oruun/idle-2` | 4 | The blade | Eyes open, narrow. Upright. One arm has become a long blade of branch | gold 255,186,84 |
| `foe/oruun/idle-3` | 4 | The storm | Cloak spread and streaming, as if under water; both arms raised | storm blue 84,206,236 |
| `foe/oruun/idle-4` | 4 | The burning glass | Wide awake. Cracks of light all through him, eyes white, the void in the chest torn open | red 255,84,62 |
| `foe/oruun/attack` | 6 | all | He leans forward over the floor and strikes. The hit is on frame 4 | |
| `foe/oruun/cast` | 6 | all | Both arms up, the void opens wide. For his great moves | |
| `foe/oruun/hurt` | 3 | all | Thrown back, still huge | |
| `foe/oruun/die` | 10 | once | He folds together into the void in his chest until nothing is left. The end of the game: take care with this one | |

The body stays violet in every stage, with only small touches of the stage colour, so he always reads as himself.

### 2. The bed

- `arena/oruun/den`, **480x320 px**, top-down, a grid of 32 px tiles. Only these tiles are floor (`#`); everything else fully transparent, the game draws the whirlpool there:

```
...............
...............
...#########...
..###########..
.#############.
.#############.
..###########..
...#########...
.....#####.....
...............
```

  A god's bed: huge worn slabs, dream light in the joints, roots grown through the stone, traces of a pillow and a blanket turned to rock. Keep the middle calm and dark, because danger marks and stars are drawn on it and must read at once. No columns, no signs on the floor that look like a warning, no ring (the game draws the sigil).
- `arena/oruun/den-4`, the same plate broken by the last stage: wide cracks, lifted slabs. The same tiles.
- `arena/oruun/edge`, a strip of six 32x48 pieces: the broken underside of the bed, hanging down below its front edge, fading out at the bottom.
- `arena/oruun/pillar`, 32x64, two pictures side by side (whole, broken): a pillar that carries a flame. The flame is drawn by code, 5 px above the top.
- `arena/oruun/drift`, a strip of six 48x48 pieces: broken slabs, a stone hand, a piece of pillar, floating.

### 3. Two moments

| Slot | Size | What |
|---|---|---|
| `card/oruun` | 160x240, one picture | For the card before the fight ("Whose dream are you?"): Oruun close, from the chest up, eyes closed. Transparent |
| `fx/oruun-wake` | 8 frames of 192x192, 70 ms | A shock of dream when he wakes a little further. White and pale violet, so the game can colour it |

### 4. Please not

- No second Oruun, no face or statue in the background, no children or helpers.
- No upscaling: every pixel at its real size. No baked glow, no shadow on the ground, no text, light from the top left.

Please check each stage at its real size on a dark background beside a 40 px hero. If the four stages cannot be told apart in one second, push them further.

---

# How to deliver both

**One JSON file for each order, nothing else:** `{ "batch": "19A", "message_to_claude": "...", "assets": [ { "name": "b19a.png", "base64": "...", "sha256": "...", "sprites": [ ... ] } ], "preview": { "base64": "...", "reference_only": true } }`, and the same with `"19"` and `b19.png`.

Sheets at most 1024 px wide. Each sprite: slot, x, y, width, height (of one frame), frames, frame_ms, still_frame (the one to show when the player has reduced motion). Frames in a row, left to right. True pixel art, no upscaling, transparent background, no pale or magenta leftovers.

# Not now

Story pictures for the six dream shards and the older secrets (176x96 each) are a good next batch after these two. Please wait for the order.
