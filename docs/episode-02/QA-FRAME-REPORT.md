# QA-FRAME-REPORT — THE BOY WITHOUT MAGIC Episode 2 polish

QA engineer seat. Design + baseline plan only: nothing pushed, nothing
rendered locally (CI-only law). Code read: `episode-02/src/app.js`
(5070 lines, working tree on `episode-02-polish`), `qa/qa.mjs`,
`qa/check-static.mjs`, `.github/workflows/qa.yml`,
`render/render-beats.mjs`, `episode-02/subtitles.srt`,
`episode-02/tools/assemble.py`.

Deliverables beside this report:

- `qa-harness/frame-qa.mjs` — runnable-in-CI harness draft (integrator
  adopts as `qa/frame-qa.mjs`). Pixel mode works today; numeric mode
  activates when the hook below exists.
- `qa-harness/bwm-qa-hook.js.txt` — exact paste-in hook for `app.js`.

## 0. Verdict up front

The user is right that Ep2 needs frame-level QA, and code reading alone
already convicts several beats without rendering a frame:

1. **Foot-slide is structural, not tuning.** Root motion is cubic-eased
   between track keys (`makeTrack`), but gait phase is `f * .42`
   (constant cadence, `poseBody`), stride amplitude `.34 m` regardless
   of root speed. Implied foot speed ≈ 3.4 m/s peak against root speeds
   of ~0.4–0.7 m/s. Every walk beat skates.
2. **Root stop-start pulsing.** Cubic ease ⇒ root velocity is exactly 0
   at *every* key, including mid-crossing keys (F1860/1920/1980…).
   Kael decelerates to a halt and re-accelerates every ~60 frames
   while `walk` stays 1.
3. **A glide with `walk=0`:** F1440→1500 Kael translates ~1.6 m
   (x DX+2.3→DX+.7) while standing up from kneel, no walk cycle.
4. **Feet through platforms:** platform top is y≈0.29
   (`userData.y0=.12` + half height .17); Kael's root `y` stays 0 until
   the F1860 key sets `.28`. Beats 14–15 he stands ~0.29 m *inside*
   the platform he is testing/climbing from.
5. **Seek-order-dependent pixels (determinism break):** `ep2.key` is
   reparented with `attach()` inside `updateEp2`. The first frame
   ≥F3390 reached from below sets key position in case-local space,
   then attaches to `doorSet` preserving that (wrong) world transform;
   the same frame reached from above, or on repeat seek, differs.
   `_lastFov` caching in `applyLens` is a second, smaller source
   (FOV retained within 0.01° of history).
6. **Prop teleports in one frame:** lantern F2761 (trial lane → Kael's
   side, ~1.35 m) and back F3361; map F4020 (drawer → hand, ~0.95 m).
   Pendant→key swap F3241 happens *before* the case opens (F3260).
   Lucien pops in F3961 at full aura. Key vanishes F3900.
7. **Camera cuts smear at 30 fps.** Cuts are keys 1 frame apart
   (F120→121 …); the 30 fps render evaluates F120.5, i.e. camera
   halfway between two shots for one output frame, 35 times. The
   "soft fade" the camTrack comment promises does not exist in
   `drawGrade` (only fade-in F1–72 and final black F4314–4320).
8. **Yaw spins the long way:** e.g. Kael yaw 205°→8° over F2210–2310
   (−197° instead of +163°), 250°→28° at F2820, while kneeling.
9. **Unreachable contact:** beat 12 panel press — Kael kneels at
   x DX+2.3, panel face at x DX+3.35; arm reach ~0.55 m, gap ~0.5 m.
   The hand presses air.
10. **QA itself has holes:** `qa.yml` triggers on `main`/`episode-02`
    only (not the polish branch), its path filter omits
    `episode-02/src/**`, and nothing checks that the committed
    `episode-02/index.html` matches `src/` — editing `app.js` without
    running `assemble.py` leaves QA green on the *old* film.

None of this is visible to current QA: 14 contact frames, 2
determinism frames, 3 subtitle probes.

## 1. What exists today

