"""Build the Snow Queen cut-out rig as Spine 4.1 JSON.

Bones are placed on the painting (440x660, feet at 210,640), each part image
becomes a region attachment on its bone, and every action the game plays is a
keyframed animation. Writes:
  game/assets/queen-rig/queen.json + <part>.webp   (used by the game)
  queen-rig/frostfall-queen.json                    (same rig with images embedded,
                                                    for the Spine animator artifact)
Edit an animation in the animator, export, and drop the exported animations into
queen-rig/animations.json to override the ones written here.
"""
import base64, io, json, math, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '../game/assets/queen-rig')
os.makedirs(OUT, exist_ok=True)
meta = json.load(open(os.path.join(HERE, 'out/parts.json')))['parts']
FEET = (210, 640)
W = lambda x, y: (x - FEET[0], FEET[1] - y)          # painting px -> skeleton space (y up)
ang = lambda dx, dy: math.degrees(math.atan2(dy, dx))

# ---- bones: (name, parent, painting start, painting end or angle, length) ----
def seg(p, q):
    a, b = W(*p), W(*q)
    return a, ang(b[0] - a[0], b[1] - a[1]), math.hypot(b[0] - a[0], b[1] - a[1])

SPEC = [
    ('root', None, (210, 640), None, 0),
    ('body', 'root', (210, 640), 90, 410),
    ('head', 'body', (208, 232), 90, 200),
    ('arm_r', 'body', (152, 250), (100, 275), None),
    ('staff', 'arm_r', (102, 278), (85, 140), None),
    ('arm_l', 'body', (256, 284), (284, 360), None),
    ('forearm_l', 'arm_l', (284, 360), (300, 422), None),
]
world = {}
bones = []
for name, parent, p, q, length in SPEC:
    if q is None: pos, rot, L = W(*p), 0, 0
    elif isinstance(q, (int, float)): pos, rot, L = W(*p), q, length
    else: pos, rot, L = seg(p, q)
    if parent:
        P = world[parent]
        dx, dy = pos[0] - P['x'], pos[1] - P['y']
        r = math.radians(P['rot'])
        lx, ly = dx * math.cos(r) + dy * math.sin(r), -dx * math.sin(r) + dy * math.cos(r)
        lrot = rot - P['rot']
    else:
        lx, ly, lrot = pos[0], pos[1], rot
    world[name] = {'x': pos[0], 'y': pos[1], 'rot': rot}
    b = {'name': name}
    if parent: b['parent'] = parent
    if L: b['length'] = round(L, 2)
    if abs(lx) > 1e-6: b['x'] = round(lx, 2)
    if abs(ly) > 1e-6: b['y'] = round(ly, 2)
    lrot = (lrot + 180) % 360 - 180
    if abs(lrot) > 1e-6: b['rotation'] = round(lrot, 2)
    bones.append(b)

# ---- slots & region attachments (draw order back to front) ----
SLOTS = [('body', 'body'), ('head', 'head'), ('arm_l', 'arm_l'), ('forearm_l', 'forearm_l'), ('staff', 'staff'), ('hand_r', 'arm_r')]
slots, attach = [], {}
for part, bone in SLOTS:
    m = meta[part]
    cx, cy = W(m['x'] + m['w'] / 2, m['y'] + m['h'] / 2)
    B = world[bone]; r = math.radians(B['rot'])
    dx, dy = cx - B['x'], cy - B['y']
    lx, ly = dx * math.cos(r) + dy * math.sin(r), -dx * math.sin(r) + dy * math.cos(r)
    slots.append({'name': part, 'bone': bone, 'attachment': part})
    a = {'x': round(lx, 2), 'y': round(ly, 2), 'width': m['w'], 'height': m['h']}
    if abs(B['rot']) > 1e-6: a['rotation'] = round(-B['rot'], 2)
    attach[part] = {part: a}

