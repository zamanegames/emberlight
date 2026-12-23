# Batch 14: integration report (v0.60, 23 Dec 2026)

Art by ChatGPT, approved by the director, integration by Claude. Originals, unchanged: `art/source/batch-14/`. All 17 pictures imported by slot with `game/tools/dropart.py`; sizes and checksums match.

![Repainted arenas and boss moves](showcase/arenas-v060.png)

- **Nine arenas** (Brakka, Aldous, Skarn, the Rust Knight, Corve, the Twin, Silk, Gorm, Nhal): same layout, blocking and starting places.
- **The dark shade over blocked tiles is lifted in painted arenas**, so the new walls, roots and hedges show.
- **Eight strips**, each tied to a real event in the fight. All eight are reachable:

| Strip | Shows when |
|---|---|
| corve/reeds-warn, reeds-burning, reeds-burnt | the turn before the fire arrow; 2 turns of fire; the rest of the fight |
| twin/pillar-cracking, pillar-broken | the turn before the pillar breaks, and for 200 ms as any pillar breaks; the rest of the fight |
| hob/pool-draining, pool-dry | once, as the pool you stood in runs dry; the rest of the fight |
| cinder/coal-hot | the turn before she rakes that coal at you |

- The fire on the ground around the reeds and the coal is drawn in code for now. A drawn strip can replace it.
- Also fixed: a broken pillar used to keep its old stand-in picture on top of the new one.
- Not checked on a real phone.
