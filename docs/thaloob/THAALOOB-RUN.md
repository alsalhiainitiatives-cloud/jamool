# ثعلوب وصائد الكنوز — Thaaloob Adventure

A 3D endless-runner and adventure game. It is the third game in the Games World (`/games`), on the «المغامرات الفردية» shelf.

- **Route:** `/games/thaaloob-run`. The page is a full-screen layer above the site header. The house button goes back to `/games`, and progress is already saved when you leave.
- **Modes:**
  - **Adventure:** 5 worlds × 10 levels.
  - **Endless run** («انطلاق حر»): moves through every world you have unlocked.
  - **Practice:** a looping lesson with no hearts and no penalties.
- **Ways to play:** four, chosen freely: المستكشف الصغير، المغامر، صائد الكنوز، البطل الأسطوري. Ages are shown only as suggestions.

## Architecture

The game uses Three.js (MIT licence, the only new dependency). It is loaded with `next/dynamic` (`ssr: false`) on this route only, so no other page downloads it.

The game logic is pure TypeScript with no Three.js and no React. The tests run it in Node.

| Layer | File | What it does |
|---|---|---|
| Seeded random | `src/lib/thaaloob-run/rng.ts` | mulberry32 and seed hashing |
| Physics constants | `config.ts` | Lane width, gravity, jump, slide and hitboxes. The generator and the simulation share them. |
| Worlds | `worlds.ts` | Names, palette, the props for each obstacle role, and music (scale, melody, rhythm) |
| Difficulty | `difficulty.ts` | Speeds, reaction time, row gaps, roles, hearts, hints, auto-assist and adaptive help |
| Levels | `levels.ts` | Hand-tuned table of 50 levels: length, how busy, what each introduces, third-star mission and allowed power-ups |
| Track generator | `track.ts` | Procedural rows with the **no-trap rule**, coin paths, gems, keys, power-ups, checkpoints, the finish and portals |
| Simulation | `sim.ts` | Fixed 1/120 s steps: movement, collisions, pickups, power-ups, hearts, respawn and the result |
| Power-ups | `powers.ts` | Six power-ups and their durations |
| Economy | `economy.ts` | Cosmetics and chests. Every chest shows what it contains. |
| Achievements | `achievements.ts` | 13 achievements based on skills and exploring |
| Save | `save.ts` | Versioned local save, `sanitize()`, and `applyResult()`, which gives each reward once |

Rendering and the interface live in `src/components/thaloob/run/`:

| File | What it does |
|---|---|
| `engine/Engine.ts` | Renderer, render loop, camera rig, menu showcase, wiring events to effects, performance manager, metrics |
| `engine/Thaloob.ts` | Character model and procedural animation controller |
| `engine/World.ts` | Sky, horizon, scrolling path and ground, instanced scenery, blending between worlds |
| `engine/Entities.ts` | Pooled obstacles (with a "bonk" when hit), instanced coins, gems, keys, power bubbles, markers and hints |
| `engine/props.ts` | Every prop, modelled from soft primitives and merged with vertex colours |
| `engine/Fx.ts` | Particles: dust, sparkles, confetti, trails, and ambient life in each world |
| `engine/materials.ts` | Toon shading, rim light, curved-world bend, wind sway |
| `engine/textures.ts` | Canvas-painted textures |
| `audio.ts` | Web Audio music, effects and ambience |
| `input.ts` | Keyboard, swipe and touch controls |
| `store.ts` | Save store used by the game and by the game card |
| `ThaaloobRun.tsx` | Game shell |
| `Screens.tsx` | Menus |
| `Play.tsx` | HUD, pause and results |
| `Extras.tsx` | Shop, chests, achievements and settings |
| `RunProgress.tsx` | Progress strip on the game card |

## Fairness

Every new row must keep the **no-trap rule**: from *every* lane a child could have used to pass the previous row, at least one lane of the new row can be reached and passed in time. "In time" accounts for:

- the difficulty's reaction time
- 0.17 s for each lane change
- air time when two actions come back to back
- the fastest speed the track reaches at that point

Movers (carts and baskets) roll towards the child, then park at their row. They never pass beyond it.

