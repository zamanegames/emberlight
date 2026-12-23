# Shared AI workflow

Use this page as the common operating note for every assistant working on
Emberlight.

## The team (23 December 2026)

| Who | Runs | Job | Writes here? |
|---|---|---|---|
| Director | - | Decides. Carries messages and files between the two sides. | - |
| **Game Master** (Claude, main chat) | when the director writes | Builds what he asks, puts art in, checks the reviewer's findings, writes the art orders, saves everything | **Yes, the only one** |
| **Daily run** (Claude, scheduled) | every morning except Monday | Tests the newest version, fixes faults, builds one main job, updates the live game | No |
| **Weekly review** (Claude, scheduled) | Monday | Tests on its own, reviews the week, plans, gathers questions | No |
| **Art department** (ChatGPT) | when the director writes | Designs and draws, following the newest art order | No |
| **Art assistant** (ChatGPT, scheduled) | its own schedule | Reads this repository and prepares or checks art for the art department. See `docs/next-art-order.md` | No |
| **Code reviewer** (ChatGPT, scheduled) | its own schedule | Reads the code, finds faults, recommends fixes. See `docs/code-review-guide.md` | No |

How it fits together:

- The live game is always the newest version. This repository can be one version behind for a few hours after a daily run.
- Agents who cannot write here give their work to the director, who passes it to the Game Master.
- A reviewer's finding is a recommendation, not an instruction. The Game Master or the daily run confirms it in the code before changing anything, and it never overrules a decision in `notes/`.
- Art the director hands over is approved. Ideas for new features or story are proposals until the director says yes.

## Before starting work

1. Read `PROJECT_CONTEXT.md`.
2. Check the latest weekly review, recent daily-log entries, and all open
   questions in `notes/`.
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

## Art handover (while ChatGPT cannot write to GitHub)

**Director's rule (22 December 2026): a handover sent by the director is approved.** Build it fully into the game, update the live game, this repository and the README. No private preview and no waiting for a second approval, even if the handover text itself says "unapproved" or "no release". Do not spend the session on long test runs unless asked: the daily and weekly runs do the testing. Still check for personal details before pushing, and say so first if there are any.

1. ChatGPT reads this repository, then delivers art as files: one object per
   image, drawn large, on flat #FF00FF magenta, following
   `docs/art-technical-spec.md`, with a short handover note (what each file is,
   target size, open checks) and any suggested note entries.
2. The director passes the files to Claude, for example as a ZIP laid out like
   this repository (`art/source/<area>/`, `art/<area>-handover.md`, `notes/`).
3. Claude commits the source art unchanged under `art/source/`, cuts it into
   game sprites under `art/processed/`, builds it into the game, tests it, adds
   gameplay screenshots under `art/screenshots/`, writes an integration report
   in `art/`, and records ChatGPT's suggested note entries (clearly marked as
   ChatGPT's) in `notes/`.
4. ChatGPT reviews the integration report and screenshots for the next batch.

Art handed over by the director counts as approved; polishing continues afterwards.

## Repository visibility

This repository is public (checked 2026-12-22): anyone can read it and its whole
history. Do not write passwords, API keys, other credentials or personal details
into files, commit messages, or issue text.

Refer to the person in charge as "the director", never by name, in files and commit messages.

**One file each way (the director, 23 December 2026).** Whatever passes between Claude and ChatGPT through the director is one single file that holds everything, the message included. Never a file plus a separate text.
