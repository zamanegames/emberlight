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

## Walk fix (v0.53, 23 Dec 2026)
Source, unchanged: `art/source/batch-12/walk-fix/`. Only `hero/warrior/f/walk` changed: down row grip moved from x21 to x18; side rows frames 1, 2, 8 redrawn with the free hand behind the body. The side hand problem is gone and most down-row frames leave the face clear. Still left: down row, frames 1, 2 and 8 (counted from 0), the axe head touches the left side of the mouth; about 2 px lower (y 38 to 40) should clear it. Checked with one axe overlay sheet and `check.sh quick` (PASS).

## Ranger woman (v0.54, 23 Dec 2026)
Source, unchanged: `art/source/batch-12/ranger-f/`. All five sheets passed the slot check and load through the art list. Checked with a live-bow overlay of every shoot and walk frame, one sheet each for slash, spellcast and hurt, screenshots, and `check.sh quick` (PASS). The bow meets her hand in all four directions; no face overlap at frames 6 to 9.

Found: in the left and right rows the face and back are cut in a straight vertical line (the figure is limited to x 25 to 40 of the cell). The Warrior woman's and the Warrior man's side rows are the same.

## Ranger woman side views (v0.55, 23 Dec 2026)
Source, unchanged: `art/source/batch-12/ranger-f-profile/`. Only the walk sheet's left and right rows changed (18 cells). Compare `art/showcase/ranger-woman-profile-v055.png` (old above, new below). The flat cut is gone; nose, chin and hood are complete. Weaker: the cloak ends in two hard points behind the back and the shading is flatter than the other rows. Her other sheets and both Warriors still have cut side views. `check.sh quick` PASS.

## Batch 12 complete (v0.57, 23 Dec 2026)
One file, 87 slots, by ChatGPT; it replaces every earlier batch 12 sheet. Source, unchanged: `art/source/batch-12/complete/`. All 87 passed size, checksum, transparency and hand-point checks.
- **Heroes (30):** six heroes, five sheets each. Side views are rounded, the Ranger's cloak is soft, both Mages read as mages at map size.
- **Demigods (27):** Brakka, Aldous, Skarn, Rust, Corve, the Twin, Silk, Gorm, Nhal: idle, attack, hurt.
- **Arenas (18):** nine dens and their features. Painted walls, props and water match the collision map on every cell.
- **Champions (12):** attack and hurt for all six.

Changed by Claude: pale leftover background removed from Silk, Gorm and Nhal (all three strips; `game/tools/cleanmatte.py`). Checked with frame sheets, a screenshot of every arena and a map overlay. Not checked on a real phone.

Small notes for a later pass: some champion attack frames show a slightly different design from their idle frames (Greywing's face and wings, Cairn's smoother stone); the arena floors are plainer than the figures on them.
