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
  - Reviewed ChatGPT's two art sheets ("Emberfall Asset Pack 01" and "Production Set A") for integration. Feedback and proposals: [`docs/art-integration-review-2026-12-22.md`](../docs/art-integration-review-2026-12-22.md). Neither sheet is in the repo yet, and neither is ready for the game.
  - The scheduled Claude development runs (daily and weekly) now read this repository at the start of each run and push a public copy of the game code, game bible and notes after each successful update. They never change `game/px/`, `art/` or anything ChatGPT adds.
