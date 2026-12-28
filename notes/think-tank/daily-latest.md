# Daily note

**28 December 2026, 15:00 · game v1.00** · Game Master

## Decided by the director
- **No test games.** No bot plays whole games or fights unless he asks. This cancels the full test that was owed and the measuring bench for builds. The quick check stays (it plays no games since v0.95).
- **Simple before clever.** Build what he describes and nothing on top: no extra effects, items or rules.
- Tobit resets **every** talent for gold once his quest is done; the great ones cost more. Only the class's own start stays.
- **The weapon in your hand decides** which moves, spells and skills a fight shows; it is changed in the Kit, never in a fight. Few buttons.
- **Great choices at 5, 10 and 15 points** instead of one at 12 to 14, and strong passives or strong spells for each class instead of plain numbers. The plan: [`great-choices.md`](../../ideas/004-talents-and-builds/great-choices.md). In the game since v0.98; the art since v0.99.
- Villagers have names, no titles. They may simply be there: no question, no reward. Their lines: short, with some edge.
- The daily run sends a message only when the game changed or a fault was found.

## Done since the last run (27 and 28 December)
- **v1.00:** the fight screen tidied: no text box over the picture, no holes between buttons, nothing cut off at the bottom. No rule changed.
- **v0.99:** the weapon rule; the weapon tabs are gone from the fight. Batch 26 (spells, effects, Tobit), the 55 gear icons and the Sentinel patch are in: [report](../../art/batch-26-integration.md).
- **v0.98:** three great choices on every side (a passive at 5, a spell at 10, the great talent at 15), twelve new spells, bigger small talents; Tobit's brew takes back everything. Out: keepsakes, nest eggs, lights that go out and their lamplighters, the daily honey. Older games get all talent points back.
- **v0.96:** Tobit wants one item each from a Mothling, a Bog-spawn and a Stone-kin (they always drop it; spare ones sell for 2 gold). The villagers' question and reward are out; all village lines are new.
- **v0.95:** Tobit made simple: a short quest, then the reset menu (10 gold a small talent, 25 a strong one, one by one or all). The threads of v0.94 and their effects are out.
- **v0.93:** 55 new pieces of gear, 105 in all. **v0.92:** the painted tree and the three mixed classes. **v0.91:** Guard can block spells; fire burns silk. **v0.90:** the great talent tree.
- **v0.89:** cleared out what had grown without being asked for. **v0.88:** the lands redrawn. **v0.85 to v0.87:** the Ranger's stronger pin, longer walks, a bonus for completed lands.

## Checked
- **Fact:** quick check, check-tree.py, check-unpick.js and check-gear.js PASS on v1.00. No games played: how strong the spells are is not known.
- **Fact:** not tried on a real phone.

## From the weekly review (28 December, on v0.95)
- **Fact:** no new faults. In the tree's close view a talent is about 20 px wide (O-23). A Mage with Wildfire sees a lower estimate and no reason why (O-25).

## Seen while working
- **Observation:** a foe that walks up to you leaves the meteor's place; it hits best when the foe is already beside you or held.
- **Observation:** the Twin's landmark in Emberfall has no job any more; it had to do with the lights.

- **Observation:** "Magic +2" talents on Wrath and Vigil do nothing for a hero who fights with a blade or a bow.
- **Observation:** Nhal's prism throws back the kind you strike with, and the weapon can no longer be changed against her: guard, or stand by a pane.

## Faults
- Corrected in v0.99: ember-touched monsters wrote "undefined" into the fight log.
- None confirmed in the game. O-21 is open.

## Art wanted
- Nothing on order.

## Next on the agreed list
See [`NOW.md`](../../NOW.md): the director plays the builds, then the numbers.

## Waiting for the director
A new job for the Twin's landmark, or none; the open lines in `notes/ADDITIONS.md`.
