/* Night Order modular subsystem (minimap.js) — extracted from game.js while preserving 100% deterministic behavior. */
export function createNightOrderMinimap(env) {
  let { clamp, lerp, worldDistance, obstacleFootprintAxes, canvas, COURSE_MAP_X, COURSE_MAP_Y, COURSE_MAP_WIDTH, COURSE_MAP_HEIGHT, miniMapBuffer, miniMapCtx, runtimePerformance, COURSE_MAP_ENABLED, COURSE_LENGTH, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, CROSSWIND_RUN_DISTANCE, MANUAL_CONTROL_HINT_SECONDS, MOWED_MARK_SPACING, JOE_CUT_CLUE_MAX_AGE, COUNTER_ROUTE_DISTANCE, SHED_EXIT, DRAIN_EXIT, NIGHT_ORDER_ACTIONS, SPRINKLER_SOAK_ZONES, BUNKER_SAND_ZONES, FOOTING_HAZARD_ZONES, COURSE_ZONES, COURSE_OBSTACLES, activeKeyPoint, activeSprinklerPoint, nightOrderActionCompleted, nextNightOrderAction, activeFieldActionSignal, activeFieldActionBreakaway, fieldBreakawayMapHoldPresentation, fieldBreakawayMapRefreshKey, activeStatusRequestSpatialConsequence, activeChangeRequest, activeSprintReviews, sprintReviewCleared, golfBallDangerState, state, masterProductOwnerUnlocked, currentCourseEcho, courseEchoPaceLabel, inputCopy, keyboardBindingLabel, lookBackView, clearTouchInputs, turfStateAt, joeCutFreshness, activeFootingNavigationOverride, blindsideLaneState, practiceDrillActive, cancelGolfBallAim, effectiveGuidanceDirection, crosswindDirectionLabel, collisionContactActivelyRefreshed, collisionRecoveryWorldRoutePresentation, compactMapRoutePresentation, gameplayReadability, courseToolPresentation, drawText, fittedTextSize, strokeRect, polygon, frame } = env;
  let coursePlanBuffer=null;
  function mapFootprint(g,x,y,rx,ry){
    const points=[[-1,-.45],[-.65,-.45],[-.65,-.8],[.3,-.8],[.3,-1],[.7,-1],[.7,-.5],[1,-.5],[1,.4],[.6,.4],[.6,.8],[-.25,.8],[-.25,1],[-.7,1],[-.7,.45],[-1,.45]];
    g.beginPath();points.forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](Math.round(x+u*rx),Math.round(y+v*ry)));g.closePath();
  }
  function buildCoursePlan(panel,mapPoint,sx,sy){
    const canvas=document.createElement('canvas');canvas.width=panel.width*2;canvas.height=panel.height*2;
    const g=canvas.getContext('2d');g.scale(2,2);g.translate(-panel.x,-panel.y);
    g.fillStyle='#13271b';g.fillRect(panel.x+13,panel.y+54,panel.width-26,panel.height-68);
    g.save();g.beginPath();g.rect(panel.x+14,panel.y+55,panel.width-28,panel.height-70);g.clip();
    // Fixed survey grid and engraved turf marks are built once, never per frame.
    g.fillStyle='#243425';for(let y=panel.y+60;y<panel.y+panel.height;y+=12)for(let x=panel.x+18;x<panel.x+panel.width;x+=12)g.fillRect(x,y,1,1);
    g.strokeStyle='#566044';g.lineWidth=.5;
    for(const zone of COURSE_ZONES.slice(1)){const y=Math.round(mapPoint(0,zone.start).y)+.5;g.beginPath();g.moveTo(panel.x+14,y);g.lineTo(panel.x+panel.width-14,y);g.stroke();}
    g.fillStyle='#35452c';g.beginPath();
    [[.43,panel.y+panel.height-14],[.57,panel.y+panel.height-14],[.69,panel.y+62],[.31,panel.y+62]].forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](Math.round(panel.x+panel.width*x),y));g.closePath();g.fill();
    for(const [zones,fill,edge]of [[BUNKER_SAND_ZONES,'#746342','#aa9262'],[FOOTING_HAZARD_ZONES,'#41402b','#857451']])for(const z of zones){const p=mapPoint(z.x,z.y);mapFootprint(g,p.x,p.y,Math.max(3,z.radiusX*sx),Math.max(2,z.radiusY*sy));g.fillStyle=fill;g.fill();g.strokeStyle=edge;g.lineWidth=.7;g.stroke();}
    for(const o of COURSE_OBSTACLES){if(!o.blocks)continue;const p=mapPoint(o.x,o.y),f=obstacleFootprintAxes(o,PLAYER_COLLISION_RADIUS);mapFootprint(g,p.x,p.y,Math.max(2.5,f.x/.72*sx),Math.max(1.8,f.y*sy));g.fillStyle=o.draw===false?'#30442c':'#172c20';g.fill();g.strokeStyle='#718164';g.lineWidth=.7;g.stroke();g.fillStyle='#879173';g.fillRect(Math.round(p.x)-1,Math.round(p.y)-1,2,1);}
    const left=mapPoint(-COURSE_MAX_X,0),right=mapPoint(COURSE_MAX_X,COURSE_LENGTH);g.strokeStyle='#98a078';g.lineWidth=.7;g.setLineDash([3,3]);g.strokeRect(left.x,right.y,right.x-left.x,left.y-right.y);g.setLineDash([]);
    g.restore();g.strokeStyle='#8d8058';g.lineWidth=1;g.strokeRect(panel.x+13.5,panel.y+54.5,panel.width-27,panel.height-69);
    return canvas;
  }

  function renderCourseMiniMap() {
    const collisionRecoveryRoute =
      collisionRecoveryWorldRoutePresentation();
    const panel = {
      x: COURSE_MAP_X,
      y: COURSE_MAP_Y,
      width: COURSE_MAP_WIDTH,
      height: COURSE_MAP_HEIGHT,
    };
    const courseEcho =
      currentCourseEcho();
    const fieldActionSignal =
      activeFieldActionSignal();
    const fieldBreakaway =
      activeFieldActionBreakaway();
    const fieldBreakawayMapHold =
      fieldBreakawayMapHoldPresentation(
        fieldBreakaway,
      );
    const statusSpatialConsequence =
      activeStatusRequestSpatialConsequence();
    const joeVisible =
      state.hole.joe.mode === "chase" ||
      worldDistance(
        state.hole.joe,
        state.player,
      ) < 42;
    const lastJoeSignalVisible =
      !joeVisible &&
      state.hole.lastKnownJoe &&
      state.hole.lastKnownJoeTimer > 0;
    const guide =
      state.hole.navigationGuide;
    const footingOverride =
      activeFootingNavigationOverride();
    const mapTop = panel.y + 62;
    const mapBottom = panel.y + panel.height - 18;
    const mapPoint = (worldX, worldY) => ({
      x: panel.x + panel.width * 0.5 + worldX / 224 * (panel.width - 28),
      y: mapBottom - worldY / COURSE_LENGTH * (mapBottom - mapTop),
    });
    const playerPoint = mapPoint(state.player.x, state.player.y);
    const key = activeKeyPoint();
    const sprinkler = activeSprinklerPoint();
    const changeRequest =
      activeChangeRequest();
    const reviews =
      activeSprintReviews();
    const keyPoint = mapPoint(key.x, key.y);
    const sprinklerPoint = mapPoint(
      sprinkler.x,
      sprinkler.y,
    );
    const changeRequestPoint =
      mapPoint(
        changeRequest.x,
        changeRequest.y,
      );
    const shedPoint = mapPoint(SHED_EXIT.x, SHED_EXIT.y);
    const drainPoint = mapPoint(DRAIN_EXIT.x, DRAIN_EXIT.y);

    env.ctx.fillStyle = "rgba(2,8,5,0.86)";
    env.ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
    strokeRect(panel.x, panel.y, panel.width, panel.height, "#566a45", 2);
    drawText("COURSE MAP", panel.x + 14, panel.y + 23, 13, "#dce4ce", "left", true);
    const headerStatus =
      statusSpatialConsequence
        ? {
            text:
              statusSpatialConsequence
                .mapLabel,
            color:
              statusSpatialConsequence
                .color,
          }
        : fieldActionSignal
        ? {
            text:
              fieldActionSignal.mapLabel,
            color:
              fieldActionSignal.color,
          }
        : lastJoeSignalVisible
          ? {
              text: "JOE LAST SIGNAL",
              color: "#b98655",
            }
          : courseEcho
            ? {
                text:
                  courseEchoPaceLabel(
                    courseEcho,
                  ).replace(
                    "ECHO  ",
                    "",
                  ),
                color: courseEcho.ahead
                  ? "#91dfcc"
                  : "#d8b875",
              }
            : null;
    if (headerStatus) {
      drawText(
        headerStatus.text,
        panel.x + panel.width - 14,
        panel.y + 23,
        fittedTextSize(
          headerStatus.text,
          9,
          panel.width - 108,
          7,
          true,
        ),
        headerStatus.color,
        "right",
        true,
      );
    }
    if (
      collisionRecoveryRoute.active ||
      footingOverride ||
      (
        guide &&
        guide.target
      )
    ) {
      const routeColor =
        collisionRecoveryRoute.active
          ? collisionRecoveryRoute.color
          : footingOverride?.color ||
            guide.targetColor;
      drawText(
        fieldBreakawayMapHold.visible &&
          !collisionRecoveryRoute.active &&
          !footingOverride
          ? fieldBreakawayMapHold.leftText
          : collisionRecoveryRoute.active
          ? collisionRecoveryRoute.instruction
          : footingOverride?.instruction ||
            effectiveGuidanceDirection(),
        panel.x + 14,
        panel.y + 43,
        9,
        routeColor,
        "left",
        true,
      );
      drawText(
        fieldBreakawayMapHold.visible &&
          !collisionRecoveryRoute.active &&
          !footingOverride
          ? fieldBreakawayMapHold.rightText
          : collisionRecoveryRoute.active
          ? `${collisionRecoveryRoute.targetLabel} ${Math.ceil(collisionRecoveryRoute.remainingDistance)}m`
          : footingOverride
            ? `${footingOverride.targetLabel} ${Math.ceil(footingOverride.distanceToClear)}m`
            : `${guide.targetLabel} ${Math.ceil(guide.distance)}m`,
        panel.x +
          panel.width -
          14,
        panel.y + 43,
        9,
        fieldBreakawayMapHold.visible &&
          !collisionRecoveryRoute.active &&
          !footingOverride
          ? fieldBreakawayMapHold.color
          : "#e8eadc",
        "right",
        true,
      );
    }

    const mapScaleX =
      (panel.width - 28) / 224;
    const mapScaleY =
      (mapBottom - mapTop) /
      COURSE_LENGTH;
    if (!coursePlanBuffer) coursePlanBuffer = buildCoursePlan(panel,mapPoint,mapScaleX,mapScaleY);
    env.ctx.drawImage(coursePlanBuffer,panel.x,panel.y,panel.width,panel.height);
    const drawMapInteractionRange = (
      target,
      color,
      available,
    ) => {
      if (!available) {
        return;
      }
      const point = mapPoint(
        target.x,
        target.y,
      );
      const inReach =
        worldDistance(
          state.player,
          target,
        ) < target.radius;
      env.ctx.strokeStyle = color;
      env.ctx.globalAlpha = inReach
        ? 0.95
        : 0.4;
      env.ctx.lineWidth = inReach
        ? 2
        : 1;
      env.ctx.setLineDash(
        inReach ? [] : [3, 3],
      );
      env.ctx.beginPath();
      env.ctx.ellipse(
        point.x,
        point.y,
        Math.max(
          3,
          target.radius *
            mapScaleX,
        ),
        Math.max(
          2,
          target.radius *
            mapScaleY,
        ),
        0,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.setLineDash([]);
      env.ctx.globalAlpha = 1;
    };
    for(const zone of [state.hole.environment?.sand&&state.hole.environment.sandZone,state.hole.environment?.footingHazard&&state.hole.environment.footingHazardZone]){
      if(!zone)continue;const point=mapPoint(zone.x,zone.y);
      mapFootprint(env.ctx,point.x,point.y,Math.max(3,zone.radiusX*mapScaleX),Math.max(2,zone.radiusY*mapScaleY));
      env.ctx.strokeStyle='#e5bd72';env.ctx.lineWidth=1.5;env.ctx.stroke();
    }
    if (collisionRecoveryRoute.active) {
      const localTarget = mapPoint(
        collisionRecoveryRoute
          .worldTarget.x,
        collisionRecoveryRoute
          .worldTarget.y,
      );
      env.ctx.save();
      env.ctx.strokeStyle =
        collisionRecoveryRoute.color;
      env.ctx.lineWidth = 2.25;
      env.ctx.setLineDash([4, 3]);
      env.ctx.beginPath();
      env.ctx.moveTo(
        playerPoint.x,
        playerPoint.y,
      );
      env.ctx.lineTo(
        localTarget.x,
        localTarget.y,
      );
      env.ctx.stroke();
      env.ctx.setLineDash([]);
      env.ctx.translate(
        localTarget.x,
        localTarget.y,
      );
      env.ctx.rotate(Math.PI * 0.25);
      env.ctx.fillStyle =
        "rgba(239,139,84,0.38)";
      env.ctx.fillRect(-5, -5, 10, 10);
      env.ctx.strokeStyle =
        collisionRecoveryRoute.color;
      env.ctx.lineWidth = 1.5;
      env.ctx.strokeRect(-5, -5, 10, 10);
      env.ctx.restore();
    }
    else if (footingOverride) {
      const localRoute = [
        {
          x: state.player.x,
          y: state.player.y,
        },
        ...footingOverride.route.slice(1),
      ].map((point) =>
        mapPoint(point.x, point.y),
      );
      env.ctx.save();
      env.ctx.strokeStyle =
        footingOverride.color;
      env.ctx.lineWidth = 2;
      env.ctx.setLineDash([4, 3]);
      env.ctx.beginPath();
      env.ctx.moveTo(
        localRoute[0].x,
        localRoute[0].y,
      );
      for (
        let index = 1;
        index < localRoute.length;
        index += 1
      ) {
        env.ctx.lineTo(
          localRoute[index].x,
          localRoute[index].y,
        );
      }
      env.ctx.stroke();
      env.ctx.setLineDash([]);
      const exitPoint =
        localRoute[
          localRoute.length - 1
        ];
      env.ctx.translate(
        exitPoint.x,
        exitPoint.y,
      );
      env.ctx.rotate(Math.PI * 0.25);
      env.ctx.fillStyle =
        "rgba(236,125,72,0.38)";
      env.ctx.fillRect(-5, -5, 10, 10);
      env.ctx.strokeStyle =
        footingOverride.color;
      env.ctx.lineWidth = 1.5;
      env.ctx.strokeRect(-5, -5, 10, 10);
      env.ctx.restore();
    }
    if (state.hole.sprinklerSoakTimer > 0) {
      const wetAlpha = clamp(
        state.hole.sprinklerSoakTimer / 3.5,
        0,
        1,
      );
      env.ctx.fillStyle =
        `rgba(55,137,132,${0.34 * wetAlpha})`;
      env.ctx.strokeStyle =
        `rgba(137,216,203,${0.72 * wetAlpha})`;
      env.ctx.lineWidth = 1.5;
      for (
        let index = 0;
        index < SPRINKLER_SOAK_ZONES.length;
        index += 1
      ) {
        const zone = SPRINKLER_SOAK_ZONES[index];
        const zonePoint = mapPoint(
          zone.x,
          zone.y,
        );
        const radiusX =
          zone.radius /
          0.72 /
          224 *
          (panel.width - 28);
        const radiusY =
          zone.radius /
          COURSE_LENGTH *
          (mapBottom - mapTop);
        env.ctx.beginPath();
        env.ctx.ellipse(
          zonePoint.x,
          zonePoint.y,
          radiusX,
          radiusY,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
        env.ctx.stroke();
      }
      drawText(
        `WATER ${Math.ceil(state.hole.sprinklerSoakTimer)}s`,
        panel.x + panel.width - 14,
        mapTop + 13,
        10,
        "#8fd4ca",
        "right",
        true,
      );
    }
    for (let index = 0; index < COURSE_OBSTACLES.length; index += 1) {
      const obstacle =
        COURSE_OBSTACLES[index];
      if (!obstacle.blocks) {
        continue;
      }
      const obstaclePoint = mapPoint(
        obstacle.x,
        obstacle.y,
      );
      const blocked =
        collisionContactActivelyRefreshed() &&
        state.hole.blockedObstacle ===
          obstacle.id;
      if(!blocked)continue;
      env.ctx.fillStyle = blocked
        ? "rgba(180,65,29,0.68)"
        : obstacle.draw === false
          ? "rgba(58,78,46,0.3)"
          : "rgba(11,21,13,0.48)";
      env.ctx.strokeStyle = blocked
        ? "#f28b53"
        : obstacle.draw === false
          ? "#89976c"
          : "#526346";
      env.ctx.lineWidth = blocked
        ? 2
        : 1;
      const footprint =
        obstacleFootprintAxes(
          obstacle,
          PLAYER_COLLISION_RADIUS,
        );
      mapFootprint(env.ctx,obstaclePoint.x,obstaclePoint.y,Math.max(2.5,footprint.x/.72*mapScaleX),Math.max(1.8,footprint.y*mapScaleY));
      env.ctx.fill();
      env.ctx.stroke();
    }
    const blindsideLane =
      blindsideLaneState();
    if (blindsideLane) {
      for (
        let index =
          blindsideLane.options.length -
          1;
        index >= 0;
        index -= 1
      ) {
        const option =
          blindsideLane.options[index];
        const optionPoint =
          mapPoint(
            option.x,
            option.y,
          );
        const primary = index === 0;
        env.ctx.globalAlpha =
          blindsideLane.active
            ? primary
              ? 0.95
              : 0.62
            : primary
              ? 0.75
              : 0.42;
        env.ctx.strokeStyle =
          "#75cda9";
        env.ctx.lineWidth = primary
          ? 1.8
          : 1;
        env.ctx.setLineDash(
          primary ? [3, 3] : [2, 4],
        );
        env.ctx.beginPath();
        env.ctx.moveTo(
          playerPoint.x,
          playerPoint.y,
        );
        env.ctx.lineTo(
          optionPoint.x,
          optionPoint.y,
        );
        env.ctx.stroke();
        env.ctx.setLineDash([]);
        const size = primary
          ? 5
          : 3.5;
        env.ctx.fillStyle =
          option.requiresCrouch
            ? primary
              ? "#9ace78"
              : "#668f58"
            : primary
              ? "#8ce0bd"
              : "#568f78";
        polygon([
          [
            optionPoint.x,
            optionPoint.y -
              size,
          ],
          [
            optionPoint.x +
              size,
            optionPoint.y,
          ],
          [
            optionPoint.x,
            optionPoint.y +
              size,
          ],
          [
            optionPoint.x -
              size,
            optionPoint.y,
          ],
        ]);
        if (option.requiresCrouch) {
          env.ctx.strokeStyle =
            "#9ace78";
          env.ctx.lineWidth = primary
            ? 1.5
            : 1;
          env.ctx.beginPath();
          env.ctx.arc(
            optionPoint.x,
            optionPoint.y,
            size + 2.5,
            Math.PI,
            Math.PI * 2,
          );
          env.ctx.stroke();
        }
      }
      env.ctx.globalAlpha = 1;
    }
    const cadenceForecast =
      state.hole.cadenceRead
        ?.forecast;
    if (cadenceForecast) {
      const fade = clamp(
        cadenceForecast.timer / 0.5,
        0,
        1,
      );
      env.ctx.save();
      env.ctx.globalAlpha = fade;
      env.ctx.strokeStyle =
        "#79d7b5";
      env.ctx.lineWidth = 1.6;
      env.ctx.setLineDash([3, 3]);
      env.ctx.beginPath();
      for (
        let index = 0;
        index <
          cadenceForecast.path.length;
        index += 1
      ) {
        const point = mapPoint(
          cadenceForecast.path[index]
            .x,
          cadenceForecast.path[index]
            .y,
        );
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
      const targetPoint = mapPoint(
        cadenceForecast.target.x,
        cadenceForecast.target.y,
      );
      env.ctx.fillStyle =
        "#8de2c1";
      polygon([
        [
          targetPoint.x,
          targetPoint.y - 5,
        ],
        [
          targetPoint.x + 5,
          targetPoint.y,
        ],
        [
          targetPoint.x,
          targetPoint.y + 5,
        ],
        [
          targetPoint.x - 5,
          targetPoint.y,
        ],
      ]);
      env.ctx.strokeStyle =
        "#d0f1e2";
      env.ctx.lineWidth = 1;
      env.ctx.beginPath();
      env.ctx.arc(
        targetPoint.x,
        targetPoint.y,
        7,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.restore();
    }
    let latestCut = null;
    env.ctx.save();
    env.ctx.lineCap = "round";
    for (
      let index = 0;
      index < state.hole.turfMarks.length;
      index += 1
    ) {
      const mark = state.hole.turfMarks[index];
      if (mark.kind !== "mowed") {
        continue;
      }
      const cutLength =
        mark.length ||
        MOWED_MARK_SPACING;
      const directionX =
        Math.cos(mark.heading) *
        cutLength * 0.5;
      const directionY =
        Math.sin(mark.heading) *
        cutLength * 0.5;
      const cutStart = mapPoint(
        mark.x - directionX,
        mark.y - directionY,
      );
      const cutEnd = mapPoint(
        mark.x + directionX,
        mark.y + directionY,
      );
      const freshness =
        joeCutFreshness(mark);
      env.ctx.strokeStyle =
        freshness === "fresh"
          ? "rgba(205,224,128,0.86)"
          : freshness === "warm"
            ? "rgba(174,164,82,0.66)"
            : "rgba(106,112,67,0.44)";
      env.ctx.lineWidth =
        freshness === "fresh"
          ? 2.1
          : 1.35;
      env.ctx.beginPath();
      env.ctx.moveTo(
        cutStart.x,
        cutStart.y,
      );
      env.ctx.lineTo(
        cutEnd.x,
        cutEnd.y,
      );
      env.ctx.stroke();
      if (
        !latestCut ||
        mark.id > latestCut.id
      ) {
        latestCut = mark;
      }
    }
    if (
      latestCut &&
      latestCut.age <=
        JOE_CUT_CLUE_MAX_AGE
    ) {
      const tip = mapPoint(
        latestCut.x +
          Math.cos(
            latestCut.heading,
          ) * 4,
        latestCut.y +
          Math.sin(
            latestCut.heading,
          ) * 4,
      );
      const tail = mapPoint(
        latestCut.x,
        latestCut.y,
      );
      const angle = Math.atan2(
        tip.y - tail.y,
        tip.x - tail.x,
      );
      env.ctx.translate(tip.x, tip.y);
      env.ctx.rotate(angle);
      env.ctx.fillStyle =
        "rgba(225,235,145,0.9)";
      polygon([
        [4, 0],
        [-3, -3],
        [-3, 3],
      ]);
    }
    env.ctx.restore();
    const focusCut =
      (
        state.hole.focus
          ? turfStateAt(
              state.player,
            ).recentJoeCut
          : null
      ) ||
      (
        state.hole
            .cutTraceMemory?.timer >
          0
          ? state.hole
              .cutTraceMemory
          : null
      );
    if (focusCut) {
      const cutPoint =
        mapPoint(
          focusCut.x,
          focusCut.y,
        );
      const freshness =
        joeCutFreshness(
          focusCut,
        );
      const cutColor =
        freshness === "fresh"
          ? "#cde080"
          : freshness === "warm"
            ? "#c9ae5f"
            : "#928d5b";
      const headingX =
        Math.cos(
          focusCut.heading,
        );
      const headingY =
        -Math.sin(
          focusCut.heading,
        );
      env.ctx.strokeStyle =
        cutColor;
      env.ctx.lineWidth = 1.5;
      env.ctx.beginPath();
      env.ctx.arc(
        cutPoint.x,
        cutPoint.y,
        6,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.beginPath();
      env.ctx.moveTo(
        cutPoint.x -
          headingX * 7,
        cutPoint.y -
          headingY * 7,
      );
      env.ctx.lineTo(
        cutPoint.x +
          headingX * 9,
        cutPoint.y +
          headingY * 9,
      );
      env.ctx.stroke();
      env.ctx.fillStyle =
        cutColor;
      env.ctx.beginPath();
      env.ctx.arc(
        cutPoint.x +
          headingX * 9,
        cutPoint.y +
          headingY * 9,
        2.2,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      if (
        !state.hole.focus &&
        state.hole
          .cutTraceMemory
      ) {
        const memory =
          state.hole
            .cutTraceMemory;
        const progress =
          clamp(
            memory.counterDistance /
              COUNTER_ROUTE_DISTANCE,
            0,
            1,
          );
        env.ctx.strokeStyle =
          "#e4b75c";
        env.ctx.lineWidth = 1.5;
        env.ctx.beginPath();
        env.ctx.moveTo(
          cutPoint.x,
          cutPoint.y,
        );
        env.ctx.lineTo(
          cutPoint.x -
            headingX *
              (
                7 +
                progress * 5
              ),
          cutPoint.y -
            headingY *
              (
                7 +
                progress * 5
              ),
        );
        env.ctx.stroke();
        env.ctx.beginPath();
        env.ctx.arc(
          cutPoint.x,
          cutPoint.y,
          8,
          -Math.PI * 0.5,
          -Math.PI * 0.5 +
            Math.PI *
              2 *
              progress,
        );
        env.ctx.stroke();
      }
    }
    if (courseEcho) {
      const echoSamples =
        courseEcho.record.ghostPath.filter(
          (sample) =>
            sample.t <=
            state.hole.elapsed,
        );
      if (echoSamples.length > 1) {
        env.ctx.strokeStyle =
          masterProductOwnerUnlocked()
            ? "rgba(225,190,91,0.82)"
          : courseEcho.ahead
            ? "rgba(121,214,191,0.72)"
            : "rgba(216,170,98,0.72)";
        env.ctx.lineWidth = 1.5;
        env.ctx.setLineDash([3, 3]);
        env.ctx.beginPath();
        for (
          let index = 0;
          index < echoSamples.length;
          index += 1
        ) {
          const point = mapPoint(
            echoSamples[index].x,
            echoSamples[index].y,
          );
          if (index === 0) {
            env.ctx.moveTo(point.x, point.y);
          } else {
            env.ctx.lineTo(point.x, point.y);
          }
        }
        env.ctx.stroke();
        env.ctx.setLineDash([]);
      }
      const echoPoint = mapPoint(
        courseEcho.position.x,
        courseEcho.position.y,
      );
      env.ctx.fillStyle =
        masterProductOwnerUnlocked()
          ? "#e4c25f"
        : courseEcho.ahead
          ? "#85dec7"
          : "#dfb368";
      env.ctx.beginPath();
      env.ctx.arc(
        echoPoint.x,
        echoPoint.y,
        4,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      env.ctx.strokeStyle = "#e8f1df";
      env.ctx.lineWidth = 1;
      env.ctx.stroke();
    }
    drawMapInteractionRange(
      SHED_EXIT,
      "#d0a95b",
      true,
    );
    drawMapInteractionRange(
      DRAIN_EXIT,
      "#74c9ac",
      true,
    );
    drawMapInteractionRange(
      key,
      "#f0bd4f",
      !state.hole.keyCollected,
    );
    drawMapInteractionRange(
      sprinkler,
      "#6fc0bb",
      !state.hole.sprinklerUsed,
    );
    drawMapInteractionRange(
      changeRequest,
      "#e37842",
      !state.hole.changeRequestCollected &&
        !state.hole.appealUsed,
    );
    const requiredAction =
      nextNightOrderAction();
    for (
      let index = 0;
      index < NIGHT_ORDER_ACTIONS.length;
      index += 1
    ) {
      const action =
        NIGHT_ORDER_ACTIONS[index];
      const completed =
        nightOrderActionCompleted(
          action,
        );
      const actionPoint = mapPoint(
        action.x,
        action.y,
      );
      drawMapInteractionRange(
        action,
        action.color,
        !completed,
      );
      env.ctx.fillStyle = completed
        ? "#66806b"
        : action.color;
      const size =
        requiredAction?.id === action.id
          ? 5
          : 3.8;
      polygon([
        [
          actionPoint.x,
          actionPoint.y - size,
        ],
        [
          actionPoint.x + size,
          actionPoint.y,
        ],
        [
          actionPoint.x,
          actionPoint.y + size,
        ],
        [
          actionPoint.x - size,
          actionPoint.y,
        ],
      ]);
      if (requiredAction?.id === action.id) {
        env.ctx.strokeStyle =
          "#eff0d5";
        env.ctx.lineWidth = 1;
        env.ctx.beginPath();
        env.ctx.arc(
          actionPoint.x,
          actionPoint.y,
          7,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
      }
    }
    for (
      let index = 0;
      index < reviews.length;
      index += 1
    ) {
      const review =
        reviews[index];
      const cleared =
        sprintReviewCleared(
          review,
        );
      const reviewPoint =
        mapPoint(
          review.x,
          review.y,
        );
      drawMapInteractionRange(
        review,
        "#e1b04c",
        !cleared,
      );
      env.ctx.fillStyle =
        cleared
          ? "#6d8565"
          : "#e1b04c";
      env.ctx.beginPath();
      env.ctx.arc(
        reviewPoint.x,
        reviewPoint.y,
        cleared ? 3 : 4,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      if (!cleared) {
        env.ctx.strokeStyle =
          "#f3da83";
        env.ctx.lineWidth = 1;
        env.ctx.stroke();
      }
    }
    env.ctx.fillStyle = "#d0a95b";
    env.ctx.fillRect(shedPoint.x - 6, shedPoint.y - 5, 12, 10);
    env.ctx.strokeStyle = state.hole.drainUnlocked ? "#74c9ac" : "#687268";
    env.ctx.lineWidth = 2;
    env.ctx.beginPath();
    env.ctx.arc(drainPoint.x, drainPoint.y, 5, 0, Math.PI * 2);
    if (state.hole.drainUnlocked) {
      env.ctx.fillStyle = "#4a947c";
      env.ctx.fill();
    }
    env.ctx.stroke();
    if (!state.hole.keyCollected) {
      env.ctx.fillStyle = "#f0bd4f";
      env.ctx.fillRect(keyPoint.x - 4, keyPoint.y - 4, 8, 8);
    }
    if (!state.hole.sprinklerUsed) {
      env.ctx.strokeStyle = "#6fc0bb";
      env.ctx.lineWidth = 2;
      env.ctx.beginPath();
      env.ctx.arc(sprinklerPoint.x, sprinklerPoint.y, 5, 0, Math.PI * 2);
      env.ctx.stroke();
    }
    if (
      !state.hole.changeRequestCollected &&
      !state.hole.appealUsed
    ) {
      env.ctx.fillStyle = "#d96532";
      polygon([
        [
          changeRequestPoint.x,
          changeRequestPoint.y - 5,
        ],
        [
          changeRequestPoint.x + 5,
          changeRequestPoint.y,
        ],
        [
          changeRequestPoint.x,
          changeRequestPoint.y + 5,
        ],
        [
          changeRequestPoint.x - 5,
          changeRequestPoint.y,
        ],
      ]);
      env.ctx.strokeStyle = "#f1b16e";
      env.ctx.lineWidth = 1;
      env.ctx.strokeRect(
        changeRequestPoint.x - 4,
        changeRequestPoint.y - 4,
        8,
        8,
      );
    }
    if (state.hole.appealDocument) {
      const appealPoint = mapPoint(
        state.hole.appealDocument.x,
        state.hole.appealDocument.y,
      );
      env.ctx.strokeStyle =
        state.hole.appealReviewTimer > 0
          ? "#f0a05a"
          : "#8f6851";
      env.ctx.lineWidth =
        state.hole.appealReviewTimer > 0
          ? 2
          : 1;
      env.ctx.strokeRect(
        appealPoint.x - 4,
        appealPoint.y - 3,
        8,
        6,
      );
      if (
        state.hole.appealReviewTimer > 0
      ) {
        env.ctx.beginPath();
        env.ctx.arc(
          appealPoint.x,
          appealPoint.y,
          7,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
      }
    }
    for (
      let index = 0;
      index <
      state.hole.recoverableBalls.length;
      index += 1
    ) {
      const ball =
        state.hole.recoverableBalls[index];
      const ballPoint = mapPoint(
        ball.x,
        ball.y,
      );
      const danger =
        golfBallDangerState(ball);
      env.ctx.fillStyle = ball.wet
        ? "#b7e0d5"
        : ball.surface === "bunker" ||
            ball.surface ===
              "soaked_bunker"
          ? "#dfc989"
          : ball.surface === "rough"
            ? "#a8be7b"
            : ball.surface === "mowed"
              ? "#cbd99b"
              : "#eee6c7";
      env.ctx.beginPath();
      env.ctx.arc(
        ballPoint.x,
        ballPoint.y,
        danger.dangerous ? 3.2 : 2.5,
        0,
        Math.PI * 2,
      );
      env.ctx.fill();
      if (danger.dangerous) {
        env.ctx.strokeStyle =
          "rgba(222,132,62,0.8)";
        env.ctx.lineWidth = 1;
        env.ctx.beginPath();
        env.ctx.arc(
          ballPoint.x,
          ballPoint.y,
          5.5,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
      }
    }
    if (state.hole.focus) {
      for (
        let index = 0;
        index < state.hole.turfMarks.length;
        index += 1
      ) {
        const mark = state.hole.turfMarks[index];
        if (
          mark.kind !== "track" &&
          mark.kind !== "divot"
        ) {
          continue;
        }
        const turfPoint = mapPoint(mark.x, mark.y);
        env.ctx.fillStyle =
          mark.kind === "divot"
            ? "#bd8b3d"
            : mark.discovered
              ? "#d66137"
              : "rgba(205,184,91,0.72)";
        env.ctx.fillRect(
          turfPoint.x - 1.5,
          turfPoint.y - 1.5,
          3,
          3,
        );
      }
    }
    if (practiceDrillActive()) {
      const practicePoint = mapPoint(
        state.hole.practiceDrill
          .target.x,
        state.hole.practiceDrill
          .target.y,
      );
      const practicePulse =
        state.reducedMotion
          ? 4
          : 4 +
            Math.sin(state.time * 5) *
              0.8;
      env.ctx.strokeStyle = "#e8b451";
      env.ctx.lineWidth = 1.5;
      env.ctx.beginPath();
      env.ctx.arc(
        practicePoint.x,
        practicePoint.y,
        practicePulse,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      env.ctx.fillStyle = "#f2cc6b";
      env.ctx.fillRect(
        practicePoint.x - 1.5,
        practicePoint.y - 1.5,
        3,
        3,
      );
    }
    const shotPreview =
      state.hole.ballAim.preview ||
      state.hole.ballFlight?.shotPlan ||
      state.hole.ballRoll ||
      null;
    const shotImpact =
      shotPreview?.impact ||
      state.hole.ballAim.target ||
      state.hole.ballFlight?.target ||
      null;
    const shotTarget =
      shotPreview?.target ||
      state.hole.ballAim.target ||
      state.hole.ballFlight?.target ||
      (
        statusSpatialConsequence
          ? {
              ...statusSpatialConsequence
                .target,
              kind:
                statusSpatialConsequence
                  .kind,
            }
          : state.hole
                .distractionTimer > 0
            ? state.hole.distraction
            : null
      );
    if (shotTarget) {
      const shotPoint = mapPoint(
        shotTarget.x,
        shotTarget.y,
      );
      const aiming =
        state.hole.ballAim.active;
      const inFlight =
        Boolean(state.hole.ballFlight);
      const rolling =
        Boolean(state.hole.ballRoll);
      const inMotion =
        inFlight || rolling;
      const statusSignal =
        shotTarget.kind === "status_ack" ||
        shotTarget.kind ===
          "status_escalation";
      const fieldActionMapSignal =
        shotTarget.kind ===
          "field_action" &&
        fieldActionSignal;
      env.ctx.strokeStyle = statusSignal
        ? shotTarget.kind ===
          "status_escalation"
          ? "#df6242"
          : "#76c1a4"
        : fieldActionMapSignal
          ? fieldActionSignal.color
          : aiming
            ? "#f0cf65"
            : inMotion
              ? "#eee7c9"
              : "#c9863f";
      env.ctx.lineWidth = aiming ? 2 : 1.5;
      if (
        statusSignal &&
        statusSpatialConsequence
      ) {
        const radiusX = Math.max(
          4,
          statusSpatialConsequence
            .radiusMeters /
            224 *
            (panel.width - 28),
        );
        const radiusY = Math.max(
          2.5,
          statusSpatialConsequence
            .radiusMeters /
            COURSE_LENGTH *
            (mapBottom - mapTop),
        );
        env.ctx.save();
        env.ctx.fillStyle =
          statusSpatialConsequence
              .outcome ===
            "escalated"
            ? "rgba(223,98,66,0.12)"
            : "rgba(118,193,164,0.1)";
        env.ctx.beginPath();
        env.ctx.ellipse(
          shotPoint.x,
          shotPoint.y,
          radiusX,
          radiusY,
          0,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
        env.ctx.setLineDash(
          statusSpatialConsequence
              .outcome ===
            "escalated"
            ? []
            : [3, 3],
        );
        env.ctx.strokeStyle =
          statusSpatialConsequence
            .color;
        env.ctx.lineWidth =
          statusSpatialConsequence
              .outcome ===
            "escalated"
            ? 2
            : 1.4;
        env.ctx.stroke();
        env.ctx.restore();
      }
      env.ctx.setLineDash(
        aiming ? [4, 4] : [2, 4],
      );
      env.ctx.beginPath();
      env.ctx.moveTo(
        playerPoint.x,
        playerPoint.y,
      );
      env.ctx.lineTo(
        shotImpact
          ? mapPoint(
              shotImpact.x,
              shotImpact.y,
            ).x
          : shotPoint.x,
        shotImpact
          ? mapPoint(
              shotImpact.x,
              shotImpact.y,
            ).y
          : shotPoint.y,
      );
      env.ctx.stroke();
      if (
        shotImpact &&
        worldDistance(
          shotImpact,
          shotTarget,
        ) > 0.25
      ) {
        const impactPoint = mapPoint(
          shotImpact.x,
          shotImpact.y,
        );
        env.ctx.strokeStyle =
          shotPreview?.finalSurface?.color ||
          "#b9c98a";
        env.ctx.setLineDash([2, 3]);
        env.ctx.beginPath();
        env.ctx.moveTo(
          impactPoint.x,
          impactPoint.y,
        );
        env.ctx.lineTo(
          shotPoint.x,
          shotPoint.y,
        );
        env.ctx.stroke();
        env.ctx.beginPath();
        env.ctx.arc(
          impactPoint.x,
          impactPoint.y,
          2.4,
          0,
          Math.PI * 2,
        );
        env.ctx.stroke();
      }
      env.ctx.setLineDash([]);
      const shotPulse =
        5 +
        (state.reducedMotion
          ? 0
          : Math.sin(state.time * 8) * 1.2);
      env.ctx.beginPath();
      env.ctx.arc(
        shotPoint.x,
        shotPoint.y,
        shotPulse,
        0,
        Math.PI * 2,
      );
      env.ctx.stroke();
      if (inMotion) {
        const motion =
          state.hole.ballFlight ||
          state.hole.ballRoll;
        const motionProgress = clamp(
          motion.elapsed /
            motion.duration,
          0,
          1,
        );
        const motionStart = rolling
          ? mapPoint(
              motion.start.x,
              motion.start.y,
            )
          : playerPoint;
        const motionTarget = rolling
          ? shotPoint
          : shotImpact
            ? mapPoint(
                shotImpact.x,
                shotImpact.y,
              )
            : shotPoint;
        const presentedProgress = rolling
          ? 1 -
            Math.pow(
              1 - motionProgress,
              2.15,
            )
          : motionProgress;
        env.ctx.fillStyle = "#f2efd7";
        env.ctx.beginPath();
        env.ctx.arc(
          lerp(
            motionStart.x,
            motionTarget.x,
            presentedProgress,
          ),
          lerp(
            motionStart.y,
            motionTarget.y,
            presentedProgress,
          ),
          3,
          0,
          Math.PI * 2,
        );
        env.ctx.fill();
      }
    }
    if (joeVisible) {
      const joePoint = mapPoint(state.hole.joe.x, state.hole.joe.y);
      env.ctx.fillStyle = state.hole.joe.mode === "chase" ? "#f25332" : "#b56d3a";
      env.ctx.beginPath();
      env.ctx.arc(joePoint.x, joePoint.y, 5, 0, Math.PI * 2);
      env.ctx.fill();
    } else if (lastJoeSignalVisible) {
      const lastPoint = mapPoint(state.hole.lastKnownJoe.x, state.hole.lastKnownJoe.y);
      const pulse = 5 + Math.sin(state.time * 5) * 1.5;
      env.ctx.strokeStyle = "rgba(199,124,61,0.65)";
      env.ctx.lineWidth = 2;
      env.ctx.beginPath();
      env.ctx.arc(lastPoint.x, lastPoint.y, pulse, 0, Math.PI * 2);
      env.ctx.stroke();
    }
    const golfBallMapStatus =
      state.hole.ballAim.active &&
      state.hole.ballAim.preview
        ? state.hole.ballAim
            .craftPreview?.eligible
          ? `${state.hole.ballAim.craftPreview.newDiscovery ? "NEW" : "CRAFT"} ${state.hole.ballAim.craftPreview.label}  //  ${state.hole.ballAim.preview.outcomeLabel} ${Math.round(state.hole.ballAim.preview.distance)}m`
          : `SHOT ${state.hole.ballAim.preview.initialSurface.terrainLabel}  //  ${state.hole.ballAim.preview.outcomeLabel} ${Math.round(state.hole.ballAim.preview.distance)}m`
        : state.hole.ballRoll
          ? `${state.hole.ballRoll.outcomeLabel}  //  REST ${state.hole.ballRoll.finalSurface.terrainLabel}`
          : state.hole.ballFlight
            ? "BALL IN FLIGHT  //  IMPACT + REST MARKED"
            : null;
    drawText(
      golfBallMapStatus
        ? golfBallMapStatus
        : cadenceForecast
        ? `CADENCE ${Math.ceil(cadenceForecast.timer)}s  //  MINT = JOE'S COMMITTED ROUTE`
        : state.hole.crosswind.phase ===
        "active"
        ? `WIND ${crosswindDirectionLabel()}  •  ${Math.round(state.hole.crosswind.currentDistance)}/${CROSSWIND_RUN_DISTANCE}m  •  STEPS 42%`
        : state.hole.crosswind.phase ===
            "warning"
          ? `CROSSWIND BUILDING ${crosswindDirectionLabel()}`
          : state.hole.blindsideTransfer
            ? `BLINDSIDE ${state.hole.blindsideTransfer.timer.toFixed(1)}s  •  MINT DIAMONDS ARE COVER LANES`
            : state.hole.blindsidePreview
                ?.options?.length > 0
              ? `BLINDSIDE READY  •  ${state.hole.blindsidePreview.options.length} MINT COVER LANES`
              : state.hole.livingRoadmap
                  .playerOnCut
                ? "CUT LANE +8% PACE  //  QUIET  //  EXPOSED"
          : "SOLID SHAPES  •  AMBER REVIEW  •  GLOW USE",
      panel.x + panel.width * 0.5,
      panel.y + panel.height - 4,
      8,
      golfBallMapStatus ||
        cadenceForecast ||
        state.hole.crosswind.phase !==
          "calm" ||
        blindsideLaneState() ||
        state.hole.livingRoadmap
          .playerOnCut
        ? "#9ed8b8"
        : "#9eaa88",
      "center",
      true,
    );
  }

  function toggleCourseMap() {
    const hole = state.hole;
    if (!COURSE_MAP_ENABLED) { hole.mapOpen = false; return; }
    hole.mapOpen = !hole.mapOpen;
    clearTouchInputs(true);
    if(hole.mapOpen){state.keys.clear();if(hole.ballAim.active)cancelGolfBallAim();}
    if(hole.mapOpen && document.pointerLockElement===canvas)document.exitPointerLock?.();
    hole.controlHintSource = "manual";
    hole.controlHintTimer = hole.mapOpen ? MANUAL_CONTROL_HINT_SECONDS : 0;
  }

  function focusedMapButtonGeometry() {
    return { x: state.hole.mapOpen ? 810 : 1078, y: 144, width: 178, height: 56 };
  }

  function drawCourseMiniMap(standalone=false) {
    if (state.focusedHud && !standalone) {
      if (COURSE_MAP_ENABLED) {
      const b = focusedMapButtonGeometry();
      env.ctx.fillStyle="#0b251a";env.ctx.fillRect(b.x,b.y,b.width,b.height);strokeRect(b.x,b.y,b.width,b.height,"#9bbdab",1);
      drawText(state.hole.mapOpen ? "CLOSE MAP" : inputCopy(`${keyboardBindingLabel("controls")} MAP`,"Y MAP","MAP"),b.x+b.width/2,b.y+36,24,"#d4e8db","center",true);
      }
      if (!state.hole.mapOpen && !state.hole.focus) return;
    }
    const refreshInterval =
      runtimePerformance.tier === "low"
        ? 0.16
        : 0.12;
    const criticalStateKey =
      fieldBreakawayMapRefreshKey(
        activeFieldActionBreakaway(),
      );
    if (
      state.hole.elapsed -
        env.miniMapRenderedAt >=
        refreshInterval ||
      state.hole.elapsed <
        env.miniMapRenderedAt ||
      criticalStateKey !==
        env.miniMapCriticalStateKey
    ) {
      miniMapCtx.setTransform(
        2,
        0,
        0,
        2,
        0,
        0,
      );
      miniMapCtx.clearRect(
        0,
        0,
        COURSE_MAP_WIDTH,
        COURSE_MAP_HEIGHT,
      );
      miniMapCtx.save();
      miniMapCtx.translate(
        -COURSE_MAP_X,
        -COURSE_MAP_Y,
      );
      const previousCtx=env.ctx;
      env.ctx = miniMapCtx;
      try {
        renderCourseMiniMap();
      } finally {
        env.ctx = previousCtx;
        miniMapCtx.restore();
      }
      env.miniMapRenderedAt =
        state.hole.elapsed;
      env.miniMapCriticalStateKey =
        criticalStateKey;
    }
    env.ctx.drawImage(
      miniMapBuffer,
      COURSE_MAP_X,
      COURSE_MAP_Y,
      COURSE_MAP_WIDTH,
      COURSE_MAP_HEIGHT,
    );
    if (state.hole.mapOpen) {
      for (const tool of courseToolPresentation()) {
        const x=COURSE_MAP_X+COURSE_MAP_WIDTH*.5+tool.x/224*(COURSE_MAP_WIDTH-28);
        const y=COURSE_MAP_Y+COURSE_MAP_HEIGHT-18-tool.y/COURSE_LENGTH*(COURSE_MAP_HEIGHT-80);
        env.ctx.strokeStyle='#a1ad8a';env.ctx.lineWidth=1;env.ctx.beginPath();env.ctx.moveTo(x-4,y);env.ctx.lineTo(x,y);env.ctx.stroke();
        env.ctx.fillStyle='#071610';env.ctx.fillRect(x-22,y-9,18,18);
        strokeRect(x-22,y-9,18,18,tool.spent?'#738075':'#c6cca3',1);
        drawText(tool.marker,x-13,y+4,12,tool.spent?'#738075':'#f0deb0','center',true);
      }
    }
    const mapTop = COURSE_MAP_Y + 62;
    const mapBottom = COURSE_MAP_Y + COURSE_MAP_HEIGHT - 18;
    const playerX = COURSE_MAP_X + COURSE_MAP_WIDTH * 0.5 + state.player.x / 224 * (COURSE_MAP_WIDTH - 28);
    const playerY = mapBottom - state.player.y / COURSE_LENGTH * (mapBottom - mapTop);
    env.ctx.save();
    env.ctx.translate(playerX, playerY);
    env.ctx.rotate(lookBackView().angle);
    env.ctx.fillStyle = "#f2f0d9";
    polygon([[0, -9], [-6, 6], [6, 6]]);
    env.ctx.restore();
    drawText("YOU", playerX + 10, playerY + 4, 10, "#e7ead7", "left", true);
    const readable = gameplayReadability();
    if (readable.compact && !standalone) {
      env.ctx.fillStyle = "#07160e";
      env.ctx.fillRect(COURSE_MAP_X + 2, COURSE_MAP_Y + 2, COURSE_MAP_WIDTH - 4, 58);
      const route = compactMapRoutePresentation();
      drawText(route.direction, COURSE_MAP_X + 12, COURSE_MAP_Y + 27,
        readable.fontSize, route.color, "left", true);
      drawText(route.target, COURSE_MAP_X + 12, COURSE_MAP_Y + 51,
        fittedTextSize(route.target, readable.fontSize, COURSE_MAP_WIDTH - 24, 16, true),
        "#d5e9dc", "left", true);
    }

  }
  return {
    __bind() {
      ({ clamp, lerp, worldDistance, obstacleFootprintAxes, canvas, COURSE_MAP_X, COURSE_MAP_Y, COURSE_MAP_WIDTH, COURSE_MAP_HEIGHT, miniMapBuffer, miniMapCtx, runtimePerformance, COURSE_MAP_ENABLED, COURSE_LENGTH, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, CROSSWIND_RUN_DISTANCE, MANUAL_CONTROL_HINT_SECONDS, MOWED_MARK_SPACING, JOE_CUT_CLUE_MAX_AGE, COUNTER_ROUTE_DISTANCE, SHED_EXIT, DRAIN_EXIT, NIGHT_ORDER_ACTIONS, SPRINKLER_SOAK_ZONES, BUNKER_SAND_ZONES, FOOTING_HAZARD_ZONES, COURSE_ZONES, COURSE_OBSTACLES, activeKeyPoint, activeSprinklerPoint, nightOrderActionCompleted, nextNightOrderAction, activeFieldActionSignal, activeFieldActionBreakaway, fieldBreakawayMapHoldPresentation, fieldBreakawayMapRefreshKey, activeStatusRequestSpatialConsequence, activeChangeRequest, activeSprintReviews, sprintReviewCleared, golfBallDangerState, state, masterProductOwnerUnlocked, currentCourseEcho, courseEchoPaceLabel, inputCopy, keyboardBindingLabel, lookBackView, clearTouchInputs, turfStateAt, joeCutFreshness, activeFootingNavigationOverride, blindsideLaneState, practiceDrillActive, cancelGolfBallAim, effectiveGuidanceDirection, crosswindDirectionLabel, collisionContactActivelyRefreshed, collisionRecoveryWorldRoutePresentation, compactMapRoutePresentation, gameplayReadability, courseToolPresentation, drawText, fittedTextSize, strokeRect, polygon, frame } = env);
    },
    mapFootprint,
    buildCoursePlan,
    renderCourseMiniMap,
    toggleCourseMap,
    focusedMapButtonGeometry,
    drawCourseMiniMap,
  };
}