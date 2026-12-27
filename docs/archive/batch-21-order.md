# Batch 21: the world remembers

> **Done:** in the game since v0.78, 27 December 2026. Report: [`../../art/batch-21-integration.md`](../../art/batch-21-integration.md).

The director said yes to G-1, G-3 and C-1 on 27 December 2026. This page is the whole order: the message and the details. ChatGPT draws; the director hands the result to Claude as **one file**.

## The message

> Please draw batch 21, "the world remembers", in one go: section 21A (the orchard remembers) and section 21B (the marsh after Hob). Everything you need is on this page. Deliver one JSON file, like batches 18 and 19B: one sheet, and for each picture its slot, x, y, width, height, frames, frame_ms, still_frame and message, with the sheet's checksum. Your own ideas are welcome where the page leaves room. Formats: `docs/art-technical-spec.md`.

![The marsh today, and the orchard](batch-21-places.png)

*Left: Hob's marsh today. Right: the orchard. The hero is about 1½ tiles tall; a tile is 32 x 32 in the game.*

## 21A: the orchard remembers (G-1)

**The story.** Early on, the hero meets a dozen sleepwalkers in the Old Orchard, and either walks them home or follows them to an old dry well and takes the offerings they dig up. Next morning a row of work boots stands outside the inn on the square, laces tied, with one pair missing. Broad bare footprints lead away. Where they lead depends on the choice.

| Slot | Size | What |
|---|---|---|
| `g1/boots-row` | 64 x 32 | Five pairs of **adult** work boots side by side, laces tied, a clear gap where the sixth pair stood. Worn, muddy, each pair a little different. Stands on the ground beside the inn door |
| `g1/boots-full` | 64 x 32 | The same row, the gap filled again: for afterwards |
| `g1/print-side` | 32 x 32 | Two or three **broad, bare, adult** footprints, walking right. Damp earth, not glowing. Claude mirrors it for left |
| `g1/print-up` | 32 x 32 | The same, walking up. Claude turns it for down |
| `g1/print-turn` | 32 x 32 | Prints that stop and turn round: someone stood here for a while |
| `g1/scene-orchard` | 64 x 64 | **You walked them home:** under an apple tree, the missing pair of boots, filled to the top with apples, and a flattened place in the grass where someone slept, this time on purpose |
| `g1/scene-inn` | 64 x 64 | **You followed them:** the missing pair, on the ground by the inn door, soaked and full of lake sand, with one old offering coin on top and a strand of water weed |

- Both scenes are worth the same to the player. Neither may look like a punishment.
- Nobody is in the pictures: only the things they left.
- They must not be taken for the lamp-girl's trail at the Empty Landing (small, wet, glistening). These are large, plain and earthy.

## 21B: the marsh after Hob (C-1)

**The story.** Hob, demigod of the marsh, held the water up. When he falls, the first tips of something show above the reeds as the fight ends. At dawn the pools have sunk, and the ribs of an old wooden boat stand where only reeds were.

| Slot | Size | What |
|---|---|---|
| `c1/wreck-hint` | 128 x 96 | Only three or four dark rib tips above reeds and water. Same place in the frame as the full wreck |
| `c1/wreck` | 128 x 96 | The ribs and keel of a wooden lake boat, half in the mud, reeds growing through. Seen from the front and above like our houses. Foot of the picture at 64,92. No sail, no name, no bones |
| `c1/wreck-find` | 32 x 32 | A tiny carved boat between the ribs, worn smooth where a small hand held it. Must stand out a little against the wreck |
| `c1/wreck-empty` | 32 x 32 | The same spot after it has been taken: its shape in the mud |
| `c1/pool-low-long` | 64 x 32 | The long marsh pool with its water sunk: a rim of wet mud, a small dark pool in the middle |
| `c1/pool-low-small` | 32 x 32 | The same for the small round pool |
| `c1/mud-1`, `c1/mud-2` | 32 x 32 each | Wet, cracked mud, soft edges, to lie on grass or path |
| `c1/reeds-down` | 32 x 32 | Reeds that have fallen over |
| `c1/ring` | 64 x 32, 4 frames in a row, 180 ms | A slow ring on the water where something sinks: for the moment the marsh lets go |

- The wreck will stand in the reeds south of Hob's place, off the path. The hero can walk behind it, and it then fades by itself.
- The pools that still need the water skill to cross stay as they are.
- One quiet, sad, beautiful change. Not a treasure ship.
- It has to match the autumn marsh in the picture, also at night, when the game darkens everything.

## Optional

| Slot | Size | What |
|---|---|---|
| `icon/pin` | 32 x 32 | A small brass map pin for the new quest pin. It is shown at 16 pixels, so a very simple shape. The game uses the orange marker from batch 11 until then |

## For everything here

- Transparent true pixels, light from the top left, neutral daylight, no baked glow, no shadow on the ground, no text, no signature.
- No figures, no children, no Hob, no Oruun, no new named people.
- Looks and stories only: no new menu, timer or resource.

## Checks before delivering

Right size, nothing pale or magenta left at the edges, every frame filled, `wreck-hint` and `wreck` line up exactly, the two boot rows line up exactly, one file, no hidden file information.
