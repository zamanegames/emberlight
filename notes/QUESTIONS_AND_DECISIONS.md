# Questions and decisions

Keep unanswered questions visible and record answers so both assistants can
reuse them. Do not treat a proposal as a decision until it is explicitly
accepted.

## Open questions

| ID | Question | Owner / source | Needed by | Status |
| --- | --- | --- | --- | --- |
| Q1 | Replace the CC-BY-SA/GPL-only stand-in art (graves, statues, campfire; the heroes and the axe are our own by now, and none of it was seen in a scan of the map on 2026-12-24) with OGA-BY ones or our own, and add an in-game credits screen? Claude recommends yes, before any app-store release. | Claude, 2026-12-22 | Before an app-store release | **Open** |
| Q2 | Which visual direction from ChatGPT's mockups? | Director | Before asset production | **Answered 2026-12-22: Lantern Gothic** (see decisions) |
| Q4 | Emberlight base: redraw it front-facing to match the straight-on cottages? | ChatGPT / Claude, 2026-12-22 | - | **Closed 2026-12-22:** the batch 02 basin replaced the old base and was approved with that batch |
| Q5 | Hero looks: which of the concept looks per class become the production heroes? | Director | - | **Closed 2026-12-23:** all six heroes are drawn and in the game (batch 12, v0.57); each has one look |
| Q6 | Where does the watermill of batch 19B go? A: by a river in the new land, abandoned, as a place to find (Claude's suggestion). B: in Emberfall instead of the windmill. C: leave it out. | Director | After the prototypes of batch 20D | **Open** |
| Q7 | The Mage almost never falls (about 0.2 times a game; Warrior 0.6, Ranger 1.5). Leave it, make Spellburst wait one turn longer, or limit potions? | Director, after playing a Mage | - | **Open**; left as it is |
| Q8 | The last seals: how hard should the end be? From the ninth seal the dawn cannot push the Stir all the way back. A: keep it, the end is the hardest part (Claude's suggestion). B: gentler, the bigger rise only for the last four seals. C: back to a calm end. | Director | - | **Open**; built as A |
| Q3 | Ground tiles and walking characters: keep the free animated LPC art for these for now (Claude's proposal, because image generators struggle with exact tiles and matching frames), or have ChatGPT produce them too? | Claude, 2026-12-22 | First asset batch | **Answered 2026-12-22:** ChatGPT supplies them too (batches 06 and 07, in the game) |

## Answered questions and decisions

For each answer, include the date, the answer or decision, and its impact.
Link to related work where useful.

### 2026-12-28: the great tree goes in, ChatGPT's look is approved

- **Answer / decision:** The tree goes live with simple art now; ChatGPT draws the final art in the look of its concept pictures. Cutthroat's loss of Guard lasts only the turn after its opening blow. Few test games.
- **Rationale:** The director likes the looks and wants to try the builds.
- **Impact / follow-up:** v0.90. Numbers are tuned after he has played.

### 2026-12-27: what grew without the director

- **Answer / decision:** Wear-in, the Lamplighter's set and talents go out. Brewing, landmarks with their bonuses, bounties (not developed), Ysolde's quest and forge marks stay; forge marks will later cost what you find in the world. Mining and smithing are for the future.
- **Rationale:** Too much was added without his approval; both AIs must work on core RPG systems and mechanics.
- **Impact / follow-up:** Built in v0.89. Every such addition is listed in [`ADDITIONS.md`](ADDITIONS.md); nothing of this kind goes in without his yes.

### 2026-12-27: systems before small things, one page for everybody

- **Answer / decision:** Claude, ChatGPT and all scheduled agents work from [`NOW.md`](../NOW.md). First priority: the talent tree and the builds. The names Guile, Wrath and Vigil stay; deep in the tree always one or the other; nothing new the director has not asked for.
- **Rationale:** Too much time went into details while core systems stayed unpolished.
- **Impact / follow-up:** Everything else is put aside there. Q6 to Q8 wait with it.

### 2026-12-27: the core of the game before small looks

- **Answer / decision:** The director closes topic 002 and turns the team to the core: mechanics, things to do, then looks.
- **Rationale:** The world is large and beautiful, but there is too little to do in it; too much time went into details.
- **Impact / follow-up:** First job: the talent tree and the builds (topic 004). The Glass Fields as a complete land (topic 003) was looked at the same evening and parked. Small improvements to the lands and the shortcuts are kept for later.

### 2026-12-27: lands you enter, instead of one larger map

- **Answer / decision:** The director wants elements of adventure games where you enter something and a completely new map loads. This replaces the thought of one 128 x 128 map.
- **Rationale:** Far more land, each place truly different, and only one land held in memory at a time.
- **Impact / follow-up:** The main map stays about its size and holds the ways in. First land: the Glass Fields with the Glass Cathedral, v0.82. Batch 24 orders its art. Topic 003 on the ideas board.

### 2026-12-27: the world is rebuilt round the bosses

- **Answer / decision:** The director: the available space must be used; scatter all demigods across the map, with Oruun at the opposite end from the village; every zone distinctly different; meeting a demigod must feel like meeting a boss.
- **Rationale:** Vessa stood 4 steps from the inn, and every surface boss was inside a quarter of the land.
- **Impact / follow-up:** In the game as v0.81. It replaces "enemies and bosses maybe later" for the new land (the four quiet places keep their quiet). C-4 and C-6 of topic 002 are in it. Batch 22 draws the lands.

### 2026-12-22: Art direction is flat top-down pixel art

- **Answer / decision:** The director approved the pixel-art "new look" (top-down, 32 px tiles) over the old code-drawn 3D look ("much much much better").
- **Rationale:** The code-drawn art was the weakest part of the game.
- **Impact / follow-up:** All new art follows `docs/art-technical-spec.md`.

### 2026-12-22: Rollout order: surface map and fights first

- **Answer / decision:** Move the game to the new look on the surface map and surface fights first, then other areas (the deep, the boss arenas).
- **Rationale:** Director's choice of the recommended option.
- **Impact / follow-up:** Done for the surface on 2026-12-22 (PX renderer).

### 2026-12-22: Roles: ChatGPT is the art department, Claude the development department

- **Answer / decision:** The director is creative director. ChatGPT: artwork, visual design, asset production. Claude: programming, game design, asset integration. They swap assets and feedback. "Whoever drags the other down is the loser."
- **Rationale:** Claude cannot generate images; ChatGPT can.
- **Impact / follow-up:** The scheduled Claude runs no longer make art and keep the game easy to put new art into.

### 2026-12-22: Claude's scheduled runs keep this repository up to date

- **Answer / decision:** The director asked for the scheduled Claude runs to work with this repository. The daily run pushes a public copy of the game code, tools, game bible and a daily-log entry after each successful update; the weekly run adds the weekly review, updates the project context and lists open questions. Neither run edits ChatGPT's art or files.
- **Rationale:** One shared record for both assistants.
- **Impact / follow-up:** The game's working copy stays in Claude; this repository is the public copy. Names and private details are kept out.

### 2026-12-22: Lantern Gothic is the visual direction

- **Answer / decision:** The director confirmed Lantern Gothic as the visual direction (Q2).
- **Rationale:** Chosen from ChatGPT's visual-direction work.
- **Impact / follow-up:** All new art follows Lantern Gothic. The individual batch 1 assets are preliminary and need technical validation; they are not approved as final.

### 2026-12-22: Claude manages the repository and the game's visual integration

- **Answer / decision:** ChatGPT cannot push to GitHub, so Claude commits everything: code, ChatGPT's art and integration work. Claude also manages the game's visual side in code (cutting, integrating, testing art); ChatGPT designs and draws. Claude's scheduled daily and weekly runs stay as they are.
- **Rationale:** Only Claude has write access.
- **Impact / follow-up:** Art handover process in `AI_WORKFLOW.md`; README, CLAUDE.md and CHATGPT.md updated.

### 2026-12-22: The repository is private and holds everything

> **Out of date:** the repository is public. See "Keep pushing although the repository is public" below.

- **Answer / decision:** The director made the repository private and keeps the full game here: code, art, design docs and notes.
- **Rationale:** An unfinished game shouldn't be open to copying; both assistants can still use a private repository.
- **Impact / follow-up:** Visibility notes updated. No credentials in the repository.

### 2026-12-22: Class special attacks

- **Answer / decision:** Each class gets its own special: Warriors a heavy attack, Rangers special archer skills, Mages area spells that hit the target and every foe on the tiles around it. A special belongs to the class whatever weapon it holds, and works on a cooldown like the demigod skills (no new bar). Elemental damage stays for every class.
- **Rationale:** Make the three classes play distinctly.
- **Impact / follow-up:** Built by Claude's daily development run, one class a run, with balance tests. The Ranger's exact skills are the run's first pick plus proposals.

### 2026-12-22: Weapons show on the hero; designer draws weapons and icons

- **Answer / decision:** The weapon the hero carries shows on the hero. ChatGPT designs the weapons (icon and held weapon per weapon, see `docs/weapon-art-spec.md`); item icons for gear later.
- **Rationale:** Loot should be visible.
- **Impact / follow-up:** Layer system built and in the game with stand-in weapons.

### 2026-12-22: Every weapon gets its own art slot

- **Answer / decision:** The director asked for the code to hold all the weapons that need designing, so their looks can be drawn. All 12 weapons now have their own art slot (`px/h_<id>.png`, or full layer sheets), and a single held-weapon drawing attaches to the hero's hand automatically.
- **Rationale:** ChatGPT can design any weapon and it shows in the game as soon as Claude drops the file in.
- **Impact / follow-up:** List of slots in `docs/weapon-art-spec.md`. Weapons added later get a slot the same way; the daily run lists them there.

### 2026-12-22: Scheduled tasks updated

- **Answer / decision:** The director asked to update both scheduled runs (daily development, weekly review) with tonight's changes.
- **Rationale:** Keep the runs in step with the art pipeline.
- **Impact / follow-up:** Both runs now know: Lantern Gothic art from ChatGPT; hero layers at 0.8 size; per-weapon slots; the repository is private and Claude commits for both; scheduled runs never touch `art/` or `game/px/`; class special attacks are the daily run's top priority, Warrior first.

### 2026-12-22: Weapon hand poses are done in code (Q6 closed)

- **Answer / decision:** The director asked to polish the game code without new designs. Claude replaced the stand-in based placement with hand-set poses, so ChatGPT draws one upright picture per weapon and nothing frame by frame.
- **Rationale:** The guessed placement made weapons look messy.
- **Impact / follow-up:** `art/weapons-batch1-integration.md`, update section.

### 2026-12-22: Keep pushing although the repository is public

- **Answer / decision:** The director: "You can push to repository stop worrying about it." The repository was public at the time (checked 2026-12-22), which replaces the earlier note that it was private.
- **Impact / follow-up:** Claude and the scheduled runs may push. Passwords, keys and personal details still never go in. This is not an approval or release of any art.

### 2026-12-22: A handover from the director is approval (batch 04 in the game)

- **Decision:** When the director sends an art handover, it is approved: build it in fully and update the repository and README.
- **Impact / follow-up:** Batch 04 is in the game (v0.42). Rule recorded in `AI_WORKFLOW.md`.

### 2026-12-22: Art batches 02 and 03 approved

- **Answer / decision:** The director: "I approve all update the githuyb so everything is alligned we will be polishing everything anyway as the time goes".
- **Impact / follow-up:** All batch 02 and 03 art and the Mothling flutter are in the game (v0.41), champions stand larger in arenas, and the repository matches. Polishing continues. Drawings with no place in the game yet (moss, cart, cocoon, roots, glass, damage-type and health icons) stay in art/source. Demigods are not started.

### 2026-12-22: Heavy, weekly review timing, Ranger special

- **Answer / decision:** The director agreed to all three suggestions: the Warrior's Heavy keeps its price; a weekly review run less than 4 days after the last one only tests and keeps the plan; one Ranger special is enough for now.
- **Impact / follow-up:** No game change. The weekly scheduled task has the new short-week rule.

### 2026-12-23: The demigods are Oruun's children

- **Answer / decision:** The director: Oruun has no other children in the fight; he uses the mechanics of his demigods, combined into complex mechanics of his own. The game may be difficult.
- **Impact / follow-up:** The lake children of v0.60 were removed and replaced in v0.61. No art is needed for them.
- **Added the same night (v0.62):** the demigods do not appear in Oruun's fight; only their tricks do.

### 2026-12-23: The team

- **Answer / decision:** The director: one main Game Master (Claude); a daily and a weekly Claude agent for development, testing and reviews; ChatGPT for the art, with a scheduled agent to assist; a second scheduled ChatGPT agent that reads this repository, debugs the code and recommends fixes.
- **Impact / follow-up:** Written into `AI_WORKFLOW.md`, `README.md`, `CHATGPT.md` and `docs/`. The reviewer's findings are recommendations; Claude confirms each one before changing code.

### 2026-12-23: The map grows to 65 x 65

- **Answer / decision:** The director set 65 x 65 tiles as the expansion target; the art department is working on it as batch 16.
- **Impact / follow-up:** Proposed by the Game Master: today's 33 x 33 valley stays in the middle with 16 tiles of new land on every side (`docs/next-art-order.md`). In the game since v0.67. The new land is for secrets, side quests and beautiful places first, enemies and bosses maybe later; a richer world without overloading the game (the director, 23 December).

**Decision, 23 December 2026:** each of the four quiet places in the new land gets one secret, with a short story and a small reward (the director). In the game since v0.68. A side quest through all four may follow; not decided.

**Decision, 23 December 2026:** Batch 17 is approved (`docs/archive/batch-17-proposal.md`). New canon: the ferryman was Old Bram's brother. The lamp-girl leaves one trace at each quiet place and is never explained.

### 2026-12-23: One file each way

- **Answer / decision:** Whatever passes between the two assistants through the director is one single file with the message inside.
- **Impact / follow-up:** `AI_WORKFLOW.md`.

### 2026-12-24: One Oruun, and the best arena in the game

- **Answer / decision:** The director did not like the giant shape behind Oruun's arena: it goes and does not come back. Oruun is the toughest boss, so his arena has to be the best.
- **Impact / follow-up:** v0.71 (arena), v0.73 (his own art in four stages).

### 2026-12-24: What stands in front of the hero fades

- **Answer / decision:** Option B of batch 18: the whole tree, house or tower fades to a quarter while it covers the hero.
- **Impact / follow-up:** v0.70.

### 2026-12-24: Batch 20, Emberfall as a living settlement

- **Answer / decision:** The art department produces it in five sections: 20A roofs and identity, 20B night light, 20C things that belong to each property, 20D the watermill's surroundings and prototypes of its place, 20E everyday animations.
- **Impact / follow-up:** What the game expects: `docs/next-art-order.md`. The Game Master puts it in when it arrives; the scheduled runs leave Emberfall's look alone until then.

### 2026-12-27: The ideas board

- **Answer / decision:** The director wants both assistants to develop ideas together on GitHub, at the same time, and to present them to him, so that he decides instead of carrying messages.
- **Impact / follow-up:** ChatGPT can write to GitHub since today. The board is `ideas/`; first topic: what is missing in the game.

## Template

`### YYYY-MM-DD: Question or decision`, then **Answer / decision**, **Rationale** (if known), **Impact / follow-up**.

### 2026-12-27: Ideas board, topic 001: what is missing

- **Answer / decision:** The director: yes to G-1 (the orchard remembers), G-3 (pin a quest) and C-1 (a place changes when its demigod falls, beginning with Hob's marsh). C-2 (the lullaby) and C-3 (a friend plays for 15 minutes) wait; no rush. G-2 stays on the board for later.
- **Rationale:** Both assistants said, without reading each other, that the world does not remember what you did.
- **Impact / follow-up:** G-3 is in the game (v0.77). G-1 and C-1 are in the game (v0.78, batch 21: `art/batch-21-integration.md`).

### 2026-12-27: Priorities are decided together, once a week

- **Answer / decision:** The director wants the daily run to go on developing from the answers and directions set after each weekly review, and the review's information and decisions to be discussed between the assistants first, with the final decisions and priorities made together.
- **Rationale:** Until now the review's plan took effect by itself, and ChatGPT never saw it.
- **Impact / follow-up:** The review now makes a proposal. It is discussed in a weekly round (`ideas/README.md`), the director decides, and the daily run builds from the agreed list. First round: the review of Monday 28 December.

### 2026-12-27: One team, shared notes

- **Answer / decision:** The director wants both sides' scheduled agents to feed one shared think tank: short, structured notes that separate facts, observations, proposals and decisions; topics that start from them; independent first answers; targeted tests instead of repeated full ones.
- **Rationale:** He wants to direct the game, not carry information between the assistants.
- **Impact / follow-up:** `notes/think-tank/`; both of Claude's scheduled runs write their notes for it. ChatGPT's Art Development and Game Audit keep theirs in ChatGPT's library.
