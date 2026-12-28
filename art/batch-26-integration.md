# Batch 26: integration report (v0.99, 28 Dec 2026)

Art by ChatGPT, handed over by the director; integration by Claude. One file with three jobs, original and unchanged: `source/batch-26/`.

![Two weapons, two sets of buttons; the choice at 10; the twelve effects](showcase/spells.png)

| Job | Status |
|---|---|
| **1. Batch 26,** 30 slots | All in, v0.99 |
| **2. Gear icons of v0.93,** 55 slots | All in, v0.99. Matched by item id; the shared older icons are untouched |
| **3. Sentinel and Cutthroat** | Both Three seals sheets patched (the rectangles before matched ChatGPT's checksum); the closed card has the new colours, the price in #FFA58A |

All checksums matched. The effects, the icons, the ground pieces, Tobit and the gear are packed into one game file, `px/b26.png`, by `game/tools/mkart26.py`; the list is `game/src/art26.js`.

**How it is used**

- Spell pictures: in the tree and on the button in a fight.
- Effects: 8 frames at 80 ms, anchor (64, 90) on the ground of the tile. The hit falls on the frame that shows it (meteor: frame 4; arrows: when they stand). The smoke covers the hero in frames 3 to 6. The arrow of lightning is turned towards the foe and flies there. Circle, war cry and trap lie under the figures.
- The meteor's warning lies there from the call until frame 4 of the strike.
- `ground/arrows` shows only for the moment between the two rains, because the second one follows in the same turn change.
- Tobit stands and breathes in Emberfall and looks out of his card.

**Exceptions**

- Chain lightning: the bolt strikes each foe it hits; no arc is drawn between them yet.
- The shut trap is seen only as the last frames of its effect.

**Looked at:** all twelve effects in a fight at phone size, the tree, the cards, Kit, smith, Tobit. **Not checked:** a real phone; the Sentinel's left-facing frames in motion. No games played.

**Nothing to redo.**
