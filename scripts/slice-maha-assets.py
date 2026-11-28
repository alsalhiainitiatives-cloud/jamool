"""
Cut Maha's World sprite sheets into separate transparent assets.

Each sheet is a painted image on a flat background. The background is
removed by flood-filling from the borders (so light colours inside an object
are kept), objects are found as connected blobs, sorted in reading order and
saved as trimmed WebP files.

Usage: python3 scripts/slice-maha-assets.py <sheet.png> <out-dir> <name1,name2,...> [cols]
"""
import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter


def key_background(im: Image.Image, tol: int = 38) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    # background colour = median of the border pixels
    border = [px[x, 0] for x in range(w)] + [px[x, h - 1] for x in range(w)] + [px[0, y] for y in range(h)] + [px[w - 1, y] for y in range(h)]
    bg = tuple(sorted(c[i] for c in border)[len(border) // 2] for i in range(3))
    near = lambda c: abs(c[0] - bg[0]) + abs(c[1] - bg[1]) + abs(c[2] - bg[2]) <= tol
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.extend([(x, 0), (x, h - 1)])
    for y in range(h):
        q.extend([(0, y), (w - 1, y)])
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i] or not near(px[x, y]):
            continue
        seen[i] = 1
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    alpha = Image.frombytes("L", (w, h), bytes(0 if s else 255 for s in seen))
    # soften the cut edge a little so the painting doesn't look cut out with scissors
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    im.putalpha(alpha)
    return im


def blobs(im: Image.Image, min_area: int):
    a = im.split()[3].point(lambda v: 255 if v > 40 else 0)
    w, h = a.size
    small = a.resize((w // 4, h // 4))
    sw, sh = small.size
    p = small.load()
    seen = set()
    boxes = []
    for y in range(sh):
        for x in range(sw):
            if p[x, y] and (x, y) not in seen:
                q = deque([(x, y)])
                seen.add((x, y))
                x0 = x1 = x
                y0 = y1 = y
                n = 0
                while q:
                    cx, cy = q.popleft()
                    n += 1
                    x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1), (cx + 2, cy), (cx - 2, cy), (cx, cy + 2), (cx, cy - 2)):
                        if 0 <= nx < sw and 0 <= ny < sh and p[nx, ny] and (nx, ny) not in seen:
                            seen.add((nx, ny))
                            q.append((nx, ny))
                if n * 16 >= min_area:
                    boxes.append((x0 * 4, y0 * 4, (x1 + 1) * 4, (y1 + 1) * 4))
    return boxes


def main():
    sheet, out, names = sys.argv[1], Path(sys.argv[2]), sys.argv[3].split(",")
    cols = int(sys.argv[4]) if len(sys.argv) > 4 else len(names)
    out.mkdir(parents=True, exist_ok=True)
    im = key_background(Image.open(sheet))
    boxes = sorted(blobs(im, (im.size[0] * im.size[1]) // 400), key=lambda b: -(b[2] - b[0]) * (b[3] - b[1]))[: len(names)]
    rows = max(1, len(names) // cols)
    row_h = im.size[1] / rows
    # reading order for an Arabic page is right-to-left, but sheets are drawn left-to-right
    boxes.sort(key=lambda b: (int(((b[1] + b[3]) / 2) // row_h), b[0]))
    for name, (x0, y0, x1, y1) in zip(names, boxes):
        pad = 8
        crop = im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.size[0], x1 + pad), min(im.size[1], y1 + pad)))
        crop.save(out / f"{name}.webp", quality=88, method=6)
        print(name, crop.size)


if __name__ == "__main__":
    main()