# ---- animations ----
# Key helpers: K(time, value) for rotate, T(time, x, y) for translate/scale.
# "s" smooth (ease in-out), "l" linear, "h" hold.
def K(t, v, c='s'): return (t, v, c)
def T(t, x, y, c='s'): return (t, x, y, c)
ANIMS = {}
def anim(name, dur, **tracks): ANIMS[name] = (dur, tracks)
Z = 0

anim('idle', 4,
     body_rotate=[K(0, 0), K(1, .6), K(2, 0), K(3, -.6), K(4, 0)],
     body_scale=[T(0, 1, 1), T(1, 1.012, .996), T(2, 1, 1), T(3, 1.012, .996), T(4, 1, 1)],
     head_rotate=[K(0, 0), K(1.2, 1.6), K(2.2, 0), K(3.2, -1.2), K(4, 0)],
     arm_l_rotate=[K(0, 0), K(1.1, 2.5), K(2.1, 0), K(3.1, 2.5), K(4, 0)],
     forearm_l_rotate=[K(0, 0), K(1.3, 4), K(2.3, 0), K(3.3, 4), K(4, 0)],
     arm_r_rotate=[K(0, 0), K(1, -2), K(2, 0), K(3, -2), K(4, 0)],
     staff_rotate=[K(0, 0), K(1.2, 1.5), K(2.2, 0), K(3.2, 1.5), K(4, 0)])
anim('wave', 2.2,
     arm_l_rotate=[K(0, 0), K(.35, 120), K(1.75, 120), K(2.2, 0)],
     forearm_l_rotate=[K(0, 0), K(.35, 20), K(.6, 52), K(.85, 8), K(1.1, 52), K(1.35, 8), K(1.6, 35), K(2.2, 0)],
     head_rotate=[K(0, 0), K(.4, -5), K(1.7, -5), K(2.2, 0)],
     body_rotate=[K(0, 0), K(.4, -1.5), K(1.7, -1.5), K(2.2, 0)],
     root_translate=[T(0, 0, 0), T(.2, 0, 3), T(.4, 0, 0), T(2.2, 0, 0)])
anim('lookAround', 2.4,
     head_rotate=[K(0, 0), K(.45, 7), K(.95, 7), K(1.35, -7), K(1.85, -7), K(2.4, 0)],
     body_rotate=[K(0, 0), K(.5, 1.5), K(1.4, -1.5), K(2.4, 0)],
     root_translate=[T(0, 0, 0), T(.5, -4, 0), T(1.4, 4, 0), T(2.4, 0, 0)],
     arm_r_rotate=[K(0, 0), K(.5, -4), K(1.4, 2), K(2.4, 0)])
anim('twirlStaff', 2,
     arm_r_rotate=[K(0, 0), K(.25, -25), K(1.55, -25), K(2, 0)],
     staff_rotate=[K(0, 0), K(.25, 25), K(.7, -150, 'l'), K(1.15, -335), K(1.55, -335), K(2, -360)],
     body_rotate=[K(0, 0), K(.5, 2), K(1.2, -2), K(2, 0)],
     head_rotate=[K(0, 0), K(.6, 4), K(1.3, -2), K(2, 0)])
anim('catchSnowflake', 2.8,
     head_rotate=[K(0, 0), K(.5, -4), K(1.1, -6), K(2.2, -3), K(2.8, 0)],
     arm_l_rotate=[K(0, 0), K(.9, 105), K(1.25, 112), K(2.2, 105), K(2.8, 0)],
     forearm_l_rotate=[K(0, 0), K(.9, 38), K(1.25, 50), K(2.2, 42), K(2.8, 0)],
     root_translate=[T(0, 0, 0), T(1.25, 0, 0), T(1.4, 0, 6), T(1.6, 0, 0), T(2.8, 0, 0)],
     body_scale=[T(0, 1, 1), T(1.6, 1, 1), T(1.7, .98, 1.02), T(1.9, 1, 1), T(2.8, 1, 1)])
