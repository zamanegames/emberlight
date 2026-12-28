# The great talent tree

**In the game since v0.90. Changed in v0.98:** great choices at 5, 10 and 15 instead of one at 12, and bigger small talents. Points 3 and 4 and the numbers below are the first version; [`great-choices.md`](great-choices.md) says how it is now. 150 talents: 6 starts, 108 small, 24 strong, 12 great ones. About 28 points in a game: one a level (14 to 18) and one for each demigod (12). The data: [`tree.js`](../../game/src/tree.js).

## How a hero grows

1. **You keep your class's move.** Heavy blow, Pinning shot and Spellburst stay as they are; the director's numbers for the pin are untouched. Rogue, Battlemage and Sentinel each get a new one.
2. **First fork, at once:** which wheel you enter first. Each side has four.
3. **Point 5: a second move to try.** The first strong talent on a neighbouring side teaches its move. You carry one move and change it outside a fight. Nothing is replaced without asking.
4. **Point 12 (a neighbour: 14): the great choice.** A side opens its two great talents when you hold 11 talents there. One or the other, for good. It **changes the move** and has a price.
5. **With 28 points:** one great talent for certain, two if you plan for it (24 at the cheapest), never three (36).

Half of the small talents have a condition you play for, marked with a dot. In every wheel one part causes something and another uses it; gear and the demigods' skills can do the first half.

## The six sides

### Might · Warrior: stands and breaks things

**Its move:** Heavy blow: a long wind-up, then a blow that goes through any guard and makes the foe reel.

| Wheel | Small, plain | Small, when you play for it | Strong talent |
|---|---|---|---|
| Bulwark | +8 health | Your Guard blocks 4% more | **Stand and answer.** Your Guard answers every blow that lands, not only the ones up close. |
| Heavy hand | Melee +1 | +8% on a reeling foe | **Follow through.** After a Heavy blow, your next melee strike is an Opening. |
| Blood up | +8 health | +8% melee under half health | **No step back.** Under half health you hit 30% harder and cannot be staggered. |
| Iron stride | +1 defense | +8% if you moved before you struck | **Shoulder first.** A foe you step up to reels. |

| Great talent, one or the other | What it changes | The price |
|---|---|---|
| **Unbroken** | Once a fight a killing blow leaves you at 1 health. Your Heavy blow is ready at once and hits twice as hard. | Potions heal you half. |
| **Juggernaut** | Your Heavy blow breaks the ground: it hits everything around the foe. Nothing can move or stun you. | You move 1 tile less. |

### Wrath · Battlemage: sets the blade on fire

**Its move:** Flame cut: a burning cut that flies on in a line.

| Wheel | Small, plain | Small, when you play for it | Strong talent |
|---|---|---|---|
| Burning blade | Melee +1 | +8% on a burning foe | **Ember edge.** Your blade also counts as fire: the better of the two finds the weak spot. |
| Fed by fire | Magic +1 | +8% on the strike after a skill | **Overflow.** Every skill makes your next melee strike 30% harder. |
| Hot iron | Skills +6% | Burning +1 a turn | **Kindled steel.** Strike a burning foe and your skills come back a turn sooner. |
| Ash skin | +8 health | Spells hurt you 12% less | **Do not touch.** Whoever hits you up close catches fire. |

| Great talent, one or the other | What it changes | The price |
|---|---|---|
| **Living forge** | Each skill heats your blade, up to three times. Flame cut spends the heat: +40% for each. | Guarding cools it down. |
| **Blood magic** | Flame cut and all your skills need no waiting. | Each one costs 5% of your health. |

### Arcana · Mage: bends fire, water and storm

**Its move:** Spellburst: a spell that hits the foe and everything beside it.

