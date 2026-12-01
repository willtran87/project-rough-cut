import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {captureCourseCheckpoint, restoreCourseCheckpoint} from '../web/course-checkpoint.js';

const context = {window: {}};
vm.runInNewContext(fs.readFileSync('web/joe-navigation.js', 'utf8'), context);
const api = context.window.RCJoeNavigation;

const distance = (a, b) => Math.hypot((a.x - b.x) * 0.72, a.y - b.y);
const ROUTE = [
  {x: 44, y: 185}, {x: 45, y: 215}, {x: 0, y: 230}, {x: -90, y: 250}, {x: -82, y: 315},
  {x: 34, y: 338}, {x: 92, y: 365}, {x: 82, y: 410}, {x: 0, y: 432}, {x: -92, y: 452},
  {x: -82, y: 505}, {x: -20, y: 525}, {x: 54, y: 565}, {x: -42, y: 585}, {x: 86, y: 612},
  {x: 20, y: 640}, {x: -76, y: 666}, {x: -16, y: 696}, {x: 58, y: 706}, {x: 96, y: 680},
  {x: 74, y: 630}, {x: 62, y: 565}, {x: 96, y: 470}, {x: 42, y: 425}, {x: -82, y: 390},
  {x: -92, y: 315}, {x: -102, y: 250}, {x: -96, y: 195}, {x: -35, y: 195},
];
const COURSE = {
  objectives: [
    {id: 'audit-bell', shortLabel: 'AUDIT BELL', x: 86, y: 148},
    {id: 'field-log', shortLabel: 'FIELD LOG', x: -98, y: 420},
    {id: 'release-review', shortLabel: 'RELEASE REVIEW', x: 97, y: 624},
  ],
  key: {x: -48, y: 249},
  sprinkler: {x: -94, y: 190},
  shedExit: {x: -18, y: 710},
  drainExit: {x: -78, y: 699},
};

const ids = list => Array.from(list, a => a.id);

// 1. Opening state (0 clues): neutral full-course patrol and legacy intercept compatibility.
{
  const brain = api.fresh();
  brain.roam = api.freshPatrol(7);
  assert.deepEqual(ids(api.lurkAnchors(brain, COURSE)), []);
  const step = api.patrol(brain, ROUTE, 0, () => true, false, COURSE);
  assert.equal(brain.intent, 'patrol');
  assert.equal(step.lurkFocus, null);
  const intercept = api.chooseIntercept(brain, ROUTE, {x: 0, y: 180, patrolIndex: 0}, () => true, COURSE);
  assert.equal(intercept.index, 0);
}

// 2. After loud Check 1: Joe hustles out of Check 1's solved south territory (30+ u/s) and prowls tightly around Check 2 / Check 3.
for (const seed of [1, 17, 42, 99, 256]) {
  const brain = api.fresh();
  brain.roam = api.freshPatrol(seed);
  assert.equal(api.noteObjective(brain, 'audit-bell', 'loud_signal', 24), true);
  assert.equal(api.noteObjective(brain, 'audit-bell', 'loud_signal', 25), false);
  let idx = api.resumePatrol(brain, ROUTE, {x: 86, y: 148}, () => true, COURSE);
  assert(brain.roam.speed >= 30, `Expected backlog hustle speed >=30 u/s from solved south zone (got ${brain.roam.speed})`);
  let pos = {...ROUTE[idx]};
  const firstStep = api.patrol(brain, ROUTE, idx, () => true, false, COURSE, pos);
  assert(firstStep.speed >= 30 && firstStep.pause === 0, `Expected non-stop hustle step toward Check 2 (got speed=${firstStep.speed}, pause=${firstStep.pause})`);
  idx = firstStep.index;
  pos = {...(firstStep.customTarget || ROUTE[idx])};
  // Advance out of solved Check 1 territory, then sample 40 patrol decisions.
  for (let i = 0; i < 6; i++) {
    const step = api.patrol(brain, ROUTE, idx, () => true, false, COURSE, pos);
    idx = step.index;
    pos = {...(step.customTarget || ROUTE[idx])};
  }
  let activeSteps = 0, check2FocusCount = 0;
  for (let i = 0; i < 40; i++) {
    const step = api.patrol(brain, ROUTE, idx, () => true, false, COURSE, pos);
    idx = step.index;
    pos = {...(step.customTarget || ROUTE[idx])};
    const dOpen = Math.min(distance(pos, COURSE.objectives[1]), distance(pos, COURSE.objectives[2]));
    if (dOpen <= 112) activeSteps++;
    if (step.lurkFocus === 'FIELD LOG') check2FocusCount++;
  }
  assert(activeSteps >= 36, `Expected >=90% patrol steps within 112u of remaining checks (seed ${seed}, got ${activeSteps}/40)`);
  assert(check2FocusCount >= 24, `Expected primary focus on earliest open check FIELD LOG (seed ${seed}, got ${check2FocusCount}/40)`);
}

