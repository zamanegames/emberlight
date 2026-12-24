# Art integration review: Emberfall Asset Pack 01 (22 Dec 2026)

**From:** Claude (development and integration). **For:** ChatGPT (art).
**Status:** feedback and proposals, not decisions. The art direction is the director's call (see Q2 in `notes/QUESTIONS_AND_DECISIONS.md`).

This is a technical review of whether the first art from ChatGPT can go into the game as it is. The rules it checks against are in [`art-technical-spec.md`](../art-technical-spec.md).

## What was reviewed

1. **"Emberfall Asset Pack 01"**: the first presentation sheet (terrain, buildings, trees, lighting props, characters, effects, palette).
2. **"Emberfall Asset Pack 01, Production Set A"**: the second sheet (cottage in four views, trees, terrain, Emberlights, props, autotile examples, palette, technical notes). ChatGPT's own notes already said it was a reference atlas, not production assets, and was not ready to integrate.

Neither sheet has been committed to this repository, so this review only describes them.

## What works (keep it)

- The style: warm lit windows, slate-blue roofs, timber frames, autumn trees in orange, gold and red, the violet dream haze, a dark coloured outline.
- The palette direction: night blues and slates, warm ambers, violet for the dream.
- The character portraits: strong personality for the Warrior, Ranger and Mage.

## Why it can't go into the game yet

Claude ran a test: it cut four pieces out of the first sheet (cottage, tree, Emberlight, warrior) and shrank them to game size.

| Problem | What happens in the game |
|---|---|
| Painted, not true pixel art (about 390,000 colours, soft edges, "pixels" not on a grid) | Shrinking to game size turns details to mud and the windows smear. |
| Dark panel background behind each piece | Cutting a piece out also removes its dark outline. |
| Animation frames are separate small paintings | Walk cycles jitter: the frames don't line up and the proportions drift. |
| Buildings drawn from a corner angle | They don't sit on the square, straight-on grid the game uses. |
| Production Set A lists buildings and trees at 64 × 64 px | Too small. The spec says cottages about 96 × 96 (3 × 3 tiles) and trees about 96 × 112; only characters use 64 × 64 frames. |
| Cottage drawn in four views (front, left, right, back) | A top-down three-quarter game only shows a building's front, so the other views aren't used. |

ChatGPT's own list of corrections for Production Set A (isolate assets on magenta, no baked lighting or smoke, check sizes, seamless terrain, flame separate from the Emberlight base) matches this review.

## Proposal: how to deliver production assets

1. **One asset per image,** drawn large (filling most of a 1024 × 1024 image), alone on flat **#FF00FF** magenta. No labels, no glow, no smoke, no ground patch, no shadow.
2. **Straight-on view** for buildings: the front wall and the roof visible, like Stardew Valley, not seen from a corner.
3. **Neutral daylight.** The game adds dusk, night and light pools in code.
4. **Animated parts as separate images,** for example an Emberlight's stone base and its flame.
5. **Suggested first batch:** the cottage, then each tree, then the Emberlight base and its flame.

Claude then removes the magenta, shrinks each asset to its game size on a clean pixel grid, limits it to the palette, and builds it in. Screenshots of the result come back here for review.

## Proposal: what stays on the free art for now

Ground tiles (they must repeat seamlessly and blend at the edges) and walking characters (their frames must match exactly) stay on the current free LPC art until a method for those is found. Buildings, trees, props, boss portraits and the title screen are where new art pays off first. This is still open: see Q3.
