// Extra anomalies that are not customers:
//   Peeper  - leans out from behind a shelf, the customer or the counter, watches, then slips away. Tap it to scare it off.
//   Stalker - stands perfectly still in the aisle and is closer every time the player looks back from the TV.
// Both borrow the Customer sprite (true form, no note) and are never shown on the CCTV, so the TV stays fair.
import * as THREE from 'three';
import { Customer } from './customer.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => x * x * (3 - 2 * x);

// hide/show: where it stands when hidden and when peeping. lean: how far it tips over sideways (+ = to the left)
const SPOTS = {
  right: { hide: V(2.3, 0, -2.7), show: V(3.02, 0, -2.7), lean: -0.2 },
  left: { hide: V(-2.3, 0, -2.7), show: V(-3.02, 0, -2.7), lean: 0.2 },
  farRight: { hide: V(2.7, 0, -11.75), show: V(1.0, 0, -11.75), lean: 0.12 },
  farLeft: { hide: V(-2.7, 0, -11.75), show: V(-1.0, 0, -11.75), lean: -0.12 },
  shoulderR: { hide: V(0.05, -0.1, -0.35), show: V(0.72, 0.05, -0.35), lean: -0.28 },
  shoulderL: { hide: V(-0.05, -0.1, -0.35), show: V(-0.72, 0.05, -0.35), lean: 0.28 },
  // pops up from behind the counter, right in front of the player
  counter: { hide: V(0.95, -1.75, 0.72), show: V(0.95, -0.55, 0.72), lean: 0, fast: true },
};

// which spots a night may use
export function spotsFor(n, big) {
  const list = ['right', 'left', 'farRight', 'farLeft'];
  if (n === 1) return ['right', 'left'];
  if (n >= 3) list.push('right', 'left', 'shoulderR', 'shoulderL');
  if (n >= 4 && big) list.push('counter');
  return list;
}

class Spook {
  constructor(world, def) {
    this.world = world; this.def = def;
    const c = this.c = new Customer(world, def, { anomaly: true });
    c.reveal(); c.path = []; c.state = 'spook'; c.setView('front');
    c.cam.visible = false;
  }
  headPos() { return this.c.group.position.clone().add(V(0, this.def.h * 0.8, 0)); }
  dispose() { this.c.dispose(); this.gone = true; }
}

export class Peeper extends Spook {
  // hold: seconds it stares for
  constructor(world, def, spot, hold) {
    super(world, def);
    this.spot = spot; this.s = SPOTS[spot]; this.hold = hold;
    this.p = 0; this.phase = 'in';
    this.c.group.position.copy(this.s.hide);
  }
  static visible(camera, spot) {
    const p = SPOTS[spot].show.clone(); p.y += 1.1;
    camera.updateMatrixWorld();
    p.project(camera);
    return Math.abs(p.x) < 0.92;
  }
  get out() { return this.phase === 'in' ? this.p > 0.4 : this.phase === 'hold'; }
  retreat() { if (this.phase !== 'out') this.phase = 'out'; }
  update(dt, t, camera, cctvCam, watching) {
    if (this.phase === 'in') {
      // creeps out slowly, with a little hesitation half way
      const sp = this.s.fast ? 7 : this.p > 0.35 && this.p < 0.5 ? 0.22 : 0.95;
      this.p = Math.min(1, this.p + dt * sp);
      if (this.p >= 1) { this.phase = 'hold'; this.onShow && this.onShow(); }
    } else if (this.phase === 'hold') {
      if (watching) this.hold -= dt;
      if (this.hold <= 0) { this.phase = 'out'; this.onEscape && this.onEscape(); }
    } else {
      this.p -= dt * 5;
      if (this.p <= 0) { this.dispose(); return; }
    }
    const e = ease(Math.max(0, this.p));
    this.c.group.position.lerpVectors(this.s.hide, this.s.show, e);
    this.c.update(dt, t, camera, cctvCam);
    // breathing twitch while it stares
    const twitch = this.phase === 'hold' && Math.sin(t * 1.7) > 0.93 ? (Math.random() - 0.5) * 0.09 : 0;
    this.c.main.rotation.z += this.s.lean * e + twitch;
  }
}

const STEPS = [V(0.95, 0, -6.5), V(0.98, 0, -2.3), V(0.8, 0, -0.55)];
export class Stalker extends Spook {
  constructor(world, def) {
    super(world, def);
    this.side = Math.random() < 0.5 ? -1 : 1;
    this.i = -1;
    this.c.group.visible = false;
  }
  // called each time the player turns back from the TV. Returns the step reached (0..2)
  closer() {
    this.i = Math.min(STEPS.length - 1, this.i + 1);
    const p = STEPS[this.i];
    this.c.group.position.set(p.x * this.side, 0, p.z);
    this.c.group.visible = true;
    return this.i;
  }
  get last() { return this.i === STEPS.length - 1; }
  update(dt, t, camera, cctvCam) {
    this.c.update(dt, 0, camera, cctvCam); // t = 0: it does not move or breathe at all
    this.c.main.rotation.z = -0.1 * this.side;
  }
}
