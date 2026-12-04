/* Night Order modular subsystem (state-serializer.js) — extracted from game.js while preserving 100% deterministic behavior. */
export function createNightOrderStateSerializer(env) {
  let { COURSE_MOWER_MOTION, onFootActionVerb, clamp, worldDistance, COURSE_ECHO_ART_CELLS, FOOTING_HAZARD_ART_CELLS, COURSE_MECHANIC_CELLS, NIGHT_ORDER_OBJECTIVE_CELLS, TURF_EVIDENCE_CELLS, COURSE_VERGE_CELLS, obstacleClearance, threatCaptionTheme, touchRun, canvas, WIDTH, NAVIGATION_COLLISION_RECOVERY_HOLD_SECONDS, runtimePerformance, atlasCellCache, LINE_START, LINE_END, PLAYER_STORY, MENU_ITEMS, PAUSE_ITEMS, PAUSE_WORLD_VEIL_ALPHA, PERFORMANCE_STAMPS, RUN_RULESET, SETTINGS_ROWS, KEYBOARD_BINDING_ROWS, assetLoading, assetPhaseSummary, art, southServiceGateArt, defeatArt, nightOrderObjectiveArt, footingHazardArt, wetTurfArt, movingGolfBallArt, courseEchoArt, SIGHT_COVER_MIN_HEIGHT_METERS, SIGHT_COVER_FOOTPRINT_WIDTH, SIGHT_COVER_OCCLUSION_DISTANCE, effectQualityScale, performancePercentile, zonePerformanceSummary, JOE_DIALOGUE_LIBRARY, JOE_CAPTURE_LINES, JOE_STATE_BARKS, JOE_CONTEXT_BARKS, JOE_CAPTURE_HISTORY_LIMIT, JOE_BARK_HISTORY_LIMIT, JOE_BARK_COLLISION_MIN_RESUME_SECONDS, JOE_BARK_COLLISION_SETTLE_SECONDS, JOE_BARK_COLLISION_RESUME_FADE_SECONDS, JOE_STATE_BARK_COUNT, JOE_CONTEXT_BARK_COUNT, JOE_DIALOGUE_VARIANT_COUNT, CLOUD_INSTANCES, BUNKER_ATLAS_SOURCES, COURSE_LENGTH, COURSE_MIN_Y, PLAYER_COLLISION_RADIUS, SOUTH_SERVICE_GATE, COLLISION_CONTACT_STEADY_EMPHASIS, BALL_RECOVERY_RADIUS, TEE_PRACTICE_EXIT_Y, OVERTIME_SCORE_MULTIPLIER, OVERTIME_JOE_SPEED_MULTIPLIER, OVERTIME_DETECTION_MULTIPLIER, CHANGE_REQUEST_BONUS, EMERGENCY_APPEAL_MIN_DISTANCE, EMERGENCY_APPEAL_MAX_DISTANCE, EMERGENCY_APPEAL_REVIEW_SECONDS, CROSSWIND_NOISE_MULTIPLIER, CROSSWIND_RUN_DISTANCE, BUNKER_TRAP_BONUS, DELIVERY_CHAIN_WINDOW, DELIVERY_AWARD_QUEUE_MAX, SHOT_CRAFT_PRESSURE_MIN_DISTANCE, SHOT_CRAFT_PRESSURE_MAX_DISTANCE, SHOT_CRAFT_BANK_MIN_ROLL, SHOT_CRAFT_LIE_SWITCH_MIN_ROLL, SHOT_CRAFT_BOOK, SECOND_WIND_SPEED_MULTIPLIER, ONBOARDING_CONTROL_COLLAPSE_DISTANCE, ONBOARDING_MOVEMENT_CUE_DISTANCE, TRAIL_BREAK_MIN_CHAIN, TRAIL_BREAK_BONUS, FIELD_SIGNAL_QUIET_SECONDS, FIELD_SIGNAL_BREAKAWAY_BONUS, DELIVERY_FAMILY_CAPS, MAX_MOWED_MARKS, MAX_PLAYER_TRACKS, LIVING_ROADMAP_SPEED_MULTIPLIER, LIVING_ROADMAP_SECTION_METERS, JOE_CUT_CLUE_MAX_AGE, JOE_CUT_CLUE_MAX_DISTANCE, CUT_TRACE_SCAN_SECONDS, BLINDSIDE_TRANSFER_DISTANCE, BLINDSIDE_TRANSFER_BONUS, NERVE_HOLD_SECONDS, NERVE_HOLD_GRACE_SECONDS, NERVE_HOLD_MIN_JOE_DISTANCE, NERVE_HOLD_MAX_JOE_DISTANCE, NERVE_HOLD_BONUS, CADENCE_READ_SECONDS, CADENCE_READ_MIN_JOE_DISTANCE, CADENCE_READ_MAX_JOE_DISTANCE, CADENCE_READ_BONUS, MAX_MOWER_WORLD_PARTICLES, MAX_PLAYER_GROUND_RESPONSES, MAX_WORLD_EFFECTS, MAX_SCREEN_PARTICLES, SPRINKLER_SOAK_SECONDS, WET_MOWER_SPEED_MULTIPLIER, SAND_PLAYER_SPEED_MULTIPLIER, SAND_MOWER_SPEED_MULTIPLIER, SHED_EXIT, NIGHT_ORDER_ACTIONS, SPRINKLER_SOAK_ZONES, WET_TURF_ART_CELLS, MOVING_GOLF_BALL_ART_CELLS, BUNKER_SAND_ZONES, FOOTING_HAZARD_ZONES, COURSE_ZONES, fieldSignalBreakawayMissDeferredBy, fieldSignalBreakawayMissCanPresent, fieldSignalBreakawayRewardCanPresent, activeFieldSignalBreakawayRewardPresentation, holeMessageForPresentation, fieldInteractionPromptOwnsBottomRail, activeInteractionRejection, interactionRejectionOwnsBottomRail, COURSE_CLUTTER, COURSE_NOISE_HAZARDS, COURSE_VERGE, COURSE_OBSTACLES, JOE_NAVIGATION_CLEARANCE, RUN_VARIANTS, activeRunVariant, activeKeyPoint, activeSprinklerPoint, nightOrderActionCompleted, completedNightOrderActionCount, nightOrderActionsComplete, nextNightOrderAction, activeNightOrderHandoff, activeFieldActionSignal, activeStatusRequestSignal, activeFieldActionBreakaway, fieldBreakawayHoldPanelPresentation, fieldBreakawayHoldOwnsBottomRail, fieldBreakawayMapHoldPresentation, activeFieldActionSearch, activeJoeSearchContext, activeStatusRequestSearch, activeStatusRequestSpatialConsequence, statusRequestRearEdgeCuePresentation, activeInteractionPromptOwner, readyInteractionFocusPresentation, footingHazardAdvisoryFocusPresentation, activeChangeRequest, activeSprintReviews, sprintReviewCleared, golfBallCapacity, golfBallDangerState, freshMowerAcoustics, nightDread, state, audioLevels, openingStory, bestCareerRecord, overtimeUnlocked, portfolioUnlocked, shotCraftDiscovered, shotCraftBookComplete, performanceStampsFor, totalPerformanceStamps, dossierPerfected, masterProductOwnerUnlocked, selectedMenuVariant, currentCourseEcho, courseEchoComparisonSummary, courseEchoResultAdjudication, careerRecordSummary, deliveryMultiplier, cleanBreakDefeatPresentation, cleanBreakHudPresentation, calculateRunResult, inputCopy, clockedOutReturnPrompt, keyboardBindingCode, keyboardBindingLabel, keyboardMovementCopy, courseMoonlightState, pursuitIntensityHelpPresentation, currentHoleObjective, exitRouteHudSummary, objectiveActionHudSummary, crouchHeld, sprintHeld, focusHeld, lookBackHeld, lookBackState, cameraYaw, lookBackView, courseZoneAt, playerInRough, joeCutFreshness, blindsideShelterState, blindsideWindowEligible, activeFootingNavigationOverride, footingHazardGuidanceForText, livingRoadmapSpeedMultiplier, nearestObstacleClearance, floodlightPower, floodlightPowerAt, getPlayerEnvironmentState, courseCameraMotion, courseViewportShiftX, courseLocomotionState, forwardMotionStreakCount, worldToScreen, shedApproachReadabilityState, visibleObstacleState, customGameObjectArtAudit, interactableWorldState, visibleDeadGreenSceneryState, interactionRejectionTarget, footingHazardEntrySignalState, openingMovementCueActive, compactCourseViewport, openingMovementInstructionOwner, onboardingMovementMessageActive, openingMovementMessageDeferredByPanel, firstPersonHudExpanded, activeHudPresentationFocus, joeStateBannerVisible, coverShredDirectionAndActionOwnSignal, falseRetreatDirectionAndCautionOwnSignal, falseRetreatSnapbackActive, activePredatorTacticAttentionState, footingRecoveryBannerActive, stateBannerThreatCaption, threatCaptionPresentation, tensionDirectorCaptionConvergenceState, visibleThreatCaptions, joeBarkSubtitlePresentation, emergencyAppealState, emergencyAppealOwnsSignalLane, golfAimOwnsSignalLane, practiceCorrectionOwnsSignalLane, activeDistractionOwnsSignalLane, nerveHoldOwnsSignalLane, cutTraceScanOwnsSignalLane, cutTraceOwnsSignalLane, listeningSearchReadOwnsSignalLane, deliveryAwardDeferredByCriticalFocus, joeBarkVisible, practiceDrillActive, nearbyNoiseHazardsForText, coverShredEscapePlan, coverShredEscapePlanTextState, joeObstacleClearanceAt, effectiveGuidanceDirection, rearNavigationCueState, rearNavigationCueVisible, joeVisibleInCourseView, crosswindDirectionLabel, crosswindStrength, crosswindMasksFootsteps, joeCoursePressureMultiplier, immediateNavigationMarkerOwner, worldContextCueState, activeCollisionObstacle, collisionContactPresentation, collisionContactFeedbackPresentation, collisionContactActivelyRefreshed, collisionReleaseEchoActive, collisionStateBannerRelationship, collisionContactTransferPresentation, visibleNavigationRibbonEntries, visibleNavigationRibbonSegments, navigationRibbonPresentation, navigationRibbonCaptionPresentation, rearImmediateRouteHandoffPresentation, collisionRecoveryWorldRoutePresentation, courseBoundaryPresentation, visiblePathLanternCount, coverGroundCueTarget, coverGroundCuePresentation, coverGroundLabelPresentation, getOpeningForegroundTransform, joeAnimationState, directionalViewIndex, joeWorldLabelState, playerFieldPositionLabel, movementFeedbackState, movingGolfBallVariantForSurface, tutorialBriefingViewportPresentation, listeningSearchRead, contactBreakFeedbackVisible, riskPremiumAwardPresentation, compactMapRoutePresentation, gameplayReadability, escapeReadiness, rebuildChoicePresentation, courseToolPresentation, rangeLightingHint, readFieldJournal, stationPlan, survivalThreatRead, coverReadability, experienceCoaching, routeThreadVisible, practicalLessonPresentation, focusedSurvivalPresentation, playerNextActionPresentation, groundFogState, threatAtmosphereState, spatialViewEnabled, nextNightOrderVariant, nextPerformanceTarget, resultActionPresentations, escapeTableauArt, displayTextJsonReplacer, reactiveScoreState, releaseReadinessSummary, frame } = env;
  function renderGameToText() {
    return JSON.stringify({
    touchRun:{toggle:state.touchSprintToggle,active:touchRun.active},
    campaignDread:nightDread.stats(),
    coordinateSystem: "Canvas origin is top-left; +x points right; +y points down; canvas is 1280x720.",
    mode: state.mode,
    openingStory:openingStory.snapshot(),
    spatial: window.RCScene3D?.stats()||null,
    performance: {
      targetFps: 60,
      rendererCompletion:window.RCScene3D?.performanceStats?.()||null,
      measurementWindow:
        runtimePerformance.window,
      startupSnapshot:
        runtimePerformance
          .startupSnapshot,
      effectsTier:
        runtimePerformance.tier,
      effectScale: Number(
        effectQualityScale().toFixed(
          2,
        ),
      ),
      averageRenderMs: Number(
        runtimePerformance
          .renderAverageMs.toFixed(2),
      ),
      lastRenderMs: Number(
        runtimePerformance
          .lastRenderMs.toFixed(2),
      ),
      p95RenderMs: Number(
        performancePercentile(
          runtimePerformance
            .renderSamples,
          0.95,
        ).toFixed(2),
      ),
      p99RenderMs: Number(
        performancePercentile(
          runtimePerformance
            .renderSamples,
          0.99,
        ).toFixed(2),
      ),
      maxRenderMs: Number(
        runtimePerformance
          .maxRenderMs.toFixed(2),
      ),
      renderLongFrames:
        runtimePerformance
          .renderLongFrames,
      averagePresentationMs:
        Number(
          runtimePerformance
            .presentationAverageMs.toFixed(
              2,
            ),
        ),
      estimatedFps: Number(
        (
          1000 /
          Math.max(
            1,
            window.RCScene3D?.performanceStats?.().averageCompletedSceneMs||0,
            runtimePerformance
              .presentationAverageMs,
          )
        ).toFixed(1),
      ),
      renderedFrames:
        runtimePerformance
          .renderedFrames,
      refreshFramesSkipped:
        runtimePerformance
          .skippedFrames,
      p95PresentationMs: Number(
        performancePercentile(
          runtimePerformance
            .presentationSamples,
          0.95,
        ).toFixed(2),
      ),
      maxPresentationMs: Number(
        runtimePerformance
          .maxPresentationMs.toFixed(2),
      ),
      presentationLongFrames:
        runtimePerformance
          .presentationLongFrames,
      tierChanges:
        runtimePerformance
          .tierChanges,
      lastTierChangeFrame:
        runtimePerformance
          .lastTierChangeFrame,
      zones:
        zonePerformanceSummary(),
      resources: {
        current: {
          worldEffects:
            state.hole.worldEffects.length,
          worldParticles:
            state.hole.worldParticles.length,
          screenParticles:
            state.hole.screenParticles.length,
          groundResponses:
            state.hole.groundResponses.length,
          turfMarks:
            state.hole.turfMarks.length,
          captions:
            state.hole.captions.length,
          recoverableBalls:
            state.hole.recoverableBalls.length,
          layeredEntities:
            env.layeredCourseEntityCount,
          atlasCells:
            atlasCellCache.size,
        },
        highWater: {
          ...runtimePerformance
            .resourceHighWater,
          worldEffects: Math.max(
            runtimePerformance
              .resourceHighWater
              .worldEffects || 0,
            state.hole
              .peakWorldEffects || 0,
          ),
          worldParticles: Math.max(
            runtimePerformance
              .resourceHighWater
              .worldParticles || 0,
            state.hole
              .peakWorldParticles || 0,
          ),
          screenParticles: Math.max(
            runtimePerformance
              .resourceHighWater
              .screenParticles || 0,
            state.hole
              .peakScreenParticles || 0,
          ),
          groundResponses: Math.max(
            runtimePerformance
              .resourceHighWater
              .groundResponses || 0,
            state.hole
              .peakGroundResponses || 0,
          ),
        },
        caps: {
          worldEffects:
            MAX_WORLD_EFFECTS,
          worldParticles:
            MAX_MOWER_WORLD_PARTICLES,
          screenParticles:
            MAX_SCREEN_PARTICLES,
          groundResponses:
            MAX_PLAYER_GROUND_RESPONSES,
          mowedMarks:
            MAX_MOWED_MARKS,
          playerTracks:
            MAX_PLAYER_TRACKS,
          captions: 3,
        },
        contract:
          "all_high_frequency_effect_families_are_bounded_and_report_high_water_marks",
      },
      lifecycle: {
        ...runtimePerformance.lifecycle,
        hiddenTabPolicy:
          "auto_pause_and_suspend_audio_until_explicit_resume",
      },
    },
    assets: {
      boot: assetPhaseSummary("boot"),
      course:
        assetPhaseSummary("course"),
      results:
        assetPhaseSummary("results"),
      failed:
        assetLoading.errors.slice(),
      contract:
        "boot_then_course_then_results_with_visible_progress_and_fallback_on_failure",
    },
    accessibility: {
      canvasLabel:
        canvas.getAttribute("aria-label"),
      describedBy:
        canvas.getAttribute(
          "aria-describedby",
        ),
      liveStatus:
        env.lastAccessibleStatus,
      reducedMotion:
        state.reducedMotion,
      subtitles: state.subtitles,
      soundCaptions: state.soundCaptions,
      threatCaptions:
        state.threatCaptions,
    },
    readiness: {
      ...releaseReadinessSummary(),
      auditHook:
        "window.audit_rough_cut_readiness()",
    },
    introTimeSeconds: Number(state.time.toFixed(2)),
    introPresentation: ["gate","intro"].includes(state.mode)?window.RCIntroPresentation?.stats():null,
    selectedMenuItem: state.mode === "menu" || state.mode === "claim"
      ? MENU_ITEMS[state.menuIndex]
      : null,
    changeRequestRejection:
      state.mode === "claim"
        ? {
            visible: true,
            reason: state.status
              .slice(
                "CHANGE REJECTED:".length,
              )
              .trim(),
            footerOwnsControls: true,
            dismiss: {
              keyboard: "Escape",
              gamepad: "B",
              touch:
                "select_another_menu_item",
            },
            rule:
              "rejection_footer_prioritizes_exit_and_menu_recovery",
          }
        : null,
    clockedOutPresentation:
      state.mode === "clocked_out"
        ? {
            visible: true,
            outcome: "shift_ended",
            personnelStatus:
              "out_of_office",
            nightOrder:
              "left_unsigned",
            headline: "SHIFT ENDED",
            detail:
              "The release window reopens at dawn.",
            consequence:
              "Joe's calendar remains fully committed.",
            overtimeAuthorized: false,
            inputMethod:
              state.inputMethod,
            activeReturnPrompt:
              clockedOutReturnPrompt(),
            returnInputs: {
              keyboard: [
                "pointer_click",
                "Enter",
                "Space",
                "Escape",
              ],
              gamepad: ["A", "B"],
              touch: ["tap"],
            },
            presentation: {
              modalOwnsInstructions:
                true,
              worldContext:
                "pre_dawn_course",
              reducedMotion:
                state.reducedMotion,
            },
            rule:
              "visible_outcome_and_return_contract_match_reported_state",
          }
        : null,
    selectedPauseItem:
      state.mode === "paused"
        ? PAUSE_ITEMS[state.pauseIndex]
        : null,
    pauseSnapshot:
      state.mode === "paused"
        ? {
            frozen: true,
            objective:
              currentHoleObjective(),
            nextAction:
              objectiveActionHudSummary(),
            zone:
              courseZoneAt(
                state.player.y,
              ).name,
            progressPercent:
              Math.round(
                state.player.y /
                  COURSE_LENGTH *
                  100,
              ),
            joeMode:
              state.hole.joe.mode,
            joeDistance:
              Math.round(
                worldDistance(
                  state.hole.joe,
                  state.player,
                ),
              ),
            sightline:
              state.hole
                .hasLineOfSight
                ? "open"
                : "blocked",
            presentation: {
              modalOwnsInstructions:
                true,
              worldContextVisible:
                true,
              backgroundHudTreatment:
                spatialViewEnabled()&&window.RCScene3D?.domHud()?"responsive_pause_panel_over_frozen_world":"subdued_beneath_center_weighted_world_veil",
              centerVeilAlpha:
                spatialViewEnabled()&&window.RCScene3D?.domHud()?0.72:Number(
                  (
                    PAUSE_WORLD_VEIL_ALPHA -
                    0.04
                  ).toFixed(2),
                ),
              edgeVeilAlpha:
                spatialViewEnabled()&&window.RCScene3D?.domHud()?0.72:Number(
                  (
                    PAUSE_WORLD_VEIL_ALPHA +
                    0.06
                  ).toFixed(2),
                ),
            },
          }
        : null,
    resultActions:
      state.mode === "victory" ||
      state.mode === "defeat"
        ? {
            selected:
              resultActionPresentations(state.mode)[state.resultIndex]?.id,
            options:
              resultActionPresentations(
                state.mode,
              ).map(
                (action) => ({
                  id: action.id,
                  label:
                    action.label,
                  detail:
                    action.detail,
                  description:
                    action.description,
                }),
              ),
            nextPerformanceTarget:
              nextPerformanceTarget(),
            nextNightOrder: {
              id:
                nextNightOrderVariant().id,
              number:
                nextNightOrderVariant().number,
              name:
                nextNightOrderVariant().name,
            },
          }
        : null,
    nextNightOrder:
      state.mode === "menu" || state.mode === "claim"
        ? {
            id:
              selectedMenuVariant().id,
            number:
              selectedMenuVariant().number,
            name:
              selectedMenuVariant().name,
            source: "single_chapter",
          }
        : null,
    narrative: {
      title: "One Last Action Item",
      playerRole:
        PLAYER_STORY.role,
      incitingIncident:
        PLAYER_STORY.incitingIncident,
      reasonToCross:
        PLAYER_STORY.reasonToCross,
      stakes:
        PLAYER_STORY.stakes,
      courseConnection:
        PLAYER_STORY.courseConnection,
      optionalEvidence:
        PLAYER_STORY.evidence,
      immediateObjective:
        "Complete three field checks across the course, choose a quiet or loud Field Log approach, secure exit access, and file the Night Order through the maintenance shed or drainage culvert.",
    },
    challenge: {
      id: "overtime_audit",
      retired: true,
      unlocked: overtimeUnlocked(),
      selected:
        overtimeUnlocked() &&
        state.overtimeSelected,
      unlockProgress: {
        cleared:
          state.career.completedVariants.length,
        required: RUN_VARIANTS.length,
      },
      modifiers: {
        startingGolfBalls: 2,
        joeSpeedMultiplier:
          OVERTIME_JOE_SPEED_MULTIPLIER,
        detectionMultiplier:
          OVERTIME_DETECTION_MULTIPLIER,
        scoreMultiplier:
          OVERTIME_SCORE_MULTIPLIER,
        strongerEvidence: true,
      },
    },
    portfolio: {
      id: "night_order_portfolio",
      retired: true,
      unlocked:
        portfolioUnlocked(),
      presentationMode: "single_chapter",
      unlockProgress: {
        filed:
          state.career.filedChangeRequests.length,
        required:
          RUN_VARIANTS.length,
      },
      selectedVariant:
        selectedMenuVariant().id,
      persistsSelection:
        portfolioUnlocked(),
      balanceEffect: "none",
      performanceStamps: {
        earned:
          totalPerformanceStamps(),
        available: PERFORMANCE_STAMPS.length,
        masterProductOwner:
          masterProductOwnerUnlocked(),
        definitions:
          PERFORMANCE_STAMPS.map(
            (stamp) => ({
              id: stamp.id,
              code: stamp.code,
              name: stamp.name,
              hint: stamp.hint,
            }),
          ),
      },
    },
    dialogue:
      state.mode === "intro" &&
      state.time >= LINE_START &&
      state.time <= LINE_END
        ? {
            speaker: "JOE",
            text: "HERE'S JOEY!",
            delivery:
              "subtitle_only",
          }
        : state.mode === "defeat"
          ? {
              speaker: "JOE",
              id:
                state.hole
                  .captureDialogue
                  ?.id ||
                JOE_CAPTURE_LINES[0]
                  .id,
              tone:
                state.hole
                  .captureDialogue
                  ?.tone ||
                JOE_CAPTURE_LINES[0]
                  .tone,
              expression:
                state.hole
                  .captureDialogue
                  ?.expression ??
                JOE_CAPTURE_LINES[0]
                  .expression,
              text:
                (
                  state.hole
                    .captureDialogue
                    ?.lines ||
                  JOE_CAPTURE_LINES[0]
                    .lines
                ).join(" "),
              poolSize:
                JOE_CAPTURE_LINES.length,
              delivery:
                "subtitle_only",
            }
          : state.mode ===
                "first_hole" &&
              state.hole
                .joeBarkTimer >
                0 &&
              state.hole.joeBark
            ? {
                speaker: "JOE",
                text:
                  state.hole
                    .joeBark,
                context:
                  state.hole
                    .joeBarkContext ||
                  state.hole
                    .joe.mode,
                poolSize:
                  (
                    JOE_CONTEXT_BARKS[
                      state.hole
                        .joeBarkContext
                    ] ||
                    JOE_STATE_BARKS[
                      state.hole.joe
                        .mode
                    ] ||
                    []
                  ).length,
                delivery:
                  "subtitle_only",
              }
            : null,
    status: state.status,
    course: {
      length: COURSE_LENGTH,
      playerCollisionRadius: PLAYER_COLLISION_RADIUS,
      zone:
        ["first_hole", "paused"].includes(state.mode) ||
        (state.mode === "settings" &&
          state.settingsReturnMode === "paused")
        ? courseZoneAt(state.player.y).id
        : null,
      zones: COURSE_ZONES.map((zone) => ({
        id: zone.id,
        start: zone.start,
        end: Math.min(zone.end, COURSE_LENGTH),
      })),
      bunkerSandZones:
        BUNKER_SAND_ZONES.map(
          (zone) => ({
            id: zone.id,
            name: zone.name,
            x: zone.x,
            y: zone.y,
            radiusX:
              zone.radiusX,
            radiusY:
              zone.radiusY,
          }),
        ),
    },
    experience: {
      stationResponses: (state.hole.engagement.experience.stationResponses||[]).map(reply=>({...reply})),
      lesson: state.mode === "first_hole" ? practicalLessonPresentation() : null,
      learnedControls: {...state.learnedControls},
      routeThreadVisible: state.mode === "first_hole" ? routeThreadVisible() : false,
      survivalPresentation: state.mode === "first_hole" ? focusedSurvivalPresentation() : null,
      quietLog: state.hole.quietLog,
      tacticalPayoff: state.hole.tacticalPayoff,
      reviewRewardChoices: state.hole.reviewRewardChoices,
      reviewLightsOutSeconds: state.hole.reviewLightsOutTimer,
      engagement: state.hole.engagement,
      rebuild: {...state.hole.rebuild,choice:rebuildChoicePresentation(),comfort:Object.fromEntries(Object.keys(RCFoundation.defaults).map(k=>[k,state[k]]))},
      lightingPlan: rangeLightingHint(),
      discoveries: readFieldJournal(),
      rehearsal: Boolean(state.hole.rehearsal), ruleset: RUN_RULESET,
      recovery: {
        continued: Boolean(state.hole.checkpointContinuation),
        continues: state.hole.checkpointContinues || 0,
        savedAt: (state.hole.rehearsalCheckpoint || state.hole.rehearsalOrigin)?.elapsed ?? null,
        savedChecks: (state.hole.rehearsalCheckpoint || state.hole.rehearsalOrigin)?.checks || [],
        scope: "last_safe_point_this_run_only",
      },
      legacyRecordCount: state.career.legacyRecords?.length || 0,
      focusedHud: state.focusedHud,
      exit: escapeReadiness(),
      coaching: state.mode === "first_hole" ? experienceCoaching(objectiveActionHudSummary()) : null,
      cover: state.mode === "first_hole" ? coverReadability(state.hole.environment || getPlayerEnvironmentState()) : null,
      threat: state.mode === "first_hole" ? survivalThreatRead(state.hole.environment || getPlayerEnvironmentState()) : null,
      stationChoices: NIGHT_ORDER_ACTIONS.map(action => ({ id: action.id, ...stationPlan(action) })),
      lastStationChoice: state.hole.lastStationChoice || null,
      joeView: directionalViewIndex(state.hole.joe.effectHeading ?? Math.PI / 2, state.hole.joe),
      shedView: directionalViewIndex(-Math.PI / 2, SHED_EXIT),
    },
    settings: {
      muted: state.muted,
      lookSensitivity: state.lookSensitivity,
      stickDeadzone: state.stickDeadzone,
      uiScale: state.uiScale,
      invertLook: state.invertLook,
      focusedHud: state.focusedHud,
      clearScenery: state.clearScenery,
      screenTexture: state.screenTexture,
      guidedHints: state.guidedHints,
      freeLook: state.freeLook,
      clearNavigation: state.clearNavigation,
      routeGuidance: state.routeGuidance,
      volume: Number(state.volume.toFixed(2)),
      ambienceVolume: Number(state.ambienceVolume.toFixed(2)),
      mowerVolume: Number(state.mowerVolume.toFixed(2)),
      effectsVolume: Number(state.effectsVolume.toFixed(2)),
      dangerVolume: Number(state.dangerVolume.toFixed(2)),
      subtitles: state.subtitles,
      soundCaptions: state.soundCaptions,
      subtitleSize: Number(state.subtitleSize.toFixed(2)),
      captionBackground: Number(state.captionBackground.toFixed(2)),
      threatCaptions: state.threatCaptions,
      reducedMotion: state.reducedMotion,
      effectsDensity: Number(
        state.effectsDensity.toFixed(2),
      ),
      highContrastNavigation:
        state.highContrastNavigation,
      pursuitIntensity: Number(
        state.pursuitIntensity.toFixed(2),
      ),
      pursuitIntensityTier:
        state.pursuitIntensity < 0.9
          ? "steady"
          : state.pursuitIntensity > 1.1
            ? "relentless"
            : "standard",
      pursuitIntensityHelp:
        pursuitIntensityHelpPresentation(),
      returnTarget: state.settingsReturnMode,
      pausedRunContext:
        state.mode === "settings" &&
        state.settingsReturnMode ===
          "paused"
          ? {
              objective:
                currentHoleObjective(),
              nextAction:
                objectiveActionHudSummary(),
              presentation:
                "single_context_strip_above_global_help",
            }
          : null,
      persisted: env.preferencesStorageAvailable,
      page: state.settingsPage,
      captionPreviewPresentation:
        state.mode === "settings" &&
        state.settingsPage === "mix"
          ? (() => {
              const previewSize =
                Math.round(
                  12 * state.subtitleSize,
                );
              const cardTop =
                532 - previewSize - 11;
              const cardBottom = 532 + 9;
              return {
                panelTop: 492,
                panelBottom: 542,
                headerBaseline: 503,
                headerTextBottom: 505,
                cardTop,
                cardBottom,
                headerClearancePixels:
                  cardTop - 505,
                bottomPaddingPixels:
                  542 - cardBottom,
                footerBaseline: 548,
                footerClearancePixels:
                  548 - 542,
                categoryLabel:
                  state.threatCaptions
                    ? "MOWER // AMBER"
                    : "DISABLED",
                frameTheme:
                  state.threatCaptions
                    ? threatCaptionTheme(
                        "mower",
                      ).frameTheme
                    : null,
                backdropFillAlpha:
                  Number(
                    (
                      state.captionBackground *
                      0.92
                    ).toFixed(2),
                  ),
                semanticFrameVisible:
                  Boolean(
                    state.threatCaptions &&
                    (
                      state.captionBackground >
                        0.05 ||
                      threatCaptionTheme(
                        "mower",
                      ).minimumFrameOpacity > 0
                    ),
                  ),
                semanticFrameOpacityMultiplier:
                  state.threatCaptions
                    ? state.captionBackground >
                      0.05
                      ? 1
                      : threatCaptionTheme(
                          "mower",
                        ).minimumFrameOpacity
                    : 0,
                transparentInterior:
                  state.captionBackground === 0,
                rule:
                  "maximum_caption_size_and_semantic_frame_remain_readable_with_zero_backdrop",
              };
            })()
          : null,
      selected:
        state.settingsPage === "bindings"
          ? KEYBOARD_BINDING_ROWS[
              state.bindingIndex
            ].id
          : SETTINGS_ROWS[
              state.settingsIndex
            ].id,
      bindingCapture:
        state.bindingCaptureId,
      bindingStatus:
        state.bindingStatus,
      bindingsPresentation:
        state.settingsPage ===
          "bindings"
          ? {
              instructionFooterProtected:
                true,
              panelBottom: 662,
              innerBorderBottom: 652,
              instructionBaseline: 633,
              instructionClearance: 19,
              rule:
                "binding_help_remains_inside_the_modal_border",
            }
          : null,
      keyboardBindings:
        Object.fromEntries(
          KEYBOARD_BINDING_ROWS.map(
            (binding) => [
              binding.id,
              {
                code:
                  keyboardBindingCode(
                    binding.id,
                  ),
                label:
                  keyboardBindingLabel(
                    binding.id,
                  ),
              },
            ],
          ),
        ),
      fixedMovementFallback:
        [
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
        ],
    },
    career: {
      persisted: env.careerStorageAvailable,
      roundsStarted: state.career.roundsStarted,
      escapes: state.career.escapes,
      captures: state.career.captures,
      golfLessonCompleted:
        state.career.golfLessonCompleted,
      lastCaptureCause:
        state.career.lastCaptureCause,
      captureCauseStreak:
        state.career.captureCauseStreak,
      overtimeEscapes:
        state.career.overtimeEscapes,
      overtimeCaptures:
        state.career.overtimeCaptures,
      overtimeBest:
        careerRecordSummary(
          state.career.overtimeBest,
        ),
      nightOrdersCleared:
        state.career.completedVariants.length,
      completedVariants:
        state.career.completedVariants.slice(),
      changeRequestsFiled:
        state.career.filedChangeRequests.length,
      filedChangeRequests:
        state.career.filedChangeRequests.slice(),
      selectedVariantId:
        state.career.selectedVariantId,
      performanceStamps:
        Object.fromEntries(
          RUN_VARIANTS.map(
            (variant) => [
              variant.id,
              performanceStampsFor(
                variant.id,
              ).slice(),
            ],
          ),
        ),
      shotCraftBook: {
        discovered:
          state.career.shotCraftBook.slice(),
        progress:
          state.career.shotCraftBook.length,
        available:
          SHOT_CRAFT_BOOK.length,
        complete:
          shotCraftBookComplete(),
        entries:
          SHOT_CRAFT_BOOK.map(
            (entry) => ({
              id: entry.id,
              code: entry.code,
              label: entry.label,
              hint: entry.hint,
              discovered:
                shotCraftDiscovered(
                  entry.id,
                ),
            }),
          ),
        persistence:
          "awarded Shot Craft discoveries save immediately, including before capture",
      },
      perfectedVariants:
        RUN_VARIANTS.filter(
          (variant) =>
            dossierPerfected(
              variant.id,
            ),
        ).map((variant) => variant.id),
      bestOverall: careerRecordSummary(
        bestCareerRecord(),
      ),
      routes: {
        shed: careerRecordSummary(
          state.career.routes.shed,
        ),
        drain: careerRecordSummary(
          state.career.routes.drain,
        ),
      },
    },
    input: {
      activeMethod: state.inputMethod,
      gamepadConnected: state.gamepad.connected,
      gamepadId: state.gamepad.id || null,
      movement: {
        x: Number(state.gamepad.inputX.toFixed(2)),
        y: Number(state.gamepad.inputY.toFixed(2)),
      },
      crouchHeld: crouchHeld(),
      sprintHeld: sprintHeld(),
      focusHeld: focusHeld(),
      lookBackHeld: lookBackHeld(),
      touch: {
        seen: state.touch.seen,
        controlsVisible:
          state.inputMethod ===
            "touch" &&
          state.mode === "first_hole" &&
          !state.hole.tutorialVisible,
        movement: {
          x: Number(
            state.touch.moveX.toFixed(2),
          ),
          y: Number(
            state.touch.moveY.toFixed(2),
          ),
        },
        aimSteer: Number(
          state.touch.aimSteer.toFixed(2),
        ),
        held: {
          move:
            state.touch.movePointerId !==
            null,
          aim:
            state.touch.aimPointerId !==
            null,
          sprint:
            state.touch.sprintPointerId !==
            null,
          crouch:
            state.touch.crouchPointerId !==
            null,
          focus:
            state.touch.focusPointerId !==
            null,
          lookBack:
            state.touch.lookBackPointerId !==
            null,
        },
      },
    },
    audio: {
      announcement:env.courseAnnouncement?.stats()||{ready:false,playing:false},
      atmosphere: env.atmosphericAudio?.stats()||{active:false,voices:0,events:0},
      auditResponse: state.hole.engagement.experience.auditResponse,
      levels: {...audioLevels,peakDbFS:audioLevels.peak>0?Math.round(20*Math.log10(audioLevels.peak)*10)/10:null,method:"sampled post-compressor windows; not an exhaustive clipping guarantee"},
      initialized: Boolean(env.audioContext),
      ambience: Boolean(env.ambienceGain),
      spatialMower: Boolean(env.motorPanNode),
      mowerState:
        state.hole
          ?.tensionDirector
          ?.silentStalk
          ?.phase ??
        "running",
      mowerAcoustics: (() => {
        const acoustics =
          state.hole?.mowerAcoustics ||
          freshMowerAcoustics();
        return {
          occluded:
            acoustics.occluded,
          blockerId:
            acoustics.blockerId,
          blockerCount:
            acoustics.blockerCount,
          material:
            acoustics.material,
          filterHz: Math.round(
            acoustics.filterHz,
          ),
          transmission: Number(
            acoustics.transmission.toFixed(
              2,
            ),
          ),
          reflection: Number(
            acoustics.reflection.toFixed(
              3,
            ),
          ),
          direction:
            acoustics.direction,
          pan: Number(
            acoustics.pan.toFixed(2),
          ),
          distance:
            acoustics.distance === null
              ? null
              : Number(
                  acoustics.distance.toFixed(
                    1,
                  ),
                ),
          radialVelocity: Number(
            acoustics.radialVelocity.toFixed(
              2,
            ),
          ),
          dopplerMultiplier: Number(
            acoustics.dopplerMultiplier.toFixed(
              3,
            ),
          ),
          source: acoustics.source,
          gameplayEffect:
            "presentation_only; sight, detection, collision, and Joe navigation remain authoritative",
        };
      })(),
      reactiveScore: (() => {
        const score =
          reactiveScoreState();
        return {
          active: score.active,
          zone:
            COURSE_ZONES[
              score.zoneIndex
            ].id,
          key: score.key,
          rootHz: Number(
            score.rootHz.toFixed(2),
          ),
          intensity: Number(
            score.intensity.toFixed(2),
          ),
          tempoBpm: score.tempoBpm,
          targetGain: Number(
            score.gain.toFixed(4),
          ),
          blackoutHush: Number(
            score.blackoutHush.toFixed(2),
          ),
          focusDuck: Number(
            score.focusDuck.toFixed(2),
          ),
          beatPulse: Number(
            score.beatPulse.toFixed(2),
          ),
          stepIndex:
            score.stepIndex,
          notesPlayed:
            state.hole.scoreNotesPlayed,
          layers:
            score.layers.slice(),
          routedTo: "course_ambience",
          nodesReady: Boolean(
            env.scoreGain &&
            env.scoreRootOscillator &&
            env.scoreFifthOscillator &&
            env.scoreTensionOscillator
          ),
        };
      })(),
      mix: {
        muted: state.muted,
        masterOutput: env.masterGain?.gain.value ?? 0,
        master: Number(state.volume.toFixed(2)),
        ambience: Number(state.ambienceVolume.toFixed(2)),
        mower: Number(state.mowerVolume.toFixed(2)),
        effects: Number(state.effectsVolume.toFixed(2)),
        danger: Number(state.dangerVolume.toFixed(2)),
      },
      routing: {
        ambienceBus: Boolean(env.ambienceBusGain),
        mowerBus: Boolean(env.mowerBusGain),
        effectsBus: Boolean(env.effectsBusGain),
        dangerBus: Boolean(env.dangerBusGain),
      },
      heartbeatActive:
        state.mode === "first_hole" &&
        (state.hole.joe.mode === "chase" ||
          worldDistance(state.hole.joe, state.player) < 36 ||
          (
            courseLocomotionState()
              .moving &&
            !courseLocomotionState()
              .crouched &&
            courseLocomotionState()
              .panic >= 0.44
          )),
    },
    player:
      ["first_hole", "paused", "victory", "defeat"].includes(state.mode) ||
      (state.mode === "settings" &&
        state.settingsReturnMode === "paused")
      ? {
          x: Math.round(state.player.x),
          progress: Math.round(state.player.y),
          progressPercent: Math.round(state.player.y / COURSE_LENGTH * 100),
          headingRadians: Number(state.player.heading.toFixed(2)),
          cameraYawRadians: Number(cameraYaw().toFixed(4)),
          camera: { horizontalFreeLook: state.freeLook, pitchLocked: true,
            mouseLocked: document.pointerLockElement === canvas,
            movement: "relative_to_camera_yaw; rear_glance_preserves_movement_heading" },
          travelDistance: Math.round(state.hole.travelDistance),
          shedDistance: Math.max(0, Math.round(COURSE_LENGTH - state.player.y)),
          inRough: playerInRough(),
          surface:
            (state.hole.environment ||
              getPlayerEnvironmentState()).turfLabel,
          onMowedStrip:
            (state.hole.environment ||
              getPlayerEnvironmentState()).mowed,
          onWetTurf:
            (state.hole.environment ||
              getPlayerEnvironmentState()).wet,
          onBunkerSand:
            (state.hole.environment ||
              getPlayerEnvironmentState()).sand,
          onFootingHazard:
            (state.hole.environment ||
              getPlayerEnvironmentState())
              .footingHazard,
          movementSpeedMultiplier:
            Math.min(
              (
                state.hole.environment ||
                getPlayerEnvironmentState()
              ).sand
                ? SAND_PLAYER_SPEED_MULTIPLIER
                : 1,
              (
                state.hole.environment ||
                getPlayerEnvironmentState()
              ).footingSpeedMultiplier ||
                1,
            ) *
            (
              state.hole
                  .secondWindTimer > 0 &&
              !state.hole.crouched &&
              !state.hole.focus
                ? SECOND_WIND_SPEED_MULTIPLIER
                : 1
            ) *
            livingRoadmapSpeedMultiplier(
              state.hole.environment ||
                getPlayerEnvironmentState(),
            ),
          crouched: state.hole.crouched,
          focus: state.hole.focus,
          concealment: Number(state.hole.concealment.toFixed(2)),
          clearance: Number(nearestObstacleClearance(state.player).toFixed(2)),
          zone: courseZoneAt(state.player.y).id,
          openingForeground: {
            visibility: Number(getOpeningForegroundTransform().visibility.toFixed(2)),
            departure: Number(getOpeningForegroundTransform().departure.toFixed(2)),
            cameraTravel: Number(getOpeningForegroundTransform().cameraTravel.toFixed(2)),
            screenX: Math.round(getOpeningForegroundTransform().x),
            screenY: Math.round(getOpeningForegroundTransform().y),
          },
          cameraMotion: {
            lookBack: (() => {
              const view =
                lookBackView();
              const joePoint =
                worldToScreen(
                  state.hole.joe.x,
                  state.hole.joe.y,
                );
              return {
                held:
                  lookBackState().held,
                amount: Number(
                  view.amount.toFixed(2),
                ),
                angleDegrees: Number(
                  (
                    view.angle *
                    180 /
                    Math.PI
                  ).toFixed(1),
                ),
                rearView: view.rear,
                transitioning:
                  view.transitioning,
                movementDirection:
                  "body_relative_unchanged",
                joeVisible:
                  view.rear &&
                  joePoint.visible &&
                  joePoint.x > 24 &&
                  joePoint.x <
                    WIDTH - 24,
                glances:
                  lookBackState()
                    .glances,
                anomalousMovement:
                  state.hole
                    .tensionDirector
                    .rearSighting
                    ? {
                        type:
                          state.hole
                            .tensionDirector
                            .rearSighting
                            .type,
                        side:
                          state.hole
                            .tensionDirector
                            .rearSighting
                            .side < 0
                            ? "left"
                            : "right",
                        seconds: Number(
                          state.hole
                            .tensionDirector
                            .rearSighting
                            .seconds.toFixed(
                              2,
                            ),
                        ),
                        gameplayEffect:
                          "none_atmospheric_only",
                      }
                    : null,
              };
            })(),
            requestedLateralInput: Number(
              courseCameraMotion()
                .requestedLateralInput.toFixed(
                  2,
                ),
            ),
            acceptedLateralInput: Number(
              courseCameraMotion().lateralInput.toFixed(2),
            ),
            lateralAcceptance: Number(
              courseCameraMotion()
                .lateralAcceptance.toFixed(
                  2,
                ),
            ),
            lateralInput: Number(
              courseCameraMotion().lateralInput.toFixed(2),
            ),
            screenShiftPixels: Number(
              courseCameraMotion().offsetX.toFixed(2),
            ),
            targetShiftPixels: Number(
              courseCameraMotion().targetOffsetX.toFixed(2),
            ),
            viewportShiftPixels: Number(
              courseViewportShiftX().toFixed(2),
            ),
            projectedWorldShiftPixels: Number(
              (
                courseCameraMotion().offsetX *
                0.46
              ).toFixed(2),
            ),
            lateralMotionContract:
              "camera_pan_roll_and_edge_rush_follow_accepted_lateral_translation;_input_and_collision_guidance_remain_authoritative",
            rollDegrees: Number(
              (
                courseCameraMotion().roll *
                180 /
                Math.PI
              ).toFixed(3),
            ),
            targetRollDegrees: Number(
              (
                courseCameraMotion().targetRoll *
                180 /
                Math.PI
              ).toFixed(3),
            ),
            locomotion: {
              moving:
                courseLocomotionState()
                  .moving,
              translating:
                courseLocomotionState()
                  .translating,
              sprinting:
                courseLocomotionState()
                  .sprinting,
              secondWind:
                courseLocomotionState()
                  .secondWind,
              panicIntensity:
                Number(
                  courseLocomotionState()
                    .panic.toFixed(
                      2,
                    ),
                ),
              panicTarget:
                Number(
                  (
                    state.hole
                      .panicTarget ||
                    0
                  ).toFixed(
                    2,
                  ),
                ),
              cadence:
                Number(
                  courseLocomotionState()
                    .cadence.toFixed(
                      2,
                    ),
                ),
              phaseSource:
                courseLocomotionState()
                  .phaseSource,
              requestedDistanceThisFrame:
                Number(
                  courseLocomotionState()
                    .requestedDistance.toFixed(
                      3,
                    ),
                ),
              appliedDistanceThisFrame:
                Number(
                  courseLocomotionState()
                    .appliedDistance.toFixed(
                      3,
                    ),
                ),
              translationRatio:
                Number(
                  courseLocomotionState()
                    .translationRatio.toFixed(
                      2,
                    ),
                ),
              footingMaterial:
                courseLocomotionState()
                  .footingKind,
              footingDrag:
                Number(
                  courseLocomotionState()
                    .footingDrag.toFixed(
                      2,
                    ),
                ),
              footingResponse:
                courseLocomotionState()
                  .footingKind
                  ? "surface_specific_cadence_and_bounded_lurch"
                  : null,
              strideImpact:
                Number(
                  courseLocomotionState()
                    .strideImpact.toFixed(
                      2,
                    ),
                ),
              shoulderRollDegrees:
                Number(
                  (
                    courseLocomotionState()
                      .roll *
                    180 /
                    Math.PI
                  ).toFixed(
                    3,
                  ),
                ),
              bobPixels: Number(
                courseLocomotionState()
                  .bob.toFixed(2),
              ),
              surgeScale: Number(
                (
                  1 +
                  courseLocomotionState()
                    .zoom
                ).toFixed(3),
              ),
              forwardSpeedLines:
                forwardMotionStreakCount(
                  courseLocomotionState(),
                ),
              peripheralRush:
                !state.reducedMotion &&
                courseLocomotionState()
                  .translating
                  ? Math.max(
                      4,
                      Math.round(
                        (
                          courseLocomotionState()
                            .sprinting
                            ? 16
                            : 10
                        ) *
                          effectQualityScale(),
                      ),
                    )
                  : 0,
              turfRushBands:
                !state.reducedMotion &&
                courseLocomotionState()
                  .translating
                  ? effectQualityScale() >=
                    0.85
                    ? 5
                    : 3
                  : 0,
              movementPhaseContract:
                "camera_bob_and_ground_rush_advance_only_with_applied_world_distance",
            },
            movementFeedback: (() => {
              const feedback =
                movementFeedbackState();
              return {
                visible:
                  feedback.visible,
                moving:
                  feedback.moving,
                label:
                  feedback.label,
                labelVisible:
                  feedback.labelVisible,
                labelDeferredBy:
                  feedback.labelDeferredBy,
                labelOffsetY:
                  feedback.labelOffsetY,
                displacedByContextCue:
                  feedback.displacedByContextCue,
                contextCueKind:
                  feedback.contextCueKind,
                footingRecovery:
                  feedback.footingRecovery,
                footingRecoveryKind:
                  feedback
                    .footingRecoveryKind,
                escapeOverride:
                  feedback.escapeOverride,
                afterglow:
                  Number(
                    feedback.afterglow.toFixed(
                      2,
                    ),
                  ),
                afterglowDurationSeconds:
                  feedback.afterglowDuration,
                afterglowMode:
                  feedback.afterglowMode,
                directions: {
                  ...feedback.directions,
                },
                attemptedDirections: {
                  ...feedback.attemptedDirections,
                },
                presentation:
                  feedback.presentation,
                rule:
                  "labels_follow_live_input;_slow_footing_uses_a_shorter_release_echo_for_precise_corrections",
                collisionRule:
                  "collision_contact_temporarily_replaces_attempted_input_with_the_viable_escape_lane",
              };
            })(),
            secondWind: {
              active:
                state.hole
                  .secondWindTimer > 0,
              remainingSeconds: Number(
                state.hole
                  .secondWindTimer.toFixed(
                    2,
                  ),
              ),
              durationSeconds:
                state.hole
                  .secondWindDuration,
              speedMultiplier:
                SECOND_WIND_SPEED_MULTIPLIER,
              activations:
                state.hole
                  .secondWindActivations,
              trigger:
                "break_chase_after_getting_within_18m",
            },
            mode: state.reducedMotion
              ? "reduced_shift_no_roll"
              : "eased_shift_with_counter_roll",
            hudAnchoring: "screen_fixed",
            worldResponse:
              "translated_viewport_with_layered_parallax",
          },
        }
      : null,
    hole:
      ["first_hole", "paused", "victory", "defeat"].includes(state.mode) ||
      (state.mode === "settings" &&
        state.settingsReturnMode === "paused")
      ? {
          variant: {
            id: activeRunVariant().id,
            number: activeRunVariant().number,
            name: activeRunVariant().name,
            briefing: activeRunVariant().briefing,
            key: {
              x: activeKeyPoint().x,
              y: activeKeyPoint().y,
              interactionRadius: activeKeyPoint().radius,
              obstacleClearance: Number(
                (
                  nearestObstacleClearance(
                    activeKeyPoint(),
                  ) -
                  PLAYER_COLLISION_RADIUS
                ).toFixed(2),
              ),
            },
            sprinkler: {
              x: activeSprinklerPoint().x,
              y: activeSprinklerPoint().y,
              interactionRadius:
                activeSprinklerPoint().radius,
              obstacleClearance: Number(
                (
                  nearestObstacleClearance(
                    activeSprinklerPoint(),
                  ) -
                  PLAYER_COLLISION_RADIUS
                ).toFixed(2),
              ),
            },
            changeRequest: {
              id: activeChangeRequest().id,
              code: activeChangeRequest().code,
              x: activeChangeRequest().x,
              y: activeChangeRequest().y,
              interactionRadius:
                activeChangeRequest().radius,
              hint: activeChangeRequest().hint,
              bonus: CHANGE_REQUEST_BONUS,
              obstacleClearance: Number(
                (
                  nearestObstacleClearance(
                    activeChangeRequest(),
                  ) -
                  PLAYER_COLLISION_RADIUS
                ).toFixed(2),
              ),
            },
            joeOpeningPatrol: {
              x: activeRunVariant().joeStart.x,
              y: activeRunVariant().joeStart.y,
              waypoint:
                activeRunVariant().joeStart.patrolIndex,
            },
            statusRequest: {
              code:
                activeRunVariant().statusRequest.code,
              label:
                activeRunVariant().statusRequest.label,
              request:
                activeRunVariant().statusRequest.request,
              triggerY:
                activeRunVariant().statusRequest.triggerY,
            },
          },
          phase: state.hole.phase,
          overtime: state.hole.overtime,
          tutorialVisible: state.hole.tutorialVisible,
          tutorialPresentation:
            state.hole.tutorialVisible
              ? {
                  owner:
                    spatialViewEnabled()?"night_order_briefing":"survival_briefing",
                  goal:"Complete three field checks and escape through one exit",
                  checks:["Ring Audit Bell","Stamp Field Log","Sign Release Review"],
                  firstStep:"Follow the lantern path to the Audit Bell",
                  liveHudVisible: false,
                  worldContextVisible: !spatialViewEnabled(),
                  viewport:spatialViewEnabled()?{layout:"responsive_narrative_and_checklist",deliberateConfirmation:true}:
                    (() => {
                      const presentation =
                        tutorialBriefingViewportPresentation();
                      return {
                        compact:
                          presentation.compact,
                        layout:
                          presentation.layout,
                        canvasScale:
                          Number(
                            presentation.canvasScale.toFixed(
                              3,
                            ),
                          ),
                        density:
                          presentation.density,
                        criticalFontFloor:
                          presentation.criticalFontFloor,
                        panel:
                          presentation.panel,
                        rule:
                          presentation.rule,
                      };
                    })(),
                  rule:
                    "briefing_owns_instruction_layer_over_course_world",
                }
              : null,
          rematch: {
            quickStart:
              state.hole.quickRematch,
            briefingSkipped:
              state.hole.quickRematch,
            controlRestoredImmediately:
              state.hole.quickRematch &&
              !state.hole.tutorialVisible,
            hudMode:
              state.hole.quickRematch
                ? "compact_counterplan"
                : "standard",
            target:
              state.hole.rematchTarget
                ? {
                    ...state.hole.rematchTarget,
                  }
                : null,
            roundRecorded:
              state.hole.attemptRecorded,
            courseEchoActive:
              Boolean(
                state.hole.courseEchoRecord,
              ),
          },
          activeThreatCaptions:
            state.hole.captions?.map((caption) => ({
              text: caption.text,
              direction: caption.direction,
              category: caption.category,
              visible:
                visibleThreatCaptions().includes(
                  caption,
                ),
              presentation:
                stateBannerThreatCaption() ===
                caption
                  ? "merged_into_state_banner"
                  : visibleThreatCaptions().includes(
                        caption,
                      )
                    ? "caption_card"
                    : "deferred",
              remainingSeconds: Number(
                Math.max(
                  0,
                  caption.duration - caption.age,
                ).toFixed(2),
              ),
            })) || [],
          hudExpanded:
            firstPersonHudExpanded(),
          hudExpansionReason:
            golfAimOwnsSignalLane()
              ? "golf_aim_focus"
              : activeDistractionOwnsSignalLane()
                ? "distraction_handoff"
                : nerveHoldOwnsSignalLane()
                  ? "nerve_hold"
                  : cutTraceOwnsSignalLane()
                    ? "cut_trace"
                    : listeningSearchReadOwnsSignalLane()
                      ? "listening_search"
                      : state.hole.focus
                        ? "focus"
                        : compactCourseViewport() &&
                            state.hole
                              .controlHintSource ===
                              "onboarding" &&
                            state.hole
                              .controlHintTimer >
                              0.01
                          ? "compact_onboarding_course_view"
                        : state.hole.controlHintTimer >
                              0.01
                          ? state.hole
                              .controlHintSource ||
                            "timed"
                          : "compact",
          controlHintSeconds: Number(
            state.hole.controlHintTimer.toFixed(2),
          ),
          onboardingCollapseDistance:
            ONBOARDING_CONTROL_COLLAPSE_DISTANCE,
          openingMovementCue:
            openingMovementCueActive()
              ? {
                  visible: true,
                  collapsesAfterMeters:
                    ONBOARDING_MOVEMENT_CUE_DISTANCE,
                  target:
                    state.hole
                      .navigationGuide
                      .targetLabel,
                  distance: Number(
                    state.hole
                      .navigationGuide
                      .distance.toFixed(2),
                  ),
                  direction:
                    effectiveGuidanceDirection(),
                  instruction:
                    inputCopy(
                      `MOVE ${keyboardMovementCopy()} // FOLLOW MINT ROUTE`,
                      "MOVE LEFT STICK / D-PAD // FOLLOW MINT ROUTE",
                      "DRAG LEFT PAD // FOLLOW MINT ROUTE",
                    ),
                  instructionOwner:
                    openingMovementInstructionOwner(),
                  compactViewport:
                    compactCourseViewport(),
                  duplicateInstructionRails:
                    0,
                }
              : null,
          onboardingPresentation:
            state.hole
              .controlHintSource ===
              "onboarding"
              ? {
                  phase:
                    state.hole.tutorialVisible
                      ? "survival_briefing"
                      : openingMovementCueActive()
                        ? "first_steps"
                        : "tactical_handoff",
                  owner:
                    state.hole.tutorialVisible
                      ? "survival_briefing"
                      : openingMovementInstructionOwner() ||
                        (
                          firstPersonHudExpanded()
                            ? "surroundings_panel"
                            : "course_view"
                        ),
                  compactViewport:
                    compactCourseViewport(),
                  secondaryPanelVisible:
                    firstPersonHudExpanded(),
                  bottomInstructionVisible:
                    Boolean(
                      onboardingMovementMessageActive() &&
                      !openingMovementMessageDeferredByPanel(),
                    ),
                  duplicateInstructionRails:
                    0,
                }
              : null,
          courseEcho:
            currentCourseEcho()
              ? {
                  route:
                    currentCourseEcho().record.route,
                  variantId:
                    currentCourseEcho().record.variantId,
                  score:
                    currentCourseEcho().record.score,
                  recordTimeSeconds: Number(
                    currentCourseEcho().record.timeSeconds.toFixed(
                      2,
                    ),
                  ),
                  savedSamples:
                    currentCourseEcho().record.ghostPath.length,
                  recordedSamples:
                    state.hole.courseEchoSamples.length,
                  position: {
                    x: Number(
                      currentCourseEcho().position.x.toFixed(
                        2,
                      ),
                    ),
                    y: Number(
                      currentCourseEcho().position.y.toFixed(
                        2,
                      ),
                    ),
                  },
                  paceDeltaSeconds: Number(
                    currentCourseEcho().paceDelta.toFixed(
                      2,
                    ),
                  ),
                  pace:
                    currentCourseEcho().ahead
                      ? "ahead"
                      : "behind",
                  worldArt: {
                    source:
                      "rough-cut-course-echo-atlas-v1.png",
                    generated: true,
                    artReady:
                      courseEchoArt.complete &&
                      courseEchoArt.naturalWidth > 0,
                    variants:
                      COURSE_ECHO_ART_CELLS.map(
                        (cell) => cell.id,
                      ),
                    activeVariant:
                      currentCourseEcho().ahead &&
                      !masterProductOwnerUnlocked()
                        ? "mint_ahead"
                        : "amber_behind",
                    runtimeLayers: [
                      "recorded_route_trail",
                      "pace_ring",
                      "focus_label",
                    ],
                    gameplay:
                      "presentation_only_recorded_path_timing_and_scoring_unchanged",
                  },
                  finished:
                    currentCourseEcho().finished,
                  comparison:
                    courseEchoComparisonSummary(),
                }
              : {
                  available: false,
                  recordedSamples:
                    state.hole.courseEchoSamples.length,
                },
          performanceStamps: {
            earned:
              performanceStampsFor(
                activeRunVariant().id,
              ).slice(),
            progress:
              performanceStampsFor(
                activeRunVariant().id,
              ).length,
            available:
              PERFORMANCE_STAMPS.length,
            perfected:
              dossierPerfected(
                activeRunVariant().id,
              ),
            currentRunCriteria: {
              cleanFile:
                state.hole.chaseCount ===
                0,
              fieldRecovery:
                state.hole.ballsRecovered >
                0,
              bunkerClause:
                state.hole.sandTrapCount >=
                2,
              echoBreakerPotential:
                currentCourseEcho()
                  ? (
                      calculateRunResult(
                        state.hole.escapeRoute ||
                          "shed",
                      ).score >
                        currentCourseEcho()
                          .record.score
                    )
                  : false,
            },
          },
          performance: {
            elapsedSeconds: Number(
              state.hole.elapsed.toFixed(2),
            ),
            maxDetection: Number(
              state.hole.maxDetection.toFixed(2),
            ),
            pursuitSeconds: Number(
              state.hole.pursuitSeconds.toFixed(2),
            ),
            crouchedSeconds: Number(
              state.hole.crouchedSeconds.toFixed(2),
            ),
            sprintSeconds: Number(
              state.hole.sprintSeconds.toFixed(2),
            ),
            chaseCount: state.hole.chaseCount,
            chaseBreaks: state.hole.chaseBreaks,
            closeCalls: state.hole.closeCalls,
            razorCuts:
              state.hole.razorCuts,
            nerveHolds:
              state.hole
                .nerveHold.completions,
            cadenceReads:
              state.hole
                .cadenceRead.completions,
            fileProjection:
              state.hole.liveProjection
                ? {
                    score:
                      state.hole
                        .liveProjection
                        .score,
                    grade:
                      state.hole
                        .liveProjection
                        .grade,
                    gradeLabel:
                      state.hole
                        .liveProjection
                        .gradeLabel,
                    routeAssumption:
                      state.hole
                        .liveProjection
                        .route,
                    direction:
                      state.hole
                        .liveProjection
                        .direction,
                    reason:
                      state.hole
                        .liveProjection
                        .reason,
                    changeSeconds:
                      Number(
                        state.hole
                          .liveProjection
                          .changeTimer
                          .toFixed(2),
                      ),
                    breakdown: {
                      ...state.hole
                        .liveProjection
                        .breakdown,
                    },
                    scoringEffect:
                      "none",
                    meaning:
                      "exact result if a valid exit were filed now",
                  }
                : null,
            riskPremium: {
              banked:
                state.hole.riskPremiumBanked,
              current:
                state.hole.joe.mode === "chase" &&
                state.hole.riskBreakBonuses.length < 3
                  ? state.hole.currentRiskPremium
                  : 0,
              capBreaks: 3,
              breakBonuses:
                state.hole.riskBreakBonuses.slice(),
              activeAward:
                state.hole.riskAward
                  ? {
                      amount:
                        state.hole.riskAward.amount,
                      tier:
                        state.hole.riskAward.tier,
                      remainingSeconds:
                        Number(
                          Math.max(
                            0,
                            state.hole.riskAward.duration -
                              state.hole.riskAward.age,
                          ).toFixed(2),
                        ),
                      presentation:
                        riskPremiumAwardPresentation(),
                    }
                  : null,
            },
            deliveryChain: {
              chain:
                state.hole.deliveryChain,
              peak:
                state.hole.deliveryPeak,
              multiplier:
                Number(
                  deliveryMultiplier(
                    state.hole.deliveryChain,
                  ).toFixed(1),
                ),
              remainingSeconds:
                Number(
                  state.hole.deliveryTimer.toFixed(
                    2,
                  ),
                ),
              windowSeconds:
                DELIVERY_CHAIN_WINDOW,
              bonus:
                state.hole.deliveryBonus,
              events:
                state.hole.deliveryEvents.slice(),
              activeAward:
                state.hole.deliveryAward
                  ? {
                      label:
                        state.hole
                          .deliveryAward.label,
                      amount:
                        state.hole
                          .deliveryAward.amount,
                      chain:
                        state.hole
                          .deliveryAward.chain,
                      mergedCount:
                        state.hole
                          .deliveryAward.mergedCount,
                      remainingSeconds:
                        Number(
                          Math.max(
                            0,
                            state.hole
                              .deliveryAward.duration -
                              state.hole
                                .deliveryAward.age,
                          ).toFixed(2),
                        ),
                    }
                  : null,
              queuedAwards:
                state.hole
                  .deliveryAwardQueue.map(
                    (
                      queuedAward,
                      index,
                    ) => ({
                      position:
                        index + 1,
                      label:
                        queuedAward.label,
                      amount:
                        queuedAward.amount,
                      chain:
                        queuedAward.chain,
                      mergedCount:
                        queuedAward.mergedCount,
                    }),
                  ),
              presentationQueueCap:
                DELIVERY_AWARD_QUEUE_MAX,
              overflowMerges:
                state.hole
                  .deliveryAwardOverflowMerges,
              familyCounts: {
                ...state.hole.deliveryFamilyCounts,
              },
              familyCaps: {
                ...DELIVERY_FAMILY_CAPS,
              },
              rule:
                "Link smart plays before the timer expires; the chain increases score but never changes survival difficulty. Simultaneous award cards play in order through a bounded five-card presentation queue, with excess cards merged visually while every scoring event remains in the ledger.",
            },
            closestJoeDistance: Number.isFinite(
              state.hole.closestJoeDistance,
            )
              ? Number(
                  state.hole.closestJoeDistance.toFixed(2),
                )
              : null,
          },
          result: state.hole.result,
          victoryPresentation:
            state.mode === "victory"
              ? {
                  route:
                    state.hole.escapeRoute,
                  generatedTableau:
                    state.hole.escapeRoute ===
                    "drain"
                      ? "rough-cut-drain-escape-tableau-v1.png"
                      : "rough-cut-shed-escape-tableau-v1.png",
                  loaded:
                    escapeTableauArt(
                      state.hole.escapeRoute ===
                        "drain",
                    ).complete,
                  scorecardTreatment:
                    "route-colored translucent after-action ledger over dedicated escape tableau",
                  ambientMotion:
                    state.reducedMotion
                      ? "static"
                      : "restrained camera drift and refuge glow",
                  fallback:
                    "existing course tableau while generated image loads",
                  courseEchoAdjudication:
                    courseEchoResultAdjudication(
                      state.hole.result,
                    ),
                  cleanBreakLedger:
                    state.hole.result
                      ? {
                          completed:
                            state.hole
                              .result
                              .signalBreakawaysCompleted,
                          count:
                            state.hole
                              .result
                              .signalBreakawayCount,
                          required:
                            state.hole
                              .result
                              .signalBreakawayRequired,
                          deliveryBonus:
                            state.hole
                              .result
                              .signalBreakawayBonus,
                          perfect:
                            state.hole
                              .result
                              .perfectSignalMask,
                          presentation:
                            "integrated_into_delivery_score_line",
                        }
                      : null,
                }
              : null,
          captureReview:
            state.hole.captureReview
              ? {
                  ...state.hole.captureReview,
                }
              : null,
          capturePresentation:
            state.mode === "defeat"
              ? {
                  generatedTableau:
                    "rough-cut-joe-capture-v1.png",
                  loaded:
                    defeatArt.complete,
                  hierarchy: [
                    "joe_capture",
                    "joe_dialogue",
                    "incident_review",
                    "selected_counterplan",
                    "result_actions",
                  ],
                  aftermath:
                    state.reducedMotion
                      ? "static_tableau_with_fixed_ground_haze"
                      : "restrained_tableau_breath_ground_haze_and_periodic_review_sweep",
                  interfaceProtection:
                    "aftermath_clipped_above_result_panel",
                  cleanBreakLedger:
                    cleanBreakDefeatPresentation(),
                  selectedAction:
                    resultActionPresentations(
                      "defeat",
                    )[state.resultIndex],
                }
              : null,
          keyCollected: state.hole.keyCollected,
          fieldChecks: {
            completed:
              completedNightOrderActionCount(),
            required:
              NIGHT_ORDER_ACTIONS.length,
            complete:
              nightOrderActionsComplete(),
            next:
              nextNightOrderAction()
                ? {
                    id:
                      nextNightOrderAction().id,
                    code:
                      nextNightOrderAction().code,
                    label:
                      nextNightOrderAction().shortLabel,
                    distance: Number(
                      worldDistance(
                        state.player,
                        nextNightOrderAction(),
                      ).toFixed(2),
                    ),
                  }
                : null,
            activeSignal:
              activeFieldActionSignal(),
            pressureTransition: {
              ...state.hole
                .fieldCommitmentPressure,
              pendingSeconds: Number(
                state.hole
                  .fieldCommitmentPressure
                  .pendingSeconds.toFixed(
                    3,
                  ),
              ),
              presentation:
                "safety_first_hysteresis_fast_escalation_slow_recovery_and_immediate_critical",
              gameplayEffect: "none",
            },
            interactionFocus: (() => {
              const focus =
                readyInteractionFocusPresentation();
              const advisory =
                footingHazardAdvisoryFocusPresentation(
                  Boolean(
                    state.hole
                      .environment
                      ?.footingHazard,
                  ),
                  activeInteractionPromptOwner(),
                  immediateNavigationMarkerOwner(),
                );
              return {
                active: focus.active,
                ownerTargetId:
                  focus.ownerTargetId,
                ownerLabel:
                  focus.ownerLabel,
                distantMarkerCardsDeferred:
                  focus.active,
                optionalFootingAdviceDeferred:
                  advisory.deferred,
                activeFootingHazardRetained:
                  advisory
                    .urgentLocalHazardRetained,
                physicalArtRetained:
                  focus
                    .physicalArtRetained,
                collisionTruthRetained:
                  focus
                    .collisionTruthRetained,
                courseMapRetained:
                  focus.courseMapRetained,
                gameplayEffect: "none",
                presentation:
                  "ready_action_owns_a_quiet_commitment_lane_while_world_and_urgent_route_truth_remain",
              };
            })(),
            signalBreakaway:
              activeFieldActionBreakaway(),
            holdPresentation:
              fieldBreakawayHoldPanelPresentation(
                activeFieldActionBreakaway(),
              ),
            mapHoldPresentation:
              fieldBreakawayMapHoldPresentation(
                activeFieldActionBreakaway(),
              ),
            signalBreakawayRecord: {
              attempts:
                state.hole
                  .fieldSignalBreakaway
                  .attempts,
              completed:
                state.hole
                  .fieldSignalBreakaway
                  .completed.slice(),
              lastOutcome:
                state.hole
                  .fieldSignalBreakaway
                  .lastOutcome,
              lastNavigationHandoff:
                state.hole
                  .fieldSignalBreakaway
                  .lastNavigationHandoff,
              activeReward:
                activeFieldSignalBreakawayRewardPresentation(),
              activeMissFeedback:
                state.hole
                  .fieldSignalBreakaway
                  .feedbackTimer > 0
                  ? {
                      ...state.hole
                        .fieldSignalBreakaway
                        .lastFeedback,
                      remainingSeconds:
                        Number(
                          state.hole
                            .fieldSignalBreakaway
                            .feedbackTimer.toFixed(
                              2,
                            ),
                        ),
                      deferredBy:
                        fieldSignalBreakawayMissDeferredBy(),
                      presentation:
                        "queued_beneath_immediate_survival_signals_then_resumes_in_the_existing_bottom_rail",
                    }
                  : null,
              lastFeedback:
                state.hole
                  .fieldSignalBreakaway
                  .lastFeedback,
              quietRequiredSeconds:
                FIELD_SIGNAL_QUIET_SECONDS,
              baseDeliveryBonus:
                FIELD_SIGNAL_BREAKAWAY_BONUS,
              liveHud:
                cleanBreakHudPresentation(),
            },
            searchHandoff:
              activeFieldActionSearch(),
            actions:
              NIGHT_ORDER_ACTIONS.map(
                (action) => ({
                  id: action.id,
                  code: action.code,
                  label:
                    action.shortLabel,
                  x: action.x,
                  y: action.y,
                  radius:
                    action.radius,
                  completed:
                    nightOrderActionCompleted(
                      action,
                    ),
                  distance: Number(
                    worldDistance(
                      state.player,
                      action,
                    ).toFixed(2),
                  ),
                  customArt:
                    "rough-cut-night-order-objectives-v1.png",
                  artCell:
                    NIGHT_ORDER_OBJECTIVE_CELLS[
                      action.cellIndex
                    ].id,
                  artReady:
                    nightOrderObjectiveArt.complete &&
                    nightOrderObjectiveArt.naturalWidth >
                      0,
                  noiseSeconds:
                    action.noiseSeconds,
                  soundCue:
                    action.soundCue,
                  barkContext:
                    action.barkContext,
                }),
              ),
            activation:
              state.hole.nightOrderActivation
                ? {
                    ...state.hole
                      .nightOrderActivation,
                    reducedMotion:
                      state.reducedMotion,
                  }
                : null,
            completionPresentation:
              "persistent_mint_ground_seal_and_check_with_short_station_activation_wave",
            completionRule:
              "complete_all_three_field_checks_then_file_at_an_unlocked_exit",
            routeShape:
              "east_west_east_zigzag_across_the_course",
          },
          maintenanceShed: {
            art:
              "rough-cut-maintenance-shed-v2.png",
            opacity: 1,
            solidDoorway: true,
            collisionBlockers: [
              "shed-left-wall",
              "shed-door",
              "shed-right-wall",
            ],
            behavior:
              "shed_art_remains_fully_opaque_during_collision_contact",
          },
          changeRequest: {
            collected:
              state.hole.changeRequestCollected,
            consumedByAppeal:
              state.hole.appealUsed,
            filesOnEscape:
              !state.hole.appealUsed,
            bonus: CHANGE_REQUEST_BONUS,
            distance:
              state.hole.appealUsed
                ? null
                : Math.round(
                    worldDistance(
                      state.player,
                      activeChangeRequest(),
                    ),
                  ),
            filedForThisOrder:
              state.career.filedChangeRequests.includes(
                activeRunVariant().id,
              ),
          },
          emergencyAppeal: {
            eligible:
              emergencyAppealState()
                .eligible,
            blockedReason:
              emergencyAppealState()
                .blockedReason,
            used: state.hole.appealUsed,
            oneUsePerRun: true,
            joeDistance: Number(
              emergencyAppealState()
                .joeDistance.toFixed(2),
            ),
            distanceWindow: {
              minimum:
                EMERGENCY_APPEAL_MIN_DISTANCE,
              maximum:
                EMERGENCY_APPEAL_MAX_DISTANCE,
            },
            reviewSeconds:
              EMERGENCY_APPEAL_REVIEW_SECONDS,
            reviewRemainingSeconds:
              Number(
                state.hole
                  .appealReviewTimer.toFixed(
                    2,
                  ),
              ),
            forfeitedBonus:
              state.hole.appealUsed
                ? CHANGE_REQUEST_BONUS
                : 0,
            activationDistance:
              state.hole
                .appealActivationDistance ===
              null
                ? null
                : Number(
                    state.hole
                      .appealActivationDistance.toFixed(
                        2,
                      ),
                  ),
            document:
              state.hole.appealDocument
                ? {
                    code:
                      state.hole
                        .appealDocument.code,
                    x: Number(
                      state.hole
                        .appealDocument.x.toFixed(
                          2,
                        ),
                    ),
                    y: Number(
                      state.hole
                        .appealDocument.y.toFixed(
                          2,
                        ),
                    ),
                  }
                : null,
            counterplay:
              "file Interact during a close chase to trade the unfiled-change escape bonus for a short mandatory Joe review; keep moving because point-blank contact still captures",
          },
          statusRequest: {
            code:
              state.hole.statusRequest.code,
            label:
              state.hole.statusRequest.label,
            request:
              state.hole.statusRequest.request,
            issued:
              state.hole.statusRequest.issued,
            active:
              state.hole.statusRequest.active,
            resolved:
              state.hole.statusRequest.resolved,
            outcome:
              state.hole.statusRequest.outcome,
            countdownSeconds: Number(
              state.hole.statusRequest.timer.toFixed(2),
            ),
            responseProgressPercent: Math.round(
              clamp(
                state.hole.statusRequest.responseProgress /
                  state.hole.statusRequest.responseDuration,
                0,
                1,
              ) * 100,
            ),
            responseSeconds:
              state.hole.statusRequest.responseDuration,
            responseCancels:
              state.hole.statusRequest.responseCancels,
            location:
              state.hole.statusRequest.location
                ? {
                    ...state.hole.statusRequest.location,
                  }
                : null,
            input:
              state.hole.statusRequest.active
                ? inputCopy(
                    `press ${keyboardBindingLabel("interact")}, then stay still`,
                    "press A and stay still",
                    "tap Use and stay still",
                  )
                : null,
            options: {
              acknowledge:
                "hold still for 1.15 seconds; earn a Delivery beat and share a rough location ping",
              ignore:
                "allow the deadline to expire; Joe escalates to a longer, more precise sector search",
            },
            investigation:
              activeStatusRequestSignal(),
            followUpSearch:
              activeStatusRequestSearch(),
            spatialConsequence:
              activeStatusRequestSpatialConsequence(),
            rearEdgeCue:
              statusRequestRearEdgeCuePresentation(),
            continuityRule:
              "the chosen rough-grid or escalated-sector consequence remains named through Joe's investigation and follow-up search",
            onePerRun: true,
          },
          readability: { ...gameplayReadability(), mapRoute: compactMapRoutePresentation(), nextAction: playerNextActionPresentation(), mapTools: state.hole.mapOpen?courseToolPresentation():[] },
          sprintReviews: {
            activation: "explicit_interact_only",
            reserveBalls: state.hole.reviewBallReserve || 0,
            cleared:
              state.hole.reviewsCleared.length,
            total:
              activeSprintReviews().length,
            filingReductionSeconds:
              Number(
                state.hole.filingReduction.toFixed(
                  2,
                ),
              ),
            reward:
              "one golf ball (reserved if full) plus shorter final filing",
            risk:
              "supply locker noise redirects Joe unless he is already chasing",
            gates:
              activeSprintReviews().map(
                (review) => ({
                  id: review.id,
                  code: review.code,
                  x: review.x,
                  y: review.y,
                  radius: review.radius,
                  cleared:
                    sprintReviewCleared(
                      review,
                    ),
                  distance:
                    Number(
                      worldDistance(
                        state.player,
                        review,
                      ).toFixed(2),
                    ),
                }),
              ),
          },
          drainUnlocked: state.hole.drainUnlocked,
          escapeRoute: state.hole.escapeRoute,
          golfBalls: state.hole.golfBalls,
          golfBallCapacity:
            golfBallCapacity(),
          ballsRecovered:
            state.hole.ballsRecovered,
          recoverableBalls:
            state.hole.recoverableBalls.map(
              (ball) => {
                const danger =
                  golfBallDangerState(ball);
                return {
                  id: ball.id,
                  x: Math.round(ball.x),
                  y: Math.round(ball.y),
                  distance: Math.round(
                    worldDistance(
                      state.player,
                      ball,
                    ),
                  ),
                  joeDistance: Math.round(
                    danger.joeDistance,
                  ),
                  dangerous:
                    danger.dangerous,
                  activeLure:
                    danger.activeLure,
                  wet: ball.wet,
                  surface:
                    ball.surface ||
                    (ball.wet
                      ? "wet"
                      : "fairway"),
                  surfaceLabel:
                    ball.surfaceLabel ||
                    (ball.wet
                      ? "SOAKED TURF"
                      : "FAIRWAY"),
                  rollDistance: Number(
                    (
                      ball.rollDistance || 0
                    ).toFixed(2),
                  ),
                  outcome:
                    ball.outcomeLabel ||
                    null,
                  lure:
                    ball.lureLabel ||
                    null,
                  lureMultiplier: Number(
                    (
                      ball.lureMultiplier || 1
                    ).toFixed(2),
                  ),
                  impactSurface:
                    ball.impactSurface ||
                    ball.surface ||
                    null,
                  surfaces:
                    ball.surfaceSequence ||
                    [
                      ball.surface ||
                        "fairway",
                    ],
                  impact: ball.impact
                    ? {
                        x: Math.round(
                          ball.impact.x,
                        ),
                        y: Math.round(
                          ball.impact.y,
                        ),
                      }
                    : null,
                  blockedBy:
                    ball.blockedBy || null,
                  soundResponse: ball.soundResponse || null,
                  practiceHit:
                    ball.practiceHit === true,
                  shotCraft:
                    ball.shotCraft
                      ? {
                          ...ball.shotCraft,
                        }
                      : null,
                  shotCraftPreview:
                    ball.shotCraftPreview
                      ? {
                          ...ball.shotCraftPreview,
                        }
                      : null,
                  ageSeconds: Number(
                    (
                      state.hole.elapsed -
                      ball.landedAt
                    ).toFixed(2),
                  ),
                  interactionRadius:
                    BALL_RECOVERY_RADIUS,
                };
              },
            ),
          ballThrowsUsed: state.hole.ballThrowsUsed,
          shotCraft: {
            count:
              state.hole.shotCraftEvents
                .length,
            runCap:
              DELIVERY_FAMILY_CAPS
                .shotcraft,
            priority: [
              "pressure",
              "bank",
              "lieSwitch",
            ],
            thresholds: {
              pressureJoeDistance: {
                min:
                  SHOT_CRAFT_PRESSURE_MIN_DISTANCE,
                max:
                  SHOT_CRAFT_PRESSURE_MAX_DISTANCE,
                requiresJoeMode:
                  "chase",
              },
              bankMinRoll:
                SHOT_CRAFT_BANK_MIN_ROLL,
              lieSwitchMinRoll:
                SHOT_CRAFT_LIE_SWITCH_MIN_ROLL,
            },
            counts: {
              ...state.hole
                .shotCraftCounts,
            },
            events:
              state.hole.shotCraftEvents.map(
                (event) => ({
                  ...event,
                }),
              ),
            newDiscoveriesThisRun:
              state.hole.shotCraftEvents
                .filter(
                  (event) =>
                    event.newDiscovery,
                )
                .map(
                  (event) =>
                    event.id,
                ),
            persistentBook: {
              discovered:
                state.career.shotCraftBook.slice(),
              progress:
                state.career.shotCraftBook.length,
              available:
                SHOT_CRAFT_BOOK.length,
              complete:
                shotCraftBookComplete(),
            },
            practiceAwards: false,
            scoringEffect:
              "Delivery chain only; Joe diversion timing and lure strength are unchanged.",
          },
          practiceDrill: {
            active:
              practiceDrillActive(),
            completed:
              state.hole.practiceDrill
                .completed,
            reclaimed:
              state.hole.practiceDrill
                .reclaimed,
            stage:
              state.hole.practiceDrill
                .stage,
            target: {
              x:
                state.hole.practiceDrill
                  .target.x,
              y:
                state.hole.practiceDrill
                  .target.y,
              radius:
                state.hole.practiceDrill
                  .target.radius,
              distance: Number(
                worldDistance(
                  state.player,
                  state.hole.practiceDrill
                    .target,
                ).toFixed(2),
              ),
            },
            attempts:
              state.hole.practiceDrill
                .attempts,
            misses:
              state.hole.practiceDrill
                .misses,
            landedBallId:
              state.hole.practiceDrill
                .landedBallId,
            lastCorrection:
              state.hole.practiceDrill
                .lastCorrection,
            lastMissDistance:
              state.hole.practiceDrill
                .lastMissDistance,
            optional: true,
            skipRule:
              `Move beyond ${TEE_PRACTICE_EXIT_Y}m or start a quick rematch.`,
            lesson:
              "Aim, land inside the bell ring, observe Joe investigate, then reclaim the marked ball when safe.",
          },
          golfShot: {
            aiming: state.hole.ballAim.active,
            source: state.hole.ballAim.source,
            power: Number(
              state.hole.ballAim.power.toFixed(2),
            ),
            angleRadians: Number(
              state.hole.ballAim.angle.toFixed(2),
            ),
            target: state.hole.ballAim.target
              ? {
                  x: Math.round(
                    state.hole.ballAim.target.x,
                  ),
                  y: Math.round(
                    state.hole.ballAim.target.y,
                  ),
                  distance: Math.round(
                    worldDistance(
                      state.player,
                      state.hole.ballAim.target,
                    ),
                  ),
                }
              : null,
            preview:
              state.hole.ballAim.preview
                ? {
                    impact: {
                      x: Math.round(
                        state.hole.ballAim
                          .preview.impact.x,
                      ),
                      y: Math.round(
                        state.hole.ballAim
                          .preview.impact.y,
                      ),
                    },
                    rest: {
                      x: Math.round(
                        state.hole.ballAim
                          .preview.target.x,
                      ),
                      y: Math.round(
                        state.hole.ballAim
                          .preview.target.y,
                      ),
                    },
                    impactSurface:
                      state.hole.ballAim
                        .preview.initialSurface
                        .id,
                    restSurface:
                      state.hole.ballAim
                        .preview.finalSurface
                        .id,
                    outcome:
                      state.hole.ballAim
                        .preview.outcomeLabel,
                    lure:
                      state.hole.ballAim
                        .preview.lureLabel,
                    lureMultiplier: Number(
                      state.hole.ballAim
                        .preview.lureMultiplier.toFixed(
                          2,
                        ),
                    ),
                    rollDistance: Number(
                      state.hole.ballAim
                        .preview.distance.toFixed(
                          2,
                        ),
                    ),
                    blockedBy:
                      state.hole.ballAim
                        .preview.blockedBy?.id ||
                      state.hole.ballAim
                        .preview.boundary ||
                      null,
                    shotCraft:
                      state.hole.ballAim
                        .craftPreview
                        ? {
                            ...state.hole
                              .ballAim
                              .craftPreview,
                          }
                        : null,
                  }
                : null,
            flight: state.hole.ballFlight
              ? {
                  target: {
                    x: Math.round(
                      state.hole.ballFlight.target.x,
                    ),
                    y: Math.round(
                      state.hole.ballFlight.target.y,
                    ),
                  },
                  progress: Number(
                    (
                      state.hole.ballFlight.elapsed /
                      state.hole.ballFlight.duration
                    ).toFixed(2),
                  ),
                  plannedImpact: {
                    x: Math.round(
                      state.hole.ballFlight
                        .shotPlan.impact.x,
                    ),
                    y: Math.round(
                      state.hole.ballFlight
                        .shotPlan.impact.y,
                    ),
                  },
                  plannedRest: {
                    x: Math.round(
                      state.hole.ballFlight
                        .shotPlan.target.x,
                    ),
                    y: Math.round(
                      state.hole.ballFlight
                        .shotPlan.target.y,
                    ),
                  },
                  shotCraftPreview:
                    state.hole.ballFlight
                      .shotCraftPreview
                      ? {
                          ...state.hole
                            .ballFlight
                            .shotCraftPreview,
                        }
                      : null,
                }
              : null,
            roll: state.hole.ballRoll
              ? {
                  impact: {
                    x: Math.round(
                      state.hole.ballRoll.start.x,
                    ),
                    y: Math.round(
                      state.hole.ballRoll.start.y,
                    ),
                  },
                  rest: {
                    x: Math.round(
                      state.hole.ballRoll.target.x,
                    ),
                    y: Math.round(
                      state.hole.ballRoll.target.y,
                    ),
                  },
                  progress: Number(
                    (
                      state.hole.ballRoll.elapsed /
                      state.hole.ballRoll.duration
                    ).toFixed(2),
                  ),
                  distance: Number(
                    state.hole.ballRoll.distance.toFixed(
                      2,
                    ),
                  ),
                  outcome:
                    state.hole.ballRoll.outcomeLabel,
                  lure:
                    state.hole.ballRoll.lureLabel,
                  lureMultiplier: Number(
                    state.hole.ballRoll.lureMultiplier.toFixed(
                      2,
                    ),
                  ),
                  impactSurface:
                    state.hole.ballRoll
                      .initialSurface.id,
                  restSurface:
                    state.hole.ballRoll
                      .finalSurface.id,
                  surfaces:
                    state.hole.ballRoll
                      .surfaceSequence,
                  blockedBy:
                    state.hole.ballRoll
                      .blockedBy?.id ||
                    state.hole.ballRoll.boundary ||
                    null,
                  reducedMotionBounce:
                    state.reducedMotion
                      ? "suppressed"
                      : "damped",
                  shotCraftPreview:
                    state.hole.ballRoll
                      .shotCraftPreviewAtCommit
                      ? {
                          ...state.hole
                            .ballRoll
                            .shotCraftPreviewAtCommit,
                        }
                      : null,
                }
              : null,
            movingObjectArt: {
              source:
                "rough-cut-moving-golf-ball-atlas-v1.png",
              generated: true,
              artReady:
                movingGolfBallArt.complete &&
                movingGolfBallArt.naturalWidth > 0,
              variants:
                MOVING_GOLF_BALL_ART_CELLS.map(
                  (cell) => cell.id,
                ),
              activeVariant:
                state.hole.ballRoll
                  ? movingGolfBallVariantForSurface(
                      state.hole.ballRoll
                        .finalSurface.id,
                    )
                  : state.hole.ballFlight
                    ? "pristine_flight"
                    : null,
              lifecycle: [
                "flight",
                "bounce_and_roll",
                "generated_landed_recovery_prop",
              ],
              runtimeLayers: [
                "trajectory",
                "target_shadow",
                "rest_ring",
                "surface_tint",
              ],
              reducedMotion:
                state.reducedMotion
                  ? "static_sprite_orientation_without_spin"
                  : "distance_driven_sprite_rotation",
            },
            distractionTarget:
              state.hole.distraction
                ? {
                    x: Math.round(
                      state.hole.distraction.x,
                    ),
                    y: Math.round(
                      state.hole.distraction.y,
                    ),
                  }
                : null,
          },
          distractionSecondsRemaining: Number(
            state.hole.distractionTimer.toFixed(2),
          ),
          crosswind: {
            phase:
              state.hole.crosswind.phase,
            secondsRemaining: Number(
              state.hole.crosswind.timer.toFixed(2),
            ),
            presentationSecondsRemaining:
              Number(
                state.hole.crosswind
                  .presentationTimer.toFixed(
                    2,
                  ),
              ),
            direction:
              crosswindDirectionLabel().toLowerCase(),
            strength: Number(
              crosswindStrength().toFixed(2),
            ),
            masksFootsteps:
              crosswindMasksFootsteps(
                state.hole.environment ||
                  getPlayerEnvironmentState(),
              ),
            noiseMultiplier:
              CROSSWIND_NOISE_MULTIPLIER,
            sandException: true,
            pursuitException: true,
            sightlinesRemainActive: true,
            turfTracksRemainActive: true,
            currentTraverseMeters: Number(
              state.hole.crosswind.currentDistance.toFixed(2),
            ),
            traverseTargetMeters:
              CROSSWIND_RUN_DISTANCE,
            windRuns:
              state.hole.crosswind.windRuns,
            scoredWindRunCap:
              DELIVERY_FAMILY_CAPS.weather,
            maskedSeconds: Number(
              state.hole.crosswind.maskedSeconds.toFixed(2),
            ),
            maskedDistance: Number(
              state.hole.crosswind.totalMaskedDistance.toFixed(2),
            ),
            eventCount:
              state.hole.crosswind.eventCount,
            lastOutcome:
              state.hole.crosswind.lastOutcome,
            rule:
              "After a readable warning, a 4.4-second gust reduces non-sand movement noise to 42%; cross 30 meters before it fades for a capped Weather-family Delivery beat. Joe can still see movement and later inspect tracks, while active pursuit receives no masking.",
          },
          sprinklers: {
            used: state.hole.sprinklerUsed,
            soakSecondsRemaining: Number(
              state.hole.sprinklerSoakTimer.toFixed(2),
            ),
            durationSeconds:
              SPRINKLER_SOAK_SECONDS,
            mowerSpeedMultiplier:
              WET_MOWER_SPEED_MULTIPLIER,
            activeZones:
              state.hole.sprinklerSoakTimer > 0
                ? SPRINKLER_SOAK_ZONES.map(
                    (zone) => ({
                      id: zone.id,
                      x: zone.x,
                      y: zone.y,
                      radius: zone.radius,
                    }),
                  )
                : [],
            joeBogEntries:
              state.hole.wetTrapCount,
            joeBogSeconds: Number(
              state.hole.wetTrapSeconds.toFixed(2),
            ),
          },
          bunkers: {
            playerInSand:
              Boolean(
                (
                  state.hole.environment ||
                  getPlayerEnvironmentState()
                ).sand,
              ),
            activeZone:
              (
                state.hole.environment ||
                getPlayerEnvironmentState()
              ).sand
                ? (
                    state.hole.environment ||
                    getPlayerEnvironmentState()
                  ).sandZone?.id ||
                  null
                : null,
            nearestZone:
              (
                state.hole.environment ||
                getPlayerEnvironmentState()
              ).sandZone?.id ||
              null,
            playerSpeedMultiplier:
              SAND_PLAYER_SPEED_MULTIPLIER,
            mowerSpeedMultiplier:
              SAND_MOWER_SPEED_MULTIPLIER,
            trapBonusEach:
              BUNKER_TRAP_BONUS,
            trapBonusCap: 2,
            zoneEntries:
              state.hole.sandZoneEntries,
            playerSeconds: Number(
              state.hole.sandSeconds.toFixed(
                2,
              ),
            ),
            tracksCreated:
              state.hole.sandTrackCount,
            joeTrapEntries:
              state.hole.sandTrapCount,
            joeTrapSeconds: Number(
              state.hole.sandTrapSeconds.toFixed(
                2,
              ),
            ),
          },
          footingHazards: {
            activeZone:
              state.hole.environment
                ?.footingHazard
                ? state.hole.environment
                    .footingHazardZone
                    ?.id || null
                : null,
            entries:
              state.hole
                .footingHazardEntries,
            seconds: Number(
              state.hole
                .footingHazardSeconds.toFixed(
                  2,
                ),
            ),
            recovery: {
              active:
                state.hole
                  .footingRecoveryTimer > 0,
              remainingSeconds: Number(
                state.hole
                  .footingRecoveryTimer.toFixed(
                    2,
                  ),
              ),
              clearedZone:
                state.hole
                  .footingRecoveryZoneId,
              material:
                state.hole
                  .footingRecoveryKind,
              movementSpeedMultiplier:
                state.hole
                  .footingRecoveryTimer > 0
                  ? 1
                  : null,
              presentation:
                state.hole
                  .footingRecoveryTimer > 0
                  ? "stale_drag_copy_replaced_by_brief_full_pace_handoff"
                  : null,
            },
            guidance:
              footingHazardGuidanceForText(),
            entrySignal:
              footingHazardEntrySignalState(),
            zones:
              FOOTING_HAZARD_ZONES.map(
                (zone) => ({
                  id: zone.id,
                  name: zone.name,
                  kind: zone.kind,
                  x: zone.x,
                  y: zone.y,
                  radiusX:
                    zone.radiusX,
                  radiusY:
                    zone.radiusY,
                  speedMultiplier:
                    zone.speedMultiplier,
                  noiseFloor:
                    zone.noiseFloor,
                  avoidable: true,
                }),
              ),
            decision:
              "cross_and_accept_drag_and_noise_or_route_around_or_wait_for_joe_to_turn",
          },
          noise: Number(state.hole.noise.toFixed(2)),
          noiseHazards: {
            total:
              COURSE_NOISE_HAZARDS.length,
            triggered:
              state.hole
                .noiseHazardsTriggered,
            steppedOn:
              state.hole
                .noiseHazardsStepped,
            remoteTriggers:
              state.hole
                .noiseHazardsTriggeredByBall,
            nearby:
              nearbyNoiseHazardsForText(),
            active:
              state.hole
                .activeNoiseHazard
                ? {
                    id: state.hole
                      .activeNoiseHazard
                      .id,
                    label: state.hole
                      .activeNoiseHazard
                      .label,
                    x: state.hole
                      .activeNoiseHazard
                      .x,
                    y: state.hole
                      .activeNoiseHazard
                      .y,
                    source: state.hole
                      .activeNoiseHazard
                      .source,
                    reception: state.hole.activeNoiseHazard.reception,
                    diverted: state.hole.activeNoiseHazard.diverted,
                    intensity: Number(
                      state.hole
                        .activeNoiseHazard
                        .intensity.toFixed(2),
                    ),
                    timer: Number(
                      state.hole
                        .activeNoiseHazard
                        .timer.toFixed(2),
                    ),
                    duration: Number(
                      state.hole
                        .activeNoiseHazard
                        .duration.toFixed(2),
                    ),
                  }
                : null,
          behavior:
            "a one-time player-only proximity rustle precedes contact; entering a marked radius triggers a spatial noise, crouching softens it, and golf-ball impacts can activate it remotely",
          },
          turf: {
            mowedMarks:
              state.hole.turfMarks.filter(
                (mark) => mark.kind === "mowed",
              ).length,
            livingRoadmap: {
              totalCutMeters: Number(
                state.hole.livingRoadmap
                  .totalCutMeters.toFixed(1),
              ),
              activeLaneMeters: Number(
                state.hole.livingRoadmap
                  .activeLaneMeters.toFixed(1),
              ),
              longestLaneMeters: Number(
                state.hole.livingRoadmap
                  .longestLaneMeters.toFixed(1),
              ),
              laneCount:
                state.hole.livingRoadmap
                  .laneId,
              sectionsPublished:
                state.hole.livingRoadmap
                  .sectionsPublished,
              sectionMeters:
                LIVING_ROADMAP_SECTION_METERS,
              playerOnCut:
                state.hole.livingRoadmap
                  .playerOnCut,
              playerEntries:
                state.hole.livingRoadmap
                  .playerEntries,
              playerSpeedMultiplier:
                LIVING_ROADMAP_SPEED_MULTIPLIER,
              traversalTradeoff:
                "cut lanes are 8% faster and quieter but remove rough concealment",
              persistence:
                "Joe's bounded cut network remains for the run and visibly rewrites rough traversal",
              mapPresentation:
                "continuous freshness-colored cut segments with latest-direction arrow",
            },
            freshTracks:
              state.hole.turfMarks.filter(
                (mark) => mark.kind === "track",
              ).length,
            divots:
              state.hole.turfMarks.filter(
                (mark) => mark.kind === "divot",
              ).length,
            tracksCreated:
              state.hole.tracksCreated,
            wetTracks:
              state.hole.wetTrackCount,
            sandTracks:
              state.hole.sandTrackCount,
            tracksDiscovered:
              state.hole.tracksDiscovered,
            footfallResponse: {
              alive:
                state.hole
                  .groundResponses.length,
              cap:
                MAX_PLAYER_GROUND_RESPONSES,
              totalSteps:
                state.hole
                  .playerStepSerial,
              currentSurface:
                (
                  state.hole
                    .groundResponses[
                    state.hole
                      .groundResponses
                      .length - 1
                  ]
                )?.kind || null,
              layers: [
                "ground_compression",
                "surface_specific_debris",
                "dew_or_water_displacement",
              ],
              surfaceVariants: [
                "fairway",
                "rough",
                "wet",
                "sand",
                "footing_thatch",
                "footing_mud",
                "footing_roots",
              ],
              motion:
                state.reducedMotion
                  ? "static_imprint_fade"
                  : "projected_footfall_burst",
            },
            trailInvestigation: {
              chain:
                state.hole.trailChain,
              chainSecondsRemaining:
                Number(
                  state.hole
                    .trailChainTimer.toFixed(
                      2,
                    ),
                ),
              discoveryCooldownSeconds:
                Number(
                  state.hole
                    .trailDiscoveryCooldown.toFixed(
                      2,
                    ),
                ),
              approachingEvidence:
                Boolean(
                  state.hole
                    .trailTarget &&
                  state.hole
                    .trailApproachTimer >
                    0,
                ),
              target:
                state.hole.trailTarget
                  ? {
                      markId:
                        state.hole
                          .trailTarget
                          .markId,
                      x: Number(
                        state.hole
                          .trailTarget.x.toFixed(
                            1,
                          ),
                      ),
                      y: Number(
                        state.hole
                          .trailTarget.y.toFixed(
                            1,
                          ),
                      ),
                    }
                  : null,
              successfulBreaks:
                state.hole.trailBreaks,
              bestBrokenChain:
                state.hole.bestTrailBreak,
              coldWindowSeconds:
                Number(
                  state.hole
                    .trailColdTimer.toFixed(
                      2,
                    ),
                ),
              breakThreshold:
                TRAIL_BREAK_MIN_CHAIN,
              deliveryBonus:
                TRAIL_BREAK_BONUS,
              deliveryFamilyCap:
                DELIVERY_FAMILY_CAPS
                  .evidence,
              rule:
                "Joe checks one physical print at a time; breaking a chain of three or more outside active pursuit grants a capped Evidence Denied recovery beat.",
            },
            recentJoeCut:
              (
                state.hole.environment ||
                getPlayerEnvironmentState()
              ).recentJoeCut
                ? {
                    distance: Number(
                      (
                        state.hole
                          .environment ||
                        getPlayerEnvironmentState()
                      ).recentJoeCutDistance.toFixed(
                        2,
                      ),
                    ),
                    ageSeconds: Number(
                      (
                        state.hole
                          .environment ||
                        getPlayerEnvironmentState()
                      ).recentJoeCut.age.toFixed(
                        2,
                      ),
                    ),
                    freshness:
                      joeCutFreshness(
                        (
                          state.hole
                            .environment ||
                          getPlayerEnvironmentState()
                        ).recentJoeCut,
                      ),
                    headingRadians: Number(
                      (
                        state.hole
                          .environment ||
                        getPlayerEnvironmentState()
                      ).recentJoeCut.heading.toFixed(
                        3,
                      ),
                    ),
                    visibleInListeningFocus:
                      state.hole.focus,
                    maxAgeSeconds:
                      JOE_CUT_CLUE_MAX_AGE,
                    maxDistance:
                      JOE_CUT_CLUE_MAX_DISTANCE,
                  }
                : null,
            cutTrace: {
              scanSeconds:
                CUT_TRACE_SCAN_SECONDS,
              scanProgress: Number(
                clamp(
                  state.hole
                    .cutTraceProgress /
                    CUT_TRACE_SCAN_SECONDS,
                  0,
                  1,
                ).toFixed(2),
              ),
              presentationSecondsRemaining:
                Number(
                  state.hole
                    .cutTracePresentationTimer.toFixed(
                      2,
                    ),
                ),
              candidateMarkId:
                state.hole
                  .cutTraceCandidateId,
              locks:
                state.hole
                  .cutTraceLocks,
              loggedMarks:
                state.hole
                  .cutTraceLoggedIds
                  .length,
              counterRoutes:
                state.hole
                  .counterRoutes,
              quietLaneSeconds:
                Number(
                  state.hole
                    .counterRouteQuietTimer.toFixed(
                      2,
                    ),
                ),
              memory:
                state.hole
                    .cutTraceMemory
                  ? {
                      markId:
                        state.hole
                          .cutTraceMemory
                          .markId,
                      secondsRemaining:
                        Number(
                          state.hole
                            .cutTraceMemory
                            .timer.toFixed(
                              2,
                            ),
                        ),
                      durationSeconds:
                        state.hole
                          .cutTraceMemory
                          .duration,
                      freshness:
                        state.hole
                          .cutTraceMemory
                          .freshness,
                      headingRadians:
                        Number(
                          state.hole
                            .cutTraceMemory
                            .heading.toFixed(
                              3,
                            ),
                        ),
                      counterDistance:
                        Number(
                          state.hole
                            .cutTraceMemory
                            .counterDistance.toFixed(
                              2,
                            ),
                        ),
                      counterAlignment:
                        Number(
                          state.hole
                            .cutTraceMemory
                            .counterAlignment.toFixed(
                              2,
                            ),
                        ),
                      resolved:
                        state.hole
                          .cutTraceMemory
                          .resolved,
                      visibleAfterFocus:
                        !state.hole
                          .focus,
                    }
                  : null,
              rule:
                "Hold Listening Focus continuously on an unlogged recent cut, then travel 12m at least 62% against Joe's historical heading before memory expires to earn a brief Quiet Lane; each cut can be logged once.",
            },
            nearestTrack:
              (state.hole.environment ||
                getPlayerEnvironmentState())
                .nearestTrack
                ? {
                    distance: Number(
                      (
                        state.hole.environment ||
                        getPlayerEnvironmentState()
                      ).nearestTrackDistance.toFixed(2),
                    ),
                    discovered:
                      (
                        state.hole.environment ||
                        getPlayerEnvironmentState()
                      ).nearestTrack.discovered,
                    ageSeconds: Number(
                      (
                        state.hole.environment ||
                        getPlayerEnvironmentState()
                      ).nearestTrack.age.toFixed(2),
                    ),
                    durationSeconds: Number(
                      (
                        state.hole.environment ||
                        getPlayerEnvironmentState()
                      ).nearestTrack.duration.toFixed(2),
                    ),
                    strength: Number(
                      (
                        state.hole.environment ||
                        getPlayerEnvironmentState()
                      ).nearestTrack.strength.toFixed(2),
                    ),
                    wet:
                      (
                        state.hole.environment ||
                        getPlayerEnvironmentState()
                      ).nearestTrack.wet,
                    sand:
                      (
                        state.hole.environment ||
                        getPlayerEnvironmentState()
                      ).nearestTrack.sand,
                  }
                : null,
          },
          detection: {
            attention: Number(
              state.hole.detection.toFixed(2),
            ),
            source: state.hole.detectionSource,
            warning: state.hole.detectionWarning,
            playerAudible: state.hole.playerAudible,
            movementReception: state.hole.movementHearing||null,
            visibilityRange: Number(
              state.hole.visibilityRange.toFixed(2),
            ),
            hearingRange: Number(
              state.hole.hearingRange.toFixed(2),
            ),
          },
          stealthManeuver: {
            id: "blindside_transfer",
            ready:
              !state.hole
                .blindsideTransfer &&
              blindsideWindowEligible(
                blindsideShelterState(
                  state.hole
                    .environment ||
                    getPlayerEnvironmentState(),
                ),
              ),
            completed:
              state.hole
                .blindsideTransfers,
            cooldownSeconds:
              Number(
                state.hole
                  .blindsideTransferCooldown.toFixed(
                    2,
                  ),
              ),
            currentShelter:
              blindsideShelterState(
                state.hole
                  .environment ||
                  getPlayerEnvironmentState(),
              ).id,
            laneStatus:
              state.hole
                .blindsideTransfer
                ? "active"
                : state.hole
                    .blindsidePreview
                    ?.options?.length >
                    0
                  ? "preview"
                  : "none",
            coverLanes:
              (
                state.hole
                  .blindsideTransfer
                  ?.destinations ||
                state.hole
                  .blindsidePreview
                  ?.options ||
                []
              ).map(
                (
                  option,
                  index,
                ) => ({
                  priority:
                    index === 0
                      ? "primary"
                      : "alternate",
                  id: option.id,
                  label:
                    option.label,
                  kind:
                    option.kind ||
                    "hard_cover",
                  requiresCrouch:
                    Boolean(
                      option.requiresCrouch,
                    ),
                  completionRequirement:
                    option.requiresCrouch
                      ? "hold_crouch_in_effective_rough_until_concealment_reaches_0.56"
                      : "enter_line_of_sight_blocking_hard_cover",
                  x: Number(
                    option.x.toFixed(
                      2,
                    ),
                  ),
                  y: Number(
                    option.y.toFixed(
                      2,
                    ),
                  ),
                  distance: Number(
                    (
                      option.remainingDistance ??
                      option.distance
                    ).toFixed(2),
                  ),
                  visual:
                    "mint_world_ring_and_map_diamond",
                }),
              ),
            active:
              state.hole
                .blindsideTransfer
                ? {
                    secondsRemaining:
                      Number(
                        state.hole
                          .blindsideTransfer
                          .timer.toFixed(
                            2,
                          ),
                      ),
                    distance:
                      Number(
                        state.hole
                          .blindsideTransfer
                          .distance.toFixed(
                            2,
                          ),
                      ),
                    requiredDistance:
                      BLINDSIDE_TRANSFER_DISTANCE,
                    startShelter:
                      state.hole
                        .blindsideTransfer
                        .startShelterId,
                    joeFacingAlignment:
                      Number(
                        state.hole
                          .blindsideTransfer
                          .joeAlignment.toFixed(
                            2,
                          ),
                      ),
                    joeDistance:
                      Number(
                        state.hole
                          .blindsideTransfer
                          .joeDistance.toFixed(
                            2,
                          ),
                      ),
                    guidedCoverLanes:
                      state.hole
                        .blindsideTransfer
                        .destinations
                        .length,
                    primaryLaneKind:
                      state.hole
                        .blindsideTransfer
                        .destinations?.[0]
                        ?.kind ||
                      "hard_cover",
                    primaryRequiresCrouch:
                      Boolean(
                        state.hole
                          .blindsideTransfer
                          .destinations?.[0]
                          ?.requiresCrouch,
                      ),
                    concealment:
                      Number(
                        state.hole
                          .concealment.toFixed(
                            2,
                          ),
                      ),
                  }
                : null,
            deliveryBonus:
              BLINDSIDE_TRANSFER_BONUS,
            deliveryFamilyCap:
              DELIVERY_FAMILY_CAPS
                .maneuver,
            rule:
              "When Joe moves away, mint lanes preview safe destinations. Leave shelter, travel 14m, and enter different shelter within 5.5 seconds without triggering pursuit; rough lanes require crouching until concealment reaches 0.56.",
          },
          nerveHold: {
            id: "hold_your_nerve",
            armed:
              state.hole
                .nerveHold.armed,
            active:
              state.hole
                .nerveHold.active,
            progressPercent:
              Number(
                clamp(
                  state.hole
                    .nerveHold.progress /
                    NERVE_HOLD_SECONDS,
                  0,
                  1,
                ).toFixed(2),
              ),
            requiredSeconds:
              NERVE_HOLD_SECONDS,
            completions:
              state.hole
                .nerveHold.completions,
            runCap:
              DELIVERY_FAMILY_CAPS
                .nerve,
            cooldownSeconds:
              Number(
                state.hole
                  .nerveHold.cooldown.toFixed(
                    2,
                  ),
              ),
            interruptionGraceSeconds:
              NERVE_HOLD_GRACE_SECONDS,
            graceRemainingSeconds:
              Number(
                state.hole
                  .nerveHold.graceRemaining.toFixed(
                    2,
                  ),
              ),
            interruption:
              state.hole
                .nerveHold.interruption,
            exitWindowSeconds:
              Number(
                state.hole
                  .nerveHold.exitWindow.toFixed(
                    2,
                  ),
              ),
            exitLaneReady:
              Boolean(
                state.hole
                  .nerveHold.exitWindow > 0 &&
                state.hole
                  .blindsidePreview
                  ?.options?.length > 0,
              ),
            exitWindowPurpose:
              "temporarily_allow_mint_blindside_guidance_during_delivery_feedback_when_joe_is_moving_away_or_laterally",
            lastZone:
              state.hole
                .nerveHold.lastZone,
            joeDistance:
              state.hole
                .nerveHold.joeDistance,
            distanceWindow: {
              minimum:
                NERVE_HOLD_MIN_JOE_DISTANCE,
              maximum:
                NERVE_HOLD_MAX_JOE_DISTANCE,
            },
            blockedReason:
              state.hole
                .nerveHold.blockedReason,
            input:
              inputCopy(
                `${keyboardBindingLabel("crouch")} + ${keyboardBindingLabel("focus")}`,
                "LB + LT",
                "CROUCH + LISTEN",
              ),
            deliveryBonus:
              NERVE_HOLD_BONUS,
            rule:
              "While concealed in deep rough and Joe is searching 11-42m away without line of sight, stay still and hold crouch plus Listening Focus for 1.65 seconds. Brief sightline or range flicker freezes progress for up to 0.24 seconds; movement or sustained exposure resets it. Completion opens 4.4 seconds of mint Blindside guidance during reward feedback when Joe is moving away or laterally, without changing detection or movement. Each zone can score once, with two Nerve-family awards per run.",
          },
          cadenceRead: {
            id: "mower_cadence",
            armed:
              state.hole
                .cadenceRead.armed,
            active:
              state.hole
                .cadenceRead.active,
            progressPercent:
              Number(
                clamp(
                  state.hole
                    .cadenceRead.progress /
                    CADENCE_READ_SECONDS,
                  0,
                  1,
                ).toFixed(2),
              ),
            requiredSeconds:
              CADENCE_READ_SECONDS,
            completions:
              state.hole
                .cadenceRead.completions,
            runCap:
              DELIVERY_FAMILY_CAPS
                .cadence,
            cooldownSeconds:
              Number(
                state.hole
                  .cadenceRead.cooldown.toFixed(
                    2,
                  ),
              ),
            lastZone:
              state.hole
                .cadenceRead.lastZone,
            joeDistance:
              state.hole
                .cadenceRead.joeDistance,
            distanceWindow: {
              minimum:
                CADENCE_READ_MIN_JOE_DISTANCE,
              maximum:
                CADENCE_READ_MAX_JOE_DISTANCE,
            },
            blockedReason:
              state.hole
                .cadenceRead.blockedReason,
            forecast:
              state.hole
                .cadenceRead.forecast
                ? {
                    targetIndex:
                      state.hole
                        .cadenceRead
                        .forecast
                        .targetIndex,
                    target: {
                      x: Number(
                        state.hole
                          .cadenceRead
                          .forecast
                          .target.x.toFixed(
                            2,
                          ),
                      ),
                      y: Number(
                        state.hole
                          .cadenceRead
                          .forecast
                          .target.y.toFixed(
                            2,
                          ),
                      ),
                    },
                    targetZone:
                      state.hole
                        .cadenceRead
                        .forecast.zone,
                    secondsRemaining:
                      Number(
                        state.hole
                          .cadenceRead
                          .forecast.timer.toFixed(
                            2,
                          ),
                      ),
                    durationSeconds:
                      state.hole
                        .cadenceRead
                        .forecast.duration,
                    path:
                      state.hole
                        .cadenceRead
                        .forecast.path.map(
                          (point) => ({
                            x: Number(
                              point.x.toFixed(
                                2,
                              ),
                            ),
                            y: Number(
                              point.y.toFixed(
                                2,
                              ),
                            ),
                          }),
                        ),
                    revocation:
                      "expires_or_joe_leaves_patrol",
                  }
                : null,
            input:
              inputCopy(
                `${keyboardBindingLabel("crouch")} + ${keyboardBindingLabel("focus")}`,
                "LB + LT",
                "CROUCH + LISTEN",
              ),
            deliveryBonus:
              CADENCE_READ_BONUS,
            deliveryFamilyCap:
              DELIVERY_FAMILY_CAPS
                .cadence,
            gameplayEffect:
              "information_only",
            rule:
              "While concealed and Joe patrols 34-118m away, stay crouched and still with Listening Focus for 1.25 seconds. Success snapshots Joe's immediate collision-aware patrol path for seven seconds in the world and map; movement, detection, speed, and pathing are unchanged. Each zone can score once, with three Cadence-family awards per run.",
          },
          suspense: {
            blackoutSeconds: Number(
              state.hole.blackoutTimer.toFixed(2),
            ),
            dreadSeconds: Number(
              state.hole.dreadTimer.toFixed(2),
            ),
            floodlightPower: Number(
              floodlightPower().toFixed(2),
            ),
            director: {
              accentCooldown: Number(state.hole.tensionDirector.accentCooldown.toFixed(2)),
              lastAccent: state.hole.tensionDirector.lastAccent,
              encounterActive: state.hole.tensionDirector.encounterActive,
              recoveries: state.hole.tensionDirector.recoveries,
              lastRecovery: state.hole.tensionDirector.lastRecovery,
              phase:
                state.hole
                  .tensionDirector
                  .phase,
              phaseSeconds: Number(
                state.hole
                  .tensionDirector
                  .phaseSeconds.toFixed(
                    2,
                  ),
              ),
              phaseChanges:
                state.hole
                  .tensionDirector
                  .phaseChanges,
              pressure: Number(
                state.hole
                  .tensionDirector
                  .pressure.toFixed(2),
              ),
              quietSeconds: Number(
                state.hole
                  .tensionDirector
                  .quietSeconds.toFixed(
                    2,
                  ),
              ),
              beatSeconds: Number(
                state.hole
                  .tensionDirector
                  .beatTimer.toFixed(2),
              ),
              reliefSeconds: Number(
                state.hole
                  .tensionDirector
                  .reliefSeconds.toFixed(
                    2,
                  ),
              ),
              lastBeat:
                state.hole
                  .tensionDirector
                  .lastBeat,
              warnings:
                state.hole
                  .tensionDirector
                  .warningCount,
              intercepts:
                state.hole
                  .tensionDirector
                  .interceptCount,
              cancelledIntercepts:
                state.hole
                  .tensionDirector
                  .cancelledIntercepts,
              omen:
                state.hole
                  .tensionDirector
                  .omen
                  ? {
                      type:
                        state.hole
                          .tensionDirector
                          .omen.type,
                      x: Number(
                        state.hole
                          .tensionDirector
                          .omen.x.toFixed(
                            2,
                          ),
                      ),
                      y: Number(
                        state.hole
                          .tensionDirector
                          .omen.y.toFixed(
                            2,
                          ),
                      ),
                      seconds: Number(
                        state.hole
                          .tensionDirector
                          .omen.seconds.toFixed(
                            2,
                          ),
                      ),
                    }
                  : null,
              silentStalk:
                state.hole
                  .tensionDirector
                  .silentStalk
                  ? {
                      phase:
                        state.hole
                          .tensionDirector
                          .silentStalk
                          .phase,
                      seconds: Number(
                        state.hole
                          .tensionDirector
                          .silentStalk
                          .seconds.toFixed(
                            2,
                          ),
                      ),
                      telegraph:
                        "engine_cough_then_grass_and_fog_tracking",
                      gameplayEffect:
                        "mower_audio_removed_only_joe_motion_and_detection_unchanged",
                    }
                  : null,
              silentStalks:
                state.hole
                  .tensionDirector
                  .silentStalkCount,
              rearSightings:
                state.hole
                  .tensionDirector
                  .rearSightingCount,
              coverAudit:
                state.hole
                  .tensionDirector
                  .coverAudit
                  ? {
                      phase:
                        state.hole
                          .tensionDirector
                          .coverAudit
                          .phase,
                      seconds: Number(
                        state.hole
                          .tensionDirector
                          .coverAudit
                          .seconds.toFixed(
                            2,
                          ),
                      ),
                      shelterId:
                        state.hole
                          .tensionDirector
                          .coverAudit
                          .shelterId,
                      shelterLabel:
                        state.hole
                          .tensionDirector
                          .coverAudit
                          .shelterLabel,
                      reason:
                        state.hole
                          .tensionDirector
                          .coverAudit
                          .reason,
                      playerLeftBeforeArrival:
                        state.hole
                          .tensionDirector
                          .coverAudit
                          .playerLeftBeforeArrival,
                      target: {
                        x: Number(
                          state.hole
                            .tensionDirector
                            .coverAudit.x.toFixed(
                              2,
                            ),
                        ),
                        y: Number(
                          state.hole
                            .tensionDirector
                            .coverAudit.y.toFixed(
                              2,
                            ),
                        ),
                      },
                    }
                  : null,
              coverAudits:
                state.hole
                  .tensionDirector
                  .coverAuditCount,
              shelterMemory: {
                currentId:
                  state.hole
                    .shelterMemory
                    .currentId,
                currentLabel:
                  state.hole
                    .shelterMemory
                    .currentLabel,
                heldSeconds: Number(
                  state.hole
                    .shelterMemory
                    .currentSeconds.toFixed(
                      2,
                    ),
                ),
                currentVisits:
                  state.hole
                    .shelterMemory
                    .currentId
                    ? state.hole
                        .shelterMemory
                        .visits[
                          state.hole
                            .shelterMemory
                            .currentId
                        ] || 0
                    : 0,
                auditedShelters:
                  state.hole
                    .shelterMemory
                    .auditedShelters
                    .slice(),
                warnings:
                  state.hole
                    .shelterMemory
                    .warnings,
                investigations:
                  state.hole
                    .shelterMemory
                    .investigations,
                escapesBeforeArrival:
                  state.hole
                    .shelterMemory
                    .escapesBeforeArrival,
                lastOutcome:
                  state.hole
                    .shelterMemory
                    .lastOutcome,
                fairness:
                  "third shelter use or 9.5 stationary seconds warns for 2.6 seconds before Joe physically searches the memorized location; leaving always remains possible",
              },
              pendingIntercept:
                state.hole
                  .tensionDirector
                  .pendingIntercept
                  ? {
                      x: Number(
                        state.hole
                          .tensionDirector
                          .pendingIntercept.x.toFixed(
                            2,
                          ),
                      ),
                      y: Number(
                        state.hole
                          .tensionDirector
                          .pendingIntercept.y.toFixed(
                            2,
                          ),
                      ),
                      seconds: Number(
                        state.hole
                          .tensionDirector
                          .pendingIntercept.seconds.toFixed(
                            2,
                          ),
                      ),
                    }
                  : null,
              rule:
                "Quiet, unease, warning, approach, confrontation and recovery share a spaced accent budget. Patrol warnings last 3.8 seconds before Joe walks an authored route. Nearby danger restores mower audio. Three settled seconds after pursuit earn 9–14 seconds of recovery with natural ambience; real contact always overrides pacing. Movement, collision and evidence-led navigation are unchanged.",
            },
            predatorTactics: {
              evidence: state.hole.predatorTactics.evidence || null,
              active:
                state.hole
                  .predatorTactics.active,
              phase:
                state.hole
                  .predatorTactics.phase,
              secondsRemaining:
                Number(
                  state.hole
                    .predatorTactics
                    .timer.toFixed(2),
                ),
              cooldownSeconds:
                Number(
                  state.hole
                    .predatorTactics
                    .cooldown.toFixed(
                      2,
                    ),
                ),
              target:
                state.hole
                  .predatorTactics.target
                  ? {
                      x: Number(
                        state.hole
                          .predatorTactics
                          .target.x.toFixed(
                            2,
                          ),
                      ),
                      y: Number(
                        state.hole
                          .predatorTactics
                          .target.y.toFixed(
                            2,
                          ),
                      ),
                    }
                  : null,
              coverShredEscapePlan:
                coverShredEscapePlanTextState(),
              counts: {
                courseIntercepts:
                  state.hole
                    .predatorTactics
                    .interceptsObserved,
                falseRetreats:
                  state.hole
                    .predatorTactics
                    .falseRetreats,
                coverShreds:
                  state.hole
                    .predatorTactics
                    .coverShreds,
                coverShredDeferrals:
                  state.hole
                    .predatorTactics
                    .coverShredDeferrals,
                completions:
                  state.hole
                    .predatorTactics
                    .completions,
                cancellations:
                  state.hole
                    .predatorTactics
                    .cancellations,
              },
              recent:
                state.hole
                  .predatorTactics
                  .history.slice(),
              lastCoverShredDeferral:
                state.hole
                  .predatorTactics
                  .lastCoverShredDeferral,
              fairness:
                "Special tactics follow fresh sight, sound or trail evidence. Retreat and cut targets stay fixed through hidden movement; actual contact or a new distraction cancels them. Cover cuts require a collision-sampled escape route within 28 meters and conservative visibility clearance. Nearby cues describe the physical mower, and normal collision capture remains active.",
            },
            composure: {
              value: Number(
                state.hole
                  .composure.value.toFixed(
                    3,
                  ),
              ),
              target: Number(
                state.hole
                  .composure.target.toFixed(
                    3,
                  ),
              ),
              state:
                state.hole
                  .composure.state,
              lowest: Number(
                state.hole
                  .composure.lowest.toFixed(
                    3,
                  ),
              ),
              lowSeconds: Number(
                state.hole
                  .composure.lowSeconds.toFixed(
                    2,
                  ),
              ),
              shocks:
                state.hole
                  .composure.shocks,
              recoveries:
                state.hole
                  .composure.recoveries,
              gameplayEffect:
                "presentation_and_heartbeat_only_no_input_or_speed_penalty",
            },
            zoneSetPiece: {
              queue:state.hole.zoneSetPiece.queue,
              deferredBy:state.hole.zoneSetPiece.deferredBy,
              cancelled:state.hole.zoneSetPiece.cancelled,
              active:
                state.hole
                  .zoneSetPiece.active,
              secondsRemaining:
                Number(
                  state.hole
                    .zoneSetPiece.timer.toFixed(
                      2,
                    ),
                ),
              triggered:
                state.hole
                  .zoneSetPiece
                  .triggered.slice(),
              counts:
                state.hole
                  .zoneSetPiece
                  .counts.slice(),
              total:
                state.hole
                  .zoneSetPiece.total,
              gameplayEffect:
                "authored_atmospheric_identity_only_no_collision_or_detection_change",
            },
            horrorDirector: {
              intensity: Number(
                state.hole
                  .horrorDirector
                  .intensity.toFixed(2),
              ),
              nextEventSeconds: Number(
                state.hole
                  .horrorDirector
                  .eventTimer.toFixed(2),
              ),
              lastEvent:
                state.hole
                  .horrorDirector
                  .lastEvent,
              activeManifestation:
                state.hole
                  .horrorDirector
                  .manifestation
                  ? {
                      type:
                        state.hole
                          .horrorDirector
                          .manifestation.type,
                      side:
                        state.hole
                          .horrorDirector
                          .manifestation.side < 0
                          ? "left"
                          : "right",
                      seconds: Number(
                        state.hole
                          .horrorDirector
                          .manifestation.seconds.toFixed(
                            2,
                          ),
                      ),
                      collision:
                        "none_peripheral_hallucination",
                      art:
                        "dedicated_imagegen_shadow_joe_sprite",
                    }
                  : null,
              activeVisualFlash:
                state.hole
                  .horrorDirector
                  .visualFlash
                  ? {
                      type:
                        state.hole
                          .horrorDirector
                          .visualFlash.type,
                      seconds: Number(
                        state.hole
                          .horrorDirector
                          .visualFlash.seconds.toFixed(
                            2,
                          ),
                      ),
                      art:
                        state.hole
                          .horrorDirector
                          .visualFlash.type ===
                        "joe_flash"
                          ? "dedicated_imagegen_joe_flash_alpha_v2"
                          : "dedicated_imagegen_course_tear_alpha_v2",
                      gameplayEffect:
                        "none_visual_intrusion_only",
                    }
                  : null,
              nextVisualFlashSeconds:
                Number(
                  state.hole
                    .horrorDirector
                    .visualFlashTimer.toFixed(
                      2,
                    ),
                ),
              fogSurgeSeconds: Number(
                state.hole
                  .horrorDirector
                  .fogSurgeSeconds.toFixed(
                    2,
                  ),
              ),
              lightFailureSeconds: Number(
                state.hole
                  .horrorDirector
                  .lightFailureSeconds.toFixed(
                    2,
                  ),
              ),
              eventCounts: {
                apparitions:
                  state.hole
                    .horrorDirector
                    .apparitionCount,
                fogSurges:
                  state.hole
                    .horrorDirector
                    .fogSurgeCount,
                lightFailures:
                  state.hole
                    .horrorDirector
                    .lightFailureCount,
                visualFlashes:
                  state.hole
                    .horrorDirector
                    .visualFlashCount,
                joeFlashes:
                  state.hole
                    .horrorDirector
                    .joeFlashCount,
                courseTears:
                  state.hole
                    .horrorDirector
                    .courseTearCount,
              },
              fairness:
                "Apparitions and visual flashes never collide or change detection; fog remains behind entities; light failures lower exposure while objective markers and HUD stay fully rendered. Visual flashes use a long cooldown, never strobe rapidly, and Reduced Camera Motion removes slice displacement.",
            },
            zoneVisits:
              state.hole.zoneVisits.slice(),
          },
          interactionRejection:
            activeInteractionRejection()
              ? {
                  targetId:
                    state.hole
                      .interactionRejection
                      .targetId,
                  localStatus:
                    state.hole
                      .interactionRejection
                      .localStatus,
                  secondsRemaining:
                    Number(
                      state.hole
                        .interactionRejection
                        .timer.toFixed(2),
                    ),
                  bottomRailOwner:
                    "blocked_feedback",
                  localMarkerOwner:
                    "rejection_state",
                  retryPromptReturns:
                    true,
                  repeatAttemptsExtendTimer:
                    false,
                  attemptsSuppressed:
                    state.hole
                      .interactionRejection
                      .attemptsSuppressed,
                  retreatClearsFeedback:
                    true,
                  retreatRadius:
                    Number(
                      state.hole
                        .interactionRejection
                        .retreatRadius.toFixed(
                          2,
                        ),
                    ),
                  targetDistance:
                    Number(
                      worldDistance(
                        state.player,
                        interactionRejectionTarget(
                          state.hole
                            .interactionRejection
                            .targetId,
                        ),
                      ).toFixed(2),
                    ),
                }
              : null,
          message:
            (
              state.hole.messageTimer > 0 ||
              fieldSignalBreakawayRewardCanPresent() ||
              fieldSignalBreakawayMissCanPresent()
            ) &&
            !state.hole.statusRequest.active &&
            !emergencyAppealOwnsSignalLane() &&
            !golfAimOwnsSignalLane() &&
            !state.hole.nerveHold.active &&
            !cutTraceScanOwnsSignalLane() &&
            !listeningSearchReadOwnsSignalLane() &&
            !fieldInteractionPromptOwnsBottomRail() &&
            !fieldBreakawayHoldOwnsBottomRail() &&
            !openingMovementMessageDeferredByPanel()
              ? holeMessageForPresentation()
              : null,
          messageHandoff:
            activeNightOrderHandoff()
              ? {
                  ...activeNightOrderHandoff(),
                  visible:
                    !state.hole.statusRequest.active &&
                    !emergencyAppealOwnsSignalLane() &&
                    !golfAimOwnsSignalLane() &&
                    !state.hole.nerveHold.active &&
                    !cutTraceScanOwnsSignalLane() &&
                    !listeningSearchReadOwnsSignalLane() &&
                    !fieldInteractionPromptOwnsBottomRail() &&
                    !openingMovementMessageDeferredByPanel(),
                  presentation:
                    "shared_consequence_rail_result_first_bound_next_action_second",
                }
              : null,
          messageSource:
            state.hole.messageTimer > 0 &&
            (
              state.hole.statusRequest.active ||
              emergencyAppealOwnsSignalLane() ||
              golfAimOwnsSignalLane() ||
              state.hole.nerveHold.active ||
              cutTraceScanOwnsSignalLane() ||
              listeningSearchReadOwnsSignalLane() ||
              fieldInteractionPromptOwnsBottomRail() ||
              fieldBreakawayHoldOwnsBottomRail() ||
              openingMovementMessageDeferredByPanel() ||
              holeMessageForPresentation() !==
                state.hole.message
            )
              ? state.hole.message
              : null,
          messageDeferredBy:
            state.hole.messageTimer > 0 &&
            (
              state.hole.statusRequest.active ||
              emergencyAppealOwnsSignalLane() ||
              golfAimOwnsSignalLane() ||
              state.hole.nerveHold.active ||
              cutTraceScanOwnsSignalLane() ||
              listeningSearchReadOwnsSignalLane() ||
              fieldInteractionPromptOwnsBottomRail() ||
              fieldBreakawayHoldOwnsBottomRail() ||
              openingMovementMessageDeferredByPanel()
            )
              ? state.hole.statusRequest.active
                ? "status_request"
                : emergencyAppealOwnsSignalLane()
                  ? "emergency_appeal"
                  : golfAimOwnsSignalLane()
                    ? "golf_aim"
                    : state.hole.nerveHold.active
                      ? "nerve_hold"
                      : cutTraceScanOwnsSignalLane()
                        ? "cut_trace"
                        : listeningSearchReadOwnsSignalLane()
                        ? "listening_search"
                        : fieldBreakawayHoldOwnsBottomRail()
                          ? "field_breakaway_hold_panel"
                        : openingMovementMessageDeferredByPanel()
                          ? "first_steps_panel"
                          : "interaction_prompt"
              : null,
          prompt:
            interactionRejectionOwnsBottomRail() ||
            state.hole.statusRequest.active ||
            emergencyAppealOwnsSignalLane() ||
            golfAimOwnsSignalLane() ||
            nerveHoldOwnsSignalLane() ||
            cutTraceOwnsSignalLane() ||
            listeningSearchReadOwnsSignalLane()
              ? null
              : state.hole.prompt || null,
          promptSource:
            (
              interactionRejectionOwnsBottomRail() ||
              state.hole.statusRequest.active ||
              emergencyAppealOwnsSignalLane() ||
              golfAimOwnsSignalLane() ||
              nerveHoldOwnsSignalLane() ||
              cutTraceOwnsSignalLane() ||
              listeningSearchReadOwnsSignalLane()
            ) &&
            state.hole.prompt
              ? state.hole.prompt
              : null,
          promptDeferredBy:
            (
              interactionRejectionOwnsBottomRail() ||
              state.hole.statusRequest.active ||
              emergencyAppealOwnsSignalLane() ||
              golfAimOwnsSignalLane() ||
              nerveHoldOwnsSignalLane() ||
              cutTraceOwnsSignalLane() ||
              listeningSearchReadOwnsSignalLane()
            ) &&
            state.hole.prompt
              ? state.hole.statusRequest.active
                ? "status_request"
                : interactionRejectionOwnsBottomRail()
                  ? "interaction_rejection"
                : emergencyAppealOwnsSignalLane()
                  ? "emergency_appeal"
                  : golfAimOwnsSignalLane()
                    ? "golf_aim"
                    : nerveHoldOwnsSignalLane()
                      ? "nerve_hold"
                      : cutTraceOwnsSignalLane()
                        ? "cut_trace"
                        : "listening_search"
              : null,
          interactionPromptOwner:
            activeInteractionPromptOwner()
              ? {
                  ...activeInteractionPromptOwner(),
                  arbitration:
                    "one_bottom_rail_owner_matches_interact_priority; overlapping_world_markers_yield_without_claiming_the_binding",
                }
              : null,
          blockedBy:
            state.hole.blockedTimer > 0 &&
            collisionContactFeedbackPresentation()
              .visualVisible
              ? state.hole.blockedObstacle
              : null,
          collisionContact:
            state.hole.blockedTimer > 0
              ? {
                  id:
                    state.hole
                      .blockedObstacle,
                  landmark:
                    state.hole
                      .blockedLandmark,
                  worldX: Number(
                    state.hole
                      .blockedWorldX.toFixed(
                        2,
                      ),
                  ),
                  worldY: Number(
                    state.hole
                      .blockedWorldY.toFixed(
                        2,
                      ),
                  ),
                  radius:
                    state.hole
                      .blockedRadius,
                  radiusX:
                    state.hole
                      .blockedRadiusX,
                  radiusY:
                    state.hole
                      .blockedRadiusY,
                  inputDirection:
                    state.hole
                      .blockedDirection,
                  escapeDirection:
                    state.hole
                      .blockedEscape,
                  feedbackSeconds:
                    Number(
                      state.hole
                        .blockedTimer.toFixed(
                          2,
                        ),
                    ),
                  presentation:
                    (() => {
                      const contact =
                        collisionContactPresentation(
                          activeCollisionObstacle(),
                        );
                      const feedback =
                        collisionContactFeedbackPresentation();
                      return {
                        mode:
                          "grounded_contact_card_crosshair_safe",
                        crosshairAvoided:
                          contact.crosshairAvoided,
                        crosshairClearancePixels:
                          Number(
                            contact.crosshairClearance.toFixed(
                              1,
                            ),
                          ),
                        feedbackMode:
                          feedback.mode,
                        feedbackEmphasis:
                          Number(
                            feedback.emphasis.toFixed(
                              2,
                            ),
                          ),
                        visualVisible:
                          feedback.visualVisible,
                        contactAgeSeconds:
                          Number(
                            feedback.contactAge.toFixed(
                              2,
                            ),
                          ),
                        settleProgress:
                          Number(
                            feedback.settleProgress.toFixed(
                              2,
                            ),
                          ),
                        activelyRefreshed:
                          feedback.activelyRefreshed,
                        correctionActive:
                          feedback.correctionActive,
                        instructionMode:
                          feedback.instructionMode,
                        instruction:
                          feedback.instruction,
                        releaseAgeSeconds:
                          Number(
                            feedback.releaseAge.toFixed(
                              2,
                            ),
                          ),
                        releaseProgress:
                          Number(
                            feedback.releaseProgress.toFixed(
                              2,
                            ),
                          ),
                        releaseDurationSeconds:
                          feedback.releaseDurationSeconds,
                        steadyEmphasis:
                          COLLISION_CONTACT_STEADY_EMPHASIS,
                        transfer:
                          (() => {
                            const transfer =
                              collisionContactTransferPresentation();
                            return {
                              active:
                                transfer.active,
                              previousId:
                                transfer.previousId,
                              progress:
                                Number(
                                  transfer.progress.toFixed(
                                    2,
                                  ),
                                ),
                              durationSeconds:
                                transfer.durationSeconds,
                              mode:
                                transfer.mode,
                            };
                          })(),
                        stateBannerOwnership:
                          collisionStateBannerRelationship(),
                      };
                    })(),
                }
              : null,
          hudPresentation: {
            objectiveHierarchy: {
              primary:
                currentHoleObjective(),
              exitRoute:
                exitRouteHudSummary(),
              nextAction:
                objectiveActionHudSummary(),
              relationship:
                "complete_field_checks_and_prepare_one_exit_route",
            },
            focus:
              activeHudPresentationFocus(),
            contactBreakVisible:
              contactBreakFeedbackVisible(),
            contactBreakOwnsConcealmentLane:
              contactBreakFeedbackVisible(),
            contactBreakNerveHandoff:
              contactBreakFeedbackVisible()
                ? state.hole
                    .nerveHold.active
                  ? emergencyAppealState()
                      .eligible
                    ? "emergency_appeal_priority"
                    : "nerve_progress_integrated"
                  : state.hole
                      .nerveHold.armed
                    ? "nerve_input_on_bottom_rail"
                    : "concealment_panels_deferred"
                : null,
            riskPremiumVisible:
              Boolean(
                state.hole.riskAward,
              ),
            deliveryQueued:
              Boolean(
                (
                  (
                    state.hole.riskAward ||
                    deliveryAwardDeferredByCriticalFocus()
                  ) &&
                  state.hole.deliveryAward
                ) ||
                state.hole
                  .deliveryAwardQueue.length >
                  0,
              ),
            deliveryVisible:
              Boolean(
                !state.hole.riskAward &&
                !deliveryAwardDeferredByCriticalFocus() &&
                state.hole.deliveryAward,
              ),
            joeStateVisible:
              joeStateBannerVisible(),
            visibleThreatCaptionCards:
              visibleThreatCaptions()
                .length,
            maximumThreatCaptionCards:
              threatCaptionPresentation()
                .maximumCards,
            threatCaptionLayout:
              threatCaptionPresentation()
                .layout,
            threatCaptionSelectionPolicy:
              threatCaptionPresentation()
                .selectionPolicy,
            tensionDirectorCaptionConvergence:
              tensionDirectorCaptionConvergenceState(),
            primaryThreatCaption:
              visibleThreatCaptions()[0]
                ? {
                    text:
                      visibleThreatCaptions()[0]
                        .text,
                    category:
                      visibleThreatCaptions()[0]
                        .category,
                    frameTheme:
                      threatCaptionTheme(
                        visibleThreatCaptions()[0]
                          .category,
                      ).frameTheme,
                    transparentInterior:
                      state.captionBackground === 0,
                    semanticFrameVisible:
                      Boolean(
                        state.captionBackground >
                          0.05 ||
                        threatCaptionTheme(
                          visibleThreatCaptions()[0]
                            .category,
                        ).minimumFrameOpacity > 0,
                      ),
                    frameOpacityMultiplier:
                      state.captionBackground >
                      0.05
                        ? 1
                        : threatCaptionTheme(
                            visibleThreatCaptions()[0]
                              .category,
                          ).minimumFrameOpacity,
                  }
                : null,
            threatCaptionBaselineY:
              Number(
                threatCaptionPresentation()
                  .firstBaselineY.toFixed(1),
              ),
            threatCaptionCollisionReleaseGutterPixels:
              threatCaptionPresentation()
                  .collisionReleaseGutter === null
                ? null
                : Number(
                    threatCaptionPresentation()
                      .collisionReleaseGutter.toFixed(1),
                  ),
            zoneBannerVisible:
              state.hole
                  .zoneBannerTimer > 0 &&
              activeHudPresentationFocus() ===
                "zone_arrival",
            practiceCorrectionVisible:
              practiceCorrectionOwnsSignalLane(),
            joeBarkVisible:
              joeBarkVisible(),
            joeBarkDeferredBy:
              !state.hole.joeBark ||
              state.hole.joeBarkTimer <= 0 ||
              joeBarkVisible()
                ? null
                : collisionContactActivelyRefreshed()
                  ? "collision_contact"
                  : collisionReleaseEchoActive()
                    ? "collision_release"
                  : state.hole
                        .joeBarkDeferredByCollision
                    ? "collision_settle"
                    : practiceCorrectionOwnsSignalLane()
                      ? "practice_correction"
                      : null,
            joeBarkCollisionHandoff: {
              deferred:
                state.hole
                  .joeBarkDeferredByCollision,
              settleActive:
                state.hole
                  .joeBarkCollisionSettleTimer > 0,
              settleProgress:
                state.hole
                    .joeBarkCollisionSettleTimer > 0
                  ? clamp(
                      1 -
                        state.hole
                          .joeBarkCollisionSettleTimer /
                          JOE_BARK_COLLISION_SETTLE_SECONDS,
                      0,
                      1,
                    )
                  : 1,
              settleSeconds:
                JOE_BARK_COLLISION_SETTLE_SECONDS,
              resumeActive:
                state.hole
                  .joeBarkResumeFadeTimer > 0,
              resumeProgress:
                state.hole
                    .joeBarkResumeFadeTimer > 0
                  ? clamp(
                      1 -
                        state.hole
                          .joeBarkResumeFadeTimer /
                          JOE_BARK_COLLISION_RESUME_FADE_SECONDS,
                      0,
                      1,
                    )
                  : 1,
              minimumRemainingSeconds:
                JOE_BARK_COLLISION_MIN_RESUME_SECONDS,
              policy:
                "resume_after_visible_release_and_stable_clearance_if_relevant_without_extending_timer",
              releaseEchoActive:
                collisionReleaseEchoActive(),
              clearanceRunsDuringRelease:
                true,
              collisionMemoryOwnsDialogue:
                false,
            },
          },
          stateBanner: state.hole.stateBannerTimer > 0 ? state.hole.stateBanner : null,
          stateBannerPresentation:
            state.hole.stateBannerTimer > 0
              ? {
                  visible:
                    joeStateBannerVisible(),
                  deferredBy:
                    collisionStateBannerRelationship()
                      .deferredBy ||
                    (
                      coverShredDirectionAndActionOwnSignal()
                        ? "cover_shred_direction_and_action_pair"
                        : falseRetreatDirectionAndCautionOwnSignal()
                          ? "false_retreat_direction_and_caution_pair"
                          : null
                    ),
                  text:
                    state.hole.stateBanner,
                  direction:
                    stateBannerThreatCaption()
                      ?.direction || null,
                  mergedThreatCaption:
                    Boolean(
                      stateBannerThreatCaption(),
                    ),
                  duplicateCaptionCards:
                    visibleThreatCaptions()
                      .filter(
                        (caption) =>
                          caption.text ===
                          state.hole
                            .stateBanner,
                      ).length,
                  theme:
                    footingRecoveryBannerActive()
                      ? "recovery_mint"
                      : state.hole.joe
                            .mode ===
                          "chase"
                        ? "danger_red"
                        : "field_amber",
                  presentation:
                    stateBannerThreatCaption()
                      ? "single_banner_with_direction"
                      : "state_banner",
                }
              : null,
          predatorTactic:
            state.hole.predatorTactics
              .active
              ? {
                  type:
                    state.hole
                      .predatorTactics
                      .active,
                  phase:
                    state.hole
                      .predatorTactics
                      .phase,
                  remainingSeconds:
                    state.hole
                      .predatorTactics
                      .timer,
                  durationSeconds:
                    state.hole
                      .predatorTactics
                      .duration,
                  target:
                    state.hole
                      .predatorTactics
                      .target,
                  escapePlan:
                    coverShredEscapePlanTextState(),
                  presentation:
                    "state_banner_and_action_rail",
                  actionRail:
                    falseRetreatSnapbackActive()
                      ? {
                          text:
                            holeMessageForPresentation(),
                          inputMethod:
                            state.inputMethod,
                          liveInputCopy: false,
                          directionPolicy: "camera_independent_old_approach",
                        }
                      : state.hole
                            .predatorTactics
                            .active ===
                          "cover_shred"
                        ? {
                            text:
                              holeMessageForPresentation(),
                            inputMethod:
                              state.inputMethod,
                            liveInputCopy: true,
                            steps:
                              state.hole
                                .predatorTactics
                                .escapePlan
                                ?.steps.slice() ||
                              [],
                            routePolicy:
                              "shortest_collision_sampled_axis_route_to_fairway",
                          }
                        : null,
                  attentionPanel:
                    activePredatorTacticAttentionState(),
                }
              : null,
          predatorTacticResult: {
            lastTactic:
              state.hole
                .predatorTactics
                .lastTactic,
            lastOutcome:
              state.hole
                .predatorTactics
                .lastOutcome,
            completions:
              state.hole
                .predatorTactics
                .completions,
            cancellations:
              state.hole
                .predatorTactics
                .cancellations,
            outcomeRule:
              "completed_and_evaded_rough_count_as_resolved;_sight_sound_and_point_blank_count_as_cancelled",
          },
          activeEffects: [
            ...state.hole
              .worldEffects
              .map(
                (effect) =>
                  effect.kind,
              ),
            ...new Set(
              state.hole
                .worldParticles
                .map(
                  (particle) =>
                    particle.kind,
                ),
            ),
          ],
          visibleObstacles: visibleObstacleState(),
          interactables:
            interactableWorldState(),
          navigationReadability: {
            mapShowsCourseBoundary:
              true,
            mapShowsCollisionFootprints:
              true,
            collisionModel:
              "authored_elliptical_visible_base",
            mapMatchesFirstPersonCollision:
              true,
            mapIncludesHiddenBlockers:
              true,
            mapShowsInteractionRanges:
              true,
            focusShowsNearbyFootprints:
              true,
            mapRole:
              "persistent_with_field_bearing",
            shedApproach:
              shedApproachReadabilityState(),
            courseBoundary: (() => {
              const boundary =
                courseBoundaryPresentation();
              return {
                visible:
                  boundary.visible,
                nearestSide:
                  boundary.side,
                distanceMeters:
                  Number(
                    boundary.distance.toFixed(
                      2,
                    ),
                  ),
                warningAmount:
                  Number(
                    boundary.warningAmount.toFixed(
                      2,
                    ),
                  ),
                warningBand:
                  boundary.warningBand,
                contact:
                  boundary.contact,
                placardVisible:
                  boundary.placardVisible,
                placardPlacement:
                  boundary
                    .placardPlacement,
                eastWorldX:
                  boundary.eastWorldX,
                westWorldX:
                  boundary.westWorldX,
                verge:
                  boundary.verge,
                customArt:
                  boundary.customArt,
                visibleSegments:
                  boundary.visibleSegments,
                matchesCollisionBoundary:
                  boundary.matchesCollisionBoundary,
                presentation:
                  boundary.presentation,
              };
            })(),
            dedicatedLandmarks: {
              southServiceGate: true,
              shed: true,
              hedgeHides: true,
              stoneCover: true,
              groundsCart: true,
              groundedToCollisionFootprints:
                true,
              transparentSourceMarginsRemoved:
                true,
            },
            southServiceGate: {
              source:
                "rough-cut-south-service-gate-v1.png",
              generated: true,
              artReady:
                southServiceGateArt.complete &&
                southServiceGateArt.naturalWidth >
                  0,
              worldPosition:
                SOUTH_SERVICE_GATE,
              collisionBoundaryY:
                COURSE_MIN_Y,
              matchesCollisionBoundary:
                SOUTH_SERVICE_GATE.y ===
                COURSE_MIN_Y,
              rearViewAmount: Number(
                lookBackView()
                  .amount.toFixed(2),
              ),
              visible:
                lookBackView().amount >=
                  0.5,
              presentation:
                "rear_view_authored_locked_gate_with_planted_base_and_dynamic_lamp_glow",
              collisionIdentity:
                "locked south service gate",
              impact: {
                active:
                  state.hole
                    .southGateImpactTimer > 0,
                timer: Number(
                  state.hole
                    .southGateImpactTimer.toFixed(
                      2,
                    ),
                ),
                impacts:
                  state.hole
                    .southGateImpacts,
                reducedMotion:
                  state.reducedMotion,
                presentation:
                  "chain_lock_flash_gate_shake_and_grounded_locked_identity",
                identityLabelVisible:
                  !(
                    state.hole
                      .blockedObstacle ===
                      "south-course-edge" &&
                    (
                      collisionContactActivelyRefreshed() ||
                      collisionReleaseEchoActive()
                    )
                  ),
                identityDeferredBy:
                  state.hole
                      .blockedObstacle ===
                      "south-course-edge" &&
                    (
                      collisionContactActivelyRefreshed() ||
                      collisionReleaseEchoActive()
                    )
                    ? "collision_card"
                    : null,
              },
            },
            twoWayCover: {
              minimumVisualHeightMeters:
                SIGHT_COVER_MIN_HEIGHT_METERS,
              footprintWidthMultiplier:
                SIGHT_COVER_FOOTPRINT_WIDTH,
              nearOcclusionDistanceMeters:
                SIGHT_COVER_OCCLUSION_DISTANCE,
              rule:
                "every_drawn_sight_blocker_reaches_camera_cover_height_and_its_authored_collision_footprint_so_it_can_obscure_joe_and_the_player",
              navigationProtection:
                "collision_footprints_route_ribbon_interaction_markers_and_map_remain_authoritative_when_cover_fills_the_view",
            },
            firstPersonGuidance: {
              worldRibbon: routeThreadVisible(),
              fairwayEdgeStakes:
                false,
              fairwayEdgeLanterns:
                !state.focusedHud||state.hole.focus||state.hole.mapOpen,
              proximityBlockers:
                !state.focusedHud||state.hole.focus||state.hole.mapOpen,
              contextCue: (() => {
                const cue =
                  worldContextCueState();
                return cue.kind === "none"
                  ? cue.deferredBy
                    ? {
                        kind: "none",
                        deferredBy:
                          cue.deferredBy,
                        ownerId:
                          cue.ownerId ||
                          null,
                        ownerDistance:
                          Number.isFinite(
                            cue.ownerDistance,
                          )
                            ? Number(
                                cue.ownerDistance.toFixed(
                                  2,
                                ),
                              )
                            : null,
                        ownerReadiness:
                          Number.isFinite(
                            cue.ownerReadiness,
                          )
                            ? Number(
                                cue.ownerReadiness.toFixed(
                                  2,
                                ),
                              )
                            : null,
                      }
                    : null
                  : {
                      kind: cue.kind,
                      id: cue.id,
                      distance: Number(
                        cue.distance.toFixed(
                          2,
                        ),
                      ),
                      presentation:
                        cue.kind ===
                        "practice"
                          ? "binding_aware_bottom_prompt_plus_world_art_and_ground_ring"
                          : cue.kind ===
                              "blocker"
                            ? "single_world_label_crosshair_safe"
                            : "single_world_label",
                      arbitration:
                        "one_nearest_ambient_context_owner; imminent noise and close practice override blockers",
                    };
              })(),
              targetId:
                state.hole
                  .navigationGuide
                  .targetId,
              targetLabel:
                state.hole
                  .navigationGuide
                  .targetLabel,
              targetDistance:
                Number(
                  state.hole
                    .navigationGuide
                    .distance.toFixed(
                      2,
                    ),
                ),
              targetSelection: {
                metric: state.hole.navigationGuide.selectionMetric || "direct_distance",
                reason:
                  state.hole
                    .navigationGuide
                    .selectionReason,
                nearestCandidateId:
                  state.hole
                    .navigationGuide
                    .nearestCandidateId,
                nearestCandidateDistance:
                  Number(
                    state.hole
                      .navigationGuide
                      .nearestCandidateDistance.toFixed(
                        2,
                      ),
                  ),
                incumbentId:
                  state.hole
                    .navigationGuide
                    .incumbentId,
                incumbentDistance:
                  Number(
                    state.hole
                      .navigationGuide
                      .incumbentDistance.toFixed(
                        2,
                      ),
                  ),
                challengerAdvantageMeters:
                  Number(
                    state.hole
                      .navigationGuide
                      .challengerAdvantageMeters.toFixed(
                        2,
                      ),
                  ),
                switchThresholdMeters:
                  state.hole
                    .navigationGuide
                    .switchThresholdMeters,
              },
              collisionRecovery:
                state.mode ===
                  "first_hole" &&
                state.hole
                  .navigationGuide
                  .collisionRecovery
                  ? {
                      ...state.hole
                        .navigationGuide
                        .collisionRecovery,
                      active: true,
                      remainingDistance:
                        Number(
                          state.hole
                            .navigationGuide
                            .collisionRecovery
                            .remainingDistance.toFixed(
                              2,
                            ),
                        ),
                      remainingSeconds:
                        Number(
                          Math.max(
                            0,
                            Math.min(
                              NAVIGATION_COLLISION_RECOVERY_HOLD_SECONDS,
                              state.hole
                                .navigationGuide
                                .collisionRecoveryExpiresAt -
                                state.time,
                            ),
                          ).toFixed(2),
                        ),
                      recoveries:
                        state.hole
                          .navigationGuide
                          .collisionRecoveries,
                      routeOwner:
                        "collision_contact_then_clearance_followthrough",
                      handoff:
                        "replan_to_objective_after_recovery_waypoint_or_safety_timeout",
                      worldRoute: (() => {
                        const presentation =
                          collisionRecoveryWorldRoutePresentation(
                            state.hole
                              .navigationGuide
                              .collisionRecovery,
                          );
                        return {
                          visible:
                            presentation.visible,
                          startsAtPlayer:
                            presentation.startsAtPlayer,
                          visibleSegments:
                            presentation.visibleSegments,
                          markerVisible:
                            presentation.markerVisible,
                          cameraVisibility:
                            Number(
                              presentation.cameraVisibility.toFixed(
                                3,
                              ),
                            ),
                          deferredBy:
                            presentation.deferredBy,
                          instruction:
                            presentation.instruction,
                          targetLabel:
                            presentation.targetLabel,
                          obstacleId:
                            presentation.obstacleId,
                          phase:
                            presentation.phase,
                          rule:
                            presentation.rule,
                        };
                      })(),
                    }
                  : {
                      active: false,
                      recoveries:
                        state.hole
                          .navigationGuide
                          .collisionRecoveries,
                    },
              immediateRouteOverride:
                (() => {
                  const override =
                    activeFootingNavigationOverride();
                  if (!override) {
                    return null;
                  }
                  return {
                    id: override.id,
                    owner:
                      override.owner,
                    zoneId:
                      override.zoneId,
                    zoneLabel:
                      override.zoneLabel,
                    instruction:
                      override.instruction,
                    direction:
                      override.direction,
                    targetLabel:
                      override.targetLabel,
                    distanceToClear:
                      Number(
                        override.distanceToClear.toFixed(
                          2,
                        ),
                      ),
                    minimumClearance:
                      Number(
                        override.minimumClearance.toFixed(
                          2,
                        ),
                      ),
                    objectiveTargetId:
                      override.objectiveTargetId,
                    objectiveTargetLabel:
                      override.objectiveTargetLabel,
                    objectiveRouteDeferred:
                      true,
                    mapHeader:
                      `${override.instruction} // ${override.targetLabel} ${Math.ceil(override.distanceToClear)}m`,
                    route:
                      override.route,
                    handoff:
                      override.handoff,
                    rule: override.rule,
                  };
                })(),
              direction:
                effectiveGuidanceDirection(),
              rearBearingCue:
                (() => {
                  const cue =
                    rearNavigationCueState();
                  if (!cue) {
                    return null;
                  }
                  return {
                    visible:
                      !listeningSearchReadOwnsSignalLane() &&
                      rearNavigationCueVisible(
                        cue,
                      ),
                    deferredBy:
                      listeningSearchReadOwnsSignalLane()
                        ? "listening_search"
                        : null,
                    side:
                      cue.side,
                    targetLabel:
                      cue.targetLabel,
                    distance: Number(
                      cue.distance.toFixed(
                        2,
                      ),
                    ),
                    inputEffect:
                      "guidance_only",
                  };
                })(),
              rearImmediateRouteHandoff:
                (() => {
                  const handoff =
                    rearImmediateRouteHandoffPresentation();
                  if (!handoff.active) {
                    return null;
                  }
                  return {
                    visible:
                      handoff.visible,
                    phase:
                      handoff.phase,
                    routeOwner:
                      handoff.routeOwner,
                    bodyInstruction:
                      handoff.bodyInstruction,
                    targetId:
                      handoff.targetId,
                    targetLabel:
                      handoff.targetLabel,
                    distance: Number(
                      handoff.distance.toFixed(
                        2,
                      ),
                    ),
                    worldRouteDeferred:
                      handoff.worldRouteDeferred,
                    worldRouteAlpha:
                      Number(
                        handoff.camera.routeAlpha.toFixed(
                          3,
                        ),
                      ),
                    cueAlpha: Number(
                      handoff.cueAlpha.toFixed(
                        3,
                      ),
                    ),
                    mapRetained:
                      handoff.mapRetained,
                    movementBodyRelative:
                      handoff.movementBodyRelative,
                    rule:
                      handoff.rule,
                  };
                })(),
              pathWaypoints:
                activeFootingNavigationOverride()
                  ? activeFootingNavigationOverride()
                      .route.length - 1
                  : state.hole
                      .navigationGuide
                      .path.length,
              nextWaypoint:
                activeFootingNavigationOverride()
                  ? {
                      x: Number(
                        activeFootingNavigationOverride()
                          .target.x.toFixed(
                            2,
                          ),
                      ),
                      y: Number(
                        activeFootingNavigationOverride()
                          .target.y.toFixed(
                            2,
                          ),
                      ),
                      distance: Number(
                        activeFootingNavigationOverride()
                          .distanceToClear.toFixed(
                            2,
                          ),
                      ),
                    }
                  : state.hole
                      .navigationGuide
                      .path.length > 0
                  ? {
                      x: Number(
                        state.hole
                          .navigationGuide
                          .path[0].x.toFixed(
                            2,
                          ),
                      ),
                      y: Number(
                        state.hole
                          .navigationGuide
                          .path[0].y.toFixed(
                            2,
                          ),
                      ),
                      distance: Number(
                        worldDistance(
                          state.player,
                          state.hole
                            .navigationGuide
                            .path[0],
                        ).toFixed(2),
                      ),
                    }
                  : null,
              approach:
                !activeFootingNavigationOverride() &&
                state.hole
                  .navigationGuide
                  .approach
                  ? {
                      x: Number(
                        state.hole
                          .navigationGuide
                          .approach.x.toFixed(
                            2,
                          ),
                      ),
                      y: Number(
                        state.hole
                          .navigationGuide
                          .approach.y.toFixed(
                            2,
                          ),
                      ),
                      clearance: Number(
                        state.hole
                          .navigationGuide
                          .approach.clearance.toFixed(
                            2,
                          ),
                      ),
                    }
                  : null,
              targetInReach:
                Boolean(
                  state.hole
                    .navigationGuide
                    .target &&
                    state.hole
                      .navigationGuide
                      .distance <
                      state.hole
                        .navigationGuide
                        .target.radius,
                ),
              visibleReflectors:
                activeFootingNavigationOverride()
                  ? 0
                  : visibleNavigationRibbonEntries()
                      .length,
              routeThread: {
                visibleSegments:
                  activeFootingNavigationOverride()
                    ? 0
                    : visibleNavigationRibbonSegments()
                        .length,
                presentation: (() => {
                  const presentation =
                    navigationRibbonPresentation();
                  return {
                    mode:
                      presentation.mode,
                    lateCourseContrast:
                      presentation
                        .lateCourseContrast,
                    sampledZones:
                      presentation
                        .sampledZones,
                    dash:
                      presentation.dash,
                    underlayWidth:
                      presentation
                        .underlayWidth,
                    threadWidth:
                      presentation
                        .threadWidth,
                  };
                })(),
                worldOcclusion:
                  "drawn_before_physical_entities_so_cover_remains_authoritative",
                reducedMotion:
                  "static_thread_without_pulse",
                caption:
                  navigationRibbonCaptionPresentation(),
              },
              visiblePathLanterns:
                visiblePathLanternCount(),
              fieldPosition:
                playerFieldPositionLabel(),
            },
          },
          sceneDecomposition: {
            groundingLayer:
              "golf_course",
            groundingTransparency:
              "alpha_silhouette",
            dedicatedSkyLayer:
              "moonless_night_sky",
            moonOwnLayer: true,
            cloudMoonlight: (() => {
              const progress = clamp(
                state.player.y /
                  COURSE_LENGTH,
                0,
                1,
              );
              const moonlight =
                courseMoonlightState(
                  progress,
                  courseLocomotionState()
                    .bob,
                );
              return {
                coverage: Number(
                  moonlight.coverage.toFixed(
                    3,
                  ),
                ),
                intensity: Number(
                  moonlight.intensity.toFixed(
                    3,
                  ),
                ),
                coveringClouds:
                  moonlight.coveringClouds,
                motion:
                  moonlight.motion,
                gameplayEffect:
                  moonlight.gameplayEffect,
                protectedLayers: [
                  "hud",
                  "objective_markers",
                  "interaction_prompts",
                  "collision_cues",
                  "stealth_exposure",
                ],
              };
            })(),
            animatedLayers: [
              {
                id:
                  "moon",
                depth:
                  "celestial",
                motion:
                  state.reducedMotion
                    ? "static"
                    : "subtle_parallax_and_halo_pulse",
              },
              {
                id:
                  "individual_clouds",
                depth:
                  "multiple_sky_depths",
                count:
                  CLOUD_INSTANCES.length,
                sourceSprites: 6,
                motion:
                  state.reducedMotion
                    ? "static"
                    : "independent_drift_wrap_bob_and_parallax",
              },
              {
                id:
                  "far_ridge",
                depth:
                  "far_horizon",
                motion:
                  state.reducedMotion
                    ? "static"
                    : "micro_parallax",
              },
              {
                id:
                  "estate_perimeter",
                depth:
                  "far_architectural_horizon",
                source:
                  "dedicated_imagegen_panorama",
                landmarks: [
                  "pine_clusters",
                  "tudor_villas",
                  "water_tower",
                  "maintenance_sheds",
                  "perimeter_fence",
                ],
                motion:
                  state.reducedMotion
                    ? "static"
                    : "slow_independent_parallax",
              },
              {
                id:
                  "rear_service_boundary",
                depth:
                  "rear_architectural_horizon",
                source:
                  "dedicated_imagegen_alpha_panorama",
                activeBlend: Number(
                  lookBackView()
                    .amount.toFixed(3),
                ),
                landmarks: [
                  "locked_service_gate",
                  "guard_kiosk",
                  "irrigation_pipes",
                  "utility_sheds",
                  "insurance_annex",
                  "security_lamps",
                ],
                motion:
                  state.reducedMotion
                    ? "static_crossfade"
                    : "reverse_parallax_crossfade",
              },
              {
                id:
                  "distant_villas",
                depth:
                  "horizon_architecture",
                motion:
                  state.reducedMotion
                    ? "static"
                    : "independent_parallax",
              },
              {
                id:
                  "clubhouse",
                depth:
                  "far_landmark",
                motion:
                  state.reducedMotion
                    ? "static"
                    : "subtle_parallax_and_window_glow",
              },
              {
                id:
                  "tree_line",
                depth:
                  "horizon",
                motion:
                  state.reducedMotion
                    ? "static"
                    : "subtle_parallax",
              },
              {
                id:
                  "near_canopy_shoulders",
                depth:
                  "near_horizon_frame",
                placement:
                  "left_and_right_visual_anchors",
                motion:
                  state.reducedMotion
                    ? "static"
                    : "stronger_parallax_and_tree_sway",
              },
              {
                id:
                  "layered_fog",
                depth:
                  "horizon_and_ground",
                motion:
                  state.reducedMotion
                    ? "static"
                    : "multi_speed_drift_and_player_parallax",
              },
            ],
            depthDesign: {
              planeCount: 10,
              lateralResponse:
                "celestial_0.02_to_ground_0.58_with_near_canopy_0.34",
              forwardResponse:
                "progressive_scale_and_vertical_separation_by_depth",
              reducedMotion:
                "all_planes_retain_depth_offsets_without_ambient_drift",
            },
            groundedFeatureArt: {
              customObjectArtAudit:
                customGameObjectArtAudit(),
              courseSigns:
                "dedicated_six_cell_pixel_art_atlas_with_runtime_labels",
              sandTraps: {
                source:
                  "dedicated_five_cell_imagegen_atlas",
                authoredVariants:
                  BUNKER_ATLAS_SOURCES.length,
                coursePlacements:
                  BUNKER_SAND_ZONES.length,
                projection:
                  "authoritative_terrain_zone_with_irregular_alpha_silhouette",
                atlasIsolation:
                  "measured_alpha_bounds_with_non_overlapping_gutters",
                detailLayers: [
                  "ground_contact_shadow",
                  "authored_sod_lip",
                  "unique_rake_and_footprint_story",
                  "moon_wash",
                  "wet_sand_pooling",
                  "granular_scatter",
                  "edge_grass_tufts",
                  "windblown_sand",
                ],
                reducedMotion:
                  "static_sand_detail_without_drift",
              },
              pathLanterns:
                "dedicated_four_cell_imagegen_atlas_with_projected_amber_light_pools_and_water_hazard_power_sag",
              interactables:
                "dedicated_imagegen_world_props_for_key_sprinkler_change_request_and_recoverable_golf_ball",
              courseClutter: {
                source:
                  "dedicated_six_cell_imagegen_atlas",
                placements:
                  COURSE_CLUTTER.length,
                collision:
                  "low_profile_margin_dressing_step_over",
              },
              ornamentalVerge: {
                source:
                  "dedicated_six_cell_imagegen_atlas",
                variants:
                  COURSE_VERGE_CELLS.length,
                placements:
                  COURSE_VERGE.length,
                projection:
                  "depth_sorted_world_perspective",
                collision:
                  "none_margin_botanical_dressing",
                motion:
                  state.reducedMotion
                    ? "static"
                    : "base_anchored_micro_sway_and_proximity_bend",
                detailLayers: [
                  "ground_contact_shadow",
                  "authored_moonlit_foliage",
                  "bounded_dew_glints",
                  "zone_specific_botanical_progression",
                  "player_and_mower_proximity_response",
                ],
              },
              courseBoundaryHardware: {
                source:
                  "rough-cut-course-boundary-kit-v1.png",
                generated:
                  true,
                variants: [
                  "reflective_stake",
                  "course_limit_placard",
                ],
                placements:
                  "exact_east_and_west_collision_coordinates",
                grounding:
                  "perspective_projected_base_contact_with_hud_safe_placard_tether",
                runtimeLayers: [
                  "rope_connector",
                  "keep_left_or_right_copy",
                  "warning_emphasis",
                ],
                collision:
                  "presentation_only_matches_existing_course_boundary",
              },
              footingHazards: {
                source:
                  "rough-cut-footing-hazards-v1.png",
                generated:
                  true,
                artReady:
                  footingHazardArt.complete &&
                  footingHazardArt
                    .naturalWidth > 0,
                variants:
                  FOOTING_HAZARD_ART_CELLS.map(
                    (cell) => cell.id,
                  ),
                placements:
                  FOOTING_HAZARD_ZONES.length,
                projection:
                  "generated_material_clipped_inside_authoritative_slowdown_ellipse",
                collision:
                  "existing_rotated_ellipse_remains_authoritative",
                runtimeLayers: [
                  "approach_outline",
                  "active_warning_pulse",
                  "bypass_guidance",
                  "surface_response_particles",
                ],
              },
              wetTurf: {
                source:
                  "rough-cut-wet-turf-atlas-v1.png",
                generated:
                  true,
                artReady:
                  wetTurfArt.complete &&
                  wetTurfArt.naturalWidth > 0,
                variants:
                  WET_TURF_ART_CELLS.map(
                    (cell) => cell.id,
                  ),
                placements:
                  SPRINKLER_SOAK_ZONES.length,
                activation:
                  "appears_only_while_sprinkler_soak_timer_is_active",
                projection:
                  "generated_wet_turf_and_embedded_head_fit_existing_soak_ellipse",
                runtimeLayers: [
                  "spray_arcs",
                  "water_shimmer",
                  "ending_fade",
                  "map_zone_rings",
                ],
                gameplay:
                  "existing_wet_turf_noise_tracks_and_mower_slowdown_unchanged",
              },
              proceduralStandInsReplaced: [
                "fairway_edge_stakes",
                "change_request_clipboard",
                "floating_key_icon",
                "floating_sprinkler_icon",
                "procedural_recoverable_golf_ball",
                "procedural_ball_in_flight_circle",
                "procedural_ball_roll_circle",
                "practice_field_test_bell",
                "sprint_review_checkpoint_chime",
                "shed_final_filing_terminal",
                "drain_release_control",
                "joe_mower_cut_strips",
                "rough_shoe_tracks",
                "wet_shoe_tracks",
                "bunker_shoe_tracks",
                "golf_divots",
                "course_boundary_stakes",
                "course_limit_placard_frame",
              ],
              functionalMechanicsArt: {
                source:
                  "rough-cut-course-mechanics-atlas-v1.png",
                variants:
                  COURSE_MECHANIC_CELLS.length,
                grounding:
                  "world_projected_base_contact_with_interaction_overlay",
              },
              nightOrderObjectiveArt: {
                source:
                  "rough-cut-night-order-objectives-v1.png",
                variants:
                  NIGHT_ORDER_OBJECTIVE_CELLS.length,
                ready:
                  nightOrderObjectiveArt.complete &&
                  nightOrderObjectiveArt.naturalWidth >
                    0,
                grounding:
                  "dedicated_generated_station_art_with_exact_alpha_cell_bounds_and_world_projected_base_contact",
              },
              terrainEvidenceArt: {
                source:
                  "rough-cut-turf-evidence-atlas-v1.png",
                variants:
                  TURF_EVIDENCE_CELLS.length,
                rendering:
                  "depth_scaled_authored_decals_with_age_variants",
              },
            },
          },
          horrorEffects: {
            groundFog: {
              zone:
                groundFogState().zone,
              density:
                Number(
                  groundFogState()
                    .density.toFixed(
                      2,
                    ),
                ),
              surge: Number(
                groundFogState()
                  .surge.toFixed(2),
              ),
              visibleLayers:
                groundFogState()
                  .visibleLayers,
              motion:
                groundFogState().motion,
              placement:
                "ground_plane_behind_obstacles_and_characters",
              purpose:
                "persistent zone-colored mist establishes depth, cold air, and escalating threat without hiding navigation",
            },
            mowerThreatRipples: {
              active:
                threatAtmosphereState()
                  .distance <= 146 &&
                threatAtmosphereState()
                  .pressure >= 0.08,
              joeDistance:
                Number(
                  threatAtmosphereState()
                    .distance.toFixed(
                      2,
                    ),
                ),
              pressure:
                Number(
                  threatAtmosphereState()
                    .pressure.toFixed(
                      2,
                    ),
                ),
              purpose:
                "ground shockwaves reveal mower direction and escalation before Joe is fully visible",
            },
            mowerHeadlight: {
              active:
                worldDistance(
                  state.hole.joe,
                  state.player,
                ) < 168 &&
                joeVisibleInCourseView(),
              mode:
                state.hole.joe.mode,
              tactic:
                state.hole
                  .predatorTactics.active,
              compositing:
                "screen_blended_fog_volume_behind_world_entities",
              purpose:
                "reveals Joe's approach and committed lane before his full sprite is readable",
            },
            playerBreath: {
              active:
                [
                  "water_hazard",
                  "dead_green",
                  "night_range",
                  "release_corridor",
                ].includes(
                  courseZoneAt(
                    state.player.y,
                  ).id,
                ) ||
                threatAtmosphereState()
                  .pressure >= 0.18,
              reactsTo: [
                "cold_zone",
                "joe_proximity",
                "listening_focus",
              ],
            },
            spectralFigures: {
              placements: 5,
              art:
                "dedicated_imagegen_shadow_joe_sprite",
              collision:
                "none_atmospheric_only",
              vanishRangeMeters: 34,
              maximumVisibleRangeMeters: 126,
            },
            nightRangePowerCascade: {
              lights: 3,
              powers:
                COURSE_OBSTACLES.filter(
                  (obstacle) =>
                    obstacle.id.startsWith(
                      "range-light",
                    ),
                ).map(
                  (
                    obstacle,
                    index,
                  ) =>
                    Number(
                      floodlightPowerAt(
                        obstacle,
                        COURSE_OBSTACLES.indexOf(
                          obstacle,
                        ),
                      ).toFixed(
                        2,
                      ),
                    ),
                ),
              gameplayEffect:
                "individual brownouts reduce actual light exposure and detection pressure",
            },
            releaseBeacon: {
              active:
                courseZoneAt(
                  state.player.y,
                ).id ===
                  "release_corridor" ||
                worldDistance(
                  state.player,
                  SHED_EXIT,
                ) <= 145,
              purpose:
                "diegetic final-route landmark with rotating emergency wash",
            },
            threatRefraction: {
              active:
                threatAtmosphereState()
                  .pressure >= 0.12,
              direction:
                threatAtmosphereState()
                  .direction < -0.1
                  ? "left"
                  : threatAtmosphereState()
                        .direction >
                      0.1
                    ? "right"
                    : "center",
              reducedMotion:
                state.reducedMotion
                  ? "static_directional_edge_wash"
                  : "directional_mower_wash_with_restrained_chromatic_interference",
            },
            horrorVisualFlashes: {
              assets: [
                "dedicated_imagegen_joe_flash_alpha_v2",
                "dedicated_imagegen_course_tear_alpha_v2",
              ],
              compositing:
                "soft_black_chroma_key_alpha_over_live_world",
              environmentVisibility:
                "transparent_negative_space_preserves_course_navigation",
              cadence:
                "intensity_weighted_random_10.5_to_24.5_second_cooldown",
              maximumDurationSeconds:
                state.reducedMotion
                  ? 0.48
                  : 0.64,
              protectedLayers: [
                "hud",
                "course_map",
                "objective_text",
                "interaction_prompts",
                "crosshair",
              ],
              reducedMotion:
                state.reducedMotion
                  ? "static_low_alpha_art_without_slice_displacement"
                  : "three_step_world_slice_displacement_with_single_fade_envelope",
              gameplayEffect:
                "none_atmospheric_only",
            },
          },
          deadGreenLayers: {
            groundAnchored: true,
            scenery: visibleDeadGreenSceneryState(),
          },
          escapeFiling: {
            active:
              state.hole.escapeFiling.active,
            sealing:
              state.hole.escapeFiling.sealing,
            route:
              state.hole.escapeFiling.route,
            progressSeconds:
              Number(
                state.hole.escapeFiling.progress.toFixed(
                  2,
                ),
              ),
            durationSeconds:
              Number(
                state.hole.escapeFiling.duration.toFixed(
                  2,
                ),
              ),
            sealProgressSeconds:
              Number(
                state.hole.escapeFiling.sealProgress.toFixed(
                  2,
                ),
              ),
            sealDurationSeconds:
              Number(
                state.hole.escapeFiling.sealDuration.toFixed(
                  2,
                ),
              ),
            sealProgressPercent:
              Math.round(
                state.hole.escapeFiling.sealProgress /
                  Math.max(
                    0.001,
                    state.hole.escapeFiling.sealDuration,
                  ) *
                  100,
              ),
            progressPercent:
              state.hole.escapeFiling.duration >
              0
                ? Math.round(
                    state.hole.escapeFiling.progress /
                      state.hole.escapeFiling.duration *
                      100,
                  )
                : state.hole.escapeFiling.completed
                  ? 100
                  : 0,
            stage:
              state.hole.escapeFiling.stage,
            attempts:
              state.hole.escapeFiling.attempts,
            cancellations:
              state.hole.escapeFiling.cancellations,
            completed:
              state.hole.escapeFiling.completed,
            capturedDuringFiling:
              state.hole.escapeFiling.capturedDuringFiling,
            lastInterruption:
              state.hole.escapeFiling.lastInterruption,
            joeDistanceAtStart:
              state.hole.escapeFiling.joeDistanceAtStart ===
              null
                ? null
                : Number(
                    state.hole.escapeFiling.joeDistanceAtStart.toFixed(
                      2,
                    ),
                  ),
            movementAborts: true,
            approachInputConsumed: Boolean(state.hole.escapeFiling.entryMovement),
            movementAbortRule: "new_direction_or_movement_after_release",
            joeContinuesDuringFiling: true,
            playerLockedDuringSeal: true,
            joeFrozenDuringSeal: true,
            scoreClockFrozenDuringSeal: true,
            riskEndsAt:
              "filing_100_percent",
            scoringEffect:
              "none_direct; elapsed time and final Joe distance use existing scoring",
          },
          environment: state.hole.environment
            ? {
                coverQuality: state.hole.environment.coverQuality,
                turfLabel:
                  state.hole.environment.turfLabel,
                mowed:
                  state.hole.environment.mowed,
                wet:
                  state.hole.environment.wet,
                sand:
                  state.hole.environment.sand,
                sandZone:
                  state.hole.environment
                    .sandZone?.id ||
                  null,
                sandZoneEdgeDistance:
                  Number(
                    state.hole.environment
                      .sandZoneEdgeDistance.toFixed(
                        2,
                      ),
                  ),
                footingHazard:
                  state.hole.environment
                    .footingHazard,
                footingHazardZone:
                  state.hole.environment
                    .footingHazardZone
                    ?.id || null,
                footingHazardEdgeDistance:
                  Number(
                    state.hole.environment
                      .footingHazardEdgeDistance.toFixed(
                        2,
                      ),
                  ),
                footingSpeedMultiplier:
                  state.hole.environment
                    .footingSpeedMultiplier,
                footingNoiseFloor:
                  state.hole.environment
                    .footingNoiseFloor,
                wetZone:
                  state.hole.environment.wetZone?.id ||
                  null,
                wetZoneEdgeDistance:
                  state.hole.environment
                    .wetZoneEdgeDistance === null
                    ? null
                    : Number(
                        state.hole.environment
                          .wetZoneEdgeDistance.toFixed(2),
                      ),
                nearestMowedDistance:
                  state.hole.environment
                    .nearestMowedDistance === null
                    ? null
                    : Number(
                        state.hole.environment
                          .nearestMowedDistance.toFixed(2),
                      ),
                effectiveRough:
                  state.hole.environment.effectiveRough,
                hardCover: state.hole.environment.hardCover,
                lineBlockedBy: state.hole.environment.blocker,
                nearestCover: state.hole.environment.nearestCover?.id || null,
                nearestCoverDistance: state.hole.environment.nearestCover
                  ? Number(
                      state.hole.environment.nearestCoverDistance.toFixed(2),
                    )
                  : null,
                coverGroundCue:
                  (() => {
                    const cue =
                      coverGroundCuePresentation();
                    if (!cue.ownerId) {
                      return null;
                    }
                    const collisionOwnsCue =
                      state.hole.blockedTimer > 0 &&
                      state.hole.blockedObstacle ===
                        cue.ownerId;
                    const target =
                      coverGroundCueTarget(
                        cue.ownerId,
                      );
                    const coverRadius =
                      target?.coverRadius ||
                      target?.radius ||
                      0;
                    const distance = target
                      ? worldDistance(
                          state.player,
                          target,
                        )
                      : Infinity;
                    const point = target
                      ? worldToScreen(
                          target.x,
                          target.y,
                        )
                      : null;
                    const labelPresentation =
                      target
                        ? coverGroundLabelPresentation(
                            target,
                            distance <
                              coverRadius,
                            distance <
                              coverRadius + 11,
                            true,
                            collisionOwnsCue,
                            point,
                          )
                        : null;
                    return {
                      obstacleId:
                        cue.ownerId,
                      visible:
                        !collisionOwnsCue,
                      statePreserved:
                        true,
                      deferredBy:
                        collisionOwnsCue
                          ? "collision_contact"
                          : null,
                      nearbyIds:
                        cue.nearbyIds,
                      suppressedNearby:
                        cue.suppressedCount,
                      presentation:
                        cue.presentation,
                      socketOccupied:
                        labelPresentation
                          ?.socketOccupied ||
                        false,
                      concealmentActive:
                        labelPresentation
                          ?.concealmentActive ||
                        false,
                      localLabel:
                        labelPresentation
                          ? {
                              text:
                                labelPresentation.text,
                              role:
                                labelPresentation.role,
                              visible:
                                labelPresentation.visible,
                              screenVisible:
                                labelPresentation.screenVisible,
                              deferredBy:
                                labelPresentation.deferredBy,
                              ringRole:
                                labelPresentation.ringRole,
                              ringPattern:
                                labelPresentation.ringPattern,
                              authoritativeBlockerId:
                                labelPresentation.authoritativeBlockerId,
                              blockerMatches:
                                labelPresentation.blockerMatches,
                              ringHandoff:
                                labelPresentation.ringHandoff,
                              ringEmphasis:
                                labelPresentation.ringEmphasis,
                              ringHierarchy:
                                labelPresentation.ringHierarchy,
                            }
                          : null,
                    };
                  })(),
                nearestLandmark:
                  state.hole.environment.nearestLandmark?.landmark || null,
                lightExposure: Number(
                  state.hole.environment.lightExposure.toFixed(2),
                ),
              }
            : null,
          joe: {
            motion: {speed:state.hole.joe.driveSpeed||0,heading:state.hole.joe.effectHeading,actualSpeed:state.hole.joe.effectSpeed,limits:COURSE_MOWER_MOTION},
            navigation: {
              intent:state.hole.joe.brain?.intent||'patrol',
              lurkFocus:state.hole.joe.brain?.lurkFocus||null,
              knownBacklog:state.hole.joe.brain?.backlog?{
                completed:[...state.hole.joe.brain.backlog.completed],
                keyTaken:Boolean(state.hole.joe.brain.backlog.keyTaken),
                drainOpened:Boolean(state.hole.joe.brain.backlog.drainOpened),
              }:null,
              evidence:state.hole.joe.brain?.seen||null,
              searchEvidence:state.hole.joe.brain?.searchEvidence||null,
              target:state.hole.joe.brain?.target||null,
              searchChecks:state.hole.joe.brain?.search?.visited.length||0,
              waypoints:state.hole.joe.routePath?.length||0,
              clearance:JOE_NAVIGATION_CLEARANCE,
              directorMovement:'ordinary_collision_aware_patrol',
            },
            x: Math.round(state.hole.joe.x),
            y: Math.round(state.hole.joe.y),
            mode: state.hole.joe.mode,
            alert: Number(state.hole.joe.alert.toFixed(2)),
            coursePressureMultiplier:
              Number(
                joeCoursePressureMultiplier().toFixed(
                  3,
                ),
              ),
            wet: state.hole.joe.wet,
            sand:
              state.hole.joe.sand,
            distance: Math.round(worldDistance(state.hole.joe, state.player)),
            verticalPassPressure: {
              evidence: state.hole.verticalPassPressure.evidence || null,
              active:
                state.hole
                  .verticalPassPressure
                  .active,
              awareness: Number(
                state.hole
                  .verticalPassPressure
                  .awareness.toFixed(2),
              ),
              playerLead: Number(
                state.hole
                  .verticalPassPressure
                  .playerLead.toFixed(2),
              ),
              lateralSeparation: Number(
                state.hole
                  .verticalPassPressure
                  .lateralSeparation.toFixed(
                    2,
                  ),
              ),
              target:
                state.hole
                  .verticalPassPressure
                  .target
                  ? {
                      x: Number(
                        state.hole
                          .verticalPassPressure
                          .target.x.toFixed(
                            2,
                          ),
                      ),
                      y: Number(
                        state.hole
                          .verticalPassPressure
                          .target.y.toFixed(
                            2,
                          ),
                      ),
                    }
                  : null,
              warnings:
                state.hole
                  .verticalPassPressure
                  .warnings,
              creepSeconds: Number(
                state.hole
                  .verticalPassPressure
                  .creepSeconds.toFixed(
                    2,
                  ),
              ),
              lastOutcome:
                state.hole
                  .verticalPassPressure
                  .lastOutcome,
              counters: [
                "break_laterally",
                "wait_under_cover",
                "cross_after_joe_turns",
              ],
              rule:
                "only_current_sight_or_hearing_refreshes_crossing_evidence;_lost_contact_decays_without_hidden_player_tracking",
            },
            worldLabelVisible:
              joeWorldLabelState().visible,
            worldLabel: (() => {
              const presentation =
                joeWorldLabelState();
              return {
                visible:
                  presentation.visible,
                tacticalVisible:
                  presentation.tacticalVisible,
                suppressedBy:
                  presentation.suppressedBy,
                text:
                  presentation.label,
                sourceKind:
                  presentation.sourceKind,
                occludedBy:
                  presentation.occludedBy,
                screenX:
                  presentation.visible
                    ? Math.round(
                        presentation.centerX,
                      )
                    : null,
                screenY:
                  presentation.visible
                    ? Math.round(
                        presentation.centerY,
                      )
                    : null,
                width:
                  presentation.panelWidth,
                height:
                  presentation.panelHeight,
                presentation:
                  "post_entity_grounded_panel",
                visibilityRule:
                  "hidden_when_physical_cover_blocks_joe_or_visible_joe_dialogue_owns_identity",
              };
            })(),
            hasLineOfSight: state.hole.hasLineOfSight,
            lineBlockedBy: state.hole.lineBlockedBy,
            lostSightSeconds: Number(state.hole.lostSightTimer.toFixed(2)),
            searchSecondsRemaining: Number(state.hole.searchTimer.toFixed(2)),
            searchContext:
              activeJoeSearchContext(),
            listeningSearchRead: (() => {
              const read =
                listeningSearchRead();
              return {
                active: read.active,
                requiresFocus: true,
                maximumJoeDistance:
                  read.maximumDistance,
                movementTrend:
                  read.active
                    ? read.trend
                    : null,
                movementAlignment:
                  read.active
                    ? Number(
                        read.alignment.toFixed(
                          2,
                        ),
                      )
                    : null,
                locus: read.active
                  ? {
                      kind:
                        read.locusKind,
                      x: Math.round(
                        read.locus.x,
                      ),
                      y: Math.round(
                        read.locus.y,
                      ),
                      distance: Math.round(
                        read.locusDistance,
                      ),
                      searchSecondsRemaining:
                        Number(
                          read.secondsRemaining.toFixed(
                            2,
                          ),
                        ),
                    }
                  : null,
                purpose:
                  "turn_search_waiting_into_a_tactical_read_without_changing_joe_detection_speed_or_pathing",
              };
            })(),
            navigation: {
              routeObstacle: state.hole.joe.routeObstacle,
              routeSide: state.hole.joe.routeSide,
              patrolWaypoint: state.hole.joe.patrolIndex,
              lurkFocus: state.hole.joe.brain?.lurkFocus || null,
              knownBacklog: state.hole.joe.brain?.backlog ? {
                completed: [...state.hole.joe.brain.backlog.completed],
                keyTaken: Boolean(state.hole.joe.brain.backlog.keyTaken),
                drainOpened: Boolean(state.hole.joe.brain.backlog.drainOpened),
              } : null,
              roaming: state.hole.joe.brain?.roam ? {
                style:state.hole.joe.brain.roam.style,
                decisions:state.hole.joe.brain.roam.decisions,
                direction:state.hole.joe.brain.roam.direction,
                recentWaypoints:[...state.hole.joe.brain.roam.recent],
                pace:Number((state.hole.joe.patrolSpeed??13).toFixed(2)),
              } : null,
              patrolPauseSeconds: Number(
                state.hole.joe.patrolPause.toFixed(2),
              ),
              pathWaypoints: state.hole.joe.routePath.length,
              nextWaypoint:
                state.hole.joe.routePath.length > 0
                  ? {
                      x: Math.round(
                        state.hole.joe.routePath[0].x,
                      ),
                      y: Math.round(
                        state.hole.joe.routePath[0].y,
                      ),
                    }
                  : null,
              steeringRadians: Number(
                state.hole.joe.steeringAngle.toFixed(2),
              ),
              stuckSeconds: Number(
                state.hole.joe.stuckTimer.toFixed(2),
              ),
              reroutes: state.hole.joe.rerouteCount,
              obstacleClearance: Number(
                joeObstacleClearanceAt(
                  state.hole.joe,
                ).toFixed(2),
              ),
              minimumObstacleClearance: Number(
                state.hole.joe.minimumObstacleClearance.toFixed(2),
              ),
            },
            animation: {
              name: joeAnimationState().name,
              frame: joeAnimationState().frame,
              sequenceIndex: joeAnimationState().sequenceIndex,
              fps: joeAnimationState().fps,
            },
            effects: {
              system:
                "world_space_mower_debris",
              alive:
                state.hole
                  .worldParticles
                  .length,
              peakAlive:
                state.hole
                  .peakWorldParticles,
              cap:
                MAX_MOWER_WORLD_PARTICLES,
              totalClippingsEmitted:
                state.hole.joe
                  .clippingsEmitted,
              grassShavingsAlive:
                state.hole
                  .worldParticles
                  .filter(
                    (particle) =>
                      particle.kind ===
                      "grass_shaving",
                  ).length,
              driftingDustAlive:
                state.hole
                  .worldParticles
                  .filter(
                    (particle) =>
                      particle.kind ===
                      "grass_dust",
                  ).length,
              wetClippingsAlive:
                state.hole
                  .worldParticles
                  .filter(
                    (particle) =>
                      particle.kind ===
                      "wet_clipping",
                  ).length,
              sandShardsAlive:
                state.hole
                  .worldParticles
                  .filter(
                    (particle) =>
                      particle.kind ===
                      "sand_shard",
                  ).length,
              sparksAlive:
                state.hole
                  .worldParticles
                  .filter(
                    (particle) =>
                      particle.kind ===
                      "mower_spark",
                  ).length,
              scrapeBursts:
                state.hole.joe
                  .scrapeBursts,
              fogWake:
                state.hole.joe
                  .effectSpeed >
                0.4,
              longMoonShadow:
                true,
              nearCameraDebris:
                worldDistance(
                  state.hole.joe,
                  state.player,
                ) < 58,
              floodlightMoths:
                true,
              reducedMotionDensity:
                state.reducedMotion
                  ? 0.58
                  : 1,
            },
            character: {
              role:
                "software_product_owner_at_an_insurance_company",
              notAnAdjuster: true,
              background:
                "Joe owns the roadmap and prioritized backlog for insurance software. He turned an after-hours course optimization pilot into a literal product increment, treating mowing lines as roadmaps, divots as defects, bunkers as blockers, and the player as unplanned scope.",
              obsessions: [
                "grass",
                "golf",
                "product_backlogs",
                "acceptance_criteria",
                "sprint_goals",
                "roadmaps",
                "stakeholder_alignment",
              ],
              activeBark:
                state.hole
                  .joeBarkTimer >
                  0
                  ? state.hole
                      .joeBark
                  : null,
              barkPresentation:
                state.hole
                  .joeBarkTimer >
                  0
                  ? joeBarkSubtitlePresentation()
                  : null,
              captureDialoguePool:
                JOE_CAPTURE_LINES.length,
              dialogueLibrary: {
                captureOutcomes:
                  JOE_CAPTURE_LINES.length,
                authoredCapturePacks:
                  JOE_DIALOGUE_LIBRARY
                    .capturePackCount,
                stateBarks:
                  JOE_STATE_BARK_COUNT,
                contextBarks:
                  JOE_CONTEXT_BARK_COUNT,
                totalVariants:
                  JOE_DIALOGUE_VARIANT_COUNT,
                captureRepeatWindow:
                  JOE_CAPTURE_HISTORY_LIMIT,
                barkRepeatWindow:
                  JOE_BARK_HISTORY_LIMIT,
                activeContext:
                  state.hole
                    .joeBarkContext,
              },
              expressionCount: 6,
              voice:
                "subtitle_only",
            },
            mapVisibility:
              state.hole.joe.mode === "chase" ||
              worldDistance(state.hole.joe, state.player) < 42
                ? "live"
                : state.hole.lastKnownJoeTimer > 0
                  ? "last_signal"
                  : "hidden",
          },
          sprinklerUsed: state.hole.sprinklerUsed,
          outcome: state.mode === "victory" ? "escaped" : state.mode === "defeat" ? "caught" : null,
        }
      : null,
    controls: {
      global: "F fullscreen",
      gate: "Click, Enter, or Space",
      intro: "Plays through automatically",
      menu: "Left/right selects a chapter; up/down selects an action; Enter confirms. Clicking a chapter previews it; Start Game launches it.",
      firstHole: `${keyboardMovementCopy()} moves relative to your view; click for mouse look or drag to turn horizontally; Escape releases the mouse; ${onFootActionVerb('sprint','keyboard',state)} ${keyboardBindingLabel('sprint')} to sprint; ${onFootActionVerb('crouch','keyboard',state)} ${keyboardBindingLabel('crouch')} to crouch; hold ${keyboardBindingLabel("focus")} for Listening Focus; hold ${keyboardBindingLabel("look_back")} to look behind without changing movement direction; marked footing patches slow and expose you, while bunker sand slows both player and mower but leaves loud tracks; ${keyboardBindingLabel("interact")} interacts, answers a Status Request while standing still, reclaims a ball, starts Final Filing, or sacrifices a carried Change Request as an Emergency Appeal during close pursuit; movement aborts filing or a status response; hold ${keyboardBindingLabel("chip")} and use ${keyboardBindingLabel("move_left")}/${keyboardBindingLabel("move_right")} to aim, then release to chip; ${keyboardBindingLabel("controls")} shows controls; Escape cancels a shot or pauses`,
      pause: "Arrow keys select; Enter confirms; Escape resumes",
      result: "Left/right selects an action; Enter confirms; Escape returns to the main menu",
      keyboard: {
        global: "F fullscreen",
        gate: "Click, Enter, or Space",
        intro: "Plays through automatically",
        menu: "Left/right selects a chapter; up/down selects an action; Enter confirms. Clicking a chapter previews it; Start Game launches it.",
        firstHole: `${keyboardMovementCopy()} moves relative to your view; click for mouse look or drag to turn horizontally; Escape releases the mouse; ${onFootActionVerb('sprint','keyboard',state)} ${keyboardBindingLabel('sprint')} to sprint; ${onFootActionVerb('crouch','keyboard',state)} ${keyboardBindingLabel('crouch')} to crouch; hold ${keyboardBindingLabel("focus")} for Listening Focus; hold ${keyboardBindingLabel("look_back")} to look behind without changing movement direction; marked footing patches slow and expose you, while bunker sand slows both player and mower but leaves loud tracks; ${keyboardBindingLabel("interact")} interacts, answers a Status Request while standing still, reclaims a ball, starts Final Filing, or sacrifices a carried Change Request as an Emergency Appeal during close pursuit; movement aborts filing or a status response; hold ${keyboardBindingLabel("chip")} and use ${keyboardBindingLabel("move_left")}/${keyboardBindingLabel("move_right")} to aim, then release to chip; ${keyboardBindingLabel("controls")} shows controls; Escape cancels a shot or pauses`,
        pause: "Arrow keys select; Enter confirms; Escape resumes",
        result: "Left/right selects an action; Enter confirms; Escape returns to the main menu",
      },
      gamepad: {
        menu: "D-pad left/right selects a chapter; up/down selects an action; A confirms; B returns",
        firstHole: `Left stick or D-pad moves relative to your view; right stick looks horizontally; ${onFootActionVerb('sprint','gamepad',state)} RT to sprint; ${onFootActionVerb('crouch','gamepad',state)} LB to crouch; LT listens; hold R3 to look behind without changing movement direction; marked footing patches slow and expose you, while bunker sand slows both player and mower but leaves loud tracks; A interacts, answers a Status Request while standing still, reclaims a ball, starts Final Filing, or sacrifices a carried Change Request as an Emergency Appeal during close pursuit; movement aborts filing or a status response; hold X and use the left stick to aim, then release to chip; B cancels a shot; Start pauses`,
        pause: "D-pad selects; A confirms; B or Start resumes",
        result: "D-pad left/right selects an action; A confirms; B returns to the main menu",
      },
      touch: {
        gate: "Tap to begin",
        intro: "Plays through automatically",
        menu: "Tap a chapter to preview it, then tap Start Game. Other menu actions respond directly.",
        firstHole: `Drag the left pad to move relative to your view; swipe open screen space to look horizontally; ${onFootActionVerb('sprint','touch',state)} Run while moving to sprint; hold Crouch or Listen for stealth information; hold Rear to look behind without changing movement direction; marked footing patches slow and expose you, while bunker sand slows both player and mower but leaves loud tracks; tap Use to interact, answer a Status Request while standing still, reclaim a ball, start Final Filing, or sacrifice a carried Change Request as an Emergency Appeal during close pursuit; movement aborts filing or a status response; hold Chip, slide left or right to aim, and release to shoot; tap Pause to suspend the round`,
        pause: "Tap a menu item directly",
        result: "Tap a result action",
      },
    },
  }, displayTextJsonReplacer);
  }
  return {
    __bind() {
      ({ COURSE_MOWER_MOTION, onFootActionVerb, clamp, worldDistance, COURSE_ECHO_ART_CELLS, FOOTING_HAZARD_ART_CELLS, COURSE_MECHANIC_CELLS, NIGHT_ORDER_OBJECTIVE_CELLS, TURF_EVIDENCE_CELLS, COURSE_VERGE_CELLS, obstacleClearance, threatCaptionTheme, touchRun, canvas, WIDTH, NAVIGATION_COLLISION_RECOVERY_HOLD_SECONDS, runtimePerformance, atlasCellCache, LINE_START, LINE_END, PLAYER_STORY, MENU_ITEMS, PAUSE_ITEMS, PAUSE_WORLD_VEIL_ALPHA, PERFORMANCE_STAMPS, RUN_RULESET, SETTINGS_ROWS, KEYBOARD_BINDING_ROWS, assetLoading, assetPhaseSummary, art, southServiceGateArt, defeatArt, nightOrderObjectiveArt, footingHazardArt, wetTurfArt, movingGolfBallArt, courseEchoArt, SIGHT_COVER_MIN_HEIGHT_METERS, SIGHT_COVER_FOOTPRINT_WIDTH, SIGHT_COVER_OCCLUSION_DISTANCE, effectQualityScale, performancePercentile, zonePerformanceSummary, JOE_DIALOGUE_LIBRARY, JOE_CAPTURE_LINES, JOE_STATE_BARKS, JOE_CONTEXT_BARKS, JOE_CAPTURE_HISTORY_LIMIT, JOE_BARK_HISTORY_LIMIT, JOE_BARK_COLLISION_MIN_RESUME_SECONDS, JOE_BARK_COLLISION_SETTLE_SECONDS, JOE_BARK_COLLISION_RESUME_FADE_SECONDS, JOE_STATE_BARK_COUNT, JOE_CONTEXT_BARK_COUNT, JOE_DIALOGUE_VARIANT_COUNT, CLOUD_INSTANCES, BUNKER_ATLAS_SOURCES, COURSE_LENGTH, COURSE_MIN_Y, PLAYER_COLLISION_RADIUS, SOUTH_SERVICE_GATE, COLLISION_CONTACT_STEADY_EMPHASIS, BALL_RECOVERY_RADIUS, TEE_PRACTICE_EXIT_Y, OVERTIME_SCORE_MULTIPLIER, OVERTIME_JOE_SPEED_MULTIPLIER, OVERTIME_DETECTION_MULTIPLIER, CHANGE_REQUEST_BONUS, EMERGENCY_APPEAL_MIN_DISTANCE, EMERGENCY_APPEAL_MAX_DISTANCE, EMERGENCY_APPEAL_REVIEW_SECONDS, CROSSWIND_NOISE_MULTIPLIER, CROSSWIND_RUN_DISTANCE, BUNKER_TRAP_BONUS, DELIVERY_CHAIN_WINDOW, DELIVERY_AWARD_QUEUE_MAX, SHOT_CRAFT_PRESSURE_MIN_DISTANCE, SHOT_CRAFT_PRESSURE_MAX_DISTANCE, SHOT_CRAFT_BANK_MIN_ROLL, SHOT_CRAFT_LIE_SWITCH_MIN_ROLL, SHOT_CRAFT_BOOK, SECOND_WIND_SPEED_MULTIPLIER, ONBOARDING_CONTROL_COLLAPSE_DISTANCE, ONBOARDING_MOVEMENT_CUE_DISTANCE, TRAIL_BREAK_MIN_CHAIN, TRAIL_BREAK_BONUS, FIELD_SIGNAL_QUIET_SECONDS, FIELD_SIGNAL_BREAKAWAY_BONUS, DELIVERY_FAMILY_CAPS, MAX_MOWED_MARKS, MAX_PLAYER_TRACKS, LIVING_ROADMAP_SPEED_MULTIPLIER, LIVING_ROADMAP_SECTION_METERS, JOE_CUT_CLUE_MAX_AGE, JOE_CUT_CLUE_MAX_DISTANCE, CUT_TRACE_SCAN_SECONDS, BLINDSIDE_TRANSFER_DISTANCE, BLINDSIDE_TRANSFER_BONUS, NERVE_HOLD_SECONDS, NERVE_HOLD_GRACE_SECONDS, NERVE_HOLD_MIN_JOE_DISTANCE, NERVE_HOLD_MAX_JOE_DISTANCE, NERVE_HOLD_BONUS, CADENCE_READ_SECONDS, CADENCE_READ_MIN_JOE_DISTANCE, CADENCE_READ_MAX_JOE_DISTANCE, CADENCE_READ_BONUS, MAX_MOWER_WORLD_PARTICLES, MAX_PLAYER_GROUND_RESPONSES, MAX_WORLD_EFFECTS, MAX_SCREEN_PARTICLES, SPRINKLER_SOAK_SECONDS, WET_MOWER_SPEED_MULTIPLIER, SAND_PLAYER_SPEED_MULTIPLIER, SAND_MOWER_SPEED_MULTIPLIER, SHED_EXIT, NIGHT_ORDER_ACTIONS, SPRINKLER_SOAK_ZONES, WET_TURF_ART_CELLS, MOVING_GOLF_BALL_ART_CELLS, BUNKER_SAND_ZONES, FOOTING_HAZARD_ZONES, COURSE_ZONES, fieldSignalBreakawayMissDeferredBy, fieldSignalBreakawayMissCanPresent, fieldSignalBreakawayRewardCanPresent, activeFieldSignalBreakawayRewardPresentation, holeMessageForPresentation, fieldInteractionPromptOwnsBottomRail, activeInteractionRejection, interactionRejectionOwnsBottomRail, COURSE_CLUTTER, COURSE_NOISE_HAZARDS, COURSE_VERGE, COURSE_OBSTACLES, JOE_NAVIGATION_CLEARANCE, RUN_VARIANTS, activeRunVariant, activeKeyPoint, activeSprinklerPoint, nightOrderActionCompleted, completedNightOrderActionCount, nightOrderActionsComplete, nextNightOrderAction, activeNightOrderHandoff, activeFieldActionSignal, activeStatusRequestSignal, activeFieldActionBreakaway, fieldBreakawayHoldPanelPresentation, fieldBreakawayHoldOwnsBottomRail, fieldBreakawayMapHoldPresentation, activeFieldActionSearch, activeJoeSearchContext, activeStatusRequestSearch, activeStatusRequestSpatialConsequence, statusRequestRearEdgeCuePresentation, activeInteractionPromptOwner, readyInteractionFocusPresentation, footingHazardAdvisoryFocusPresentation, activeChangeRequest, activeSprintReviews, sprintReviewCleared, golfBallCapacity, golfBallDangerState, freshMowerAcoustics, nightDread, state, audioLevels, openingStory, bestCareerRecord, overtimeUnlocked, portfolioUnlocked, shotCraftDiscovered, shotCraftBookComplete, performanceStampsFor, totalPerformanceStamps, dossierPerfected, masterProductOwnerUnlocked, selectedMenuVariant, currentCourseEcho, courseEchoComparisonSummary, courseEchoResultAdjudication, careerRecordSummary, deliveryMultiplier, cleanBreakDefeatPresentation, cleanBreakHudPresentation, calculateRunResult, inputCopy, clockedOutReturnPrompt, keyboardBindingCode, keyboardBindingLabel, keyboardMovementCopy, courseMoonlightState, pursuitIntensityHelpPresentation, currentHoleObjective, exitRouteHudSummary, objectiveActionHudSummary, crouchHeld, sprintHeld, focusHeld, lookBackHeld, lookBackState, cameraYaw, lookBackView, courseZoneAt, playerInRough, joeCutFreshness, blindsideShelterState, blindsideWindowEligible, activeFootingNavigationOverride, footingHazardGuidanceForText, livingRoadmapSpeedMultiplier, nearestObstacleClearance, floodlightPower, floodlightPowerAt, getPlayerEnvironmentState, courseCameraMotion, courseViewportShiftX, courseLocomotionState, forwardMotionStreakCount, worldToScreen, shedApproachReadabilityState, visibleObstacleState, customGameObjectArtAudit, interactableWorldState, visibleDeadGreenSceneryState, interactionRejectionTarget, footingHazardEntrySignalState, openingMovementCueActive, compactCourseViewport, openingMovementInstructionOwner, onboardingMovementMessageActive, openingMovementMessageDeferredByPanel, firstPersonHudExpanded, activeHudPresentationFocus, joeStateBannerVisible, coverShredDirectionAndActionOwnSignal, falseRetreatDirectionAndCautionOwnSignal, falseRetreatSnapbackActive, activePredatorTacticAttentionState, footingRecoveryBannerActive, stateBannerThreatCaption, threatCaptionPresentation, tensionDirectorCaptionConvergenceState, visibleThreatCaptions, joeBarkSubtitlePresentation, emergencyAppealState, emergencyAppealOwnsSignalLane, golfAimOwnsSignalLane, practiceCorrectionOwnsSignalLane, activeDistractionOwnsSignalLane, nerveHoldOwnsSignalLane, cutTraceScanOwnsSignalLane, cutTraceOwnsSignalLane, listeningSearchReadOwnsSignalLane, deliveryAwardDeferredByCriticalFocus, joeBarkVisible, practiceDrillActive, nearbyNoiseHazardsForText, coverShredEscapePlan, coverShredEscapePlanTextState, joeObstacleClearanceAt, effectiveGuidanceDirection, rearNavigationCueState, rearNavigationCueVisible, joeVisibleInCourseView, crosswindDirectionLabel, crosswindStrength, crosswindMasksFootsteps, joeCoursePressureMultiplier, immediateNavigationMarkerOwner, worldContextCueState, activeCollisionObstacle, collisionContactPresentation, collisionContactFeedbackPresentation, collisionContactActivelyRefreshed, collisionReleaseEchoActive, collisionStateBannerRelationship, collisionContactTransferPresentation, visibleNavigationRibbonEntries, visibleNavigationRibbonSegments, navigationRibbonPresentation, navigationRibbonCaptionPresentation, rearImmediateRouteHandoffPresentation, collisionRecoveryWorldRoutePresentation, courseBoundaryPresentation, visiblePathLanternCount, coverGroundCueTarget, coverGroundCuePresentation, coverGroundLabelPresentation, getOpeningForegroundTransform, joeAnimationState, directionalViewIndex, joeWorldLabelState, playerFieldPositionLabel, movementFeedbackState, movingGolfBallVariantForSurface, tutorialBriefingViewportPresentation, listeningSearchRead, contactBreakFeedbackVisible, riskPremiumAwardPresentation, compactMapRoutePresentation, gameplayReadability, escapeReadiness, rebuildChoicePresentation, courseToolPresentation, rangeLightingHint, readFieldJournal, stationPlan, survivalThreatRead, coverReadability, experienceCoaching, routeThreadVisible, practicalLessonPresentation, focusedSurvivalPresentation, playerNextActionPresentation, groundFogState, threatAtmosphereState, spatialViewEnabled, nextNightOrderVariant, nextPerformanceTarget, resultActionPresentations, escapeTableauArt, displayTextJsonReplacer, reactiveScoreState, releaseReadinessSummary, frame } = env);
    },
    renderGameToText,
  };
}