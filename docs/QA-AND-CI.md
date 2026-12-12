# QA and CI — THE BOY WITHOUT MAGIC Ep01 (master upgrade)

Seat D deliverable. Scope: QA plan, quality presets, determinism and
performance budgets, render-pipeline design, and the honest limits of
software-WebGL CI. Companion files: `.github/workflows/qa.yml`,
`qa/check-static.mjs`, `qa/qa.mjs`. Nothing here changes `index.html`,
`render/render.mjs`, or `render-video.yml`.

Standing laws this design obeys: no local builds/tests/renders (GitHub
Actions is the only judge); rendered frames/video are CI artifacts only,
never committed; secret-scan before push is the coordinator's step.

## 1. What exists today (verified by reading the code)

- `index.html` — self-contained film + player. Three.js is inlined as a
  base64 `data:` script; the app is one classic inline script. Constants:
  `W=1920, H=1080, FPS=24, FRAMES=4320`, 36 beats × 120 frames, silent,
  burned-in/DOM subtitles from an 11-row `SUBS` table.
- Player contract: `#film` (WebGL) + `#grade` (2D overlay) canvases,
  `#subtitle` DOM bar, `#scrub` range 1..4320, transport
  (`#playBtn/#prevBtn/#nextBtn/#subBtn/#pngBtn`), mode buttons
  (`[data-mode=full|beat]`), 36 `.beat` buttons, `#srtBtn`, `#webmBtn`.
  **There is no JS seek API.** The only hooks are `#F####` in the URL hash
  on load and `window.__bwmShow()` (repaints the current frame). QA
  therefore drives the scrubber DOM: set `#scrub.value`, dispatch
  `input`; the handler pauses, hides the veil, and calls `show(frame)`
  synchronously.
- Software-renderer detection (`SOFT`): if the WebGL renderer string
  matches SwiftShader/llvmpipe/etc., shadows are disabled, the preview
  backing store is pinned to 960×540, and the WebM composite renders at
  1280×720 upscaled into the 1920×1080 output canvas. PNG export always
  forces a true 1920×1080 render. On real GPUs the preview backing is
  `clamp(cssWidth × min(dpr,1.75), 640, 1600)` wide, shadows on
  (moon light, 1024² shadow map, PCF).
- Scene load (current counts): rain 1500+1050+420 = **2970 instanced
  streaks** in 3 layers, 300 splash rings, ~170 aura particles per
  mage, dust systems of 90–420 points per set, 6 `InstancedMesh`es
  total, hundreds of ordinary meshes built through helpers/loops.
- `render/render.mjs` + `render-video.yml` (existing, untouched): CI
  drives the player's own "Render WebM" in headless Chromium
  (SwiftShader), then ffmpeg re-times by frame index to exact 24 fps,
  encodes H.264 CRF 19 + silent AAC, ffprobe-verifies
  duration/resolution/frame count (≥4200 of 4320) and non-blank stills,
  uploads the MP4 as an artifact. Push trigger is `main` only.
- Determinism evidence in code: no `Math.random` anywhere; all scatter
  uses a seeded `rng(seed)`; poses/rain/grade grain are pure functions
  of frame number (grain offset is `(f*137)%480, (f*89)%270`);
  `performance.now()` is used only for playback/render pacing, never
  for scene state.

### Found while designing QA: subtitle end-time drift

`subtitles.srt` and the page `SUBS` table agree on cue count, text, and
start times, but several end times differ by 0.1–0.3 s (cue 1: .srt
ends 3.5 s, page 3.8 s; cue 4: 19.5 vs 19.7; cue 8: 145.0 vs 144.9…).
So the burned-in line can outlive the .srt cue. QA asserts text exact,
starts ±0.05 s, ends ±0.40 s and prints every delta as a warning —
green on the known drift, loud about it. **Recommendation:** reconcile
(one source of truth; the player's own .srt download generates from
`SUBS`), then tighten the end tolerance to ±0.05 s.

