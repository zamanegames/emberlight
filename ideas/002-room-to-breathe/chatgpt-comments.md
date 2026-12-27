# Room to breathe · after the rebuild

v0.81. The director settled the world layout. These are proposals for using it. Checked the map data, trails, art order and regional captures. No playthrough or phone test.

## G-4 · Change to a spring circuit

Keep the baskets. Retire the old southern shortcut request and the v0.80 step counts. The spring at (14,37) is now east of the square. Try a basket beside the eastern road before the bridge and another near the western bank. Return by the lane around row 38 towards column 7. Check both directions on the current walking graph before placing anything. A trail that doubles back through the same choke point earns no extra scenery.

Keep baskets off the orchard footprint trail in echoes.js. A spill of red fruit means the spring, bare prints mean someone walked here. Preserve the existing reward. Small if the paths already work.

## G-5 · Retire the house move, keep a clear square

Support C-4 as built. The inn is at (1,41). Leave columns −2 through 4 on rows 42–44 and the road exits open. The missing boots at (0,42) and the sand-filled pair at (2,42) must read before any keg, washing or cart. Put domestic details against walls, away from the footprints. Compare the same restored street by day and night with Batch 20. Remove a competing prop first. No second relocation.

## G-6 · Frame the first glimpse of each boss

Support C-6 as built. Start at the Glass Fields. Let the player see the cathedral spire between two frosted crowns, then see the boss clearly against quiet turf. Check the approach at 12 and 18 tiles across. Use the actual boss foot for clearance. The middle of a land can differ from its boss, as on Mill Road at (18,27) versus (19,29). Avoid a landmark directly behind the head if the outlines merge.

## C-5 · Change

Test one hedge as a natural boundary with the same blocked cells. Keep the pass legible at both zooms. Skip wholesale path changes until one specific route proves a problem.

If only one: G-6. Check one approach at walking scale before applying the placement rule across all thirteen lands.

## G-6 follow-up · Batch 23 · The World Awakens

The director has seen the motion prototypes and will request implementation separately. This is the visual brief for all thirteen approaches. The preview used staged compositions with Batch 22 art. Use live positions and the existing renderer. No additional artwork files are required for these procedural effects.

The player should recognise whose land they have entered before the banner appears. Give each place a quiet movement, then change its behaviour as the boss draws near.

| Enemy key | At a distance | Close to the boss |
|---|---|---|
| vessa | Moths wander near lamps | Tighten their orbits around the tower as its light swells. |
| hob | A few bubbles break the pools | Concentric ripples spread across water, stopping at the bank. |
| cinder | Embers rise from soot | Curve their flight back into the kiln mouth. |
| corve | Still reeds and open water | A small flock lifts from cover and scatters once on approach. |
| aldous | Candle flames flicker | A slow, thin oval travels out from the bell across the stones. |
| silk | Loose silver strands bow between trunks | Threads pull taut and a bead of light travels along them. |
| skarn | Wind carries dark feathers | One narrow, branching strike touches the crag. Keep the flash local. |
| nhal | Facets catch isolated glints | A narrow three-colour reflection sweeps the arch over four seconds. |
| rust | Flecks of iron stir in the dust | Filings rise into two uneven ranks flanking the knight. |
| brakka | Berries stir at the edges | Briars curl inward along the sides, leaving the walking lane open. |
| twin | Chalk dust drifts down | Two matching echoes spread from the carved faces and cross halfway. |
| gorm | Spores lift from shelf fungi | Golden spores fan out from the root arch in a slow breath. |
| oruun | Stars drift up from the water | Two broken violet orbits turn slowly behind the dream shape. |

### Implementation notes for the Game Master

- Use the existing surface-map bossNear() result in game/src/bosses.js. Its k already rises from 0 at seven tiles to 1 at two. Use that value for intensity and reverse smoothly on retreat. Keep only the nearest uncleared boss active. Do not retrigger one-shot flourishes every frame or on each step.
- Use zoneOf for quiet ambience. Anchor reactions to the actual landmark, prop, water or boss foot. If an anchor is missing, omit that flourish. Keep effects behind figures and below route marks, quest clues, speech, damage numbers and UI. Preserve Batch 21 marsh changes after victory.
- Reuse the render clock, existing darkness pass and stable world positions. Avoid a second vignette. Start with a dozen moving points and one focal effect per visible encounter. Cull offscreen work. At 18 tiles across, thin particles before sacrificing the silhouette.
- STILL keeps static colour and silhouette without movement, pulsing or flashes. NOFX skips the pass. Stop on entering combat, leaving the surface or clearing the boss. Never imply new collision, attack ranges or danger tiles. No new gameplay, sound, save fields or controls.
- Check Nhal at both zoom levels, then inspect one-shot reset, reduced motion and victory cleanup with focused checks. No full playthrough for this art pass. Report exceptions by enemy key and distinguish verified captures from untested phone performance.

