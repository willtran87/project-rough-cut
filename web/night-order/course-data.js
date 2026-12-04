/* Night Order authored course layout, zones, obstacles, variants, and tuning constants. */
import { DEAD_GREEN_BENCHES } from '../dead-green-refuge.js';
import { drainCollisionObstacles } from '../drain-collision.js';

export const COURSE_LENGTH = 720;
export const COURSE_MIN_Y = 0;
export const COURSE_MAX_X = 112;
export const PLAYER_COLLISION_RADIUS = 2.4;
export const SOUTH_SERVICE_GATE = {
    x: 0,
    y: COURSE_MIN_Y,
  };
export const COLLISION_CONTACT_FULL_EMPHASIS_SECONDS =
    0.18;
export const COLLISION_CONTACT_SETTLE_SECONDS =
    0.42;
export const COLLISION_CONTACT_STEADY_EMPHASIS =
    0.66;
export const COLLISION_CONTACT_REFRESH_GRACE_SECONDS =
    0.08;
export const COLLISION_CONTACT_RELEASE_ECHO_SECONDS =
    0.36;
export const COLLISION_CONTACT_TRANSFER_SECONDS =
    0.12;
export const BALL_MIN_RANGE = 56;
export const BALL_MAX_RANGE = 96;
export const BALL_CHARGE_SECONDS = 0.8;
export const BALL_MAX_AIM_ANGLE = 1.12;
export const BALL_RECOVERY_RADIUS = 8;
export const BALL_COLLISION_RADIUS = 0.72;
export const BALL_ROLL_STEP = 0.72;
export const BALL_ROLL_MAX_DISTANCE = 24;
export const TEE_PRACTICE_TARGET = {
    x: -34,
    y: 84,
    radius: 18,
  };
export const TEE_PRACTICE_EXIT_Y = 80;
export const CAPTURE_REVIEW_IDS = new Set([
    "unsafe_filing",
    "floodlight_exposure",
    "open_lane_sprint",
    "upright_rough",
    "held_sightline",
    "bunker_noise",
    "sprint_noise",
    "rough_rustle",
    "audible_movement",
    "trail_chain",
    "blind_corner",
  ]);
export const REPEAT_CAPTURE_COACHING = {
    unsafe_filing: {
      adjustment:
        "Do not file under pressure. Divert Joe, confirm his attention is falling, then return to the exit.",
      drill:
        "Abandon the exit when Joe turns in. Break contact through two solids, then file after the mower fades.",
    },
    floodlight_exposure: {
      adjustment:
        "Leave the light cone sideways, crouch in rough, and keep a solid between you and Joe.",
      drill:
        "Treat floodlights as walls: route around the beam or cut its power before crossing.",
    },
    open_lane_sprint: {
      adjustment:
        "Sprint only between nearby solids. Stop at the next cover before Joe's attention locks.",
      drill:
        "Choose two cover points before moving; cross one gap, listen, then choose the next.",
    },
    upright_rough: {
      adjustment:
        "Crouch before entering rough. Keep cover between you and Joe until attention falls.",
      drill:
        "Use rough only while crouched; freeze when attention rises and leave by the quietest edge.",
    },
    held_sightline: {
      adjustment:
        "Reach solid cover and let attention fall. Cross one gap at a time, keeping your distance.",
      drill:
        "Listen from solid cover. Let attention fall, then cross one short gap at a time.",
    },
    bunker_noise: {
      adjustment:
        "Wait for a lure, cross the shortest sand edge, then crouch as soon as you reach firm turf.",
      drill:
        "Avoid the bunker unless it is your trap; if forced in, stop moving the instant Joe reacts.",
    },
    sprint_noise: {
      adjustment:
        "Release sprint when Joe turns toward the sound, then crouch until his attention falls.",
      drill:
        "Use short sprint bursts between cover, never one continuous run inside mower range.",
    },
    rough_rustle: {
      adjustment:
        "Crouch before moving through rough, or step onto Joe's cut strip to silence the trail.",
      drill:
        "Freeze at Joe's first reaction. Let attention fall, then crouch through one rough patch at a time.",
    },
    audible_movement: {
      adjustment:
        "Stop when Joe reacts. Listen from cover, then move when attention falls and the route is clear.",
      drill:
        "Break movement into quiet checks: move, listen from cover, then move again.",
    },
    trail_chain: {
      adjustment:
        "Cross fairway or Joe's cut line before hiding so the print chain ends in the open.",
      drill:
        "Do not hide on fresh tracks; change turf twice, let the trail cool, then take cover.",
    },
    blind_corner: {
      adjustment:
        "Use Listening Focus before leaving cover and keep a second hiding spot in view.",
      drill:
        "At every blind corner: listen, locate Joe, then cross toward a preselected solid.",
    },
  };
export const OVERTIME_SCORE_MULTIPLIER = 1.3;
export const OVERTIME_JOE_SPEED_MULTIPLIER = 1.16;
export const OVERTIME_DETECTION_MULTIPLIER = 1.22;
export const CHANGE_REQUEST_BONUS = 650;
export const EMERGENCY_APPEAL_MIN_DISTANCE =
    10;
export const EMERGENCY_APPEAL_MAX_DISTANCE =
    26;
export const EMERGENCY_APPEAL_REVIEW_SECONDS =
    3.6;
export const STATUS_REQUEST_WINDOW_SECONDS =
    5.4;
export const STATUS_RESPONSE_SECONDS = 1.15;
export const STATUS_ACK_PING_SECONDS = 1.7;
export const STATUS_ESCALATION_PING_SECONDS =
    4.4;
export const STATUS_ACK_GRID_RADIUS = 14;
export const STATUS_ESCALATION_SECTOR_RADIUS =
    8;
export const CROSSWIND_WARNING_SECONDS = 1.35;
export const CROSSWIND_ACTIVE_SECONDS = 4.4;
export const CROSSWIND_ACTIVE_BRIEF_SECONDS = 1.7;
export const CROSSWIND_REWARD_HANDOFF_SECONDS = 1.25;
export const CROSSWIND_NOISE_MULTIPLIER = 0.42;
export const CROSSWIND_RUN_DISTANCE = 30;
export const CROSSWIND_RUN_BONUS = 90;
export const BUNKER_TRAP_BONUS = 175;
export const DELIVERY_CHAIN_WINDOW = 14;
export const DELIVERY_CHAIN_MAX = 5;
export const DELIVERY_AWARD_QUEUE_MAX = 5;
export const DELIVERY_AWARD_QUEUED_DURATION =
    1.7;
export const SHOT_CRAFT_PRESSURE_MIN_DISTANCE =
    12;
export const SHOT_CRAFT_PRESSURE_MAX_DISTANCE =
    32;
export const SHOT_CRAFT_BANK_MIN_ROLL = 3;
export const SHOT_CRAFT_LIE_SWITCH_MIN_ROLL =
    4.5;
export const SHOT_CRAFT_BOOK = [
    {
      id: "pressure",
      code: "P",
      label: "PRESSURE CHIP",
      bonus: 145,
      color: "#f2bd69",
      hint: "Release with Joe chasing 12–32m away",
    },
    {
      id: "bank",
      code: "B",
      label: "DELIVERABLE BANK",
      bonus: 120,
      color: "#8fd3a5",
      hint: "Bank from a solid with at least 3m run",
    },
    {
      id: "lieSwitch",
      code: "L",
      label: "LIE SWITCH",
      bonus: 95,
      color: "#79c8bd",
      hint: "Cross two lies over at least 4.5m",
    },
  ];
export const SECOND_WIND_CLOSE_SECONDS =
    2.6;
export const SECOND_WIND_RAZOR_SECONDS =
    3.4;
export const SECOND_WIND_SPEED_MULTIPLIER =
    1.14;
export const ONBOARDING_CONTROL_HINT_SECONDS =
    5.5;
export const ONBOARDING_CONTROL_COLLAPSE_DISTANCE =
    18;
export const ONBOARDING_CONTROL_COLLAPSE_DELAY =
    0.65;
