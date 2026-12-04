/* Night Order modular subsystem (readiness-audit.js) — extracted from game.js while preserving 100% deterministic behavior. */
export function createNightOrderReadinessAudit(env) {
  let { auditBenchCollisionArt, auditDrainCollisionArt, clamp, worldDistance, FOOTING_HAZARD_ART_CELL_BY_KIND, NIGHT_ORDER_OBJECTIVE_CELLS, obstacleFootprintAxes, canvas, accessibleStatus, WIDTH, HEIGHT, runtimePerformance, SETTINGS_ROWS, assetLoading, gameplayAssetSummary, art, drainArt, performancePercentile, zonePerformanceSummary, JOE_CAPTURE_LINES, JOE_DIALOGUE_VARIANT_COUNT, COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, CAPTURE_REVIEW_IDS, REPEAT_CAPTURE_COACHING, CHANGE_REQUEST_BONUS, STATUS_ACK_GRID_RADIUS, STATUS_ESCALATION_SECTOR_RADIUS, FIELD_SIGNAL_QUIET_SECONDS, FIELD_SIGNAL_BREAKAWAY_BONUS, DELIVERY_FAMILY_CAPS, TENSION_DIRECTOR_MAX_INTERCEPTS, PREDATOR_TACTIC_MIN_DISTANCE, PREDATOR_TACTIC_MAX_DISTANCE, MAX_MOWER_WORLD_PARTICLES, MAX_PLAYER_GROUND_RESPONSES, MAX_WORLD_EFFECTS, MAX_SCREEN_PARTICLES, VERTICAL_PASS_MIN_LEAD, VERTICAL_PASS_MAX_LEAD, SHED_EXIT, DRAIN_EXIT, NIGHT_ORDER_ACTIONS, QUIET_LOG_DURATION, FOOTING_HAZARD_ZONES, fieldSignalBreakawayMissFocusDefers, fieldSignalBreakawayRewardPresentation, fieldSignalBreakawayRailPresentation, NOISE_HAZARD_TYPES, COURSE_NOISE_HAZARDS, COURSE_OBSTACLES, activeKeyPoint, activeSprinklerPoint, distractionSearchContext, fieldBreakawayRouteLabels, fieldBreakawayHoldPanelPresentation, fieldBreakawayHoldOwnsBottomRail, fieldBreakawayMapHoldPresentation, fieldBreakawayMapRefreshKey, fieldSignalBreakawayMissPresentation, fieldSignalResolutionNavigationHandoff, statusRequestSpatialPresentation, fieldActionCommitmentPreview, fieldActionCommitmentRiskPresentation, freshFieldCommitmentPressure, fieldCommitmentPressureTransition, interactionPromptRelationship, readyInteractionFocusPresentation, footingHazardAdvisoryFocusPresentation, state, cleanBreakDefeatPresentation, cleanBreakHudPresentation, calculateRunResult, keyboardBindingLabel, pursuitIntensityHelpPresentation, objectiveActionRangePresentation, immediateRouteActionPresentation, cameraRelativeMovement, footingHazardRouteSuppressedAfterClear, footingNavigationOverrideFromGuidance, nearestObstacleClearance, lineBlockerBetween, obstacleAtPosition, shedApproachReadabilityState, directionFromPlayer, footingHazardThreatCaptionSpec, convergedThreatCaptions, joeBarkSubtitlePresentation, joeObstacleOnSegment, planJoeRoute, planObjectiveApproach, joePursuitIntensityMultiplier, immediateRouteMarkerHierarchyPresentation, collisionStateBannerRelationship, forwardImmediateRouteCameraPresentation, rearImmediateRouteHandoffPresentation, collisionRecoveryWorldRoutePresentation, footingHazardRouteWorldSamples, clipFootingRouteSegment, visiblePathLanternCount, tutorialBriefingViewportPresentation, riskPremiumAwardPresentation, changeRequestHudStatus, fieldBreakawayTarget, stationPlan, frame } = env;
  /**
   * Validates that each authored slowdown patch retains at least one clear
   * full-speed bypass using the same collision ellipses as live navigation.
   */
  function staticFootingBypassReadiness(
    zone,
  ) {
    const alternatives = [];
    for (const side of [-1, 1]) {
      let best = null;
      for (const margin of [9, 15, 21, 27]) {
        const laneX = clamp(
          zone.x +
            side *
              (zone.radiusX + margin),
          -COURSE_MAX_X + 7,
          COURSE_MAX_X - 7,
        );
        const entry = {
          x: laneX,
          y:
            zone.y -
            zone.radiusY * 0.62,
        };
        const middle = {
          x: laneX,
          y: zone.y + 1,
        };
        const exit = {
          x: laneX,
          y:
            zone.y +
            zone.radiusY + 9,
        };
        const minimumClearance =
          Math.min(
            nearestObstacleClearance(
              entry,
            ),
            nearestObstacleClearance(
              middle,
            ),
            nearestObstacleClearance(
              exit,
            ),
          );
        const blocker =
          joeObstacleOnSegment(
            entry,
            exit,
            PLAYER_COLLISION_RADIUS +
              0.9,
          );
        const valid =
          minimumClearance >
            PLAYER_COLLISION_RADIUS +
              0.7 &&
          !blocker;
        const candidate = {
          side:
            side < 0
              ? "left"
              : "right",
          margin,
          laneX,
          minimumClearance: Number(
            minimumClearance.toFixed(2),
          ),
          blockerId:
            blocker?.id || null,
          valid,
        };
        if (
          !best ||
          (
            candidate.valid &&
            !best.valid
          ) ||
          candidate.minimumClearance >
            best.minimumClearance
        ) {
          best = candidate;
        }
      }
      alternatives.push(best);
    }
    return {
      id: zone.id,
      valid:
        alternatives.some(
          (alternative) =>
            alternative.valid,
        ),
      alternatives,
    };
  }

  /**
   * Runs the release-candidate spatial and systems contract without mutating
   * the live run. Expensive route sampling is opt-in through the audit hook.
   */
  function releaseReadinessSummary() {
    const checks = [];
    const addCheck = (
      id,
      passed,
      evidence,
    ) => {
      checks.push({
        id,
        passed: Boolean(passed),
        evidence,
      });
    };
    const obstacleIds =
      COURSE_OBSTACLES.map(
        (obstacle) => obstacle.id,
      );
    const blockingObstacles =
      COURSE_OBSTACLES.filter(
        (obstacle) => obstacle.blocks,
      );
    const hiddenCollisionChildren =
      blockingObstacles.filter(
        (obstacle) =>
          obstacle.draw === false,
      );
    const drainScene=window.RCScene3D?.stats();
    const benchArtAudit = auditBenchCollisionArt(blockingObstacles,
      drainScene?.deadGreenRefuge?.collisionArt, window.RCQuality.scale);
    const drainArtAudit=auditDrainCollisionArt(blockingObstacles,
      [...(drainScene?.pixelWorld?.drainCollisionArt||[]),...(drainScene?.exitMechanisms?.collisionArt||[])],window.RCQuality.scale);
    const hiddenChildrenOwned =
      hiddenCollisionChildren.every(
        (obstacle) =>
          Boolean(obstacle.tunnelWing) ||
          obstacle.kind === "station-plinth" ||
          obstacle.kind === "zone-sign" ||
          benchArtAudit.some(entry=>entry.id===obstacle.id&&entry.passed) ||
          drainArtAudit.some(entry=>entry.id===obstacle.id&&entry.passed) ||
          obstacle.id.startsWith(
            "shed-",
          ),
      );
    addCheck(
      "collision_ids_unique",
      new Set(obstacleIds).size ===
        obstacleIds.length,
      `${obstacleIds.length} authored obstacles`,
    );
    addCheck(
      "collision_footprints_valid",
      blockingObstacles.every(
        (obstacle) => {
          const axes =
            obstacleFootprintAxes(
              obstacle,
            );
          return (
            axes.x > 0 &&
            axes.y > 0 &&
            obstacle.x >=
              -COURSE_MAX_X &&
            obstacle.x <=
              COURSE_MAX_X &&
            obstacle.y >=
              COURSE_MIN_Y &&
            obstacle.y <=
              COURSE_LENGTH
          );
        },
      ),
      `${blockingObstacles.length} blocking ellipses use positive authored axes`,
    );
    addCheck(
      "hidden_collision_owned_by_parent_art",
      hiddenChildrenOwned,
      {children:hiddenCollisionChildren.map(obstacle=>obstacle.id),benchArt:benchArtAudit,drainArt:drainArtAudit},
    );
    const changeRequestHudPreview = {
      available: changeRequestHudStatus(
        {
          appealUsed: false,
          changeRequestCollected: false,
        },
        false,
      ),
      secured: changeRequestHudStatus(
        {
          appealUsed: false,
          changeRequestCollected: true,
        },
        false,
      ),
      appealReady: changeRequestHudStatus(
        {
          appealUsed: false,
          changeRequestCollected: true,
        },
        true,
      ),
      appealed: changeRequestHudStatus(
        {
          appealUsed: true,
          changeRequestCollected: false,
        },
        false,
      ),
    };
    addCheck(
      "unfiled_change_request_hud_truth",
      changeRequestHudPreview.available ===
        `CR ◇ +${CHANGE_REQUEST_BONUS}` &&
        changeRequestHudPreview.secured ===
          `CR ✓ BANK +${CHANGE_REQUEST_BONUS}` &&
        changeRequestHudPreview.appealReady ===
          "CR ! APPEAL READY" &&
        changeRequestHudPreview.appealed ===
          "CR X APPEALED",
      {
        states: changeRequestHudPreview,
        filesOnEscape: true,
        rule:
          "secured_change_request_copy_keeps_the_unfiled_bank_condition_visible_until_exit_or_appeal",
      },
    );
    const tensionOmenPreview = {
      key: "tension_omen",
      text:
        "GRASS FOLDS TOWARD THE MOWER",
      category: "world",
    };
    const directorEchoPreview = {
      key: "director_echo",
      text:
        "MOWER ECHOES ACROSS THE COURSE",
      category: "mower",
    };
    const unrelatedDangerPreview = {
      key: "incoming_ball",
      text: "INCOMING BALL",
      category: "danger",
    };
    const convergedDirectorPreview =
      convergedThreatCaptions(
        [
          tensionOmenPreview,
          directorEchoPreview,
          unrelatedDangerPreview,
        ],
      );
    const pairedDirectorPreview =
      convergedThreatCaptions(
        [
          tensionOmenPreview,
          directorEchoPreview,
        ],
      );
    const standaloneOmenPreview =
      convergedThreatCaptions(
        [tensionOmenPreview],
      );
    addCheck(
      "tension_director_signal_convergence",
      convergedDirectorPreview.length ===
        2 &&
        !convergedDirectorPreview.includes(
          tensionOmenPreview,
        ) &&
        convergedDirectorPreview.includes(
          directorEchoPreview,
        ) &&
        convergedDirectorPreview.includes(
          unrelatedDangerPreview,
        ) &&
        pairedDirectorPreview.length ===
          1 &&
        pairedDirectorPreview[0] ===
          directorEchoPreview &&
        standaloneOmenPreview.length ===
          1 &&
        standaloneOmenPreview[0] ===
          tensionOmenPreview,
      {
        quietWindow:
          convergedDirectorPreview.map(
            (caption) => caption.key,
          ),
        pairedBeat:
          pairedDirectorPreview.map(
            (caption) => caption.key,
          ),
        standaloneOmen:
          standaloneOmenPreview.map(
            (caption) => caption.key,
          ),
        gameplayEffect: "none",
        rule:
          "one_director_beat_keeps_one_directional_mower_caption_while_unrelated_danger_and_standalone_omens_remain_intact",
      },
    );
    const compactBriefingPreview =
      tutorialBriefingViewportPresentation(
        655,
        369,
      );
    const desktopBriefingPreview =
      tutorialBriefingViewportPresentation(
        1209,
        673,
        false,
      );
    addCheck(
      "compact_survival_briefing_readability",
      compactBriefingPreview.compact &&
        compactBriefingPreview.layout ===
          "compact_readable_rows" &&
        compactBriefingPreview.density ===
          "three_decision_rows_two_control_lines" &&
        compactBriefingPreview
          .criticalFontFloor >= 14 &&
        compactBriefingPreview.panel.x >=
          0 &&
        compactBriefingPreview.panel.y >=
          0 &&
        compactBriefingPreview.panel.x +
          compactBriefingPreview.panel.width <=
          WIDTH &&
        compactBriefingPreview.panel.y +
          compactBriefingPreview.panel.height <=
          HEIGHT &&
        !desktopBriefingPreview.compact &&
        desktopBriefingPreview.layout ===
          "desktop_visual_dossier",
      {
        compact:
          compactBriefingPreview,
        desktop:
          desktopBriefingPreview,
        compactSections: [
          "assignment_context",
          "three_decision_rows",
          "two_input_aware_control_lines",
          "start_action",
        ],
        desktopPreserved: true,
        rule:
          "small_screens_receive_fewer_larger_instructions_while_desktop_keeps_the_full_visual_dossier",
      },
    );
    const fieldCommitmentPreviews =
      NIGHT_ORDER_ACTIONS.map(
        (action) => ({
          actionId: action.id,
          preview:
            fieldActionCommitmentPreview(
              action,
            ),
        }),
      );
    addCheck(
      "field_action_commitment_preview",
      fieldCommitmentPreviews.every(
        ({ preview }) =>
          Boolean(preview) &&
          Boolean(preview.coverId) &&
          Boolean(preview.coverLabel) &&
          (preview.kind === "quiet_field_check_commitment"
            ? preview.tactic.active &&
              preview.noiseSeconds === 0 && (preview.tactic.tactic === "remote_diversion" ||
                (preview.tactic.tactic === "quiet_stamp" && preview.tactic.holdSeconds === QUIET_LOG_DURATION)) &&
              preview.text.includes("NO SIGNAL") && !preview.text.includes("JOE WILL VERIFY")
            : preview.noiseSeconds > 0 &&
          preview.text.includes(
            "JOE WILL VERIFY",
          ) &&
          preview.text.includes(
            preview.coverLabel,
          )) &&
          preview.noiseSeconds <= NIGHT_ORDER_ACTIONS.find(a => fieldBreakawayTarget(a).coverId === preview.coverId).noiseSeconds,
      ),
      {
        actions:
          fieldCommitmentPreviews,
        consumers: [
          "authoritative_interaction_owner",
          "bottom_action_rail",
          "render_game_to_text",
        ],
        rule:
          "every_loud_mandatory_check_names_its_duration_and_existing_breakaway_cover_before_activation",
      },
    );
    const lowPressureCommitmentPreview =
      fieldActionCommitmentPreview(
        NIGHT_ORDER_ACTIONS[0],
        { mode: "patrol", alert: 0 },
        {
          distance: 112,
          mode: "patrol",
          alert: 0,
          hasLineOfSight: false,
        },
      );
    const highPressureCommitmentPreview =
      fieldActionCommitmentPreview(
        NIGHT_ORDER_ACTIONS[1],
        { mode: "search", alert: 0.72 },
        {
          distance: 45,
          mode: "search",
          alert: 0.72,
          hasLineOfSight: false,
        },
      );
    const divertedCommitmentPreview =
      fieldActionCommitmentPreview(
        NIGHT_ORDER_ACTIONS[0],
        {
          mode: "investigate",
          alert: 0.18,
        },
        {
          distance: 119,
          mode: "investigate",
          alert: 0.18,
          hasLineOfSight: false,
        },
      );
    const criticalCommitmentPreview =
      fieldActionCommitmentPreview(
        NIGHT_ORDER_ACTIONS[2],
        { mode: "chase", alert: 1 },
        {
          distance: 18,
          mode: "chase",
          alert: 1,
          hasLineOfSight: true,
        },
      );
    addCheck(
      "loud_station_commitment_pressure_read",
      lowPressureCommitmentPreview
        .risk.tier === "low" &&
        lowPressureCommitmentPreview
          .risk.localText ===
          "LOW PRESSURE // JOE 112m" &&
        lowPressureCommitmentPreview
          .risk.accentColor ===
          "#78cfa5" &&
        lowPressureCommitmentPreview
          .risk.groundRing.fillColor ===
          "rgba(120,207,165,0.075)" &&
        lowPressureCommitmentPreview
          .risk.groundRing.motion ===
          "steady" &&
        highPressureCommitmentPreview
          .risk.tier === "high" &&
        highPressureCommitmentPreview
          .risk.localText ===
          "HIGH RISK // JOE 45m" &&
        highPressureCommitmentPreview
          .risk.accentColor ===
          "#e8a55d" &&
        highPressureCommitmentPreview
          .risk.groundRing.pulseHz >
          lowPressureCommitmentPreview
            .risk.groundRing.pulseHz &&
        highPressureCommitmentPreview
          .risk.groundRing.motion ===
          "urgent" &&
        divertedCommitmentPreview
          .risk.tier === "watch" &&
        divertedCommitmentPreview
          .risk.localText ===
          "WATCH JOE // JOE 119m" &&
        divertedCommitmentPreview
          .risk.groundRing.motion ===
          "watchful" &&
        (highPressureCommitmentPreview.kind === "quiet_field_check_commitment"
          ? highPressureCommitmentPreview.text.includes(`${QUIET_LOG_DURATION}s`) &&
            highPressureCommitmentPreview.text.includes("NO SIGNAL")
          : highPressureCommitmentPreview.text.includes(`${stationPlan(NIGHT_ORDER_ACTIONS[1]).signalSeconds.toFixed(1)}s`) &&
            highPressureCommitmentPreview.text.includes("SERVICE CART")) &&
        criticalCommitmentPreview
          .risk.tier === "critical" &&
        criticalCommitmentPreview
          .risk.localText ===
          "CRITICAL // JOE 18m" &&
        criticalCommitmentPreview
          .risk.groundRing.pulseHz >
          highPressureCommitmentPreview
            .risk.groundRing.pulseHz &&
        criticalCommitmentPreview
          .risk.groundRing.fillColor ===
          "rgba(240,116,65,0.13)" &&
        !criticalCommitmentPreview
          .risk.blocksInteraction &&
        criticalCommitmentPreview
          .risk.gameplayEffect ===
          "none" &&
        highPressureCommitmentPreview
          .risk.visualChannels.includes(
            "generated_station_pressure_label",
          ) &&
        highPressureCommitmentPreview
          .risk.visualChannels.includes(
            "bottom_action_frame",
          ) &&
        criticalCommitmentPreview
          .risk.rule ===
          "pressure_informs_the_wait_or_commit_decision_rewards_long_range_diversion_and_never_removes_player_agency",
      {
        low:
          lowPressureCommitmentPreview.risk,
        high:
          highPressureCommitmentPreview.risk,
        diverted:
          divertedCommitmentPreview.risk,
        critical:
          criticalCommitmentPreview.risk,
        consumers: [
          "in_reach_world_marker",
          "interaction_ground_ring",
          "bottom_action_frame",
          "render_game_to_text",
        ],
        rule:
          "the_loud_action_remains_available_while_current_joe_pressure_makes_wait_or_commit_a_legible_choice",
        visualRule:
          "outline_fill_and_motion_share_one_pressure_tier_while_reduced_motion_holds_the_ring_static",
      },
    );
    let pressureTransition =
      fieldCommitmentPressureTransition(
        freshFieldCommitmentPressure(),
        "low",
        "audit-bell",
        0.016,
      );
    const pressureEscalationStarted =
      fieldCommitmentPressureTransition(
        pressureTransition,
        "high",
        "audit-bell",
        0.08,
      );
    const pressureBoundaryRecovered =
      fieldCommitmentPressureTransition(
        pressureEscalationStarted,
        "low",
        "audit-bell",
        0.03,
      );
    pressureTransition =
      fieldCommitmentPressureTransition(
        pressureBoundaryRecovered,
        "high",
        "audit-bell",
        0.1,
      );
    const pressureEscalated =
      fieldCommitmentPressureTransition(
        pressureTransition,
        "high",
        "audit-bell",
        0.09,
      );
    const pressureCritical =
      fieldCommitmentPressureTransition(
        pressureEscalated,
        "critical",
        "audit-bell",
        0.001,
      );
    const pressureRecoveryStarted =
      fieldCommitmentPressureTransition(
        pressureCritical,
        "watch",
        "audit-bell",
        0.2,
      );
    const pressureRecovered =
      fieldCommitmentPressureTransition(
        pressureRecoveryStarted,
        "watch",
        "audit-bell",
        0.19,
      );
    const pressureRetargeted =
      fieldCommitmentPressureTransition(
        pressureRecovered,
        "low",
        "field-log",
        0.016,
      );
    const stabilizedPressurePreview =
      fieldActionCommitmentRiskPresentation(
        { mode: "search", alert: 0.72 },
        {
          distance: 77.8,
          mode: "search",
          alert: 0.72,
          hasLineOfSight: false,
        },
        "watch",
      );
    addCheck(
      "loud_station_pressure_transition_stability",
      pressureEscalationStarted.tier ===
        "low" &&
        pressureEscalationStarted
          .pendingTier === "high" &&
        pressureBoundaryRecovered.tier ===
          "low" &&
        pressureBoundaryRecovered
          .pendingTier === null &&
        pressureEscalated.tier ===
          "high" &&
        pressureEscalated.changes === 1 &&
        pressureCritical.tier ===
          "critical" &&
        pressureCritical.changes === 2 &&
        pressureRecoveryStarted.tier ===
          "critical" &&
        pressureRecoveryStarted
          .pendingTier === "watch" &&
        pressureRecovered.tier ===
          "watch" &&
        pressureRecovered.changes === 3 &&
        pressureRetargeted.targetId ===
          "field-log" &&
        pressureRetargeted.tier ===
          "low" &&
        stabilizedPressurePreview.tier ===
          "watch" &&
        stabilizedPressurePreview.rawTier ===
          "high" &&
        stabilizedPressurePreview
          .transitionPending &&
        pressureRecovered.rule ===
          "brief_boundary_motion_cannot_chatter_the_station_surface_while_critical_danger_escalates_immediately",
      {
        boundaryAttempt:
          pressureEscalationStarted,
        boundaryRecovered:
          pressureBoundaryRecovered,
        escalated:
          pressureEscalated,
        critical:
          pressureCritical,
        recoveryPending:
          pressureRecoveryStarted,
        recovered:
          pressureRecovered,
        retargeted:
          pressureRetargeted,
        stabilizedPresentation:
          stabilizedPressurePreview,
        consumers: [
          "generated_station_ground_ring",
          "generated_station_pressure_label",
          "bottom_action_frame",
          "render_game_to_text",
        ],
        gameplayEffect: "none",
        rule:
          "fast_escalation_slow_recovery_and_immediate_critical_keep_pressure_legible_without_threshold_chatter",
      },
    );

    const origin = { x: 0, y: 8 };
    const targetDefinitions = [
      ...NIGHT_ORDER_ACTIONS.map(
        (target) => ({
          id: target.id,
          target,
        }),
      ),
      {
        id: "shed-key",
        target: activeKeyPoint(),
      },
      {
        id: "drain-valve",
        target:
          activeSprinklerPoint(),
      },
      {
        id: "maintenance-shed",
        target: SHED_EXIT,
      },
      {
        id: "drain-exit",
        target: DRAIN_EXIT,
      },
    ];
    const targetRoutes =
      targetDefinitions.map(
        (definition) => {
          const approach =
            planObjectiveApproach(
              definition.target,
              origin,
            );
          const interactionDistance =
            worldDistance(
              approach.point,
              definition.target,
            );
          return {
            id: definition.id,
            reachable:
              approach.path.length > 0 &&
              interactionDistance <
                definition.target.radius,
            waypoints:
              approach.path.length,
            interactionDistance: Number(
              interactionDistance.toFixed(
                2,
              ),
            ),
            radius:
              definition.target.radius,
            clearance: Number(
              approach.clearance.toFixed(
                2,
              ),
            ),
          };
        },
      );
    addCheck(
      "all_required_targets_reachable",
      targetRoutes.every(
        (target) => target.reachable,
      ),
      targetRoutes,
    );
    const shedApproach =
      shedApproachReadabilityState();
    addCheck(
      "shed_approach_clear",
      shedApproach.clear &&
        shedApproach
          .interactionReachable,
      shedApproach,
    );

    const footingBypasses =
      FOOTING_HAZARD_ZONES.map(
        staticFootingBypassReadiness,
      );
    addCheck(
      "slow_footing_has_clear_bypasses",
      footingBypasses.every(
        (bypass) => bypass.valid,
      ),
      footingBypasses,
    );
    const footingThreatJoePreview = {
      x: 84,
      y: -18,
    };
    const footingThreatPreview =
      // A fixed, sighted preview: the release gate must not depend on where the player stands.
      footingHazardThreatCaptionSpec(
        {
          joe: footingThreatJoePreview,
          hasLineOfSight: true,
        },
        { x: 0, y: 0 },
      );
    addCheck(
      "footing_entry_signal_role_separation",
      footingThreatPreview.text ===
        "JOE KEEPS MOVING" &&
        footingThreatPreview.source ===
          footingThreatJoePreview &&
        footingThreatPreview.category ===
          "mower" &&
        footingThreatPreview.role ===
          "joe_bearing" &&
        directionFromPlayer(
          footingThreatPreview.source,
          { x: 0, y: 0 },
        ) === "RIGHT",
      {
        caption:
          footingThreatPreview.text,
        threatRole:
          footingThreatPreview.role,
        threatDirection:
          directionFromPlayer(
            footingThreatPreview.source,
            { x: 0, y: 0 },
          ),
        escapeRole: "safe_route",
        gameplayEffect: "none",
        rule:
          "footing_contact_or_observed_joe_bearing_complements_safe_exit",
      },
    );
    const footingNavigationPreview =
      footingNavigationOverrideFromGuidance(
        {
          active: true,
          zone: {
            id: "pond-mud",
            name: "IRRIGATION MUD",
            kind: "mud",
          },
          selected: {
            valid: true,
            side: -1,
            sideLabel: "LEFT",
            entry: {
              x: -19,
              y: 214.7,
            },
            middle: {
              x: -19,
              y: 225,
            },
            exit: {
              x: -19,
              y: 248,
            },
            minimumClearance: 6.69,
          },
        },
        {
          targetId: "field-log",
          targetLabel: "FIELD LOG",
        },
      );
    addCheck(
      "footing_escape_navigation_ownership",
      footingNavigationPreview
        ?.owner ===
        "footing_hazard_escape" &&
        footingNavigationPreview
          .instruction ===
          "CLEAR LEFT" &&
        footingNavigationPreview
          .direction ===
          "BEAR LEFT" &&
        footingNavigationPreview
          .objectiveTargetId ===
          "field-log" &&
        footingNavigationPreview
          .route.length === 3 &&
        footingNavigationPreview
          .handoff.includes(
            "resume_same_objective",
          ) &&
        footingNavigationPreview
          .rule ===
          "one_immediate_route_owner_short_horizon_before_long_horizon",
      footingNavigationPreview,
    );
    const deferredKeyMarkerPreview =
      immediateRouteMarkerHierarchyPresentation(
        "shed-key",
        false,
        footingNavigationPreview,
      );
    const deferredObjectiveMarkerPreview =
      immediateRouteMarkerHierarchyPresentation(
        "field-log",
        false,
        footingNavigationPreview,
      );
    const inReachMarkerPreview =
      immediateRouteMarkerHierarchyPresentation(
        "shed-key",
        true,
        footingNavigationPreview,
      );
    const restoredMarkerPreview =
      immediateRouteMarkerHierarchyPresentation(
        "shed-key",
        false,
        null,
      );
    addCheck(
      "immediate_route_world_marker_ownership",
      deferredKeyMarkerPreview.deferred &&
        deferredObjectiveMarkerPreview.deferred &&
        deferredKeyMarkerPreview
          .markerAlpha === 0 &&
        deferredKeyMarkerPreview
          .physicalArtRetained &&
        deferredKeyMarkerPreview
          .interactionFootprintRetained &&
        !inReachMarkerPreview.deferred &&
        inReachMarkerPreview
          .inReachOverride &&
        !restoredMarkerPreview.deferred &&
        restoredMarkerPreview
          .markerAlpha === 1 &&
        !restoredMarkerPreview
          .inReachOverride,
      {
        distantOptional:
          deferredKeyMarkerPreview,
        distantObjective:
          deferredObjectiveMarkerPreview,
        inReachInteraction:
          inReachMarkerPreview,
        afterLocalRouteClears:
          restoredMarkerPreview,
        rule:
          "one_short_horizon_route_owns_navigation_plaques_without_hiding_physical_props_or_reachable_actions",
      },
    );
    const pausedCollisionActionPreview =
      immediateRouteActionPresentation(
        {
          active: true,
          instruction:
            "CLEAR LEFT",
          targetLabel:
            "GROUNDS CART CLEAR",
          obstacleId:
            "service-cart",
          remainingDistance: 6.48,
          color: "#d9a55d",
        },
        null,
      );
    const pausedFootingActionPreview =
      immediateRouteActionPresentation(
        null,
        {
          ...footingNavigationPreview,
          distanceToClear: 26.73,
        },
      );
    const pausedOrdinaryActionPreview =
      immediateRouteActionPresentation(
        null,
        null,
      );
    addCheck(
      "pause_immediate_route_action_continuity",
      pausedCollisionActionPreview
        ?.phase ===
        "collision_recovery" &&
        pausedCollisionActionPreview
          .text ===
          "CLEAR LEFT // GROUNDS CART CLEAR 7m" &&
        pausedCollisionActionPreview
          .routeOwner ===
          "collision_recovery" &&
        pausedFootingActionPreview
          ?.phase ===
          "footing_escape" &&
        pausedFootingActionPreview
          .text ===
          "CLEAR LEFT // MUD EXIT 27m" &&
        pausedFootingActionPreview
          .routeOwner ===
          "footing_hazard_escape" &&
        pausedOrdinaryActionPreview ===
          null,
      {
        collision:
          pausedCollisionActionPreview,
        footing:
          pausedFootingActionPreview,
        ordinary:
          pausedOrdinaryActionPreview,
        consumers: [
          "live_objective_dossier",
          "pause_modal",
          "paused_settings_context",
          "render_game_to_text",
        ],
        rule:
          "the_frozen_next_action_matches_the_visible_short_horizon_route_then_returns_to_the_preserved_objective_after_clearance",
      },
    );
    const forwardRouteCameraPreview =
      forwardImmediateRouteCameraPresentation(
        0,
      );
    const rearRouteCameraPreview =
      forwardImmediateRouteCameraPresentation(
        1,
      );
    const rearCollisionHandoffPreview =
      rearImmediateRouteHandoffPresentation(
        1,
        pausedCollisionActionPreview,
      );
    const rearFootingHandoffPreview =
      rearImmediateRouteHandoffPresentation(
        1,
        pausedFootingActionPreview,
      );
    addCheck(
      "rear_view_immediate_route_handoff",
      forwardRouteCameraPreview
        .routeVisible &&
        forwardRouteCameraPreview
          .routeAlpha === 1 &&
        !rearRouteCameraPreview
          .routeVisible &&
        rearRouteCameraPreview
          .routeAlpha === 0 &&
        rearCollisionHandoffPreview
          .visible &&
        rearCollisionHandoffPreview
          .bodyInstruction ===
          "BODY LEFT" &&
        rearCollisionHandoffPreview
          .targetLabel ===
          "GROUNDS CART CLEAR" &&
        rearCollisionHandoffPreview
          .worldRouteDeferred &&
        rearCollisionHandoffPreview
          .mapRetained &&
        rearFootingHandoffPreview
          .visible &&
        rearFootingHandoffPreview
          .bodyInstruction ===
          "BODY LEFT" &&
        rearFootingHandoffPreview
          .targetLabel ===
          "MUD EXIT" &&
        rearFootingHandoffPreview
          .worldRouteDeferred &&
        rearFootingHandoffPreview
          .movementBodyRelative,
      {
        forwardCamera:
          forwardRouteCameraPreview,
        rearCamera:
          rearRouteCameraPreview,
        collision:
          rearCollisionHandoffPreview,
        footing:
          rearFootingHandoffPreview,
        consumers: [
          "collision_clearance_world_route",
          "footing_escape_world_route",
          "rear_view_handoff_panel",
          "course_map",
          "render_game_to_text",
        ],
        rule:
          "rear_camera_never_mirrors_a_body_relative_forward_route_and_the_exact_local_decision_remains_available_until_forward_view_returns",
      },
    );
    const footingRouteSamplesPreview =
      footingHazardRouteWorldSamples(
        {
          active: true,
          visible: true,
          selected: {
            valid: true,
            entry: {
              x: -19,
              y: 214.7,
            },
            middle: {
              x: -19,
              y: 225,
            },
            exit: {
              x: -19,
              y: 248,
            },
          },
        },
        {
          x: 22,
          y: 223,
        },
      );
    const footingClippedIngressPreview =
      clipFootingRouteSegment(
        {
          x: WIDTH * 0.5,
          y: HEIGHT - 180,
        },
        {
          x: -245,
          y: HEIGHT - 141,
        },
      );
    addCheck(
      "footing_escape_world_route_continuity",
      footingRouteSamplesPreview.length ===
        4 &&
        footingRouteSamplesPreview[0]
          .role === "player" &&
        footingRouteSamplesPreview[3]
          .role === "exit" &&
        Boolean(
          footingClippedIngressPreview,
        ) &&
        footingClippedIngressPreview
          .clipped === true &&
        Math.abs(
          footingClippedIngressPreview
            .end.x - 38,
        ) < 0.01,
      {
        samples:
          footingRouteSamplesPreview.map(
            (sample) => sample.role,
          ),
        clippedIngress:
          Boolean(
            footingClippedIngressPreview,
          ),
        ingressEndsAtCourseEdge:
          footingClippedIngressPreview
            ? Math.abs(
                footingClippedIngressPreview
                  .end.x - 38,
              ) < 0.01
            : false,
        presentation:
          "active escape starts at the player, preserves wide offscreen segments at the course edge, and returns to a grounded exit marker",
      },
    );
    const clearedFootingPreview = {
      id: "pond-mud",
      y: 224,
      radiusY: 15,
    };
    addCheck(
      "footing_escape_post_clear_handoff",
      footingHazardRouteSuppressedAfterClear(
        clearedFootingPreview,
        false,
        {
          x: -24,
          y: 223,
        },
        {
          footingRecoveryZoneId:
            "pond-mud",
        },
      ) &&
        !footingHazardRouteSuppressedAfterClear(
          clearedFootingPreview,
          true,
          {
            x: 20,
            y: 224,
          },
          {
            footingRecoveryZoneId:
              "pond-mud",
          },
        ) &&
        !footingHazardRouteSuppressedAfterClear(
          clearedFootingPreview,
          false,
          {
            x: -24,
            y: 205,
          },
          {
            footingRecoveryZoneId:
              "pond-mud",
          },
        ),
      {
        clearedPatch:
          "pond-mud",
        forwardExitSuppressed: true,
        activeReentryRestores: true,
        backtrackToEntryRestores: true,
        presentation:
          "the cleared local bypass yields completely to the resumed objective unless the player genuinely returns toward the patch entry",
      },
    );
    addCheck(
      "slow_footing_has_distinct_costs_and_art",
      FOOTING_HAZARD_ZONES.every(
        (zone) =>
          zone.speedMultiplier > 0 &&
          zone.speedMultiplier < 1 &&
          zone.noiseFloor > 0 &&
          FOOTING_HAZARD_ART_CELL_BY_KIND.has(
            zone.kind,
          ),
      ),
      FOOTING_HAZARD_ZONES.map(
        (zone) => ({
          id: zone.id,
          kind: zone.kind,
          speedMultiplier:
            zone.speedMultiplier,
          noiseFloor:
            zone.noiseFloor,
        }),
      ),
    );
    addCheck(
      "noise_hazards_use_authored_art",
      COURSE_NOISE_HAZARDS.every(
        (hazard) =>
          Boolean(
            NOISE_HAZARD_TYPES[
              hazard.kind
            ],
          ),
      ),
      `${COURSE_NOISE_HAZARDS.length} route hazards`,
    );
    addCheck(
      "objective_art_contract",
      NIGHT_ORDER_ACTIONS.length === 3 &&
        NIGHT_ORDER_OBJECTIVE_CELLS.length ===
          NIGHT_ORDER_ACTIONS.length,
      "three generated field stations plus generated key, valve, shed, and drain art",
    );
    const fieldSignalBreakaways =
      NIGHT_ORDER_ACTIONS.map(
        (action) => {
          const target =
            fieldBreakawayTarget(action);
          const route = target
            ? planJoeRoute(
                action,
                target,
                PLAYER_COLLISION_RADIUS,
              )
            : [];
          const sightBlocker = target
            ? lineBlockerBetween(
                action,
                target,
              )
            : null;
          const targetBlocked = target
            ? obstacleAtPosition(
                target.x,
                target.y,
              )
            : null;
          const breakDistance = target
            ? worldDistance(
                action,
                target,
              )
            : Infinity;
          const minimumSignalSeconds =
            breakDistance / 14 +
            FIELD_SIGNAL_QUIET_SECONDS +
            0.55;
          return {
            id: action.id,
            valid:
              Boolean(target) &&
              route.length > 0 &&
              !targetBlocked &&
              sightBlocker ===
                target.coverId &&
              breakDistance <= 90 &&
              action.noiseSeconds >=
                minimumSignalSeconds,
            coverId:
              target?.coverId || null,
            sightBlocker,
            targetBlockedBy:
              targetBlocked?.id || null,
            routeWaypoints:
              route.length,
            signalSeconds:
              action.noiseSeconds,
            minimumSignalSeconds:
              Number(
                minimumSignalSeconds.toFixed(
                  2,
                ),
              ),
            breakDistance: target
              ? Number(
                  breakDistance.toFixed(2),
                )
              : null,
          };
        },
      );
    addCheck(
      "field_signal_breakaway_routes",
      fieldSignalBreakaways.every(
        (breakaway) =>
          breakaway.valid,
      ),
      fieldSignalBreakaways,
    );
    const fieldBreakawayLabelPreviews =
      NIGHT_ORDER_ACTIONS.map(
        (action) => {
          const route =
            fieldBreakawayRouteLabels(
              fieldBreakawayTarget(action),
              false,
            );
          const reached =
            fieldBreakawayRouteLabels(
              fieldBreakawayTarget(action),
              true,
            );
          const commitment =
            fieldActionCommitmentPreview(
              action,
            );
          return {
            actionId: action.id,
            coverLabel:
              fieldBreakawayTarget(action)
                .coverLabel,
            route,
            reached,
            commitmentText:
              commitment.text,
            valid:
              route.label ===
                "BREAK SIGNAL" &&
              route.reasonLabel ===
                "BREAK SIGNAL" &&
              route.shortLabel ===
                fieldBreakawayTarget(action)
                  .coverLabel &&
              route.destinationLabel ===
                fieldBreakawayTarget(action)
                  .coverLabel &&
              route.previewHandoff ===
                `BREAK TO ${fieldBreakawayTarget(action).coverLabel}` &&
              route.routeHandoff ===
                `${fieldBreakawayTarget(action).coverLabel} // NAMED COVER` &&
              (commitment.kind === "quiet_field_check_commitment"
                ? commitment.noiseSeconds === 0 && commitment.text.includes("NO SIGNAL")
                : commitment.text.includes(
                route.previewHandoff,
              )) &&
              reached.label ===
                "HOLD QUIET" &&
              reached.shortLabel ===
                "HOLD QUIET" &&
              reached.destinationLabel ===
                route.destinationLabel &&
              route.gameplayEffect ===
                "none" &&
              route.rule ===
                "commitment_preview_and_every_breakaway_navigation_channel_share_the_same_physical_cover_name",
          };
        },
      );
    addCheck(
      "field_signal_breakaway_destination_continuity",
      fieldBreakawayLabelPreviews.every(
        (preview) =>
          preview.valid,
      ),
      {
        actions:
          fieldBreakawayLabelPreviews,
        consumers: [
          "commitment_preview",
          "first_person_route_target",
          "rear_bearing",
          "course_map",
          "immediate_route_card",
          "render_game_to_text",
        ],
        gameplayEffect: "none",
        presentation:
          "BREAK SIGNAL remains the reason while every navigation channel names the authored cover destination promised before activation",
      },
    );
    const fieldSignalResolutionHandoffPreview =
      fieldSignalResolutionNavigationHandoff(
        {
          kind: "field_action",
          sourceId: "audit-bell",
        },
        {
          id: "field-log",
          shortLabel: "FIELD LOG",
        },
      );
    const inactiveSignalResolutionHandoffPreview =
      fieldSignalResolutionNavigationHandoff(
        {
          kind: "golf_ball",
          sourceId: "practice-ball",
        },
        {
          id: "field-log",
          shortLabel: "FIELD LOG",
        },
      );
    const cleanBreakRewardRailPreview =
      fieldSignalBreakawayRailPresentation(
        true,
        false,
      );
    const cleanBreakMissRailPreview =
      fieldSignalBreakawayRailPresentation(
        false,
        true,
      );
    addCheck(
      "field_signal_resolution_handoff_coherence",
      fieldSignalResolutionHandoffPreview.active &&
        fieldSignalResolutionHandoffPreview
          .sourceId ===
          "audit-bell" &&
        fieldSignalResolutionHandoffPreview
          .nextTargetId ===
          "field-log" &&
        fieldSignalResolutionHandoffPreview
          .nextTargetLabel ===
          "FIELD LOG" &&
        fieldSignalResolutionHandoffPreview
          .refreshNavigation &&
        fieldSignalResolutionHandoffPreview
          .invalidateMiniMap &&
        !inactiveSignalResolutionHandoffPreview
          .active &&
        cleanBreakRewardRailPreview.tone ===
          "clean_break_success" &&
        cleanBreakRewardRailPreview
          .borderColor ===
          "#78cfa5" &&
        cleanBreakRewardRailPreview
          .innerBorderColor ===
          "rgba(120,207,165,0.34)" &&
        cleanBreakMissRailPreview.tone ===
          "clean_break_miss" &&
        cleanBreakMissRailPreview
          .borderColor ===
          "#d87532" &&
        fieldSignalResolutionHandoffPreview
          .gameplayEffect ===
          "none",
      {
        resolution:
          fieldSignalResolutionHandoffPreview,
        unrelatedDistraction:
          inactiveSignalResolutionHandoffPreview,
        earnedRail:
          cleanBreakRewardRailPreview,
        missedRail:
          cleanBreakMissRailPreview,
        consumers: [
          "first_person_navigation_guide",
          "persistent_course_map",
          "clean_break_reward_rail",
          "render_game_to_text",
        ],
        presentation:
          "the completed hold rewards immediately in mint while the next authored route replaces HOLD QUIET on the same frame",
      },
    );
    addCheck(
      "field_signal_breakaway_reward_loop",
      FIELD_SIGNAL_QUIET_SECONDS >=
        0.75 &&
        FIELD_SIGNAL_BREAKAWAY_BONUS >
          0 &&
        DELIVERY_FAMILY_CAPS.field ===
          NIGHT_ORDER_ACTIONS.length &&
        Boolean(
          state.hole
            .fieldSignalBreakaway,
        ) &&
        Array.isArray(
          state.hole
            .fieldSignalBreakaway
            .completed,
        ),
      {
        quietSeconds:
          FIELD_SIGNAL_QUIET_SECONDS,
        baseBonus:
          FIELD_SIGNAL_BREAKAWAY_BONUS,
        familyCap:
          DELIVERY_FAMILY_CAPS.field,
        completed:
          state.hole
            .fieldSignalBreakaway
            .completed.slice(),
        attempts:
          state.hole
            .fieldSignalBreakaway
            .attempts,
        lastOutcome:
          state.hole
            .fieldSignalBreakaway
            .lastOutcome,
        rule:
          "Reach the named sight blocker, become still and quiet for the visible hold, then remain masked until the station signal expires.",
      },
    );
    const hiddenBreakawayHoldPreview =
      fieldBreakawayHoldPanelPresentation({
        reached: false,
      });
    const activeBreakawayHoldPreview =
      fieldBreakawayHoldPanelPresentation(
        {
          reached: true,
          quietSeconds:
            FIELD_SIGNAL_QUIET_SECONDS *
            0.5,
          quietRequiredSeconds:
            FIELD_SIGNAL_QUIET_SECONDS,
          quietReady: false,
          remainingSeconds: 3.4,
          coverLabel: "SOUTH HEDGE",
        },
        {
          moving: false,
          noise: 0.08,
        },
      );
    const maskedBreakawayHoldPreview =
      fieldBreakawayHoldPanelPresentation(
        {
          reached: true,
          quietSeconds:
            FIELD_SIGNAL_QUIET_SECONDS,
          quietRequiredSeconds:
            FIELD_SIGNAL_QUIET_SECONDS,
          quietReady: true,
          remainingSeconds: 2.1,
          coverLabel: "SOUTH HEDGE",
        },
        {
          moving: false,
          noise: 0.04,
        },
      );
    addCheck(
      "clean_break_hold_presentation",
      !hiddenBreakawayHoldPreview.visible &&
        activeBreakawayHoldPreview.visible &&
        activeBreakawayHoldPreview.title ===
          "MASK YOUR ROUTE" &&
        activeBreakawayHoldPreview.progress ===
          0.5 &&
        activeBreakawayHoldPreview
          .remainingLabel ===
          "JOE CHECK 3.4s" &&
        activeBreakawayHoldPreview
          .instruction.includes(
            "SOUTH HEDGE",
          ) &&
        activeBreakawayHoldPreview.panel.x >=
          0 &&
        activeBreakawayHoldPreview.panel.y >=
          0 &&
        activeBreakawayHoldPreview.panel.x +
            activeBreakawayHoldPreview.panel
              .width <=
          WIDTH &&
        activeBreakawayHoldPreview.panel.y +
            activeBreakawayHoldPreview.panel
              .height <=
          HEIGHT &&
        maskedBreakawayHoldPreview.visible &&
        maskedBreakawayHoldPreview.title ===
          "SIGNAL MASKED" &&
        maskedBreakawayHoldPreview.progress ===
          1 &&
        maskedBreakawayHoldPreview.color ===
          "#78cfa5" &&
        maskedBreakawayHoldPreview
          .progressLabel ===
          "MASK COMPLETE" &&
        activeBreakawayHoldPreview
          .gameplayEffect ===
          "none" &&
        activeBreakawayHoldPreview
          .presentation ===
          "screen_stable_named_cover_progress_panel_without_detached_debug_glyphs",
      {
        hidden:
          hiddenBreakawayHoldPreview,
        holding:
          activeBreakawayHoldPreview,
        masked:
          maskedBreakawayHoldPreview,
        rule:
          "one_grounded_hold_panel_carries_stillness_progress_signal_time_and_success_state",
      },
    );
    const fieldBreakawayHoldOwnershipPreview = {
      beforeCover:
        fieldBreakawayHoldOwnsBottomRail({
          reached: false,
        }),
      atCover:
        fieldBreakawayHoldOwnsBottomRail({
          reached: true,
        }),
    };
    addCheck(
      "field_breakaway_hold_panel_ownership",
      !fieldBreakawayHoldOwnershipPreview
        .beforeCover &&
        fieldBreakawayHoldOwnershipPreview
          .atCover,
      {
        ...fieldBreakawayHoldOwnershipPreview,
        suppresses: [
          "bottom_result_message",
          "bottom_night_order_handoff",
        ],
        retains: [
          "underlying_message_timer",
          "underlying_handoff_timer",
          "map_hold_state",
          "signal_gameplay",
        ],
        gameplayEffect: "none",
        rule:
          "one_reached_cover_one_hold_panel_no_duplicate_bottom_rail",
      },
    );
    const hiddenBreakawayMapHoldPreview =
      fieldBreakawayMapHoldPresentation({
        reached: false,
      });
    const activeBreakawayMapHoldPreview =
      fieldBreakawayMapHoldPresentation({
        reached: true,
        quietSeconds:
          FIELD_SIGNAL_QUIET_SECONDS *
          0.5,
        quietRequiredSeconds:
          FIELD_SIGNAL_QUIET_SECONDS,
        quietReady: false,
        coverLabel: "SOUTH HEDGE",
      });
    const maskedBreakawayMapHoldPreview =
      fieldBreakawayMapHoldPresentation({
        reached: true,
        quietSeconds:
          FIELD_SIGNAL_QUIET_SECONDS,
        quietRequiredSeconds:
          FIELD_SIGNAL_QUIET_SECONDS,
        quietReady: true,
        coverLabel: "SOUTH HEDGE",
      });
    addCheck(
      "clean_break_map_hold_continuity",
      !hiddenBreakawayMapHoldPreview.visible &&
        activeBreakawayMapHoldPreview.visible &&
        activeBreakawayMapHoldPreview.leftText ===
          "HOLD STILL" &&
        activeBreakawayMapHoldPreview.rightText ===
          "0.5/0.9s" &&
        activeBreakawayMapHoldPreview.progress ===
          0.5 &&
        activeBreakawayMapHoldPreview
          .destinationDistanceHidden &&
        maskedBreakawayMapHoldPreview.visible &&
        maskedBreakawayMapHoldPreview.leftText ===
          "MASKED" &&
        maskedBreakawayMapHoldPreview.rightText ===
          "STAY HIDDEN" &&
        maskedBreakawayMapHoldPreview.color ===
          "#78cfa5" &&
        maskedBreakawayMapHoldPreview.progress ===
          1 &&
        fieldBreakawayMapRefreshKey(null) ===
          "field_breakaway:none" &&
        fieldBreakawayMapRefreshKey({
          sourceId: "audit-bell",
          reached: false,
          quietReady: false,
        }) ===
          "field_breakaway:audit-bell:route" &&
        fieldBreakawayMapRefreshKey({
          sourceId: "audit-bell",
          reached: true,
          quietReady: false,
        }) ===
          "field_breakaway:audit-bell:hold" &&
        fieldBreakawayMapRefreshKey({
          sourceId: "audit-bell",
          reached: true,
          quietReady: true,
        }) ===
          "field_breakaway:audit-bell:masked" &&
        maskedBreakawayMapHoldPreview
          .gameplayEffect ===
          "none" &&
        maskedBreakawayMapHoldPreview
          .presentation ===
          "persistent_map_hands_off_from_cover_distance_to_hold_progress_then_masked_state",
      {
        beforeArrival:
          hiddenBreakawayMapHoldPreview,
        holding:
          activeBreakawayMapHoldPreview,
        masked:
          maskedBreakawayMapHoldPreview,
        cachePhases: [
          "field_breakaway:none",
          "field_breakaway:audit-bell:route",
          "field_breakaway:audit-bell:hold",
          "field_breakaway:audit-bell:masked",
        ],
        rule:
          "world_hold_panel_map_header_and_clean_break_state_share_one_reached_cover_truth",
      },
    );
    const inactiveBreakawayRewardPreview =
      fieldSignalBreakawayRewardPresentation(
        {
          rewardTimer: 0,
          rewardMessage: "",
        },
        null,
      );
    const deferredBreakawayRewardPreview =
      fieldSignalBreakawayRewardPresentation(
        {
          rewardTimer: 2.65,
          rewardMessage:
            "CLEAN BREAK — Joe verified the station, not your route.",
        },
        "predator_false_retreat",
      );
    const resumedBreakawayRewardPreview =
      fieldSignalBreakawayRewardPresentation(
        {
          rewardTimer: 2.65,
          rewardMessage:
            "CLEAN BREAK — Joe verified the station, not your route.",
        },
        null,
      );
    addCheck(
      "clean_break_reward_resume_continuity",
      !inactiveBreakawayRewardPreview.active &&
        !inactiveBreakawayRewardPreview.visible &&
        deferredBreakawayRewardPreview.active &&
        !deferredBreakawayRewardPreview.visible &&
        deferredBreakawayRewardPreview
          .timingPaused &&
        deferredBreakawayRewardPreview
          .deferredBy ===
          "predator_false_retreat" &&
        deferredBreakawayRewardPreview
          .remainingSeconds ===
          2.65 &&
        resumedBreakawayRewardPreview.active &&
        resumedBreakawayRewardPreview.visible &&
        !resumedBreakawayRewardPreview
          .timingPaused &&
        resumedBreakawayRewardPreview
          .deferredBy ===
          null &&
        resumedBreakawayRewardPreview
          .message.startsWith(
            "CLEAN BREAK",
          ) &&
        resumedBreakawayRewardPreview
          .gameplayEffect ===
          "none" &&
        resumedBreakawayRewardPreview
          .presentation ===
          "earned_clean_break_lesson_queues_beneath_urgent_survival_then_resumes_for_its_full_remaining_duration",
      {
        inactive:
          inactiveBreakawayRewardPreview,
        deferred:
          deferredBreakawayRewardPreview,
        resumed:
          resumedBreakawayRewardPreview,
        rule:
          "danger_keeps_priority_without_erasing_the_mastery_payoff",
      },
    );
    const defaultRiskAwardPreview =
      riskPremiumAwardPresentation(null);
    const protectedRiskAwardPreview =
      riskPremiumAwardPresentation({
        targetId: "field-log",
        label: "FIELD LOG",
        availability: "ready",
      });
    addCheck(
      "in_reach_interaction_scorecard_clearance",
      !defaultRiskAwardPreview
        .relocatedForInteraction &&
        defaultRiskAwardPreview.centerY ===
          434 &&
        defaultRiskAwardPreview.card.top ===
          384 &&
        protectedRiskAwardPreview
          .relocatedForInteraction &&
        protectedRiskAwardPreview
          .protectedTargetId ===
          "field-log" &&
        protectedRiskAwardPreview.centerY ===
          224 &&
        protectedRiskAwardPreview.card.bottom ===
          256 &&
        protectedRiskAwardPreview
          .gameplayEffect ===
          "none" &&
        protectedRiskAwardPreview
          .presentation ===
          "risk_premium_moves_to_the_open_top_center_lane_while_an_in_reach_world_object_owns_interaction" &&
        protectedRiskAwardPreview.rule ===
          "earned_score_remains_visible_without_hiding_the_object_the_player_can_act_on",
      {
        default:
          defaultRiskAwardPreview,
        protected:
          protectedRiskAwardPreview,
        rule:
          "in_reach_generated_art_and_use_footprints_keep_the_center_world_lane_while_scoring_moves_without_expiring",
      },
    );
    const defaultJoeBarkPreview =
      joeBarkSubtitlePresentation(null);
    const protectedJoeBarkPreview =
      joeBarkSubtitlePresentation({
        targetId: "audit-bell",
        label: "AUDIT BELL",
        availability: "ready",
      });
    addCheck(
      "in_reach_joe_bark_clearance",
      !defaultJoeBarkPreview
        .relocatedForInteraction &&
        defaultJoeBarkPreview.baselineY ===
          454 &&
        protectedJoeBarkPreview
          .relocatedForInteraction &&
        protectedJoeBarkPreview
          .protectedTargetId ===
          "audit-bell" &&
        protectedJoeBarkPreview
          .baselineY === 224 &&
        protectedJoeBarkPreview
          .gameplayEffect === "none" &&
        protectedJoeBarkPreview
          .presentation ===
          "joe_bark_moves_to_the_open_top_center_lane_while_an_in_reach_world_object_owns_interaction" &&
        protectedJoeBarkPreview.rule ===
          "joe_flavor_remains_visible_without_covering_the_object_or_action_the_player_can_commit",
      {
        default:
          defaultJoeBarkPreview,
        protected:
          protectedJoeBarkPreview,
        consumers: [
          "joe_dialogue_subtitle",
          "generated_interactable_art",
          "interaction_ground_ring",
          "bottom_action_frame",
        ],
        rule:
          "optional_character_dialogue_relocates_without_expiring_when_the_player_reaches_a_world_action",
      },
    );
    const cleanBreakResultPreview =
      calculateRunResult(
        state.hole.escapeRoute ||
          "shed",
      );
    const expectedCleanBreakBonus =
      state.hole.deliveryEvents.reduce(
        (total, event) =>
          total +
          (
            event.family === "field"
              ? event.amount
              : 0
          ),
        0,
      );
    addCheck(
      "clean_break_result_continuity",
      cleanBreakResultPreview
        .signalBreakawayCount ===
        state.hole
          .fieldSignalBreakaway
          .completed.length &&
        cleanBreakResultPreview
          .signalBreakawayRequired ===
          NIGHT_ORDER_ACTIONS.length &&
        cleanBreakResultPreview
          .signalBreakawayBonus ===
          expectedCleanBreakBonus &&
        cleanBreakResultPreview
          .perfectSignalMask ===
          (
            cleanBreakResultPreview
              .signalBreakawayCount ===
            NIGHT_ORDER_ACTIONS.length
          ),
      {
        count:
          cleanBreakResultPreview
            .signalBreakawayCount,
        required:
          cleanBreakResultPreview
            .signalBreakawayRequired,
        completed:
          cleanBreakResultPreview
            .signalBreakawaysCompleted,
        bonus:
          cleanBreakResultPreview
            .signalBreakawayBonus,
        perfect:
          cleanBreakResultPreview
            .perfectSignalMask,
        presentation:
          "After-Action Review Delivery line appends CLEAN n/3 without adding another ledger row.",
      },
    );
    const perfectDefeatPreview =
      cleanBreakDefeatPresentation({
        completed:
          NIGHT_ORDER_ACTIONS.map(
            (action) => action.id,
          ),
        count:
          NIGHT_ORDER_ACTIONS.length,
        required:
          NIGHT_ORDER_ACTIONS.length,
        deliveryBonus:
          FIELD_SIGNAL_BREAKAWAY_BONUS *
          NIGHT_ORDER_ACTIONS.length,
        perfect: true,
      });
    const emptyDefeatPreview =
      cleanBreakDefeatPresentation({
        completed: [],
        count: 0,
        required:
          NIGHT_ORDER_ACTIONS.length,
        deliveryBonus: 0,
        perfect: false,
      });
    addCheck(
      "clean_break_defeat_continuity",
      perfectDefeatPreview.visible &&
        perfectDefeatPreview.text ===
          `DELIVERY BLOCKED // CLEAN SIGNALS ${NIGHT_ORDER_ACTIONS.length}/${NIGHT_ORDER_ACTIONS.length}` &&
        perfectDefeatPreview
          .presentation ===
          "integrated_into_defeat_status_line_without_replacing_incident_coaching" &&
        perfectDefeatPreview
          .persistence.includes(
            "this_run_only",
          ) &&
        !emptyDefeatPreview.visible &&
        emptyDefeatPreview.text ===
          "DELIVERY BLOCKED: FAILED JOE'S ACCEPTANCE REVIEW",
      {
        completed:
          perfectDefeatPreview,
        empty: emptyDefeatPreview,
      },
    );
    const liveHudPreview =
      cleanBreakHudPresentation({
        completed:
          NIGHT_ORDER_ACTIONS.map(
            (action) => action.id,
          ),
        count:
          NIGHT_ORDER_ACTIONS.length,
        required:
          NIGHT_ORDER_ACTIONS.length,
        deliveryBonus:
          FIELD_SIGNAL_BREAKAWAY_BONUS *
          NIGHT_ORDER_ACTIONS.length,
        perfect: true,
      }, 0);
    const emptyHudPreview =
      cleanBreakHudPresentation({
        completed: [],
        count: 0,
        required:
          NIGHT_ORDER_ACTIONS.length,
        deliveryBonus: 0,
        perfect: false,
      }, 0);
    addCheck(
      "clean_break_live_hud_continuity",
      liveHudPreview.visible &&
        liveHudPreview.text ===
          `CLEAN ${NIGHT_ORDER_ACTIONS.length}/${NIGHT_ORDER_ACTIONS.length}` &&
        liveHudPreview.tone ===
          "perfect" &&
        liveHudPreview.placement ===
          "right_side_of_existing_objective_row" &&
        !emptyHudPreview.visible &&
        emptyHudPreview.tone ===
          "inactive",
      {
        completed:
          liveHudPreview,
        empty: emptyHudPreview,
      },
    );
    const missedHudPreview =
      cleanBreakHudPresentation(
        {
          completed: [],
          count: 0,
          required:
            NIGHT_ORDER_ACTIONS.length,
          deliveryBonus: 0,
          perfect: false,
        },
        1,
      );
    const missedBreakawayPreview =
      fieldSignalBreakawayMissPresentation(
        {
          reason:
            "left_named_cover_before_expiry",
        },
        NIGHT_ORDER_ACTIONS[0],
        NIGHT_ORDER_ACTIONS[1],
      );
    addCheck(
      "clean_break_miss_feedback_continuity",
      missedHudPreview.visible &&
        missedHudPreview.text ===
          `CLEAN 0/${NIGHT_ORDER_ACTIONS.length}` &&
        missedHudPreview.tone ===
          "missed" &&
        missedHudPreview.attempts ===
          1 &&
        missedHudPreview.misses ===
          1 &&
        missedBreakawayPreview.kind ===
          "missed" &&
        missedBreakawayPreview.reason ===
          "left_named_cover_before_expiry" &&
        missedBreakawayPreview.banner ===
          "CHECK SAVED // COVER BONUS MISSED" &&
        missedBreakawayPreview.message.includes(
          "CHECK SAVED.",
        ),
      {
        hud: missedHudPreview,
        feedback:
          missedBreakawayPreview,
        rule:
          "first_miss_teaches_the_exact_correction_and_reveals_clean_break_mastery_without_changing_survival_or_objective_progress",
      },
    );
    const movedMissPreview =
      fieldSignalBreakawayMissPresentation(
        {
          reason:
            "noise_or_movement_at_expiry",
        },
        NIGHT_ORDER_ACTIONS[0],
        NIGHT_ORDER_ACTIONS[1],
      );
    const incompleteMissPreview =
      fieldSignalBreakawayMissPresentation(
        {
          reason:
            "quiet_hold_incomplete",
        },
        NIGHT_ORDER_ACTIONS[0],
        NIGHT_ORDER_ACTIONS[1],
      );
    addCheck(
      "clean_break_miss_recovery_handoff_copy",
      [missedBreakawayPreview,movedMissPreview,incompleteMissPreview].every(p=>p.message.startsWith("CHECK SAVED. BONUS TIP:")) &&
        missedBreakawayPreview.message.includes("HEDGE TUNNEL") && movedMissPreview.message.includes("KEEP STILL") &&
        incompleteMissPreview.message.includes("SETTLE BEHIND") && incompleteMissPreview.lesson.includes("quiet hold"),
      {
        leftCover:
          missedBreakawayPreview,
        moved:
          movedMissPreview,
        incomplete:
          incompleteMissPreview,
        rule:
          "resolved_signal_feedback_names_the_past_mistake_the_next_attempt_rule_and_the_live_followup_objective",
      },
    );
    addCheck(
      "clean_break_miss_trail_evidence_priority",
      fieldSignalBreakawayMissFocusDefers(
        "trail_evidence",
      ) &&
        fieldSignalBreakawayMissFocusDefers(
          "pursuit",
        ) &&
        fieldSignalBreakawayMissFocusDefers(
          "predator_false_retreat",
        ) === false &&
        fieldSignalBreakawayMissFocusDefers(
          "ordinary_navigation",
        ) === false,
      {
        urgentFocus:
          "trail_evidence",
        feedbackTimerPolicy:
          "pause_without_consuming_remaining_seconds",
        predatorPolicy:
          "predator_tactics_defer_through_the_dedicated_active_tactic_branch",
        ordinaryNavigation:
          "miss_lesson_resumes_after_urgent_trail_and_predator_owners_yield",
        rule:
          "trail_chain_change_surface_warning_keeps_decision_priority_before_optional_clean_break_coaching",
      },
    );
    const statusAckSearchPreview =
      distractionSearchContext({
        kind: "status_ack",
        code: "SR-01",
        x: 14,
        y: 294,
      });
    const statusEscalationSearchPreview =
      distractionSearchContext({
        kind: "status_escalation",
        code: "SR-01",
        x: 16,
        y: 296,
      });
    addCheck(
      "status_request_consequence_continuity",
      statusAckSearchPreview
        ?.sourceLabel ===
        "ROUGH STATUS GRID" &&
        statusAckSearchPreview
          .statusLead ===
          "SWEEPING ROUGH STATUS GRID" &&
        statusAckSearchPreview
          .counterplay ===
          "vacate the shared rough grid" &&
        statusEscalationSearchPreview
          ?.sourceLabel ===
          "ESCALATED SECTOR" &&
        statusEscalationSearchPreview
          .statusLead ===
          "SWEEPING ESCALATED SECTOR" &&
        statusEscalationSearchPreview
          .counterplay ===
          "break laterally beyond the precise sector",
      {
        acknowledged:
          statusAckSearchPreview,
        escalated:
          statusEscalationSearchPreview,
        rule:
          "status choice identity persists from the decision card through investigation and follow-up search without altering threat timing",
      },
    );
    const statusAckSpatialPreview =
      statusRequestSpatialPresentation(
        statusAckSearchPreview,
        {
          x: 14,
          y: 294,
        },
      );
    const statusEscalationSpatialPreview =
      statusRequestSpatialPresentation(
        statusEscalationSearchPreview,
        {
          x: 30,
          y: 296,
        },
      );
    addCheck(
      "status_request_spatial_consequence_continuity",
      statusAckSpatialPreview
        ?.inside === true &&
        statusAckSpatialPreview
          .radiusMeters ===
          STATUS_ACK_GRID_RADIUS &&
        statusAckSpatialPreview
          .worldLabel ===
          "VACATE ROUGH GRID // 14m" &&
        statusAckSpatialPreview
          .visualShape ===
          "coarse_dashed_grid" &&
        statusEscalationSpatialPreview
          ?.inside === false &&
        statusEscalationSpatialPreview
          .radiusMeters ===
          STATUS_ESCALATION_SECTOR_RADIUS &&
        statusEscalationSpatialPreview
          .worldLabel ===
          "OUTSIDE SECTOR // 3m" &&
        statusEscalationSpatialPreview
          .visualShape ===
          "tight_solid_sector_crosshair" &&
        statusEscalationSpatialPreview
          .gameplayEffect ===
          "none_presentation_matches_existing_search_target_and_precision",
      {
        acknowledged:
          statusAckSpatialPreview,
        escalated:
          statusEscalationSpatialPreview,
        rule:
          "the authored rough-grid and precise-sector footprints remain visible in world and map through the existing search, with distance-to-edge feedback and no gameplay mutation",
      },
    );
    const actionRangeTarget = {
      x: 0,
      y: 0,
      radius: 12,
    };
    const distantActionPreview =
      objectiveActionRangePresentation(
        actionRangeTarget,
        "range-audit",
        "RANGE AUDIT",
        "STAMP RANGE AUDIT",
        "field_check",
        "#d9af52",
        72,
      );
    const approachingActionPreview =
      objectiveActionRangePresentation(
        actionRangeTarget,
        "range-audit",
        "RANGE AUDIT",
        "STAMP RANGE AUDIT",
        "field_check",
        "#d9af52",
        20,
      );
    const boundaryActionPreview =
      objectiveActionRangePresentation(
        actionRangeTarget,
        "range-audit",
        "RANGE AUDIT",
        "STAMP RANGE AUDIT",
        "field_check",
        "#d9af52",
        actionRangeTarget.radius,
      );
    const readyActionPreview =
      objectiveActionRangePresentation(
        actionRangeTarget,
        "range-audit",
        "RANGE AUDIT",
        "STAMP RANGE AUDIT",
        "field_check",
        "#d9af52",
        actionRangeTarget.radius - 0.01,
      );
    addCheck(
      "objective_action_range_truth",
      distantActionPreview.availability ===
        "distant" &&
        distantActionPreview.text ===
          "FOLLOW LANTERNS // RANGE AUDIT 72m" &&
        !distantActionPreview.bindingVisible &&
        approachingActionPreview.availability ===
          "approaching" &&
        approachingActionPreview.text ===
          "CLOSE IN // RANGE AUDIT 20m" &&
        !approachingActionPreview.bindingVisible &&
        boundaryActionPreview.availability ===
          "approaching" &&
        !boundaryActionPreview.bindingVisible &&
        readyActionPreview.availability ===
          "ready" &&
        readyActionPreview.bindingVisible &&
        readyActionPreview.text.endsWith(
          "STAMP RANGE AUDIT",
        ),
      {
        distant: distantActionPreview,
        approaching:
          approachingActionPreview,
        exactBoundary:
          boundaryActionPreview,
        ready: readyActionPreview,
        blockedRule:
          "blocked interactions suppress the binding and retain grounded feedback until retreat",
      },
    );
    const interactionOwnerPreview = {
      targetId: "audit-bell",
      label: "AUDIT BELL",
      binding: "interact",
      availability: "ready",
      localStatus: "IN REACH",
      prompt:
        `${keyboardBindingLabel("interact")} — RING AUDIT BELL`,
    };
    const owningInteractionPreview =
      interactionPromptRelationship(
        "audit-bell",
        interactionOwnerPreview,
        true,
      );
    const yieldingInteractionPreview =
      interactionPromptRelationship(
        "sprinkler",
        interactionOwnerPreview,
        true,
      );
    const blockedInteractionPreview =
      interactionPromptRelationship(
        "maintenance-shed",
        {
          targetId:
            "maintenance-shed",
          label: "SHED EXIT",
          binding: null,
          availability: "blocked",
          localStatus: "CHECKS OPEN",
          prompt:
            "SHED FILE BLOCKED // 2 CHECKS REMAIN",
        },
        true,
      );
    addCheck(
      "simultaneous_interaction_prompt_ownership",
      owningInteractionPreview
        .ownerMatches &&
        owningInteractionPreview
          .ownsInteractBinding &&
        !owningInteractionPreview
          .conflictsWithOwner &&
        !yieldingInteractionPreview
          .ownerMatches &&
        !yieldingInteractionPreview
          .ownsInteractBinding &&
        yieldingInteractionPreview
          .conflictsWithOwner &&
        blockedInteractionPreview
          .ownerMatches &&
        !blockedInteractionPreview
          .ownsInteractBinding &&
        !blockedInteractionPreview
          .conflictsWithOwner &&
        owningInteractionPreview.rule ===
          "one_interact_binding_one_authoritative_target",
      {
        owner:
          owningInteractionPreview,
        overlappingTarget:
          yieldingInteractionPreview,
        blockedOwner:
          blockedInteractionPreview,
        presentation:
          "the owner retains IN REACH and the action rail; simultaneous non-owners say OWNER FIRST, lose ready emphasis, and never claim the binding",
      },
    );
    const owningInteractionFocusPreview =
      readyInteractionFocusPresentation(
        "audit-bell",
        true,
        interactionOwnerPreview,
      );
    const distantInteractionFocusPreview =
      readyInteractionFocusPresentation(
        "shed-key",
        false,
        interactionOwnerPreview,
      );
    const overlappingInteractionFocusPreview =
      readyInteractionFocusPresentation(
        "sprinkler",
        true,
        interactionOwnerPreview,
      );
    const inactiveInteractionFocusPreview =
      readyInteractionFocusPresentation(
        "shed-key",
        false,
        null,
      );
    const advisoryInteractionFocusPreview =
      footingHazardAdvisoryFocusPresentation(
        false,
        interactionOwnerPreview,
      );
    const urgentHazardInteractionFocusPreview =
      footingHazardAdvisoryFocusPresentation(
        true,
        interactionOwnerPreview,
      );
    const breakawayAdvisoryFocusPreview =
      footingHazardAdvisoryFocusPresentation(
        false,
        null,
        {
          id:
            "field-signal-break-audit-bell",
          owner:
            "mandatory_signal_breakaway",
          label:
            "HEDGE TUNNEL ROUTE",
        },
      );
    const breakawayActiveHazardPreview =
      footingHazardAdvisoryFocusPresentation(
        true,
        null,
        {
          id:
            "field-signal-break-audit-bell",
          owner:
            "mandatory_signal_breakaway",
          label:
            "HEDGE TUNNEL ROUTE",
        },
      );
    addCheck(
      "ready_interaction_visual_focus",
      owningInteractionFocusPreview.active &&
        owningInteractionFocusPreview
          .ownerMatches &&
        !owningInteractionFocusPreview
          .deferred &&
        distantInteractionFocusPreview
          .deferred &&
        distantInteractionFocusPreview
          .markerAlpha === 0 &&
        distantInteractionFocusPreview
          .physicalArtRetained &&
        distantInteractionFocusPreview
          .collisionTruthRetained &&
        distantInteractionFocusPreview
          .courseMapRetained &&
        !overlappingInteractionFocusPreview
          .deferred &&
        overlappingInteractionFocusPreview
          .overlappingActionRetained &&
        !inactiveInteractionFocusPreview
          .active &&
        advisoryInteractionFocusPreview
          .deferred &&
        advisoryInteractionFocusPreview
          .deferredBy ===
          "ready_interaction:audit-bell" &&
        !urgentHazardInteractionFocusPreview
          .deferred &&
        urgentHazardInteractionFocusPreview
          .urgentLocalHazardRetained &&
        breakawayAdvisoryFocusPreview
          .deferred &&
        breakawayAdvisoryFocusPreview
          .deferredBy ===
          "mandatory_signal_breakaway:field-signal-break-audit-bell" &&
        !breakawayActiveHazardPreview
          .deferred &&
        breakawayActiveHazardPreview
          .urgentLocalHazardRetained &&
        distantInteractionFocusPreview
          .gameplayEffect === "none" &&
        advisoryInteractionFocusPreview
          .gameplayEffect === "none",
      {
        owner:
          owningInteractionFocusPreview,
        distantAdvisory:
          distantInteractionFocusPreview,
        overlappingAction:
          overlappingInteractionFocusPreview,
        inactive:
          inactiveInteractionFocusPreview,
        footingAdvice:
          advisoryInteractionFocusPreview,
        activeFootingHazard:
          urgentHazardInteractionFocusPreview,
        breakawayAdvice:
          breakawayAdvisoryFocusPreview,
        breakawayActiveFooting:
          breakawayActiveHazardPreview,
        consumers: [
          "world_marker_cards",
          "footing_bypass_plaque",
          "footing_bypass_ground_route",
          "generated_world_art",
          "course_map",
        ],
        presentation:
          "one ready action gets a quiet commitment lane; distant cards and optional bypass advice yield while active hazards, overlapping actions, world art, collision, and map truth remain",
      },
    );
    addCheck(
      "runtime_assets_settled",
      gameplayAssetSummary().ready &&
        assetLoading.errors.length === 0,
      gameplayAssetSummary(),
    );
    addCheck(
      "navigation_without_map",
      Boolean(
        state.hole.navigationGuide &&
        state.hole.navigationGuide.targetId,
      ) &&
        visiblePathLanternCount() >= 0,
      {
        targetId:
          state.hole.navigationGuide
            .targetId,
        obstacleAwareWaypoints:
          state.hole.navigationGuide
            .path.length,
        ribbon:
          "world-space obstacle-aware route with physical lanterns, signs, bearings, and boundary art",
      },
    );
    addCheck(
      "collision_guidance_handoff",
      Object.hasOwn(
        state.hole.navigationGuide,
        "collisionRecovery",
      ) &&
        Object.hasOwn(
          state.hole.navigationGuide,
          "collisionRecoveries",
        ) &&
        Object.hasOwn(
          state.hole.navigationGuide,
          "collisionRecoveryExpiresAt",
        ),
      "collision corrections own the route through physical contact and a bounded clear-lane follow-through before objective replanning",
    );
    const leftPreviewDelta = cameraRelativeMovement({ x: -9, y: 0 });
    const collisionRecoveryRoutePreview =
      collisionRecoveryWorldRoutePresentation(
        {
          x: state.player.x + leftPreviewDelta.x,
          y: state.player.y + leftPreviewDelta.y,
          direction: "LEFT",
          distance: 9,
          obstacleId:
            "service-cart",
          phase:
            "clearance_followthrough",
          remainingDistance: 6.77,
        },
        0,
      );
    addCheck(
      "collision_recovery_world_route_continuity",
      collisionRecoveryRoutePreview.active &&
        collisionRecoveryRoutePreview
          .startsAtPlayer &&
        collisionRecoveryRoutePreview
          .visibleSegments === 1 &&
        collisionRecoveryRoutePreview
          .markerVisible &&
        collisionRecoveryRoutePreview
          .instruction ===
          "CLEAR LEFT" &&
        collisionRecoveryRoutePreview
          .obstacleId ===
          "service-cart" &&
        collisionRecoveryRoutePreview
          .rule ===
          "short_collision_recovery_owns_one_near_field_route_until_clearance_then_objective_navigation_resumes",
      collisionRecoveryRoutePreview,
    );
    const contactIdentityPreview =
      collisionStateBannerRelationship(
        "service-cart",
        true,
        false,
        "SOUTH GATE // SOMETHING KNOCKS BACK",
      );
    const releaseIdentityPreview =
      collisionStateBannerRelationship(
        "service-cart",
        false,
        true,
        "SOUTH GATE // SOMETHING KNOCKS BACK",
      );
    const clearIdentityPreview =
      collisionStateBannerRelationship(
        "service-cart",
        false,
        false,
        "SOUTH GATE // SOMETHING KNOCKS BACK",
      );
    addCheck(
      "collision_feedback_identity_ownership",
      contactIdentityPreview
        .ownsImmediateSignalLane &&
        !contactIdentityPreview
          .stateBannerVisible &&
        !contactIdentityPreview
          .matchingThreatCaptionVisible &&
        contactIdentityPreview
          .deferredBy ===
          "collision_contact" &&
        releaseIdentityPreview
          .ownsImmediateSignalLane &&
        !releaseIdentityPreview
          .stateBannerVisible &&
        !releaseIdentityPreview
          .matchingThreatCaptionVisible &&
        releaseIdentityPreview
          .deferredBy ===
          "collision_release_echo" &&
        !clearIdentityPreview
          .ownsImmediateSignalLane &&
        clearIdentityPreview
          .stateBannerVisible &&
        clearIdentityPreview
          .matchingThreatCaptionVisible &&
        clearIdentityPreview
          .deferredBy === null,
      {
        contact:
          contactIdentityPreview,
        release:
          releaseIdentityPreview,
        clear:
          clearIdentityPreview,
        presentation:
          "the grounded collision card alone names the blocker through contact and release; unrelated state banners resume only after that identity clears",
      },
    );
    addCheck(
      "joe_pressure_contract",
      VERTICAL_PASS_MAX_LEAD >
        VERTICAL_PASS_MIN_LEAD &&
        TENSION_DIRECTOR_MAX_INTERCEPTS >
          0 &&
        PREDATOR_TACTIC_MAX_DISTANCE >
          PREDATOR_TACTIC_MIN_DISTANCE,
      "vertical wake, tension intercepts, searches, cover audits, and predator tactics remain bounded and counterable",
    );
    addCheck(
      "transient_resources_bounded",
      state.hole.worldEffects.length <=
        MAX_WORLD_EFFECTS &&
        state.hole.worldParticles.length <=
          MAX_MOWER_WORLD_PARTICLES &&
        state.hole.screenParticles.length <=
          MAX_SCREEN_PARTICLES &&
        state.hole.groundResponses.length <=
          MAX_PLAYER_GROUND_RESPONSES &&
        state.hole.captions.length <= 3,
      {
        current: {
          worldEffects:
            state.hole.worldEffects.length,
          worldParticles:
            state.hole.worldParticles.length,
          screenParticles:
            state.hole.screenParticles.length,
          groundResponses:
            state.hole.groundResponses.length,
          captions:
            state.hole.captions.length,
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
          captions: 3,
        },
      },
    );
    const rendererTiming=window.RCScene3D?.performanceStats?.();
    addCheck(
      "gameplay_frame_budget",
      runtimePerformance.window ===
        "gameplay" &&
        runtimePerformance
          .renderAverageMs <= 12 &&
        performancePercentile(
          runtimePerformance.renderSamples,
          0.95,
        ) <= 16.7 && (!rendererTiming?.softwareRenderer ||
          (rendererTiming.completedSceneSamples>=10&&rendererTiming.p95CompletedSceneMs<=16.7)),
      {
        averageRenderMs: Number(
          runtimePerformance
            .renderAverageMs.toFixed(2),
        ),
        p95RenderMs: Number(
          performancePercentile(
            runtimePerformance
              .renderSamples,
            0.95,
          ).toFixed(2),
        ),
        rendererCompletion:rendererTiming,
        zones:
          zonePerformanceSummary(),
      },
    );
    addCheck(
      "accessibility_contract",
      Boolean(
        canvas.getAttribute(
          "aria-describedby",
        ),
      ) &&
        Boolean(accessibleStatus) &&
        typeof state.reducedMotion ===
          "boolean" &&
        typeof state.subtitles ===
          "boolean" &&
        typeof state.threatCaptions ===
          "boolean" &&
        typeof state
          .highContrastNavigation ===
          "boolean" &&
        Number.isFinite(
          state.pursuitIntensity,
        ) &&
        state.pursuitIntensity >= 0.8 &&
        state.pursuitIntensity <= 1.2,
      "live status, control description, subtitles, threat captions, reduced motion, route contrast, and bounded Joe pressure",
    );
    addCheck(
      "pursuit_intensity_player_choice",
      joePursuitIntensityMultiplier() ===
        state.pursuitIntensity &&
        [0.8, 1, 1.2].includes(
          state.pursuitIntensity,
        ),
      {
        selected: state.pursuitIntensity,
        tiers: {
          steady: 0.8,
          standard: 1,
          relentless: 1.2,
        },
        affects:
          "Joe movement and detection scaling only",
        preserves:
          "collision geometry, objective timing, terrain costs, interaction ranges, and tactical counterplay",
      },
    );
    const selectedPursuitHelp =
      pursuitIntensityHelpPresentation(
        SETTINGS_ROWS.find(
          (setting) =>
            setting.id ===
            "pursuit_intensity",
        ),
      );
    addCheck(
      "pursuit_intensity_help_clarity",
      selectedPursuitHelp?.active &&
        selectedPursuitHelp.lines.length === 2 &&
        selectedPursuitHelp.rule ===
          "pursuit_intensity_changes_joe_pressure_without_changing_course_geometry_or_player_counterplay",
      selectedPursuitHelp,
    );
    addCheck(
      "dialogue_variety_contract",
      JOE_CAPTURE_LINES.length >= 40 &&
        JOE_DIALOGUE_VARIANT_COUNT >=
          100,
      {
        captureLines:
          JOE_CAPTURE_LINES.length,
        totalVariants:
          JOE_DIALOGUE_VARIANT_COUNT,
      },
    );
    const conflictingJoeRoleTones =
      JOE_CAPTURE_LINES.filter(
        (line) =>
          /ADJUSTER|RELEASE MANAGER|PROJECT MANAGER|SCRUM MASTER/u.test(
            line.tone,
          ),
      );
    addCheck(
      "product_owner_role_language",
      conflictingJoeRoleTones.length === 0,
      conflictingJoeRoleTones.length === 0
        ? "capture identities preserve Joe as the software Product Owner"
        : conflictingJoeRoleTones.map(
            (line) => ({
              id: line.id,
              tone: line.tone,
            }),
          ),
    );
    const adaptiveCaptureCoachingIds =
      Array.from(
        CAPTURE_REVIEW_IDS,
      ).filter((id) => {
        const coaching =
          REPEAT_CAPTURE_COACHING[id];
        return !(
          coaching &&
          coaching.adjustment &&
          coaching.drill
        );
      });
    addCheck(
      "adaptive_repeat_capture_coaching",
      adaptiveCaptureCoachingIds.length ===
        0,
      adaptiveCaptureCoachingIds.length ===
        0
        ? `${CAPTURE_REVIEW_IDS.size} diagnosed causes own adjustment and recovery-drill tiers`
        : adaptiveCaptureCoachingIds,
    );

    const failed = checks.filter(
      (check) => !check.passed,
    );
    return {
      version:
        "release-candidate-2026-08-08",
      passed:
        failed.length === 0,
      checksPassed:
        checks.length - failed.length,
      checksTotal: checks.length,
      failedIds:
        failed.map(
          (check) => check.id,
        ),
      checks,
      humanDeviceGates: [
        "complete one keyboard-and-mouse run",
        "complete one standard-controller run",
        "complete one touch-device run",
        "run a sustained 10-15 minute mid-tier hardware session",
      ],
      scope:
        "existing vertical slice refinement; no new level expansion",
    };
  }

  return {
    __bind() {
      ({ auditBenchCollisionArt, auditDrainCollisionArt, clamp, worldDistance, FOOTING_HAZARD_ART_CELL_BY_KIND, NIGHT_ORDER_OBJECTIVE_CELLS, obstacleFootprintAxes, canvas, accessibleStatus, WIDTH, HEIGHT, runtimePerformance, SETTINGS_ROWS, assetLoading, gameplayAssetSummary, art, drainArt, performancePercentile, zonePerformanceSummary, JOE_CAPTURE_LINES, JOE_DIALOGUE_VARIANT_COUNT, COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, CAPTURE_REVIEW_IDS, REPEAT_CAPTURE_COACHING, CHANGE_REQUEST_BONUS, STATUS_ACK_GRID_RADIUS, STATUS_ESCALATION_SECTOR_RADIUS, FIELD_SIGNAL_QUIET_SECONDS, FIELD_SIGNAL_BREAKAWAY_BONUS, DELIVERY_FAMILY_CAPS, TENSION_DIRECTOR_MAX_INTERCEPTS, PREDATOR_TACTIC_MIN_DISTANCE, PREDATOR_TACTIC_MAX_DISTANCE, MAX_MOWER_WORLD_PARTICLES, MAX_PLAYER_GROUND_RESPONSES, MAX_WORLD_EFFECTS, MAX_SCREEN_PARTICLES, VERTICAL_PASS_MIN_LEAD, VERTICAL_PASS_MAX_LEAD, SHED_EXIT, DRAIN_EXIT, NIGHT_ORDER_ACTIONS, QUIET_LOG_DURATION, FOOTING_HAZARD_ZONES, fieldSignalBreakawayMissFocusDefers, fieldSignalBreakawayRewardPresentation, fieldSignalBreakawayRailPresentation, NOISE_HAZARD_TYPES, COURSE_NOISE_HAZARDS, COURSE_OBSTACLES, activeKeyPoint, activeSprinklerPoint, distractionSearchContext, fieldBreakawayRouteLabels, fieldBreakawayHoldPanelPresentation, fieldBreakawayHoldOwnsBottomRail, fieldBreakawayMapHoldPresentation, fieldBreakawayMapRefreshKey, fieldSignalBreakawayMissPresentation, fieldSignalResolutionNavigationHandoff, statusRequestSpatialPresentation, fieldActionCommitmentPreview, fieldActionCommitmentRiskPresentation, freshFieldCommitmentPressure, fieldCommitmentPressureTransition, interactionPromptRelationship, readyInteractionFocusPresentation, footingHazardAdvisoryFocusPresentation, state, cleanBreakDefeatPresentation, cleanBreakHudPresentation, calculateRunResult, keyboardBindingLabel, pursuitIntensityHelpPresentation, objectiveActionRangePresentation, immediateRouteActionPresentation, cameraRelativeMovement, footingHazardRouteSuppressedAfterClear, footingNavigationOverrideFromGuidance, nearestObstacleClearance, lineBlockerBetween, obstacleAtPosition, shedApproachReadabilityState, directionFromPlayer, footingHazardThreatCaptionSpec, convergedThreatCaptions, joeBarkSubtitlePresentation, joeObstacleOnSegment, planJoeRoute, planObjectiveApproach, joePursuitIntensityMultiplier, immediateRouteMarkerHierarchyPresentation, collisionStateBannerRelationship, forwardImmediateRouteCameraPresentation, rearImmediateRouteHandoffPresentation, collisionRecoveryWorldRoutePresentation, footingHazardRouteWorldSamples, clipFootingRouteSegment, visiblePathLanternCount, tutorialBriefingViewportPresentation, riskPremiumAwardPresentation, changeRequestHudStatus, fieldBreakawayTarget, stationPlan, frame } = env);
    },
    staticFootingBypassReadiness,
    releaseReadinessSummary,
  };
}