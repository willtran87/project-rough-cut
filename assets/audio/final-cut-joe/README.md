# Final Cut — Joe's lines

Joe's 31 Final Cut lines are written in `script.json`, each with a priority, an expiry window and two flags: `essential` and `radio`. The lines are spoken by the same synthetic Kokoro v1.0 voice Joe uses in every chapter (stock `am_puck` at 0.85 speed, pitched down, with exclamations read flat). They are not a cloned voice or a human recording, and the game never calls a speech service at runtime.

Build from the repository root with:

```sh
node tools/build-joe-voice.mjs --kokoro --final-cut         # voice lines that have no clip yet
node tools/build-joe-voice.mjs --kokoro --final-cut --all   # re-voice every line
```

The build needs a local Kokoro install and FFmpeg/ffprobe on PATH. Kokoro is looked for under `~/.cache/kokoro`: a `venv` with `kokoro_onnx`, plus `kokoro-v1.0.onnx` and `voices-v1.0.bin`. `KOKORO_PYTHON`, `KOKORO_MODEL` and `KOKORO_VOICES` override those paths. The build:

- encodes 48 kbit/s mono Ogg Opus clips into `web/assets/audio/final-cut-joe/`, named by line id;
- rewrites `web/final-cut-dialogue-lines.js` with each line's text, measured duration and playback policy.

A clip that is not rebuilt keeps its stored duration. A clip is named by its id, not its text, so after changing a line's text re-voice it with `--all`.

## What Joe says

| Moment | Lines | Where the voice comes from |
| --- | --- | --- |
| The hunt | `opening`, `missed`, `distraction`, `blocked`, `valve`, `slip`, `blackout`, `cab-hit`, `mired-first`, `mired-second`, `bogging` | The cab |
| The finisher | `taunt-1` to `taunt-10`, `struck-1` to `struck-3` | Joe, on foot |
| The radio epilogue | `aftermath-office-1` to `aftermath-office-4` | The walkie-talkie |
| The records | `board-override` (in person while Joe stands, otherwise radio), `records-filed`, `records-kept` | The walkie-talkie, which keys up again if it had gone quiet |

`web/final-cut-drama.js` decides when Joe speaks:

- Optional lines wait while the cooldown runs, a message is on screen, or the player is aiming a ball or focusing. They expire rather than queue forever.
- Essential lines skip that wait.
- Danger cancels speech.
- A line can return after 45 seconds.
- The lines a save has heard survive retry and reload.

Web Audio plays at most one speech source at a time. A missing clip falls back to the caption alone.

`tools/verify-final-cut-drama-browser.cjs` checks browser decode, duration, signal, peak, pause and resume, source overlap, independence from mute and subtitles, and behaviour when a clip is missing. Nobody has yet listened to judge the performance or the final mix.