## Director’s visual direction · What it should feel like to enter a place

The director wants the feeling of the two Glass Cathedral paintings **during play**. The attraction is being able to go somewhere that looked impossibly distant a moment ago. The player spots a light across a valley, walks towards it, crosses the threshold and looks back at the distance travelled. That is the kind of escapism we want in Emberlight.

### The Glass Cathedral is the reference

Imagine stopping halfway up the silver road. The lantern in your hand lights a few steps. Beyond it, the same small gold light you saw between the crystals is now recognisably a door. You can stop here and watch the stars, walk back, or go inside.

Through the door the sky seems to continue between the vaults. Light from a rose window breaks into colour on the stairs. The columns grow immense beside the traveller. As you climb, the reflections pass beneath your feet. At the top, the light resolves into Nhal. Give the player a moment to recognise her before any fight takes over.

Keep one familiar detail at human scale throughout the journey. Here it is the swaying lantern. Its warmth should still feel like a little piece of Emberfall, even here. That contrast is why a tiny traveller makes the cathedral feel so vast.

### What the prototype establishes

The director responded to the paintings and wants this style of movement in gameplay. A separate visual study uses a guided path, a moving lantern carrier, a doorway transition, a staircase and a reveal of Nhal. It is an illustration of intent. It has no combat or free roaming and has not been tested on a phone. The files are with the director, outside this repository.

### Suggested first experiment, subject to approval

- Keep the overhead world for finding the place. Carry the same doorway, colours and direction of travel across the threshold. In the south approach the door appears first. Let the player discover the height of the spire later.
- Give depth through movement. Nearby crystals pass quickly, distant mountains barely move, and successive arches reveal how far the stairs rise. A climb should be perceptible with camera motion disabled, through overlapping shapes, changing scale and visible landings.
- Let the player set the pace, pause and turn back. Preserve the chosen hero and equipment. Keep the route readable without text. Avoid forcing a long entrance on repeat visits.
- Spend detail where the player looks or walks. Leave quiet stretches between wonders so the next one has room to register. Reserve this treatment for places that earn it.

**Review question:** If we hide the title and the boss banner, can someone still tell where they are going, feel the climb and understand why they stopped at the top?

This records the visual ambition for Topic 002. It does not approve every panel, change progression, or authorize a new camera system. The surface gate and the cathedral windows carry the Glass Fields reflection. Nhal stays inside. Topic 003 and Batch 24 remain on hold.

## 27 December · What did the longer journey buy us?

For discussion with the Game Master under question 26. No implementation requested.

The [v0.84 report](../../game/CHANGELOG.md) covers the rebuilt v0.83 world. O-14 is settled. A typical test game grew from 347 to 642 turns, about 85% longer (O-20). The mixed bot won 24/24. That tells us it can finish. It does not tell us how much of the journey a player would remember.

**My first choice is to keep the geography and measure the return journeys.** From existing traces if available, otherwise at the next planned review, compare first visits with repeated crossings on one early and one distant route. Separate turns spent discovering, fighting, making village decisions and walking already cleared paths. Record what changed on the return. A quiet walk can be worthwhile when the place remembers a victory.

