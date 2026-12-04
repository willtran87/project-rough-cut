/* Night Order modular subsystem (joe-director.js) — extracted from game.js while preserving 100% deterministic behavior. */
export function createNightOrderJoeDirector(env) {
  let { observeCoverMemory, knownCover, recoverClosePush, courseMowerStep, mowerAngleDelta, COURSE_MOWER_MOTION, courseSoundscape, courseSoundMix, zoneCueAnchor, zoneCueSound, requestZoneCue, advanceZoneCue, zoneCuePriority, clamp, lerp, smoothstep, hash, wrapRadians, worldDistance, obstacleFootprintAxes, obstacleNormalizedDistance, obstacleClearance, segmentObstacleIntersection, JOE_NAVIGATION_OFFSETS, JOE_NAVIGATION_REVERSE_OFFSET, pushNavigationHeap, popNavigationHeap, WIDTH, NAVIGATION_TARGET_SWITCH_ADVANTAGE_METERS, NAVIGATION_COLLISION_RECOVERY_HOLD_SECONDS, NAVIGATION_COLLISION_RECOVERY_REACHED_DISTANCE, NAVIGATION_COLLISION_RECOVERY_BOUNDARY_GUTTER, COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, OVERTIME_JOE_SPEED_MULTIPLIER, OVERTIME_DETECTION_MULTIPLIER, CROSSWIND_WARNING_SECONDS, CROSSWIND_ACTIVE_SECONDS, CROSSWIND_ACTIVE_BRIEF_SECONDS, CROSSWIND_REWARD_HANDOFF_SECONDS, CROSSWIND_RUN_DISTANCE, CROSSWIND_RUN_BONUS, BUNKER_TRAP_BONUS, DELIVERY_AWARD_QUEUED_DURATION, SECOND_WIND_CLOSE_SECONDS, SECOND_WIND_RAZOR_SECONDS, TENSION_DIRECTOR_GRACE_SECONDS, TENSION_DIRECTOR_MIN_JOE_DISTANCE, TENSION_DIRECTOR_WARNING_SECONDS, TENSION_DIRECTOR_RELIEF_SECONDS, TENSION_DIRECTOR_MAX_INTERCEPTS, TENSION_OMEN_SECONDS, SILENT_STALK_WARNING_SECONDS, SILENT_STALK_MIN_SECONDS, SILENT_STALK_MAX_SECONDS, SILENT_STALK_COOLDOWN_SECONDS, REAR_SIGHTING_COOLDOWN_SECONDS, COVER_AUDIT_WARNING_SECONDS, COVER_AUDIT_SEARCH_SECONDS, COVER_AUDIT_ENTRENCHED_SECONDS, COVER_AUDIT_REPEAT_VISITS, COVER_AUDIT_MAX_PER_RUN, COVER_AUDIT_COOLDOWN_SECONDS, PREDATOR_TACTIC_COOLDOWN_SECONDS, PREDATOR_TACTIC_MIN_DISTANCE, PREDATOR_TACTIC_MAX_DISTANCE, COVER_SHRED_ESCAPE_RETRY_SECONDS, COVER_SHRED_TELEGRAPH_SECONDS, COVER_SHRED_TELEGRAPH_SPEED, COVER_SHRED_COMMIT_SPEED, COMPOSURE_LOW_THRESHOLD, HORROR_DIRECTOR_GRACE_SECONDS, HORROR_DIRECTOR_MIN_EVENT_SECONDS, WET_MOWER_SPEED_MULTIPLIER, SAND_MOWER_SPEED_MULTIPLIER, VERTICAL_PASS_MIN_LEAD, VERTICAL_PASS_MAX_LEAD, VERTICAL_PASS_MAX_DISTANCE, SHED_EXIT, DRAIN_EXIT, NIGHT_ORDER_ACTIONS, COURSE_ZONES, ZONE_SET_PIECES, COURSE_OBSTACLES, JOE_NAVIGATION_CLEARANCE, JOE_NAVIGATION_GRID, JOE_NAVIGATION_REPATH_SECONDS, JOE_NAVIGATION_FAILURE_REPATH_SECONDS, JOE_PATROL_ROUTE, activeKeyPoint, activeSprinklerPoint, nightOrderActionCompleted, nextNightOrderAction, distractionSearchContext, activeFieldActionBreakaway, applyFieldSignalResolutionNavigationHandoff, resolveFieldSignalBreakaway, activeInteractionPromptOwner, nightFeel, state, riskPremiumForDistance, bankRiskPremium, awardDeliveryBeat, snapshotJoeContact, createCaptureReview, recordCapture, falseRetreatSnapbackActionCopy, coverShredEscapeActionCopy, shouldPrepareExit, sprintHeld, cameraYaw, cameraRelativePoint, lookBackView, clearTouchInputs, courseZoneAt, playerInRough, turfStateAt, wetStateAt, sandStateAt, activeFootingNavigationOverride, recordJoeCut, trailEvidenceNearJoe, resolveTrailChain, nearestObstacleClearance, getPlayerEnvironmentState, lineBlockerBetween, acousticBlockersBetween, acousticMaterialForObstacle, worldToScreen, obstacleAtPosition, setHoleMessage, pushThreatCaption, addWorldEffect, updateJoeMowerEffects, joeVoice, triggerJoeBark, selectJoeCaptureDialogue, announceJoeState, joeBarkVisible, joeBacklogCourse, ensureJoeBrain, movementSoundReception, coverShredEscapePlan, collisionContactActivelyRefreshed, joeFacingSeesPoint, showTacticalPayoff, DREAD, sendJoeAhead, lyingInWaitPost, updateCloseEscape, recordEngagement, spatialViewEnabled, armCourseCameraBeat, setMotorLevel, playUiTone, playTransientTone, playNoiseBurst, playThreatCue, playRiskPremiumCue, playCrosswindCue, playCrosswindRunCue, playMowerBogCue, playSandChurnCue, playCaptureCue, frame } = env;
  function predatorTacticEvidence() {
    const hole = state.hole;
    const brain = hole.joe.brain;
    const source = brain?.searchEvidence || (brain?.seen ? {
      point: brain.seen, kind: brain.seen.kind, time: brain.seen.time,
    } : null);
    if (!source || !["sight", "sound", "trail"].includes(source.kind) ||
        !Number.isFinite(source.time) || hole.elapsed < source.time ||
        hole.elapsed - source.time > 8 ||
        !Number.isFinite(source.point?.x) || !Number.isFinite(source.point?.y)) return null;
    const point = { x: source.point.x, y: source.point.y };
    return { point, kind: source.kind, time: source.time,
      zoneIndex: COURSE_ZONES.findIndex(zone => zone.id === courseZoneAt(point.y).id) };
  }

  // Presentation may depend on the listener; tactic decisions never do.
  function predatorTacticCue(title, message, caption, kind, seconds) {
    const hole = state.hole;
    const distance = worldDistance(hole.joe, state.player);
    if (distance > 90) return;
    const blockers = acousticBlockersBetween(hole.joe, state.player);
    const transmission = blockers.length ? Math.max(.22,
      acousticMaterialForObstacle(blockers[0].obstacle).transmission * .82 ** (blockers.length - 1)) : 1;
    if (distance > 90 * Math.sqrt(transmission)) return;
    hole.stateBanner = title;
    hole.stateBannerTimer = seconds;
    hole.stateBannerLockTimer = Math.max(hole.stateBannerLockTimer, seconds);
    hole.dreadTimer = Math.max(hole.dreadTimer, seconds);
    setHoleMessage(message, seconds);
    pushThreatCaption(caption, hole.joe, "danger", seconds, kind);
    playThreatCue("search");
  }

  function finishPredatorTactic(outcome) {
    const tactics = state.hole.predatorTactics;
    if (!tactics.active) return;
    const zoneIndex = tactics.evidence?.zoneIndex ?? 0;
    if (outcome === "completed" || outcome === "evaded_rough") tactics.completions += 1;
    else tactics.cancellations += 1;
    tactics.lastOutcome = outcome;
    tactics.history.unshift({ id: tactics.active, outcome,
      zone: COURSE_ZONES[zoneIndex]?.id || null,
      evidence: tactics.evidence ? { ...tactics.evidence, point: { ...tactics.evidence.point } } : null });
    tactics.history.length = Math.min(tactics.history.length, 5);
    tactics.active = null;
    tactics.phase = "idle";
    tactics.timer = 0;
    tactics.duration = 0;
    tactics.target = null;
    tactics.escapePlan = null;
    tactics.evidence = null;
    tactics.cooldown = PREDATOR_TACTIC_COOLDOWN_SECONDS +
      hash(tactics.starts * 43 + zoneIndex * 17) * 5.5;
  }

  function startPredatorTactic(type, escapePlan = null, evidence = predatorTacticEvidence()) {
    const hole = state.hole, tactics = hole.predatorTactics, joe = hole.joe;
    if (tactics.active || !evidence || !["false_retreat", "cover_shred"].includes(type)) return false;
    const point = evidence.point, zoneIndex = evidence.zoneIndex;
    const dx = joe.x - point.x, dy = joe.y - point.y;
    const length = Math.max(1, Math.hypot(dx, dy));
    const awayX = dx / length, awayY = dy / length;
    const side = hash(tactics.starts * 31 + zoneIndex * 13) < .5 ? -1 : 1;
    const bound = target => ({ x: clamp(target.x, -COURSE_MAX_X + 8, COURSE_MAX_X - 8),
      y: clamp(target.y, COURSE_MIN_Y + 8, COURSE_LENGTH - 12) });
    let target;
    if (type === "false_retreat") {
      const candidates = [];
      for (const reach of [28, 20]) for (const turn of [side, -side]) candidates.push(bound({
        x: joe.x + awayX * reach - awayY * turn * 11,
        y: joe.y + awayY * reach + awayX * turn * 11,
      }));
      target = candidates.find(joeNavigationPointClear);
      if (!target) return false;
      target = { ...target, returnX: point.x, returnY: point.y };
    } else {
      escapePlan ||= coverShredEscapePlan(point);
      if (!escapePlan) return false;
      target = [side, -side, 0].map(turn => bound({ x: point.x + turn * 12, y: point.y + (turn ? 7 : 0) }))
        .find(joeNavigationPointClear);
      if (!target) return false;
    }
    tactics.active = type;
    tactics.evidence = { ...evidence, point: { ...point } };
    tactics.target = target;
    tactics.escapePlan = type === "cover_shred" ? escapePlan : null;
    if (type === "cover_shred") tactics.lastCoverShredDeferral = null;
    tactics.phase = "telegraph";
    tactics.timer = type === "false_retreat" ? 1.25 : COVER_SHRED_TELEGRAPH_SECONDS;
    tactics.duration = tactics.timer;
    tactics.seed = tactics.starts * 47 + zoneIndex * 29 + Math.floor(hole.elapsed);
    tactics.starts += 1;
    tactics.lastTactic = type;
    if (type === "false_retreat") {
      tactics.falseRetreats += 1;
      predatorTacticCue("FALSE RETREAT // MOWER THROTTLE DROPPING",
        "JOE IS YIELDING THE LANE — watch the approach he just searched.",
        "MOWER FALLS BACK // WATCH FOR THE RETURN", "false_retreat", 2.8);
    } else {
      tactics.coverShreds += 1;
      predatorTacticCue("COVER SHRED // LAST HIDING LINE",
        worldDistance(state.player, point) < 12 ? coverShredEscapeActionCopy() :
          "JOE IS CUTTING THE LAST HIDING LINE — keep clear of that approach.",
        "MOWER DECK LOWERS TOWARD THE ROUGH", "cover_shred", 2.9);
      addWorldEffect("mower_sputter", joe.x, joe.y, 1.8);
    }
    return true;
  }

  function updatePredatorTactics(dt) {
    const hole = state.hole, tactics = hole.predatorTactics;
    tactics.cooldown = Math.max(0, tactics.cooldown - dt);
    if (tactics.active) {
      tactics.timer = Math.max(0, tactics.timer - dt);
      if (tactics.timer > 0) return;
      if (tactics.active === "false_retreat") {
        if (tactics.phase === "telegraph") {
          tactics.phase = "retreat";
          tactics.timer = tactics.duration = 1.65;
        } else if (tactics.phase === "retreat") {
          tactics.phase = "snapback";
          tactics.timer = tactics.duration = 1.45;
          predatorTacticCue("FALSE RETREAT // JOE RECOMMITS", falseRetreatSnapbackActionCopy(),
            "MOWER RETURNS TO THE OLD APPROACH", "joe_investigate", tactics.duration);
        } else finishPredatorTactic("completed");
      } else if (tactics.phase === "telegraph") {
        tactics.phase = "shred";
        tactics.timer = tactics.duration = 2.8;
        predatorTacticCue("COVER SHRED // CUT COMMITTED", "MOWER COMMITTED — leave the old hiding line quietly.",
          "MOWER CUTS THE LAST HIDING LINE", "cover_shred", tactics.duration);
      } else {
        finishPredatorTactic("completed");
      }
      return;
    }
    if (tactics.cooldown > 0 || hole.elapsed < 14 || hole.escapeFiling.active ||
        hole.distraction || !["search", "investigate"].includes(hole.joe.mode)) return;
    const evidence = predatorTacticEvidence();
    if (!evidence || evidence.zoneIndex <= 0) return;
    const distance = worldDistance(hole.joe, evidence.point);
    if (distance < PREDATOR_TACTIC_MIN_DISTANCE || distance > PREDATOR_TACTIC_MAX_DISTANCE) return;
    const rough = playerInRough(evidence.point) && !turfStateAt(evidence.point).mowed &&
      !sandStateAt(evidence.point).active;
    if (rough) {
      const escapePlan = coverShredEscapePlan(evidence.point);
      if (escapePlan) startPredatorTactic("cover_shred", escapePlan, evidence);
      else {
        tactics.coverShredDeferrals += 1;
        tactics.lastCoverShredDeferral = "no_collision_clear_time_safe_egress";
        tactics.cooldown = COVER_SHRED_ESCAPE_RETRY_SECONDS;
      }
    } else if (hole.joe.mode === "search") startPredatorTactic("false_retreat", null, evidence);
  }

  function applyPredatorTacticMovement(dt, canSee, canHear) {
    const hole = state.hole, tactics = hole.predatorTactics, joe = hole.joe;
    if (!tactics.active) return false;
    if (canSee || canHear) {
      finishPredatorTactic("contact_cancelled");
      return false;
    }
    if (hole.distraction && hole.distractionTimer > 0) {
      finishPredatorTactic("new_distraction");
      return false;
    }
    // Commit to the recorded line even if the unseen player has left rough.
    // Real sight/hearing (and normal physical capture) still take precedence.
    if (tactics.active === "false_retreat") {
      joe.mode = tactics.phase === "snapback" ? "investigate" : "search";
      const target = tactics.phase === "snapback"
        ? { x: tactics.target.returnX, y: tactics.target.returnY } : tactics.target;
      moveJoeToward(target, tactics.phase === "telegraph" ? 7 : tactics.phase === "retreat" ? 20 : 28, dt);
    } else {
      joe.mode = tactics.phase === "telegraph" ? "search" : "investigate";
      moveJoeToward(tactics.target,
        tactics.phase === "telegraph" ? COVER_SHRED_TELEGRAPH_SPEED : COVER_SHRED_COMMIT_SPEED, dt);
      if (tactics.phase === "shred" && Math.floor(tactics.timer * 5) !== Math.floor((tactics.timer + dt) * 5))
        addWorldEffect("mower_sputter", joe.x, joe.y, .8);
    }
    joe.alert = Math.max(joe.alert, tactics.phase === "telegraph" ? .24 : .34);
    return true;
  }

  /**
   * A short approach to a perceived crossing, never a second perception system.
   * Current-frame sight/hearing own acquisition. Hidden movement cannot refresh
   * the point, change its decay, or disclose which side of cover the player took.
   */
  function updateVerticalPassPressure(dt, moving, perception = {}) {
    const hole = state.hole;
    const pressure = hole.verticalPassPressure;
    const joe = hole.joe;
    pressure.warningCooldown = Math.max(0, pressure.warningCooldown - dt);
    const perceived = perception.sight || perception.sound;
    const eligible = joe.mode !== "chase" && !hole.escapeFiling.active &&
      !hole.escapeFiling.sealing;
    let crossing = false;
    if (perceived && moving && eligible) {
      const lead = state.player.y - joe.y;
      const lateral = Math.abs(state.player.x - joe.x);
      const maxLead = VERTICAL_PASS_MAX_LEAD + (pressure.active ? 72 : 0);
      const maxDistance = VERTICAL_PASS_MAX_DISTANCE + (pressure.active ? 64 : 0);
      crossing = lead >= VERTICAL_PASS_MIN_LEAD && lead <= maxLead &&
        worldDistance(joe, state.player) <= maxDistance;
      if (crossing) {
        pressure.playerLead = lead;
        pressure.lateralSeparation = lateral;
        pressure.evidence = {
          point: { x: state.player.x, y: state.player.y },
          kind: perception.sight ? "sight" : "sound",
          time: hole.elapsed,
        };
        const target = {
          x: pressure.evidence.point.x,
          y: clamp(pressure.evidence.point.y - 18, joe.y + 6, COURSE_LENGTH - 12),
        };
        // Time-based smoothing preserves the same approach at different rates.
        pressure.target = pressure.target ? {
          x: lerp(pressure.target.x, target.x, 1 - Math.exp(-dt * 14.9)),
          y: lerp(pressure.target.y, target.y, 1 - Math.exp(-dt * 21.4)),
        } : target;
        const movementWeight = sprintHeld() && !hole.crouched && !hole.focus
          ? .68 : hole.crouched || hole.focus ? .18 : .34;
        const lateralWeight = lerp(1, .52, clamp(lateral / 104, 0, 1));
        pressure.awareness = clamp(pressure.awareness + movementWeight * lateralWeight * dt, 0, 1);
      }
    }
    if (!crossing) pressure.awareness = Math.max(0, pressure.awareness - .38 * dt);
    // Low enough that an open, sighted crossing is noticed (~0.3 s walking) before detection confirms a chase.
    if (!pressure.active && pressure.awareness >= .1 && pressure.target) {
      pressure.active = true;
      pressure.warnings += 1;
      pressure.warningCooldown = 8;
      pressure.lastOutcome = "wake_acquired";
      if (hole.stateBannerLockTimer <= 0) {
        hole.stateBanner = "CROSSING NOTICED // JOE CHECKS THE APPROACH";
        hole.stateBannerTimer = 2.8;
        hole.stateBannerLockTimer = 2.8;
      }
      setHoleMessage("JOE NOTICED YOUR CROSSING — break contact and leave that approach quietly.", 3.5);
      pushThreatCaption("MOWER TURNS TOWARD THE CROSSING", joe, "danger", 2.8, "vertical_pass");
      playThreatCue("investigate");
    }
    if (pressure.active) {
      pressure.creepSeconds += dt;
      joe.alert = Math.max(joe.alert, .16 + pressure.awareness * .28);
    }
    if (!eligible || (!crossing && pressure.awareness <= .055)) {
      if (pressure.active) pressure.lastOutcome = eligible ? "wake_lost" : "direct_contact_or_exit";
      pressure.active = false;
      pressure.awareness = 0;
      pressure.target = null;
      pressure.evidence = null;
      pressure.playerLead = 0;
      pressure.lateralSeparation = 0;
    }
  }

  function verticalPassCreepActive() {
    const pressure =
      state.hole
        .verticalPassPressure;
    return Boolean(
      pressure.active &&
        pressure.target &&
        state.hole.joe.mode !==
          "chase" &&
        !state.hole.distraction &&
        !state.hole
          .predatorTactics.active,
    );
  }

  function updateJoeBacklogObservations(audibleNow) {
    const hole = state.hole, joe = hole.joe, brain = ensureJoeBrain(hole), b = brain.backlog;
    if (hole.rebuild.lab === "calibration") return;
    if (hole.keyCollected && !b.keyTaken && hole.keyJingle && audibleNow) {
      if (RCJoeNavigation.noteExitPrep(brain, "shed", "key_jingle_heard", hole.elapsed)) {
        recordEngagement("joe_deduced_shed_exit", { source: "key_jingle" });
      }
    }
    if (hole.sprinklerUsed && !b.drainOpened && wetStateAt(joe).active) {
      if (RCJoeNavigation.noteExitPrep(brain, "drain", "wet_turf", hole.elapsed)) {
        recordEngagement("joe_deduced_drain_exit", { source: "wet_turf" });
      }
    }
    if (joe.mode === "chase") return;
    const canInspectPoint = (point, maxRange, closeRange) => {
      const d = worldDistance(joe, point);
      return d < maxRange && !lineBlockerBetween(joe, point) && (d < closeRange || joeFacingSeesPoint(joe, point));
    };
    for (const action of NIGHT_ORDER_ACTIONS) {
      if (!nightOrderActionCompleted(action) || b.completed.includes(action.id)) continue;
      if (!canInspectPoint(action, 36, 16)) continue;
      RCJoeNavigation.noteObjective(brain, action.id, "station_inspected", hole.elapsed);
      joe.alert = Math.max(joe.alert, 0.44);
      pushThreatCaption(`JOE SPOTTED ${action.shortLabel} ALREADY FILED`, action, "danger", 2.8, `backlog_spotted_${action.id}`);
      if (hole.messageTimer <= 0 && !activeInteractionPromptOwner()) {
        setHoleMessage(`Joe noticed ${action.shortLabel} was filed behind his back. He is moving on.`, 3.1);
      }
      triggerJoeBark("investigate", action.barkContext);
      recordEngagement("joe_discovered_quiet_station", { id: action.id });
      const knownCount = b.completed.length;
      if ([2, 3].includes(knownCount)) sendJoeAhead(knownCount);
      if (joe.mode === "patrol") {
        joe.patrolIndex = RCJoeNavigation.resumePatrol(brain, JOE_PATROL_ROUTE, joe, joeNavigationPointClear, joeBacklogCourse());
        joe.patrolCustomTarget = null;
        joe.routePath = []; joe.routeTarget = null; joe.repathTimer = 0; joe.patrolPause = 0.35;
      }
      break;
    }
    const key = activeKeyPoint();
    if (hole.keyCollected && !b.keyTaken && canInspectPoint(key, 34, 15)) {
      RCJoeNavigation.noteExitPrep(brain, "shed", "empty_key_post", hole.elapsed);
      joe.alert = Math.max(joe.alert, 0.42);
      pushThreatCaption("JOE SPOTTED THE EMPTY KEY POST", key, "danger", 2.6, "backlog_empty_key_post");
      if (hole.messageTimer <= 0 && !activeInteractionPromptOwner() && b.completed.length >= NIGHT_ORDER_ACTIONS.length) {
        setHoleMessage("Joe saw the empty key post. He is heading toward the Maintenance Shed.", 3.2);
      }
      triggerJoeBark("investigate", "key_pickup");
      recordEngagement("joe_deduced_shed_exit", { source: "empty_key_post" });
      if (joe.mode === "patrol" && b.completed.length >= NIGHT_ORDER_ACTIONS.length) {
        joe.patrolIndex = RCJoeNavigation.resumePatrol(brain, JOE_PATROL_ROUTE, joe, joeNavigationPointClear, joeBacklogCourse());
        joe.patrolCustomTarget = null;
        joe.routePath = []; joe.routeTarget = null; joe.repathTimer = 0; joe.patrolPause = 0.35;
      }
    }
  }

  function updateJoe(dt) {
    if(state.hole.rebuild.lab==="calibration")return;
    const hole = state.hole;
    const joe = hole.joe;
    joe.driveCommanded=false;
    joe.reactionTimer = Math.max(0, (joe.reactionTimer || 0) - dt);
    ensureJoeBrain(hole);
    const previousMode = joe.mode;
    if (previousMode !== "patrol") { joe.patrolBlockedSeconds = 0; joe.patrolCustomTarget = null; }
    let sandTrapTriggered = false;
    let joeEventBarkContext = null;
    const playerDistance = worldDistance(joe, state.player);
    hole.closestJoeDistance = Math.min(
      hole.closestJoeDistance,
      playerDistance,
    );
    const moving = hole.lastMovementAppliedDistance > .0001;
    const environment = getPlayerEnvironmentState();
    const inRough = environment.effectiveRough;
    const blocker = environment.blocker;
    const visibilityRange =
      (hole.crouched && inRough
        ? moving
          ? 17
          : 11
        : inRough
          ? moving
            ? 29
            : 22
          : moving
            ? 43
            : 35) *
      lerp(1, 1.42, environment.lightExposure) *
      lerp(1, 0.62, hole.concealment);
    const visibleNow =
      !blocker &&
      playerDistance < visibilityRange && joeFacingSeesPoint(joe, state.player);
    const movementHearing=movementSoundReception();
    hole.movementHearing=movementHearing;
    const hearingRange=movementHearing.range;
    const audibleNow=movementHearing.heard;
    const distractionActive =
      hole.distraction &&
      hole.distractionTimer > 0;
    const ordinaryDistraction=['golf_ball','noise_hazard','breaker_switch','closing_round','patrol_reposition'].includes(hole.distraction?.kind);
    const compelledAppealReview =
      distractionActive &&
      hole.distraction.kind ===
        "appeal" &&
      hole.appealReviewTimer > 0;
    const actionableSight =
      visibleNow &&
      !compelledAppealReview;
    updateCloseEscape(dt,actionableSight||audibleNow,compelledAppealReview);
    const trailEvidence =
      !distractionActive &&
      joe.mode !== "chase" &&
      hole.trailDiscoveryCooldown <= 0
        ? trailEvidenceNearJoe()
        : null;
    if (trailEvidence) {
      const continuingTrail =
        hole.trailChainTimer > 0;
      trailEvidence.discovered = true;
      hole.tracksDiscovered += 1;
      hole.trailChain =
        continuingTrail
          ? hole.trailChain + 1
          : 1;
      hole.trailChainTimer = 5.2;
      hole.trailDiscoveryCooldown =
        lerp(
          1.25,
          0.82,
          trailEvidence.strength,
        );
      hole.trailTarget = {
        x: trailEvidence.x,
        y: trailEvidence.y,
        markId: trailEvidence.id,
      };
      hole.trailApproachTimer = 1.45;
      hole.lastSeenPlayer = {
        x: trailEvidence.x,
        y: trailEvidence.y,
      };
      hole.searchTimer = Math.max(
        hole.searchTimer,
        4.2 +
          trailEvidence.strength * 2.4 +
          Math.min(
            3,
            hole.trailChain - 1,
          ) *
            0.55,
      );
      joe.mode = "search";
      RCJoeNavigation.beginSearch(joe.brain,hole.trailTarget,"trail",hole.elapsed);
      hole.searchContext = {
        kind: "trail",
        sourceId:
          trailEvidence.id,
        sourceLabel:
          "TURF EVIDENCE",
        statusLead:
          "FOLLOWING TURF EVIDENCE",
        color: "#e8a55d",
        target: {
          x: trailEvidence.x,
          y: trailEvidence.y,
        },
        presentation:
          "latest_search_evidence_owns_status",
      };
      joe.alert = Math.max(
        joe.alert,
        0.28 + trailEvidence.strength * 0.24,
      );
      hole.detection = Math.max(
        hole.detection,
        0.18 + trailEvidence.strength * 0.2,
      );
      hole.trailWarningTimer = 3;
      addWorldEffect(
        "trail_found",
        trailEvidence.x,
        trailEvidence.y,
        1.8,
      );
      const announceTrail =
        hole.stateBannerLockTimer <= 0 &&
        (
          hole.trailChain === 1 ||
          hole.trailChain === 3 ||
          hole.trailChain === 5
        );
      if (announceTrail) {
        hole.stateBanner =
          hole.trailChain === 1
            ? "EVIDENCE FOUND // JOE IS BACKTRACKING"
            : `TRAIL CHAIN ×${hole.trailChain} // CHANGE SURFACE`;
        hole.stateBannerTimer = 2.5;
        hole.stateBannerLockTimer =
          Math.max(
            hole.stateBannerLockTimer,
            2.5,
          );
        setHoleMessage(
          hole.trailChain === 1
            ? "JOE FOUND YOUR BENT-GRASS TRAIL — leave the line or reach cut turf."
            : "JOE IS FOLLOWING PRINT TO PRINT — cross fairway or cut turf to end the chain.",
          3,
        );
        playThreatCue("search");
        pushThreatCaption(
          hole.trailChain === 1
            ? "JOE CHECKS A FRESH PRINT"
            : `JOE FOLLOWS THE TRAIL ×${hole.trailChain}`,
          trailEvidence,
          "danger",
          2.7,
          "trail_found",
        );
        joeEventBarkContext =
          "trail";
      }
    }
    const directSound =
      audibleNow &&
      (!distractionActive || (!compelledAppealReview && ordinaryDistraction));
    updateVerticalPassPressure(dt, moving, { sight: actionableSight, sound: directSound });
    const detectionGain =
      (
        actionableSight
          ? (moving ? 1.9 : 1.18) *
            lerp(
              1,
              1.55,
              environment.lightExposure,
            )
          : directSound
            ? 0.64 + hole.noise * 0.68
            : -(
                environment.hardCover
                  ? 1.55
                  : 0.82
              )
      ) *
      (
        hole.overtime &&
        (actionableSight || directSound)
          ? OVERTIME_DETECTION_MULTIPLIER
          : 1
      ) *
      (actionableSight || directSound
        ? joePursuitIntensityMultiplier()
        : 1);
    const wakeDetectionFloor =
      hole.verticalPassPressure
        .active
        ? 0.08 +
          hole.verticalPassPressure
            .awareness *
            0.38
        : 0;
    hole.detection = clamp(
      Math.max(
        hole.detection +
          detectionGain * dt,
        wakeDetectionFloor,
      ),
      0,
      1,
    );
    hole.maxDetection = Math.max(
      hole.maxDetection,
      hole.detection,
    );
    hole.detectionSource = actionableSight
      ? "sight"
      : directSound
        ? "sound"
        : trailEvidence ||
            hole.trailWarningTimer > 0
          ? "trail"
          : hole.verticalPassPressure
                .active
            ? "wake"
          : null;
    hole.playerAudible = directSound;
    if (actionableSight) {
      snapshotJoeContact(
        "sight",
        environment,
        playerDistance,
        moving,
      );
    } else if (directSound) {
      snapshotJoeContact(
        "sound",
        environment,
        playerDistance,
        moving,
      );
    } else if (trailEvidence) {
      snapshotJoeContact(
        "trail",
        environment,
        playerDistance,
        moving,
      );
    }
    hole.visibilityRange = visibilityRange;
    hole.hearingRange = hearingRange;
    // Existing track/wake awareness cannot turn a fresh non-contact sight or
    // sound into an instant chase. Direct contact and an ongoing chase retain
    // their existing behavior; breaking fresh contact drains confirmation.
    hole.contactConfirmationSeconds = actionableSight || directSound
      ? Math.min(1, (hole.contactConfirmationSeconds || 0) + dt)
      : Math.max(0, (hole.contactConfirmationSeconds || 0) - dt * 2);
    const confirmedDetection =
      (hole.detection >= 0.55 && hole.contactConfirmationSeconds >= 0.48) ||
      playerDistance < 11;
    const canSee =
      actionableSight &&
      (confirmedDetection || joe.mode === "chase");
    const canHear =
      directSound &&
      (confirmedDetection || joe.mode === "chase");
    hole.hasLineOfSight = actionableSight;
    hole.lineBlockedBy = blocker;
    if(canSee||canHear)RCJoeNavigation.observe(joe.brain,state.player,hole.elapsed,canSee?'sight':'sound');
    updateJoeBacklogObservations(audibleNow);

    if (
      (actionableSight || directSound) &&
      hole.detection >= 0.2 &&
      joe.mode !== "chase" &&
      !compelledAppealReview &&
      !hole.practiceDrill?.active &&
      !hole.tutorialVisible &&
      !(hole.engagement.experience.firstImpression.workRemaining > 0)
    ) {
      hole.suspicionTarget = {
        x: state.player.x,
        y: state.player.y,
        kind: actionableSight ? "sight" : "sound",
        remaining: 5.5,
      };
    }
    if (joe.mode === "chase" || canSee || canHear || distractionActive) {
      hole.suspicionTarget = null;
    }

    if (
      hole.detection >= 0.2 &&
      !hole.detectionWarning &&
      joe.mode !== "chase" &&
      !compelledAppealReview
    ) {
      hole.detectionWarning = true;
      hole.detectionPulse = Math.max(
        hole.detectionPulse,
        0.48,
      );
      if (!trailEvidence) {
        const wakeContact =
          !actionableSight &&
          !directSound &&
          hole.verticalPassPressure
            .active;
        setHoleMessage(
          wakeContact
            ? "JOE IS CHECKING YOUR LAST CROSSING — break contact and leave that approach quietly."
          : actionableSight
            ? "JOE IS LOOKING — break the sightline before attention locks."
            : "JOE HEARD THAT — stop, crouch, or change direction.",
          2.2,
        );
        playThreatCue(
          "investigate",
        );
        pushThreatCaption(
          wakeContact
            ? "MOWER CHECKS THE LAST CROSSING"
          : actionableSight
            ? "MOWER TURNS TOWARD YOU"
            : "MOWER REACTS TO NOISE",
          joe,
          "danger",
          2.2,
          "detection_warning",
        );
      }
    } else if (
      hole.detection < 0.08 &&
      joe.mode !== "chase"
    ) {
      if (
        hole.detectionWarning &&
        hole.trailWarningTimer <= 0 &&
        joe.mode !== "search"
      ) {
        setHoleMessage(
          "ATTENTION LOST — stay quiet and move cover to cover.",
          1.45,
        );
      }
      hole.detectionWarning = false;
    }

    if (
      canSee ||
      (canHear && (!hole.distraction || hole.distractionTimer <= 0))
    ) {
      hole.lastSeenPlayer = { x: state.player.x, y: state.player.y };
    }

    const tacticMovementHandled =
      applyPredatorTacticMovement(
        dt,
        canSee,
        canHear,
      );

    if (ordinaryDistraction && (canSee || canHear || joe.mode === "chase")) {
      if(hole.distraction.kind==="closing_round")hole.engagement.experience.finaleSweep="interrupted";
      hole.distraction=null;hole.distractionTimer=0;
    }
    if (tacticMovementHandled) {
      hole.trailTarget = null;
      hole.trailApproachTimer = 0;
    } else if (
      hole.distractionTimer > 0 &&
      hole.distraction &&
      (
        compelledAppealReview ||
        (['patrol_reposition','closing_round','breaker_switch'].includes(hole.distraction.kind)?!(canSee||canHear):!(canSee && playerDistance < 15))
      )
    ) {
      hole.trailTarget = null;
      hole.trailApproachTimer = 0;
      // A lure holds while the quiet release it diverted is being signed (5 s), so the release can actually finish under it.
      const heldForQuietRelease = hole.quietLog?.quiet && hole.quietLog.id === "release-review" && ["golf_ball","cart_timer"].includes(hole.distraction.kind);
      if (!heldForQuietRelease) hole.distractionTimer = Math.max(0, hole.distractionTimer - dt);
      joe.mode = "investigate";
      if (worldDistance(joe, hole.distraction) <= 6) {
        hole.engagement.inspection = {x:hole.distraction.x,y:hole.distraction.y,kind:hole.distraction.kind || "sound"};
        hole.engagement.inspectionSeconds += dt;
      } else {
        hole.engagement.inspection = null;
        const investigateSpeed =
          hole.distraction.kind === "field_action"
            ? 33
            : hole.distraction.kind === "patrol_reposition"
              ? 31
              : 29;
        moveJoeToward(hole.distraction, investigateSpeed, dt);
      }
      joe.alert = Math.max(0.18, joe.alert - dt * 0.12);
      if (hole.distractionTimer === 0) {
        const completedDistraction =
          hole.distraction;
        resolveFieldSignalBreakaway(
          completedDistraction,
        );
        hole.lastSeenPlayer = {
          x: completedDistraction.x,
          y: completedDistraction.y,
        };
        hole.distraction = null;
        applyFieldSignalResolutionNavigationHandoff(
          completedDistraction,
        );
        joe.mode = completedDistraction.kind==='patrol_reposition'?'patrol':'search';
        hole.searchTimer =
          completedDistraction
            .searchSeconds ??
          Math.max(
            2.8,
            5.1 -
              hole.ballThrowsUsed *
                0.45,
          );
        hole.searchContext =
          distractionSearchContext(
            completedDistraction,
          );
        if(joe.mode==='search')RCJoeNavigation.beginSearch(joe.brain,completedDistraction,completedDistraction.kind||'sound',hole.elapsed);
        else {
          RCJoeNavigation.forget(joe.brain);
          joe.patrolIndex=RCJoeNavigation.resumePatrol(joe.brain,JOE_PATROL_ROUTE,joe,joeNavigationPointClear,joeBacklogCourse());
          joe.patrolCustomTarget=null;
          hole.searchContext=null;hole.lastSeenPlayer=null;hole.searchTimer=0;
        }
      }
    } else if (canSee || canHear) {
      hole.trailTarget = null;
      hole.trailApproachTimer = 0;
      joe.mode = "chase";
      hole.searchContext = null;
      hole.detection = Math.max(
        hole.detection,
        0.72,
      );
      hole.lostSightTimer = 0;
      hole.searchTimer = 7.5;
      if (!hole.lastSeenPlayer) {
        hole.lastSeenPlayer = { x: state.player.x, y: state.player.y };
      }
      joe.alert = clamp(joe.alert + dt * (canSee ? 0.55 : 0.34), 0, 1);
      moveJoeToward(
        RCJoeNavigation.pursuit(joe.brain,joe,canSee,(a,b)=>!joeObstacleOnSegment(a,b,JOE_NAVIGATION_CLEARANCE)) || hole.lastSeenPlayer,
        34 + joe.alert * 9,
        dt,
      );
    } else if (joe.mode === "chase") {
      hole.lostSightTimer += dt;
      joe.alert = Math.max(0.22, joe.alert - dt * 0.06);
      if (hole.lastSeenPlayer) {
        moveJoeToward(hole.lastSeenPlayer, 30, dt);
      }
      if (hole.lostSightTimer >= 1.6) {
        joe.mode = "search";
        const lostKind=joe.brain.seen?.kind==='sound'?'sound':'sight';
        RCJoeNavigation.beginSearch(joe.brain,hole.lastSeenPlayer||joe,lostKind,hole.elapsed);
        hole.searchContext = {
          kind: lostKind==='sound'?"lost_sound":"lost_sightline",
          sourceId: null,
          sourceLabel:
            lostKind==='sound'?"LAST SOUND":"LAST SIGHTLINE",
          statusLead:
            lostKind==='sound'?"CHECKING LAST SOUND":"SWEEPING LAST SIGHTLINE",
          color: "#e8a55d",
          target: hole.lastSeenPlayer
            ? {
                ...hole.lastSeenPlayer,
              }
            : null,
          presentation:
            "latest_search_evidence_owns_status",
        };
        hole.trailTarget = null;
        hole.trailApproachTimer = 0;
        hole.detection = Math.min(
          hole.detection,
          0.42,
        );
        hole.searchTimer = 7.5;
        setHoleMessage(lostKind==='sound'?"CONTACT LOST — Joe is checking your last sound. Stay quiet.":"LINE OF SIGHT BROKEN — Stay crouched and quiet.", 2.7);
      }
    } else if (joe.mode === "search") {
      hole.searchTimer = Math.max(0, hole.searchTimer - dt);
      joe.alert = Math.max(0, joe.alert - dt * 0.075);
      hole.trailApproachTimer =
        Math.max(
          0,
          hole.trailApproachTimer - dt,
        );
      const approachingTrail =
        hole.trailTarget &&
        hole.trailApproachTimer > 0 &&
        worldDistance(
          joe,
          hole.trailTarget,
        ) > 3.8;
      if (approachingTrail) {
        moveJoeToward(
          hole.trailTarget,
          22 +
            joe.alert * 4,
          dt,
        );
      } else {
        hole.trailApproachTimer = 0;
        const center =
          joe.brain.searchEvidence?.point || hole.searchContext?.target || hole.lastSeenPlayer || {
            x: joe.x,
            y: joe.y,
          };
        const sweep=RCJoeNavigation.search(joe.brain,center,joe,dt,joeNavigationPointClear);
        if(sweep&&!sweep.hold)moveJoeToward(sweep.target,24,dt);
        else if(!sweep)hole.searchTimer=0;
      }
      if (hole.searchTimer <= 0) {
        joe.mode = "patrol";
        // Resume from the nearest patrol waypoint oriented toward remaining backlog, never the hidden player.
        RCJoeNavigation.forget(joe.brain);
        joe.patrolIndex=RCJoeNavigation.resumePatrol(joe.brain,JOE_PATROL_ROUTE,joe,joeNavigationPointClear,joeBacklogCourse());
        joe.patrolCustomTarget=null;
        joe.patrolPause=joe.brain.roam?.speed>=30?0.25:1.1;
        joe.routePath=[];joe.routeTarget=null;joe.repathTimer=0;
        hole.tensionDirector.reliefSeconds=Math.max(hole.tensionDirector.reliefSeconds,8);
        if(!hole.hasLineOfSight){showTacticalPayoff('recovery','JOE MOVED ON','RELOCATE WHILE THE COURSE IS QUIET');recordEngagement('search_escaped');}
        hole.searchContext = null;
        hole.lastSeenPlayer = null;
        hole.lostSightTimer = 0;
        hole.trailTarget = null;
        hole.trailApproachTimer = 0;
      }
    } else if (hole.suspicionTarget && hole.suspicionTarget.remaining > 0) {
      hole.suspicionTarget.remaining = Math.max(0, hole.suspicionTarget.remaining - dt);
      joe.mode = "investigate";
      joe.patrolCustomTarget = null;
      joe.alert = Math.max(joe.alert, 0.28);
      if (worldDistance(joe, hole.suspicionTarget) < 5.2) {
        const target = { x: hole.suspicionTarget.x, y: hole.suspicionTarget.y };
        const kind = hole.suspicionTarget.kind || "sound";
        hole.suspicionTarget = null;
        joe.mode = "search";
        RCJoeNavigation.beginSearch(joe.brain, target, kind, hole.elapsed);
        hole.searchContext = {
          kind: kind === "sight" ? "lost_sightline" : "lost_sound",
          sourceId: null,
          sourceLabel: kind === "sight" ? "GLIMPSE" : "FOOTSTEP",
          statusLead: kind === "sight" ? "CHECKING GLIMPSE" : "CHECKING SOUND",
          color: "#e8a55d",
          target,
          presentation: "latest_search_evidence_owns_status",
        };
        hole.searchTimer = 4.2;
      } else {
        moveJoeToward(hole.suspicionTarget, 26 + joe.alert * 6, dt);
        if (hole.suspicionTarget.remaining <= 0) hole.suspicionTarget = null;
      }
    } else if (
      verticalPassCreepActive()
    ) {
      const pressure =
        hole.verticalPassPressure;
      joe.mode = "investigate";
      moveJoeToward(
        pressure.target,
        18 +
          pressure.awareness * 20,
        dt,
      );
      joe.alert = Math.max(
        joe.alert,
        0.18 +
          pressure.awareness * 0.3,
      );
      if (
        worldDistance(
          joe,
          pressure.target,
        ) < 5.5 &&
        !actionableSight && !directSound
      ) {
        pressure.awareness =
          Math.max(
            0,
            pressure.awareness -
              dt * 0.28,
          );
      }
    } else {
      joe.mode = "patrol";
      joe.alert = Math.max(0, joe.alert - dt * 0.08);
      const patrolTarget =
        joe.patrolCustomTarget || JOE_PATROL_ROUTE[joe.patrolIndex];
      joe.patrolPause = Math.max(0, joe.patrolPause - dt);
      const waitPost = lyingInWaitPost();
      if (waitPost) {
        // Gone ahead: hustle to the ambush post near the remaining objective, pause briefly, then prowl.
        if (worldDistance(joe, waitPost) > DREAD.wait.reach) {
          const waitSpeed = Math.max(30, (joe.brain.roam?.speed || 20) * 1.12);
          joe.patrolSpeed = (joe.patrolSpeed ?? 18.5) + (waitSpeed - (joe.patrolSpeed ?? 18.5)) * (1 - Math.exp(-dt * 5.5));
          moveJoeToward(waitPost, joe.patrolSpeed, dt);
        }
      } else if (joe.patrolPause <= 0 && !(hole.engagement.experience.firstImpression.workRemaining>0 && !actionableSight && !directSound && !distractionActive && hole.detection<.12)) {
        const patrolStartX = joe.x, patrolStartY = joe.y;
        const cruise = joe.brain.roam.speed;
        const reachDist = joe.patrolCustomTarget ? 5.5 : 7.5;
        const desiredSpeed = cruise * lerp(.82, 1, clamp((worldDistance(joe, patrolTarget) - reachDist) / 9, 0, 1));
        joe.patrolSpeed = (joe.patrolSpeed ?? 18.5) + (desiredSpeed - (joe.patrolSpeed ?? 18.5)) * (1 - Math.exp(-dt * 5.5));
        moveJoeToward(patrolTarget, joe.patrolSpeed, dt);
        // Route retries can repeatedly return the same blocked approach. A
        // patrol may abandon that waypoint; pursuit still follows its evidence.
        const patrolMoved = Math.hypot((joe.x-patrolStartX)*.72,joe.y-patrolStartY);
        joe.patrolBlockedSeconds = patrolMoved > .001 ? 0 : (joe.patrolBlockedSeconds || 0) + dt;
        if (worldDistance(joe, patrolTarget) < reachDist) {
          joe.patrolBlockedSeconds = 0;
          const next = RCJoeNavigation.patrol(joe.brain, JOE_PATROL_ROUTE, joe.patrolIndex, joeNavigationPointClear, false, joeBacklogCourse(), joe);
          joe.patrolIndex = next.index;
          joe.patrolCustomTarget = next.customTarget || null;
          joe.patrolPause = next.pause;
          joe.routePath = []; joe.routeTarget = null; joe.repathTimer = 0;
        } else if (joe.patrolBlockedSeconds >= 2) {
          const next = RCJoeNavigation.patrol(joe.brain, JOE_PATROL_ROUTE, joe.patrolIndex, joeNavigationPointClear, true, joeBacklogCourse(), joe);
          joe.patrolIndex = next.index;
          joe.patrolCustomTarget = next.customTarget || null;
          joe.patrolBlockedSeconds = 0;
          joe.routePath = [];
          joe.routeTarget = null;
          joe.repathTimer = 0;
          joe.patrolPause = .25;
        }
      }
    }

    joe.x = clamp(joe.x, -COURSE_MAX_X, COURSE_MAX_X);
    joe.y = clamp(joe.y, 4, COURSE_LENGTH);
    const joeWet = wetStateAt(joe).active;
    const joeSand =
      sandStateAt(joe).active;
    if (joeWet) {
      hole.wetTrapSeconds += dt;
    }
    if (joeSand) {
      hole.sandTrapSeconds += dt;
    }
    if (
      joeSand &&
      !joe.sand
    ) {
      hole.sandTrapCount += 1;
      awardDeliveryBeat(
        "JOE BAITED INTO BUNKER",
        125,
      );
      sandTrapTriggered = true;
      joeEventBarkContext =
        "sand";
      addWorldEffect(
        "sand_churn",
        joe.x,
        joe.y,
        2.1,
      );
      if (!joeWet) {
        playSandChurnCue();
        pushThreatCaption(
          "MOWER CHURNS THROUGH SAND",
          joe,
          "mower",
          2.5,
          "sand_churn",
        );
      }
    }
    if (joeWet && !joe.wet) {
      joeEventBarkContext =
        "wet";
      hole.wetTrapCount += 1;
      hole.stateBanner =
        "MOWER BOGGED // MOVE WHILE JOE CLEARS THE DECK";
      hole.stateBannerTimer = 2.6;
      hole.stateBannerLockTimer = 2.6;
      setHoleMessage(
        "JOE HIT SOAKED TURF — his mower is dragging at 68% speed.",
        2.8,
      );
      addWorldEffect(
        "mower_sputter",
        joe.x,
        joe.y,
        2.1,
      );
      playMowerBogCue();
      pushThreatCaption(
        "MOWER COUGHS IN SOAKED TURF",
        joe,
        "mower",
        2.7,
        "mower_bog",
      );
    }
    joe.wet = joeWet;
    joe.sand = joeSand;
    if(!joe.driveCommanded)joe.driveSpeed=0;
    updateJoeMowerEffects(dt);
    if (joe.mode === "investigate" && hole.engagement.inspection && hole.distractionTimer > 0) {
      const target = hole.engagement.inspection;
      joe.effectHeading = Math.atan2(target.y - joe.y, target.x - joe.x) + Math.sin(hole.elapsed * 1.8) * 0.28;
    } else hole.engagement.inspection = null;
    recordJoeCut();
    joe.minimumObstacleClearance = Math.min(
      joe.minimumObstacleClearance,
      joeObstacleClearanceAt(joe),
    );
    if (
      previousMode !== "chase" &&
      joe.mode === "chase"
    ) {
      hole.chaseCount += 1;
      hole.chaseClosestDistance = playerDistance;
      hole.currentRiskPremium =
        riskPremiumForDistance(
          hole.chaseClosestDistance,
        );
      hole.riskAward = null;
    }
    if (joe.mode === "chase") {
      hole.pursuitSeconds += dt;
      hole.chaseClosestDistance = Math.min(
        hole.chaseClosestDistance,
        worldDistance(joe, state.player),
      );
      hole.currentRiskPremium =
        riskPremiumForDistance(
          hole.chaseClosestDistance,
        );
    }
    const brokeContact =
      previousMode === "chase" &&
      joe.mode === "search";
    if (brokeContact) {
      hole.tensionDirector
        .reliefSeconds =
        TENSION_DIRECTOR_RELIEF_SECONDS;
      hole.tensionDirector
        .pendingIntercept = null;
      hole.tensionDirector
        .beatTimer = Math.max(
          hole.tensionDirector
            .beatTimer,
          TENSION_DIRECTOR_RELIEF_SECONDS +
            2,
        );
      hole.chaseBreaks += 1;
      if (hole.chaseClosestDistance < 18) {
        hole.closeCalls += 1;
      }
      if (hole.chaseClosestDistance < 12) {
        hole.razorCuts += 1;
      }
      bankRiskPremium(
        hole.chaseClosestDistance,
      );
      if (
        hole.chaseClosestDistance <
        18
      ) {
        const secondWindDuration =
          hole.chaseClosestDistance <
          12
            ? SECOND_WIND_RAZOR_SECONDS
            : SECOND_WIND_CLOSE_SECONDS;
        hole.secondWindTimer =
          Math.max(
            hole.secondWindTimer,
            secondWindDuration,
          );
        hole.secondWindDuration =
          secondWindDuration;
        hole.secondWindActivations += 1;
      }
    }
    if (joe.mode !== previousMode) {
      announceJoeState(
        joe.mode,
        brokeContact
          ? "lost_contact"
          : joeEventBarkContext,
      );
      if (
        brokeContact &&
        hole.chaseClosestDistance < 18
      ) {
        hole.stateBanner =
          "CLOSE CALL // EXPOSURE SURVIVED";
        hole.stateBannerTimer = 2.1;
        setHoleMessage(
          "CLOSE CALL — Joe lost the line. Keep moving.",
          2.15,
        );
        playUiTone(430, 0.09, 0.028);
      }
      if (brokeContact) {
        const riskAward =
          hole.riskAward;
        const tierLabel =
          riskAward?.tier === "razor"
            ? "RAZOR CUT"
            : riskAward?.tier === "close"
              ? "CLOSE CUT"
              : "CONTACT BROKEN";
        hole.stateBanner =
          riskAward
            ? hole.secondWindTimer > 0
              ? `${tierLabel} // +${riskAward.amount} RISK // SECOND WIND`
              : `${tierLabel} // +${riskAward.amount} RISK PREMIUM`
            : hole.secondWindTimer > 0
              ? "CONTACT BROKEN // SECOND WIND"
              : "CONTACT BROKEN // PREMIUM CAP REACHED";
        hole.stateBannerTimer = 2.35;
        hole.stateBannerLockTimer = 2.35;
        if (
          hole.chaseClosestDistance < 12
        ) {
          setHoleMessage(
            "RAZOR CUT — premium banked. Second Wind is active.",
            2.35,
          );
        } else if (
          hole.secondWindTimer > 0
        ) {
          setHoleMessage(
            "CLOSE CUT — keep moving while Second Wind holds.",
            2.35,
          );
        }
        playRiskPremiumCue(
          riskAward?.tier || "break",
        );
      }
    } else if (
      joeEventBarkContext
    ) {
      triggerJoeBark(
        joe.mode,
        joeEventBarkContext,
      );
    }
    if (
      sandTrapTriggered &&
      !joeWet
    ) {
      hole.stateBanner =
        `MOWER IN SAND // +${BUNKER_TRAP_BONUS} TACTIC`;
      hole.stateBannerTimer = 2.6;
      hole.stateBannerLockTimer = 2.6;
      setHoleMessage(
        "JOE HIT BUNKER SAND — the deck is dragging at 76% speed.",
        2.8,
      );
    }
    if (
      hole.trailChain > 0 &&
      hole.trailChainTimer <= 0
    ) {
      resolveTrailChain();
    }
    if (brokeContact) {
      hole.chaseClosestDistance = Infinity;
    }
    if (joe.mode === "chase" || playerDistance < 42) {
      hole.lastKnownJoe = { x: joe.x, y: joe.y };
      hole.lastKnownJoeTimer = 4.5;
    }
    hole.previousJoeMode = joe.mode;
    if (hole.engagement.closeEscape.remaining <= 0 && worldDistance(joe, state.player) < 8.2 && !lineBlockerBetween(joe, state.player)) {
      const capturedDuringFiling =
        hole.escapeFiling.active;
      if (capturedDuringFiling) {
        hole.escapeFiling.active = false;
        hole.escapeFiling.capturedDuringFiling = true;
        hole.escapeFiling.lastInterruption =
          "CAPTURED";
      }
      hole.captureReview =
        createCaptureReview(
          capturedDuringFiling,
        );
      recordCapture(
        hole.captureReview,
      );
      hole.captureDialogue =
        selectJoeCaptureDialogue();
      joeVoice().say(hole.captureDialogue?.lines || []);
      state.resultIndex = (hole.rehearsalCheckpoint || hole.rehearsalOrigin) ? 1 : 0;
      state.keys.clear();
      clearTouchInputs(true);
      state.mode = "defeat";
      state.time = 0;
      armCourseCameraBeat("defeat");
      state.transitionAlpha = 0.6;
      state.status = "Caught by Joe.";
      setMotorLevel(0.14, 92);
      playCaptureCue();
    }
  }

  function joeObstacleOnSegment(start, end, padding = JOE_NAVIGATION_CLEARANCE) {
    let nearest = null;
    let nearestAmount = Infinity;
    const minimumX = Math.min(
      start.x,
      end.x,
    );
    const maximumX = Math.max(
      start.x,
      end.x,
    );
    const minimumY = Math.min(
      start.y,
      end.y,
    );
    const maximumY = Math.max(
      start.y,
      end.y,
    );

    for (let index = 0; index < COURSE_OBSTACLES.length; index += 1) {
      const obstacle = COURSE_OBSTACLES[index];
      if (!obstacle.blocks) {
        continue;
      }
      if (
        obstacle.kind === "station-plinth" &&
        (Math.hypot((start.x - obstacle.x) * 0.72, start.y - obstacle.y) < 4.2 ||
          Math.hypot((end.x - obstacle.x) * 0.72, end.y - obstacle.y) < 4.2)
      ) {
        continue;
      }
      const radiusX =
        (
          (obstacle.radiusX ??
            obstacle.radius ??
            0) +
          padding
        ) /
        0.72;
      const radiusY =
        (obstacle.radiusY ??
          obstacle.radius ??
          0) +
        padding;
      if (
        maximumX <
          obstacle.x - radiusX ||
        minimumX >
          obstacle.x + radiusX ||
        maximumY <
          obstacle.y - radiusY ||
        minimumY >
          obstacle.y + radiusY
      ) {
        continue;
      }
      const intersection =
        segmentObstacleIntersection(
          start,
          end,
          obstacle,
          padding,
        );

      // Joe may begin inside an old prototype collider. Let him move out,
      // but never let steering carry him deeper into it.
      if (
        intersection.startDistance < 1 &&
        intersection.endDistance >
          intersection.startDistance +
            0.000001 &&
        intersection.closestDistance >= intersection.startDistance - 0.000001
      ) {
        continue;
      }

      if (
        intersection.closestDistance <
          1 &&
        intersection.amount <
          nearestAmount
      ) {
        nearest = obstacle;
        nearestAmount =
          intersection.amount;
      }
    }

    return nearest;
  }

  function joeObstacleClearanceAt(point) {
    let clearance = Infinity;
    for (let index = 0; index < COURSE_OBSTACLES.length; index += 1) {
      const obstacle = COURSE_OBSTACLES[index];
      if (!obstacle.blocks) {
        continue;
      }
      clearance = Math.min(
        clearance,
        obstacleClearance(
          point,
          obstacle,
        ),
      );
    }
    return clearance;
  }

  function joeNavigationPointClear(point) {
    if (
      point.x < -112 ||
      point.x > 112 ||
      point.y < 4 ||
      point.y > COURSE_LENGTH
    ) {
      return false;
    }
    for (
      let index = 0;
      index < COURSE_OBSTACLES.length;
      index += 1
    ) {
      const obstacle =
        COURSE_OBSTACLES[index];
      if (!obstacle.blocks) {
        continue;
      }
      const radiusX =
        obstacle.radiusX ??
        obstacle.radius ??
        0;
      const radiusY =
        obstacle.radiusY ??
        obstacle.radius ??
        0;
      if (
        Math.abs(
          (point.x - obstacle.x) *
            0.72,
        ) >
          radiusX +
            JOE_NAVIGATION_CLEARANCE ||
        Math.abs(
          point.y - obstacle.y,
        ) >
          radiusY +
            JOE_NAVIGATION_CLEARANCE
      ) {
        continue;
      }
      if (
        obstacleNormalizedDistance(
          point,
          obstacle,
          JOE_NAVIGATION_CLEARANCE,
        ) < 1
      ) {
        return false;
      }
    }
    return true;
  }

  const JOE_NAVIGATION_X_COUNT =
    Math.floor(
      224 / JOE_NAVIGATION_GRID,
    ) + 1;
  const JOE_NAVIGATION_Y_COUNT =
    Math.floor(
      (COURSE_LENGTH - 4) /
        JOE_NAVIGATION_GRID,
    ) + 1;
  const JOE_NAVIGATION_CELL_COUNT =
    JOE_NAVIGATION_X_COUNT *
    JOE_NAVIGATION_Y_COUNT;
  const joeNavigationCellState =
    new Int8Array(
      JOE_NAVIGATION_CELL_COUNT,
    );
  joeNavigationCellState.fill(-1);
  const joeNavigationEdgeState =
    new Int8Array(
      JOE_NAVIGATION_CELL_COUNT *
        JOE_NAVIGATION_OFFSETS.length,
    );
  joeNavigationEdgeState.fill(-1);

  function joeNavigationCellId(
    xIndex,
    yIndex,
  ) {
    return (
      yIndex * JOE_NAVIGATION_X_COUNT +
      xIndex
    );
  }

  function joeNavigationCellPoint(cellId) {
    const xIndex =
      cellId % JOE_NAVIGATION_X_COUNT;
    const yIndex = Math.floor(
      cellId / JOE_NAVIGATION_X_COUNT,
    );
    return {
      x:
        -112 +
        xIndex * JOE_NAVIGATION_GRID,
      y:
        4 +
        yIndex * JOE_NAVIGATION_GRID,
    };
  }

  function joeNavigationCellClear(cellId) {
    const cached =
      joeNavigationCellState[cellId];
    if (cached >= 0) {
      return cached === 1;
    }
    const clear = joeNavigationPointClear(
      joeNavigationCellPoint(cellId),
    );
    joeNavigationCellState[cellId] =
      clear ? 1 : 0;
    return clear;
  }

  function joeNavigationEdgeClear(
    cellId,
    neighborId,
    directionIndex,
  ) {
    const cacheIndex =
      cellId *
        JOE_NAVIGATION_OFFSETS.length +
      directionIndex;
    const cached =
      joeNavigationEdgeState[cacheIndex];
    if (cached >= 0) {
      return cached === 1;
    }
    const clear = !joeObstacleOnSegment(
      joeNavigationCellPoint(cellId),
      joeNavigationCellPoint(neighborId),
    );
    const cacheValue = clear ? 1 : 0;
    joeNavigationEdgeState[cacheIndex] =
      cacheValue;
    const reverseIndex =
      neighborId *
        JOE_NAVIGATION_OFFSETS.length +
      JOE_NAVIGATION_REVERSE_OFFSET[
        directionIndex
      ];
    joeNavigationEdgeState[reverseIndex] =
      cacheValue;
    return clear;
  }

  function planJoeRoute(
    start,
    target,
    finalLegPadding = 0.8,
  ) {
    if (
      !joeObstacleOnSegment(
        start,
        target,
        finalLegPadding,
      )
    ) {
      return [
        {
          x: target.x,
          y: target.y,
        },
      ];
    }
    const open = [];
    const parents = new Int32Array(
      JOE_NAVIGATION_CELL_COUNT,
    );
    parents.fill(-2);
    const costs = new Float64Array(
      JOE_NAVIGATION_CELL_COUNT,
    );
    costs.fill(Infinity);
    const closed = new Uint8Array(
      JOE_NAVIGATION_CELL_COUNT,
    );
    const startXIndex = Math.round(
      (start.x + 112) /
        JOE_NAVIGATION_GRID,
    );
    const startYIndex = Math.round(
      (start.y - 4) /
        JOE_NAVIGATION_GRID,
    );
    const startCellRadius = Math.ceil(
      18 / JOE_NAVIGATION_GRID,
    );
    for (
      let yIndex = Math.max(
        0,
        startYIndex - startCellRadius,
      );
      yIndex <=
      Math.min(
        JOE_NAVIGATION_Y_COUNT - 1,
        startYIndex + startCellRadius,
      );
      yIndex += 1
    ) {
      for (
        let xIndex = Math.max(
          0,
          startXIndex - startCellRadius,
        );
        xIndex <=
        Math.min(
          JOE_NAVIGATION_X_COUNT - 1,
          startXIndex + startCellRadius,
        );
        xIndex += 1
      ) {
        const cellId =
          joeNavigationCellId(
            xIndex,
            yIndex,
          );
        if (
          !joeNavigationCellClear(cellId)
        ) {
          continue;
        }
        const point =
          joeNavigationCellPoint(cellId);
        const cost = worldDistance(
          start,
          point,
        );
        if (
          cost > 18 ||
          joeObstacleOnSegment(
            start,
            point,
          )
        ) {
          continue;
        }
        costs[cellId] = cost;
        parents[cellId] = -1;
        pushNavigationHeap(open, {
          id: cellId,
          cost,
          estimate:
            cost +
            worldDistance(
              point,
              target,
            ),
        });
      }
    }
    let iterations = 0;
    let goalCellId = -1;

    while (open.length > 0 && iterations < 3600) {
      iterations += 1;
      const current =
        popNavigationHeap(open);
      const currentId = current.id;
      if (
        closed[currentId] ||
        current.cost !== costs[currentId]
      ) {
        continue;
      }
      closed[currentId] = 1;
      const currentPoint =
        joeNavigationCellPoint(
          currentId,
        );
      if (
        worldDistance(currentPoint, target) <= 20 &&
        !joeObstacleOnSegment(
          currentPoint,
          target,
          finalLegPadding,
        )
      ) {
        goalCellId = currentId;
        break;
      }
      const currentX =
        currentId %
        JOE_NAVIGATION_X_COUNT;
      const currentY = Math.floor(
        currentId /
          JOE_NAVIGATION_X_COUNT,
      );
      for (
        let directionIndex = 0;
        directionIndex <
        JOE_NAVIGATION_OFFSETS.length;
        directionIndex += 1
      ) {
        const offset =
          JOE_NAVIGATION_OFFSETS[
            directionIndex
          ];
        const xIndex =
          currentX + offset[0];
        const yIndex =
          currentY + offset[1];
        if (
          xIndex < 0 ||
          xIndex >=
            JOE_NAVIGATION_X_COUNT ||
          yIndex < 0 ||
          yIndex >=
            JOE_NAVIGATION_Y_COUNT
        ) {
          continue;
        }
        const neighborId =
          joeNavigationCellId(
            xIndex,
            yIndex,
          );
        if (
          closed[neighborId] ||
          !joeNavigationCellClear(
            neighborId,
          ) ||
          !joeNavigationEdgeClear(
            currentId,
            neighborId,
            directionIndex,
          )
        ) {
          continue;
        }
        const point =
          joeNavigationCellPoint(
            neighborId,
          );
        const tentativeCost =
          costs[currentId] +
          worldDistance(
            currentPoint,
            point,
          );
        if (
          tentativeCost >=
          costs[neighborId]
        ) {
          continue;
        }
        parents[neighborId] =
          currentId;
        costs[neighborId] =
          tentativeCost;
        pushNavigationHeap(open, {
          id: neighborId,
          cost: tentativeCost,
          estimate:
            tentativeCost +
            worldDistance(
              point,
              target,
            ),
        });
      }
    }
    if (goalCellId < 0) {
      return [];
    }
    const route = [];
    let routeCellId = goalCellId;
    while (routeCellId >= 0) {
      route.push(
        joeNavigationCellPoint(
          routeCellId,
        ),
      );
      routeCellId =
        parents[routeCellId];
    }
    route.reverse();
    route.push({
      x: target.x,
      y: target.y,
    });
    const simplified = [];
    let anchor = start;
    let routeIndex = 0;
    while (routeIndex < route.length) {
      let furthest = routeIndex;
      for (
        let testIndex =
          route.length - 1;
        testIndex > routeIndex;
        testIndex -= 1
      ) {
        const finalLeg =
          testIndex ===
          route.length - 1;
        if (
          !joeObstacleOnSegment(
            anchor,
            route[testIndex],
            finalLeg
              ? finalLegPadding
              : JOE_NAVIGATION_CLEARANCE,
          )
        ) {
          furthest = testIndex;
          break;
        }
      }
      simplified.push(route[furthest]);
      anchor = route[furthest];
      routeIndex = furthest + 1;
    }
    return simplified;
  }

  function activePlayerGuidanceTarget(
    options = {},
  ) {
    const hole = state.hole;
    const breakaway =
      options.includeTacticalOverride ===
      false
        ? null
        : activeFieldActionBreakaway();
    if (breakaway) {
      return {
        id: breakaway.id,
        label:
          `${breakaway.label} ROUTE`,
        shortLabel:
          breakaway.shortLabel,
        color: breakaway.color,
        target:
          breakaway.target,
        selectionReason:
          breakaway.reached
            ? "field_signal_hold_override"
            : "field_signal_breakaway_override",
        nearestCandidateId:
          breakaway.id,
        nearestCandidateDistance:
          breakaway.distance,
        incumbentId:
          hole.navigationGuide
            .targetId,
        incumbentDistance:
          breakaway.distance,
        challengerAdvantageMeters:
          0,
        switchThresholdMeters:
          0,
      };
    }
    const key = activeKeyPoint();
    const sprinkler =
      activeSprinklerPoint();
    const choices = [];
    const requiredAction =
      nextNightOrderAction();
    const preparingExit = shouldPrepareExit();
    const drainRouteCommitted = hole.rebuild.preferredExit === "drain" || (hole.rebuild.preferredExit !== "shed" && hole.drainUnlocked && !hole.keyCollected);
    const shedRouteCommitted = hole.rebuild.preferredExit === "shed" || (hole.rebuild.preferredExit !== "drain" && hole.keyCollected && !hole.drainUnlocked);
    if (requiredAction && !preparingExit) {
      choices.push({
        id: requiredAction.id,
        label: `${requiredAction.code} ROUTE`,
        shortLabel:
          requiredAction.shortLabel,
        color:
          requiredAction.color,
        target: requiredAction,
      });
    }
    if (
      (!requiredAction || preparingExit) &&
      !hole.keyCollected &&
      !drainRouteCommitted
    ) {
      choices.push({
        id: "shed-key",
        label: "SHED KEY ROUTE",
        shortLabel: "SHED KEY",
        color: "#e7bd58",
        target: key,
      });
    }
    if (
      (!requiredAction || preparingExit) &&
      !hole.sprinklerUsed &&
      !shedRouteCommitted
    ) {
      choices.push({
        id: "sprinkler",
        label: "DRAIN VALVE ROUTE",
        shortLabel: "DRAIN VALVE",
        color: "#6fc4b5",
        target: sprinkler,
      });
    }
    if (
      !requiredAction &&
      hole.keyCollected && !drainRouteCommitted
    ) {
      choices.push({
        id: "maintenance-shed",
        label: "SHED EXIT ROUTE",
        shortLabel: "SHED EXIT",
        color: "#d8b46b",
        target: SHED_EXIT,
      });
    }
    if (
      !requiredAction &&
      hole.drainUnlocked && !shedRouteCommitted
    ) {
      choices.push({
        id: "drain-exit",
        label: "DRAIN EXIT ROUTE",
        shortLabel: "DRAIN EXIT",
        color: "#73c9aa",
        target: DRAIN_EXIT,
      });
    }
    if (choices.length === 0) {
      return null;
    }
    // During preparation, include the onward journey to the next check.
    // Choosing only the closest pickup can send the player back to the tee
    // even when the key lies along the route ahead. An item already in reach
    // takes priority so the visible Use prompt agrees with the route.
    const choiceCost = (choice) => {
      const distance = worldDistance(state.player, choice.target);
      return preparingExit && distance > choice.target.radius
        ? distance + worldDistance(choice.target, requiredAction)
        : distance;
    };
    choices.sort((a, b) => choiceCost(a) - choiceCost(b));
    const nearest = choices[0];
    const incumbent =
      choices.find(
        (choice) =>
          choice.id ===
          hole.navigationGuide.targetId,
      ) || null;
    const nearestDistance =
      worldDistance(
        state.player,
        nearest.target,
      );
    const incumbentDistance =
      incumbent
        ? worldDistance(
            state.player,
            incumbent.target,
          )
        : nearestDistance;
    const challengerAdvantageMeters =
      incumbent &&
      incumbent.id !== nearest.id
        ? Math.max(
            0,
            choiceCost(incumbent) -
              choiceCost(nearest),
          )
        : 0;
    const retainIncumbent =
      incumbent &&
      incumbent.id !== nearest.id &&
      challengerAdvantageMeters <
        NAVIGATION_TARGET_SWITCH_ADVANTAGE_METERS;
    const selected =
      retainIncumbent
        ? incumbent
        : nearest;
    const selectionReason =
      retainIncumbent
        ? "held_by_commitment_margin"
        : incumbent &&
            incumbent.id === nearest.id
          ? "current_is_nearest"
          : incumbent
            ? "switched_for_clear_advantage"
            : hole.navigationGuide
                  .targetId
              ? "incumbent_completed"
              : "nearest_available";
    return {
      ...selected,
      selectionMetric: preparingExit
        ? "pickup_plus_onward_distance_with_in_reach_priority"
        : "direct_distance",
      selectionReason,
      nearestCandidateId:
        nearest.id,
      nearestCandidateDistance:
        nearestDistance,
      incumbentId:
        incumbent?.id || null,
      incumbentDistance,
      challengerAdvantageMeters,
      switchThresholdMeters:
        NAVIGATION_TARGET_SWITCH_ADVANTAGE_METERS,
    };
  }

  function objectiveApproachCandidates(
    target,
    origin,
  ) {
    const candidates = [];
    const baseAngle = Math.atan2(
      origin.y - target.y,
      origin.x - target.x,
    );
    const angleOffsets = [
      0,
      -Math.PI / 6,
      Math.PI / 6,
      -Math.PI / 3,
      Math.PI / 3,
      -Math.PI / 2,
      Math.PI / 2,
      Math.PI,
    ];
    const approachRadius = Math.max(
      3,
      target.radius - 1.6,
    );
    for (
      let ringIndex = 0;
      ringIndex < 2;
      ringIndex += 1
    ) {
      const ringRadius =
        approachRadius *
        (ringIndex === 0 ? 1 : 0.62);
      for (
        let angleIndex = 0;
        angleIndex < angleOffsets.length;
        angleIndex += 1
      ) {
        const angle =
          baseAngle +
          angleOffsets[angleIndex];
        const point = {
          x: clamp(
            target.x +
              Math.cos(angle) *
                ringRadius,
            -COURSE_MAX_X +
              PLAYER_COLLISION_RADIUS,
            COURSE_MAX_X -
              PLAYER_COLLISION_RADIUS,
          ),
          y: clamp(
            target.y +
              Math.sin(angle) *
                ringRadius,
            COURSE_MIN_Y +
              PLAYER_COLLISION_RADIUS,
            COURSE_LENGTH -
              PLAYER_COLLISION_RADIUS,
          ),
        };
        if (
          obstacleAtPosition(
            point.x,
            point.y,
          )
        ) {
          continue;
        }
        const clearance =
          nearestObstacleClearance(
            point,
          ) -
          PLAYER_COLLISION_RADIUS;
        candidates.push({
          point,
          clearance,
          score:
            worldDistance(
              origin,
              point,
            ) -
            Math.min(
              12,
              Math.max(0, clearance),
            ) *
              0.28,
        });
      }
    }
    candidates.sort(
      (a, b) => a.score - b.score,
    );
    return candidates;
  }

  function planObjectiveApproach(
    target,
    origin,
  ) {
    const candidates =
      objectiveApproachCandidates(
        target,
        origin,
      );
    const maximumAttempts = Math.min(
      6,
      candidates.length,
    );
    for (
      let index = 0;
      index < maximumAttempts;
      index += 1
    ) {
      const candidate =
        candidates[index];
      const path = planJoeRoute(
        origin,
        candidate.point,
        PLAYER_COLLISION_RADIUS,
      );
      if (path.length > 0) {
        return {
          point: candidate.point,
          clearance:
            candidate.clearance,
          path,
        };
      }
    }
    return {
      point: {
        x: target.x,
        y: target.y,
      },
      clearance:
        nearestObstacleClearance(
          target,
        ) -
        PLAYER_COLLISION_RADIUS,
      path: [],
    };
  }

  function guidanceDirection(
    waypoint,
  ) {
    if (!waypoint) {
      return "STRAIGHT";
    }
    const relative = cameraRelativePoint(waypoint);
    const deltaX = relative.x;
    const deltaY = relative.y;
    if (deltaY < -6) {
      return "TURN BACK";
    }
    if (deltaX < -7) {
      return "BEAR LEFT";
    }
    if (deltaX > 7) {
      return "BEAR RIGHT";
    }
    return "STRAIGHT AHEAD";
  }

  function effectiveGuidanceDirection() {
    if (Math.abs(cameraYaw()) > 0.001) {
      const guide = state.hole.navigationGuide;
      const target = guide.collisionRecovery || activeFootingNavigationOverride()?.target;
      if (target) return guidanceDirection(target);
    }
    if (
      state.hole.blockedTimer > 0 &&
      state.hole.blockedEscape
    ) {
      if (
        state.hole.blockedEscape.includes(
          "LEFT",
        )
      ) {
        return "BEAR LEFT";
      }
      if (
        state.hole.blockedEscape.includes(
          "RIGHT",
        )
      ) {
        return "BEAR RIGHT";
      }
      if (
        state.hole.blockedEscape.includes(
          "BACK",
        )
      ) {
        return "TURN BACK";
      }
      return "STRAIGHT AHEAD";
    }
    const footingOverride =
      activeFootingNavigationOverride();
    if (footingOverride) {
      return footingOverride.direction;
    }
    return (
      state.hole.navigationGuide
        .direction ||
      "STRAIGHT AHEAD"
    );
  }

  /**
   * Converts the authoritative collision correction into a temporary route
   * node. This keeps the world ribbon, ground reflectors, and bearing panel
   * aligned with the contact card instead of continuing to point through the
   * obstacle the player is actively touching.
   */
  function collisionRecoveryWaypoint() {
    if (
      !collisionContactActivelyRefreshed() ||
      !state.hole.blockedEscape
    ) {
      return null;
    }
    const instruction =
      state.hole.blockedEscape;
    const directions = [];
    if (instruction.includes("LEFT")) {
      directions.push({
        direction: "LEFT",
        x: -1,
        y: 0,
      });
    }
    if (instruction.includes("RIGHT")) {
      directions.push({
        direction: "RIGHT",
        x: 1,
        y: 0,
      });
    }
    if (instruction.includes("BACK")) {
      directions.push({
        direction: "BACK",
        x: 0,
        y: -1,
      });
    }
    if (instruction.includes("FORWARD")) {
      directions.push({
        direction: "FORWARD",
        x: 0,
        y: 1,
      });
    }
    const distances = [9, 13, 17];
    for (
      let directionIndex = 0;
      directionIndex <
        directions.length;
      directionIndex += 1
    ) {
      const direction =
        directions[directionIndex];
      for (
        let distanceIndex = 0;
        distanceIndex <
          distances.length;
        distanceIndex += 1
      ) {
        const distance =
          distances[distanceIndex];
        const point = {
          x: clamp(
            state.player.x +
              direction.x * distance,
            -COURSE_MAX_X +
              NAVIGATION_COLLISION_RECOVERY_BOUNDARY_GUTTER,
            COURSE_MAX_X -
              NAVIGATION_COLLISION_RECOVERY_BOUNDARY_GUTTER,
          ),
          y: clamp(
            state.player.y +
              direction.y * distance,
            COURSE_MIN_Y +
              NAVIGATION_COLLISION_RECOVERY_BOUNDARY_GUTTER,
            COURSE_LENGTH -
              NAVIGATION_COLLISION_RECOVERY_BOUNDARY_GUTTER,
          ),
        };
        if (
          !obstacleAtPosition(
            point.x,
            point.y,
          )
        ) {
          return {
            ...point,
            direction:
              direction.direction,
            distance,
            obstacleId:
              state.hole
                .blockedObstacle,
          };
        }
      }
    }
    return null;
  }

  function rearNavigationCueState() {
    if (activeFootingNavigationOverride() || state.hole?.navigationGuide?.collisionRecovery) return null;
    const guide =
      state.hole?.navigationGuide;
    if (
      !guide?.target ||
      effectiveGuidanceDirection() !==
        "TURN BACK"
    ) {
      return null;
    }
    const waypoint =
      guide.path[0] ||
      guide.target;
    const deltaX = cameraRelativePoint(waypoint).x;
    return {
      side:
        deltaX < -4
          ? "left"
          : deltaX > 4
            ? "right"
            : "center",
      targetLabel:
        guide.targetLabel,
      distance:
        guide.distance,
      color:
        guide.targetColor,
    };
  }

  function rearNavigationCueVisible(
    cue = rearNavigationCueState(),
  ) {
    return Boolean(
      cue &&
      !state.hole.tutorialVisible &&
      !state.hole.ballAim.active &&
      !state.hole.escapeFiling.active &&
      !(
        state.hole.lookBack?.amount >
        0.35
      ),
    );
  }

  function updatePlayerNavigationGuide(
    dt,
  ) {
    const guide =
      state.hole.navigationGuide;
    const definition =
      activePlayerGuidanceTarget();
    if (!definition) {
      guide.targetId = null;
      guide.target = null;
      guide.approach = null;
      guide.path = [];
      guide.selectionReason =
        "no_available_target";
      guide.nearestCandidateId = null;
      guide.incumbentId = null;
      guide.challengerAdvantageMeters =
        0;
      guide.collisionRecovery = null;
      guide.collisionRecoveryExpiresAt =
        0;
      return;
    }
    guide.selectionReason =
      definition.selectionReason;
    guide.selectionMetric = definition.selectionMetric || "tactical_override";
    guide.nearestCandidateId =
      definition.nearestCandidateId;
    guide.nearestCandidateDistance =
      definition.nearestCandidateDistance;
    guide.incumbentId =
      definition.incumbentId;
    guide.incumbentDistance =
      definition.incumbentDistance;
    guide.challengerAdvantageMeters =
      definition.challengerAdvantageMeters;
    guide.switchThresholdMeters =
      definition.switchThresholdMeters;
    const targetDistance =
      worldDistance(
        state.player,
        definition.target,
      );
    if (
      targetDistance <
      definition.target.radius
    ) {
      guide.targetId = definition.id;
      guide.targetLabel =
        definition.shortLabel;
      guide.targetColor =
        definition.color;
      guide.target = {
        x: definition.target.x,
        y: definition.target.y,
        radius:
          definition.target.radius,
      };
      guide.approach = {
        x: state.player.x,
        y: state.player.y,
        clearance:
          nearestObstacleClearance(
            state.player,
          ) -
          PLAYER_COLLISION_RADIUS,
      };
      guide.path = [];
      guide.distance = targetDistance;
      guide.direction = definition.id === "maintenance-shed"
        ? "FILE RELEASE"
        : "STRAIGHT";
      guide.collisionRecovery = null;
      guide.collisionRecoveryExpiresAt =
        0;
      return;
    }
    guide.refreshTimer = Math.max(
      0,
      guide.refreshTimer - dt,
    );
    const targetChanged =
      guide.targetId !== definition.id;
    const playerMoved =
      Math.hypot(
        state.player.x -
          guide.lastPlayerX,
        state.player.y -
          guide.lastPlayerY,
      ) > 5.5;
    if (
      targetChanged ||
      playerMoved ||
      guide.refreshTimer <= 0
    ) {
      const approach =
        planObjectiveApproach(
          definition.target,
          state.player,
        );
      const path = approach.path;
      guide.targetId =
        definition.id;
      guide.targetLabel =
        definition.shortLabel;
      guide.targetColor =
        definition.color;
      guide.target = {
        x: definition.target.x,
        y: definition.target.y,
        radius:
          definition.target.radius,
      };
      guide.approach = {
        x: approach.point.x,
        y: approach.point.y,
        clearance:
          approach.clearance,
      };
      guide.path =
        path.length > 0
          ? path
          : [
              {
                x: approach.point.x,
                y: approach.point.y,
              },
            ];
      guide.lastPlayerX =
        state.player.x;
      guide.lastPlayerY =
        state.player.y;
      guide.refreshTimer = 0.85;
    }
    while (
      guide.path.length > 1 &&
      worldDistance(
        state.player,
        guide.path[0],
      ) < 6
    ) {
      guide.path.shift();
    }
    const contactRecovery =
      collisionRecoveryWaypoint();
    let collisionRecovery =
      contactRecovery;
    if (contactRecovery) {
      const recoveryChanged =
        !guide.collisionRecovery ||
        guide.collisionRecovery
          .obstacleId !==
          contactRecovery.obstacleId ||
        guide.collisionRecovery
          .direction !==
          contactRecovery.direction;
      if (recoveryChanged) {
        guide.collisionRecoveries += 1;
      }
      const retainedRecovery =
        !recoveryChanged &&
        guide.collisionRecovery &&
        worldDistance(
          state.player,
          guide.collisionRecovery,
        ) >
          NAVIGATION_COLLISION_RECOVERY_REACHED_DISTANCE &&
        !obstacleAtPosition(
          guide.collisionRecovery.x,
          guide.collisionRecovery.y,
        )
          ? guide.collisionRecovery
          : contactRecovery;
      collisionRecovery = {
        ...retainedRecovery,
        phase: "contact",
        remainingDistance:
          worldDistance(
            state.player,
            retainedRecovery,
          ),
      };
      guide.collisionRecovery =
        collisionRecovery;
      guide.collisionRecoveryExpiresAt =
        state.time +
        NAVIGATION_COLLISION_RECOVERY_HOLD_SECONDS;
    }
    else if (guide.collisionRecovery) {
      const remainingDistance =
        worldDistance(
          state.player,
          guide.collisionRecovery,
        );
      const recoveryTargetBlocked =
        obstacleAtPosition(
          guide.collisionRecovery.x,
          guide.collisionRecovery.y,
        );
      const followThroughActive =
        remainingDistance >
          NAVIGATION_COLLISION_RECOVERY_REACHED_DISTANCE &&
        state.time <
          guide.collisionRecoveryExpiresAt &&
        !recoveryTargetBlocked;
      if (followThroughActive) {
        collisionRecovery = {
          ...guide.collisionRecovery,
          phase:
            "clearance_followthrough",
          remainingDistance,
        };
        guide.collisionRecovery =
          collisionRecovery;
      }
      else {
        guide.collisionRecovery = null;
        guide.collisionRecoveryExpiresAt =
          0;
        guide.refreshTimer = 0;
        guide.lastPlayerX = Infinity;
        guide.lastPlayerY = Infinity;
      }
    }
    if (collisionRecovery) {
      guide.path = [
        {
          x: collisionRecovery.x,
          y: collisionRecovery.y,
        },
      ];
      guide.direction =
        guidanceDirection(
          collisionRecovery,
        );
      guide.selectionReason =
        "collision_escape_override";
      guide.refreshTimer = 0;
    }
    guide.distance = targetDistance;
    if (!collisionRecovery) {
      guide.direction =
        guidanceDirection(
          guide.path[0] ||
            definition.target,
        );
    }
  }

  function joeVisibleInCourseView() {
    const point = worldToScreen(
      state.hole.joe.x,
      state.hole.joe.y,
    );
    return (
      point.visible &&
      point.x > -110 &&
      point.x < WIDTH + 110
    );
  }

  function tensionDirectorInterceptPoint() {
    // Choose an authored patrol destination weighted by Joe's known backlog, never an unseen player position.
    const hole=state.hole,joe=hole.joe,brain=ensureJoeBrain(hole);
    const choice=RCJoeNavigation.chooseIntercept(brain,JOE_PATROL_ROUTE,joe,joeNavigationPointClear,joeBacklogCourse());
    if(!choice)return null;
    return {index:choice.index,point:{...choice.point},clearance:joeObstacleClearanceAt(choice.point),score:choice.score,lurkFocus:choice.lurkFocus||null};
  }

  function cancelTensionIntercept(
    reason,
  ) {
    const director =
      state.hole.tensionDirector;
    if (!director.pendingIntercept) {
      return;
    }
    director.pendingIntercept = null;
    director.cancelledIntercepts += 1;
    director.lastBeat =
      `intercept_cancelled_${reason}`;
    director.lastBeatSeconds = 0;
    director.beatTimer = Math.max(
      director.beatTimer,
      6.5,
    );
    if (
      reason === "player_advanced"
    ) {
      director.reliefSeconds =
        Math.max(
          director.reliefSeconds,
          3.5,
        );
      director.pressure = Math.min(
        director.pressure,
        0.32,
      );
    }
  }

  function stageTensionIntercept(
    candidate,
  ) {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    director.pendingIntercept = {
      x: candidate.point.x,
      y: candidate.point.y,
      patrolIndex: candidate.index,
      lurkFocus: candidate.lurkFocus || null,
      clearance:
        candidate.clearance,
      seconds:
        TENSION_DIRECTOR_WARNING_SECONDS,
    };
    director.warningCount += 1;
    director.lastInterceptZone =
      hole.zoneIndex;
    director.lastBeat =
      "service_gate_warning";
    director.lastBeatSeconds = 0;
    director.cooldownSeconds =
      11.5 +
      hole.zoneIndex * 0.55;
    director.beatTimer =
      10.5;
    director.pressure = Math.max(
      director.pressure,
      0.48,
    );
    hole.dreadTimer = Math.max(
      hole.dreadTimer,
      TENSION_DIRECTOR_WARNING_SECONDS +
        0.8,
    );
    hole.detectionPulse = Math.max(
      hole.detectionPulse,
      0.32,
    );
    hole.stateBanner =
      "PATROL CHANGE // LISTEN FOR THE MOWER";
    hole.stateBannerTimer = 2.7;
    hole.stateBannerLockTimer =
      Math.max(
        hole.stateBannerLockTimer,
        2.7,
      );
    setHoleMessage(
      "Joe is changing his patrol route. Watch the crossing before committing.",
      3.2,
    );
    stageEnvironmentalOmen("birds_scatter", TENSION_DIRECTOR_WARNING_SECONDS);
    pushThreatCaption(
      "MOWER CHANGES DIRECTION",
      hole.joe,
      "danger",
      2.6,
      "director_warning",
    );
    playThreatCue("investigate");
    // A truthful omen gets the warning window to itself.
    reserveSuspenseAccent("patrol_warning", TENSION_DIRECTOR_WARNING_SECONDS + 5);
    setTensionPhase("warning");
  }

  function executeTensionIntercept() {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    const intercept =
      director.pendingIntercept;
    if (!intercept) {
      return false;
    }
    if (
      joeVisibleInCourseView() ||
      hole.joe.mode === "chase" ||
      hole.escapeFiling.active
    ) {
      cancelTensionIntercept(
        "player_advanced",
      );
      return false;
    }
    const joe = hole.joe;
    // Follow the planned route through ordinary collision-aware movement.
    if (Number.isInteger(intercept.patrolIndex)) joe.patrolIndex = intercept.patrolIndex;
    joe.patrolCustomTarget = null;
    joe.mode = "investigate";
    joe.alert = Math.max(
      joe.alert,
      0.28,
    );
    joe.routePath = [];
    joe.routeTarget = null;
    joe.routeObstacle = null;
    joe.repathTimer = 0;
    joe.patrolPause = 0;
    joe.stuckTimer = 0;
    joe.lastCutPoint = {
      x: joe.x,
      y: joe.y,
    };
    joe.effectLastX = joe.x;
    joe.effectLastY = joe.y;
    joe.effectSpeed = 0;
    hole.distraction = {x:intercept.x,y:intercept.y,kind:"patrol_reposition"};
    hole.distractionTimer = Math.min(18,worldDistance(joe,intercept)/28+2);
    hole.lastSeenPlayer = null;
    hole.lastKnownJoe = {
      x: joe.x,
      y: joe.y,
    };
    hole.lastKnownJoeTimer = 5;
    director.pendingIntercept = null;
    director.interceptCount += 1;
    hole.predatorTactics
      .interceptsObserved += 1;
    director.lastBeat =
      "joe_intercept";
    director.lastBeatSeconds = 0;
    director.quietSeconds = 0;
    director.pressure = Math.max(
      director.pressure,
      0.62,
    );
    hole.detectionPulse = Math.max(
      hole.detectionPulse,
      0.58,
    );
    triggerJoeBark(
      "investigate",
      "director",
    );
    playThreatCue(
      "investigate",
    );
    reserveSuspenseAccent("patrol_approach", 6);
    setTensionPhase("approach");
    hole.stateBanner =
      "ROUTE CHANGED // JOE IS ON THE MOVE";
    hole.stateBannerTimer = 2.8;
    hole.stateBannerLockTimer =
      Math.max(
        hole.stateBannerLockTimer,
        2.8,
      );
    setHoleMessage(
      "Joe is walking another patrol route. Listen before crossing.",
      3.2,
    );
    addWorldEffect(
      "mower_sputter",
      joe.x,
      joe.y,
      2.1,
    );
    return true;
  }

  function setTensionPhase(phase) {
    const director =
      state.hole.tensionDirector;
    if (director.phase === phase) {
      return;
    }
    director.phase = phase;
    director.phaseSeconds = 0;
    director.phaseChanges += 1;
  }

  // Cosmetic suspense shares a budget; real perception and navigation never do.
  function suspenseProtected() {
    const h = state.hole;
    return h.tutorialVisible || h.mapOpen || h.ballAim.active || h.ballFlight ||
      h.quietLog || h.statusRequest?.active || h.escapeFiling.active ||
      h.escapeFiling.sealing || h.rebuild.lab === "calibration";
  }

  function reserveSuspenseAccent(kind, seconds = 8) {
    const d = state.hole.tensionDirector;
    d.lastAccent = kind;
    d.accentCooldown = Math.max(d.accentCooldown, seconds);
  }

  function ghostOwnsSuspenseBeat(){
    return state.apparitions && spatialViewEnabled() && !suspenseProtected() &&
      ["warning","encounter"].includes(window.RCScene3D?.encounterPhase?.());
  }

  function canScheduleSuspenseAccent() {
    const h = state.hole, d = h.tensionDirector;
    return !suspenseProtected() && !h.engagement.experience.coverRest?.active && d.reliefSeconds <= 0 && d.accentCooldown <= 0 &&
      !d.pendingIntercept && !d.silentStalk && !d.coverAudit && !d.encounterActive &&
      h.joe.mode === "patrol" && h.detection <= .2 &&
      worldDistance(h.joe, state.player) >= 78;
  }

  function updateEncounterRecovery(dt, joeDistance) {
    const h = state.hole, d = h.tensionDirector;
    const contact = h.joe.mode === "chase" || h.joe.mode === "search" || h.detection > .5;
    if (contact) {
      d.encounterActive = true;
      d.contactClearSeconds = 0;
    }
    if (!d.encounterActive) return;
    d.encounterSeconds += dt;
    // A brief sight break is not an escape. Require settled evidence and space.
    if (contact || h.joe.mode !== "patrol" || h.detection > .12 || joeDistance < 90) {
      d.contactClearSeconds = 0;
      return;
    }
    d.contactClearSeconds += dt;
    if (d.contactClearSeconds < 3) return;
    const relief = clamp(9 + d.encounterSeconds * .12, 9, 14);
    d.reliefSeconds = Math.max(d.reliefSeconds, relief);
    d.beatTimer = Math.max(d.beatTimer, 5);
    d.quietSeconds = 0;
    d.recoveries++;
    d.lastRecovery = { elapsed: h.elapsed, duration: relief, encounterSeconds: d.encounterSeconds };
    d.encounterActive = false;
    d.encounterSeconds = d.contactClearSeconds = 0;
    cancelTensionIntercept("escaped");
    d.omen = null;
    d.rearSighting = null;
    h.horrorDirector.manifestation = h.horrorDirector.visualFlash = null;
    reserveSuspenseAccent("earned_recovery", relief + 4);
  }

  function tensionOmenType() {
    const hole = state.hole;
    const sequence = [
      "grass_line",
      "birds_scatter",
      "fog_wake",
      "grass_line",
    ];
    return sequence[
      (
        hole.tensionDirector
          .omenCount +
        hole.zoneIndex
      ) % sequence.length
    ];
  }

  function stageEnvironmentalOmen(
    type = null,
    duration = TENSION_OMEN_SECONDS,
  ) {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    const dx =
      hole.joe.x - state.player.x;
    const dy =
      hole.joe.y - state.player.y;
    const distance = Math.max(
      0.01,
      Math.hypot(dx, dy),
    );
    const seed =
      director.omenCount * 71 +
      hole.zoneIndex * 31 +
      Math.floor(state.player.y);
    const reach = clamp(
      distance * 0.42,
      24,
      56,
    );
    const side =
      hash(seed + 17) < 0.5
        ? -1
        : 1;
    const lateralJitter =
      side *
      (8 + hash(seed + 29) * 11);
    director.omen = {
      type: type || tensionOmenType(),
      x: clamp(
        state.player.x +
          dx / distance * reach -
          dy / distance *
            lateralJitter,
        -COURSE_MAX_X + 7,
        COURSE_MAX_X - 7,
      ),
      y: clamp(
        state.player.y +
          dy / distance * reach +
          dx / distance *
            lateralJitter,
        COURSE_MIN_Y + 6,
        COURSE_LENGTH - 8,
      ),
      side,
      seed,
      seconds: duration,
      duration,
    };
    // Preserve the directional warning in the lifeless green without
    // contradicting its deliberately absent wildlife.
    if(director.omen.type==='birds_scatter'&&courseSoundscape(state.player.y).nature===0)director.omen.type='fog_wake';
    director.omenCount += 1;
    const labels = {
      grass_line:
        "GRASS FOLDS TOWARD THE MOWER",
      birds_scatter:
        "BIRDS BREAK FROM THE TREE LINE",
      fog_wake:
        "SOMETHING PARTS THE GROUND FOG",
    };
    pushThreatCaption(
      labels[director.omen.type],
      director.omen,
      "world",
      Math.min(2.5, duration),
      "tension_omen",
    );
  }

  function stageSilentStalk() {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    if (director.silentStalk || hole.engagement.experience.coverRest?.active) {
      return false;
    }
    const seed =
      director.silentStalkCount * 83 +
      hole.zoneIndex * 37 +
      Math.floor(state.player.y);
    director.silentStalk = {
      phase: "warning",
      seconds:
        SILENT_STALK_WARNING_SECONDS,
      duration:
        SILENT_STALK_WARNING_SECONDS,
      seed,
    };
    director.silentStalkCount += 1;
    director.silentStalkCooldownSeconds =
      SILENT_STALK_COOLDOWN_SECONDS;
    director.lastBeat =
      "mower_cough_warning";
    director.lastBeatSeconds = 0;
    reserveSuspenseAccent("engine_cough", SILENT_STALK_WARNING_SECONDS + SILENT_STALK_MAX_SECONDS + 5);
    director.beatTimer = Math.max(
      director.beatTimer,
      SILENT_STALK_WARNING_SECONDS +
        SILENT_STALK_MAX_SECONDS +
        4,
    );
    director.pressure = Math.max(
      director.pressure,
      0.5,
    );
    hole.dreadTimer = Math.max(
      hole.dreadTimer,
      3.8,
    );
    hole.stateBanner =
      "MOWER COUGHS // ENGINE LOSING POWER";
    hole.stateBannerTimer = 2.2;
    hole.stateBannerLockTimer = Math.max(
      hole.stateBannerLockTimer,
      2.2,
    );
    setHoleMessage(
      "THE ENGINE STUTTERS — mark Joe's direction before the course goes quiet.",
      3,
    );
    stageEnvironmentalOmen(
      "grass_line",
      SILENT_STALK_WARNING_SECONDS +
        SILENT_STALK_MAX_SECONDS,
    );
    playNoiseBurst(
      0.28,
      0.022,
      460,
      "bandpass",
      clamp(
        (hole.joe.x -
          state.player.x) /
          72,
        -0.8,
        0.8,
      ),
      0,
      env.dangerBusGain,
    );
    return true;
  }

  function restartSilentStalk(
    reason = "completed",
  ) {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    if (!director.silentStalk) {
      return;
    }
    director.silentStalk = null;
    director.lastBeat =
      reason === "threat_contact"
        ? "mower_restart_on_contact"
        : "mower_restart_ahead";
    director.lastBeatSeconds = 0;
    director.reliefSeconds = Math.max(
      director.reliefSeconds,
      reason === "threat_contact"
        ? 0.8
        : 1.8,
    );
    director.beatTimer = Math.max(
      director.beatTimer,
      7.5,
    );
    hole.detectionPulse = Math.max(
      hole.detectionPulse,
      0.28,
    );
    addWorldEffect(
      "mower_sputter",
      hole.joe.x,
      hole.joe.y,
      1.8,
    );
    playThreatCue(
      reason === "threat_contact"
        ? "chase"
        : "investigate",
    );
    if (
      reason !== "threat_contact" &&
      hole.stateBannerLockTimer <= 0.2
    ) {
      hole.stateBanner =
        "ENGINE RESTART // JOE KEPT MOVING";
      hole.stateBannerTimer = 2.1;
      setHoleMessage(
        "THE MOWER RESTARTS FROM A NEW ANGLE.",
        2.4,
      );
    }
  }

  function updateTensionBeatState(
    dt,
    directThreat,
  ) {
    const director =
      state.hole.tensionDirector;
    director.phaseSeconds += dt;
    director.silentStalkCooldownSeconds =
      Math.max(
        0,
        director.silentStalkCooldownSeconds -
          dt,
      );
    director.rearSightingCooldownSeconds =
      Math.max(
        0,
        director.rearSightingCooldownSeconds -
          dt,
      );
    if (director.omen) {
      director.omen.seconds = Math.max(
        0,
        director.omen.seconds - dt,
      );
      if (director.omen.seconds <= 0) {
        director.omen = null;
      }
    }
    if (director.rearSighting) {
      director.rearSighting.seconds =
        Math.max(
          0,
          director.rearSighting.seconds -
            dt,
        );
      if (
        director.rearSighting.seconds <= 0
      ) {
        director.rearSighting = null;
      }
    }
    if (director.silentStalk) {
      if (
        directThreat &&
        (
          state.hole.joe.mode ===
            "chase" ||
          state.hole.detection > 0.2 ||
          worldDistance(
            state.hole.joe,
            state.player,
          ) < 78 ||
          suspenseProtected()
        )
      ) {
        restartSilentStalk(
          "threat_contact",
        );
      } else {
        director.silentStalk.seconds =
          Math.max(
            0,
            director.silentStalk.seconds -
              dt,
          );
        if (
          director.silentStalk.seconds <= 0 &&
          director.silentStalk.phase ===
            "warning"
        ) {
          const duration = lerp(
            SILENT_STALK_MIN_SECONDS,
            SILENT_STALK_MAX_SECONDS,
            hash(
              director.silentStalk.seed +
                47,
            ),
          );
          director.silentStalk.phase =
            "silent";
          director.silentStalk.seconds =
            duration;
          director.silentStalk.duration =
            duration;
          director.lastBeat =
            "silent_stalk";
          director.lastBeatSeconds = 0;
          state.hole.stateBanner =
            "MOWER SILENT // WATCH THE GRASS";
          state.hole.stateBannerTimer =
            2.5;
          state.hole.stateBannerLockTimer =
            Math.max(
              state.hole
                .stateBannerLockTimer,
              2.5,
            );
          setHoleMessage(
            "NO ENGINE. Joe is still moving — use cover, fog, and disturbed turf.",
            3.4,
          );
        } else if (
          director.silentStalk.seconds <= 0
        ) {
          restartSilentStalk();
        }
      }
    }
    const phase = directThreat
      ? "confrontation"
      : director.reliefSeconds > 0
        ? "recovery"
        : state.hole.distraction?.kind === "patrol_reposition"
          ? "approach"
        : director.pendingIntercept ||
            director.silentStalk ||
            director.coverAudit ||
            director.omen
          ? "warning"
          : director.quietSeconds > 5 ? "unease" : "quiet";
    setTensionPhase(phase);
  }

  function maybeStageRearSighting() {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    if (
      !canScheduleSuspenseAccent() || ghostOwnsSuspenseBeat() ||
      hole.elapsed < 12 ||
      state.player.y < 48 ||
      director.rearSighting ||
      director.rearSightingCooldownSeconds >
        0 ||
      hole.joe.mode === "chase" ||
      worldDistance(
        hole.joe,
        state.player,
      ) < 38
    ) {
      return false;
    }
    const seed =
      director.rearSightingCount * 97 +
      hole.zoneIndex * 43 +
      Math.floor(state.player.y * 1.3);
    const side =
      hash(seed + 11) < 0.5
        ? -1
        : 1;
    const duration =
      state.reducedMotion
        ? 2.8
        : 2.3;
    director.rearSighting = {
      type:
        director.rearSightingCount %
          2 ===
        0
          ? "rear_crossing"
          : "rear_headlight",
      x: clamp(
        state.player.x +
          side *
            (30 + hash(seed + 23) * 18),
        -COURSE_MAX_X + 8,
        COURSE_MAX_X - 8,
      ),
      y: clamp(
        state.player.y -
          (40 + hash(seed + 37) * 18),
        COURSE_MIN_Y + 6,
        COURSE_LENGTH - 8,
      ),
      side,
      seed,
      seconds: duration,
      duration,
    };
    director.rearSightingCount += 1;
    reserveSuspenseAccent("rear_sighting", 9);
    director.rearSightingCooldownSeconds =
      REAR_SIGHTING_COOLDOWN_SECONDS;
    director.lastBeat =
      director.rearSighting.type;
    director.lastBeatSeconds = 0;
    playNoiseBurst(
      0.16,
      0.012,
      1500,
      "highpass",
      side * 0.62,
      0,
      env.dangerBusGain,
    );
    return true;
  }

  function playAmbientTensionBeat() {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    if(ghostOwnsSuspenseBeat()){
      // Consume this cosmetic beat at its usual cadence, without repeatedly
      // rerolling the director or drowning the ghost in a mower echo.
      director.beatTimer=13+hash(director.beatCount*31+hole.zoneIndex*13)*7;
      director.lastBeat="ghost_sighting";director.lastBeatSeconds=0;
      reserveSuspenseAccent("ghost_window",8);return;
    }
    stageEnvironmentalOmen();
    reserveSuspenseAccent("environmental_omen", 8);
    director.lastBeat =
      "distant_mower_echo";
    director.lastBeatSeconds = 0;
    director.beatTimer =
      13 +
      hash(
        director.beatCount * 31 +
          hole.zoneIndex * 13,
      ) *
        7;
    director.pressure = Math.max(
      director.pressure,
      0.34,
    );
    hole.dreadTimer = Math.max(
      hole.dreadTimer,
      2.4,
    );
    hole.detectionPulse = Math.max(
      hole.detectionPulse,
      0.17,
    );
    hole.lastKnownJoe = {
      x: hole.joe.x,
      y: hole.joe.y,
    };
    hole.lastKnownJoeTimer = 3.2;
    if (
      hole.messageTimer < 0.8 &&
      hole.stateBannerLockTimer <= 0
    ) {
      setHoleMessage(
        "THE DISTANT MOWER CHANGES PITCH — the quiet window is closing.",
        2.25,
      );
    }
    pushThreatCaption(
      "MOWER ECHOES ACROSS THE COURSE",
      hole.joe,
      "mower",
      2,
      "director_echo",
    );
    playThreatCue("search");
  }

  function playerShelterIdentity(
    environment,
  ) {
    if (
      environment.nearestCover ||
      (
        environment.hardCover &&
        environment.blocker
      )
    ) {
      const obstacle =
        environment.nearestCover ||
        COURSE_OBSTACLES.find(
          (candidate) =>
            candidate.id ===
            environment.blocker,
        );
      if (obstacle) {
        return {
          id: `cover:${obstacle.id}`,
          label:
            obstacle.landmark ||
            environment.nearestCover
              ?.landmark ||
            "hard cover",
          x: obstacle.x,
          y: obstacle.y,
          type: "hard_cover",
        };
      }
    }
    if (
      state.hole.crouched &&
      environment.effectiveRough &&
      state.hole.concealment >= 0.56
    ) {
      const zone = environment.zone;
      const sectorX = Math.round(
        state.player.x / 28,
      );
      const sectorY = Math.round(
        state.player.y / 34,
      );
      return {
        id: `rough:${zone.id}:${sectorX}:${sectorY}`,
        label: `${zone.name} rough`,
        x: sectorX * 28,
        y: sectorY * 34,
        type: "deep_rough",
      };
    }
    return null;
  }

  function cancelCoverAudit(reason) {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    if (!director.coverAudit) {
      return;
    }
    hole.shelterMemory.lastOutcome =
      reason;
    director.coverAudit = null;
    director.coverAuditCooldownSeconds =
      Math.max(
        director.coverAuditCooldownSeconds,
        6,
      );
  }

  function stageCoverAudit(
    shelter,
    reason,
  ) {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    const memory = hole.shelterMemory;
    const known=knownCover(memory,hole.elapsed);
    if (
      !known || known.id!==shelter.id ||
      suspenseProtected() || director.reliefSeconds > 0 || director.accentCooldown > 0 ||
      director.coverAudit ||
      memory.auditedShelters.includes(
        shelter.id,
      )
    ) {
      return false;
    }
    director.coverAudit = {
      phase: "warning",
      seconds:
        COVER_AUDIT_WARNING_SECONDS,
      duration:
        COVER_AUDIT_WARNING_SECONDS,
      shelterId: shelter.id,
      shelterLabel: shelter.label,
      shelterType: shelter.type,
      x: shelter.x,
      y: shelter.y,
      reason,
      evidence:{kind:known.kind,time:known.time,point:{...known.point}},
      playerLeftBeforeArrival: false,
    };
    director.coverAuditCount += 1;
    reserveSuspenseAccent("cover_warning", COVER_AUDIT_WARNING_SECONDS + 5);
    director.coverAuditCooldownSeconds =
      COVER_AUDIT_COOLDOWN_SECONDS;
    director.lastBeat =
      reason === "repeated_use"
        ? "cover_pattern_logged"
        : "cover_audit_warning";
    director.lastBeatSeconds = 0;
    director.beatTimer = Math.max(
      director.beatTimer,
      COVER_AUDIT_WARNING_SECONDS +
        COVER_AUDIT_SEARCH_SECONDS,
    );
    memory.auditedShelters.push(
      shelter.id,
    );
    memory.warnings += 1;
    hole.predatorTactics.cooldown =
      Math.max(
        hole.predatorTactics.cooldown,
        COVER_AUDIT_WARNING_SECONDS +
          COVER_AUDIT_SEARCH_SECONDS,
      );
    predatorTacticCue('JOE REMEMBERS THIS COVER',
      `Joe is returning to cover where he ${known.kind==='sight'?'saw you':known.kind==='sound'?'heard you':'found your tracks'}. Change your route.`,
      'MOWER TURNS TOWARD KNOWN COVER','cover_audit_warning',3);
    return true;
  }

  function executeCoverAudit() {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    const audit = director.coverAudit;
    if (
      !audit ||
      audit.phase !== "warning"
    ) {
      return;
    }
    const currentShelter =
      playerShelterIdentity(
        hole.environment ||
          getPlayerEnvironmentState(),
      );
    audit.phase = "investigate";
    audit.seconds =
      COVER_AUDIT_SEARCH_SECONDS;
    audit.duration =
      COVER_AUDIT_SEARCH_SECONDS;
    audit.playerLeftBeforeArrival =
      currentShelter?.id !==
      audit.shelterId;
    if (audit.playerLeftBeforeArrival) {
      hole.shelterMemory
        .escapesBeforeArrival += 1;
    }
    hole.shelterMemory.investigations += 1;
    hole.shelterMemory.lastOutcome =
      audit.playerLeftBeforeArrival
        ? "old_shelter_checked_after_escape"
        : "player_remained_for_audit";
    hole.lastSeenPlayer = {
      x: audit.x,
      y: audit.y,
    };
    hole.searchTimer = Math.max(
      hole.searchTimer,
      COVER_AUDIT_SEARCH_SECONDS,
    );
    hole.joe.mode = "search";
    RCJoeNavigation.beginSearch(hole.joe.brain ||= RCJoeNavigation.fresh(),audit,"cover_audit",hole.elapsed);
    hole.searchContext = {
      kind: "cover_audit",
      sourceId: audit.shelterId,
      sourceLabel: "LAST COVER",
      statusLead:
        "AUDITING LAST COVER",
      color: "#e8a55d",
      target: {
        x: audit.x,
        y: audit.y,
      },
      presentation:
        "latest_search_evidence_owns_status",
    };
    hole.joe.alert = Math.max(
      hole.joe.alert,
      0.34,
    );
    director.pressure = Math.max(
      director.pressure,
      0.48,
    );
    director.lastBeat =
      "joe_checks_memorized_cover";
    director.lastBeatSeconds = 0;
    predatorTacticCue('JOE CHECKS KNOWN COVER',
      'His search stays at the remembered shelter. Use another route.',
      'MOWER SEARCHES KNOWN COVER','cover_audit_arrival',3);
  }

  function updateShelterMemory(
    dt,
    moving,
    environment,
  ) {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    const memory = hole.shelterMemory;
    observeCoverMemory(memory,predatorTacticEvidence(),COURSE_OBSTACLES,hole.elapsed);
    director.coverAuditCooldownSeconds =
      Math.max(
        0,
        director.coverAuditCooldownSeconds -
          dt,
      );
    const shelter =
      playerShelterIdentity(
        environment,
      );
    if (
      shelter?.id !== memory.currentId
    ) {
      memory.currentId =
        shelter?.id || null;
      memory.currentLabel =
        shelter?.label || null;
      memory.currentTarget = shelter
        ? {
            x: shelter.x,
            y: shelter.y,
            type: shelter.type,
          }
        : null;
      memory.currentSeconds = 0;
      memory.settleSeconds = 0;
      memory.countedCurrentVisit = false;
    }
    if (shelter) {
      memory.settleSeconds += dt;
      if (!moving) {
        memory.currentSeconds += dt;
      } else {
        memory.currentSeconds =
          Math.max(
            0,
            memory.currentSeconds -
              dt * 1.8,
          );
      }
      if (
        !memory.countedCurrentVisit &&
        memory.settleSeconds >= 0.55
      ) {
        memory.countedCurrentVisit = true;
        memory.visits[shelter.id] =
          (memory.visits[shelter.id] ||
            0) + 1;
      }
    }
    if (director.coverAudit) {
      const audit =
        director.coverAudit;
      if (
        hole.joe.mode === "chase" ||
        hole.detection > 0.5 ||
        suspenseProtected() ||
        hole.escapeFiling.active ||
        hole.escapeFiling.sealing
      ) {
        cancelCoverAudit(
          "superseded_by_direct_contact",
        );
        return;
      }
      audit.seconds = Math.max(
        0,
        audit.seconds - dt,
      );
      if (
        audit.phase === "warning" &&
        audit.seconds <= 0
      ) {
        executeCoverAudit();
      } else if (
        audit.phase === "investigate" &&
        audit.seconds <= 0
      ) {
        cancelCoverAudit(
          "memorized_cover_checked",
        );
      }
      return;
    }
    const observed=knownCover(memory,hole.elapsed);
    const joeDistance=observed?worldDistance(hole.joe,observed.point):0;
    const repeatedUse=observed && observed.visits>=COVER_AUDIT_REPEAT_VISITS && hole.elapsed-observed.since>=2.2;
    const entrenched=observed && hole.elapsed-observed.since>=COVER_AUDIT_ENTRENCHED_SECONDS;
    const eligible =
      Boolean(observed) &&
      (repeatedUse || entrenched) &&
      hole.elapsed >= 12 &&
      hole.joe.mode === "patrol" &&
      hole.detection < 0.14 &&
      joeDistance >= 44 &&
      director.reliefSeconds <= 0 &&
      director.coverAuditCooldownSeconds <=
        0 &&
      director.coverAuditCount <
        COVER_AUDIT_MAX_PER_RUN &&
      !director.pendingIntercept &&
      !director.silentStalk &&
      !director.omen &&
      !hole.distraction &&
      !hole.predatorTactics.active &&
      !hole.statusRequest.active;
    if (eligible) {
      stageCoverAudit(
        observed,
        repeatedUse
          ? "repeated_use"
          : "entrenched",
      );
    }
  }

  function updateTensionDirector(
    dt,
    moving,
  ) {
    const hole = state.hole;
    const director =
      hole.tensionDirector;
    const joeDistance =
      worldDistance(
        hole.joe,
        state.player,
      );
    const progress = clamp(
      state.player.y /
        COURSE_LENGTH,
      0,
      1,
    );
    director.accentCooldown = Math.max(0, director.accentCooldown - dt);
    director.cooldownSeconds =
      Math.max(
        0,
        director.cooldownSeconds - dt,
      );
    director.reliefSeconds =
      Math.max(
        0,
        director.reliefSeconds - dt,
      );
    director.lastBeatSeconds += dt;
    if (
      director.observedZone !==
      hole.zoneIndex
    ) {
      director.observedZone =
        hole.zoneIndex;
      director.pressure = Math.max(
        director.pressure,
        0.16 +
          hole.zoneIndex * 0.055,
      );
      if (hole.zoneIndex > 0) {
        director.beatTimer = Math.min(
          director.beatTimer,
          hole.zoneIndex >= 5
            ? 3.4
            : 4.6,
        );
      }
    }
    const directThreat =
      hole.joe.mode === "chase" ||
      hole.joe.mode === "search" ||
      hole.detection > 0.2 ||
      joeDistance < 78;
    updateEncounterRecovery(dt, joeDistance);
    updateTensionBeatState(
      dt,
      directThreat,
    );
    if (suspenseProtected()) {
      cancelTensionIntercept("interaction");
      director.beatTimer = Math.max(director.beatTimer, 4);
      return;
    }
    if (directThreat) {
      director.quietSeconds = 0;
      director.beatTimer = Math.max(
        director.beatTimer,
        5.5,
      );
      if (
        director.pendingIntercept &&
        hole.joe.mode === "chase"
      ) {
        cancelTensionIntercept(
          "natural_contact",
        );
      }
    } else if (
      director.reliefSeconds <= 0
    ) {
      director.quietSeconds +=
        dt *
        (moving ? 1 : 0.45);
    }
    const modePressure =
      hole.joe.mode === "chase"
        ? 1
        : hole.joe.mode === "search"
          ? 0.66
          : hole.joe.mode ===
                "investigate"
            ? 0.42
            : 0;
    const proximityPressure = clamp(
      1 - joeDistance / 112,
      0,
      1,
    );
    const quietPressure = clamp(
      director.quietSeconds / 18,
      0,
      1,
    );
    const distancePressure = clamp(
      (
        joeDistance -
        TENSION_DIRECTOR_MIN_JOE_DISTANCE
      ) /
        90,
      0,
      1,
    );
    const pressureFloor =
      0.08 +
      progress * 0.28;
    const targetPressure =
      director.reliefSeconds > 0 &&
      hole.joe.mode !== "chase"
        ? Math.max(
            proximityPressure * 0.34,
            pressureFloor * 0.48,
          )
        : Math.max(
            modePressure,
            proximityPressure * 0.58,
            pressureFloor +
              quietPressure * 0.28 +
              distancePressure * 0.14 +
              (
                director.pendingIntercept
                  ? 0.18
                  : 0
              ),
          );
    director.pressure = lerp(
      director.pressure,
      clamp(targetPressure, 0, 1),
      1 -
        Math.exp(
          -dt *
            (
              targetPressure >
              director.pressure
                ? 2.4
                : 0.72
            ),
        ),
    );
    if (director.pendingIntercept) {
      director.pendingIntercept.seconds =
        Math.max(
          0,
          director.pendingIntercept.seconds -
            dt,
        );
      if (
        hole.escapeFiling.active ||
        hole.joe.mode === "chase" ||
        hole.joe.mode !== "patrol" ||
        hole.distraction
      ) {
        cancelTensionIntercept(
          "threat_changed",
        );
      } else if (
        director.pendingIntercept
          .seconds <= 0
      ) {
        executeTensionIntercept();
      }
      return;
    }
    if (
      directThreat ||
      hole.engagement.experience.coverRest?.active ||
      director.reliefSeconds > 0 ||
      director.silentStalk ||
      director.coverAudit ||
      director.accentCooldown > 0 ||
      director.encounterActive ||
      hole.distraction?.kind === "patrol_reposition"
    ) {
      return;
    }
    director.beatTimer = Math.max(
      0,
      director.beatTimer - dt,
    );
    if (
      director.beatTimer > 0 ||
      hole.elapsed <
        TENSION_DIRECTOR_GRACE_SECONDS
    ) {
      return;
    }
    director.beatCount += 1;
    const canIntercept =
      hole.joe.mode === "patrol" &&
      !hole.distraction &&
      !hole.escapeFiling.active &&
      joeDistance >
        TENSION_DIRECTOR_MIN_JOE_DISTANCE &&
      !joeVisibleInCourseView() &&
      state.player.y > 70 &&
      state.player.y <
        COURSE_LENGTH - 40 &&
      director.quietSeconds > 5.5 &&
      director.cooldownSeconds <= 0 &&
      director.interceptCount <
        TENSION_DIRECTOR_MAX_INTERCEPTS &&
      director.lastInterceptZone !==
        hole.zoneIndex;
    const intercept =
      canIntercept
        ? tensionDirectorInterceptPoint()
        : null;
    if (intercept) {
      stageTensionIntercept(
        intercept,
      );
    } else {
      const canStageSilence =
        hole.joe.mode === "patrol" &&
        joeDistance > 72 &&
        director.quietSeconds > 4.5 &&
        director.silentStalkCooldownSeconds <=
          0 &&
        director.silentStalkCount < 5 &&
        (
          director.beatCount +
          hole.zoneIndex
        ) % 2 ===
          1;
      if (
        !canStageSilence ||
        !stageSilentStalk()
      ) {
        playAmbientTensionBeat();
      }
    }
  }

  function playHorrorCue(type, side = 0) {
    nightFeel.event("scare");
    if (type === "peripheral_groundskeeper") {
      playNoiseBurst(
        0.24,
        0.026,
        2400,
        "highpass",
        side * 0.82,
        0,
        env.dangerBusGain,
      );
      playTransientTone(
        63,
        31,
        0.72,
        0.034,
        "triangle",
        0,
        env.dangerBusGain,
      );
    } else if (type === "fog_surge") {
      playNoiseBurst(
        0.72,
        0.024,
        320,
        "lowpass",
        side * 0.34,
        0,
        env.dangerBusGain,
      );
    } else if (type === "light_failure") {
      playTransientTone(
        184,
        47,
        0.18,
        0.028,
        "square",
        0,
        env.dangerBusGain,
      );
      playNoiseBurst(
        0.16,
        0.022,
        1800,
        "bandpass",
        side * 0.5,
        0.08,
        env.dangerBusGain,
      );
    } else if (type === "joe_flash") {
      playNoiseBurst(
        0.18,
        0.022,
        2900,
        "highpass",
        side * 0.22,
        0,
        env.dangerBusGain,
      );
      playTransientTone(
        92,
        41,
        0.24,
        0.024,
        "triangle",
        0,
        env.dangerBusGain,
      );
    } else if (type === "course_tear") {
      playNoiseBurst(
        0.2,
        0.02,
        1450,
        "bandpass",
        side * 0.34,
        0.04,
        env.dangerBusGain,
      );
    }
  }

  function triggerHorrorEvent(
    type,
    duration = null,
  ) {
    if(state.hole.elapsed<18 || ghostOwnsSuspenseBeat() || !canScheduleSuspenseAccent() || activeInteractionPromptOwner())return;
    const horror =
      state.hole?.horrorDirector;
    if (!horror) {
      return;
    }
    const seed =
      horror.eventCount * 37 +
      state.hole.zoneIndex * 19 +
      Math.floor(state.player.y);
    const side =
      hash(seed + 7) < 0.5
        ? -1
        : 1;
    horror.eventCount += 1;
    horror.lastEvent = type;
    horror.lastEventSeconds = 0;
    reserveSuspenseAccent(type, 9);
    if (type === "peripheral_groundskeeper") {
      const eventDuration =
        duration ||
        1.15 + hash(seed + 13) * 0.65;
      horror.manifestation = {
        type,
        side,
        seconds: eventDuration,
        duration: eventDuration,
        height:
          0.48 + hash(seed + 29) * 0.22,
        seed,
      };
      horror.apparitionCount += 1;
    } else if (type === "fog_surge") {
      horror.fogSurgeSeconds =
        Math.max(
          horror.fogSurgeSeconds,
          duration || 3.2,
        );
      horror.fogSurgeCount += 1;
    } else if (type === "light_failure") {
      horror.lightFailureSeconds =
        Math.max(
          horror.lightFailureSeconds,
          duration || 2.1,
        );
      horror.lightFailureCount += 1;
    }
    playHorrorCue(type, side);
    return true;
  }

  function triggerHorrorVisualFlash(
    type,
    seed,
  ) {
    if(!state.flashes||ghostOwnsSuspenseBeat())return;
    const horror =
      state.hole?.horrorDirector;
    if (!horror) {
      return;
    }
    const duration =
      state.reducedMotion
        ? 0.48
        : type === "joe_flash"
          ? (spatialViewEnabled()?0.70+hash(seed+11)*0.20:0.34+hash(seed+11)*0.16)
          : 0.46 + hash(seed + 17) * 0.18;
    const side =
      hash(seed + 23) < 0.5
        ? -1
        : 1;
    horror.visualFlash = {
      type,
      seed,
      side,
      seconds: duration,
      duration,
      strength: clamp(
        0.52 +
          horror.intensity * 0.34 +
          hash(seed + 31) * 0.12,
        0.5,
        0.94,
      ),
    };
    horror.visualFlashCount += 1;
    reserveSuspenseAccent(type, 9);
    if (type === "joe_flash") {
      horror.joeFlashCount += 1;
    } else {
      horror.courseTearCount += 1;
    }
    playHorrorCue(type, side);
  }

  function updateHorrorDirector(
    dt,
    moving,
  ) {
    if(state.hole.rebuild.lab==="calibration")return;
    const hole = state.hole;
    const horror =
      hole.horrorDirector;
    const tension =
      hole.tensionDirector;
    const zoneDepth =
      hole.zoneIndex /
      Math.max(1, COURSE_ZONES.length - 1);
    const joeDistance = worldDistance(
      hole.joe,
      state.player,
    );
    horror.lastEventSeconds += dt;
    horror.fogSurgeSeconds = Math.max(
      0,
      horror.fogSurgeSeconds - dt,
    );
    horror.lightFailureSeconds = Math.max(
      0,
      horror.lightFailureSeconds - dt,
    );
    if (horror.visualFlash) {
      horror.visualFlash.seconds = Math.max(
        0,
        horror.visualFlash.seconds - dt,
      );
      if (
        horror.visualFlash.seconds <= 0
      ) {
        horror.visualFlash = null;
      }
    }
    if (horror.manifestation) {
      horror.manifestation.seconds = Math.max(
        0,
        horror.manifestation.seconds - dt,
      );
      if (
        horror.manifestation.seconds <= 0 ||
        hole.joe.mode === "chase"
      ) {
        horror.manifestation = null;
      }
    }
    const modeWeight =
      hole.joe.mode === "chase"
        ? 0.3
        : hole.joe.mode === "search"
          ? 0.18
          : hole.joe.mode === "investigate"
            ? 0.1
            : 0;
    const targetIntensity = clamp(
      0.06 +
        zoneDepth * 0.25 +
        tension.pressure * 0.4 +
        modeWeight +
        (hole.dreadTimer > 0 ? 0.08 : 0) +
        (hole.blackoutTimer > 0 ? 0.06 : 0) +
        clamp(1 - joeDistance / 96, 0, 1) *
          0.12,
      0,
      1,
    );
    const reliefScale =
      tension.reliefSeconds > 0 &&
      hole.joe.mode !== "chase"
        ? 0.58
        : 1;
    horror.intensity = lerp(
      horror.intensity,
      targetIntensity * reliefScale,
      1 - Math.exp(-dt * 1.35),
    );
    if (
      horror.observedZone !==
      hole.zoneIndex
    ) {
      horror.observedZone = hole.zoneIndex;
      if (hole.zoneIndex > 0) {
        horror.eventTimer = Math.min(
          horror.eventTimer,
          2.8,
        );
      }
    }
    if (
      hole.elapsed <
        HORROR_DIRECTOR_GRACE_SECONDS ||
      !canScheduleSuspenseAccent() || ghostOwnsSuspenseBeat() ||
      hole.escapeFiling.sealing ||
      tension.reliefSeconds > 0 || hole.engagement.experience.coverRest?.active ||
      tension.silentStalk
    ) {
      return;
    }
    horror.visualFlashTimer = Math.max(
      0,
      horror.visualFlashTimer -
        dt *
          (moving ? 1 : 0.74),
    );
    if (
      horror.visualFlashTimer <= 0 &&
      !horror.visualFlash &&
      !horror.manifestation &&
      tension.phase !==
        "confrontation" &&
      !hole.tutorialVisible &&
      !hole.riskAward &&
      !hole.deliveryAward
    ) {
      const flashSeed =
        horror.visualFlashCount * 53 +
        hole.zoneIndex * 29 +
        Math.floor(state.player.y * 1.7);
      const joeFlashChance =
        0.38 + horror.intensity * 0.26;
      triggerHorrorVisualFlash(
        hash(flashSeed + 5) <
          joeFlashChance
          ? "joe_flash"
          : "course_tear",
        flashSeed,
      );
      horror.visualFlashTimer =
        10.5 +
        (1 - horror.intensity) * 7.5 +
        hash(flashSeed + 47) * 6.5;
      // A flash and a manifestation cannot consume the same frame's budget.
      return;
    }
    horror.eventTimer = Math.max(
      0,
      horror.eventTimer -
        dt *
          (moving ? 1 : 0.72) *
          (0.72 + horror.intensity * 0.72),
    );
    if (
      horror.eventTimer > 0 ||
      horror.manifestation
    ) {
      return;
    }
    const eventIndex =
      (
        horror.eventCount +
        hole.zoneIndex * 2
      ) % 3;
    const eventType =
      hole.joe.mode === "chase"
        ? eventIndex === 1
          ? "light_failure"
          : "fog_surge"
        : eventIndex === 0
          ? "peripheral_groundskeeper"
          : eventIndex === 1
            ? "fog_surge"
            : "light_failure";
    triggerHorrorEvent(eventType);
    horror.eventTimer =
      HORROR_DIRECTOR_MIN_EVENT_SECONDS +
      (1 - horror.intensity) * 5.5 +
      hash(
        horror.eventCount * 41 +
          hole.zoneIndex * 23,
        ) * 3.5;
  }

  function enterCourseZone(zoneIndex) {
    const hole=state.hole;
    if(zoneIndex<0||zoneIndex>=COURSE_ZONES.length||zoneIndex===hole.zoneIndex)return;
    hole.zoneIndex=zoneIndex;
    const firstVisit=++hole.zoneVisits[zoneIndex]===1;
    // A map boundary is not evidence that Joe saw or heard the player.
    // Keep the location label, but let danger and ongoing actions own the scene.
    if(!zoneSetPiecePriority()) {
      hole.zoneBannerTimer=firstVisit?3.4:1.45;
      if(firstVisit)setHoleMessage(COURSE_ZONES[zoneIndex].cue,3.4);
    }
    if(firstVisit) {
      awardDeliveryBeat(`${COURSE_ZONES[zoneIndex].name} REACHED`,70);
      triggerZoneSetPiece(zoneIndex);
    }
  }

  function triggerZoneSetPiece(zoneIndex){
    const h=state.hole,s=h.zoneSetPiece;
    if(zoneIndex<0||zoneIndex>=ZONE_SET_PIECES.length)return;
    // Old Finish uses its actual observed scene, never this automatic queue.
    if(ZONE_SET_PIECES[zoneIndex].id==='old_finish'){
      if(!s.triggered[zoneIndex]){s.triggered[zoneIndex]=true;s.counts[zoneIndex]++;s.total++;}
      s.queue.seen[zoneIndex]=true;return;
    }
    requestZoneCue(s.queue,zoneIndex,h.elapsed);
  }

  function zoneSetPiecePriority(includeSoft=true){
    const h=state.hole,d=h.tensionDirector,e=h.engagement.experience,first=e.firstImpression;
    return zoneCuePriority({opening:h.elapsed<8||h.tutorialVisible,
      danger:h.joe.mode==='chase'||h.hasLineOfSight||h.playerAudible||h.detection>.18||worldDistance(h.joe,state.player)<78||h.engagement.closeEscape.remaining>0,
      interaction:suspenseProtected()||!!activeInteractionPromptOwner()||!!activeFieldActionBreakaway()||h.nightOrderActivation?.timer>0,
      message:h.messageTimer>0||joeBarkVisible()||h.captions.some(c=>c.age<c.duration&&c.category!=='world'),
      observedScene:first.workRemaining>0||first.anomaly==='rising'||e.deadGreen.phase==='respite',
      ghost:includeSoft&&ghostOwnsSuspenseBeat(),recovery:d.reliefSeconds>0||!!e.coverRest?.active,
      accent:includeSoft&&(d.accentCooldown>0||d.pendingIntercept||d.silentStalk||d.coverAudit||d.encounterActive||d.omen||h.horrorDirector.manifestation||h.horrorDirector.visualFlash)});
  }

  function playZoneSetPiece(
    zoneIndex,
  ) {
    const hole = state.hole;
    const setPieces =
      hole.zoneSetPiece;
    if (
      zoneIndex < 0 ||
      zoneIndex >=
        ZONE_SET_PIECES.length ||
      setPieces.triggered[zoneIndex]
    ) {
      return;
    }
    const definition =
      ZONE_SET_PIECES[zoneIndex];
    setPieces.activeZone=zoneIndex;
    setPieces.active =
      definition.id;
    setPieces.timer =
      definition.duration;
    setPieces.duration =
      definition.duration;
    setPieces.seed =
      zoneIndex * 71 +
      Math.floor(hole.elapsed * 3);
    setPieces.triggered[zoneIndex] =
      true;
    setPieces.counts[zoneIndex] += 1;
    setPieces.total += 1;
    // The observed old-finish scene owns this area's pacing. Crossing the
    // invisible boundary must not spoil its discovery or inject a fog scare.
    if(definition.id==='old_finish'){setPieces.active=null;setPieces.timer=setPieces.duration=0;return;}
    hole.dreadTimer = Math.max(
      hole.dreadTimer,
      definition.duration,
    );
    hole.stateBanner =
      definition.label;
    hole.stateBannerTimer = Math.max(
      hole.stateBannerTimer,
      2.8,
    );
    hole.stateBannerLockTimer =
      Math.max(
        hole.stateBannerLockTimer,
        2.8,
      );
    // The relay cycle belongs to this paced water scene, never zone entry.
    // Once started it completes normally, preserving the player's dark crossing.
    if(definition.id==='submerged_lights')hole.blackoutTimer=4.2;
    const worldObstacle=o=>({id:o.id,x:o.x*.1152,z:-o.y*.16,rx:(o.radiusX||o.radius)*.16,rz:(o.radiusY||o.radius)*.16});
    setPieces.anchor=zoneCueAnchor(definition.id,setPieces.seed,{x:state.player.x*.1152,z:-state.player.y*.16},
      COURSE_OBSTACLES.filter(o=>o.blocks&&!o.id.includes('pond')&&!o.lightRadius).map(worldObstacle),
      COURSE_OBSTACLES.filter(o=>o.id.includes('pond')).map(worldObstacle));
    const captionPoint={x:setPieces.anchor.x/.1152,y:-setPieces.anchor.z/.16};
    pushThreatCaption(
      definition.label,
      captionPoint,
      "world",
      2.8,
      `zone_set_piece_${definition.id}`,
    );
    // The local visual already supplies the zone's signature. Do not layer a
    // second global fog/light event or a false Joe search cue over it.
    const {pan,gain}=courseSoundMix(captionPoint,state.player,lookBackView().angle);
    for(const cue of zoneCueSound(definition.id)){
      if(cue.from)playTransientTone(cue.from,cue.to,cue.duration,cue.level*gain,cue.type,cue.delay,env.ambienceBusGain,pan);
      else playNoiseBurst(cue.duration,cue.level*gain,cue.band,'bandpass',pan,cue.delay,env.ambienceBusGain);
    }
    reserveSuspenseAccent('zone:'+definition.id,definition.duration+6);
  }

  function updateZoneSetPiece(dt){
    if(state.mode!=='first_hole')return;
    const h=state.hole,s=h.zoneSetPiece;
    if(h.zoneIndex===0&&!s.queue.seen[0]&&h.travelDistance>=10)triggerZoneSetPiece(0);
    if(s.active){
      const blocked=zoneSetPiecePriority(false),left=s.activeZone!==null&&s.activeZone!==h.zoneIndex;
      s.timer=Math.max(0,s.timer-dt);
      if(blocked||left||s.timer<=0){
        const key='zone_set_piece_'+s.active;
        h.captions=h.captions.filter(c=>c.key!==key);
        const definition=ZONE_SET_PIECES[s.activeZone];
        if(definition&&h.stateBanner===definition.label){h.stateBannerTimer=0;h.stateBannerLockTimer=0;}
        if(blocked||left)s.cancelled++;
        s.active=null;s.activeZone=null;s.anchor=null;s.timer=s.duration=0;
      }
    }
    s.deferredBy=zoneSetPiecePriority();
    const index=advanceZoneCue(s.queue,dt,{active:true,zone:h.zoneIndex,time:h.elapsed,allowed:!s.active&&!s.deferredBy});
    if(index!==null)playZoneSetPiece(index);
  }

  function composureStateLabel(value) {
    if (value <= 0.22) {
      return "panic";
    }
    if (value <= 0.52) {
      return "frayed";
    }
    if (value <= 0.78) {
      return "tense";
    }
    return "steady";
  }

  function updateComposure(
    dt,
    moving,
    environment,
  ) {
    const hole = state.hole;
    const composure =
      hole.composure;
    const distance = worldDistance(
      hole.joe,
      state.player,
    );
    const proximity = clamp(
      1 - distance / 92,
      0,
      1,
    );
    const directThreat = Math.max(
      hole.detection,
      hole.joe.mode === "chase"
        ? 1
        : hole.joe.mode === "search"
          ? 0.54
          : hole.joe.mode ===
                "investigate"
            ? 0.3
            : 0,
      hole.tensionDirector.pressure *
        0.58,
      proximity * 0.82,
    );
    const uncertainty =
      hole.predatorTactics.active
        ? 0.13
        : hole.tensionDirector
              .pendingIntercept
          ? 0.11
          : 0;
    const setPieceShock =
      hole.zoneSetPiece.active
        ? clamp(
            hole.zoneSetPiece.timer /
              Math.max(
                0.01,
                hole.zoneSetPiece
                  .duration,
              ),
            0,
            1,
          ) *
          0.08
        : 0;
    const rearView = lookBackView();
    const rearRead =
      rearView.rear &&
      distance > 42
        ? 0.07
        : 0;
    const recovery =
      hole.joe.mode !== "chase" &&
      hole.detection < 0.2
        ? (
            environment.hardCover
              ? 0.17
              : environment.effectiveRough &&
                  hole.crouched
                ? 0.11
                : !moving
                  ? 0.055
                  : 0
          ) + rearRead
        : 0;
    composure.target = clamp(
      1 -
        directThreat * 0.84 -
        uncertainty -
        setPieceShock +
        recovery,
      0.08,
      1,
    );
    const response =
      composure.target <
      composure.value
        ? 2.9
        : 0.72;
    composure.value = lerp(
      composure.value,
      composure.target,
      1 - Math.exp(-dt * response),
    );
    composure.lowest = Math.min(
      composure.lowest,
      composure.value,
    );
    composure.pulse = Math.max(
      0,
      composure.pulse - dt * 1.8,
    );
    composure.previousState =
      composure.state;
    composure.state =
      composureStateLabel(
        composure.value,
      );
    if (
      composure.value <
      COMPOSURE_LOW_THRESHOLD
    ) {
      composure.lowSeconds += dt;
    }
    if (
      composure.state !==
      composure.previousState
    ) {
      if (
        [
          "frayed",
          "panic",
        ].includes(composure.state)
      ) {
        composure.shocks += 1;
        composure.pulse = 1;
        playNoiseBurst(
          0.11,
          0.009,
          760,
          "bandpass",
          0,
          0,
          env.dangerBusGain,
        );
      } else if (
        composure.previousState ===
          "frayed" ||
        composure.previousState ===
          "panic"
      ) {
        composure.recoveries += 1;
      }
    }
  }

  function crosswindDirectionLabel() {
    return state.hole.crosswind.direction > 0
      ? "EAST"
      : "WEST";
  }

  function crosswindStrength() {
    const wind =
      state.hole?.crosswind;
    if (!wind || wind.phase === "calm") {
      return 0;
    }
    if (wind.phase === "warning") {
      return clamp(
        0.18 +
          (
            1 -
            wind.timer /
              CROSSWIND_WARNING_SECONDS
          ) *
            0.52,
        0,
        0.7,
      );
    }
    return clamp(
      Math.min(
        (
          CROSSWIND_ACTIVE_SECONDS -
          wind.timer
        ) /
          0.28,
        wind.timer / 0.52,
      ),
      0,
      1,
    );
  }

  function crosswindMasksFootsteps(
    environment,
  ) {
    const hole = state.hole;
    return Boolean(
      hole.crosswind.phase === "active" &&
      !environment.sand &&
      !hole.escapeFiling.active &&
      !hole.escapeFiling.sealing &&
      hole.joe.mode !== "chase" &&
      hole.detection < 0.72
    );
  }

  function crosswindCanStart() {
    const hole = state.hole;
    return Boolean(
      hole.crosswind.phase === "calm" &&
      hole.crosswind.timer <= 0 &&
      hole.elapsed >= 16 &&
      state.player.y >= 90 &&
      state.player.y <= 660 &&
      hole.zoneIndex !==
        hole.crosswind.lastZone &&
      hole.joe.mode === "patrol" &&
      hole.detection < 0.34 &&
      hole.noise < 0.56 &&
      hole.zoneBannerTimer <= 0 &&
      hole.stateBannerLockTimer <= 0 &&
      !hole.statusRequest.active &&
      !hole.escapeFiling.active &&
      !hole.escapeFiling.sealing &&
      !hole.ballAim.active &&
      !hole.ballFlight &&
      !hole.ballRoll &&
      !hole.distraction &&
      !hole.appealReviewTimer &&
      !hole.riskAward &&
      !hole.deliveryAward &&
      !hole.blindsideTransfer &&
      !hole.tensionDirector
        .pendingIntercept
    );
  }

  function startCrosswindWarning() {
    const hole = state.hole;
    const wind = hole.crosswind;
    wind.phase = "warning";
    wind.timer =
      CROSSWIND_WARNING_SECONDS;
    wind.direction =
      (
        wind.eventCount +
        hole.variantIndex
      ) %
        2 ===
      0
        ? 1
        : -1;
    wind.lastZone =
      hole.zoneIndex;
    wind.lastOutcome =
      "warning";
    wind.presentationTimer =
      CROSSWIND_WARNING_SECONDS;
    wind.currentDistance = 0;
    wind.awardGiven = false;
    wind.lastTravelDistance =
      hole.travelDistance;
    hole.stateBanner =
      `CROSSWIND BUILDING // GRASS LEANS ${crosswindDirectionLabel()}`;
    hole.stateBannerTimer = 1.55;
    setHoleMessage(
      "THE ROUGH BOWS BEFORE THE GUST — move with the rush to hide your footfalls.",
      2.2,
    );
    pushThreatCaption(
      "CROSSWIND BUILDS THROUGH THE ROUGH",
      null,
      "world",
      2.1,
      "crosswind_weather",
    );
    playCrosswindCue(false);
  }

  function beginCrosswindCover() {
    const hole = state.hole;
    const wind = hole.crosswind;
    wind.phase = "active";
    wind.timer =
      CROSSWIND_ACTIVE_SECONDS;
    wind.eventCount += 1;
    wind.currentDistance = 0;
    wind.awardGiven = false;
    wind.lastTravelDistance =
      hole.travelDistance;
    wind.lastOutcome =
      "cover_open";
    wind.presentationTimer =
      CROSSWIND_ACTIVE_BRIEF_SECONDS;
    hole.stateBanner =
      "CROSSWIND COVER // FOOTSTEPS MASKED";
    hole.stateBannerTimer = 2.1;
    setHoleMessage(
      `WIND COVER — cross ${CROSSWIND_RUN_DISTANCE}m. Steps drop to 42%; sight and tracks remain.`,
      3.4,
    );
    pushThreatCaption(
      "WIND RUSHES ACROSS THE FAIRWAY",
      null,
      "world",
      2.4,
      "crosswind_weather",
    );
    playCrosswindCue(true);
  }

  function completeCrosswindRun() {
    const hole = state.hole;
    const wind = hole.crosswind;
    if (wind.awardGiven) {
      return;
    }
    wind.awardGiven = true;
    wind.windRuns += 1;
    wind.lastOutcome =
      "wind_run";
    const previousAward =
      hole.deliveryAward;
    const award = awardDeliveryBeat(
      "CROSSWIND TRAVERSE",
      CROSSWIND_RUN_BONUS,
    );
    if (
      award &&
      previousAward &&
      previousAward.age <= 0.001
    ) {
      const queuedIndex =
        hole.deliveryAwardQueue.findIndex(
          (queuedAward) =>
            queuedAward.label ===
              award.label &&
            queuedAward.chain ===
              award.chain,
        );
      if (queuedIndex >= 0) {
        const promotedAward =
          hole.deliveryAwardQueue.splice(
            queuedIndex,
            1,
          )[0];
        hole.deliveryAwardQueue.unshift({
          ...previousAward,
          age: 0,
          duration:
            DELIVERY_AWARD_QUEUED_DURATION,
        });
        promotedAward.age = 0;
        promotedAward.duration =
          award.duration;
        hole.deliveryAward =
          promotedAward;
      }
    }
    wind.presentationTimer =
      CROSSWIND_REWARD_HANDOFF_SECONDS;
    hole.stateBanner = award
      ? "WIND RUN // DELIVERY LINKED"
      : "WIND RUN // WEATHER CAP REACHED";
    hole.stateBannerTimer = 2.2;
    setHoleMessage(
      `WIND RUN — ${Math.round(wind.currentDistance)}m crossed inside the gust without giving Joe a clean sound.`,
      2.8,
    );
    addWorldEffect(
      "crosswind_run",
      state.player.x,
      state.player.y,
      1.5,
    );
    playCrosswindRunCue();
  }

  function finishCrosswindCover() {
    const hole = state.hole;
    const wind = hole.crosswind;
    wind.phase = "calm";
    wind.timer =
      15 +
      hash(
        wind.eventCount * 47 +
          hole.variantIndex * 19,
      ) *
        6;
    wind.lastOutcome =
      wind.awardGiven
        ? "wind_run"
        : "cover_expired";
    if (
      !wind.awardGiven &&
      hole.joe.mode !== "chase" &&
      hole.stateBannerLockTimer <= 0
    ) {
      setHoleMessage(
        "THE CROSSWIND FALLS AWAY — every new footstep is audible again.",
        2.1,
      );
    }
  }

  function updateCrosswind(
    dt,
    moving,
    environment,
  ) {
    const hole = state.hole;
    const wind = hole.crosswind;
    wind.presentationTimer =
      Math.max(
        0,
        wind.presentationTimer - dt,
      );
    if (wind.phase === "calm") {
      wind.timer = Math.max(
        0,
        wind.timer - dt,
      );
      if (crosswindCanStart()) {
        startCrosswindWarning();
      }
      return;
    }
    wind.timer = Math.max(
      0,
      wind.timer - dt,
    );
    if (wind.phase === "warning") {
      if (wind.timer <= 0) {
        beginCrosswindCover();
      }
      return;
    }
    const travelDelta = Math.max(
      0,
      hole.travelDistance -
        wind.lastTravelDistance,
    );
    wind.lastTravelDistance =
      hole.travelDistance;
    if (
      moving &&
      crosswindMasksFootsteps(
        environment,
      )
    ) {
      wind.maskedSeconds += dt;
      wind.currentDistance +=
        travelDelta;
      wind.totalMaskedDistance +=
        travelDelta;
      if (
        !wind.awardGiven &&
        wind.currentDistance >=
          CROSSWIND_RUN_DISTANCE &&
        hole.detection < 0.36
      ) {
        completeCrosswindRun();
      }
    }
    if (wind.timer <= 0) {
      finishCrosswindCover();
    }
  }

  /**
   * Returns the player-selected multiplier for Joe's pursuit only.
   * The setting deliberately leaves collision, objective timing, terrain,
   * interaction ranges, and tactical counterplay untouched.
   */
  function joePursuitIntensityMultiplier() {
    return clamp(
      state.pursuitIntensity,
      0.8,
      1.2,
    );
  }

  function joeCoursePressureMultiplier() {
    // Course difficulty follows Joe into the area; hidden player movement
    // must not remotely change his speed. Completed reviews still add pressure.
    const progress =
      clamp(
        state.hole.joe.y /
          COURSE_LENGTH,
        0,
        1,
      );
    return (
      1 +
      smoothstep(progress) *
        0.14 +
      (
        state.hole
          .reviewsCleared
          ?.length || 0
      ) *
        0.015
    );
  }

  // A point inside an obstacle's padded collider can never be reached, and
  // steering at one leaves Joe shuddering against its edge. Aim instead at the
  // open ground nearest to it, where he can arrive and stop.
  function joeApproachTarget(target, joe) {
    let point = target;
    for (let pass = 0; pass < 4; pass += 1) {
      let inside = null, depth = 1;
      for (let index = 0; index < COURSE_OBSTACLES.length; index += 1) {
        const obstacle = COURSE_OBSTACLES[index];
        if (!obstacle.blocks) continue;
        const distance = obstacleNormalizedDistance(point, obstacle, JOE_NAVIGATION_CLEARANCE);
        if (distance < depth) { depth = distance; inside = obstacle; }
      }
      if (!inside) break;
      const axes = obstacleFootprintAxes(inside, JOE_NAVIGATION_CLEARANCE + 0.3);
      let deltaX = (point.x - inside.x) * 0.72, deltaY = point.y - inside.y;
      if (Math.hypot(deltaX, deltaY) < 0.05) { deltaX = (joe.x - inside.x) * 0.72; deltaY = joe.y - inside.y; }
      if (Math.hypot(deltaX, deltaY) < 0.05) { deltaX = 0; deltaY = -1; }
      if (inside.shape === 'box') {
        // Leave a box through its nearer face.
        if (axes.x - Math.abs(deltaX) < axes.y - Math.abs(deltaY)) deltaX = (deltaX < 0 ? -1 : 1) * axes.x;
        else deltaY = (deltaY < 0 ? -1 : 1) * axes.y;
      } else {
        const scale = 1 / Math.max(0.0001, Math.hypot(deltaX / axes.x, deltaY / axes.y));
        deltaX *= scale; deltaY *= scale;
      }
      point = { x: clamp(inside.x + deltaX / 0.72, -112, 112), y: clamp(inside.y + deltaY, 4, COURSE_LENGTH) };
    }
    if (point === target || joeNavigationPointClear(point)) return point;
    // Wedged between overlapping colliders: settle for the nearest open
    // navigation cell rather than a point Joe would only circle.
    const centreX = Math.round((target.x + 112) / JOE_NAVIGATION_GRID), centreY = Math.round((target.y - 4) / JOE_NAVIGATION_GRID);
    let nearest = null, nearestDistance = Infinity;
    for (let yIndex = Math.max(0, centreY - 3); yIndex <= Math.min(JOE_NAVIGATION_Y_COUNT - 1, centreY + 3); yIndex += 1) {
      for (let xIndex = Math.max(0, centreX - 3); xIndex <= Math.min(JOE_NAVIGATION_X_COUNT - 1, centreX + 3); xIndex += 1) {
        const cellId = joeNavigationCellId(xIndex, yIndex);
        if (!joeNavigationCellClear(cellId)) continue;
        const cell = joeNavigationCellPoint(cellId), distance = worldDistance(cell, target);
        if (distance < nearestDistance) { nearest = cell; nearestDistance = distance; }
      }
    }
    return nearest ? { x: nearest.x, y: nearest.y } : target;
  }

  // Blocked with nowhere to steer: back Joe off the obstacle to the planning
  // clearance, so the route planner can see open cells from where he stands.
  function backJoeOffObstacle(joe, obstacle) {
    const axes = obstacleFootprintAxes(obstacle, JOE_NAVIGATION_CLEARANCE + 0.2);
    let deltaX = (joe.x - obstacle.x) * 0.72, deltaY = joe.y - obstacle.y;
    if (Math.hypot(deltaX, deltaY) < 0.05) { deltaX = 0; deltaY = -1; }
    if (obstacle.shape === 'box') {
      if (axes.x - Math.abs(deltaX) < axes.y - Math.abs(deltaY)) deltaX = (deltaX < 0 ? -1 : 1) * Math.max(axes.x, Math.abs(deltaX));
      else deltaY = (deltaY < 0 ? -1 : 1) * Math.max(axes.y, Math.abs(deltaY));
    } else {
      const scale = Math.max(1, 1 / Math.max(0.0001, Math.hypot(deltaX / axes.x, deltaY / axes.y)));
      deltaX *= scale; deltaY *= scale;
    }
    const point = { x: clamp(obstacle.x + deltaX / 0.72, -112, 112), y: clamp(obstacle.y + deltaY, 4, COURSE_LENGTH) };
    if (worldDistance(joe, point) > 1.2) return;
    const other = joeObstacleOnSegment(joe, point, JOE_NAVIGATION_CLEARANCE - 0.18);
    if (other && other.id !== obstacle.id) return;
    joe.x = point.x; joe.y = point.y;
  }

  function moveJoeToward(target, speed, dt) {
    const joe = state.hole.joe;
    joe.driveCommanded=true;
    const close = state.hole.engagement.closeEscape;
    if(close.phase==='recovery'){joe.driveSpeed=0;return;}
    if(close.phase==='push'&&close.target){
      target=close.target;speed=40;
      if(joeObstacleOnSegment(joe,target,JOE_NAVIGATION_CLEARANCE)){
        joe.driveSpeed=0;recoverClosePush(close);recordEngagement('close_push_blocked');return;
      }
    }
    if (state.hole.engagement.closeEscape.remaining > 0 || joe.reactionTimer > 0) {
      const heading = close.phase==='warning'?close.heading:Math.atan2(target.y - joe.y, (target.x - joe.x) * .72);
      const delta = mowerAngleDelta(heading,joe.effectHeading);
      joe.effectHeading += clamp(delta,-COURSE_MOWER_MOTION.pivotRate*dt,COURSE_MOWER_MOTION.pivotRate*dt);
      joe.driveSpeed=0;
      return;
    }
    target = joeApproachTarget(target, joe);
    // Last resort for any pocket the rules above miss: four seconds of driving
    // that never carries Joe four metres from where he began means he is
    // circling or wedged, so he holds there, facing his goal, until it moves.
    joe.progressClock = (joe.progressClock || 0) + dt;
    if (joe.progressAnchor) joe.progressReach = Math.max(joe.progressReach || 0, worldDistance(joe, joe.progressAnchor));
    if (!joe.progressAnchor || joe.progressClock >= 4) {
      if (joe.progressAnchor && joe.progressReach < 4 && worldDistance(joe, target) > 1.5) {
        joe.settledTarget = { x: target.x, y: target.y };
      }
      joe.progressAnchor = { x: joe.x, y: joe.y };
      joe.progressClock = 0;
      joe.progressReach = 0;
    }
    if (joe.settledTarget) {
      if (worldDistance(joe.settledTarget, target) > 2.5) joe.settledTarget = null;
      else {
        const facing = mowerAngleDelta(Math.atan2(target.y - joe.y, (target.x - joe.x) * 0.72), joe.effectHeading);
        joe.effectHeading += clamp(facing, -COURSE_MOWER_MOTION.pivotRate * dt, COURSE_MOWER_MOTION.pivotRate * dt);
        joe.driveSpeed = 0;
        joe.routePath = [];
        return;
      }
    }
    const effectiveSpeed =
      speed *
      joeCoursePressureMultiplier() *
      joePursuitIntensityMultiplier() *
      (
        state.hole.overtime
          ? OVERTIME_JOE_SPEED_MULTIPLIER
          : 1
      ) *
      (
        wetStateAt(joe).active
          ? WET_MOWER_SPEED_MULTIPLIER
          : sandStateAt(joe).active
            ? SAND_MOWER_SPEED_MULTIPLIER
            : 1
      );
    const start = { x: joe.x, y: joe.y };
    let tightestObstacle = null;
    let tightestClearance = Infinity;
    for (
      let index = 0;
      index < COURSE_OBSTACLES.length;
      index += 1
    ) {
      const obstacle = COURSE_OBSTACLES[index];
      if (!obstacle.blocks) {
        continue;
      }
      // Match the inflated ellipse used by swept movement. Radial distance
      // alone can report clearance while Joe is inside that padded collider.
      const axes = obstacleFootprintAxes(obstacle);
      const clearance = Math.min(obstacleClearance(joe, obstacle),
        JOE_NAVIGATION_CLEARANCE + (obstacleNormalizedDistance(joe, obstacle, JOE_NAVIGATION_CLEARANCE)-1)*Math.min(axes.x,axes.y));
      if (clearance < tightestClearance) {
        tightestObstacle = obstacle;
        tightestClearance = clearance;
      }
    }
    // Push out only once Joe is inside the collider that movement itself
    // respects. Using the wider planning clearance here left a band he could
    // drive into and be shoved back out of, every frame, without end.
    if (
      tightestObstacle &&
      tightestClearance <
        JOE_NAVIGATION_CLEARANCE - 0.24
    ) {
      const axes =
        obstacleFootprintAxes(
          tightestObstacle,
        );
      let metricX =
        (joe.x -
          tightestObstacle.x) *
        0.72 /
        (axes.x * axes.x);
      let metricY =
        (joe.y -
          tightestObstacle.y) /
        (axes.y * axes.y);
      if (
        Math.hypot(
          metricX,
          metricY,
        ) < 0.0001
      ) {
        metricX = 0;
        metricY = -1;
      }
      const metricLength = Math.max(
        0.001,
        Math.hypot(metricX, metricY),
      );
      const escapeStep = Math.min(
        effectiveSpeed * dt,
        JOE_NAVIGATION_CLEARANCE -
          tightestClearance +
          0.12,
      );
      const escapeCandidate = {
        x: clamp(
          joe.x +
            metricX /
              metricLength *
              escapeStep /
              0.72,
          -112,
          112,
        ),
        y: clamp(
          joe.y +
            metricY /
              metricLength *
              escapeStep,
          4,
          COURSE_LENGTH,
        ),
      };
      const escapeBlocker =
        joeObstacleOnSegment(
          start,
          escapeCandidate,
          0.1,
        );
      if (
        !escapeBlocker ||
        escapeBlocker.id ===
          tightestObstacle.id
      ) {
        joe.x = escapeCandidate.x;
        joe.y = escapeCandidate.y;
        joe.routePath = [];
        joe.repathTimer = 0;
        joe.stuckTimer = 0;
        joe.routeObstacle =
          tightestObstacle.id;
      }
      joe.driveSpeed=0;
      return;
    }
    const directBlocker = joeObstacleOnSegment(
      start,
      target,
    );
    joe.repathTimer = Math.max(0, joe.repathTimer - dt);
    if(directBlocker)RCJoeNavigation.refreshRouteGoal(joe,target,(a,b)=>!joeObstacleOnSegment(a,b,JOE_NAVIGATION_CLEARANCE));
    const targetMoved =
      !joe.routeTarget ||
      worldDistance(joe.routeTarget, target) > (joe.mode==='chase'?4:7);
    const pathBlocked =
      joe.routePath.length > 0 &&
      Boolean(
        joeObstacleOnSegment(
          start,
          joe.routePath[0],
          JOE_NAVIGATION_CLEARANCE,
        ),
      );

    if (!directBlocker) {
      joe.routePath = [];
      joe.routeTarget = null;
      joe.routeObstacle = null;
      joe.backedOffFrom = null;
    } else if (
      joe.repathTimer <= 0 &&
      (
        joe.routePath.length === 0 ||
        targetMoved ||
        pathBlocked
      )
    ) {
      const route = planJoeRoute(start, target, JOE_NAVIGATION_CLEARANCE);
      if (route.length > 0) {
        joe.routePath = route;
        joe.routeTarget = {
          x: target.x,
          y: target.y,
        };
        joe.repathTimer =
          joe.mode==='chase'?.28:JOE_NAVIGATION_REPATH_SECONDS;
        joe.rerouteCount += 1;
        joe.backedOffFrom = null;
      } else {
        joe.repathTimer =
          JOE_NAVIGATION_FAILURE_REPATH_SECONDS;
      }
      joe.routeObstacle = directBlocker.id;
    }

    while (
      joe.routePath.length > 0 &&
      (worldDistance(start, joe.routePath[0]) < .35 ||
        (joe.routePath.length>1&&!joeObstacleOnSegment(start,joe.routePath[1],JOE_NAVIGATION_CLEARANCE)))
    ) {
      joe.routePath.shift();
    }
    const navigationTarget =
      joe.routePath.length > 0
        ? joe.routePath[0]
        : target;
    const startMetricX = joe.x * 0.72;
    const navigationMetricX =
      navigationTarget.x * 0.72;
    const navigationDeltaX =
      navigationMetricX - startMetricX;
    const navigationDeltaY =
      navigationTarget.y - joe.y;
    const navigationDistance = Math.hypot(
      navigationDeltaX,
      navigationDeltaY,
    );
    if (navigationDistance <= 0.04) {
      joe.driveSpeed=0;
      joe.steeringAngle = lerp(
        joe.steeringAngle,
        0,
        0.24,
      );
      return;
    }

    const targetAngle = Math.atan2(
      target.y - joe.y,
      target.x * 0.72 - startMetricX,
    );
    const navigationAngle = Math.atan2(
      navigationDeltaY,
      navigationDeltaX,
    );
    const turnAngle = wrapRadians(
      navigationAngle - targetAngle,
    );
    const motion=courseMowerStep({speed:joe.driveSpeed||0,heading:joe.effectHeading},effectiveSpeed,navigationAngle,navigationDistance,dt);
    joe.driveSpeed=motion.speed;joe.effectHeading=motion.heading;
    const stepDistance=motion.travel;
    const candidate = {
      x: clamp(
        (startMetricX +
          Math.cos(motion.heading) * stepDistance) /
          0.72,
        -112,
        112,
      ),
      y: clamp(
        joe.y +
          Math.sin(motion.heading) * stepDistance,
        4,
        COURSE_LENGTH,
      ),
    };
    const movementPadding =
      JOE_NAVIGATION_CLEARANCE - 0.18;
    const movementBlocker = joeObstacleOnSegment(
      start,
      candidate,
      movementPadding,
    );
    if (movementBlocker) {
      joe.driveSpeed=0;
      joe.stuckTimer += dt;
      joe.repathTimer = Math.max(
        joe.repathTimer,
        0.08,
      );
      joe.routeObstacle = movementBlocker.id;
      if (joe.stuckTimer >= 0.55) {
        // Once per obstacle: repeating it would only make him twitch at a wall he cannot pass.
        if (joe.backedOffFrom !== movementBlocker.id) { backJoeOffObstacle(joe, movementBlocker); joe.backedOffFrom = movementBlocker.id; }
        joe.routeSide *= -1;
        joe.routePath = [];
        joe.rerouteCount += 1;
        joe.stuckTimer = 0;
        joe.repathTimer = 0;
      }
      return;
    }

    joe.x = candidate.x;
    joe.y = candidate.y;
    if(worldDistance(start,joe)<.00001)joe.driveSpeed=0;
    joe.stuckTimer = Math.max(
      0,
      joe.stuckTimer - dt * 3,
    );
    joe.steeringAngle = lerp(
      joe.steeringAngle,
      turnAngle,
      clamp(dt * 9, 0.18, 0.62),
    );
    joe.routeSide =
      Math.sign(turnAngle) || joe.routeSide;
    joe.routeObstacle = directBlocker
      ? directBlocker.id
      : null;
  }
  return {
    __bind() {
      ({ observeCoverMemory, knownCover, recoverClosePush, courseMowerStep, mowerAngleDelta, COURSE_MOWER_MOTION, courseSoundscape, courseSoundMix, zoneCueAnchor, zoneCueSound, requestZoneCue, advanceZoneCue, zoneCuePriority, clamp, lerp, smoothstep, hash, wrapRadians, worldDistance, obstacleFootprintAxes, obstacleNormalizedDistance, obstacleClearance, segmentObstacleIntersection, JOE_NAVIGATION_OFFSETS, JOE_NAVIGATION_REVERSE_OFFSET, pushNavigationHeap, popNavigationHeap, WIDTH, NAVIGATION_TARGET_SWITCH_ADVANTAGE_METERS, NAVIGATION_COLLISION_RECOVERY_HOLD_SECONDS, NAVIGATION_COLLISION_RECOVERY_REACHED_DISTANCE, NAVIGATION_COLLISION_RECOVERY_BOUNDARY_GUTTER, COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, OVERTIME_JOE_SPEED_MULTIPLIER, OVERTIME_DETECTION_MULTIPLIER, CROSSWIND_WARNING_SECONDS, CROSSWIND_ACTIVE_SECONDS, CROSSWIND_ACTIVE_BRIEF_SECONDS, CROSSWIND_REWARD_HANDOFF_SECONDS, CROSSWIND_RUN_DISTANCE, CROSSWIND_RUN_BONUS, BUNKER_TRAP_BONUS, DELIVERY_AWARD_QUEUED_DURATION, SECOND_WIND_CLOSE_SECONDS, SECOND_WIND_RAZOR_SECONDS, TENSION_DIRECTOR_GRACE_SECONDS, TENSION_DIRECTOR_MIN_JOE_DISTANCE, TENSION_DIRECTOR_WARNING_SECONDS, TENSION_DIRECTOR_RELIEF_SECONDS, TENSION_DIRECTOR_MAX_INTERCEPTS, TENSION_OMEN_SECONDS, SILENT_STALK_WARNING_SECONDS, SILENT_STALK_MIN_SECONDS, SILENT_STALK_MAX_SECONDS, SILENT_STALK_COOLDOWN_SECONDS, REAR_SIGHTING_COOLDOWN_SECONDS, COVER_AUDIT_WARNING_SECONDS, COVER_AUDIT_SEARCH_SECONDS, COVER_AUDIT_ENTRENCHED_SECONDS, COVER_AUDIT_REPEAT_VISITS, COVER_AUDIT_MAX_PER_RUN, COVER_AUDIT_COOLDOWN_SECONDS, PREDATOR_TACTIC_COOLDOWN_SECONDS, PREDATOR_TACTIC_MIN_DISTANCE, PREDATOR_TACTIC_MAX_DISTANCE, COVER_SHRED_ESCAPE_RETRY_SECONDS, COVER_SHRED_TELEGRAPH_SECONDS, COVER_SHRED_TELEGRAPH_SPEED, COVER_SHRED_COMMIT_SPEED, COMPOSURE_LOW_THRESHOLD, HORROR_DIRECTOR_GRACE_SECONDS, HORROR_DIRECTOR_MIN_EVENT_SECONDS, WET_MOWER_SPEED_MULTIPLIER, SAND_MOWER_SPEED_MULTIPLIER, VERTICAL_PASS_MIN_LEAD, VERTICAL_PASS_MAX_LEAD, VERTICAL_PASS_MAX_DISTANCE, SHED_EXIT, DRAIN_EXIT, NIGHT_ORDER_ACTIONS, COURSE_ZONES, ZONE_SET_PIECES, COURSE_OBSTACLES, JOE_NAVIGATION_CLEARANCE, JOE_NAVIGATION_GRID, JOE_NAVIGATION_REPATH_SECONDS, JOE_NAVIGATION_FAILURE_REPATH_SECONDS, JOE_PATROL_ROUTE, activeKeyPoint, activeSprinklerPoint, nightOrderActionCompleted, nextNightOrderAction, distractionSearchContext, activeFieldActionBreakaway, applyFieldSignalResolutionNavigationHandoff, resolveFieldSignalBreakaway, activeInteractionPromptOwner, nightFeel, state, riskPremiumForDistance, bankRiskPremium, awardDeliveryBeat, snapshotJoeContact, createCaptureReview, recordCapture, falseRetreatSnapbackActionCopy, coverShredEscapeActionCopy, shouldPrepareExit, sprintHeld, cameraYaw, cameraRelativePoint, lookBackView, clearTouchInputs, courseZoneAt, playerInRough, turfStateAt, wetStateAt, sandStateAt, activeFootingNavigationOverride, recordJoeCut, trailEvidenceNearJoe, resolveTrailChain, nearestObstacleClearance, getPlayerEnvironmentState, lineBlockerBetween, acousticBlockersBetween, acousticMaterialForObstacle, worldToScreen, obstacleAtPosition, setHoleMessage, pushThreatCaption, addWorldEffect, updateJoeMowerEffects, joeVoice, triggerJoeBark, selectJoeCaptureDialogue, announceJoeState, joeBarkVisible, joeBacklogCourse, ensureJoeBrain, movementSoundReception, coverShredEscapePlan, collisionContactActivelyRefreshed, joeFacingSeesPoint, showTacticalPayoff, DREAD, sendJoeAhead, lyingInWaitPost, updateCloseEscape, recordEngagement, spatialViewEnabled, armCourseCameraBeat, setMotorLevel, playUiTone, playTransientTone, playNoiseBurst, playThreatCue, playRiskPremiumCue, playCrosswindCue, playCrosswindRunCue, playMowerBogCue, playSandChurnCue, playCaptureCue, frame } = env);
    },
    predatorTacticEvidence,
    predatorTacticCue,
    finishPredatorTactic,
    startPredatorTactic,
    updatePredatorTactics,
    applyPredatorTacticMovement,
    updateVerticalPassPressure,
    verticalPassCreepActive,
    updateJoeBacklogObservations,
    updateJoe,
    joeObstacleOnSegment,
    joeObstacleClearanceAt,
    joeNavigationPointClear,
    JOE_NAVIGATION_X_COUNT,
    JOE_NAVIGATION_Y_COUNT,
    JOE_NAVIGATION_CELL_COUNT,
    joeNavigationCellState,
    joeNavigationEdgeState,
    joeNavigationCellId,
    joeNavigationCellPoint,
    joeNavigationCellClear,
    joeNavigationEdgeClear,
    planJoeRoute,
    activePlayerGuidanceTarget,
    objectiveApproachCandidates,
    planObjectiveApproach,
    guidanceDirection,
    effectiveGuidanceDirection,
    collisionRecoveryWaypoint,
    rearNavigationCueState,
    rearNavigationCueVisible,
    updatePlayerNavigationGuide,
    joeVisibleInCourseView,
    tensionDirectorInterceptPoint,
    cancelTensionIntercept,
    stageTensionIntercept,
    executeTensionIntercept,
    setTensionPhase,
    suspenseProtected,
    reserveSuspenseAccent,
    ghostOwnsSuspenseBeat,
    canScheduleSuspenseAccent,
    updateEncounterRecovery,
    tensionOmenType,
    stageEnvironmentalOmen,
    stageSilentStalk,
    restartSilentStalk,
    updateTensionBeatState,
    maybeStageRearSighting,
    playAmbientTensionBeat,
    playerShelterIdentity,
    cancelCoverAudit,
    stageCoverAudit,
    executeCoverAudit,
    updateShelterMemory,
    updateTensionDirector,
    playHorrorCue,
    triggerHorrorEvent,
    triggerHorrorVisualFlash,
    updateHorrorDirector,
    enterCourseZone,
    triggerZoneSetPiece,
    zoneSetPiecePriority,
    playZoneSetPiece,
    updateZoneSetPiece,
    composureStateLabel,
    updateComposure,
    crosswindDirectionLabel,
    crosswindStrength,
    crosswindMasksFootsteps,
    crosswindCanStart,
    startCrosswindWarning,
    beginCrosswindCover,
    completeCrosswindRun,
    finishCrosswindCover,
    updateCrosswind,
    joePursuitIntensityMultiplier,
    joeCoursePressureMultiplier,
    moveJoeToward,
  };
}