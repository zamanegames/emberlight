# Project context

Update this page when durable project facts, priorities, or constraints change.
Use `TBD` where the team has not decided yet.

## Game at a glance

- **Working title:** Oruun Sleeps (first map: Emberlight)
- **One-sentence pitch:** The gods sleep; beat the twelve demigods who keep the seals on the Gate under the lake, take what each fought with, and face Oruun, the Sleeper, before his dream swallows the village of Emberfall.
- **Genre:** Turn-based fantasy RPG: exploration of a hand-made land, tactical grid fights, loot, a great talent tree, a village to rebuild.
- **Target platforms:** Phones, portrait, one thumb. Currently a browser prototype.
- **Target audience:** TBD
- **Current development stage:** Browser prototype v0.1.02 (30 Dec 2026). Free core game first: one map, 12 demigods, one main boss. No deadline.

## Direction

- **Player experience:** Pokémon-style boss moments and type advantages, Into the Breach-style readable tactics, a living world like Stardew Valley. The first map takes about 3 to 4 hours. Difficulty: Gentle, Standard or Nightmare. No permadeath.
- **Core gameplay loop:** Explore the land turn by turn, fight broods and demigods on the map grid, take a demigod's gift, rebuild Emberfall, and hold back the Stir (the one clock, 0 to 100: at 100 the village falls asleep).
- **Design pillars:** depth over breadth; one clock (the Stir); the style triangle (melee beats ranged beats magic beats melee) with damage types against monster bodies, never telling the player which style is best; "take what they fought with"; each class plays in its own way.
- **Visual direction:** **Lantern Gothic** (confirmed 2026-12-22): flat top-down 2D pixel art, 32 px tiles, dark slate and night blues, warm lamplight and lit windows, autumn trees, a violet dream. ChatGPT leads the art; Claude cuts and builds it in. All large pictures are our own (`art/README.md`); a few small scenery pieces are free, credited pixel art (`game/px/CREDITS.txt`).
- **Story canon:** the twelve demigods are Oruun's children, and he has no others; they do not appear in his fight. The ferryman was Old Bram's brother. The lamp-girl is never explained.
- **Tone and themes:** Quiet folk tale, melancholy but warm, dry humour. Short, odd, warm writing.

## Current priorities

**They stand in [`NOW.md`](NOW.md), and only there.** In one line: systems before small things, first the talent tree and the builds.

## Constraints and conventions

- **Technology / engine:** Browser (HTML, CSS, JavaScript), 2D canvas for the surface, the deep, the champion dens and all demigod arenas; three.js r128 as fallback. Engine choice for later stays open.
- **Known technical constraints:** 390 × 800 phone screen; the fight buttons Strike and Guard must always stay on screen; the soundtrack is approved and is not changed.
- **Art and asset constraints:** True pixel art; 32 × 32 tiles; characters in 64 × 64 frames (rows up, left, down, right); assets drawn in neutral daylight (light, shadows and night are added in code); transparent or #FF00FF background; only CC0, CC-BY, OGA-BY or our own art. Full spec: [`docs/art-technical-spec.md`](docs/art-technical-spec.md). Story and world: [`docs/art-brief.md`](docs/art-brief.md).
- **Terminology / naming:** the Stir (steps: Quiet, Restless, Waking, Rising, Oruun stirs); Emberlights (lamps the hero lights); broods (monster families); demigods; the Hearth (Emberfall's village system). Full list: [`docs/game-bible.md`](docs/game-bible.md).

## Current state (30 December 2026, v0.1.02)

- **v0.1.02:** the foe card (`game/src/foecard.js`): next move, weak spots, arena rule and states stand on it, not on the fight screen.
- **v0.99:** the weapon in your hand decides which moves, spells and skills you have; it is changed in the Kit, not in a fight. Batch 26 is in: spells, Tobit, 55 gear icons (`art/batch-26-integration.md`).
- **v0.98:** great choices at 5, 10 and 15 points on every side, twelve new spells (`game/src/spells.js`); Tobit takes back every talent, the great ones for more gold; keepsakes, nest eggs, guarded lights and the daily honey are out.
- **v0.96:** talents can be reset for gold once Tobit has one item each from three ordinary monsters (`game/src/unpick.js`); villagers have new lines and ask for nothing.
- **v0.93:** fifty-five new pieces of gear, 105 in all (`game/src/gear55.js`).
- **v0.92:** the painted talent tree, and Rogue, Battlemage and Sentinel with their own look and moves (ChatGPT, batch 25).
- **v0.91:** Spell shield (Guard also blocks spells) and fire burns silk.
- **v0.90:** the great talent tree: 150 talents, six sides, three new moves, great talents that exclude each other (`ideas/004-talents-and-builds/`).
- **v0.89:** cleared out: weapon wear-in, the Lamplighter's set and talents. Setting a foe on fire is now one item for every class (`notes/ADDITIONS.md`).
- **v0.88:** the lands redrawn by the art department, with moving air, night light and soft borders (`art/batch-22-integration.md`).
- **v0.87:** a small lasting bonus for completed lands, with badges in the Kit.
- **v0.86:** outside fights one tap walks up to three times as far; the clock still counts every hour (`game/src/stride.js`).
- **v0.85:** the Ranger's Pinning shot is strong now: double damage, a leap of 3 tiles, and the next blow lands double.
- **Before that:** the new world with a land for every demigod (v0.81), lands you enter (v0.82), and everything else in `game/CHANGELOG.md`.
- **Not verified:** nothing since v0.43 has been checked on a real phone. The last full test passed on v0.83; the next runs only when the director asks.
- **Blocked:** none.

## Canon and uncertainty

Treat recorded decisions as current canon unless they are explicitly reopened.
Label ideas that have not been approved as proposals, not facts. Record decisions
and their rationale in `notes/QUESTIONS_AND_DECISIONS.md`.
