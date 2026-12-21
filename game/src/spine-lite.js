// A small Spine 4.1 JSON player: bones, region attachments and rotate /
// translate / scale timelines (bezier, linear and stepped keys), drawn on a 2D
// canvas. It follows the same rules as the Spine runtimes and the Spine
// animator, so a rig exported from either plays here unchanged.

const RAD = Math.PI / 180;

// Value of one channel of a bezier segment at time t: solve x(u) = t, return y(u).
function bezier(t, t0, v0, cx1, cy1, cx2, cy2, t1, v1) {
  let lo = 0, hi = 1, u = (t - t0) / (t1 - t0 || 1);
  for (let i = 0; i < 18; i++) {
    const x = (1 - u) ** 3 * t0 + 3 * (1 - u) ** 2 * u * cx1 + 3 * (1 - u) * u * u * cx2 + u ** 3 * t1;
    if (Math.abs(x - t) < 1e-5) break;
    if (x < t) lo = u; else hi = u;
    u = (lo + hi) / 2;
  }
  return (1 - u) ** 3 * v0 + 3 * (1 - u) ** 2 * u * cy1 + 3 * (1 - u) * u * u * cy2 + u ** 3 * v1;
}

// Sample a timeline (keys sorted by time) for the given fields.
function sample(keys, time, fields, def) {
  if (!keys || !keys.length) return null;
  const get = (k, f) => (k[f] ?? def);
  if (time <= (keys[0].time || 0)) return fields.map((f) => get(keys[0], f));
  const last = keys[keys.length - 1];
  if (time >= (last.time || 0)) return fields.map((f) => get(last, f));
  let i = 0;
  while (i < keys.length - 1 && (keys[i + 1].time || 0) <= time) i++;
  const a = keys[i], b = keys[i + 1], ta = a.time || 0, tb = b.time || 0;
  if (a.curve === 'stepped') return fields.map((f) => get(a, f));
  if (Array.isArray(a.curve)) {
    return fields.map((f, j) => {
      const c = a.curve.slice(j * 4, j * 4 + 4);
      return c.length === 4 ? bezier(time, ta, get(a, f), c[0], c[1], c[2], c[3], tb, get(b, f)) : get(a, f);
    });
  }
  const u = (time - ta) / (tb - ta || 1);
  return fields.map((f) => get(a, f) + (get(b, f) - get(a, f)) * u);
}

export class SpineRig {
  constructor(json, images) {
    this.bones = json.bones.map((b) => ({
      name: b.name, parent: b.parent || null, length: b.length || 0,
      x: b.x || 0, y: b.y || 0, rotation: b.rotation || 0, scaleX: b.scaleX ?? 1, scaleY: b.scaleY ?? 1,
    }));
    this.index = Object.fromEntries(this.bones.map((b, i) => [b.name, i]));
    const skin = (json.skins || []).find((s) => s.name === 'default') || json.skins?.[0];
    this.slots = (json.slots || []).map((s) => {
      const a = s.attachment && skin?.attachments?.[s.name]?.[s.attachment];
      return { name: s.name, bone: this.index[s.bone], region: a && (!a.type || a.type === 'region') ? { ...a, image: images[a.path || s.attachment] } : null };
    });
    this.animations = {};
    for (const [name, a] of Object.entries(json.animations || {})) {
      let dur = 0;
      for (const B of Object.values(a.bones || {})) for (const keys of Object.values(B)) for (const k of keys) dur = Math.max(dur, k.time || 0);
      this.animations[name] = { bones: a.bones || {}, duration: dur };
    }
    this.local = this.bones.map(() => ({ rotation: 0, x: 0, y: 0, scaleX: 1, scaleY: 1 }));
    this.world = this.bones.map(() => ({ a: 1, b: 0, c: 0, d: 1, x: 0, y: 0 }));
    this.setPose(null, 0);
  }

  // Local transforms of an animation at a time (setup pose when anim is null).
  poseOf(anim, time) {
    const A = anim && this.animations[anim];
    return this.bones.map((b) => {
      const tl = A?.bones[b.name] || {};
      const r = sample(tl.rotate, time, ['value'], 0), t = sample(tl.translate, time, ['x', 'y'], 0), s = sample(tl.scale, time, ['x', 'y'], 1);
      return {
        rotation: b.rotation + (r ? r[0] : 0), x: b.x + (t ? t[0] : 0), y: b.y + (t ? t[1] : 0),
        scaleX: b.scaleX * (s ? s[0] : 1), scaleY: b.scaleY * (s ? s[1] : 1),
      };
    });
  }

  // Set the pose, optionally blended from another pose (mix 0..1 of `from`).
  setPose(anim, time, from = null, mix = 0) {
    const p = this.poseOf(anim, time);
    if (from && mix > 0) {
      for (let i = 0; i < p.length; i++) for (const k of ['rotation', 'x', 'y', 'scaleX', 'scaleY']) p[i][k] += (from[i][k] - p[i][k]) * mix;
    }
    this.local = p;
    this.bones.forEach((b, i) => {
      const l = p[i], r = l.rotation * RAD, cs = Math.cos(r), sn = Math.sin(r);
      const la = cs * l.scaleX, lb = -sn * l.scaleY, lc = sn * l.scaleX, ld = cs * l.scaleY;
      const P = b.parent != null ? this.world[this.index[b.parent]] : { a: 1, b: 0, c: 0, d: 1, x: 0, y: 0 };
      this.world[i] = {
        a: P.a * la + P.b * lc, b: P.a * lb + P.b * ld, c: P.c * la + P.d * lc, d: P.c * lb + P.d * ld,
        x: P.a * l.x + P.b * l.y + P.x, y: P.c * l.x + P.d * l.y + P.y,
      };
    });
  }

  // World position of a point given in a bone's local space.
  toWorld(bone, lx, ly) {
    const w = this.world[this.index[bone]];
    return [w.a * lx + w.b * ly + w.x, w.c * lx + w.d * ly + w.y];
  }

  // Bone-local coordinates of a world point in the current pose.
  toLocal(bone, x, y) {
    const w = this.world[this.index[bone]], det = w.a * w.d - w.b * w.c || 1, dx = x - w.x, dy = y - w.y;
    return [(w.d * dx - w.b * dy) / det, (-w.c * dx + w.a * dy) / det];
  }

  // Draw with a view transform: screen = (ox + x * z, oy - y * z).
  draw(ctx, ox, oy, z) {
    for (const s of this.slots) {
      const R = s.region;
      if (!R?.image?.complete || !R.image.naturalWidth) continue;
      const w = this.world[s.bone], r = (R.rotation || 0) * RAD, cs = Math.cos(r), sn = Math.sin(r);
      const sx = R.scaleX ?? 1, sy = R.scaleY ?? 1;
      // attachment local: translate(x, y) · rotate(r) · scale · flip y (image rows run down)
      const aa = cs * sx, ab = sn * sy, ac = sn * sx, ad = -cs * sy;
      const m = { a: w.a * aa + w.b * ac, b: w.a * ab + w.b * ad, c: w.c * aa + w.d * ac, d: w.c * ab + w.d * ad };
      const tx = w.a * R.x + w.b * R.y + w.x, ty = w.c * R.x + w.d * R.y + w.y;
      ctx.setTransform(m.a * z, -m.c * z, m.b * z, -m.d * z, ox + tx * z, oy - ty * z);
      ctx.drawImage(R.image, -R.width / 2, -R.height / 2, R.width, R.height);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}