export const ONBOARDING_MOVEMENT_CUE_DISTANCE =
    10;
export const MANUAL_CONTROL_HINT_SECONDS = 8;
export const LOOK_BACK_TURN_IN_RESPONSE = 13.5;
export const LOOK_BACK_TURN_OUT_RESPONSE = 10.5;
export const TRAIL_BREAK_MIN_CHAIN = 3;
export const TRAIL_BREAK_BONUS = 125;
export const TRAIL_COLD_SECONDS = 3.2;
export const FIELD_SIGNAL_QUIET_SECONDS = 0.9;
export const FIELD_SIGNAL_BREAKAWAY_BONUS = 130;
export const DELIVERY_FAMILY_CAPS = {
    zone: 7,
    recovery: 3,
    bunker: 2,
    contact: 3,
    change: 1,
    review: 3,
    evidence: 2,
    intel: 3,
    maneuver: 3,
    nerve: 2,
    cadence: 3,
    status: 1,
    field: 3,
    weather: 3,
    shotcraft: 3,
  };
export const MOWED_MARK_SPACING = 5.2;
export const PLAYER_TRACK_SPACING = 5.6;
export const MAX_MOWED_MARKS = 150;
export const MAX_PLAYER_TRACKS = 72;
export const LIVING_ROADMAP_SPEED_MULTIPLIER =
    1.08;
export const LIVING_ROADMAP_SECTION_METERS =
    64;
export const JOE_CUT_CLUE_MAX_AGE = 28;
export const JOE_CUT_CLUE_MAX_DISTANCE =
    120;
export const CUT_TRACE_SCAN_SECONDS = 0.55;
export const CUT_TRACE_MEMORY_SECONDS = 6;
export const CUT_TRACE_HANDOFF_SECONDS = 1.45;
export const MAX_LOGGED_CUT_TRACES = 12;
export const COUNTER_ROUTE_DISTANCE = 12;
export const COUNTER_ROUTE_ALIGNMENT = 0.62;
export const COUNTER_ROUTE_QUIET_SECONDS = 3.2;
export const COUNTER_ROUTE_HANDOFF_SECONDS = 1.25;
export const COUNTER_ROUTE_BONUS = 95;
export const BLINDSIDE_TRANSFER_DISTANCE = 14;
export const BLINDSIDE_TRANSFER_WINDOW = 5.5;
export const BLINDSIDE_TRANSFER_COOLDOWN = 7;
export const BLINDSIDE_TRANSFER_MIN_JOE_DISTANCE = 24;
export const BLINDSIDE_TRANSFER_MAX_JOE_DISTANCE = 78;
export const BLINDSIDE_TRANSFER_BONUS = 115;
export const NERVE_HOLD_SECONDS = 1.65;
export const NERVE_HOLD_GRACE_SECONDS = 0.24;
export const NERVE_HOLD_MIN_JOE_DISTANCE = 11;
export const NERVE_HOLD_MAX_JOE_DISTANCE = 42;
export const NERVE_HOLD_COOLDOWN = 11;
export const NERVE_HOLD_BONUS = 105;
export const NERVE_EXIT_WINDOW_SECONDS = 4.4;
export const NERVE_EXIT_HANDOFF_SECONDS = 1.25;
export const LISTENING_SEARCH_READ_MAX_DISTANCE = 126;
export const CADENCE_READ_SECONDS = 1.25;
export const CADENCE_READ_MIN_JOE_DISTANCE = 34;
export const CADENCE_READ_MAX_JOE_DISTANCE = 118;
export const CADENCE_FORECAST_SECONDS = 7;
export const CADENCE_FORECAST_HANDOFF_SECONDS = 2.45;
export const CADENCE_READ_COOLDOWN = 9;
export const CADENCE_READ_BONUS = 90;
export const TENSION_DIRECTOR_GRACE_SECONDS = 8;
export const TENSION_DIRECTOR_MIN_JOE_DISTANCE = 108;
export const TENSION_DIRECTOR_WARNING_SECONDS = 3.8;
export const TENSION_DIRECTOR_RELIEF_SECONDS = 5.5;
export const TENSION_DIRECTOR_MAX_INTERCEPTS = 4;
export const TENSION_OMEN_SECONDS = 3.2;
export const SILENT_STALK_WARNING_SECONDS = 1.65;
export const SILENT_STALK_MIN_SECONDS = 3.4;
export const SILENT_STALK_MAX_SECONDS = 4.8;
export const SILENT_STALK_COOLDOWN_SECONDS = 24;
export const REAR_SIGHTING_COOLDOWN_SECONDS = 14;
export const COVER_AUDIT_WARNING_SECONDS = 2.6;
export const COVER_AUDIT_SEARCH_SECONDS = 10.5;
export const COVER_AUDIT_ENTRENCHED_SECONDS = 9.5;
export const COVER_AUDIT_REPEAT_VISITS = 3;
export const COVER_AUDIT_MAX_PER_RUN = 4;
export const COVER_AUDIT_COOLDOWN_SECONDS = 12;
export const PREDATOR_TACTIC_COOLDOWN_SECONDS = 10.5;
export const PREDATOR_TACTIC_MIN_DISTANCE = 18;
export const PREDATOR_TACTIC_MAX_DISTANCE = 76;
export const COVER_SHRED_ESCAPE_MAX_DISTANCE = 28;
export const COVER_SHRED_ESCAPE_SAMPLE_STEP = 1.4;
export const COVER_SHRED_ESCAPE_RETRY_SECONDS = 0.8;
export const COVER_SHRED_ESCAPE_PLAYER_SPEED = 15;
export const COVER_SHRED_ESCAPE_REACTION_SECONDS = 0.22;
export const COVER_SHRED_ESCAPE_SAFETY_DISTANCE = 1.5;
export const COVER_SHRED_TELEGRAPH_SECONDS = 1.05;
export const COVER_SHRED_TELEGRAPH_SPEED = 9;
export const COVER_SHRED_COMMIT_SPEED = 23;
export const COMPOSURE_LOW_THRESHOLD = 0.42;
export const HORROR_DIRECTOR_GRACE_SECONDS = 11;
export const HORROR_DIRECTOR_MIN_EVENT_SECONDS = 7.5;
export const MAX_MOWER_WORLD_PARTICLES = 190;
export const MAX_PLAYER_GROUND_RESPONSES = 18;
export const MAX_WORLD_EFFECTS = 72;
export const MAX_SCREEN_PARTICLES = 128;
export const COURSE_ECHO_SAMPLE_SECONDS = 0.4;
export const MAX_COURSE_ECHO_SAMPLES = 360;
export const COURSE_ECHO_NEAR_TIE_SECONDS = 0.35;
export const COURSE_ECHO_FINAL_SPRINT_SECONDS = 8;
export const COURSE_ECHO_FINAL_SPRINT_PACE_SECONDS = 2.5;
export const COURSE_ECHO_FINISH_CARD_SECONDS = 3.2;
export const SPRINKLER_SOAK_SECONDS = 24;
export const WET_MOWER_SPEED_MULTIPLIER = 0.68;
export const SAND_PLAYER_SPEED_MULTIPLIER = 0.72;
export const SAND_MOWER_SPEED_MULTIPLIER = 0.76;
export const VERTICAL_PASS_MIN_LEAD = 6;
export const VERTICAL_PASS_MAX_LEAD = 118;
export const VERTICAL_PASS_MAX_DISTANCE = 132;
export const KEY_POINT = { x: -48, y: 249, radius: 16 };
export const SPRINKLER_POINT = { x: -94, y: 190, radius: 18 };
  // Reach the filing terminal from the open apron without pressing into the
  // door or its side walls. Collision stays solid throughout the interaction.
export const SHED_EXIT = { x: -18, y: 710, radius: 22 };
export const DRAIN_EXIT = { x: -78, y: 699, radius: 17 };
export const INTERACTION_REJECTION_RETREAT_MULTIPLIER =
    1.35;
export const SHED_FILING_TERMINAL = {
    x: SHED_EXIT.x + 11,
    y: SHED_EXIT.y + 1,
  };