anim('blowFrost', 2.2,
     body_rotate=[K(0, 0), K(.25, -1.5), K(.45, 3), K(1.5, 3), K(2.2, 0)],
     head_rotate=[K(0, 0), K(.25, -3), K(.45, 7), K(1.5, 6), K(2.2, 0)],
     arm_l_rotate=[K(0, 0), K(.45, 18), K(1.5, 18), K(2.2, 0)],
     forearm_l_rotate=[K(0, 0), K(.45, 30), K(1.5, 30), K(2.2, 0)],
     body_scale=[T(0, 1, 1), T(.25, 1.02, .99), T(.45, .99, 1.01), T(1.5, 1, 1), T(2.2, 1, 1)])
anim('hum', 3,
     head_rotate=[K(0, 0), K(.4, 5), K(1.1, -4), K(1.8, 5), K(2.5, -4), K(3, 0)],
     body_rotate=[K(0, 0), K(.5, 1.5), K(1.2, -1.5), K(1.9, 1.5), K(2.6, -1.5), K(3, 0)],
     arm_l_rotate=[K(0, 0), K(.6, 12), K(1.3, 4), K(2, 12), K(2.6, 4), K(3, 0)],
     forearm_l_rotate=[K(0, 0), K(.6, 18), K(1.3, 6), K(2, 18), K(3, 0)],
     root_translate=[T(0, 0, 0), T(.75, 0, 2), T(1.5, 0, 0), T(2.25, 0, 2), T(3, 0, 0)])
anim('staffTap', 1.8,
     arm_r_rotate=[K(0, 0), K(.25, -18), K(.42, 6, 'l'), K(.6, 2), K(1.8, 0)],
     staff_rotate=[K(0, 0), K(.25, 10), K(.42, -4), K(.6, 0), K(1.8, 0)],
     root_translate=[T(0, 0, 0), T(.25, 0, 5), T(.42, 0, 0), T(1.8, 0, 0)],
     body_scale=[T(0, 1, 1), T(.42, 1, 1), T(.48, .975, 1.025), T(.7, 1, 1), T(1.8, 1, 1)],
     head_rotate=[K(0, 0), K(.42, 0), K(.55, -3), K(1, 1), K(1.8, 0)])
anim('win', 1.4,
     root_translate=[T(0, 0, 0), T(.12, 0, -3), T(.32, 0, 14), T(.52, 0, 0), T(1.4, 0, 0)],
     body_scale=[T(0, 1, 1), T(.12, .96, 1.03), T(.32, 1.03, .98), T(.55, .97, 1.03), T(.75, 1, 1), T(1.4, 1, 1)],
     arm_l_rotate=[K(0, 0), K(.3, 122), K(1, 122), K(1.4, 0)],
     forearm_l_rotate=[K(0, 0), K(.3, 30), K(.6, 5), K(1, 30), K(1.4, 0)],
     head_rotate=[K(0, 0), K(.3, -5), K(1, -3), K(1.4, 0)])
anim('cast', 1.3,
     arm_r_rotate=[K(0, 0), K(.15, 8), K(.35, -62), K(.9, -62), K(1.3, 0)],
     staff_rotate=[K(0, 0), K(.15, -4), K(.35, 72), K(.9, 72), K(1.3, 0)],
     body_rotate=[K(0, 0), K(.15, -1.5), K(.35, 3), K(.9, 3), K(1.3, 0)],
     head_rotate=[K(0, 0), K(.35, 4), K(.9, 4), K(1.3, 0)])
anim('frostTouch', 1.6,
     arm_r_rotate=[K(0, 0), K(.18, -45), K(1.05, -45), K(1.6, 0)],
     staff_rotate=[K(0, 0), K(.18, 76), K(1.05, 72), K(1.6, 0)],
     body_rotate=[K(0, 0), K(.18, 3.5), K(1.05, 3), K(1.6, 0)],
     root_translate=[T(0, 0, 0), T(.18, -4, 0), T(.3, 5, 0), T(1.05, 0, 0), T(1.6, 0, 0)],
     head_rotate=[K(0, 0), K(.2, 6), K(1.05, 5), K(1.6, 0)],
     arm_l_rotate=[K(0, 0), K(.25, 14), K(1.05, 14), K(1.6, 0)])