| Wheel | Small, plain | Small, when you play for it | Strong talent |
|---|---|---|---|
| Fire | Magic +1 | Burning +1 a turn | **Kindling.** Your next spell on a burning foe is an Opening. |
| Deep water | Skills +6% | +8% on a soaked foe | **Soaked through.** A soaked foe moves 1 tile less and takes 15% more from every element. |
| Ember rain | +8 health | +8% on a burning foe | **Spell shield.** Your Guard also blocks spells, even lightning. |
| Open mind | Spells hurt you 12% less | +8% if you did not move | **Quick thought.** Your skills come back a turn sooner. |

| Great talent, one or the other | What it changes | The price |
|---|---|---|
| **Wildfire** | Spellburst sets all it hits on fire, and fire burns until the fight is over. | You hit 20% less on a foe that is not burning. |
| **Standing storm** | Spellburst stays: a storm stands over that place for two more turns. | Its first hit is a third weaker. |

### Vigil · Sentinel: holds the line and lets them come

**Its move:** Three seals: three arrows at once, each with another element.

| Wheel | Small, plain | Small, when you play for it | Strong talent |
|---|---|---|---|
| Elements | Ranged +1 | +8% when you change the element | **Spell arrow.** Your arrows carry the element of your magic weapon. |
| Sigils | Magic +1 | +8% on a marked foe | **First seal.** Your first arrow marks the foe: magic on it lands 30% harder. |
| The line | +8 health | +8% on a foe that just came closer | **One more step.** A foe that comes toward you is marked, and your next shot at it is an Opening. |
| Planted | Ranged +1 | +8% if you did not move | **Steady hands.** If you did not move, Three seals comes back a turn sooner. |

| Great talent, one or the other | What it changes | The price |
|---|---|---|
| **Overwatch** | A foe that comes closer is shot at once, on its own turn. | You cannot move and shoot in the same turn. |
| **Storm of seals** | Every third shot lets the three seals go by itself. | Plain arrows hit 15% less. |

### Craft · Ranger: keeps away and never misses

**Its move:** Pinning shot: pins the foe and carries you 3 tiles back; the next shot hits twice as hard.

| Wheel | Small, plain | Small, when you play for it | Strong talent |
|---|---|---|---|
| Long shot | Ranged +1 | +8% from 4 or more tiles | **Clear line.** From 4 tiles away your arrows go through bracing. |
| Trapper | +8 health | +8% on a held foe | **No way out.** What you pin or snare stays held a turn longer. |
| Fleet foot | +8 health | +8% if you stepped away first | **Hit and gone.** After a shot you may step back 1 tile. |
| The hunt | Ranged +1 | +8% on a foe you have pinned | **Finish it.** Your first shot at a foe under half health is an Opening. |

| Great talent, one or the other | What it changes | The price |
|---|---|---|
| **Deadeye** | Shots from 4 or more tiles hit 50% harder, and your leap carries you 5 tiles. | Within 2 tiles they hit 30% less. |
| **The quarry** | The foe you pin is yours for the whole fight: all you do to it is 25% stronger. | You no longer leap back. |

### Guile · Rogue: is never where you strike

**Its move:** Vanish: step behind the foe and stab.

| Wheel | Small, plain | Small, when you play for it | Strong talent |
|---|---|---|---|
| Backstab | Melee +1 | +8% on a held foe | **Between the ribs.** Strikes on a staggered, snared or pinned foe hit 50% harder. |
| Venom | Poison +1 a turn | +8% on a poisoned foe | **Slow death.** Your blows poison. It adds up, five times over. |
| Smoke | Monsters notice you later | +8% after a blow missed you | **First miss.** The first blow against you in every fight misses. |
| First blood | Melee +1 | +8% on an unhurt foe | **From the dark.** A monster that has not noticed you loses its first turn. |

| Great talent, one or the other | What it changes | The price |
|---|---|---|
| **Shadowstep** | Vanish is ready every second turn, and the next blow against you misses. | You have 15% less health. |
| **Cutthroat** | Vanish as your first blow of a fight hits three times as hard. | After that blow your Guard does nothing for one turn. |

## Still to settle

All numbers are first values. They are set with the director after he has played, and measured class by class.