export const NIGHT_ORDER_ACTIONS = [
    {
      id: "audit-bell",
      code: "CHECK 1",
      label: "RING AUDIT BELL",
      shortLabel: "AUDIT BELL",
      completionLabel: "AUDIT BELL FILED",
      x: 86,
      y: 148,
      radius: 12,
      cellIndex: 0,
      color: "#d9af52",
      soundCue: "brass_bell",
      barkContext:
        "night_order_audit_bell",
      noiseSeconds: 6.4,
      breakaway: {
        x: 20,
        y: 100,
        radius: 8,
        coverId:
          "audit-arch-right",
        coverLabel: "HEDGE TUNNEL",
        instruction:
          "BREAK SOUTHWEST BEHIND THE HEDGE TUNNEL",
      },
    },
    {
      id: "field-log",
      code: "CHECK 2",
      label: "STAMP FIELD LOG",
      shortLabel: "FIELD LOG",
      completionLabel: "FIELD LOG STAMPED",
      x: -98,
      y: 420,
      radius: 12,
      cellIndex: 1,
      color: "#73c7aa",
      soundCue: "ledger_stamp",
      barkContext:
        "night_order_field_log",
      noiseSeconds: 5.6,
      breakaway: {
        x: -25,
        y: 400,
        radius: 8,
        coverId: "maze-cart",
        coverLabel: "SERVICE CART",
        instruction:
          "BREAK SOUTHEAST BEHIND THE SERVICE CART",
      },
    },
    {
      id: "release-review",
      code: "CHECK 3",
      label: "SIGN RELEASE REVIEW",
      shortLabel: "RELEASE REVIEW",
      completionLabel: "RELEASE REVIEW SIGNED",
      x: 97,
      y: 624,
      radius: 12,
      cellIndex: 2,
      color: "#df8250",
      soundCue: "review_gong",
      barkContext:
        "night_order_release_review",
      noiseSeconds: 5,
      breakaway: {
        x: 40,
        y: 596,
        radius: 8,
        coverId: "range-cart-east",
        coverLabel: "RANGE CART",
        instruction:
          "BREAK SOUTHWEST BEHIND THE RANGE CART",
      },
    },
  ];
export const DRAIN_RELEASE_CONTROL = {
    x: DRAIN_EXIT.x + 11,
    y: DRAIN_EXIT.y + 1,
  };
export const SPRINT_REVIEW_RADIUS = 13;
export const SPRINT_REVIEW_FILING_REDUCTION = 0.6;
export const QUIET_LOG_DURATION = 5;
  // A field check is work done standing at its station, in three audible
  // beats. Each beat sharpens Joe's attention, and the finished check is the
  // signal he comes to verify. Walking off abandons the work but keeps the
  // beats already done.
export const STATION_WORK_BEATS = 3;
export const STATION_WORK = {
    "audit-bell": { seconds: 6, quietSeconds: 6, verb: "RINGING", beat: "TOLL" },
    "field-log": { seconds: 4.5, quietSeconds: QUIET_LOG_DURATION, verb: "STAMPING", beat: "STAMP" },
    "release-review": { seconds: 7.5, quietSeconds: 5, verb: "SIGNING", beat: "PAGE" },
  };
export const REVIEW_LIGHTS_OUT_DURATION = 18;
export const ESCAPE_FILING_DURATION = {
    shed: 7.8,
    drain: 5.2,
  };
export const ESCAPE_SEAL_DURATION = 1.2;
export const SPRINKLER_SOAK_ZONES = [
    { id: "west-tee", name: "WEST TEE", x: -82, y: 61, radius: 28 },
    { id: "east-relief", name: "EAST RELIEF", x: 78, y: 181, radius: 27 },
    { id: "pond-fringe", name: "POND FRINGE", x: 4, y: 226, radius: 30 },
    { id: "clubhouse-crossing", name: "CLUBHOUSE CROSSING", x: -77, y: 323, radius: 28 },
    { id: "service-lane", name: "SERVICE LANE", x: 69, y: 419, radius: 29 },
    { id: "final-approach", name: "FINAL APPROACH", x: -77, y: 503, radius: 28 },
    { id: "night-range", name: "NIGHT RANGE", x: 73, y: 588, radius: 29 },
    { id: "release-corridor", name: "RELEASE CORRIDOR", x: -72, y: 674, radius: 29 },
  ];
export const WET_TURF_ART_CELLS = [
    {
      id: "soaked_brass_head",
      x: 14,
      y: 266,
      width: 779,
      height: 385,
    },
    {
      id: "maintenance_bog",
      x: 986,
      y: 279,
      width: 768,
      height: 385,
    },
  ];
export const MOVING_GOLF_BALL_ART_CELLS = [
    {
      id: "pristine_flight",
      x: 84,
      y: 170,
      width: 393,
      height: 397,
    },
    {
      id: "wet_grass_roll",
      x: 839,
      y: 170,
      width: 393,
      height: 397,
    },
    {
      id: "scuffed_ground_roll",
      x: 1593,
      y: 170,
      width: 393,
      height: 397,
    },
  ];
export const BUNKER_SAND_ZONES = [
    {
      id: "west-tee-bunker",
      name: "WEST TEE BUNKER",
      x: -85,
      y: 64,
      radiusX: 34,
      radiusY: 21,
      rakeAngle: -0.18,
    },
    {
      id: "bunker-wall-sand",
      name: "LOWER BUNKER",
      x: -18,
      y: 274,
      radiusX: 38,
      radiusY: 25,
      rakeAngle: 0.12,
    },
    {
      id: "east-cart-bunker",
      name: "CART BUNKER",
      x: 78,
      y: 293,
      radiusX: 46,
      radiusY: 34,
      rakeAngle: -0.08,
    },
    {
      id: "clubhouse-bunker",
      name: "CLUBHOUSE BUNKER",
      x: -70,
      y: 352,
      radiusX: 36,
      radiusY: 22,
      rakeAngle: 0.16,
    },
    {
      id: "service-bunker",
      name: "SERVICE BUNKER",
      x: 72,
      y: 438,
      radiusX: 34,
      radiusY: 21,
      rakeAngle: -0.12,
    },
  ];
export const FOOTING_HAZARD_ZONES = [
    {
      id: "audit-thatch",
      name: "AUDIT THATCH",
      kind: "thatch",
      x: 28,
      y: 151,
      radiusX: 32,
      radiusY: 13,
      angle: -0.12,
      speedMultiplier: 0.66,
      noiseFloor: 0.64,
    },
    {
      id: "pond-mud",
      name: "IRRIGATION MUD",
      kind: "mud",
      x: 20,
      y: 224,
      radiusX: 30,
      radiusY: 15,
      angle: 0.08,
      speedMultiplier: 0.54,
      noiseFloor: 0.78,
    },
    {
      id: "clubhouse-roots",
      name: "EXPOSED ROOT MAT",
      kind: "roots",
      x: -12,
      y: 337,
      radiusX: 40,
      radiusY: 14,
      angle: -0.05,
      speedMultiplier: 0.7,
      noiseFloor: 0.82,
    },
    {
      id: "service-thatch",
      name: "SERVICE THATCH",
      kind: "thatch",
      x: 22,
      y: 393,
      radiusX: 34,
      radiusY: 13,
      angle: 0.11,
      speedMultiplier: 0.66,
      noiseFloor: 0.64,
    },
    {
      id: "dead-green-mud",
      name: "BLACK IRRIGATION MUD",
      kind: "mud",
      x: 24,
      y: 516,
      radiusX: 34,
      radiusY: 14,
      angle: -0.08,
      speedMultiplier: 0.54,
      noiseFloor: 0.78,
    },
    {
      id: "range-roots",
      name: "RANGE ROOT MAT",
      kind: "roots",
      x: -20,
      y: 580,
      radiusX: 35,
      radiusY: 13,
      angle: 0.06,
      speedMultiplier: 0.7,
      noiseFloor: 0.82,
    },
    {
      id: "release-thatch",
      name: "RELEASE WINDROW",
      kind: "thatch",
      x: 52,
      y: 648,
      radiusX: 30,
      radiusY: 12,
      angle: -0.13,
      speedMultiplier: 0.66,
      noiseFloor: 0.64,
    },
  ];
