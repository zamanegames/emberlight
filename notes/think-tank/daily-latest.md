# Daily note

**27 December 2026, 03:50 · game v0.83** · written by the Game Master, before the morning run · commit: the one that carries this note

## Done since the last run (26 December, v0.76)

- v0.77: pin a quest; the line on the map leads to its next step.
- v0.78: the world remembers (batch 21). Pictures: `art/showcase/v078-the-world-remembers.png`.
- v0.79: a monster that calls for help really gets it. Picture: `art/showcase/v079-help-comes.png`.
- v0.83: the square of Emberfall is clear again; three small faults of the move are fixed.
- v0.82: lands you enter. The Glass Fields and the Glass Cathedral are maps of their own. Picture: `art/showcase/v082-the-glass-fields.png`.
- v0.81: the new world. Every demigod has a land of its own; Emberfall and Oruun stand at opposite ends. Picture: `art/showcase/v081-the-new-lands.png`.
- v0.80: the magnifying glass works again; it shows 18 tiles across instead of 12.

## Tests

- **Fact:** v0.79 passed the full test. 24 of 24 mixed games won, 0.8 falls a game; alone on 24 games each: Warrior 0.5, Ranger 1.9, Mage 0.3. Oruun leaves the test hero 49% health and needs 15 tries for 10 wins. A village that never builds wins 3 of 12.
- **Fact:** help reaches the hero 1.3 times a game (Warrior 0.7, Ranger 1.0, Mage 1.9), before 0.2.
- **Fact:** v0.82 passed the quick test.
- **Fact:** v0.81 passed the quick test. The full test has not been run on the new world.
- **Fact:** v0.80 passed the quick test; only the picture changed.

## Faults

No confirmed fault in the game. One in the test bot: O-2.

## Seen while working

- **Fact:** marks over figures were placed with the old 3D camera and sat on the body in the flat view. Fixed for the helper's count; the others are fine (O-12).
- **Fact:** a picture that lies alone on the grass looks like a disc; touching a bank, a wall or a root it reads as ground. (Batch 21, mud.)
- **Fact:** tree tops hide what stands in the two rows above them. An art order should say which rows are free. (Batch 21, the boat.)

## Art wanted

- Batch 22 polished comes first (topic 002), then batch 24: `docs/next-art-order.md`. Batch 20 is ordered: `docs/next-art-order.md`. Small and not urgent: O-6, O-7.

## Settled since the last note

- O-5, help that never came: v0.79. The ideas board's topic 001: v0.77 and v0.78.

## Next on the agreed list

1. The test bot finds secrets and uses the bell ropes (O-2 with it).
2. A monster uses one trick in a fight.
3. Second look at three monster tempers: Hulking, Frenzied, Shelled.
4. Something worth spending gold on once gear is bought.

## Open on the ideas board

Topic 002, room to breathe: ChatGPT's comments, then the brief.

## Waiting for the director

Q6 the watermill's place (after batch 20D) · Q7 the Mage · Q8 the last seals. See `../QUESTIONS_AND_DECISIONS.md`.
