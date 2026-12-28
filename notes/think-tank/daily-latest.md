# Daily note

**27 December 2026, 09:00 · game v0.84** · daily run · built on v0.83 (live `1798342822-550c`, GitHub `c460d2e`)

## Added by the Game Master, 27 December, afternoon: v0.85
- **Decided:** a village that never builds should lose nearly every game; 9 of 12 is acceptable. Settles O-3.
- **Decided and built:** the Ranger's Pinning shot: ×2 (was ×0.8), a leap back of up to 3 tiles, the next blow on the pinned foe +100%, no stone resistance for the pinning arrow. Ranger only.
- **Fact:** 24 of 24 Ranger games won, 0.5 falls a game; quick check PASS. No full test on v0.85 yet: one is due at the next daily run.
- **Fact:** mirrors give back only an ordinary shot's worth of a pin. See O-21.
- **Observation:** at level 14 a pin with the sling and Deadeye took half of Nhal's health (186 to 194 of 381). Watch whether bosses fall too fast.

## Added by the Game Master, 27 December, afternoon: v0.86
- **Decided and built:** outside fights one tap walks up to three times as far; every ordinary walk still costs an hour.
- **Fact (24 games on each version):** 292 map taps a game (v0.85: 437), 515 hours (509), 0.5 falls (0.4), all won. Quick check PASS. The full test that is due covers v0.85 and v0.86.

## Added by the Game Master, 27 December, evening: v0.87
- **Decided and built:** a land is completed when its demigod has fallen; +1 tile a walk at six lands, +1 more at twelve; badges in the Kit.
- **Fact (24 games):** all won, 0.3 falls, 488 hours, 267 map taps a game. Quick check PASS. The full test that is due covers v0.85 to v0.87.

## Added by the Game Master, 27 December, night: v0.88
- **Decided and built:** ChatGPT's art for all sixteen views of the lands (batch 22). Looks only: map, rules and saves unchanged.
- **Fact:** quick check PASS; 16 to 17 ms a frame on the test machine; not measured on a phone (O-11).
- **Fact:** settles O-16 and most of O-18 (Maudie's cliff). Topic 002 is closed (the director, 27 December).

## Added by the Game Master, 27 December, 23:45: v0.89
- **Decided and built:** weapon wear-in, the Lamplighter's set and the three talents in the middle are out; Ysolde's lantern alone sets the first foe on fire, for every class.
- **Fact:** quick check and smoke.py PASS; 24 of 24 mixed games won, 0.7 falls (Warrior 1.0, Ranger 0.5, Mage 0.5 on 8 games each). The full test that is due covers v0.85 to v0.89.
- **Decided:** brewing, landmark bonuses, forge marks and bounties stay. See `NOW.md`.

## Added by the Game Master, 28 December, 02:00: v0.90
- **Decided and built:** the great talent tree, three new moves; the director approved the design and the look. Cutthroat loses Guard for one turn only.
- **Fact:** quick check, check-tree.py and smoke.py PASS. About 60 games, no full test. Falls a game: Warrior about 1, Ranger 1.5 to 2.3, Mage 0.3 with Three seals, about 3 pure (Skarn, the Weaver).
- **Observation:** Blood magic is the weakest great talent in the bot's hands.

## Added by the Game Master, 28 December, 05:00: v0.94
- **Decided and built:** talents can be taken back for gold; Tobit the unpicker and his quest. Rules changed.
- **Fact:** check-unpick.js, check-tree.py and the quick check PASS. The full test is owed for v0.85 to v0.94.
- **Observation:** a hero whose talents are just enough for a great choice can take nothing back until he learns one more on that side.

## Added by the Game Master, 28 December, 04:30: v0.93
- **Decided and built:** 55 new pieces of gear (the director: "we simply need more items"). Rules changed.
- **Fact:** check-gear.js: all 55 can be found, all 55 do what they say. Quick check and check-tree.py PASS. The full test is owed for v0.85 to v0.93.
- **Observation:** 8 bot games for a class are too few to say whether a piece is too strong.

## Added by the Game Master, 28 December, 03:30: v0.92
- **Built:** batch 25, the painted tree and the three mixed classes. You look like the move you carry. No rule changed.
- **Fact:** quick check and check-tree.py PASS. The full test is owed for v0.85 to v0.92.

## Added by the Game Master, 28 December, 03:00: v0.91
- **Decided and built:** Spell shield (Arcana, in place of Catching): Guard also blocks spells. Fire burns silk: fire skills work through a web, and fire burns it off.
- **Fact:** the bot never cast at Skarn and never guarded; corrected. Pure Mage, 6 games each: 1.3 falls with the new rules, 0.5 without. Too few to tell apart. The 3 falls of v0.90 were the bot.
- **Observation:** the same may be true of Blood magic; measure again before changing it.

## Done since the last run
- **Fact:** the first full test of the new world (v0.81 to v0.83), run on v0.83. Settles O-14.
- **Fact:** v0.84 plays as v0.83. Only the test bot and the browser tests changed (agreed list, job 1).
- **Fact:** the bot now walks to a secret once the motes rise (within 4 tiles, healthy, nothing near): secrets found 2.7 -> 4.7 a game (24 mixed games). Bell ropes that answer Aldous's toll are counted: 0.7 a game.
- **Fact:** the bot still defended the old square (16,25) against Nightmares and paid Hild's bounty there. It now reads the village's real place.
- **Fact:** smoke.py, firstplay.py and the village pictures of the view sheet still used the old square: corrected in the tests. smoke.py runs to the end again.

## Tests
- **Fact (full test, v0.83):** 24 of 24 won, 0.7 falls a game. Own 24: Warrior 0.8, Ranger 2.3, Mage 0.3. Gentle 0.0, Nightmare 4.0. Highest Stir 72. Oruun leaves 50% health, 11 tries for 10. Fight buttons 757 px at most. Views, menus, places, first 15 minutes PASS.
- **Fact:** a game takes 642 turns, 28 game days. On v0.80 (before the new world), same bot: 347 turns, 15 days.
- **Fact:** the village that never builds loses 12 of 12. v0.80 beside it: 9 of 12 lost. See O-3, question 26.
- **Fact (v0.84):** quick check PASS. Ranger 24 games with the secret walks 2.8 falls, without them 2.5 (same build); the Twin causes most of it, as before.

## Faults (confirmed)
- None in the game. In the bot: O-2 (one slow Mage game, stuck at the Deep's stair at 30,11; not repeated in 48 more games with a trace).

## Seen while working (play and rules)
- **Fact:** a brood's new nest can spread into the Glass Fields and the Glass Cathedral, not only the old valley (checked in the browser). The news names the land. This corrects O-19.
- **Observation:** the new world doubles the length of a game. For a player on a phone that is about twice as many taps between the first seal and Oruun.
- **Fact:** a new player's first monster fight and Vessa still come in the first 15 minutes (first-play test, from the new inn).

## Missing or overlooked
- **Fact:** the first-play test never reaches Bram or Hild from where its first fight ends; it walks too little. A test fault.

## Next on the agreed list
See [`NOW.md`](../../NOW.md): one full test of v0.94, then the measuring bench for builds. The earlier list (tricks, tempers, gold) is put aside.

## Waiting for the director
Topic 004; the open lines in `notes/ADDITIONS.md`.
