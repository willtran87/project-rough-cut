// Screen changes go through one shared curtain (web/rc-transitions.js).
// Automated checks normally run with it off, so every other check sees
// immediate cuts; this one turns it on and proves the curtain itself:
// pages arrive under it, leaving a page fades out and carries a caption across
// the load, a retry dips to black and resumes play only as it lifts, and sound
// fades with the picture.
//   node tools/verify-screen-transitions.cjs
const assert = require('node:assert/strict'), { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:4187/';
const PROGRESS = { version: 1, revision: 99, entered: { 'night-order': true, 'back-nine': true, 'under-green': true, 'final-cut': true }, completed: { 'night-order': true, 'back-nine': true, 'under-green': true, 'final-cut': false }, exits: { shed: true, drain: true }, current: 'night-order', lastExit: 'shed', finalRoute: 'garage' };
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const checks = [];
  try {
    const seed = ({ progress, on }) => {
      localStorage.setItem('rough-cut.campaign-progress.v1', JSON.stringify(progress));
      if (on) localStorage.setItem('rough-cut.transitions', 'on');
      for (const key of ['rough-cut.back-nine-opening.v1', 'rough-cut.under-green-opening.v1', 'rough-cut.final-cut-story.v1', 'rough-cut.opening-story.v1']) localStorage.setItem(key, JSON.stringify({ skip: true, skipIntro: true }));
    };
    const curtain = page => page.evaluate(() => { const c = document.getElementById('rc-curtain'); return { opacity: +getComputedStyle(c).opacity, display: getComputedStyle(c).display, state: c.dataset.state, caption: c.textContent, mode: RCTransitions.mode() }; });

    // Off under automation: no curtain, immediate cuts.
    const plain = await browser.newPage();
    await plain.addInitScript(seed, { progress: PROGRESS, on: false });
    await plain.goto(BASE + 'back-nine.html');
    const offState = await curtain(plain);
    assert.equal(offState.mode, 'off'); assert.equal(offState.display, 'none');
    assert.equal(await plain.evaluate(() => document.documentElement.dataset.rcTransitions), 'off');
    await plain.close();
    checks.push('Automated runs get no curtain and immediate cuts');

    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(seed, { progress: PROGRESS, on: true });

    // Every page starts under the curtain and lifts it.
    for (const file of ['index.html', 'back-nine.html', 'under-green.html', 'final-cut.html']) {
      await page.goto(BASE + file, { waitUntil: 'commit' });
      await page.waitForFunction(() => document.getElementById('rc-curtain') && window.RCTransitions);
      const first = await curtain(page);
      assert.equal(first.mode, 'full', file);
      assert(first.state === 'down' ? first.opacity > .9 : true, file + ' starts covered');
      await page.waitForFunction(() => { const c = document.getElementById('rc-curtain'); return c.dataset.state === 'up' && +getComputedStyle(c).opacity < .02; }, null, { timeout: 60000 });
    }
    checks.push('All four pages arrive under the curtain and lift it');

    // Leaving fades out, names the chapter, and the caption is still up on arrival.
    await page.goto(BASE + 'index.html'); await page.waitForFunction(() => document.getElementById('rc-curtain').dataset.state === 'up');
    await page.evaluate(() => RCTransitions.leave('./back-nine.html?test'));
    await page.waitForFunction(() => +getComputedStyle(document.getElementById('rc-curtain')).opacity > .95);
    assert.equal((await curtain(page)).caption, 'The Back Nine');
    await page.waitForURL('**/back-nine.html?test');
    await page.waitForFunction(() => document.getElementById('rc-curtain'));
    const arrived = await curtain(page);
    assert.equal(arrived.caption, 'The Back Nine', 'caption carried across the load'); assert(arrived.opacity > .9);
    await page.waitForFunction(() => window.__backNine && !document.getElementById('primary').disabled && document.getElementById('rc-curtain').dataset.state === 'up' && +getComputedStyle(document.getElementById('rc-curtain')).opacity < .02, null, { timeout: 180000 });
    assert.equal((await curtain(page)).caption, '', 'caption cleared after the lift');
    checks.push('Leaving a page fades out and carries the chapter caption into the next page');

    // Start: the briefing card fades away before play begins.
    const start = await page.evaluate(async () => {
      const panel = document.getElementById('panel'); document.getElementById('primary').click();
      const leaving = panel.hasAttribute('data-rc-leaving'), modeDuring = __backNine.run.mode;
      await new Promise(r => setTimeout(r, 900));
      return { leaving, modeDuring, after: __backNine.run.mode, hidden: panel.hidden, hud: !document.getElementById('hud').hidden };
    });
    assert.deepEqual(start, { leaving: true, modeDuring: 'briefing', after: 'driving', hidden: true, hud: true });
    checks.push('The briefing card fades out, then play and the HUD take over');

    // Retry: black with a caption, the run is rebuilt unseen, play resumes as it lifts.
    const retry = await page.evaluate(async () => {
      __backNine.run.mode = 'caught'; await new Promise(r => setTimeout(r, 700));
      const c = document.getElementById('rc-curtain'), log = [], t0 = performance.now();
      document.getElementById('primary').click();
      await new Promise(done => { const tick = () => { const t = performance.now() - t0; log.push({ t, o: +getComputedStyle(c).opacity, mode: __backNine.run.mode, caption: c.textContent, sound: Math.min(1, ...RCTransitions.sound().map(s => s.gain)) }); if (t < 2400) setTimeout(tick, 60); else done(); }; tick(); });
      return log;
    });
    const black = retry.filter(s => s.o > .98), resumed = retry.find(s => s.mode === 'driving');
    assert(black.length >= 5, 'the curtain closes fully');
    assert(black.every(s => s.caption === 'Back at the first tee' || s.caption === 'Back at the relay'), 'the dip is captioned');
    assert(retry.filter(s => s.mode === 'caught').every(s => s.t < resumed.t), 'the old run is not shown again');
    assert(resumed.o > .9, 'play resumes behind the curtain, not before it closes');
    assert(resumed.t - black[0].t > 500, 'the caption is held long enough to read');
    assert(Math.min(...retry.map(s => s.sound)) <= .55, 'sound dips with the picture');
    assert.equal(retry.at(-1).o, 0); assert.equal(retry.at(-1).sound, 1, 'sound returns in full');
    checks.push('A retry dips to black with a caption, resumes play as it lifts, and the sound dips with it');

    // Reduced motion: same route, short plain fade.
    await page.evaluate(() => { document.documentElement.dataset.rcMotion = 'reduced'; });
    assert.equal((await curtain(page)).mode, 'reduced');
    const reduced = await page.evaluate(async () => { const t0 = performance.now(); await RCTransitions.dip(() => {}, {}); return performance.now() - t0; });
    assert(reduced < 450, 'reduced-motion dip is brief: ' + Math.round(reduced));
    checks.push('Reduced motion keeps the dip but makes it brief');

    assert.deepEqual(errors, [], 'no page errors');
    console.log(JSON.stringify({ passed: true, checks }));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