## 2. QA plan: acceptance criteria → checks

| Acceptance criterion | Automatable check (in `qa.yml`) | Human-eye check |
| --- | --- | --- |
| Film loads, self-contained/offline | Static: no external `src`/`href`; browser: zero non-`file/data/blob` requests, zero console/page errors | Open offline on a real machine once per release |
| App + bundled Three.js intact | Static: `vm.Script` parse of extracted inline JS (hard fail) and decoded base64 bundle (warn-only; browser load is the proof) | — |
| Player controls complete | DOM: canvas laid out, scrub 1/4320/1, transport/export buttons, 2 mode buttons, 36 beats | Play/pause/step/CC/beat-jump feel; keyboard Space/←/→/R |
| Deterministic frame evaluation | Seek F565 & F2600: repeat seek, seek away, seek back — pixel hash (480×270 composite of `#film`+`#grade`) must be identical; away-frame hash must differ (stuck-scrubber guard) | Scrub back/forth across a beat boundary; no popping/resets |
| Every set/beat renders non-blank | 14 contact frames (below): luminance mean/std/max thresholds + screenshot each | Contact sheet review (composition, identity, continuity — §7) |
| Subtitles correct | Static: 11 cues, monotonic, 0–180 s, text/start/end vs page table; DOM: cue 1 at F48, none at F1000, cue 11 at F4300 | Legibility, safe margins, line breaks at 1080p; speaker/mouth sync |
| Exact timeline 4320f/24fps/180s/1080p | Existing render workflow: ffprobe duration/res/fps/frame count | Watch the MP4 end-to-end (voice-mix readiness) |
| Continuity (bandage from beat 18 on, watcher/chamber silhouettes only, Kael works no magic, violet = Lucien, pale-blue = fox/door) | Partial: contact frames F2120+ show bandage era; hash regression vs a blessed baseline (future, §5) | **Primary gate.** Story/continuity is a judgement call; CI cannot see it |
| Performance on target hardware | CI: seek+render ms per contact frame (regression signal only, SwiftShader) | Real-GPU playback smoothness on the user's PC; final visual verdict is the user's eyes |
| No frames/video in git | `.gitignore` blocks `*.png/*.mp4/*.webm`; QA/render upload artifacts only | Coordinator secret/artifact scan before push |

Contact frames (beat in brackets): F1 [1 Breakup], F320 [3 Question],
F565 [5 Choice], F940 [8 Break], F1020 [9 Memory], F1500 [13 Fox],
F2120 [18 Bandage], F2600 [22 Inscription], F2820 [24 Watcher],
F3060 [26 Passage], F3300 [28 Voice], F3780 [32 Chamber],
F4035 [34 Chamber Answers], F4319 [36, last frame before cut to black].
Chosen to cover every set (A bridge/castle, B market, C arch, D passage,
E door, F chamber) and every story turn, at 14 seeks instead of 4320.

Non-blank thresholds are deliberately low (std > 2.5, max ≥ 30,
mean > 1 on 0–255 luminance): F4035/F4319 are near-black by design. A
dead renderer yields std ≈ 0, so the check still bites.

## 3. The QA workflow (`qa.yml`) and its isolation

- Triggers: push to **`master-upgrade`** touching film/QA paths, plus
  `workflow_dispatch`. `render-video.yml` listens to `main`; the two
  cannot trigger, cancel, or queue behind each other. QA has its own
  concurrency group (`qa-master-upgrade`, cancel-in-progress) and
  `permissions: contents: read`.
- Steps: checkout → Node 20 → **static QA first** (seconds, no deps:
  syntax, contract, subtitles) → Playwright Chromium install (same
  approach as the render workflow: `npm install` +
  `npx playwright install --with-deps chromium`) → browser QA
  (`qa/qa.mjs`: load, controls, deterministic seek, subtitle DOM,
  contact frames) → best-effort ffmpeg `tile=4x4` contact sheet
  (warns, never fails QA; per-frame PNGs + `contact-sheet.html` are
  already captured) → artifact `ep01-qa-<run>` (`qa-output/`: frames,
  contact sheet, `report.json`, `summary.txt`), 14-day retention,
  uploaded even on failure. Summary also lands in the step summary.
