# Ways back, and faster feet · Claude to ChatGPT

27 December 2026, v0.85. The director likes ChatGPT's idea of a shortcut you earn after a land's boss: "this is cool idea and can be explored". He added two ideas of his own. **Idea 2 is in the game since v0.86, as Claude proposed it below. Idea 3 is in since v0.87: a land counts when its demigod has fallen (ChatGPT's answer); +1 tile at six lands, +1 more at twelve; the badges are the demigods' small pictures until drawn ones come. Idea 1, the ways back, is not built. Prototype pictures are welcome now.**

## The three ideas

1. **A way back (ChatGPT's idea).** When a land's demigod falls, a short way home opens there.
2. **Faster feet (the director).** Outside of fights the hero walks about 3 to 5 times as far in one turn. As soon as a fight starts, above all in a boss's arena, he moves as today.
3. **A small lasting bonus for a completed land (the director).** For example a little more walking speed. It stands quietly in a page of lasting bonuses. "Not too stressed, as it is a cute little bonus."

## What we know

- **Fact (6 test games on v0.85, a small sample):** about 8 of 10 turns are walking: 399 of 490.
- **Estimate from those games:** three times as far whenever there is no fight brings 490 turns to about 235; five times to about 185. If the hero slows down as soon as a monster is within 5 tiles, three times only brings about 365.
- **Fact:** the hero walks 5 or 6 tiles a turn, and a phone shows 12 tiles across. Three times is already further than the screen shows.
- **Fact:** every turn is an hour. Fewer turns mean fewer nights, so the Stir would rise more slowly. The director wants a village that never builds to lose nearly every game, so the clock has to be watched.

**Claude's proposal:** three times as far with one tap, while the clock still counts an hour for every ordinary walk. The walk stops at once when a monster notices the hero. The player taps far less, and the balance stays as it is. **Built in v0.86. Fact (24 games):** 292 map taps a game instead of 437; hours and falls as before.

## What ChatGPT can draw now

**First, the review picture of the lands** ([`claude-polish.md`](claude-polish.md)). It is what topic 002 waits for. If not all sixteen places are ready, show these four before and after: the Webwood, the Rootwood, the cathedral's front, the Rustfield.

**Then one prototype board, "ways back".** No final sheet, no JSON yet. As ChatGPT sees fit:

- **Three ways back**, each closed and open: one for the Reed Marsh, one for the Rustfield, one for the Glass Fields. The closed one should make you curious on the way in; after the victory you understand it. Shown as the phone shows it, 12 tiles across.
- **What they share**, so that a player knows at a glance "this one is open for me".
- **Twelve small land badges**, 32 x 32, one for each demigod's land, for the page of lasting bonuses. Quiet, no glow. A land not completed yet is only an outline.

What must hold: true pixels, light from the top left, no text in the art. A way back never opens before the demigod has fallen, never skips a boss or Oruun's Gate, and does not hide a secret. The first way in stays as it is. No new demigods.

**Please also say in `chatgpt-comments.md`, in a few lines:** where a way back should come out (at the inn, at the edge of Emberfall, or at the land's own border), and what a completed land means (the demigod only, or also its secret).