Coins follow one valid path, which also shows children the way. Gems and keys sit on a reachable side lane, above a jump or just before a slide.

## Look and feel

- **Thaloob:** a procedural 3D model built from the approved sheet (`design-source/originals/characters/Thaloub the Fennec Fox Character Sheet-1.png`): very large ears with pink insides, navy round glasses, big brown eyes, a cream muzzle and cheeks, a hair tuft, a teal bandana with white dots, dark-brown hands and a three-part fluffy tail with a cream tip.
- **Animations:** idle (breathing, blinking, looking around, ear twitches), run, jump (stretch and tuck), slide, landing squash, a coin reaction, stumble (wobble and dizzy stars), victory, celebration, and flying with wings. The tail and ears follow the motion with lag.
- **Curved world:** the road drops away and gently sways in the distance. This is done in the vertex shader of every material.
- **Worlds:** each has its own props and obstacle set.

| World | Props and obstacles |
|---|---|
| Forest | Giant trees, mushrooms, a stream |
| Desert | Palms, dunes, oasis pools, tents, mud walls, a date cart |
| Village | Najdi mud houses with triangle windows and crenellations, lanterns, market stalls, a dallah |
| Crystal mountains | Glowing crystal clusters, peaks, a minecart |
| Sky islands | Floating islands, a cloud sea, rainbows, balloons |

## Rewards and integration with Jamool

- Coins are earned only by playing. They buy cosmetics:
  - glasses: the round frames in other colours
  - hats
  - bandanas
  - running trails
  - track decorations, which customise the environment
- There is no real money, no random boxes and no daily pressure.
- A star bonus (25 coins for each *new* star), gems (stored as a bit field per level) and keys are each rewarded once. Replaying a level only adds the coins collected in that run.
- Each level is reported once to Jamool's shared progress as `thaaloob-run:<level>`. New badges are in `src/data/badges.ts`: «أول مغامرة»، «مستكشف الغابة»، «صديق الواحة»، «مستكشف العوالم».
- The game card on `/games` shows the cover, the title, the category icon, star progress and a play or continue button.

## Child safety and accessibility

- No ads, no chat and no external links. Nothing is sent to a server, and no personal data is collected.
- The game pauses on Escape or with the pause button. It also pauses when the window loses focus or the tab is hidden.
- Music and effects have separate volumes. Sound starts only after a tap or key press.
- **Reduced motion:** follows the device setting, or can be switched on. It removes camera shake, road sway, ambient particles and CSS animation.
- Gems differ in shape as well as colour, and HUD items have text labels.
- **Little explorer:**
  - two lanes in worlds 1–2
  - no countdown ("هيا بنا!" waits for a tap)
  - hint arrows with a chime
  - optional automatic jumping and sliding
  - unlimited hearts
  - on-screen arrow buttons on touch devices
- **Adaptive help (on by default):** each further failed try on the same level makes it about 7% slower, down to a floor of 78%. Running out of hearts during a run also slows it a little. Failure is never mentioned; the game shows "جعلنا الطريق أهدأ قليلًا".
- All messages are positive: «مغامرة رائعة!»، «أصبحت أقرب إلى الكنز!»، «هل نجرب طريقًا آخر؟».

## Performance

- **Techniques:** object pooling, `InstancedMesh` scenery, coins and decorations, and props merged into one draw call each. Scenery placement is hashed per slot (no storage) and rebuilt only when a slot passes. All textures are canvas-painted, so nothing is downloaded. The engine is lazy-loaded. The simulation uses delta time with fixed steps. Particle and scenery budgets are capped.
- **Adaptive quality:** three levels (pixel ratio, scenery density, particles and view distance). The level is chosen from device hints and then adjusted from the measured frame rate: it drops after 2 s below 47 FPS and rises after 6 s above 58 FPS, at most twice.
- **Metrics:** `?debug` shows FPS, frame time, CPU time per frame, renderer submit time, draw calls, triangles and pixel ratio.
- **Measured in this sandbox (software WebGL, SwiftShader, no GPU):**
  - Simulation and scene update: **0.4–1.9 ms of CPU per frame**.
  - About 100–135 draw calls.
  - About 70–110k triangles at quality 0–1, and 110–245k at quality 2.
  - FPS here is 3–10 because rendering runs on the CPU, so **the 60/30 FPS targets have not been measured on real phones or tablets yet**. This needs checking on a mid-range Android device and an iPad. Use `?debug` and leave quality on auto.