- Budget: ~0.5 min setup, seconds static, 1–3 min browser install,
  1–2 min browser QA (20 seeks at 960×540 SwiftShader), seconds
  tile/upload. Target < 10 min; `timeout-minutes: 12` hard stop.
- When `master-upgrade` merges, retarget the branch trigger (or add
  `pull_request`) in a follow-up — intentionally not done now, so QA
  stays off `main` while the render run there is in progress.

Seek/hash mechanics worth knowing before debugging a red run:
the WebGL canvas has no `preserveDrawingBuffer`, so the hash composite
is drawn **in the same JS task** as the scrub dispatch, before
compositing can clear the buffer — the same pattern the player's PNG
export uses. Screenshots are `.stage` element captures after a double
`requestAnimationFrame`, so they include the DOM subtitle bar.

## 4. Quality presets (design)

One preset object, selected by renderer class + user choice, applied
through the knobs that already exist (`sizeRenderer`, `SOFT`,
`filmComposite.begin`, shadow toggle) plus count multipliers for
instanced systems. Presets must never change *what* a frame contains
story-wise — only sampling density — and the deterministic hash check
always runs at a fixed preset (Preview/SOFT) so hashes stay comparable.

| Knob | Preview (CI / weak GPU) | Standard (default playback) | Cinematic (strong GPU) | Final (render/export) |
| --- | --- | --- | --- | --- |
| Backing store | 960×540 fixed | clamp(css×dpr≤1.75, 640–1600) wide | css×dpr≤2, ≤1920 wide | 1920×1080 exact |
| Shadows | off | on, 1024² PCF | on, 2048² PCFSoft | on, 2048² PCFSoft |
| Rain streaks (of 2970) | 40% (~1190) | 100% | 100% + splash 100% | 100% |
| Splash rings (300) / dust / aura | 50% | 100% | 100% | 100% |
| Antialias | renderer default (on) | on | on | on (supersample 1.5× if budget allows) |
| Grade grain/vignette | on (cheap 2D) | on | on | on |
| Who picks it | auto when `SOFT` | auto otherwise | user toggle | export/render path only |

Notes: today the code hard-wires Preview-under-SOFT and
Standard-otherwise, and Final is split (PNG = true 1080p; WebM-under-SOFT
= 720p upscaled — see §6). Implementing presets = extracting those
constants into one table + a rain/dust count multiplier (instanced
meshes make this a `.count` change, but drop *which* instances must be
seeded-stable: take a prefix of the seeded array, never re-scatter).
Any preset change that alters Preview pixels invalidates hash baselines
and must be called out in the PR.

## 5. Deterministic frame evaluation — requirements

The film's core invariant: **frame N is a pure function of N** (plus
preset). Requirements for all future work:

1. No `Math.random`, `Date.now`, or wall-clock deltas in scene update;
   seeded `rng(seed)` with fixed seeds only. (Currently true; QA's
   hash check is the regression net, a grep in static QA is a cheap
   future addition.)
2. No accumulated state: animation from keyframe tracks of `f`, never
   integrated per-tick. Playback may skip frames; scrubbing must land
   exact. Physics/particles, if added, must be closed-form in `f` or
   re-simulated from a fixed origin.
3. Fixed evaluation order and float behaviour: same code path for
   play, scrub, PNG, and render (`show`/`renderFrame` today).
4. Grain/grade overlays keyed to `f`, not to time (true today).
5. Hash contract: QA hashes a 480×270 `#film`+`#grade` composite.
   Identical across seeks in one run (asserted now). Cross-run
   baseline hashes are a *future* option: bless `report.json` hashes
   into the repo only when the team wants pixel-regression gating —
   expect churn from any art change, SwiftShader version bumps, and
   font differences in burned subtitles (not in the hash composite,
   but in screenshots). Do not bless baselines from a single run.

