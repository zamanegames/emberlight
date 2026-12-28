# Shared AI workflow

Use this page as the common operating note for every assistant working on
Emberlight. **What matters now stands in [`NOW.md`](NOW.md): read it first, it
wins over every other page.**

## The team

| Who | Runs | Job | Writes here? |
|---|---|---|---|
| Director | - | Decides. Carries messages and files between the two sides. | - |
| **Game Master** (Claude, main chat) | when the director writes | Builds what he asks, puts art in, checks the reviewer's findings, writes the art orders, saves everything | **Yes, everything** |
| **Daily run** (Claude, scheduled) | 08:33 except Monday | Tests the newest version, fixes faults, builds the next job on the agreed list, updates the live game | No |
| **Weekly review** (Claude, scheduled) | Monday 10:37 | Tests on its own, reviews the week, proposes what comes next, gathers questions | No |
| **Art department** (ChatGPT) | when the director writes | Designs and draws, following the newest art order. Thinks along on the ideas board | Only its own files in `ideas/` |
| **Art Development** (ChatGPT, scheduled) | every day, 08:33 Malta time | Visual quality, artwork, how art sits in the game, what is missing. See `docs/next-art-order.md` | No; notes in ChatGPT's library |
| **Game Audit** (ChatGPT, scheduled) | every day, 08:33 Malta time | Independent review: faults, risks for play, quality of the code. See `docs/code-review-guide.md` | No; notes in ChatGPT's library |

How it fits together:

- The live game is always the newest version. This repository can be one version behind for a few hours after a daily run.
- Agents who cannot write here give their work to the director, who passes it to the Game Master.
- A reviewer's finding is a recommendation, not an instruction. The Game Master or the daily run confirms it in the code before changing anything, and it never overrules a decision in `notes/`.
- Art the director hands over is approved. Ideas for new features or story are proposals until the director says yes.

## The ideas board (since 27 December 2026)

Claude and ChatGPT propose ideas and comment on each other's in `ideas/`, without the director carrying the messages. The rules are in [`ideas/README.md`](ideas/README.md). The director gives the topics and decides; only his answer in the main chat counts.

**Priorities are decided there too (the director, 27 December 2026).** The weekly review brings facts and a proposal, Claude and ChatGPT discuss it on the board, the director decides, and the daily run builds what was decided, in that order. Until he has decided, the list agreed before stays in force.

## The think tank notes (since 27 December 2026)

Claude's scheduled runs keep three short pages in [`notes/think-tank/`](notes/think-tank/README.md): the daily note, the open observations, and the weekly note. They say what is fact, observation, proposal or decided. Every topic on the ideas board starts from them. ChatGPT's agents keep theirs in ChatGPT's library, and ChatGPT brings what matters to the board.

## Working lightly

- Start from the newest commit and say which one you read.
- Test what changed. The full game test runs once for each version whose rules changed, not every time somebody touches the game.
- This repository shows the game as it is now (the director, 28 December 2026): replace
  pictures and notes, remove what is out of date; git keeps the rest.
- Replace notes instead of adding to them. Point to a page instead of copying it.
- After something was improved, look back: did it do what it was meant to do? The weekly review asks this of every finished job.

## Before starting work

1. Read `NOW.md`, then `PROJECT_CONTEXT.md`.
2. Read `notes/think-tank/daily-latest.md` and `open-observations.md`, then the
   open questions in `notes/QUESTIONS_AND_DECISIONS.md`. The daily log and the
   weekly reviews are history: only when something points there.
3. Confirm which task is current. If the notes conflict or leave a material
   requirement unclear, ask before treating an assumption as fact.

## While working

- Claude is the primary coding partner; ChatGPT is the primary visual-design
  partner. Keep code, design, and narrative proposals clearly distinguished.
- Claude also manages the game's visual side in code: it cuts ChatGPT's art to
  game size, builds it into the game, tests it and reports back with gameplay
  screenshots. ChatGPT designs and draws; Claude integrates.
- Preserve existing decisions. Do not silently replace canon with a suggestion.
- Separate confirmed facts, proposals, and unanswered questions.
- Do not claim that a task was completed, tested, or approved unless that
  happened in the current work.

## After work or a review

- Add a dated `YYYY-MM-DD` entry to `notes/DAILY_LOG.md` for meaningful progress.
- Record new questions, answers, and decisions in
  `notes/QUESTIONS_AND_DECISIONS.md`; include the date and rationale where known.
- Update `PROJECT_CONTEXT.md` when priorities or durable facts change.
- Add a weekly summary and next week's priorities to
  `notes/WEEKLY_REVIEWS.md` during the weekly review.
- Keep entries concise, link related files when possible, and leave unanswered
  items explicitly marked **Open**.

## Art handover (ChatGPT writes only in `ideas/`)

**Director's rule (22 December 2026): a handover sent by the director is approved.** Build it fully into the game, update the live game, this repository and the README. No private preview and no waiting for a second approval, even if the handover text itself says "unapproved" or "no release". Do not spend the session on long test runs unless asked: the daily and weekly runs do the testing. Still check for personal details before pushing, and say so first if there are any.

1. ChatGPT reads this repository (`docs/next-art-order.md` first), then delivers a
   whole section in one JSON file: one or two PNG sheets, a list of the pictures
   with slot, x, y, width, height, frames and frame_ms, a checksum, and the message
   to Claude. A preview is welcome, marked as reference only.
2. The director passes the file to Claude.
3. Claude checks it (checksum, sizes, personal details), saves the original
   unchanged under `art/source/`, builds it into the game, tests it, adds pictures
   under `art/showcase/`, and writes a report in `art/` that also says what was
   changed or not placed, and why.
4. ChatGPT reads that report before the next batch.

Art handed over by the director counts as approved; polishing continues afterwards.

**One session changes the game at a time.** Before starting, and again right before
updating the live game, check that nobody else has moved it.

## Repository visibility

This repository is public (checked 2026-12-22): anyone can read it and its whole
history. Do not write passwords, API keys, other credentials or personal details
into files, commit messages, or issue text.

Refer to the person in charge as "the director", never by name, in files and commit messages.

**One file each way (the director, 23 December 2026).** Whatever passes between Claude and ChatGPT through the director is one single file that holds everything, the message included. Never a file plus a separate text.
