// Campaign-wide suspense, sensory risk/reward, near-miss adrenaline, and
// multi-beat commitment-hold observer shared across Night Order, The Back Nine,
// Under the Green, and The Final Cut.
//
// Pure presentation/audio observer: never mutates authoritative gameplay state,
// never alters AI perception, speed, or collision, and respects Reduced Motion.

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

const REAR_COMMIT_CUES = {
  'night-order': {
    locked: '[Behind you: mower deck drops into the lane]',
    closing: '[Behind you: headlamp beam closing fast]',
    stalking: '[Behind you: Joe paces the dark boundary]',
  },
  'back-nine': {
    locked: '[Behind you: intake deck drops — brace or break line]',
    closing: '[Behind you: mower headlamps gaining on your tail]',
    stalking: '[Behind you: twin beams prowling through the mist]',
  },
  'under-green': {
    locked: '[Behind you: Joe plants his boots and raises the scythe]',
    closing: '[Behind you: wet boots gaining down the gallery]',
    stalking: '[Behind you: pale worklamp sweeping the wet brick]',
  },
  'final-cut': {
    locked: '[Behind you: cutting wings locked onto this strip]',
    closing: '[Behind you: tournament rig turning onto approach]',
    stalking: '[Behind you: cab lamps sweeping across the fairway]',
  },
};

const QUIET_REAR_OMENS = {
  'night-order': '[Behind you: a distant lantern gutters out along the hedge]',
  'back-nine': '[Behind you: a fairway lamp snaps dark in your wake]',
  'under-green': '[Behind you: water drips where a shadow just cleared the arch]',
  'final-cut': '[Behind you: a banner shifts above the empty grandstand]',
};

