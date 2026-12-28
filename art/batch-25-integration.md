# Batch 25: integration report (v0.92, 28 Dec 2026)

Art by ChatGPT, approved by the director; integration by Claude. Original, unchanged: `source/batch-25/`.

![The tree, the cards, a boss opening, and the three moves frame by frame](showcase/v092-tree-and-classes.png)

**All 61 parts of 25A and all 42 parts of 25B are in the game.** Both checksums matched and every part sat where the lists said.

| What | How it is used |
|---|---|
| Board | behind the whole field, 2000 x 2000 |
| Rims, 4 kinds in 4 states | every talent; "closed" and the X only when the other great talent of that side is taken |
| Links | laid along the same curves as before, lit when both ends are yours |
| 42 pictures | 24 wheels, 12 great talents, 6 moves. The crossroads keep their old star, as agreed |
| The move pictures | also on the buttons Vanish, Flame cut and Three seals in a fight |
| Hero sheets | walk, slash, shoot, cast and fall, woman and man, with ChatGPT's hand positions |
| The three moves | 8 frames, played once; the weapon in the picture replaces the drawn one only then |
| Portraits | the card "Your move in a fight", Kit (You), and the opening of a big fight |

**Who wears which look (Claude's rule, reported to the director):** you look like the move you carry. Vanish: Rogue. Flame cut: Battlemage. Three seals: Sentinel. With the move of a basic side you look like the class you began with. Changing the move changes the look. No new class to start with, and no rule of play changed.

**Changed on the way in, and why**

- Vanish: the hero is moved behind the foe while he is all smoke, instead of sliding there.
- Vanish no longer throws the old dust, and Three seals waits 0.19 s longer before the first hit, so that hit and picture meet.
- Talents out of reach are shown at 70 percent, so the pictures can be read in the view of one side.
- A fault that was there before: in Kit, a long row of talents ran out of the card. It now breaks into two lines.

**Tested:** `check-tree.py` (every talent and move) and the quick check pass; pictures of all three moves in a real fight, facing left, and Vanish facing down. **Not checked:** a real phone, and the moves facing up and right.

**Nothing to redo.**
