# Oruun Sleeps: Emberlight, game bible

Every rule, number and text the game uses, exported from the source data of prototype version 0.94 by dev/bible.js. Regenerate it whenever data changes; do not edit numbers by hand.

## Core
- Premise: the gods sleep. Twelve demigods keep twelve seals on the Gate under the lake. Beat a demigod and take what it fought with (a skill, a weapon or a gear piece). When all twelve seals are broken, face Oruun, the Sleeper, in four stages.
- Triangle: melee beats ranged, ranged beats magic, magic beats melee. The winner deals ×1.25 and the loser ×0.75.
- Damage types against bodies: a weak spot deals ×1.5, a resisted type ×0.5.
- Fights happen on the map tiles: you move up to 3 tiles (more with gear and talents), then act. Reach: melee 1, ranged 5, magic 4. Skill reach: undertow 4, kindle 4, storm 5, snare 5, quake 3. Four damage bonuses (v0.23, cleanup 5), each with its own tag and sound: high ground (ranged or magic from a higher tile x1.2; any blow from a high rock x1.25; both multiply), charge (your first blow when you charge: x1.5), and the Opening (x1.5: a blow out of dust, an aimed shot, a banked mark, or one of four strong talents; the ways in never stack). A pinned foe takes the Ranger's next blow at x2. The great tree's own rules sit on top; stepping away from a melee foe gives it a free strike; ranged point-blank is half power.
- Foe move multipliers: hit ×1, heavy ×1.8, undertow ×1, toll ×3, storm ×2, kindle ×0.6, pin ×1.2, web ×0.5, quake ×2.2.
- Level-ups: +4 max health each level, +1 attack every other level, full heal, +1 talent point.
- Skill slots: 4. Skills only work in their own style. The Stir multiplies skill power by its step: Quiet ×1.08, Restless ×1.16, Waking ×1.24, Rising ×1.32, Oruun stirs ×1.4. Skills no longer raise the Stir (v0.20).
- Death: no permadeath. You wake in Emberfall the next morning, part of your gold gone (by difficulty), 8 hours pass (the night rise and the dawn push-back still happen).
- Save key: oruun-save-v23.

