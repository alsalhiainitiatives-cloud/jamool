# Thaloob's World: three-card gateway

The route is `/thaloob`, built in `src/components/thaloob/ThaloobGateway.tsx`. Its styles are the `tg-*` classes in `src/app/globals.css`.

## Cards
The cards appear in this order in RTL, so the first is on the right:

| Card | Title | Short phrase | Opens |
|---|---|---|---|
| 1 | عالم الألعاب | العب واكتشف | `/games` |
| 2 | المسابقات الإبداعية | أطلق موهبتك | `/competitions#creative` (temporary) |
| 3 | المسابقات الثقافية والوطنية | تحدَّ معرفتك | `/competitions#culture` (temporary) |

Titles, phrases, links and accent colours are all set in the `doors` array.

## Interaction
- **Mouse:** pointing at a card lifts it and flips it to its back in 0.75s. The title under the card rises and takes the card's colour. The other cards dim slightly.
- **Keyboard:** focusing a card does the same as pointing at it. Enter opens the destination.
- **Touch:** the first tap flips the card and shows the «ادخل» button. Tapping it, or tapping the card again, opens the destination. On phones the cards are a horizontal row that snaps into place, with the next card peeking in from the side.
- **Opening a card:** the card grows from its place to fill the screen, then the destination opens after 0.9s. Each card has its own effect:
  - Games: fragments of the card's back art fly out with a turquoise glow.
  - Creative: a coral and purple colour sweep.
  - Cultural: a golden light beam with rising sparkles.
- **Reduced motion:** no animations run, and the link opens directly.

## Art (`public/assets/thaloob/cards/`, 900×1200 WebP, 3:4, opaque)

| File | Content |
|---|---|
| `games-front` / `games-back` | Blue game controller with puzzle pieces / turquoise light portal |
| `creative-front` / `creative-back` | Storybook, paintbrush, pencil and film reel / coral and purple paint sweeps |
| `culture-front` / `culture-back` | Gold trophy on a podium / gold Arabian pattern with a light beam |

- The art was generated with Canva, is used under Canva's terms, and contains no text. The full-size masters are 1536×2048, kept on the Canva board "Blank asset export board".
- Thaloob appears only as his approved artwork, `public/assets/characters/thaloob.webp`, used unchanged.

## Missing art (requests)
1. **Thaloob, welcoming pose.** Wave or open arms, three-quarter view, same character sheet, transparent PNG at least 1200px tall. It should replace the crossed-arms pose beside the title.
2. **Thaloob, three entry poses.** Running for games, holding a brush for creative, raising a trophy for cultural. Each a transparent PNG, to appear briefly during the matching entry effect.
3. **Optional: the games-front controller as a separate transparent layer.** This would allow a parallax tilt on hover.
