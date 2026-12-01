import assert from 'node:assert/strict';
import {createRun, updateRun} from '../web/back-nine-sim.js';
import {COURSE, distance} from '../web/back-nine-course.js';
import {canEnterCart, swapCartCandidate} from '../web/chase-player.js';
import {holdState} from '../web/back-nine-polish.js';
import {chaseMessages} from '../web/back-nine-messages.js';
import {EXIT_RELEASE, EXIT_RELEASE_SECONDS, EXIT_OPEN_SECONDS, EXIT_CLEARANCE} from '../web/chase-tactics.js';
import {featureBroken, featurePose} from '../web/course-destruction-state.js';
import {constrainFeatureMotion, hullOverlap} from '../web/vehicle-contact.js';

const tick = (r, input = {}, n = 1) => { for (let i = 0; i < n; i++) updateRun(r, input, 1 / 60); };

// 1. Driving a damaged cart beside an intact course cart swaps to 100% health and parks the damaged cart behind.
{
  const r = createRun();
  r.mode = 'driving'; r.grace = 999;
  const target = COURSE.features.find(f => f.id === 'pump-yard-cart');
  Object.assign(r.cart, {x: target.x + 2.8, y: target.y, yaw: 0.25, speed: 0, health: 38, hits: 2});
  Object.assign(r.joe, {x: 0, y: 80, speed: 0});

  const cand = swapCartCandidate(r);
  assert(cand && cand.feature.id === 'pump-yard-cart');
  assert.equal(cand.health, 100);
  assert.equal(holdState(r).label, 'Swap to fresh cart');
  assert.match(chaseMessages(r).banner, /swap to fresh cart \(100% health\)/i);

  tick(r, {use: true, explicitUse: true}, 40);
  assert.equal(r.foot, null);
  assert.equal(r.cart.health, 100, 'Player receives fresh 100% health cart');
  assert.equal(r.cart.hits, 0);
  assert(distance(r.cart, target) < 0.01, 'Player cart moves to parked cart pose');

  // Old 38% cart now occupies that feature slot without overlapping the newly boarded cart.
  const leftBehind = featurePose(r, target);
  assert(distance(leftBehind, {x: target.x + 2.8, y: target.y}) < 0.5);
  assert.equal(r.destruction.features[target.id].health, 38);
  assert.equal(hullOverlap(r.cart, 'cart', leftBehind, 'feature'), null);
  assert(r.events.some(e => e.type === 'swap-cart' && e.id === 'pump-yard-cart' && e.previousHealth === 38));

  // Driving away cleanly without snagging on the left-behind cart.
  tick(r, {throttle: 1}, 45);
  assert(r.cart.y > target.y + 1.5);
}

// 2. Full-health cart does NOT hijack normal voluntary dismount near a 100% parked cart.
{
  const r = createRun();
  r.mode = 'driving'; r.grace = 999;
  const target = COURSE.features.find(f => f.id === 'range-service-cart');
  Object.assign(r.cart, {x: target.x + 2.8, y: target.y, yaw: 0, speed: 0, health: 100});
  assert.equal(swapCartCandidate(r), null);
  tick(r, {use: true, explicitUse: true}, 40);
  assert(r.foot && r.foot.voluntary, 'At 100% health, holding Use dismounts onto foot normally');
}

// 3. Wrecked player on foot can board an intact course cart and resume driving at 100% health.
{
  const r = createRun();
  r.mode = 'driving'; r.grace = 999;
  const target = COURSE.features.find(f => f.id === 'range-service-cart');
  Object.assign(r.cart, {x: 0, y: 120, yaw: 0, speed: 0, health: 0, hits: 3, failedAt: 12});
  r.foot = {x: target.x + 2.1, y: target.y, yaw: 0, viewYaw: 0, moveYaw: 0, onFoot: true, speed: 0, steer: 0, surface: 'path', invulnerable: 0};
  Object.assign(r.joe, {x: 0, y: 100, speed: 0});

  assert.equal(canEnterCart(r), true);
  assert.equal(holdState(r).label, 'Board fresh cart');
  tick(r, {use: true, explicitUse: true}, 22);
  assert.equal(r.foot, null, 'Runner boarded intact course cart');
  assert.equal(r.cart.health, 100);
  assert.equal(r.cart.failedAt, undefined);
  assert(featureBroken(r, target), 'Previous wrecked cart state retired into the swapped slot');
}

// 4. Crushed parked cart cannot be boarded or swapped into.
{
  const r = createRun();
  r.mode = 'driving'; r.grace = 999;
  const target = COURSE.features.find(f => f.id === 'pump-yard-cart');
  const joe = {x: target.x, y: target.y + 1, yaw: 0, speed: 18};
  constrainFeatureMotion(joe, {x: target.x, y: target.y - 6, yaw: 0}, 'mower', r);
  assert(featureBroken(r, target));
  Object.assign(r.cart, {x: target.x + 2.8, y: target.y, health: 25, speed: 0});
  assert.equal(swapCartCandidate(r), null);
}

// 5. Garage shutter opening requires the extended release hold + slow motor lift before admitting the player.
{
  const r = createRun(2);
  r.mode = 'driving'; r.grace = 999;
  Object.assign(r.cart, {x: EXIT_RELEASE.x, y: EXIT_RELEASE.y, yaw: 0, speed: 0});
  assert(EXIT_RELEASE_SECONDS >= 3 && EXIT_OPEN_SECONDS >= 2);

  tick(r, {use: true, explicitUse: true}, 90); // 1.5s is no longer enough to free the shutter
  assert.equal(r.exitRelease.released, false);

  tick(r, {use: true, explicitUse: true}, Math.ceil(EXIT_RELEASE_SECONDS * 60) - 85);
  assert.equal(r.exitRelease.released, true);
  assert(r.exitRelease.open < EXIT_CLEARANCE, 'Shutter still blocks doorway immediately after release');

  // Halfway through clearance lift, doorway is still below clearance; after ~1.25s it clears.
  tick(r, {}, 36);
  assert(r.exitRelease.open < EXIT_CLEARANCE);
  assert.match(chaseMessages(r).banner, /Shutter grinding open/i);

  tick(r, {}, Math.ceil(EXIT_OPEN_SECONDS * EXIT_CLEARANCE * 60) - 24);
  assert(r.exitRelease.open >= EXIT_CLEARANCE);
}

console.log('PASS: course golf cart swapping (driving & on-foot), wreck retirement, crushed-cart rejection and extended garage opening');