export const FOOTING_PLAQUE_PRESSURE_APPROACH_DISTANCE =
    48;
export const FOOTING_PLAQUE_PRESSURE_CLOSE_DISTANCE =
    36;
export const FOOTING_PLAQUE_PRESSURE_CRITICAL_DISTANCE =
    24;
export const MOVEMENT_FEEDBACK_AFTERGLOW_DURATION =
    0.42;
export const FOOTING_FEEDBACK_AFTERGLOW_DURATION =
    0.26;
export const COURSE_ZONES = [
    {
      id: "tee",
      name: "THE TEE",
      subtitle: "QUIET EXPOSURE",
      start: 0,
      end: 88,
      fairwayHalfWidth: 67,
      tint: "18,39,21",
      cue: "The fairway is open. The mower is somewhere ahead.",
    },
    {
      id: "audit_row",
      name: "AUDIT ROW",
      subtitle: "HEDGE CORRIDOR",
      start: 88,
      end: 178,
      fairwayHalfWidth: 55,
      tint: "27,42,19",
      cue: "AUDIT ROW — clipped hedges create hard sight breaks.",
    },
    {
      id: "water_hazard",
      name: "WATER HAZARD",
      subtitle: "LIGHT AND REEDS",
      start: 178,
      end: 276,
      fairwayHalfWidth: 60,
      tint: "11,37,38",
      cue: "WATER HAZARD — reeds hide movement; the floodlight exposes it.",
    },
    {
      id: "clubhouse_crossing",
      name: "CLUBHOUSE CROSSING",
      subtitle: "OPEN KILL ZONE",
      start: 276,
      end: 366,
      fairwayHalfWidth: 64,
      tint: "38,29,18",
      cue: "CLUBHOUSE CROSSING — bright windows and open ground leave almost nowhere to disappear.",
    },
    {
      id: "maintenance_maze",
      name: "SERVICE MAZE",
      subtitle: "BACKLOG OF BLIND CORNERS",
      start: 366,
      end: 455,
      fairwayHalfWidth: 51,
      tint: "23,34,18",
      cue: "SERVICE MAZE — tight maintenance lanes reward listening and punish sprinting blind.",
    },
    {
      id: "dead_green",
      name: "THE DEAD GREEN",
      subtitle: "FALSE FINISH",
      start: 455,
      end: 545,
      fairwayHalfWidth: 62,
      tint: "44,24,14",
      cue: "THE DEAD GREEN — an old finish arch stands beyond the service maze.",
    },
    {
      id: "night_range",
      name: "NIGHT RANGE",
      subtitle: "FLOODLIGHT CROSSFIRE",
      start: 545,
      end: 635,
      fairwayHalfWidth: 66,
      tint: "16,31,37",
      cue: "NIGHT RANGE — cross the lit lanes or spend time threading the abandoned carts.",
    },
    {
      id: "release_corridor",
      name: "RELEASE CORRIDOR",
      subtitle: "SHIP OR SLIP",
      start: 635,
      end: COURSE_LENGTH + 1,
      fairwayHalfWidth: 50,
      tint: "48,21,14",
      cue: "RELEASE CORRIDOR — both exits are close. Narrow lanes. Keep moving.",
    },
  ];
export const ZONE_SET_PIECES = [
    {
      id: "boundary_knock",
      label: "SOUTH GATE // SOMETHING KNOCKS BACK",
      duration: 4.2,
    },
    {
      id: "hedge_breath",
      label: "AUDIT HEDGE // BREATHING",
      duration: 4.4,
    },
    {
      id: "submerged_lights",
      label: "WATER HAZARD // RELAY DIM — LIGHTS BELOW",
      duration: 5.2,
    },
    {
      id: "door_cycle",
      label: "CLUBHOUSE // ACCESS CYCLE",
      duration: 4.6,
    },
    {
      id: "hedge_breach",
      label: "SERVICE MAZE // CUTTING THROUGH",
      duration: 4.4,
    },
    {
      id: "old_finish",
      label: "DEAD GREEN // OLD FINISH",
      duration: 5.4,
    },
    {
      id: "range_volley",
      label: "NIGHT RANGE // INCOMING",
      duration: 5,
    },
    {
      id: "release_sweep",
      label: "RELEASE CORRIDOR // LOCKDOWN",
      duration: 5.2,
    },
  ];
export const REACTIVE_SCORE_ZONES = [
    {
      key: "D MINOR",
      rootHz: 36.71,
      accent: "112,139,72",
    },
    {
      key: "C# PHRYGIAN",
      rootHz: 34.65,
      accent: "136,112,58",
    },
    {
      key: "C DIMINISHED",
      rootHz: 32.7,
      accent: "64,133,132",
    },
    {
      key: "B TRITONE",
      rootHz: 30.87,
      accent: "153,70,39",
    },
    {
      key: "A# MINOR",
      rootHz: 29.14,
      accent: "145,101,51",
    },
    {
      key: "A DIMINISHED",
      rootHz: 27.5,
      accent: "166,63,38",
    },
    {
      key: "G# LOCRIAN",
      rootHz: 25.96,
      accent: "72,123,146",
    },
    {
      key: "G DIMINISHED",
      rootHz: 24.5,
      accent: "178,55,36",
    },
  ];
export const COURSE_OBSTACLE_CELLS = [
    { x: 36, y: 134, width: 521, height: 326, heightMeters: 2.15 },
    { x: 557, y: 303, width: 531, height: 152, heightMeters: 1.05 },
    { x: 1137, y: 36, width: 466, height: 424, heightMeters: 5.25 },
    { x: 77, y: 550, width: 420, height: 310, heightMeters: 1.35 },
    { x: 662, y: 551, width: 453, height: 307, heightMeters: 1.75 },
    { x: 1115, y: 563, width: 476, height: 290, heightMeters: 1.55 },
  ];
export const PATH_LANTERN_CELLS = [
    {
      x: 143,
      y: 42,
      width: 329,
      height: 540,
      heightMeters: 0.88,
      lightY: 0.45,
    },
    {
      x: 762,
      y: 22,
      width: 323,
      height: 569,
      heightMeters: 0.92,
      lightY: 0.47,
    },
    {
      x: 139,
      y: 676,
      width: 349,
      height: 523,
      heightMeters: 0.84,
      lightY: 0.38,
    },
    {
      x: 787,
      y: 653,
      width: 277,
      height: 561,
      heightMeters: 1.08,
      lightY: 0.43,
    },
  ];
export const COURSE_CLUTTER = [
    { id: "tee-stone", type: 0, x: -103, y: 34, scale: 0.88 },
    { id: "tee-hose", type: 2, x: 104, y: 66, scale: 0.92 },
    { id: "audit-balls", type: 3, x: -101, y: 108, scale: 0.86 },
    { id: "audit-bag", type: 1, x: 101, y: 142, scale: 0.94 },
    { id: "audit-clippings", type: 5, x: -104, y: 169, scale: 0.9 },
    { id: "water-tools", type: 4, x: 105, y: 198, scale: 0.92 },
    { id: "water-stone", type: 0, x: -102, y: 228, scale: 0.82 },
    { id: "water-hose", type: 2, x: 104, y: 252, scale: 0.88 },
    { id: "clubhouse-balls", type: 3, x: -102, y: 282, scale: 0.92 },
    { id: "clubhouse-tools", type: 4, x: 104, y: 312, scale: 0.96 },
    { id: "clubhouse-bag", type: 1, x: -104, y: 348, scale: 0.9 },
    { id: "maze-stone", type: 0, x: 103, y: 378, scale: 0.86 },
    { id: "maze-hose", type: 2, x: -104, y: 402, scale: 0.93 },
    { id: "maze-tools", type: 4, x: 103, y: 438, scale: 0.98 },
    { id: "dead-balls", type: 3, x: -102, y: 468, scale: 0.92 },
    { id: "dead-bag", type: 1, x: 104, y: 494, scale: 0.94 },
    { id: "shed-clippings", type: 5, x: -105, y: 526, scale: 1.02 },
    { id: "range-balls-west", type: 3, x: -104, y: 556, scale: 0.96 },
    { id: "range-bag-east", type: 1, x: 104, y: 579, scale: 1.02 },
    { id: "range-tools-west", type: 4, x: -102, y: 607, scale: 0.96 },
    { id: "range-hose-east", type: 2, x: 105, y: 628, scale: 0.92 },
    { id: "release-stone-west", type: 0, x: -104, y: 650, scale: 0.92 },
    { id: "release-clippings-east", type: 5, x: 104, y: 676, scale: 1.06 },
    { id: "release-bag-west", type: 1, x: -103, y: 704, scale: 0.96 },
  ];
