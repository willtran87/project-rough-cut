/* Night Order modular subsystem (career-scoring.js) — extracted from game.js while preserving 100% deterministic behavior. */
export function createNightOrderCareerScoring(env) {
  let { clamp, smoothstep, inverseLerp, worldDistance, RUN_RULESET, REPEAT_CAPTURE_COACHING, OVERTIME_SCORE_MULTIPLIER, CHANGE_REQUEST_BONUS, BUNKER_TRAP_BONUS, DELIVERY_CHAIN_WINDOW, DELIVERY_CHAIN_MAX, DELIVERY_AWARD_QUEUE_MAX, DELIVERY_AWARD_QUEUED_DURATION, SHOT_CRAFT_PRESSURE_MIN_DISTANCE, SHOT_CRAFT_PRESSURE_MAX_DISTANCE, SHOT_CRAFT_BANK_MIN_ROLL, SHOT_CRAFT_LIE_SWITCH_MIN_ROLL, SHOT_CRAFT_BOOK, DELIVERY_FAMILY_CAPS, COURSE_ECHO_SAMPLE_SECONDS, MAX_COURSE_ECHO_SAMPLES, COURSE_ECHO_FINISH_CARD_SECONDS, NIGHT_ORDER_ACTIONS, activeRunVariant, validCourseEchoPath, state, saveCareer, overtimeUnlocked, portfolioUnlocked, shotCraftDefinition, shotCraftDiscovered, shotCraftBookComplete, performanceStampsFor, dossierPerfected, masterProductOwnerUnlocked, awardPerformanceStamps, gradeForScore, formatRunTime, courseEchoComparisonState, sprintHeld, courseZoneAt, addWorldEffect, statusRequestLocation, practiceDrillActive, drawText, strokeRect, playUiTone, playShotCraftCue, playShotCraftReadyCue } = env;
  function courseEchoComparisonSummary() {
    const comparison =
      courseEchoComparisonState();
    if (!comparison) {
      return null;
    }
    return {
      active: comparison.active,
      route: comparison.route,
      position: {
        x: Number(
          comparison.position.x.toFixed(
            2,
          ),
        ),
        y: Number(
          comparison.position.y.toFixed(
            2,
          ),
        ),
      },
      distance: Number(
        comparison.distance.toFixed(2),
      ),
      direction: comparison.direction,
      paceDeltaSeconds: Number(
        comparison.paceDelta.toFixed(2),
      ),
      pace: comparison.pace,
      finished: comparison.finished,
      racePhase: comparison.racePhase,
      nearTie: comparison.nearTie,
      finalSprint:
        comparison.finalSprint,
      recordScore:
        comparison.recordScore,
      projectedScore:
        comparison.projectedScore,
      projectedGrade:
        comparison.projectedGrade,
      projectionRoute:
        comparison.projectionRoute,
      scoreDelta:
        comparison.scoreDelta,
      resultState:
        comparison.resultState,
      projectedRecordBeating:
        comparison.projectedRecordBeating,
      recordSecondsRemaining: Number(
        comparison.recordSecondsRemaining.toFixed(
          2,
        ),
      ),
      recordFinishAgeSeconds: Number(
        comparison.recordFinishAge.toFixed(
          2,
        ),
      ),
      finishCardSecondsRemaining:
        Number(
          comparison.finishCardSecondsRemaining.toFixed(
            2,
          ),
        ),
      onScreen: comparison.onScreen,
      worldMarkerLabelVisible:
        comparison.worldMarkerLabelVisible,
      fieldCardVisible:
        comparison.fieldCardVisible,
      deferredBy:
        comparison.deferredBy,
    };
  }

  function courseEchoResultAdjudication(
    result,
  ) {
    if (
      !result ||
      result.echoScore === null ||
      result.echoTimeDelta === null
    ) {
      return null;
    }
    const scoreDelta =
      result.score - result.echoScore;
    const timeDelta =
      result.echoTimeDelta;
    const timeRelation =
      timeDelta < 0
        ? "faster"
        : timeDelta > 0
          ? "slower"
          : "tied";
    if (scoreDelta > 0) {
      return {
        outcome: "overtaken",
        basis: "score",
        recordScore: result.echoScore,
        scoreDelta,
        timeDeltaSeconds: timeDelta,
        timeRelation,
        headline:
          `ECHO OVERTAKEN // SCORE +${scoreDelta}`,
        detail:
          `SCORE DECIDES // PACE ${Math.abs(timeDelta).toFixed(1)}s ${timeDelta <= 0 ? "AHEAD" : "BEHIND"}`,
        color: "#83d3b7",
      };
    }
    if (scoreDelta < 0) {
      return {
        outcome: "held",
        basis: "score",
        recordScore: result.echoScore,
        scoreDelta,
        timeDeltaSeconds: timeDelta,
        timeRelation,
        headline:
          `ECHO HOLDS // SCORE -${Math.abs(scoreDelta)}`,
        detail:
          `SCORE DECIDES // PACE ${Math.abs(timeDelta).toFixed(1)}s ${timeDelta <= 0 ? "AHEAD" : "BEHIND"}`,
        color: "#df9864",
      };
    }
    if (timeDelta < 0) {
      return {
        outcome: "overtaken",
        basis: "time_tiebreak",
        recordScore: result.echoScore,
        scoreDelta: 0,
        timeDeltaSeconds: timeDelta,
        timeRelation,
        headline:
          "ECHO OVERTAKEN // SCORE TIED",
        detail:
          `${Math.abs(timeDelta).toFixed(2)}s FASTER // TIME TIEBREAK`,
        color: "#83d3b7",
      };
    }
    if (timeDelta > 0) {
      return {
        outcome: "held",
        basis: "time_tiebreak",
        recordScore: result.echoScore,
        scoreDelta: 0,
        timeDeltaSeconds: timeDelta,
        timeRelation,
        headline:
          "ECHO HOLDS // SCORE TIED",
        detail:
          `${Math.abs(timeDelta).toFixed(2)}s SLOWER // TIME TIEBREAK`,
        color: "#df9864",
      };
    }
    return {
      outcome: "matched",
      basis: "exact_tie",
      recordScore: result.echoScore,
      scoreDelta: 0,
      timeDeltaSeconds: 0,
      timeRelation,
      headline:
        "ECHO MATCHED // EXACT TIE",
      detail:
        "SCORE + TIME IDENTICAL // RECORD HOLDS",
      color: "#d6ca91",
    };
  }

  function courseEchoResultTimeCopy(
    result,
    adjudication,
  ) {
    if (!adjudication) {
      return formatRunTime(
        result.timeSeconds,
      );
    }
    if (
      adjudication.basis ===
        "time_tiebreak"
    ) {
      return `${formatRunTime(result.timeSeconds)} // ${Math.abs(adjudication.timeDeltaSeconds).toFixed(2)}s ${adjudication.timeRelation.toUpperCase()}`;
    }
    if (
      adjudication.basis ===
        "exact_tie"
    ) {
      return `${formatRunTime(result.timeSeconds)} // EXACT TIE`;
    }
    return `${formatRunTime(result.timeSeconds)} // PACE ${Math.abs(adjudication.timeDeltaSeconds).toFixed(1)}s ${adjudication.timeDeltaSeconds <= 0 ? "AHEAD" : "BEHIND"}`;
  }

  function drawCourseEchoComparison() {
    if (state.focusedHud && !state.hole.focus) return;
    const comparison =
      courseEchoComparisonState();
    if (
      !comparison ||
      !comparison.fieldCardVisible
    ) {
      return;
    }
    const panel = {
      x: 36,
      y: 151,
      width: 318,
      height: 59,
    };
    const accent =
      comparison.scoreDelta < 0
        ? "#df8e5f"
        : comparison.racePhase ===
        "photo_finish"
        ? "#f0df9a"
        : comparison.racePhase ===
            "final_sprint"
          ? "#e5a459"
          : comparison.racePhase ===
              "near_tie"
            ? "#cddca2"
            : comparison.racePhase ===
                "echo_finished"
              ? "#ddb36b"
              : comparison.pace ===
                  "ahead"
                ? "#80dcc4"
                : comparison.pace ===
                    "behind"
                  ? "#ddb36b"
                  : "#cbd9c5";
    const directionCopy =
      comparison.direction ===
        "BEAR LEFT"
        ? "< LEFT"
        : comparison.direction ===
            "BEAR RIGHT"
          ? "RIGHT >"
          : comparison.direction ===
              "TURN BACK"
            ? "V BACK"
            : "^ AHEAD";
    const paceCopy =
      comparison.scoreDelta === 0 &&
      (
        comparison.resultState ===
          "tiebreak_ahead" ||
        comparison.resultState ===
          "tiebreak_behind"
      )
        ? `${Math.abs(
            comparison.paceDelta,
          ).toFixed(2)}s ${comparison.resultState === "tiebreak_ahead" ? "AHEAD" : "BEHIND"}`
        : comparison.pace === "even"
        ? "EVEN"
        : `${Math.abs(
            comparison.paceDelta,
          ).toFixed(1)}s ${comparison.pace.toUpperCase()}`;
    const scoreCopy =
      comparison.scoreDelta > 0
        ? `FILE +${comparison.scoreDelta}`
        : comparison.scoreDelta < 0
          ? `FILE -${Math.abs(
              comparison.scoreDelta,
            )}`
          : comparison.resultState ===
                "score_tied"
            ? "FILE TIED"
            : comparison.resultState ===
                "tiebreak_ahead"
              ? "TIEBREAK +"
              : "TIEBREAK -";
    const railLeft = panel.x + 16;
    const railRight =
      panel.x + panel.width - 16;
    const railCenter =
      (railLeft + railRight) * 0.5;
    const railY = panel.y + 32;
    const markerX =
      railCenter +
      clamp(
        comparison.paceDelta / 6,
        -1,
        1,
      ) *
        (railRight - railLeft) *
        0.48;
    const emphasis =
      comparison.racePhase ===
          "photo_finish" ||
        comparison.racePhase ===
          "final_sprint"
        ? state.reducedMotion
          ? 1
          : 0.76 +
            (
              Math.sin(
                state.hole.elapsed * 9,
              ) +
              1
            ) *
              0.12
        : 1;
    const title =
      comparison.racePhase ===
        "echo_finished"
        ? "COURSE ECHO // RECORD FILED"
        : comparison.racePhase ===
            "photo_finish"
          ? "COURSE ECHO // TIME PHOTO FINISH"
          : comparison.racePhase ===
              "final_sprint"
              ? "COURSE ECHO // TIME FINAL SPRINT"
            : comparison.racePhase ===
                "near_tie"
              ? "COURSE ECHO // TIME DEAD EVEN"
              : `COURSE ECHO // ${comparison.route.toUpperCase()} FILE`;
    const status =
      comparison.racePhase ===
        "echo_finished"
        ? `TARGET +${comparison.recordScore}`
        : comparison.finalSprint
          ? `FILES ${comparison.recordSecondsRemaining.toFixed(1)}s`
          : paceCopy;
    env.ctx.save();
    env.ctx.fillStyle =
      "rgba(2,10,7,0.91)";
    env.ctx.fillRect(
      panel.x,
      panel.y,
      panel.width,
      panel.height,
    );
    strokeRect(
      panel.x,
      panel.y,
      panel.width,
      panel.height,
      accent,
      2,
    );
    if (emphasis < 1) {
      env.ctx.save();
      env.ctx.globalAlpha = emphasis;
      strokeRect(
        panel.x + 4,
        panel.y + 4,
        panel.width - 8,
        panel.height - 8,
        accent,
        1,
      );
      env.ctx.restore();
    }
    drawText(
      title,
      panel.x + 14,
      panel.y + 18,
      10,
      accent,
      "left",
      true,
    );
    drawText(
      status,
      panel.x +
        panel.width -
        14,
      panel.y + 18,
      10,
      accent,
      "right",
      true,
    );
    env.ctx.strokeStyle =
      "rgba(158,184,151,0.38)";
    env.ctx.lineWidth = 1;
    env.ctx.beginPath();
    env.ctx.moveTo(railLeft, railY);
    env.ctx.lineTo(railRight, railY);
    env.ctx.stroke();
    env.ctx.strokeStyle =
      "rgba(218,227,208,0.72)";
    env.ctx.beginPath();
    env.ctx.moveTo(railCenter, railY - 4);
    env.ctx.lineTo(railCenter, railY + 4);
    env.ctx.stroke();
    if (comparison.finished) {
      env.ctx.fillStyle = accent;
      env.ctx.globalAlpha = 0.58;
      env.ctx.fillRect(
        railLeft,
        railY - 2,
        (
          railRight - railLeft
        ) *
          clamp(
            comparison.finishCardSecondsRemaining /
              COURSE_ECHO_FINISH_CARD_SECONDS,
            0,
            1,
          ),
        4,
      );
      env.ctx.globalAlpha = 1;
    } else {
      env.ctx.fillStyle = accent;
      env.ctx.fillRect(
        Math.round(markerX) - 3,
        railY - 3,
        7,
        7,
      );
    }
    drawText(
      comparison.finished
        ? `RECORD +${comparison.recordScore} // REACH AN EXIT`
        : `${directionCopy} // ${Math.ceil(
            comparison.distance,
          )}m FROM YOU`,
      panel.x + 14,
      panel.y + 51,
      9,
      "#d9e2d1",
      "left",
      true,
    );
    if (!comparison.finished) {
      drawText(
        scoreCopy,
        panel.x +
          panel.width -
          14,
        panel.y + 51,
        9,
        comparison.scoreDelta < 0
          ? "#efad79"
          : comparison.scoreDelta > 0
            ? "#a5e1c3"
            : "#e4dcae",
        "right",
        true,
      );
    }
    drawText(
      comparison.finished
        ? "RECORD SET"
        : "AHEAD",
      railLeft,
      panel.y + 42,
      7,
      "#638d7e",
      "left",
    );
    drawText(
      comparison.finished
        ? "RUN LIVE"
        : "BEHIND",
      railRight,
      panel.y + 42,
      7,
      "#8c744d",
      "right",
    );
    env.ctx.restore();
  }

  function addCourseEchoSample(force = false) {
    const hole = state.hole;
    if (!hole || !Array.isArray(hole.courseEchoSamples)) {
      return;
    }
    const last =
      hole.courseEchoSamples[
        hole.courseEchoSamples.length - 1
      ];
    if (
      !force &&
      last &&
      hole.elapsed - last.t <
        COURSE_ECHO_SAMPLE_SECONDS
    ) {
      return;
    }
    const sample = {
      t: Number(hole.elapsed.toFixed(2)),
      x: Number(state.player.x.toFixed(2)),
      y: Number(state.player.y.toFixed(2)),
      d: Number(
        hole.travelDistance.toFixed(2),
      ),
    };
    if (
      force &&
      last &&
      Math.abs(sample.t - last.t) < 0.01
    ) {
      hole.courseEchoSamples[
        hole.courseEchoSamples.length - 1
      ] = sample;
      return;
    }
    if (
      hole.courseEchoSamples.length <
      MAX_COURSE_ECHO_SAMPLES
    ) {
      hole.courseEchoSamples.push(sample);
    } else if (force) {
      hole.courseEchoSamples[
        hole.courseEchoSamples.length - 1
      ] = sample;
    }
  }

  function careerRecordSummary(record) {
    if (!record) {
      return null;
    }
    return {
      score: record.score,
      timeSeconds: Number(
        record.timeSeconds.toFixed(2),
      ),
      grade: record.grade,
      route: record.route,
      variantId: record.variantId,
      overtime: record.overtime,
      echoSamples:
        record.ghostPath?.length || 0,
    };
  }

  function riskPremiumForDistance(distance) {
    const exposure = smoothstep(
      inverseLerp(30, 10, distance),
    );
    return 150 + Math.round(exposure * 250);
  }

  function riskTierForDistance(distance) {
    if (distance < 12) {
      return "razor";
    }
    if (distance < 18) {
      return "close";
    }
    return "break";
  }

  function bankRiskPremium(distance) {
    const hole = state.hole;
    if (hole.riskBreakBonuses.length >= 3) {
      hole.riskAward = null;
      return null;
    }
    const amount =
      riskPremiumForDistance(distance);
    const tier =
      riskTierForDistance(distance);
    hole.riskPremiumBanked += amount;
    hole.riskBreakBonuses.push(amount);
    hole.currentRiskPremium = amount;
    hole.riskAward = {
      amount,
      tier,
      age: 0,
      duration: 2.45,
    };
    awardDeliveryBeat(
      tier === "razor"
        ? "RAZOR CONTACT BREAK"
        : tier === "close"
          ? "CLOSE CONTACT BREAK"
          : "CONTACT BROKEN",
      tier === "razor"
        ? 170
        : tier === "close"
          ? 140
          : 110,
    );
    return hole.riskAward;
  }

  function deliveryMultiplier(
    chain,
  ) {
    return (
      1 +
      Math.max(
        0,
        chain - 1,
      ) *
        0.3
    );
  }

  function awardDeliveryBeat(
    label,
    baseAmount,
  ) {
    const hole = state.hole;
    if (
      !hole ||
      state.mode !== "first_hole"
    ) {
      return null;
    }
    const family =
      label.includes("REACHED")
        ? "zone"
        : label.includes("SPRINT REVIEW")
          ? "review"
        : label.includes("STATUS ACKNOWLEDGED")
          ? "status"
        : label.includes("SIGNAL BREAKAWAY") || label === "QUIET FIELD LOG"
          ? "field"
        : label.includes("PRESSURE CHIP") ||
            label.includes("DELIVERABLE BANK") ||
            label.includes("LIE SWITCH")
          ? "shotcraft"
        : label.includes("CROSSWIND")
          ? "weather"
        : label.includes("COUNTER-ROUTE")
          ? "intel"
        : label.includes("BLINDSIDE")
          ? "maneuver"
        : label.includes("NERVE HELD")
          ? "nerve"
        : label.includes("CADENCE")
          ? "cadence"
        : label.includes("RECOVERY") ||
            label.includes("BALL RECOVERED")
          ? "recovery"
          : label.includes("EVIDENCE")
            ? "evidence"
          : label.includes("BUNKER")
            ? "bunker"
            : label.includes("CONTACT")
              ? "contact"
              : label.includes("CHANGE REQUEST")
                ? "change"
                : "other";
    const familyCap =
      DELIVERY_FAMILY_CAPS[
        family
      ] ?? 1;
    const familyCount =
      hole.deliveryFamilyCounts[
        family
      ] || 0;
    if (
      familyCount >=
      familyCap
    ) {
      return null;
    }
    hole.deliveryFamilyCounts[
      family
    ] =
      familyCount + 1;
    hole.deliveryChain =
      hole.deliveryTimer > 0
        ? Math.min(
            DELIVERY_CHAIN_MAX,
            hole.deliveryChain + 1,
          )
        : 1;
    hole.deliveryPeak =
      Math.max(
        hole.deliveryPeak,
        hole.deliveryChain,
      );
    hole.deliveryTimer =
      DELIVERY_CHAIN_WINDOW;
    const multiplier =
      deliveryMultiplier(
        hole.deliveryChain,
      );
    const amount =
      Math.round(
        baseAmount * multiplier,
      );
    hole.deliveryBonus += amount;
    hole.deliveryEvents.push({
      label,
      amount,
      chain:
        hole.deliveryChain,
      family,
    });
    const award = {
      label,
      amount,
      chain:
        hole.deliveryChain,
      multiplier,
      age: 0,
      duration: 2.15,
      mergedCount: 1,
    };
    if (!hole.deliveryAward) {
      hole.deliveryAward = award;
    } else if (
      hole.deliveryAwardQueue.length <
      DELIVERY_AWARD_QUEUE_MAX
    ) {
      hole.deliveryAwardQueue.push({
        ...award,
        duration:
          DELIVERY_AWARD_QUEUED_DURATION,
      });
    } else {
      const queuedTail =
        hole.deliveryAwardQueue[
          hole.deliveryAwardQueue.length -
            1
        ];
      queuedTail.label =
        "DELIVERY STACK";
      queuedTail.amount += amount;
      queuedTail.chain =
        award.chain;
      queuedTail.multiplier =
        award.multiplier;
      queuedTail.mergedCount += 1;
      hole.deliveryAwardOverflowMerges +=
        1;
    }
    return award;
  }

  function shotCraftCandidate(
    shot,
    joeMode,
    joeDistance,
  ) {
    if (!shot) {
      return null;
    }
    if (
      joeMode === "chase" &&
      Number.isFinite(joeDistance) &&
      joeDistance >=
        SHOT_CRAFT_PRESSURE_MIN_DISTANCE &&
      joeDistance <=
        SHOT_CRAFT_PRESSURE_MAX_DISTANCE
    ) {
      return {
        ...shotCraftDefinition(
          "pressure",
        ),
      };
    }
    if (
      shot.impactObstacle &&
      shot.distance >=
        SHOT_CRAFT_BANK_MIN_ROLL
    ) {
      return {
        ...shotCraftDefinition(
          "bank",
        ),
      };
    }
    const distinctSurfaces =
      new Set(
        shot.surfaceSequence || [],
      );
    if (
      distinctSurfaces.size >= 2 &&
      shot.distance >=
        SHOT_CRAFT_LIE_SWITCH_MIN_ROLL
    ) {
      return {
        ...shotCraftDefinition(
          "lieSwitch",
        ),
      };
    }
    return null;
  }

  function shotCraftForRoll(roll) {
    if (
      !roll ||
      roll.drillAttempt ||
      roll.shotCraftAwarded
    ) {
      return null;
    }
    return shotCraftCandidate(
      roll,
      roll.joeModeAtCommit,
      roll.joeDistanceAtCommit,
    );
  }

  function shotCraftAimPreview(plan) {
    if (!plan) {
      return null;
    }
    const hole = state.hole;
    const joeDistance =
      worldDistance(
        hole.joe,
        state.player,
      );
    const candidate =
      shotCraftCandidate(
        plan,
        hole.joe.mode,
        joeDistance,
      );
    if (!candidate) {
      return null;
    }
    const familyCount =
      hole.deliveryFamilyCounts
        .shotcraft || 0;
    const runCap =
      DELIVERY_FAMILY_CAPS.shotcraft;
    const practiceBlocked =
      practiceDrillActive();
    const capped =
      familyCount >= runCap;
    return {
      ...candidate,
      eligible:
        !practiceBlocked && !capped,
      blockedReason:
        practiceBlocked
          ? "practice"
          : capped
            ? "run_cap"
            : null,
      joeDistance: Number(
        joeDistance.toFixed(2),
      ),
      familyCount,
      runCap,
      newDiscovery:
        !shotCraftDiscovered(
          candidate.id,
        ),
    };
  }

  function refreshShotCraftAimPreview(
    allowCue = true,
  ) {
    const aim = state.hole.ballAim;
    if (!aim.active) {
      return null;
    }
    const craft =
      shotCraftAimPreview(
        aim.preview,
      );
    aim.craftPreview = craft;
    if (
      allowCue &&
      craft?.eligible &&
      !aim.craftCueIds.includes(
        craft.id,
      )
    ) {
      aim.craftCueIds.push(craft.id);
      playShotCraftReadyCue(
        craft.id,
      );
    }
    return craft;
  }

  function awardShotCraft(
    roll,
    landedBall,
  ) {
    const craft =
      shotCraftForRoll(roll);
    roll.shotCraftAwarded = true;
    if (!craft) {
      return null;
    }
    const newDiscovery =
      !shotCraftDiscovered(
        craft.id,
      );
    const bookCompleteBefore =
      shotCraftBookComplete();
    const award =
      awardDeliveryBeat(
        newDiscovery
          ? `${craft.label} DISCOVERED`
          : craft.label,
        craft.bonus,
      );
    if (!award) {
      return null;
    }
    const event = {
      id: craft.id,
      label: craft.label,
      ballId: landedBall.id,
      amount: award.amount,
      chain: award.chain,
      x: landedBall.x,
      y: landedBall.y,
      previewMatched:
        landedBall.shotCraftPreview
          ?.eligible === true &&
        landedBall.shotCraftPreview
          .id === craft.id,
      newDiscovery,
      bookProgress:
        state.career.shotCraftBook
          .length +
        (newDiscovery ? 1 : 0),
      bookCompleted:
        newDiscovery &&
        !bookCompleteBefore &&
        state.career.shotCraftBook
          .length +
            1 >=
          SHOT_CRAFT_BOOK.length,
    };
    landedBall.shotCraft = {
      ...event,
    };
    state.hole.shotCraftEvents.push(
      event,
    );
    state.hole.shotCraftCounts[
      craft.id
    ] += 1;
    if (newDiscovery) {
      state.career.shotCraftBook.push(
        craft.id,
      );
      saveCareer();
    }
    addWorldEffect(
      "shot_craft",
      landedBall.x,
      landedBall.y,
      1.65,
      {
        label: newDiscovery
          ? `SHOT BOOK // ${craft.code}`
          : craft.label,
        color: craft.color,
      },
    );
    playShotCraftCue(craft.id);
    return event;
  }

  function cleanBreakRunLedger(
    hole = state.hole,
  ) {
    const completed = (
      hole?.fieldSignalBreakaway
        ?.completed || []
    ).filter(
      (id, index, entries) =>
        NIGHT_ORDER_ACTIONS.some(
          (action) =>
            action.id === id,
        ) &&
        entries.indexOf(id) ===
          index,
    );
    const deliveryBonus = (
      hole?.deliveryEvents || []
    ).reduce(
      (total, event) =>
        total +
        (
          event.family === "field"
            ? event.amount
            : 0
        ),
      0,
    );
    return {
      completed,
      count: completed.length,
      required:
        NIGHT_ORDER_ACTIONS.length,
      deliveryBonus,
      perfect:
        completed.length ===
        NIGHT_ORDER_ACTIONS.length,
    };
  }

  function cleanBreakDefeatPresentation(
    ledger = cleanBreakRunLedger(),
  ) {
    const visible = ledger.count > 0;
    return {
      ...ledger,
      visible,
      text: visible
        ? `DELIVERY BLOCKED // CLEAN SIGNALS ${ledger.count}/${ledger.required}`
        : "DELIVERY BLOCKED: FAILED JOE'S ACCEPTANCE REVIEW",
      presentation:
        "integrated_into_defeat_status_line_without_replacing_incident_coaching",
      persistence:
        "recognizes_this_run_only; retry starts a fresh station ledger",
    };
  }

  function cleanBreakHudPresentation(
    ledger = cleanBreakRunLedger(),
    attempts =
      state.hole
        ?.fieldSignalBreakaway
        ?.attempts || 0,
  ) {
    const visible =
      ledger.count > 0 ||
      attempts > 0;
    const tone = ledger.perfect
      ? "perfect"
      : ledger.count > 0
        ? "earned"
        : attempts > 0
          ? "missed"
          : "inactive";
    return {
      ...ledger,
      attempts,
      misses: Math.max(
        0,
        attempts - ledger.count,
      ),
      visible,
      text:
        `CLEAN ${ledger.count}/${ledger.required}`,
      tone,
      backgroundColor:
        tone === "perfect"
          ? "rgba(93,73,20,0.76)"
          : tone === "missed"
            ? "rgba(70,38,22,0.78)"
            : "rgba(20,55,38,0.78)",
      borderColor:
        tone === "perfect"
          ? "#efc95e"
          : tone === "missed"
            ? "#c9834c"
            : "#78bd93",
      textColor:
        tone === "perfect"
          ? "#f4d66d"
          : tone === "missed"
            ? "#e6a86e"
            : "#a5dfb7",
      placement:
        "right_side_of_existing_objective_row",
      hierarchy:
        "first attempt reveals the mastery badge; current objective retains instruction priority",
    };
  }

  function calculateRunResult(route) {
    const hole = state.hole;
    const variant = activeRunVariant();
    const timeBonus = Math.max(
      0,
      Math.round((270 - hole.elapsed) * 9),
    );
    const exposure =
      hole.maxDetection * 0.68 +
      Math.min(1, hole.pursuitSeconds / 50) * 0.32;
    const stealthBonus = Math.max(
      0,
      Math.round((1 - clamp(exposure, 0, 1)) * 1100),
    );
    const resourceBonus = hole.golfBalls * 180;
    const composureBonus = Math.min(
      400,
      Math.round(hole.crouchedSeconds * 4),
    );
    const recoveryBonus =
      Number.isFinite(hole.riskPremiumBanked)
        ? hole.riskPremiumBanked
        : Math.min(3, hole.chaseBreaks) * 150 +
          Math.min(3, hole.closeCalls) * 250;
    const routeBonus = 250;
    const changeRequestBonus =
      hole.changeRequestCollected
        ? CHANGE_REQUEST_BONUS
        : 0;
    const bunkerTrapBonus =
      Math.min(
        2,
        hole.sandTrapCount,
      ) *
      BUNKER_TRAP_BONUS;
    const deliveryBonus =
      Number.isFinite(
        hole.deliveryBonus,
      )
        ? hole.deliveryBonus
        : 0;
    const cleanBreakLedger =
      cleanBreakRunLedger(hole);
    const baseScore =
      3000 +
      timeBonus +
      stealthBonus +
      resourceBonus +
      composureBonus +
      recoveryBonus +
      changeRequestBonus +
      bunkerTrapBonus +
      deliveryBonus +
      routeBonus;
    const overtimeBonus = hole.overtime
      ? Math.round(
          baseScore *
            (OVERTIME_SCORE_MULTIPLIER - 1),
        )
      : 0;
    const score =
      baseScore + overtimeBonus;
    const grade = gradeForScore(score);
    const gradeLabels = {
      S: "SPRINT GOAL EXCEEDED",
      A: "ACCEPTED INCREMENT",
      B: "CONDITIONAL ACCEPTANCE",
      C: "REFINEMENT REQUIRED",
      D: "RETURNED TO BACKLOG",
    };
    return {
      route,
      variantId: variant.id,
      variantName: variant.name,
      variantNumber: variant.number,
      overtime: hole.overtime,
      scoreMultiplier: hole.overtime
        ? OVERTIME_SCORE_MULTIPLIER
        : 1,
      score,
      grade,
      gradeLabel: gradeLabels[grade],
      timeSeconds: hole.elapsed,
      ballsRemaining: hole.golfBalls,
      ballsRecovered: hole.ballsRecovered,
      changeRequestCollected:
        hole.changeRequestCollected,
      appealUsed: hole.appealUsed,
      appealCode:
        hole.appealDocument?.code || null,
      appealForfeitedBonus:
        hole.appealUsed
          ? CHANGE_REQUEST_BONUS
          : 0,
      appealActivationDistance:
        hole.appealActivationDistance,
      crosswindRuns:
        hole.crosswind.windRuns,
      crosswindMaskedSeconds:
        hole.crosswind.maskedSeconds,
      crosswindMaskedDistance:
        hole.crosswind.totalMaskedDistance,
      statusRequestOutcome:
        hole.statusRequest.outcome,
      statusAcknowledged:
        hole.statusRequest.outcome ===
        "acknowledged",
      statusEscalated:
        hole.statusRequest.outcome ===
        "escalated",
      statusResponseCancels:
        hole.statusRequest.responseCancels,
      statusRequestCode:
        hole.statusRequest.code,
      statusRequestLocation:
        hole.statusRequest.location
          ? {
              ...hole.statusRequest.location,
            }
          : null,
      sandTrapCount:
        hole.sandTrapCount,
      sandTrapSeconds:
        hole.sandTrapSeconds,
      sandSeconds:
        hole.sandSeconds,
      maxDetection: hole.maxDetection,
      pursuitSeconds: hole.pursuitSeconds,
      chaseCount: hole.chaseCount,
      chaseBreaks: hole.chaseBreaks,
      closeCalls: hole.closeCalls,
      razorCuts: hole.razorCuts || 0,
      nerveHolds:
        hole.nerveHold.completions,
      cadenceReads:
        hole.cadenceRead.completions,
      riskPremiumBanked: recoveryBonus,
      riskBreakBonuses:
        hole.riskBreakBonuses?.slice() || [],
      deliveryBonus,
      deliveryPeak:
        hole.deliveryPeak || 0,
      deliveryEvents:
        hole.deliveryEvents?.slice() || [],
      signalBreakawaysCompleted:
        cleanBreakLedger.completed,
      signalBreakawayCount:
        cleanBreakLedger.count,
      signalBreakawayRequired:
        cleanBreakLedger.required,
      signalBreakawayBonus:
        cleanBreakLedger.deliveryBonus,
      perfectSignalMask:
        cleanBreakLedger.perfect,
      shotCraftCount:
        hole.shotCraftEvents?.length || 0,
      shotCraftCounts: {
        ...(hole.shotCraftCounts || {
          pressure: 0,
          bank: 0,
          lieSwitch: 0,
        }),
      },
      shotCraftEvents:
        hole.shotCraftEvents?.map(
          (event) => ({ ...event }),
        ) || [],
      newShotCraftDiscoveries:
        hole.shotCraftEvents
          ?.filter(
            (event) =>
              event.newDiscovery,
          )
          .map((event) => event.id) ||
        [],
      shotCraftBookProgress:
        state.career.shotCraftBook
          .length,
      shotCraftBookCompleted:
        hole.shotCraftEvents?.some(
          (event) =>
            event.bookCompleted,
        ) || false,
      closestJoeDistance: Number.isFinite(
        hole.closestJoeDistance,
      )
        ? hole.closestJoeDistance
        : null,
      cleanRun: hole.chaseCount === 0,
      breakdown: {
        base: 3000,
        time: timeBonus,
        stealth: stealthBonus,
        resources: resourceBonus,
        composure: composureBonus,
        recovery: recoveryBonus,
        delivery: deliveryBonus,
        changeRequest:
          changeRequestBonus,
        bunker:
          bunkerTrapBonus,
        route: routeBonus,
        overtime: overtimeBonus,
      },
      newBest: false,
      previousBestScore: null,
      masteryUnlocked: false,
      newChangeRequestFiled: false,
      portfolioUnlocked: false,
      newPerformanceStamps: [],
      performanceStampProgress:
        performanceStampsFor(
          variant.id,
        ).length,
      dossierPerfected: false,
      masterProductOwnerUnlocked: false,
      echoRoute: null,
      echoScore: null,
      echoTimeDelta: null,
      echoOvertaken: false,
    };
  }

  function projectionGradeRank(grade) {
    return {
      D: 0,
      C: 1,
      B: 2,
      A: 3,
      S: 4,
    }[grade] ?? 0;
  }

  function projectionChangeReason(
    previousBreakdown,
    nextBreakdown,
    direction,
  ) {
    if (!previousBreakdown) {
      return "INITIAL FILE";
    }
    const labels = {
      time: "TIME COST",
      stealth: "ATTENTION COST",
      resources: "BALL COMMITTED",
      composure: "COMPOSURE",
      recovery: "RISK BANKED",
      delivery: "DELIVERY CHAIN",
      changeRequest: "CHANGE REQUEST",
      bunker: "BUNKER BAIT",
      overtime: "OVERTIME PREMIUM",
    };
    const preferred =
      direction === "up"
        ? [
            "changeRequest",
            "delivery",
            "recovery",
            "bunker",
            "resources",
            "composure",
            "overtime",
          ]
        : [
            "stealth",
            "resources",
            "time",
            "composure",
            "overtime",
          ];
    let bestKey =
      direction === "up"
        ? "composure"
        : "time";
    let bestMagnitude = -1;
    for (const key of preferred) {
      const delta =
        (nextBreakdown[key] || 0) -
        (previousBreakdown[key] || 0);
      const magnitude =
        direction === "up"
          ? delta
          : -delta;
      if (magnitude > bestMagnitude) {
        bestKey = key;
        bestMagnitude = magnitude;
      }
    }
    if (bestKey === "resources") {
      return direction === "up"
        ? "BALL RECOVERED"
        : "BALL COMMITTED";
    }
    return (
      labels[bestKey] ||
      "FILE UPDATED"
    );
  }

  function syncLiveProjection(
    result,
    announce = true,
  ) {
    const hole = state.hole;
    if (!hole || !result) {
      return;
    }
    const previousGrade =
      hole.liveProjection?.grade || null;
    const previousBreakdown =
      hole.liveProjection?.breakdown ||
      null;
    const nextRank =
      projectionGradeRank(
        result.grade,
      );
    const previousRank =
      previousGrade
        ? projectionGradeRank(
            previousGrade,
          )
        : nextRank;
    const gradeDirection =
      nextRank > previousRank
        ? "up"
        : nextRank < previousRank
          ? "down"
          : "steady";
    const changeActive =
      (
        hole.liveProjection
          ?.changeTimer || 0
      ) > 0 &&
      hole.liveProjection
        ?.direction !== "steady";
    const direction =
      gradeDirection !== "steady"
        ? gradeDirection
        : changeActive
          ? hole.liveProjection
              .direction
          : "steady";
    hole.liveProjection = {
      route:
        result.route || "shed",
      score: result.score,
      grade: result.grade,
      gradeLabel:
        result.gradeLabel,
      breakdown: {
        ...result.breakdown,
      },
      direction,
      reason:
        gradeDirection !== "steady"
          ? projectionChangeReason(
              previousBreakdown,
              result.breakdown,
              gradeDirection,
            )
          : changeActive
            ? hole.liveProjection
                .reason
            : "FILE HOLDING",
      changeTimer:
        announce &&
        previousGrade &&
        gradeDirection !== "steady"
          ? 2.8
          : Math.max(
              0,
              hole.liveProjection
                ?.changeTimer || 0,
            ),
    };
    if (
      announce &&
      previousGrade &&
      gradeDirection !== "steady"
    ) {
      playUiTone(
        gradeDirection === "up"
          ? 410
          : 154,
        0.085,
        gradeDirection === "up"
          ? 0.022
          : 0.016,
      );
    }
  }

  function updateLiveProjection(dt) {
    const hole = state.hole;
    if (!hole) {
      return;
    }
    if (hole.liveProjection) {
      const previousTimer =
        hole.liveProjection.changeTimer;
      hole.liveProjection.changeTimer =
        Math.max(
          0,
          hole.liveProjection
            .changeTimer - dt,
        );
      if (
        previousTimer > 0 &&
        hole.liveProjection
          .changeTimer === 0
      ) {
        hole.liveProjection.direction =
          "steady";
        hole.liveProjection.reason =
          "FILE HOLDING";
      }
    }
    hole.liveProjectionTimer -= dt;
    if (
      hole.liveProjectionTimer > 0
    ) {
      return;
    }
    hole.liveProjectionTimer = 0.2;
    const route =
      hole.keyCollected
        ? "shed"
        : hole.drainUnlocked
          ? "drain"
          : hole.liveProjection
              ?.route || "shed";
    syncLiveProjection(
      calculateRunResult(route),
      true,
    );
  }

  function recordRoundStart() {
    if (state.hole.attemptRecorded) {
      return;
    }
    state.hole.attemptRecorded = true;
    state.career.roundsStarted += 1;
    saveCareer();
  }

  function snapshotJoeContact(
    source,
    environment,
    playerDistance,
    moving,
  ) {
    state.hole.lastJoeContact = {
      source,
      at: state.hole.elapsed,
      zoneId: environment.zone.id,
      zoneName: environment.zone.name,
      surface: environment.turfLabel,
      sprinting:
        moving &&
        !state.hole.crouched &&
        sprintHeld(),
      crouched: state.hole.crouched,
      rough: environment.effectiveRough,
      sand: environment.sand,
      wet: environment.wet,
      hardCover: environment.hardCover,
      lightExposure: Number(
        environment.lightExposure.toFixed(
          2,
        ),
      ),
      noise: Number(
        state.hole.noise.toFixed(2),
      ),
      distance: Number(
        playerDistance.toFixed(1),
      ),
    };
  }

  function createCaptureReview(
    capturedDuringFiling,
  ) {
    const hole = state.hole;
    const currentZone =
      courseZoneAt(state.player.y);
    const contact =
      hole.lastJoeContact &&
      hole.elapsed -
          hole.lastJoeContact.at <=
        6.5
        ? hole.lastJoeContact
        : null;
    const zoneName =
      contact?.zoneName ||
      currentZone.name;
    const makeReview = (
      id,
      label,
      shortLabel,
      source,
      evidence,
      counterplay,
    ) => ({
      id,
      label,
      shortLabel,
      source,
      zoneId:
        contact?.zoneId ||
        currentZone.id,
      zoneName,
      evidence,
      counterplay,
      repeatCount: 1,
    });

    if (capturedDuringFiling) {
      return makeReview(
        "unsafe_filing",
        "UNSAFE FINAL FILING",
        "CLEAR FILING",
        "objective_commitment",
        `Joe reached the exit while Final Filing was active in ${zoneName}.`,
        "Create distance or divert Joe before filing; movement can abort the attempt.",
      );
    }
    if (hole.distraction?.kind === "cart_timer" && worldDistance(state.player,hole.distraction)<22) {
      return makeReview("waited_at_timer","STAYED WITH THE DISTRACTION","LEAVE THE CART","environmental_lure",
        "The cart timer rang while you were still beside it.",
        "Wind the timer, then use its four-second delay to move behind different cover.");
    }
    if (
      contact?.source === "sight"
    ) {
      if (
        contact.lightExposure >= 0.36
      ) {
        return makeReview(
          "floodlight_exposure",
          "FLOODLIGHT EXPOSURE",
          "LEAVE LIGHT",
          "sight",
          `The ${zoneName} light held your silhouette at ${Math.round(contact.distance)}m.`,
          "Leave the lit lane, crouch in rough, or put solid cover between you and Joe.",
        );
      }
      if (contact.sprinting) {
        return makeReview(
          "open_lane_sprint",
          "OPEN-LANE SPRINT",
          "COVER SPRINT",
          "sight",
          `Joe held sight while you sprinted across ${zoneName}.`,
          "Sprint between cover, not through Joe's view; stop once attention begins rising.",
        );
      }
      if (
        contact.rough &&
        !contact.crouched
      ) {
        return makeReview(
          "upright_rough",
          "UPRIGHT IN ROUGH",
          "CROUCH ROUGH",
          "sight",
          `Standing movement exposed you inside ${contact.surface}.`,
          "Crouch in rough and let attention fall. Use solid cover to break Joe's sightline.",
        );
      }
      return makeReview(
        "held_sightline",
        "SIGHTLINE HELD",
        "BREAK SIGHT",
        "sight",
        `Joe maintained visual contact through ${zoneName}.`,
        "Break sight behind solid cover, then stay quiet until Joe loses the trail.",
      );
    }
    if (
      contact?.source === "sound"
    ) {
      if (contact.sand) {
        return makeReview(
          "bunker_noise",
          "BUNKER NOISE",
          "LEAVE SAND",
          "sound",
          `Your ${contact.surface} crossing stayed audible at ${Math.round(contact.distance)}m.`,
          "Cross sand only after a lure; crouch or return to fairway when Joe reacts.",
        );
      }
      if (contact.sprinting) {
        return makeReview(
          "sprint_noise",
          "SPRINT NOISE",
          "CROUCH / STOP",
          "sound",
          `Your sprint remained inside Joe's hearing range in ${zoneName}.`,
          "Stop or crouch when the mower reacts; resume only after attention falls.",
        );
      }
      if (contact.rough) {
        return makeReview(
          "rough_rustle",
          "ROUGH RUSTLE",
          "CHANGE TURF",
          "sound",
          `Upright movement made ${contact.surface} betray your route.`,
          "Crouch through rough or cross onto Joe's quieter cut strip to end the noise.",
        );
      }
      return makeReview(
        "audible_movement",
        "AUDIBLE MOVEMENT",
        "STOP / LISTEN",
        "sound",
        `Joe followed movement noise through ${zoneName}.`,
        "Stop, crouch, or change direction when the mower reacts to sound.",
      );
    }
    if (
      contact?.source === "trail" ||
      hole.trailChain > 0 ||
      hole.trailWarningTimer > 0
    ) {
      return makeReview(
        "trail_chain",
        "TRAIL CHAIN",
        "CROSS CUT",
        "trail",
        `Joe followed ${Math.max(1, hole.trailChain)} physical print${hole.trailChain === 1 ? "" : "s"} into ${zoneName}.`,
        "Cross fairway or Joe's cut turf to break the print chain before hiding.",
      );
    }
    return makeReview(
      "blind_corner",
      "BLIND CORNER",
      "LISTEN FIRST",
      "proximity",
      `Joe reached you without a fresh sight, sound, or trail signal in ${zoneName}.`,
      "Use Listening Focus before blind turns and keep a second cover route available.",
    );
  }

  function recordCapture(
    review,
  ) {
    state.career.captures += 1;
    if (state.hole.overtime) {
      state.career.overtimeCaptures += 1;
    }
    if (review) {
      const repeated =
        state.career
          .lastCaptureCause ===
        review.id;
      state.career.captureCauseStreak =
        repeated
          ? Math.min(
              99,
              state.career
                .captureCauseStreak + 1,
            )
          : 1;
      state.career.lastCaptureCause =
        review.id;
      review.repeatCount =
        state.career.captureCauseStreak;
      const coaching =
        REPEAT_CAPTURE_COACHING[
          review.id
        ];
      if (
        coaching &&
        review.repeatCount >= 2
      ) {
        review.coachingMode =
          review.repeatCount >= 3
            ? "recovery_drill"
            : "guided_adjustment";
        review.counterplay =
          review.repeatCount >= 3
            ? coaching.drill
            : coaching.adjustment;
      } else {
        review.coachingMode =
          "counterplan";
      }
    }
    saveCareer();
  }

  function recordVictory(route) {
    if (state.hole.rehearsal || state.hole.recordRulesChanged) return {...calculateRunResult(route),newBest:false,previousBestScore:null,unranked:true};
    addCourseEchoSample(true);
    const result = calculateRunResult(route);
    const echoRecord =
      state.hole.courseEchoRecord;
    if (echoRecord) {
      result.echoRoute = echoRecord.route;
      result.echoScore = echoRecord.score;
      result.echoTimeDelta =
        result.timeSeconds -
        echoRecord.timeSeconds;
      result.echoOvertaken =
        result.score > echoRecord.score ||
        (
          result.score === echoRecord.score &&
          result.timeSeconds <
            echoRecord.timeSeconds
        );
    }
    awardPerformanceStamps(result);
    const masteredBefore =
      overtimeUnlocked();
    const portfolioBefore =
      portfolioUnlocked();
    const storedPrevious = result.overtime ? state.career.overtimeBest : state.career.routes[route];
    const sameRules = record => record && record.ruleset === RUN_RULESET && record.pressure === state.pursuitIntensity && record.variantId === result.variantId && record.route === route && record.overtime === result.overtime;
    const previous = [storedPrevious, ...(state.career.legacyRecords || [])].filter(sameRules).sort((a,b)=>b.score-a.score || a.timeSeconds-b.timeSeconds)[0] || null;
    if(storedPrevious && !sameRules(storedPrevious)) {
      const signature = r => [r.ruleset,r.pressure,r.variantId,r.route,r.overtime].join("|");
      const history = (state.career.legacyRecords || []).filter(r=>signature(r)!==signature(storedPrevious));
      state.career.legacyRecords = [...history,storedPrevious].slice(-64);
    }
    result.previousBestScore = previous?.score || null;
    result.newBest =
      !previous ||
      result.score > previous.score ||
      (result.score === previous.score &&
        result.timeSeconds < previous.timeSeconds);
    state.career.escapes += 1;
    state.career.lastCaptureCause =
      null;
    state.career.captureCauseStreak =
      0;
    if (result.overtime) {
      state.career.overtimeEscapes += 1;
    } else if (
      !state.career.completedVariants.includes(
        result.variantId,
      )
    ) {
      state.career.completedVariants.push(
        result.variantId,
      );
    }
    result.masteryUnlocked =
      !masteredBefore &&
      overtimeUnlocked();
    result.newChangeRequestFiled =
      result.changeRequestCollected &&
      !state.career.filedChangeRequests.includes(
        result.variantId,
      );
    if (result.newChangeRequestFiled) {
      state.career.filedChangeRequests.push(
        result.variantId,
      );
    }
    result.portfolioUnlocked =
      !portfolioBefore &&
      portfolioUnlocked();
    if (result.portfolioUnlocked) {
      state.portfolioVariantId =
        result.variantId;
      state.career.selectedVariantId =
        result.variantId;
    }
    if (
      result.newBest &&
      result.overtime
    ) {
      state.career.overtimeBest = {
        ruleset: RUN_RULESET, pressure: state.pursuitIntensity,
        route,
        score: result.score,
        grade: result.grade,
        timeSeconds: result.timeSeconds,
        variantId: result.variantId,
        overtime: true,
        ghostPath:
          validCourseEchoPath(
            state.hole.courseEchoSamples,
          ),
      };
    } else if (result.newBest) {
      state.career.routes[route] = {
        ruleset: RUN_RULESET, pressure: state.pursuitIntensity,
        route,
        score: result.score,
        grade: result.grade,
        timeSeconds: result.timeSeconds,
        variantId: result.variantId,
        overtime: false,
        ghostPath:
          validCourseEchoPath(
            state.hole.courseEchoSamples,
          ),
      };
    }
    saveCareer();
    return result;
  }
  return {
    __bind() {
      ({ clamp, smoothstep, inverseLerp, worldDistance, RUN_RULESET, REPEAT_CAPTURE_COACHING, OVERTIME_SCORE_MULTIPLIER, CHANGE_REQUEST_BONUS, BUNKER_TRAP_BONUS, DELIVERY_CHAIN_WINDOW, DELIVERY_CHAIN_MAX, DELIVERY_AWARD_QUEUE_MAX, DELIVERY_AWARD_QUEUED_DURATION, SHOT_CRAFT_PRESSURE_MIN_DISTANCE, SHOT_CRAFT_PRESSURE_MAX_DISTANCE, SHOT_CRAFT_BANK_MIN_ROLL, SHOT_CRAFT_LIE_SWITCH_MIN_ROLL, SHOT_CRAFT_BOOK, DELIVERY_FAMILY_CAPS, COURSE_ECHO_SAMPLE_SECONDS, MAX_COURSE_ECHO_SAMPLES, COURSE_ECHO_FINISH_CARD_SECONDS, NIGHT_ORDER_ACTIONS, activeRunVariant, validCourseEchoPath, state, saveCareer, overtimeUnlocked, portfolioUnlocked, shotCraftDefinition, shotCraftDiscovered, shotCraftBookComplete, performanceStampsFor, dossierPerfected, masterProductOwnerUnlocked, awardPerformanceStamps, gradeForScore, formatRunTime, courseEchoComparisonState, sprintHeld, courseZoneAt, addWorldEffect, statusRequestLocation, practiceDrillActive, drawText, strokeRect, playUiTone, playShotCraftCue, playShotCraftReadyCue } = env);
    },
    courseEchoComparisonSummary,
    courseEchoResultAdjudication,
    courseEchoResultTimeCopy,
    drawCourseEchoComparison,
    addCourseEchoSample,
    careerRecordSummary,
    riskPremiumForDistance,
    riskTierForDistance,
    bankRiskPremium,
    deliveryMultiplier,
    awardDeliveryBeat,
    shotCraftCandidate,
    shotCraftForRoll,
    shotCraftAimPreview,
    refreshShotCraftAimPreview,
    awardShotCraft,
    cleanBreakRunLedger,
    cleanBreakDefeatPresentation,
    cleanBreakHudPresentation,
    calculateRunResult,
    projectionGradeRank,
    projectionChangeReason,
    syncLiveProjection,
    updateLiveProjection,
    recordRoundStart,
    snapshotJoeContact,
    createCaptureReview,
    recordCapture,
    recordVictory,
  };
}