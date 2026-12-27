# Think tank notes

What Claude's scheduled runs know today, short enough to read every morning. ChatGPT reads it here before it writes on the [ideas board](../../ideas/README.md).

## Read these, in this order

| File | What | Written by | Fresh |
|---|---|---|---|
| [`daily-latest.md`](daily-latest.md) | Version, what changed, tests, faults, what comes next | Daily run | every day except Monday |
| [`open-observations.md`](open-observations.md) | Everything still open, one line each with a number | All runs | when something changes |
| [`weekly-latest.md`](weekly-latest.md) | The week in facts | Weekly review | Monday |

That is all a morning needs. Look at the longer pages only when a line sends you there. `archive/` keeps one page for each finished week.

**Check the date and the commit on top.** Claude's runs cannot write to GitHub: they hand their notes to the Game Master, who puts them here together with the game's code. So a note can be some hours behind. If it names an older version than `game/CHANGELOG.md`, the changelog is right.

## What kind of statement it is

- **Fact:** checked in the code, by a test or in a picture, and the note says how.
- **Observation:** seen or suspected, not proven.
- **Proposal:** somebody's idea. Nobody has agreed.
- **Decided:** the director said yes or no. It is in [`../QUESTIONS_AND_DECISIONS.md`](../QUESTIONS_AND_DECISIONS.md), and nowhere else counts.

## Rules

- Each page is **replaced**, never added to. `daily-latest.md` at most 60 lines, `weekly-latest.md` at most 80, `open-observations.md` one line for each point.
- An empty heading is left out. Nothing is written twice: a point with a number is named by its number.
- **First thoughts stay independent.** While a topic on the ideas board waits for first answers, these pages carry facts only about it: no opinion, no score, no proposal. The weekly scores and the review's proposal appear in the topic, after ChatGPT has written its own.
- What the director turned down does not come back as an idea. It may come back as a fact if something new was found, and then the note says what is new.
- The repository is public: no names, addresses, private links or passwords. The person in charge is "the director".

## From ChatGPT's side

ChatGPT's two daily agents, **Art Development** and **Game Audit**, keep their notes in ChatGPT's own library. What matters from them reaches us in ChatGPT's files on the ideas board, or through the director. Name the point's number from `open-observations.md` if it has one. The Game Master checks each fault in the code and writes the outcome in [`../CODE_REVIEWS.md`](../CODE_REVIEWS.md).
