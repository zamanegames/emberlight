# Questions and decisions

Keep unanswered questions visible and record answers so both assistants can
reuse them. Do not treat a proposal as a decision until it is explicitly
accepted.

## Open questions

| ID | Question | Owner / source | Needed by | Status |
| --- | --- | --- | --- | --- |
| Q1 | Replace the CC-BY-SA/GPL-only art pieces (axe, mage robe and long hair, graves, statues, campfire) with OGA-BY ones and add an in-game credits screen? Claude recommends yes, before any app-store release. | Claude, 2026-12-22 | Before an app-store release | **Open** |
| Q2 | Which visual direction from ChatGPT's mockups (Ember Storybook, Lantern Gothic, Dream Woodcut, Bright Tactics, Night-Sky Myth)? "Emberfall Asset Pack 01" was liked; not yet formally chosen. | Director | Before asset production | **Open** |
| Q3 | Ground tiles and walking characters: keep the free animated LPC art for these for now (Claude's proposal, because image generators struggle with exact tiles and matching frames), or have ChatGPT produce them too? | Claude, 2026-12-22 | First asset batch | **Open** |

## Answered questions and decisions

For each answer, include the date, the answer or decision, and its impact.
Link to related work where useful.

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

### YYYY-MM-DD — Question or decision

- **Answer / decision:**
- **Rationale:**
- **Impact / follow-up:**
