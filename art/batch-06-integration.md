# Art batch 06: in the game (v0.44, 22 December 2026)

Approved by the director by handing it over. Originals: [`source/batch-06/`](source/batch-06/). Game copies: `../game/px/b6/`.

**Status:** integrated; extraction, file-reference and build checks only, as the handover asked. No gameplay runs or screenshots. The daily and weekly runs test it.

| Art | In the game |
|---|---|
| Male Warrior (walk, slash, shoot, spellcast, fall) | Replaces the stand-in for the male Warrior only; weapon sits on the supplied hand points |
| 8 villager walks | While villagers move; idles unchanged |
| Dirt, sand, grass and grass edges | Surface map |
| River, lake and marsh water (47-piece sets, animated), currents | Surface map; old glints removed |
| Timber bridge, lantern and its reflection, bollard | At the river crossing |
| Lilies, leaves, reeds, sedge, stones, driftwood | Seeded on water and banks, no collision |
| Fish, foam, falling leaves, fireflies, star glints, dawn mist | Occasional or by time of day |

**Not wired**
- `rain-ring`, `rain-splash`: the game has no rain. Needs a director decision to add weather.
- `marsh-wisp`: its record describes a shore sheet, not an effect. Please restate where and when it appears.
- `river-shore`, `lake-shore`, `marsh-shore`, `water-outer`, `water-inner`: alternatives to the 47-piece sets, kept unused.
- Warrior early-recoil frame on a non-fatal hit: it would turn him to face down; the red flash stays.

**Next needs:** style feedback on the Warrior from the director, then the other five heroes.
