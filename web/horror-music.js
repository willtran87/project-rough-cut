/* Procedural Gothic & Slasher Horror Score for Rough Cut.
   Persistent Web Audio voices with zero per-frame node allocations and zero
   external downloads. Driven by game state across Menu, Story, Night Order,
   Shed Unlocking, Chase, and Defeat. */

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const midiHz = (semi, base = 55) => base * Math.pow(2, semi / 12);

// Phrygian-diminished nocturnal horror motifs (semitones above root).
const MENU_MOTIF = [0, null, 7, null, 6, null, 3, null, 1, null, 0, null, null, null, 6, null];
const STALK_MOTIF = [0, null, null, 1, null, 6, null, null, 7, null, 6, null, 3, null, 1, null];
const FILING_MOTIF = [0, 1, 3, 6, 1, 3, 6, 7, 3, 6, 7, 8, 6, 7, 9, 12];
const CHASE_MOTIF = [0, 1, 0, 6, 0, 1, 3, 1, 0, 1, 0, 7, 6, 3, 1, 0];

export function createHorrorScore(ctx, destination) {
  const targets = new WeakMap();
  function aim(param, value, now, tc = 0.08) {
    if (!param) return;
    const prev = targets.get(param);
    if (prev && prev.tc === tc && Math.abs(prev.value - value) <= 1e-5 + 1e-4 * Math.abs(value)) return;
    targets.set(param, { value, tc });
    param.setTargetAtTime(value, now, tc);
  }

  const out = ctx.createGain();
  out.gain.value = 0;
  out.connect(destination);

  // Haunted stereo cathedral/mist echo for melodic bell & string stabs.
  const delayL = ctx.createDelay(1.0);
  const delayR = ctx.createDelay(1.0);
  delayL.delayTime.value = 0.37;
  delayR.delayTime.value = 0.53;
  const fbL = ctx.createGain();
  const fbR = ctx.createGain();
  fbL.gain.value = 0.34;
  fbR.gain.value = 0.31;
  const echoFilter = ctx.createBiquadFilter();
  echoFilter.type = 'lowpass';
  echoFilter.frequency.value = 1450;
  const echoWet = ctx.createGain();
  echoWet.gain.value = 0.36;
  const panL = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
  const panR = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
  if (panL) panL.pan.value = -0.55;
  if (panR) panR.pan.value = 0.55;

  echoFilter.connect(delayL);
  delayL.connect(fbL);
  fbL.connect(delayR);
  delayR.connect(fbR);
  fbR.connect(echoFilter);
  if (panL && panR) {
    delayL.connect(panL);
    panL.connect(echoWet);
    delayR.connect(panR);
    panR.connect(echoWet);
  } else {
    delayL.connect(echoWet);
    delayR.connect(echoWet);
  }
  echoWet.connect(out);

  function makeVoice(type, hz, cutoff, q = 1, panVal = 0, sendEcho = false) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = hz;
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.Q.value = q;
    gain.gain.value = 0;
    osc.connect(filter);
    filter.connect(gain);
    if (typeof ctx.createStereoPanner === 'function' && panVal !== 0) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = panVal;
      gain.connect(pan);
      pan.connect(out);
    } else {
      gain.connect(out);
    }
    if (sendEcho) gain.connect(echoFilter);
    osc.start();
    return { osc, filter, gain };
  }

  // 1. Deep contrabass pedal (C1..G1)
  const sub = makeVoice('sine', 32.7, 130, 0.8, 0, false);
  // 2 & 3. Sul ponticello stereo bowed cellos (root + dissonant Phrygian b2 / tritone)
  const celloA = makeVoice('sawtooth', 65.41, 310, 2.2, -0.38, true);
  const celloB = makeVoice('sawtooth', 69.3, 340, 2.4, 0.38, true);
  celloA.osc.detune.value = -8;
  celloB.osc.detune.value = 9;
  // 4. Haunted gothic piano / tubular bell voice
  const motif = makeVoice('triangle', 261.63, 1650, 1.8, 0.14, true);
  const motifHarmonic = makeVoice('sine', 523.25, 2200, 1.0, -0.18, true);
  // 5. Timpani / heartbeat & pursuit bass ostinato
  const pulse = makeVoice('triangle', 48, 210, 1.6, 0, false);
  // 6. Cold waterphone / Hitchcock string-tremolo harmonic
  const shriek = makeVoice('sawtooth', 1046.5, 2400, 4.2, -0.22, true);

  // Subtle slow LFO for eerie pitch-sick tape warble on bowed strings & bells.
  const warble = ctx.createOscillator();
  const warbleGain = ctx.createGain();
  warble.type = 'sine';
  warble.frequency.value = 0.37;
  warbleGain.gain.value = 11;
  warble.connect(warbleGain);
  warbleGain.connect(celloA.osc.detune);
  warbleGain.connect(celloB.osc.detune);
  warbleGain.connect(motif.osc.detune);
  warble.start();

  // Fast tremolo LFO for chase / shed-filing bowed string terror.
  const tremolo = ctx.createOscillator();
  const tremoloGain = ctx.createGain();
  tremolo.type = 'sine';
  tremolo.frequency.value = 11.5;
  tremoloGain.gain.value = 0;
  tremolo.connect(tremoloGain);
  tremoloGain.connect(shriek.filter.frequency);
  tremolo.start();

  let phase = 0;
  let lastStep = -1;
  let lastHeartBeat = -1;
  let lastMode = '';

  function strikeNote(hz, amp, decay, bright = 1700) {
    const now = ctx.currentTime;
    targets.delete(motif.gain.gain);
    targets.delete(motifHarmonic.gain.gain);
    motif.osc.frequency.setTargetAtTime(hz, now, 0.008);
    // Slight inharmonic tritone/minor-9th bell partial for unmistakable horror timbre
    motifHarmonic.osc.frequency.setTargetAtTime(hz * 2.986, now, 0.008);
    motif.filter.frequency.setValueAtTime(bright, now);
    motif.filter.frequency.exponentialRampToValueAtTime(280, now + decay);

    motif.gain.gain.cancelScheduledValues(now);
    motif.gain.gain.setValueAtTime(Math.max(0.0001, amp), now);
    motif.gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    motif.gain.gain.setValueAtTime(0, now + decay + 0.02);

    motifHarmonic.gain.gain.cancelScheduledValues(now);
    motifHarmonic.gain.gain.setValueAtTime(Math.max(0.0001, amp * 0.34), now);
    motifHarmonic.gain.gain.exponentialRampToValueAtTime(0.0001, now + decay * 0.65);
    motifHarmonic.gain.gain.setValueAtTime(0, now + decay * 0.65 + 0.02);
  }

  function strikePulse(hzStart, hzEnd, amp, decay) {
    const now = ctx.currentTime;
    targets.delete(pulse.gain.gain);
    targets.delete(pulse.osc.frequency);
    pulse.osc.frequency.cancelScheduledValues(now);
    pulse.osc.frequency.setValueAtTime(hzStart, now);
    pulse.osc.frequency.exponentialRampToValueAtTime(hzEnd, now + decay * 0.85);
    pulse.filter.frequency.setValueAtTime(175 + amp * 900, now);

    pulse.gain.gain.cancelScheduledValues(now);
    pulse.gain.gain.setValueAtTime(Math.max(0.0001, amp), now);
    pulse.gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    pulse.gain.gain.setValueAtTime(0, now + decay + 0.015);
  }

  function update(frame) {
    const now = ctx.currentTime;
    const {
      dt = 1 / 60,
      mode = 'menu',
      active = true,
      rootHz = 65.41, // C2 default
      intensity = 0.25,
      chase = false,
      filing = false,
      filingProgress = 0, // 0..1 while unlocking the shed/drain!
      focus = false,
      hush = 1,
      time = 0,
    } = frame;

    if (!active) {
      aim(out.gain, 0, now, 0.12);
      return;
    }

    // Defeat horror sting & dark funeral drone
    if (mode === 'defeat') {
      if (lastMode !== 'defeat') {
        lastMode = 'defeat';
        strikeNote(midiHz(6, 130.81), 0.16, 2.4, 2400);
        strikePulse(78, 29, 0.28, 0.9);
      }
      aim(out.gain, 0.78, now, 0.08);
      aim(sub.osc.frequency, 32.7, now, 0.2);
      aim(sub.gain.gain, 0.13, now, 0.2);
      aim(celloA.osc.frequency, 65.41, now, 0.2);
      aim(celloB.osc.frequency, 69.3, now, 0.2); // C2 + Db2 minor-2nd cluster
      aim(celloA.filter.frequency, 260, now, 0.3);
      aim(celloB.filter.frequency, 290, now, 0.3);
      aim(celloA.gain.gain, 0.065, now, 0.25);
      aim(celloB.gain.gain, 0.06, now, 0.25);
      aim(shriek.gain.gain, 0.012, now, 0.3);
      return;
    }

    if (mode === 'victory' || mode === 'clocked_out') {
      lastMode = mode;
      aim(out.gain, 0.25, now, 0.35);
      aim(sub.gain.gain, 0.04, now, 0.4);
      aim(celloA.gain.gain, 0.018, now, 0.4);
      aim(celloB.gain.gain, 0, now, 0.3);
      aim(shriek.gain.gain, 0, now, 0.2);
      return;
    }

    const isMenuOrStory = mode === 'menu' || mode === 'settings' || mode === 'opening_story' || mode === 'intro' || mode === 'claim';
    const isPaused = mode === 'paused';
    lastMode = mode;

    const duck = (focus ? 0.34 : 1) * (isPaused ? 0.32 : 1) * clamp(hush, 0.15, 1);
    const dread = filing ? clamp(0.62 + filingProgress * 0.38) : chase ? 1 : isMenuOrStory ? (mode === 'opening_story' ? 0.46 : 0.36) : clamp(0.24 + intensity * 0.76);
    aim(out.gain, (isMenuOrStory ? 0.72 : 0.88) * duck, now, 0.14);

    // Climb root pitch semitone-by-semitone during the long shed unlocking hold!
    const baseHz = isMenuOrStory ? 55 : rootHz;
    const filingClimb = filing ? Math.pow(2, (filingProgress * 4) / 12) : 1;
    const effectiveRoot = baseHz * filingClimb;

    aim(sub.osc.frequency, effectiveRoot * 0.5, now, 0.25);
    aim(sub.gain.gain, 0.075 + dread * 0.085, now, 0.2);

    // Bowed cellos shift between hollow fifth (low tension), tritone (+6), and searing minor-second (+1)
    const intervalB = chase || filing ? 1 : dread > 0.52 ? 6 : 7;
    const swell = 0.68 + 0.32 * Math.sin(time * (chase ? 3.4 : 0.47));
    aim(celloA.osc.frequency, effectiveRoot, now, 0.22);
    aim(celloB.osc.frequency, midiHz(intervalB, effectiveRoot), now, 0.28);
    aim(celloA.filter.frequency, 190 + dread * 780 * swell, now, 0.2);
    aim(celloB.filter.frequency, 210 + dread * 920 * swell, now, 0.2);
    aim(celloA.gain.gain, (0.042 + dread * 0.065) * swell, now, 0.18);
    aim(celloB.gain.gain, (0.028 + dread * 0.068) * swell, now, 0.18);

    // High bowed shriek / waterphone tension
    const shriekActive = chase ? 0.036 : filing ? 0.014 + filingProgress * 0.038 : dread > 0.48 ? (dread - 0.48) * 0.045 : 0;
    const shriekHz = midiHz(chase ? 13 : 18, effectiveRoot * 4);
    aim(shriek.osc.frequency, shriekHz, now, 0.15);
    aim(shriek.filter.frequency, 1300 + dread * 1500, now, 0.18);
    aim(tremoloGain.gain, (chase || filing) ? 650 : 140, now, 0.2);
    aim(shriek.gain.gain, shriekActive, now, 0.14);

    if (isPaused) return;

    // Step sequencer for haunted piano/bells & slasher ostinato
    const bpm = chase ? 138 : filing ? 96 + filingProgress * 46 : isMenuOrStory ? 54 : 58 + dread * 44;
    phase += clamp(dt, 0, 0.1) * (bpm / 60) * 2; // eighth-note steps
    const step = Math.floor(phase);
    if (step !== lastStep) {
      lastStep = step;
      const pattern = chase ? CHASE_MOTIF : filing ? FILING_MOTIF : isMenuOrStory ? MENU_MOTIF : STALK_MOTIF;
      const note = pattern[step % pattern.length];
      if (note !== null) {
        const octave = chase ? 2 : filing ? 2 + (step % 2) : 4;
        const noteHz = midiHz(note, effectiveRoot * octave);
        const vel = chase ? 0.075 : filing ? 0.055 + filingProgress * 0.04 : isMenuOrStory ? 0.048 : 0.036 + dread * 0.042;
        const decay = chase ? 0.22 : filing ? 0.28 : 1.35;
        const bright = chase ? 2300 : filing ? 1600 + filingProgress * 900 : 1350 + dread * 700;
        strikeNote(noteHz, vel, decay, bright);
      }

      // Driving slasher bass/timpani hits on chase & shed unlocking
      if (chase) {
        const accent = step % 4 === 0 ? 1 : step % 2 === 0 ? 0.68 : 0.42;
        strikePulse(72 * accent + 32, 33, 0.17 * accent, 0.19);
      } else if (filing) {
        if (step % 2 === 0 || filingProgress > 0.62) {
          const accent = step % 4 === 0 ? 1 : 0.65;
          strikePulse(64 + filingProgress * 26, 34, (0.11 + filingProgress * 0.09) * accent, 0.24);
        }
      }
    }

    // Suspenseful "lub-dub" heartbeat when stalking / Joe nearby (non-chase, non-filing)
    if (!chase && !filing && (dread > 0.34 || mode === 'opening_story')) {
      const heartRate = 0.72 + dread * 0.85; // beats per second
      const hPhase = time * heartRate;
      const hWhole = Math.floor(hPhase) * 2 + (hPhase % 1 > 0.27 ? 1 : 0);
      if (hWhole !== lastHeartBeat) {
        lastHeartBeat = hWhole;
        const second = hWhole % 2 === 1;
        const hAmp = (mode === 'opening_story' ? 0.075 : (dread - 0.28) * 0.16) * (second ? 0.68 : 1);
        if (hAmp > 0.008) strikePulse(second ? 52 : 60, 31, hAmp, second ? 0.22 : 0.28);
      }
    }
  }

  return { update, output: out };
}
