# Games World and «ثعلوب وسر الكنز المفقود»

## Routes
- `/thaloob`: the train gateway (see `TRAIN.md`). The «عالم الألعاب» carriage opens `/games`.
- «ذاكرة ثعلوب» was removed because it was not finished; the treasure adventure replaces it wherever it was linked.
- `/games`: Games World. It shows the featured adventure, then the playable games shown as covers, then a separate «قريبًا» shelf for games still being prepared. Those games are never shown as playable.
- `/games/treasure`: the adventure map. It has six places on one path, a short story intro shown only the first time, and a panel for the chosen place.
- `/games/treasure/1` … `/6`: the levels. A level is open only when the one before it is finished. Finished levels can be replayed.

## Architecture (no new dependencies)
I chose React components with CSS animation. The game logic is choosing, ordering and planning; it doesn't need a canvas or a physics engine, so Phaser or PixiJS would only add weight. This approach also keeps the RTL text, accessibility and Thmanyah font that the rest of the site already has.

| Part | Where |
|---|---|
| Challenge data (all editable) | `src/data/treasure.ts`: patterns, memory lengths, mazes, sequences, shadows, final locks, tutorial lines, map positions |
| Round state, resume, rewards | `useLevel` in `src/components/thaloob/treasure/LevelShell.tsx` |
| Shared frame | `LevelShell`: top bar, tutorial, pause, reward screen |
| Levels | `PatternGate`, `MemoryBridge`, `MindMaze`, `SequenceWorkshop`, `ShadowMystery`, `TreasureChamber` |
| Saving progress | `src/lib/treasure-progress.ts`: finished levels, current round per level, sound setting. Stored in this browser only. |
| Points and badges | The shared `useReward` (`treasure:level-N`). Each level counts once, so replaying doesn't add points again. |
| Sound | `src/lib/game-sound.ts`: tones generated in the browser. They play only after a tap, and can be turned off. |

## The levels
| # | Skill | How it plays |
|---|---|---|
| 1 | Patterns | 5 rounds. The child completes a row of gems that repeats a rule (AB, AAB, ABC…); later rounds have two missing gems. After two wrong tries, the repeating group glows as a hint. |
| 2 | Memory | 3, 4, then 5 stones. The stones painted in the river light up, and Thaloob hops from stone to stone (sized by depth, always standing on a stone or a bank). On tall screens the painting is framed so the whole crossing stays in view. A mistake replays the sequence; nothing is lost. |
| 3 | Planning | 3 hedge-walled mazes, each with a marked way in («البداية», left) and a glowing way out («المخرج», right, with the map piece). The child builds a plan of arrows (tapping the same arrow again adds a step, up to 6), then presses «انطلق». A dead end sends Thaloob back to the start. Every maze is checked solvable. Works with the arrow keys, Enter and Backspace. |
| 4 | Ordering | 3 picture sequences: a tree growing, a school morning, learning to ride a bike. Correct pictures stay in place; wrong ones return. |
| 5 | Observation | Match each object to its silhouette. In round 3 the silhouettes are rotated, and the child turns the object to fit. |
| 6 | All skills | Three locks: a pattern, the order the door's gems glow, and the torn treasure map (pick a strip, tap where it belongs). Then the treasure chest opens. |

- There are no lives and no forced timers.
- Stars count rounds solved without hints: 3, 2 or 1. A child always gets at least one star.

New badges: «مستكشف شجاع» for finishing level 1, and «صائد الكنوز» for finishing all six.

## Art (`public/assets/thaloob/game/`)
- `map.webp`
- `bg-{gate,bridge,maze,workshop,shadow,treasure}.webp`
- Gems: `gem-*`
- Map piece, chests, maze tiles, stepping stones, key, gear and flag.

The art was generated with Canva, and none of it contains text. Thaloob is used only as his approved image, unchanged.

## Open points
- **Age range:** the default difficulty targets ages 6–10 until the approved age range is confirmed.
- **Requested Thaloob poses:** walking, jumping and celebrating. These would replace the single fixed pose currently used inside the game.
