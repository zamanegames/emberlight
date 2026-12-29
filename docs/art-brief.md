# Oruun Sleeps: story, world and characters

For whoever draws. The look is **Lantern Gothic**. The format of the files: [`art-technical-spec.md`](art-technical-spec.md). What the game looks like today: [`../art/README.md`](../art/README.md).

## 1. The game in one minute

- **Genre:** a turn-based fantasy RPG for phones, played in portrait with one thumb. Exploring a hand-made valley, tactical fights on a grid, loot, talents, a village you rebuild.
- **Premise:** the gods sleep. **Oruun, the Sleeper**, the god of dreams, lies under a lake. His twelve children, the **demigods**, each keep one seal on the Gate under the lake. The hero beats them one by one, takes their gifts, and at the end faces Oruun himself.
- **The clock:** a meter called **the Stir** (0 to 100) rises every night and with every broken seal. As it rises, Oruun's dream spreads out of the lake across the map as a creeping violet haze, and **Nightmares** climb out of it. If the Stir reaches 100, the village falls asleep forever.
- **Tone:** quiet, folk-tale, melancholy but warm, with dry humour. Lamplight against a dreaming dark. Think *a lantern at dusk in an autumn valley*: Studio Ghibli warmth, Hollow Knight melancholy, Pokémon boss moments. Not gory, not grimdark, not cute-chibi.
- **Feel targets:** Pokémon-style boss entrances, Into the Breach-style readable tactics, Stardew Valley-style cosy village.
- **First map:** "Emberlight", 3 to 4 hours of play. The free core game is one map, 12 demigods and Oruun.

## 2. The world: the Emberlight valley

A 65 × 65 tile map, with further lands you enter. Emberfall lies in the south-west, Oruun in the far north-east; hedgerows, cliffs and rivers divide the land, roads join it. Key places:

| Place | What it looks like |
|---|---|
| **Emberfall** (village, south-west) | Houses of its own round a square: inn, chapel, herbalist, bakery, carpenter, smithy and cottages, with a granary, watchtower, lamp hall and palisade the player builds. Eight houses start abandoned and are restored as families come home. Windows glow at night. |
| **Oruun's Shore** (far north-east) | A big still lake. At its centre the water holds *stars*, even by day: the god's dreaming face lies under it. |
| **Emberlights** (8 across the map) | Old stone lamps or braziers the hero relights. Lit ones hold back the dream. A key visual: warm fire against violet dream. |
| **The lands of the demigods** | Every demigod has a land of its own, each with its own colours, trees and air: Mill Road (Vessa), the Reed Marsh (Hob Mire), the Ashlands (Maudie Cinder), the Thornwood (Brakka), the Sunken Chapel (Saint Aldous), Stormcrow's Perch (Skarn), the Rustfield (the Rust Knight), Huntsman's Mere (Corve), Echo Quarry (the Twin), the Webwood (Mother Silk), the Rootwood (Gorm), the Glass Fields with their cathedral (Nhal; maps you enter). |
| **The quiet places** | Pinefall, the Empty Landing, the Broken Court, Orchard Spring. No enemies, no signs. |
| **The Deep** (underground layer) | Caves with blue crystals and glowing mushrooms, empty old halls, the dens of the crowned champions. |

**Season and light:** autumn. Orange, red and gold trees, yellow grass, dirt paths. There's a full day and night cycle: plain daylight, **gold dusk**, **blue moonlit night** with warm light pools from lanterns, windows, braziers and fires.

## 3. Characters

### The hero: three paths, picked at the start
| Path | Who | Look |
|---|---|---|
| **Warrior** (melee) | A woodcutter who swings first. | Axe, chainmail or quilted jerkin, sturdy. |
| **Ranger** (ranged) | A hunter from the high pines. | Bow and quiver, hooded cloak. |
| **Mage** (magic) | A kiln-keeper's apprentice who hears the dream. | Staff or ember-rod, robe, a little glow. |