// 3. Quiet-filing misdirection -> visual discovery -> close inspection passes + elastic swing-out without camping.
for (const seed of [3, 19, 77, 144]) {
  const brain = api.fresh();
  brain.roam = api.freshPatrol(seed);
  api.noteObjective(brain, 'audit-bell', 'loud_signal', 20);
  // Check 2 filed quietly: Joe still anchors on BOTH field-log and release-review.
  assert.deepEqual(ids(api.lurkAnchors(brain, COURSE)), ['field-log', 'release-review']);

  // Joe passes field-log and spots the stamp: now he narrows solely to release-review.
  api.noteObjective(brain, 'field-log', 'station_inspected', 68);
  assert.deepEqual(ids(api.lurkAnchors(brain, COURSE)), ['release-review']);

  const check3 = COURSE.objectives[2];
  let idx = api.resumePatrol(brain, ROUTE, {x: -92, y: 452}, () => true, COURSE);
  let pos = {...ROUTE[idx]};
  for (let i = 0; i < 6; i++) {
    const step = api.patrol(brain, ROUTE, idx, () => true, false, COURSE, pos);
    idx = step.index;
    pos = {...(step.customTarget || ROUTE[idx])};
  }

  let inOrbit = 0, closeInspections = 0, consecutiveClose = 0, maxConsecutiveClose = 0;
  for (let i = 0; i < 45; i++) {
    const next = api.patrol(brain, ROUTE, idx, () => true, false, COURSE, pos);
    idx = next.index;
    pos = {...(next.customTarget || ROUTE[idx])};
    const d = distance(pos, check3);
    if (d <= 112) inOrbit++;
    if (d < 26) {
      closeInspections++;
      consecutiveClose++;
      maxConsecutiveClose = Math.max(maxConsecutiveClose, consecutiveClose);
    } else {
      consecutiveClose = 0;
    }
  }
  assert(inOrbit >= 42, `Expected Joe to stay tightly in Check 3's orbit (seed ${seed}, got ${inOrbit}/45)`);
  assert(closeInspections >= 12, `Expected regular close-range (<26u) station inspections (seed ${seed}, got ${closeInspections}/45)`);
  assert(maxConsecutiveClose <= 1, `Anti-camping violated around Check 3 (seed ${seed}, consecutiveClose=${maxConsecutiveClose})`);

  // Forget clears transient contact evidence without erasing backlog memory.
  api.observe(brain, {x: 40, y: 600}, 90, 'sight');
  api.forget(brain);
  assert.equal(brain.seen, null);
  assert.deepEqual(Array.from(brain.backlog.completed), ['audit-bell', 'field-log']);
}

// 4. Endgame exit deduction & feints + smart Service Intercepts.
{
  const brain = api.fresh();
  for (const o of COURSE.objectives) api.noteObjective(brain, o.id, 'loud_signal', 100);
  // Neither exit unlock observed yet -> checks key & valve prep zones.
  assert.deepEqual(ids(api.lurkAnchors(brain, COURSE)), ['shed-key', 'drain-valve']);

  // Drain valve opened (while shed key was secretly pocketed unheard!) -> Joe deduces Drain route.
  api.noteExitPrep(brain, 'drain', 'sprinkler_erupted', 112);
  assert.deepEqual(ids(api.lurkAnchors(brain, COURSE)), ['drain-exit']);
  const intercept = api.chooseIntercept(brain, ROUTE, {x: -82, y: 505, patrolIndex: 10}, () => true, COURSE);
  assert(intercept && distance(intercept.point, COURSE.drainExit) <= 130, 'Intercept moves Joe into the deduced exit corridor');
  assert.equal(intercept.lurkFocus, 'DRAIN PASSAGE');

  // Later spots empty key post -> now guards both north exits.
  api.noteExitPrep(brain, 'shed', 'empty_key_post', 140);
  assert.deepEqual(ids(api.lurkAnchors(brain, COURSE)), ['shed-exit', 'drain-exit']);
}

// 5. Checkpoint snapshot & restore isolates Joe's backlog memory cleanly.
{
  const brain = api.fresh();
  api.noteObjective(brain, 'audit-bell', 'loud_signal', 18);
  const makeHole = () => ({
    elapsed: 50, phase: 'field_checks', nightOrderActionsCompleted: ['audit-bell', 'field-log'],
    keyCollected: true, drainUnlocked: false, sprinklerUsed: false, golfBalls: 2,
    joe: {x: 0, y: 300, patrolIndex: 5, patrolSeed: 11, brain},
    engagement: {notes: [], experience: {nightfall: {checks: []}}, closeEscape: {remaining: 0}},
    fieldSignalBreakaway: {completed: ['field-log']},
    crosswind: {windRuns: 0, maskedSeconds: 0, totalMaskedDistance: 0},
    nerveHold: {completions: 0}, cadenceRead: {completions: 0},
  });
  const hole = makeHole();
  const snap = captureCourseCheckpoint(hole, {x: -90, y: 418, pitch: 0}, 0);
  // Mutate live brain after checkpoint; restored checkpoint must keep only pre-snapshot knowledge.
  api.noteObjective(brain, 'field-log', 'station_inspected', 75);
  api.noteExitPrep(brain, 'shed', 'empty_key_post', 80);
  const freshHole = makeHole();
  freshHole.joe = {x: 40, y: 600, patrolIndex: 14, patrolSeed: 11};
  restoreCourseCheckpoint(freshHole, {x: 0, y: 0}, snap);
  assert.deepEqual(Array.from(freshHole.joe.restoredBacklog.completed), ['audit-bell']);
  assert.equal(freshHole.joe.restoredBacklog.keyTaken, false);
}

console.log('PASS: backlog-aware patrol orbit, anti-camping, quiet-filing misdirection, exit deduction, intercepts and checkpoint isolation');