export const NOISE_HAZARD_TYPES = {
    stones: {
      type: 0,
      label: "LOOSE TEE STONES",
      impactLabel: "STONES KICKED LOOSE",
      radius: 4.8,
      baseSeconds: 3.8,
      tone: "stone",
    },
    bag: {
      type: 1,
      label: "TOPPLED GOLF BAG",
      impactLabel: "CLUBS CLATTER",
      radius: 5.4,
      baseSeconds: 4.7,
      tone: "clubs",
    },
    hose: {
      type: 2,
      label: "LOOSE HOSE COUPLING",
      impactLabel: "COUPLING STRIKES TURF",
      radius: 5.2,
      baseSeconds: 4.1,
      tone: "coupling",
    },
    balls: {
      type: 3,
      label: "SPILLED RANGE BALLS",
      impactLabel: "GOLF BALLS SCATTER",
      radius: 5.8,
      baseSeconds: 5.1,
      tone: "balls",
    },
    tools: {
      type: 4,
      label: "MAINTENANCE TOOLS",
      impactLabel: "TOOLS HIT THE GROUND",
      radius: 5,
      baseSeconds: 4.9,
      tone: "tools",
    },
    flag: {
      type: 5,
      label: "BROKEN FLAG CUP",
      impactLabel: "FLAG CUP SNAPS BACK",
      radius: 4.6,
      baseSeconds: 4.3,
      tone: "flag",
    },
  };
export const COURSE_NOISE_HAZARDS = [
    { id: "tee-spill", kind: "balls", x: -12, y: 62, scale: 0.9 },
    { id: "audit-tools", kind: "tools", x: 4, y: 139, scale: 0.92 },
    { id: "audit-bag", kind: "bag", x: 32, y: 172, scale: 0.86 },
    { id: "water-hose", kind: "hose", x: -16, y: 214, scale: 0.9 },
    { id: "water-balls", kind: "balls", x: -30, y: 256, scale: 0.84 },
    { id: "club-tools", kind: "tools", x: 10, y: 332, scale: 0.9 },
    { id: "service-stones", kind: "stones", x: 8, y: 392, scale: 0.82 },
    { id: "service-bag", kind: "bag", x: -30, y: 444, scale: 0.84 },
    { id: "dead-coupling", kind: "hose", x: -12, y: 522, scale: 0.86 },
    { id: "range-balls", kind: "balls", x: 26, y: 574, scale: 0.9 },
    { id: "range-tools", kind: "tools", x: -30, y: 608, scale: 0.86 },
    { id: "release-bag", kind: "bag", x: 7, y: 662, scale: 0.88 },
  ].map((hazard) => ({
    ...hazard,
    ...NOISE_HAZARD_TYPES[hazard.kind],
  }));
export const COURSE_VERGE = [
    { id: "tee-ferns-west", type: 2, x: -88, y: 22, scale: 0.94 },
    { id: "tee-fescue-east", type: 0, x: 88, y: 48, scale: 0.92 },
    { id: "tee-juniper-west", type: 4, x: -87, y: 76, scale: 0.88 },
    { id: "audit-flowers-east", type: 3, x: 86, y: 104, scale: 0.92 },
    { id: "audit-ferns-west", type: 2, x: -89, y: 132, scale: 0.96 },
    { id: "audit-juniper-east", type: 4, x: 88, y: 160, scale: 0.9 },
    { id: "water-reeds-west", type: 1, x: -87, y: 194, scale: 1.02 },
    { id: "water-reeds-east", type: 1, x: 89, y: 222, scale: 0.96 },
    { id: "water-ferns-west", type: 2, x: -88, y: 248, scale: 0.92 },
    { id: "water-fescue-east", type: 0, x: 87, y: 271, scale: 0.9 },
    { id: "club-flowers-west", type: 3, x: -88, y: 295, scale: 0.96 },
    { id: "club-ferns-east", type: 2, x: 88, y: 324, scale: 0.9 },
    { id: "club-juniper-west", type: 4, x: -87, y: 354, scale: 0.94 },
    { id: "maze-ferns-east", type: 2, x: 89, y: 383, scale: 0.94 },
    { id: "maze-fescue-west", type: 0, x: -88, y: 414, scale: 0.92 },
    { id: "maze-reeds-east", type: 1, x: 87, y: 446, scale: 0.88 },
    { id: "dead-rough-west-a", type: 5, x: -88, y: 468, scale: 1.02 },
    { id: "dead-rough-east-a", type: 5, x: 89, y: 493, scale: 0.94 },
    { id: "dead-rough-west-b", type: 5, x: -87, y: 520, scale: 0.9 },
    { id: "dead-rough-east-b", type: 5, x: 88, y: 540, scale: 1.04 },
    { id: "range-juniper-west", type: 4, x: -88, y: 560, scale: 0.96 },
    { id: "range-flowers-east", type: 3, x: 89, y: 581, scale: 0.9 },
    { id: "range-ferns-west", type: 2, x: -88, y: 608, scale: 0.92 },
    { id: "range-juniper-east", type: 4, x: 87, y: 630, scale: 0.94 },
    { id: "release-rough-west", type: 5, x: -88, y: 648, scale: 0.9 },
    { id: "release-juniper-east", type: 4, x: 89, y: 672, scale: 0.92 },
    { id: "release-flowers-west", type: 3, x: -87, y: 696, scale: 0.88 },
    { id: "release-ferns-east", type: 2, x: 88, y: 716, scale: 0.96 },
  ];
export const DEAD_GREEN_SCENERY = [
    { id: "dead-grass-west", type: 0, x: -103, y: 466, scale: 1.08, landmark: "withered rough" },
    { id: "warning-flag", type: 1, x: 46, y: 478, scale: 0.96, landmark: "torn warning flag" },
    { id: "burst-sprinkler", type: 2, x: -28, y: 496, scale: 1.05, landmark: "burst sprinkler" },
    { id: "dead-grass-east", type: 0, x: 104, y: 502, scale: 1.14, landmark: "dead boundary grass" },
    { id: "dead-topiary", type: 3, x: -58, y: 513, scale: 1.02, landmark: "dead topiary" },
    { id: "finish-flag", type: 1, x: 16, y: 515, scale: 0.82, landmark: "final warning flag" },
    { id: "snapped-sign", type: 4, x: -34, y: 524, scale: 0.96, landmark: "snapped course sign" },
    { id: "mower-wreck", type: 5, x: 71, y: 526, scale: 1.08, landmark: "mower wreck" },
    { id: "dead-grass-left-finish", type: 0, x: -86, y: 535, scale: 0.92, landmark: "withered rough" },
    { id: "dead-grass-finish", type: 0, x: 106, y: 537, scale: 0.98, landmark: "withered rough" },
    { id: "range-warning-flag", type: 1, x: -48, y: 552, scale: 0.9, landmark: "range warning flag" },
    { id: "range-sprinkler", type: 2, x: 88, y: 574, scale: 0.94, landmark: "leaking range sprinkler" },
    { id: "range-topiary", type: 3, x: -92, y: 600, scale: 0.9, landmark: "range silhouette" },
    { id: "range-snapped-sign", type: 4, x: 55, y: 621, scale: 0.92, landmark: "range sign" },
    { id: "release-dead-grass-west", type: 0, x: -105, y: 642, scale: 1.08, landmark: "release rough" },
    { id: "release-warning-flag", type: 1, x: 76, y: 660, scale: 0.88, landmark: "release warning flag" },
    { id: "release-mower-wreck", type: 5, x: -62, y: 682, scale: 1.02, landmark: "abandoned mower" },
    { id: "release-dead-grass-east", type: 0, x: 104, y: 706, scale: 1.12, landmark: "finish rough" },
  ];
