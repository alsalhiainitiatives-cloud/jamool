# Moving «ثعلوب وصائد الكنوز» to Tripo-made 3D models

Thaloob and every prop in the game are procedural meshes built in code (see THAALOOB-RUN.md). The next step is to replace them with models made in Tripo Studio, through the Tripo Studio MCP.

## Setup (once)

1. The Tripo skill is installed in this repository at `.claude/skills/tripo-studio-mcp/`. It comes from Tripo-Developer/Tripo-Studio-MCP, v0.1.3.
2. For cloud sessions on claude.ai/code, add Tripo as a custom connector:
   - Go to claude.ai → Settings → Connectors → Add custom connector.
   - URL: `https://msapi.tripo3d.ai/mcp`
   - Leave the OAuth Client ID **empty**. The server uses dynamic registration; the old static `studio-claude-code` client ID is no longer recommended.
   - Sign in to Tripo in the browser.
3. Start a **new** session. Connectors are read only when a session starts.

## Assets to make (in this order)

| # | Asset | Source | Processing |
|---|---|---|---|
| 1 | Thaloob | Image to model from `design-source/originals/characters/thaloob.png`, plus front, side and back views cropped from the approved character sheet | Rig (biped). Animations: idle, run, jump, slide, fall/stumble, victory/cheer. Export GLB. |
| 2 | Forest set | Text to model: big tree, log, stump, mushrooms, branch arch, boulder | Low poly, stylised textures, GLB |
| 3 | Desert set | Palm, sand rock, clay jars, tent banner, mud wall, date cart | Same |
| 4 | Village set (Najdi) | Mud house with triangle windows and crenellations, mud tower, decorated door wall, crate, sacks, dallah, market awning, lantern line, hand cart | Same |
| 5 | Crystal set | Crystal cluster, crystal arch, crystal pillar, cave rock, minecart | Same |
| 6 | Sky set | Floating island, cloud puff, star block, rainbow arch, cloud tower, balloon basket | Same |
| 7 | Collectibles | Coin, three gems (each a different shape), key, chest, six power-up icons | Same |

## Budget per model

- **Thaloob:** 15–25k triangles, a 1024 px texture, Draco or meshopt compression, at most about 1.5 MB as GLB.
- **Props:** 1–5k triangles each, a shared 512 px texture where possible, at most about 300 KB each.
- **Per world:** at most about 4 MB in total. Load each world's models only when the child opens that world.

## Engine changes

| File | Change |
|---|---|
| `engine/Thaloob.ts` | Load the GLB with GLTFLoader and an AnimationMixer, keeping the same `update()` interface. Map the run states to clips and cross-fade between them. Keep the procedural model as a fallback while the GLB loads or if it fails. |
| `engine/props.ts` | `obstacleGeo` and `sceneryFor` use the GLB meshes when present. Keep the gameplay boxes from `lib/thaaloob-run/config.ts` unchanged, and scale models to fit them. |
| Materials | Keep `patch()` (curved world, rim light) applied to the loaded materials. |

**Checks after the change:** run `npm run test:run`, `scripts/e2e-thaaloob-run.mjs`, and screenshots of every world. Get approval of Thaloob's model from the Jamool design team before release.
