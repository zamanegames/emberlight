# Emberlight

This repository is the shared source of truth for **Oruun Sleeps**, first map **Emberlight**: the game's current direction, its code, its art, work in progress, decisions and open questions. Keep it current so coding and visual-design work pick up the same context.

**Oruun Sleeps** is a turn-based fantasy RPG for phones in portrait. The gods sleep; the hero beats twelve demigods who keep the seals on the Gate under the lake, takes what each one fought with, and faces Oruun, the Sleeper, before his dream swallows the village of Emberfall. Visual direction: **Lantern Gothic** pixel art.

## Start here

1. Read [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md) for the current game brief.
2. Read [`AI_WORKFLOW.md`](AI_WORKFLOW.md) for who does what and how work is handed over.
3. Check the latest entry in [`notes/WEEKLY_REVIEWS.md`](notes/WEEKLY_REVIEWS.md),
   recent entries in [`notes/DAILY_LOG.md`](notes/DAILY_LOG.md), and
   [`notes/QUESTIONS_AND_DECISIONS.md`](notes/QUESTIONS_AND_DECISIONS.md).

## What's where

| Path | What |
|---|---|
| [`game/`](game/) | The game: a playable build (`index.html` + `game.js`), sources in `game/src/`, build and test tools in `game/tools/`, in-game art in `game/px/` with [`CREDITS.txt`](game/px/CREDITS.txt). See [`game/README.md`](game/README.md). |
| [`art/source/`](art/source/) | ChatGPT's original drawings (large, on magenta), by batch, with each batch's handover note. |
| [`art/processed/`](art/processed/) | The same assets cut to game size by Claude. |
| [`art/tools/`](art/tools/) | The script that cuts source drawings into game sprites. |
| [`art/screenshots/`](art/screenshots/) | Gameplay screenshots for review. |
| [`art/emberfall-batch1-integration.md`](art/emberfall-batch1-integration.md) | The latest integration report: what went into the game, what needs another pass, the next batch. |
| [`docs/`](docs/) | The game bible (every rule, monster and number), the art brief, the technical art spec, art reviews. |
| [`notes/`](notes/) | Daily log, weekly reviews, questions and decisions. |

## Who does what

- **The director** decides direction and approves art.
- **ChatGPT (art department)** designs the art and writes handover notes. Its GitHub writes are currently rejected, so it hands files to the director, who passes them to Claude.
- **Claude (development department)** writes the code, builds the art into the game, tests it, and **commits everything to this repository**: code, ChatGPT's art and its own work.

Claude's scheduled daily and weekly development runs also push a public copy of the game and notes here after each run.

## Notes

- Add a dated entry to `notes/DAILY_LOG.md` after meaningful work.
- Add a weekly review to `notes/WEEKLY_REVIEWS.md` at the end of each week.
- Track unanswered questions and record answers/decisions in
  `notes/QUESTIONS_AND_DECISIONS.md`.
- Keep durable game facts and current priorities in `PROJECT_CONTEXT.md`.

## Licences

The in-game art is our own (ChatGPT's batches) plus free third-party pixel art (LPC) used as a stand-in. Every third-party piece is credited in [`game/px/CREDITS.txt`](game/px/CREDITS.txt), and the credits must stay with the game.

**Visibility:** this repository is public. Do not put credentials, personal
information, confidential material, or unreleased content here unless you are
comfortable making it public.