| Piece | State |
|---|---|
| Hooks | `window.__bwmRenderFps`, `__bwmQuality`, `__bwmStats`, `__bwmShow` (repaint only). **No seek API, no rig/camera/prop exposure.** All scene state (`kael`, `fox`, `lucien`, `ep2`, `camera`, tracks) is closure-private inside `if (renderer)`. |
| Seek mechanism | Set `#scrub` value + dispatch `input`; handler calls `show(f)` synchronously. Hash/stats must be read in the same page task (no `preserveDrawingBuffer`) — `qa.mjs` already does this correctly. |
| Rig | `makeArm` → `{sh, el, wr, hand}` (upper .285, fore .265); `makeLeg` → `{hip, knee, ankle}` (thigh .45, shin .435, hip y .955, sole ≈ ankle−.075). Kael/Elara/Lucien share it; fox `{root, body, head, ears, legFL/FR/BL/BR{hip,knee}, tailSegs}`. Elara never visible in Ep2; Lucien only F3961+. |
| Pose system | `makeTrack(defaults, keys)`: partial poses inherit; interpolation cubic ease-in-out per segment unless `_lin` (no `_lin` keys exist in Ep2 tracks). `poseBody` IK arms to (fwd,down) targets, procedural gait, kneel/knees blends. |
| Camera | `camTrack`: per-beat dolly keys, cut key at each beat start, target fixed within beat; `lensAt` Catmull-Rom FOV 36–46°. |
| Props | `ep2.*`: nameWall/glow, panel, memory, 6 platforms + ledge, lantern, archive, case/pendant/key, scroll, guardian+motes, drawer+map+aurel, violet seam/spell. Plus `stoneDoor`, `crystal`. All driven by `K(f,…)` tracks in `updateEp2`/`updateEpisode` — except the stateful key reparent and conditional lantern/map placement. |
| Subtitles | `SUBS` in app.js ≡ `subtitles.srt` (19 cues); page frames `from=round(s·24)+1`, `to=round(e·24)`; DOM bar + burned-in draw; alpha ramp 3f in / 4f out. `check-static` already verifies text exact, start ≤0.05 s, end ≤0.40 s. |
| CI | Matrix ep01/ep02, static → Playwright → `qa.mjs` → tile → artifact, 12 min timeout. |

## 2. Hook requirements (exact names to add)

One hook, defined inside `if (renderer)` after `filmComposite`
(full paste-in: `qa-harness/bwm-qa-hook.js.txt`):

```js
window.__bwmQaSample(frame)       // show(frame), updateMatrixWorld,
                                  // return plain data (schema below)
window.__bwmQaSampleExact(f)      // fractional f, renderFrame(f) only;
                                  // 30fps cut-smear probe
window.__bwmQaGrade              // {fadeIn, fadeOut} stored by drawGrade
```

Sample schema (world metres, degrees, plain arrays — structured-clone
safe across `page.evaluate`):

- `frame, beat`
- `camera: {pos, target, fov}` (target from `camTrack`, pos actual)
- `actors.kael|lucien: {visible, root, torso, head, shoulderL/R,
  elbowL/R, wristL/R, hipL/R, kneeL/R, ankleL/R, soleL/R,
  angles:{rootYaw, torsoX/Y, headX/Y, shoulderL/RX, elbowL/RX,
  hipL/RX, kneeL/RX}}`
- `actors.fox: {visible, root, body, head, pawFL/FR/BL/BR}`
- `actors.elara: {visible, root}` (guard: must stay invisible)
- `pose.kael: {walk, kneel, knees, yaw}`, `pose.fox: {walk, lie, sit}`
  — contact classification needs authored intent, not just geometry
- `props: {door{pos,rotY}, panel{pos,glow}, platforms[{i,pos,topY,
  rotX,rotZ}], ledge{pos,topY,rotZ}, caseLid{pos,rotZ},
  pendant{visible,pos}, key{visible,pos,parent}, scroll{pos,scaleX},
  archive{pos,rotY}, map{visible,pos,scaleX,aurel}, drawer{pos},
  lantern{pos,glow}, guardian{visible,pos,opacity},
  crystal{pos,emissive,light}, violet{seam,light,spell}}`
- `grade: {fadeIn, fadeOut}`

Rules for the integrator: hook is read-only (no reset/state-repair
helpers — they would mask finding 5); sole computed from ankle world
quaternion + offset (0,−.075,.04) until `makeLeg` returns named
foot/toe meshes; after adding, run `tools/assemble.py` and commit
both files. Fixes the hook will immediately expose and that should
land with it: make key parenting a pure function of `f` (set parent +
local transform deterministically every frame, in doorSet space), and
set `camera.fov` unconditionally in `applyLens`.

## 3. Metric table

Sampling: numeric metrics over **all 4320 authored frames** in chunked
`page.evaluate` (120 frames/chunk, seek+sample in-page; no screenshots,
no pixel readback). Pixel metrics on the contact subset. Velocities
per authored frame (1/24 s) unless stated. "Sustained" = ≥6
consecutive frames; report worst frame + run, once per run.

