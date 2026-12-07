// People: children drawn like picture-book toys (see kid.js), with swinging arms and legs.
// They sit at tables, wander round rooms and roof terraces, run in the hall, swim, stroll across the meadow,
// cheer, and in the school day walk from room to room.
// Each body part is one instanced mesh, so a whole school of children stays fast. Parts that move together
// (the body, head and face; a leg and its shoe; an arm and its hand) share one set of matrices, and each part's
// ink line shares the matrices of its part. Each hairstyle (and the bag) lists only the children who have it, so
// nobody draws hair they aren't wearing.
import * as THREE from 'three';
import { HIP, SHOULDER, LEG_X, ARM_X, SIT_DROP, SWIM_DROP, kidParts, kidLook, HAIR_PART, HATS, EXTRAS, LEG_EXTRAS, OFF_WHEN_SEATED, INKED, drawn, toon, KID_LINE, inkOf } from './kid.js';

const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

const MAX = 800;
export function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const look = p => kidLook(Math.floor(p.ph * 1e6));
// (Looks made elsewhere, like the teachers', may leave some of these out.)
const LOOK_DEFAULTS = { shoes: '#fbfaf6', hat: '#e6463c', bag: null };

// Keep someone out of the furniture: a gentle push out of any circle they are in, so they slide round it.
export function nudgeClear(p, obstacles, pad = 0.02) {
  for (const o of obstacles) {
    const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), R = o.r + pad;
    if (d < R && d > 1e-5) { const push = Math.min(R - d, 0.02); p.x += dx / d * push; p.z += dz / d * push; }
  }
}

