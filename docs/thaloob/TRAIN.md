# Thaloob's World: the train (`/thaloob`)

The page is built in `src/components/thaloob/ThaloobTrain.tsx`, with styles in `tr-*` in `globals.css`.

## The scene
- A toy train runs on the rails of a sunny, hilly landscape: a locomotive and three carriages.
- Thaloob drives the train. He appears through the cab window and uses his approved image, unchanged.
- Each carriage carries its world's cargo and shows its title on its side panel. The titles are live text, not part of the image:
  1. **عالم الألعاب**: a game controller, cubes and gems. Opens `/games`.
  2. **المسابقات الإبداعية**: a book, brushes, pencils and a film reel. Opens `/competitions#creative` for now.
  3. **المسابقات الثقافية والوطنية**: a trophy and medals. Opens `/competitions#culture` for now.

## Interaction
- The train enters slowly and crawls across the screen for about a minute. It rocks gently on the rails, the engine puffs steam, and then it leaves and comes back.
- **Mouse:** pointing at a carriage stops the whole train. The carriage lifts and glows, and a bubble appears with its short phrase and an «اركب» button.
- **Touch:** the first tap stops the train and shows «اركب». The second tap boards the carriage.
- **Keyboard:** moving focus to a carriage stops the train, and Enter boards it.
- **Station signs:** signs under the rails stay fixed and open the same three places directly, so no child has to chase a moving carriage. On tall screens they appear under the title.
- **Boarding:** the train whistles and pulls away to the left at speed, and the chosen place opens after about one second.
- **Reduced motion:** the train waits still in the middle and the link opens directly.

## Art (`public/assets/thaloob/train/`)
- `bg.webp` (2:1): the sky, hills and straight rails.
- `engine.webp`: the cab window is transparent.
- `car-games.webp`, `car-creative.webp`, `car-culture.webp`: all at the same scale, with the wheels on the bottom edge.
- All art was generated with Canva and contains no text.
