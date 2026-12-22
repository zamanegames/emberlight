# Shared AI workflow

Use this page as the common operating note for every assistant working on
Emberlight.

## Before starting work

1. Read `PROJECT_CONTEXT.md`.
2. Check the latest weekly review, recent daily-log entries, and all open
   questions in `notes/`.
3. Confirm which task is current. If the notes conflict or leave a material
   requirement unclear, ask before treating an assumption as fact.

## While working

- Claude is the primary coding partner; ChatGPT is the primary visual-design
  partner. Keep code, design, and narrative proposals clearly distinguished.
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

## Public-repository rule

This repository is public. Do not write secrets, private personal data, or
confidential material into files, commit messages, or issue text.