## The Stir: the one clock (v0.20, answer 40)
- One bar, 0 to 100, in five steps: Quiet 0-19 (Oruun sleeps deep. The Nightmares are few.); Restless 20-39 (He turns in his sleep. More Nightmares climb out of the dream.); Waking 40-59 (His children grow bolder: tougher broods, Nightmares more often.); Rising 60-79 (The dream runs fast. Broods and demigods hit hard; Nightmares come every few hours.); Oruun stirs 80-99 (He is nearly awake. At 100 Emberfall falls asleep for good.). At 100 Emberfall falls asleep (the game is lost). The old dream tide and the village ward are gone.
- Settings: snuff 2, start 10, seal 6, night 5, nightUnlit 3, nightStep 2, fence 1, hearth 1, perLight 0.25, wardstone 2, firstNm 20, every 16/12/9/7/5, cap 1/2/3/4/5.
- Raises it: each broken seal +6 plus 1 per two seals broken, so +6 at the first and +12 at the last (× difficulty; v0.74); every night at 21:00 +(5 + 1 per 3 unlit Emberlights + 1 per 2 steps) × difficulty (Aldous's lullaby bell: 1 less); each hour a Nightmare stands within 3 tiles of Emberfall, +1. Player choices: the waking word at the shrine +10, some events +8 to +12, the Gravedigger's lamp +3, the Waking eye +1 a fight.
- Holds it back: every dawn (7:00) Emberfall's Hearth pushes it back: Emberfall 1, +1 per 4 lit Emberlights, each Palisade and Granary level +1, each guard on the watch +1 (v0.22), Hearth wardstone +2. Shrine offering (20 gold, +10 gold each time after) -10, Ash candle -6, calmer event choices -6 to -10. The last seals (v0.74): from the ninth broken seal the dawn cannot push the Stir below 5 per broken seal (45, 50, 55, 60; × difficulty); the shrine, the candle and event choices still lower it. The Stir bar shows that held ground hatched.
- Steps: Nightmares climb out of the edge of the dream every 16/12/9/7/5 hours, at most 1/2/3/4/5 alive (Quiet to Oruun stirs), from turn 20. From Waking and Rising: broods +1 attack and ×1.15 health, demigods +2 attack; at Oruun stirs: broods +2 and ×1.3, demigods +3; brood gold ×1.5 / ×2. Oruun: +30 health and +1 attack per step.
- The dream on the map is where the Stir has reached: open ground within (Stir/100 × the walk from the lake to Emberfall's fences) steps of the lake, except near lit Emberlights and Emberfall. Dream ground costs 2 moves and gnaws 3 health a turn; monsters standing in it get +2 attack.
- Village stores (v0.20): Provisions and Salvage. A demigod pays 20 Provisions and 40 Salvage, a crowned champion 10 and 16, a brood monster 1 to 3 Salvage (a nest 3 more); each lit Emberlight sends 2 Provisions every dawn. New games start with 10 Provisions.

## Emberfall's buildings (v0.21, Hearth panel in the village)
Each level costs Salvage and Provisions and adds its Hearth to the Stir pushed back every dawn. Built buildings stand on the map at the tiles below and block them. Palisade: a Nightmare at the fences raises the Stir 1 less an hour per level. Watchtower: Nightmares within 4 tiles of Emberfall take the tower level in hits each hour and fall at 3; each level eats 1 Provision a dawn, and an unfed tower does nothing. Granary: +2 Provisions a dawn per level.

| Building | Levels | Cost per level (Salvage / Provisions) | Hearth per level | What each level does | Map tiles |
|---|---|---|---|---|---|
| wall | Palisade → Stone wall | 30 / 0, 70 / 10 | 1 | Stakes round the fields. A Nightmare at the fences raises the Stir 1 less each hour. / Quarry stone over the stakes. Nightmares at the fences raise the Stir 2 less each hour. | -1,35 13,43 -7,47 9,47 |
| tower | Watchtower → Watchtower II → Watchtower III | 35 / 5, 55 / 10, 85 / 15 | 1 | One guard walks the fields with a spear and a lantern, and goes for Nightmares near Emberfall. Militia: 2 wounds and they fall. Eats 1 Provision a dawn. / A second guard, and the watch train as Spearmen: 3 wounds each. Two eat 2 Provisions a dawn. / A third guard, and the watch are Wardens: 4 wounds each. Three eat 3 Provisions a dawn. | 3,33 |
| granary | Granary → Great granary | 20 / 10, 50 / 20 | 1 | People come back to the fields: +2 Provisions every dawn. / The barns are full again: +4 Provisions every dawn. | -8,40 |
| hall | Lamp hall → Great lamp hall | 40 / 15, 70 / 25 | 1 | Ysolde's guild comes back. Post lamplighters at 2 lit Emberlights: Nightmares cannot snuff them, and their light reaches 1 tile further. Each eats 1 Provision a dawn. / Four lamplighters out at the Emberlights. | -7,39 |
| forge | Forge → Great forge → Master forge | 25 / 5, 70 / 20, 115 / 30 | 1 | Benna gets her own fire back. She will work a mark into any weapon you carry and one into your armour: your choice of three each, for Salvage, changed whenever you like. / Her rare shelf opens: the bridge-class gear at two thirds the gold. / Benna's best: two Epic pieces on the shelf, and every mark costs half the gold. | 9,39 |


## Families come home (v0.23, village step 4)
At dawn, after the watch is fed, one family comes home if Emberfall has room (1 + 2 per granary level + 1 per wall and tower level, at most 8) and the stores hold 12 Provisions. Each takes a house on the map (solid, placed so no path is ever cut): The Ferrows by the west fence (5,36); Old Mother Quill by the granary (10,36); The Ashbys under the mill road (12,40); The Tamms by the east stakes (-3,46); The Lantry twins at the top of the lane (1,47); Pell's cousins by the old stair (-7,37); The Brewers at the barley edge (-1,33); The Hollins at the far corner (11,44). Every four lit homes add 1 to the Hearth. From Rising (Stir 60) the windows go dark: no family comes home, but dark homes still hold the Stir back (v0.29, answer 56). Villagers (1 + homes, at most 5) walk the square by day while the Stir is below 80; a cart stands by the gate for 24 turns after each seal breaks.

## Seal relics and landmarks (v0.24, village step 5)
Every demigod leaves its seal relic. In the Hearth panel Emberfall raises it as a landmark in the square for 20 Salvage and 15 Provisions. Every 2 landmarks add 1 to the Hearth. Landmarks do not block paths.
| Demigod | Relic | Landmark | Map tile | Job | Lore |
|---|---|---|---|---|---|
| Vessa | Vessa's last lamp | Moth lantern | -1,40 | Its light finds Nightmares at the fences: the watch brings one down in 2 blows, not 3. | Before she turned, Vessa gave the lamplighters their coals. The lantern still lights itself at dusk, and the moths keep a polite distance. |
| Hob Mire | Hob's well-stone | Drowned well | 4,41 | Clean water for the fields: +3 Provisions every dawn. | Hob dug the first well in Emberfall, the story goes, then fell in and decided he liked it down there. The water tastes faintly of apology. |
| Brakka Thornhide | Brakka's heart-thorn | Thorn hedge | -4,44 | A Nightmare at the fences is torn by the hedge every hour: three tears bring it down. | Brakka planted the first hedges round these fields, when wolves were the worst thing in the valley. The new one grew overnight and will not let the goat through. |
| Saint Aldous the Hollow | Aldous's clapper | Bell tower | -1,37 | At night every guard on the watch strikes twice. | Aldous rang for weddings once, before he rang for the god. The children ring the new bell every dusk, badly, and the watch walks out to it. |
| Maudie Cinder | Cinder's first coal | Maudie's hearthstone | 5,45 | Warm ovens all night: Emberfall holds back 1 more Stir every dawn. | Maudie Cinder kept every oven in Emberfall lit for a hundred winters. The bakers leave a crust on her stone, and it is always gone by morning. |
| Skarn Stormcrow | A storm feather | Stormcrow vane | 12,36 | It turns before the dark does: the Stir rises 1 less at nightfall. | Skarn used to tell the farmers when to cut the hay. The vane still turns before the rain does, and nobody argues with it. |
| The Rust Knight | The Rust Knight's helm | The old knight's post | -2,37 | The watch touch the helm: every guard takes 1 more wound before falling. | He stood guard for a war nobody remembers. The watch touch the helm on their way out, and on their way back. |
| Corve the Huntsman | Corve's arrowhead | Huntsman's stone | 5,39 | The hunters follow you out: +1 Provisions for every brood monster you bring down. | Corve taught Emberfall to hunt, and then when to stop. The stone marks how far into the fields the deer may come. |
| The Twin in the Quarry | An echo stone | Echo stone | 5,43 | It calls the lamplighters: a guttering Emberlight holds 1 hour longer. | Speak to the stone and it answers a moment late, in your own voice. The children ask it whether (the hero) will come home. It always says yes. |
| Mother Silk | Mother Silk's spindle | Silk spindle | -2,39 | The weavers bandage the watch: every wound closes at dawn, not just one. | Every shawl in the valley started on her spindle, long before the wells. The weavers touch it for luck and then wash their hands. |
| Gorm the Root-King | A root-crown shard | Root throne | -6,40 | Roots hold the fences: a Nightmare there raises the Stir 1 less. | Gorm held the soil together through the flood year. The old men sit on his throne in the evenings and argue about it. |
| Nhal | A glass tear | Glass font | 2,39 | Wenna fills your flasks at the font: potions heal 5 more. | Nhal showed people their faces before there were mirrors. The font still does, slightly wrong, and everyone looks kinder in it. |


## Lamplighters and snuffed Emberlights (v0.25, village step 6)
The Lamp hall (Ysolde's guild) lets Emberfall post lamplighters at lit Emberlights: 2 per hall level, chosen in the Hearth panel. A guarded Emberlight cannot be snuffed and keeps Nightmares 4 tiles off instead of 3. Each lamplighter eats 1 Provision a dawn; with no food they come home and their lights stand unguarded until a fed dawn. From Waking (Stir 40) half the Nightmares that climb out of the dream go for the nearest lit, unguarded Emberlight instead of Emberfall. A Nightmare at the edge of a light (within 4 tiles) makes it gutter (a warning in the log, a flicker on the map and a red Emberfall pill); after 2 hours of guttering the light goes out: the Stir rises 2 and the dream comes back. Walk to it to light it again (a light lit again does not count twice for Ysolde's quest).
The Emberfall pill on the map (under the goal pill) shows one thing at a time and walks you there when tapped: an Emberlight guttering, a seal relic Emberfall can raise now, or a building it can afford.

## The watch (v0.22, village step 3)
Each Watchtower level posts one guard on the map. A guard walks a ring 3 tiles out from Emberfall; when a Nightmare is within 6 tiles of Emberfall the nearest guard walks 2 tiles an hour toward it and strikes it once an hour from beside it (3 blows bring one down). A struck Nightmare may wound the guard back (v0.31: wounds, tiers and deaths below). Every guard on the watch eats 1 Provision a dawn and adds 1 to the Hearth; with no food the watch stays home (no guards, no Hearth from the tower).

## Guard tiers and deaths (v0.31, answers 52 and 65)
The Watchtower's level is the watch's tier: Militia (2 wounds), Spearmen (3 wounds), Wardens (4 wounds). A Nightmare beside a guard wounds them with chance 0.3 each hour they strike; at their tier's wounds they fall for good (the Old knight's post adds 1 wound). Wenna dresses one wound each dawn (the Silk spindle: all). A fallen guard's post stays empty until 5 Provisions are paid in the Hearth panel (Post a guard); the next name below takes up the spear. The fallen are remembered in the panel and in Talk of the square.
| Guard | Who they are |
|---|---|
| Tamsin | the miller's girl, who swore she would pay the moths back |
| Dunn | a quarryman who came home alone |
| Oswy | Pell's eldest, who eats on duty |
| Mara | a washerwoman with a heron's patience |
| Pip | the smallest one, who sees furthest |
| Hale | an old soldier who knows the spear too well |
| Nell | Hild's niece, who walks very quietly |
| Corin | a boy from the ford farms who will not sleep |
| Wil | the cooper's son, who whistles so the Nightmares know where he is |
| Brannoc | a shepherd who counts everything twice |
| Ada | Pell's youngest, who wanted this more than anyone |
| Fen | a reed-cutter with long arms and no patience |


- Emberlights (8 beacons): The Crossing (16,19); The East Road (39,0); Reed Marsh (7,11); Sunken Chapel (6,5); The Rustfield (24,7); Thornwood (26,16); Orchard and Mere (8,22); Pinewood (25,23). A lit Emberlight keeps the dream back within 3 tiles. Emberfall is safe within 2.
- Oruun's stages: stage 1: magic, pattern hit / sleep / heavy / hit; stage 2: melee, pattern briar / heavy / riposte / charge / toll / echo; stage 3: ranged, pattern pin / undertow / storm / web / hit; stage 4: magic, pattern veil / kindle / quake / prism / heavy. He wakes into the next stage at 75%, 50% and 25% health.

## Benna's forge and forge marks (v0.26, village step 7, review cleanup 6)
The plain +1 whetstone, padded coat and courier's boots are gone. The Forge is built in the Hearth panel; once it stands, Benna works a mark into each weapon you carry and one into your armour, paid in gold (30 each, half at the Master forge), changed whenever you like. Old saves lose the three flat upgrades, get the gold back and start with no forge.
| Weapon mark | Attack | Rule |
|---|---|---|
| Keen | +4 | +4 attack with this weapon. |
| Weighted | +2 | +2 attack, and every hit staggers: the foe moves 1 tile less on its next turn. |
| Banked | +2 | +2 attack, and your first blow in every fight is an Opening (+50%). |

| Armour mark | Effect |
|---|---|
| Riveted | +3 defense. |
| Quilted | +15 max health. |
| Light | +1 defense, and you walk 1 tile further every turn. |

The Great forge (level 2) sells the three bridge-class pieces at two thirds the gold. The Master forge (level 3) halves the price of every mark and puts two Epic pieces on the shelf: Ember-welded plate (150 gold, +3 defense, +8 max health. Nothing that burns can make it any hotter: fire on you loses 30%.); Mothglass lens (140 gold, Your skills hit 20% harder, and a foe's veil of dust never hides it from you.); Tempered mail (160 gold, +2 defense. Your class move hits 15% harder, whichever you carry.); Bellows charm (150 gold, Every skill you use makes your class move ready a turn sooner.); Butcher's ring (140 gold, Hitting a foe that reels mends 4.).

## Difficulty (v0.14)
Chosen on the "Who are you?" screen. Monster and demigod health and attack are scaled after every other bonus; the Stir multiplier scales seals, nights and fences.

| Level | Foe health | Foe attack | Potions | Stir speed | Gold lost on a fall | Text |
|---|---|---|---|---|---|---|
| Gentle | ×0.85 | -1 | +0 | ×0.75 | 50% | For the story. Softer monsters and a slower Stir. Loot and rules are the same. |
| Standard | ×1.4 (monsters and champions ×1.25, v0.38) | +3 | +0 | ×1 | 50% | The valley as it is meant to be. Expect to fall a few times. |
| Nightmare | ×1.75 | +3 | -1 | ×1.2 | 50% | Monsters last longer and hit harder, the Stir climbs fast, one potion fewer. |

Standard (v0.27): the +3 foe attack starts at 0 and rises by 1 with each of the first three broken seals. Gentle and Nightmare are fixed.

## Classes
| Class | Style | Health | Attack | Defense | Move | Potions | Kit | Free talent | Blurb |
|---|---|---|---|---|---|---|---|---|---|
| Warrior | melee | 46 | 6 | 1 | 5 | 2 | Quilted jerkin | Warrior | A woodcutter who swings first. Strongest up close, takes a beating, slow to learn tricks. |
| Ranger | ranged | 55 | 6 | 1 | 6 | 2 | Traveller's cloak | Ranger | A hunter from the high pines. Walks further, shoots first, keeps out of reach. |
| Mage | magic | 40 | 7 | 0 | 5 | 3 | none | Mage | A kiln-keeper's apprentice who hears the dream. Hits hardest, guards worst. |

Each class uses its kit its own way (v0.32, answer 64): Warrior, Stand fast: Guard with the axe up close: a blow that lands gets an answer. Ranger, Aim: Guard with the bow, out of arm's reach: your next shot is an Opening. Mage, Hears the dream: You hear what a foe will do after its next move. Warrior answer: 35% of (attack + axe power), at least 2. Aim is one more way into the one Opening (×1.5), never stacked.
Villagers speak as you pass (v0.32): one line from a villager within 3 tiles, at most one every 4 turns. Lines by what you last did (that day), the Stir step, your class, the evening, what Emberfall has built: "We saw the cart come in. #, you did that." "They say {n} went quiet. Thank you, #." "Pell made a {n} out of bread. It is not a good likeness." "Teodor says {n} is done. Is it, #?" "Bring the smith a piece of {n}. He keeps asking." "You can see {n} from here tonight, #." "The light at {n}! My gran cried." "The new {n} looks like it means it." "We all helped. Well. Some of us watched." "{n} are home. Their goat is not welcome." "More smoke from the chimneys, #. Good smoke." "We lit a lamp for {n}." "Nobody walks {n}'s stretch yet." "You look terrible, #. Eat something." "Wenna says you'll mend. Wenna is always right." "Morning, #." "Mind the geese, #." "Bread's late. Pell overslept again." "Hild says you walk like a hunter. She meant it kindly." "Did you sleep, #? Nobody slept." "The well tastes of rain today." "My dog won't go past the lake road." "Did you dream it too, #?" "Lock your door tonight. Or don't. I don't know any more." "The moths are thick tonight, #." "Is it nearly done, #?" "We sleep in turns now." "Don't look at the lake, #. It looks back." "#. Please hurry." "I can hear him breathing, #." "Bram says you swing like his brother did." "Mind that axe in the square, #." "Bring us a hare sometime, #." "You walk so quiet, #. Make some noise." "Don't stare at the lamps like that, #. It worries people." "Master Orrin asked after you. Twice." "Get home before dark, #." "Lamps on soon." "The wall's good. Benna says it'll hold." "The watch saw nothing last night. Nothing is good." "Full granary, quiet village." "Ysolde's lamplighters are out already."
Start kit (v0.27, answer 44): one weapon in total, by style: melee Woodcutter's axe, ranged Hunting bow, magic Kiln-ember rod. A style with no weapon is locked in a fight. Emberfall lends the second after 3 monsters and the third after the first broken seal (or the smith sells one).

## The people of Emberfall (v0.27; Master Orrin v0.37)
Three villagers stand in Emberfall and Master Orrin at his kiln west of the reeds (his kiln is solid; he lends nothing, answer 70). Tap one to walk up. Each asks one thing; the answer is kept, changes what they say, the talk of the square and the ending, and cannot be changed. # is the hero's name. A gold mark shows when someone has a question or a weapon to lend.
| Who | Map tile | Lends | Asks | Answers and what they give | Afterwards | In the ending |
|---|---|---|---|---|---|---|
| Old Bram | 6,44 | Woodcutter's axe | "One question, #, and I will not ask it twice. Twelve of them out there, and their father under the lake. Who are you doing it for?" | "For Emberfall." (+12 Salvage for the village) / "For me." (+25 gold) | "I have a very small garden now. You can see right into it. I do not mind." "Still doing it for yourself? Good. The ones who go for other people never come home." "They ask me what you are like, #. I say you answered the question." "One of them down, and you did not even do it for us. Imagine if we were paying." "You went down. So did every tree I ever cut, #, and half of them grew back." "I hear it at night now. Like a saw, a long way off, in wet wood." "I told them it would be you. I did not, but I tell them I did." | Old Bram never put his fence back up. He says he likes the company. / Old Bram tells everyone you did it for yourself. He says it the way other people say a prayer. |
| Hild | -3,43 | Hunting bow | "Aske hung a lamp on this post so he could find the door. I light it every night, for nobody. Tell me, #: should I stop?" | "Keep it lit. I need to find the door too." (The Stir falls by 4. Her lamp burns every night) / "Let it rest, Hild." (+2 potions) | "I saw you from a long way off. That is what it is for." "I slept. I had forgotten that you can just do that." "You came back by the light, # . I watched you do it." "I do not listen for the door any more. I still heard you." "I carried you in. You talk in your sleep, #. Nothing useful." "The moths have gone quiet. I do not like a thing that eats light and is not hungry." "He would have walked with you. Slowly. He looked at everything." | Hild still lights the lamp on the east road. People use it to find the door. / There is a bare hook on the east road where a lamp hung. Hild sleeps until noon. |
| Pell the baker | 5,42 | Kiln-ember rod | "One sack of flour the moths have not been in. I can bake it for the square, or I can bake it for your road. I cannot do both, #, so do not be polite." | "Bake it for the square." (+12 Provisions for the village) / "Bake it for the road." (Full health, and +1 potion) | "They have named the loaf after you. It is mostly air, but it stands up very straight." "You have got some colour in you now. Do not let anyone see the crumbs." "I made the demigod out of bread, so the little ones could eat it. They started with the head." "See? Bread. They all think it is the sword arm." "Sit. Eat. You can be ashamed afterwards, #, it keeps." "I have stopped making anything with a face on it. It kept turning round in the oven." "I am saving the good flour. You know what for. Do not say it out loud." | Pell bakes one loaf a year with your name on it. It is mostly air, and it stands up very straight. / Pell tells people it was the bread. Nobody can prove that it was not. |
| Master Orrin | 1,17 | nothing | "The marsh drowned my kiln, #, but I kept one coal alive, in a jar. It will fire one more load of bricks for Emberfall in the little side oven, or it will go with you. Which?" | "Fire the bricks, Master." (+10 Salvage for the village) / "I will carry it." (+20 gold) | "Bricks, #. Rows of them. Emberfall will still be standing when the rest of us are not." "Is it still warm? Do not show me. I will want it back." "I fired a brick with your name in it. It came out a little crooked. So did you." "I feel it when you come home, #. Like a stove somebody left on." "You came back cold. Sit by the kiln. Nobody argues with a kiln, #." "The fire leans toward the lake now. Thirty years, and it never leaned." "Nearly done. I have kept the last firing for you, #." | Master Orrin's kiln never goes out again. Every brick in the new Emberfall has his thumbprint in it. / Somewhere in your pack is a coal that never goes out. Master Orrin asks after it every winter. |
| Tobit the unpicker | -4,45 | nothing | "What you have learned is only a seam, #. I can take it out again." |  |    |  |


## Class quests in three steps (v0.28, answer 16)
Step 1 is the old "kill three" and still pays the class weapon. Step 2: walk to a marked place (a gold mark and a pillar of light on the map) and read who the hero was before the dream: why you, why now. Step 3: a small boss waits nearby, fought on the map tiles with its own full intro ("Your own story"); the class's own weapon style beats its style. It pays 30 gold and a potion. The villager who gave the quest (Bram, Hild, or Master Orrin at his kiln since v0.37) talks you through steps 2 and 3; Orrin also gives the Mage the quest itself. # is the hero's name.
| Quest | Steps | Place (tile) | Found there | Small boss | Its body and style | When done |
|---|---|---|---|---|---|---|
| Thirty winters | Kill three Thornlings / Find Bram's old hut in the Thornwood / Put down the Stump-father | Bram's old hut (25,18) | Four walls and no roof. On the lintel, thirty notches, and under the last one a name: #. Inside, wrapped in oilcloth, a child's axe with a red rag on the haft.  A note, in Bram's square hand:  "The night you were born the lake breathed out, and every dog in Emberfall lay down at once. Your mother said you did not cry. You listened. I cut no tree that winter. I kept one for you to grow into."   Behind the hut, the tree he kept has gone wrong. It is walking. | The Stump-father (29,15), 46 health, attack 6. A walking stump as tall as a door, rooted where it stands. It flings thorns from a distance and hates anything that comes close. | plant, ranged; hit heavy hit heavy | The stump comes down the way a good tree should, all at once. Old Bram walks out to see it on his own two feet, which he has not done in a year. "There," he says. "Now you know why it is you, #. You were listening before you could talk." |
| Aske's bow | Kill three Mothlings / Find Aske's last camp, south of the mill / Put down the Lamp-eater | Aske's last camp (8,28) | A cold fire ring, a bedroll the moths have been at, and a book in a tin. Most of it is tracks and weather. The last page is in a hurry:   "They are not eating the lamps. They are carrying the light down to HIM, under the lake, to keep him warm while he sleeps. Only one person in Emberfall hears them when they go: the quiet one, #. Somebody must tell Hild to—"   Something huge and bright is coming over the barley toward the camp. | The Lamp-eater (17,29), 42 health, attack 6. A moth as wide as a cart, still glowing with somebody else's lamplight. It hides in its own dust, then comes in with its light. | wing, magic; hit veil heavy hit | The Lamp-eater folds up like a lantern somebody has blown out, and a small, ordinary light goes up out of it and away. Hild reads the book on her doorstep all night. In the morning she says: "He said you would hear them. That is why you, #. Nobody else was listening." |
| The cold kiln | Kill three Bog-spawn / Find the flooded drain behind the reeds / Put down the Drain-mouth | The flooded drain (6,15) | Under the water, the drain stones are cut with kiln-marks, one for every firing for a hundred years. The newest ones are Orrin's. The very last is not a kiln-mark at all. It is your name, cut the day you came to him, and under it:  "Hears the dream. Keep near the fire."   He knew. He has always known what you are. The water bulges, and opens a mouth. | The Drain-mouth (9,12), 50 health, attack 6. A mouth in the reeds the size of a well, with an arm of black water. It grabs what stands beside it and pulls. | fluid, melee; hit undertow heavy hit | The Drain-mouth goes down the drain it came up, all at once, with a sound like a bath. That night the kiln draws properly for the first time since the dream began. Orrin says it to the fire, not to you:  "Yes, I knew. You hear him because the fire never let you sleep through it. That is why it is you, #. Keep near the fire."  |

## The great talent tree (v0.90)
One wheel with six sides: Might (Warrior), Wrath (Battlemage), Arcana (Mage), Vigil (Sentinel), Craft (Ranger), Guile (Rogue). One point a level and one a broken seal, about 28 in a game. You may learn any talent joined to one you hold. A side opens its two great talents when you hold 11 talents there: one or the other, for good. You carry one move: your class's own, or that of a side where you hold a strong talent; change it in the tree, outside a fight.

### Might (Warrior): Heavy blow
A long wind-up, then a blow that goes through any guard and makes the foe reel.

| Wheel | Small | Small, when you play for it | Strong talent | What it does |
|---|---|---|---|---|
| Bulwark | +8 health | Your Guard blocks 4% more | Stand and answer | Your Guard answers every blow that lands, not only the ones up close. |
| Heavy hand | Melee +1 | +8% on a reeling foe | Follow through | After a Heavy blow, your next melee strike is an Opening. |
| Blood up | +8 health | +8% melee under half health | No step back | Under half health you hit 30% harder and cannot be staggered. |
| Iron stride | +1 defense | +8% if you moved before you struck | Shoulder first | A foe you step up to reels. |


| Great talent | What it changes | Price |
|---|---|---|
| Unbroken | Once a fight a killing blow leaves you at 1 health. Your Heavy blow is ready at once and hits twice as hard. | Potions heal you half. |
| Juggernaut | Your Heavy blow breaks the ground: it hits everything around the foe. Nothing can move or stun you. | You move 1 tile less. |


### Wrath (Battlemage): Flame cut
A burning cut that flies on in a line.

| Wheel | Small | Small, when you play for it | Strong talent | What it does |
|---|---|---|---|---|
| Burning blade | Melee +1 | +8% on a burning foe | Ember edge | Your blade also counts as fire: the better of the two finds the weak spot. |
| Fed by fire | Magic +1 | +8% on the strike after a skill | Overflow | Every skill makes your next melee strike 30% harder. |
| Hot iron | Skills +6% | Burning +1 a turn | Kindled steel | Strike a burning foe and your skills come back a turn sooner. |
| Ash skin | +8 health | Spells hurt you 12% less | Do not touch | Whoever hits you up close catches fire. |


| Great talent | What it changes | Price |
|---|---|---|
| Living forge | Each skill heats your blade, up to three times. Flame cut spends the heat: +40% for each. | Guarding cools it down. |
| Blood magic | Flame cut and all your skills need no waiting. | Each one costs 5% of your health. |


### Arcana (Mage): Spellburst
A spell that hits the foe and everything beside it.

| Wheel | Small | Small, when you play for it | Strong talent | What it does |
|---|---|---|---|---|
| Fire | Magic +1 | Burning +1 a turn | Kindling | Your next spell on a burning foe is an Opening. |
| Deep water | Skills +6% | +8% on a soaked foe | Soaked through | A soaked foe moves 1 tile less and takes 15% more from every element. |
| Ember rain | +8 health | +8% on a burning foe | Spell shield | Your Guard also blocks spells, even lightning. |
| Open mind | Spells hurt you 12% less | +8% if you did not move | Quick thought | Your skills come back a turn sooner. |


| Great talent | What it changes | Price |
|---|---|---|
| Wildfire | Spellburst sets all it hits on fire, and fire burns until the fight is over. | You hit 20% less on a foe that is not burning. |
| Standing storm | Spellburst stays: a storm stands over that place for two more turns. | Its first hit is a third weaker. |


### Vigil (Sentinel): Three seals
Three arrows at once, each with another element.

| Wheel | Small | Small, when you play for it | Strong talent | What it does |
|---|---|---|---|---|
| Elements | Ranged +1 | +8% when you change the element | Spell arrow | Your arrows carry the element of your magic weapon. |
| Sigils | Magic +1 | +8% on a marked foe | First seal | Your first arrow marks the foe: magic on it lands 30% harder. |
| The line | +8 health | +8% on a foe that just came closer | One more step | A foe that comes toward you is marked, and your next shot at it is an Opening. |
| Planted | Ranged +1 | +8% if you did not move | Steady hands | If you did not move, Three seals comes back a turn sooner. |


| Great talent | What it changes | Price |
|---|---|---|
| Overwatch | A foe that comes closer is shot at once, on its own turn. | You cannot move and shoot in the same turn. |
| Storm of seals | Every third shot lets the three seals go by itself. | Plain arrows hit 15% less. |


### Craft (Ranger): Pinning shot
Pins the foe and carries you 3 tiles back; the next shot hits twice as hard.

| Wheel | Small | Small, when you play for it | Strong talent | What it does |
|---|---|---|---|---|
| Long shot | Ranged +1 | +8% from 4 or more tiles | Clear line | From 4 tiles away your arrows go through bracing. |
| Trapper | +8 health | +8% on a held foe | No way out | What you pin or snare stays held a turn longer. |
| Fleet foot | +8 health | +8% if you stepped away first | Hit and gone | After a shot you may step back 1 tile. |
| The hunt | Ranged +1 | +8% on a foe you have pinned | Finish it | Your first shot at a foe under half health is an Opening. |


| Great talent | What it changes | Price |
|---|---|---|
| Deadeye | Shots from 4 or more tiles hit 50% harder, and your leap carries you 5 tiles. | Within 2 tiles they hit 30% less. |
| The quarry | The foe you pin is yours for the whole fight: all you do to it is 25% stronger. | You no longer leap back. |


### Guile (Rogue): Vanish
Step behind the foe and stab.

| Wheel | Small | Small, when you play for it | Strong talent | What it does |
|---|---|---|---|---|
| Backstab | Melee +1 | +8% on a held foe | Between the ribs | Strikes on a staggered, snared or pinned foe hit 50% harder. |
| Venom | Poison +1 a turn | +8% on a poisoned foe | Slow death | Your blows poison. It adds up, five times over. |
| Smoke | Monsters notice you later | +8% after a blow missed you | First miss | The first blow against you in every fight misses. |
| First blood | Melee +1 | +8% on an unhurt foe | From the dark | A monster that has not noticed you loses its first turn. |


| Great talent | What it changes | Price |
|---|---|---|
| Shadowstep | Vanish is ready every second turn, and the next blow against you misses. | You have 15% less health. |
| Cutthroat | Vanish as your first blow of a fight hits three times as hard. | After that blow your Guard does nothing for one turn. |


## Arena features (v0.15)
Brood monster and champion fights (not demigods) place: one coals tile between you and the foe (a second in wide arenas), a high rock (70%) 1 to 3 tiles from you, an ember shard (50%) 2 to 4 tiles from you. Water and marsh are features too.

## Tobit the unpicker (v0.94)
In the blue cottage in Emberfall. He takes a talent out for gold and you get the point back: 10 for a small one, 25 for a strong one. Your class's start and the great choice stay for good; a talent others hang on, or a great one needs, has to wait. His quest, Three good threads: Old Greywing always leaves the moth-silver thread (he asks half the gold for everything); The Bloated One always leaves the drowned thread (he can take out everything in one go); The Gravedigger always leaves the shroud thread (the first talent of every day costs nothing).

## Boss arenas (v0.19)
A fight with a demigod, a crowned champion or Oruun loads that boss's own arena: a separate small place with its own layout, ground, props and light, not the map tiles around the boss. Hero and boss start 4 tiles apart. When the fight ends (won, lost or left) the closing notice puts you back on the map where you stood (a fall: Emberfall). Ordinary brood monsters and Nightmares still fight on the map tiles. Raised ledges (=) are high ground: ranged and magic +20% from them. Bosses without an arena of their own yet use the one for their kind (surface demigods: the Standing Stones; deep demigods: the Deep Hall; champions: a champion's den).
| Arena | Used by | Light | Features | Line |
|---|---|---|---|---|
| The Lamplit Mill Yard | Vessa | 0.5 | lamp, lamp | The mill turns with no wind. Two lamps burn in the yard, and the moths will not leave them. |
| The Drowned Mere | Hob Mire | 0.55 | pool, pool | Black water to the knee. Two pools in the reeds still run clean, and he knows where they are. |
| The Old Kiln Yard | Maudie Cinder | 0.46 | coals, coals, coals, pool, pool, coals, coals | Ash to the ankle and two kilns gone cold. One coal has been kept alive for forty years, and it has had children. |
| The Echo Quarry | The Twin in the Quarry | 0.5 | pillar, pillar, pillar, pillar | Four pillars the quarrymen never finished, and ledges cut for stone nobody came back for. Speak here and the quarry says it back, a moment late. |
| The Huntsman's Isle | Corve the Huntsman | 0.62 | reeds, reeds, reeds, reeds | A low island in black water, four stands of reed, and a hooded man on the far bank who has already seen you. |
| The Shut Gate | Brakka Thornhide | 0.62 | hedge, hedge, hedge, hedge, hedge, hedge | A round lawn no one mows, and a hedge that has been waiting to be asked to leave. |
| The Last Belfry | Saint Aldous the Hollow | 0.42 | rope, rope, rope, rope | The chapel went down into the marsh. The tower stayed up out of spite. Four ropes still hang from the great bell, and nobody has rung it in forty years. |
| Stormcrow's Perch | Skarn Stormcrow | 0.62 | cairn, cairn, cairn, cairn, cairn | The top of the crag, where the wind lives. Five cairns the shepherds built to find their way in cloud, and ledges the weather cut, two for him and two for you. |
| The Well-Bottom | Mother Silk | 0.4 | shaft, shaft, shaft, shaft | Every well in Emberfall ends here, in her lap. Four still let the daylight down. She has been meaning to see to those. |
| The Root Crown | Gorm the Root-King | 0.44 | flag, flag, flag, flag, flag | Every root in the valley comes down here and knots into a crown. Five flagstones of a road older than Emberfall still lie in the soil. Nothing grows through cut stone. |
| The Last Watch | The Rust Knight | 0.48 | colours, colours, colours | Mud, old stakes, and three standards from a war nobody remembers. He still keeps them. He will not cut at his own colours. |
| The Glass Cathedral | Nhal | 0.56 | pane, pane, pane, pane | A nave that grew out of crystal instead of being built. Four tall panes still stand in it, and every one of them shows you a little wrong. |
| Oruun's Bed | Oruun | 0.6 | none | The lake is his pillow. The stones here are warm, and something under them breathes. |
| The Standing Stones |  | 0.8 | none | An old ring of stones on a hill nobody farms. The ground remembers older fights. |
| The Deep Hall |  | 0.42 | none | A hall cut before the valley had a name. Crystal light, and your own breath loud in it. |
| A champion's den | Old Greywing, The Bloated One, Old Cairn, Bramblejack, The Gravedigger, The Weaver | 0.62 | coals, coals, rock, shard, rock | Picked bones and old fires. It has been king of this corner for a long time. |

- Lamps (Vessa): two lamp posts, solid; standing within 1 tile (diagonals count) of one makes Dust Veil fail: the blow lands. v0.27: so does Vessa standing beside one, and she drifts to a lamp to strike. Thorn walls (Brakka): six, solid, block sight; his Briar Coat grows only beside one and he walks back to one for it; fire on him burns the walls beside him (3 damage each, the coat ends); his heavy blow at a hero beside a wall lands at half and tears it out; a hero beside a wall when the coat grows is lashed for 7 less defense. Pools (Hob): two pool tiles; ending a round in one he heals 2 and is soaked (lightning x2); he moves to a free pool when he can; you can stand in one to deny it. Pools count as water (put out fire).
- Vessa, the Moth-Mother: Beside a lamp, you or she, her dust cannot hide her.
- Hob Mire, the Drowned Son: He drinks from his pools, +2 a round. Stand in one: he drains it dry. The dry hummock is high ground for bow and spell.
- Maudie Cinder: She walks into her coals to feed, +2 a round. Water puts a coal out: soak her in one, or use the butts. A coal that glows white is raked at you: leave the red tiles.
- Brakka Thornhide: Fire on him burns the hedge walls beside him. By a wall when he swings hard: it takes half, and he tears it out. Not while he grows thorns: then they lash.
- Saint Aldous the Hollow: His toll carries two tiles in here. Beside a rope when it falls: the tower answers, and he is rung. Once rung he goes for your rope. He cuts ropes: red tiles, then the bell.
- Skarn Stormcrow: Behind a cairn his lightning cannot find you, nor your shots him. From a ledge you see over the cairns. So does he.
- The Rust Knight: Under a standard when he settles, your blade goes in unanswered. Then he cuts down any standard you run to. His shield turns arrows and spells while he waits.
- Corve the Huntsman: A reed stand hides you once: no pin, and a blow out of it is an Opening. He sets stands alight: leave the red tiles.
- Mother Silk: In daylight her web binds nothing and lands softer. Then she spins that well shut.
- Gorm the Root-King: On a flagstone his quake lands at half. Then his roots drag you off the stone, toward him.
- Nhal, the Glass Saint: She catches the weapon you strike with: for two turns it comes back. Change weapons, or stand by a pane: it takes it once and bursts.
- The Twin in the Quarry: Its second blow strikes a pillar beside you instead, and cracks it. A pillar that shines will break first: use another. The ledges are high ground for bow and spell.
- Hunting (v0.16, v0.19 champions only): a crowned champion that cannot reach you gains a Hunt stack (max 3: +1 fight move, +20% next blow). Demigods do not hunt. Scars were removed in v0.19: every boss starts every fight fresh.

## Character creation (v0.19)
New game: "Who are you?" (name up to 14 letters, Woman or Man, skin, hair), then "What are you best at?" (difficulty and class). The look is drawn on the hero sprite in all three classes, on the map, in fights and in intros. Women wear their hair to the shoulder. Older saves get Man, Fair skin, Brown hair.
| Option | Choices |
|---|---|
| Body | Woman, Man |
| Skin | Pale, Fair, Olive, Brown, Dark |
| Hair | Black, Brown, Auburn, Fair, Grey, Red |

## Reading a foe and the bestiary (v0.19)
The game does not say which style or damage type is best. The fight panel describes the foe's body and its stance; style tabs show the damage type and "?" until you have hit this kind of foe with it; then "weak spot", "resisted" or "plain". Every landed strike writes what it found into the Bestiary (Journal). Every tip seen is kept in the Journal under "Tips you have seen".
| Body | What you see |
|---|---|
| Winged | Thin wings of dust, quick in the air. |
| Fluid | A sloshing body that closes over wounds. |
| Stone | Heavy stone. Blades skid; it might crack. |
| Thorn and wood | Woody limbs and thorn, dry in places. |
| Bone and cloth | Bone and grave cloth, held by habit. |
| Ash and ember | Ash and live ember; it hisses. |
| Flesh and leather | Hide and muscle, nothing strange. |
| Chitin | Hard plates over soft joints. |
| Iron | Old iron, rusted at the seams. |
| Root and soil | Root and soil; cut, it bleeds sap. |
| Glass | Glass, ringing, brittle at the edges. |
| Dream | Not quite there. No body you know. |

| Stance | Line |
|---|---|
| melee | It wants to close in. |
| ranged | It keeps its distance. |
| magic | It hangs back, gathering light. |

## Nests: broods that spread (v0.19)
At dawn, a brood with 3 or more alive that has not lost a member to you for 48 turns may (45%) send out a nest: a new monster of that brood 4 to 7 tiles from a parent's home, preferring tiles nearer Emberfall (never within 5 of the village, near a lit Emberlight or within 4 of you). It may have a temper, shows a ring of twigs on the ground, and Emberfall reports it. Kill it and the nest is broken for good. At most 5 nests alive. Broods: mothling, bogspawn, stonekin, thornling, ghoul, silkling.

- Champions rise to meet a late hero: for each level you are above its level + 1, +12% health and +0.8 attack.

## Talk of the square and bounties (v0.16)
Emberfall shows one line reacting to your last deed (within 2 days) or a mood line by Oruun's band, and a bounty: the nearest monster with a temper on the surface (Grizzled ones count 4 tiles nearer), posted by Hild from Aske's bounty book and paid by her in Emberfall once it is down (v0.30). Bounty = monster gold x2.5 (Grizzled) or x1.8, + 4 per broken seal. Tap it to head out.
- seal: Pell has put a <name> shaped out of bread in her window. "So the others know we saw it fall," she says.
- seal: The children are playing at <name> in the square. Nobody wants to be the one who loses.
- seal: Old Bram raises his cup to you across the square. "<name>. I would not have believed it."
- champ: Old Teodor has nailed a notch into the notice board for <name>. "Crowned ones do not come back," he says. "That one is done."
- champ: The smith wants to see what was left of <name>. "Bring me a piece next time. I'll make something of it."
- grizzled: They are still talking about the old <name> you brought down. It gets bigger with every telling.
- ring: Greta is washing on the marsh road again, with her mother's ring on. She sings while she does it, badly, and very loud, so the reeds know she is there.
- ring: Greta tells anyone at the well that somebody went into the reeds for her ring and came out with it, "and all their fingers".
- bounty: Hild has crossed <name> out of Aske's book with a coal from the fire. The children want to see the page.
- bounty: Old Teodor says <name> was his, really, and he was only letting you have it. Nobody argues. It is Teodor.
- fell: Wenna checks your eyes without asking. "<name> put you down. Look at how it fought, love, then go back."
- fell: Hild says she carried you in herself. "<name> is still out there. So are you. That is the important part."
- light: You can see the Emberlight at <name> from the square tonight. People keep stopping to look.
- build: The new <name> went up overnight. "You hauled the timber; we only had to stand it up," says the smith.
- build: Children keep climbing the new <name>. Nobody has the heart to stop them. "Ask the one who brought the salvage," they say.
- home: <name> are back in Emberfall. Their youngest keeps asking if the one with the lantern is real.
- home: <name> came home with a cart of pots and one goat. The goat has already been in the granary.
- home: Smoke from <name>'s chimney this morning. People stop to look at it, the way they look at the Emberlights.
- tam: Tam has told the whole square how he held the Thornwood for three days with a hatchet. By tonight it will be four days and two hatchets.
- tam: The woodcutter has started back into the Thornwood, with Tam carrying the lantern. "Not too far," says Tam, very loudly.
- watch: <name> speared a Nightmare at the fences last night and has not stopped talking about it. "Tell our hero it was a clean one."
- watch: "It came right up to the stakes," says <name>. "Then it didn't." <name> has told it nine times today.
- watch: There is a new notch on <name>'s spear. The children count it every morning.
- mark: The moth lantern stands in the square now. Before she turned, Vessa gave the lamplighters their coals. The lantern still lights itself at dusk, and the moths keep a polite distance.
- mark: People keep stopping by the moth lantern. Before she turned, Vessa gave the lamplighters their coals. The lantern still lights itself at dusk, and the moths keep a polite distance.
- snuff: Nobody can see the Emberlight at <name> from the square tonight. People keep looking anyway. "Someone will light it again," says Pell.
- snuff: Ysolde heard about <name>. "A light nobody watches is a light the dark can reach," she says, and looks at the Lamp hall.
- post: One of Ysolde's lamplighters walked out to <name> at dusk with a pole and a bag of coal. "Tell them it will not go out on my watch."
- post: The lamplighter at <name> sent a boy back with a message: "Quiet out here. Too quiet. Send bread."
- guardfell: Nobody walks <name>'s stretch of fence tonight. <name>'s lantern hangs on its hook in the square, lit, and nobody will put it out.
- guardfell: They buried <name> under the big oak with the spear. "Tell our hero we held," Wenna says. "Tell them <name> held."
- recruit: <name> has taken up the spear. It is too long for them, and they will not hear a word about it.
- recruit: <name> walks the fence for the first time tonight, very straight, very slowly. "Our hero can sleep," <name> says, to nobody.
- mill: There is new bread in the square. Pell says it tastes of moth-dust. Pell says that about everything.
- mill: The miller has chalked a moth on his door and crossed it out. "So they know," he says.
- widow: The sexton's widow has stopped listening at the chapel floor. She sweeps the steps now instead.
- widow: Somebody has put fresh candles in the crypt. Nobody will say who.
- keep: Benna turned your <name> over twice and handed it back. "That was somebody's. Wear it like it still is."
- keep: Old Teodor says he knew whoever owned that <name>. He names a different person every time he tells it.

| Feature | Rule |
|---|---|
| Burning coals | Whoever ends a round on it burns: you for 3 + Oruun band, a foe for at least 3. Foes path around it (score +40). |
| High rock | Counts as high ground for every style: x1.25 (multiplies with a higher tile for ranged and magic). Raised 0.32 in the view. |
| Ember shard | Step on it: +6 health, next strike +3. Used up. |
| Water / marsh | End a round in it: your burning is put out; a foe in it is put out and soaked (storm x2). |

## Weapons
| Weapon | Style | Type | Power | Price | Rule | Notes |
|---|---|---|---|---|---|---|
| Woodcutter's axe | melee | slash | +0 |  |  | Slash. |
| Hunting bow | ranged | arrow | +0 |  |  | Arrow. |
| Kiln-ember rod | magic | fire | +0 |  |  | Fire. |
| Thornhide Maul | melee | crush | +2 |  | snare | Crush, +2 attack. Every blow snares: hits on a snared foe deal +3, and a Toll stuns it. |
| Corve's Longbow | ranged | arrow | +3 |  | pierce | Arrow, +3 attack. Shots ignore bracing. |
| Prism Staff | magic | prism | +1 |  |  | +1 attack. Always casts whichever element the foe is weakest to. |
| Bram's felling axe | melee | slash | +2 |  |  | Slash, +2 attack. Thirty winters of Thornwood oak are in the haft. |
| Aske's recurve | ranged | arrow | +2 |  |  | Arrow, +2 attack. Horn and yew, strung for moths that fly at night. |
| Kiln-heart rod | magic | fire | +2 |  |  | Fire, +2 attack. A coal from the old kiln, still burning inside the iron. |
| Quarry hammer | melee | crush | +0 | 35 | breaker | Crush. Breaker: goes through a raised guard and smashes it, and cracks two shell plates at once. |
| Fowler's sling | ranged | crush | +0 | 30 | stagger | Stone (crush). Stagger: a foe you hit moves 1 tile less on its next turn. |
| Rain-glass wand | magic | water | +0 | 35 | soak | Water. Every hit soaks the foe: lightning on it does double, and fire on it goes out. |


Smith weapons (v0.18): Quarry hammer, Fowler's sling, Rain-glass wand. You hold one weapon per style; in a fight, tapping the style you are already in swaps to your next weapon of that style, free (no move, no turn). Breaker: ignores bracing, cracks a second shell plate. Stagger: the foe moves 1 tile less on its next turn. Soak: the foe is soaked 2 turns (lightning x2) and any fire on it goes out.
## Skills (taken from demigods)
| Skill | Style | Type | Cooldown | From | What it does | Combo |
|---|---|---|---|---|---|---|
| Dust Veil | ranged |  | 3 | Vessa | The next attack against you misses. Your next blow from inside the dust is an Opening: +50%. | If the foe is burning, the dust ignites. |
| Undertow | magic | water | 2 | Hob Mire | Water. Strike, and heal for 60% of the damage you deal. Leaves the foe soaked. Out in the world, it parts fords. | Stormcall deals double to a soaked foe. |
| Kindle | magic | fire | 3 | Maudie Cinder | Fire. Set the foe burning for three turns; the burn ignores defense. Out in the world, it burns thickets and webs. | Dust Veil ignites a burning foe for a burst. |
| Toll | melee | crush | 3 | Saint Aldous | Crush. Raise the bell this turn. It falls with your next move, in any style, for massive damage that cannot miss. | Stuns a snared foe: it loses its next move. |
| Stormcall | magic | air | 2 | Skarn | Air. Lightning cannot miss and ignores bracing. | Double damage to a soaked foe. |
| Riposte | melee |  | 3 | The Rust Knight | The next attack against you is blocked completely, and you answer it with a double melee blow. | The answer counts as a melee hit: it snares with the Maul. |
| Echo | any |  | 2 | The Twin | Works in any style. Use the last skill you used again, straight away, whatever its cooldown. | Doubles up any other skill. |
| Silk Snare | ranged |  | 2 | Mother Silk | The foe is snared for three turns (every hit +3) and loses any veil or bracing. | A Toll on a snared foe stuns it. |
| Quake | magic | earth | 3 | Gorm | Earth. Heavy damage that tears down bracing and thorns, doubled against a braced foe. Out in the world, it breaks rubble. | Doubled against a braced foe. |

## Keepsakes (v0.76, loot moments)
Two Epic keepsakes per class, each making that class's own special better. They ride in the pack (no gear slot). One is carried by the first brood monster that grows grizzled (it glints on the map), one by the first crowned champion you beat; once each a game, only for your class. Their own card at the top of the win screen and their own chime.
| Keepsake | Class | Carried by | Effect |
|---|---|---|---|
| Drover's iron grip | Warrior | a grizzled monster | Worn smooth by somebody else's hand. Your Heavy is ready a turn sooner. |
| Ox-hide pauldron | Warrior | the first champion | Still smells of the yard. After your Heavy it reels for two moves, not one. |
| Owl-feather fletching | Ranger | a grizzled monster | Grey, soft, silent. Your pin is ready a turn sooner. |
| Trapper's barbed line | Ranger | the first champion | A coil of wire with a knot nobody taught you. Your pin holds it two moves, not one. |
| Cracked star-lens | Mage | a grizzled monster | It sees further broken. Your Spellburst reaches 3 tiles round the target, not 2. |
| Kiln-glass phial | Mage | the first champion | Warm, though nothing is in it. What your Spellburst catches takes the whole blow, not most of it. |


## Item sets (v0.18)
| Set | Pieces | Bonus with all pieces worn |
|---|---|---|
| Huntsman's set | Huntsman's hood + Greywing ring | Still hunter (Ranger only): when you Aim, you also mend 3. |


## Gear
Five slots: armour, talisman, back, two rings. Smith stock: Quilted jerkin, Ranger's leathers, Hedge-witch robe, Riveted brigandine, Traveller's cloak, Deep quiver, Ash-grey mantle, Hearth wardstone, Ember focus, Flint ring, Feather ring, Coal ring, Iron band, Runed hauberk, Rogue's cloak, Starglass ring, Padded gambeson, Duelist's coat, Scout's jacket, Kiln-worker's robe, Drover's cloak, Whetstone charm, Fletcher's charm, Candle charm, Runner's ring, Healer's ring.

Rarity (v0.17, v0.24 answers 9 and 26): Common grey = smith basics; Fine green = smith build gear; Rare blue = drops, chests, quests and the bridge-class pieces; Epic purple = champion trophies; Legendary amber = Ysolde's lantern; gold Relic = demigod gear. Weapons: starting = Common, class-quest = Rare, demigod = Relic. Bridge gear makes its own side's move 15% stronger.

| Item | Rarity | Slot | Effect | Price | Source |
|---|---|---|---|---|---|
| Quilted jerkin | Common | armour | +1 defense. | 30 | smith |
| Barkhide vest | Relic | armour | +1 defense, +8 max health. |  | Brakka Thornhide |
| Rust Knight's mail | Relic | armour | +2 defense. Melee blows on you lose 30%. Iron draws lightning: air hits you 50% harder. |  | The Rust Knight |
| Silkweave vest | Rare | armour | +1 defense. Arrows and spit lose 25% in the silk. |  | a chest under the Silk Hollows |
| Mirror-glass plate | Relic | armour | +1 defense. Spells on you lose 30%. Glass hates weight: crushing blows hit 30% harder. |  | Nhal |
| Aldous's lullaby bell | Relic | talisman | While you wear it, every night raises the Stir 1 less: the saint's bell still rings him back to sleep. |  | Saint Aldous the Hollow |
| Ember heart | Relic | talisman | Dream ground costs you 1 step instead of 2, and the dream cannot gnaw at you. |  | Maudie Cinder |
| Hearth wardstone | Common | talisman | While you wear it, Emberfall's Hearth holds back 2 more Stir every dawn. | 55 | smith |
| Waking eye | Rare | talisman | Your skills hit 20% harder. But the eye is his: every fight you start raises the Stir by 1. |  | a pilgrim's purse |
| Moth-dust cloak | Relic | back | The first attack against you in every fight passes through dust and misses. |  | Vessa |
| Stormcrow's mantle | Relic | back | In a fight you move 4 tiles a turn instead of 3. |  | Skarn Stormcrow |
| Huntsman's hood | Relic | back | Monsters on the map notice you 2 tiles later. |  | Corve the Huntsman |
| Bog-wrap | Rare | back | Out in the valley you mend 1 health every hour. |  | Bog-spawn drop (25%) |
| Traveller's cloak | Common | back | +6 max health. | 35 | smith |
| Flint ring | Fine | ring | Melee strikes +2. | 40 | smith |
| Feather ring | Fine | ring | Ranged strikes +2. | 40 | smith |
| Coal ring | Fine | ring | Magic strikes +2. | 40 | smith |
| Drowned ring | Relic | ring | Potions heal 10 more. |  | Hob Mire |
| Sexton's ring | Rare | ring | After every fight you win, mend 5 health. |  | the sexton's widow (quest) |
| Thorn ring | Rare | ring | Anything that hits you in melee takes 2. |  | Thornling drop (25%) |
| Echo stone ring | Relic | ring | +1 defense. |  | The Twin in the Quarry |
| Root-crown ring | Relic | ring | +10 max health. |  | Gorm the Root-King |
| Greywing ring | Epic | ring | Ranged strikes +2, and +3 more at night: moths see best in the dark. |  | Old Greywing |
| Bog-hide coat | Epic | armour | +12 max health. Water and fire hit you 30% softer. |  | The Bloated One |
| Cairnstone plate | Epic | armour | +3 defense. Heavy: in a fight you move one tile less each turn. |  | Old Cairn |
| Bramble ring | Epic | ring | Melee strikes +2, and anything that hits you in melee takes 2. |  | Bramblejack |
| Gravedigger's lamp | Epic | talisman | Once in every fight, a blow that would drop you leaves you on 1 health instead. Each time it saves you, The Stir rises by 3. |  | The Gravedigger |
| Hedge-witch robe | Fine | armour | Magic strikes +2. No defense. | 45 | smith |
| Ranger's leathers | Fine | armour | +1 defense, ranged strikes +1. | 40 | smith |
| Riveted brigandine | Common | armour | +2 defense, +4 max health. | 60 | smith |
| Deep quiver | Fine | back | Ranged strikes +2. | 40 | smith |
| Ash-grey mantle | Fine | back | Magic strikes +1. Spells on you lose 15%. | 45 | smith |
| Ember focus | Fine | talisman | Your skills hit 15% harder. | 50 | smith |
| Iron band | Common | ring | +1 defense, +4 max health. | 35 | smith |
| Moth-wing ring | Rare | ring | Magic and ranged strikes +1. |  | Mothling drop (25%) |
| Grit ring | Rare | ring | +1 defense, melee strikes +1. |  | Stone-kin drop (25%) |
| Salt ring | Rare | ring | +6 max health, magic strikes +1. |  | Crypt Ghoul drop (25%) |
| Runed hauberk | Rare | armour | +1 defense, melee and magic strikes +1. Battlemage gear: your Flame cut hits 15% harder. | 70 | smith |
| Rogue's cloak | Rare | back | +4 max health, melee and ranged strikes +1. Rogue gear: your Vanish hits 15% harder. | 70 | smith |
| Starglass ring | Rare | ring | Ranged and magic strikes +1. Sentinel gear: your Three seals hit 15% harder. | 65 | smith |
| Ysolde's lantern | Legendary | talisman | Skills hit 10% harder, magic strikes +1. Once you have lit three Emberlights for Ysolde, your first blow in every fight sets the foe on fire, whatever your class. |  | Ysolde the lamplighter (quest) |
| Ember-welded plate | Epic | armour | +3 defense, +8 max health. Nothing that burns can make it any hotter: fire on you loses 30%. | 150 | the Emberfall forge |
| Mothglass lens | Epic | talisman | Your skills hit 20% harder, and a foe's veil of dust never hides it from you. | 140 | the Emberfall forge |
| Weaver's shawl | Epic | back | Webs and pinning shots cannot hold you: your skills stay free and you can always change style. |  | The Weaver |
| Miller's apron | Rare | armour | +1 defense. After a blow has missed you, your next one hits 25% harder. |  | a chest in the Mill Road |
| Moth-lamp | Rare | talisman | You hit 12% harder on a marked foe, with every weapon. |  | a monster in the Mill Road |
| Eel-skin coat | Rare | armour | +1 defense. A soaked foe hits you 20% weaker. |  | a chest in the Reed Marsh |
| Reed whistle | Rare | talisman | Rain follows you: every foe starts the fight soaked. |  | a monster in the Reed Marsh |
| Kiln coat | Rare | armour | +1 defense, fire hurts you 30% less. After a spell has hit you, your next blow lands 30% harder. |  | a chest in the Ashlands |
| Ash ring | Rare | ring | A foe that falls while it burns mends you 8. |  | a monster in the Ashlands |
| Briar collar | Rare | talisman | Whoever hits you up close is poisoned. |  | a chest in the Thornwood |
| Barbed hook ring | Rare | ring | A foe that is pinned, netted or snared bleeds for 3 every turn. |  | a monster in the Thornwood |
| Bell-rope ring | Rare | ring | A blow you block makes the foe reel: it moves 1 tile less. |  | a chest in the Sunken Chapel |
| Burial shroud | Rare | back | Under half health, everything hits you 25% weaker. |  | a monster in the Sunken Chapel |
| Spider-silk sash | Rare | back | Your class move also snares the foe: hits on it land +3. |  | a chest in the Webwood |
| Widow's thimble | Rare | ring | You hit 15% harder on a foe that reels or is pinned, netted or snared. |  | a monster in the Webwood |
| Feather mantle | Rare | back | On the first turn of a fight you move 2 tiles further. |  | a chest in Stormcrow's Perch |
| Lightning glass | Rare | talisman | Everything you do with storm hits 20% harder. |  | a monster in Stormcrow's Perch |
| Oxblood plate | Rare | armour | +2 defense. Every blow that hits you hardens it: 1 less from the next, up to 3, until the fight ends. |  | a chest in the Rustfield |
| Soldier's buckle | Rare | talisman | Your strike after a guard hits 25% harder. |  | a monster in the Rustfield |
| Reed cloak | Rare | back | If you moved this turn, the foe hits you 20% weaker. |  | a chest in the Huntsman's Mere |
| Falcon ring | Rare | ring | Your first shot in every fight hits 40% harder. |  | a monster in the Huntsman's Mere |
| Echo bell | Epic | talisman | Once in every fight your class move echoes: it is ready again at once. |  | a chest in the Echo Quarry |
| Split ring | Rare | ring | Every third blow you land hits 40% harder. |  | a monster in the Echo Quarry |
| Root-woven vest | Rare | armour | +1 defense. A turn in which you did not move mends 2. |  | a chest in the Rootwood |
| Toadstool charm | Rare | talisman | Your poison takes 3 more every turn. |  | a monster in the Rootwood |
| Three-colour ring | Rare | ring | Change the element from one blow to the next and it hits 18% harder. |  | a chest in the Glass Fields |
| Robe of splinters | Rare | armour | Magic strikes +1. In a turn in which you used a skill, spells hurt you 40% less. |  | a monster in the Glass Fields |
| Moth-king's mantle | Epic | back | At night and in the Deep you hit 12% harder. |  | Old Greywing (champion) |
| Swollen gourd | Epic | talisman | After you drink a potion in a fight, the next blow on you lands at half. |  | The Bloated One (champion) |
| Crown of thorns | Epic | talisman | Anything that hits you in melee takes 4. |  | Bramblejack (champion) |
| Gravedigger's coat | Epic | back | Every foe you kill mends a tenth of your health. |  | The Gravedigger (champion) |
| Keystone | Epic | talisman | If you did not move this turn, the foe hits you 20% weaker. |  | Old Cairn (champion) |
| Weaver's ring | Epic | ring | Hitting a foe that reels or is pinned, netted or snared mends 3. |  | The Weaver (champion) |
| Padded gambeson | Common | armour | +1 defense, +8 max health. | 45 | smith |
| Duelist's coat | Fine | armour | +1 defense, melee strikes +1. Your first blow in a fight hits 15% harder. | 60 | smith |
| Scout's jacket | Fine | armour | +1 defense, ranged strikes +1. From 4 or more tiles you hit 10% harder. | 60 | smith |
| Kiln-worker's robe | Fine | armour | Magic strikes +2. You hit 10% harder on a burning foe. | 60 | smith |
| Drover's cloak | Fine | back | Melee strikes +2. | 40 | smith |
| Whetstone charm | Fine | talisman | Melee strikes +2. | 50 | smith |
| Fletcher's charm | Fine | talisman | Ranged strikes +2. | 50 | smith |
| Candle charm | Fine | talisman | Magic strikes +2. | 50 | smith |
| Runner's ring | Common | ring | +4 max health. On the first turn of a fight you move 1 tile further. | 55 | smith |
| Healer's ring | Common | ring | Potions heal 6 more. | 45 | smith |
| Dust pouch | Rare | talisman | The first time you drop under half health in a fight, the next blow on you misses. |  | Mothling drop (25%) |
| Slime-slick coat | Rare | armour | +8 max health. Fire on you goes out after one turn. |  | Bog-spawn drop (25%) |
| Gravel ring | Rare | ring | Everything that crushes hits 15% harder. |  | Stone-kin drop (25%) |
| Thorn-sap vial | Rare | talisman | Your first blow in every fight poisons the foe, two deep. You need no talent for it. |  | Thornling drop (25%) |
| Grave-wax ring | Rare | ring | Every foe you kill mends 4. |  | Crypt Ghoul drop (25%) |
| Silk-wound ring | Rare | ring | Your first blow in every fight makes the foe reel: it moves 1 tile less. |  | Silkling drop (25%) |
| Nightmare pendant | Rare | talisman | Every skill you use mends 2. |  | Nightmare drop (25%) |
| Tempered mail | Epic | armour | +2 defense. Your class move hits 15% harder, whichever you carry. | 160 | the Emberfall forge |
| Bellows charm | Epic | talisman | Every skill you use makes your class move ready a turn sooner. | 150 | the Emberfall forge |
| Butcher's ring | Epic | ring | Hitting a foe that reels mends 4. | 140 | the Emberfall forge |
| Quicksilver ring | Rare | ring | At full health you move 1 tile further in a fight. |  | monsters that are Swift (sometimes) |
| Giant's hide | Rare | armour | +18 max health. |  | monsters that are Hulking (sometimes) |
| Red scarf | Rare | back | Under half health you hit 18% harder. |  | monsters that are Frenzied (sometimes) |
| Plated shawl | Rare | back | +2 defense. |  | monsters that are Shelled (sometimes) |
| Ember-stitched cloak | Rare | back | The fire you set burns a turn longer. |  | monsters that are Ember-touched (sometimes) |
| Lamp-miner's harness | Epic | back | +8 max health, melee strikes +1. Leather and iron rings, made to carry a pick all day. |  | The lamp-miners' side room (a secret, Warrior) |
| Lamp-miner's sling-bag | Epic | back | +1 defense, ranged strikes +2. They hunted rats down here, and never missed one. |  | The lamp-miners' side room (a secret, Ranger) |
| Lamp-miner's candle | Epic | talisman | Your skills hit 15% harder, +4 max health. It has been burning in the dark for forty years and is no shorter. |  | The lamp-miners' side room (a secret, Mage) |
| Warden's axe-ring | Epic | ring | Stand fast answers 3 harder. Iron, worn smooth on the inside. |  | The Gate-warden's cell (a secret, Warrior) |
| Warden's bow-ring | Epic | ring | An aimed shot also staggers: the foe moves 1 tile less next turn. Horn, with a groove for the string. |  | The Gate-warden's cell (a secret, Ranger) |
| Warden's eye-ring | Epic | ring | Guard against a big move you heard coming and it blocks 80%, not 60%. Glass, and something moves in it. |  | The Gate-warden's cell (a secret, Mage) |

## Materials and brews
Every brood kill leaves its material (1, sometimes 2). Wenna in Emberfall brews them; you carry up to 3 of each brew.

| Material | From |
|---|---|
| Moth dust | Mothling |
| Bog jelly | Bog-spawn |
| Quarry grit | Stone-kin |
| Thorn barb | Thornling |
| Grave salt | Crypt Ghoul |
| Silk thread | Silkling |
| Dream ash | Nightmare |

| Brew | Needs | Effect |
|---|---|---|
| Fire flask | 1 Moth dust + 1 Thorn barb | Throw it up to 4 tiles: 10 fire damage that ignores defense, and it burns for 2 turns. Does not stir Oruun. |
| Silk net | 2 Silk thread | Throw it up to 5 tiles: the foe cannot move for 2 turns, and it is snared (hits +3). |
| Blinding grit | 2 Quarry grit | Throw it up to 2 tiles: its next attack misses (not a quake). |
| Potion | 1 Grave salt + 1 Bog jelly | Wenna bottles grave salt and bog jelly. One kind of drink: a potion heals, puts out fire on you and shakes off silk and pins. |
| Ash candle | 2 Dream ash | Burn it from your Kit: The Stir falls by 6, and the dream around you burns back. |

## Bodies
| Body | Weak to | Shrugs off |
|---|---|---|
| Winged | arrow, fire | crush, earth |
| Fluid | air, fire | crush, arrow, water |
| Stone | crush, water | slash, arrow, fire |
| Thorn and wood | slash, fire | arrow, water, earth |
| Bone and cloth | crush, air | arrow, slash |
| Ash and ember | water, crush | fire, arrow |
| Flesh and leather | slash, arrow |  |
| Chitin | crush, fire | slash, arrow |
| Iron | water, air | slash, arrow, fire |
| Root and soil | slash, fire | water, earth, crush |
| Glass | crush, earth | fire, air, water |
| Dream |  |  |

## The twelve demigods and Oruun
Demigods grow with every broken seal: +22% health and +1.35 attack per seal, plus +1 to +3 attack from the first seal on. Order on the map is open; Vessa on the Mill Road is the first goal.

| Demigod | Site | Style | Body | Health | Attack | Def | Pattern | Gives | XP | Gold |
|---|---|---|---|---|---|---|---|---|---|---|
| Vessa, the Moth-Mother | Mill Road | magic | wing | 46 | 7 | 0 | hit / veil / heavy / veil | Dust Veil | 12 | 14 |
| Hob Mire, the Drowned Son | Reed Marsh | ranged (undertow: magic) | fluid | 52 | 7 | 1 | undertow / hit / hit / heavy | Undertow | 16 | 16 |
| Maudie Cinder | The Ashlands | magic (hit: melee, heavy: melee) | ember | 60 | 7 | 2 | kindle / hit / heavy | Kindle | 16 | 22 |
| Brakka Thornhide | Thornwood | melee | plant | 64 | 8 | 3 | briar / heavy / hit | Thornhide Maul | 20 | 20 |
| Saint Aldous the Hollow | Sunken Chapel | melee | bone | 80 | 9 | 2 | hit / charge / toll / hit | Toll | 24 | 35 |
| Skarn Stormcrow | Stormcrow's Perch | ranged (storm: magic) | wing | 50 | 7 | 1 | hit / storm / hit / storm | Stormcall | 20 | 24 |
| The Rust Knight | The Rustfield | melee | iron | 96 | 14 | 3 | hit / riposte / heavy / riposte | Riposte | 24 | 30 |
| Corve the Huntsman | The Huntsman's Mere | ranged | flesh | 66 | 9 | 1 | pin / hit / heavy / pin | Corve's Longbow | 24 | 30 |
| The Twin in the Quarry | Echo Quarry | melee | stone | 62 | 9 | 2 | heavy / echo / hit / echo | Echo | 22 | 26 |
| Mother Silk | The Webwood | ranged | chitin | 84 | 10 | 2 | web / hit / heavy / web | Silk Snare | 26 | 32 |
| Gorm the Root-King | The Rootwood | magic (hit: melee) | root | 76 | 10 | 2 | quake / hit / brace / hit | Quake | 28 | 34 |
| Nhal, the Glass Saint | The Glass Fields | magic | glass | 74 | 10 | 2 | prism / hit / heavy / prism | Prism Staff | 28 | 40 |
| Oruun, the Sleeper | Oruun's Shore | magic | dream | 320 | 12 | 3 |  | Dream |  |  |

### Demigod voices
- **Vessa, the Moth-Mother** (Demigod of lamplight). "Every lamp in Emberfall is mine, little thing. You have walked by my light your whole life." "Put out your hand. See if you can find me." Tell: She fights with dust and light: magic. Her dust swallows one blow at a time. Falls: "Keep it, then. The dust was always going to settle on someone."
- **Hob Mire, the Drowned Son** (Demigod of the marsh). "Father sleeps and I am so hungry. The marsh only sends me frogs." "You look warm. Come under. I will give some of it back." Tell: He spits from a distance, then pulls with something that is not his hands. Falls: "Oh. It is cold when it goes the other way."
- **Maudie Cinder** (Demigod of the hearth). "The kiln has been cold forty years and I have kept one coal alive the whole time." "Come closer, love. You look like you would burn beautifully." Tell: She throws fire, then swings the poker. Falls: "Mind the coal. Feed it and it will feed you. It burns thorns and webs alike."
- **Brakka Thornhide** (Demigod of the hedge). "A hedge is a wall that grew itself. I am the gate in it, and the gate is shut." "Push if you like. Everything that pushes me bleeds." Tell: His hide is a hedge. Whatever touches him is torn. Things that do not touch him are not, and a hedge burns. Falls: "Hnh. Gate is open. Take the big branch. It is yours now."
- **Saint Aldous the Hollow** (Demigod of the last bell). "I rang for every burial in this valley. Then for the valley. Now I ring for visitors." "Kneel. It is easier if you are already kneeling." Tell: Old bone under old cloth, and a bell the size of a door. When it comes down, a raised shield will barely slow it. Falls: "At last. Someone else can carry the hour."
- **Skarn Stormcrow** (Demigod of the high wind). "Nobody climbs up here. You must be lost, or greedy." "Good. I like greedy. Hold your shield up nice and high for me." Tell: He throws feathers like knives, then calls lightning. Lightning goes through steel, but it cannot strike what it cannot find. Falls: "Ha! Take the sky, then. See how long you can hold it."
- **The Rust Knight** (Demigod of the last war). Rust flakes off him with every breath. He has been standing guard on this field since the war ended, and nobody told him. "Strike, then. I have answered every blade this valley ever raised." Tell: When he settles his guard, he answers any blade that touches him, twice over, and his shield turns arrows and spells. Falls: "Relieved. At last. Take the answer. I am tired of giving it."
- **Corve the Huntsman** (Demigod of the chase). A hooded man on an island nobody can reach, stringing a bow taller than he is. "You crossed the water. Good. Prey that swims is prey that thinks." Tell: His pinning shots nail you in place: you cannot change how you fight for a turn. Get close and he is only leather. Falls: "Fair hunt. Take the bow. Aim lower than you think."
- **The Twin in the Quarry** (Demigod of echoes). "You found the way in." "The way in." "Whatever you do here, you do twice." "Twice." Tell: Solid quarry stone. Whatever one face does, the other does again, harder. Falls: "Quiet now." "...quiet."
- **Mother Silk** (Demigod of the deep wells). Something very large has been knitting in the dark for a very long time. "Every well in Emberfall ends in my lap, sweetling. I hear all their wishes." Tell: Her webs bind your gifts: for a turn you can only strike, guard or use fire. Falls: "Keep the thread. Pull it tight and anything stays where you put it."
- **Gorm the Root-King** (Demigod of the under-soil). The roots of every tree in the valley meet here, in a crown. "Above, they cut. Below, I hold. Stand still while the ground decides about you." Tell: When he quakes, the ground comes up under you: dust will not save you from that, but a raised guard will. Falls: "The ground will listen to you now. Not forever. Long enough."
- **Nhal, the Glass Saint** (Demigod of reflections). A cathedral grown out of crystal, and in it something that shows you yourself, slightly wrong. "Cast at me. Please. I love to see a spell from the inside." Tell: Her prism catches whatever you strike with and throws it back at you for two turns. Falls: "Look at that. A crack all the way through. Take the light; it was only borrowed."
- **Oruun, the Sleeper** (God of dreams). The lake stands up. It has a face, and the face is asleep, and it is turned toward you anyway. "Whose dream are you?" Tell: He dreams at you first. Then he wakes into his children: first the ones that fight up close, then the ones that fight from afar, then the ones that fight with spells. Each time he weaves their tricks into one of his own. You learned every one of them already; he does them all at once.

## Broods
| Monster | Brood | Style | Body | Health | Attack | Def | Pattern | Move | Hunts within | XP | Gold |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Mothling | Brood of the Moth-Mother | magic | wing | 16 | 4 | 0 | hit / hit / heavy | 4 | 5 | 4 | 4 |
| Bog-spawn | Brood of the Drowned Son | ranged | fluid | 22 | 5 | 0 | hit / heavy / hit | 2 | 4 | 5 | 5 |
| Stone-kin | Brood of the Quarry | melee | stone | 30 | 6 | 2 | hit / hit / heavy | 2 | 4 | 7 | 8 |
| Thornling | Brood of the Hedge | melee | plant | 26 | 6 | 1 | hit / heavy / hit | 3 | 4 | 6 | 6 |
| Crypt Ghoul | Brood of the Last Bell | melee | bone | 30 | 7 | 1 | hit / hit / heavy | 3 | 5 | 8 | 8 |
| Silkling | Brood of Mother Silk | ranged | chitin | 26 | 6 | 1 | hit / heavy / hit | 4 | 5 | 8 | 8 |
| Nightmare | A piece of the dream, walking | magic | dream | 24 | 7 | 0 | hit / heavy / hit | 3 | 6 | 6 | 5 |
| The Stump-father | What grew out of the tree Bram spared | ranged | plant | 46 | 6 | 1 | hit / heavy / hit / heavy | 2 | 3 | 20 | 20 |
| The Lamp-eater | The moth that ate Aske's lamp | magic | wing | 42 | 6 | 0 | hit / veil / heavy / hit | 3 | 3 | 20 | 20 |
| The Drain-mouth | What pushes the marsh up the kiln drain | melee | fluid | 50 | 6 | 1 | hit / undertow / heavy / hit | 2 | 3 | 20 | 20 |

Spawns: 6 mothling, 6 bogspawn, 11 stonekin, 2 stonekin (deep), 6 thornling, 2 thornling (deep), 9 ghoul, 3 ghoul (deep), 4 silkling (deep), 8 silkling. A killed brood monster comes back after 40 turns (or when you sleep), with a new temper.

## Tempers (v0.13)
Brood monsters are not all alike. On spawn and respawn, 55% get a temper (the first Mothling never does; the second is Swift, the third Hulking). A brood monster left alone for two days or more may grow Grizzled at dawn (30% a dawn), and Emberfall tells you.

| Temper | Health | Attack | Fight move | Spoils | Rule |
|---|---|---|---|---|---|
| Swift | ×0.85 |  | +2 | ×1.25 | Swift: it moves 2 further, strikes first, and darts off after it bites. |
| Hulking | ×1.6 | +1 | -1 | ×1.6 | Hulking: huge and slow. It braces, then hits like a cart. Keep your distance and wear it down. |
| Frenzied | ×1 |  |  | ×1.3 | Frenzied: hurt it past half and it turns savage (+3 attack). Finish it fast, or guard when it snaps. |
| Shelled | ×1.05 |  def +3 |  | ×1.3 | Shelled: +3 defense, but every blow that lands cracks one plate off. Many small hits beat one big one. |
| Ember-touched | ×1 |  |  | ×1.3 | Ember-touched: its blows set you burning. Kill it quickly, or a potion puts the fire out. |
| Grizzled | ×1.35 | +1 |  | ×1.6 | Grizzled: left alone, it grew old and mean (+35% health, +1 attack). It carries more, too. |

## Crowned champions
| Champion | Brood | Style | Body | Health | Attack | Def | Pattern | Best met at | Where | Trophy |
|---|---|---|---|---|---|---|---|---|---|---|
| Old Greywing | Mothling | magic | wing | 74 | 9 | 1 | hit / veil / heavy / veil | level 4 | roosts in the far pines past the mill | Greywing ring |
| The Bloated One | Bog-spawn | ranged | fluid | 66 | 8 | 1 | undertow / hit / heavy / hit | level 5 | wallows in the reeds at the top of the marsh | Bog-hide coat |
| Bramblejack | Thornling | melee | plant | 90 | 11 | 2 | briar / hit / heavy | level 6 | keeps the far edge of the Thornwood, by a glowing shard | Bramble ring |
| Old Cairn | Stone-kin | melee | stone | 132 | 18 | 3 | brace / heavy / riposte / heavy | level 8 | stands guard in the deep quarry, under Echo Quarry | Cairnstone plate |
| The Gravedigger | Crypt Ghoul | melee | bone | 90 | 12 | 2 | hit / charge / toll / hit | level 7 | digs in the far corner of the chapel yard | Gravedigger's lamp |
| The Weaver | Silkling | ranged | chitin | 114 | 17 | 2 | web / hit / pin / heavy | level 8 | spins in the deep wells, west of the Silk Hollows | Weaver's shawl |

## Places
| Site | Layer | Tile | Holds |
|---|---|---|---|
| Emberfall | surface | 1,41 | the village |
| Mill Road | surface | 19,29 | Vessa, the Moth-Mother |
| Reed Marsh | surface | 5,15 | Hob Mire, the Drowned Son |
| Thornwood | surface | 27,18 | Brakka Thornhide |
| Sunken Chapel | surface | 5,3 | Saint Aldous the Hollow |
| Stormcrow's Perch | surface | 5,-11 | Skarn Stormcrow |
| The Ashlands | surface | -13,32 | Maudie Cinder |
| Echo Quarry | surface | 43,12 | The Twin in the Quarry |
| The Huntsman's Mere | surface | -13,20 | Corve the Huntsman |
| The Webwood | surface | -10,-7 | Mother Silk |
| The Rustfield | surface | 25,5 | The Rust Knight |
| The Rootwood | surface | 42,28 | Gorm the Root-King |
| The Glass Fields | surface | 16,5 | Nhal, the Glass Saint |
| Oruun's Shore | surface | 40,-8 | Oruun, the Sleeper |
| Old Orchard | surface | 6,24 | event: Sleepwalkers in the orchard |
| Pilgrim's Stair | surface | 16,11 | event: The pilgrim on the stair |
| Dream Spring | surface | 13,18 | event: The dream spring |

Chests: 20. Dream shards: 6.

## Quests
Quests marked with a class are that class's own: taken from the start, shown first in the Journal, hidden for other classes.

| Quest | Class | Giver | Ask | Need | Pay |
|---|---|---|---|---|---|
| Moths at the mill |  | The miller | "They come at dusk, straight for the flour, a few at a time. Be near Emberfall when it gets dark and stop three before they reach the mill. Every sack you save, I pay for." | protect: stop 3 Mothlings flying for the mill at dusk (3 sacks) | up to 25 gold and flour for Emberfall |
| The washerwoman's ring |  | Greta the washerwoman | "Something spat on my sheets on the marsh road and they blew into the reeds. My mother's ring was pinned in the corner of one. I cannot go in there, # . You can." | Search the reeds where her sheets blew (3 places, the ring is in the second searched) | 2 potions and 15 gold |
| The woodcutter's boy |  | The woodcutter | "My boy Tam took the handcart into the Thornwood for kindling the night the hedge-things woke. He is alive: he shouts at them. He will not come out for me. He might for you." | Find Tam in the Thornwood / Walk him home to Emberfall | your choice: his old boots, the kindling, or his purse |
| The crypt will not stay shut |  | The sexton's widow | "Something in the crypt under the chapel keeps knocking. Put three of them back down." | 3 Crypt Ghoul, then a choice (The third one) | her husband's ring, or something else |
| Webs in the wells |  | The innkeeper | "Our well comes up full of thread. Something under it is breeding. Three, and I'll pay well." | 3 Silkling | 45 gold |
| The crowned ones |  | Old Teodor the trapper | "Every brood has a crowned one: older, bigger, meaner. They hold the far corners and they never come back once they fall. Put down three and I'll give you my best." | 3 champions | 60 gold and 2 potions |
| Thirty winters | Warrior | Old Bram, who taught you the axe | "The hedge-things walked out of the Thornwood and took my felling axe with them. I am too old to go after it. Put down three of them, north-east of here, and the axe is yours. It always liked you better." | 3 Thornling | Bram's felling axe (+2 melee) |
| Aske's bow | Ranger | Hild, the huntsman's widow | "Aske went out after the moths that eat the lamplight and the moths came back without him. Three of them, for him. Then take his bow; it should not hang on a nail." | 3 Mothling | Aske's recurve (+2 ranged) |
| The cold kiln | Mage | Master Orrin at the kiln | "Marsh water came up the drain the night the dream started and put my kiln out. Thirty years it never went out. Something in the reeds east of here is pushing the water. Kill three and I will fire you a proper rod." | 3 Bog-spawn | the Kiln-heart rod (+2 magic) |
| The last lamplighter |  | Ysolde, the last of the lamplighters | "Forty years I lit those braziers, every dusk, lake shore to quarry. We were the Moth-Mother's once, before she turned: she gave us the coals. The night the god lay down they all went cold at once, and the guild went with them. I am too old for the hills. Light them again. Bring the first one back and you carry my lantern. Three, and its old flame is yours as well. It knows the way." | 3 Emberlights | Ysolde's lantern, then the flame in it |
| The quarrymen stopped coming home |  | A quarryman's daughter | "Six of them went up to the old quarry. We hear them some nights, all saying the same thing a moment apart." | 4 Stone-kin | (story) |
| Three good threads |  | Tobit the unpicker | "I can take out what you have learned, #, but my thread is poor and my hands are slow. Three old crowned things carry better: the grey moth, the swollen one in the marsh, and the one who digs behind the chapel. Each of them has a thread on it. Bring me those." | one thread each from Old Greywing, The Bloated One and The Gravedigger; each always leaves it | a better unpicker with every thread |

Find (v0.30): the washerwoman's quest: three glints in the reeds at 4,12 / 7,17 / 3,20; walk onto one to search it; the ring is always in the second searched; pays 2 potions and 15 gold. Bounties (v0.30, answer 17): Hild keeps Aske's bounty book, names a grown monster (a temper or grizzled), and pays in Emberfall when it is down: its gold, 6 + 2 per broken seal Salvage, 2 of its material, and every second bounty a ring for your style (flint, feather, coal) or a potion. Mother Silk's well-bottom (v0.30): four shafts of daylight; her web on a hero in a shaft lands at 60% and binds nothing, then that shaft is spun shut. First-time fight tips show for two turns; a boss arena's own key line shows all fight.
Protect (v0.75): the miller's moths. Once the job is taken, at 18:00 on the surface a flight of up to 3 Mothlings (3 minus those already stopped) appears 9 to 12 steps by land from Emberfall and flies 2 tiles a turn for the village (no leash), a dashed ember line from each to Emberfall on the map. They turn on you like any monster once you are in sight. One within 3 tiles of Emberfall spoils a sack (3 sacks). Stop 3: 10 gold + 5 a sack and 4 Provisions a sack; lose all 3 sacks: 10 gold. Choice (v0.75): the third Crypt ghoul of the widow's quest is her husband; after the fight you choose: his ring (Sexton's ring) or she sits with him (the Stir -8, +1 potion, no ring).
Bring someone home (v0.29): the woodcutter's quest is taken at the board; Tam waits in the Thornwood at 30,18 under a gold mark; walk beside him and he follows one step behind; within 2 tiles of the square he is home and the woodcutter offers a choice (event below). A fall on the way sends him back. Storm cairns (Skarn's perch, v0.29): solid; a cairn between two tiles blocks sight unless either stands on a ledge; Skarn flies to a ledge he can hit from.

## Events
- **Sleepwalkers in the orchard**: A dozen villagers shuffle between the apple trees, eyes shut, all walking toward the lake. Whatever Oruun is dreaming, they are in it. Choices: Turn them around and walk them home (The Stir falls by 8. You lose 6 health.); Follow them and see what they are after (Find 25 gold. The Stir rises by 8.).
- **The pilgrim on the stair**: A man kneels on the stair below the Gate, whispering one word over and over at the lake. Each time he says it, the water shivers. Choices: Put a hand over his mouth (The Stir falls by 6.); Kneel beside him and learn the word (+2 attack for good. The Stir rises by 12.).
- **The dream spring**: Water runs uphill here, out of the stream and into a stone basin. It glows faintly. This is the god leaking. Choices: Drink from the basin (Full heal and +5 max health. The Stir rises by 10.); Pile stones over the spring (The Stir falls by 10.).
- **Tam is home**: The woodcutter does not say anything for a long time. Then he cuffs Tam round the ear and holds on to him with the other arm. "Take what you want, #. The boots were always going to be yours. But take what you want." Choices: His old boots (You walk 1 tile further every turn); The kindling, for Emberfall (+15 Salvage for the village); His purse (+30 gold, and a potion).
- **The third one**: This one does not knock. It sits against the crypt wall, turning a ring round and round on a finger that is mostly bone. When you stand over it, it says a name. Hers.The sexton's widow is waiting at the chapel door, #. She heard it too. Choices: Put him down, and take her the ring (Her husband's ring is yours: after every fight you win, mend 5); Bring her down to sit with him (The Stir falls by 8. +1 potion. No ring).
- **Behind the water**: The water comes down in front of you like a door. There is room on the ledge to sit.Do you want to stay here until it gets light, #? Choices: Put the lamp down and wait (); Not now ().
- **A red scarf**: There is a red scarf on the mooring post. It was not here when you lit the lamp.It is wet through, though it has not rained, and it is tied on with care: a double knot, the way you tie one on somebody else. Choices: Take it with you (); Leave it where it is ().
- **Old Bram**: "The thing about oak, #, is that you never want to cut it in the—" He stops. He is looking at the scarf.It is a while before he says anything. "My mother made two. Same wool. He was always cold on the water.""Forty years he ran that ferry. Last night he ran it, he took a girl over, with a lamp, and the boat came back. Just the boat." He puts out a hand and does not touch it. "I can keep it. Or you can tie it back where he left it. I cannot choose, #. You do it." Choices: "Keep it, Bram." (); "I will tie it back." ().
- **The spring after dark**: The water has gone still. There is light in it, and it is not the moon. Choices: Look into the water (); Drink ().

