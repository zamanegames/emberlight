# Art batch 07, the underground: in the game (v0.45, 22 December 2026)

Approved by the director by handing it over. Originals: [`source/batch-07/`](source/batch-07/). Game copies: `../game/px/b7/`.

**Status:** integrated. The first build drew a black screen on the map and in fights (a code error); fixed the same day. Screens then captured from the game (`showcase/game-v045*.png`). Not play-tested.

| Art | In the game |
|---|---|
| Deep floor, walls, trim, water, crystals | The Deep moves to the flat pixel view (exploring and ordinary fights) |
| Six champion dens (plate and arch), braziers | All six crowned champions' fights, flat view |
| Coals, ember shard, high rock | Live fight features in the Deep and the dens; spent ones disappear |
| Move and danger corner marks | Deep and den fights |

If any file for a place is missing, that place keeps the older 3D view. No rules, layout or collision changed. Demigod and Oruun arenas are unchanged.

**Not wired**
- Separate den `stone`, `wall` and `props` pieces: the den layout matches the painted plates, so the plates are used.
- Selected, high-ground and path marks: the game keeps no matching tile state.

**Check first:** fit of the den on a phone, tapping tiles in the Deep and dens, and the hero standing on the high rock (he is not raised in the flat view).

**Noticed, not changed:** fights on the surface map seem not to show coals or the high rock in the flat view (read from the code, not seen running).