export const COURSE_OBSTACLES = [
    { id: "start-hedge", asset: "hedge-hide", kit: "base", type: 0, x: -42, y: 28, radius: 15, radiusX: 20, radiusY: 7, coverRadius: 23, scale: 1, blocks: true, sight: true, landmark: "hedge hide" },
    { id: "start-boundary", asset: "stone-cover", kit: "base", type: 1, x: 75, y: 22, radius: 18, radiusX: 19, radiusY: 8, coverRadius: 22, scale: 1, blocks: true, sight: true, landmark: "stone cover" },
    { id: "service-cart", asset: "service-cart", kit: "base", type: 3, x: 28, y: 43, radius: 13, radiusX: 16, radiusY: 7, coverRadius: 21, scale: 1, blocks: true, sight: true, landmark: "grounds cart" },
    { id: "east-pine", kit: "base", type: 2, x: 86, y: 49, radius: 18, radiusX: 7.5, radiusY: 7.5, coverRadius: 27, scale: 1, blocks: true, sight: true, landmark: "pine" },
    { id: "bunker-rake", kit: "base", type: 5, x: -85, y: 64, radius: 16, radiusX: 22, radiusY: 7, coverRadius: 22, scale: 1, blocks: true, sight: true, landmark: "bunker lip" },
    { id: "course-sign", kit: "base", type: 4, x: -32, y: 68, radius: 9, radiusX: 5, radiusY: 4, coverRadius: 14, scale: 1, blocks: true, sight: false, landmark: "course sign" },
    { id: "mid-boundary", asset: "stone-cover", kit: "base", type: 1, x: 55, y: 72, radius: 17, radiusX: 18, radiusY: 8, coverRadius: 24, scale: 0.94, blocks: true, sight: true, landmark: "stone cover" },
    { id: "north-hedge", asset: "hedge-hide", kit: "base", type: 0, x: 86, y: 84, radius: 17, radiusX: 20, radiusY: 7, coverRadius: 25, scale: 0.92, blocks: true, sight: true, landmark: "hedge hide" },
    { id: "north-pine", kit: "base", type: 2, x: -94, y: 90, radius: 19, radiusX: 7, radiusY: 7, coverRadius: 28, scale: 0.9, blocks: true, sight: true, landmark: "pine" },
    { id: "audit-arch", asset: "hedge-tunnel", kit: "expanded", type: 0, x: 0, y: 116, radius: 0, scale: 1.05, blocks: false, sight: false, landmark: "hedge tunnel" },
    { id: "audit-arch-left", kit: "expanded", type: 0, tunnelWing: "left", x: -35, y: 116, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.05, blocks: true, sight: true, draw: false, landmark: "hedge tunnel" },
    { id: "audit-arch-right", kit: "expanded", type: 0, tunnelWing: "right", x: 35, y: 116, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.05, blocks: true, sight: true, draw: false, landmark: "hedge tunnel" },
    { id: "audit-cart", kit: "expanded", type: 1, x: -58, y: 145, radius: 18, radiusX: 20, radiusY: 8, coverRadius: 27, scale: 1.08, blocks: true, sight: true, landmark: "overturned cart" },
    { id: "audit-board", kit: "expanded", type: 4, x: 72, y: 174, radius: 11, radiusX: 7, radiusY: 5, coverRadius: 19, scale: 0.94, blocks: true, sight: true, landmark: "audit board" },
    { id: "audit-hedge", asset: "hedge-hide", kit: "base", type: 0, x: -94, y: 174, radius: 18, radiusX: 21, radiusY: 7.5, coverRadius: 27, scale: 1.02, blocks: true, sight: true, landmark: "hedge hide" },
    { id: "pond-west", kit: "expanded", type: 2, x: -63, y: 215, radius: 22, radiusX: 25, radiusY: 11, coverRadius: 29, scale: 1.18, blocks: true, sight: true, landmark: "black-water reeds" },
    { id: "water-pine", kit: "base", type: 2, x: 91, y: 207, radius: 19, radiusX: 7.5, radiusY: 7.5, coverRadius: 28, scale: 0.92, blocks: true, sight: true, landmark: "pine" },
    { id: "floodlight", kit: "expanded", type: 5, x: 18, y: 242, radius: 6, radiusX: 4.5, radiusY: 4.5, coverRadius: 11, lightRadius: 57, scale: 1.04, blocks: true, sight: false, landmark: "maintenance floodlight" },
    { id: "pond-east", kit: "expanded", type: 2, x: 70, y: 260, radius: 22, radiusX: 25, radiusY: 11, coverRadius: 29, scale: 1.08, blocks: true, sight: true, landmark: "pond edge" },
    { id: "bunker-wall", kit: "expanded", type: 3, x: -18, y: 274, radius: 19, radiusX: 25, radiusY: 8, coverRadius: 27, scale: 1.12, blocks: true, sight: true, landmark: "bunker wall" },
    { id: "clubhouse-cart", kit: "expanded", type: 1, x: 78, y: 293, radius: 18, radiusX: 20, radiusY: 8, coverRadius: 27, scale: 0.98, blocks: true, sight: true, landmark: "overturned cart" },
    { id: "clubhouse-arch", asset: "hedge-tunnel", kit: "expanded", type: 0, x: 0, y: 310, radius: 0, scale: 1.02, blocks: false, sight: false, landmark: "clubhouse hedge tunnel" },
    { id: "clubhouse-arch-left", kit: "expanded", type: 0, tunnelWing: "left", x: -35, y: 310, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.02, blocks: true, sight: true, draw: false, landmark: "clubhouse hedge tunnel" },
    { id: "clubhouse-arch-right", kit: "expanded", type: 0, tunnelWing: "right", x: 35, y: 310, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.02, blocks: true, sight: true, draw: false, landmark: "clubhouse hedge tunnel" },
    { id: "clubhouse-board", kit: "expanded", type: 4, x: -77, y: 317, radius: 11, radiusX: 7, radiusY: 5, coverRadius: 19, scale: 0.88, blocks: true, sight: true, landmark: "audit board" },
    { id: "clubhouse-stone", asset: "stone-cover", kit: "base", type: 1, x: 54, y: 343, radius: 17, radiusX: 19, radiusY: 8, coverRadius: 24, scale: 0.96, blocks: true, sight: true, landmark: "clubhouse stone cover" },
    { id: "service-hedge-west", asset: "hedge-hide", kit: "base", type: 0, x: -87, y: 382, radius: 18, radiusX: 22, radiusY: 8, coverRadius: 28, scale: 1.04, blocks: true, sight: true, landmark: "service hedge" },
    { id: "service-pine-east", kit: "base", type: 2, x: 91, y: 397, radius: 19, radiusX: 7.5, radiusY: 7.5, coverRadius: 28, scale: 0.95, blocks: true, sight: true, landmark: "service pine" },
    { id: "maze-cart", kit: "expanded", type: 1, x: -58, y: 409, radius: 18, radiusX: 20, radiusY: 8, coverRadius: 27, scale: 1.02, blocks: true, sight: true, landmark: "abandoned service cart" },
    { id: "service-arch", asset: "hedge-tunnel", kit: "expanded", type: 0, x: 12, y: 421, radius: 0, scale: 1.04, blocks: false, sight: false, landmark: "service hedge tunnel" },
    { id: "service-arch-left", kit: "expanded", type: 0, tunnelWing: "left", x: -23, y: 421, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.04, blocks: true, sight: true, draw: false, landmark: "service hedge tunnel" },
    { id: "service-arch-right", kit: "expanded", type: 0, tunnelWing: "right", x: 47, y: 421, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.04, blocks: true, sight: true, draw: false, landmark: "service hedge tunnel" },
    { id: "service-board", kit: "expanded", type: 4, x: 72, y: 444, radius: 11, radiusX: 7, radiusY: 5, coverRadius: 19, scale: 0.92, blocks: true, sight: true, landmark: "sprint board" },
    { id: "service-pond", kit: "expanded", type: 2, x: -74, y: 451, radius: 22, radiusX: 25, radiusY: 11, coverRadius: 29, scale: 1.08, blocks: true, sight: true, landmark: "service runoff" },
    { id: "final-arch", asset: "hedge-tunnel", kit: "expanded", type: 0, x: 0, y: 478, radius: 0, scale: 1.02, blocks: false, sight: false, landmark: "final hedge tunnel" },
    { id: "final-arch-left", kit: "expanded", type: 0, tunnelWing: "left", x: -35, y: 478, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.02, blocks: true, sight: true, draw: false, landmark: "final hedge tunnel" },
    { id: "final-arch-right", kit: "expanded", type: 0, tunnelWing: "right", x: 35, y: 478, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.02, blocks: true, sight: true, draw: false, landmark: "final hedge tunnel" },
    { id: "final-board", kit: "expanded", type: 4, x: -77, y: 497, radius: 11, radiusX: 7, radiusY: 5, coverRadius: 19, scale: 0.88, blocks: true, sight: true, landmark: "final audit board" },
    { id: "dead-green-pine", kit: "base", type: 2, x: 94, y: 514, radius: 20, radiusX: 8, radiusY: 8, coverRadius: 29, scale: 1.03, blocks: true, sight: true, landmark: "dead pine" },
    { id: "range-entry-arch", asset: "hedge-tunnel", kit: "expanded", type: 0, x: 0, y: 552, radius: 0, scale: 1.08, blocks: false, sight: false, landmark: "night range arch" },
    { id: "range-entry-left", kit: "expanded", type: 0, tunnelWing: "left", x: -35, y: 552, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.08, blocks: true, sight: true, draw: false, landmark: "night range arch" },
    { id: "range-entry-right", kit: "expanded", type: 0, tunnelWing: "right", x: 35, y: 552, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.08, blocks: true, sight: true, draw: false, landmark: "night range arch" },
    { id: "range-cart-west", kit: "expanded", type: 1, x: -63, y: 573, radius: 18, radiusX: 20, radiusY: 8, coverRadius: 27, scale: 1.04, blocks: true, sight: true, landmark: "range cart" },
    { id: "range-light-west", kit: "expanded", type: 5, x: -72, y: 592, radius: 6, radiusX: 4.5, radiusY: 4.5, coverRadius: 11, lightRadius: 54, scale: 0.98, blocks: true, sight: false, landmark: "west range floodlight" },
    { id: "range-light-center", kit: "expanded", type: 5, x: 0, y: 594, radius: 6, radiusX: 4.5, radiusY: 4.5, coverRadius: 11, lightRadius: 61, scale: 1.08, blocks: true, sight: false, landmark: "center range floodlight" },
    { id: "range-light-east", kit: "expanded", type: 5, x: 72, y: 592, radius: 6, radiusX: 4.5, radiusY: 4.5, coverRadius: 11, lightRadius: 54, scale: 0.98, blocks: true, sight: false, landmark: "east range floodlight" },
    { id: "range-cart-east", kit: "expanded", type: 1, x: 60, y: 610, radius: 18, radiusX: 20, radiusY: 8, coverRadius: 27, scale: 0.98, blocks: true, sight: true, landmark: "overturned range cart" },
    { id: "range-exit-arch", asset: "hedge-tunnel", kit: "expanded", type: 0, x: 24, y: 627, radius: 0, scale: 1.06, blocks: false, sight: false, landmark: "release intake" },
    { id: "range-exit-left", kit: "expanded", type: 0, tunnelWing: "left", x: -11, y: 627, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.06, blocks: true, sight: true, draw: false, landmark: "release intake" },
    { id: "range-exit-right", kit: "expanded", type: 0, tunnelWing: "right", x: 59, y: 627, radius: 15, radiusX: 15, radiusY: 7, coverRadius: 23, scale: 1.06, blocks: true, sight: true, draw: false, landmark: "release intake" },
    { id: "release-hedge-west", asset: "hedge-hide", kit: "base", type: 0, x: -88, y: 646, radius: 18, radiusX: 22, radiusY: 8, coverRadius: 28, scale: 1.06, blocks: true, sight: true, landmark: "release hedge" },
    { id: "release-cart", kit: "expanded", type: 1, x: -44, y: 657, radius: 18, radiusX: 20, radiusY: 8, coverRadius: 27, scale: 1.02, blocks: true, sight: true, landmark: "release cart" },
    { id: "release-board", kit: "expanded", type: 4, x: 82, y: 660, radius: 11, radiusX: 7, radiusY: 5, coverRadius: 19, scale: 0.96, blocks: true, sight: true, landmark: "release board" },
    { id: "release-stone", asset: "stone-cover", kit: "base", type: 1, x: 58, y: 678, radius: 17, radiusX: 19, radiusY: 8, coverRadius: 24, scale: 1.02, blocks: true, sight: true, landmark: "release stone cover" },
    // The final approach is an open forecourt. Do not place a second hedge
    // gate between the release intake and the shed's interaction apron.
    { id: "release-pine", kit: "base", type: 2, x: 94, y: 702, radius: 20, radiusX: 8, radiusY: 8, coverRadius: 29, scale: 1.04, blocks: true, sight: true, landmark: "release pine" },
    { id: "shed-left-wall", x: -44, y: 710, radius: 11, radiusX: 7, radiusY: 8, coverRadius: 22, blocks: true, sight: true, draw: false, landmark: "shed wall" },
    { id: "shed-door", x: -18, y: 710, radius: 15, radiusX: 13, radiusY: 4, coverRadius: 20, blocks: true, sight: true, draw: false, landmark: "shed door" },
    { id: "shed-right-wall", x: 8, y: 710, radius: 11, radiusX: 7, radiusY: 8, coverRadius: 22, blocks: true, sight: true, draw: false, landmark: "shed wall" },
  ];
  COURSE_OBSTACLES.push(...DEAD_GREEN_BENCHES);
  COURSE_OBSTACLES.push(...drainCollisionObstacles(DRAIN_EXIT));
  for(const obstacle of COURSE_OBSTACLES){
    if(obstacle.id.startsWith('shed-'))obstacle.shape='box';
    if(obstacle.id.includes('cart'))Object.assign(obstacle,{shape:'box',radiusX:9,radiusY:5});
  }
  Object.assign(COURSE_OBSTACLES.find(o=>o.id==='start-hedge'),{x:-78,y:38,radiusX:18,radiusY:6});
  Object.assign(COURSE_OBSTACLES.find(o=>o.id==='start-boundary'),{x:91,y:23,radiusX:10,radiusY:6});
  Object.assign(COURSE_OBSTACLES.find(o=>o.id==='service-cart'),{x:60,y:60});
  Object.assign(COURSE_OBSTACLES.find(o=>o.id==='course-sign'),{x:-54,y:48,radiusX:3,radiusY:2.5});
  Object.assign(COURSE_OBSTACLES.find(o=>o.id==='mid-boundary'),{x:74,y:98,radiusX:10,radiusY:4.5});
  Object.assign(COURSE_OBSTACLES.find(o=>o.id==='service-hedge-west'),{x:-78,radiusX:16});
  Object.assign(COURSE_OBSTACLES.find(o=>o.id==='service-pond'),{x:-67,radiusX:20});
  for(const p of [
    ...NIGHT_ORDER_ACTIONS.map(a=>({id:`plinth-${a.id}`,x:a.x,y:a.y,landmark:a.shortLabel.toLowerCase()})),
    {id:"plinth-review-a",x:-18,y:350,landmark:"supply locker"},
    {id:"plinth-review-b",x:10,y:448,landmark:"supply locker"},
    {id:"plinth-review-c",x:-42,y:614,landmark:"supply locker"},
    {id:"plinth-practice",x:TEE_PRACTICE_TARGET.x,y:TEE_PRACTICE_TARGET.y,landmark:"practice target"},
    {id:"plinth-shed-key",x:KEY_POINT.x,y:KEY_POINT.y,landmark:"shed key post"},
    {id:"plinth-sprinkler",x:SPRINKLER_POINT.x,y:SPRINKLER_POINT.y,landmark:"drain valve"},
  ])COURSE_OBSTACLES.push({id:p.id,kind:"station-plinth",x:p.x,y:p.y,radius:3.2,radiusX:3.4,radiusY:2.8,coverRadius:0,blocks:true,sight:false,draw:false,landmark:p.landmark});
  for(const [id,zx,zz]of [["zone-audit",-7.5,-15.2],["zone-water",-4.2,-28.2],["zone-clubhouse",-10.2,-44.96],["zone-maze",5.4,-58.56],["zone-dead",5.2,-73.6],["zone-range",8.4,-86.6],["zone-release",-4.2,-101.6]])
    COURSE_OBSTACLES.push({id,kind:"zone-sign",shape:"box",x:zx/0.1152,y:-zz/0.16,radius:4,radiusX:7.2,radiusY:1.1,coverRadius:0,blocks:true,sight:false,draw:false,landmark:"zone sign"});
