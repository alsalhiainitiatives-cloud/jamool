#!/usr/bin/env python3
"""Turn the alphabet illustrations into web cut-outs.

Originals (generated on a flat cream background) live untouched in
design-source/originals/alphabet/. For each one this script:
  1. estimates the background colour from the image border,
  2. keys that colour out into real transparency (soft edge, so the painted
     contact shadow stays as a gentle translucent shadow),
  3. removes the cream fringe by un-mixing the background from edge pixels,
  4. crops to the subject with a margin, pads to a square and resizes,
  5. saves WebP with alpha to public/assets/alphabet/.

Run: python3 scripts/process-alphabet.py            (painted set)
     python3 scripts/process-alphabet.py flat       (flat-vector set)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SET = sys.argv[1] if len(sys.argv) > 1 else "alphabet"
SRC = ROOT / "design-source/originals" / SET
OUT = ROOT / "public/assets" / ("alphabet" if SET == "alphabet" else f"alphabet-{SET}")
SIZE = 640
LOW, HIGH = 7.0, 30.0  # colour distance from background: fully clear → fully opaque


def border_connected(mask: np.ndarray) -> np.ndarray:
    """Pixels of `mask` reachable from the image edge (4-connected flood fill)."""
    h, w = mask.shape
    seen = np.zeros_like(mask, dtype=bool)
    stack = [(y, x) for x in range(w) for y in (0, h - 1) if mask[y, x]] + [(y, x) for y in range(h) for x in (0, w - 1) if mask[y, x]]
    for y, x in stack:
        seen[y, x] = True
    while stack:
        y, x = stack.pop()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                stack.append((ny, nx))
    # grow by one pixel so the soft anti-aliased rim is keyed too
    grown = seen.copy()
    grown[1:] |= seen[:-1]; grown[:-1] |= seen[1:]; grown[:, 1:] |= seen[:, :-1]; grown[:, :-1] |= seen[:, 1:]
    return grown


def process(path: Path) -> None:
    img = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    h, w, _ = img.shape
    border = np.concatenate([img[:8].reshape(-1, 3), img[-8:].reshape(-1, 3), img[:, :8].reshape(-1, 3), img[:, -8:].reshape(-1, 3)])
    bg = np.median(border, axis=0)

    dist = np.sqrt(((img - bg) ** 2).sum(axis=2))
    alpha = np.clip((dist - LOW) / (HIGH - LOW), 0.0, 1.0)
    # Only background connected to the border is removed, so white parts
    # inside the drawing (an oryx's white coat) stay opaque.
    outside = border_connected(dist < HIGH)
    alpha = np.where(outside, alpha, 1.0)

    # Un-mix the background from semi-transparent pixels: c = a*fg + (1-a)*bg.
    a3 = alpha[..., None]
    fg = np.where(a3 > 0.02, (img - (1 - a3) * bg) / np.maximum(a3, 0.02), img)
    fg = np.clip(fg, 0, 255)

    rgba = np.dstack([fg, alpha * 255]).astype(np.uint8)
    ys, xs = np.where(alpha > 0.5)
    if len(xs) == 0:
        raise SystemExit(f"{path.name}: no subject found")
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    # include the soft shadow under the subject
    sy = np.where(alpha[y1 : min(h, y1 + 60), x0:x1].max(axis=1) > 0.08)[0]
    if len(sy):
        y1 = y1 + sy.max()
    side = int(max(x1 - x0, y1 - y0) * 1.12)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    crop = Image.fromarray(rgba, "RGBA").crop((cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side))
    canvas.alpha_composite(crop)
    canvas = canvas.resize((SIZE, SIZE), Image.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / f"{path.stem}.webp"
    canvas.save(out, "WEBP", quality=88, method=6)
    print(f"{path.stem:12s} bg={bg.astype(int)} → {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    for p in sorted(SRC.glob("*.png")):
        process(p)
