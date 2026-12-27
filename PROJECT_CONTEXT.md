# Project context

Update this page when durable project facts, priorities, or constraints change.
Use `TBD` where the team has not decided yet.

## Game at a glance

- **Working title:** Oruun Sleeps (first map: Emberlight)
- **One-sentence pitch:** The gods sleep; beat the twelve demigods who keep the seals on the Gate under the lake, take what each fought with, and face Oruun, the Sleeper, before his dream swallows the village of Emberfall.
- **Genre:** Turn-based fantasy RPG: exploration of a hand-made land, tactical grid fights, loot, a talent web, a village to rebuild.
- **Target platforms:** Phones, portrait, one thumb. Currently a browser prototype.
- **Target audience:** TBD
- **Current development stage:** Browser prototype v0.88 (27 Dec 2026). Free core game first: one map, 12 demigods, one main boss. No deadline.

## Direction

- **Player experience:** Pokémon-style boss moments and type advantages, Into the Breach-style readable tactics, a living world like Stardew Valley. The first map takes about 3 to 4 hours. Difficulty: Gentle, Standard or Nightmare. No permadeath.
- **Core gameplay loop:** Explore the valley turn by turn, fight broods and demigods on the map grid, take a demigod's gift, rebuild Emberfall, and hold back the Stir (the one clock, 0 to 100: at 100 the village falls asleep).
- **Design pillars:** depth over breadth; one clock (the Stir); the style triangle (melee beats ranged beats magic beats melee) with damage types against monster bodies, never telling the player which style is best; "take what they fought with"; each class plays in its own way.
- **Visual direction:** **Lantern Gothic** (confirmed 2026-12-22): flat top-down 2D pixel art, 32 px tiles, dark slate and night blues, warm lamplight and lit windows, autumn trees, a violet dream. ChatGPT leads the art; Claude cuts and builds it in. All large pictures are our own (batches 1 to 19B); a few small scenery pieces are free, credited pixel art (`game/px/CREDITS.txt`).
- **Tone and themes:** Quiet folk tale, melancholy but warm, dry humour. Short, odd, warm writing.

## Current priorities

1. **The new world round the bosses.** Every demigod in a land of its own, Oruun at the far end from Emberfall, and lands you enter as maps of their own. Looks and size first; things to do in each land come later (the director, 27 December).
2. **Direction since 27 December 2026 (the director): the core of the game before small looks.** First, one land complete in every way, the Glass Fields: a rule of its own, a real quest with a choice, something to find, a change after its boss (ideas board, topic 003). Then builds that play differently, then a reason to play again. Topic 002 is closed; its leftovers are in `ideas/002-room-to-breathe/later.md`.
3. Batch 20, Emberfall as a living settlement (20A to 20E): in production; `docs/next-art-order.md`.
4. The daily run's agreed list: `notes/think-tank/daily-latest.md`.
5. A check on a real phone, then polish.

Done: class specials (v0.56), boss moves (v0.60), Oruun's weaves (v0.61), menus (v0.63), the causes of the class gap (v0.64), the larger map (v0.67), the four quiet places (v0.69), Oruun's own art and arena (v0.71, v0.73), Emberfall's houses (v0.72), the last seals (v0.74), a protect and a choice (v0.75), loot moments (v0.76), pin a quest (v0.77), the world remembers (v0.78), help really comes (v0.79), the new world (v0.81), the first land you enter (v0.82). See `notes/WEEKLY_REVIEWS.md`.

## Constraints and conventions

