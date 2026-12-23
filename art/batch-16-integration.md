# Batch 16: integration report (v0.67, 23 Dec 2026)

Map and art by ChatGPT (trial R2), integration by Claude. Originals, unchanged: `art/source/batch-16/`.

![The new land](showcase/newland-v067.png)

**The map went in after the trial.** What was checked:

| Check | Result |
|---|---|
| Old valley against our own map | 37 changed tiles, all listed by ChatGPT |
| Shortcuts past the Gate, thorns, webs, rubble or deep water | none |
| Steps from Emberfall to every demigod | the same as before |
| Old saves: on the map, in the Deep, in a monster fight, in an arena | carry over, nothing lost |
| Length and difficulty (24 mixed games and 24 of each class) | 0.6 falls mixed; Warrior 0.4, Ranger 1.4, Mage 0.2: the same as before within noise |
| Time to load and to draw a picture | the same in a test browser; not tried on a real phone |

**Changed on the way in**

- The old valley keeps its own numbers; ChatGPT's are those plus 16. So nothing had to be moved in quests or saves.
- The house and the statue on the north edge of the green stand one tile further north for real, so nobody walks through them.
- Cliffs only where a wall runs east to west. Walls that run north to south stay hedges: small cliffs stacked on each other looked like a ladder.
- The four sheets are packed into one, `game/px/b16.png`, because of the file limit.

**Not used yet:** the bell tower terrace, the mill, the two cottages, the garden, the two-tile-high cliffs, the three-tile stairs and ramps.
