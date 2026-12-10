import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCampaignDread } from '../web/campaign-dread.js';
import { createDefeatPicker, UNDER_GREEN_TAUNTS, FINAL_CUT_TAUNTS, DEFEAT_LINES } from '../web/defeat-dialogue.js';
import { voiceClipId, spokenText, createJoeVoice, joeMasterScale, MASTER_VOLUME_DEFAULT } from '../web/joe-voice.js';
import { campaignPreferences } from '../web/preference-store.js';
import { chaseMessages } from '../web/back-nine-messages.js';
import { createRun as createBackNineRun } from '../web/back-nine-sim.js';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checks = [];

// 1. Campaign Dread state machine across all 4 chapters
for (const chapter of ['night-order', 'back-nine', 'under-green', 'final-cut']) {
  const dread = createCampaignDread({ chapter });
  const run = {};

  // Progressive darkness floor
  dread.update({ run, time: 1, dt: 0.1, live: true, objectiveRatio: 0, baseTension: 0 });
  assert.equal(dread.state.darknessFloor, 0);
  dread.update({ run, time: 1.1, dt: 0.1, live: true, objectiveRatio: 1, baseTension: 0 });
  assert(dread.state.darknessFloor >= 0.21 && dread.state.darknessFloor <= 0.23);

  // Rear-glance commitment confirmation & steady bonus
  let events = [];
  for (let i = 1; i <= 4; i++) {
    events.push(...dread.update({
      run,
      time: 2 + i * 0.1,
      dt: 0.1,
      live: true,
      objectiveRatio: 0.5,
      baseTension: 0.6,
      danger: true,
      rearActive: true,
      joeVisibleRear: true,
      joeDistance: 18,
      joeCommitment: 'locked',
    }));
  }
  assert(events.some(e => e.type === 'rear-confirm' && e.commitment === 'locked'), `Expected rear-confirm in ${chapter}`);
  assert.equal(dread.state.rearConfirmed, true);
  assert(dread.state.steadyBonus > 0);
  assert.match(dread.state.cueText, /^\[Behind you:/);

  // Multi-beat Commitment Squeeze (Beats 1 -> 2 -> 3 -> Release relief)
  const beatEvents = [];
  for (const p of [0.1, 0.35, 0.68, 0.99]) {
    beatEvents.push(...dread.update({
      run,
      time: 4 + p,
      dt: 0.08,
      live: true,
      holdActive: true,
      holdProgress: p,
      holdId: 'test-hold',
    }));
  }
  assert.deepEqual(
    beatEvents.filter(e => e.type === 'squeeze-beat').map(e => e.beat),
    [1, 2, 3],
    `Expected 3 audible beats in ${chapter}`
  );
  assert(dread.state.squeezePitchSemis > 3.8);
  const releaseEvents = dread.update({ run, time: 5.2, dt: 0.08, live: true, holdActive: false, holdProgress: 0 });
  assert(releaseEvents.some(e => e.type === 'squeeze-release' && e.completed === true));
  assert(dread.state.releaseRelief > 0.9);

  // Near-miss adrenaline surge & Reduced Motion respect
  const surgeEvents = dread.update({ run, time: 6.0, dt: 0.05, live: true, nearMissSerial: 1 });
  assert(surgeEvents.some(e => e.type === 'adrenaline-surge'));
  assert(dread.state.adrenalineSurge > 0.85);
  assert(dread.state.heartBoost > 0.5);

  const reducedDread = createCampaignDread({ chapter });
  const runReduced = {};
  reducedDread.update({ run: runReduced, time: 15, dt: 0.1, live: true, reducedMotion: true, nearMissSerial: 1 });
  assert(reducedDread.state.adrenalineSurge < 0.4, 'Reduced motion must cap visual adrenaline surge');

  // Quiet-phase rear omen: suppressed under reducedMotion, fires once in normal quiet downtime
  for (let t = 0; t <= 15; t += 0.1) {
    reducedDread.update({
      run: runReduced,
      time: t,
      dt: 0.1,
      live: true,
      reducedMotion: true,
      rearActive: t > 14.2,
      joeVisibleRear: false,
      joeDistance: 45,
      baseTension: 0.05,
    });
  }
  assert.equal(reducedDread.stats().omenCount, 0, 'Reduced motion must suppress decorative rear omens');

  const normalQuiet = createCampaignDread({ chapter });
  const runQuiet = {};
  let omenFired = false;
  for (let t = 0; t <= 15; t += 0.1) {
    const ev = normalQuiet.update({
      run: runQuiet,
      time: t,
      dt: 0.1,
      live: true,
      reducedMotion: false,
      rearActive: t > 14.2,
      joeVisibleRear: false,
      joeDistance: 48,
      baseTension: 0.05,
    });
    if (ev.some(e => e.type === 'rear-omen')) omenFired = true;
  }
  assert(omenFired, `Expected quiet-phase rear omen in ${chapter}`);
}
checks.push('Campaign Dread observer verified across all 4 chapters (darkness floor, rear-confirm, 3-beat squeeze, adrenaline, reduced-motion safety)');

// 2. Voice clip index + whispered manifest verification
const voiceDir = path.join(repo, 'web', 'assets', 'audio', 'joe-voice');
const indexIds = new Set(fs.readFileSync(path.join(voiceDir, 'index.txt'), 'utf8').split(/\s+/).filter(Boolean));
const whisperIds = new Set(fs.readFileSync(path.join(voiceDir, 'whispered.txt'), 'utf8').split(/\s+/).filter(Boolean));
assert(indexIds.size >= 1381, `Expected >= 1381 voice clips, got ${indexIds.size}`);
assert(whisperIds.size >= 200, `Expected >= 200 whispered clips, got ${whisperIds.size}`);
for (const id of whisperIds) {
  assert(indexIds.has(id), `Whispered clip ${id} missing from index.txt`);
}
for (const taunt of [...UNDER_GREEN_TAUNTS, ...FINAL_CUT_TAUNTS]) {
  for (const line of taunt.lines) {
    const id = voiceClipId(spokenText(line));
    assert(indexIds.has(id), `Missing voice clip ${id} for taunt line "${line}"`);
    assert(fs.existsSync(path.join(voiceDir, `${id}.ogg`)), `Missing .ogg file for ${id}`);
  }
}
for (const group of Object.values(DEFEAT_LINES)) {
  for (const pair of group) {
    for (const line of pair) {
      assert(indexIds.has(voiceClipId(spokenText(line))), `Missing Back Nine defeat clip for "${line}"`);
    }
  }
}
checks.push(`All ${indexIds.size} Joe voice clips verified (${whisperIds.size} whispered + ${indexIds.size - whisperIds.size} diegetic intercom)`);

// 3. Contextual non-repeating defeat taunt pickers across Back Nine, Under the Green, and Final Cut
for (const [chapter, contexts] of [
  ['back-nine', [{ nearExit: true }, { onFoot: true }, { damage: true }, {}]],
  ['under-green', [{ waterHit: true, expected: 'water' }, { nearSluice: true, expected: 'sluice' }, { cornered: true, expected: 'cornered' }, { expected: 'general' }]],
  ['final-cut', [{ cuttingBank: true, expected: 'cutting-bank' }, { swaleArmed: true, expected: 'near-road' }, { expected: 'general' }]],
]) {
  const store = new Map();
  const storage = {
    getItem: k => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
  };
  const pick = createDefeatPicker({ chapter, storage });
  let prevId = '';
  for (let i = 0; i < 24; i++) {
    const ctx = contexts[i % contexts.length];
    const runObj = { attempt: i };
    const res = pick(runObj, ctx);
    assert(res.lines.length === 2, `Expected 2 lines in ${chapter}`);
    assert.notEqual(res.id, prevId, `Immediate repeat in ${chapter}: ${res.id}`);
    if (ctx.expected && i < contexts.length) {
      assert.equal(res.matchedContext, ctx.expected, `Expected matched context ${ctx.expected} in ${chapter}`);
    }
    // Calling again for the same run returns the exact cached quote
    assert.equal(pick(runObj, ctx).id, res.id);
    prevId = res.id;
  }
}
checks.push('Contextual non-repeating defeat taunt pickers verified across Back Nine, Under the Green, and The Final Cut');

// 4. Back Nine sound-caption integration for rear-glance cues
{
  const bnRun = createBackNineRun(0, 0, 1);
  bnRun.mode = 'driving';
  bnRun.joe.x = bnRun.cart.x;
  bnRun.joe.y = bnRun.cart.y - 50;
  const msg = chaseMessages(bnRun, {
    soundCaptions: true,
    dread: { cueText: '[Behind you: intake deck drops — brace or break line]' },
  });
  assert.equal(msg.sound, '[Behind you: intake deck drops — brace or break line]');
}
checks.push('Back Nine sound-caption lane surfaces rear-glance commitment cues without displacing urgent banners');

// 5. Joe Voice Web Audio whisper vs. intercom filter chain verification
{
  const whisperSampleId = [...whisperIds][0];
  const intercomSampleLine = UNDER_GREEN_TAUNTS.find(t => !whisperIds.has(voiceClipId(t.lines[0]))).lines[0];
  const whisperLine = [...FINAL_CUT_TAUNTS[0].lines].find(l => whisperIds.has(voiceClipId(l)));
  assert(whisperLine, 'Expected at least one whispered line in FINAL_CUT_TAUNTS');
  assert(intercomSampleLine, 'Expected at least one synthesized intercom line in UNDER_GREEN_TAUNTS');

  const createdFilters = [];
  let oscillatorsStarted = 0;
  const fakeParam = (initial = 0) => ({
    value: initial,
    setValueAtTime(v) { this.value = v; },
    linearRampToValueAtTime(v) { this.value = v; },
    exponentialRampToValueAtTime(v) { this.value = v; },
    setTargetAtTime(v) { this.value = v; },
  });
  const fakeCtx = {
    state: 'running',
    currentTime: 0,
    destination: {},
    createGain: () => ({ gain: fakeParam(1), connect() {}, disconnect() {} }),
    createStereoPanner: () => ({ pan: fakeParam(0), connect() {}, disconnect() {} }),
    createDelay: () => ({ delayTime: fakeParam(0.1), connect() {}, disconnect() {} }),
    createBiquadFilter: () => {
      const f = { type: 'lowpass', frequency: fakeParam(350), Q: fakeParam(1), gain: fakeParam(0), connect() {}, disconnect() {} };
      createdFilters.push(f);
      return f;
    },
    createOscillator: () => ({
      type: 'triangle',
      frequency: fakeParam(440),
      connect() {},
      start() { oscillatorsStarted++; },
      stop() {},
    }),
    createBufferSource: () => {
      const src = {
        buffer: null,
        onended: null,
        connect() {},
        disconnect() {},
        start() { queueMicrotask(() => src.onended?.()); },
        stop() {},
      };
      return src;
    },
    decodeAudioData: async () => ({ duration: 0.05 }),
  };

  const origFetch = globalThis.fetch;
  globalThis.fetch = async url => {
    const href = String(url);
    if (href.endsWith('index.txt')) return { ok: true, text: async () => [...indexIds].join('\n') };
    if (href.endsWith('whispered.txt')) return { ok: true, text: async () => [...whisperIds].join('\n') };
    if (href.endsWith('.ogg')) return { ok: true, arrayBuffer: async () => new ArrayBuffer(16) };
    return { ok: false };
  };
  try {
    const voice = createJoeVoice({ context: fakeCtx, prefetch: false });
    voice.say(whisperLine, { distance: 3, pan: -0.2 });
    await new Promise(r => setTimeout(r, 25));
    assert.equal(voice.stats().delivery, 'whisper');
    assert.equal(createdFilters[0].frequency.value, 135, 'Whisper highpass should stay warm at 135 Hz');
    assert.equal(createdFilters[1].gain.value, 0, 'Whisper horn peak should remain flat (0 dB)');
    const clicksAfterWhisper = oscillatorsStarted;

    voice.say(intercomSampleLine, { distance: 8, pan: 0.4 });
    await new Promise(r => setTimeout(r, 25));
    assert.equal(voice.stats().delivery, 'intercom');
    assert.equal(createdFilters[0].frequency.value, 430, 'Intercom highpass should cut bass at 430 Hz');
    assert.equal(createdFilters[1].gain.value, 4.2, 'Intercom horn resonance should boost +4.2 dB');
    assert(oscillatorsStarted > clicksAfterWhisper, 'Intercom utterance should trigger a subtle relay key-click');
    voice.dispose();
  } finally {
    globalThis.fetch = origFetch;
  }
}
checks.push('Joe Voice Web Audio graph verified (warm 135 Hz close whisper vs. 430 Hz +4.2 dB intercom horn + key-click)');

// Master volume scales Joe in every chapter without changing his loudness at the shared default.
assert.equal(MASTER_VOLUME_DEFAULT, campaignPreferences().volume, 'Joe voice must key off the shared Master volume default');
assert.equal(joeMasterScale(MASTER_VOLUME_DEFAULT), 1);
assert.equal(joeMasterScale(0), 0);
assert(Math.abs(joeMasterScale(MASTER_VOLUME_DEFAULT / 2) - .5) < 1e-9);
assert.equal(joeMasterScale(1), 1, 'Above the default Joe stays at full campaign level');
assert.equal(joeMasterScale(undefined), 1, 'A missing setting leaves Joe at full campaign level');
checks.push('Joe voice follows Master volume: full at the shared default, half at half of it, silent at zero');

console.log(JSON.stringify({ ok: true, checks }, null, 2));
