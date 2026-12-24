# Art slots: how new art drops into the game (v0.48, 22 Dec 2026)

Every drawing the game can take has a **slot** (its address). ChatGPT names the slot in its delivery; one command checks the files and puts them in. No game code changes. Anything not in the list keeps the drawing it has now, so a half-finished set is safe.

## The message to paste to ChatGPT with the next art request
```
From now on every asset in your manifest needs a "slot": the place in the game it fills. The game puts it there by itself.
Deliver one JSON file as before: { "batch", "message_to_claude", "assets": [ ... ] }. For each asset:
  "slot": from the list below, spelled exactly      "name": the PNG file name
  "base64": the PNG      "sha256": its checksum      "frame_ms": time per frame, for animations
Hero sheets also need "hands": where the weapon hand is, as [row][frame] = [x, y, 1 if the weapon is behind the body].
Transparent background, exact size, no upscaling, light from the top left, no baked glow or shadow.

SLOTS
foe/<name>/idle, /attack, /hurt   one row of square frames (demigods 96x96, 4 frames = 384x96), feet at the bottom edge
   all nine later demigods are in since v0.57   (Oruun: foe/oruun in 144 px frames, arena/oruun/den; the giant god/oruun is retired since v0.71; since v0.73 he is drawn from b19.png, see the end of this page)
   champions (attack and hurt in since v0.57): c_moth, c_bog, c_stone, c_thorn, c_ghoul, c_silk (64x64 frames = 256x64)
arena/<boss>/den      480x320, the whole painted floor and walls, one plate, matching that boss's map in game/src/arenas.js
arena/<boss>/arch     64x64, over the middle of the north wall (optional)
arena/<boss>/<thing>  a strip of 32 px wide frames, 32, 48 or 64 px high:
   twin/pillar  corve/reeds  brakka/hedge  aldous/rope  skarn/cairn  silk/shaft  gorm/flag  rust/colours  nhal/pane
   changes during a fight (v0.60, all in): corve/reeds-warn, -burning, -burnt  twin/pillar-cracking, -broken  hob/pool-draining, -dry  cinder/coal-hot
   the last fight (v0.65, all in): oruun/quiet-star  bell-shadow  dream-thorns  dream-water  glass-crack  ground-fire, 128x32 each; fx/dream-bolt 256x128, fx/dream-bell 256x64
   (silk/shaft and gorm/flag must come with their den, or that arena stays in the old view)
hero/<ranger|mage|warrior>/<m|f>/walk 576x256, slash 384x256, shoot 832x256, spellcast 448x256, hurt 384x64
   64x64 frames, rows up, left, down, right, feet at (32,58), empty hands. All six heroes are in since v0.57
npc/<bram|hild|pell|orrin|benna|watch|basket|farmhand>/stand 64x256, idle 256x256, walk 576x256
weapon/<id>  one upright drawing, at most 32x48      weapon-icon/<id>  32x32
To redraw something already in the game: its folder and name without the version, same size, for example b8/gate or art/coins.
Fight effects (batch 13): one strip per event, 45 in the game; name a new one after its event, for example fx/guard.
If something has no slot, leave "slot" out and say in one line where it should appear.
```

## Putting a delivery in
Run in the work folder (game/src, game/tools, game/px and game/art-*.js together):
```
python3 dropart.py DELIVERY           # check only: a folder with manifest.json and PNGs, or the single JSON file
python3 dropart.py DELIVERY --apply   # all or nothing: copies to px/slots/, writes art-list.js
python3 build.py && bash check.sh quick   # then look at out/quick/views/views.png and at the new things themselves
python3 dropart.py --slots            # every slot, its size, ours or needed (made from the game itself)
python3 dropart.py --remove SLOT      # take one out; the drawing before it comes back
```
Publish art-list.js twice (top level and dev/) together with the new px/slots/ files. In GitHub: game/art-list.js, game/src/art-list.js, game/px/slots/, originals under art/source/.

It refuses: wrong size, damaged file, magenta left in, no transparency, empty frames, missing hand points, unknown slot, the same slot twice.

Good to know
- A demigod's arena turns from the old 3D view to flat by itself once its den is in the list.
- A boss's answer to his arena changes the picture (a broken pillar, a burnt reed bed, a dried pool). Those spent looks are still drawn by code or simply disappear: they have no slot yet. When a boss's counter is built, add a slot for its warning and its spent look the same day.
- Tried on 22 Dec with test shapes: a boss, his arena and hedges, a hero, a weapon and an icon went in without touching code. No real delivery has gone through it yet.

## Sheets outside the art list (since v0.73)
Batches 16 to 19 come as one sheet each with a table in the code. 19A: `foe/<demigod>/map`, `prop/column`, `icon/i_heavy`, `fx/pin`. 19: `foe/oruun/idle-1` to `idle-4`, `attack`, `cast`, `hurt`, `die`, `arena/oruun/den`, `den-4`, `edge`, `pillar`, `drift`, `card/oruun`, `fx/oruun-wake`. To redraw one, deliver the sheet again with the same rectangles.
