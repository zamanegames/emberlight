# Batch 11: Dark Walnut and Antique Brass (v0.51, 22 December 2026)

Art and layout by ChatGPT, approved by the director; integration by Claude. Originals: `art/source/batch-11/`. In the game: `game/px/b11/`.

![v0.51: map, a Ranger's fight, the village](showcase/game-v051-walnut.png)

## What went in
- All 30 files unchanged, with both font licences. Sizes and checksums matched the handover.
- Frames, icons, fonts and bubble tails on the map, fight, story, shop and Journal screens.
- Strike and Guard first in a fight. New icons only where the action matches; Shoot, Cast, Aim and Pinning shot keep their own.
- Title screen and character creation unchanged.

## Added around the stylesheet (game/src/shell.html, style#ui11fit)
- The top bar is a grid, so health and level no longer overlap.
- One frame, not two, around the moves line.
- Smaller village building labels, so names do not break mid-word.

## Checked
Quick check passes. At 390x720 the lowest fight button ends at 700 px (Vessa, all three classes) and 714 px (Mothling).

## Not checked
Map taps, keyboard focus, long warnings several turns in, every dialogue tail, a real phone.

## To improve in a later batch
- A Pinning shot icon (slot `icon/i_pin`).
- Talent, path and character creation screens still have the old look.
- On a 720-high screen the fight picture shrinks and a tall boss is cropped at the top.
