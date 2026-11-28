"""
Cut a plant growth sheet into its five states (transparent WebP).

- Background: flood-filled from the sheet edges (keeps light leaves inside
  the plants), plus enclosed gaps that are almost exactly the background
  colour (inside a trellis), plus a defringe on the outline.
- Beds are found in the bottom band; each state keeps the pieces connected
  to its bed, limited to a window around it, so crowns aren't clipped.
- States share one canvas: same size, scale and baseline.

Usage: slice-maha-plants.py <sheet> <family> <outdir> [flood_thresh]
"""
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

src, fam, out = sys.argv[1], sys.argv[2], sys.argv[3]
th = int(sys.argv[4]) if len(sys.argv) > 4 else 60
im = Image.open(src).convert("RGB")
im.thumbnail((1920, 1920))
W, H = im.size
bg = im.getpixel((3, 3))
r, g, b = im.split()
dist = ImageChops.add(ImageChops.add(ImageChops.difference(r, Image.new("L", im.size, bg[0])), ImageChops.difference(g, Image.new("L", im.size, bg[1]))), ImageChops.difference(b, Image.new("L", im.size, bg[2])))

m = im.copy()
for p in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1), (W // 2, 1), (W // 2, H - 2), (1, H // 2), (W - 2, H // 2)]:
    ImageDraw.floodfill(m, p, (255, 0, 255), thresh=th)
solid = ImageChops.difference(m, Image.new("RGB", m.size, (255, 0, 255))).convert("L").point(lambda v: 255 if v > 8 else 0)
# enclosed gaps of pure background
solid = ImageChops.multiply(solid, dist.point(lambda d: 0 if d < 16 else 255))
# defringe: on the outline, drop pale pixels close to the background colour
inner = solid.filter(ImageFilter.MinFilter(7))
rim = ImageChops.subtract(solid, inner)
pale_rim = ImageChops.multiply(rim, dist.point(lambda d: 255 if d < 95 else 0))
solid = ImageChops.subtract(solid, pale_rim).filter(ImageFilter.MedianFilter(3))
if len(sys.argv) > 5 and sys.argv[5] == "tinted":
    # the sheet was painted on a coloured ground: drop its tinted cast shadows too
    px = im.load()
    sp = solid.load()
    for y in range(H):
        for x in range(W):
            if sp[x, y]:
                rr, gg, bb = px[x, y]
                if bb > rr + 12 and abs(gg - bb) < 28 and gg > rr:
                    sp[x, y] = 0
    solid = solid.filter(ImageFilter.MedianFilter(3))

ys = range(int(H * 0.62), int(H * 0.95), 2)
occ = [sum(1 for y in ys if solid.getpixel((x, y))) > len(ys) * 0.3 for x in range(W)]
runs, s0 = [], None
for x, c in enumerate(occ + [False]):
    if c and s0 is None:
        s0 = x
    if not c and s0 is not None:
        runs.append((s0, x))
        s0 = None
runs = sorted(sorted(runs, key=lambda q: q[1] - q[0], reverse=True)[:5])
assert len(runs) == 5, (fam, runs)
centres = [(a + b2) // 2 for a, b2 in runs]

rgba = im.convert("RGBA")
crops = []
for k, (a, b2) in enumerate(runs):
    cx = centres[k]
    lo = 0 if k == 0 else int(centres[k - 1] + (cx - centres[k - 1]) * 0.35)
    hi = W if k == 4 else int(cx + (centres[k + 1] - cx) * 0.65)
    window = Image.new("L", im.size, 0)
    ImageDraw.Draw(window).rectangle([lo, 0, hi, H], fill=255)
    part = ImageChops.multiply(solid, window)
    sy = max(y for y in ys if part.getpixel((cx, y)))
    ImageDraw.floodfill(part, (cx, sy), 128)
    keep = part.point(lambda v: 255 if v == 128 else 0)
    c = rgba.copy()
    c.putalpha(keep.filter(ImageFilter.GaussianBlur(0.8)))
    crops.append(c.crop(c.getbbox()))
cw = max(c.size[0] for c in crops) + 16
ch = max(c.size[1] for c in crops) + 12
for k, c in enumerate(crops):
    canvas = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    canvas.paste(c, ((cw - c.size[0]) // 2, ch - c.size[1] - 6), c)
    canvas.save(f"{out}/{fam}-{k}.webp", quality=86, method=6)
print(fam, (cw, ch), bg)
