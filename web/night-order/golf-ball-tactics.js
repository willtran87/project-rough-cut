/* Night Order modular subsystem (golf-ball-tactics.js) — extracted from game.js while preserving 100% deterministic behavior. */
export function createNightOrderGolfBallTactics(env) {
  let { courseBallRollPosition, firstCourseCoverContact, clamp, lerp, worldDistance, COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, BALL_MIN_RANGE, BALL_MAX_RANGE, BALL_CHARGE_SECONDS, BALL_MAX_AIM_ANGLE, BALL_COLLISION_RADIUS, BALL_ROLL_STEP, BALL_ROLL_MAX_DISTANCE, TEE_PRACTICE_EXIT_Y, COVER_SHRED_ESCAPE_MAX_DISTANCE, COVER_SHRED_ESCAPE_SAMPLE_STEP, COVER_SHRED_ESCAPE_PLAYER_SPEED, COVER_SHRED_ESCAPE_REACTION_SECONDS, COVER_SHRED_ESCAPE_SAFETY_DISTANCE, COVER_SHRED_TELEGRAPH_SECONDS, COVER_SHRED_TELEGRAPH_SPEED, COVER_SHRED_COMMIT_SPEED, COURSE_NOISE_HAZARDS, COURSE_OBSTACLES, golfBallCapacity, golfBallDangerState, freshBallAimState, state, saveCareer, awardDeliveryBeat, shotCraftAimPreview, refreshShotCraftAimPreview, awardShotCraft, cameraYaw, lookBackView, courseZoneAt, playerInRough, addTurfMark, turfStateAt, wetStateAt, sandStateAt, acousticBlockersBetween, acousticMaterialForObstacle, obstacleAtPosition, setHoleMessage, completeFieldInteraction, pushThreatCaption, addWorldEffect, addBallImpactParticles, triggerJoeBark, announceJoeState, DREAD, syncLessonInputDevice, spatialViewEnabled, playUiTone, playThreatCue, playNoiseHazardCue, playNoiseHazardProximityCue, playBallReadyCue, playBallSwingCue, playBallCue, playBallSettleCue, playPracticeBellCue, playBallRecoveryCue, frame } = env;
  function practiceDrillActive() {
    const drill =
      state.hole?.practiceDrill;
    return Boolean(
      drill &&
        drill.active &&
        !drill.completed &&
        state.player.y <
          TEE_PRACTICE_EXIT_Y,
    );
  }

  function practiceShotLocked(target) {
    const drill =
      state.hole?.practiceDrill;
    return Boolean(
      target &&
        practiceDrillActive() &&
        worldDistance(
          target,
          drill.target,
        ) <= drill.target.radius,
    );
  }

  function practiceMissCorrection(
    impact,
    target,
  ) {
    const deltaX =
      target.x - impact.x;
    const deltaY =
      target.y - impact.y;
    const missDistance = Math.max(
      1,
      Math.ceil(
        worldDistance(
          impact,
          target,
        ) - target.radius,
      ),
    );
    const lateralCorrection =
      Math.abs(deltaX) >
      target.radius * 0.55
        ? deltaX < 0
          ? "AIM LEFT"
          : "AIM RIGHT"
        : null;
    const powerCorrection =
      Math.abs(deltaY) >
      target.radius * 0.55
        ? deltaY >= 0
          ? "ADD POWER"
          : "REDUCE POWER"
        : null;
    const correction =
      [
        lateralCorrection,
        powerCorrection,
      ]
      .filter(Boolean)
      .join(" + ") ||
      (
        Math.abs(deltaX) >
        Math.abs(deltaY)
          ? deltaX < 0
            ? "AIM LEFT"
            : "AIM RIGHT"
          : deltaY >= 0
            ? "ADD POWER"
            : "REDUCE POWER"
      );
    return {
      correction,
      missDistance,
      summary:
        `${correction} // ${missDistance}m OUT`,
    };
  }

  function completePracticeDrill(
    landedBall,
  ) {
    const hole = state.hole;
    const drill = hole.practiceDrill;
    drill.active = false;
    drill.completed = true;
    const diverted = hole.joe.mode === "investigate" && hole.distraction?.kind === "golf_ball" &&
      hole.distraction.ballId === landedBall.id && hole.distractionTimer > 0;
    drill.stage = diverted ? "joe_diverted" : "aim_confirmed";
    drill.landedBallId =
      landedBall.id;
    drill.lastCorrection = null;
    drill.lastMissDistance = 0;
    state.career.golfLessonCompleted =
      true;
    saveCareer();
    hole.stateBanner = diverted
      ? "FIELD TEST PASSED // JOE TOOK THE BAIT"
      : "FIELD TEST PASSED // BELL HIT";
    hole.stateBannerTimer = 3.4;
    hole.stateBannerLockTimer = 1.8;
    awardDeliveryBeat(
      "FIELD TEST PASSED",
      110,
    );
    addWorldEffect(
      "filing_stamp",
      drill.target.x,
      drill.target.y,
      1.25,
    );

  }

  function updatePracticeDrill() {
    const drill =
      state.hole.practiceDrill;
    if (
      !drill.active ||
      drill.completed ||
      state.hole.ballFlight ||
      state.hole.ballRoll
    ) {
      return;
    }
    if (
      state.player.y >=
      TEE_PRACTICE_EXIT_Y
    ) {
      drill.active = false;
      drill.stage = "skipped_optional";
      if (
        state.hole.message.startsWith(
          "OPTIONAL FIELD TEST",
        )
      ) {
        state.hole.messageTimer = 0;
      }
      if (
        state.hole.stateBanner ===
        "OPTIONAL FIELD TEST // RING THE STARTER BELL"
      ) {
        state.hole.stateBannerTimer = 0;
      }
    }
  }

  function golfBallInMotion() {
    return Boolean(
      state.hole?.ballFlight ||
      state.hole?.ballRoll,
    );
  }

  function golfBallTerrainAt(point) {
    const wet = wetStateAt(point);
    const sand = sandStateAt(point);
    const turf = turfStateAt(point);
    const rough =
      playerInRough(point) &&
      !turf.mowed &&
      !sand.active;
    if (sand.active) {
      return {
        id: wet.active
          ? "soaked_bunker"
          : "bunker",
        terrainLabel: wet.active
          ? "SOAKED BUNKER"
          : "BUNKER SAND",
        outcomeLabel: wet.active
          ? "SOAKED PLUG"
          : "BUNKER PLUG",
        friction: wet.active ? 5.4 : 4.8,
        bounce: wet.active ? 0.035 : 0.07,
        lureMultiplier:
          wet.active ? 0.72 : 0.78,
        lureLabel: "MUTED",
        color: wet.active
          ? "#9eb9a7"
          : "#d2ba7b",
      };
    }
    if (wet.active) {
      return {
        id: "wet",
        terrainLabel: turf.mowed
          ? "SOAKED CUT"
          : rough
            ? "SOAKED ROUGH"
            : "SOAKED FAIRWAY",
        outcomeLabel: "WET CHECK",
        friction: 1.72,
        bounce: 0.1,
        lureMultiplier: 0.86,
        lureLabel: "SOFT",
        color: "#9fd0c1",
      };
    }
    if (rough) {
      return {
        id: "rough",
        terrainLabel: "BENT ROUGH",
        outcomeLabel: "ROUGH CATCH",
        friction: 2.05,
        bounce: 0.16,
        lureMultiplier: 0.9,
        lureLabel: "MUFFLED",
        color: "#8ba16b",
      };
    }
    if (turf.mowed) {
      return {
        id: "mowed",
        terrainLabel: "MOWED STRIP",
        outcomeLabel: "CUT-STRIP RUN",
        friction: 0.56,
        bounce: 0.44,
        lureMultiplier: 1.08,
        lureLabel: "CRISP",
        color: "#b9c98a",
      };
    }
    return {
      id: "fairway",
      terrainLabel: "FAIRWAY",
      outcomeLabel: "FAIRWAY RUN",
      friction: 0.82,
      bounce: 0.32,
      lureMultiplier: 1,
      lureLabel: "CLEAR",
      color: "#b6c184",
    };
  }

  function golfBallTravelDirection(start, end) {
    const physicalX =
      (end.x - start.x) * 0.72;
    const physicalY = end.y - start.y;
    const distance = Math.max(
      0.001,
      Math.hypot(
        physicalX,
        physicalY,
      ),
    );
    return {
      x: physicalX / distance / 0.72,
      y: physicalY / distance,
    };
  }

  function golfBallImpactPlan(
    start,
    requestedTarget,
    incomingDirection,
  ) {
    const requested = {
      x: clamp(
        requestedTarget.x,
        -COURSE_MAX_X +
          BALL_COLLISION_RADIUS,
        COURSE_MAX_X -
          BALL_COLLISION_RADIUS,
      ),
      y: clamp(
        requestedTarget.y,
        COURSE_MIN_Y +
          BALL_COLLISION_RADIUS,
        COURSE_LENGTH -
          BALL_COLLISION_RADIUS,
      ),
    };
    const obstacle = obstacleAtPosition(
      requested.x,
      requested.y,
      BALL_COLLISION_RADIUS,
    );
    if (!obstacle) {
      return {
        point: requested,
        obstacle: null,
        banked: false,
        rollDirection: {
          ...incomingDirection,
        },
      };
    }
    let point = { ...requested };
    for (
      let distance = BALL_ROLL_STEP;
      distance <= 48;
      distance += BALL_ROLL_STEP
    ) {
      const candidate = {
        x:
          requested.x -
          incomingDirection.x *
            distance,
        y:
          requested.y -
          incomingDirection.y *
            distance,
      };
      if (
        worldDistance(candidate, start) <
        BALL_COLLISION_RADIUS
      ) {
        break;
      }
      if (
        !obstacleAtPosition(
          candidate.x,
          candidate.y,
          BALL_COLLISION_RADIUS,
        )
      ) {
        point = candidate;
        break;
      }
    }
    return {
      point,
      obstacle,
      banked: true,
      rollDirection: {
        x: -incomingDirection.x,
        y: -incomingDirection.y,
      },
    };
  }

  function golfBallRollPlan(
    impact,
    direction,
    power,
    impactObstacle = null,
  ) {
    let energy =
      (7 + power * 7.5) *
      (impactObstacle ? 0.38 : 1);
    let point = { ...impact };
    let distance = 0;
    let blockedBy = impactObstacle;
    let boundary = null;
    const surfaceSequence = [];
    let steps = 0;
    while (
      energy > 0.01 &&
      distance <
        BALL_ROLL_MAX_DISTANCE &&
      steps < 48
    ) {
      const surface =
        golfBallTerrainAt(point);
      if (
        surfaceSequence[
          surfaceSequence.length - 1
        ] !== surface.id
      ) {
        surfaceSequence.push(
          surface.id,
        );
      }
      const stepDistance = Math.min(
        BALL_ROLL_STEP,
        BALL_ROLL_MAX_DISTANCE -
          distance,
        energy /
          surface.friction,
      );
      if (stepDistance <= 0.01) {
        break;
      }
      const candidate = {
        x:
          point.x +
          direction.x * stepDistance,
        y:
          point.y +
          direction.y * stepDistance,
      };
      if (
        candidate.x <
          -COURSE_MAX_X +
            BALL_COLLISION_RADIUS ||
        candidate.x >
          COURSE_MAX_X -
            BALL_COLLISION_RADIUS ||
        candidate.y <
          COURSE_MIN_Y +
            BALL_COLLISION_RADIUS ||
        candidate.y >
          COURSE_LENGTH -
            BALL_COLLISION_RADIUS
      ) {
        boundary =
          candidate.y >=
          COURSE_LENGTH -
            BALL_COLLISION_RADIUS
            ? "END OF COURSE"
            : candidate.y <=
                COURSE_MIN_Y +
                  BALL_COLLISION_RADIUS
              ? "CLUBHOUSE EDGE"
              : candidate.x < 0
                ? "WEST BOUNDARY"
                : "EAST BOUNDARY";
        break;
      }
      const obstacle = obstacleAtPosition(
        candidate.x,
        candidate.y,
        BALL_COLLISION_RADIUS,
      );
      if (obstacle) {
        blockedBy = obstacle;
        break;
      }
      point = candidate;
      distance += stepDistance;
      energy -=
        stepDistance *
        surface.friction;
      steps += 1;
    }
    const initialSurface =
      golfBallTerrainAt(impact);
    const finalSurface =
      golfBallTerrainAt(point);
    if (
      surfaceSequence[
        surfaceSequence.length - 1
      ] !== finalSurface.id
    ) {
      surfaceSequence.push(
        finalSurface.id,
      );
    }
    const contactedAfterRun =
      Boolean(blockedBy) &&
      blockedBy !== impactObstacle;
    let outcomeLabel =
      finalSurface.outcomeLabel;
    if (impactObstacle) {
      outcomeLabel = "SOLID BANK";
    } else if (contactedAfterRun) {
      outcomeLabel = "SOLID STOP";
    } else if (boundary) {
      outcomeLabel = "BOUNDARY STOP";
    } else if (
      finalSurface.id !==
      initialSurface.id
    ) {
      outcomeLabel =
        finalSurface.outcomeLabel;
    }
    const solidContact =
      Boolean(
        impactObstacle ||
        contactedAfterRun,
      );
    return {
      start: { ...impact },
      target: { ...point },
      distance,
      duration: clamp(
        0.34 + distance / 15,
        0.4,
        1.65,
      ),
      initialSurface,
      finalSurface,
      surfaceSequence,
      blockedBy,
      impactObstacle,
      boundary,
      outcomeLabel,
      lureMultiplier: solidContact
        ? impactObstacle
          ? 1.18
          : 1.12
        : initialSurface.lureMultiplier,
      lureLabel: solidContact
        ? impactObstacle
          ? "LOUD BANK"
          : "SHARP"
        : initialSurface.lureLabel,
      direction: { ...direction },
    };
  }

  function golfBallShotPlan(
    start,
    target,
    power,
  ) {
    const incomingDirection =
      golfBallTravelDirection(
        start,
        target,
      );
    const contact=spatialViewEnabled()&&state.hole?.rebuild?.lab!=='calibration'
      ?firstCourseCoverContact(start,target,power,COURSE_OBSTACLES,BALL_COLLISION_RADIUS):null;
    if(contact){
      const normal=contact.normal, dot=incomingDirection.x*.72*normal.x+incomingDirection.y*normal.y;
      const reflected=dot<0?{x:(incomingDirection.x*.72-2*dot*normal.x)/.72,y:incomingDirection.y-2*dot*normal.y}:{...incomingDirection};
      let ground={x:contact.x,y:contact.y};
      // A shoulder hit may project inside the wider base. Rebound out to a
      // reachable landing before planning ground run, never leave a ball in cover.
      for(let distance=.25;obstacleAtPosition(ground.x,ground.y,BALL_COLLISION_RADIUS)&&distance<=64;distance+=.25)
        ground={x:clamp(contact.x+normal.x*distance/.72,-COURSE_MAX_X+BALL_COLLISION_RADIUS,COURSE_MAX_X-BALL_COLLISION_RADIUS),y:clamp(contact.y+normal.y*distance,COURSE_MIN_Y+BALL_COLLISION_RADIUS,COURSE_LENGTH-BALL_COLLISION_RADIUS)};
      if(obstacleAtPosition(ground.x,ground.y,BALL_COLLISION_RADIUS))ground={...start};
      const roll=golfBallRollPlan(ground,reflected,power,contact.obstacle);
      roll.duration+=Math.sqrt(2*Math.max(0,contact.height-.055)/9.8);
      if(contact.material==='foliage')Object.assign(roll,{outcomeLabel:'HEDGE CHECK',lureMultiplier:.9,lureLabel:'MUFFLED BANK'});
      return {requestedTarget:{...target},impact:{x:contact.x,y:contact.y},incomingDirection,banked:true,...roll,
        flightTarget:{...target},flightFraction:contact.t,
        flightContact:{x:contact.x,y:contact.y,height:contact.height,normal:{...normal},material:contact.material,obstacleId:contact.obstacle.id}};
    }
    const impact = golfBallImpactPlan(
      start,
      target,
      incomingDirection,
    );
    const roll = golfBallRollPlan(
      impact.point,
      impact.rollDirection,
      power,
      impact.obstacle,
    );
    return {
      requestedTarget: { ...target },
      impact: { ...impact.point },
      incomingDirection,
      banked: impact.banked,
      impactObstacle:
        impact.obstacle,
      ...roll,
    };
  }

  function golfBallAimTarget() {
    const aim = state.hole.ballAim;
    if(spatialViewEnabled()){
      const target=RCQuality.groundAim(state.player,cameraYaw()+aim.angle,state.player.pitch||0,state.hole.crouched,BALL_MAX_RANGE);
      return {x:clamp(target.x,-COURSE_MAX_X,COURSE_MAX_X),y:clamp(target.y,8,COURSE_LENGTH-8)};
    }
    const range = lerp(
      BALL_MIN_RANGE,
      BALL_MAX_RANGE,
      aim.power,
    );
    const physicalX = Math.sin(cameraYaw() + aim.angle);
    const forwardY = Math.cos(cameraYaw() + aim.angle);
    return {
      x: clamp(
        state.player.x +
          physicalX * range / 0.72,
        -COURSE_MAX_X,
        COURSE_MAX_X,
      ),
      y: clamp(
        state.player.y + forwardY * range,
        8,
        COURSE_LENGTH - 8,
      ),
    };
  }

  function beginGolfBallAim(source) {
    if(state.hole.rebuild.lab==="calibration")return;
    if (
      state.mode !== "first_hole" ||
      state.hole.tutorialVisible ||
      state.hole.ballAim.active ||
      state.hole.escapeFiling.sealing
    ) {
      return;
    }
    if (golfBallInMotion()) {
      setHoleMessage(
        "BALL STILL MOVING — wait for it to settle.",
        1.3,
      );
      return;
    }
    if (state.hole.golfBalls <= 0) {
      setHoleMessage("NO GOLF BALLS LEFT.", 1.8);
      playUiTone(112, 0.08, 0.018);
      return;
    }
    const openingAngle = 0;
    state.hole.ballAim = {
      ...freshBallAimState(),
      active: true,
      source,
      angle: openingAngle,
      holdSeconds: 0,
      power: 0,
      target: null,
    };
    state.hole.ballAim.target = golfBallAimTarget();
    state.hole.ballAim.preview =
      golfBallShotPlan(
        state.player,
        state.hole.ballAim.target,
        state.hole.ballAim.power,
      );
    refreshShotCraftAimPreview(
      false,
    );
    state.hole.messageTimer = 0;
    state.hole.prompt = "";
    playBallReadyCue();
  }

  function cancelGolfBallAim(showMessage = true) {
    if (!state.hole.ballAim.active) {
      return;
    }
    state.hole.ballAim = freshBallAimState();
    if (showMessage) {
      setHoleMessage(
        "SHOT HELD — ball preserved.",
        1.25,
      );
      playUiTone(156, 0.06, 0.016);
    }
  }

  function commitGolfBallAim() {
    const hole = state.hole;
    if (
      state.mode !== "first_hole" ||
      !hole.ballAim.active ||
      hole.golfBalls <= 0
    ) {
      return;
    }
    syncLessonInputDevice();
    hole.practiceChips = (hole.practiceChips || 0) + 1;
    // A mouse event can turn between the last simulation frame and release.
    hole.ballAim.target = golfBallAimTarget();
    hole.ballAim.preview = golfBallShotPlan(state.player, hole.ballAim.target, hole.ballAim.power);
    const requestedTarget =
      hole.ballAim.target ||
      golfBallAimTarget();
    refreshShotCraftAimPreview(
      false,
    );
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
    const shotPlan =
      hole.ballAim.preview ||
      golfBallShotPlan(
        state.player,
        target,
        hole.ballAim.power,
      );
    const distance = worldDistance(
      state.player,
      target,
    );
    const flightDuration = shotPlan.flightContact
      ?Math.max(.001,(.34+worldDistance(state.player,shotPlan.flightTarget)/220)*shotPlan.flightFraction)
      :.34 + distance / 220;
    hole.golfBalls -= 1;
    const reserveUsed = hole.reviewBallReserve > 0;
    if (reserveUsed) {
      hole.reviewBallReserve -= 1;
      hole.golfBalls += 1;
    }
    hole.ballThrowsUsed += 1;
    hole.ballFlight = {
      start: {
        x: state.player.x,
        y: state.player.y,
      },
      target: { ...target },
      elapsed: 0,
      duration: flightDuration,
      distance,
      power: hole.ballAim.power,
      shotPlan,
      joeModeAtCommit:
        hole.joe.mode,
      joeDistanceAtCommit:
        worldDistance(
          hole.joe,
          state.player,
        ),
      shotCraftPreview:
        craftPreview
          ? {
              ...craftPreview,
            }
          : null,
    };
    const direction = Math.sign(
      target.x - state.player.x,
    );
    hole.ballAim = freshBallAimState();
    hole.prompt = "";
    setHoleMessage(
      reserveUsed
        ? "RESERVE BALL LOADED — listen for the landing."
        : "CHIP AWAY — listen for the landing.",
      1.15,
    );
    playBallSwingCue(direction);
  }

  function beginGolfBallLanding(flight) {
    const hole = state.hole;
    const plan =
      flight.shotPlan ||
      golfBallShotPlan(
        flight.start,
        flight.target,
        flight.power,
      );
    const drillAttempt =
      practiceDrillActive();
    const practiceHit =
      drillAttempt &&
      practiceShotLocked(plan.impact);
    hole.ballFlight = null;
    hole.ballRoll = {
      ...plan,
      elapsed: 0,
      power: flight.power,
      drillAttempt,
      practiceHit,
      ballId:
        hole.nextRecoverableBallId,
      joeModeAtCommit:
        flight.joeModeAtCommit ||
        "patrol",
      joeDistanceAtCommit:
        flight.joeDistanceAtCommit,
      shotCraftPreviewAtCommit:
        flight.shotCraftPreview
          ? {
              ...flight.shotCraftPreview,
            }
          : null,
    };
    if(!plan.flightContact)addTurfMark(
      "divot",
      plan.impact.x,
      plan.impact.y,
      {
        heading:
          Math.atan2(
            plan.incomingDirection.y,
            plan.incomingDirection.x,
          ),
        radius: 4.8,
        strength: 1,
      },
    );
    addWorldEffect(
      "ball_impact",
      plan.impact.x,
      plan.impact.y,
      1.1,
      {
        height:plan.flightContact?.height,
        surface:
          plan.initialSurface.id,
        color:
          plan.initialSurface.color,
        blocked:
          Boolean(plan.impactObstacle),
      },
    );
    addBallImpactParticles(
      {...plan.impact,height:plan.flightContact?.height},
      plan.flightContact?.material==='foliage'?{...plan.initialSurface,id:'rough'}:plan.initialSurface,
      Boolean(plan.impactObstacle)&&plan.flightContact?.material!=='foliage',
    );
    playBallCue(
      Math.sign(
        plan.impact.x -
          state.player.x,
      ),
      plan.flightContact?.material==='foliage'?'rough':plan.initialSurface.id,
      Boolean(plan.impactObstacle)&&plan.flightContact?.material!=='foliage',
      plan.impact,
    );
    const contactLabel =
      plan.impactObstacle
        ? plan.impactObstacle.landmark ||
          plan.impactObstacle.id
        : null;
    const distanceLabel =
      Math.round(plan.distance);
    setHoleMessage(
      contactLabel
        ? `${plan.outcomeLabel} -- clipped ${contactLabel}; ball running ${distanceLabel}m back into play.`
        : `${plan.outcomeLabel} -- ${distanceLabel}m of ground run. Listen for Joe's response.`,
      2.1,
    );
    pushThreatCaption(
      contactLabel
        ? `BALL CLIPS ${contactLabel.toUpperCase()}`
        : `${plan.initialSurface.terrainLabel} IMPACT // ${plan.outcomeLabel}`,
      plan.impact,
      "world",
      1.75,
      "ball_impact",
    );
    if(!plan.flightContact)checkRollingBallNoise(hole.ballRoll,plan.impact,plan.impact);
    if (!hole.ballRoll.noiseHazardId) respondToBallImpact(hole.ballRoll);
    if (practiceHit) {
      hole.stationFeedback = {id:"practice-bell",startedAt:hole.elapsed,duration:1.45};
      playPracticeBellCue(hole.practiceDrill.target);
      pushThreatCaption("STARTER BELL RINGS", hole.practiceDrill.target, "world", 2.1, "ball_impact");
    }
  }

  function checkRollingBallNoise(roll,from,to) {
    if(roll.noiseHazardId)return;
    let hit=null,first=Infinity;
    const dx=(to.x-from.x)*.72,dy=to.y-from.y,length=dx*dx+dy*dy;
    for(const hazard of COURSE_NOISE_HAZARDS){
      if(noiseHazardState(hazard)?.triggered)continue;
      const hx=(hazard.x-from.x)*.72,hy=hazard.y-from.y;
      const t=length?clamp((hx*dx+hy*dy)/length,0,1):0;
      if(Math.hypot(hx-dx*t,hy-dy*t)<=hazard.radius+2.4&&t<first){hit=hazard;first=t;}
    }
    if(hit&&triggerNoiseHazard(hit,'golf_ball'))roll.noiseHazardId=hit.id;
  }

  function noiseHazardState(
    hazard,
  ) {
    return state.hole
      .noiseHazards[
        hazard.id
      ];
  }

  function noiseHazardAtPoint(
    point,
    padding = 0,
  ) {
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
      const hazardState =
        noiseHazardState(
          hazard,
        );
      if (
        hazardState &&
        !hazardState.triggered &&
        worldDistance(
          point,
          hazard,
        ) <=
          hazard.radius +
            padding
      ) {
        return hazard;
      }
    }
    return null;
  }

  function nearestNoiseHazard() {
    let nearest = null;
    let distance = Infinity;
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
      const hazardState =
        noiseHazardState(
          hazard,
        );
      if (
        !hazardState ||
        hazardState.triggered
      ) {
        continue;
      }
      const candidateDistance =
        worldDistance(
          state.player,
          hazard,
        );
      if (
        candidateDistance <
        distance
      ) {
        nearest = hazard;
        distance =
          candidateDistance;
      }
    }
    return {
      hazard: nearest,
      distance,
    };
  }

  function nearbyNoiseHazardsForText() {
    const nearby = [];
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
      const hazardState =
        noiseHazardState(
          hazard,
        );
      const distance =
        worldDistance(
          state.player,
          hazard,
        );
      if (
        !hazardState ||
        hazardState.triggered ||
        distance > 72
      ) {
        continue;
      }
      nearby.push({
        id: hazard.id,
        label: hazard.label,
        x: hazard.x,
        y: hazard.y,
        radius: hazard.radius,
        warned:
          hazardState.warned,
        distance: Number(
          distance.toFixed(1),
        ),
      });
    }
    nearby.sort(
      (a, b) =>
        a.distance - b.distance,
    );
    return nearby.slice(0, 4);
  }

  // Equipment is a world sound, not a player sighting. Reuse the course's
  // authored acoustic materials so distance and intervening cover matter.
  function worldNoiseReception(source, openRange) {
    const blockers = acousticBlockersBetween(source, state.hole.joe);
    const transmission = blockers.length
      ? Math.max(0.22, acousticMaterialForObstacle(blockers[0].obstacle).transmission * Math.pow(0.82, blockers.length - 1))
      : 1;
    const distance = worldDistance(source, state.hole.joe);
    const range = openRange * Math.sqrt(transmission);
    return { heard: distance <= range, distance, range, transmission,
      blockers: blockers.map(entry => entry.obstacle.id) };
  }

  function movementSoundReception() {
    const h=state.hole,openRange=18+clamp(h.noise,0,1)*58+(h.keyJingle?DREAD.keyRange:0);
    const distance=worldDistance(state.player,h.joe);
    // Quiet or already out-of-range movement cannot become audible through
    // cover. Skip the geometry query in these common cases.
    if(h.noise<=.16||distance>openRange)return {heard:false,distance,openRange,
      range:openRange,transmission:1,blockers:[],occlusionChecked:false};
    return {...worldNoiseReception(state.player,openRange),openRange,occlusionChecked:true};
  }

  function noiseHazardReception(hazard, intensity) {
    return worldNoiseReception(hazard, 44 + 96 * intensity);
  }

  function respondToBallImpact(roll) {
    const h = state.hole;
    const source = roll.practiceHit ? h.practiceDrill.target : roll.impact;
    const impactLure = roll.flightContact?.material==='foliage'?.9:roll.impactObstacle ? 1.18 : roll.initialSurface.lureMultiplier;
    const reception = worldNoiseReception(source, roll.practiceHit ? 170 : 96 * impactLure);
    const protectedAppeal = h.distraction?.kind === "appeal" && h.distractionTimer > 0;
    const diverted = reception.heard && h.joe.mode !== "chase" && !h.hasLineOfSight && !protectedAppeal;
    roll.soundResponse = { ...reception, diverted, source: {x:source.x, y:source.y} };
    if (!diverted) return;
    h.distraction = {x:source.x, y:source.y, kind:"golf_ball", ballId:roll.ballId};
    // Allow an audible approach plus a short inspection. Repeated throws buy
    // less time, and neither rolling nor resting renews the commitment.
    const familiarity = Math.max(.55, 1 - Math.max(0, h.ballThrowsUsed - 1) * .16);
    h.distractionTimer = Math.max(2.25, Math.min(8, reception.distance / 23 + 2.8) *
      familiarity * (h.overtime ? .72 : 1) * impactLure);
    if (roll.practiceHit) h.distractionTimer = Math.max(h.distractionTimer, 5.4);
    h.joe.mode = "investigate";
    announceJoeState("investigate", roll.practiceHit ? "practice_shot" : null);
  }

  function triggerNoiseHazard(
    hazard,
    source,
    sprinting = false,
  ) {
    const hole = state.hole;
    const hazardState =
      noiseHazardState(
        hazard,
      );
    if (
      !hazardState ||
      hazardState.triggered
    ) {
      return false;
    }
    const triggeredByBall =
      source === "golf_ball";
    const quietStep =
      !triggeredByBall &&
      (
        hole.crouched ||
        hole.focus
      );
    const intensity =
      triggeredByBall
        ? 1
        : sprinting
          ? 1
          : quietStep
            ? 0.52
            : 0.78;
    const duration =
      hazard.baseSeconds *
      lerp(
        0.68,
        1.08,
        intensity,
      );
    hazardState.triggered = true;
    hazardState.triggeredAt =
      hole.elapsed;
    hazardState.source = source;
    hazardState.intensity =
      intensity;
    hole.noiseHazardsTriggered +=
      1;
    if (triggeredByBall) {
      hole.noiseHazardsTriggeredByBall +=
        1;
    } else {
      hole.noiseHazardsStepped +=
        1;
    }
    hole.activeNoiseHazard = {
      id: hazard.id,
      label: hazard.label,
      x: hazard.x,
      y: hazard.y,
      source,
      intensity,
      timer: duration,
      duration,
    };
    const reception = noiseHazardReception(hazard, intensity);
    hazardState.reception = reception;
    hole.activeNoiseHazard.reception = reception;
    // Contact is a one-shot source here; ordinary movement owns player noise.
    // Carrying this clatter on the player would reveal their next hiding place.
    addWorldEffect(
      "sound",
      hazard.x,
      hazard.y,
      1.45 +
        intensity * 0.8,
    );
    playNoiseHazardCue(
      hazard,
      intensity,
    );
    const protectedDistraction =
      hole.distraction &&
      hole.distractionTimer > 0 &&
      hole.distraction.kind ===
        "appeal";
    const diverted = reception.heard && hole.joe.mode !== "chase" && !hole.hasLineOfSight && !protectedDistraction;
    if (diverted) {
      hole.joe.alert = Math.max(hole.joe.alert, 0.3 + intensity * 0.42);
      hole.distraction = {
        x: hazard.x,
        y: hazard.y,
        kind: "noise_hazard",
        hazardId: hazard.id,
        searchSeconds:
          2.8 +
          intensity * 2.6,
      };
      hole.distractionTimer =
        duration;
      hole.trailTarget = null;
      hole.trailApproachTimer = 0;
      hole.joe.mode =
        "investigate";
      hole.detectionPulse =
        Math.max(
          hole.detectionPulse,
          0.58,
        );
      hole.lastKnownJoe = {
        x: hole.joe.x,
        y: hole.joe.y,
      };
      hole.lastKnownJoeTimer = 5;
      triggerJoeBark(
        "investigate",
        "noise_hazard",
      );
      playThreatCue(
        "investigate",
      );
    }
    hole.activeNoiseHazard.diverted = diverted;
    hazardState.diverted = diverted;
    hole.stateBanner = diverted
      ? triggeredByBall ? "REMOTE NOISE // JOE INVESTIGATING" : "EQUIPMENT DISTURBED // JOE INVESTIGATING"
      : hole.joe.mode === "chase" ? "EQUIPMENT DISTURBED // PURSUIT CONTINUES"
      : "EQUIPMENT DISTURBED";
    hole.stateBannerTimer = 2.7;
    hole.stateBannerLockTimer = Math.max(hole.stateBannerLockTimer, 2.7);
    const advice = diverted
      ? triggeredByBall ? "Joe is checking the sound. Use the opening." : "Joe is checking this position. Break away."
      : hole.joe.mode === "chase" ? "Joe stays on your trail. Break his sightline."
      : "Watch for a response before moving.";
    setHoleMessage(`${hazard.impactLabel} — ${advice}`, 3.2);
    hole.noiseHazardTutorialSeen = true;
    pushThreatCaption(
      `${hazard.impactLabel}${diverted ? " // JOE INVESTIGATING" : ""}`,
      hazard,
      diverted && !triggeredByBall ? "danger" : "world",
      2.7,
      `noise_hazard_${hazard.id}`,
    );
    return true;
  }

  function updateNoiseHazards(
    dt,
    moving,
    sprinting,
  ) {
    const hole = state.hole;
    if (
      hole.activeNoiseHazard
    ) {
      hole.activeNoiseHazard.timer =
        Math.max(
          0,
          hole.activeNoiseHazard
            .timer - dt,
        );
      if (
        hole.activeNoiseHazard
          .timer <= 0
      ) {
        hole.activeNoiseHazard =
          null;
      }
    }
    if (!moving) {
      return;
    }
    const nearest =
      nearestNoiseHazard();
    if (
      nearest.hazard &&
      nearest.distance <= 17 &&
      nearest.distance >
        nearest.hazard.radius + 1.5
    ) {
      const warningState =
        noiseHazardState(
          nearest.hazard,
        );
      if (
        warningState &&
        !warningState.warned
      ) {
        warningState.warned = true;
        playNoiseHazardProximityCue(
          nearest.hazard,
        );
      }
    }
    const hazard =
      noiseHazardAtPoint(
        state.player,
      );
    if (hazard) {
      triggerNoiseHazard(
        hazard,
        "player_step",
        sprinting,
      );
    }
  }

  function landGolfBall(target, roll = null) {
    if (!roll) {
      const start = {
        x: state.player.x,
        y: state.player.y,
      };
      beginGolfBallLanding({
        start,
        target: { ...target },
        distance:
          worldDistance(start, target),
        power: 0.72,
        shotPlan:
          golfBallShotPlan(
            start,
            target,
            0.72,
          ),
      });
      return;
    }
    const hole = state.hole;
    const drillAttempt =
      roll.drillAttempt;
    const practiceHit =
      roll.practiceHit;
    hole.ballFlight = null;
    hole.ballRoll = null;
    const landedBall = {
      id: hole.nextRecoverableBallId,
      x: target.x,
      y: target.y,
      landedAt: hole.elapsed,
      throwNumber: hole.ballThrowsUsed,
      wet: wetStateAt(target).active,
      practiceHit,
      surface:
        roll.finalSurface.id,
      surfaceLabel:
        roll.finalSurface.terrainLabel,
      rollDistance:
        Number(roll.distance.toFixed(2)),
      outcomeLabel:
        roll.outcomeLabel,
      lureLabel: roll.lureLabel,
      lureMultiplier:
        roll.lureMultiplier,
      impactSurface:
        roll.initialSurface.id,
      surfaceSequence: [
        ...roll.surfaceSequence,
      ],
      impact: { ...roll.impact },
      blockedBy:
        roll.blockedBy?.id ||
        roll.boundary ||
        null,
      shotCraftPreview:
        roll.shotCraftPreviewAtCommit
          ? {
              ...roll.shotCraftPreviewAtCommit,
            }
          : null,
    };
    hole.nextRecoverableBallId += 1;
    hole.recoverableBalls.push(
      landedBall,
    );
    awardShotCraft(
      roll,
      landedBall,
    );
    const landedNoiseHazard =
      noiseHazardAtPoint(
        target,
        2.4,
      );
    const stillInvestigating = hole.joe.mode === "investigate" &&
      hole.distraction?.kind === "golf_ball" && hole.distraction.ballId === landedBall.id && hole.distractionTimer > 0;
    landedBall.soundResponse = roll.soundResponse || null;
    if (drillAttempt) {
      hole.practiceDrill.attempts += 1;
      if (practiceHit) {
        completePracticeDrill(
          landedBall,
        );
        setHoleMessage(
          stillInvestigating
            ? "PRACTICE GONG RANG — Joe is checking the sound. Reclaim the marked ball when the lane clears."
            : "PRACTICE GONG RANG — aim confirmed. Watch for a response before reclaiming the marked ball.",
          4.2,
        );
      } else {
        const correction =
          practiceMissCorrection(
            roll.impact,
            hole.practiceDrill.target,
          );
        hole.practiceDrill.misses += 1;
        hole.practiceDrill.stage =
          "correct_aim";
        hole.practiceDrill.lastCorrection =
          correction.correction;
        hole.practiceDrill.lastMissDistance =
          correction.missDistance;
        const returnedPracticeBall = hole.practiceDrill.misses === 1;
        if (returnedPracticeBall) {
          // One first-lesson retry, never an extra recoverable copy or a farm.
          hole.golfBalls = Math.min(golfBallCapacity(), hole.golfBalls + 1);
          hole.recoverableBalls = hole.recoverableBalls.filter(ball => ball.id !== landedBall.id);
        }
        setHoleMessage(
          `BELL MISSED // ${correction.summary}. ${returnedPracticeBall ? "PRACTICE BALL RETURNED; TRY AGAIN." : "BALL MARKED; RECLAIM OR CONTINUE."}`,
          4.2,
        );
      }
    } else if (!roll.noiseHazardId) {
      setHoleMessage(
        stillInvestigating
          ? "BALL AT REST — Joe is checking the impact. Move while he investigates."
          : hole.joe.mode === "chase"
            ? "BALL AT REST — pursuit continues. Break Joe's sightline."
            : "BALL AT REST — watch for a response. Reclaim it when the lane clears.",
        3.1,
      );
    }
    addWorldEffect(
      "sound",
      target.x,
      target.y,
      0.65,
    );
    addWorldEffect(
      "ball_settle",
      target.x,
      target.y,
      0.9,
    );
    playBallSettleCue(
      roll.finalSurface.id,
      RCQuality.soundPan(state.player,target,lookBackView().angle),
      target,
    );
    pushThreatCaption(
      practiceHit
        ? stillInvestigating ? "STARTER BELL // JOE INVESTIGATING" : "STARTER BELL // AIM CONFIRMED"
        : `${roll.outcomeLabel} // RESTS ON ${roll.finalSurface.terrainLabel}`,
      target,
      "world",
      2.1,
      "ball_impact",
    );
    if (landedNoiseHazard) {
      triggerNoiseHazard(
        landedNoiseHazard,
        "golf_ball",
      );
    }
  }

  function recoverGolfBall(ball) {
    const hole = state.hole;
    if (!ball) {
      return false;
    }
    if (
      hole.golfBalls >=
      golfBallCapacity()
    ) {
      setHoleMessage(
        `POCKETS FULL — carrying ${golfBallCapacity()} balls.`,
        1.7,
      );
      playUiTone(112, 0.08, 0.018);
      return false;
    }
    const danger =
      golfBallDangerState(ball);
    const practiceRecovery =
      ball.practiceHit === true;
    hole.recoverableBalls =
      hole.recoverableBalls.filter(
        (candidate) =>
          candidate.id !== ball.id,
      );
    hole.golfBalls += 1;
    hole.ballsRecovered += 1;
    completeFieldInteraction();
    awardDeliveryBeat(
      practiceRecovery
        ? "TRAINING BALL RECOVERY"
        : danger.dangerous
        ? "PRESSURE RECOVERY"
        : "BALL RECOVERED",
      practiceRecovery
        ? 125
        : danger.dangerous
        ? 140
        : 90,
    );
    hole.noise = Math.max(
      hole.noise,
      danger.dangerous ? 0.32 : 0.18,
    );
    addWorldEffect(
      "ball_recovered",
      ball.x,
      ball.y,
      1.45,
    );
    if (practiceRecovery) {
      hole.practiceDrill.reclaimed =
        true;
      hole.practiceDrill.stage =
        "ball_reclaimed";
      hole.stateBanner =
        "TRAINING LOOP CLOSED // BALL RESTORED";
      hole.stateBannerTimer = 2.4;
      setHoleMessage(
        "BALL RECLAIMED — you can bait Joe, move through the gap, and recover the resource when it is safe.",
        3.8,
      );
    } else if (danger.dangerous) {
      const closeRecovery =
        danger.joeDistance < 32;
      hole.stateBanner = closeRecovery
        ? "BALL RECLAIMED // JOE IS STILL IN THE AREA"
        : "BALL RECLAIMED // JOE REMAINS COMMITTED";
      hole.stateBannerTimer = 2.25;
      setHoleMessage(
        closeRecovery
          ? `BALL RECLAIMED UNDER PRESSURE — Joe is ${Math.round(danger.joeDistance)}m away.`
          : `BALL RECLAIMED DURING INVESTIGATION — ${Math.round(danger.joeDistance)}m buffer.`,
        2.5,
      );
    } else {
      setHoleMessage(
        "BALL RECLAIMED — one distraction restored.",
        2.1,
      );
    }
    playBallRecoveryCue(
      danger.dangerous,
    );
    triggerJoeBark(
      hole.joe.mode,
      "ball_recovery",
    );
    return true;
  }

  function updateGolfBallTactics(dt, movement) {
    const hole = state.hole;
    if (hole.ballAim.active) {
      hole.ballAim.holdSeconds += dt;
      hole.ballAim.power = clamp(
        hole.ballAim.holdSeconds /
          BALL_CHARGE_SECONDS,
        0,
        1,
      );
      hole.ballAim.angle = clamp(
        hole.ballAim.angle +
          movement.x * 1.72 * dt,
        -BALL_MAX_AIM_ANGLE,
        BALL_MAX_AIM_ANGLE,
      );
      hole.ballAim.target = golfBallAimTarget();
      hole.ballAim.preview =
        golfBallShotPlan(
          state.player,
          hole.ballAim.target,
          hole.ballAim.power,
        );
      refreshShotCraftAimPreview();
    }
    if (hole.ballFlight) {
      hole.ballFlight.elapsed += dt;
      if (
        hole.ballFlight.elapsed >=
        hole.ballFlight.duration
      ) {
        const flight =
          hole.ballFlight;
        beginGolfBallLanding(flight);
      }
    }
    if (hole.ballRoll) {
      const roll=hole.ballRoll;
      const before=courseBallRollPosition(roll);
      hole.ballRoll.elapsed += dt;
      const after=courseBallRollPosition(roll);
      if(!roll.flightContact||after.height<.12)checkRollingBallNoise(roll,before,after);
      if (
        hole.ballRoll.elapsed >=
        hole.ballRoll.duration
      ) {
        const roll = hole.ballRoll;
        landGolfBall(
          { ...roll.target },
          roll,
        );
      }
    }
  }

  function coverShredSegmentClear(
    start,
    end,
  ) {
    const distance = worldDistance(
      start,
      end,
    );
    const samples = Math.max(
      1,
      Math.ceil(
        distance /
          COVER_SHRED_ESCAPE_SAMPLE_STEP,
      ),
    );
    for (
      let sampleIndex = 1;
      sampleIndex <= samples;
      sampleIndex += 1
    ) {
      const amount =
        sampleIndex / samples;
      const point = {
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
        )
      ) {
        return false;
      }
    }
    return true;
  }

  function coverShredStepDirection(
    start,
    end,
  ) {
    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    if (
      Math.abs(deltaX) >
      Math.abs(deltaY)
    ) {
      return deltaX < 0
        ? "LEFT"
        : "RIGHT";
    }
    return deltaY < 0
      ? "BACK"
      : "FORWARD";
  }

  /**
   * Finds a short axis-aligned route from the player's current rough pocket
   * into fairway using the same inflated obstacle footprints as movement.
   */
  function coverShredEscapePlan(
    origin = state.player,
  ) {
    if (!playerInRough(origin)) {
      return null;
    }
    const side =
      origin.x < 0 ? -1 : 1;
    const offsetOptions = [
      0,
      8,
      -8,
      16,
      -16,
    ];
    let bestPlan = null;
    for (
      let offsetIndex = 0;
      offsetIndex <
        offsetOptions.length;
      offsetIndex += 1
    ) {
      const offsetY =
        offsetOptions[offsetIndex];
      const goalY = clamp(
        origin.y + offsetY,
        COURSE_MIN_Y + 6,
        COURSE_LENGTH - 6,
      );
      const goalZone =
        courseZoneAt(goalY);
      const goal = {
        x:
          side *
          Math.max(
            0,
            goalZone.fairwayHalfWidth -
              4,
          ),
        y: goalY,
      };
      if (
        playerInRough(goal) ||
        obstacleAtPosition(
          goal.x,
          goal.y,
        )
      ) {
        continue;
      }
      const waypoints =
        Math.abs(offsetY) < 0.1
          ? [goal]
          : [
              {
                x: origin.x,
                y: goalY,
              },
              goal,
            ];
      let segmentStart = origin;
      let routeDistance = 0;
      let routeClear = true;
      const steps = [];
      for (
        let waypointIndex = 0;
        waypointIndex <
          waypoints.length;
        waypointIndex += 1
      ) {
        const waypoint =
          waypoints[waypointIndex];
        if (
          !coverShredSegmentClear(
            segmentStart,
            waypoint,
          )
        ) {
          routeClear = false;
          break;
        }
        routeDistance +=
          worldDistance(
            segmentStart,
            waypoint,
          );
        const direction =
          coverShredStepDirection(
            segmentStart,
            waypoint,
          );
        if (
          steps[steps.length - 1] !==
          direction
        ) {
          steps.push(direction);
        }
        segmentStart = waypoint;
      }
      if (
        !routeClear ||
        routeDistance >
          COVER_SHRED_ESCAPE_MAX_DISTANCE
      ) {
        continue;
      }
      const plan = {
        goal,
        waypoints,
        steps,
        distance: routeDistance,
        routeType:
          waypoints.length === 1
            ? "direct_fairway_crossing"
            : "rough_edge_then_fairway",
      };
      if (
        !bestPlan ||
        plan.distance <
          bestPlan.distance
      ) {
        bestPlan = plan;
      }
    }
    if (!bestPlan) {
      return null;
    }
    const estimatedSeconds =
      COVER_SHRED_ESCAPE_REACTION_SECONDS +
      bestPlan.distance /
        COVER_SHRED_ESCAPE_PLAYER_SPEED;
    const telegraphSeconds = Math.min(
      estimatedSeconds,
      COVER_SHRED_TELEGRAPH_SECONDS,
    );
    const commitSeconds = Math.max(
      0,
      estimatedSeconds -
        COVER_SHRED_TELEGRAPH_SECONDS,
    );
    // Conservative visibility bound for the remembered location. A hidden
    // player's current lighting/concealment must not change this safety gate.
    const movingCrouchVisibilityDistance = 17 * 1.42;
    const requiredJoeDistance =
      Math.max(
        12,
        movingCrouchVisibilityDistance,
      ) +
      COVER_SHRED_ESCAPE_SAFETY_DISTANCE +
      telegraphSeconds *
        COVER_SHRED_TELEGRAPH_SPEED +
      commitSeconds *
        COVER_SHRED_COMMIT_SPEED;
    const joeDistance = worldDistance(
      state.hole.joe,
      origin,
    );
    if (
      joeDistance <
      requiredJoeDistance
    ) {
      return null;
    }
    bestPlan.estimatedSeconds =
      estimatedSeconds;
    bestPlan.joeDistanceAtStart =
      joeDistance;
    bestPlan.requiredJoeDistance =
      requiredJoeDistance;
    bestPlan.visibilityDistance =
      movingCrouchVisibilityDistance;
    bestPlan.separationMargin =
      joeDistance -
      requiredJoeDistance;
    return bestPlan;
  }

  function coverShredEscapePlanTextState(
    plan =
      state.hole?.predatorTactics
        ?.escapePlan,
  ) {
    if (!plan) {
      return null;
    }
    return {
      goal: {
        x: Number(
          plan.goal.x.toFixed(2),
        ),
        y: Number(
          plan.goal.y.toFixed(2),
        ),
      },
      steps: plan.steps.slice(),
      distanceMeters: Number(
        plan.distance.toFixed(2),
      ),
      estimatedSeconds: Number(
        plan.estimatedSeconds.toFixed(
          2,
        ),
      ),
      joeDistanceAtStart: Number(
        plan.joeDistanceAtStart.toFixed(
          2,
        ),
      ),
      requiredJoeDistance: Number(
        plan.requiredJoeDistance.toFixed(
          2,
        ),
      ),
      movingCrouchVisibilityDistance:
        Number(
          plan.visibilityDistance.toFixed(
            2,
          ),
        ),
      separationMargin: Number(
        plan.separationMargin.toFixed(
          2,
        ),
      ),
      routeType: plan.routeType,
      validation:
        "sampled_against_player_collision_footprints",
    };
  }

  return {
    __bind() {
      ({ courseBallRollPosition, firstCourseCoverContact, clamp, lerp, worldDistance, COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, BALL_MIN_RANGE, BALL_MAX_RANGE, BALL_CHARGE_SECONDS, BALL_MAX_AIM_ANGLE, BALL_COLLISION_RADIUS, BALL_ROLL_STEP, BALL_ROLL_MAX_DISTANCE, TEE_PRACTICE_EXIT_Y, COVER_SHRED_ESCAPE_MAX_DISTANCE, COVER_SHRED_ESCAPE_SAMPLE_STEP, COVER_SHRED_ESCAPE_PLAYER_SPEED, COVER_SHRED_ESCAPE_REACTION_SECONDS, COVER_SHRED_ESCAPE_SAFETY_DISTANCE, COVER_SHRED_TELEGRAPH_SECONDS, COVER_SHRED_TELEGRAPH_SPEED, COVER_SHRED_COMMIT_SPEED, COURSE_NOISE_HAZARDS, COURSE_OBSTACLES, golfBallCapacity, golfBallDangerState, freshBallAimState, state, saveCareer, awardDeliveryBeat, shotCraftAimPreview, refreshShotCraftAimPreview, awardShotCraft, cameraYaw, lookBackView, courseZoneAt, playerInRough, addTurfMark, turfStateAt, wetStateAt, sandStateAt, acousticBlockersBetween, acousticMaterialForObstacle, obstacleAtPosition, setHoleMessage, completeFieldInteraction, pushThreatCaption, addWorldEffect, addBallImpactParticles, triggerJoeBark, announceJoeState, DREAD, syncLessonInputDevice, spatialViewEnabled, playUiTone, playThreatCue, playNoiseHazardCue, playNoiseHazardProximityCue, playBallReadyCue, playBallSwingCue, playBallCue, playBallSettleCue, playPracticeBellCue, playBallRecoveryCue, frame } = env);
    },
    practiceDrillActive,
    practiceShotLocked,
    practiceMissCorrection,
    completePracticeDrill,
    updatePracticeDrill,
    golfBallInMotion,
    golfBallTerrainAt,
    golfBallTravelDirection,
    golfBallImpactPlan,
    golfBallRollPlan,
    golfBallShotPlan,
    golfBallAimTarget,
    beginGolfBallAim,
    cancelGolfBallAim,
    commitGolfBallAim,
    beginGolfBallLanding,
    checkRollingBallNoise,
    noiseHazardState,
    noiseHazardAtPoint,
    nearestNoiseHazard,
    nearbyNoiseHazardsForText,
    worldNoiseReception,
    movementSoundReception,
    noiseHazardReception,
    respondToBallImpact,
    triggerNoiseHazard,
    updateNoiseHazards,
    landGolfBall,
    recoverGolfBall,
    updateGolfBallTactics,
    coverShredSegmentClear,
    coverShredStepDirection,
    coverShredEscapePlan,
    coverShredEscapePlanTextState,
  };
}