anim('blizzard', 2.4,
     arm_r_rotate=[K(0, 0), K(.35, -112), K(2, -112), K(2.4, 0)],
     staff_rotate=[K(0, 0), K(.35, 104), K(2, 104), K(2.4, 0)],
     arm_l_rotate=[K(0, 0), K(.4, 128), K(2, 128), K(2.4, 0)],
     forearm_l_rotate=[K(0, 0), K(.4, 15), K(2, 15), K(2.4, 0)],
     body_scale=[T(0, 1, 1), T(.6, 1.02, 1.02), T(.8, 1, 1), T(1, 1.02, 1.02), T(1.2, 1, 1), T(1.4, 1.02, 1.02), T(1.6, 1, 1), T(1.8, 1.02, 1.02), T(2.4, 1, 1)],
     head_rotate=[K(0, 0), K(.4, 3), K(1.2, -3), K(2, 2), K(2.4, 0)],
     root_translate=[T(0, 0, 0), T(.4, 0, 8), T(2, 0, 8), T(2.4, 0, 0)])
hops = lambda *ks: [T(t, 0, y) for t, y in ks]
anim('bigWin', 2.4,
     root_translate=hops((0, 0), (.15, -4), (.38, 24), (.6, 0), (.85, 18), (1.08, 0), (1.3, 10), (1.5, 0), (2.4, 0)),
     body_scale=[T(0, 1, 1), T(.15, .95, 1.04), T(.38, 1.04, .97), T(.62, .96, 1.04), T(.85, 1.03, .98), T(1.1, .97, 1.03), T(1.5, 1, 1), T(2.4, 1, 1)],
     arm_l_rotate=[K(0, 0), K(.35, 130), K(1.9, 130), K(2.4, 0)],
     forearm_l_rotate=[K(0, 0), K(.35, 20), K(.7, 0), K(1.05, 20), K(1.9, 10), K(2.4, 0)],
     arm_r_rotate=[K(0, 0), K(.35, -100), K(1.9, -100), K(2.4, 0)],
     staff_rotate=[K(0, 0), K(.35, 95), K(1.9, 95), K(2.4, 0)],
     head_rotate=[K(0, 0), K(.4, 4), K(.85, -4), K(1.3, 3), K(1.9, 0), K(2.4, 0)])
anim('cheer', 1.3,
     root_translate=hops((0, 0), (.1, -3), (.3, 18), (.52, 0), (1.3, 0)),
     body_scale=[T(0, 1, 1), T(.1, .96, 1.03), T(.3, 1.03, .98), T(.55, .97, 1.03), T(.75, 1, 1), T(1.3, 1, 1)],
     arm_l_rotate=[K(0, 0), K(.28, 130), K(.95, 130), K(1.3, 0)],
     forearm_l_rotate=[K(0, 0), K(.28, 10), K(.95, 10), K(1.3, 0)],
     arm_r_rotate=[K(0, 0), K(.28, -62), K(.95, -62), K(1.3, 0)],
     staff_rotate=[K(0, 0), K(.28, 60), K(.95, 60), K(1.3, 0)],
     head_rotate=[K(0, 0), K(.3, -4), K(.95, -2), K(1.3, 0)])
