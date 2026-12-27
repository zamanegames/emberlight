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