The talent tree leads to three more: **Rogue** (Vanish: smoke and a stab from behind; plum hood), **Battlemage** (Flame cut: a burning blade; dark coat, ember scarf) and **Sentinel** (Three seals: three arrows of three elements; white and gold).

### Villagers
Bram (woodcutter, grumpy-kind), Hild (keeps a lamp lit for a lost husband), Pell (cheerful), Orrin (old potter at a kiln in the marsh), Benna the smith, village guards ("the watch") with lanterns.

### Monsters ("broods", one per demigod)
| Monster | Body | Look idea |
|---|---|---|
| **Mothling** | wings | A dusty moth the size of a dog, drawn to lamps. |
| **Bog-spawn** | fluid | A walking lump of marsh water, spits. |
| **Stone-kin** | stone | A small quarry golem. |
| **Thornling** | thorn and wood | A walking bramble. |
| **Crypt Ghoul** | bone and cloth | A shrouded skeleton from the chapel yard. |
| **Silkling** | chitin | A pale cave spider. |
| **Nightmare** | dream | A piece of Oruun's dream walking around: violet, starry, wrong. |

Bigger "crowned champions" exist for each (Old Greywing the giant moth, the Bloated One, Bramblejack and others).

### The 12 demigods (bosses)
| Demigod | Looks like |
|---|---|
| **Vessa, the Moth-Mother** | A great moth-woman made of lamplight and dust. Her arena is a mill yard with two lamps. |
| **Hob Mire, the Drowned Son** | A bloated, hungry child of the marsh, half water. |
| **Maudie Cinder** | An old hearth-witch with a poker, made of ash and embers. |
| **Brakka Thornhide** | A giant whose hide is a hedge. |
| **Saint Aldous the Hollow** | Old bone under old cloth, carrying a bell the size of a door. |
| **Skarn Stormcrow** | A crow-man on a crag, throwing feathers like knives and calling lightning. |
| **The Rust Knight** | A knight rusted in place on the battlefield, with a shield. |
| **Corve the Huntsman** | A hooded archer with a bow taller than himself. |
| **The Twin in the Quarry** | Two faces of quarry stone that echo each other. |
| **Mother Silk** | A huge spider-mother knitting in a well-bottom. |
| **Gorm the Root-King** | A king of knotted roots wearing a root crown. |
| **Nhal, the Glass Saint** | A saint made of crystal who shows you yourself, slightly wrong. |
| **Oruun, the Sleeper** (final boss) | The lake stands up. It has a face, asleep, made of the night sky (stars moving inside it), violet and pink light, and it is turned toward you anyway. |

## 4. How the game looks and plays on screen

- **Phone portrait, about 390 × 844 points.** Everything has to read at that size.
- **Camera:** top-down three-quarter view (like *Pokémon*, *Stardew Valley* or *Zelda: A Link to the Past*). Flat 2D, no 3D.
- **Grid:** the map is a grid of square tiles. **32 × 32 pixels per tile**. About 12 tiles across the screen. Fights happen right on the map tiles: the hero moves up to 3 to 6 tiles, then acts. Reachable tiles show as soft blue frames, tiles the enemy can hit as red frames.
- **Map screen layout, top to bottom:**
  1. A thin top bar: the **Stir** meter, five segments with the step name (Quiet, Restless, Waking, Rising, Oruun stirs).
  2. A stats row: Health bar, level, gold, potions, Seals x/12.
  3. The world view (most of the screen), with a minimap in the top corner and a "Next goal" card.
  4. A bottom bar of buttons: End turn, Kit, Journal, Zoom, Sound.
- **Fight screen:** the world view shrinks to the top half, showing the hero, the enemy and the grid. The enemy's name plate and health bar sit on top. Below are the buttons that go with the weapon in hand (Strike, Guard, the move, spells, skills), a slim row with Satchel and Retreat, and two log lines. What the enemy will do next stands on its card, opened by tapping its name. Big damage numbers pop over heads, with tags like "weak spot!" and "opening!".
- **Boss entrances:** a full-screen card with the boss's name, title and one spoken line, Pokémon-style.
