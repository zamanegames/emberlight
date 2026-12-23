# Project context

Update this page when durable project facts, priorities, or constraints change.
Use `TBD` where the team has not decided yet.

## Game at a glance

- **Working title:** Oruun Sleeps (first map: Emberlight)
- **One-sentence pitch:** The gods sleep; beat the twelve demigods who keep the seals on the Gate under the lake, take what each fought with, and face Oruun, the Sleeper, before his dream swallows the village of Emberfall.
- **Genre:** Turn-based fantasy RPG: exploration of a hand-made valley, tactical grid fights, loot, a talent web, a village to rebuild.
- **Target platforms:** Phones, portrait, one thumb. Currently a browser prototype.
- **Target audience:** TBD
- **Current development stage:** Browser prototype v0.63 (23 Dec 2026). Free core game first: one map, 12 demigods, one main boss. No deadline.

## Direction

- **Player experience:** Pokémon-style boss moments and type advantages, Into the Breach-style readable tactics, a living world like Stardew Valley. The first map takes about 3 to 4 hours. Difficulty: Gentle, Standard or Nightmare. No permadeath.
- **Core gameplay loop:** Explore the valley turn by turn, fight broods and demigods on the map grid, take a demigod's gift, rebuild Emberfall, and hold back the Stir (the one clock, 0 to 100: at 100 the village falls asleep).
- **Design pillars:** depth over breadth; one clock (the Stir); the style triangle (melee beats ranged beats magic beats melee) with damage types against monster bodies, never telling the player which style is best; "take what they fought with"; each class plays in its own way.
- **Visual direction:** **Lantern Gothic** (confirmed 2026-12-22): flat top-down 2D pixel art, 32 px tiles, dark slate and night blues, warm lamplight and lit windows, autumn trees, a violet dream. ChatGPT leads the art; Claude cuts and builds it in. In the game: ChatGPT's batches 1 to 7 (with the weapons and villagers), including the male Warrior and new ground; the other five hero variants and some scenery are still free LPC pixel art as a stand-in.
- **Tone and themes:** Quiet folk tale, melancholy but warm, dry humour. Short, odd, warm writing.

## Current priorities

1. Class special attacks: all three are in (Heavy, Pinning shot, Spellburst).
2. This week's plan from weekly review 4 (22 to 27 Dec): demigod counter-moves are in (v0.60); still to do: even out the classes, the Stir's pacing, quest variety, loot moments. See `notes/WEEKLY_REVIEWS.md`.
3. Art: heroes, demigods, arenas, champions, effects, icons and Oruun are complete (v0.60, batch 14 repainted nine arenas). New pictures follow new features.
4. Polish as we go.

## Constraints and conventions

- **Technology / engine:** Browser (HTML, CSS, JavaScript), 2D canvas for the surface, the deep, the champion dens and all demigod arenas; three.js r128 as fallback. Engine choice for later stays open.
- **Known technical constraints:** 390 × 800 phone screen; the fight buttons Strike and Guard must always stay on screen; the soundtrack is approved and is not changed.
- **Art and asset constraints:** True pixel art; 32 × 32 tiles; characters in 64 × 64 frames (rows up, left, down, right); assets drawn in neutral daylight (light, shadows and night are added in code); transparent or #FF00FF background; only CC0, CC-BY, OGA-BY or our own art. Full spec: [`docs/art-technical-spec.md`](docs/art-technical-spec.md). Brief: [`docs/art-brief-for-chatgpt.md`](docs/art-brief-for-chatgpt.md).
- **Terminology / naming:** the Stir (steps: Quiet, Restless, Waking, Rising, Oruun stirs); Emberlights (lamps the hero lights); broods (monster families); demigods; the Hearth (Emberfall's village system). Full list: [`docs/game-bible.md`](docs/game-bible.md).

## Current state (23 December 2026, v0.63)

- **v0.63:** menus and navigation rebuilt (`game/src/menus.js`, `menus.css`): one slim top line, one fixed tab bar, tabs instead of long scrolls, rows you tap to read.
- **v0.61:** the twelve demigods are Oruun's children (canon). He has no other children in the fight: he weaves their tricks into his own, stage by stage (`game/src/oruun.js`); the demigods themselves do not appear.
- **v0.60:** four boss moves (the fifth, lake children for Oruun, was replaced in v0.61) that turn the arena on you, each warned a turn before, and batch 14 (nine repainted arenas, eight changing features). See `art/batch-14-integration.md`.
- **Since v0.49:** the Ranger's Pinning shot (v0.50) and the Dark Walnut and Antique Brass interface (v0.51, `art/batch-11-integration.md`), the painted Warrior woman and Ranger woman (v0.52 to v0.55, `art/batch-12-integration.md`), and the Mage's Spellburst with the walnut character, path and talent screens (v0.56).
- **In the game (v0.49):** the new title screen, the art list for new drawings, flat arenas for Vessa, Hob and Cinder, and our own pixel art (from ChatGPT, approved by the director) for the surface, water and scenery, the Deep and the six champion dens, villagers, monsters with idle, attack and hurt frames, champions, quest bosses, buildings, interface pieces and icons, all 12 weapons, the male Warrior, the demigods Vessa, Hob and Cinder, and fight effects. The Warrior's Heavy attack. Batch by batch: `art/README.md`.
- **Still stand-in or older:** nothing large; a few small icons.
- **Not placed:** mine frame, pickaxe, stump, rain effects, the batch 08 campfire and the separate den pieces (see the batch 05 to 08 reports).
- **Not verified:** v0.43 to v0.49 art in play (screens captured, not play-tested); v0.49 on a real phone.
- **Blocked:** none.

## Canon and uncertainty

Treat recorded decisions as current canon unless they are explicitly reopened.
Label ideas that have not been approved as proposals, not facts. Record decisions
and their rationale in `notes/QUESTIONS_AND_DECISIONS.md`.