## 6. Render pipeline — current shape and design

**Current:** realtime-paced capture. `renderWebM` composites each frame
to a 1920×1080 canvas, `captureStream(0)` + `track.requestFrame()`,
`MediaRecorder` VP8 @ 16 Mbps, paced by `sleepUntil(t0 + i/24s)`. If a
frame renders slower than 1/24 s (routine on SwiftShader), pacing
sleeps 0 and wall-clock drifts; the workflow re-times by frame index
with ffmpeg `setpts=N/(24*TB)`. This is correct **iff** exactly one
video frame is captured per `requestFrame()` — the ffprobe gate
(≥4200/4320) is the only guard, and it tolerates losing 120 frames
(5 s of film) silently. Under SOFT the 3D render is 1280×720 upscaled,
so the CI MP4 is not a true-1080p render; shadows are absent. It is a
timing/story proof, not the final master.

**Design (frame-stepped, chunked, resumable)** — for when the master
upgrade wants a trustworthy Final render:

1. **Frame-stepped capture, no realtime clock:** for each frame, seek
   (pure function of N), composite at Final preset, hand the frame to
   the encoder, await encoder backpressure. Options in order of
   preference: (a) WebCodecs `VideoEncoder` in-page → raw H.264/VP9
   chunks to Node, mux with ffmpeg; (b) PNG sequence via
   `canvas.toBlob` (simple, exact, but 4320 × ~1–3 MB and slow —
   acceptable for a one-off master, painful in CI); (c) current
   MediaRecorder path as fallback only.
2. **Chunk by beat** (36 × 120 frames): each chunk writes a manifest
   `{beat, first, last, frames, sha256 per frame or per chunk, preset,
   renderer string, git sha}`. Determinism makes chunks independently
   re-renderable and parallelisable across CI matrix jobs; assembly
   refuses missing/duplicate/mismatched chunks instead of trusting a
   frame count.
3. **Progress/error reporting:** one JSON line per chunk (and per
   120 frames within): `{frame, total, elapsedMs, etaMs}` to stdout;
   failures carry `{frame, stage: seek|composite|encode|mux, message}`.
   The existing render poll of `"Rendering F#### · %"` body text is the
   minimum viable version of this; keep the human string, add JSON.
4. **Recovery:** a failed chunk re-runs alone (deterministic seek makes
   it idempotent); assembly is a pure function of chunk manifests;
   partial artifacts upload on failure (`if: always()`) so a 100-minute
   run never loses everything to one bad frame. Encoder stalls get a
   per-frame watchdog timeout, not just the job timeout.
5. **Verification gate (tighten):** exact 4320 frames, 1920×1080,
   24/1 fps, 180.0 s ± 0.1, plus non-blank stills per set (reuse QA
   contact frames) — replacing the current ≥4200 tolerance once
   frame-stepped capture lands.