export const SHED_APPROACH_ROUTE = [
    { x: 24, y: 640 },
    { x: -18, y: 654 },
    { x: -18, y: 680 },
    { x: -18, y: 699 },
  ];
export const COURSE_OBSTACLE_INDEX =
    new Map();
export const COURSE_FLOODLIGHTS = [];
  for (
    let index = 0;
    index < COURSE_OBSTACLES.length;
    index += 1
  ) {
    const obstacle =
      COURSE_OBSTACLES[index];
    COURSE_OBSTACLE_INDEX.set(
      obstacle,
      index,
    );
    if (obstacle.lightRadius) {
      COURSE_FLOODLIGHTS.push({
        obstacle,
        obstacleIndex: index,
      });
    }
  }
export const PRIMARY_FLOODLIGHT =
    COURSE_OBSTACLES.find(
      (obstacle) =>
        obstacle.id === "floodlight",
    );
export const JOE_NAVIGATION_CLEARANCE = 2.2;
export const JOE_NAVIGATION_GRID = 6;
export const JOE_NAVIGATION_REPATH_SECONDS = 0.42;
export const JOE_NAVIGATION_FAILURE_REPATH_SECONDS =
    0.36;
export const JOE_PATROL_ROUTE = [
    { x: 44, y: 185 },
    { x: 45, y: 215 },
    { x: 0, y: 230 },
    { x: -90, y: 250 },
    { x: -82, y: 315 },
    { x: 34, y: 338 },
    { x: 92, y: 365 },
    { x: 82, y: 410 },
    { x: 0, y: 432 },
    { x: -92, y: 452 },
    { x: -82, y: 505 },
    { x: -20, y: 525 },
    { x: 54, y: 565 },
    { x: -42, y: 585 },
    { x: 86, y: 612 },
    { x: 20, y: 640 },
    { x: -76, y: 666 },
    { x: -16, y: 696 },
    { x: 58, y: 706 },
    { x: 96, y: 680 },
    { x: 74, y: 630 },
    { x: 62, y: 565 },
    { x: 96, y: 470 },
    { x: 42, y: 425 },
    { x: -82, y: 390 },
    { x: -92, y: 315 },
    { x: -102, y: 250 },
    { x: -96, y: 195 },
    { x: -35, y: 195 },
  ];
  // Retired layouts remain here only to recognize historical save records.
  // Every playable entry point uses the original Night Order layout.
