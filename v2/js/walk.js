// Walk inside: a first-person view at a child's eye height. A joystick to walk and turn, a finger on the
// picture to look around, a button for every room that glides you there, and a button for every ride.
// You walk on whatever is under your feet: the ground, a room's floor, stairs, a ramp, a bridge, a flat roof,
// the running track. Walls, stair rails and furniture stop you; the floor being shown follows you up and down.
import * as THREE from 'three';
import { PROGRAMMES, SHAPES, LEVEL, MAX_LEVELS } from './catalogue.js';
import { GRID, square, groundAt, site } from './site.js';
import { storeyFloor, CUTTABLE, SINGLE_SPACE, outline } from './inside.js';
import { icon } from './icons.js';
import { h, esc, emo, say, sfx } from './ui.js';

const EYE = 0.17;           // about 1.3 metres: a six-year-old's eyes
const STEP_UP = 0.1;        // the tallest step I can climb (a stair is 0.07)
const STEP_DOWN = 0.22;     // the biggest drop I will step off (never a roof)
const HEAD = 0.15;          // things lower than this above my feet are in my way
const BODY = 0.055;         // how close I can get to a wall
// Pieces to walk on, found by looking straight down at them (rooms, roofs and the ground are worked out instead).
const ON_TOP = new Set(['stairs', 'spiral', 'ramp', 'bridge', 'steps', 'terraces', 'track', 'stage', 'circle', 'sandpit', 'garden']);
const NEAR = [[0, 0], [0.04, 0], [-0.04, 0], [0, 0.04], [0, -0.04]];      // (a spiral's steps have gaps between them)
const REACH = new Set(['stairs', 'spiral', 'bridge', 'ramp']);      // pieces whose thresholds reach a little way into the next square
// Rides: how long a go lasts when you are the one riding.
const RIDE_TIME = { slide: 9, zipline: 7, swings: 10, roundabout: 10, seesaw: 8, playtower: 8, climbdome: 8 };
const RIDE_EYE = 0.128, SIT_EYE = 0.085;      // on a ride you are the size of the children who ride it: eyes above your feet, and above the seat

