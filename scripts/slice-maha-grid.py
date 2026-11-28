"""Cut a 3x3 sheet of painted objects on white into transparent WebP cards.
Usage: slice-maha-grid.py <sheet> <outdir> name1,...,name9"""
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

def key(im, th=int(__import__("os").environ.get("KEY_TH", 34))):
    im = im.convert("RGB"); W, H = im.size; m = im.copy()
    for p in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1), (W // 2, 0), (W // 2, H - 1), (0, H // 2), (W - 1, H // 2)]:
        ImageDraw.floodfill(m, p, (255, 0, 255), thresh=th)
    a = ImageChops.difference(m, Image.new("RGB", m.size, (255, 0, 255))).convert("L").point(lambda v: 255 if v > 8 else 0)
    a = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert("RGBA"); out.putalpha(a); return out

import os
sys.path.insert(0, os.path.dirname(__file__))
from maha_key import key, trim  # noqa: E402

src, out, names = sys.argv[1], sys.argv[2], sys.argv[3].split(",")
im = Image.open(src).convert("RGB"); im.thumbnail((1536, 1536)); W, H = im.size
for k, n in enumerate(names):
    c = im.crop(((k % 3) * W // 3, (k // 3) * H // 3, (k % 3 + 1) * W // 3, (k // 3 + 1) * H // 3))
    c = trim(key(c)); c.thumbnail((360, 360))
    c.save(f"{out}/{n}.webp", quality=86, method=6)
print(src, "ok")