## Dream shards (lore)
1. **A shard of dream, caught in the thorns**: A child's voice, from very far down: "Sleep, little lake..." The thorns were planted to keep this one in. Someone did not want it found.
2. **A shard of dream, on the Huntsman's isle**: "...you were Anath, before you were Oruun..." So his name is not his name. The huntsman guarded this the way you guard a grave.
3. **A shard of dream, on the Stormcrow's ledge**: "...and the valley was yours to keep..." From up here you can see how the whole valley curls around the lake like something asleep on its side.
4. **A shard of dream, among the coffins**: "...so we rang the bell and you lay down..." The saint was ringing to keep him asleep. Not for the dead. For him.
5. **A shard of dream, in the glass**: "...and we gave you a smaller name, to fit a smaller sleep." Oruun is a lullaby name. A name for a sleeper. Anath is the name of something awake.
6. **A shard of dream, where the echoes start**: "...sleep, Anath. Sleep while we keep you." If you said that name to him, he would have to hear it. He would have to be what it names, even for a moment.

## Chest finds
- Under the reeds at the marsh's edge: a whetstone shard, still wet. +2 attack.
- A smuggler's box in the barley stubble. 40 gold.
- In a hollow log in the pinewood: a woodsman's flask, still corked, and his day's pay in a twist of cloth. +1 potion, 20 gold.
- Wedged in a fallen hedge: a heartstone, warm as a hand. +10 max health.
- Behind the chapel, half buried: two potions, corked and cool.
- Under Mother Silk's dripping roof: a vest woven from her old thread.
- A pilgrim's purse, long abandoned. 60 gold, and a glass bead with a pupil in it that follows you.
- Among the roots: a sliver of root-iron that takes an edge. +2 attack.
- Behind the last sheaves, where the millers ate their bread: a chest nobody came back for.
- Half sunk, tied to a root with good rope. Somebody meant to come back at low water.
- Under a skin of ash, still warm on one side. The lock has melted open.
- The thorns have grown round it and not into it. You find the way they left.
- A verger's chest. The hymn book on top has been read to pieces.
- Wrapped, and hung low. It takes a while to cut it down.
- Wedged under a cairn, out of the wind. Three black feathers keep the lid.
- A quartermaster's box. The list inside the lid is long, and every line but one is crossed out.
- A hunter's cache, dry as a bone under turf and reeds.
- The lid falls shut behind your hand, and a moment later you hear it again.
- The roots hold it up to you like a tray.
- You see what is in it before you open it.

