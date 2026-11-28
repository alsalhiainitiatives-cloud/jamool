"""Key a 3D object rendered on white: the white ground goes transparent and the
grey contact shadow becomes a soft real (semi-transparent) shadow, so the
object sits naturally on any scene."""
from PIL import Image, ImageChops, ImageDraw, ImageFilter


def key(im, shadow=150):
    im = im.convert("RGB")
    W, H = im.size
    r, g, b = im.split()
    mx = ImageChops.lighter(ImageChops.lighter(r, g), b)
    mn = ImageChops.darker(ImageChops.darker(r, g), b)
    sat = ImageChops.subtract(mx, mn)
    lum = im.convert("L")
    # ground or shadow: grey-neutral and fairly light
    neutral = ImageChops.multiply(sat.point(lambda v: 255 if v < 26 else 0), lum.point(lambda v: 255 if v > 150 else 0))
    m = neutral.convert("RGB")
    for p in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1), (W // 2, 0), (W // 2, H - 1), (0, H // 2), (W - 1, H // 2)]:
        if m.getpixel(p) == (255, 255, 255):
            ImageDraw.floodfill(m, p, (255, 0, 0), thresh=10)
    R, G, _ = m.split()
    ground = ImageChops.subtract(R, G).point(lambda v: 255 if v > 128 else 0)  # reached from the edge
    # contact shadows only live low down; higher up only the pure white ground goes,
    # so white parts of an object (a pillow, a paper ball) survive
    obj = ImageChops.invert(ground).getbbox() or (0, 0, W, H)
    cut = int(obj[1] + (obj[3] - obj[1]) * 0.6)
    low = Image.new("L", im.size, 0)
    ImageDraw.Draw(low).rectangle((0, cut, W, H), fill=255)
    pure = lum.point(lambda v: 255 if v > 243 else 0)
    ground = ImageChops.multiply(ground, ImageChops.lighter(low, pure))
    sh = lum.point(lambda v: max(0, min(shadow, int((246 - v) * 2.2))))
    alpha = ImageChops.lighter(ImageChops.invert(ground), ImageChops.multiply(ground, sh))
    # shadow pixels are drawn in a warm dark tone
    dark = Image.new("RGB", im.size, (52, 44, 40))
    rgb = Image.composite(dark, im, ground.point(lambda v: 255 if v > 128 else 0))
    alpha = alpha.filter(ImageFilter.GaussianBlur(0.6))
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    return out


def trim(im, pad=4):
    # ignore specks from neighbouring cells when finding the object's box
    a = im.getchannel("A").point(lambda v: 255 if v > 140 else 0).filter(ImageFilter.MinFilter(7))
    x0, y0, x1, y1 = a.getbbox()
    x0, y0, x1, y1 = x0 - 6, y0 - 6, x1 + 6, y1 + 10
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))