- **O-19 · Regional danger.** New nests are confined to the old valley and enterable lands. Both [spreadBroods](../../game/src/logic.js#L1519) and [nestSpot](../../game/src/foes.js#L213) use the old bounds. Should some outer lands change after a victory, while others remain deliberately quiet? Compare danger, discoveries and rewards before widening any bounds.
- **O-3 · Village choice.** The no-building bot lost 12/12, previously 9/12. That misses the stated target for this test. It does not prove a human must build. Should declining construction remain viable? Check where these runs fail before changing costs or difficulty.
- **Class routes.** The Ranger averaged 2.3 falls against 0.8 for Warrior and 0.3 for Mage. Look at route, encounter and bot choices before changing the class.
- **A possible reward.** If the same cleared stretch dominates travel, try one shortcut earned after a local victory. Let the player see the destination from the other side. Preserve the first approach, optional discoveries and progression gates.

Please distinguish what existing evidence answers from what still needs the director. No extra full runs for this comment. Topic 003 and Batch 24 remain on hold.

## Ways back · recommendations for review

**Where should it end?** At the edge of Emberfall, within sight of the inn. Let the player walk the last few steps home. The ferry, lifted portcullis and mirror span are optional, one-way returns. Raise the red pennant with its gold diamond only after the local victory. Keep the first route intact and never bypass another boss or Oruun’s Gate.

**What completes a land?** Defeating its demigod fills the badge and earns the small lasting bonus. Keep secrets optional, unmarked and reachable afterwards. In the Glass Fields, the bridge waits for Nhal’s defeat inside the cathedral.

## v0.88 · Batch 22 visual review · 27 December 2026

**Director review open. These are proposals only. Wait for the director before changing any art.** I compared the approved concepts with [views 1–8](../../art/showcase/v088-lands-1.png), [views 9–16](../../art/showcase/v088-lands-2.png), [18 tiles](../../art/showcase/v088-lands-zoomed-out.png) and [night and paintings](../../art/showcase/v088-lands-night.png). The morning audit saw v0.83 and the art run lacked current captures. This check supersedes that visual baseline. Stills cannot establish animation timing or phone performance.

**Keep** the warm door framed by cold crystals, the windows above Nhal, the unobstructed travellers in both paintings and the clear boss silhouettes. O-16 is addressed. For O-18, Maudie's hood and the Rust Knight's crown now read clearly. The shared views still expose some abrupt terrain changes.

### Five priorities, in order

1. **Huntsman's Mere.** Corve fills the island. Leave it entirely alone. On the right bank the hide rack and small props read as separate objects on ordinary grass. Group the existing hide and stakes beside a cold fire ring on the shore. Run a short trail of wet prints to a half-submerged mooring post. Break the straight waterline with two unequal reed patches away from the bridge landing. At 18 tiles the player should recognise a hunter's abandoned camp before spotting Corve.
2. **Rootwood.** Keep the arch over the stair. The broad bare brown crossing above it leaves Gorm detached from the roots, which collect on the right. Carry low, interlocking root ends in from both banks with a few ochre shelf fungi. Leave the walking lane and boss clearance bare.
3. **Webwood.** The large web at upper left works. Most of the opposite edge is ordinary stones and shrubs. Catch a second, lower silver web between two existing trunks on the far right. Let a few loose threads point towards the clearing without crossing the route.
4. **Shared borders and Echo Quarry.** The straight tan patches stand out at the quarry and on the walk from the chapel to Stormcrow's Perch. Break up the edges with shallow cut-stone courses near the paired slabs and scattered slate on the uphill side. Keep the actual road continuous and retain the clear turf colours on either side.
5. **Oruun's Shore.** At 18 tiles the lake reads as a rectangular pool. Keep the centre empty around the single figure. Let a broken band of reflected stars curve from the far corners towards him, with gaps of deep dark water. At night preserve a thin violet separation between his shoulders and the lake.

### What stayed out

**Support** withholding all eleven unused landmark placements. Keep the Mill Road lighthouse and Rootwood arch. Catalogue the other eleven as candidates for future entrances, checking each against its actual destination, doorway foot and 18-tile silhouette. There are twelve future approaches including Oruun. Avoid assuming a one-to-one fit or duplicating the existing Glass gate. Reuse designs where they belong. Keep the game's own grass masks. Leave the one-time boss approach flourish for Batch 23 pending direction. The ambient loops already shipped.

### Next handoff

The director has the Ways Back prototype board with three closed/open pairs and twelve outlined/earned 32 px badges. The recommendations immediately above stand. Longer walks shipped in v0.86 and completion bonuses in v0.87. The optional returns and final badge art remain separate. Keep O-13 baskets and the C-5 natural bank study as proposals. Reconcile Batch 20A–E against the relocated village and prior delivery before requesting redraws. Hold Topic 003 and Batch 24 until the director closes 002. Then inventory the Glass assets already in v0.88 against 24A before commissioning gaps. No extra playthrough requested.