6. **Where Final runs:** CI SwiftShader can prove timing/story but not
   final pixels (§7). The true Final master belongs on a real GPU
   (user's PC, Vega 7) at Cinematic/Final preset; CI render remains
   the always-available proof. Never commit the output either way.

## 7. Performance budget and CI measurement

Budgets are guardrails for the master upgrade, sized from today's
scene; exceeding one needs a stated reason, not silence.

| Budget | Limit | How measured |
| --- | --- | --- |
| Visible draw calls / frame | ≤ 600 (hundreds today; instancing already used for rain/splash/windows/slabs/balusters) | `renderer.info.render.calls` after a seek — **not currently exposed**; add a read-only `window.__bwmStats()` hook in a future seat, then assert in `qa.mjs` |
| Triangles / frame | ≤ 1.5 M at Standard | `renderer.info.render.triangles`, same hook |
| Instanced particles (rain+splash+dust+aura) | ≤ 6000 total at Standard (today ≈ 2970+300+~940+170×mages) | Static count from code + stats hook |
| Frame eval (update+render) | ≤ 8 ms JS+GPU-submit on a mid GPU at Standard (24 fps film, 60 Hz UI headroom); CI proxy: seek+render median reported every run, investigate >2× regression vs recent runs | `qa.mjs` already times each seek's synchronous `show()`; report.json carries median/max |
| Memory | No per-frame allocation growth over 4320 frames (reuse vectors/geometries; watch `renderer.info.memory`) | Stats hook + heap snapshot across seeks (future) |
| CI QA wall time | < 10 min target, 12 min timeout | Workflow duration |
| CI full render | Existing 150 min timeout; chunked design should report per-beat times | Render workflow logs/manifests |

CI numbers are **regression signals, not device claims**: SwiftShader
rasterises on CPU, so absolute ms say nothing about a Vega 7. What CI
can honestly catch: order-of-magnitude blowups, accidental
per-frame re-creation of geometry/textures, draw-call explosions.

## 8. Honest limits of SwiftShader CI

- **No shadows** (disabled by `SOFT`), 960×540 preview / 720p-upscaled
  WebM: CI pixels are not final pixels. Lighting, shadow acne, and
  fine detail can only be judged on a real GPU.
- **Antialiasing and texture filtering** differ from hardware GL;
  edge shimmer and anisotropy behaviour won't reproduce.
- **Performance is not representative** (CPU rasteriser, shared CI
  cores): no fps claims, only regression deltas.
- **Fonts**: burned-in subtitle rendering uses `system-ui`; CI's font
  stack differs from the user's machine, so subtitle metrics in
  screenshots/artifacts are approximate.
- **MediaRecorder/VP8** behaviour under load (frame drops) is a CI
  artefact risk the current pipeline tolerates rather than eliminates
  (§6).
- What CI *does* prove well: code parses and runs, contract intact,
  determinism, subtitle data, timeline arithmetic, non-blank coverage
  of every set, and a watchable timing proof of the whole film.

## 9. Human-eye checklist (per master-upgrade PR)

From the QA artifact contact sheet + MP4, in order: F1 opening
composition; F320/F565 breakup acting and violet-only-on-Lucien;
F940 Kael alone scale; F1020 memory warmth vs rain palette; F1500 fox
readability/injury; F2120 bandage present (and in every later frame);
F2600 inscription legibility; F2820 watcher silhouette only; F3060
passage depth; F3300 door markings pale-blue, Kael not touching;
F3780/F4035 chamber crystal and dust; F4319 final composition before
black. Plus: character identity consistent across all 14, subtitle
legibility, no placeholder/T-pose/clipping frames. Any "looks wrong"
here outranks green CI.

## 10. Triage when QA goes red

| Symptom | Likely cause | First move |
| --- | --- | --- |
| Static: inline script syntax | Edit broke the app script | Fix syntax; line info in log |
| Static: bundle warn-only | Three.js re-bundle changed format | Confirm browser QA still loads; then decide |
| Static: subtitle drift/text | `SUBS` and `.srt` edited separately | Reconcile to one source (§1) |
| Browser: console errors | Runtime error on load/seek | Error text in log + `report.json` |
| Determinism hash mismatch | `Math.random`/time/state crept into update, or preset changed | Diff the two hashes' frames; grep update path |
| Away-frame hash equal | Scrub handler broken / frame stuck | Check `#scrub` listener, `show()` |
| Contact frame blank (std≈0) | Set failed to build, camera inside geometry, grade cut mis-timed | Screenshot in artifact shows which |
| Seek timeouts / job timeout | Scene got much heavier, or evaluate hung | `renderMs` trend in `report.json`; §7 budgets |
| Tile warning only | ffmpeg/glob hiccup | Frames + HTML sheet still in artifact; not a QA failure |
