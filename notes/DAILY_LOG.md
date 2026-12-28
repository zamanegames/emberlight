# Daily log

Append a dated section for each work session. Keep it brief and link changed
assets, code, or other relevant files.

## YYYY-MM-DD

- **Focus / task:**
- **Progress / outcome:**
- **Design or implementation updates:**
- **Questions / blockers:**
- **Next:**

## 2026-12-22

- **Focus / task:** Visuals (Claude, development): a new art direction and the pixel-art view in the game.
- **Progress / outcome:**
  - Built a look prototype from free pixel art (LPC Revised); the director approved it as the direction.
  - Added PX, a flat 2D pixel-art renderer, to the game: the surface map and surface fights now use it (blended ground, autumn trees, cottages, windmill, lighting, fog of war, an animated hero for each class). Rules, numbers and saves unchanged; smoke test passed with no errors. Code: [`game/src/px.js`](../game/src/px.js), art: [`game/px/`](../game/px/).
  - Checked the art licences: scenery and the archer are fine commercially with credit (OGA-BY); a few pieces are CC-BY-SA/GPL only (see Open questions).
  - Wrote the art brief and technical spec for ChatGPT: [`docs/art-brief-for-chatgpt.md`](../docs/art-brief-for-chatgpt.md), [`docs/art-technical-spec.md`](../docs/art-technical-spec.md).
  - Reviewed ChatGPT's first asset sheet: right style, but painted rather than true pixel art; production assets need to come one per image, large, on flat magenta.
  - Updated the scheduled daily and weekly development runs: they don't make art, keep the pixel-art view, and check everything shows in it.
- **Design or implementation updates:** Screenshots in [`art/screenshots/`](../art/screenshots/). Game snapshot in [`game/`](../game/).
- **Questions / blockers:** See Q1 to Q3 in `notes/QUESTIONS_AND_DECISIONS.md`.
- **Next:** Build ChatGPT's first single assets into the game; people and monsters in the new art.
- **Later the same day (Claude):**
  - Reviewed ChatGPT's two art sheets ("Emberfall Asset Pack 01" and "Production Set A") for integration. Feedback and proposals: [`docs/archive/art-integration-review-2026-12-22.md`](../docs/archive/art-integration-review-2026-12-22.md). Neither sheet is in the repo yet, and neither is ready for the game.
  - The scheduled Claude development runs (daily and weekly) now read this repository at the start of each run and push a public copy of the game code, game bible and notes after each successful update. They never change `game/px/`, `art/` or anything ChatGPT adds.
- **ChatGPT (visual design), recorded by Claude because ChatGPT's GitHub writes are rejected:**
  - Made five individual source drawings in the Lantern Gothic style: cottage, two autumn trees, Emberlight base and flame, plus a reference sheet. See [`art/emberfall-handover.md`](../art/emberfall-handover.md) and [`art/source/emberfall/`](../art/source/emberfall/).
  - Its open checks: lit cottage windows, trees too similar, Emberlight base too isometric.
- **Claude (integration):**
  - Cut batch 1 to game size, made day and night cottages, red and gold tree variants and 4 flame frames, and built them into the game's pixel-art surface. Tests passed; rules unchanged. Report and screenshots: [`art/emberfall-batch1-integration.md`](../art/emberfall-batch1-integration.md).
  - Status of the open checks: windows handled in code (day and night versions); tree variety partly handled (colours and mirroring, new shapes wanted); Emberlight base perspective still open.