anim('epic', 5,
     body_rotate=[K(0, 0), K(.25, -4), K(.5, 4), K(.7, 0), K(5, 0)],
     root_translate=hops((0, 0), (.7, -6), (1.05, 36), (1.45, 30), (1.75, 0), (2.05, 22), (2.35, 0), (2.65, 14), (2.9, 0), (3.85, 0), (4.05, 14), (4.25, 0), (5, 0)),
     body_scale=[T(0, 1, 1), T(.7, .93, 1.05), T(1.05, 1.05, .97), T(1.25, 1, -1, 'l'), T(1.45, 1.04, .97), T(1.78, .95, 1.05), T(2, 1, 1), T(2.38, .97, 1.03), T(2.6, 1, 1), T(4.27, .97, 1.03), T(4.5, 1, 1), T(5, 1, 1)],
     arm_l_rotate=[K(0, 0), K(.7, -10), K(1.05, 135), K(3.5, 130), K(3.9, 120), K(4.6, 120), K(5, 0)],
     forearm_l_rotate=[K(0, 0), K(1.05, 10), K(3.5, 15), K(3.9, 30), K(4.6, 25), K(5, 0)],
     arm_r_rotate=[K(0, 0), K(.7, 10), K(1.05, -105), K(3.5, -105), K(3.9, -62), K(4.6, -62), K(5, 0)],
     staff_rotate=[K(0, 0), K(.7, -6), K(1.05, 100), K(3.5, 100), K(3.9, 60), K(4.6, 60), K(5, 0)],
     head_rotate=[K(0, 0), K(.7, -6), K(1.05, 5), K(2, -3), K(3, 3), K(3.9, -4), K(4.6, -2), K(5, 0)])
anim('bonus', 4,
     arm_r_rotate=[K(0, 0), K(.4, -40), K(.75, -112), K(3.2, -112), K(3.6, -62), K(4, 0)],
     staff_rotate=[K(0, 0), K(.4, 30), K(.75, 104), K(3.2, 104), K(3.6, 60), K(4, 0)],
     arm_l_rotate=[K(0, 0), K(.75, 125), K(3.2, 125), K(3.6, 130), K(4, 0)],
     forearm_l_rotate=[K(0, 0), K(.75, 15), K(1.6, 2), K(2.4, 15), K(3.2, 8), K(4, 0)],
     root_translate=[T(0, 0, 0), T(.5, 0, -4), T(.9, 0, 12), T(1.6, 0, 16), T(2.4, 0, 10), T(3.2, 0, 14), T(3.6, 0, 0), T(4, 0, 0)],
     body_rotate=[K(0, 0), K(1.2, 1.5), K(2, -1.5), K(2.8, 1.5), K(3.6, 0), K(4, 0)],
     body_scale=[T(0, 1, 1), T(.5, .95, 1.04), T(.9, 1.03, .98), T(1.4, 1, 1), T(3.6, 1, 1), T(3.72, .97, 1.03), T(4, 1, 1)],
     head_rotate=[K(0, 0), K(.9, 4), K(2, -3), K(3.2, 3), K(4, 0)])
anim('bow', 3.6,
     body_scale=[T(0, 1, 1), T(.6, .955, 1.01), T(1.5, .955, 1.01), T(2, 1, 1), T(3.6, 1, 1)],
     head_translate=[T(0, 0, 0), T(.6, -9, 0), T(1.5, -9, 0), T(2, 0, 0), T(3.6, 0, 0)],
     head_rotate=[K(0, 0), K(.6, 3), K(1.5, 3), K(2, 0), K(2.5, -5), K(3.2, -4), K(3.6, 0)],
     arm_l_rotate=[K(0, 0), K(.5, -22), K(1.5, -22), K(2.05, 120), K(3.2, 120), K(3.6, 0)],
     forearm_l_rotate=[K(0, 0), K(.5, -75), K(1.5, -75), K(2.05, 20), K(2.3, 52), K(2.55, 8), K(2.8, 52), K(3.05, 20), K(3.6, 0)],
     arm_r_rotate=[K(0, 0), K(.6, 6), K(1.5, 6), K(2, 0), K(3.6, 0)])

# Overrides edited in the animator (queen-rig/animations.json, Spine "animations" object).
OVR = {}
p = os.path.join(HERE, 'animations.json')
if os.path.exists(p):
    j = json.load(open(p)); OVR = j.get('animations', j)

