# Current state — December 4, 2026

What was published on December 4 (pull requests #38 and #39), how each part was checked, and what is still open. It follows the [November 20 report](current-state-2026-11-20.md).

This report does **not** itemise the releases between November 21 and December 2 (pull requests up to #37: the Final Cut arena and boss overhaul, the performance passes and the repaired browser checks). `git log` is the record for those.

## What changed

### Every chapter

- **Screen transitions.** One shared curtain (`web/rc-transitions.js`, `web/rc-transitions.css`) covers every page change and retry. Pages arrive under it, an exit fades out with the next chapter's name carried across the load, a retry dips to black with a short caption, and the sound mix fades with the picture. Cards, dialogs, story screens and the HUD fade instead of cutting; the HUD arrives a piece at a time; the Final Cut credits roll in line by line; result cards that change in place crossfade where the browser supports view transitions.
- **Reduced motion** shortens every fade and removes movement. Under browser automation all transitions are off, so checks see immediate cuts; `localStorage['rough-cut.transitions']='on'` turns them on there.
- **Joe's voice.** All 1,407 spoken lines and the Final Cut's scripted lines are one voice: Kokoro v1.0 `am_puck`, slowed and pitched down. ElevenLabs is no longer used, and the in-game credits now say so.
- **Visual pass** across all four chapters (lighting, surfaces, dressing, weather, pause-screen art).

### By chapter

| Chapter | Change |
| --- | --- |
| Night Order | Joe no longer jams or shudders against obstacles such as the audit bell. His quiet remarks are spoken even with subtitles off. The opening animation can be skipped from the keyboard after its first moment. |
| The Back Nine | Waiting in the garage is punished: Joe rams the two entrance bollards and shears them on the second hit unless the shutter is locked. |
| Under the Green | Joe speaks while he hunts (26 lines, placed where he stands, subtitled). Fixed: seeing the player in the north headworks made Joe cut them off at the pump lever, which made a resume from checkpoint 1 unwinnable. |
| The Final Cut | Sinking the tractor no longer ends it: Joe climbs out, walks to the road gate and taunts, and three golf-ball hits finish him and release the gate. Balls follow the normal rules there. Objective text rewritten. The north and east approach pot bunkers are no longer covered (the east one moved to open fairway at 12.3, 57.6). The mown fairway no longer runs under the start shelters or into the Nursery Swale. |

### Tooling

- `tools/serve-local.py`: local server that forbids caching and tells the browser to drop cached scripts on each page load. Use it instead of `python -m http.server`.
- `tools/run-suite.mjs` with `tools/suites.json`: grouped regression suites (`fast`, `render`, `audio`, `ui`, `all`).
- `tools/stamp-versions.mjs <stamp>`: rewrites every `?v=` cache-busting stamp and, since December 5, regenerates each page's import map so unstamped imports also load the current stamped file (one copy per module). Current stamp: `20261205-imports`.
- New checks: `verify-back-nine-garage-siege.mjs`, `verify-final-cut-finisher.mjs`, `verify-joe-obstacle-jams.cjs`, `verify-screen-transitions.cjs`, `verify-under-green-joe-lines.mjs`.

## Checks

Run on the development PC (Windows 10, Node v20.20.2, Chromium through Playwright with D3D11) on December 4.

| What | Result |
| --- | --- |
| The 14 checks in `.github/workflows/checks.yml`, including the 36-route Final Cut replay | All pass locally; the workflow is green on `main` |
| `node tools/run-suite.mjs all` (38 checks) | No failures |
| `verify-release.mjs` (the deploy gate) | Passes |
| `verify-final-cut-contour.cjs`, `verify-back-nine-player-motion.cjs` | Pass again; both checks were updated to today's layout and lighting |
| All 105 `verify-under-green*.mjs` simulation checks | 86 pass, 19 fail |
| All 42 `verify-final-cut*.mjs` simulation checks | 34 pass, 8 fail |
| `verify-opening-story.cjs` | Fails: "Only the first illustration is requested before Start" |

Every failing check above also fails, the same way, on the code published before December 4, so none is a regression from this work. They were not investigated one by one. They appear stale against the Under the Green headworks and flood redesign and the Final Cut arena redesign.

Failing Under the Green checks: adaptive-pace, approach-strike, bunker-retaining, bunker-shoring, checkpoint-memory, crossing-advice, encounter-contract, entrance-behavior, flood-shore, folded, interactions, keeper-counterplay, late-pursuit, mixed-report, range-arrivals, range-balance, reactive-counterplay, running-option, walking-option.

Failing Final Cut checks: drive, foundation-layout, headland, refuge-fixtures, refuge-interiors, timber-bounds, turf-layout, wheels (wheels needs a local evidence file that is not in the repository).

The check pilot for Under the Green (`tools/probe-under-green-folded.mjs`) changed: when Joe winds up a swing from behind and the way ahead is open, it walks on instead of sidestepping back past him. Authored crossings keep the sidestep.

## Not confirmed

- No person has played this build. The transitions were checked by script and by browser captures, not watched at speed or listened to.
- Whether the wind sound under the arrival curtain plays depends on the browser's autoplay rules; not checked.
- Frame rate was not re-measured after the transition and visual work.
- The opening animation's skip is keyboard only (Enter, Space or Escape); there is no pointer, touch or controller skip.

## Follow-up on December 5

A review of the documentation release found three small problems, now fixed:

- With transitions switched off by the player, the opening could no longer be skipped; it now cuts straight to the menu. Under browser automation it stays unskippable, as checks expect.
- Some modules were loaded twice per page (once stamped, once not), and unstamped files could be served from an old cache. Each page's import map now covers every module it can reach, and the last unstamped classic scripts and preloads carry stamps. A load of all four pages found no module loaded twice and no unstamped first-party script.
- `docs/rough-cut-game-quality-checklist.md` still said the opening could not be skipped.

`verify-intro-style.cjs` fails before and after this change: it waits for a `window.__intro` hook that the game no longer has.

### Dead code removed

An audit of what the four pages can reach found little unused code and no unused art or audio. Removed: `course-mower-beacon.js`, `under-green-lighting.js` and `back-nine-playtest.html` (nothing loaded them), three helper functions nothing called, and 13 exports nothing imported (mostly leftovers of the Final Cut's hollow-flooding design). The 90 scripted action fixtures moved from `web/test-actions/` to `tools/fixtures/actions/`. Kept: `mower-tracks.js`, `course-program-preparation.js` and `joe-model-preview.html`, which checks still load, and exports used only by checks. `verify-gameplay-polish.cjs` fails on `main` before and after this change.

## Known oddities left alone

- The Final Cut refuses a chip that would land in a pot bunker ("Raised ground blocks the shot").
- A wet-route run on Hard, and a run that pauses three seconds at each decision, are still lost by the Under the Green check pilot; both were already lost before December 4.