export const RUN_VARIANTS = [
    {
      id: "standard_review",
      number: 1,
      name: "NIGHT ORDER",
      shortName: "NIGHT ORDER",
      key: KEY_POINT,
      sprinkler: SPRINKLER_POINT,
      changeRequest: {
        id: "cr-017",
        code: "CR-017",
        x: -104,
        y: 236,
        radius: 10,
        hint:
          "WEST OF POND // INSIDE JOE'S CUT LINE",
      },
      reviews: [
        { id: "review-a", code: "REVIEW A", x: -18, y: 350, radius: SPRINT_REVIEW_RADIUS },
        { id: "review-b", code: "REVIEW B", x: 10, y: 448, radius: SPRINT_REVIEW_RADIUS },
        { id: "review-c", code: "RELEASE REVIEW", x: -42, y: 614, radius: SPRINT_REVIEW_RADIUS },
      ],
      keyHint: "FIND KEY WEST OF WATER",
      joeStart: {
        x: -10,
        y: 156,
        patrolIndex: 0,
        hold: 0,
      },
      statusRequest: {
        code: "SR-01",
        label: "SPRINT STATUS",
        request:
          "REPORT DELIVERY STATUS",
        triggerY: 292,
      },
      briefing:
        "KEY WEST OF WATER  •  VALVE BY WEST WATER  •  BOTH EXITS ACTIVE",
      accent: "#91ad62",
    },
    {
      id: "eastern_exception",
      number: 2,
      name: "EASTERN EXCEPTION",
      shortName: "EAST SHIFT",
      key: { x: 46, y: 221, radius: 16 },
      sprinkler: { x: 70, y: 138, radius: 18 },
      changeRequest: {
        id: "cr-042",
        code: "CR-042",
        x: 103,
        y: 171,
        radius: 10,
        hint:
          "EAST OF AUDIT BOARD // OPEN SIGHTLINE",
      },
      reviews: [
        { id: "review-a", code: "REVIEW A", x: 18, y: 350, radius: SPRINT_REVIEW_RADIUS },
        { id: "review-b", code: "REVIEW B", x: -8, y: 448, radius: SPRINT_REVIEW_RADIUS },
        { id: "review-c", code: "RELEASE REVIEW", x: 20, y: 614, radius: SPRINT_REVIEW_RADIUS },
      ],
      keyHint: "FIND KEY BY FLOODLIGHT",
      joeStart: {
        x: -90,
        y: 250,
        patrolIndex: 4,
        hold: 0,
      },
      statusRequest: {
        code: "SR-02",
        label: "DEPENDENCY CHECK",
        request:
          "CONFIRM ACTIVE BLOCKERS",
        triggerY: 388,
      },
      briefing:
        "KEY BY FLOODLIGHT  •  VALVE EAST OF AUDIT ROW  •  JOE STARTS WEST",
      accent: "#d59a4f",
    },
    {
      id: "closing_shift",
      number: 3,
      name: "CLOSING SHIFT",
      shortName: "CLOSING",
      key: { x: -4, y: 188, radius: 16 },
      sprinkler: { x: 105, y: 235, radius: 18 },
      changeRequest: {
        id: "cr-099",
        code: "CR-099",
        x: -103,
        y: 296,
        radius: 10,
        hint:
          "WEST DEAD GREEN // EXIT PATROL",
      },
      reviews: [
        { id: "review-a", code: "REVIEW A", x: 0, y: 338, radius: SPRINT_REVIEW_RADIUS },
        { id: "review-b", code: "REVIEW B", x: 18, y: 446, radius: SPRINT_REVIEW_RADIUS },
        { id: "review-c", code: "RELEASE REVIEW", x: -36, y: 610, radius: SPRINT_REVIEW_RADIUS },
      ],
      keyHint: "FIND KEY IN AUDIT ROW",
      joeStart: {
        x: 20,
        y: 345,
        patrolIndex: 7,
        hold: 0,
      },
      statusRequest: {
        code: "SR-03",
        label: "RELEASE READINESS",
        request:
          "CONFIRM EXIT FORECAST",
        triggerY: 486,
      },
      briefing:
        "KEY IN AUDIT ROW  •  VALVE AT EAST WATER EDGE  •  JOE GUARDS EXITS",
      accent: "#77b9aa",
    },
  ];