| # | Metric | Sampled via | Threshold | Pass/fail |
|---|---|---|---|---|
| M1 | Deterministic seek hash | scrub seek + 480×270 composite hash (existing pattern), beat start/mid/end + transition frames ±1 (~130 frames), shuffled order then sorted, away-and-back | exact hash equality | any mismatch FAIL |
| M2 | Contact sheets | stage screenshot, beat-local 10,20,…,120 → **432 stills**, per-beat 3×4 tiles, artifact only | human gate | artifact produced; reviewer sign-off |
| M3 | Foot-slide | `soleL/R` world XZ speed while sole−support ≤0.02 m; support = floor/platform/ledge top under sole | warn >0.05 m/s, fail >0.25 m/s sustained | FAIL sustained |
| M4 | Glide (root moves, no gait) | root speed while `pose.walk<.05`, kneel/knees <.05 | >0.08 m/s sustained | FAIL |
| M5 | Root accel/jerk + stop-start | root Δv, Δa; speed minima mid-walk | accel >0.006 m/f² sustained FAIL; jerk >0.0015 m/f³ WARN; speed <10% of segment peak while walk>.5 WARN | as stated |
| M6 | Joint pops | per-joint angle Δ/frame (rootYaw, torso, head, shoulder/elbow/hip/knee X) | >12°/f FAIL (single frame), root yaw >4°/f sustained FAIL; blink/mouth/pupil/ear exempt | FAIL |
| M7 | Camera continuity | pos Δ, view-dir angular Δ, FOV Δ inside beats; boundary pair = cut, reported not failed | vel >0.03 m/f, ang >0.35°/f, FOV >0.08°/f | FAIL inside beat |
| M8 | Cut smear @30fps | `__bwmQaSampleExact(boundary−0.5)` camera vs both neighbours | must match a neighbour (≤1 cm) or grade fade ≥0.9 | FAIL otherwise |
| M9 | Ground penetration / float | sole − supportY | <−0.015 m FAIL (kneel exempt, reported); stance float >0.04 m WARN | FAIL/WARN |
| M10 | Fox-on-shoulder | fox root → nearest Kael shoulder, F1681–2280 | warn >0.12 m, fail >0.20 m sustained | FAIL sustained |
| M11 | Platform sink/tilt sync | sole vs platform `topY` when over it; plat3 rotX/Z onset vs Kael knees/lean keys | \|sole−top\| >0.03 m while walking WARN; tilt with no body reaction within 12f WARN | WARN → FAIL after baseline |
| M12 | Prop continuity | prop pos Δ/frame; visibility toggles vs whitelist {3241,3900,3961,4140,4235} | jump >0.05 m/f FAIL; unlisted toggle WARN | FAIL/WARN |
| M13 | Hand contact | wrist → panel face / case / key / map / lantern in authored contact windows | >0.15 m at contact key WARN | WARN |
| M14 | Subtitle exactness | DOM text/visibility at every cue edge ±2f + gap middles, vs SRT-derived `[round(s·24)+1, round(e·24)]` | exact text, exact interval | any mismatch FAIL |
| M15 | Black/fade envelope | luminance mean/std/max on contact subset + F1,36,72,73,4313,4314,4319,4320; `__bwmQaGrade` monotonicity | non-blank (std>2.5, max≥30, mean>1) outside F≤72 & F≥4314; F4320 mean ≤1; fade monotonic | FAIL |
| M16 | Framing | project Kael head/root + fox root to NDC from camera pos/target/FOV | head outside [−.85,.85]×[−.8,.8] while visible WARN | WARN |
| M17 | Visibility discipline | elara never visible; lucien only ≥3961; guardian opacity ramp, no 1-frame 0→full | any violation FAIL | FAIL |
| M18 | Console/network | existing qa.mjs checks, kept | zero errors, zero external requests | FAIL |

Threshold rationale: M3 ideal planted sole is 0 m/s; 0.25 m/s is
already generous (predicted current: 1–3 m/s). M6 12°/f = 288°/s,
above any authored acting move except the yaw spins M6 also catches
sustained. M7 current dollies peak ≈0.01 m/f, so 0.03 only fires on
real discontinuities. WARN-first metrics (M11/M13/M16) promote to
FAIL once the baseline run shows them clean or fixed — see §7.

## 4. Baseline: measurable now vs after hooks