def spine_anim(dur, tracks):
    bones_out = {}
    for key, keys in tracks.items():
        bone, kind = key.rsplit('_', 1)
        fields = ['value'] if kind == 'rotate' else ['x', 'y']
        out = []
        for i, k in enumerate(keys):
            t, vals, c = k[0], k[1:-1], k[-1]
            q = {}
            if t: q['time'] = round(t, 4)
            for f, v in zip(fields, vals):
                if (kind == 'scale' and v != 1) or (kind != 'scale' and v != 0): q[f] = round(v, 3)
            if i + 1 < len(keys):
                n = keys[i + 1]
                if c == 'h': q['curve'] = 'stepped'
                elif c == 's':
                    t1, t2 = t + (n[0] - t) * .42, t + (n[0] - t) * .58
                    curve = []
                    for j, v in enumerate(vals): curve += [round(t1, 4), round(v, 3), round(t2, 4), round(n[1 + j], 3)]
                    q['curve'] = curve
            out.append(q)
        bones_out.setdefault(bone, {})[kind] = out
    last = max((k[0] for keys in tracks.values() for k in keys), default=0)
    if last < dur - 1e-6:  # pin the duration with a hold key on root
        bones_out.setdefault('root', {}).setdefault('rotate', [{}])
        bones_out['root']['rotate'].append({'time': dur})
    return {'bones': bones_out}

animations = {name: spine_anim(*ANIMS[name]) for name in ANIMS}
animations.update({k: v for k, v in OVR.items() if k in ANIMS})

HINTS = """Snow Queen cut-out rig. She faces the viewer; image left is toward the slot board.
- root: translate y lifts her off the ground (hops 10 to 35), translate x shifts her.
- body: pivots at her feet. Positive rotate leans her toward the board (keep within -5..5). Its bone points up, so scale x stretches her vertically and scale y widens her: breathing is x 1.012, landing squash is x 0.95 with y 1.04. Scale y -1 for a moment reads as a twirl.
- head: positive rotate tilts toward the board, negative away (keep within -8..8). Translate x negative dips the head (bow, about -9).
- arm_r: the arm holding the staff. Negative rotate raises it outward and up (about -110 is overhead; about -45 with staff about +75 tilts the crystal toward the board), positive swings it in. When you raise arm_r, counter-rotate staff by about the same amount so the staff stays upright.
- staff: rotates in her hand around the grip. A full twirl is 0 to -360.
- arm_l: the free arm. Positive rotate swings it outward and up (about 120 to 130 is raised high to wave), negative brings the hand to her chest (about -22 with forearm_l -75).
- forearm_l: bends at the elbow; positive turns the hand outward and up. Waving alternates about 8 and 52.
Keep every animation starting and ending in the setup pose (all offsets 0) so actions chain cleanly."""

def skeleton(images):
    j = {'skeleton': {'hash': 'frostfall-queen', 'spine': '4.1.24', 'x': -190, 'y': -12, 'width': 400, 'height': 650,
                      'images': './', 'audio': ''},
         'bones': bones, 'slots': slots, 'skins': [{'name': 'default', 'attachments': attach}], 'animations': animations}
    if images is not None:
        j['x-images'] = images
        j['x-hints'] = HINTS
    return j

imgs = {}
for part, _ in SLOTS:
    im = Image.open(os.path.join(HERE, 'out', part + '.png'))
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=90, method=6); data = buf.getvalue()
    open(os.path.join(OUT, part + '.webp'), 'wb').write(data)
    imgs[part] = 'data:image/webp;base64,' + base64.b64encode(data).decode()
json.dump(skeleton(None), open(os.path.join(OUT, 'queen.json'), 'w'), separators=(',', ':'))
json.dump(skeleton(imgs), open(os.path.join(HERE, 'frostfall-queen.json'), 'w'), indent=1)
print('bones', len(bones), 'anims', len(animations), 'json', os.path.getsize(os.path.join(OUT, 'queen.json')),
      'animator file', os.path.getsize(os.path.join(HERE, 'frostfall-queen.json')))
print(json.dumps(bones))