## Secrets (v0.34)
Hidden until found: when you walk within 4 tiles motes rise from the spot; walk up beside it (1 tile) and it is yours, with a short find, 6 experience and a reward; a gold star marks it on the map after (v0.35: larger, and a soft shimmer sounds the first time you come within 4). The charcoal-burners' gap (v0.35) opens the living thorns at [[28,16],[28,15]] without fire.
| Secret | Kind | Map tile | Text |
|---|---|---|---|
| The charcoal-burners' gap | living | s 28,16 | The living thorns here are not living all the way through. Someone has cut a low road under them and kept it cut: the stems are charred at the ends, the way a burner trims them, and there is a smell of old smoke. Fresh boot-marks go in. Nobody from Emberfall walks the Thornwood any more, (hero). Somebody does.Behind the thorns, a cold fire-pit, a burnt pot, and, stuck in the bark of the last stem, a sliver of something that glows. |
| The lamp-miners' side room | loot | d 25,15 | One stone in the corridor wall rings hollow. It comes out in your hands, (hero), and behind it is a room the size of a cart, cut square: three pegs, three bundles in oilcloth, and a slate with a miner's mark for each. "Axe-hand. Bow-hand. Lamp-hand. Whoever comes down after us, take yours and leave the rest."Nobody has. You take yours. |
| The ferryman's tally | story | s 9,18 | Wrapped in eel-skin under a flat stone in the reeds: a tin box, and in it a ferryman's tally. Forty years of crossings to the Gate, one notch a soul, back when the Gate still opened. The last line is in a shakier hand: "Took the lamp-girl over. Would not pay. Said he would settle it when he woke."Under the tally, twenty old coins with a sleeping face on them, and a stoppered potion someone meant to come back for. You put the stone back the way you found it, (hero). |
| The old skeps | living | s 1,23 | Behind the last apple trees, three straw skeps sit on a plank, half sunk in nettles. They should be empty. They are humming. Wenna's mother kept bees here before the lamps went out, (hero), and nobody ever told the bees.The comb is heavy and dark gold. You take a piece and leave the rest. They let you. |
| The Gate-warden's cell | loot | d 12,9 | Halfway down the west walk, the wall has a door in it, iron, rusted to the frame. It gives on the third shove, (hero). A cell: a cot, a peg, a slate of names with every name struck through but one, and his own at the bottom, not struck. "Kept the road. Kept the lamp. Waited."On the peg hang three rings on a cord: one scratched with an axe, one with a bow, one with an eye. You take yours. The other two you leave for whoever comes next. |
| The children's wall | story | d 17,25 | Low down on the wall, at the height a child would reach: chalk. A big face asleep in a lake, drawn round and round until the chalk ran out. Twelve small people round it holding hands, each with a mouth drawn open, singing. Under them, in careful letters: THE TWELVE SING HIM DOWN.Someone has rubbed out three of the twelve and drawn them again, crooked and with teeth. At the very edge, smaller, a thirteenth with a lamp and no face. Under that, in a grown-up's hand: whoever comes.You find you know the tune they were singing, (hero). You hum it on the way out. |
| The dry ledge | loot | s 14,-4 | There is a mark on the big rock, (hero), an arrow someone cut and someone else tried to rub out. It points at the waterfall. You put your arm through the water, then the rest of you.A dry ledge, just wide enough to sleep on. A pack hangs from a root. In it, a purse, a stoppered potion, and a note: "Lake is louder tonight. Going down to tell it to be quiet. Back by supper."The bread beside it is older than you are. The ledge goes on, back into the dark. |
| The landing lamp | living | s -15,13 | The ferry tied up here. There is still a groove in the post where the rope ran, and a lamp on a pole with its glass wiped clean. No oil, no wick, no boat. But no dust either, (hero). Somebody comes and wipes the glass.You fill it from your own flask and strike a light. It takes at once, as if it had only been waiting to be asked. |
| The broken court | story | s 45,7 | The figure has no face left, but someone cut words round its feet, and moss has kept them. You clear it with your thumb. "We were twelve and he was tired. We sang until he slept. None of us thought to ask what he would dream."Below, twelve small cups are worn into the stone, in a ring, as if a great many people had stood here and touched each one in turn. You find you have done it too, (hero). |
| Orchard Spring | living | s 14,37 | Below the little fall the pool goes still, and you can see right down to the stones. Apples from the old trees have rolled in and lie there, red as the day they dropped. A tin cup hangs from a nail in the bark. Somebody has scratched on it: FOR ANYONE.You are anyone, (hero). You drink. |

