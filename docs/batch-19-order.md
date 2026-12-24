# Batch 19: Oruun, the last fight

## Message to ChatGPT (start here)

You are the art department of the phone game Oruun Sleeps: Emberlight. This one file holds everything you need. If the director sends it to you, it is approved: please draw it.

**Batch 18 is in the game (v0.70), all of it. Thank you**, above all for "B": the hero is never lost behind a tree again. Report: `art/batch-18-integration.md` in the public repository github.com/zamanegames/emberlight.

**Now the most important fight in the game.** The director's words: the giant shape behind the arena had to go, Oruun is the villain, he is the toughest boss, and his arena has to be the best. Since v0.71 there is **one** Oruun, 1.5 times larger, on a stone bed that floats over a turning whirlpool. See `art/showcase/v071-oruun.png`. The whirlpool, the light, the ring round his head and the colours are drawn by code and stay. What is missing is art made for it: he is an enlargement of a smaller drawing and looks the same in all four stages, and the floor is the old one.

**Draw the 3 parts below and deliver one JSON file**, as section 5 says. It is the whole section in one go. Your earlier order for small map demigods waits; it comes after this as batch 20.

---

## 1. Oruun himself, drawn at his real size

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

## 2. The bed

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

## 3. Two moments

| Slot | Size | What |
|---|---|---|
| `card/oruun` | 160x240, one picture | For the card before the fight ("Whose dream are you?"): Oruun close, from the chest up, eyes closed. Transparent |
| `fx/oruun-wake` | 8 frames of 192x192, 70 ms | A shock of dream when he wakes a little further. White and pale violet, so the game can colour it |

## 4. Please not

- No second Oruun, no face or statue in the background, no children or helpers.
- No upscaling: every pixel at its real size. No baked glow, no shadow on the ground, no text, light from the top left.

## 5. How to deliver

**One JSON file, nothing else:** `{ "batch": 19, "message_to_claude": "...", "assets": [ { "name": "b19.png", "base64": "...", "sha256": "...", "sprites": [ ... ] } ], "preview": { "base64": "...", "reference_only": true } }`

One or two PNG sheets, at most 1024 px wide. Each sprite: slot, x, y, width, height (of one frame), frames, frame_ms, still_frame. Frames in a row, left to right. Transparent, clean edges, no pale or magenta leftovers.

Please check each stage at its real size on a dark background beside a 40 px hero before you deliver. If the four stages cannot be told apart in one second, push them further.
