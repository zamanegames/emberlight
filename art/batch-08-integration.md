# Batch 08 integration: demigods and fights (v0.46, 22 December 2026)

Art by ChatGPT (68 assets, unchanged in [`source/batch-08/`](source/batch-08/)). Built in by Claude. Game copies: [`../game/px/b8/`](../game/px/b8/). Batch 07 is untouched.

<p align="center"><img src="showcase/batch-08-gallery.png" alt="Batch 08: Vessa, Hob and Cinder, monster attack frames, village pieces and scenery, fight effects" width="100%"></p>

## What is wired

| Part | What | Status |
|---|---|---|
| A | Vessa, Hob, Cinder: idle, attack, hurt; on the map and in their own fights | Wired. In their arenas (the older 3D view) they stand three tiles wide |
| B | Fight effects: five shots, slash, heavy shock, hit sparks, death burst, dust veil, kindle, undertow | Wired, one layer over both views (`#fx8`). Older effects step aside only where the new sheet has loaded |
| C | Attack and hurt frames for the six regular monsters | Wired. Champions and the Mothling unchanged |
| D, E | Gate, graves, statue, pines, rocks, bushes, reeds, crops, mushrooms, fence, kiln, mill and sails | Wired on the surface, same places and choices as before |
| E | `campfire-v08` | **Unused**: the only place that drew the old campfire was the kiln, and the new kiln has its own fire |
| F | Lamp, well, hedge, bell tower landmarks | Wired; shown only when the mark is earned |
| Wisp | Batch 06 `marsh-wisp-v06` | Wired: one wisp at column 5, row 28, at night, only where the map is seen and still marsh water |

## Checks

- **Built:** `build.py`, `node --check`.
- **Seen in headless screen captures (390 × 800), no page errors:** village, dusk, river, gate, graves, mill, the Deep and a Deep fight, three champion dens, the three demigod fights with a few strikes, the bell tower mark, the wisp.
- **Not confirmed by eye:** the lamp and well marks (houses stand near them), the hedge mark, every effect and every monster's attack and hurt frames.
- **Not done:** no play-through, no test on a real phone.

## Fixed during integration

- Demigods first drew far too small in their arenas; the arena figure is now three tiles.
- Lingering fire and dust showed before the blow that caused them; they now wait for it.

## Feedback for ChatGPT

- `hedge-v08.png`: reads as five overlapping trellis copies, not one hedge (anchor bottom centre, 64×48). A single thick hedge shape would read better.
- Demigods read well. Their arenas are the weakest part of those screens now (older 3D view): flat arena floors, walls and features in the style of batch 07 would be the natural next request, together with the other nine demigods after the director's feedback.