## The arenas turn on you (v0.60)
Warned the turn before with a chip, a sound and red tiles. Corve: after a plain or heavy blow he sights a fire arrow on the reed stand nearest you; it and the four tiles round it burn 2 turns. Maudie Cinder: after a plain blow a coal within 4 tiles of you glows white; the tiles round it burn 2 turns. The Twin: once a fight, while all four pillars stand, it breaks the pillar beside you before the echo. Hob Mire: the pool you end a turn in runs dry, and he drinks 6 from it.

## Oruun weaves (v0.61)
The twelve demigods are his children, and he fights with their tricks woven together. A weave every 3, 2, 2, 1 turns by stage, warned the turn before; there is always a safe tile in reach. He gains 4 attack each time he wakes further. Stage 1, Lullaby: the dream closes over the whole bed, only the quiet stars are safe. Stage 2, Echoing bell (Aldous, Brakka, the Rust Knight, the Twin): the bell falls on you, thorns grow there for 3 turns, he waits behind +4 guard, and the echo falls where you stand next. Stage 3, Drowned storm (Hob, Silk, Skarn, Corve): water rises in three places, you have 1 move less, lightning runs through the water; then it spills outward while the middle is dry, and Corve aims at you. Stage 4, Burning glass (Gorm, Nhal, Cinder, Vessa): the floor cracks in your row and column and their mirror, fire fills the cracks for 3 turns, and he steps elsewhere in dust; after the first, glass comes together with the bell or the storm.

