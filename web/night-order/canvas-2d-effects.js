/* Night Order modular subsystem (canvas-2d-effects.js) — extracted from game.js while preserving 100% deterministic behavior. */
export function createNightOrderCanvasEffects(env) {
  let { listeningPoint, clamp, lerp, smoothstep, hash, worldDistance, touchRun, canvas, WIDTH, HEIGHT, PERFORMANCE_STAMPS, TOUCH_CONTROLS, movingGolfBallArt, effectQualityScale, CHANGE_REQUEST_BONUS, DELIVERY_CHAIN_MAX, JOE_CUT_CLUE_MAX_DISTANCE, CUT_TRACE_SCAN_SECONDS, COUNTER_ROUTE_DISTANCE, NERVE_HOLD_SECONDS, LISTENING_SEARCH_READ_MAX_DISTANCE, CADENCE_READ_SECONDS, MOVING_GOLF_BALL_ART_CELLS, MOVEMENT_FEEDBACK_AFTERGLOW_DURATION, FOOTING_FEEDBACK_AFTERGLOW_DURATION, activeRunVariant, activeStatusRequestSpatialConsequence, statusRequestRearEdgeCuePresentation, activeChangeRequest, golfBallDangerState, nearestRecoverableBall, state, portfolioUnlocked, performanceStampsFor, masterProductOwnerUnlocked, shotCraftAimPreview, inputCopy, keyboardBindingLabel, keyboardMovementCopy, drawCachedAtlasCell, drawFieldIcon, movementInput, sprintHeld, lookBackState, cameraYaw, clearanceInstruction, lookBackView, joeCutFreshness, footingHazardSignalOwner, floodlightPower, getPlayerEnvironmentState, transformCourseScreenPoint, worldToScreen, projectedGroundRadius, directionFromPlayer, activeHudPresentationFocus, joeStateBannerVisible, footingRecoveryBannerActive, stateBannerThreatCaption, emergencyAppealState, nerveHoldOwnsSignalLane, cutTraceScanOwnsSignalLane, cutTraceOwnsSignalLane, listeningSearchReadOwnsSignalLane, deliveryAwardDeferredByCriticalFocus, joeBarkVisible, practiceDrillActive, practiceShotLocked, golfBallShotPlan, golfBallAimTarget, worldContextCueState, collisionContactActivelyRefreshed, rearImmediateRouteHandoffPresentation, gameplayReadability, drawShadowJoeSprite, spatialViewEnabled, spatialCourseReady, drawText, fittedTextSize, strokeRect, polygon, render, reactiveScoreState } = env;
  function movementFeedbackState() {
    const input = movementInput();
    const afterglowDuration =
      state.hole.moveHintDuration ||
      movementFeedbackAfterglowDuration();
    const moving =
      Math.hypot(
        input.x,
        input.y,
      ) > 0.12;
    const inputLeft =
      input.x < -0.12 ||
      (
        state.hole.moveHintTimer > 0 &&
        state.hole.moveVector.x < 0
      );
    const inputRight =
      input.x > 0.12 ||
      (
        state.hole.moveHintTimer > 0 &&
        state.hole.moveVector.x > 0
      );
    const inputForward =
      input.y > 0.12 ||
      (
        state.hole.moveHintTimer > 0 &&
        state.hole.moveVector.y > 0
      );
    const inputBack =
      input.y < -0.12 ||
      (
        state.hole.moveHintTimer > 0 &&
        state.hole.moveVector.y < 0
      );
    const escapeOverride = Boolean(
      collisionContactActivelyRefreshed() &&
      state.hole.blockedEscape
    );
    const recovery = state.hole.navigationGuide.collisionRecovery;
    const escapeCopy = Math.abs(cameraYaw()) > 0.001 && recovery
      ? clearanceInstruction(recovery).replace("AHEAD", "FORWARD")
      : state.hole.blockedEscape || "";
    const footingRecovery =
      state.hole
        .footingRecoveryTimer > 0 &&
      !state.hole.environment
        ?.footingHazard &&
      !state.hole.environment?.sand;
    const left = escapeOverride
      ? escapeCopy.includes("LEFT")
      : inputLeft;
    const right = escapeOverride
      ? escapeCopy.includes("RIGHT")
      : inputRight;
    const forward = escapeOverride
      ? escapeCopy.includes("FORWARD")
      : inputForward;
    const back = escapeOverride
      ? escapeCopy.includes("BACK")
      : inputBack;
    const afterglow = escapeOverride
      ? clamp(
          state.hole.blockedTimer /
            0.24,
          0,
          1,
        )
      : moving
        ? 1
        : clamp(
            state.hole.moveHintTimer /
              afterglowDuration,
            0,
            1,
          );
    const visible = Boolean(
      afterglow > 0.01 &&
      (
        left ||
        right ||
        forward ||
        back
      )
    );
    const label =
      escapeOverride || !moving
      ? null
      : state.hole.environment?.sand
        ? state.hole.crouched
          ? "CROUCHING IN SAND \u2014 TRACKED"
          : sprintHeld()
            ? "SPRINTING IN SAND \u2014 VERY LOUD"
            : "WADING BUNKER SAND"
        : state.hole.crouched
          ? "CROUCH WALK \u2014 QUIET"
          : sprintHeld()
            ? "SPRINTING \u2014 LOUD"
            : "RUNNING";
    const contextCue =
      worldContextCueState();
    const displacedByContextCue =
      Boolean(
        label &&
        contextCue.kind !== "none"
      );
    const labelDeferredByJoeBark =
      Boolean(
        label &&
        joeBarkVisible()
      );
    const labelDeferredByFooting =
      label
        ? footingHazardSignalOwner()
        : null;
    const labelDeferredBy =
      labelDeferredByJoeBark
        ? "joe_bark"
        : labelDeferredByFooting;
    return {
      visible,
      moving,
      afterglow,
      afterglowDuration,
      afterglowMode:
        afterglowDuration ===
          FOOTING_FEEDBACK_AFTERGLOW_DURATION
          ? "quick_footing_correction"
          : "standard_direction_echo",
      label,
      labelVisible:
        Boolean(label) &&
        !labelDeferredBy,
      labelDeferredBy,
      labelOffsetY:
        displacedByContextCue
          ? 116
          : 68,
      displacedByContextCue,
      contextCueKind:
        contextCue.kind,
      footingRecovery,
      footingRecoveryKind:
        footingRecovery
          ? state.hole
              .footingRecoveryKind
          : null,
      escapeOverride,
      attemptedDirections: {
        left: inputLeft,
        right: inputRight,
        forward: inputForward,
        back: inputBack,
      },
      directions: {
        left,
        right,
        forward,
        back,
      },
      presentation: escapeOverride
        ? "collision_escape_override"
        : labelDeferredBy
          ? "live_input_chevrons_with_label_deferred"
        : moving
          ? "live_input_with_chevrons"
          : visible
            ? "directional_afterglow_only"
            : "hidden",
    };
  }

  /**
   * Keeps short corrections crisp while slow footing already lengthens the
   * physical response. Ordinary terrain retains the established readable echo.
   */
  function movementFeedbackAfterglowDuration() {
    return state.hole.environment
      ?.footingHazard
      ? FOOTING_FEEDBACK_AFTERGLOW_DURATION
      : MOVEMENT_FEEDBACK_AFTERGLOW_DURATION;
  }

  function drawMovementFeedback(walkBob) {
    const feedback =
      movementFeedbackState();
    if (!feedback.visible) {
      return;
    }

    const centerX = WIDTH * 0.5;
    const centerY = HEIGHT * 0.52 + walkBob;
    const pulse =
      (
        state.reducedMotion
          ? 0.76
          : 0.55 +
            (
              Math.sin(
                state.time * 10,
              ) + 1
            ) * 0.2
      ) *
      feedback.afterglow;
    env.ctx.save();
    env.ctx.strokeStyle = feedback.escapeOverride
      ? `rgba(239,126,69,${Math.max(
          0.72,
          pulse,
        )})`
      : feedback.footingRecovery
        ? `rgba(168,222,176,${Math.max(
            0.68,
            pulse,
          )})`
      : `rgba(226,210,148,${pulse})`;
    env.ctx.lineWidth =
      1.5 +
      feedback.afterglow * 1.5;
    if (feedback.directions.forward) {
      env.ctx.beginPath();
      env.ctx.moveTo(centerX - 14, centerY - 30);
      env.ctx.lineTo(centerX, centerY - 44);
      env.ctx.lineTo(centerX + 14, centerY - 30);
      env.ctx.stroke();
    }
    if (feedback.directions.back) {
      env.ctx.beginPath();
      env.ctx.moveTo(centerX - 14, centerY + 30);
      env.ctx.lineTo(centerX, centerY + 44);
      env.ctx.lineTo(centerX + 14, centerY + 30);
      env.ctx.stroke();
    }
    if (feedback.directions.left) {
      env.ctx.beginPath();
      env.ctx.moveTo(centerX - 30, centerY - 14);
      env.ctx.lineTo(centerX - 44, centerY);
      env.ctx.lineTo(centerX - 30, centerY + 14);
      env.ctx.stroke();
    }
    if (feedback.directions.right) {
      env.ctx.beginPath();
      env.ctx.moveTo(centerX + 30, centerY - 14);
      env.ctx.lineTo(centerX + 44, centerY);
      env.ctx.lineTo(centerX + 30, centerY + 14);
      env.ctx.stroke();
    }
    if (feedback.labelVisible) {
      drawText(
        feedback.label,
        centerX,
        centerY +
          feedback.labelOffsetY,
        12,
        feedback.footingRecovery
          ? "#a8deb0"
          : "#dfd29c",
        "center",
        true,
      );
    }
    env.ctx.restore();
  }

  function drawMowerWorldParticles(
    layer,
  ) {
    const particles =
      state.hole.worldParticles;
    const quality =
      effectQualityScale();
    for (
      let index = 0;
      index < particles.length;
      index += 1
    ) {
      const particle =
        particles[index];
      if (
        particle.kind !==
          "mower_spark" &&
        (
          quality < 0.55
            ? index % 2 !== 0
            : quality < 0.85 &&
              index % 4 === 0
        )
      ) {
        continue;
      }
      if (
        particle.layer !== layer
      ) {
        continue;
      }
      const point =
        worldToScreen(
          particle.x,
          particle.y,
        );
      if (
        !point.visible ||
        point.x < -180 ||
        point.x >
          WIDTH + 180
      ) {
        continue;
      }
      const progress = clamp(
        particle.age /
          particle.duration,
        0,
        1,
      );
      const fadeIn =
        smoothstep(
          clamp(
            particle.age /
              0.08,
            0,
            1,
          ),
        );
      const alpha =
        fadeIn *
        (
          1 -
          smoothstep(progress)
        );
      const screenX =
        point.x;
      const screenY =
        point.y -
        particle.z *
          point.pixelsPerMeter;
      const size = clamp(
        particle.sizeMeters *
          point.pixelsPerMeter,
        particle.kind ===
          "grass_dust"
          ? 3
          : 1,
        particle.kind ===
          "grass_dust"
          ? 34
          : 8,
      );
      env.ctx.save();
      env.ctx.translate(
        Math.round(screenX),
        Math.round(screenY),
      );
      if (
        particle.kind ===
        "grass_dust"
      ) {
        env.ctx.globalCompositeOperation =
          "screen";
        const puff =
          env.ctx.createRadialGradient(
            0,
            0,
            0,
            0,
            0,
            size,
          );
        puff.addColorStop(
          0,
          `rgba(169,176,111,${
            alpha * 0.18
          })`,
        );
        puff.addColorStop(
          0.48,
          `rgba(91,108,62,${
            alpha * 0.1
          })`,
        );
        puff.addColorStop(
          1,
          "rgba(55,75,43,0)",
        );
        env.ctx.scale(
          1.45,
          0.58,
        );
        env.ctx.fillStyle = puff;
        env.ctx.beginPath();
        env.ctx.arc(
          0,
          0,
          size,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
      } else if (
        particle.kind ===
        "mower_spark"
      ) {
        env.ctx.rotate(
          particle.rotation,
        );
        env.ctx.globalCompositeOperation =
          "screen";
        env.ctx.strokeStyle =
          `rgba(255,117,38,${
            alpha * 0.36
          })`;
        env.ctx.lineWidth =
          Math.max(
            2,
            size * 2.2,
          );
        env.ctx.beginPath();
        env.ctx.moveTo(
          -size *
            particle.length *
            0.5,
          0,
        );
        env.ctx.lineTo(
          size *
            particle.length *
            0.5,
          0,
        );
        env.ctx.stroke();
        env.ctx.strokeStyle =
          `${particle.color}${Math.round(
            alpha * 255,
          )
            .toString(16)
            .padStart(2, "0")}`;
        env.ctx.lineWidth =
          Math.max(1, size);
        env.ctx.beginPath();
        env.ctx.moveTo(
          -size *
            particle.length *
            0.5,
          0,
        );
        env.ctx.lineTo(
          size *
            particle.length *
            0.5,
          0,
        );
        env.ctx.stroke();
      } else if (
        particle.kind ===
        "wet_clipping"
      ) {
        env.ctx.rotate(
          particle.rotation,
        );
        env.ctx.globalAlpha = alpha;
        env.ctx.fillStyle =
          particle.color;
        env.ctx.beginPath();
        env.ctx.ellipse(
          0,
          0,
          Math.max(
            1,
            size * 0.72,
          ),
          Math.max(
            1,
            size * 1.55,
          ),
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
        env.ctx.fillStyle =
          `rgba(226,244,220,${
            alpha * 0.72
          })`;
        env.ctx.fillRect(
          -1,
          -size * 0.75,
          1,
          Math.max(
            1,
            size * 0.6,
          ),
        );
      } else if (
        particle.kind ===
        "sand_shard"
      ) {
        env.ctx.rotate(
          particle.rotation,
        );
        env.ctx.globalAlpha = alpha;
        env.ctx.fillStyle =
          particle.color;
        env.ctx.fillRect(
          -size,
          -size * 0.45,
          size * 2,
          Math.max(
            1,
            size * 0.9,
          ),
        );
        env.ctx.fillStyle =
          `rgba(241,213,151,${
            alpha * 0.46
          })`;
        env.ctx.fillRect(
          -size * 0.45,
          -size * 0.45,
          size * 0.72,
          1,
        );
      } else {
        env.ctx.rotate(
          particle.landed
            ? particle.rotation *
              0.2
            : particle.rotation,
        );
        env.ctx.globalAlpha = alpha;
        env.ctx.strokeStyle =
          "rgba(24,38,15,0.72)";
        env.ctx.lineWidth =
          Math.max(
            2,
            size * 1.8,
          );
        env.ctx.beginPath();
        env.ctx.moveTo(
          -size *
            particle.length *
            0.5,
          0,
        );
        env.ctx.quadraticCurveTo(
          0,
          -size *
            (
              particle.landed
                ? 0.2
                : 0.75
            ),
          size *
            particle.length *
            0.5,
          0,
        );
        env.ctx.stroke();
        env.ctx.strokeStyle =
          particle.color;
        env.ctx.lineWidth =
          Math.max(1, size);
        env.ctx.beginPath();
        env.ctx.moveTo(
          -size *
            particle.length *
            0.5,
          0,
        );
        env.ctx.quadraticCurveTo(
          0,
          -size *
            (
              particle.landed
                ? 0.2
                : 0.75
            ),
          size *
            particle.length *
            0.5,
          0,
        );
        env.ctx.stroke();
        env.ctx.strokeStyle =
          `rgba(229,221,137,${
            alpha * 0.46
          })`;
        env.ctx.lineWidth = 1;
        env.ctx.beginPath();
        env.ctx.moveTo(
          -size *
            particle.length *
            0.18,
          -1,
        );
        env.ctx.lineTo(
          size *
            particle.length *
            0.28,
          -1,
        );
        env.ctx.stroke();
      }
      env.ctx.restore();
    }
  }

  /**
   * Projects the same coarse or precise area Joe is currently checking onto
   * the ground plane. Physical entities render afterward and remain solid.
   */
  function drawStatusRequestSpatialFootprint() {
    const consequence =
      activeStatusRequestSpatialConsequence();
    if (!consequence) {
      return;
    }
    const footprint =
      projectedGroundRadius(
        consequence.target,
        consequence.radiusMeters,
      );
    if (
      !footprint.point.visible ||
      footprint.point.x < -180 ||
      footprint.point.x > WIDTH + 180
    ) {
      return;
    }
    const escalated =
      consequence.outcome ===
      "escalated";
    const pulse = state.reducedMotion
      ? 0
      : Math.sin(
          state.hole.elapsed *
            (escalated ? 7.2 : 4.4),
        ) *
        0.045;
    const radiusX =
      footprint.radiusX *
      (1 + pulse);
    const radiusY =
      footprint.radiusY *
      (1 + pulse);
    const rgb = escalated
      ? "222,91,55"
      : "111,194,157";
    env.ctx.save();
    env.ctx.fillStyle =
      `rgba(${rgb},${escalated ? 0.105 : 0.105})`;
    env.ctx.beginPath();
    env.ctx.ellipse(
      footprint.point.x,
      footprint.point.y,
      radiusX,
      radiusY,
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    env.ctx.save();
    env.ctx.beginPath();
    env.ctx.ellipse(
      footprint.point.x,
      footprint.point.y,
      radiusX,
      radiusY,
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.clip();
    env.ctx.strokeStyle =
      `rgba(${rgb},${escalated ? 0.44 : 0.42})`;
    env.ctx.lineWidth = Math.max(
      1,
      footprint.point.scale * 1.25,
    );
    if (!escalated) {
      env.ctx.setLineDash([5, 5]);
    }
    const divisions = escalated
      ? 2
      : 4;
    for (
      let index = 1;
      index < divisions;
      index += 1
    ) {
      const ratio =
        index / divisions * 2 - 1;
      env.ctx.beginPath();
      env.ctx.moveTo(
        footprint.point.x +
          radiusX * ratio,
        footprint.point.y -
          radiusY,
      );
      env.ctx.lineTo(
        footprint.point.x +
          radiusX * ratio,
        footprint.point.y +
          radiusY,
      );
      env.ctx.stroke();
      env.ctx.beginPath();
      env.ctx.moveTo(
        footprint.point.x -
          radiusX,
        footprint.point.y +
          radiusY * ratio,
      );
      env.ctx.lineTo(
        footprint.point.x +
          radiusX,
        footprint.point.y +
          radiusY * ratio,
      );
      env.ctx.stroke();
    }
    env.ctx.restore();
    env.ctx.setLineDash(
      escalated
        ? []
        : [7, 5],
    );
    env.ctx.strokeStyle =
      `rgba(${rgb},${escalated ? 0.88 : 0.82})`;
    env.ctx.lineWidth = escalated
      ? 2.4
      : 1.7;
    env.ctx.beginPath();
    env.ctx.ellipse(
      footprint.point.x,
      footprint.point.y,
      radiusX,
      radiusY,
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();
    env.ctx.setLineDash([]);
    if (escalated) {
      env.ctx.strokeStyle =
        `rgba(${rgb},0.72)`;
      env.ctx.lineWidth = 1.4;
      env.ctx.beginPath();
      env.ctx.moveTo(
        footprint.point.x -
          radiusX * 0.58,
        footprint.point.y,
      );
      env.ctx.lineTo(
        footprint.point.x +
          radiusX * 0.58,
        footprint.point.y,
      );
      env.ctx.moveTo(
        footprint.point.x,
        footprint.point.y -
          radiusY * 0.72,
      );
      env.ctx.lineTo(
        footprint.point.x,
        footprint.point.y +
          radiusY * 0.72,
      );
      env.ctx.stroke();
    }
    env.ctx.restore();
  }

  /**
   * Keeps a coarsely rounded Status Request location readable when its center
   * falls just behind the fixed forward camera. The cue owns only the spatial
   * consequence; collision and objective routing retain their action lanes.
   */
  function drawStatusRequestRearEdgeCue() {
    const consequence =
      activeStatusRequestSpatialConsequence();
    const presentation =
      statusRequestRearEdgeCuePresentation(
        consequence,
      );
    if (
      !consequence ||
      !presentation?.visible
    ) {
      return;
    }
    const escalated =
      consequence.outcome ===
      "escalated";
    const rgb = escalated
      ? "222,91,55"
      : "111,194,157";
    const centerX =
      presentation.centerX;
    const arcCenterY =
      presentation.arcCenterY;
    const radiusX = escalated
      ? 78
      : 118;
    const radiusY = escalated
      ? 27
      : 36;
    const label =
      presentation.label;
    const panelWidth = clamp(
      label.length * 6.4 + 34,
      248,
      360,
    );
    const panelY =
      presentation.panelY;
    env.ctx.save();
    env.ctx.fillStyle =
      "rgba(2,9,6,0.9)";
    env.ctx.fillRect(
      centerX - panelWidth * 0.5,
      panelY,
      panelWidth,
      28,
    );
    strokeRect(
      centerX - panelWidth * 0.5,
      panelY,
      panelWidth,
      28,
      consequence.color,
      1.5,
    );
    drawText(
      label,
      centerX,
      panelY + 18,
      fittedTextSize(
        label,
        10,
        panelWidth - 22,
        8,
        true,
      ),
      consequence.color,
      "center",
      true,
    );
    env.ctx.fillStyle =
      `rgba(${rgb},0.08)`;
    env.ctx.strokeStyle =
      `rgba(${rgb},0.72)`;
    env.ctx.lineWidth = escalated
      ? 2.2
      : 1.7;
    env.ctx.setLineDash(
      escalated
        ? []
        : [7, 5],
    );
    env.ctx.beginPath();
    env.ctx.ellipse(
      centerX,
      arcCenterY,
      radiusX,
      radiusY,
      0,
      Math.PI,
      Math.PI * 2,
    );
    env.ctx.lineTo(
      centerX + radiusX,
      arcCenterY + 22,
    );
    env.ctx.lineTo(
      centerX - radiusX,
      arcCenterY + 22,
    );
    env.ctx.closePath();
    env.ctx.fill();
    env.ctx.stroke();
    env.ctx.setLineDash([]);
    env.ctx.fillStyle =
      consequence.color;
    polygon([
      [centerX, panelY - 9],
      [centerX - 7, panelY + 1],
      [centerX + 7, panelY + 1],
    ]);
    env.ctx.restore();
  }

  function drawWorldEffects() {
    const hole = state.hole;
    for (const effect of hole.worldEffects) {
      const point = worldToScreen(effect.x, effect.y);
      if (!point.visible || point.x < -140 || point.x > WIDTH + 140) {
        continue;
      }
      const progress = clamp(effect.age / effect.duration, 0, 1);
      const alpha = 1 - smoothstep(progress);
      const scale = clamp(point.scale, 0.62, 1.8);
      env.ctx.save();
      if (effect.kind === "sound") {
        env.ctx.strokeStyle = `rgba(226,178,76,${0.68 * alpha})`;
        env.ctx.lineWidth = Math.max(1, 3 * scale * (1 - progress * 0.5));
        for (let ring = 0; ring < 3; ring += 1) {
          const radius = (18 + ring * 15 + progress * 64) * scale;
          env.ctx.beginPath();
          env.ctx.ellipse(point.x, point.y - 5 * scale, radius, radius * 0.34, 0, 0, Math.PI * 2);
          env.ctx.stroke();
        }
      } else if (effect.kind === "ball_impact") {
        const impact =
          1 - smoothstep(progress);
        const impactX = clamp(
          point.x,
          492,
          WIDTH - 326,
        );
        env.ctx.fillStyle =
          effect.color ||
          `rgba(238,231,196,${impact})`;
        env.ctx.globalAlpha = impact;
        env.ctx.fillRect(
          Math.round(impactX - 3 * scale),
          Math.round(point.y - 7 * scale),
          Math.max(3, Math.round(6 * scale)),
          Math.max(3, Math.round(6 * scale)),
        );
        env.ctx.globalAlpha = 1;
        env.ctx.strokeStyle = effect.blocked
          ? `rgba(235,174,83,${impact * 0.92})`
          : `rgba(231,185,77,${impact * 0.86})`;
        env.ctx.lineWidth = Math.max(1, 2 * scale);
        for (let ray = 0; ray < 8; ray += 1) {
          const angle =
            ray / 8 * Math.PI * 2;
          const reach =
            (12 + progress * 38) * scale;
          env.ctx.beginPath();
          env.ctx.moveTo(
            impactX +
              Math.cos(angle) * 7 * scale,
            point.y -
              4 * scale +
              Math.sin(angle) * 3 * scale,
          );
          env.ctx.lineTo(
            impactX + Math.cos(angle) * reach,
            point.y -
              4 * scale +
              Math.sin(angle) * reach * 0.42,
          );
          env.ctx.stroke();
        }
      } else if (
        effect.kind === "ball_settle"
      ) {
        env.ctx.strokeStyle =
          `rgba(226,220,180,${
            alpha * 0.62
          })`;
        env.ctx.lineWidth = Math.max(
          1,
          1.5 * scale,
        );
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x,
          point.y - 2 * scale,
          (7 + progress * 11) * scale,
          (2.5 + progress * 4) * scale,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
      } else if (
        effect.kind === "shot_craft"
      ) {
        const pulse =
          state.reducedMotion
            ? 1
            : 0.82 +
              Math.sin(
                progress * Math.PI * 3,
              ) *
                0.18;
        const craftColor =
          effect.color || "#8fd3a5";
        env.ctx.globalAlpha = alpha;
        env.ctx.strokeStyle = craftColor;
        env.ctx.lineWidth = Math.max(
          1,
          2 * scale,
        );
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x,
          point.y - 3 * scale,
          13 * scale * pulse,
          5 * scale * pulse,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
        drawText(
          effect.label,
          clamp(
            point.x,
            555,
            WIDTH - 390,
          ),
          point.y - 22 * scale,
          Math.max(8, 10 * scale),
          craftColor,
          "center",
          true,
        );
      } else if (effect.kind === "trail_found") {
        env.ctx.strokeStyle = `rgba(219,91,48,${0.82 * alpha})`;
        env.ctx.lineWidth = Math.max(1, 3 * scale);
        for (let ring = 0; ring < 3; ring += 1) {
          const radius =
            (12 + ring * 10 + progress * 34) *
            scale;
          env.ctx.beginPath();
          env.ctx.ellipse(
            point.x,
            point.y,
            radius,
            radius * 0.24,
            0,
            0,
            Math.PI * 2,
          );
          env.ctx.stroke();
        }
      } else if (
        effect.kind === "trail_cold"
      ) {
        env.ctx.strokeStyle =
          `rgba(151,207,159,${
            0.76 * alpha
          })`;
        env.ctx.lineWidth = Math.max(
          1,
          2.4 * scale,
        );
        env.ctx.setLineDash([
          7 * scale,
          6 * scale,
        ]);
        for (
          let ring = 0;
          ring < 3;
          ring += 1
        ) {
          const radius =
            (
              34 +
              ring * 14 +
              progress * 42
            ) *
            scale;
          env.ctx.beginPath();
          env.ctx.ellipse(
            point.x,
            point.y,
            radius,
            radius * 0.22,
            0,
            0,
            Math.PI * 2,
          );
          env.ctx.stroke();
        }
        env.ctx.setLineDash([]);
        env.ctx.strokeStyle =
          `rgba(226,169,82,${
            0.68 * alpha
          })`;
        env.ctx.lineWidth = Math.max(
          1,
          2 * scale,
        );
        const split =
          (12 + progress * 19) *
          scale;
        env.ctx.beginPath();
        env.ctx.moveTo(
          point.x - split - 18 * scale,
          point.y - 2 * scale,
        );
        env.ctx.lineTo(
          point.x - split,
          point.y,
        );
        env.ctx.moveTo(
          point.x + split,
          point.y,
        );
        env.ctx.lineTo(
          point.x + split + 18 * scale,
          point.y - 2 * scale,
        );
        env.ctx.stroke();
      } else if (
        effect.kind === "cut_trace"
      ) {
        env.ctx.strokeStyle =
          `rgba(202,222,126,${
            0.78 * alpha
          })`;
        env.ctx.lineWidth = Math.max(
          1,
          2 * scale,
        );
        env.ctx.setLineDash([
          5 * scale,
          4 * scale,
        ]);
        for (
          let ring = 0;
          ring < 3;
          ring += 1
        ) {
          const radius =
            (
              12 +
              ring * 9 +
              progress * 25
            ) *
            scale;
          env.ctx.beginPath();
          env.ctx.ellipse(
            point.x,
            point.y,
            radius,
            radius * 0.25,
            0,
            0,
            Math.PI * 2,
          );
          env.ctx.stroke();
        }
        env.ctx.setLineDash([]);
        env.ctx.fillStyle =
          `rgba(230,224,135,${
            0.86 * alpha
          })`;
        const lockSize =
          Math.max(
            2,
            4 * scale,
          );
        env.ctx.fillRect(
          point.x -
            lockSize * 0.5,
          point.y -
            lockSize * 0.5,
          lockSize,
          lockSize,
        );
      } else if (
        effect.kind ===
          "cadence_read"
      ) {
        env.ctx.strokeStyle =
          `rgba(121,215,181,${
            0.82 * alpha
          })`;
        env.ctx.lineWidth = Math.max(
          1,
          2.2 * scale,
        );
        env.ctx.setLineDash([
          7 * scale,
          5 * scale,
        ]);
        for (
          let ring = 0;
          ring < 3;
          ring += 1
        ) {
          const radius =
            (
              12 +
              ring * 10 +
              progress * 28
            ) *
            scale;
          env.ctx.beginPath();
          env.ctx.ellipse(
            point.x,
            point.y,
            radius,
            radius * 0.25,
            0,
            0,
            Math.PI * 2,
          );
          env.ctx.stroke();
        }
        env.ctx.setLineDash([]);
        env.ctx.fillStyle =
          `rgba(184,238,216,${
            0.8 * alpha
          })`;
        const markerSize =
          Math.max(
            3,
            5 * scale,
          );
        polygon([
          [
            point.x,
            point.y -
              markerSize,
          ],
          [
            point.x +
              markerSize,
            point.y,
          ],
          [
            point.x,
            point.y +
              markerSize,
          ],
          [
            point.x -
              markerSize,
            point.y,
          ],
        ]);
      } else if (
        effect.kind ===
          "field_signal_breakaway"
      ) {
        env.ctx.strokeStyle =
          `rgba(225,173,89,${
            0.76 * alpha
          })`;
        env.ctx.lineWidth = Math.max(
          1,
          2.2 * scale,
        );
        env.ctx.setLineDash([
          7 * scale,
          6 * scale,
        ]);
        for (
          let ring = 0;
          ring < 3;
          ring += 1
        ) {
          const radius =
            (
              54 +
              ring * 12 -
              progress * 24
            ) *
            scale;
          env.ctx.beginPath();
          env.ctx.ellipse(
            point.x,
            point.y,
            radius,
            radius * 0.2,
            0,
            0,
            Math.PI * 2,
          );
          env.ctx.stroke();
        }
        env.ctx.setLineDash([]);
        env.ctx.strokeStyle =
          `rgba(132,201,168,${
            0.9 * alpha
          })`;
        env.ctx.lineWidth = Math.max(
          1,
          3 * scale,
        );
        const shieldRadius =
          (13 + progress * 14) *
          scale;
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x,
          point.y,
          shieldRadius,
          shieldRadius * 0.26,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
        const fold =
          (9 + progress * 10) * scale;
        env.ctx.fillStyle =
          `rgba(221,241,207,${
            0.82 * alpha
          })`;
        polygon([
          [point.x - fold, point.y],
          [point.x, point.y + 6 * scale],
          [point.x + fold, point.y],
          [point.x, point.y - 3 * scale],
        ]);
      } else if (
        effect.kind ===
          "counter_route"
      ) {
        env.ctx.strokeStyle =
          `rgba(228,183,92,${
            0.82 * alpha
          })`;
        env.ctx.lineWidth = Math.max(
          1,
          2.3 * scale,
        );
        env.ctx.setLineDash([
          8 * scale,
          5 * scale,
        ]);
        for (
          let lane = 0;
          lane < 3;
          lane += 1
        ) {
          const spread =
            (
              18 +
              lane * 10 +
              progress * 34
            ) *
            scale;
          env.ctx.beginPath();
          env.ctx.moveTo(
            point.x - spread,
            point.y +
              lane *
                3 *
                scale,
          );
          env.ctx.lineTo(
            point.x + spread,
            point.y +
              lane *
                3 *
                scale,
          );
          env.ctx.stroke();
        }
        env.ctx.setLineDash([]);
        env.ctx.fillStyle =
          `rgba(203,224,128,${
            0.76 * alpha
          })`;
        const laneWidth =
          (
            7 +
            progress * 10
          ) *
          scale;
        polygon([
          [
            point.x -
              laneWidth,
            point.y -
              5 * scale,
          ],
          [
            point.x -
              laneWidth -
              11 * scale,
            point.y,
          ],
          [
            point.x -
              laneWidth,
            point.y +
              5 * scale,
          ],
        ]);
        polygon([
          [
            point.x +
              laneWidth,
            point.y -
              5 * scale,
          ],
          [
            point.x +
              laneWidth +
              11 * scale,
            point.y,
          ],
          [
            point.x +
              laneWidth,
            point.y +
              5 * scale,
          ],
        ]);
      } else if (
        effect.kind ===
          "cover_audit"
      ) {
        const arriving =
          effect.phase ===
          "investigate";
        const pulse = state.reducedMotion
          ? 0.45
          : 0.36 +
            Math.sin(
              effect.age *
                (arriving ? 12 : 7),
            ) *
              0.16;
        env.ctx.strokeStyle = arriving
          ? `rgba(238,116,72,${(0.72 + pulse * 0.18) * alpha})`
          : `rgba(220,176,92,${(0.58 + pulse * 0.2) * alpha})`;
        env.ctx.lineWidth = Math.max(
          1,
          (arriving ? 2.8 : 2) *
            scale,
        );
        env.ctx.setLineDash([
          8 * scale,
          5 * scale,
        ]);
        for (
          let ring = 0;
          ring < 2;
          ring += 1
        ) {
          const radius =
            (
              18 +
              ring * 13 +
              progress *
                (arriving ? 48 : 28)
            ) *
            scale;
          env.ctx.beginPath();
          env.ctx.ellipse(
            point.x,
            point.y,
            radius,
            radius * 0.22,
            0,
            0,
            Math.PI * 2,
          );
          env.ctx.stroke();
        }
        env.ctx.setLineDash([]);
        env.ctx.fillStyle = arriving
          ? `rgba(248,154,91,${0.7 * alpha})`
          : `rgba(238,207,129,${0.62 * alpha})`;
        for (
          let tooth = 0;
          tooth < 7;
          tooth += 1
        ) {
          const offset =
            (tooth - 3) * 9 * scale;
          polygon([
            [
              point.x + offset -
                4 * scale,
              point.y -
                (13 + progress * 12) *
                  scale,
            ],
            [
              point.x + offset,
              point.y -
                (22 + progress * 18) *
                  scale,
            ],
            [
              point.x + offset +
                4 * scale,
              point.y -
                (13 + progress * 12) *
                  scale,
            ],
          ]);
        }
      } else if (
        effect.kind ===
          "blindside_open"
      ) {
        env.ctx.strokeStyle =
          `rgba(117,205,169,${
            0.72 * alpha
          })`;
        env.ctx.lineWidth = Math.max(
          1,
          2 * scale,
        );
        env.ctx.setLineDash([
          7 * scale,
          6 * scale,
        ]);
        const radius =
          (
            18 +
            progress * 42
          ) *
          scale;
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x,
          point.y,
          radius,
          radius * 0.22,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
        env.ctx.setLineDash([]);
        env.ctx.fillStyle =
          `rgba(202,240,220,${
            0.74 * alpha
          })`;
        polygon([
          [
            point.x -
              18 * scale,
            point.y -
              5 * scale,
          ],
          [
            point.x -
              30 * scale,
            point.y,
          ],
          [
            point.x -
              18 * scale,
            point.y +
              5 * scale,
          ],
        ]);
        polygon([
          [
            point.x +
              18 * scale,
            point.y -
              5 * scale,
          ],
          [
            point.x +
              30 * scale,
            point.y,
          ],
          [
            point.x +
              18 * scale,
            point.y +
              5 * scale,
          ],
        ]);
      } else if (
        effect.kind ===
          "blindside_transfer"
      ) {
        env.ctx.strokeStyle =
          `rgba(119,211,173,${
            0.82 * alpha
          })`;
        env.ctx.lineWidth = Math.max(
          1,
          2.4 * scale,
        );
        for (
          let ring = 0;
          ring < 3;
          ring += 1
        ) {
          const radius =
            (
              18 +
              ring * 12 +
              progress * 32
            ) *
            scale;
          env.ctx.beginPath();
          env.ctx.ellipse(
            point.x,
            point.y,
            radius,
            radius * 0.2,
            0,
            0,
            Math.PI * 2,
          );
          env.ctx.stroke();
        }
        env.ctx.fillStyle =
          `rgba(219,244,224,${
            0.8 * alpha
          })`;
        const lift =
          (
            10 +
            progress * 18
          ) *
          scale;
        for (
          let side = -1;
          side <= 1;
          side += 2
        ) {
          polygon([
            [
              point.x +
                side *
                  lift,
              point.y -
                7 * scale,
            ],
            [
              point.x +
                side *
                  (
                    lift +
                    12 * scale
                  ),
              point.y,
            ],
            [
              point.x +
                side *
                  lift,
              point.y +
                7 * scale,
            ],
          ]);
        }
      } else if (effect.kind === "sprinkler") {
        env.ctx.strokeStyle = `rgba(122,205,202,${0.58 * Math.min(1, effect.age * 2) * alpha})`;
        env.ctx.lineWidth = Math.max(1, 2 * scale);
        for (let stream = 0; stream < 7; stream += 1) {
          const phase = effect.age * 2.8 + stream * 0.62;
          const reach = (42 + stream * 8) * scale;
          env.ctx.beginPath();
          env.ctx.moveTo(point.x, point.y);
          env.ctx.quadraticCurveTo(
            point.x + Math.cos(phase) * reach * 0.62,
            point.y - (50 + stream * 5) * scale,
            point.x + Math.cos(phase) * reach,
            point.y - 4 * scale,
          );
          env.ctx.stroke();
        }
      } else if (effect.kind === "mower_sputter") {
        env.ctx.strokeStyle =
          `rgba(118,205,196,${0.76 * alpha})`;
        env.ctx.lineWidth = Math.max(1, 2 * scale);
        for (let splash = 0; splash < 9; splash += 1) {
          const splashSeed =
            hash(effect.seed + splash * 27.4);
          const side =
            splash % 2 === 0 ? -1 : 1;
          const reach =
            (12 + splashSeed * 36 + progress * 22) *
            scale;
          env.ctx.beginPath();
          env.ctx.moveTo(
            point.x + side * 5 * scale,
            point.y - 2 * scale,
          );
          env.ctx.quadraticCurveTo(
            point.x + side * reach * 0.56,
            point.y -
              (18 + splashSeed * 22) *
                scale,
            point.x + side * reach,
            point.y + 2 * scale,
          );
          env.ctx.stroke();
        }
        env.ctx.fillStyle =
          `rgba(212,233,213,${0.42 * alpha})`;
        for (let puff = 0; puff < 4; puff += 1) {
          const puffSize =
            (5 + puff * 4 + progress * 13) *
            scale;
          env.ctx.beginPath();
          env.ctx.arc(
            point.x +
              (puff - 1.5) *
                8 *
                scale,
            point.y -
              (38 + puff * 6 + progress * 28) *
                scale,
            puffSize,
            0,
            Math.PI * 2,
          );
          env.ctx.fill();
        }
      } else if (
        effect.kind === "sand_entry" ||
        effect.kind === "sand_churn"
      ) {
        const churn =
          effect.kind ===
          "sand_churn";
        const particleCount =
          churn ? 18 : 11;
        env.ctx.strokeStyle =
          `rgba(218,170,94,${0.58 * alpha})`;
        env.ctx.lineWidth = Math.max(
          1,
          2 * scale,
        );
        for (
          let arc = 0;
          arc < (churn ? 4 : 2);
          arc += 1
        ) {
          const radius =
            (
              10 +
              arc * 12 +
              progress *
                (churn ? 58 : 34)
            ) *
            scale;
          env.ctx.beginPath();
          env.ctx.ellipse(
            point.x,
            point.y,
            radius,
            radius * 0.22,
            0,
            Math.PI * 1.08,
            Math.PI * 1.92,
          );
          env.ctx.stroke();
        }
        for (
          let dust = 0;
          dust < particleCount;
          dust += 1
        ) {
          const dustSeed =
            hash(
              effect.seed +
                dust * 31.7,
            );
          const side =
            dust % 2 === 0
              ? -1
              : 1;
          const spread =
            (
              10 +
              dustSeed *
                (churn ? 70 : 42)
            ) *
            progress *
            scale;
          const lift =
            (
              8 +
              hash(
                dustSeed * 43,
              ) *
                (churn ? 54 : 30)
            ) *
            Math.sin(
              progress * Math.PI,
            ) *
            scale;
          const size =
            Math.max(
              1,
              (
                2 +
                hash(
                  dustSeed * 79,
                ) *
                  4
              ) *
                scale *
                (1 - progress * 0.45),
            );
          env.ctx.fillStyle =
            dust % 4 === 0
              ? `rgba(235,205,137,${0.72 * alpha})`
              : `rgba(139,98,50,${0.66 * alpha})`;
          env.ctx.fillRect(
            Math.round(
              point.x +
                side * spread,
            ),
            Math.round(
              point.y - lift,
            ),
            Math.ceil(size),
            Math.ceil(
              size * 0.72,
            ),
          );
        }
      } else if (effect.kind === "ball_recovered") {
        env.ctx.strokeStyle =
          `rgba(244,220,139,${alpha})`;
        env.ctx.lineWidth = Math.max(
          1,
          2 * scale,
        );
        for (
          let ring = 0;
          ring < 3;
          ring += 1
        ) {
          const radius =
            (8 +
              ring * 9 +
              progress * 34) *
            scale;
          env.ctx.beginPath();
          env.ctx.ellipse(
            point.x,
            point.y -
              progress * 18 * scale,
            radius,
            radius * 0.34,
            0,
            0,
            Math.PI * 2,
          );
          env.ctx.stroke();
        }
        env.ctx.fillStyle =
          `rgba(248,236,191,${alpha})`;
        env.ctx.beginPath();
        env.ctx.arc(
          point.x,
          point.y -
            (8 + progress * 34) *
              scale,
          Math.max(
            2,
            4 * scale,
          ),
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
      } else if (
        effect.kind === "change_request" ||
        effect.kind === "emergency_appeal"
      ) {
        const emergencyAppeal =
          effect.kind ===
          "emergency_appeal";
        const rayCount =
          emergencyAppeal ? 14 : 10;
        env.ctx.strokeStyle =
          emergencyAppeal
            ? `rgba(249,165,78,${0.92 * alpha})`
            : `rgba(238,124,62,${0.82 * alpha})`;
        env.ctx.lineWidth = Math.max(
          1,
          2 * scale,
        );
        for (
          let ray = 0;
          ray < rayCount;
          ray += 1
        ) {
          const angle =
            ray / rayCount *
              Math.PI *
              2 +
            effect.seed;
          const reach =
            (14 +
              progress * 56 +
              ray * 1.5) *
            scale;
          env.ctx.beginPath();
          env.ctx.moveTo(
            point.x +
              Math.cos(angle) *
                8 *
                scale,
            point.y -
              16 *
                scale +
              Math.sin(angle) *
                4 *
                scale,
          );
          env.ctx.lineTo(
            point.x +
              Math.cos(angle) *
                reach,
            point.y -
              16 *
                scale +
              Math.sin(angle) *
                reach *
                0.5,
          );
          env.ctx.stroke();
        }
        for (
          let page = 0;
          page < 7;
          page += 1
        ) {
          const pageSeed =
            hash(
              effect.seed +
                page * 31.7,
            );
          const direction =
            page % 2 === 0 ? -1 : 1;
          const pageX =
            point.x +
            direction *
              (12 +
                pageSeed * 48 +
                progress * 24) *
              scale;
          const pageY =
            point.y -
            (18 +
              pageSeed * 28 +
              progress *
                (24 + page * 3)) *
              scale;
          const pageWidth =
            (5 + pageSeed * 5) *
            scale;
          env.ctx.fillStyle =
            `rgba(235,222,184,${alpha})`;
          env.ctx.fillRect(
            pageX,
            pageY,
            pageWidth,
            pageWidth * 0.72,
          );
        }
        if (emergencyAppeal) {
          const stampWidth =
            (82 - progress * 18) *
            scale;
          const stampHeight =
            30 * scale;
          env.ctx.strokeStyle =
            `rgba(226,91,45,${0.92 * alpha})`;
          env.ctx.lineWidth = Math.max(
            2,
            4 * scale,
          );
          env.ctx.strokeRect(
            point.x - stampWidth * 0.5,
            point.y -
              30 * scale -
              stampHeight * 0.5,
            stampWidth,
            stampHeight,
          );
          drawText(
            "APPEAL",
            point.x,
            point.y - 30 * scale,
            Math.max(
              8,
              12 * scale,
            ),
            `rgba(250,187,104,${alpha})`,
            "center",
            true,
          );
        }
      } else if (
        effect.kind ===
          "crosswind_run"
      ) {
        const runProgress =
          state.reducedMotion
            ? 0.46
            : progress;
        const direction =
          state.hole.crosswind
            .direction;
        env.ctx.strokeStyle =
          `rgba(152,220,179,${0.82 * alpha})`;
        env.ctx.lineWidth = Math.max(
          1,
          2.2 * scale,
        );
        for (
          let lane = 0;
          lane < 4;
          lane += 1
        ) {
          const spread =
            (
              22 +
              lane * 13 +
              runProgress * 46
            ) *
            scale;
          const y =
            point.y -
            lane * 4 * scale;
          env.ctx.beginPath();
          env.ctx.moveTo(
            point.x -
              direction *
                spread,
            y + 6 * scale,
          );
          env.ctx.quadraticCurveTo(
            point.x,
            y - 7 * scale,
            point.x +
              direction *
                spread,
            y,
          );
          env.ctx.stroke();
        }
        env.ctx.fillStyle =
          `rgba(211,235,171,${0.76 * alpha})`;
        const arrow =
          direction *
          (
            18 +
            runProgress * 20
          ) *
          scale;
        polygon([
          [
            point.x + arrow,
            point.y - 6 * scale,
          ],
          [
            point.x +
              arrow +
              direction *
                13 * scale,
            point.y,
          ],
          [
            point.x + arrow,
            point.y + 6 * scale,
          ],
        ]);
      } else if (
        effect.kind === "status_ack" ||
        effect.kind ===
          "status_escalation"
      ) {
        const escalated =
          effect.kind ===
          "status_escalation";
        const signalProgress =
          state.reducedMotion
            ? 0.48
            : progress;
        const signalColor = escalated
          ? "222,91,55"
          : "111,194,157";
        env.ctx.strokeStyle =
          `rgba(${signalColor},${0.84 * alpha})`;
        env.ctx.lineWidth = Math.max(
          1,
          (escalated ? 3 : 2) *
            scale,
        );
        for (
          let ring = 0;
          ring < (escalated ? 4 : 3);
          ring += 1
        ) {
          const radius =
            (
              10 +
              ring * 10 +
              signalProgress *
                (escalated ? 62 : 42)
            ) *
            scale;
          env.ctx.beginPath();
          env.ctx.ellipse(
            point.x,
            point.y,
            radius,
            radius * 0.25,
            0,
            0,
            Math.PI * 2,
          );
          env.ctx.stroke();
        }
        const bracketWidth =
          (28 +
            signalProgress * 38) *
          scale;
        const bracketHeight =
          (16 +
            signalProgress * 22) *
          scale;
        env.ctx.strokeRect(
          point.x - bracketWidth * 0.5,
          point.y -
            28 * scale -
            bracketHeight * 0.5,
          bracketWidth,
          bracketHeight,
        );
        if (escalated) {
          env.ctx.beginPath();
          env.ctx.moveTo(
            point.x -
              bracketWidth * 0.5,
            point.y - 28 * scale,
          );
          env.ctx.lineTo(
            point.x +
              bracketWidth * 0.5,
            point.y - 28 * scale,
          );
          env.ctx.moveTo(
            point.x,
            point.y -
              28 * scale -
              bracketHeight * 0.5,
          );
          env.ctx.lineTo(
            point.x,
            point.y -
              28 * scale +
              bracketHeight * 0.5,
          );
          env.ctx.stroke();
        }
      } else if (effect.kind === "filing_stamp") {
        const stampScale =
          scale *
          (0.8 + progress * 0.45);
        env.ctx.strokeStyle =
          `rgba(232,173,79,${0.86 * alpha})`;
        env.ctx.lineWidth = Math.max(
          1,
          3 * scale,
        );
        for (
          let stamp = 0;
          stamp < 3;
          stamp += 1
        ) {
          const inset =
            stamp * 7 * stampScale;
          env.ctx.strokeRect(
            point.x -
              30 * stampScale +
              inset,
            point.y -
              26 * stampScale +
              inset * 0.28,
            60 * stampScale -
              inset * 2,
            28 * stampScale -
              inset * 0.55,
          );
        }
      } else if (effect.kind === "pickup") {
        env.ctx.strokeStyle = `rgba(255,214,108,${alpha})`;
        env.ctx.lineWidth = 2;
        for (let ray = 0; ray < 10; ray += 1) {
          const angle = ray / 10 * Math.PI * 2 + effect.seed;
          const inner = 12 * scale;
          const outer = (28 + progress * 54) * scale;
          env.ctx.beginPath();
          env.ctx.moveTo(point.x + Math.cos(angle) * inner, point.y + Math.sin(angle) * inner);
          env.ctx.lineTo(point.x + Math.cos(angle) * outer, point.y + Math.sin(angle) * outer);
          env.ctx.stroke();
        }
      } else if (effect.kind === "drain_open") {
        env.ctx.strokeStyle = `rgba(111,214,180,${alpha})`;
        env.ctx.lineWidth = Math.max(1, 3 * scale);
        for (let ring = 0; ring < 4; ring += 1) {
          const radius = (16 + ring * 13 + progress * 52) * scale;
          env.ctx.beginPath();
          env.ctx.ellipse(point.x, point.y - 18 * scale, radius, radius * 0.52, 0, 0, Math.PI * 2);
          env.ctx.stroke();
        }
      } else if (effect.kind === "power_sag") {
        const power = floodlightPower();
        env.ctx.strokeStyle = `rgba(241,164,64,${(0.28 + power * 0.5) * alpha})`;
        env.ctx.lineWidth = Math.max(1, 2.5 * scale);
        for (let spark = 0; spark < 8; spark += 1) {
          const sparkSeed =
            hash(effect.seed + spark * 19.7);
          const angle =
            sparkSeed * Math.PI * 2;
          const reach =
            (18 + progress * 42 + spark * 2) *
            scale;
          env.ctx.beginPath();
          env.ctx.moveTo(
            point.x,
            point.y - 78 * scale,
          );
          env.ctx.lineTo(
            point.x + Math.cos(angle) * reach,
            point.y -
              78 * scale +
              Math.sin(angle) * reach * 0.62,
          );
          env.ctx.stroke();
        }
      }
      env.ctx.restore();
    }

    const screenParticleStep =
      effectQualityScale() < 0.55
        ? 2
        : 1;
    for (
      let index = 0;
      index <
      hole.screenParticles.length;
      index += screenParticleStep
    ) {
      const particle =
        hole.screenParticles[index];
      const alpha = 1 - smoothstep(particle.age / particle.duration);
      env.ctx.fillStyle = `${particle.color}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`;
      env.ctx.fillRect(
        Math.round(particle.x),
        Math.round(particle.y),
        Math.max(1, Math.round(particle.size)),
        Math.max(2, Math.round(particle.size * 2.2)),
      );
    }
  }

  function movingGolfBallVariantForSurface(
    surfaceId,
  ) {
    if (
      surfaceId === "wet" ||
      surfaceId === "soaked_bunker"
    ) {
      return "wet_grass_roll";
    }
    if (
      surfaceId === "bunker" ||
      surfaceId === "rough"
    ) {
      return "scuffed_ground_roll";
    }
    return "pristine_flight";
  }

  function drawMovingGolfBallSprite(
    x,
    y,
    diameter,
    variantId,
    rotation = 0,
  ) {
    if (
      !movingGolfBallArt.complete ||
      movingGolfBallArt.naturalWidth === 0
    ) {
      return false;
    }
    const cell =
      MOVING_GOLF_BALL_ART_CELLS.find(
        (candidate) =>
          candidate.id === variantId,
      );
    if (!cell) {
      return false;
    }
    env.ctx.save();
    env.ctx.translate(x, y);
    env.ctx.rotate(rotation);
    drawCachedAtlasCell(
      movingGolfBallArt,
      cell,
      -diameter * 0.5,
      -diameter * 0.5,
      diameter,
      diameter,
    );
    env.ctx.restore();
    return true;
  }

  function drawGolfBallTactics() {
    const hole = state.hole;
    const flight = hole.ballFlight;
    const roll = hole.ballRoll;
    if (flight) {
      const progress = clamp(
        flight.elapsed / flight.duration,
        0,
        1,
      );
      const flightImpact =
        flight.shotPlan?.impact ||
        flight.target;
      const targetPoint = worldToScreen(
        flightImpact.x,
        flightImpact.y,
      );
      const transformedTargetPoint =
        transformCourseScreenPoint(
          targetPoint,
        );
      const startX = WIDTH * 0.5;
      const startY = HEIGHT * 0.75;
      const targetX = clamp(
        transformedTargetPoint.x,
        492,
        WIDTH - 326,
      );
      const targetY = clamp(
        transformedTargetPoint.y,
        122,
        HEIGHT * 0.69,
      );
      const controlX =
        lerp(startX, targetX, 0.48);
      const controlY =
        Math.min(startY, targetY) -
        116 -
        flight.power * 38;
      const inverse = 1 - progress;
      const ballX =
        inverse * inverse * startX +
        2 *
          inverse *
          progress *
          controlX +
        progress * progress * targetX;
      const ballY =
        inverse * inverse * startY +
        2 *
          inverse *
          progress *
          controlY +
        progress * progress * targetY;
      env.ctx.save();
      env.ctx.fillStyle = "rgba(0,0,0,0.34)";
      env.ctx.beginPath();
      env.ctx.ellipse(
        targetX,
        targetY + 3,
        14,
        5,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      env.ctx.shadowColor = "rgba(247,231,172,0.9)";
      env.ctx.shadowBlur = 12;
      const flightDiameter =
        14 +
        Math.sin(progress * Math.PI) *
          4;
      if (
        !drawMovingGolfBallSprite(
          ballX,
          ballY,
          flightDiameter,
          "pristine_flight",
          state.reducedMotion
            ? 0
            : progress * Math.PI * 3,
        )
      ) {
        env.ctx.fillStyle = "#f0e8c9";
        env.ctx.beginPath();
        env.ctx.arc(
          ballX,
          ballY,
          flightDiameter * 0.34,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
      }
      env.ctx.shadowBlur = 0;
      drawText(
        "BALL IN FLIGHT",
        WIDTH * 0.5,
        516,
        11,
        "#d9c77e",
        "center",
        true,
      );
      env.ctx.restore();
    }

    if (roll) {
      const progress = clamp(
        roll.elapsed / roll.duration,
        0,
        1,
      );
      const travelProgress =
        1 - Math.pow(1 - progress, 2.15);
      const ballWorld = {
        x: lerp(
          roll.start.x,
          roll.target.x,
          travelProgress,
        ),
        y: lerp(
          roll.start.y,
          roll.target.y,
          travelProgress,
        ),
      };
      const ballPoint =
        transformCourseScreenPoint(
          worldToScreen(
            ballWorld.x,
            ballWorld.y,
          ),
        );
      const restPoint =
        transformCourseScreenPoint(
          worldToScreen(
            roll.target.x,
            roll.target.y,
          ),
        );
      const ballX = clamp(
        ballPoint.x,
        492,
        WIDTH - 326,
      );
      const restX = clamp(
        restPoint.x,
        492,
        WIDTH - 326,
      );
      const restY = clamp(
        restPoint.y,
        122,
        HEIGHT * 0.72,
      );
      const bounce = state.reducedMotion
        ? 0
        : Math.abs(
            Math.sin(
              progress *
                Math.PI *
                (
                  2.2 +
                  roll.distance / 8
                ),
            ),
          ) *
          (1 - progress) *
          (
            7 +
            roll.initialSurface.bounce *
              24
          );
      const ballY = clamp(
        ballPoint.y - bounce,
        116,
        HEIGHT * 0.72,
      );
      env.ctx.save();
      env.ctx.strokeStyle =
        `${roll.finalSurface.color}a8`;
      env.ctx.lineWidth = 1.5;
      env.ctx.setLineDash([3, 5]);
      env.ctx.beginPath();
      env.ctx.moveTo(ballX, ballY + bounce);
      env.ctx.lineTo(restX, restY);
      env.ctx.stroke();
      env.ctx.setLineDash([]);
      env.ctx.fillStyle = "rgba(0,0,0,0.34)";
      env.ctx.beginPath();
      env.ctx.ellipse(
        ballX,
        ballY + bounce + 3,
        9,
        3,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      env.ctx.strokeStyle =
        `${roll.finalSurface.color}d9`;
      env.ctx.lineWidth = 2;
      env.ctx.beginPath();
      env.ctx.ellipse(
        restX,
        restY,
        20,
        7,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.shadowColor =
        "rgba(247,231,172,0.9)";
      env.ctx.shadowBlur = 9;
      const rollVariant =
        movingGolfBallVariantForSurface(
          roll.finalSurface.id,
        );
      if (
        !drawMovingGolfBallSprite(
          ballX,
          ballY,
          14,
          rollVariant,
          state.reducedMotion
            ? 0
            : travelProgress *
                Math.PI *
                (
                  2 +
                  roll.distance / 8
                ),
        )
      ) {
        env.ctx.fillStyle = "#f0e8c9";
        env.ctx.beginPath();
        env.ctx.arc(
          ballX,
          ballY,
          4.5,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
      }
      env.ctx.shadowBlur = 0;
      drawText(
        `${roll.outcomeLabel} // ${Math.round(roll.distance * travelProgress)}/${Math.round(roll.distance)}m`,
        WIDTH * 0.5,
        516,
        11,
        roll.finalSurface.color,
        "center",
        true,
      );
      env.ctx.restore();
    }

    if (!hole.ballAim.active) {
      return;
    }

    const requestedTarget =
      hole.ballAim.target ||
      golfBallAimTarget();
    const preview =
      hole.ballAim.preview ||
      golfBallShotPlan(
        state.player,
        requestedTarget,
        hole.ballAim.power,
      );
    const craftPreview =
      hole.ballAim.craftPreview ||
      shotCraftAimPreview(preview);
    const target = preview.impact;
    const targetPoint = worldToScreen(
      target.x,
      target.y,
    );
    const transformedTargetPoint =
      transformCourseScreenPoint(
        targetPoint,
      );
    const targetX = clamp(
      transformedTargetPoint.x,
      492,
      WIDTH - 326,
    );
    const targetY = clamp(
      transformedTargetPoint.y,
      112,
      HEIGHT * 0.68,
    );
    const restPoint =
      transformCourseScreenPoint(
        worldToScreen(
          preview.target.x,
          preview.target.y,
        ),
      );
    const restX = clamp(
      restPoint.x,
      492,
      WIDTH - 326,
    );
    const restY = clamp(
      restPoint.y,
      112,
      HEIGHT * 0.7,
    );
    const startX = WIDTH * 0.5;
    const startY = HEIGHT * 0.73;
    const controlX =
      lerp(startX, targetX, 0.48);
    const controlY =
      Math.min(startY, targetY) -
      102 -
      hole.ballAim.power * 42;
    const actualDistance = Math.round(
      worldDistance(state.player, target),
    );
    const practiceLocked =
      practiceShotLocked(target);
    const pulse = state.reducedMotion
      ? 0.8
      : 0.68 +
        Math.sin(state.time * 7.2) * 0.16;

    env.ctx.save();
    const focusShade = env.ctx.createRadialGradient(
      WIDTH * 0.5,
      HEIGHT * 0.5,
      90,
      WIDTH * 0.5,
      HEIGHT * 0.5,
      520,
    );
    focusShade.addColorStop(
      0,
      "rgba(3,10,6,0)",
    );
    focusShade.addColorStop(
      1,
      "rgba(1,5,3,0.3)",
    );
    env.ctx.fillStyle = focusShade;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);

    env.ctx.strokeStyle = practiceLocked
      ? `rgba(116,232,186,${Math.min(1, pulse + 0.18)})`
      : `rgba(238,202,102,${pulse})`;
    env.ctx.lineWidth = 2;
    env.ctx.setLineDash([6, 8]);
    env.ctx.beginPath();
    env.ctx.ellipse(
      targetX,
      targetY,
      28,
      11,
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();
    env.ctx.setLineDash([]);
    env.ctx.beginPath();
    env.ctx.moveTo(targetX - 10, targetY);
    env.ctx.lineTo(targetX + 10, targetY);
    env.ctx.moveTo(targetX, targetY - 10);
    env.ctx.lineTo(targetX, targetY + 10);
    env.ctx.stroke();

    env.ctx.strokeStyle =
      craftPreview?.eligible
        ? craftPreview.color
        : preview.impactObstacle ||
      (
        preview.blockedBy &&
        preview.blockedBy !==
          preview.impactObstacle
      ) ||
      preview.boundary
          ? "rgba(224,151,76,0.88)"
          : `${preview.finalSurface.color}d6`;
    env.ctx.lineWidth = 2;
    env.ctx.setLineDash([3, 5]);
    env.ctx.beginPath();
    env.ctx.moveTo(targetX, targetY);
    env.ctx.lineTo(restX, restY);
    env.ctx.stroke();
    env.ctx.setLineDash([]);
    env.ctx.beginPath();
    env.ctx.ellipse(
      restX,
      restY,
      21,
      7,
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();

    for (let index = 1; index < 13; index += 1) {
      const amount = index / 13;
      const inverse = 1 - amount;
      const x =
        inverse * inverse * startX +
        2 * inverse * amount * controlX +
        amount * amount * targetX;
      const y =
        inverse * inverse * startY +
        2 * inverse * amount * controlY +
        amount * amount * targetY;
      env.ctx.globalAlpha =
        0.28 + amount * 0.66;
      env.ctx.fillStyle =
        index % 3 === 0
          ? "#f3d77e"
          : "#d7dfc5";
      env.ctx.beginPath();
      env.ctx.arc(
        x,
        y,
        2 + amount * 2.2,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
    }
    env.ctx.globalAlpha = 1;

    const craftOffset =
      craftPreview ? 22 : 0;
    const panel = {
      x: WIDTH * 0.5 - 210,
      y: 538,
      width: 420,
      height: 104 + craftOffset,
    };
    env.ctx.fillStyle = "rgba(2,10,6,0.94)";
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
      practiceLocked
        ? "#74d9ad"
        : "#d09b48",
      2,
    );
    if (craftPreview) {
      const craftColor =
        craftPreview.eligible
          ? craftPreview.color
          : "#7f8b79";
      env.ctx.fillStyle =
        "rgba(6,22,14,0.96)";
      env.ctx.fillRect(
        panel.x + 1,
        panel.y + 1,
        panel.width - 2,
        craftOffset - 1,
      );
      env.ctx.fillStyle = craftColor;
      env.ctx.fillRect(
        panel.x + 1,
        panel.y + craftOffset - 1,
        panel.width - 2,
        1,
      );
      drawText(
        craftPreview.eligible
          ? `${craftPreview.newDiscovery ? "NEW SHOT BOOK ENTRY" : "SHOT CRAFT READY"}  //  ${craftPreview.label}  //  BASE +${craftPreview.bonus}`
          : craftPreview.blockedReason ===
              "run_cap"
            ? `SHOT CRAFT FILED ${craftPreview.familyCount}/${craftPreview.runCap}  //  ${craftPreview.label}`
            : `FIELD TEST  //  ${craftPreview.label} DOES NOT SCORE`,
        WIDTH * 0.5,
        panel.y + 15,
        10,
        craftColor,
        "center",
        true,
      );
    }
    drawText(
      practiceLocked
        ? `FIELD TEST LOCKED  //  RELEASE AT ${actualDistance}m`
        : `CHIP ${actualDistance}m  //  ${preview.outcomeLabel} ${Math.round(preview.distance)}m`,
      WIDTH * 0.5,
      panel.y +
        craftOffset +
        24,
      13,
      practiceLocked
        ? "#9ce9c3"
        : "#f0e4bd",
      "center",
      true,
    );
    env.ctx.fillStyle = "#172219";
    env.ctx.fillRect(
      panel.x + 34,
      panel.y +
        craftOffset +
        36,
      panel.width - 68,
      13,
    );
    env.ctx.fillStyle =
      hole.ballAim.power > 0.82
        ? "#e4a24d"
        : "#9bb65f";
    env.ctx.fillRect(
      panel.x + 34,
      panel.y +
        craftOffset +
        36,
      (panel.width - 68) *
        hole.ballAim.power,
      13,
    );
    strokeRect(
      panel.x + 34,
      panel.y +
        craftOffset +
        36,
      panel.width - 68,
      13,
      "#778764",
      1,
    );
    drawText(
      `SHOT POWER ${Math.round(
        hole.ballAim.power * 100,
      )}%`,
      WIDTH * 0.5,
      panel.y +
        craftOffset +
        47,
      9,
      "#f4ead0",
      "center",
      true,
    );
    drawText(
      inputCopy(
        `${keyboardBindingLabel("move_left")} / ${keyboardBindingLabel("move_right")} AIM  •  RELEASE ${keyboardBindingLabel("chip")} TO CHIP  •  ESC CANCEL`,
        "STICK L/R AIM  •  RELEASE X TO CHIP  •  B CANCEL",
        "SLIDE CHIP BUTTON TO AIM  •  RELEASE TO CHIP",
      ),
      WIDTH * 0.5,
      panel.y +
        craftOffset +
        71,
      11,
      "#ead79e",
      "center",
      true,
    );
    drawText(
      practiceLocked
        ? "STARTER BELL LOCKED — RELEASE TO WATCH JOE DIVERT."
        : practiceDrillActive()
          ? hole.practiceDrill.lastCorrection
            ? `LAST TRY ${hole.practiceDrill.lastMissDistance}m OUT // ${hole.practiceDrill.lastCorrection}`
            : "LAND INSIDE THE AMBER RING — JOE KEEPS MOVING."
          : `${preview.initialSurface.terrainLabel} IMPACT  //  ${preview.lureLabel} LURE  //  REST ${preview.finalSurface.terrainLabel}${preview.blockedBy ? "  //  SOLID CONTACT" : preview.boundary ? "  //  BOUNDARY" : ""}`,
      WIDTH * 0.5,
      panel.y +
        craftOffset +
        91,
      10,
      practiceLocked
        ? "#74d9ad"
        : "#c27443",
      "center",
    );
    env.ctx.restore();
  }

  function drawPursuitEffects() {
    const hole = state.hole;
    const distance = worldDistance(hole.joe, state.player);
    const proximity = clamp(1 - distance / 76, 0, 1);
    const chase = hole.joe.mode === "chase" ? 1 : 0;
    const pressure = clamp(
      proximity * 0.42 +
        hole.detection * 0.5 +
        chase * 0.34,
      0,
      1,
    );
    if (pressure <= 0.04 && hole.detectionPulse <= 0.01) {
      return;
    }

    const pulse = state.reducedMotion
      ? 0.76
      : 0.72 + Math.sin(state.time * (3.2 + pressure * 3.8)) * 0.13;
    const vignette = env.ctx.createRadialGradient(
      WIDTH * 0.5,
      HEIGHT * 0.48,
      HEIGHT * 0.19,
      WIDTH * 0.5,
      HEIGHT * 0.48,
      HEIGHT * 0.83,
    );
    vignette.addColorStop(0, "rgba(62,4,0,0)");
    vignette.addColorStop(0.66, `rgba(62,8,2,${pressure * 0.06})`);
    vignette.addColorStop(1, `rgba(76,5,0,${pressure * 0.34 * pulse + hole.detectionPulse * 0.16})`);
    env.ctx.fillStyle = vignette;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);

    if (chase && !state.reducedMotion) {
      env.ctx.save();
      env.ctx.strokeStyle = `rgba(225,169,96,${0.08 + pressure * 0.12})`;
      env.ctx.lineWidth = 2;
      for (let index = 0; index < 16; index += 1) {
        const seed = hash(index * 73);
        const x = seed * WIDTH;
        const offset = (state.time * (120 + index * 3)) % 90;
        const y = HEIGHT * 0.48 + hash(index * 31) * HEIGHT * 0.5 + offset;
        env.ctx.beginPath();
        env.ctx.moveTo(x, y);
        env.ctx.lineTo(x + (x - WIDTH * 0.5) * 0.055, y + 18 + pressure * 18);
        env.ctx.stroke();
      }
      env.ctx.restore();
    }

    const direction = clamp((hole.joe.x - state.player.x) / 64, -1, 1);
    if (Math.abs(direction) > 0.28 && pressure > 0.28) {
      const edgeX = direction < 0 ? 13 : WIDTH - 13;
      const edgeGradient = env.ctx.createLinearGradient(
        direction < 0 ? 0 : WIDTH,
        0,
        direction < 0 ? 62 : WIDTH - 62,
        0,
      );
      edgeGradient.addColorStop(0, `rgba(221,67,31,${pressure * 0.38})`);
      edgeGradient.addColorStop(1, "rgba(221,67,31,0)");
      env.ctx.fillStyle = edgeGradient;
      env.ctx.fillRect(direction < 0 ? 0 : WIDTH - 62, HEIGHT * 0.2, 62, HEIGHT * 0.6);
      env.ctx.fillStyle = `rgba(255,178,106,${pressure * pulse})`;
      polygon(direction < 0
        ? [[edgeX + 13, HEIGHT * 0.5 - 10], [edgeX, HEIGHT * 0.5], [edgeX + 13, HEIGHT * 0.5 + 10]]
        : [[edgeX - 13, HEIGHT * 0.5 - 10], [edgeX, HEIGHT * 0.5], [edgeX - 13, HEIGHT * 0.5 + 10]]);
    }
  }

  function drawTensionOmen() {
    const omen =
      state.hole.tensionDirector
        .omen;
    if (!omen) {
      return;
    }
    const point = worldToScreen(
      omen.x,
      omen.y,
    );
    if (
      !point.visible ||
      point.x < -180 ||
      point.x > WIDTH + 180
    ) {
      return;
    }
    const progress = clamp(
      1 -
        omen.seconds /
          omen.duration,
      0,
      1,
    );
    const fadeIn = smoothstep(
      clamp(progress / 0.16, 0, 1),
    );
    const fadeOut = smoothstep(
      clamp(omen.seconds / 0.62, 0, 1),
    );
    const alpha =
      fadeIn * fadeOut;
    if (alpha <= 0.01) {
      return;
    }
    const motion = state.reducedMotion
      ? 0.54
      : 0.5 +
        Math.sin(
          state.hole.elapsed * 5.8 +
            omen.seed,
        ) *
          0.5;
    env.ctx.save();
    if (omen.type === "grass_line") {
      const bladeCount =
        effectQualityScale() < 0.55
          ? 9
          : 16;
      const spread = clamp(
        point.pixelsPerMeter * 2.8,
        64,
        176,
      );
      env.ctx.strokeStyle =
        `rgba(174,193,92,${alpha * 0.72})`;
      env.ctx.lineWidth = Math.max(
        1,
        point.scale * 1.15,
      );
      for (
        let index = 0;
        index < bladeCount;
        index += 1
      ) {
        const seed = hash(
          omen.seed + index * 29,
        );
        const x =
          point.x +
          (seed - 0.5) * spread;
        const height =
          9 +
          seed * 16 * point.scale;
        const bend =
          omen.side *
          (8 + motion * 14) *
          point.scale;
        env.ctx.beginPath();
        env.ctx.moveTo(x, point.y + 2);
        env.ctx.quadraticCurveTo(
          x + bend * 0.28,
          point.y - height * 0.58,
          x + bend,
          point.y - height,
        );
        env.ctx.stroke();
      }
      env.ctx.strokeStyle =
        `rgba(86,126,78,${alpha * 0.38})`;
      env.ctx.beginPath();
      env.ctx.ellipse(
        point.x,
        point.y + 2,
        spread * 0.54,
        Math.max(4, point.scale * 7),
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
    } else if (
      omen.type === "birds_scatter"
    ) {
      const birdCount =
        effectQualityScale() < 0.55
          ? 4
          : 7;
      for (
        let index = 0;
        index < birdCount;
        index += 1
      ) {
        const seed = hash(
          omen.seed + index * 41,
        );
        const travel =
          state.reducedMotion
            ? seed
            : progress;
        const x =
          point.x +
          omen.side *
            travel *
            (90 + seed * 110) +
          (seed - 0.5) * 82;
        const y = clamp(
          point.y -
            76 -
            travel *
              (42 + seed * 58) -
            index * 5,
          92,
          HEIGHT * 0.5,
        );
        const wing =
          4 + seed * 4;
        env.ctx.strokeStyle =
          `rgba(12,17,14,${alpha * 0.86})`;
        env.ctx.lineWidth = 2;
        env.ctx.beginPath();
        env.ctx.moveTo(x - wing, y + 2);
        env.ctx.lineTo(x, y);
        env.ctx.lineTo(x + wing, y + 2);
        env.ctx.stroke();
      }
    } else {
      const wakeWidth = clamp(
        point.pixelsPerMeter * 3.4,
        82,
        210,
      );
      const bankCount =
        effectQualityScale() < 0.55
          ? 3
          : 5;
      for (
        let index = 0;
        index < bankCount;
        index += 1
      ) {
        const seed = hash(
          omen.seed + index * 53,
        );
        const drift =
          state.reducedMotion
            ? 0
            : omen.side *
              progress *
              (16 + seed * 24);
        env.ctx.fillStyle =
          `rgba(106,145,132,${alpha * (0.055 + seed * 0.045)})`;
        env.ctx.beginPath();
        env.ctx.ellipse(
          point.x +
            drift +
            (seed - 0.5) * wakeWidth,
          point.y - 4 - index * 3,
          wakeWidth *
            (0.34 + seed * 0.2),
          9 + seed * 8,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
      }
    }
    env.ctx.restore();
  }

  function drawSuspenseEffects() {
    const hole = state.hole;
    const horror =
      hole.horrorDirector;
    const reactiveScore =
      reactiveScoreState();
    if (
      reactiveScore.active &&
      reactiveScore.intensity > 0.22 &&
      reactiveScore.beatPulse > 0.02
    ) {
      const pulseAlpha =
        reactiveScore.beatPulse *
        reactiveScore.intensity *
        (
          state.reducedMotion
            ? 0.022
            : 0.052
        );
      const pulseGlow =
        env.ctx.createLinearGradient(
          0,
          HEIGHT * 0.46,
          0,
          HEIGHT,
        );
      pulseGlow.addColorStop(
        0,
        `rgba(${reactiveScore.accent},0)`,
      );
      pulseGlow.addColorStop(
        1,
        `rgba(${reactiveScore.accent},${pulseAlpha})`,
      );
      env.ctx.fillStyle = pulseGlow;
      env.ctx.fillRect(
        0,
        HEIGHT * 0.46,
        WIDTH,
        HEIGHT * 0.54,
      );
      env.ctx.strokeStyle =
        `rgba(${reactiveScore.accent},${pulseAlpha * 2.2})`;
      env.ctx.lineWidth = 1;
      env.ctx.beginPath();
      env.ctx.moveTo(
        WIDTH * 0.28,
        HEIGHT - 58,
      );
      env.ctx.lineTo(
        WIDTH * 0.72,
        HEIGHT - 58,
      );
      env.ctx.stroke();
    }
    if (hole.blackoutTimer > 0) {
      const power = floodlightPower();
      const blackout = 1 - power;
      env.ctx.fillStyle = `rgba(0,4,5,${blackout * 0.38})`;
      env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
      env.ctx.strokeStyle = `rgba(220,145,52,${blackout * 0.2})`;
      env.ctx.lineWidth = 2;
      for (let index = 0; index < 9; index += 1) {
        const y =
          82 +
          hash(
            Math.floor(hole.elapsed * 11) +
              index * 29,
          ) *
            (HEIGHT - 164);
        env.ctx.beginPath();
        env.ctx.moveTo(0, y);
        env.ctx.lineTo(WIDTH, y + 2);
        env.ctx.stroke();
      }
    }
    if (hole.dreadTimer > 0) {
      const progress =
        1 - hole.dreadTimer / 5.2;
      const pulse = state.reducedMotion
        ? 0.72
        : 0.62 +
          Math.sin(state.time * 4.8) * 0.16;
      const dread = env.ctx.createLinearGradient(
        0,
        HEIGHT * 0.48,
        0,
        HEIGHT,
      );
      dread.addColorStop(0, "rgba(52,8,2,0)");
      dread.addColorStop(
        1,
        `rgba(74,9,2,${
          (1 - smoothstep(progress)) *
          0.24 *
          pulse
        })`,
      );
      env.ctx.fillStyle = dread;
      env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    if (horror.intensity > 0.16) {
      const pulse =
        state.reducedMotion
          ? 0.82
          : 0.78 +
            Math.sin(
              state.time *
                (
                  0.8 +
                  horror.intensity * 0.7
                ),
            ) *
              0.12;
      const edgeAlpha =
        clamp(
          (horror.intensity - 0.16) *
            0.2 *
            pulse,
          0,
          0.16,
        );
      const dreadVignette =
        env.ctx.createRadialGradient(
          WIDTH * 0.5,
          HEIGHT * 0.48,
          Math.min(WIDTH, HEIGHT) *
            0.18,
          WIDTH * 0.5,
          HEIGHT * 0.48,
          Math.max(WIDTH, HEIGHT) *
            0.68,
        );
      dreadVignette.addColorStop(
        0,
        "rgba(0,3,2,0)",
      );
      dreadVignette.addColorStop(
        0.64,
        `rgba(1,5,3,${edgeAlpha * 0.24})`,
      );
      dreadVignette.addColorStop(
        1,
        `rgba(0,2,1,${edgeAlpha})`,
      );
      env.ctx.fillStyle = dreadVignette;
      env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    if (horror.lightFailureSeconds > 0) {
      const power = floodlightPower();
      const failure = 1 - power;
      env.ctx.fillStyle =
        `rgba(0,6,7,${failure * 0.12})`;
      env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
      env.ctx.strokeStyle =
        `rgba(99,159,143,${failure * 0.12})`;
      env.ctx.lineWidth = 1;
      const scanCount =
        effectQualityScale() < 0.55
          ? 3
          : 6;
      for (
        let index = 0;
        index < scanCount;
        index += 1
      ) {
        const y =
          54 +
          hash(
            Math.floor(
              hole.elapsed * 17,
            ) +
              index * 43,
          ) *
            (HEIGHT - 108);
        env.ctx.beginPath();
        env.ctx.moveTo(0, y);
        env.ctx.lineTo(WIDTH, y + 1);
        env.ctx.stroke();
      }
    }
  }

  function drawNearMowerDebris() {
    const hole = state.hole;
    const joeDistance =
      worldDistance(
        hole.joe,
        state.player,
      );
    const chase =
      hole.joe.mode === "chase";
    const intensity = clamp(
      (
        58 -
        joeDistance
      ) /
        42 +
        (
          chase
            ? 0.24
            : 0
        ),
      0,
      1,
    );
    if (intensity <= 0.04) {
      return;
    }
    const count =
      state.reducedMotion
        ? 4
        : Math.round(
            6 +
              intensity * 13,
          );
    const joeDirection =
      clamp(
        (
          hole.joe.x -
          state.player.x
        ) /
          58,
        -1,
        1,
      );
    env.ctx.save();
    for (
      let index = 0;
      index < count;
      index += 1
    ) {
      const seed =
        hash(index * 67 + 11);
      const phase =
        state.reducedMotion
          ? seed
          : (
              state.time *
                (
                  0.24 +
                  seed * 0.48
                ) +
              seed * 3.1
            ) %
            1;
      const edge =
        index % 3;
      const x =
        edge === 0
          ? 18 +
            seed *
              (
                154 +
                intensity * 42
              )
          : edge === 1
            ? WIDTH -
              18 -
              seed *
                (
                  154 +
                  intensity * 42
                )
            : WIDTH *
                (
                  0.18 +
                  seed * 0.64
                ) +
              joeDirection *
                intensity *
                54;
      const y =
        edge === 2
          ? HEIGHT -
            36 -
            phase * 176
          : HEIGHT *
            (
              0.34 +
              phase * 0.56
            );
      const size =
        2 +
        seed * 4 +
        intensity * 3;
      const alpha =
        (
          0.12 +
          intensity * 0.34
        ) *
        (
          1 -
          smoothstep(phase)
        );
      const rotation =
        seed *
          Math.PI *
          2 +
        (
          state.reducedMotion
            ? 0
            : state.time *
              (
                0.7 +
                seed * 2.4
              )
        );
      env.ctx.save();
      env.ctx.translate(x, y);
      env.ctx.rotate(rotation);
      env.ctx.strokeStyle =
        `rgba(8,18,7,${
          alpha * 0.78
        })`;
      env.ctx.lineWidth =
        Math.max(
          2,
          size * 1.8,
        );
      env.ctx.beginPath();
      env.ctx.moveTo(
        -size * 2.4,
        0,
      );
      env.ctx.quadraticCurveTo(
        0,
        -size * 0.8,
        size * 2.4,
        0,
      );
      env.ctx.stroke();
      env.ctx.strokeStyle =
        index % 4 === 0
          ? `rgba(206,190,93,${alpha})`
          : `rgba(101,126,57,${alpha})`;
      env.ctx.lineWidth =
        Math.max(1, size);
      env.ctx.beginPath();
      env.ctx.moveTo(
        -size * 2.4,
        0,
      );
      env.ctx.quadraticCurveTo(
        0,
        -size * 0.8,
        size * 2.4,
        0,
      );
      env.ctx.stroke();
      env.ctx.restore();
    }
    if (chase) {
      const haze =
        env.ctx.createLinearGradient(
          0,
          HEIGHT * 0.62,
          0,
          HEIGHT,
        );
      haze.addColorStop(
        0,
        "rgba(88,91,45,0)",
      );
      haze.addColorStop(
        1,
        `rgba(69,71,32,${
          intensity * 0.1
        })`,
      );
      env.ctx.fillStyle = haze;
      env.ctx.fillRect(
        0,
        HEIGHT * 0.62,
        WIDTH,
        HEIGHT * 0.38,
      );
    }
    env.ctx.restore();
  }

  function drawConcealmentEffects() {
    const hole = state.hole;
    const concealment = hole.concealment;
    if (concealment <= 0.02 && !hole.crouched) {
      return;
    }
    const strength = Math.max(concealment, hole.crouched ? 0.12 : 0);
    const vignette = env.ctx.createRadialGradient(
      WIDTH * 0.5,
      HEIGHT * 0.5,
      HEIGHT * 0.25,
      WIDTH * 0.5,
      HEIGHT * 0.52,
      HEIGHT * 0.82,
    );
    vignette.addColorStop(0, "rgba(4,24,11,0)");
    vignette.addColorStop(0.65, `rgba(6,29,12,${strength * 0.08})`);
    vignette.addColorStop(1, `rgba(2,18,7,${strength * 0.42})`);
    env.ctx.fillStyle = vignette;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);

    if (concealment > 0.18) {
      env.ctx.save();
      env.ctx.strokeStyle = `rgba(80,111,51,${concealment * 0.58})`;
      env.ctx.lineWidth = 3;
      for (let index = 0; index < 30; index += 1) {
        const side = index % 2 === 0 ? -1 : 1;
        const baseX = side < 0
          ? hash(index * 17) * 150
          : WIDTH - hash(index * 17) * 150;
        const baseY = HEIGHT - hash(index * 37) * 230;
        const sway = state.reducedMotion ? 0 : Math.sin(state.time * 1.5 + index) * 8;
        env.ctx.beginPath();
        env.ctx.moveTo(baseX, baseY + 88);
        env.ctx.quadraticCurveTo(
          baseX + side * 18 + sway,
          baseY + 34,
          baseX + side * 34 + sway,
          baseY,
        );
        env.ctx.stroke();
      }
      env.ctx.restore();
    }

    if (
      concealment > 0.62 &&
      !hole.riskAward &&
      !hole.deliveryAward &&
      !contactBreakFeedbackVisible() &&
      !nerveHoldOwnsSignalLane() &&
      !cutTraceOwnsSignalLane() &&
      !listeningSearchReadOwnsSignalLane()
    ) {
      const alpha = clamp((concealment - 0.62) / 0.3, 0, 1);
      const hardCover =
        Boolean(hole.environment?.hardCover);
      const concealmentLabel = hardCover
        ? "HARD COVER — VISUAL BLOCKED"
        : "ROUGH CONCEALMENT — STAY STILL";
      env.ctx.save();
      env.ctx.globalAlpha = alpha;
      env.ctx.fillStyle = "rgba(3,17,8,0.86)";
      env.ctx.fillRect(WIDTH * 0.5 - 154, HEIGHT * 0.52 + 72, 308, 32);
      strokeRect(WIDTH * 0.5 - 154, HEIGHT * 0.52 + 72, 308, 32, hardCover ? "#6f9e61" : "#9d8449", 2);
      drawText(concealmentLabel, WIDTH * 0.5, HEIGHT * 0.52 + 94, 12, hardCover ? "#c8deb5" : "#dec98f", "center", true);
      env.ctx.restore();
    }

    const nerve =
      hole.nerveHold;
    if (
      nerve &&
      (
        nerve.armed ||
        nerve.active
      ) &&
      !hole.riskAward &&
      !hole.deliveryAward &&
      !contactBreakFeedbackVisible()
    ) {
      const progress = clamp(
        nerve.progress /
          NERVE_HOLD_SECONDS,
        0,
        1,
      );
      const interrupted =
        nerve.active &&
        nerve.interruption &&
        nerve.blockedReason?.endsWith(
          "_grace",
        );
      const pulse =
        state.reducedMotion
          ? 0
          : Math.sin(
              state.time * 7.4,
            ) *
            0.04 *
            (
              0.35 +
              progress * 0.65
            );
      const panelWidth = 326;
      const panelHeight = 58;
      const panelX =
        WIDTH * 0.5 -
        panelWidth * 0.5;
      const panelY =
        HEIGHT * 0.52 + 112;
      const color =
        interrupted
          ? "#e0a65d"
        : nerve.active
          ? "#9fd2aa"
          : "#d7bb72";
      env.ctx.save();
      env.ctx.globalAlpha =
        0.94 + pulse;
      env.ctx.fillStyle =
        "rgba(2,15,8,0.92)";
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
        color,
        nerve.active ? 2 : 1,
      );
      drawText(
        interrupted
          ? "SIGHTLINE SHIFT // HOLD"
        : nerve.active
          ? `HOLD YOUR NERVE // ${Math.round(progress * 100)}%`
          : inputCopy(
              `${keyboardBindingLabel("focus")} LISTEN // HOLD YOUR NERVE`,
              "LT LISTEN // HOLD YOUR NERVE",
              "LISTEN // HOLD YOUR NERVE",
            ),
        WIDTH * 0.5,
        panelY + 20,
        11,
        color,
        "center",
        true,
      );
      env.ctx.fillStyle = "#17271a";
      env.ctx.fillRect(
        panelX + 18,
        panelY + 29,
        panelWidth - 36,
        7,
      );
      env.ctx.fillStyle = color;
      env.ctx.fillRect(
        panelX + 18,
        panelY + 29,
        (
          panelWidth - 36
        ) * progress,
        7,
      );
      drawText(
        interrupted
          ? `GRACE ${nerve.graceRemaining.toFixed(2)}s // DO NOT MOVE`
          : `JOE ${Math.round(nerve.joeDistance)}m // ${hole.joe.mode.toUpperCase()} // STAY STILL`,
        WIDTH * 0.5,
        panelY + 49,
        9,
        "#b9c5aa",
        "center",
      );
      env.ctx.restore();
    }
  }

  function drawJoeStateBanner() {
    if (state.focusedHud && !state.hole.focus && !state.hole.mapOpen) return;
    const hole = state.hole;
    if (!joeStateBannerVisible()) {
      return;
    }
    const mergedCaption =
      stateBannerThreatCaption();
    const direction =
      mergedCaption?.direction || null;
    const footingRecovery =
      footingRecoveryBannerActive();
    const dangerTheme =
      hole.joe.mode === "chase" &&
      !footingRecovery;
    const visible = clamp(hole.stateBannerTimer * 2.2, 0, 1);
    const width = state.focusedHud ? 710 : dangerTheme ? 340 : 330;
    const height = state.focusedHud ? 72 : direction ? 50 : 42;
    const bannerCenterX = state.focusedHud ? 379 : WIDTH * 0.5 + 108;
    const x = bannerCenterX - width * 0.5;
    const y = state.focusedHud ? 180 : hole.zoneBannerTimer > 0 ? 128 : 42;
    env.ctx.save();
    env.ctx.globalAlpha = visible;
    env.ctx.fillStyle = footingRecovery
      ? "rgba(3,20,12,0.93)"
      : dangerTheme
        ? "rgba(39,5,2,0.93)"
        : "rgba(3,13,7,0.91)";
    env.ctx.fillRect(x, y, width, height);
    strokeRect(
      x,
      y,
      width,
      height,
      footingRecovery
        ? "#6fa781"
        : dangerTheme
          ? "#d04d28"
          : "#a4773f",
      2,
    );
    drawText(
      hole.stateBanner,
      bannerCenterX,
      y + (state.focusedHud ? 31 : direction ? 21 : 27),
      fittedTextSize(
        hole.stateBanner,
        state.focusedHud ? 22 : 13,
        width - 24,
        10,
        true,
      ),
      footingRecovery
        ? "#b9e3c1"
        : dangerTheme
          ? "#ffbc83"
          : "#e2cf9c",
      "center",
      true,
    );
    if (direction) {
      drawText(
        `SOUND ${direction}`,
        bannerCenterX,
        y + (state.focusedHud ? 57 : 39),
        state.focusedHud ? 18 : 9,
        mergedCaption.category ===
          "danger"
          ? "#f09a69"
          : "#9fc2a6",
        "center",
        true,
      );
    }
    env.ctx.restore();
  }

  function tutorialBriefingViewportPresentation(
    clientWidth = canvas.clientWidth,
    clientHeight = canvas.clientHeight,
    focused = state.focusedHud,
  ) {
    const canvasScale = Math.min(
      clientWidth / WIDTH,
      clientHeight / HEIGHT,
    );
    const compact =
      focused || canvasScale < 0.72;
    return {
      compact,
      layout: compact
        ? "compact_readable_rows"
        : "desktop_visual_dossier",
      canvasScale,
      density: compact
        ? "three_decision_rows_two_control_lines"
        : "three_visual_cards_four_keycap_groups",
      criticalFontFloor: compact
        ? 14
        : 9,
      panel: compact
        ? {
            x: 86,
            y: 40,
            width: 1108,
            height: 640,
          }
        : {
            x: 164,
            y: 76,
            width: 952,
            height: 568,
          },
      rule:
        "compact_viewports_reduce_density_and_raise_critical_type_instead_of_miniaturizing_the_desktop_briefing",
    };
  }

  function drawCompactTutorialBriefing(variant, overtime, stampCount,
    presentation = tutorialBriefingViewportPresentation()) {
    const panel = presentation.panel;
    const size = Math.max(24, gameplayReadability().fontSize);
    env.ctx.fillStyle = "rgba(3,14,8,0.99)";
    env.ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
    strokeRect(panel.x, panel.y, panel.width, panel.height, "#d9a45f", 2);
    drawText(overtime ? "OVERTIME AUDIT" : "SURVIVAL BRIEFING", WIDTH / 2, 94, 36, "#f0efd8", "center", true);
    drawText(overtime ? "2 BALLS // FASTER JOE // SCORE ×1.30" : variant.name,
      WIDTH / 2, 138, size, "#a8d5b7", "center", true);
    drawText("3 checks + one exit key or valve = escape.", WIDTH / 2, 184, size, "#e4c59a", "center", true);
    drawText("Checks stay complete. Clean Breaks and reviews are bonuses.", WIDTH / 2, 217,
      size, "#e4c59a", "center", true);
    const rows = [
      ["1. FIND YOUR NEXT CHECK", "Follow mint lanterns. Collect a key or valve on the way."],
      ["2. DIVERT JOE WITH A BALL", inputCopy(
        `HOLD ${keyboardBindingLabel("chip")} // ${keyboardBindingLabel("move_left")}/${keyboardBindingLabel("move_right")} AIM // RELEASE`,
        "HOLD X // LEFT STICK AIM // RELEASE", "HOLD CHIP // SLIDE TO AIM // RELEASE")],
      ["3. BREAK CONTACT", inputCopy(
        `${keyboardBindingLabel("crouch")} CROUCH // SOLID COVER BLOCKS SIGHT`,
        "LB CROUCH // SOLID COVER BLOCKS SIGHT", "HOLD CROUCH // SOLID COVER BLOCKS SIGHT")],
    ];
    rows.forEach(([title, detail], index) => {
      const y = 248 + index * 94;
      env.ctx.fillStyle = "#10251a";
      env.ctx.fillRect(126, y, 1028, 80);
      drawText(title, 150, y + 30, size + 2, "#e9eedb", "left", true);
      drawText(detail, 150, y + 64, size, "#acd4ba", "left", true);
    });
    drawText(inputCopy(
      `${keyboardMovementCopy()} MOVE // ${keyboardBindingLabel("sprint")} SPRINT // ${keyboardBindingLabel("interact")} USE`,
      "LEFT STICK MOVE // RT SPRINT // A USE", "LEFT PAD MOVE // HOLD RUN // TAP USE"),
      WIDTH / 2, 566, size, "#eee6d2", "center", true);
    drawText(inputCopy(
      "CLICK + MOUSE LOOK // ESC PAUSE",
      "RIGHT STICK LOOK // R3 REAR", "SWIPE OPEN SCREEN TO LOOK"),
      WIDTH / 2, 606, size, "#acd4ba", "center", true);
    drawText(inputCopy(`MOVE OR PRESS ${keyboardBindingLabel("interact")} TO START`,
      "MOVE OR PRESS A TO START", "MOVE OR TAP USE TO START"),
      WIDTH / 2, 654, size + 4, "#ffe2a0", "center", true);
  }

  function drawTutorialBriefing() {
    if(spatialViewEnabled() && window.RCQualityUI?.briefing){
      window.RCScene3D?.showDomHud?.();
      RCQualityUI.briefing({ready:spatialCourseReady(),overtime:state.hole.overtime,
        controls:inputCopy(`${keyboardMovementCopy()} move · Mouse look · ${keyboardBindingLabel('interact')} use · Hold ${keyboardBindingLabel('chip')} to aim a ball lure`, 'Left stick move · Right stick look · A use · Hold X to aim a ball lure', 'Left pad move · Swipe to look · USE interacts · Hold CHIP for a ball lure'),
        start:inputCopy(`${keyboardBindingLabel('interact')} — step onto the course`,'A — step onto the course','Step onto the course')});
      return;
    }
    const variant = activeRunVariant();
    const overtime = state.hole.overtime;
    const stampCount =
      performanceStampsFor(
        variant.id,
      ).length;
    env.ctx.fillStyle = "rgba(0,3,1,0.92)";
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const viewportPresentation =
      tutorialBriefingViewportPresentation();
    if (viewportPresentation.compact || state.focusedHud) {
      drawCompactTutorialBriefing(
        variant,
        overtime,
        stampCount,
        viewportPresentation,
      );
      return;
    }
    const panel = { x: 164, y: 76, width: 952, height: 568 };
    env.ctx.fillStyle = "rgba(3,14,8,0.985)";
    env.ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
    strokeRect(panel.x, panel.y, panel.width, panel.height, "#d47431", 3);
    strokeRect(
      panel.x + 10,
      panel.y + 10,
      panel.width - 20,
      panel.height - 20,
      "#35492f",
      1,
    );

    drawText(
      `${overtime ? "OVERTIME AUDIT" : "SURVIVAL BRIEFING"} // NIGHT ORDER ${String(variant.number).padStart(2, "0")}`,
      WIDTH * 0.5,
      129,
      32,
      "#f0efd8",
      "center",
      true,
    );
    drawText(
      overtime
        ? `${variant.name} // 2 BALLS • FASTER JOE • STRONGER EVIDENCE • SCORE ×1.30`
        : `${variant.name} // ${variant.briefing}`,
      WIDTH * 0.5,
      163,
      13,
      variant.accent,
      "center",
      true,
    );
    drawText(
      overtime
        ? `AFTER-HOURS TERMS ARE VOLUNTARY. JOE'S ESCALATION IS NOT.  //  DOSSIER ${stampCount}/${PERFORMANCE_STAMPS.length}`
        : masterProductOwnerUnlocked()
          ? "MASTER PRODUCT OWNER SEAL ACTIVE — ALL ORDERS PERFECTED."
        : portfolioUnlocked()
          ? `PORTFOLIO OVERRIDE  //  DOSSIER STAMPS ${stampCount}/${PERFORMANCE_STAMPS.length}  //  C CLEAN • R RECLAIM • B BAIT • E ECHO`
          : stampCount > 0
            ? `DOSSIER STAMPS ${stampCount}/${PERFORMANCE_STAMPS.length}  //  C CLEAN • R RECLAIM • B BAIT • E ECHO`
        : "FIRST: FOLLOW THE MINT LANTERNS. USE A CHIP SHOT WHEN YOU NEED SPACE.",
      WIDTH * 0.5,
      184,
      10,
      "#9caa96",
      "center",
    );

    env.ctx.fillStyle =
      "rgba(32,15,7,0.94)";
    env.ctx.fillRect(
      220,
      196,
      802,
      56,
    );
    strokeRect(
      220,
      196,
      802,
      56,
      "#8f5b32",
      2,
    );
    drawText(
      "5:47 PM // ONE LAST ACTION ITEM",
      WIDTH * 0.5,
      213,
      11,
      "#f0ad68",
      "center",
      true,
    );
    drawText(
      "YOU ARE JOE'S ASSOCIATE PRODUCT ANALYST. HE SENT YOU TO THE FAR-SIDE OFFICE WITH ONE LAST NIGHT ORDER.",
      WIDTH * 0.5,
      232,
      10,
      "#e7e0c7",
      "center",
    );
    drawText(
      "SOUTH GATE LOCKED. BOTH EXITS ARE AHEAD. CHANGE REQUESTS PROVE THE PILOT WAS UNSAFE.",
      WIDTH * 0.5,
      247,
      10,
      "#c99b6a",
      "center",
    );

    const controllerActive = state.inputMethod === "gamepad";
    const touchActive = state.inputMethod === "touch";
    const cards = [
      {
        x: 220,
        icon: 0,
        number: "1",
        title: "COMPLETE CHECKS + FILE",
        detail: "3 CHECKS  •  KEY → SHED  •  VALVE → DRAIN",
        subdetail: "FOLLOW MINT LANTERNS TO YOUR NEXT CHECK",
      },
      {
        x: 500,
        icon: 1,
        number: "2",
        title: "AIM A CHIP SHOT",
        detail: touchActive
          ? "HOLD CHIP  •  SLIDE  •  RELEASE"
          : controllerActive
            ? "HOLD X  •  STICK  •  RELEASE"
            : `HOLD ${keyboardBindingLabel("chip")}  •  ${keyboardBindingLabel("move_left")}/${keyboardBindingLabel("move_right")}  •  RELEASE`,
        subdetail: touchActive
          ? "TAP USE TO RECLAIM — IF JOE ALLOWS"
          : controllerActive
            ? "A RECLAIMS IT — IF JOE ALLOWS"
            : `${keyboardBindingLabel("interact")} RECLAIMS IT — IF JOE ALLOWS`,
      },
      {
        x: 780,
        icon: 2,
        number: "3",
        title: "BREAK CONTACT",
        detail: touchActive
          ? "HOLD CROUCH  •  HOLD LISTEN"
          : controllerActive
            ? "LB CROUCH  •  LT LISTEN"
            : `${keyboardBindingLabel("crouch")} CROUCH  •  ${keyboardBindingLabel("focus")} LISTEN`,
        subdetail:
          "MARKED FOOTING: CROSS, ROUTE WIDE, OR WAIT",
      },
    ];
    for (const card of cards) {
      env.ctx.fillStyle = "rgba(10,28,15,0.94)";
      env.ctx.fillRect(card.x, 262, 242, 166);
      strokeRect(card.x, 262, 242, 166, "#50633e", 2);
      drawText(card.number, card.x + 22, 286, 17, "#d47431", "left", true);
      drawFieldIcon(card.icon, card.x + 121, 319, 78);
      drawText(card.title, card.x + 121, 374, 15, "#f0e8ce", "center", true);
      drawText(card.detail, card.x + 121, 398, 11, "#aebaa5", "center");
      if (card.subdetail) {
        drawText(
          card.subdetail,
          card.x + 121,
          415,
          9,
          "#d69a5c",
          "center",
          true,
        );
      }
    }

    drawText("MOVE", 278, 478, 13, "#8f9f85", "center");
    if (touchActive) {
      drawKeyCap("LEFT PAD", 278, 526, 112);
      drawText("HOLD RUN TO SPRINT — LOUD", 278, 579, 10, "#df8c47", "center");
    } else if (controllerActive) {
      drawKeyCap("L STICK", 278, 526, 112);
      drawText("D-PAD MOVES • RT SPRINTS", 278, 579, 10, "#df8c47", "center");
    } else {
      const movementLabels = [
        keyboardBindingLabel("move_up"),
        keyboardBindingLabel("move_left"),
        keyboardBindingLabel("move_down"),
        keyboardBindingLabel("move_right"),
      ];
      if (
        movementLabels.join("") ===
        "WASD"
      ) {
        drawKeyCap("W", 278, 504, 42);
        drawKeyCap("A", 231, 551, 42);
        drawKeyCap("S", 278, 551, 42);
        drawKeyCap("D", 325, 551, 42);
      } else {
        drawKeyCap(
          movementLabels.join("/"),
          278,
          526,
          194,
        );
      }
      drawText(
        `${keyboardBindingLabel("sprint")} SPRINTS — LOUD`,
        278,
        579,
        11,
        "#df8c47",
        "center",
      );
    }

    drawText("CROUCH", 510, 478, 13, "#8f9f85", "center");
    drawKeyCap(
      touchActive
        ? "CROUCH"
        : controllerActive
          ? "LB"
          : keyboardBindingLabel(
              "crouch",
            ),
      510,
      526,
      touchActive ? 104 : 70,
    );
    drawText("ROUGH HIDES YOU — BUT KEEPS TRACKS", 510, 579, 10, "#9fac96", "center");

    drawText("AIM / CHIP", 760, 478, 13, "#8f9f85", "center");
    drawKeyCap(
      touchActive
        ? "CHIP"
        : controllerActive
          ? "X"
          : keyboardBindingLabel(
              "chip",
            ),
      760,
      526,
      112,
    );
    drawText("JOE FOLLOWS IT — RECLAIM WHEN CLEAR", 760, 579, 10, "#9fac96", "center");

    drawText("INTERACT", 979, 478, 13, "#8f9f85", "center");
    drawKeyCap(
      touchActive
        ? "USE"
        : controllerActive
          ? "A"
          : keyboardBindingLabel(
              "interact",
            ),
      979,
      526,
      112,
    );
    drawText("USE KEY, VALVE, EXITS, LOST BALLS", 979, 579, 10, "#df8c47", "center");

    drawText(
      inputCopy(
        `CLICK + MOUSE LOOK  •  ${keyboardBindingLabel("look_back")} REAR GLANCE  •  ESC PAUSE`,
        "RIGHT STICK LOOK  •  R3 REAR GLANCE  •  START PAUSE",
        "SWIPE OPEN SCREEN TO LOOK  •  HOLD REAR TO GLANCE BEHIND",
      ),
      WIDTH * 0.5,
      604,
      11,
      "#83c9be",
      "center",
      true,
    );

    const pulse = state.reducedMotion
      ? 1
      : 0.62 +
        (Math.sin(state.time * 4.2) +
          1) *
          0.18;
    env.ctx.globalAlpha = pulse;
    drawText(
      touchActive
        ? "MOVE LEFT PAD OR TAP USE TO START"
        : controllerActive
          ? "MOVE OR PRESS A TO START"
          : `MOVE OR PRESS ${keyboardBindingLabel("interact")} TO START`,
      WIDTH * 0.5,
      631,
      16,
      "#ffe2a0",
      "center",
      true,
    );
    env.ctx.globalAlpha = 1;
    if (state.hole.courseEchoRecord) {
      drawText(
        `COURSE ECHO READY  //  ${state.hole.courseEchoRecord.route.toUpperCase()} RECORD  //  CHASE THE SPECTRAL TRAIL`,
        WIDTH * 0.5,
        658,
        10,
        "#83d9c1",
        "center",
        true,
      );
    }
  }

  function drawKeyCap(label, x, y, width) {
    env.ctx.fillStyle = "#17271a";
    env.ctx.fillRect(x - width * 0.5, y - 28, width, 42);
    strokeRect(x - width * 0.5, y - 28, width, 42, "#788a65", 2);
    const fontSize = Math.max(
      9,
      Math.min(
        16,
        (width - 14) /
          Math.max(1, label.length * 0.62),
      ),
    );
    drawText(
      label,
      x,
      y,
      fontSize,
      "#f0edd7",
      "center",
      true,
    );
  }

  function listeningSearchRead() {
    const hole = state.hole;
    const joe = hole?.joe;
    const trailCheck =
      hole?.trailTarget &&
      hole.trailApproachTimer > 0;
    const locus = trailCheck
      ? hole.trailTarget
      : hole?.lastSeenPlayer;
    const joeDistance = joe
      ? worldDistance(
          joe,
          state.player,
        )
      : Infinity;
    const active = Boolean(
      hole?.focus &&
      joe?.mode === "search" &&
      locus &&
      joeDistance <=
        LISTENING_SEARCH_READ_MAX_DISTANCE &&
      !hole.escapeFiling.active &&
      !hole.ballAim.active &&
      !hole.riskAward &&
      !hole.deliveryAward &&
      !hole.blindsideTransfer &&
      !hole.nerveHold?.armed &&
      !hole.nerveHold?.active &&
      !(
        hole.nerveHold?.exitWindow > 0
      ),
    );
    let trend = "unknown";
    let alignment = 0;
    if (joe) {
      const deltaX =
        (state.player.x - joe.x) *
        0.72;
      const deltaY =
        state.player.y - joe.y;
      const distance = Math.max(
        0.01,
        Math.hypot(
          deltaX,
          deltaY,
        ),
      );
      const headingX =
        Math.cos(
          joe.effectHeading,
        ) * 0.72;
      const headingY = Math.sin(
        joe.effectHeading,
      );
      const headingLength = Math.max(
        0.01,
        Math.hypot(
          headingX,
          headingY,
        ),
      );
      alignment =
        (
          headingX * deltaX +
          headingY * deltaY
        ) /
        (
          headingLength *
          distance
        );
      trend =
        joe.effectSpeed < 0.4
          ? "paused"
          : alignment > 0.28
            ? "closing"
            : alignment < -0.28
              ? "receding"
              : "crossing";
    }
    return {
      active,
      trend,
      alignment,
      joeDistance,
      secondsRemaining:
        hole?.searchTimer || 0,
      locus,
      locusKind: trailCheck
        ? "trail_check"
        : "last_signal",
      locusDistance: locus
        ? worldDistance(
            state.player,
            locus,
          )
        : null,
      maximumDistance:
        LISTENING_SEARCH_READ_MAX_DISTANCE,
    };
  }

  function drawListeningFocus() {
    if (!state.hole.focus) {
      return;
    }
    const environment = state.hole.environment || getPlayerEnvironmentState();
    const joeDeltaX = state.hole.joe.x - state.player.x;
    const joeDeltaY = state.hole.joe.y - state.player.y;
    const joeDistance = worldDistance(state.hole.joe, state.player);
    const angle = (Math.atan2(joeDeltaX * 0.72, joeDeltaY) - lookBackView().angle);
    const centerX = WIDTH * 0.5;
    const centerY = HEIGHT * 0.51;
    const radius = 116;
    const pulse = state.reducedMotion ? 0.76 : 0.68 + Math.sin(state.time * 5.2) * 0.16;
    const searchRead =
      listeningSearchRead();
    const cadence =
      state.hole.cadenceRead;

    env.ctx.save();
    const focusShade = env.ctx.createRadialGradient(
      centerX,
      centerY,
      65,
      centerX,
      centerY,
      520,
    );
    focusShade.addColorStop(0, "rgba(4,12,7,0)");
    focusShade.addColorStop(0.52, "rgba(4,12,7,0.16)");
    focusShade.addColorStop(1, "rgba(0,3,2,0.6)");
    env.ctx.fillStyle = focusShade;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);

    env.ctx.strokeStyle = `rgba(224,197,111,${pulse})`;
    env.ctx.lineWidth = 2;
    env.ctx.setLineDash([7, 8]);
    env.ctx.beginPath();
    env.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    env.ctx.stroke();
    env.ctx.setLineDash([]);

    const markerX = centerX + Math.sin(angle) * radius;
    const markerY = centerY - Math.cos(angle) * radius;
    env.ctx.fillStyle = joeDistance < 45 ? "#e65b37" : "#d2ae5b";
    env.ctx.beginPath();
    env.ctx.arc(markerX, markerY, 7, 0, Math.PI * 2);
    env.ctx.fill();
    env.ctx.strokeStyle = `rgba(226,113,67,${pulse})`;
    env.ctx.lineWidth = 2;
    env.ctx.beginPath();
    env.ctx.arc(markerX, markerY, 13 + pulse * 5, 0, Math.PI * 2);
    env.ctx.stroke();

    const direction = listeningPoint(state.player,state.hole.joe,lookBackView().angle).bearing;
    drawText(
      searchRead.active
        ? `JOE ${direction} // ${Math.round(joeDistance)}m // ${searchRead.trend.toUpperCase()}`
        : `JOE ${direction}  •  ${Math.round(joeDistance)}m`,
      centerX,
      centerY + radius + 34,
      13,
      joeDistance < 45 ? "#ff9867" : "#e5cf8c",
      "center",
      true,
    );

    if (
      cadence.active ||
      cadence.armed ||
      cadence.forecast
    ) {
      const cadenceProgress =
        cadence.active
          ? clamp(
              cadence.progress /
                CADENCE_READ_SECONDS,
              0,
              1,
            )
          : cadence.forecast
            ? clamp(
                cadence.forecast.timer /
                  cadence.forecast.duration,
                0,
                1,
              )
            : 0;
      const cadenceColor =
        cadence.forecast
          ? "#8de2c1"
          : "#d8c879";
      env.ctx.strokeStyle =
        cadenceColor;
      env.ctx.lineWidth = 3;
      env.ctx.beginPath();
      env.ctx.arc(
        centerX,
        centerY,
        radius + 17,
        -Math.PI * 0.5,
        -Math.PI * 0.5 +
          Math.PI * 2 *
            cadenceProgress,
      );
      env.ctx.stroke();
      drawText(
        cadence.active
          ? `READING MOWER CADENCE // ${Math.round(cadenceProgress * 100)}%`
          : cadence.forecast
            ? `ROUTE FORECAST // ${Math.ceil(cadence.forecast.timer)}s`
            : inputCopy(
                `CADENCE READY // HOLD ${keyboardBindingLabel("focus")}`,
                "CADENCE READY // HOLD LT",
                "CADENCE READY // HOLD LISTEN",
              ),
        centerX,
        centerY -
          radius -
          24,
        10,
        cadenceColor,
        "center",
        true,
      );
      if (cadence.forecast) {
        const targetDeltaX =
          cadence.forecast.target.x -
          state.player.x;
        const targetDeltaY =
          cadence.forecast.target.y -
          state.player.y;
        const targetAngle = (Math.atan2(targetDeltaX * 0.72, targetDeltaY) - lookBackView().angle);
        const targetX =
          centerX +
          Math.sin(targetAngle) *
            (radius - 25);
        const targetY =
          centerY -
          Math.cos(targetAngle) *
            (radius - 25);
        env.ctx.fillStyle =
          cadenceColor;
        polygon([
          [targetX, targetY - 6],
          [targetX + 6, targetY],
          [targetX, targetY + 6],
          [targetX - 6, targetY],
        ]);
      }
    }

    if (searchRead.active) {
      const trendColor =
        searchRead.trend === "closing"
          ? "#ef7c4d"
          : searchRead.trend ===
                "receding"
            ? "#8fc99c"
            : searchRead.trend ===
                  "crossing"
              ? "#e0bc68"
              : "#b4b69a";
      env.ctx.strokeStyle = trendColor;
      env.ctx.lineWidth = 3;
      env.ctx.beginPath();
      env.ctx.arc(
        centerX,
        centerY,
        radius + 9,
        angle -
          Math.PI * 0.5 -
          0.34,
        angle -
          Math.PI * 0.5 +
          0.34,
      );
      env.ctx.stroke();

      const projectedLocus =
        worldToScreen(
          searchRead.locus.x,
          searchRead.locus.y,
        );
      const locusPoint =
        transformCourseScreenPoint(
          projectedLocus,
        );
      const locusOnScreen =
        projectedLocus.visible &&
        locusPoint.x > 70 &&
        locusPoint.x < WIDTH - 330 &&
        locusPoint.y > 104 &&
        locusPoint.y < HEIGHT - 96;
      if (locusOnScreen) {
        const sweepPhase =
          state.reducedMotion
            ? 0.42
            : (
                state.time * 0.62
              ) % 1;
        const locusScale = clamp(
          projectedLocus.scale,
          0.62,
          1.35,
        );
        const sweepRadius =
          (
            20 +
            sweepPhase * 18
          ) *
          locusScale;
        env.ctx.strokeStyle =
          `rgba(224,188,104,${0.58 - sweepPhase * 0.28})`;
        env.ctx.lineWidth = 2;
        env.ctx.setLineDash([7, 6]);
        env.ctx.beginPath();
        env.ctx.ellipse(
          locusPoint.x,
          locusPoint.y,
          sweepRadius,
          sweepRadius * 0.34,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
        env.ctx.setLineDash([]);
        env.ctx.fillStyle =
          "rgba(224,188,104,0.74)";
        env.ctx.fillRect(
          locusPoint.x - 2,
          locusPoint.y - 2,
          4,
          4,
        );
        drawText(
          `${searchRead.locusKind === "trail_check" ? "TRAIL CHECK" : "LAST TRACE"} // ${Math.round(searchRead.locusDistance)}m // ${Math.ceil(searchRead.secondsRemaining)}s`,
          locusPoint.x,
          locusPoint.y -
            sweepRadius * 0.48 -
            12,
          9,
          "#e5cd8c",
          "center",
          true,
        );
      }
    }

    if (environment.nearestCover) {
      const coverDeltaX = environment.nearestCover.x - state.player.x;
      const coverDeltaY = environment.nearestCover.y - state.player.y;
      const coverAngle = (Math.atan2(coverDeltaX * 0.72, coverDeltaY) - lookBackView().angle);
      const coverX = centerX + Math.sin(coverAngle) * (radius - 27);
      const coverY = centerY - Math.cos(coverAngle) * (radius - 27);
      env.ctx.strokeStyle = "#86b57b";
      env.ctx.lineWidth = 3;
      env.ctx.strokeRect(coverX - 6, coverY - 6, 12, 12);
      drawText(
        `COVER ${Math.max(0, Math.round(environment.nearestCoverDistance))}m`,
        coverX,
        coverY - 15,
        9,
        "#9bc58f",
        "center",
        true,
      );
    }
    if (
      state.hole.sprinklerSoakTimer > 0 &&
      environment.wetZone
    ) {
      const wetDeltaX =
        environment.wetZone.x -
        state.player.x;
      const wetDeltaY =
        environment.wetZone.y -
        state.player.y;
      const wetAngle = (Math.atan2(wetDeltaX * 0.72, wetDeltaY) - lookBackView().angle);
      const wetX =
        centerX +
        Math.sin(wetAngle) *
          (radius - 63);
      const wetY =
        centerY -
        Math.cos(wetAngle) *
          (radius - 63);
      env.ctx.strokeStyle = "#78c8bd";
      env.ctx.lineWidth = 2;
      env.ctx.beginPath();
      env.ctx.arc(wetX, wetY, 6, 0, Math.PI * 2);
      env.ctx.stroke();
      drawText(
        environment.wet
          ? `IN WATER • ${Math.ceil(state.hole.sprinklerSoakTimer)}s`
          : `WET TURF ${Math.max(0, Math.round(environment.wetZoneEdgeDistance))}m`,
        wetX,
        wetY + 18,
        9,
        "#9ed8ce",
        "center",
        true,
      );
    }
    if (
      environment.sandZone &&
      (
        environment.sand ||
        environment.sandZoneEdgeDistance <
          90
      )
    ) {
      const sandDeltaX =
        environment.sandZone.x -
        state.player.x;
      const sandDeltaY =
        environment.sandZone.y -
        state.player.y;
      const sandAngle = (Math.atan2(sandDeltaX * 0.72, sandDeltaY) - lookBackView().angle);
      const sandX =
        centerX +
        Math.sin(sandAngle) *
          (radius - 52);
      const sandY =
        centerY -
        Math.cos(sandAngle) *
          (radius - 52);
      env.ctx.strokeStyle =
        environment.sand
          ? "#e7bb6b"
          : "#9a7749";
      env.ctx.lineWidth = 2;
      env.ctx.beginPath();
      env.ctx.ellipse(
        sandX,
        sandY,
        8,
        4,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      drawText(
        environment.sand
          ? "IN SAND • SPEED 72%"
          : `BUNKER ${Math.max(0, Math.round(environment.sandZoneEdgeDistance))}m`,
        sandX,
        sandY + 18,
        9,
        environment.sand
          ? "#edc57d"
          : "#ae8d5a",
        "center",
        true,
      );
    }
    const changeRequest =
      activeChangeRequest();
    const changeRequestDistance =
      worldDistance(
        state.player,
        changeRequest,
      );
    if (
      !state.hole.changeRequestCollected &&
      !state.hole.appealUsed &&
      changeRequestDistance < 150
    ) {
      const requestDeltaX =
        changeRequest.x -
        state.player.x;
      const requestDeltaY =
        changeRequest.y -
        state.player.y;
      const requestAngle = (Math.atan2(requestDeltaX * 0.72, requestDeltaY) - lookBackView().angle);
      const requestX =
        centerX +
        Math.sin(requestAngle) *
          (radius + 18);
      const requestY =
        centerY -
        Math.cos(requestAngle) *
          (radius + 18);
      env.ctx.fillStyle = "#d86232";
      polygon([
        [
          requestX,
          requestY - 7,
        ],
        [
          requestX + 7,
          requestY,
        ],
        [
          requestX,
          requestY + 7,
        ],
        [
          requestX - 7,
          requestY,
        ],
      ]);
      env.ctx.strokeStyle = "#efab6c";
      env.ctx.lineWidth = 2;
      env.ctx.strokeRect(
        requestX - 6,
        requestY - 6,
        12,
        12,
      );
      drawText(
        `${changeRequest.code} ${Math.round(changeRequestDistance)}m`,
        requestX,
        requestY - 14,
        9,
        "#f0a466",
        "center",
        true,
      );
    }
    const nearestBall =
      nearestRecoverableBall();
    if (
      nearestBall.ball &&
      nearestBall.distance < 90
    ) {
      const ballDeltaX =
        nearestBall.ball.x -
        state.player.x;
      const ballDeltaY =
        nearestBall.ball.y -
        state.player.y;
      const ballAngle = (Math.atan2(ballDeltaX * 0.72, ballDeltaY) - lookBackView().angle);
      const ballX =
        centerX +
        Math.sin(ballAngle) *
          (radius - 34);
      const ballY =
        centerY -
        Math.cos(ballAngle) *
          (radius - 34);
      const ballDanger =
        golfBallDangerState(
          nearestBall.ball,
        );
      env.ctx.fillStyle =
        ballDanger.dangerous
          ? "#e89651"
          : "#ece2b9";
      env.ctx.beginPath();
      env.ctx.arc(
        ballX,
        ballY,
        4,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      env.ctx.strokeStyle =
        ballDanger.dangerous
          ? "#ee8d4c"
          : "#c9b96d";
      env.ctx.strokeRect(
        ballX - 7,
        ballY - 7,
        14,
        14,
      );
      drawText(
        `${ballDanger.dangerous ? "RISKY BALL" : "BALL"} ${Math.round(nearestBall.distance)}m`,
        ballX,
        ballY - 14,
        9,
        ballDanger.dangerous
          ? "#f1a166"
          : "#e5d89e",
        "center",
        true,
      );
    }
    if (
      environment.nearestTrack &&
      environment.nearestTrackDistance < 52
    ) {
      const track = environment.nearestTrack;
      const trackDeltaX =
        track.x - state.player.x;
      const trackDeltaY =
        track.y - state.player.y;
      const trackAngle = (Math.atan2(trackDeltaX * 0.72, trackDeltaY) - lookBackView().angle);
      const trackX =
        centerX +
        Math.sin(trackAngle) * (radius - 48);
      const trackY =
        centerY -
        Math.cos(trackAngle) * (radius - 48);
      env.ctx.fillStyle = track.discovered
        ? "#d86439"
        : "#d2b75e";
      env.ctx.beginPath();
      env.ctx.arc(trackX, trackY, 4, 0, Math.PI * 2);
      env.ctx.fill();
      drawText(
        `${track.discovered ? "FOUND TRAIL" : "BENT GRASS"} ${Math.round(environment.nearestTrackDistance)}m`,
        trackX,
        trackY + 17,
        9,
        track.discovered ? "#ee8d61" : "#dfcb83",
        "center",
        true,
      );
    }
    if (
      environment.recentJoeCut &&
      environment.recentJoeCutDistance <=
        JOE_CUT_CLUE_MAX_DISTANCE
    ) {
      const cut =
        environment.recentJoeCut;
      const cutFreshness =
        joeCutFreshness(cut);
      const cutColor =
        cutFreshness === "fresh"
          ? "#cde080"
          : cutFreshness === "warm"
            ? "#c9ae5f"
            : "#928d5b";
      const cutDeltaX =
        cut.x - state.player.x;
      const cutDeltaY =
        cut.y - state.player.y;
      const cutAngle = (Math.atan2(cutDeltaX * 0.72, cutDeltaY) - lookBackView().angle);
      const cutRadius =
        radius - 54;
      const cutX =
        centerX +
        Math.sin(cutAngle) *
          cutRadius;
      const cutY =
        centerY -
        Math.cos(cutAngle) *
          cutRadius;
      const headingX =
        Math.cos(cut.heading);
      const headingY =
        -Math.sin(cut.heading) *
        0.55;
      const headingLength =
        Math.max(
          0.01,
          Math.hypot(
            headingX,
            headingY,
          ),
        );
      const directionX =
        headingX /
        headingLength;
      const directionY =
        headingY /
        headingLength;
      env.ctx.strokeStyle =
        cutColor;
      env.ctx.lineWidth = 2;
      env.ctx.beginPath();
      env.ctx.moveTo(
        cutX -
          directionX * 11,
        cutY -
          directionY * 11,
      );
      env.ctx.lineTo(
        cutX +
          directionX * 11,
        cutY +
          directionY * 11,
      );
      env.ctx.stroke();
      env.ctx.beginPath();
      env.ctx.moveTo(
        cutX +
          directionX * 11,
        cutY +
          directionY * 11,
      );
      env.ctx.lineTo(
        cutX +
          directionX * 4 -
          directionY * 5,
        cutY +
          directionY * 4 +
          directionX * 5,
      );
      env.ctx.moveTo(
        cutX +
          directionX * 11,
        cutY +
          directionY * 11,
      );
      env.ctx.lineTo(
        cutX +
          directionX * 4 +
          directionY * 5,
        cutY +
          directionY * 4 -
          directionX * 5,
      );
      env.ctx.stroke();
      env.ctx.fillStyle =
        cutColor;
      env.ctx.fillRect(
        cutX - 2,
        cutY - 2,
        4,
        4,
      );
      const cutLogged =
        state.hole
          .cutTraceLoggedIds.includes(
            cut.id,
          );
      const traceProgress =
        cutLogged
          ? 1
          : state.hole
                .cutTraceCandidateId ===
              cut.id
            ? clamp(
                state.hole
                  .cutTraceProgress /
                  CUT_TRACE_SCAN_SECONDS,
                0,
                1,
              )
            : 0;
      if (!cutLogged) {
        env.ctx.strokeStyle =
          cutColor;
        env.ctx.lineWidth = 2;
        env.ctx.beginPath();
        env.ctx.arc(
          cutX,
          cutY,
          16,
          -Math.PI * 0.5,
          -Math.PI * 0.5 +
            Math.PI *
              2 *
              traceProgress,
        );
        env.ctx.stroke();
      }
      drawText(
        `${cutFreshness.toUpperCase()} CUT ${Math.round(environment.recentJoeCutDistance)}m • ${Math.ceil(cut.age)}s • ${
          cutLogged
            ? "LOGGED"
            : `TRACE ${Math.round(traceProgress * 100)}%`
        }`,
        cutX,
        cutY +
          (
            cutY < centerY
              ? -16
              : 20
          ),
        9,
        cutColor,
        "center",
        true,
      );
    }
    env.ctx.restore();
  }

  function drawCadenceForecast() {
    const forecast =
      state.hole.cadenceRead
        ?.forecast;
    if (!forecast) {
      return;
    }
    const fade = clamp(
      Math.min(
        forecast.timer / 0.55,
        (
          forecast.duration -
          forecast.timer
        ) /
          0.22,
      ),
      0,
      1,
    );
    const pulse = state.reducedMotion
      ? 0.72
      : 0.66 +
        Math.sin(
          state.time * 4.2,
        ) *
          0.12;
    env.ctx.save();
    env.ctx.globalAlpha = fade;
    env.ctx.strokeStyle =
      `rgba(121,215,181,${pulse})`;
    env.ctx.lineWidth = 2;
    env.ctx.setLineDash([8, 7]);
    for (
      let index = 1;
      index < forecast.path.length;
      index += 1
    ) {
      const previous =
        worldToScreen(
          forecast.path[index - 1]
            .x,
          forecast.path[index - 1]
            .y,
        );
      const current = worldToScreen(
        forecast.path[index].x,
        forecast.path[index].y,
      );
      if (
        !previous.visible &&
        !current.visible
      ) {
        continue;
      }
      env.ctx.beginPath();
      env.ctx.moveTo(
        previous.x,
        previous.y,
      );
      env.ctx.lineTo(
        current.x,
        current.y,
      );
      env.ctx.stroke();
    }
    env.ctx.setLineDash([]);
    const targetPoint =
      worldToScreen(
        forecast.target.x,
        forecast.target.y,
      );
    if (
      targetPoint.visible &&
      targetPoint.x > 68 &&
      targetPoint.x < WIDTH - 316
    ) {
      const scale = clamp(
        targetPoint.scale,
        0.58,
        1.55,
      );
      const ringPulse =
        state.reducedMotion
          ? 0
          : Math.sin(
              state.time * 4.2,
            ) *
            4 *
            scale;
      env.ctx.strokeStyle =
        "#79d7b5";
      env.ctx.lineWidth = Math.max(
        1,
        2.2 * scale,
      );
      env.ctx.beginPath();
      env.ctx.ellipse(
        targetPoint.x,
        targetPoint.y,
        18 * scale + ringPulse,
        6 * scale +
          ringPulse * 0.2,
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.fillStyle =
        "rgba(121,215,181,0.88)";
      polygon([
        [
          targetPoint.x,
          targetPoint.y -
            9 * scale,
        ],
        [
          targetPoint.x +
            7 * scale,
          targetPoint.y,
        ],
        [
          targetPoint.x,
          targetPoint.y +
            9 * scale,
        ],
        [
          targetPoint.x -
            7 * scale,
          targetPoint.y,
        ],
      ]);
      drawText(
        `NEXT TURN // ${Math.ceil(forecast.timer)}s`,
        targetPoint.x,
        targetPoint.y -
          18 * scale,
        9,
        "#a8ead1",
        "center",
        true,
      );
    }
    env.ctx.restore();
  }

  function drawCadenceForecastCompass() {
    const forecast =
      state.hole.cadenceRead
        ?.forecast;
    if (
      !forecast ||
      state.hole.focus ||
      state.hole.riskAward ||
      (
        state.hole.deliveryAward &&
        !deliveryAwardDeferredByCriticalFocus()
      ) ||
      state.hole.joe.mode !==
        "patrol"
    ) {
      return;
    }
    const projected = worldToScreen(
      forecast.target.x,
      forecast.target.y,
    );
    const screenPoint =
      transformCourseScreenPoint(
        projected,
      );
    if (
      projected.visible &&
      screenPoint.x > 76 &&
      screenPoint.x < WIDTH - 316 &&
      screenPoint.y > 104 &&
      screenPoint.y < HEIGHT - 92
    ) {
      return;
    }
    const deltaX =
      forecast.target.x -
      state.player.x;
    const deltaY =
      forecast.target.y -
      state.player.y;
    const angle = (Math.atan2(deltaX * 0.72, deltaY) - lookBackView().angle);
    const direction =
      directionFromPlayer(
        forecast.target,
      ) || "AHEAD";
    const centerX =
      WIDTH * 0.5;
    const centerY =
      HEIGHT * 0.5;
    const anchorX = clamp(
      centerX +
        Math.sin(angle) * 205,
      500,
      WIDTH - 360,
    );
    const anchorY = clamp(
      centerY -
        Math.cos(angle) * 112,
      224,
      HEIGHT - 158,
    );
    const fade = clamp(
      forecast.timer / 0.5,
      0,
      1,
    );
    const pulse = state.reducedMotion
      ? 0
      : Math.sin(
          state.time * 4.2,
        ) *
        2;
    env.ctx.save();
    env.ctx.globalAlpha = fade;
    env.ctx.fillStyle =
      "rgba(3,12,8,0.82)";
    env.ctx.fillRect(
      anchorX - 94,
      anchorY - 16,
      188,
      32,
    );
    strokeRect(
      anchorX - 94,
      anchorY - 16,
      188,
      32,
      "#79d7b5",
      1,
    );
    env.ctx.fillStyle =
      "#8de2c1";
    polygon([
      [
        anchorX - 76,
        anchorY - 6 - pulse,
      ],
      [
        anchorX - 70 + pulse,
        anchorY,
      ],
      [
        anchorX - 76,
        anchorY + 6 + pulse,
      ],
      [
        anchorX - 82 - pulse,
        anchorY,
      ],
    ]);
    drawText(
      `JOE NEXT ${direction} // ${Math.round(worldDistance(state.player, forecast.target))}m`,
      anchorX + 10,
      anchorY + 4,
      9,
      "#b7ead5",
      "center",
      true,
    );
    env.ctx.restore();
  }

  function drawCutTraceMemory() {
    const hole = state.hole;
    const memory =
      hole.cutTraceMemory;
    if (
      hole.focus ||
      !memory ||
      memory.timer <= 0
    ) {
      return;
    }
    const point = worldToScreen(
      memory.x,
      memory.y,
    );
    if (
      !point.visible ||
      point.x < 70 ||
      point.x > WIDTH - 330
    ) {
      return;
    }
    const remaining =
      clamp(
        memory.timer /
          memory.duration,
        0,
        1,
      );
    const alpha =
      clamp(
        remaining / 0.22,
        0,
        1,
      );
    const color =
      memory.freshness === "fresh"
        ? "#cde080"
        : memory.freshness === "warm"
          ? "#c9ae5f"
          : "#928d5b";
    const pulse =
      state.reducedMotion
        ? 0
        : Math.sin(
            state.time * 5.5,
          ) *
          2;
    const headingX =
      Math.cos(memory.heading);
    const headingY =
      -Math.sin(
        memory.heading,
      ) *
      0.55;
    const headingLength =
      Math.max(
        0.01,
        Math.hypot(
          headingX,
          headingY,
        ),
      );
    const directionX =
      headingX /
      headingLength;
    const directionY =
      headingY /
      headingLength;
    const scale =
      clamp(
        point.scale,
        0.72,
        1.45,
      );
    env.ctx.save();
    env.ctx.globalAlpha =
      alpha *
      (
        0.62 +
        remaining * 0.3
      );
    env.ctx.strokeStyle =
      color;
    env.ctx.lineWidth = Math.max(
      1,
      2 * scale,
    );
    env.ctx.setLineDash([
      6 * scale,
      5 * scale,
    ]);
    env.ctx.beginPath();
    env.ctx.ellipse(
      point.x,
      point.y,
      (
        23 +
        pulse
      ) *
        scale,
      7 * scale,
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();
    env.ctx.setLineDash([]);
    env.ctx.beginPath();
    env.ctx.moveTo(
      point.x -
        directionX *
          16 *
          scale,
      point.y -
        directionY *
          16 *
          scale,
    );
    env.ctx.lineTo(
      point.x +
        directionX *
          18 *
          scale,
      point.y +
        directionY *
          18 *
          scale,
    );
    env.ctx.stroke();
    const tipX =
      point.x +
      directionX *
        18 *
        scale;
    const tipY =
      point.y +
      directionY *
        18 *
        scale;
    env.ctx.fillStyle =
      color;
    polygon([
      [
        tipX,
        tipY,
      ],
      [
        tipX -
          directionX *
            8 *
            scale -
          directionY *
            5 *
            scale,
        tipY -
          directionY *
            8 *
            scale +
          directionX *
            5 *
            scale,
      ],
      [
        tipX -
          directionX *
            8 *
            scale +
          directionY *
            5 *
            scale,
        tipY -
          directionY *
            8 *
            scale -
          directionX *
            5 *
            scale,
      ],
    ]);
    const counterProgress =
      clamp(
        memory.counterDistance /
          COUNTER_ROUTE_DISTANCE,
        0,
        1,
      );
    const counterLength =
      (
        12 +
        counterProgress * 11
      ) *
      scale;
    env.ctx.strokeStyle =
      "#e4b75c";
    env.ctx.lineWidth = Math.max(
      1,
      1.6 * scale,
    );
    env.ctx.beginPath();
    env.ctx.moveTo(
      point.x,
      point.y,
    );
    env.ctx.lineTo(
      point.x -
        directionX *
          counterLength,
      point.y -
        directionY *
          counterLength,
    );
    env.ctx.stroke();
    env.ctx.fillStyle =
      "#e4b75c";
    env.ctx.beginPath();
    env.ctx.arc(
      point.x -
        directionX *
          counterLength,
      point.y -
        directionY *
          counterLength,
      Math.max(
        2,
        2.5 * scale,
      ),
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    drawText(
      memory.resolved
        ? "COUNTER-ROUTE // QUIET"
        : `CUT BACK ${Math.round(memory.counterDistance)}/${COUNTER_ROUTE_DISTANCE}m • ${Math.ceil(memory.timer)}s`,
      point.x,
      point.y -
        18 *
          scale,
      9,
      color,
      "center",
      true,
    );
    env.ctx.restore();
  }

  function drawCutTraceFeedback() {
    if (!cutTraceScanOwnsSignalLane()) {
      return;
    }
    const hole = state.hole;
    const environment =
      hole.environment ||
      getPlayerEnvironmentState();
    const cut =
      environment.recentJoeCut;
    const progress = clamp(
      hole.cutTraceProgress /
        CUT_TRACE_SCAN_SECONDS,
      0,
      1,
    );
    const accent =
      cut &&
      joeCutFreshness(cut) ===
        "fresh"
        ? "#cde080"
        : "#c9ae5f";
    const panelWidth = 356;
    const panelHeight = 58;
    const panelX =
      WIDTH * 0.5 -
      panelWidth * 0.5;
    const panelY =
      HEIGHT * 0.52 + 112;
    const pulse = state.reducedMotion
      ? 0
      : Math.sin(
          state.time * 6.2,
        ) * 0.035;
    env.ctx.save();
    env.ctx.globalAlpha = 0.95 + pulse;
    env.ctx.fillStyle =
      "rgba(3,13,7,0.93)";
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
      accent,
      2,
    );
    drawText(
      `READING CUT TRACE // ${Math.round(progress * 100)}%`,
      WIDTH * 0.5,
      panelY + 20,
      11,
      accent,
      "center",
      true,
    );
    env.ctx.fillStyle = "#1a2517";
    env.ctx.fillRect(
      panelX + 20,
      panelY + 29,
      panelWidth - 40,
      7,
    );
    env.ctx.fillStyle = accent;
    env.ctx.fillRect(
      panelX + 20,
      panelY + 29,
      (
        panelWidth - 40
      ) * progress,
      7,
    );
    const cutDistance =
      environment
        .recentJoeCutDistance;
    drawText(
      inputCopy(
        `HOLD ${keyboardBindingLabel("focus")} // ${cut ? joeCutFreshness(cut).toUpperCase() : "JOE"} CUT ${cutDistance === null || cutDistance === undefined ? "--" : Math.round(cutDistance)}m // READ HEADING`,
        `HOLD LT // ${cut ? joeCutFreshness(cut).toUpperCase() : "JOE"} CUT ${cutDistance === null || cutDistance === undefined ? "--" : Math.round(cutDistance)}m // READ HEADING`,
        `HOLD LISTEN // ${cut ? joeCutFreshness(cut).toUpperCase() : "JOE"} CUT ${cutDistance === null || cutDistance === undefined ? "--" : Math.round(cutDistance)}m // READ HEADING`,
      ),
      WIDTH * 0.5,
      panelY + 49,
      9,
      "#bac5a9",
      "center",
      true,
    );
    env.ctx.restore();
  }

  function contactBreakFeedbackVisible() {
    return Boolean(
      state.hole?.joe?.mode ===
        "chase" &&
      activeHudPresentationFocus() !==
        "final_filing",
    );
  }

  function drawContactBreakFeedback() {
    const hole = state.hole;
    if (!contactBreakFeedbackVisible()) {
      return;
    }
    const visualContact = hole.hasLineOfSight;
    const audibleContact = hole.playerAudible;
    const breaking =
      !visualContact &&
      !audibleContact;
    const progress = breaking
      ? clamp(hole.lostSightTimer / 1.25, 0, 1)
      : 0;
    const riskPreview =
      hole.riskBreakBonuses.length < 3
        ? hole.currentRiskPremium
        : 0;
    const joeDirection =
      directionFromPlayer(
        hole.joe,
      ) || "NEARBY";
    const appeal =
      emergencyAppealState();
    const nerveActive = Boolean(
      hole.nerveHold?.active &&
      !appeal.eligible,
    );
    const panel = {
      x: WIDTH * 0.5 - 176,
      y: HEIGHT *
        (appeal.eligible
          ? 0.63
          : 0.67),
      width: 352,
      height:
        appeal.eligible
          ? 94
          : nerveActive
            ? 76
            : 54,
    };
    env.ctx.save();
    env.ctx.fillStyle = "rgba(8,3,2,0.86)";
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
      breaking ? "#80ad73" : "#d0522e",
      2,
    );
    env.ctx.fillStyle = "#171e15";
    env.ctx.fillRect(
      panel.x + 18,
      panel.y + 31,
      panel.width - 36,
      9,
    );
    env.ctx.fillStyle = breaking
      ? "#82b878"
      : audibleContact && !visualContact
        ? "#d69b48"
        : "#d64c2c";
    env.ctx.fillRect(
      panel.x + 18,
      panel.y + 31,
      (panel.width - 36) *
        (breaking ? progress : 1),
      9,
    );
    const label = breaking
      ? `CONTACT BREAK ${Math.round(progress * 100)}% • STAY QUIET // RISK +${riskPreview}`
      : visualContact
        ? `JOE ${joeDirection} • FIND SOLID COVER // RISK +${riskPreview}`
        : `COVER HELD • STILL AUDIBLE // RISK +${riskPreview}`;
    drawText(
      label,
      WIDTH * 0.5,
      panel.y + 22,
      fittedTextSize(
        label,
        11,
        panel.width - 24,
        9,
        true,
      ),
      breaking ? "#b8d6ad" : "#ffad78",
      "center",
      true,
    );
    if (appeal.eligible) {
      env.ctx.fillStyle =
        "rgba(71,29,10,0.72)";
      env.ctx.fillRect(
        panel.x + 2,
        panel.y + 52,
        panel.width - 4,
        40,
      );
      env.ctx.strokeStyle =
        "rgba(240,158,79,0.72)";
      env.ctx.lineWidth = 1;
      env.ctx.beginPath();
      env.ctx.moveTo(
        panel.x + 14,
        panel.y + 53,
      );
      env.ctx.lineTo(
        panel.x + panel.width - 14,
        panel.y + 53,
      );
      env.ctx.stroke();
      drawText(
        inputCopy(
          `${keyboardBindingLabel("interact")} — FILE EMERGENCY APPEAL`,
          "A — FILE EMERGENCY APPEAL",
          "TAP USE — FILE EMERGENCY APPEAL",
        ),
        WIDTH * 0.5,
        panel.y + 69,
        10,
        "#ffd08b",
        "center",
        true,
      );
      drawText(
        `${appeal.code} // FORFEIT +${appeal.forfeitedBonus} // REVIEW ${appeal.reviewSeconds.toFixed(1)}s`,
        WIDTH * 0.5,
        panel.y + 85,
        9,
        "#dba470",
        "center",
      );
    } else if (nerveActive) {
      const nerveProgress =
        clamp(
          hole.nerveHold.progress /
            NERVE_HOLD_SECONDS,
          0,
          1,
        );
      env.ctx.strokeStyle =
        "rgba(132,183,140,0.62)";
      env.ctx.lineWidth = 1;
      env.ctx.beginPath();
      env.ctx.moveTo(
        panel.x + 16,
        panel.y + 50,
      );
      env.ctx.lineTo(
        panel.x + panel.width - 16,
        panel.y + 50,
      );
      env.ctx.stroke();
      drawText(
        inputCopy(
          `NERVE ${Math.round(nerveProgress * 100)}% • KEEP ${keyboardBindingLabel("crouch")} + ${keyboardBindingLabel("focus")} • DO NOT MOVE`,
          `NERVE ${Math.round(nerveProgress * 100)}% • KEEP LB + LT • DO NOT MOVE`,
          `NERVE ${Math.round(nerveProgress * 100)}% • KEEP CROUCH + LISTEN • DO NOT MOVE`,
        ),
        WIDTH * 0.5,
        panel.y + 67,
        9,
        "#a9d4b0",
        "center",
        true,
      );
    }
    env.ctx.restore();
  }

  function drawAppealReviewFeedback() {
    const hole = state.hole;
    const document =
      hole.appealDocument;
    if (
      !document ||
      hole.appealReviewTimer <= 0
    ) {
      return;
    }
    const progress = clamp(
      hole.appealReviewTimer /
        document.duration,
      0,
      1,
    );
    const panel = {
      x: WIDTH * 0.5 - 190,
      y: HEIGHT * 0.64,
      width: 380,
      height: 72,
    };
    const pulse = state.reducedMotion
      ? 0
      : Math.sin(
          hole.elapsed * 6.5,
        ) *
        0.08;
    env.ctx.save();
    env.ctx.fillStyle = "rgba(12,6,3,0.91)";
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
      `rgba(235,139,68,${0.82 + pulse})`,
      2,
    );
    drawText(
      `JOE REVIEWING ${document.code}  //  ${hole.appealReviewTimer.toFixed(1)}s`,
      WIDTH * 0.5,
      panel.y + 23,
      12,
      "#ffd193",
      "center",
      true,
    );
    env.ctx.fillStyle = "#28170e";
    env.ctx.fillRect(
      panel.x + 24,
      panel.y + 34,
      panel.width - 48,
      7,
    );
    env.ctx.fillStyle = "#e98645";
    env.ctx.fillRect(
      panel.x + 24,
      panel.y + 34,
      (panel.width - 48) *
        progress,
      7,
    );
    drawText(
      `EVIDENCE +${CHANGE_REQUEST_BONUS} FORFEITED  //  MOVE NOW`,
      WIDTH * 0.5,
      panel.y + 59,
      10,
      "#dfa36f",
      "center",
      true,
    );
    env.ctx.restore();
  }

  function drawStatusRequestFeedback() {
    const request =
      state.hole.statusRequest;
    if (!request.active) {
      return;
    }
    const deadlineProgress = clamp(
      request.timer /
        request.duration,
      0,
      1,
    );
    const responseProgress = clamp(
      request.responseProgress /
        request.responseDuration,
      0,
      1,
    );
    const urgent = request.timer < 2;
    const cancelled =
      !request.responding &&
      request.responseCancels > 0;
    const color = request.responding
      ? "#83c8aa"
      : urgent
        ? "#e36b45"
        : "#e4b35d";
    const pulse = state.reducedMotion
      ? 0
      : Math.sin(
          state.hole.elapsed *
            (urgent ? 8 : 4.5),
        ) *
        0.08;
    const panel = {
      x: WIDTH * 0.5 - 222,
      y: HEIGHT * 0.59,
      width: 444,
      height: 128,
    };
    env.ctx.save();
    env.ctx.fillStyle = "rgba(5,10,7,0.94)";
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
      color,
      2,
    );
    env.ctx.strokeStyle =
      `rgba(232,180,91,${0.45 + pulse})`;
    env.ctx.lineWidth = 1;
    env.ctx.beginPath();
    env.ctx.moveTo(
      panel.x + 18,
      panel.y + 31,
    );
    env.ctx.lineTo(
      panel.x + panel.width - 18,
      panel.y + 31,
    );
    env.ctx.stroke();
    drawText(
      cancelled
        ? `DRAFT CANCELLED // ${request.code} // ${request.timer.toFixed(1)}s`
        : `JOE // ${request.code} — ${request.label}  ${request.timer.toFixed(1)}s`,
      WIDTH * 0.5,
      panel.y + 22,
      12,
      color,
      "center",
      true,
    );
    drawText(
      `“${request.joeLine || request.request}”`,
      WIDTH * 0.5,
      panel.y + 48,
      10,
      "#ded8bd",
      "center",
    );
    env.ctx.fillStyle = "#182119";
    env.ctx.fillRect(
      panel.x + 28,
      panel.y + 61,
      panel.width - 56,
      8,
    );
    env.ctx.fillStyle = color;
    env.ctx.fillRect(
      panel.x + 28,
      panel.y + 61,
      (panel.width - 56) *
        (
          request.responding
            ? responseProgress
            : deadlineProgress
        ),
      8,
    );
    drawText(
      request.responding
        ? `SUBMITTING ${Math.round(responseProgress * 100)}% // MOVEMENT CANCELS`
        : cancelled
          ? inputCopy(
              `${keyboardBindingLabel("interact")} — RESTART UPDATE // HOLD STILL ${request.responseDuration.toFixed(2)}s`,
              `A — RESTART UPDATE // HOLD STILL ${request.responseDuration.toFixed(2)}s`,
              `TAP USE — RESTART UPDATE // HOLD STILL ${request.responseDuration.toFixed(2)}s`,
            )
        : inputCopy(
            `${keyboardBindingLabel("interact")} — ACKNOWLEDGE // HOLD STILL ${request.responseDuration.toFixed(2)}s`,
            `A — ACKNOWLEDGE // HOLD STILL ${request.responseDuration.toFixed(2)}s`,
            `TAP USE — ACKNOWLEDGE // HOLD STILL ${request.responseDuration.toFixed(2)}s`,
          ),
      WIDTH * 0.5,
      panel.y + 88,
      11,
      request.responding
        ? "#a8dec4"
        : "#f0d69c",
      "center",
      true,
    );
    drawText(
      "ACKNOWLEDGE = ROUGH PING + DELIVERY  //  IGNORE = SECTOR SEARCH",
      WIDTH * 0.5,
      panel.y + 110,
      9,
      "#b6a47f",
      "center",
    );
    env.ctx.restore();
  }

  /**
   * Keeps recovery scoring visible without covering an interactable that has
   * just become actionable in the center of the projected course.
   */
  function riskPremiumAwardPresentation(
    interactionOwner =
      state.hole?.interactionPromptOwner,
  ) {
    const protectsInteraction = Boolean(
      interactionOwner?.targetId &&
        interactionOwner.availability ===
          "ready",
    );
    const centerX = protectsInteraction && gameplayReadability().compact ? 757 : WIDTH * 0.5;
    const centerY =
      protectsInteraction ? 224 : 434;
    return {
      centerX,
      centerY,
      card: {
        left: centerX - 146,
        top: centerY - 50,
        right: centerX + 146,
        bottom: centerY + 32,
      },
      relocatedForInteraction:
        protectsInteraction,
      protectedTargetId:
        protectsInteraction
          ? interactionOwner.targetId
          : null,
      protectedTargetLabel:
        protectsInteraction
          ? interactionOwner.label
          : null,
      gameplayEffect: "none",
      presentation:
        protectsInteraction
          ? "risk_premium_moves_to_the_open_top_center_lane_while_an_in_reach_world_object_owns_interaction"
          : "risk_premium_uses_the_dramatic_center_lane_when_no_world_interaction_needs_it",
      rule:
        "earned_score_remains_visible_without_hiding_the_object_the_player_can_act_on",
    };
  }

  function drawRiskPremiumAward() {
    const award = state.hole.riskAward;
    if (!award) {
      return;
    }
    const remaining =
      award.duration - award.age;
    const alpha = clamp(
      Math.min(
        award.age / 0.16,
        remaining / 0.38,
      ),
      0,
      1,
    );
    const entrance =
      state.reducedMotion
        ? 0
        : (1 - smoothstep(award.age / 0.3)) *
          18;
    const color =
      award.tier === "razor"
        ? "#f4c85c"
        : award.tier === "close"
          ? "#e99852"
          : "#98c789";
    const tierLabel =
      award.tier === "razor"
        ? "RAZOR CUT"
        : award.tier === "close"
          ? "CLOSE CUT"
          : "CONTACT BROKEN";
    const presentation =
      riskPremiumAwardPresentation();
    const centerX =
      presentation.centerX;
    const centerY =
      presentation.centerY + entrance;
    env.ctx.save();
    env.ctx.globalAlpha = alpha;
    env.ctx.fillStyle = "rgba(3,12,6,0.92)";
    env.ctx.fillRect(
      centerX - 146,
      centerY - 50,
      292,
      82,
    );
    strokeRect(
      centerX - 146,
      centerY - 50,
      292,
      82,
      color,
      award.tier === "razor" ? 3 : 2,
    );
    drawText(
      `${tierLabel} // RISK PREMIUM`,
      centerX,
      centerY - 24,
      11,
      color,
      "center",
      true,
    );
    drawText(
      `+${award.amount}`,
      centerX,
      centerY + 10,
      30,
      "#f3edcf",
      "center",
      true,
    );
    for (
      let index = 0;
      index < 3;
      index += 1
    ) {
      const earned =
        index <
        state.hole.riskBreakBonuses.length;
      env.ctx.fillStyle =
        earned
          ? color
          : "#273426";
      env.ctx.fillRect(
        centerX - 27 + index * 24,
        centerY + 19,
        14,
        3,
      );
    }
    env.ctx.restore();
  }

  function drawDeliveryAward() {
    const award =
      state.hole.deliveryAward;
    if (
      !award ||
      state.hole.riskAward ||
      deliveryAwardDeferredByCriticalFocus()
    ) {
      return;
    }
    const remaining =
      award.duration -
      award.age;
    const alpha = clamp(
      Math.min(
        award.age / 0.14,
        remaining / 0.34,
      ),
      0,
      1,
    );
    const entrance =
      state.reducedMotion
        ? 0
        : (1 -
            smoothstep(
              award.age / 0.24,
            )) *
          14;
    const centerX =
      gameplayReadability().compact ? 757 : WIDTH * 0.5;
    const centerY =
      206 - entrance;
    const color =
      award.chain >=
      DELIVERY_CHAIN_MAX
        ? "#f1ca5f"
        : award.chain >= 3
          ? "#8fd3a5"
          : "#79b9a0";
    const queuedAwards =
      state.hole
        .deliveryAwardQueue;
    const queuedAmount =
      queuedAwards.reduce(
        (
          total,
          queuedAward,
        ) =>
          total + queuedAward.amount,
        0,
      );
    env.ctx.save();
    env.ctx.globalAlpha = alpha;
    env.ctx.fillStyle =
      "rgba(2,12,8,0.9)";
    env.ctx.fillRect(
      centerX - 142,
      centerY - 34,
      284,
      58,
    );
    strokeRect(
      centerX - 142,
      centerY - 34,
      284,
      58,
      color,
      award.chain >= 4
        ? 2
        : 1,
    );
    if (queuedAwards.length > 0) {
      env.ctx.fillStyle =
        "rgba(4,20,12,0.96)";
      env.ctx.fillRect(
        centerX + 8,
        centerY - 47,
        134,
        14,
      );
      strokeRect(
        centerX + 8,
        centerY - 47,
        134,
        14,
        color,
        1,
      );
      drawText(
        `NEXT ${queuedAwards.length} // +${queuedAmount}`,
        centerX + 75,
        centerY - 37,
        8,
        color,
        "center",
        true,
      );
    }
    drawText(
      `${award.label}${award.mergedCount > 1 ? ` ×${award.mergedCount}` : ""} // DELIVERY ×${award.multiplier.toFixed(1)}`,
      centerX,
      centerY - 12,
      10,
      color,
      "center",
      true,
    );
    drawText(
      `+${award.amount}`,
      centerX,
      centerY + 14,
      23,
      "#f0ead1",
      "center",
      true,
    );
    for (
      let index = 0;
      index <
      DELIVERY_CHAIN_MAX;
      index += 1
    ) {
      env.ctx.fillStyle =
        index < award.chain
          ? color
          : "#26372b";
      env.ctx.fillRect(
        centerX -
          42 +
          index * 21,
        centerY + 18,
        13,
        3,
      );
    }
    env.ctx.restore();
  }

  function drawTouchButton(
    control,
    label,
    active,
    accent,
    sublabel = "",
  ) {
    env.ctx.save();
    env.ctx.globalAlpha = active ? 0.98 : 0.84;
    env.ctx.fillStyle = active
      ? "rgba(28,48,25,0.94)"
      : "rgba(3,12,7,0.9)";
    env.ctx.beginPath();
    env.ctx.arc(
      control.x,
      control.y,
      control.radius,
      0,
      Math.PI * 2,
    );
    env.ctx.fill();
    env.ctx.strokeStyle = active
      ? accent
      : "rgba(139,159,118,0.68)";
    env.ctx.lineWidth = active ? 3 : 2;
    env.ctx.stroke();
    env.ctx.strokeStyle = "rgba(0,0,0,0.7)";
    env.ctx.lineWidth = 1;
    env.ctx.beginPath();
    env.ctx.arc(
      control.x,
      control.y,
      Math.max(8, control.radius - 7),
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();
    drawText(
      label,
      control.x,
      control.y + (sublabel ? 1 : 5),
      control.radius >= 45 ? 15 : 12,
      active ? "#fff0c9" : "#d5dfcc",
      "center",
      true,
    );
    if (sublabel) {
      drawText(
        sublabel,
        control.x,
        control.y + 16,
        8,
        active ? accent : "#8fa083",
        "center",
        true,
      );
    }
    env.ctx.restore();
  }

  function drawTouchControls() {
    if (
      state.inputMethod !== "touch" ||
      state.mode !== "first_hole" ||
      state.hole.tutorialVisible
    ) {
      return;
    }
    const touch = state.touch;
    const move = TOUCH_CONTROLS.move;
    const aimActive =
      state.hole.ballAim.active &&
      state.hole.ballAim.source === "touch";
    env.ctx.save();
    env.ctx.globalAlpha =
      touch.movePointerId !== null
        ? 0.94
        : 0.82;
    env.ctx.fillStyle = "rgba(3,12,7,0.88)";
    env.ctx.beginPath();
    env.ctx.arc(move.x, move.y, move.radius, 0, Math.PI * 2);
    env.ctx.fill();
    env.ctx.strokeStyle =
      touch.movePointerId !== null
        ? "#a9bf72"
        : "rgba(139,159,118,0.68)";
    env.ctx.lineWidth = 2;
    env.ctx.stroke();
    env.ctx.strokeStyle = "rgba(122,143,101,0.48)";
    env.ctx.lineWidth = 1;
    env.ctx.beginPath();
    env.ctx.moveTo(move.x - move.radius + 13, move.y);
    env.ctx.lineTo(move.x + move.radius - 13, move.y);
    env.ctx.moveTo(move.x, move.y - move.radius + 13);
    env.ctx.lineTo(move.x, move.y + move.radius - 13);
    env.ctx.stroke();
    const knobX =
      move.x +
      touch.moveX *
        (move.radius - 29);
    const knobY =
      move.y -
      touch.moveY *
        (move.radius - 29);
    env.ctx.fillStyle = "rgba(116,139,84,0.82)";
    env.ctx.beginPath();
    env.ctx.arc(knobX, knobY, 25, 0, Math.PI * 2);
    env.ctx.fill();
    env.ctx.strokeStyle = "#d8dfba";
    env.ctx.lineWidth = 2;
    env.ctx.stroke();
    drawText(
      "MOVE",
      move.x,
      move.y - move.radius - 9,
      12,
      "#aebca3",
      "center",
      true,
    );
    env.ctx.restore();

    drawTouchButton(
      TOUCH_CONTROLS.lookBack,
      "REAR",
      touch.lookBackPointerId !== null,
      "#7fc7bc",
      "HOLD",
    );
    drawTouchButton(
      TOUCH_CONTROLS.interact,
      "USE",
      Boolean(state.hole.prompt),
      "#ef9b51",
    );
    drawTouchButton(
      TOUCH_CONTROLS.aim,
      "CHIP",
      aimActive,
      "#efc86d",
      aimActive ? "SLIDE / RELEASE" : `×${state.hole.golfBalls}`,
    );
    if (aimActive) {
      env.ctx.save();
      env.ctx.strokeStyle = "#f2c45d";
      env.ctx.lineWidth = 4;
      env.ctx.beginPath();
      env.ctx.arc(
        TOUCH_CONTROLS.aim.x,
        TOUCH_CONTROLS.aim.y,
        TOUCH_CONTROLS.aim.radius + 7,
        -Math.PI * 0.5,
        -Math.PI * 0.5 +
          Math.PI *
            2 *
            state.hole.ballAim.power,
      );
      env.ctx.stroke();
      env.ctx.restore();
    }
    drawTouchButton(
      TOUCH_CONTROLS.focus,
      "LISTEN",
      touch.focusPointerId !== null,
      "#d7c579",
    );
    drawTouchButton(
      TOUCH_CONTROLS.crouch,
      "CROUCH",
      touch.crouchPointerId !== null,
      "#8fc87f",
    );
    drawTouchButton(
      TOUCH_CONTROLS.sprint,
      touchRun.active?"RUN ON":state.touchSprintToggle?"TAP RUN":"RUN",
      touchRun.active,
      "#e07a45",
    );

    const pause = TOUCH_CONTROLS.pause;
    env.ctx.save();
    env.ctx.globalAlpha = 0.72;
    env.ctx.fillStyle = "rgba(3,12,7,0.82)";
    env.ctx.fillRect(
      pause.x,
      pause.y,
      pause.width,
      pause.height,
    );
    strokeRect(
      pause.x,
      pause.y,
      pause.width,
      pause.height,
      "#7b906d",
      2,
    );
    drawText(
      "Ⅱ  PAUSE",
      pause.x + pause.width * 0.5,
      pause.y + 23,
      10,
      "#d5dfcc",
      "center",
      true,
    );
    env.ctx.restore();
  }

  function drawRearSighting(
    view,
    sighting,
    point,
  ) {
    if (
      !sighting ||
      !view.rear ||
      !point.visible
    ) {
      return;
    }
    const progress = clamp(
      1 -
        sighting.seconds /
          sighting.duration,
      0,
      1,
    );
    const fadeIn = smoothstep(
      clamp(progress / 0.18, 0, 1),
    );
    const fadeOut = smoothstep(
      clamp(
        sighting.seconds / 0.5,
        0,
        1,
      ),
    );
    const flicker =
      state.reducedMotion
        ? 0.74
        : 0.52 +
          hash(
            Math.floor(
              state.hole.elapsed * 17,
            ) +
              sighting.seed,
          ) *
            0.48;
    const alpha =
      view.amount *
      fadeIn *
      fadeOut *
      flicker;
    const crossingOffset =
      sighting.type ===
        "rear_crossing"
        ? sighting.side *
          (progress - 0.5) *
          (
            state.reducedMotion
              ? 18
              : 108
          )
        : 0;
    const projectedX =
      point.x + crossingOffset;
    const x =
      sighting.side < 0
        ? clamp(
            projectedX,
            150,
            WIDTH * 0.38,
          )
        : clamp(
            projectedX,
            WIDTH * 0.62,
            WIDTH - 330,
          );
    const height = clamp(
      point.pixelsPerMeter * 3.4,
      76,
      174,
    );
    env.ctx.save();
    const silhouetteRim =
      env.ctx.createRadialGradient(
        x,
        point.y - height * 0.48,
        height * 0.06,
        x,
        point.y - height * 0.46,
        height * 0.72,
      );
    silhouetteRim.addColorStop(
      0,
      `rgba(104,155,137,${alpha * 0.17})`,
    );
    silhouetteRim.addColorStop(
      0.5,
      `rgba(52,91,77,${alpha * 0.08})`,
    );
    silhouetteRim.addColorStop(
      1,
      "rgba(35,70,59,0)",
    );
    env.ctx.fillStyle = silhouetteRim;
    env.ctx.fillRect(
      x - height * 0.8,
      point.y - height * 1.25,
      height * 1.6,
      height * 1.35,
    );
    if (
      sighting.type ===
        "rear_headlight"
    ) {
      const beamLength = clamp(
        height * 2.6,
        220,
        410,
      );
      const beam =
        env.ctx.createLinearGradient(
          x,
          point.y - height * 0.38,
          WIDTH * 0.5,
          HEIGHT * 0.84,
        );
      beam.addColorStop(
        0,
        `rgba(224,151,69,${alpha * 0.24})`,
      );
      beam.addColorStop(
        1,
        "rgba(224,151,69,0)",
      );
      env.ctx.fillStyle = beam;
      env.ctx.beginPath();
      env.ctx.moveTo(
        x - height * 0.08,
        point.y - height * 0.42,
      );
      env.ctx.lineTo(
        x + height * 0.08,
        point.y - height * 0.42,
      );
      env.ctx.lineTo(
        WIDTH * 0.5 +
          sighting.side *
            beamLength * 0.32,
        HEIGHT * 0.84,
      );
      env.ctx.lineTo(
        WIDTH * 0.5 -
          sighting.side *
            beamLength * 0.08,
        HEIGHT * 0.84,
      );
      env.ctx.closePath();
      env.ctx.fill();
    }
    drawShadowJoeSprite(
      x,
      point.y,
      height,
      alpha *
        (
          sighting.type ===
            "rear_headlight"
            ? 0.38
            : 0.9
        ),
      sighting.side > 0,
      true,
    );
    env.ctx.strokeStyle =
      `rgba(123,166,143,${alpha * 0.34})`;
    env.ctx.lineWidth = 1;
    env.ctx.beginPath();
    env.ctx.ellipse(
      x,
      point.y + 2,
      height * 0.34,
      height * 0.055,
      0,
      0,
      Math.PI * 2,
    );
    env.ctx.stroke();
    env.ctx.restore();
  }

  function drawLookBackFeedback() {
    const view = lookBackView();
    if (view.amount <= 0.015) {
      return;
    }
    const glance = lookBackState();
    const turnEnvelope =
      Math.sin(view.amount * Math.PI);
    const joePoint = worldToScreen(
      state.hole.joe.x,
      state.hole.joe.y,
    );
    const joeVisible =
      view.rear &&
      joePoint.visible &&
      joePoint.x > 24 &&
      joePoint.x < WIDTH - 24;
    const rearSighting =
      state.hole.tensionDirector
        .rearSighting;
    const rearSightingPoint =
      rearSighting
        ? worldToScreen(
            rearSighting.x,
            rearSighting.y,
          )
        : null;
    const rearSightingVisible =
      Boolean(
        view.rear &&
          rearSighting &&
          rearSightingPoint
            ?.visible &&
          rearSightingPoint.x > 18 &&
          rearSightingPoint.x <
            WIDTH - 18,
      );
    const immediateRouteHandoff =
      rearImmediateRouteHandoffPresentation(
        view.amount,
      );
    const accent = joeVisible
      ? "#e66f45"
      : rearSightingVisible
        ? "#d6b56d"
        : "#79c7bd";
    env.ctx.save();
    const edgeGrade =
      env.ctx.createLinearGradient(
        0,
        0,
        WIDTH,
        0,
      );
    edgeGrade.addColorStop(
      0,
      `rgba(37,92,85,${0.12 * view.amount})`,
    );
    edgeGrade.addColorStop(
      0.18,
      "rgba(8,20,18,0)",
    );
    edgeGrade.addColorStop(
      0.82,
      "rgba(8,20,18,0)",
    );
    edgeGrade.addColorStop(
      1,
      `rgba(37,92,85,${0.12 * view.amount})`,
    );
    env.ctx.fillStyle = edgeGrade;
    env.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    if (
      rearSightingVisible &&
      rearSightingPoint
    ) {
      drawRearSighting(
        view,
        rearSighting,
        rearSightingPoint,
      );
    }
    env.ctx.strokeStyle = joeVisible
      ? `rgba(230,91,54,${0.32 * view.amount})`
      : rearSightingVisible
        ? `rgba(214,181,109,${0.29 * view.amount})`
        : `rgba(121,199,189,${0.25 * view.amount})`;
    env.ctx.lineWidth = 2;
    env.ctx.strokeRect(
      10,
      10,
      WIDTH - 20,
      HEIGHT - 20,
    );
    if (
      !state.reducedMotion &&
      turnEnvelope > 0.04
    ) {
      env.ctx.globalAlpha =
        turnEnvelope * 0.24;
      env.ctx.fillStyle = "#8bd2c5";
      const direction =
        glance.direction;
      for (
        let index = 0;
        index < 5;
        index += 1
      ) {
        const y =
          92 + index * 108;
        const width =
          74 + index * 19;
        const x =
          direction > 0
            ? WIDTH - width - 12
            : 12;
        env.ctx.fillRect(
          x,
          y,
          width,
          2,
        );
      }
    }
    if (view.amount > 0.68) {
      const labelAlpha = smoothstep(
        clamp(
          (view.amount - 0.68) /
            0.22,
          0,
          1,
        ),
      );
      const width =
        immediateRouteHandoff.visible
          ? 430
          : 310;
      const panelY = 170;
      const panelHeight =
        immediateRouteHandoff.visible
          ? 58
          : 38;
      env.ctx.globalAlpha = labelAlpha;
      env.ctx.fillStyle =
        "rgba(2,10,8,0.88)";
      env.ctx.fillRect(
        WIDTH * 0.5 - width * 0.5,
        panelY,
        width,
        panelHeight,
      );
      strokeRect(
        WIDTH * 0.5 - width * 0.5,
        panelY,
        width,
        panelHeight,
        accent,
        2,
      );
      drawText(
        joeVisible
          ? `REAR VIEW  //  JOE ${Math.ceil(
              worldDistance(
                state.hole.joe,
                state.player,
              ),
            )}m`
          : rearSightingVisible
            ? `REAR VIEW  //  MOVEMENT ${
                rearSighting.side < 0
                  ? "LEFT"
                  : "RIGHT"
              }`
            : immediateRouteHandoff.visible
              ? "REAR VIEW  //  FORWARD ROUTE BEHIND"
              : "REAR VIEW  //  MOVEMENT UNCHANGED",
        WIDTH * 0.5,
        panelY +
          (
            immediateRouteHandoff.visible
              ? 21
              : 25
          ),
        11,
        accent,
        "center",
        true,
      );
      if (
        immediateRouteHandoff.visible
      ) {
        const releaseLabel =
          inputCopy(
            `RELEASE ${keyboardBindingLabel(
              "look_back",
            )}`,
            "RELEASE R3",
            "RELEASE REAR",
          );
        drawText(
          `${releaseLabel}  //  ${immediateRouteHandoff.bodyInstruction}  //  ${immediateRouteHandoff.targetLabel} ${Math.ceil(
            immediateRouteHandoff.distance,
          )}m`,
          WIDTH * 0.5,
          panelY + 43,
          9,
          immediateRouteHandoff.color,
          "center",
          true,
        );
      }
    }
    env.ctx.restore();
  }
  return {
    __bind() {
      ({ listeningPoint, clamp, lerp, smoothstep, hash, worldDistance, touchRun, canvas, WIDTH, HEIGHT, PERFORMANCE_STAMPS, TOUCH_CONTROLS, movingGolfBallArt, effectQualityScale, CHANGE_REQUEST_BONUS, DELIVERY_CHAIN_MAX, JOE_CUT_CLUE_MAX_DISTANCE, CUT_TRACE_SCAN_SECONDS, COUNTER_ROUTE_DISTANCE, NERVE_HOLD_SECONDS, LISTENING_SEARCH_READ_MAX_DISTANCE, CADENCE_READ_SECONDS, MOVING_GOLF_BALL_ART_CELLS, MOVEMENT_FEEDBACK_AFTERGLOW_DURATION, FOOTING_FEEDBACK_AFTERGLOW_DURATION, activeRunVariant, activeStatusRequestSpatialConsequence, statusRequestRearEdgeCuePresentation, activeChangeRequest, golfBallDangerState, nearestRecoverableBall, state, portfolioUnlocked, performanceStampsFor, masterProductOwnerUnlocked, shotCraftAimPreview, inputCopy, keyboardBindingLabel, keyboardMovementCopy, drawCachedAtlasCell, drawFieldIcon, movementInput, sprintHeld, lookBackState, cameraYaw, clearanceInstruction, lookBackView, joeCutFreshness, footingHazardSignalOwner, floodlightPower, getPlayerEnvironmentState, transformCourseScreenPoint, worldToScreen, projectedGroundRadius, directionFromPlayer, activeHudPresentationFocus, joeStateBannerVisible, footingRecoveryBannerActive, stateBannerThreatCaption, emergencyAppealState, nerveHoldOwnsSignalLane, cutTraceScanOwnsSignalLane, cutTraceOwnsSignalLane, listeningSearchReadOwnsSignalLane, deliveryAwardDeferredByCriticalFocus, joeBarkVisible, practiceDrillActive, practiceShotLocked, golfBallShotPlan, golfBallAimTarget, worldContextCueState, collisionContactActivelyRefreshed, rearImmediateRouteHandoffPresentation, gameplayReadability, drawShadowJoeSprite, spatialViewEnabled, spatialCourseReady, drawText, fittedTextSize, strokeRect, polygon, render, reactiveScoreState } = env);
    },
    movementFeedbackState,
    movementFeedbackAfterglowDuration,
    drawMovementFeedback,
    drawMowerWorldParticles,
    drawStatusRequestSpatialFootprint,
    drawStatusRequestRearEdgeCue,
    drawWorldEffects,
    movingGolfBallVariantForSurface,
    drawMovingGolfBallSprite,
    drawGolfBallTactics,
    drawPursuitEffects,
    drawTensionOmen,
    drawSuspenseEffects,
    drawNearMowerDebris,
    drawConcealmentEffects,
    drawJoeStateBanner,
    tutorialBriefingViewportPresentation,
    drawCompactTutorialBriefing,
    drawTutorialBriefing,
    drawKeyCap,
    listeningSearchRead,
    drawListeningFocus,
    drawCadenceForecast,
    drawCadenceForecastCompass,
    drawCutTraceMemory,
    drawCutTraceFeedback,
    contactBreakFeedbackVisible,
    drawContactBreakFeedback,
    drawAppealReviewFeedback,
    drawStatusRequestFeedback,
    riskPremiumAwardPresentation,
    drawRiskPremiumAward,
    drawDeliveryAward,
    drawTouchButton,
    drawTouchControls,
    drawRearSighting,
    drawLookBackFeedback,
  };
}