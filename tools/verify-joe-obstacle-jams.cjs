// Joe must never shudder, circle or wedge against a Night Order obstacle.
// Drives his real movement step at every blocking obstacle from eight sides,
// toward goals across it, inside it and against both edges. He must reach any
// goal on open ground, and must come to rest (not twitch) at one he cannot.
//   node tools/verify-joe-obstacle-jams.cjs [obstacle-id-part] [case@side to trace]
const fs = require('node:fs'), assert = require('node:assert/strict'), { chromium } = require('playwright');
const only = process.argv[2] || '';
(async () => {
  const b = await chromium.launch({ headless: true });
  try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 200)));
  await p.addInitScript(() => localStorage.setItem('rough-cut.opening-story.v1', JSON.stringify({ skip: true })));
  await p.route('**/game.js*', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('web/game.js', 'utf8').replace('  window.advanceTime = (milliseconds) => {', '  window.__reference={state,env:__nightOrderEnv};\n  window.advanceTime = (milliseconds) => {') }));
  await p.route('**/night-order/joe-director.js*', r => { const s = fs.readFileSync('web/night-order/joe-director.js', 'utf8'), k = '    predatorTacticEvidence,\n    predatorTacticCue,'; if (!s.includes(k)) throw Error('hook point missing'); r.fulfill({ contentType: 'text/javascript', body: s.replace(k, '    moveJoeToward,\n' + k) }); });
  await p.goto('http://127.0.0.1:4187/'); await p.waitForFunction(() => window.__reference); await p.locator('#game').click(); await p.keyboard.press('Enter');
  await p.waitForFunction(() => __reference.state.mode === 'menu', null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.getByText('START GAME').first().click();
  for (let i = 0; i < 90; i++) {
    const r = await p.evaluate(() => { advanceTime(100); const bs = document.querySelector('[data-brief-start]'); return { m: __reference.state.mode, brief: bs ? (bs.disabled ? 'disabled' : (bs.offsetParent ? 'ready' : 'hidden')) : 'none', sr: RCScene3D.stats().ready }; });
    if (r.brief === 'ready' && r.sr) { await p.locator('[data-brief-start]').click(); break; }
    if (r.m !== 'first_hole' && r.brief === 'none') await p.keyboard.press('Space');
    await p.waitForTimeout(1000);
  }
  for (let j = 0; j < 60; j++) await p.evaluate(() => advanceTime(1000 / 60));
  const out = await p.evaluate(({ only, want }) => {
    const { state, env } = __reference, joe = state.hole.joe, K = .72;
    state.manualTime = true;
    const obs = env.COURSE_OBSTACLES.filter(o => o.blocks && (!only || o.id.includes(only)));
    const dist = (a, b) => Math.hypot((a.x - b.x) * K, a.y - b.y);
    const results = [], kinds = {}; let trace = null; const traces = [];
    const run = (start, target, speed = 28, seconds = 16) => {
      Object.assign(joe, { x: start.x, y: start.y, routePath: [], routeTarget: null, routeObstacle: null, repathTimer: 0, stuckTimer: 0, driveSpeed: 0, reactionTimer: 0, routeSide: 1, progressAnchor: null, progressClock: 0, progressReach: 0, settledTarget: null, backedOffFrom: null, effectHeading: Math.atan2(target.y - start.y, (target.x - start.x) * K) });
      const close = state.hole.engagement.closeEscape; close.phase = null; close.remaining = 0; close.target = null;
      const n = seconds * 60, trail = [];
      let best = Infinity, bestAt = 0;
      for (let i = 0; i < n; i++) { env.moveJoeToward(target, speed, 1 / 60); trail.push([joe.x, joe.y]); if (trace && i % 30 === 0) trace.push('t=' + (i / 60).toFixed(1) + ' x=' + joe.x.toFixed(2) + ' y=' + joe.y.toFixed(2) + ' d=' + dist(joe, target).toFixed(2) + ' spd=' + (joe.driveSpeed || 0).toFixed(1) + ' path=' + joe.routePath.length + ' stuck=' + joe.stuckTimer.toFixed(2) + ' ro=' + joe.routeObstacle + ' hd=' + joe.effectHeading.toFixed(2)); const d = dist(joe, target); if (d < best - .01) { best = d; bestAt = i; } if (d < .3) break; }
      const m = trail.length, from = Math.max(0, m - 300);
      let pathLen = 0; for (let i = from + 1; i < m; i++) pathLen += Math.hypot((trail[i][0] - trail[i - 1][0]) * K, trail[i][1] - trail[i - 1][1]);
      const net = Math.hypot((trail[m - 1][0] - trail[from][0]) * K, trail[m - 1][1] - trail[from][1]);
      return { end: dist(joe, target), best, idle: (m - bestAt) / 60, pathLen, net, steps: m };
    };
    for (const o of obs) {
      const rx = (o.radiusX ?? o.radius ?? 0), ry = (o.radiusY ?? o.radius ?? 0);
      for (let a = 0; a < 8; a++) {
        const th = a * Math.PI / 4, c = Math.cos(th), s = Math.sin(th);
        const at = (extra, sign = 1) => ({ x: Math.max(-110, Math.min(110, o.x + sign * c * (rx + extra) / K)), y: Math.max(6, o.y + sign * s * (ry + extra)) });
        const start = at(16);
        if (!env.joeNavigationPointClear(start)) continue;
        const cases = { across: at(16, -1), center: { x: o.x, y: o.y }, nearEdge: at(.8), farEdge: at(.8, -1), nearBeside: at(3) };
        for (const [name, target] of Object.entries(cases)) {
          const clear = env.joeNavigationPointClear(target);
          if (name === 'across' && !clear) continue;
          if (want && want === name + '@' + a) { trace = ['TRACE ' + o.id + ' ' + want + ' start ' + start.x.toFixed(1) + ',' + start.y.toFixed(1) + ' target ' + target.x.toFixed(1) + ',' + target.y.toFixed(1) + ' clear=' + clear]; }
          const r = run(start, target); if (trace) { traces.push(...trace); trace = null; }
          // What Joe can fairly be asked to reach: the target itself when it is clear, else the edge of the padded collider.
          const allow = clear ? 1.2 : Math.max(rx, ry) + 2.2 + 1.5 - (name === 'center' ? 0 : 0);
          const stalled = r.end > allow + .5, jitter = r.steps >= 300 && r.pathLen > 1.5 && r.net < .6;
          if (stalled || jitter) { results.push({ id: o.id, kind: o.kind, side: a, name, clear, end: +r.end.toFixed(2), best: +r.best.toFixed(2), allow: +allow.toFixed(1), pathLen: +r.pathLen.toFixed(1), net: +r.net.toFixed(2), stalled, jitter }); }
          const key = (o.kind || 'other') + ':' + name; kinds[key] ??= [0, 0]; kinds[key][0]++; if (stalled || jitter) kinds[key][1]++;
        }
      }
    }
    return { obstacles: obs.length, kinds, results, traces };
  }, { only, want: process.argv[3] || '' });
  if (out.traces.length) console.log(out.traces.join('\n'));
  const moving = out.results.filter(r => r.jitter), unreached = out.results.filter(r => r.clear && r.stalled);
  const show = list => list.slice(0, 12).map(r => `${r.id} ${r.name}@${r.side} end=${r.end} path=${r.pathLen}`).join('; ');
  assert(out.obstacles >= 60, 'Expected the full obstacle set');
  assert.equal(moving.length, 0, 'Joe keeps moving without getting anywhere: ' + show(moving));
  assert.equal(unreached.length, 0, 'Joe fails to reach open ground: ' + show(unreached));
  console.log(JSON.stringify({ passed: true, obstacles: out.obstacles, cases: Object.values(out.kinds).reduce((n, v) => n + v[0], 0), restingShort: out.results.length }));
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
