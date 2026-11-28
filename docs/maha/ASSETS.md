# Maha's World – painted assets

Generated with Canva (AI image generation, authorised by the product owner), exported at full
resolution from the Canva design "Blank asset export board" and processed with:

- `scripts/slice-maha-plants.py` – growth sheets → `public/assets/maha/plants/<family>-<0..4>.webp`
  (five states per plant on one shared canvas: same size, scale and baseline).
- `scripts/slice-maha-assets.py` – object sheets → `public/assets/maha/items/*.webp` (transparent).
- Scenes are saved as WebP in `public/assets/maha/scenes/`.

| Group | Files |
| --- | --- |
| Plants (6 × 5 states) | sunflower (discipline), olive (honesty), palm (determination), jasmine (tolerance), grape (cooperation), acacia (belonging) |
| Tools | trowel, seeds, can, gloves, pruner, basket, weed, leaf, sign |
| Harvest | harvest-sunflower, -olive, -palm, -jasmine, -grape, -acacia |
| Studio | easel, pencils, palette, wand |
| Scenes | world-wide, world-tall, garden-wide, garden-tall, close-bed, studio-wide |

| Activity pictures (63) | `public/assets/maha/acts/*.webp` – sliced from 3×3 sheets with `scripts/slice-maha-grid.py` |
| Maha poses | `public/assets/maha/poses/maha-{wave,water,cheer,paint}.webp` – generated from the approved Maha image as reference |
| Studio (tall) | `scenes/studio-tall.webp` |

Still to commission: painted colouring pages (the colouring pages are vector line art today).
Maha's extra poses were generated with the approved artwork as reference; have the illustrator
check them against the character sheet before final release.
