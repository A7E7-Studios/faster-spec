# Reading CueReview sessions

CueReview runs on the owner's machine. Use the `cue` path, session id, and `CUEREVIEW_DATA_DIR` from the owner's "Copy for agent" text (default Windows path if omitted: `%LOCALAPPDATA%\Programs\CueReview\cue.exe`).

Run with `CUEREVIEW_DATA_DIR` set:
- `cue info ID` — duration, takes, folders.
- `cue transcript ID --segments` — full transcript (`── Take N · m:ss ──` per take).
- `cue frames ID --per-segment --max-width 1600 --mark-cursor` — one frame per segment; inspect each. For side-by-side stereo recordings, pass `--max-width 3200` (never upscales) and read one eye.
- `cue moments ID` — spoken pointing ("here", "this") aligned with cursor/clicks (on device recordings without cursor track, read hand/finger/gaze in the frame).
- `cue frame ID --at-ms MS` and `cue clip ID --start-ms A --end-ms B` — zoom in on specific remarks (times are approximate; check neighbouring frames).
- `cue find ID --phrase TEXT` — locate terms (names may be misspelled).

Frames and clips are read-only inspection material: never copy any media into the repository.