- **Technology / engine:** Browser (HTML, CSS, JavaScript), 2D canvas for the surface, the deep, the champion dens and all demigod arenas; three.js r128 as fallback. Engine choice for later stays open.
- **Known technical constraints:** 390 × 800 phone screen; the fight buttons Strike and Guard must always stay on screen; the soundtrack is approved and is not changed.
- **Art and asset constraints:** True pixel art; 32 × 32 tiles; characters in 64 × 64 frames (rows up, left, down, right); assets drawn in neutral daylight (light, shadows and night are added in code); transparent or #FF00FF background; only CC0, CC-BY, OGA-BY or our own art. Full spec: [`docs/art-technical-spec.md`](docs/art-technical-spec.md). Brief: [`docs/art-brief-for-chatgpt.md`](docs/art-brief-for-chatgpt.md).
- **Terminology / naming:** the Stir (steps: Quiet, Restless, Waking, Rising, Oruun stirs); Emberlights (lamps the hero lights); broods (monster families); demigods; the Hearth (Emberfall's village system). Full list: [`docs/game-bible.md`](docs/game-bible.md).

## Current state (27 December 2026, v0.88)

- **v0.88:** the lands redrawn by the art department, with moving air, night light and soft borders (`art/batch-22-integration.md`).
- **v0.87:** a small lasting bonus for completed lands, with badges in the Kit.
- **v0.86:** outside fights one tap walks up to three times as far; the clock still counts every hour (`game/src/stride.js`).
- **v0.85:** the Ranger's Pinning shot is strong now: double damage, a leap of 3 tiles, and the next blow lands double.
- **v0.83:** Emberfall's square is clear again.
- **v0.82:** lands you enter. The Glass Fields and the Glass Cathedral are maps of their own (`game/src/lands.js`); the other lands follow the same way.
- **v0.81:** the new world. Every demigod has a land of its own, Emberfall is in the south-west, Oruun in the far north-east (`game/src/mapdata.js`, `game/src/bosses.js`).
- **v0.80:** the magnifying glass on the map works again.
- **v0.79:** a monster that calls for help really gets it (`game/src/foes.js`).
- **v0.78:** the world remembers (ideas board topic 001, batch 21): boots outside the inn after the Old Orchard, and Hob's marsh sinks and shows an old boat (`game/src/echoes.js`).
- **v0.77:** pin a quest; the line on the map leads to its next step (`game/src/pins.js`).
- **v0.76:** keepsakes, two rare finds for each class (`game/src/classes.js`).
- **v0.75:** a protect (the mill) and a choice among the quests (`game/src/people.js`).
- **v0.74:** from the ninth seal the dawn cannot push the Stir all the way back (`game/src/oruun.js`).
- **v0.73:** batches 19A and 19: small demigods on the map; Oruun, his bed and his end in their own art.
- **v0.72:** batch 19B, Emberfall's own houses; they are restored as families come home.
- **v0.71:** Oruun's arena made new: one Oruun, no giant behind him (the director, 24 Dec).
- **v0.70:** batch 18, weather at the quiet places; whatever covers the hero fades.
- **v0.69:** batch 17, stories at the four quiet places (`game/src/places.js`). Canon: the ferryman was Old Bram's brother; the lamp-girl is never explained.
- **v0.68:** one secret at each of the four quiet places in the new land (`game/src/finds.js`).
- **v0.67:** the surface map is 65 x 65: the old valley in the middle, new quiet land on every side (batch 16). Coordinates: `game/DEV_NOTES.md`, last section.
- **v0.66:** chimney smoke, drifting leaves, fireflies and a drawn fire arrow (batch 15 extras).
- **v0.65:** batch 15 floor marks for the last fight; a failed save is announced; menus tested by tapping.
- **v0.64:** daily run: a netted foe's danger tiles, a fight-through test, a better test bot.
- **v0.63:** menus and navigation rebuilt (`game/src/menus.js`, `menus.css`): one slim top line, one fixed tab bar, tabs instead of long scrolls, rows you tap to read.
- **v0.61:** the twelve demigods are Oruun's children (canon). He has no other children in the fight: he weaves their tricks into his own, stage by stage (`game/src/oruun.js`); the demigods themselves do not appear.
- **v0.60:** four boss moves (the fifth, lake children for Oruun, was replaced in v0.61) that turn the arena on you, each warned a turn before, and batch 14 (nine repainted arenas, eight changing features). See `art/batch-14-integration.md`.
- **Since v0.49:** the Ranger's Pinning shot (v0.50) and the Dark Walnut and Antique Brass interface (v0.51, `art/batch-11-integration.md`), the painted Warrior woman and Ranger woman (v0.52 to v0.55, `art/batch-12-integration.md`), and the Mage's Spellburst with the walnut character, path and talent screens (v0.56).
- **Before v0.49:** the title screen, the art list, and our own art for the surface, the Deep, villagers, monsters and weapons. Batch by batch: `art/README.md`.
- **Not verified:** nothing since v0.43 has been checked on a real phone. The full test passed on v0.79.
- **Blocked:** none.

## Canon and uncertainty

Treat recorded decisions as current canon unless they are explicitly reopened.
Label ideas that have not been approved as proposals, not facts. Record decisions
and their rationale in `notes/QUESTIONS_AND_DECISIONS.md`.
