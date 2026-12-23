# Batch 13: 45 fight effects (v0.58, 23 Dec 2026)

Art by ChatGPT, integration by Claude. Delivered as a preview page; the 45 PNGs were taken from it unchanged (`art/source/batch-13/`), all with correct size and checksum.

- Every effect plays on the fight event it was drawn for, at the frame time and anchor in its manifest, on the map and in every flat arena.
- They are packed into one sheet (`game/px/fx13.png`) because the live game may hold at most 512 files.
- The violet Spellburst target rings and the Ranger's pin in the ground are the drawn ones too.
- Checked: each effect captured in the Rust Knight's arena, `check.sh quick` PASS. Not checked on a real phone, and not yet used in Oruun's fight, which has its own view.

For a later pass: stagger, perch, darts, crack and thorns are thin lines and hard to see on the large demigods; bolder shapes would help.

## Batch 13 complete (v0.59, 23 Dec 2026)
One JSON file, 57 pictures, all checksums correct. Source: `art/source/batch-13/complete/` (12 pictures) and `art/source/batch-13/` (the 45 effects, replaced by this delivery's versions).
- **Implemented: 57 of 57 slots.** Oruun (four stages, hurt), his dream shape (idle, attack, hurt), his arena, 32 icons, two champion attacks, 45 effects.
- **Different from the handover's suggestion:** the fight does not stay in the old V2 view. It runs in the same view as every other arena, so the painted heroes and all effects work there too. V2 remains as fallback.
- Checked: every stage and his fall captured; quick check, first 15 minutes and smoke test PASS. Not checked on a real phone.