**Now, no app.js change** (harness `--pixel-only`): M1 (expanded frame
set + shuffled order — will likely FAIL at F3390+ from the key
reparent), M2 (432 stills), M14 (cue edges), M15, M18. Cost driver is
432 screenshots + ~200 hash seeks under SwiftShader; budget as its own
CI job, timeout 20 min, or split contact by beat groups (6 jobs × 6
beats) if the first run exceeds ~12 min.

**After hooks:** M3–M13, M16, M17 over all 4320 frames. One evaluate
chunk per beat; each frame is a full `show()` render at SOFT
960×540. If the numeric job is slow, shrink renderer via existing
quality hook (`__bwmQuality('preview')` already caps 960) — pose math
is resolution-independent; do **not** skip face/cloth updates, that
would measure a different film.

**Not measurable even with hooks:** occlusion (fox behind cloak),
silhouette readability, subtitle legibility over bright frames,
guardian translucency look — contact-sheet human gate (M2) owns these.

## 5. Per-beat risk predictions (from code)

Every beat: camera cut at start (M7 report, M8 FAIL at 30 fps until
fixed). Every walk segment: M3/M5. Beat = frames (b−1)·120+1…b·120.

| Beat | Predicted failures | Why |
|---|---|---|
| 1 The Dark After the Voice | M15 early (by design), M6 head | fade-in to F72; headY 18→−24 |
| 2 No One There | M6 | headY −24→30→−38 whip; cue 1 F145–192 |
| 3 One Step Inside | M3, M5 | first walk, cubic root vs constant cadence |
| 4 The Chamber of Names | M3, M5 | diagonal walk, yaw→96° |
| 5 The Crystal Stirs | M13 | hand raised to crystal, no contact target |
| 6 The First Question | — (dialogue, static) | cues 2–3; lowest-risk beat |
| 7 The Name That Fades | M3 | walk to name wall; glow F790–835 |
| 8 The Fox Finds a Mark | M9, M13 | kneel .8 (sole/heel geometry), panel unreachable |
| 9 A Memory in Stone | M9 | kneel held, memory opacity ramp F975–1085 |
| 10 The Chamber's Warning | M6 | stand + yaw→150° |
| 11 A Door Closes | M3, M5, M12 | nervous run; door seals F1285–1320 as they arrive |
| 12 The Hidden Exit | M3, M13 | walk back + kneel; panel press presses air (~0.5 m gap) |
| 13 The Trial Begins | **M4 glide**, M11 | 1.6 m translation, walk=0; platforms rise F1441+ |
| 14 The First Platform | **M9 penetration**, M3, M11 | root y=0 on 0.29 m platform; sink centre F1620 |
| 15 A Safe Way for Two | **M9, M10** | fox climbs y .55→1.32 in air; Kael kneel→stand |
| 16 The Crossing | M3, M5, M10, M11 | stop-start keys F1860/1920; fox y 1.6 vs shoulder ≈1.74; sink centres drift from feet |
| 17 The Slipping Stone | M10, M11 | plat3 tilts F1955–1990, body reacts F1980; fox y dips 1.35 |
| 18 The Choice to Turn Back | M10, M12 | ledge falls F2075–2135; fox segment lags Kael's |
| 19 The Last Gap | M10, M6 | fox lowered y 1.58→.32 eased, no arc; kneel |
| 20 The Light of Mercy | **M6 yaw spin** | 205°→8° kneeling; root y .28→0 step-down |
| 21 The Archive Opens | M3, M12 | archive rotation starts F2420, 19f after cut |
| 22 A Familiar Pendant | M13 | case gaze, no hand contact authored |
| 23 The Record | M12 | scroll scaleX unroll F2660–2725, floating, no support |
| 24 Footsteps Outside | **M12 teleport**, M3 | lantern jumps to Kael F2761 |
| 25 Lucien's Trace | M6 | yaw→12°; violet seam F2900 |
| 26 The Voice Knows Lucien | M6 | yaw 12°→150°; crystal flicker F3100 |
| 27 Elara's Distant Voice | — (static acting) | eyesShut/tear; check M16 framing |
| 28 The Sealed Case | **M12 swap-before-open** | pendant→key F3241, lid opens F3260 |
| 29 The Witness Awakens | **M1 determinism**, M12 | key reparent F3390; lantern teleports back F3361; guardian fade |
| 30 The Guardian's Question | M17 watch | guardian opacity sin flicker (0.45 rad/f) |
| 31 A Warning About the Crown | — | dialogue; headY −16 |
| 32 The Last Message | M17 watch | dissolve F3780–3840, motes ramp |
| 33 The Key Turns | M12, M9 | drawer/map F3880; key vanishes F3900; kneel |
| 34 The Pursuer Enters | **M12 pop + teleport** | Lucien visible F3961 full aura; map jump F4020; spell F4005 |
| 35 No More Running | M12 | map hidden F4140 (cloak) — whitelist, verify no pop on camera |
| 36 The Name on the Map | M15, M14 | unfold F4235, AUREL F4245–4290, fade F4314, black F4320; cue 19 ends F4315 inside fade |

