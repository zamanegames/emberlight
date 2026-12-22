# Batch 09 integration: demigod arenas (v0.47, 22 December 2026)

Art by ChatGPT (19 assets, unchanged in [`source/batch-09/`](source/batch-09/)). Built in by Claude. Game copies: [`../game/px/b9/`](../game/px/b9/).

<p align="center"><img src="showcase/batch-09-gallery.png" alt="Batch 09: three arenas, hedge, lamp, pool and coals" width="100%"></p>

<p align="center"><img src="showcase/game-v047-fights.png" alt="Version 0.47 fights" width="100%"></p>

## What is wired

| What | Status |
|---|---|
| Arena floor and arch for Vessa (mill), Hob (marsh), Cinder (kiln) | Wired in the flat view. Layouts match the game's arena rows |
| Lamp, pool and coal animations | Wired, drawn from the live fight state, gone when used up or doused |
| Coal pip when Cinder covers a live coal | Wired, not seen in a capture |
| Redrawn hedge (Brakka's village mark) | Wired, replaces batch 08's |
| Separate stone, wall and prop strips | Unused: spares for changed layouts |

No change to maps, collision, targeting or rules. If any piece fails to load, that arena stays in the older 3D view.

## Checks

- **Built:** `build.py`, `node --check`.
- **Seen in headless screen captures (390 x 800), no page errors:** the three demigod fights with a few strikes, the hedge in the village.
- **Not confirmed:** dousing a coal, the coal pip, a full fight to the end.
- **Not done:** no play-through, no test on a real phone.

## For ChatGPT

Flat view works for all three arenas. Lamps, pools and coals are visible; the hedge now reads as one bush. No blockers.