## Testing

```bash
npm run test:run                                   # 23 tests, including bots that play all 200 level×difficulty runs
node scripts/e2e-thaaloob-run.mjs http://localhost:3000   # 26 browser checks (needs the dev server or npm start)
node scripts/capture-thaaloob-run.mjs http://localhost:3000 # re-renders the card art
```

**Unit tests:**
- determinism
- 50 unique levels
- the no-trap rule on 4,835 rows
- a path bot finishes every level in every difficulty with 0 bumps and enough coins for the second star
- a random-lane bot with human reaction delay never gets trapped (600 runs)
- endless runs stay fair for 3 km in each difficulty and change worlds
- practice never ends
- auto-assist
- checkpoint respawn
- the end of an endless run
- each power-up, including the shield, wings expiring, the magnet, the doubler, the calm clock and the boots
- jumping, sliding and gaps
- repairing saves
- one-time rewards
- unlock order
- the shop and chests

**Browser test:**
- title
- keyboard and swipe controls
- pause on Escape and on blur
- finishing a level and saving it
- the shared Jamool stars counting once
- no repeated star bonus on replay
- progress kept after a reload
- the game card
- other games still open
- swipes do not scroll the page
- the HUD fits at 412×915, 915×412 and 360×640

**QA links** (development tools; harmless in production):
- `?play=<level-id|endless|practice>&diff=<little|adventurer|hunter|legend>` starts a run directly.
- `&autopilot` drives Thaloob along the coin path.
- `&maxdt=0.5` keeps time real on slow software rendering.
- `&q=high|low` forces the quality level.
- `&capture=1` hides the interface.

## Adding a world or levels

1. **World data:** add an entry to `worlds` in `src/lib/thaaloob-run/worlds.ts` with an id, names, palette, prop names for each role, and music.
2. **Scenery:** add a case to `sceneryFor()` in `engine/props.ts`, and give `obstacleGeo()` a case for each new prop name. Add path, ground and horizon branches in `engine/textures.ts`. Any world without its own branch falls back to the sky branch.
3. **Levels:** add ten rows for the world to `table` in `levels.ts`. `levels`, unlocking, badges and the save pick them up automatically. Add a chest to `economy.ts` if you want one.
4. **Tests:** run `npm run test:run`. The fairness and bot tests cover the new levels in every difficulty.
5. **Art:** add the world to `scripts/capture-thaaloob-run.mjs` and run it to render the map card.

Tuning a level means editing its row: `seconds`, `busy`, `roles`, `powers`, `mission` and `intro`. Tracks are generated from `hashSeed("thaaloob", world, n)` together with the difficulty, so a change replays the same way every time.

## Assets and licences

- **3D models, textures, music and sound:** all made in code for this game (procedural geometry, canvas painting and Web Audio). No third-party art, music or sound is used.
- **Thaloob:** follows the approved Jamool design. His approved 2D image appears only in the loading screen and HUD markers.
- **Card art:** `public/assets/thaloob/run/cover.webp` and `world-*.webp` were rendered from the game's own engine by `scripts/capture-thaaloob-run.mjs`.
- **Libraries:** Three.js 0.186 (MIT), plus the Thmanyah font the site already uses.

## Known limits

- **Thaloob's model:** a hand-built procedural model, not a sculpted and rigged model by a character artist. It keeps his identity (colours, ears, glasses, bandana, tail), but it is simpler than the approved painting: the legs are slim tubes, and there is no fur texture beyond a painterly grain. The `Thaloob` class can be replaced by a GLB loader with the same `update()` interface once an approved 3D model exists.
- **Moving obstacles:** these are carts and baskets that roll towards the child. Moving bridges, swinging doors and changing platforms are not built as separate mechanics; their roles are covered by movers and gaps.
- **Real-device performance:** not measured yet (see Performance).
- **Saves:** progress is kept in this browser only, like the rest of Jamool. Clearing site data resets it.