## Stands in front of a hurt friend (v0.36)
When a brood monster (not a champion, a story boss or a Nightmare, never in your first fight) drops to 40% health or less and another of its own kind stands within 3 tiles of you (or the one it called is already beside you), that one steps in front of it, once a fight ("steps in front!", footfalls and a scrape, chip "Guards its hurt mate"). The hurt one limps back, grey, onto the tile its brood-mate left; the brood-mate fights you fresh (stepping in is its turn). When it falls, the hurt one is cornered and fights on with the health it had (it cannot run). A net or a snare on the hurt one keeps it in front. The foe bar shows a small mark for each of its kind within 7 tiles (red: coming to help; grey: the hurt one behind).
## Hild's sling for the Ranger (v0.36, answer 68)
After your first kill, Hild in Emberfall lends a Ranger the fowler's sling (ranged, crush), so stone need not wait for the smith: Hild takes it off the nail by the door. "Aske's. Arrows skip off stone, [hero]. A stone does not."
## The watch meets them (v0.37, answer 74)
From Waking, only 25% of new Nightmares are sent to snuff an unguarded Emberlight; the rest march on Emberfall itself. A marching Nightmare keeps 2 tiles off a lit brazier (one more if a lamplighter guards it), so it skirts the edge of a light and comes in by the roads; one sent for a light stops at the light's edge (3 tiles) and only that one can snuff it. The first hour a Nightmare comes within the watch's reach of Emberfall, a horn sounds on the watchtower, the log says where it came from, a red burst and "the watch!" mark it, and the guards go out.

