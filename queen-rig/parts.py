"""Cut the painted Snow Queen (idle pose) into cut-out animation parts.

Writes out/<part>.png (trimmed) and out/parts.json (each part's box in the
440x660 painting). Areas the parts covered are filled on the body layer by a
multiscale diffusion fill, so a moving limb never leaves a hole.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '../game/assets/queen/idle.webp')
OUT = os.path.join(os.path.dirname(__file__), 'out')
os.makedirs(OUT, exist_ok=True)
im = Image.open(SRC).convert('RGBA')
W, H = im.size
A = np.asarray(im).astype(np.float32) / 255.0

def poly(points, blur=0, grow=0):
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon(points, fill=255)
    if grow: m = m.filter(ImageFilter.MaxFilter(grow * 2 + 1))
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m).astype(np.float32) / 255.0

def shaft(points, half):
    """Polygon around a polyline of (x, y, halfwidth?)."""
    left, right = [], []
    for i, (x, y) in enumerate(points):
        x0, y0 = points[max(0, i - 1)]; x1, y1 = points[min(len(points) - 1, i + 1)]
        dx, dy = x1 - x0, y1 - y0; L = (dx * dx + dy * dy) ** 0.5 or 1
        nx, ny = -dy / L, dx / L
        h = half(y)
        left.append((x + nx * h, y + ny * h)); right.append((x - nx * h, y - ny * h))
    return left + right[::-1]

# ---- shapes (painting pixels) ----
SHAFT = [(100, 236), (102, 250), (104, 280), (108, 340), (114, 400), (126, 500), (134, 550), (137, 580), (138, 607)]
shaft_half = lambda y: 9 if 543 <= y <= 582 else (7 if y > 582 else 5.5)
STAFF_HEAD = [(44, 64), (124, 64), (126, 150), (122, 200), (116, 238), (110, 250), (94, 250), (84, 238), (44, 230)]
HAND_R = [(86, 258), (96, 252), (112, 250), (122, 262), (132, 276), (150, 280), (163, 282), (161, 300), (150, 320), (140, 335), (118, 337), (104, 322), (97, 305), (86, 292)]
ARM_L = [(249, 303), (258, 301), (297, 339), (304, 356), (262, 372), (253, 348), (248, 322)]
FORE_L = [(258, 364), (298, 352), (318, 358), (322, 375), (318, 392), (309, 398), (310, 412), (306, 428), (290, 430), (282, 410), (280, 398), (262, 392)]
HEAD_TOP = 236
FEET_X = 210  # head layer fades out between 222 and 236

staff_m = np.maximum(poly(STAFF_HEAD), poly(shaft(SHAFT, shaft_half)))
hand_m = poly(HAND_R)
arm_m = poly(ARM_L)
fore_m = poly(FORE_L)
# Below the cuff keep only the hand itself (skin), not the cape between the fingers.
skin = (A[..., 0] > 0.72) & (A[..., 0] > A[..., 2] + 0.02)
skin = np.asarray(Image.fromarray((skin * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))).astype(np.float32) / 255
fore_m = np.where(np.arange(H)[:, None] >= 392, fore_m * skin, fore_m)

ys = np.arange(H)[:, None].repeat(W, 1); xs = np.arange(W)[None, :].repeat(H, 0)
head_m = np.clip((HEAD_TOP - ys) / 14.0, 0, 1) * ((xs >= 125) & (xs <= 335))
head_m = head_m * (1 - np.maximum(staff_m, hand_m))

def soften(m, r=0.8):
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255

# ---- the staff, with the shaft under the fingers rebuilt from just below the hand ----
staff = A.copy()
for y in range(250, 302):
    sx = int(round(np.interp(y, [p[1] for p in SHAFT], [p[0] for p in SHAFT])))
    ref_y = 306 + (y % 6)
    rx = int(round(np.interp(ref_y, [p[1] for p in SHAFT], [p[0] for p in SHAFT])))
    staff[y, sx - 6:sx + 7] = A[ref_y, rx - 6:rx + 7]
staff[..., 3] *= soften(staff_m)

def layer(mask):
    out = A.copy(); out[..., 3] *= soften(mask); return out

parts = {
    'staff': staff,
    'hand_r': layer(hand_m * (1 - 0)),
    'arm_l': layer(arm_m),
    'forearm_l': layer(fore_m),
    'head': layer(head_m),
}
# The upper arm fades in from under the cape; the hand_r sleeve fades in from under the fur.
fade = lambda m, x0, y0, x1, y1: m * np.clip(((xs - x0) * (x1 - x0) + (ys - y0) * (y1 - y0)) / float((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1)
parts['arm_l'][..., 3] = A[..., 3] * soften(arm_m) * np.clip(fade(np.ones_like(arm_m), 250, 300, 262, 318) * 1.0, 0, 1)
parts['hand_r'][..., 3] = A[..., 3] * soften(hand_m) * np.clip(fade(np.ones_like(hand_m), 166, 282, 150, 296), 0, 1)

# ---- body: everything else, with the holes filled ----
hole = np.clip(np.maximum.reduce([staff_m, hand_m, arm_m, poly(FORE_L)]), 0, 1)
hole = np.asarray(Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))).astype(np.float32) / 255 > 0.02
# hand_r's sleeve and the upper arm stay on the body under their fades, so keep those pixels.
keep = (fade(np.ones_like(arm_m), 250, 300, 262, 318) < 0.5) & (arm_m > 0)
keep |= (fade(np.ones_like(hand_m), 166, 282, 150, 296) < 0.5) & (hand_m > 0)
hole &= ~keep
pm = A.copy(); pm[..., :3] *= pm[..., 3:4]

def fill(img, hole):
    """Harmonic fill of premultiplied RGBA over `hole`, coarse to fine."""
    if min(img.shape[:2]) < 8 or hole.sum() == 0:
        out = img.copy(); known = ~hole
        if known.any(): out[hole] = img[known].mean(0)
        return out
    h2, w2 = (img.shape[0] + 1) // 2, (img.shape[1] + 1) // 2
    pad = np.zeros((h2 * 2, w2 * 2, 4), np.float32); pad[:img.shape[0], :img.shape[1]] = img
    k = np.zeros((h2 * 2, w2 * 2), np.float32); k[:img.shape[0], :img.shape[1]] = ~hole
    pw = (pad * k[..., None]).reshape(h2, 2, w2, 2, 4).sum((1, 3)); kw = k.reshape(h2, 2, w2, 2).sum((1, 3))
    small = np.where(kw[..., None] > 0, pw / np.maximum(kw, 1)[..., None], 0)
    small = fill(small, kw == 0)
    up = small.repeat(2, 0).repeat(2, 1)[:img.shape[0], :img.shape[1]]
    out = np.where(hole[..., None], up, img)
    for _ in range(60):
        p = np.pad(out, ((1, 1), (1, 1), (0, 0)), mode='edge')
        avg = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4
        out = np.where(hole[..., None], avg, img)
    return out

# Seamless clone from the mirrored side of the dress where that side is intact,
# plain diffusion elsewhere: mirror texture + a smooth correction to the edges.
mir = pm[:, ::-1].copy()
shift = 2 * FEET_X - (W - 1)
mir = np.roll(mir, shift, axis=1)
mhole = np.roll(hole[:, ::-1], shift, axis=1)
valid = hole & ~mhole & (mir[..., 3] > 0.5)
resid = fill(pm - mir, hole)
plain = fill(pm, hole)
pm = np.where(valid[..., None], np.clip(mir + resid, 0, 1), plain)
pm[valid] = np.clip(pm[valid], 0, 1)
# Holes over empty background fill with a faint haze; keep only the solid interior.
fa = pm[..., 3]
keep_a = np.clip((fa - 0.38) / 0.22, 0, 1)
pm = np.where(hole[..., None], pm * np.where(fa > 0, keep_a / np.maximum(fa, 1e-4), 0)[..., None], pm)
# The staff head stood over empty space and the hair edge; leave that empty.
pm[(poly(STAFF_HEAD) > 0) & (ys < 250)] = 0
body = pm.copy()
a = np.clip(body[..., 3:4], 1e-4, 1); body[..., :3] = np.clip(body[..., :3] / a, 0, 1)
# A touch of grain so the filled areas read as paint, not airbrush.
rng = np.random.default_rng(7)
body[..., :3] = np.where(hole[..., None], np.clip(body[..., :3] + rng.normal(0, 0.012, body[..., :3].shape), 0, 1), body[..., :3])
# Head area above the neck is carried by the head layer.
# Under the face the body is cut away; at the sides its hair runs up behind the head
# layer, so a tilted head never opens a gap.
cut = np.where((xs > 165) & (xs < 285), 222, 160)
body[..., 3] *= 1 - np.clip((cut - ys) / 6.0, 0, 1) * ((xs >= 125) & (xs <= 335))
parts = {'body': body, **parts}

meta = {}
for name, arr in parts.items():
    img = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), 'RGBA')
    bb = img.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    x0, y0, x1, y1 = bb; x0 = max(0, x0 - 1); y0 = max(0, y0 - 1); x1 = min(W, x1 + 1); y1 = min(H, y1 + 1)
    img.crop((x0, y0, x1, y1)).save(os.path.join(OUT, name + '.png'))
    meta[name] = {'x': x0, 'y': y0, 'w': x1 - x0, 'h': y1 - y0}
json.dump({'size': [W, H], 'parts': meta}, open(os.path.join(OUT, 'parts.json'), 'w'), indent=1)
print(json.dumps(meta))
