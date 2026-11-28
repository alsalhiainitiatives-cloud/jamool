# «شدّ الحبل»: Math Tug

- **Route:** `/games/math-tug`
- **Library:** one record in `src/data/games.ts`. It is shown under Educational, Multiplayer, Intelligence and All games.
- **Tests:** `npm run test:math` runs 44 tests, generating thousands of questions per band and operation.

## Architecture
I added no new dependencies and no game engine. The game is driven by choosing answers, not physics or many sprites, so React plus a single `requestAnimationFrame` loop for the rope is enough. It also keeps everything in RTL HTML, the site font and accessibility support.

| Module | File | Role |
|---|---|---|
| Exact arithmetic | `src/lib/math-tug/rational.ts` | Exact fractions (`Q`): add, subtract, multiply, divide, compare, and exact decimal output. |
| Questions | `src/lib/math-tug/questions.ts` | Six levels and 20 operations. Generation is seeded and reproducible, recent questions don't repeat, distractors are plausible mistakes and distinct in value, there are no negatives for young levels, equivalent fractions are accepted, and expressions are tokens with LTR isolation. |
| Match rules | `src/lib/math-tug/match.ts` | A pure simulation with no UI: rope from −1 to +1, pull force, capped combo, limited speed bonus (off for young levels), duplicate answers dropped, no answers after the round ends, time-out (the side holding more ground wins; a near-draw goes to sudden death, where the next correct answer wins), best of 3. |
| Opponent | `aiTurn` in `match.ts` | Three levels (65%, 80%, 90% correct), human-like response times, slower for young levels. It answers questions from the same level, and its result is never fixed in advance. |
| Arena | `src/components/thaloob/mathtug/Arena.tsx` | Renders the state without changing it. A spring moves the rope with a small tug on each pull. The kids, hands, rope ends and centre ribbon are all positioned from that one number every frame, written straight to the DOM without React re-renders. |
| Questions panel | `QuestionPanel.tsx` | Large semantic buttons, keyboard keys (blue 1–4, red 7–0), gentle feedback, and the hint and worked answer in practice. |
| Flow | `MathTug.tsx` | Home, then mode, level, operations, a short skippable intro, the countdown ٣ ٢ ١ انطلق!, the match and the results. Quick Play reuses the last settings. |

## Modes
| Mode | Status |
|---|---|
| تحدَّ ثعلوب (against the computer) | Works |
| تحدَّ صديقك (two players on one device) | Works. Each player has their own panel and keys, and both can press at once. On a phone held upright, players are asked to turn it sideways. |
| تدرّب والعب (practice) | Works. No timer and no opponent; 10 questions with hints. |
| تحدٍّ جماعي (online) | **Not built.** It needs real-time infrastructure and parental-consent rules, so it appears only as «قريبًا» text, not as a selectable mode. |
| تحدي الفرق (teams) | **Not built.** It depends on the online infrastructure. |

## Tuning (in `configFor` in `match.ts`)
- **Pull per correct answer:** 0.10, or 0.15 for the youngest level. That is about 8–10 correct answers to win.
- **Combo:** +0.015 per correct answer in a row, up to 3.
- **Speed bonus:** up to 0.02 for a fast answer. It is off for levels 1–2.
- **Time:** none for level 1, 120 seconds for level 2, 90 seconds for the rest.

## Rewards (shared progress store, each counted once)
- `mathtug:win`: «بطل شدّ الحبل»
- `mathtug:practice`: «متدرّب ذكي»
- `mathtug:op-*` for an operation with at least 5 correct answers at 80%+ accuracy. Three of them earn «سيّد العمليات».

## Art (`public/assets/thaloob/mathtug/`)
- **Arena:** `arena.webp`, the Oasis Challenge.
- **Kids:** `{blue,red}-{boy,girl}-{ready,pull,win}.webp`, 640×640 transparent images aligned by the feet.
- **Composites:** `cover.webp` and `mode-*.webp` are built from the arena and the kids.
- **Category icons:** `public/assets/thaloob/icons/*.webp`.

All art was generated with Canva, contains no text, and uses original characters.

## Not done yet (art and audio)
- Separate animation frames: stepping, losing balance and clapping for the losing team. These need a sprite sheet per pose.
- Separate audio files for ambience, music and rope creak. The current sounds are generated in the browser.
- More arenas: غابة الأبطال، قمم الجليد، تحدي المجرات.

## v2 (simplified)
- **Modes:** two only, against the computer and two teams on one device. Practice was removed.
- **Visuals:** the scene uses only the three approved frames, `idle`, `win-blue` and `win-red` (`public/assets/thaloob/mathtug/`):
  - the whole scene slides towards the team that is ahead;
  - a correct answer shows the pulling team's frame for a moment;
  - the winner's frame stays at the end.
- **Sound:** real effects and music made with ElevenLabs (instrumental, no vocals), in `public/assets/thaloob/mathtug/audio/`. Effects and music have separate switches, and nothing plays until the player taps.
- **Removed:** all the generated character sprites, the arena background and the mode composites.

## v3 (premium redesign)

- **Flow:** home (hero GIF, «العب الآن» uses the last setup, «مباراة جديدة» opens the wizard) → a 3-step setup (mode → teams → level) → full-screen match → results.
- **Teams:** each team has a name (max 14 characters) and an emblem (`Emblems.tsx`: star, moon, bolt, crown, rocket, heart, drawn in the Jamool kid-icon style). In solo, the red side is always Thaloob, with three power levels. Settings are saved under `jamool.mathtug.v2`.
- **Team cards (`TeamCard.tsx`):** a coloured header (emblem, name, score), a question band, an answer window, a 3×4 keypad, an erase key and the big «اسحب!» key. Band 1 and symbol/shape questions use answer tiles instead. Thaloob types its answer key by key. A wrong answer shows the right one for about a second.
- **Keyboard:** in solo, the blue team can also use the physical keyboard (digits, `-`, `.`, `/`, `:`, Backspace, Enter; 1–4 for tiles).
- **Language:** the header toggle (ع / EN, `src/lib/prefs.ts`) switches the game's texts and digits (Arabic-Indic or 123). Texts live in `i18n.ts`.
- **Layout:** desktop and landscape tablets show blue | arena | red. Portrait phones show the arena above your card (the bot card is hidden). Portrait duo on tall tablets flips the red card 180° at the top; portrait duo on phones asks to rotate.
- **Styles:** `mathtug.css` (all `mt-*` classes), imported by `MathTug.tsx`.
- **Art:** only the three uploaded animations: `personss.gif` (pulling), `win_blue.gif` / `win_red.gif` (play once). `ready.webp`, `final-blue.webp` and `final-red.webp` are frames taken from them.