export function startWalk({ world, model, root, yOf, walls = () => [], setFloor, onExit, crowd, pieceOf = () => null, obstaclesOf = () => [], rideOf = () => null, setRiding = () => {} }) {
  const cam = new THREE.PerspectiveCamera(70, world.w / world.h, 0.01, 120);
  const saved = { camera: world.camera, controls: world.controls.enabled };
  world.controls.enabled = false;
  world.camera = cam;
  // (y: where the camera's feet are, easing towards feet: the height of what I am standing on.)
  const me = { x: 0, z: 0, y: 0, feet: 0, yaw: 0, pitch: -0.08, floor: 0 };
  // Start out on the school yard, a little way from the buildings, looking at the school.
  const S = site();
  me.x = S.gate[0] + 0.5; me.z = S.gate[1] + 0.5;
  if (model.boxes.length) {
    const cx = model.boxes.reduce((a, b) => a + b.x + b.w / 2, 0) / model.boxes.length, cz = model.boxes.reduce((a, b) => a + b.z + b.d / 2, 0) / model.boxes.length;
    let best = null, bd = Infinity;
    for (let z = 0; z < GRID.d; z++) for (let x = 0; x < GRID.w; x++) {
      const q = square(x, z); if (!q?.build || q.zone === 'clearing' || model.at(x, z, 0)) continue;
      const d = Math.abs(Math.hypot(x + 0.5 - cx, z + 0.5 - cz) - 2.6) + (z + 0.5 < cz ? 1.5 : 0);
      if (d < bd) { bd = d; best = [x + 0.5, z + 0.5]; }
    }
    if (best) [me.x, me.z] = best;
    me.yaw = Math.atan2(-(cx - me.x), -(cz - me.z));
  }

  const ui = h(`<div class="walk-ui">
    <div class="walk-fade"></div>
    <button class="walk-exit" type="button">${icon('close')}<span>Back to the model</span></button>
    <div class="joy"><div class="knob"></div></div>
    <button class="walk-ride" type="button" hidden></button>
    <div class="walk-rooms"></div>
    <div class="walk-tip">Push the blue button to walk. Drag the picture to look around.</div>
  </div>`);
  root.appendChild(ui);
  const joy = ui.querySelector('.joy'), knob = ui.querySelector('.knob'), tip = ui.querySelector('.walk-tip'), fade = ui.querySelector('.walk-fade'), rideBtn = ui.querySelector('.walk-ride');
  let stick = { x: 0, y: 0 }, auto = null, ride = null;

  // The joystick: up walks forward, sideways turns.
  let jid = null;
  const jmove = e => {
    const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
    const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    stick = { x: dx, y: dy };
    knob.style.transform = `translate(${dx * 38}px, ${dy * 38}px)`;
  };
  joy.addEventListener('pointerdown', e => { if (jid !== null) return; jid = e.pointerId; try { joy.setPointerCapture(jid); } catch (err) { /* test */ } jmove(e); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === jid) jmove(e); });
  const jend = e => { if (e.pointerId !== jid) return; jid = null; stick = { x: 0, y: 0 }; knob.style.transform = ''; };
  joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);

  // Look around by dragging the picture. (On a ride, the ride turns you: dragging looks to one side of the way you are going.)
  let look = null;
  const cv = world.canvas;
  const onDown = e => { look = { x: e.clientX, y: e.clientY, yaw: ride ? ride.look : me.yaw, pitch: me.pitch, id: e.pointerId }; e.stopPropagation(); };
  const onMove = e => {
    if (!look || e.pointerId !== look.id) return;
    const yaw = look.yaw - (e.clientX - look.x) * 0.006;
    if (ride) ride.look = Math.max(-1.6, Math.min(1.6, yaw)); else me.yaw = yaw;
    me.pitch = Math.max(-0.9, Math.min(0.6, look.pitch - (e.clientY - look.y) * 0.004));
  };
  const onUp = e => { if (!look || e.pointerId === look.id) look = null; };
  cv.addEventListener('pointerdown', onDown, { capture: true });
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  // ---------- what is under my feet ----------
  // What a piece is made of, for walking: its meshes (to look down on), its walls (lines on the ground with
  // heights) and its solid posts (circles), all in the world. Worked out once for each piece as it stands.
  const known = new WeakMap(), outlines = new Map();
  function partsOf(g) {
    let k = known.get(g); if (k) return k;
    g.updateWorldMatrix(true, true);
    const meshes = [], segs = [], solids = [], p = new THREE.Vector3(), q = new THREE.Vector3();
    g.traverse(o => {
      if (o.isMesh && !o.userData.people) meshes.push(o);
      for (const [x0, z0, x1, z1, lo0, hi0, lo1, hi1] of o.userData.walkWalls || []) { o.localToWorld(p.set(x0, 0, z0)); o.localToWorld(q.set(x1, 0, z1)); segs.push([p.x, p.z, q.x, q.z, p.y + lo0, p.y + hi0, p.y + lo1, p.y + hi1]); }
      for (const [x, z, r] of o.userData.solid || []) { o.localToWorld(p.set(x, 0, z)); solids.push([p.x, p.z, r]); }
    });
    k = { meshes, segs, solids }; known.set(g, k); return k;
  }
  const outlineOf = b => { let o = outlines.get(b.id); if (!o) outlines.set(b.id, o = outline(b)); return o; };
  const ray = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3(), nrm = new THREE.Vector3(), nm = new THREE.Matrix3();
  // Looking straight down on a piece at (x, z) from head height: how high the first thing I see is (or null).
  function topOf(g, x, z, feet) {
    ray.set(from.set(x, feet + HEAD, z), DOWN); ray.far = HEAD + STEP_DOWN;
    for (const hit of ray.intersectObjects(partsOf(g).meshes, false)) {
      if (!hit.face) continue;
      nrm.copy(hit.face.normal).applyNormalMatrix(nm.getNormalMatrix(hit.object.matrixWorld));
      if (nrm.y > 0.5) return hit.point.y;
    }
    return null;
  }
  // Where I could stand at (x, z), with my feet now at this height: { y, level, b } for the highest thing I can
  // step on to (not more than a step up, not a big drop), or null if there is nothing, or something is in the way.
  function standAt(x, z, feet) {
    const xi = Math.floor(x), zi = Math.floor(z), q = square(xi, zi);
    if (!q) return null;
    let best = null, room0 = false;
    const take = (y, level, b = null) => { if (y <= feet + STEP_UP && y >= feet - STEP_DOWN && (!best || y > best.y)) best = { y, level, b }; };
    const seen = new Set();
    for (let l = 0; l < MAX_LEVELS; l++) {
      const b = model.at(xi, zi, l); if (!b || seen.has(b.id)) continue;
      seen.add(b.id);
      const y0 = yOf(b);
      if (CUTTABLE.has(b.shape)) {
        // A room: a floor on every storey (one floor for a tall room), and its flat roof where nothing stands on it.
        if (b.level === 0) room0 = true;
        const n = SINGLE_SPACE.has(b.type) ? 1 : b.h;
        for (let k = 0; k < n; k++) take(y0 + k * LEVEL + 0.02, b.level + k, b);
        if (SHAPES[b.shape]?.flat && !model.at(xi, zi, b.level + b.h) && outlineOf(b).inside(x - (b.x + b.w / 2), z - (b.z + b.d / 2), -0.04))
          take(y0 + b.h * LEVEL + (model.open(b) ? (b.shape === 'box' ? 0.016 : 0.031) : 0.002), b.level + b.h, b);
      } else if (b.shape === 'tube') {
        // (Through the tube, along its middle.)
        const off = b.w >= b.d ? Math.abs(z - (b.z + b.d / 2)) : Math.abs(x - (b.x + b.w / 2));
        if (off < (Math.min(b.w, b.d) - 0.32) / 2 - 0.04) take(y0 + 0.03, b.level, b);
      } else if (ON_TOP.has(b.shape)) {
        const g = pieceOf(b.id); if (!g) continue;
        let top = null;
        for (const [ox, oz] of b.shape === 'spiral' ? NEAR : NEAR.slice(0, 1)) {
          const t = topOf(g, x + ox, z + oz, feet);
          if (t === null) continue;
          if (t > feet + STEP_UP) { if (!ox && !oz) return null; continue; }      // (a rail or a kerb in the way)
          if (top === null || t > top) top = t;
        }
        if (top !== null) take(top, b.level + (top - y0) / LEVEL, b);
      }
    }
    // The threshold of stairs, a bridge or a ramp in the next square reaches a little way into this one.
    const fx = x - xi, fz = z - zi;
    for (const [dx, dz, edge] of [[-1, 0, fx], [1, 0, 1 - fx], [0, -1, fz], [0, 1, 1 - fz]]) {
      if (edge > 0.07) continue;
      for (let l = 0; l < MAX_LEVELS; l++) {
        const b = model.at(xi + dx, zi + dz, l); if (!b || seen.has(b.id) || !REACH.has(b.shape)) continue;
        seen.add(b.id);
        const g = pieceOf(b.id), t = g ? topOf(g, x, z, feet) : null;
        if (t !== null && t <= feet + STEP_UP) take(t, b.level + (t - yOf(b)) / LEVEL, b);
      }
    }
    // The ground (unless a ground-floor room stands here: then its floor is the ground). Not the sea or the rocks.
    if (!room0 && q.zone !== 'water' && q.zone !== 'rocks') take(Math.max(groundAt(x, z), site().sea + 0.02), 0);
    return best;
  }
  // How far (x, z) is from a line, and how far along it the nearest point is.
  const toLine = (x, z, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / l2)); return [Math.hypot(x - ax - vx * t, z - az - vz * t), t]; };
  // Pieces with walls or posts of their own to bump into.
  const walled = model.boxes.filter(b => ['stairs', 'spiral', 'ramp', 'slide'].includes(b.shape));
  // Is something in the way at (x, z)? The walls of the rooms on this floor, stair walls and rails, a tower.
  function inTheWay(x, z, feet) {
    for (const [ax, az, bx, bz] of walls()) if (toLine(x, z, ax, az, bx, bz)[0] < BODY) return true;
    for (const b of walled) {
      if (x < b.x - 0.2 || x > b.x + b.w + 0.2 || z < b.z - 0.2 || z > b.z + b.d + 0.2) continue;
      const g = pieceOf(b.id); if (!g) continue;
      const P = partsOf(g);
      for (const [ax, az, bx, bz, lo0, hi0, lo1, hi1] of P.segs) {
        const [d, t] = toLine(x, z, ax, az, bx, bz);
        if (d < 0.045 && feet + HEAD > lo0 + (lo1 - lo0) * t && feet + STEP_UP < hi0 + (hi1 - hi0) * t) return true;
      }
      if (feet < yOf(b) + 0.3) for (const [sx, sz, r] of P.solids) if (Math.hypot(x - sx, z - sz) < r + 0.03) return true;
    }
    return false;
  }
  const spot = (x, z) => (inTheWay(x, z, me.feet) ? null : standAt(x, z, me.feet));
  // Which floor is shown follows me: a room's own storey; on stairs or a ramp, the floor I am nearer to (with a
  // little stickiness, so standing half way up does not flicker between two).
  function onLevel(c) {
    let lvl = Math.round(c.level);
    if (c.b && ON_TOP.has(c.b.shape)) lvl = Math.abs(c.level - me.floor) > 0.7 ? Math.round(c.level) : me.floor;
    lvl = Math.max(0, lvl);
    if (lvl !== me.floor) { me.floor = lvl; setFloor(lvl); }
  }
  // Take a step to (x, z) if I can; if a wall is in the way, slide along it.
  function stepTo(nx, nz) {
    let c = spot(nx, nz), x = nx, z = nz;
    if (!c) { c = spot(nx, me.z); x = nx; z = me.z; }
    if (!c) { c = spot(me.x, nz); x = me.x; z = nz; }
    if (!c) return false;
    me.x = x; me.z = z; me.feet = c.y; onLevel(c);
    return true;
  }
  // Furniture in the room I am in: I am eased out of it, so I walk round tables and not through them.
  function roundFurniture() {
    const b = model.at(Math.floor(me.x), Math.floor(me.z), me.floor);
    if (!b || !CUTTABLE.has(b.shape) || Math.abs(yOf(b) + storeyFloor(b, me.floor) + 0.02 - me.feet) > 0.05) return;
    for (const o of obstaclesOf(b.id) || []) {
      const d = Math.hypot(me.x - o.x, me.z - o.z), R = o.r * 0.8 + 0.04;
      if (d >= R || d < 1e-4) continue;
      const push = Math.min(R - d, 0.02), x = me.x + (me.x - o.x) / d * push, z = me.z + (me.z - o.z) / d * push;
      if (!inTheWay(x, z, me.feet)) { me.x = x; me.z = z; }
    }
  }

  // ---------- a button for every room (glide there) and for every ride (have a go) ----------
  const rooms = ui.querySelector('.walk-rooms');
  const seen = new Set();
  for (const b of model.boxes) {
    const P = PROGRAMMES[b.type];
    if (!P || !CUTTABLE.has(b.shape) || seen.has(b.type + b.level)) continue;
    seen.add(b.type + b.level);
    const btn = h(`<button class="wroom" type="button">${emo(P.emoji)}<span>${esc(P.name)}${b.level ? ` <small>(floor ${b.level})</small>` : ''}</span></button>`);
    btn.addEventListener('click', () => { if (ride) return; sfx.tap(); say(`Let's go to the ${P.name.toLowerCase()}.`); goTo(b); });
    rooms.append(btn);
  }
  const rideName = b => (b.type === 'playground' ? SHAPES[b.shape]?.name : PROGRAMMES[b.type]?.name) || 'ride';
  const rides = model.boxes.filter(b => RIDE_TIME[b.shape]);
  for (const b of rides) {
    if (seen.has('ride' + b.shape)) continue;
    seen.add('ride' + b.shape);
    const btn = h(`<button class="wroom ride" type="button">${emo(PROGRAMMES[b.type].emoji)}<span>${esc(rideName(b))}</span></button>`);
    btn.addEventListener('click', () => startRide(b));
    rooms.append(btn);
  }
  rideBtn.addEventListener('click', () => { if (rideBtn.ride) startRide(rideBtn.ride); });
  function goTo(b) {
    const fy = yOf(b) + storeyFloor(b, b.level) + 0.02;
    const tx = b.x + b.w / 2, tz = b.z + b.d / 2, o = outlineOf(b);
    // Stand just inside the door (on the front wall), looking into the room; otherwise near the side I came from.
    let sx, sz, dir;
    for (let k = b.d / 2 - 0.17; k > 0.05; k -= 0.05) if (o.inside(0, k, 0.1)) { sx = tx; sz = tz + k; dir = 0; break; }
    if (sx === undefined) {
      dir = Math.atan2(me.x - tx, me.z - tz);
      sx = tx + Math.sin(dir) * Math.max(0.15, Math.min(b.w, b.d) * 0.3); sz = tz + Math.cos(dir) * Math.max(0.15, Math.min(b.w, b.d) * 0.3);
    }
    auto = { x0: me.x, z0: me.z, y0: me.y, x1: sx, z1: sz, y1: fy, yaw0: me.yaw, yaw1: dir, t: 0 };
    if (b.level !== me.floor) { me.floor = b.level; setFloor(b.level); }
  }
  ui.querySelector('.walk-exit').addEventListener('click', () => { sfx.tap(); stop(); onExit?.(); });

  // ---------- riding ----------
  // The same moves the children make in a school day (rides.js), seen through your own eyes: the ride carries a
  // pretend child (k) along its moving parts, and the camera sits where that child's eyes are.
  function startRide(b) {
    if (ride || auto) return;
    const drive = rideOf(b.id);
    if (!drive) return;
    sfx.whoosh(); say(`Wheee! The ${rideName(b).toLowerCase()}!`);
    ride = { b, drive, t: 0, T: RIDE_TIME[b.shape], look: 0, pitch: 0, base: me.yaw, last: null, pose: 'walk', off: [0, EYE - RIDE_EYE, 0], k: { s: 0.76, ph: 0, x: me.x, y: me.feet, z: me.z, yaw: me.yaw + Math.PI, pose: 'walk', rideFrom: [me.x, me.feet, me.z] } };
    if (b.level !== me.floor) { me.floor = b.level; setFloor(b.level); }
    setRiding(b.id);
    rideBtn.hidden = true; ui.classList.add('riding');
    tip.textContent = `Riding the ${rideName(b).toLowerCase()}. Drag the picture to look around.`;
  }
  function endRide() {
    const k = ride.k;
    ride = null; setRiding(null);
    fade.style.opacity = 0; ui.classList.remove('riding');
    tip.textContent = 'Push the blue button to walk. Drag the picture to look around.';
    // Back on my own feet, on whatever is under them.
    const c = standAt(me.x, me.z, k.y + 0.05) || standAt(me.x, me.z, Math.max(groundAt(me.x, me.z), 0) + 0.05);
    me.feet = c ? c.y : Math.max(groundAt(me.x, me.z), site().sea + 0.02);
    if (c) onLevel(c); else if (me.floor) { me.floor = 0; setFloor(0); }
  }
  const turnTo = (a, b, f) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * f; };
  function rideOn(dt) {
    ride.t += dt;
    const u = Math.min(1, ride.t / ride.T), k = ride.k;
    try { ride.drive(k, u); } catch (err) { endRide(); return; }
    // Out of sight (climbing the stairs inside the tower): the picture dims until I come out at the top.
    fade.style.opacity = k.hidden ? 1 : 0;
    if (!k.hidden) {
      // My eyes are where the rider's are. Getting on, getting off and changing how I sit, the picture eases
      // across (off: how far it still has to go); otherwise it stays exactly with the seat, so the ropes of a
      // swing stay beside me and do not swing through the view.
      const fy = k.y + (k.pose === 'sit' ? SIT_EYE : RIDE_EYE) - EYE;
      if (ride.hid) { ride.off = [0, 0, 0]; ride.hid = false; }      // (I came out at the top while the picture was dark)
      else if (k.pose !== ride.pose) ride.off = [me.x - k.x, me.y - fy, me.z - k.z];
      ride.pose = k.pose;
      const fadeOut = Math.exp(-dt * 8);
      ride.off = ride.off.map(o => o * fadeOut);
      me.x = k.x + ride.off[0]; me.z = k.z + ride.off[2]; me.feet = fy; me.y = fy + ride.off[1];
      // I face the way the ride faces me; on a swing or a seesaw the picture tips with the seat, down a slide it tips down the slope.
      ride.base = turnTo(ride.base, k.yaw + Math.PI, Math.min(1, dt * 7));
      let tip2 = -(k.tilt || 0) * 0.9;
      if (!k.tilt && ride.last && dt > 0) {
        const vx = (k.x - ride.last[0]) / dt, vy = (k.y - ride.last[1]) / dt, vz = (k.z - ride.last[2]) / dt, fwd = vx * Math.sin(k.yaw) + vz * Math.cos(k.yaw);
        if (fwd > 0.15) tip2 = Math.max(-0.6, Math.min(0.3, Math.atan2(vy, fwd))) * 0.7;
      }
      ride.pitch += (tip2 - ride.pitch) * Math.min(1, dt * 6);
      ride.last = [k.x, k.y, k.z];
    } else { ride.last = null; ride.hid = true; }
    if (u >= 1) endRide();
  }
  // Walking up to a ride: a big button to have a go.
  let lookT = 0;
  function offerRide(dt) {
    if ((lookT -= dt) > 0) return;
    lookT = 0.25;
    let best = null, bd = 0.75;
    if (!ride && !auto) for (const b of rides) {
      const dx = Math.max(b.x - me.x, 0, me.x - b.x - b.w), dz = Math.max(b.z - me.z, 0, me.z - b.z - b.d), d = Math.hypot(dx, dz);
      if (d < bd && Math.abs(yOf(b) - me.feet) < 0.4) { bd = d; best = b; }
    }
    if (best !== rideBtn.ride) { rideBtn.ride = best; if (best) rideBtn.innerHTML = `${emo(PROGRAMMES[best.type].emoji)}<span>Ride the ${esc(rideName(best).toLowerCase())}!</span>`; }
    rideBtn.hidden = !best;
  }

  const fn = dt => {
    cam.aspect = world.w / world.h; cam.updateProjectionMatrix();
    let bob = 0, yaw = me.yaw, pitch = me.pitch;
    if (ride) {
      rideOn(dt);
      if (ride) { yaw = me.yaw = ride.base; yaw += ride.look; pitch += ride.pitch; }
    } else if (auto) {
      auto.t = Math.min(1, auto.t + dt / 1.6);
      const e = auto.t < 0.5 ? 2 * auto.t * auto.t : 1 - Math.pow(-2 * auto.t + 2, 2) / 2;
      me.x = auto.x0 + (auto.x1 - auto.x0) * e; me.z = auto.z0 + (auto.z1 - auto.z0) * e; me.y = me.feet = auto.y0 + (auto.y1 - auto.y0) * e;
      yaw = me.yaw = turnTo(auto.yaw0, auto.yaw1, e);
      if (auto.t >= 1) auto = null;
    } else {
      yaw = me.yaw -= stick.x * dt * 1.6;
      const sp = -stick.y * dt * 0.9;
      if (sp) {
        const nx = Math.max(0.2, Math.min(GRID.w - 0.2, me.x - Math.sin(me.yaw) * sp)), nz = Math.max(0.2, Math.min(GRID.d - 0.2, me.z - Math.cos(me.yaw) * sp));
        if (stepTo(nx, nz)) { roundFurniture(); bob = Math.abs(Math.sin(performance.now() / 120)) * 0.006; }
      }
      me.y += (me.feet - me.y) * Math.min(1, dt * 12);
    }
    offerRide(dt);
    cam.position.set(me.x, me.y + EYE + bob, me.z);
    // Children next to me step aside; one right where I am standing is not drawn (so a head never fills the view).
    if (crowd) crowd.near = { x: me.x, y: me.y, z: me.z, r: 0.075, push: ride ? 0 : 0.15 };
    cam.rotation.set(pitch, yaw, 0, 'YXZ');
  };
  { const g = Math.max(groundAt(me.x, me.z), site().sea + 0.02), c = standAt(me.x, me.z, g); me.y = me.feet = c ? c.y : g; }
  world.updaters.add(fn);
  say('Walk inside your school! Push the blue button to walk, or tap a room to go there.');

  function stop() {
    if (ride) { ride = null; setRiding(null); }
    world.updaters.delete(fn);
    if (crowd) crowd.near = null;
    world.camera = saved.camera;
    world.controls.enabled = saved.controls;
    cv.removeEventListener('pointerdown', onDown, { capture: true });
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    ui.remove();
  }
  // (me: where the walker is; push: the joystick; ride: have a go on a ride; standAt: what is underfoot. For tests.)
  return { stop, me, push: (x, y) => { stick = { x, y }; }, ride: startRide, standAt, riding: () => !!ride };
}