export class Crowd {
  constructor(world) {
    this.world = world;
    const P = kidParts();
    const tinted = toon('#ffffff');
    this.all = [];
    // name: [geometry, colour (null = each child's own), shares matrices with, casts a shadow]; the ink line goes on
    // the parts in INKED (kid.js). Each hairstyle and each extra (hood, skirt, headphones, bag) has its own list.
    const SPEC = {
      torso: [P.torso, null, null, true], head: [P.head, null, 'torso', true], ...(drawn('eyes') ? { eyes: [P.eyes, '#2a2523', 'torso'] } : {}),
      ...Object.fromEntries(HAIR_PART.map(h => [h, [P[h], null, null]])),
      ...Object.fromEntries(EXTRAS.map(x => [x, [P[x], null, null, x === 'coat']])),
      legL: [P.leg, null, null], legR: [P.leg, null, null], shoeL: [P.shoe, null, 'legL'], shoeR: [P.shoe, null, 'legR'],
      ...Object.fromEntries(LEG_EXTRAS.flatMap(([x, col]) => [[x + 'L', [P[x], col, 'legL']], [x + 'R', [P[x], col, 'legR']]])),
      armL: [P.arm, null, null], armR: [P.arm, null, null], handL: [P.hand, null, 'armL'], handR: [P.hand, null, 'armR'],
    };
    const inked = name => INKED.has(name.replace(/[LR]$/, ''));
    this.meshes = {}; this.inks = {};
    for (const [name, [geo, colour, share, shadow]] of Object.entries(SPEC)) {
      const ink = inked(name);
      const m = new THREE.InstancedMesh(geo, colour ? toon(colour) : tinted, MAX);
      if (share) m.instanceMatrix = this.meshes[share].instanceMatrix;
      m.castShadow = !!shadow; m.count = 0; m.frustumCulled = false; m.userData.people = true; m.raycast = () => {};
      world.scene.add(m); this.meshes[name] = m; this.all.push(m);
      if (ink) {
        const o = new THREE.InstancedMesh(inkOf(geo), KID_LINE, MAX);
        o.instanceMatrix = m.instanceMatrix; o.count = 0; o.frustumCulled = false; o.userData.people = true; o.raycast = () => {};
        world.scene.add(o); this.all.push(o); this.inks[name] = o;
      }
    }
    // Which colour each instanced part takes from the child's look.
    // (Each extra's colour is in the child's look under its own name.)
    this.colourOf = { torso: 'top', armL: 'sleeve', armR: 'sleeve', legL: 'shorts', legR: 'shorts', shoeL: 'shoes', shoeR: 'shoes', head: 'skin', handL: 'skin', handR: 'skin',
      ...Object.fromEntries(EXTRAS.map(x => [x, x])), ...Object.fromEntries(HAIR_PART.map(h => [h, HATS.has(h) ? 'hat' : 'hair'])) };
    this.people = [];
    this.near = null;                 // in walk mode: hide anyone right next to the camera
    this.onStep = null;               // called with (x, z) as people walk between rooms (to wear paths)
    const self = this;
    this.mesh = { get visible() { return self.meshes.torso.visible; }, set visible(v) { for (const m of self.all) m.visible = v; } };
    this.tmp = { base: new THREE.Matrix4(), part: new THREE.Matrix4(), rot: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), e: new THREE.Euler() };
    world.updaters.add(dt => this.update(dt));
  }
  setCount(n) {
    const c = new THREE.Color(), counts = Object.fromEntries([...HAIR_PART, ...EXTRAS].map(h => [h, 0]));
    // Each child's place in its hairstyle's list (p.hi) and in the list of each extra it has (p.xi[extra], or -1).
    for (const p of this.people) {
      const L = p.look = { ...LOOK_DEFAULTS, ...(p.look || look(p)) };
      L.sleeve = L.sleeve || L.top; L.accent = L.accent || L.top;
      p.hair = HAIR_PART[L.style | 0] || HAIR_PART[0]; p.hi = counts[p.hair]++;
      p.xi = {}; for (const x of EXTRAS) p.xi[x] = L[x] ? counts[x]++ : -1;
    }
    for (const [name, m] of Object.entries(this.meshes)) { m.count = name in counts ? counts[name] : n; if (this.inks[name]) this.inks[name].count = m.count; }
    this.people.forEach((p, i) => {
      for (const [name, key] of Object.entries(this.colourOf)) {
        const j = HAIR_PART.includes(name) ? (name === p.hair ? p.hi : -1) : EXTRAS.includes(name) ? p.xi[name] : i;
        if (j >= 0) this.meshes[name].setColorAt(j, c.set(p.look[key] || '#ffffff'));
      }
    });
    for (const name of Object.keys(this.colourOf)) if (this.meshes[name].instanceColor) this.meshes[name].instanceColor.needsUpdate = true;
  }
  // zones: [{ ox, oy, oz, w, d, inside(x, z, m) | rect {x0,z0,x1,z1} + ok(x, z), walkers, seats: [[x,y,z]], fill, speed, kind, boxId }]
  set(zones, seed = 1) {
    const r = seeded(seed);
    this.people = [];
    for (const z of zones) this.addZone(z, r);
    this.setCount(this.people.length);
    this.update(0);
  }
  addZone(z, r) {
    for (const s of z.seats || []) {
      if (r() > (z.fill ?? 0.8) || this.people.length >= MAX) continue;
      this.people.push({ kind: 'sit', boxId: z.boxId, x: z.ox + s[0], y: z.oy + s[1], z: z.oz + s[2], s: 0.72 + r() * 0.08, ph: r() * 6, yaw: s[3] ?? Math.PI + (r() - 0.5) * 0.6 });
    }
    for (let i = 0; i < (z.walkers || 0) && this.people.length < MAX; i++) {
      const p = { kind: z.kind || 'walk', zone: z, s: z.adults && i === 0 ? 1 : 0.72 + r() * 0.1, ph: r() * 6, wait: r() * 2, speed: (z.speed || 0.32) * (0.8 + r() * 0.4), yaw: r() * 6.28, r };
      const [x, zz] = this.pick(z, r); p.x = x; p.z = zz; p.y = z.oy; [p.tx, p.tz] = this.pick(z, r);
      this.people.push(p);
    }
  }
  // Somewhere in the zone to walk to. With `from` (where the walker is), the straight line there is checked too,
  // so nobody cuts across a courtyard, through a table or through a building on the yard; on a big yard the
  // next spot is near by. When nothing suits, they stay where they are.
  pick(z, r, from) {
    const clear = (x, zz) => !z.obstacles?.some(o => Math.hypot(x - o.x, zz - o.z) < o.r + 0.03);
    const okAt = z.rect ? (x, zz) => (!z.ok || z.ok(x, zz)) && clear(x, zz) : (x, zz, m) => z.inside(x - z.ox, zz - z.oz, m) && clear(x, zz);
    const walkable = (x, zz) => { if (!from) return true; for (let i = 1; i <= 5; i++) { const t = i / 6; if (!okAt(from.x + (x - from.x) * t, from.z + (zz - from.z) * t, 0.03)) return false; } return true; };
    for (let k = 0; k < 30; k++) {
      let x, zz;
      if (z.rect) { const R = z.rect; if (from && R.x1 - R.x0 > 3) { x = Math.min(R.x1, Math.max(R.x0, from.x + (r() - 0.5) * 3)); zz = Math.min(R.z1, Math.max(R.z0, from.z + (r() - 0.5) * 3)); } else { x = R.x0 + r() * (R.x1 - R.x0); zz = R.z0 + r() * (R.z1 - R.z0); } }
      else { x = z.ox + (r() - 0.5) * z.w; zz = z.oz + (r() - 0.5) * z.d; }
      if (okAt(x, zz, z.margin ?? 0.08) && walkable(x, zz)) return [x, zz];
    }
    return from ? [from.x, from.z] : z.rect ? [(z.rect.x0 + z.rect.x1) / 2, (z.rect.z0 + z.rect.z1) / 2] : [z.ox ?? 0, z.oz ?? 0];
  }
  // Send someone along a route (a list of Vector3), then let them wander in a zone when they arrive.
  route(p, path, then) { p.kind = 'path'; p.path = path; p.pi = 0; p.then = then; p.wait = p.r() * 1.2; }
  // Everyone in (or on) a building jumps for joy with their arms in the air.
  cheer(boxId) {
    let n = 0;
    for (const p of this.people) if (p.boxId === boxId || p.zone?.boxId === boxId) { p.jumpT = 1.8 + p.ph * 0.05; n++; }
    return n;
  }
  // Nobody walks through anybody: walkers keep a body's width apart (0.038 of their two sizes) and step round people
  // sitting down. A push that would take someone through a wall or into furniture is not made.
  separate() {
    const P = this.people, n = P.length, moves = p => p.kind === 'walk' || p.kind === 'run' || p.kind === 'path' || p.kind === 'swim';
    const room = (p, x, z) => { const zn = p.zone; if (!zn?.inside) return true; if (!zn.inside(x - zn.ox, z - zn.oz, 0.02)) return false; return !zn.obstacles?.some(o => Math.hypot(x - o.x, z - o.z) < o.r * 0.9); };
    const shove = (p, dx, dz) => { if (room(p, p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; } };
    for (let i = 0; i < n; i++) {
      const a = P[i]; if (a.kind === 'agent' || a.hidden) continue;
      const am = moves(a);
      for (let j = i + 1; j < n; j++) {
        const b = P[j]; if (b.kind === 'agent' || b.hidden) continue;
        const bm = moves(b);
        if ((!am && !bm) || Math.abs(a.y - b.y) > 0.1) continue;
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), R = 0.038 * (a.s + b.s);
        if (!(d < R && d > 1e-5)) continue;
        const ux = dx / d, uz = dz / d, gap = Math.min(R - d, 0.02);
        if (!am) shove(b, ux * gap, uz * gap);
        else if (!bm) shove(a, -ux * gap, -uz * gap);
        else { shove(a, -ux * gap / 2, -uz * gap / 2); shove(b, ux * gap / 2, uz * gap / 2); }
      }
    }
    // Someone walking through the school (walk mode): people in the way step aside.
    const nr = this.near;
    if (nr?.push) for (const p of P) {
      if (p.kind === 'agent' || p.hidden || !moves(p) || Math.abs(p.y - nr.y) > 0.2) continue;
      const dx = p.x - nr.x, dz = p.z - nr.z, d = Math.hypot(dx, dz);
      if (d < nr.push && d > 1e-5) { const gap = Math.min(nr.push - d, 0.03); shove(p, dx / d * gap, dz / d * gap); }
    }
  }
  update(dt) {
    const t = (this.t = (this.t || 0) + dt);
    let steps = 0;
    if (dt > 0) this.separate();
    this.people.forEach((p, i) => {
      let moving = false;
      if (p.kind === 'agent') moving = !!p.moving;
      else if (p.kind === 'path') {
        if (p.wait > 0) p.wait -= dt;
        else {
          const tgt = p.path[p.pi];
          const dx = tgt.x - p.x, dz = tgt.z - p.z, dy = tgt.y - p.y, dd = Math.hypot(dx, dz, dy);
          const st = Math.min(dd, p.speed * 1.25 * dt);
          if (dd > 1e-4) { p.x += dx / dd * st; p.z += dz / dd * st; p.y += dy / dd * st; if (Math.abs(dx) + Math.abs(dz) > 1e-4) p.yaw = Math.atan2(dx, dz); }
          moving = true;
          if (dd < 0.02) { p.pi++; if (p.pi >= p.path.length) { const th = p.then; p.kind = th.kind || 'walk'; p.zone = th.zone; p.boxId = th.zone?.boxId; p.y = th.zone?.oy ?? p.y; p.wait = 0.3 + p.r() * 1.5; [p.tx, p.tz] = this.pick(th.zone, p.r); } }
        }
      } else if (p.kind === 'swim') {
        if (p.wait > 0) p.wait -= dt;
        else { const dx = p.tx - p.x, dz = p.tz - p.z, dd = Math.hypot(dx, dz); if (dd < 0.03) { [p.tx, p.tz] = this.pick(p.zone, p.r); } else { const st = Math.min(dd, p.speed * 0.5 * dt); p.x += dx / dd * st; p.z += dz / dd * st; p.yaw = Math.atan2(dx, dz); } }
      } else if (p.kind !== 'sit') {
        if (p.wait > 0) { p.wait -= dt; }
        else {
          const dx = p.tx - p.x, dz = p.tz - p.z, dd = Math.hypot(dx, dz);
          if (dd < 0.02) { p.wait = 0.4 + p.r() * (p.kind === 'run' ? 0.3 : 2.2); [p.tx, p.tz] = this.pick(p.zone, p.r, p); }
          else { const st = Math.min(dd, p.speed * dt); p.x += dx / dd * st; p.z += dz / dd * st; p.yaw = Math.atan2(dx, dz); moving = true; if (p.zone?.obstacles) nudgeClear(p, p.zone.obstacles); }
        }
      }
      if (moving) p.walk = (p.walk || 0) + dt * ((p.kind === 'agent' ? p.pose : p.kind) === 'run' ? 16 : 10);
      if (moving && p.kind === 'path' && this.onStep && p.y < 0.06 && (p.trail = (p.trail || 0) + dt) > 0.06 && steps++ < 160) { p.trail = 0; this.onStep(p.x, p.z); }
      this.pose(i, p, moving, t, dt);
    });
    for (const m of this.all) { const a = m.instanceMatrix; if (a.clearUpdateRanges) { a.clearUpdateRanges(); a.addUpdateRange(0, Math.max(1, m.count) * 16); } a.needsUpdate = true; }      // (only the people in use go to the GPU)
  }
  // Put one person's body parts in place for this moment.
  pose(i, p, moving, t, dt) {
    const { base, part, rot, q, v, s, up, e } = this.tmp, M = this.meshes, kind = p.kind === 'agent' ? p.pose : p.kind;
    let legL = 0, legR = 0, armL = 0, armR = 0, outL = -0.12, outR = 0.12, y = p.y, lean = 0;
    const swing = Math.sin(p.walk || 0);
    if (kind === 'sit') { legL = legR = -1.45; armL = armR = -0.55; y -= SIT_DROP * p.s; }      // (scaled like the child, so the bum lands on the seat)
    else if (kind === 'swim') { y -= SWIM_DROP; const w = t * 4 + p.ph; armL = Math.sin(w) * 2.6; armR = Math.sin(w + Math.PI) * 2.6; lean = 0.3; }
    else if (kind === 'hang') { legL = -0.35; legR = -0.2; armL = armR = -3.0; outL = -0.1; outR = 0.1; }
    else if (kind === 'hold') { armL = armR = -1.25; outL = -0.25; outR = 0.25; }
    else if (kind === 'climb') { const c = Math.sin(t * 9 + p.ph); legL = c * 0.6 - 0.3; legR = -c * 0.6 - 0.3; armL = -2.6 + c * 0.45; armR = -2.6 - c * 0.45; }
    else if (moving) { const a = kind === 'run' ? 0.9 : 0.55; legL = swing * a; legR = -swing * a; armL = -swing * a * 0.9; armR = swing * a * 0.9; y += Math.abs(Math.cos(p.walk || 0)) * (kind === 'run' ? 0.012 : 0.006); lean = kind === 'run' ? 0.18 : 0.04; }
    else { armL = Math.sin(t * 1.5 + p.ph) * 0.05; armR = -armL; }
    if (p.jumpT > 0) { p.jumpT -= dt; y += Math.abs(Math.sin(t * 9 + p.ph)) * 0.07; const wave = 2.7 + Math.sin(t * 14 + p.ph) * 0.25; outL = -wave; outR = wave; armL = armR = 0; }
    const nr = this.near, hide = p.hidden || (nr && Math.abs(p.y - nr.y) < 0.2 && Math.hypot(p.x - nr.x, p.z - nr.z) < nr.r);
    q.setFromAxisAngle(up, p.yaw); v.set(p.x, y, p.z); s.setScalar(hide ? 1e-4 : p.s);
    base.compose(v, q, s);
    if (lean || p.tilt) base.multiply(rot.makeRotationX(lean + (p.tilt || 0)));
    M.torso.setMatrixAt(i, base);         // also the head and face
    if (p.hair) M[p.hair].setMatrixAt(p.hi, base);
    if (p.xi) for (const x of EXTRAS) if (p.xi[x] >= 0) M[x].setMatrixAt(p.xi[x], kind === 'sit' && OFF_WHEN_SEATED.has(x) ? ZERO : base);
    const limb = (mesh, x, yy, rx, rz) => { part.makeTranslation(x, yy, 0).multiply(rot.makeRotationFromEuler(e.set(rx, 0, rz))); mesh.setMatrixAt(i, part.premultiply(base)); };
    limb(M.legL, -LEG_X, HIP, legL, 0);
    limb(M.legR, LEG_X, HIP, legR, 0);
    limb(M.armL, -ARM_X, SHOULDER, armL, outL);
    limb(M.armR, ARM_X, SHOULDER, armR, outR);
  }
  clear() { this.people = []; this.setCount(0); }
}