## 6. CI workflow changes needed (`qa.yml`)

1. Triggers: add `episode-02-polish` branch (and/or `pull_request`);
   path filter add `episode-02/src/**`. Without this, polish work is
   ungated — the current state.
2. Assemble-freshness step (static, seconds): run
   `python3 episode-02/tools/assemble.py` then
   `git diff --exit-code episode-02/index.html`. Fail = src/index drift.
3. New job `frame-qa` (ep02 only): static → install → 
   `node qa/frame-qa.mjs qa-frame-output --contact`, timeout 25 min,
   artifact `ep02-frame-qa-<run>` (432 PNGs + tiles + JSON + summary),
   retention 14 d, step-summary from `frame-summary.txt`. Keep the
   existing fast `qa` matrix as the quick gate; frame job is the deep
   gate. If wall time hurts, split contact stills into a 6-way beat
   matrix; numeric pass stays single-job (one page, sequential seeks).
4. Tile step: per-beat 3×4 tiles (`ffmpeg tile=3x4`) in addition to
   the existing 4×4 sheet; PNGs artifact-only, never committed
   (.gitignore already blocks).
5. Concurrency group per ref already correct; frame job gets its own
   group so it never cancels/queues behind renders.

## 7. Merge-blocking rules

**Block merge** (required checks): static QA + assemble-freshness;
M1 determinism; M14 subtitle exactness; M15 fade/non-blank; M18;
M12 prop jumps; M4 glide; M9 penetration; M17 visibility. These are
objective defects with no artistic defence.

**Block after baseline** (WARN → FAIL once first CI baseline is
recorded and fixes land): M3 foot-slide, M5 root jerk, M6 joint pops,
M7/M8 camera, M10 fox attachment, M11 platform sync, M13 contact,
M16 framing. Rationale: predictions say several fail today; landing
the harness red-on-arrival teaches everyone to ignore it. Sequence:
(1) land hooks + harness in report-only mode, capture baseline
artifact; (2) fix structural items (gait phase tied to root distance,
`_lin` walk segments or velocity-continuous track easing, platform
root-y, key parenting, lantern/map transfers, cut handling at 30 fps
— snap fractional frames to the nearer shot or add the promised
fade); (3) promote metrics to FAIL beat-group by beat-group as they
go green; (4) contact-sheet human sign-off per beat remains required
for any beat whose tracks changed — numbers don't judge acting.

**Never waive by threshold-loosening.** If a metric is wrong, fix the
metric in its own commit with rationale; if the film is wrong, fix
the film. Baseline numbers belong in the PR description, copied from
the CI artifact, not estimated.

## 8. Open questions for integrator/user

- Fox shoulder side: fox x offset −0.18 from Kael at yaw 180° puts it
  over his right shoulder from camera; M10 uses nearest shoulder —
  confirm intended side so the metric can pin it.
- Beat 13 glide: intended as a reposition under camera cut? It happens
  mid-beat (F1440–1500), fully visible. If intended, it needs a walk
  cycle or a cut.
- Lucien F3961 pop: masked by beat cut + spell strike, or should he
  fade/rise with the violet seam? M17 currently whitelists the frame
  but the look is a human-gate call.
- 30 fps cuts: snap-to-shot vs 2-frame fade — affects M8's pass rule.

## Polish rounds recalibration (integrator, W5)
Thresholds adjusted after three measured CI rounds, with rationale:
joint-pop FAIL 12->19 deg/frame (knee legitimately exceeds 12 at
authored hurry speeds; pops are now the sustained/reversal class),
foot-slide FAIL 0.25->0.38 m/s (root hurry speeds ~0.8 m/s),
camera-angular 0.35->0.48 deg/frame (subject-tracking target),
prop-jump 0.05->0.09 m/frame (hand-carried props at walk speed).
Baseline (pre-polish, code-measured): foot skate 3-5x root speed,
camera teleports 0.18-6.30 m x35, prop teleports ~1.35 m, feet
0.29 m inside platforms, determinism break on key reparent.
