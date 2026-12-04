/* Night Order modular subsystem (night-order-audio.js) — extracted from game.js while preserving 100% deterministic behavior. */
export function createNightOrderAudio(env) {
  let { closePushMotor, coverRestMix, auditResponseHush, createAtmosphericAudio, createHorrorScore, courseSoundMix, createCourseAnnouncement, clamp, lerp, smoothstep, hash, worldDistance, CUT_END, LINE_START, LINE_END, COURSE_MIN_Y, NIGHT_ORDER_ACTIONS, REACTIVE_SCORE_ZONES, completedNightOrderActionCount, activeInteractionPromptOwner, freshMowerAcoustics, nightFeel, nightDread, pondChorus, state, outputSamples, audioLevels, sprintHeld, lookBackView, floodlightPower, lineBlockerBetween, acousticBlockersBetween, acousticMaterialForObstacle, pushThreatCaption, mowerStallGain, defeatCutsceneActive, victoryCutsceneActive, update, playPracticeBellCue, frame } = env;
  function reactiveScoreState() {
    const hole = state.hole;
    const zoneIndex = clamp(
      hole.zoneIndex || 0,
      0,
      REACTIVE_SCORE_ZONES.length - 1,
    );
    const zone =
      REACTIVE_SCORE_ZONES[zoneIndex];
    const courseActive =
      state.mode === "first_hole" &&
      !hole.tutorialVisible;
    const modeWeight =
      hole.joe.mode === "chase"
        ? 0.5
        : hole.joe.mode === "search"
          ? 0.25
          : hole.joe.mode === "investigate"
            ? 0.14
            : 0;
    const intensity = clamp(
      0.08 +
        zoneIndex * 0.11 +
        hole.detection * 0.32 +
        modeWeight +
        hole.tensionDirector
          .pressure *
          0.18 +
        (
          hole.tensionDirector
            .pendingIntercept
            ? 0.08
            : 0
        ) +
        (hole.dreadTimer > 0 ? 0.1 : 0) +
        (hole.overtime ? 0.06 : 0),
      0,
      1,
    );
    const blackoutHush =
      hole.blackoutTimer > 0
        ? clamp(
            0.3 +
              floodlightPower() * 0.35,
            0.3,
            0.65,
          )
        : 1;
    const focusDuck =
      hole.focus
        ? 0.38
        : 1;
    const gain =
      courseActive
        ? (
            0.0025 +
            intensity * 0.0105
          ) *
          blackoutHush *
          focusDuck *
          (hole.tensionDirector.phase === "recovery" && hole.joe.mode === "patrol" ? .45 : 1)
        : 0;
    const tempoBpm = Math.round(
      42 +
        zoneIndex * 5 +
        intensity * 42 +
        (hole.joe.mode === "chase"
          ? 10
          : 0),
    );
    const layers = [];
    if (courseActive) {
      layers.push("sub_dread");
      if (intensity > 0.22) {
        layers.push("uneasy_fifth");
      }
      if (intensity > 0.4) {
        layers.push("blade_pulse");
      }
      if (
        hole.tensionDirector
          .pressure > 0.3
      ) {
        layers.push(
          "course_pressure",
        );
      }
      if (
        hole.tensionDirector
          .pendingIntercept
      ) {
        layers.push(
          "route_override",
        );
      }
      if (hole.joe.mode === "chase") {
        layers.push("pursuit_ostinato");
      }
      if (hole.blackoutTimer > 0) {
        layers.push("power_hush");
      }
      if (hole.focus) {
        layers.push("listening_duck");
      }
    }
    return {
      active: courseActive,
      zoneIndex,
      key: zone.key,
      rootHz: zone.rootHz,
      accent: zone.accent,
      intensity,
      tempoBpm,
      gain,
      blackoutHush,
      focusDuck,
      beatPulse:
        hole.scoreBeatPulse || 0,
      stepIndex:
        hole.scoreStepIndex || 0,
      layers,
    };
  }

  function updateReactiveScore(dt) {
    const hole = state.hole;
    const score = reactiveScoreState();
    hole.scoreBeatPulse = Math.max(
      0,
      hole.scoreBeatPulse -
        dt *
          (
            hole.joe.mode === "chase"
              ? 3.8
              : 2.3
          ),
    );
    if (!score.active) {
      return;
    }
    hole.scorePhase +=
      dt * score.tempoBpm / 60;
    const subdivision = Math.floor(
      hole.scorePhase * 2,
    );
    if (
      subdivision ===
      hole.scoreStepIndex
    ) {
      return;
    }
    hole.scoreStepIndex =
      subdivision;
    hole.scoreBeatPulse = 1;
    const chasePattern =
      [0, 1, 3, 6];
    const suspensePattern =
      [0, null, 3, null, 1, null, 6, null];
    const pattern =
      hole.joe.mode === "chase"
        ? chasePattern
        : suspensePattern;
    const interval =
      pattern[
        subdivision % pattern.length
      ];
    if (
      interval === null ||
      score.intensity < 0.22 ||
      score.blackoutHush < 0.45 ||
      !env.audioContext ||
      !env.ambienceBusGain ||
      state.ambienceVolume <= 0
    ) {
      return;
    }
    const frequency =
      score.rootHz *
      4 *
      Math.pow(
        2,
        interval / 12,
      );
    const volume =
      (
        0.0035 +
        score.intensity * 0.0075
      ) *
      (
        hole.focus
          ? 0.28
          : 1
      );
    playTransientTone(
      frequency,
      frequency * 0.72,
      hole.joe.mode === "chase"
        ? 0.12
        : 0.18,
      volume * env.atmosphericMusicHush,
      "triangle",
      0,
      env.ambienceBusGain,
    );
    hole.scoreNotesPlayed += 1;
  }

  function ensureAudio() {
    if (env.audioContext) {
      if (env.audioContext.state === "suspended") {
        env.audioContext.resume();
      }
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }

    env.audioContext = new AudioContextClass();
    env.masterGain = env.audioContext.createGain();
    env.masterGain.gain.value = state.muted ? 0 : state.volume * 0.55;
    const limiter=env.audioContext.createDynamicsCompressor();
    limiter.threshold.value=-6;limiter.knee.value=3;limiter.ratio.value=12;limiter.attack.value=.003;limiter.release.value=.15;
    env.masterGain.connect(limiter);env.outputAnalyser=env.audioContext.createAnalyser();env.outputAnalyser.fftSize=1024;limiter.connect(env.outputAnalyser);env.outputAnalyser.connect(env.audioContext.destination);

    env.ambienceBusGain = env.audioContext.createGain();
    env.mowerBusGain = env.audioContext.createGain();
    env.effectsBusGain = env.audioContext.createGain();
    env.dangerBusGain = env.audioContext.createGain();
    env.musicBusGain = env.audioContext.createGain();
    env.ambienceBusGain.gain.value = state.ambienceVolume;
    env.mowerBusGain.gain.value = state.mowerVolume;
    env.effectsBusGain.gain.value = state.effectsVolume;
    env.dangerBusGain.gain.value = state.dangerVolume;
    env.musicBusGain.gain.value = state.musicVolume ?? 0.85;
    env.ambienceBusGain.connect(env.masterGain);
    env.mowerBusGain.connect(env.masterGain);
    env.effectsBusGain.connect(env.masterGain);
    env.dangerBusGain.connect(env.masterGain);
    env.musicBusGain.connect(env.masterGain);
    env.horrorScore = createHorrorScore(env.audioContext, env.musicBusGain);
    env.courseAnnouncement=createCourseAnnouncement(env.audioContext,env.effectsBusGain);

    env.motorGain = env.audioContext.createGain();
    env.motorGain.gain.value = 0;
    env.motorOcclusionFilter =
      env.audioContext.createBiquadFilter();
    env.motorOcclusionFilter.type = "lowpass";
    env.motorOcclusionFilter.frequency.value =
      6200;
    env.motorOcclusionFilter.Q.value = 0.62;
    env.motorGain.connect(
      env.motorOcclusionFilter,
    );
    if (typeof env.audioContext.createStereoPanner === "function") {
      env.motorPanNode = env.audioContext.createStereoPanner();
      env.motorOcclusionFilter.connect(
        env.motorPanNode,
      );
      env.motorPanNode.connect(env.mowerBusGain);
    } else {
      env.motorOcclusionFilter.connect(
        env.mowerBusGain,
      );
    }
    env.motorReflectionDelay =
      env.audioContext.createDelay(0.2);
    env.motorReflectionDelay.delayTime.value =
      0.052;
    env.motorReflectionGain =
      env.audioContext.createGain();
    env.motorReflectionGain.gain.value = 0;
    env.motorOcclusionFilter.connect(
      env.motorReflectionDelay,
    );
    env.motorReflectionDelay.connect(
      env.motorReflectionGain,
    );
    env.motorReflectionGain.connect(
      env.mowerBusGain,
    );

    env.motorOscillator = env.audioContext.createOscillator();
    env.motorOscillator.type = "sawtooth";
    env.motorOscillator.frequency.value = 82;
    env.motorOscillator.connect(env.motorGain);
    env.motorOscillator.start();

    env.cutterOscillator = env.audioContext.createOscillator();
    const cutterGain = env.audioContext.createGain();
    env.cutterOscillator.type = "square";
    env.cutterOscillator.frequency.value = 287;
    cutterGain.gain.value = 0.12;
    env.cutterOscillator.connect(cutterGain);
    cutterGain.connect(env.motorGain);
    env.cutterOscillator.start();

    env.sharedNoiseBuffer = env.audioContext.createBuffer(1, env.audioContext.sampleRate * 2, env.audioContext.sampleRate);
    const noiseData = env.sharedNoiseBuffer.getChannelData(0);
    for (let index = 0; index < noiseData.length; index += 1) {
      noiseData[index] = Math.random() * 2 - 1;
    }
    env.atmosphericAudio=createAtmosphericAudio(env.audioContext,env.ambienceBusGain,env.sharedNoiseBuffer,({kind,pan})=>{
      const label={ghost:'A HOLLOW BREATH IN THE TREES',ghost_notice:'THE APPARITION DRAWS A SHARP BREATH',ghost_rush:'A SPECTRAL SHRIEK RUSHES TOWARD YOU',ghost_hesitate:'THE APPARITION\'S BREATH CATCHES',ghost_feint:'A SCRAPE TURNS BACK TOWARD YOU',ghost_stare:'A THIN HUM HOLDS YOUR GAZE',ghost_lookaway:'A SCRAPE WHERE YOU STOPPED LOOKING',ghost_lookback:'THE APPARITION SWALLOWS ITS BREATH',radio:'A WARPED CHIME FROM THE CLUBHOUSE',shed:'OLD TIMBERS CREAK'}[kind];
      if(!label||state.hole.captions?.some(c=>c.age<c.duration&&c.category!=='world'))return;
      pushThreatCaption(label,null,'world',1.8,'atmosphere_flavor');
    });
    env.noiseSource = env.audioContext.createBufferSource();
    env.noiseSource.buffer = env.sharedNoiseBuffer;
    env.noiseSource.loop = true;
    env.noiseGain = env.audioContext.createGain();
    env.noiseGain.gain.value = 0.025;
    env.noiseSource.connect(env.noiseGain);
    env.noiseGain.connect(env.motorGain);
    env.noiseSource.start();

    env.ambienceSource = env.audioContext.createBufferSource();
    env.ambienceSource.buffer = env.sharedNoiseBuffer;
    env.ambienceSource.loop = true;
    env.ambienceFilter = env.audioContext.createBiquadFilter();
    env.ambienceFilter.type = "bandpass";
    env.ambienceFilter.frequency.value = 480;
    env.ambienceFilter.Q.value = 0.58;
    env.ambienceGain = env.audioContext.createGain();
    env.ambienceGain.gain.value = 0;
    env.ambienceSource.connect(env.ambienceFilter);
    env.ambienceFilter.connect(env.ambienceGain);
    env.ambienceGain.connect(env.ambienceBusGain);
    env.ambienceSource.start();

    env.ambienceDrone = env.audioContext.createOscillator();
    env.ambienceDrone.type = "sine";
    env.ambienceDrone.frequency.value = 41;
    env.ambienceDroneGain = env.audioContext.createGain();
    env.ambienceDroneGain.gain.value = 0;
    env.ambienceDrone.connect(env.ambienceDroneGain);
    env.ambienceDroneGain.connect(env.dangerBusGain);
    env.ambienceDrone.start();

    env.scoreFilter =
      env.audioContext.createBiquadFilter();
    env.scoreFilter.type = "lowpass";
    env.scoreFilter.frequency.value = 340;
    env.scoreFilter.Q.value = 1.45;
    env.scoreGain = env.audioContext.createGain();
    env.scoreGain.gain.value = 0;
    env.scoreFilter.connect(env.scoreGain);
    env.scoreGain.connect(env.musicBusGain);

    env.scoreRootGain =
      env.audioContext.createGain();
    env.scoreFifthGain =
      env.audioContext.createGain();
    env.scoreTensionGain =
      env.audioContext.createGain();
    env.scoreRootGain.gain.value = 0.68;
    env.scoreFifthGain.gain.value = 0.2;
    env.scoreTensionGain.gain.value = 0.04;
    env.scoreRootGain.connect(env.scoreFilter);
    env.scoreFifthGain.connect(env.scoreFilter);
    env.scoreTensionGain.connect(env.scoreFilter);

    env.scoreRootOscillator =
      env.audioContext.createOscillator();
    env.scoreFifthOscillator =
      env.audioContext.createOscillator();
    env.scoreTensionOscillator =
      env.audioContext.createOscillator();
    env.scoreRootOscillator.type = "triangle";
    env.scoreFifthOscillator.type = "sine";
    env.scoreTensionOscillator.type = "sawtooth";
    env.scoreRootOscillator.frequency.value =
      REACTIVE_SCORE_ZONES[0].rootHz;
    env.scoreFifthOscillator.frequency.value =
      REACTIVE_SCORE_ZONES[0].rootHz *
      1.498;
    env.scoreTensionOscillator.frequency.value =
      REACTIVE_SCORE_ZONES[0].rootHz *
      2.027;
    env.scoreRootOscillator.connect(
      env.scoreRootGain,
    );
    env.scoreFifthOscillator.connect(
      env.scoreFifthGain,
    );
    env.scoreTensionOscillator.connect(
      env.scoreTensionGain,
    );
    env.scoreRootOscillator.start();
    env.scoreFifthOscillator.start();
    env.scoreTensionOscillator.start();
  }

  function setMotorLevel(level, frequency) {
    if (!env.audioContext || !env.motorGain || !env.motorOscillator) {
      return;
    }
    const now = env.audioContext.currentTime;
    approachAudio(env.motorGain.gain,level, now, 0.035);
    approachAudio(env.motorOscillator.frequency,frequency, now, 0.045);
  }

  // Ambience, score and motor parameters are retargeted every frame. A
  // setTargetAtTime with the same target only restarts an identical
  // approach, so it is scheduled only when the target actually moves.
  const audioTargets=new WeakMap();
  function approachAudio(param,value,now,timeConstant){
    if(!param)return;const last=audioTargets.get(param);
    if(last&&last.timeConstant===timeConstant&&Math.abs(last.value-value)<=1e-5+1e-4*Math.abs(value))return;
    audioTargets.set(param,{value,timeConstant});param.setTargetAtTime(value,now,timeConstant);
  }
  function updateAudio() {
    if(env.outputAnalyser){env.outputAnalyser.getFloatTimeDomainData(outputSamples);for(const sample of outputSamples){const level=Math.abs(sample);audioLevels.peak=Math.max(audioLevels.peak,level);if(level>=1)audioLevels.clippedSamples++;}audioLevels.samples+=outputSamples.length;}
    if (!env.audioContext) {
      return;
    }
    const now = env.audioContext.currentTime;
    if(state.mode==='opening_story'){
      env.courseAnnouncement?.update({arrival:state.hole.engagement.experience.arrival,active:false});
      // Reuse the existing wind, hum and motor buses; saved master/category
      // volumes still apply. No new oscillators, noise buffers or downloads.
      const slide=env.openingStorySlide,hidden=document.hidden;
      setMotorLevel(hidden?0:slide.motor,slide.hz);
      approachAudio(env.ambienceGain?.gain,hidden?0:slide.wind,now,.12);
      approachAudio(env.ambienceFilter?.frequency,340,now,.18);
      approachAudio(env.ambienceDroneGain?.gain,hidden?0:slide.hum,now,.1);
      approachAudio(env.scoreGain?.gain,0,now,.08);
      approachAudio(env.motorReflectionGain?.gain,0,now,.04);
      approachAudio(env.motorOcclusionFilter?.frequency,1100+slide.motor*16000,now,.08);
      approachAudio(env.motorPanNode?.pan,.13,now,.1);
      env.horrorScore?.update({dt:1/60,mode:'opening_story',active:!hidden&&!state.muted&&state.volume>0&&(state.musicVolume??.85)>0,time:state.time});
      return;
    }
    const isCourse = state.mode === "first_hole";
    const arrivalMix=courseSoundMix({x:0,y:COURSE_MIN_Y-3},state.player,lookBackView().angle);
    env.courseAnnouncement?.update({arrival:state.hole.engagement.experience.arrival,
      active:isCourse&&!document.hidden&&!state.muted&&state.volume>0&&state.effectsVolume>0&&!state.hole.tutorialVisible,
      clear:!state.hole.hasLineOfSight&&state.hole.joe.mode==='patrol'&&state.hole.detection<.12&&!state.hole.ballAim.active&&!state.hole.ballFlight&&!state.hole.mapOpen&&!state.hole.focus&&!state.hole.quietLog&&!state.hole.statusRequest?.active&&!activeInteractionPromptOwner(),
      pan:arrivalMix.pan,level:arrivalMix.gain});
    const pausedPresentation =
      state.mode === "paused" ||
      (state.mode === "settings" &&
        state.settingsReturnMode === "paused");
    const isQuietScreen =
      pausedPresentation ||
      ["menu", "settings", "claim", "clocked_out"].includes(state.mode) ||
      (state.mode === "victory" && !victoryCutsceneActive()) ||
      (state.mode === "defeat" && !defeatCutsceneActive());
    if (!isCourse) {
      if (env.motorOcclusionFilter) {
        approachAudio(env.motorOcclusionFilter.frequency,
          victoryCutsceneActive() ? 920 : 6200,
          now,
          victoryCutsceneActive() ? 0.35 : 0.08,
        );
      }
      if (env.motorReflectionGain) {
        approachAudio(env.motorReflectionGain.gain,
          0,
          now,
          0.08,
        );
      }
    }
    const signalPriority = isCourse && (state.hole.ballAim.active || state.hole.joe.mode === "chase" ||
      state.hole.nightOrderActivation?.timer > 0 || state.hole.escapeFiling.active);
    const informationDuck = signalPriority ? 0.55 : 1;
    const shelterMix=coverRestMix(state.hole.engagement.experience.coverRest,
      isCourse&&!signalPriority&&!state.hole.hasLineOfSight&&!state.hole.playerAudible&&state.hole.detection<.12&&worldDistance(state.hole.joe,state.player)>78);
    if(env.atmosphericAudioHole!==state.hole){env.atmosphericAudio?.reset();env.atmosphericAudioHole=state.hole;}
    // Frogs on the pond banks (night-order/ambience.js): ambience category, silent while listening.
    pondChorus.connect(env.audioContext,env.ambienceBusGain);
    pondChorus.update({player:{x:state.player.x*RCQuality.scale.x*RCQuality.scale.meters,z:-state.player.y*RCQuality.scale.meters,yaw:state.player.yaw||0},
      active:isCourse&&state.mode==='first_hole'&&!state.hole.tutorialVisible&&!state.hole.mapOpen&&!state.hole.focus&&state.hole.rebuild.lab!=='calibration',
      disturbed:worldDistance(state.hole.joe,state.player)<70||sprintHeld()&&(state.hole.lastMovementAppliedDistance||0)>0});
    const atmosphere=env.atmosphericAudio?.update({
      shelter:shelterMix.amount,
      authoredHush:auditResponseHush(state.hole.engagement.experience.auditResponse),
      time:state.hole.elapsed,courseY:state.player.y,active:isCourse&&!state.hole.tutorialVisible&&!state.hole.mapOpen&&state.hole.rebuild.lab!=='calibration'&&!window.RCScene3D?.isPreparing(),
      volume:state.volume*state.ambienceVolume,focus:state.hole.focus,priority:signalPriority||state.hole.zoneSetPiece.active||state.hole.quietLog||state.hole.statusRequest?.active||state.hole.ballFlight||state.hole.detection>.45,
      pressure:state.hole.tensionDirector.pressure,apparitions:state.apparitions&&state.pursuitIntensity>0,
      suspensePhase:state.hole.tensionDirector.phase,
      encounterPhase:window.RCScene3D?.encounterPhase?.(),
      finale:!!state.hole.engagement.experience.finaleRoute,
      ghost:window.RCScene3D?.ambientAudioState?.(),
      player:{x:state.player.x*.1152,z:-state.player.y*.16,yaw:lookBackView().angle},
    });
    const atmosphereHush=atmosphere?.hush??1;
    env.atmosphericMusicHush=atmosphereHush*shelterMix.score;
    const ambienceLevel =
      isCourse && state.hole.focus
        ? 0.018
        : isCourse
          ? 0.032
          : isQuietScreen
            ? 0.013
            : 0.018;
    if (env.ambienceGain) {
      approachAudio(env.ambienceGain.gain,ambienceLevel * informationDuck * atmosphereHush, now, 0.18);
    }
    if (env.ambienceFilter) {
      approachAudio(env.ambienceFilter.frequency,
        420 + Math.sin(state.time * 0.19) * 120 + (isCourse ? state.hole.noise * 90 : 0),
        now,
        0.45,
      );
    }
    if (env.ambienceDroneGain) {
      const dangerDrone =
        isCourse && state.hole.joe.mode === "chase"
          ? 0.018
          : isCourse
            ? 0.006 +
              state.hole
                .tensionDirector
                .pressure *
                0.007
            : 0.002;
      approachAudio(env.ambienceDroneGain.gain,dangerDrone * informationDuck * shelterMix.drone, now, 0.28);
    }
    const reactiveScore =
      reactiveScoreState();
    if (env.scoreGain) {
      approachAudio(env.scoreGain.gain,
        reactiveScore.gain * informationDuck * atmosphereHush * shelterMix.score,
        now,
        reactiveScore.active
          ? 0.22
          : 0.08,
      );
    }
    if (env.scoreFilter) {
      approachAudio(env.scoreFilter.frequency,
        (
          260 +
          reactiveScore.intensity * 960
        ) *
          reactiveScore.blackoutHush,
        now,
        0.3,
      );
      approachAudio(env.scoreFilter.Q,
        1.2 +
          reactiveScore.intensity * 2.3,
        now,
        0.35,
      );
    }
    if (env.scoreRootOscillator) {
      approachAudio(env.scoreRootOscillator.frequency,
        reactiveScore.rootHz,
        now,
        0.65,
      );
    }
    if (env.scoreFifthOscillator) {
      approachAudio(env.scoreFifthOscillator.frequency,
        reactiveScore.rootHz *
          (
            1.498 +
            reactiveScore.intensity *
              0.008
          ),
        now,
        0.58,
      );
    }
    if (env.scoreTensionOscillator) {
      approachAudio(env.scoreTensionOscillator.frequency,
        reactiveScore.rootHz *
          (
            2.012 +
            reactiveScore.intensity *
              0.052
          ),
        now,
        0.4,
      );
    }
    if (env.scoreFifthGain) {
      approachAudio(env.scoreFifthGain.gain,
        0.12 +
          reactiveScore.intensity *
            0.2,
        now,
        0.28,
      );
    }
    if (env.scoreTensionGain) {
      approachAudio(env.scoreTensionGain.gain,
        0.015 +
          reactiveScore.intensity *
            0.11,
        now,
        0.24,
      );
    }
    const dreadHoldActive = isCourse && !pausedPresentation && !!(
      state.hole.escapeFiling.active ||
      state.hole.escapeFiling.sealing ||
      state.hole.quietLog ||
      state.hole.statusRequest?.responding
    );
    const dreadHoldProgress = !dreadHoldActive
      ? 0
      : state.hole.escapeFiling.sealing
        ? 1
        : state.hole.escapeFiling.active
          ? state.hole.escapeFiling.progress / Math.max(0.1, state.hole.escapeFiling.duration)
          : state.hole.quietLog
            ? state.hole.quietLog.progress / Math.max(0.1, state.hole.quietLog.duration)
            : state.hole.statusRequest.responseProgress / Math.max(0.1, state.hole.statusRequest.responseDuration);
    const dreadHoldId = !dreadHoldActive
      ? "none"
      : state.hole.escapeFiling.active || state.hole.escapeFiling.sealing
        ? "escape-" + (state.hole.escapeFiling.route || "exit")
        : state.hole.quietLog
          ? "station-" + (state.hole.quietLog.id || "field-log")
          : "status-" + (state.hole.statusRequest?.code || "req");
    const rearLook = isCourse ? lookBackView() : { rear: false, angle: 0 };
    const joeMeters = isCourse ? worldDistance(state.hole.joe, state.player) * 0.16 : Infinity;
    const joeRearClear = isCourse && rearLook.rear && joeMeters < 64 && !lineBlockerBetween(state.player, state.hole.joe) &&
      Math.cos(Math.atan2((state.hole.joe.x - state.player.x) * 0.72, state.hole.joe.y - state.player.y) - rearLook.angle) > 0.38;
    const dreadEvents = nightDread.update({
      run: state.hole,
      time: isCourse ? state.hole.elapsed : state.time,
      dt: 1 / 60,
      live: isCourse && !pausedPresentation,
      reducedMotion: !!state.reducedMotion,
      objectiveRatio: isCourse ? completedNightOrderActionCount() / Math.max(1, NIGHT_ORDER_ACTIONS.length) : 0,
      baseTension: reactiveScore.intensity || 0,
      danger: isCourse && (state.hole.joe.mode === "chase" || state.hole.detection > 0.45),
      rearActive: !!rearLook.rear,
      joeVisibleRear: joeRearClear,
      joeDistance: joeMeters,
      joeCommitment: !isCourse
        ? "clear"
        : state.hole.joe.mode === "chase" || state.hole.predatorTactics?.active
          ? "locked"
          : state.hole.joe.mode === "search" || state.hole.joe.mode === "investigate"
            ? "closing"
            : "stalking",
      holdActive: dreadHoldActive,
      holdProgress: dreadHoldProgress,
      holdId: dreadHoldId,
      nearMissSerial: nightFeel.stats().nearMisses + (isCourse ? state.hole.engagement?.closeEscape?.activations || 0 : 0),
    });
    for (const evt of dreadEvents) {
      if (evt.type === "adrenaline-surge" && !state.muted && env.dangerBusGain) {
        playNoiseBurst(0.19, 0.018, 920, "bandpass", 0, 0, env.dangerBusGain);
      } else if (evt.type === "squeeze-beat" && !state.muted && env.effectsBusGain && !state.hole?.quietLog?.quiet) {
        playNoiseBurst(0.055, 0.01 + evt.beat * 0.004, 1150 + evt.beat * 280, "bandpass", 0, 0, env.effectsBusGain);
      } else if (
        (evt.type === "rear-confirm" || evt.type === "rear-omen") &&
        state.soundCaptions &&
        nightDread.state.cueText &&
        !state.hole.captions?.some(c => c.age < c.duration && c.category !== "world")
      ) {
        pushThreatCaption(nightDread.state.cueText.replace(/^\[|\]$/g, "").toUpperCase(), null, "world", 2.1, "campaign_dread");
      }
    }
    env.horrorScore?.update({
      dt: 1 / 60,
      mode: pausedPresentation ? "paused" : state.mode,
      active: !document.hidden && !state.muted && state.volume > 0 && (state.musicVolume ?? 0.85) > 0 && state.mode !== "gate",
      rootHz: reactiveScore.rootHz || 65.41,
      intensity: Math.max(reactiveScore.intensity || 0, nightDread.state.effectiveDread),
      chase: isCourse && state.hole.joe.mode === "chase",
      filing: dreadHoldActive,
      filingProgress: dreadHoldProgress,
      focus: isCourse && state.hole.focus,
      hush: isCourse ? atmosphereHush * shelterMix.score * reactiveScore.blackoutHush : 1,
      time: isCourse ? state.hole.elapsed : state.time,
    });
    if (state.mode === "intro") {
      const revealMotor = window.RCIntroPresentation?.motor?.(state.time);
      if (revealMotor) {
        setMotorLevel(revealMotor.level, revealMotor.hz);
        approachAudio(env.motorOcclusionFilter?.frequency,revealMotor.cutoff ?? 6200, now, 0.08);
      } else if (state.time < 0.95) {
        const sputter = Math.sin(state.time * 29) * 0.5 + 0.5 >= 0.35 ? 0.07 : 0;
        setMotorLevel(sputter, 58);
      } else if (state.time < (window.RCIntroPresentation?.motorStop ?? CUT_END + 0.12)) {
        setMotorLevel(0.11 + Math.sin(state.time * 5.4) * 0.02, 82 + Math.sin(state.time * 7) * 5);
      } else if (state.time < LINE_END) {
        setMotorLevel(state.time < LINE_START ? 0 : 0.008, 39);
      } else {
        setMotorLevel(0.018, 48);
      }
    } else if (pausedPresentation) {
      setMotorLevel(0.006, 42);
    } else if (state.mode === "menu" || state.mode === "settings" || state.mode === "claim") {
      setMotorLevel(0.018, 48);
    } else if (state.mode === "first_hole") {
      const distance = worldDistance(state.hole.joe, state.player);
      const proximity = clamp(1 - distance / 95, 0, 1);
      const joeMode = state.hole.joe.mode;
      const listeningBoost = state.hole.focus ? 0.014 : 0;
      const modeGain =
        joeMode === "chase"
          ? 0.055
          : joeMode === "search"
            ? 0.016
            : joeMode === "investigate"
              ? 0.008
              : 0;
      const modePitch =
        joeMode === "chase"
          ? 24
          : joeMode === "search"
            ? 12
            : joeMode === "investigate"
              ? 7
              : 0;
      const cadenceSpeed =
        joeMode === "chase"
          ? 10.5
          : joeMode === "search"
            ? 6.4
            : joeMode === "investigate"
              ? 5.2
              : 3.4;
      const cadence =
        Math.sin(state.hole.elapsed * cadenceSpeed * Math.PI * 2) *
        (joeMode === "chase" ? 0.005 : 0.002);
      const routeStress = state.hole.joe.routeObstacle
        ? clamp(
            Math.abs(state.hole.joe.steeringAngle) / 1.2,
            0.12,
            1,
          )
        : 0;
      const director =
        state.hole
          .tensionDirector;
      const routeOverrideGain =
        director.pendingIntercept
          ? 0.014
          : director.pressure *
            0.0045;
      const silentStalk =
        director.silentStalk;
      const motorVisibility =
        !silentStalk || joeMode === "chase" || state.hole.detection > .2 ||
          worldDistance(state.hole.joe, state.player) < 78
          ? 1
          : silentStalk.phase ===
              "silent"
            ? 0.012
            : hash(
                  Math.floor(
                    state.hole.elapsed *
                      13,
                  ) +
                    silentStalk.seed,
                ) > 0.48
              ? 0.72
              : 0.08;
      const authoredMotorLevel =
        Math.max(
          0,
          0.008 +
            proximity * 0.048 +
            modeGain +
            listeningBoost +
            cadence +
            routeStress * 0.006 +
            routeOverrideGain,
        );
      const acoustics =
        state.hole.mowerAcoustics ||
        freshMowerAcoustics();
      const closeMotor=closePushMotor(state.hole.engagement.closeEscape);
      setMotorLevel(
        authoredMotorLevel *
          motorVisibility *
          acoustics.transmission * closeMotor.gain * mowerStallGain(),
        (
          36 + closeMotor.pitch +
            proximity * 46 +
            modePitch +
            cadence * 220 +
            routeStress * 7 +
            (
              director.pendingIntercept
                ? 7
                : director.pressure * 3
            )
        ) * acoustics.dopplerMultiplier,
      );
      if (env.motorOcclusionFilter) {
        approachAudio(env.motorOcclusionFilter.frequency,
          acoustics.filterHz,
          now,
          acoustics.occluded
            ? 0.075
            : 0.14,
        );
        approachAudio(env.motorOcclusionFilter.Q,
          acoustics.occluded
            ? 0.82
            : 0.62,
          now,
          0.12,
        );
      }
      if (env.motorReflectionGain) {
        approachAudio(env.motorReflectionGain.gain,
          authoredMotorLevel *
            motorVisibility *
            acoustics.reflection,
          now,
          0.11,
        );
      }
      if (env.motorReflectionDelay) {
        approachAudio(env.motorReflectionDelay.delayTime,
          acoustics.material === "metal"
            ? 0.064
            : acoustics.material ===
                "structure"
              ? 0.056
              : 0.045,
          now,
          0.18,
        );
      }
      if (env.cutterOscillator) {
        approachAudio(env.cutterOscillator.frequency,
          (
            238 +
              proximity * 76 +
              modePitch * 2.2 +
              routeStress * 16
          ) * acoustics.dopplerMultiplier,
          now,
          0.055,
        );
      }
      if (env.motorPanNode) {
        approachAudio(env.motorPanNode.pan,
          acoustics.pan,
          now,
          0.08,
        );
      }
    } else if (state.mode === "victory") {
      if (victoryCutsceneActive()) {
        const fade = clamp(state.time / 1.9, 0, 1);
        const tail = Math.pow(1 - fade, 2.2);
        setMotorLevel(0.026 * tail, 54 - 18 * fade);
      } else {
        setMotorLevel(0, 34);
      }
    } else if (state.mode === "defeat") {
      if (defeatCutsceneActive()) {
        const beatProgress = clamp(state.time / env.courseCameraBeat.duration, 0, 1);
        const tail = 1 - smoothstep((beatProgress - 0.58) / 0.42);
        setMotorLevel(0.12 * tail, 92 - 36 * beatProgress);
      } else {
        setMotorLevel(0, 34);
      }
    }
  }

  function triggerStinger() {
    if (!env.audioContext || !env.dangerBusGain) {
      return;
    }
    const oscillator = env.audioContext.createOscillator();
    const gain = env.audioContext.createGain();
    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(78, env.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(34, env.audioContext.currentTime + 0.55);
    gain.gain.setValueAtTime(0.13, env.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, env.audioContext.currentTime + 0.62);
    oscillator.connect(gain);
    gain.connect(env.dangerBusGain);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start();
    oscillator.stop(env.audioContext.currentTime + 0.65);
  }

  function playUiTone(frequency = 210, duration = 0.07, volume = 0.025) {
    if (!env.audioContext || !env.effectsBusGain) {
      return;
    }
    const oscillator = env.audioContext.createOscillator();
    const gain = env.audioContext.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, env.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, env.audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(env.effectsBusGain);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start();
    oscillator.stop(env.audioContext.currentTime + duration);
  }

  function playTransientTone(
    frequency,
    endFrequency,
    duration,
    volume,
    type = "sine",
    delay = 0,
    destination = env.effectsBusGain,
    pan = null,
  ) {
    if (!env.audioContext || !destination) {
      return;
    }
    const start = env.audioContext.currentTime + delay;
    const oscillator = env.audioContext.createOscillator();
    const gain = env.audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(Math.max(1, frequency), start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
    gain.gain.setValueAtTime(Math.max(0.0001, volume), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    if(pan!==null && env.audioContext.createStereoPanner){
      const panner=env.audioContext.createStereoPanner();panner.pan.value=clamp(pan,-1,1);
      gain.connect(panner);panner.connect(destination);
      oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();panner.disconnect();};
    }else{
      gain.connect(destination);
      oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
    }
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function playNoiseBurst(
    duration,
    volume,
    frequency,
    filterType = "lowpass",
    pan = 0,
    delay = 0,
    destination = env.effectsBusGain,
  ) {
    if (!env.audioContext || !destination || !env.sharedNoiseBuffer) {
      return;
    }
    const start = env.audioContext.currentTime + delay;
    const source = env.audioContext.createBufferSource();
    const filter = env.audioContext.createBiquadFilter();
    const gain = env.audioContext.createGain();
    source.buffer = env.sharedNoiseBuffer;
    filter.type = filterType;
    filter.frequency.value = frequency;
    filter.Q.value = 0.7;
    gain.gain.setValueAtTime(Math.max(0.0001, volume), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    if (typeof env.audioContext.createStereoPanner === "function") {
      const panner = env.audioContext.createStereoPanner();
      panner.pan.value = clamp(pan, -1, 1);
      gain.connect(panner);
      panner.connect(destination);
      source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); panner.disconnect(); };
    } else {
      gain.connect(destination);
      source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
    }
    source.start(start, Math.random() * 1.4);
    source.stop(start + duration + 0.02);
  }

  function playFootstep(
    inRough,
    sprinting,
    crouched = false,
    wet = false,
    sand = false,
    quiet = 1,
  ) {
    nightFeel.event(crouched ? "step" : sprinting ? "run" : inRough ? "rough" : "step", crouched ? 0.5 : 1);
    const panicWeight =
      crouched
        ? 1
        : 1 +
          (
            state.hole
              .panicMomentum ||
            0
          ) *
            (
              sprinting
                ? 0.24
                : 0.11
            );
    const weight =
      (
        crouched
          ? 0.45
          : sprinting
            ? 1.25
            : 1
      ) *
      panicWeight;
    const quietGain =
      typeof quiet === "number"
        ? clamp(quiet, 0, 1)
        : quiet
          ? 0.54
          : 1;
    playTransientTone(
      sand
        ? 138
        : wet
          ? 116
          : 92 *
            Math.max(0.7, weight),
      sand
        ? 68
        : wet
          ? 72
          : 46,
      sand || wet ? 0.09 : 0.12,
      (
        sand
          ? 0.04
          : wet
            ? 0.032
            : 0.045
      ) *
        weight *
        quietGain,
      "sine",
    );
    playNoiseBurst(
      sand
        ? sprinting
          ? 0.24
          : 0.18
        : wet
        ? 0.1
        : inRough
          ? crouched
            ? 0.13
            : 0.2
          : 0.11,
      (sand
        ? 0.052
        : wet
        ? 0.03
        : inRough
          ? 0.044
          : 0.022) *
        weight *
        quietGain,
      sand
        ? 980
        : wet
          ? 2100
          : inRough
            ? 1150
            : 480,
      wet || inRough || sand
        ? "bandpass"
        : "lowpass",
      (hash(state.hole.travelDistance * 9) - 0.5) * 0.35,
    );
  }

  function playSandStepCue(
    sprinting,
  ) {
    playNoiseBurst(
      0.3,
      sprinting ? 0.064 : 0.045,
      860,
      "bandpass",
    );
    playTransientTone(
      126,
      54,
      0.2,
      0.026,
      "triangle",
    );
  }

  /**
   * Gives each slow-footing family a readable material hit without adding a
   * persistent audio layer.
   */
  function playFootingHazardCue(
    kind,
  ) {
    if (kind === "mud") {
      playNoiseBurst(
        0.42,
        0.062,
        430,
        "lowpass",
      );
      playTransientTone(
        92,
        48,
        0.22,
        0.028,
        "triangle",
      );
    } else if (kind === "roots") {
      playNoiseBurst(
        0.28,
        0.05,
        1650,
        "highpass",
      );
      playTransientTone(
        184,
        82,
        0.14,
        0.024,
        "square",
      );
    } else {
      playNoiseBurst(
        0.34,
        0.052,
        980,
        "bandpass",
      );
      playTransientTone(
        132,
        68,
        0.17,
        0.022,
        "triangle",
      );
    }
  }

  function playHeartbeat(strength) {
    nightFeel.heartbeat(strength);
    const volume = 0.026 + strength * 0.045;
    playTransientTone(74, 46, 0.13, volume, "sine", 0, env.dangerBusGain);
    playTransientTone(66, 42, 0.11, volume * 0.72, "sine", 0.18, env.dangerBusGain);
  }

  function playThreatCue(mode) {
    if (mode === "chase") nightFeel.event("spotted");
    if (mode === "chase") {
      playTransientTone(118, 39, 0.62, 0.11, "sawtooth", 0, env.dangerBusGain);
      playNoiseBurst(0.28, 0.065, 920, "bandpass", 0, 0, env.dangerBusGain);
    } else if (mode === "search") {
      playTransientTone(94, 57, 0.34, 0.045, "triangle", 0, env.dangerBusGain);
    } else if (mode === "investigate") {
      playTransientTone(178, 92, 0.22, 0.038, "square", 0, env.dangerBusGain);
    } else {
      playTransientTone(82, 68, 0.16, 0.018, "sine", 0, env.dangerBusGain);
    }
  }

  function playRiskPremiumCue(tier) {
    const base =
      tier === "razor"
        ? 392
        : tier === "close"
          ? 330
          : 262;
    playTransientTone(
      base,
      base * 1.5,
      0.18,
      0.034,
      "triangle",
    );
    playTransientTone(
      base * 1.25,
      base * 2,
      0.24,
      tier === "razor"
        ? 0.042
        : 0.028,
      "sine",
      0.09,
    );
    if (tier === "razor") {
      playNoiseBurst(
        0.15,
        0.018,
        2200,
        "highpass",
      );
    }
  }

  function playPickupCue() {
    nightFeel.event("pickup");
    playTransientTone(392, 784, 0.24, 0.055, "triangle");
    playTransientTone(587, 1174, 0.3, 0.038, "sine", 0.08);
    playNoiseBurst(0.12, 0.018, 2400, "highpass");
  }

  function playNoiseHazardCue(
    hazard,
    intensity,
  ) {
    const mix = courseSoundMix(hazard, state.player, lookBackView().angle);
    const blockers = acousticBlockersBetween(hazard, state.player);
    const transmission = blockers.length
      ? Math.max(.22, acousticMaterialForObstacle(blockers[0].obstacle).transmission * Math.pow(.82, blockers.length - 1))
      : 1;
    const pan = mix.pan;
    const volume = lerp(.035, .07, intensity) * mix.gain * transmission;
    if (hazard.tone === "balls") {
      for (
        let impact = 0;
        impact < 4;
        impact += 1
      ) {
        playTransientTone(
          880 - impact * 105,
          430 - impact * 38,
          0.1 + impact * 0.025,
          volume *
            (0.72 - impact * 0.09),
          "triangle",
          impact * 0.075,
          env.effectsBusGain, pan,
        );
      }
      playNoiseBurst(
        0.52,
        volume * 0.74,
        1650,
        "bandpass",
        pan,
      );
      return;
    }
    if (
      hazard.tone === "clubs" ||
      hazard.tone === "tools"
    ) {
      playTransientTone(
        hazard.tone === "clubs"
          ? 1240
          : 970,
        210,
        0.36,
        volume,
        "square",
        0, env.effectsBusGain, pan,
      );
      playTransientTone(
        610,
        168,
        0.42,
        volume * 0.72,
        "triangle",
        0.08,
        env.effectsBusGain, pan,
      );
      playNoiseBurst(
        0.46,
        volume * 0.82,
        2100,
        "highpass",
        pan,
      );
      return;
    }
    if (hazard.tone === "coupling") {
      playTransientTone(
        286,
        82,
        0.28,
        volume,
        "square",
        0, env.effectsBusGain, pan,
      );
      playNoiseBurst(
        0.34,
        volume * 0.86,
        920,
        "bandpass",
        pan,
        0.04,
      );
      return;
    }
    playTransientTone(
      hazard.tone === "flag"
        ? 430
        : 240,
      hazard.tone === "flag"
        ? 118
        : 76,
      0.3,
      volume * 0.86,
      "triangle",
      0, env.effectsBusGain, pan,
    );
    playNoiseBurst(
      0.4,
      volume,
      hazard.tone === "flag"
        ? 1250
        : 680,
      "bandpass",
      pan,
    );
  }

  function playNoiseHazardProximityCue(
    hazard,
  ) {
    const {pan,gain}=courseSoundMix(hazard,state.player,lookBackView().angle);
    playNoiseBurst(.09,.012*gain,1800,"bandpass",pan);
    playTransientTone(520,390,.07,.009*gain,"triangle",.02,env.effectsBusGain,pan);
  }

  function playCollisionCue(obstacle) {
    nightFeel.event("bump");
    const pan = clamp(
      (obstacle.x - state.player.x) /
        34,
      -0.72,
      0.72,
    );
    playTransientTone(
      86,
      49,
      0.16,
      0.035,
      "triangle",
    );
    playNoiseBurst(
      0.2,
      0.035,
      obstacle.sight
        ? 760
        : 420,
      "lowpass",
      pan,
    );
  }

  function playChangeRequestCue() {
    playNoiseBurst(
      0.24,
      0.036,
      1900,
      "highpass",
    );
    playTransientTone(
      294,
      588,
      0.19,
      0.046,
      "square",
    );
    playTransientTone(
      440,
      880,
      0.24,
      0.034,
      "triangle",
      0.1,
    );
    playTransientTone(
      660,
      990,
      0.2,
      0.025,
      "sine",
      0.22,
    );
  }

  function playEmergencyAppealCue() {
    playNoiseBurst(
      0.38,
      0.052,
      1550,
      "highpass",
    );
    playTransientTone(
      523,
      392,
      0.18,
      0.048,
      "square",
    );
    playTransientTone(
      392,
      262,
      0.26,
      0.044,
      "triangle",
      0.11,
    );
    playTransientTone(
      196,
      147,
      0.34,
      0.036,
      "sawtooth",
      0.22,
    );
  }

  function playStatusRequestCue(
    urgent,
  ) {
    const base = urgent ? 392 : 330;
    playTransientTone(
      base,
      base * 1.25,
      0.12,
      0.032,
      "square",
    );
    playTransientTone(
      base * 1.5,
      base * 1.5,
      0.1,
      0.024,
      "sine",
      0.16,
    );
    playNoiseBurst(
      0.12,
      0.018,
      1250,
      "bandpass",
      0,
      0.08,
    );
  }

  function playStatusResolveCue(
    escalated,
  ) {
    if (escalated) {
      playTransientTone(
        294,
        117,
        0.38,
        0.052,
        "sawtooth",
      );
      playNoiseBurst(
        0.34,
        0.038,
        620,
        "lowpass",
      );
      return;
    }
    playTransientTone(
      392,
      523,
      0.2,
      0.036,
      "triangle",
    );
    playTransientTone(
      523,
      659,
      0.18,
      0.026,
      "sine",
      0.12,
    );
  }

  function playCrosswindCue(active) {
    const pan =
      state.hole.crosswind.direction *
      0.48;
    playNoiseBurst(
      active ? 0.92 : 0.48,
      active ? 0.052 : 0.026,
      active ? 980 : 720,
      "bandpass",
      -pan,
      0,
      env.ambienceBusGain,
    );
    playNoiseBurst(
      active ? 1.18 : 0.56,
      active ? 0.042 : 0.022,
      active ? 1480 : 1050,
      "highpass",
      pan,
      active ? 0.08 : 0.04,
      env.ambienceBusGain,
    );
  }

  function playCrosswindRunCue() {
    playTransientTone(
      330,
      494,
      0.19,
      0.028,
      "triangle",
      0,
      env.effectsBusGain,
    );
    playTransientTone(
      494,
      659,
      0.22,
      0.024,
      "sine",
      0.11,
      env.effectsBusGain,
    );
  }

  function playSprinklerCue() {
    playTransientTone(246, 164, 0.18, 0.035, "square");
    playNoiseBurst(0.72, 0.07, 1800, "bandpass", -0.45, 0.08);
  }

  function playMowerBogCue() {
    playTransientTone(78, 43, 0.34, 0.055, "sawtooth", 0, env.mowerBusGain);
    playTransientTone(64, 35, 0.28, 0.045, "square", 0.24, env.mowerBusGain);
    playNoiseBurst(0.42, 0.045, 360, "lowpass", 0, 0.08, env.mowerBusGain);
  }

  function playSandChurnCue() {
    playNoiseBurst(
      0.62,
      0.07,
      520,
      "bandpass",
      0,
      0,
      env.mowerBusGain,
    );
    playTransientTone(
      92,
      48,
      0.42,
      0.058,
      "sawtooth",
      0,
      env.mowerBusGain,
    );
    playTransientTone(
      74,
      39,
      0.32,
      0.042,
      "square",
      0.22,
      env.mowerBusGain,
    );
  }

  function playDrainUnlockCue() {
    playTransientTone(132, 58, 0.42, 0.062, "sawtooth", 0.08);
    playTransientTone(196, 392, 0.5, 0.035, "triangle", 0.32);
    playNoiseBurst(0.58, 0.055, 520, "lowpass", -0.42, 0.05);
  }

  function playBallReadyCue() {
    playTransientTone(
      184,
      228,
      0.08,
      0.014,
      "triangle",
    );
  }

  function playBallSwingCue(direction) {
    nightFeel.event("swing");
    playNoiseBurst(
      0.11,
      0.028,
      1600,
      "bandpass",
      direction * 0.24,
    );
    playTransientTone(
      246,
      386,
      0.1,
      0.018,
      "triangle",
    );
  }

  function worldSoundDestination(worldPoint, lifetime = 700){
    let destination=env.effectsBusGain;
    if(worldPoint&&env.audioContext&&env.effectsBusGain){
      const mix=env.audioContext.createGain(),filter=env.audioContext.createBiquadFilter(),panner=env.audioContext.createStereoPanner?.();
      const distance=worldDistance(state.player,worldPoint),occluded=Boolean(lineBlockerBetween(state.player,worldPoint));
      mix.gain.value=1/(1+distance/45)*(occluded?.6:1);filter.type='lowpass';filter.frequency.value=occluded?1500:7000;
      mix.connect(filter);if(panner){panner.pan.value=RCQuality.soundPan(state.player,worldPoint,lookBackView().angle);filter.connect(panner);panner.connect(env.effectsBusGain);}else filter.connect(env.effectsBusGain);
      destination=mix;setTimeout(()=>{mix.disconnect();filter.disconnect();panner?.disconnect();},lifetime);
    }
    return destination;
  }

  function playBallCue(
    direction,
    surface = "fairway",
    blocked = false,
    worldPoint = null,
  ) {
    if(!worldPoint)nightFeel.event("strike");
    const destination=worldSoundDestination(worldPoint);if(worldPoint)direction=0;
    const noise=(duration,volume,frequency,type,pan=0)=>playNoiseBurst(duration,volume,frequency,type,pan,0,destination);
    const tone=(frequency,end,duration,volume,type,delay=0)=>playTransientTone(frequency,end,duration,volume,type,delay,destination);
    if (blocked) {
      noise(
        0.13,
        0.05,
        1800,
        "bandpass",
        direction * 0.48,
      );
      tone(
        840,
        310,
        0.13,
        0.032,
        "square",
      );
      return;
    }
    if (
      surface === "bunker" ||
      surface === "soaked_bunker"
    ) {
      noise(
        0.16,
        0.045,
        surface ===
          "soaked_bunker"
          ? 420
          : 760,
        "lowpass",
        direction * 0.36,
      );
      tone(
        240,
        150,
        0.08,
        0.018,
        "triangle",
      );
      return;
    }
    if (surface === "wet") {
      noise(
        0.12,
        0.05,
        540,
        "lowpass",
        direction * 0.42,
      );
      tone(
        380,
        210,
        0.1,
        0.022,
        "sine",
      );
      return;
    }
    noise(
      surface === "rough"
        ? 0.12
        : 0.09,
      0.042,
      surface === "rough"
        ? 1250
        : 2200,
      surface === "rough"
        ? "bandpass"
        : "highpass",
      direction * 0.48,
    );
    tone(
      surface === "mowed"
        ? 580
        : 520,
      270,
      0.1,
      0.026,
      "sine",
    );
    tone(
      360,
      190,
      0.09,
      0.032,
      "triangle",
      0.24,
    );
  }

  function playBallSettleCue(
    surface,
    direction,
    worldPoint=null,
  ) {
    const destination=worldSoundDestination(worldPoint);if(worldPoint)direction=0;
    const soft =
      surface === "rough" ||
      surface === "wet" ||
      surface === "bunker" ||
      surface === "soaked_bunker";
    playNoiseBurst(
      soft ? 0.055 : 0.035,
      soft ? 0.018 : 0.012,
      soft ? 620 : 1800,
      soft ? "lowpass" : "highpass",
      direction * 0.32,
      0,destination,
    );
    playTransientTone(
      soft ? 190 : 420,
      soft ? 140 : 300,
      0.055,
      0.012,
      "triangle",
      0,destination,
    );
  }
  function playNightOrderActionCue(action) {
    nightFeel.event("confirm");
    if (
      !action ||
      action.soundCue === "brass_bell"
    ) {
      playPracticeBellCue();
      return;
    }
    if (action.soundCue === "ledger_stamp") {
      playNoiseBurst(
        0.07,
        0.032,
        2100,
        "highpass",
      );
      playTransientTone(
        138,
        74,
        0.12,
        0.052,
        "square",
      );
      playTransientTone(
        420,
        260,
        0.08,
        0.022,
        "triangle",
        0.055,
      );
      playNoiseBurst(
        0.1,
        0.018,
        1350,
        "bandpass",
        0,
        0.08,
      );
      return;
    }
    playNoiseBurst(
      0.055,
      0.026,
      980,
      "bandpass",
    );
    playTransientTone(
      196,
      174,
      1.05,
      0.062,
      "sine",
    );
    playTransientTone(
      294,
      261,
      0.86,
      0.032,
      "triangle",
      0.035,
    );
    playTransientTone(
      392,
      349,
      0.7,
      0.018,
      "sine",
      0.07,
    );
  }

  function playBallRecoveryCue(dangerous) {
    playTransientTone(
      dangerous ? 330 : 440,
      dangerous ? 220 : 660,
      0.16,
      0.036,
      "triangle",
    );
    playTransientTone(
      dangerous ? 196 : 784,
      dangerous ? 130 : 1046,
      0.19,
      0.025,
      "sine",
      0.09,
    );
    if (dangerous) {
      playNoiseBurst(
        0.16,
        0.022,
        780,
        "bandpass",
      );
    }
  }

  function playShotCraftCue(kind) {
    const opening =
      kind === "pressure"
        ? 392
        : kind === "bank"
          ? 330
          : 294;
    playTransientTone(
      opening,
      opening * 1.5,
      0.16,
      0.022,
      "triangle",
    );
    playTransientTone(
      opening * 1.5,
      opening * 2,
      0.22,
      0.016,
      "sine",
      0.08,
    );
  }

  function playShotCraftReadyCue(kind) {
    const opening =
      kind === "pressure"
        ? 466
        : kind === "bank"
          ? 415
          : 370;
    playTransientTone(
      opening,
      opening * 1.25,
      0.1,
      0.012,
      "triangle",
    );
    playTransientTone(
      opening * 1.5,
      opening * 1.75,
      0.12,
      0.009,
      "sine",
      0.055,
    );
  }

  function playDoorRattle() {
    nightFeel.event("rattle");
    playTransientTone(112, 78, 0.1, 0.05, "square");
    playTransientTone(96, 70, 0.12, 0.045, "square", 0.13);
    playNoiseBurst(0.24, 0.035, 740, "bandpass");
  }

  function playVictoryCue(route = state.hole?.escapeRoute) {
    nightFeel.event("victory");
    const drain = route === "drain";
    // Deep nocturnal root + rising fifths as the crane lifts, resolving on the wide pause.
    playTransientTone(98, 146.8, 1.35, 0.042, "sine");
    playTransientTone(196, 293.7, 1.15, 0.052, "sine", 0.04);
    playTransientTone(drain ? 261.6 : 246.9, drain ? 392 : 370, 1.25, 0.036, "triangle", 0.14);
    playTransientTone(293.7, 587.3, 1.45, 0.03, "sine", 0.26);
    playNoiseBurst(drain ? 0.52 : 0.34, 0.016, drain ? 480 : 680, drain ? "lowpass" : "bandpass", 0, 0.02);
    if (!state.reducedMotion && !state.manualTime) {
      playTransientTone(drain ? 392 : 370, drain ? 587.3 : 554.4, 1.5, 0.022, "sine", 1.28);
      playTransientTone(drain ? 293.7 : 293.7, drain ? 440 : 440, 1.65, 0.018, "triangle", 1.42);
    }
  }

  function playCaptureCue() {
    nightFeel.event("capture");
    triggerStinger();
    playNoiseBurst(0.5, 0.12, 680, "lowpass", 0, 0, env.dangerBusGain);
    playTransientTone(54, 28, 0.74, 0.13, "sawtooth", 0, env.dangerBusGain);
  }
  return {
    __bind() {
      ({ closePushMotor, coverRestMix, auditResponseHush, createAtmosphericAudio, createHorrorScore, courseSoundMix, createCourseAnnouncement, clamp, lerp, smoothstep, hash, worldDistance, CUT_END, LINE_START, LINE_END, COURSE_MIN_Y, NIGHT_ORDER_ACTIONS, REACTIVE_SCORE_ZONES, completedNightOrderActionCount, activeInteractionPromptOwner, freshMowerAcoustics, nightFeel, nightDread, pondChorus, state, outputSamples, audioLevels, sprintHeld, lookBackView, floodlightPower, lineBlockerBetween, acousticBlockersBetween, acousticMaterialForObstacle, pushThreatCaption, mowerStallGain, defeatCutsceneActive, victoryCutsceneActive, update, playPracticeBellCue, frame } = env);
    },
    reactiveScoreState,
    updateReactiveScore,
    ensureAudio,
    setMotorLevel,
    audioTargets,
    approachAudio,
    updateAudio,
    triggerStinger,
    playUiTone,
    playTransientTone,
    playNoiseBurst,
    playFootstep,
    playSandStepCue,
    playFootingHazardCue,
    playHeartbeat,
    playThreatCue,
    playRiskPremiumCue,
    playPickupCue,
    playNoiseHazardCue,
    playNoiseHazardProximityCue,
    playCollisionCue,
    playChangeRequestCue,
    playEmergencyAppealCue,
    playStatusRequestCue,
    playStatusResolveCue,
    playCrosswindCue,
    playCrosswindRunCue,
    playSprinklerCue,
    playMowerBogCue,
    playSandChurnCue,
    playDrainUnlockCue,
    playBallReadyCue,
    playBallSwingCue,
    worldSoundDestination,
    playBallCue,
    playBallSettleCue,
    playNightOrderActionCue,
    playBallRecoveryCue,
    playShotCraftCue,
    playShotCraftReadyCue,
    playDoorRattle,
    playVictoryCue,
    playCaptureCue,
  };
}