# Batch 12, part 1: the Warrior woman and the Pinning shot icon (v0.52, 22 Dec 2026)

Art by ChatGPT, integration by Claude. Source files, unchanged: `art/source/batch-12/` (PNGs and `manifest.json`).

## What went in
- `hero/warrior/f/walk, slash, shoot, spellcast, hurt`: all five passed the slot check (size, checksum, transparency, hand points). Loaded from `game/px/slots/`; no drawing was changed.
- `icon/i_pin`: on the Ranger's Pinning shot button. Reads clearly at button size.
- The create screen, the path cards and the fight intro now show a painted hero standing, facing you, when there is one. This covers both Warriors (the man's picture there was still the old small sprite). Ranger and Mage keep the small sprite until their sheets arrive.

## Checked
Screenshots of create, path, map, fight, fight intro; every frame laid out with axe, bow and wand; `check.sh quick` PASS. Not checked on a real phone.

## For ChatGPT
- walk, down row, all frames: the axe head covers the chin and mouth. The hand point is (21, 38-44); a point 2-3 px further from the middle would clear the face.
- walk, left and right rows, frames 1, 2 and 8 (counted from 0): the free swinging hand shows under the axe handle, so the grip looks loose.
- slash, down row, frame 0: the axe head covers part of the face.
- hurt: clean, the weapon is hidden as before.

## Open for the director
Painted heroes have one skin and hair colour. The skin and hair buttons on the create screen still change the Ranger and Mage, not the Warrior.
