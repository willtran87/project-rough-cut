/* Night Order modular subsystem (stealth-tactics.js) — extracted from game.js while preserving 100% deterministic behavior. */
export function createNightOrderStealthTactics(env) {
  let { circuitPower, clamp, lerp, hash, worldDistance, obstacleFootprintAxes, obstacleClearance, segmentObstacleIntersection, WIDTH, HEIGHT, renderFrameCache, COURSE_CAMERA, freshCourseCameraMotion, effectQualityScale, COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, TRAIL_BREAK_MIN_CHAIN, TRAIL_BREAK_BONUS, TRAIL_COLD_SECONDS, DELIVERY_FAMILY_CAPS, MOWED_MARK_SPACING, PLAYER_TRACK_SPACING, LIVING_ROADMAP_SPEED_MULTIPLIER, LIVING_ROADMAP_SECTION_METERS, BLINDSIDE_TRANSFER_DISTANCE, BLINDSIDE_TRANSFER_WINDOW, BLINDSIDE_TRANSFER_COOLDOWN, BLINDSIDE_TRANSFER_MIN_JOE_DISTANCE, BLINDSIDE_TRANSFER_MAX_JOE_DISTANCE, BLINDSIDE_TRANSFER_BONUS, NERVE_HOLD_SECONDS, NERVE_HOLD_GRACE_SECONDS, NERVE_HOLD_MIN_JOE_DISTANCE, NERVE_HOLD_MAX_JOE_DISTANCE, NERVE_HOLD_COOLDOWN, NERVE_HOLD_BONUS, NERVE_EXIT_WINDOW_SECONDS, CADENCE_READ_SECONDS, CADENCE_READ_MIN_JOE_DISTANCE, CADENCE_READ_MAX_JOE_DISTANCE, CADENCE_FORECAST_SECONDS, CADENCE_READ_COOLDOWN, CADENCE_READ_BONUS, SPRINKLER_SOAK_ZONES, BUNKER_SAND_ZONES, FOOTING_HAZARD_ZONES, FOOTING_PLAQUE_PRESSURE_APPROACH_DISTANCE, FOOTING_PLAQUE_PRESSURE_CLOSE_DISTANCE, FOOTING_PLAQUE_PRESSURE_CRITICAL_DISTANCE, COURSE_OBSTACLES, JOE_PATROL_ROUTE, activeRunVariant, activeInteractionPromptOwner, footingHazardAdvisoryFocusPresentation, state, awardDeliveryBeat, inputCopy, keyboardBindingLabel, playerIsMoving, sprintHeld, lookBackState, cameraYaw, cameraRelativePoint, clearanceInstruction, lookBackView, courseZoneAt, playerInRough, addTurfMark, turfStateAt, worldToScreen, obstacleAtPosition, setHoleMessage, pushThreatCaption, addWorldEffect, triggerJoeBark, nearestNoiseHazard, joeObstacleOnSegment, guidanceDirection, immediateNavigationMarkerOwner, footingHazardRoutePresentation, joeWorldLabelState, spatialViewEnabled, drawText, strokeRect, polygon, playUiTone, frame } = env;
  function blindsideShelterState(
    environment,
  ) {
    const hole = state.hole;
    if (environment.hardCover) {
      return {
        active: true,
        id:
          `cover:${
            environment.blocker ||
            environment.nearestCover?.id ||
            "solid"
          }`,
        label:
          environment.nearestCover
            ?.landmark ||
          "hard cover",
      };
    }
    if (
      hole.crouched &&
      environment.effectiveRough &&
      hole.concealment >= 0.56
    ) {
      const lane =
        state.player.x < -24
          ? "west"
          : state.player.x > 24
            ? "east"
            : "center";
      return {
        active: true,
        id:
          `rough:${environment.zone.id}:${lane}`,
        label: `${lane} rough`,
      };
    }
    return {
      active: false,
      id: null,
      label: null,
    };
  }

  function joeBlindsideAlignment() {
    const joe = state.hole.joe;
    const deltaX =
      state.player.x - joe.x;
    const deltaY =
      state.player.y - joe.y;
    const distance = Math.max(
      0.001,
      Math.hypot(
        deltaX,
        deltaY,
      ),
    );
    return (
      Math.cos(
        joe.effectHeading,
      ) *
        deltaX +
      Math.sin(
        joe.effectHeading,
      ) *
        deltaY
    ) / distance;
  }

  function blindsideWindowEligible(
    shelter,
  ) {
    const hole = state.hole;
    const joe = hole.joe;
    const joeDistance =
      worldDistance(
        joe,
        state.player,
      );
    const nerveExitWindow =
      hole.nerveHold
        ?.exitWindow > 0;
    return Boolean(
      shelter?.active &&
      hole.blindsideTransferCooldown <=
        0 &&
      hole.secondWindTimer <= 0 &&
      !hole.riskAward &&
      (
        !hole.deliveryAward ||
        nerveExitWindow
      ) &&
      !hole.escapeFiling.active &&
      joe.mode !== "chase" &&
      joe.effectSpeed >= 3.5 &&
      joeDistance >=
        BLINDSIDE_TRANSFER_MIN_JOE_DISTANCE &&
      joeDistance <=
        BLINDSIDE_TRANSFER_MAX_JOE_DISTANCE &&
      joeBlindsideAlignment() <=
        (
          nerveExitWindow
            ? 0.12
            : -0.18
        ) &&
      hole.detection < 0.26
    );
  }

  function blindsideCoverLanding(
    obstacle,
  ) {
    const joe = state.hole.joe;
    const metricX =
      (obstacle.x - joe.x) * 0.72;
    const metricY =
      obstacle.y - joe.y;
    const joeDistance = Math.hypot(
      metricX,
      metricY,
    );
    if (joeDistance < 4) {
      return null;
    }
    const directionX =
      metricX / joeDistance;
    const directionY =
      metricY / joeDistance;
    const axes =
      obstacleFootprintAxes(
        obstacle,
      );
    const boundaryDistance =
      1 /
      Math.max(
        0.001,
        Math.hypot(
          directionX / axes.x,
          directionY / axes.y,
        ),
      );
    const landingDistance =
      boundaryDistance +
      PLAYER_COLLISION_RADIUS +
      2.2;
    const point = {
      x:
        obstacle.x +
        directionX / 0.72 *
          landingDistance,
      y:
        obstacle.y +
        directionY *
          landingDistance,
    };
    if (
      point.x <
        -COURSE_MAX_X +
          PLAYER_COLLISION_RADIUS ||
      point.x >
        COURSE_MAX_X -
          PLAYER_COLLISION_RADIUS ||
      point.y <
        COURSE_MIN_Y +
          PLAYER_COLLISION_RADIUS ||
      point.y >
        COURSE_LENGTH -
          PLAYER_COLLISION_RADIUS ||
      obstacleAtPosition(
        point.x,
        point.y,
      ) ||
      worldDistance(
        point,
        obstacle,
      ) >
        obstacle.coverRadius - 0.8 ||
      lineBlockerBetween(
        joe,
        point,
      ) !== obstacle.id
    ) {
      return null;
    }
    return point;
  }

  function blindsideDestinationOptions(
    startShelterId,
    origin = state.player,
  ) {
    const candidates = [];
    for (
      let index = 0;
      index < COURSE_OBSTACLES.length;
      index += 1
    ) {
      const obstacle =
        COURSE_OBSTACLES[index];
      if (
        !obstacle.blocks ||
        !obstacle.sight ||
        !obstacle.coverRadius ||
        `cover:${obstacle.id}` ===
          startShelterId
      ) {
        continue;
      }
      const point =
        blindsideCoverLanding(
          obstacle,
        );
      if (!point) {
        continue;
      }
      const distance =
        worldDistance(
          origin,
          point,
        );
      if (
        distance <
          BLINDSIDE_TRANSFER_DISTANCE +
            1.5 ||
        distance > 92
      ) {
        continue;
      }
      const behindDistance =
        Math.max(
          0,
          origin.y - point.y,
        );
      candidates.push({
        id: `cover:${obstacle.id}`,
        kind: "hard_cover",
        obstacleId: obstacle.id,
        label:
          obstacle.landmark ||
          "hard cover",
        x: point.x,
        y: point.y,
        distance,
        remainingDistance:
          distance,
        score:
          distance +
          behindDistance * 0.42 +
          (point.y < origin.y - 4
            ? 9
            : 0),
        requiresCrouch: false,
      });
    }
    const roughCandidatesById =
      new Map();
    const roughOffsets = [
      24,
      42,
      60,
      -30,
    ];
    const roughLanes = [
      {
        id: "west",
        direction: -1,
      },
      {
        id: "east",
        direction: 1,
      },
    ];
    for (
      let offsetIndex = 0;
      offsetIndex <
      roughOffsets.length;
      offsetIndex += 1
    ) {
      const pointY = clamp(
        origin.y +
          roughOffsets[offsetIndex],
        COURSE_MIN_Y + 8,
        COURSE_LENGTH - 8,
      );
      const zone =
        courseZoneAt(pointY);
      for (
        let laneIndex = 0;
        laneIndex <
        roughLanes.length;
        laneIndex += 1
      ) {
        const lane =
          roughLanes[laneIndex];
        const point = {
          x:
            lane.direction *
            Math.min(
              COURSE_MAX_X - 7,
              Math.max(
                48,
                zone.fairwayHalfWidth +
                  14,
              ),
            ),
          y: pointY,
        };
        const shelterId =
          `rough:${zone.id}:${lane.id}`;
        const distance =
          worldDistance(
            origin,
            point,
          );
        if (
          shelterId ===
            startShelterId ||
          distance <
            BLINDSIDE_TRANSFER_DISTANCE +
              1.5 ||
          distance > 92 ||
          obstacleAtPosition(
            point.x,
            point.y,
          ) ||
          sandStateAt(point).active ||
          turfStateAt(point).mowed
        ) {
          continue;
        }
        const behindDistance =
          Math.max(
            0,
            origin.y - point.y,
          );
        const candidate = {
          id: shelterId,
          kind: "rough",
          obstacleId: null,
          label:
            `${lane.id} rough`,
          x: point.x,
          y: point.y,
          distance,
          remainingDistance:
            distance,
          score:
            distance +
            behindDistance * 0.42 +
            (point.y < origin.y - 4
              ? 9
              : 0) +
            4,
          requiresCrouch: true,
          concealmentRequired: 0.56,
        };
        const previous =
          roughCandidatesById.get(
            shelterId,
          );
        if (
          !previous ||
          candidate.score <
            previous.score
        ) {
          roughCandidatesById.set(
            shelterId,
            candidate,
          );
        }
      }
    }
    candidates.push(
      ...roughCandidatesById.values(),
    );
    candidates.sort(
      (a, b) => a.score - b.score,
    );
    const selected = [];
    for (
      let index = 0;
      index < candidates.length &&
      selected.length < 3;
      index += 1
    ) {
      const candidate =
        candidates[index];
      if (
        selected.some(
          (existing) =>
            worldDistance(
              existing,
              candidate,
            ) < 11,
        )
      ) {
        continue;
      }
      selected.push(candidate);
    }
    const preferredRough =
      candidates.find(
        (candidate) =>
          candidate.kind ===
          "rough",
      );
    if (
      preferredRough &&
      !selected.some(
        (candidate) =>
          candidate.kind ===
          "rough",
      )
    ) {
      const insertionIndex =
        selected.length < 3
          ? selected.length
          : 2;
      const distinct =
        selected
          .slice(
            0,
            insertionIndex,
          )
          .every(
            (candidate) =>
              worldDistance(
                candidate,
                preferredRough,
              ) >= 11,
          );
      if (distinct) {
        selected[
          insertionIndex
        ] = preferredRough;
      }
    }
    return selected;
  }

  function updateBlindsideTransfer(
    dt,
    environment,
    moving,
  ) {
    const hole = state.hole;
    const joe = hole.joe;
    const shelter =
      blindsideShelterState(
        environment,
      );
    const previousShelter =
      hole.blindsidePreviousShelter;
    const joeDistance =
      worldDistance(
        joe,
        state.player,
      );
    const alignment =
      joeBlindsideAlignment();
    const active =
      hole.blindsideTransfer;

    if (
      !active &&
      (
        hole.nerveHold?.armed ||
        hole.nerveHold?.active
      )
    ) {
      hole.blindsidePreview = null;
      hole.blindsidePreviewRefresh = 0;
      hole.blindsidePreviousShelter =
        shelter;
      return;
    }

    hole.blindsidePreviewRefresh =
      Math.max(
        0,
        hole.blindsidePreviewRefresh -
          dt,
      );

    if (active) {
      active.timer = Math.max(
        0,
        active.timer - dt,
      );
      active.distance =
        worldDistance(
          {
            x: active.startX,
            y: active.startY,
          },
          state.player,
        );
      active.bestDistance =
        Math.max(
          active.bestDistance,
          active.distance,
        );
      active.joeAlignment =
        alignment;
      active.joeDistance =
        joeDistance;
      for (
        let index = 0;
        index <
        active.destinations.length;
        index += 1
      ) {
        active.destinations[
          index
        ].remainingDistance =
          worldDistance(
            state.player,
            active.destinations[
              index
            ],
          );
      }

      if (
        joe.mode === "chase" ||
        hole.detection >= 0.72
      ) {
        hole.blindsideTransfer =
          null;
        hole.blindsideTransferCooldown =
          Math.max(
            hole.blindsideTransferCooldown,
            4,
          );
      } else {
        const destinationChanged =
          shelter.active &&
          shelter.id !==
            active.startShelterId;
        if (
          destinationChanged &&
          active.distance >=
            BLINDSIDE_TRANSFER_DISTANCE &&
          hole.detection < 0.58
        ) {
          hole.blindsideTransfers += 1;
          const deliveryAward =
            awardDeliveryBeat(
              "BLINDSIDE TRANSFER",
              BLINDSIDE_TRANSFER_BONUS,
            );
          hole.blindsideTransfer =
            null;
          hole.blindsideTransferCooldown =
            BLINDSIDE_TRANSFER_COOLDOWN;
          hole.stateBanner =
            deliveryAward
              ? `BLINDSIDE TRANSFER // +${deliveryAward.amount} DELIVERY`
              : "BLINDSIDE TRANSFER // ROUTE UNSEEN";
          hole.stateBannerTimer =
            2.45;
          hole.stateBannerLockTimer =
            2.45;
          setHoleMessage(
            "COVER-TO-COVER — Joe never saw the handoff.",
            2.8,
          );
          addWorldEffect(
            "blindside_transfer",
            state.player.x,
            state.player.y,
            1.9,
          );
          triggerJoeBark(
            joe.mode,
            "blindside_transfer",
          );
          playUiTone(
            466,
            0.09,
            0.024,
          );
          playUiTone(
            698,
            0.14,
            0.02,
          );
        } else if (
          active.timer <= 0
        ) {
          hole.blindsideTransfer =
            null;
          hole.blindsideTransferCooldown =
            Math.max(
              hole.blindsideTransferCooldown,
              3.5,
            );
          if (
            joe.mode !== "chase" &&
            hole.stateBannerLockTimer <=
              0
          ) {
            setHoleMessage(
              "BLINDSIDE CLOSED — observe Joe, then move when he turns away.",
              2.4,
            );
          }
        }
      }
    } else if (
      previousShelter?.active &&
      !shelter.active &&
      moving &&
      blindsideWindowEligible(
        previousShelter,
      )
    ) {
      const previewOptions =
        hole.blindsidePreview
          ?.startShelterId ===
        previousShelter.id
          ? hole.blindsidePreview
              .options
          : blindsideDestinationOptions(
              previousShelter.id,
            );
      hole.blindsideTransfer = {
        timer:
          BLINDSIDE_TRANSFER_WINDOW,
        duration:
          BLINDSIDE_TRANSFER_WINDOW,
        startX:
          state.player.x,
        startY:
          state.player.y,
        startShelterId:
          previousShelter.id,
        startShelterLabel:
          previousShelter.label,
        distance: 0,
        bestDistance: 0,
        joeAlignment:
          alignment,
        joeDistance,
        destinations:
          previewOptions.map(
            (option) => ({
              ...option,
            }),
          ),
      };
      hole.blindsidePreview = null;
      hole.blindsidePreviewRefresh =
        0;
      addWorldEffect(
        "blindside_open",
        state.player.x,
        state.player.y,
        1.45,
      );
      playUiTone(
        370,
        0.075,
        0.018,
      );
      if (
        !hole.blindsideTutorialShown
      ) {
        hole.blindsideTutorialShown =
          true;
        setHoleMessage(
          "BLINDSIDE OPEN — reach different cover before Joe turns back.",
          3.2,
        );
      }
    }

    const previewReady =
      !hole.blindsideTransfer &&
      blindsideWindowEligible(
        shelter,
      );
    if (previewReady) {
      if (
        !hole.blindsidePreview ||
        hole.blindsidePreview
          .startShelterId !==
          shelter.id ||
        hole.blindsidePreviewRefresh <=
          0
      ) {
        hole.blindsidePreview = {
          startShelterId:
            shelter.id,
          startShelterLabel:
            shelter.label,
          options:
            blindsideDestinationOptions(
              shelter.id,
            ),
        };
        hole.blindsidePreviewRefresh =
          0.72;
      }
    } else if (
      !hole.blindsideTransfer
    ) {
      hole.blindsidePreview = null;
      hole.blindsidePreviewRefresh =
        0;
    }

    hole.blindsidePreviousShelter =
      shelter;
  }

  function nerveHoldEligibility(
    environment,
    moving,
  ) {
    const hole = state.hole;
    const nerve = hole.nerveHold;
    const zone =
      courseZoneAt(
        state.player.y,
      );
    const joeDistance =
      worldDistance(
        hole.joe,
        state.player,
      );
    let blockedReason = null;
    if (
      nerve.completions >=
      DELIVERY_FAMILY_CAPS.nerve
    ) {
      blockedReason =
        "run_cap_reached";
    } else if (
      nerve.cooldown > 0
    ) {
      blockedReason = "cooldown";
    } else if (
      nerve.lastZone === zone.id
    ) {
      blockedReason =
        "zone_already_held";
    } else if (
      !environment.effectiveRough
    ) {
      blockedReason =
        "not_in_effective_rough";
    } else if (!hole.crouched) {
      blockedReason = "not_crouched";
    } else if (
      hole.concealment < 0.56
    ) {
      blockedReason =
        "concealment_building";
    } else if (moving) {
      blockedReason = "movement";
    } else if (
      ![
        "investigate",
        "search",
        "chase",
      ].includes(
        hole.joe.mode,
      )
    ) {
      blockedReason =
        "joe_not_searching";
    } else if (
      hole.hasLineOfSight ||
      hole.detection >= 0.68
    ) {
      blockedReason = "exposed";
    } else if (
      joeDistance <
        NERVE_HOLD_MIN_JOE_DISTANCE
    ) {
      blockedReason = "too_close";
    } else if (
      joeDistance >
        NERVE_HOLD_MAX_JOE_DISTANCE
    ) {
      blockedReason = "too_far";
    } else if (
      hole.escapeFiling.active ||
      hole.statusRequest.active ||
      hole.blindsideTransfer ||
      hole.ballAim.active ||
      hole.ballFlight ||
      hole.ballRoll ||
      hole.riskAward ||
      hole.deliveryAward
    ) {
      blockedReason =
        "another_action_active";
    }
    return {
      eligible:
        blockedReason === null,
      blockedReason,
      zone,
      joeDistance,
    };
  }

  function updateNerveHold(
    dt,
    environment,
    moving,
  ) {
    const hole = state.hole;
    const nerve = hole.nerveHold;
    nerve.cooldown = Math.max(
      0,
      nerve.cooldown - dt,
    );
    nerve.exitWindow = Math.max(
      0,
      nerve.exitWindow - dt,
    );
    const eligibility =
      nerveHoldEligibility(
        environment,
        moving,
      );
    nerve.joeDistance =
      Number(
        eligibility.joeDistance.toFixed(
          2,
        ),
      );
    nerve.blockedReason =
      eligibility.blockedReason;
    const wasActive = nerve.active;
    nerve.armed =
      eligibility.eligible;
    nerve.active =
      eligibility.eligible &&
      hole.focus;
    if (!eligibility.eligible) {
      const recoverableInterruption =
        wasActive &&
        hole.focus &&
        !moving &&
        [
          "exposed",
          "too_close",
          "too_far",
        ].includes(
          eligibility.blockedReason,
        ) &&
        nerve.graceRemaining > 0;
      if (recoverableInterruption) {
        nerve.graceRemaining =
          Math.max(
            0,
            nerve.graceRemaining - dt,
          );
        nerve.armed = true;
        nerve.active = true;
        nerve.interruption =
          eligibility.blockedReason;
        nerve.blockedReason =
          `${eligibility.blockedReason}_grace`;
        return;
      }
      nerve.interruption =
        eligibility.blockedReason;
      nerve.graceRemaining = 0;
      nerve.progress =
        eligibility.blockedReason ===
          "another_action_active"
          ? nerve.progress
          : 0;
      return;
    }
    nerve.interruption = null;
    if (
      !nerve.tutorialShown && state.guidedHints && state.learnedControls.cover &&
      hole.messageTimer <= 0 && hole.stateBannerLockTimer <= 0
    ) {
      nerve.tutorialShown = true;
      setHoleMessage(
        "HOLD YOUR NERVE -- stay crouched and hold Listening Focus while Joe searches nearby.",
        3.4,
      );
    }
    if (!nerve.active) {
      nerve.graceRemaining = 0;
      nerve.progress = Math.max(
        0,
        nerve.progress - dt * 1.4,
      );
      nerve.blockedReason =
        "hold_listening_focus";
      return;
    }
    nerve.graceRemaining =
      NERVE_HOLD_GRACE_SECONDS;
    if (!wasActive) {
      playUiTone(
        156,
        0.07,
        0.014,
      );
    }
    nerve.progress = Math.min(
      NERVE_HOLD_SECONDS,
      nerve.progress + dt,
    );
    if (
      nerve.progress <
      NERVE_HOLD_SECONDS
    ) {
      return;
    }
    nerve.completions += 1;
    nerve.lastZone =
      eligibility.zone.id;
    nerve.cooldown =
      NERVE_HOLD_COOLDOWN;
    nerve.exitWindow =
      NERVE_EXIT_WINDOW_SECONDS;
    nerve.progress = 0;
    nerve.active = false;
    nerve.armed = false;
    nerve.graceRemaining = 0;
    nerve.interruption = null;
    nerve.blockedReason =
      "zone_already_held";
    const deliveryAward =
      awardDeliveryBeat(
        "NERVE HELD",
        NERVE_HOLD_BONUS,
      );
    hole.stateBanner =
      deliveryAward
        ? `NERVE HELD // +${deliveryAward.amount} DELIVERY`
        : "NERVE HELD // SEARCH SURVIVED";
    hole.stateBannerTimer = 2.5;
    hole.stateBannerLockTimer = 2.5;
    setHoleMessage(
      `NERVE HELD -- Joe passed within ${Math.round(eligibility.joeDistance)}m. Watch for the mint exit lane.`,
      3.4,
    );
    pushThreatCaption(
      "MOWER PASSES WITHOUT CONFIRMING",
      hole.joe,
      "mower",
      2.2,
      "nerve_held",
    );
    playUiTone(
      392,
      0.1,
      0.022,
    );
    playUiTone(
      587,
      0.14,
      0.018,
    );
  }

  function cadenceReadEligibility(
    environment,
    moving,
  ) {
    const hole = state.hole;
    const cadence =
      hole.cadenceRead;
    const zone = courseZoneAt(
      state.player.y,
    );
    const joeDistance =
      worldDistance(
        hole.joe,
        state.player,
      );
    let blockedReason = null;
    if (cadence.forecast) {
      blockedReason =
        "forecast_active";
    } else if (
      cadence.completions >=
      DELIVERY_FAMILY_CAPS.cadence
    ) {
      blockedReason =
        "run_cap_reached";
    } else if (
      cadence.cooldown > 0
    ) {
      blockedReason = "cooldown";
    } else if (
      cadence.lastZone === zone.id
    ) {
      blockedReason =
        "zone_already_read";
    } else if (
      !environment.hardCover &&
      !environment.effectiveRough
    ) {
      blockedReason =
        "not_in_shelter";
    } else if (!hole.crouched) {
      blockedReason = "not_crouched";
    } else if (
      hole.concealment < 0.56
    ) {
      blockedReason =
        "concealment_building";
    } else if (moving) {
      blockedReason = "movement";
    } else if (
      hole.joe.mode !== "patrol"
    ) {
      blockedReason =
        "joe_not_patrolling";
    } else if (
      hole.hasLineOfSight ||
      hole.detection >= 0.2
    ) {
      blockedReason = "exposed";
    } else if (
      joeDistance <
        CADENCE_READ_MIN_JOE_DISTANCE
    ) {
      blockedReason = "too_close";
    } else if (
      joeDistance >
        CADENCE_READ_MAX_JOE_DISTANCE
    ) {
      blockedReason = "too_far";
    } else if (
      hole.escapeFiling.active ||
      hole.escapeFiling.sealing ||
      hole.statusRequest.active ||
      hole.blindsideTransfer ||
      hole.ballAim.active ||
      hole.ballFlight ||
      hole.ballRoll ||
      hole.riskAward ||
      hole.deliveryAward ||
      hole.cutTraceMemory ||
      hole.tensionDirector
        .pendingIntercept
    ) {
      blockedReason =
        "another_action_active";
    }
    return {
      eligible:
        blockedReason === null,
      blockedReason,
      zone,
      joeDistance,
    };
  }

  function cadenceForecastPath() {
    const hole = state.hole;
    const joe = hole.joe;
    const target =
      joe.patrolCustomTarget ||
      JOE_PATROL_ROUTE[
        joe.patrolIndex
      ];
    const candidates = [
      {
        x: joe.x,
        y: joe.y,
      },
      ...joe.routePath.slice(0, 7),
      {
        x: target.x,
        y: target.y,
      },
    ];
    const path = [];
    for (
      let index = 0;
      index < candidates.length;
      index += 1
    ) {
      const point = candidates[index];
      const previous =
        path[path.length - 1];
      if (
        !previous ||
        worldDistance(
          previous,
          point,
        ) > 1.25
      ) {
        path.push({
          x: point.x,
          y: point.y,
        });
      }
    }
    return path;
  }

  function updateCadenceRead(
    dt,
    environment,
    moving,
  ) {
    const hole = state.hole;
    const cadence =
      hole.cadenceRead;
    cadence.cooldown = Math.max(
      0,
      cadence.cooldown - dt,
    );
    if (cadence.forecast) {
      cadence.forecast.timer =
        Math.max(
          0,
          cadence.forecast.timer - dt,
        );
      if (
        cadence.forecast.timer <= 0 ||
        hole.joe.mode !== "patrol"
      ) {
        cadence.forecast = null;
      }
    }
    const eligibility =
      cadenceReadEligibility(
        environment,
        moving,
      );
    cadence.joeDistance = Number(
      eligibility.joeDistance.toFixed(
        2,
      ),
    );
    cadence.blockedReason =
      eligibility.blockedReason;
    const wasActive =
      cadence.active;
    cadence.armed =
      eligibility.eligible;
    cadence.active = Boolean(
      eligibility.eligible &&
      hole.focus,
    );
    if (!eligibility.eligible) {
      cadence.progress = 0;
      return;
    }
    if (
      !cadence.tutorialShown && state.guidedHints && state.learnedControls.cover &&
      hole.stateBannerLockTimer <= 0 &&
      hole.messageTimer <= 0
    ) {
      cadence.tutorialShown = true;
      setHoleMessage(
        "MOWER CADENCE -- stay crouched, hold Listening Focus, and read Joe's next turn.",
        3.2,
      );
    }
    if (!cadence.active) {
      cadence.progress = Math.max(
        0,
        cadence.progress - dt * 1.6,
      );
      cadence.blockedReason =
        "hold_listening_focus";
      return;
    }
    if (!wasActive) {
      playUiTone(
        132,
        0.08,
        0.014,
      );
    }
    cadence.progress = Math.min(
      CADENCE_READ_SECONDS,
      cadence.progress + dt,
    );
    if (
      cadence.progress <
      CADENCE_READ_SECONDS
    ) {
      return;
    }
    const targetIndex =
      hole.joe.patrolIndex;
    const target =
      hole.joe.patrolCustomTarget ||
      JOE_PATROL_ROUTE[
        targetIndex
      ];
    const path =
      cadenceForecastPath();
    cadence.completions += 1;
    cadence.lastZone =
      eligibility.zone.id;
    cadence.cooldown =
      CADENCE_READ_COOLDOWN;
    cadence.progress = 0;
    cadence.active = false;
    cadence.armed = false;
    cadence.blockedReason =
      "forecast_active";
    cadence.forecast = {
      targetIndex,
      target: {
        x: target.x,
        y: target.y,
      },
      path,
      timer:
        CADENCE_FORECAST_SECONDS,
      duration:
        CADENCE_FORECAST_SECONDS,
      zone:
        courseZoneAt(
          target.y,
        ).id,
    };
    const deliveryAward =
      awardDeliveryBeat(
        "MOWER CADENCE READ",
        CADENCE_READ_BONUS,
      );
    hole.stateBanner =
      deliveryAward
        ? `CADENCE READ // +${deliveryAward.amount} DELIVERY`
        : "CADENCE READ // ROUTE FORECAST";
    hole.stateBannerTimer = 2.3;
    hole.stateBannerLockTimer = 2.3;
    setHoleMessage(
      `ROUTE FORECAST -- Joe committed to ${courseZoneAt(target.y).name}. Move before the cadence changes.`,
      3.2,
    );
    addWorldEffect(
      "cadence_read",
      target.x,
      target.y,
      1.8,
    );
    playUiTone(
      294,
      0.1,
      0.02,
    );
    playUiTone(
      440,
      0.14,
      0.016,
    );
  }

  function wetStateAt(point) {
    if (
      !state.hole ||
      state.hole.sprinklerSoakTimer <= 0
    ) {
      return {
        active: false,
        zone: null,
        distance: null,
        edgeDistance: null,
      };
    }
    let nearestZone = null;
    let nearestDistance = Infinity;
    let nearestEdgeDistance = Infinity;
    for (
      let index = 0;
      index < SPRINKLER_SOAK_ZONES.length;
      index += 1
    ) {
      const zone = SPRINKLER_SOAK_ZONES[index];
      const distance = worldDistance(point, zone);
      const edgeDistance = distance - zone.radius;
      if (edgeDistance < nearestEdgeDistance) {
        nearestZone = zone;
        nearestDistance = distance;
        nearestEdgeDistance = edgeDistance;
      }
    }
    return {
      active: nearestEdgeDistance <= 0,
      zone: nearestZone,
      distance: nearestDistance,
      edgeDistance: nearestEdgeDistance,
    };
  }

  function sandStateAt(point) {
    let nearestZone = null;
    let nearestNormalizedDistance =
      Infinity;
    let nearestEdgeDistance =
      Infinity;
    for (
      let index = 0;
      index < BUNKER_SAND_ZONES.length;
      index += 1
    ) {
      const zone =
        BUNKER_SAND_ZONES[index];
      const normalizedDistance =
        Math.hypot(
          (point.x - zone.x) /
            zone.radiusX,
          (point.y - zone.y) /
            zone.radiusY,
        );
      const edgeDistance =
        (normalizedDistance - 1) *
        Math.min(
          zone.radiusX * 0.72,
          zone.radiusY,
        );
      if (
        edgeDistance <
        nearestEdgeDistance
      ) {
        nearestZone = zone;
        nearestNormalizedDistance =
          normalizedDistance;
        nearestEdgeDistance =
          edgeDistance;
      }
    }
    return {
      active:
        nearestNormalizedDistance <= 1,
      zone: nearestZone,
      normalizedDistance:
        nearestNormalizedDistance,
      edgeDistance:
        nearestEdgeDistance,
    };
  }

  /**
   * Resolves the nearest avoidable footing hazard using the same rotated
   * ellipse that is rendered in the course world and route map.
   */
  function footingHazardStateAt(point) {
    let nearestZone = null;
    let nearestNormalizedDistance =
      Infinity;
    let nearestEdgeDistance =
      Infinity;
    for (
      let index = 0;
      index <
        FOOTING_HAZARD_ZONES.length;
      index += 1
    ) {
      const zone =
        FOOTING_HAZARD_ZONES[index];
      const deltaX = point.x - zone.x;
      const deltaY = point.y - zone.y;
      const cosine = Math.cos(
        -(zone.angle || 0),
      );
      const sine = Math.sin(
        -(zone.angle || 0),
      );
      const rotatedX =
        deltaX * cosine -
        deltaY * sine;
      const rotatedY =
        deltaX * sine +
        deltaY * cosine;
      const normalizedDistance =
        Math.hypot(
          rotatedX / zone.radiusX,
          rotatedY / zone.radiusY,
        );
      const edgeDistance =
        (normalizedDistance - 1) *
        Math.min(
          zone.radiusX * 0.72,
          zone.radiusY,
        );
      if (
        edgeDistance <
        nearestEdgeDistance
      ) {
        nearestZone = zone;
        nearestNormalizedDistance =
          normalizedDistance;
        nearestEdgeDistance =
          edgeDistance;
      }
    }
    return {
      active:
        nearestNormalizedDistance <= 1,
      zone: nearestZone,
      normalizedDistance:
        nearestNormalizedDistance,
      edgeDistance:
        nearestEdgeDistance,
      speedMultiplier:
        nearestNormalizedDistance <= 1
          ? nearestZone
              .speedMultiplier
          : 1,
      noiseFloor:
        nearestNormalizedDistance <= 1
          ? nearestZone.noiseFloor
          : 0,
    };
  }

  /**
   * Selects one honest full-speed lane around the nearest footing hazard.
   * Candidate lanes must clear both the hazard edge and authored collision
   * geometry, so first-person guidance never promises a blocked route.
   */
  function footingHazardRouteSuppressedAfterClear(
    zone,
    active,
    player = state.player,
    hole = state.hole,
  ) {
    return Boolean(
      zone &&
        !active &&
        hole
          ?.footingRecoveryZoneId ===
          zone.id &&
        player.y >=
          zone.y -
            zone.radiusY * 0.75,
    );
  }

  function footingHazardBypassGuidance(
    footing = footingHazardStateAt(
      state.player,
    ),
  ) {
    const zone = footing.zone;
    if (!zone) {
      return null;
    }
    const clearedRouteSuppressed =
      footingHazardRouteSuppressedAfterClear(
        zone,
        footing.active,
      );
    const visible =
      !clearedRouteSuppressed &&
      (
        footing.active ||
        (
          footing.edgeDistance >= 0 &&
          footing.edgeDistance <= 34
        )
      );
    if (!visible) {
      return {
        zone,
        active: footing.active,
        visible: false,
        selected: null,
        alternatives: [],
        distanceToClear: null,
        joeDistance: worldDistance(
          state.player,
          state.hole.joe,
        ),
        waitRecommended: false,
        decision:
          clearedRouteSuppressed
            ? "recently_cleared_patch_yields_to_resumed_objective"
            : "outside_guidance_range",
      };
    }
    const candidates = [];
    for (const side of [-1, 1]) {
      let bestCandidate = null;
      for (const margin of [
        9,
        15,
        21,
        27,
      ]) {
        const laneX = clamp(
          zone.x +
            side *
              (
                zone.radiusX +
                margin
              ),
          -COURSE_MAX_X + 7,
          COURSE_MAX_X - 7,
        );
        const entry = {
          x: laneX,
          y:
            zone.y -
            zone.radiusY * 0.62,
        };
        const exit = {
          x: laneX,
          y:
            zone.y +
            zone.radiusY + 9,
        };
        const middle = {
          x: laneX,
          y: zone.y + 1,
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
        const approachBlocker =
          joeObstacleOnSegment(
            state.player,
            entry,
            PLAYER_COLLISION_RADIUS +
              0.9,
          );
        const laneBlocker =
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
          !approachBlocker &&
          !laneBlocker;
        const courseEdgeClearance =
          COURSE_MAX_X -
          Math.abs(laneX);
        const playerDistance =
          worldDistance(
            state.player,
            entry,
          );
        const joeSeparation =
          worldDistance(
            state.hole.joe,
            middle,
          );
        const score =
          minimumClearance +
          courseEdgeClearance * 0.12 +
          Math.min(
            joeSeparation,
            96,
          ) *
            0.035 -
          playerDistance * 0.055 -
          margin * 0.035 +
          (valid ? 160 : 0);
        const candidate = {
          side,
          sideLabel:
            side < 0
              ? "LEFT"
              : "RIGHT",
          margin,
          entry,
          middle,
          exit,
          minimumClearance,
          approachBlocker:
            approachBlocker?.id ||
            null,
          laneBlocker:
            laneBlocker?.id || null,
          valid,
          score,
        };
        if (
          !bestCandidate ||
          candidate.score >
            bestCandidate.score
        ) {
          bestCandidate = candidate;
        }
      }
      candidates.push(bestCandidate);
    }
    candidates.sort(
      (a, b) => b.score - a.score,
    );
    const latchedSide =
      footing.active &&
      state.hole
        ?.footingNavigationOverride
        ?.zoneId === zone.id
        ? state.hole
            .footingNavigationOverride
            .side
        : null;
    const selected =
      candidates.find(
        (candidate) =>
          candidate.side ===
          latchedSide,
      ) || candidates[0];
    const distanceToClear =
      footing.active
        ? Math.max(
            0,
            worldDistance(
              state.player,
              selected.middle,
            ) -
              3,
          )
        : worldDistance(
            state.player,
            selected.entry,
          );
    const joeDistance =
      worldDistance(
        state.player,
        state.hole.joe,
      );
    const waitRecommended =
      !footing.active &&
      state.hole.environment
        ?.hardCover &&
      joeDistance < 82 &&
      state.hole.joe.mode !==
        "chase";
    return {
      zone,
      active: footing.active,
      visible,
      selected,
      alternatives: candidates,
      distanceToClear,
      joeDistance,
      waitRecommended,
      decision: footing.active
        ? "clear_recommended_edge"
        : waitRecommended
          ? "wait_or_take_recommended_bypass"
          : "cross_or_take_recommended_bypass",
    };
  }

  /**
   * Converts one valid slow-footing lane into a latched immediate-navigation
   * owner. The long-horizon objective remains intact and resumes on clearance.
   */
  function footingNavigationOverrideFromGuidance(
    guidance,
    objectiveGuide =
      state.hole?.navigationGuide ||
      null,
  ) {
    if (
      !guidance?.active ||
      !guidance.selected?.valid
    ) {
      return null;
    }
    const selected = guidance.selected;
    const kindLabel =
      guidance.zone.kind === "roots"
        ? "ROOTS"
        : guidance.zone.kind.toUpperCase();
    return {
      id:
        `footing-exit:${guidance.zone.id}`,
      zoneId: guidance.zone.id,
      zoneLabel: guidance.zone.name,
      side: selected.side,
      sideLabel: selected.sideLabel,
      instruction:
        `CLEAR ${selected.sideLabel}`,
      direction:
        selected.side < 0
          ? "BEAR LEFT"
          : "BEAR RIGHT",
      targetLabel: `${kindLabel} EXIT`,
      color: "#ec7d48",
      route: [
        { ...selected.entry },
        { ...selected.middle },
        { ...selected.exit },
      ],
      target: {
        ...selected.middle,
      },
      minimumClearance:
        selected.minimumClearance,
      objectiveTargetId:
        objectiveGuide?.targetId ||
        null,
      objectiveTargetLabel:
        objectiveGuide?.targetLabel ||
        null,
      owner:
        "footing_hazard_escape",
      handoff:
        "suppress_objective_bearing_and_reflectors_until_footing_clears_then_resume_same_objective",
      rule:
        "one_immediate_route_owner_short_horizon_before_long_horizon",
    };
  }

  function activeFootingNavigationOverride() {
    if(state.focusedHud&&!state.hole.focus&&!state.hole.mapOpen)return null;
    const override =
      state.hole
        ?.footingNavigationOverride;
    const environment =
      state.hole?.environment;
    if (
      !override ||
      !environment?.footingHazard ||
      environment.footingHazardZone
        ?.id !== override.zoneId
    ) {
      return null;
    }
    return {
      ...override,
      instruction: Math.abs(cameraYaw()) > 0.001 ? clearanceInstruction(override.target) : override.instruction,
      direction: Math.abs(cameraYaw()) > 0.001 ? guidanceDirection(override.target) : override.direction,
      distanceToClear: Math.max(
        0,
        worldDistance(
          state.player,
          override.target,
        ) - 3,
      ),
    };
  }

  function footingHazardGuidanceForText() {
    const footing =
      footingHazardStateAt(
        state.player,
      );
    const guidance =
      footingHazardBypassGuidance(
        footing,
      );
    if (!guidance) {
      return null;
    }
    if (!guidance.selected) {
      return {
        visible: false,
        plaqueVisible: false,
        plaqueDeferredBy: null,
        zone: guidance.zone.id,
        active: guidance.active,
        decision: guidance.decision,
        presentation:
          "guidance_suppressed_outside_local_decision_range",
      };
    }
    const plaqueDeferredBy =
      footingHazardPlaqueDeferralOwner();
    const plaqueProjection =
      footingHazardPlaqueProjection(
        guidance,
      );
    const plaqueThreat =
      footingHazardPlaqueThreatState(
        guidance,
      );
    const routePresentation =
      footingHazardRoutePresentation(
        guidance,
      );
    return {
      visible: guidance.visible,
      plaqueVisible:
        guidance.visible &&
        plaqueProjection.visible &&
        !plaqueDeferredBy,
      plaqueDeferredBy,
      plaqueTone:
        plaqueThreat.tone,
      closeJoePressure:
        plaqueThreat
          .closeJoePressure,
      joePressureAmount: Number(
        plaqueThreat
          .pressureAmount.toFixed(
            2,
          ),
      ),
      joePressureBand:
        plaqueThreat.pressureBand,
      joePressureMotion:
        plaqueThreat.pressureMotion,
      visibleJoeDistance:
        plaqueThreat.joeLabel
          .visible
          ? Number(
              plaqueThreat
                .joeDistance.toFixed(
                  2,
                ),
            )
          : null,
      zone: guidance.zone.id,
      active: guidance.active,
      recommendedSide:
        guidance.selected.sideLabel.toLowerCase(),
      valid:
        guidance.selected.valid,
      minimumClearance: Number(
        guidance.selected
          .minimumClearance.toFixed(
            2,
          ),
      ),
      distanceToClear: Number(
        guidance.distanceToClear.toFixed(
          2,
        ),
      ),
      entry: {
        x: Number(
          guidance.selected.entry.x.toFixed(
            2,
          ),
        ),
        y: Number(
          guidance.selected.entry.y.toFixed(
            2,
          ),
        ),
      },
      exit: {
        x: Number(
          guidance.selected.exit.x.toFixed(
            2,
          ),
        ),
        y: Number(
          guidance.selected.exit.y.toFixed(
            2,
          ),
        ),
      },
      waitRecommended:
        guidance.waitRecommended,
      decision: guidance.decision,
      worldRoute: {
        visible:
          routePresentation.visible,
        startsAtPlayer:
          routePresentation
            .startsAtPlayer,
        ingressVisible:
          routePresentation
            .ingressVisible,
        visibleSegments:
          routePresentation
            .visibleSegments,
        offscreenContinuation:
          routePresentation
            .offscreenContinuation,
        edgeBridgeVisible:
          routePresentation
            .edgeBridgeVisible,
        exitMarkerVisible:
          routePresentation
            .exitMarkerVisible,
        rule: routePresentation.rule,
      },
      alternatives:
        guidance.alternatives.map(
          (candidate) => ({
            side:
              candidate.sideLabel.toLowerCase(),
            valid: candidate.valid,
            minimumClearance: Number(
              candidate.minimumClearance.toFixed(
                2,
              ),
            ),
            blocker:
              candidate.approachBlocker ||
              candidate.laneBlocker,
          }),
        ),
      presentation:
        "one_collision_aware_grounded_full_speed_bypass_under_physical_cover",
    };
  }

  function footingHazardPlaqueProjection(
    guidance,
  ) {
    if (!guidance?.selected) {
      return {
        anchor: null,
        point: null,
        visible: false,
      };
    }
    const anchor = guidance.active
      ? guidance.selected.exit
      : guidance.zone;
    const point = worldToScreen(
      anchor.x,
      anchor.y,
    );
    return {
      anchor,
      point,
      visible:
        point.visible &&
        point.x > -180 &&
        point.x < WIDTH + 180,
    };
  }

  /**
   * Escalates the existing local route plaque when visible Joe pressure makes
   * the slow-terrain decision immediately dangerous.
   */
  function footingHazardPlaqueThreatState(
    guidance,
  ) {
    const joeLabel =
      joeWorldLabelState();
    const visiblePressure = Boolean(
      guidance?.active &&
      joeLabel.tacticalVisible,
    );
    const pressureAmount =
      visiblePressure
        ? clamp(
            (FOOTING_PLAQUE_PRESSURE_APPROACH_DISTANCE -
              joeLabel.distance) /
              (FOOTING_PLAQUE_PRESSURE_APPROACH_DISTANCE -
                FOOTING_PLAQUE_PRESSURE_CRITICAL_DISTANCE),
            0,
            1,
          )
        : 0;
    const closeJoePressure = Boolean(
      visiblePressure &&
      joeLabel.distance <=
        FOOTING_PLAQUE_PRESSURE_CLOSE_DISTANCE,
    );
    const pressureBand =
      pressureAmount <= 0
        ? "quiet"
        : joeLabel.distance <=
              FOOTING_PLAQUE_PRESSURE_CRITICAL_DISTANCE
          ? "critical"
          : closeJoePressure
            ? "close"
            : "approaching";
    return {
      joeLabel,
      closeJoePressure,
      joeDistance:
        joeLabel.distance,
      pressureAmount,
      pressureBand,
      pressureMotion:
        state.reducedMotion
          ? "static_proximity_tone"
          : closeJoePressure
            ? "bounded_border_cadence"
            : "static_proximity_tone",
      tone: closeJoePressure
        ? "danger_orange"
        : "route_amber",
    };
  }

  function footingHazardEntryFeedbackActive() {
    return Boolean(
      state.hole?.messageTimer >
        0.75 &&
        state.hole.message?.startsWith(
          "SLOW FOOTING",
        ),
    );
  }

  /**
   * Names the current slow-footing presentation owner without changing any
   * hazard timing or geometry.
   */
  function footingHazardSignalOwner() {
    if (
      footingHazardEntryFeedbackActive()
    ) {
      return "footing_entry_feedback";
    }
    if (
      state.hole?.environment
        ?.footingHazard
    ) {
      return "footing_hazard_guidance";
    }
    return null;
  }

  /**
   * Keeps a near contact-noise warning above slower tactical route advice.
   */
  function footingHazardPlaqueDeferralOwner() {
    if (
      footingHazardEntryFeedbackActive()
    ) {
      return "footing_entry_feedback";
    }
    const noise = nearestNoiseHazard();
    if (
      noise.hazard &&
      noise.distance <= 8
    ) {
      return "imminent_noise_hazard";
    }
    const advisoryFocus =
      footingHazardAdvisoryFocusPresentation(
        Boolean(
          state.hole?.environment
            ?.footingHazard,
        ),
        activeInteractionPromptOwner(),
        immediateNavigationMarkerOwner(),
      );
    if (advisoryFocus.deferred) {
      return advisoryFocus.deferredBy;
    }
    return null;
  }

  function updateTurfMarks(dt) {
    const hole = state.hole;
    hole.livingRoadmap.pulseTimer =
      Math.max(
        0,
        hole.livingRoadmap
          .pulseTimer - dt,
      );
    for (let index = 0; index < hole.turfMarks.length; index += 1) {
      hole.turfMarks[index].age += dt;
    }
    hole.turfMarks = hole.turfMarks.filter(
      (mark) =>
        mark.duration === null ||
        mark.age < mark.duration,
    );
  }

  function recordPlayerTrack(sprinting) {
    const hole = state.hole;
    const terrain = turfStateAt(state.player);
    const wet = wetStateAt(state.player);
    const sand =
      sandStateAt(state.player);
    if (
      (
        !playerInRough() &&
        !wet.active &&
        !sand.active
      ) ||
      (
        terrain.mowed &&
        !wet.active &&
        !sand.active
      )
    ) {
      hole.lastPlayerTrackDistance =
        hole.travelDistance;
      return;
    }
    if (
      hole.travelDistance -
        hole.lastPlayerTrackDistance <
      PLAYER_TRACK_SPACING
    ) {
      return;
    }
    const baseStrength = hole.crouched
      ? 0.38
      : sprinting
        ? 1
        : 0.68;
    const strength = clamp(
      baseStrength +
        (hole.overtime ? 0.18 : 0) +
        (wet.active ? 0.2 : 0) +
        (sand.active ? 0.16 : 0),
      0,
      1,
    );
    const durationMultiplier =
      (hole.overtime ? 1.18 : 1) *
      (wet.active ? 1.55 : 1) *
      (sand.active ? 1.35 : 1);
    addTurfMark(
      "track",
      state.player.x,
      state.player.y,
      {
        heading: state.player.heading,
        strength,
        radius: 3.8 + strength * 2.2,
        duration:
          (22 + strength * 18) *
          durationMultiplier,
        wet: wet.active,
        sand: sand.active,
      },
    );
    hole.lastPlayerTrackDistance =
      hole.travelDistance;
    hole.tracksCreated += 1;
    if (wet.active) {
      hole.wetTrackCount += 1;
    }
    if (sand.active) {
      hole.sandTrackCount += 1;
    }
    if (
      !hole.trackTutorialShown &&
      hole.joe.mode !== "chase"
    ) {
      hole.trackTutorialShown = true;
      setHoleMessage(
        sand.active
          ? "BUNKER SAND HOLDS EVERY STEP — Joe can follow the deep prints."
          : wet.active
          ? "WATER MUFFLES YOUR STEPS — but wet footprints stay bright for Joe."
          : "BENT GRASS HOLDS YOUR TRAIL — crouch to leave fainter evidence.",
        3.2,
      );
    }
  }

  function recordJoeCut() {
    const hole = state.hole;
    const joe = hole.joe;
    const roadmap =
      hole.livingRoadmap;
    const previousCut =
      joe.lastCutPoint;
    const cutDistance =
      worldDistance(
        joe,
        previousCut,
      );
    if (cutDistance < MOWED_MARK_SPACING) {
      return;
    }
    if (
      cutDistance >
      MOWED_MARK_SPACING * 3.2
    ) {
      roadmap.laneId += 1;
      roadmap.activeLaneMeters = 0;
      joe.lastCutPoint = {
        x: joe.x,
        y: joe.y,
      };
      return;
    }
    const heading = Math.atan2(
      joe.y - previousCut.y,
      joe.x - previousCut.x,
    );
    const mark = addTurfMark(
      "mowed",
      lerp(
        previousCut.x,
        joe.x,
        0.5,
      ),
      lerp(
        previousCut.y,
        joe.y,
        0.5,
      ),
      {
        heading,
        radius: 7.4,
        length: clamp(
          cutDistance + 1.4,
          6.4,
          8.2,
        ),
        laneWidth: 4.4,
        laneId: roadmap.laneId,
      },
    );
    roadmap.totalCutMeters +=
      cutDistance;
    roadmap.activeLaneMeters +=
      cutDistance;
    roadmap.longestLaneMeters =
      Math.max(
        roadmap.longestLaneMeters,
        roadmap.activeLaneMeters,
      );
    const publishedSections =
      Math.floor(
        roadmap.totalCutMeters /
          LIVING_ROADMAP_SECTION_METERS,
      );
    if (
      publishedSections >
      roadmap.sectionsPublished
    ) {
      roadmap.sectionsPublished =
        publishedSections;
      roadmap.pulseTimer = 2.8;
      roadmap.publishedMarkId =
        mark?.id || null;
    }
    joe.lastCutPoint = {
      x: joe.x,
      y: joe.y,
    };
  }

  function livingRoadmapSpeedMultiplier(
    environment,
  ) {
    return environment.mowed &&
      !environment.sand
      ? LIVING_ROADMAP_SPEED_MULTIPLIER
      : 1;
  }

  function updateLivingRoadmapPlayerState(
    environment,
  ) {
    const hole = state.hole;
    const roadmap =
      hole.livingRoadmap;
    const onCut =
      environment.mowed &&
      !environment.sand;
    if (
      onCut &&
      !roadmap.playerOnCut
    ) {
      roadmap.playerEntries += 1;
    }
    if (
      onCut &&
      !roadmap.tutorialShown &&
      !hole.tutorialVisible &&
      hole.hasMoved
    ) {
      roadmap.tutorialShown = true;
      if (
        hole.stateBannerLockTimer <= 0
      ) {
        hole.stateBanner =
          "LIVING ROADMAP // FAST, QUIET, EXPOSED";
        hole.stateBannerTimer = 3.1;
      }
      if (
        hole.joe.mode !== "chase" &&
        hole.messageTimer < 1.2
      ) {
        setHoleMessage(
          "CUT LANE — 8% faster and quieter, but grass concealment is gone.",
          4,
        );
      }
    }
    roadmap.playerOnCut = onCut;
  }

  function trailEvidenceNearJoe() {
    const hole = state.hole;
    let evidence = null;
    let nearestDistance = Infinity;
    for (let index = 0; index < hole.turfMarks.length; index += 1) {
      const mark = hole.turfMarks[index];
      if (
        mark.kind !== "track" ||
        mark.discovered ||
        mark.age > mark.duration * 0.92
      ) {
        continue;
      }
      const distance = worldDistance(hole.joe, mark);
      const discoveryRadius =
        14 + mark.strength * 24;
      const evidenceBlocker =
        lineBlockerBetween(hole.joe, mark);
      if (
        distance <= discoveryRadius &&
        (
          !evidenceBlocker ||
          distance <= 24
        ) &&
        distance < nearestDistance
      ) {
        evidence = mark;
        nearestDistance = distance;
      }
    }
    return evidence;
  }

  function resolveTrailChain() {
    const hole = state.hole;
    const chainDepth =
      hole.trailChain;
    hole.trailChain = 0;
    hole.trailChainTimer = 0;
    hole.trailTarget = null;
    hole.trailApproachTimer = 0;
    if (
      chainDepth <
        TRAIL_BREAK_MIN_CHAIN ||
      hole.joe.mode === "chase" ||
      hole.escapeFiling.active ||
      hole.escapeFiling.sealing
    ) {
      return null;
    }
    hole.trailBreaks += 1;
    hole.bestTrailBreak =
      Math.max(
        hole.bestTrailBreak,
        chainDepth,
      );
    hole.trailColdTimer =
      TRAIL_COLD_SECONDS;
    hole.trailWarningTimer = 0;
    hole.detection = Math.min(
      hole.detection,
      0.08,
    );
    hole.joe.alert = Math.min(
      hole.joe.alert,
      0.16,
    );
    const deliveryAward =
      awardDeliveryBeat(
        "EVIDENCE CHAIN BROKEN",
        TRAIL_BREAK_BONUS,
      );
    hole.stateBanner =
      `EVIDENCE DENIED // ×${chainDepth} TRAIL WENT COLD`;
    hole.stateBannerTimer = 2.85;
    hole.stateBannerLockTimer =
      2.85;
    setHoleMessage(
      "TRAIL COLD — Joe lost the evidence line. Move before he resumes patrol.",
      3.15,
    );
    addWorldEffect(
      "trail_cold",
      state.player.x,
      state.player.y,
      2.25,
    );
    pushThreatCaption(
      "JOE LOSES THE TRAIL",
      hole.joe,
      "world",
      2.45,
      "trail_cold",
    );
    playUiTone(
      294,
      0.12,
      0.026,
    );
    playUiTone(
      440,
      0.18,
      0.022,
    );
    return {
      chainDepth,
      deliveryAward,
    };
  }

  function nearestObstacleClearance(point) {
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

  function floodlightPower() {
    const coursePresentation =
      state.mode === "first_hole" ||
      state.mode === "paused" ||
      (state.mode === "settings" &&
        state.settingsReturnMode === "paused");
    if (
      !coursePresentation ||
      !state.hole
    ) {
      return 1;
    }
    let power = 1;
    if (state.hole.blackoutTimer > 0) {
      if (state.hole.blackoutTimer <= 1.2) {
        power = lerp(
          0.22,
          1,
          1 -
            state.hole.blackoutTimer / 1.2,
        );
      } else {
        power = 0.28 + Math.sin(state.hole.elapsed * 1.4) * 0.06;
      }
    }
    const horror =
      state.hole.horrorDirector;
    if (
      horror &&
      horror.lightFailureSeconds > 0
    ) {
      const failurePower = 0.34 + Math.sin(state.hole.elapsed * 1.2) * 0.04;
      power = Math.min(
        power,
        failurePower,
      );
    }
    if (state.hole.reviewLightsOutTimer > 0) {
      // Continuous dimming at expiry; the reward never introduces flashing.
      power = Math.min(power, 1 - Math.min(1, state.hole.reviewLightsOutTimer / 1.5));
    }
    return power;
  }

  function floodlightPowerAt(
    obstacle,
    lightIndex = 0,
  ) {
    const basePower = floodlightPower()*circuitPower(state.hole?.engagement?.experience?.circuits,obstacle?.id);
    if (
      !obstacle ||
      !obstacle.id.startsWith(
        "range-light",
      ) ||
      !state.hole
    ) {
      return basePower;
    }
    const variant = activeRunVariant().id;
    if (variant === "eastern_exception") return basePower * (obstacle.x < -20 ? 0.12 : obstacle.x > 20 ? 1 : 0.65);
    if (variant === "closing_shift") {
      // Same slow cycle in every comfort preset: visual light and detection agree.
      const sweep = (1 + Math.sin(state.hole.elapsed * Math.PI / 8 + (obstacle.x < 0 ? 0 : Math.PI))) / 2;
      return basePower * (0.12 + 0.88 * sweep);
    }
    return basePower * 0.84;
  }

  function getPlayerEnvironmentState() {
    const player = state.player;
    const zone = courseZoneAt(player.y);
    const inRough = playerInRough(player);
    const turf = turfStateAt(player);
    const wet = wetStateAt(player);
    const sand = sandStateAt(player);
    const footing =
      footingHazardStateAt(player);
    const effectiveRough =
      inRough &&
      !turf.mowed &&
      !sand.active;
    let nearestCover = null;
    let nearestCoverDistance = Infinity;
    let nearestLandmark = null;
    let nearestLandmarkDistance = Infinity;
    let lightExposure = 0;

    for (let index = 0; index < COURSE_OBSTACLES.length; index += 1) {
      const obstacle = COURSE_OBSTACLES[index];
      const distance = worldDistance(player, obstacle);
      if (
        obstacle.landmark &&
        obstacle.draw !== false &&
        distance < nearestLandmarkDistance
      ) {
        nearestLandmark = obstacle;
        nearestLandmarkDistance = distance;
      }
      if (
        obstacle.coverRadius &&
        distance <= obstacle.coverRadius &&
        obstacleClearance(
          player,
          obstacle,
        ) >= -1
      ) {
        const coverDistance =
          obstacleClearance(
            player,
            obstacle,
          );
        if (coverDistance < nearestCoverDistance) {
          nearestCover = obstacle;
          nearestCoverDistance = coverDistance;
        }
      }
      if (obstacle.lightRadius && distance < obstacle.lightRadius) {
        lightExposure = Math.max(
          lightExposure,
          (1 - distance / obstacle.lightRadius) *
            floodlightPowerAt(
              obstacle,
              index,
            ),
        );
      }
    }

    const blocker = lineBlockerBetween(state.hole.joe, player);
    const blockingCover = blocker
      ? COURSE_OBSTACLES.find((obstacle) => obstacle.id === blocker)
      : null;
    const hardCover =
      Boolean(blockingCover && blockingCover.coverRadius) &&
      worldDistance(player, blockingCover) <= blockingCover.coverRadius;
    if (hardCover && blockingCover) {
      nearestCover = blockingCover;
      nearestCoverDistance =
        obstacleClearance(
          player,
          blockingCover,
        );
    }
    const coverQuality = hardCover
      ? state.hole.crouched
        ? "concealed"
        : "hard cover"
        : nearestCover
          ? "cover nearby"
        : sand.active
          ? "sand / exposed"
        : footing.active
          ? "slow footing / exposed"
        : turf.mowed
            ? "fast / quiet / exposed"
          : effectiveRough
            ? state.hole.crouched
              ? "rough concealment"
              : "rustling rough"
            : "exposed";
    return {
      zone,
      inRough,
      effectiveRough,
      mowed: turf.mowed,
      wet: wet.active,
      wetZone: wet.zone,
      wetZoneDistance: wet.distance,
      wetZoneEdgeDistance: wet.edgeDistance,
      sand: sand.active,
      sandZone: sand.zone,
      sandZoneEdgeDistance:
        sand.edgeDistance,
      footingHazard:
        footing.active,
      footingHazardZone:
        footing.zone,
      footingHazardEdgeDistance:
        footing.edgeDistance,
      footingSpeedMultiplier:
        footing.speedMultiplier,
      footingNoiseFloor:
        footing.noiseFloor,
      nearestTrack: turf.nearestTrack,
      nearestTrackDistance:
        turf.nearestTrackDistance,
      nearestMowedDistance:
        turf.nearestMowedDistance,
      recentJoeCut:
        turf.recentJoeCut,
      recentJoeCutDistance:
        turf.recentJoeCutDistance,
      roadmapSpeedMultiplier:
        livingRoadmapSpeedMultiplier({
          mowed: turf.mowed,
          sand: sand.active,
        }),
      turfLabel: footing.active
        ? footing.zone.name
        : sand.active
        ? wet.active
          ? "SOAKED BUNKER"
          : "BUNKER SAND"
        : wet.active
          ? turf.mowed
            ? "SOAKED CUT"
            : inRough
              ? "SOAKED ROUGH"
              : "SOAKED FAIRWAY"
        : turf.mowed
          ? "MOWED STRIP"
          : inRough
            ? "BENT ROUGH"
            : "FAIRWAY",
      nearestCover,
      nearestCoverDistance,
      nearestLandmark,
      nearestLandmarkDistance,
      blocker,
      hardCover,
      lightExposure,
      coverQuality,
      clearance: nearestObstacleClearance(player),
    };
  }

  function lineBlockerBetween(start, end) {
    for (let index = 0; index < COURSE_OBSTACLES.length; index += 1) {
      const obstacle = COURSE_OBSTACLES[index];
      if (!obstacle.blocks || !obstacle.sight) {
        continue;
      }
      const intersection =
        segmentObstacleIntersection(
          start,
          end,
          obstacle,
        );
      if (intersection.startDistance < 1) {
        continue;
      }
      if (
        intersection.closestDistance <
        0.78
      ) {
        return obstacle.id;
      }
    }
    return null;
  }

  function acousticBlockersBetween(
    start,
    end,
  ) {
    const blockers = [];
    for (
      let index = 0;
      index < COURSE_OBSTACLES.length;
      index += 1
    ) {
      const obstacle =
        COURSE_OBSTACLES[index];
      if (
        !obstacle.blocks ||
        !obstacle.sight
      ) {
        continue;
      }
      const intersection =
        segmentObstacleIntersection(
          start,
          end,
          obstacle,
        );
      if (
        intersection.startDistance >= 1 &&
        intersection.closestDistance < 0.86
      ) {
        blockers.push({
          obstacle,
          amount: intersection.amount,
        });
      }
    }
    blockers.sort(
      (a, b) => a.amount - b.amount,
    );
    return blockers;
  }

  function acousticMaterialForObstacle(
    obstacle,
  ) {
    const identity = `${obstacle.id || ""} ${obstacle.asset || ""} ${obstacle.landmark || ""}`.toLowerCase();
    if (
      identity.includes("hedge") ||
      identity.includes("reed") ||
      identity.includes("tree") ||
      identity.includes("pine") ||
      identity.includes("rough")
    ) {
      return {
        id: "vegetation",
        filterHz: 1180,
        transmission: 0.62,
        reflection: 0.018,
      };
    }
    if (
      identity.includes("cart") ||
      identity.includes("mower") ||
      identity.includes("gate")
    ) {
      return {
        id: "metal",
        filterHz: 820,
        transmission: 0.48,
        reflection: 0.07,
      };
    }
    if (
      identity.includes("bunker") ||
      identity.includes("berm")
    ) {
      return {
        id: "earth",
        filterHz: 690,
        transmission: 0.52,
        reflection: 0.032,
      };
    }
    return {
      id: "structure",
      filterHz: 520,
      transmission: 0.38,
      reflection: 0.052,
    };
  }

  function updateMowerAcoustics(dt) {
    const hole = state.hole;
    const acoustics =
      hole.mowerAcoustics;
    const intercept =
      hole.tensionDirector
        .pendingIntercept;
    const source = intercept
      ? {
          x: intercept.x,
          y: intercept.y,
        }
      : hole.joe;
    const blockers =
      acousticBlockersBetween(
        source,
        state.player,
      );
    const primary =
      blockers.length > 0
        ? blockers[0].obstacle
        : null;
    const material = primary
      ? acousticMaterialForObstacle(
          primary,
        )
      : {
          id: "open_air",
          filterHz: 6200,
          transmission: 1,
          reflection: 0.008,
        };
    const distance = worldDistance(
      source,
      state.player,
    );
    const previousDistance =
      acoustics.previousDistance;
    const radialVelocity =
      previousDistance === null ||
      dt <= 0.0001
        ? 0
        : clamp(
            (
              previousDistance - distance
            ) / dt,
            -22,
            22,
          );
    const view = lookBackView();
    const lateral = cameraRelativePoint(source, view.angle).x;
    const pan = clamp(
      lateral / Math.max(42, distance),
      -0.9,
      0.9,
    );
    const stackedTransmission =
      material.transmission *
      Math.pow(
        0.82,
        Math.max(0, blockers.length - 1),
      );
    acoustics.occluded =
      blockers.length > 0;
    acoustics.blockerId =
      primary?.id || null;
    acoustics.blockerCount =
      blockers.length;
    acoustics.material = material.id;
    acoustics.filterHz =
      material.filterHz;
    acoustics.transmission =
      clamp(stackedTransmission, 0.22, 1);
    acoustics.reflection = clamp(
      material.reflection +
        Math.max(0, blockers.length - 1) *
          0.012,
      0,
      0.11,
    );
    acoustics.pan = pan;
    acoustics.direction =
      pan < -0.16
        ? "left"
        : pan > 0.16
          ? "right"
          : "center";
    acoustics.distance = distance;
    acoustics.previousDistance = distance;
    acoustics.radialVelocity =
      radialVelocity;
    acoustics.dopplerMultiplier = clamp(
      1 + radialVelocity / 343,
      0.94,
      1.06,
    );
    acoustics.source = intercept
      ? "warned_intercept"
      : "joe";
  }

  function courseCameraMotion() {
    if (
      !state.hole.cameraMotion
    ) {
      state.hole.cameraMotion =
        freshCourseCameraMotion();
    }
    return state.hole.cameraMotion;
  }

  function updateCourseCameraMotion(
    dt,
    requestedLateralInput,
    acceptedLateralInput,
    sprinting,
  ) {
    const motion =
      courseCameraMotion();
    if (!state.cameraRoll) {Object.assign(motion,{requestedLateralInput,lateralInput:acceptedLateralInput,lateralAcceptance:1,offsetX:0,targetOffsetX:0,roll:0,targetRoll:0});return;}
    const requestedInput =
      Math.abs(
        requestedLateralInput,
      ) < 0.04
        ? 0
        : clamp(
            requestedLateralInput,
            -1,
            1,
          );
    const input =
      Math.abs(
        acceptedLateralInput,
      ) < 0.04
        ? 0
        : clamp(
            acceptedLateralInput,
            -1,
            1,
          );
    let amplitude =
      state.hole.focus
        ? COURSE_CAMERA
            .lateralFocusPixels
        : state.hole.crouched
          ? COURSE_CAMERA
              .lateralCrouchPixels
          : sprinting
            ? COURSE_CAMERA
                .lateralSprintPixels
            : COURSE_CAMERA
                .lateralWalkPixels;
    if (state.reducedMotion) {
      amplitude *= 0.34;
    }
    motion.requestedLateralInput =
      requestedInput;
    motion.lateralInput =
      input;
    motion.lateralAcceptance =
      requestedInput === 0
        ? 1
        : clamp(
            Math.abs(
              input /
                requestedInput,
            ),
            0,
            1,
          );
    motion.targetOffsetX =
      -input *
      amplitude;
    motion.targetRoll =
      state.reducedMotion
        ? 0
        : -input *
          (
            sprinting
              ? COURSE_CAMERA
                  .sprintRollRadians
              : COURSE_CAMERA
                  .maxRollRadians
          );
    const response =
      input === 0
        ? COURSE_CAMERA
            .lateralReturnResponse
        : COURSE_CAMERA
            .lateralResponse;
    const blend =
      1 -
      Math.exp(
        -dt * response,
      );
    motion.offsetX = lerp(
      motion.offsetX,
      motion.targetOffsetX,
      blend,
    );
    motion.roll = lerp(
      motion.roll,
      motion.targetRoll,
      blend,
    );
    motion.response = blend;
    if (
      input === 0 &&
      Math.abs(motion.offsetX) <
        0.03
    ) {
      motion.offsetX = 0;
    }
    if (
      input === 0 &&
      Math.abs(motion.roll) <
        0.00002
    ) {
      motion.roll = 0;
    }
  }

  function applyCourseCameraTransform() {
    const frame =
      courseCameraFrameTransform();
    env.ctx.translate(
      frame.viewportShift,
      frame.verticalShift,
    );
    env.ctx.translate(
      WIDTH * 0.5,
      HEIGHT * 0.5,
    );
    env.ctx.rotate(
      frame.roll,
    );
    env.ctx.scale(
      frame.scale,
      frame.scale,
    );
    env.ctx.translate(
      -WIDTH * 0.5,
      -HEIGHT * 0.5,
    );
  }

  /** The 3D view moves the real camera with the shared on-foot wobble, so screen-space bob applies only to the 2D fallback. */
  function screenSpaceBob() {
    return spatialViewEnabled() ? 0 : state.cameraBob;
  }

  function courseCameraFrameTransform() {
    if(renderFrameCache.cameraFrame)return renderFrameCache.cameraFrame;
    const impact=state.cameraShake&&!state.reducedMotion?Math.sin(state.hole.elapsed*120)*2*clamp(state.hole.rebuild.impactTimer/.12,0,1):0;
    if(!state.cameraRoll&&!screenSpaceBob())return {viewportShift:impact,verticalShift:0,roll:0,scale:1+Math.abs(impact)*2/WIDTH};
    const motion=courseCameraMotion(),locomotion=courseLocomotionState(),rear=lookBackView();
    const turn=state.cameraRoll?Math.sin(rear.amount*Math.PI):0,direction=lookBackState().direction;
    const shift=(state.cameraRoll?courseViewportShiftX():0)+direction*turn*(state.reducedMotion?12:46)+impact;
    const roll=state.cameraRoll?motion.roll+locomotion.roll+(state.reducedMotion?0:direction*turn*.018):0;
    const scale=1+Math.abs(shift)*2/WIDTH+Math.abs(roll)*WIDTH/HEIGHT+locomotion.zoom+turn*(state.reducedMotion?.004:.014);
    return renderFrameCache.cameraFrame={viewportShift:shift,verticalShift:locomotion.verticalShift,roll,scale};
  }

  function transformCourseScreenPoint(
    point,
  ) {
    const frame =
      courseCameraFrameTransform();
    const relativeX =
      (
        point.x -
        WIDTH * 0.5
      ) *
      frame.scale;
    const relativeY =
      (
        point.y -
        HEIGHT * 0.5
      ) *
      frame.scale;
    const cosine =
      Math.cos(
        frame.roll,
      );
    const sine =
      Math.sin(
        frame.roll,
      );
    return {
      x:
        WIDTH * 0.5 +
        frame.viewportShift +
        relativeX *
          cosine -
        relativeY *
          sine,
      y:
        HEIGHT * 0.5 +
        frame.verticalShift +
        relativeX *
          sine +
        relativeY *
          cosine,
      scale:
        frame.scale,
    };
  }

  function courseViewportShiftX() {
    const motion =
      courseCameraMotion();
    return motion.offsetX *
      (
        state.reducedMotion
          ? COURSE_CAMERA
              .reducedViewportShiftRatio
          : COURSE_CAMERA
              .viewportShiftRatio
      );
  }

  function strideRadiansPerMeter(
    sprinting,
    crouched,
    secondWind,
    panic,
  ) {
    if (crouched) {
      return 0.407;
    }
    if (sprinting) {
      return secondWind
        ? 0.34 + panic * 0.026
        : 0.334 + panic * 0.039;
    }
    return 0.371 + panic * 0.104;
  }

  function courseLocomotionState() {
    if (renderFrameCache.locomotion) {
      return renderFrameCache.locomotion;
    }
    const moving =
      state.mode === "first_hole" &&
      playerIsMoving();
    const sprinting =
      moving &&
      !state.hole.crouched &&
      !state.hole.focus &&
      sprintHeld();
    const crouched =
      moving && state.hole.crouched;
    const secondWind =
      moving &&
      state.hole.secondWindTimer > 0 &&
      !state.hole.crouched &&
      !state.hole.focus;
    const panic =
      clamp(
        state.hole.panicMomentum ||
          0,
        0,
        1,
      );
    const footingZone =
      state.hole.environment
        ?.footingHazard
        ? state.hole.environment
            .footingHazardZone
        : null;
    const footingKind =
      footingZone?.kind || null;
    const footingDrag =
      footingZone
        ? 1 -
          footingZone.speedMultiplier
        : 0;
    const requestedDistance =
      state.hole
        .lastMovementRequestedDistance ||
      0;
    const appliedDistance =
      state.hole
        .lastMovementAppliedDistance ||
      0;
    const movementDeltaSeconds =
      state.hole
        .lastMovementDeltaSeconds ||
      0;
    const translationRatio =
      moving &&
      requestedDistance > 0.0001
        ? clamp(
            appliedDistance /
              requestedDistance,
            0,
            1,
          )
        : 0;
    const translating =
      moving &&
      appliedDistance > 0.0001;
    const strideRate =
      strideRadiansPerMeter(
        sprinting,
        crouched,
        secondWind,
        panic,
      );
    const cadence =
      translating &&
      movementDeltaSeconds > 0
        ? appliedDistance /
          movementDeltaSeconds *
          strideRate
        : 0;
    const phase =
      state.hole.locomotionPhase ||
      0;
    const baseBob = translating
      ? sprinting
        ? 5.4 +
          panic * 1.55
        : crouched
          ? 1.25
          : 3.15 +
            panic * 1.35
      : 0;
    const strideImpact =
      translating &&
      !crouched &&
      !state.reducedMotion
        ? Math.pow(
            Math.max(
              0,
              -Math.sin(
                phase,
              ),
            ),
            5,
          ) *
          panic
        : 0;
    const footingLurch =
      state.reducedMotion ||
      !translating ||
      !footingKind
        ? 0
        : footingKind === "mud"
          ? Math.sin(
              phase * 0.52,
            ) *
            2.4 *
            footingDrag
          : footingKind ===
              "thatch"
            ? Math.sin(
                phase * 1.45 +
                  0.7,
              ) *
              1.65 *
              footingDrag
            : Math.pow(
                  Math.max(
                    0,
                    -Math.sin(
                      phase * 0.86,
                    ),
                  ),
                  4,
                ) *
                2.6 *
                footingDrag;
    const bob =
      state.reducedMotion
        ? 0
        : Math.sin(phase) *
            baseBob +
          Math.sin(phase * 2) *
            baseBob *
            0.22 +
          footingLurch;
    renderFrameCache.locomotion = {
      moving,
      translating,
      sprinting,
      crouched,
      secondWind,
      phase,
      bob,
      panic,
      strideImpact,
      cadence,
      strideRate,
      requestedDistance,
      appliedDistance,
      translationRatio,
      phaseSource:
        "applied_world_distance",
      footingKind,
      footingDrag,
      roll:
        state.reducedMotion ||
        !translating ||
        crouched
          ? 0
          : Math.sin(
              phase * 0.5,
            ) *
            (
              sprinting
                ? 0.0048
                : 0.0029
            ) *
            (
              0.45 +
              panic * 0.55
            ) +
            (
              footingKind ===
                "roots"
                ? Math.sin(
                    phase * 0.73,
                  ) *
                  0.0028 *
                  footingDrag
                : 0
            ),
      intensity: translating
        ? sprinting
          ? secondWind
            ? 1.2 +
              panic * 0.12
            : 0.96 +
              panic * 0.22
          : secondWind
            ? 0.78 +
              panic * 0.16
            : 0.52 +
              panic * 0.3
        : 0,
      zoom: state.reducedMotion
        ? 0
        : translating &&
            sprinting
          ? 0.012 +
            panic * 0.006 +
            (
              Math.sin(phase) +
              1
            ) *
              0.0025
            +
            (
              secondWind
                ? 0.004
                : 0
            )
          : translating &&
              !crouched
            ? 0.0035 +
              panic * 0.0045 +
              (
                secondWind
                  ? 0.004
                  : 0
              )
            : 0,
      verticalShift:
        state.reducedMotion
          ? 0
          : bob * 0.74 +
            strideImpact *
              (
                sprinting
                  ? 2.6
                  : 1.55
              ) +
            footingLurch * 0.42,
    };
    const result=renderFrameCache.locomotion;
    const screenBob=screenSpaceBob();result.bob*=screenBob;result.verticalShift*=screenBob;result.zoom*=screenBob;result.roll=state.cameraRoll?result.roll:0;
    return result;
  }

  function forwardMotionStreakCount(
    locomotion,
  ) {
    if (
      !locomotion.translating ||
      state.reducedMotion
    ) {
      return 0;
    }
    const base =
      locomotion.sprinting
        ? locomotion.secondWind
          ? 15
          : 12
        : locomotion.secondWind
          ? 9
          : 6;
    return (
      base +
      Math.round(
        locomotion.panic *
          (
            locomotion.sprinting
              ? 5
              : 4
          ),
      )
    );
  }

  function drawLateralCameraFeedback() {
    const motion =
      courseCameraMotion();
    const strength =
      clamp(
        Math.abs(
          motion.offsetX,
        ) /
          COURSE_CAMERA
            .lateralSprintPixels,
        0,
        1,
      );
    if (
      strength < 0.06
    ) {
      return;
    }
    const movingRight =
      motion.lateralInput > 0;
    const edgeX =
      movingRight
        ? WIDTH
        : 0;
    const innerX =
      movingRight
        ? WIDTH - 88
        : 88;
    const edgeFade =
      env.ctx.createLinearGradient(
        edgeX,
        0,
        innerX,
        0,
      );
    edgeFade.addColorStop(
      0,
      `rgba(128,158,119,${
        strength *
        (
          state.reducedMotion
            ? 0.055
            : 0.12
        )
      })`,
    );
    edgeFade.addColorStop(
      1,
      "rgba(128,158,119,0)",
    );
    env.ctx.fillStyle =
      edgeFade;
    env.ctx.fillRect(
      Math.min(
        edgeX,
        innerX,
      ),
      COURSE_CAMERA.horizonY,
      Math.abs(
        edgeX - innerX,
      ),
      HEIGHT -
        COURSE_CAMERA.horizonY,
    );
    if (
      state.reducedMotion
    ) {
      return;
    }
    env.ctx.save();
    env.ctx.globalAlpha =
      strength * 0.24;
    env.ctx.strokeStyle =
      "#a6bd88";
    env.ctx.lineWidth = 1.5;
    for (
      let index = 0;
      index < 5;
      index += 1
    ) {
      const y =
        HEIGHT -
        72 -
        index * 43;
      const length =
        16 +
        index * 7;
      env.ctx.beginPath();
      env.ctx.moveTo(
        movingRight
          ? WIDTH - 8
          : 8,
        y,
      );
      env.ctx.lineTo(
        movingRight
          ? WIDTH -
              8 -
              length
          : 8 + length,
        y -
          3 -
          index,
      );
      env.ctx.stroke();
    }
    env.ctx.restore();
  }

  function drawForwardMotionFeedback() {
    const locomotion =
      courseLocomotionState();
    if (
      !locomotion.translating ||
      state.reducedMotion
    ) {
      return;
    }
    const intensity =
      locomotion.intensity;
    const streakCount =
      forwardMotionStreakCount(
        locomotion,
      );
    env.ctx.save();
    env.ctx.strokeStyle =
      locomotion.secondWind
        ? "rgba(126,226,186,0.38)"
        : locomotion.sprinting
        ? `rgba(198,210,155,${
            0.3 +
            locomotion.panic * 0.09
          })`
        : `rgba(177,193,146,${
            0.17 +
            locomotion.panic * 0.09
          })`;
    env.ctx.lineWidth =
      locomotion.sprinting
        ? 2 +
          locomotion.panic * 0.45
        : 1 +
          locomotion.panic * 0.35;
    for (
      let index = 0;
      index < streakCount;
      index += 1
    ) {
      const side =
        index % 2 === 0
          ? -1
          : 1;
      const lane =
        94 +
        hash(index * 47 + 9) *
          460;
      const x =
        WIDTH * 0.5 +
        side * lane;
      const phase =
        (
          state.hole
            .travelDistance *
            (
              locomotion.sprinting
                ? 13 +
                  locomotion.panic *
                    3.1
                : 10.4 +
                  locomotion.panic *
                    2.4
            ) +
          index * 71
        ) %
        310;
      const y =
        COURSE_CAMERA.horizonY +
        90 +
        phase;
      const length =
        (
          8 +
          phase * 0.08
        ) *
        intensity;
      env.ctx.beginPath();
      env.ctx.moveTo(
        x,
        y,
      );
      env.ctx.lineTo(
        x +
          side * length * 0.32,
        y + length,
      );
      env.ctx.stroke();
    }
    const rushCount =
      Math.max(
        4,
        Math.round(
          (
            locomotion.sprinting
              ? 16
              : 10
          ) *
            effectQualityScale(),
        ),
      );
    env.ctx.strokeStyle =
      `rgba(151,176,116,${
        0.1 +
        locomotion.panic * 0.18
      })`;
    for (
      let index = 0;
      index < rushCount;
      index += 1
    ) {
      const side =
        index % 2 === 0
          ? -1
          : 1;
      const edge =
        hash(index * 61 + 17);
      const x =
        side < 0
          ? 18 +
            edge * 220
          : WIDTH -
            18 -
            edge * 220;
      const travel =
        (
          state.hole
            .travelDistance *
            (
              locomotion.sprinting
                ? 19
                : 17.8
            ) +
          index * 89
        ) %
        360;
      const y =
        COURSE_CAMERA.horizonY +
        88 +
        travel;
      const length =
        (
          14 +
          travel * 0.1
        ) *
        (
          0.66 +
          locomotion.panic * 0.7
        );
      env.ctx.beginPath();
      env.ctx.moveTo(
        x,
        y,
      );
      env.ctx.lineTo(
        x +
          side *
            length *
            0.4,
        y + length,
      );
      env.ctx.stroke();
    }
    const rushBandCount =
      effectQualityScale() >= 0.85
        ? 5
        : 3;
    env.ctx.strokeStyle =
      `rgba(188,205,151,${
        0.07 +
        locomotion.panic * 0.055
      })`;
    env.ctx.lineWidth =
      locomotion.sprinting
        ? 1.65
        : 1.15;
    for (
      let index = 0;
      index < rushBandCount;
      index += 1
    ) {
      const depth =
        (
          state.hole
            .travelDistance *
            (
              locomotion.sprinting
                ? 0.048
                : 0.036
            ) +
          index /
            rushBandCount
        ) % 1;
      const easedDepth =
        depth * depth;
      const bandY = lerp(
        COURSE_CAMERA.horizonY +
          154,
        HEIGHT + 20,
        easedDepth,
      );
      const halfSpan = lerp(
        112,
        WIDTH * 0.56,
        easedDepth,
      );
      const bandLength = lerp(
        20,
        104,
        easedDepth,
      ) *
        locomotion.intensity;
      for (
        let side = -1;
        side <= 1;
        side += 2
      ) {
        const innerX =
          WIDTH * 0.5 +
          side * halfSpan;
        env.ctx.beginPath();
        env.ctx.moveTo(
          innerX,
          bandY,
        );
        env.ctx.lineTo(
          innerX +
            side * bandLength,
          bandY +
            3 +
            easedDepth * 11,
        );
        env.ctx.stroke();
      }
    }
    if (
      !locomotion.crouched &&
      locomotion.panic > 0.22
    ) {
      const tunnel =
        env.ctx.createRadialGradient(
          WIDTH * 0.5,
          HEIGHT * 0.5,
          HEIGHT * 0.28,
          WIDTH * 0.5,
          HEIGHT * 0.5,
          WIDTH * 0.7,
        );
      tunnel.addColorStop(
        0,
        "rgba(7,13,8,0)",
      );
      tunnel.addColorStop(
        1,
        `rgba(5,8,5,${
          (
            locomotion.sprinting
              ? 0.1
              : 0.025
          ) +
          locomotion.panic *
            (
              locomotion.sprinting
                ? 0.085
                : 0.065
            ) +
          Math.abs(
            Math.sin(
              locomotion.phase,
            ),
          ) *
            0.035
        })`,
      );
      env.ctx.fillStyle = tunnel;
      env.ctx.fillRect(
        0,
        0,
        WIDTH,
        HEIGHT,
      );
    }
    env.ctx.restore();
  }

  function drawSecondWindFeedback() {
    const hole = state.hole;
    if (
      hole.secondWindTimer <= 0 ||
      hole.secondWindDuration <= 0 ||
      hole.riskAward
    ) {
      return;
    }
    const progress = clamp(
      hole.secondWindTimer /
        hole.secondWindDuration,
      0,
      1,
    );
    const width = 286;
    const height = 38;
    const x =
      WIDTH * 0.5 - width * 0.5;
    const y = HEIGHT - 158;
    env.ctx.save();
    env.ctx.globalAlpha =
      state.reducedMotion
        ? 0.86
        : 0.82 +
          Math.sin(
            state.hole.elapsed * 12,
          ) *
            0.08;
    env.ctx.fillStyle =
      "rgba(3,13,9,0.9)";
    env.ctx.fillRect(
      x,
      y,
      width,
      height,
    );
    strokeRect(
      x,
      y,
      width,
      height,
      "#72cfa7",
      2,
    );
    env.ctx.fillStyle =
      "rgba(29,55,39,0.96)";
    env.ctx.fillRect(
      x + 10,
      y + height - 9,
      width - 20,
      4,
    );
    env.ctx.fillStyle = "#82ddb7";
    env.ctx.fillRect(
      x + 10,
      y + height - 9,
      (
        width - 20
      ) *
        progress,
      4,
    );
    drawText(
      `SECOND WIND  ${hole.secondWindTimer.toFixed(1)}s  //  +14% PACE`,
      WIDTH * 0.5,
      y + 21,
      11,
      "#c8f0d8",
      "center",
      true,
    );
    env.ctx.restore();
  }

  function blindsideLaneState() {
    const hole = state.hole;
    if (hole.blindsideTransfer) {
      return {
        active: true,
        options:
          hole.blindsideTransfer
            .destinations || [],
      };
    }
    if (
      hole.blindsidePreview
        ?.options?.length > 0
    ) {
      return {
        active: false,
        options:
          hole.blindsidePreview
            .options,
      };
    }
    return null;
  }

  function blindsideLaneDirection(
    option,
  ) {
    if (!option) {
      return "COVER";
    }
    const deltaX =
      option.x - state.player.x;
    const deltaY =
      option.y - state.player.y;
    const lateral =
      Math.abs(deltaX) > 12
        ? deltaX < 0
          ? "LEFT"
          : "RIGHT"
        : "";
    if (deltaY < -5) {
      return lateral
        ? `BACK ${lateral}`
        : "BEHIND";
    }
    return lateral || "AHEAD";
  }

  function drawBlindsideEdgeCue(
    option,
    active,
    danger,
  ) {
    const direction =
      blindsideLaneDirection(
        option,
      );
    const distance =
      option.remainingDistance ??
      option.distance;
    const x =
      direction.includes("LEFT")
        ? 196
        : direction.includes(
              "RIGHT",
            )
          ? WIDTH - 454
          : WIDTH * 0.5;
    const y = HEIGHT - 286;
    const color = danger
      ? "#e09d4f"
      : "#75cda9";
    const arrowX = x - 111;
    const arrowY = y;
    env.ctx.save();
    env.ctx.globalAlpha = active
      ? 0.94
      : 0.82;
    env.ctx.fillStyle =
      "rgba(3,13,10,0.92)";
    env.ctx.fillRect(
      x - 137,
      y - 20,
      274,
      40,
    );
    strokeRect(
      x - 137,
      y - 20,
      274,
      40,
      color,
      active ? 2 : 1.5,
    );
    env.ctx.fillStyle = color;
    const arrowPoints =
      direction.includes("LEFT")
        ? [
            [arrowX - 8, arrowY],
            [arrowX + 5, arrowY - 8],
            [arrowX + 5, arrowY + 8],
          ]
        : direction.includes(
              "RIGHT",
            )
          ? [
              [arrowX + 8, arrowY],
              [arrowX - 5, arrowY - 8],
              [arrowX - 5, arrowY + 8],
            ]
          : direction === "BEHIND"
            ? [
                [arrowX, arrowY + 8],
                [arrowX - 8, arrowY - 5],
                [arrowX + 8, arrowY - 5],
              ]
            : [
                [arrowX, arrowY - 8],
                [arrowX - 8, arrowY + 5],
                [arrowX + 8, arrowY + 5],
              ];
    polygon(arrowPoints);
    const cueText =
      option.requiresCrouch
        ? inputCopy(
            `${keyboardBindingLabel("crouch")} CROUCH LANE // ${direction}  ${Math.ceil(distance)}m`,
            `LB CROUCH LANE // ${direction}  ${Math.ceil(distance)}m`,
            `CROUCH LANE // ${direction}  ${Math.ceil(distance)}m`,
          )
        : `MINT LANE A // ${direction}  ${Math.ceil(distance)}m`;
    drawText(
      cueText,
      x + 11,
      y + 4,
      10,
      danger
        ? "#f1bc78"
        : "#c7f0dc",
      "center",
      true,
    );
    env.ctx.restore();
  }

  function drawBlindsideTransferPath() {
    const transfer =
      state.hole.blindsideTransfer;
    const lane =
      blindsideLaneState();
    if (!lane) {
      return;
    }
    const player =
      worldToScreen(
        state.player.x,
        state.player.y,
      );
    const progress = transfer
      ? clamp(
          transfer.distance /
            BLINDSIDE_TRANSFER_DISTANCE,
          0,
          1,
        )
      : 0;
    const danger = Boolean(
      transfer &&
      transfer.joeAlignment > 0.12,
    );
    const color = danger
      ? "224,157,79"
      : "117,205,169";
    env.ctx.save();
    if (transfer) {
      const start =
        worldToScreen(
          transfer.startX,
          transfer.startY,
        );
      if (
        start.visible &&
        player.visible
      ) {
        env.ctx.globalAlpha =
          0.28 +
          progress * 0.28;
        env.ctx.strokeStyle =
          `rgba(${color},0.76)`;
        env.ctx.lineWidth = 1.5;
        env.ctx.setLineDash([8, 7]);
        env.ctx.lineDashOffset =
          state.reducedMotion
            ? 0
            : -state.hole.elapsed *
                18;
        env.ctx.beginPath();
        env.ctx.moveTo(
          start.x,
          start.y,
        );
        env.ctx.quadraticCurveTo(
          (
            start.x +
            player.x
          ) *
            0.5,
          Math.min(
            start.y,
            player.y,
          ) -
            16,
          player.x,
          player.y,
        );
        env.ctx.stroke();
      }
    }
    for (
      let index =
        lane.options.length - 1;
      index >= 0;
      index -= 1
    ) {
      const option =
        lane.options[index];
      const point =
        worldToScreen(
          option.x,
          option.y,
        );
      if (
        !point.visible ||
        point.x < 70 ||
        point.x > WIDTH - 70
      ) {
        if (index === 0) {
          drawBlindsideEdgeCue(
            option,
            lane.active,
            danger,
          );
        }
        continue;
      }
      const primary = index === 0;
      const alpha = lane.active
        ? primary
          ? 0.9
          : 0.55
        : primary
          ? 0.7
          : 0.36;
      const radiusX = clamp(
        15 * point.scale,
        6,
        26,
      );
      const radiusY = clamp(
        6 * point.scale,
        3,
        12,
      );
      env.ctx.globalAlpha = alpha;
      env.ctx.strokeStyle =
        `rgba(${color},0.96)`;
      env.ctx.lineWidth = primary
        ? 2.5
        : 1.5;
      env.ctx.setLineDash(
        primary ? [] : [4, 5],
      );
      env.ctx.beginPath();
      env.ctx.moveTo(
        player.x,
        player.y - 6,
      );
      env.ctx.lineTo(
        point.x,
        point.y,
      );
      env.ctx.stroke();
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
      if (option.requiresCrouch) {
        env.ctx.strokeStyle =
          "rgba(151,205,126,0.9)";
        env.ctx.lineWidth = primary
          ? 2
          : 1.2;
        const bladeHeight = clamp(
          13 * point.scale,
          6,
          18,
        );
        for (
          let blade = -2;
          blade <= 2;
          blade += 1
        ) {
          const rootX =
            point.x +
            blade *
              radiusX *
              0.23;
          env.ctx.beginPath();
          env.ctx.moveTo(
            rootX,
            point.y,
          );
          env.ctx.lineTo(
            rootX +
              blade * 0.7,
            point.y -
              bladeHeight *
                (
                  0.72 +
                  (
                    2 -
                    Math.abs(blade)
                  ) *
                    0.1
                ),
          );
          env.ctx.stroke();
        }
      }
      env.ctx.setLineDash([]);
      const diamondSize = primary
        ? 7
        : 4.5;
      env.ctx.fillStyle =
        `rgba(${color},0.92)`;
      polygon([
        [
          point.x,
          point.y -
            diamondSize,
        ],
        [
          point.x +
            diamondSize,
          point.y,
        ],
        [
          point.x,
          point.y +
            diamondSize,
        ],
        [
          point.x -
            diamondSize,
          point.y,
        ],
      ]);
      if (primary) {
        const distance =
          lane.active
            ? option.remainingDistance
            : option.distance;
        const labelX = clamp(
          point.x,
          172,
          WIDTH - 322,
        );
        const labelY = clamp(
          point.y -
            radiusY -
            18,
          COURSE_CAMERA.horizonY +
            24,
          HEIGHT - 242,
        );
        env.ctx.globalAlpha =
          lane.active ? 0.94 : 0.82;
        env.ctx.fillStyle =
          "rgba(3,13,10,0.9)";
        env.ctx.fillRect(
          labelX - 105,
          labelY - 14,
          210,
          26,
        );
        strokeRect(
          labelX - 105,
          labelY - 14,
          210,
          26,
          danger
            ? "#e09d4f"
            : "#75cda9",
          1.5,
        );
        drawText(
          option.requiresCrouch
            ? inputCopy(
                `ROUGH A // ${keyboardBindingLabel("crouch")} CROUCH  ${Math.ceil(distance)}m`,
                `ROUGH A // LB CROUCH  ${Math.ceil(distance)}m`,
                `ROUGH A // CROUCH  ${Math.ceil(distance)}m`,
              )
            : `LANE A // ${option.label.toUpperCase()}  ${Math.ceil(distance)}m`,
          labelX,
          labelY + 4,
          9,
          danger
            ? "#f1bc78"
            : "#c7f0dc",
          "center",
          true,
        );
      }
    }
    env.ctx.restore();
  }

  function drawBlindsideTransferFeedback() {
    const hole = state.hole;
    const transfer =
      hole.blindsideTransfer;
    if (
      !transfer ||
      hole.joe.mode === "chase" ||
      hole.riskAward ||
      hole.deliveryAward ||
      hole.tutorialVisible
    ) {
      return;
    }
    const width = 368;
    const height = 48;
    const x =
      WIDTH * 0.5 -
      width * 0.5;
    const y = HEIGHT - 190;
    const distanceProgress =
      clamp(
        transfer.distance /
          BLINDSIDE_TRANSFER_DISTANCE,
        0,
        1,
      );
    const timeProgress =
      clamp(
        transfer.timer /
          transfer.duration,
        0,
        1,
      );
    const danger =
      transfer.joeAlignment > 0.12;
    const color = danger
      ? "#e09d4f"
      : "#75cda9";
    const primaryDestination =
      transfer.destinations?.[0];
    const primaryEnvironment =
      getPlayerEnvironmentState();
    const roughConcealmentProgress =
      primaryDestination
        ?.requiresCrouch &&
      primaryEnvironment.effectiveRough
        ? clamp(
            hole.concealment /
              (
                primaryDestination
                  .concealmentRequired ||
                0.56
              ),
            0,
            1,
          )
        : 0;
    const instruction =
      transfer.distance >=
        BLINDSIDE_TRANSFER_DISTANCE
        ? primaryDestination
          ? primaryDestination
              .requiresCrouch
            ? primaryEnvironment
                .effectiveRough
              ? inputCopy(
                  `${keyboardBindingLabel("crouch")} CROUCH // CONCEAL ${Math.round(roughConcealmentProgress * 100)}%`,
                  `LB CROUCH // CONCEAL ${Math.round(roughConcealmentProgress * 100)}%`,
                  `HOLD CROUCH // CONCEAL ${Math.round(roughConcealmentProgress * 100)}%`,
                )
              : inputCopy(
                  `${keyboardBindingLabel("crouch")} CROUCH IN ROUGH ${Math.ceil(primaryDestination.remainingDistance)}m`,
                  `LB CROUCH IN ROUGH ${Math.ceil(primaryDestination.remainingDistance)}m`,
                  `CROUCH IN ROUGH ${Math.ceil(primaryDestination.remainingDistance)}m`,
                )
            : `MINT COVER ${Math.ceil(primaryDestination.remainingDistance)}m`
          : "ENTER DIFFERENT COVER"
        : `NEW COVER ${Math.floor(
            transfer.distance,
          )}/${BLINDSIDE_TRANSFER_DISTANCE}m`;
    env.ctx.save();
    env.ctx.globalAlpha =
      state.reducedMotion
        ? 0.92
        : 0.87 +
          Math.sin(
            hole.elapsed * 9,
          ) *
            0.05;
    env.ctx.fillStyle =
      "rgba(3,13,10,0.92)";
    env.ctx.fillRect(
      x,
      y,
      width,
      height,
    );
    strokeRect(
      x,
      y,
      width,
      height,
      color,
      2,
    );
    env.ctx.fillStyle =
      "rgba(26,53,40,0.96)";
    env.ctx.fillRect(
      x + 12,
      y + height - 10,
      width - 24,
      5,
    );
    env.ctx.fillStyle = color;
    env.ctx.fillRect(
      x + 12,
      y + height - 10,
      (
        width -
        24
      ) *
        distanceProgress,
      5,
    );
    env.ctx.globalAlpha *=
      0.46;
    env.ctx.fillStyle = color;
    env.ctx.fillRect(
      x + 12,
      y + height - 5,
      (
        width -
        24
      ) *
        timeProgress,
      2,
    );
    env.ctx.globalAlpha =
      state.reducedMotion
        ? 0.92
        : 0.87 +
          Math.sin(
            hole.elapsed * 9,
          ) *
            0.05;
    drawText(
      `BLINDSIDE ${transfer.timer.toFixed(1)}s  •  ${
        danger
          ? "JOE TURNING"
          : instruction
      }`,
      WIDTH * 0.5,
      y + 25,
      11,
      danger
        ? "#f1bc78"
        : "#c7f0dc",
      "center",
      true,
    );
    env.ctx.restore();
  }
  return {
    __bind() {
      ({ circuitPower, clamp, lerp, hash, worldDistance, obstacleFootprintAxes, obstacleClearance, segmentObstacleIntersection, WIDTH, HEIGHT, renderFrameCache, COURSE_CAMERA, freshCourseCameraMotion, effectQualityScale, COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, TRAIL_BREAK_MIN_CHAIN, TRAIL_BREAK_BONUS, TRAIL_COLD_SECONDS, DELIVERY_FAMILY_CAPS, MOWED_MARK_SPACING, PLAYER_TRACK_SPACING, LIVING_ROADMAP_SPEED_MULTIPLIER, LIVING_ROADMAP_SECTION_METERS, BLINDSIDE_TRANSFER_DISTANCE, BLINDSIDE_TRANSFER_WINDOW, BLINDSIDE_TRANSFER_COOLDOWN, BLINDSIDE_TRANSFER_MIN_JOE_DISTANCE, BLINDSIDE_TRANSFER_MAX_JOE_DISTANCE, BLINDSIDE_TRANSFER_BONUS, NERVE_HOLD_SECONDS, NERVE_HOLD_GRACE_SECONDS, NERVE_HOLD_MIN_JOE_DISTANCE, NERVE_HOLD_MAX_JOE_DISTANCE, NERVE_HOLD_COOLDOWN, NERVE_HOLD_BONUS, NERVE_EXIT_WINDOW_SECONDS, CADENCE_READ_SECONDS, CADENCE_READ_MIN_JOE_DISTANCE, CADENCE_READ_MAX_JOE_DISTANCE, CADENCE_FORECAST_SECONDS, CADENCE_READ_COOLDOWN, CADENCE_READ_BONUS, SPRINKLER_SOAK_ZONES, BUNKER_SAND_ZONES, FOOTING_HAZARD_ZONES, FOOTING_PLAQUE_PRESSURE_APPROACH_DISTANCE, FOOTING_PLAQUE_PRESSURE_CLOSE_DISTANCE, FOOTING_PLAQUE_PRESSURE_CRITICAL_DISTANCE, COURSE_OBSTACLES, JOE_PATROL_ROUTE, activeRunVariant, activeInteractionPromptOwner, footingHazardAdvisoryFocusPresentation, state, awardDeliveryBeat, inputCopy, keyboardBindingLabel, playerIsMoving, sprintHeld, lookBackState, cameraYaw, cameraRelativePoint, clearanceInstruction, lookBackView, courseZoneAt, playerInRough, addTurfMark, turfStateAt, worldToScreen, obstacleAtPosition, setHoleMessage, pushThreatCaption, addWorldEffect, triggerJoeBark, nearestNoiseHazard, joeObstacleOnSegment, guidanceDirection, immediateNavigationMarkerOwner, footingHazardRoutePresentation, joeWorldLabelState, spatialViewEnabled, drawText, strokeRect, polygon, playUiTone, frame } = env);
    },
    blindsideShelterState,
    joeBlindsideAlignment,
    blindsideWindowEligible,
    blindsideCoverLanding,
    blindsideDestinationOptions,
    updateBlindsideTransfer,
    nerveHoldEligibility,
    updateNerveHold,
    cadenceReadEligibility,
    cadenceForecastPath,
    updateCadenceRead,
    wetStateAt,
    sandStateAt,
    footingHazardStateAt,
    footingHazardRouteSuppressedAfterClear,
    footingHazardBypassGuidance,
    footingNavigationOverrideFromGuidance,
    activeFootingNavigationOverride,
    footingHazardGuidanceForText,
    footingHazardPlaqueProjection,
    footingHazardPlaqueThreatState,
    footingHazardEntryFeedbackActive,
    footingHazardSignalOwner,
    footingHazardPlaqueDeferralOwner,
    updateTurfMarks,
    recordPlayerTrack,
    recordJoeCut,
    livingRoadmapSpeedMultiplier,
    updateLivingRoadmapPlayerState,
    trailEvidenceNearJoe,
    resolveTrailChain,
    nearestObstacleClearance,
    floodlightPower,
    floodlightPowerAt,
    getPlayerEnvironmentState,
    lineBlockerBetween,
    acousticBlockersBetween,
    acousticMaterialForObstacle,
    updateMowerAcoustics,
    courseCameraMotion,
    updateCourseCameraMotion,
    applyCourseCameraTransform,
    screenSpaceBob,
    courseCameraFrameTransform,
    transformCourseScreenPoint,
    courseViewportShiftX,
    strideRadiansPerMeter,
    courseLocomotionState,
    forwardMotionStreakCount,
    drawLateralCameraFeedback,
    drawForwardMotionFeedback,
    drawSecondWindFeedback,
    blindsideLaneState,
    blindsideLaneDirection,
    drawBlindsideEdgeCue,
    drawBlindsideTransferPath,
    drawBlindsideTransferFeedback,
  };
}