export function createCampaignDread({ chapter = 'night-order' } = {}) {
  const cues = REAR_COMMIT_CUES[chapter] || REAR_COMMIT_CUES['night-order'];
  const quietOmenText = QUIET_REAR_OMENS[chapter] || QUIET_REAR_OMENS['night-order'];

  let owner = null;
  let lastTime = 0;
  let rearHeldSeconds = 0;
  let rearConfirmCooldown = 0;
  let lastConfirmedState = '';
  let omenCooldown = 14;
  let omenAge = -1;
  let omenCount = 0;
  let omenSide = 1;

  let activeHoldId = null;
  let highestBeat = 0;
  let lastHoldProgress = 0;
  let releaseRelief = 0;

  let lastNearMissSerial = 0;
  let surgeAge = 99;
  let surgeCount = 0;

  let cueText = '';
  let cueKind = '';
  let cueRemaining = 0;

  function reset(newOwner, time = 0, initialNearMiss = 0) {
    owner = newOwner;
    lastTime = time;
    rearHeldSeconds = 0;
    rearConfirmCooldown = 0;
    lastConfirmedState = '';
    omenCooldown = 14;
    omenAge = -1;
    omenCount = 0;
    omenSide = 1;
    activeHoldId = null;
    highestBeat = 0;
    lastHoldProgress = 0;
    releaseRelief = 0;
    lastNearMissSerial = initialNearMiss;
    surgeAge = 99;
    surgeCount = 0;
    cueText = '';
    cueKind = '';
    cueRemaining = 0;
  }

  const state = {
    chapter,
    darknessFloor: 0,
    effectiveDread: 0,
    steadyBonus: 0,
    rearConfirmed: false,
    rearCommitment: 'clear',
    omenPulse: 0,
    omenSide: 1,
    squeezeActive: false,
    squeezeProgress: 0,
    squeezeBeat: 0,
    squeezePitchSemis: 0,
    releaseRelief: 0,
    adrenalineSurge: 0,
    breathCatch: 0,
    heartBoost: 0,
    adrenalineCount: 0,
    cueText: '',
    cueKind: '',
  };

  function pushCue(text, kind, duration = 2.6) {
    if (!text) return;
    cueText = text;
    cueKind = kind;
    cueRemaining = duration;
  }

  function update(frame = {}) {
    const {
      run = null,
      time = 0,
      dt: explicitDt = null,
      live = true,
      reducedMotion = false,
      objectiveRatio = 0,
      baseTension = 0,
      danger = false,
      rearActive = false,
      joeVisibleRear = false,
      joeDistance = Infinity,
      joeCommitment = 'clear', // 'locked' | 'closing' | 'stalking' | 'blocked' | 'clear'
      holdActive = false,
      holdProgress = 0,
      holdId = 'default',
      nearMissSerial = 0,
      closePassActive = false,
    } = frame;

    const events = [];
    if (run !== owner || time < lastTime - 0.001) {
      reset(run, time, nearMissSerial);
    }
    const dt = clamp(explicitDt ?? (time - lastTime), 0, 0.1);
    lastTime = time;

    rearConfirmCooldown = Math.max(0, rearConfirmCooldown - dt);
    omenCooldown = Math.max(0, omenCooldown - dt);
    cueRemaining = Math.max(0, cueRemaining - dt);
    if (cueRemaining <= 0) {
      cueText = '';
      cueKind = '';
    }
    releaseRelief = Math.max(0, releaseRelief - dt * 0.45);
    surgeAge = Math.min(99, surgeAge + dt);

    const darknessFloor = clamp(objectiveRatio, 0, 1) * 0.22;

    if (!live) {
      rearHeldSeconds = 0;
      state.darknessFloor = darknessFloor;
      state.effectiveDread = 0;
      state.steadyBonus = 0;
      state.rearConfirmed = false;
      state.rearCommitment = 'clear';
      state.omenPulse = 0;
      state.squeezeActive = false;
      state.squeezeProgress = 0;
      state.squeezeBeat = 0;
      state.squeezePitchSemis = 0;
      state.releaseRelief = 0;
      state.adrenalineSurge = 0;
      state.breathCatch = 0;
      state.heartBoost = 0;
      state.cueText = '';
      state.cueKind = '';
      return events;
    }

    // 1. Rear-Glance Tactical Read & Quiet-Phase Omen
    if (rearActive) rearHeldSeconds += dt;
    else {
      rearHeldSeconds = 0;
      lastConfirmedState = '';
    }

    const confirmed = rearActive && rearHeldSeconds >= 0.26 && joeVisibleRear && joeDistance < 68 && joeCommitment !== 'clear';
    const steadyBonus = confirmed
      ? (joeCommitment === 'locked' ? 0.18 : 0.32)
      : (rearActive && rearHeldSeconds >= 0.32 && !danger && joeDistance > 24 ? 0.2 : 0);

    if (confirmed && (joeCommitment !== lastConfirmedState || rearConfirmCooldown <= 0)) {
      lastConfirmedState = joeCommitment;
      rearConfirmCooldown = 5.5;
      const line = cues[joeCommitment];
      if (line) pushCue(line, 'rear-read', 2.5);
      events.push({ type: 'rear-confirm', commitment: joeCommitment, distance: joeDistance });
    }

    // Quiet-phase peripheral chill on rear glance (never during danger, holds, or reduced motion)
    if (omenAge >= 0) {
      omenAge += dt;
      if (danger || holdActive || omenAge >= 1.85) omenAge = -1;
    } else if (
      !reducedMotion &&
      rearActive &&
      rearHeldSeconds >= 0.36 &&
      time > 12 &&
      !danger &&
      !holdActive &&
      !joeVisibleRear &&
      baseTension < 0.24 &&
      joeDistance > 28 &&
      omenCooldown <= 0 &&
      omenCount < 3
    ) {
      omenAge = 0;
      omenCount++;
      omenCooldown = 24;
      omenSide = omenCount % 2 === 1 ? -1 : 1;
      pushCue(quietOmenText, 'omen', 2.8);
      events.push({ type: 'rear-omen', side: omenSide, count: omenCount });
    }

    const omenPulse = !reducedMotion && omenAge >= 0
      ? Math.sin(Math.PI * clamp(omenAge / 1.85, 0, 1))
      : 0;

    // 2. "The Commitment Squeeze" Multi-Beat Hold Tension
    const clampedHold = holdActive ? clamp(holdProgress, 0, 1) : 0;
    if (holdActive) {
      if (activeHoldId !== holdId) {
        activeHoldId = holdId;
        highestBeat = clampedHold >= 0.66 ? 2 : clampedHold >= 0.33 ? 1 : 0;
      }
      const nextBeat = clampedHold >= 0.98 ? 3 : clampedHold >= 0.66 ? 2 : clampedHold >= 0.33 ? 1 : 0;
      if (nextBeat > highestBeat) {
        for (let b = highestBeat + 1; b <= nextBeat; b++) {
          events.push({ type: 'squeeze-beat', beat: b, progress: clampedHold, holdId });
        }
        highestBeat = nextBeat;
      }
      lastHoldProgress = clampedHold;
    } else if (activeHoldId !== null) {
      const completed = lastHoldProgress >= 0.94 || highestBeat >= 3;
      if (completed || lastHoldProgress >= 0.33) {
        events.push({ type: 'squeeze-release', completed, progress: lastHoldProgress, holdId: activeHoldId });
        if (completed) releaseRelief = 1;
      }
      activeHoldId = null;
      highestBeat = 0;
      lastHoldProgress = 0;
    }

    // 3. "By Inches" Near-Miss Adrenaline Surge
    if (nearMissSerial > lastNearMissSerial) {
      lastNearMissSerial = nearMissSerial;
      surgeAge = 0;
      surgeCount++;
      events.push({ type: 'adrenaline-surge', count: surgeCount });
    }

    const rawSurge = surgeAge < 2.2 ? Math.exp(-surgeAge * 1.9) : 0;
    const closePassBoost = closePassActive ? 0.42 : 0;
    const adrenalineSurge = clamp(Math.max(rawSurge, closePassBoost), 0, 1);
    const breathCatch = surgeAge < 0.42 ? Math.sin(Math.PI * (surgeAge / 0.42)) : 0;
    const heartBoost = surgeAge < 2.2 ? clamp(1 - surgeAge / 2.2, 0, 1) * 0.65 : (closePassActive ? 0.3 : 0);

    // 4. Effective Dread synthesis (protected relief lowers non-acute floor)
    const squeezeLift = holdActive ? 0.16 + clampedHold * 0.28 : 0;
    const rawDread = Math.max(baseTension, darknessFloor * (1 - releaseRelief * 0.65)) + squeezeLift - steadyBonus * 0.12;
    const effectiveDread = clamp(rawDread, 0, 1);

    const round4 = v => Math.round(v * 10000) / 10000;
    const round3 = v => Math.round(v * 1000) / 1000;
    state.darknessFloor = round4(darknessFloor);
    state.effectiveDread = round4(effectiveDread);
    state.steadyBonus = round4(steadyBonus);
    state.rearConfirmed = confirmed;
    state.rearCommitment = confirmed ? joeCommitment : 'clear';
    state.omenPulse = round4(omenPulse);
    state.omenSide = omenSide;
    state.squeezeActive = !!holdActive;
    state.squeezeProgress = round4(clampedHold);
    state.squeezeBeat = holdActive ? highestBeat : 0;
    state.squeezePitchSemis = round3(holdActive ? clampedHold * 4 : 0);
    state.releaseRelief = round4(releaseRelief);
    state.adrenalineSurge = round4(reducedMotion ? adrenalineSurge * 0.35 : adrenalineSurge);
    state.breathCatch = round4(breathCatch);
    state.heartBoost = round4(heartBoost);
    state.adrenalineCount = surgeCount;
    state.cueText = cueText;
    state.cueKind = cueKind;

    return events;
  }

  return {
    update,
    state,
    stats: () => ({ ...state, omenCount }),
  };
}