- **Claude, repository:** README rewritten (what's where, who does what, licences); art handover process added to `AI_WORKFLOW.md`, `CLAUDE.md` and `CHATGPT.md`; decision recorded that Claude commits for both assistants while ChatGPT cannot write.
- **Claude, repository:** clearer README with a game banner, status table, art gallery, before/after image and diagrams of who does what and how art gets in; new guide pages [`art/README.md`](../art/README.md) (folders, batches, asset list) and [`docs/README.md`](../docs/README.md); showcase images in [`art/showcase/`](../art/showcase/); new gameplay screenshots.
- **Repository made private** by the director. README, AI_WORKFLOW, CLAUDE and CHATGPT notes updated to match. Game code, art and notes stay here.
- **ChatGPT (visual design):** hero starting concepts for the three classes, three looks each (Warrior: Commoner, Worker, Hardened; Ranger: Pathfinder, Huntsman, Outrider; Mage: Apprentice, Kiln Keeper, Ember Adept) with animation previews. Saved as a concept board: [`art/concepts/heroes-starting-concepts-2026-12-22.png`](../art/concepts/heroes-starting-concepts-2026-12-22.png). Not production art; which looks to use is open (Q5).
- **Claude (integration):** the weapon the hero holds now shows on the hero (built in layers: weapon back, a body per class and per man/woman, weapon front). Each class keeps its own look whatever weapon it carries. Stand-in weapons for now (axe, bow, staff). Tests passed; rules unchanged. Weapon art spec for ChatGPT: [`docs/weapon-art-spec.md`](../docs/weapon-art-spec.md). Screenshots: [`art/screenshots/`](../art/screenshots/).
- **Director's decision, class special attacks:** recorded below; the scheduled daily development run builds them, one class a run, Warrior first.
- **Claude:** the hero was too big next to villagers and cottage doors; drawn at 0.8 size now (comparison: [`art/screenshots/hero-size-1.0-0.8-0.7-2026-12-22.png`](../art/screenshots/hero-size-1.0-0.8-0.7-2026-12-22.png)). Final scale to be set once ChatGPT's heroes and villagers arrive, so everything shares one scale.
- **ChatGPT:** hero concepts v2 with a man and a woman for every look and 4-direction starting variations: [`art/concepts/heroes-starting-concepts-v2-male-female-2026-12-22.png`](../art/concepts/heroes-starting-concepts-v2-male-female-2026-12-22.png). Concept only; Q5 still open.
- **Claude (integration):** every one of the game's 12 weapons now has its own art slot, ready for ChatGPT's designs. A single held-weapon drawing (`px/h_<id>.png`, weapon pointing up) is attached to the hero's hand automatically in every frame, using the hand positions saved in `game/px/wrig.json`. Until a weapon is drawn it borrows its style's stand-in. Slot list: [`docs/weapon-art-spec.md`](../docs/weapon-art-spec.md). Tests passed; rules unchanged.
- **Claude, scheduled runs:** the daily and weekly runs were updated with today's changes (art from ChatGPT, hero layers, weapon slots, private repository, class specials first).
- **ChatGPT (visual design), recorded by Claude:** weapon art handover 01: four reference sheets with the selected variant for each of the 12 weapons. Committed unchanged in [`art/source/weapons/`](../art/source/weapons/).
- **Claude (integration):** cut the 12 selected weapons into held drawings and 32 px icons; every weapon now shows its own look on the hero and its own icon in the Kit, loot, smith and fight buttons. Tests passed; rules unchanged. Report and open points: [`art/weapons-batch1-integration.md`](../art/weapons-batch1-integration.md).
- **Claude (development), polish and cleanup:** weapons posed by hand in every direction with smooth swings and trails, staff glows, nocked arrow, a small lunge and footstep dust. The pixel-art view now lives only in `game/src/px.js` (`build.py` slots it into `world.js`). Removed: stand-in weapon sheets, `wrig.json`, old hero sheets, dead code. Tests passed; rules unchanged.

## 2026-12-22 (afternoon, live session, Claude)

- **Focus / task:** Bring the repository up to the live game (v0.40) and record ChatGPT's art batch 02 preview.
- **Progress / outcome:** game/ copy and docs/game-bible.md updated to v0.40 (the daily run added the Warrior's Heavy attack, Greta's glints, quest marks and the children's wall). Batch 02 is a private preview, not approved and not released; its files are on the branch `art/batch-02-preview`.
- **Design or implementation updates:** none to rules by this session.
- **Questions / blockers:** the repository was found to be public on 22 Dec although it is meant to be private. Nothing is pushed until the director makes it private.
- **Next:** director approves or rejects batch 02 by group; ChatGPT redraws the floor, wall and champion crowns.

## 2026-12-22 (later, live session, Claude)

- **Focus / task:** ChatGPT's art batch 03 and Mothling flutter in the private preview, on v0.40.
- **Progress / outcome:** 18 of 19 files visible (earth has no icon slot yet). Report, art, screenshots and recording on branch `art/batch-02-preview`: `art/batch-03-integration.md`. Nothing approved; live game unchanged.
- **Questions / blockers:** director to approve by group; see the report.
- **Next:** ChatGPT: way-up stairs, Mothling attack and hurt, idle strips, deep props.

## 2026-12-22 (approval, live session, Claude)

- **Focus / task:** Put the approved art batches 02 and 03 into the game (v0.41).
- **Progress / outcome:** New `art-load.js` and `game/px/art/`; larger champions; game copy, bible, reports and README aligned.
- **Next:** ChatGPT: way-up stairs, Mothling attack and hurt, idle strips, deep props.

## 2026-12-22 (repository tidy-up, live session, Claude)

- **Progress / outcome:** README, project context, weekly review summaries, open questions, art and docs pages brought up to v0.41; new screenshots and art gallery; repository description added.

## 2026-12-22: art batch 04 (v0.42)

- **Claude (integration):** built ChatGPT's batch 04 into the game, live artifact and repository, on the director's instruction. Report: `art/batch-04-integration.md`.
- **Next:** daily and weekly runs test it; ChatGPT's next batch.

## 2026-12-22: art batch 05 (v0.43)

- **Claude (integration):** built batch 05 into the game, live artifact and repository. Build and file checks only, no gameplay runs. Report: `art/batch-05-integration.md`.
- **Next:** daily run should open the village, a Mothling fight and the Deep on v0.43 and fix what is broken.

## 2026-12-22: art batch 06 (v0.44)

- **Claude (integration):** built batch 06 into the game, live artifact and repository. Build and file checks only, no gameplay runs. Report: `art/batch-06-integration.md`.
- **Next:** daily run should open the surface map as a male Warrior (walk, fight, cross the bridge) on v0.44 and fix what is broken.

## 2026-12-22: art batch 07, the underground (v0.45)

- **Claude (integration):** the Deep and the champion dens now use the flat view. Build and file checks only. Report: `art/batch-07-integration.md`.
- **Next:** daily run should walk the Deep, fight there, and fight one crowned champion on v0.45 and fix what is broken. Check coals and high rock in surface fights.


## 2026-12-22: fix for a black game view (v0.45)

- **Claude:** the batch 07 build drew nothing on the map or in fights. Fixed, and screens captured for the README. Build checks alone missed it: after art changes, open the game once and check for page errors.


## 2026-12-22: batch 08, demigods and fights (v0.46)

- **ChatGPT (art):** 68 assets.
- **Claude (integration):** wired in; screens captured with no page errors; README images renewed. Not play-tested. Report: `art/batch-08-integration.md`.
- **Next:** daily run should fight Vessa, Hob and Cinder on v0.46 through to the end, watching effects and monster attack frames; check the lamp, well and hedge marks.


## 2026-12-22: batch 09, demigod arenas (v0.47)

- **ChatGPT (art):** 19 assets.
- **Claude (integration):** wired in; captured with no page errors; README images renewed. Not play-tested. Report: `art/batch-09-integration.md`.
- **Next:** daily run should fight Vessa, Hob and Cinder on v0.47 to the end, douse a coal and check the coal pip and lamps.


## 2026-12-22: title screen (v0.49)

- **ChatGPT (art):** picture, logo, styles and title layout.
- **Claude (integration):** built in on top of v0.48; button frames from batch 04 now skip the title. Title captured in both states; no gameplay testing.
- **Next:** scheduled checks should look at the title on a phone and tap Continue, New Game and Sound.

## 2026-12-22 (Claude): one main chat
The "Emberlight Game Master" chat now builds requested changes and art, and copies the daily builds to this repository (scheduled runs can read it but not push). Both scheduled tasks were updated to match. Added docs/ART_SLOTS.md. No game change; live game and repository are both v0.49.

## 2026-12-22, evening

- **Focus / task:** v0.50 (daily run) saved to GitHub; art batch 11 built in as v0.51.
- **Progress / outcome:** walnut and brass interface live; quick check passes. Art by ChatGPT, integration by Claude. Report: [`art/batch-11-integration.md`](../art/batch-11-integration.md).
- **Next:** the other heroes (art); Corve's fire arrow (development).

## 2026-12-22, late evening

- **Focus / task:** art batch 12, part 1 (Warrior woman, Pinning shot icon) built in as v0.52.
- **Progress / outcome:** in the game; quick check passes. Art by ChatGPT, integration by Claude. Report: [`art/batch-12-integration.md`](../art/batch-12-integration.md).
- **Next:** the Ranger and Mage heroes (art), after the director has seen her; Corve's fire arrow (development).

## 2026-12-23, night

- **Focus / task:** ChatGPT's walk fix for the Warrior woman, built in as v0.53.
- **Progress / outcome:** in the game; quick check passes. Art by ChatGPT, integration by Claude.
- **Next:** the Ranger woman (art); Corve's fire arrow (development).

## 2026-12-23, night (2)

- **Focus / task:** ChatGPT's Ranger woman, built in as v0.54.
- **Progress / outcome:** in the game; quick check passes. Art by ChatGPT, integration by Claude.
- **Next:** fix the flat-cut side views on the painted heroes (art), then the men and the Mages; Corve's fire arrow (development).

## 2026-12-23, night (3)

- **Focus / task:** ChatGPT's redrawn side-view walk for the Ranger woman, built in as v0.55.
- **Progress / outcome:** in the game; quick check passes. Art by ChatGPT, integration by Claude.
- **Next:** the director's view of the new side shape, then the other side rows.

## 2026-12-23, night (4)

- **Focus / task:** bigger steps, as the director asked. The Mage's Spellburst and the character, path and talent screens, built in as v0.56.
- **Decision:** art is ordered in whole sections from now on; ChatGPT does not stop for approval after each sheet.
- **Next:** ChatGPT's heroes, demigods, arenas and champions; Corve's fire arrow and Oruun's children (development).

## 2026-12-23, night (5)

- **Focus / task:** ChatGPT's complete batch 12 (87 pictures) built in as v0.57, with a new arena camera.
- **Progress / outcome:** every hero, demigod, arena and champion is our own art. Art by ChatGPT, integration by Claude.
- **Next:** Oruun, his bed and his children (art and fight together); Corve's fire arrow (development).

## 2026-12-23, night (6)

- **Focus / task:** ChatGPT's 45 fight effects (batch 13), built in as v0.58.
- **Progress / outcome:** every fight event has its own drawn effect. Art by ChatGPT, integration by Claude.
- **Next:** Oruun and the last fight (art and code), Corve's fire arrow (development).

## 2026-12-23, night (7)

- **Focus / task:** ChatGPT's complete batch 13 (57 pictures) built in as v0.59.
- **Progress / outcome:** the last fight is painted; every large picture in the game is our own art. Art by ChatGPT, integration by Claude.
- **Next:** Oruun harder with his children, Corve's fire arrow (development).

## 2026-12-23, night (8)

- **Focus / task:** batch 14 (17 pictures) and the five boss moves the director picked on 21 Dec, built together as v0.60.
- **Progress / outcome:** nine arenas repainted; Corve, Cinder, the Twin, Hob and Oruun use their arenas against you. Full balance test and browser tests passed. Art by ChatGPT, integration by Claude.
- **Questions / blockers:** the Twin's doubled heavy echo (question 18). Not checked on a real phone.
- **Next:** even out the Ranger (2.3 falls a game), quest variety, loot moments.

## 2026-12-23, night (9)

- **Focus / task:** the director: Oruun has no lake children, the demigods are his children; he fights with combinations of their mechanics. Built as v0.61.
- **Progress / outcome:** four woven attacks using all twelve demigods, then two at once. Full balance test and browser tests passed.
- **Questions / blockers:** not checked on a real phone.
- **Next:** even out the Ranger, quest variety, loot moments.

## 2026-12-23, night (10): end of the session

- **Focus / task:** menus and navigation (v0.63), and the team written down.
- **Progress / outcome:** in this session v0.52 to v0.63: all six heroes, nine demigods, twelve repainted or new arenas, 45 effects, Oruun and 32 icons in our own art; the Mage's Spellburst; boss moves that use the arena; Oruun fighting with his children's tricks; new menus.
- **Design or implementation updates:** team and rules in `AI_WORKFLOW.md`; briefs for the ChatGPT agents in `docs/code-review-guide.md` and `docs/next-art-order.md`.
- **Questions / blockers:** nothing since v0.43 has been checked on a real phone.
- **Next:** batch 15 (floor marks for Oruun's fight); even out the Ranger; quests with a choice; loot moments.

## 2026-12-23, afternoon

- **Focus / task:** batch 15 and the first code review (v0.65); the daily run's v0.64 saved here first.
- **Progress / outcome:** all eight pictures in the last fight; a failed save is announced; menus tested by tapping; outdated pages corrected. Outcome of every review finding: `notes/CODE_REVIEWS.md`.
- **Questions / blockers:** the director decides on the ambient strips and the Emberfall map concept. A real phone check is still open.
- **Next:** the Stir reaching Rising once; quests with a choice; loot moments.

## 2026-12-23, late afternoon

- **Focus / task:** ambient life (v0.66).
- **Progress / outcome:** smoke, leaves, fireflies and Corve's fire arrow are in; the small waterfall waits for the big map. The new land of the 65 x 65 map is for secrets, side quests and beautiful places first.
- **Questions / blockers:** a real phone check is still open.
- **Next:** batch 16, the 65 x 65 map.

## 2026-12-23, evening

- **Focus / task:** batch 16, the 65 x 65 map (v0.67).
- **Progress / outcome:** the map is in the game after a trial: old saves, distances, difficulty and speed checked (`art/batch-16-integration.md`).
- **Questions / blockers:** what happens at the four quiet places; a real phone check is still open.
- **Next:** secrets and side quests for the new land.

## 2026-12-23, evening (2)

- **Focus / task:** the four quiet places (v0.68).
- **Progress / outcome:** one secret at each, approved by the director; story, a small reward and village talk.
- **Next:** perhaps one side quest through all four; a real phone check is still open.

## 2026-12-23, evening (3)

- **Focus / task:** batch 17, the four quiet places (v0.69).
- **Progress / outcome:** all 12 pictures and the four stories are in the game (`art/batch-17-integration.md`). README with fresh pictures. 49 small pictures packed into one sheet.
- **Questions / blockers:** a real phone check, the new sounds included.
- **Next:** batch 18, small demigods for the map (`docs/archive/small-demigods-order.md`), if the director agrees.

## 2026-12-24, night

- **Focus / task:** batch 18, weather at the quiet places and a hero who stays in sight (v0.70).
- **Progress / outcome:** all in (`art/batch-18-integration.md`). ChatGPT used the number 18 for this, so Claude's order for small map demigods became `docs/archive/small-demigods-order.md`.
- **Questions / blockers:** a real phone check.
- **Next:** Oruun's arena.

## 2026-12-24, night (2)

- **Focus / task:** Oruun's arena (v0.71). The director: the giant behind the arena must go, he is the toughest boss, his arena has to be the best.
- **Progress / outcome:** one Oruun, larger, on a bed floating over a whirlpool that changes colour with his four stages.
- **Questions / blockers:** a real phone check.
- **Next:** batch 19, art made for this fight (`docs/archive/batch-19-order.md`), then the small map demigods.

## 2026-12-24, night (3)

- **Focus / task:** batch 19B, Emberfall's buildings (v0.72).
- **Progress / outcome:** nine of ten buildings placed (`art/batch-19b-integration.md`).
- **Questions / blockers:** where the watermill goes (the director).
- **Next:** batch 19, Oruun in four stages; small map demigods (ChatGPT calls them 19A).

## 2026-12-24, night (4)

- **Focus / task:** batches 19A and 19 from one file (v0.73).
- **Progress / outcome:** all 30 slots are in the game (`art/batch-19-integration.md`).
- **Questions / blockers:** a real phone check; reduced motion in the last fight was not looked at.
- **Next:** no art order is open. The watermill's place (the director).

## 2026-12-24, night (5)

- **Focus / task:** the whole repository brought up to date for v0.73.
- **Progress / outcome:** README rewritten with pictures from v0.73; project context, art, docs and game pages corrected; finished orders moved to `docs/archive/`; leftover cache files removed; decisions of 23 and 24 December recorded; `docs/next-art-order.md` says what the game expects from batch 20. The quick test passes on v0.73. The small demigods, columns and Oruun's arena were looked at again in fresh pictures.
- **Questions / blockers:** a real phone check; where the watermill goes (Q6).
- **Next:** batch 20 when it arrives; the full test in the morning run.

## 2026-12-24 to 2026-12-26, daily runs

- **Focus / task:** v0.74 the last seals hold the Stir; v0.75 a protect and a choice; v0.76 keepsakes.
- **Progress / outcome:** each version passed the full test. Copied here by the Game Master on 27 December.
- **Questions / blockers:** how hard the end should be (the last seals), the Mage, the watermill: the director.
- **Next:** a called brood-mate that really arrives.

## 2026-12-27, night

- **Focus / task:** the ideas board's first topic, decided; v0.77 pin a quest (G-3).
- **Progress / outcome:** every step of all eleven quests checked for where the pin leads; quick test and menus test pass; pictures looked at. Batch 21 ordered.
- **Questions / blockers:** a real phone check; the watermill (Q6); the Mage (Q7).
- **Next:** G-1 and C-1 when batch 21 arrives; batch 20 when it arrives.

## 2026-12-27, night (2)

- **Focus / task:** batch 21 (ChatGPT) handed over by the director: v0.78, the world remembers. The weekly round set up.
- **Progress / outcome:** all 18 pictures in the game; both ways in the orchard and the marsh played by rule; quick check passes. Report: `art/batch-21-integration.md`.
- **Questions / blockers:** a real phone check.
- **Next:** batch 20 when it arrives; the weekly review on Monday, then the first weekly round.

## 2026-12-27, night (3)

- **Focus / task:** agreed list, job 1: v0.79, help really comes.
- **Progress / outcome:** measured first (0.2 helpers a game), four variants compared, one kept (1.3). Full test passes.
- **Next:** the test bot finds secrets and uses the bell ropes; batch 20 when it arrives.

## 2026-12-27, night (4)

- **Focus / task:** the director's decision: the world is rebuilt round the bosses; then lands you enter.
- **Progress / outcome:** v0.80 (magnifying glass), v0.81 (the new world), v0.82 (the Glass Fields and the Glass Cathedral), v0.83 (the square). Quick test passes on each. Topic 002 open again with a brief for the art department; topic 003 and batch 24 prepared, waiting.
- **Questions / blockers:** the full test of the new world is owed; a real phone check.
- **Next:** the daily run tests the new world. The Game Master waits for the director, who starts the next step when ChatGPT's review picture is there.

## 2026-12-27, morning (daily run)

- **Focus / task:** the first full test of the new world; agreed list, job 1 (the test bot looks for secrets).
- **Progress / outcome:** v0.84. 24 of 24 games won, 0.7 falls, nothing broken in the game. A game now takes about twice as long.
- **Questions / blockers:** a village that never builds loses every test game (question 26, with the director).
- **Next:** one trick per monster per fight. Topic 002 goes on with the art department.

## 2026-12-27, afternoon

- **Focus / task:** the director's numbers for the Ranger's Pinning shot.
- **Progress / outcome:** v0.85. Quick test PASS; 24 of 24 Ranger games won, 0.5 falls a game. Question 26 settled in part: a village that never builds should lose nearly every game (9 of 12 is acceptable).
- **Questions / blockers:** the length of the game (question 26) is still open.
- **Next:** the daily run does one full test of v0.85. ChatGPT's review picture for topic 002.
- **Later that afternoon:** the longer journeys. Ideas to explore, not decided: a way back after a land's boss, faster walking outside fights, a small lasting bonus for a completed land (`ideas/002-room-to-breathe/claude-ways-back.md`). ChatGPT may draw prototypes.
- **v0.86:** the director said yes to the faster walking: one tap, three walks, the clock as before. 437 map taps a game became 292.
- **v0.87, evening:** the small lasting bonus: +1 tile a walk at six completed lands, +1 more at twelve. The director said yes.
- **v0.88, night:** batch 22, the lands redrawn, approved by the director for the game and built in. Topic 002 stays open until he has reviewed it.
- **ChatGPT's review of v0.88** read and answered in topic 002: five proposals, all waiting for the director. Decided: the eleven unused landmarks are kept for future entrances.
- **The director recalibrates:** topic 002 closed, small corrections parked, the core first. Topic 003 now asks what you do in a land, with the Glass Fields as the first complete one.
- **Topic 003, first round:** both sides chose a living reflection first and ringing grass second, blind. Claude supports ChatGPT's G-7 before its own C-10, with two changes. Nothing decided.
- **Topic 003 parked,** the living reflection turned down. **Topic 004 opened:** the talent tree, seven builds with a move each, their animations.
- **The Lamplighter is out of the builds** (the director never asked for it): six builds, not seven. He wants to clear out what grew without him; a list goes to him first, nothing is removed yet.
- **The great talent tree designed** (proposal): 120 talents, six sides with the new names Guile, Wrath and Vigil, a move for each, twelve great talents with a price, a prototype to tap. The village's buildings stay; later each becomes a quest with a crowned champion in the way.
- **The director likes the new tree.** Wrath stays. His rule: deep in the tree always one or the other; the two great talents of a side now exclude each other.
- **One page for everybody:** `NOW.md`. All small things put aside; topic 004 goes into a shared round; new texts for all four scheduled agents.
- **v0.89:** weapon wear-in, the Lamplighter's set and talents out; list of everything that was added without being asked for: `notes/ADDITIONS.md`.
- **Topic 004:** Claude's and ChatGPT's answers joined into one design with a new prototype (150 talents, four wheels a side, the great choice at 12 to 14 points). Waits for the director; the game is unchanged.

## 28 December 2026

- **Topic 004:** the new tree works inside a copy of the game with three new moves first; then approved.
- **v0.90:** the great talent tree is in the game. ChatGPT's look approved; the final art is ordered.
- **v0.91:** Spell shield and fire burns silk, both approved by the director; the test bot learned to cast and guard against Skarn.
- **v0.92:** ChatGPT's final art for topic 004 (batch 25) is in: the painted tree, the three mixed classes, their moves and portraits. Report: `art/batch-25-integration.md`.