## The Journal (v0.37, review 3 cut 4)
One line per quest (icon, name, next step); tap to open the giver's words and every step. Finished quests share one line. The Twelve Seals and the Stir card stay; Lullaby shards, Crowned ones, Bestiary, Tips are four tiles that open under them.

## The lamp-miners' side room (v0.36)
A secret in the deep's long east corridor ([25,15]): A loose stone. You take the Epic piece made for your class: warrior Lamp-miner's harness, ranger Lamp-miner's sling-bag, mage Lamp-miner's candle.
## Calls its brood (v0.35)
A brood monster (not a champion, a story boss or a Nightmare, never in your first fight) at 80% health or less, still above 30%, with another of its own kind within 7 tiles, spends its turn calling, once a fight ("it calls its brood!", a call sound, chip "Help in N: finish it"). The other one walks in across the tiles with a red count over its head and is beside you after 2 of the caller's turns, or after one if it stood within 4 tiles ("its brood-mate is here!"). Kill the caller first and the other turns back for home, unless it is already beside you: then it fights you next, without its charge (v0.79); if it got to you, it fights you as soon as the caller falls, charging.
## Class pills (v0.35)
Every weapon, skill and piece of gear in the Kit and at the smith names the class it suits: melee Warrior, ranged Ranger, magic Mage; bridge gear names its bridge (Rogue, Battlemage, Sentinel); the Huntsman's set is the Ranger's; gear for no one style says Any class. A star marks your own.
## Smarter monsters (v0.34)
Runs for its brood: a brood monster (not a champion, a story boss, a Nightmare or a Frenzied one) at 30% health or less turns and runs once a fight, two tiles at most, away from you and toward home (never your very first monster) ("runs for its brood!", chip "Running: catch it"). On its next turn, if you stand beside it or it is netted or snared, it is cornered and fights on; otherwise it gets away: the fight ends, nothing is won, and it is home and whole. Walls: a foe that cannot reach you walks the real path round walls (answer 69). Aldous (answer 79): after a plain blow in his belfry he hacks at the bell rope nearest you within 2; the tiles round it go red; on his next turn its bell falls there (his attack +8 to you if you stay, 60% through a guard; 8% of his health if he stands in it), and that rope is gone.

