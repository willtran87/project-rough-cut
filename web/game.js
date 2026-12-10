import {courseListeningRead,listeningPoint} from './course-listening.js';
import {courseBallRollPosition,courseBallFlightPosition} from './course-ball-motion.js';
import {firstCourseCoverContact} from './course-cover-profile.js';
import {courseDangerAction} from './course-danger-action.js';
import {movementStartScale} from './movement-response.js';
import {portraitTouchControls} from './course-viewport.js';
import {observeCoverMemory,knownCover} from './course-cover-memory.js';
import {freshCloseEscape,advanceCloseEscape,recoverClosePush,closePushMotor} from './course-close-escape.js';
import {courseMowerStep,mowerAngleDelta,COURSE_MOWER_MOTION} from './course-mower-motion.js';
import {freshCoverRest,advanceCoverRest,coverRestMix} from './course-cover-rest.js';
import {captureCourseCheckpoint,restoreCourseCheckpoint,courseCheckpointSafe} from './course-checkpoint.js';
import {freshCourseNightfall,recordNightfallCheck,courseNightfall} from './course-nightfall.js';
import {recordNightOrderReceipt} from './night-order-receipt.js';
import {freshAuditResponse,advanceAuditResponse,auditResponseHush} from './audit-response.js';
"use strict";
import {DEAD_GREEN_BENCHES,auditBenchCollisionArt} from './dead-green-refuge.js';
import {drainCollisionObstacles,auditDrainCollisionArt} from './drain-collision.js';
import {courseSoundscape} from './course-soundscape.js';
import {createTouchRunControl} from './touch-run-control.js';
import {createGamepadSession} from './gamepad-session.js';
import {createDOMGamepadMenu} from './dom-gamepad-menu.js';
import {actionBindings,keyLabel,onFootActionVerb,bindingCodeAllowed as allowedBindingCode} from './control-profiles.js';
import {campaignPreferences,preferenceWriter,readRecord,writeRecord} from './preference-store.js';
import {descriptiveMessage,levelOneMessage} from './message-presentation.js?v=20261210-experience-gaps';
import { ghostSchedulingPolicy } from './ghost-scheduling.js';
import { createAtmosphericAudio } from './atmospheric-audio.js?v=20261210-experience-gaps';
import { createHorrorScore } from './horror-music.js';
import { createMouseLook } from './mouse-look.js';
import { advanceCartTimer, courseSoundMix } from './encounter-timing.js';
import { COURSE_CIRCUITS, CIRCUIT_SECONDS, circuitPower, advanceCircuits, traceUnseenSeconds } from './course-circuits.js';
import { createOpeningStory, OPENING_SLIDES } from './opening-story.js?v=20261210-experience-gaps';
import { freshCourseArrival, advanceCourseArrival, arrivalPhoneVisible } from './course-arrival.js';
import { freshFirstImpression, advanceFirstImpression, TEE_ANOMALY } from './course-first-impression.js';
import {zoneCueAnchor,zoneCueSound} from './zone-cue-scene.js';
import {freshZoneCueQueue,requestZoneCue,advanceZoneCue,zoneCuePriority} from './zone-cue-queue.js';
import {OLD_FINISH,freshDeadGreen,advanceDeadGreen} from './dead-green.js';
import { createCourseAnnouncement } from './course-announcement.js';
import { onFootCameraMotion } from './on-foot-camera-motion.js';
import { createJoeVoice, joeMasterScale } from './joe-voice.js?v=20261210-experience-gaps';
import { createCampaignDread } from './campaign-dread.js';
import {clamp,lerp,smoothstep,inverseLerp,hash,wrapRadians,worldDistance} from './night-order/math.js?v=20261210-experience-gaps';
import {createNightFeel} from './night-order/feel.js?v=20261210-experience-gaps';
import {createPondChorus} from './night-order/ambience.js?v=20261210-experience-gaps';
import {createNightPhoto} from './night-order/photo.js?v=20261210-experience-gaps';
import {recordRun} from './run-records.js';
import {SIGNAGE_ATLAS_CELL,SIGNAGE_ATLAS_CELLS,COURSE_ECHO_ART_CELLS,FOOTING_HAZARD_ART_CELLS,FOOTING_HAZARD_ART_CELL_BY_KIND,COURSE_BOUNDARY_KIT_CELLS,COURSE_BOUNDARY_PLACARD_WIDTH,COURSE_BOUNDARY_PLACARD_HEIGHT,EXPANDED_OBSTACLE_CELLS,DEAD_GREEN_SCENERY_CELLS,INTERACTABLE_PROP_CELLS,COURSE_MECHANIC_CELLS,NIGHT_ORDER_OBJECTIVE_CELLS,TURF_EVIDENCE_CELLS,COURSE_CLUTTER_CELLS,COURSE_VERGE_CELLS} from './night-order/atlas-cells.js?v=20261210-experience-gaps';
import {obstacleFootprintAxes,obstacleNormalizedDistance,obstacleClearance,segmentObstacleIntersection} from './night-order/obstacle-geometry.js?v=20261210-experience-gaps';
import {JOE_NAVIGATION_OFFSETS,JOE_NAVIGATION_REVERSE_OFFSET,pushNavigationHeap,popNavigationHeap} from './night-order/navigation-heap.js?v=20261210-experience-gaps';
import {hudFocusSuppressesThreatCaptions,mostUrgentThreatCaption,threatCaptionTheme} from './night-order/threat-captions.js?v=20261210-experience-gaps';
import {DISPLAY_TEXT_REPLACEMENTS} from './night-order/display-text.js?v=20261210-experience-gaps';

import { COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, SOUTH_SERVICE_GATE, COLLISION_CONTACT_FULL_EMPHASIS_SECONDS, COLLISION_CONTACT_SETTLE_SECONDS, COLLISION_CONTACT_STEADY_EMPHASIS, COLLISION_CONTACT_REFRESH_GRACE_SECONDS, COLLISION_CONTACT_RELEASE_ECHO_SECONDS, COLLISION_CONTACT_TRANSFER_SECONDS, BALL_MIN_RANGE, BALL_MAX_RANGE, BALL_CHARGE_SECONDS, BALL_MAX_AIM_ANGLE, BALL_RECOVERY_RADIUS, BALL_COLLISION_RADIUS, BALL_ROLL_STEP, BALL_ROLL_MAX_DISTANCE, TEE_PRACTICE_TARGET, TEE_PRACTICE_EXIT_Y, CAPTURE_REVIEW_IDS, REPEAT_CAPTURE_COACHING, OVERTIME_SCORE_MULTIPLIER, OVERTIME_JOE_SPEED_MULTIPLIER, OVERTIME_DETECTION_MULTIPLIER, CHANGE_REQUEST_BONUS, EMERGENCY_APPEAL_MIN_DISTANCE, EMERGENCY_APPEAL_MAX_DISTANCE, EMERGENCY_APPEAL_REVIEW_SECONDS, STATUS_REQUEST_WINDOW_SECONDS, STATUS_RESPONSE_SECONDS, STATUS_ACK_PING_SECONDS, STATUS_ESCALATION_PING_SECONDS, STATUS_ACK_GRID_RADIUS, STATUS_ESCALATION_SECTOR_RADIUS, CROSSWIND_WARNING_SECONDS, CROSSWIND_ACTIVE_SECONDS, CROSSWIND_ACTIVE_BRIEF_SECONDS, CROSSWIND_REWARD_HANDOFF_SECONDS, CROSSWIND_NOISE_MULTIPLIER, CROSSWIND_RUN_DISTANCE, CROSSWIND_RUN_BONUS, BUNKER_TRAP_BONUS, DELIVERY_CHAIN_WINDOW, DELIVERY_CHAIN_MAX, DELIVERY_AWARD_QUEUE_MAX, DELIVERY_AWARD_QUEUED_DURATION, SHOT_CRAFT_PRESSURE_MIN_DISTANCE, SHOT_CRAFT_PRESSURE_MAX_DISTANCE, SHOT_CRAFT_BANK_MIN_ROLL, SHOT_CRAFT_LIE_SWITCH_MIN_ROLL, SHOT_CRAFT_BOOK, SECOND_WIND_CLOSE_SECONDS, SECOND_WIND_RAZOR_SECONDS, SECOND_WIND_SPEED_MULTIPLIER, ONBOARDING_CONTROL_HINT_SECONDS, ONBOARDING_CONTROL_COLLAPSE_DISTANCE, ONBOARDING_CONTROL_COLLAPSE_DELAY, ONBOARDING_MOVEMENT_CUE_DISTANCE, MANUAL_CONTROL_HINT_SECONDS, LOOK_BACK_TURN_IN_RESPONSE, LOOK_BACK_TURN_OUT_RESPONSE, TRAIL_BREAK_MIN_CHAIN, TRAIL_BREAK_BONUS, TRAIL_COLD_SECONDS, FIELD_SIGNAL_QUIET_SECONDS, FIELD_SIGNAL_BREAKAWAY_BONUS, DELIVERY_FAMILY_CAPS, MOWED_MARK_SPACING, PLAYER_TRACK_SPACING, MAX_MOWED_MARKS, MAX_PLAYER_TRACKS, LIVING_ROADMAP_SPEED_MULTIPLIER, LIVING_ROADMAP_SECTION_METERS, JOE_CUT_CLUE_MAX_AGE, JOE_CUT_CLUE_MAX_DISTANCE, CUT_TRACE_SCAN_SECONDS, CUT_TRACE_MEMORY_SECONDS, CUT_TRACE_HANDOFF_SECONDS, MAX_LOGGED_CUT_TRACES, COUNTER_ROUTE_DISTANCE, COUNTER_ROUTE_ALIGNMENT, COUNTER_ROUTE_QUIET_SECONDS, COUNTER_ROUTE_HANDOFF_SECONDS, COUNTER_ROUTE_BONUS, BLINDSIDE_TRANSFER_DISTANCE, BLINDSIDE_TRANSFER_WINDOW, BLINDSIDE_TRANSFER_COOLDOWN, BLINDSIDE_TRANSFER_MIN_JOE_DISTANCE, BLINDSIDE_TRANSFER_MAX_JOE_DISTANCE, BLINDSIDE_TRANSFER_BONUS, NERVE_HOLD_SECONDS, NERVE_HOLD_GRACE_SECONDS, NERVE_HOLD_MIN_JOE_DISTANCE, NERVE_HOLD_MAX_JOE_DISTANCE, NERVE_HOLD_COOLDOWN, NERVE_HOLD_BONUS, NERVE_EXIT_WINDOW_SECONDS, NERVE_EXIT_HANDOFF_SECONDS, LISTENING_SEARCH_READ_MAX_DISTANCE, CADENCE_READ_SECONDS, CADENCE_READ_MIN_JOE_DISTANCE, CADENCE_READ_MAX_JOE_DISTANCE, CADENCE_FORECAST_SECONDS, CADENCE_FORECAST_HANDOFF_SECONDS, CADENCE_READ_COOLDOWN, CADENCE_READ_BONUS, TENSION_DIRECTOR_GRACE_SECONDS, TENSION_DIRECTOR_MIN_JOE_DISTANCE, TENSION_DIRECTOR_WARNING_SECONDS, TENSION_DIRECTOR_RELIEF_SECONDS, TENSION_DIRECTOR_MAX_INTERCEPTS, TENSION_OMEN_SECONDS, SILENT_STALK_WARNING_SECONDS, SILENT_STALK_MIN_SECONDS, SILENT_STALK_MAX_SECONDS, SILENT_STALK_COOLDOWN_SECONDS, REAR_SIGHTING_COOLDOWN_SECONDS, COVER_AUDIT_WARNING_SECONDS, COVER_AUDIT_SEARCH_SECONDS, COVER_AUDIT_ENTRENCHED_SECONDS, COVER_AUDIT_REPEAT_VISITS, COVER_AUDIT_MAX_PER_RUN, COVER_AUDIT_COOLDOWN_SECONDS, PREDATOR_TACTIC_COOLDOWN_SECONDS, PREDATOR_TACTIC_MIN_DISTANCE, PREDATOR_TACTIC_MAX_DISTANCE, COVER_SHRED_ESCAPE_MAX_DISTANCE, COVER_SHRED_ESCAPE_SAMPLE_STEP, COVER_SHRED_ESCAPE_RETRY_SECONDS, COVER_SHRED_ESCAPE_PLAYER_SPEED, COVER_SHRED_ESCAPE_REACTION_SECONDS, COVER_SHRED_ESCAPE_SAFETY_DISTANCE, COVER_SHRED_TELEGRAPH_SECONDS, COVER_SHRED_TELEGRAPH_SPEED, COVER_SHRED_COMMIT_SPEED, COMPOSURE_LOW_THRESHOLD, HORROR_DIRECTOR_GRACE_SECONDS, HORROR_DIRECTOR_MIN_EVENT_SECONDS, MAX_MOWER_WORLD_PARTICLES, MAX_PLAYER_GROUND_RESPONSES, MAX_WORLD_EFFECTS, MAX_SCREEN_PARTICLES, COURSE_ECHO_SAMPLE_SECONDS, MAX_COURSE_ECHO_SAMPLES, COURSE_ECHO_NEAR_TIE_SECONDS, COURSE_ECHO_FINAL_SPRINT_SECONDS, COURSE_ECHO_FINAL_SPRINT_PACE_SECONDS, COURSE_ECHO_FINISH_CARD_SECONDS, SPRINKLER_SOAK_SECONDS, WET_MOWER_SPEED_MULTIPLIER, SAND_PLAYER_SPEED_MULTIPLIER, SAND_MOWER_SPEED_MULTIPLIER, VERTICAL_PASS_MIN_LEAD, VERTICAL_PASS_MAX_LEAD, VERTICAL_PASS_MAX_DISTANCE, KEY_POINT, SPRINKLER_POINT, SHED_EXIT, DRAIN_EXIT, INTERACTION_REJECTION_RETREAT_MULTIPLIER, SHED_FILING_TERMINAL, NIGHT_ORDER_ACTIONS, DRAIN_RELEASE_CONTROL, SPRINT_REVIEW_RADIUS, SPRINT_REVIEW_FILING_REDUCTION, QUIET_LOG_DURATION, STATION_WORK_BEATS, STATION_WORK, REVIEW_LIGHTS_OUT_DURATION, ESCAPE_FILING_DURATION, ESCAPE_SEAL_DURATION, SPRINKLER_SOAK_ZONES, WET_TURF_ART_CELLS, MOVING_GOLF_BALL_ART_CELLS, BUNKER_SAND_ZONES, FOOTING_HAZARD_ZONES, FOOTING_PLAQUE_PRESSURE_APPROACH_DISTANCE, FOOTING_PLAQUE_PRESSURE_CLOSE_DISTANCE, FOOTING_PLAQUE_PRESSURE_CRITICAL_DISTANCE, MOVEMENT_FEEDBACK_AFTERGLOW_DURATION, FOOTING_FEEDBACK_AFTERGLOW_DURATION, COURSE_ZONES, ZONE_SET_PIECES, REACTIVE_SCORE_ZONES, COURSE_OBSTACLE_CELLS, PATH_LANTERN_CELLS, COURSE_CLUTTER, NOISE_HAZARD_TYPES, COURSE_NOISE_HAZARDS, COURSE_VERGE, DEAD_GREEN_SCENERY, COURSE_OBSTACLES, SHED_APPROACH_ROUTE, COURSE_OBSTACLE_INDEX, COURSE_FLOODLIGHTS, PRIMARY_FLOODLIGHT, JOE_NAVIGATION_CLEARANCE, JOE_NAVIGATION_GRID, JOE_NAVIGATION_REPATH_SECONDS, JOE_NAVIGATION_FAILURE_REPATH_SECONDS, JOE_PATROL_ROUTE, RUN_VARIANTS } from './night-order/course-data.js';
import { createNightOrderCareerScoring } from './night-order/career-scoring.js';
import { createNightOrderStealthTactics } from './night-order/stealth-tactics.js';
import { createNightOrderGolfBallTactics } from './night-order/golf-ball-tactics.js';
import { createNightOrderJoeDirector } from './night-order/joe-director.js';
import { createNightOrderCanvasWorld } from './night-order/canvas-2d-world.js';
import { createNightOrderMinimap } from './night-order/minimap.js';
import { createNightOrderCanvasEffects } from './night-order/canvas-2d-effects.js';
import { createNightOrderCanvasAtmosphere } from './night-order/canvas-atmosphere.js';
import { createNightOrderAudio } from './night-order/night-order-audio.js';
import { createNightOrderReadinessAudit } from './night-order/readiness-audit.js';
import { createNightOrderStateSerializer } from './night-order/state-serializer.js';
(() => {
  let courseEchoComparisonSummary, courseEchoResultAdjudication, courseEchoResultTimeCopy, drawCourseEchoComparison, addCourseEchoSample, careerRecordSummary, riskPremiumForDistance, riskTierForDistance, bankRiskPremium, deliveryMultiplier, awardDeliveryBeat, shotCraftCandidate, shotCraftForRoll, shotCraftAimPreview, refreshShotCraftAimPreview, awardShotCraft, cleanBreakRunLedger, cleanBreakDefeatPresentation, cleanBreakHudPresentation, calculateRunResult, projectionGradeRank, projectionChangeReason, syncLiveProjection, updateLiveProjection, recordRoundStart, snapshotJoeContact, createCaptureReview, recordCapture, recordVictory, blindsideShelterState, joeBlindsideAlignment, blindsideWindowEligible, blindsideCoverLanding, blindsideDestinationOptions, updateBlindsideTransfer, nerveHoldEligibility, updateNerveHold, cadenceReadEligibility, cadenceForecastPath, updateCadenceRead, wetStateAt, sandStateAt, footingHazardStateAt, footingHazardRouteSuppressedAfterClear, footingHazardBypassGuidance, footingNavigationOverrideFromGuidance, activeFootingNavigationOverride, footingHazardGuidanceForText, footingHazardPlaqueProjection, footingHazardPlaqueThreatState, footingHazardEntryFeedbackActive, footingHazardSignalOwner, footingHazardPlaqueDeferralOwner, updateTurfMarks, recordPlayerTrack, recordJoeCut, livingRoadmapSpeedMultiplier, updateLivingRoadmapPlayerState, trailEvidenceNearJoe, resolveTrailChain, nearestObstacleClearance, floodlightPower, floodlightPowerAt, getPlayerEnvironmentState, lineBlockerBetween, acousticBlockersBetween, acousticMaterialForObstacle, updateMowerAcoustics, courseCameraMotion, updateCourseCameraMotion, applyCourseCameraTransform, screenSpaceBob, courseCameraFrameTransform, transformCourseScreenPoint, courseViewportShiftX, strideRadiansPerMeter, courseLocomotionState, forwardMotionStreakCount, drawLateralCameraFeedback, drawForwardMotionFeedback, drawSecondWindFeedback, blindsideLaneState, blindsideLaneDirection, drawBlindsideEdgeCue, drawBlindsideTransferPath, drawBlindsideTransferFeedback, practiceDrillActive, practiceShotLocked, practiceMissCorrection, completePracticeDrill, updatePracticeDrill, golfBallInMotion, golfBallTerrainAt, golfBallTravelDirection, golfBallImpactPlan, golfBallRollPlan, golfBallShotPlan, golfBallAimTarget, beginGolfBallAim, cancelGolfBallAim, commitGolfBallAim, beginGolfBallLanding, checkRollingBallNoise, noiseHazardState, noiseHazardAtPoint, nearestNoiseHazard, nearbyNoiseHazardsForText, worldNoiseReception, movementSoundReception, noiseHazardReception, respondToBallImpact, triggerNoiseHazard, updateNoiseHazards, landGolfBall, recoverGolfBall, updateGolfBallTactics, coverShredSegmentClear, coverShredStepDirection, coverShredEscapePlan, coverShredEscapePlanTextState, predatorTacticEvidence, predatorTacticCue, finishPredatorTactic, startPredatorTactic, updatePredatorTactics, applyPredatorTacticMovement, updateVerticalPassPressure, verticalPassCreepActive, updateJoeBacklogObservations, updateJoe, joeObstacleOnSegment, joeObstacleClearanceAt, joeNavigationPointClear, JOE_NAVIGATION_X_COUNT, JOE_NAVIGATION_Y_COUNT, JOE_NAVIGATION_CELL_COUNT, joeNavigationCellState, joeNavigationEdgeState, joeNavigationCellId, joeNavigationCellPoint, joeNavigationCellClear, joeNavigationEdgeClear, planJoeRoute, activePlayerGuidanceTarget, objectiveApproachCandidates, planObjectiveApproach, guidanceDirection, effectiveGuidanceDirection, collisionRecoveryWaypoint, rearNavigationCueState, rearNavigationCueVisible, updatePlayerNavigationGuide, joeVisibleInCourseView, tensionDirectorInterceptPoint, cancelTensionIntercept, stageTensionIntercept, executeTensionIntercept, setTensionPhase, suspenseProtected, reserveSuspenseAccent, ghostOwnsSuspenseBeat, canScheduleSuspenseAccent, updateEncounterRecovery, tensionOmenType, stageEnvironmentalOmen, stageSilentStalk, restartSilentStalk, updateTensionBeatState, maybeStageRearSighting, playAmbientTensionBeat, playerShelterIdentity, cancelCoverAudit, stageCoverAudit, executeCoverAudit, updateShelterMemory, updateTensionDirector, playHorrorCue, triggerHorrorEvent, triggerHorrorVisualFlash, updateHorrorDirector, enterCourseZone, triggerZoneSetPiece, zoneSetPiecePriority, playZoneSetPiece, updateZoneSetPiece, composureStateLabel, updateComposure, crosswindDirectionLabel, crosswindStrength, crosswindMasksFootsteps, crosswindCanStart, startCrosswindWarning, beginCrosswindCover, completeCrosswindRun, finishCrosswindCover, updateCrosswind, joePursuitIntensityMultiplier, joeCoursePressureMultiplier, moveJoeToward, drawPracticeBell, drawCourseMechanicFixture, drawNightOrderAction, drawWorldInteractable, drawCourseCollisionFootprints, nearbyBlockerCalloutCandidates, interactableContextOwnerState, worldContextCueState, blockerCalloutPresentation, drawNearbyBlockerCallouts, activeCollisionObstacle, collisionContactPresentation, collisionContactFeedbackPresentation, collisionContactActivelyRefreshed, collisionReleaseEchoActive, collisionStateBannerRelationship, pendingCollisionDialogueHandoff, collisionContextCueDeferralOwner, collisionContactTransferPresentation, drawCollisionContactTransferAfterimage, drawCollisionContactOverlay, navigationRibbonSamples, navigationRibbonEntries, visibleNavigationRibbonEntries, visibleNavigationRibbonSegments, navigationRibbonPresentation, navigationRibbonCaptionPresentation, navigationRibbonCaptionPlacement, forwardImmediateRouteCameraPresentation, rearImmediateRouteHandoffPresentation, collisionRecoveryWorldRoutePresentation, drawWorldNavigationRibbon, drawCollisionRecoveryWorldRoute, footingHazardRouteWorldSamples, clipFootingRouteSegment, footingHazardRoutePresentation, drawFootingHazardBypassRoute, drawRearNavigationCue, drawPathLantern, courseBoundaryPresentation, courseBoundaryPlacardPlacement, drawCourseBoundaryVerge, drawCourseBoundaryRopes, drawCourseWayfindingStakes, visiblePathLanternCount, drawPerspectiveCourse, drawDeadGreenGround, drawFootingHazards, drawFootingHazardApproachCue, drawBunkerSand, drawWetTurf, drawPlayerGroundResponses, drawCourseEchoTrail, drawTurfMarks, drawRecoverableGolfBalls, drawChangeRequest, drawAppealDocument, dedicatedObstacleImage, courseObstacleCell, courseObstacleVisualMetrics, coverGroundCueTarget, coverGroundCuePresentation, drawGroundSocket, coverGroundRingHandoffPresentation, coverGroundLabelPresentation, drawHedgePlane, drawOrientedHedgeArch, drawCourseObstacle, drawMaintenanceShed, drawSouthServiceGate, drawDeadGreenScenery, drawDrainExit, drawSprintReviewGate, drawCourseClutter, drawNoiseHazard, drawCourseVerge, decorativeClutterInApproach, queueLayeredCourseEntity, drawLayeredCourseEntities, getOpeningForegroundTransform, drawForegroundFringe, joeAnimationState, drawZoneSetPieceWorld, drawComposureFeedback, drawJoeThreatBeam, drawJoeMowerClippings, drawJoeFogWake, drawJoeLongShadow, drawJoeRouteWake, directionalViewIndex, cartDirectionalCell, joeDirectionalCell, joeDirectionalPresentation, drawJoeWheelMotion, stableJoeViewIndex, joeFacingSeesPoint, drawJoeOnCourse, joeWorldLabelState, drawJoeWorldLabel, playerFieldPositionLabel, drawFieldBearingPanel, mapFootprint, buildCoursePlan, renderCourseMiniMap, toggleCourseMap, focusedMapButtonGeometry, drawCourseMiniMap, movementFeedbackState, movementFeedbackAfterglowDuration, drawMovementFeedback, drawMowerWorldParticles, drawStatusRequestSpatialFootprint, drawStatusRequestRearEdgeCue, drawWorldEffects, movingGolfBallVariantForSurface, drawMovingGolfBallSprite, drawGolfBallTactics, drawPursuitEffects, drawTensionOmen, drawSuspenseEffects, drawNearMowerDebris, drawConcealmentEffects, drawJoeStateBanner, tutorialBriefingViewportPresentation, drawCompactTutorialBriefing, drawTutorialBriefing, drawKeyCap, listeningSearchRead, drawListeningFocus, drawCadenceForecast, drawCadenceForecastCompass, drawCutTraceMemory, drawCutTraceFeedback, contactBreakFeedbackVisible, drawContactBreakFeedback, drawAppealReviewFeedback, drawStatusRequestFeedback, riskPremiumAwardPresentation, drawRiskPremiumAward, drawDeliveryAward, drawTouchButton, drawTouchControls, drawRearSighting, drawLookBackFeedback, focusedSurvivalPresentation, drawFocusedSurvivalHud, playerNextActionPresentation, drawCompactSurvivalHud, drawFirstHoleOverlay, drawEscapeFiling, groundFogState, drawGroundFog, drawCrosswindWeather, threatAtmosphereState, SPECTRAL_COURSE_FIGURES, drawShadowJoeSprite, drawSpectralCourseFigures, drawPeripheralHorrorManifestation, drawMowerThreatRipples, drawFloodlightAtmosphere, drawReleaseBeacon, drawPlayerBreath, drawThreatRefraction, drawHorrorVisualFlash, drawFloodlightMoths, drawZoneLightSeparation, drawFirstHole, drawClockedOut, nextNightOrderVariant, nextPerformanceTarget, courseEchoEffectiveScoreGain, courseEchoScoreRecoveryPlan, courseEchoRematchTarget, resultActionPresentations, resultActionGeometry, resultActionIndexAt, drawResultActions, escapeTableauArt, drawVictoryTableau, victoryScoreNotes, victoryStatRows, unexploredRouteNote, victoryMilestoneText, responsiveResultPresentation, drawResponsiveResult, drawCompactResult, drawVictory, drawDefeat, drawDefeatAftermath, reactiveScoreState, updateReactiveScore, ensureAudio, setMotorLevel, audioTargets, approachAudio, updateAudio, triggerStinger, playUiTone, playTransientTone, playNoiseBurst, playFootstep, playSandStepCue, playFootingHazardCue, playHeartbeat, playThreatCue, playRiskPremiumCue, playPickupCue, playNoiseHazardCue, playNoiseHazardProximityCue, playCollisionCue, playChangeRequestCue, playEmergencyAppealCue, playStatusRequestCue, playStatusResolveCue, playCrosswindCue, playCrosswindRunCue, playSprinklerCue, playMowerBogCue, playSandChurnCue, playDrainUnlockCue, playBallReadyCue, playBallSwingCue, worldSoundDestination, playBallCue, playBallSettleCue, playNightOrderActionCue, playBallRecoveryCue, playShotCraftCue, playShotCraftReadyCue, playDoorRattle, playVictoryCue, playCaptureCue, staticFootingBypassReadiness, releaseReadinessSummary, renderGameToText;
  const mouseLook=createMouseLook(),touchRun=createTouchRunControl(),gamepadSession=createGamepadSession(),gamepadDialogs=new Map();
  const canvas = document.querySelector("#game");
  const accessibleStatus = document.querySelector("#game-status");
  const accessibleInstructions = document.querySelector('#game-instructions');
  let lastAccessibleStatus = "";
  const uiSurface=window.RCScene3D?.createSurface(canvas);
  let ctx = (uiSurface||canvas).getContext("2d", { alpha: Boolean(uiSurface), willReadFrequently: Boolean(uiSurface&&window.RCScene3D?.performanceStats?.().softwareRenderer) });
  const mainCtx = ctx;
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const COURSE_MAP_X = WIDTH - 274;
  const COURSE_MAP_Y = 210;
  const COURSE_MAP_WIDTH = 234;
  const COURSE_MAP_HEIGHT = 340;
  const FIELD_MARKER_SAFE_GUTTER = 18;
  const INTERACTABLE_EDGE_CARD_WIDTH = 196;
  const INTERACTABLE_CENTER_PANEL_MAX_WIDTH = 184;
  const INTERACTABLE_HANDOFF_WIDTH = 48;
  const SECONDARY_HUD_RIGHT = 466;
  const INTERACTABLE_LEFT_SAFE_CENTER = SECONDARY_HUD_RIGHT + FIELD_MARKER_SAFE_GUTTER +
    INTERACTABLE_EDGE_CARD_WIDTH * 0.5;
  const INTERACTABLE_RIGHT_SAFE_CENTER = COURSE_MAP_X -
    FIELD_MARKER_SAFE_GUTTER -
    INTERACTABLE_CENTER_PANEL_MAX_WIDTH * 0.5;
  const NAVIGATION_TARGET_SWITCH_ADVANTAGE_METERS = 8;
  const NAVIGATION_COLLISION_RECOVERY_HOLD_SECONDS = 2.4;
  const NAVIGATION_COLLISION_RECOVERY_REACHED_DISTANCE = 0.75;
  const NAVIGATION_COLLISION_RECOVERY_BOUNDARY_GUTTER = 0.5;
  const screenTextureBuffer = document.createElement("canvas");
  screenTextureBuffer.width = WIDTH;
  screenTextureBuffer.height = HEIGHT;
  const screenTextureCtx = screenTextureBuffer.getContext("2d");
  const miniMapBuffer = document.createElement("canvas");
  miniMapBuffer.width = COURSE_MAP_WIDTH * 2;
  miniMapBuffer.height = COURSE_MAP_HEIGHT * 2;
  const miniMapCtx = miniMapBuffer.getContext("2d");
  miniMapCtx.imageSmoothingEnabled = false;
  let miniMapRenderedAt = -Infinity;
  let miniMapCriticalStateKey = "";
  const courseBackdropBuffer = document.createElement("canvas");
  // Atmosphere is deliberately softer than live geometry and UI. Rasterizing
  // at half resolution avoids full-frame alpha work during continuous turns.
  courseBackdropBuffer.width = WIDTH / 2;
  courseBackdropBuffer.height = HEIGHT / 2;
  const courseBackdropCtx = courseBackdropBuffer.getContext("2d", { alpha: false });
  courseBackdropCtx.imageSmoothingEnabled = false;
  let courseBackdropRenderedAt = -Infinity;
  const TARGET_FRAME_MS = 1000 / 60;
  const FRAME_PRESENTATION_TOLERANCE_MS = 1.5;
  const runtimePerformance = { tier: "balanced", renderAverageMs: 10, lastRenderMs: 0, slowFrames: 0,
    recoveryFrames: 0, renderedFrames: 0, skippedFrames: 0, presentationAverageMs: TARGET_FRAME_MS,
    lastPresentationMs: TARGET_FRAME_MS, presentationSlowFrames: 0, maxRenderMs: 0, maxPresentationMs:
      TARGET_FRAME_MS, renderLongFrames: 0, presentationLongFrames: 0, renderSamples: [],
    presentationSamples: [], tierChanges: 0, lastTierChangeFrame: 0, window: "startup",
    startupSnapshot: null, zonePerformance: {}, resourceHighWater: {}, lifecycle: {
      visibilityAutoPauses: 0, audioSuspends: 0, explicitResumes: 0, }, };
  const renderFrameCache = { cameraFrame: null, threat: null, locomotion: null, blockerCallouts: null,
    worldContextCue: null, coverGroundCue: null, };
  const COVER_GROUND_RING_HANDOFF_SECONDS = 0.16;
  const coverGroundRingHandoff = { ownerId: null, currentRole: null, previousRole: null, changedAt: 0, };
  const layeredCourseEntities = [];
  let layeredCourseEntityCount = 0;
  const ATLAS_CELL_CACHE_MAX_DIMENSION = 384;
  const atlasCellCache = new Map();
  const horrorOverlayCache = new Map();
  const CLOUD_ALPHA_MASK_SIZE = 16;
  const CLOUD_ALPHA_MASK_ROWS = [
    [0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x5e00, 0x3f80, 0x3ff0, 0x0ff0, 0x07fc, 0x01fe, 0x0000, 0x0000, 0x0000, 0x0000],
    [0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0040, 0x0fe8, 0x1ffc, 0x7ffc, 0xffff, 0xffff, 0x0000, 0x0000, 0x0000, 0x0000],
    [0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0780, 0x07c0, 0x0ff0, 0x1ff8, 0x3ffc, 0x1ffd, 0x0ff0, 0x0180, 0x0000, 0x0000, 0x0000],
    [0x0100, 0x0380, 0x0f80, 0x1f80, 0x0fe0, 0x07e0, 0x07e0, 0x3ff8, 0x1ff8, 0x7ff8, 0x3ff0, 0x07c0, 0x0000, 0x0000, 0x0000, 0x0000],
    [0x0000, 0x0000, 0x0000, 0x0000, 0x1800, 0x3f00, 0x3c00, 0x3fe0, 0x1ff8, 0x031c, 0x000c, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000],
    [0x0000, 0x0000, 0x0000, 0x01c0, 0x03e0, 0x07e8, 0x1ff8, 0x3f7c, 0x3efe, 0x0cfc, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000],
  ];

  function buildScreenTexture() { screenTextureCtx.clearRect(0, 0, WIDTH, HEIGHT);
    screenTextureCtx.save();
    screenTextureCtx.globalAlpha = 0.08;
    screenTextureCtx.fillStyle = "#b5d0a8";
    for (let y = 1;
      y < HEIGHT;
      y += 4
    ) { screenTextureCtx.fillRect(0, y, WIDTH, 1);
    }
    screenTextureCtx.restore();
    const vignette = screenTextureCtx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.46, HEIGHT * 0.18,
        WIDTH * 0.5, HEIGHT * 0.46, WIDTH * 0.72);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(0.7, "rgba(0,0,0,0.08)");
    vignette.addColorStop(1, "rgba(0,0,0,0.6)");
    screenTextureCtx.fillStyle = vignette;
    screenTextureCtx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  buildScreenTexture();
  const CUT_START = window.RCIntroPresentation?.timing?.cuts[0] ?? 1.15;
  const CUT_END = (window.RCIntroPresentation?.timing?.motorStop ?? 4.77) - 0.12;
  const LINE_START = window.RCIntroPresentation?.timing?.lineStart ?? 5.25;
  const LINE_END = window.RCIntroPresentation?.timing?.lineEnd ?? 6.95;
  const MENU_TIME = window.RCIntroPresentation?.timing?.menu ?? 8.15;
  const PLAYER_STORY = { role: "associate product analyst on Joe's insurance-software product team",
    incitingIncident:
      "At 5:47 PM on release night, Joe assigns one last action item: carry a signed Night Order through the insurer's executive golf course to the far-side maintenance office.",
    reasonToCross:
      "The south service gate locks behind you, your task is already marked done, and the maintenance shed and drainage culvert are the only exits across the course.",
    stakes:
      "Joe has reclassified you as an unplanned dependency in his live course-optimization acceptance test.",
    courseConnection:
      "The insurer uses its executive golf course to pilot turf sensors as property-risk technology; Joe's Product Owner access controls its night schedules, gates, irrigation, lights, and maintenance telemetry.",
    evidence:
      "Unfiled Change Requests prove Joe knew the turf-telemetry pilot and its automated course controls were unsafe.",
  };
  const MENU_ITEMS = ["CHAPTERS", "SETTINGS", "START GAME"];
  const MENU_DESCRIPTIONS = ["Browse the chapters and choose where to play.",
    "Tune audio, captions, and camera motion.", "Play the selected chapter."];
  const MENU_ITEM_START_Y = 294;
  const PAUSE_ITEMS = ["Resume round", "How to play / settings", "Restart chapter", "Main menu"];
  const PAUSE_DESCRIPTIONS = ["Continue from the exact point where the audit stopped.",
    "Review the assignment and adjust presentation.", "Reset Hole 1 and begin again from the tee.",
    "Abandon this attempt and return to the main menu."];
  const PAUSE_WORLD_VEIL_ALPHA = 0.84;
  const PORTFOLIO_PANEL = { x: 558, y: 78, width: 650, height: 398, };
  const PORTFOLIO_CARD_Y = 146;
  const PORTFOLIO_CARD_WIDTH = 190;
  const PORTFOLIO_CARD_HEIGHT = 286;
  const PORTFOLIO_CARD_GAP = 16;
  const PERFORMANCE_STAMPS = [{ id: "clean_file", code: "C", shortName: "CLEAN", name: "CLEAN FILE",
      hint: "Escape without pursuit", qualifies: (result) =>
        result.cleanRun, }, { id: "field_recovery", code: "R", shortName: "RECLAIM",
      name: "FIELD RECOVERY", hint: "Reclaim a thrown ball and escape", qualifies: (result) =>
        result.ballsRecovered > 0, }, { id: "bunker_clause", code: "B", shortName: "BAIT",
      name: "BUNKER CLAUSE", hint: "Bait Joe into two bunkers", qualifies: (result) =>
        result.sandTrapCount >= 2, }, { id: "echo_breaker", code: "E", shortName: "ECHO",
      name: "ECHO BREAKER", hint: "Beat a compatible Course Echo", qualifies: (result) =>
        result.echoOvertaken, }];
  const SETTINGS_STORAGE_KEY = "rough-cut.settings.v1";
  const CAREER_STORAGE_KEY = "rough-cut.career.v1";
  const RUN_RULESET = "quality-reset-20261106";
  const SETTINGS_ROWS = [
    { id: "master", group: "audio", label: "MASTER MIX", key: "volume", type: "slider", min: 0, max: 1, step: 0.05 },
    { id: "ambience", group: "audio", label: "COURSE AMBIENCE", key: "ambienceVolume", type: "slider", min: 0, max: 1, step: 0.05 },
    { id: "mower", group: "audio", label: "JOE", key: "mowerVolume", type: "slider", min: 0, max: 1, step: 0.05 },
    { id: "effects", group: "audio", label: "GAMEPLAY EFFECTS", key: "effectsVolume", type: "slider", min: 0, max: 1, step: 0.05 },
    { id: "danger", group: "audio", label: "DANGER PULSE", key: "dangerVolume", type: "slider", min: 0, max: 1, step: 0.05 },
    { id: "mute", group: "audio", label: "MUTE ALL CHAPTERS", key: "muted", type: "toggle" },
    { id: "music", group: "audio", label: "HORROR SCORE", key: "musicVolume", type: "slider", min: 0, max: 1, step: 0.05 },
    { id: "subtitles", group: "presentation", label: "DIALOGUE SUBTITLES", key: "subtitles", type: "toggle" },
    { id: "subtitle_size", group: "presentation", label: "CAPTION SIZE", key: "subtitleSize", type: "slider", min: 0.8, max: 1.4, step: 0.1 },
    { id: "caption_background", group: "presentation", label: "CAPTION BACKDROP", key: "captionBackground", type: "slider", min: 0, max: 1, step: 0.1 },
    { id: "sound_captions", group: "presentation", label: "SOUND DESCRIPTIONS", key: "soundCaptions", type: "toggle" },
    { id: "threat_captions", group: "presentation", label: "THREAT CAPTIONS", key: "threatCaptions", type: "toggle" },
    { id: "reduced_motion", group: "presentation", label: "REDUCED CAMERA MOTION", key: "reducedMotion", type: "toggle" },
    { id: "effects_density", group: "presentation", label: "ATMOSPHERE DENSITY", key: "effectsDensity", type: "slider", min: 0.5, max: 1, step: 0.25 },
    { id: "navigation_contrast", group: "presentation", label: "HIGH-CONTRAST ROUTES", key: "highContrastNavigation", type: "toggle" },
    { id: "pursuit_intensity", group: "presentation", label: "JOE PRESSURE", key: "pursuitIntensity", type: "slider", min: 0.8, max: 1.2, step: 0.2 },
    { id: "look_sensitivity", group: "presentation", label: "CURRENT DEVICE LOOK", key: "lookSensitivity", type: "slider", min: 0.4, max: 1.8, step: 0.2 },
    { id: "invert_look", group: "presentation", label: "INVERT HORIZONTAL LOOK", key: "invertLook", type: "toggle" },
    { id: "stick_deadzone", group: "presentation", label: "STICK DEAD ZONE", key: "stickDeadzone", type: "slider", min: 0.1, max: 0.3, step: 0.05 },
    { id: "focused_hud", group: "presentation", label: "FOCUSED HUD", key: "focusedHud", type: "toggle" },
    { id: "clear_scenery", group: "presentation", label: "CLEAR PATH SCENERY", key: "clearScenery", type: "toggle" },
    { id: "screen_texture", group: "presentation", label: "GAMEPLAY SCANLINES", key: "screenTexture", type: "toggle" },
    { id: "ui_scale", group: "presentation", label: "GAMEPLAY TEXT SIZE", key: "uiScale", type: "slider", min: 1, max: 1.3, step: 0.1 },
    { id: "guided_hints", group: "presentation", label: "CONTEXTUAL COACHING", key: "guidedHints", type: "toggle" },
    { id: "free_look", group: "presentation", label: "HORIZONTAL FREE LOOK", key: "freeLook", type: "toggle" },
    {id:"clear_navigation",group:"presentation",label:"CLEAR NAVIGATION",key:"clearNavigation",type:"toggle"},
    { id: "brightness", group: "presentation", label: "BRIGHTNESS", key: "brightness", type: "slider", min: 0.8, max: 1.6, step: 0.1 },
    // Shared with the other chapters (preference-store.js): quality preset, film grain, controller rumble.
    { id: "graphics_quality", group: "presentation", label: "GRAPHICS QUALITY", key: "graphicsQualityIndex", type: "slider", min: 0, max: 3, step: 1 },
    { id: "film_grain", group: "presentation", label: "FILM GRAIN", key: "filmGrain", type: "toggle" },
    { id: "rumble", group: "presentation", label: "CONTROLLER RUMBLE", key: "rumble", type: "slider", min: 0, max: 1, step: 0.25 },
  ];
  const COURSE_MAP_ENABLED = true;
  const KEYBOARD_BINDING_ROWS = [{ id: "move_up", label: "MOVE FORWARD", defaultCode: "KeyW" },
    { id: "move_left", label: "MOVE LEFT", defaultCode: "KeyA" },
    { id: "move_down", label: "MOVE BACK", defaultCode: "KeyS" },
    { id: "move_right", label: "MOVE RIGHT", defaultCode: "KeyD" },
    { id: "sprint", label: "SPRINT", defaultCode: "ShiftLeft" },
    { id: "crouch", label: "CROUCH", defaultCode: "KeyC" },
    { id: "focus", label: "LISTENING FOCUS", defaultCode: "KeyR" },
    { id: "look_back", label: "LOOK BEHIND", defaultCode: "KeyQ" },
    { id: "interact", label: "INTERACT / RECLAIM", defaultCode: "KeyE" },
    { id: "chip", label: "AIM / CHIP", defaultCode: "Space" },
    { id: "controls", label: "COURSE MAP", defaultCode: "KeyH" }];
  const RESERVED_BINDING_CODES = new Set(["Escape", "KeyF", "Tab", "CapsLock", "MetaLeft", "MetaRight",
    "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
  const TOUCH_CONTROLS = { move: { x: 116, y: 594, radius: 78 }, lookBack: { x: 218, y: 502, radius: 30 },
    interact: { x: 1008, y: 568, radius: 38 }, aim: { x: 1106, y: 606, radius: 54 },
    focus: { x: 1201, y: 548, radius: 32 }, crouch: { x: 1008, y: 653, radius: 31 },
    sprint: { x: 1201, y: 650, radius: 36 }, pause: { x: 1160, y: 449, width: 88, height: 34 }, };
  const LANDSCAPE_TOUCH_CONTROLS=structuredClone(TOUCH_CONTROLS);
  let touchViewportKey='',touchScreenKey='';
  let preferencesStorageAvailable = true;
  let careerStorageAvailable = true;

  const assetLoading = { entries: [], requestedPhases: new Set(), errors: [], queue: [], activeLoads: 0,
    maxConcurrentLoads: 4, startedAt: performance.now(), };

  function startManagedImage(entry) { if (entry.status !== "pending" && entry.status !== "queued"
    ) { return;
    }
    entry.status = "loading";
    entry.startedAt = performance.now();
    assetLoading.activeLoads += 1;
    entry.image.src = entry.retries ? `${entry.src}${entry.src.includes("?") ? "&" : "?"}retry=${entry.retries}` : entry.src;
  }

  function pumpAssetQueue() { while (assetLoading.activeLoads <
        assetLoading.maxConcurrentLoads && assetLoading.queue.length > 0
    ) { const entry = assetLoading.queue.shift();
      startManagedImage(entry);
    }
  }

  function settleManagedImage(entry, status) { if (entry.status !== "loading") { return;
    }
    entry.status = status;
    entry.settledAt = performance.now();
    assetLoading.activeLoads = Math.max(0, assetLoading.activeLoads - 1);
    pumpAssetQueue();
    if ((entry.phase === "course" || entry.phase === "results"
      ) && gameplayAssetSummary().ready
    ) { window.setTimeout(() => { if (state.mode === "menu" && state.pendingCourseStart
        ) { enterFirstHoleGuide();
        }
      }, 0);
    }
  }

  const preparedImageSources = new WeakMap();
  let bitmapDecoder;

  function drawableImage(image) { return preparedImageSources.get(image) || image;
  }

  async function prepareManagedImage(entry) { const image = entry.image;
    try { await image.decode?.(); } catch { /* The load event still permits the normal image fallback. */ }
    let source = image;
    const unusedCourseRaster=entry.phase === "course" && window.RCScene3D && !RCScene3D.stats().error && new URLSearchParams(location.search).get('renderer') !== 'legacy';
    if (!unusedCourseRaster && typeof createImageBitmap === "function") { try {
        bitmapDecoder??=import('./bitmap-decoder.js');
        source=await (await bitmapDecoder).decodeBitmapOffThread(image.currentSrc||image.src,{});
      } catch {
        try { source = await createImageBitmap(image); } catch { /* Unsupported decoders retain the loaded image. */ }
      }
    }
    // Legacy atlas crops benefit from a materialized bitmap. The 3D scene owns
    // its texture uploads; preparing those unused legacy rasters duplicates work.
    preparedImageSources.set(image, source);
    entry.rasterPrepared = source !== image;
    image.dispatchEvent(new Event("rasterready"));
    settleManagedImage(entry, "loaded");
  }

  function managedImage(label, src, phase = "course") { const image = new Image();
    image.decoding = "async";
    image.fetchPriority = phase === "boot" ? "high" : "low";
    const entry = { label, src, phase, image, status: "pending", startedAt: null, settledAt: null,
      retries: 0, };
    image.addEventListener("load", () => prepareManagedImage(entry), { once: true });
    image.addEventListener("error", () => { if (entry.status !== "loading") return;
        if (entry.retries < 2) { entry.retries += 1;
          entry.status = "retrying";
          assetLoading.activeLoads = Math.max(0, assetLoading.activeLoads - 1);
          pumpAssetQueue();
          window.setTimeout(() => { entry.status = "queued";
            assetLoading.queue.push(entry);
            pumpAssetQueue();
          }, entry.retries * 500);
          return;
        }
        assetLoading.errors.push({ label, src, phase, });
        settleManagedImage(entry, "failed");
      });
    assetLoading.entries.push(entry);
    return image;
  }

  function loadAssetPhase(phase) { assetLoading.requestedPhases.add(phase);
    for (let index = 0;
      index < assetLoading.entries.length;
      index += 1
    ) { const entry = assetLoading.entries[index];
      if (entry.phase === phase && entry.status === "pending"
      ) {
        // The spatial renderer owns its source art. Keep only shared HUD/scare
        // images in this loader; legacy scenery is decoded on explicit fallback.
        if(phase === "boot" && entry.label === "opening" && window.RCIntroPresentation && window.RCCourseMenu){
          entry.status="deferred";continue;
        }
        if(phase === "course" && window.RCScene3D && !RCScene3D.legacy && !RCScene3D.stats().error && !["field kit","horror flash","screen tear"].includes(entry.label)){
          entry.status="deferred";continue;
        }
        entry.status = "queued";
        assetLoading.queue.push(entry);
      }
    }
    pumpAssetQueue();
  }

  function assetPhaseSummary(phase) { const entries = assetLoading.entries.filter(
        (entry) => entry.phase === phase && entry.status !== "deferred");
    const loaded = entries.filter((entry) => entry.status === "loaded").length;
    const failed = entries.filter((entry) => entry.status === "failed").length;
    const settled = loaded + failed;
    const total = entries.length;
    return { phase, requested: assetLoading.requestedPhases.has(phase), total, loaded, failed, settled,
      preparedRasters: entries.filter((entry) => entry.status === "loaded" && entry.rasterPrepared).length,
      imageFallbacks: entries.filter((entry) => entry.status === "loaded" && !entry.rasterPrepared).length,
      percent: total > 0
          ? Math.round(settled / total * 100)
          : 100, ready: total === 0 || (assetLoading.requestedPhases.has(phase) && settled === total
        ), };
  }

  function gameplayAssetSummary() { const course = assetPhaseSummary("course");
    const results = assetPhaseSummary("results");
    const total = course.total + results.total;
    const settled = course.settled + results.settled;
    return { total, settled, loaded: course.loaded + results.loaded, failed:
        course.failed + results.failed, preparedRasters: course.preparedRasters + results.preparedRasters,
      imageFallbacks: course.imageFallbacks + results.imageFallbacks, percent: total > 0
          ? Math.round(settled / total * 100)
          : 100, ready: course.ready && results.ready, };
  }

  const art = managedImage("opening", "./assets/optimized/rough-cut-opening.webp", "boot");
  const grassArt = managedImage("grass curtain", "./assets/optimized/rough-cut-grass-curtain.webp", "boot");
  const nightSkyArt = managedImage("night sky", "./assets/optimized/rough-cut-night-sky-v2.webp");
  const moonArt = managedImage("moon", "./assets/optimized/rough-cut-moon-v1.webp");
  const holeArt = managedImage("course ground", "./assets/optimized/rough-cut-course-ground-v4.webp");
  const cloudAtlasArt = managedImage("cloud atlas", "./assets/optimized/rough-cut-cloud-atlas-v2.webp");
  const distantTreeLineArt = managedImage("distant tree line", "./assets/optimized/rough-cut-distant-treeline-v1.webp");
  const distantClubhouseArt = managedImage("distant clubhouse", "./assets/optimized/rough-cut-distant-clubhouse-v1.webp");
  const farRidgeArt = managedImage("far ridge", "./assets/optimized/rough-cut-far-ridge-v1.webp");
  const distantVillasArt = managedImage("distant villas", "./assets/optimized/rough-cut-distant-villas-v1.webp");
  const estatePerimeterArt = managedImage("estate perimeter", "./assets/optimized/rough-cut-estate-perimeter-v2.webp");
  const rearServiceBoundaryArt = managedImage("rear service boundary", "./assets/optimized/rough-cut-rear-service-boundary-v1.webp");
  const southServiceGateArt = managedImage("south service gate", "./assets/optimized/rough-cut-south-service-gate-v1.webp");
  const signageAtlasArt = managedImage("signage", "./assets/optimized/rough-cut-signage-atlas-v1.webp");
  const bunkerAtlasArt = managedImage("bunkers", "./assets/optimized/rough-cut-bunker-atlas-v2.webp");
  const joeMowerArt = managedImage("Joe mower base", "./assets/optimized/joe-mower-v1.webp");
  const joeDirectionalArt = managedImage("Joe directional walk", "./assets/optimized/rough-cut-joe-walk-directions-v2.webp");
  const joeStateArt = managedImage("Joe directional states", "./assets/optimized/rough-cut-joe-state-directions-v1.webp");
  const joeMowerAnimatedArt = managedImage("Joe mower animation", "./assets/optimized/joe-mower-animated-v1.webp");
  const joeMowerErraticHeadArt = managedImage("Joe search animation", "./assets/optimized/joe-mower-erratic-head-v1.webp");
  const shadowJoeArt = managedImage("Shadow Joe", "./assets/optimized/rough-cut-shadow-joe-v1.webp");
  const horrorFlashJoeArt = managedImage("horror flash", "./assets/optimized/rough-cut-horror-flash-joe-v2.webp");
  const screenTearCourseArt = managedImage("screen tear", "./assets/optimized/rough-cut-screen-tear-course-v2.webp");
  const fieldKitArt = managedImage("field kit", "./assets/optimized/rough-cut-field-kit-v1.webp");
  const courseObstacleArt = managedImage("course obstacles", "./assets/optimized/rough-cut-course-obstacle-kit-v1.webp");
  const expandedCourseArt = managedImage("expanded course", "./assets/optimized/rough-cut-expanded-course-kit-v1.webp");
  const hedgeTunnelArt = managedImage("hedge tunnel", "./assets/optimized/rough-cut-hedge-tunnel-v1.webp");
  const maintenanceShedArt = managedImage("maintenance shed", "./assets/optimized/rough-cut-maintenance-shed-v2.webp");
  const shedDirectionalArt = managedImage("shed directional views", "./assets/optimized/rough-cut-shed-directions-v2.webp");
  // Real alpha cutouts preserve roof edges with a common ground anchor.
  const SHED_DIRECTION_CELLS = [{ x: 123, y: 40, width: 720, height: 450, gable: false },
    { x: 948, y: 40, width: 455, height: 450, gable: true },
    { x: 108, y: 525, width: 746, height: 451, gable: false },
    { x: 948, y: 531, width: 454, height: 445, gable: true }];
  const hedgeHideArt = managedImage("hedge hide", "./assets/optimized/rough-cut-hedge-hide-v2.webp");
  const stoneCoverArt = managedImage("stone cover", "./assets/optimized/rough-cut-stone-cover-v2.webp");
  const serviceCartArt = managedImage("service cart", "./assets/optimized/rough-cut-service-cart-v2.webp");
  const cartDirectionalArt = managedImage("cart directional views", "./assets/optimized/rough-cut-cart-directions-v1.webp");
  const deadGreenSceneryArt = managedImage("dead green scenery", "./assets/optimized/rough-cut-dead-green-kit-v1.webp");
  const foregroundFringeArt = managedImage("foreground fringe", "./assets/optimized/rough-cut-foreground-fringe-v1.webp");
  const defeatArt = managedImage("defeat tableau", "./assets/optimized/rough-cut-joe-capture-v1.webp", "results");
  const shedEscapeTableauArt = managedImage("shed escape tableau", "./assets/optimized/rough-cut-shed-escape-tableau-v1.webp", "results");
  const drainEscapeTableauArt = managedImage("drain escape tableau", "./assets/optimized/rough-cut-drain-escape-tableau-v1.webp", "results");
  const joeExpressionArt = managedImage("Joe expressions", "./assets/optimized/rough-cut-joe-expressions-v1.webp", "results");
  const drainArt = managedImage("drain culvert", "./assets/optimized/rough-cut-drain-culvert-v1.webp");
  const pathLanternArt = managedImage("path lanterns", "./assets/optimized/rough-cut-path-lantern-atlas-v1.webp");
  const interactablePropArt = managedImage("interactable props", "./assets/optimized/rough-cut-interactable-props-v1.webp");
  const courseMechanicsArt = managedImage("course mechanics", "./assets/optimized/rough-cut-course-mechanics-atlas-v1.webp");
  const nightOrderObjectiveArt = managedImage("Night Order objectives", "./assets/optimized/rough-cut-night-order-objectives-v1.webp");
  const turfEvidenceArt = managedImage("turf evidence", "./assets/optimized/rough-cut-turf-evidence-atlas-v1.webp");
  const courseClutterArt = managedImage("course clutter", "./assets/optimized/rough-cut-course-clutter-v1.webp");
  const courseVergeArt = managedImage("course verge", "./assets/optimized/rough-cut-verge-atlas-v1.webp");
  const courseBoundaryKitArt = managedImage("course boundary", "./assets/optimized/rough-cut-course-boundary-kit-v1.webp");
  const footingHazardArt = managedImage("footing hazards", "./assets/optimized/rough-cut-footing-hazards-v1.webp");
  const wetTurfArt = managedImage("wet turf", "./assets/optimized/rough-cut-wet-turf-atlas-v1.webp");
  const movingGolfBallArt = managedImage("moving golf ball", "./assets/optimized/rough-cut-moving-golf-ball-atlas-v1.webp");
  const courseEchoArt = managedImage("Course Echo", "./assets/optimized/rough-cut-course-echo-atlas-v1.webp");
  loadAssetPhase("boot");
  const grassBuffer = document.createElement("canvas");
  grassBuffer.width = WIDTH;
  grassBuffer.height = HEIGHT;
  const grassCtx = grassBuffer.getContext("2d");
  const COURSE_CAMERA = { horizonY: 282, nearPlane: 8, focalPixels: 1800, cameraHeightMeters: 1.65,
    worldUnitMeters: 0.12, referencePixelsPerMeter: 50, lateralWalkPixels: 68, lateralSprintPixels: 88,
    lateralCrouchPixels: 42, lateralFocusPixels: 32, lateralResponse: 9.2, lateralReturnResponse: 6.8,
    viewportShiftRatio: 0.5, reducedViewportShiftRatio: 0.32, maxRollRadians: 0.009,
    sprintRollRadians: 0.012, };
  const SIGHT_COVER_MIN_HEIGHT_METERS = 2.05;
  const SIGHT_COVER_FOOTPRINT_WIDTH = 1.82;
  const SIGHT_COVER_OCCLUSION_DISTANCE = 34;

  function freshCourseCameraMotion() { return { requestedLateralInput: 0, lateralInput: 0,
      lateralAcceptance: 1, offsetX: 0, targetOffsetX: 0, roll: 0, targetRoll: 0, response: 0, };
  }

  function freshLookBackState() { return { amount: 0, target: 0, held: false, direction: -1,
      previousHeld: false, glances: 0, };
  }

  function effectQualityScale() { const preferenceScale = Number.isFinite(state.effectsDensity)
        ? state.effectsDensity
        : 1;
    if (state.reducedMotion) { return 0.48 * preferenceScale;
    }
    if (runtimePerformance.tier === "low"
    ) { return 0.46 * preferenceScale;
    }
    if (runtimePerformance.tier === "balanced"
    ) { return 0.72 * preferenceScale;
    }
    return preferenceScale;
  }

  function recordRenderPerformance(renderMs) { const performanceState = runtimePerformance;
    const previousTier = performanceState.tier;
    performanceState.lastRenderMs = renderMs;
    performanceState.maxRenderMs = Math.max(performanceState.maxRenderMs, renderMs);
    performanceState.renderSamples.push(renderMs);
    if (performanceState.renderSamples
        .length > 240
    ) { performanceState.renderSamples
        .shift();
    }
    if (renderMs > 24) { performanceState.renderLongFrames += 1;
    }
    performanceState.renderAverageMs = lerp(performanceState
          .renderAverageMs, renderMs, 0.045);
    performanceState.renderedFrames += 1;
    if (performanceState
        .renderAverageMs > 15.2
    ) { performanceState.slowFrames += 1;
      performanceState.recoveryFrames = 0;
    } else if (performanceState
        .renderAverageMs < 9.4
    ) { performanceState
        .recoveryFrames += 1;
      performanceState.slowFrames = Math.max(0, performanceState.slowFrames -
            2);
    } else { performanceState.slowFrames = Math.max(0, performanceState.slowFrames -
            1);
      performanceState.recoveryFrames = 0;
    }
    if (performanceState.slowFrames > 24
    ) { performanceState.tier = performanceState.tier === "high"
          ? "balanced"
          : "low";
      performanceState.slowFrames = 0;
    } else if (performanceState.recoveryFrames >
        360 && performanceState.tier === "low" && performanceState
        .presentationAverageMs < 20
    ) { performanceState.tier = "balanced";
      performanceState.recoveryFrames = 0;
    }
    if (previousTier !== performanceState.tier
    ) { performanceState.tierChanges += 1;
      performanceState.lastTierChangeFrame = performanceState.renderedFrames;
    }
    recordGameplayRuntimeHealth(renderMs);
  }

  function recordPresentationPerformance(intervalMs) { if (intervalMs <= 0 || intervalMs > 100
    ) { return;
    }
    const previousTier = runtimePerformance.tier;
    runtimePerformance.maxPresentationMs = Math.max(runtimePerformance
          .maxPresentationMs, intervalMs);
    runtimePerformance
      .presentationSamples.push(intervalMs);
    if (runtimePerformance
        .presentationSamples.length >
      240
    ) { runtimePerformance
        .presentationSamples.shift();
    }
    if (intervalMs > 34) { runtimePerformance
        .presentationLongFrames += 1;
    }
    runtimePerformance
      .lastPresentationMs = intervalMs;
    runtimePerformance
      .presentationAverageMs = lerp(runtimePerformance
          .presentationAverageMs, intervalMs, 0.06);
    if (runtimePerformance
        .presentationAverageMs > 23.5
    ) { runtimePerformance
        .presentationSlowFrames += 1;
    } else { runtimePerformance
        .presentationSlowFrames = Math.max(0, runtimePerformance
              .presentationSlowFrames -
            2);
    }
    if (runtimePerformance
          .presentationSlowFrames >
        12 && runtimePerformance.tier !== "low"
    ) { runtimePerformance.tier = "low";
      runtimePerformance
        .presentationSlowFrames = 0;
      runtimePerformance
        .recoveryFrames = 0;
    }
    if (previousTier !== runtimePerformance.tier
    ) { runtimePerformance.tierChanges += 1;
      runtimePerformance.lastTierChangeFrame = runtimePerformance.renderedFrames;
    }
  }

  function performancePercentile(samples, percentile) { if (samples.length === 0) { return 0;
    }
    const sorted = samples
      .slice()
      .sort((a, b) => a - b);
    const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * percentile) - 1));
    return sorted[index];
  }

  /**
   * Records bounded per-zone timing and transient-resource high-water marks.
   * This keeps long-course regressions attributable without adding work to
   * gameplay systems or retaining unbounded histories.
   */
  function recordGameplayRuntimeHealth(renderMs) { if (runtimePerformance.window !== "gameplay" ||
      state.mode !== "first_hole" || !state.hole
    ) { return;
    }
    const zoneId = courseZoneAt(state.player.y).id;
    let zone = runtimePerformance
        .zonePerformance[zoneId];
    if (!zone) { zone = { frames: 0, totalRenderMs: 0, maxRenderMs: 0, longFrames: 0, samples: [], };
      runtimePerformance
        .zonePerformance[zoneId] = zone;
    }
    zone.frames += 1;
    zone.totalRenderMs += renderMs;
    zone.maxRenderMs = Math.max(zone.maxRenderMs, renderMs);
    zone.longFrames += renderMs > 24 ? 1 : 0;
    zone.samples.push(renderMs);
    if (zone.samples.length > 120) { zone.samples.shift();
    }

    const counts = { worldEffects: state.hole.worldEffects.length, worldParticles:
        state.hole.worldParticles.length, screenParticles: state.hole.screenParticles.length,
      groundResponses: state.hole.groundResponses.length, turfMarks: state.hole.turfMarks.length,
      captions: state.hole.captions.length, recoverableBalls: state.hole.recoverableBalls.length,
      layeredEntities: layeredCourseEntityCount, atlasCells: atlasCellCache.size, };
    const names = Object.keys(counts);
    for (let index = 0;
      index < names.length;
      index += 1
    ) { const name = names[index];
      runtimePerformance
        .resourceHighWater[name] = Math.max(runtimePerformance
            .resourceHighWater[name] || 0, counts[name]);
    }
  }

  /**
   * Produces compact, bounded timing summaries for release diagnostics.
   */
  function zonePerformanceSummary() { return COURSE_ZONES.map((zone) => { const sample =
        runtimePerformance
          .zonePerformance[zone.id];
      if (!sample) { return { id: zone.id, frames: 0, averageRenderMs: 0, p95RenderMs: 0, maxRenderMs: 0,
          longFrames: 0, };
      }
      return { id: zone.id, frames: sample.frames, averageRenderMs: Number((sample.totalRenderMs /
            Math.max(1, sample.frames)
          ).toFixed(2)), p95RenderMs: Number(performancePercentile(sample.samples, 0.95).toFixed(2)),
        maxRenderMs: Number(sample.maxRenderMs.toFixed(2)), longFrames: sample.longFrames, };
    });
  }

  function beginGameplayPerformanceWindow() { runtimePerformance.startupSnapshot = { renderedFrames:
        runtimePerformance.renderedFrames, maxRenderMs: Number(runtimePerformance.maxRenderMs.toFixed(2,
        )), p95RenderMs: Number(performancePercentile(runtimePerformance.renderSamples, 0.95,
        ).toFixed(2)), maxPresentationMs: Number(runtimePerformance.maxPresentationMs.toFixed(2)),
      assetFailures: assetLoading.errors.length, };
    runtimePerformance.window = "gameplay";
    runtimePerformance.renderAverageMs = 4;
    runtimePerformance.lastRenderMs = 0;
    runtimePerformance.presentationAverageMs = TARGET_FRAME_MS;
    runtimePerformance.maxRenderMs = 0;
    runtimePerformance.maxPresentationMs = TARGET_FRAME_MS;
    runtimePerformance.renderLongFrames = 0;
    runtimePerformance.presentationLongFrames = 0;
    runtimePerformance.renderSamples.length = 0;
    runtimePerformance.presentationSamples.length = 0;
    runtimePerformance.slowFrames = 0;
    runtimePerformance.recoveryFrames = 0;
    runtimePerformance.presentationSlowFrames = 0;
    runtimePerformance.tierChanges = 0;
    runtimePerformance.lastTierChangeFrame = runtimePerformance.renderedFrames;
    runtimePerformance.tier = "balanced";
    runtimePerformance.zonePerformance = {};
    runtimePerformance.resourceHighWater = {};
  }
  const JOE_SOURCE = { x: 265, y: 70, width: 478, height: 1420, heightMeters: 1.95 };
  const JOE_ANIMATION_FRAME_SIZE = 192;
  const JOE_ANIMATIONS = { patrol: { art: joeMowerAnimatedArt, fps: 3.4,
      sequence: [0, 0, 3, 3, 5, 5, 9, 9], name: "measured_mow", }, investigate: {
      art: joeMowerErraticHeadArt, fps: 5.2, sequence: [0, 3, 3, 8, 8, 9, 4, 4, 5, 0],
      name: "evidence_check", }, search: { art: joeMowerErraticHeadArt, fps: 6.4,
      sequence: [0, 1, 1, 7, 7, 9, 2, 3, 8, 8, 5, 0], name: "erratic_search", }, chase: {
      art: joeMowerErraticHeadArt, fps: 10.5, sequence: [0, 1, 2, 4, 5, 6, 7, 8, 9, 3],
      name: "scope_escalation", }, };
  const JOE_ANIMATION_FRAME_CELLS = Array.from({ length: 10 }, (_, frame) => ({ x: frame *
          JOE_ANIMATION_FRAME_SIZE, y: 0, width: JOE_ANIMATION_FRAME_SIZE, height:
          JOE_ANIMATION_FRAME_SIZE, }));
  const BASE_JOE_CAPTURE_LINES = [
    { id: "scope", expression: 0, tone: "SATISFIED", lines: ["I moved this course into scope.", "You moved into my path."] },
    { id: "acceptance", expression: 1, tone: "DISAPPOINTED", lines: ["You missed the acceptance criteria.", "I did not."] },
    { id: "grass_compliance", expression: 5, tone: "FINAL", lines: ["The grass is compliant.", "You are not."] },
    { id: "stakeholder", expression: 0, tone: "PROFESSIONAL", lines: ["Consider this your final", "stakeholder review."] },
    { id: "consistent_cut", expression: 1, tone: "CRITICAL", lines: ["The sprint goal was", "a consistent cut."] },
    { id: "alignment", expression: 3, tone: "COACHING", lines: ["Good effort.", "Terrible alignment."] },
    { id: "edge_case", expression: 4, tone: "DELIGHTED", lines: ["You found the edge case.", "I found you."] },
    { id: "sprint", expression: 5, tone: "FINAL", lines: ["This sprint", "ends here."] },
    { id: "backlog", expression: 0, tone: "SATISFIED", lines: ["The backlog had", "one item left: you."] },
    { id: "circle_back", expression: 3, tone: "HELPFUL", lines: ["We can circle back", "after I finish this row."] },
    { id: "roadmap", expression: 1, tone: "DISAPPOINTED", lines: ["You treated my roadmap", "like a suggestion."] },
    { id: "accounted", expression: 5, tone: "METHODICAL", lines: ["Every blade accounted for.", "Every dependency too."] },
    { id: "approved", expression: 1, tone: "REJECTED", lines: ["That route", "was never prioritized."] },
    { id: "pattern", expression: 0, tone: "SATISFIED", lines: ["You should have stayed", "inside the delivery plan."] },
    { id: "quiet", expression: 5, tone: "CALM", lines: ["The course is quiet", "when everyone follows process."] },
    { id: "variance", expression: 2, tone: "ENTHUSIASTIC", lines: ["I love golf.", "I tolerate variance."] },
    { id: "under_par", expression: 3, tone: "AMUSED", lines: ["You're under par", "and out of options."] },
    { id: "handoff", expression: 0, tone: "SATISFIED", lines: ["I call that", "a clean handoff."] },
    { id: "blockers", expression: 4, tone: "DELIGHTED", lines: ["No blockers now.", "Excellent."] },
    { id: "definition", expression: 1, tone: "DISAPPOINTED", lines: ["Your escape lacked", "a definition of done."] },
    { id: "retrospective", expression: 3, tone: "COACHING", lines: ["Let's put this miss", "in the retrospective."] },
    { id: "stakeholders", expression: 2, tone: "DELIGHTED", lines: ["The stakeholders", "are going to love this."] },
    { id: "grass_told", expression: 0, tone: "KNOWING", lines: ["I knew the grass", "would tell me."] },
    { id: "footprints", expression: 1, tone: "OFFENDED", lines: ["You left defects", "in my best increment."] },
    { id: "change_request", expression: 3, tone: "HELPFUL", lines: ["Next time,", "submit the change request."] },
    { id: "improvement", expression: 5, tone: "FINAL", lines: ["There is always room for improvement.", "Just not tonight."] },
    { id: "escalated", expression: 4, tone: "EXCITED", lines: ["You ran.", "The priority escalated."] },
    { id: "owner", expression: 0, tone: "CERTAIN", lines: ["One product.", "One owner."] },
    { id: "remembers", expression: 5, tone: "QUIET", lines: ["The fairway", "remembers every increment."] },
    { id: "par", expression: 2, tone: "GOLF LOGIC", lines: ["Par is a target.", "Done is non-negotiable."] },
    { id: "refinement", expression: 3, tone: "HELPFUL", lines: ["We refined this route.", "You were not invited."] },
    { id: "velocity", expression: 4, tone: "IMPRESSED", lines: ["Excellent velocity.", "Wrong direction."] },
    { id: "capacity", expression: 1, tone: "CRITICAL", lines: ["You exceeded capacity.", "I corrected it."] },
    { id: "dependency", expression: 0, tone: "PROFESSIONAL", lines: ["Your escape had", "an unmanaged dependency."] },
    { id: "story_points", expression: 2, tone: "DELIGHTED", lines: ["I gave that chase", "thirteen story points."] },
    { id: "standup", expression: 3, tone: "COACHING", lines: ["Save it for standup.", "You are still blocked."] },
    { id: "ready", expression: 1, tone: "REJECTED", lines: ["You were never", "definition-of-ready."] },
    { id: "increment", expression: 5, tone: "FINAL", lines: ["This is the final", "course increment."] },
    { id: "demo", expression: 2, tone: "ENTHUSIASTIC", lines: ["Perfect timing.", "The demo starts now."] },
    { id: "priority", expression: 0, tone: "CERTAIN", lines: ["I reordered the backlog.", "You came first."] },
    { id: "technical_debt", expression: 4, tone: "DELIGHTED", lines: ["I found the technical debt.", "It was hiding in the rough."] },
    { id: "scope_creep", expression: 1, tone: "OFFENDED", lines: ["You call it escape.", "I call it scope creep."] },
    { id: "release", expression: 5, tone: "FINAL", lines: ["The release is locked.", "So are the gates."] },
    { id: "epic", expression: 2, tone: "AMUSED", lines: ["That was an epic.", "This is the closeout."] },
    { id: "user_story", expression: 3, tone: "COACHING", lines: ["As a trespasser,", "you should have stayed home."] },
    { id: "mvp", expression: 0, tone: "SATISFIED", lines: ["Minimum viable escape.", "Maximum visible failure."] },
    { id: "backlog_hygiene", expression: 1, tone: "CRITICAL", lines: ["I maintain backlog hygiene.", "And fairway hygiene."] },
    { id: "release_train", expression: 4, tone: "EXCITED", lines: ["You missed the release train.", "The mower was on time."] },
    { id: "value", expression: 0, tone: "PROFESSIONAL", lines: ["I maximize value.", "You reduced the cut quality."] },
    { id: "product_goal", expression: 5, tone: "FINAL", lines: ["The product goal is simple:", "leave no rough behind."] },
  ];
  const BASE_JOE_STATE_BARKS = { patrol: ["Back to the plan.", "Variance resolved.",
      "Every blade in scope.", "The course is behaving again.", "The backlog is healthy.",
      "Increment accepted.", "Velocity restored.", "Roadmap remains intact.",
      "Definition of done: immaculate.", "No stakeholder surprises."], investigate: [
      "That was not in the plan.", "I heard a scope change.", "Someone moved my grass.",
      "This course has standards.", "That sound needs an owner.", "I can see the variance.",
      "New dependency identified.", "That was not definition-of-ready.",
      "I did not prioritize that noise.", "Unplanned work detected.", "This needs refinement.",
      "Who changed the acceptance criteria?"], search: ["Let's circle back.", "The rough keeps receipts.",
      "You missed a patch.", "I have time for follow-up.", "The fairway always tells me.",
      "This is still in review.", "You are blocking the sprint goal.", "I am updating the roadmap.",
      "We will resolve this in standup.", "The backlog does not forget.",
      "Technical debt hides everywhere.", "I own the next decision."], chase: [
      "Stop moving the goalposts!", "This sprint is mine!", "You are off course!",
      "No unapproved shortcuts!", "Your variance is escalating!", "I own this fairway!",
      "Let's close this action item!", "You skipped the review!", "You are unplanned scope!",
      "Acceptance criteria are not optional!", "I just raised the priority!",
      "This release has no rollback!", "You are blocking delivery!", "We are closing this epic!"], };
  // Lines for Night Order's dread beats. tools/build-joe-voice.mjs voices them.
  const JOE_DREAD_LINES = { wait: "I'll wait here.",
    keys: "I can hear your keys.", };
  const JOE_DIALOGUE_LIBRARY = window
      .ROUGH_CUT_JOE_DIALOGUE || { captureLines: [], stateBarks: {}, contextBarks: {},
      capturePackCount: 0, };
  const JOE_CAPTURE_LINES = [...BASE_JOE_CAPTURE_LINES, ...JOE_DIALOGUE_LIBRARY
      .captureLines];
  const JOE_STATE_BARKS = {};
  for (const mode of ["patrol", "investigate", "search", "chase"]
  ) { JOE_STATE_BARKS[mode] = [...(BASE_JOE_STATE_BARKS[mode
        ] || []
      ), ...(JOE_DIALOGUE_LIBRARY
          .stateBarks[mode] || []
      )];
  }
  const JOE_CONTEXT_BARKS = JOE_DIALOGUE_LIBRARY
      .contextBarks;
  const JOE_CAPTURE_HISTORY_LIMIT = 18;
  const JOE_BARK_HISTORY_LIMIT = 12;
  const JOE_BARK_COLLISION_MIN_RESUME_SECONDS = 0.72;
  const JOE_BARK_COLLISION_SETTLE_SECONDS = 0.12;
  const JOE_BARK_COLLISION_RESUME_FADE_SECONDS = 0.16;
  const JOE_AWARD_QUEUED_BARK_CONTEXTS = new Set(["change_request", "sprint_review",
      "night_order_audit_bell", "night_order_field_log", "night_order_release_review", "counter_route",
      "blindside_transfer", "ball_recovery", "practice_shot", "status_request"]);
  const JOE_STATE_BARK_COUNT = Object.values(JOE_STATE_BARKS).reduce((total, lines) =>
        total + lines.length, 0);
  const JOE_CONTEXT_BARK_COUNT = Object.values(JOE_CONTEXT_BARKS).reduce((total, lines) =>
        total + lines.length, 0);
  const JOE_DIALOGUE_VARIANT_COUNT = JOE_CAPTURE_LINES.length + JOE_STATE_BARK_COUNT +
    JOE_CONTEXT_BARK_COUNT;
  const CLOUD_ATLAS_CELL = 512;
  const CLOUD_INSTANCES = [
    { cell: 0, x: -180, y: -130, width: 520, speed: 3.1, parallax: 0.05, alpha: 0.27, phase: 0.2 },
    { cell: 4, x: 360, y: -70, width: 430, speed: 4.3, parallax: 0.07, alpha: 0.24, phase: 1.7 },
    { cell: 1, x: 790, y: -140, width: 570, speed: 2.4, parallax: 0.04, alpha: 0.25, phase: 2.9 },
    { cell: 5, x: 1060, y: -50, width: 390, speed: 5.6, parallax: 0.1, alpha: 0.22, phase: 4.1 },
    { cell: 2, x: 90, y: -80, width: 360, speed: 6.8, parallax: 0.12, alpha: 0.19, phase: 5.3 },
    { cell: 3, x: 610, y: 35, width: 330, speed: 4.9, parallax: 0.09, alpha: 0.18, phase: 3.4 },
    { cell: 0, x: 1240, y: -20, width: 300, speed: 7.7, parallax: 0.14, alpha: 0.16, phase: 6.2 },
    { cell: 5, x: -520, y: 0, width: 310, speed: 5.2, parallax: 0.11, alpha: 0.17, phase: 0.9 },
    { cell: 2, x: -40, y: 34, width: 470, speed: 2.1, parallax: 0.035, alpha: 0.11, phase: 2.2 },
    { cell: 1, x: 480, y: 74, width: 410, speed: 8.2, parallax: 0.18, alpha: 0.12, phase: 4.8 },
    { cell: 4, x: 990, y: 42, width: 490, speed: 6.9, parallax: 0.16, alpha: 0.11, phase: 5.7 }];
  const TREE_LINE_SOURCE = { x: 9, y: 373, width: 1650, height: 347 };
  const CLUBHOUSE_SOURCE = { x: 87, y: 289, width: 1516, height: 449 };
  const MOON_SOURCE = { x: 218, y: 192, width: 830, height: 840 };
  const FAR_RIDGE_SOURCE = { x: 0, y: 600, width: 1672, height: 341 };
  const DISTANT_VILLAS_SOURCE = { x: 0, y: 490, width: 1672, height: 210 };
  const ESTATE_PERIMETER_SOURCE = { x: 0, y: 200, width: 2172, height: 320, };
  const REAR_SERVICE_BOUNDARY_SOURCE = { x: 0, y: 206, width: 2172, height: 342, };
  const BUNKER_ATLAS_SOURCES = [{ x: 18, y: 176, width: 395, height: 397 },
    { x: 435, y: 185, width: 488, height: 397 }, { x: 934, y: 171, width: 373, height: 422 },
    { x: 1334, y: 237, width: 384, height: 303 }, { x: 1728, y: 170, width: 426, height: 424 }];
  const SHADOW_JOE_SOURCE = { x: 232, y: 42, width: 547, height: 1476, };
  const JOE_EXPRESSION_CELL = 512;
  const DRAIN_SOURCE = { x: 145, y: 150, width: 1384, height: 700, heightMeters: 2.35 };
  const SOUTH_SERVICE_GATE_SOURCE = { x: 0, y: 32, width: 1759, height: 855, heightMeters: 5.6, };

  /**
   * Keeps optional Clean Break coaching out of immediate survival lanes, but
   * names why it is waiting so the lesson can resume instead of expiring.
   */
  function fieldSignalBreakawayMissFocusDefers(focus) { return ["final_filing", "emergency_appeal",
      "status_request", "golf_aim", "pursuit", "nerve_hold", "practice_correction", "active_distraction",
      "cut_trace", "listening_search", "cadence_read", "counter_route", "crosswind", "risk_premium",
      "delivery_award", "opening_briefing", "blindside_transfer", "trail_evidence"].includes(focus);
  }

  function fieldSignalBreakawayMissDeferredBy() { const hole = state.hole;
    const feedback = hole?.fieldSignalBreakaway;
    if (!feedback?.lastFeedback || feedback.feedbackTimer <= 0
    ) { return null;
    }
    const focus = activeHudPresentationFocus();
    if (fieldSignalBreakawayMissFocusDefers(focus)
    ) { return focus;
    }
    if (activeFootingNavigationOverride()
    ) { return "slow_footing";
    }
    if (collisionStateBannerRelationship()
        .ownsImmediateSignalLane
    ) { return "collision_contact";
    }
    if (hole.predatorTactics?.active
    ) {
      return `predator_${hole.predatorTactics.active}`;
    }
    if (rebuildChoicePresentation()) {
      // Direct choices own this channel; do not stack the legacy prompt beneath them.
    } else if (fieldInteractionPromptOwnsBottomRail()
    ) { return "interaction_prompt";
    }
    return null;
  }

  function fieldSignalBreakawayMissCanPresent() { return Boolean(state.hole
        ?.fieldSignalBreakaway
        ?.feedbackTimer > 0 && state.hole.fieldSignalBreakaway
        .lastFeedback && !fieldSignalBreakawayMissDeferredBy());
  }

  /**
   * Keeps an earned Clean Break payoff beneath immediate survival/action
   * owners. Unlike the general Delivery card, the reward lesson returns to the
   * bottom rail after danger yields instead of spending its timer offscreen.
   */
  function fieldSignalBreakawayRewardDeferredBy() { const hole = state.hole;
    const reward = hole?.fieldSignalBreakaway;
    if (!reward?.rewardMessage || reward.rewardTimer <= 0
    ) { return null;
    }
    const focus = activeHudPresentationFocus();
    if (["final_filing", "emergency_appeal", "status_request", "golf_aim", "pursuit", "nerve_hold",
        "practice_correction", "active_distraction", "cut_trace", "listening_search", "cadence_read",
        "counter_route", "crosswind", "risk_premium", "opening_briefing", "blindside_transfer",
        "trail_evidence"].includes(focus)
    ) { return focus;
    }
    if (activeFootingNavigationOverride()
    ) { return "slow_footing";
    }
    if (collisionStateBannerRelationship()
        .ownsImmediateSignalLane
    ) { return "collision_contact";
    }
    if (hole.predatorTactics?.active
    ) {
      return `predator_${hole.predatorTactics.active}`;
    }
    if (rebuildChoicePresentation()) {
      // Direct choices own this channel; do not stack the legacy prompt beneath them.
    } else if (fieldInteractionPromptOwnsBottomRail()
    ) { return "interaction_prompt";
    }
    return null;
  }

  /** Describes whether the queued Clean Break success lesson can render. */
  function fieldSignalBreakawayRewardPresentation(reward, deferredBy = null) { const active = Boolean(
      reward?.rewardMessage && reward.rewardTimer > 0);
    return { active, visible: active && !deferredBy, deferredBy: active
          ? deferredBy
          : null, timingPaused: active && Boolean(deferredBy), message: active
          ? reward.rewardMessage
          : "", remainingSeconds: active
          ? Number(reward.rewardTimer.toFixed(2))
          : 0, gameplayEffect: "none", presentation:
        "earned_clean_break_lesson_queues_beneath_urgent_survival_then_resumes_for_its_full_remaining_duration",
      rule: "danger_keeps_priority_without_erasing_the_mastery_payoff", };
  }

  /** Gives an earned Clean Break a calm success frame instead of danger trim. */
  function fieldSignalBreakawayRailPresentation(rewardVisible, missVisible) { const tone = rewardVisible
      ? "clean_break_success"
      : missVisible
        ? "clean_break_miss"
        : "ordinary_consequence";
    return { tone, backgroundColor: rewardVisible
          ? "rgba(2,14,9,0.94)"
          : "rgba(2,8,4,0.9)", borderColor: rewardVisible
          ? "#78cfa5"
          : "#d87532", innerBorderColor: rewardVisible
          ? "rgba(120,207,165,0.34)"
          : null, textColor: rewardVisible
          ? "#d8f3df"
          : "#f1e7c9", gameplayEffect: "none", rule:
        "earned_clean_break_uses_mint_success_hierarchy_while_misses_and_ordinary_consequences_keep_danger_trim",
    };
  }

  function fieldSignalBreakawayRewardCanPresent() { return fieldSignalBreakawayRewardPresentation(
      state.hole
        ?.fieldSignalBreakaway, fieldSignalBreakawayRewardDeferredBy()).visible;
  }

  function activeFieldSignalBreakawayRewardPresentation() { const presentation =
      fieldSignalBreakawayRewardPresentation(state.hole
          ?.fieldSignalBreakaway, fieldSignalBreakawayRewardDeferredBy());
    return presentation.active
      ? presentation
      : null;
  }

  function holeMessageForPresentation() { return levelOneMessage(rawHoleMessageForPresentation());
  }

  function rawHoleMessageForPresentation() { const hole = state.hole;
    if (fieldSignalBreakawayRewardCanPresent()
    ) { return hole.fieldSignalBreakaway
        .rewardMessage;
    }
    if (fieldSignalBreakawayMissCanPresent()
    ) { return hole.fieldSignalBreakaway
        .lastFeedback.message;
    }
    if (!hole || hole.messageTimer <= 0) { return "";
    }
    if ((hole.joe.mode === "chase" || hole.hasLineOfSight) && FIELD_NOTES.some(note=>hole.message.startsWith(note.title))) {
      return "FIELD NOTE SAVED // READ IT LATER IN PAUSE > FIELD JOURNAL";
    }
    if (hole.message?.startsWith("SLOW FOOTING") && activeFootingNavigationOverride()) {
      return `SLOW FOOTING // ${activeFootingNavigationOverride().instruction} TO FIRM GROUND`;
    }
    const breakaway = activeFieldActionBreakaway();
    if (fieldBreakawayHoldOwnsBottomRail(breakaway)
    ) { return "";
    }
    if (falseRetreatSnapbackActive() && hole.message?.startsWith("JOE RECOMMITS")
    ) { return falseRetreatSnapbackActionCopy();
    }
    if (hole.predatorTactics?.active === "cover_shred" && hole.predatorTactics.escapePlan &&
      hole.message?.startsWith(
        "COVER SHRED //",
      )
    ) { return coverShredEscapeActionCopy();
    }
    if (interactionRejectionOwnsBottomRail()) {
      return `BLOCKED // ${hole.message}`;
    }
    const zone = courseZoneAt(state.player.y);
    if (hole.zoneBannerTimer > 0 && activeHudPresentationFocus() === "zone_arrival" &&
      hole.message === zone.cue
    ) { const dividerIndex = hole.message.indexOf("—");
      if (dividerIndex >= 0) { const contextualCue = hole.message
          .slice(dividerIndex + 1)
          .trim();
        return contextualCue.length > 0
          ? contextualCue[0].toUpperCase() + contextualCue.slice(1)
          : contextualCue;
      }
    }
    return hole.message;
  }

  function fieldInteractionPromptOwnsBottomRail() { const hole = state.hole;
    return Boolean(hole?.prompt && !interactionRejectionOwnsBottomRail() && !hole.tutorialVisible &&
      !hole.ballAim.active && !hole.ballFlight && !hole.ballRoll && !hole.escapeFiling.active &&
      !hole.escapeFiling.sealing && !hole.statusRequest.active && !hole.blindsideTransfer &&
      !nerveHoldOwnsSignalLane() && !cutTraceOwnsSignalLane() && !listeningSearchReadOwnsSignalLane() &&
      !emergencyAppealOwnsSignalLane() && !openingBriefingOwnsSignalLane());
  }

  function activeInteractionRejection(targetId = null) { const rejection =
      state.hole?.interactionRejection;
    if (!rejection || rejection.timer <= 0 || rejection.message !== state.hole.message || (targetId &&
        rejection.targetId !== targetId
      )
    ) { return null;
    }
    return rejection;
  }

  function interactionRejectionOwnsBottomRail() { return Boolean(activeInteractionRejection());
  }

  function freshNoiseHazardState() { const hazards = {};
    for (let index = 0;
      index <
        COURSE_NOISE_HAZARDS.length;
      index += 1
    ) { hazards[COURSE_NOISE_HAZARDS[index
        ].id
      ] = { triggered: false, warned: false, triggeredAt: null, source: null, intensity: 0, };
    }
    return hazards;
  }

  function freshStatusRequest(variant) { const definition = variant.statusRequest;
    return { code: definition.code, label: definition.label, request: definition.request,
      triggerY: definition.triggerY, issued: false, active: false, resolved: false, outcome: null,
      timer: 0, duration: STATUS_REQUEST_WINDOW_SECONDS, responding: false, responseProgress: 0,
      responseDuration: STATUS_RESPONSE_SECONDS, responseCancels: 0, urgentCuePlayed: false,
      location: null, joeLine: null, issuedAt: null, resolvedAt: null, };
  }

  function runVariantForRound() { return RUN_VARIANTS[0]; }

  function activeRunVariant() { return RUN_VARIANTS[0]; }

  function activeKeyPoint() { return activeRunVariant().key;
  }

  function activeSprinklerPoint() { return activeRunVariant().sprinkler;
  }

  function nightOrderActionCompleted(action) { return Boolean(action && state.hole
        ?.nightOrderActionsCompleted
        ?.includes(action.id));
  }

  function completedNightOrderActionCount() { return state.hole
      ?.nightOrderActionsCompleted
      ?.length || 0;
  }

  function nightOrderActionsComplete() { return (completedNightOrderActionCount() >=
      NIGHT_ORDER_ACTIONS.length
    );
  }

  function nextNightOrderAction() { return (NIGHT_ORDER_ACTIONS.find((action) =>
          !nightOrderActionCompleted(action)) || null
    );
  }

  /**
   * Returns the short field-check completion handoff only while it still owns
   * the same banner that created it. A newer state banner therefore retires
   * stale route copy immediately instead of stacking unrelated instructions.
   */
  function activeNightOrderHandoff() { const hole = state.hole;
    const handoff = hole?.nightOrderHandoff;
    if (!handoff || handoff.timer <= 0 || hole.stateBannerTimer <= 0 || handoff.bannerText !==
        hole.stateBanner || handoff.messageText !== hole.message
    ) { return null;
    }
    const breakaway = activeFieldActionBreakaway();
    if (fieldBreakawayHoldOwnsBottomRail(breakaway)
    ) { return null;
    }
    return handoff;
  }

  /**
   * Describes the loud Night Order station Joe is currently investigating so
   * the world marker, countdown, and inspectable game state share one label.
   */
  function activeFieldActionSignal() { const hole = state.hole;
    const distraction = hole?.distraction;
    if (!distraction || distraction.kind !== "field_action" || hole.distractionTimer <= 0
    ) { return null;
    }
    const action = NIGHT_ORDER_ACTIONS.find((candidate) =>
          candidate.id === distraction.sourceId);
    const sourceLabel = distraction.sourceLabel || action?.shortLabel || "FIELD CHECK";
    return { sourceId: distraction.sourceId || action?.id || null, sourceLabel, color:
        distraction.signalColor || action?.color || "#d6a74c", remainingSeconds: Number(
        hole.distractionTimer.toFixed(2)), worldLabel:
        `${sourceLabel} SIGNAL // ${hole.distractionTimer.toFixed(1)}s`,
      mapLabel:
        `${sourceLabel} ${hole.distractionTimer.toFixed(1)}s`,
      attentionLabel:
        `VERIFYING ${sourceLabel} // ${hole.distractionTimer.toFixed(1)}s`,
      mapHeaderPriority: "active_field_signal", target: { x: distraction.x, y: distraction.y, }, };
  }

  /**
   * Keeps the Status Request consequence named while Joe travels to the
   * shared location. This is presentation-only and does not extend or alter
   * the existing investigation timer.
   */
  function activeStatusRequestSignal() { const hole = state.hole;
    const distraction = hole?.distraction;
    const acknowledged = distraction?.kind === "status_ack";
    const escalated = distraction?.kind === "status_escalation";
    if ((!acknowledged && !escalated) || hole.distractionTimer <= 0
    ) { return null;
    }
    const sourceLabel = acknowledged
      ? "ROUGH STATUS GRID"
      : "ESCALATED SECTOR";
    return { sourceId: distraction.code || hole.statusRequest.code, sourceLabel, kind: distraction.kind,
      outcome: acknowledged
        ? "acknowledged"
        : "escalated", color: acknowledged
        ? "#76c1a4"
        : "#df6242", remainingSeconds: Number(hole.distractionTimer.toFixed(2)), worldLabel:
        `${sourceLabel} // ${hole.distractionTimer.toFixed(1)}s`,
      attentionLabel:
        `VERIFYING ${sourceLabel} // ${hole.distractionTimer.toFixed(1)}s`,
      nextAction: acknowledged
        ? "leave the shared rough grid"
        : "break laterally out of the precise sector", target: { x: distraction.x, y: distraction.y, },
      presentation: "status_choice_remains_named_through_investigation", };
  }

  /**
   * Carries the authored evidence identity into Joe's existing follow-up
   * search. Returning null preserves the generic behavior for other signals.
   */
  function distractionSearchContext(distraction) { if (!distraction) { return null;
    }
    if (distraction.kind ===
      "field_action" || distraction.kind === "closing_round" || distraction.kind === "breaker_switch"
    ) { return { kind: "field_action", sourceId: distraction.sourceId, sourceLabel:
          distraction.sourceLabel || "FIELD CHECK", color: distraction.signalColor || "#d6a74c",
        statusLead:
          `SWEEPING ${distraction.sourceLabel || "FIELD CHECK"} AREA`,
        target: { x: distraction.x, y: distraction.y, }, presentation: "named_station_follow_up_only", };
    }
    const acknowledged = distraction.kind === "status_ack";
    const escalated = distraction.kind === "status_escalation";
    if (!acknowledged && !escalated) { return null;
    }
    const sourceLabel = acknowledged
      ? "ROUGH STATUS GRID"
      : "ESCALATED SECTOR";
    return { kind: distraction.kind, sourceId: distraction.code || state.hole.statusRequest.code,
      sourceLabel, color: acknowledged
        ? "#76c1a4"
        : "#df6242", statusLead:
        `SWEEPING ${sourceLabel}`,
      target: { x: distraction.x, y: distraction.y, }, counterplay: acknowledged
        ? "vacate the shared rough grid"
        : "break laterally beyond the precise sector", presentation:
        "status_choice_remains_named_through_follow_up_search", };
  }

  /**
   * Preserves the physical destination promised before a loud station is
   * activated. BREAK SIGNAL remains the tactical reason; navigation channels
   * name the actual authored cover the player must find under pressure.
   */
  function fieldBreakawayRouteLabels(target, reached = false) { const destinationLabel =
      target?.coverLabel || "NAMED COVER";
    return { label: reached
          ? "HOLD QUIET"
          : "BREAK SIGNAL", reasonLabel: reached
          ? "MASK SIGNAL"
          : "BREAK SIGNAL", shortLabel: reached
          ? "HOLD QUIET"
          : destinationLabel, destinationLabel, previewHandoff:
        `BREAK TO ${destinationLabel}`,
      routeHandoff:
        `${destinationLabel} // NAMED COVER`,
      gameplayEffect: "none", rule:
        "commitment_preview_and_every_breakaway_navigation_channel_share_the_same_physical_cover_name", };
  }

  /**
   * Temporarily routes the player away from a loud mandatory station and
   * behind authored solid cover. This turns each field check into a readable
   * action-and-escape beat before the next long objective resumes.
   */
  function activeFieldActionBreakaway() { const signal = activeFieldActionSignal();
    if (!signal) { return null;
    }
    const action = NIGHT_ORDER_ACTIONS.find((candidate) =>
          candidate.id === signal.sourceId);
    const target = fieldBreakawayTarget(action);
    if (!target) { return null;
    }
    const distance = worldDistance(state.player, target);
    const sightBlocker = lineBlockerBetween(signal.target, state.player);
    const coverConfirmed = sightBlocker === target.coverId;
    const atTarget = distance < target.radius;
    const reached = atTarget && coverConfirmed;
    const routeLabels = fieldBreakawayRouteLabels(target, reached);
    const progress = state.hole
        .fieldSignalBreakaway;
    const quietSeconds = progress?.sourceId === action.id
        ? progress.quietSeconds
        : 0;
    const quietReady = reached && progress?.sourceId === action.id && progress.quietReady;
    return { id:
        `field-signal-break-${action.id}`,
      sourceId: action.id, sourceLabel: action.shortLabel, label: routeLabels.label, reasonLabel:
        routeLabels.reasonLabel, shortLabel: routeLabels.shortLabel, destinationLabel:
        routeLabels.destinationLabel, previewHandoff: routeLabels.previewHandoff, routeHandoff:
        routeLabels.routeHandoff, labelContinuityRule: routeLabels.rule, labelGameplayEffect:
        routeLabels.gameplayEffect, color: "#e1ad59", target: { x: target.x, y: target.y,
        radius: target.radius, }, coverId: target.coverId, coverLabel: target.coverLabel, instruction:
        target.instruction, distance, atTarget, sightBlocker, coverConfirmed, reached,
      quietSeconds: Number(quietSeconds.toFixed(2)), quietRequiredSeconds: FIELD_SIGNAL_QUIET_SECONDS,
      quietReady, quietStatus: !reached
        ? "reach_named_cover"
        : quietReady
          ? "signal_masked"
          : "hold_still_and_quiet", remainingSeconds: signal.remainingSeconds, routeOwner:
        "mandatory_noise_breakaway", handoff: "resume_next_objective_after_signal_expires", };
  }

  /**
   * Converts the reached-cover quiet check into one cohesive screen-stable
   * tactical panel. The panel replaces the generic world-marker glyph only;
   * sight blocking, noise, timing, scoring, and Joe behavior remain live.
   */
  function fieldBreakawayHoldPanelPresentation(breakaway, options = {}) { if (!breakaway?.reached) {
      return { visible: false, rule: "quiet_hold_panel_appears_only_after_exact_named_cover_is_reached",
      };
    }
    const moving = options.moving ?? playerIsMoving();
    const noise = options.noise ?? state.hole.noise;
    const progress = clamp(breakaway.quietSeconds /
        breakaway.quietRequiredSeconds, 0, 1);
    const masked = breakaway.quietReady;
    const instruction = masked
      ? `STAY BEHIND ${breakaway.coverLabel} UNTIL JOE'S CHECK ENDS`
      : moving
        ? "RELEASE MOVE // LET YOUR FOOTSTEPS SETTLE"
        : noise > 0.18
          ? "STAY STILL // LET YOUR FOOTSTEPS SETTLE"
          : `HOLD STILL + QUIET BEHIND ${breakaway.coverLabel}`;
    return { visible: true, title: masked
        ? "SIGNAL MASKED"
        : "MASK YOUR ROUTE", instruction, progress: Number(progress.toFixed(3)), progressLabel: masked
        ? "MASK COMPLETE"
        : `${breakaway.quietSeconds.toFixed(1)} / ${breakaway.quietRequiredSeconds.toFixed(1)}s`,
      remainingLabel:
        `JOE CHECK ${breakaway.remainingSeconds.toFixed(1)}s`,
      coverLabel: breakaway.coverLabel, masked, moving, noise: Number(noise.toFixed(2)), color: masked
        ? "#78cfa5"
        : "#e1ad59", panel: { x: 410, y: 500, width: 460, height: 82, }, presentation:
        "screen_stable_named_cover_progress_panel_without_detached_debug_glyphs", gameplayEffect: "none",
      rule: "one_grounded_hold_panel_carries_stillness_progress_signal_time_and_success_state", };
  }

  /**
   * Gives the reached-cover hold panel exclusive ownership of its instruction
   * lane without consuming the underlying result message or handoff timers.
   * Leaving cover therefore restores any still-relevant consequence copy.
   */
  function fieldBreakawayHoldOwnsBottomRail(breakaway = activeFieldActionBreakaway()) {
    return Boolean(breakaway?.reached);
  }

  /**
   * Converts a reached Clean Break cover from a map destination into the same
   * hold/masked state shown in the world. This is presentation-only: the
   * navigation target remains available for the route and map geometry.
   */
  function fieldBreakawayMapHoldPresentation(breakaway) { if (!breakaway?.reached) { return {
        visible: false, rule: "map_retains_safe_break_navigation_until_the_exact_named_cover_is_reached",
      };
    }
    const masked = breakaway.quietReady;
    return { visible: true, leftText: masked
        ? "MASKED"
        : "HOLD STILL", rightText: masked
        ? "STAY HIDDEN"
        : `${breakaway.quietSeconds.toFixed(1)}/${breakaway.quietRequiredSeconds.toFixed(1)}s`,
      color: masked
        ? "#78cfa5"
        : "#e1ad59", masked, progress: Number(clamp(breakaway.quietSeconds /
            breakaway.quietRequiredSeconds, 0, 1).toFixed(3)), coverLabel: breakaway.coverLabel,
      destinationDistanceHidden: true, gameplayEffect: "none", presentation:
        "persistent_map_hands_off_from_cover_distance_to_hold_progress_then_masked_state", rule:
        "world_hold_panel_map_header_and_clean_break_state_share_one_reached_cover_truth", };
  }

  /** Returns the critical Clean Break phase that must invalidate map caching. */
  function fieldBreakawayMapRefreshKey(breakaway) { if (!breakaway) { return "field_breakaway:none";
    }
    const phase = !breakaway.reached
      ? "route"
      : breakaway.quietReady
        ? "masked"
        : "hold";
    return `field_breakaway:${breakaway.sourceId || "unknown"}:${phase}`;
  }

  /**
   * Turns the breakaway's HOLD QUIET instruction into a short, observable
   * stealth check. Progress only builds while the player is motionless behind
   * the exact authored sight blocker and decays quickly after leaving safety.
   */
  function updateFieldSignalBreakaway(dt, moving) { const hole = state.hole;
    const signal = activeFieldActionSignal();
    const progress = hole.fieldSignalBreakaway;
    if (!signal || !progress) { return;
    }
    if (progress.sourceId !== signal.sourceId
    ) { progress.sourceId = signal.sourceId;
      progress.quietSeconds = 0;
      progress.quietReady = false;
    }
    const breakaway = activeFieldActionBreakaway();
    const quietNow = Boolean(breakaway?.reached && !moving && hole.noise <= 0.18 &&
        hole.joe.mode !== "chase");
    if (quietNow) { progress.quietSeconds = Math.min(FIELD_SIGNAL_QUIET_SECONDS,
          progress.quietSeconds + dt);
    } else if (!progress.quietReady) { progress.quietSeconds = Math.max(0, progress.quietSeconds -
            dt * 1.8);
    }
    progress.quietReady = progress.quietReady || progress.quietSeconds >= FIELD_SIGNAL_QUIET_SECONDS;
  }

  /**
   * Converts an optional Clean Break miss into concise, actionable feedback.
   * The lesson is presentation-only: station completion, Joe's search, score,
   * and the next objective continue through their existing paths.
   */
  function fieldSignalBreakawayMissPresentation(outcome, action, nextAction) { const coverLabel =
      fieldBreakawayTarget(action)
        ?.coverLabel || "NAMED COVER";
    const reason = outcome?.reason || "quiet_hold_incomplete";
    const nextLabel = nextAction?.shortLabel || "NEXT STATION";
    if (reason === "left_named_cover_before_expiry"
    ) { return { kind: "missed", reason, banner:
          "CHECK SAVED // COVER BONUS MISSED",
        message:
          `CHECK SAVED. BONUS TIP: STAY IN ${coverLabel} UNTIL THE SIGNAL ENDS.`,
        lesson: "reach named cover and remain there through signal expiry", };
    }
    if (reason === "noise_or_movement_at_expiry"
    ) { return { kind: "missed", reason, banner:
          "CHECK SAVED // QUIET BONUS MISSED",
        message:
          `CHECK SAVED. BONUS TIP: KEEP STILL UNTIL THE SIGNAL ENDS.`,
        lesson: "stop moving and keep noise below the hold threshold through signal expiry", };
    }
    return { kind: "missed", reason, banner:
        "CHECK SAVED // COVER BONUS OPTIONAL",
      message:
        `CHECK SAVED. BONUS TIP: SETTLE BEHIND ${coverLabel} AND WAIT FOR THE SIGNAL.`,
      lesson: "complete the visible quiet hold before signal expiry", };
  }

  /** Describes the same-frame route handoff when a station signal resolves. */
  function fieldSignalResolutionNavigationHandoff(distraction, nextTarget) { const active =
      distraction?.kind === "field_action";
    return { active, sourceId: active
          ? distraction.sourceId || null
          : null, nextTargetId: active
          ? nextTarget?.id || null
          : null, nextTargetLabel: active
          ? nextTarget?.shortLabel || nextTarget?.label || null
          : null, refreshNavigation: active, invalidateMiniMap: active, gameplayEffect: "none", rule:
        "signal_resolution_reward_map_and_first_person_route_share_the_same_frame", };
  }

  /** Applies the resolution handoff after the old signal owner is retired. */
  function applyFieldSignalResolutionNavigationHandoff(distraction) { const nextTarget =
      activePlayerGuidanceTarget({ includeTacticalOverride: false, });
    const handoff = fieldSignalResolutionNavigationHandoff(distraction, nextTarget);
    if (!handoff.active) { return handoff;
    }
    updatePlayerNavigationGuide(0);
    miniMapRenderedAt = -Infinity;
    state.hole.fieldSignalBreakaway
      .lastNavigationHandoff = { ...handoff, resolvedAt: Number(state.hole.elapsed.toFixed(2)), };
    return handoff;
  }

  /**
   * Resolves the station escape at signal expiry. Survival is never gated by
   * the reward; the Delivery beat recognizes only a completed quiet hold that
   * remains behind the named cover when Joe finishes checking the station.
   */
  function resolveFieldSignalBreakaway(distraction) { if (distraction?.kind !== "field_action"
    ) { return null;
    }
    const hole = state.hole;
    const progress = hole.fieldSignalBreakaway;
    const action = NIGHT_ORDER_ACTIONS.find((candidate) =>
          candidate.id === distraction.sourceId);
    const target = fieldBreakawayTarget(action);
    if (!progress || !action || !target) { return null;
    }
    const distance = worldDistance(state.player, target);
    const sightBlocker = lineBlockerBetween(distraction, state.player);
    const safeAtExpiry = distance < target.radius && sightBlocker === target.coverId;
    const quietAtExpiry = !playerIsMoving() && hole.noise <= 0.18;
    const completed = Boolean(progress.sourceId === action.id && progress.quietReady && safeAtExpiry &&
        quietAtExpiry);
    const outcome = { sourceId: action.id, coverId: target.coverId, completed, quietSeconds: Number(
        progress.quietSeconds.toFixed(2)), requiredQuietSeconds: FIELD_SIGNAL_QUIET_SECONDS,
      distanceAtExpiry: Number(distance.toFixed(2)), sightBlocker, quietAtExpiry, reason: completed
        ? "signal_masked_under_named_cover"
        : !safeAtExpiry
          ? "left_named_cover_before_expiry"
          : !quietAtExpiry
            ? "noise_or_movement_at_expiry"
            : "quiet_hold_incomplete", };
    progress.attempts += 1;
    progress.lastOutcome = outcome;
    if (!completed) { const feedback = fieldSignalBreakawayMissPresentation(outcome, action,
          nextNightOrderAction());
      progress.lastFeedback = { ...feedback, sourceId: action.id, coverId: target.coverId, };
      progress.feedbackTimer = 2.65;
      hole.stateBanner = feedback.banner;
      hole.stateBannerTimer = 2.65;
      hole.stateBannerLockTimer = 2.65;
      setHoleMessage(feedback.message, 3.35);
      pushThreatCaption("JOE KEEPS THE STATION TRAIL", distraction, "world", 2.35,
        `field_breakaway_miss_${action.id}`,
      );
      playUiTone(247, 0.11, 0.019);
      playUiTone(185, 0.15, 0.015);
      return outcome;
    }
    if (!progress.completed.includes(action.id)
    ) { progress.completed.push(action.id);
    }
    // A successful quiet break buys a real recovery beat. This suppresses
    // director ambushes and old-track rediscovery, not fresh sight or sound.
    hole.tensionDirector.reliefSeconds = Math.max(hole.tensionDirector.reliefSeconds, 8);
    hole.trailDiscoveryCooldown = Math.max(hole.trailDiscoveryCooldown, 8);
    const deliveryAward = awardDeliveryBeat("SIGNAL BREAKAWAY", FIELD_SIGNAL_BREAKAWAY_BONUS);
    hole.stateBanner = deliveryAward
        ? `SIGNAL MASKED // +${deliveryAward.amount} DELIVERY`
        : "SIGNAL MASKED // CLEAN BREAKAWAY";
    hole.stateBannerTimer = 2.65;
    hole.stateBannerLockTimer = 2.65;
    progress.rewardTimer = 2.65;
    progress.rewardMessage = "CLEAN BREAK — Joe verified the station, not your route.";
    showTacticalPayoff("clean_break", "YOU LOST HIM", "JOE IS CHECKING THE EMPTY STATION");
    setHoleMessage("CLEAN BREAK — Joe verified the station, not your route.", 3.2);
    addWorldEffect("field_signal_breakaway", state.player.x, state.player.y, 2.2);
    pushThreatCaption("JOE VERIFIES AN EMPTY STATION", distraction, "world", 2.5,
      `field_breakaway_${action.id}`,
    );
    playUiTone(330, 0.1, 0.022);
    playUiTone(494, 0.12, 0.018);
    return outcome;
  }

  /**
   * Keeps a completed Night Order station named only during Joe's existing
   * follow-up sweep; this is presentation state and does not extend the search.
   */
  function activeFieldActionSearch() { const hole = state.hole;
    const source = hole?.searchContext;
    if (!source || source.kind !== "field_action" || hole.joe.mode !== "search" || hole.searchTimer <= 0
    ) { return null;
    }
    return { ...source, remainingSeconds: Number(hole.searchTimer.toFixed(2)), attentionLabel:
        `SWEEPING ${source.sourceLabel} AREA // ${hole.searchTimer.toFixed(1)}s`,
    };
  }

  /**
   * Reports the evidence source that currently owns Joe's existing search.
   */
  function activeJoeSearchContext() { const hole = state.hole;
    const source = hole?.searchContext;
    if (!source || hole.joe.mode !== "search" || hole.searchTimer <= 0
    ) { return null;
    }
    return { ...source, remainingSeconds: Number(hole.searchTimer.toFixed(2)), attentionLabel:
        `${source.statusLead} // ${hole.searchTimer.toFixed(1)}s`,
    };
  }

  /**
   * Narrows Joe's current search context to the two Status Request outcomes.
   */
  function activeStatusRequestSearch() { const context = activeJoeSearchContext();
    if (context?.kind !== "status_ack" && context?.kind !== "status_escalation"
    ) { return null;
    }
    return context;
  }

  /**
   * Converts a live Status Request consequence into one spatial contract for
   * the world, map, HUD diagnostics, and responsive presentation.
   */
  function statusRequestSpatialPresentation(source, player = state.player) {
    if (!source?.target || !player) { return null;
    }
    const escalated = source.kind === "status_escalation";
    const radiusMeters = escalated
      ? STATUS_ESCALATION_SECTOR_RADIUS
      : STATUS_ACK_GRID_RADIUS;
    const distanceFromCenter = worldDistance(player, source.target);
    const inside = distanceFromCenter <
      radiusMeters;
    const edgeDistance = Math.abs(distanceFromCenter -
        radiusMeters);
    const roundedEdgeDistance = Math.max(1, Math.ceil(edgeDistance));
    const locationLabel = escalated
      ? "ESCALATED SECTOR"
      : "ROUGH STATUS GRID";
    const actionLabel = inside
      ? escalated
        ? "BREAK SECTOR"
        : "VACATE ROUGH GRID"
      : escalated
        ? "OUTSIDE SECTOR"
        : "OUTSIDE ROUGH GRID";
    return { kind: source.kind, outcome: escalated
        ? "escalated"
        : "acknowledged", phase: source.presentation ===
        "status_choice_remains_named_through_investigation"
          ? "investigation"
          : "follow_up_search", sourceId: source.sourceId, sourceLabel: source.sourceLabel ||
        locationLabel, locationLabel, target: { ...source.target, }, color: source.color,
      remainingSeconds: source.remainingSeconds, radiusMeters, distanceFromCenter: Number(
        distanceFromCenter.toFixed(2)), inside, edgeDistance: Number(edgeDistance.toFixed(2)),
      actionLabel, worldLabel:
        `${actionLabel} // ${roundedEdgeDistance}m`,
      mapLabel:
        `${inside ? actionLabel : locationLabel} ${roundedEdgeDistance}m`,
      glyph: escalated
        ? "!!"
        : "SR", visualShape: escalated
        ? "tight_solid_sector_crosshair"
        : "coarse_dashed_grid", gameplayEffect:
        "none_presentation_matches_existing_search_target_and_precision", persistence:
        "visible_for_existing_investigation_and_follow_up_search_only", };
  }

  /**
   * Returns the active Status Request location through both of Joe's existing
   * consequence phases without extending either timer.
   */
  function activeStatusRequestSpatialConsequence() { const investigation = activeStatusRequestSignal();
    if (investigation) { return statusRequestSpatialPresentation(investigation);
    }
    return statusRequestSpatialPresentation(activeStatusRequestSearch());
  }

  /**
   * Describes the fixed-camera fallback used when the active consequence
   * center is behind the player or outside the forward projection.
   */
  function statusRequestRearEdgeCuePresentation(consequence = activeStatusRequestSpatialConsequence()) {
    if (!consequence) { return null;
    }
    const footprint = projectedGroundRadius(consequence.target, consequence.radiusMeters);
    const visible = Boolean(!footprint.point.visible || footprint.point.x < -180 || footprint.point.x >
        WIDTH + 180);
    const centerX = clamp(WIDTH * 0.5 + clamp((consequence.target.x -
            state.player.x
          ) * 5.5, -WIDTH * 0.22, WIDTH * 0.22), 180, COURSE_MAP_X - 170);
    const label = consequence.inside
      ? `${consequence.locationLabel} BEHIND // KEEP MOVING ${Math.max(1, Math.ceil(consequence.edgeDistance))}m`
      : `${consequence.locationLabel} BEHIND // ${Math.max(1, Math.ceil(consequence.edgeDistance))}m OUTSIDE`;
    return { visible, label, centerX: Math.round(centerX), panelY: HEIGHT - 184, arcCenterY: HEIGHT - 112,
      placement: "near_field_above_existing_action_rail", hierarchy:
        "spatial_status_only; collision and objective instructions retain their established lanes",
      reducedMotion: "static_rear_edge_arc", };
  }

  function interactionVisible(point,radius=point.radius||12){ if(!spatialViewEnabled())return true;
    let blocker=lineBlockerBetween(state.player,point);
    if(blocker===point.id||(point===SHED_EXIT&&blocker?.startsWith('shed-')))blocker=null;
    return RCQuality.visibleTarget(state.player,{...point,radius},lookBackView().angle,state.player.pitch||0,state.hole.rebuild.eyeHeight??(state.hole.crouched?1.12:1.65),Boolean(blocker),state.hole.rebuild.stationTarget===point.id);
  }
  function nearbyNightOrderAction() {
    const result=RCFoundation.selectTarget(NIGHT_ORDER_ACTIONS.filter(a=>!nightOrderActionCompleted(a)&&interactionVisible(a)),state.player,lookBackView().angle,state.hole.rebuild.stationTarget);
    state.hole.rebuild.stationTarget=result?.action.id||null;
    return result;
  }

  function interactionPromptResult(text, targetId, label, binding = "interact", availability = "ready",
    localStatus = "IN REACH", consequence = null) { return { text, owner: text
        ? { targetId, label, binding, availability, localStatus, prompt: text, consequence, }
        : null, };
  }

  /** Optional reviews never activate from movement alone. */
  function nearbySprintReview() { return activeSprintReviews()
      .filter((review) => !sprintReviewCleared(review) && interactionVisible(review) &&
        worldDistance(state.player, review) < review.radius)
      .sort((a, b) => worldDistance(state.player, a) - worldDistance(state.player, b))[0] || null;
  }

  function sprintReviewCommitment(review) { const reserve = state.hole.golfBalls >= golfBallCapacity();
    const lights = state.hole.crouched;
    return { kind: "optional_review_commitment", text: lights
        ? `JOE HEARS LOCKER // ARM ${REVIEW_LIGHTS_OUT_DURATION}s BLACKOUT // STAND FOR +1 BALL`
        : `JOE HEARS LOCKER // +1 ${reserve ? "RESERVE " : ""}BALL // CROUCH TO ARM BLACKOUT`,
      risk: { accentColor: "#e3b44e" }, reviewId: review.id, reserve,
      reward: lights ? "lights_out" : "ball", lightsOutSeconds: lights ? REVIEW_LIGHTS_OUT_DURATION : 0,
      filingReduction: SPRINT_REVIEW_FILING_REDUCTION, };
  }

  function golfBallInventoryLabel() { const hole = state.hole;
    return `${hole.golfBalls} BALLS${hole.reviewBallReserve > 0 ? ` +${hole.reviewBallReserve} RESERVE` : ""}`;
  }

  /**
   * Previews the shared station tactic rule and existing escape destination.
   * Reading this preview never commits the action or advances its timers.
   */
  function fieldActionCommitmentPreview(action, joeState = state.hole?.joe, pressureContext = null) { if (
      !action || !fieldBreakawayTarget(action)
    ) { return null;
    }
    const pressureMemory = pressureContext === null && joeState === state.hole?.joe && state.hole
        ?.fieldCommitmentPressure
        ?.targetId === action.id
        ? state.hole
            .fieldCommitmentPressure
        : null;
    const risk = fieldActionCommitmentRiskPresentation(joeState, pressureContext,
        pressureMemory?.tier || null);
    return {
      kind: stationPlan(action).signalSeconds === 0 ? "quiet_field_check_commitment" : "loud_field_check_commitment",
      text:
        action.id === "field-log" || stationPlan(action).signalSeconds === 0 ? stationPlan(action).hint :
        `SIGNAL ${stationPlan(action).signalSeconds.toFixed(1)}s // JOE WILL VERIFY // BREAK TO ${fieldBreakawayTarget(action).coverLabel}`,
      noiseSeconds: stationPlan(action).signalSeconds, coverId: fieldBreakawayTarget(action).coverId,
      coverLabel: fieldBreakawayTarget(action).coverLabel, instruction:
        stationPlan(action).signalSeconds === 0 ? "NO RETREAT NEEDED" : fieldBreakawayTarget(action).instruction,
      risk, gameplayTimingChanged: stationPlan(action).signalSeconds !== action.noiseSeconds,
      tactic: stationPlan(action), rule:
        "commitment_warning_precedes_activation_and_names_the_existing_counterplay", };
  }

  /**
   * Describes Joe's current pressure at a loud field-check decision without
   * blocking the authored action or changing the signal that follows it.
   */
  function fieldActionCommitmentRiskPresentation(joeState = state.hole?.joe, pressureContext = null,
    presentationTier = null) { const distance = Number.isFinite(pressureContext?.distance)
      ? pressureContext.distance
      : joeState && state.player
        ? worldDistance(state.player, joeState)
        : 999;
    const mode = pressureContext?.mode || joeState?.mode || "patrol";
    const hasLineOfSight = Boolean(pressureContext?.hasLineOfSight ?? state.hole?.hasLineOfSight);
    const alert = Number.isFinite(pressureContext?.alert)
      ? pressureContext.alert
      : joeState?.alert || 0;
    const roundedDistance = Math.max(0, Math.round(distance));
    const critical = mode === "chase" || hasLineOfSight || distance <= 24;
    const activeSweep = mode === "search" || mode === "investigate";
    const high = !critical && (distance <= 54 || (activeSweep && distance <= 78
        ) || (alert >= 0.75 && distance <= 90
        )
      );
    const watch = !critical && !high && (distance <= 84 || activeSweep || alert >= 0.45
      );
    const rawTier = critical
      ? "critical"
      : high
        ? "high"
        : watch
          ? "watch"
          : "low";
    const tier = rawTier === "critical"
      ? "critical"
      : presentationTier || rawTier;
    const labels = { critical: "CRITICAL", high: "HIGH RISK", watch: "WATCH JOE", low: "LOW PRESSURE", };
    const colors = { critical: "#f07441", high: "#e8a55d", watch: "#d8bd68", low: "#78cfa5", };
    const groundRings = { critical: { fillColor: "rgba(240,116,65,0.13)", pulseHz: 7.4, pulseAmount: 0.08,
        strokeAlpha: 0.96, lineWidth: 3.4, motion: "rapid", }, high: { fillColor: "rgba(232,165,93,0.10)",
        pulseHz: 6.1, pulseAmount: 0.065, strokeAlpha: 0.9, lineWidth: 3, motion: "urgent", }, watch: {
        fillColor: "rgba(216,189,104,0.085)", pulseHz: 4.8, pulseAmount: 0.05, strokeAlpha: 0.84,
        lineWidth: 2.6, motion: "watchful", }, low: { fillColor: "rgba(120,207,165,0.075)", pulseHz: 3.2,
        pulseAmount: 0.035, strokeAlpha: 0.78, lineWidth: 2.4, motion: "steady", }, };
    const recommendations = { critical: "break_contact_before_committing", high:
        "wait_for_joe_to_pass_or_commit_with_escape_ready", watch: "watch_joe_then_choose", low:
        "current_commitment_pressure_is_low", };
    return { tier, rawTier, transitionPending: tier !== rawTier, label: labels[tier], localText:
        `${labels[tier]} // JOE ${roundedDistance}m`,
      accentColor: colors[tier], groundRing: groundRings[tier], joeDistance: Number(distance.toFixed(2),
      ), joeMode: mode, hasLineOfSight, recommendation: recommendations[tier], blocksInteraction: false,
      gameplayEffect: "none", visualChannels: ["generated_station_ground_ring",
        "generated_station_pressure_label", "bottom_action_frame"], meaning:
        "current_joe_pressure_before_the_authored_loud_signal", rule:
        "pressure_informs_the_wait_or_commit_decision_rewards_long_range_diversion_and_never_removes_player_agency",
    };
  }

  /** Returns an empty live pressure transition record for a new run. */
  function freshFieldCommitmentPressure() { return { targetId: null, tier: null, rawTier: null,
      pendingTier: null, pendingSeconds: 0, changes: 0, lastDirection: null,
      minimumEscalationSeconds: 0.18, minimumRecoverySeconds: 0.38, criticalImmediate: true, rule:
        "brief_boundary_motion_cannot_chatter_the_station_surface_while_critical_danger_escalates_immediately",
    };
  }

  /**
   * Stabilizes non-critical pressure transitions. Escalation confirms quickly,
   * recovery confirms more slowly, and a new target snapshots current truth.
   */
  function fieldCommitmentPressureTransition(memory, rawTier, targetId, deltaSeconds) {
    const tierOrder = { low: 0, watch: 1, high: 2, critical: 3, };
    const current = memory || freshFieldCommitmentPressure();
    if (!targetId || !(rawTier in tierOrder)
    ) { return freshFieldCommitmentPressure();
    }
    if (current.targetId !== targetId || !(current.tier in tierOrder)
    ) { return { ...freshFieldCommitmentPressure(), targetId, tier: rawTier, rawTier, };
    }
    if (rawTier === current.tier) { return { ...current, rawTier, pendingTier: null, pendingSeconds: 0,
        lastDirection: null, };
    }
    const escalating = tierOrder[rawTier] >
      tierOrder[current.tier];
    const direction = escalating
      ? "escalating"
      : "recovering";
    const requiredSeconds = rawTier === "critical"
        ? 0
        : escalating
          ? current
              .minimumEscalationSeconds
          : current
              .minimumRecoverySeconds;
    const pendingSeconds = current.pendingTier === rawTier
        ? current.pendingSeconds + Math.max(0, deltaSeconds)
        : Math.max(0, deltaSeconds);
    if (pendingSeconds < requiredSeconds) { return { ...current, rawTier, pendingTier: rawTier,
        pendingSeconds, lastDirection: direction, };
    }
    return { ...current, targetId, tier: rawTier, rawTier, pendingTier: null, pendingSeconds: 0,
      changes: current.changes + 1, lastDirection: direction, };
  }

  /** Updates live station-pressure memory after interaction ownership settles. */
  function updateFieldCommitmentPressure(deltaSeconds, interactionOwner) { const hole = state.hole;
    const ownsLoudStation = Boolean(interactionOwner?.targetId && interactionOwner?.consequence
          ?.kind === "loud_field_check_commitment");
    if (!ownsLoudStation) { if (hole.fieldCommitmentPressure
          .targetId !== null
      ) { hole.fieldCommitmentPressure = freshFieldCommitmentPressure();
      }
      return;
    }
    const rawRisk = fieldActionCommitmentRiskPresentation(hole.joe);
    hole.fieldCommitmentPressure = fieldCommitmentPressureTransition(hole.fieldCommitmentPressure,
        rawRisk.rawTier, interactionOwner.targetId, deltaSeconds);
  }

  /** Returns the live pressure read only for the station that owns Interact. */
  function activeFieldActionCommitmentRisk(action) { const owner = activeInteractionPromptOwner();
    if (!action || owner?.targetId !== action.id || owner?.consequence?.kind !==
        "loud_field_check_commitment"
    ) { return null;
    }
    return owner.consequence.risk || null;
  }

  /**
   * Selects the one prompt that owns the bottom action rail. This mirrors the
   * interaction handler's priority so simultaneous usable footprints cannot
   * each imply that the same Interact press belongs to them.
   */
  function courseInteractionPromptPresentation() { const hole = state.hole;
    const key = activeKeyPoint();
    const sprinkler = activeSprinklerPoint();
    const changeRequest = activeChangeRequest();
    const shed = SHED_EXIT;
    const drain = DRAIN_EXIT;
    const nearestBall = nearestRecoverableBall();
    const nearbyAction = nearbyNightOrderAction();
    const appeal = emergencyAppealState();
    if (hole.quietLog) {
      const working = NIGHT_ORDER_ACTIONS.find(a => a.id === (hole.quietLog.id || "field-log")), percent = Math.round(hole.quietLog.progress / hole.quietLog.duration * 100);
      const quietStamp = hole.quietLog.quiet && working.id === "field-log";
      return interactionPromptResult(
        quietStamp ? `QUIET FILING ${percent}% // BEAT ${hole.quietLog.beats}/${STATION_WORK_BEATS} // HOLD ${keyboardBindingLabel("interact")}`
          : hole.quietLog.quiet ? `${STATION_WORK[working.id].verb} ${percent}% // BEAT ${hole.quietLog.beats}/${STATION_WORK_BEATS} // HOLD ${keyboardBindingLabel("interact")}`
          : `${STATION_WORK[working.id].verb} ${percent}% // ${STATION_WORK[working.id].beat} ${hole.quietLog.beats}/${STATION_WORK_BEATS} // RELEASE ${keyboardBindingLabel("interact")} TO DUCK`,
        working.id, working.shortLabel, null, "active", quietStamp ? "FILING QUIETLY" : "WORKING");
    }
    if (hole.ballAim.active) { return interactionPromptResult(inputCopy(
          `RELEASE ${keyboardBindingLabel("chip")} TO CHIP`,
          "RELEASE X TO CHIP", "RELEASE CHIP TO SHOOT"), "chip-aim", "CHIP SHOT", "chip", "active",
        "AIMING");
    }
    if (hole.ballFlight) { return interactionPromptResult("BALL IN FLIGHT", "ball-flight", "BALL FLIGHT",
        null, "active", "WAIT");
    }
    if (hole.ballRoll) { return interactionPromptResult(
        `${hole.ballRoll.outcomeLabel} // ${Math.max(0, Math.ceil(hole.ballRoll.duration - hole.ballRoll.elapsed))}s TO REST`,
        "ball-roll", "BALL ROLL", null, "active", "WAIT");
    }
    if (hole.escapeFiling.sealing) { return interactionPromptResult("RELEASE AUTHORIZED",
        hole.escapeFiling.route, "RELEASE", null, "authorized", "AUTHORIZED");
    }
    if (hole.escapeFiling.active) { return interactionPromptResult(
        `FINAL FILING ${Math.round(
          hole.escapeFiling.progress /
            hole.escapeFiling.duration * 100,
        )}% // STAY STILL`,
        hole.escapeFiling.route === "shed"
          ? "maintenance-shed"
          : "drain-exit", "FINAL FILING", null, "active", "FILING");
    }
    if (appeal.eligible) { return interactionPromptResult(inputCopy(
          `${keyboardBindingLabel("interact")} — FILE EMERGENCY APPEAL // FORFEIT +${appeal.forfeitedBonus}`,
          `A — FILE EMERGENCY APPEAL // FORFEIT +${appeal.forfeitedBonus}`,
          `TAP USE — FILE EMERGENCY APPEAL // FORFEIT +${appeal.forfeitedBonus}`,
        ), "emergency-appeal", "EMERGENCY APPEAL");
    }
    if (hole.statusRequest.active) { const request = hole.statusRequest;
      return interactionPromptResult(request.responding
          ? `SUBMITTING STATUS ${Math.round(
              request.responseProgress /
                request.responseDuration * 100,
            )}% // STAY STILL`
          : inputCopy(
              `${keyboardBindingLabel("interact")} — ACKNOWLEDGE ${request.code} // HOLD STILL ${request.responseDuration.toFixed(2)}s`,
              `A — ACKNOWLEDGE ${request.code} // HOLD STILL ${request.responseDuration.toFixed(2)}s`,
              `TAP USE — ACKNOWLEDGE ${request.code} // HOLD STILL ${request.responseDuration.toFixed(2)}s`,
            ), "status-request", request.code, request.responding
          ? null
          : "interact", request.responding
          ? "active"
          : "ready", request.responding
          ? "SUBMITTING"
          : "READY");
    }
    if (nearbyAction) { const action = nearbyAction.action;
      const commitment = fieldActionCommitmentPreview(action);
      const bankedBeats = Math.min(STATION_WORK_BEATS - 1, hole.stationBeats?.[action.id] || 0);
      const actionVerb = action.id === "field-log" && stationPlan(action).active ? "FILE QUIETLY" : action.label;
      const beatSuffix = bankedBeats > 0 ? ` (${bankedBeats}/${STATION_WORK_BEATS} SAVED)` : "";
      return interactionPromptResult(inputCopy(
          `HOLD ${keyboardBindingLabel("interact")} — ${actionVerb}${beatSuffix}`,
          `HOLD A — ${actionVerb}${beatSuffix}`,
          `HOLD USE — ${actionVerb}${beatSuffix}`,
        ), action.id, action.shortLabel, "interact", "ready", commitment.risk.localText, commitment);
    }
    if (!hole.keyCollected && (worldDistance(state.player, key) < key.radius && interactionVisible(key))
    ) { return interactionPromptResult(inputCopy(
          `${keyboardBindingLabel("interact")} — TAKE SHED KEY (SHED EXIT · BACK NINE)`,
          "A — TAKE SHED KEY (SHED EXIT · BACK NINE)", "TAP USE — TAKE SHED KEY (SHED EXIT)"), "shed-key",
        "SHED KEY");
    }
    if (!hole.sprinklerUsed && (worldDistance(state.player, sprinkler,
      ) < sprinkler.radius && interactionVisible(sprinkler))
    ) { return interactionPromptResult(inputCopy(
          `${keyboardBindingLabel("interact")} — OPEN DRAIN VALVE (DRAIN EXIT · WETS TURF)`,
          "A — OPEN DRAIN VALVE (DRAIN EXIT · WETS TURF)", "TAP USE — OPEN DRAIN VALVE (DRAIN EXIT)"),
        "sprinkler", "DRAIN VALVE");
    }
    if (hole.keyCollected && (worldDistance(state.player, shed,
      ) < shed.radius && interactionVisible(shed))
    ) { const remaining = NIGHT_ORDER_ACTIONS.length -
        completedNightOrderActionCount();
      return nightOrderActionsComplete()
        ? interactionPromptResult(inputCopy(
              `${keyboardBindingLabel("interact")} — FILE SHED RELEASE`,
              "A — FILE SHED RELEASE", "TAP USE — FILE SHED RELEASE"), "maintenance-shed", "SHED EXIT",
            "interact", "ready", "FINAL FILING", escapeFilingPreview("shed"))
        : interactionPromptResult(
            `SHED FILE BLOCKED // ${remaining} CHECK${remaining === 1 ? "" : "S"} REMAIN`,
            "maintenance-shed", "SHED EXIT", null, "blocked", "CHECKS OPEN");
    }
    if (hole.drainUnlocked && (worldDistance(state.player, drain,
      ) < drain.radius && interactionVisible(drain))
    ) { const remaining = NIGHT_ORDER_ACTIONS.length -
        completedNightOrderActionCount();
      return nightOrderActionsComplete()
        ? interactionPromptResult(inputCopy(
              `${keyboardBindingLabel("interact")} — FILE DRAIN RELEASE`,
              "A — FILE DRAIN RELEASE", "TAP USE — FILE DRAIN RELEASE"), "drain-exit", "DRAIN EXIT",
            "interact", "ready", "FINAL FILING", escapeFilingPreview("drain"))
        : interactionPromptResult(
            `DRAIN FILE BLOCKED // ${remaining} CHECK${remaining === 1 ? "" : "S"} REMAIN`,
            "drain-exit", "DRAIN EXIT", null, "blocked", "CHECKS OPEN");
    }
    if (changeRequestEnabled(hole) && !hole.changeRequestCollected && !hole.appealUsed && (worldDistance(
        state.player, changeRequest) < changeRequest.radius && interactionVisible(changeRequest))
    ) { return interactionPromptResult(inputCopy(
          `${keyboardBindingLabel("interact")} — SECURE ${changeRequest.code} (+${CHANGE_REQUEST_BONUS})`,
          `A — SECURE ${changeRequest.code} (+${CHANGE_REQUEST_BONUS})`,
          `TAP USE — SECURE ${changeRequest.code} (+${CHANGE_REQUEST_BONUS})`,
        ), changeRequest.id, changeRequest.code);
    }
    if (nearestBall.ball && nearestBall.distance <
        BALL_RECOVERY_RADIUS && interactionVisible({...nearestBall.ball,interactionHeight:.06},BALL_RECOVERY_RADIUS)
    ) { const recoveryDanger = golfBallDangerState(nearestBall.ball);
      return interactionPromptResult(inputCopy(recoveryDanger.dangerous
            ? `${keyboardBindingLabel("interact")} — RECLAIM BALL // JOE ${Math.round(recoveryDanger.joeDistance)}m`
            : `${keyboardBindingLabel("interact")} — RECLAIM GOLF BALL`,
          recoveryDanger.dangerous
            ? `A — RECLAIM BALL // JOE ${Math.round(recoveryDanger.joeDistance)}m`
            : "A — RECLAIM GOLF BALL", recoveryDanger.dangerous
            ? `TAP USE — RECLAIM BALL // JOE ${Math.round(recoveryDanger.joeDistance)}m`
            : "TAP USE — RECLAIM GOLF BALL"),
        `recoverable-ball-${nearestBall.ball.id}`,
        "GOLF BALL");
    }
    const nearbyReview = nearbySprintReview();
    if (nearbyReview) { return interactionPromptResult(inputCopy(
          `${keyboardBindingLabel("interact")} — OPEN SUPPLY LOCKER`,
          `A — OPEN SUPPLY LOCKER`,
          `TAP USE — OPEN SUPPLY LOCKER`,
        ), nearbyReview.id, "SUPPLY LOCKER", "interact", "ready",
        "OPTIONAL // ONE USE",
        sprintReviewCommitment(nearbyReview));
    }
    if (practiceDrillActive() && hole.messageTimer <= 0 &&
      (!state.guidedHints || state.learnedControls.move && (state.learnedControls.look || !state.freeLook)) &&
      !nearbyNoiseHazardAdvice() &&
      !(state.guidedHints&&!state.learnedControls.cover&&(hole.environment?.hardCover||hole.environment?.effectiveRough)) &&
      !nearbyFieldNote() && !hole.blindsideTransfer && ((hole.practiceDrill
            .lastCorrection && hole.messageTimer <= 0.01
        ) || worldDistance(state.player, hole.practiceDrill.target) < 58
      )
    ) { const practiceRetry = hole.practiceDrill
          .lastCorrection;
      return interactionPromptResult(inputCopy(practiceRetry
            ? `HOLD ${keyboardBindingLabel("chip")} — RETRY TARGET // ${practiceRetry}`
            : `HOLD ${keyboardBindingLabel("chip")} — LAND BALL IN RANGE RING (OPTIONAL)`,
          practiceRetry
            ? `HOLD X — RETRY TARGET // ${practiceRetry}`
            : "HOLD X — LAND BALL IN RANGE RING (OPTIONAL)", practiceRetry
            ? `HOLD CHIP — RETRY TARGET // ${practiceRetry}`
            : "HOLD CHIP — LAND BALL IN RANGE RING (OPTIONAL)"), "practice-bell", "FIELD TEST", "chip",
        "ready", "CHIP READY");
    }
    if ((worldDistance(state.player, shed) < shed.radius && interactionVisible(shed))
    ) { return interactionPromptResult(inputCopy(
          `${keyboardBindingLabel("interact")} — TRY SHED DOOR`,
          "A — TRY SHED DOOR", "TAP USE — TRY SHED DOOR"), "maintenance-shed", "SHED EXIT");
    }
    if ((worldDistance(state.player, drain) < drain.radius && interactionVisible(drain))
    ) { return interactionPromptResult(inputCopy(
          `${keyboardBindingLabel("interact")} — INSPECT SEALED DRAIN`,
          "A — INSPECT SEALED DRAIN", "TAP USE — INSPECT SEALED DRAIN"), "drain-exit", "DRAIN EXIT");
    }
    const runningTimer=hole.engagement.experience.timer;
    if(runningTimer && worldDistance(state.player,runningTimer)<12 && interactionVisible(runningTimer,12)){
      const status=runningTimer.phase==="winding"?`TIMER RINGS IN ${Math.max(1,Math.ceil(runningTimer.remaining-1e-6))}s`:
        hole.joe.mode==="investigate" && hole.distraction?.sourceId===runningTimer.id?"TIMER RINGING — JOE IS INVESTIGATING":"TIMER RINGING — MOVE TO COVER";
      return interactionPromptResult(status,runningTimer.id,"CART TIMER",null,"busy","MOVE TO DIFFERENT COVER");
    }
    const timer = nearbyMaintenanceTimer();
    if (timer) return interactionPromptResult(inputCopy(`${keyboardBindingLabel("interact")} — WIND CART TIMER (4s)`, "A — WIND CART TIMER (4s)", "USE — WIND CART TIMER (4s)"),timer.id,"CART TIMER","interact","ready","ONE USE // RINGS IN 4s","Leave before it rings; Joe checks the cart.");
    const circuit=nearbyCourseCircuit();
    if(circuit){
      const active=hole.engagement.experience.circuits.active.find(c=>c.id===circuit.id),used=hole.engagement.experience.circuits.used.includes(circuit.id);
      if(used)return interactionPromptResult(active?`${circuit.label} POWER RETURNS IN ${Math.ceil(active.remaining)}s`:`${circuit.label} SWITCH SPENT`,circuit.id,"CIRCUIT SWITCH",null,"busy","ONE USE PER RUN");
      return interactionPromptResult(inputCopy(`${keyboardBindingLabel('interact')} — CUT ${circuit.label} LIGHTS · 16s · LOUD`,`A — CUT ${circuit.label} LIGHTS · 16s · LOUD`,`USE — CUT ${circuit.label} LIGHTS · 16s · LOUD`),circuit.id,"CIRCUIT SWITCH","interact","ready","ONE USE // 16s DARK // LOUD SWITCH","One use. The clack can draw Joe to the switch. Move away.");
    }
    const note = nearbyFieldNote();
    if (note) return interactionPromptResult(inputCopy(`${keyboardBindingLabel("interact")} — READ ${note.title}`,`A — READ ${note.title}`,`USE — READ ${note.title}`),note.id,note.title,"interact","ready","OPTIONAL FIELD NOTE");
    return interactionPromptResult("", null, null, null, "inactive", null);
  }

  function activeInteractionPromptOwner() { const owner = state.hole
        ?.interactionPromptOwner;
    if (!owner || !state.hole.prompt || owner.prompt !== state.hole.prompt
    ) { return null;
    }
    return owner;
  }

  function interactionPromptRelationship(targetId, promptOwner = activeInteractionPromptOwner(),
    bottomRailActive = fieldInteractionPromptOwnsBottomRail()) { const ownerMatches = Boolean(
      promptOwner && promptOwner.targetId === targetId);
    return { targetId, bottomRailActive, ownerTargetId: promptOwner?.targetId || null, ownerLabel:
        promptOwner?.label || null, ownerBinding: promptOwner?.binding || null, ownerMatches,
      ownsInteractBinding: bottomRailActive && ownerMatches && promptOwner?.binding === "interact",
      conflictsWithOwner: Boolean(bottomRailActive && promptOwner && !ownerMatches), rule:
        "one_interact_binding_one_authoritative_target", };
  }

  /**
   * Gives one ready Interact owner a quiet visual decision lane without
   * removing other physical props, collision truth, or map information.
   * An overlapping usable object remains visible so simultaneous actions do
   * not become hidden; only distant advisory marker cards yield.
   */
  function readyInteractionFocusPresentation(targetId = null, inReach = false, promptOwner =
      activeInteractionPromptOwner()) { const active = Boolean(promptOwner?.targetId &&
        promptOwner.binding === "interact" && promptOwner.availability === "ready");
    const ownerMatches = Boolean(active && targetId === promptOwner.targetId);
    const deferred = Boolean(active && !ownerMatches && !inReach);
    return { active, deferred, ownerTargetId: active
          ? promptOwner.targetId
          : null, ownerLabel: active
          ? promptOwner.label
          : null, ownerMatches, overlappingActionRetained: Boolean(active && !ownerMatches && inReach),
      markerAlpha: deferred ? 0 : 1, physicalArtRetained: true, collisionTruthRetained: true,
      courseMapRetained: true, gameplayEffect: "none", presentation: deferred
          ? "ready_interaction_defers_distant_advisory_cards_while_world_art_and_map_truth_remain"
          : "ordinary_world_marker_visibility", rule:
        "one_ready_action_owns_the_decision_lane_without_hiding_overlapping_actions_or_changing_the_world",
    };
  }

  /**
   * Applies the same focus rule to advisory overlays such as a nearby footing
   * bypass. A hazard the player is actually standing in stays authoritative;
   * only optional approach advice yields to the ready action.
   */
  function footingHazardAdvisoryFocusPresentation(localHazardActive = false, promptOwner =
      activeInteractionPromptOwner(), immediateRouteOwner = null) { const interactionFocus =
      readyInteractionFocusPresentation(null, false, promptOwner);
    const urgentRouteFocus = Boolean(immediateRouteOwner && !localHazardActive);
    const readyActionFocus = Boolean(interactionFocus.active && !localHazardActive);
    const deferred = Boolean(urgentRouteFocus || readyActionFocus);
    return { deferred, deferredBy: urgentRouteFocus
          ? `${immediateRouteOwner.owner}:${immediateRouteOwner.id}`
          : readyActionFocus
          ? `ready_interaction:${interactionFocus.ownerTargetId}`
          : null, urgentLocalHazardRetained: Boolean(localHazardActive && (interactionFocus.active ||
              immediateRouteOwner
            )), immediateRouteOwner: immediateRouteOwner
          ? { id: immediateRouteOwner.id, owner: immediateRouteOwner.owner, label:
                immediateRouteOwner.label, }
          : null, interactionFocus, gameplayEffect: "none", rule:
        "ready_action_or_immediate_route_defers_optional_advice_but_never_silences_an_active_escape_hazard",
    };
  }

  function changeRequestEnabled(hole = state.hole) { return Boolean(hole?.overtime);
  }

  function activeChangeRequest() { return activeRunVariant()
      .changeRequest;
  }

  function activeSprintReviews() { return activeRunVariant()
      .reviews || [];
  }

  function sprintReviewCleared(review) { return Boolean(state.hole?.reviewsCleared?.includes(review.id),
    );
  }

  function golfBallCapacity() { return state.hole?.overtime ? 2 : 4;
  }

  function golfBallDangerState(ball) { const hole = state.hole;
    const joeDistance = worldDistance(hole.joe, ball);
    const activeLure = Boolean(hole.distraction) && hole.distractionTimer > 0 && worldDistance(
        hole.distraction, ball) < 2;
    return { activeLure, joeDistance, dangerous: activeLure || joeDistance < 32, };
  }

  function nearestRecoverableBall(point = state.player) { const balls =
      state.hole?.recoverableBalls || [];
    let nearest = null;
    let distance = Infinity;
    for (let index = 0;
      index < balls.length;
      index += 1
    ) { const candidateDistance = worldDistance(point, balls[index]);
      if (candidateDistance < distance) { nearest = balls[index];
        distance = candidateDistance;
      }
    }
    return { ball: nearest, distance: nearest ? distance : null, };
  }

  function freshBallAimState() { return { active: false, source: null, angle: 0, holdSeconds: 0, power: 0,
      target: null, preview: null, craftPreview: null, craftCueIds: [], };
  }

  function freshPracticeDrill(enabled) { return { active: enabled, completed: false, reclaimed: false,
      stage: enabled
        ? "chip_at_bell"
        : "already_learned", target: { ...TEE_PRACTICE_TARGET, }, attempts: 0, misses: 0,
      landedBallId: null, lastCorrection: null, lastMissDistance: 0, };
  }

  function freshLivingRoadmap() { return { totalCutMeters: 0, activeLaneMeters: 0, longestLaneMeters: 0,
      laneId: 1, sectionsPublished: 0, playerEntries: 0, playerOnCut: false, tutorialShown: false,
      pulseTimer: 0, publishedMarkId: null, };
  }

  function freshNavigationGuide() { return { targetId: null, targetLabel: null, targetColor: "#d8b46b",
      target: null, approach: null, path: [], lastPlayerX: Infinity, lastPlayerY: Infinity,
      refreshTimer: 0, direction: "STRAIGHT", distance: 0, selectionReason: "nearest_available",
      nearestCandidateId: null, nearestCandidateDistance: 0, incumbentId: null, incumbentDistance: 0,
      challengerAdvantageMeters: 0, switchThresholdMeters: NAVIGATION_TARGET_SWITCH_ADVANTAGE_METERS,
      collisionRecovery: null, collisionRecoveryExpiresAt: 0, collisionRecoveries: 0, };
  }

  function freshTensionDirector() { return { phase: "quiet", phaseSeconds: 0, phaseChanges: 0,
      pressure: 0.08, quietSeconds: 0, beatTimer: 10.5, cooldownSeconds: 4, reliefSeconds: 0,
      pendingIntercept: null, beatCount: 0, warningCount: 0, interceptCount: 0, cancelledIntercepts: 0,
      lastInterceptZone: -1, observedZone: 0, lastBeat: "opening_grace", lastBeatSeconds: 0, omen: null,
      omenCount: 0, silentStalk: null, silentStalkCount: 0, silentStalkCooldownSeconds: 10,
      rearSighting: null, rearSightingCount: 0, rearSightingCooldownSeconds: 7, coverAudit: null,
      coverAuditCount: 0, coverAuditCooldownSeconds: 6, accentCooldown: 0, lastAccent: null,
      encounterActive: false, encounterSeconds: 0, contactClearSeconds: 0, recoveries: 0,
      lastRecovery: null, };
  }

  /**
   * Tracks the pressure created when the player crosses Joe's forward line.
   * Joe follows only a crossing he actually saw or heard. The stored evidence
   * expires independently of the player's position after contact is lost.
   */
  function freshVerticalPassPressure() { return { active: false, awareness: 0, target: null,
      evidence: null, playerLead: 0, lateralSeparation: 0, warnings: 0, creepSeconds: 0,
      warningCooldown: 0, lastOutcome: "clear", };
  }

  function freshShelterMemory() { return { currentId: null, currentLabel: null, currentTarget: null,
      currentSeconds: 0, settleSeconds: 0, countedCurrentVisit: false, visits: {}, auditedShelters: [],
      warnings: 0, investigations: 0, escapesBeforeArrival: 0, lastOutcome: null, };
  }

  function freshMowerAcoustics() { return { occluded: false, blockerId: null, blockerCount: 0,
      material: "open_air", filterHz: 6200, transmission: 1, reflection: 0.008, pan: 0,
      direction: "center", distance: null, previousDistance: null, radialVelocity: 0,
      dopplerMultiplier: 1, source: "joe", };
  }

  function freshHorrorDirector() { return { intensity: 0.04, eventTimer: 12.5, fogSurgeSeconds: 0,
      lightFailureSeconds: 0, manifestation: null, visualFlashTimer: 14.5, visualFlash: null,
      visualFlashCount: 0, joeFlashCount: 0, courseTearCount: 0, eventCount: 0, apparitionCount: 0,
      fogSurgeCount: 0, lightFailureCount: 0, observedZone: 0, lastEvent: "opening_stillness",
      lastEventSeconds: 0, };
  }

  function freshPredatorTactics() { return { active: null, phase: "idle", timer: 0, duration: 0, cooldown:
        PREDATOR_TACTIC_COOLDOWN_SECONDS, target: null, evidence: null, escapePlan: null, seed: 0,
      starts: 0, completions: 0, cancellations: 0, falseRetreats: 0, coverShreds: 0,
      coverShredDeferrals: 0, lastCoverShredDeferral: null, interceptsObserved: 0, lastTactic: null,
      lastOutcome: null, history: [], };
  }

  function freshZoneSetPieceState() { return {
      queue:freshZoneCueQueue(COURSE_ZONES.length),activeZone:null,anchor:null,deferredBy:null,cancelled:0,
      active: null, timer: 0, duration: 0, seed: 0, triggered: COURSE_ZONES.map(() => false), counts:
        COURSE_ZONES.map(() => 0), total: 0, };
  }

  function freshComposureState() { return { value: 1, target: 1, lowest: 1, state: "steady",
      previousState: "steady", lowSeconds: 0, recoveries: 0, shocks: 0, pulse: 0, };
  }

  function freshCrosswind(variantIndex = 0) { return { phase: "calm", timer: 13.5 + variantIndex * 1.8,
      direction: variantIndex % 2 === 0
          ? 1
          : -1, eventCount: 0, lastZone: -1, maskedSeconds: 0, currentDistance: 0, totalMaskedDistance: 0,
      windRuns: 0, awardGiven: false, presentationTimer: 0, lastTravelDistance: 0, lastOutcome: null, };
  }

  function freshNerveHold() { return { progress: 0, active: false, armed: false, completions: 0,
      cooldown: 0, lastZone: null, joeDistance: null, graceRemaining: 0, interruption: null,
      exitWindow: 0, blockedReason: "not_concealed", tutorialShown: false, };
  }

  function freshCadenceRead() { return { progress: 0, armed: false, active: false, completions: 0,
      cooldown: 0, lastZone: null, joeDistance: null, blockedReason: "not_in_shelter",
      tutorialShown: false, forecast: null, };
  }

  function defaultKeyboardBindings() { return Object.fromEntries(KEYBOARD_BINDING_ROWS.map((binding) => [
        binding.id, binding.defaultCode]));
  }

  function validKeyboardBindings(value, version = 0) { return actionBindings('onFoot', value, version);
  }

  function pressureDifficulty(pressure) { return pressure < 0.9 ? "relaxed" : pressure > 1.1 ? "hard" : "standard"; }
  function readSavedPreferences() { const systemReducedMotion = typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { const parsed = campaignPreferences(systemReducedMotion);
      return { muted: parsed.muted, volume: Number.isFinite(parsed.volume)
            ? Math.max(0, Math.min(1, parsed.volume))
            : 0.72, ambienceVolume: Number.isFinite(parsed.ambienceVolume)
            ? Math.max(0, Math.min(1, parsed.ambienceVolume))
            : 0.9, mowerVolume: Number.isFinite(parsed.mowerVolume)
            ? Math.max(0, Math.min(1, parsed.mowerVolume))
            : 1, effectsVolume: Number.isFinite(parsed.effectsVolume)
            ? Math.max(0, Math.min(1, parsed.effectsVolume))
            : 1, dangerVolume: Number.isFinite(parsed.dangerVolume)
            ? Math.max(0, Math.min(1, parsed.dangerVolume))
            : 0.9, musicVolume: Number.isFinite(parsed.musicVolume)
            ? Math.max(0, Math.min(1, parsed.musicVolume))
            : 0.85, soundCaptions: parsed.soundCaptions === true, subtitles:
          typeof parsed.subtitles === "boolean"
            ? parsed.subtitles
            : true, subtitleSize: Number.isFinite(parsed.subtitleSize)
            ? Math.max(0.8, Math.min(1.4, parsed.subtitleSize))
            : 1, captionBackground: Number.isFinite(parsed.captionBackground)
            ? Math.max(0, Math.min(1, parsed.captionBackground))
            : 0.78, threatCaptions: typeof parsed.threatCaptions === "boolean"
            ? parsed.threatCaptions
            : true, reducedMotion: typeof parsed.reducedMotion === "boolean"
            ? parsed.reducedMotion
            : systemReducedMotion, effectsDensity: Number.isFinite(parsed.effectsDensity)
            ? clamp(parsed.effectsDensity, 0.5, 1)
            : 1, highContrastNavigation: parsed.highContrastNavigation === true, pursuitIntensity:
          Number.isFinite(parsed.pursuitIntensity)
            ? Number((0.8 + Math.round((clamp(parsed.pursuitIntensity, 0.8, 1.2) -
                      0.8
                    ) / 0.2) * 0.2
                ).toFixed(2))
            : 1,
        lookSensitivity: Number.isFinite(parsed.lookSensitivity) ? clamp(parsed.lookSensitivity, 0.4, 1.8) : 1,
        stickDeadzone: Number.isFinite(parsed.stickDeadzone) ? clamp(parsed.stickDeadzone, 0.1, 0.3) : 0.22,
        uiScale: Number.isFinite(parsed.uiScale) ? clamp(parsed.uiScale, 1, 1.3) : 1,
        brightness: Number.isFinite(parsed.brightness) ? clamp(parsed.brightness, 0.8, 1.6) : 1,
        rumble: parsed.rumble, filmGrain: parsed.filmGrain, graphicsQualityIndex: Math.max(0, ["auto","low","medium","high"].indexOf(parsed.graphicsQuality)),
        invertLook: typeof parsed.invertLook === "boolean" ? parsed.invertLook : false,
        focusedHud: typeof parsed.focusedHud === "boolean" ? parsed.focusedHud : true,
        clearScenery: typeof parsed.clearScenery === "boolean" ? parsed.clearScenery : true,
        screenTexture: typeof parsed.screenTexture === "boolean" ? parsed.screenTexture : false,
        guidedHints: typeof parsed.guidedHints === "boolean" ? parsed.guidedHints : true,
        freeLook: typeof parsed.freeLook === "boolean" ? parsed.freeLook : true,
        clearNavigation: typeof parsed.clearNavigation === "boolean" ? parsed.clearNavigation : true,
        routeGuidance: parsed.routeGuidance === true,
        learnedControls: Object.fromEntries(["move","look","interact","chip","cover"].map(key=>[key,parsed.learnedControls?.[key]===true])),
        learnedControlsByDevice: Object.fromEntries(["keyboard","gamepad","touch"].map(device=>[device,
          Object.fromEntries(["move","look","interact","chip","cover"].map(key=>[key,
            parsed.learnedControlsByDevice?.[device]?.[key]===true || device==="keyboard" && !parsed.learnedControlsByDevice && parsed.learnedControls?.[key]===true]))])),
        keyboardBindings: validKeyboardBindings(parsed.keyboardBindings,
            parsed.keyboardBindingsVersion || 0), };
    } catch { preferencesStorageAvailable = false;
      return { volume: 0.72, ambienceVolume: 0.9, mowerVolume: 1, effectsVolume: 1, dangerVolume: 0.9,
        musicVolume: 0.85, subtitles: true, soundCaptions: false, subtitleSize: 1,
        captionBackground: 0.78, threatCaptions: true, reducedMotion: systemReducedMotion,
        effectsDensity: 1, highContrastNavigation: false, pursuitIntensity: 1, lookSensitivity: 1,
        stickDeadzone: 0.22, uiScale: 1, brightness: 1,
        rumble: 0.5, filmGrain: true, graphicsQualityIndex: 0, invertLook: false, focusedHud: true,
        clearScenery: true, screenTexture: false, guidedHints: true, freeLook: true,
        clearNavigation: true, routeGuidance: false, learnedControls: {}, learnedControlsByDevice: {},
        keyboardBindings: defaultKeyboardBindings(), };
    }
  }

  function validCourseEchoPath(path) { if (!Array.isArray(path)) { return [];
    }
    const samples = [];
    let previousTime = -1;
    let previousDistance = -1;
    for (let index = 0;
      index < path.length && samples.length < MAX_COURSE_ECHO_SAMPLES;
      index += 1
    ) { const sample = path[index];
      if (!sample || !Number.isFinite(sample.t) || !Number.isFinite(sample.x) ||
        !Number.isFinite(sample.y) || !Number.isFinite(sample.d)
      ) { continue;
      }
      const time = Math.max(0, sample.t);
      const distance = Math.max(0, sample.d);
      if (time < previousTime || distance < previousDistance
      ) { continue;
      }
      samples.push({ t: Number(time.toFixed(2)), x: Number(clamp(sample.x, -COURSE_MAX_X, COURSE_MAX_X,
          ).toFixed(2)), y: Number(clamp(sample.y, COURSE_MIN_Y, COURSE_LENGTH).toFixed(2)),
        d: Number(distance.toFixed(2)), });
      previousTime = time;
      previousDistance = distance;
    }
    return samples.length >= 2
      ? samples
      : [];
  }

  function validCareerRecord(record) { if (!record || !Number.isFinite(record.score) ||
      !Number.isFinite(record.timeSeconds) || typeof record.grade !== "string"
    ) { return null;
    }
    const variantId = RUN_VARIANTS.some((variant) => variant.id === record.variantId)
      ? record.variantId
      : null;
    return { ruleset: typeof record.ruleset === "string" ? record.ruleset : "legacy",
      pressure: Number.isFinite(record.pressure) ? record.pressure : 1,
      score: Math.max(0, Math.round(record.score)), timeSeconds: Math.max(0, record.timeSeconds),
      grade: record.grade.slice(0, 1), route: record.route === "drain" ? "drain" : "shed", variantId,
      overtime: record.overtime === true, ghostPath: variantId
        ? validCourseEchoPath(record.ghostPath)
        : [], };
  }

  function emptyPerformanceStamps() { const stamps = {};
    for (let index = 0;
      index < RUN_VARIANTS.length;
      index += 1
    ) { stamps[RUN_VARIANTS[index].id
      ] = [];
    }
    return stamps;
  }

  function validPerformanceStamps(savedStamps) { const stamps = emptyPerformanceStamps();
    if (!savedStamps || typeof savedStamps !== "object"
    ) { return stamps;
    }
    const validIds = new Set(PERFORMANCE_STAMPS.map((stamp) => stamp.id));
    for (let index = 0;
      index < RUN_VARIANTS.length;
      index += 1
    ) { const variantId = RUN_VARIANTS[index].id;
      const saved = savedStamps[variantId];
      if (!Array.isArray(saved)) { continue;
      }
      stamps[variantId] = [...new Set(saved.filter((id) =>
            validIds.has(id)))];
    }
    return stamps;
  }

  function validShotCraftBook(savedBook) { if (!Array.isArray(savedBook)) { return [];
    }
    const validIds = new Set(SHOT_CRAFT_BOOK.map((entry) => entry.id));
    return [...new Set(savedBook.filter((id) =>
          validIds.has(id)))];
  }

  function readSavedCareer() { try { const parsed = JSON.parse(
        window.localStorage.getItem(CAREER_STORAGE_KEY) || "{}");
      return { roundsStarted: Number.isFinite(parsed.roundsStarted)
          ? Math.max(0, Math.round(parsed.roundsStarted))
          : 0, escapes: Number.isFinite(parsed.escapes)
          ? Math.max(0, Math.round(parsed.escapes))
          : 0, captures: Number.isFinite(parsed.captures)
          ? Math.max(0, Math.round(parsed.captures))
          : 0, golfLessonCompleted: parsed.golfLessonCompleted === true, lastCaptureCause:
          CAPTURE_REVIEW_IDS.has(parsed.lastCaptureCause)
            ? parsed.lastCaptureCause
            : null, captureCauseStreak: Number.isFinite(parsed.captureCauseStreak)
            ? clamp(Math.round(parsed.captureCauseStreak), 0, 99)
            : 0, completedVariants: Array.isArray(parsed.completedVariants)
          ? [...new Set(parsed.completedVariants.filter((id) =>
                  RUN_VARIANTS.some((variant) => variant.id === id)))]
          : [], filedChangeRequests: Array.isArray(parsed.filedChangeRequests)
          ? [...new Set(parsed.filedChangeRequests.filter((id) =>
                    RUN_VARIANTS.some((variant) =>
                        variant.id === id)))]
          : [], selectedVariantId: RUN_VARIANTS.some((variant) =>
              variant.id === parsed.selectedVariantId)
            ? parsed.selectedVariantId
            : null, performanceStamps: validPerformanceStamps(parsed.performanceStamps), shotCraftBook:
          validShotCraftBook(parsed.shotCraftBook), overtimeEnabled: parsed.overtimeEnabled === true,
        overtimeEscapes: Number.isFinite(parsed.overtimeEscapes)
          ? Math.max(0, Math.round(parsed.overtimeEscapes))
          : 0, overtimeCaptures: Number.isFinite(parsed.overtimeCaptures)
          ? Math.max(0, Math.round(parsed.overtimeCaptures))
          : 0, overtimeBest: validCareerRecord(parsed.overtimeBest),
        legacyRecords: Array.isArray(parsed.legacyRecords) ? parsed.legacyRecords.map(validCareerRecord).filter(Boolean).slice(-64) : [],
        routes: { shed: validCareerRecord(parsed.routes?.shed),
          drain: validCareerRecord(parsed.routes?.drain), }, };
    } catch { careerStorageAvailable = false;
      return { roundsStarted: 0, escapes: 0, captures: 0, golfLessonCompleted: false,
        lastCaptureCause: null, captureCauseStreak: 0, completedVariants: [], filedChangeRequests: [],
        selectedVariantId: null, performanceStamps: emptyPerformanceStamps(), shotCraftBook: [],
        overtimeEnabled: false, overtimeEscapes: 0, overtimeCaptures: 0, overtimeBest: null,
        legacyRecords: [], routes: { shed: null, drain: null }, };
    }
  }

  const savedPreferences = readSavedPreferences();
  // The shared Difficulty (settable in any chapter) is Joe pressure here:
  // relaxed 0.8, standard 1, hard 1.2. A stored choice wins over an older
  // Night Order-only pressure value; with neither stored, nothing changes.
  {
    const sharedDifficulty = { relaxed: 0.8, standard: 1, hard: 1.2 }[readRecord(SETTINGS_STORAGE_KEY).difficulty];
    if (sharedDifficulty !== undefined) savedPreferences.pursuitIntensity = sharedDifficulty;
    savedPreferences.difficulty = pressureDifficulty(savedPreferences.pursuitIntensity);
    savedPreferences.graphicsQuality = ["auto","low","medium","high"][savedPreferences.graphicsQualityIndex];
  }
  const writePreferenceChanges = preferenceWriter(SETTINGS_STORAGE_KEY, savedPreferences);
  window.RCScene3D?.setBrightness?.(savedPreferences.brightness);
  const savedCareer = readSavedCareer();

  // Rumble, heartbeat pulse and near-miss feedback; presentation only.
  const nightFeel = createNightFeel({ rumbleStrength: () => state.rumble });
  const nightDread = createCampaignDread({ chapter: "night-order" });
  const pondChorus = createPondChorus();
  // Photo mode (P or the pause card's button, only while paused): a free camera passed to the scene as a view override.
  const nightPhoto = createNightPhoto({ canvas, shell: canvas.parentElement, render: () => render(),
    origin: () => ({ x: state.player.x, y: state.player.y, yaw: lookBackView().angle, pitch: state.player.pitch || 0, fov: spatialPreferences().fov, eye: state.hole.rebuild.eyeHeight || RCQuality.scale.eye }),
    metres: () => ({ x: RCQuality.scale.x * RCQuality.scale.meters, y: RCQuality.scale.meters }),
    canOpen: () => state.mode === "paused" && spatialViewEnabled() && !state.hole.rebuild.lab && !document.querySelector("dialog[open]") });
  document.getElementById("photo-launch")?.addEventListener("click", () => nightPhoto.open());
  const state = { mode: "gate", time: 0, menuIndex: 0, pauseIndex: 0, resultIndex: 0,
    stingerPlayed: false, subtitles: savedPreferences.subtitles,
    soundCaptions: savedPreferences.soundCaptions, subtitleSize: savedPreferences.subtitleSize,
    brightness: savedPreferences.brightness, rumble: savedPreferences.rumble,
    filmGrain: savedPreferences.filmGrain, graphicsQualityIndex: savedPreferences.graphicsQualityIndex,
    captionBackground: savedPreferences.captionBackground,
    threatCaptions: savedPreferences.threatCaptions, reducedMotion: savedPreferences.reducedMotion,
    effectsDensity: savedPreferences.effectsDensity, highContrastNavigation: savedPreferences
        .highContrastNavigation, pursuitIntensity: savedPreferences.pursuitIntensity,
    muted: savedPreferences.muted === true, volume: savedPreferences.volume,
    ambienceVolume: savedPreferences.ambienceVolume, mowerVolume: savedPreferences.mowerVolume,
    effectsVolume: savedPreferences.effectsVolume, dangerVolume: savedPreferences.dangerVolume,
    musicVolume: savedPreferences.musicVolume ?? 0.85, keyboardBindings:
      savedPreferences.keyboardBindings, lookSensitivity: savedPreferences.lookSensitivity,
    stickDeadzone: savedPreferences.stickDeadzone, uiScale: savedPreferences.uiScale,
    invertLook: savedPreferences.invertLook, focusedHud: savedPreferences.focusedHud,
    ...RCFoundation.readComfort(), clearScenery: savedPreferences.clearScenery,
    screenTexture: savedPreferences.screenTexture, guidedHints: savedPreferences.guidedHints,
    freeLook: savedPreferences.freeLook, clearNavigation: savedPreferences.clearNavigation,
    routeGuidance: savedPreferences.routeGuidance, learnedControls: savedPreferences.learnedControls,
    learnedControlsByDevice: savedPreferences.learnedControlsByDevice, lessonInputMethod: null,
    settingsFieldPage: 0, inputMethod: "keyboard", settingsIndex: 0, settingsPage: "mix", bindingIndex: 0,
    bindingCaptureId: null, bindingStatus: "Select an action, then press Enter to reassign it.",
    settingsReturnMode: "menu", career: savedCareer, portfolioVariantId: RUN_VARIANTS[0].id,
    overtimeSelected: false, status: "One last action item. One locked gate.", pendingCourseStart: false,
    lastJoeCaptureLineId: null,
    lastJoeCaptureLineIds: (() => {const ids=readRecord("rough-cut.level-one-defeats.v1").ids;return Array.isArray(ids)?ids.filter(id=>typeof id==="string").slice(-JOE_CAPTURE_HISTORY_LIMIT):[];})(),
    manualTime: false, transitionAlpha: 0, shedReached: false, keys: new Set(), gamepad: {
      connected: false, id: "", inputX: 0, inputY: 0, lookX: 0, crouch: false, sprint: false,
      focus: false, lookBack: false, previousButtons: [],
      previousDirections: { up: false, down: false, left: false, right: false }, }, touch: { seen: false,
      lookPointerId: null, lookLastX: 0, movePointerId: null, moveX: 0, moveY: 0, aimPointerId: null,
      aimStartX: 0, aimSteer: 0, interactPointerId: null, sprintPointerId: null, crouchPointerId: null,
      focusPointerId: null, lookBackPointerId: null, }, player: { x: 0, y: 0, heading: 0, yaw: 0 },
    hole: { variantIndex: 0, variantId: RUN_VARIANTS[0].id, overtime: false, phase: "find_key",
      keyCollected: false, nightOrderActionsCompleted: [], nightOrderActivation: null,
      stationFeedback: null, nightOrderHandoff: null, quietLog: null, tacticalPayoff: null,
      reviewLightsOutTimer: 0, reviewRewardChoices: [], engagement: freshEngagementState(),
      rebuild: freshRebuildState(), changeRequestCollected: false, appealUsed: false,
      appealWindowSeen: false, appealWindowWasEligible: false, appealDocument: null, appealReviewTimer: 0,
      appealActivationDistance: null, reviewsCleared: [], reviewRewards: 0, filingReduction: 0,
      golfBalls: 4, reviewBallReserve: 0, recoverableBalls: [], nextRecoverableBallId: 1,
      ballsRecovered: 0, noise: 0, joe: { x: 44, y: 185, mode: "patrol", alert: 0, patrolIndex: 0,
        patrolPause: 0, patrolCustomTarget: null, routeObstacle: null, routeSide: 1, steeringAngle: 0,
        stuckTimer: 0, rerouteCount: 0, routePath: [], routeTarget: null, repathTimer: 0,
        minimumObstacleClearance: 99, lastCutPoint: { x: 44, y: 185 }, effectLastX: 44, effectLastY: 185,
        effectHeading: Math.PI * 0.5, effectSpeed: 0, clippingCarry: 0, clippingsEmitted: 0,
        scrapeCooldown: 0, scrapeBursts: 0, wet: false, sand: false, }, distraction: null,
      distractionTimer: 0, suspicionTarget: null, fieldSignalBreakaway: { sourceId: null, quietSeconds: 0,
        quietReady: false, rewardTimer: 0, rewardMessage: "", feedbackTimer: 0, lastFeedback: null,
        attempts: 0, completed: [], lastOutcome: null, lastNavigationHandoff: null, },
      searchContext: null, noiseHazards: freshNoiseHazardState(), activeNoiseHazard: null,
      noiseHazardsTriggered: 0, noiseHazardsStepped: 0, noiseHazardsTriggeredByBall: 0,
      noiseHazardTutorialSeen: false, sprinklerUsed: false, sprinklerSoakTimer: 0, wetTrapCount: 0,
      wetTrapSeconds: 0, wetTrackCount: 0, sandTrapCount: 0, sandTrapSeconds: 0, sandTrackCount: 0,
      sandSeconds: 0, sandZoneEntries: 0, activeSandZoneId: null, footingHazardSeconds: 0,
      footingHazardEntries: 0, activeFootingHazardId: null, footingNavigationOverride: null,
      footingRecoveryTimer: 0, footingRecoveryZoneId: null, footingRecoveryKind: null,
      drainUnlocked: false, escapeRoute: null, escapeFiling: { active: false, sealing: false, route: null,
        progress: 0, duration: 0, sealProgress: 0, sealDuration: ESCAPE_SEAL_DURATION, stage: 0,
        attempts: 0, cancellations: 0, completed: false, capturedDuringFiling: false,
        lastInterruption: null, joeDistanceAtStart: null, }, crouched: false, concealment: 0,
      lostSightTimer: 0, searchTimer: 0, lastSeenPlayer: null, lineBlockedBy: null, hasLineOfSight: false,
      ballThrowsUsed: 0, ballAim: freshBallAimState(), ballFlight: null, ballRoll: null, practiceDrill:
        freshPracticeDrill(!savedCareer.golfLessonCompleted), prompt: "", interactionPromptOwner: null,
      fieldCommitmentPressure: freshFieldCommitmentPressure(), interactionRejection: { targetId: null,
        localStatus: null, message: null, timer: 0, attemptsSuppressed: 0, retreatRadius: 0, },
      message: "South gate locked. Complete three field checks, then secure and file an exit.",
      messageTimer: 4, elapsed: 0, tutorialVisible: true, tutorialPage: 0, quickRematch: false,
      rematchTarget: null, hasMoved: false, cameraMotion: freshCourseCameraMotion(), lookBack:
        freshLookBackState(), panicMomentum: 0, panicTarget: 0, locomotionPhase: 0,
      lastMovementRequestedDistance: 0, lastMovementAppliedDistance: 0, lastMovementDeltaSeconds: 0,
      lastMovementRequestedX: 0, lastMovementRequestedY: 0, lastMovementAppliedX: 0,
      lastMovementAppliedY: 0, moveVector: { x: 0, y: 0 }, moveHintTimer: 0, moveHintDuration:
        MOVEMENT_FEEDBACK_AFTERGLOW_DURATION, moveHintActive: false, controlHintTimer: 12,
      controlHintSource: "onboarding", travelDistance: 0, courseEchoRecord: null, courseEchoSamples: [
        { t: 0, x: 0, y: 0, d: 0 }], blockedTimer: 0, blockedObstacle: null, blockedDirection: null,
      blockedEscape: null, blockedLandmark: null, blockedWorldX: 0, blockedWorldY: 0, blockedRadius: 0,
      blockedRadiusX: 0, blockedRadiusY: 0, southGateImpactTimer: 0, southGateImpacts: 0,
      blockedContactStartedAt: -Infinity, blockedContactRefreshedAt: -Infinity, blockedTransferFrom: null,
      blockedTransferTimer: 0, blockedCueCooldown: 0, navigationGuide: freshNavigationGuide(),
      previousJoeMode: "patrol", joeBark: null, joeBarkTimer: 0, joeBarkDeferredByCollision: false,
      joeBarkCollisionSettleTimer: 0, joeBarkResumeFadeTimer: 0, joeBarkSerial: 0, joeBarkContext: null,
      joeBarkHistory: [], captureDialogue: null, captureReview: null, lastJoeContact: null,
      stateBanner: "", stateBannerTimer: 0, stateBannerLockTimer: 0, detectionPulse: 0, heartbeatTimer: 0,
      lastStepDistance: 0, lastKnownJoe: null, lastKnownJoeTimer: 0, captions: [], worldEffects: [],
      peakWorldEffects: 0, worldParticles: [], nextWorldParticleId: 1, peakWorldParticles: 0,
      screenParticles: [], peakScreenParticles: 0, groundResponses: [], peakGroundResponses: 0,
      playerStepSerial: 0, turfMarks: [], livingRoadmap: freshLivingRoadmap(), nextTurfMarkId: 1,
      lastPlayerTrackDistance: 0, tracksCreated: 0, tracksDiscovered: 0, trackTutorialShown: false,
      trailWarningTimer: 0, trailDiscoveryCooldown: 0, trailChain: 0, trailChainTimer: 0,
      trailTarget: null, trailApproachTimer: 0, trailBreaks: 0, bestTrailBreak: 0, trailColdTimer: 0,
      cutTraceProgress: 0, cutTraceCandidateId: null, cutTraceMemory: null, cutTraceLocks: 0,
      cutTraceLoggedIds: [], cutTraceCueCooldown: 0, cutTracePresentationTimer: 0, counterRoutes: 0,
      counterRouteQuietTimer: 0, blindsideTransfers: 0, blindsideTransfer: null,
      blindsideTransferCooldown: 0, blindsidePreviousShelter: null, blindsidePreview: null,
      blindsidePreviewRefresh: 0, blindsideTutorialShown: false, nerveHold: freshNerveHold(), cadenceRead:
        freshCadenceRead(), zoneIndex: 0, zoneBannerTimer: 0, zoneVisits: COURSE_ZONES.map(
        (zone, index) =>
          index === 0 ? 1 : 0), blackoutTimer: 0, dreadTimer: 0, tensionDirector: freshTensionDirector(),
      verticalPassPressure: freshVerticalPassPressure(), shelterMemory: freshShelterMemory(),
      mowerAcoustics: freshMowerAcoustics(), horrorDirector: freshHorrorDirector(), predatorTactics:
        freshPredatorTactics(), zoneSetPiece: freshZoneSetPieceState(), composure: freshComposureState(),
      crosswind: freshCrosswind(0), statusRequest: freshStatusRequest(RUN_VARIANTS[0]), focus: false,
      environment: null, discoveredY: 0, minimumPlayerClearance: 99, detection: 0, detectionSource: null,
      detectionWarning: false, playerAudible: false, movementHearing: null, visibilityRange: 0,
      hearingRange: 0, attemptRecorded: false, result: null, maxDetection: 0, pursuitSeconds: 0,
      crouchedSeconds: 0, sprintSeconds: 0, chaseCount: 0, chaseBreaks: 0, closeCalls: 0, razorCuts: 0,
      riskPremiumBanked: 0, riskBreakBonuses: [], currentRiskPremium: 150, riskAward: null,
      secondWindTimer: 0, secondWindDuration: 0, secondWindActivations: 0, deliveryChain: 0,
      deliveryPeak: 0, deliveryTimer: 0, deliveryBonus: 0, deliveryEvents: [], deliveryFamilyCounts: {},
      deliveryAward: null, deliveryAwardQueue: [], deliveryAwardOverflowMerges: 0, shotCraftEvents: [],
      shotCraftCounts: { pressure: 0, bank: 0, lieSwitch: 0, }, liveProjectionTimer: 0,
      liveProjection: null, scorePhase: 0, scoreStepIndex: -1, scoreBeatPulse: 0, scoreNotesPlayed: 0,
      closestJoeDistance: Infinity, chaseClosestDistance: Infinity, }, };

  let lastFrame = performance.now();
  let lastPresentedFrame = lastFrame;
  let audioContext = null;
  let courseAnnouncement = null;
  let masterGain = null;
  let outputAnalyser = null;
  const outputSamples = new Float32Array(1024);
  const audioLevels={peak:0,clippedSamples:0,samples:0};
  let ambienceBusGain = null;
  let mowerBusGain = null;
  let effectsBusGain = null;
  let dangerBusGain = null;
  let musicBusGain = null;
  let horrorScore = null;
  let motorGain = null;
  let motorOscillator = null;
  let cutterOscillator = null;
  let noiseSource = null;
  let noiseGain = null;
  let motorPanNode = null;
  let motorOcclusionFilter = null;
  let motorReflectionDelay = null;
  let motorReflectionGain = null;
  let ambienceSource = null;
  let ambienceGain = null;
  let ambienceFilter = null;
  let ambienceDrone = null;
  let ambienceDroneGain = null;
  let scoreGain = null;
  let scoreFilter = null;
  let scoreRootOscillator = null;
  let scoreFifthOscillator = null;
  let scoreTensionOscillator = null;
  let scoreRootGain = null;
  let scoreFifthGain = null;
  let scoreTensionGain = null;
  let sharedNoiseBuffer = null;
  let atmosphericAudio = null;
  let atmosphericAudioHole = null;
  let atmosphericMusicHush = 1;
  let openingStorySlide = OPENING_SLIDES[0];
  const openingStory = createOpeningStory({
    advanceKeys:()=>[state.keyboardBindings?.interact||'KeyE','Enter','Space'],
    reducedMotion:()=>state.reducedMotion, captions:()=>state.subtitles, onGesture:()=>ensureAudio(),
    toggleFullscreen, onSlide:slide=>{openingStorySlide=slide;updateAudio();}, finish:()=>{
      state.keys.clear();clearTouchInputs(true);mouseLook.reset();
      if(gameplayAssetSummary().ready)enterFirstHoleGuide();
      else {enterMenu();state.pendingCourseStart=true;state.status='PREPARING COURSE';render();}
    }, });

  function savePreferences() { RCFoundation.saveComfort(state);
    try { const persisted = writePreferenceChanges({ muted: state.muted,
          volume: Number(state.volume.toFixed(2)),
          ambienceVolume: Number(state.ambienceVolume.toFixed(2)),
          mowerVolume: Number(state.mowerVolume.toFixed(2)),
          effectsVolume: Number(state.effectsVolume.toFixed(2)),
          dangerVolume: Number(state.dangerVolume.toFixed(2)),
          musicVolume: Number((state.musicVolume ?? 0.85).toFixed(2)), subtitles: state.subtitles,
      soundCaptions: state.soundCaptions, subtitleSize: Number(state.subtitleSize.toFixed(2)),
          brightness: Number(state.brightness.toFixed(2)), rumble: Number(state.rumble.toFixed(2)),
          filmGrain: state.filmGrain,
          graphicsQuality: ["auto","low","medium","high"][state.graphicsQualityIndex] || "auto",
          difficulty: pressureDifficulty(state.pursuitIntensity),
          captionBackground: Number(state.captionBackground.toFixed(2)),
          threatCaptions: state.threatCaptions, reducedMotion: state.reducedMotion,
          effectsDensity: Number(state.effectsDensity.toFixed(2)), highContrastNavigation:
            state.highContrastNavigation, pursuitIntensity: Number(state.pursuitIntensity.toFixed(2)),
          lookSensitivity: state.lookSensitivity, stickDeadzone: state.stickDeadzone,
          uiScale: state.uiScale, invertLook: state.invertLook, focusedHud: state.focusedHud,
          clearScenery: state.clearScenery, screenTexture: state.screenTexture,
          guidedHints: state.guidedHints, freeLook: state.freeLook,
          clearNavigation: state.clearNavigation, routeGuidance: state.routeGuidance,
          learnedControls: state.learnedControls, learnedControlsByDevice: state.learnedControlsByDevice,
          keyboardBindingsVersion: 3, keyboardBindings: { ...state.keyboardBindings, }, });
      preferencesStorageAvailable = persisted;
    } catch { preferencesStorageAvailable = false;
      // Storage can be unavailable in private or embedded browser contexts.
    }
  }

  function saveCareer() { if (state.hole?.rehearsal) return;
    try { window.localStorage.setItem(CAREER_STORAGE_KEY, JSON.stringify(state.career));
    } catch { careerStorageAvailable = false;
    }
  }

  function bestCareerRecord() { const records = [state.career.routes.shed, state.career.routes.drain,
      ...(state.career.legacyRecords || []),
    ].filter(record => record && !record.overtime && record.ruleset === RUN_RULESET && record.pressure === state.pursuitIntensity);
    if (records.length === 0) { return null;
    }
    records.sort((a, b) =>
      b.score - a.score || a.timeSeconds - b.timeSeconds);
    return records[0];
  }

  function overtimeUnlocked() { return false; }

  function portfolioUnlocked() { return false; }

  function shotCraftDefinition(id) { return (SHOT_CRAFT_BOOK.find((entry) =>
          entry.id === id) || null
    );
  }

  function shotCraftDiscovered(id) { return state.career.shotCraftBook.includes(id);
  }

  function shotCraftBookComplete() { return (state.career.shotCraftBook.length >= SHOT_CRAFT_BOOK.length
    );
  }

  function performanceStampsFor(variantId) { return (state.career.performanceStamps[variantId
      ] || []
    );
  }

  function totalPerformanceStamps() { return performanceStampsFor(RUN_VARIANTS[0].id).length; }

  function dossierPerfected(variantId) { return (performanceStampsFor(variantId).length >=
      PERFORMANCE_STAMPS.length
    );
  }

  function masterProductOwnerUnlocked() { return totalPerformanceStamps() >= PERFORMANCE_STAMPS.length; }

  function awardPerformanceStamps(result) { const stamps = performanceStampsFor(result.variantId);
    const totalBefore = totalPerformanceStamps();
    const perfectedBefore = stamps.length >= PERFORMANCE_STAMPS.length;
    const newStampIds = [];
    for (let index = 0;
      index < PERFORMANCE_STAMPS.length;
      index += 1
    ) { const definition = PERFORMANCE_STAMPS[index];
      if (!stamps.includes(definition.id) && definition.qualifies(result)
      ) { stamps.push(definition.id);
        newStampIds.push(definition.id);
      }
    }
    result.newPerformanceStamps = newStampIds;
    result.performanceStampProgress = stamps.length;
    result.dossierPerfected = !perfectedBefore && stamps.length >= PERFORMANCE_STAMPS.length;
    result.masterProductOwnerUnlocked = totalBefore <
        PERFORMANCE_STAMPS.length && masterProductOwnerUnlocked();
  }

  function portfolioVariant() { return RUN_VARIANTS[0]; }

  function selectedMenuVariant() { return RUN_VARIANTS[0]; }

  function selectPortfolioVariant() { state.portfolioVariantId = RUN_VARIANTS[0].id; }

  function toggleOvertimeAudit() { state.overtimeSelected = false; }

  function gradeForScore(score) { if (score >= 8000) { return "S";
    }
    if (score >= 7100) { return "A";
    }
    if (score >= 6200) { return "B";
    }
    if (score >= 5300) { return "C";
    }
    return "D";
  }

  function gradeColor(grade) { const colors = { S: "#f1cf68", A: "#a9d879", B: "#72c6b1", C: "#df984f",
      D: "#c95b3d", };
    return colors[grade] || "#d6dec9";
  }

  function formatRunTime(seconds) { const total = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(total / 60);
    const remainder = total % 60;
    return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  function compatibleCourseEchoRecord(variantId = activeRunVariant().id,
    overtime = state.hole?.overtime === true) { const records = overtime
      ? [state.career.overtimeBest, ...(state.career.legacyRecords || [])]
      : [state.career.routes.shed, state.career.routes.drain, ...(state.career.legacyRecords || [])];
    const compatible = records.filter((record) =>
        record && record.ruleset === RUN_RULESET && record.pressure === state.pursuitIntensity &&
        record.variantId === variantId && record.overtime === overtime &&
        Array.isArray(record.ghostPath) && record.ghostPath.length >= 2);
    compatible.sort((a, b) =>
        b.score - a.score || a.timeSeconds - b.timeSeconds);
    return compatible[0] || null;
  }

  function courseEchoSampleAt(samples, value, key) { if (!samples || samples.length === 0) { return null;
    }
    if (value <= samples[0][key]) { return { ...samples[0] };
    }
    const last = samples[samples.length - 1];
    if (value >= last[key]) { return { ...last };
    }
    let low = 0;
    let high = samples.length - 1;
    while (high - low > 1) { const middle = Math.floor((low + high) * 0.5);
      if (samples[middle][key] <= value) { low = middle;
      } else { high = middle;
      }
    }
    const before = samples[low];
    const after = samples[high];
    const span = after[key] - before[key];
    const amount = span > 0
        ? clamp((value - before[key]) / span, 0, 1)
        : 0;
    return { t: lerp(before.t, after.t, amount), x: lerp(before.x, after.x, amount),
      y: lerp(before.y, after.y, amount), d: lerp(before.d, after.d, amount), };
  }

  function currentCourseEcho() { const record = state.hole?.courseEchoRecord;
    if (!record || !Array.isArray(record.ghostPath) || record.ghostPath.length < 2
    ) { return null;
    }
    const position = courseEchoSampleAt(record.ghostPath, state.hole.elapsed, "t");
    const paceSample = courseEchoSampleAt(record.ghostPath, state.hole.travelDistance, "d");
    const paceDelta = paceSample && state.hole.elapsed > 0.75
        ? state.hole.elapsed - paceSample.t
        : 0;
    return { record, position, paceDelta, ahead: paceDelta <= 0, finished: state.hole.elapsed >=
        record.timeSeconds, };
  }

  function courseEchoPaceLabel(echo) { if (!echo) { return "";
    }
    if (Math.abs(echo.paceDelta) < 0.15) { return "ECHO  EVEN";
    }
    return `ECHO  ${Math.abs(echo.paceDelta).toFixed(1)}s ${echo.ahead ? "AHEAD" : "BEHIND"}`;
  }

  function courseEchoComparisonState() { const echo = currentCourseEcho();
    if (!echo?.position) { return null;
    }
    const distance = worldDistance(state.player, echo.position);
    const direction = guidanceDirection(echo.position);
    const point = worldToScreen(echo.position.x, echo.position.y);
    const onScreen = point.visible && point.x > 24 && point.x < WIDTH - 24;
    const contextCue = worldContextCueState();
    const rearCue = rearNavigationCueState();
    const focus = activeHudPresentationFocus();
    const projection = state.hole.liveProjection || calculateRunResult(echo.record.route);
    const projectedScore = projection.score;
    const scoreDelta = projectedScore -
      echo.record.score;
    const resultState = scoreDelta > 0
        ? "score_ahead"
        : scoreDelta < 0
          ? "score_behind"
          : Math.abs(echo.paceDelta) < 0.01
            ? "score_tied"
            : echo.ahead
              ? "tiebreak_ahead"
              : "tiebreak_behind";
    const projectedRecordBeating = scoreDelta > 0 || (scoreDelta === 0 && echo.ahead
      );
    const recordSecondsRemaining = Math.max(0, echo.record.timeSeconds -
          state.hole.elapsed);
    const recordFinishAge = Math.max(0, state.hole.elapsed -
          echo.record.timeSeconds);
    const nearTie = !echo.finished && state.hole.elapsed > 2 && Math.abs(echo.paceDelta) <=
        COURSE_ECHO_NEAR_TIE_SECONDS;
    const finalSprint = !echo.finished && recordSecondsRemaining <= COURSE_ECHO_FINAL_SPRINT_SECONDS &&
      Math.abs(echo.paceDelta) <= COURSE_ECHO_FINAL_SPRINT_PACE_SECONDS;
    const finishSettled = echo.finished && recordFinishAge >
        COURSE_ECHO_FINISH_CARD_SECONDS;
    const racePhase = echo.finished
        ? "echo_finished"
        : finalSprint && nearTie
          ? "photo_finish"
          : finalSprint
            ? "final_sprint"
            : nearTie
              ? "near_tie"
              : "race";
    let deferredBy = null;
    if (focus !== "field") { deferredBy = focus;
    } else if (rearNavigationCueVisible(rearCue)
    ) { deferredBy = "rear_navigation";
    } else if (contextCue.kind === "noise" && contextCue.distance <= 8
    ) { deferredBy = "imminent_hazard";
    } else if (finishSettled) { deferredBy = "record_finished";
    }
    return { active: true, route: echo.record.route, position: { x: echo.position.x, y: echo.position.y,
      }, distance, direction, paceDelta: echo.paceDelta, pace: Math.abs(echo.paceDelta) < 0.15
          ? "even"
          : echo.ahead
            ? "ahead"
            : "behind", finished: echo.finished, racePhase, nearTie, finalSprint,
      recordScore: echo.record.score, projectedScore, projectedGrade: projection.grade, projectionRoute:
        projection.route, scoreDelta, resultState, projectedRecordBeating, recordSecondsRemaining,
      recordFinishAge, finishCardSecondsRemaining: echo.finished
          ? Math.max(0, COURSE_ECHO_FINISH_CARD_SECONDS -
                recordFinishAge)
          : 0, onScreen, worldMarkerLabelVisible: onScreen && !finishSettled && (state.hole.focus ||
          distance < 55
        ), fieldCardVisible: deferredBy === null, deferredBy, };
  }


  function inputCopy(keyboardCopy, gamepadCopy, touchCopy = keyboardCopy) {
    if (state.inputMethod === "gamepad") { return gamepadCopy;
    }
    if (state.inputMethod === "touch") { return touchCopy;
    }
    return keyboardCopy;
  }

  /**
   * Returns the Clock Out scene's visible return instruction for the
   * player's most recent input method.
   */
  function clockedOutReturnPrompt() { return inputCopy(
      "CLICK / ENTER / SPACE / ESC  //  RETURN",
      "A / B  //  RETURN",
      "TAP  //  RETURN",
    );
  }

  function keyboardBindingCode(id) { const definition = KEYBOARD_BINDING_ROWS.find(
        (binding) => binding.id === id);
    return (state.keyboardBindings[id] || definition?.defaultCode || ""
    );
  }

  /** Menus and panels confirm with the interact key (E by default); Enter and Space remain as fallbacks. */
  function confirmKey(event) {
    return event.code === "Enter" || event.code === "Space" || (!event.repeat && event.code === keyboardBindingCode("interact"));
  }

  function keyboardCodeLabel(code) { return keyLabel(code, 'legacy');
  }

  function keyboardBindingLabel(id) { return keyboardCodeLabel(keyboardBindingCode(id));
  }

  /** Camera-independent counterplay: the remembered approach is in world space. */
  function falseRetreatSnapbackActionCopy() {
    return "JOE RECOMMITS — LEAVE THE OLD APPROACH; STAY CLEAR OF HIS RETURN.";
  }

  function coverShredDirectionBindingId(direction) { return direction === "LEFT"
      ? "move_left"
      : direction === "RIGHT"
        ? "move_right"
        : direction === "FORWARD"
          ? "move_up"
          : "move_down";
  }

  /** The escape route stays valid when the player turns the camera. */
  function crouchActionCopy() { if (state.hole.crouched) return 'STAY CROUCHED';
    return inputCopy(
      `${onFootActionVerb('crouch','keyboard',state)} ${keyboardBindingLabel('crouch')}`,
      `${onFootActionVerb('crouch','gamepad',state)} LB`,
      'HOLD CROUCH').toUpperCase();
  }

  function coverShredEscapeActionCopy() {
    return `COVER SHRED // ${crouchActionCopy()}; LEAVE THE OLD CUT FOR SHORT GRASS.`;
  }

  function keyboardBindingDown(id) { return state.keys.has(keyboardBindingCode(id));
  }

  function keyboardActionForCode(code) { return (KEYBOARD_BINDING_ROWS.find((binding) =>
          keyboardBindingCode(binding.id) === code)?.id || null
    );
  }

  function keyboardMovementCopy() { const labels = [keyboardBindingLabel("move_up"),
      keyboardBindingLabel("move_left"), keyboardBindingLabel("move_down"),
      keyboardBindingLabel("move_right")];
    const primary = labels.join("") === "WASD"
        ? "WASD"
        : labels.join("/");
    return `${primary} / ARROWS`;
  }

  function bindingCodeAllowed(code) { return allowedBindingCode(code);
  }

  function rebindKeyboardAction(id, code) { const target = KEYBOARD_BINDING_ROWS.find(
        (binding) => binding.id === id);
    if (!target) { return false;
    }
    if (!bindingCodeAllowed(code)) { state.bindingStatus =
        `${keyboardCodeLabel(code)} is reserved for menus, movement fallback, or the browser.`;
      playUiTone(142, 0.09, 0.026);
      return false;
    }
    const previousCode = keyboardBindingCode(id);
    const conflict = KEYBOARD_BINDING_ROWS.find((binding) =>
          binding.id !== id && keyboardBindingCode(binding.id) === code);
    state.keyboardBindings[id] = code;
    if (conflict) { state.keyboardBindings[conflict.id
      ] = previousCode;
      state.bindingStatus =
        `${target.label} set to ${keyboardCodeLabel(code)}. ${conflict.label} moved to ${keyboardCodeLabel(previousCode)}.`;
    } else { state.bindingStatus =
        `${target.label} set to ${keyboardCodeLabel(code)}.`;
    }
    state.bindingCaptureId = null;
    state.keys.clear();
    savePreferences();
    playUiTone(342, 0.09, 0.03);
    return true;
  }

  function resetKeyboardBindings() { state.keyboardBindings = defaultKeyboardBindings();
    state.bindingCaptureId = null;
    state.bindingStatus = "Default keyboard bindings restored.";
    state.keys.clear();
    savePreferences();
    playUiTone(250, 0.08, 0.024);
  }

  function openKeyboardBindings() { state.settingsPage = "bindings";
    state.bindingCaptureId = null;
    state.bindingStatus = "Select an action, then press Enter to reassign it.";
    playUiTone(286, 0.07, 0.024);
  }

  function returnToMixSettings() { state.settingsPage = "mix";
    state.bindingCaptureId = null;
    state.keys.clear();
    playUiTone(190, 0.055, 0.018);
  }

  const mowerWakeStampCache = new Map();

  function mowerWakeStamp(freshness, variant) { const cacheKey =
      `${freshness}:${variant}`;
    if (mowerWakeStampCache.has(cacheKey)
    ) { return mowerWakeStampCache.get(cacheKey);
    }
    const stamp = document.createElement("canvas");
    stamp.width = 192;
    stamp.height = 48;
    const stampCtx = stamp.getContext("2d");
    stampCtx.imageSmoothingEnabled = false;
    const outerColor = freshness === "fresh"
        ? "#111c15"
        : freshness === "warm"
          ? "#121a14"
          : "#141a15";
    const cutColor = freshness === "fresh"
        ? "#33472f"
        : freshness === "warm"
          ? "#2a3928"
          : "#223025";
    const centerColor = freshness === "fresh"
        ? "#43563a"
        : freshness === "warm"
          ? "#35452f"
          : "#29372a";
    stampCtx.fillStyle = outerColor;
    stampCtx.beginPath();
    stampCtx.moveTo(3, 22);
    stampCtx.lineTo(12, 15);
    stampCtx.lineTo(38, 11);
    stampCtx.lineTo(78, 12);
    stampCtx.lineTo(116, 10);
    stampCtx.lineTo(157, 12);
    stampCtx.lineTo(183, 17);
    stampCtx.lineTo(190, 24);
    stampCtx.lineTo(183, 31);
    stampCtx.lineTo(156, 36);
    stampCtx.lineTo(116, 38);
    stampCtx.lineTo(77, 36);
    stampCtx.lineTo(38, 37);
    stampCtx.lineTo(12, 32);
    stampCtx.lineTo(3, 26);
    stampCtx.closePath();
    stampCtx.fill();
    stampCtx.fillStyle = cutColor;
    stampCtx.beginPath();
    stampCtx.moveTo(10, 22);
    stampCtx.lineTo(24, 17);
    stampCtx.lineTo(67, 15);
    stampCtx.lineTo(112, 14);
    stampCtx.lineTo(166, 17);
    stampCtx.lineTo(183, 23);
    stampCtx.lineTo(168, 31);
    stampCtx.lineTo(114, 34);
    stampCtx.lineTo(67, 33);
    stampCtx.lineTo(24, 31);
    stampCtx.lineTo(10, 27);
    stampCtx.closePath();
    stampCtx.fill();
    stampCtx.fillStyle = centerColor;
    stampCtx.fillRect(18, 21 + variant % 2, 158, 7);
    for (let groove = 0;
      groove < 2;
      groove += 1
    ) { const seed = hash(variant * 43 + groove * 19);
      const grooveY = 17 + groove * 14 + Math.round((seed -
            0.5
          ) * 2);
      stampCtx.strokeStyle = "rgba(5,12,9,0.84)";
      stampCtx.lineWidth = 2;
      for (let dash = 0;
        dash < 4;
        dash += 1
      ) { const dashStart = 18 + dash * 42 + Math.round(seed * 3);
        stampCtx.beginPath();
        stampCtx.moveTo(dashStart, grooveY);
        stampCtx.lineTo(Math.min(177, dashStart + 31), grooveY + (dash % 2 === 0
                ? 0
                : 1
            ));
        stampCtx.stroke();
      }
    }
    const clippingColor = freshness === "fresh"
        ? "#748153"
        : freshness === "warm"
          ? "#596341"
          : "#3f4c34";
    for (let clipping = 0;
      clipping < 5;
      clipping += 1
    ) { const seed = hash(variant * 31 + clipping * 17);
      const upper = clipping % 2 === 0;
      const clippingX = 24 + Math.round(seed * 142);
      const clippingY = upper
          ? 12 + Math.round(seed * 2)
          : 35 + Math.round(seed * 2);
      const clippingWidth = 2 + Math.round(seed * 3);
      stampCtx.fillStyle = clipping === 2 && freshness === "fresh"
          ? "#8b6840"
          : clippingColor;
      stampCtx.fillRect(clippingX, clippingY, clippingWidth, 1);
      if (freshness !== "fading" && clipping % 3 === 0
      ) { stampCtx.fillStyle = "rgba(108,137,100,0.72)";
        stampCtx.fillRect(clippingX + 1, upper
            ? clippingY + 1
            : clippingY - 1, 2, 1);
      }
    }
    if (freshness === "fresh") { stampCtx.strokeStyle = "rgba(122,155,131,0.5)";
      stampCtx.lineWidth = 1;
      stampCtx.beginPath();
      stampCtx.moveTo(30, 13);
      stampCtx.lineTo(73, 14);
      stampCtx.moveTo(119, 12);
      stampCtx.lineTo(161, 14);
      stampCtx.stroke();
    }
    mowerWakeStampCache.set(cacheKey, stamp);
    return stamp;
  }

  function windowEnvelope(value, start, end, fade) { if (value < start || value > end) { return 0;
    }
    return Math.min(clamp((value - start) / fade, 0, 1), clamp((end - value) / fade, 0, 1));
  }

  function getCoverRect(image) { const scale = Math.max(WIDTH / image.width, HEIGHT / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    return { x: (WIDTH - width) * 0.5, y: (HEIGHT - height) * 0.5, width, height, scale, };
  }

  function drawImageCover(target, image, panX = 0, panY = 0, zoom = 1) {
    if (!image.complete || image.naturalWidth === 0) { return false;
    }
    const baseScale = Math.max(WIDTH / image.width, HEIGHT / image.height);
    const width = image.width * baseScale * zoom;
    const height = image.height * baseScale * zoom;
    target.drawImage(drawableImage(image), (WIDTH - width) * 0.5 + panX, (HEIGHT - height) * 0.5 + panY,
      width, height);
    return true;
  }

  function cachedHorrorOverlay(image) { if (!image.complete || image.naturalWidth <= 0
    ) { return null;
    }
    if (horrorOverlayCache.has(image)) { return horrorOverlayCache.get(image);
    }
    const buffer = document.createElement("canvas");
    buffer.width = WIDTH;
    buffer.height = HEIGHT;
    const bufferCtx = buffer.getContext("2d");
    bufferCtx.imageSmoothingEnabled = false;
    bufferCtx.clearRect(0, 0, WIDTH, HEIGHT);
    drawImageCover(bufferCtx, image);
    horrorOverlayCache.set(image, buffer);
    return buffer;
  }

  function drawParallaxAsset(image, source, x, y, width, height, alpha = 1) { if (!image.complete ||
      image.naturalWidth === 0 || ctx.globalAlpha * alpha <= 0.002
    ) { return;
    }
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.drawImage(
      cachedAtlasCell(image, { ...source, cacheMaxDimension: ctx === courseBackdropCtx ? 1024 : 2048 }),
      x, y, width, height);
    ctx.restore();
  }

  function cachedAtlasCell(image, cell) { const key =
      `${image.src}|${cell.x}|${cell.y}|${cell.width}|${cell.height}|${cell.cacheMaxDimension ?? ATLAS_CELL_CACHE_MAX_DIMENSION}`;
    if (atlasCellCache.has(key)) { return atlasCellCache.get(key);
    }
    const buffer = document.createElement("canvas");
    const sourceMaximumDimension = Math.max(cell.width, cell.height);
    const cacheScale = Math.min(1, (cell.cacheMaxDimension ?? ATLAS_CELL_CACHE_MAX_DIMENSION) /
        sourceMaximumDimension);
    const cacheWidth = Math.max(1, Math.round(cell.width * cacheScale));
    const cacheHeight = Math.max(1, Math.round(cell.height * cacheScale));
    buffer.width = cacheWidth;
    buffer.height = cacheHeight;
    const bufferContext = buffer.getContext("2d");
    bufferContext.imageSmoothingEnabled = false;
    bufferContext.drawImage(drawableImage(image), cell.x, cell.y, cell.width, cell.height, 0, 0,
      cacheWidth, cacheHeight);
    atlasCellCache.set(key, buffer);
    return buffer;
  }

  function drawCachedAtlasCell(image, cell, x, y, width, height) { ctx.drawImage(cachedAtlasCell(image,
        cell), x, y, width, height);
  }

  function cloudAlphaAt(cell, normalizedX, normalizedY) { if (normalizedX < 0 || normalizedX >= 1 ||
      normalizedY < 0 || normalizedY >= 1
    ) { return 0;
    }
    const maskX = normalizedX * (CLOUD_ALPHA_MASK_SIZE - 1
      );
    const maskY = normalizedY * (CLOUD_ALPHA_MASK_SIZE - 1
      );
    const x0 = Math.floor(maskX);
    const y0 = Math.floor(maskY);
    const x1 = Math.min(CLOUD_ALPHA_MASK_SIZE - 1, x0 + 1);
    const y1 = Math.min(CLOUD_ALPHA_MASK_SIZE - 1, y0 + 1);
    const blendX = maskX - x0;
    const blendY = maskY - y0;
    const rows = CLOUD_ALPHA_MASK_ROWS[cell];
    if (!rows) { return 0;
    }
    const topLeft = (rows[y0] &
        (1 << x0
        )
      ) !== 0
        ? 1
        : 0;
    const topRight = (rows[y0] &
        (1 << x1
        )
      ) !== 0
        ? 1
        : 0;
    const bottomLeft = (rows[y1] &
        (1 << x0
        )
      ) !== 0
        ? 1
        : 0;
    const bottomRight = (rows[y1] &
        (1 << x1
        )
      ) !== 0
        ? 1
        : 0;
    return lerp(lerp(topLeft, topRight, blendX), lerp(bottomLeft, bottomRight, blendX), blendY);
  }

  function cloudLayerPlacement(cloud, progress, panX, walkBob) { const depthScale = 1 + progress *
        cloud.parallax * 0.28;
    const width = cloud.width * depthScale;
    const ambientDrift = state.reducedMotion
        ? 0
        : state.hole.elapsed * cloud.speed;
    const span = WIDTH + width + 440;
    const rawX = cloud.x + ambientDrift + panX * cloud.parallax * 3.8;
    const x = ((rawX + width + 220
        ) %
          span + span
      ) %
        span -
      width -
      220;
    const bob = state.reducedMotion
        ? 0
        : Math.sin(state.hole.elapsed * (0.11 + cloud.parallax * 0.24
              ) + cloud.phase) * (2.5 + cloud.parallax * 16
          );
    return { x, y: cloud.y -
        progress * (3 + cloud.parallax * 12
          ) + bob + walkBob * cloud.parallax * 0.08, width, height: width, };
  }

  function moonLayerPlacement(progress, panX, walkBob) { const size = 126 + progress * 7;
    const x = 814 + panX * 0.02 -
      progress * 3;
    const y = 42 -
      progress * 2 + walkBob * 0.008;
    return { x, y, size, centerX: x + size * 0.5, centerY: y + size * 0.5, };
  }

  function cloudMoonlightState(progress, panX, walkBob) { const motion = state.reducedMotion
        ? "static"
        : "cloud_driven";
    if (!cloudAtlasArt.complete || cloudAtlasArt.naturalWidth === 0
    ) { return { coverage: 0, intensity: 1, coveringClouds: 0, motion, gameplayEffect: "none", };
    }
    const moon = moonLayerPlacement(progress, panX, walkBob);
    const sampleOffsets = [-0.26, 0, 0.26];
    const transmissions = new Float32Array(9);
    transmissions.fill(1);
    let coveringClouds = 0;
    for (let index = 0;
      index <
      CLOUD_INSTANCES.length;
      index += 1
    ) { const cloud = CLOUD_INSTANCES[index];
      const placement = cloudLayerPlacement(cloud, progress, panX, walkBob);
      let maximumDensity = 0;
      let sampleIndex = 0;
      for (let yIndex = 0;
        yIndex <
          sampleOffsets.length;
        yIndex += 1
      ) { for (let xIndex = 0;
          xIndex <
            sampleOffsets.length;
          xIndex += 1
        ) { const sampleX = moon.centerX + sampleOffsets[xIndex] * moon.size;
          const sampleY = moon.centerY + sampleOffsets[yIndex] * moon.size;
          const density = clamp(cloudAlphaAt(cloud.cell, (sampleX -
                placement.x
              ) /
                placement.width, (sampleY -
                placement.y
              ) /
                placement.height) * cloud.alpha * 2.7, 0, 0.76);
          transmissions[sampleIndex] *= 1 - density;
          maximumDensity = Math.max(maximumDensity, density);
          sampleIndex += 1;
        }
      }
      if (maximumDensity > 0.025) { coveringClouds += 1;
      }
    }
    let coverageSum = 0;
    for (let index = 0;
      index <
        transmissions.length;
      index += 1
    ) { coverageSum += 1 - transmissions[index];
    }
    const coverage = clamp(coverageSum /
        transmissions.length, 0, 0.82);
    return { coverage, intensity: 1 -
        coverage * 0.62, coveringClouds, motion, gameplayEffect: "none", };
  }

  function courseMoonlightState(progress, walkBob) { const cameraShift = courseCameraMotion()
        .offsetX;
    const panX = -Math.sin(lookBackView().angle)*96;
    return cloudMoonlightState(progress, panX, walkBob);
  }

  function drawIndependentClouds(progress, panX, walkBob) { if (!cloudAtlasArt.complete ||
      cloudAtlasArt.naturalWidth === 0
    ) { return;
    }
    for (let index = 0;
      index <
      CLOUD_INSTANCES.length;
      index += 1
    ) { const cloud = CLOUD_INSTANCES[index];
      const column = cloud.cell % 3;
      const row = Math.floor(cloud.cell / 3);
      const placement = cloudLayerPlacement(cloud, progress, panX, walkBob);
      drawParallaxAsset(cloudAtlasArt, { x: column * CLOUD_ATLAS_CELL, y: row * CLOUD_ATLAS_CELL, width:
            CLOUD_ATLAS_CELL, height: CLOUD_ATLAS_CELL, }, placement.x, placement.y, placement.width,
        placement.height, cloud.alpha);
    }
  }

  function drawMoonLayer(progress, panX, walkBob) { const moon = moonLayerPlacement(progress, panX,
        walkBob);
    const moonlight = cloudMoonlightState(progress, panX, walkBob);
    const moonSize = moon.size;
    const moonX = moon.x;
    const moonY = moon.y;
    const centerX = moon.centerX;
    const centerY = moon.centerY;
    const pulse = (state.reducedMotion
          ? 0.12
          : 0.105 + Math.sin(state.hole.elapsed * 0.16) * 0.012
      ) * (0.25 + moonlight.intensity * 0.75
      );
    const halo = ctx.createRadialGradient(centerX, centerY, moonSize * 0.2, centerX, centerY,
        moonSize * 1.35);
    halo.addColorStop(0,
      `rgba(191,218,222,${pulse})`,
    );
    halo.addColorStop(0.38,
      `rgba(116,158,172,${pulse * 0.52})`,
    );
    halo.addColorStop(1, "rgba(80,122,143,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(centerX -
        moonSize * 1.5, centerY -
        moonSize * 1.5, moonSize * 3, moonSize * 3);
    drawParallaxAsset(moonArt, MOON_SOURCE, moonX, moonY, moonSize, moonSize, 0.9 * Math.pow(
          moonlight.intensity, 1.55));
  }

  function drawCloudMoonlightGrade(progress, walkBob) { const moonlight = courseMoonlightState(progress,
        walkBob);
    if (moonlight.coverage < 0.015) { return;
    }
    const shadowAlpha = clamp(moonlight.coverage * 0.145, 0, 0.115);
    ctx.save();
    const passingShadow = ctx.createLinearGradient(0, HEIGHT * 0.18, WIDTH, HEIGHT);
    passingShadow.addColorStop(0,
      `rgba(2,8,15,${shadowAlpha * 0.34})`,
    );
    passingShadow.addColorStop(0.52,
      `rgba(2,8,14,${shadowAlpha})`,
    );
    passingShadow.addColorStop(1,
      `rgba(3,10,13,${shadowAlpha * 0.62})`,
    );
    ctx.fillStyle = passingShadow;
    ctx.fillRect(-96, -96, WIDTH + 192, HEIGHT + 192);
    const coldAir = ctx.createLinearGradient(0, HEIGHT * 0.48, 0, HEIGHT);
    coldAir.addColorStop(0, "rgba(34,63,69,0)");
    coldAir.addColorStop(1,
      `rgba(34,63,69,${moonlight.coverage * 0.035})`,
    );
    ctx.fillStyle = coldAir;
    ctx.fillRect(-96, HEIGHT * 0.42, WIDTH + 192, HEIGHT * 0.68);
    ctx.restore();
  }

  function drawAtmosphericFogBand(y, height, alpha, speed, phase, panX) { const drift =
      state.reducedMotion
        ? 0
        : Math.sin(state.hole.elapsed * speed + phase) * 74;
    const fog = ctx.createLinearGradient(0, y, 0, y + height);
    fog.addColorStop(0, "rgba(151,176,174,0)");
    fog.addColorStop(0.44,
      `rgba(151,176,174,${alpha})`,
    );
    fog.addColorStop(0.7,
      `rgba(94,127,125,${alpha * 0.72})`,
    );
    fog.addColorStop(1, "rgba(94,127,125,0)");
    ctx.fillStyle = fog;
    ctx.fillRect(-180 + drift + panX * 0.08, y, WIDTH + 360, height);
    for (let wisp = 0;
      wisp < 4;
      wisp += 1
    ) { const seed = phase * 41 + wisp * 29;
      const wispX = (hash(seed) * (WIDTH + 420) + drift * (0.42 + wisp * 0.11
            )
        ) %
          (WIDTH + 420) -
        210;
      const wispY = y + height * (0.32 + hash(seed + 7) * 0.36
          );
      const radiusX = 120 + hash(seed + 13) * 210;
      const radiusY = height * (0.11 + hash(seed + 19) * 0.13
        );
      ctx.save();
      ctx.translate(wispX, wispY);
      ctx.scale(1, radiusY /
          radiusX);
      const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, radiusX);
      haze.addColorStop(0,
        `rgba(179,195,187,${alpha * 0.56})`,
      );
      haze.addColorStop(1, "rgba(179,195,187,0)");
      ctx.fillStyle = haze;
      ctx.fillRect(-radiusX, -radiusX, radiusX * 2, radiusX * 2);
      ctx.restore();
    }
  }

  function drawEstatePerimeterLayer(progress, panX, walkBob) { const width = 1540 * (1 + progress * 0.075
      );
    const height = width * ESTATE_PERIMETER_SOURCE
        .height /
      ESTATE_PERIMETER_SOURCE
        .width;
    const drift = state.reducedMotion
        ? 0
        : Math.sin(state.hole.elapsed * 0.052) * 1.4;
    drawParallaxAsset(estatePerimeterArt, ESTATE_PERIMETER_SOURCE, (WIDTH -
        width
      ) * 0.5 + panX * 0.105 + drift -
        progress * 4, 96 + progress * 9 + walkBob * 0.018, width, height, 0.58);
  }

  function drawRearServiceBoundaryLayer(progress, panX, walkBob, alpha) { if (alpha <= 0.002 ||
      !rearServiceBoundaryArt.complete || rearServiceBoundaryArt.naturalWidth === 0
    ) { return;
    }
    const reverseProgress = 1 - progress;
    const width = 1580 * (1 + reverseProgress * 0.055
      );
    const height = width * REAR_SERVICE_BOUNDARY_SOURCE
        .height /
      REAR_SERVICE_BOUNDARY_SOURCE
        .width;
    const drift = state.reducedMotion
        ? 0
        : Math.sin(state.hole.elapsed * 0.041 + 1.7) * 1.1;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawParallaxAsset(rearServiceBoundaryArt, REAR_SERVICE_BOUNDARY_SOURCE, (WIDTH -
        width
      ) * 0.5 -
        panX * 0.11 + drift + progress * 5, 94 + reverseProgress * 8 + walkBob * 0.018, width, height,
      0.82);
    const gateGlow = ctx.createRadialGradient(WIDTH * 0.5, 286, 4, WIDTH * 0.5, 286, 190);
    gateGlow.addColorStop(0,
      `rgba(218,139,55,${0.11 * alpha})`,
    );
    gateGlow.addColorStop(1, "rgba(218,139,55,0)");
    ctx.fillStyle = gateGlow;
    ctx.fillRect(WIDTH * 0.5 - 210, 150, 420, 230);
    ctx.restore();
  }

  function drawNearCanopyShoulders(progress, panX, walkBob) { const width = 560 * (1 + progress * 0.11
      );
    const height = 384 * (1 + progress * 0.11
      );
    const y = 62 + progress * 24 + walkBob * 0.12;
    const sway = (state.reducedMotion
          ? 0
          : Math.sin(state.hole.elapsed * 0.19) * 3.2
      ) + crosswindStrength() * state.hole.crosswind.direction * (state.reducedMotion
            ? 3.5
            : 11
        );
    drawParallaxAsset(distantTreeLineArt, { x: 9, y: 373, width: 510, height: 347, }, -190 + panX * 0.34 +
        sway -
        progress * 10, y, width, height, 0.27);
    drawParallaxAsset(distantTreeLineArt, { x: 1149, y: 373, width: 510, height: 347, }, WIDTH -
        width + 190 + panX * 0.34 -
        sway + progress * 10, y + 8, width, height, 0.25);
  }

  function renderCourseBackdrop(progress, walkBob) { const cameraShift = courseCameraMotion()
        .offsetX;
    const panX = -Math.sin(lookBackView().angle)*96;
    const zoom = 1.08;
    const rearBlend = smoothstep(clamp((lookBackView().worldRearAmount -
            0.18
          ) /
            0.68, 0, 1));
    const frontBlend = 1 - rearBlend;
    drawImageCover(ctx, nightSkyArt, panX * 0.035, -6 -
        progress * 3 + walkBob * 0.01, 1.035 + progress * 0.018);
    ctx.fillStyle = "rgba(1,6,12,0.24)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.cos(lookBackView().angle));
    ctx.translate(-Math.sin(lookBackView().angle) * WIDTH * 0.6, 0);
    if (Math.cos(lookBackView().angle) > 0) drawMoonLayer(progress, panX, walkBob);
    ctx.restore();
    drawIndependentClouds(progress, panX, walkBob);

    const ridgeWidth = 1440 * (1 + progress * 0.05
      );
    const ridgeHeight = ridgeWidth * FAR_RIDGE_SOURCE.height /
      FAR_RIDGE_SOURCE.width;
    const ridgeDrift = state.reducedMotion
        ? 0
        : Math.sin(state.hole.elapsed * 0.045) * 2.2;
    drawParallaxAsset(farRidgeArt, FAR_RIDGE_SOURCE, (WIDTH -
        ridgeWidth
      ) * 0.5 + panX * 0.075 + ridgeDrift, 154 + progress * 6, ridgeWidth, ridgeHeight, 0.67);

    ctx.save();
    ctx.globalAlpha = frontBlend;
    drawEstatePerimeterLayer(progress, panX, walkBob);
    ctx.restore();

    const villasWidth = 1190 * (1 + progress * 0.07
      );
    const villasHeight = villasWidth * DISTANT_VILLAS_SOURCE.height /
      DISTANT_VILLAS_SOURCE.width;
    ctx.save();
    ctx.globalAlpha = frontBlend;
    drawParallaxAsset(distantVillasArt, DISTANT_VILLAS_SOURCE, (WIDTH -
        villasWidth
      ) * 0.5 + panX * 0.115 -
        progress * 8, 184 + progress * 13 + walkBob * 0.02, villasWidth, villasHeight, 0.62);
    ctx.restore();

    drawAtmosphericFogBand(204, 112, 0.09, 0.055, 0.8, panX);

    const clubhouseWidth = 400 * (1 + progress * 0.11
      );
    const clubhouseHeight = clubhouseWidth * CLUBHOUSE_SOURCE.height /
      CLUBHOUSE_SOURCE.width;
    const clubhouseX = 172 + panX * 0.24 -
      progress * 20;
    const clubhouseY = 180 + progress * 17 + walkBob * 0.04;
    const clubhouseGlow = state.reducedMotion
        ? 0.16
        : 0.14 + Math.sin(state.hole.elapsed * 1.13) * 0.025;
    const windowGlow = ctx.createRadialGradient(clubhouseX + clubhouseWidth * 0.5, clubhouseY +
          clubhouseHeight * 0.52, 4, clubhouseX + clubhouseWidth * 0.5, clubhouseY + clubhouseHeight *
            0.52, clubhouseWidth * 0.46);
    windowGlow.addColorStop(0,
      `rgba(217,145,62,${clubhouseGlow})`,
    );
    windowGlow.addColorStop(1, "rgba(217,145,62,0)");
    ctx.save();
    ctx.globalAlpha = frontBlend;
    ctx.fillStyle = windowGlow;
    ctx.fillRect(clubhouseX -
        34, clubhouseY -
        18, clubhouseWidth + 68, clubhouseHeight + 36);
    drawParallaxAsset(distantClubhouseArt, CLUBHOUSE_SOURCE, clubhouseX, clubhouseY, clubhouseWidth,
      clubhouseHeight, 0.72);
    ctx.restore();

    const treeWidth = 1450 * (1 + progress * 0.095
      );
    const treeHeight = treeWidth * TREE_LINE_SOURCE.height /
      TREE_LINE_SOURCE.width;
    const treeSway = state.reducedMotion
        ? 0
        : Math.sin(state.hole.elapsed * 0.16) * 2.5;
    drawParallaxAsset(distantTreeLineArt, TREE_LINE_SOURCE, (WIDTH -
        treeWidth
      ) * 0.5 + panX * 0.17 + treeSway -
        progress * 5, 42 + progress * 25 + walkBob * 0.08, treeWidth, treeHeight, 0.58);

    drawRearServiceBoundaryLayer(progress, panX, walkBob, rearBlend);

    drawNearCanopyShoulders(progress, panX, walkBob);

    drawAtmosphericFogBand(244, 126, 0.075, 0.072, 2.4, panX);

    drawImageCover(ctx, holeArt, panX * 0.58, walkBob + progress * 10, zoom);

    const horizonMist = ctx.createLinearGradient(0, 238, 0, 332);
    horizonMist.addColorStop(0, "rgba(127,153,154,0)");
    horizonMist.addColorStop(0.52, "rgba(127,153,154,0.12)");
    horizonMist.addColorStop(1, "rgba(127,153,154,0)");
    ctx.fillStyle = horizonMist;
    ctx.fillRect(-30 + (state.reducedMotion
            ? 0
            : Math.sin(state.hole.elapsed * 0.07) * 24
        ), 238, WIDTH + 60, 94);
  }

  function drawCourseBackdrop(progress, walkBob) { ensureRebuildGround();
    // Rasterize the distant backdrop at its original resolution, but update its
    // pose every presented frame. World ground uses the same live camera.
    courseBackdropCtx.setTransform(.5,0,0,.5,0,0);ctx=courseBackdropCtx;
    try {renderCourseBackdrop(progress,0);} finally {ctx=mainCtx;}
    ctx.drawImage(courseBackdropBuffer,0,0,WIDTH,HEIGHT);
    RCCourseRenderer.drawGround(ctx,state.player,lookBackView().angle,{...COURSE_CAMERA,projectionOffsetX:courseCameraMotion().offsetX*.46},WIDTH,HEIGHT);
  }

  function traceCutPath(target, centerX, centerY, radiusX, radiusY, time) { target.beginPath();
    for (let index = 0; index <= 96; index += 1) { const angle = index / 96 * Math.PI * 2;
      const jagged = 1 + Math.sin(angle * 13 + time * 0.5) * 0.025 + Math.sin(angle * 29) * 0.014 +
        (hash(index * 37) - 0.5) * 0.035;
      const x = centerX + Math.cos(angle) * radiusX * jagged;
      const y = centerY + Math.sin(angle) * radiusY * jagged;
      if (index === 0) { target.moveTo(x, y);
      } else { target.lineTo(x, y);
      }
    }
    target.closePath();
  }

  function drawMotes(time, count, color = "214,165,74", areaTop = 0) { const visibleCount = Math.max(6,
        Math.round(count * effectQualityScale()));
    for (let index = 0;
      index < visibleCount;
      index += 1
    ) { const drift = state.reducedMotion ? 0 : Math.sin(time * 0.45 + index * 1.7) * 18;
      const x = (hash(index * 47) * WIDTH + drift + time * (4 + hash(index) * 6)) % WIDTH;
      const y = areaTop + hash(index * 83) * (HEIGHT - areaTop);
      const pulse = 0.16 + (Math.sin(time * 2.2 + index) + 1) * 0.11;
      ctx.fillStyle = `rgba(${color},${pulse})`;
      ctx.fillRect(Math.round(x), Math.round(y), index % 4 === 0 ? 3 : 2, 2);
    }
  }

  function drawScreenTexture() {
    if (state.mode === "settings" || (["intro","gate"].includes(state.mode)&&window.RCIntroPresentation?.stats().ready)) return;
    if (["first_hole", "paused"].includes(state.mode) && !state.screenTexture) return;
    ctx.drawImage(screenTextureBuffer, 0, 0);
  }

  const openingBase = document.createElement('canvas'), grassBase = document.createElement('canvas');
  openingBase.width=WIDTH;openingBase.height=HEIGHT;
  grassBase.width=WIDTH+16;grassBase.height=HEIGHT;
  let openingBaseSource=null,grassBaseSource=null;
  function drawOpeningArt(time, lineProgress, menuMode) { if (!art.complete || art.naturalWidth === 0) {
      ctx.fillStyle = "#07150c";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      return;
    }

    const reduced = state.reducedMotion;
    let shake = 0;
    if (!reduced && state.mode === "intro" && time >= CUT_START && time <= CUT_END) { shake = 3.5;
    } else if (!reduced && state.mode === "intro" && time >= LINE_START && time <= LINE_END) {
      shake = 1.5;
    }

    const effectiveShake = state.mode === "first_hole" && !state.cameraShake ? 0 : shake;
    const frameShakeX = (hash(Math.floor(time * 60) * 7) - 0.5) * effectiveShake * 2;
    const frameShakeY = (hash(Math.floor(time * 60) * 13) - 0.5) * effectiveShake * 2;
    const lean = state.mode === "intro" ? Math.sin(lineProgress * Math.PI) : 0;
    const zoom = reduced ? 1 : 1 + lean * 0.045;
    const rotation = reduced ? 0 : Math.sin(time * 9) * 0.006 * lean;
    const cover = getCoverRect(art);

    ctx.save();
    ctx.translate(WIDTH * 0.5 + frameShakeX, HEIGHT * 0.5 + frameShakeY);
    ctx.rotate(rotation);
    ctx.scale(zoom, zoom);
    ctx.translate(-WIDTH * 0.5, -HEIGHT * 0.5);
    ctx.globalAlpha = state.mode === "intro" ? clamp(time / 0.85, 0, 1) : 1;
    const sourceImage=drawableImage(art);
    if(openingBaseSource!==sourceImage){
      const base=openingBase.getContext('2d');base.imageSmoothingEnabled=false;base.clearRect(0,0,WIDTH,HEIGHT);
      base.drawImage(sourceImage,cover.x,cover.y,cover.width,cover.height);openingBaseSource=sourceImage;
    }
    ctx.drawImage(openingBase,0,0);

    const menuTwitch = menuMode && !reduced
      ? Math.pow(Math.max(0, Math.sin(time * 0.71)), 18)
      : 0;
    const headAlpha = state.mode === "intro"
      ? windowEnvelope(time, LINE_START - 0.12, LINE_END + 0.08, 0.16)
      : menuTwitch * 0.82;

    if (headAlpha > 0.001) { const source = { x: 650, y: 55, width: 425, height: 435 };
      const dx = cover.x + source.x * cover.scale;
      const dy = cover.y + source.y * cover.scale;
      const dw = source.width * cover.scale;
      const dh = source.height * cover.scale;
      const jolt = state.mode === "intro"
        ? lineProgress > 0.38 && lineProgress < 0.48
          ? -5
          : lineProgress >= 0.48 && lineProgress < 0.58
            ? 6
            : 0
        : Math.sin(time * 19) * 3 * menuTwitch;
      const headY = state.mode === "intro"
        ? Math.cos(time * 13) * 1.5 * lean
        : Math.cos(time * 14) * 2 * menuTwitch;

      ctx.save();
      ctx.globalAlpha = headAlpha;
      ctx.translate(dx + dw * 0.5 + jolt, dy + dh * 0.58 + headY);
      ctx.rotate(Math.sin(time * 17) * 0.018 * (lean || menuTwitch));
      ctx.beginPath();
      ctx.ellipse(0, -dh * 0.08, dw * 0.46, dh * 0.5, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(drawableImage(art), source.x, source.y, source.width, source.height, -dw * 0.5,
        -dh * 0.58, dw, dh);
      ctx.restore();
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawGrassCurtain(progress, time, sparkStrength) { const eased = smoothstep(progress);
    const centerX = WIDTH * 0.515;
    const centerY = HEIGHT * 0.49;
    const radiusX = WIDTH * 0.355 * eased;
    const radiusY = HEIGHT * 0.39 * eased;
    grassCtx.clearRect(0, 0, WIDTH, HEIGHT);
    grassCtx.imageSmoothingEnabled = false;
    const sway = state.reducedMotion ? 0 : Math.sin(time * 0.62) * 4;
    if(grassArt.complete&&grassArt.naturalWidth>0){ const sourceImage=drawableImage(grassArt);
      if(grassBaseSource!==sourceImage){const base=grassBase.getContext('2d');base.imageSmoothingEnabled=false;base.clearRect(0,0,grassBase.width,HEIGHT);base.save();base.translate(8,0);drawImageCover(base,grassArt,0,0,1.025);base.restore();grassBaseSource=sourceImage;}
      grassCtx.drawImage(grassBase,sway-8,0);
    }else{ grassCtx.fillStyle = "#102b17";
      grassCtx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    if (eased > 0.001) { grassCtx.save();
      grassCtx.globalCompositeOperation = "destination-out";
      traceCutPath(grassCtx, centerX, centerY, radiusX, radiusY, time);
      grassCtx.fillStyle = "#000";
      grassCtx.fill();
      grassCtx.restore();
    }
    ctx.drawImage(grassBuffer, 0, 0);

    if (eased > 0.015) { ctx.save();
      traceCutPath(ctx, centerX, centerY, radiusX, radiusY, time);
      ctx.strokeStyle = "rgba(0,7,2,0.9)";
      ctx.lineWidth = 14;
      ctx.stroke();
      traceCutPath(ctx, centerX, centerY, radiusX, radiusY, time);
      ctx.strokeStyle = "rgba(119,132,44,0.78)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      for (let index = 0; index < 48; index += 1) { const angle = index / 48 * Math.PI * 2;
        const bladeX = centerX + Math.cos(angle) * radiusX;
        const bladeY = centerY + Math.sin(angle) * radiusY;
        drawCutBlade(bladeX, bladeY, Math.sin(angle) > 0 ? 1 : -1, index, progress, time);
      }
    }

    if (sparkStrength > 0.01) { const cutterX = centerX - radiusX * 0.45 + Math.sin(time * 7) * 8;
      const cutterY = centerY + radiusY * 0.88;
      for (let index = 0; index < 26; index += 1) {
        const angle = -Math.PI * 0.9 + hash(index * 53) * Math.PI * 0.8;
        const distance = (12 + hash(index * 71) * 54) * sparkStrength;
        const startX = cutterX + hash(index * 11) * 12;
        const startY = cutterY + hash(index * 19) * 7;
        ctx.strokeStyle = `rgba(255,${Math.floor(64 + hash(index) * 90)},10,${sparkStrength})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(startX + Math.cos(angle) * distance, startY + Math.sin(angle) * distance);
        ctx.stroke();
      }
    }

  }

  function drawCutBlade(x, y, direction, index, progress, time) {
    if (progress < 0.02 || index % 2 !== 0) { return;
    }
    const length = 8 + hash(index * 41) * 20;
    const lean = Math.sin(index * 0.71 + time * 2) * 7;
    ctx.strokeStyle = "rgba(70,104,30,0.92)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + lean, y + direction * length);
    ctx.stroke();
  }

  function drawGate() {
    if(window.RCIntroPresentation?.gate(ctx,inputCopy("CLICK / ENTER / SPACE TO BEGIN","A / START TO BEGIN INCIDENT","TAP TO BEGIN INCIDENT"))){window.RCTransitions?.ready();return;}
    drawOpeningArt(0, 0, false);
    drawGrassCurtain(0, state.time, 0);
    drawMotes(state.time, 18, "212,156,66", HEIGHT * 0.1);
    ctx.fillStyle = "rgba(2,8,4,0.88)";
    ctx.fillRect(WIDTH * 0.28, HEIGHT * 0.34, WIDTH * 0.44, HEIGHT * 0.3);
    const pulse = state.reducedMotion
      ? 0.86
      : 0.72 + (Math.sin(state.time * 2.4) + 1) * 0.14;
    strokeRect(WIDTH * 0.28, HEIGHT * 0.34, WIDTH * 0.44, HEIGHT * 0.3, `rgba(222,113,39,${pulse})`, 3);
    drawText("ROUGH CUT", WIDTH * 0.5, HEIGHT * 0.44, 64, "#eef0d7", "center", true);
    drawText(inputCopy("CLICK / ENTER / SPACE TO BEGIN", "A / START TO BEGIN INCIDENT",
        "TAP TO BEGIN INCIDENT"), WIDTH * 0.5, HEIGHT * 0.54, 22, "#e7974e", "center");
    drawText(inputCopy("AUDIO ENABLED • F FULLSCREEN", "CONTROLLER CONNECTED • AUDIO ENABLED",
        "TOUCH CONTROLS READY • AUDIO ENABLED"), WIDTH * 0.5, HEIGHT * 0.59, 14, "#9daa8f", "center");
    drawText("NIGHT SHIFT BUILD 01", WIDTH - 28, 32, 12, "#70816b", "right");
    const bootAssets = assetPhaseSummary("boot");
    if (!bootAssets.ready) { drawText(
        `PREPARING INCIDENT // ${bootAssets.percent}%`,
        WIDTH * 0.5, HEIGHT * 0.67, 13, "#aeba96", "center", true);
    }
  }

  function drawSubtitleCard(text, centerX, baselineY, baseSize = 16, color = "#f2e8c5",
    frameColor = "rgba(132,154,111,0.72)", minimumFrameOpacity = 0) { const displayText =
      normalizeDisplayText(text);
    const size = Math.round(baseSize * state.subtitleSize);
    ctx.save();
    ctx.font = `700 ${size}px "Courier New", monospace`;
    const width = Math.min(WIDTH - 72, ctx.measureText(displayText)
        .width + 38);
    const height = size + 20;
    ctx.fillStyle = `rgba(2,8,4,${state.captionBackground * 0.92})`;
    ctx.fillRect(centerX - width * 0.5, baselineY - size - 11, width, height);
    if (state.captionBackground > 0.05 || minimumFrameOpacity > 0
    ) { const inheritedAlpha = ctx.globalAlpha;
      if (state.captionBackground <= 0.05) { ctx.globalAlpha = inheritedAlpha * minimumFrameOpacity;
      }
      strokeRect(centerX - width * 0.5, baselineY - size - 11, width, height, frameColor, 1);
      ctx.globalAlpha = inheritedAlpha;
    }
    drawText(displayText, centerX, baselineY, size, color, "center", true);
    ctx.restore();
  }

  function drawIntro() {
    if(window.RCIntroPresentation?.draw(ctx,state.time,{reducedMotion:state.reducedMotion,subtitles:state.subtitles}))return;
    const cut = inverseLerp(CUT_START, CUT_END, state.time);
    const lineProgress = inverseLerp(LINE_START, LINE_END, state.time);
    drawOpeningArt(state.time, lineProgress, false);
    drawGrassCurtain(cut, state.time, windowEnvelope(state.time, CUT_START + 0.2, CUT_END, 0.2));
    drawMotes(state.time, 20, "225,125,41", HEIGHT * 0.18);

    const flash = windowEnvelope(state.time, 6.9, 7.45, 0.08) * (state.reducedMotion
        ? 0.18
        : 0.42);
    if (flash > 0) {
      ctx.fillStyle = `rgba(205,240,155,${flash})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    if (state.subtitles) { const subtitle = windowEnvelope(state.time, LINE_START, LINE_END, 0.18);
      if (subtitle > 0) { ctx.globalAlpha = subtitle;
        drawSubtitleCard("HERE'S JOEY!", WIDTH * 0.5, HEIGHT * 0.85, 34, "#ffedb9");
        ctx.globalAlpha = 1;
      }
    }

    const courseAssets = assetPhaseSummary("course");
    if (courseAssets.requested && (!courseAssets.ready || courseAssets.failed > 0)
    ) { drawText(
        courseAssets.failed > 0 ? "SOME ART UNAVAILABLE // RELOAD TO RETRY" : `PREPARING COURSE // ${courseAssets.percent}%`,
        32, HEIGHT - 25, 13, courseAssets.failed > 0
          ? "#e08a54"
          : "#93a88a", "left", true);
    }
  }

  function bestRecordForVariant(variantId) { const records = [state.career.routes.shed,
      state.career.routes.drain, state.career.overtimeBest, ...(state.career.legacyRecords || []),
    ].filter((record) =>
        record?.variantId === variantId && record.ruleset === RUN_RULESET && record.pressure === state.pursuitIntensity,
    );
    records.sort((a, b) =>
        b.score - a.score || a.timeSeconds - b.timeSeconds);
    return records[0] || null;
  }

  function drawPortfolioBoard() { const unlocked = portfolioUnlocked();
    const masterProductOwner = masterProductOwnerUnlocked();
    const selected = selectedMenuVariant();
    const panel = PORTFOLIO_PANEL;
    ctx.fillStyle = unlocked
      ? masterProductOwner
        ? "rgba(24,20,7,0.95)"
        : "rgba(5,18,10,0.94)"
      : "rgba(3,13,8,0.9)";
    ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
    strokeRect(panel.x, panel.y, panel.width, panel.height, masterProductOwner
        ? "#e0bc59"
        : unlocked
          ? "#92763d"
          : "#394637", unlocked ? 3 : 2);
    drawText("NIGHT ORDER PORTFOLIO", panel.x + 24, panel.y + 34, 19, masterProductOwner
        ? "#f4dc82"
        : unlocked
          ? "#ead58e"
          : "#9aa590", "left", true);
    drawText(masterProductOwner
        ? "MASTER PRODUCT OWNER // 12 STAMPS"
        : unlocked
        ? "RED-PEN AUTHORIZATION"
        : "PREVIEW ONLY // AUTHORIZATION PENDING",
      panel.x + panel.width - 24, panel.y + 32, 11, masterProductOwner
        ? "#f0c75d"
        : unlocked
          ? "#e5723a"
          : "#6f7b6d", "right", true);
    drawText(
      `CHANGES ${state.career.filedChangeRequests.length}/${RUN_VARIANTS.length}  //  ORDERS ${state.career.completedVariants.length}/${RUN_VARIANTS.length}  //  STAMPS ${totalPerformanceStamps()}/${PERFORMANCE_STAMPS.length * RUN_VARIANTS.length}`,
      panel.x + 24, panel.y + 57, 9, unlocked ? "#b9c99e" : "#748171", "left");
    drawText("SHOT BOOK", panel.x + 432, panel.y + 57, 9, shotCraftBookComplete()
        ? "#f0d276"
        : "#8ea28a", "left", shotCraftBookComplete());
    for (let index = 0;
      index < SHOT_CRAFT_BOOK.length;
      index += 1
    ) { const entry = SHOT_CRAFT_BOOK[index];
      const discovered = shotCraftDiscovered(entry.id);
      const sealX = panel.x + 532 + index * 31;
      const sealY = panel.y + 53;
      ctx.fillStyle = discovered
        ? `${entry.color}42`
        : "#142019";
      ctx.beginPath();
      ctx.arc(sealX, sealY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = discovered
        ? entry.color
        : "#465347";
      ctx.lineWidth = discovered
        ? 2
        : 1;
      ctx.stroke();
      drawText(entry.code, sealX, sealY + 4, 8, discovered
          ? "#f4efd4"
          : "#657166", "center", discovered);
    }

    for (let index = 0;
      index < RUN_VARIANTS.length;
      index += 1
    ) { const variant = RUN_VARIANTS[index];
      const x = panel.x + 22 + index * (PORTFOLIO_CARD_WIDTH + PORTFOLIO_CARD_GAP
          );
      const selectedCard = unlocked && selected.id === variant.id;
      const nextInRotation = !unlocked && selected.id === variant.id;
      const cleared = state.career.completedVariants.includes(variant.id);
      const filed = state.career.filedChangeRequests.includes(variant.id);
      const earnedStamps = performanceStampsFor(variant.id);
      const perfected = earnedStamps.length >= PERFORMANCE_STAMPS.length;
      const record = bestRecordForVariant(variant.id);
      ctx.fillStyle = selectedCard
        ? perfected
          ? "rgba(54,43,10,0.96)"
          : "rgba(43,39,16,0.94)"
        : nextInRotation
          ? "rgba(13,30,14,0.94)"
        : "rgba(8,25,13,0.9)";
      ctx.fillRect(x, PORTFOLIO_CARD_Y, PORTFOLIO_CARD_WIDTH, PORTFOLIO_CARD_HEIGHT);
      strokeRect(x, PORTFOLIO_CARD_Y, PORTFOLIO_CARD_WIDTH, PORTFOLIO_CARD_HEIGHT, selectedCard
          ? perfected
            ? "#e9c45f"
            : "#e66f31"
          : perfected
            ? "#b89a4f"
          : filed
            ? variant.accent
            : nextInRotation
              ? "#667b4f"
            : "#344733", selectedCard ? 3 : 1);
      ctx.fillStyle = selectedCard
          ? perfected
            ? "#e9c45f"
            : "#e66f31"
          : perfected
            ? "#b89a4f"
          : filed
            ? variant.accent
            : nextInRotation
              ? "#7e905f"
            : "#53604f";
      ctx.fillRect(x, PORTFOLIO_CARD_Y, PORTFOLIO_CARD_WIDTH, 5);
      drawText(
        `ORDER ${String(variant.number).padStart(2, "0")}`,
        x + 16, PORTFOLIO_CARD_Y + 32, 11, selectedCard
          ? "#f3b36c"
          : nextInRotation
            ? "#aebd9d"
          : "#82917c", "left", true);
      if (perfected) { drawText("PERFECT", x + PORTFOLIO_CARD_WIDTH -
            16, PORTFOLIO_CARD_Y + 79, 9, "#e8c768", "right", true);
      }
      drawText(variant.name, x + 16, PORTFOLIO_CARD_Y + 61, 14, selectedCard
          ? "#f3efd2"
          : nextInRotation
            ? "#e1e6d1"
          : "#cbd4bd", "left", true);

      const routeY = PORTFOLIO_CARD_Y + 96;
      ctx.strokeStyle = filed
          ? variant.accent
          : nextInRotation
            ? "#667b4f"
          : "#3f4b3d";
      ctx.lineWidth = selectedCard
        ? 3
        : 2;
      ctx.beginPath();
      ctx.moveTo(x + 24, routeY);
      ctx.lineTo(x + PORTFOLIO_CARD_WIDTH - 24, routeY);
      ctx.stroke();
      for (let marker = 0;
        marker < 3;
        marker += 1
      ) { const markerX = x + 24 + marker * ((PORTFOLIO_CARD_WIDTH -
                48
              ) /
              2
            );
        ctx.fillStyle = marker === 1 && filed
            ? "#e66f31"
            : cleared
              ? variant.accent
              : "#263127";
        ctx.beginPath();
        ctx.arc(markerX, routeY, marker === 1 ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#9daa90";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      drawText(nextInRotation
          ? "● NEXT IN ROTATION"
          : cleared
            ? "✓ ORDER CLEARED"
            : unlocked
              ? "○ REVIEW OPEN"
              : "○ ROTATION PREVIEW", x + 16, PORTFOLIO_CARD_Y + 132, 11, nextInRotation
          ? "#d3bd76"
          : cleared
            ? "#a9c986"
          : "#778477", "left", cleared);
      drawText(filed
          ? `✓ ${variant.changeRequest.code} FILED`
          : `◇ ${variant.changeRequest.code} UNFILED`,
        x + 16, PORTFOLIO_CARD_Y + 157, 11, filed
          ? "#e69158"
          : "#778477", "left", filed);
      for (let stampIndex = 0;
        stampIndex <
        PERFORMANCE_STAMPS.length;
        stampIndex += 1
      ) { const stamp = PERFORMANCE_STAMPS[stampIndex
          ];
        const earned = earnedStamps.includes(stamp.id);
        const stampX = x + 26 + stampIndex * 45;
        const stampY = PORTFOLIO_CARD_Y + 184;
        ctx.fillStyle = earned
          ? perfected
            ? "#5c4a13"
            : stamp.id === "echo_breaker"
              ? "#17483f"
              : "#582919"
          : "#142019";
        ctx.beginPath();
        ctx.arc(stampX, stampY, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = earned
          ? perfected
            ? "#f0d16a"
            : stamp.id === "echo_breaker"
              ? "#85ddc5"
              : "#e9854e"
          : "#435044";
        ctx.lineWidth = earned
          ? 2
          : 1;
        ctx.stroke();
        drawText(stamp.code, stampX, stampY + 4, 9, earned
            ? perfected
              ? "#ffe69a"
              : stamp.id === "echo_breaker"
                ? "#b9f1df"
                : "#ffd29b"
            : "#637063", "center", true);
      }
      drawText(variant.keyHint, x + 16, PORTFOLIO_CARD_Y + 211, 9, "#899783", "left");
      ctx.fillStyle = "rgba(2,9,5,0.72)";
      ctx.fillRect(x + 14, PORTFOLIO_CARD_Y + 224, PORTFOLIO_CARD_WIDTH - 28, 48);
      drawText(record
          ? `BEST ${record.grade} // ${record.score.toLocaleString()}`
          : "BEST // UNFILED",
        x + 24, PORTFOLIO_CARD_Y + 246, 10, record
          ? gradeColor(record.grade)
          : "#657163", "left", Boolean(record));
      drawText(record
          ? `${record.route.toUpperCase()} // ${formatRunTime(record.timeSeconds)}`
          : "NO COURSE ECHO", x + 24, PORTFOLIO_CARD_Y + 263, 9, "#7e8c79", "left");
      if (selectedCard) { ctx.fillStyle = "#e66f31";
        polygon([[x + PORTFOLIO_CARD_WIDTH - 21, PORTFOLIO_CARD_Y + 17], [x + PORTFOLIO_CARD_WIDTH - 9,
            PORTFOLIO_CARD_Y + 24], [x + PORTFOLIO_CARD_WIDTH - 21, PORTFOLIO_CARD_Y + 31]]);
      }
    }
    drawText(unlocked
        ? inputCopy(
            "← → SELECT ORDER  //  C CLEAN  R RECLAIM  B BAIT  E ECHO",
            "D-PAD ← → SELECT  //  C CLEAN  R RECLAIM  B BAIT  E ECHO",
            "TAP A DOSSIER  //  C CLEAN  R RECLAIM  B BAIT  E ECHO",
          )
        : `FILE ALL ${RUN_VARIANTS.length} CHANGES TO CHOOSE AN ORDER  //  UNTIL THEN, RUNS FOLLOW ROTATION.`,
      panel.x + panel.width * 0.5, panel.y + panel.height - 18, 11, unlocked ? "#e3c77d" : "#6f7c6d",
      "center", unlocked);
  }

  function drawFirstRoundInvitation() { const x = 558;
    ctx.fillStyle = "rgba(3,13,8,0.95)";
    ctx.fillRect(x, 82, 650, 554);
    strokeRect(x, 82, 650, 554, "#617c52", 2);
    drawText("ONE LAST ACTION ITEM", x + 28, 127, 29, "#f0ebd6", "left", true);
    drawText("The south gate is locked. Joe is still here.", x + 28, 166, 21, "#d4b785", "left");
    const lessons = [
      { title: "FOLLOW THE LANTERNS", detail: "Three field checks lead to your escape.", icon: 0 },
      { title: "MAKE HIM LOOK ELSEWHERE", detail: "Chip a ball. Move while Joe investigates.", icon: 1 },
      { title: "BREAK HIS SIGHTLINE", detail: "Use solid cover. Let attention fall.", icon: 2 }];
    lessons.forEach((lesson, index) => { const y = 202 + index * 116;
      ctx.fillStyle = "rgba(19,37,24,0.95)";
      ctx.fillRect(x + 24, y, 602, 98);
      drawFieldIcon(lesson.icon, x + 67, y + 49, 62);
      drawText(lesson.title, x + 116, y + 34, 22, "#c8e7cd", "left", true);
      wrapReadableText(lesson.detail, 20, 475).forEach((line, lineIndex) =>
        drawText(line, x + 116, y + 63 + lineIndex * 24, 20, "#d7d9c9", "left"));
    });
    drawText("GET OUT ALIVE. LEARN THE COURSE AS YOU GO.", x + 28, 598, 21, "#e3bb7a", "left", true);
  }

  function compactMenuButton(index) { return {x:80,y:190+index*96,width:432,height:88};
  }

  function drawCompactMenu() { drawOpeningArt(state.time,0,true);
    ctx.fillStyle="rgba(2,13,8,.94)";ctx.fillRect(48,32,1184,656);
    drawText("NIGHT ORDER",80,112,48,"#f0f0d4","left",true);
    drawText("ROUGH CUT · CHAPTER 01",80,154,26,"#eacb88","left",true);
    MENU_ITEMS.forEach((label,index)=>{ const b=compactMenuButton(index),selected=index===state.menuIndex;
      ctx.fillStyle=selected?"#3d4023":"#10271b";ctx.fillRect(b.x,b.y,b.width,b.height);
      strokeRect(b.x,b.y,b.width,b.height,selected?"#e7974e":"#547964",2);
      drawText(label,b.x+24,b.y+54,26,"#eef3df","left",true);
    });
    drawText("ONE LAST ACTION ITEM.",580,214,30,"#eacb88","left",true);
    ["EXPLORE THE COURSE.","FIND THE THREE FIELD CHECKS.","DISTRACT JOE. USE COVER.","FIND YOUR WAY OUT."].forEach((line,i)=>drawText(line,580,280+i*54,26,"#b6dfd1","left",true));
    drawText(inputCopy("ARROWS SELECT · ENTER CONFIRM","D-PAD SELECT · A CONFIRM","TAP TO CHOOSE"),640,686,25,"#eacb88","center",true);
  }


  const clubhouseControls={ refresh(){render();},
    select(index){if(['menu','claim'].includes(state.mode)&&index>=0&&index<MENU_ITEMS.length)state.menuIndex=index;},
    activate(index){if(!['menu','claim'].includes(state.mode))return;state.menuIndex=index;activateMenu();render();},
    replay(){if(state.mode==='menu'){state.menuIndex=2;activateMenu(true);render();}},
    // Replays the opening story regardless of its skip preference, then starts the round as usual.
    story(){if(state.mode==='menu'){state.menuIndex=2;startOpeningStory();render();}},
    order(index){if(['menu','claim'].includes(state.mode)){selectPortfolioVariant(index,true);render();}},
    overtime(){if(['menu','claim'].includes(state.mode)){toggleOvertimeAudit();render();}},
    back(){if(['claim','clocked_out'].includes(state.mode)){enterMenu();render();}}
  };
  function drawResponsiveClubhouse(){
    const selected=selectedMenuVariant(),clock=state.mode==='clocked_out',assets=gameplayAssetSummary(),earned=performanceStampsFor(selected.id);
    const recordText=record=>record?`${record.grade} · ${record.score.toLocaleString()} · ${record.route.toUpperCase()} · ${formatRunTime(record.timeSeconds)}`:'Unfiled';
    RCCourseMenu.render({mode:state.mode,scale:state.uiScale,art:mainCtx.canvas,selected:state.menuIndex,reducedMotion:state.reducedMotion,
      actions:MENU_ITEMS.map((label,index)=>({label:index===2&&state.pendingCourseStart?'Preparing the course…':label,description:MENU_DESCRIPTIONS[index]})),
      stamps:PERFORMANCE_STAMPS.map(stamp=>({name:stamp.name,hint:stamp.hint,earned:earned.includes(stamp.id)})),
      shots:SHOT_CRAFT_BOOK.map(shot=>({label:shot.label,hint:shot.hint,earned:shotCraftDiscovered(shot.id)})),
      progress:`Performance stamps: ${totalPerformanceStamps()}/${PERFORMANCE_STAMPS.length}`,
      record:'Course record: '+recordText(bestCareerRecord()),career:state.career.roundsStarted?`${state.career.roundsStarted} rounds · ${state.career.escapes} escaped · ${state.career.captures} denied`:'',
      noticeTitle:clock?'':state.mode==='claim'?'Change rejected':assets.failed?'Some art could not load':'',
      notice:clock?'':state.mode==='claim'?state.status.replace(/^CHANGE REJECTED:\s*/,''):assets.failed?'Reload to retry.':state.status,
      controls:clock?clockedOutReturnPrompt():state.mode==='claim'?inputCopy(`Escape dismiss · ↑↓ Menu · ${keyboardBindingLabel('interact')} confirm`,'B dismiss · D-pad menu · A confirm','Dismiss rejection or choose another menu action'):inputCopy(`←→ Chapter · ↑↓ Action · ${keyboardBindingLabel('interact')} confirm · Page keys scroll`,'D-pad ←→ Chapter · ↑↓ Action · A confirm · LB records · X comfort · Y journal · Right stick scroll','Choose a chapter, then Start Game · Scroll for details')},clubhouseControls);
  }

  const menuBackdrop = document.createElement('canvas');
  menuBackdrop.width = WIDTH; menuBackdrop.height = HEIGHT;
  let menuBackdropKey = '', lastMenuRenderKey = '', lastBriefingRenderKey = '';
  function menuAssetsKey() {
    return [art.naturalWidth,grassArt.naturalWidth,preparedImageSources.has(art),preparedImageSources.has(grassArt)].join(':');
  }
  function menuRenderKey() {
    const career=state.career,record=bestCareerRecord(),assets=gameplayAssetSummary();
    return JSON.stringify([state.mode,state.menuIndex,window.RCChapterSelect?.selected().id,RCProgression.state(),state.inputMethod,state.uiScale,state.reducedMotion,state.status,state.pendingCourseStart,
      career.roundsStarted,career.escapes,career.captures,career.performanceStamps,career.shotCraftBook,
      record?.score,record?.grade,record?.route,record?.timeSeconds,assets.failed,menuAssetsKey(),
      window.innerWidth,window.innerHeight,window.roughCutStudy?.available(),document.querySelector('dialog[open]')?.id]);
  }
  function drawMenu() { if(window.RCCourseMenu){ const key=menuAssetsKey();
      if(key!==menuBackdropKey){ const previous=ctx;ctx=menuBackdrop.getContext('2d');
        try{ctx.clearRect(0,0,WIDTH,HEIGHT);drawOpeningArt(0,0,true);drawGrassCurtain(1,0,0);drawMotes(0,24,'211,152,58',HEIGHT*.15);}
        finally{ctx=previous;}
        menuBackdropKey=key;
      }
      ctx.drawImage(menuBackdrop,0,0);drawResponsiveClubhouse();return;
    }
    drawCompactMenu();
  }

  function settingsFieldPage() { const selected = SETTINGS_ROWS[state.settingsIndex];
    if (selected?.group === "presentation") {
      const groupIndex = SETTINGS_ROWS.slice(0, state.settingsIndex).filter(row => row.group === "presentation").length;
      return groupIndex >= 8 ? 1 : 0;
    }
    return state.settingsFieldPage || 0;
  }

  function nextSettingsFieldPage() { state.settingsFieldPage = (settingsFieldPage() + 1) % 2;
    state.settingsIndex = SETTINGS_ROWS.findIndex((row, index) => row.group === "presentation" &&
      SETTINGS_ROWS.slice(0, index).filter(r => r.group === "presentation").length === state.settingsFieldPage * 8);
  }

  const SETTINGS_CATEGORIES = [
    {name:"AUDIO",ids:["master","ambience","mower","effects","danger","mute","music"]},
    {name:"CONTROLS",ids:["look_sensitivity","invert_look","stick_deadzone","free_look"]},
    {name:"READABILITY",ids:["subtitles","subtitle_size","caption_background","sound_captions","threat_captions","ui_scale","focused_hud","guided_hints","clear_navigation"]},
    {name:"ATMOSPHERE",ids:["brightness","reduced_motion","effects_density","navigation_contrast","clear_scenery","screen_texture","graphics_quality","film_grain","rumble"]},
    {name:"CHALLENGE",ids:["pursuit_intensity"]}
  ];
  function settingsCategory(index=state.settingsIndex) {return SETTINGS_CATEGORIES.findIndex(c=>c.ids.includes(SETTINGS_ROWS[index]?.id));}
  function settingsVisibleIndices() {
    const ids=SETTINGS_CATEGORIES[settingsCategory()].ids, selected=ids.indexOf(SETTINGS_ROWS[state.settingsIndex].id), start=Math.floor(selected/6)*6;
    return ids.slice(start,start+6).map(id=>SETTINGS_ROWS.findIndex(r=>r.id===id));
  }
  function selectSettingsCategory(index) {const c=SETTINGS_CATEGORIES[(index+SETTINGS_CATEGORIES.length)%SETTINGS_CATEGORIES.length];state.settingsIndex=SETTINGS_ROWS.findIndex(r=>r.id===c.ids[0]);}
  function resetSettingsCategory() {
    const defaults={muted:false,volume:.72,ambienceVolume:.9,mowerVolume:1,effectsVolume:1,dangerVolume:.9,musicVolume:.85,subtitles:true,soundCaptions:false,subtitleSize:1,captionBackground:.78,threatCaptions:true,reducedMotion:window.matchMedia("(prefers-reduced-motion: reduce)").matches,effectsDensity:1,highContrastNavigation:false,pursuitIntensity:1,lookSensitivity:1,stickDeadzone:.22,uiScale:1,invertLook:false,focusedHud:true,clearScenery:true,screenTexture:false,guidedHints:true,freeLook:true};
    defaults.routeGuidance = false;
    defaults.clearNavigation = true;
    defaults.brightness = 1;
    defaults.graphicsQualityIndex = 0; defaults.filmGrain = true; defaults.rumble = 0.5;
    for(const id of SETTINGS_CATEGORIES[settingsCategory()].ids) {const row=SETTINGS_ROWS.find(r=>r.id===id);if(row.type==="slider")applySliderSetting(row,defaults[row.key]);else if(state[row.key]!==defaults[row.key])toggleSetting(row);}
    state.settingsNotice="CATEGORY DEFAULTS RESTORED";
  }
  function settingsRowGeometry(index) { const slot=settingsVisibleIndices().indexOf(index);
    return {visible:slot>=0,x:slot>=0?80+slot%2*572:-10000,y:174+Math.floor(Math.max(0,slot)/2)*110,width:548,height:100};
  }

  function settingsSliderGeometry(index) { const row=settingsRowGeometry(index);
    return {x:row.x+18,y:row.y+72,width:row.width-144,height:12};
  }

  function settingDisplayValue(setting) { if (setting.id === "graphics_quality") {
      const quality = window.RCScene3D?.polish?.quality, name = ["auto","low","medium","high"][state.graphicsQualityIndex] || "auto";
      // Auto only ever steps down; show where it currently sits.
      return name === "auto" && quality && quality.level !== "high" ? `AUTO (${quality.level.toUpperCase()})` : name.toUpperCase();
    }
    if (setting.id === "rumble") return state.rumble > 0 ? `${Math.round(state.rumble * 100)}%` : "OFF";
    if (setting.id === "pursuit_intensity") { return state.pursuitIntensity < 0.9
        ? "STEADY"
        : state.pursuitIntensity > 1.1
          ? "RELENTLESS"
          : "STANDARD";
    }
    return `${Math.round(state[setting.key] * 100)}%`;
  }

  /**
   * Keeps the Joe-pressure explanation inside the existing contextual
   * preview lane, so players can understand the option without adding
   * another settings panel or obscuring the playable course.
   */
  function pursuitIntensityHelpPresentation(selectedSetting = SETTINGS_ROWS[state.settingsIndex]) {
    const active = selectedSetting?.id === "pursuit_intensity";
    if (!active) { return null;
    }
    return { active: true, tier: settingDisplayValue(selectedSetting), lines: [
        "ONLY JOE SPEED + DETECTION CHANGE.", "ROUTES, COVER, TERRAIN, AND TIMERS STAY FAIR."], rule:
        "pursuit_intensity_changes_joe_pressure_without_changing_course_geometry_or_player_counterplay",
    };
  }

  function drawSettingsToggle(row, label, checked, selected) { const compact = row.height < 40;
    const boxSize = compact ? 17 : 19;
    const boxX = row.x + 10;
    const boxY = row.y + (compact ? 8 : 12);
    ctx.fillStyle = checked ? "#d96a24" : "#152219";
    ctx.fillRect(boxX, boxY, boxSize, boxSize);
    strokeRect(boxX, boxY, boxSize, boxSize, selected ? "#e4ad6d" : "#80906c", selected ? 2 : 1);
    if (checked) { drawText("✓", boxX + boxSize * 0.5, boxY + boxSize - 3, compact ? 14 : 16, "#fff1cc",
        "center", true);
    }
    drawText(label, boxX + boxSize + 10, row.y + (compact ? 23 : 27), 10,
      selected ? "#f2e7bd" : "#dce4cd", "left", selected);
  }

  function bindingRowGeometry(index) { const column = index < 6 ? 0 : 1;
    const rowIndex = column === 0
        ? index
        : index - 6;
    return { x: column === 0 ? 194 : 664,
      y: gameplayReadability().compact ? 158+rowIndex*60 : 198 + rowIndex * 54, width: 422,
      height: gameplayReadability().compact ? 54 : 44, };
  }

  function drawCompactBindings() { ctx.fillStyle="#06150e";ctx.fillRect(0,0,WIDTH,HEIGHT);
    drawText("KEY BINDINGS",640,74,40,"#eef3df","center",true);
    drawText(inputCopy("SELECT AN ACTION · PRESS A KEY","SELECT WITH D-PAD · A TO REBIND","TAP AN ACTION · USE A PHYSICAL KEY"),640,122,28,"#eacb88","center",true);
    const labels=["FORWARD","LEFT","BACK","RIGHT","SPRINT","CROUCH","LISTEN","REAR VIEW","USE","CHIP",COURSE_MAP_ENABLED?"MAP":"PAUSE"];
    KEYBOARD_BINDING_ROWS.forEach((binding,index)=>{
      const b=bindingRowGeometry(index),selected=state.bindingIndex===index;
      ctx.fillStyle=selected?"#344b29":"#10271b";ctx.fillRect(b.x,b.y,b.width,b.height);
      strokeRect(b.x,b.y,b.width,b.height,selected?"#eacb88":"#547964",2);
      drawText(labels[index]||binding.label,b.x+12,b.y+36,28,"#eef3df","left",true);
      const key=state.bindingCaptureId===binding.id?"PRESS KEY":keyboardBindingLabel(binding.id);
      drawText(key,b.x+b.width-12,b.y+36,fittedTextSize(key,28,216,25,true),"#eacb88","right",true);
    });
    const notice=state.bindingCaptureId?"PRESS A KEY · ESC CANCELS":state.bindingStatus||"ARROW KEYS ALWAYS MOVE";
    wrapReadableText(notice,26,1000).slice(0,2).forEach((line,i)=>drawText(line,640,550+i*30,26,"#b6dfd1","center",true));
    for(const [x,label] of [[194,"RESET KEYS"],[834,"BACK"]]){ctx.fillStyle="#193827";ctx.fillRect(x,600,252,66);strokeRect(x,600,252,66,"#9edac3",2);drawText(label,x+126,643,30,"#eef3df","center",true);}
    drawText("R RESET · ESC BACK",640,704,26,"#eacb88","center",true);
  }

  function drawKeyboardBindings() { if (gameplayReadability().compact) {drawCompactBindings();return;}
    if (state.settingsReturnMode === "paused") { drawFirstHole();
    } else { drawMenu();
    }
    ctx.fillStyle = "rgba(0,0,0,0.9)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const panel = { x: 150, y: 82, width: 980, height: 580, };
    ctx.fillStyle = "rgba(5,16,9,0.985)";
    ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
    strokeRect(panel.x, panel.y, panel.width, panel.height, "#dc6c25", 3);
    strokeRect(panel.x + 10, panel.y + 10, panel.width - 20, panel.height - 20, "#35492f", 1);
    drawText("KEY BINDINGS", WIDTH * 0.5, 130, 34, "#eee8c9", "center", true);
    drawText(
      "PERSONAL OPERATING PROCEDURE // KEYBOARD",
      WIDTH * 0.5, 160, 13, "#d77b3b", "center");
    drawText("ARROW KEYS REMAIN A FIXED MOVEMENT FALLBACK", WIDTH * 0.5, 181, 10, "#82927f", "center");

    for (let index = 0;
      index < KEYBOARD_BINDING_ROWS.length;
      index += 1
    ) { const binding = KEYBOARD_BINDING_ROWS[index];
      const row = bindingRowGeometry(index);
      const selected = index === state.bindingIndex;
      const capturing = state.bindingCaptureId === binding.id;
      ctx.fillStyle = capturing
        ? "rgba(98,39,17,0.72)"
        : selected
          ? "rgba(50,72,28,0.48)"
          : "rgba(11,28,15,0.78)";
      ctx.fillRect(row.x, row.y, row.width, row.height);
      strokeRect(row.x, row.y, row.width, row.height, capturing
          ? "#f09b4e"
          : selected
            ? "#d47431"
            : "#42543a", selected || capturing ? 2 : 1);
      drawText(binding.label, row.x + 18, row.y + 27, 13, selected
          ? "#f2e7bd"
          : "#bcc8b2", "left", selected);
      const capWidth = 128;
      const capX = row.x + row.width - 78;
      ctx.fillStyle = capturing
        ? "#6b2814"
        : "#17271a";
      ctx.fillRect(capX - capWidth * 0.5, row.y + 5, capWidth, 34);
      strokeRect(capX - capWidth * 0.5, row.y + 5, capWidth, 34, capturing
          ? "#ffc06f"
          : "#788a65", capturing ? 2 : 1);
      drawText(capturing
          ? "PRESS KEY"
          : keyboardBindingLabel(binding.id), capX, row.y + 28, capturing ? 11 : 13, capturing
          ? "#fff0bd"
          : "#f0edd7", "center", true);
    }

    ctx.fillStyle = "rgba(15,30,17,0.9)";
    ctx.fillRect(194, 526, 892, 45);
    strokeRect(194, 526, 892, 45, state.bindingCaptureId
        ? "#d47431"
        : "#4e6442", 1);
    drawText(state.bindingCaptureId
        ? `ASSIGNING ${KEYBOARD_BINDING_ROWS[state.bindingIndex].label} // ESC CANCELS`
        : state.bindingStatus, WIDTH * 0.5, 554, 11, state.bindingCaptureId
        ? "#ffd184"
        : "#aab8a2", "center", true);

    ctx.fillStyle = "rgba(21,41,23,0.82)";
    ctx.fillRect(194, 585, 252, 36);
    strokeRect(194, 585, 252, 36, "#687e4a", 1);
    drawText(state.inputMethod === "touch"
        ? "RESET DEFAULTS"
        : "R  RESET DEFAULTS", 320, 609, 12, "#d9dfcc", "center", true);
    ctx.fillStyle = "rgba(21,41,23,0.82)";
    ctx.fillRect(834, 585, 252, 36);
    strokeRect(834, 585, 252, 36, "#687e4a", 1);
    drawText(state.inputMethod === "gamepad"
        ? "B  BACK TO SETTINGS"
        : state.inputMethod === "touch"
          ? "BACK TO SETTINGS"
          : "ESC  BACK TO SETTINGS", 960, 609, 12, "#d9dfcc", "center", true);
    drawText(state.inputMethod === "gamepad"
        ? "D-PAD SELECTS // A PREPARES KEYBOARD CAPTURE"
        : state.inputMethod === "touch"
          ? "TAP AN ACTION, THEN PRESS A PHYSICAL KEY"
          : "ARROWS SELECT  •  ENTER REBIND  •  CONFLICTS SWAP", WIDTH * 0.5, 633, 11, "#9eaa98",
      "center");
  }

  function drawCompactSettings() { ctx.fillStyle = "#06150e"; ctx.fillRect(0,0,WIDTH,HEIGHT);
    const category=settingsCategory(), ids=SETTINGS_CATEGORIES[category].ids;
    const indices=settingsVisibleIndices();
    drawText("SETTINGS", 80, 84, 38, "#eee8ce", "left", true);
    drawText(SETTINGS_CATEGORIES[category].name, WIDTH - 80, 84, 30, "#b5dac5", "right", true);
    SETTINGS_CATEGORIES.forEach((c,i)=>{const x=80+i*224;ctx.fillStyle=i===category?"#34513b":"#10281c";ctx.fillRect(x,106,212,46);strokeRect(x,106,212,46,"#547964",2);drawText(c.name,x+106,136,25,"#e9ead7","center",true);});
    for (const index of indices) {
      const setting = SETTINGS_ROWS[index], row = settingsRowGeometry(index), selected = state.settingsIndex === index;
      ctx.fillStyle = selected ? "#193a28" : "#10271b"; ctx.fillRect(row.x,row.y,row.width,row.height);
      strokeRect(row.x,row.y,row.width,row.height,selected ? "#f1c37f" : "#6eaa89",2);
      drawText(setting.label,row.x+18,row.y+36,fittedTextSize(setting.label,28,row.width-36,24,true),"#edf0df","left",true);
      if (setting.type === "slider") {
        const bar = settingsSliderGeometry(index), amount = (state[setting.key]-setting.min)/(setting.max-setting.min);
        ctx.fillStyle="#375742";ctx.fillRect(bar.x,bar.y,bar.width,bar.height);
        ctx.fillStyle="#b9e4c5";ctx.fillRect(bar.x,bar.y,bar.width*amount,bar.height);
        drawText(settingDisplayValue(setting),row.x+row.width-18,row.y+84,25,"#f1d29a","right",true);
      } else drawText(state[setting.key] ? "ON  [x]" : "OFF  [ ]",row.x+row.width-18,row.y+82,28,state[setting.key]?"#b9e4c5":"#e0bc88","right",true);
    }
    if(category===1) { ["STANDARD", "CALM", "FIXED VIEW"].forEach((name,index)=>{ const x=80+index*380;
        const selected=index===0?state.freeLook&&!state.reducedMotion&&state.lookSensitivity===1:index===1?state.freeLook&&state.reducedMotion&&state.lookSensitivity===.65:!state.freeLook&&state.reducedMotion;
        ctx.fillStyle=selected?"#34513b":"#193323";ctx.fillRect(x,414,360,64);strokeRect(x,414,360,64,selected?"#f1c37f":"#9dc9ab",2);
        drawText(name,x+180,455,26,"#f1e6c9","center",true);
      });
      ctx.fillStyle="#123125";ctx.fillRect(80,508,1120,54);strokeRect(80,508,1120,54,"#89bba1",2);
      drawText(inputCopy("1 STANDARD · 2 CALM · 3 FIXED · DRAG TO TEST","LB/RB: PRESET · RIGHT STICK: TEST LOOK","TAP A PRESET · DRAG HERE TO TEST LOOK"),96,535,24,"#e2d5a9","left",true);
      ctx.fillStyle="#c5ebcd";ctx.fillRect(640+Math.sin(state.lookPreviewYaw||0)*500,547,8,12);
    } else { if(category===2 && indices.length<6) {
        ctx.fillStyle="#193323";ctx.fillRect(80,414,360,64);strokeRect(80,414,360,64,"#9dc9ab",2);
        drawText("REPLAY LESSONS",260,455,26,"#f1e6c9","center",true);
      }
      drawText(state.settingsNotice || (category===4?"Pressure changes during play make that run unranked.":category===2?inputCopy("T: REPLAY LESSONS · Listen for nearby activity.","X: REPLAY LESSONS · Listen for nearby activity.","MORE: lessons and readability options."):"Changes save automatically. RESET affects this category only."),80,542,24,"#b9d9c7","left");
    }
    [[80,196,"< CATEGORY"],[300,196,"RESET"],[520,196,ids.length>6?"MORE":"KEYS"],[740,196,"RETURN"],[960,240,"CATEGORY >"]].forEach(([x,width,label])=>{
      ctx.fillStyle="#193323";ctx.fillRect(x,576,width,72);strokeRect(x,576,width,72,"#9dc9ab",2);
      drawText(label,x+width/2,622,27,"#f1e6c9","center",true);
    });
    drawText("ESC RETURN // B KEY BINDINGS // ARROWS ADJUST",WIDTH/2,691,24,"#b6d4c0","center");
  }

  function handleCompactSettingsPointer(point) { state.settingsNotice="";
    if(settingsCategory()===1 && point.y>=414 && point.y<=478 && point.x>=80 && point.x<1200) {
      applyComfortPreset(Math.floor((point.x-80)/380));return;
    }
    if(settingsCategory()===2 && settingsVisibleIndices().length<6 && point.y>=414 && point.y<=478 && point.x>=80 && point.x<=440) {
      replayPracticalLessons();return;
    }
    if(point.y>=106&&point.y<=152&&point.x>=80&&point.x<1200){selectSettingsCategory(Math.floor((point.x-80)/224));return;}
    if(point.y>=576&&point.y<=648) {
      const category=settingsCategory(),ids=SETTINGS_CATEGORIES[category].ids;
      if(point.x>=80&&point.x<=276)selectSettingsCategory(category-1);
      else if(point.x>=300&&point.x<=496)resetSettingsCategory();
      else if(point.x>=520&&point.x<=716){if(ids.length>6)state.settingsIndex=SETTINGS_ROWS.findIndex(r=>r.id===ids[settingsVisibleIndices().includes(SETTINGS_ROWS.findIndex(r=>r.id===ids[0]))?6:0]);else openKeyboardBindings();}
      else if(point.x>=740&&point.x<=936)returnFromSettings();
      else if(point.x>=960&&point.x<=1200)selectSettingsCategory(category+1);
      return;
    }
    const index=settingsIndexAt(point);if(index<0)return;
    state.settingsIndex=index;const setting=SETTINGS_ROWS[index];
    if(setting.type==="toggle")toggleSetting(setting);else{const bar=settingsSliderGeometry(index);applySliderSetting(setting,setting.min+clamp((point.x-bar.x)/bar.width,0,1)*(setting.max-setting.min));playMixPreview(setting.id);}
  }

  const courseSettingsControls={
    select(index){if(state.mode!=='settings')return;if(state.settingsPage==='bindings'){if(index!==state.bindingIndex)state.bindingCaptureId=null;state.bindingIndex=index;}else state.settingsIndex=index;},
    change(index,value){if(state.mode!=='settings'||state.settingsPage==='bindings')return;const row=SETTINGS_ROWS[index];if(!row)return;state.settingsIndex=index;state.settingsNotice='';if(row.type==='slider')applySliderSetting(row,value);else toggleSetting(row);render();},
    previewSound(index){const row=SETTINGS_ROWS[index];if(row)playMixPreview(row.id);},
    category(index){selectSettingsCategory(index);state.settingsNotice='';render();},
    back(){if(state.settingsPage==='bindings')returnToMixSettings();else returnFromSettings();render();},
    reset(){if(state.settingsPage==='bindings')resetKeyboardBindings();else resetSettingsCategory();render();},
    bindings(){openKeyboardBindings();render();},
    capture(index){state.bindingIndex=index;state.bindingCaptureId=KEYBOARD_BINDING_ROWS[index].id;state.bindingStatus='Press a physical key. Conflicts will swap automatically.';state.keys.clear();render();},
    lessons(){replayPracticalLessons();render();}, preset(index){applyComfortPreset(index);render();},
    preview(delta){if(state.freeLook)state.lookPreviewYaw=(state.lookPreviewYaw||0)+delta*.0025*state.lookSensitivity*(state.invertLook?-1:1);render();}
  };
  function drawSettings() { if(window.RCCourseSettings){
      const bindings=state.settingsPage==='bindings',category=settingsCategory(),ids=SETTINGS_CATEGORIES[category].ids;
      const rows=bindings?KEYBOARD_BINDING_ROWS.map((row,index)=>({...row,index,type:'binding',display:state.bindingCaptureId===row.id?'Press key…':keyboardBindingLabel(row.id),capturing:state.bindingCaptureId===row.id})):ids.map(id=>{const index=SETTINGS_ROWS.findIndex(row=>row.id===id),row=SETTINGS_ROWS[index];return {...row,index,value:state[row.key],display:row.type==='slider'?settingDisplayValue(row):state[row.key]?'On':'Off'};});
      ctx.fillStyle='#06150e';ctx.fillRect(0,0,WIDTH,HEIGHT);
      RCCourseSettings.render({page:state.settingsPage,category,rows,categories:SETTINGS_CATEGORIES.map(c=>c.name),selected:bindings?state.bindingIndex:state.settingsIndex,scale:state.uiScale,
        context:state.settingsReturnMode==='paused'?'Round paused':'Before your round',
        status:bindings?(state.bindingCaptureId?'Press a physical key. Escape cancels.':state.bindingStatus):state.settingsNotice||'Changes save automatically.',
        help:bindings?'Arrow keys remain a fixed movement fallback. Assigning a used key swaps the two actions.':category===4?'Joe pressure changes speed and detection. Routes, cover, terrain and timers stay the same. Changing pressure during a round makes it unranked.':category===2?'Captions and text size preserve important information. Replay lessons to practise movement, looking and cover.':category===1?'Sensitivity follows your current input device. Controls & comfort includes vertical look, brightness, field of view and hold/toggle choices.':'Reset category changes only the options in this section.',
        hint:inputCopy('Arrows select / adjust · Tab reaches buttons · B key bindings · Escape returns','D-pad select / adjust · A change · Y key bindings · B return','Tap an option · Drag sliders · Scroll for more'),
        preset:!state.freeLook?2:state.reducedMotion?1:0,previewYaw:state.lookPreviewYaw||0},courseSettingsControls);
      return;
    }
    if(state.settingsPage==="bindings") drawKeyboardBindings();
    else drawCompactSettings();
  }

  function shouldPrepareExit() { return completedNightOrderActionCount() > 0 &&
      !nightOrderActionsComplete() && !state.hole.keyCollected && !state.hole.drainUnlocked;
  }

  function currentHoleObjective() { const hole = state.hole;
    if (hole.escapeFiling.sealing) { return "RELEASE AUTHORIZED";
    }
    if (hole.escapeFiling.active) {
      return `FILE ${escapeRouteLabel(
        hole.escapeFiling.route,
      )}`;
    }
    if (shouldPrepareExit()) {
      const route = activePlayerGuidanceTarget({ includeTacticalOverride: false });
      return `PREPARE EXIT // ${route.shortLabel}`;
    }
    if (!nightOrderActionsComplete()) { const nextAction = nextNightOrderAction();
      return `FIELD CHECKS ${completedNightOrderActionCount()}/${NIGHT_ORDER_ACTIONS.length} // ${nextAction?.shortLabel || "REVIEW ROUTE"}`;
    }
    if (hole.keyCollected && hole.drainUnlocked
    ) { return "CHOOSE SHED OR DRAIN EXIT";
    }
    if (hole.drainUnlocked) { return "REACH DRAIN AND FILE RELEASE";
    }
    if (hole.keyCollected) { return "RETURN TO SHED AND FILE RELEASE";
    }
    return "FIND SHED KEY OR OPEN DRAIN VALVE";
  }

  /**
   * Summarizes the optional exit branch without presenting it as another
   * numbered field check beside the mandatory Night Order route.
   */
  function exitRouteHudSummary() { const hole = state.hole;
    const variant = activeRunVariant();
    if (hole.keyCollected && hole.drainUnlocked
    ) { return { phase: "both_ready", text:
          "EXIT ROUTES // SHED + DRAIN READY",
        color: "#92d5ae", deferredBy: null, };
    }
    if (hole.keyCollected) { return { phase: "shed_committed", text:
          "SHED ROUTE // KEY ACQUIRED",
        color: "#9db57c", deferredBy: nightOrderActionsComplete()
            ? null
            : "field_checks", };
    }
    if (hole.drainUnlocked) { return { phase: "drain_committed", text:
          "DRAIN ROUTE // VALVE OPEN",
        color: "#87cba9", deferredBy: nightOrderActionsComplete()
            ? null
            : "field_checks", };
    }
    const keyLocation = variant.keyHint.replace(/^FIND\s+/, "");
    return { phase: "choose_route",
      text: `EXIT ROUTE // ${keyLocation} OR VALVE`,
      color: "#c7bea5", deferredBy: nightOrderActionsComplete()
          ? null
          : "field_checks", };
  }

  /**
   * Converts an objective target and its authoritative interaction radius
   * into range-truthful dossier copy. The binding appears only when the same
   * distance check used by interaction handling says the target is usable.
   */
  function objectiveActionRangePresentation(target, targetId, targetLabel, actionLabel, phase, color,
    distance = null) { const interactionRadius = target?.radius || 0;
    const resolvedDistance = distance === null
        ? worldDistance(state.player, target)
        : distance;
    const roundedDistance = Math.max(0, Math.ceil(resolvedDistance));
    const inReach = interactionRadius > 0 && resolvedDistance <
        interactionRadius;
    const approachReadiness = interactionApproachReadiness(target, resolvedDistance);
    const availability = inReach
      ? "ready"
      : approachReadiness > 0
        ? "approaching"
        : "distant";
    const interactLabel = inputCopy(keyboardBindingLabel("interact"), "A", "USE");
    const text = inReach
      ? `${interactLabel}  ${actionLabel}`
      : approachReadiness > 0
        ? `CLOSE IN // ${targetLabel} ${roundedDistance}m`
        : `FOLLOW LANTERNS // ${targetLabel} ${roundedDistance}m`;
    return { phase, text, color, targetId, targetLabel, actionLabel, availability,
      bindingVisible: inReach, distance: Number(resolvedDistance.toFixed(2)), interactionRadius,
      approachReadiness: Number(approachReadiness.toFixed(3)), rangeRule:
        "binding_visible_only_inside_authoritative_interaction_radius", };
  }

  function objectiveActionTargetDetails(guidance) { const fieldAction = NIGHT_ORDER_ACTIONS.find(
        (action) =>
          action.id === guidance.id);
    if (fieldAction) { return { phase: "field_check", actionLabel: fieldAction.label, };
    }
    if (guidance.id === "shed-key") { return { phase: "prepare_exit", actionLabel: "TAKE SHED KEY", };
    }
    if (guidance.id === "sprinkler") { return { phase: "prepare_exit", actionLabel: "OPEN DRAIN VALVE", };
    }
    if (guidance.id === "maintenance-shed"
    ) { return { phase: "file_shed", actionLabel: "FILE SHED EXIT", };
    }
    if (guidance.id === "drain-exit") { return { phase: "file_drain", actionLabel: "FILE DRAIN EXIT", };
    }
    return { phase: "review_route", actionLabel: "REVIEW FIELD ROUTE", };
  }

  /**
   * Converts the currently visible short-horizon route into the exact next
   * action used by the live dossier, pause modal, paused settings context,
   * and diagnostics. This is presentation-only and does not advance timers,
   * move the player, or replace the preserved long-horizon objective.
   */
  function immediateRouteActionPresentation(collisionRoute = collisionRecoveryWorldRoutePresentation(),
    footingOverride = activeFootingNavigationOverride()) { if (collisionRoute?.active) {
      const distance = Math.max(0, collisionRoute
          .remainingDistance || 0);
      return { phase: "collision_recovery", text:
          `${collisionRoute.instruction} // ${collisionRoute.targetLabel} ${Math.ceil(distance)}m`,
        color: collisionRoute.color, targetId:
          `collision-clear:${collisionRoute.obstacleId || "obstacle"}`,
        targetLabel: collisionRoute.targetLabel, availability: "clear_route", bindingVisible: false,
        distance: Number(distance.toFixed(2)), routeOwner: "collision_recovery", preservedObjective:
          state.hole
            ?.navigationGuide
            ?.targetLabel || null, rangeRule:
          "collision_clearance_owns_live_pause_and_settings_next_action_until_the_local_route_clears", };
    }
    if (footingOverride) { const distance = Math.max(0, footingOverride
          .distanceToClear || 0);
      return { phase: "footing_escape", text:
          `${footingOverride.instruction} // ${footingOverride.targetLabel} ${Math.ceil(distance)}m`,
        color: footingOverride.color, targetId: footingOverride.id, targetLabel:
          footingOverride.targetLabel, availability: "escape_route", bindingVisible: false,
        distance: Number(distance.toFixed(2)), routeOwner: footingOverride.owner, preservedObjective:
          footingOverride
            .objectiveTargetLabel, rangeRule:
          "slow_footing_escape_owns_live_pause_and_settings_next_action_until_full_speed_ground_returns",
      };
    }
    return null;
  }

  /**
   * Converts the authoritative objective state into the next useful action
   * shown by the expanded field dossier, pause card, and diagnostics.
   */
  function objectiveActionHudSummary(options = {}) { const hole = state.hole;
    const includeTacticalOverride = options.includeTacticalOverride !== false;
    if (hole.escapeFiling.sealing) { return { phase: "authorized", text: "✓  RELEASE AUTHORIZED",
        color: "#92d5ae", targetId: null, availability: "complete", bindingVisible: false, };
    }
    if (hole.escapeFiling.active) { return { phase: "filing",
        text: `▣  FINAL FILING ${Math.round(
          hole.escapeFiling.progress /
            hole.escapeFiling.duration * 100,
        )}%`,
        color: "#e2cf9c", targetId: hole.escapeFiling.route, availability: "active",
        bindingVisible: false, };
    }
    const rejection = activeInteractionRejection();
    if (rejection) { const rejectedLabel = rejection.targetId === "maintenance-shed"
          ? "SHED EXIT"
          : rejection.targetId === "drain-exit"
            ? "DRAIN EXIT"
            : "OBJECTIVE";
      const rejectionTarget = interactionRejectionTarget(rejection.targetId);
      return { phase: "blocked", text:
          `BLOCKED // ${rejectedLabel} ${rejection.localStatus}`,
        color: "#df8250", targetId: rejection.targetId, targetLabel: rejectedLabel,
        availability: "blocked", bindingVisible: false, distance: rejectionTarget
          ? Number(worldDistance(state.player, rejectionTarget).toFixed(2))
          : null, rangeRule: "blocked_interaction_owns_feedback_until_retreat", };
    }
    const immediateRouteAction = immediateRouteActionPresentation();
    if (immediateRouteAction) { return immediateRouteAction;
    }
    const breakaway = includeTacticalOverride
        ? activeFieldActionBreakaway()
        : null;
    if (breakaway) { const holdProgress =
        `${breakaway.quietSeconds.toFixed(1)}/${breakaway.quietRequiredSeconds.toFixed(1)}s`;
      return { phase: "field_signal_breakaway", text: breakaway.reached
          ? breakaway.quietReady
            ? "SIGNAL MASKED // STAY HIDDEN"
            : `HOLD QUIET // ${holdProgress}`
          : `BREAK SIGNAL // ${breakaway.coverLabel} ${Math.ceil(breakaway.distance)}m`,
        color: breakaway.color, targetId: breakaway.id, targetLabel: breakaway.coverLabel, availability:
          breakaway.reached
            ? breakaway.quietReady
              ? "masked"
              : "hold"
            : "tactical_route", bindingVisible: false, distance: Number(breakaway.distance.toFixed(2)),
        interactionRadius: breakaway.target.radius, approachReadiness: Number(
          interactionApproachReadiness(breakaway.target, breakaway.distance).toFixed(3)), rangeRule:
          "mandatory_signal_breakaway_has_no_interact_binding", };
    }
    const guidance = activePlayerGuidanceTarget({ includeTacticalOverride, });
    if (guidance) { const details = objectiveActionTargetDetails(guidance);
      return objectiveActionRangePresentation(guidance.target, guidance.id, guidance.shortLabel,
        details.actionLabel, details.phase, guidance.color);
    }
    return { phase: nightOrderActionsComplete()
        ? "choose_route"
        : "field_check", text: "REVIEW FIELD ROUTE", color: nightOrderActionsComplete()
        ? "#c7bea5"
        : "#e5d9b8", targetId: null, availability: "unresolved", bindingVisible: false, };
  }

  function pauseButtonGeometry(index) {
    return gameplayReadability().compact ? {x:230,y:254+index*98,width:820,height:88}
      : {x:390,y:264+index*68,width:500,height:50};
  }

  function drawCompactPause() {
    drawFirstHole();ctx.fillStyle="rgba(2,12,8,.86)";ctx.fillRect(0,0,WIDTH,HEIGHT);
    ctx.fillStyle="rgba(2,12,8,.96)";ctx.fillRect(100,38,1080,656);
    drawText(state.hole.rebuild.lessonComplete?"ENCOUNTER COMPLETE":"PAUSED",640,110,44,"#eef3df","center",true);
    drawText(playerNextActionPresentation().text,640,174,32,"#eacb88","center",true);
    drawText(`${completedNightOrderActionCount()}/3 CHECKS · PROGRESS SAVED IN THIS RUN`,640,218,28,"#b6dfd1","center",true);
    ["RESUME","SETTINGS","RESTART FROM TEE","RETURN TO MENU"].forEach((label,index)=>{
      const b=pauseButtonGeometry(index),selected=state.pauseIndex===index;ctx.fillStyle=selected?"#3d4023":"#10271b";
      ctx.fillRect(b.x,b.y,b.width,b.height);strokeRect(b.x,b.y,b.width,b.height,selected?"#e7974e":"#547964",2);
      drawText(label,640,b.y+55,34,"#eef3df","center",true);
    });
    drawText(inputCopy("ESC RESUME · ENTER CONFIRM","B RESUME · A CONFIRM","TAP AN ACTION"),640,678,28,"#eacb88","center",true);
  }

  function drawPause() { if(spatialViewEnabled()&&window.RCScene3D?.domHud()){ drawFirstHole();
      const h=state.hole;
      RCQualityUI.pause({title:h.rebuild.lessonComplete?'Encounter complete':'Paused',zone:courseZoneAt(state.player.y).name,
        objective:normalizeDisplayText(currentHoleObjective()),next:normalizeDisplayText(spatialDisplayUnits(playerNextActionPresentation().text)),
        status:`${completedNightOrderActionCount()}/3 checks · ${h.golfBalls} balls · ${normalizeDisplayText(escapeReadiness().text)}`,
        threat:spatialDisplayUnits(`Joe ${{patrol:'patrolling',search:'searching',investigate:'investigating',chase:'chasing'}[h.joe.mode]||h.joe.mode} · ${Math.round(worldDistance(h.joe,state.player))}m · ${h.hasLineOfSight?'Open sightline':'Sightline blocked'}`),
        dossier:{
          checks:NIGHT_ORDER_ACTIONS.map(a=>({id:a.id,done:h.nightOrderActionsCompleted.includes(a.id),beats:h.stationBeatProgress?.[a.id]||0})),
          activeCheckId:NIGHT_ORDER_ACTIONS.find(a=>!h.nightOrderActionsCompleted.includes(a.id))?.id||null,
          keyCollected:Boolean(h.keyCollected),
          drainUnlocked:Boolean(h.drainUnlocked),
          balls:h.golfBalls,
          allChecksDone:completedNightOrderActionCount()>=3
        },
        selected:state.pauseIndex,scale:state.uiScale,
        controls:inputCopy(`↑ / ↓ selects · ${keyboardBindingLabel('interact')} confirms · Esc resumes`,'D-pad selects · A confirms · B / Menu resumes · X comfort · Y journal','Tap an action. Time stays paused.'),
        actions:PAUSE_ITEMS.map((label,index)=>({label,description:PAUSE_DESCRIPTIONS[index]}))});
      RCScene3D.showDomHud();return;
    }
    if(gameplayReadability().compact){drawCompactPause();return;}
    drawFirstHole();
    const pauseAction = objectiveActionHudSummary();
    const worldVeil = ctx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.48, 90, WIDTH * 0.5, HEIGHT * 0.48,
        Math.hypot(WIDTH, HEIGHT) * 0.64);
    worldVeil.addColorStop(0,
      `rgba(0,3,2,${PAUSE_WORLD_VEIL_ALPHA - 0.04})`,
    );
    worldVeil.addColorStop(1,
      `rgba(0,3,2,${PAUSE_WORLD_VEIL_ALPHA + 0.06})`,
    );
    ctx.fillStyle = worldVeil;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const panel = { x: 330, y: 78, width: 620, height: 564 };
    ctx.fillStyle = "rgba(4,14,8,0.97)";
    ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
    strokeRect(panel.x, panel.y, panel.width, panel.height, "#b9662f", 3);
    strokeRect(panel.x + 12, panel.y + 12, panel.width - 24, panel.height - 24, "#3b5134", 1);

    drawText(state.hole.rebuild.lessonComplete?"ENCOUNTER COMPLETE":"ROUND SUSPENDED", WIDTH * 0.5, 135, 34, "#f0e9cc", "center", true);
    drawText(
      `HOLE 1 // ${courseZoneAt(state.player.y).name} // ${Math.round(state.player.y / COURSE_LENGTH * 100)}% COMPLETE`,
      WIDTH * 0.5, 167, 12, "#bc8d56", "center", true);
    drawText(
      `ACTIVE FILE // ${currentHoleObjective()}`,
      WIDTH * 0.5, 195, 12, "#d9c47e", "center", true);
    drawText(
      `NEXT // ${pauseAction.text}`,
      WIDTH * 0.5, 216, fittedTextSize(
        `NEXT // ${pauseAction.text}`,
        11, 520, 9, true), pauseAction.color, "center", true);
    const joeDistance = Math.round(worldDistance(state.hole.joe, state.player));
    const threatColor = state.hole.joe.mode === "chase"
        ? "#e98558"
        : state.hole.joe.mode === "investigate" || state.hole.joe.mode === "search"
          ? "#d6ae65"
          : "#8fb490";
    drawText(
      `JOE ${state.hole.joe.mode.toUpperCase()} // ${joeDistance}m // ${
        state.hole.hasLineOfSight
          ? "OPEN SIGHTLINE"
          : "SIGHTLINE BLOCKED"
      }`,
      WIDTH * 0.5, 237, 11, threatColor, "center", true);

    for (let index = 0; index < PAUSE_ITEMS.length; index += 1) { const y = 264 + index * 68;
      const selected = index === state.pauseIndex;
      ctx.fillStyle = selected
        ? "rgba(118,62,28,0.45)"
        : "rgba(13,28,17,0.72)";
      ctx.fillRect(390, y, 500, 50);
      strokeRect(390, y, 500, 50, selected ? "#e8873e" : "#33482f", selected ? 2 : 1);
      if (selected) { ctx.fillStyle = "#e8873e";
        polygon([[410, y + 17], [421, y + 25], [410, y + 33]]);
      }
      drawText(PAUSE_ITEMS[index], 438, y + 33, 18, selected ? "#ffe0ae" : "#c7d0bb", "left", selected);
    }

    drawText(PAUSE_DESCRIPTIONS[state.pauseIndex], WIDTH * 0.5, 545, 13, "#a9b5a1", "center");
    drawText(inputCopy("↑↓ SELECT  •  ENTER CONFIRM  •  ESC RESUME",
        "D-PAD SELECT  •  A CONFIRM  •  B / START RESUME  •  X COMFORT  •  Y JOURNAL",
        "TAP A MENU ITEM  •  TAP RESUME TO CONTINUE"), WIDTH * 0.5, 598, 13, "#d5c39c", "center");
  }

  function drawCheckbox(x, y, label, checked) { ctx.fillStyle = checked ? "#d96a24" : "#152219";
    ctx.fillRect(x, y, 30, 30);
    strokeRect(x, y, 30, 30, "#80906c", 2);
    if (checked) { drawText("✓", x + 15, y + 24, 24, "#fff1cc", "center", true);
    }
    drawText(label, x + 46, y + 23, 18, "#dce4cd", "left");
  }

  function drawFieldIcon(index, x, y, size, alpha = 1) {
    if (!fieldKitArt.complete || fieldKitArt.naturalWidth === 0) { return;
    }
    const sourceWidth = fieldKitArt.naturalWidth / 3;
    const sourceY = fieldKitArt.naturalHeight * 0.08;
    const sourceHeight = fieldKitArt.naturalHeight * 0.78;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(drawableImage(fieldKitArt), sourceWidth * index, sourceY, sourceWidth, sourceHeight,
      x - size * 0.5, y - size * 0.5, size, size);
    ctx.restore();
  }

  function resetFirstHole(variantOverride = null) { joeVoiceInstance?.stop();
    mouseLook.reset();
    restoreRankedCareer();
    courseBackdropRenderedAt = -Infinity;
    miniMapRenderedAt = -Infinity;
    clearTouchInputs(true);
    const variant = RUN_VARIANTS[0];
    const variantIndex = 0;
    const overtime = false;
    state.portfolioVariantId = variant.id;
    state.overtimeSelected = false;
    const courseEchoRecord = compatibleCourseEchoRecord(variant.id, overtime);
    state.player = { x: 0, y: 0, heading: 0, yaw: 0, pitch: -.10 };
    state.shedReached = false;
    state.status = "South gate locked. Complete the field checks and file an exit.";
    state.hole = { variantIndex, variantId: variant.id, overtime, phase: "find_key", keyCollected: false,
      nightOrderActionsCompleted: [], nightOrderActivation: null, stationFeedback: null, quietLog: null,
      tacticalPayoff: null, lastPayoffBallId: null, reviewLightsOutTimer: 0, reviewRewardChoices: [],
      engagement: freshEngagementState(), rebuild: freshRebuildState(), nightOrderHandoff: null,
      changeRequestCollected: false, appealUsed: false, appealWindowSeen: false,
      appealWindowWasEligible: false, appealDocument: null, appealReviewTimer: 0,
      appealActivationDistance: null, reviewsCleared: [], reviewRewards: 0, filingReduction: 0,
      golfBalls: overtime ? 2 : 4, reviewBallReserve: 0, recoverableBalls: [], nextRecoverableBallId: 1,
      ballsRecovered: 0, noise: 0, joe: { x: variant.joeStart.x, y: variant.joeStart.y, mode: "patrol",
        alert: 0, patrolIndex: variant.joeStart.patrolIndex, patrolPause: variant.joeStart.hold,
        patrolCustomTarget: null, patrolSeed: (Math.random()*4294967296)>>>0, patrolSpeed: 18.5,
        routeObstacle: null, routeSide: 1, steeringAngle: 0, stuckTimer: 0, rerouteCount: 0,
        routePath: [], routeTarget: null, repathTimer: 0, minimumObstacleClearance: 99, lastCutPoint: {
          x: variant.joeStart.x, y: variant.joeStart.y, }, effectLastX: variant.joeStart.x, effectLastY:
          variant.joeStart.y, effectHeading: Math.PI * 0.5, effectSpeed: 0, clippingCarry: 0,
        clippingsEmitted: 0, scrapeCooldown: 0, scrapeBursts: 0, wet: false, sand: false, },
      distraction: null, distractionTimer: 0, suspicionTarget: null, fieldSignalBreakaway: {
        sourceId: null, quietSeconds: 0, quietReady: false, rewardTimer: 0, rewardMessage: "",
        feedbackTimer: 0, lastFeedback: null, attempts: 0, completed: [], lastOutcome: null,
        lastNavigationHandoff: null, }, searchContext: null, noiseHazards: freshNoiseHazardState(),
      activeNoiseHazard: null, noiseHazardsTriggered: 0, noiseHazardsStepped: 0,
      noiseHazardsTriggeredByBall: 0, noiseHazardTutorialSeen: false, sprinklerUsed: false,
      sprinklerSoakTimer: 0, wetTrapCount: 0, wetTrapSeconds: 0, wetTrackCount: 0, sandTrapCount: 0,
      sandTrapSeconds: 0, sandTrackCount: 0, sandSeconds: 0, sandZoneEntries: 0, activeSandZoneId: null,
      footingHazardSeconds: 0, footingHazardEntries: 0, activeFootingHazardId: null,
      footingNavigationOverride: null, footingRecoveryTimer: 0, footingRecoveryZoneId: null,
      footingRecoveryKind: null, drainUnlocked: false, escapeRoute: null, escapeFiling: { active: false,
        sealing: false, route: null, progress: 0, duration: 0, sealProgress: 0,
        sealDuration: ESCAPE_SEAL_DURATION, stage: 0, attempts: 0, cancellations: 0, completed: false,
        capturedDuringFiling: false, lastInterruption: null, joeDistanceAtStart: null, }, crouched: false,
      concealment: 0, lostSightTimer: 0, searchTimer: 0, lastSeenPlayer: null, lineBlockedBy: null,
      hasLineOfSight: false, ballThrowsUsed: 0, ballAim: freshBallAimState(), ballFlight: null,
      ballRoll: null, practiceDrill: freshPracticeDrill(!state.career
            .golfLessonCompleted && !overtime), prompt: "", interactionPromptOwner: null,
      fieldCommitmentPressure: freshFieldCommitmentPressure(), interactionRejection: { targetId: null,
        localStatus: null, message: null, timer: 0, attemptsSuppressed: 0, retreatRadius: 0, },
      message: overtime
        ? "OVERTIME AUDIT — three field checks, two balls, faster Joe, stronger evidence."
        : "South gate locked. Complete three field checks, then secure and file an exit.",
      messageTimer: 4, elapsed: 0, tutorialVisible: true, tutorialPage: 0, quickRematch: false,
      rematchTarget: null, hasMoved: false, cameraMotion: freshCourseCameraMotion(), lookBack:
        freshLookBackState(), panicMomentum: 0, panicTarget: 0, locomotionPhase: 0,
      lastMovementRequestedDistance: 0, lastMovementAppliedDistance: 0, lastMovementDeltaSeconds: 0,
      lastMovementRequestedX: 0, lastMovementRequestedY: 0, lastMovementAppliedX: 0,
      lastMovementAppliedY: 0, moveVector: { x: 0, y: 0 }, moveHintTimer: 0, moveHintDuration:
        MOVEMENT_FEEDBACK_AFTERGLOW_DURATION, moveHintActive: false, controlHintTimer: 12,
      controlHintSource: "onboarding", travelDistance: 0, courseEchoRecord, courseEchoSamples: [
        { t: 0, x: 0, y: 0, d: 0 }], blockedTimer: 0, blockedObstacle: null, blockedDirection: null,
      blockedEscape: null, blockedLandmark: null, blockedWorldX: 0, blockedWorldY: 0, blockedRadius: 0,
      blockedRadiusX: 0, blockedRadiusY: 0, southGateImpactTimer: 0, southGateImpacts: 0,
      blockedContactStartedAt: -Infinity, blockedContactRefreshedAt: -Infinity, blockedTransferFrom: null,
      blockedTransferTimer: 0, blockedCueCooldown: 0, navigationGuide: freshNavigationGuide(),
      previousJoeMode: "patrol", joeBark: null, joeBarkTimer: 0, joeBarkDeferredByCollision: false,
      joeBarkCollisionSettleTimer: 0, joeBarkResumeFadeTimer: 0, joeBarkSerial: 0, joeBarkContext: null,
      joeBarkHistory: [], captureDialogue: null, captureReview: null, lastJoeContact: null,
      stateBanner: "", stateBannerTimer: 0, stateBannerLockTimer: 0, detectionPulse: 0, heartbeatTimer: 0,
      lastStepDistance: 0, lastKnownJoe: null, lastKnownJoeTimer: 0, captions: [], worldEffects: [],
      peakWorldEffects: 0, worldParticles: [], nextWorldParticleId: 1, peakWorldParticles: 0,
      screenParticles: [], peakScreenParticles: 0, groundResponses: [], peakGroundResponses: 0,
      playerStepSerial: 0, turfMarks: [], livingRoadmap: freshLivingRoadmap(), nextTurfMarkId: 1,
      lastPlayerTrackDistance: 0, tracksCreated: 0, tracksDiscovered: 0, trackTutorialShown: false,
      trailWarningTimer: 0, trailDiscoveryCooldown: 0, trailChain: 0, trailChainTimer: 0,
      trailTarget: null, trailApproachTimer: 0, trailBreaks: 0, bestTrailBreak: 0, trailColdTimer: 0,
      cutTraceProgress: 0, cutTraceCandidateId: null, cutTraceMemory: null, cutTraceLocks: 0,
      cutTraceLoggedIds: [], cutTraceCueCooldown: 0, cutTracePresentationTimer: 0, counterRoutes: 0,
      counterRouteQuietTimer: 0, blindsideTransfers: 0, blindsideTransfer: null,
      blindsideTransferCooldown: 0, blindsidePreviousShelter: null, blindsidePreview: null,
      blindsidePreviewRefresh: 0, blindsideTutorialShown: false, nerveHold: freshNerveHold(), cadenceRead:
        freshCadenceRead(), zoneIndex: 0, zoneBannerTimer: 0, zoneVisits: COURSE_ZONES.map(
        (zone, index) =>
          index === 0 ? 1 : 0), blackoutTimer: 0, dreadTimer: 0, tensionDirector: freshTensionDirector(),
      verticalPassPressure: freshVerticalPassPressure(), shelterMemory: freshShelterMemory(),
      mowerAcoustics: freshMowerAcoustics(), horrorDirector: freshHorrorDirector(), predatorTactics:
        freshPredatorTactics(), zoneSetPiece: freshZoneSetPieceState(), composure: freshComposureState(),
      crosswind: freshCrosswind(variantIndex), statusRequest: freshStatusRequest(variant), focus: false,
      environment: null, discoveredY: 0, minimumPlayerClearance: 99, detection: 0, detectionSource: null,
      detectionWarning: false, playerAudible: false, movementHearing: null, visibilityRange: 0,
      hearingRange: 0, attemptRecorded: false, result: null, maxDetection: 0, pursuitSeconds: 0,
      crouchedSeconds: 0, sprintSeconds: 0, chaseCount: 0, chaseBreaks: 0, closeCalls: 0, razorCuts: 0,
      riskPremiumBanked: 0, riskBreakBonuses: [], currentRiskPremium: 150, riskAward: null,
      secondWindTimer: 0, secondWindDuration: 0, secondWindActivations: 0, deliveryChain: 0,
      deliveryPeak: 0, deliveryTimer: 0, deliveryBonus: 0, deliveryEvents: [], deliveryFamilyCounts: {},
      deliveryAward: null, deliveryAwardQueue: [], deliveryAwardOverflowMerges: 0, shotCraftEvents: [],
      shotCraftCounts: { pressure: 0, bank: 0, lieSwitch: 0, }, liveProjectionTimer: 0,
      liveProjection: null, scorePhase: 0, scoreStepIndex: -1, scoreBeatPulse: 0, scoreNotesPlayed: 0,
      closestJoeDistance: Infinity, chaseClosestDistance: Infinity, };
    syncLiveProjection(calculateRunResult("shed"), false);
  }

  function playerIsMoving() { if (state.hole?.ballAim?.active) { return false;
    }
    const input = movementInput();
    return Math.hypot(input.x, input.y) > 0.12 && !filingEntryInputHeld(input);
  }

  // Committing an exit consumes the approach input already held. A deliberate
  // direction change, or a fresh movement after release, still cancels filing.
  function filingEntryInputHeld(input) { const filing = state.hole?.escapeFiling;
    const entry = filing?.entryMovement;
    if (!filing?.active || !entry) return false;
    const length = Math.hypot(input.x, input.y);
    if (length <= 0.12) return false;
    return (input.x * entry.x + input.y * entry.y) / length > 0.96;
  }

  function movementInput() {
    if(state.mode==='first_hole'&&state.hole.mapOpen&&spatialViewEnabled()&&window.RCScene3D?.domHud())return {x:0,y:0};
    const keyboardX = (keyboardBindingDown("move_right") || state.keys.has("ArrowRight")
          ? 1
          : 0
      ) -
      (keyboardBindingDown("move_left") || state.keys.has("ArrowLeft")
          ? 1
          : 0
      );
    const keyboardY = (keyboardBindingDown("move_up") || state.keys.has("ArrowUp")
          ? 1
          : 0
      ) -
      (keyboardBindingDown("move_down") || state.keys.has("ArrowDown")
          ? 1
          : 0
      );
    return { x: clamp(keyboardX + state.gamepad.inputX + state.touch.moveX + (
            state.hole?.ballAim?.active && state.hole.ballAim.source === "touch"
              ? state.touch.aimSteer
              : 0
          ), -1, 1), y: clamp(keyboardY + state.gamepad.inputY + state.touch.moveY, -1, 1), };
  }

  function crouchHeld() { return (
      state.hole.rebuild.forcedCrouch || state.hole.rebuild.toggleCrouch || keyboardBindingDown("crouch") ||
      state.gamepad.crouch || state.touch.crouchPointerId !== null
    );
  }

  function sprintHeld() { const defaultRightShiftAlias = keyboardBindingCode("sprint") === "ShiftLeft" &&
      state.keys.has("ShiftRight");
    return (state.hole.rebuild.toggleSprint || keyboardBindingDown("sprint") || defaultRightShiftAlias ||
      state.gamepad.sprint || touchRun.active
    );
  }

  function focusHeld() { return (keyboardBindingDown("focus") || state.gamepad.focus ||
      state.touch.focusPointerId !== null
    );
  }

  function lookBackHeld() { return (keyboardBindingDown("look_back") || state.gamepad.lookBack ||
      state.touch.lookBackPointerId !== null
    );
  }

  function lookBackState() { if (!state.hole.lookBack) { state.hole.lookBack = freshLookBackState();
    }
    return state.hole.lookBack;
  }

  function cameraYaw() { return state.freeLook ? state.player.yaw || 0 : 0;
  }

  function turnCamera(delta, scaled = false) {
    if (!state.freeLook || !Number.isFinite(delta) || delta === 0) return;
    if(!scaled)delta *= state.lookSensitivity * spatialFovLookScale() * (state.invertLook ? -1 : 1);
    if (state.mode !== "first_hole" || state.hole.tutorialVisible ||
        state.hole.escapeFiling.sealing || lookBackHeld()) return;
    syncLessonInputDevice();
    state.player.yaw = Math.atan2(Math.sin(cameraYaw() + delta), Math.cos(cameraYaw() + delta));
    state.hole.lookPracticeRadians = (state.hole.lookPracticeRadians || 0) + Math.abs(delta);
    // Small turns use the existing scenery refresh budget; large jumps refresh
    // immediately. The map's facing arrow is drawn live over its cached terrain.
    if (Math.abs(delta) > 0.18) { courseBackdropRenderedAt = -Infinity;
      miniMapRenderedAt = -Infinity;
    }
  }

  // Course x coordinates are authored at 0.72 physical meters per unit.
  function cameraRelativePoint(target, angle = cameraYaw()) {
    return RCFoundation.relativePoint(state.player,target,angle);
  }

  function cameraRelativeMovement(input) { return RCFoundation.moveVector(input,cameraYaw());
  }

  function clearanceInstruction(target) { const relative = cameraRelativePoint(target);
    if (Math.abs(relative.x * 0.72) > Math.abs(relative.y)) {
      return relative.x < 0 ? "CLEAR LEFT" : "CLEAR RIGHT";
    }
    return relative.y < 0 ? "STEP BACK" : "CLEAR AHEAD";
  }

  function requestMouseLook() { if (!state.freeLook || document.pointerLockElement === canvas) return;
    try { const request = canvas.requestPointerLock?.();
      request?.catch(() => setHoleMessage("MOUSE LOOK UNAVAILABLE // DRAG TO LOOK", 3));
    } catch { setHoleMessage("DRAG TO LOOK", 3);
    }
  }

  function updateLookBack(dt, lateralInput) { const glance = lookBackState();
    const held = lookBackHeld() && !state.hole.tutorialVisible && !state.hole.ballAim.active &&
      !state.hole.escapeFiling.sealing;
    if (held && !glance.previousHeld) { glance.direction = Math.abs(lateralInput) > 0.2
          ? Math.sign(lateralInput)
          : -glance.direction;
      glance.glances += 1;
      maybeStageRearSighting();
      playNoiseBurst(0.07, 0.012, 920, "bandpass", glance.direction * 0.28);
    }
    glance.held = held;
    glance.target = held ? 1 : 0;
    glance.previousHeld = held;
    const response = held
      ? LOOK_BACK_TURN_IN_RESPONSE
      : LOOK_BACK_TURN_OUT_RESPONSE;
    glance.amount = lerp(glance.amount, glance.target, 1 - Math.exp(-dt * response));
    if (!held && glance.amount < 0.002) { glance.amount = 0;
    }
    const dread = state.hole.dread;
    if (held && glance.amount > .85 && !dread?.glimpseChecked) { nightOrderDread().glimpseChecked = true; maybeStageRearGlimpse(); }
    if (!held && dread) { dread.glimpseChecked = false;
      // Turn back and it is gone.
      const shown = state.hole.horrorDirector?.manifestation;
      if (shown?.rear) shown.seconds = Math.min(shown.seconds, .12);
    }
  }

  function lookBackView() { const glance = lookBackState();
    const amount = smoothstep(clamp(glance.amount, 0, 1));
    const angle = cameraYaw() + amount * Math.PI * glance.direction;
    return { amount, angle, sine: Math.sin(angle), cosine: Math.cos(angle), rear: amount >= 0.82,
      worldRearAmount: (1 - Math.cos(angle)) / 2, transitioning: amount > 0.02 && amount < 0.98, };
  }

  function clearTouchInputs(cancelAim = false) { touchRun.reset();
    state.touch.lookPointerId = null;
    state.touch.lookLastX = 0;
    if (cancelAim && state.hole?.ballAim?.active && state.hole.ballAim.source === "touch"
    ) { cancelGolfBallAim(false);
    }
    state.touch.movePointerId = null;
    state.touch.moveX = 0;
    state.touch.moveY = 0;
    state.touch.aimPointerId = null;
    state.touch.aimStartX = 0;
    state.touch.aimSteer = 0;
    state.touch.sprintPointerId = null;
    state.touch.crouchPointerId = null;
    state.touch.focusPointerId = null;
    state.touch.lookBackPointerId = null;
    state.touch.interactPointerId = null;
  }

  function courseZoneAt(y) { for (let index = 0; index < COURSE_ZONES.length; index += 1) {
      if (y >= COURSE_ZONES[index].start && y < COURSE_ZONES[index].end) { return COURSE_ZONES[index];
      }
    }
    return COURSE_ZONES[COURSE_ZONES.length - 1];
  }

  function playerInRough(point = state.player) {
    return Math.abs(point.x) > courseZoneAt(point.y).fairwayHalfWidth;
  }

  function addTurfMark(kind, x, y, options = {}) { const hole = state.hole;
    if (!hole || !hole.turfMarks) { return null;
    }
    const mark = { id: hole.nextTurfMarkId, kind, x, y, age: 0, duration: options.duration ?? null,
      heading: options.heading ?? 0, strength: options.strength ?? 1,
      radius: options.radius ?? (kind === "mowed" ? 7.2 : 4.2), length: options.length ?? null, laneWidth:
        options.laneWidth ?? null, laneId: options.laneId ?? null, discovered: false,
      wet: Boolean(options.wet), sand: Boolean(options.sand), };
    hole.nextTurfMarkId += 1;
    hole.turfMarks.push(mark);
    const kindLimit = kind === "mowed"
        ? MAX_MOWED_MARKS
        : kind === "track"
          ? MAX_PLAYER_TRACKS
          : 12;
    const matching = hole.turfMarks.filter((candidate) => candidate.kind === kind);
    if (matching.length > kindLimit) { const removeCount = matching.length - kindLimit;
      const removedIds = new Set(matching
          .slice(0, removeCount)
          .map((candidate) => candidate.id));
      hole.turfMarks = hole.turfMarks.filter((candidate) => !removedIds.has(candidate.id));
    }
    return mark;
  }

  function pointInsideMowedMark(point, mark) { const deltaX = point.x - mark.x;
    const deltaY = point.y - mark.y;
    const headingX = Math.cos(mark.heading);
    const headingY = Math.sin(mark.heading);
    const along = Math.abs(deltaX * headingX + deltaY * headingY);
    const across = Math.abs(-deltaX * headingY + deltaY * headingX);
    const halfLength = (mark.length || MOWED_MARK_SPACING + 1.4) * 0.5 + 0.7;
    const halfWidth = (mark.laneWidth || 4.4) * 0.5 + 0.6;
    return (Math.pow(along / halfLength, 2) + Math.pow(across / halfWidth, 2) <= 1
    );
  }

  function turfStateAt(point) { const marks = state.hole?.turfMarks || [];
    let nearestMowed = null;
    let nearestTrack = null;
    let recentJoeCut = null;
    let mowedDistance = Infinity;
    let trackDistance = Infinity;
    let recentJoeCutDistance = Infinity;
    let recentJoeCutScore = Infinity;
    let onMowed = false;
    for (let index = 0; index < marks.length; index += 1) { const mark = marks[index];
      const distance = worldDistance(point, mark);
      if (mark.kind === "mowed" && distance < mowedDistance
      ) { nearestMowed = mark;
        mowedDistance = distance;
      }
      if (mark.kind === "mowed" && pointInsideMowedMark(point, mark)
      ) { onMowed = true;
      }
      if (mark.kind === "mowed" && mark.age <= JOE_CUT_CLUE_MAX_AGE && distance <=
          JOE_CUT_CLUE_MAX_DISTANCE
      ) { const clueScore = distance + mark.age * 2.2;
        if (clueScore <
          recentJoeCutScore
        ) { recentJoeCut = mark;
          recentJoeCutDistance = distance;
          recentJoeCutScore = clueScore;
        }
      }
      if (mark.kind === "track" && distance < trackDistance
      ) { nearestTrack = mark;
        trackDistance = distance;
      }
    }
    return { mowed: onMowed, nearestMowed, nearestMowedDistance: nearestMowed ? mowedDistance : null,
      nearestTrack, nearestTrackDistance: nearestTrack ? trackDistance : null, recentJoeCut,
      recentJoeCutDistance: recentJoeCut
          ? recentJoeCutDistance
          : null, };
  }

  function joeCutFreshness(mark) { if (!mark) { return "none";
    }
    if (mark.age < 7) { return "fresh";
    }
    if (mark.age < 17) { return "warm";
    }
    return "fading";
  }

  function updateCutTrace(dt, environment) { const hole = state.hole;
    hole.cutTraceCueCooldown = Math.max(0, hole.cutTraceCueCooldown -
          dt);
    if (!hole.focus) { hole.cutTracePresentationTimer = Math.max(0, hole.cutTracePresentationTimer -
            dt);
    }
    if (hole.cutTraceMemory && !hole.focus
    ) { const memory = hole.cutTraceMemory;
      const displacementX = state.player.x -
        memory.playerX;
      const displacementY = state.player.y -
        memory.playerY;
      const displacement = Math.hypot(displacementX, displacementY);
      const counterX = -Math.cos(memory.heading);
      const counterY = -Math.sin(memory.heading);
      const counterDistance = displacementX * counterX + displacementY * counterY;
      memory.counterDistance = Math.max(0, counterDistance);
      memory.counterAlignment = displacement > 0.01
          ? counterDistance /
            displacement
          : 0;
      if (!memory.resolved && memory.counterDistance >= COUNTER_ROUTE_DISTANCE &&
        memory.counterAlignment >= COUNTER_ROUTE_ALIGNMENT && hole.joe.mode !== "chase" &&
        !hole.escapeFiling.active
      ) { memory.resolved = true;
        memory.timer = Math.min(memory.timer, 0.7);
        hole.counterRoutes += 1;
        hole.counterRouteQuietTimer = COUNTER_ROUTE_QUIET_SECONDS;
        hole.joe.alert = Math.max(0, hole.joe.alert -
              0.08);
        awardDeliveryBeat("COUNTER-ROUTE", COUNTER_ROUTE_BONUS);
        hole.stateBanner =
          `COUNTER-ROUTE // QUIET LANE ${COUNTER_ROUTE_QUIET_SECONDS.toFixed(1)}s`;
        hole.stateBannerTimer = 2.45;
        hole.stateBannerLockTimer = 2.45;
        setHoleMessage(
          `COUNTER-ROUTE — you cut behind Joe. Quiet steps for ${COUNTER_ROUTE_QUIET_SECONDS.toFixed(1)} seconds.`,
          3);
        addWorldEffect("counter_route", state.player.x, state.player.y, 1.9);
        triggerJoeBark(hole.joe.mode, "counter_route");
        playUiTone(392, 0.09, 0.024);
        playUiTone(294, 0.16, 0.02);
      }
      hole.cutTraceMemory.timer = Math.max(0, hole.cutTraceMemory.timer -
            dt);
      if (hole.cutTraceMemory.timer <= 0
      ) { hole.cutTraceMemory = null;
      }
    }
    if (!hole.cutTraceMemory && (hole.cadenceRead?.armed || hole.cadenceRead?.active
      )
    ) { hole.cutTraceCandidateId = null;
      hole.cutTraceProgress = 0;
      return;
    }
    const cut = environment.recentJoeCut;
    if (!hole.focus || !cut) { hole.cutTraceCandidateId = null;
      hole.cutTraceProgress = 0;
      return;
    }
    if (hole.cutTraceLoggedIds.includes(cut.id)
    ) { hole.cutTraceCandidateId = cut.id;
      hole.cutTraceProgress = CUT_TRACE_SCAN_SECONDS;
      return;
    }
    if (hole.cutTraceCandidateId !== cut.id
    ) { hole.cutTraceCandidateId = cut.id;
      hole.cutTraceProgress = 0;
    }
    hole.cutTraceProgress = Math.min(CUT_TRACE_SCAN_SECONDS, hole.cutTraceProgress + dt);
    if (hole.cutTraceProgress <
      CUT_TRACE_SCAN_SECONDS
    ) { return;
    }
    hole.cutTraceLoggedIds.push(cut.id);
    if (hole.cutTraceLoggedIds.length >
      MAX_LOGGED_CUT_TRACES
    ) { hole.cutTraceLoggedIds.splice(0, hole.cutTraceLoggedIds.length -
          MAX_LOGGED_CUT_TRACES);
    }
    hole.cutTraceMemory = { markId: cut.id, x: cut.x, y: cut.y, heading: cut.heading, age: cut.age,
      freshness: joeCutFreshness(cut), timer: CUT_TRACE_MEMORY_SECONDS, duration:
        CUT_TRACE_MEMORY_SECONDS, playerX: state.player.x, playerY: state.player.y, counterDistance: 0,
      counterAlignment: 0, resolved: false, };
    hole.cutTraceLocks += 1;
    hole.cutTracePresentationTimer = CUT_TRACE_HANDOFF_SECONDS;
    if (hole.cutTraceCueCooldown <= 0
    ) { hole.cutTraceCueCooldown = 2.6;
      hole.stateBanner =
        `CUT TRACE LOGGED // ${CUT_TRACE_MEMORY_SECONDS}s MEMORY`;
      hole.stateBannerTimer = 2.3;
      hole.stateBannerLockTimer = 2.3;
      setHoleMessage(inputCopy(
          `CUT TRACE LOGGED — release ${keyboardBindingLabel("focus")} and move against Joe's arrow for a quiet lane.`,
          "CUT TRACE LOGGED — release LT and move against Joe's arrow for a quiet lane.",
          "CUT TRACE LOGGED — release Listen and move against Joe's arrow for a quiet lane."), 3.2);
      addWorldEffect("cut_trace", cut.x, cut.y, 1.8);
      triggerJoeBark(hole.joe.mode, "cut_trace");
      playUiTone(348, 0.1, 0.024);
      playUiTone(522, 0.14, 0.02);
    }
  }


  function worldToScreen(x,y) { const view=lookBackView(),relative=cameraRelativePoint({x,y},view.angle);
    return {...RCFoundation.project(relative,COURSE_CAMERA,WIDTH,courseCameraMotion().offsetX),viewAngle:view.angle,rearView:view.rear};
  }

  function obstacleAtPosition(x, y, radius = PLAYER_COLLISION_RADIUS) {
    const obstacles=state.hole?.rebuild?.lab === "calibration" ? CALIBRATION_OBSTACLES : COURSE_OBSTACLES;
    for (let index = 0; index < obstacles.length; index += 1) { const obstacle = obstacles[index];
      if (!obstacle.blocks) { continue;
      }
      if (obstacleNormalizedDistance({ x, y }, obstacle, radius) < 1
      ) { return obstacle;
      }
    }
    return null;
  }

  /**
   * Audits the authored center lane from the release intake to the shed's
   * interaction apron using the same inflated ellipses as player collision.
   */
  function shedApproachReadabilityState() { const samples = [];
    const blockingIds = new Set();
    let minimumClearance = Infinity;
    for (let routeIndex = 0;
      routeIndex <
      SHED_APPROACH_ROUTE.length - 1;
      routeIndex += 1
    ) { const start = SHED_APPROACH_ROUTE[routeIndex];
      const end = SHED_APPROACH_ROUTE[routeIndex + 1
        ];
      const sampleCount = Math.max(1, Math.ceil(worldDistance(start, end) / 2));
      for (let sampleIndex = 0;
        sampleIndex <= sampleCount;
        sampleIndex += 1
      ) { if (routeIndex > 0 && sampleIndex === 0
        ) { continue;
        }
        const amount = sampleIndex / sampleCount;
        const point = { x: lerp(start.x, end.x, amount), y: lerp(start.y, end.y, amount), };
        const blocker = obstacleAtPosition(point.x, point.y);
        if (blocker) { blockingIds.add(blocker.id);
        }
        minimumClearance = Math.min(minimumClearance, nearestObstacleClearance(point,
          ) - PLAYER_COLLISION_RADIUS);
        samples.push({ x: Number(point.x.toFixed(2)), y: Number(point.y.toFixed(2)), blockerId:
            blocker?.id || null, });
      }
    }
    const finalPoint = SHED_APPROACH_ROUTE[SHED_APPROACH_ROUTE.length - 1
      ];
    return { clear: blockingIds.size === 0, blockingIds: [...blockingIds], minimumClearanceMeters: Number(
          minimumClearance.toFixed(2)), interactionReachable: worldDistance(finalPoint, SHED_EXIT,
        ) < SHED_EXIT.radius, interactionDistanceMeters: Number(worldDistance(finalPoint, SHED_EXIT,
          ).toFixed(2)), interactionRadiusMeters: SHED_EXIT.radius, sampledPoints: samples.length, route:
        SHED_APPROACH_ROUTE.map((point) => ({ ...point })), presentation:
        "open_release_forecourt_into_shed_apron", };
  }

  function projectedGroundRadius(target, radius) { const point = worldToScreen(target.x, target.y);
    const nearPoint = worldToScreen(target.x, target.y - radius);
    const farPoint = worldToScreen(target.x, target.y + radius);
    return { point, radiusX: clamp(radius * COURSE_CAMERA.worldUnitMeters * point.pixelsPerMeter, 5,
        WIDTH * 0.2), radiusY: clamp(Math.abs(nearPoint.y - farPoint.y) * 0.5, 2.5, HEIGHT * 0.13), };
  }

  function projectedObstacleFootprint(obstacle, padding = 0) { const axes = obstacleFootprintAxes(
        obstacle, padding);
    const point = worldToScreen(obstacle.x, obstacle.y);
    const leftPoint = worldToScreen(obstacle.x -
        axes.x / 0.72, obstacle.y);
    const rightPoint = worldToScreen(obstacle.x + axes.x / 0.72, obstacle.y);
    const nearPoint = worldToScreen(obstacle.x, obstacle.y - axes.y);
    const farPoint = worldToScreen(obstacle.x, obstacle.y + axes.y);
    return { point, radiusX: clamp(Math.abs(rightPoint.x -
            leftPoint.x) * 0.5, 4, WIDTH * 0.28), radiusY: clamp(Math.abs(nearPoint.y -
            farPoint.y) * 0.5, 2, HEIGHT * 0.13), };
  }

  function collisionEscapeDirection(obstacle) { if (obstacle.id === "east-course-edge") {
      return "MOVE LEFT BACK IN";
    }
    if (obstacle.id === "west-course-edge") { return "MOVE RIGHT BACK IN";
    }
    if (obstacle.id === "north-course-edge") { return "MOVE BACK DOWN COURSE";
    }
    if (obstacle.id === "south-course-edge") { return "MOVE FORWARD ONTO COURSE";
    }
    const awayX = state.player.x - obstacle.x;
    const awayY = state.player.y - obstacle.y;
    const currentDistance = obstacleNormalizedDistance(state.player, obstacle, PLAYER_COLLISION_RADIUS);
    const escapeProbeIsViable = (deltaX, deltaY) => { const probe = { x: clamp(state.player.x + deltaX,
          -COURSE_MAX_X, COURSE_MAX_X), y: clamp(state.player.y + deltaY, COURSE_MIN_Y, COURSE_LENGTH), };
      const blocker = obstacleAtPosition(probe.x, probe.y);
      if (!blocker) { return true;
      }
      return (blocker.id === obstacle.id && obstacleNormalizedDistance(probe, obstacle,
          PLAYER_COLLISION_RADIUS) >
          currentDistance + 0.001
      );
    };
    const leftClear = escapeProbeIsViable(-5, 0);
    const rightClear = escapeProbeIsViable(5, 0);
    if (Math.abs(awayX) > 0.35
    ) { if (awayX < 0 && leftClear) { return "MOVE LEFT TO CLEAR";
      }
      if (awayX > 0 && rightClear) { return "MOVE RIGHT TO CLEAR";
      }
    }
    if (leftClear && !rightClear) { return "MOVE LEFT AROUND";
    }
    if (rightClear && !leftClear) { return "MOVE RIGHT AROUND";
    }
    if (leftClear && rightClear) { const routeDirection = state.hole.navigationGuide
          ?.direction;
      if (routeDirection === "BEAR LEFT"
      ) { return "MOVE LEFT AROUND";
      }
      if (routeDirection === "BEAR RIGHT"
      ) { return "MOVE RIGHT AROUND";
      }
    }
    if (awayY > 0 && escapeProbeIsViable(0, 5)
    ) { return "MOVE FORWARD TO CLEAR";
    }
    if (awayY <= 0 && escapeProbeIsViable(0, -5)
    ) { return "MOVE BACK TO CLEAR";
    }
    return "MOVE LEFT OR RIGHT AROUND";
  }

  function visibleObstacleState() { const visible = [];
    for (let index = 0; index < COURSE_OBSTACLES.length; index += 1) {
      const obstacle = COURSE_OBSTACLES[index];
      const point = worldToScreen(obstacle.x, obstacle.y);
      if (point.visible && point.x > -120 && point.x < WIDTH + 120) { const dedicatedArt =
          dedicatedObstacleImage(obstacle.asset);
        const cell = obstacle.draw === false
            ? null
            : courseObstacleCell(obstacle, dedicatedArt);
        const visualMetrics = cell
            ? courseObstacleVisualMetrics(obstacle, point, cell, dedicatedArt)
            : null;
        visible.push({ id: obstacle.id, landmark: obstacle.landmark, x: obstacle.x, y: obstacle.y,
          radius: obstacle.radius, footprint: { shape: "ellipse", radiusX: obstacleFootprintAxes(
                obstacle).x, radiusY: obstacleFootprintAxes(obstacle).y, }, blocks: obstacle.blocks,
          distance: Math.round(worldDistance(obstacle, state.player)), clearance: Number(
            obstacleClearance(state.player, obstacle, PLAYER_COLLISION_RADIUS).toFixed(2)),
          forwardDistance: Math.round(point.forwardDistance),
          projectedScale: Number(point.scale.toFixed(2)),
          pixelsPerMeter: Math.round(point.pixelsPerMeter), screenX: Math.round(point.x),
          screenY: Math.round(point.y), twoWayCover: { blocksJoeSight: obstacle.sight === true,
            blocksPlayerView: visualMetrics
                ?.blocksPlayerView === true, visualHeightMeters: visualMetrics
                ? Number(visualMetrics
                      .visualHeightMeters
                      .toFixed(2))
                : null, minimumSightCoverHeightMeters: obstacle.sight
                ? SIGHT_COVER_MIN_HEIGHT_METERS
                : null, visualWidthPixels: visualMetrics
                ? Math.round(visualMetrics
                      .drawWidth)
                : null, visualHeightPixels: visualMetrics
                ? Math.round(visualMetrics
                      .drawHeight)
                : null, parentStructureArt: obstacle.draw === false, tunnelWing: obstacle.tunnelWing ??
              null, sourcePixelsPerScreenPixel: visualMetrics
                ? Number((visualMetrics
                      .visualSourceWidth /
                      visualMetrics
                        .drawWidth)
                      .toFixed(2))
                : null, visualSource: obstacle.tunnelWing
                ? obstacle.draw === false
                  ? "parent_dedicated_hedge_tunnel_art"
                  : "density_matched_expanded_hedge_composite"
                : dedicatedArt
                  ? "dedicated_obstacle_art"
                  : "course_obstacle_atlas", contract: obstacle.sight
                ? "same_authored_cover_blocks_joe_and_nearby_player_view"
                : "collision_only_or_non_cover_prop", }, });
      }
    }
    visible.sort((a, b) => a.distance - b.distance);
    return visible.slice(0, 6);
  }

  function customGameObjectArtAudit() { const drawableObstacles = COURSE_OBSTACLES.filter((obstacle) =>
          obstacle.draw !== false);
    const missingObstacleIds = [];
    for (let index = 0;
      index < drawableObstacles.length;
      index += 1
    ) { const obstacle = drawableObstacles[index];
      const dedicatedArt = dedicatedObstacleImage(obstacle.asset);
      const cell = courseObstacleCell(obstacle, dedicatedArt);
      if (!cell) { missingObstacleIds.push(obstacle.id);
      }
    }
    const footingHazardKinds = [...new Set(FOOTING_HAZARD_ZONES.map((zone) => zone.kind))];
    const missingFootingHazardKinds = footingHazardKinds.filter((kind) =>
          !FOOTING_HAZARD_ART_CELL_BY_KIND.has(kind));
    const generatedObjectFamilies = [{ id: "interactable_props", mapped: INTERACTABLE_PROP_CELLS.length,
        required: 4, }, { id: "course_mechanics", mapped: COURSE_MECHANIC_CELLS.length, required: 4, }, {
        id: "night_order_objectives", mapped: NIGHT_ORDER_OBJECTIVE_CELLS.length,
        required: NIGHT_ORDER_ACTIONS.length, }, { id: "south_service_gate", mapped: 1, required: 1, }, {
        id: "course_clutter_and_noise_hazards", mapped: COURSE_CLUTTER_CELLS.length,
        required: Object.keys(NOISE_HAZARD_TYPES).length, }, { id: "ornamental_verge",
        mapped: COURSE_VERGE_CELLS.length, required: 6, }, { id: "path_lanterns",
        mapped: PATH_LANTERN_CELLS.length, required: 4, }, { id: "course_signs",
        mapped: SIGNAGE_ATLAS_CELLS.length, required: 4, }, { id: "bunkers",
        mapped: BUNKER_ATLAS_SOURCES.length, required: BUNKER_SAND_ZONES.length, }, { id: "turf_evidence",
        mapped: TURF_EVIDENCE_CELLS.length, required: 8, }, { id: "boundary_hardware",
        mapped: COURSE_BOUNDARY_KIT_CELLS.length, required: 2, }, { id: "wet_turf_hardware",
        mapped: WET_TURF_ART_CELLS.length, required: 2, }, { id: "moving_golf_ball",
        mapped: MOVING_GOLF_BALL_ART_CELLS.length, required: 3, }, { id: "course_echo_entity",
        mapped: COURSE_ECHO_ART_CELLS.length, required: 2, }];
    const missingObjectArtFamilies = generatedObjectFamilies
        .filter((family) =>
            family.mapped <
            family.required)
        .map((family) => family.id);
    const missingCustomArtIds = [...missingObstacleIds, ...missingFootingHazardKinds.map((kind) =>
          `footing_hazard:${kind}`,
      ), ...missingObjectArtFamilies.map((family) =>
          `object_family:${family}`,
      )];
    const sourceFiles = ["rough-cut-course-obstacle-kit-v1.png", "rough-cut-expanded-course-kit-v1.png",
      "rough-cut-hedge-tunnel-v1.png", "rough-cut-maintenance-shed-v2.png", "rough-cut-hedge-hide-v2.png",
      "rough-cut-stone-cover-v2.png", "rough-cut-service-cart-v2.png", "rough-cut-dead-green-kit-v1.png",
      "rough-cut-interactable-props-v1.png", "rough-cut-course-mechanics-atlas-v1.png",
      "rough-cut-night-order-objectives-v1.png", "rough-cut-south-service-gate-v1.png",
      "rough-cut-course-clutter-v1.png", "rough-cut-verge-atlas-v1.png",
      "rough-cut-path-lantern-atlas-v1.png", "rough-cut-signage-atlas-v1.png",
      "rough-cut-bunker-atlas-v2.png", "rough-cut-turf-evidence-atlas-v1.png",
      "rough-cut-course-boundary-kit-v1.png", "rough-cut-footing-hazards-v1.png",
      "rough-cut-wet-turf-atlas-v1.png", "rough-cut-moving-golf-ball-atlas-v1.png",
      "rough-cut-course-echo-atlas-v1.png"];
    return { scope: "world_objects_interactables_cover_hazards_landmarks_and_course_hardware", status:
        missingCustomArtIds.length === 0
          ? "complete"
          : "incomplete", drawableCourseObstacles: drawableObstacles.length, mappedCourseObstacles:
        drawableObstacles.length -
        missingObstacleIds.length, missingCustomArtIds: missingCustomArtIds, footingHazardKinds:
        footingHazardKinds.length, mappedFootingHazardKinds: footingHazardKinds.length -
        missingFootingHazardKinds.length, missingFootingHazardKinds, generatedObjectFamilies,
      mappedObjectFamilies: generatedObjectFamilies.length -
        missingObjectArtFamilies.length, requiredObjectFamilies: generatedObjectFamilies.length,
      missingObjectArtFamilies, generatedVariantCounts: { obstacleAtlas: COURSE_OBSTACLE_CELLS.length,
        expandedObstacleAtlas: EXPANDED_OBSTACLE_CELLS.length, interactableProps:
          INTERACTABLE_PROP_CELLS.length, courseMechanics: COURSE_MECHANIC_CELLS.length,
        nightOrderObjectives: NIGHT_ORDER_OBJECTIVE_CELLS.length, southServiceGate: 1, courseClutter:
          COURSE_CLUTTER_CELLS.length, ornamentalVerge: COURSE_VERGE_CELLS.length, pathLanterns:
          PATH_LANTERN_CELLS.length, courseSigns: SIGNAGE_ATLAS_CELLS.length, bunkers:
          BUNKER_ATLAS_SOURCES.length, turfEvidence: TURF_EVIDENCE_CELLS.length, boundaryHardware:
          COURSE_BOUNDARY_KIT_CELLS.length, footingHazards: FOOTING_HAZARD_ART_CELLS.length, wetTurf:
          WET_TURF_ART_CELLS.length, movingGolfBall: MOVING_GOLF_BALL_ART_CELLS.length, courseEcho:
          COURSE_ECHO_ART_CELLS.length, }, sourceFiles, intentionalRuntimeLayers: [
        "collision_and_interaction_footprints", "navigation_and_accessibility_copy",
        "rope_connectors_between_generated_stakes", "fog_light_and_particle_effects",
        "authoritative_terrain_zone_masks_beneath_generated_material_art"], };
  }

  function interactableWorldState() { const key = activeKeyPoint();
    const sprinkler = activeSprinklerPoint();
    const changeRequest = activeChangeRequest();
    const reviews = activeSprintReviews();
    const definitions = [{ id: "shed-key", label: "SHED KEY", target: key, available:
          !state.hole.keyCollected, worldImage: "imagegen-grounded-key", }, { id: "sprinkler",
        label: "DRAIN VALVE", target: sprinkler, available: !state.hole.sprinklerUsed, worldImage:
          "imagegen-grounded-valve", }, { id: changeRequest.id, label: changeRequest.code,
        target: changeRequest, available: !state.hole
            .changeRequestCollected && !state.hole.appealUsed, worldImage:
          "imagegen-change-request-clipboard", }, { id: "maintenance-shed", label: "MAINTENANCE SHED",
        target: SHED_EXIT, available: true, worldImage: "course-landmark", }, { id: "drain-exit",
        label: "DRAIN EXIT", target: DRAIN_EXIT, available: true, worldImage: "drain-culvert", }];
    for (let index = 0;
      index < NIGHT_ORDER_ACTIONS.length;
      index += 1
    ) { const action = NIGHT_ORDER_ACTIONS[index];
      definitions.push({ id: action.id, label: action.shortLabel, target: action, available:
          !nightOrderActionCompleted(action), worldImage: "generated-course-mechanic-fixture", });
    }
    for (let index = 0;
      index < reviews.length;
      index += 1
    ) { const review = reviews[index];
      definitions.push({ id: review.id, label: review.code, target: review, available:
          !sprintReviewCleared(review), worldImage: "generated-sprint-review-signage", });
    }
    return definitions.map((definition) => { const point = worldToScreen(definition.target.x,
            definition.target.y);
        const distance = worldDistance(state.player, definition.target);
        const inReach = definition.available && distance <
            definition.target.radius;
        const interactablePresentation = worldInteractablePresentation(point);
        const supportsCenteredPresentation = definition.id === "shed-key" ||
          definition.id === "sprinkler";
        const usesEdgeMarker = supportsCenteredPresentation
            ? interactablePresentation
                .mode === "edge"
            : interactablePresentation
                .centerSafetyClearance <= 0;
        const usesWorldMarkerPanel = !supportsCenteredPresentation || usesEdgeMarker;
        const approachReadiness = interactionApproachReadiness(definition.target, distance);
        const markerPresentation = usesWorldMarkerPanel
            ? worldMarkerPanelPresentation(point, definition.target.radius, definition.id, inReach,
                approachReadiness)
            : null;
        const markerLabelPresentation = markerPresentation
            ? worldMarkerLabelPresentation(definition.label, markerPresentation, definition.target.radius,
                distance)
            : null;
        const guidancePresentation = worldMarkerGuidancePresentation(definition.id, inReach);
        return { id: definition.id, label: definition.label, available: definition.available,
          x: definition.target.x, y: definition.target.y, distance: Number(distance.toFixed(2)),
          interactionRadius: definition.target.radius, inReach, approachReadiness: Number(
            approachReadiness.toFixed(2)), approachBand: inReach
            ? "ready"
            : approachReadiness >= 0.78
              ? "near"
              : approachReadiness > 0
                ? "approaching"
                : "far", reachPresentation: inReach
            ? worldMarkerReachPresentation(definition.id)
            : null, visible: definition.available && point.visible && point.x > -180 &&
            point.x < WIDTH + 180, screenX: Math.round(point.x), screenY: Math.round(point.y),
          usesEdgeMarker, presentationMode: supportsCenteredPresentation
              ? interactablePresentation.mode
              : "world_marker", presentationBlend: supportsCenteredPresentation
              ? { centeredPanelAlpha: Number(interactablePresentation
                      .centeredPanelAlpha.toFixed(2)), morphPanelAlpha: Number(interactablePresentation
                      .morphPanelAlpha.toFixed(2)), edgeMarkerAlpha: Number(interactablePresentation
                      .edgeMarkerAlpha.toFixed(2)), propAlpha: Number(interactablePresentation
                      .propAlpha.toFixed(2)), blendProgress: Number(interactablePresentation
                      .blendProgress.toFixed(2)), centerSafetyClearance: Number(interactablePresentation
                      .centerSafetyClearance.toFixed(2)), transitionWidth: interactablePresentation
                      .transitionWidth, protectedLane: interactablePresentation
                      .protectedLane, safePanelRegion: interactablePresentation
                      .safePanelRegion, directionCue: interactablePresentation
                      .directionCue
                      ? { direction: interactablePresentation
                              .directionCue.direction, alpha: Number(interactablePresentation
                              .directionCue.alpha.toFixed(2)), }
                      : null, }
              : null, edgeMarker: usesEdgeMarker && markerPresentation
              ? { ...markerPresentation, labelPresentation: markerLabelPresentation, }
              : null, worldMarkerPanel: markerPresentation
              ? { x: Number(markerPresentation.x.toFixed(2)), y: Number(markerPresentation.y.toFixed(2),
                  ), rawY: Number(markerPresentation.rawY.toFixed(2)), markerScale:
                    markerPresentation.markerScale, panelHeight: markerPresentation.panelHeight, panelTop:
                    markerPresentation.panelTop, panelBottom: markerPresentation.panelBottom, liftedBy:
                    markerPresentation.liftedBy, targetY: markerPresentation.targetY, liftProgress:
                    markerPresentation.liftProgress, approachReadiness:
                    markerPresentation.approachReadiness, bottomRailOwner:
                    markerPresentation.bottomRailOwner, reserveReason: markerPresentation.reserveReason,
                  bottomRailTop: markerPresentation.bottomRailTop, safePanelBottom:
                    markerPresentation.safePanelBottom, localTextInsideFrame:
                    markerPresentation.localTextInsideFrame, clearsBottomRail:
                    markerPresentation.clearsBottomRail, }
              : null, guidancePresentation, worldImage: definition.worldImage, };
      });
  }

  function visibleDeadGreenSceneryState() { const visible = [];
    for (let index = 0; index < DEAD_GREEN_SCENERY.length; index += 1) { if (
        effectQualityScale() < 0.55 && index % 4 !== 0
      ) { continue;
      }
      const scenery = DEAD_GREEN_SCENERY[index];
      const point = worldToScreen(scenery.x, scenery.y);
      if (point.visible && point.x > -180 && point.x < WIDTH + 180) { visible.push({ id: scenery.id,
          landmark: scenery.landmark, x: scenery.x, y: scenery.y,
          forwardDistance: Math.round(point.forwardDistance),
          projectedScale: Number(point.scale.toFixed(2)), screenX: Math.round(point.x),
          screenY: Math.round(point.y), });
      }
    }
    visible.sort((a, b) => a.forwardDistance - b.forwardDistance);
    return visible;
  }

  /**
   * Starts or refreshes the presentation state for an authoritative player
   * collision without changing collision resolution itself.
   */
  function updateCollisionContactPresentationState(blocker, newContact) { const hole = state.hole;
    if (newContact) { if (!state.reducedMotion && hole.blockedObstacle &&
        hole.blockedObstacle !== blocker.id && collisionContactActivelyRefreshed()
      ) { hole.blockedTransferFrom = { ...activeCollisionObstacle(), };
        hole.blockedTransferTimer = COLLISION_CONTACT_TRANSFER_SECONDS;
      }
      else if (state.reducedMotion) { hole.blockedTransferFrom = null;
        hole.blockedTransferTimer = 0;
      }
      hole.blockedContactStartedAt = state.time;
    }
    hole.blockedContactRefreshedAt = state.time;
  }

  function exitContactOffersFiling(obstacleId) { const drain = obstacleId?.startsWith('drain-');
    const route = drain ? DRAIN_EXIT : SHED_EXIT;
    const ownsContact = drain || ["shed-door", "shed-left-wall", "shed-right-wall"].includes(obstacleId);
    return ownsContact && (drain ? state.hole.drainUnlocked : state.hole.keyCollected) &&
      nightOrderActionsComplete() && worldDistance(state.player, route) < route.radius;
  }

  function movePlayerBy(deltaX, deltaY) { const player = state.player;
    const initialX = player.x;
    const initialY = player.y;
    const requestedDistance = Math.hypot(deltaX * 0.72, deltaY);
    // Keep conservative authored-coordinate collision steps, but count actual
    // meters for gait, footsteps, route distance and blocked-motion feedback.
    const steps = Math.max(1, Math.ceil(Math.hypot(deltaX, deltaY) / 1.15));
    const stepX = deltaX / steps;
    const stepY = deltaY / steps;
    let appliedDistance = 0;
    let initialBlocker = null;

    for (let index = 0; index < steps; index += 1) { const startX = player.x;
      const startY = player.y;
      const requestedX = player.x + stepX;
      const requestedY = player.y + stepY;
      const targetX = clamp(requestedX, -COURSE_MAX_X, COURSE_MAX_X);
      const targetY = clamp(requestedY, COURSE_MIN_Y, COURSE_LENGTH);
      let boundaryBlocker = null;
      if (requestedX > COURSE_MAX_X) { boundaryBlocker = { id: "east-course-edge", x: COURSE_MAX_X,
          y: player.y, radius: 0, sight: false, landmark: "east course boundary", };
      } else if (requestedX < -COURSE_MAX_X
      ) { boundaryBlocker = { id: "west-course-edge", x: -COURSE_MAX_X, y: player.y, radius: 0,
          sight: false, landmark: "west course boundary", };
      } else if (requestedY > COURSE_LENGTH
      ) { boundaryBlocker = { id: "north-course-edge", x: player.x, y: COURSE_LENGTH, radius: 0,
          sight: false, landmark: "end of maintained course", };
      } else if (requestedY < COURSE_MIN_Y
      ) { boundaryBlocker = { id: "south-course-edge", x: player.x, y: COURSE_MIN_Y, radius: 0,
          sight: false, landmark: "locked south service gate", };
      }
      const blocker = obstacleAtPosition(targetX, targetY) || boundaryBlocker;
      if (!blocker) { player.x = targetX;
        player.y = targetY;
      } else { if (!initialBlocker) { initialBlocker = blocker;
        }
        const next=RCFoundation.slideStep(player,stepX,stepY,blocker,PLAYER_COLLISION_RADIUS,
          p=>obstacleAtPosition(p.x,p.y),p=>({x:clamp(p.x,-COURSE_MAX_X,COURSE_MAX_X),y:clamp(p.y,COURSE_MIN_Y,COURSE_LENGTH)}));
        player.x=next.x;player.y=next.y;
      }
      appliedDistance += Math.hypot((player.x - startX) * 0.72, player.y - startY);
    }

    if (initialBlocker && !exitContactOffersFiling(initialBlocker.id)) { const newContact =
        state.hole.blockedObstacle !== initialBlocker.id || state.hole.blockedTimer <= 0.12;
      if(newContact)state.hole.rebuild.impactTimer=.12;
      updateCollisionContactPresentationState(initialBlocker, newContact);
      state.hole.blockedTimer = 1.15;
      state.hole.blockedObstacle = initialBlocker.id;
      state.hole.blockedDirection = Math.abs(deltaX) > Math.abs(deltaY)
          ? deltaX > 0
            ? "RIGHT"
            : "LEFT"
          : deltaY > 0
            ? "FORWARD"
            : "BACK";
      state.hole.blockedEscape = collisionEscapeDirection(initialBlocker);
      state.hole.blockedLandmark = initialBlocker.landmark;
      state.hole.blockedWorldX = initialBlocker.x;
      state.hole.blockedWorldY = initialBlocker.y;
      state.hole.blockedRadius = initialBlocker.radius;
      state.hole.blockedRadiusX = initialBlocker.radiusX ?? initialBlocker.radius;
      state.hole.blockedRadiusY = initialBlocker.radiusY ?? initialBlocker.radius;
      if (newContact && initialBlocker.id === "south-course-edge"
      ) { state.hole.southGateImpactTimer = 0.72;
        state.hole.southGateImpacts += 1;
      }
      if (newContact && state.hole.blockedCueCooldown <= 0
      ) { playCollisionCue(initialBlocker);
        state.hole.blockedCueCooldown = 0.42;
      }
    }
    // Touching a usable exit is arrival, not a reason to retreat. Preserve
    // solid collision while letting the filing prompt own the next action.
    if (initialBlocker && exitContactOffersFiling(initialBlocker.id)) { state.hole.blockedTimer = 0;
      state.hole.blockedEscape = null;
    }
    state.hole.travelDistance += appliedDistance;
    state.hole.lastMovementRequestedDistance = requestedDistance;
    state.hole.lastMovementAppliedDistance = appliedDistance;
    state.hole.lastMovementRequestedX = deltaX;
    state.hole.lastMovementRequestedY = deltaY;
    state.hole.lastMovementAppliedX = player.x - initialX;
    state.hole.lastMovementAppliedY = player.y - initialY;
    state.hole.minimumPlayerClearance = Math.min(state.hole.minimumPlayerClearance,
      nearestObstacleClearance(player));
    return appliedDistance;
  }

  function setHoleMessage(message, duration = 2.6) { state.hole.message = message;
    state.hole.messageTimer = duration;
    if (state.soundCaptions && descriptiveMessage(message)) pushThreatCaption(message, null, "world", Math.min(duration, 3), "sound-description");
  }

  function interactionRejectionTarget(targetId) { if (targetId === "maintenance-shed") { return SHED_EXIT;
    }
    if (targetId === "drain-exit") { return DRAIN_EXIT;
    }
    return null;
  }

  function clearInteractionRejection(clearMatchingMessage = false) { const rejection =
      state.hole.interactionRejection;
    if (!rejection.targetId && !rejection.message && rejection.timer <= 0 &&
      rejection.attemptsSuppressed === 0 && rejection.retreatRadius === 0
    ) { return;
    }
    if (clearMatchingMessage && rejection.message && state.hole.message === rejection.message
    ) { state.hole.message = "";
      state.hole.messageTimer = 0;
    }
    state.hole.interactionRejection = { targetId: null, localStatus: null, message: null, timer: 0,
      attemptsSuppressed: 0, retreatRadius: 0, };
  }

  /**
   * Releases grounded blocked feedback once the player has clearly retreated
   * from its source. The padded radius prevents boundary jitter while making
   * an intentional escape immediately restore the live chase presentation.
   */
  function releaseInteractionRejectionOnRetreat() { const rejection = activeInteractionRejection();
    if (!rejection) { return;
    }
    const target = interactionRejectionTarget(rejection.targetId);
    if (target && worldDistance(state.player, target) > rejection.retreatRadius
    ) { clearInteractionRejection(true);
    }
  }

  /**
   * Gives a blocked interaction one short consequence lane before the valid
   * retry prompt returns. The matching world marker carries the local state.
   */
  function presentInteractionRejection(targetId, localStatus, message, duration = 2.35) { const active =
      activeInteractionRejection(targetId);
    if (active) { active.attemptsSuppressed += 1;
      return false;
    }
    const target = interactionRejectionTarget(targetId);
    state.hole.interactionRejection = { targetId, localStatus, message, timer: duration,
      attemptsSuppressed: 0, retreatRadius: (target?.radius || 0) *
        INTERACTION_REJECTION_RETREAT_MULTIPLIER, };
    setHoleMessage(message, duration);
    return true;
  }

  /**
   * Retires a completed field action before its confirmation is presented.
   * Route-changing actions also refresh the guide immediately so neither the
   * world marker nor the minimap points back to an item that just disappeared.
   */
  function completeFieldInteraction(refreshNavigation = false) { syncLessonInputDevice();
    state.hole.practiceInteractions=(state.hole.practiceInteractions||0)+1;
    state.hole.prompt = "";
    clearInteractionRejection(true);
    if (refreshNavigation) { updatePlayerNavigationGuide(0);
      miniMapRenderedAt = -Infinity;
    }
  }

  function directionFromPlayer(source, player = state.player) { if (!source) { return null;
    }
    const angle = player === state.player ? lookBackView().angle : (player.yaw || 0);
    const dx = (source.x - player.x) * 0.72;
    const dy = source.y - player.y;
    const deltaX = (dx * Math.cos(angle) - dy * Math.sin(angle)) / 0.72;
    const deltaY = dx * Math.sin(angle) + dy * Math.cos(angle);
    if (Math.abs(deltaX) > Math.abs(deltaY) * 0.55) { return deltaX < 0 ? "LEFT" : "RIGHT";
    }
    return deltaY >= 0 ? "AHEAD" : "BEHIND";
  }

  /**
   * Keeps slow-footing consequence and navigation complementary: the bottom
   * rail owns the safe escape route, while the caption points toward Joe.
   */
  function terrainCoachingAvailable() { const h=state.hole;
    return state.mode==='first_hole'&&state.guidedHints&&!suspenseProtected()&&
      h.messageTimer<=0&&h.stateBannerLockTimer<=0&&!activeInteractionPromptOwner()&&
      h.joe.mode==='patrol'&&!h.hasLineOfSight&&h.detection<.12&&
      h.engagement.closeEscape.remaining<=0&&!activeFieldActionBreakaway()&&
      !joeBarkVisible()&&!h.zoneSetPiece.active&&!ghostOwnsSuspenseBeat();
  }

  function updateTerrainCoaching(dt) { const h=state.hole,e=h.environment;
    const c=h.terrainCoaching||=( {seen:[],kind:null,clearSeconds:0} );
    const kind=e?.footingHazard?e.footingHazardZone.kind:e?.sand?'sand':null;
    if(kind!==c.kind){c.kind=kind;c.clearSeconds=0;}
    if(!kind||c.seen.includes(kind)||!terrainCoachingAvailable()){c.clearSeconds=0;return;}
    c.clearSeconds+=dt;if(c.clearSeconds<.65)return;
    c.seen.push(kind);c.clearSeconds=0;
    if(kind==='sand')setHoleMessage("BUNKER SAND — your footing drags and every step prints. Joe's mower slows too.",3.1);
    else { const guide=footingHazardBypassGuidance(),side=guide?.selected?.sideLabel;
      setHoleMessage(`SLOW FOOTING — ${side?'clear '+side+' to firm ground':'move off this patch'}. Route around the next patch or scout from cover.`,3.35);
    }
  }

  function nearbyNoiseHazardAdvice() { const h=state.hole;
    if(!state.guidedHints||h.messageTimer>0||suspenseProtected()||h.joe.mode!=='patrol'||h.hasLineOfSight||h.detection>.12)return null;
    const {hazard,distance}=nearestNoiseHazard();
    if(!hazard||distance>17||!interactionVisible({...hazard,interactionHeight:.15},20))return null;
    return `${hazard.label} · ${directionFromPlayer(hazard).toLowerCase()} · circle the equipment; stepping on it draws Joe`;
  }

  function footingHazardThreatCaptionSpec(hole = state.hole, player = state.player) {
    if(!hole?.hasLineOfSight&&worldDistance(hole.joe,player)>78) {
      const kind=hole.environment?.footingHazardZone?.kind||'rough ground';
      return {text:`${kind.toUpperCase()} UNDERFOOT`,source:null,category:'world',duration:1.6,key:'footing_hazard',role:'footing_contact'};
    }
    return { text: "JOE KEEPS MOVING", source: hole?.joe || null, category: "mower", duration: 2.55,
      key: "footing_hazard", role: "joe_bearing", };
  }

  /**
   * Exposes the two distinct decisions in a footing entry without changing
   * slowdown, noise, Joe movement, or the authored escape route.
   */
  function footingHazardEntrySignalState(hole = state.hole) { const caption = hole?.captions?.find(
        (candidate) =>
          candidate.key === "footing_hazard") || null;
    const escape = hole?.footingNavigationOverride || null;
    return { active: Boolean(hole?.environment
          ?.footingHazard && caption), threat: caption
        ? { text: caption.text, direction: caption.direction, category: caption.category,
            role: caption.category==="mower"?"joe_bearing":"footing_contact", }
        : null, escape: escape
        ? { instruction: escape.instruction, direction: escape.direction, targetLabel: escape.targetLabel,
            role: "safe_route", }
        : null, gameplayEffect: "none", rule:
        "footing_contact_or_observed_joe_bearing_complements_safe_exit", };
  }

  /** True when a caption's source is on screen: ahead of the player, within 30 m and not behind cover. */
  function captionSourceInView(source) {
    if (!source || !spatialViewEnabled() || !Number.isFinite(source.x) || !Number.isFinite(source.y)) return false;
    const dx = (source.x - state.player.x) * RCQuality.scale.x, dy = source.y - state.player.y, distance = Math.hypot(dx, dy);
    if (distance * RCQuality.scale.meters > 30) return false;
    if (distance >= 1) { const bearing = Math.atan2(dx, dy), yaw = lookBackView().angle;
      if (Math.abs(Math.atan2(Math.sin(bearing - yaw), Math.cos(bearing - yaw))) > .6) return false;
    }
    const blocker = lineBlockerBetween(state.player, source);
    return !blocker || blocker === source.id;
  }
  // Captions that carry an instruction or a rule rather than describing an event.
  const CAPTIONS_KEPT_IN_VIEW = /^(?:close_|old_finish_notice)/;

  function pushThreatCaption(text, source = null, category = "world", duration = 2.4, key = text) { if (
      (descriptiveMessage(text) ? !state.threatCaptions && !state.soundCaptions : !state.threatCaptions) ||
      state.mode !== "first_hole" || !state.hole.captions
    ) { return;
    }
    // The banner describes what the player cannot see. When the source of an
    // event is in plain view the world already shows it, so nothing is
    // announced. Kept regardless: every line with Sound captions on, lines
    // that carry an instruction, and warnings about Joe's reaction to
    // something other than Joe himself (his reaction is not visible there).
    if (!state.soundCaptions && !CAPTIONS_KEPT_IN_VIEW.test(String(key)) &&
      !(category === "danger" && source !== state.hole.joe) && captionSourceInView(source)
    ) { return;
    }
    const existing = state.hole.captions.find((caption) => caption.key === key);
    if (existing) { existing.text = text;
      existing.age = 0;
      existing.duration = duration;
      existing.sourcePoint = source ? {x:source.x, y:source.y} : null;
      existing.direction = directionFromPlayer(existing.sourcePoint);
      existing.category = category;
      return;
    }
    state.hole.captions.push({ key, text, sourcePoint: source ? {x:source.x, y:source.y} : null,
      direction: directionFromPlayer(source), category, age: 0, duration, });
    if (state.hole.captions.length > 3) { state.hole.captions.shift();
    }
  }

  // A caption remembers where a sound occurred, not a live actor reference.
  // Rotate that recorded bearing with the listener without replaying the cue.
  function refreshThreatCaptionBearings() { for (const caption of state.hole?.captions || []) {
      if (Object.prototype.hasOwnProperty.call(caption, "sourcePoint")) {
        caption.direction = directionFromPlayer(caption.sourcePoint);
      }
    }
  }

  function updateThreatCaptions(dt) { refreshThreatCaptionBearings();
    if (!state.hole.captions) { return;
    }
    for (let index = state.hole.captions.length - 1; index >= 0; index -= 1) {
      const caption = state.hole.captions[index];
      caption.age += dt;
      if (caption.age >= caption.duration) { state.hole.captions.splice(index, 1);
      }
    }
  }

  function openingBriefingOwnsSignalLane() { const hole = state.hole;
    return (hole.zoneIndex === 0 && hole.messageTimer > 0 && (hole.message.startsWith(
          "SOUTH GATE LOCKED") || hole.controlHintSource === "onboarding"
      )
    );
  }

  function openingMovementCueActive() { const hole = state.hole;
    return Boolean(hole && !hole.tutorialVisible && hole.zoneIndex === 0 && hole.controlHintSource ===
        "onboarding" && hole.controlHintTimer > 0.01 && hole.travelDistance <
        ONBOARDING_MOVEMENT_CUE_DISTANCE
    );
  }

  function compactCourseViewport() { return Boolean(window.innerHeight <= 460 || window.innerWidth <= 880,
    );
  }

  function openingMovementInstructionOwner() { if (!openingMovementCueActive()) { return null;
    }
    return compactCourseViewport()
      ? "bottom_instruction_rail"
      : "first_steps_panel";
  }

  function onboardingMovementMessageActive() { const hole = state.hole;
    return Boolean(hole?.controlHintSource === "onboarding" && hole.messageTimer > 0 && (
        hole.message?.startsWith("MOVE ") || hole.message?.startsWith("DRAG ")
      ));
  }

  function openingMovementMessageDeferredByPanel() { return Boolean(openingMovementInstructionOwner() ===
        "first_steps_panel" && onboardingMovementMessageActive());
  }

  function firstPersonHudExpanded() { const hole = state.hole;
    if (state.focusedHud && hole.controlHintSource !== "manual" && !hole.focus) return false;
    const compactOnboardingCourseView = compactCourseViewport() && hole.controlHintSource ===
        "onboarding" && !hole.focus;
    const requested = Boolean(!golfAimOwnsSignalLane() && !activeDistractionOwnsSignalLane() &&
      !nerveHoldOwnsSignalLane() && !cutTraceOwnsSignalLane() && !listeningSearchReadOwnsSignalLane() && (
        hole.controlHintTimer > 0.01 || hole.focus
      ));
    return Boolean(requested && !compactOnboardingCourseView && openingMovementInstructionOwner() !==
        "bottom_instruction_rail");
  }

  function activeHudPresentationFocus() { const hole = state.hole;
    if (hole.escapeFiling.active || hole.escapeFiling.sealing
    ) { return "final_filing";
    }
    if (emergencyAppealOwnsSignalLane()) { return "emergency_appeal";
    }
    if (hole.statusRequest.active) { return "status_request";
    }
    if (golfAimOwnsSignalLane()) { return "golf_aim";
    }
    if (hole.joe.mode === "chase"
    ) { return "pursuit";
    }
    if (nerveHoldOwnsSignalLane()) { return "nerve_hold";
    }
    if (practiceCorrectionOwnsSignalLane()
    ) { return "practice_correction";
    }
    if (activeDistractionOwnsSignalLane()) { return "active_distraction";
    }
    if (cutTraceOwnsSignalLane()) { return "cut_trace";
    }
    if (listeningSearchReadOwnsSignalLane()
    ) { return "listening_search";
    }
    if (cadenceForecastHandoffOwnsSignalLane()) { return "cadence_read";
    }
    if (counterRouteHandoffOwnsSignalLane()) { return "counter_route";
    }
    if (crosswindOwnsSignalLane()) { return "crosswind";
    }
    if (hole.riskAward) { return "risk_premium";
    }
    if (hole.trailWarningTimer > 0 && hole.trailChain > 0
    ) { return "trail_evidence";
    }
    if (hole.deliveryAward) { return "delivery_award";
    }
    if (openingBriefingOwnsSignalLane()
    ) { return "opening_briefing";
    }
    if (hole.blindsideTransfer) { return "blindside_transfer";
    }
    if (hole.cadenceRead?.active) { return "cadence_read";
    }
    if (hole.zoneBannerTimer > 0) { return "zone_arrival";
    }
    if (joeDialogueOwnsSignalLane()) { return "joe_dialogue";
    }
    return "field";
  }

  function joeStateBannerVisible() { const hole = state.hole;
    return Boolean(hole.stateBannerTimer > 0 && hole.stateBanner &&
      !descriptiveMessage(hole.stateBanner) && !collisionStateBannerRelationship()
        .ownsImmediateSignalLane && activeHudPresentationFocus() !== "final_filing" &&
      !hole.statusRequest.active && !emergencyAppealOwnsSignalLane() && !golfAimOwnsSignalLane() &&
      !practiceCorrectionOwnsSignalLane() && !activeDistractionOwnsSignalLane() &&
      !crosswindOwnsSignalLane() && !nerveHoldOwnsSignalLane() && !cutTraceOwnsSignalLane() &&
      !coverShredDirectionAndActionOwnSignal() && !falseRetreatDirectionAndCautionOwnSignal() &&
      !listeningSearchReadOwnsSignalLane() && !joeDialogueOwnsSignalLane() &&
      !openingBriefingOwnsSignalLane() && !hole.riskAward && !hole.deliveryAward
    );
  }

  /**
   * The cover-shred caption already supplies direction and its bottom rail
   * supplies the escape action, so the synonymous state banner yields.
   */
  function coverShredDirectionAndActionOwnSignal() { const hole = state.hole;
    return Boolean(hole?.predatorTactics?.active === "cover_shred" && hole.stateBanner ===
        "COVER SHRED // ROUGH ENTERING SCOPE" &&
      hole.messageTimer > 0 && hole.message?.startsWith(
        "COVER SHRED //",
      ));
  }

  /**
   * False Retreat's opening caption supplies direction and its bottom rail
   * warns against committing; the later recommit banner remains independent.
   */
  function falseRetreatDirectionAndCautionOwnSignal() { const hole = state.hole;
    return Boolean(hole?.predatorTactics?.active === "false_retreat" && hole.stateBanner ===
        "FALSE RETREAT // MOWER THROTTLE DROPPING" &&
      hole.messageTimer > 0 && hole.message?.startsWith("JOE IS YIELDING THE LANE"));
  }

  function falseRetreatSnapbackActive() { return Boolean(state.hole?.predatorTactics
        ?.active === "false_retreat" && state.hole.predatorTactics
        .phase === "snapback");
  }

  function falseRetreatSnapbackAttentionState() { if (!falseRetreatSnapbackActive()) { return null;
    }
    const remaining = state.hole.predatorTactics.timer;
    return { label:
        `SNAPBACK COMMITTED // ${remaining.toFixed(1)}s`,
      color: "#f07441", kind: "false_retreat_snapback", remainingSeconds: Number(remaining.toFixed(2)),
      presentation: "joe_attention_phase_countdown", };
  }

  function coverShredCommitAttentionState() { const tactics = state.hole?.predatorTactics;
    if (!coverShredCommitActive()) { return null;
    }
    return { label:
        `CUT LINE CLOSING // ${tactics.timer.toFixed(1)}s`,
      color: "#f07441", kind: "cover_shred_commit", remainingSeconds: Number(tactics.timer.toFixed(2)),
      presentation: "joe_attention_phase_countdown", };
  }

  function coverShredCommitActive() { return Boolean(state.hole?.predatorTactics
        ?.active === "cover_shred" && state.hole.predatorTactics
        .phase === "shred");
  }

  function activePredatorTacticAttentionState() { return (falseRetreatSnapbackAttentionState() ||
      coverShredCommitAttentionState()
    );
  }

  function footingRecoveryBannerActive() { return Boolean(state.hole
        ?.footingRecoveryTimer > 0 && state.hole.stateBanner ===
        "FOOTING CLEAR // FULL PACE",
    );
  }

  function stateBannerMatchingThreatCaption() { if (!state.threatCaptions) { return null;
    }
    const captions = state.hole.captions || [];
    for (let index = captions.length - 1;
      index >= 0;
      index -= 1
    ) { if (captions[index].text === state.hole.stateBanner
      ) { return captions[index];
      }
    }
    return null;
  }

  function stateBannerThreatCaption() { if (!joeStateBannerVisible()) { return null;
    }
    return stateBannerMatchingThreatCaption();
  }

  /**
   * Gives threat captions one shared layout contract. During the short mint
   * collision-release echo, the most urgent threat keeps its warning but moves
   * to a single measured lane above the grounded release card.
   */
  function threatCaptionPresentation(focus = activeHudPresentationFocus()) { const suppressed =
      hudFocusSuppressesThreatCaptions(focus);
    const collisionRelease = collisionReleaseEchoActive();
    let firstBaselineY = focus === "field" ? 494 : 504;
    let collisionReleaseGutter = null;
    if (collisionRelease) { const collision = collisionContactPresentation(activeCollisionObstacle());
      const releasePanelTop = collision.labelY - 18;
      firstBaselineY = Math.min(firstBaselineY, releasePanelTop - 21);
      collisionReleaseGutter = releasePanelTop -
        (firstBaselineY + 9);
    }
    return { maximumCards: suppressed
          ? 0
          : collisionRelease
            ? 1
            : focus === "field"
              ? 2
              : 1, centerX: WIDTH * 0.5, firstBaselineY, rowGap: 38, layout: suppressed
          ? "suppressed_by_hud_focus"
          : collisionRelease
            ? "single_card_above_collision_release"
            : focus === "field"
              ? "field_stack"
              : "focused_single_card", selectionPolicy: collisionRelease
          ? "severity_then_recency"
          : "recency", collisionReleaseGutter, };
  }

  /**
   * Identifies the short Tension Director warning that already owns the
   * bottom rail while the mower echo supplies its spatial direction.
   */
  function quietWindowWarningActive(hole = state.hole) { return Boolean(hole?.messageTimer > 0 &&
      hole.message?.startsWith("THE DISTANT MOWER CHANGES PITCH"));
  }

  /**
   * Converges the omen and mower echo created by one Tension Director beat
   * into its strongest directional read. Unrelated danger captions remain
   * eligible for the second field slot, and standalone omens remain intact.
   */
  function convergedThreatCaptions(captions) { const directorSignals = captions.filter((caption) =>
          caption.key === "tension_omen" || caption.key === "director_echo");
    if (directorSignals.length < 2) { return captions;
    }
    const strongestSignal = mostUrgentThreatCaption(directorSignals);
    return captions.filter((caption) =>
        !directorSignals.includes(caption) || caption === strongestSignal);
  }

  function tensionDirectorCaptionConvergenceState() { const captions = state.hole?.captions || [];
    const directorSignals = captions.filter((caption) =>
          caption.key === "tension_omen" || caption.key === "director_echo");
    const visibleSignals = convergedThreatCaptions(captions)
        .filter((caption) =>
            directorSignals.includes(caption));
    return { active: directorSignals.length > 1, bottomWarning: quietWindowWarningActive()
          ? holeMessageForPresentation()
          : null, candidateKeys: directorSignals.map((caption) => caption.key), visibleKeys:
        visibleSignals.map((caption) => caption.key), suppressedKeys: directorSignals
          .filter((caption) =>
              !visibleSignals.includes(caption))
          .map((caption) => caption.key), gameplayEffect: "none", rule:
        "one_tension_director_beat_one_strongest_directional_caption_without_redundant_ambient_omen", };
  }

  function visibleThreatCaptions(focus = activeHudPresentationFocus()) { const presentation =
      threatCaptionPresentation(focus);
    if ((!state.threatCaptions && !state.soundCaptions) || !state.hole.captions?.length ||
      state.hole.tutorialVisible || presentation.maximumCards === 0
    ) { return [];
    }
    const merged = stateBannerThreatCaption() || (collisionStateBannerRelationship()
          .ownsImmediateSignalLane
          ? stateBannerMatchingThreatCaption()
          : null
      );
    const candidates = merged
      ? state.hole.captions.filter((caption) =>
            caption !== merged)
      : state.hole.captions;
    const captions = convergedThreatCaptions(
        candidates.filter(caption => descriptiveMessage(caption.text) ? state.soundCaptions : state.threatCaptions),
      );
    if (presentation.layout === "single_card_above_collision_release"
    ) { const selected = mostUrgentThreatCaption(captions);
      return selected ? [selected] : [];
    }
    return captions.slice(-presentation.maximumCards);
  }

  function drawThreatCaptions() { if ((!state.threatCaptions && !state.soundCaptions) ||
      !state.hole.captions?.length || state.hole.tutorialVisible
    ) { return;
    }
    const focus = activeHudPresentationFocus();
    const presentation = threatCaptionPresentation(focus);
    const captions = visibleThreatCaptions(focus);
    if (!captions.length) { return;
    }
    for (let index = 0; index < captions.length; index += 1) { const caption = captions[index];
      const remaining = caption.duration - caption.age;
      const fade = clamp(Math.min(caption.age / 0.12, remaining / 0.3), 0, 1);
      const theme = threatCaptionTheme(caption.category);
      const direction = caption.direction
        ? ` — ${caption.direction}`
        : "";
      ctx.globalAlpha = fade;
      drawSubtitleCard(
        `[ ${caption.text}${direction} ]`,
        presentation.centerX, presentation.firstBaselineY + index * presentation.rowGap, 13,
        theme.textColor, theme.frameColor, theme.minimumFrameOpacity);
      ctx.globalAlpha = 1;
    }
  }

  function drawJoeBark() { const hole = state.hole;
    if (!joeBarkVisible()) { return;
    }
    const fade = clamp(Math.min((3.2 -
          hole.joeBarkTimer
        ) /
          0.14, hole.joeBarkTimer /
          0.34), 0, 1);
    const resumeFade = hole.joeBarkResumeFadeTimer > 0
        ? clamp(1 -
              hole.joeBarkResumeFadeTimer /
                JOE_BARK_COLLISION_RESUME_FADE_SECONDS, 0, 1)
        : 1;
    ctx.save();
    ctx.globalAlpha = fade * resumeFade;
    const presentation = joeBarkSubtitlePresentation();
    drawSubtitleCard(
      `JOE // "${hole.joeBark}"`,
      presentation.centerX, presentation.baselineY, 14 * state.subtitleSize, hole.joe.mode === "chase"
        ? "#f2ad7d"
        : "#d9cf9b");
    ctx.restore();
  }

  /**
   * Keeps optional Joe flavor readable without covering the generated prop,
   * footprint, and consequence owned by a ready world interaction.
   */
  function joeBarkSubtitlePresentation(interactionOwner = state.hole?.interactionPromptOwner) {
    const protectsInteraction = Boolean(interactionOwner?.targetId && interactionOwner.availability ===
          "ready");
    return { centerX: WIDTH * 0.5, baselineY: protectsInteraction ? 224 : 454, relocatedForInteraction:
        protectsInteraction, protectedTargetId: protectsInteraction
          ? interactionOwner.targetId
          : null, protectedTargetLabel: protectsInteraction
          ? interactionOwner.label
          : null, gameplayEffect: "none", presentation: protectsInteraction
          ? "joe_bark_moves_to_the_open_top_center_lane_while_an_in_reach_world_object_owns_interaction"
          : "joe_bark_uses_the_grounded_center_lane_when_no_world_interaction_needs_it", rule:
        "joe_flavor_remains_visible_without_covering_the_object_or_action_the_player_can_commit", };
  }

  function addWorldEffect(kind, x, y, duration = 1.4, details = {}) { state.hole.worldEffects.push({ kind,
      x, y, age: 0, duration, seed: hash(state.hole.elapsed * 97 + x * 3 + y), ...details, });
    if (state.hole.worldEffects.length >
      MAX_WORLD_EFFECTS
    ) { state.hole.worldEffects.splice(0, state.hole.worldEffects.length -
          MAX_WORLD_EFFECTS);
    }
    state.hole.peakWorldEffects = Math.max(state.hole.peakWorldEffects, state.hole.worldEffects.length);
  }

  function addMowerWorldParticle(kind, x, y, heading, seed) { const hole = state.hole;
    const forwardX = Math.cos(heading);
    const forwardY = Math.sin(heading);
    const sideX = -forwardY;
    const sideY = forwardX;
    const serial = hole.nextWorldParticleId;
    const sideDirection = serial % 2 === 0 ? -1 : 1;
    const lateral = sideDirection * (2.4 + hash(seed + 3.7) * 4.8
      );
    const rear = 1.6 + hash(seed + 8.3) * 2.2;
    const backward = 3 + hash(seed + 17.9) * 8;
    const palette = kind === "wet_clipping"
        ? ["#79b3a3", "#4c8978", "#b0d6b8"]
        : kind === "sand_shard"
          ? ["#d7bb78", "#a57a42", "#efd79a"]
          : kind === "mower_spark"
            ? ["#fff1a5", "#f2a13e", "#d85a21"]
            : ["#b6bb63", "#788b42", "#d0c778", "#4d6f37"];
    const color = palette[Math.floor(hash(seed + 22.7) * palette.length) %
          palette.length
      ];
    const dust = kind === "grass_dust";
    const spark = kind === "mower_spark";
    const wet = kind === "wet_clipping";
    const sand = kind === "sand_shard";
    hole.nextWorldParticleId += 1;
    hole.worldParticles.push({ id: serial, kind, layer: dust ? "behind" : "front", x: x -
        forwardX * rear + sideX * lateral * 0.38, y: y -
        forwardY * rear + sideY * lateral * 0.38, z: spark
          ? 0.2
          : wet
            ? 0.1
            : 0.06, vx: -forwardX * backward + sideX * lateral * (spark
              ? 2.1
              : 1.25
          ), vy: -forwardY * backward + sideY * lateral * (spark
              ? 2.1
              : 1.25
          ), vz: spark
          ? 1.4 + hash(seed + 29.3) * 2.3
          : dust
            ? 0.18 + hash(seed + 31.1) * 0.34
            : wet
              ? 0.75 + hash(seed + 33.7) * 1.25
              : 0.65 + hash(seed + 35.9) * 1.6, age: 0, duration: spark
          ? 0.32 + hash(seed + 38.1) * 0.22
          : dust
            ? 1.25 + hash(seed + 41.3) * 0.75
            : wet
              ? 0.72 + hash(seed + 43.9) * 0.46
              : sand
                ? 0.66 + hash(seed + 47.1) * 0.5
                : 0.78 + hash(seed + 49.7) * 0.72, gravity: spark
          ? 5.8
          : dust
            ? -0.04
            : wet
              ? 3.4
              : 2.45, drag: dust
          ? 1.75
          : wet
            ? 1.15
            : 0.72, bounce: spark
          ? 0.34
          : sand
            ? 0.18
            : 0.08, landed: false, rotation: hash(seed + 53.3) * Math.PI * 2, spin: (hash(seed + 59.9) -
          0.5
        ) * (spark
            ? 22
            : 13
        ), sizeMeters: dust
          ? 0.18 + hash(seed + 61.7) * 0.16
          : spark
            ? 0.025 + hash(seed + 67.1) * 0.025
            : wet
              ? 0.028 + hash(seed + 71.3) * 0.034
              : 0.024 + hash(seed + 71.3) * 0.038, length: dust
          ? 1
          : spark
            ? 4.5
            : 1.8 + hash(seed + 73.7) * 1.8, color, seed, });
    if (hole.worldParticles.length >
      MAX_MOWER_WORLD_PARTICLES
    ) { hole.worldParticles.splice(0, hole.worldParticles.length -
          MAX_MOWER_WORLD_PARTICLES);
    }
    hole.peakWorldParticles = Math.max(hole.peakWorldParticles, hole.worldParticles.length);
  }

  function updateJoeMowerEffects(dt) { const hole = state.hole;
    const joe = hole.joe;
    const deltaX = joe.x - joe.effectLastX;
    const deltaY = joe.y - joe.effectLastY;
    const movementDistance = worldDistance(joe, { x: joe.effectLastX, y: joe.effectLastY, });
    const movementSpeed = movementDistance /
      Math.max(0.001, dt);
    joe.effectSpeed = movementSpeed;
    joe.walkMeters = (joe.walkMeters || 0) + movementDistance;
    if (movementDistance > 0.015) { joe.effectHeading = Math.atan2(deltaY, deltaX * 0.72);
    }
    joe.effectLastX = joe.x;
    joe.effectLastY = joe.y;
    joe.scrapeCooldown = Math.max(0, joe.scrapeCooldown - dt);
    if (movementSpeed < 0.4) { return;
    }
    const modeMultiplier = joe.mode === "chase"
        ? 1.58
        : joe.mode === "search"
          ? 1.18
          : joe.mode === "investigate"
            ? 1.05
            : 0.76;
    const motionScale = state.reducedMotion
        ? 0.58
        : 1;
    joe.clippingCarry += movementDistance * 1.7 * modeMultiplier * motionScale;
    let quantity = Math.min(state.reducedMotion ? 3 : 7, Math.floor(joe.clippingCarry));
    joe.clippingCarry -= quantity;
    while (quantity > 0) { const serial = joe.clippingsEmitted + quantity;
      const seed = hash(hole.elapsed * 71 + serial * 37 + joe.x * 11 + joe.y * 17) * 997;
      const terrainKind = joe.wet
          ? "wet_clipping"
          : joe.sand
            ? "sand_shard"
            : serial % 6 === 0
              ? "grass_dust"
              : "grass_shaving";
      addMowerWorldParticle(terrainKind, joe.x, joe.y, joe.effectHeading, seed);
      joe.clippingsEmitted += 1;
      quantity -= 1;
    }
    const obstacleClearance = joeObstacleClearanceAt(joe);
    if (joe.routeObstacle && obstacleClearance < 4.4 && joe.scrapeCooldown <= 0 && !joe.wet && !joe.sand
    ) { const sparkCount = state.reducedMotion
          ? 2
          : joe.mode === "chase"
            ? 7
            : 4;
      for (let index = 0;
        index < sparkCount;
        index += 1
      ) { addMowerWorldParticle("mower_spark", joe.x, joe.y, joe.effectHeading, hash(hole.elapsed * 127 +
              index * 43) * 997);
      }
      joe.scrapeCooldown = joe.mode === "chase"
          ? 0.46
          : 0.78;
      joe.scrapeBursts += 1;
      // The deck dragging along whatever threw those sparks: a grinding
      // rasp with a thin ring of steel over it, from Joe's side.
      { const { pan, gain } = courseSoundMix(joe, state.player, lookBackView().angle);
        const bite = joe.mode === "chase" ? 1 : .7;
        playNoiseBurst(.24, .034 * gain * bite, 2500, "bandpass", pan);
        playTransientTone(1720, 1080, .2, .011 * gain * bite, "sawtooth", 0, effectsBusGain, pan);
        playTransientTone(3050, 2700, .13, .005 * gain * bite, "triangle", .03, effectsBusGain, pan);
      }
    }
  }

  function addStepParticles(inRough, sprinting, wet = false, sand = false, footingKind = null) {
    const count = sand
      ? sprinting
        ? 14
        : 9
      : footingKind === "mud"
        ? sprinting
          ? 12
          : 8
        : footingKind === "thatch"
          ? sprinting
            ? 11
            : 7
          : footingKind === "roots"
            ? sprinting
              ? 8
              : 5
      : wet
      ? sprinting
        ? 13
        : 8
      : sprinting
        ? 9
        : inRough
          ? 6
          : 3;
    for (let index = 0; index < count; index += 1) {
      const seed = hash(state.hole.travelDistance * 13 + index * 41);
      state.hole.screenParticles.push({ x: WIDTH * 0.5 + (seed - 0.5) * (sprinting ? 120 : 72),
        y: HEIGHT * 0.82 + hash(index * 17 + seed) * 28,
        vx: (hash(index * 29 + seed) - 0.5) * (sprinting ? 74 : 42),
        vy: -(38 + hash(index * 11 + seed) * (sprinting ? 82 : 48)), age: 0,
        duration: 0.48 + hash(index * 7 + seed) * 0.34, size: sand
          ? 2 + hash(index + seed) * 4
          : footingKind === "mud"
            ? 2 + hash(index + seed) * 4
            : footingKind === "thatch"
              ? 2 + hash(index + seed) * 5
              : footingKind === "roots"
                ? 2 + hash(index + seed) * 3
          : wet
          ? 2 + hash(index + seed) * 3
          : inRough
            ? 3 + hash(index + seed) * 4
            : 2 + hash(index + seed) * 2, color: sand
          ? index % 4 === 0
            ? "#e1c98c"
            : "#9d7945"
          : footingKind === "mud"
            ? index % 4 === 0
              ? "#9b7954"
              : "#493b2d"
            : footingKind === "thatch"
              ? index % 3 === 0
                ? "#c0aa5c"
                : "#68733d"
              : footingKind === "roots"
                ? index % 3 === 0
                  ? "#b79a69"
                  : "#73573a"
          : wet
          ? index % 3 === 0
            ? "#b8e4d7"
            : "#4e9b98"
          : inRough
            ? "#718348"
            : "#a9a56b", });
    }
    if (state.hole.screenParticles.length >
      MAX_SCREEN_PARTICLES
    ) { state.hole.screenParticles.splice(0, state.hole.screenParticles.length -
          MAX_SCREEN_PARTICLES);
    }
    state.hole.peakScreenParticles = Math.max(state.hole.peakScreenParticles,
        state.hole.screenParticles.length);
  }

  function addPlayerGroundResponse(environment, sprinting) { const hole = state.hole;
    const serial = hole.playerStepSerial;
    const side = serial % 2 === 0
        ? -1
        : 1;
    const sideX = -Math.sin(state.player.heading);
    const sideY = Math.cos(state.player.heading);
    const footOffset = state.hole.crouched
        ? 0.72
        : 1.02;
    const footingKind = environment.footingHazard
        ? environment
            .footingHazardZone
            ?.kind || null
        : null;
    const kind = environment.sand
        ? "sand"
        : footingKind
          ? `footing_${footingKind}`
        : environment.wet
          ? "wet"
          : environment.effectiveRough
            ? "rough"
            : "fairway";
    const intensity = state.hole.crouched
        ? 0.46
        : sprinting
          ? 1
          : 0.72;
    hole.playerStepSerial += 1;
    hole.groundResponses.push({ id: serial, kind, x: state.player.x + sideX * footOffset * side, y:
        state.player.y + sideY * footOffset * side, heading: state.player.heading, intensity, age: 0,
      duration: kind === "wet"
          ? 1.45
          : kind === "footing_mud"
            ? 1.62
            : kind === "footing_thatch"
              ? 1.38
              : kind === "footing_roots"
                ? 1.22
          : kind === "rough"
            ? 1.3
            : kind === "sand"
              ? 1.05
              : 1.12, seed: hash(serial * 47.3 + hole.travelDistance * 11.7), });
    if (hole.groundResponses.length >
      MAX_PLAYER_GROUND_RESPONSES
    ) { hole.groundResponses.splice(0, hole.groundResponses.length -
          MAX_PLAYER_GROUND_RESPONSES);
    }
    hole.peakGroundResponses = Math.max(hole.peakGroundResponses, hole.groundResponses.length);
  }

  function addBallImpactParticles(target, terrain = null, blocked = false) { if(spatialViewEnabled()){
      const wet=['wet','soaked_bunker'].includes(terrain?.id),sand=terrain?.id==='bunker',kind=blocked?'mower_spark':wet?'wet_clipping':sand?'sand_shard':'grass_dust';
      const count=state.reducedMotion?3:blocked?8:10;
      for(let i=0;i<count;i++){
        const angle=i/count*Math.PI*2,seed=hash(i*17+state.hole.elapsed),speed=2+seed*4;
        state.hole.worldParticles.push({id:state.hole.nextWorldParticleId++,kind,x:target.x,y:target.y,z:target.height??.05,vx:Math.cos(angle)*speed/.72,vy:Math.sin(angle)*speed,vz:wet?.9:blocked?1.2:sand?.45:.25,age:0,duration:blocked?.35:wet?.55:.65,gravity:wet?4:blocked?5:2,drag:2,bounce:0,landed:false,rotation:angle,spin:1,size:2,color:blocked?'#e1be81':wet?'#a4d3d5':sand?'#d5bb8a':'#90ad78'});
      }
      if(state.hole.worldParticles.length>MAX_MOWER_WORLD_PARTICLES)state.hole.worldParticles.splice(0,state.hole.worldParticles.length-MAX_MOWER_WORLD_PARTICLES);
      return;
    }
    const point = worldToScreen(target.x, target.y);
    if (!point.visible || point.x < -100 || point.x > WIDTH + 100
    ) { return;
    }
    const impactX = clamp(point.x, 492, WIDTH - 326);
    const count = state.reducedMotion
      ? 9
      : blocked
        ? 15
        : terrain?.id === "bunker" || terrain?.id === "soaked_bunker"
          ? 14
          : 18;
    for (let index = 0; index < count; index += 1) { const seed = hash(state.hole.elapsed * 41 +
            target.x * 13 + target.y * 7 + index * 29);
      state.hole.screenParticles.push({ x: impactX + (seed - 0.5) * 18, y: point.y - 5, vx:
          (hash(seed * 97 + index * 11) - 0.5) * 92, vy: -(42 + hash(seed * 61 + index * 17) * 88),
        age: 0, duration: 0.48 + hash(seed * 37 + index) * 0.42, size: 2 +
          hash(seed * 53 + index * 3) * 3, color: blocked
          ? index % 4 === 0
            ? "#e7d18b"
            : "#7d8278"
          : terrain?.id === "wet"
            ? index % 4 === 0
              ? "#d4ede0"
              : "#638b79"
            : terrain?.id === "bunker" || terrain?.id === "soaked_bunker"
              ? index % 4 === 0
                ? "#ede0ae"
                : "#a88955"
              : terrain?.id === "rough"
                ? index % 4 === 0
                  ? "#c4c799"
                  : "#657b47"
                : index % 4 === 0
                  ? "#ded0a2"
                  : "#84934f", });
    }
    if (state.hole.screenParticles.length >
      MAX_SCREEN_PARTICLES
    ) { state.hole.screenParticles.splice(0, state.hole.screenParticles.length -
          MAX_SCREEN_PARTICLES);
    }
    state.hole.peakScreenParticles = Math.max(state.hole.peakScreenParticles,
        state.hole.screenParticles.length);
  }

  function updateCourseEffects(dt) { const hole = state.hole;
    for (let index = hole.worldEffects.length - 1; index >= 0; index -= 1) {
      const effect = hole.worldEffects[index];
      effect.age += dt;
      if (effect.age >= effect.duration) { hole.worldEffects.splice(index, 1);
      }
    }
    for (let index = hole.screenParticles.length - 1; index >= 0; index -= 1) {
      const particle = hole.screenParticles[index];
      particle.age += dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 118 * dt;
      if (particle.age >= particle.duration) { hole.screenParticles.splice(index, 1);
      }
    }
    for (let index = hole.groundResponses.length -
        1;
      index >= 0;
      index -= 1
    ) { const response = hole.groundResponses[index];
      response.age += dt;
      if (response.age >= response.duration
      ) { hole.groundResponses.splice(index, 1);
      }
    }
    for (let index = hole.worldParticles.length -
        1;
      index >= 0;
      index -= 1
    ) { const particle = hole.worldParticles[index];
      particle.age += dt;
      const drag = Math.exp(-particle.drag * dt);
      particle.vx *= drag;
      particle.vy *= drag;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vz -= particle.gravity * dt;
      particle.z += particle.vz * dt;
      particle.rotation += particle.spin * dt;
      if (particle.z <= 0) { particle.z = 0;
        if (!particle.landed && particle.bounce > 0.1 && Math.abs(particle.vz) >
            0.45
        ) { particle.vz = -particle.vz * particle.bounce;
        } else { particle.vz = 0;
          particle.landed = true;
          particle.vx *= particle.kind === "grass_dust"
              ? 0.94
              : 0.55;
          particle.vy *= particle.kind === "grass_dust"
              ? 0.94
              : 0.55;
          particle.spin *= 0.72;
        }
      }
      if (particle.age >= particle.duration
      ) { hole.worldParticles.splice(index, 1);
      }
    }
  }

  function currentJoeBarkContext(mode) { const hole = state.hole;
    if (mode === "chase" && worldDistance(hole.joe, state.player) < 18
    ) { return "close_chase";
    }
    if (hole.trailWarningTimer > 0
    ) { return "trail";
    }
    if (mode === "investigate" && hole.distraction
    ) { return "distraction";
    }
    if (hole.overtime && hole.joeBarkSerial % 3 === 2
    ) { return "overtime";
    }
    return null;
  }

  // Joe's recorded voice for the lines shown as his captions. Created on
  // first use; silent while muted or while the page is hidden.
  let joeVoiceInstance = null;
  function joeVoice() {
    return joeVoiceInstance ??= createJoeVoice({ muted: () => state.muted || document.hidden, level: () => joeMasterScale(state.volume) });
  }
  // Where Joe's voice comes from: his side of the listener and his range.
  // Loudness stays at the campaign voice level (see joeVoiceMix).
  function joeVoicePlacement() { const joe = state.hole.joe, player = state.player;
    return { pan: courseSoundMix(joe, player, lookBackView().angle).pan,
      distance: Math.hypot(joe.x - player.x, joe.y - player.y) };
  }

  function triggerJoeBark(mode, requestedContext = null) {
    // Subtitles only decide whether the line is shown (joeBarkVisible); Joe
    // still says it aloud with them off.
    if (state.hole.elapsed < (state.hole.nextQuietBarkAt ?? 12)) return;
    const context = requestedContext || currentJoeBarkContext(mode);
    const contextOptions = context
        ? JOE_CONTEXT_BARKS[context
          ]
        : null;
    const options = contextOptions && contextOptions.length > 0
        ? contextOptions
        : JOE_STATE_BARKS[mode];
    if (!options || options.length === 0
    ) { return;
    }
    const recentBarks = state.hole
        .joeBarkHistory;
    const freshOptions = options.filter((line) =>
          !recentBarks.includes(line));
    const candidates = freshOptions.length > 0
        ? freshOptions
        : options.filter(line => line !== recentBarks.at(-1));
    if (!candidates.length) return;
    state.hole.joeBarkSerial += 1;
    const seed = state.hole
        .joeBarkSerial * 41 + state.hole.variantIndex * 17 + (context
          ? context.length * 13
          : mode.length * 7
      ) + Math.floor(state.hole.elapsed * 3);
    const index = Math.floor(hash(seed) * candidates.length) %
      candidates.length;
    state.hole.nextQuietBarkAt = state.hole.elapsed + 35;
    state.hole.joeBark = candidates[index];
    joeVoice().say(state.hole.joeBark, joeVoicePlacement());
    state.hole.joeBarkContext = context || mode;
    recentBarks.push(state.hole.joeBark);
    if (recentBarks.length >
      JOE_BARK_HISTORY_LIMIT
    ) { recentBarks.splice(0, recentBarks.length -
          JOE_BARK_HISTORY_LIMIT);
    }
    const awardQueueSeconds = requestedContext && JOE_AWARD_QUEUED_BARK_CONTEXTS.has(requestedContext)
        ? 2.15
        : 0;
    state.hole.joeBarkTimer = (mode === "chase"
          ? 3.2
          : 2.65
      ) + awardQueueSeconds;
    state.hole.joeBarkDeferredByCollision = false;
    state.hole.joeBarkCollisionSettleTimer = 0;
    state.hole.joeBarkResumeFadeTimer = 0;
  }

  function selectJoeCaptureDialogue() { const hole = state.hole;
    const seed = state.career.captures * 97 + hole.variantIndex * 43 + Math.floor(hole.elapsed * 10) +
      hole.ballThrowsUsed * 29 + Math.round(hole.maxDetection * 100);
    const recentIds = state
        .lastJoeCaptureLineIds;
    const freshLines = JOE_CAPTURE_LINES.filter((line) =>
          !recentIds.includes(line.id));
    const availableLines = freshLines.length > 0
        ? freshLines
        : JOE_CAPTURE_LINES;
    const index = Math.floor(hash(seed) * availableLines.length) %
      availableLines.length;
    const dialogue = availableLines[index];
    state.lastJoeCaptureLineId = dialogue.id;
    recentIds.push(dialogue.id);
    writeRecord("rough-cut.level-one-defeats.v1", {ids:recentIds.slice(-JOE_CAPTURE_HISTORY_LIMIT)});
    if (recentIds.length >
      JOE_CAPTURE_HISTORY_LIMIT
    ) { recentIds.splice(0, recentIds.length -
          JOE_CAPTURE_HISTORY_LIMIT);
    }
    return { id: dialogue.id, expression: dialogue.expression, tone: dialogue.tone, lines:
        dialogue.lines.slice(), };
  }

  function announceJoeState(mode, dialogueContext = null) {
    // Plant and look before advancing. Repeated sounds in the same state
    // cannot continually stun Joe.
    const joe = state.hole.joe;
    if (joe.reactionMode !== mode) { joe.reactionMode = mode;
      joe.reactionTimer = mode === "investigate" ? .32 : mode === "chase" ? .18 : 0;
    }
    const falseRetreatSnapback = falseRetreatSnapbackActive();
    const coverShredCommit = coverShredCommitActive();
    const labels = { patrol: "STATUS: ROUTINE WALKTHROUGH", investigate: "STATUS: VERIFYING DISTURBANCE",
      search: "STATUS: FOLLOW-UP IN PROGRESS", chase: "STATUS: SCOPE ESCALATED", };
    if (state.hole.stateBannerLockTimer <= 0
    ) { state.hole.stateBanner = labels[mode] || "STATUS UPDATED";
      state.hole.stateBannerTimer = mode === "chase"
          ? 2.3
          : 1.65;
    }
    state.hole.detectionPulse = mode === "chase" ? 1 : 0.58;
    state.hole.lastKnownJoe = { x: state.hole.joe.x, y: state.hole.joe.y };
    state.hole.lastKnownJoeTimer = 5;
    if (mode === "chase") { setHoleMessage(state.hole.hasLineOfSight
          ? "JOE HAS EYES ON YOU — put solid cover between you."
          : state.hole.playerAudible
            ? "JOE HEARD YOU — stop making noise or change direction."
            : "JOE COMMITTED TO PURSUIT — break contact.", 2.4);
    }
    triggerJoeBark(mode, dialogueContext);
    const captionLabels = { patrol: "JOE RECEDING", investigate: "JOE TURNS TOWARD A SOUND",
      search: "JOE SEARCHING", chase: "JOE SURGING CLOSER", };
    const trailSearch = mode === "search" && dialogueContext === "trail";
    if (!trailSearch) { pushThreatCaption(falseRetreatSnapback
          ? "MOWER SNAPS BACK INTO YOUR ROUTE"
          : coverShredCommit
            ? "MOWER CUTS INTO YOUR HIDING LINE"
            : captionLabels[mode] || "JOE CHANGES COURSE", coverShredCommit
          ? state.hole
              .predatorTactics.target
          : state.hole.joe, mode === "chase" || falseRetreatSnapback || coverShredCommit
          ? "danger"
          : "mower", falseRetreatSnapback
          ? Math.max(0.2, state.hole
                .predatorTactics
                .timer)
          : coverShredCommit
            ? Math.max(0.2, state.hole
                  .predatorTactics
                  .timer)
          : mode === "chase"
            ? 2.8
            : 2.1, coverShredCommit
          ? "cover_shred"
          : `joe_${mode}`,
      );
      playThreatCue(mode);
    }
  }

  function escapeRoutePoint(route) { return route === "drain"
      ? DRAIN_EXIT
      : SHED_EXIT;
  }

  function escapeRouteLabel(route) { return route === "drain"
      ? "DRAIN RELEASE"
      : "SHED RELEASE";
  }

  function playEscapeFilingCue(stage) {
    const frequency = 174 + stage * 58;
    playTransientTone(frequency, frequency * 0.74, 0.12, 0.038, "square");
    playNoiseBurst(0.075, 0.018, 980 - stage * 110, "bandpass");
    if (stage === 3) { playTransientTone(348, 232, 0.22, 0.055, "square");
      playTransientTone(522, 392, 0.25, 0.032, "sine", 0.04);
      playNoiseBurst(0.12, 0.03, 640, "lowpass");
    }
  }

  function beginEscapeFiling(route) { const hole = state.hole;
    const filing = hole.escapeFiling;
    const routeOpen = route === "drain"
        ? hole.drainUnlocked
        : hole.keyCollected;
    const routePoint = escapeRoutePoint(route);
    if (!routeOpen || !nightOrderActionsComplete() || filing.active || filing.sealing || worldDistance(
        state.player, routePoint) >= routePoint.radius
    ) { return false;
    }
    recordEngagement("filing_start", {route,joeDistance:Math.round(worldDistance(hole.joe,state.player)),joeMode:hole.joe.mode,exposed:hole.hasLineOfSight});
    filing.active = true;
    filing.sealing = false;
    const entryInput = movementInput();
    const entryLength = Math.hypot(entryInput.x, entryInput.y);
    filing.entryMovement = entryLength > 0.12
      ? { x: entryInput.x / entryLength, y: entryInput.y / entryLength }
      : null;
    filing.route = route;
    filing.progress = 0;
    filing.duration = Math.max(route === "drain"
        ? 1
        : 0.72, ESCAPE_FILING_DURATION[route] -
        hole.filingReduction);
    filing.sealProgress = 0;
    filing.sealDuration = ESCAPE_SEAL_DURATION;
    filing.stage = 0;
    filing.attempts += 1;
    filing.completed = false;
    filing.capturedDuringFiling = false;
    filing.lastInterruption = null;
    filing.joeDistanceAtStart = worldDistance(hole.joe, state.player);
    hole.noise = Math.max(hole.noise, route === "drain"
        ? 0.52
        : 0.44);
    hole.joe.alert = Math.max(hole.joe.alert, 0.28);
    hole.stateBanner =
      `FINAL FILING // ${escapeRouteLabel(route)}`;
    hole.stateBannerTimer = filing.duration + 0.3;
    hole.stateBannerLockTimer = filing.duration + 0.3;
    hole.messageTimer = 0;
    addWorldEffect("filing_stamp", routePoint.x, routePoint.y, 0.8);
    playEscapeFilingCue(0);
    pushThreatCaption(route === "drain"
        ? "CULVERT RELEASE FORM CLACKS OPEN"
        : "SHED RELEASE FORM HITS THE CLIPBOARD", routePoint, "world", 2.1,
      `filing_${route}`,
    );
    triggerJoeBark(hole.joe.mode, "final_filing");
    return true;
  }

  function beginEscapeSeal() { const hole = state.hole;
    const filing = hole.escapeFiling;
    const routePoint = escapeRoutePoint(filing.route);
    filing.stage = 3;
    filing.completed = true;
    filing.active = false;
    filing.sealing = true;
    filing.sealProgress = 0;
    filing.sealDuration = ESCAPE_SEAL_DURATION;
    filing.cameraStart = { x: state.player.x, y: state.player.y, yaw: lookBackView().angle,
      pitch: state.player.pitch || 0, eye: hole.rebuild.eyeHeight || RCQuality.scale.eye, };
    loadAssetPhase("results");
    pumpAssetQueue();
    hole.ballAim = freshBallAimState();
    hole.prompt = "RELEASE AUTHORIZED";
    hole.stateBanner =
      "FILE ACCEPTED // RELEASE AUTHORIZED";
    hole.stateBannerTimer = ESCAPE_SEAL_DURATION + 0.3;
    hole.stateBannerLockTimer = ESCAPE_SEAL_DURATION + 0.3;
    addWorldEffect("filing_stamp", routePoint.x, routePoint.y, 1);
    playEscapeFilingCue(3);
    pushThreatCaption("FINAL RELEASE STAMPED", routePoint, "world", 1.2,
      `filing_seal_${filing.route}`,
    );
  }

  function cancelEscapeFiling(reason) { const hole = state.hole;
    const filing = hole.escapeFiling;
    if (!filing.active) { return false;
    }
    const interruptedRoute = filing.route;
    filing.active = false;
    filing.route = null;
    filing.progress = 0;
    filing.duration = 0;
    filing.stage = 0;
    filing.cancellations += 1;
    filing.lastInterruption = reason;
    hole.stateBanner = null;
    hole.stateBannerTimer = 0;
    hole.stateBannerLockTimer = 0;
    setHoleMessage(
      `FILING WITHDRAWN // MOVEMENT DETECTED — RETURN TO ${escapeRouteLabel(interruptedRoute)}`,
      2.5);
    playTransientTone(162, 82, 0.2, 0.045, "sawtooth");
    return true;
  }

  function updateEscapeFiling(dt) { const hole = state.hole;
    const filing = hole.escapeFiling;
    if (filing.sealing) { filing.sealProgress = Math.min(filing.sealDuration, filing.sealProgress + dt);
      if (filing.sealProgress >= filing.sealDuration
      ) { filing.sealing = false;
        completeHole(filing.route);
      }
      return;
    }
    if (!filing.active) { return;
    }
    const routePoint = escapeRoutePoint(filing.route);
    if (worldDistance(state.player, routePoint) >= routePoint.radius + 0.8
    ) { cancelEscapeFiling("LEFT_EXIT");
      return;
    }
    filing.progress = Math.min(filing.duration, filing.progress + dt);
    const nextStage = Math.min(3, Math.floor(filing.progress /
          filing.duration * 3));
    if (nextStage > filing.stage && nextStage < 3
    ) { filing.stage = nextStage;
      addWorldEffect("filing_stamp", routePoint.x, routePoint.y, 0.7);
      playEscapeFilingCue(nextStage);
    }
    if (filing.progress >= filing.duration
    ) { beginEscapeSeal();
    }
  }

  function completeHole(route) { state.hole.escapeRoute = route;
    window.RCProgression.complete("night-order",route);
    recordNightOrderReceipt(route,state.hole.nightOrderActionsCompleted,{rehearsal:Boolean((state.hole.rehearsal||state.rehearsalCareer)&&!state.hole.checkpointContinuation)});
    if (route === "drain") {
      try { localStorage.setItem("rough-cut.under-green.v1", JSON.stringify({version:1, unlocked:true, checkpoint:0, completed:false, evidence:false})); } catch {}
    }
    if (route === "shed") {
      try { localStorage.setItem("rough-cut.back-nine.v1", JSON.stringify({version:1, unlocked:true, checkpoint:0, completed:false})); } catch {}
    }
    state.hole.result = recordVictory(route);
    // Also file ranked finishes in the campaign-wide records (run-records.js); the result panel keeps its own career table.
    if (!state.hole.result.unranked && !state.hole.rehearsal) { try { recordRun('night-order', { seconds: state.hole.result.timeSeconds, closeCalls: state.hole.result.closeCalls, route, difficulty: pressureDifficulty(state.pursuitIntensity) }); } catch {} }
    syncLiveProjection(state.hole.result, false);
    state.resultIndex = 0;
    state.mode = "victory";
    state.time = 0;
    armCourseCameraBeat("victory");
    state.transitionAlpha = courseCameraBeat?.kind === "victory" ? 0 : 0.75;
    state.status = route === "drain" ? "Hole 1 escaped through drainage." : "Hole 1 survived.";
    if (!victoryCutsceneActive()) setMotorLevel(0, 36);
    playVictoryCue(route);
  }

  function emergencyAppealState() { const hole = state.hole;
    const joeDistance = worldDistance(hole.joe, state.player);
    let blockedReason = "ready";
    if (hole.appealUsed) { blockedReason = "already_used";
    } else if (!hole.changeRequestCollected
    ) { blockedReason = "no_change_request";
    } else if (hole.escapeFiling.active || hole.escapeFiling.sealing
    ) { blockedReason = "final_filing_locked";
    } else if (hole.ballAim.active || hole.ballFlight || hole.ballRoll
    ) { blockedReason = "golf_ball_committed";
    } else if (hole.distractionTimer > 0 && hole.distraction
    ) { blockedReason = "active_distraction";
    } else if (hole.joe.mode !== "chase") { blockedReason = "joe_not_chasing";
    } else if (joeDistance <
      EMERGENCY_APPEAL_MIN_DISTANCE
    ) { blockedReason = "too_close";
    } else if (joeDistance >
      EMERGENCY_APPEAL_MAX_DISTANCE
    ) { blockedReason = "too_far";
    }
    return { eligible: blockedReason === "ready", blockedReason, joeDistance, minimumDistance:
        EMERGENCY_APPEAL_MIN_DISTANCE, maximumDistance: EMERGENCY_APPEAL_MAX_DISTANCE, reviewSeconds:
        EMERGENCY_APPEAL_REVIEW_SECONDS, forfeitedBonus: CHANGE_REQUEST_BONUS,
      code: activeChangeRequest().code, };
  }

  function emergencyAppealOwnsSignalLane() { const hole = state.hole;
    return (hole.appealReviewTimer > 0 || emergencyAppealState().eligible
    );
  }

  function golfAimOwnsSignalLane() { return Boolean(state.hole?.ballAim?.active);
  }

  function practiceCorrectionOwnsSignalLane() { const drill = state.hole?.practiceDrill;
    return Boolean(practiceDrillActive() && drill.stage === "correct_aim" && drill.lastCorrection &&
      state.hole.messageTimer > 0.75 && state.hole.message.startsWith("BELL MISSED")
    );
  }

  function activeDistractionOwnsSignalLane() { return Boolean(state.hole?.distraction &&
      state.hole.distractionTimer > 0 && state.hole.messageTimer > 0.75);
  }

  function cadenceForecastHandoffOwnsSignalLane() { const forecast = state.hole?.cadenceRead?.forecast;
    return Boolean(forecast && forecast.timer >
        forecast.duration -
          CADENCE_FORECAST_HANDOFF_SECONDS
    );
  }

  function counterRouteHandoffOwnsSignalLane() { const quietSeconds =
      state.hole?.counterRouteQuietTimer || 0;
    return (quietSeconds >
      COUNTER_ROUTE_QUIET_SECONDS -
        COUNTER_ROUTE_HANDOFF_SECONDS
    );
  }

  function crosswindOwnsSignalLane() { return Boolean(state.hole?.crosswind
        ?.presentationTimer > 0);
  }

  function nerveHoldOwnsSignalLane() { const nerve = state.hole?.nerveHold;
    return Boolean(nerve && (nerve.active || nerve.exitWindow >
          NERVE_EXIT_WINDOW_SECONDS -
            NERVE_EXIT_HANDOFF_SECONDS
      )
    );
  }

  function cutTraceScanOwnsSignalLane() { const hole = state.hole;
    const candidateId = hole?.cutTraceCandidateId;
    return Boolean(hole?.focus && candidateId !== null && candidateId !== undefined &&
      hole.cutTraceProgress > 0 && hole.cutTraceProgress <
        CUT_TRACE_SCAN_SECONDS && !hole.cutTraceLoggedIds.includes(candidateId)
    );
  }

  function cutTraceMemoryHandoffOwnsSignalLane() { return Boolean(state.hole?.cutTraceMemory &&
      !state.hole
        .cutTraceMemory.resolved && state.hole
        .cutTracePresentationTimer > 0);
  }

  function cutTraceOwnsSignalLane() { return (cutTraceScanOwnsSignalLane() ||
      cutTraceMemoryHandoffOwnsSignalLane()
    );
  }

  function listeningSearchReadOwnsSignalLane() { return Boolean(state.hole &&
      listeningSearchRead().active);
  }

  function deliveryAwardDeferredByCriticalFocus() { const hole = state.hole;
    return Boolean(hole?.escapeFiling?.active || hole?.escapeFiling?.sealing ||
      emergencyAppealOwnsSignalLane() || hole?.statusRequest?.active || golfAimOwnsSignalLane() ||
      activeDistractionOwnsSignalLane() || cadenceForecastHandoffOwnsSignalLane() ||
      counterRouteHandoffOwnsSignalLane() || crosswindOwnsSignalLane() || nerveHoldOwnsSignalLane() ||
      cutTraceOwnsSignalLane() || (hole?.trailWarningTimer > 0 && hole?.trailChain > 0
      ) || hole?.joe?.mode === "chase"
    );
  }

  function joeDialogueOwnsSignalLane() { return Boolean(state.subtitles && state.hole?.joeBark &&
      state.hole.joeBarkTimer > 0 && !joeBarkCollisionDeferralActive() && !state.hole.tutorialVisible &&
      state.hole.messageTimer <= 0.75);
  }

  /**
   * Keeps optional dialogue out of the local correction lane through active
   * rejection and its short visible release echo, not collision memory.
   */
  function collisionContactOwnsDialogueLane() { return Boolean(collisionContactActivelyRefreshed() ||
      collisionReleaseEchoActive());
  }

  /**
   * Keeps a preserved bark quiet until collision contact has stayed clear
   * long enough that repeated glancing impacts cannot make it chatter.
   */
  function joeBarkCollisionDeferralActive() { return Boolean(collisionContactOwnsDialogueLane() ||
      state.hole?.joeBarkDeferredByCollision);
  }

  function joeBarkVisible() { const hole = state.hole;
    if (!state.subtitles || !hole?.joeBark || hole.joeBarkTimer <= 0 ||
      joeBarkCollisionDeferralActive() || hole.tutorialVisible || hole.riskAward || hole.deliveryAward ||
      hole.escapeFiling.sealing
    ) { return false;
    }
    return !["trail_evidence", "emergency_appeal", "status_request", "golf_aim", "practice_correction",
      "nerve_hold", "cut_trace", "listening_search", "cadence_read"].includes(
      activeHudPresentationFocus());
  }

  function activateEmergencyAppeal() { const appeal = emergencyAppealState();
    if (!appeal.eligible) { return false;
    }
    const hole = state.hole;
    const document = { x: clamp(state.player.x -
          Math.cos(state.player.heading) * 2.2, -COURSE_MAX_X, COURSE_MAX_X), y: clamp(state.player.y -
          Math.sin(state.player.heading) * 2.2, 4, COURSE_LENGTH), code: appeal.code, age: 0, duration:
        EMERGENCY_APPEAL_REVIEW_SECONDS, };
    hole.changeRequestCollected = false;
    hole.appealUsed = true;
    hole.appealDocument = document;
    hole.appealReviewTimer = EMERGENCY_APPEAL_REVIEW_SECONDS;
    hole.appealActivationDistance = appeal.joeDistance;
    hole.appealWindowWasEligible = false;
    hole.distraction = { x: document.x, y: document.y, kind: "appeal", code: document.code, };
    hole.distractionTimer = EMERGENCY_APPEAL_REVIEW_SECONDS;
    hole.lastSeenPlayer = { x: document.x, y: document.y, };
    hole.trailTarget = null;
    hole.trailApproachTimer = 0;
    hole.lostSightTimer = 0;
    hole.chaseClosestDistance = Infinity;
    hole.joe.mode = "investigate";
    hole.previousJoeMode = "investigate";
    hole.joe.alert = Math.max(0.46, hole.joe.alert - 0.08);
    hole.detection = Math.min(hole.detection, 0.48);
    hole.detectionWarning = false;
    hole.tensionDirector.pendingIntercept = null;
    hole.tensionDirector.reliefSeconds = Math.max(hole.tensionDirector.reliefSeconds,
        EMERGENCY_APPEAL_REVIEW_SECONDS + 1.4);
    hole.tensionDirector.beatTimer = Math.max(hole.tensionDirector.beatTimer,
        EMERGENCY_APPEAL_REVIEW_SECONDS + 2);
    hole.stateBanner =
      `EMERGENCY APPEAL FILED // ${document.code} FORFEITED`;
    hole.stateBannerTimer = 3.1;
    hole.stateBannerLockTimer = 3.1;
    setHoleMessage(
      `JOE MUST REVIEW ${document.code} — the +${CHANGE_REQUEST_BONUS} evidence bonus is gone. Move now.`,
      3.8);
    addWorldEffect("emergency_appeal", document.x, document.y, 2.4);
    playEmergencyAppealCue();
    pushThreatCaption("JOE STOPS TO REVIEW THE SCOPE", document, "world", 3, "emergency_appeal");
    announceJoeState("investigate", "change_request");
    return true;
  }

  function updateEmergencyAppealWindow() { const hole = state.hole;
    const appeal = emergencyAppealState();
    if (appeal.eligible && !hole.appealWindowWasEligible && !hole.appealWindowSeen
    ) { hole.appealWindowSeen = true;
      hole.stateBanner =
        "EMERGENCY APPEAL READY // FORFEIT EVIDENCE TO BREAK PURSUIT";
      hole.stateBannerTimer = 2.5;
      hole.stateBannerLockTimer = 2.5;
      setHoleMessage(
        `APPEAL WINDOW — file ${appeal.code} now to force a ${appeal.reviewSeconds.toFixed(1)}s review, but lose +${appeal.forfeitedBonus}.`,
        3.4);
      playUiTone(392, 0.08, 0.026);
    }
    hole.appealWindowWasEligible = appeal.eligible;
  }

  function statusRequestCanIssue() { const hole = state.hole;
    const request = hole.statusRequest;
    return Boolean(hole.overtime && !request.issued && !request.resolved && state.player.y >=
        request.triggerY && hole.elapsed >= 22 && hole.joe.mode !== "chase" && hole.detection < 0.48 &&
      hole.noise < 0.62 && !hole.escapeFiling.active && !hole.escapeFiling.sealing &&
      !hole.ballAim.active && !hole.ballFlight && !hole.ballRoll && !hole.distraction &&
      hole.distractionTimer <= 0 && hole.appealReviewTimer <= 0 && !hole.riskAward &&
      !hole.deliveryAward && hole.crosswind.phase === "calm" && !hole.tensionDirector
        .pendingIntercept && !hole.tutorialVisible && !suspenseProtected() &&
      // Resolve the current position, not the prior frame's cached prompt.
      // A new remote demand must not steal Use from a station or discovery.
      !courseInteractionPromptPresentation().owner?.targetId
    );
  }

  function issueStatusRequest() { const hole = state.hole;
    const request = hole.statusRequest;
    request.issued = true;
    request.active = true;
    request.resolved = false;
    request.outcome = null;
    request.timer = request.duration;
    request.responding = false;
    request.responseProgress = 0;
    request.urgentCuePlayed = false;
    request.issuedAt = hole.elapsed;
    triggerJoeBark(hole.joe.mode, "status_request");
    request.joeLine = hole.joeBark;
    hole.stateBanner =
      `${request.label} // ACKNOWLEDGE OR EXPECT ESCALATION`;
    hole.stateBannerTimer = 2.8;
    hole.stateBannerLockTimer = 2.8;
    setHoleMessage(
      `${request.code} — acknowledge and hold still for ${request.responseDuration.toFixed(2)}s, or keep moving and let Joe search your sector.`,
      4.6);
    hole.detectionPulse = Math.max(hole.detectionPulse, 0.42);
    playStatusRequestCue(false);
  }

  function beginStatusResponse() { const request = state.hole.statusRequest;
    if (!request.active) { return false;
    }
    if (!request.responding) { request.responding = true;
      request.responseProgress = 0;
      state.hole.stateBanner =
        "SUBMITTING STATUS // HOLD POSITION";
      state.hole.stateBannerTimer = 1.7;
      state.hole.stateBannerLockTimer = 1.7;
      setHoleMessage("STATUS DRAFT OPEN — movement cancels the response; the deadline keeps running.",
        2.2);
      playUiTone(330, 0.08, 0.024);
    }
    return true;
  }

  function statusRequestLocation(gridSize) { return { x: clamp(Math.round(state.player.x / gridSize,
        ) * gridSize, -COURSE_MAX_X, COURSE_MAX_X), y: clamp(Math.round(state.player.y / gridSize,
        ) * gridSize, 4, COURSE_LENGTH), };
  }

  function resolveStatusAcknowledged() { const hole = state.hole;
    const request = hole.statusRequest;
    const location = statusRequestLocation(14);
    request.active = false;
    request.resolved = true;
    request.responding = false;
    request.responseProgress = request.responseDuration;
    request.outcome = "acknowledged";
    request.location = location;
    request.resolvedAt = hole.elapsed;
    hole.distraction = { ...location, kind: "status_ack", code: request.code, searchSeconds: 2.8, };
    hole.distractionTimer = STATUS_ACK_PING_SECONDS;
    hole.lastSeenPlayer = { ...location, };
    hole.joe.mode = "investigate";
    hole.joe.alert = Math.max(hole.joe.alert, 0.34);
    hole.detection = Math.max(hole.detection, 0.2);
    hole.tensionDirector.pressure = clamp(hole.tensionDirector.pressure + 0.05, 0, 1);
    awardDeliveryBeat("STATUS ACKNOWLEDGED", 115);
    hole.stateBanner =
      "STATUS ACKNOWLEDGED // ROUGH LOCATION SHARED";
    hole.stateBannerTimer = 2.7;
    hole.stateBannerLockTimer = 2.7;
    setHoleMessage(
      "STATUS ACCEPTED — you kept control, but the check-in shared your rough grid. Leave it.", 3.6);
    addWorldEffect("status_ack", location.x, location.y, 2.2);
    playStatusResolveCue(false);
    announceJoeState("investigate", "status_request");
  }

  function resolveStatusEscalated() { const hole = state.hole;
    const request = hole.statusRequest;
    const location = statusRequestLocation(8);
    request.active = false;
    request.resolved = true;
    request.responding = false;
    request.outcome = "escalated";
    request.location = location;
    request.resolvedAt = hole.elapsed;
    hole.distraction = { ...location, kind: "status_escalation", code: request.code, searchSeconds: 5.6,
    };
    hole.distractionTimer = STATUS_ESCALATION_PING_SECONDS;
    hole.lastSeenPlayer = { ...location, };
    hole.joe.mode = "investigate";
    hole.joe.alert = Math.max(hole.joe.alert, 0.64);
    hole.detection = Math.max(hole.detection, 0.44);
    hole.tensionDirector.pressure = clamp(hole.tensionDirector.pressure + 0.18, 0, 1);
    hole.horrorDirector.fogSurgeSeconds = Math.max(hole.horrorDirector
          .fogSurgeSeconds, 3.8);
    hole.stateBanner =
      "STAKEHOLDER ESCALATION // JOE HAS YOUR SECTOR";
    hole.stateBannerTimer = 3.2;
    hole.stateBannerLockTimer = 3.2;
    setHoleMessage(
      "STATUS MISSED — Joe escalated the silence into a precise sector search. Break away now.", 4);
    addWorldEffect("status_escalation", location.x, location.y, 3);
    playStatusResolveCue(true);
    announceJoeState("investigate", "status_request");
  }

  function supersedeStatusRequest() { const request = state.hole.statusRequest;
    request.active = false;
    request.resolved = true;
    request.responding = false;
    request.outcome = "superseded_by_pursuit";
    request.resolvedAt = state.hole.elapsed;
    setHoleMessage("STATUS REQUEST CLOSED — direct pursuit superseded the check-in.", 1.8);
  }

  function updateStatusRequest(dt, moving) { const hole = state.hole;
    const request = hole.statusRequest;
    if (!request.issued) { if (statusRequestCanIssue()) { issueStatusRequest();
      }
      return;
    }
    if (!request.active) { return;
    }
    if (hole.joe.mode === "chase") { supersedeStatusRequest();
      return;
    }
    request.timer = Math.max(0, request.timer - dt);
    if (request.timer <= 2 && !request.urgentCuePlayed
    ) { request.urgentCuePlayed = true;
      playStatusRequestCue(true);
    }
    if (request.responding) { if (moving) { request.responding = false;
        request.responseProgress = 0;
        request.responseCancels += 1;
        hole.stateBanner =
          "STATUS DRAFT CANCELLED // DEADLINE CONTINUES";
        hole.stateBannerTimer = 1.7;
        hole.stateBannerLockTimer = 1.7;
        setHoleMessage("MOVEMENT CANCELLED THE UPDATE — stop and interact again, or accept escalation.",
          2.4);
        playUiTone(196, 0.1, 0.025);
      } else { request.responseProgress = Math.min(request.responseDuration, request.responseProgress +
              dt);
        if (request.responseProgress >= request.responseDuration
        ) { resolveStatusAcknowledged();
          return;
        }
      }
    }
    if (request.timer <= 0) { resolveStatusEscalated();
    }
  }

  function collectChangeRequest(request) { const hole = state.hole;
    if (hole.changeRequestCollected || hole.appealUsed || !request
    ) { return false;
    }
    hole.changeRequestCollected = true;
    completeFieldInteraction();
    hole.noise = Math.max(hole.noise, 0.36);
    hole.joe.alert = Math.max(hole.joe.alert, 0.34);
    hole.detectionPulse = Math.max(hole.detectionPulse, 0.34);
    hole.stateBanner =
      `UNFILED CHANGE SECURED // BANK +${CHANGE_REQUEST_BONUS} OR APPEAL`;
    hole.stateBannerTimer = 3;
    hole.stateBannerLockTimer = 3;
    awardDeliveryBeat("CHANGE REQUEST SECURED", 180);
    setHoleMessage(
      `${request.code} SECURED — BANK +${CHANGE_REQUEST_BONUS} AT AN EXIT, OR USE NEAR JOE TO FORCE REVIEW.`,
      4.4);
    addWorldEffect("change_request", request.x, request.y, 1.9);
    playChangeRequestCue();
    pushThreatCaption("PAPERWORK SNAPS IN THE WIND", request, "world", 2, "change_request");
    triggerJoeBark(hole.joe.mode, "change_request");
    return true;
  }

  function clearSprintReview(review) { const hole = state.hole;
    if (!review || sprintReviewCleared(review)
    ) { return false;
    }
    const previousBalls = hole.golfBalls;
    const choice = sprintReviewCommitment(review);
    hole.reviewsCleared.push(review.id);
    hole.reviewRewards += 1;
    hole.stationFeedback = {id:review.id,startedAt:hole.elapsed,duration:1.2};
    hole.filingReduction = hole.reviewsCleared.length * SPRINT_REVIEW_FILING_REDUCTION;
    hole.reviewRewardChoices.push({ id: review.id, reward: choice.reward });
    recordEngagement("review", {id:review.id,reward:choice.reward});
    if (choice.reward === "lights_out") {
      // One pending charge; collecting during an active blackout refreshes it.
      if (hole.reviewLightsOutTimer > 0) hole.reviewLightsOutTimer = REVIEW_LIGHTS_OUT_DURATION;
      else hole.engagement.blackoutArmed = true;
      updateEngagement(0);
    } else { hole.golfBalls = Math.min(golfBallCapacity(), hole.golfBalls + 1);
      if (hole.golfBalls === previousBalls) { hole.reviewBallReserve = Math.min(
          activeSprintReviews().length, (hole.reviewBallReserve || 0) + 1);
      }
    }
    hole.detection = Math.max(0, hole.detection - 0.12);
    hole.noise = Math.max(hole.noise, 0.5);
    hole.joe.alert = Math.max(hole.joe.alert, 0.34);
    hole.stateBanner =
      `SUPPLIES CLAIMED // ${choice.reward === "lights_out" ? "BLACKOUT READY" : "+1 BALL"}`;
    hole.stateBannerTimer = 3;
    hole.stateBannerLockTimer = 3;
    awardDeliveryBeat("SPRINT REVIEW CLEARED", 125);
    setHoleMessage(choice.reward === "lights_out"
        ? `SUPPLIES CLAIMED — ${REVIEW_LIGHTS_OUT_DURATION}s blackout saved for your next lit crossing. One charge; Joe heard the bell.`
        : hole.golfBalls > previousBalls
        ? `SUPPLIES CLAIMED — golf ball restored, filing shortened, and Joe heard the supply locker.`
        : `SUPPLIES CLAIMED — +1 reserve ball for your next shot. Faster filing; Joe heard the bell.`,
      3.8);
    addWorldEffect("filing_stamp", review.x, review.y, 1.2);
    playEscapeFilingCue(Math.min(2, hole.reviewsCleared.length));
    pushThreatCaption("SUPPLY LOCKER CLACKS", review, "world", 2.2,
      `sprint_review_${review.id}`,
    );
    if (hole.joe.mode !== "chase"
    ) { hole.distraction = { x: review.x, y: review.y, };
      hole.distractionTimer = 2.6;
      hole.joe.mode = "investigate";
      announceJoeState("investigate", "sprint_review");
    } else { triggerJoeBark(hole.joe.mode, "sprint_review");
    }
    return true;
  }

  function joeBacklogCourse() { return { objectives: NIGHT_ORDER_ACTIONS, key: activeKeyPoint(),
      sprinkler: activeSprinklerPoint(), shedExit: SHED_EXIT, drainExit: DRAIN_EXIT, };
  }

  function ensureJoeBrain(hole = state.hole) { const joe = hole.joe;
    joe.brain ||= RCJoeNavigation.fresh();
    joe.brain.roam ||= RCJoeNavigation.freshPatrol(joe.patrolSeed || 1);
    if (joe.restoredBacklog) { joe.brain.backlog = structuredClone(joe.restoredBacklog);
      delete joe.restoredBacklog;
    }
    joe.brain.backlog ||= RCJoeNavigation.freshBacklog();
    return joe.brain;
  }

  function completeNightOrderAction(action, preparedQuiet = false, worked = false, chosenCover = null) {
    const hole = state.hole;
    if (!action || nightOrderActionCompleted(action)
    ) { return false;
    }
    if (!preparedQuiet && !worked) {
      // Holding Use works the station across 3 saved beat checkpoints.
      if (!hole.quietLog) { const work = STATION_WORK[action.id];
        const quiet = action.id !== "audit-bell" && stationPlan(action).active;
        const banked = Math.min(STATION_WORK_BEATS - 1, hole.stationBeats?.[action.id] || 0);
        const duration = quiet ? work.quietSeconds : work.seconds;
        // A cover picked from the release-review choice outlasts the timed work.
        const cover = action.id === "release-review" && hole.rebuild.explicitChoice != null ? (hole.rebuild.explicitChoice ? "hedge" : "cart") : null;
        hole.quietLog = { id: action.id, quiet, progress: duration * banked / STATION_WORK_BEATS, duration, beats: banked, cover, choiceCommitted: hole.rebuild.explicitChoice != null };
      }
      return true;
    }
    hole.nightOrderActionsCompleted.push(action.id);
    recordNightfallCheck(hole.engagement.experience.nightfall,action.id,hole.elapsed);
    hole.nightOrderActivation = { id: action.id, timer: 1.45, duration: 1.45, };
    if (action.id === "release-review") hole.engagement.releaseCover = chosenCover ?? (hole.crouched ? "hedge" : "cart");
    const stationChoice = stationPlan(action);
    recordEngagement("station", {id:action.id, quiet:preparedQuiet, cover:fieldBreakawayTarget(action)?.coverId, signal:stationChoice.signalSeconds});
    hole.lastStationChoice = { id: action.id, ...stationChoice };
    const divertedRelease = action.id === "release-review" && stationChoice.active;
    queueObjectiveAftermath(action, preparedQuiet || divertedRelease);
    if (preparedQuiet || divertedRelease) { hole.quietLog = null;hole.rebuild.forcedCrouch=false;
      hole.phase = nightOrderActionsComplete() ? "secure_exit_access" : "field_checks";
      const clean = hole.fieldSignalBreakaway;
      clean.attempts += 1;
      if (!clean.completed.includes(action.id)) clean.completed.push(action.id);
      clean.lastOutcome = { sourceId: action.id, completed: true, reason: divertedRelease ? "remote_diversion" : "quiet_filing", quietSeconds: preparedQuiet ? QUIET_LOG_DURATION : 0 };
      clean.rewardTimer = 2.65;
      clean.rewardMessage = divertedRelease ? "RELEASE SIGNED — Joe is still checking your lure. Head for your exit." : "FILED UNHEARD — no signal, no retreat. Choose your next route.";
      awardDeliveryBeat(divertedRelease ? "DIVERTED RELEASE" : "QUIET FIELD LOG", FIELD_SIGNAL_BREAKAWAY_BONUS);
      completeFieldInteraction(true);
      // Leave any existing investigation intact; quiet filing does not erase evidence.
      showTacticalPayoff(divertedRelease ? "diverted_release" : "quiet_log", divertedRelease ? "SIGNED UNDER COVER" : "FILED UNHEARD", "NO SIGNAL // MOVE ON");
      setHoleMessage(clean.rewardMessage, 3.2);
      addWorldEffect("filing_stamp", action.x, action.y, 1.2);
      return true;
    }
    const completed = completedNightOrderActionCount();
    const allComplete = nightOrderActionsComplete();
    const brain = ensureJoeBrain(hole);
    RCJoeNavigation.noteObjective(brain, action.id, "loud_signal", hole.elapsed);
    const knownCompleted = brain.backlog.completed.length;
    if ([2, 3].includes(knownCompleted)) sendJoeAhead(knownCompleted);
    completeFieldInteraction(true);
    hole.joe.alert = Math.max(hole.joe.alert, 0.5 + completed * 0.08);
    hole.distraction = { x: action.x, y: action.y, kind: "field_action", sourceId: action.id,
      sourceLabel: action.shortLabel, signalColor: action.color, };
    hole.searchContext = null;
    hole.distractionTimer = stationChoice.signalSeconds;
    hole.fieldSignalBreakaway.sourceId = action.id;
    hole.fieldSignalBreakaway.quietSeconds = 0;
    hole.fieldSignalBreakaway.quietReady = false;
    hole.lastSeenPlayer = { x: action.x, y: action.y, };
    hole.suspicionTarget = null;
    hole.joe.patrolCustomTarget = null;
    if (hole.joe.mode !== "chase") { hole.joe.mode = "investigate";
      announceJoeState("investigate", action.barkContext);
    }
    hole.phase = allComplete
      ? "secure_exit_access"
      : "field_checks";
    hole.stateBanner = `CHECK ${completed}/${NIGHT_ORDER_ACTIONS.length} COMPLETE // ${action.shortLabel}`;
    hole.stateBannerTimer = 3.2;
    const handoffAction = objectiveActionHudSummary({ includeTacticalOverride: false, });
    const completionMessage = `${action.shortLabel} FILED — CHECK ${completed}/${NIGHT_ORDER_ACTIONS.length} COMPLETE.`;
    const breakaway = fieldBreakawayTarget(action);
    const routedCompletionMessage =
      `${completionMessage} ${stationChoice.reward || `REACH ${breakaway.coverLabel}.`}`;
    hole.nightOrderHandoff = { timer: 3.2, duration: 3.2, bannerText: hole.stateBanner, messageText:
        routedCompletionMessage, completed, sourceId: action.id, required: NIGHT_ORDER_ACTIONS.length,
      allComplete, nextText:
        `BREAK SIGNAL // ${breakaway.coverLabel}`,
      nextPhase: "field_signal_breakaway", nextTargetId:
        `field-signal-break-${action.id}`,
      resumeText:
        `THEN // ${handoffAction.text}`,
      resumePhase: handoffAction.phase, resumeTargetId: handoffAction.targetId, color: "#e1ad59", };
    setHoleMessage(routedCompletionMessage, 3.6);
    addWorldEffect("sound", action.x, action.y, stationChoice.signalSeconds);
    playNightOrderActionCue(action);
    pushThreatCaption(
      `${action.completionLabel}; JOE HEARD IT`,
      action, "danger", 2.8,
      `night_order_${action.id}`,
    );
    triggerJoeBark(hole.joe.mode, action.barkContext);
    return true;
  }

  function interactWithCourse() { if (state.mode !== "first_hole") { return;
    }
    // Read the current device state even when C/LB and Use arrive in one frame.
    state.hole.crouched = state.hole.rebuild.explicitChoice ?? crouchHeld();
    if (state.hole.quietLog || state.hole.escapeFiling.sealing || state.hole.escapeFiling.active ||
        state.hole.ballAim.active || state.hole.ballFlight || state.hole.ballRoll) { return;
    }
    if (state.hole.rebuild.lab==="calibration") {
      if(worldDistance(state.player,CALIBRATION_MARKER)<12){state.hole.rebuild.markerReached=true;playPickupCue();}return;
    }
    if (activateEmergencyAppeal()) { return;
    }
    if (beginStatusResponse()) { return;
    }
    const key = activeKeyPoint();
    const sprinkler = activeSprinklerPoint();
    const changeRequest = activeChangeRequest();
    const shed = SHED_EXIT;
    const drain = DRAIN_EXIT;
    const nearestBall = nearestRecoverableBall();
    const nearbyAction = nearbyNightOrderAction();

    if (nearbyAction && completeNightOrderAction(nearbyAction.action)
    ) { return;
    }

    if (!state.hole.keyCollected && (worldDistance(state.player, key) < key.radius && interactionVisible(key))) {
      state.hole.keyCollected = true;
      state.hole.phase = "return_to_shed";
      const keyHeard = worldDistance(state.hole.joe, key) < 145 || state.hole.hasLineOfSight;
      if (keyHeard) {
        RCJoeNavigation.noteExitPrep(ensureJoeBrain(state.hole), "shed", "key_heard", state.hole.elapsed);
        state.hole.joe.alert = Math.max(state.hole.joe.alert, 0.38);
      }
      completeFieldInteraction(true);
      setHoleMessage(keyHeard ? "KEY ACQUIRED — Joe heard that." : "KEY ACQUIRED — walk so the ring does not carry.", 3.2);
      addWorldEffect("pickup", key.x, key.y, 1.7);
      playPickupCue();
      pushThreatCaption("METAL KEY RINGS OUT", key, "world", 2.2, "key_pickup");
      if (keyHeard) { triggerJoeBark(state.hole.joe.mode, "key_pickup");
      }
      return;
    }

    if (!state.hole.sprinklerUsed && (worldDistance(state.player, sprinkler) < sprinkler.radius && interactionVisible(sprinkler))) {
      state.hole.sprinklerUsed = true;
      state.hole.sprinklerSoakTimer = SPRINKLER_SOAK_SECONDS;
      state.hole.drainUnlocked = true;
      if (!state.hole.keyCollected) { state.hole.phase = "drain_open";
      }
      RCJoeNavigation.noteExitPrep(ensureJoeBrain(state.hole), "drain", "sprinkler_erupted", state.hole.elapsed);
      completeFieldInteraction(true);
      state.hole.distraction = { x: 104, y: 178 };
      state.hole.distractionTimer = 5.5;
      state.hole.joe.mode = "investigate";
      announceJoeState("investigate", "sprinkler");
      state.hole.lastSeenPlayer = { ...state.hole.distraction };
      state.hole.stateBanner =
        "SPRINKLERS LIVE // QUIET WATER, LASTING TRACKS";
      state.hole.stateBannerTimer = 3.2;
      setHoleMessage("PRESSURE RELEASED — Wet turf muffles steps and bogs Joe, but footprints last.", 4.2,
      );
      addWorldEffect("sprinkler", sprinkler.x, sprinkler.y, 5.5);
      addWorldEffect("drain_open", drain.x, drain.y, 3.2);
      playSprinklerCue();
      playDrainUnlockCue();
      pushThreatCaption("SPRINKLERS ERUPT; CULVERT GRINDS OPEN", sprinkler, "world", 3, "sprinkler_drain",
      );
      return;
    }

    if (state.hole.keyCollected && (worldDistance(state.player, shed) <
        shed.radius && interactionVisible(shed))
    ) { if (!nightOrderActionsComplete()) { const remaining = NIGHT_ORDER_ACTIONS.length -
          completedNightOrderActionCount();
        presentInteractionRejection("maintenance-shed", "CHECKS OPEN",
          `SHED FILE BLOCKED — ${remaining} FIELD CHECK${remaining === 1 ? "" : "S"} REMAIN.`,
        );
        playDoorRattle();
        return;
      }
      beginEscapeFiling("shed");
      return;
    }

    if (state.hole.drainUnlocked && (worldDistance(state.player, drain) <
        drain.radius && interactionVisible(drain))
    ) { if (!nightOrderActionsComplete()) { const remaining = NIGHT_ORDER_ACTIONS.length -
          completedNightOrderActionCount();
        presentInteractionRejection("drain-exit", "CHECKS OPEN",
          `DRAIN FILE BLOCKED — ${remaining} FIELD CHECK${remaining === 1 ? "" : "S"} REMAIN.`,
        );
        playDoorRattle();
        return;
      }
      beginEscapeFiling("drain");
      return;
    }

    if (changeRequestEnabled(state.hole) && !state.hole.changeRequestCollected &&
      !state.hole.appealUsed && (worldDistance(state.player, changeRequest,
      ) < changeRequest.radius && interactionVisible(changeRequest))
    ) { collectChangeRequest(changeRequest);
      return;
    }

    if (nearestBall.ball && nearestBall.distance <
        BALL_RECOVERY_RADIUS && interactionVisible({...nearestBall.ball,interactionHeight:.06},BALL_RECOVERY_RADIUS)
    ) { recoverGolfBall(nearestBall.ball);
      return;
    }

    const nearbyReview = nearbySprintReview();
    if (nearbyReview) { clearSprintReview(nearbyReview);
      completeFieldInteraction(true);
      return;
    }

    if ((worldDistance(state.player, shed) <
      shed.radius && interactionVisible(shed))
    ) { const presented = presentInteractionRejection("maintenance-shed", "LOCKED",
          `SHED LOCKED — ${activeRunVariant().keyHint}.`,
        );
      state.hole.phase = "find_key";
      if (presented) { playDoorRattle();
      }
      return;
    }

    if ((worldDistance(state.player, drain) <
      drain.radius && interactionVisible(drain))
    ) { const presented = presentInteractionRejection("drain-exit", "SEALED",
          "DRAIN SEALED — open the drain valve to release pressure.");
      if (presented) { playDoorRattle();
      }
      return;
    }
    const activeTimer=state.hole.engagement.experience.timer;
    if(activeTimer && worldDistance(state.player,activeTimer)<12 && interactionVisible(activeTimer,12))return;
    const timer = nearbyMaintenanceTimer();
    const note = nearbyFieldNote();
    const filedStation = NIGHT_ORDER_ACTIONS.find(action => nightOrderActionCompleted(action) &&
      worldDistance(state.player, action) < action.radius && interactionVisible(action));
    if (timer) windMaintenanceTimer(timer);
    else if(nearbyCourseCircuit())tripCourseCircuit(nearbyCourseCircuit());
    else if (note) collectFieldNote(note);
    else if (filedStation) setHoleMessage(`${filedStation.shortLabel} ALREADY FILED — ${completedNightOrderActionCount()}/${NIGHT_ORDER_ACTIONS.length} checks complete.`, 2.2);
    else if(worldDistance(state.player,TEE_PRACTICE_TARGET)<24&&interactionVisible(TEE_PRACTICE_TARGET,24)){
      setHoleMessage(practiceDrillActive()?inputCopy(`PRACTICE TARGET — hold ${keyboardBindingLabel("chip")}, aim and release. Land the ball inside the ring.`,"PRACTICE TARGET — hold X, aim and release into the ring.","PRACTICE TARGET — hold CHIP, aim and release into the ring."):state.hole.practiceDrill.completed||state.hole.practiceDrill.stage==="already_learned"?"PRACTICE COMPLETE — follow the path to the Audit Bell.":"PRACTICE CLOSED — the optional lesson was skipped. Follow the path to the Audit Bell.",2.6);
    }else setHoleMessage("Face the object and move within reach.",1.2);
  }


  function worldMarkerPlacement(point, interactionRadius = null) { const markerWidth =
      interactionRadius !== null
        ? INTERACTABLE_EDGE_CARD_WIDTH
        : 148;
    const safeGutter = FIELD_MARKER_SAFE_GUTTER;
    const markerPadding = markerWidth * 0.5 + safeGutter;
    const safeRegion = state.mode === "first_hole"
        ? "canvas_left_to_course_map"
        : "canvas";
    const rightBoundary = state.mode === "first_hole"
        ? COURSE_MAP_X - safeGutter
        : WIDTH - safeGutter;
    const maximumX = Math.max(markerPadding, rightBoundary - markerWidth * 0.5);
    const leftProtectedCenter = SECONDARY_HUD_RIGHT + safeGutter + markerWidth * 0.5;
    const rightProtectedCenter = rightBoundary -
      markerWidth * 0.5;
    const x = clamp(point.x, markerPadding, maximumX);
    const y = point.x <
        leftProtectedCenter && point.y < 370
        ? 414
        : point.x >
              rightProtectedCenter && point.y < 430
          ? 454
          : point.y;
    return { x, y, width: markerWidth, safeGutter, safeRegion, rightBoundary, edgeDirection:
        point.x < markerPadding
          ? "left"
          : point.x > maximumX
            ? "right"
            : "none", fullyInsideCanvas: x - markerWidth * 0.5 >= safeGutter && x + markerWidth * 0.5 <=
          WIDTH - safeGutter, fullyInsideFieldRegion: x - markerWidth * 0.5 >= safeGutter &&
        x + markerWidth * 0.5 <= rightBoundary, fullyClearOfCourseMap: state.mode !== "first_hole" ||
        x + markerWidth * 0.5 <= COURSE_MAP_X - safeGutter, };
  }

  /**
   * Blends an interactable from its protected edge card into its centered
   * world prop only after it clears the HUD and map safety regions. The blend
   * follows player position rather than time, so the presentation cannot lag
   * behind the authoritative world anchor.
   */
  function worldInteractablePresentation(point) { const transitionWidth = INTERACTABLE_HANDOFF_WIDTH;
    const leftCanvasClearance = point.x - 76;
    const rightCanvasClearance = WIDTH - 76 - point.x;
    const leftHudClearance = Math.max(point.x -
        INTERACTABLE_LEFT_SAFE_CENTER, point.y - 370);
    const rightHudClearance = Math.max(INTERACTABLE_RIGHT_SAFE_CENTER -
        point.x, point.y - 430);
    const centerSafetyClearance = Math.min(leftCanvasClearance, rightCanvasClearance, leftHudClearance,
        rightHudClearance);
    const blendProgress = smoothstep(centerSafetyClearance /
          transitionWidth);
    const mode = blendProgress <= 0.01
        ? "edge"
        : blendProgress >= 0.99
          ? "centered"
          : "handoff";
    const protectedLane = point.y < 370 && leftHudClearance <= centerSafetyClearance + 0.01
        ? "left_secondary_hud"
        : point.y < 430 && rightHudClearance <= centerSafetyClearance + 0.01
          ? "right_course_map"
          : null;
    const directionCue = mode === "handoff" && protectedLane === "right_course_map"
        ? { direction: "right", alpha: smoothstep((0.55 - blendProgress) /
                0.55), }
        : null;
    return { mode, centeredPanelAlpha: mode === "centered" ? 1 : 0, edgeMarkerAlpha:
        mode === "edge" ? 1 : 0, morphPanelAlpha: mode === "handoff" ? 1 : 0, propAlpha: blendProgress,
      blendProgress, protectedLane, directionCue, safePanelRegion: { left: SECONDARY_HUD_RIGHT +
          FIELD_MARKER_SAFE_GUTTER, right: COURSE_MAP_X -
          FIELD_MARKER_SAFE_GUTTER, }, centerSafetyClearance, transitionWidth, };
  }

  /**
   * Fits a marker's complete directional label inside its authored card so
   * long exit names and three-digit distances retain the shared edge gutter.
   */
  function worldMarkerLabelPresentation(label, placement, interactionRadius = null, distance = null) {
    const compact = gameplayReadability().compact;
    if (compact) {
      // The HUD carries the full objective name; local markers carry a short,
      // readable identity instead of shrinking a sentence over distant art.
      const shortLabels = { "MAINTENANCE SHED": "SHED EXIT", "SHED KEY": "KEY",
        "DRAIN VALVE": "VALVE", "DRAIN EXIT": "DRAIN", "AUDIT BELL": "CHECK 1",
        "FIELD LOG": "CHECK 2", "RELEASE REVIEW": "CHECK 3" };
      label = shortLabels[label] || label;
      if (/REVIEW [ABC]/.test(label)) label = "BONUS";
      label = label.replace("MAINTENANCE SHED", "SHED").replace("DRAIN — SEALED", "DRAIN LOCKED");
    }
    const distanceLabel = !compact && interactionRadius !== null && distance !== null
        ? `  //  ${Math.ceil(
            distance,
          )}m`
        : "";
    const edgeDirection = placement.edgeDirection === "left"
        ? "◀ "
        : placement.edgeDirection === "right"
          ? " ▶"
          : "";
    const text = normalizeDisplayText(placement.edgeDirection === "left"
        ? `${edgeDirection}${label}${distanceLabel}`
        : `${label}${distanceLabel}${edgeDirection}`,
    );
    const maximumWidth = placement.width - 16;
    const fontSize = fittedTextSize(text, compact ? Math.min(24, gameplayReadability().fontSize) : 14,
      maximumWidth, compact ? 20 : 11, true);
    ctx.save();
    ctx.font =
      `bold ${fontSize}px "Courier New", monospace`;
    const measuredWidth = ctx.measureText(text).width;
    ctx.restore();
    return { text, fontSize, maximumWidth, measuredWidth: Number(measuredWidth.toFixed(2)),
      fullyInsideCard: measuredWidth <= maximumWidth + 0.01, };
  }

  /**
   * Returns the single short-horizon route that currently owns immediate
   * movement guidance. This is presentation-only; every underlying route,
   * target, interaction radius, and gameplay timer remains unchanged.
   */
  function immediateNavigationMarkerOwner() { const collisionRecovery = state.hole?.navigationGuide
        ?.collisionRecovery || null;
    if (collisionRecovery) { return { id:
          `collision-clear:${collisionRecovery.obstacleId || "obstacle"}`,
        owner: "collision_recovery", label: collisionRecovery.obstacleId || "OBSTACLE CLEARANCE", rule:
          "short_collision_recovery_before_long_horizon_markers", };
    }
    const footingOverride = activeFootingNavigationOverride();
    if (footingOverride) { return { id: footingOverride.id, owner: footingOverride.owner, label:
          footingOverride.targetLabel, rule: footingOverride.rule, };
    }
    const breakaway = activeFieldActionBreakaway();
    if (breakaway) { return { id: breakaway.id, owner: breakaway.routeOwner, label: breakaway.shortLabel,
        rule: "mandatory_signal_breakaway_before_long_horizon_markers", };
    }
    return null;
  }

  /**
   * Lets one urgent local route suppress distant navigation plaques while
   * retaining physical art and exact interaction footprints. An interactable
   * inside its authoritative radius always remains available and readable.
   */
  function immediateRouteMarkerHierarchyPresentation(targetId = null, inReach = false, immediateOwner =
      immediateNavigationMarkerOwner()) { const navigationTargetIds = ["shed-key", "sprinkler",
      "maintenance-shed", "drain-exit", ...NIGHT_ORDER_ACTIONS.map((action) => action.id)];
    const eligible = Boolean(targetId) && navigationTargetIds.includes(targetId);
    const deferred = Boolean(eligible && immediateOwner && !inReach && targetId !== immediateOwner.id);
    return { deferred, targetId, shortHorizonOwner: deferred
          ? immediateOwner.owner
          : null, shortHorizonOwnerId: deferred
          ? immediateOwner.id
          : null, markerAlpha: deferred ? 0 : 1, physicalArtRetained: true, interactionFootprintRetained:
        true, inReachOverride: Boolean(eligible && immediateOwner && inReach), presentation: deferred
          ? "distant_navigation_plaque_yields_while_physical_art_and_exact_use_footprint_remain"
          : "ordinary_navigation_marker_hierarchy", };
  }

  /**
   * Gives the selected navigation target a stable visual lead while keeping
   * every alternate objective readable and immediately usable.
   */
  function worldMarkerGuidancePresentation(targetId = null, inReach = false) {
    const navigationTargetIds = ["shed-key", "sprinkler", "maintenance-shed", "drain-exit",
      ...NIGHT_ORDER_ACTIONS.map((action) => action.id)];
    if (!targetId || !navigationTargetIds.includes(targetId)
    ) { return { role: "context", alphaMultiplier: 1, frameWidthBoost: 0, topRail: false,
        interactionOverride: false, deferredBy: null, };
    }
    const selected = state.hole?.navigationGuide
        ?.targetId === targetId;
    const promptOwner = activeInteractionPromptOwner();
    const promptRelationship = interactionPromptRelationship(targetId, promptOwner);
    const ownsInteraction = inReach && promptRelationship
        .ownerMatches;
    const interactionConflict = inReach && promptRelationship
        .conflictsWithOwner;
    const interactionOverride = ownsInteraction && !selected;
    const immediateHierarchy = immediateRouteMarkerHierarchyPresentation(targetId, inReach);
    const interactionFocus = readyInteractionFocusPresentation(targetId, inReach, promptOwner);
    const deferredByOpeningRoute = openingMovementCueActive() && !selected && !interactionOverride &&
      !immediateHierarchy.deferred && !interactionFocus.deferred;
    return { role: immediateHierarchy.deferred
          ? "long_horizon_marker_deferred"
          : interactionFocus.deferred
            ? "ready_interaction_focus_deferred"
          : selected
        ? "selected_route"
        : interactionConflict
          ? "alternate_interaction_yields"
          : deferredByOpeningRoute
            ? "alternate_route_deferred"
            : "alternate_route", alphaMultiplier: immediateHierarchy.deferred
          ? immediateHierarchy.markerAlpha
          : interactionFocus.deferred
            ? interactionFocus.markerAlpha
          : selected || interactionOverride
          ? 1
          : interactionConflict
            ? 0.48
            : deferredByOpeningRoute
              ? 0.24
              : 0.72, frameWidthBoost: selected && !immediateHierarchy.deferred
          ? 1
          : 0, topRail: !immediateHierarchy.deferred && !interactionFocus.deferred && (selected ||
          interactionOverride), interactionOverride, ownsInteraction, interactionConflict,
      interactionOwnerTargetId: promptRelationship
          .ownerTargetId, deferredBy: immediateHierarchy.deferred
          ? `${immediateHierarchy.shortHorizonOwner}:${immediateHierarchy.shortHorizonOwnerId}`
          : interactionFocus.deferred
            ? `ready_interaction:${interactionFocus.ownerTargetId}`
          : interactionConflict
          ? `interaction_priority:${promptOwner.targetId}`
          : deferredByOpeningRoute
            ? "first_steps_route"
            : null, immediateHierarchy, interactionFocus, };
  }

  /**
   * Returns a stable zero-to-one read of how close the player is to an
   * interactable's usable footprint. This is presentation-only and reaches
   * full readiness exactly at the authoritative interaction radius.
   */
  function interactionApproachReadiness(target, distance = null) { const radius = target?.radius || 0;
    if (radius <= 0) { return 0;
    }
    const resolvedDistance = distance === null
        ? worldDistance(state.player, target)
        : distance;
    const outerDistance = radius * 2.25;
    return smoothstep((outerDistance -
        resolvedDistance) /
        (outerDistance - radius));
  }

  /**
   * Keeps the world panel as a spatial readiness marker while the bottom
   * action rail owns the exact binding and verb. If that rail is unavailable,
   * the local panel retains the binding as a reliable fallback.
   */
  function worldMarkerReachPresentation(targetId = null) { const filing = state.hole.escapeFiling;
    if (filing.active || filing.sealing) {
      const exitId = filing.route === "drain" ? "drain-exit" : "maintenance-shed";
      return {
        localText: filing.sealing ? "RELEASE AUTHORIZED" : targetId === exitId ? "FILING // HOLD STILL" : "FINISH EXIT FILING",
        localRole: "active_exit_filing", localAlign: "center", localInset: 0,
        bindingOwner: "exit_filing", actionText: null, actionTargetId: exitId, };
    }
    const rejection = activeInteractionRejection(targetId);
    if (rejection) { return { localText: rejection.localStatus, localRole: "rejection_state",
        localAlign: "left", localInset: 12, bindingOwner: "bottom_rejection_rail", actionText: null, };
    }
    const otherRejection = activeInteractionRejection();
    if (otherRejection) { const rejectionLabel = otherRejection.targetId === "maintenance-shed"
          ? "SHED EXIT"
          : otherRejection.targetId === "drain-exit"
            ? "DRAIN EXIT"
            : "BLOCKED ACTION";
      return { localText:
          `${rejectionLabel} FIRST`,
        localRole: "other_rejection_priority", localAlign: "left", localInset: 12, bindingOwner:
          "bottom_other_rejection_rail", actionText: otherRejection.message, actionTargetId:
          otherRejection.targetId, };
    }
    const promptOwner = activeInteractionPromptOwner();
    const promptRelationship = interactionPromptRelationship(targetId, promptOwner);
    const bottomRailActive = promptRelationship
        .bottomRailActive;
    const ownerMatches = promptRelationship
        .ownerMatches;
    if (bottomRailActive && promptOwner && !ownerMatches
    ) { return { localText:
          `${promptOwner.label} FIRST`,
        localRole: "other_interaction_priority", localAlign: "left", localInset: 12, bindingOwner:
          "bottom_other_action_rail", actionText: state.hole.prompt, actionTargetId: promptOwner.targetId,
      };
    }
    if (bottomRailActive && ownerMatches && promptOwner.binding !== "interact"
    ) { return { localText: promptOwner.localStatus || "WAIT", localRole: promptOwner.availability ===
          "blocked"
            ? "blocked_preflight"
            : "active_interaction_state", localAlign: "left", localInset: 12, bindingOwner:
          "bottom_action_state_rail", actionText: state.hole.prompt, actionTargetId: promptOwner.targetId,
      };
    }
    const bottomRailOwnsBinding = promptRelationship
        .ownsInteractBinding;
    const commitmentRisk = ownerMatches && promptOwner?.consequence?.kind ===
        "loud_field_check_commitment"
        ? promptOwner.consequence.risk
        : null;
    return { localText: bottomRailOwnsBinding
          ? commitmentRisk?.localText || "IN REACH"
          : inputCopy(
              `${keyboardBindingLabel(
                "interact",
              )} USE  //  IN REACH`,
              "A USE  //  IN REACH",
              "TAP USE  //  IN REACH",
            ), localRole: bottomRailOwnsBinding
          ? commitmentRisk
            ? "commitment_pressure"
            : "spatial_readiness"
          : "binding_fallback", accentColor: commitmentRisk?.accentColor || null, commitmentRisk,
      localAlign: bottomRailOwnsBinding
          ? "left"
          : "center", localInset: bottomRailOwnsBinding
          ? 12
          : 0, bindingOwner: bottomRailOwnsBinding
          ? "bottom_action_rail"
          : "world_marker", actionText: bottomRailOwnsBinding
          ? state.hole.prompt
          : null, actionTargetId: bottomRailOwnsBinding
          ? promptOwner.targetId
          : targetId, };
  }

  /**
   * Measures the complete world-marker card, including its local readiness
   * row, and raises that card above a bottom action or rejection rail. This
   * keeps close-perspective status text inside its frame and out of the rail.
   */
  function worldMarkerPanelPresentation(point, interactionRadius = null, targetId = null, inReach = false,
    approachReadiness = inReach ? 1 : 0) { const placement = worldMarkerPlacement(point,
        interactionRadius);
    const markerScale = clamp(point.scale, 0.58, 1.35);
    const reachPresentation = inReach
        ? worldMarkerReachPresentation(targetId)
        : null;
    const panelHeight = inReach
      ? 40 * markerScale + 8
      : 34;
    const bottomRailOwner = reachPresentation?.bindingOwner
        ?.startsWith("bottom_")
        ? reachPresentation.bindingOwner
        : null;
    const approachLiftProgress = smoothstep((approachReadiness - 0.78
        ) /
          0.22);
    const reserveReason = bottomRailOwner || approachLiftProgress > 0
        ? bottomRailOwner || "approach_preclear"
        : null;
    const bottomRailTop = reserveReason
        ? HEIGHT - 112
        : null;
    const safePanelBottom = bottomRailTop === null
        ? null
        : bottomRailTop -
          FIELD_MARKER_SAFE_GUTTER;
    const rawY = placement.y;
    const clearancePanelHeight = 40 * markerScale + 8;
    const maximumY = safePanelBottom === null
        ? rawY
        : safePanelBottom -
          clearancePanelHeight + 50 * markerScale;
    const targetY = Math.min(rawY, maximumY);
    const liftProgress = bottomRailOwner
        ? 1
        : approachLiftProgress;
    const y = lerp(rawY, targetY, liftProgress);
    const panelTop = y - 50 * markerScale;
    const panelBottom = panelTop + panelHeight;
    return { ...placement, y, rawY, markerScale, panelHeight: Number(panelHeight.toFixed(2)),
      panelTop: Number(panelTop.toFixed(2)), panelBottom: Number(panelBottom.toFixed(2)),
      liftedBy: Number((rawY - y).toFixed(2)), targetY: Number(targetY.toFixed(2)), liftProgress: Number(
        liftProgress.toFixed(3)), approachReadiness: Number(approachReadiness.toFixed(3)),
      bottomRailOwner, reserveReason, bottomRailTop, safePanelBottom, localTextInsideFrame: !inReach ||
        y - 10 * markerScale + 7 <= panelBottom, clearsBottomRail: bottomRailTop === null ||
        panelBottom <= safePanelBottom + 0.01, reachPresentation, };
  }

  function drawWorldMarker(worldX, worldY, label, color, glyph, interactionRadius = null, targetId = null,
    presentationAlpha = 1, includeGroundRing = true) { const point = worldToScreen(worldX, worldY);
    if (!point.visible || point.x < -180 || point.x > WIDTH + 180) { return;
    }
    const distance = worldDistance(state.player, { x: worldX, y: worldY });
    const inReach = interactionRadius !== null && distance < interactionRadius;
    if(state.focusedHud&&!state.hole.focus&&!state.hole.mapOpen&&!inReach&&distance>28)return;
    const approachReadiness = interactionRadius === null
        ? 0
        : interactionApproachReadiness({ x: worldX, y: worldY, radius: interactionRadius, }, distance);
    const placement = worldMarkerPanelPresentation(point, interactionRadius, targetId, inReach,
        approachReadiness);
    const markerX = placement.x;
    const markerY = placement.y;
    const guidancePresentation = worldMarkerGuidancePresentation(targetId, inReach);
    if (interactionRadius !== null && includeGroundRing
    ) { const interactionColor = placement.reachPresentation
          ?.accentColor || color;
      drawInteractionGroundRing({ x: worldX, y: worldY, radius: interactionRadius, }, interactionColor,
        inReach);
    }
    const labelPresentation = worldMarkerLabelPresentation(label, placement, interactionRadius, distance,
      );
    const markerScale = placement.markerScale;
    const joePoint = state.mode === "first_hole"
        ? worldToScreen(state.hole.joe.x, state.hole.joe.y)
        : null;
    const joeHeight = joePoint && joePoint.visible
        ? JOE_SOURCE.heightMeters * joePoint.pixelsPerMeter
        : 0;
    const markerTop = markerY - 70 * markerScale;
    const markerBottom = markerY - 12 * markerScale;
    const joeOverlapsMarker = joePoint && joePoint.visible && Math.abs(markerX - joePoint.x) <
        78 + joeHeight * 0.3 && markerBottom > joePoint.y - joeHeight && markerTop < joePoint.y + 18;
    const joeGuardingMarker = state.mode === "first_hole" &&
      worldDistance(state.hole.joe, { x: worldX, y: worldY }) < 18;
    ctx.save();
    ctx.globalAlpha = clamp(1.25 - Math.abs(point.forwardDistance) / 120, 0.28, 1) *
      (joeGuardingMarker || joeOverlapsMarker ? 0.22 : 1) * guidancePresentation.alphaMultiplier *
      presentationAlpha;
    ctx.fillStyle = "rgba(2,8,4,0.82)";
    const markerWidth = placement.width;
    const markerHeight = placement.panelHeight;
    ctx.fillRect(markerX - markerWidth * 0.5, markerY - 50 * markerScale, markerWidth, markerHeight);
    if (guidancePresentation.topRail
    ) { ctx.fillStyle = color;
      ctx.fillRect(markerX -
          markerWidth * 0.5 + 8, markerY -
          50 * markerScale + 4, markerWidth - 16, 2);
    }
    strokeRect(markerX - markerWidth * 0.5, markerY - 50 * markerScale, markerWidth, markerHeight, color,
      inReach
        ? 3
        : 2 + guidancePresentation
            .frameWidthBoost);
    drawText(glyph, markerX, markerY - 58 * markerScale, Math.round(24 * markerScale + 10), color, "center", true);
    drawText(labelPresentation.text, markerX, markerY - 28 * markerScale, labelPresentation.fontSize,
      "#f0ead1", "center", true);
    if (inReach && !gameplayReadability().compact) { const reachPresentation =
        placement.reachPresentation;
      drawText(reachPresentation.localText, reachPresentation.localAlign === "left"
          ? markerX -
              markerWidth * 0.5 + reachPresentation.localInset
          : markerX, markerY -
          10 * markerScale, 10, reachPresentation
          .accentColor || color, reachPresentation.localAlign, true);
    }
    ctx.restore();
  }

  /** Draws the reached-cover quiet check as one readable tactical unit. */
  function drawFieldBreakawayHoldPanel(breakaway) { const presentation =
      fieldBreakawayHoldPanelPresentation(breakaway);
    if (!presentation.visible) { return;
    }
    const panel = presentation.panel;
    const barX = panel.x + 18;
    const barY = panel.y + 38;
    const barWidth = panel.width - 36;
    ctx.save();
    ctx.fillStyle = "rgba(2,10,6,0.94)";
    ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
    strokeRect(panel.x, panel.y, panel.width, panel.height, presentation.color, 2);
    drawText(presentation.title, panel.x + 18, panel.y + 25, 14, presentation.color, "left", true);
    drawText(presentation.remainingLabel, panel.x + panel.width -
        18, panel.y + 25, 11, "#d8d2b9", "right", true);
    ctx.fillStyle = "rgba(14,35,22,0.9)";
    ctx.fillRect(barX, barY, barWidth, 10);
    ctx.fillStyle = presentation.color;
    ctx.fillRect(barX, barY, barWidth * presentation.progress, 10);
    strokeRect(barX, barY, barWidth, 10, presentation.color, 1);
    drawText(presentation.progressLabel, panel.x + panel.width -
        18, panel.y + 67, 10, presentation.color, "right", true);
    drawText(presentation.instruction, panel.x + 18, panel.y + 67, fittedTextSize(
        presentation.instruction, 11, panel.width - 160, 9, true), "#e9e4cd", "left", true);
    ctx.restore();
  }

  function drawInteractionGroundRing(target, color, inReach, activePresentation = null) { const distance =
      state.mode === "first_hole"
        ? worldDistance(state.player, target)
        : Infinity;
    const approach = interactionApproachReadiness(target, distance);
    const footprint = projectedGroundRadius(target, target.radius);
    if (!footprint.point.visible) { return;
    }
    const pulseHz = inReach && activePresentation
        ? activePresentation.pulseHz
        : 5.2;
    const pulseAmount = inReach && activePresentation
        ? activePresentation.pulseAmount
        : lerp(0.035, 0.08, inReach ? 1 : approach);
    const pulse = state.reducedMotion
      ? 0
      : Math.sin(state.time * pulseHz) * pulseAmount;
    ctx.save();
    ctx.globalAlpha = inReach
        ? activePresentation
          ?.strokeAlpha ?? 0.92
        : lerp(0.5, 0.82, approach);
    ctx.strokeStyle = color;
    ctx.lineWidth = inReach
      ? activePresentation
        ?.lineWidth ?? 3
      : lerp(1.5, 2.4, approach);
    if (!inReach) { ctx.setLineDash([lerp(6, 4, approach), lerp(5, 2, approach)]);
    }
    ctx.beginPath();
    ctx.ellipse(footprint.point.x, footprint.point.y, footprint.radiusX * (1 + pulse), footprint.radiusY *
        (1 + pulse), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = inReach
      ? activePresentation
        ?.fillColor || "rgba(231,189,88,0.09)"
      : `rgba(4,12,7,${lerp(
          0.08, 0.16, approach,
        ).toFixed(3)})`;
    ctx.fill();
    if (!inReach && approach > 0.04) { ctx.globalAlpha *= approach;
      ctx.lineWidth = lerp(1.5, 2.5, approach);
      const tickLength = lerp(4, 8, approach);
      for (let index = 0;
        index < 4;
        index += 1
      ) { const angle = index * Math.PI * 0.5;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const innerX = footprint.point.x + cos * (footprint.radiusX + 2);
        const innerY = footprint.point.y + sin * (footprint.radiusY + 1);
        ctx.beginPath();
        ctx.moveTo(innerX, innerY);
        ctx.lineTo(innerX + cos * tickLength, innerY + sin * tickLength);
        ctx.stroke();
      }
    }
    ctx.restore();
  }




  /**
   * Keeps the Change Request's persistent HUD copy aligned with its real
   * score state: secured paperwork remains unfiled until a successful exit.
   */
  function changeRequestHudStatus(hole = state.hole, appealEligible = null) { if (hole.appealUsed) {
      return "CR X APPEALED";
    }
    if (!hole.changeRequestCollected) {
      return `CR ◇ +${CHANGE_REQUEST_BONUS}`;
    }
    const eligible = appealEligible === null
        ? emergencyAppealState().eligible
        : appealEligible;
    return eligible
      ? "CR ! APPEAL READY"
      : `CR ✓ BANK +${CHANGE_REQUEST_BONUS}`;
  }

  function courseAttentionPresentation(environment, attention) { const hole = state.hole;
    const blindsideReady = !hole.blindsideTransfer && blindsideWindowEligible(blindsideShelterState(
          environment));
    const blindsidePrimary = hole.blindsidePreview
        ?.options?.[0] || hole.blindsideTransfer
        ?.destinations?.[0];
    const directorWarning = hole.tensionDirector
        .pendingIntercept;
    const crosswindVisible = hole.crosswind.phase !== "calm";
    const searchRead = listeningSearchRead();
    const cadence = hole.cadenceRead;
    const fieldActionInvestigation = hole.joe.mode === "investigate"
        ? activeFieldActionSignal()
        : null;
    const statusRequestInvestigation = hole.joe.mode === "investigate"
        ? activeStatusRequestSignal()
        : null;
    const predatorTacticAttention = activePredatorTacticAttentionState();
    const joeSearchContext = activeJoeSearchContext();
    const attentionStatus = hole.joe.mode === "chase"
        ? hole.hasLineOfSight ? "JOE SEES YOU" : "JOE IS PURSUING"
        : predatorTacticAttention
          ? predatorTacticAttention.label
          : directorWarning
            ? `SERVICE GATE // ${directorWarning.seconds.toFixed(1)}s`
        : hole.nerveHold?.active
          ? `NERVE CHECK // ${Math.round(hole.nerveHold.progress / NERVE_HOLD_SECONDS * 100)}%`
        : hole.nerveHold?.armed
          ? inputCopy(
              `NERVE READY // ${keyboardBindingLabel("focus")} LISTEN`,
              "NERVE READY // LT LISTEN",
              "NERVE READY // LISTEN",
            )
        : hole.nerveHold
              ?.exitWindow > 0
          ? `EXIT WINDOW // ${hole.nerveHold.exitWindow.toFixed(1)}s`
        : hole.joe.mode === "search"
          ? searchRead.active
            ? `SEARCH ${searchRead.trend.toUpperCase()} // ${Math.ceil(searchRead.secondsRemaining)}s`
            : joeSearchContext
              ? joeSearchContext
                  .attentionLabel
              : "SEARCHING LAST SIGNAL"
        : hole.joe.mode === "investigate"
          ? fieldActionInvestigation
            ? fieldActionInvestigation
                .attentionLabel
            : statusRequestInvestigation
              ? statusRequestInvestigation
                  .attentionLabel
              : "VERIFYING DISTURBANCE"
        : cadence.active
          ? `CADENCE READ // ${Math.round(cadence.progress / CADENCE_READ_SECONDS * 100)}%`
        : cadence.forecast
          ? `ROUTE FORECAST // ${cadence.forecast.timer.toFixed(1)}s`
        : cadence.armed
          ? inputCopy(
              `CADENCE READY // ${keyboardBindingLabel("focus")} LISTEN`,
              "CADENCE READY // LT LISTEN",
              "CADENCE READY // LISTEN",
            )
        : hole.crosswind.phase === "active"
          ? `WIND ${Math.round(hole.crosswind.currentDistance)}/${CROSSWIND_RUN_DISTANCE}m // ${hole.crosswind.timer.toFixed(1)}s`
        : hole.crosswind.phase === "warning"
          ? `CROSSWIND // ${hole.crosswind.timer.toFixed(1)}s`
        : hole.blindsideTransfer
          ? `BLINDSIDE // ${hole.blindsideTransfer.timer.toFixed(1)}s`
        : hole.trailColdTimer > 0
          ? "TRAIL COLD // MOVE"
        : hole.counterRouteQuietTimer >
            0
          ? `QUIET LANE // ${hole.counterRouteQuietTimer.toFixed(1)}s`
        : blindsideReady
          ? blindsidePrimary
            ? blindsidePrimary
                .requiresCrouch
              ? inputCopy(
                  `BLINDSIDE // ${keyboardBindingLabel("crouch")} ROUGH ${blindsideLaneDirection(blindsidePrimary)} ${Math.ceil(blindsidePrimary.distance)}m`,
                  `BLINDSIDE // LB ROUGH ${blindsideLaneDirection(blindsidePrimary)} ${Math.ceil(blindsidePrimary.distance)}m`,
                  `BLINDSIDE // ROUGH ${blindsideLaneDirection(blindsidePrimary)} ${Math.ceil(blindsidePrimary.distance)}m`,
                )
              : `BLINDSIDE // ${blindsideLaneDirection(blindsidePrimary)} ${Math.ceil(blindsidePrimary.distance)}m`
            : "BLINDSIDE READY // MOVE"
        : hole.detectionSource === "sight"
          ? "JOE CAN SEE YOU"
          : hole.detectionSource === "sound"
            ? "JOE HEARD YOU"
            : hole.detectionSource === "trail"
              ? "JOE FOUND YOUR TRAIL"
            : environment.blocker
              ? "SIGHTLINE BLOCKED"
              : hole.tensionDirector
                    .pressure > 0.52
                ? "MOWER ROUTE SHIFTING"
                : "UNAWARE";
    const fieldActionStatusColor = predatorTacticAttention?.color || fieldActionInvestigation?.color ||
      statusRequestInvestigation?.color || (joeSearchContext && !searchRead.active
          ? joeSearchContext.color
          : null
      );
    const attentionStatusColor = fieldActionStatusColor || (attention > 0.68
          ? "#ff7045"
          : crosswindVisible
            ? "#9ed8b8"
            : attention > 0.2 || directorWarning
              ? "#e8a55d"
              : "#9db293"
      );
    return { text: attentionStatus, color: attentionStatusColor };
  }

  /** Compact labels retain the same immediate route priority as the full map. */
  function compactMapRoutePresentation() { const collision = collisionRecoveryWorldRoutePresentation();
    const footing = activeFootingNavigationOverride();
    const hold = fieldBreakawayMapHoldPresentation(activeFieldActionBreakaway());
    if (collision.active) return {
      direction: collision.instruction, target: collision.targetLabel, color: collision.color, };
    if (footing) return {
      direction: footing.instruction, target: footing.targetLabel, color: footing.color, };
    if (hold.visible) return { direction: hold.leftText, target: hold.rightText, color: hold.color, };
    return { direction: effectiveGuidanceDirection(),
      target: state.hole.navigationGuide.targetLabel || "FOLLOW LANTERNS",
      color: state.hole.navigationGuide.targetColor || "#edc17d", };
  }

  /** Critical text is sized in displayed pixels, not just canvas units. */
  function gameplayReadability() {
    const scale = Math.max(0.25, Math.min(canvas.clientWidth / WIDTH, canvas.clientHeight / HEIGHT));
    return { compact: scale < 0.86 || state.uiScale > 1.05, scale, fontSize: Math.ceil(14 * state.uiScale / Math.min(1, scale)) };
  }

  function wrapReadableText(text, size, maxWidth) { ctx.save();
    ctx.font = `bold ${size}px "Courier New", monospace`;
    const lines = [];
    let line = "";
    for (const word of normalizeDisplayText(text).split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(candidate).width > maxWidth) { lines.push(line);
        line = word;
      } else line = candidate;
    }
    if (line) lines.push(line);
    ctx.restore();
    return lines;
  }

  function drawReadableRail(lines, color, borderColor, backgroundColor, bottom = HEIGHT - 66, fontSize = null) {
    const size = fontSize || gameplayReadability().fontSize;
    const width = state.inputMethod === "touch" ? 660 : WIDTH - 180;
    const lineHeight = size + 7;
    const wrapped = lines.flatMap((line) => wrapReadableText(line, size, width - 40));
    const height = wrapped.length * lineHeight + 24;
    const y = bottom - height;
    ctx.fillStyle = backgroundColor;
    ctx.fillRect((WIDTH - width) / 2, y, width, height);
    strokeRect((WIDTH - width) / 2, y, width, height, borderColor, 2);
    wrapped.forEach((line, index) => drawText(line, WIDTH / 2,
      y + 12 + size + index * lineHeight, size, color, "center", true));
  }

  // These reads share the same authoritative interaction and sight state as
  // gameplay. No tutorial grants hidden invulnerability or completes a check.
  function escapeReadiness() { const checks = completedNightOrderActionCount();
    const routes = [];
    if (state.hole.keyCollected) routes.push("SHED");
    if (state.hole.drainUnlocked) routes.push("DRAIN");
    return { checks, required: 3, routes, ready: checks === 3 && routes.length > 0,
      text: checks === 3 && routes.length ? `${routes.join(" / ")} READY` :
        routes.length ? `${routes.join(" / ")} ACCESS SECURED` : "NEED KEY OR VALVE" };
  }

  function showTacticalPayoff(kind, title, detail) {
    state.hole.tacticalPayoff = { kind, title, detail, remaining: 2.8 };
    playUiTone(392, 0.09, 0.018);
    playUiTone(587, 0.12, 0.014);
  }

  function tacticalPayoffVisible() { const h = state.hole;
    return h.tacticalPayoff?.remaining > 0 && h.joe.mode !== "chase" &&
      !h.hasLineOfSight && h.blockedTimer <= 0 && !activeFootingNavigationOverride() &&
      !activeInteractionPromptOwner() && !h.quietLog && !h.escapeFiling.active;
  }

  // Night Order dread: the course goes darker with each check, his engine
  // sometimes dies and leaves only silence, the work fights back, he goes
  // ahead to wait, the key gives away a runner, and sometimes something stands
  // behind you when you glance back. Presentation and pressure only: none of
  // it can capture the player by itself.
  const DREAD = {
    stall: { seconds: 10, cooldown: 75, chancePerSecond: 1 / 28, minDistance: 30, maxDistance: 120 },
    snag: { seconds: { "audit-bell": 2.2, "field-log": 1.8, "release-review": 2.6 },
      copy: { "audit-bell": "THE ROPE CATCHES", "field-log": "THE STAMP PAD IS DRY", "release-review": "THE PEN SKIPS" } },
    wait: { seconds: 26, release: 22, reach: 4.5 }, keyRange: 34,
    glimpse: { cooldown: 40, minElapsed: 30, minJoeDistance: 45, chance: .45, seconds: 1.8 }, };
  function freshDread() {
    return { darkAt: null, darkLevel: 0, stall: null, stallCooldown: 25, snagged: [], wait: null,
      keyWarned: false, keyChime: 0, glimpseCooldown: 0, glimpses: 0, glimpseChecked: false };
  }
  function nightOrderDread() { return state.hole.dread ??= freshDread(); }
  function joeWhisper(line, seconds = 2.4) { const h = state.hole;
    h.joeBark = line; h.joeBarkContext = "dread"; h.joeBarkTimer = seconds;
    joeVoice().say(line, joeVoicePlacement());
  }
  /** Work that fights back, once per station, when Joe is listening hardest. */
  function maybeSnagStation(filing, action) { const h = state.hole, d = nightOrderDread();
    if (filing.quiet || filing.snagged || d.snagged.includes(action.id)) return;
    const near = worldDistance(h.joe, state.player) < 90, listening = h.joe.mode === "investigate" || h.joe.alert > .45;
    const roll = hash(h.variantIndex * 31 + NIGHT_ORDER_ACTIONS.indexOf(action) * 7 + (h.attempt || 0) * 13);
    if (!(near || listening) && roll > .4) return;
    filing.snagged = true; d.snagged.push(action.id);
    filing.duration += DREAD.snag.seconds[action.id];
    playNoiseBurst(.12, .02, 620, "bandpass", 0, .03);
    setHoleMessage(`${DREAD.snag.copy[action.id]} — the work slips back. Keep going or break away.`, 2.6);
  }
  /** After the second known check Joe stops following and goes ahead to wait, then orbits. */
  function sendJoeAhead(completed) {
    const h = state.hole, d = nightOrderDread(), brain = ensureJoeBrain(h), b = brain.backlog;
    let target = null, label = "";
    if (completed === 2) { const remaining = NIGHT_ORDER_ACTIONS.find(a => !b.completed.includes(a.id));
      if (remaining) { target = remaining; label = remaining.shortLabel; }
    } else if (completed === 3) {
      if (b.keyTaken && !b.drainOpened) { target = SHED_EXIT; label = "THE MAINTENANCE SHED"; }
      else if (b.drainOpened && !b.keyTaken) { target = DRAIN_EXIT; label = "THE DRAIN PASSAGE"; }
      else if (b.keyTaken && b.drainOpened) {
        target = worldDistance(h.joe, SHED_EXIT) <= worldDistance(h.joe, DRAIN_EXIT) ? SHED_EXIT : DRAIN_EXIT;
        label = target === SHED_EXIT ? "THE MAINTENANCE SHED" : "THE DRAIN PASSAGE";
      } else { const key = activeKeyPoint(), valve = activeSprinklerPoint();
        const pickKey = worldDistance(h.joe, key) <= worldDistance(h.joe, valve);
        target = pickKey ? key : valve;
        label = pickKey ? "THE SHED KEY" : "THE DRAIN VALVE";
      }
    }
    if (!target) return;
    // Stand off the station itself, on open ground he can reach.
    let post = null;
    for (const radius of [16, 22, 12, 28]) for (let k = 0; k < 12 && !post; k++) {
      const a = k * Math.PI / 6, point = { x: target.x + Math.cos(a) * radius, y: target.y + Math.sin(a) * radius * .72 };
      if (joeNavigationPointClear(point)) post = point;
    }
    if (!post) return;
    d.wait = { x: post.x, y: post.y, label, until: h.elapsed + DREAD.wait.seconds, arrived: false };
    setHoleMessage(`Joe has stopped following. He is going ahead — toward ${label}.`, 3.6);
  }
  function lyingInWaitPost() { const h = state.hole, w = h.dread?.wait;
    if (!w) return null;
    if (h.elapsed > w.until || worldDistance(state.player, w) < DREAD.wait.release || h.escapeFiling.active) {
      h.dread.wait = null;
      if (h.joe.mode === "patrol") {
        h.joe.patrolIndex = RCJoeNavigation.resumePatrol(ensureJoeBrain(h), JOE_PATROL_ROUTE, h.joe, joeNavigationPointClear, joeBacklogCourse());
        h.joe.patrolCustomTarget = null;
        h.joe.routePath = []; h.joe.routeTarget = null; h.joe.repathTimer = 0;
      }
      return null;
    }
    return w;
  }
  /** 0 while his engine is dead, easing back in as it catches. */
  function mowerStallGain() { const s = state.hole?.dread?.stall;
    if (!s) return 1;
    const t = s.total - s.seconds;
    if (t < .45) return 1 - t / .45 + .35 * Math.max(0, Math.sin(t * 40)) * (1 - t / .45);
    if (s.seconds < .5) return Math.max(0, (.5 - s.seconds) / .5) * (.6 + .4 * Math.max(0, Math.sin(s.seconds * 36)));
    return 0;
  }
  function updateNightOrderDread(dt, moving) {
    const h = state.hole, d = nightOrderDread(), completed = completedNightOrderActionCount();
    // The engine dies and the course goes quiet. He is still out there.
    d.stallCooldown = Math.max(0, d.stallCooldown - dt);
    if (d.stall) { d.stall.seconds = Math.max(0, d.stall.seconds - dt);
      if (h.joe.mode === "chase" && d.stall.seconds > .5) d.stall.seconds = .5;
      if (d.stall.seconds <= 0) { d.stall = null; d.stallCooldown = DREAD.stall.cooldown; setHoleMessage("THE ENGINE CATCHES.", 1.8); }
    } else if (completed >= 1 && d.stallCooldown <= 0 && h.elapsed > 40 && h.joe.mode !== "chase" && !h.quietLog && !h.escapeFiling.active) {
      const distance = worldDistance(h.joe, state.player);
      if (distance > DREAD.stall.minDistance && distance < DREAD.stall.maxDistance && hash(Math.floor(h.elapsed * 4) * 17 + h.variantIndex) < DREAD.stall.chancePerSecond / 4) {
        d.stall = { seconds: DREAD.stall.seconds, total: DREAD.stall.seconds };
        setHoleMessage("His engine cuts out. You cannot hear him now.", 3);
      }
    }
    // The checks put the course's lanterns out, a row at a time.
    if (completed > d.darkLevel) { d.darkLevel = completed; d.darkAt = h.elapsed; if (completed < 3 && state.soundCaptions) setHoleMessage(`${h.message ? h.message + " " : ""}A row of lanterns gutters out.`, 3); }
    const wait = lyingInWaitPost();
    if (wait && !wait.arrived && worldDistance(h.joe, wait) < DREAD.wait.reach + 1) { wait.arrived = true;
      wait.until = Math.min(wait.until, h.elapsed + 2.4);
      joeWhisper(JOE_DREAD_LINES.wait, 2.6);
    }
    // A carried key rings with every running stride.
    if (h.keyJingle) { d.keyChime -= dt;
      if (d.keyChime <= 0) { d.keyChime = .32; playUiTone(1760 + hash(h.elapsed * 7) * 420, .05, .012); playUiTone(2490, .04, .008); }
      if (!d.keyWarned) { d.keyWarned = true; setHoleMessage("THE KEY JINGLES WHEN YOU RUN. Walk, or be heard.", 3.4); joeWhisper(JOE_DREAD_LINES.keys, 2.4); }
    }
    d.glimpseCooldown = Math.max(0, d.glimpseCooldown - dt);
  }
  /** Something stands behind you, only for as long as you are looking. */
  function maybeStageRearGlimpse() {
    const h = state.hole, d = nightOrderDread(), horror = h.horrorDirector;
    if (!horror || horror.manifestation || d.glimpseCooldown > 0 || h.elapsed < DREAD.glimpse.minElapsed || h.joe.mode === "chase" ||
        worldDistance(h.joe, state.player) < DREAD.glimpse.minJoeDistance || state.reducedMotion) return;
    // Only where the renderer would actually show it: the same scare gates.
    const fx = spatialEffectsFrame();
    if (fx.apparitions === false || fx.suppressScares || fx.ghostSchedule?.blocked) return;
    d.glimpses += 1;
    if (hash(d.glimpses * 53 + h.variantIndex * 11 + Math.floor(h.elapsed)) > DREAD.glimpse.chance) { d.glimpseCooldown = 8; return; }
    const seconds = DREAD.glimpse.seconds;
    horror.manifestation = { type: "peripheral_groundskeeper", rear: true, side: hash(d.glimpses * 7) < .5 ? -1 : 1, seconds, duration: seconds, height: .55, seed: 9000 + d.glimpses };
    d.glimpseCooldown = DREAD.glimpse.cooldown;
    playNoiseBurst(.22, .014, 380, "lowpass", 0, .02);
  }
  function interactActionHeld() {
    if (state.mode !== "first_hole" || state.hole.tutorialVisible || state.hole.mapOpen) return false;
    if (state.keys.has(keyboardBindingCode("interact"))) return true;
    if (state.touch.interactPointerId !== null) return true;
    const pads = typeof navigator.getGamepads === "function" ? navigator.getGamepads() : [];
    for (let i = 0; i < pads.length; i += 1) {
      const btn = pads[i]?.connected !== false ? pads[i]?.buttons?.[0] : null;
      if (btn && (btn.pressed || btn.value > 0.5)) return true;
    }
    return false;
  }
  function updateQuietLog(dt, moving) { const h = state.hole;
    if (!h.quietLog && interactActionHeld() && !h.escapeFiling.active && !h.escapeFiling.sealing &&
        !h.ballAim.active && !h.ballFlight && !h.ballRoll) {
      const ownerId = h.interactionPromptOwner?.targetId;
      const readyAction = ownerId ? NIGHT_ORDER_ACTIONS.find(a => a.id === ownerId) : null;
      if (readyAction && !nightOrderActionCompleted(readyAction)) completeNightOrderAction(readyAction);
    }
    const filing = h.quietLog;
    if (!filing) return;
    const action = NIGHT_ORDER_ACTIONS.find(a => a.id === (filing.id || "field-log"));
    const quietLog = filing.quiet && action.id === "field-log", work = STATION_WORK[action.id];
    const held = interactActionHeld() || (filing.choiceCommitted && !moving);
    if (!held || (quietLog && (moving || !stationPlan(action).active)) || worldDistance(state.player, action) >= action.radius ||
        h.ballAim.active || h.ballFlight || h.ballRoll) {
      recordEngagement("quiet_cancel",{moving,held,exposed:h.hasLineOfSight,progress:Number(filing.progress.toFixed(2))});
      (h.stationBeats ??= {})[action.id] = filing.beats;
      h.quietLog = null;h.rebuild.forcedCrouch=false;
      const useKey = inputCopy(keyboardBindingLabel("interact"), "A", "USE");
      setHoleMessage(quietLog && !stationPlan(action).active
        ? `QUIET FILING PAUSED (${filing.beats}/${STATION_WORK_BEATS} SAVED) — crouch unseen and hold ${useKey}, or stand to stamp loud.`
        : filing.beats
        ? `${action.shortLabel} PAUSED — ${filing.beats} of ${STATION_WORK_BEATS} beats saved. Hold ${useKey} to finish.`
        : `${action.shortLabel} PAUSED — hold ${useKey} through a beat to save progress.`, 2.8);
      return;
    }
    filing.progress = Math.min(filing.duration, filing.progress + dt);
    const targetBeats = Math.min(STATION_WORK_BEATS - 1, Math.floor(filing.progress / filing.duration * STATION_WORK_BEATS + 1e-6));
    // Each beat saves a checkpoint. Loud checks ring out per beat; quiet checks save silently.
    while (filing.beats < targetBeats) { filing.beats += 1;
      (h.stationBeats ??= {})[action.id] = filing.beats;
      if (!filing.quiet) { playNightOrderActionCue(action);
        if (filing.beats === 1) maybeSnagStation(filing, action);
        addWorldEffect("filing_stamp", action.x, action.y, .8);
        h.joe.alert = Math.max(h.joe.alert, .38 + filing.beats * .12);
        const heldByPlayerLure = h.distractionTimer > 0 && ["golf_ball", "cart_timer", "appeal"].includes(h.distraction?.kind);
        if (h.joe.mode !== "chase" && !heldByPlayerLure) {
          const firstReaction = !(h.distraction?.kind === "field_action" && h.distraction?.sourceId === action.id);
          h.distraction = { x: action.x, y: action.y, kind: "field_action", sourceId: action.id,
            sourceLabel: action.shortLabel, signalColor: action.color, };
          h.distractionTimer = Math.max(h.distractionTimer || 0, 5.4);
          h.lastSeenPlayer = { x: action.x, y: action.y };
          h.suspicionTarget = null;
          h.joe.patrolCustomTarget = null;
          h.joe.mode = "investigate";
          if (firstReaction) triggerJoeBark("investigate", action.barkContext);
        }
        setHoleMessage(`${work.beat} ${filing.beats} OF ${STATION_WORK_BEATS} SAVED — the sound carries. Keep holding or duck to cover.`, 2.4);
      } else {
        setHoleMessage(`BEAT ${filing.beats} OF ${STATION_WORK_BEATS} SAVED — keep holding quietly to finish.`, 2.0);
      }
    }
    if (filing.progress >= filing.duration) { if (h.stationBeats) delete h.stationBeats[action.id];
      h.quietLog = null;h.rebuild.forcedCrouch=false;
      completeNightOrderAction(action, quietLog, true, filing.cover);
    }
  }

  function updateTacticalPayoff(dt) { const h = state.hole, lure = h.distraction;
    if (h.tacticalPayoff?.kind === "diversion" &&
        (lure?.kind !== "golf_ball" || h.distractionTimer <= 0)) h.tacticalPayoff = null;
    if (lure?.kind === "golf_ball" && h.distractionTimer > 0 && h.joe.mode === "investigate" &&
        !h.hasLineOfSight && worldDistance(state.player, lure) >= 20 && h.lastPayoffBallId !== lure.ballId) {
      h.lastPayoffBallId = lure.ballId;
      showTacticalPayoff("diversion", "JOE TOOK THE BAIT", "CROSS WHILE HE CHECKS THE BALL");
    }
    if (tacticalPayoffVisible()) h.tacticalPayoff.remaining = Math.max(0, h.tacticalPayoff.remaining - dt);
  }

  function escapeFilingPreview(route) {
    const h=state.hole,seconds=Math.max(route==="drain"?1:.72,ESCAPE_FILING_DURATION[route]-h.filingReduction);
    const distance=Math.round(worldDistance(h.joe,state.player));
    const danger=h.joe.mode==="chase" || h.hasLineOfSight || distance<32;
    return {kind:"final_filing_commitment",text:`HOLD STILL ${seconds.toFixed(2)}s // JOE ${distance}m // ${danger?"LURE OR BREAK SIGHT FIRST":"MOVE TO CANCEL IF UNSAFE"}`,risk:{accentColor:danger?"#ffad89":"#b7dcc7"},holdSeconds:seconds,joeDistance:distance};
  }

  const CALIBRATION_OBSTACLES=[{id:"lab-wall",x:-26,y:55,radiusX:14,radiusY:4,blocks:true},
    {id:"lab-corner",x:-43,y:73,radiusX:4,radiusY:18,blocks:true},
    {id:"lab-gap-left",x:11,y:94,radiusX:10,radiusY:4,blocks:true},
    {id:"lab-gap-right",x:56,y:94,radiusX:10,radiusY:4,blocks:true},
    {id:"lab-angle-a",x:66,y:30,radiusX:6,radiusY:6,blocks:true},
    {id:"lab-angle-b",x:76,y:40,radiusX:6,radiusY:6,blocks:true}];
  const CALIBRATION_MARKER={x:35,y:112};
  function freshRebuildState(){return {terrainScale:1,stationTarget:null,forcedCrouch:false,toggleCrouch:false,toggleSprint:false,explicitChoice:null,impactTimer:0,padChoice:0,padChoiceTarget:null,preferredExit:null,lab:null,lessonComplete:false,markerReached:false};}
  let rebuildGroundReady=false;
  function ensureRebuildGround(){ if(spatialViewEnabled()&&!window.RCScene3D.stats().error)return;
    if(rebuildGroundReady)return;rebuildGroundReady=true;
    const destinations=[{x:0,y:0},...NIGHT_ORDER_ACTIONS,SHED_EXIT];
    const paths=[];
    for(let i=1;i<destinations.length;i++)paths.push([destinations[i-1],...planJoeRoute(destinations[i-1],destinations[i],PLAYER_COLLISION_RADIUS+3),destinations[i]]);
    for(const variant of RUN_VARIANTS)for(const point of [variant.key,variant.sprinkler])paths.push([{x:0,y:point.y},...planJoeRoute({x:0,y:point.y},point,PLAYER_COLLISION_RADIUS+3),point]);
    paths.push([NIGHT_ORDER_ACTIONS[2],...planJoeRoute(NIGHT_ORDER_ACTIONS[2],DRAIN_EXIT,PLAYER_COLLISION_RADIUS+3),DRAIN_EXIT]);
    const safePaths=[];
    for(const path of paths)for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],steps=Math.max(1,Math.ceil(worldDistance(a,b)/2));let safe=true;
      for(let j=0;j<=steps;j++){const p={x:lerp(a.x,b.x,j/steps),y:lerp(a.y,b.y,j/steps)};if(COURSE_OBSTACLES.some(o=>o.blocks&&Math.hypot((p.x-o.x)*.72/((o.radiusX??o.radius??0)+PLAYER_COLLISION_RADIUS+1),(p.y-o.y)/((o.radiusY??o.radius??0)+PLAYER_COLLISION_RADIUS+1))<1)){safe=false;break;}}
      if(safe)safePaths.push([a,b]);
    }
    RCCourseRenderer.buildAtlas((x,y)=>{
      if(BUNKER_SAND_ZONES.some(z=>Math.hypot((x-z.x)/z.radiusX,(y-z.y)/z.radiusY)<1))return "sand";
      if(FOOTING_HAZARD_ZONES.some(z=>Math.hypot((x-z.x)/z.radiusX,(y-z.y)/z.radiusY)<1))return "mud";
      return Math.abs(x)>courseZoneAt(y).fairwayHalfWidth?"rough":"grass";
    },safePaths);
  }
  function drawSolidCover(obstacle,height=2.2,neutral=false){
    const relative=p=>({depth:cameraRelativePoint(p,lookBackView().angle).y});
    if(relative(obstacle).depth<-(obstacle.radiusY||20)-2||relative(obstacle).depth>140)return;
    RCCourseRenderer.drawSolid(ctx,obstacle,worldToScreen,relative,height,neutral,state.player);
  }
  function rebuildChoicePresentation(){
    if(state.hole.joe.mode==='chase'||state.hole.detection>.18||state.hole.engagement.closeEscape.remaining>0)return null;
    if(state.mode!=="first_hole"||state.hole.rebuild.lab==="calibration"||state.hole.quietLog||state.hole.ballAim.active||state.hole.escapeFiling.active||state.hole.statusRequest.active||emergencyAppealState().eligible)return null;
    const owner=activeInteractionPromptOwner();
    if(owner?.targetId==="field-log")return {targetId:owner.targetId,labels:["Quiet · hold still","Loud · draw Joe here"],crouch:[true,false]};
    if(owner?.targetId==="release-review")return stationPlan(NIGHT_ORDER_ACTIONS[2]).active?null:{targetId:owner.targetId,labels:["Retreat to cart","Retreat to hedge"],crouch:[false,true]};
    const review=nearbySprintReview();
    if(review&&owner?.targetId===review.id)return {targetId:review.id,labels:["Take ball","Arm blackout"],crouch:[false,true]};
    return null;
  }
  function commitRebuildChoice(index){
    const choice=rebuildChoicePresentation();if(!choice||![0,1].includes(index))return false;
    const h=state.hole;h.rebuild.explicitChoice=choice.crouch[index];h.rebuild.padChoiceTarget=null;
    if(choice.targetId==="field-log"&&index===0)h.rebuild.forcedCrouch=true;
    interactWithCourse();h.rebuild.explicitChoice=null;return true;
  }
  function drawRebuiltHud(environment){
    const h=state.hole,v=focusedSurvivalPresentation(environment),size=gameplayReadability().compact?32:Math.max(20,Math.min(27,gameplayReadability().fontSize));
    const left={x:24,y:22,width:650,height:78};
    ctx.fillStyle="rgba(3,14,11,.8)";ctx.fillRect(left.x,left.y,left.width,left.height);
    const objective=h.rebuild.lab==="encounter"?h.nightOrderActionsCompleted.includes("audit-bell")?"Reach cover; lose Joe":"Lure Joe, ring bell, reach cover":v.action.text;
    drawText(objective,40,53,fittedTextSize(objective,size+1,618,16,true),"#e4ecda","left",true);
    const route=h.navigationGuide;
    const detail=h.rebuild.lab==="encounter"?`Bell encounter · ${h.golfBalls} balls · No records`:`${completedNightOrderActionCount()}/3 checks  ·  ${h.golfBalls} balls  ·  ${v.access}`;
    drawText(detail,40,84,fittedTextSize(detail,Math.max(17,size-3),618,15,true),"#b5c4a4","left",true);
    const danger=h.joe.mode==="chase"||h.detection>.18||h.hasLineOfSight||worldDistance(h.joe,state.player)<55;
    const payoff=tacticalPayoffVisible()?h.tacticalPayoff:null;
    if(danger||payoff||h.reviewLightsOutTimer>0||h.engagement.blackoutArmed){
      ctx.fillStyle="rgba(3,14,11,.84)";ctx.fillRect(772,22,484,78);
      const title=payoff?.title||v.threat;
      drawText(title,790,52,fittedTextSize(title,size,448,15,true),danger?"#f2ba91":"#acdcb9","left",true);
      const detail=payoff?.detail||(h.reviewLightsOutTimer>0?`Blackout: ${Math.ceil(h.reviewLightsOutTimer)}s`:h.engagement.blackoutArmed?"Blackout ready for next light":v.advice);
      drawText(detail,790,82,fittedTextSize(detail,size-2,448,14,true),"#c1d2bf","left",true);
    }
    const choice=rebuildChoicePresentation();
    if(choice){
      const text=inputCopy(`1: ${choice.labels[0]}   2: ${choice.labels[1]}`,`RB: switch · A: ${choice.labels[h.rebuild.padChoice]}`,"Choose an approach below");
      if(document.pointerLockElement===canvas||state.inputMethod==="gamepad")drawText(text,640,HEIGHT-168,fittedTextSize(text,gameplayReadability().compact?30:23,900,20,true),"#eed7a6","center",true);
    } else if(route?.target && !h.ballAim.active && !h.mapOpen){
      const rel=cameraRelativePoint(route.nextWaypoint||route.target),angle=Math.atan2(rel.x*.72,rel.y);
      const x=640+clamp(angle/(Math.PI*.75),-1,1)*260;
      ctx.fillStyle="#b6d4b0";ctx.beginPath();ctx.moveTo(x,112);ctx.lineTo(x-5,120);ctx.lineTo(x+5,120);ctx.fill();
      drawText(route.targetLabel||"Next check",640,140,16,"#b7c6b4","center",true);
    }
  }
  function startRebuildLab(kind){
    restoreRankedCareer();resetFirstHole(RUN_VARIANTS[0]);state.rehearsalCareer=state.career;state.career=JSON.parse(JSON.stringify(state.career));
    const h=state.hole;h.rehearsal=true;h.rebuild.lab=kind;h.tutorialVisible=false;h.practiceDrill.active=false;h.controlHintTimer=0;h.zoneBannerTimer=0;
    state.player.x=0;state.player.y=12;state.player.yaw=0;state.player.pitch=0;state.keys.clear();state.mode="first_hole";state.transitionAlpha=0;
    if(kind==="calibration"){h.joe.x=100;h.joe.y=700;h.joe.patrolPause=99999;}
    else {
      h.joe.x=44;h.joe.y=185;h.joe.patrolPause=2;h.nightOrderActionsCompleted=["field-log","release-review"];h.keyCollected=true;h.drainUnlocked=true;
      const brain=ensureJoeBrain(h);
      RCJoeNavigation.noteObjective(brain,"field-log","rehearsal",0);
      RCJoeNavigation.noteObjective(brain,"release-review","rehearsal",0);
    }
    document.getElementById("study-dialog")?.close();canvas.focus();ensureRebuildGround();
  }
  function updateCalibration(dt){
    const h=state.hole;h.elapsed+=dt;turnCamera((state.gamepad.lookX||0)*2.2*dt);tiltCamera(-(state.gamepad.lookY||0)*1.6*dt);
    const input=movementInput(),length=Math.max(1,Math.hypot(input.x,input.y));
    const world=cameraRelativeMovement({x:input.x/length,y:input.y/length});
    h.crouched=crouchHeld();h.focus=false;h.noise=0;h.detection=0;h.hasLineOfSight=false;
    const speed=h.crouched?RCFoundation.units.crouch:sprintHeld()?RCFoundation.units.sprint:RCFoundation.units.walk;
    h.lastMovementRequestedDistance=0;h.lastMovementAppliedDistance=0;h.lastMovementDeltaSeconds=dt;
    const ramp=spatialMotionScale(input,dt);const distance=movePlayerBy(world.x*speed*dt*ramp,world.y*speed*dt*ramp);h.locomotionPhase+=distance*strideRadiansPerMeter(sprintHeld(),h.crouched,false,0);
  }
  function drawCalibration(){
    ensureRebuildGround();ctx.fillStyle="#17272c";ctx.fillRect(0,0,WIDTH,HEIGHT);
    RCCourseRenderer.drawGround(ctx,state.player,cameraYaw(),{...COURSE_CAMERA,projectionOffsetX:courseCameraMotion().offsetX*.46},WIDTH,HEIGHT,true);
    const objects=[...CALIBRATION_OBSTACLES,{...CALIBRATION_MARKER,id:"lab-marker"}].sort((a,b)=>cameraRelativePoint(b).y-cameraRelativePoint(a).y);
    for(const o of objects){ if(o.id!=="lab-marker"){drawSolidCover(o,2.1,true);continue;}
      const p=worldToScreen(o.x,o.y);if(p.visible){const height=p.pixelsPerMeter*.9,width=p.pixelsPerMeter*.18;ctx.fillStyle="rgba(0,0,0,.3)";ctx.beginPath();ctx.ellipse(p.x,p.y,width,Math.max(1,width*.25),0,0,Math.PI*2);ctx.fill();ctx.fillStyle=state.hole.rebuild.markerReached?"#9fd9a8":"#e5be74";ctx.fillRect(p.x-width/2,p.y-height,width,height);}
    }
    drawText("MOVEMENT PRACTICE · NO RECORDS",32,42,25,"#e8e7ce","left",true);
    drawText("Circle the walls, pass the gap, then Use the gold marker.",32,76,20,"#d0dacb","left",true);
    drawText(state.hole.rebuild.markerReached
      ? inputCopy("Marker reached. Keep practising, or Escape to leave.","Marker reached. Keep practising, or Start to leave.","Marker reached. Keep practising, or Pause to leave.")
      : inputCopy(`${keyboardMovementCopy()} move · Mouse look · Escape pause`,"Left stick move · Right stick look · Start pause","Movement pad · Drag to look · Pause to leave"),640,680,20,"#e9d5ac","center",true);
    drawText("+",640,360,20,"#e8e7ce","center",true);
    if(state.inputMethod==="touch")drawTouchControls();
  }
  window.roughCutRebuild={
    startBriefing:(method)=>{if(state.mode==='first_hole'&&state.hole.tutorialVisible&&spatialCourseReady()){if(method==='touch')state.inputMethod='touch';dismissHoleTutorial(false);canvas.focus();render();}},
    tools:()=>({visible:state.mode==='first_hole'&&state.hole.mapOpen&&!practiceDrillActive()&&!state.hole.rebuild.lab,items:state.mode==='first_hole'&&state.hole.mapOpen?courseToolPresentation():[]}),
    captions:()=>({subtitles:state.subtitles,soundCaptions:state.soundCaptions}),
    setCaptionPreference:(key,value)=>{if(['subtitles','soundCaptions'].includes(key)){state[key]=Boolean(value);savePreferences();render();}},
    navigation:()=>({clearNavigation:state.clearNavigation}),
    setClearNavigation:value=>{state.clearNavigation=Boolean(value);savePreferences();render();},
    toggleMap:()=>{toggleCourseMap();render();},
    pauseMap:()=>{if(state.mode==='first_hole'){enterPause();render();}},
    selectResult:index=>{if(resultCutsceneActive())return;if(['victory','defeat'].includes(state.mode)&&Number.isInteger(index)&&index>=0&&index<resultActionPresentations(state.mode).length)state.resultIndex=index;},
    activateResult:index=>{if(resultCutsceneActive())return;if(['victory','defeat'].includes(state.mode)&&Number.isInteger(index)&&index>=0&&index<resultActionPresentations(state.mode).length){state.resultIndex=index;activateResultAction();render();if(state.mode==='first_hole')canvas.focus();}},
    selectPause:index=>{if(state.mode==='paused'&&Number.isInteger(index)&&index>=0&&index<PAUSE_ITEMS.length)state.pauseIndex=index;},
    activatePause:index=>{if(state.mode==='paused'&&Number.isInteger(index)&&index>=0&&index<PAUSE_ITEMS.length){state.pauseIndex=index;activatePause();render();if(state.mode==='first_hole')canvas.focus();}},
    // Exit plans show in the pause card (the course map is disabled since 0fdbfd2); Digit1/2 still choose in play.
    route:()=>{const paused=state.mode==="paused"&&!state.hole.rebuild.lab,visible=paused||state.mode==="first_hole"&&state.hole.mapOpen;return {dom:Boolean(window.RCScene3D?.domHud()&&spatialViewEnabled()),visible,paused,input:state.inputMethod,selected:state.hole.rebuild.preferredExit,plans:visible?exitPlanChoices():[]};},
    selectRoute:(route)=>{if(["shed","drain"].includes(route))state.hole.rebuild.preferredExit=route;},
    startLab:startRebuildLab,choices:rebuildChoicePresentation,choose:commitRebuildChoice,
    comfort:()=>Object.fromEntries(Object.keys(RCFoundation.defaults).map(k=>[k,state[k]])),
    setComfort:(key,value)=>{if(key in RCFoundation.defaults){if(key==='touchSprintToggle')touchRun.reset();state[key]=typeof RCFoundation.defaults[key]==="boolean"?Boolean(value):clamp(Number(value)||0,0,.6);savePreferences();}},
    summary:()=>({mode:state.mode,lab:state.hole.rebuild.lab,zone:courseZoneAt(state.player.y).name,route:state.hole.escapeRoute,seconds:state.hole.elapsed,checks:completedNightOrderActionCount(),events:state.hole.engagement.events}),
  };

  function freshEngagementState() {
    return {blackoutArmed:false,blackoutActivations:0,blackoutMovementSeconds:0,releaseCover:null,inspection:null,inspectionSeconds:0,closeEscape:freshCloseEscape(),notes:[],events:[],experience:{coverRest:freshCoverRest(),nightfall:freshCourseNightfall(),stationResponses:[],auditResponse:freshAuditResponse(),deadGreen:freshDeadGreen(),firstImpression:freshFirstImpression(),arrival:freshCourseArrival(),circuits:{used:[],active:[]},pendingChanges:[],queue:[],traces:[],timersUsed:[],timer:null,timerOutcome:null,aftermathClearSeconds:0,refuges:[],refuge:null,refugeSeconds:0,refugeWarning:false,finale:"checks",finaleRoute:null,closeCallReported:0}};
  }

  // Two authored one-use distractions. Their reachable winding boxes are on
  // the near side of existing carts, outside the collision hulls.
  let maintenanceTimerCache=null;
  function maintenanceTimers() {
    return maintenanceTimerCache ||= ["maze-cart", "release-cart"].map(id => {
      const cart = COURSE_OBSTACLES.find(o => o.id === id);
      return {id:`timer:${id}`,x:cart.x,y:cart.y-6.8,cartY:cart.y,radius:8.5};
    });
  }
  function nearbyMaintenanceTimer() { const h=state.hole, e=h.engagement.experience;
    if (practiceDrillActive() || h.rebuild.lab || e.timer) return null;
    return maintenanceTimers().find(t => !e.timersUsed.includes(t.id) && worldDistance(state.player,t)<t.radius && interactionVisible(t,t.radius)) || null;
  }
  // Read-only map information: authored tools, never enemy positions or a new
  // navigation target. Derive availability from the same state as Use.
  function courseToolPresentation(){ if(practiceDrillActive()||state.hole.rebuild.lab)return [];
    const e=state.hole.engagement.experience;
    const circuits=spatialViewEnabled()?COURSE_CIRCUITS.map((c,i)=>{
      const active=e.circuits.active.find(a=>a.id===c.id),spent=e.circuits.used.includes(c.id);
      return {id:c.id,marker:String.fromCharCode(65+i),x:c.x,y:c.y,label:`${c.label} SWITCH`,status:active?`DARK · ${Math.ceil(active.remaining)}s`:spent?'SPENT':'READY',detail:'16s dark · loud clack draws nearby Joe',spent:spent&&!active};
    }):[];
    return [...circuits,...maintenanceTimers().map((t,i)=>{
      const active=e.timer?.id===t.id?e.timer:null,spent=e.timersUsed.includes(t.id);
      return {id:t.id,marker:String.fromCharCode(67+i),x:t.x,y:t.y,label:i?'RELEASE CART':'MAZE CART',status:active?(active.phase==='winding'?`RINGS IN ${Math.ceil(active.remaining)}s`:`RINGING · ${Math.ceil(active.ringRemaining)}s`):spent?'SPENT':e.timer?'WAIT':'READY',detail:'4s fuse · leave before the bell rings',spent:spent&&!active};
    })];
  }
  function nearbyCourseCircuit(){
    if(!spatialViewEnabled()||practiceDrillActive()||state.hole.rebuild.lab)return null;
    return COURSE_CIRCUITS.find(c=>worldDistance(state.player,c)<c.radius&&interactionVisible(c,c.radius))||null;
  }
  function tripCourseCircuit(circuit){ const h=state.hole,e=h.engagement.experience,d=h.tensionDirector;
    if(suspenseProtected()||e.circuits.used.includes(circuit.id))return false;
    e.circuits.used.push(circuit.id);e.circuits.active.push({id:circuit.id,remaining:CIRCUIT_SECONDS});
    completeFieldInteraction(true);playEncounterMechanism('release-review',circuit);
    pushThreatCaption(`${circuit.label} SWITCH CLACKS — LIGHTS CUT`,circuit,'world',2.5,circuit.id);
    const heard=h.joe.mode==='patrol'&&!h.hasLineOfSight&&!h.distraction&&h.distractionTimer<=0&&
      !d.pendingIntercept&&!d.silentStalk&&!d.coverAudit&&worldDistance(h.joe,circuit)<140;
    if(heard){h.distraction={x:circuit.x,y:circuit.y,kind:'breaker_switch',sourceId:circuit.id,sourceLabel:`${circuit.label} SWITCH`,searchSeconds:2.8};h.distractionTimer=4;h.searchContext=null;h.lastSeenPlayer={x:circuit.x,y:circuit.y};h.joe.mode='investigate';}
    reserveSuspenseAccent('circuit_switch',6);
    setHoleMessage(`${circuit.label} LIGHTS CUT — 16s to cross. ${heard?'Joe heard the switch. Leave it behind.':'The switch was loud. Keep moving.'}`,3);
    recordEngagement('circuit_cut',{id:circuit.id,heard});return true;
  }
  function windMaintenanceTimer(timer) { const e=state.hole.engagement.experience;
    if(e.timer || e.timersUsed.includes(timer.id))return false;
    e.timersUsed.push(timer.id);e.timer={...timer,phase:"winding",remaining:4,ringRemaining:6,attracted:false,lastPulse:-1};
    completeFieldInteraction(true);
    recordEngagement("cart_timer_wound",{id:timer.id});
    setHoleMessage("TIMER WOUND — rings here in 4 seconds. Leave the cart before Joe checks it.",3.2);
    e.timerOutcome=null;
    playUiTone(280,.08,.025);return true;
  }
  function queueObjectiveAftermath(action,quiet) { const e=state.hole.engagement.experience;
    // Each completed check queues once; never accumulates a repeatable scare.
    const delay=quiet?5:Math.max(5,action.noiseSeconds+1.5);
    e.queue.push({id:action.id,x:action.x,y:action.y,quiet,ready:state.hole.elapsed+delay,expires:state.hole.elapsed+50});
    e.pendingChanges.push({id:action.id,x:action.x,y:action.y,quiet});
    if(action.id==="release-review")e.finale="breakaway";
  }
  function playEncounterMechanism(kind,source) {
    const {pan,gain}=courseSoundMix(source,state.player,lookBackView().angle);
    const bus=kind==="timer"?effectsBusGain:ambienceBusGain;
    if(kind==="timer" || kind==="audit-bell"){
      playTransientTone(kind==="timer"?780:620,kind==="timer"?740:410,.65,.027*gain,"sine",0,bus,pan);
      playTransientTone(1130,1050,.30,.011*gain,"sine",.13,bus,pan);
    }else if(kind==="field-log-page"){ playNoiseBurst(.16,.012*gain,2800,"bandpass",pan,0,bus);
      playNoiseBurst(.12,.007*gain,1900,"bandpass",pan,.15,bus);
    }else if(kind==="field-log"){ playNoiseBurst(.32,.023*gain,1200,"bandpass",pan,0,bus);
    }else{ playTransientTone(112,78,.12,.028*gain,"square",0,bus,pan);
      playNoiseBurst(.24,.018*gain,740,"bandpass",pan,.08,bus);
    }
  }
  function updateExperienceEncounters(dt) {
    const h=state.hole,e=h.engagement.experience,d=h.tensionDirector;
    for(const id of advanceCircuits(e.circuits,dt)){
      if(!suspenseProtected()&&h.joe.mode!=='chase'&&h.detection<.25&&!h.captions.some(c=>c.age<c.duration&&c.category!=='world')&&worldDistance(state.player,COURSE_CIRCUITS.find(c=>c.id===id))<100)
        pushThreatCaption(`${COURSE_CIRCUITS.find(c=>c.id===id).label} LIGHTS RETURNING`,null,'world',1.8,'circuit_return');
    }
    if(h.rebuild.lab || h.tutorialVisible || h.escapeFiling.sealing){
      if(advanceAuditResponse(e.auditResponse,dt,{interrupted:true})==='cancelled'){
        e.queue=e.queue.filter(entry=>entry.id!=='audit-bell');recordEngagement('audit_quiet_cancelled');
      }
      return;
    }
    updateFirstImpression(dt);
    updateDeadGreen(dt);
    if(advanceCourseArrival(e.arrival,dt,{active:!h.mapOpen,skip:h.quickRematch||h.rehearsal||state.player.y>70||h.elapsed>15&&e.arrival.phase==='waiting'})){
      const source={x:0,y:COURSE_MIN_Y-3};
      const {pan,gain}=courseSoundMix(source,state.player,lookBackView().angle);
      playTransientTone(148,62,.24,.032*gain,'triangle',0,effectsBusGain,pan);
      playNoiseBurst(.32,.026*gain,1650,'bandpass',pan,.08,effectsBusGain);
      pushThreatCaption('SOUTH GATE LATCHES — COURSE SECURED',source,'world',3,'course_arrival');
      recordEngagement('course_secured',{x:source.x,y:source.y});
    }
    if(!e.arrival.phoneCaptionShown&&arrivalPhoneVisible(e.arrival,!suspenseProtected()&&!activeInteractionPromptOwner()&&h.joe.mode==='patrol'&&!h.hasLineOfSight&&h.detection<.12)&&e.arrival.age-e.arrival.lockAt>=2.2){
      e.arrival.phoneCaptionShown=true;
      // The 3D view shows the phone and its message in the player's hand.
      if(!spatialViewEnabled()||state.soundCaptions)pushThreatCaption('PHONE: NIGHT ORDER DONE — CLOSED BY JOE',null,'world',3.5,'course_arrival');
    }
    const timer=e.timer;
    if(timer){ const clock=advanceCartTimer(timer,dt);
      if(clock.rang){ recordEngagement("cart_timer_rang",{id:timer.id});
        addWorldEffect("sound",timer.x,timer.y,6);
        pushThreatCaption("CART TIMER RINGS",timer,"world",2.4,"cart_timer");
      }
      if(timer.phase==="ringing" && !clock.expired){
        // A real four-second fuse. Sound can persist through a pursuit, but
        // attraction may only use the remaining ring window and never replaces
        // a chase, a player's lure, or a committed interaction.
        const pulse=Math.floor((6-timer.ringRemaining)/2);
        if(pulse!==timer.lastPulse){timer.lastPulse=pulse;playEncounterMechanism("timer",timer);}
        const busy=suspenseProtected() || h.joe.mode==="chase" || h.hasLineOfSight || h.distractionTimer>0;
        if(!timer.attracted && !busy){ timer.attracted=true;
          h.distraction={x:timer.x,y:timer.y,kind:"cart_timer",sourceId:timer.id};h.distractionTimer=timer.ringRemaining;
          h.searchContext=null;h.lastSeenPlayer={x:timer.x,y:timer.y};h.joe.mode="investigate";
          reserveSuspenseAccent("cart_timer",8);
          pushThreatCaption("CART TIMER RINGS — JOE CHECKS THE CART",timer,"world",2.4,"cart_timer");
          recordEngagement("cart_timer_drew_joe",{id:timer.id,remaining:timer.ringRemaining});
        }
      }
      if(clock.expired){ e.timer=null;
        e.timerOutcome={id:timer.id,attracted:timer.attracted,reported:timer.attracted};
        if(!timer.attracted){ e.timersUsed=e.timersUsed.filter(id=>id!==timer.id);
          recordEngagement("cart_timer_ignored",{id:timer.id});
        }
      }
    }
    const joeDistance=worldDistance(h.joe,state.player);
    const settled=h.joe.mode==="patrol" || h.joe.mode==="investigate" && joeDistance>110;
    const safe=!suspenseProtected() && settled && !h.hasLineOfSight && h.detection<.12 && joeDistance>78;
    let clearPresentation=safe && h.messageTimer<=0 && !activeInteractionPromptOwner();
    for(const pending of e.pendingChanges){
      pending.unseenSeconds=traceUnseenSeconds(pending,state.player,lookBackView().angle,dt);
      if(!pending.trace && pending.unseenSeconds>=.65){
        pending.trace=true;e.traces.push({id:pending.id,x:pending.x,y:pending.y,quiet:pending.quiet});
        recordEngagement('environment_changed',{id:pending.id});
      }
    }
    e.pendingChanges=e.pendingChanges.filter(change=>!change.trace);
    e.queue=e.queue.filter(beat=>beat.expires>h.elapsed && worldDistance(state.player,beat)<220);
    const beat=e.queue[0];
    // Searching old evidence far away must not starve every environmental
    // reply. Require a sustained clear interval; real close danger still wins.
    const narrativeSafe=!suspenseProtected() && ["patrol","search","investigate"].includes(h.joe.mode) && joeDistance>110 && !h.hasLineOfSight && h.detection<.5;
    e.aftermathClearSeconds=narrativeSafe?(e.aftermathClearSeconds||0)+dt:0;
    const priorityCaption=h.captions.some(c=>c.age<c.duration && c.category!=="world");
    const ownHush=e.auditResponse.phase==='quiet' && d.lastAccent==='audit_hush';
    const accentFree=!ghostOwnsSuspenseBeat() && d.reliefSeconds<=0 && (d.accentCooldown<=0||ownHush) && !d.pendingIntercept && !d.silentStalk && !d.coverAudit && !d.omen;
    const aftermathReady=beat && h.elapsed>=beat.ready && worldDistance(state.player,beat)>24 && e.aftermathClearSeconds>=2 && h.messageTimer<=0 && !priorityCaption && accentFree && !h.zoneSetPiece.active && !activeInteractionPromptOwner() && !joeBarkVisible();
    const response=advanceAuditResponse(e.auditResponse,dt,{ready:aftermathReady&&beat.id==='audit-bell',source:beat,
      interrupted:!beat||beat.id!=='audit-bell'||worldDistance(state.player,beat)<=24||!narrativeSafe||h.messageTimer>0||priorityCaption||!accentFree||!!h.zoneSetPiece.active||!!activeInteractionPromptOwner()||joeBarkVisible()});
    if(response==='quiet'){
      reserveSuspenseAccent('audit_hush',4);recordEngagement('audit_quiet');clearPresentation=false;
    }
    if(response==='cancelled'){
      e.queue=e.queue.filter(entry=>entry.id!=='audit-bell');recordEngagement('audit_quiet_cancelled');
    }
    if(e.auditResponse.phase==='quiet')clearPresentation=false;
    if(aftermathReady && (beat.id!=='audit-bell'||response==='answer')){ e.queue.shift();
      if(beat.id==='field-log'||beat.id==='release-review'){ e.stationResponses ||= [];
        if(!e.stationResponses.some(r=>r.id===beat.id))e.stationResponses.push({id:beat.id,x:beat.x,y:beat.y,quiet:!!beat.quiet,startedAt:h.elapsed,sounded:false});
      }
      const text=beat.id==="audit-bell"?"THE AUDIT BELL RINGS AGAIN":beat.id==="field-log"?(beat.quiet?"A PAGE TURNS WHERE YOU LEFT THE SILENT LOG":"THE STAMP REPEATS ONCE. THEN NOTHING."):"THE RELEASE HOOD CLICKS SHUT";
      pushThreatCaption(text,beat,"world",2.5,`aftermath:${beat.id}`);
      if(beat.id==='audit-bell')playEncounterMechanism(beat.id,beat);
      // These are environmental false alarms, not false Joe radar contacts.
      reserveSuspenseAccent("objective_aftermath",10);d.reliefSeconds=Math.max(d.reliefSeconds,5);
      recordEngagement("objective_aftermath",{id:beat.id,quiet:beat.quiet});
      clearPresentation=false;
    }
    // Use simulation time for contact sounds too: Pause cannot consume a
    // scheduled stamp impact or hood latch before the mechanism reaches it.
    for(const reply of e.stationResponses||[]){
      const contact=state.reducedMotion?0:reply.id==='release-review'?1.1:reply.quiet?0:.4;
      if(!reply.sounded&&h.elapsed-reply.startedAt>=contact){ reply.sounded=true;
        playEncounterMechanism(reply.id==='field-log'&&reply.quiet?'field-log-page':reply.id,reply);
      }
    }
    if(e.timerOutcome && !e.timerOutcome.reported && clearPresentation){ e.timerOutcome.reported=true;
      showTacticalPayoff("timer_ignored","HE IGNORED THE BELL","TIMER RESET // TRY AFTER BREAKING CONTACT");
      clearPresentation=false;
    }
    const shelter=h.shelterMemory,environment=getPlayerEnvironmentState();
    const rest=e.coverRest||(e.coverRest=freshCoverRest());
    // A nearby prop alone is not protection: the same obstacle must actually
    // block Joe's current line to the player. No changes to his AI or hearing.
    const refuge=safe && !h.playerAudible && h.crouched && !playerIsMoving() &&
      environment.hardCover && shelter.currentId===`cover:${environment.blocker}` &&
      !h.ballAim.active && !h.ballFlight && !h.quietLog && !h.statusRequest.active &&
      !d.pendingIntercept && !d.silentStalk && !d.coverAudit && !d.encounterActive &&
      !d.omen && !h.horrorDirector.visualFlash && !h.horrorDirector.manifestation &&
      !h.zoneSetPiece.active && !ghostOwnsSuspenseBeat() ? shelter.currentId:null;
    const restEvent=advanceCoverRest(rest,dt,{paused:state.mode!=='first_hole',coverId:refuge,eligible:!!refuge,
      clear:clearPresentation&&!joeBarkVisible()&&!h.captions.some(c=>c.age<c.duration&&c.category!=='world')});
    e.refuge=rest.coverId;e.refugeSeconds=rest.settle;e.refugeWarning=false;
    if(restEvent==='entered'){ recordEngagement('shelter_settled',{id:refuge});
      if(!e.refuges.includes(refuge)&&e.refuges.length<3){ e.refuges.push(refuge);
        showTacticalPayoff('shelter','A MOMENT TO BREATHE','SIGHT BLOCKED // PLAN YOUR NEXT COVER');
        recordEngagement('shelter_breath',{id:refuge});
      }
    }else if(restEvent==='left')recordEngagement('shelter_left');
    if(h.engagement.closeEscape.activations>e.closeCallReported && safe && clearPresentation){
      e.closeCallReported=h.engagement.closeEscape.activations;
      showTacticalPayoff("close_call","YOU BROKE CONTACT","COVER AND DISTANCE BOUGHT YOU TIME");
      recordEngagement("close_call_survived");
    }
    if(nightOrderActionsComplete()){
      const route=h.rebuild.preferredExit || (h.keyCollected?"shed":h.drainUnlocked?"drain":null);
      const ready=route==="shed"?h.keyCollected:route==="drain"?h.drainUnlocked:false;
      if(ready){ window.RCChapterSelect?.prewarm?.(route==="drain"?"under-green":"back-nine"); e.finaleRoute=route;
        if(h.escapeFiling.active)e.finale="filing";
        else if(e.finale==="filing")e.finale="approach";
        else if(e.finale!=="approach" && clearPresentation && !activeFieldActionBreakaway()){
          e.finale="approach";
          showTacticalPayoff("final_approach","THE WAY OUT IS READY",`${route==="shed"?"SHED KEY":"DRAIN VALVE"} PREPARED // SCOUT THE FINAL CROSSING`);
          reserveSuspenseAccent("final_approach",8);d.reliefSeconds=Math.max(d.reliefSeconds,4);
          recordEngagement("final_approach",{route});
        }
        if(e.finale==="approach"){ e.finaleAt??=h.elapsed;
          e.finaleSweep??="waiting";
          // One last inspection of an actual completed station. Never use
          // hidden player position, teleport Joe or override a live threat.
          if(e.finaleSweep==="waiting" && h.elapsed-e.finaleAt>35)e.finaleSweep="skipped";
          if(e.finaleSweep==="waiting" && h.elapsed-e.finaleAt>=8 && canScheduleSuspenseAccent() &&
             joeDistance>110 && !h.distraction && h.distractionTimer<=0 && clearPresentation){
            const desk=NIGHT_ORDER_ACTIONS.find(a=>a.id==="release-review");
            e.finaleSweep="announced";
            h.distraction={x:desk.x,y:desk.y,kind:"closing_round",sourceId:desk.id,sourceLabel:"RELEASE DESK",searchSeconds:2.8};h.distractionTimer=5;
            h.lastSeenPlayer={x:desk.x,y:desk.y};h.searchContext=null;h.joe.mode="investigate";
            playEncounterMechanism("release-review",desk);
            pushThreatCaption("THE RELEASE DESK CLACKS — JOE CHECKS IT AGAIN",desk,"world",3.5,"closing_round");
            reserveSuspenseAccent("closing_round",12);
            recordEngagement("closing_round",{route,x:desk.x,y:desk.y});
          }
        }
      }
    }
  }

  function exitPlanChoices() { const h=state.hole;
    return ['shed','drain'].map(id=>{ const ready=id==='shed'?h.keyCollected:h.drainUnlocked;
      const target=ready?(id==='shed'?SHED_EXIT:DRAIN_EXIT):(id==='shed'?activeKeyPoint():activeSprinklerPoint());
      const meters=Math.round(worldDistance(state.player,target)*RCQuality.scale.meters);
      const seconds=escapeFilingPreview(id).holdSeconds.toFixed(1);
      return {id,title:id==='shed'?'Maintenance shed · Ch. 2A (Back Nine)':'Drain passage · Ch. 2B (Under the Green)',
        access:ready?`Access ready · exit ${meters} m away`:`${id==='shed'?'Find shed key':'Open drain valve'} · ${meters} m away`,
        tradeoff:id==='shed'?`Surface route · ${seconds}s hold · ${ready?"key secured":"needs key"}`:`Tunnel route · ${seconds}s hold · valve wets turf`,
        checksLeft:NIGHT_ORDER_ACTIONS.length-completedNightOrderActionCount()};
    });
  }

  function shotDecisionHint() { const p=state.hole.ballAim.preview;if(!p)return '';
    const surface=p.finalSurface?.terrainLabel||p.initialSurface?.terrainLabel||'TURF';
    return `${p.banked?'BANK SHOT · ':''}${surface} · ${p.lureMultiplier<.95?'SHORTER DISTRACTION':p.lureMultiplier>1.05?'LONGER DISTRACTION':'BALL LURE'}`;
  }

  function runStyleSummary() { const h=state.hole,e=h.engagement.events;
    if(e.some(x=>x.type==='cart_timer_drew_joe') && h.chaseCount===0)return {title:'LEFT HIM WITH THE BELL',next:'Try the other exit, or a silent stamp without a timer.'};
    if(e.some(x=>x.type==='station'&&x.id==='release-review'&&x.signal===0))return {title:'OUTSMARTED THE REVIEW',next:'Try the other exit, or lure Joe into soaked turf.'};
    if(h.sandTrapCount+h.wetTrapCount>0)return {title:'USED THE COURSE AGAINST HIM',next:'Try a silent field log and a diverted release.'};
    if(h.chaseBreaks>0)return {title:'LOST HIM IN THE TURNS',next:'Try moving through without starting a chase.'};
    if(h.chaseCount===0)return {title:'A QUIET DEPARTURE',next:'Try a banked lure to open a different crossing.'};
    return {title:'MADE IT OUT',next:'Try a distant lure before signing the release.'};
  }

  function updateCloseEscape(dt,sensed=state.hole.hasLineOfSight||state.hole.playerAudible,interrupt=false) {
    const h=state.hole,escape=h.engagement.closeEscape,distance=worldDistance(h.joe,state.player);
    const clear=!lineBlockerBetween(h.joe,state.player);
    const heading=distance>.001?Math.atan2(state.player.y-h.joe.y,(state.player.x-h.joe.x)*.72):h.joe.effectHeading;
    const reach=Math.min(16,distance+4),target={x:clamp(h.joe.x+Math.cos(heading)*reach/.72,-112,112),y:clamp(h.joe.y+Math.sin(heading)*reach,4,COURSE_LENGTH)};
    const events=advanceCloseEscape(escape,dt,{safe:distance>42&&!h.hasLineOfSight&&!['chase','search'].includes(h.joe.mode),
      start:distance<12&&clear&&(sensed||distance<8.2),target,heading,interrupt});
    for(const event of events){ recordEngagement(event);
      if(event==='close_escape_warning'){
        pushThreatCaption('JOE BRACES THE MOWER — MOVE OFF ITS LINE',h.joe,'danger',.9,'close_escape');
        playThreatCue('chase');
      }else if(event==='close_push'){
        pushThreatCaption('MOWER PUSHES THROUGH — KEEP MOVING',h.joe,'danger',.7,'close_push');
      }else if(event==='close_push_recovery'&&distance>8.2){
        pushThreatCaption('JOE RECOVERS HIS GRIP — REACH COVER',h.joe,'danger',.85,'close_recovery');
      }
    }
  }

  function recordEngagement(type, detail = {}) { const h=state.hole, events=h.engagement.events;
    events.push({type,time:Number(h.elapsed.toFixed(2)),x:Math.round(state.player.x),y:Math.round(state.player.y),...detail});
    if (events.length>120) events.shift();
  }

  function fieldBreakawayTarget(action) { if (!action) return null;
    if (action.id !== "release-review") return action.breakaway;
    const north = state.hole.engagement.releaseCover ? state.hole.engagement.releaseCover === "hedge" : state.hole.crouched;
    return north ? {x:35,y:638,radius:8,coverId:"range-exit-right",coverLabel:"RELEASE HEDGE",instruction:"BREAK NORTHWEST BEHIND THE RELEASE HEDGE"} : {...action.breakaway,x:43,y:603};
  }

  function rangeLightingHint() {
    return activeRunVariant().id === "eastern_exception" ? "RANGE: WEST DIM // EAST BRIGHT" : activeRunVariant().id === "closing_shift" ? "LIGHTS TRADE SIDES // WATCH FIRST" : "RANGE: STEADY LIGHTS // USE COVER";
  }

  function updateEngagement(dt) { const h=state.hole,e=h.engagement;
    updateExperienceEncounters(dt);
    if (e.blackoutArmed && h.reviewLightsOutTimer<=0 && getPlayerEnvironmentState().lightExposure>=0.15) {
      e.blackoutArmed=false;h.reviewLightsOutTimer=REVIEW_LIGHTS_OUT_DURATION;e.blackoutActivations++;
      recordEngagement("blackout_triggered");
      showTacticalPayoff("blackout","LIGHTS OUT","18s TO CROSS // STAY QUIET");
    }
    if (h.reviewLightsOutTimer>0 && playerIsMoving()) e.blackoutMovementSeconds+=dt;
  }

  function updateDeadGreen(dt){ const h=state.hole,e=h.engagement.experience,d=h.tensionDirector;
    const calm=!h.hasLineOfSight&&!h.playerAudible&&h.detection<.12&&h.joe.mode!=='chase'&&worldDistance(h.joe,state.player)>110;
    const clear=!suspenseProtected()&&!activeInteractionPromptOwner()&&!ghostOwnsSuspenseBeat();
    const events=advanceDeadGreen(e.deadGreen,dt,{active:state.mode==='first_hole'&&!h.tutorialVisible&&!h.rebuild.lab,skip:h.quickRematch||(h.rehearsal&&!h.checkpointContinuation),
      y:state.player.y,distance:worldDistance(state.player,OLD_FINISH),calm,clear,
      accentFree:d.accentCooldown<=0&&d.reliefSeconds<=0&&!d.pendingIntercept&&!d.silentStalk&&!d.coverAudit&&!d.omen,
      visible:RCQuality.visibleTarget(state.player,OLD_FINISH,lookBackView().angle,state.player.pitch||0,h.crouched?1.12:1.65,Boolean(lineBlockerBetween(state.player,OLD_FINISH)))});
    for(const event of events){ recordEngagement(event,{x:OLD_FINISH.x,y:OLD_FINISH.y});
      if(event==='old_finish_seen'){d.reliefSeconds=Math.max(d.reliefSeconds,6);reserveSuspenseAccent(event,10);}
      if(event==='old_finish_revealed'&&calm&&clear)playEncounterMechanism('release-review',OLD_FINISH);
      if(event==='old_finish_notice')pushThreatCaption('OLD FINISH CLOSED — checks still count. Release Review is at the Night Range.',OLD_FINISH,'world',4,'old_finish_notice');
    }
  }

  function updateFirstImpression(dt){ const h=state.hole,e=h.engagement.experience,d=h.tensionDirector;
    const visible=target=>RCQuality.visibleTarget(state.player,target,lookBackView().angle,state.player.pitch||0,h.crouched?1.12:1.65,Boolean(lineBlockerBetween(state.player,target)));
    const clear=!suspenseProtected()&&!activeInteractionPromptOwner()&&!ghostOwnsSuspenseBeat();
    const events=advanceFirstImpression(e.firstImpression,dt,{
      active:state.mode==='first_hole'&&!h.tutorialVisible&&!h.rebuild.lab,
      skip:h.quickRematch||(h.rehearsal&&!h.checkpointContinuation),time:h.elapsed,playerY:state.player.y,
      calm:h.joe.mode==='patrol'&&!h.hasLineOfSight&&!h.playerAudible&&h.detection<.12&&!h.distraction&&!d.pendingIntercept&&!d.silentStalk&&!d.coverAudit,
      clear,apparitions:state.apparitions,accentFree:d.accentCooldown<=0&&d.reliefSeconds<=0&&!d.omen,
      joeVisible:visible({...h.joe,radius:140,interactionHeight:1.5}),joeDistance:worldDistance(h.joe,state.player),
      anomalyVisible:visible(TEE_ANOMALY), });
    for(const event of events){
      recordEngagement(event,event.startsWith('tee_anomaly')?{x:TEE_ANOMALY.x,y:TEE_ANOMALY.y}:{x:h.joe.x,y:h.joe.y});
      if(event==='joe_first_sighting'){ e.arrival.phoneDismissed=true;
        reserveSuspenseAccent(event,6);
      }else if(event==='tee_anomaly')reserveSuspenseAccent(event,8);
    }
  }

  const FIELD_NOTES = [
    {id:"course-sign",title:"WELCOME POLICY",color:"#d9b657",shape:0,text:"Welcome to the executive course. Employees may leave when all action items are closed. The exit survey is mandatory. The exit is aspirational."},
    {id:"audit-board",title:"BELL ETIQUETTE",color:"#e7af5a",shape:1,text:"Ring once for service. Ring twice for a performance review. Nobody has documented a third ring. Someone pencilled: pick your cover BEFORE asking for attention."},
    {id:"clubhouse-board",title:"LOST AND FOUND",color:"#7ecfda",shape:2,text:"Three groundskeepers, one shadow. WATCHER: the tilted head creeps when you look away. FOLLOWER: the stooped one moves with your footsteps; stop and it settles. DECEIVER: the lowered chin rushes where you WERE, then may reverse its retreat. Step aside. Trust the real mower, not the hollow breath."},
    {id:"service-board",title:"QUIET HOURS",color:"#99d9a7",shape:3,text:"Crouch to stamp silently; stay still until the ink dries. Brass timers on the service and release carts ring four seconds after winding. Leave before the bell. Each mechanism lasts one use. It rings for six seconds. If Joe ignores the whole bell, wind it again after breaking contact."},
    {id:"final-board",title:"GREEN OF THE MONTH",color:"#daac88",shape:4,text:"The original finish closed in 1987. Release Review moved to the Night Range; completed field checks remain valid. This green still wins Employee of the Month. Nobody remembers nominating it."},
    {id:"release-board",title:"EXIT INTERVIEW",color:"#e78c68",shape:5,text:"Was your visit productive? YES [ ] YES, WITH CONCERNS [ ]. A previous guest crossed out both and drew a drain. Joe has requested a follow-up."},
  ];
  let fieldJournalCache = null;
  function readFieldJournal() { if (fieldJournalCache===null) {
      try {const value=JSON.parse(localStorage.getItem("rough-cut.fieldnotes.v1")||"[]");fieldJournalCache=Array.isArray(value)?value.filter(id=>FIELD_NOTES.some(n=>n.id===id)):[];} catch {fieldJournalCache=[];}
    }
    return FIELD_NOTES.filter(n=>fieldJournalCache.includes(n.id)).map(({id,title,text})=>({id,title,text}));
  }
  function nearbyFieldNote() {
    return FIELD_NOTES.find(n=>(!practiceDrillActive()||n.id==='course-sign')&&!state.hole.engagement.notes.includes(n.id) && (()=>{const o=COURSE_OBSTACLES.find(o=>o.id===n.id);return o && interactionVisible(o,18) && worldDistance(state.player,o)<18;})()) || null;
  }
  function collectFieldNote(note) {
    state.hole.engagement.notes.push(note.id);recordEngagement("discovery",{id:note.id});
    if (!state.hole.rehearsal || state.hole.checkpointContinuation) {
      readFieldJournal();if (!fieldJournalCache.includes(note.id)) fieldJournalCache.push(note.id);
      try {localStorage.setItem("rough-cut.fieldnotes.v1",JSON.stringify(fieldJournalCache));} catch { /* Session journal remains available. */ }
    }
    completeFieldInteraction(true);
    setHoleMessage(`${note.title} — ${note.text}`,7);
    showTacticalPayoff("note","FIELD NOTE FOUND","PAUSE > FIELD JOURNAL");
  }
  function drawFieldLandmark(obstacle, point, width, height) {
    const note=FIELD_NOTES.find(n=>n.id===obstacle.id);
    if (!note) return;
    // Physical pennants share the board's projected anchor and depth ordering.
    const x=point.x+width*.28, y=point.y-height*.9, unit=clamp(width*.18,6,24);
    ctx.strokeStyle="#b8b79b";ctx.lineWidth=Math.max(1,point.scale*2);
    ctx.beginPath();ctx.moveTo(x,point.y-height*.25);ctx.lineTo(x,y-unit*(2+note.shape%3));ctx.stroke();
    ctx.fillStyle=note.color;
    for(let i=0;i<1+note.shape%3;i++) {
      const top=y-unit*(i+1);ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x+unit*1.5,top+unit*.4);
      ctx.lineTo(x+(note.shape%2?unit*.8:0),top+unit*.9);ctx.lineTo(x,top+unit*.9);ctx.closePath();ctx.fill();
      ctx.save();ctx.clip();ctx.fillStyle="rgba(4,15,9,.22)";
      ctx.fillRect(x,top+unit*.62,unit*1.5,unit*.3);
      ctx.fillRect(x+unit*.25,top,Math.max(1,unit*.08),unit);
      ctx.restore();
    }
  }
  // Elements looked up every frame are cached while they stay in the page.
  const frameElements=new Map();
  function frameElement(id){let element=frameElements.get(id);if(!element?.isConnected){element=document.getElementById(id);if(element)frameElements.set(id,element);}return element;}
  function studyDialogOpen() {return Boolean(frameElement("study-dialog")?.open||window.RCQualityUI?.isDialogOpen());}
  // The active camera beat, if any (see armCourseCameraBeat).
  let courseCameraBeat=null;
  function defeatCutsceneActive(){
    return Boolean(state.mode==="defeat" && courseCameraBeat?.kind==="defeat" && state.time<courseCameraBeat.duration && !state.reducedMotion);
  }
  function victoryCutsceneActive(){
    return Boolean(state.mode==="victory" && courseCameraBeat?.kind==="victory" && state.time<courseCameraBeat.duration && !state.reducedMotion && !state.manualTime);
  }
  function resultCutsceneActive(){ return defeatCutsceneActive() || victoryCutsceneActive();
  }
  window.roughCutStudy = {
    available:()=>["menu","paused","victory","defeat","clocked_out"].includes(state.mode) &&
      !(["victory","defeat"].includes(state.mode) && gameplayReadability().compact && !window.RCScene3D?.domHud()) &&
      !(courseCameraBeat?.kind===state.mode && state.time<courseCameraBeat.duration && !state.reducedMotion),
    prepare:()=>{state.keys.clear();clearTouchInputs(true);state.gamepad.inputX=0;state.gamepad.inputY=0;state.gamepad.lookX=0;state.gamepad.previousButtons=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected)?.buttons.map(b=>b.pressed||b.value>.5)||[];document.exitPointerLock?.();},
    journal:()=>readFieldJournal(), snapshot:()=>JSON.parse(window.export_rough_cut_playtest()),
    comfort:index=>{if(window.roughCutStudy.available())applyComfortPreset(index);}, audition:side=>{
      if(!window.roughCutStudy.available())return;
      ensureAudio();if(!audioContext)return;
      const panner=audioContext.createStereoPanner();panner.pan.value=side;panner.connect(effectsBusGain);
      playTransientTone(220,180,.35,.035,"sine",0,panner);
      playTransientTone(440,330,.18,.025,"sine",.45,panner);
      setTimeout(()=>panner.disconnect(),900);
    }, };

  function stationPlan(action) { const hole = state.hole;
    if (action.id === "field-log") {
      const quiet = hole.crouched && !hole.hasLineOfSight && hole.joe.mode !== "chase";
      return { tactic: "quiet_stamp", active: quiet, signalSeconds: quiet ? 0 : action.noiseSeconds,
        holdSeconds: quiet ? QUIET_LOG_DURATION : 0,
        hint: quiet ? `STAY CROUCHED + STILL ${QUIET_LOG_DURATION}s // NO SIGNAL // STAND FOR LOUD STAMP`
          : `LOUD STAMP ${STATION_WORK["field-log"].seconds}s // JOE WILL VERIFY HERE // SIGNAL ${action.noiseSeconds.toFixed(1)}s // BREAK TO SERVICE CART // ${hole.joe.mode === "chase" || hole.hasLineOfSight ? "LOSE JOE, THEN CROUCH FOR QUIET" : "CROUCH FOR QUIET"}`,
        reward: quiet ? "FILED UNHEARD // NO RETREAT NEEDED" : null };
    }
    if (action.id === "release-review") {
      const baited = hole.distractionTimer > .75 && ["golf_ball","cart_timer"].includes(hole.distraction?.kind) &&
        worldDistance(hole.distraction, action) >= 35 && hole.joe.mode === "investigate" && !hole.hasLineOfSight;
      const cover = fieldBreakawayTarget(action);
      return { tactic: "remote_diversion", active: Boolean(baited), signalSeconds: baited ? 0 : action.noiseSeconds,
        hint: baited ? `JOE TOOK THE LURE // NO SIGNAL // SIGN ${STATION_WORK["release-review"].quietSeconds}s AND LEAVE` : `LURE JOE AWAY FOR A QUIET SIGNATURE // OR SIGN ${STATION_WORK["release-review"].seconds}s AND RETREAT`,
        reward: baited ? "JOE STAYS WITH THE LURE // HEAD FOR YOUR EXIT" : `REACH ${cover.coverLabel}.` };
    }
    return { tactic: "plan_breakaway", active: true, signalSeconds: action.noiseSeconds,
      hint: `THREE TOLLS, ${STATION_WORK["audit-bell"].seconds}s // PICK YOUR ROUTE TO HEDGE TUNNEL FIRST`, reward: null };
  }

  function survivalThreatRead(environment) { const h = state.hole;
    if (h.engagement.closeEscape.remaining > 0) return {text:"JOE BRACES THE MOWER",advice:"MOVE OFF ITS LINE NOW",color:"#ffad89",icon:"!"};
    if(h.engagement.closeEscape.phase==='push')return {text:"MOWER PUSH COMMITTED",advice:"KEEP MOVING OFF ITS LINE",color:"#ffad89",icon:"!"};
    if(h.engagement.closeEscape.phase==='recovery')return {text:"JOE RECOVERS HIS GRIP",advice:"REACH COVER; KEEP YOUR DISTANCE",color:"#edc783",icon:"!"};
    if (h.joe.mode === "chase") return { text: h.hasLineOfSight ? "JOE SEES YOU" : "PURSUING LAST POSITION",
      advice: "BREAK SIGHT; CHANGE DIRECTION", color: "#ffad89", icon: "!" };
    if (h.detection > 0.12 && h.detectionSource === "sound") return { text: "JOE HEARD YOU", advice: "WALK OR CROUCH TO QUIETEN", color: "#edc783", icon: "!" };
    if (h.hasLineOfSight && h.detection > 0.12) return { text: "YOU ARE EXPOSED", advice: "PUT SOLID COVER BETWEEN YOU", color: "#edc783", icon: "!" };
    if (worldDistance(h.joe, state.player) > 100 && !h.hasLineOfSight && ["trail", "wake"].includes(h.detectionSource))
      return { text: "JOE IS CHECKING OLD EVIDENCE", advice: "KEEP YOUR NEXT MOVE QUIET", color: "#b7dcc7", icon: "?" };
    if (h.detectionSource === "trail") return { text: "JOE FOUND YOUR TRACKS", advice: "LEAVE ROUGH; CHANGE YOUR ROUTE", color: "#edc783", icon: "?" };
    if (h.detectionSource === "wake") return { text: "JOE NOTICED MOVEMENT", advice: "LEAVE THE OPEN LANE QUIETLY", color: "#edc783", icon: "?" };
    if (h.joe.mode === "search") return { text: "SEARCHING LAST POSITION", advice: "STAY HIDDEN; RELOCATE QUIETLY", color: "#edc783", icon: "?" };
    if (h.joe.mode === "investigate") return { text: "CHECKING A SOUND", advice: "MOVE WHILE JOE IS DISTRACTED", color: "#edc783", icon: "?" };
    return { text: "JOE IS PATROLLING", advice: environment.blocker ? "COVER BLOCKS HIS SIGHT" : "SCOUT YOUR NEXT COVER", color: "#b7dcc7", icon: "-" };
  }

  function dangerDirectionCaption() { if (!state.threatCaptions) return "";
    const p=state.player,j=state.hole.joe;
    const bearing=Math.atan2((j.x-p.x)*.72,j.y-p.y)-lookBackView().angle;
    const angle=Math.atan2(Math.sin(bearing),Math.cos(bearing));
    return Math.abs(angle)<.65?"AHEAD":Math.abs(angle)>2.5?"BEHIND":angle>0?"RIGHT":"LEFT";
  }

  function coverReadability(environment) {
    if (state.hole.hasLineOfSight) return "EXPOSED // SOLID COVER BREAKS SIGHT";
    if (environment.blocker) return state.hole.joe.mode === "chase" || state.hole.joe.mode === "search"
      ? "SIGHT BLOCKED // JOE KNOWS LAST POSITION" : "SIGHT BLOCKED // MOVE QUIETLY";
    if (environment.effectiveRough) return state.hole.crouched ? "ROUGH HIDES; FOOTSTEPS LEAVE A TRAIL" : "CROUCH FOR BETTER CONCEALMENT";
    return environment.turfLabel;
  }

  function experienceCoaching(next) { if (next.phase === "authorized") return "RELEASE AUTHORIZED";
    if (next.phase === "filing") return "STAY STILL // NEW MOVEMENT CANCELS";
    const h = state.hole;
    if (!state.guidedHints) return "";
    if (next.phase === "collision_recovery") return "FOLLOW THE SHORT CLEARANCE ROUTE";
    if (next.phase === "footing_escape") return "REACH FIRM GROUND TO REGAIN SPEED";
    if (next.phase === "field_signal_breakaway") return "CHECK SAVED // CLEAN BREAK IS A BONUS";
    if (h.joe.mode === "chase") return "COVER FIRST; THEN CHANGE YOUR ROUTE";
    if (h.fieldSignalBreakaway.lastOutcome?.completed && h.tensionDirector.reliefSeconds > 0)
      return "CLEAN BREAK // RELOCATE QUIETLY";
    const station = NIGHT_ORDER_ACTIONS.find(a => a.id === next.targetId);
    if (station && worldDistance(state.player, station) < 36) return stationPlan(station).hint;
    if (state.player.y > 545 && state.player.y < 635) return rangeLightingHint();
    if (practiceDrillActive()) return "OPTIONAL PRACTICE // MISSED BALLS CAN BE RECLAIMED";
    if (completedNightOrderActionCount() === 0) return "FOLLOW MINT LANTERNS TO CHECK 1";
    if (!h.keyCollected && !h.drainUnlocked) return "ONE KEY OR VALVE OPENS AN EXIT ROUTE";
    return "REVIEWS ARE OPTIONAL // SURVIVAL COMES FIRST";
  }

  function routeThreadVisible() {
    // Explore through physical paths and landmarks. Saved preferences and
    // Listen/Map must not restore an animated trail on the ground.
    return false;
  }

  function applyComfortPreset(index) { const preset = [
      {name:"STANDARD",lookSensitivity:1,freeLook:true,reducedMotion:false},
      {name:"CALM",lookSensitivity:.65,freeLook:true,reducedMotion:true},
      {name:"FIXED VIEW",lookSensitivity:1,freeLook:false,reducedMotion:true}][index];
    if (!preset) return;
    state.lookSensitivity=preset.lookSensitivity;
    state.reducedMotion=preset.reducedMotion;
    if (state.freeLook!==preset.freeLook) toggleSetting(SETTINGS_ROWS.find(r=>r.id==="free_look"));
    state.settingsNotice=`${preset.name} APPLIED`;
    savePreferences();
  }

  function replayPracticalLessons() { state.learnedControls={};
    state.learnedControlsByDevice={};
    state.lessonInputMethod=null;
    state.hole.lessonStartDistance=state.hole.travelDistance;
    state.hole.lookPracticeRadians=0;
    state.hole.practiceChips=0;
    state.hole.practiceInteractions=0;state.hole.coverPracticeSeconds=0;
    state.guidedHints=true;
    state.settingsNotice="LESSONS RESET · PRACTICE ON YOUR NEXT WALK";
    savePreferences();
  }

  function syncLessonInputDevice() {
    const method = ["gamepad","touch"].includes(state.inputMethod) ? state.inputMethod : "keyboard";
    if (state.lessonInputMethod === method) return;
    state.learnedControlsByDevice ||= {};
    state.learnedControls = state.learnedControlsByDevice[method] ||= {};
    state.lessonInputMethod = method;
    state.hole.lessonStartDistance = state.hole.travelDistance;
    state.hole.lookPracticeRadians = 0;
    state.hole.practiceChips = 0;
    state.hole.practiceInteractions=0;state.hole.coverPracticeSeconds=0;
  }

  function practicalLessonPresentation() { syncLessonInputDevice();
    const h=state.hole,environment=h.environment||getPlayerEnvironmentState();
    if (!state.guidedHints || h.tutorialVisible || h.rehearsal || h.messageTimer>0 || h.mapOpen || h.ballAim.active || h.ballFlight || h.escapeFiling.active || h.escapeFiling.sealing ||
        h.joe.mode!=="patrol" || h.hasLineOfSight || h.detection>.12 || h.engagement.closeEscape.remaining>0 || h.blockedTimer>0 || activeFieldActionBreakaway() || activeInteractionPromptOwner()) return null;
    const board=COURSE_OBSTACLES.find(o=>o.id==='course-sign');
    const cover=environment.hardCover||environment.effectiveRough||environment.nearestCover?.sight!==false&&environment.nearestCover?.blocks&&environment.nearestCoverDistance<12;
    const lesson=RCQuality.lesson(h,state.player,state.learnedControls,{freeLook:state.freeLook,welcome:!h.engagement.notes.includes('course-sign')&&worldDistance(state.player,board)<35,cover});
    if(!lesson)return null;
    const crouch=inputCopy(`${state.crouchToggle?'Tap':'Hold'} ${keyboardBindingLabel('crouch')}`,`${state.crouchToggle?'Tap':'Hold'} LB`,'Hold CROUCH');
    const instructions={
      move:inputCopy(`${keyboardMovementCopy()} to walk toward the lanterns`,'Left stick: walk toward the lanterns','Left pad: walk toward the lanterns'),
      look:inputCopy('Drag to look around · click to capture the mouse','Right stick: look around','Swipe open space to look around'),
      interact:inputCopy(`Optional welcome board · ${directionFromPlayer(board).toLowerCase()} · face it and press ${keyboardBindingLabel('interact')} nearby`,'Optional welcome board · face it and press A nearby','Optional welcome board · face it and tap USE nearby'),
      cover:environment.hardCover?`${crouch} · this cover blocks Joe’s view`:environment.effectiveRough?`${crouch} · rough grass quietens your movement`:`${crouch} · put the nearby hedge or solid object between you and Joe`,
      chip:inputCopy(`Optional lure practice · look west toward the range target · hold ${keyboardBindingLabel('chip')} · release`,'Optional lure practice · look toward the range target · hold X · release','Optional lure practice · look toward the range target · hold CHIP · release'),
    };
    return {...lesson,instruction:instructions[lesson.id]};
  }

  function updateExperienceEvidence(dt) { syncLessonInputDevice();
    const h=state.hole;
    const evidence=h.playtestEvidence ||= {version:1,variant:activeRunVariant().id,pressure:state.pursuitIntensity,
      seconds:{exploring:0,threatened:0,chased:0,hidden:0,waiting:0,learning:0},first:{},events:[],lastSignature:""};
    const learned=state.learnedControls,environment=h.environment || {};
    if(!h.rebuild.observedJoe&&RCQuality.visibleTarget(state.player,{...h.joe,radius:140,interactionHeight:1.5},cameraYaw(),state.player.pitch||0,h.crouched?1.12:1.65,Boolean(lineBlockerBetween(state.player,h.joe))))h.rebuild.observedJoe=true;
    const concealed=h.crouched&&!h.hasLineOfSight&&Boolean(environment.hardCover||environment.effectiveRough);
    h.coverPracticeSeconds=concealed?(h.coverPracticeSeconds||0)+dt:0;
    const skills={move:h.travelDistance-(h.lessonStartDistance||0)>=6,look:(h.lookPracticeRadians||0)>=.45,
      interact:(h.practiceInteractions||0)>0,chip:(h.practiceChips||0)>0,cover:h.coverPracticeSeconds>=.6};
    let changed=false;
    for(const [key,done] of Object.entries(skills)) if(done) {
      if(evidence.first[key]===undefined) evidence.first[key]=Number(h.elapsed.toFixed(2));
      if(!learned[key]&&!h.rehearsal) { learned[key]=true;changed=true;
        if(key==='cover'&&state.guidedHints&&h.joe.mode==='patrol'&&h.messageTimer<=0)setHoleMessage(environment.hardCover?'SOLID COVER — Joe cannot see you through this obstacle. Watch his route before moving.':'CROUCHED IN ROUGH — quieter movement, partial concealment. Solid cover blocks sight.',3);
      }
    }
    if(changed&&!h.rehearsal) savePreferences();
    const phase=h.joe.mode==="chase"?"chased":skills.cover?"hidden":h.detection>.12&&h.detectionSource?"threatened":practicalLessonPresentation()?"learning":playerIsMoving()?"exploring":"waiting";
    evidence.seconds[phase]+=dt;
    const checks=completedNightOrderActionCount();
    for(const [key,done] of Object.entries({firstCheck:checks>0,key:h.keyCollected,valve:h.drainUnlocked,allChecks:checks===3}))
      if(done&&evidence.first[key]===undefined)evidence.first[key]=Number(h.elapsed.toFixed(2));
    const signature=[h.joe.mode,h.detectionSource,checks,h.keyCollected,h.drainUnlocked,courseZoneAt(state.player.y).id].join("|");
    if(signature!==evidence.lastSignature) { evidence.lastSignature=signature;
      evidence.events.push({time:Number(h.elapsed.toFixed(2)),phase,joe:h.joe.mode,cause:h.detectionSource,
        checks,key:h.keyCollected,valve:h.drainUnlocked,x:Math.round(state.player.x),y:Math.round(state.player.y)});
      if(evidence.events.length>240)evidence.events.shift();
    }
  }

  window.export_rough_cut_playtest = () => JSON.stringify({
    version:2,ruleset:RUN_RULESET,mode:state.mode,rehearsal:Boolean(state.hole.rehearsal),
    engagement:state.hole.engagement, rewards:state.hole.reviewRewardChoices,
    filing:{attempts:state.hole.escapeFiling.attempts, interruption:state.hole.escapeFiling.lastInterruption, captured:state.hole.escapeFiling.capturedDuringFiling},
    comfort:{muted:state.muted,input:state.inputMethod,freeLook:state.freeLook,reducedMotion:state.reducedMotion,sensitivity:state.lookSensitivity,volume:state.volume},
    evidence:state.hole.playtestEvidence || null, capture:state.hole.captureReview?.counterplay || null,
    outcome:state.hole.escapeRoute || null, });


  let spatialDataCache=null;
  function spatialViewEnabled(){return Boolean(window.RCScene3D?.ready&&!window.RCScene3D.legacy);}
  function spatialCourseReady(){return Boolean(!spatialViewEnabled()||window.RCScene3D?.isReady?.(spatialCourseData().keyId));}
  function spatialPreferences(){return window.RCSpatialControls?.get()||{fov:58,mouse:1,controller:1,touch:1,invertVertical:false,acceleration:false};}
  function spatialFovLookScale(){if(!spatialViewEnabled())return 1;const fov=clamp(Number(spatialPreferences().fov)||58,45,85);return Math.tan(fov*Math.PI/360)/Math.tan(58*Math.PI/360);}
  function tiltCamera(delta,scaled=false){
    if(!spatialViewEnabled()||!state.freeLook||state.mode!=="first_hole"||state.hole.tutorialVisible||state.hole.escapeFiling.sealing||lookBackHeld()||!Number.isFinite(delta))return;
    const p=spatialPreferences();
    syncLessonInputDevice();const previousPitch=state.player.pitch||0;
    state.player.pitch=clamp((state.player.pitch||0)+delta*(scaled?1:state.lookSensitivity*spatialFovLookScale()*(p.invertVertical?-1:1)),-.85,.85);
    state.hole.lookPracticeRadians=(state.hole.lookPracticeRadians||0)+Math.abs(state.player.pitch-previousPitch);
  }
  // Shared on-foot walking motion. Authored course units become metres here
  // (x is narrower than y), so the stride matches the other on-foot chapters.
  const spatialWalker={x:0,y:0,speed:0,walk:0,sprinting:false},spatialPursuer={x:0,y:0};
  function spatialCameraWobble(){
    const h=state.hole,metres=RCQuality.scale.meters,dt=h.lastMovementDeltaSeconds||0;
    spatialWalker.x=state.player.x*RCQuality.scale.x*metres;spatialWalker.y=state.player.y*metres;
    spatialWalker.speed=dt>0?(h.lastMovementAppliedDistance||0)*metres/dt:0;spatialWalker.walk=(h.travelDistance||0)*metres;
    spatialWalker.sprinting=sprintHeld()&&!h.crouched;
    spatialPursuer.x=h.joe.x*RCQuality.scale.x*metres;spatialPursuer.y=h.joe.y*metres;
    return onFootCameraMotion(spatialWalker,spatialPursuer,state.cameraBob,state.reducedMotion);
  }
  function spatialCourseData(){
    const calibration=state.hole.rebuild.lab==='calibration',keyId=activeRunVariant().id+':'+calibration;
    if(spatialDataCache?.keyId===keyId)return spatialDataCache;
    const paths=calibration?[]:RCQuality.paths;
    return spatialDataCache={keyId,calibration,paths,soakZones:SPRINKLER_SOAK_ZONES,bounds:{maxX:COURSE_MAX_X,maxY:COURSE_LENGTH,minY:COURSE_MIN_Y},obstacles:calibration?CALIBRATION_OBSTACLES:COURSE_OBSTACLES,noiseHazards:calibration?[]:COURSE_NOISE_HAZARDS,zones:COURSE_ZONES,sand:BUNKER_SAND_ZONES,footing:FOOTING_HAZARD_ZONES,actions:NIGHT_ORDER_ACTIONS,reviews:activeSprintReviews(),notes:FIELD_NOTES.map(n=>({...COURSE_OBSTACLES.find(o=>o.id===n.id),...n})),key:activeKeyPoint(),valve:activeSprinklerPoint(),shed:SHED_EXIT,drain:DRAIN_EXIT,marker:CALIBRATION_MARKER,practice:TEE_PRACTICE_TARGET};
  }
  function spatialMotionScale(input,dt){
    return movementStartScale(state.hole.rebuild,input.x,input.y,dt,spatialViewEnabled()&&spatialPreferences().acceleration);
  }
  function spatialBallPosition(){ const h=state.hole,f=h.ballFlight,r=h.ballRoll;
    if(f)return courseBallFlightPosition(f,clamp(f.elapsed/f.duration,0,1));
    if(r)return courseBallRollPosition(r);return null;
  }
  function listeningPresentation(environment){ const h=state.hole;if(!h.focus)return null;
    const clues=[],add=(id,label,point,detail='')=>{if(point)clues.push({id,label,point,detail});};
    add('cover','Cover',environment.nearestCover);
    if(h.sprinklerSoakTimer>0&&environment.wetZone)add('wet',environment.wet?'In water':'Wet turf',environment.wetZone,environment.wet?`${Math.ceil(h.sprinklerSoakTimer)}s remain`:spatialDisplayUnits(`${Math.max(0,Math.round(environment.wetZoneEdgeDistance))}m to edge`));
    if(environment.sandZone&&(environment.sand||environment.sandZoneEdgeDistance<90))add('sand',environment.sand?'In sand':'Bunker',environment.sandZone,environment.sand?'Speed 72%':spatialDisplayUnits(`${Math.max(0,Math.round(environment.sandZoneEdgeDistance))}m to edge`));
    const request=activeChangeRequest();if(changeRequestEnabled(h)&&!h.changeRequestCollected&&!h.appealUsed&&worldDistance(state.player,request)<150)add('request',request.code,request);
    const ball=nearestRecoverableBall();if(ball.ball&&ball.distance<90)add('ball',golfBallDangerState(ball.ball).dangerous?'Risky ball':'Ball',ball.ball);
    if(environment.nearestTrack&&environment.nearestTrackDistance<52)add('track',environment.nearestTrack.discovered?'Found trail':'Bent grass',environment.nearestTrack);
    const cut=environment.recentJoeCut;
    if(cut&&environment.recentJoeCutDistance<=JOE_CUT_CLUE_MAX_DISTANCE){
      const logged=h.cutTraceLoggedIds.includes(cut.id),progress=logged?1:h.cutTraceCandidateId===cut.id?clamp(h.cutTraceProgress/CUT_TRACE_SCAN_SECONDS,0,1):0;
      const heading=listeningPoint({x:0,y:0},{x:Math.cos(cut.heading),y:Math.sin(cut.heading)},lookBackView().angle).bearing;
      add('cut',`${joeCutFreshness(cut)} cut`,cut,`${Math.ceil(cut.age)}s old · heads ${heading.toLowerCase()} · ${logged?'logged':`trace ${Math.round(progress*100)}%`}`);
    }
    return courseListeningRead({player:state.player,yaw:lookBackView().angle,joe:h.joe,search:listeningSearchRead(),cadence:h.cadenceRead,readSeconds:CADENCE_READ_SECONDS,clues});
  }
  function drawQualityHud(){ const hudStart=performance.now();
    const h=state.hole,environment=h.environment||getPlayerEnvironmentState(),view=focusedSurvivalPresentation(environment);
    const lesson=practicalLessonPresentation();
    const owner=activeInteractionPromptOwner(),choice=rebuildChoicePresentation();
    const danger=h.joe.mode==='chase'||h.detection>.18||h.engagement.closeEscape.remaining>0,threat=survivalThreatRead(environment);
    const instruction=h.engagement.closeEscape.remaining>0&&!h.escapeFiling.sealing?'danger':RCQuality.instructionOwner({sealing:h.escapeFiling.sealing,filing:h.escapeFiling.active,quiet:h.quietLog,aim:h.ballAim.active,danger,choice,interaction:owner,lesson});
    let goal=owner&&['interaction','choice'].includes(instruction)?owner.label:instruction==='lesson'?lesson.goal:instruction==='aim'?'Place a ball lure':instruction==='danger'?threat.text:view.action.text,context='',progress=null,progressLabel='';
    if(instruction==='lesson'&&!h.rehearsal)goal='FIRST: RING THE AUDIT BELL';
    if(instruction==='danger'&&state.threatCaptions)goal+=' · '+dangerDirectionCaption();
    if(h.rebuild.lab==='calibration'){goal='Movement practice';context=h.rebuild.markerReached?'Marker reached · Escape to leave':'Circle the walls, pass the opening, then Use the gold marker';}
    else if(h.escapeFiling.sealing){goal='Exit open';context='You made it';progress=1;}
    else if(h.engagement.closeEscape.remaining>0){context=threat.advice;}
    else if(h.escapeFiling.active){context='Opening exit · stay still · move to cancel';progress=h.escapeFiling.progress/h.escapeFiling.duration;}
    else if(h.quietLog){const useKey=inputCopy(keyboardBindingLabel('interact'),'A','USE');context=h.quietLog.quiet?`Quiet work (${h.quietLog.beats}/${STATION_WORK_BEATS} saved) · hold ${useKey} & stay still`:`Working (${h.quietLog.beats}/${STATION_WORK_BEATS} saved) · release ${useKey} to duck`;progress=h.quietLog.progress/h.quietLog.duration;progressLabel=`Beat ${Math.min(STATION_WORK_BEATS,h.quietLog.beats+1)} of ${STATION_WORK_BEATS}`;}
    else if(h.ballAim.active){context=inputCopy(`Release ${keyboardBindingLabel('chip')} to chip · ${keyboardBindingLabel('interact')} or Escape cancels`,'Release X to chip · B cancels','Release CHIP to shoot · Pause cancels')+' · '+shotDecisionHint();progress=h.ballAim.power;progressLabel=`Shot power · ${Math.round(progress*100)}%`;}
    else if(danger){context=threat.advice;}
    else if(choice){context=(choice.targetId==='release-review'?stationPlan(NIGHT_ORDER_ACTIONS[2]).hint+' · ':'')+inputCopy('Choose 1 or 2',`RB switches · A: ${choice.labels[h.rebuild.padChoice]}`,'Choose your approach');}
    else if(owner){context=owner.targetId==='audit-bell'?'3 tolls (saves each toll) · then reach the hedge tunnel · '+inputCopy(`Hold ${keyboardBindingLabel('interact')} to ring`,'Hold A to ring','Hold USE to ring'):owner.targetId==='release-review'&&stationPlan(NIGHT_ORDER_ACTIONS[2]).active?'Joe is checking your lure · '+inputCopy(`Hold ${keyboardBindingLabel('interact')} to sign`,'Hold A to sign','Hold USE to sign'):h.prompt;}
    else if(nearbyNoiseHazardAdvice()){context=nearbyNoiseHazardAdvice();}
    else if(lesson){context=lesson.instruction;}
    else if(h.messageTimer>0&&!h.message.startsWith(courseZoneAt(state.player.y).name))context=levelOneMessage(h.message);
    if(!context){
      const cut=h.engagement.experience.circuits.active.find(c=>worldDistance(state.player,COURSE_CIRCUITS.find(s=>s.id===c.id))<100);
      if(cut)context=`${COURSE_CIRCUITS.find(s=>s.id===cut.id).label} LIGHTS CUT · ${Math.ceil(cut.remaining)}s · Stay quiet in the dark`;
      else if((h.environment||getPlayerEnvironmentState()).lightExposure>.3)context='LIT GROUND · More visible if Joe has a clear view';
    }
    const statusArea=activeStatusRequestSpatialConsequence(),trace=h.cutTraceMemory;
    let evidenceCaption='';
    if(statusArea){
      const dx=(statusArea.target.x-state.player.x)*.72,dy=statusArea.target.y-state.player.y;
      const angle=Math.atan2(Math.sin(Math.atan2(dx,dy)-cameraYaw()),Math.cos(Math.atan2(dx,dy)-cameraYaw()));
      const bearing=Math.abs(angle)>Math.PI*.65?'BEHIND':Math.abs(angle)<Math.PI*.25?'AHEAD':angle>0?'RIGHT':'LEFT';
      evidenceCaption=statusArea.worldLabel+' · '+bearing;
    }else if(trace?.timer>0&&!h.focus){evidenceCaption='CUT TRACE · '+trace.freshness.toUpperCase()+' · Follow the ground heading';}
    const liveCaptions=(h.captions||[]).filter(c=>c.age<c.duration);
    const captionText=c=>c?c.text+(c.direction?' · '+c.direction:''):'';
    const captions=state.threatCaptions?captionText(liveCaptions.findLast(c=>!descriptiveMessage(c.text))):'';
    const soundCaption=state.soundCaptions?captionText(liveCaptions.findLast(c=>descriptiveMessage(c.text))):'';
    const target=owner?[...NIGHT_ORDER_ACTIONS,...activeSprintReviews(),...COURSE_OBSTACLES,activeChangeRequest(),{...activeKeyPoint(),id:'shed-key'},{...activeSprinklerPoint(),id:'sprinkler'},{...SHED_EXIT,id:'maintenance-shed'},{...DRAIN_EXIT,id:'drain-exit'}].find(o=>o.id===owner.targetId):null;
    const projectedTarget=target?RCScene3D.project(target,1.15):null;
    // Focus owns optional coaching; required interactions and danger keep their prompt.
    if(h.focus&&!h.escapeFiling.active&&!h.escapeFiling.sealing&&!h.quietLog&&!h.ballAim.active&&!danger&&!choice&&!owner)context='';
    const dangerAction=courseDangerAction(owner,{instruction,closePhase:h.engagement.closeEscape.phase,closeRemaining:h.engagement.closeEscape.remaining});
    RCQualityUI.render({action:normalizeDisplayText(dangerAction.action),consequence:normalizeDisplayText(spatialDisplayUnits(dangerAction.consequence)),listening:listeningPresentation(environment),scale:state.uiScale,target:projectedTarget?.visible?projectedTarget:null,zone:h.rebuild.lab?'Practice · no records':courseZoneAt(state.player.y).name,goal,context:normalizeDisplayText(spatialDisplayUnits(context)),progress,progressLabel,
      resources:`${h.golfBalls} balls · ${completedNightOrderActionCount()}/3 checks`+(h.keyCollected?' · Shed key':h.drainUnlocked?' · Drain open':'')+(h.changeRequestCollected&&!h.appealUsed?' · Appeal':'')+(h.crouched?' · Crouched':''),
      threat:danger&&instruction!=='danger'?threat.text:!danger&&tacticalPayoffVisible()?h.tacticalPayoff.title:'',danger,
      caption:h.ballAim.active||h.engagement.closeEscape.remaining>0?'':danger?soundCaption:evidenceCaption||captions||soundCaption||(!context&&joeBarkVisible()?h.joeBark:''),touch:state.inputMethod==='touch'?TOUCH_CONTROLS:null,moveX:state.touch.moveX,moveY:state.touch.moveY,touchHeld:{move:state.touch.movePointerId!==null,aim:state.touch.aimPointerId!==null,crouch:h.crouched,focus:h.focus,lookBack:state.touch.lookBackPointerId!==null},touchRunActive:touchRun.active,touchRunToggle:state.touchSprintToggle});
    RCScene3D.showDomHud();window.RCQualityTelemetry ||= {};window.RCQualityTelemetry.hudMs=performance.now()-hudStart;return true;
  }
  function spatialEffectsFrame(){ const h=state.hole;
    return {enabled:h.rebuild.lab!=="calibration",screen:state.mode==='first_hole'&&!h.mapOpen&&!h.tutorialVisible,
      lanternsOut:{level:h.dread?.darkLevel||0,since:h.dread?.darkAt==null?1e9:h.elapsed-h.dread.darkAt},
      nightfall:h.rebuild.lab?null:courseNightfall(h.engagement.experience.nightfall,h.elapsed),
      deadGreen:h.engagement.experience.deadGreen,arrival:h.engagement.experience.arrival,gateImpact:h.southGateImpactTimer,firstImpression:h.engagement.experience.firstImpression,
      arrivalPhoneClear:['first_hole','paused'].includes(state.mode)&&!h.tutorialVisible&&!h.mapOpen&&!h.focus&&!h.ballAim.active&&!h.ballFlight&&!activeInteractionPromptOwner()&&!h.hasLineOfSight&&h.joe.mode==='patrol'&&h.detection<.12,
      trails:h.turfMarks,pressure:threatAtmosphereState().pressure,concealment:h.concealment,
      documents:{request:changeRequestEnabled(h)&&!h.changeRequestCollected&&!h.appealUsed?activeChangeRequest():null,appeal:h.appealDocument},
      omen:h.tensionDirector.omen,zoneEvent:h.zoneSetPiece,forecast:h.cadenceRead?.forecast,trace:h.cutTraceMemory,statusArea:activeStatusRequestSpatialConsequence(),exit:h.engagement.experience.finaleRoute==="drain"?DRAIN_EXIT:SHED_EXIT,
      circuits:COURSE_CIRCUITS,circuitState:h.engagement.experience.circuits,aftermath:h.engagement.experience.traces,maintenanceTimers:maintenanceTimers(),timerUsed:h.engagement.experience.timersUsed,timerActive:h.engagement.experience.timer,
      suppressOriginal:!!(suspenseProtected()||h.tensionDirector.reliefSeconds>0||h.engagement.experience.coverRest?.active),
      fog:groundFogState(),wind:{strength:crosswindStrength(),direction:h.crosswind.direction},horror:h.horrorDirector,
      echo:currentCourseEcho(),spectral:SPECTRAL_COURSE_FIGURES,density:state.effectsDensity,clear:state.clearScenery,
      flashes:state.flashes,apparitions:state.apparitions,pursuitIntensity:state.pursuitIntensity,
      ghostInterference:state.ghostInterference,
      ghostSchedule:ghostSchedulingPolicy(h,state.player,suspenseProtected()||!!h.engagement.experience.coverRest?.active),
      accentCooldown:h.tensionDirector.accentCooldown,finale:h.engagement.experience.finale,finaleReady:!!h.engagement.experience.finaleRoute,exitCues:spatialViewEnabled(),
      suppressScares:!!(suspenseProtected()||h.engagement.experience.coverRest?.active||h.tensionDirector.reliefSeconds>0||h.tensionDirector.pendingIntercept||h.tensionDirector.silentStalk||h.tensionDirector.coverAudit||h.tensionDirector.encounterActive||h.distraction?.kind==='patrol_reposition')};
  }
  // Short camera beats at the three hard cuts of a round: looking up from the
  // phone on arrival, a whip toward Joe on capture and a rising pull-back on
  // escape. They only offset the rendered view. Simulation, timers, records
  // and the result panels are untouched, and Reduced motion skips them all.
  const COURSE_CAPTURE_HIT=.3;
  const COURSE_CAMERA_BEATS={arrive:1.25,defeat:.95,victory:3.55};
  const VICTORY_SEAL_SHARE=.27;
  const courseCameraView={x:0,y:0,yaw:0,pitch:0,roll:0,fov:0,rise:0,wobbleScale:1};
  function armCourseCameraBeat(kind){ const h=state.hole,p=state.player;courseCameraBeat=null;
    if(kind==='victory')h.victoryBeatDuration=0;
    if(state.reducedMotion||!state.freeLook||!spatialViewEnabled()||h.rebuild.lab)return;
    const scale=RCQuality.scale,yaw=cameraYaw();let turn=0,reach=0;
    if(kind==='defeat'){
      const dx=(h.joe.x-p.x)*scale.x,dy=h.joe.y-p.y;reach=Math.hypot(dx,dy)*scale.meters;
      turn=Math.atan2(Math.sin(Math.atan2(dx,dy)-yaw),Math.cos(Math.atan2(dx,dy)-yaw));
    }
    const start=kind==='victory'?(h.escapeFiling.cameraStart||{x:p.x,y:p.y,yaw:lookBackView().angle,pitch:p.pitch||0,eye:h.rebuild.eyeHeight||scale.eye}):null;
    const hadSeal=Boolean(kind==='victory'&&h.escapeFiling.cameraStart);
    courseCameraBeat={kind,duration:COURSE_CAMERA_BEATS[kind],from:kind==='arrive'?h.elapsed:0,yaw,turn,reach,pitch:p.pitch||0,start,hadSeal,route:h.escapeRoute||h.escapeFiling.route};
    if(kind==='victory')h.victoryBeatDuration=COURSE_CAMERA_BEATS.victory;
  }
  function evaluateExitCraneView(route,progress,drift,start){
    const h=state.hole,p=state.player,scale=RCQuality.scale,view=courseCameraView;
    const drain=route==='drain';
    const pull=Math.pow(progress,.72),lift=Math.pow(progress,1.16);
    const endX=(drain?-57.5:-5.5)+drift*(drain?3.6:3.8),endY=drain?655.5:654.5,endEye=drain?5.85:5.95;
    const worldX=lerp(start.x,endX,pull)+(drain?1.8:2.1)*Math.sin(pull*Math.PI);
    const worldY=lerp(start.y,endY,pull);
    const worldEye=lerp(start.eye,endEye,lift);
    const fx=drain?lerp(-78,-76.8,progress):lerp(-18,-19.2,progress);
    const fy=drain?lerp(702.2,700.4,progress):lerp(703.5,701.2,progress);
    const fh=drain?lerp(1.18,1.52,progress):lerp(1.36,1.68,progress);
    const dx=(fx-worldX)*scale.x,dy=fy-worldY,reach=Math.max(.5,Math.hypot(dx,dy)*scale.meters);
    const aimYaw=Math.atan2(dx,dy),aimPitch=Math.atan2(fh-worldEye,reach);
    const aimBlend=smoothstep(clamp(progress/.32,0,1));
    const turnDelta=Math.atan2(Math.sin(aimYaw-start.yaw),Math.cos(aimYaw-start.yaw));
    const worldYaw=start.yaw+turnDelta*aimBlend,worldPitch=lerp(start.pitch,aimPitch,aimBlend);
    const liveYaw=lookBackView().angle;
    view.x=worldX;view.y=worldY;
    view.yaw=Math.atan2(Math.sin(worldYaw-liveYaw),Math.cos(worldYaw-liveYaw));
    view.pitch=worldPitch-(p.pitch||0);
    view.rise=worldEye-h.rebuild.eyeHeight;
    view.roll=(drain?-1:1)*.024*Math.sin(progress*Math.PI);
    view.fov=16.5*smoothstep(progress);
    view.wobbleScale=1-smoothstep(clamp(progress/.18,0,1));
    return view;
  }
  function courseSealCameraView(){ const h=state.hole,f=h.escapeFiling;
    if(!f.sealing||state.reducedMotion||!state.freeLook||!(state.mode==='first_hole'||state.mode==='paused')||!spatialViewEnabled()||h.rebuild.lab)return null;
    const u=clamp(f.sealProgress/Math.max(.01,f.sealDuration),0,1);
    const start=f.cameraStart||(f.cameraStart={x:state.player.x,y:state.player.y,yaw:lookBackView().angle,pitch:state.player.pitch||0,eye:h.rebuild.eyeHeight||RCQuality.scale.eye});
    return evaluateExitCraneView(f.route||'shed',VICTORY_SEAL_SHARE*Math.pow(u,2.45),0,start);
  }
  function courseCameraBeatView(){ const beat=courseCameraBeat;if(!beat)return null;
    const h=state.hole,arriving=beat.kind==='arrive';
    if(state.reducedMotion||!(arriving?state.mode==='first_hole'||state.mode==='paused':state.mode===beat.kind)){courseCameraBeat=null;return null;}
    const t=((arriving?h.elapsed:state.time)-beat.from)/beat.duration;
    if(!(t>=0)||t>=1){courseCameraBeat=null;return null;}
    if(beat.kind==='victory'){ const base=beat.hadSeal?VICTORY_SEAL_SHARE:0;
      const progress=base+(1-base)*(1-Math.pow(1-t,beat.hadSeal?2.68:2.4));
      const drift=smoothstep(clamp((t-.36)/.64,0,1));
      return evaluateExitCraneView(beat.route||h.escapeRoute||'shed',progress,drift,beat.start||{x:state.player.x,y:state.player.y,yaw:lookBackView().angle,pitch:state.player.pitch||0,eye:h.rebuild.eyeHeight||RCQuality.scale.eye});
    }
    const view=courseCameraView,scale=RCQuality.scale,p=state.player;
    view.x=p.x;view.y=p.y;view.yaw=view.pitch=view.roll=view.fov=view.rise=0;view.wobbleScale=1;
    if(arriving){
      // Eyes come up from the phone to the course.
      const rest=1-smoothstep(t);view.pitch=-.34*rest;view.rise=-.06*rest;view.fov=-5*rest;
    }else if(beat.kind==='defeat'){
      // Snap round to him and lunge in at full speed; from the instant he
      // connects the same move crawls, so the hit hangs in slow motion.
      const hit=COURSE_CAPTURE_HIT,snap=1-Math.pow(1-clamp(t/(hit*.9),0,1),3),lunge=t<hit?.72*smoothstep(t/hit):.72+.28*Math.sqrt((t-hit)/(1-hit)),ring=t<hit?0:Math.sin((t-hit)*30)*Math.pow(1-(t-hit)/(1-hit),3);
      const face=Math.atan2(1.42-(h.rebuild.eyeHeight||scale.eye),Math.max(.6,beat.reach))-beat.pitch,step=Math.min(.42,Math.max(0,beat.reach-.75))*lunge/scale.meters;
      view.yaw=beat.turn*snap;view.pitch=face*snap+ring*.035;view.roll=ring*.05+beat.turn*.03*(1-snap);view.fov=-15*lunge;
      view.x=p.x+Math.sin(beat.yaw+beat.turn)*step/scale.x;view.y=p.y+Math.cos(beat.yaw+beat.turn)*step;
    }
    return view;
  }
  function drawCanvasExitCinema(route,letterbox,veil,glow,captionAlpha){ const drain=route==='drain';
    if(glow>0.004){
      const rg=ctx.createRadialGradient(WIDTH*(drain?.46:.48),HEIGHT*.46,24,WIDTH*.5,HEIGHT*.5,WIDTH*.68);
      rg.addColorStop(0,drain?`rgba(112,216,204,${(glow*.13).toFixed(3)})`:`rgba(244,186,104,${(glow*.14).toFixed(3)})`);
      rg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=rg;ctx.fillRect(0,0,WIDTH,HEIGHT);
    }
    if(letterbox>0.002){ const bar=Math.round(52*letterbox);
      ctx.fillStyle=drain?'#020a0a':'#030906';
      ctx.fillRect(0,0,WIDTH,bar);ctx.fillRect(0,HEIGHT-bar,WIDTH,bar);
      ctx.fillStyle=drain?`rgba(132,208,196,${(.28*letterbox).toFixed(3)})`:`rgba(208,184,126,${(.28*letterbox).toFixed(3)})`;
      ctx.fillRect(0,bar,WIDTH,1);ctx.fillRect(0,HEIGHT-bar-1,WIDTH,1);
    }
    if(captionAlpha>0.01){ ctx.save();ctx.globalAlpha=captionAlpha;
      drawText(drain?'STORM CULVERT · EXIT SECURED':'MAINTENANCE SHED · EXIT SECURED',WIDTH*.5,HEIGHT-68,14,drain?'#bce8df':'#ebd8ab','center',true);
      ctx.restore();
    }
    if(veil>0.002){
      ctx.fillStyle=drain?`rgba(2,11,11,${veil.toFixed(3)})`:`rgba(3,11,8,${veil.toFixed(3)})`;
      ctx.fillRect(0,0,WIDTH,HEIGHT);
    }
  }
  // Holds the result panel back for the length of the beat and draws the
  // course through the moving camera instead.
  function drawResultCameraBeat(){
    if(courseCameraBeat?.kind!==state.mode||!courseCameraBeatView())return false;
    if(!spatialViewEnabled()||!drawSpatialFirstHole(true))return false;
    if(state.mode==='defeat'){
      // The impact itself: one warm flash as he connects (only with Flashes
      // on), then the frame bruises toward the result panel. Drawn over the
      // view only; nothing in the round reads it.
      const t=state.time/courseCameraBeat.duration,flash=state.flashes?Math.max(0,1-Math.abs(t-COURSE_CAPTURE_HIT)/.07)*.5:0,bruise=clamp((t-COURSE_CAPTURE_HIT)/(1-COURSE_CAPTURE_HIT),0,1);
      if(bruise>0){ctx.fillStyle=`rgba(38,5,3,${bruise*bruise*.42})`;ctx.fillRect(0,0,WIDTH,HEIGHT);}
      if(flash>0){ctx.fillStyle=`rgba(255,232,196,${flash})`;ctx.fillRect(0,0,WIDTH,HEIGHT);}
    }else if(state.mode==='victory'){
      const t=clamp(state.time/courseCameraBeat.duration,0,1),route=state.hole.escapeRoute||'shed';
      const veil=smoothstep(clamp((t-.72)/.28,0,1));
      const glow=(.35+.5*Math.sin(t*Math.PI))*(1-veil*.75);
      const captionAlpha=smoothstep(clamp((t-.22)/.16,0,1))*(1-smoothstep(clamp((t-.68)/.18,0,1)));
      if(RCScene3D.domHud()){
        window.RCQualityUI?.cinema?.({active:true,phase:'victory',route,letterbox:1,veil,glow,captionAlpha});
        RCScene3D.showDomHud();
      }else{ drawCanvasExitCinema(route,1,veil,glow,captionAlpha);
      }
    }
    return true;
  }
  // Cosmetic scene events that want a sound (night-order/wildlife.js).
  function playNightPolishEvents(){ for(const e of RCScene3D.polishEvents?.()||[]){
      if(e.kind!=='bird_flush')continue;
      const scale=RCQuality.scale,destination=worldSoundDestination({x:e.x/(scale.x*scale.meters),y:-e.z/scale.meters},900);
      for(let i=0;i<6;i++)playNoiseBurst(.05,.03-i*.003,2600+i*180,'bandpass',0,i*.065,destination);
      if(state.soundCaptions)pushThreatCaption('BIRDS BREAK FROM A TREE',null,'world',1.8,'atmosphere_flavor');
    }
  }
  function drawSpatialFirstHole(resultBeat=false){
    const h=state.hole,calibration=h.rebuild.lab==='calibration',p=spatialPreferences();
    const wobble=spatialCameraWobble(),beat=courseCameraBeatView()||(!resultBeat?courseSealCameraView():null);
    if(resultBeat&&!beat)return false;
    const wobbleScale=beat?.wobbleScale??1;
    const basePolish=nightFeel.frame({distance:worldDistance(h.joe,state.player),chase:h.joe.mode==='chase',pressure:h.tensionDirector.pressure,activations:h.engagement.closeEscape.activations,reduced:state.reducedMotion,flashes:state.flashes,grain:state.filmGrain,paused:state.mode!=='first_hole',play:!h.tutorialVisible&&!h.rebuild.lab,sprint:spatialWalker.sprinting&&spatialWalker.speed>2});
    let polish=basePolish;
    if(resultBeat&&state.mode==='victory'&&courseCameraBeat){
      const vt=clamp(state.time/courseCameraBeat.duration,0,1),veil=smoothstep(clamp((vt-.72)/.28,0,1));
      const releaseFlash=state.flashes&&!state.reducedMotion?Math.max(0,1-vt/.26)*.085:0;
      polish={...basePolish,tension:0,pulse:0,flash:releaseFlash,flashColor:h.escapeRoute==='drain'?0xbef2ea:0xffe2ad,fade:1-veil*.45};
    }
    if(!RCScene3D.render(ctx,spatialCourseData(),{fx:spatialEffectsFrame(),reducedMotion:state.reducedMotion,paused:state.mode==='paused',photo:nightPhoto.view(),polish,player:beat&&(beat.x!==state.player.x||beat.y!==state.player.y)?{...state.player,x:beat.x,y:beat.y}:state.player,yaw:lookBackView().angle+(beat?.yaw||0),pitch:(state.player.pitch||0)+(beat?.pitch||0)+wobble.pitch*wobbleScale+(state.cameraShake&&!state.reducedMotion&&h.rebuild.impactTimer>0?Math.sin(h.elapsed*55)*h.rebuild.impactTimer*.035*wobbleScale:0),roll:wobble.roll*wobbleScale+(beat?.roll||0),fov:p.fov+(beat?.fov||0)+nightFeel.fovKick()*wobbleScale,resolution:p.resolution,crouched:h.crouched,eyeHeight:h.rebuild.eyeHeight+(beat?.rise||0),bob:wobble.height*wobbleScale,joe:h.joe,closeEscape:h.engagement.closeEscape,time:h.elapsed,inspecting:Boolean(h.engagement.inspection)||(h.joe.mode==='search'&&h.joe.brain?.intent==='inspect-evidence')||(h.engagement.experience.firstImpression.workRemaining>0&&h.joe.mode==='patrol'&&!h.hasLineOfSight&&!h.playerAudible&&h.detection<.12),soakSeconds:h.sprinklerSoakTimer,clearNavigation:state.clearNavigation,completed:h.nightOrderActionsCompleted,reviews:h.reviewsCleared,notes:h.engagement.notes,noiseHazards:h.noiseHazards,auditResponse:h.engagement.experience.auditResponse,stationResponses:h.engagement.experience.stationResponses,activation:h.nightOrderActivation,hasKey:h.keyCollected,valveOpen:h.drainUnlocked,markerReached:h.rebuild.markerReached,lightPower:floodlightPowerAt,ball:spatialBallPosition(),ballFlight:h.ballFlight,balls:h.recoverableBalls||[],particles:state.reducedMotion?[]:h.worldParticles,effects:h.worldEffects,steps:h.groundResponses,aim:h.ballAim.active?(h.ballAim.preview?.impact||h.ballAim.target||golfBallAimTarget()):null,exitRoute:h.escapeFiling.route||h.escapeRoute,exitFiling:h.escapeFiling.active,charge:h.ballAim.power,shotPlan:h.ballAim.preview,swing:h.escapeFiling.sealing||resultBeat?0:h.ballFlight?clamp(h.ballFlight.elapsed/.4,0,1):0,rest:h.ballAim.preview?.target,practiceDone:h.practiceDrill.completed,practiceActive:practiceDrillActive(),practiceStage:h.practiceDrill.stage,stationFeedback:h.stationFeedback,stationChoice:h.lastStationChoice,quietProgress:h.quietLog? h.quietLog.progress/h.quietLog.duration:0,exitProgress:h.escapeFiling.sealProgress/h.escapeFiling.sealDuration,exitComplete:h.escapeFiling.completed&&!h.escapeFiling.sealing,sealing:h.escapeFiling.sealing}))return false;
    playNightPolishEvents();
    if(resultBeat)return true;
    if(RCScene3D.domHud()&&state.mode==="paused")return true;
    if(RCScene3D.domHud()&&state.mode==="first_hole"&&!h.tutorialVisible){ drawQualityHud();
      if(h.escapeFiling.sealing&&!state.reducedMotion&&!h.rebuild.lab){
        const u=clamp(h.escapeFiling.sealProgress/Math.max(.01,h.escapeFiling.sealDuration),0,1);
        window.RCQualityUI?.cinema?.({active:true,phase:'sealing',route:h.escapeFiling.route||'shed',hudOpacity:1-smoothstep(clamp(u/.24,0,1)),letterbox:smoothstep(clamp((u-.10)/.46,0,1)),veil:0,glow:.35*smoothstep(u),captionAlpha:0});
      }
      if(h.mapOpen){
        const route=compactMapRoutePresentation(),threat=survivalThreatRead(h.environment||getPlayerEnvironmentState());
        RCQualityUI.map({route:normalizeDisplayText(spatialDisplayUnits(route.direction+' · '+route.target)),readiness:escapeReadiness().text,
          warning:threat.text,close:inputCopy('M / '+keyboardBindingLabel('controls')+' / Esc closes · 1 shed / 2 drain · Arrows scroll','Y / B closes · LB shed · RB drain · Stick scrolls','Close map to move'),
          zone:courseZoneAt(state.player.y).name,
          checks:NIGHT_ORDER_ACTIONS.map((a,i)=>({num:'0'+(i+1),label:normalizeDisplayText(a.label),done:h.nightOrderActionsCompleted.includes(a.id),beats:h.stationBeatProgress?.[a.id]||0})),
          inventory:[['Golf balls',`${h.golfBalls} in pocket`],['Shed key',h.keyCollected?'Collected ✓':'On grounds'],['Drain valve',h.drainUnlocked?'Opened ✓':'Closed'],...(h.overtime?[['Change requests',`${(h.reviewsCleared||[]).length} filed`]]:[])],
          paint:destination=>{const previousCtx=ctx;ctx=destination;ctx.save();ctx.scale(2,2);ctx.translate(-COURSE_MAP_X,-COURSE_MAP_Y);try{drawCourseMiniMap(true);}finally{ctx.restore();ctx=previousCtx;}}});
      }
      return true;
    }
    if(calibration){
      drawText('MOVEMENT PRACTICE',32,44,26,'#e8e7ce','left',true);drawText('Circle the cover, pass the gap, Use the gold marker.',32,78,21,'#d0dacb','left',true);
      drawText(h.rebuild.markerReached?'Marker reached. Escape to leave.':'Walk / sprint / crouch · Drag to look · Escape to pause',640,678,22,'#e9d5ac','center',true);
    }else{ drawRebuiltHud(h.environment||getPlayerEnvironmentState());
      const owner=activeInteractionPromptOwner(),lesson=practicalLessonPresentation(),message=h.prompt||lesson?.instruction;
      if(message&&!h.escapeFiling.active&&!h.escapeFiling.sealing&&!h.tutorialVisible&&!h.mapOpen&&!h.ballAim.active){
        ctx.fillStyle='rgba(3,14,11,.88)';ctx.fillRect(260,574,760,64);drawText(message,640,613,fittedTextSize(message,25,720,18,true),'#eee0b9','center',true);
      }
      if(owner){const target=[...NIGHT_ORDER_ACTIONS,...activeSprintReviews(),...COURSE_OBSTACLES].find(o=>o.id===owner.targetId);if(target){const q=RCScene3D.project(target,1.7);if(q?.visible){ctx.strokeStyle='#f2d9a0';ctx.lineWidth=2;ctx.strokeRect(q.x-12,q.y-12,24,24);}}}
      if(h.ballAim.active){drawText('Release to chip · '+Math.round(h.ballAim.power*100)+'% power',640,520,25,'#eedca5','center',true);}
      else if(h.quietLog){drawText((h.quietLog.quiet?'Quiet work · ':'Working · ')+Math.round(h.quietLog.progress/h.quietLog.duration*100)+'% · Move to '+(h.quietLog.quiet?'cancel':'abandon'),640,530,24,h.quietLog.quiet?'#c3e1c1':'#eedca5','center',true);}
      else if(!owner&&!lesson&&h.messageTimer>0&&levelOneMessage(h.message)&&!h.mapOpen&&!h.tutorialVisible&&!h.escapeFiling.active){drawText(levelOneMessage(h.message),640,550,fittedTextSize(levelOneMessage(h.message),20,920,15,true),'#d7deca','center',true);}
      drawCourseMiniMap();drawStatusRequestFeedback();drawEscapeFiling();drawThreatCaptions();drawJoeBark();
      if(h.tutorialVisible)drawTutorialBriefing();
    }
    if(!h.tutorialVisible&&!h.mapOpen){ctx.fillStyle='#d9e4d6';ctx.fillRect(638,358,4,4);}
    drawTouchControls();return true;
  }


  /**
   * Repairs common UTF-8 punctuation interpreted through Windows-1252.
   * Escaped code points keep this repair reliable under either decoding path.
   */
  function normalizeDisplayText(text) { if (typeof text !== "string" || text.length === 0 ||
      !/[^\x00-\x7f]/.test(text)
    ) { return text;
    }
    let normalized = text;
    for (let pass = 0;
      pass < 2;
      pass += 1
    ) { const previous = normalized;
      for (let index = 0;
        index <
          DISPLAY_TEXT_REPLACEMENTS.length;
        index += 1
      ) { const replacement = DISPLAY_TEXT_REPLACEMENTS[index];
        normalized = normalized
          .split(replacement[0])
          .join(replacement[1]);
      }
      if (normalized === previous) { break;
      }
    }
    return normalized;
  }

  function displayTextJsonReplacer(key, value) { return typeof value === "string"
      ? normalizeDisplayText(value)
      : value;
  }

  function spatialDisplayUnits(text){ if(!spatialViewEnabled()||typeof text!=="string")return text;
    const meters=n=>(Math.round(Number(n)*1.6)/10).toFixed(1).replace(/\.0$/,"");
    return text.replace(/(\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?m\b/g,(_,a,b)=>b?meters(a)+"/"+meters(b)+"m":meters(a)+"m");
  }
  function drawText(text, x, y, size, color, align = "left", heavy = false) { const displayText =
      normalizeDisplayText(spatialDisplayUnits(text));
    ctx.save();
    ctx.font = `${heavy ? "600 " : ""}${size}px ${spatialViewEnabled()?"system-ui, sans-serif":'"Courier New", monospace'}`;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "miter";
    if (heavy) { ctx.strokeStyle = "rgba(0,0,0,0.88)";
      ctx.lineWidth = spatialViewEnabled()?2:Math.max(3, Math.floor(size / 10));
      ctx.strokeText(displayText, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(displayText, x, y);
    ctx.restore();
  }

  function fittedTextSize(text, desiredSize, maxWidth, minimumSize = 10, heavy = false) {
    const displayText = normalizeDisplayText(spatialDisplayUnits(text));
    ctx.save();
    ctx.font = `${heavy ? "600 " : ""}${desiredSize}px ${spatialViewEnabled()?"system-ui, sans-serif":'"Courier New", monospace'}`;
    const measuredWidth = ctx.measureText(displayText).width;
    ctx.restore();
    if (measuredWidth <= maxWidth) { return desiredSize;
    }
    return Math.max(minimumSize, Math.floor(desiredSize * maxWidth /
          measuredWidth));
  }

  function strokeRect(x, y, width, height, color, lineWidth) { ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(x + lineWidth * 0.5, y + lineWidth * 0.5, width - lineWidth, height - lineWidth);
  }

  function polygon(points) { ctx.beginPath();
    points.forEach(([x, y], index) => { if (index === 0) { ctx.moveTo(x, y);
      } else { ctx.lineTo(x, y);
      }
    });
    ctx.closePath();
    ctx.fill();
  }

  function accessibleGameStatusText() {
    if(state.mode==='opening_story')return 'Opening story. Use Next and Back to read, or Skip intro to open the game guide.';
    if (state.mode === "gate") {
      return "Rough Cut opening gate. Activate the game to begin the incident.";
    }
    if (state.mode === "intro") {
      return "Opening incident playing. The clubhouse menu opens when it finishes.";
    }
    if (state.mode === "menu" || state.mode === "claim"
    ) {
      return `Clubhouse menu. Selected: ${MENU_ITEMS[state.menuIndex]}. ${state.status}`;
    }
    if (state.mode === "settings") { if (state.settingsPage === "bindings") {
        return `Keyboard bindings. ${state.bindingStatus}`;
      }
      const setting = SETTINGS_ROWS[state.settingsIndex];
      const value = setting.type === "toggle"
          ? state[setting.key]
            ? "on"
            : "off"
          : settingDisplayValue(setting);
      return `Settings. Selected: ${setting.label}. Value: ${value}.`;
    }
    if (state.mode === "first_hole"
    ) { if (state.hole.tutorialVisible) {
        return "Night Order briefing. Complete the Audit Bell, Field Log and Release Review, then escape through the shed with a key or the drain with its valve open. Confirm when ready.";
      }
      const zone = courseZoneAt(state.player.y)
          .name;
      const joeState = state.hole.joe.mode === "chase"
          ? "Joe is pursuing you"
          : state.hole.joe.mode === "search"
            ? "Joe is searching"
            : state.hole.joe.mode === "investigate"
              ? "Joe is investigating"
              : "Joe is patrolling";
      return `Gameplay. Zone: ${zone}. Objective: ${currentHoleObjective()}. ${joeState}.`;
    }
    if (state.mode === "paused") {
      return `Game paused. Selected: ${PAUSE_ITEMS[state.pauseIndex]}. Objective: ${currentHoleObjective()}.`;
    }
    if (state.mode === "victory") {
      return `Escape filed. Selected result action: ${resultActionPresentations("victory")[state.resultIndex].label}.`;
    }
    if (state.mode === "defeat") {
      return `Joe caught the player. Selected result action: ${resultActionPresentations(state.mode)[state.resultIndex].id}.`;
    }
    if (state.mode === "clocked_out") { return "Shift ended. Activate to return to the clubhouse.";
    }
    return "Rough Cut is ready.";
  }

  function syncAccessibleGameStatus() {
    // Keep the canvas description current after remapping or changing comfort
    // modes, even when the live gameplay status itself has not changed.
    if (accessibleInstructions) {
      const instructions = `Move with ${keyboardMovementCopy()} relative to your view. Click for mouse look or drag to look. ${onFootActionVerb('sprint','keyboard',state)} ${keyboardBindingLabel('sprint')} to run; ${onFootActionVerb('crouch','keyboard',state)} ${keyboardBindingLabel('crouch')} to crouch. Hold ${keyboardBindingLabel('focus')} to listen and ${keyboardBindingLabel('look_back')} to glance behind; ${keyboardBindingLabel('interact')} uses. Escape pauses and releases the mouse. Controller: left stick moves, right stick looks; ${onFootActionVerb('sprint','gamepad',state)} RT to run, ${onFootActionVerb('crouch','gamepad',state)} LB to crouch. Touch: movement pad and swipe to look; ${onFootActionVerb('sprint','touch',state)} Run to sprint, hold Crouch to crouch. F toggles fullscreen.`;
      if (accessibleInstructions.textContent !== instructions) accessibleInstructions.textContent = instructions;
    }
    if (!accessibleStatus) { return;
    }
    const nextStatus = normalizeDisplayText(accessibleGameStatusText());
    if (nextStatus === lastAccessibleStatus
    ) { return;
    }
    lastAccessibleStatus = nextStatus;
    accessibleStatus.textContent = nextStatus;
  }

  function render() {
    const portrait=Boolean(((state.mode==='settings'&&window.RCCourseSettings)||(['menu','claim','clocked_out'].includes(state.mode)&&window.RCCourseMenu)||(window.RCScene3D?.domHud()&&spatialViewEnabled()&&['first_hole','paused','victory','defeat'].includes(state.mode)))&&window.innerHeight>window.innerWidth);
    if(state.mode!=='settings')window.RCCourseSettings?.hide();
    if(!['menu','claim','clocked_out'].includes(state.mode))window.RCCourseMenu?.hide();
    const shell=frameElement('game-shell');
    const introVisible=['gate','intro'].includes(state.mode);if(shell.dataset.intro!==String(introVisible))shell.dataset.intro=String(introVisible);
    if(shell.dataset.coursePortrait!==String(portrait))shell.dataset.coursePortrait=String(portrait);
    const viewportKey=portrait?`${canvas.clientWidth}:${canvas.clientHeight}`:'landscape';
    if(viewportKey!==touchViewportKey){
      // Rotation cannot leave a finger steering an obsolete control region.
      const screenKey=`${window.innerWidth}:${window.innerHeight}`;
      if(touchScreenKey&&screenKey!==touchScreenKey)clearTouchInputs(true);
      touchScreenKey=screenKey;
      Object.assign(TOUCH_CONTROLS,portrait?portraitTouchControls(canvas.clientWidth,canvas.clientHeight):structuredClone(LANDSCAPE_TOUCH_CONTROLS));
      touchViewportKey=viewportKey;
    }
    // A still DOM menu needs no canvas repaint or GPU upload while idle.
    // Keep assets, input, records and viewport changes observable without
    // including the continuously advancing clock in its presentation key.
    const clubhouse=['menu','claim','clocked_out'].includes(state.mode)&&window.RCCourseMenu;
    if(clubhouse){ const key=menuRenderKey();
      if(key===lastMenuRenderKey)return;
      lastMenuRenderKey=key;
    }else lastMenuRenderKey='';
    // The opaque DOM briefing owns the screen after preparation. Keep input and
    // readiness live without redrawing the hidden course or uploading its canvas.
    if(state.mode==='first_hole'&&state.hole.tutorialVisible&&spatialViewEnabled()&&window.RCQualityUI?.briefing&&spatialCourseReady()){
      const loading=frameElement('course-loading');if(loading&&!loading.hidden)loading.hidden=true;
      const key=[state.inputMethod,state.hole.overtime,state.uiScale,window.innerWidth,window.innerHeight,keyboardBindingLabel('interact'),keyboardBindingLabel('chip')].join(':');
      if(key===lastBriefingRenderKey)return;lastBriefingRenderKey=key;
      window.RCQualityUI.mode(state.mode,true);drawTutorialBriefing();syncAccessibleGameStatus();return;
    }
    lastBriefingRenderKey='';
    // Retain the paused presentation until its selection, preferences or size change.
    if(state.mode==='paused'&&spatialViewEnabled()&&window.RCScene3D?.domHud()){
      const key=JSON.stringify([state.pauseIndex,state.inputMethod,state.uiScale,state.freeLook,state.threatCaptions,state.player.x,state.player.y,state.hole.elapsed,state.hole.golfBalls,state.hole.nightOrderActionsCompleted,state.hole.keyCollected,state.hole.drainUnlocked,state.hole.rebuild.lessonComplete,state.hole.mapOpen,state.hole.focus,state.transitionAlpha,window.innerWidth,window.innerHeight,nightPhoto.view(),state.filmGrain,state.graphicsQualityIndex]);
      if(key===render.pausedThemeKey)return;render.pausedThemeKey=key;
    }else render.pausedThemeKey='';
    refreshThreatCaptionBearings();
    // The full-screen illustrated dialog owns presentation. Do not repeatedly
    // upload a hidden canvas or render the 3D course behind still illustrations.
    if(state.mode==='opening_story'){ window.RCQualityUI?.hide();window.RCQualityUI?.mode(state.mode);
      window.RCRebuildUI?.renderChoices(state.inputMethod);
      syncAccessibleGameStatus();return;
    }
    window.RCScene3D?.beginFrame();
    if (state.mode !== "first_hole" && document.pointerLockElement === canvas) document.exitPointerLock?.();
    const renderStartedAt = performance.now();
    renderFrameCache.cameraFrame = null;
    renderFrameCache.threat = null;
    renderFrameCache.locomotion = null;
    renderFrameCache.blockerCallouts = null;
    renderFrameCache.worldContextCue = null;
    renderFrameCache.coverGroundCue = null;
    ctx.imageSmoothingEnabled = false;
    const skip2dClear = spatialViewEnabled() && Boolean(window.RCScene3D?.domHud?.()) && (state.mode === "first_hole" || state.mode === "paused") && !state.hole.tutorialVisible && state.transitionAlpha <= 0.001;
    if (skip2dClear) {
      if (!renderFrameCache.domHudCleared) { ctx.clearRect(0, 0, WIDTH, HEIGHT); renderFrameCache.domHudCleared = true; }
    } else {
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      renderFrameCache.domHudCleared = false;
    }
    switch (state.mode) { case "gate": drawGate();
        break;
      case "intro": drawIntro();
        break;
      case "menu": case "claim": drawMenu();
        break;
      case "settings": drawSettings();
        break;
      case "first_hole": drawFirstHole();
        break;
      case "paused": drawPause();
        break;
      case "victory": drawVictory();
        break;
      case "defeat": drawDefeat();
        break;
      case "clocked_out": drawClockedOut();
        break;
      default: drawGate();
    }
    if (!["first_hole", "paused"].includes(state.mode)) drawScreenTexture();
    const suppressTransition = state.mode === "first_hole" && state.hole.tutorialVisible;
    if (!suppressTransition && state.transitionAlpha > 0.001) {
      const resultTransitionScale = ["victory", "defeat"].includes(state.mode) ? 0.28 : 1;
      ctx.fillStyle = `rgba(0,0,0,${smoothstep(state.transitionAlpha) * resultTransitionScale})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    window.RCQualityUI?.mode(state.mode,state.hole.tutorialVisible&&spatialViewEnabled());
    window.RCRebuildUI?.renderChoices(state.inputMethod);
    window.RCScene3D?.present(state.mode==='paused'?JSON.stringify([state.pauseIndex,state.inputMethod,state.uiScale,state.freeLook,state.threatCaptions,state.player.x,state.player.y,state.hole.elapsed,state.hole.golfBalls,state.hole.nightOrderActionsCompleted,state.hole.keyCollected,state.hole.drainUnlocked,state.hole.rebuild.lessonComplete,state.hole.mapOpen,state.hole.focus,state.transitionAlpha,window.innerWidth,window.innerHeight]):null);
    recordRenderPerformance(performance.now() -
        renderStartedAt);
    syncAccessibleGameStatus();
  }

  function update(delta) { const dt = Math.min(delta, 0.05);
    pollGamepad(dt);
    if(state.mode==='opening_story'){state.time+=dt;mouseLook.reset();return;}
    const preparing=state.mode==="first_hole"&&window.RCScene3D?.isPreparing();
    if(state.mode!=="first_hole"||!state.freeLook||state.inputMethod!=="keyboard"||state.hole.tutorialVisible||state.hole.mapOpen||state.hole.escapeFiling.sealing||lookBackHeld()||preparing)mouseLook.reset();
    else {const look=mouseLook.sample(dt);turnCamera(look.x,true);tiltCamera(look.y,true);}
    if(preparing)return;
    if(state.mode==="settings" && state.settingsPage!=="bindings" && settingsCategory()===1 && state.freeLook)
      state.lookPreviewYaw=(state.lookPreviewYaw||0)+(state.gamepad.lookX||0)*2.2*delta*state.lookSensitivity*(state.invertLook?-1:1);
    state.time += dt;
    if(state.mode==="first_hole"){state.hole.rebuild.impactTimer=Math.max(0,state.hole.rebuild.impactTimer-dt);state.hole.rebuild.eyeHeight=RCQuality.stanceHeight(state.hole.rebuild.eyeHeight,state.hole.crouched,dt,state.reducedMotion);}
    // Reduced motion keeps the black dip but makes it brief.
    state.transitionAlpha = Math.max(0, state.transitionAlpha - dt * (state.reducedMotion ? 9 : 2.25));
    if(state.mode==="first_hole"&&state.hole.rebuild.lab==="calibration"){updateCalibration(dt);updateAudio();return;}
    if(state.mode==="first_hole"&&state.hole.rebuild.lab==="encounter"&&!state.hole.rebuild.lessonComplete&&state.hole.fieldSignalBreakaway.completed.includes("audit-bell")){
      state.hole.rebuild.lessonComplete=true;enterPause();return;
    }

    if (state.mode === "menu" && state.pendingCourseStart
    ) { const courseAssets = gameplayAssetSummary();
      state.status =
        `PREPARING COURSE // ${courseAssets.percent}%`;
      if (courseAssets.ready) { enterFirstHoleGuide();
      }
    }

    if (state.mode === "intro") {
      if (!state.stingerPlayed && state.time >= (window.RCIntroPresentation?.timing?.handoff ?? LINE_END)) {
        state.stingerPlayed = true;
        triggerStinger();
      }
      if (state.time >= MENU_TIME) { enterMenu();
      }
    } else if (state.mode === "first_hole") { const hole = state.hole;
      if (hole.tutorialVisible) { hole.noise = 0;
        hole.prompt = inputCopy(
          `PRESS ${keyboardBindingLabel("interact")} OR ENTER WHEN READY`,
          "PRESS A WHEN READY", "TAP STEP ONTO THE COURSE WHEN READY");
        updateAudio();
        return;
      }
      if (!hole.escapeFiling.sealing) { hole.elapsed += dt;
      }
      hole.reviewLightsOutTimer = Math.max(0, hole.reviewLightsOutTimer - dt);
      updateEngagement(dt);
      hole.controlHintTimer = Math.max(0, hole.controlHintTimer - dt);
      if (hole.controlHintSource === "onboarding" && hole.travelDistance >=
          ONBOARDING_CONTROL_COLLAPSE_DISTANCE
      ) { hole.controlHintTimer = Math.min(hole.controlHintTimer, ONBOARDING_CONTROL_COLLAPSE_DELAY);
      }
      if (hole.controlHintTimer <= 0) { hole.controlHintSource = null;
      }
      hole.messageTimer = Math.max(0, hole.messageTimer - dt);
      hole.interactionRejection.timer = Math.max(0, hole.interactionRejection.timer -
            dt);
      if (hole.interactionRejection.timer <= 0
      ) { clearInteractionRejection();
      }
      if (hole.controlHintSource === "onboarding" && hole.travelDistance >=
          ONBOARDING_MOVEMENT_CUE_DISTANCE
      ) { if (onboardingMovementMessageActive()
        ) { hole.message = "";
          hole.messageTimer = 0;
        }
      }
      const joeBarkCorrectionWasActive = collisionContactActivelyRefreshed();
      const joeBarkReleaseEchoWasActive = collisionReleaseEchoActive();
      const joeBarkCollisionPresentationWasActive = joeBarkCorrectionWasActive ||
        joeBarkReleaseEchoWasActive;
      if (joeBarkCollisionPresentationWasActive && hole.joeBark && hole.joeBarkTimer > 0
      ) { hole.joeBarkDeferredByCollision = true;
        if (joeBarkCorrectionWasActive) { hole.joeBarkCollisionSettleTimer =
            JOE_BARK_COLLISION_SETTLE_SECONDS;
        }
        hole.joeBarkResumeFadeTimer = 0;
      }
      if (hole.joeBarkTimer > 0) joeVoiceInstance?.updateSpatial(joeVoicePlacement());
      hole.joeBarkTimer = Math.max(0, hole.joeBarkTimer - dt);
      hole.joeBarkResumeFadeTimer = Math.max(0, hole.joeBarkResumeFadeTimer -
            dt);
      if (!joeBarkCorrectionWasActive) { hole.joeBarkCollisionSettleTimer = Math.max(0,
            hole.joeBarkCollisionSettleTimer -
              dt);
      }
      updateThreatCaptions(dt);
      if (hole.riskAward) { hole.riskAward.age += dt;
        if (hole.riskAward.age >= hole.riskAward.duration
        ) { hole.riskAward = null;
        }
      }
      hole.deliveryTimer = Math.max(0, hole.deliveryTimer - dt);
      if (hole.deliveryTimer <= 0
      ) { hole.deliveryChain = 0;
      }
      if (hole.deliveryAward) { if (!hole.riskAward && !deliveryAwardDeferredByCriticalFocus()
        ) { hole.deliveryAward.age += dt;
        }
        if (hole.deliveryAward.age >= hole.deliveryAward.duration
        ) { hole.deliveryAward = null;
        }
      }
      if (!hole.deliveryAward && !hole.riskAward && !deliveryAwardDeferredByCriticalFocus() &&
        hole.deliveryAwardQueue.length >
          0
      ) { hole.deliveryAward = hole.deliveryAwardQueue.shift();
        hole.deliveryAward.age = 0;
        playUiTone(330 + hole.deliveryAward.chain * 22, 0.055, 0.012);
      }
      hole.blockedTimer = Math.max(0, hole.blockedTimer - dt);
      hole.southGateImpactTimer = Math.max(0, hole.southGateImpactTimer - dt);
      if (hole.joeBarkDeferredByCollision
      ) { if (hole.joeBarkTimer <
          JOE_BARK_COLLISION_MIN_RESUME_SECONDS
        ) { hole.joeBarkTimer = 0;
          hole.joeBarkDeferredByCollision = false;
          hole.joeBarkCollisionSettleTimer = 0;
          hole.joeBarkResumeFadeTimer = 0;
        }
        else if (!joeBarkCollisionPresentationWasActive && hole.joeBarkCollisionSettleTimer <= 0
        ) { hole.joeBarkDeferredByCollision = false;
          hole.joeBarkResumeFadeTimer = state.reducedMotion
              ? 0
              : JOE_BARK_COLLISION_RESUME_FADE_SECONDS;
        }
      }
      hole.blockedCueCooldown = Math.max(0, hole.blockedCueCooldown - dt);
      hole.blockedTransferTimer = Math.max(0, hole.blockedTransferTimer - dt);
      if (hole.blockedTransferTimer <= 0) { hole.blockedTransferFrom = null;
      }
      hole.stateBannerTimer = Math.max(0, hole.stateBannerTimer - dt);
      if (!fieldSignalBreakawayRewardDeferredBy()
      ) { hole.fieldSignalBreakaway.rewardTimer = Math.max(0, hole.fieldSignalBreakaway
              .rewardTimer - dt);
      }
      if (!fieldSignalBreakawayMissDeferredBy()
      ) { hole.fieldSignalBreakaway.feedbackTimer = Math.max(0, hole.fieldSignalBreakaway
              .feedbackTimer - dt);
      }
      if (hole.fieldSignalBreakaway
          .rewardTimer <= 0
      ) { hole.fieldSignalBreakaway
          .rewardMessage = "";
      }
      if (hole.nightOrderHandoff) { hole.nightOrderHandoff.timer = Math.max(0, hole.nightOrderHandoff
              .timer - dt);
        if (hole.nightOrderHandoff.timer <= 0 || hole.nightOrderHandoff
              .bannerText !== hole.stateBanner || hole.nightOrderHandoff
              .messageText !== hole.message
        ) { hole.nightOrderHandoff = null;
        }
      }
      if (hole.nightOrderActivation) { hole.nightOrderActivation.timer = Math.max(0,
            hole.nightOrderActivation.timer -
              dt);
        if (hole.nightOrderActivation.timer <= 0
        ) { hole.nightOrderActivation = null;
        }
      }
      hole.stateBannerLockTimer = Math.max(0, hole.stateBannerLockTimer - dt);
      hole.footingRecoveryTimer = Math.max(0, hole.footingRecoveryTimer -
            dt);
      hole.zoneBannerTimer = Math.max(0, hole.zoneBannerTimer - dt);
      hole.blackoutTimer = Math.max(0, hole.blackoutTimer - dt);
      hole.dreadTimer = Math.max(0, hole.dreadTimer - dt);
      hole.secondWindTimer = Math.max(0, hole.secondWindTimer - dt);
      hole.appealReviewTimer = Math.max(0, hole.appealReviewTimer - dt);
      if (hole.appealDocument) { hole.appealDocument.age += dt;
      }
      hole.sprinklerSoakTimer = Math.max(0, hole.sprinklerSoakTimer - dt);
      hole.detectionPulse = Math.max(0, hole.detectionPulse - dt * 1.75);
      hole.lastKnownJoeTimer = Math.max(0, hole.lastKnownJoeTimer - dt);
      hole.trailWarningTimer = Math.max(0, hole.trailWarningTimer - dt);
      hole.trailDiscoveryCooldown = Math.max(0, hole.trailDiscoveryCooldown -
            dt);
      hole.trailChainTimer = Math.max(0, hole.trailChainTimer - dt);
      hole.trailColdTimer = Math.max(0, hole.trailColdTimer - dt);
      hole.counterRouteQuietTimer = Math.max(0, hole.counterRouteQuietTimer -
            dt);
      hole.blindsideTransferCooldown = Math.max(0, hole.blindsideTransferCooldown -
            dt);
      updateCourseEffects(dt);
      updateTurfMarks(dt);
      turnCamera((state.gamepad.lookX || 0) * 2.2 * dt);tiltCamera(-(state.gamepad.lookY||0)*1.6*dt);
      const movement = movementInput();
      if (hole.escapeFiling.active && !filingEntryInputHeld(movement)) {
        hole.escapeFiling.entryMovement = null;
      }
      if (!hole.escapeFiling.sealing) { updateGolfBallTactics(dt, movement);
        updatePracticeDrill();
      }
      const moving = !hole.escapeFiling.sealing && playerIsMoving();
      updateRehearsalCheckpoint(dt);
      updateExperienceEvidence(dt);
      hole.lastMovementRequestedDistance = 0;
      hole.lastMovementAppliedDistance = 0;
      hole.lastMovementDeltaSeconds = dt;
      hole.lastMovementRequestedX = 0;
      hole.lastMovementRequestedY = 0;
      hole.lastMovementAppliedX = 0;
      hole.lastMovementAppliedY = 0;
      if (hole.escapeFiling.active && moving
      ) { cancelEscapeFiling("MOVED");
      }
      hole.crouched = crouchHeld();
      hole.focus = focusHeld();
      if (moving) { hole.hasMoved = true;
        hole.moveVector.x = movement.x;
        hole.moveVector.y = movement.y;
        if (!hole.moveHintActive) { hole.moveHintDuration = movementFeedbackAfterglowDuration();
        }
        hole.moveHintActive = true;
        hole.moveHintTimer = hole.moveHintDuration;
      } else { hole.moveHintActive = false;
        hole.moveHintTimer = Math.max(0, hole.moveHintTimer - dt);
      }
      const sprinting = moving && !hole.crouched && !hole.focus && sprintHeld();
      const panicJoeDistance = worldDistance(hole.joe, state.player);
      const panicThreat = clamp((1 -
            panicJoeDistance / 96
          ) * 0.42 + hole.detection * 0.34 + (hole.joe.mode === "chase"
                ? 0.34
                : 0
            ) + hole.tensionDirector
              .pressure * 0.12, 0, 0.62);
      hole.panicTarget = moving && !hole.crouched && !hole.focus
          ? clamp(0.48 + (sprinting
                    ? 0.28
                    : 0
                ) + panicThreat + (hole.secondWindTimer >
                  0
                    ? 0.1
                    : 0
                ), 0, 1)
          : 0;
      const panicResponse = hole.panicTarget >
        hole.panicMomentum
          ? 5.8
          : 2.7;
      hole.panicMomentum = lerp(hole.panicMomentum, hole.panicTarget, 1 -
            Math.exp(-dt * panicResponse));
      updateLookBack(dt, moving ? movement.x : 0);
      if (moving && hole.crouched) { hole.crouchedSeconds += dt;
      }
      if (sprinting) { hole.sprintSeconds += dt;
      }
      hole.keyJingle = Boolean(sprinting && moving && hole.keyCollected && hole.phase === "return_to_shed");
      const preMoveEnvironment = hole.environment || getPlayerEnvironmentState();
      const preMoveSand = preMoveEnvironment.sand;
      const footingSpeedMultiplier = preMoveEnvironment
          .footingSpeedMultiplier || 1;
      const roadmapSpeedMultiplier = livingRoadmapSpeedMultiplier(preMoveEnvironment);
      const desiredTerrain=Math.min(preMoveSand ? SAND_PLAYER_SPEED_MULTIPLIER : 1,footingSpeedMultiplier);
      hole.rebuild.terrainScale += (desiredTerrain-hole.rebuild.terrainScale)*(1-Math.exp(-dt*18));
      const speed = (hole.focus
            ? RCFoundation.units.listen
            : hole.crouched
              ? RCFoundation.units.crouch
              : sprinting
                ? RCFoundation.units.sprint
                : RCFoundation.units.walk
        ) * hole.rebuild.terrainScale * (spatialViewEnabled()?1:roadmapSpeedMultiplier) * (
          !spatialViewEnabled() && hole.secondWindTimer > 0 && !hole.crouched && !hole.focus
            ? SECOND_WIND_SPEED_MULTIPLIER
            : 1
        ) * dt;
      const motionScale=spatialMotionScale(movement,dt);
      let inputX = movement.x;
      let inputY = movement.y;
      const inputLength = Math.max(1, Math.hypot(inputX, inputY));
      inputX /= inputLength;
      inputY /= inputLength;
      const worldMovement = cameraRelativeMovement({ x: inputX, y: inputY });
      inputX = worldMovement.x*motionScale;
      inputY = worldMovement.y*motionScale;
      if (moving) { state.player.heading = Math.atan2(inputY, inputX);
        const appliedMovement = movePlayerBy(inputX * speed, inputY * speed);
        hole.locomotionPhase += appliedMovement * strideRadiansPerMeter(sprinting, hole.crouched,
            hole.secondWindTimer > 0 && !hole.crouched && !hole.focus, hole.panicMomentum);
        recordPlayerTrack(sprinting);
        const stepSpacing = hole.crouched ? 5.8 : sprinting ? 5.3 : 4.1;
        if (hole.travelDistance - hole.lastStepDistance >= stepSpacing) { const stepEnvironment =
            getPlayerEnvironmentState();
          const inStepRough = stepEnvironment.effectiveRough;
          const stepNoiseMultiplier = crosswindMasksFootsteps(stepEnvironment)
              ? CROSSWIND_NOISE_MULTIPLIER
              : hole.counterRouteQuietTimer >
                    0 && !stepEnvironment.sand
                ? 0.54
                : 1;
          hole.lastStepDistance = hole.travelDistance;
          playFootstep(inStepRough, sprinting, hole.crouched, stepEnvironment.wet, stepEnvironment.sand,
            stepNoiseMultiplier);
          addPlayerGroundResponse(stepEnvironment, sprinting);
          if (stepEnvironment.sand || stepEnvironment.wet || stepEnvironment
              .footingHazard || !hole.crouched || !inStepRough
          ) { addStepParticles(inStepRough, sprinting, stepEnvironment.wet, stepEnvironment.sand,
              stepEnvironment
                .footingHazardZone
                ?.kind || null);
          }
        }
      }
      const requestedLateralInput = moving ? inputX : 0;
      const lateralAcceptance = Math.abs(hole.lastMovementRequestedX) > 0.0001
          ? clamp(Math.abs(hole.lastMovementAppliedX /
                  hole.lastMovementRequestedX), 0, 1)
          : 1;
      updateCourseCameraMotion(dt, requestedLateralInput, requestedLateralInput * lateralAcceptance,
        sprinting);
      addCourseEchoSample();
      updatePlayerNavigationGuide(dt);

      enterCourseZone(COURSE_ZONES.indexOf(courseZoneAt(state.player.y)));
      updateZoneSetPiece(dt);
      hole.discoveredY = Math.max(hole.discoveredY, state.player.y + 48);
      const environment = getPlayerEnvironmentState();
      const inRough = environment.inRough;
      const effectiveRough = environment.effectiveRough;
      hole.environment = environment;
      updateLivingRoadmapPlayerState(environment);
      updateCutTrace(dt, environment);
      updateCrosswind(dt, moving, environment);
      if (environment.sand) { hole.sandSeconds += dt;
        const currentSandZoneId = environment.sandZone?.id || null;
        if (currentSandZoneId && currentSandZoneId !== hole.activeSandZoneId
        ) { hole.sandZoneEntries += 1;
          hole.activeSandZoneId = currentSandZoneId;
          addWorldEffect("sand_entry", state.player.x, state.player.y, 1.6);
          playSandStepCue(sprinting);
        }
      } else { hole.activeSandZoneId = null;
      }
      if (environment.footingHazard) { hole.footingHazardSeconds += dt;
        const footingZone = environment
            .footingHazardZone;
        if (footingZone?.id && footingZone.id !== hole.activeFootingHazardId
        ) { hole.footingHazardEntries += 1;
          hole.activeFootingHazardId = footingZone.id;
          hole.footingRecoveryTimer = 0;
          hole.footingRecoveryZoneId = null;
          hole.footingRecoveryKind = null;
          const entryGuidance = footingHazardBypassGuidance();
          hole.footingNavigationOverride = footingNavigationOverrideFromGuidance(entryGuidance);
          const footingThreat = footingHazardThreatCaptionSpec(hole);
          pushThreatCaption(footingThreat.text, footingThreat.source, footingThreat.category,
            footingThreat.duration, footingThreat.key);
          playFootingHazardCue(footingZone.kind);
        }
      } else { const clearedFootingId = hole.activeFootingHazardId;
        if (clearedFootingId) { const clearedFooting = FOOTING_HAZARD_ZONES.find((zone) =>
                zone.id === clearedFootingId);
          if (clearedFooting) { hole.footingRecoveryTimer = 1.45;
            hole.footingRecoveryZoneId = clearedFooting.id;
            hole.footingRecoveryKind = clearedFooting.kind;
            const staleFootingBanner =
              `${clearedFooting.name} // ${Math.round(clearedFooting.speedMultiplier * 100)}% FOOTING`;
            if (hole.stateBanner === staleFootingBanner
            ) { hole.stateBanner =
                "FOOTING CLEAR // FULL PACE";
              hole.stateBannerTimer = 1.45;
              hole.stateBannerLockTimer = 1.45;
            }
            if (hole.message?.startsWith("SLOW FOOTING")
            ) { hole.message = "";
              hole.messageTimer = 0;
            }
          }
        }
        hole.activeFootingHazardId = null;
        hole.footingNavigationOverride = null;
      }
      const actuallyMoving=hole.lastMovementAppliedDistance>.0001;
      const movementNoise = actuallyMoving
        ? hole.focus
          ? environment.sand
            ? 0.24
            : 0.055
          : hole.crouched
          ? environment.sand
            ? environment.wet
              ? 0.18
              : 0.28
            : environment.wet
              ? 0.06
            : effectiveRough
            ? 0.1
            : environment.mowed
              ? 0.075
              : 0.15
          : sprinting
          ? environment.sand
            ? environment.wet
              ? 0.88
              : 0.92
            : environment.wet
              ? 0.84
            : environment.mowed
            ? 0.72
            : 1
          : environment.sand
            ? environment.wet
              ? 0.36
              : 0.46
            : environment.wet
              ? 0.18
            : effectiveRough
            ? 0.64
            : environment.mowed
              ? 0.12
              : 0.26
        : 0;
      const footingNoise = actuallyMoving && environment.footingHazard
          ? environment
              .footingNoiseFloor * (hole.crouched || hole.focus
                ? 0.58
                : sprinting
                  ? 1
                  : 0.78
            )
          : 0;
      const filingNoise = hole.escapeFiling.active
          ? hole.escapeFiling.route === "drain"
            ? 0.52
            : 0.44
          : 0;
      const counterRouteNoise = hole.counterRouteQuietTimer >
          0 && !environment.sand
          ? 0.54
          : 1;
      const crosswindNoise = crosswindMasksFootsteps(environment)
          ? CROSSWIND_NOISE_MULTIPLIER
          : 1;
      const targetNoise = Math.max(Math.max(movementNoise, footingNoise) * Math.min(counterRouteNoise,
            crosswindNoise), filingNoise);
      hole.noise = lerp(hole.noise, targetNoise, clamp(dt * (actuallyMoving ? 4 : 2), 0, 1));
      updateFieldSignalBreakaway(dt, moving);
      updateNoiseHazards(dt, moving, sprinting);
      const targetConcealment = hole.crouched && environment.hardCover
          ? moving
            ? 0.82
            : 1
          : hole.crouched && effectiveRough
            ? moving
              ? 0.58
              : 0.76
          : effectiveRough
            ? 0.16
            : 0;
      hole.concealment = lerp(hole.concealment, targetConcealment, clamp(dt * 4.2, 0, 1));
      if (effectiveRough && moving && !hole.crouched) {
        hole.joe.alert = clamp(hole.joe.alert + dt * 0.055, 0, 1);
      }
      if (environment.lightExposure > 0.15 && moving) { hole.joe.alert = clamp(
          hole.joe.alert + dt * environment.lightExposure * 0.06, 0, 1);
      }

      updateStatusRequest(dt, moving);
      releaseInteractionRejectionOnRetreat();

      const interactionPrompt = courseInteractionPromptPresentation();
      hole.prompt = interactionPrompt.text;
      hole.interactionPromptOwner = interactionPrompt.owner;
      updateFieldCommitmentPressure(dt, interactionPrompt.owner);

      updateShelterMemory(dt, moving, environment);
      if (hole.escapeFiling.sealing
      ) { updateEscapeFiling(dt);
      } else { updateTensionDirector(dt, moving);
        updatePredatorTactics(dt);
        updateJoe(dt);
        if (state.mode === "first_hole") { const wasQuietFiling = Boolean(hole.quietLog);
          updateQuietLog(dt, moving);
          updateNightOrderDread(dt, moving);
          if (wasQuietFiling) { const quietPrompt = courseInteractionPromptPresentation();
            hole.prompt = quietPrompt.text;
            hole.interactionPromptOwner = quietPrompt.owner;
          }
          updateTacticalPayoff(dt);
          updateEmergencyAppealWindow();
          updateEscapeFiling(dt);
        }
      }
      if (state.mode === "first_hole") { updateMowerAcoustics(dt);
        updateHorrorDirector(dt, moving);
        const postJoeEnv = getPlayerEnvironmentState();
        hole.environment = postJoeEnv;
        updateComposure(dt, moving, postJoeEnv);
        updateNerveHold(dt, postJoeEnv, moving);
        if (!hole.prompt && (hole.nerveHold.active || hole.nerveHold.armed
          )
        ) { hole.prompt = hole.nerveHold.active
              ? inputCopy(
                  `${crouchActionCopy()} + HOLD ${keyboardBindingLabel("focus")} // DO NOT MOVE`,
                  `${crouchActionCopy()} + HOLD LT // DO NOT MOVE`,
                  "HOLD CROUCH + LISTEN // DO NOT MOVE",
                )
              : inputCopy(
                  `HOLD ${keyboardBindingLabel("focus")} // HOLD YOUR NERVE`,
                  "HOLD LT // HOLD YOUR NERVE",
                  "HOLD LISTEN // HOLD YOUR NERVE",
                );
        }
        updateCadenceRead(dt, postJoeEnv, moving);
        if (!hole.prompt && (hole.cadenceRead.active || hole.cadenceRead.armed
          )
        ) { hole.prompt = hole.cadenceRead.active
              ? inputCopy(
                  `READING CADENCE ${Math.round(hole.cadenceRead.progress / CADENCE_READ_SECONDS * 100)}% // DO NOT MOVE`,
                  `READING CADENCE ${Math.round(hole.cadenceRead.progress / CADENCE_READ_SECONDS * 100)}% // DO NOT MOVE`,
                  `READING CADENCE ${Math.round(hole.cadenceRead.progress / CADENCE_READ_SECONDS * 100)}% // DO NOT MOVE`,
                )
              : inputCopy(
                  `HOLD ${keyboardBindingLabel("focus")} // READ MOWER CADENCE`,
                  "HOLD LT // READ MOWER CADENCE",
                  "HOLD LISTEN // READ MOWER CADENCE",
                );
        }
        updateBlindsideTransfer(dt, postJoeEnv, moving);
        const joeDistance = worldDistance(hole.joe, state.player);
        const threatHeartbeat = clamp(Math.max(1 -
                joeDistance / 54 + (hole.joe.mode === "chase"
                    ? 0.28
                    : 0
                ), hole.tensionDirector
                .pressure * 0.46), 0, 1);
        const exertionHeartbeat = moving && !hole.crouched && !hole.focus
            ? sprinting
              ? 0.31 + hole.panicMomentum * 0.25
              : 0.25 + hole.panicMomentum * 0.2
            : 0;
        const heartbeatStrength = clamp(Math.max(threatHeartbeat, exertionHeartbeat, (1 -
              hole.composure.value
            ) * 0.68), 0, 1);
        hole.heartbeatTimer -= dt;
        if (heartbeatStrength > 0.34 && hole.heartbeatTimer <= 0) { playHeartbeat(heartbeatStrength);
          hole.heartbeatTimer = lerp(1.15, 0.42, heartbeatStrength);
        }
        updateTerrainCoaching(dt);
        updateReactiveScore(dt);
        updateLiveProjection(dt);
      }
    }

    updateAudio();
  }

  function startIntro() { window.RCIntroPresentation?.prepare();
    ensureAudio();
    loadAssetPhase("course");
    state.mode = "intro";
    state.time = 0;
    state.stingerPlayed = false;
    state.status = "Every blade is in scope.";
    state.transitionAlpha = window.RCIntroPresentation ? 0 : 1;
    canvas.focus();
  }

  /** The shared curtain, or null where screen changes must stay immediate (automation, stepped time). */
  function rcScreens() { return !state.manualTime && window.RCTransitions && window.RCTransitions.mode() !== "off" ? window.RCTransitions : null;
  }

  function enterMenu() { joeVoiceInstance?.stop();
    const fromIntro=state.mode==="intro";
    window.RCChapterSelect?.refreshProgress();
    if(state.mode!=="settings")window.RCChapterSelect?.select(RCProgression.state().current);
    if(fromIntro)window.RCCourseMenu?.continueIntro(state.time);
    restoreRankedCareer();
    clearTouchInputs(true);
    loadAssetPhase("course");
    loadAssetPhase("results");
    state.mode = "menu";
    state.pendingCourseStart = false;
    state.settingsReturnMode = "menu";
    state.time = Math.max(state.time, MENU_TIME);
    state.status = state.career.roundsStarted === 0
        ? "5:47 PM — Joe assigned one last action item."
        : "Every blade is in scope.";
    state.transitionAlpha = fromIntro?0:0.62;
    setMotorLevel(0.018, 48);
    openingStory.preloadFirst();
  }

  function enterPause() { joeVoiceInstance?.stop();
    if (state.mode !== "first_hole") { return;
    }
    cancelGolfBallAim(false);
    clearTouchInputs(false);
    state.mode = "paused";
    if (document.pointerLockElement === canvas) document.exitPointerLock?.();
    state.pauseIndex = 0;
    state.keys.clear();
    state.gamepad.inputX = 0;
    state.gamepad.inputY = 0;
    state.gamepad.lookX = 0;state.gamepad.lookY=0;
    state.gamepad.crouch = false;
    state.gamepad.sprint = false;
    state.gamepad.focus = false;
    state.gamepad.lookBack = false;
    state.hole.lookBack = freshLookBackState();
    state.transitionAlpha = 0;
    setMotorLevel(0.006, 42);
    playUiTone(176, 0.07, 0.02);
  }

  function resumeFirstHole() { if (state.mode !== "paused") { return;
    }
    ensureAudio();
    runtimePerformance.lifecycle
      .explicitResumes += 1;
    state.mode = "first_hole";
    state.keys.clear();
    state.transitionAlpha = 0.16;
    playUiTone(310, 0.065, 0.022);
  }

  function activatePause() { if (state.pauseIndex === 0) { resumeFirstHole();
    } else if (state.pauseIndex === 1) { state.settingsReturnMode = "paused";
      state.settingsPage = "mix";
      state.bindingCaptureId = null;
      state.mode = "settings";
      state.transitionAlpha = 0.22;
    } else if (state.pauseIndex === 2) { retryFirstHole();
    } else { enterMenu();
    }
  }

  function returnFromSettings() { if (state.settingsReturnMode === "paused") { state.mode = "paused";
      state.transitionAlpha = 0.12;
      playUiTone(190, 0.055, 0.018);
    } else { enterMenu();
    }
  }

  function beginFirstHoleFromMenu() { if(openingStory.shouldSkip()){
      if(gameplayAssetSummary().ready)enterFirstHoleGuide();
      else state.pendingCourseStart=true;
      return;
    }
    startOpeningStory();
  }

  function startOpeningStory(){ loadAssetPhase('course');loadAssetPhase('results');
    state.pendingCourseStart=false;state.mode='opening_story';
    state.keys.clear();clearTouchInputs(true);mouseLook.reset();
    if(document.pointerLockElement===canvas)document.exitPointerLock?.();
    const loading=document.getElementById('course-loading');if(loading)loading.hidden=true;
    window.RCQualityUI?.hide();window.RCQualityUI?.mode(state.mode);
    atmosphericAudio?.reset();openingStory.open();render();
  }

  function enterFirstHoleGuide() { openingStory.release();
    window.RCProgression.enter("night-order");
    loadAssetPhase("results");
    state.pendingCourseStart = false;
    state.mode = "first_hole";
    state.time = 0;
    resetFirstHole();
    state.transitionAlpha = 1;
    state.status = "South gate locked. Complete the field checks and file an exit.";
    render();
    beginGameplayPerformanceWindow();
  }

  /** The locked next chapter that Start continues into, if any; otherwise Start launches the selected chapter. */
  function menuContinuation(id) { return (RCProgression.continuation || RCProgression.next)(id);
  }

  function activateMenu(forceReplay=false) { switch (state.menuIndex) { case 0:
        window.RCCourseMenu?.openChapters();
        break;
      case 2:
        if(!forceReplay){const next=menuContinuation(RCChapterSelect.selected().id);if(next){(window.RCTransitions?.leave||(u=>window.location.assign(u)))(next.href);return;}}
        if(window.RCChapterSelect?.selected().href){const href=RCProgression.menuHref(RCChapterSelect.selected().id);if(href)(window.RCTransitions?.leave||(u=>window.location.assign(u)))(href);return;}
        loadAssetPhase("course");
        loadAssetPhase("results");
        beginFirstHoleFromMenu();
        break;
      case 1: state.settingsReturnMode = "menu";
        state.settingsPage = "mix";
        state.bindingCaptureId = null;
        state.mode = "settings";
        state.transitionAlpha = 0.35;
        break;
      default: break;
    }
  }


  function playPracticeBellCue(worldPoint = state.hole.practiceDrill.target) {
    const destination = worldSoundDestination(worldPoint, 850);
    playTransientTone(784, 740, 0.52, 0.045, "sine", 0, destination);
    playTransientTone(1174, 1046, 0.66, 0.028, "triangle", 0.08, destination);
    playTransientTone(1568, 1396, 0.48, 0.016, "sine", 0.16, destination);
  }

  /** Gives each mandatory station a distinct mechanical acoustic signature. */

  function canvasPoint(event) { const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * WIDTH / rect.width,
      y: (event.clientY - rect.top) * HEIGHT / rect.height, };
  }

  function menuIndexAt(point) { return MENU_ITEMS.findIndex((_,index)=>{const b=compactMenuButton(index);return point.x>=b.x&&point.x<=b.x+b.width&&point.y>=b.y&&point.y<=b.y+b.height;}); }

  function portfolioIndexAt() { return -1; }

  function pauseIndexAt(point) {
    return PAUSE_ITEMS.findIndex((_,index)=>{const b=pauseButtonGeometry(index);return point.x>=b.x&&point.x<=b.x+b.width&&point.y>=b.y&&point.y<=b.y+b.height;});
  }

  function settingsIndexAt(point) { for (let index = 0; index < SETTINGS_ROWS.length; index += 1) {
      const row = settingsRowGeometry(index);
      if (point.x >= row.x && point.x <= row.x + row.width && point.y >= row.y &&
        point.y <= row.y + row.height
      ) { return index;
      }
    }
    return -1;
  }

  function bindingIndexAt(point) { for (let index = 0;
      index < KEYBOARD_BINDING_ROWS.length;
      index += 1
    ) { const row = bindingRowGeometry(index);
      if (point.x >= row.x && point.x <= row.x + row.width && point.y >= row.y &&
        point.y <= row.y + row.height
      ) { return index;
      }
    }
    return -1;
  }

  function pointInTouchCircle(point, control, padding = 0) { return (Math.hypot(point.x - control.x,
        (point.y - control.y)*(control.radius/(control.radiusY||control.radius))) <=
      control.radius + padding
    );
  }

  function touchControlAt(point) { const pause = TOUCH_CONTROLS.pause;
    if (point.x >= pause.x - 8 && point.x <= pause.x + pause.width + 8 && point.y >= pause.y - 8 &&
      point.y <= pause.y + pause.height + 8
    ) { return "pause";
    }
    const order = ["interact", "aim", "focus", "crouch", "sprint", "lookBack"];
    for (const id of order) { if (pointInTouchCircle(point, TOUCH_CONTROLS[id], 8)
      ) { return id;
      }
    }
    if (pointInTouchCircle(point, TOUCH_CONTROLS.move, 18)
    ) { return "move";
    }
    return null;
  }

  function updateTouchMovement(point) { const move = TOUCH_CONTROLS.move;
    const range = move.radius - 20;
    const dx = point.x - move.x;
    const dy = (point.y - move.y)*(move.radius/(move.radiusY||move.radius));
    const length = Math.max(range, Math.hypot(dx, dy));
    state.touch.moveX = clamp(dx / length, -1, 1);
    state.touch.moveY = clamp(-dy / length, -1, 1);
  }

  function handleTouchPointerDown(event, point) { state.touch.seen = true;
    state.inputMethod = "touch";
    event.preventDefault();
    try { canvas.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic test events may not own a browser pointer capture.
    }
    const control = touchControlAt(point);
    if(state.hole.tutorialVisible&&spatialViewEnabled())return;
    if (state.hole.tutorialVisible
    ) { dismissHoleTutorial(control === "move");
      if (!control) { return;
      }
    }
    if (control === "pause") { enterPause();
    } else if (control === "move" && state.touch.movePointerId === null
    ) { state.touch.movePointerId = event.pointerId;
      updateTouchMovement(point);
    } else if (control === "interact") { state.touch.interactPointerId = event.pointerId;
      if (!state.hole.ballAim.active) { interactWithCourse();
      }
    } else if (control === "aim" && state.touch.aimPointerId === null
    ) { beginGolfBallAim("touch");
      if (state.hole.ballAim.active && state.hole.ballAim.source === "touch"
      ) { state.touch.aimPointerId = event.pointerId;
        state.touch.aimStartX = point.x;
        state.touch.aimSteer = 0;
      }
    } else if (control === "sprint" && state.touch.sprintPointerId === null
    ) { state.touch.sprintPointerId = event.pointerId;
      touchRun.press(event.pointerId,state.touchSprintToggle);
    } else if (control === "crouch" && state.touch.crouchPointerId === null
    ) { state.touch.crouchPointerId = event.pointerId;
    } else if (control === "focus" && state.touch.focusPointerId === null
    ) { state.touch.focusPointerId = event.pointerId;
    } else if (control === "lookBack" && state.touch.lookBackPointerId === null
    ) { state.touch.lookBackPointerId = event.pointerId;
    } else if (!control && point.x > WIDTH * 0.38 && state.touch.lookPointerId === null) {
      state.touch.lookPointerId = event.pointerId;
      state.touch.lookLastX = point.x;state.touch.lookLastY=point.y;
    }
  }

  function handleTouchPointerMove(event, point) { event.preventDefault();
    state.inputMethod = "touch";
    if (event.pointerId === state.touch.lookPointerId) {
      turnCamera((point.x - state.touch.lookLastX) * 0.004);
      tiltCamera(-(point.y-(state.touch.lookLastY??point.y))*.004);
      state.touch.lookLastX = point.x;state.touch.lookLastY=point.y;
    }
    if (event.pointerId === state.touch.movePointerId
    ) { updateTouchMovement(point);
    }
    if (event.pointerId === state.touch.aimPointerId
    ) { state.touch.aimSteer = clamp((point.x -
          state.touch.aimStartX
        ) / 64, -1, 1);
    }
  }

  function releaseTouchPointer(event, cancelled = false) {
    if (state.lookPreviewPointer?.id === event.pointerId) state.lookPreviewPointer = null;
    if (event.pointerType !== "touch") { return;
    }
    event.preventDefault();
    const owned=['lookPointerId','movePointerId','aimPointerId','sprintPointerId','crouchPointerId','focusPointerId','lookBackPointerId','interactPointerId'].some(key=>state.touch[key]===event.pointerId);
    if(cancelled&&owned){clearTouchInputs(true);return;}
    if (event.pointerId === state.touch.lookPointerId) { state.touch.lookPointerId = null;
    }
    if (event.pointerId === state.touch.movePointerId
    ) { state.touch.movePointerId = null;
      state.touch.moveX = 0;
      state.touch.moveY = 0;
    }
    if (event.pointerId === state.touch.aimPointerId
    ) { if (state.mode === "first_hole" && state.hole.ballAim.active && state.hole.ballAim.source ===
          "touch"
      ) { if (cancelled) { cancelGolfBallAim(false);
        } else { commitGolfBallAim();
        }
      }
      state.touch.aimPointerId = null;
      state.touch.aimStartX = 0;
      state.touch.aimSteer = 0;
    }
    if (event.pointerId === state.touch.sprintPointerId
    ) { touchRun.release(event.pointerId,cancelled);
      state.touch.sprintPointerId = null;
    }
    if (event.pointerId === state.touch.crouchPointerId
    ) { state.touch.crouchPointerId = null;
    }
    if (event.pointerId === state.touch.focusPointerId
    ) { state.touch.focusPointerId = null;
    }
    if (event.pointerId === state.touch.lookBackPointerId
    ) { state.touch.lookBackPointerId = null;
    }
    if (event.pointerId === state.touch.interactPointerId
    ) { state.touch.interactPointerId = null;
    }
    try { canvas.releasePointerCapture?.(event.pointerId);
    } catch {
      // The browser may have released a cancelled contact already.
    }
  }

  function handlePointerDown(event) { const point = canvasPoint(event);
    const touchPointer = event.pointerType === "touch";
    if (!touchPointer && state.inputMethod === "touch"
    ) { clearTouchInputs(true);
    }
    state.inputMethod = touchPointer
      ? "touch"
      : "keyboard";
    if (touchPointer) { state.touch.seen = true;
      event.preventDefault();
    }
    canvas.focus();
    if (touchPointer && state.mode === "settings" && state.settingsPage !== "bindings" &&
        settingsCategory() === 1 && point.x >= 80 && point.x <= 1200 && point.y >= 508 && point.y <= 562) {
      state.lookPreviewPointer = {id: event.pointerId, x: point.x};
      try { canvas.setPointerCapture?.(event.pointerId); } catch { /* Synthetic events have no active contact. */ }
      return;
    }
    if (state.mode === "gate") { startIntro();
    } else if (state.mode === "menu" || state.mode === "claim") { const portfolioIndex =
        portfolioIndexAt(point);
      if (portfolioIndex >= 0) { selectPortfolioVariant(portfolioIndex, true);
        return;
      }
      if (point.x >= 558 && point.x <= 1208 && point.y >= 510 && point.y <= 636
      ) { toggleOvertimeAudit();
        return;
      }
      const index = menuIndexAt(point);
      if (index >= 0) { state.menuIndex = index;
        playUiTone(255, 0.06, 0.025);
        activateMenu();
      }
    } else if (state.mode === "settings") { if (state.settingsPage === "bindings") { if (
          point.x >= 194 && point.x <= 446 && point.y >= (gameplayReadability().compact?600:585) &&
          point.y <= (gameplayReadability().compact?666:621)
        ) { resetKeyboardBindings();
        } else if (point.x >= 834 && point.x <= 1086 &&
          point.y >= (gameplayReadability().compact?600:585) &&
          point.y <= (gameplayReadability().compact?666:621)
        ) { returnToMixSettings();
        } else { const index = bindingIndexAt(point);
          if (index >= 0) { state.bindingIndex = index;
            state.bindingCaptureId = KEYBOARD_BINDING_ROWS[index
              ].id;
            state.bindingStatus = "Press a physical key. Conflicts will swap automatically.";
            playUiTone(260 + index * 9, 0.055, 0.02);
          }
        }
      } else if (state.settingsPage !== "bindings") { handleCompactSettingsPointer(point);
      } else if (point.x >= 892 && point.x <= 1096 && point.y >= 188 && point.y < 220) {
        nextSettingsFieldPage();
      } else if (point.x >= 676 && point.x <= 870 && point.y >= 554 && point.y <= 590
      ) { openKeyboardBindings();
      } else if (point.x >= 880 && point.x <= 1096 && point.y >= 554 && point.y <= 590
      ) { returnFromSettings();
      } else { const index = settingsIndexAt(point);
        if (index >= 0) { state.settingsIndex = index;
          const setting = SETTINGS_ROWS[index];
          if (setting.type === "slider") { const slider = settingsSliderGeometry(index);
            const normalized = (point.x - slider.x) /
              slider.width;
            applySliderSetting(setting, setting.min + clamp(normalized, 0, 1) *
                  (setting.max - setting.min));
            playMixPreview(setting.id);
          } else if (setting.type === "toggle") { toggleSetting(setting);
          }
        }
      }
    } else if (state.mode === "paused") { const index = pauseIndexAt(point);
      if (index >= 0) { state.pauseIndex = index;
        playUiTone(255, 0.06, 0.025);
        activatePause();
      }
    } else if (state.mode === "first_hole") { const mapButton = focusedMapButtonGeometry();
      if (COURSE_MAP_ENABLED && state.focusedHud && !state.hole.tutorialVisible && point.x>=mapButton.x && point.x<=mapButton.x+mapButton.width && point.y>=mapButton.y && point.y<=mapButton.y+mapButton.height) {
        toggleCourseMap();
        return;
      }
      if (touchPointer) { handleTouchPointerDown(event, point);
      } else if (state.hole.tutorialVisible) { if(!spatialViewEnabled())dismissHoleTutorial(false);
      } else if (point.x >= WIDTH - 132 && point.x <= WIDTH - 20 && point.y >= HEIGHT - 54
      ) { enterPause();
      } else { requestMouseLook();
      }
    } else if (state.mode === "clocked_out") { enterMenu();
    } else if (state.mode === "victory" || state.mode === "defeat") { if (resultCutsceneActive()) return;
      const resultIndex = resultActionIndexAt(point);
      if (resultIndex >= 0) { state.resultIndex = resultIndex;
        activateResultAction();
      }
    }
  }

  function handlePointerMove(event) {
    if (event.pointerType === "touch" && state.lookPreviewPointer?.id === event.pointerId) {
      const point = canvasPoint(event), delta = point.x - state.lookPreviewPointer.x;
      state.lookPreviewPointer.x = point.x;
      if (state.mode === "settings" && settingsCategory() === 1 && state.freeLook)
        state.lookPreviewYaw = (state.lookPreviewYaw || 0) + delta * .004 * state.lookSensitivity * (state.invertLook ? -1 : 1);
      return;
    }
    if(state.mode==="settings" && state.settingsPage!=="bindings" && settingsCategory()===1 && state.freeLook && (event.buttons&1)) {
      const p=canvasPoint(event);if(p.y>=508&&p.y<=562){state.lookPreviewYaw=(state.lookPreviewYaw||0)+(event.movementX||0)*.0025*state.lookSensitivity*(state.invertLook?-1:1);return;}
    }
    if (event.pointerType === "touch"
    ) { if (state.mode === "first_hole") { handleTouchPointerMove(event, canvasPoint(event));
      }
      return;
    }
    if (state.mode === "first_hole" && (document.pointerLockElement === canvas || (event.buttons & 1))) {
      state.inputMethod = "keyboard";
      const preferences=spatialPreferences(),sensitivity=state.lookSensitivity*spatialFovLookScale()*.0025;
      mouseLook.push((event.movementX||0)*sensitivity*(state.invertLook?-1:1),-(event.movementY||0)*sensitivity*(preferences.invertVertical?-1:1));
      return;
    }
    if (state.mode !== "menu" && state.mode !== "claim" && state.mode !== "paused" &&
      state.mode !== "settings" && state.mode !== "victory" && state.mode !== "defeat"
    ) { return;
    }
    if (state.inputMethod === "touch") { clearTouchInputs(true);
    }
    state.inputMethod = "keyboard";
    if (state.mode === "settings") { if (state.settingsPage === "bindings") { const index =
          bindingIndexAt(canvasPoint(event));
        if (index >= 0 && index !== state.bindingIndex && !state.bindingCaptureId
        ) { state.bindingIndex = index;
          playUiTone(190 + index * 12, 0.04, 0.012);
        }
      } else { const index = settingsIndexAt(canvasPoint(event));
        if (index >= 0 && index !== state.settingsIndex
        ) { state.settingsIndex = index;
          playUiTone(190 + index * 12, 0.04, 0.012);
        }
      }
    } else if (state.mode === "paused") { const index = pauseIndexAt(canvasPoint(event));
      if (index >= 0 && index !== state.pauseIndex) { state.pauseIndex = index;
        playUiTone(190 + index * 14, 0.045, 0.016);
      }
    } else if (state.mode === "victory" || state.mode === "defeat"
    ) { if (resultCutsceneActive()) return;
      const index = resultActionIndexAt(canvasPoint(event));
      if (index >= 0 && index !== state.resultIndex
      ) { state.resultIndex = index;
        playUiTone(190 + index * 42, 0.045, 0.016);
      }
    } else { const index = menuIndexAt(canvasPoint(event));
      if (index >= 0 && index !== state.menuIndex) { state.menuIndex = index;
        playUiTone(190 + index * 14, 0.045, 0.016);
      }
    }
  }

  function toggleFullscreen() { if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else { document.exitFullscreen?.();
    }
  }

  function applySliderSetting(setting, value) { const clampedValue = clamp(value, setting.min,
      setting.max);
    const steppedValue = setting.step > 0
        ? setting.min + Math.round((clampedValue - setting.min) /
              setting.step) * setting.step
        : clampedValue;
    if (setting.key === "pursuitIntensity" && state.settingsReturnMode === "paused" && value !== state.pursuitIntensity) state.hole.recordRulesChanged = true;
    state[setting.key] = Number(clamp(steppedValue, setting.min, setting.max).toFixed(4));
    if (setting.key === "brightness") window.RCScene3D?.setBrightness?.(state.brightness);
    if (setting.key === "graphicsQualityIndex") window.RCScene3D?.polish?.quality.set(["auto","low","medium","high"][state.graphicsQualityIndex] || "auto", { persist: false });
    if (setting.key === "rumble" && state.rumble > 0) nightFeel.event("confirm");
    if (audioContext) { const gainTargets = { volume: { node: masterGain, scale: state.muted ? 0 : 0.55 },
        ambienceVolume: { node: ambienceBusGain, scale: 1 },
        mowerVolume: { node: mowerBusGain, scale: 1 }, effectsVolume: { node: effectsBusGain, scale: 1 },
        dangerVolume: { node: dangerBusGain, scale: 1 }, musicVolume: { node: musicBusGain, scale: 1 }, };
      const target = gainTargets[setting.key];
      if (target?.node) { target.node.gain.setTargetAtTime(state[setting.key] * target.scale,
          audioContext.currentTime, 0.025);
      }
    }
    savePreferences();
  }

  function toggleSetting(setting) { state[setting.key] = !state[setting.key];
    if (setting.key === "muted" && masterGain) masterGain.gain.setTargetAtTime(state.muted ? 0 : state.volume * .55, audioContext.currentTime, .025);
    if (setting.key === "freeLook") { state.player.yaw = 0;
      courseBackdropRenderedAt = -Infinity;
      miniMapRenderedAt = -Infinity;
      if (!state.freeLook && document.pointerLockElement === canvas) document.exitPointerLock?.();
    }
    if (setting.key === "threatCaptions" && !state.threatCaptions && state.hole.captions
    ) { state.hole.captions = [];
    }
    savePreferences();
    playUiTone(state[setting.key] ? 320 : 210, 0.055, 0.02);
  }

  function playMixPreview(id) { if (id === "ambience") {
      playNoiseBurst(0.18, 0.022, 620, "bandpass", 0, 0, ambienceBusGain);
    } else if (id === "mower") { playTransientTone(82, 58, 0.16, 0.045, "sawtooth", 0, mowerBusGain);
    } else if (id === "danger") { playHeartbeat(0.55);
    } else if (id === "music") { playTransientTone(146.8, 220, 0.24, 0.03, "triangle", 0, musicBusGain);
    } else { playUiTone(260, 0.055, 0.022);
    }
  }

  function dismissHoleTutorial(startedMoving = false) {
    if (!state.hole.tutorialVisible || !spatialCourseReady()) { return;
    }
    state.hole.tutorialVisible = false;
    armCourseCameraBeat("arrive");
    state.keys.clear();
    recordRoundStart();
    state.hole.hasMoved = startedMoving;
    state.hole.controlHintTimer = ONBOARDING_CONTROL_HINT_SECONDS;
    state.hole.controlHintSource = "onboarding";
    state.hole.prompt = "";
    setHoleMessage(state.hole.overtime
        ? "OVERTIME ACTIVE — two balls, faster Joe, stronger evidence, 1.30× score."
        : inputCopy(
            `FIRST: follow the lantern path to the Audit Bell. Press ${keyboardBindingLabel('interact')} beside it.`,
            "FIRST: follow the lantern path to the Audit Bell. Press A beside it.",
            "FIRST: follow the lantern path to the Audit Bell. Tap USE beside it."), 8);
    if (state.hole.courseEchoRecord) { state.hole.stateBanner =
        `COURSE ECHO // ${state.hole.courseEchoRecord.route.toUpperCase()} RECORD`;
      state.hole.stateBannerTimer = 3.2;
      state.hole.stateBannerLockTimer = 1.2;
    }
    playUiTone(360, 0.09, 0.03);
  }

  function restoreRankedCareer() {
    if (state.rehearsalCareer) {state.career=state.rehearsalCareer;state.rehearsalCareer=null;}
  }

  function updateRehearsalCheckpoint(dt = 0) { const h=state.hole;
    if (state.mode !== 'first_hole' || !courseCheckpointSafe(h,worldDistance(h.joe,state.player))) {
      h.checkpointSafeSeconds=0;return;
    }
    h.checkpointSafeSeconds=(h.checkpointSafeSeconds||0)+Math.max(0,dt);
    if(h.checkpointSafeSeconds<3) return;
    if(h.rehearsalCheckpoint && h.elapsed-h.rehearsalCheckpoint.elapsed<5) return;
    h.rehearsalCheckpoint=captureCourseCheckpoint(h,state.player,cameraYaw());
  }

  function startEncounterRehearsal() {
    const previous=state.hole, checkpoint=previous.rehearsalCheckpoint || previous.rehearsalOrigin;
    const variant=activeRunVariant(), review=previous.captureReview, continues=(previous.checkpointContinues||0)+1;
    resetFirstHole(variant);
    state.rehearsalCareer=state.career;state.career=JSON.parse(JSON.stringify(state.career));
    const h=state.hole;h.rehearsal=true;h.checkpointContinuation=true;h.checkpointContinues=continues;h.rehearsalOrigin=checkpoint;h.rehearsalCheckpoint=checkpoint;h.tutorialVisible=false;h.practiceDrill.active=false;
    h.courseEchoRecord=null;h.courseEchoSamples=[];h.controlHintTimer=0;h.zoneBannerTimer=0;
    if(checkpoint) {
      state.player.x=checkpoint.x;state.player.y=checkpoint.y;state.player.yaw=checkpoint.yaw;
      h.elapsed=checkpoint.elapsed;h.joe.x=checkpoint.joe.x;h.joe.y=checkpoint.joe.y;h.joe.mode="patrol";h.joe.patrolPause=2;
      h.nightOrderActionsCompleted=[...checkpoint.checks];h.engagement.experience.nightfall=freshCourseNightfall(checkpoint.checks,h.elapsed,checkpoint.nightfallChecks);h.keyCollected=checkpoint.key;h.drainUnlocked=checkpoint.drain;h.sprinklerUsed=checkpoint.drain;h.golfBalls=checkpoint.balls;
      restoreCourseCheckpoint(h,state.player,checkpoint);
    }
    h.engagement.experience.arrival.phase='skipped';
    h.message=`CONTINUED // ${h.nightOrderActionsCompleted.length}/3 CHECKS SAVED · UNRANKED. ${review?.counterplay || "Choose your next field check or exit."}`;h.messageTimer=5;
    state.mode="first_hole";state.time=0;state.transitionAlpha=.4;
    courseBackdropRenderedAt=-Infinity;miniMapRenderedAt=-Infinity;
  }

  function retryFirstHole(quickStart = false) {
    if(state.hole.rebuild.lab){startRebuildLab(state.hole.rebuild.lab);return;}
    const retryVariant = activeRunVariant();
    const captureReview = quickStart
        ? state.hole.captureReview
        : null;
    const echoTarget = quickStart && !captureReview && state.mode === "victory"
        ? courseEchoRematchTarget(state.hole.result)
        : null;
    const target = captureReview
        ? { id:
              `counter_${captureReview.id}`,
            name: captureReview.coachingMode === "recovery_drill"
                ? "RECOVERY DRILL"
                : captureReview.coachingMode === "guided_adjustment"
                  ? "GUIDED ADJUSTMENT"
                  : "INCIDENT COUNTERPLAN", shortName: captureReview.shortLabel, hint:
              captureReview.counterplay, source: "capture_review", coachingMode:
              captureReview.coachingMode, repeatCount: captureReview.repeatCount, }
        : quickStart
        ? echoTarget || { ...nextPerformanceTarget(), source: "performance_target", }
        : null;
    state.mode = "first_hole";
    state.time = 0;
    resetFirstHole(retryVariant);
    state.transitionAlpha = quickStart ? 0.42 : 0.8;
    if (quickStart) { const hole = state.hole;
      hole.tutorialVisible = false;
      hole.practiceDrill.active = false;
      hole.practiceDrill.stage = "skipped_rematch";
      hole.quickRematch = true;
      hole.rematchTarget = { ...target, };
      hole.zoneBannerTimer = 0;
      hole.controlHintTimer = 0;
      hole.controlHintSource = null;
      hole.message = captureReview
          ? `${target.coachingMode === "recovery_drill" ? "RECOVERY DRILL" : target.coachingMode === "guided_adjustment" ? "ADJUSTMENT" : "COUNTERPLAN"} // ${target.hint}${hole.courseEchoRecord ? " COURSE ECHO ACTIVE." : ""}`
          : target.source === "course_echo"
            ? `${target.name} // ${target.rematchMessage || target.hint}. COURSE ECHO ACTIVE.`
            : `${target.name} — ${target.hint}.${hole.courseEchoRecord ? " COURSE ECHO ACTIVE." : ""}`;
      hole.messageTimer = 4.2;
      hole.stateBanner = captureReview
          ? `FILE REOPENED // ${target.coachingMode === "recovery_drill" ? "DRILL" : target.coachingMode === "guided_adjustment" ? "ADJUST" : "COUNTER"} ${target.shortName}`
          :
        `FILE REOPENED // ${target.name}`;
      hole.stateBannerTimer = 3.4;
      hole.stateBannerLockTimer = 1.4;
      recordRoundStart();
      playUiTone(420, 0.09, 0.03);
    }
  }

  function startNextNightOrder() { const nextVariant = nextNightOrderVariant();
    state.mode = "first_hole";
    state.time = 0;
    resetFirstHole(nextVariant);
    state.transitionAlpha = 0.88;
    state.status = "Night Order. South gate locked. Find your way out.";
  }

  function selectResultAction(direction) { state.resultIndex = (state.resultIndex + direction +
        resultActionPresentations(state.mode).length
      ) %
      resultActionPresentations(state.mode).length;
    playUiTone(206 + state.resultIndex * 48, 0.055, 0.02);
  }

  function activateResultAction() { const action =
      resultActionPresentations(state.mode)[state.resultIndex]?.id;
    playUiTone(286 + state.resultIndex * 46, 0.075, 0.026);
    if (action === "rematch" && state.mode === "victory" && state.hole.escapeRoute === "shed") {
      const url = "./back-nine.html?from=shed";
      if (!state.reducedMotion && !state.manualTime && window.RCScene3D?.domHud() && window.RCQualityUI?.depart) {
        playTransientTone(246.9, 370, 0.28, 0.024, "triangle");
        window.RCQualityUI.depart("shed", url);
        return;
      }
      (window.RCTransitions?.leave||(u=>window.location.assign(u)))(url);
      return;
    }
    if (action === "rematch" && state.mode === "victory" && state.hole.escapeRoute === "drain") {
      const url = "./under-green.html?from=drain";
      if (!state.reducedMotion && !state.manualTime && window.RCScene3D?.domHud() && window.RCQualityUI?.depart) {
        playTransientTone(293.7, 196, 0.3, 0.024, "sine");
        window.RCQualityUI.depart("drain", url);
        return;
      }
      (window.RCTransitions?.leave||(u=>window.location.assign(u)))(url);
      return;
    }
    // Leaving a result screen dips through the shared curtain and says where play resumes.
    const curtain = rcScreens(), through = (work, caption) => curtain ? curtain.dip(work, { caption, hold: caption ? undefined : 0 }) : work();
    if (action === "rematch") { through(() => retryFirstHole(true), "Back at the south gate");
    } else if (action === "next_order"
    ) { if(state.mode==="defeat") through(startEncounterRehearsal, "Back at the checkpoint"); else through(startNextNightOrder, "Back at the south gate");
    } else { through(enterMenu, "");
    }
  }

  function selectSettings(direction) { if(window.RCCourseSettings){
      const ordered=SETTINGS_CATEGORIES.flatMap(category=>category.ids.map(id=>SETTINGS_ROWS.findIndex(row=>row.id===id)));
      state.settingsIndex=ordered[(ordered.indexOf(state.settingsIndex)+direction+ordered.length)%ordered.length];
      playUiTone(198+state.settingsIndex*20,.045,.016);return;
    }
    state.settingsIndex = (state.settingsIndex + direction + SETTINGS_ROWS.length) %
      SETTINGS_ROWS.length;
    state.settingsFieldPage = settingsFieldPage();
    playUiTone(198 + state.settingsIndex * 20, 0.045, 0.016);
  }

  function selectBinding(direction) { state.bindingCaptureId = null;
    state.bindingIndex = (state.bindingIndex + direction + KEYBOARD_BINDING_ROWS.length
      ) %
      KEYBOARD_BINDING_ROWS.length;
    playUiTone(198 + state.bindingIndex * 12, 0.045, 0.016);
  }

  function adjustSelectedSetting(direction) { const setting = SETTINGS_ROWS[state.settingsIndex];
    if (setting.type === "slider") { applySliderSetting(setting,
        state[setting.key] + direction * setting.step);
      playMixPreview(setting.id);
    } else { toggleSetting(setting);
    }
  }

  function handleGamepadConfirm() { if (state.mode === "gate") { startIntro();
    } else if (state.mode === "menu" || state.mode === "claim") { playUiTone(285, 0.07, 0.025);
      activateMenu();
    } else if (state.mode === "settings") { if (state.settingsPage === "bindings") {
        state.bindingCaptureId = KEYBOARD_BINDING_ROWS[state.bindingIndex
          ].id;
        state.bindingStatus = "Press a physical key. Conflicts will swap automatically.";
        playUiTone(278, 0.065, 0.022);
      } else { adjustSelectedSetting(1);
      }
    } else if (state.mode === "paused") { activatePause();
    } else if (state.mode === "first_hole") { if (state.hole.tutorialVisible) {
        dismissHoleTutorial(false);
      } else if (state.hole.ballAim.active) { return;
      } else { const choice=rebuildChoicePresentation();
        if(choice&&state.hole.rebuild.padChoiceTarget===choice.targetId)commitRebuildChoice(state.hole.rebuild.padChoice);else interactWithCourse();
      }
    } else if (state.mode === "victory" || state.mode === "defeat") { activateResultAction();
    } else if (state.mode === "clocked_out") { enterMenu();
    }
  }

  // Start is the pause button in every chapter (B brakes in The Back Nine), so
  // during play B only cancels an aimed ball; in menus it still goes back.
  function handleGamepadBack() { if (state.mode === "first_hole" && state.hole.ballAim.active
    ) { cancelGolfBallAim();
    } else if (state.mode === "paused") { resumeFirstHole();
    } else if (state.mode === "settings") { if (state.settingsPage === "bindings") {
        returnToMixSettings();
      } else { returnFromSettings();
      }
    } else if (state.mode === "claim" || state.mode === "victory" || state.mode === "defeat" ||
      state.mode === "clocked_out"
    ) { enterMenu();
    }
  }

  function pollGamepad(dt=1/60) { const pads = typeof navigator.getGamepads === "function"
        ? navigator.getGamepads()
        : [];
    let pad = null;
    for (let index = 0; index < pads.length; index += 1) {
      if (pads[index] && pads[index].connected !== false) { pad = pads[index];
        break;
      }
    }
    // These existing DOM dialogs sit above the canvas menu. Use the same
    // focused-control adapter as the other chapters and consume their input.
    const hadDialog=studyDialogOpen();
    const briefingRoot=frameElement('night-order');
    const briefingActive=state.mode==='first_hole'&&state.hole.tutorialVisible&&spatialViewEnabled()&&!hadDialog;
    if(briefingRoot&&!gamepadDialogs.has('night-order'))gamepadDialogs.set('night-order',createDOMGamepadMenu({root:briefingRoot,onBack:()=>enterPause(),onStart:()=>window.roughCutRebuild.startBriefing()}));
    if(!briefingActive||!pad)gamepadDialogs.get('night-order')?.update(pad,false,dt);
    for(const [id,closeSelector] of [['controls-dialog','button'],['study-dialog','#study-close']]){
      const root=frameElement(id);if(!root)continue;
      if(!gamepadDialogs.has(id)){
        const close=()=>{if(root.open)root.querySelector(closeSelector)?.click();};
        gamepadDialogs.set(id,createDOMGamepadMenu({root,onBack:close,onStart:close}));
        const help=document.createElement('p');help.className='gamepad-dialog-help';help.textContent='D-pad: move · Left / right: adjust · A: select · B: close';root.querySelector('.study-heading')?.after(help);
      }
      gamepadDialogs.get(id).update(pad,root.open);
    }
    const context=hadDialog?'dialog':state.mode+':'+(state.mode==='settings'?state.settingsPage:state.mode==='first_hole'&&state.hole.tutorialVisible?'briefing':'');
    const session=gamepadSession.update(pad,context);
    if (!pad) {
      if(session.disconnected&&state.inputMethod==='gamepad'&&state.mode==='first_hole')enterPause();
      if (state.hole?.ballAim?.active && state.hole.ballAim.source === "gamepad"
      ) { cancelGolfBallAim(false);
      }
      state.gamepad.connected = false;
      state.gamepad.id = "";
      state.gamepad.inputX = 0;
      state.gamepad.inputY = 0;
      state.gamepad.lookX = 0;state.gamepad.lookY=0;
      state.gamepad.crouch = false;
      state.gamepad.sprint = false;
      state.gamepad.focus = false;
      state.gamepad.lookBack = false;
      state.gamepad.previousButtons = [];
      state.gamepad.previousDirections = { up: false, down: false, left: false, right: false, };
      return;
    }
    state.gamepad.connected=true;state.gamepad.id=pad.id||'Gamepad';
    if(hadDialog||!session.ready){
      state.gamepad.inputX=state.gamepad.inputY=state.gamepad.lookX=state.gamepad.lookY=0;
      state.gamepad.crouch=state.gamepad.sprint=state.gamepad.focus=state.gamepad.lookBack=false;
      state.gamepad.previousButtons=session.buttons;
      state.gamepad.previousDirections={up:false,down:false,left:false,right:false};
      return;
    }

    const buttonDown = (index) =>
      Boolean(pad.buttons?.[index]?.pressed || (pad.buttons?.[index]?.value || 0) > 0.5);
    const axisValue = (index) => { const value = pad.axes?.[index] || 0;
      const magnitude = Math.abs(value);
      if (magnitude <= state.stickDeadzone) { return 0;
      }
      return Math.sign(value) * clamp((magnitude - state.stickDeadzone) / (1 - state.stickDeadzone), 0, 1);
    };
    const currentButtons = [];
    for (let index = 0; index < Math.max(16, pad.buttons?.length || 0); index += 1) {
      currentButtons[index] = buttonDown(index);
    }
    const pressed = (index) =>
      currentButtons[index] && !state.gamepad.previousButtons[index];
    const released = (index) =>
      !currentButtons[index] && state.gamepad.previousButtons[index];
    const radial=RCFoundation.stick(pad.axes?.[0]||0,-(pad.axes?.[1]||0),state.stickDeadzone);
    let inputX = radial.x;
    let inputY = radial.y;
    if (buttonDown(14)) { inputX = -1;
    } else if (buttonDown(15)) { inputX = 1;
    }
    if (buttonDown(12)) { inputY = 1;
    } else if (buttonDown(13)) { inputY = -1;
    }
    const directions = { up: inputY > 0.55, down: inputY < -0.55, left: inputX < -0.55,
      right: inputX > 0.55, };
    const directionPressed = (direction) =>
      directions[direction] && !state.gamepad.previousDirections[direction];
    const meaningfulInput = Math.hypot(inputX, inputY) > 0.18 || Math.abs(axisValue(2)) > 0 ||
      Math.abs(axisValue(3)) > 0 || currentButtons.some(Boolean);

    if(state.mode==='opening_story'){
      if(pressed(0)||directionPressed('right'))openingStory.action('next');
      else if(directionPressed('left'))openingStory.action('back');
      else if(pressed(1)||pressed(9))openingStory.action('skip');
      state.gamepad.previousButtons=currentButtons;state.gamepad.previousDirections=directions;return;
    }
    if(state.mode==='first_hole'&&state.hole.tutorialVisible&&spatialViewEnabled()){
      if(meaningfulInput)state.inputMethod='gamepad';
      state.gamepad.inputX=state.gamepad.inputY=state.gamepad.lookX=state.gamepad.lookY=0;
      gamepadDialogs.get('night-order')?.update(pad,true,dt);
      state.gamepad.previousButtons=currentButtons;state.gamepad.previousDirections=directions;return;
    }
    if(state.mode==='first_hole'&&state.hole.mapOpen&&spatialViewEnabled()&&window.RCScene3D?.domHud()){
      if(meaningfulInput)state.inputMethod='gamepad';
      Object.assign(state.gamepad,{connected:true,inputX:0,inputY:0,lookX:0,lookY:0,crouch:false,focus:false,sprint:false,lookBack:false});
      if(Math.abs(inputY)>.18)RCQualityUI.scrollMap(-inputY*420*dt);
      if(pressed(4)||directionPressed('left'))state.hole.rebuild.preferredExit='shed';
      if(pressed(5)||directionPressed('right'))state.hole.rebuild.preferredExit='drain';
      if(pressed(1)||pressed(3))toggleCourseMap();
      else if(pressed(9))enterPause();
      state.gamepad.previousButtons=currentButtons;state.gamepad.previousDirections=directions;return;
    }
    state.gamepad.connected = true;
    state.gamepad.id = pad.id || "Gamepad";
    state.gamepad.inputX = inputX;
    state.gamepad.inputY = inputY;
    state.gamepad.lookX = Math.sign(axisValue(2)) * Math.pow(Math.abs(axisValue(2)), 1.35);
    state.gamepad.lookY=Math.sign(axisValue(3))*Math.pow(Math.abs(axisValue(3)),1.35);
    state.gamepad.crouch = buttonDown(4);
    if(state.mode==="first_hole"){ const choices=rebuildChoicePresentation();
      if(choices && pressed(5)){state.hole.rebuild.padChoice=1-(state.hole.rebuild.padChoice||0);state.hole.rebuild.padChoiceTarget=choices.targetId;}
      if(state.crouchToggle&&pressed(4)){state.hole.rebuild.forcedCrouch=false;state.hole.rebuild.toggleCrouch=!state.hole.rebuild.toggleCrouch;}
      if(state.sprintToggle&&pressed(7))state.hole.rebuild.toggleSprint=!state.hole.rebuild.toggleSprint;
    }
    state.gamepad.focus = buttonDown(6);
    state.gamepad.sprint = buttonDown(7) || buttonDown(5);
    state.gamepad.lookBack = buttonDown(11);
    if (meaningfulInput) { if (state.inputMethod === "touch"
      ) { clearTouchInputs(true);
      }
      state.inputMethod = "gamepad";
    }
    // Presets write the active device's look sensitivity, so the pad must be
    // the active device before a shoulder press applies one.
    if(state.mode==="settings" && state.settingsPage!=="bindings") {
      if(settingsCategory()===1 && (pressed(4)||pressed(5))) {
        const current=!state.freeLook?2:state.reducedMotion?1:0;
        applyComfortPreset((current+(pressed(5)?1:2))%3);
      }
      if(settingsCategory()===2 && pressed(2)) replayPracticalLessons();
    }

    if (resultCutsceneActive()) { state.gamepad.previousButtons = currentButtons;
      state.gamepad.previousDirections = directions;
      return;
    }

    if(['menu','claim','clocked_out'].includes(state.mode)&&window.RCCourseMenu&&Math.abs(axisValue(3))>.18)RCCourseMenu.scroll(axisValue(3)*420*dt);
    if(['victory','defeat'].includes(state.mode)&&window.RCScene3D?.domHud()){
      if(state.mode==='defeat'&&pressed(2)){const detail=document.querySelector('#course-result .rc-loss-details');if(detail){detail.open=!detail.open;if(detail.open)detail.scrollIntoView({block:'nearest'});}}
      if(Math.abs(axisValue(3))>.18)RCQualityUI.scrollResult(axisValue(3)*420*dt);
      if(pressed(3))document.getElementById('study-launch')?.click();
    }
    if(['menu','paused'].includes(state.mode)&&(pressed(2)||pressed(3))){
      document.getElementById(pressed(2)?'controls-launch':'study-launch')?.click();
      state.gamepad.previousButtons=currentButtons;state.gamepad.previousDirections=directions;return;
    }

    if (state.mode === "menu" || state.mode === "claim") { if (directionPressed("down")) {
        state.menuIndex = (state.menuIndex + 1) % MENU_ITEMS.length;
        playUiTone(190 + state.menuIndex * 14, 0.045, 0.016);
      } else if (directionPressed("up")) { state.menuIndex =
          (state.menuIndex + MENU_ITEMS.length - 1) % MENU_ITEMS.length;
        playUiTone(190 + state.menuIndex * 14, 0.045, 0.016);
      } else if (directionPressed("left")
      ) { window.RCChapterSelect?.shift(-1);
      } else if (directionPressed("right")
      ) { window.RCChapterSelect?.shift(1);
      }
      if (pressed(5)) {
        if(menuContinuation(RCChapterSelect.selected().id))clubhouseControls.replay();else toggleOvertimeAudit();
      }
      if (pressed(4))window.RCCourseMenu?.toggleDetails();
    } else if (state.mode === "settings") { if (state.settingsPage === "bindings") {
        if (directionPressed("down")) { selectBinding(1);
        } else if (directionPressed("up")) { selectBinding(-1);
        } else if (directionPressed("left")) { selectBinding(-6);
        } else if (directionPressed("right")) { selectBinding(6);
        }
      } else if (directionPressed("down")) { selectSettings(1);
      } else if (directionPressed("up")) { selectSettings(-1);
      } else if (directionPressed("left")) { adjustSelectedSetting(-1);
      } else if (directionPressed("right")) { adjustSelectedSetting(1);
      }
    } else if (state.mode === "paused") { if (directionPressed("down")) { state.pauseIndex =
          (state.pauseIndex + 1) % PAUSE_ITEMS.length;
        playUiTone(190 + state.pauseIndex * 14, 0.045, 0.016);
      } else if (directionPressed("up")) { state.pauseIndex =
          (state.pauseIndex + PAUSE_ITEMS.length - 1) % PAUSE_ITEMS.length;
        playUiTone(190 + state.pauseIndex * 14, 0.045, 0.016);
      }
    } else if (state.mode === "victory" || state.mode === "defeat"
    ) { if (directionPressed("left")) { selectResultAction(-1);
      } else if (directionPressed("right")
      ) { selectResultAction(1);
      }
    } else if (state.mode === "first_hole" && state.hole.tutorialVisible &&
      Math.hypot(inputX, inputY) > 0.18
    ) { dismissHoleTutorial(true);
    }

    if (pressed(0)) { handleGamepadConfirm();
    }
    if (pressed(2) && state.mode === "first_hole") { if (state.hole.tutorialVisible) {
        dismissHoleTutorial(false);
      } else { beginGolfBallAim("gamepad");
      }
    }
    if (released(2) && state.mode === "first_hole" && state.hole.ballAim.active &&
      state.hole.ballAim.source === "gamepad"
    ) { commitGolfBallAim();
    }
    if (pressed(3) && state.mode === "settings" && state.settingsPage === "mix"
    ) { openKeyboardBindings();
    } else if (COURSE_MAP_ENABLED && pressed(3) && state.mode === "first_hole"
    ) { toggleCourseMap();
      playUiTone(220, 0.045, 0.015);
    }
    if (pressed(1)) { handleGamepadBack();
    }
    if (pressed(9)) { if (state.mode === "gate") { startIntro();
      } else if (state.mode === "first_hole") { enterPause();
      } else if (state.mode === "paused") { resumeFirstHole();
      } else if (state.mode !== "menu") { handleGamepadBack();
      }
    }

    state.gamepad.previousButtons = currentButtons;
    state.gamepad.previousDirections = directions;
  }

  window.addEventListener("keydown", (event) => { if(state.mode==='opening_story')return;
    if(resultCutsceneActive()){ if(event.code==='KeyF'&&!event.repeat)toggleFullscreen();
      event.preventDefault();return;
    }
    if(nightPhoto.active)return;
    if(event.code==='KeyP'&&state.mode==='paused'&&!event.repeat&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&nightPhoto.open()){event.preventDefault();return;}
    if(['victory','defeat'].includes(state.mode)&&event.target.closest?.('#course-result summary')&&['Enter','Space'].includes(event.code))return;
    if (studyDialogOpen() || (event.target.closest?.("#study-launch, #controls-launch, #photo-launch, #direct-choices, #route-choices") && ["Enter","Space"].includes(event.code))) return;
    if(['menu','claim','clocked_out'].includes(state.mode)&&window.RCCourseMenu){
      if(state.mode!=='clocked_out'&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.code)){
        state.inputMethod='keyboard';
        if(event.code==='ArrowLeft'||event.code==='ArrowRight'){
          window.RCChapterSelect.shift(event.code==='ArrowLeft'?-1:1);
          if(event.target.closest?.('#chapter-links'))document.querySelector('#chapter-links [aria-pressed="true"]')?.focus({preventScroll:true});
        }
        else{state.menuIndex=(state.menuIndex+(event.code==='ArrowUp'?-1:1)+MENU_ITEMS.length)%MENU_ITEMS.length;playUiTone(190+state.menuIndex*14,.045,.016);}
        // Native order/footer buttons must not confirm stale focus when Enter
        // follows an arrow before the next animation frame.
        event.preventDefault();render();return;
      }
      if(event.target.closest?.('[data-clubhouse-command],[data-variant-index],#course-menu summary,#chapter-links button')&&['Enter','Space'].includes(event.code))return;
      if(['PageUp','PageDown','Home','End'].includes(event.code)){RCCourseMenu.scroll(event.code==='Home'?-1e6:event.code==='End'?1e6:event.code==='PageUp'?-300:300);event.preventDefault();return;}
    }
    if(state.mode==='settings'&&window.RCCourseSettings&&!state.bindingCaptureId){
      if(event.code==='Tab'||(event.target.closest?.('[data-settings-command]')&&['Enter','Space'].includes(event.code)))return;
      if(['PageUp','PageDown','Home','End'].includes(event.code)){
        if(event.target.matches?.('input[type="range"]')&&['Home','End'].includes(event.code))return;
        RCCourseSettings.scroll(event.code==='Home'?-1e6:event.code==='End'?1e6:event.code==='PageUp'?-300:300);event.preventDefault();return;
      }
    }
    if(state.mode==='first_hole'&&state.hole.tutorialVisible&&spatialViewEnabled()){
      if(event.code==='Tab')return;
      if(event.target.closest?.('#night-order button,#night-order a,#night-order summary')&&['Enter','Space'].includes(event.code))return;
      if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(event.code)){
        document.querySelector('#night-order .rc-brief-scroll')?.scrollBy({top:event.code==='Home'?-1e6:event.code==='End'?1e6:event.code==='ArrowDown'?60:event.code==='ArrowUp'?-60:event.code==='PageDown'?300:-300});event.preventDefault();return;
      }
      if(event.code==='KeyF'){if(!event.repeat)toggleFullscreen();}
      else if(event.code==='Escape'){if(!event.repeat)enterPause();}
      else if(!event.repeat&&(event.code==='Enter'||event.code===keyboardBindingCode('interact')||(event.code==='Space'&&event.target.closest?.('#night-order button'))))window.roughCutRebuild.startBriefing();
      event.preventDefault();return;
    }
    if(state.mode==='first_hole'&&state.hole.mapOpen&&spatialViewEnabled()&&window.RCScene3D?.domHud()){
      state.inputMethod='keyboard';
      if(event.code===keyboardBindingCode('controls')||event.code==='KeyM'||event.code==='Tab'){if(!event.repeat)toggleCourseMap();event.preventDefault();}
      else if(event.code==='Escape'){if(!event.repeat)toggleCourseMap();event.preventDefault();}
      else if(event.code==='KeyF'){if(!event.repeat)toggleFullscreen();event.preventDefault();}
      else if(['Digit1','Digit2'].includes(event.code)){state.hole.rebuild.preferredExit=event.code==='Digit1'?'shed':'drain';event.preventDefault();}
      else if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(event.code)){RCQualityUI.scrollMap(event.code==='Home'?-1e6:event.code==='End'?1e6:(event.code.endsWith('Up')?-1:1)*(event.code.startsWith('Page')?300:55));event.preventDefault();}
      return;
    }
    if(['victory','defeat'].includes(state.mode)&&window.RCScene3D?.domHud()&&['PageUp','PageDown','Home','End'].includes(event.code)){RCQualityUI.scrollResult(event.code==='Home'?-1e6:event.code==='End'?1e6:event.code==='PageUp'?-300:300);event.preventDefault();return;}
    if(state.mode==="settings" && state.settingsPage!=="bindings" && !event.repeat) {
      if(settingsCategory()===1 && ["Digit1","Digit2","Digit3"].includes(event.code)) {
        applyComfortPreset(Number(event.code.slice(-1))-1);event.preventDefault();return;
      }
      if(settingsCategory()===2 && event.code==="KeyT") {
        replayPracticalLessons();event.preventDefault();return;
      }
    }
    if(state.mode==="first_hole" && !event.repeat) {
      if(event.code==="Digit1"||event.code==="Digit2") {if(commitRebuildChoice(Number(event.code.slice(-1))-1)){event.preventDefault();return;}}
      if(event.code===keyboardBindingCode("crouch")){state.hole.rebuild.forcedCrouch=false;if(state.crouchToggle)state.hole.rebuild.toggleCrouch=!state.hole.rebuild.toggleCrouch;}
      if(event.code===keyboardBindingCode("sprint")&&state.sprintToggle)state.hole.rebuild.toggleSprint=!state.hole.rebuild.toggleSprint;
    }
    if (state.inputMethod === "touch") { clearTouchInputs(true);
    }
    state.inputMethod = "keyboard";
    state.keys.add(event.code);
    if (state.mode === "settings" && state.settingsPage === "bindings" && state.bindingCaptureId
    ) { if (event.code === "Escape") { state.bindingCaptureId = null;
        state.bindingStatus = "Assignment cancelled.";
        state.keys.clear();
        playUiTone(176, 0.055, 0.018);
      } else if (!event.repeat) { rebindKeyboardAction(state.bindingCaptureId, event.code);
      }
      event.preventDefault();
      return;
    }
    if (event.code === "KeyF") { toggleFullscreen();
      event.preventDefault();
      return;
    }
    if (state.mode === "gate" && confirmKey(event)) { startIntro();
      event.preventDefault();
    } else if (state.mode === "intro" && ["Enter", "Space", "Escape"].includes(event.code)) {
      event.preventDefault();
      // Once it has had a moment to land, the cold open can be skipped: dip to black and open the menu.
      const curtain = rcScreens();
      const skip = () => { if (state.mode === "intro") { state.stingerPlayed = true; enterMenu(); } };
      // With transitions switched off by the player the skip still works, as a cut. Browser
      // automation keeps the opening unskippable: its checks press these keys during it.
      if (!event.repeat && state.time > 1.2) { if (curtain) curtain.dip(skip, { hold: 0 }); else if (!navigator.webdriver) skip(); }
    } else if (state.mode === "menu" || state.mode === "claim") { if (state.mode === "claim" &&
        event.code === "Escape"
      ) { enterMenu();
        event.preventDefault();
      } else if (event.code === "KeyR" && !event.repeat) {
        if(menuContinuation(RCChapterSelect.selected().id))clubhouseControls.replay();else toggleOvertimeAudit();
        event.preventDefault();
      } else if (event.code === "ArrowDown") {
        state.menuIndex = (state.menuIndex + 1) % MENU_ITEMS.length;
        playUiTone(190 + state.menuIndex * 14, 0.045, 0.016);
        event.preventDefault();
      } else if (event.code === "ArrowUp") {
        state.menuIndex = (state.menuIndex + MENU_ITEMS.length - 1) % MENU_ITEMS.length;
        playUiTone(190 + state.menuIndex * 14, 0.045, 0.016);
        event.preventDefault();
      } else if (event.code === "ArrowLeft"
      ) { selectPortfolioVariant(-1);
        event.preventDefault();
      } else if (event.code === "ArrowRight"
      ) { selectPortfolioVariant(1);
        event.preventDefault();
      } else if (confirmKey(event)) { playUiTone(285, 0.07, 0.025);
        activateMenu();
        event.preventDefault();
      }
    } else if (state.mode === "settings") { if (state.settingsPage === "bindings"
      ) { if (event.code === "Escape") { returnToMixSettings();
        } else if (event.code === "KeyR" && !event.repeat
        ) { resetKeyboardBindings();
        } else if (event.code === "ArrowDown") { selectBinding(1);
        } else if (event.code === "ArrowUp") { selectBinding(-1);
        } else if (event.code === "ArrowLeft") { selectBinding(-6);
        } else if (event.code === "ArrowRight") { selectBinding(6);
        } else if ((event.code === "Enter" || event.code === "Space") && !event.repeat
        ) { state.bindingCaptureId = KEYBOARD_BINDING_ROWS[state.bindingIndex
            ].id;
          state.bindingStatus = "Press a physical key. Conflicts will swap automatically.";
          playUiTone(278, 0.065, 0.022);
        }
        event.preventDefault();
      } else if (event.code === "Escape") { returnFromSettings();
        event.preventDefault();
      } else if (event.code === "KeyB" && !event.repeat
      ) { openKeyboardBindings();
        event.preventDefault();
      } else if (event.code === "ArrowDown") { selectSettings(1);
        event.preventDefault();
      } else if (event.code === "ArrowUp") { selectSettings(-1);
        event.preventDefault();
      } else if (event.code === "ArrowLeft") { adjustSelectedSetting(-1);
        event.preventDefault();
      } else if (event.code === "ArrowRight") { adjustSelectedSetting(1);
        event.preventDefault();
      } else if (confirmKey(event) && !event.repeat
      ) { adjustSelectedSetting(1);
        event.preventDefault();
      }
    } else if (state.mode === "paused") { if (event.code === "ArrowDown") { state.pauseIndex =
          (state.pauseIndex + 1) % PAUSE_ITEMS.length;
        playUiTone(190 + state.pauseIndex * 14, 0.045, 0.016);
        event.preventDefault();
      } else if (event.code === "ArrowUp") { state.pauseIndex =
          (state.pauseIndex + PAUSE_ITEMS.length - 1) % PAUSE_ITEMS.length;
        playUiTone(190 + state.pauseIndex * 14, 0.045, 0.016);
        event.preventDefault();
      } else if (confirmKey(event) && !event.repeat
      ) { activatePause();
        event.preventDefault();
      } else if (event.code === "Escape") { resumeFirstHole();
        event.preventDefault();
      }
    } else if (state.mode === "first_hole") { const gameplayAction = keyboardActionForCode(event.code);
      const fixedMovement = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code);
      const movementAction = fixedMovement || ["move_up", "move_left", "move_down", "move_right",
        ].includes(gameplayAction);
      const tutorialStartAction = movementAction || ["crouch", "focus", "look_back", "interact", "chip",
        ].includes(gameplayAction);
      if (state.hole.tutorialVisible && tutorialStartAction
      ) { dismissHoleTutorial(movementAction);
        event.preventDefault();
      } else if (event.code === "Escape") { if (state.hole.ballAim.active) { cancelGolfBallAim();
        } else { enterPause();
        }
        event.preventDefault();
      } else if (gameplayAction === "controls" ||
        (!gameplayAction && (event.code === "KeyM" || event.code === "Tab"))
      ) { if (!COURSE_MAP_ENABLED) { if (!event.repeat) enterPause();
        } else { if (!event.repeat) toggleCourseMap();
          playUiTone(220, 0.045, 0.015);
        }
        event.preventDefault();
      } else if (gameplayAction === "interact" && !event.repeat
      ) {
        // Use cancels a shot being aimed, as in the Final Cut.
        if (!state.hole.ballAim.active) { interactWithCourse();
        } else { cancelGolfBallAim();
        }
        event.preventDefault();
      } else if (gameplayAction === "chip" && !event.repeat
      ) { beginGolfBallAim("keyboard");
        event.preventDefault();
      } else if (gameplayAction || fixedMovement
      ) { event.preventDefault();
      }
    } else if (state.mode === "victory" || state.mode === "defeat") { if (event.code === "Escape") {
        enterMenu();
        event.preventDefault();
      } else if (event.code === "ArrowLeft"
      ) { selectResultAction(-1);
        event.preventDefault();
      } else if (event.code === "ArrowRight"
      ) { selectResultAction(1);
        event.preventDefault();
      } else if (confirmKey(event) && !event.repeat
      ) { activateResultAction();
        event.preventDefault();
      }
    } else if (state.mode === "clocked_out" && (confirmKey(event) || event.code === "Escape"
      )
    ) { enterMenu();
      event.preventDefault();
    }
  });

  window.addEventListener("keyup", (event) => { state.keys.delete(event.code);
    if (studyDialogOpen()) return;
    if (event.code === keyboardBindingCode("chip") && state.mode === "first_hole" &&
      state.hole.ballAim.active && state.hole.ballAim.source === "keyboard"
    ) { commitGolfBallAim();
      event.preventDefault();
    }
  });

  const atlasPrimeQueue = [];
  let atlasPrimeScheduled = false;
  const __nightOrderEnv = Object.defineProperties({
    courseListeningRead, listeningPoint, courseBallRollPosition, courseBallFlightPosition, firstCourseCoverContact, courseDangerAction, movementStartScale, portraitTouchControls, observeCoverMemory, knownCover, freshCloseEscape, advanceCloseEscape, recoverClosePush, closePushMotor, courseMowerStep, mowerAngleDelta, COURSE_MOWER_MOTION, freshCoverRest, advanceCoverRest, coverRestMix, captureCourseCheckpoint, restoreCourseCheckpoint, courseCheckpointSafe, freshCourseNightfall, recordNightfallCheck, courseNightfall, recordNightOrderReceipt, freshAuditResponse, advanceAuditResponse, auditResponseHush, DEAD_GREEN_BENCHES, auditBenchCollisionArt, drainCollisionObstacles, auditDrainCollisionArt, courseSoundscape, createTouchRunControl, createGamepadSession, createDOMGamepadMenu, actionBindings, keyLabel, onFootActionVerb, allowedBindingCode, campaignPreferences, preferenceWriter, readRecord, writeRecord, descriptiveMessage, levelOneMessage, ghostSchedulingPolicy, createAtmosphericAudio, createHorrorScore, createMouseLook, advanceCartTimer, courseSoundMix, COURSE_CIRCUITS, CIRCUIT_SECONDS, circuitPower, advanceCircuits, traceUnseenSeconds, createOpeningStory, OPENING_SLIDES, freshCourseArrival, advanceCourseArrival, arrivalPhoneVisible, freshFirstImpression, advanceFirstImpression, TEE_ANOMALY, zoneCueAnchor, zoneCueSound, freshZoneCueQueue, requestZoneCue, advanceZoneCue, zoneCuePriority, OLD_FINISH, freshDeadGreen, advanceDeadGreen, createCourseAnnouncement, onFootCameraMotion, createJoeVoice, createCampaignDread, clamp, lerp, smoothstep, inverseLerp, hash, wrapRadians, worldDistance, createNightFeel, createPondChorus, createNightPhoto, recordRun, SIGNAGE_ATLAS_CELL, SIGNAGE_ATLAS_CELLS, COURSE_ECHO_ART_CELLS, FOOTING_HAZARD_ART_CELLS, FOOTING_HAZARD_ART_CELL_BY_KIND, COURSE_BOUNDARY_KIT_CELLS, COURSE_BOUNDARY_PLACARD_WIDTH, COURSE_BOUNDARY_PLACARD_HEIGHT, EXPANDED_OBSTACLE_CELLS, DEAD_GREEN_SCENERY_CELLS, INTERACTABLE_PROP_CELLS, COURSE_MECHANIC_CELLS, NIGHT_ORDER_OBJECTIVE_CELLS, TURF_EVIDENCE_CELLS, COURSE_CLUTTER_CELLS, COURSE_VERGE_CELLS, obstacleFootprintAxes, obstacleNormalizedDistance, obstacleClearance, segmentObstacleIntersection, JOE_NAVIGATION_OFFSETS, JOE_NAVIGATION_REVERSE_OFFSET, pushNavigationHeap, popNavigationHeap, hudFocusSuppressesThreatCaptions, mostUrgentThreatCaption, threatCaptionTheme, DISPLAY_TEXT_REPLACEMENTS, mouseLook, touchRun, gamepadSession, gamepadDialogs, canvas, accessibleStatus, accessibleInstructions, uiSurface, mainCtx, WIDTH, HEIGHT, COURSE_MAP_X, COURSE_MAP_Y, COURSE_MAP_WIDTH, COURSE_MAP_HEIGHT, FIELD_MARKER_SAFE_GUTTER, INTERACTABLE_EDGE_CARD_WIDTH, INTERACTABLE_CENTER_PANEL_MAX_WIDTH, INTERACTABLE_HANDOFF_WIDTH, SECONDARY_HUD_RIGHT, INTERACTABLE_LEFT_SAFE_CENTER, INTERACTABLE_RIGHT_SAFE_CENTER, NAVIGATION_TARGET_SWITCH_ADVANTAGE_METERS, NAVIGATION_COLLISION_RECOVERY_HOLD_SECONDS, NAVIGATION_COLLISION_RECOVERY_REACHED_DISTANCE, NAVIGATION_COLLISION_RECOVERY_BOUNDARY_GUTTER, screenTextureBuffer, screenTextureCtx, miniMapBuffer, miniMapCtx, courseBackdropBuffer, courseBackdropCtx, TARGET_FRAME_MS, FRAME_PRESENTATION_TOLERANCE_MS, runtimePerformance, renderFrameCache, COVER_GROUND_RING_HANDOFF_SECONDS, coverGroundRingHandoff, layeredCourseEntities, ATLAS_CELL_CACHE_MAX_DIMENSION, atlasCellCache, horrorOverlayCache, CLOUD_ALPHA_MASK_SIZE, CLOUD_ALPHA_MASK_ROWS, buildScreenTexture, CUT_START, CUT_END, LINE_START, LINE_END, MENU_TIME, PLAYER_STORY, MENU_ITEMS, MENU_DESCRIPTIONS, MENU_ITEM_START_Y, PAUSE_ITEMS, PAUSE_DESCRIPTIONS, PAUSE_WORLD_VEIL_ALPHA, PORTFOLIO_PANEL, PORTFOLIO_CARD_Y, PORTFOLIO_CARD_WIDTH, PORTFOLIO_CARD_HEIGHT, PORTFOLIO_CARD_GAP, PERFORMANCE_STAMPS, SETTINGS_STORAGE_KEY, CAREER_STORAGE_KEY, RUN_RULESET, SETTINGS_ROWS, COURSE_MAP_ENABLED, KEYBOARD_BINDING_ROWS, RESERVED_BINDING_CODES, TOUCH_CONTROLS, LANDSCAPE_TOUCH_CONTROLS, assetLoading, startManagedImage, pumpAssetQueue, settleManagedImage, preparedImageSources, drawableImage, prepareManagedImage, managedImage, loadAssetPhase, assetPhaseSummary, gameplayAssetSummary, art, grassArt, nightSkyArt, moonArt, holeArt, cloudAtlasArt, distantTreeLineArt, distantClubhouseArt, farRidgeArt, distantVillasArt, estatePerimeterArt, rearServiceBoundaryArt, southServiceGateArt, signageAtlasArt, bunkerAtlasArt, joeMowerArt, joeDirectionalArt, joeStateArt, joeMowerAnimatedArt, joeMowerErraticHeadArt, shadowJoeArt, horrorFlashJoeArt, screenTearCourseArt, fieldKitArt, courseObstacleArt, expandedCourseArt, hedgeTunnelArt, maintenanceShedArt, shedDirectionalArt, SHED_DIRECTION_CELLS, hedgeHideArt, stoneCoverArt, serviceCartArt, cartDirectionalArt, deadGreenSceneryArt, foregroundFringeArt, defeatArt, shedEscapeTableauArt, drainEscapeTableauArt, joeExpressionArt, drainArt, pathLanternArt, interactablePropArt, courseMechanicsArt, nightOrderObjectiveArt, turfEvidenceArt, courseClutterArt, courseVergeArt, courseBoundaryKitArt, footingHazardArt, wetTurfArt, movingGolfBallArt, courseEchoArt, grassBuffer, grassCtx, COURSE_CAMERA, SIGHT_COVER_MIN_HEIGHT_METERS, SIGHT_COVER_FOOTPRINT_WIDTH, SIGHT_COVER_OCCLUSION_DISTANCE, freshCourseCameraMotion, freshLookBackState, effectQualityScale, recordRenderPerformance, recordPresentationPerformance, performancePercentile, recordGameplayRuntimeHealth, zonePerformanceSummary, beginGameplayPerformanceWindow, JOE_SOURCE, JOE_ANIMATION_FRAME_SIZE, JOE_ANIMATIONS, JOE_ANIMATION_FRAME_CELLS, BASE_JOE_CAPTURE_LINES, BASE_JOE_STATE_BARKS, JOE_DREAD_LINES, JOE_DIALOGUE_LIBRARY, JOE_CAPTURE_LINES, JOE_STATE_BARKS, JOE_CONTEXT_BARKS, JOE_CAPTURE_HISTORY_LIMIT, JOE_BARK_HISTORY_LIMIT, JOE_BARK_COLLISION_MIN_RESUME_SECONDS, JOE_BARK_COLLISION_SETTLE_SECONDS, JOE_BARK_COLLISION_RESUME_FADE_SECONDS, JOE_AWARD_QUEUED_BARK_CONTEXTS, JOE_STATE_BARK_COUNT, JOE_CONTEXT_BARK_COUNT, JOE_DIALOGUE_VARIANT_COUNT, CLOUD_ATLAS_CELL, CLOUD_INSTANCES, TREE_LINE_SOURCE, CLUBHOUSE_SOURCE, MOON_SOURCE, FAR_RIDGE_SOURCE, DISTANT_VILLAS_SOURCE, ESTATE_PERIMETER_SOURCE, REAR_SERVICE_BOUNDARY_SOURCE, BUNKER_ATLAS_SOURCES, SHADOW_JOE_SOURCE, JOE_EXPRESSION_CELL, DRAIN_SOURCE, SOUTH_SERVICE_GATE_SOURCE, COURSE_LENGTH, COURSE_MIN_Y, COURSE_MAX_X, PLAYER_COLLISION_RADIUS, SOUTH_SERVICE_GATE, COLLISION_CONTACT_FULL_EMPHASIS_SECONDS, COLLISION_CONTACT_SETTLE_SECONDS, COLLISION_CONTACT_STEADY_EMPHASIS, COLLISION_CONTACT_REFRESH_GRACE_SECONDS, COLLISION_CONTACT_RELEASE_ECHO_SECONDS, COLLISION_CONTACT_TRANSFER_SECONDS, BALL_MIN_RANGE, BALL_MAX_RANGE, BALL_CHARGE_SECONDS, BALL_MAX_AIM_ANGLE, BALL_RECOVERY_RADIUS, BALL_COLLISION_RADIUS, BALL_ROLL_STEP, BALL_ROLL_MAX_DISTANCE, TEE_PRACTICE_TARGET, TEE_PRACTICE_EXIT_Y, CAPTURE_REVIEW_IDS, REPEAT_CAPTURE_COACHING, OVERTIME_SCORE_MULTIPLIER, OVERTIME_JOE_SPEED_MULTIPLIER, OVERTIME_DETECTION_MULTIPLIER, CHANGE_REQUEST_BONUS, EMERGENCY_APPEAL_MIN_DISTANCE, EMERGENCY_APPEAL_MAX_DISTANCE, EMERGENCY_APPEAL_REVIEW_SECONDS, STATUS_REQUEST_WINDOW_SECONDS, STATUS_RESPONSE_SECONDS, STATUS_ACK_PING_SECONDS, STATUS_ESCALATION_PING_SECONDS, STATUS_ACK_GRID_RADIUS, STATUS_ESCALATION_SECTOR_RADIUS, CROSSWIND_WARNING_SECONDS, CROSSWIND_ACTIVE_SECONDS, CROSSWIND_ACTIVE_BRIEF_SECONDS, CROSSWIND_REWARD_HANDOFF_SECONDS, CROSSWIND_NOISE_MULTIPLIER, CROSSWIND_RUN_DISTANCE, CROSSWIND_RUN_BONUS, BUNKER_TRAP_BONUS, DELIVERY_CHAIN_WINDOW, DELIVERY_CHAIN_MAX, DELIVERY_AWARD_QUEUE_MAX, DELIVERY_AWARD_QUEUED_DURATION, SHOT_CRAFT_PRESSURE_MIN_DISTANCE, SHOT_CRAFT_PRESSURE_MAX_DISTANCE, SHOT_CRAFT_BANK_MIN_ROLL, SHOT_CRAFT_LIE_SWITCH_MIN_ROLL, SHOT_CRAFT_BOOK, SECOND_WIND_CLOSE_SECONDS, SECOND_WIND_RAZOR_SECONDS, SECOND_WIND_SPEED_MULTIPLIER, ONBOARDING_CONTROL_HINT_SECONDS, ONBOARDING_CONTROL_COLLAPSE_DISTANCE, ONBOARDING_CONTROL_COLLAPSE_DELAY, ONBOARDING_MOVEMENT_CUE_DISTANCE, MANUAL_CONTROL_HINT_SECONDS, LOOK_BACK_TURN_IN_RESPONSE, LOOK_BACK_TURN_OUT_RESPONSE, TRAIL_BREAK_MIN_CHAIN, TRAIL_BREAK_BONUS, TRAIL_COLD_SECONDS, FIELD_SIGNAL_QUIET_SECONDS, FIELD_SIGNAL_BREAKAWAY_BONUS, DELIVERY_FAMILY_CAPS, MOWED_MARK_SPACING, PLAYER_TRACK_SPACING, MAX_MOWED_MARKS, MAX_PLAYER_TRACKS, LIVING_ROADMAP_SPEED_MULTIPLIER, LIVING_ROADMAP_SECTION_METERS, JOE_CUT_CLUE_MAX_AGE, JOE_CUT_CLUE_MAX_DISTANCE, CUT_TRACE_SCAN_SECONDS, CUT_TRACE_MEMORY_SECONDS, CUT_TRACE_HANDOFF_SECONDS, MAX_LOGGED_CUT_TRACES, COUNTER_ROUTE_DISTANCE, COUNTER_ROUTE_ALIGNMENT, COUNTER_ROUTE_QUIET_SECONDS, COUNTER_ROUTE_HANDOFF_SECONDS, COUNTER_ROUTE_BONUS, BLINDSIDE_TRANSFER_DISTANCE, BLINDSIDE_TRANSFER_WINDOW, BLINDSIDE_TRANSFER_COOLDOWN, BLINDSIDE_TRANSFER_MIN_JOE_DISTANCE, BLINDSIDE_TRANSFER_MAX_JOE_DISTANCE, BLINDSIDE_TRANSFER_BONUS, NERVE_HOLD_SECONDS, NERVE_HOLD_GRACE_SECONDS, NERVE_HOLD_MIN_JOE_DISTANCE, NERVE_HOLD_MAX_JOE_DISTANCE, NERVE_HOLD_COOLDOWN, NERVE_HOLD_BONUS, NERVE_EXIT_WINDOW_SECONDS, NERVE_EXIT_HANDOFF_SECONDS, LISTENING_SEARCH_READ_MAX_DISTANCE, CADENCE_READ_SECONDS, CADENCE_READ_MIN_JOE_DISTANCE, CADENCE_READ_MAX_JOE_DISTANCE, CADENCE_FORECAST_SECONDS, CADENCE_FORECAST_HANDOFF_SECONDS, CADENCE_READ_COOLDOWN, CADENCE_READ_BONUS, TENSION_DIRECTOR_GRACE_SECONDS, TENSION_DIRECTOR_MIN_JOE_DISTANCE, TENSION_DIRECTOR_WARNING_SECONDS, TENSION_DIRECTOR_RELIEF_SECONDS, TENSION_DIRECTOR_MAX_INTERCEPTS, TENSION_OMEN_SECONDS, SILENT_STALK_WARNING_SECONDS, SILENT_STALK_MIN_SECONDS, SILENT_STALK_MAX_SECONDS, SILENT_STALK_COOLDOWN_SECONDS, REAR_SIGHTING_COOLDOWN_SECONDS, COVER_AUDIT_WARNING_SECONDS, COVER_AUDIT_SEARCH_SECONDS, COVER_AUDIT_ENTRENCHED_SECONDS, COVER_AUDIT_REPEAT_VISITS, COVER_AUDIT_MAX_PER_RUN, COVER_AUDIT_COOLDOWN_SECONDS, PREDATOR_TACTIC_COOLDOWN_SECONDS, PREDATOR_TACTIC_MIN_DISTANCE, PREDATOR_TACTIC_MAX_DISTANCE, COVER_SHRED_ESCAPE_MAX_DISTANCE, COVER_SHRED_ESCAPE_SAMPLE_STEP, COVER_SHRED_ESCAPE_RETRY_SECONDS, COVER_SHRED_ESCAPE_PLAYER_SPEED, COVER_SHRED_ESCAPE_REACTION_SECONDS, COVER_SHRED_ESCAPE_SAFETY_DISTANCE, COVER_SHRED_TELEGRAPH_SECONDS, COVER_SHRED_TELEGRAPH_SPEED, COVER_SHRED_COMMIT_SPEED, COMPOSURE_LOW_THRESHOLD, HORROR_DIRECTOR_GRACE_SECONDS, HORROR_DIRECTOR_MIN_EVENT_SECONDS, MAX_MOWER_WORLD_PARTICLES, MAX_PLAYER_GROUND_RESPONSES, MAX_WORLD_EFFECTS, MAX_SCREEN_PARTICLES, COURSE_ECHO_SAMPLE_SECONDS, MAX_COURSE_ECHO_SAMPLES, COURSE_ECHO_NEAR_TIE_SECONDS, COURSE_ECHO_FINAL_SPRINT_SECONDS, COURSE_ECHO_FINAL_SPRINT_PACE_SECONDS, COURSE_ECHO_FINISH_CARD_SECONDS, SPRINKLER_SOAK_SECONDS, WET_MOWER_SPEED_MULTIPLIER, SAND_PLAYER_SPEED_MULTIPLIER, SAND_MOWER_SPEED_MULTIPLIER, VERTICAL_PASS_MIN_LEAD, VERTICAL_PASS_MAX_LEAD, VERTICAL_PASS_MAX_DISTANCE, KEY_POINT, SPRINKLER_POINT, SHED_EXIT, DRAIN_EXIT, INTERACTION_REJECTION_RETREAT_MULTIPLIER, SHED_FILING_TERMINAL, NIGHT_ORDER_ACTIONS, DRAIN_RELEASE_CONTROL, SPRINT_REVIEW_RADIUS, SPRINT_REVIEW_FILING_REDUCTION, QUIET_LOG_DURATION, STATION_WORK_BEATS, STATION_WORK, REVIEW_LIGHTS_OUT_DURATION, ESCAPE_FILING_DURATION, ESCAPE_SEAL_DURATION, SPRINKLER_SOAK_ZONES, WET_TURF_ART_CELLS, MOVING_GOLF_BALL_ART_CELLS, BUNKER_SAND_ZONES, FOOTING_HAZARD_ZONES, FOOTING_PLAQUE_PRESSURE_APPROACH_DISTANCE, FOOTING_PLAQUE_PRESSURE_CLOSE_DISTANCE, FOOTING_PLAQUE_PRESSURE_CRITICAL_DISTANCE, MOVEMENT_FEEDBACK_AFTERGLOW_DURATION, FOOTING_FEEDBACK_AFTERGLOW_DURATION, COURSE_ZONES, fieldSignalBreakawayMissFocusDefers, fieldSignalBreakawayMissDeferredBy, fieldSignalBreakawayMissCanPresent, fieldSignalBreakawayRewardDeferredBy, fieldSignalBreakawayRewardPresentation, fieldSignalBreakawayRailPresentation, fieldSignalBreakawayRewardCanPresent, activeFieldSignalBreakawayRewardPresentation, holeMessageForPresentation, rawHoleMessageForPresentation, fieldInteractionPromptOwnsBottomRail, activeInteractionRejection, interactionRejectionOwnsBottomRail, ZONE_SET_PIECES, REACTIVE_SCORE_ZONES, COURSE_OBSTACLE_CELLS, PATH_LANTERN_CELLS, COURSE_CLUTTER, NOISE_HAZARD_TYPES, COURSE_NOISE_HAZARDS, COURSE_VERGE, DEAD_GREEN_SCENERY, COURSE_OBSTACLES, SHED_APPROACH_ROUTE, COURSE_OBSTACLE_INDEX, COURSE_FLOODLIGHTS, PRIMARY_FLOODLIGHT, JOE_NAVIGATION_CLEARANCE, JOE_NAVIGATION_GRID, JOE_NAVIGATION_REPATH_SECONDS, JOE_NAVIGATION_FAILURE_REPATH_SECONDS, JOE_PATROL_ROUTE, RUN_VARIANTS, freshNoiseHazardState, freshStatusRequest, runVariantForRound, activeRunVariant, activeKeyPoint, activeSprinklerPoint, nightOrderActionCompleted, completedNightOrderActionCount, nightOrderActionsComplete, nextNightOrderAction, activeNightOrderHandoff, activeFieldActionSignal, activeStatusRequestSignal, distractionSearchContext, fieldBreakawayRouteLabels, activeFieldActionBreakaway, fieldBreakawayHoldPanelPresentation, fieldBreakawayHoldOwnsBottomRail, fieldBreakawayMapHoldPresentation, fieldBreakawayMapRefreshKey, updateFieldSignalBreakaway, fieldSignalBreakawayMissPresentation, fieldSignalResolutionNavigationHandoff, applyFieldSignalResolutionNavigationHandoff, resolveFieldSignalBreakaway, activeFieldActionSearch, activeJoeSearchContext, activeStatusRequestSearch, statusRequestSpatialPresentation, activeStatusRequestSpatialConsequence, statusRequestRearEdgeCuePresentation, interactionVisible, nearbyNightOrderAction, interactionPromptResult, nearbySprintReview, sprintReviewCommitment, golfBallInventoryLabel, fieldActionCommitmentPreview, fieldActionCommitmentRiskPresentation, freshFieldCommitmentPressure, fieldCommitmentPressureTransition, updateFieldCommitmentPressure, activeFieldActionCommitmentRisk, courseInteractionPromptPresentation, activeInteractionPromptOwner, interactionPromptRelationship, readyInteractionFocusPresentation, footingHazardAdvisoryFocusPresentation, changeRequestEnabled, activeChangeRequest, activeSprintReviews, sprintReviewCleared, golfBallCapacity, golfBallDangerState, nearestRecoverableBall, freshBallAimState, freshPracticeDrill, freshLivingRoadmap, freshNavigationGuide, freshTensionDirector, freshVerticalPassPressure, freshShelterMemory, freshMowerAcoustics, freshHorrorDirector, freshPredatorTactics, freshZoneSetPieceState, freshComposureState, freshCrosswind, freshNerveHold, freshCadenceRead, defaultKeyboardBindings, validKeyboardBindings, pressureDifficulty, readSavedPreferences, validCourseEchoPath, validCareerRecord, emptyPerformanceStamps, validPerformanceStamps, validShotCraftBook, readSavedCareer, savedPreferences, writePreferenceChanges, savedCareer, nightFeel, nightDread, pondChorus, nightPhoto, state, outputSamples, audioLevels, openingStory, savePreferences, saveCareer, bestCareerRecord, overtimeUnlocked, portfolioUnlocked, shotCraftDefinition, shotCraftDiscovered, shotCraftBookComplete, performanceStampsFor, totalPerformanceStamps, dossierPerfected, masterProductOwnerUnlocked, awardPerformanceStamps, portfolioVariant, selectedMenuVariant, selectPortfolioVariant, toggleOvertimeAudit, gradeForScore, gradeColor, formatRunTime, compatibleCourseEchoRecord, courseEchoSampleAt, currentCourseEcho, courseEchoPaceLabel, courseEchoComparisonState, inputCopy, clockedOutReturnPrompt, keyboardBindingCode, confirmKey, keyboardCodeLabel, keyboardBindingLabel, falseRetreatSnapbackActionCopy, coverShredDirectionBindingId, crouchActionCopy, coverShredEscapeActionCopy, keyboardBindingDown, keyboardActionForCode, keyboardMovementCopy, bindingCodeAllowed, rebindKeyboardAction, resetKeyboardBindings, openKeyboardBindings, returnToMixSettings, mowerWakeStampCache, mowerWakeStamp, windowEnvelope, getCoverRect, drawImageCover, cachedHorrorOverlay, drawParallaxAsset, cachedAtlasCell, drawCachedAtlasCell, cloudAlphaAt, cloudLayerPlacement, moonLayerPlacement, cloudMoonlightState, courseMoonlightState, drawIndependentClouds, drawMoonLayer, drawCloudMoonlightGrade, drawAtmosphericFogBand, drawEstatePerimeterLayer, drawRearServiceBoundaryLayer, drawNearCanopyShoulders, renderCourseBackdrop, drawCourseBackdrop, traceCutPath, drawMotes, drawScreenTexture, openingBase, grassBase, drawOpeningArt, drawGrassCurtain, drawCutBlade, drawGate, drawSubtitleCard, drawIntro, bestRecordForVariant, drawPortfolioBoard, drawFirstRoundInvitation, compactMenuButton, drawCompactMenu, clubhouseControls, drawResponsiveClubhouse, menuBackdrop, menuAssetsKey, menuRenderKey, drawMenu, settingsFieldPage, nextSettingsFieldPage, SETTINGS_CATEGORIES, settingsCategory, settingsVisibleIndices, selectSettingsCategory, resetSettingsCategory, settingsRowGeometry, settingsSliderGeometry, settingDisplayValue, pursuitIntensityHelpPresentation, drawSettingsToggle, bindingRowGeometry, drawCompactBindings, drawKeyboardBindings, drawCompactSettings, handleCompactSettingsPointer, courseSettingsControls, drawSettings, shouldPrepareExit, currentHoleObjective, exitRouteHudSummary, objectiveActionRangePresentation, objectiveActionTargetDetails, immediateRouteActionPresentation, objectiveActionHudSummary, pauseButtonGeometry, drawCompactPause, drawPause, drawCheckbox, drawFieldIcon, resetFirstHole, playerIsMoving, filingEntryInputHeld, movementInput, crouchHeld, sprintHeld, focusHeld, lookBackHeld, lookBackState, cameraYaw, turnCamera, cameraRelativePoint, cameraRelativeMovement, clearanceInstruction, requestMouseLook, updateLookBack, lookBackView, clearTouchInputs, courseZoneAt, playerInRough, addTurfMark, pointInsideMowedMark, turfStateAt, joeCutFreshness, updateCutTrace, worldToScreen, obstacleAtPosition, shedApproachReadabilityState, projectedGroundRadius, projectedObstacleFootprint, collisionEscapeDirection, visibleObstacleState, customGameObjectArtAudit, interactableWorldState, visibleDeadGreenSceneryState, updateCollisionContactPresentationState, exitContactOffersFiling, movePlayerBy, setHoleMessage, interactionRejectionTarget, clearInteractionRejection, releaseInteractionRejectionOnRetreat, presentInteractionRejection, completeFieldInteraction, directionFromPlayer, terrainCoachingAvailable, updateTerrainCoaching, nearbyNoiseHazardAdvice, footingHazardThreatCaptionSpec, footingHazardEntrySignalState, captionSourceInView, CAPTIONS_KEPT_IN_VIEW, pushThreatCaption, refreshThreatCaptionBearings, updateThreatCaptions, openingBriefingOwnsSignalLane, openingMovementCueActive, compactCourseViewport, openingMovementInstructionOwner, onboardingMovementMessageActive, openingMovementMessageDeferredByPanel, firstPersonHudExpanded, activeHudPresentationFocus, joeStateBannerVisible, coverShredDirectionAndActionOwnSignal, falseRetreatDirectionAndCautionOwnSignal, falseRetreatSnapbackActive, falseRetreatSnapbackAttentionState, coverShredCommitAttentionState, coverShredCommitActive, activePredatorTacticAttentionState, footingRecoveryBannerActive, stateBannerMatchingThreatCaption, stateBannerThreatCaption, threatCaptionPresentation, quietWindowWarningActive, convergedThreatCaptions, tensionDirectorCaptionConvergenceState, visibleThreatCaptions, drawThreatCaptions, drawJoeBark, joeBarkSubtitlePresentation, addWorldEffect, addMowerWorldParticle, updateJoeMowerEffects, addStepParticles, addPlayerGroundResponse, addBallImpactParticles, updateCourseEffects, currentJoeBarkContext, joeVoice, triggerJoeBark, selectJoeCaptureDialogue, announceJoeState, escapeRoutePoint, escapeRouteLabel, playEscapeFilingCue, beginEscapeFiling, beginEscapeSeal, cancelEscapeFiling, updateEscapeFiling, completeHole, emergencyAppealState, emergencyAppealOwnsSignalLane, golfAimOwnsSignalLane, practiceCorrectionOwnsSignalLane, activeDistractionOwnsSignalLane, cadenceForecastHandoffOwnsSignalLane, counterRouteHandoffOwnsSignalLane, crosswindOwnsSignalLane, nerveHoldOwnsSignalLane, cutTraceScanOwnsSignalLane, cutTraceMemoryHandoffOwnsSignalLane, cutTraceOwnsSignalLane, listeningSearchReadOwnsSignalLane, deliveryAwardDeferredByCriticalFocus, joeDialogueOwnsSignalLane, collisionContactOwnsDialogueLane, joeBarkCollisionDeferralActive, joeBarkVisible, activateEmergencyAppeal, updateEmergencyAppealWindow, statusRequestCanIssue, issueStatusRequest, beginStatusResponse, statusRequestLocation, resolveStatusAcknowledged, resolveStatusEscalated, supersedeStatusRequest, updateStatusRequest, collectChangeRequest, clearSprintReview, joeBacklogCourse, ensureJoeBrain, completeNightOrderAction, interactWithCourse, worldMarkerPlacement, worldInteractablePresentation, worldMarkerLabelPresentation, immediateNavigationMarkerOwner, immediateRouteMarkerHierarchyPresentation, worldMarkerGuidancePresentation, interactionApproachReadiness, worldMarkerReachPresentation, worldMarkerPanelPresentation, drawWorldMarker, drawFieldBreakawayHoldPanel, drawInteractionGroundRing, changeRequestHudStatus, courseAttentionPresentation, compactMapRoutePresentation, gameplayReadability, wrapReadableText, drawReadableRail, escapeReadiness, showTacticalPayoff, tacticalPayoffVisible, DREAD, freshDread, nightOrderDread, joeWhisper, maybeSnagStation, sendJoeAhead, lyingInWaitPost, mowerStallGain, updateNightOrderDread, maybeStageRearGlimpse, interactActionHeld, updateQuietLog, updateTacticalPayoff, escapeFilingPreview, CALIBRATION_OBSTACLES, CALIBRATION_MARKER, freshRebuildState, ensureRebuildGround, drawSolidCover, rebuildChoicePresentation, commitRebuildChoice, drawRebuiltHud, startRebuildLab, updateCalibration, drawCalibration, freshEngagementState, maintenanceTimers, nearbyMaintenanceTimer, courseToolPresentation, nearbyCourseCircuit, tripCourseCircuit, windMaintenanceTimer, queueObjectiveAftermath, playEncounterMechanism, updateExperienceEncounters, exitPlanChoices, shotDecisionHint, runStyleSummary, updateCloseEscape, recordEngagement, fieldBreakawayTarget, rangeLightingHint, updateEngagement, updateDeadGreen, updateFirstImpression, FIELD_NOTES, readFieldJournal, nearbyFieldNote, collectFieldNote, drawFieldLandmark, frameElements, frameElement, studyDialogOpen, defeatCutsceneActive, victoryCutsceneActive, resultCutsceneActive, stationPlan, survivalThreatRead, dangerDirectionCaption, coverReadability, experienceCoaching, routeThreadVisible, applyComfortPreset, replayPracticalLessons, syncLessonInputDevice, practicalLessonPresentation, updateExperienceEvidence, spatialViewEnabled, spatialCourseReady, spatialPreferences, tiltCamera, spatialWalker, spatialPursuer, spatialCameraWobble, spatialCourseData, spatialMotionScale, spatialBallPosition, listeningPresentation, drawQualityHud, spatialEffectsFrame, COURSE_CAPTURE_HIT, COURSE_CAMERA_BEATS, VICTORY_SEAL_SHARE, courseCameraView, armCourseCameraBeat, evaluateExitCraneView, courseSealCameraView, courseCameraBeatView, drawCanvasExitCinema, drawResultCameraBeat, playNightPolishEvents, drawSpatialFirstHole, normalizeDisplayText, displayTextJsonReplacer, spatialDisplayUnits, drawText, fittedTextSize, strokeRect, polygon, accessibleGameStatusText, syncAccessibleGameStatus, render, update, startIntro, enterMenu, enterPause, resumeFirstHole, activatePause, returnFromSettings, beginFirstHoleFromMenu, startOpeningStory, enterFirstHoleGuide, menuContinuation, activateMenu, playPracticeBellCue, canvasPoint, menuIndexAt, portfolioIndexAt, pauseIndexAt, settingsIndexAt, bindingIndexAt, pointInTouchCircle, touchControlAt, updateTouchMovement, handleTouchPointerDown, handleTouchPointerMove, releaseTouchPointer, handlePointerDown, handlePointerMove, toggleFullscreen, applySliderSetting, toggleSetting, playMixPreview, dismissHoleTutorial, restoreRankedCareer, updateRehearsalCheckpoint, startEncounterRehearsal, retryFirstHole, startNextNightOrder, selectResultAction, activateResultAction, selectSettings, selectBinding, adjustSelectedSetting, handleGamepadConfirm, handleGamepadBack, pollGamepad, frame, primeHorrorOverlay, atlasPrimeQueue, scheduleNextAtlasPrime, scheduleAtlasCachePriming,
  }, {
    lastAccessibleStatus: { enumerable: true, get: () => lastAccessibleStatus, set: (val) => { lastAccessibleStatus = val; } },
    ctx: { enumerable: true, get: () => ctx, set: (val) => { ctx = val; } },
    miniMapRenderedAt: { enumerable: true, get: () => miniMapRenderedAt, set: (val) => { miniMapRenderedAt = val; } },
    miniMapCriticalStateKey: { enumerable: true, get: () => miniMapCriticalStateKey, set: (val) => { miniMapCriticalStateKey = val; } },
    courseBackdropRenderedAt: { enumerable: true, get: () => courseBackdropRenderedAt, set: (val) => { courseBackdropRenderedAt = val; } },
    layeredCourseEntityCount: { enumerable: true, get: () => layeredCourseEntityCount, set: (val) => { layeredCourseEntityCount = val; } },
    touchViewportKey: { enumerable: true, get: () => touchViewportKey, set: (val) => { touchViewportKey = val; } },
    touchScreenKey: { enumerable: true, get: () => touchScreenKey, set: (val) => { touchScreenKey = val; } },
    preferencesStorageAvailable: { enumerable: true, get: () => preferencesStorageAvailable, set: (val) => { preferencesStorageAvailable = val; } },
    careerStorageAvailable: { enumerable: true, get: () => careerStorageAvailable, set: (val) => { careerStorageAvailable = val; } },
    bitmapDecoder: { enumerable: true, get: () => bitmapDecoder, set: (val) => { bitmapDecoder = val; } },
    lastFrame: { enumerable: true, get: () => lastFrame, set: (val) => { lastFrame = val; } },
    lastPresentedFrame: { enumerable: true, get: () => lastPresentedFrame, set: (val) => { lastPresentedFrame = val; } },
    audioContext: { enumerable: true, get: () => audioContext, set: (val) => { audioContext = val; } },
    courseAnnouncement: { enumerable: true, get: () => courseAnnouncement, set: (val) => { courseAnnouncement = val; } },
    masterGain: { enumerable: true, get: () => masterGain, set: (val) => { masterGain = val; } },
    outputAnalyser: { enumerable: true, get: () => outputAnalyser, set: (val) => { outputAnalyser = val; } },
    ambienceBusGain: { enumerable: true, get: () => ambienceBusGain, set: (val) => { ambienceBusGain = val; } },
    mowerBusGain: { enumerable: true, get: () => mowerBusGain, set: (val) => { mowerBusGain = val; } },
    effectsBusGain: { enumerable: true, get: () => effectsBusGain, set: (val) => { effectsBusGain = val; } },
    dangerBusGain: { enumerable: true, get: () => dangerBusGain, set: (val) => { dangerBusGain = val; } },
    musicBusGain: { enumerable: true, get: () => musicBusGain, set: (val) => { musicBusGain = val; } },
    horrorScore: { enumerable: true, get: () => horrorScore, set: (val) => { horrorScore = val; } },
    motorGain: { enumerable: true, get: () => motorGain, set: (val) => { motorGain = val; } },
    motorOscillator: { enumerable: true, get: () => motorOscillator, set: (val) => { motorOscillator = val; } },
    cutterOscillator: { enumerable: true, get: () => cutterOscillator, set: (val) => { cutterOscillator = val; } },
    noiseSource: { enumerable: true, get: () => noiseSource, set: (val) => { noiseSource = val; } },
    noiseGain: { enumerable: true, get: () => noiseGain, set: (val) => { noiseGain = val; } },
    motorPanNode: { enumerable: true, get: () => motorPanNode, set: (val) => { motorPanNode = val; } },
    motorOcclusionFilter: { enumerable: true, get: () => motorOcclusionFilter, set: (val) => { motorOcclusionFilter = val; } },
    motorReflectionDelay: { enumerable: true, get: () => motorReflectionDelay, set: (val) => { motorReflectionDelay = val; } },
    motorReflectionGain: { enumerable: true, get: () => motorReflectionGain, set: (val) => { motorReflectionGain = val; } },
    ambienceSource: { enumerable: true, get: () => ambienceSource, set: (val) => { ambienceSource = val; } },
    ambienceGain: { enumerable: true, get: () => ambienceGain, set: (val) => { ambienceGain = val; } },
    ambienceFilter: { enumerable: true, get: () => ambienceFilter, set: (val) => { ambienceFilter = val; } },
    ambienceDrone: { enumerable: true, get: () => ambienceDrone, set: (val) => { ambienceDrone = val; } },
    ambienceDroneGain: { enumerable: true, get: () => ambienceDroneGain, set: (val) => { ambienceDroneGain = val; } },
    scoreGain: { enumerable: true, get: () => scoreGain, set: (val) => { scoreGain = val; } },
    scoreFilter: { enumerable: true, get: () => scoreFilter, set: (val) => { scoreFilter = val; } },
    scoreRootOscillator: { enumerable: true, get: () => scoreRootOscillator, set: (val) => { scoreRootOscillator = val; } },
    scoreFifthOscillator: { enumerable: true, get: () => scoreFifthOscillator, set: (val) => { scoreFifthOscillator = val; } },
    scoreTensionOscillator: { enumerable: true, get: () => scoreTensionOscillator, set: (val) => { scoreTensionOscillator = val; } },
    scoreRootGain: { enumerable: true, get: () => scoreRootGain, set: (val) => { scoreRootGain = val; } },
    scoreFifthGain: { enumerable: true, get: () => scoreFifthGain, set: (val) => { scoreFifthGain = val; } },
    scoreTensionGain: { enumerable: true, get: () => scoreTensionGain, set: (val) => { scoreTensionGain = val; } },
    sharedNoiseBuffer: { enumerable: true, get: () => sharedNoiseBuffer, set: (val) => { sharedNoiseBuffer = val; } },
    atmosphericAudio: { enumerable: true, get: () => atmosphericAudio, set: (val) => { atmosphericAudio = val; } },
    atmosphericAudioHole: { enumerable: true, get: () => atmosphericAudioHole, set: (val) => { atmosphericAudioHole = val; } },
    atmosphericMusicHush: { enumerable: true, get: () => atmosphericMusicHush, set: (val) => { atmosphericMusicHush = val; } },
    openingStorySlide: { enumerable: true, get: () => openingStorySlide, set: (val) => { openingStorySlide = val; } },
    openingBaseSource: { enumerable: true, get: () => openingBaseSource, set: (val) => { openingBaseSource = val; } },
    grassBaseSource: { enumerable: true, get: () => grassBaseSource, set: (val) => { grassBaseSource = val; } },
    menuBackdropKey: { enumerable: true, get: () => menuBackdropKey, set: (val) => { menuBackdropKey = val; } },
    lastMenuRenderKey: { enumerable: true, get: () => lastMenuRenderKey, set: (val) => { lastMenuRenderKey = val; } },
    lastBriefingRenderKey: { enumerable: true, get: () => lastBriefingRenderKey, set: (val) => { lastBriefingRenderKey = val; } },
    joeVoiceInstance: { enumerable: true, get: () => joeVoiceInstance, set: (val) => { joeVoiceInstance = val; } },
    rebuildGroundReady: { enumerable: true, get: () => rebuildGroundReady, set: (val) => { rebuildGroundReady = val; } },
    maintenanceTimerCache: { enumerable: true, get: () => maintenanceTimerCache, set: (val) => { maintenanceTimerCache = val; } },
    fieldJournalCache: { enumerable: true, get: () => fieldJournalCache, set: (val) => { fieldJournalCache = val; } },
    courseCameraBeat: { enumerable: true, get: () => courseCameraBeat, set: (val) => { courseCameraBeat = val; } },
    spatialDataCache: { enumerable: true, get: () => spatialDataCache, set: (val) => { spatialDataCache = val; } },
    atlasPrimeScheduled: { enumerable: true, get: () => atlasPrimeScheduled, set: (val) => { atlasPrimeScheduled = val; } },
  });
  const __careerScoringMod = createNightOrderCareerScoring(__nightOrderEnv); Object.assign(__nightOrderEnv, __careerScoringMod); ({ courseEchoComparisonSummary, courseEchoResultAdjudication, courseEchoResultTimeCopy, drawCourseEchoComparison, addCourseEchoSample, careerRecordSummary, riskPremiumForDistance, riskTierForDistance, bankRiskPremium, deliveryMultiplier, awardDeliveryBeat, shotCraftCandidate, shotCraftForRoll, shotCraftAimPreview, refreshShotCraftAimPreview, awardShotCraft, cleanBreakRunLedger, cleanBreakDefeatPresentation, cleanBreakHudPresentation, calculateRunResult, projectionGradeRank, projectionChangeReason, syncLiveProjection, updateLiveProjection, recordRoundStart, snapshotJoeContact, createCaptureReview, recordCapture, recordVictory } = __careerScoringMod);
  const __stealthTacticsMod = createNightOrderStealthTactics(__nightOrderEnv); Object.assign(__nightOrderEnv, __stealthTacticsMod); ({ blindsideShelterState, joeBlindsideAlignment, blindsideWindowEligible, blindsideCoverLanding, blindsideDestinationOptions, updateBlindsideTransfer, nerveHoldEligibility, updateNerveHold, cadenceReadEligibility, cadenceForecastPath, updateCadenceRead, wetStateAt, sandStateAt, footingHazardStateAt, footingHazardRouteSuppressedAfterClear, footingHazardBypassGuidance, footingNavigationOverrideFromGuidance, activeFootingNavigationOverride, footingHazardGuidanceForText, footingHazardPlaqueProjection, footingHazardPlaqueThreatState, footingHazardEntryFeedbackActive, footingHazardSignalOwner, footingHazardPlaqueDeferralOwner, updateTurfMarks, recordPlayerTrack, recordJoeCut, livingRoadmapSpeedMultiplier, updateLivingRoadmapPlayerState, trailEvidenceNearJoe, resolveTrailChain, nearestObstacleClearance, floodlightPower, floodlightPowerAt, getPlayerEnvironmentState, lineBlockerBetween, acousticBlockersBetween, acousticMaterialForObstacle, updateMowerAcoustics, courseCameraMotion, updateCourseCameraMotion, applyCourseCameraTransform, screenSpaceBob, courseCameraFrameTransform, transformCourseScreenPoint, courseViewportShiftX, strideRadiansPerMeter, courseLocomotionState, forwardMotionStreakCount, drawLateralCameraFeedback, drawForwardMotionFeedback, drawSecondWindFeedback, blindsideLaneState, blindsideLaneDirection, drawBlindsideEdgeCue, drawBlindsideTransferPath, drawBlindsideTransferFeedback } = __stealthTacticsMod);
  const __golfBallTacticsMod = createNightOrderGolfBallTactics(__nightOrderEnv); Object.assign(__nightOrderEnv, __golfBallTacticsMod); ({ practiceDrillActive, practiceShotLocked, practiceMissCorrection, completePracticeDrill, updatePracticeDrill, golfBallInMotion, golfBallTerrainAt, golfBallTravelDirection, golfBallImpactPlan, golfBallRollPlan, golfBallShotPlan, golfBallAimTarget, beginGolfBallAim, cancelGolfBallAim, commitGolfBallAim, beginGolfBallLanding, checkRollingBallNoise, noiseHazardState, noiseHazardAtPoint, nearestNoiseHazard, nearbyNoiseHazardsForText, worldNoiseReception, movementSoundReception, noiseHazardReception, respondToBallImpact, triggerNoiseHazard, updateNoiseHazards, landGolfBall, recoverGolfBall, updateGolfBallTactics, coverShredSegmentClear, coverShredStepDirection, coverShredEscapePlan, coverShredEscapePlanTextState } = __golfBallTacticsMod);
  const __joeDirectorMod = createNightOrderJoeDirector(__nightOrderEnv); Object.assign(__nightOrderEnv, __joeDirectorMod); ({ predatorTacticEvidence, predatorTacticCue, finishPredatorTactic, startPredatorTactic, updatePredatorTactics, applyPredatorTacticMovement, updateVerticalPassPressure, verticalPassCreepActive, updateJoeBacklogObservations, updateJoe, joeObstacleOnSegment, joeObstacleClearanceAt, joeNavigationPointClear, JOE_NAVIGATION_X_COUNT, JOE_NAVIGATION_Y_COUNT, JOE_NAVIGATION_CELL_COUNT, joeNavigationCellState, joeNavigationEdgeState, joeNavigationCellId, joeNavigationCellPoint, joeNavigationCellClear, joeNavigationEdgeClear, planJoeRoute, activePlayerGuidanceTarget, objectiveApproachCandidates, planObjectiveApproach, guidanceDirection, effectiveGuidanceDirection, collisionRecoveryWaypoint, rearNavigationCueState, rearNavigationCueVisible, updatePlayerNavigationGuide, joeVisibleInCourseView, tensionDirectorInterceptPoint, cancelTensionIntercept, stageTensionIntercept, executeTensionIntercept, setTensionPhase, suspenseProtected, reserveSuspenseAccent, ghostOwnsSuspenseBeat, canScheduleSuspenseAccent, updateEncounterRecovery, tensionOmenType, stageEnvironmentalOmen, stageSilentStalk, restartSilentStalk, updateTensionBeatState, maybeStageRearSighting, playAmbientTensionBeat, playerShelterIdentity, cancelCoverAudit, stageCoverAudit, executeCoverAudit, updateShelterMemory, updateTensionDirector, playHorrorCue, triggerHorrorEvent, triggerHorrorVisualFlash, updateHorrorDirector, enterCourseZone, triggerZoneSetPiece, zoneSetPiecePriority, playZoneSetPiece, updateZoneSetPiece, composureStateLabel, updateComposure, crosswindDirectionLabel, crosswindStrength, crosswindMasksFootsteps, crosswindCanStart, startCrosswindWarning, beginCrosswindCover, completeCrosswindRun, finishCrosswindCover, updateCrosswind, joePursuitIntensityMultiplier, joeCoursePressureMultiplier, moveJoeToward } = __joeDirectorMod);
  const __canvasWorldMod = createNightOrderCanvasWorld(__nightOrderEnv); Object.assign(__nightOrderEnv, __canvasWorldMod); ({ drawPracticeBell, drawCourseMechanicFixture, drawNightOrderAction, drawWorldInteractable, drawCourseCollisionFootprints, nearbyBlockerCalloutCandidates, interactableContextOwnerState, worldContextCueState, blockerCalloutPresentation, drawNearbyBlockerCallouts, activeCollisionObstacle, collisionContactPresentation, collisionContactFeedbackPresentation, collisionContactActivelyRefreshed, collisionReleaseEchoActive, collisionStateBannerRelationship, pendingCollisionDialogueHandoff, collisionContextCueDeferralOwner, collisionContactTransferPresentation, drawCollisionContactTransferAfterimage, drawCollisionContactOverlay, navigationRibbonSamples, navigationRibbonEntries, visibleNavigationRibbonEntries, visibleNavigationRibbonSegments, navigationRibbonPresentation, navigationRibbonCaptionPresentation, navigationRibbonCaptionPlacement, forwardImmediateRouteCameraPresentation, rearImmediateRouteHandoffPresentation, collisionRecoveryWorldRoutePresentation, drawWorldNavigationRibbon, drawCollisionRecoveryWorldRoute, footingHazardRouteWorldSamples, clipFootingRouteSegment, footingHazardRoutePresentation, drawFootingHazardBypassRoute, drawRearNavigationCue, drawPathLantern, courseBoundaryPresentation, courseBoundaryPlacardPlacement, drawCourseBoundaryVerge, drawCourseBoundaryRopes, drawCourseWayfindingStakes, visiblePathLanternCount, drawPerspectiveCourse, drawDeadGreenGround, drawFootingHazards, drawFootingHazardApproachCue, drawBunkerSand, drawWetTurf, drawPlayerGroundResponses, drawCourseEchoTrail, drawTurfMarks, drawRecoverableGolfBalls, drawChangeRequest, drawAppealDocument, dedicatedObstacleImage, courseObstacleCell, courseObstacleVisualMetrics, coverGroundCueTarget, coverGroundCuePresentation, drawGroundSocket, coverGroundRingHandoffPresentation, coverGroundLabelPresentation, drawHedgePlane, drawOrientedHedgeArch, drawCourseObstacle, drawMaintenanceShed, drawSouthServiceGate, drawDeadGreenScenery, drawDrainExit, drawSprintReviewGate, drawCourseClutter, drawNoiseHazard, drawCourseVerge, decorativeClutterInApproach, queueLayeredCourseEntity, drawLayeredCourseEntities, getOpeningForegroundTransform, drawForegroundFringe, joeAnimationState, drawZoneSetPieceWorld, drawComposureFeedback, drawJoeThreatBeam, drawJoeMowerClippings, drawJoeFogWake, drawJoeLongShadow, drawJoeRouteWake, directionalViewIndex, cartDirectionalCell, joeDirectionalCell, joeDirectionalPresentation, drawJoeWheelMotion, stableJoeViewIndex, joeFacingSeesPoint, drawJoeOnCourse, joeWorldLabelState, drawJoeWorldLabel, playerFieldPositionLabel, drawFieldBearingPanel } = __canvasWorldMod);
  const __minimapMod = createNightOrderMinimap(__nightOrderEnv); Object.assign(__nightOrderEnv, __minimapMod); ({ mapFootprint, buildCoursePlan, renderCourseMiniMap, toggleCourseMap, focusedMapButtonGeometry, drawCourseMiniMap } = __minimapMod);
  const __canvasEffectsMod = createNightOrderCanvasEffects(__nightOrderEnv); Object.assign(__nightOrderEnv, __canvasEffectsMod); ({ movementFeedbackState, movementFeedbackAfterglowDuration, drawMovementFeedback, drawMowerWorldParticles, drawStatusRequestSpatialFootprint, drawStatusRequestRearEdgeCue, drawWorldEffects, movingGolfBallVariantForSurface, drawMovingGolfBallSprite, drawGolfBallTactics, drawPursuitEffects, drawTensionOmen, drawSuspenseEffects, drawNearMowerDebris, drawConcealmentEffects, drawJoeStateBanner, tutorialBriefingViewportPresentation, drawCompactTutorialBriefing, drawTutorialBriefing, drawKeyCap, listeningSearchRead, drawListeningFocus, drawCadenceForecast, drawCadenceForecastCompass, drawCutTraceMemory, drawCutTraceFeedback, contactBreakFeedbackVisible, drawContactBreakFeedback, drawAppealReviewFeedback, drawStatusRequestFeedback, riskPremiumAwardPresentation, drawRiskPremiumAward, drawDeliveryAward, drawTouchButton, drawTouchControls, drawRearSighting, drawLookBackFeedback } = __canvasEffectsMod);
  const __canvasAtmosphereMod = createNightOrderCanvasAtmosphere(__nightOrderEnv); Object.assign(__nightOrderEnv, __canvasAtmosphereMod); ({ focusedSurvivalPresentation, drawFocusedSurvivalHud, playerNextActionPresentation, drawCompactSurvivalHud, drawFirstHoleOverlay, drawEscapeFiling, groundFogState, drawGroundFog, drawCrosswindWeather, threatAtmosphereState, SPECTRAL_COURSE_FIGURES, drawShadowJoeSprite, drawSpectralCourseFigures, drawPeripheralHorrorManifestation, drawMowerThreatRipples, drawFloodlightAtmosphere, drawReleaseBeacon, drawPlayerBreath, drawThreatRefraction, drawHorrorVisualFlash, drawFloodlightMoths, drawZoneLightSeparation, drawFirstHole, drawClockedOut, nextNightOrderVariant, nextPerformanceTarget, courseEchoEffectiveScoreGain, courseEchoScoreRecoveryPlan, courseEchoRematchTarget, resultActionPresentations, resultActionGeometry, resultActionIndexAt, drawResultActions, escapeTableauArt, drawVictoryTableau, victoryScoreNotes, victoryStatRows, unexploredRouteNote, victoryMilestoneText, responsiveResultPresentation, drawResponsiveResult, drawCompactResult, drawVictory, drawDefeat, drawDefeatAftermath } = __canvasAtmosphereMod);
  const __nightOrderAudioMod = createNightOrderAudio(__nightOrderEnv); Object.assign(__nightOrderEnv, __nightOrderAudioMod); ({ reactiveScoreState, updateReactiveScore, ensureAudio, setMotorLevel, audioTargets, approachAudio, updateAudio, triggerStinger, playUiTone, playTransientTone, playNoiseBurst, playFootstep, playSandStepCue, playFootingHazardCue, playHeartbeat, playThreatCue, playRiskPremiumCue, playPickupCue, playNoiseHazardCue, playNoiseHazardProximityCue, playCollisionCue, playChangeRequestCue, playEmergencyAppealCue, playStatusRequestCue, playStatusResolveCue, playCrosswindCue, playCrosswindRunCue, playSprinklerCue, playMowerBogCue, playSandChurnCue, playDrainUnlockCue, playBallReadyCue, playBallSwingCue, worldSoundDestination, playBallCue, playBallSettleCue, playNightOrderActionCue, playBallRecoveryCue, playShotCraftCue, playShotCraftReadyCue, playDoorRattle, playVictoryCue, playCaptureCue } = __nightOrderAudioMod);
  const __readinessAuditMod = createNightOrderReadinessAudit(__nightOrderEnv); Object.assign(__nightOrderEnv, __readinessAuditMod); ({ staticFootingBypassReadiness, releaseReadinessSummary } = __readinessAuditMod);
  const __stateSerializerMod = createNightOrderStateSerializer(__nightOrderEnv); Object.assign(__nightOrderEnv, __stateSerializerMod); ({ renderGameToText } = __stateSerializerMod);
  for (const __m of [__careerScoringMod, __stealthTacticsMod, __golfBallTacticsMod, __joeDirectorMod, __canvasWorldMod, __minimapMod, __canvasEffectsMod, __canvasAtmosphereMod, __nightOrderAudioMod, __readinessAuditMod, __stateSerializerMod]) __m.__bind();
  window.audit_rough_cut_readiness = () =>
      JSON.stringify(releaseReadinessSummary(), displayTextJsonReplacer);

  document.addEventListener("visibilitychange", () => { if(state.mode==='opening_story')updateAudio();
    if (document.hidden && state.mode === "first_hole" && !state.hole.tutorialVisible) { enterPause();
      runtimePerformance.lifecycle
        .visibilityAutoPauses += 1;
      if (audioContext && audioContext.state === "running"
      ) { runtimePerformance.lifecycle
          .audioSuspends += 1;
        audioContext
          .suspend()
          .catch(() => {
            // A browser may close the audio context while the tab is hiding.
          });
      }
    }
  });

  document.addEventListener("pointerlockchange", () => { mouseLook.reset();
    if (document.pointerLockElement !== canvas && state.mode === "first_hole") enterPause();
  });

  window.addEventListener("blur", () => { mouseLook.reset();
    state.keys.clear();
    state.lookPreviewPointer = null;
    clearTouchInputs(true);
    if (state.mode === "first_hole" && !state.hole.tutorialVisible) enterPause();
  });

  canvas.addEventListener("pointerdown", handlePointerDown);
  window.addEventListener("pointerup",()=>{if(document.pointerLockElement!==canvas)mouseLook.reset();});
  window.addEventListener("pointercancel",()=>mouseLook.reset());
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerup", (event) =>
      releaseTouchPointer(event, false));
  canvas.addEventListener("pointercancel", (event) =>
      releaseTouchPointer(event, true));

  canvas.addEventListener("lostpointercapture",event=>releaseTouchPointer(event,true));

  window.render_game_to_text = () => renderGameToText();

  if(window.RCSpatialControls){
    const device=()=>state.inputMethod==='gamepad'?'controller':state.inputMethod==='touch'?'touch':'mouse';
    Object.defineProperty(state,'lookSensitivity',{configurable:true,enumerable:true,get:()=>RCSpatialControls.get()[device()],set:value=>RCSpatialControls.set(device(),Number(value))});
  }
  window.RCScene3D?.onFrameAvailable(()=>render());
  window.advanceTime = (milliseconds) => {
    state.manualTime = true;
    const steps = Math.max(1, Math.round(milliseconds / (1000 / 60)));
    for (let index = 0; index < steps; index += 1) { update(1 / 60);
    }
    render();
    return window.RCScene3D?.whenPresented();
  };

  function frame(now) { if (state.manualTime) { lastFrame = now;
      lastPresentedFrame = now;
      requestAnimationFrame(frame);
      return;
    }
    const clubhouse=['menu','claim','clocked_out'].includes(state.mode)&&window.RCCourseMenu;
    const opening=['gate','intro','opening_story'].includes(state.mode);
    const briefing=state.mode==='first_hole'&&state.hole.tutorialVisible&&spatialViewEnabled()&&window.RCQualityUI?.briefing&&spatialCourseReady();
    // Other windows can keep playing video while the menu is unattended.
    // Native DOM input remains event driven; controller polling needs only 20Hz.
    if((clubhouse||opening||briefing||resultCutsceneActive())&&(document.hidden||!document.hasFocus())){
      lastFrame=now;lastPresentedFrame=now;
      requestAnimationFrame(frame);return;
    }
    const frameInterval=clubhouse||briefing||state.mode==='opening_story'?50:opening?1000/30:TARGET_FRAME_MS;
    const presentationElapsed = now - lastPresentedFrame;
    if (presentationElapsed <
      frameInterval -
        FRAME_PRESENTATION_TOLERANCE_MS
    ) { runtimePerformance
        .skippedFrames += 1;
      requestAnimationFrame(frame);
      return;
    }
    lastPresentedFrame = now -
      (
        // An early frame accepted by tolerance must still advance the clock.
        // Otherwise the intro can repaint again on the next display refresh.
        (opening ? Math.max(0, presentationElapsed - frameInterval) : presentationElapsed) %
        frameInterval
      );
    if(!clubhouse&&!opening&&!briefing)recordPresentationPerformance(presentationElapsed);
    const simulationStart=performance.now();
    // A near miss briefly slows the real-time loop only (night-order/feel.js);
    // advanceTime() and replays step fixed time and never see it.
    update((now - lastFrame) / 1000 * nightFeel.timeScale());
    window.RCQualityTelemetry={simulationMs:performance.now()-simulationStart};
    lastFrame = now;
    render();
    requestAnimationFrame(frame);
  }

  function primeHorrorOverlay(image) { if (preparedImageSources.has(image) && image.naturalWidth > 0
    ) { cachedHorrorOverlay(image);
      return;
    }
    image.addEventListener("rasterready", () => cachedHorrorOverlay(image), { once: true });
  }
  primeHorrorOverlay(horrorFlashJoeArt);
  primeHorrorOverlay(screenTearCourseArt);

  function scheduleNextAtlasPrime() { if (atlasPrimeScheduled || atlasPrimeQueue.length === 0
    ) { return;
    }
    atlasPrimeScheduled = true;
    const work = (deadline = null) => { atlasPrimeScheduled = false;
      let completed = 0;
      while (atlasPrimeQueue.length > 0 && completed < 2 && (!deadline || deadline.didTimeout ||
          deadline.timeRemaining() > 3
        )
      ) { const task = atlasPrimeQueue.shift();
        cachedAtlasCell(task.image, task.cell);
        completed += 1;
      }
      scheduleNextAtlasPrime();
    };
    if ("requestIdleCallback" in
      window
    ) { window.requestIdleCallback(work, { timeout: 2500 });
    } else { window.setTimeout(() => work(), 80);
    }
  }

  function scheduleAtlasCachePriming(image, cells) {
    // The 3D renderer uploads its own material crops under its loading gate.
    // Priming every legacy 2D atlas in idle callbacks forces large canvas
    // readbacks during play, particularly costly with a software GPU.
    // Legacy/fallback drawing can still create an individual crop on demand.
    if(window.RCScene3D&&!window.RCScene3D.legacy)return;
    const prime = () => { for (let index = 0;
        index < cells.length;
        index += 1
      ) { atlasPrimeQueue.push({ image, cell: cells[index], });
      }
      scheduleNextAtlasPrime();
    };
    if (preparedImageSources.has(image) && image.naturalWidth > 0
    ) { prime();
    } else { image.addEventListener("rasterready", prime, { once: true });
    }
  }
  scheduleAtlasCachePriming(courseObstacleArt, COURSE_OBSTACLE_CELLS);
  scheduleAtlasCachePriming(expandedCourseArt, EXPANDED_OBSTACLE_CELLS);
  scheduleAtlasCachePriming(deadGreenSceneryArt, DEAD_GREEN_SCENERY_CELLS);
  scheduleAtlasCachePriming(courseClutterArt, COURSE_CLUTTER_CELLS);
  scheduleAtlasCachePriming(courseVergeArt, COURSE_VERGE_CELLS);
  scheduleAtlasCachePriming(courseBoundaryKitArt, COURSE_BOUNDARY_KIT_CELLS);
  scheduleAtlasCachePriming(footingHazardArt, FOOTING_HAZARD_ART_CELLS);
  scheduleAtlasCachePriming(wetTurfArt, WET_TURF_ART_CELLS);
  scheduleAtlasCachePriming(movingGolfBallArt, MOVING_GOLF_BALL_ART_CELLS);
  scheduleAtlasCachePriming(courseEchoArt, COURSE_ECHO_ART_CELLS);
  scheduleAtlasCachePriming(bunkerAtlasArt, BUNKER_ATLAS_SOURCES);
  scheduleAtlasCachePriming(pathLanternArt, PATH_LANTERN_CELLS);
  scheduleAtlasCachePriming(signageAtlasArt, SIGNAGE_ATLAS_CELLS);
  scheduleAtlasCachePriming(courseMechanicsArt, COURSE_MECHANIC_CELLS);
  scheduleAtlasCachePriming(nightOrderObjectiveArt, NIGHT_ORDER_OBJECTIVE_CELLS);
  scheduleAtlasCachePriming(southServiceGateArt, [SOUTH_SERVICE_GATE_SOURCE]);
  scheduleAtlasCachePriming(turfEvidenceArt, TURF_EVIDENCE_CELLS);
  scheduleAtlasCachePriming(joeMowerAnimatedArt, JOE_ANIMATION_FRAME_CELLS);
  scheduleAtlasCachePriming(joeMowerErraticHeadArt, JOE_ANIMATION_FRAME_CELLS);
  setTimeout(ensureRebuildGround,0);
  requestAnimationFrame(frame);
})();
