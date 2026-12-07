// Testing aid (not part of the app): a school with everything awkward in it (stacks, overhangs, stairs, a bridge,
// a ramp, rides), and helpers to run time forward and save pictures to dev/shots/ through tools/serve.py.
//   const T = await import('/dev/testschool.js'); T.build(__v2); await T.look(__v2, 'name', x, y, z, zoom);
export function build(v, extra = []) {
  const m = v.model; let id = 1; const bad = [];
  m.boxes = []; m.pad = { w: 0, e: 0, n: 0, s: 0 }; m.grown = []; m.history = []; m.reindex();
  const B = (type, shape, colour, x, z, w, d, h, level = 0, more = {}) => {
    const b = { id: id++, type, shape, colour, x, z, w, d, h, level, ...more }, r = m.check(b);
    if (r.ok) { m.boxes.push(b); m.reindex(); } else bad.push(`${type}/${shape}@${x},${z},${level}: ${r.why}`);
    return b;
  };
  B('hall', 'box', 'magenta', 1, 10, 3, 2, 2);                 // a flat roof two storeys up...
  B('track', 'track', 'red', 1, 10, 3, 2, 1, 2);               // ...with the running track on it
  B('stairs', 'stairs', 'teal', 4, 10, 1, 1, 2);               // stairs up to the track
  B('classroom', 'box', 'yellow', 1, 8, 2, 1, 1);              // a classroom...
  B('library', 'box', 'purple', 1, 8, 4, 1, 1, 1);             // ...with a library on top that sticks out two squares
  B('stairs', 'stairs', 'teal', 0, 8, 1, 1, 1);                // stairs up to the library
  B('bridge', 'bridge', 'magenta', 5, 8, 2, 1, 1, 1);          // a bridge from the library...
  B('art', 'box', 'pink', 7, 8, 1, 1, 2);                      // ...to the top floor of the art room
  B('lunch', 'box', 'orange', 5, 10, 2, 2, 1);                 // a flat roof one storey up
  B('stairs', 'spiral', 'teal', 7, 10, 1, 1, 1);               // spiral stairs up to it
  B('music', 'drum', 'red', 5, 12, 2, 1, 2);
  B('ramp', 'ramp', 'lime', 2, 12, 3, 1, 1);                   // a ramp up to the music room's top floor
  B('slide', 'slide', 'magenta', 6, 5, 1, 2, 3);
  B('zipline', 'zipline', 'yellow', 9, 8, 1, 4, 1);
  B('playground', 'swings', 'yellow', 1, 6, 1, 1, 1);
  B('playground', 'roundabout', 'yellow', 2, 6, 1, 1, 1);
  B('playground', 'seesaw', 'yellow', 3, 6, 1, 1, 1);
  B('playground', 'playtower', 'yellow', 4, 6, 1, 1, 1);
  B('playground', 'climbdome', 'yellow', 8, 6, 1, 1, 1);
  B('steps', 'steps', 'blue', 8, 12, 2, 2, 1);
  for (const e of extra) B(...e);
  m.nextId = id; m.changed({ loaded: true });
  return bad;
}
export const step = (v, n, dt = 0.05) => { for (let i = 0; i < n; i++) for (const f of [...v.world.updaters]) f(dt); };
// Save what the camera sees now as dev/shots/<name>.jpg.
export async function shot(v, name) {
  const w = v.world;
  for (const f of [...w.updaters]) f(0.001);
  w.renderer.render(w.scene, w.camera);
  const url = w.renderer.domElement.toDataURL('image/jpeg', 0.85), bin = atob(url.split(',')[1]), arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return (await fetch('/__shot/' + name, { method: 'PUT', body: arr })).status;
}
// The bird's-eye camera looking at a point, from the side (ax, az), this close; then a picture.
export async function look(v, name, x, y, z, zoom, ax = 6, az = 6, up = 7) {
  const w = v.world;
  w.camera.position.set(x + ax, y + up, z + az); w.controls.target.set(x, y, z); w.camera.zoom = zoom; w.camera.updateProjectionMatrix(); w.controls.update();
  return shot(v, name);
}
// In walk mode: walk in a straight line towards (tx, tz) with the joystick, as a child would; stops when there or stuck.
export function walkTo(v, tx, tz, max = 900) {
  const W = v.site.S.walking, me = W.me; let stuck = 0;
  for (let i = 0; i < max; i++) {
    const dx = tx - me.x, dz = tz - me.z, d = Math.hypot(dx, dz);
    if (d < 0.035) { W.push(0, 0); return true; }
    me.yaw = Math.atan2(-dx, -dz); W.push(0, -1);
    const px = me.x, pz = me.z;
    step(v, 1, 0.033);
    if (Math.hypot(me.x - px, me.z - pz) < 1e-4) { if (++stuck > 12) break; } else stuck = 0;
  }
  W.push(0, 0); return false;
}
// Walk through a list of points; says where it got to: [ok, x, feet, z, floor].
export function route(v, pts) {
  const me = v.site.S.walking.me; let ok = true;
  for (const [x, z] of pts) if (!walkTo(v, x, z)) { ok = false; break; }
  return [ok, +me.x.toFixed(2), +me.feet.toFixed(3), +me.z.toFixed(2), me.floor];
}
// In walk mode: put the walker down here (on the ground, or with their feet at this height).
export function put(v, x, z, feet = null) {
  const W = v.site.S.walking, me = W.me;
  me.x = x; me.z = z;
  let c = null;
  if (feet !== null) c = W.standAt(x, z, feet); else for (let y = 0; y < 2 && !c; y += 0.08) c = W.standAt(x, z, y);      // (the lowest thing to stand on here)
  me.y = me.feet = c ? c.y : feet ?? 0;
  return c ? +c.y.toFixed(3) : null;
}
// In walk mode: stand here, facing this way (radians; 0 looks towards -z), and take a picture.
export async function stand(v, name, x, z, yaw, pitch = -0.1, y = null) {
  const me = v.site.S.walking.me;
  me.x = x; me.z = z; me.yaw = yaw; me.pitch = pitch; if (y !== null) me.y = me.feet = y;
  step(v, 3, 0.016);
  return shot(v, name);
}