## A nest grows (v0.38, review 3 plan item 7)
Every dawn a nest nobody has broken lays an egg; the eggs show on its twig ring on the map (one to three), and a full ring throbs. At 3 eggs it hatches: a young one of its brood (a plain monster, its own temper roll) crawls out on a free tile beside it, at most 2 times a nest. The evening before, Emberfall says it is full and hatches at dawn. The one on the nest never runs: below 30% health it stands over its eggs instead ("guards its eggs", a growl, chip "On its nest: will not run"). Breaking it crushes the eggs: each pays one of the brood's material and 2 Salvage, on top of the nest's 3.

## The old skeps (v0.38, living world)
A secret in the orchard ([1,23]): Straw hives in the nettles. Wenna's mother's bees, still working. Once found, the skeps stand there; by day bees work the orchard round them, and once a day (a new day) walking up beside them gives a comb: +10 health (a hum, a sweet note, "+N honey"). Honey drips from the skeps while a comb is waiting. The square talks about it.

## The Gate-warden's cell (v0.39, builds and loot)
A secret in the deep's long west walk ([12,9]): A door in the corridor wall. An iron door with a kept lamp above it marks the place before you find it. You take your own class's Epic ring: warrior Warden's axe-ring (Stand fast answers 3 harder. Iron, worn smooth on the inside.); ranger Warden's bow-ring (An aimed shot also staggers: the foe moves 1 tile less next turn. Horn, with a groove for the string.); mage Warden's eye-ring (Guard against a big move you heard coming and it blocks 80%, not 60%. Glass, and something moves in it.). Each strengthens only its own class's way (answer 76); a tag and a chime when it wakes.
## Class specials (v0.40, the director 22 Dec, answers 98 to 101)
Each class has its own special whatever weapon it holds, on a cooldown like the demigod skills, with no new bar. Built one class a run, Warrior first.
- Warrior: Heavy. A longer wind-up (a gold "heavy" tag and a rising growl), then a strike with the weapon in hand at x1.6, in that weapon's damage type (answer 101). It goes straight through bracing and makes the foe reel (1 tile less on its next move). The price: you are off balance, and the foe's next blow on you lands x1.25 (tag "off balance!"). Ready again 3 turns later. Tag "heavy!", a deep crack; on the pixel map a gold glow while it winds up and a shock ring where it lands.
- Walking outside fights (v0.86): one tap goes on for up to 3 ordinary walks; an hour passes and the world moves after each. It stops before a monster would notice you, when you lose health, when anything opens, and on a second tap. Fights are unchanged.
- The lands redrawn (v0.88, looks only): ChatGPT's art for all sixteen views, px/lands002.png. No rule, tile or save changed.
- Lasting bonuses (v0.87): a land is completed when its demigod has fallen. At 6 and 12 completed lands every walk outside fights is 1 tile longer. Badges in the Kit, under You.
- Ranger: Pinning shot (v0.50; Binding bolt with a magic weapon, Hamstring with a melee one). A short draw (a green "pin" tag and a creaking string), then a blow at x2 in the held weapon's damage type. The foe is pinned: on its next move it cannot take a single step. v0.85: you spring back up to 3 tiles (never out of your own range), so a close blow finds nobody; your next blow on it is an Opening of x2; an arrow that pins is not halved by stone; a mirror (Nhal, Prism) gives back only what an ordinary shot would have done. Openings (Aim, Deadeye) add to it as to any shot. Ready again 3 turns later. Tag "pinned!", a thunk; on the pixel map an arrow and a green ring at its feet through its turn.
- Mage (area spells, the target and every foe on the tiles around it): to come.
- Mage: Spellburst (v0.56). A short gathering (a violet "burst" tag and a rising rush), then a blow at x1.25 in the held weapon's damage type, and every other foe within 2 tiles of the target takes 70% of it. Those foes start their own fight that much down (never below 1 health; gone when the brood wakes again). It blows a dust veil away. The button counts who it will catch, and they wear a violet ring. Ready again 3 turns later. In a boss's arena there is nobody else to catch.
## The children's wall (v0.40, story and lore)
A secret in the deep's long south walk ([17,25]): Chalk on the wall. The lamp-miners' children drew the god asleep in the lake and the twelve who sang him down; three redrawn with teeth; a thirteenth with a lamp and no face, "whoever comes". Finding it lowers the Stir by 3, once; the square starts humming the old lamp song.
## Four secrets in the new land (v0.68)
- The dry ledge ([14,-4], loot): There is a mark on the big rock, #, an arrow someone cut and someone else tried to rub out. It points at the waterfall. You put your arm through the water, then the rest of you.A dry ledge, just wide enough to sleep on. A pack hangs from a root. In it, a purse, a stoppered potion, and a note: "Lake is louder tonight. Going down to tell it to be quiet. Back by supper."The bread beside it is older than you are. The ledge goes on, back into the dark.
- The landing lamp ([-15,13], living): The ferry tied up here. There is still a groove in the post where the rope ran, and a lamp on a pole with its glass wiped clean. No oil, no wick, no boat. But no dust either, #. Somebody comes and wipes the glass.You fill it from your own flask and strike a light. It takes at once, as if it had only been waiting to be asked.
- The broken court ([45,7], story): The figure has no face left, but someone cut words round its feet, and moss has kept them. You clear it with your thumb. "We were twelve and he was tired. We sang until he slept. None of us thought to ask what he would dream."Below, twelve small cups are worn into the stone, in a ring, as if a great many people had stood here and touched each one in turn. You find you have done it too, #.
- Orchard Spring ([14,37], living): Below the little fall the pool goes still, and you can see right down to the stones. Apples from the old trees have rolled in and lie there, red as the day they dropped. A tin cup hangs from a nail in the bark. Somebody has scratched on it: FOR ANYONE.You are anyone, #. You drink.
Rewards: the ledge 30 gold and a potion; the landing lamp burns every night; the court lowers the Stir by 3, once; the spring mends 15 health, once a day, by walking up to it.

## The world remembers (v0.78, batch 21; echoes.js)
- The Old Orchard: the morning after the sleepwalkers a row of work boots stands outside the inn (0,42), one pair missing. You walked them home: footprints to the apple trees, the boots full of apples. You followed them: footprints from the lake to the inn door, the boots full of lake sand. Either way +1 potion and Stir -3. The next morning the row is whole; two days later it is gone.
- The Reed Marsh: when Hob falls, rib tips show in the reeds; at the next dawn the pools have sunk and an old boat stands at 8,17. A little carved boat lies in it: Stir -3. The pools stay solid.
## More at the four quiet places (v0.69, batch 17; places.js)
- Pinefall: touch the rock again for the listening room (lamp, moon, closed mouth). End turn beside the ledge at night, say yes: the hours pass until 7:00 and that night's rise of the Stir is taken back, once a game. Later nights, by Stir step: "You wait. Behind the water there is nothing at all. You had forgotten what nothing sounds like." "You wait. Nothing. Then you catch yourself listening for him, and stop." "You wait. The water holds. You can feel him through the rock now, but you cannot hear him." "You wait. The water is only just loud enough tonight." "You wait. For the first time there is something under the sound of the water. You leave before you can make out the words."
- The Empty Landing: 10 hours after the lamp is lit a red scarf hangs on the post; wet footprints from 21:00, dry by noon. Take it to Old Bram, whose brother was the ferryman. He keeps it (prints stop): Old Bram is never seen without a red scarf. In the hard winter he lends it to nobody. Or you tie it back: The ferry lamp still burns on the west water. Every spring the scarf on the post is a new one, and Bram says he has no idea who knits them.
- The Broken Court: a light in a cup for every broken seal; touch the statue to hear up to three new voices, from before they turned.
  - Vessa: "I held the light, so the others could see his face. He looked at me last of all. I thought that was a kind of thanks."
  - Hob Mire: "I was the smallest, so I stood in the shallows and held his hand. It was too big to hold. I held a finger."
  - Brakka Thornhide: "I stood with my back to him, in case anything came. Nothing came. Nobody told me I could turn round."
  - Saint Aldous the Hollow: "I kept the time. One, and breathe, and two. I have not been able to stop counting since."
  - Skarn Stormcrow: "I told the wind to hush, and it did, which it never had before. I should have wondered why."
  - Maudie Cinder: "I warmed the stones where he lay down. He said, that is nice, Maudie. Nobody had ever said it was nice."
  - The Twin in the Quarry: "We sang the low part. There was only one of us, then."
  - Corve the Huntsman: "I did not sing. I watched the trees and moved my lips. I never told the others."
  - Mother Silk: "I made him a cover out of what we had. It was not long enough. You could see his feet, poor love."
  - The Rust Knight: "I swore I would stand until he woke. He asked me not to swear it. I was young."
  - Gorm the Root-King: "I let the ground go soft under him. It has never quite gone hard again."
  - Nhal: "I held up a glass, so he could see himself asleep. He smiled at it. I have been trying to get that smile back ever since."
- Orchard Spring after dark: look (stars, then violet from Waking, then a dark presence when Oruun stirs; it recalls one thing you did) or drink (the daily cup).

## Badly hurt (v0.38, looks)
At 40% health or less any foe in a fight sags, sways and pants, with a "badly hurt" tag and a whimper the first time: the moment it may run, call or hide behind a brood-mate.

## Folded win cards (v0.38)
The skill, weapon, relic, gear and trophy cards on a win screen show their name and one short line; tap one ("more") to open the rest.

## Not yet in the game (planned)
- Further monster health steps once the targets hold (answer 51). More secrets (a story find in the deep, a Thornwood shortcut). Boss counters for Hob, Cinder, the Twin, Corve and Oruun, once the director picks them (questions.md). A reason to replay. Settings (last). More look options are not planned for now (answer 31).
