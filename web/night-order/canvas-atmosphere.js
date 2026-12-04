/* Night Order modular subsystem (canvas-atmosphere.js) — extracted from game.js while preserving 100% deterministic behavior. */
export function createNightOrderCanvasAtmosphere(env) {
  let { clamp, lerp, smoothstep, hash, worldDistance, canvas, mainCtx, WIDTH, HEIGHT, renderFrameCache, PERFORMANCE_STAMPS, RUN_RULESET, COURSE_MAP_ENABLED, assetLoading, pumpAssetQueue, drawableImage, art, holeArt, shadowJoeArt, horrorFlashJoeArt, screenTearCourseArt, defeatArt, shedEscapeTableauArt, drainEscapeTableauArt, effectQualityScale, JOE_CAPTURE_LINES, SHADOW_JOE_SOURCE, COURSE_LENGTH, OVERTIME_SCORE_MULTIPLIER, CHANGE_REQUEST_BONUS, BUNKER_TRAP_BONUS, DELIVERY_CHAIN_WINDOW, DELIVERY_CHAIN_MAX, SHED_EXIT, DRAIN_EXIT, NIGHT_ORDER_ACTIONS, COURSE_ZONES, fieldSignalBreakawayMissCanPresent, fieldSignalBreakawayRailPresentation, fieldSignalBreakawayRewardCanPresent, holeMessageForPresentation, fieldInteractionPromptOwnsBottomRail, COURSE_FLOODLIGHTS, PRIMARY_FLOODLIGHT, RUN_VARIANTS, activeRunVariant, activeKeyPoint, activeSprinklerPoint, nightOrderActionCompleted, completedNightOrderActionCount, nightOrderActionsComplete, nextNightOrderAction, activeNightOrderHandoff, activeFieldActionSignal, activeFieldActionBreakaway, fieldBreakawayHoldOwnsBottomRail, activeStatusRequestSpatialConsequence, golfBallInventoryLabel, activeInteractionPromptOwner, activeChangeRequest, activeSprintReviews, state, portfolioUnlocked, shotCraftDefinition, performanceStampsFor, dossierPerfected, masterProductOwnerUnlocked, gradeColor, courseEchoComparisonState, courseEchoResultAdjudication, courseEchoResultTimeCopy, drawCourseEchoComparison, deliveryMultiplier, cleanBreakDefeatPresentation, cleanBreakHudPresentation, calculateRunResult, inputCopy, clockedOutReturnPrompt, keyboardBindingLabel, keyboardMovementCopy, drawImageCover, cachedHorrorOverlay, drawCloudMoonlightGrade, drawCourseBackdrop, drawMotes, drawScreenTexture, drawResponsiveClubhouse, exitRouteHudSummary, objectiveActionHudSummary, drawFieldIcon, courseZoneAt, footingHazardBypassGuidance, floodlightPower, floodlightPowerAt, getPlayerEnvironmentState, applyCourseCameraTransform, courseLocomotionState, drawLateralCameraFeedback, drawForwardMotionFeedback, drawSecondWindFeedback, drawBlindsideTransferPath, drawBlindsideTransferFeedback, worldToScreen, openingMovementCueActive, openingMovementMessageDeferredByPanel, firstPersonHudExpanded, activeHudPresentationFocus, drawThreatCaptions, drawJoeBark, escapeRouteLabel, emergencyAppealState, emergencyAppealOwnsSignalLane, golfAimOwnsSignalLane, nerveHoldOwnsSignalLane, cutTraceScanOwnsSignalLane, cutTraceOwnsSignalLane, listeningSearchReadOwnsSignalLane, nearestNoiseHazard, effectiveGuidanceDirection, crosswindStrength, drawWorldMarker, drawFieldBreakawayHoldPanel, drawPracticeBell, drawWorldInteractable, drawCourseCollisionFootprints, drawNearbyBlockerCallouts, drawCollisionContactOverlay, collisionRecoveryWorldRoutePresentation, drawRearNavigationCue, drawCourseBoundaryRopes, drawCourseWayfindingStakes, drawPerspectiveCourse, drawDeadGreenGround, drawFootingHazards, drawFootingHazardApproachCue, drawBunkerSand, drawWetTurf, drawPlayerGroundResponses, drawCourseEchoTrail, drawTurfMarks, drawRecoverableGolfBalls, drawChangeRequest, drawAppealDocument, drawLayeredCourseEntities, drawForegroundFringe, drawZoneSetPieceWorld, drawComposureFeedback, drawJoeThreatBeam, drawJoeWorldLabel, drawCourseMiniMap, drawMovementFeedback, drawMowerWorldParticles, drawStatusRequestSpatialFootprint, drawStatusRequestRearEdgeCue, drawWorldEffects, drawGolfBallTactics, drawPursuitEffects, drawTensionOmen, drawSuspenseEffects, drawNearMowerDebris, drawConcealmentEffects, drawJoeStateBanner, drawTutorialBriefing, drawListeningFocus, drawCadenceForecast, drawCadenceForecastCompass, drawCutTraceMemory, drawCutTraceFeedback, drawContactBreakFeedback, drawAppealReviewFeedback, drawStatusRequestFeedback, drawRiskPremiumAward, drawDeliveryAward, drawTouchControls, drawLookBackFeedback, changeRequestHudStatus, courseAttentionPresentation, compactMapRoutePresentation, gameplayReadability, wrapReadableText, drawReadableRail, escapeReadiness, tacticalPayoffVisible, rebuildChoicePresentation, drawRebuiltHud, drawCalibration, runStyleSummary, FIELD_NOTES, stationPlan, survivalThreatRead, experienceCoaching, routeThreadVisible, spatialViewEnabled, drawResultCameraBeat, drawSpatialFirstHole, drawText, fittedTextSize, strokeRect, polygon } = env;
  function focusedSurvivalPresentation(environment = state.hole.environment || getPlayerEnvironmentState()) {
    const action = playerNextActionPresentation(), h = state.hole;
    const filing = h.escapeFiling.active || h.escapeFiling.sealing;
    const compact = gameplayReadability().compact;
    const font = compact ? Math.min(34, gameplayReadability().fontSize) : 18 * state.uiScale;
    const access = h.keyCollected && h.drainUnlocked ? "BOTH EXITS" : h.keyCollected ? "KEY:SHED" : h.drainUnlocked ? "VALVE:DRAIN" : "KEY/VALVE?";
    const route = compactMapRoutePresentation();
    const memory = h.joe.mode === "chase" || h.joe.mode === "search";
    const cover = h.hasLineOfSight ? "EXPOSED" : environment.blocker ? filing ? "COVERED" : memory ? "COVERED; LAST SPOT KNOWN" : "COVERED; MOVE QUIETLY" : environment.effectiveRough ? h.crouched ? "CONCEALED IN ROUGH" : filing ? "IN ROUGH" : "CROUCH IN ROUGH" : "OPEN GROUND";
    const read = survivalThreatRead(environment);
    const distantEvidence = read.text === "JOE IS CHECKING OLD EVIDENCE";
    const threat = h.joe.mode === "chase" ? h.hasLineOfSight ? "SEES YOU" : "LAST SPOT" : h.hasLineOfSight && h.detection > .12 ? "SPOTTING YOU" : h.detectionSource === "sound" && h.detection > .12 ? "HEARD YOU" : distantEvidence ? "OLD EVIDENCE" : h.detectionSource === "trail" ? "FOUND TRACKS" : h.detectionSource === "wake" ? "SAW MOVEMENT" : h.joe.mode === "search" ? "SEARCHING" : h.joe.mode === "investigate" ? "SOUND CHECK" : "PATROLLING";
    const advice = h.escapeFiling.sealing ? "RELEASE AUTHORIZED" : filing ? h.joe.mode === "chase" || h.hasLineOfSight ? "MOVE TO CANCEL IF UNSAFE" : "HOLD STILL UNTIL FILED" : h.joe.mode === "chase" ? h.hasLineOfSight ? "BREAK SIGHT WITH COVER" : "CHANGE YOUR ROUTE" : distantEvidence ? "KEEP MOVING QUIETLY" : h.detectionSource === "trail" ? "LEAVE ROUGH; CHANGE ROUTE" : h.detectionSource === "wake" ? "LEAVE THE OPEN LANE" : h.joe.mode === "search" ? "LEAVE YOUR LAST SPOT" : h.joe.mode === "investigate" ? "MOVE QUIETLY NOW" : h.hasLineOfSight ? "GET BEHIND COVER" : "SCOUT THE NEXT COVER";
    return {compact,font,action,route,cover,threat,advice,color:read.color,access,filing,
      progress:`${action.exitReadiness.checks}/3 CHECKS | ${access} | ${h.golfBalls} BALLS`,
      navigation:["field_signal_breakaway","filing","authorized"].includes(action.phase) ? action.coaching : !routeThreadVisible() ? inputCopy(`HOLD ${keyboardBindingLabel("focus")} TO LISTEN`,"HOLD LT TO LISTEN","HOLD LISTEN") : `ROUTE: ${route.direction}`,
      payoff: tacticalPayoffVisible() ? h.tacticalPayoff : null,
      mapExpanded: Boolean(h.mapOpen || h.focus), layout: "two_line_contextual_threat", bounds:{left:{x:24,y:22,width:650,height:78},right:{x:772,y:22,width:484,height:78}}};
  }

  function drawFocusedSurvivalHud(environment) { drawRebuiltHud(environment); }

  function playerNextActionPresentation() {
    const hole = state.hole;
    const next = objectiveActionHudSummary();
    const completedNow = Boolean(hole.nightOrderActivation?.timer > 0);
    const count = completedNightOrderActionCount();
    const exit = hole.keyCollected ? "KEY HELD" : hole.drainUnlocked ? "VALVE OPEN" : "EXIT LOCKED";
    const progress = completedNow
      ? `CHECK ${count}/3 COMPLETE`
      : `CHECKS ${count}/3 // ${exit}`;
    let text = next.text;
    if (next.phase === "authorized") text = "ESCAPE SECURED";
    else if (next.phase === "filing") text = "HOLD STILL TO ESCAPE";
    else if (["collision_recovery", "footing_escape"].includes(next.phase)) text = next.text.split(" // ")[0];
    else if (next.phase === "field_signal_breakaway") text = next.availability === "tactical_route"
      ? `REACH ${next.targetLabel}` : "HOLD STILL IN COVER";
    else if (hole.joe.mode === "chase" && hole.hasLineOfSight) text = "BREAK JOE'S SIGHTLINE";
    else if (next.phase === "blocked") text = nightOrderActionsComplete() ? "SECURE KEY OR VALVE" : "FINISH FIELD CHECKS";
    else if (next.availability === "ready") {
      const verb = {"audit-bell":"RING BELL", "field-log":"STAMP LOG", "release-review":"SIGN RELEASE",
        "shed-key":"COLLECT KEY", "sprinkler":"OPEN DRAIN", "maintenance-shed":"ESCAPE THROUGH SHED", "drain-exit":"ESCAPE THROUGH DRAIN"}[next.targetId];
      const readyVerb = next.targetId === "field-log" && stationPlan(NIGHT_ORDER_ACTIONS[1]).active ? "FILE QUIETLY" : verb;
      text = readyVerb ? inputCopy(`${keyboardBindingLabel("interact")}: ${readyVerb}`, `A: ${readyVerb}`, `USE: ${readyVerb}`) : next.text.replace(/\s+/g, " ");
    }
    else if (next.targetLabel) text = {"audit-bell":"RING THE AUDIT BELL · 1 OF 3", "field-log":"FIND LOG · CHECK 2", "release-review":"FIND RELEASE · CHECK 3",
      "shed-key":"FIND THE SHED KEY", "sprinkler":"FIND THE DRAIN VALVE", "maintenance-shed":"REACH THE SHED EXIT", "drain-exit":"REACH THE DRAIN EXIT"}[next.targetId] || `REACH ${next.targetLabel}`;
    return {text, progress, completedNow, phase: next.phase, targetId: next.targetId, coaching: experienceCoaching(next), exitReadiness: escapeReadiness()};
  }

  function drawCompactSurvivalHud(environment) {
    const hole = state.hole;
    const font = gameplayReadability().fontSize;
    const action = playerNextActionPresentation();
    const title = action.text;
    const clean = cleanBreakHudPresentation();
    const evidence = hole.changeRequestCollected || hole.appealUsed
      ? changeRequestHudStatus(hole)
      : clean.visible ? clean.text : environment.turfLabel;
    env.ctx.fillStyle = "rgba(2,12,8,0.96)";
    env.ctx.fillRect(36, 34, 560, 154);
    strokeRect(36, 34, 560, 154, hole.joe.mode === "chase" ? "#f07850" : "#81b997", 2);
    drawText(title, 54, 66, font, "#f0ebd6", "left", true);
    drawText(action.progress, 54, 102, font, action.completedNow ? "#a3efb8" : "#e5bb78", "left", true);
    const inventory = golfBallInventoryLabel();
    drawText(inventory, 54, 138, font, "#e5ebdb", "left", true);
    drawText(evidence, 54, 174, font, "#9ed5b7", "left", true);

    const attention = hole.joe.mode === "chase" ? Math.max(0.72, hole.detection) : hole.detection;
    const read = courseAttentionPresentation(environment, attention);
    const x = WIDTH - 362;
    const width = 326;
    env.ctx.fillStyle = "rgba(2,12,8,0.96)";
    env.ctx.fillRect(x, 34, width, 164);
    strokeRect(x, 34, width, 164, read.color, 2);
    drawText(`JOE ${Math.round(worldDistance(hole.joe, state.player))}m`, x + 16, 66, font, "#f0ebd6", "left", true);
    env.ctx.fillStyle = "#243a2c";
    env.ctx.fillRect(x + 16, 79, width - 32, 16);
    env.ctx.fillStyle = attention > 0.68 ? "#f07850" : "#dca355";
    env.ctx.fillRect(x + 16, 79, (width - 32) * attention, 16);
    const status = wrapReadableText(read.text, font, width - 32);
    // Preserve the full evidence source; the panel grows if a rare status needs it.
    const height = Math.max(164, 76 + status.length * (font + 5));
    if (height > 164) {
      env.ctx.fillStyle = "rgba(2,12,8,0.96)";
      env.ctx.fillRect(x, 198, width, height - 164);
    }
    status.forEach((line, index) => drawText(line, x + 16, 122 + index * (font + 5),
      font, read.color, "left", true));
  }

  function drawFirstHoleOverlay() {
    const hole = state.hole;
    const readability = gameplayReadability();
    const variant = activeRunVariant();
    const exitRouteSummary =
      exitRouteHudSummary();
    const objectiveActionSummary =
      objectiveActionHudSummary();
    const playerDistance = worldDistance(hole.joe, state.player);
    const environment = hole.environment || getPlayerEnvironmentState();
    const inRough = environment.effectiveRough;
    const objective =
      playerNextActionPresentation().text;
    const expandedHud =
      firstPersonHudExpanded();
    const activeStampCount =
      performanceStampsFor(
        variant.id,
      ).length;
    const cleanBreakHud =
      cleanBreakHudPresentation();
    const changeRequestStatus =
      changeRequestHudStatus(hole);
    const masteryStatus =
      hole.overtime
        ? "OVERTIME"
        : masterProductOwnerUnlocked()
          ? "MASTER"
          : portfolioUnlocked()
            ? "OVERRIDE"
            : "";

    const waterStatus =
      hole.sprinklerSoakTimer > 0
        ? `  •  WATER ${Math.ceil(hole.sprinklerSoakTimer)}s`
        : "";
    const windStatus =
      hole.crosswind.phase === "active"
        ? `  •  WIND ${Math.ceil(hole.crosswind.timer)}s`
        : hole.crosswind.phase === "warning"
          ? "  •  WIND BUILDING"
          : "";
    const reviewStatus =
      `  •  REVIEWS ${hole.reviewsCleared.length}/${activeSprintReviews().length}`;
    const terrainStatus =
      expandedHud
        ? `${environment.zone.name}  •  ${environment.turfLabel}${waterStatus}${windStatus}${reviewStatus}  •  ORDER ${String(variant.number).padStart(2, "0")}${masteryStatus ? `  •  ${masteryStatus}` : ""}`
        : `${environment.turfLabel}  •  ${environment.coverQuality.toUpperCase()}${waterStatus}${windStatus}`;
    const terrainColor =
      environment.sand
        ? "#e3b96f"
      : environment.wet
        ? "#8fd4ca"
        : environment.hardCover && hole.crouched
        ? "#9fd285"
        : environment.lightExposure > 0.15
          ? "#f2a250"
          : environment.mowed
            ? "#d4c45e"
          : inRough
            ? "#d5b25f"
            : "#9fac92";

    if (state.focusedHud) {
      drawFocusedSurvivalHud(environment);
    } else if (readability.compact) {
      drawCompactSurvivalHud(environment);
    } else {
      if (expandedHud) {
        env.ctx.fillStyle = "rgba(2,8,5,0.86)";
        env.ctx.fillRect(36, 34, 430, 224);
        strokeRect(36, 34, 430, 224, hole.joe.mode === "chase" ? "#c84627" : "#687e4a", 2);
        drawText(
          `HOLE 1 — ${variant.shortName}`,
          62,
          76,
          29,
          "#efebcd",
          "left",
          true,
        );
        drawText(
          changeRequestStatus,
          446,
          75,
          11,
          hole.appealUsed
            ? "#b98062"
            : hole.changeRequestCollected
            ? emergencyAppealState().eligible
              ? "#f2bd67"
              : "#8fc58b"
            : "#e69355",
          "right",
          true,
        );
        drawText(
          objective,
          62,
          112,
          cleanBreakHud.visible
            ? fittedTextSize(
                objective,
                16,
                278,
                11,
                true,
              )
            : 16,
          hole.keyCollected
            ? "#b9d77b"
            : "#e38a3e",
          "left",
          true,
        );
        if (cleanBreakHud.visible) {
          env.ctx.fillStyle =
            cleanBreakHud.backgroundColor;
          env.ctx.fillRect(
            354,
            94,
            92,
            24,
          );
          strokeRect(
            354,
            94,
            92,
            24,
            cleanBreakHud.borderColor,
            1,
          );
          drawText(
            cleanBreakHud.text,
            400,
            111,
            10,
            cleanBreakHud.textColor,
            "center",
            true,
          );
        }

        drawFieldIcon(0, 79, 146, 38, hole.keyCollected ? 0.48 : 1);
        drawText(
          exitRouteSummary.text,
          106,
          151,
          fittedTextSize(
            exitRouteSummary.text,
            13,
            338,
            10,
            true,
          ),
          exitRouteSummary.color,
          "left",
          exitRouteSummary.phase !==
            "choose_route",
        );
        drawFieldIcon(1, 79, 184, 38);
        drawText(
          `${inputCopy(`HOLD ${keyboardBindingLabel("chip")}`, "HOLD X", "HOLD CHIP")}  AIM / CHIP   ${golfBallInventoryLabel()}${hole.recoverableBalls.length > 0 ? `  •  ${hole.recoverableBalls.length} ON COURSE` : ""}`,
          106,
          189,
          13,
          "#e5d9b8",
          "left",
        );
        drawFieldIcon(2, 79, 222, 38, hole.sprinklerUsed ? 0.48 : 1);
        drawText(
          objectiveActionSummary.text,
          106,
          227,
          fittedTextSize(
            objectiveActionSummary.text,
            13,
            338,
            10,
            true,
          ),
          objectiveActionSummary.color,
          "left",
        );
        drawText(terrainStatus, 62, 249, 11, terrainColor, "left");
      } else {
        env.ctx.fillStyle = "rgba(2,8,5,0.82)";
        env.ctx.fillRect(36, 34, 402, 114);
        strokeRect(
          36,
          34,
          402,
          114,
          hole.joe.mode === "chase" ? "#c84627" : "#5d7349",
          2,
        );
        drawText(
          playerNextActionPresentation().progress,
          56,
          65,
          16,
          "#e9e4c9",
          "left",
          true,
        );
        drawText(
          changeRequestStatus,
          420,
          65,
          10,
          hole.appealUsed
            ? "#b98062"
            : hole.changeRequestCollected
            ? emergencyAppealState().eligible
              ? "#f2bd67"
              : "#8fc58b"
            : "#e69355",
          "right",
          true,
        );
        drawText(
          objective,
          56,
          94,
          cleanBreakHud.visible
            ? fittedTextSize(
                objective,
                14,
                262,
                10,
                true,
              )
            : 14,
          hole.keyCollected
            ? "#b9d77b"
            : "#e38a3e",
          "left",
          true,
        );
        if (cleanBreakHud.visible) {
          env.ctx.fillStyle =
            cleanBreakHud.backgroundColor;
          env.ctx.fillRect(
            326,
            78,
            94,
            22,
          );
          strokeRect(
            326,
            78,
            94,
            22,
            cleanBreakHud.borderColor,
            1,
          );
          drawText(
            cleanBreakHud.text,
            373,
            94,
            10,
            cleanBreakHud.textColor,
            "center",
            true,
          );
        }
        drawText(
          terrainStatus,
          56,
          120,
          fittedTextSize(terrainStatus, 12, 364, 10, false),
          terrainColor,
          "left",
        );
        const inventoryStatus = `${golfBallInventoryLabel()}${hole.recoverableBalls.length > 0 ? ` + ${hole.recoverableBalls.length} LOST` : ""}  •  S ${activeStampCount}/${PERFORMANCE_STAMPS.length}${masteryStatus ? `  •  ${masteryStatus}` : ""}`;
        drawText(inventoryStatus, 56, 142,
          fittedTextSize(inventoryStatus, 12, 364, 10, false),
          "#e5ebdb", "left");
      }

      const meterX = WIDTH - 304;
      const liveProjection =
        hole.liveProjection ||
        calculateRunResult(
          hole.keyCollected
            ? "shed"
            : hole.drainUnlocked
              ? "drain"
              : "shed",
        );
      const projectionColor =
        gradeColor(
          liveProjection.grade,
        );
      const projectionChanging =
        liveProjection.changeTimer > 0 &&
        liveProjection.direction !==
          "steady";
      const echoProjection =
        courseEchoComparisonState();
      const echoProjectionVisible =
        echoProjection
          ?.fieldCardVisible &&
        !echoProjection.finished;
      const echoProjectionCopy =
        !echoProjectionVisible
          ? null
          : echoProjection.scoreDelta > 0
            ? `ECHO SCORE +${echoProjection.scoreDelta} // PROJECTED`
            : echoProjection.scoreDelta < 0
              ? `ECHO SCORE -${Math.abs(
                  echoProjection.scoreDelta,
                )} // CLOSE GAP`
              : echoProjection.resultState ===
                    "score_tied"
                ? "ECHO SCORE TIED // EXACT TIE"
                : echoProjection.resultState ===
                      "tiebreak_ahead"
                  ? "ECHO SCORE TIED // TIEBREAK +"
                  : "ECHO SCORE TIED // TIEBREAK -";
      env.ctx.fillStyle = "rgba(2,8,5,0.82)";
      env.ctx.fillRect(meterX, 36, 264, 170);
      strokeRect(
        meterX,
        36,
        264,
        170,
        hole.joe.mode === "chase"
          ? "#c84627"
          : projectionChanging
            ? projectionColor
            : "#536642",
        2,
      );
      drawText("JOE ATTENTION", meterX + 18, 65, 13, "#d7deca", "left");
      const projectionPulse =
        state.reducedMotion ||
        !projectionChanging
          ? 1
          : 0.82 +
            (
              Math.sin(
                state.time * 13,
              ) +
              1
            ) *
              0.09;
      env.ctx.save();
      env.ctx.globalAlpha =
        projectionPulse;
      env.ctx.fillStyle =
        projectionChanging
          ? "rgba(34,48,23,0.96)"
          : "rgba(18,34,20,0.82)";
      env.ctx.fillRect(
        meterX + 151,
        48,
        95,
        23,
      );
      strokeRect(
        meterX + 151,
        48,
        95,
        23,
        projectionColor,
        projectionChanging
          ? 2
          : 1,
      );
      drawText(
        `FILE // ${liveProjection.grade}`,
        meterX + 198,
        64,
        10,
        projectionColor,
        "center",
        true,
      );
      env.ctx.restore();
      env.ctx.fillStyle = "#17231a";
      env.ctx.fillRect(meterX + 18, 79, 228, 18);
      const attention =
        hole.joe.mode === "chase"
          ? Math.max(0.72, hole.detection)
          : hole.detection;
      env.ctx.fillStyle = attention > 0.68 ? "#d84a28" : attention > 0.28 ? "#d88935" : "#6c8a50";
      env.ctx.fillRect(meterX + 18, 79, 228 * attention, 18);
      strokeRect(meterX + 18, 79, 228, 18, "#889879", 1);
      const { text: attentionStatus, color: attentionStatusColor } =
        courseAttentionPresentation(environment, attention);
      drawText(
        attentionStatus,
        meterX + 18,
        119,
        fittedTextSize(
          attentionStatus,
          11,
          228,
          8,
          true,
        ),
        attentionStatusColor,
        "left",
        true,
      );
      const composure =
        hole.composure;
      drawText(
        `COMPOSURE ${composure.state.toUpperCase()} ${Math.round(composure.value * 100)}`,
        meterX + 246,
        132,
        9,
        composure.state === "panic"
          ? "#f06a43"
          : composure.state ===
                "frayed"
            ? "#e6a15a"
            : composure.state ===
                  "tense"
              ? "#aab982"
              : "#6f826c",
        "right",
        composure.value < 0.53,
      );
      drawText(
        hole.joe.mode === "chase"
          ? `PREMIUM +${hole.riskPremiumBanked} // LIVE +${hole.riskBreakBonuses.length < 3 ? hole.currentRiskPremium : 0}`
          : `RISK PREMIUM +${hole.riskPremiumBanked}`,
        meterX + 18,
        145,
        9,
        hole.riskPremiumBanked > 0
          ? "#d9b369"
          : "#71816e",
        "left",
        hole.joe.mode === "chase",
      );
      drawText(
        `JOE ${Math.round(playerDistance)}m`,
        meterX + 246,
        145,
        11,
        playerDistance < 42 ? "#e8a55d" : "#899985",
        "right",
      );
      const deliveryActive =
        hole.deliveryTimer > 0 &&
        hole.deliveryChain > 0;
      const deliveryColor =
        hole.deliveryChain >=
        DELIVERY_CHAIN_MAX
          ? "#efc95e"
          : deliveryActive
            ? "#84c9a2"
            : "#586a59";
      drawText(
        deliveryActive
          ? `DELIVERY ×${deliveryMultiplier(hole.deliveryChain).toFixed(1)}`
          : "DELIVERY CHAIN",
        meterX + 18,
        170,
        9,
        deliveryColor,
        "left",
        deliveryActive,
      );
      drawText(
        deliveryActive
          ? `${Math.ceil(hole.deliveryTimer)}s  +${hole.deliveryBonus}`
          : "LINK SMART PLAYS",
        meterX + 246,
        170,
        9,
        deliveryColor,
        "right",
        deliveryActive,
      );
      env.ctx.fillStyle =
        "#17251b";
      env.ctx.fillRect(
        meterX + 18,
        178,
        228,
        5,
      );
      env.ctx.fillStyle =
        deliveryColor;
      env.ctx.fillRect(
        meterX + 18,
        178,
        228 *
          clamp(
            hole.deliveryTimer /
              DELIVERY_CHAIN_WINDOW,
            0,
            1,
          ),
        5,
      );
      drawText(
        projectionChanging
          ? `GRADE ${liveProjection.direction === "up" ? "UP" : "DOWN"} // ${liveProjection.reason}`
          : echoProjectionCopy ||
            "PROJECTED IF FILED NOW",
        meterX + 132,
        199,
        9,
        projectionChanging
          ? projectionColor
          : echoProjectionVisible
            ? echoProjection.scoreDelta < 0
              ? "#d99a65"
              : echoProjection.scoreDelta > 0
                ? "#80c7a5"
                : "#d8cf9a"
            : "#647461",
        "center",
        projectionChanging ||
          echoProjectionVisible,
      );
    }
    drawCourseMiniMap();
    if (!state.focusedHud || expandedHud) drawRearNavigationCue(expandedHud);
    if(!state.focusedHud || expandedHud) drawCourseEchoComparison();

    if (expandedHud && !readability.compact) {
      const openingMovementCue =
        openingMovementCueActive();
      env.ctx.fillStyle = "rgba(2,8,5,0.82)";
      env.ctx.fillRect(36, 269, 430, 82);
      strokeRect(36, 269, 430, 82, hole.focus ? "#c8b267" : "#4d6444", 2);
      drawText(
        hole.focus
          ? "LISTENING FOCUS"
          : openingMovementCue
            ? "FIRST STEPS"
            : "SURROUNDINGS",
        54,
        293,
        13,
        hole.focus
          ? "#f2d781"
          : openingMovementCue
            ? "#9edbc0"
            : "#ccd7c0",
        "left",
        true,
      );
      const landmarkText =
        openingMovementCue
          ? inputCopy(
              `MOVE ${keyboardMovementCopy()} // FOLLOW MINT ROUTE`,
              "MOVE LEFT STICK / D-PAD // FOLLOW MINT ROUTE",
              "DRAG LEFT PAD // FOLLOW MINT ROUTE",
            )
        : environment.nearestLandmark &&
            environment.nearestLandmarkDistance < 72
          ? `${environment.nearestLandmark.landmark.toUpperCase()}  ${Math.round(environment.nearestLandmarkDistance)}m`
          : "NO LANDMARK WITHIN 72m";
      drawText(landmarkText, 54, 316, 11, "#aeb9a2", "left");
      const nearbyNoiseHazard =
        nearestNoiseHazard();
      const noiseRiskVisible =
        nearbyNoiseHazard.hazard &&
        nearbyNoiseHazard.distance <
          34;
      const locomotion =
        courseLocomotionState();
      const noiseRiskGuidance =
        locomotion.sprinting
          ? "SLOW DOWN"
          : hole.crouched ||
              hole.focus
            ? "MUFFLED, NOT SILENT"
            : "WALK WIDE OR CHIP IT";
      const awarenessText =
        openingMovementCue
          ? `${hole.navigationGuide.targetLabel || "FIRST CHOICE"}  ${Math.ceil(hole.navigationGuide.distance || 0)}m  //  ${effectiveGuidanceDirection()}`
          : hole.blackoutTimer > 0
            ? "FLOODLIGHT POWER LOW — MOVE NOW"
            : noiseRiskVisible
              ? `NOISE RISK ${Math.ceil(
                  nearbyNoiseHazard.distance,
                )}m — ${noiseRiskGuidance}`
              : environment.lightExposure > 0.15
                ? "AMBER LIGHT: VISIBILITY RISING"
                : environment.hardCover
                  ? "SOLID OBJECT BETWEEN YOU AND JOE"
                  : environment.mowed
                    ? "JOE'S ROADMAP: +8% PACE, QUIET, EXPOSED"
                    : inRough
                      ? "BENT ROUGH: CONCEALMENT LEAVES A TRAIL"
                      : "OPEN SIGHTLINE — MOVE COVER TO COVER";
      drawText(
        awarenessText,
        54,
        338,
        11,
        openingMovementCue
          ? "#74c9ad"
          : hole.blackoutTimer > 0
            ? "#75c4b8"
            : noiseRiskVisible
              ? "#e5b558"
              : environment.lightExposure > 0.15
                ? "#f2a250"
                : "#8fbc8a",
        "left",
      );
    }

    if (
      !readability.compact && hole.zoneBannerTimer > 0 &&
      activeHudPresentationFocus() ===
        "zone_arrival"
    ) {
      const zoneAlpha = clamp(hole.zoneBannerTimer / 0.55, 0, 1);
      const bannerCenterX = WIDTH * 0.5 + 108;
      const bannerWidth = 400;
      env.ctx.save();
      env.ctx.globalAlpha = zoneAlpha;
      env.ctx.fillStyle = "rgba(2,7,4,0.88)";
      env.ctx.fillRect(bannerCenterX - bannerWidth * 0.5, 42, bannerWidth, 74);
      strokeRect(bannerCenterX - bannerWidth * 0.5, 42, bannerWidth, 74, "#9c7a43", 2);
      drawText(environment.zone.name, bannerCenterX, 74, 25, "#f0e4bd", "center", true);
      drawText(environment.zone.subtitle, bannerCenterX, 99, 12, "#bd9860", "center");
      env.ctx.restore();
    }

    if (rebuildChoicePresentation()) {
      // Direct choices own this channel; do not stack the legacy prompt beneath them.
    } else if (
      fieldInteractionPromptOwnsBottomRail()
    ) {
      const promptOwner =
        activeInteractionPromptOwner();
      const commitment =
        promptOwner?.consequence ||
        null;
      const commitmentColor =
        commitment?.risk
          ?.accentColor ||
        "#76c49a";
      if (readability.compact) {
        drawReadableRail([hole.prompt, ...(commitment ? [commitment.text] : [])],
          "#e7f2df", commitmentColor, "rgba(2,12,8,0.98)");
      } else {
      const actionWidth = 720;
      const actionX =
        WIDTH * 0.5 -
        actionWidth * 0.5;
      const actionHeight = commitment
        ? 68
        : 46;
      const actionY = HEIGHT -
        66 -
        actionHeight;
      env.ctx.fillStyle =
        "rgba(2,12,8,0.94)";
      env.ctx.fillRect(
        actionX,
        actionY,
        actionWidth,
        actionHeight,
      );
      strokeRect(
        actionX,
        actionY,
        actionWidth,
        actionHeight,
        commitmentColor,
        2,
      );
      const actionCopy =
        `ACTION // ${hole.prompt}`;
      drawText(
        actionCopy,
        WIDTH * 0.5,
        actionY +
          (commitment ? 27 : 30),
        fittedTextSize(
          actionCopy,
          15,
          actionWidth - 30,
          10,
          true,
        ),
        "#dff1d5",
        "center",
        true,
      );
      if (commitment) {
        drawText(
          commitment.text,
          WIDTH * 0.5,
          actionY + 52,
          fittedTextSize(
            commitment.text,
            12,
            actionWidth - 30,
            9,
            true,
          ),
          "#e6ad62",
          "center",
          true,
        );
      }
      }
    } else if (
      !hole.escapeFiling.active &&
      !hole.escapeFiling.sealing &&
      !hole.statusRequest.active &&
      !emergencyAppealOwnsSignalLane() &&
      !golfAimOwnsSignalLane() &&
      !hole.nerveHold.active &&
      !cutTraceScanOwnsSignalLane() &&
      !listeningSearchReadOwnsSignalLane() &&
      !openingMovementMessageDeferredByPanel() &&
      !fieldBreakawayHoldOwnsBottomRail() &&
      (
        (hole.messageTimer > 0 && Boolean(holeMessageForPresentation())) ||
        fieldSignalBreakawayRewardCanPresent() ||
        fieldSignalBreakawayMissCanPresent()
      )
    ) {
      const presentedMessage =
        holeMessageForPresentation();
      const fieldCheckHandoff =
        activeNightOrderHandoff();
      const rewardRailVisible =
        fieldSignalBreakawayRewardCanPresent();
      const missRailVisible =
        fieldSignalBreakawayMissCanPresent();
      const messageRail =
        fieldSignalBreakawayRailPresentation(
          rewardRailVisible,
          missRailVisible,
        );
      const alpha = clamp(
        rewardRailVisible
          ? hole.fieldSignalBreakaway
              .rewardTimer
          : missRailVisible
          ? hole.fieldSignalBreakaway
              .feedbackTimer
          : hole.messageTimer,
        0,
        1,
      );
      const fieldNoteMessage = FIELD_NOTES.some(note=>presentedMessage.startsWith(note.title));
      if (readability.compact || fieldNoteMessage) {
        env.ctx.globalAlpha = alpha;
        drawReadableRail([presentedMessage, ...(fieldCheckHandoff ? [fieldCheckHandoff.nextText] : [])],
          messageRail.textColor, messageRail.borderColor, messageRail.backgroundColor, HEIGHT-66, readability.compact ? null : 18);
        env.ctx.globalAlpha = 1;
      } else {
      const messageWidth = 720;
      const messageHeight =
        fieldCheckHandoff ? 62 : 46;
      const messageY =
        HEIGHT - 66 - messageHeight;
      env.ctx.globalAlpha = alpha;
      env.ctx.fillStyle =
        messageRail.backgroundColor;
      env.ctx.fillRect(
        WIDTH * 0.5 -
          messageWidth * 0.5,
        messageY,
        messageWidth,
        messageHeight,
      );
      strokeRect(
        WIDTH * 0.5 -
          messageWidth * 0.5,
        messageY,
        messageWidth,
        messageHeight,
        messageRail.borderColor,
        2,
      );
      if (messageRail.innerBorderColor) {
        strokeRect(
          WIDTH * 0.5 -
            messageWidth * 0.5 +
            4,
          messageY + 4,
          messageWidth - 8,
          messageHeight - 8,
          messageRail.innerBorderColor,
          1,
        );
      }
      const messageSize = fittedTextSize(
        presentedMessage,
        fieldCheckHandoff ? 13 : 15,
        messageWidth - 30,
        10,
        true,
      );
      drawText(
        presentedMessage,
        WIDTH * 0.5,
        messageY +
          (fieldCheckHandoff ? 23 : 30),
        messageSize,
        messageRail.textColor,
        "center",
        true,
      );
      if (fieldCheckHandoff) {
        drawText(
          fieldCheckHandoff.nextText,
          WIDTH * 0.5,
          messageY + 47,
          fittedTextSize(
            fieldCheckHandoff.nextText,
            11,
            messageWidth - 30,
            9,
            true,
          ),
          fieldCheckHandoff.color,
          "center",
          true,
        );
      }
      env.ctx.globalAlpha = 1;
      }
    } else if (
      !hole.escapeFiling.active &&
      !hole.escapeFiling.sealing &&
      !hole.statusRequest.active &&
      !emergencyAppealOwnsSignalLane() &&
      !nerveHoldOwnsSignalLane() &&
      !cutTraceOwnsSignalLane() &&
      !listeningSearchReadOwnsSignalLane() &&
      hole.prompt &&
      !hole.ballAim.active
    ) {
      drawText(hole.prompt, WIDTH * 0.5, HEIGHT - 82, 17, "#ffd184", "center", true);
    }

    if (
      state.inputMethod !== "touch" &&
      !golfAimOwnsSignalLane()
    ) {
      if (!state.focusedHud || expandedHud || hole.elapsed < 12) {
      drawText(
        expandedHud && !readability.compact
          ? inputCopy(
              `MOVE ${keyboardMovementCopy()}  •  ${keyboardBindingLabel("sprint")} SPRINT  •  ${keyboardBindingLabel("crouch")} CROUCH  •  ${keyboardBindingLabel("focus")} LISTEN  •  ${keyboardBindingLabel("look_back")} REAR  •  ${keyboardBindingLabel("interact")} USE  •  HOLD ${keyboardBindingLabel("chip")} AIM  •  ESC`,
              "MOVE LEFT STICK/D-PAD  •  RT SPRINT  •  LB CROUCH  •  LT LISTEN  •  R3 REAR  •  A USE  •  HOLD X AIM  •  START",
            )
          : inputCopy(
              `${document.pointerLockElement === canvas ? "MOUSE LOOK" : "CLICK / DRAG TO LOOK"}  •  ${COURSE_MAP_ENABLED ? keyboardBindingLabel("controls") + " MAP  •  " : ""}ESC PAUSE`,
              COURSE_MAP_ENABLED ? "RIGHT STICK LOOK  •  Y MAP  •  START PAUSE" : "RIGHT STICK LOOK  •  START PAUSE",
            ),
        28,
        HEIGHT - 25,
        readability.compact ? readability.fontSize : 11,
        "#c4d6c7",
        "left",
      );
      }
      env.ctx.fillStyle = "rgba(2,8,5,0.78)";
      env.ctx.fillRect(WIDTH - 124, HEIGHT - 45, 96, 28);
      strokeRect(
        WIDTH - 124,
        HEIGHT - 45,
        96,
        28,
        "#687e4a",
        1,
      );
      drawText(
        "Ⅱ  PAUSE",
        WIDTH - 76,
        HEIGHT - 25,
        11,
        "#b9c5ae",
        "center",
        true,
      );
    }
  }

  function drawEscapeFiling() {
    const hole = state.hole;
    const filing = hole.escapeFiling;
    if (
      !filing.active &&
      !filing.sealing
    ) {
      return;
    }
    const progress =
      filing.sealing
        ? 1
        : clamp(
            filing.progress /
              filing.duration,
            0,
            1,
          );
    const joeDistance = worldDistance(
      hole.joe,
      state.player,
    );
    const danger =
      !filing.sealing &&
      (
        joeDistance < 22 ||
        hole.joe.mode === "chase"
      );
    const accent =
      filing.route === "drain"
        ? "#73c9aa"
        : "#d7b35d";
    const readability = gameplayReadability();
    const compact = readability.compact;
    const font = compact ? readability.fontSize : 14;
    const panelWidth = compact ? (state.inputMethod === "touch" ? 660 : 1000) : 660;
    const panelHeight = compact ? 144 : 96;
    const panel = {
      x: (WIDTH - panelWidth) / 2,
      y: HEIGHT - 68 - panelHeight,
      width: panelWidth,
      height: panelHeight,
    };
    env.ctx.save();
    env.ctx.fillStyle =
      danger
        ? "rgba(20,4,2,0.94)"
        : "rgba(2,10,6,0.94)";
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
      danger
        ? "#dc6a38"
        : accent,
      2,
    );
    drawText(
      filing.sealing
        ? "ESCAPE SECURED"
        : `FILING ${escapeRouteLabel(filing.route)} // ${Math.round(progress * 100)}%`,
      WIDTH * 0.5,
      panel.y + (compact ? 38 : 25),
      font,
      "#f1e8ce",
      "center",
      true,
    );
    const bar = {
      x: panel.x + 34,
      y: panel.y + (compact ? 53 : 36),
      width: panel.width - 68,
      height: compact ? 16 : 12,
    };
    env.ctx.fillStyle = "#121c13";
    env.ctx.fillRect(
      bar.x,
      bar.y,
      bar.width,
      bar.height,
    );
    env.ctx.fillStyle =
      danger
        ? "#dc6a38"
        : accent;
    env.ctx.fillRect(
      bar.x,
      bar.y,
      bar.width * progress,
      bar.height,
    );
    for (
      let division = 1;
      division < 3;
      division += 1
    ) {
      const divisionX =
        bar.x +
        bar.width *
          division /
          3;
      env.ctx.fillStyle =
        "rgba(2,7,4,0.88)";
      env.ctx.fillRect(
        divisionX - 1,
        bar.y,
        2,
        bar.height,
      );
    }
    drawText(
      filing.sealing
        ? "RELEASE AUTHORIZED"
        : filing.entryMovement
          ? "LET GO // HOLD STILL"
          : "MOVE TO CANCEL",
      WIDTH * 0.5,
      panel.y + (compact ? 102 : 73),
      compact ? font : 14,
      danger
        ? "#f2a06f"
        : "#b8c5af",
      "center",
      true,
    );
    if (filing.sealing) {
      const sealRatio = clamp(
        filing.sealProgress /
          Math.max(
            0.001,
            filing.sealDuration,
          ),
        0,
        1,
      );
      const sealArrival =
        state.reducedMotion
          ? 1
          : smoothstep(
              clamp(
                sealRatio / 0.32,
                0,
                1,
              ),
            );
      const stampScale =
        state.reducedMotion
          ? 1
          : lerp(
              1.18,
              1,
              sealArrival,
            );
      const stampY =
        HEIGHT * 0.49;
      env.ctx.save();
      env.ctx.translate(
        WIDTH * 0.5,
        stampY,
      );
      env.ctx.rotate(
        state.reducedMotion
          ? 0
          : -0.025,
      );
      env.ctx.scale(
        stampScale,
        stampScale,
      );
      env.ctx.globalAlpha =
        0.34 + sealArrival * 0.66;
      env.ctx.fillStyle =
        "rgba(1,10,6,0.84)";
      env.ctx.fillRect(
        -238,
        -58,
        476,
        116,
      );
      strokeRect(
        -238,
        -58,
        476,
        116,
        accent,
        4,
      );
      strokeRect(
        -228,
        -48,
        456,
        96,
        accent,
        1,
      );
      drawText(
        "FILE ACCEPTED",
        0,
        -17,
        17,
        "#e8dfc0",
        "center",
        true,
      );
      drawText(
        "RELEASE AUTHORIZED",
        0,
        20,
        29,
        accent,
        "center",
        true,
      );
      drawText(
        `RC-${filing.route === "drain" ? "DRN" : "SHD"}  //  FINAL`,
        0,
        43,
        10,
        "#aebba8",
        "center",
      );
      env.ctx.restore();
    }
    env.ctx.restore();
  }

  function groundFogState() {
    const zone =
      courseZoneAt(state.player.y);
    const zoneSettings = {
      tee: {
        density: 0.98,
        light: "163,181,164",
        shadow: "91,123,109",
      },
      audit_row: {
        density: 1.06,
        light: "158,178,158",
        shadow: "86,117,101",
      },
      water_hazard: {
        density: 1.3,
        light: "154,184,181",
        shadow: "67,117,121",
      },
      clubhouse_crossing: {
        density: 1.02,
        light: "181,177,153",
        shadow: "113,111,91",
      },
      maintenance_maze: {
        density: 1.14,
        light: "157,174,151",
        shadow: "83,110,94",
      },
      dead_green: {
        density: 1.36,
        light: "183,169,145",
        shadow: "119,91,73",
      },
      night_range: {
        density: 1.24,
        light: "150,178,185",
        shadow: "70,106,122",
      },
      release_corridor: {
        density: 1.32,
        light: "184,163,143",
        shadow: "116,80,69",
      },
    };
    const settings =
      zoneSettings[zone.id] ||
      zoneSettings.tee;
    const pressure =
      threatAtmosphereState()
        .pressure;
    const horror =
      state.hole.horrorDirector;
    const surge = horror
      ? clamp(
          horror.fogSurgeSeconds / 1.15,
          0,
          1,
        )
      : 0;
    const density =
      clamp(
        settings.density +
          pressure * 0.2 +
          surge * 0.28,
        0.94,
        1.68,
      );
    const quality =
      effectQualityScale();
    return {
      zone: zone.id,
      density,
      surge,
      light: settings.light,
      shadow: settings.shadow,
      visibleLayers:
        quality < 0.55
          ? 3
          : quality < 0.85
            ? 4
            : 5,
      motion:
        state.reducedMotion
          ? "static"
          : surge > 0.05
            ? "pressure_surge"
            : "slow_drift",
    };
  }

  function drawGroundFog(
    progress,
    walkBob,
  ) {
    const quality =
      effectQualityScale();
    const fogState =
      groundFogState();
    env.ctx.save();
    if(state.clearScenery) env.ctx.globalAlpha *= .3;
    env.ctx.globalCompositeOperation =
      "screen";
    for (
      let layer = 0;
      layer < 5;
      layer += 1
    ) {
      if (
        (
          quality < 0.55 &&
          layer % 2 === 1
        ) ||
        (
          quality < 0.85 &&
          quality >= 0.55 &&
          layer === 1
        )
      ) {
        continue;
      }
      const depth =
        layer / 4;
      const fogY =
        272 +
        layer * 84 +
        progress *
          (
            8 +
            depth * 24
          ) +
        walkBob *
          (
            0.05 +
            depth * 0.16
          );
      const fogX =
        state.reducedMotion
          ? -110
          : -130 +
            Math.sin(
              state.hole.elapsed *
                (
                  0.1 +
                  layer * 0.026
                ) +
                layer * 1.7,
            ) *
              (
                54 +
                layer * 18
              ) -
            state.player.x *
              (
                0.06 +
                depth * 0.13
              ) +
            fogState.surge *
              Math.sin(
                state.hole.elapsed * 2.4 +
                  layer * 1.13,
              ) *
              (38 + depth * 44) +
            crosswindStrength() *
              state.hole.crosswind.direction *
              (
                state.reducedMotion
                  ? 18 + depth * 14
                  : 42 + depth * 56
              );
      const fog =
        env.ctx.createLinearGradient(
          0,
          fogY - 34,
          0,
          fogY + 78,
        );
      fog.addColorStop(
        0,
        "rgba(151,170,151,0)",
      );
      fog.addColorStop(
        0.45,
        `rgba(${fogState.light},${(0.092 + layer * 0.017) * fogState.density})`,
      );
      fog.addColorStop(
        0.7,
        `rgba(${fogState.shadow},${(0.06 + layer * 0.012) * fogState.density})`,
      );
      fog.addColorStop(
        1,
        `rgba(${fogState.shadow},0)`,
      );
      env.ctx.fillStyle = fog;
      env.ctx.fillRect(
        fogX,
        fogY - 34,
        WIDTH + 280,
        112,
      );
      for (
        let wisp = 0;
        wisp <
        (
          quality < 0.55
            ? 2
            : quality < 0.85
              ? 3
              : 4
        );
        wisp += 1
      ) {
        const seed =
          layer * 43 +
          wisp * 71;
        const localX =
          (
            hash(seed) *
              (WIDTH + 360) +
            fogX *
              (
                0.22 +
                wisp * 0.09
              )
          ) %
            (WIDTH + 360) -
          180;
        const radiusX =
          100 +
          hash(seed + 9) *
            180;
        const radiusY =
          16 +
          depth * 20 +
          hash(seed + 17) *
            12;
        env.ctx.save();
        env.ctx.translate(
          localX,
          fogY,
        );
        env.ctx.scale(
          1,
          radiusY /
            radiusX,
        );
        const mist =
          env.ctx.createRadialGradient(
            0,
            0,
            0,
            0,
            0,
            radiusX,
          );
        mist.addColorStop(
          0,
          `rgba(${fogState.light},${(0.115 + depth * 0.065) * fogState.density})`,
        );
        mist.addColorStop(
          0.52,
          `rgba(${fogState.shadow},${(0.055 + depth * 0.04) * fogState.density})`,
        );
        mist.addColorStop(
          1,
          `rgba(${fogState.light},0)`,
        );
        env.ctx.fillStyle = mist;
        env.ctx.fillRect(
          -radiusX,
          -radiusX,
          radiusX * 2,
          radiusX * 2,
        );
        env.ctx.restore();
      }
    }
    env.ctx.restore();
  }

  function drawCrosswindWeather(
    progress,
    walkBob,
  ) {
    const wind =
      state.hole.crosswind;
    const strength =
      crosswindStrength();
    if (strength <= 0.01) {
      return;
    }
    const direction =
      wind.direction;
    const motionTime =
      state.reducedMotion
        ? 0
        : state.hole.elapsed;
    const quality =
      effectQualityScale();
    const ribbonCount =
      quality < 0.55
        ? 4
        : quality < 0.85
          ? 6
          : 8;
    const fleckCount =
      state.reducedMotion
        ? 7
        : quality < 0.55
          ? 10
          : quality < 0.85
            ? 16
            : 22;
    env.ctx.save();
    env.ctx.beginPath();
    env.ctx.rect(
      24,
      116,
      WIDTH - 48,
      HEIGHT - 150,
    );
    env.ctx.clip();
    env.ctx.globalCompositeOperation =
      "screen";
    for (
      let band = 0;
      band < ribbonCount;
      band += 1
    ) {
      const seed =
        hash(
          band * 71 +
            wind.eventCount * 43,
        );
      const span =
        WIDTH + 520;
      const sweep =
        state.reducedMotion
          ? seed * span
          : (
              motionTime *
                (
                  150 +
                  seed * 120
                ) +
              seed * span
            ) % span;
      const x =
        direction > 0
          ? -260 + sweep
          : WIDTH + 260 - sweep;
      const y =
        238 +
        band *
          (
            36 +
            progress * 7
          ) +
        hash(band * 29 + 11) *
          28 +
        walkBob * 0.04;
      const reach =
        direction *
        (
          130 +
          seed * 150
        );
      env.ctx.strokeStyle =
        `rgba(183,210,188,${strength * (0.045 + seed * 0.045)})`;
      env.ctx.lineWidth =
        1 + seed * 1.4;
      env.ctx.beginPath();
      env.ctx.moveTo(
        x - reach * 0.34,
        y + 8,
      );
      env.ctx.quadraticCurveTo(
        x,
        y - 7,
        x + reach,
        y,
      );
      env.ctx.stroke();
    }
    env.ctx.globalCompositeOperation =
      "source-over";
    for (
      let index = 0;
      index < fleckCount;
      index += 1
    ) {
      const seed = hash(
        index * 53 +
          wind.eventCount * 97,
      );
      const span =
        WIDTH + 280;
      const sweep =
        state.reducedMotion
          ? seed * span
          : (
              motionTime *
                (
                  210 +
                  seed * 170
                ) +
              seed * span
            ) % span;
      const x =
        direction > 0
          ? -140 + sweep
          : WIDTH + 140 - sweep;
      const y =
        250 +
        hash(index * 31 + 5) *
          390;
      const size =
        2 + seed * 3;
      env.ctx.save();
      env.ctx.translate(x, y);
      env.ctx.rotate(
        direction *
          (
            0.28 +
            seed * 0.34
          ),
      );
      env.ctx.globalAlpha =
        strength *
        (
          0.26 +
          seed * 0.34
        );
      env.ctx.fillStyle =
        index % 4 === 0
          ? "#bbc89a"
          : index % 3 === 0
            ? "#6f845a"
            : "#8fa278";
      env.ctx.fillRect(
        -size * 1.8,
        -1,
        size * 3.6,
        Math.max(1, size * 0.55),
      );
      env.ctx.restore();
    }
    env.ctx.strokeStyle =
      `rgba(116,145,91,${strength * 0.2})`;
    env.ctx.lineWidth = 1.5;
    for (
      let blade = 0;
      blade < 30;
      blade += 1
    ) {
      const seed = hash(
        blade * 37 + 19,
      );
      const x =
        34 +
        blade / 29 *
          (WIDTH - 68);
      const baseY =
        438 +
        hash(blade * 43 + 7) *
          250;
      const height =
        13 + seed * 26;
      const lean =
        direction *
        strength *
        (
          8 +
          seed * 17
        );
      env.ctx.beginPath();
      env.ctx.moveTo(x, baseY);
      env.ctx.quadraticCurveTo(
        x + lean * 0.38,
        baseY - height * 0.58,
        x + lean,
        baseY - height,
      );
      env.ctx.stroke();
    }
    env.ctx.restore();
  }

  function threatAtmosphereState() {
    if (renderFrameCache.threat) {
      return renderFrameCache.threat;
    }
    if (!state.hole) {
      return {
        distance: Infinity,
        proximity: 0,
        pressure: 0,
        direction: 0,
      };
    }
    const hole = state.hole;
    const distance =
      worldDistance(
        hole.joe,
        state.player,
      );
    const proximity =
      clamp(
        1 - distance / 138,
        0,
        1,
      );
    const chase =
      hole.joe.mode === "chase"
        ? 1
        : 0;
    const pressure =
      clamp(
        proximity * 0.5 +
          hole.detection * 0.34 +
          chase * 0.24,
        0,
        1,
      );
    renderFrameCache.threat = {
      distance,
      proximity,
      pressure,
      direction:
        clamp(
          (
            hole.joe.x -
            state.player.x
          ) /
            64,
          -1,
          1,
        ),
    };
    return renderFrameCache.threat;
  }

  const SPECTRAL_COURSE_FIGURES = [
    { x: -64, y: 96, lean: -1 },
    { x: 82, y: 121, lean: 1 },
    { x: -101, y: 151, lean: -1 },
    { x: 72, y: 226, lean: 1 },
    { x: -92, y: 264, lean: -1 },
    { x: 97, y: 313, lean: 1 },
    { x: 103, y: 331, lean: 1 },
    { x: -86, y: 356, lean: -1 },
    { x: 90, y: 438, lean: 1 },
    { x: -104, y: 507, lean: -1 },
    { x: 84, y: 549, lean: 1 },
    { x: -80, y: 582, lean: -1 },
    { x: 101, y: 611, lean: 1 },
    { x: -98, y: 682, lean: -1 },
  ];

  function drawShadowJoeSprite(
    x,
    y,
    height,
    alpha,
    mirror = false,
    spectral = false,
  ) {
    if (
      !shadowJoeArt.complete ||
      shadowJoeArt.naturalWidth <= 0
    ) {
      return false;
    }
    const width =
      height *
      (
        SHADOW_JOE_SOURCE.width /
        SHADOW_JOE_SOURCE.height
      );
    env.ctx.save();
    env.ctx.translate(x, y);
    env.ctx.scale(mirror ? -1 : 1, 1);
    if (spectral) {
      env.ctx.globalCompositeOperation =
        "screen";
      env.ctx.globalAlpha = alpha * 0.34;
      env.ctx.drawImage(
        drawableImage(shadowJoeArt),
        SHADOW_JOE_SOURCE.x,
        SHADOW_JOE_SOURCE.y,
        SHADOW_JOE_SOURCE.width,
        SHADOW_JOE_SOURCE.height,
        -width * 0.54,
        -height,
        width * 1.08,
        height,
      );
    }
    env.ctx.globalCompositeOperation =
      "source-over";
    env.ctx.globalAlpha = alpha;
    env.ctx.drawImage(
      drawableImage(shadowJoeArt),
      SHADOW_JOE_SOURCE.x,
      SHADOW_JOE_SOURCE.y,
      SHADOW_JOE_SOURCE.width,
      SHADOW_JOE_SOURCE.height,
      -width * 0.5,
      -height,
      width,
      height,
    );
    env.ctx.restore();
    return true;
  }

  function drawSpectralCourseFigures() {
    const figures =
      SPECTRAL_COURSE_FIGURES;
    const threat =
      threatAtmosphereState();
    for (
      let index = 0;
      index < figures.length;
      index += 1
    ) {
      const figure =
        figures[index];
      const distance =
        worldDistance(
          state.player,
          figure,
        );
      if (
        distance < 34 ||
        distance > 126
      ) {
        continue;
      }
      const point =
        worldToScreen(
          figure.x,
          figure.y,
        );
      if (
        !point.visible ||
        point.x < -90 ||
        point.x > WIDTH + 90
      ) {
        continue;
      }
      const distanceFade =
        smoothstep(
          clamp(
            (distance - 34) / 20,
            0,
            1,
          ),
        ) *
        (
          1 -
          smoothstep(
            clamp(
              (distance - 96) /
                30,
              0,
              1,
            ),
          )
        );
      const phase =
        state.reducedMotion
          ? 0.66
          : 0.5 +
            Math.sin(
              state.hole.elapsed *
                0.53 +
                index * 2.17,
            ) *
              0.5;
      const presence =
        clamp(
          (
            phase - 0.24
          ) /
            0.76,
          0,
          1,
        );
      const alpha =
        distanceFade *
        presence *
        (
          state.reducedMotion
            ? 0.1
            : 0.08 +
              threat.pressure *
                0.08
        );
      if (alpha < 0.012) {
        continue;
      }
      const height =
        clamp(
          3.6 *
            point.pixelsPerMeter,
          24,
          172,
        );
      const width =
        height * 0.22;
      const headTurn =
        clamp(
          (
            state.player.x -
            figure.x
          ) /
            80,
          -1,
          1,
        );
      env.ctx.save();
      env.ctx.globalCompositeOperation =
        "screen";
      const groundMist =
        env.ctx.createRadialGradient(
          point.x,
          point.y,
          0,
          point.x,
          point.y,
          width * 2.8,
        );
      groundMist.addColorStop(
        0,
        `rgba(126,161,145,${
          alpha * 0.52
        })`,
      );
      groundMist.addColorStop(
        1,
        "rgba(126,161,145,0)",
      );
      env.ctx.fillStyle =
        groundMist;
      env.ctx.beginPath();
      env.ctx.ellipse(
        point.x,
        point.y,
        width * 2.8,
        Math.max(
          3,
          width * 0.42,
        ),
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      const drewShadowJoe =
        drawShadowJoeSprite(
          point.x +
            headTurn * width * 0.1,
          point.y,
          height,
          alpha * 1.18,
          figure.lean < 0,
          true,
        );
      if (!drewShadowJoe) {
        env.ctx.fillStyle =
          `rgba(92,132,117,${alpha})`;
        env.ctx.fillRect(
          point.x - width * 0.5,
          point.y - height * 0.78,
          width,
          height * 0.7,
        );
        env.ctx.fillStyle =
          `rgba(188,207,191,${
            alpha * 0.9
          })`;
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x,
          point.y - height * 0.86,
          width * 0.42,
          height * 0.1,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
      }
      const dissolveCount =
        effectQualityScale() < 0.55
          ? 3
          : effectQualityScale() < 0.85
            ? 5
            : 7;
      env.ctx.fillStyle =
        `rgba(179,210,190,${
          alpha * 0.66
        })`;
      for (
        let mote = 0;
        mote < dissolveCount;
        mote += 1
      ) {
        const seed =
          hash(
            index * 71 +
              mote * 37,
          );
        const drift =
          state.reducedMotion
            ? 0
            : Math.sin(
                state.hole.elapsed *
                  0.8 +
                  mote,
              ) *
              width *
              0.32;
        env.ctx.fillRect(
          point.x +
            (
              seed - 0.5
            ) *
              width *
              2 +
            drift,
          point.y -
            height *
              (
                0.12 +
                hash(
                  mote * 53 +
                    index,
                ) *
                  0.72
              ),
          Math.max(
            1,
            point.scale * 2,
          ),
          Math.max(
            1,
            point.scale * 3,
          ),
        );
      }
      env.ctx.restore();
    }
  }

  function drawPeripheralHorrorManifestation() {
    const manifestation =
      state.hole.horrorDirector
        .manifestation;
    if (
      !manifestation ||
      manifestation.type !==
        "peripheral_groundskeeper"
    ) {
      return;
    }
    const progress = clamp(
      1 -
        manifestation.seconds /
          manifestation.duration,
      0,
      1,
    );
    const fadeIn = smoothstep(
      clamp(progress / 0.16, 0, 1),
    );
    const fadeOut = smoothstep(
      clamp(
        manifestation.seconds / 0.38,
        0,
        1,
      ),
    );
    const flicker =
      state.reducedMotion
        ? 0.82
        : 0.58 +
          hash(
            Math.floor(
              state.hole.elapsed * 24,
            ) +
              manifestation.seed,
          ) *
            0.42;
    const alpha =
      fadeIn * fadeOut * flicker;
    if (alpha <= 0.015) {
      return;
    }
    const side = manifestation.side;
    const baseX =
      side < 0
        ? 88
        : WIDTH - 344;
    const baseY =
      HEIGHT * manifestation.height;
    const jitter =
      state.reducedMotion
        ? 0
        : (
            hash(
              Math.floor(
                state.hole.elapsed * 18,
              ) +
                manifestation.seed * 3,
            ) - 0.5
          ) *
          5;
    env.ctx.save();
    env.ctx.globalAlpha = alpha;
    const edgeWidth =
      side < 0 ? 220 : 400;
    const edgeMist =
      env.ctx.createLinearGradient(
        side < 0 ? 0 : WIDTH,
        0,
        side < 0
          ? edgeWidth
          : WIDTH - edgeWidth,
        0,
      );
    edgeMist.addColorStop(
      0,
      "rgba(3,8,6,0.74)",
    );
    edgeMist.addColorStop(
      1,
      "rgba(26,48,35,0)",
    );
    env.ctx.fillStyle = edgeMist;
    env.ctx.fillRect(
      side < 0 ? 0 : WIDTH - edgeWidth,
      baseY - 258,
      edgeWidth,
      310,
    );
    env.ctx.translate(
      baseX + jitter,
      baseY,
    );
    env.ctx.scale(side, 1);
    const shadowHeight = 242;
    if (!state.reducedMotion) {
      env.ctx.save();
      env.ctx.beginPath();
      env.ctx.rect(
        -52,
        -198,
        108,
        42,
      );
      env.ctx.rect(
        -58,
        -112,
        116,
        23,
      );
      env.ctx.clip();
      drawShadowJoeSprite(
        -7,
        2,
        shadowHeight,
        alpha * 0.24,
      );
      env.ctx.restore();
    }
    const drewShadowJoe =
      drawShadowJoeSprite(
        0,
        4,
        shadowHeight,
        alpha,
      );
    if (!drewShadowJoe) {
      env.ctx.globalAlpha = alpha;
      env.ctx.fillStyle = "#030705";
      env.ctx.fillRect(-28, -164, 56, 154);
      env.ctx.fillRect(-18, -194, 36, 36);
    }
    const clippingCount =
      effectQualityScale() < 0.55
        ? 5
        : 10;
    env.ctx.fillStyle = `rgba(58,83,50,${alpha * 0.68})`;
    for (
      let index = 0;
      index < clippingCount;
      index += 1
    ) {
      const seed = hash(
        manifestation.seed + index * 31,
      );
      env.ctx.fillRect(
        32 + seed * 78,
        -18 -
          hash(
            manifestation.seed +
              index * 47,
          ) *
            42,
        2 + Math.round(seed * 3),
        2,
      );
    }
    env.ctx.restore();
  }

  function drawMowerThreatRipples() {
    const threat =
      threatAtmosphereState();
    if (
      threat.distance > 146 ||
      threat.pressure < 0.08
    ) {
      return;
    }
    const joe =
      state.hole.joe;
    const quality =
      effectQualityScale();
    const ringCount =
      quality < 0.55
        ? 1
        : quality < 0.85
          ? 2
          : 3;
    const rippleSamples =
      quality < 0.55
        ? 14
        : quality < 0.85
          ? 20
          : 34;
    env.ctx.save();
    env.ctx.lineCap = "round";
    for (
      let ring = 0;
      ring < ringCount;
      ring += 1
    ) {
      const phase =
        state.reducedMotion
          ? 0.42
          : (
              state.hole.elapsed *
                (
                  0.64 +
                  threat.pressure *
                    0.28
                ) +
              ring /
                ringCount
            ) %
            1;
      const radius =
        4 +
        phase *
          (
            18 +
            threat.pressure * 10
          );
      const alpha =
        (
          1 -
          smoothstep(phase)
        ) *
        threat.pressure *
        (
          state.reducedMotion
            ? 0.12
            : 0.26
        );
      env.ctx.strokeStyle =
        `rgba(181,178,91,${alpha})`;
      env.ctx.lineWidth =
        0.8 +
        (
          1 - phase
        ) *
          1.6;
      env.ctx.beginPath();
      let drawing = false;
      for (
        let sample = 0;
        sample <= rippleSamples;
        sample += 1
      ) {
        const angle =
          sample /
          rippleSamples *
          Math.PI *
          2;
        const ripplePoint =
          worldToScreen(
            joe.x +
              Math.cos(
                angle,
              ) *
                radius,
            joe.y +
              Math.sin(
                angle,
              ) *
                radius *
                0.58,
          );
        if (
          ripplePoint.visible &&
          ripplePoint.x > -80 &&
          ripplePoint.x <
            WIDTH + 80
        ) {
          if (!drawing) {
            env.ctx.moveTo(
              ripplePoint.x,
              ripplePoint.y,
            );
            drawing = true;
          } else {
            env.ctx.lineTo(
              ripplePoint.x,
              ripplePoint.y,
            );
          }
        } else {
          drawing = false;
        }
      }
      env.ctx.stroke();
    }
    env.ctx.restore();
  }

  function drawFloodlightAtmosphere() {
    const lights =
      COURSE_FLOODLIGHTS;
    const quality =
      effectQualityScale();
    for (
      let index = 0;
      index < lights.length;
      index += 1
    ) {
      const lightEntry =
        lights[index];
      const light =
        lightEntry.obstacle;
      const point =
        worldToScreen(
          light.x,
          light.y,
        );
      if (
        !point.visible ||
        point.x < -220 ||
        point.x > WIDTH + 220
      ) {
        continue;
      }
      const power =
        floodlightPowerAt(
          light,
          lightEntry.obstacleIndex,
        );
      const bulbY =
        point.y -
        clamp(
          4.7 *
            point.pixelsPerMeter,
          48,
          230,
        );
      const beamWidth =
        clamp(
          light.lightRadius *
            point.scale *
            2.35,
          46,
          310,
        );
      env.ctx.save();
      env.ctx.globalCompositeOperation =
        "screen";
      const beam =
        env.ctx.createLinearGradient(
          point.x,
          bulbY,
          point.x,
          point.y + 20,
        );
      beam.addColorStop(
        0,
        `rgba(255,205,118,${
          0.12 * power
        })`,
      );
      beam.addColorStop(
        0.58,
        `rgba(210,156,79,${
          0.052 * power
        })`,
      );
      beam.addColorStop(
        1,
        "rgba(177,122,55,0)",
      );
      env.ctx.fillStyle = beam;
      env.ctx.beginPath();
      env.ctx.moveTo(
        point.x - 4,
        bulbY,
      );
      env.ctx.lineTo(
        point.x -
          beamWidth,
        point.y + 24,
      );
      env.ctx.lineTo(
        point.x +
          beamWidth,
        point.y + 24,
      );
      env.ctx.lineTo(
        point.x + 4,
        bulbY,
      );
      env.ctx.closePath();
      env.ctx.fill();
      if (quality >= 0.55) {
        const groundGlow =
          env.ctx.createRadialGradient(
            point.x,
            point.y + 4,
            0,
            point.x,
            point.y + 4,
            beamWidth,
          );
        groundGlow.addColorStop(
          0,
          `rgba(236,183,94,${
            0.08 * power
          })`,
        );
        groundGlow.addColorStop(
          1,
          "rgba(236,183,94,0)",
        );
        env.ctx.fillStyle =
          groundGlow;
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x,
          point.y + 4,
          beamWidth,
          Math.max(
            8,
            beamWidth * 0.2,
          ),
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
      }
      if (
        light.id.startsWith(
          "range-light",
        )
      ) {
        const mothCount =
          quality < 0.55
            ? 3
            : quality < 0.85
              ? 6
              : 9;
        for (
          let moth = 0;
          moth < mothCount;
          moth += 1
        ) {
          const seed =
            hash(
              index * 97 +
                moth * 43,
            );
          const orbit =
            state.reducedMotion
              ? moth * 0.88
              : state.hole.elapsed *
                  (
                    1.3 +
                    seed * 2.2
                  ) +
                moth * 1.71;
          const mothX =
            point.x +
            Math.cos(orbit) *
              (
                9 +
                seed * 38
              ) *
              point.scale;
          const mothY =
            bulbY +
            Math.sin(
              orbit * 1.7,
            ) *
              (
                6 +
                seed * 22
              ) *
              point.scale;
          env.ctx.fillStyle =
            `rgba(255,221,149,${
              0.2 +
              power * 0.42
            })`;
          env.ctx.fillRect(
            Math.round(mothX),
            Math.round(mothY),
            Math.max(
              1,
              Math.round(
                point.scale * 2,
              ),
            ),
            1,
          );
        }
        if (
          power < 0.7 &&
          !state.reducedMotion
        ) {
          env.ctx.strokeStyle =
            `rgba(156,220,225,${
              0.18 +
              (
                1 - power
              ) *
                0.34
            })`;
          env.ctx.lineWidth =
            Math.max(
              1,
              point.scale * 1.4,
            );
          env.ctx.beginPath();
          env.ctx.moveTo(
            point.x - 7,
            bulbY + 2,
          );
          for (
            let arc = 1;
            arc <= 5;
            arc += 1
          ) {
            env.ctx.lineTo(
              point.x -
                7 +
                arc * 3 +
                (
                  hash(
                    arc * 41 +
                      index * 17 +
                      Math.floor(
                        state.hole.elapsed *
                          20,
                      )
                  ) -
                  0.5
                ) *
                  7,
              bulbY +
                arc * 3,
            );
          }
          env.ctx.stroke();
        }
      }
      env.ctx.restore();
    }
  }

  function drawReleaseBeacon() {
    const zone =
      courseZoneAt(
        state.player.y,
      );
    const distance =
      worldDistance(
        state.player,
        SHED_EXIT,
      );
    if (
      zone.id !==
        "release_corridor" &&
      distance > 145
    ) {
      return;
    }
    const point =
      worldToScreen(
        SHED_EXIT.x,
        SHED_EXIT.y + 2,
      );
    if (
      !point.visible ||
      point.x < -260 ||
      point.x > WIDTH + 260
    ) {
      return;
    }
    const beaconY =
      point.y -
      clamp(
        5.1 *
          point.pixelsPerMeter,
        54,
        240,
      );
    const pulse =
      state.reducedMotion
        ? 0.64
        : 0.45 +
          Math.pow(
            Math.max(
              0,
              Math.sin(
                state.hole.elapsed *
                  4.2,
              ),
            ),
            5,
          ) *
            0.55;
    const radius =
      clamp(
        54 * point.scale,
        28,
        116,
      );
    env.ctx.save();
    env.ctx.globalCompositeOperation =
      "screen";
    const halo =
      env.ctx.createRadialGradient(
        point.x,
        beaconY,
        0,
        point.x,
        beaconY,
        radius,
      );
    halo.addColorStop(
      0,
      `rgba(255,93,44,${
        pulse * 0.36
      })`,
    );
    halo.addColorStop(
      0.36,
      `rgba(202,43,25,${
        pulse * 0.14
      })`,
    );
    halo.addColorStop(
      1,
      "rgba(157,20,12,0)",
    );
    env.ctx.fillStyle = halo;
    env.ctx.fillRect(
      point.x - radius,
      beaconY - radius,
      radius * 2,
      radius * 2,
    );
    if (!state.reducedMotion) {
      const sweep =
        Math.sin(
          state.hole.elapsed *
            0.82,
        );
      const endX =
        point.x +
        sweep *
          clamp(
            310 *
              point.scale,
            120,
            380,
          );
      const beam =
        env.ctx.createLinearGradient(
          point.x,
          beaconY,
          endX,
          point.y,
        );
      beam.addColorStop(
        0,
        `rgba(255,78,37,${
          pulse * 0.13
        })`,
      );
      beam.addColorStop(
        1,
        "rgba(255,78,37,0)",
      );
      env.ctx.fillStyle = beam;
      env.ctx.beginPath();
      env.ctx.moveTo(
        point.x,
        beaconY,
      );
      env.ctx.lineTo(
        endX - 26,
        point.y + 10,
      );
      env.ctx.lineTo(
        endX + 26,
        point.y + 10,
      );
      env.ctx.closePath();
      env.ctx.fill();
    }
    env.ctx.restore();
  }

  function drawPlayerBreath() {
    if (
      !state.hole ||
      state.hole.tutorialVisible
    ) {
      return;
    }
    const zone =
      courseZoneAt(
        state.player.y,
      );
    const threat =
      threatAtmosphereState();
    const coldZone =
      [
        "water_hazard",
        "dead_green",
        "night_range",
        "release_corridor",
      ].includes(zone.id);
    const strength =
      clamp(
        (
          coldZone
            ? 0.48
            : 0.12
        ) +
          threat.pressure * 0.46 +
          (
            state.hole.focus
              ? 0.16
              : 0
          ),
        0,
        1,
      );
    if (strength < 0.18) {
      return;
    }
    const phase =
      state.reducedMotion
        ? 0.3
        : (
            state.hole.elapsed %
              3.6
          ) /
          3.6;
    if (
      !state.reducedMotion &&
      phase > 0.46
    ) {
      return;
    }
    const exhale =
      state.reducedMotion
        ? 0.42
        : smoothstep(
            clamp(
              phase / 0.46,
              0,
              1,
            ),
          );
    const alpha =
      strength *
      (
        state.reducedMotion
          ? 0.035
          : Math.sin(
              exhale * Math.PI,
            ) * 0.09
      );
    if (alpha <= 0.002) {
      return;
    }
    env.ctx.save();
    env.ctx.globalCompositeOperation =
      "screen";
    const puffCount =
      state.reducedMotion
        ? 2
        : 4;
    for (
      let puff = 0;
      puff < puffCount;
      puff += 1
    ) {
      const offset =
        puff /
        puffCount;
      const rise =
        exhale *
          76 +
        offset * 18;
      const drift =
        state.reducedMotion
          ? 0
          : Math.sin(
              state.hole.elapsed *
                0.9 +
                puff * 1.8,
            ) *
            (
              9 +
              puff * 4
            );
      const x =
        WIDTH * 0.5 +
        24 +
        drift +
        exhale * 34;
      const y =
        HEIGHT * 0.69 -
        rise;
      const radius =
        18 +
        exhale * 44 +
        puff * 7;
      const mist =
        env.ctx.createRadialGradient(
          x,
          y,
          0,
          x,
          y,
          radius,
        );
      mist.addColorStop(
        0,
        `rgba(201,226,218,${
          alpha *
          (
            0.62 -
            offset * 0.08
          )
        })`,
      );
      mist.addColorStop(
        0.52,
        `rgba(141,180,170,${
          alpha * 0.28
        })`,
      );
      mist.addColorStop(
        1,
        "rgba(141,180,170,0)",
      );
      env.ctx.save();
      env.ctx.translate(x, y);
      env.ctx.scale(
        1.55 +
          exhale * 0.4,
        0.52,
      );
      env.ctx.fillStyle = mist;
      env.ctx.beginPath();
      env.ctx.arc(
        0,
        0,
        radius,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      env.ctx.restore();
    }
    env.ctx.restore();
  }

  function drawThreatRefraction() {
    const threat =
      threatAtmosphereState();
    if (threat.pressure < 0.12) {
      return;
    }
    const edgeLeft =
      threat.direction <= 0;
    const edgeStrength =
      threat.pressure *
      (
        0.22 +
        Math.abs(
          threat.direction,
        ) *
          0.22
      );
    env.ctx.save();
    env.ctx.globalCompositeOperation =
      "screen";
    const mowerWash =
      env.ctx.createLinearGradient(
        edgeLeft ? 0 : WIDTH,
        HEIGHT * 0.5,
        edgeLeft
          ? WIDTH * 0.42
          : WIDTH * 0.58,
        HEIGHT * 0.5,
      );
    mowerWash.addColorStop(
      0,
      `rgba(239,83,38,${
        edgeStrength
      })`,
    );
    mowerWash.addColorStop(
      0.24,
      `rgba(205,126,55,${
        edgeStrength * 0.28
      })`,
    );
    mowerWash.addColorStop(
      1,
      "rgba(205,126,55,0)",
    );
    env.ctx.fillStyle =
      mowerWash;
    env.ctx.fillRect(
      edgeLeft
        ? 0
        : WIDTH * 0.58,
      HEIGHT * 0.08,
      WIDTH * 0.42,
      HEIGHT * 0.84,
    );
    if (!state.reducedMotion) {
      const bands =
        4 +
        Math.round(
          threat.pressure * 4,
        );
      for (
        let band = 0;
        band < bands;
        band += 1
      ) {
        const seed =
          hash(
            band * 71 +
              Math.floor(
                state.hole.elapsed *
                  8,
              ) *
                13,
          );
        const y =
          64 +
          seed *
            (HEIGHT - 128);
        const width =
          44 +
          hash(
            band * 29 +
              7,
          ) *
            190;
        const x =
          edgeLeft
            ? 0
            : WIDTH - width;
        env.ctx.fillStyle =
          `rgba(81,207,211,${
            threat.pressure *
            0.035
          })`;
        env.ctx.fillRect(
          x +
            (
              edgeLeft
                ? 3
                : -3
            ),
          y,
          width,
          1,
        );
        env.ctx.fillStyle =
          `rgba(244,68,39,${
            threat.pressure *
            0.045
          })`;
        env.ctx.fillRect(
          x +
            (
              edgeLeft
                ? -2
                : 2
            ),
          y + 2,
          width,
          1,
        );
      }
    }
    env.ctx.restore();
  }

  function drawHorrorVisualFlash() {
    const flash =
      state.hole?.horrorDirector
        ?.visualFlash;
    if (!flash) {
      return;
    }
    const art =
      flash.type === "joe_flash"
        ? horrorFlashJoeArt
        : screenTearCourseArt;
    if (
      !art.complete ||
      art.naturalWidth <= 0
    ) {
      return;
    }
    const progress = clamp(
      1 -
        flash.seconds /
          flash.duration,
      0,
      1,
    );
    const fadeIn = smoothstep(
      clamp(progress / 0.16, 0, 1),
    );
    const fadeOut = smoothstep(
      clamp(
        flash.seconds /
          (flash.duration * 0.58),
        0,
        1,
      ),
    );
    const envelope =
      fadeIn * fadeOut;
    if (envelope <= 0.008) {
      return;
    }
    const quality =
      effectQualityScale();
    const overlay =
      cachedHorrorOverlay(art);
    if (!overlay) {
      return;
    }
    env.ctx.save();
    env.ctx.globalCompositeOperation =
      "screen";
    env.ctx.globalAlpha =
      envelope *
      flash.strength *
      (
        state.reducedMotion
          ? flash.type ===
            "joe_flash"
            ? 0.2
            : 0.16
          : flash.type ===
              "joe_flash"
            ? 0.48
            : 0.44
      );
    if (flash.side < 0) {
      env.ctx.translate(WIDTH, 0);
      env.ctx.scale(-1, 1);
    }
    env.ctx.drawImage(
      overlay,
      state.reducedMotion
        ? 0
        : flash.side *
            Math.round(
              3 + progress * 7,
            ),
      0,
    );
    env.ctx.restore();
    if (!state.reducedMotion) {
      const seamCount =
        quality < 0.55
          ? 3
          : quality < 0.85
            ? 5
            : 7;
      const step = Math.floor(
        progress * 3,
      );
      env.ctx.save();
      for (
        let index = 0;
        index < seamCount;
        index += 1
      ) {
        const seed = hash(
          flash.seed +
            index * 71 +
            step * 113,
        );
        const y = Math.round(
          30 +
            hash(
              flash.seed +
                index * 41,
            ) *
              (HEIGHT - 92),
        );
        const width = Math.round(
          130 + seed * 470,
        );
        const offset = Math.round(
          flash.side *
            (
              5 +
              seed * 24
            ) *
            envelope,
        );
        const x =
          hash(
            flash.seed +
              index * 97,
          ) *
            (WIDTH - width) +
          offset;
        env.ctx.globalAlpha =
          envelope *
          flash.strength * 0.14;
        env.ctx.fillStyle =
          index % 2 === 0
            ? "#020604"
            : "#170302";
        env.ctx.fillRect(
          Math.round(x),
          y,
          width,
          2 + Math.round(seed * 5),
        );
        env.ctx.globalAlpha =
          envelope * 0.28;
        env.ctx.fillStyle =
          index % 2 === 0
            ? "#4eb3aa"
            : "#a72e22";
        env.ctx.fillRect(
          Math.round(
            x - flash.side * 3,
          ),
          y - 1,
          Math.max(
            22,
            Math.round(width * 0.42),
          ),
          1,
        );
      }
      env.ctx.restore();
    }
  }

  function drawFloodlightMoths() {
    const floodlight =
      PRIMARY_FLOODLIGHT;
    if (!floodlight) {
      return;
    }
    const point = worldToScreen(
      floodlight.x,
      floodlight.y,
    );
    if (
      !point.visible ||
      point.x < -160 ||
      point.x > WIDTH + 160
    ) {
      return;
    }
    const power =
      floodlightPower();
    const blackout =
      state.hole.blackoutTimer > 1.2;
    const insectCount =
      Math.max(
        6,
        Math.round(
          15 *
            effectQualityScale(),
        ),
      );
    const lightY =
      point.y -
      clamp(
        5 *
          point.pixelsPerMeter,
        48,
        210,
      );
    env.ctx.save();
    env.ctx.globalCompositeOperation =
      "screen";
    for (
      let index = 0;
      index < insectCount;
      index += 1
    ) {
      const seed =
        hash(index * 47 + 8);
      const orbit =
        state.reducedMotion
          ? index *
            0.71
          : state.hole.elapsed *
              (
                1.4 +
                seed * 2.8
              ) *
              (
                index % 2 === 0
                  ? 1
                  : -1
              ) +
            index * 1.91;
      const scatter =
        blackout
          ? 1.6
          : 1;
      const radiusX =
        (
          12 +
          seed * 62
        ) *
        point.scale *
        scatter;
      const radiusY =
        (
          7 +
          hash(index * 31 + 5) *
            38
        ) *
        point.scale *
        scatter;
      const mothX =
        point.x +
        Math.cos(orbit) *
          radiusX;
      const mothY =
        lightY +
        Math.sin(
          orbit *
            (
              1.4 +
              seed * 0.7
            ),
        ) *
          radiusY;
      const wing =
        Math.max(
          1,
          Math.round(
            clamp(
              point.scale *
                (
                  1.1 +
                  seed * 1.7
                ),
              1,
              4,
            ),
          ),
        );
      const flicker =
        state.reducedMotion
          ? 0.62
          : 0.44 +
            Math.abs(
              Math.sin(
                state.hole.elapsed *
                  11 +
                  index * 2.7,
              ),
            ) *
              0.48;
      env.ctx.fillStyle =
        `rgba(255,208,116,${
          (
            0.18 +
            power * 0.58
          ) *
          flicker
        })`;
      env.ctx.fillRect(
        Math.round(
          mothX - wing * 1.5,
        ),
        Math.round(mothY),
        wing,
        Math.max(
          1,
          Math.round(wing * 0.65),
        ),
      );
      env.ctx.fillRect(
        Math.round(
          mothX + wing * 0.5,
        ),
        Math.round(mothY),
        wing,
        Math.max(
          1,
          Math.round(wing * 0.65),
        ),
      );
      env.ctx.fillStyle =
        `rgba(231,234,183,${
          (
            0.24 +
            power * 0.54
          ) *
          flicker
        })`;
      env.ctx.fillRect(
        Math.round(mothX),
        Math.round(
          mothY -
            wing * 0.5,
        ),
        1,
        Math.max(2, wing),
      );
    }
    env.ctx.restore();
  }

  function drawZoneLightSeparation() {
    // Light the backdrop, then draw physical props over it. This keeps a clean
    // silhouette without adding more HUD markers or changing beam exposure.
    const palettes = [
      [76, 113, 131, .72], [122, 137, 76, .22], [58, 145, 157, .78],
      [194, 130, 67, .25], [78, 141, 121, .68], [154, 89, 62, .35],
      [133, 157, 186, .76], [192, 154, 88, .45],
    ];
    const zone = courseZoneAt(state.player.y), index = COURSE_ZONES.indexOf(zone);
    const a = palettes[index], b = palettes[Math.min(index + 1, palettes.length - 1)];
    const blend = smoothstep((state.player.y - (zone.end - 24)) / 24);
    const rgb = a.slice(0, 3).map((c, i) => Math.round(lerp(c, b[i], blend))).join(",");
    const x = lerp(a[3], b[3], blend) * WIDTH;
    const haze = env.ctx.createRadialGradient(x, 290, 12, x, 330, 530);
    haze.addColorStop(0, `rgba(${rgb},0.18)`);
    haze.addColorStop(.55, `rgba(${rgb},0.07)`);
    haze.addColorStop(1, `rgba(${rgb},0)`);
    env.ctx.fillStyle = haze;
    env.ctx.fillRect(0, 180, WIDTH, 460);
    // Calm dense background texture where an interaction needs attention.
    if (activeInteractionPromptOwner()) {
      const separation = env.ctx.createLinearGradient(0, 310, 0, HEIGHT);
      separation.addColorStop(0, "rgba(2,9,7,0)");
      separation.addColorStop(1, "rgba(2,9,7,0.16)");
      env.ctx.fillStyle = separation;
      env.ctx.fillRect(0, 310, WIDTH, HEIGHT - 310);
    }
  }
  function drawFirstHole() {
    if(spatialViewEnabled()&&drawSpatialFirstHole())return;
    for(const entry of assetLoading.entries)if(entry.status === "deferred"){entry.status="queued";assetLoading.queue.push(entry);}
    pumpAssetQueue();
    if(state.hole.rebuild.lab==="calibration"){drawCalibration();return;}
    const key = activeKeyPoint();
    const sprinkler = activeSprinklerPoint();
    const progress = clamp(state.player.y / COURSE_LENGTH, 0, 1);
    const zone = courseZoneAt(state.player.y);
    const walkBob =
      courseLocomotionState().bob;
    const footingGuidance =
      footingHazardBypassGuidance();
    const collisionRecoveryRoute =
      collisionRecoveryWorldRoutePresentation();

    env.ctx.fillStyle = "#07120c";
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    env.ctx.save();
    applyCourseCameraTransform();
    drawCourseBackdrop(
      progress,
      walkBob,
    );

    const dangerTint = env.ctx.createLinearGradient(0, 0, 0, HEIGHT);
    dangerTint.addColorStop(0, "rgba(3,12,10,0.08)");
    dangerTint.addColorStop(0.62, "rgba(7,20,10,0.05)");
    dangerTint.addColorStop(1, `rgba(20,4,1,${0.1 + progress * 0.13})`);
    env.ctx.fillStyle = dangerTint;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    env.ctx.fillStyle = `rgba(${zone.tint},0.08)`;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    drawZoneLightSeparation();
    if (state.hole.overtime) {
      const overtimeGrade =
        env.ctx.createLinearGradient(
          0,
          0,
          WIDTH,
          0,
        );
      overtimeGrade.addColorStop(
        0,
        "rgba(116,24,10,0.16)",
      );
      overtimeGrade.addColorStop(
        0.28,
        "rgba(116,24,10,0)",
      );
      overtimeGrade.addColorStop(
        0.72,
        "rgba(116,24,10,0)",
      );
      overtimeGrade.addColorStop(
        1,
        "rgba(116,24,10,0.16)",
      );
      env.ctx.fillStyle = overtimeGrade;
      env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
      env.ctx.strokeStyle = "rgba(222,91,43,0.42)";
      env.ctx.lineWidth = 2;
      env.ctx.strokeRect(
        18,
        18,
        WIDTH - 36,
        HEIGHT - 36,
      );
    }

    drawPerspectiveCourse(progress, walkBob);
    drawDeadGreenGround();
    drawFootingHazards();
    drawBunkerSand();
    drawWetTurf();
    drawTurfMarks();
    drawPlayerGroundResponses();
    drawCourseEchoTrail();
    drawRecoverableGolfBalls();
    drawChangeRequest();
    drawAppealDocument();
    drawSpectralCourseFigures();

    drawGroundFog(
      progress,
      walkBob,
    );
    drawZoneSetPieceWorld();
    drawJoeThreatBeam();
    drawCrosswindWeather(
      progress,
      walkBob,
    );
    drawMowerThreatRipples();
    drawFloodlightAtmosphere();
    drawReleaseBeacon();

    drawMotes(state.time, 28, "198,173,81", HEIGHT * 0.16);
    drawCourseBoundaryRopes();
    drawCourseWayfindingStakes();
    // Ground-route overlays are omitted so the player discovers the course.
    drawStatusRequestSpatialFootprint();
    drawCadenceForecast();
    drawCourseCollisionFootprints();
    drawMowerWorldParticles(
      "behind",
    );
    drawLayeredCourseEntities();
    drawPracticeBell();
    drawMowerWorldParticles(
      "front",
    );
    drawFloodlightMoths();
    drawCloudMoonlightGrade(
      progress,
      walkBob,
    );
    drawWorldEffects();
    drawJoeWorldLabel();
    drawNearbyBlockerCallouts();
    drawStatusRequestRearEdgeCue();

    if (!state.hole.keyCollected) {
      drawWorldInteractable(
        key,
        0,
        "SHED KEY",
        "#e7bd58",
        "shed-key",
      );
    }
    if (!state.hole.sprinklerUsed) {
      drawWorldInteractable(
        sprinkler,
        2,
        "DRAIN VALVE",
        "#6aa8a0",
        "sprinkler",
      );
    }
    if (state.hole.distraction && state.hole.distractionTimer > 0) {
      const distraction =
        state.hole.distraction;
      const fieldActionSignal =
        activeFieldActionSignal();
      const statusAck =
        distraction.kind ===
        "status_ack";
      const statusEscalation =
        distraction.kind ===
        "status_escalation";
      const noiseHazardSignal =
        distraction.kind ===
        "noise_hazard";
      const hazardMessageActive =
        noiseHazardSignal &&
        state.hole.messageTimer >
          0.75;
      if (
        !statusAck &&
        !statusEscalation &&
        !hazardMessageActive
      ) {
        drawWorldMarker(
          distraction.x,
          distraction.y,
          distraction.kind === "appeal"
            ? `APPEAL REVIEW // ${state.hole.appealReviewTimer.toFixed(1)}s`
            : noiseHazardSignal
              ? `NOISE SOURCE // ${state.hole.distractionTimer.toFixed(1)}s`
              : fieldActionSignal
                ? fieldActionSignal.worldLabel
                : "DISTRACTION",
          distraction.kind === "appeal"
            ? "#ef9653"
            : noiseHazardSignal
              ? "#e0ad52"
              : fieldActionSignal
                ? fieldActionSignal.color
                : "#d6a74c",
          distraction.kind === "appeal"
            ? "CR"
            : fieldActionSignal
              ? "!!"
              : "!",
        );
      }
    }
    const statusSpatialConsequence =
      activeStatusRequestSpatialConsequence();
    if (statusSpatialConsequence) {
      drawWorldMarker(
        statusSpatialConsequence
          .target.x,
        statusSpatialConsequence
          .target.y,
        statusSpatialConsequence
          .worldLabel,
        statusSpatialConsequence.color,
        statusSpatialConsequence.glyph,
      );
    }
    const fieldBreakaway =
      activeFieldActionBreakaway();
    if (fieldBreakaway) {
      if (fieldBreakaway.reached) {
        drawFieldBreakawayHoldPanel(
          fieldBreakaway,
        );
      } else {
        drawWorldMarker(
          fieldBreakaway.target.x,
          fieldBreakaway.target.y,
          `SAFE BREAK // ${fieldBreakaway.coverLabel}`,
          fieldBreakaway.color,
          ">>",
        );
      }
    }
    const changeRequest =
      activeChangeRequest();
    if (
      !state.hole.changeRequestCollected &&
      !state.hole.appealUsed &&
      (state.hole.focus ||
        worldDistance(
          state.player,
          changeRequest,
        ) < 70)
    ) {
      drawWorldMarker(
        changeRequest.x,
        changeRequest.y,
        `${changeRequest.code} // UNFILED`,
        "#e26f38",
        "◇",
      );
    }
    const requiredAction =
      nextNightOrderAction();
    for (
      let index = 0;
      index < NIGHT_ORDER_ACTIONS.length;
      index += 1
    ) {
      const action =
        NIGHT_ORDER_ACTIONS[index];
      if (
        nightOrderActionCompleted(
          action,
        )
      ) {
        continue;
      }
      const distance = worldDistance(
        state.player,
        action,
      );
      if (
        distance >= action.radius &&
        (
        action.id ===
          requiredAction?.id ||
        state.hole.focus ||
        distance < 82
        )
      ) {
        drawWorldMarker(
          action.x,
          action.y,
          `${action.code} // ${action.shortLabel}`,
          action.color,
          `${index + 1}`,
          action.radius,
          action.id,
        );
      }
    }
    const drainExitDistance =
      worldDistance(
        state.player,
        DRAIN_EXIT,
      );
    if (
      state.hole.drainUnlocked ||
      state.hole.focus ||
      drainExitDistance < 150
    ) {
      drawWorldMarker(
        DRAIN_EXIT.x,
        DRAIN_EXIT.y,
        state.hole.drainUnlocked ? "DRAIN EXIT — OPEN" : "DRAIN — SEALED",
        state.hole.drainUnlocked ? "#73c9aa" : "#778178",
        state.hole.drainUnlocked ? "⇩" : "×",
        DRAIN_EXIT.radius,
        "drain-exit",
      );
    }
    const shedExitDistance =
      worldDistance(
        state.player,
        SHED_EXIT,
      );
    if (
      (!state.hole.drainUnlocked ||
        state.hole.keyCollected) &&
      (
        state.hole.keyCollected ||
        state.hole.focus ||
        shedExitDistance < 150
      )
    ) {
      drawWorldMarker(
        SHED_EXIT.x,
        SHED_EXIT.y,
        "MAINTENANCE SHED",
        "#d8b46b",
        "⌂",
        SHED_EXIT.radius,
        "maintenance-shed",
      );
    }

    const openingForeground = drawForegroundFringe(walkBob);

    if (openingForeground.visibility > 0.01) {
      for (let index = 0; index < 54; index += 1) {
        const x =
          openingForeground.x +
          index / 53 * openingForeground.width;
        const height =
          (10 + hash(index * 31) * 36) *
          (1 + openingForeground.departure * 0.5) *
          openingForeground.visibility;
        const rootY =
          openingForeground.y +
          openingForeground.height;
        const sway = state.reducedMotion ? 0 : Math.sin(state.time * 1.6 + index) * 4;
        env.ctx.strokeStyle = `rgba(24,48,18,${
          (0.42 + hash(index) * 0.3) *
          openingForeground.visibility
        })`;
        env.ctx.lineWidth = 2;
        env.ctx.beginPath();
        env.ctx.moveTo(x, rootY);
        env.ctx.lineTo(x + sway, rootY - height);
        env.ctx.stroke();
      }
    }

    env.ctx.restore();
    drawScreenTexture();
    if (state.hole.tutorialVisible) {
      drawTutorialBriefing();
      return;
    }
    drawTensionOmen();
    drawLookBackFeedback();
    drawPeripheralHorrorManifestation();
    drawLateralCameraFeedback();
    drawForwardMotionFeedback();
    drawSecondWindFeedback();
    drawCollisionContactOverlay();

    drawSuspenseEffects();
    drawPursuitEffects();
    drawComposureFeedback();
    drawThreatRefraction();
    drawHorrorVisualFlash();
    drawNearMowerDebris();
    drawPlayerBreath();
    drawBlindsideTransferPath();
    drawConcealmentEffects();
    drawListeningFocus();
    drawCutTraceMemory();
    drawCutTraceFeedback();
    drawCadenceForecastCompass();
    drawContactBreakFeedback();
    drawAppealReviewFeedback();
    drawStatusRequestFeedback();
    drawBlindsideTransferFeedback();
    drawGolfBallTactics();
    drawFootingHazardApproachCue(
      footingGuidance,
    );
    drawFirstHoleOverlay();
    drawEscapeFiling();
    drawJoeStateBanner();
    drawDeliveryAward();
    drawRiskPremiumAward();
    drawThreatCaptions();
    drawJoeBark();
    if (!state.hole.ballAim.active) {
      drawText("+", WIDTH * 0.5, HEIGHT * 0.52 + walkBob, 24, "#e0e6d6", "center", true);
      if (
        !state.hole.escapeFiling.active &&
        !state.hole.escapeFiling.sealing &&
        !state.hole.statusRequest.active &&
        !emergencyAppealOwnsSignalLane() &&
        !state.hole.riskAward &&
        !state.hole.deliveryAward
      ) {
        drawMovementFeedback(walkBob);
      }
    }
    drawTouchControls();
  }

  function drawClockedOut() {
    const horizonY = 388;
    const drift = state.reducedMotion
      ? 0
      : Math.sin(state.time * 0.22) * 6;

    env.ctx.fillStyle = "#020706";
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const dawn = env.ctx.createLinearGradient(0, 40, 0, horizonY + 80);
    dawn.addColorStop(0, "#030909");
    dawn.addColorStop(0.54, "#0a1915");
    dawn.addColorStop(0.78, "#34251b");
    dawn.addColorStop(1, "#9a5632");
    env.ctx.fillStyle = dawn;
    env.ctx.fillRect(0, 0, WIDTH, horizonY + 80);

    env.ctx.fillStyle = "rgba(232,137,70,0.12)";
    env.ctx.fillRect(0, horizonY - 12, WIDTH, 4);
    env.ctx.fillStyle = "rgba(241,174,92,0.08)";
    env.ctx.fillRect(0, horizonY - 24, WIDTH, 3);
    env.ctx.fillStyle = "rgba(234,183,115,0.54)";
    env.ctx.fillRect(1034, horizonY - 39, 62, 8);
    env.ctx.fillStyle = "rgba(242,195,123,0.24)";
    env.ctx.fillRect(1022, horizonY - 43, 86, 4);

    env.ctx.fillStyle = "#0a1510";
    polygon([
      [0, horizonY + 20],
      [0, horizonY - 18],
      [150, horizonY - 54],
      [305, horizonY - 24],
      [470, horizonY - 76],
      [650, horizonY - 31],
      [820, horizonY - 62],
      [1000, horizonY - 27],
      [1165, horizonY - 65],
      [WIDTH, horizonY - 38],
      [WIDTH, horizonY + 20],
    ]);
    env.ctx.fillStyle = "#071009";
    polygon([
      [0, horizonY + 90],
      [0, horizonY + 29],
      [205, horizonY - 2],
      [406, horizonY + 32],
      [622, horizonY - 9],
      [845, horizonY + 28],
      [1058, horizonY - 4],
      [WIDTH, horizonY + 22],
      [WIDTH, horizonY + 90],
    ]);

    env.ctx.fillStyle = "#030805";
    env.ctx.fillRect(0, horizonY + 52, WIDTH, HEIGHT - horizonY - 52);
    for (let index = 0; index < 92; index += 1) {
      const rootX = index / 91 * WIDTH;
      const bladeHeight = 18 + hash(index * 61) * 58;
      const sway = state.reducedMotion
        ? 0
        : Math.sin(state.time * 0.7 + index * 1.4) * 5;
      env.ctx.strokeStyle = index % 5 === 0
        ? "rgba(60,76,37,0.72)"
        : "rgba(30,51,28,0.82)";
      env.ctx.lineWidth = index % 7 === 0 ? 3 : 2;
      env.ctx.beginPath();
      env.ctx.moveTo(rootX, HEIGHT);
      env.ctx.lineTo(rootX + sway, HEIGHT - bladeHeight);
      env.ctx.stroke();
    }
    drawMotes(state.reducedMotion?0:state.time + drift * 0.02, 14, "218,139,73", horizonY - 70);
    if(window.RCCourseMenu){drawResponsiveClubhouse();return;}

    const panel = {
      x: WIDTH * 0.5 - 326,
      y: 130,
      width: 652,
      height: 396,
    };
    env.ctx.fillStyle = "rgba(2,10,7,0.91)";
    env.ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
    strokeRect(panel.x, panel.y, panel.width, panel.height, "#586847", 2);
    env.ctx.fillStyle = "rgba(180,101,48,0.72)";
    env.ctx.fillRect(panel.x, panel.y, panel.width, 5);
    drawText("PERSONNEL ACTION // RELEASE NIGHT", panel.x + 30, panel.y + 38, 13, "#87967a", "left", true);
    drawText("STATUS  //  OUT OF OFFICE", panel.x + panel.width - 30, panel.y + 38, 12, "#b36c3f", "right", true);
    drawText("SHIFT ENDED", WIDTH * 0.5, panel.y + 112, 58, "#e9ead1", "center", true);
    drawText("The release window reopens at dawn.", WIDTH * 0.5, panel.y + 158, 20, "#dd8748", "center");

    env.ctx.fillStyle = "rgba(9,24,15,0.9)";
    env.ctx.fillRect(panel.x + 30, panel.y + 190, panel.width - 60, 78);
    strokeRect(panel.x + 30, panel.y + 190, panel.width - 60, 78, "#31432f", 1);
    drawText("NIGHT ORDER", panel.x + 50, panel.y + 218, 12, "#76866f", "left", true);
    drawText("LEFT UNSIGNED", panel.x + panel.width - 50, panel.y + 218, 13, "#d7b36b", "right", true);
    drawText("Joe's calendar remains fully committed.", WIDTH * 0.5, panel.y + 251, 14, "#a7b29e", "center");

    const promptPulse = state.reducedMotion
      ? 0.78
      : 0.68 + (Math.sin(state.time * 2.2) + 1) * 0.1;
    env.ctx.fillStyle = `rgba(24,38,22,${promptPulse})`;
    env.ctx.fillRect(panel.x + 118, panel.y + 302, panel.width - 236, 54);
    strokeRect(panel.x + 118, panel.y + 302, panel.width - 236, 54, "#8b7844", 1);
    drawText(
      clockedOutReturnPrompt(),
      WIDTH * 0.5,
      panel.y + 336,
      15,
      "#d7d8bc",
      "center",
      true,
    );
    drawText("NO OVERTIME WAS AUTHORIZED.", WIDTH - 28, HEIGHT - 24, 11, "#586451", "right", true);
  }

  function nextNightOrderVariant() { return RUN_VARIANTS[0]; }

  function nextPerformanceTarget() {
    const variant =
      activeRunVariant();
    const earned =
      performanceStampsFor(
        variant.id,
      );
    const target =
      PERFORMANCE_STAMPS.find(
        (stamp) =>
          !earned.includes(
            stamp.id,
          ),
      );
    if (target) {
      return {
        id: target.id,
        name: target.name,
        shortName:
          target.shortName,
        hint: target.hint,
        complete: false,
      };
    }
    return {
      id: "perfect_file",
      name: "PERFECT FILE",
      shortName: "PERFECT",
      hint:
        "Defend all four stamps and improve the record",
      complete: true,
    };
  }

  function courseEchoEffectiveScoreGain(
    result,
    basePoints,
  ) {
    if (
      !result.overtime ||
      !result.breakdown
    ) {
      return basePoints;
    }
    const currentBase =
      result.score -
      result.breakdown.overtime;
    const nextOvertime = Math.round(
      (
        currentBase +
        basePoints
      ) *
        (
          OVERTIME_SCORE_MULTIPLIER -
          1
        ),
    );
    return (
      basePoints +
      nextOvertime -
      result.breakdown.overtime
    );
  }

  function courseEchoScoreRecoveryPlan(
    result,
    scoreGap,
  ) {
    if (
      !result?.breakdown ||
      scoreGap <= 0
    ) {
      return null;
    }
    const candidates = [];
    const addCandidate = (
      id,
      label,
      compactName,
      basePoints,
      detail,
    ) => {
      if (basePoints <= 0) {
        return;
      }
      const scorePoints =
        courseEchoEffectiveScoreGain(
          result,
          basePoints,
        );
      candidates.push({
        id,
        label,
        compactLabel:
          `${compactName} +${scorePoints.toLocaleString()}`,
        detail,
        basePoints,
        scorePoints,
        coversGap:
          scorePoints >= scoreGap,
      });
    };
    if (
      result.breakdown.changeRequest ===
        0
    ) {
      addCandidate(
        "change_request",
        "BANK CHANGE REQUEST",
        "CHANGE",
        CHANGE_REQUEST_BONUS,
        "Secure the exposed document and carry it to an exit",
      );
    }
    const ballCapacity =
      result.overtime ? 2 : 4;
    const missingBalls = Math.max(
      0,
      ballCapacity -
        result.ballsRemaining,
    );
    if (missingBalls > 0) {
      addCandidate(
        "ball_recovery",
        `RECLAIM ${missingBalls} ${missingBalls === 1 ? "BALL" : "BALLS"}`,
        missingBalls === 1
          ? "BALL"
          : "BALLS",
        missingBalls * 180,
        "Recover thrown golf balls before Final Filing",
      );
    }
    const missingBunkerBaits =
      Math.max(
        0,
        2 -
          Math.min(
            2,
            result.sandTrapCount,
          ),
      );
    if (missingBunkerBaits > 0) {
      addCandidate(
        "bunker_bait",
        `BAIT ${missingBunkerBaits} ${missingBunkerBaits === 1 ? "BUNKER" : "BUNKERS"}`,
        missingBunkerBaits === 1
          ? "BUNKER"
          : "BUNKERS",
        missingBunkerBaits *
          BUNKER_TRAP_BONUS,
        "Pull Joe through unused bunker sand",
      );
    }
    const stealthPoints = Math.max(
      0,
      1100 -
        result.breakdown.stealth,
    );
    if (
      stealthPoints > 0 &&
      (
        result.maxDetection > 0 ||
        result.pursuitSeconds > 0
      )
    ) {
      addCandidate(
        "stealth_recovery",
        "KEEP JOE UNCONFIRMED",
        "STEALTH",
        stealthPoints,
        "Reduce peak attention and pursuit time",
      );
    }
    let paceSeconds = 0;
    let paceBasePoints = 0;
    let paceScorePoints = 0;
    while (
      paceSeconds <
        result.timeSeconds &&
      paceScorePoints < scoreGap
    ) {
      paceSeconds = Number(
        (
          paceSeconds + 0.1
        ).toFixed(1),
      );
      const nextTimeBonus = Math.max(
        0,
        Math.round(
          (
            270 -
            Math.max(
              0,
              result.timeSeconds -
                paceSeconds,
            )
          ) * 9,
        ),
      );
      paceBasePoints = Math.max(
        0,
        nextTimeBonus -
          result.breakdown.time,
      );
      paceScorePoints =
        courseEchoEffectiveScoreGain(
          result,
          paceBasePoints,
        );
    }
    if (paceScorePoints > 0) {
      candidates.push({
        id: "pace_score",
        label:
          `FINISH ${paceSeconds.toFixed(1)}s FASTER`,
        compactLabel:
          `PACE +${paceScorePoints.toLocaleString()}`,
        detail:
          "Shorten the route while preserving filed score",
        basePoints: paceBasePoints,
        scorePoints: paceScorePoints,
        coversGap:
          paceScorePoints >= scoreGap,
      });
    }
    candidates.sort(
      (a, b) =>
        b.scorePoints -
          a.scorePoints ||
        Number(b.coversGap) -
          Number(a.coversGap),
    );
    const best = candidates[0];
    if (!best) {
      return null;
    }
    return {
      ...best,
      summary:
        `${best.label} +${best.scorePoints.toLocaleString()}`,
    };
  }

  function courseEchoRematchTarget(
    result,
  ) {
    const adjudication =
      courseEchoResultAdjudication(
        result,
      );
    if (
      !adjudication ||
      adjudication.outcome ===
        "overtaken"
    ) {
      return null;
    }
    const common = {
      source: "course_echo",
      recordScore:
        adjudication.recordScore,
      route:
        result.echoRoute ||
        result.route,
      basis: adjudication.basis,
      outcome:
        adjudication.outcome,
    };
    if (
      adjudication.basis === "score"
    ) {
      const scoreGap = Math.abs(
        adjudication.scoreDelta,
      );
      const recoveryPlan =
        courseEchoScoreRecoveryPlan(
          result,
          scoreGap,
        );
      return {
        ...common,
        id: "echo_score_gap",
        name: "ECHO SCORE GAP",
        shortName:
          `SCORE +${scoreGap.toLocaleString()}`,
        detail:
          recoveryPlan
            ? `SCORE ${scoreGap.toLocaleString()} // ${recoveryPlan.compactLabel}`
            : `SCORE GAP // ${scoreGap.toLocaleString()}`,
        hint:
          `Recover ${scoreGap.toLocaleString()} score to draw level; a tie still needs faster time`,
        recoveryPlan,
        rematchMessage:
          recoveryPlan
            ? `SCORE +${scoreGap.toLocaleString()} TO TIE // ${recoveryPlan.summary}`
            : `SCORE +${scoreGap.toLocaleString()} TO TIE`,
        scoreGap,
        paceGapSeconds: Number(
          Math.abs(
            adjudication.timeDeltaSeconds,
          ).toFixed(2),
        ),
      };
    }
    if (
      adjudication.basis ===
        "time_tiebreak"
    ) {
      const paceGapSeconds = Number(
        Math.abs(
          adjudication.timeDeltaSeconds,
        ).toFixed(2),
      );
      return {
        ...common,
        id: "echo_pace_gap",
        name: "ECHO PACE GAP",
        shortName:
          `PACE -${paceGapSeconds.toFixed(2)}s`,
        detail:
          `PACE GAP // ${paceGapSeconds.toFixed(2)}s`,
        hint:
          `Hold ${adjudication.recordScore.toLocaleString()} score and recover more than ${paceGapSeconds.toFixed(2)}s`,
        scoreGap: 0,
        paceGapSeconds,
      };
    }
    // Matching a record should surface the next unearned mastery objective,
    // rather than making a meaningless hundredth of a second the whole goal.
    return null;
  }

  function resultActionPresentations(
    outcome,
  ) {
    const shedContinuation = outcome === "victory" && state.hole.escapeRoute === "shed";
    const drainContinuation = outcome === "victory" && state.hole.escapeRoute === "drain";
    const captureReview =
      outcome === "defeat"
        ? state.hole.captureReview
        : null;
    const echoTarget =
      outcome === "victory"
        ? courseEchoRematchTarget(
            state.hole.result,
          )
        : null;
    const target =
      echoTarget ||
      nextPerformanceTarget();
    const nextVariant =
      nextNightOrderVariant();
    return [
      {
        id: "rematch",
        label:
          outcome === "defeat"
            ? "Restart run"
            : shedContinuation ? "Drive the Back Nine" : drainContinuation ? "Enter the drain" : "Beat your run",
        detail:
          shedContinuation ? "LEVEL 2 // THE CART KEYS ARE WAITING" : drainContinuation ? "LEVEL 2 // UNDER THE GREEN" : captureReview
            ? `${captureReview.coachingMode === "recovery_drill" ? "DRILL" : captureReview.coachingMode === "guided_adjustment" ? "ADJUST" : "COUNTER"} // ${captureReview.shortLabel}`
            : echoTarget
              ? echoTarget.detail
              : `TARGET // ${target.shortName}`,
        description:
          shedContinuation ? "Take the service cart across the back nine. Joe has found the industrial riding mower. Reach the clubhouse garage." : drainContinuation ? "Time the irrigation crossings. Joe is following on foot with a hedge trimmer. Reach the keeper’s room." : captureReview
            ? captureReview.counterplay
            : outcome === "victory"
              ? `${runStyleSummary().title} — ${runStyleSummary().next}`
              : `${target.name} — ${target.hint}.`,
      },
      {
        id: "next_order",
        label: outcome === "defeat" ? "Continue" : "Replay chapter",
        detail: outcome === "defeat" ? `${(state.hole.rehearsalCheckpoint||state.hole.rehearsalOrigin)?.checks.length||0}/3 CHECKS SAVED // UNRANKED` : "CHAPTER 01 // NIGHT ORDER",
        description: outcome === "defeat" ? "Resume your last safe point with its checks, discoveries and supplies. Later safe points keep saving. This run will not set a score record." : "Start Night Order again from the tee.",
      },
      {
        id: "clubhouse",
        label: "Main menu",
        detail:
          "RECORDS // SETTINGS",
        description:
          "Review records, contracts, accessibility, and audio.",
      },
    ].filter(action=>outcome!=="victory"||action.id!=="next_order");
  }

  function resultActionGeometry(
    index,
  ) {
    const count=resultActionPresentations(state.mode).length;
    if (gameplayReadability().compact){const width=(WIDTH-160-(count-1)*32)/count;return {x:80+index*(width+32),y:584,width,height:96};}
    return {
      x: (WIDTH-(count*240+(count-1)*20))/2 + index * 260,
      y: 600,
      width: 240,
      height: 62,
    };
  }

  function resultActionIndexAt(
    point,
  ) {
    if (
      state.mode !== "victory" &&
      state.mode !== "defeat"
    ) {
      return -1;
    }
    for (
      let index = 0;
      index <
      resultActionPresentations(state.mode).length;
      index += 1
    ) {
      const geometry =
        resultActionGeometry(
          index,
        );
      if (
        point.x >=
          geometry.x - 8 &&
        point.x <=
          geometry.x +
            geometry.width +
            8 &&
        point.y >= 580 &&
        point.y <= 694
      ) {
        return index;
      }
    }
    return -1;
  }

  function drawResultActions(
    outcome,
    accent,
  ) {
    const captureReview =
      outcome === "defeat"
        ? state.hole.captureReview
        : null;
    const actions =
      resultActionPresentations(
        outcome,
      );
    const selected =
      actions[state.resultIndex];
    const pulse =
      state.reducedMotion
        ? 1
        : 0.86 +
          Math.sin(state.time * 5.2) *
            0.14;
    const actionDescription =
      selected.description;
    const actionDescriptionText =
      `NEXT ACTION // ${actionDescription}`;
    const incidentReviewOwnsDescription =
      outcome === "defeat" &&
      Boolean(captureReview) &&
      selected.id === "rematch";
    if (!incidentReviewOwnsDescription) {
      drawText(
        actionDescriptionText,
        WIDTH * 0.5,
        588,
        fittedTextSize(
          actionDescriptionText,
          11,
          1120,
          9,
        ),
        "#c8d1bd",
        "center",
      );
    }
    for (
      let index = 0;
      index < actions.length;
      index += 1
    ) {
      const action =
        actions[index];
      const geometry =
        resultActionGeometry(
          index,
        );
      const isSelected =
        index === state.resultIndex;
      env.ctx.fillStyle =
        isSelected
          ? outcome === "defeat"
            ? `rgba(100,20,8,${0.52 + pulse * 0.16})`
            : `rgba(46,73,39,${0.5 + pulse * 0.15})`
          : "rgba(7,18,10,0.82)";
      env.ctx.fillRect(
        geometry.x,
        geometry.y,
        geometry.width,
        geometry.height,
      );
      strokeRect(
        geometry.x,
        geometry.y,
        geometry.width,
        geometry.height,
        isSelected
          ? accent
          : "#3b4b38",
        isSelected ? 2 : 1,
      );
      if (isSelected) {
        env.ctx.fillStyle = accent;
        env.ctx.fillRect(
          geometry.x,
          geometry.y,
          geometry.width,
          3,
        );
        polygon([
          [
            geometry.x + 15,
            geometry.y + 23,
          ],
          [
            geometry.x + 24,
            geometry.y + 31,
          ],
          [
            geometry.x + 15,
            geometry.y + 39,
          ],
        ]);
      }
      drawText(
        action.label,
        geometry.x +
          geometry.width * 0.5,
        geometry.y + 27,
        15,
        isSelected
          ? "#f3ebcf"
          : "#aeb9a5",
        "center",
        isSelected,
      );
      drawText(
        action.detail,
        geometry.x +
          geometry.width * 0.5,
        geometry.y + 49,
        10,
        isSelected
          ? accent
          : "#758373",
        "center",
        isSelected,
      );
    }
    drawText(
      inputCopy(
        "← → SELECT  •  ENTER CONFIRM  •  ESC CLUBHOUSE",
        "D-PAD SELECT  •  A CONFIRM  •  B CLUBHOUSE",
        "TAP AN ACTION",
      ),
      WIDTH * 0.5,
      688,
      10,
      "#8e9b88",
      "center",
      true,
    );
  }

  function escapeTableauArt(
    usedDrain,
  ) {
    return usedDrain
      ? drainEscapeTableauArt
      : shedEscapeTableauArt;
  }

  function drawVictoryTableau(
    usedDrain,
    reveal,
  ) {
    const tableau =
      escapeTableauArt(usedDrain);
    const driftX =
      state.reducedMotion
        ? 0
        : Math.sin(
            state.time * 0.22,
          ) * 3.2;
    const driftY =
      state.reducedMotion
        ? 0
        : Math.cos(
            state.time * 0.17,
          ) * 1.4;
    const zoom =
      1.008 +
      reveal * 0.014 +
      (state.reducedMotion
        ? 0
        : Math.sin(
            state.time * 0.13,
          ) * 0.0015);
    const generatedArtDrawn =
      drawImageCover(
        env.ctx,
        tableau,
        driftX,
        driftY,
        zoom,
      );
    if (!generatedArtDrawn) {
      drawImageCover(
        env.ctx,
        holeArt,
        0,
        8,
        1.05 + reveal * 0.018,
      );
    }

    const routeWash =
      env.ctx.createLinearGradient(
        0,
        0,
        WIDTH,
        HEIGHT,
      );
    if (usedDrain) {
      routeWash.addColorStop(
        0,
        "rgba(2,14,17,0.32)",
      );
      routeWash.addColorStop(
        0.52,
        "rgba(4,18,18,0.12)",
      );
      routeWash.addColorStop(
        1,
        "rgba(2,12,9,0.34)",
      );
    } else {
      routeWash.addColorStop(
        0,
        "rgba(18,9,2,0.24)",
      );
      routeWash.addColorStop(
        0.5,
        "rgba(4,13,8,0.13)",
      );
      routeWash.addColorStop(
        1,
        "rgba(2,10,8,0.34)",
      );
    }
    env.ctx.fillStyle = routeWash;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const refugeGlow =
      usedDrain
        ? env.ctx.createRadialGradient(
            WIDTH * 0.53,
            HEIGHT * 0.28,
            10,
            WIDTH * 0.53,
            HEIGHT * 0.28,
            WIDTH * 0.55,
          )
        : env.ctx.createRadialGradient(
            WIDTH * 0.13,
            HEIGHT * 0.48,
            8,
            WIDTH * 0.13,
            HEIGHT * 0.48,
            WIDTH * 0.46,
          );
    refugeGlow.addColorStop(
      0,
      usedDrain
        ? `rgba(96,198,190,${0.035 + reveal * 0.025})`
        : `rgba(230,151,66,${0.045 + reveal * 0.035})`,
    );
    refugeGlow.addColorStop(
      1,
      "rgba(0,0,0,0)",
    );
    env.ctx.fillStyle = refugeGlow;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const vignette =
      env.ctx.createRadialGradient(
        WIDTH * 0.5,
        HEIGHT * 0.45,
        HEIGHT * 0.18,
        WIDTH * 0.5,
        HEIGHT * 0.45,
        WIDTH * 0.7,
      );
    vignette.addColorStop(
      0,
      "rgba(0,0,0,0)",
    );
    vignette.addColorStop(
      1,
      "rgba(0,2,1,0.48)",
    );
    env.ctx.fillStyle = vignette;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    return generatedArtDrawn;
  }

  function victoryScoreNotes(result){
    const scoreNotes = [];
    if (result.changeRequestCollected) {
      scoreNotes.push({
        text: `+${result.breakdown.changeRequest.toLocaleString()} UNFILED CHANGE REQUEST`,
        color: "#ef9b5f",
      });
    }
    if (result.appealUsed) {
      scoreNotes.push({
        text: `EMERGENCY APPEAL // +${result.appealForfeitedBonus.toLocaleString()} EVIDENCE FORFEITED`,
        color: "#d98255",
      });
    }
    if (result.statusAcknowledged) {
      scoreNotes.push({
        text: "STATUS ACKNOWLEDGED // ROUGH LOCATION SHARED",
        color: "#78d3bf",
      });
    }
    if (result.statusEscalated) {
      scoreNotes.push({
        text: "STATUS MISSED // STAKEHOLDER ESCALATION",
        color: "#ed746a",
      });
    }
    if (
      result.breakdown.bunker > 0
    ) {
      scoreNotes.push({
        text: `+${result.breakdown.bunker.toLocaleString()} BUNKER BAIT`,
        color: "#e6b76a",
      });
    }
    if (
      result.breakdown.recovery > 0
    ) {
      scoreNotes.push({
        text: `+${result.breakdown.recovery.toLocaleString()} RISK PREMIUM BANKED`,
        color:
          result.razorCuts > 0
            ? "#f1c75d"
            : "#d99a5e",
      });
    }
    if (
      result.breakdown.delivery > 0
    ) {
      scoreNotes.push({
        text: `+${result.breakdown.delivery.toLocaleString()} DELIVERY${result.signalBreakawayCount > 0 ? ` // CLEAN ${result.signalBreakawayCount}/${result.signalBreakawayRequired}` : ""} // PEAK ×${deliveryMultiplier(result.deliveryPeak).toFixed(1)}`,
        color:
          result.perfectSignalMask ||
          result.deliveryPeak >=
            DELIVERY_CHAIN_MAX
            ? "#f1ce69"
            : "#84c9a8",
      });
    }
    if (result.overtime) {
      scoreNotes.push({
        text: `+${result.breakdown.overtime.toLocaleString()} OVERTIME PREMIUM`,
        color: "#e69759",
      });
    }
    if (
      result.newPerformanceStamps.length >
      0
    ) {
      const stampNames =
        result.newPerformanceStamps.map(
          (id) =>
            PERFORMANCE_STAMPS.find(
              (stamp) =>
                stamp.id === id,
            )?.shortName || id,
        );
      scoreNotes.push({
        text: `STAMP${stampNames.length === 1 ? "" : "S"} FILED // ${stampNames.join(" • ")}`,
        color:
          result.dossierPerfected
            ? "#f1ce69"
            : "#84c9a8",
      });
    }
    if (
      result.newShotCraftDiscoveries
        .length > 0
    ) {
      const discoveryCodes =
        result.newShotCraftDiscoveries.map(
          (id) =>
            shotCraftDefinition(id)
              ?.code || id,
        );
      scoreNotes.push({
        text: result.shotCraftBookCompleted
          ? "SHOT BOOK COMPLETE // P • B • L"
          : `SHOT BOOK FILED // ${discoveryCodes.join(" • ")}`,
        color:
          result.shotCraftBookCompleted
            ? "#f1ce69"
            : "#8fd3a5",
      });
    }
    return scoreNotes;
  }
  function victoryStatRows(result,echoAdjudication){
    const statRows = [
      [
        echoAdjudication
          ? "TIME / ECHO PACE"
          : "TIME ON COURSE",
        courseEchoResultTimeCopy(
          result,
          echoAdjudication,
        ),
      ],
      [
        "ATTENTION AVOIDED",
        `${Math.round((1 - result.maxDetection) * 100)}%`,
      ],
      [
        "PURSUIT",
        result.cleanRun
          ? "NONE RECORDED"
          : `${result.chaseCount} / ${Math.round(result.pursuitSeconds)}s`,
      ],
      [
        "RISK / CLOSE CUTS",
        `+${result.riskPremiumBanked} / ${result.closeCalls}${result.razorCuts > 0 ? `  •  ${result.razorCuts} RAZOR` : ""}`,
      ],
      [
        "RESOURCES",
        `${result.ballsRemaining} BALL${result.ballsRemaining === 1 ? "" : "S"}  •  ${result.ballsRecovered} RECLAIMED${result.shotCraftCount > 0 ? `  •  ${result.shotCraftCount} CRAFT` : ""}`,
      ],
    ];
    return statRows;
  }
  /** Chapter 02 has two routes. Until both exits have been used, say where the other one leads. */
  function unexploredRouteNote(route){
    const exits=RCProgression.state().exits||{},other=route==='drain'?'shed':route==='shed'?'drain':null;
    if(!other||exits[other])return '';
    return other==='drain'
      ? 'UNEXPLORED ROUTE — THE DRAIN EXIT LEADS TO ANOTHER CHAPTER: UNDER THE GREEN.'
      : 'UNEXPLORED ROUTE — THE SHED EXIT LEADS TO ANOTHER CHAPTER: THE BACK NINE.';
  }
  function victoryMilestoneText(result){return result.masterProductOwnerUnlocked || result.dossierPerfected
      ? "NIGHT ORDER PERFECTED — ALL FOUR PERFORMANCE STAMPS FILED."
      : result.shotCraftBookCompleted ? "SHOT BOOK COMPLETE — PRESSURE, BANK, AND LIE WORK ARE NOW ON FILE."
      : result.newPerformanceStamps.length > 0 ? `PERFORMANCE STAMP FILED — ${result.performanceStampProgress}/${PERFORMANCE_STAMPS.length}.`
      : result.newChangeRequestFiled ? `${activeChangeRequest().code} FILED.`
      : result.echoOvertaken ? "COURSE ECHO OVERTAKEN. YOUR NEXT ROUND HAS A NEW RECORD TO BEAT."
      : result.newBest ? "PERSONAL RECORD FILED."
      : "PAR IS NOT A SAFETY STANDARD. JOE DID NOT STOP.";
  }

  function responsiveResultPresentation(outcome){
    const h=state.hole,victory=outcome==='victory',actions=resultActionPresentations(outcome);
    const common={outcome,selected:state.resultIndex,actions,scale:state.uiScale,
      controls:inputCopy(`Arrows select · ${keyboardBindingLabel('interact')} confirms · Page Up / Down scrolls · Esc menu`,victory?'D-pad selects · A confirms · Right stick scrolls · Y journal · B menu':'D-pad selects · A confirms · X loss details · Right stick scrolls · B menu','Tap an action · Scroll for the full review'),
      art:mainCtx.canvas};
    if(!victory){
      const review=h.captureReview||{label:'Close contact',zoneName:courseZoneAt(state.player.y).name,evidence:'Joe closed the final distance before the route was clear.',counterplay:'Use Listening Focus, preserve cover, and keep a second route available.',repeatCount:1};
      const dialogue=h.captureDialogue||JOE_CAPTURE_LINES[0];
      return {...common,title:'Caught by Joe',kicker:review.zoneName,headline:review.label,
        summary:`${(h.rehearsalCheckpoint||h.rehearsalOrigin)?.checks.length||0}/3 checks at safe point · Continue is unranked`,
        evidence:review.evidence,advice:review.counterplay,
        dialogue:`“${dialogue.lines.join(' ')}”`,
        milestone:cleanBreakDefeatPresentation().text,
        stats:[['Repeated incident',String(review.repeatCount||1)]],events:[]};
    }
    const result=h.result||calculateRunResult(h.escapeRoute),echo=courseEchoResultAdjudication(result);
    const record=[state.career.overtimeBest,state.career.routes[result.route],...(state.career.legacyRecords||[])].filter(r=>r&&r.ruleset===RUN_RULESET&&r.pressure===state.pursuitIntensity&&r.variantId===result.variantId&&r.route===result.route&&r.overtime===result.overtime).sort((a,b)=>b.score-a.score||a.timeSeconds-b.timeSeconds)[0];
    return {...common,route:result.route,reveal:state.reducedMotion?1:smoothstep(Math.max(0,state.time-(h.victoryBeatDuration||0))/.52),
      title:result.unranked&&!h.checkpointContinuation?'Practice complete':result.overtime?'Overtime survived':'You escaped',
      kicker:`${result.route.toUpperCase()} EXIT · ORDER ${String(result.variantNumber).padStart(2,'0')} · ${result.variantName}`,
      headline:`${result.grade} · ${result.gradeLabel} · ${result.score.toLocaleString()} points`,
      summary:result.unranked?'Unranked · Career and records unchanged':result.newBest?'New '+(result.overtime?'overtime':result.route+' route')+' record':`Route best · ${(record?.score||result.score).toLocaleString()} points`,
      evidence:echo?echo.headline+' · '+echo.detail:`${result.route.toUpperCase()} escape filed`,
      advice:actions[0].description,dialogue:'',
      milestone:[victoryMilestoneText(result),unexploredRouteNote(result.route)].filter(Boolean).join(' '),stats:victoryStatRows(result,echo),events:victoryScoreNotes(result).map(e=>e.text)};
  }
  function drawResponsiveResult(outcome){RCQualityUI.result(responsiveResultPresentation(outcome));RCScene3D.showDomHud();}

  function drawCompactResult(outcome) {
    const h=state.hole,victory=outcome==="victory",accent=victory?"#9edac3":"#f0a071";
    if(victory)drawVictoryTableau(h.escapeRoute==="drain",1);
    else drawImageCover(env.ctx,defeatArt,0,0,1.04);
    env.ctx.fillStyle="rgba(2,12,8,.95)";env.ctx.fillRect(48,40,1184,648);strokeRect(48,40,1184,648,accent,2);
    const result=h.result||calculateRunResult(h.escapeRoute),review=h.captureReview;
    drawText(victory?(result.unranked?(h.checkpointContinuation?"YOU ESCAPED":"PRACTICE COMPLETE"):"YOU ESCAPED"):"CAUGHT BY JOE",80,106,44,"#eef3df","left",true);
    const lines=victory ? [
      `${result.grade} · ${result.score.toLocaleString()} POINTS`,
      `${result.route.toUpperCase()} EXIT · ${result.timeSeconds.toFixed(1)} SECONDS`,
      result.unranked?"UNRANKED · RECORDS UNCHANGED":result.newBest?"NEW RECORD FOR THIS COURSE AND PRESSURE":"THREE CHECKS SAVED · EXIT SECURED",
    ] : [review?.label||"CLOSE CONTACT",`${(h.rehearsalCheckpoint||h.rehearsalOrigin)?.checks.length||0}/3 CHECKS AT SAFE POINT · CONTINUE OR RESTART`];
    lines.forEach((line,i)=>drawText(line,80,174+i*48,fittedTextSize(line,i===0?40:30,1120,28,true),i===0?accent:"#b6dfd1","left",true));
    const actions=resultActionPresentations(outcome),selected=actions[state.resultIndex];
    drawText(victory?"YOUR NEXT CHALLENGE":"NEXT TRY",80,358,30,accent,"left",true);
    const help=!victory&&state.resultIndex===0?(review?.counterplay||"Listen before blind turns. Keep a second route available."):selected.description;
    wrapReadableText(help,32,1120).slice(0,4).forEach((line,i)=>drawText(line,80,402+i*39,32,"#eef3df","left",true));
    actions.forEach((action,index)=>{const b=resultActionGeometry(index),active=index===state.resultIndex;
      env.ctx.fillStyle=active?"#344b29":"#10271b";env.ctx.fillRect(b.x,b.y,b.width,b.height);strokeRect(b.x,b.y,b.width,b.height,active?accent:"#547964",2);
      const label=index===2?"MENU":action.label;drawText(label,b.x+b.width/2,b.y+58,fittedTextSize(label,32,b.width-24,18,true),"#eef3df","center",true);
    });
    drawText(inputCopy("ARROWS SELECT · ENTER CONFIRM · ESC MENU","D-PAD SELECT · A CONFIRM · B MENU","TAP AN ACTION"),640,713,26,"#b6dfd1","center",true);
  }

  function drawVictory() {
    if(drawResultCameraBeat())return;
    const cardTime=Math.max(0,state.time-(state.hole.victoryBeatDuration||0));
    if(window.RCScene3D?.domHud()){
      drawVictoryTableau(state.hole.escapeRoute==='drain',state.reducedMotion?1:smoothstep(cardTime/.58));
      drawMotes(state.reducedMotion?0:cardTime,36,state.hole.escapeRoute==='drain'?'115,201,170':'204,181,91',HEIGHT*.12);
      drawResponsiveResult('victory');return;
    }
    if(gameplayReadability().compact){drawCompactResult("victory");return;}
    const sceneReveal =
      smoothstep(
        cardTime / 0.52,
      );
    const reveal = smoothstep(
      (cardTime - 0.12) / 0.52,
    );
    const usedDrain = state.hole.escapeRoute === "drain";
    const routeAccent = usedDrain ? "#73c9aa" : "#91ad62";
    const result =
      state.hole.result ||
      calculateRunResult(state.hole.escapeRoute);
    const resultColor = gradeColor(result.grade);
    const echoAdjudication =
      courseEchoResultAdjudication(
        result,
      );
    const activeRecord = [state.career.overtimeBest, state.career.routes[result.route], ...(state.career.legacyRecords || [])]
      .filter(record => record && record.ruleset === RUN_RULESET && record.pressure === state.pursuitIntensity && record.variantId === result.variantId && record.route === result.route && record.overtime === result.overtime)
      .sort((a,b)=>b.score-a.score || a.timeSeconds-b.timeSeconds)[0];
    const scoreReveal = smoothstep(
      (cardTime - 0.34) / 0.72,
    );
    const displayedScore = Math.round(
      result.score * scoreReveal,
    );
    drawVictoryTableau(
      usedDrain,
      sceneReveal,
    );
    env.ctx.fillStyle = usedDrain
      ? `rgba(1,8,9,${0.2 + reveal * 0.1})`
      : `rgba(1,7,3,${0.2 + reveal * 0.11})`;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    drawMotes(
      state.time,
      36,
      usedDrain ? "115,201,170" : "204,181,91",
      HEIGHT * 0.12,
    );

    const panel = { x: 220, y: 70, width: 840, height: 632 };
    env.ctx.save();
    env.ctx.globalAlpha = reveal;
    env.ctx.translate(
      0,
      state.reducedMotion
        ? 0
        : (1 - reveal) * 28,
    );
    const panelFill =
      env.ctx.createLinearGradient(
        0,
        panel.y,
        0,
        panel.y + panel.height,
      );
    panelFill.addColorStop(
      0,
      usedDrain
        ? "rgba(3,17,17,0.76)"
        : "rgba(8,14,6,0.76)",
    );
    panelFill.addColorStop(
      0.58,
      usedDrain
        ? "rgba(3,15,14,0.87)"
        : "rgba(3,13,7,0.87)",
    );
    panelFill.addColorStop(
      1,
      usedDrain
        ? "rgba(2,10,9,0.96)"
        : "rgba(2,9,5,0.96)",
    );
    env.ctx.fillStyle = panelFill;
    env.ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
    strokeRect(panel.x, panel.y, panel.width, panel.height, routeAccent, 3);
    strokeRect(
      panel.x + 12,
      panel.y + 12,
      panel.width - 24,
      panel.height - 24,
      "#314a34",
      1,
    );
    env.ctx.fillStyle = routeAccent;
    env.ctx.fillRect(panel.x + 28, panel.y + 28, 84, 3);
    env.ctx.fillRect(panel.x + panel.width - 112, panel.y + 28, 84, 3);
    drawText(
      result.unranked ? (state.hole.checkpointContinuation ? "YOU ESCAPED" : "PRACTICE COMPLETE") : result.overtime
        ? "OVERTIME SURVIVED"
        : "HOLE 1 SURVIVED",
      WIDTH * 0.5,
      142,
      42,
      "#f0efd3",
      "center",
      true,
    );
    drawText(
      result.unranked ? "UNRANKED // CAREER AND RECORDS UNCHANGED" : `AFTER-ACTION REVIEW // ${result.overtime ? "OVERTIME // " : ""}ORDER ${String(result.variantNumber).padStart(2, "0")} // ${result.variantName}`,
      WIDTH * 0.5,
      177,
      12,
      "#d6813d",
      "center",
      true,
    );
    env.ctx.strokeStyle = "#40543c";
    env.ctx.lineWidth = 1;
    env.ctx.beginPath();
    env.ctx.moveTo(panel.x + 30, 198);
    env.ctx.lineTo(panel.x + panel.width - 30, 198);
    env.ctx.stroke();

    drawText("RISK CLASS", 365, 236, 13, "#93a28d", "center", true);
    drawText(
      result.grade,
      365,
      350,
      118,
      resultColor,
      "center",
      true,
    );
    drawText(
      result.gradeLabel,
      365,
      384,
      13,
      resultColor,
      "center",
      true,
    );
    drawText(
      result.newBest
        ? result.overtime
          ? "NEW OVERTIME RECORD"
          : `NEW ${result.route.toUpperCase()} ROUTE RECORD`
        : `${result.overtime ? "OVERTIME" : "ROUTE"} BEST  ${activeRecord?.score.toLocaleString() || result.score.toLocaleString()}`,
      365,
      423,
      12,
      result.newBest ? "#f2c75f" : "#91a18b",
      "center",
      result.newBest,
    );

    env.ctx.strokeStyle = "#40543c";
    env.ctx.beginPath();
    env.ctx.moveTo(492, 218);
    env.ctx.lineTo(492, 480);
    env.ctx.stroke();

    drawText("COURSE SCORE", 540, 237, 13, "#93a28d", "left", true);
    drawText(
      displayedScore.toLocaleString(),
      540,
      287,
      40,
      "#f2efd4",
      "left",
      true,
    );
    const scoreNotes = victoryScoreNotes(result);
    const scoreNoteLimit = 6;
    const visibleScoreNotes =
      scoreNotes.length > scoreNoteLimit
        ? [
            ...scoreNotes.slice(
              0,
              scoreNoteLimit - 1,
            ),
            {
              text: `+${scoreNotes.length - (scoreNoteLimit - 1)} ADDITIONAL SCORE EVENTS FILED`,
              color: "#9eb59a",
            },
          ]
        : scoreNotes;
    for (
      let index = 0;
      index < visibleScoreNotes.length;
      index += 1
    ) {
      drawText(
        visibleScoreNotes[index].text,
        540,
        306 + index * 14,
        10,
        visibleScoreNotes[index].color,
        "left",
        true,
      );
    }
    const statRows = victoryStatRows(result,echoAdjudication);
    for (
      let index = 0;
      index < statRows.length;
      index += 1
    ) {
      const statStart =
        visibleScoreNotes.length > 0
          ? 348 +
            Math.max(
              0,
              visibleScoreNotes.length - 3,
            ) *
              14
          : 324;
      const statSpacing =
        visibleScoreNotes.length > 3
          ? 25
          : visibleScoreNotes.length > 0
            ? 28
            : 33;
      const y =
        statStart +
        index * statSpacing;
      if (index % 2 === 0) {
        env.ctx.fillStyle = "rgba(36,59,37,0.32)";
        env.ctx.fillRect(530, y - 20, 300, 28);
      }
      drawText(
        statRows[index][0],
        542,
        y,
        11,
        "#899787",
        "left",
      );
      drawText(
        statRows[index][1],
        818,
        y,
        13,
        index === 3 && result.riskPremiumBanked > 0
          ? "#efb158"
          : "#d8dfcd",
        "right",
        true,
      );
    }

    env.ctx.fillStyle = "rgba(14,31,18,0.84)";
    env.ctx.fillRect(260, 490, 760, 52);
    strokeRect(
      260,
      490,
      760,
      52,
      echoAdjudication
        ? echoAdjudication.color
        : "#3f563a",
      echoAdjudication ? 2 : 1,
    );
    env.ctx.fillStyle =
      echoAdjudication
        ? echoAdjudication.color
        : routeAccent;
    env.ctx.fillRect(274, 500, 4, 32);
    drawText(
      echoAdjudication
        ? echoAdjudication.headline
        : usedDrain
          ? "DRAIN ESCAPE FILED"
          : "SHED ESCAPE FILED",
      WIDTH * 0.5,
      512,
      15,
      echoAdjudication
        ? echoAdjudication.color
        : routeAccent,
      "center",
      true,
    );
    drawText(
      echoAdjudication
        ? `${echoAdjudication.detail} // ${usedDrain ? "DRAIN" : "SHED"} ESCAPE FILED`
        : `${result.variantName}  //  ${result.overtime ? (usedDrain ? "AFTER-HOURS EGRESS" : "OVERTIME CLOSED") : usedDrain ? "UNAUTHORIZED EGRESS" : "ACTION ITEM CLOSED"}`,
      WIDTH * 0.5,
      533,
      10,
      "#aebba5",
      "center",
      true,
    );
    drawText(
      victoryMilestoneText(result),
      WIDTH * 0.5,
      570,
      13,
      result.masteryUnlocked ||
        result.portfolioUnlocked ||
        result.masterProductOwnerUnlocked ||
        result.dossierPerfected ||
        result.shotCraftBookCompleted ||
        result.newPerformanceStamps.length >
          0 ||
        result.newChangeRequestFiled ||
        result.echoOvertaken ||
        result.newBest
        ? "#f0c66b"
        : "#d69a5c",
      "center",
    );
    drawResultActions(
      "victory",
      routeAccent,
    );
    env.ctx.restore();

    const barHeight = Math.round(
      (1 - sceneReveal) * 92 + 18,
    );
    env.ctx.fillStyle = "#010201";
    env.ctx.fillRect(0, 0, WIDTH, barHeight);
    env.ctx.fillRect(0, HEIGHT - barHeight, WIDTH, barHeight);
  }

  function drawDefeat() {
    if(drawResultCameraBeat())return;
    if(!window.RCScene3D?.domHud()&&gameplayReadability().compact){drawCompactResult("defeat");return;}
    const impact = state.reducedMotion?1:smoothstep(state.time / 0.48);
    const textReveal = state.reducedMotion?1:smoothstep((state.time - 0.18) / 0.38);
    const panelY = lerp(504, 342, textReveal);
    const aftermath = state.reducedMotion?1:smoothstep((state.time - 0.52) / 1.1);
    const jitterStrength = state.reducedMotion ? 0 : (1 - Math.min(1, state.time / 1.2)) * 15;
    const jitterX = (hash(Math.floor(state.time * 44)) - 0.5) * jitterStrength;
    const jitterY = (hash(Math.floor(state.time * 37) + 8) - 0.5) * jitterStrength * 0.55;
    const tableauDriftX =
      state.reducedMotion
        ? 0
        : Math.sin(state.time * 0.31) * 2.4 * aftermath;
    const tableauDriftY =
      state.reducedMotion
        ? 0
        : Math.cos(state.time * 0.27) * 1.5 * aftermath;
    const tableauBreath =
      state.reducedMotion
        ? 0
        : (0.0035 + Math.sin(state.time * 0.54) * 0.0025) * aftermath;
    env.ctx.save();
    env.ctx.translate(jitterX + tableauDriftX, jitterY + tableauDriftY);
    drawImageCover(
      env.ctx,
      defeatArt,
      0,
      8 + impact * 8,
      1.035 + impact * 0.075 + tableauBreath,
    );
    env.ctx.restore();

    const captureGrade = env.ctx.createLinearGradient(0, 0, 0, HEIGHT);
    captureGrade.addColorStop(0, "rgba(4,7,8,0.08)");
    captureGrade.addColorStop(0.48, `rgba(41,5,1,${0.08 + impact * 0.14})`);
    captureGrade.addColorStop(1, `rgba(12,1,0,${0.5 + impact * 0.35})`);
    env.ctx.fillStyle = captureGrade;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);

    drawDefeatAftermath(panelY, aftermath);

    if (state.flashes && !state.reducedMotion && state.time < 0.16) {
      env.ctx.fillStyle = `rgba(255,225,176,${(0.16 - state.time) * 2.8})`;
      env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    if(window.RCScene3D?.domHud()){drawResponsiveResult('defeat');return;}
    const captureDialogue =
      state.hole.captureDialogue ||
      JOE_CAPTURE_LINES[0];
    const captureReview =
      state.hole.captureReview || {
        label: "UNEXPLAINED CONTACT",
        source: "unknown",
        zoneName:
          courseZoneAt(
            state.player.y,
          ).name,
        evidence:
          "Joe closed the final distance before the route was clear.",
        counterplay:
          "Use Listening Focus, preserve cover, and keep a second route available.",
        repeatCount: 1,
      };
    const cleanBreakPresentation =
      cleanBreakDefeatPresentation();
    env.ctx.save();
    env.ctx.globalAlpha = textReveal;
    env.ctx.fillStyle = "rgba(10,2,1,0.9)";
    env.ctx.fillRect(0, panelY, WIDTH, HEIGHT - panelY);
    env.ctx.fillStyle = "#c64626";
    env.ctx.fillRect(0, panelY, WIDTH, 3);
    drawText(
      "SPRINT TERMINATED",
      WIDTH * 0.5,
      panelY + 44,
      42,
      "#f2ead3",
      "center",
      true,
    );
    drawText(
      cleanBreakPresentation.text,
      WIDTH * 0.5,
      panelY + 68,
      fittedTextSize(
        cleanBreakPresentation.text,
        12,
        920,
        9,
        true,
      ),
      cleanBreakPresentation.visible
        ? "#ddc477"
        : "#e6ad84",
      "center",
      cleanBreakPresentation.visible,
    );
    const dialogueX = 232;
    const dialogueY =
      panelY + 76;
    const dialogueWidth = 816;
    const dialogueHeight = 88;
    env.ctx.fillStyle =
      "rgba(26,7,3,0.94)";
    env.ctx.fillRect(
      dialogueX,
      dialogueY,
      dialogueWidth,
      dialogueHeight,
    );
    strokeRect(
      dialogueX,
      dialogueY,
      dialogueWidth,
      dialogueHeight,
      "#8f432d",
      2,
    );
    drawText(
      `JOE // ${captureDialogue.tone}`,
      dialogueX + 18,
      dialogueY + 23,
      11,
      "#dd8255",
      "left",
      true,
    );
    const dialogueLineOne =
      `"${captureDialogue.lines[0]}`;
    const dialogueLineTwo =
      `${captureDialogue.lines[1]}"`;
    const dialogueTextWidth =
      dialogueWidth - 36;
    drawText(
      dialogueLineOne,
      dialogueX + 18,
      dialogueY + 49,
      fittedTextSize(
        dialogueLineOne,
        15,
        dialogueTextWidth,
        11,
        true,
      ),
      "#f3e8cd",
      "left",
      true,
    );
    drawText(
      dialogueLineTwo,
      dialogueX + 18,
      dialogueY + 70,
      fittedTextSize(
        dialogueLineTwo,
        15,
        dialogueTextWidth,
        11,
        true,
      ),
      "#f3e8cd",
      "left",
      true,
    );
    drawText(
      "PRODUCT OWNER: JOE  //  STATUS: BLOCKED",
      dialogueX +
        dialogueWidth -
        14,
      dialogueY + 23,
      10,
      "#a99688",
      "right",
    );
    const reviewX = dialogueX;
    const reviewY =
      dialogueY + 96;
    const reviewWidth =
      dialogueWidth;
    const reviewHeight = 64;
    env.ctx.fillStyle =
      "rgba(7,15,10,0.94)";
    env.ctx.fillRect(
      reviewX,
      reviewY,
      reviewWidth,
      reviewHeight,
    );
    strokeRect(
      reviewX,
      reviewY,
      reviewWidth,
      reviewHeight,
      captureReview.repeatCount > 1
        ? "#d88b3d"
        : "#66795e",
      captureReview.repeatCount > 1
        ? 2
        : 1,
    );
    drawText(
      captureReview.repeatCount > 1
        ? `INCIDENT REVIEW // ${captureReview.label} // REPEAT x${captureReview.repeatCount} // ${captureReview.coachingMode === "recovery_drill" ? "RECOVERY DRILL" : "ONE CHANGE"}`
        : `INCIDENT REVIEW // ${captureReview.label} // ${captureReview.zoneName}`,
      reviewX + 14,
      reviewY + 17,
      10,
      captureReview.repeatCount > 1
        ? "#efb35c"
        : "#9fbb90",
      "left",
      true,
    );
    const evidenceText =
      `EVIDENCE // ${captureReview.evidence}`;
    const counterplayText =
      `${captureReview.coachingMode === "recovery_drill" ? "RECOVERY DRILL" : captureReview.coachingMode === "guided_adjustment" ? "ADJUSTMENT" : "NEXT RUN"} // ${captureReview.counterplay}`;
    drawText(
      evidenceText,
      reviewX + 14,
      reviewY + 38,
      fittedTextSize(
        evidenceText,
        11,
        reviewWidth - 28,
        9,
      ),
      "#e5ddc8",
      "left",
    );
    drawText(
      counterplayText,
      reviewX + 14,
      reviewY + 57,
      fittedTextSize(
        counterplayText,
        10,
        reviewWidth - 28,
        8,
        true,
      ),
      "#d5a15e",
      "left",
      true,
    );
    drawResultActions(
      "defeat",
      "#c64626",
    );
    env.ctx.restore();
  }

  /**
   * Keeps Joe's capture tableau alive after the impact without obscuring the result interface.
   */
  function drawDefeatAftermath(
    panelY,
    aftermath,
  ) {
    if (aftermath <= 0) {
      return;
    }
    env.ctx.save();
    env.ctx.beginPath();
    env.ctx.rect(0, 0, WIDTH, panelY);
    env.ctx.clip();

    const fogHeight = 92;
    for (
      let layer = 0;
      layer < 4;
      layer += 1
    ) {
      const seed = hash(layer * 83 + 17);
      const drift =
        state.reducedMotion
          ? seed * WIDTH
          : (seed * WIDTH +
                state.time *
                  (8 + layer * 2.6)) %
              (WIDTH + 360) -
            180;
      const fogY =
        panelY -
        26 -
        layer * 14;
      const fog =
        env.ctx.createRadialGradient(
          drift,
          fogY,
          0,
          drift,
          fogY,
          178 + layer * 24,
        );
      fog.addColorStop(
        0,
        `rgba(162,183,169,${(0.052 - layer * 0.006) * aftermath})`,
      );
      fog.addColorStop(
        0.58,
        `rgba(87,116,103,${(0.025 - layer * 0.002) * aftermath})`,
      );
      fog.addColorStop(
        1,
        "rgba(40,57,49,0)",
      );
      env.ctx.fillStyle = fog;
      env.ctx.fillRect(
        drift - 230,
        fogY - fogHeight * 0.5,
        460,
        fogHeight,
      );
    }

    const sweepCycle =
      (state.time + 5.75) % 6.8;
    if (
      state.flashes && !state.reducedMotion &&
      sweepCycle < 1.45
    ) {
      const sweepProgress =
        smoothstep(
          sweepCycle / 1.45,
        );
      const sweepAlpha =
        Math.sin(
          sweepProgress * Math.PI,
        ) *
        0.11 *
        aftermath;
      const sweepY = lerp(
        72,
        panelY - 18,
        sweepProgress,
      );
      const sweep =
        env.ctx.createLinearGradient(
          0,
          sweepY,
          WIDTH,
          sweepY,
        );
      sweep.addColorStop(
        0,
        "rgba(198,70,38,0)",
      );
      sweep.addColorStop(
        0.26,
        `rgba(222,104,66,${sweepAlpha * 0.55})`,
      );
      sweep.addColorStop(
        0.5,
        `rgba(255,166,107,${sweepAlpha})`,
      );
      sweep.addColorStop(
        0.74,
        `rgba(222,104,66,${sweepAlpha * 0.55})`,
      );
      sweep.addColorStop(
        1,
        "rgba(198,70,38,0)",
      );
      env.ctx.fillStyle = sweep;
      env.ctx.fillRect(
        0,
        sweepY - 2,
        WIDTH,
        5,
      );
    }
    env.ctx.restore();
  }
  return {
    __bind() {
      ({ clamp, lerp, smoothstep, hash, worldDistance, canvas, mainCtx, WIDTH, HEIGHT, renderFrameCache, PERFORMANCE_STAMPS, RUN_RULESET, COURSE_MAP_ENABLED, assetLoading, pumpAssetQueue, drawableImage, art, holeArt, shadowJoeArt, horrorFlashJoeArt, screenTearCourseArt, defeatArt, shedEscapeTableauArt, drainEscapeTableauArt, effectQualityScale, JOE_CAPTURE_LINES, SHADOW_JOE_SOURCE, COURSE_LENGTH, OVERTIME_SCORE_MULTIPLIER, CHANGE_REQUEST_BONUS, BUNKER_TRAP_BONUS, DELIVERY_CHAIN_WINDOW, DELIVERY_CHAIN_MAX, SHED_EXIT, DRAIN_EXIT, NIGHT_ORDER_ACTIONS, COURSE_ZONES, fieldSignalBreakawayMissCanPresent, fieldSignalBreakawayRailPresentation, fieldSignalBreakawayRewardCanPresent, holeMessageForPresentation, fieldInteractionPromptOwnsBottomRail, COURSE_FLOODLIGHTS, PRIMARY_FLOODLIGHT, RUN_VARIANTS, activeRunVariant, activeKeyPoint, activeSprinklerPoint, nightOrderActionCompleted, completedNightOrderActionCount, nightOrderActionsComplete, nextNightOrderAction, activeNightOrderHandoff, activeFieldActionSignal, activeFieldActionBreakaway, fieldBreakawayHoldOwnsBottomRail, activeStatusRequestSpatialConsequence, golfBallInventoryLabel, activeInteractionPromptOwner, activeChangeRequest, activeSprintReviews, state, portfolioUnlocked, shotCraftDefinition, performanceStampsFor, dossierPerfected, masterProductOwnerUnlocked, gradeColor, courseEchoComparisonState, courseEchoResultAdjudication, courseEchoResultTimeCopy, drawCourseEchoComparison, deliveryMultiplier, cleanBreakDefeatPresentation, cleanBreakHudPresentation, calculateRunResult, inputCopy, clockedOutReturnPrompt, keyboardBindingLabel, keyboardMovementCopy, drawImageCover, cachedHorrorOverlay, drawCloudMoonlightGrade, drawCourseBackdrop, drawMotes, drawScreenTexture, drawResponsiveClubhouse, exitRouteHudSummary, objectiveActionHudSummary, drawFieldIcon, courseZoneAt, footingHazardBypassGuidance, floodlightPower, floodlightPowerAt, getPlayerEnvironmentState, applyCourseCameraTransform, courseLocomotionState, drawLateralCameraFeedback, drawForwardMotionFeedback, drawSecondWindFeedback, drawBlindsideTransferPath, drawBlindsideTransferFeedback, worldToScreen, openingMovementCueActive, openingMovementMessageDeferredByPanel, firstPersonHudExpanded, activeHudPresentationFocus, drawThreatCaptions, drawJoeBark, escapeRouteLabel, emergencyAppealState, emergencyAppealOwnsSignalLane, golfAimOwnsSignalLane, nerveHoldOwnsSignalLane, cutTraceScanOwnsSignalLane, cutTraceOwnsSignalLane, listeningSearchReadOwnsSignalLane, nearestNoiseHazard, effectiveGuidanceDirection, crosswindStrength, drawWorldMarker, drawFieldBreakawayHoldPanel, drawPracticeBell, drawWorldInteractable, drawCourseCollisionFootprints, drawNearbyBlockerCallouts, drawCollisionContactOverlay, collisionRecoveryWorldRoutePresentation, drawRearNavigationCue, drawCourseBoundaryRopes, drawCourseWayfindingStakes, drawPerspectiveCourse, drawDeadGreenGround, drawFootingHazards, drawFootingHazardApproachCue, drawBunkerSand, drawWetTurf, drawPlayerGroundResponses, drawCourseEchoTrail, drawTurfMarks, drawRecoverableGolfBalls, drawChangeRequest, drawAppealDocument, drawLayeredCourseEntities, drawForegroundFringe, drawZoneSetPieceWorld, drawComposureFeedback, drawJoeThreatBeam, drawJoeWorldLabel, drawCourseMiniMap, drawMovementFeedback, drawMowerWorldParticles, drawStatusRequestSpatialFootprint, drawStatusRequestRearEdgeCue, drawWorldEffects, drawGolfBallTactics, drawPursuitEffects, drawTensionOmen, drawSuspenseEffects, drawNearMowerDebris, drawConcealmentEffects, drawJoeStateBanner, drawTutorialBriefing, drawListeningFocus, drawCadenceForecast, drawCadenceForecastCompass, drawCutTraceMemory, drawCutTraceFeedback, drawContactBreakFeedback, drawAppealReviewFeedback, drawStatusRequestFeedback, drawRiskPremiumAward, drawDeliveryAward, drawTouchControls, drawLookBackFeedback, changeRequestHudStatus, courseAttentionPresentation, compactMapRoutePresentation, gameplayReadability, wrapReadableText, drawReadableRail, escapeReadiness, tacticalPayoffVisible, rebuildChoicePresentation, drawRebuiltHud, drawCalibration, runStyleSummary, FIELD_NOTES, stationPlan, survivalThreatRead, experienceCoaching, routeThreadVisible, spatialViewEnabled, drawResultCameraBeat, drawSpatialFirstHole, drawText, fittedTextSize, strokeRect, polygon } = env);
    },
    focusedSurvivalPresentation,
    drawFocusedSurvivalHud,
    playerNextActionPresentation,
    drawCompactSurvivalHud,
    drawFirstHoleOverlay,
    drawEscapeFiling,
    groundFogState,
    drawGroundFog,
    drawCrosswindWeather,
    threatAtmosphereState,
    SPECTRAL_COURSE_FIGURES,
    drawShadowJoeSprite,
    drawSpectralCourseFigures,
    drawPeripheralHorrorManifestation,
    drawMowerThreatRipples,
    drawFloodlightAtmosphere,
    drawReleaseBeacon,
    drawPlayerBreath,
    drawThreatRefraction,
    drawHorrorVisualFlash,
    drawFloodlightMoths,
    drawZoneLightSeparation,
    drawFirstHole,
    drawClockedOut,
    nextNightOrderVariant,
    nextPerformanceTarget,
    courseEchoEffectiveScoreGain,
    courseEchoScoreRecoveryPlan,
    courseEchoRematchTarget,
    resultActionPresentations,
    resultActionGeometry,
    resultActionIndexAt,
    drawResultActions,
    escapeTableauArt,
    drawVictoryTableau,
    victoryScoreNotes,
    victoryStatRows,
    unexploredRouteNote,
    victoryMilestoneText,
    responsiveResultPresentation,
    drawResponsiveResult,
    drawCompactResult,
    drawVictory,
    drawDefeat,
    drawDefeatAftermath,
  };
}