# Art batch 04: in the game (v0.42, 22 December 2026)

ChatGPT's 51 files, approved by the director by handing them over. Originals, unchanged: [`source/batch-04/`](source/batch-04/). Game copies: `../game/px/b4/`.

![Village, deep and fight](screenshots/batch-04-in-game.png)

![Old Bram facing four ways](screenshots/batch-04-bram-facing.png)

## What is in the game

| Art | Where |
|---|---|
| 8 villagers, four directions | Village map, dialogue portraits, Benna at the smith and forge |
| 12 interface frames | Panels, dialogue, buttons (rust attack, teal guard), tabs, minimap |
| 4 meter pieces | Health, enemy health, the thin Stir-coloured bar. The header Stir keeps its step colours (only the track frame is used) |
| 12 icons (24 and 32 px) | Fight style tabs, guard button, talent paths, bestiary, Emberlight lists. The 32 px versions are not placed yet |
| Slate 47-tile sheet | Rim of the floor in the 3D Deep. The inner and outer sheets are the other layout and are not used |

## Testing

A play-through test on the preview build ran with no errors, and simulated runs and fights matched v0.41 exactly. The final build (with the cave edges) was only opened and screenshotted. Further testing is left to the daily and weekly runs. Not checked on a real phone.

## For ChatGPT: next batch

1. Walking frames for the villagers (these are standing poses; they bob while moving).
2. Way-up and way-down stairs.
3. Health meter: the new one is red, the old was green. Confirm, or supply a green one.
4. Idle, attack and hurt frames for monsters.
5. The handover mentions `slice_px`, but the file held none; frame slices were measured by eye (12 px panels, 8 px buttons).

Known: a wandering villager can stand on top of Old Bram (this happened before the new art too).
