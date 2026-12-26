# Rough Cut

**The course closes at dusk. Joe does not.**

A first-person golf-course horror game about Joe, a software Product Owner at an insurance company, whose final after-hours action item becomes a lethal course inspection. The browser game uses fixed 3D environments and animated characters with detailed pixel-art surfaces.

**Play it:** [willtran87.github.io/project-rough-cut](https://willtran87.github.io/project-rough-cut/). This guide describes the build published on **December 4, 2026**; see the [current state report](qa/current-state-2026-12-04.md) for what changed, how it was checked and what remains open. Earlier reports cover [November 20](qa/current-state-2026-11-20.md), [November 19](qa/current-state-2026-11-19.md) and [November 17](qa/current-state-2026-11-17.md).

![Rough Cut chapter menu featuring Night Order at the South Gate](docs/screenshots/title.jpg)

| After-Hours Arrival (Night Order) | Hunted Across the Fairway |
| :---: | :---: |
| ![First-person view of the lantern-lit golf course path with Joe's Night Order message on the phone](docs/screenshots/night-order.jpg) | ![Joe patrolling the moonlit golf course with his illuminated mower in the fog](docs/screenshots/joe-patrol.jpg) |
| *Follow the lantern path to the field-check stations after Joe locks the South Gate.* | *Stay out of Joe's mower headlight beam as he patrols the moonlit grounds.* |

## Play locally

From the repository root, with Python 3 installed:

```powershell
python tools/serve-local.py
```

This serves `web/` on port 4187 and forbids browser caching, so an edit always shows on the next reload. Plain `python -m http.server 4187 --bind 127.0.0.1 --directory web` also works, but a browser can keep serving scripts it fetched earlier.

Open [Rough Cut locally](http://127.0.0.1:4187/). The static browser build needs no package installation or bundling step. The animated Joe opening finishes automatically; after its first moment Enter, Space or Escape skips it. The separate illustrated chapter stories retain their own skip controls.

Use the main menu's Chapters view to select an earned chapter. New players begin with Night Order; each later route unlocks only after completing its prerequisite and continuing into it. Wins lead forward, losses retain retry, and earned chapters can be replayed from the menu. Continuing into a chapter you have already cleared starts it fresh. Direct entry pages enforce the same progression rules:

| Chapter | Local page | Objective and continuation |
| --- | --- | --- |
| Night Order | [index.html](http://127.0.0.1:4187/index.html) | Work three field checks at their stations while Joe closes in, then escape through the shed or drain. |
| The Back Nine | [back-nine.html](http://127.0.0.1:4187/back-nine.html) | Shed branch: reconnect both relays, reach the service garage and lock its shutter before Joe breaks the bollards; continue to The Final Cut. |
| Under the Green | [under-green.html](http://127.0.0.1:4187/under-green.html) | Drain branch: cross the water channels, open the north headgate, operate the pump bypass and close the keeper's sluice while the drain floods; continue to The Final Cut. |
| The Final Cut | [final-cut.html](http://127.0.0.1:4187/final-cut.html) | Prime the pump, bait Joe into smashing both Fairway Hydrants, sink his tractor in the flooded Nursery Swale, finish him on foot with three golf balls at the road gate and reach the public road. |

Night Order is one playable layout; the former rotating layouts and Overtime mode are retired and old records remain preserved. Playable implementation is separate from human acceptance and device qualification: none of the changes since November 17 has been played by a person yet.

On foot, defaults are WASD/arrows to move, mouse/drag to look, Shift to run, C to crouch, **Q for rear glance, R to Listen**, E to Use (also in The Back Nine, where Space only brakes), Escape to pause and F for fullscreen. Controllers pause with Start in every chapter. Illustrated story screens advance with your Use key. Controls can be remapped. Settings include a Brightness slider for dark scenes, and adding `?fps` to any page address shows the frame rate. Driving and chapter-specific actions are described in the [browser guide](web/README.md).

For Windows software-rendered Back Nine, run `Play Back Nine (Software).cmd` with Node.js and Chrome or Edge installed. It uses a separate browser profile and port 4188. See the [launcher instructions and measured limits](qa/back-nine-windows-software-2026-11-14.md).

## Joe's voice

Every line Joe speaks is one synthesized voice: [Kokoro](https://github.com/hexgrad/kokoro) v1.0 `am_puck`, slowed and pitched down. ElevenLabs and Windows speech synthesis are no longer used. See the [development guide](docs/development.md#joes-recorded-voice) to rebuild the clips.

## Development and verification

Start with the [development guide](docs/development.md) for source ownership, test commands, tool dependencies and deployment. The [documentation index](docs/README.md) separates current references from dated designs, test reports and historical notes.

The static release verifier passes and gates every deploy, and a PR workflow runs 14 checks on every pull request; all pass. Some older focused checks outside that workflow fail; they are listed in the [current state report](qa/current-state-2026-12-04.md#checks).

## Repository map

| Location | Purpose |
| --- | --- |
| `web/` | Current static browser game, vendored Three.js, runtime art and chapter entry pages. |
| `game/` | Separate Godot 4.3 opening/menu prototype; see its [README](game/README.md). |
| `assets/`, `art-source/` | Source artwork, editable models, prompts and preparation inputs. |
| `design/` | Design contracts, authoring guides, reviews and implementation ledgers. |
| `docs/` | Current guides, original blueprint, historical checklist and README archives. |
| `tools/` | Asset generation, simulations, browser checks and profiling utilities. |
| `qa/` | Dated evidence and qualification limits. |
| `output/`, `builds/` | Local generated evidence and packaged builds; ignored by Git. |
| `progress.md`, `web/progress.md` | Historical work logs, not current setup instructions. |

Previous detailed README notes are preserved in the [root archive](docs/history/root-readme-before-2026-11-15.md) and [browser archive](docs/history/web-readme-before-2026-11-15.md).
