/* Night Order modular subsystem (canvas-2d-world.js) — extracted from game.js while preserving 100% deterministic behavior. */
export function createNightOrderCanvasWorld(env) {
  let { clamp, lerp, smoothstep, hash, worldDistance, SIGNAGE_ATLAS_CELLS, COURSE_ECHO_ART_CELLS, FOOTING_HAZARD_ART_CELL_BY_KIND, COURSE_BOUNDARY_KIT_CELLS, COURSE_BOUNDARY_PLACARD_WIDTH, COURSE_BOUNDARY_PLACARD_HEIGHT, EXPANDED_OBSTACLE_CELLS, DEAD_GREEN_SCENERY_CELLS, INTERACTABLE_PROP_CELLS, COURSE_MECHANIC_CELLS, NIGHT_ORDER_OBJECTIVE_CELLS, TURF_EVIDENCE_CELLS, COURSE_CLUTTER_CELLS, COURSE_VERGE_CELLS, obstacleClearance, canvas, WIDTH, HEIGHT, COURSE_MAP_X, COURSE_MAP_WIDTH, FIELD_MARKER_SAFE_GUTTER, renderFrameCache, COVER_GROUND_RING_HANDOFF_SECONDS, coverGroundRingHandoff, layeredCourseEntities, drawableImage, art, southServiceGateArt, signageAtlasArt, bunkerAtlasArt, joeMowerArt, joeDirectionalArt, joeStateArt, courseObstacleArt, expandedCourseArt, hedgeTunnelArt, maintenanceShedArt, shedDirectionalArt, SHED_DIRECTION_CELLS, hedgeHideArt, stoneCoverArt, serviceCartArt, cartDirectionalArt, deadGreenSceneryArt, foregroundFringeArt, drainArt, pathLanternArt, interactablePropArt, courseMechanicsArt, nightOrderObjectiveArt, turfEvidenceArt, courseClutterArt, courseVergeArt, courseBoundaryKitArt, footingHazardArt, wetTurfArt, courseEchoArt, COURSE_CAMERA, SIGHT_COVER_MIN_HEIGHT_METERS, SIGHT_COVER_FOOTPRINT_WIDTH, SIGHT_COVER_OCCLUSION_DISTANCE, effectQualityScale, JOE_SOURCE, JOE_ANIMATION_FRAME_SIZE, JOE_ANIMATIONS, JOE_ANIMATION_FRAME_CELLS, BUNKER_ATLAS_SOURCES, DRAIN_SOURCE, SOUTH_SERVICE_GATE_SOURCE, COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, SOUTH_SERVICE_GATE, COLLISION_CONTACT_FULL_EMPHASIS_SECONDS, COLLISION_CONTACT_SETTLE_SECONDS, COLLISION_CONTACT_STEADY_EMPHASIS, COLLISION_CONTACT_REFRESH_GRACE_SECONDS, COLLISION_CONTACT_RELEASE_ECHO_SECONDS, COLLISION_CONTACT_TRANSFER_SECONDS, BALL_RECOVERY_RADIUS, CHANGE_REQUEST_BONUS, MOWED_MARK_SPACING, JOE_CUT_CLUE_MAX_AGE, COURSE_ECHO_FINISH_CARD_SECONDS, SHED_EXIT, DRAIN_EXIT, SHED_FILING_TERMINAL, NIGHT_ORDER_ACTIONS, DRAIN_RELEASE_CONTROL, SPRINKLER_SOAK_ZONES, WET_TURF_ART_CELLS, BUNKER_SAND_ZONES, FOOTING_HAZARD_ZONES, COURSE_ZONES, fieldInteractionPromptOwnsBottomRail, interactionRejectionOwnsBottomRail, COURSE_OBSTACLE_CELLS, PATH_LANTERN_CELLS, COURSE_CLUTTER, COURSE_NOISE_HAZARDS, COURSE_VERGE, DEAD_GREEN_SCENERY, COURSE_OBSTACLES, COURSE_OBSTACLE_INDEX, activeKeyPoint, activeSprinklerPoint, nightOrderActionCompleted, activeStatusRequestSignal, activeJoeSearchContext, activeFieldActionCommitmentRisk, activeChangeRequest, activeSprintReviews, sprintReviewCleared, golfBallDangerState, state, masterProductOwnerUnlocked, currentCourseEcho, courseEchoPaceLabel, inputCopy, keyboardBindingLabel, mowerWakeStamp, cachedAtlasCell, drawCachedAtlasCell, immediateRouteActionPresentation, drawFieldIcon, cameraYaw, cameraRelativePoint, clearanceInstruction, lookBackView, courseZoneAt, wetStateAt, activeFootingNavigationOverride, footingHazardPlaqueProjection, footingHazardPlaqueThreatState, footingHazardSignalOwner, footingHazardPlaqueDeferralOwner, floodlightPower, floodlightPowerAt, courseCameraMotion, transformCourseScreenPoint, courseLocomotionState, worldToScreen, projectedGroundRadius, projectedObstacleFootprint, firstPersonHudExpanded, activeHudPresentationFocus, visibleThreatCaptions, golfAimOwnsSignalLane, activeDistractionOwnsSignalLane, cadenceForecastHandoffOwnsSignalLane, counterRouteHandoffOwnsSignalLane, crosswindOwnsSignalLane, nerveHoldOwnsSignalLane, cutTraceOwnsSignalLane, listeningSearchReadOwnsSignalLane, joeBarkVisible, practiceDrillActive, noiseHazardState, nearestNoiseHazard, effectiveGuidanceDirection, rearNavigationCueState, rearNavigationCueVisible, crosswindStrength, worldMarkerPlacement, worldInteractablePresentation, worldMarkerGuidancePresentation, interactionApproachReadiness, worldMarkerReachPresentation, drawWorldMarker, drawInteractionGroundRing, gameplayReadability, drawSolidCover, drawFieldLandmark, routeThreadVisible, drawText, fittedTextSize, strokeRect, polygon, frame } = env;
  function drawPracticeBell() {
    if (!practiceDrillActive()) {
      return;
    }
    const drill =
      state.hole.practiceDrill;
    const target = drill.target;
    const point = worldToScreen(
      target.x,
      target.y,
    );
    if (
      !point.visible ||
      point.x < -130 ||
      point.x > WIDTH + 130
    ) {
      return;
    }
    drawInteractionGroundRing(
      target,
      "#e9b84f",
      false,
    );
    if (
      courseMechanicsArt.complete &&
      courseMechanicsArt.naturalWidth > 0
    ) {
      drawCourseMechanicFixture(
        target,
        0,
        {
          active: true,
          accent: "233,184,79",
          maxHeight: 132,
        },
      );
      return;
    }
    const height = clamp(
      point.pixelsPerMeter * 2.4,
      38,
      132,
    );
    const width = height * 0.38;
    const sway = state.reducedMotion
      ? 0
      : Math.sin(state.time * 1.9) *
        0.025;
    env.ctx.save();
    env.ctx.translate(point.x, point.y);
    env.ctx.fillStyle =
      "rgba(0,0,0,0.34)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      0,
      2,
      width * 0.84,
      Math.max(3, width * 0.18),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    env.ctx.fillStyle = "#243026";
    env.ctx.fillRect(
      -width * 0.48,
      -height * 0.08,
      width * 0.96,
      height * 0.08,
    );
    env.ctx.fillStyle = "#3d4a3b";
    env.ctx.fillRect(
      -width * 0.11,
      -height * 0.78,
      width * 0.22,
      height * 0.72,
    );
    env.ctx.fillStyle = "#66705a";
    env.ctx.fillRect(
      -width * 0.035,
      -height * 0.75,
      width * 0.07,
      height * 0.63,
    );
    env.ctx.save();
    env.ctx.translate(
      0,
      -height * 0.72,
    );
    env.ctx.rotate(sway);
    env.ctx.fillStyle = "#5a3c20";
    env.ctx.fillRect(
      -width * 0.56,
      -height * 0.12,
      width * 1.12,
      height * 0.12,
    );
    env.ctx.fillStyle = "#d59a34";
    env.ctx.beginPath();
    env.ctx.moveTo(
      -width * 0.42,
      -height * 0.06,
    );
    env.ctx.lineTo(
      width * 0.42,
      -height * 0.06,
    );
    env.ctx.lineTo(
      width * 0.58,
      height * 0.18,
    );
    env.ctx.lineTo(
      -width * 0.58,
      height * 0.18,
    );
    env.ctx.closePath();
    env.ctx.fill();
    env.ctx.fillStyle = "#f1c55a";
    env.ctx.fillRect(
      -width * 0.32,
      -height * 0.025,
      width * 0.64,
      height * 0.04,
    );
    env.ctx.fillStyle = "#b66d29";
    env.ctx.fillRect(
      -width * 0.07,
      height * 0.18,
      width * 0.14,
      height * 0.08,
    );
    env.ctx.restore();
    env.ctx.restore();
  }

  /** Draws one authored course-mechanic fixture anchored to the world ground plane. */
  function drawCourseMechanicFixture(
    target,
    cellIndex,
    options = {},
  ) {
    const sourceImage =
      options.sourceImage ||
      courseMechanicsArt;
    const sourceCells =
      options.sourceCells ||
      COURSE_MECHANIC_CELLS;
    if (
      !sourceImage.complete ||
      sourceImage.naturalWidth === 0
    ) {
      return null;
    }
    const cell = sourceCells[cellIndex];
    const point = worldToScreen(
      target.x,
      target.y,
    );
    if (
      !cell ||
      !point.visible ||
      point.x < -220 ||
      point.x > WIDTH + 220
    ) {
      return null;
    }
    const drawHeight = clamp(
      cell.heightMeters *
        (options.scale || 1) *
        point.pixelsPerMeter,
      options.minHeight || 18,
      options.maxHeight || 146,
    );
    const drawWidth =
      drawHeight *
      cell.width /
      cell.height;
    const accent =
      options.accent || "108,201,175";
    const activePulse =
      state.reducedMotion
        ? 0.64
        : 0.54 +
          Math.sin(
            state.hole.elapsed * 3.8 +
              cellIndex * 1.7,
          ) *
            0.12;
    env.ctx.save();
    env.ctx.globalAlpha = clamp(
      0.6 + point.scale * 0.44,
      0.56,
      1,
    );
    env.ctx.fillStyle = "rgba(0,3,2,0.48)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y + 1,
      drawWidth * 0.38,
      Math.max(2, drawHeight * 0.035),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    if (options.active) {
      env.ctx.shadowColor =
        `rgba(${accent},${activePulse})`;
      env.ctx.shadowBlur = Math.max(
        8,
        drawHeight * 0.1,
      );
    }
    if(options.rotation||options.lift){env.ctx.translate(point.x,point.y);env.ctx.rotate(options.rotation||0);env.ctx.translate(-point.x,-point.y-(options.lift||0));}
    drawCachedAtlasCell(
      sourceImage,
      cell,
      point.x - drawWidth * 0.5,
      point.y - drawHeight,
      drawWidth,
      drawHeight,
    );
    env.ctx.restore();
    return {
      point,
      width: drawWidth,
      height: drawHeight,
    };
  }

  /** Keeps each mandatory Night Order check grounded in the world with authored prop art. */
  function drawNightOrderAction(
    action,
    actionIndex,
  ) {
    const completed =
      nightOrderActionCompleted(
        action,
      );
    const distance = worldDistance(
      state.player,
      action,
    );
    const inReach =
      !completed &&
      distance < action.radius;
    const commitmentRisk = inReach
      ? activeFieldActionCommitmentRisk(
          action,
        )
      : null;
    const activation =
      state.hole.nightOrderActivation?.id ===
      action.id
        ? state.hole.nightOrderActivation
        : null;
    const activationProgress = activation
      ? clamp(
          1 -
            activation.timer /
              activation.duration,
          0,
          1,
        )
      : 0;
    if (!completed) {
      drawInteractionGroundRing(
        action,
        commitmentRisk?.accentColor ||
          action.color,
        inReach,
        commitmentRisk?.groundRing ||
          null,
      );
    }
    const fixture = drawCourseMechanicFixture(
      action,
      action.cellIndex,
      {
        sourceImage:
          nightOrderObjectiveArt,
        sourceCells:
          NIGHT_ORDER_OBJECTIVE_CELLS,
        scale:
          0.92 *
          (
            activation &&
            !state.reducedMotion
              ? 1 +
                Math.sin(
                  activationProgress *
                    Math.PI,
                ) *
                  0.075
              : 1
          ),
        active:
          !completed &&
          distance < 46,
        accent: [
          "217,175,82",
          "115,199,170",
          "223,130,80",
        ][actionIndex],
        rotation: activation && !state.reducedMotion ? Math.sin(activationProgress*Math.PI*(action.id==="audit-bell"?6:2))*(1-activationProgress)*(action.id==="audit-bell"?.12:action.id==="release-review"?.08:0):0,
        lift: activation && action.id==="field-log" ? Math.sin(activationProgress*Math.PI)*8:0,
        maxHeight: 122,
      },
    );
    if (!fixture) {
      return;
    }
    if (commitmentRisk) {
      const labelWidth = 208;
      const labelHeight = 28;
      const labelX = clamp(
        fixture.point.x,
        labelWidth * 0.5 + 18,
        WIDTH -
          COURSE_MAP_WIDTH -
          labelWidth * 0.5 -
          28,
      );
      const labelY = clamp(
        fixture.point.y -
          fixture.height -
          34,
        164,
        HEIGHT - 190,
      );
      env.ctx.save();
      env.ctx.fillStyle =
        "rgba(2,10,6,0.92)";
      env.ctx.fillRect(
        labelX - labelWidth * 0.5,
        labelY - labelHeight * 0.5,
        labelWidth,
        labelHeight,
      );
      strokeRect(
        labelX - labelWidth * 0.5,
        labelY - labelHeight * 0.5,
        labelWidth,
        labelHeight,
        commitmentRisk.accentColor,
        2,
      );
      drawText(
        commitmentRisk.localText,
        labelX,
        labelY + 4,
        fittedTextSize(
          commitmentRisk.localText,
          11,
          labelWidth - 18,
          9,
          true,
        ),
        commitmentRisk.accentColor,
        "center",
        true,
      );
      env.ctx.restore();
    }
    const filedColor = "111,192,171";
    if (completed) {
      env.ctx.save();
      env.ctx.globalAlpha = clamp(
        0.58 + fixture.point.scale * 0.3,
        0.52,
        0.88,
      );
      env.ctx.strokeStyle =
        `rgba(${filedColor},0.92)`;
      env.ctx.lineWidth = Math.max(
        1.2,
        fixture.point.scale * 1.5,
      );
      env.ctx.shadowColor =
        `rgba(${filedColor},0.46)`;
      env.ctx.shadowBlur = 7;
      env.ctx.beginPath();
      env.ctx.ellipse(
        fixture.point.x,
        fixture.point.y + 1,
        Math.max(8, fixture.width * 0.31),
        Math.max(2.4, fixture.height * 0.026),
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      const sealX =
        fixture.point.x +
        fixture.width * 0.31;
      const sealY =
        fixture.point.y -
        fixture.height * 0.12;
      const sealRadius = clamp(
        fixture.height * 0.055,
        3.4,
        7,
      );
      env.ctx.fillStyle = "rgba(7,22,18,0.9)";
      env.ctx.beginPath();
      env.ctx.arc(
        sealX,
        sealY,
        sealRadius,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      env.ctx.strokeStyle =
        `rgba(${filedColor},0.96)`;
      env.ctx.beginPath();
      env.ctx.moveTo(
        sealX - sealRadius * 0.48,
        sealY,
      );
      env.ctx.lineTo(
        sealX - sealRadius * 0.08,
        sealY + sealRadius * 0.42,
      );
      env.ctx.lineTo(
        sealX + sealRadius * 0.58,
        sealY - sealRadius * 0.5,
      );
      env.ctx.stroke();
      env.ctx.restore();
    }
    if (activation) {
      const remaining =
        1 - activationProgress;
      env.ctx.save();
      env.ctx.globalCompositeOperation =
        "screen";
      env.ctx.strokeStyle =
        `rgba(${filedColor},${remaining * 0.72})`;
      env.ctx.lineWidth = 1.2;
      env.ctx.shadowColor =
        `rgba(${filedColor},0.5)`;
      env.ctx.shadowBlur = 8;
      const waveCount =
        state.reducedMotion || (action.id === "field-log" && state.hole.lastStationChoice?.signalSeconds === 0) ? 1 : 2;
      for (
        let waveIndex = 0;
        waveIndex < waveCount;
        waveIndex += 1
      ) {
        const phase = state.reducedMotion
          ? 0.45
          : (
              activationProgress +
              waveIndex / waveCount
            ) % 1;
        env.ctx.globalAlpha =
          remaining *
          (1 - phase) *
          0.8;
        env.ctx.beginPath();
        env.ctx.ellipse(
          fixture.point.x,
          fixture.point.y + 1,
          fixture.width *
            (0.28 + phase * 0.64),
          fixture.height *
            (0.025 + phase * 0.055),
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
      }
      env.ctx.restore();
    }
  }

  function drawWorldInteractable(
    target,
    iconIndex,
    label,
    color,
    targetId = null,
  ) {
    const point = worldToScreen(
      target.x,
      target.y,
    );
    if (!point.visible) {
      return;
    }
    const distance =
      worldDistance(
        state.player,
        target,
      );
    const inReach =
      distance < target.radius;
    const guidancePresentation =
      worldMarkerGuidancePresentation(
        targetId,
        inReach,
      );
    const interactablePresentation =
      worldInteractablePresentation(
        point,
      );
    drawInteractionGroundRing(
      target,
      color,
      inReach,
    );
    if (
      interactablePresentation
        .mode === "edge"
    ) {
      drawWorldMarker(
        target.x,
        target.y,
        label,
        color,
        "!",
        target.radius,
        targetId,
        1,
        false,
      );
      return;
    }
    const propCell =
      INTERACTABLE_PROP_CELLS[
        iconIndex
      ];
    const drawHeight = clamp(
      (
        propCell
          ? propCell.heightMeters *
            point.pixelsPerMeter
          : 48 * point.scale
      ),
      34,
      112,
    );
    const drawWidth =
      propCell
        ? drawHeight *
          propCell.width /
          propCell.height
        : drawHeight;
    const bob = state.reducedMotion
      ? 0
      : Math.sin(
          state.time * 3.8 +
            target.x * 0.1,
        ) *
        Math.min(
          0.8,
          point.scale * 0.45,
        );
    const imageTop =
      point.y -
      drawHeight +
      bob;
    env.ctx.save();
    env.ctx.globalAlpha *=
      interactablePresentation
        .propAlpha;
    env.ctx.fillStyle =
      "rgba(0,2,1,0.58)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y + 1,
      drawWidth * 0.42,
      Math.max(
        2,
        drawHeight * 0.07,
      ),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    env.ctx.shadowColor = color;
    env.ctx.shadowBlur = inReach
      ? 19
      : 9;
    if (
      propCell &&
      interactablePropArt.complete &&
      interactablePropArt
        .naturalWidth > 0
    ) {
      env.ctx.drawImage(
        drawableImage(interactablePropArt),
        propCell.x,
        propCell.y,
        propCell.width,
        propCell.height,
        point.x -
          drawWidth * 0.5,
        imageTop,
        drawWidth,
        drawHeight,
      );
    } else {
      drawFieldIcon(
        iconIndex,
        point.x,
        point.y -
          drawHeight * 0.52,
        drawHeight,
      );
    }
    env.ctx.restore();

    const panelWidth = inReach
      ? 184
      : 146;
    const panelY =
      imageTop -
      11 -
      (inReach ? 28 : 0);
    if (
      interactablePresentation.mode ===
      "handoff"
    ) {
      const amount =
        interactablePresentation
          .blendProgress;
      const placement = {
        ...worldMarkerPlacement(
          point,
          target.radius,
        ),
      };
      if (
        interactablePresentation
          .protectedLane ===
        "left_secondary_hud"
      ) {
        placement.y = 414;
      }
      if (
        interactablePresentation
          .protectedLane ===
        "right_course_map"
      ) {
        placement.y = 454;
      }
      const markerScale = clamp(
        point.scale,
        0.58,
        1.35,
      );
      const startHeight = inReach
        ? 51
        : 34;
      const endHeight = inReach
        ? 43
        : 25;
      const handoffX = lerp(
        placement.x,
        point.x,
        amount,
      );
      const handoffTop = lerp(
        placement.y -
          50 * markerScale,
        panelY - 16,
        amount,
      );
      const handoffWidth = lerp(
        placement.width,
        panelWidth,
        amount,
      );
      const handoffHeight = lerp(
        startHeight,
        endHeight,
        amount,
      );
      const handoffLabelY = lerp(
        placement.y -
          28 * markerScale,
        panelY,
        amount,
      );
      const handoffLabel =
        `${label}  //  ${Math.ceil(
          distance,
        )}m`;
      const handoffFontSize =
        fittedTextSize(
          handoffLabel,
          lerp(12, 11, amount),
          handoffWidth - 16,
          10,
          true,
        );
      env.ctx.save();
      env.ctx.globalAlpha *=
        guidancePresentation
          .alphaMultiplier;
      env.ctx.fillStyle = inReach
        ? "rgba(18,31,16,0.94)"
        : "rgba(2,8,4,0.84)";
      env.ctx.fillRect(
        handoffX -
          handoffWidth * 0.5,
        handoffTop,
        handoffWidth,
        handoffHeight,
      );
      if (
        guidancePresentation.topRail
      ) {
        env.ctx.fillStyle = color;
        env.ctx.fillRect(
          handoffX -
            handoffWidth * 0.5 +
            8,
          handoffTop + 4,
          handoffWidth - 16,
          2,
        );
      }
      strokeRect(
        handoffX -
          handoffWidth * 0.5,
        handoffTop,
        handoffWidth,
        handoffHeight,
        color,
        lerp(
          2,
          1.5,
          amount,
        ) +
          guidancePresentation
            .frameWidthBoost,
      );
      drawText(
        handoffLabel,
        handoffX,
        handoffLabelY,
        handoffFontSize,
        "#f1ead4",
        "center",
        true,
      );
      if (
        interactablePresentation
          .directionCue?.alpha > 0.01
      ) {
        env.ctx.save();
        env.ctx.globalAlpha *=
          interactablePresentation
            .directionCue.alpha;
        drawText(
          "\u25b6",
          handoffX +
            handoffWidth * 0.5 -
            13,
          handoffLabelY,
          11,
          color,
          "center",
          true,
        );
        env.ctx.restore();
      }
      if (inReach) {
        const reachPresentation =
          worldMarkerReachPresentation(
            targetId,
          );
        drawText(
          reachPresentation.localText,
          reachPresentation.localAlign ===
            "left"
            ? handoffX -
                handoffWidth * 0.5 +
                reachPresentation.localInset
            : handoffX,
          handoffLabelY + 18,
          10,
          color,
          reachPresentation.localAlign,
          true,
        );
      }
      env.ctx.restore();
      env.ctx.save();
      env.ctx.globalAlpha *=
        smoothstep(
          (0.55 - amount) /
            0.55,
        );
      drawText(
        "!",
        placement.x,
        placement.y -
          58 * markerScale,
        Math.round(
          24 * markerScale + 10,
        ),
        color,
        "center",
        true,
      );
      env.ctx.restore();
      return;
    }
    env.ctx.save();
    env.ctx.globalAlpha *=
      guidancePresentation
        .alphaMultiplier *
      interactablePresentation
        .centeredPanelAlpha;
    env.ctx.fillStyle = inReach
      ? "rgba(18,31,16,0.94)"
      : "rgba(2,8,4,0.84)";
    env.ctx.fillRect(
      point.x - panelWidth * 0.5,
      panelY - 16,
      panelWidth,
      inReach ? 43 : 25,
    );
    if (
      guidancePresentation.topRail
    ) {
      env.ctx.fillStyle = color;
      env.ctx.fillRect(
        point.x -
          panelWidth * 0.5 +
          8,
        panelY - 12,
        panelWidth - 16,
        2,
      );
    }
    strokeRect(
      point.x - panelWidth * 0.5,
      panelY - 16,
      panelWidth,
      inReach ? 43 : 25,
      color,
      inReach
        ? 3
        : 1.5 +
          guidancePresentation
            .frameWidthBoost,
    );
    drawText(
      `${label}  //  ${Math.ceil(
        distance,
      )}m`,
      point.x,
      panelY,
      11,
      "#f1ead4",
      "center",
      true,
    );
    if (inReach) {
      const reachPresentation =
        worldMarkerReachPresentation(
          targetId,
        );
      drawText(
        reachPresentation.localText,
        reachPresentation.localAlign ===
          "left"
          ? point.x -
              panelWidth * 0.5 +
              reachPresentation.localInset
          : point.x,
        panelY + 18,
        10,
        color,
        reachPresentation.localAlign,
        true,
      );
    }
    env.ctx.restore();
  }

  function drawCourseCollisionFootprints() {
    if (state.focusedHud && !state.hole.focus && !state.hole.mapOpen) return;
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
      const active =
        collisionContactActivelyRefreshed() &&
        state.hole.blockedObstacle ===
          obstacle.id;
      const clearance =
        obstacleClearance(
          state.player,
          obstacle,
          PLAYER_COLLISION_RADIUS,
        );
      const obstaclePoint =
        worldToScreen(
          obstacle.x,
          obstacle.y,
        );
      const approaching =
        obstaclePoint.forwardDistance >
          -5 &&
        clearance < 17;
      const nearby =
        state.hole.focus &&
        clearance < 30;
      if (
        !active &&
        !nearby &&
        !approaching
      ) {
        continue;
      }
      const footprint =
        projectedObstacleFootprint(
          obstacle,
          PLAYER_COLLISION_RADIUS,
        );
      if (
        !footprint.point.visible ||
        footprint.point.x < -180 ||
        footprint.point.x >
          WIDTH + 180
      ) {
        continue;
      }
      env.ctx.save();
      env.ctx.globalAlpha = active
        ? 0.95
        : nearby
          ? 0.36
          : clamp(
              (
                17 - clearance
              ) /
                17 *
                0.56,
              0.14,
              0.56,
            );
      env.ctx.strokeStyle = active
        ? "#ef7e45"
        : approaching
          ? "#d3c27b"
          : "#b8c58c";
      env.ctx.lineWidth = active
        ? 3
        : approaching
          ? 2
          : 1.5;
      if (!active) {
        env.ctx.setLineDash([5, 6]);
      }
      env.ctx.beginPath();
      env.ctx.ellipse(
        footprint.point.x,
        footprint.point.y,
        footprint.radiusX,
        footprint.radiusY,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.setLineDash([]);
      env.ctx.fillStyle = active
        ? "rgba(153,44,16,0.13)"
        : "rgba(79,100,51,0.06)";
      env.ctx.fill();
      env.ctx.restore();
    }
  }

  function nearbyBlockerCalloutCandidates() {
    if (renderFrameCache.blockerCallouts) {
      return renderFrameCache.blockerCallouts;
    }
    const candidates = [];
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
      const point = worldToScreen(
        obstacle.x,
        obstacle.y,
      );
      const clearance =
        obstacleClearance(
          state.player,
          obstacle,
          PLAYER_COLLISION_RADIUS,
        );
      if (
        point.visible &&
        point.forwardDistance > -4 &&
        point.x > 110 &&
        point.x < WIDTH - 110 &&
        clearance >= 0 &&
        clearance < 10 &&
        !(
          state.hole.blockedObstacle ===
            obstacle.id &&
          (
            collisionContactActivelyRefreshed() ||
            collisionReleaseEchoActive()
          )
        )
      ) {
        candidates.push({
          obstacle,
          point,
          clearance,
        });
      }
    }
    candidates.sort(
      (a, b) =>
        a.clearance - b.clearance,
    );
    renderFrameCache.blockerCallouts =
      candidates;
    return candidates;
  }

  /**
   * Finds the closest usable world interaction that has entered its final
   * readiness band. Its panel can then own the local reading lane while
   * genuinely imminent hazards still interrupt it.
   */
  function interactableContextOwnerState() {
    if (
      state.mode !== "first_hole" ||
      !state.hole
    ) {
      return null;
    }
    const changeRequest =
      activeChangeRequest();
    const candidates = [
      {
        id: "shed-key",
        target: activeKeyPoint(),
        available:
          !state.hole.keyCollected,
      },
      {
        id: "sprinkler",
        target:
          activeSprinklerPoint(),
        available:
          !state.hole.sprinklerUsed,
      },
      {
        id: changeRequest.id,
        target: changeRequest,
        available:
          !state.hole
            .changeRequestCollected &&
          !state.hole.appealUsed,
      },
      {
        id: "maintenance-shed",
        target: SHED_EXIT,
        available: true,
      },
      {
        id: "drain-exit",
        target: DRAIN_EXIT,
        available: true,
      },
    ];
    for (
      let index = 0;
      index < NIGHT_ORDER_ACTIONS.length;
      index += 1
    ) {
      const action =
        NIGHT_ORDER_ACTIONS[index];
      candidates.push({
        id: action.id,
        target: action,
        available:
          !nightOrderActionCompleted(
            action,
          ),
      });
    }
    let owner = null;
    for (
      let index = 0;
      index < candidates.length;
      index += 1
    ) {
      const candidate =
        candidates[index];
      if (!candidate.available) {
        continue;
      }
      const distance = worldDistance(
        state.player,
        candidate.target,
      );
      const readiness =
        interactionApproachReadiness(
          candidate.target,
          distance,
        );
      if (readiness < 0.78) {
        continue;
      }
      const inReach =
        distance <
        candidate.target.radius;
      if (
        !owner ||
        (
          inReach &&
          !owner.inReach
        ) ||
        (
          inReach === owner.inReach &&
          readiness >
            owner.readiness
        ) ||
        (
          inReach === owner.inReach &&
          Math.abs(
            readiness -
              owner.readiness,
          ) < 0.001 &&
          distance < owner.distance
        )
      ) {
        owner = {
          id: candidate.id,
          distance,
          readiness,
          inReach,
        };
      }
    }
    return owner;
  }

  function worldContextCueState() {
    if (renderFrameCache.worldContextCue) {
      return renderFrameCache.worldContextCue;
    }
    const distractionHandoffActive =
      activeDistractionOwnsSignalLane();
    if (
      (
        state.hole.activeNoiseHazard &&
        state.hole.messageTimer > 0.75
      ) ||
      distractionHandoffActive
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy:
          distractionHandoffActive
            ? "active_distraction_handoff"
            : "noise_hazard_consequence",
      };
      return renderFrameCache.worldContextCue;
    }
    const noise = nearestNoiseHazard();
    const imminentNoise =
      noise.hazard &&
      noise.distance <= 8;
    const footingSignalOwner =
      footingHazardSignalOwner();
    if (
      footingSignalOwner &&
      !imminentNoise
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy:
          footingSignalOwner,
      };
      return renderFrameCache.worldContextCue;
    }
    if (
      golfAimOwnsSignalLane() &&
      !imminentNoise
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy: "golf_aim",
      };
      return renderFrameCache.worldContextCue;
    }
    if (
      cadenceForecastHandoffOwnsSignalLane() &&
      !imminentNoise
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy: "cadence_forecast",
      };
      return renderFrameCache.worldContextCue;
    }
    if (
      counterRouteHandoffOwnsSignalLane() &&
      !imminentNoise
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy: "counter_route",
      };
      return renderFrameCache.worldContextCue;
    }
    if (
      state.hole.blindsideTransfer &&
      !imminentNoise
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy: "blindside_transfer",
      };
      return renderFrameCache.worldContextCue;
    }
    if (
      crosswindOwnsSignalLane() &&
      !imminentNoise
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy: "crosswind",
      };
      return renderFrameCache.worldContextCue;
    }
    if (
      nerveHoldOwnsSignalLane() &&
      !imminentNoise
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy: "nerve_hold",
      };
      return renderFrameCache.worldContextCue;
    }
    if (
      cutTraceOwnsSignalLane() &&
      !imminentNoise
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy: "cut_trace",
      };
      return renderFrameCache.worldContextCue;
    }
    if (
      listeningSearchReadOwnsSignalLane() &&
      !imminentNoise
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy:
          "listening_search",
      };
      return renderFrameCache.worldContextCue;
    }
    const focus =
      activeHudPresentationFocus();
    if (
      !imminentNoise &&
      (
        focus === "final_filing" ||
        focus === "practice_correction" ||
        focus === "risk_premium" ||
        focus === "delivery_award"
      )
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy: focus,
      };
      return renderFrameCache.worldContextCue;
    }
    const joeDialogueActive =
      joeBarkVisible();
    const threatCaptionActive =
      visibleThreatCaptions(
        focus,
      ).length > 0;
    if (
      !imminentNoise &&
      (
        joeDialogueActive ||
        threatCaptionActive
      )
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy:
          joeDialogueActive
            ? "joe_dialogue_lane"
            : "threat_caption_lane",
      };
      return renderFrameCache.worldContextCue;
    }
    const interactableOwner =
      interactableContextOwnerState();
    if (
      interactableOwner &&
      !imminentNoise
    ) {
      renderFrameCache.worldContextCue = {
        kind: "none",
        id: null,
        distance: null,
        deferredBy:
          interactableOwner.inReach
            ? "interactable_action"
            : "interactable_approach",
        ownerId:
          interactableOwner.id,
        ownerDistance:
          interactableOwner.distance,
        ownerReadiness:
          interactableOwner.readiness,
      };
      return renderFrameCache.worldContextCue;
    }
    const blocker =
      nearbyBlockerCalloutCandidates()[0] ||
      null;
    const practice =
      practiceDrillActive()
        ? state.hole.practiceDrill.target
        : null;
    const practiceDistance = practice
      ? worldDistance(
          state.player,
          practice,
        )
      : Infinity;
    const collisionDeferralOwner =
      collisionContextCueDeferralOwner();
    let cue = null;
    if (
      noise.hazard &&
      noise.distance <= 13
    ) {
      cue = {
        kind: "noise",
        id: noise.hazard.id,
        distance: noise.distance,
      };
    } else if (
      practice &&
      practiceDistance <= 22
    ) {
      cue = {
        kind: "practice",
        id: "practice_bell",
        distance: practiceDistance,
      };
    } else if (
      blocker &&
      blocker.clearance < 10 &&
      !collisionDeferralOwner
    ) {
      cue = {
        kind: "blocker",
        id: blocker.obstacle.id,
        distance: blocker.clearance,
      };
    } else if (
      noise.hazard &&
      noise.distance <= 29
    ) {
      cue = {
        kind: "noise",
        id: noise.hazard.id,
        distance: noise.distance,
      };
    } else if (
      practice &&
      practiceDistance <= 58
    ) {
      cue = {
        kind: "practice",
        id: "practice_bell",
        distance: practiceDistance,
      };
    }
    renderFrameCache.worldContextCue =
      cue || {
        kind: "none",
        id: null,
        distance: null,
        deferredBy:
          blocker &&
          blocker.clearance < 10 &&
          collisionDeferralOwner
            ? collisionDeferralOwner
            : null,
      };
    return renderFrameCache.worldContextCue;
  }

  function blockerCalloutPresentation(
    candidate,
  ) {
    const footprint =
      projectedObstacleFootprint(
        candidate.obstacle,
        PLAYER_COLLISION_RADIUS,
      );
    const labelX = clamp(
      candidate.point.x,
      154,
      COURSE_MAP_X - 116,
    );
    const protectedLabelFloor =
      COURSE_CAMERA.horizonY + 58;
    const initialLabelY = clamp(
      candidate.point.y -
        footprint.radiusY -
        12,
      370,
      HEIGHT - 176,
    );
    const crosshairX = WIDTH * 0.5;
    const crosshairY = HEIGHT * 0.52;
    const wouldOverlapCrosshair =
      Math.abs(
        labelX - crosshairX,
      ) < 118 &&
      Math.abs(
        initialLabelY - crosshairY,
      ) < 30;
    const labelY = wouldOverlapCrosshair
      ? clamp(
          initialLabelY - 42,
          protectedLabelFloor,
          HEIGHT - 176,
        )
      : initialLabelY;
    return {
      footprint,
      labelX,
      labelY,
      crosshairAvoided:
        wouldOverlapCrosshair,
      crosshairClearance:
        Math.abs(
          labelY - crosshairY,
        ) - 14,
    };
  }

  function drawNearbyBlockerCallouts() {
    if (state.focusedHud && !state.hole.focus && !state.hole.mapOpen) return;
    const cue = worldContextCueState();
    if (cue.kind !== "blocker") {
      return;
    }
    const candidate =
      nearbyBlockerCalloutCandidates()
        .find(
          (entry) =>
            entry.obstacle.id ===
            cue.id,
        );
    if (!candidate) {
      return;
    }
    const presentation =
      blockerCalloutPresentation(
        candidate,
      );
    const labelX =
      presentation.labelX;
    const labelY =
      presentation.labelY;
    env.ctx.save();
    env.ctx.globalAlpha = clamp(
      1 -
        candidate.clearance /
          14,
      0.4,
      0.9,
    );
    env.ctx.fillStyle =
      "rgba(5,10,5,0.82)";
    env.ctx.fillRect(
      labelX - 104,
      labelY - 14,
      208,
      27,
    );
    strokeRect(
      labelX - 104,
      labelY - 14,
      208,
      27,
      "#c8bb78",
      1.5,
    );
    drawText(
      `SOLID  //  ${(candidate.obstacle.landmark || "OBSTACLE").toUpperCase()}  ${Math.ceil(candidate.clearance)}m`,
      labelX,
      labelY + 4,
      10,
      "#e5d9ac",
      "center",
      true,
    );
    env.ctx.strokeStyle =
      "rgba(213,197,122,0.7)";
    env.ctx.lineWidth = 1.5;
    env.ctx.beginPath();
    env.ctx.moveTo(
      labelX,
      labelY + 14,
    );
    env.ctx.lineTo(
      candidate.point.x,
      candidate.point.y - 4,
    );
    env.ctx.stroke();
    env.ctx.restore();
  }

  function activeCollisionObstacle() {
    return (
      COURSE_OBSTACLES.find(
        (candidate) =>
          candidate.id ===
          state.hole.blockedObstacle,
      ) || {
        id: state.hole.blockedObstacle,
        x: state.hole.blockedWorldX,
        y: state.hole.blockedWorldY,
        radius:
          state.hole.blockedRadius,
        radiusX:
          state.hole.blockedRadiusX,
        radiusY:
          state.hole.blockedRadiusY,
        landmark:
          state.hole.blockedLandmark,
      }
    );
  }

  function collisionContactPresentation(
    obstacle,
  ) {
    const footprint =
      projectedObstacleFootprint(
        obstacle,
        PLAYER_COLLISION_RADIUS,
      );
    const transformedPoint =
      transformCourseScreenPoint(
        footprint.point,
      );
    const targetX = clamp(
      transformedPoint.x,
      108,
      WIDTH - 108,
    );
    const targetY = clamp(
      transformedPoint.y,
      COURSE_CAMERA.horizonY + 52,
      HEIGHT - 190,
    );
    const initialLabelY = clamp(
      targetY - 76,
      COURSE_CAMERA.horizonY + 18,
      HEIGHT - 252,
    );
    const crosshairX = WIDTH * 0.5;
    const crosshairY = HEIGHT * 0.52;
    const panelTop = initialLabelY - 18;
    const panelBottom = initialLabelY + 36;
    const wouldOverlapCrosshair =
      Math.abs(
        targetX - crosshairX,
      ) < 134 &&
      crosshairY + 12 >= panelTop &&
      crosshairY - 12 <= panelBottom;
    const labelY = wouldOverlapCrosshair
      ? clamp(
          crosshairY - 70,
          COURSE_CAMERA.horizonY + 18,
          HEIGHT - 252,
        )
      : initialLabelY;
    return {
      footprint,
      transformedPoint,
      targetX,
      targetY,
      labelY,
      crosshairAvoided:
        wouldOverlapCrosshair,
      crosshairClearance:
        wouldOverlapCrosshair
          ? crosshairY -
            (labelY + 36)
          : Math.max(
              Math.abs(
                targetX - crosshairX,
              ) - 118,
              Math.min(
                Math.abs(
                  crosshairY - panelTop,
                ),
                Math.abs(
                  crosshairY - panelBottom,
                ),
              ),
            ),
    };
  }

  /**
   * Lets a sustained scrape remain readable without holding the entire
   * collision treatment at fresh-impact intensity forever.
   */
  function collisionContactFeedbackPresentation() {
    const contactAge = Math.max(
      0,
      state.time -
        state.hole.blockedContactStartedAt,
    );
    const settleLinear = clamp(
      (
        contactAge -
        COLLISION_CONTACT_FULL_EMPHASIS_SECONDS
      ) /
        COLLISION_CONTACT_SETTLE_SECONDS,
      0,
      1,
    );
    const settleProgress =
      state.reducedMotion
        ? settleLinear > 0
          ? 1
          : 0
        : smoothstep(settleLinear);
    const sustainedEmphasis =
      1 -
      (
        1 -
        COLLISION_CONTACT_STEADY_EMPHASIS
      ) * settleProgress;
    const timerEmphasis = clamp(
      state.hole.blockedTimer * 1.65,
      0,
      1,
    );
    const activelyRefreshed =
      collisionContactActivelyRefreshed();
    const releaseAge = Math.max(
      0,
      state.time -
        state.hole.blockedContactRefreshedAt -
        COLLISION_CONTACT_REFRESH_GRACE_SECONDS,
    );
    const releaseProgress = clamp(
      releaseAge /
        COLLISION_CONTACT_RELEASE_ECHO_SECONDS,
      0,
      1,
    );
    const releaseEnvelope =
      activelyRefreshed
        ? 1
        : state.reducedMotion
          ? releaseProgress < 1
            ? 1
            : 0
          : 1 - smoothstep(releaseProgress);
    const emphasis =
      Math.min(
        sustainedEmphasis,
        timerEmphasis,
      ) * releaseEnvelope;
    const visualVisible =
      emphasis > 0.01;
    return {
      contactAge,
      settleProgress,
      emphasis,
      visualVisible,
      activelyRefreshed,
      correctionActive:
        activelyRefreshed,
      instructionMode:
        activelyRefreshed
          ? "blocked_escape"
          : "released_live_input",
      instruction:
        activelyRefreshed
          ? state.hole.blockedEscape ||
            "MOVE AROUND"
          : "LIVE INPUT  //  KEEP MOVING",
      releaseAge,
      releaseProgress,
      releaseDurationSeconds:
        COLLISION_CONTACT_RELEASE_ECHO_SECONDS,
      mode:
        !activelyRefreshed
          ? visualVisible
            ? state.reducedMotion
              ? "release_static"
              : "release_fade"
            : "release_complete"
          : settleProgress >= 1
            ? "steady_scrape"
            : settleProgress > 0
              ? "impact_settle"
              : "fresh_impact",
    };
  }

  /**
   * Distinguishes movement that is still being rejected by a blocker from
   * the longer visual collision echo retained for readability.
   */
  function collisionContactActivelyRefreshed() {
    return Boolean(
      state.hole?.blockedTimer > 0 &&
      state.time -
        state.hole.blockedContactRefreshedAt <=
        COLLISION_CONTACT_REFRESH_GRACE_SECONDS,
    );
  }

  /**
   * Keeps one short positive confirmation after physical correction yields.
   */
  function collisionReleaseEchoActive() {
    return Boolean(
      state.hole?.blockedTimer > 0 &&
      !collisionContactActivelyRefreshed() &&
      state.time -
        state.hole.blockedContactRefreshedAt -
        COLLISION_CONTACT_REFRESH_GRACE_SECONDS <
        COLLISION_CONTACT_RELEASE_ECHO_SECONDS,
    );
  }

  /**
   * Gives one physical collision sole ownership of immediate contact identity.
   * Ambient or tactical state banners keep their timers, but yield while the
   * grounded collision card is active or completing its short release echo.
   */
  function collisionStateBannerRelationship(
    collisionTargetId =
      state.hole?.blockedObstacle || null,
    contactActive =
      collisionContactActivelyRefreshed(),
    releaseEchoActive =
      collisionReleaseEchoActive(),
    stateBannerText =
      state.hole?.stateBanner || null,
  ) {
    const ownsImmediateSignalLane =
      Boolean(
        collisionTargetId &&
          (
            contactActive ||
            releaseEchoActive
          ),
      );
    return {
      collisionTargetId:
        ownsImmediateSignalLane
          ? collisionTargetId
          : null,
      phase: contactActive
        ? "contact"
        : releaseEchoActive
          ? "release_echo"
          : "clear",
      ownsImmediateSignalLane,
      stateBannerText,
      stateBannerVisible:
        Boolean(stateBannerText) &&
        !ownsImmediateSignalLane,
      matchingThreatCaptionVisible:
        Boolean(stateBannerText) &&
        !ownsImmediateSignalLane,
      deferredBy:
        ownsImmediateSignalLane
          ? contactActive
            ? "collision_contact"
            : "collision_release_echo"
          : null,
      rule:
        "one_physical_contact_one_visible_identity",
    };
  }

  function pendingCollisionDialogueHandoff() {
    return Boolean(
      state.hole?.joeBarkDeferredByCollision &&
      state.hole.joeBark &&
      state.hole.joeBarkTimer > 0,
    );
  }

  /**
   * Gives ambient obstacle guidance a precise reason to yield without tying
   * it to the longer collision-memory timer.
   */
  function collisionContextCueDeferralOwner() {
    if (collisionContactActivelyRefreshed()) {
      return "collision_contact";
    }
    if (collisionReleaseEchoActive()) {
      return "collision_release";
    }
    if (pendingCollisionDialogueHandoff()) {
      return "collision_settle";
    }
    return null;
  }

  function collisionContactTransferPresentation() {
    const active = Boolean(
      !state.reducedMotion &&
      state.hole.blockedTransferFrom &&
      state.hole.blockedTransferTimer > 0,
    );
    return {
      active,
      previousId:
        active
          ? state.hole.blockedTransferFrom.id
          : null,
      progress:
        active
          ? clamp(
              1 -
                state.hole.blockedTransferTimer /
                  COLLISION_CONTACT_TRANSFER_SECONDS,
              0,
              1,
            )
          : 1,
      durationSeconds:
        COLLISION_CONTACT_TRANSFER_SECONDS,
      mode:
        active
          ? "authoritative_new_contact_with_retiring_footprint"
          : state.reducedMotion
            ? "instant_reduced_motion"
            : "settled",
    };
  }

  function drawCollisionContactTransferAfterimage() {
    const transfer =
      collisionContactTransferPresentation();
    if (!transfer.active) {
      return;
    }
    const presentation =
      collisionContactPresentation(
        state.hole.blockedTransferFrom,
      );
    const footprint = presentation.footprint;
    const point = presentation.transformedPoint;
    env.ctx.save();
    env.ctx.globalAlpha =
      (1 - transfer.progress) * 0.28;
    env.ctx.strokeStyle = "#ef7e45";
    env.ctx.lineWidth = 1.5;
    env.ctx.setLineDash([6, 6]);
    env.ctx.beginPath();
    env.ctx.ellipse(
      presentation.targetX,
      presentation.targetY,
      Math.max(
        12,
        footprint.radiusX * point.scale,
      ),
      Math.max(
        5,
        footprint.radiusY * point.scale,
      ),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();
    env.ctx.restore();
  }

  function drawCollisionContactOverlay() {
    if (state.hole.blockedTimer <= 0) {
      return;
    }
    const obstacle =
      activeCollisionObstacle();
    const presentation =
      collisionContactPresentation(
        obstacle,
      );
    const footprint =
      presentation.footprint;
    const transformedPoint =
      presentation.transformedPoint;
    const targetX =
      presentation.targetX;
    const targetY =
      presentation.targetY;
    const labelY =
      presentation.labelY;
    const feedback =
      collisionContactFeedbackPresentation();
    const alpha = feedback.emphasis;
    const correctionActive =
      feedback.correctionActive;
    const contactColor =
      correctionActive
        ? "#ef7e45"
        : "#79d1aa";
    const contactTextColor =
      correctionActive
        ? "#f4d1a7"
        : "#c8efdc";
    drawCollisionContactTransferAfterimage();
    if (!feedback.visualVisible) {
      return;
    }
    const blockedName = (
      obstacle.landmark ||
      obstacle.id ||
      "boundary"
    ).toUpperCase();
    env.ctx.save();
    env.ctx.globalAlpha = alpha;
    if (correctionActive) {
      env.ctx.fillStyle =
        "rgba(105,28,10,0.12)";
      env.ctx.fillRect(
        0,
        HEIGHT * 0.48,
        WIDTH,
        HEIGHT * 0.52,
      );
    }
    env.ctx.strokeStyle = contactColor;
    env.ctx.lineWidth = 2;
    env.ctx.beginPath();
    env.ctx.ellipse(
      targetX,
      targetY,
      Math.max(
        12,
        footprint.radiusX *
          transformedPoint.scale,
      ),
      Math.max(
        5,
        footprint.radiusY *
          transformedPoint.scale,
      ),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();
    env.ctx.beginPath();
    env.ctx.moveTo(
      targetX,
      labelY + 36,
    );
    env.ctx.lineTo(
      targetX,
      targetY - 8,
    );
    env.ctx.stroke();
    env.ctx.globalAlpha =
      correctionActive
        ? alpha
        : Math.min(
            0.56,
            alpha * 1.65,
          );
    env.ctx.fillStyle =
      "rgba(15,6,3,0.94)";
    env.ctx.fillRect(
      targetX - 118,
      labelY - 18,
      236,
      54,
    );
    strokeRect(
      targetX - 118,
      labelY - 18,
      236,
      54,
      contactColor,
      2,
    );
    drawText(
      correctionActive
        ? `BLOCKED BY  //  ${blockedName}`
        : `CLEAR OF  //  ${blockedName}`,
      targetX,
      labelY,
      11,
      contactTextColor,
      "center",
      true,
    );
    drawText(
      feedback.instruction,
      targetX,
      labelY + 20,
      12,
      correctionActive
        ? "#ef8b54"
        : "#79d1aa",
      "center",
      true,
    );
    env.ctx.restore();
  }

  function navigationRibbonSamples() {
    const guide =
      state.hole.navigationGuide;
    if (
      !guide ||
      guide.path.length === 0
    ) {
      return [];
    }
    const route = [
      {
        x: state.player.x,
        y: state.player.y,
      },
      ...guide.path,
    ];
    const samples = [];
    let distanceAlong = 9;
    let routeDistance = 0;
    for (
      let index = 0;
      index < route.length - 1;
      index += 1
    ) {
      const start = route[index];
      const end = route[index + 1];
      const segmentDistance =
        worldDistance(start, end);
      while (
        distanceAlong <=
          routeDistance +
            segmentDistance &&
        samples.length < 11
      ) {
        const amount = clamp(
          (
            distanceAlong -
            routeDistance
          ) /
            Math.max(
              0.001,
              segmentDistance,
            ),
          0,
          1,
        );
        samples.push({
          x: lerp(
            start.x,
            end.x,
            amount,
          ),
          y: lerp(
            start.y,
            end.y,
            amount,
          ),
        });
        distanceAlong += 9;
      }
      routeDistance +=
        segmentDistance;
      if (
        routeDistance > 99 ||
        samples.length >= 11
      ) {
        break;
      }
    }
    return samples;
  }

  function navigationRibbonEntries() {
    return navigationRibbonSamples()
      .map((sample, index) => ({
        sample,
        index,
        point: worldToScreen(
          sample.x,
          sample.y,
        ),
      }));
  }

  function visibleNavigationRibbonEntries() {
    if (!routeThreadVisible()) return [];
    return navigationRibbonEntries()
      .filter(
        (entry) =>
          entry.point.visible &&
          entry.point.x > -90 &&
          entry.point.x <
            WIDTH + 90,
      );
  }

  function visibleNavigationRibbonSegments() {
    if (!routeThreadVisible()) return [];
    const entries =
      navigationRibbonEntries();
    const segments = [];
    for (
      let index = 0;
      index < entries.length - 1;
      index += 1
    ) {
      const start = entries[index];
      const end = entries[index + 1];
      if (
        start.point.visible &&
        end.point.visible &&
        Math.max(
          start.point.x,
          end.point.x,
        ) > -90 &&
        Math.min(
          start.point.x,
          end.point.x,
        ) < WIDTH + 90
      ) {
        segments.push({
          start,
          end,
        });
      }
    }
    return segments;
  }

  /**
   * Keeps the diegetic route readable as the course palette darkens without
   * lifting it above physical cover or turning it into a screen-space HUD.
   */
  function navigationRibbonPresentation(
    samples = navigationRibbonSamples(),
  ) {
    const contrastZones = [
      "maintenance_maze",
      "dead_green",
      "night_range",
      "release_corridor",
    ];
    const sampledZones = [
      ...new Set(
        samples.map(
          (sample) =>
            courseZoneAt(sample.y).id,
        ),
      ),
    ];
    const forcedContrast =
      state.highContrastNavigation ===
      true;
    const lateCourseContrast =
      forcedContrast ||
      sampledZones.some((zoneId) =>
        contrastZones.includes(zoneId),
      );
    return {
      mode: forcedContrast
        ? "accessibility_high_contrast"
        : lateCourseContrast
        ? "late_course_ground_contrast"
        : "restrained_ground_thread",
      lateCourseContrast,
      forcedContrast,
      sampledZones,
      dash: forcedContrast
        ? [4, 4]
        : lateCourseContrast
        ? [3, 5]
        : [2, 7],
      underlayWidth: forcedContrast
        ? 7
        : lateCourseContrast
        ? 5.5
        : 4,
      underlayAlpha: forcedContrast
        ? 0.9
        : lateCourseContrast
        ? 0.78
        : 0.68,
      threadWidth: forcedContrast
        ? 3
        : lateCourseContrast
        ? 2
        : 1.5,
      threadAlphaBase: forcedContrast
        ? 0.78
        : lateCourseContrast
        ? 0.5
        : 0.28,
      threadAlphaPulse: forcedContrast
        ? 0.06
        : lateCourseContrast
        ? 0.08
        : 0.05,
      reflectorAlphaMinimum:
        forcedContrast
          ? 0.72
          : lateCourseContrast
            ? 0.42
            : 0.26,
      reflectorAlphaMaximum:
        forcedContrast
          ? 1
          : lateCourseContrast
            ? 0.9
            : 0.82,
    };
  }

  /**
   * Gives an active slow-footing escape the short-horizon route. Approach
   * advice keeps the objective geometry; actual drag temporarily yields it.
   */
  function navigationRibbonCaptionPresentation(
    visibleReflectors =
      visibleNavigationRibbonEntries()
        .length,
  ) {
    const footingEscapeOwner =
      activeFootingNavigationOverride();
    const footingSignalOwner =
      footingHazardSignalOwner();
    const placement =
      navigationRibbonCaptionPlacement();
    return {
      visible:
        visibleReflectors > 0 &&
        !footingEscapeOwner &&
        !footingSignalOwner && !gameplayReadability().compact,
      deferredBy:
        footingEscapeOwner?.owner ||
        footingSignalOwner || (gameplayReadability().compact ? "focused_hud" : null),
      routeGeometryVisible:
        visibleReflectors > 0 &&
        !footingEscapeOwner,
      placement,
    };
  }

  /**
   * Keeps the world-route caption attached to its first reflector while
   * protecting both canvas edges and the persistent course map.
   */
  function navigationRibbonCaptionPlacement(
    visible =
      visibleNavigationRibbonEntries(),
    guide =
      state.hole.navigationGuide,
  ) {
    if (
      !guide?.target ||
      visible.length === 0
    ) {
      return null;
    }
    const source = visible[0].point;
    const text =
      `${guide.targetLabel}  //  FOLLOW LANTERNS`;
    const width = Math.ceil(
      text.length * 5.5,
    );
    const halfWidth = width * 0.5;
    const safeLeft =
      18 + halfWidth;
    const safeRight = Math.max(
      safeLeft,
      COURSE_MAP_X -
        18 -
        halfWidth,
    );
    const x = clamp(
      source.x,
      safeLeft,
      safeRight,
    );
    return {
      text,
      x,
      y: source.y + 24,
      sourceX: source.x,
      width,
      edgeAdjusted:
        Math.abs(x - source.x) > 0.5,
      fullyInsideSafeArea:
        x - halfWidth >= 18 &&
        x + halfWidth <=
          COURSE_MAP_X - 18,
      safeRegion:
        "canvas_left_to_course_map",
    };
  }

  /**
   * Hands body-relative forward route art off before the rear camera completes
   * its turn. This prevents a forward clearance lane from being reprojected as
   * a plausible but mirrored route across the ground behind the player.
   */
  function forwardImmediateRouteCameraPresentation(
    viewAmount = lookBackView().amount,
  ) {
    const normalized = clamp(
      (viewAmount - 0.12) / 0.28,
      0,
      1,
    );
    const routeAlpha =
      1 - smoothstep(normalized);
    const cueAlpha = smoothstep(
      clamp(
        (viewAmount - 0.42) /
          0.34,
        0,
        1,
      ),
    );
    return {
      viewAmount,
      routeAlpha,
      routeVisible: routeAlpha > 0.02,
      cueAlpha,
      rearCueVisible: cueAlpha > 0.02,
      rule:
        "body_relative_forward_route_fades_before_rear_projection_then_returns_after_the_camera_faces_forward",
    };
  }

  function rearImmediateRouteHandoffPresentation(
    viewAmount = lookBackView().amount,
    action =
      immediateRouteActionPresentation(),
  ) {
    const camera =
      forwardImmediateRouteCameraPresentation(
        viewAmount,
      );
    if (
      !action ||
      ![
        "collision_recovery",
        "footing_escape",
      ].includes(action.phase)
    ) {
      return {
        active: false,
        visible: false,
        camera,
        rule:
          "rear_handoff_exists_only_for_an_active_body_relative_immediate_route",
      };
    }
    const instruction =
      action.text.split(" // ")[0];
    const bodyInstruction =
      instruction === "CLEAR AHEAD"
        ? "BODY FORWARD"
        : instruction === "STEP BACK"
          ? "BODY BACK"
          : instruction.startsWith(
                "CLEAR ",
              )
            ? instruction.replace(
                "CLEAR ",
                "BODY ",
              )
            : instruction;
    return {
      active: true,
      visible:
        camera.rearCueVisible,
      phase: action.phase,
      routeOwner:
        action.routeOwner,
      bodyInstruction,
      targetId: action.targetId,
      targetLabel:
        action.targetLabel,
      distance: action.distance,
      color: action.color,
      cueAlpha: camera.cueAlpha,
      worldRouteDeferred:
        !camera.routeVisible,
      mapRetained: true,
      movementBodyRelative: true,
      camera,
      rule:
        "rear_view_retires_mirrored_world_geometry_keeps_the_body_relative_route_on_the_map_and_names_the_release_handoff",
    };
  }

  /**
   * Projects a short collision-clearance waypoint into a near-field route.
   * Recovery nodes are often closer than the ordinary nine-meter ribbon
   * sampling interval, so they need a dedicated player-origin presentation.
   */
  function collisionRecoveryWorldRoutePresentation(
    recovery =
      state.hole?.navigationGuide
        ?.collisionRecovery || null,
    viewAmount = lookBackView().amount,
  ) {
    const cameraHandoff =
      forwardImmediateRouteCameraPresentation(
        viewAmount,
      );
    if (!recovery) {
      return {
        active: false,
        visible: false,
        startsAtPlayer: false,
        visibleSegments: 0,
        markerVisible: false,
        cameraVisibility:
          cameraHandoff.routeAlpha,
        deferredBy: null,
        origin: null,
        target: null,
        rule:
          "short_collision_recovery_owns_one_near_field_route_until_clearance_then_objective_navigation_resumes",
      };
    }
    const obstacle =
      COURSE_OBSTACLES.find(
        (candidate) =>
          candidate.id ===
          recovery.obstacleId,
      ) || null;
    const landmark =
      obstacle?.landmark ||
      "obstacle";
    const compactLandmark = landmark
      .split(" ")
      .slice(-2)
      .join(" ")
      .toUpperCase();
    const playerPoint = worldToScreen(
      state.player.x,
      state.player.y,
    );
    const projectedTarget =
      worldToScreen(
        recovery.x,
        recovery.y,
      );
    const lateral =
      recovery.direction === "LEFT" ||
      recovery.direction === "RIGHT";
    const origin = {
      x: clamp(
        playerPoint.x,
        64,
        COURSE_MAP_X - 64,
      ),
      y: HEIGHT - 180,
    };
    const target = {
      x: clamp(
        projectedTarget.x,
        64,
        COURSE_MAP_X - 64,
      ),
      y: lateral
        ? HEIGHT - 154
        : clamp(
            projectedTarget.y,
            COURSE_CAMERA.horizonY +
              68,
            HEIGHT - 154,
          ),
    };
    const instruction = Math.abs(cameraYaw()) > 0.001 ? clearanceInstruction(recovery) :
      recovery.direction === "BACK"
        ? "STEP BACK"
        : recovery.direction ===
            "FORWARD"
          ? "CLEAR AHEAD"
          : `CLEAR ${recovery.direction}`;
    return {
      active: true,
      visible:
        cameraHandoff.routeVisible,
      startsAtPlayer: true,
      visibleSegments:
        cameraHandoff.routeVisible
          ? 1
          : 0,
      markerVisible:
        cameraHandoff.routeVisible,
      cameraVisibility:
        cameraHandoff.routeAlpha,
      deferredBy:
        cameraHandoff.routeVisible
          ? null
          : "rear_view",
      obstacleId:
        recovery.obstacleId,
      obstacleLabel:
        landmark.toUpperCase(),
      targetLabel:
        `${compactLandmark} CLEAR`,
      instruction,
      direction: recovery.direction,
      phase: recovery.phase,
      remainingDistance:
        recovery.remainingDistance,
      color:
        recovery.phase === "contact"
          ? "#ef8b54"
          : "#d9a55d",
      origin,
      target,
      worldTarget: {
        x: recovery.x,
        y: recovery.y,
      },
      rule:
        "short_collision_recovery_owns_one_near_field_route_until_clearance_then_objective_navigation_resumes",
    };
  }

  function drawWorldNavigationRibbon(
    footingGuidance = null,
  ) {
    if(state.focusedHud && !state.hole.focus && !state.hole.mapOpen && !state.routeGuidance)return;
    if (!routeThreadVisible()) return;
    const guide =
      state.hole.navigationGuide;
    const footingOverride =
      activeFootingNavigationOverride();
    if (
      footingOverride &&
      footingGuidance?.active
    ) {
      return;
    }
    const samples =
      navigationRibbonSamples();
    if (
      !guide ||
      !guide.target ||
      samples.length === 0
    ) {
      return;
    }
    const visible =
      visibleNavigationRibbonEntries();
    const captionPresentation =
      navigationRibbonCaptionPresentation(
        visible.length,
      );
    env.ctx.save();
    // Keep the route caption; navigation no longer paints dashes or arrows on the ground.
    if (
      captionPresentation.visible &&
      captionPresentation.placement
    ) {
      const placement =
        captionPresentation.placement;
      drawText(
        placement.text,
        placement.x,
        placement.y,
        9,
        guide.targetColor,
        "center",
        true,
      );
    }
    env.ctx.restore();
  }

  function drawCollisionRecoveryWorldRoute(
    presentation =
      collisionRecoveryWorldRoutePresentation(),
  ) {
    if (
      !presentation.active ||
      !presentation.visible
    ) {
      return;
    }
    const direction = Math.atan2(
      presentation.target.y -
        presentation.origin.y,
      presentation.target.x -
        presentation.origin.x,
    );
    const length = Math.hypot(
      presentation.target.x -
        presentation.origin.x,
      presentation.target.y -
        presentation.origin.y,
    );
    const pulse =
      (
        state.reducedMotion
          ? 0.86
          : 0.78 +
            (
              Math.sin(
                state.time * 4.2,
              ) + 1
            ) *
              0.08
      ) *
      presentation.cameraVisibility;
    env.ctx.save();
    env.ctx.lineCap = "round";
    env.ctx.setLineDash([8, 6]);
    env.ctx.lineDashOffset =
      state.reducedMotion
        ? 0
        : -state.time * 11;
    env.ctx.beginPath();
    env.ctx.moveTo(
      presentation.origin.x,
      presentation.origin.y,
    );
    env.ctx.lineTo(
      presentation.target.x,
      presentation.target.y,
    );
    env.ctx.strokeStyle =
      "rgba(2,8,5,0.9)";
    env.ctx.lineWidth =
      state.highContrastNavigation
        ? 11
        : 8;
    env.ctx.stroke();
    env.ctx.globalAlpha = pulse;
    env.ctx.strokeStyle =
      presentation.color;
    env.ctx.lineWidth =
      state.highContrastNavigation
        ? 4.5
        : 3.5;
    env.ctx.stroke();
    env.ctx.setLineDash([]);
    env.ctx.lineDashOffset = 0;
    const chevronCount = clamp(
      Math.floor(length / 76),
      2,
      4,
    );
    for (
      let index = 0;
      index < chevronCount;
      index += 1
    ) {
      const amount =
        (index + 1) /
        (chevronCount + 1);
      const size = 9;
      env.ctx.save();
      env.ctx.translate(
        lerp(
          presentation.origin.x,
          presentation.target.x,
          amount,
        ),
        lerp(
          presentation.origin.y,
          presentation.target.y,
          amount,
        ),
      );
      env.ctx.rotate(direction);
      env.ctx.globalAlpha = pulse;
      env.ctx.strokeStyle =
        presentation.color;
      env.ctx.lineWidth = 2.5;
      env.ctx.beginPath();
      env.ctx.moveTo(
        -size * 0.7,
        -size * 0.58,
      );
      env.ctx.lineTo(size * 0.34, 0);
      env.ctx.lineTo(
        -size * 0.7,
        size * 0.58,
      );
      env.ctx.stroke();
      env.ctx.restore();
    }
    env.ctx.save();
    env.ctx.translate(
      presentation.target.x,
      presentation.target.y,
    );
    env.ctx.globalAlpha = pulse;
    env.ctx.scale(1, 0.42);
    env.ctx.strokeStyle =
      "rgba(2,8,5,0.9)";
    env.ctx.lineWidth = 9;
    env.ctx.beginPath();
    env.ctx.arc(
      0,
      0,
      16,
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();
    env.ctx.strokeStyle =
      presentation.color;
    env.ctx.lineWidth = 3.5;
    env.ctx.stroke();
    env.ctx.restore();
    env.ctx.save();
    env.ctx.translate(
      presentation.target.x,
      presentation.target.y - 8,
    );
    env.ctx.rotate(Math.PI * 0.25);
    env.ctx.globalAlpha = pulse;
    env.ctx.strokeStyle =
      presentation.color;
    env.ctx.lineWidth = 2.5;
    env.ctx.strokeRect(-7, -7, 14, 14);
    env.ctx.restore();
    drawText(
      presentation.targetLabel,
      presentation.target.x,
      presentation.target.y - 29,
      8,
      presentation.color,
      "center",
      true,
    );
    env.ctx.restore();
  }

  /**
   * Draws the selected footing bypass as a short world-space route. It is
   * rendered beneath physical entities so cover still occludes the lane.
   */
  function footingHazardRouteWorldSamples(
    guidance,
    player = state.player,
  ) {
    if (
      !guidance?.visible ||
      !guidance.selected?.valid
    ) {
      return [];
    }
    const samples = [];
    if (guidance.active) {
      samples.push({
        x: player.x,
        y: player.y,
        role: "player",
      });
    }
    samples.push(
      {
        ...guidance.selected.entry,
        role: "entry",
      },
      {
        ...guidance.selected.middle,
        role: "lane",
      },
      {
        ...guidance.selected.exit,
        role: "exit",
      },
    );
    return samples;
  }

  /**
   * Clips one projected ground segment to the playable first-person view.
   * Keeping intersecting segments matters when a wide bypass temporarily
   * leaves the camera before returning to the visible course ahead.
   */
  function clipFootingRouteSegment(
    start,
    end,
  ) {
    const bounds = {
      left: 38,
      right: WIDTH - 38,
      top:
        COURSE_CAMERA.horizonY + 10,
      bottom: HEIGHT - 106,
    };
    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    const p = [
      -deltaX,
      deltaX,
      -deltaY,
      deltaY,
    ];
    const q = [
      start.x - bounds.left,
      bounds.right - start.x,
      start.y - bounds.top,
      bounds.bottom - start.y,
    ];
    let startAmount = 0;
    let endAmount = 1;
    for (
      let index = 0;
      index < p.length;
      index += 1
    ) {
      if (Math.abs(p[index]) < 0.0001) {
        if (q[index] < 0) {
          return null;
        }
        continue;
      }
      const amount =
        q[index] / p[index];
      if (p[index] < 0) {
        if (amount > endAmount) {
          return null;
        }
        startAmount = Math.max(
          startAmount,
          amount,
        );
      } else {
        if (amount < startAmount) {
          return null;
        }
        endAmount = Math.min(
          endAmount,
          amount,
        );
      }
    }
    return {
      start: {
        x: lerp(
          start.x,
          end.x,
          startAmount,
        ),
        y: lerp(
          start.y,
          end.y,
          startAmount,
        ),
      },
      end: {
        x: lerp(
          start.x,
          end.x,
          endAmount,
        ),
        y: lerp(
          start.y,
          end.y,
          endAmount,
        ),
      },
      clipped:
        startAmount > 0 ||
        endAmount < 1,
    };
  }

  function footingHazardRoutePresentation(
    guidance,
  ) {
    const cameraHandoff =
      forwardImmediateRouteCameraPresentation();
    const hierarchyDeferredBy =
      guidance?.active
        ? null
        : footingHazardPlaqueDeferralOwner();
    if (hierarchyDeferredBy) {
      return {
        visible: false,
        startsAtPlayer: false,
        ingressVisible: false,
        visibleSegments: 0,
        offscreenContinuation: false,
        edgeBridgeVisible: false,
        exitMarkerVisible: false,
        cameraVisibility:
          cameraHandoff.routeAlpha,
        deferredBy:
          hierarchyDeferredBy,
        segments: [],
        exitPoint: null,
        physicalHazardArtRetained:
          true,
        gameplayEffect: "none",
        rule:
          "optional_bypass_card_and_ground_route_yield_together_while_active_footing_escape_remains_authoritative",
      };
    }
    const samples =
      footingHazardRouteWorldSamples(
        guidance,
      );
    if (samples.length < 2) {
      return {
        visible: false,
        startsAtPlayer: false,
        ingressVisible: false,
        visibleSegments: 0,
        offscreenContinuation: false,
        edgeBridgeVisible: false,
        exitMarkerVisible: false,
        cameraVisibility:
          cameraHandoff.routeAlpha,
        deferredBy: null,
        segments: [],
        exitPoint: null,
      };
    }
    const projected = samples.map(
      (sample) => {
        const point = worldToScreen(
          sample.x,
          sample.y,
        );
        return {
          ...sample,
          point:
            guidance.active &&
            sample.role === "player"
              ? {
                  ...point,
                  y: HEIGHT - 180,
                  visible: true,
                  firstPersonOrigin:
                    true,
                }
              : point,
        };
      },
    );
    const segments = [];
    for (
      let index = 0;
      index < projected.length - 1;
      index += 1
    ) {
      const clipped =
        clipFootingRouteSegment(
          projected[index].point,
          projected[index + 1]
            .point,
        );
      if (!clipped) {
        continue;
      }
      segments.push({
        ...clipped,
        fromRole:
          projected[index].role,
        toRole:
          projected[index + 1]
            .role,
      });
    }
    const exitPoint =
      projected[projected.length - 1]
        .point;
    const edgeX =
      guidance.selected.side < 0
        ? 38
        : WIDTH - 38;
    const edgePoints = [];
    for (
      let index = 0;
      index < segments.length;
      index += 1
    ) {
      for (const point of [
        segments[index].start,
        segments[index].end,
      ]) {
        if (
          Math.abs(point.x - edgeX) <=
          1
        ) {
          edgePoints.push(point);
        }
      }
    }
    let edgeBridgeVisible = false;
    if (
      guidance.active &&
      edgePoints.length >= 2
    ) {
      const edgeYs = edgePoints.map(
        (point) => point.y,
      );
      const upperY = Math.min(...edgeYs);
      const lowerY = Math.max(...edgeYs);
      if (lowerY - upperY > 18) {
        segments.push({
          start: {
            x: edgeX,
            y: lowerY,
          },
          end: {
            x: edgeX,
            y: upperY,
          },
          clipped: true,
          fromRole:
            "offscreen_turn",
          toRole:
            "offscreen_return",
          edgeBridge: true,
        });
        edgeBridgeVisible = true;
      }
    }
    const exitMarkerVisible = Boolean(
      cameraHandoff.routeVisible &&
      exitPoint.visible &&
        exitPoint.x >= 38 &&
        exitPoint.x <= WIDTH - 38 &&
        exitPoint.y >=
          COURSE_CAMERA.horizonY + 10 &&
        exitPoint.y <= HEIGHT - 106,
    );
    return {
      visible:
        cameraHandoff.routeVisible &&
        segments.length > 0,
      startsAtPlayer:
        samples[0].role === "player",
      ingressVisible:
        guidance.active &&
        segments.some(
          (segment) =>
            segment.fromRole ===
            "player",
        ),
      visibleSegments:
        cameraHandoff.routeVisible
          ? segments.length
          : 0,
      offscreenContinuation:
        segments.some(
          (segment) => segment.clipped,
        ),
      edgeBridgeVisible,
      exitMarkerVisible,
      cameraVisibility:
        cameraHandoff.routeAlpha,
      deferredBy:
        cameraHandoff.routeVisible
          ? null
          : "rear_view",
      segments:
        cameraHandoff.routeVisible
          ? segments
          : [],
      exitPoint,
      rule:
        "active_escape_starts_at_player_clips_wide_offscreen_segments_and_bridges_the_edge_turn_instead_of_dropping_the_route",
    };
  }

  function drawFootingHazardBypassRoute(
    guidance,
    collisionRecoveryActive = false,
  ) {
    if(state.focusedHud&&!state.hole.focus&&!state.hole.mapOpen)return;
    if (collisionRecoveryActive) {
      return;
    }
    const routePresentation =
      footingHazardRoutePresentation(
        guidance,
      );
    if (!routePresentation.visible) {
      return;
    }
    const color = guidance.active
      ? "rgba(236,125,72,0.9)"
      : "rgba(214,170,87,0.84)";
    const routeContrast =
      state.highContrastNavigation ===
      true;
    const pulse =
      (
        routeContrast
          ? 0.96
          : state.reducedMotion
          ? 0.72
          : 0.64 +
            (
              Math.sin(
                state.hole.elapsed *
                  3.1,
              ) +
              1
            ) *
              0.08
      ) *
      routePresentation.cameraVisibility;
    env.ctx.save();
    env.ctx.lineCap = "round";
    env.ctx.lineJoin = "round";
    env.ctx.setLineDash([7, 9]);
    env.ctx.lineDashOffset =
      state.reducedMotion
        ? 0
        : -state.hole.elapsed * 9;
    for (
      let index = 0;
      index <
      routePresentation.segments
        .length;
      index += 1
    ) {
      const segment =
        routePresentation.segments[
          index
        ];
      env.ctx.beginPath();
      env.ctx.moveTo(
        segment.start.x,
        segment.start.y - 2,
      );
      env.ctx.lineTo(
        segment.end.x,
        segment.end.y - 2,
      );
      env.ctx.strokeStyle =
        "rgba(2,8,5,0.86)";
      env.ctx.lineWidth =
        routeContrast ? 10 : 7;
      env.ctx.stroke();
      env.ctx.strokeStyle = color;
      env.ctx.globalAlpha = pulse;
      env.ctx.lineWidth =
        routeContrast ? 4 : 3;
      env.ctx.stroke();
      env.ctx.globalAlpha = 1;
    }
    env.ctx.setLineDash([]);
    env.ctx.lineDashOffset = 0;
    let chevronsRemaining = 7;
    for (
      let index = 0;
      index <
        routePresentation.segments
          .length &&
      chevronsRemaining > 0;
      index += 1
    ) {
      const segment =
        routePresentation.segments[
          index
        ];
      const current = segment.start;
      const next = segment.end;
      const direction = Math.atan2(
        next.y - current.y,
        next.x - current.x,
      );
      const length = Math.hypot(
        next.x - current.x,
        next.y - current.y,
      );
      const count = Math.min(
        chevronsRemaining,
        clamp(
          Math.floor(length / 88),
          1,
          3,
        ),
      );
      chevronsRemaining -= count;
      for (
        let markerIndex = 0;
        markerIndex < count;
        markerIndex += 1
      ) {
        const amount =
          (markerIndex + 1) /
          (count + 1);
        const size = clamp(
          7 +
            (
              1 -
              (
                current.y +
                (next.y - current.y) *
                  amount
              ) /
                HEIGHT
            ) *
              3,
          6,
          11,
        );
        env.ctx.save();
        env.ctx.translate(
          lerp(
            current.x,
            next.x,
            amount,
          ),
          lerp(
            current.y,
            next.y,
            amount,
          ) - 2,
        );
        env.ctx.rotate(direction);
        env.ctx.globalAlpha = pulse;
        env.ctx.strokeStyle = color;
        env.ctx.lineWidth =
          routeContrast ? 3 : 2;
        env.ctx.beginPath();
        env.ctx.moveTo(
          -size * 0.7,
          -size * 0.58,
        );
        env.ctx.lineTo(size * 0.34, 0);
        env.ctx.lineTo(
          -size * 0.7,
          size * 0.58,
        );
        env.ctx.stroke();
        env.ctx.restore();
      }
    }
    if (
      routePresentation
        .exitMarkerVisible
    ) {
      const exitPoint =
        routePresentation.exitPoint;
      const markerSize = clamp(
        exitPoint.scale * 24,
        8,
        18,
      );
      env.ctx.save();
      env.ctx.translate(
        exitPoint.x,
        exitPoint.y - 2,
      );
      env.ctx.globalAlpha = pulse;
      env.ctx.scale(1, 0.38);
      env.ctx.strokeStyle =
        "rgba(2,8,5,0.9)";
      env.ctx.lineWidth = 8;
      env.ctx.beginPath();
      env.ctx.arc(
        0,
        0,
        markerSize * 1.5,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.strokeStyle = color;
      env.ctx.lineWidth =
        routeContrast ? 4 : 3;
      env.ctx.stroke();
      env.ctx.restore();
      env.ctx.save();
      env.ctx.translate(
        exitPoint.x,
        exitPoint.y - markerSize * 0.8,
      );
      env.ctx.rotate(Math.PI * 0.25);
      env.ctx.globalAlpha = pulse;
      env.ctx.strokeStyle = color;
      env.ctx.lineWidth =
        routeContrast ? 3 : 2;
      env.ctx.strokeRect(
        -markerSize * 0.42,
        -markerSize * 0.42,
        markerSize * 0.84,
        markerSize * 0.84,
      );
      env.ctx.restore();
      if (guidance.active) {
        const kindLabel =
          guidance.zone.kind === "roots"
            ? "ROOTS"
            : guidance.zone.kind.toUpperCase();
        drawText(
          `${kindLabel} EXIT`,
          exitPoint.x,
          exitPoint.y -
            markerSize * 2.1,
          8,
          "#f0aa70",
          "center",
          true,
        );
      }
    }
    env.ctx.restore();
  }

  function drawRearNavigationCue(
    expandedHud,
  ) {
    if (
      golfAimOwnsSignalLane() ||
      listeningSearchReadOwnsSignalLane()
    ) {
      return;
    }
    const cue =
      rearNavigationCueState();
    if (
      !rearNavigationCueVisible(
        cue,
      )
    ) {
      return;
    }
    const readable = gameplayReadability();
    const panel = {
      x: 36,
      y: readable.compact ? 202 : expandedHud ? 363 : 151,
      width: readable.compact ? 560 : 254,
      height: readable.compact ? 76 : 43,
    };
    const pulse =
      state.reducedMotion
        ? 1
        : 0.92 +
          Math.sin(
            state.hole.elapsed *
              3.1,
          ) *
            0.08;
    const bearingLabel =
      cue.side === "left"
        ? "◀ TURN BACK"
        : cue.side === "right"
          ? "TURN BACK ▶"
          : "TURN BACK";
    env.ctx.save();
    env.ctx.globalAlpha = pulse;
    env.ctx.fillStyle =
      "rgba(2,9,6,0.9)";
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
      cue.color,
      2,
    );
    drawText(
      bearingLabel,
      panel.x + 14,
      panel.y + (readable.compact ? 29 : 17),
      readable.compact ? readable.fontSize : 10,
      cue.color,
      "left",
      true,
    );
    drawText(
      `${cue.targetLabel} // ${Math.ceil(
        cue.distance,
      )}m`,
      panel.x + 14,
      panel.y + (readable.compact ? 62 : 34),
      readable.compact ? readable.fontSize : 9,
      "#d9dfc7",
      "left",
      true,
    );
    env.ctx.restore();
  }

  function drawPathLantern(
    worldX,
    worldY,
    markerIndex,
    sideIndex,
  ) {
    const point =
      worldToScreen(
        worldX,
        worldY,
      );
    if (
      !point.visible ||
      point.x < -90 ||
      point.x > WIDTH + 90
    ) {
      return;
    }
    const type =
      Math.abs(
        markerIndex +
          (
            sideIndex < 0
              ? 1
              : 3
          ),
      ) %
      PATH_LANTERN_CELLS.length;
    const cell =
      PATH_LANTERN_CELLS[type];
    const drawHeight = clamp(
      cell.heightMeters *
        point.pixelsPerMeter,
      9,
      88,
    );
    const drawWidth =
      drawHeight *
      cell.width /
      cell.height;
    const zone =
      courseZoneAt(worldY);
    const networkPower =
      zone.id ===
      "water_hazard"
        ? floodlightPower()
        : 1;
    const damaged =
      markerIndex % 11 === 0;
    const pulse =
      state.reducedMotion
        ? 0.76
        : 0.7 +
          Math.sin(
            state.hole.elapsed *
              (
                damaged
                  ? 8.4
                  : 1.7
              ) +
              markerIndex * 0.83 +
              sideIndex,
          ) *
            (
              damaged
                ? 0.24
                : 0.08
            );
    const lightPower =
      clamp(
        networkPower *
          pulse *
          (
            damaged
              ? 0.48
              : 1
          ),
        0.08,
        1,
      );
    const lightY =
      point.y -
      drawHeight *
        cell.lightY;

    env.ctx.save();
    env.ctx.translate(
      point.x,
      point.y,
    );
    env.ctx.scale(1, 0.25);
    const groundGlow =
      env.ctx.createRadialGradient(
        0,
        0,
        0,
        0,
        0,
        Math.max(
          12,
          drawWidth * 1.65,
        ),
      );
    groundGlow.addColorStop(
      0,
      `rgba(220,143,55,${
        0.2 * lightPower
      })`,
    );
    groundGlow.addColorStop(
      0.42,
      `rgba(116,91,41,${
        0.11 * lightPower
      })`,
    );
    groundGlow.addColorStop(
      1,
      "rgba(44,48,24,0)",
    );
    env.ctx.fillStyle =
      groundGlow;
    env.ctx.fillRect(
      -drawWidth * 1.7,
      -drawWidth * 1.7,
      drawWidth * 3.4,
      drawWidth * 3.4,
    );
    env.ctx.restore();

    env.ctx.save();
    env.ctx.globalCompositeOperation =
      "screen";
    const lampGlow =
      env.ctx.createRadialGradient(
        point.x,
        lightY,
        0,
        point.x,
        lightY,
        Math.max(
          10,
          drawHeight * 0.76,
        ),
      );
    lampGlow.addColorStop(
      0,
      `rgba(255,214,132,${
        0.38 * lightPower
      })`,
    );
    lampGlow.addColorStop(
      0.28,
      `rgba(235,156,63,${
        0.18 * lightPower
      })`,
    );
    lampGlow.addColorStop(
      1,
      "rgba(214,127,43,0)",
    );
    env.ctx.fillStyle = lampGlow;
    env.ctx.fillRect(
      point.x -
        drawHeight,
      lightY -
        drawHeight,
      drawHeight * 2,
      drawHeight * 2,
    );
    env.ctx.restore();

    env.ctx.save();
    env.ctx.globalAlpha = clamp(
      0.34 +
        point.scale * 0.5,
      0.38,
      0.96,
    );
    env.ctx.fillStyle =
      "rgba(1,3,2,0.48)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y + 1,
      drawWidth * 0.48,
      Math.max(
        1,
        drawHeight * 0.035,
      ),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    if (
      pathLanternArt.complete &&
      pathLanternArt.naturalWidth >
        0
    ) {
      drawCachedAtlasCell(
        pathLanternArt,
        cell,
        point.x -
          drawWidth * 0.5,
        point.y -
          drawHeight,
        drawWidth,
        drawHeight,
      );
    } else {
      env.ctx.fillStyle =
        "#aa8653";
      env.ctx.fillRect(
        point.x - 2,
        point.y -
          drawHeight,
        4,
        drawHeight,
      );
    }
    if (
      drawHeight > 18 &&
      lightPower > 0.22
    ) {
      env.ctx.globalCompositeOperation =
        "screen";
      const moteCount =
        state.reducedMotion
          ? 1
          : 3;
      for (
        let index = 0;
        index < moteCount;
        index += 1
      ) {
        const orbit =
          state.reducedMotion
            ? index * 2.1
            : state.hole.elapsed *
                (
                  0.8 +
                  index * 0.34
                ) +
              markerIndex * 0.7 +
              sideIndex;
        const moteX =
          point.x +
          Math.cos(orbit) *
            drawHeight *
            (
              0.22 +
              index * 0.08
            );
        const moteY =
          lightY +
          Math.sin(
            orbit * 1.43,
          ) *
            drawHeight *
            0.18;
        env.ctx.fillStyle =
          `rgba(255,218,140,${
            (
              0.38 +
              index * 0.1
            ) *
            lightPower
          })`;
        const moteSize =
          Math.max(
            1,
            Math.round(
              point.scale *
                (
                  index === 0
                    ? 1.5
                    : 1
                ),
            ),
          );
        env.ctx.fillRect(
          Math.round(moteX),
          Math.round(moteY),
          moteSize,
          moteSize,
        );
      }
    }
    env.ctx.restore();
  }

  function courseBoundaryPresentation() {
    const eastDistance =
      COURSE_MAX_X -
      state.player.x;
    const westDistance =
      state.player.x +
      COURSE_MAX_X;
    const side =
      eastDistance <= westDistance
        ? "east"
        : "west";
    const distance = Math.max(
      0,
      Math.min(
        eastDistance,
        westDistance,
      ),
    );
    const warningAmount = clamp(
      1 - distance / 34,
      0,
      1,
    );
    const placardPlacement =
      courseBoundaryPlacardPlacement(
        side,
      );
    let visibleSegments = 0;
    for (
      let sideIndex = -1;
      sideIndex <= 1;
      sideIndex += 2
    ) {
      let previous = null;
      for (
        let offset = 7;
        offset <= 119;
        offset += 14
      ) {
        const point = worldToScreen(
          COURSE_MAX_X *
            sideIndex,
          clamp(
            state.player.y + offset,
            COURSE_MIN_Y,
            COURSE_LENGTH,
          ),
        );
        if (
          previous?.visible &&
          point.visible &&
          Math.max(
            previous.x,
            point.x,
          ) > -120 &&
          Math.min(
            previous.x,
            point.x,
          ) < WIDTH + 120
        ) {
          visibleSegments += 1;
        }
        previous = point;
      }
    }
    return {
      visible:
        visibleSegments > 0,
      side,
      distance,
      warningAmount,
      warningBand:
        distance <= 34,
      contact:
        distance <= 0.01,
      placardVisible:
        distance <= 34 &&
        distance > 0.01,
      placardPlacement,
      eastWorldX:
        COURSE_MAX_X,
      westWorldX:
        -COURSE_MAX_X,
      verge: {
        worldWidthMeters: 14,
        placement:
          "outside_collision_boundary_only",
        texture:
          "perspective_dead_turf_with_broken_verge_tufts",
        communicatesPlayableSide:
          true,
        affectsCollision:
          false,
      },
      customArt: {
        source:
          "rough-cut-course-boundary-kit-v1.png",
        stakeCell:
          "reflective_stake",
        placardCell:
          "course_limit_placard",
        generated:
          true,
        artReady:
          courseBoundaryKitArt.complete &&
          courseBoundaryKitArt
            .naturalWidth > 0,
        runtimeOnlyLayers: [
          "rope_connector",
          "keep_left_or_right_copy",
          "warning_emphasis",
        ],
      },
      visibleSegments,
      matchesCollisionBoundary:
        true,
      presentation:
        "exact_world_boundary_rope_with_grounded_reflectors_and_near_edge_placard",
    };
  }

  function courseBoundaryPlacardPlacement(
    side,
  ) {
    const expandedHud =
      firstPersonHudExpanded();
    const leftHudRight =
      gameplayReadability().compact ? 596 : expandedHud
        ? 466
        : 438;
    const safeLeft =
      leftHudRight + 12;
    const safeRight =
      COURSE_MAP_X - 18;
    const halfWidth =
      COURSE_BOUNDARY_PLACARD_WIDTH *
      0.5;
    const firstMarkerY =
      Math.floor(
        state.player.y / 14,
      ) *
        14 +
      7;
    const points = [];
    for (
      let worldY = firstMarkerY;
      worldY <=
        state.player.y + 119;
      worldY += 14
    ) {
      const point = worldToScreen(
        COURSE_MAX_X *
          (
            side === "west"
              ? -1
              : 1
          ),
        clamp(
          worldY,
          COURSE_MIN_Y,
          COURSE_LENGTH,
        ),
      );
      if (
        point.visible &&
        point.x > -140 &&
        point.x < WIDTH + 140
      ) {
        points.push({
          point,
          worldY,
        });
      }
    }
    const minimumCenter =
      safeLeft + halfWidth;
    const maximumCenter =
      safeRight - halfWidth;
    const placard =
      points.find(
        (entry) =>
          entry.point.x >=
            minimumCenter &&
          entry.point.x <=
            maximumCenter &&
          entry.point.y >
            COURSE_CAMERA.horizonY +
              12,
      ) ||
      points.find(
        (entry) =>
          entry.point.y >
            COURSE_CAMERA.horizonY +
              12,
      ) ||
      points[points.length - 1];
    if (!placard) {
      return {
        available: false,
        expandedHud,
        safeLeft,
        safeRight,
        cardWidth:
          halfWidth * 2,
        presentation:
          "unavailable_outside_view",
      };
    }
    const point = placard.point;
    const labelX = clamp(
      point.x,
      minimumCenter,
      maximumCenter,
    );
    const labelY =
      point.y -
      COURSE_BOUNDARY_PLACARD_HEIGHT *
        0.56;
    const displaced =
      Math.abs(
        labelX - point.x,
      ) > 0.5;
    return {
      available: true,
      expandedHud,
      safeLeft,
      safeRight,
      cardWidth:
        halfWidth * 2,
      anchorX: point.x,
      anchorY: point.y,
      labelX,
      labelY,
      pixelsPerMeter:
        point.pixelsPerMeter,
      projectedScale:
        point.scale,
      displaced,
      clearsHud:
        labelX - halfWidth >=
        safeLeft,
      clearsCourseMap:
        labelX + halfWidth <=
        safeRight,
      presentation: displaced
        ? "hud_safe_card_tethered_to_boundary_stake"
        : "card_grounded_at_boundary_stake",
    };
  }

  function drawCourseBoundaryVerge(
    points,
    sideIndex,
    emphasis,
  ) {
    const outerWorldX =
      (
        COURSE_MAX_X + 14
      ) * sideIndex;
    const outerPoints =
      points.map((entry) => ({
        point: worldToScreen(
          outerWorldX,
          entry.worldY,
        ),
        worldY: entry.worldY,
      }));
    if (
      outerPoints.length !==
        points.length ||
      outerPoints.some(
        (entry) =>
          !entry.point.visible,
      )
    ) {
      return;
    }
    env.ctx.save();
    env.ctx.beginPath();
    env.ctx.moveTo(
      points[0].point.x,
      points[0].point.y,
    );
    for (
      let index = 1;
      index < points.length;
      index += 1
    ) {
      env.ctx.lineTo(
        points[index].point.x,
        points[index].point.y,
      );
    }
    for (
      let index =
        outerPoints.length - 1;
      index >= 0;
      index -= 1
    ) {
      env.ctx.lineTo(
        outerPoints[index].point.x,
        outerPoints[index].point.y,
      );
    }
    env.ctx.closePath();
    const nearInner =
      points[points.length - 1]
        .point;
    const nearOuter =
      outerPoints[
        outerPoints.length - 1
      ].point;
    const vergeGradient =
      env.ctx.createLinearGradient(
        nearInner.x,
        nearInner.y,
        nearOuter.x,
        nearOuter.y,
      );
    vergeGradient.addColorStop(
      0,
      "rgba(24,28,14,0.08)",
    );
    vergeGradient.addColorStop(
      0.3,
      "rgba(18,22,12," +
        (
          0.18 +
          emphasis * 0.12
        ).toFixed(3) +
        ")",
    );
    vergeGradient.addColorStop(
      1,
      "rgba(7,10,7," +
        (
          0.34 +
          emphasis * 0.14
        ).toFixed(3) +
        ")",
    );
    env.ctx.fillStyle = vergeGradient;
    env.ctx.fill();

    for (
      let index = 0;
      index < points.length;
      index += 1
    ) {
      const worldY =
        points[index].worldY;
      const seed =
        worldY * 1.91 +
        sideIndex * 43.7;
      const tuftWorldX =
        (
          COURSE_MAX_X +
          3.8 +
          hash(seed) * 7.8
        ) * sideIndex;
      const tuft = worldToScreen(
        tuftWorldX,
        clamp(
          worldY +
            (
              hash(seed + 9.4) -
              0.5
            ) *
              5,
          COURSE_MIN_Y,
          COURSE_LENGTH,
        ),
      );
      if (
        !tuft.visible ||
        tuft.y <=
          COURSE_CAMERA.horizonY + 5
      ) {
        continue;
      }
      const tuftHeight = clamp(
        tuft.pixelsPerMeter *
          (
            0.24 +
            hash(seed + 3.2) *
              0.2
          ),
        2.5,
        13,
      );
      const spread = clamp(
        tuft.scale * 2.8,
        1.2,
        6,
      );
      env.ctx.globalAlpha = clamp(
        0.28 +
          emphasis * 0.38 +
          tuft.scale * 0.08,
        0.24,
        0.78,
      );
      env.ctx.strokeStyle =
        hash(seed + 7.1) > 0.52
          ? "#827047"
          : "#4f5935";
      env.ctx.lineWidth = clamp(
        tuft.scale * 1.1,
        1,
        2,
      );
      env.ctx.beginPath();
      const windLean =
        sideIndex *
        (
          0.16 +
          hash(seed + 11.3) *
            0.18
        );
      for (
        let bladeIndex = 0;
        bladeIndex < 5;
        bladeIndex += 1
      ) {
        const bladeSeed =
          seed +
          bladeIndex * 5.17;
        const baseOffset =
          (
            bladeIndex - 2
          ) *
            spread *
            0.26 +
          (
            hash(bladeSeed + 1.4) -
            0.5
          ) *
            spread *
            0.24;
        const bladeHeight =
          tuftHeight *
          (
            0.48 +
            hash(bladeSeed + 4.8) *
              0.48
          );
        const tipOffset =
          windLean *
            bladeHeight +
          (
            hash(bladeSeed + 8.6) -
            0.5
          ) *
            spread *
            0.72;
        env.ctx.moveTo(
          tuft.x + baseOffset,
          tuft.y,
        );
        env.ctx.lineTo(
          tuft.x +
            baseOffset +
            tipOffset,
          tuft.y - bladeHeight,
        );
      }
      env.ctx.stroke();
      env.ctx.fillStyle =
        "rgba(171,123,63,0.64)";
      const scarSize = Math.max(
        1,
        Math.round(
          tuft.scale * 1.8,
        ),
      );
      env.ctx.fillRect(
        Math.round(
          tuft.x -
            scarSize * 0.5,
        ),
        Math.round(tuft.y),
        scarSize,
        Math.max(
          1,
          Math.round(
            scarSize * 0.55,
          ),
        ),
      );
    }
    env.ctx.restore();
  }

  function drawCourseBoundaryRopes() {
    const presentation =
      courseBoundaryPresentation();
    const firstMarkerY =
      Math.floor(
        state.player.y / 14,
      ) *
        14 +
      7;
    env.ctx.save();
    env.ctx.lineCap = "round";
    for (
      let sideIndex = -1;
      sideIndex <= 1;
      sideIndex += 2
    ) {
      const side =
        sideIndex < 0
          ? "west"
          : "east";
      const nearSide =
        presentation.side === side;
      const emphasis =
        nearSide
          ? 0.34 +
            presentation.warningAmount *
              0.58
          : 0.26;
      const points = [];
      for (
        let worldY = firstMarkerY;
        worldY <=
          state.player.y + 119;
        worldY += 14
      ) {
        const point = worldToScreen(
          COURSE_MAX_X *
            sideIndex,
          clamp(
            worldY,
            COURSE_MIN_Y,
            COURSE_LENGTH,
          ),
        );
        if (
          point.visible &&
          point.x > -140 &&
          point.x < WIDTH + 140
        ) {
          points.push({
            point,
            worldY,
          });
        }
      }
      if (points.length < 2) {
        continue;
      }
      drawCourseBoundaryVerge(
        points,
        sideIndex,
        emphasis,
      );
      env.ctx.beginPath();
      env.ctx.moveTo(
        points[0].point.x,
        points[0].point.y - 5,
      );
      for (
        let index = 1;
        index < points.length;
        index += 1
      ) {
        env.ctx.lineTo(
          points[index].point.x,
          points[index].point.y - 5,
        );
      }
      env.ctx.strokeStyle =
        `rgba(2,6,4,${
          emphasis * 0.88
        })`;
      env.ctx.lineWidth = 5;
      env.ctx.stroke();
      env.ctx.setLineDash([7, 5]);
      env.ctx.strokeStyle = nearSide
        ? `rgba(224,154,66,${emphasis})`
        : `rgba(132,153,103,${emphasis})`;
      env.ctx.lineWidth = 1.6;
      env.ctx.stroke();
      env.ctx.setLineDash([]);

      for (
        let index = 0;
        index < points.length;
        index += 1
      ) {
        const point =
          points[index].point;
        const stakeHeight = clamp(
          point.pixelsPerMeter *
            COURSE_BOUNDARY_KIT_CELLS[0]
              .heightMeters,
          10,
          58,
        );
        env.ctx.globalAlpha = clamp(
          emphasis *
            (
              0.64 +
              point.scale * 0.42
            ),
          0.2,
          0.94,
        );
        if (
          courseBoundaryKitArt.complete &&
          courseBoundaryKitArt
            .naturalWidth > 0
        ) {
          const stakeCell =
            COURSE_BOUNDARY_KIT_CELLS[0];
          const stakeWidth =
            stakeHeight *
            stakeCell.width /
            stakeCell.height;
          drawCachedAtlasCell(
            courseBoundaryKitArt,
            stakeCell,
            point.x -
              stakeWidth * 0.5,
            point.y - stakeHeight,
            stakeWidth,
            stakeHeight,
          );
        } else {
          env.ctx.strokeStyle =
            nearSide
              ? "#d8974b"
              : "#80956a";
          env.ctx.lineWidth = clamp(
            point.scale * 1.7,
            1,
            3,
          );
          env.ctx.beginPath();
          env.ctx.moveTo(
            point.x,
            point.y + 1,
          );
          env.ctx.lineTo(
            point.x,
            point.y -
              stakeHeight,
          );
          env.ctx.stroke();
          env.ctx.fillStyle = nearSide
            ? "#f0b45e"
            : "#a5b680";
          const reflectorSize =
            Math.max(
              2,
              Math.round(
                point.scale * 2.2,
              ),
            );
          env.ctx.fillRect(
            Math.round(
              point.x -
                reflectorSize * 0.5,
            ),
            Math.round(
              point.y -
                stakeHeight * 0.72,
            ),
            reflectorSize,
            reflectorSize,
          );
        }
      }

      if (
        nearSide &&
        presentation
          .placardVisible &&
        presentation
          .placardPlacement
          .available
      ) {
        const placement =
          presentation
            .placardPlacement;
        const labelX =
          placement.labelX;
        const labelY =
          placement.labelY;
        env.ctx.globalAlpha = clamp(
          0.5 +
            presentation
              .warningAmount *
              0.46,
          0,
          0.96,
        );
        if (placement.displaced) {
          env.ctx.strokeStyle =
            "rgba(2,6,4,0.9)";
          env.ctx.lineWidth = 4;
          env.ctx.beginPath();
          env.ctx.moveTo(
            placement.anchorX,
            placement.anchorY - 5,
          );
          env.ctx.lineTo(
            labelX,
            placement.anchorY - 7,
          );
          env.ctx.stroke();
          env.ctx.strokeStyle =
            "rgba(216,151,75,0.9)";
          env.ctx.lineWidth = 1.5;
          env.ctx.stroke();
          env.ctx.fillStyle =
            "#f0b45e";
          env.ctx.beginPath();
          env.ctx.arc(
            placement.anchorX,
            placement.anchorY - 5,
            2.5,
            0,
            Math.PI * 2,
          );
          env.ctx.fill();
        }
        if (
          courseBoundaryKitArt.complete &&
          courseBoundaryKitArt
            .naturalWidth > 0
        ) {
          drawCachedAtlasCell(
            courseBoundaryKitArt,
            COURSE_BOUNDARY_KIT_CELLS[1],
            labelX -
              COURSE_BOUNDARY_PLACARD_WIDTH *
                0.5,
            placement.anchorY -
              COURSE_BOUNDARY_PLACARD_HEIGHT,
            COURSE_BOUNDARY_PLACARD_WIDTH,
            COURSE_BOUNDARY_PLACARD_HEIGHT,
          );
          drawText(
            "COURSE LIMIT",
            labelX,
            labelY - 4,
            8,
            "#e6bd73",
            "center",
            true,
          );
          drawText(
            side === "east"
              ? "KEEP LEFT"
              : "KEEP RIGHT",
            labelX,
            labelY + 8,
            8,
            "#f0d294",
            "center",
            true,
          );
        } else {
          env.ctx.fillStyle =
            "rgba(4,8,5,0.88)";
          env.ctx.fillRect(
            labelX -
              COURSE_BOUNDARY_PLACARD_WIDTH *
                0.5,
            labelY - 18,
            COURSE_BOUNDARY_PLACARD_WIDTH,
            34,
          );
          strokeRect(
            labelX -
              COURSE_BOUNDARY_PLACARD_WIDTH *
                0.5,
            labelY - 18,
            COURSE_BOUNDARY_PLACARD_WIDTH,
            34,
            "#d8974b",
            1.5,
          );
          drawText(
            `COURSE LIMIT // ${
              side === "east"
                ? "KEEP LEFT"
                : "KEEP RIGHT"
            }`,
            labelX,
            labelY + 3,
            9,
            "#edc078",
            "center",
            true,
          );
        }
      }
      env.ctx.globalAlpha = 1;
    }
    env.ctx.restore();
  }

  function drawCourseWayfindingStakes() {
    if (state.focusedHud && !state.hole.focus && !state.hole.mapOpen) return;
    const firstMarkerY =
      Math.floor(
        state.player.y / 36,
      ) *
        36 +
      36;
    env.ctx.save();
    for (
      let worldY = firstMarkerY;
      worldY <=
        state.player.y + 116;
      worldY += 36
    ) {
      const zone =
        courseZoneAt(worldY);
      const markerIndex =
        Math.round(worldY / 36);
      for (
        let sideIndex = -1;
        sideIndex <= 1;
        sideIndex += 2
      ) {
        const worldX =
          zone.fairwayHalfWidth *
          sideIndex;
        const point =
          worldToScreen(
            worldX,
            worldY,
          );
        if (
          !point.visible ||
          point.x < -30 ||
          point.x > WIDTH + 30
        ) {
          continue;
        }
        drawPathLantern(
          worldX,
          worldY,
          markerIndex,
          sideIndex,
        );
      }
    }
    for (
      let index = 1;
      index < COURSE_ZONES.length;
      index += 1
    ) {
      const zone =
        COURSE_ZONES[index];
      if (
        zone.start <=
          state.player.y + 8 ||
        zone.start >
          state.player.y + 120
      ) {
        continue;
      }
      const signX =
        index % 2 === 0
          ? 15
          : -15;
      const point =
        worldToScreen(
          signX,
          zone.start,
        );
      if (
        !point.visible ||
        point.x < 80 ||
        point.x > WIDTH - 80
      ) {
        continue;
      }
      const height = clamp(
        point.pixelsPerMeter * 1.15,
        12,
        58,
      );
      const width =
        height * 1.9;
      env.ctx.globalAlpha = clamp(
        0.3 +
          point.scale * 0.5,
        0.28,
        0.9,
      );
      if (
        signageAtlasArt.complete &&
        signageAtlasArt.naturalWidth >
          0
      ) {
        drawCachedAtlasCell(
          signageAtlasArt,
          SIGNAGE_ATLAS_CELLS[0],
          point.x -
            width * 0.56,
          point.y -
            height * 1.46,
          width * 1.12,
          height * 1.46,
        );
      } else {
        env.ctx.fillStyle =
          "#25331e";
        env.ctx.fillRect(
          point.x -
            width * 0.5,
          point.y - height,
          width,
          height * 0.48,
        );
        strokeRect(
          point.x -
            width * 0.5,
          point.y - height,
          width,
          height * 0.48,
          "#b79557",
          Math.max(
            1,
            point.scale,
          ),
        );
      }
      if (height > 24) {
        drawText(
          zone.name,
          point.x,
          point.y -
            height * 0.93,
          clamp(
            height * 0.14,
            8,
            11,
          ),
          "#e4d7ad",
          "center",
          true,
        );
      }
    }
    env.ctx.restore();
  }

  function visiblePathLanternCount() {
    const firstMarkerY =
      Math.floor(
        state.player.y / 36,
      ) *
        36 +
      36;
    let visible = 0;
    for (
      let worldY = firstMarkerY;
      worldY <=
        state.player.y + 116;
      worldY += 36
    ) {
      const zone =
        courseZoneAt(worldY);
      for (
        let sideIndex = -1;
        sideIndex <= 1;
        sideIndex += 2
      ) {
        const point =
          worldToScreen(
            zone.fairwayHalfWidth *
              sideIndex,
            worldY,
          );
        if (
          point.visible &&
          point.x > -90 &&
          point.x < WIDTH + 90
        ) {
          visible += 1;
        }
      }
    }
    return visible;
  }

  function drawPerspectiveCourse(progress, walkBob) {
    if(state.clearScenery) {
      const groundLift=env.ctx.createLinearGradient(0,COURSE_CAMERA.horizonY,0,HEIGHT);
      groundLift.addColorStop(0,"rgba(100,121,90,0)");
      groundLift.addColorStop(.5,"rgba(100,121,90,0.055)");
      groundLift.addColorStop(1,"rgba(113,126,93,0.12)");
      env.ctx.fillStyle=groundLift;env.ctx.fillRect(0,COURSE_CAMERA.horizonY,WIDTH,HEIGHT-COURSE_CAMERA.horizonY);
    }
    const horizonY = COURSE_CAMERA.horizonY;
    const cameraOffset =
      -state.player.x * 3.1 +
      courseCameraMotion()
        .offsetX *
        0.62;

    env.ctx.save();
    env.ctx.globalAlpha = 0.2;
    for (let lane = -5; lane <= 5; lane += 1) {
      env.ctx.strokeStyle = "rgba(151,167,102,0.2)";
      env.ctx.lineWidth = 1;
      env.ctx.beginPath();
      let connected = false;
      for (let y = Math.max(0, state.player.y - 132); y <= Math.min(COURSE_LENGTH, state.player.y + 132); y += 4) {
        const point = worldToScreen(lane * 22, y);
        if (point.forwardDistance < 3 || !point.visible) { connected = false; continue; }
        if (connected) env.ctx.lineTo(point.x, point.y);
        else env.ctx.moveTo(point.x, point.y);
        connected = true;
      }
      env.ctx.stroke();
    }

    const travelPhase = state.hole.travelDistance * 0.018;
    for (let index = 0; index < 22; index += 1) {
      const phase = (index / 22 + travelPhase) % 1;
      const depth = phase * phase;
      const y = lerp(horizonY + 14, HEIGHT + 18, depth);
      const spread = lerp(90, WIDTH * 0.58, depth);
      const x =
        WIDTH * 0.5 +
        (hash(index * 17.31) * 2 - 1) * spread +
        cameraOffset * depth;
      const length = lerp(3, 34, depth);
      env.ctx.strokeStyle = `rgba(196,185,112,${lerp(0.08, 0.28, depth)})`;
      env.ctx.lineWidth = lerp(1, 3, depth);
      env.ctx.beginPath();
      env.ctx.moveTo(x - length * 0.5, y + walkBob * depth);
      env.ctx.lineTo(x + length * 0.5, y + walkBob * depth);
      env.ctx.stroke();
    }
    env.ctx.restore();
  }

  function drawDeadGreenGround() {
    const deadGreenZone =
      COURSE_ZONES.find(
        (zone) =>
          zone.id ===
          "dead_green",
      );
    if (
      !deadGreenZone ||
      state.player.y <
        deadGreenZone.start - 44
    ) {
      return;
    }
    const zoneStart =
      deadGreenZone.start + 2;
    env.ctx.save();
    for (let row = 0; row < 9; row += 1) {
      const worldY = zoneStart + row * 10;
      for (let column = -4; column <= 4; column += 1) {
        const seed = hash(row * 71.3 + column * 29.7);
        if (seed < 0.18) {
          continue;
        }
        const worldX =
          column * 25 +
          (hash(seed * 83) - 0.5) * 15;
        const point = worldToScreen(worldX, worldY);
        if (
          !point.visible ||
          point.x < -180 ||
          point.x > WIDTH + 180
        ) {
          continue;
        }
        const radiusX = clamp(
          (5 + hash(seed * 47) * 8) *
            COURSE_CAMERA.worldUnitMeters *
            point.pixelsPerMeter,
          3,
          135,
        );
        const radiusY = Math.max(1, radiusX * 0.12);
        const alpha = clamp(
          0.08 + point.scale * 0.12,
          0.07,
          0.26,
        );
        env.ctx.fillStyle =
          row % 2 === 0
            ? `rgba(75,35,17,${alpha})`
            : `rgba(126,77,35,${alpha * 0.74})`;
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x,
          point.y,
          radiusX,
          radiusY,
          (seed - 0.5) * 0.2,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
        env.ctx.strokeStyle =
          `rgba(211,145,69,${alpha * 0.58})`;
        env.ctx.lineWidth = Math.max(1, point.scale * 0.55);
        env.ctx.beginPath();
        env.ctx.moveTo(
          point.x - radiusX * 0.7,
          point.y - radiusY * 0.12,
        );
        env.ctx.lineTo(
          point.x + radiusX * 0.63,
          point.y + radiusY * 0.12,
        );
        env.ctx.stroke();
      }
    }
    env.ctx.restore();
  }

  /**
   * Draws avoidable slow-footing patches as grounded course materials. Their
   * rendered ellipse is shared with collision so the visible edge is the
   * authoritative gameplay edge.
   */
  function drawFootingHazards() {
    const zones =
      FOOTING_HAZARD_ZONES
        .map((zone) => ({
          zone,
          point: worldToScreen(
            zone.x,
            zone.y,
          ),
        }))
        .filter(
          (entry) =>
            entry.point.visible &&
            entry.point.x > -700 &&
            entry.point.x <
              WIDTH + 700,
        )
        .sort(
          (a, b) =>
            a.point.y - b.point.y,
        );
    for (
      let index = 0;
      index < zones.length;
      index += 1
    ) {
      const zone = zones[index].zone;
      const point = zones[index].point;
      const radiusX = Math.min(
        WIDTH,
        Math.max(
          9,
          zone.radiusX *
            COURSE_CAMERA.worldUnitMeters *
            point.pixelsPerMeter,
        ),
      );
      const radiusY = Math.min(
        HEIGHT * 0.38,
        Math.max(
          3,
          zone.radiusY *
            COURSE_CAMERA.worldUnitMeters *
            point.pixelsPerMeter *
            0.2,
        ),
      );
      const active =
        state.hole.environment
          ?.footingHazardZone?.id ===
          zone.id &&
        state.hole.environment
          .footingHazard;
      const pulse =
        active && !state.reducedMotion
          ? 0.5 +
            (Math.sin(
              state.time * 4.1,
            ) +
              1) *
              0.12
          : active
            ? 0.62
            : 0.34;
      const palette =
        zone.kind === "mud"
          ? {
              center: "58,48,34",
              middle: "41,38,27",
              edge: "19,25,18",
              line: "123,103,65",
              marker: "197,145,69",
            }
          : zone.kind === "roots"
            ? {
                center: "86,63,37",
                middle: "57,44,29",
                edge: "24,29,17",
                line: "174,129,72",
                marker: "207,159,78",
              }
            : {
                center: "89,89,43",
                middle: "55,69,31",
                edge: "22,35,19",
                line: "159,151,72",
                marker: "211,166,72",
              };
      const generatedCell =
        FOOTING_HAZARD_ART_CELL_BY_KIND.get(
          zone.kind,
        );
      const generatedArtReady =
        footingHazardArt.complete &&
        footingHazardArt.naturalWidth > 0 &&
        Boolean(generatedCell);
      env.ctx.save();
      env.ctx.translate(
        point.x,
        point.y,
      );
      env.ctx.rotate(zone.angle || 0);
      const shadow =
        env.ctx.createRadialGradient(
          0,
          radiusY * 0.18,
          radiusX * 0.12,
          0,
          radiusY * 0.18,
          radiusX * 1.08,
        );
      shadow.addColorStop(
        0,
        "rgba(2,5,3,0.42)",
      );
      shadow.addColorStop(
        0.78,
        "rgba(2,5,3,0.25)",
      );
      shadow.addColorStop(
        1,
        "rgba(2,5,3,0)",
      );
      env.ctx.fillStyle = shadow;
      env.ctx.beginPath();
      env.ctx.ellipse(
        0,
        radiusY * 0.12,
        radiusX * 1.08,
        radiusY * 1.28,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();

      const ground =
        env.ctx.createRadialGradient(
          -radiusX * 0.18,
          -radiusY * 0.2,
          0,
          0,
          0,
          radiusX,
        );
      ground.addColorStop(
        0,
        `rgba(${palette.center},0.88)`,
      );
      ground.addColorStop(
        0.58,
        `rgba(${palette.middle},0.82)`,
      );
      ground.addColorStop(
        1,
        `rgba(${palette.edge},0.2)`,
      );
      env.ctx.fillStyle = ground;
      env.ctx.beginPath();
      env.ctx.ellipse(
        0,
        0,
        radiusX,
        radiusY,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      env.ctx.clip();

      for (
        let markIndex = 0;
        markIndex < 12;
        markIndex += 1
      ) {
        const seed = hash(
          index * 97 +
            markIndex * 23,
        );
        const crossSeed = hash(
          index * 41 +
            markIndex * 67,
        );
        const x =
          (seed - 0.5) *
          radiusX * 1.7;
        const y =
          (crossSeed - 0.5) *
          radiusY * 1.45;
        env.ctx.strokeStyle =
          `rgba(${palette.line},${0.2 + seed * 0.34})`;
        env.ctx.fillStyle =
          `rgba(${palette.line},${0.12 + seed * 0.2})`;
        env.ctx.lineWidth = Math.max(
          1,
          point.scale *
            (zone.kind === "roots"
              ? 1.2
              : 0.75),
        );
        if (zone.kind === "mud") {
          env.ctx.beginPath();
          env.ctx.ellipse(
            x,
            y,
            radiusX *
              (0.035 + seed * 0.055),
            Math.max(
              1,
              radiusY * 0.08,
            ),
            seed * 0.3,
            0,
            Math.PI * 2,
          );
          env.ctx.fill();
        } else if (
          zone.kind === "roots"
        ) {
          env.ctx.beginPath();
          env.ctx.moveTo(
            x - radiusX * 0.09,
            y + radiusY * 0.12,
          );
          env.ctx.quadraticCurveTo(
            x,
            y - radiusY * 0.22,
            x + radiusX * 0.1,
            y + radiusY * 0.06,
          );
          env.ctx.stroke();
        } else {
          env.ctx.beginPath();
          env.ctx.moveTo(
            x - radiusX * 0.11,
            y,
          );
          env.ctx.lineTo(
            x + radiusX * 0.12,
            y + radiusY * 0.08,
          );
          env.ctx.stroke();
        }
      }
      if (generatedArtReady) {
        const authoredMaterialAlpha =
          clamp(
            0.2 +
              smoothstep(
                clamp(
                  (
                    point.forwardDistance -
                    6
                  ) /
                    28,
                  0,
                  1,
                ),
              ) *
                0.7 +
              (active ? 0.06 : 0),
            0.2,
            0.94,
          );
        env.ctx.globalAlpha =
          authoredMaterialAlpha;
        drawCachedAtlasCell(
          footingHazardArt,
          generatedCell,
          -radiusX,
          -radiusY,
          radiusX * 2,
          radiusY * 2,
        );
      }
      env.ctx.restore();

      env.ctx.save();
      env.ctx.translate(
        point.x,
        point.y,
      );
      env.ctx.rotate(zone.angle || 0);
      env.ctx.strokeStyle =
        `rgba(${palette.marker},${state.clearScenery ? Math.max(.65,pulse) : pulse})`;
      env.ctx.lineWidth = active ? 2.2 : state.clearScenery ? 2 : 1.25;
      env.ctx.setLineDash(
        active ? [] : [7, 5],
      );
      env.ctx.beginPath();
      env.ctx.ellipse(
        0,
        0,
        radiusX,
        radiusY,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.setLineDash([]);
      for (const side of [-1, 1]) {
        const markerX =
          side * radiusX * 0.92;
        env.ctx.fillStyle =
          `rgba(${palette.marker},0.82)`;
        env.ctx.fillRect(
          markerX - 1.5,
          -radiusY * 0.88,
          3,
          radiusY * 0.9,
        );
        env.ctx.fillRect(
          markerX - 4,
          -radiusY * 0.9,
          8,
          Math.max(2, radiusY * 0.15),
        );
      }
      env.ctx.restore();
    }
  }

  /**
   * Warns before contact so the hazard creates a route choice instead of a
   * surprise movement penalty.
   */
  function drawFootingHazardApproachCue(
    guidance,
  ) {
    if(state.focusedHud&&!state.hole.focus&&!state.hole.mapOpen)return;
    if (
      !guidance?.visible ||
      !guidance.selected.valid ||
      footingHazardPlaqueDeferralOwner()
    ) {
      return;
    }
    const footing = {
      zone: guidance.zone,
      active: guidance.active,
    };
    const plaqueProjection =
      footingHazardPlaqueProjection(
        guidance,
      );
    const point =
      plaqueProjection.point;
    if (!plaqueProjection.visible) {
      return;
    }
    const panelWidth = 228;
    const panelHeight = 42;
    const panelX = clamp(
      footing.active
        ? WIDTH * 0.5 -
          panelWidth * 0.5
        : point.x -
          panelWidth * 0.5,
      18,
      WIDTH - panelWidth - 18,
    );
    let panelY = clamp(
      point.y - 82,
      86,
      HEIGHT - 202,
    );
    const plaqueThreat =
      footingHazardPlaqueThreatState(
        guidance,
      );
    const joeLabel =
      plaqueThreat.joeLabel;
    if (
      joeLabel.visible &&
      panelX <
        joeLabel.centerX +
          joeLabel.panelWidth * 0.5 &&
      panelX + panelWidth >
        joeLabel.centerX -
          joeLabel.panelWidth * 0.5 &&
      panelY <
        joeLabel.centerY +
          joeLabel.panelHeight * 0.5 &&
      panelY + panelHeight >
        joeLabel.centerY -
          joeLabel.panelHeight * 0.5
    ) {
      panelY = clamp(
        panelY -
          panelHeight -
          14,
        86,
        HEIGHT - 202,
      );
    }
    const crosshairX = WIDTH * 0.5;
    const crosshairY = HEIGHT * 0.52;
    const overlapsCrosshair =
      panelX < crosshairX + 18 &&
      panelX + panelWidth >
        crosshairX - 18 &&
      panelY < crosshairY + 14 &&
      panelY + panelHeight >
        crosshairY - 14;
    if (overlapsCrosshair) {
      panelY = clamp(
        panelY - panelHeight - 14,
        86,
        HEIGHT - 202,
      );
    }
    const pressureAmount =
      plaqueThreat.pressureAmount;
    const pressureCadence =
      plaqueThreat.closeJoePressure
        ? state.reducedMotion
          ? 0.5
          : 0.5 +
            Math.sin(
              state.time *
                (3.4 +
                  pressureAmount *
                    2.8),
            ) *
              0.5
        : 0;
    const borderRed = Math.round(
      210 + pressureAmount * 29,
    );
    const borderGreen = Math.round(
      158 - pressureAmount * 46,
    );
    const borderBlue = Math.round(
      76 - pressureAmount * 8,
    );
    const borderAlpha =
      0.72 +
      pressureAmount * 0.08 +
      pressureCadence *
        pressureAmount *
        0.08;
    const headingRed = Math.round(
      224 + pressureAmount * 16,
    );
    const headingGreen = Math.round(
      189 - pressureAmount * 29,
    );
    const headingBlue = Math.round(
      120 - pressureAmount * 10,
    );
    const detailRed = Math.round(
      174 + pressureAmount * 58,
    );
    const detailGreen = Math.round(
      185 + pressureAmount * 7,
    );
    const detailBlue = Math.round(
      160 - pressureAmount * 6,
    );
    env.ctx.fillStyle =
      "rgba(8,15,9,0.9)";
    env.ctx.fillRect(
      panelX,
      panelY,
      panelWidth,
      panelHeight,
    );
    strokeRect(
      panelX,
      panelY,
      panelWidth,
      panelHeight,
      `rgba(${borderRed},${borderGreen},${borderBlue},${borderAlpha.toFixed(2)})`,
      1,
    );
    if (plaqueThreat.closeJoePressure) {
      env.ctx.save();
      env.ctx.globalAlpha =
        0.12 +
        pressureAmount * 0.08 +
        pressureCadence * 0.1;
      strokeRect(
        panelX - 2,
        panelY - 2,
        panelWidth + 4,
        panelHeight + 4,
        "#ef7044",
        1,
      );
      env.ctx.restore();
    }
    drawText(
      footing.active
        ? `SLOW FOOTING // ${Math.round(footing.zone.speedMultiplier * 100)}% SPEED`
        : `${footing.zone.name} // ${Math.round(footing.zone.speedMultiplier * 100)}% CROSS`,
      panelX + panelWidth * 0.5,
      panelY + 17,
      10,
      `rgb(${headingRed},${headingGreen},${headingBlue})`,
      "center",
      true,
    );
    drawText(
      footing.active
        ? plaqueThreat.closeJoePressure
          ? `CLEAR ${guidance.selected.sideLabel} // ${Math.ceil(guidance.distanceToClear)}m // JOE ${Math.ceil(plaqueThreat.joeDistance)}m`
          : `CLEAR ${guidance.selected.sideLabel} // ${Math.ceil(guidance.distanceToClear)}m`
        : guidance.waitRecommended
          ? `WAIT IN COVER // BYPASS ${guidance.selected.sideLabel}`
          : `FULL-SPEED BYPASS ${guidance.selected.sideLabel}`,
      panelX + panelWidth * 0.5,
      panelY + 33,
      9,
      `rgb(${detailRed},${detailGreen},${detailBlue})`,
      "center",
      true,
    );
  }

  function drawBunkerSand() {
    const zones =
      BUNKER_SAND_ZONES
        .map((zone) => ({
          zone,
          point: worldToScreen(
            zone.x,
            zone.y,
          ),
        }))
        .filter(
          (entry) =>
            entry.point.visible &&
            entry.point.x > -900 &&
            entry.point.x < WIDTH + 900,
        )
        .sort(
          (a, b) =>
            a.point.y -
            b.point.y,
        );
    for (
      let index = 0;
      index < zones.length;
      index += 1
    ) {
      const zone = zones[index].zone;
      const point = zones[index].point;
      const horizontalRadius =
        Math.min(
          WIDTH * 1.35,
          Math.max(
            10,
            zone.radiusX *
              COURSE_CAMERA.worldUnitMeters *
              point.pixelsPerMeter,
          ),
        );
      const verticalRadius =
        Math.min(
          HEIGHT * 0.5,
          Math.max(
            3,
            zone.radiusY *
              COURSE_CAMERA.worldUnitMeters *
              point.pixelsPerMeter *
              0.2,
          ),
        );
      const active =
        state.hole.environment
          ?.sandZone?.id ===
          zone.id &&
        state.hole.environment.sand;
      const wet =
        wetStateAt(
          zone,
        ).active;
      const alpha = clamp(
        0.42 +
          point.scale * 0.3 +
          (active ? 0.1 : 0),
        0.4,
        0.88,
      );
      env.ctx.save();
      env.ctx.translate(
        point.x,
        point.y,
      );
      env.ctx.rotate(
        zone.rakeAngle * 0.22,
      );
      const groundShadow =
        env.ctx.createRadialGradient(
          0,
          verticalRadius * 0.1,
          horizontalRadius * 0.12,
          0,
          verticalRadius * 0.1,
          horizontalRadius * 1.12,
        );
      groundShadow.addColorStop(
        0,
        `rgba(18,14,9,${alpha * 0.26})`,
      );
      groundShadow.addColorStop(
        0.7,
        `rgba(14,11,7,${alpha * 0.34})`,
      );
      groundShadow.addColorStop(
        1,
        "rgba(8,7,5,0)",
      );
      env.ctx.fillStyle =
        groundShadow;
      env.ctx.beginPath();
      env.ctx.ellipse(
        0,
        verticalRadius * 0.13,
        horizontalRadius * 1.11,
        verticalRadius * 1.34,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      env.ctx.restore();

      env.ctx.save();
      if (
        bunkerAtlasArt.complete &&
        bunkerAtlasArt.naturalWidth >
          0
      ) {
        const atlasIndex =
          Math.max(
            0,
            BUNKER_SAND_ZONES.findIndex(
              (candidate) =>
                candidate.id ===
                zone.id,
            ),
          );
        const source =
          BUNKER_ATLAS_SOURCES[
            atlasIndex %
              BUNKER_ATLAS_SOURCES.length
          ];
        const artWidth =
          horizontalRadius * 2.38;
        const artHeight =
          verticalRadius * 3.15;
        env.ctx.globalAlpha = clamp(
          alpha * 1.12,
          0.5,
          0.98,
        );
        drawCachedAtlasCell(
          bunkerAtlasArt,
          source,
          point.x -
            artWidth * 0.5,
          point.y -
            artHeight * 0.53,
          artWidth,
          artHeight,
        );
        env.ctx.globalAlpha = 1;
      } else {
        const sand =
          env.ctx.createRadialGradient(
            point.x -
              horizontalRadius *
                0.18,
            point.y -
              verticalRadius *
                0.16,
            0,
            point.x,
            point.y,
            horizontalRadius,
          );
        sand.addColorStop(
          0,
          `rgba(184,145,82,${alpha})`,
        );
        sand.addColorStop(
          0.58,
          `rgba(125,91,47,${alpha * 0.9})`,
        );
        sand.addColorStop(
          1,
          `rgba(55,44,27,${alpha * 0.34})`,
        );
        env.ctx.fillStyle = sand;
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x,
          point.y,
          horizontalRadius,
          verticalRadius,
          zone.rakeAngle,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
      }

      env.ctx.beginPath();
      env.ctx.ellipse(
        point.x,
        point.y,
        horizontalRadius * 0.88,
        verticalRadius * 0.78,
        zone.rakeAngle,
        0,
        Math.PI * 2,
      );
      env.ctx.clip();

      const moonWash =
        env.ctx.createLinearGradient(
          point.x,
          point.y -
            verticalRadius,
          point.x,
          point.y +
            verticalRadius,
        );
      moonWash.addColorStop(
        0,
        `rgba(191,183,158,${alpha * 0.08})`,
      );
      moonWash.addColorStop(
        0.48,
        `rgba(161,121,68,${alpha * 0.06})`,
      );
      moonWash.addColorStop(
        1,
        `rgba(68,42,23,${alpha * 0.14})`,
      );
      env.ctx.fillStyle =
        moonWash;
      env.ctx.fillRect(
        point.x -
          horizontalRadius,
        point.y -
          verticalRadius,
        horizontalRadius * 2,
        verticalRadius * 2,
      );

      if (wet) {
        const wetSeed =
          hash(
            index * 83.9,
          );
        const wetX =
          point.x +
          (
            wetSeed -
            0.5
          ) *
            horizontalRadius *
            0.42;
        const wetY =
          point.y +
          (
            hash(
              wetSeed * 51,
            ) -
            0.5
          ) *
            verticalRadius *
            0.36;
        const wetGradient =
          env.ctx.createRadialGradient(
            wetX,
            wetY,
            0,
            wetX,
            wetY,
            horizontalRadius * 0.38,
          );
        wetGradient.addColorStop(
          0,
          `rgba(50,101,105,${alpha * 0.34})`,
        );
        wetGradient.addColorStop(
          0.68,
          `rgba(30,70,72,${alpha * 0.22})`,
        );
        wetGradient.addColorStop(
          1,
          "rgba(24,56,58,0)",
        );
        env.ctx.fillStyle =
          wetGradient;
        env.ctx.beginPath();
        env.ctx.ellipse(
          wetX,
          wetY,
          horizontalRadius * 0.38,
          verticalRadius * 0.28,
          zone.rakeAngle,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
        env.ctx.strokeStyle =
          `rgba(145,206,202,${alpha * 0.32})`;
        env.ctx.lineWidth = Math.max(
          1,
          point.scale,
        );
        env.ctx.beginPath();
        env.ctx.ellipse(
          wetX -
            horizontalRadius * 0.04,
          wetY -
            verticalRadius * 0.03,
          horizontalRadius * 0.19,
          verticalRadius * 0.08,
          zone.rakeAngle,
          Math.PI * 1.05,
          Math.PI * 1.82,
        );
        env.ctx.stroke();
      }

      for (
        let grain = 0;
        grain < 26;
        grain += 1
      ) {
        const seed = hash(
          index * 113 +
            grain * 37.7,
        );
        const grainX =
          point.x +
          (seed * 2 - 1) *
            horizontalRadius *
            0.78;
        const grainY =
          point.y +
          (hash(seed * 71) * 2 - 1) *
            verticalRadius *
            0.66;
        const size = Math.max(
          1,
          point.scale *
            (
              0.7 +
              hash(seed * 29)
            ),
        );
        env.ctx.fillStyle =
          grain % 3 === 0
            ? `rgba(224,203,157,${alpha * 0.34})`
            : `rgba(63,48,34,${alpha * 0.3})`;
        env.ctx.fillRect(
          Math.round(grainX),
          Math.round(grainY),
          Math.ceil(size),
          Math.ceil(size * 0.6),
        );
      }
      if (
        !state.reducedMotion &&
        point.scale > 0.18
      ) {
        for (
          let drift = 0;
          drift < 6;
          drift += 1
        ) {
          const seed =
            hash(
              index * 211 +
                drift * 59.7,
            );
          const phase =
            (
              seed +
              state.hole.elapsed *
                (
                  0.028 +
                  drift * 0.002
                )
            ) %
            1;
          const driftX =
            point.x -
            horizontalRadius * 0.72 +
            phase *
              horizontalRadius *
              1.44;
          const driftY =
            point.y +
            (
              hash(seed * 97) -
              0.5
            ) *
              verticalRadius *
              1.1;
          const driftAlpha =
            Math.sin(
              phase *
                Math.PI,
            ) *
            alpha *
            0.24;
          env.ctx.strokeStyle =
            `rgba(232,215,176,${driftAlpha})`;
          env.ctx.lineWidth =
            Math.max(
              1,
              point.scale * 0.55,
            );
          env.ctx.beginPath();
          env.ctx.moveTo(
            driftX,
            driftY,
          );
          env.ctx.lineTo(
            driftX +
              Math.max(
                2,
                point.scale * 5,
              ),
            driftY -
              Math.max(
                1,
                point.scale * 0.8,
              ),
          );
          env.ctx.stroke();
        }
      }
      env.ctx.restore();

      env.ctx.save();
      const tuftCount =
        point.scale > 0.12
          ? 14
          : 8;
      for (
        let tuft = 0;
        tuft < tuftCount;
        tuft += 1
      ) {
        const seed =
          hash(
            index * 151 +
              tuft * 43.3,
          );
        const angle =
          seed *
          Math.PI *
          2;
        const tuftX =
          point.x +
          Math.cos(
            angle,
          ) *
            horizontalRadius *
            (
              0.94 +
              hash(seed * 19) *
                0.12
            );
        const tuftY =
          point.y +
          Math.sin(
            angle,
          ) *
            verticalRadius *
            (
              0.88 +
              hash(seed * 31) *
                0.15
            );
        const bladeHeight =
          Math.max(
            2,
            point.scale *
              (
                3 +
                hash(seed * 71) *
                  5
              ),
          );
        env.ctx.strokeStyle =
          tuft % 3 === 0
            ? `rgba(111,121,62,${alpha * 0.58})`
            : `rgba(43,63,34,${alpha * 0.74})`;
        env.ctx.lineWidth =
          Math.max(
            1,
            point.scale * 0.65,
          );
        env.ctx.beginPath();
        env.ctx.moveTo(
          tuftX,
          tuftY,
        );
        env.ctx.lineTo(
          tuftX +
            (
              seed -
              0.5
            ) *
              bladeHeight *
              0.55,
          tuftY -
            bladeHeight,
        );
        env.ctx.stroke();
      }

      if (
        active ||
        state.hole.focus
      ) {
        env.ctx.strokeStyle =
          active
            ? `rgba(238,190,105,${0.28 + alpha * 0.2})`
            : `rgba(191,170,112,${alpha * 0.24})`;
        env.ctx.lineWidth =
          Math.max(
            1,
            point.scale * 1.2,
          );
        env.ctx.setLineDash(
          active
            ? []
            : [
                Math.max(
                  2,
                  point.scale * 4,
                ),
                Math.max(
                  2,
                  point.scale * 3,
                ),
              ],
        );
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x,
          point.y,
          horizontalRadius * 0.94,
          verticalRadius * 0.9,
          zone.rakeAngle,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
        env.ctx.setLineDash([]);
      }
      env.ctx.restore();
    }
  }

  function drawWetTurf() {
    const hole = state.hole;
    if (hole.sprinklerSoakTimer <= 0) {
      return;
    }
    const endingFade = clamp(
      hole.sprinklerSoakTimer / 3.5,
      0,
      1,
    );
    const shimmer = state.reducedMotion
      ? 0.5
      : (Math.sin(hole.elapsed * 4.2) + 1) * 0.5;
    const zones = SPRINKLER_SOAK_ZONES
      .map((zone) => ({
        zone,
        point: worldToScreen(zone.x, zone.y),
      }))
      .filter(
        (entry) =>
          entry.point.visible &&
          entry.point.x > -520 &&
          entry.point.x < WIDTH + 520,
      )
      .sort((a, b) => a.point.y - b.point.y);

    for (let index = 0; index < zones.length; index += 1) {
      const zone = zones[index].zone;
      const point = zones[index].point;
      const radius =
        zone.radius *
        COURSE_CAMERA.worldUnitMeters *
        point.pixelsPerMeter;
      const drawRadius = Math.max(7, radius);
      const verticalRadius = Math.max(
        2,
        drawRadius * 0.2,
      );
      const alpha =
        endingFade *
        clamp(
          0.2 + point.scale * 0.33,
          0.18,
          0.6,
        );
      env.ctx.save();
      const wetTurfCell =
        WET_TURF_ART_CELLS[
          index %
            WET_TURF_ART_CELLS.length
        ];
      const generatedWetTurfReady =
        wetTurfArt.complete &&
        wetTurfArt.naturalWidth > 0 &&
        Boolean(wetTurfCell);
      if (generatedWetTurfReady) {
        const nearCameraFade =
          0.18 +
          smoothstep(
            clamp(
              (
                point.forwardDistance -
                6
              ) /
                26,
              0,
              1,
            ),
          ) *
            0.62;
        env.ctx.globalAlpha =
          endingFade *
          nearCameraFade;
        drawCachedAtlasCell(
          wetTurfArt,
          wetTurfCell,
          point.x - drawRadius,
          point.y - verticalRadius,
          drawRadius * 2,
          verticalRadius * 2,
        );
        env.ctx.globalAlpha = 1;
      }
      const water = env.ctx.createRadialGradient(
        point.x,
        point.y,
        0,
        point.x,
        point.y,
        drawRadius,
      );
      water.addColorStop(
        0,
        `rgba(70,143,137,${alpha * 0.72})`,
      );
      water.addColorStop(
        0.56,
        `rgba(31,101,98,${alpha * 0.58})`,
      );
      water.addColorStop(1, "rgba(12,55,55,0)");
      env.ctx.fillStyle = water;
      env.ctx.beginPath();
      env.ctx.ellipse(
        point.x,
        point.y,
        drawRadius,
        verticalRadius,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      env.ctx.strokeStyle =
        `rgba(142,218,204,${alpha * (0.42 + shimmer * 0.3)})`;
      env.ctx.lineWidth = Math.max(
        1,
        point.scale * 1.2,
      );
      env.ctx.beginPath();
      env.ctx.ellipse(
        point.x,
        point.y,
        drawRadius * 0.78,
        verticalRadius * 0.62,
        0,
        Math.PI * 0.12,
        Math.PI * 0.84,
      );
      env.ctx.stroke();
      const glintCount = 7;
      for (
        let glint = 0;
        glint < glintCount;
        glint += 1
      ) {
        const seed = hash(
          index * 73.7 +
            glint * 29.3,
        );
        const phase =
          state.reducedMotion
            ? seed
            : (
                seed +
                hole.elapsed *
                  (0.035 + glint * 0.002)
              ) %
              1;
        const glintX =
          point.x +
          (phase * 2 - 1) *
            drawRadius *
            0.76;
        const glintY =
          point.y +
          (hash(seed * 41) - 0.5) *
            verticalRadius *
            0.9;
        const glintWidth =
          Math.max(
            2,
            drawRadius *
              (0.035 +
                hash(seed * 19) * 0.045),
          );
        env.ctx.strokeStyle =
          `rgba(187,231,214,${alpha * 0.62})`;
        env.ctx.beginPath();
        env.ctx.moveTo(
          glintX - glintWidth,
          glintY,
        );
        env.ctx.lineTo(
          glintX + glintWidth,
          glintY,
        );
        env.ctx.stroke();
      }
      const sprayHeight =
        Math.max(6, 25 * point.scale);
      env.ctx.strokeStyle =
        `rgba(125,204,196,${alpha * 0.72})`;
      env.ctx.lineWidth = Math.max(
        1,
        point.scale * 0.9,
      );
      for (
        let stream = -2;
        stream <= 2;
        stream += 1
      ) {
        const sway =
          state.reducedMotion
            ? stream * 0.18
            : Math.sin(
                hole.elapsed * 2.4 +
                  stream * 1.3 +
                  index,
              ) *
              0.18;
        const reach =
          drawRadius *
          (0.2 + Math.abs(stream) * 0.1);
        env.ctx.beginPath();
        env.ctx.moveTo(point.x, point.y - 1);
        env.ctx.quadraticCurveTo(
          point.x +
            (stream * 0.2 + sway) *
              drawRadius,
          point.y - sprayHeight,
          point.x +
            Math.sign(stream || 1) *
              reach,
          point.y -
            verticalRadius * 0.12,
        );
        env.ctx.stroke();
      }
      if (!generatedWetTurfReady) {
        env.ctx.fillStyle =
          `rgba(169,222,209,${alpha})`;
        env.ctx.fillRect(
          Math.round(point.x - 2 * point.scale),
          Math.round(point.y - 3 * point.scale),
          Math.max(2, Math.round(4 * point.scale)),
          Math.max(2, Math.round(4 * point.scale)),
        );
      }
      env.ctx.restore();
    }
  }

  function drawPlayerGroundResponses() {
    const hole = state.hole;
    const quality =
      effectQualityScale();
    const responseStep =
      quality < 0.55
        ? 2
        : 1;
    const visibleResponses =
      hole.groundResponses
        .map((response) => ({
          response,
          point: worldToScreen(
            response.x,
            response.y,
          ),
        }))
        .filter(
          (entry) =>
            entry.point.visible &&
            entry.point.x > -100 &&
            entry.point.x <
              WIDTH + 100,
        )
        .sort(
          (a, b) =>
            a.point.y -
            b.point.y,
        );
    for (
      let index = 0;
      index < visibleResponses.length;
      index += responseStep
    ) {
      const entry =
        visibleResponses[index];
      const response =
        entry.response;
      const point = entry.point;
      const progress = clamp(
        response.age /
          response.duration,
        0,
        1,
      );
      const life =
        1 - smoothstep(progress);
      const arrival =
        state.reducedMotion
          ? 1
          : smoothstep(
              clamp(
                response.age / 0.16,
                0,
                1,
              ),
            );
      const surfaceWidth =
        response.kind ===
        "footing_mud"
          ? 1.18
          : response.kind ===
              "footing_thatch"
            ? 1.12
            : response.kind ===
                "footing_roots"
              ? 1.04
              : 1;
      const baseWidth = clamp(
        (
          5.2 +
          response.intensity * 2.2
        ) *
          point.scale *
          (
            0.8 +
            arrival * 0.2
          ) *
          surfaceWidth,
        4,
        38,
      );
      const baseHeight =
        Math.max(
          1.5,
          baseWidth * 0.19,
        );
      env.ctx.save();
      env.ctx.translate(
        point.x,
        point.y,
      );
      env.ctx.globalAlpha =
        life *
        clamp(
          0.38 +
            point.scale * 0.14,
          0.38,
          0.82,
        );
      env.ctx.fillStyle =
        response.kind === "sand"
          ? "rgba(64,45,25,0.62)"
          : response.kind ===
              "footing_mud"
            ? "rgba(38,30,22,0.78)"
            : response.kind ===
                "footing_thatch"
              ? "rgba(35,43,20,0.72)"
              : response.kind ===
                  "footing_roots"
                ? "rgba(45,33,21,0.72)"
          : response.kind === "wet"
            ? "rgba(7,34,31,0.68)"
            : "rgba(5,18,9,0.7)";
      env.ctx.beginPath();
      env.ctx.ellipse(
        0,
        0,
        baseWidth,
        baseHeight,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();

      if (
        response.kind ===
        "footing_thatch"
      ) {
        const fiberCount =
          quality < 0.75
            ? 6
            : 9;
        env.ctx.lineWidth = Math.max(
          1,
          point.scale * 0.46,
        );
        for (
          let fiber = 0;
          fiber < fiberCount;
          fiber += 1
        ) {
          const seed = hash(
            response.seed * 83 +
              fiber * 29,
          );
          const fiberX =
            (seed * 2 - 1) *
            baseWidth * 0.78;
          const fiberY =
            (
              hash(seed * 41) -
              0.5
            ) *
            baseHeight * 1.25;
          const fiberLength =
            baseWidth *
            (
              0.22 +
              hash(seed * 67) *
                0.34
            ) *
            arrival;
          const direction =
            fiber % 2 === 0
              ? -1
              : 1;
          env.ctx.strokeStyle =
            fiber % 3 === 0
              ? `rgba(199,175,88,${life * 0.66})`
              : `rgba(104,118,58,${life * 0.72})`;
          env.ctx.beginPath();
          env.ctx.moveTo(
            fiberX -
              fiberLength *
                direction *
                0.35,
            fiberY,
          );
          env.ctx.quadraticCurveTo(
            fiberX,
            fiberY -
              baseHeight *
                0.55,
            fiberX +
              fiberLength *
                direction,
            fiberY -
              baseHeight *
                0.12,
          );
          env.ctx.stroke();
        }
      } else if (
        response.kind ===
        "footing_mud"
      ) {
        env.ctx.strokeStyle =
          `rgba(151,112,72,${life * 0.72})`;
        env.ctx.lineWidth = Math.max(
          1,
          point.scale * 0.62,
        );
        env.ctx.beginPath();
        env.ctx.ellipse(
          0,
          0,
          baseWidth *
            (
              0.62 +
              progress * 0.08
            ),
          baseHeight * 0.78,
          0,
          Math.PI * 0.03,
          Math.PI * 0.97,
        );
        env.ctx.stroke();
        env.ctx.globalCompositeOperation =
          "screen";
        env.ctx.fillStyle =
          `rgba(174,139,94,${life * 0.42})`;
        for (
          let clod = 0;
          clod < 4;
          clod += 1
        ) {
          const seed = hash(
            response.seed * 71 +
              clod * 23,
          );
          const clodSize = Math.max(
            1,
            Math.round(
              point.scale *
                (
                  0.38 +
                  seed * 0.28
                ),
            ),
          );
          env.ctx.fillRect(
            Math.round(
              (
                seed - 0.5
              ) *
                baseWidth * 1.35,
            ),
            Math.round(
              (
                hash(seed * 59) -
                0.5
              ) *
                baseHeight * 1.15,
            ),
            clodSize,
            clodSize,
          );
        }
      } else if (
        response.kind ===
        "footing_roots"
      ) {
        env.ctx.strokeStyle =
          `rgba(177,140,85,${life * 0.68})`;
        env.ctx.lineWidth = Math.max(
          1,
          point.scale * 0.52,
        );
        for (
          let branch = 0;
          branch < 4;
          branch += 1
        ) {
          const seed = hash(
            response.seed * 89 +
              branch * 37,
          );
          const side =
            branch % 2 === 0
              ? -1
              : 1;
          const reach =
            baseWidth *
            (
              0.38 +
              seed * 0.38
            );
          env.ctx.beginPath();
          env.ctx.moveTo(0, 0);
          env.ctx.lineTo(
            side * reach * 0.48,
            -baseHeight *
              (
                0.52 +
                seed * 0.5
              ),
          );
          env.ctx.lineTo(
            side * reach,
            baseHeight *
              (
                seed - 0.5
              ) *
              0.65,
          );
          env.ctx.stroke();
        }
      } else if (
        response.kind === "rough"
      ) {
        const bladeCount =
          quality < 0.85
            ? 6
            : 9;
        env.ctx.lineWidth =
          Math.max(
            1,
            point.scale * 0.5,
          );
        for (
          let blade = 0;
          blade < bladeCount;
          blade += 1
        ) {
          const seed = hash(
            response.seed * 97 +
              blade * 31.7,
          );
          const bladeX =
            (
              seed * 2 -
              1
            ) *
            baseWidth * 0.82;
          const bladeHeight =
            baseHeight *
            (
              1.4 +
              hash(seed * 43) *
                2.2
            );
          const lean =
            Math.sign(
              bladeX ||
                (
                  blade % 2 === 0
                    ? -1
                    : 1
                ),
            ) *
            bladeHeight *
            (
              0.44 +
              response.intensity *
                0.3
            ) *
            arrival;
          env.ctx.strokeStyle =
            blade % 3 === 0
              ? `rgba(142,151,84,${life * 0.62})`
              : `rgba(66,91,47,${life * 0.76})`;
          env.ctx.beginPath();
          env.ctx.moveTo(
            bladeX,
            0,
          );
          env.ctx.quadraticCurveTo(
            bladeX +
              lean * 0.38,
            -bladeHeight * 0.54,
            bladeX + lean,
            -bladeHeight * 0.18,
          );
          env.ctx.stroke();
        }
      } else if (
        response.kind === "wet"
      ) {
        env.ctx.globalCompositeOperation =
          "screen";
        env.ctx.strokeStyle =
          `rgba(137,213,202,${life * 0.66})`;
        env.ctx.lineWidth =
          Math.max(
            1,
            point.scale * 0.55,
          );
        for (
          let ripple = 0;
          ripple < 2;
          ripple += 1
        ) {
          const spread =
            0.58 +
            progress * 0.52 +
            ripple * 0.24;
          env.ctx.beginPath();
          env.ctx.ellipse(
            0,
            0,
            baseWidth * spread,
            baseHeight * spread,
            0,
            Math.PI * 0.06,
            Math.PI * 0.94,
          );
          env.ctx.stroke();
        }
        env.ctx.fillStyle =
          `rgba(191,232,216,${life * 0.72})`;
        const glintSize =
          Math.max(
            1,
            Math.round(
              point.scale * 0.65,
            ),
          );
        env.ctx.fillRect(
          Math.round(
            -baseWidth * 0.54,
          ),
          Math.round(
            -baseHeight * 0.6,
          ),
          glintSize,
          glintSize,
        );
        env.ctx.fillRect(
          Math.round(
            baseWidth * 0.42,
          ),
          Math.round(
            baseHeight * 0.22,
          ),
          glintSize,
          glintSize,
        );
      } else if (
        response.kind === "sand"
      ) {
        env.ctx.strokeStyle =
          `rgba(215,185,117,${life * 0.58})`;
        env.ctx.lineWidth =
          Math.max(
            1,
            point.scale * 0.5,
          );
        env.ctx.beginPath();
        env.ctx.ellipse(
          0,
          0,
          baseWidth *
            (
              0.68 +
              progress * 0.18
            ),
          baseHeight * 0.72,
          0,
          Math.PI * 0.08,
          Math.PI * 0.92,
        );
        env.ctx.stroke();
        env.ctx.fillStyle =
          `rgba(229,202,144,${life * 0.52})`;
        for (
          let grain = 0;
          grain < 4;
          grain += 1
        ) {
          const seed = hash(
            response.seed * 61 +
              grain * 17,
          );
          env.ctx.fillRect(
            Math.round(
              (
                seed - 0.5
              ) *
                baseWidth * 1.5,
            ),
            Math.round(
              (
                hash(seed * 37) -
                0.5
              ) *
                baseHeight,
            ),
            Math.max(
              1,
              Math.round(
                point.scale * 0.42,
              ),
            ),
            Math.max(
              1,
              Math.round(
                point.scale * 0.42,
              ),
            ),
          );
        }
      } else {
        env.ctx.globalCompositeOperation =
          "screen";
        env.ctx.strokeStyle =
          `rgba(173,202,156,${life * 0.34})`;
        env.ctx.lineWidth =
          Math.max(
            1,
            point.scale * 0.42,
          );
        env.ctx.beginPath();
        env.ctx.ellipse(
          0,
          0,
          baseWidth *
            (
              0.7 +
              progress * 0.25
            ),
          baseHeight * 0.82,
          0,
          Math.PI * 0.12,
          Math.PI * 0.88,
        );
        env.ctx.stroke();
        env.ctx.fillStyle =
          `rgba(194,219,188,${life * 0.48})`;
        const dewSize =
          Math.max(
            1,
            Math.round(
              point.scale * 0.48,
            ),
          );
        env.ctx.fillRect(
          Math.round(
            baseWidth * 0.56,
          ),
          Math.round(
            -baseHeight * 0.38,
          ),
          dewSize,
          dewSize,
        );
      }
      env.ctx.restore();
    }
  }

  function drawCourseEchoTrail() {
    const echo = currentCourseEcho();
    if (!echo?.position) {
      return;
    }
    const masterProductOwner =
      masterProductOwnerUnlocked();
    const samples =
      echo.record.ghostPath;
    const trailStart =
      Math.max(0, state.hole.elapsed - 10);
    const visibleTrail = samples
      .filter(
        (sample) =>
          sample.t >= trailStart &&
          sample.t <= state.hole.elapsed,
      )
      .map((sample) => ({
        sample,
        point: worldToScreen(
          sample.x,
          sample.y,
        ),
      }))
      .filter(
        (entry) =>
          entry.point.visible &&
          entry.point.x > -100 &&
          entry.point.x < WIDTH + 100,
      );
    env.ctx.save();
    env.ctx.globalCompositeOperation = "screen";
    if (visibleTrail.length > 1) {
      env.ctx.globalAlpha =
        state.hole.focus
          ? 0.24
          : 0.13;
      env.ctx.strokeStyle =
        masterProductOwner
          ? "#e4c25f"
          : echo.ahead
            ? "#79d6bf"
            : "#d4a65f";
      env.ctx.lineWidth = 2;
      env.ctx.setLineDash([2, 6]);
      env.ctx.beginPath();
      for (
        let index = 0;
        index < visibleTrail.length;
        index += 1
      ) {
        const point =
          visibleTrail[index].point;
        if (index === 0) {
          env.ctx.moveTo(
            point.x,
            point.y,
          );
        } else {
          env.ctx.lineTo(
            point.x,
            point.y,
          );
        }
      }
      env.ctx.stroke();
      env.ctx.setLineDash([]);
    }
    for (
      let index = 0;
      index < visibleTrail.length;
      index += 1
    ) {
      const entry = visibleTrail[index];
      const next =
        visibleTrail[
          Math.min(
            visibleTrail.length - 1,
            index + 1,
          )
        ];
      const age =
        state.hole.elapsed -
        entry.sample.t;
      const life =
        clamp(1 - age / 10, 0, 1);
      const angle = Math.atan2(
        next.point.y - entry.point.y,
        next.point.x - entry.point.x,
      );
      const size = clamp(
        entry.point.scale * 5.5,
        1.8,
        8,
      );
      env.ctx.save();
      env.ctx.translate(
        entry.point.x,
        entry.point.y,
      );
      env.ctx.rotate(angle);
      env.ctx.globalAlpha =
        life *
        (state.hole.focus ? 0.9 : 0.58);
      env.ctx.fillStyle =
        masterProductOwner
          ? index % 2 === 0
            ? "#d8b654"
            : "#f1dc8e"
          : index % 2 === 0
            ? "#79d6bf"
            : "#b1ead7";
      env.ctx.fillRect(
        -size * 0.55,
        -size * 0.25,
        size,
        Math.max(1, size * 0.34),
      );
      env.ctx.fillRect(
        size * 0.12,
        size * 0.2,
        size * 0.72,
        Math.max(1, size * 0.28),
      );
      env.ctx.restore();
    }
    const point = worldToScreen(
      echo.position.x,
      echo.position.y,
    );
    if (
      point.visible &&
      point.x > -120 &&
      point.x < WIDTH + 120
    ) {
      const pulse =
        state.reducedMotion
          ? 0
          : Math.sin(state.time * 5.2) * 4;
      const radius = clamp(
        9 * point.scale + pulse,
        5,
        24,
      );
      const artCell =
        COURSE_ECHO_ART_CELLS[
          echo.ahead &&
          !masterProductOwner
            ? 0
            : 1
        ];
      const artReady =
        courseEchoArt.complete &&
        courseEchoArt.naturalWidth > 0;
      const drawHeight = clamp(
        artCell.heightMeters *
          point.pixelsPerMeter,
        20,
        128,
      );
      const drawWidth =
        drawHeight *
        artCell.width /
        artCell.height;
      env.ctx.globalAlpha =
        state.hole.focus ? 0.94 : 0.72;
      env.ctx.strokeStyle =
        echo.ahead
          ? "#8ce5cb"
          : "#e1b86c";
      env.ctx.lineWidth = 2;
      env.ctx.setLineDash([4, 4]);
      env.ctx.beginPath();
      env.ctx.arc(
        point.x,
        point.y - radius * 0.25,
        radius,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.setLineDash([]);
      if (artReady) {
        env.ctx.save();
        env.ctx.globalCompositeOperation =
          "source-over";
        env.ctx.globalAlpha =
          state.hole.focus
            ? 0.88
            : 0.68;
        const strideBob =
          state.reducedMotion
            ? 0
            : Math.sin(
                state.hole.elapsed * 9.2,
              ) *
              Math.min(
                2.4,
                point.scale * 1.4,
              );
        drawCachedAtlasCell(
          courseEchoArt,
          artCell,
          point.x - drawWidth * 0.5,
          point.y - drawHeight + strideBob,
          drawWidth,
          drawHeight,
        );
        env.ctx.restore();
      } else {
        env.ctx.globalAlpha =
          state.hole.focus
            ? 0.96
            : 0.8;
        env.ctx.fillStyle =
          echo.ahead
            ? "#77d7bd"
            : "#d4a65f";
        polygon([
          [
            point.x,
            point.y - radius * 0.9,
          ],
          [
            point.x + radius * 0.42,
            point.y - radius * 0.25,
          ],
          [
            point.x,
            point.y + radius * 0.4,
          ],
          [
            point.x - radius * 0.42,
            point.y - radius * 0.25,
          ],
        ]);
      }
      const recordFinishSettled =
        echo.finished &&
        state.hole.elapsed -
          echo.record.timeSeconds >
          COURSE_ECHO_FINISH_CARD_SECONDS;
      if (
        !recordFinishSettled &&
        (
          state.hole.focus ||
          worldDistance(
            state.player,
            echo.position,
          ) < 55
        )
      ) {
        drawText(
          `${masterProductOwner ? "MASTER ECHO" : "COURSE ECHO"} // ${echo.record.route.toUpperCase()}`,
          point.x,
          point.y - drawHeight - 10,
          10,
          echo.ahead
            ? "#a5ead7"
            : "#e2bd76",
          "center",
          true,
        );
        drawText(
          `${courseEchoPaceLabel(echo).replace("ECHO  ", "")} // ${Math.ceil(
            worldDistance(
              state.player,
              echo.position,
            ),
          )}m`,
          point.x,
          point.y - drawHeight + 2,
          8,
          echo.ahead
            ? "#91d9c5"
            : "#c9a668",
          "center",
          true,
        );
      }
    }
    env.ctx.restore();
  }

  function drawTurfMarks() {
    const marks = state.hole.turfMarks
      .map((mark) => ({
        mark,
        point: worldToScreen(mark.x, mark.y),
      }))
      .filter(
        (entry) =>
          entry.point.visible &&
          entry.point.x > -260 &&
          entry.point.x < WIDTH + 260,
      )
      .sort((a, b) => a.point.y - b.point.y);

    for (let index = 0; index < marks.length; index += 1) {
      const mark = marks[index].mark;
      const point = marks[index].point;
      const worldWidth =
        mark.radius *
        COURSE_CAMERA.worldUnitMeters *
        point.pixelsPerMeter;
      const angle = Math.atan2(
        -Math.sin(mark.heading) * 0.28,
        Math.cos(mark.heading),
      );
      env.ctx.save();
      env.ctx.translate(point.x, point.y);
      env.ctx.rotate(angle);
      if (mark.kind === "mowed") {
        const cutClueLife =
          clamp(
            1 -
              mark.age /
                JOE_CUT_CLUE_MAX_AGE,
            0,
            1,
          );
        const bedAlpha = clamp(
          0.34 +
            point.scale * 0.2 +
            cutClueLife * 0.14,
          0.34,
          0.72,
        );
        const freshness =
          cutClueLife > 0.72
            ? "fresh"
            : cutClueLife > 0.38
              ? "warm"
              : "fading";
        const wakeLength = Math.max(
          7,
          (
            mark.length ||
            MOWED_MARK_SPACING + 1.4
          ) *
            COURSE_CAMERA
              .worldUnitMeters *
            point.pixelsPerMeter,
        );
        const wakeWidth = Math.max(
          4,
          (
            mark.laneWidth || 4.4
          ) *
            COURSE_CAMERA
              .worldUnitMeters *
            point.pixelsPerMeter,
        );
        env.ctx.globalAlpha = bedAlpha;
        if (
          turfEvidenceArt.complete &&
          turfEvidenceArt.naturalWidth > 0
        ) {
          const evidenceIndex =
            freshness === "fresh"
              ? 0
              : freshness === "warm"
                ? 1
                : 2;
          drawCachedAtlasCell(
            turfEvidenceArt,
            TURF_EVIDENCE_CELLS[evidenceIndex],
            -wakeLength * 0.5,
            -wakeWidth * 0.5,
            wakeLength,
            wakeWidth,
          );
        } else {
          env.ctx.drawImage(
            mowerWakeStamp(
              freshness,
              mark.id % 3,
            ),
            -wakeLength * 0.5,
            -wakeWidth * 0.5,
            wakeLength,
            wakeWidth,
          );
        }
      } else if (mark.kind === "track") {
        const life = clamp(
          1 - mark.age / mark.duration,
          0,
          1,
        );
        const focusBoost =
          state.hole.focus || mark.discovered
            ? 1.75
            : 1;
        env.ctx.globalAlpha = clamp(
          life *
            mark.strength *
            focusBoost *
            (0.24 + point.scale * 0.4),
          0.08,
          0.88,
        );
        const length = Math.max(
          9,
          worldWidth * 1.1,
        );
        if (
          turfEvidenceArt.complete &&
          turfEvidenceArt.naturalWidth > 0
        ) {
          const evidenceIndex = mark.sand
            ? 6
            : mark.wet
              ? 5
              : 4;
          const footprintWidth = Math.max(
            6,
            length * 0.62,
          );
          env.ctx.save();
          env.ctx.rotate(Math.PI * 0.5);
          drawCachedAtlasCell(
            turfEvidenceArt,
            TURF_EVIDENCE_CELLS[evidenceIndex],
            -footprintWidth * 0.5,
            -length * 0.5,
            footprintWidth,
            length,
          );
          env.ctx.restore();
        }
        if (
          !turfEvidenceArt.complete ||
          turfEvidenceArt.naturalWidth === 0 ||
          state.hole.focus ||
          mark.discovered
        ) {
          env.ctx.strokeStyle = mark.discovered
            ? "#d66b35"
            : mark.sand
              ? "#f0cf82"
              : mark.wet
                ? "#a9e0d1"
                : "#d5bc64";
          env.ctx.lineWidth = Math.max(
            1,
            point.scale * 1.6,
          );
          for (let step = -1; step <= 1; step += 2) {
            env.ctx.beginPath();
            env.ctx.moveTo(
              -length * 0.5,
              step * worldWidth * 0.085,
            );
            env.ctx.quadraticCurveTo(
              0,
              -step * worldWidth * 0.06,
              length * 0.5,
              step * worldWidth * 0.085,
            );
            env.ctx.stroke();
          }
        }
      } else if (mark.kind === "divot") {
        env.ctx.globalAlpha = clamp(
          0.36 + point.scale * 0.38,
          0.3,
          0.8,
        );
        if (
          turfEvidenceArt.complete &&
          turfEvidenceArt.naturalWidth > 0
        ) {
          const divotWidth = Math.max(
            8,
            worldWidth * 1.25,
          );
          const divotCell =
            TURF_EVIDENCE_CELLS[3];
          const divotHeight =
            divotWidth *
            divotCell.height /
            divotCell.width;
          drawCachedAtlasCell(
            turfEvidenceArt,
            divotCell,
            -divotWidth * 0.5,
            -divotHeight * 0.5,
            divotWidth,
            divotHeight,
          );
        } else {
          env.ctx.fillStyle = "#342917";
          env.ctx.beginPath();
          env.ctx.ellipse(
            0,
            0,
            Math.max(4, worldWidth * 0.65),
            Math.max(2, worldWidth * 0.2),
            0,
            0,
            Math.PI * 2,
          );
          env.ctx.fill();
          env.ctx.strokeStyle = "#bd8b3d";
          env.ctx.lineWidth = Math.max(1, point.scale);
          env.ctx.stroke();
        }
      }
      env.ctx.restore();
      if (
        mark.kind === "mowed" &&
        state.hole.livingRoadmap
          .publishedMarkId === mark.id &&
        state.hole.livingRoadmap
          .pulseTimer > 0
      ) {
        const pulseProgress =
          state.hole.livingRoadmap
            .pulseTimer / 2.8;
        const pulseRadius =
          10 +
          (1 - pulseProgress) * 18;
        env.ctx.save();
        env.ctx.globalAlpha = clamp(
          pulseProgress,
          0,
          1,
        );
        env.ctx.strokeStyle =
          "#cbd76f";
        env.ctx.lineWidth = 1.5;
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x,
          point.y,
          pulseRadius * 1.8,
          pulseRadius * 0.42,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
        drawText(
          `ROADMAP ${String(state.hole.livingRoadmap.sectionsPublished).padStart(2, "0")} PUBLISHED`,
          point.x,
          point.y - 18,
          9,
          "#dfe889",
          "center",
          true,
        );
        env.ctx.restore();
      }
    }
  }

  function drawRecoverableGolfBalls() {
    const hole = state.hole;
    const balls = hole.recoverableBalls
      .map((ball) => ({
        ball,
        point: worldToScreen(
          ball.x,
          ball.y,
        ),
      }))
      .filter(
        (entry) =>
          entry.point.visible &&
          entry.point.x > -120 &&
          entry.point.x < WIDTH + 120,
      )
      .sort(
        (a, b) =>
          a.point.y - b.point.y,
      );
    for (
      let index = 0;
      index < balls.length;
      index += 1
    ) {
      const ball = balls[index].ball;
      const point = balls[index].point;
      const danger =
        golfBallDangerState(ball);
      const playerDistance =
        worldDistance(
          state.player,
          ball,
        );
      const pulse = state.reducedMotion
        ? 0.65
        : 0.56 +
          Math.sin(
            hole.elapsed * 6.4 +
              ball.id * 1.7,
          ) *
            0.18;
      const ballRadius = clamp(
        2 + point.scale * 2.1,
        2,
        7,
      );
      const propCell =
        INTERACTABLE_PROP_CELLS[3];
      const propHeight = clamp(
        propCell.heightMeters *
          point.pixelsPerMeter,
        18,
        54,
      );
      const propWidth =
        propHeight *
        propCell.width /
        propCell.height;
      env.ctx.save();
      env.ctx.fillStyle = "rgba(0,0,0,0.52)";
      env.ctx.beginPath();
      env.ctx.ellipse(
        point.x,
        point.y + ballRadius * 0.45,
        ballRadius * 2.2,
        ballRadius * 0.66,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      env.ctx.strokeStyle =
        danger.dangerous
          ? `rgba(232,142,68,${0.5 + pulse * 0.35})`
          : `rgba(224,211,143,${0.34 + pulse * 0.3})`;
      env.ctx.lineWidth = Math.max(
        1,
        point.scale * 1.1,
      );
      env.ctx.beginPath();
      env.ctx.ellipse(
        point.x,
        point.y,
        ballRadius *
          (2.4 + pulse * 0.7),
        ballRadius *
          (0.72 + pulse * 0.16),
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.shadowColor =
        ball.wet
          ? "rgba(139,220,207,0.92)"
          : "rgba(247,231,172,0.92)";
      env.ctx.shadowBlur =
        7 + pulse * 8;
      if (
        interactablePropArt.complete &&
        interactablePropArt
          .naturalWidth > 0
      ) {
        env.ctx.drawImage(
          drawableImage(interactablePropArt),
          propCell.x,
          propCell.y,
          propCell.width,
          propCell.height,
          point.x -
            propWidth * 0.5,
          point.y -
            propHeight,
          propWidth,
          propHeight,
        );
      } else {
        env.ctx.fillStyle =
          ball.wet
            ? "#d4f0e5"
            : "#f1ead1";
        env.ctx.beginPath();
        env.ctx.arc(
          point.x,
          point.y -
            ballRadius * 0.35,
          ballRadius,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
      }
      env.ctx.shadowBlur = 0;
      if (
        hole.focus ||
        playerDistance < 24
      ) {
        const label =
          danger.activeLure
            ? "LIVE BAIT"
            : playerDistance <
                BALL_RECOVERY_RADIUS
              ? inputCopy(
                  `${keyboardBindingLabel("interact")} — RECLAIM`,
                  "A — RECLAIM",
                )
              : `LOST BALL ${Math.round(playerDistance)}m`;
        drawText(
          label,
          point.x,
          point.y -
            propHeight -
            8,
          9,
          danger.dangerous
            ? "#efa462"
            : "#e8dfb3",
          "center",
          true,
        );
      }
      env.ctx.restore();
    }
  }

  function drawChangeRequest() {
    const hole = state.hole;
    if (
      hole.changeRequestCollected ||
      hole.appealUsed
    ) {
      return;
    }
    const request =
      activeChangeRequest();
    const point = worldToScreen(
      request.x,
      request.y,
    );
    if (
      !point.visible ||
      point.x < -140 ||
      point.x > WIDTH + 140
    ) {
      return;
    }
    const distance =
      worldDistance(
        state.player,
        request,
      );
    const inReach =
      distance < request.radius;
    const scale = clamp(
      point.scale,
      0.48,
      1.65,
    );
    const propCell =
      INTERACTABLE_PROP_CELLS[1];
    const height = clamp(
      propCell.heightMeters *
        point.pixelsPerMeter,
      42,
      118,
    );
    const width =
      height *
      propCell.width /
      propCell.height;
    const pulse = state.reducedMotion
      ? 0.62
      : 0.55 +
        Math.sin(
          hole.elapsed * 4.8 +
            request.x,
        ) *
          0.18;
    const flutter = state.reducedMotion
      ? -0.05
      : Math.sin(
          hole.elapsed * 2.6 +
            request.y,
        ) *
        0.055;
    drawInteractionGroundRing(
      request,
      "#ef7136",
      inReach,
    );
    env.ctx.save();
    env.ctx.fillStyle = "rgba(0,0,0,0.52)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y + 3 * scale,
      width * 0.72,
      height * 0.17,
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    env.ctx.strokeStyle =
      `rgba(229,112,53,${0.38 + pulse * 0.48})`;
    env.ctx.lineWidth = Math.max(
      1,
      2 * scale,
    );
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y,
      width *
        (0.72 + pulse * 0.12),
      height *
        (0.18 + pulse * 0.03),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();
    env.ctx.translate(
      point.x,
      point.y,
    );
    env.ctx.rotate(flutter);
    env.ctx.shadowColor =
      "rgba(232,105,41,0.68)";
    env.ctx.shadowBlur =
      8 + pulse * 8;
    if (
      interactablePropArt.complete &&
      interactablePropArt
        .naturalWidth > 0
    ) {
      env.ctx.drawImage(
        drawableImage(interactablePropArt),
        propCell.x,
        propCell.y,
        propCell.width,
        propCell.height,
        -width * 0.5,
        -height,
        width,
        height,
      );
    } else {
      env.ctx.shadowBlur = 0;
      env.ctx.fillStyle = "#a43f21";
      env.ctx.fillRect(
        -width * 0.5,
        -height,
        width,
        height,
      );
      env.ctx.fillStyle = "#e8dfbd";
      env.ctx.fillRect(
        -width * 0.34,
        -height * 0.82,
        width * 0.68,
        height * 0.62,
      );
    }
    env.ctx.restore();
    if (
      hole.focus ||
      distance < 42
    ) {
      drawText(
        `${request.code} // UNFILED CHANGE`,
        point.x,
        point.y -
          height -
          14,
        10,
        "#ef9a62",
        "center",
        true,
      );
      if (distance < 42) {
        drawText(
          `+${CHANGE_REQUEST_BONUS} ON ESCAPE // CHASE APPEAL`,
          point.x,
          point.y -
            height,
          9,
          "#e9d29b",
          "center",
        );
      }
      if (inReach) {
        drawText(
          inputCopy(
            `${keyboardBindingLabel(
              "interact",
            )} USE  //  IN REACH`,
            "A USE  //  IN REACH",
            "TAP USE  //  IN REACH",
          ),
          point.x,
          point.y + 24,
          10,
          "#ef9a62",
          "center",
          true,
        );
      }
    }
  }

  function drawAppealDocument() {
    const hole = state.hole;
    const document =
      hole.appealDocument;
    if (!document) {
      return;
    }
    const point = worldToScreen(
      document.x,
      document.y,
    );
    if (
      !point.visible ||
      point.x < -100 ||
      point.x > WIDTH + 100
    ) {
      return;
    }
    const active =
      hole.appealReviewTimer > 0;
    const progress = clamp(
      hole.appealReviewTimer /
        document.duration,
      0,
      1,
    );
    const scale = clamp(
      point.scale,
      0.58,
      1.45,
    );
    const height = 42 * scale;
    const width = 29 * scale;
    const pulse =
      state.reducedMotion || !active
        ? 0
        : Math.sin(
            hole.elapsed * 7,
          ) *
          2.4;
    env.ctx.save();
    env.ctx.globalAlpha = active
      ? 1
      : 0.48;
    env.ctx.fillStyle = active
      ? "rgba(14,5,2,0.62)"
      : "rgba(4,7,4,0.42)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y + 2,
      width * 0.88,
      height * 0.18,
      -0.16,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    if (active) {
      env.ctx.strokeStyle =
        "rgba(240,151,72,0.82)";
      env.ctx.lineWidth = Math.max(
        1,
        2 * scale,
      );
      env.ctx.beginPath();
      env.ctx.ellipse(
        point.x,
        point.y,
        width *
          (0.92 + pulse * 0.01),
        height * 0.24,
        0,
        Math.PI * 2 *
          (1 - progress),
        Math.PI * 2,
      );
      env.ctx.stroke();
    }
    env.ctx.translate(
      point.x,
      point.y - height * 0.25,
    );
    env.ctx.rotate(-0.3);
    if (
      interactablePropArt.complete &&
      interactablePropArt.naturalWidth > 0
    ) {
      const cell =
        INTERACTABLE_PROP_CELLS[1];
      env.ctx.drawImage(
        drawableImage(interactablePropArt),
        cell.x,
        cell.y,
        cell.width,
        cell.height,
        -width * 0.5,
        -height * 0.78,
        width,
        height,
      );
    } else {
      env.ctx.fillStyle = "#d8c9a4";
      env.ctx.fillRect(
        -width * 0.5,
        -height * 0.72,
        width,
        height * 0.72,
      );
      env.ctx.fillStyle = "#b14e2c";
      env.ctx.fillRect(
        -width * 0.5,
        -height * 0.72,
        width,
        height * 0.16,
      );
    }
    env.ctx.restore();
    if (
      active ||
      (
        hole.focus &&
        worldDistance(
          state.player,
          document,
        ) < 50
      )
    ) {
      drawText(
        active
          ? `APPEAL REVIEW ${hole.appealReviewTimer.toFixed(1)}s`
          : "APPEAL FILED // EVIDENCE SPENT",
        point.x,
        point.y - height - 8,
        9,
        active
          ? "#f1b36d"
          : "#98735d",
        "center",
        true,
      );
    }
  }

  function dedicatedObstacleImage(asset) {
    if (asset === "hedge-hide") {
      return hedgeHideArt;
    }
    if (asset === "stone-cover") {
      return stoneCoverArt;
    }
    if (asset === "service-cart") {
      return serviceCartArt;
    }
    if (asset === "hedge-tunnel") {
      return hedgeTunnelArt;
    }
    return null;
  }

  function courseObstacleCell(
    obstacle,
    dedicatedArt,
  ) {
    if (dedicatedArt) {
      return obstacle.asset ===
        "service-cart"
        ? {
            x: 20,
            y: 100,
            width: 1490,
            height: 875,
            heightMeters: 3.25,
          }
        : obstacle.asset ===
            "hedge-tunnel"
          ? {
              x: 63,
              y: 119,
              width: 2054,
              height: 473,
              heightMeters: 2.72,
              cacheMaxDimension: 1536,
            }
        : obstacle.asset ===
            "stone-cover"
          ? {
              x: 36,
              y: 204,
              width: 1464,
              height: 672,
              heightMeters: 2.85,
            }
          : {
              x: 40,
              y: 144,
              width: 1456,
              height: 784,
              heightMeters: 3.6,
            };
    }
    return obstacle.kit ===
      "expanded"
      ? EXPANDED_OBSTACLE_CELLS[
          obstacle.type
        ]
      : COURSE_OBSTACLE_CELLS[
          obstacle.type
        ];
  }

  function courseObstacleVisualMetrics(
    obstacle,
    point,
    cell,
    dedicatedArt,
  ) {
    const authoredHeightMeters =
      cell.heightMeters *
      obstacle.scale;
    const visualHeightMeters =
      obstacle.sight
        ? Math.max(
            authoredHeightMeters,
            obstacle.visualHeightMeters ??
              SIGHT_COVER_MIN_HEIGHT_METERS,
          )
        : authoredHeightMeters;
    let drawHeight =
      visualHeightMeters *
      point.pixelsPerMeter;
    const visualSourceWidth =
      cell.width;
    let drawWidth =
      drawHeight *
      visualSourceWidth /
      cell.height;
    const footprint =
      projectedObstacleFootprint(
        obstacle,
      );
    const targetWidth =
      footprint.radiusX *
      (obstacle.sight
        ? SIGHT_COVER_FOOTPRINT_WIDTH
        : 1.72);
    if (
      (obstacle.sight ||
        dedicatedArt) &&
      drawWidth < targetWidth
    ) {
      if (dedicatedArt && obstacle.asset !== "hedge-hide") {
        const ratio =
          targetWidth /
          drawWidth;
        drawWidth *= ratio;
        drawHeight *= ratio;
      } else {
        drawWidth = targetWidth;
      }
    }
    const left =
      point.x - drawWidth * 0.5;
    const right =
      point.x + drawWidth * 0.5;
    const top = point.y - drawHeight;
    const overlapsViewCenter =
      left < WIDTH * 0.62 &&
      right > WIDTH * 0.38 &&
      top < HEIGHT * 0.58 &&
      point.y > HEIGHT * 0.34;
    const blocksPlayerView =
      obstacle.sight &&
      point.forwardDistance > 0 &&
      point.forwardDistance <
        SIGHT_COVER_OCCLUSION_DISTANCE &&
      overlapsViewCenter;
    return {
      drawWidth,
      drawHeight,
      visualHeightMeters,
      visualSourceWidth,
      targetWidth,
      screenBounds: {
        left,
        right,
        top,
        bottom: point.y,
      },
      blocksPlayerView,
    };
  }

  function coverGroundCueTarget(
    targetId,
  ) {
    if (targetId === "maintenance-shed") {
      return {
        id: "maintenance-shed",
        x: SHED_EXIT.x,
        y: SHED_EXIT.y + 2,
        radius: 31,
        coverRadius: 35,
        blockerIds: [
          "shed-left-wall",
          "shed-door",
          "shed-right-wall",
        ],
        sight: true,
      };
    }
    return (
      COURSE_OBSTACLES.find(
        (obstacle) =>
          obstacle.id === targetId,
      ) || null
    );
  }

  function coverGroundCuePresentation() {
    if (renderFrameCache.coverGroundCue) {
      return renderFrameCache.coverGroundCue;
    }
    const candidates = [];
    for (
      let index = 0;
      index < COURSE_OBSTACLES.length;
      index += 1
    ) {
      const obstacle =
        COURSE_OBSTACLES[index];
      if (
        !obstacle.sight ||
        obstacle.draw === false
      ) {
        continue;
      }
      const coverRadius =
        obstacle.coverRadius ||
        obstacle.radius;
      const distance = worldDistance(
        state.player,
        obstacle,
      );
      if (distance >= coverRadius + 11) {
        continue;
      }
      const point = worldToScreen(
        obstacle.x,
        obstacle.y,
      );
      if (
        !point.visible ||
        point.x < -90 ||
        point.x > WIDTH + 90
      ) {
        continue;
      }
      candidates.push({
        id: obstacle.id,
        distance,
        clearance:
          distance - coverRadius,
        occupied:
          distance < coverRadius,
      });
    }
    const shed =
      coverGroundCueTarget(
        "maintenance-shed",
      );
    const shedDistance = worldDistance(
      state.player,
      shed,
    );
    if (
      shedDistance <
      shed.coverRadius + 11
    ) {
      const shedPoint = worldToScreen(
        shed.x,
        shed.y,
      );
      if (
        shedPoint.visible &&
        shedPoint.x >= -90 &&
        shedPoint.x <= WIDTH + 90
      ) {
        candidates.push({
          id: "maintenance-shed",
          distance: shedDistance,
          clearance:
            shedDistance -
            shed.coverRadius,
          occupied:
            shedDistance <
            shed.coverRadius,
        });
      }
    }
    candidates.sort(
      (first, second) =>
        Number(second.occupied) -
          Number(first.occupied) ||
        first.clearance -
          second.clearance ||
        first.distance -
          second.distance,
    );
    renderFrameCache.coverGroundCue = {
      ownerId:
        candidates[0]?.id || null,
      nearbyIds: candidates.map(
        (candidate) => candidate.id,
      ),
      suppressedCount: Math.max(
        0,
        candidates.length - 1,
      ),
      presentation:
        "one_primary_cover_socket_with_subdued_secondary_grounding",
    };
    return renderFrameCache.coverGroundCue;
  }

  function drawGroundSocket(
    obstacle,
    point,
    drawWidth,
    drawHeight,
  ) {
    if (state.focusedHud && !state.hole.focus && !state.hole.mapOpen) return;
    const footprint = projectedGroundRadius(
      obstacle,
      1,
    );
    const obstacleFootprint =
      projectedObstacleFootprint(
        obstacle,
      );
    const radiusX = Math.max(
      5,
      obstacleFootprint.radiusX *
        0.98,
    );
    const radiusY = Math.max(
      3,
      obstacleFootprint.radiusY *
        0.94,
      footprint.radiusY * 0.7,
    );
    const distance = worldDistance(
      state.player,
      obstacle,
    );
    const inCover =
      obstacle.sight &&
      distance <
        (obstacle.coverRadius ||
          obstacle.radius);
    const closeToCover =
      obstacle.sight &&
      distance <
        (obstacle.coverRadius ||
          obstacle.radius) +
          11;
    const collisionOwnsGroundCue =
      state.hole.blockedTimer > 0 &&
      state.hole.blockedObstacle ===
        obstacle.id;
    const coverCue =
      coverGroundCuePresentation();
    const ownsCoverGroundCue =
      coverCue.ownerId === obstacle.id;
    const labelPresentation =
      coverGroundLabelPresentation(
        obstacle,
        inCover,
        closeToCover,
        ownsCoverGroundCue,
        collisionOwnsGroundCue,
        point,
      );
    const soil = env.ctx.createRadialGradient(
      point.x,
      point.y,
      1,
      point.x,
      point.y,
      radiusX,
    );
    soil.addColorStop(
      0,
      inCover
        ? "rgba(18,53,37,0.7)"
        : "rgba(3,7,3,0.62)",
    );
    soil.addColorStop(
      0.68,
      inCover
        ? "rgba(43,85,54,0.38)"
        : "rgba(34,43,22,0.3)",
    );
    soil.addColorStop(
      1,
      "rgba(2,5,2,0)",
    );
    env.ctx.fillStyle = soil;
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y,
      radiusX,
      radiusY,
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    if (!collisionOwnsGroundCue) {
      const handoff =
        labelPresentation.ringHandoff;
      const drawRing = (
        role,
        alpha,
      ) => {
        if (!role || alpha <= 0.001) {
          return;
        }
        const baseAlpha =
          env.ctx.globalAlpha;
        env.ctx.globalAlpha =
          baseAlpha * alpha;
        env.ctx.strokeStyle =
          ownsCoverGroundCue
            ? role ===
              "authoritative_concealment"
              ? "rgba(126,207,163,0.9)"
              : role ===
                  "socket_occupancy"
                ? "rgba(154,179,126,0.68)"
                : "rgba(169,191,125,0.5)"
            : "rgba(80,101,54,0.22)";
        env.ctx.lineWidth =
          ownsCoverGroundCue
            ? role ===
              "authoritative_concealment"
              ? 2.5
              : role ===
                  "socket_occupancy"
                ? 1.75
                : 1
            : 1;
        env.ctx.setLineDash(
          !ownsCoverGroundCue ||
            role ===
              "authoritative_concealment"
            ? []
            : role ===
                "socket_occupancy"
              ? [6, 5]
              : [3, 6],
        );
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x,
          point.y,
          radiusX * 0.94,
          radiusY * 0.9,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
        env.ctx.setLineDash([]);
        env.ctx.globalAlpha = baseAlpha;
      };
      drawRing(
        handoff.previousRole,
        labelPresentation.ringEmphasis *
          0.38 *
          (1 - handoff.progress),
      );
      drawRing(
        labelPresentation.ringRole,
        labelPresentation.ringEmphasis *
          lerp(
            0.72,
            1,
            handoff.progress,
          ),
      );
    }
    const bladeCount = clamp(
      Math.round(radiusX / 24),
      4,
      13,
    );
    env.ctx.strokeStyle =
      "rgba(82,112,54,0.58)";
    env.ctx.lineWidth = 1.25;
    for (
      let index = 0;
      index < bladeCount;
      index += 1
    ) {
      const amount =
        (index + 0.5) /
        bladeCount;
      const bladeX =
        point.x -
        radiusX * 0.82 +
        amount *
          radiusX *
          1.64;
      const bladeHeight =
        4 +
        hash(
          obstacle.x * 19 +
            obstacle.y * 7 +
            index * 31,
        ) *
          Math.min(
            13,
            point.scale * 7,
          );
      env.ctx.beginPath();
      env.ctx.moveTo(
        bladeX,
        point.y + radiusY * 0.24,
      );
      env.ctx.lineTo(
        bladeX +
          (hash(index * 43) -
            0.5) *
            6,
        point.y -
          bladeHeight,
      );
      env.ctx.stroke();
    }
    if (labelPresentation.visible) {
      drawText(
        labelPresentation.text,
        point.x,
        point.y +
          radiusY +
          15,
        9,
        labelPresentation.color,
        "center",
        true,
      );
    }
  }

  /**
   * Softens a visual ring-pattern switch without delaying the authoritative
   * cover label or any underlying detection state.
   */
  function coverGroundRingHandoffPresentation(
    obstacle,
    ringRole,
    eligible,
    ownsCoverGroundCue,
  ) {
    if (!eligible || !ownsCoverGroundCue) {
      return {
        previousRole: null,
        progress: 1,
        durationSeconds: 0,
        mode: "inactive",
      };
    }
    if (
      coverGroundRingHandoff.ownerId !==
      obstacle.id
    ) {
      coverGroundRingHandoff.ownerId =
        obstacle.id;
      coverGroundRingHandoff.currentRole =
        ringRole;
      coverGroundRingHandoff.previousRole =
        null;
      coverGroundRingHandoff.changedAt =
        state.time;
    } else if (
      coverGroundRingHandoff.currentRole !==
      ringRole
    ) {
      coverGroundRingHandoff.previousRole =
        coverGroundRingHandoff.currentRole;
      coverGroundRingHandoff.currentRole =
        ringRole;
      coverGroundRingHandoff.changedAt =
        state.time;
    }
    const progress = state.reducedMotion
      ? 1
      : smoothstep(
          clamp(
            (state.time -
              coverGroundRingHandoff.changedAt) /
              COVER_GROUND_RING_HANDOFF_SECONDS,
            0,
            1,
          ),
        );
    if (progress >= 1) {
      coverGroundRingHandoff.previousRole =
        null;
    }
    return {
      previousRole:
        coverGroundRingHandoff.previousRole,
      progress,
      durationSeconds:
        state.reducedMotion
          ? 0
          : COVER_GROUND_RING_HANDOFF_SECONDS,
      mode: state.reducedMotion
        ? "instant_reduced_motion"
        : progress < 1
          ? "authoritative_crossfade"
          : "settled",
    };
  }

  /**
   * Distinguishes socket occupancy from authoritative sightline concealment
   * and lets the optional local label yield to a bottom interaction rail.
   * The socket art and actual cover behavior remain present throughout.
   */
  function coverGroundLabelPresentation(
    obstacle,
    socketOccupied,
    closeToCover,
    ownsCoverGroundCue,
    collisionOwnsGroundCue,
    point = null,
  ) {
    const environment =
      state.hole.environment;
    const coverBlockerIds =
      obstacle.blockerIds || [obstacle.id];
    const blockerMatches = Boolean(
      environment?.blocker &&
      coverBlockerIds.includes(
        environment.blocker,
      ),
    );
    const concealmentActive = Boolean(
      socketOccupied &&
      environment?.hardCover &&
      blockerMatches,
    );
    const text = concealmentActive
      ? "CONCEALED"
      : socketOccupied
        ? "AT COVER"
        : "COVER";
    const interactionOwner =
      interactionRejectionOwnsBottomRail()
        ? "interaction_rejection"
        : fieldInteractionPromptOwnsBottomRail()
          ? "interaction_action"
          : null;
    const eligible = Boolean(
      closeToCover &&
      ownsCoverGroundCue,
    );
    const screenVisible = Boolean(
      point?.visible &&
      point.x >=
        FIELD_MARKER_SAFE_GUTTER + 36 &&
      point.x <=
        COURSE_MAP_X -
          FIELD_MARKER_SAFE_GUTTER -
          36,
    );
    const deferredBy =
      collisionOwnsGroundCue
        ? "collision_contact"
        : interactionOwner || (gameplayReadability().compact ? "focused_hud" : null) ||
          (!screenVisible
            ? "offscreen"
            : null);
    const ringRole = concealmentActive
      ? "authoritative_concealment"
      : socketOccupied
        ? "socket_occupancy"
        : "cover_approach";
    const ringHandoff =
      coverGroundRingHandoffPresentation(
        obstacle,
        ringRole,
        eligible,
        ownsCoverGroundCue,
      );
    const ringEmphasis =
      collisionOwnsGroundCue
        ? 0
        : interactionOwner
          ? 0.44
          : 1;
    return {
      text,
      color: concealmentActive
        ? "#9be1bd"
        : socketOccupied
          ? "#b8d3a5"
          : "#c2ce9b",
      role: concealmentActive
        ? "authoritative_concealment"
        : socketOccupied
          ? "socket_occupancy"
          : "cover_approach",
      ringRole,
      ringPattern: concealmentActive
        ? "solid"
        : socketOccupied
          ? "segmented"
          : "dotted",
      coverBlockerIds,
      authoritativeBlockerId:
        environment?.blocker || null,
      blockerMatches,
      ringHandoff,
      ringEmphasis,
      ringHierarchy:
        collisionOwnsGroundCue
          ? "deferred_to_collision"
          : interactionOwner
            ? "subordinate_to_interaction"
            : "primary_cover_geometry",
      socketOccupied,
      concealmentActive,
      screenVisible,
      eligible,
      visible:
        eligible && !deferredBy,
      deferredBy:
        eligible ? deferredBy : null,
    };
  }

  function drawHedgePlane(image, cell, start, end, heightMeters) {
    const texture = cachedAtlasCell(image,cell);
    // Narrow perspective strips keep authored foliage while fixing its world
    // orientation. An arch opening must never swivel toward the camera.
    const strips = 20;
    for (let i=0;i<strips;i++) {
      const a=i/strips,b=(i+1)/strips;
      const p=worldToScreen(lerp(start.x,end.x,a),lerp(start.y,end.y,a));
      const q=worldToScreen(lerp(start.x,end.x,b),lerp(start.y,end.y,b));
      if(p.forwardDistance<.5 || q.forwardDistance<.5 || Math.max(p.x,q.x)<-4 || Math.min(p.x,q.x)>WIDTH+4)continue;
      const sw=texture.width/strips, height=heightMeters*(p.pixelsPerMeter+q.pixelsPerMeter)*.5;
      if(Math.abs(q.x-p.x)<.05)continue;
      env.ctx.save();env.ctx.transform((q.x-p.x)/sw,(q.y-p.y)/sw,0,height/texture.height,p.x,p.y-height);
      env.ctx.drawImage(texture,i*sw,0,sw,texture.height,0,0,sw+.08,texture.height);env.ctx.restore();
    }
  }

  function drawOrientedHedgeArch(obstacle, cell) {
    const side = state.player.y<obstacle.y ? -1 : 1;
    const edge = state.player.x<obstacle.x ? -1 : 1;
    const height = cell.heightMeters*obstacle.scale;
    const endX=obstacle.x+edge*56;
    const sideCell={...cell,x:cell.x+80,width:300};
    env.ctx.save();
    // End caps give the collision wings visible thickness from lateral views.
    drawHedgePlane(hedgeTunnelArt,sideCell,{x:endX,y:obstacle.y-7},{x:endX,y:obstacle.y+7},height);
    drawHedgePlane(hedgeTunnelArt,cell,{x:obstacle.x-56,y:obstacle.y+side*7},{x:obstacle.x+56,y:obstacle.y+side*7},height);
    env.ctx.restore();
  }

  function drawCourseObstacle(obstacle) {
    if (obstacle.draw === false) {
      return;
    }
    const dedicatedArt =
      dedicatedObstacleImage(
        obstacle.asset,
      );
    const obstacleArt =
      (obstacle.asset === "service-cart" ? cartDirectionalArt : dedicatedArt) ||
      (obstacle.kit === "expanded"
        ? expandedCourseArt
        : courseObstacleArt);
    if (!obstacleArt.complete || obstacleArt.naturalWidth === 0) {
      return;
    }
    if (obstacle.asset === "hedge-tunnel") {
      const wings=COURSE_OBSTACLES.filter(o=>o.tunnelWing && Math.abs(o.y-obstacle.y)<1);
      wings.sort((a,b)=>worldToScreen(b.x,b.y).forwardDistance-worldToScreen(a.x,a.y).forwardDistance);
      for(const wing of wings) drawSolidCover(wing,2.3);
      return;
    }
    if (obstacle.asset === "hedge-hide" || obstacle.asset === "stone-cover") {drawSolidCover(obstacle,obstacle.asset==="stone-cover"?2.05:2.2);return;}
    const point = worldToScreen(
      obstacle.x,
      obstacle.y,
    );
    if (!point.visible || point.x < -420 || point.x > WIDTH + 420) {
      return;
    }
    const cell = obstacle.asset === "service-cart" ? cartDirectionalCell(obstacle) : courseObstacleCell(
      obstacle,
      dedicatedArt,
    );
    if (!cell) {
      return;
    }
    const metrics =
      courseObstacleVisualMetrics(
        obstacle,
        point,
        cell,
        dedicatedArt,
      );
    const drawWidth =
      metrics.drawWidth;
    const drawHeight =
      metrics.drawHeight;
    const sway = state.reducedMotion
      ? 0
      : Math.sin(state.time * 0.7 + obstacle.x * 0.11) * Math.min(2.5, point.scale * 2);

    env.ctx.save();
    env.ctx.globalAlpha = clamp(0.52 + point.scale * 0.48, 0.48, 1);
    drawGroundSocket(
      obstacle,
      point,
      drawWidth,
      drawHeight,
    );
    drawCachedAtlasCell(
      obstacleArt,
      cell,
      point.x - drawWidth * 0.5 + sway,
      point.y - drawHeight,
      drawWidth,
      drawHeight,
    );
    drawFieldLandmark(obstacle, point, drawWidth, drawHeight);
    if (obstacle.lightRadius) {
      const power =
        floodlightPowerAt(
          obstacle,
          COURSE_OBSTACLE_INDEX.get(
            obstacle,
          ),
        );
      const flicker =
        state.reducedMotion
          ? 0.16 * power
          : (0.12 +
              hash(Math.floor(state.time * 9) + obstacle.y) * 0.12) *
            power;
      const glow = env.ctx.createRadialGradient(
        point.x + sway,
        point.y - drawHeight * 0.84,
        2,
        point.x + sway,
        point.y - drawHeight * 0.84,
        Math.max(24, drawHeight * 0.38),
      );
      glow.addColorStop(0, `rgba(255,188,78,${flicker + 0.16})`);
      glow.addColorStop(0.34, `rgba(214,127,43,${flicker})`);
      glow.addColorStop(1, "rgba(214,127,43,0)");
      env.ctx.fillStyle = glow;
      env.ctx.fillRect(
        point.x - drawWidth,
        point.y - drawHeight * 1.25,
        drawWidth * 2,
        drawHeight * 0.8,
      );
    }
    env.ctx.restore();
  }

  function drawMaintenanceShed() {
    if (
      !maintenanceShedArt.complete ||
      maintenanceShedArt.naturalWidth ===
        0
    ) {
      return;
    }
    const shed =
      coverGroundCueTarget(
        "maintenance-shed",
      );
    const point = worldToScreen(
      shed.x,
      shed.y,
    );
    if (
      !point.visible ||
      point.x < -520 ||
      point.x > WIDTH + 520
    ) {
      return;
    }
    const footprint =
      projectedGroundRadius(
        shed,
        shed.radius,
      );
    let drawHeight =
      5.4 *
      point.pixelsPerMeter;
    let drawWidth =
      drawHeight *
      maintenanceShedArt
        .naturalWidth /
      maintenanceShedArt
        .naturalHeight;
    const targetWidth =
      footprint.radiusX * 1.72;
    if (drawWidth < targetWidth) {
      const ratio =
        targetWidth /
        drawWidth;
      drawWidth *= ratio;
      drawHeight *= ratio;
    }
    env.ctx.save();
    env.ctx.globalAlpha = 1;
    drawGroundSocket(
      shed,
      point,
      drawWidth,
      drawHeight,
    );
    if (shedDirectionalArt.complete && shedDirectionalArt.naturalWidth > 0) {
      const cell = SHED_DIRECTION_CELLS[directionalViewIndex(-Math.PI / 2, shed)];
      // Height stays fixed; a gable is physically narrower than the front.
      const height = drawHeight * 0.9;
      const width = height * cell.width / cell.height;
      const left = point.x - width / 2, top = point.y - height;
      drawCachedAtlasCell(shedDirectionalArt, cell, left, top, width, height);
    } else {
      env.ctx.drawImage(drawableImage(maintenanceShedArt), point.x - drawWidth * 0.5, point.y - drawHeight, drawWidth, drawHeight);
    }
    env.ctx.restore();
    drawCourseMechanicFixture(
      SHED_FILING_TERMINAL,
      2,
      {
        scale: 0.82,
        active:
          worldDistance(
            state.player,
            SHED_EXIT,
          ) < 34,
        accent: "224,184,83",
        maxHeight: 118,
      },
    );
  }

  /** Draws the authored gate that physically owns the exact south course boundary. */
  function drawSouthServiceGate() {
    const rearAmount =
      lookBackView().worldRearAmount;
    if (
      rearAmount < 0.5 ||
      !southServiceGateArt.complete ||
      southServiceGateArt.naturalWidth ===
        0
    ) {
      return;
    }
    const point = worldToScreen(
      SOUTH_SERVICE_GATE.x,
      SOUTH_SERVICE_GATE.y,
    );
    if (
      !point.visible ||
      point.x < -420 ||
      point.x > WIDTH + 420
    ) {
      return;
    }
    const reveal = smoothstep(
      clamp(
        (rearAmount - 0.5) / 0.42,
        0,
        1,
      ),
    );
    const drawHeight = clamp(
      SOUTH_SERVICE_GATE_SOURCE
        .heightMeters *
        point.pixelsPerMeter,
      34,
      238,
    );
    const drawWidth =
      drawHeight *
      SOUTH_SERVICE_GATE_SOURCE.width /
      SOUTH_SERVICE_GATE_SOURCE.height;
    const lampPulse =
      state.reducedMotion
        ? 0.64
        : 0.58 +
          Math.sin(
            state.hole.elapsed * 3.1,
          ) *
            0.08;
    const impactTimer =
      state.hole.southGateImpactTimer;
    const impactProgress = clamp(
      1 - impactTimer / 0.72,
      0,
      1,
    );
    const impactEnvelope =
      impactTimer > 0
        ? 1 - smoothstep(
            impactProgress,
          )
        : 0;
    const impactShake =
      impactTimer > 0 &&
      !state.reducedMotion
        ? Math.sin(
            impactProgress * 34,
          ) *
          impactEnvelope *
          5.5
        : 0;
    const gateX =
      point.x + impactShake;
    env.ctx.save();
    env.ctx.globalAlpha = reveal;
    env.ctx.fillStyle =
      "rgba(0,2,2,0.58)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      gateX,
      point.y + 2,
      drawWidth * 0.42,
      Math.max(3, drawHeight * 0.045),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    drawCachedAtlasCell(
      southServiceGateArt,
      SOUTH_SERVICE_GATE_SOURCE,
      gateX - drawWidth * 0.5,
      point.y - drawHeight,
      drawWidth,
      drawHeight,
    );
    env.ctx.globalCompositeOperation =
      "screen";
    for (
      let side = -1;
      side <= 1;
      side += 2
    ) {
      const lampX =
        gateX +
        side * drawWidth * 0.365;
      const lampY =
        point.y -
        drawHeight * 0.91;
      const glow =
        env.ctx.createRadialGradient(
          lampX,
          lampY,
          0,
          lampX,
          lampY,
          drawHeight * 0.22,
        );
      glow.addColorStop(
        0,
        `rgba(245,173,75,${lampPulse * 0.42})`,
      );
      glow.addColorStop(
        1,
        "rgba(245,173,75,0)",
      );
      env.ctx.fillStyle = glow;
      env.ctx.fillRect(
        lampX - drawHeight * 0.22,
        lampY - drawHeight * 0.22,
        drawHeight * 0.44,
        drawHeight * 0.44,
      );
    }
    if (impactTimer > 0) {
      const lockX = gateX;
      const lockY =
        point.y -
        drawHeight * 0.36;
      const lockGlow =
        env.ctx.createRadialGradient(
          lockX,
          lockY,
          0,
          lockX,
          lockY,
          drawHeight * 0.24,
        );
      lockGlow.addColorStop(
        0,
        `rgba(255,205,116,${impactEnvelope * 0.72})`,
      );
      lockGlow.addColorStop(
        1,
        "rgba(255,205,116,0)",
      );
      env.ctx.fillStyle = lockGlow;
      env.ctx.fillRect(
        lockX - drawHeight * 0.24,
        lockY - drawHeight * 0.24,
        drawHeight * 0.48,
        drawHeight * 0.48,
      );
      env.ctx.strokeStyle =
        `rgba(240,173,79,${impactEnvelope * 0.72})`;
      env.ctx.lineWidth = 1.4;
      for (
        let waveIndex = 0;
        waveIndex < 2;
        waveIndex += 1
      ) {
        const wave =
          impactProgress +
          waveIndex * 0.2;
        env.ctx.beginPath();
        env.ctx.ellipse(
          lockX,
          lockY,
          drawWidth *
            (0.08 + wave * 0.16),
          drawHeight *
            (0.04 + wave * 0.08),
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
      }
    }
    env.ctx.globalCompositeOperation =
      "source-over";
    const collisionOwnsIdentity =
      state.hole.blockedObstacle ===
        "south-course-edge" &&
      (
        collisionContactActivelyRefreshed() ||
        collisionReleaseEchoActive()
      );
    if (!collisionOwnsIdentity) {
      const labelWidth = clamp(
        drawWidth * 0.62,
        174,
        244,
      );
      const labelY =
        point.y - drawHeight - 20;
      env.ctx.globalAlpha =
        reveal * 0.78;
      env.ctx.fillStyle =
        "rgba(2,7,5,0.9)";
      env.ctx.fillRect(
        gateX - labelWidth * 0.5,
        labelY - 14,
        labelWidth,
        28,
      );
      strokeRect(
        gateX - labelWidth * 0.5,
        labelY - 14,
        labelWidth,
        28,
        "#7ba88c",
        1.5,
      );
      drawText(
        "SOUTH SERVICE GATE  //  LOCKED",
        gateX,
        labelY + 4,
        10,
        "#c8e2ce",
        "center",
        true,
      );
    }
    env.ctx.restore();
  }

  function drawDeadGreenScenery(scenery) {
    if (
      !deadGreenSceneryArt.complete ||
      deadGreenSceneryArt.naturalWidth === 0
    ) {
      return;
    }
    const point = worldToScreen(scenery.x, scenery.y);
    if (!point.visible || point.x < -460 || point.x > WIDTH + 460) {
      return;
    }
    const cell = DEAD_GREEN_SCENERY_CELLS[scenery.type];
    if (!cell) {
      return;
    }
    const drawHeight =
      cell.heightMeters *
      scenery.scale *
      point.pixelsPerMeter;
    const drawWidth =
      drawHeight *
      cell.width /
      cell.height;
    const wind =
      state.reducedMotion
        ? 0
        : Math.sin(
            state.time * 0.82 +
            scenery.x * 0.08 +
            scenery.y * 0.03,
          ) *
          Math.min(
            scenery.type === 1 ? 3.8 : 1.8,
            point.scale * 2.4,
          );
    env.ctx.save();
    env.ctx.globalAlpha = clamp(
      0.58 + point.scale * 0.5,
      0.52,
      1,
    );
    env.ctx.fillStyle =
      `rgba(12,3,1,${clamp(point.scale * 0.3, 0.08, 0.34)})`;
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y - 1,
      drawWidth * 0.3,
      Math.max(2, drawHeight * 0.035),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    drawCachedAtlasCell(
      deadGreenSceneryArt,
      cell,
      point.x - drawWidth * 0.5 + wind,
      point.y - drawHeight,
      drawWidth,
      drawHeight,
    );
    if (scenery.type === 2) {
      const pulse =
        state.reducedMotion
          ? 0.46
          : 0.36 + Math.sin(state.time * 4.1) * 0.12;
      env.ctx.strokeStyle = `rgba(127,190,196,${pulse})`;
      env.ctx.lineWidth = Math.max(1, point.scale);
      env.ctx.beginPath();
      env.ctx.arc(
        point.x,
        point.y - drawHeight * 0.55,
        Math.max(4, drawWidth * 0.12),
        Math.PI * 1.08,
        Math.PI * 1.92,
      );
      env.ctx.stroke();
    }
    env.ctx.restore();
  }

  function drawDrainExit() {
    const point = worldToScreen(DRAIN_EXIT.x, DRAIN_EXIT.y);
    if (!point.visible || point.x < -340 || point.x > WIDTH + 340) {
      return;
    }
    const drawHeight = DRAIN_SOURCE.heightMeters * point.pixelsPerMeter;
    const drawWidth = drawHeight * DRAIN_SOURCE.width / DRAIN_SOURCE.height;
    const unlocked = state.hole.drainUnlocked;
    const pulse = state.reducedMotion ? 0.75 : 0.68 + Math.sin(state.time * 3.4) * 0.15;

    env.ctx.save();
    env.ctx.translate(point.x, point.y);
    env.ctx.fillStyle = "rgba(0,3,2,0.48)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      0,
      2,
      Math.max(10, drawWidth * 0.43),
      Math.max(4, drawHeight * 0.05),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    if (unlocked) {
      env.ctx.shadowColor = `rgba(108,201,175,${pulse})`;
      env.ctx.shadowBlur = Math.max(12, drawHeight * 0.12);
    }
    if (drainArt.complete && drainArt.naturalWidth > 0) {
      env.ctx.drawImage(
        drawableImage(drainArt),
        DRAIN_SOURCE.x,
        DRAIN_SOURCE.y,
        DRAIN_SOURCE.width,
        DRAIN_SOURCE.height,
        -drawWidth * 0.5,
        -drawHeight,
        drawWidth,
        drawHeight,
      );
    }
    env.ctx.restore();

    if (unlocked) {
      env.ctx.save();
      env.ctx.globalAlpha = pulse;
      env.ctx.strokeStyle = "#7bc8ad";
      env.ctx.lineWidth = Math.max(1, point.scale * 2);
      env.ctx.beginPath();
      env.ctx.ellipse(
        point.x,
        point.y - drawHeight * 0.47,
        drawWidth * 0.17,
        drawHeight * 0.21,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.restore();
    }
    drawCourseMechanicFixture(
      DRAIN_RELEASE_CONTROL,
      3,
      {
        scale: 0.92,
        active:
          unlocked ||
          worldDistance(
            state.player,
            DRAIN_EXIT,
          ) < 34,
        accent: "108,201,175",
        maxHeight: 96,
      },
    );
  }

  function drawSprintReviewGate(
    review,
    reviewIndex,
  ) {
    const point =
      worldToScreen(
        review.x,
        review.y,
      );
    if (
      !point.visible ||
      point.x < -220 ||
      point.x > WIDTH + 220
    ) {
      return;
    }
    const cleared =
      sprintReviewCleared(
        review,
      );
    const distance =
      worldDistance(
        state.player,
        review,
      );
    const pulse =
      state.reducedMotion
        ? 0.72
        : 0.66 +
          Math.sin(
            state.hole.elapsed *
              4.2 +
              reviewIndex *
                1.7,
          ) *
            0.16;
    const radiusX = clamp(
      review.radius *
        COURSE_CAMERA
          .worldUnitMeters *
        point.pixelsPerMeter,
      18,
      270,
    );
    const radiusY =
      Math.max(
        4,
        radiusX * 0.12,
      );
    env.ctx.save();
    env.ctx.globalAlpha =
      cleared
        ? 0.24
        : clamp(
            0.38 +
              point.scale *
                0.52,
            0.42,
            0.96,
          );
    env.ctx.fillStyle =
      cleared
        ? "rgba(87,118,77,0.14)"
        : `rgba(219,167,62,${
            0.1 +
            pulse * 0.08
          })`;
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y,
      radiusX,
      radiusY,
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    env.ctx.strokeStyle =
      cleared
        ? "#718a68"
        : "#e3b44e";
    env.ctx.lineWidth =
      cleared ? 1 : 2;
    env.ctx.setLineDash(
      cleared
        ? [4, 5]
        : [8, 5],
    );
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y,
      radiusX,
      radiusY,
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();
    env.ctx.setLineDash([]);

    const hasMechanicArt =
      courseMechanicsArt.complete &&
      courseMechanicsArt.naturalWidth > 0;
    const reviewFixtureCell =
      COURSE_MECHANIC_CELLS[1];
    const signHeight = hasMechanicArt
      ? clamp(
          point.pixelsPerMeter *
            reviewFixtureCell.heightMeters,
          24,
          126,
        )
      : clamp(
          point.pixelsPerMeter * 1.55,
          18,
          96,
        );
    const signWidth = hasMechanicArt
      ? signHeight *
        reviewFixtureCell.width /
        reviewFixtureCell.height
      : signHeight * 1.08;
    env.ctx.fillStyle =
      "rgba(1,4,2,0.48)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y + 1,
      signWidth * 0.34,
      Math.max(
        1,
        signHeight * 0.04,
      ),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    if (hasMechanicArt) {
      if (!cleared) {
        env.ctx.shadowColor =
          `rgba(227,180,78,${pulse})`;
        env.ctx.shadowBlur = Math.max(
          8,
          signHeight * 0.08,
        );
      }
      drawCachedAtlasCell(
        courseMechanicsArt,
        reviewFixtureCell,
        point.x - signWidth * 0.5,
        point.y - signHeight,
        signWidth,
        signHeight,
      );
      env.ctx.shadowBlur = 0;
    } else if (
      signageAtlasArt.complete &&
      signageAtlasArt.naturalWidth > 0
    ) {
      drawCachedAtlasCell(
        signageAtlasArt,
        SIGNAGE_ATLAS_CELLS[
          1 +
            (reviewIndex % 3)
        ],
        point.x -
          signWidth * 0.5,
        point.y -
          signHeight,
        signWidth,
        signHeight,
      );
    } else {
      env.ctx.fillStyle =
        "#28371f";
      env.ctx.fillRect(
        point.x -
          signWidth * 0.35,
        point.y -
          signHeight * 0.76,
        signWidth * 0.7,
        signHeight * 0.38,
      );
      env.ctx.fillStyle =
        "#6e6541";
      env.ctx.fillRect(
        point.x - 2,
        point.y -
          signHeight * 0.4,
        4,
        signHeight * 0.4,
      );
    }
    if (
      point.forwardDistance <
        98 &&
      signHeight > 24
    ) {
      const labelY =
        point.y -
        signHeight -
        12;
      const labelWidth = 174;
      env.ctx.globalAlpha =
        cleared ? 0.54 : 0.94;
      env.ctx.fillStyle =
        "rgba(3,8,4,0.88)";
      env.ctx.fillRect(
        point.x -
          labelWidth * 0.5,
        labelY - 15,
        labelWidth,
        31,
      );
      strokeRect(
        point.x -
          labelWidth * 0.5,
        labelY - 15,
        labelWidth,
        31,
        cleared
          ? "#718a68"
          : "#d8a743",
        1.5,
      );
      drawText(
        cleared
          ? `${review.code} // ACCEPTED`
          : distance < review.radius
            ? `${review.code} // USE TO ACCEPT`
            : `${review.code} // OPTIONAL ${Math.ceil(distance)}m`,
        point.x,
        labelY + 4,
        10,
        cleared
          ? "#9eb195"
          : "#f1d17a",
        "center",
        true,
      );
    }
    env.ctx.restore();
  }

  function drawCourseClutter(
    clutter,
  ) {
    if (decorativeClutterInApproach(clutter)) return;
    if (
      !courseClutterArt.complete ||
      courseClutterArt
        .naturalWidth === 0
    ) {
      return;
    }
    const point =
      worldToScreen(
        clutter.x,
        clutter.y,
      );
    if (
      !point.visible ||
      point.x < -220 ||
      point.x > WIDTH + 220
    ) {
      return;
    }
    const cell =
      COURSE_CLUTTER_CELLS[
        clutter.type
      ];
    if (!cell) {
      return;
    }
    const drawHeight = clamp(
      cell.heightMeters *
        clutter.scale *
        point.pixelsPerMeter,
      8,
      86,
    );
    const drawWidth =
      drawHeight *
      cell.width /
      cell.height;
    const dewPulse =
      state.reducedMotion
        ? 0.46
        : 0.4 +
          Math.sin(
            state.hole.elapsed *
              0.82 +
              clutter.x * 0.11,
          ) *
            0.08;
    env.ctx.save();
    env.ctx.globalAlpha = clamp(
      0.38 +
        point.scale * 0.52,
      0.42,
      0.96,
    );
    env.ctx.fillStyle =
      "rgba(1,4,2,0.5)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y + 1,
      drawWidth * 0.43,
      Math.max(
        1,
        drawHeight * 0.055,
      ),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    drawCachedAtlasCell(
      courseClutterArt,
      cell,
      point.x -
        drawWidth * 0.5,
      point.y -
        drawHeight,
      drawWidth,
      drawHeight,
    );
    if (
      (
        clutter.type === 0 ||
        clutter.type === 3
      ) &&
      drawHeight > 18
    ) {
      env.ctx.globalCompositeOperation =
        "screen";
      env.ctx.fillStyle =
        `rgba(177,220,211,${
          dewPulse * 0.34
        })`;
      env.ctx.fillRect(
        Math.round(
          point.x -
            drawWidth * 0.18,
        ),
        Math.round(
          point.y -
            drawHeight * 0.72,
        ),
        Math.max(
          1,
          Math.round(
            point.scale * 1.4,
          ),
        ),
        Math.max(
          1,
          Math.round(
            point.scale * 1.4,
          ),
        ),
      );
    }
    env.ctx.restore();
  }

  function drawNoiseHazard(
    hazard,
    hazardIndex,
  ) {
    if (
      !courseClutterArt.complete ||
      courseClutterArt
        .naturalWidth === 0
    ) {
      return;
    }
    const point =
      worldToScreen(
        hazard.x,
        hazard.y,
      );
    if (
      !point.visible ||
      point.x < -220 ||
      point.x > WIDTH + 220
    ) {
      return;
    }
    const cell =
      COURSE_CLUTTER_CELLS[
        hazard.type
      ];
    const hazardState =
      noiseHazardState(
        hazard,
      );
    if (
      !cell ||
      !hazardState
    ) {
      return;
    }
    const distance =
      worldDistance(
        state.player,
        hazard,
      );
    const drawHeight = clamp(
      cell.heightMeters *
        hazard.scale *
        point.pixelsPerMeter *
        1.16,
      12,
      98,
    );
    const drawWidth =
      drawHeight *
      cell.width /
      cell.height;
    const triggeredAge =
      hazardState.triggeredAt ===
        null
        ? 0
        : Math.max(
            0,
            state.hole.elapsed -
              hazardState.triggeredAt,
          );
    const scatterAmount =
      hazardState.triggered
        ? state.reducedMotion
          ? 1
          : smoothstep(
              clamp(
                triggeredAge / 0.48,
                0,
                1,
              ),
            )
        : 0;
    const scatterDirection =
      hash(
        hazardIndex * 47 + 9,
      ) < 0.5
        ? -1
        : 1;
    const offsetX =
      scatterDirection *
      drawWidth *
      0.08 *
      scatterAmount;
    const rotation =
      scatterDirection *
      0.075 *
      scatterAmount;
    env.ctx.save();
    env.ctx.globalAlpha =
      hazardState.triggered
        ? 0.66
        : clamp(
            0.64 +
              point.scale * 0.3,
            0.68,
            0.98,
          );
    env.ctx.fillStyle =
      hazardState.triggered
        ? "rgba(1,3,2,0.35)"
        : "rgba(1,3,2,0.62)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x + offsetX,
      point.y + 1,
      drawWidth * 0.46,
      Math.max(
        1,
        drawHeight * 0.07,
      ),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    env.ctx.translate(
      point.x + offsetX,
      point.y,
    );
    env.ctx.rotate(rotation);
    drawCachedAtlasCell(
      courseClutterArt,
      cell,
      -drawWidth * 0.5,
      -drawHeight,
      drawWidth,
      drawHeight,
    );
    env.ctx.restore();
    if (
      hazardState.triggered ||
      distance > 38
    ) {
      return;
    }
    const warningAlpha = clamp(
      1 - distance / 48,
      0.18,
      0.76,
    );
    const pulse =
      state.reducedMotion
        ? 0.5
        : 0.5 +
          Math.sin(
            state.hole.elapsed *
              3.2 +
              hazardIndex,
          ) *
            0.12;
    env.ctx.save();
    env.ctx.strokeStyle =
      `rgba(231,174,70,${warningAlpha * pulse})`;
    env.ctx.lineWidth = Math.max(
      1,
      1.5 * point.scale,
    );
    env.ctx.setLineDash([
      5 * point.scale,
      5 * point.scale,
    ]);
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y + 1,
      drawWidth * 0.55,
      Math.max(
        3,
        drawHeight * 0.1,
      ),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();
    env.ctx.setLineDash([]);
    env.ctx.globalCompositeOperation =
      "screen";
    env.ctx.fillStyle =
      `rgba(232,222,165,${warningAlpha * 0.74})`;
    env.ctx.fillRect(
      Math.round(
        point.x -
          drawWidth * 0.18,
      ),
      Math.round(
        point.y -
          drawHeight * 0.7,
      ),
      Math.max(
        2,
        Math.round(
          point.scale * 1.6,
        ),
      ),
      Math.max(
        2,
        Math.round(
          point.scale * 1.6,
        ),
      ),
    );
    env.ctx.restore();
    const nearest =
      nearestNoiseHazard();
    const contextCue =
      worldContextCueState();
    if (
      distance > 29 ||
      nearest.hazard !== hazard ||
      contextCue.kind !== "noise" ||
      contextCue.id !== hazard.id
    ) {
      return;
    }
    let labelX = clamp(
      point.x,
      520,
      WIDTH - 360,
    );
    const subtitleLaneBusy =
      (
        state.subtitles &&
        state.hole.joeBark &&
        state.hole.joeBarkTimer > 0
      ) ||
      (
        state.threatCaptions &&
        state.hole.captions?.length > 0
      );
    const displacedForOccupiedLane =
      distance <= 8 &&
      (
        subtitleLaneBusy ||
        state.hole.blindsideTransfer
    );
    if (displacedForOccupiedLane) {
      const blindsidePrimary =
        state.hole.blindsideTransfer
          ?.destinations?.[0];
      const blindsidePoint =
        blindsidePrimary
          ? worldToScreen(
              blindsidePrimary.x,
              blindsidePrimary.y,
            )
          : null;
      const displacementSide =
        blindsidePoint
          ? blindsidePoint.x >=
            WIDTH * 0.5
            ? -1
            : 1
          : point.x < WIDTH * 0.5
            ? -1
            : 1;
      labelX = clamp(
        point.x +
          displacementSide * 184,
        104,
        COURSE_MAP_X - 98,
      );
    }
    const labelY =
      point.y <
        HEIGHT * 0.62
        ? point.y + 34
        : point.y -
          drawHeight -
          30;
    env.ctx.save();
    env.ctx.globalAlpha = clamp(
      0.76 +
        warningAlpha * 0.24,
      0,
      1,
    );
    if (displacedForOccupiedLane) {
      env.ctx.strokeStyle =
        "rgba(217,168,70,0.68)";
      env.ctx.lineWidth = 1.5;
      env.ctx.beginPath();
      env.ctx.moveTo(
        labelX +
          (point.x > labelX
            ? 86
            : -86),
        labelY + 2,
      );
      env.ctx.lineTo(
        point.x,
        point.y -
          drawHeight * 0.32,
      );
      env.ctx.stroke();
    }
    env.ctx.fillStyle =
      "rgba(4,8,5,0.9)";
    env.ctx.fillRect(
      labelX - 86,
      labelY - 16,
      172,
      36,
    );
    strokeRect(
      labelX - 86,
      labelY - 16,
      172,
      36,
      "#d9a846",
      1.5,
    );
    drawText(
      hazard.label,
      labelX,
      labelY - 2,
      9,
      "#f0d58a",
      "center",
      true,
    );
    const locomotion =
      courseLocomotionState();
    const hazardGuidance =
      locomotion.sprinting
        ? "FULL ALERT"
        : state.hole.crouched ||
            state.hole.focus
          ? "MUFFLED CROSSING"
          : "WALK WIDE";
    drawText(
      `${hazardGuidance} // ${Math.ceil(
        distance,
      )}m`,
      labelX,
      labelY + 12,
      9,
      "#b8c9a4",
      "center",
      true,
    );
    env.ctx.restore();
  }

  function drawCourseVerge(
    verge,
    vergeIndex,
  ) {
    if (
      !courseVergeArt.complete ||
      courseVergeArt
        .naturalWidth === 0
    ) {
      return;
    }
    const point =
      worldToScreen(
        verge.x,
        verge.y,
      );
    if (
      !point.visible ||
      point.x < -190 ||
      point.x > WIDTH + 190
    ) {
      return;
    }
    const cell =
      COURSE_VERGE_CELLS[
        verge.type
      ];
    if (!cell) {
      return;
    }
    const drawHeight = clamp(
      cell.heightMeters *
        verge.scale *
        point.pixelsPerMeter,
      11,
      124,
    );
    const drawWidth =
      drawHeight *
      cell.width /
      cell.height;
    const quality =
      effectQualityScale();
    const playerDistance =
      worldDistance(
        state.player,
        verge,
      );
    const joeDistance =
      worldDistance(
        state.hole.joe,
        verge,
      );
    const playerResponse =
      clamp(
        1 -
          playerDistance / 19,
        0,
        1,
      ) *
      clamp(
        0.18 +
          state.hole
            .panicMomentum *
            1.18,
        0,
        1,
      );
    const mowerResponse =
      clamp(
        1 -
          joeDistance / 21,
        0,
        1,
      ) *
      clamp(
        0.24 +
          state.hole.joe
            .effectSpeed /
            24,
        0,
        1,
      );
    const ambientSway =
      state.reducedMotion
        ? 0
        : Math.sin(
            state.hole.elapsed *
              (
                0.58 +
                hash(
                  vergeIndex * 31 +
                    7,
                ) * 0.24
              ) +
              vergeIndex * 1.73,
          ) *
          Math.min(
            1.9,
            drawHeight * 0.018,
          );
    const weatherSway =
      crosswindStrength() *
      state.hole.crosswind.direction *
      Math.min(
        state.reducedMotion
          ? 2.4
          : 6.4,
        drawHeight * 0.045,
      );
    const proximitySway =
      state.reducedMotion
        ? 0
        : Math.sign(
            verge.x -
              (
                playerResponse >=
                mowerResponse
                  ? state.player.x
                  : state.hole.joe.x
              ) ||
              1,
          ) *
          (
            playerResponse * 4.4 +
            mowerResponse * 6.2
          );
    const sway = clamp(
      ambientSway +
        proximitySway +
        weatherSway,
      -7.2,
      7.2,
    );
    env.ctx.save();
    env.ctx.globalAlpha = clamp(
      0.52 +
        point.scale * 0.42,
      0.54,
      0.96,
    );
    env.ctx.fillStyle =
      verge.type === 5
        ? "rgba(18,7,4,0.48)"
        : "rgba(1,7,4,0.56)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y + 1,
      drawWidth * 0.4,
      Math.max(
        1,
        drawHeight * 0.045,
      ),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    env.ctx.translate(
      point.x,
      point.y,
    );
    env.ctx.transform(
      1,
      0,
      -sway / drawHeight,
      1,
      0,
      0,
    );
    drawCachedAtlasCell(
      courseVergeArt,
      cell,
      -drawWidth * 0.5,
      -drawHeight,
      drawWidth,
      drawHeight,
    );
    if (
      quality >= 0.55 &&
      verge.type !== 5 &&
      drawHeight >= 24
    ) {
      const glintCount =
        quality >= 0.85
          ? 2
          : 1;
      env.ctx.globalCompositeOperation =
        "screen";
      for (
        let glint = 0;
        glint < glintCount;
        glint += 1
      ) {
        const seed =
          vergeIndex * 53 +
          glint * 29;
        const pulse =
          state.reducedMotion
            ? 0.34
            : 0.24 +
              Math.max(
                0,
                Math.sin(
                  state.hole.elapsed *
                    1.35 +
                    seed,
                ),
              ) * 0.42 +
              Math.max(
                playerResponse,
                mowerResponse,
              ) *
                0.18;
        const glintX =
          (
            hash(seed + 5) -
            0.5
          ) *
          drawWidth * 0.54;
        const glintY =
          -drawHeight *
          (
            0.34 +
            hash(seed + 11) *
              0.4
          );
        env.ctx.fillStyle =
          `rgba(190,229,216,${pulse})`;
        const glintSize =
          Math.max(
            1,
            Math.round(
              point.scale * 1.15,
            ),
          );
        env.ctx.fillRect(
          Math.round(glintX),
          Math.round(glintY),
          glintSize,
          glintSize,
        );
      }
    }
    env.ctx.restore();
  }

  function decorativeClutterInApproach(item) {
    if (!state.clearScenery || !item) return false;
    const targets = [...NIGHT_ORDER_ACTIONS, SHED_EXIT, DRAIN_EXIT, activeKeyPoint(), activeSprinklerPoint()];
    if (targets.some(target => worldDistance(item, target) < (target.radius || 12) + 8)) return true;
    const p = cameraRelativePoint(item, lookBackView().angle);
    return p.y > 0 && p.y < 22 && Math.abs(p.x * 0.72) < 8;
  }

  function queueLayeredCourseEntity(
    kind,
    item,
    itemIndex,
    y,
  ) {
    if ((kind === 2 || kind === 7) && decorativeClutterInApproach(item)) return;
    let entity =
      layeredCourseEntities[
        env.layeredCourseEntityCount
      ];
    if (!entity) {
      entity = {
        kind: 0,
        item: null,
        itemIndex: 0,
        y: 0,
      };
      layeredCourseEntities.push(
        entity,
      );
    }
    entity.kind = kind;
    entity.item = item;
    entity.itemIndex = itemIndex;
    entity.y = y;
    env.layeredCourseEntityCount += 1;
  }

  function drawLayeredCourseEntities() {
    env.layeredCourseEntityCount = 0;
    for (let index = 0; index < COURSE_OBSTACLES.length; index += 1) {
      const obstacle = COURSE_OBSTACLES[index];
      if (obstacle.draw === false) {
        continue;
      }
      const point = worldToScreen(obstacle.x, obstacle.y);
      if (point.visible) {
        queueLayeredCourseEntity(
          0,
          obstacle,
          index,
          point.y,
        );
      }
    }
    const reviews =
      activeSprintReviews();
    for (
      let index = 0;
      index < reviews.length;
      index += 1
    ) {
      const review =
        reviews[index];
      const point =
        worldToScreen(
          review.x,
          review.y,
        );
      if (point.visible) {
        queueLayeredCourseEntity(
          1,
          review,
          index,
          point.y,
        );
      }
    }
    for (
      let index = 0;
      index <
        COURSE_CLUTTER.length;
      index += 1
    ) {
      if (
        effectQualityScale() < 0.55 &&
        index % 3 !== 0
      ) {
        continue;
      }
      const clutter =
        COURSE_CLUTTER[index];
      const point =
        worldToScreen(
          clutter.x,
          clutter.y,
        );
      if (point.visible) {
        queueLayeredCourseEntity(
          2,
          clutter,
          index,
          point.y,
        );
      }
    }
    for (
      let index = 0;
      index <
        COURSE_VERGE.length;
      index += 1
    ) {
      if (
        effectQualityScale() < 0.55 &&
        index % 4 !== 0
      ) {
        continue;
      }
      const verge =
        COURSE_VERGE[index];
      const point =
        worldToScreen(
          verge.x,
          verge.y,
        );
      if (point.visible) {
        queueLayeredCourseEntity(
          7,
          verge,
          index,
          point.y,
        );
      }
    }
    for (
      let index = 0;
      index <
        COURSE_NOISE_HAZARDS.length;
      index += 1
    ) {
      const hazard =
        COURSE_NOISE_HAZARDS[
          index
        ];
      const point =
        worldToScreen(
          hazard.x,
          hazard.y,
        );
      if (point.visible) {
        queueLayeredCourseEntity(
          8,
          hazard,
          index,
          point.y,
        );
      }
    }
    for (
      let index = 0;
      index < NIGHT_ORDER_ACTIONS.length;
      index += 1
    ) {
      const action =
        NIGHT_ORDER_ACTIONS[index];
      const point = worldToScreen(
        action.x,
        action.y,
      );
      if (point.visible) {
        queueLayeredCourseEntity(
          9,
          action,
          index,
          point.y,
        );
      }
    }
    for (let index = 0; index < DEAD_GREEN_SCENERY.length; index += 1) {
      if (
        effectQualityScale() < 0.55 &&
        index % 4 !== 0
      ) {
        continue;
      }
      const scenery = DEAD_GREEN_SCENERY[index];
      const point = worldToScreen(scenery.x, scenery.y);
      if (point.visible) {
        queueLayeredCourseEntity(
          3,
          scenery,
          index,
          point.y,
        );
      }
    }
    const joePoint = worldToScreen(state.hole.joe.x, state.hole.joe.y);
    if (joePoint.visible) {
      queueLayeredCourseEntity(
        4,
        null,
        0,
        joePoint.y,
      );
    }
    const drainPoint = worldToScreen(DRAIN_EXIT.x, DRAIN_EXIT.y);
    if (drainPoint.visible) {
      queueLayeredCourseEntity(
        5,
        null,
        0,
        drainPoint.y,
      );
    }
    const shedPoint = worldToScreen(
      SHED_EXIT.x,
      SHED_EXIT.y + 2,
    );
    if (shedPoint.visible) {
      queueLayeredCourseEntity(
        6,
        null,
        0,
        shedPoint.y,
      );
    }
    if (lookBackView().worldRearAmount >= 0.5) {
      const gatePoint = worldToScreen(
        SOUTH_SERVICE_GATE.x,
        SOUTH_SERVICE_GATE.y,
      );
      if (gatePoint.visible) {
        queueLayeredCourseEntity(
          10,
          SOUTH_SERVICE_GATE,
          0,
          gatePoint.y,
        );
      }
    }
    layeredCourseEntities.length =
      env.layeredCourseEntityCount;
    layeredCourseEntities.sort(
      (a, b) => a.y - b.y,
    );
    for (
      let index = 0;
      index <
      env.layeredCourseEntityCount;
      index += 1
    ) {
      const entity =
        layeredCourseEntities[index];
      if (entity.kind === 0) {
        drawCourseObstacle(
          entity.item,
        );
      } else if (entity.kind === 1) {
        drawSprintReviewGate(
          entity.item,
          entity.itemIndex,
        );
      } else if (entity.kind === 2) {
        drawCourseClutter(
          entity.item,
        );
      } else if (entity.kind === 3) {
        drawDeadGreenScenery(
          entity.item,
        );
      } else if (entity.kind === 4) {
        drawJoeOnCourse();
      } else if (entity.kind === 5) {
        drawDrainExit();
      } else if (
        entity.kind === 6
      ) {
        drawMaintenanceShed();
      } else if (
        entity.kind === 7
      ) {
        drawCourseVerge(
          entity.item,
          entity.itemIndex,
        );
      } else if (
        entity.kind === 8
      ) {
        drawNoiseHazard(
          entity.item,
          entity.itemIndex,
        );
      } else if (
        entity.kind === 9
      ) {
        drawNightOrderAction(
          entity.item,
          entity.itemIndex,
        );
      } else {
        drawSouthServiceGate();
      }
    }
  }

  function getOpeningForegroundTransform(walkBob = 0) {
    const cameraTravel = state.hole.travelDistance;
    const departure = smoothstep(clamp(cameraTravel / 20, 0, 1));
    const fade =
      1 - smoothstep(clamp((cameraTravel - 2.5) / 15.5, 0, 1));
    const scale = 1 + departure * 0.5;
    const width = 1380 * scale;
    const height = 580 * scale;
    const lateralParallax = clamp(
      -state.player.x * 12.5 +
        courseCameraMotion()
          .offsetX *
          1.35,
      -820,
      820,
    );
    return {
      departure,
      visibility: fade,
      cameraTravel,
      parallaxX: lateralParallax,
      width,
      height,
      x:
        (WIDTH - width) * 0.5 +
        lateralParallax,
      y:
        HEIGHT -
        height +
        8 +
        departure * (height + 130) +
        walkBob * 0.35,
    };
  }

  function drawForegroundFringe(walkBob) {
    const transform = getOpeningForegroundTransform(walkBob);
    if(state.clearScenery)return transform;
    if (
      transform.visibility <= 0.01 ||
      !foregroundFringeArt.complete ||
      foregroundFringeArt.naturalWidth === 0
    ) {
      return transform;
    }
    const breathing = state.reducedMotion ? 0 : Math.sin(state.time * 0.72) * 3;
    env.ctx.save();
    // Decorative foreground cannot masquerade as a solid barrier.
    ctx.globalAlpha = (state.clearScenery ? 0.32 : 0.9) * transform.visibility;
    env.ctx.drawImage(
      drawableImage(foregroundFringeArt),
      0,
      179,
      foregroundFringeArt.naturalWidth,
      751,
      transform.x + breathing,
      transform.y + (state.clearScenery ? 75 : 0),
      transform.width,
      transform.height,
    );
    env.ctx.restore();
    return transform;
  }

  function joeAnimationState() {
    const joeMode = state.hole.joe.mode;
    const animation =
      JOE_ANIMATIONS[joeMode] ||
      JOE_ANIMATIONS.patrol;
    const playbackRate =
      animation.fps * (state.reducedMotion ? 0.72 : 1);
    const sequenceIndex =
      (joeMode === "search" ? Math.floor(state.hole.elapsed * playbackRate)
        : state.hole.joe.effectSpeed < 0.4 ? 0 : Math.floor((state.hole.joe.walkMeters || 0) / 1.6)) %
      animation.sequence.length;
    const frame = animation.sequence[sequenceIndex];
    return {
      ...animation,
      frame,
      sequenceIndex,
      contactFrame: frame === 0 || frame === 5,
    };
  }

  function drawZoneSetPieceWorld() {
    const setPiece =
      state.hole.zoneSetPiece;
    if (
      !setPiece.active ||
      setPiece.duration <= 0
    ) {
      return;
    }
    const progress = clamp(
      1 -
        setPiece.timer /
          setPiece.duration,
      0,
      1,
    );
    const envelope =
      Math.sin(progress * Math.PI);
    const seed = setPiece.seed;
    const center = worldToScreen(
      (
        hash(seed + 3) - 0.5
      ) *
        54,
      clamp(
        state.player.y + 34,
        12,
        COURSE_LENGTH - 12,
      ),
    );
    env.ctx.save();
    if (
      setPiece.active ===
      "boundary_knock"
    ) {
      const knock =
        Math.max(
          0,
          Math.sin(progress * 18),
        ) * envelope;
      for (
        let index = 0;
        index < 3;
        index += 1
      ) {
        env.ctx.strokeStyle =
          `rgba(223,158,73,${knock * (0.28 - index * 0.07)})`;
        env.ctx.lineWidth = 2;
        env.ctx.beginPath();
        env.ctx.ellipse(
          WIDTH * 0.5,
          274,
          42 + index * 34,
          11 + index * 8,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
      }
    } else if (
      setPiece.active ===
      "hedge_breath"
    ) {
      const breath =
        state.reducedMotion
          ? 0.55
          : 0.5 +
            Math.sin(progress * 15) *
              0.5;
      for (
        let side = -1;
        side <= 1;
        side += 2
      ) {
        env.ctx.fillStyle =
          `rgba(56,105,66,${envelope * 0.14})`;
        env.ctx.beginPath();
        env.ctx.ellipse(
          WIDTH * 0.5 +
            side *
              (
                290 -
                breath * 42
              ),
          350,
          112,
          28 + breath * 14,
          side * 0.04,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
      }
    } else if (
      setPiece.active ===
      "submerged_lights"
    ) {
      for (
        let index = 0;
        index < 4;
        index += 1
      ) {
        const lightX =
          center.x -
          170 +
          index * 105 +
          progress * 58;
        const lightY =
          center.y +
          16 +
          Math.sin(
            progress * 8 + index,
          ) *
            7;
        const glow =
          env.ctx.createRadialGradient(
            lightX,
            lightY,
            0,
            lightX,
            lightY,
            38,
          );
        glow.addColorStop(
          0,
          `rgba(82,207,201,${0.3 * envelope})`,
        );
        glow.addColorStop(
          1,
          "rgba(82,207,201,0)",
        );
        env.ctx.fillStyle = glow;
        env.ctx.fillRect(
          lightX - 42,
          lightY - 22,
          84,
          44,
        );
      }
    } else if (
      setPiece.active ===
      "door_cycle"
    ) {
      const cycle =
        state.reducedMotion
          ? 0.72
          : Math.max(
              0.16,
              Math.sin(progress * 22),
            );
      for (
        let index = 0;
        index < 5;
        index += 1
      ) {
        env.ctx.fillStyle =
          `rgba(229,151,66,${envelope * cycle * (0.11 + index * 0.012)})`;
        env.ctx.fillRect(
          410 + index * 112,
          232 +
            (index % 2) * 9,
          34,
          42,
        );
      }
    } else if (
      setPiece.active ===
      "hedge_breach"
    ) {
      for (
        let index = 0;
        index < 32;
        index += 1
      ) {
        const phase =
          (
            progress * 1.8 +
            hash(seed + index * 11)
          ) % 1;
        const side =
          hash(seed + index * 17) <
          0.5
            ? -1
            : 1;
        env.ctx.strokeStyle =
          `rgba(125,154,68,${envelope * (1 - phase) * 0.58})`;
        env.ctx.lineWidth =
          1 +
          hash(seed + index * 23) *
            2;
        env.ctx.beginPath();
        env.ctx.moveTo(
          center.x + side * 60,
          center.y - 26,
        );
        env.ctx.lineTo(
          center.x +
            side *
              (
                75 + phase * 180
              ),
          center.y -
            20 -
            phase * 74 +
            index % 5 * 7,
        );
        env.ctx.stroke();
      }
    } else if (
      setPiece.active ===
      "black_sprinklers"
    ) {
      env.ctx.strokeStyle =
        `rgba(39,61,58,${0.62 * envelope})`;
      env.ctx.lineWidth = 5;
      for (
        let index = 0;
        index < 4;
        index += 1
      ) {
        const sourceX =
          center.x -
          180 +
          index * 120;
        env.ctx.beginPath();
        env.ctx.moveTo(
          sourceX,
          center.y + 26,
        );
        env.ctx.quadraticCurveTo(
          sourceX + 46,
          center.y - 92,
          sourceX + 92,
          center.y + 22,
        );
        env.ctx.stroke();
      }
    } else if (
      setPiece.active ===
      "range_volley"
    ) {
      for (
        let index = 0;
        index < 14;
        index += 1
      ) {
        const phase =
          (
            progress * 2.2 +
            hash(seed + index * 19)
          ) % 1;
        const x =
          hash(seed + index * 29) *
          WIDTH;
        const y =
          -30 + phase * 510;
        env.ctx.strokeStyle =
          `rgba(230,224,184,${envelope * (1 - phase) * 0.74})`;
        env.ctx.lineWidth = 2;
        env.ctx.beginPath();
        env.ctx.moveTo(x, y);
        env.ctx.lineTo(
          x - 18,
          y - 54,
        );
        env.ctx.stroke();
        env.ctx.fillStyle =
          `rgba(240,232,197,${envelope * 0.88})`;
        env.ctx.fillRect(
          x - 2,
          y - 2,
          4,
          4,
        );
      }
    } else if (
      setPiece.active ===
      "release_sweep"
    ) {
      const sweepX =
        lerp(
          -180,
          WIDTH + 180,
          smoothstep(progress),
        );
      const sweep =
        env.ctx.createLinearGradient(
          sweepX - 150,
          0,
          sweepX + 150,
          0,
        );
      sweep.addColorStop(
        0,
        "rgba(194,42,24,0)",
      );
      sweep.addColorStop(
        0.5,
        `rgba(194,42,24,${0.2 * envelope})`,
      );
      sweep.addColorStop(
        1,
        "rgba(194,42,24,0)",
      );
      env.ctx.fillStyle = sweep;
      env.ctx.fillRect(
        sweepX - 150,
        128,
        300,
        HEIGHT - 190,
      );
    }
    env.ctx.restore();
  }

  function drawComposureFeedback() {
    const composure =
      state.hole.composure;
    const stress = clamp(
      1 - composure.value,
      0,
      1,
    );
    if (stress < 0.08) {
      return;
    }
    const pulse =
      state.reducedMotion
        ? 0.78
        : 0.76 +
          Math.sin(
            state.hole.elapsed *
              lerp(
                2.8,
                7.4,
                stress,
              ),
          ) *
            0.16;
    env.ctx.save();
    const vignette =
      env.ctx.createRadialGradient(
        WIDTH * 0.5,
        HEIGHT * 0.48,
        HEIGHT * 0.22,
        WIDTH * 0.5,
        HEIGHT * 0.48,
        WIDTH * 0.72,
      );
    vignette.addColorStop(
      0,
      "rgba(0,0,0,0)",
    );
    vignette.addColorStop(
      0.72,
      `rgba(13,24,22,${stress * 0.08})`,
    );
    vignette.addColorStop(
      1,
      `rgba(49,7,4,${stress * pulse * 0.28})`,
    );
    env.ctx.fillStyle = vignette;
    env.ctx.fillRect(
      0,
      0,
      WIDTH,
      HEIGHT,
    );
    if (!state.reducedMotion) {
      env.ctx.globalAlpha =
        stress * 0.16;
      env.ctx.fillStyle = "#8dc6bb";
      for (
        let index = 0;
        index < 5;
        index += 1
      ) {
        const y =
          96 +
          index * 119 +
          Math.sin(
            state.hole.elapsed * 8 +
              index,
          ) *
            4 * stress;
        const width =
          24 +
          stress *
            (
              42 + index * 9
            );
        env.ctx.fillRect(
          index % 2 === 0
            ? 8
            : WIDTH - width - 8,
          y,
          width,
          1,
        );
      }
    }
    if (composure.pulse > 0) {
      env.ctx.globalAlpha =
        composure.pulse * 0.34;
      env.ctx.strokeStyle =
        composure.state === "panic"
          ? "#e54f31"
          : "#d7904f";
      env.ctx.lineWidth = 3;
      env.ctx.strokeRect(
        14,
        14,
        WIDTH - 28,
        HEIGHT - 28,
      );
    }
    env.ctx.restore();
  }

  function drawJoeThreatBeam() {
    const hole = state.hole;
    const joe = hole.joe;
    const point = worldToScreen(
      joe.x,
      joe.y,
    );
    if (
      !point.visible ||
      point.x < -180 ||
      point.x > WIDTH + 180
    ) {
      return;
    }
    const distance = worldDistance(
      joe,
      state.player,
    );
    const tactics =
      hole.predatorTactics;
    const tacticStrength =
      tactics.active
        ? tactics.phase === "telegraph"
          ? 0.62
          : 0.82
        : 0;
    const modeStrength =
      joe.mode === "chase"
        ? 1
        : joe.mode === "search"
          ? 0.58
          : joe.mode ===
                "investigate"
            ? 0.44
            : 0.16;
    const distanceStrength = clamp(
      1 -
        (
          distance - 18
        ) /
          150,
      0,
      1,
    );
    const strength =
      Math.max(
        modeStrength,
        tacticStrength,
      ) *
      distanceStrength;
    if (strength < 0.07) {
      return;
    }
    const spriteHeight =
      JOE_SOURCE.heightMeters *
      point.pixelsPerMeter;
    const originX = point.x;
    const originY =
      point.y -
      spriteHeight * 0.23;
    const playerSide = clamp(
      (
        state.player.x - joe.x
      ) *
        2.2,
      -210,
      210,
    );
    const targetX =
      WIDTH * 0.5 + playerSide;
    const targetY =
      HEIGHT *
      (
        lookBackView().rear
          ? 0.76
          : 0.86
      );
    const spread =
      92 +
      strength * 126;
    const pulse =
      state.reducedMotion
        ? 0.88
        : 0.82 +
          Math.sin(
            state.hole.elapsed *
              (
                joe.mode === "chase"
                  ? 8.4
                  : 3.8
              ),
          ) *
            0.12;
    env.ctx.save();
    env.ctx.globalCompositeOperation =
      "screen";
    env.ctx.beginPath();
    env.ctx.moveTo(
      originX,
      originY,
    );
    env.ctx.lineTo(
      targetX - spread,
      targetY,
    );
    env.ctx.lineTo(
      targetX + spread,
      targetY,
    );
    env.ctx.closePath();
    env.ctx.clip();
    const beam =
      env.ctx.createLinearGradient(
        originX,
        originY,
        targetX,
        targetY,
      );
    const beamColor =
      tactics.active ===
      "cover_shred"
        ? "223,115,45"
        : joe.mode === "chase"
          ? "229,72,34"
          : "219,169,82";
    beam.addColorStop(
      0,
      `rgba(${beamColor},${0.18 * strength * pulse})`,
    );
    beam.addColorStop(
      0.48,
      `rgba(${beamColor},${0.085 * strength * pulse})`,
    );
    beam.addColorStop(
      1,
      `rgba(${beamColor},0)`,
    );
    env.ctx.fillStyle = beam;
    env.ctx.fillRect(
      Math.min(
        originX,
        targetX - spread,
      ),
      originY,
      Math.abs(
        targetX - originX,
      ) +
        spread * 2,
      targetY - originY,
    );
    for (
      let index = 0;
      index < 4;
      index += 1
    ) {
      const t =
        0.24 +
        index * 0.18;
      const fogX = lerp(
        originX,
        targetX,
        t,
      );
      const fogY = lerp(
        originY,
        targetY,
        t,
      );
      const radius =
        24 + index * 20;
      const haze =
        env.ctx.createRadialGradient(
          fogX,
          fogY,
          0,
          fogX,
          fogY,
          radius,
        );
      haze.addColorStop(
        0,
        `rgba(${beamColor},${0.07 * strength})`,
      );
      haze.addColorStop(
        1,
        `rgba(${beamColor},0)`,
      );
      env.ctx.fillStyle = haze;
      env.ctx.fillRect(
        fogX - radius,
        fogY - radius,
        radius * 2,
        radius * 2,
      );
    }
    env.ctx.restore();
  }

  function drawJoeMowerClippings(point, spriteHeight, animation) {
    const joeMode = state.hole.joe.mode;
    const count =
      joeMode === "chase"
        ? 9
        : joeMode === "search"
          ? 5
          : joeMode === "investigate"
            ? 4
            : 2;
    const speed =
      joeMode === "chase"
        ? 11
        : joeMode === "search"
          ? 7
          : 4.5;
    env.ctx.save();
    for (let index = 0; index < count; index += 1) {
      const phase =
        (state.hole.elapsed * speed +
          index / count +
          animation.frame * 0.071) %
        1;
      const seed = hash(index * 41 + animation.frame * 17);
      const side = seed > 0.5 ? 1 : -1;
      const spread =
        (0.12 + hash(index * 29 + 3) * 0.24) *
        spriteHeight *
        side;
      const lift =
        phase *
        Math.min(28, spriteHeight * (joeMode === "chase" ? 0.17 : 0.1));
      const alpha =
        (1 - smoothstep(phase)) *
        (animation.contactFrame ? 0.82 : 0.5);
      env.ctx.strokeStyle =
        joeMode === "chase"
          ? `rgba(187,151,66,${alpha})`
          : `rgba(112,132,67,${alpha * 0.8})`;
      env.ctx.lineWidth = Math.max(1, point.scale * 1.4);
      env.ctx.beginPath();
      env.ctx.moveTo(point.x + spread * 0.34, point.y - 2);
      env.ctx.lineTo(
        point.x + spread,
        point.y - lift - hash(index * 13) * 6,
      );
      env.ctx.stroke();
    }
    env.ctx.restore();
  }

  function drawJoeFogWake(
    point,
    spriteHeight,
  ) {
    const joe =
      state.hole.joe;
    if (
      joe.effectSpeed < 0.4
    ) {
      return;
    }
    const threat =
      joe.mode === "chase"
        ? 1
        : joe.mode === "search"
          ? 0.64
          : joe.mode ===
              "investigate"
            ? 0.46
            : 0.3;
    const wakeCount =
      state.reducedMotion
        ? 2
        : 4;
    const headingSide =
      clamp(
        Math.cos(
          joe.effectHeading,
        ),
        -1,
        1,
      );
    env.ctx.save();
    env.ctx.globalCompositeOperation =
      "screen";
    for (
      let index = 0;
      index < wakeCount;
      index += 1
    ) {
      const phase =
        state.reducedMotion
          ? (index + 0.5) /
            wakeCount
          : (
              state.hole.elapsed *
                (
                  0.52 +
                  index * 0.07
                ) +
              index * 0.24
            ) %
            1;
      const spread =
        (
          16 +
          phase *
            (
              72 +
              threat * 46
            )
        ) *
        clamp(
          point.scale,
          0.55,
          1.7,
        );
      const wakeX =
        point.x -
        headingSide *
          spread *
          0.46 +
        (
          hash(
            index * 37 +
              4,
          ) -
          0.5
        ) *
          spread *
          0.42;
      const wakeY =
        point.y +
        2 +
        phase *
          Math.min(
            24,
            spriteHeight * 0.08,
          );
      const radiusX =
        spread *
        (
          0.42 +
          threat * 0.18
        );
      const radiusY =
        Math.max(
          3,
          radiusX *
            (
              0.1 +
              phase * 0.05
            ),
        );
      const wake =
        env.ctx.createRadialGradient(
          wakeX,
          wakeY,
          0,
          wakeX,
          wakeY,
          radiusX,
        );
      wake.addColorStop(
        0,
        `rgba(174,192,165,${
          (
            1 -
            smoothstep(phase)
          ) *
          (
            0.08 +
            threat * 0.09
          )
        })`,
      );
      wake.addColorStop(
        0.5,
        `rgba(99,125,101,${
          (
            1 -
            smoothstep(phase)
          ) *
          (
            0.035 +
            threat * 0.05
          )
        })`,
      );
      wake.addColorStop(
        1,
        "rgba(99,125,101,0)",
      );
      env.ctx.save();
      env.ctx.translate(
        wakeX,
        wakeY,
      );
      env.ctx.scale(
        1,
        radiusY /
          radiusX,
      );
      env.ctx.fillStyle = wake;
      env.ctx.beginPath();
      env.ctx.arc(
        0,
        0,
        radiusX,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      env.ctx.restore();
    }
    env.ctx.restore();
  }

  function drawJoeLongShadow(
    point,
    spriteHeight,
  ) {
    const joe =
      state.hole.joe;
    const threat =
      joe.mode === "chase"
        ? 1
        : joe.mode === "search"
          ? 0.68
          : joe.mode ===
              "investigate"
            ? 0.48
            : 0.3;
    const shadowLength =
      clamp(
        spriteHeight *
          (
            0.34 +
            threat * 0.26
          ),
        16,
        150,
      );
    const shadowWidth =
      clamp(
        spriteHeight * 0.23,
        7,
        46,
      );
    const moonDirection =
      -0.72 +
      clamp(
        (
          state.player.x -
          joe.x
        ) /
          280,
        -0.12,
        0.12,
      );
    const alpha =
      clamp(
        0.15 +
          threat * 0.15 -
          (
            state.hole.environment
              ?.wet
              ? 0.03
              : 0
          ),
        0.12,
        0.32,
      );
    env.ctx.save();
    env.ctx.translate(
      point.x,
      point.y + 2,
    );
    env.ctx.rotate(
      moonDirection,
    );
    const shadow =
      env.ctx.createLinearGradient(
        0,
        0,
        shadowLength,
        0,
      );
    shadow.addColorStop(
      0,
      `rgba(0,3,1,${alpha})`,
    );
    shadow.addColorStop(
      0.58,
      `rgba(8,4,3,${
        alpha * 0.62
      })`,
    );
    shadow.addColorStop(
      1,
      "rgba(8,4,3,0)",
    );
    env.ctx.fillStyle = shadow;
    env.ctx.beginPath();
    env.ctx.moveTo(
      -shadowWidth,
      0,
    );
    env.ctx.quadraticCurveTo(
      shadowLength * 0.5,
      -shadowWidth * 0.46,
      shadowLength,
      0,
    );
    env.ctx.quadraticCurveTo(
      shadowLength * 0.5,
      shadowWidth * 0.46,
      -shadowWidth,
      0,
    );
    env.ctx.fill();
    env.ctx.restore();
  }

  function drawJoeRouteWake(point, spriteHeight) {
    const joe = state.hole.joe;
    if (!joe.routeObstacle) {
      return;
    }
    const turnStrength = clamp(
      Math.abs(joe.steeringAngle) / 1.05,
      0.18,
      1,
    );
    const turnDirection =
      Math.sign(joe.steeringAngle) || joe.routeSide;
    const width = clamp(spriteHeight * 0.3, 9, 62);
    env.ctx.save();
    env.ctx.globalAlpha = state.reducedMotion
      ? 0.16
      : 0.22 + turnStrength * 0.34;
    env.ctx.lineCap = "round";
    for (let index = 0; index < 3; index += 1) {
      const phase = state.reducedMotion
        ? index / 3
        : (state.hole.elapsed * (0.9 + index * 0.13) +
            index * 0.31) %
          1;
      const length = width * (0.42 + phase * 0.74);
      const bend =
        turnDirection *
        length *
        (0.22 + turnStrength * 0.34);
      env.ctx.strokeStyle =
        index === 0
          ? "rgba(199,155,68,0.72)"
          : "rgba(75,101,43,0.62)";
      env.ctx.lineWidth = Math.max(1, point.scale * (2.1 - index * 0.38));
      env.ctx.beginPath();
      env.ctx.moveTo(
        point.x - bend * 0.18,
        point.y + 2 + index * 2,
      );
      env.ctx.quadraticCurveTo(
        point.x - bend * 0.52,
        point.y + 5 + length * 0.08,
        point.x - bend,
        point.y + 8 + length * 0.18,
      );
      env.ctx.stroke();
    }
    env.ctx.restore();
  }

  function directionalViewIndex(heading, target) {
    const toViewer = Math.atan2(state.player.y - target.y, (state.player.x - target.x) * 0.72);
    const facing = Math.cos(heading - toViewer);
    if (facing > 0.68) return 0;
    if (facing < -0.68) return 2;
    return Math.sin(heading - toViewer) >= 0 ? 1 : 3;
  }

  function cartDirectionalCell(target) {
    const index = directionalViewIndex(-Math.PI / 2, target);
    return { x: (index % 2) * 768, y: Math.floor(index / 2) * 512 + 10,
      width: 768, height: 492, heightMeters: 3.25 };
  }

  function joeDirectionalCell(viewIndex) {
    const joe = state.hole.joe;
    const frame = joe.effectSpeed < 0.4 ? 1 : Math.floor((joe.walkMeters || 0) / 1.6) % 4;
    return {x: frame * 384, y: (viewIndex - 1) * 384 + 24, width: 384, height: 336};
  }

  function joeDirectionalPresentation(viewIndex) {
    const joe = state.hole.joe;
    const pose = joe.mode === "chase" ? 3 : state.hole.contactConfirmationSeconds > .05 ? 0
      : joe.mode === "search" ? 2 : joe.mode === "investigate" ? 1 : -1;
    // Use authored stationary poses only at an actual stop. Moving poses retain
    // the distance-driven leg cycle instead of sliding a still across the turf.
    const stationary = joe.effectSpeed < .4 && pose >= 0 && joeStateArt.complete && joeStateArt.naturalWidth > 0;
    return {pose, stationary, art: stationary ? joeStateArt : joeDirectionalArt,
      cell: stationary ? {x:pose*384,y:(viewIndex-1)*384+24,width:384,height:336} : joeDirectionalCell(viewIndex),
      lean: stationary || viewIndex===2 ? 0 : (viewIndex===1?-1:1) * (pose===3?.10:pose===1?.035:0)};
  }

  function drawJoeWheelMotion(cell, viewIndex, spriteHeight) {
    const joe = state.hole.joe;
    if (joe.effectSpeed < .4 || viewIndex===2) return;
    const frame = Math.floor(cell.x/384);
    const hubs = [[[245,326,9],[347,334,7]],[[230,324,9],[330,331,7]],
      [[245,326,9],[345,334,7]],[[230,323,9],[330,331,7]]][frame];
    const unit = spriteHeight/336;
    const rotation = (joe.walkMeters || 0)/.28*(viewIndex===1?1:-1);
    env.ctx.save();env.ctx.shadowBlur=0;env.ctx.strokeStyle="rgba(179,176,151,.65)";env.ctx.lineWidth=Math.max(.5,unit*1.3);
    for(const [rightX,y,radius] of hubs) {
      const x = viewIndex===3 ? 384-rightX : rightX;
      env.ctx.save();env.ctx.translate((x-192)*unit,(y-360)*unit);env.ctx.rotate(rotation);
      env.ctx.beginPath();env.ctx.moveTo(-radius*unit,0);env.ctx.lineTo(radius*unit,0);
      env.ctx.moveTo(0,-radius*unit);env.ctx.lineTo(0,radius*unit);env.ctx.stroke();env.ctx.restore();
    }
    env.ctx.restore();
  }

  function stableJoeViewIndex(heading, joe) {
    const angle = Math.atan2(state.player.y-joe.y,(state.player.x-joe.x)*.72);
    const facing = Math.cos(heading-angle), side = Math.sin(heading-angle);
    const previous = joe.renderViewIndex;
    if (previous===0 && facing>.56 || previous===2 && facing<-.56 ||
        previous===1 && side>0 && Math.abs(facing)<.78 || previous===3 && side<0 && Math.abs(facing)<.78) return previous;
    joe.renderViewIndex = directionalViewIndex(heading,joe);
    return joe.renderViewIndex;
  }

  function joeFacingSeesPoint(joe, point) {
    const dx = (point.x - joe.x) * 0.72, dy = point.y - joe.y;
    // Very close movement is perceptible on either side. Hearing and tracks
    // still work in every direction; open ground behind Joe is not invisibility.
    if (Math.hypot(dx, dy) <= 14.5 || joe.mode === "chase") return true;
    const halfAngle = joe.mode === "search" ? 120 : joe.mode === "investigate" ? 105 : 95;
    return Math.cos(Math.atan2(dy, dx) - (joe.effectHeading ?? Math.PI / 2)) >= Math.cos(halfAngle * Math.PI / 180);
  }

  function drawJoeOnCourse() {
    const joe = state.hole.joe;
    const point = worldToScreen(joe.x, joe.y);
    if (!point.visible || point.x < -260 || point.x > WIDTH + 260) {
      return;
    }
    const distance = worldDistance(joe, state.player);
    const scale = point.scale;
    const labelScale = clamp(scale, 0.55, 1.35);
    const animation = joeAnimationState();
    const viewIndex = stableJoeViewIndex(joe.effectHeading ?? Math.PI / 2, joe);
    const directionalCell = viewIndex !== 0 && joeDirectionalArt.complete && joeDirectionalArt.naturalWidth > 0
      ? joeDirectionalCell(viewIndex) : null;
    const twitch = state.reducedMotion || joe.effectSpeed < .4
      ? 0
      : Math.sin(state.time * 17) *
        clamp(
          point.scale * (joe.mode === "chase" ? 1.8 : 0.55),
          0.25,
          joe.mode === "chase" ? 3.2 : 1.2,
        );
    const bob = state.reducedMotion || joe.effectSpeed < 0.4
      ? 0
      : -Math.abs(Math.sin((joe.walkMeters || 0) / 1.6 * Math.PI)) *
        clamp(point.scale * 0.4, 0, 0.8);
    const spriteHeight = JOE_SOURCE.heightMeters * point.pixelsPerMeter;
    const animatedSpriteWidth = spriteHeight;
    const staticSpriteWidth =
      spriteHeight *
      JOE_SOURCE.width /
      JOE_SOURCE.height;
    const animatedArtReady =
      animation.art.complete &&
      animation.art.naturalWidth >=
        JOE_ANIMATION_FRAME_SIZE * 10;
    const spriteWidth = animatedArtReady
      ? animatedSpriteWidth
      : staticSpriteWidth;

    drawJoeLongShadow(
      point,
      spriteHeight,
    );
    drawJoeFogWake(
      point,
      spriteHeight,
    );
    drawJoeRouteWake(point, spriteHeight);
    drawJoeMowerClippings(point, spriteHeight, animation);

    env.ctx.save();
    env.ctx.translate(point.x + twitch, point.y + bob);
    env.ctx.rotate(
      state.reducedMotion
        ? 0
        : Math.sin(state.time * 11.4) *
            (joe.mode === "chase" ? 0.012 : 0.004) +
          clamp(joe.steeringAngle * 0.032, -0.032, 0.032),
    );
    env.ctx.fillStyle = "rgba(0,3,1,0.42)";
    env.ctx.beginPath();
    env.ctx.ellipse(
      0,
      1,
      Math.max(
        8,
        animatedArtReady
          ? spriteHeight * 0.28
          : spriteWidth * 0.72,
      ),
      Math.max(3, spriteHeight * 0.035),
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    if (joe.mode === "chase") {
      env.ctx.shadowColor = "rgba(210,52,22,0.8)";
      env.ctx.shadowBlur = 22;
    } else if (joe.mode === "search") {
      env.ctx.shadowColor = "rgba(199,117,44,0.5)";
      env.ctx.shadowBlur = 13;
    } else if (joe.mode === "investigate") {
      env.ctx.shadowColor = "rgba(213,172,75,0.42)";
      env.ctx.shadowBlur = 9;
    }
    if (directionalCell) {
      const pose = joeDirectionalPresentation(viewIndex);
      const width = spriteHeight * pose.cell.width / pose.cell.height;
      env.ctx.save();env.ctx.transform(1,0,pose.lean,1,0,0);
      drawCachedAtlasCell(pose.art, pose.cell, -width / 2, -spriteHeight, width, spriteHeight);
      if (!pose.stationary) drawJoeWheelMotion(pose.cell,viewIndex,spriteHeight);
      env.ctx.restore();
    } else if (animatedArtReady) {
      drawCachedAtlasCell(
        animation.art,
        JOE_ANIMATION_FRAME_CELLS[
          animation.frame
        ],
        -animatedSpriteWidth * 0.5,
        -spriteHeight,
        animatedSpriteWidth,
        spriteHeight,
      );
    } else if (joeMowerArt.complete && joeMowerArt.naturalWidth > 0) {
      env.ctx.drawImage(
        drawableImage(joeMowerArt),
        JOE_SOURCE.x,
        JOE_SOURCE.y,
        JOE_SOURCE.width,
        JOE_SOURCE.height,
        -spriteWidth * 0.5,
        -spriteHeight,
        spriteWidth,
        spriteHeight,
      );
    } else {
      env.ctx.fillStyle = "#07100b";
      env.ctx.fillRect(-spriteWidth * 0.4, -spriteHeight, spriteWidth * 0.8, spriteHeight);
    }
    env.ctx.restore();

  }

  function joeWorldLabelState() {
    const hole = state.hole;
    const joe = hole.joe;
    const searchContext =
      activeJoeSearchContext();
    const statusSignal =
      activeStatusRequestSignal();
    const point = worldToScreen(
      joe.x,
      joe.y,
    );
    const distance = worldDistance(
      joe,
      state.player,
    );
    const occludedBy =
      hole.lineBlockedBy || null;
    const tacticalVisible = Boolean(
      point.visible &&
      point.x > -80 &&
      point.x < WIDTH + 80 &&
      !listeningSearchReadOwnsSignalLane() &&
      !occludedBy &&
      (
        distance < 52 ||
        joe.mode !== "patrol"
      )
    );
    const suppressedBy =
      tacticalVisible &&
      joeBarkVisible()
        ? "joe_dialogue"
        : null;
    const visible = Boolean(
      tacticalVisible &&
      !suppressedBy
    );
    const label =
      joe.wet
        ? "JOE: MOWER BOGGED"
        : joe.sand
          ? "JOE: SAND CHURN"
          : joe.mode === "chase"
            ? "JOE: PURSUING"
            : joe.mode ===
                "investigate"
              ? statusSignal
                ? statusSignal.outcome ===
                    "acknowledged"
                  ? "JOE: CHECKING ROUGH GRID"
                  : "JOE: CHECKING YOUR SECTOR"
                : hole.engagement.inspection ? "JOE: INSPECTING EVIDENCE" : "JOE: DISTRACTED"
              : joe.mode ===
                  "search"
                ? searchContext?.kind ===
                    "trail"
                  ? "JOE: TRACKING TRAIL"
                  : searchContext?.kind ===
                      "lost_sightline"
                    ? "JOE: SIGHTLINE SWEEP"
                    : searchContext?.kind ===
                        "cover_audit"
                      ? "JOE: COVER AUDIT"
                      : searchContext?.kind ===
                          "field_action"
                        ? `JOE: SWEEPING ${searchContext.sourceLabel}`
                        : searchContext?.kind ===
                              "status_ack"
                          ? "JOE: SWEEPING ROUGH GRID"
                          : searchContext?.kind ===
                                "status_escalation"
                            ? "JOE: SWEEPING YOUR SECTOR"
                        : "JOE: SEARCHING"
                : "JOE: PATROLLING";
    const panelWidth = 184;
    const panelHeight = 28;
    const centerX = clamp(
      point.x,
      panelWidth * 0.5 + 20,
      COURSE_MAP_X -
        panelWidth * 0.5 - 18,
    );
    const centerY = clamp(
      point.y +
        29 * clamp(
          point.scale,
          0.55,
          1.35,
        ),
      COURSE_CAMERA.horizonY + 42,
      HEIGHT - 176,
    );
    return {
      visible,
      tacticalVisible,
      suppressedBy,
      label,
      sourceKind:
        searchContext?.kind || null,
      point,
      distance,
      occludedBy,
      panelWidth,
      panelHeight,
      centerX,
      centerY,
      color:
        joe.wet
          ? "#8fd7ca"
          : joe.sand
            ? "#e2b66f"
            : joe.mode === "chase"
              ? "#ff7045"
              : joe.mode === "search" &&
                  searchContext?.color
                ? searchContext.color
              : "#d3bc6d",
    };
  }

  function drawJoeWorldLabel() {
    const presentation =
      joeWorldLabelState();
    if (!presentation.visible) {
      return;
    }
    const panelWidth =
      presentation.panelWidth;
    const panelHeight =
      presentation.panelHeight;
    const centerX =
      presentation.centerX;
    const centerY =
      presentation.centerY;
    env.ctx.save();
    env.ctx.globalAlpha = 0.92;
    env.ctx.fillStyle =
      "rgba(2,9,6,0.82)";
    env.ctx.fillRect(
      centerX - panelWidth * 0.5,
      centerY - panelHeight * 0.5,
      panelWidth,
      panelHeight,
    );
    strokeRect(
      centerX - panelWidth * 0.5,
      centerY - panelHeight * 0.5,
      panelWidth,
      panelHeight,
      presentation.color,
      1.5,
    );
    env.ctx.strokeStyle =
      presentation.color;
    env.ctx.lineWidth = 1;
    env.ctx.beginPath();
    env.ctx.moveTo(
      presentation.point.x,
      presentation.point.y + 3,
    );
    env.ctx.lineTo(
      centerX,
      centerY - panelHeight * 0.5,
    );
    env.ctx.stroke();
    drawText(
      presentation.label,
      centerX,
      centerY + 4,
      fittedTextSize(
        presentation.label,
        11,
        panelWidth - 20,
        9,
        true,
      ),
      presentation.color,
      "center",
      true,
    );
    env.ctx.restore();
  }

  function playerFieldPositionLabel() {
    const zone = courseZoneAt(
      state.player.y,
    );
    if (
      state.player.x <
      -zone.fairwayHalfWidth
    ) {
      return "LEFT ROUGH";
    }
    if (
      state.player.x >
      zone.fairwayHalfWidth
    ) {
      return "RIGHT ROUGH";
    }
    if (state.player.x < -18) {
      return "LEFT FAIRWAY";
    }
    if (state.player.x > 18) {
      return "RIGHT FAIRWAY";
    }
    return "CENTER FAIRWAY";
  }

  function drawFieldBearingPanel() {
    const guide =
      state.hole.navigationGuide;
    if (
      !guide ||
      !guide.target
    ) {
      return;
    }
    const panel = {
      x: WIDTH - 274,
      y: 184,
      width: 234,
      height: 118,
    };
    env.ctx.fillStyle =
      "rgba(2,8,5,0.84)";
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
      "#596d4b",
      2,
    );
    drawText(
      "FIELD BEARING",
      panel.x + 14,
      panel.y + 23,
      12,
      "#dce4ce",
      "left",
      true,
    );
    drawText(
      `${guide.targetLabel}  ${Math.ceil(guide.distance)}m`,
      panel.x +
        panel.width -
        14,
      panel.y + 23,
      10,
      guide.targetColor,
      "right",
      true,
    );
    const effectiveDirection =
      effectiveGuidanceDirection();
    const directionLabels = [
      {
        label: "◀ LEFT",
        active:
          effectiveDirection ===
          "BEAR LEFT",
      },
      {
        label:
          effectiveDirection ===
          "TURN BACK"
            ? "▼ BACK"
            : "▲ AHEAD",
        active:
          effectiveDirection ===
            "STRAIGHT AHEAD" ||
          effectiveDirection ===
            "STRAIGHT" ||
          effectiveDirection ===
            "TURN BACK",
      },
      {
        label: "RIGHT ▶",
        active:
          effectiveDirection ===
          "BEAR RIGHT",
      },
    ];
    for (
      let index = 0;
      index <
        directionLabels.length;
      index += 1
    ) {
      const direction =
        directionLabels[index];
      const cellX =
        panel.x +
        13 +
        index * 70;
      env.ctx.fillStyle =
        direction.active
          ? "rgba(73,92,50,0.92)"
          : "rgba(10,20,12,0.72)";
      env.ctx.fillRect(
        cellX,
        panel.y + 36,
        66,
        28,
      );
      strokeRect(
        cellX,
        panel.y + 36,
        66,
        28,
        direction.active
          ? guide.targetColor
          : "#394836",
        direction.active
          ? 2
          : 1,
      );
      drawText(
        direction.label,
        cellX + 33,
        panel.y + 55,
        9,
        direction.active
          ? "#f0ead2"
          : "#657461",
        "center",
        direction.active,
      );
    }
    drawText(
      `${playerFieldPositionLabel()}  //  ${Math.round(state.player.y / COURSE_LENGTH * 100)}% COURSE`,
      panel.x + 14,
      panel.y + 83,
      10,
      "#b7c2a7",
      "left",
      true,
    );
    drawText(
      `FOLLOW ${guide.targetColor === "#6fc4b5" || guide.targetColor === "#73c9aa" ? "TEAL" : "GOLD"} GROUND REFLECTORS`,
      panel.x + 14,
      panel.y + 105,
      9,
      guide.targetColor,
      "left",
      true,
    );
  }
  return {
    __bind() {
      ({ clamp, lerp, smoothstep, hash, worldDistance, SIGNAGE_ATLAS_CELLS, COURSE_ECHO_ART_CELLS, FOOTING_HAZARD_ART_CELL_BY_KIND, COURSE_BOUNDARY_KIT_CELLS, COURSE_BOUNDARY_PLACARD_WIDTH, COURSE_BOUNDARY_PLACARD_HEIGHT, EXPANDED_OBSTACLE_CELLS, DEAD_GREEN_SCENERY_CELLS, INTERACTABLE_PROP_CELLS, COURSE_MECHANIC_CELLS, NIGHT_ORDER_OBJECTIVE_CELLS, TURF_EVIDENCE_CELLS, COURSE_CLUTTER_CELLS, COURSE_VERGE_CELLS, obstacleClearance, canvas, WIDTH, HEIGHT, COURSE_MAP_X, COURSE_MAP_WIDTH, FIELD_MARKER_SAFE_GUTTER, renderFrameCache, COVER_GROUND_RING_HANDOFF_SECONDS, coverGroundRingHandoff, layeredCourseEntities, drawableImage, art, southServiceGateArt, signageAtlasArt, bunkerAtlasArt, joeMowerArt, joeDirectionalArt, joeStateArt, courseObstacleArt, expandedCourseArt, hedgeTunnelArt, maintenanceShedArt, shedDirectionalArt, SHED_DIRECTION_CELLS, hedgeHideArt, stoneCoverArt, serviceCartArt, cartDirectionalArt, deadGreenSceneryArt, foregroundFringeArt, drainArt, pathLanternArt, interactablePropArt, courseMechanicsArt, nightOrderObjectiveArt, turfEvidenceArt, courseClutterArt, courseVergeArt, courseBoundaryKitArt, footingHazardArt, wetTurfArt, courseEchoArt, COURSE_CAMERA, SIGHT_COVER_MIN_HEIGHT_METERS, SIGHT_COVER_FOOTPRINT_WIDTH, SIGHT_COVER_OCCLUSION_DISTANCE, effectQualityScale, JOE_SOURCE, JOE_ANIMATION_FRAME_SIZE, JOE_ANIMATIONS, JOE_ANIMATION_FRAME_CELLS, BUNKER_ATLAS_SOURCES, DRAIN_SOURCE, SOUTH_SERVICE_GATE_SOURCE, COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, SOUTH_SERVICE_GATE, COLLISION_CONTACT_FULL_EMPHASIS_SECONDS, COLLISION_CONTACT_SETTLE_SECONDS, COLLISION_CONTACT_STEADY_EMPHASIS, COLLISION_CONTACT_REFRESH_GRACE_SECONDS, COLLISION_CONTACT_RELEASE_ECHO_SECONDS, COLLISION_CONTACT_TRANSFER_SECONDS, BALL_RECOVERY_RADIUS, CHANGE_REQUEST_BONUS, MOWED_MARK_SPACING, JOE_CUT_CLUE_MAX_AGE, COURSE_ECHO_FINISH_CARD_SECONDS, SHED_EXIT, DRAIN_EXIT, SHED_FILING_TERMINAL, NIGHT_ORDER_ACTIONS, DRAIN_RELEASE_CONTROL, SPRINKLER_SOAK_ZONES, WET_TURF_ART_CELLS, BUNKER_SAND_ZONES, FOOTING_HAZARD_ZONES, COURSE_ZONES, fieldInteractionPromptOwnsBottomRail, interactionRejectionOwnsBottomRail, COURSE_OBSTACLE_CELLS, PATH_LANTERN_CELLS, COURSE_CLUTTER, COURSE_NOISE_HAZARDS, COURSE_VERGE, DEAD_GREEN_SCENERY, COURSE_OBSTACLES, COURSE_OBSTACLE_INDEX, activeKeyPoint, activeSprinklerPoint, nightOrderActionCompleted, activeStatusRequestSignal, activeJoeSearchContext, activeFieldActionCommitmentRisk, activeChangeRequest, activeSprintReviews, sprintReviewCleared, golfBallDangerState, state, masterProductOwnerUnlocked, currentCourseEcho, courseEchoPaceLabel, inputCopy, keyboardBindingLabel, mowerWakeStamp, cachedAtlasCell, drawCachedAtlasCell, immediateRouteActionPresentation, drawFieldIcon, cameraYaw, cameraRelativePoint, clearanceInstruction, lookBackView, courseZoneAt, wetStateAt, activeFootingNavigationOverride, footingHazardPlaqueProjection, footingHazardPlaqueThreatState, footingHazardSignalOwner, footingHazardPlaqueDeferralOwner, floodlightPower, floodlightPowerAt, courseCameraMotion, transformCourseScreenPoint, courseLocomotionState, worldToScreen, projectedGroundRadius, projectedObstacleFootprint, firstPersonHudExpanded, activeHudPresentationFocus, visibleThreatCaptions, golfAimOwnsSignalLane, activeDistractionOwnsSignalLane, cadenceForecastHandoffOwnsSignalLane, counterRouteHandoffOwnsSignalLane, crosswindOwnsSignalLane, nerveHoldOwnsSignalLane, cutTraceOwnsSignalLane, listeningSearchReadOwnsSignalLane, joeBarkVisible, practiceDrillActive, noiseHazardState, nearestNoiseHazard, effectiveGuidanceDirection, rearNavigationCueState, rearNavigationCueVisible, crosswindStrength, worldMarkerPlacement, worldInteractablePresentation, worldMarkerGuidancePresentation, interactionApproachReadiness, worldMarkerReachPresentation, drawWorldMarker, drawInteractionGroundRing, gameplayReadability, drawSolidCover, drawFieldLandmark, routeThreadVisible, drawText, fittedTextSize, strokeRect, polygon, frame } = env);
    },
    drawPracticeBell,
    drawCourseMechanicFixture,
    drawNightOrderAction,
    drawWorldInteractable,
    drawCourseCollisionFootprints,
    nearbyBlockerCalloutCandidates,
    interactableContextOwnerState,
    worldContextCueState,
    blockerCalloutPresentation,
    drawNearbyBlockerCallouts,
    activeCollisionObstacle,
    collisionContactPresentation,
    collisionContactFeedbackPresentation,
    collisionContactActivelyRefreshed,
    collisionReleaseEchoActive,
    collisionStateBannerRelationship,
    pendingCollisionDialogueHandoff,
    collisionContextCueDeferralOwner,
    collisionContactTransferPresentation,
    drawCollisionContactTransferAfterimage,
    drawCollisionContactOverlay,
    navigationRibbonSamples,
    navigationRibbonEntries,
    visibleNavigationRibbonEntries,
    visibleNavigationRibbonSegments,
    navigationRibbonPresentation,
    navigationRibbonCaptionPresentation,
    navigationRibbonCaptionPlacement,
    forwardImmediateRouteCameraPresentation,
    rearImmediateRouteHandoffPresentation,
    collisionRecoveryWorldRoutePresentation,
    drawWorldNavigationRibbon,
    drawCollisionRecoveryWorldRoute,
    footingHazardRouteWorldSamples,
    clipFootingRouteSegment,
    footingHazardRoutePresentation,
    drawFootingHazardBypassRoute,
    drawRearNavigationCue,
    drawPathLantern,
    courseBoundaryPresentation,
    courseBoundaryPlacardPlacement,
    drawCourseBoundaryVerge,
    drawCourseBoundaryRopes,
    drawCourseWayfindingStakes,
    visiblePathLanternCount,
    drawPerspectiveCourse,
    drawDeadGreenGround,
    drawFootingHazards,
    drawFootingHazardApproachCue,
    drawBunkerSand,
    drawWetTurf,
    drawPlayerGroundResponses,
    drawCourseEchoTrail,
    drawTurfMarks,
    drawRecoverableGolfBalls,
    drawChangeRequest,
    drawAppealDocument,
    dedicatedObstacleImage,
    courseObstacleCell,
    courseObstacleVisualMetrics,
    coverGroundCueTarget,
    coverGroundCuePresentation,
    drawGroundSocket,
    coverGroundRingHandoffPresentation,
    coverGroundLabelPresentation,
    drawHedgePlane,
    drawOrientedHedgeArch,
    drawCourseObstacle,
    drawMaintenanceShed,
    drawSouthServiceGate,
    drawDeadGreenScenery,
    drawDrainExit,
    drawSprintReviewGate,
    drawCourseClutter,
    drawNoiseHazard,
    drawCourseVerge,
    decorativeClutterInApproach,
    queueLayeredCourseEntity,
    drawLayeredCourseEntities,
    getOpeningForegroundTransform,
    drawForegroundFringe,
    joeAnimationState,
    drawZoneSetPieceWorld,
    drawComposureFeedback,
    drawJoeThreatBeam,
    drawJoeMowerClippings,
    drawJoeFogWake,
    drawJoeLongShadow,
    drawJoeRouteWake,
    directionalViewIndex,
    cartDirectionalCell,
    joeDirectionalCell,
    joeDirectionalPresentation,
    drawJoeWheelMotion,
    stableJoeViewIndex,
    joeFacingSeesPoint,
    drawJoeOnCourse,
    joeWorldLabelState,
    drawJoeWorldLabel,
    playerFieldPositionLabel,
    drawFieldBearingPanel,
  };
}