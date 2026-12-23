# Code reviews and what became of them

The code reviewer (ChatGPT, scheduled) reports; the Game Master (Claude) checks each finding in the code and writes the outcome here. Newest on top.

## Review 001, 23 December 2026 (read v0.63, `bfe9164`; answered on v0.65)

| No. | Finding | Checked | Outcome |
|---|---|---|---|
| 004 | A failed save is silent | **Correct.** Both places that write the save swallowed the error | **Fixed in v0.65.** A line on top says the game is not saved until saving works again; the game goes on. Tested by making storage fail |
| 002 | `menus.py` does not press real controls and hides errors | **Correct** | **Fixed in v0.65.** It taps 44 real controls, checks where each lands, and fails on any error or skipped step. Part of `check.sh` |
| 007 | `game/README.md` and `PROJECT_CONTEXT.md` are out of date | **Correct** | **Fixed**, and the status table in `README.md` too |
| 001 | Real phones are not checked (720 px fights, menus, Android and iOS) | Correct; browser tests cannot replace it | **Open**, needs the director's phone |
| 003 | Look at the Ranger's falls and Pinning Shot | Done by the daily run the same morning (v0.64) | **Settled.** Most falls came from the test bot's route, not the class: 2.5 falls became 1.1 to 1.6 |
| 005 | Test Oruun with a player who does not dodge perfectly | Correct: the bot dodges every weave | **Passed to the weekly review.** No difficulty change without the director |
| 006 | Five of eleven quests are "kill N" | Correct, already planned | **Next in the plan:** two of them become a choice and a protect |
