# THE BOY WITHOUT MAGIC Ep01 — Animation Engine / Acting / Interaction Spec (Wave 3)

**Deliverable:** implementable spec for the Wave 3 implementer. No code is changed
by this document. It is written against `index.html` app code (lines 381–5050),
`docs/AUDIT.md` (esp. A-03, A-07, A-08, A-18), `docs/CHARACTER-DESIGN.md`
(expression tables §7, identity/magic locks §0/§8), `docs/SHOT-LIST.md`
(65 shots, actions/expressions per shot) and `docs/QA-AND-CI.md`.

**Standing laws honoured throughout:** silent film — **no audio, ever** (voice is
added later by the user); mouth movement follows subtitle envelopes only;
subtitles carry **no speaker names**; 4320 frames / 24 fps / 180 s / 1920×1080 /
36 beats × 120 frames; Kael emits no magic in any beat (no aura, sparks, palm
glow, glowing eyes); violet is Lucien's alone; pale blue belongs to fox / door /
crystal; the watcher and chamber shadow are concealed silhouettes with no
expression system; every pose is a pure function of the integer frame number.

Units: 1 scene unit ≈ 1 m. Ground `y = 0` unless a stage ground function says
otherwise (§6.4). Characters are built facing +Z; `root.rotation.y` is yaw.
Angles in pose data are degrees where the existing vocabulary uses degrees
(`yaw`, `headY`, `torsoY`, `armRY`, `armLY`) and radians where it uses radians
(`lean`, `headX`, `headZ`, `torsoZ`, `wristR/L`, `armOut`) — Wave 3 must not
silently change either convention; new channels state their unit in §3.3.

---

## 0. Design decisions in one page

1. **One director.** The legacy beat-1 system (`kaelState`/`elaraState`/
   `lucienState` → `poseKael`/`poseElara`/`poseLucien` + `cameraAt3D`) is
   transcribed into the generic track vocabulary and deleted. `updateScene`
   loses its `f <= 120` branch. There is exactly one pose pipeline for
   F0001–F4320 (§2).
2. **Tracks become splines with authored segment modes.** `makeTrack` is
   replaced by `makeTrack2`: per-segment interpolation mode (`spline` default,
   named `ease:*`, `hold`, `cut`), Catmull-Rom/Hermite tangents for continuous
   motion, monotonic clamping for bounded channels, angle unwrapping for yaw,
   and explicit channel resets at cuts so sticky-field inheritance can no
   longer leak across a teleport (§4).
3. **Acting is layered, not keyframed flat.** Final pose =
   base track → locomotion state machine → emotion/expression preset offset →
   action/contact IK → secondary motion → face. State machines are
   *compiled from the timeline* (state is a pure function of frame), never
   runtime-accumulated (§5).
4. **Locomotion is distance-driven with planted feet.** Gait phase comes from
   root-path arc length; footfalls are precomputed world-space placements at
   load; stance feet are fixed in world space; swing feet follow Hermite arcs
   with heel-toe pitch. Foot sliding becomes structurally impossible rather
   than tuned away (§6). This closes A-07.
5. **Contacts are constraints, not coincidences.** Named anchors on rigs and
   props, a world-space two-bone IK solver with pole vectors and joint
   limits, shared contact points for hand-to-hand, and per-contact specs with
   approach / hold / release weights and distance tolerances (§8). This
   closes A-08.
6. **Whole-body emotion.** Every beat has an acting-chart row (§7.3):
   shoulders, head/gaze, breathing pattern, hand tension, pause placement.
   Face presets come from CHARACTER-DESIGN §7 at its amplitude law
   (Kael 100%, Elara ≈70% one channel leaking, Lucien ≈35%).
7. **Secondary motion is driven by body motion history**, sampled at
   `f − lag` (still a pure function of `f`), with damped settle after stops —
   not free-running sines (§9).
8. **Everything is measurable.** A read-only debug hook exposes root, foot,
   hand and contact-target world positions per frame so QA can assert
   foot-slide, hand-target distance, seam continuity and joint limits
   automatically (§11).

### 0.1 Conflicts found while writing this spec (need rulings, defaults stated)

| # | Conflict | Default adopted here |
|---|---|---|
| C-1 | Ribbon direction: SHOT-LIST B09-S3 says Elara gives/ties the ribbon and Kael's fingers close over it; CHARACTER-DESIGN §8.2 and the existing `ribbon` track (ends at Elara's head height, F1095–1130) say Kael offers it and it ends worn in Elara's hair. | **Kael offers → Elara takes → worn in her hair** (matches code + character lock). If the ruling flips, only §8.6.5's leader/follower swap; the constraint design is unchanged. |
| C-2 | AUDIT A-03 states Kael's root X snaps −0.765 → −0.88 at F121. Recomputing from code: legacy `kaelState.x` is still 0 at F120 (the 37 px half-step is F184–198, unreachable), so legacy root X at F120 is `KAEL_X = −0.88`, identical to the generic default. The real seam snaps are in **arm reach, head cheat and pupil sign** (§2.2), not root X. | Spec uses recomputed F120 values (§2.2 table). The seam is still P0; its location is corrected so the implementer fixes the right channels. |
| C-3 | SHOT-LIST B24-S1 keeps Kael/fox tiny below the watcher; code hides them for the whole watcher beat (`updateEpisode` visibility) and CHARACTER-DESIGN §8.4 checks "Kael/fox hidden". | **Hidden** (code + character doc). Acting chart beat 24 is watcher-only. |
| C-4 | Subtitle end times: `SUBS` in code vs repo `subtitles.srt` differ on 10/11 lines (A-05). | Mouth follows **`SUBS`** (what is displayed/burned in). Reconciling the `.srt` is Wave 6; when it lands, mouth timing follows automatically because both read `SUBS` (§7.5). |
| C-5 | SHOT-LIST lens/focus language vs fixed 40° FOV camera (A-13). | Out of Wave 3 scope (Wave 5). Wave 3 only guarantees head-cheat/gaze behaviour does not *depend* on a specific lens (§7.4). |

---

## 1. Current system inventory (what exists, traced)

### 1.1 The two acting systems

`updateScene(f)` (4510) dispatches:

- `f <= 120` — legacy: `kaelState` (531) / `elaraState` (574) /
  `lucienState` (608) return per-character state objects built from `K()`
  tracks, several in 2D production pixels converted by `PX = 0.0031` (642);
  `poseKael` (2911) / `poseElara` (2962) / `poseLucien` (3026) apply them with
  many additional inline `K()` tracks (root yaw, head cheat, wrist, leg
  targets); camera from `cameraAt3D` (4493) using Catmull-Rom `KC` (621).
  `updateScene` overwrites `ks.mouth = mouthFor(f,"kael")` and `es.mouth = 0`,
  so the hand-authored mouth data (`kaelState.mouth` keys, `ELARA_MOUTH`,
  `KAEL2_MOUTH`, `mouthAt` 517–527) never reaches the screen.
- `f > 120` — generic director: `updateEpisode` (4403) evaluates
  `kaelTrack` (91 keys, 4013), `elaraTrack` (24, 4146), `lucienTrack` (10,
  4184), `foxTrack` (37, 4204), `camTrack` (79, 4249) via `makeTrack` (3865),
  then `poseKaelG`/`poseElaraG`/`poseLucienG` → `poseBody` (3889) +
  `faceOf` (3934), and `poseFox` (3808).

Dead or unreachable today (delete or revive deliberately in Wave 3, §2.4):
`KL` (407, never called), `easeInOut` (394, never called), `ELARA_MOUTH`,
`KAEL2_MOUTH`, `mouthAt`, Kael state fields `ex, ey, handAng, handWater`,
Elara field `violet`, all legacy keys past F240, legacy blink frames past
F120, `chinDrop` window F158–192, `BURSTS` footstep events past beat 2
(only F7/94/107/198/225/237 exist; later walking has none).

### 1.2 Interpolation primitives today

| Primitive | Where | Behaviour | Problem |
|---|---|---|---|
| `K(f, keys)` | 396 | Piecewise smoothstep `ss` between `[frame, value]` keys | Velocity = 0 at **every** key → ease pulsing; used for props, env, legacy acting |
| `KL(f, keys)` | 407 | Linear | Dead code |
| `KC(f, keys)` | 621 | Catmull-Rom/Hermite, frame-scaled tangents | Only used by legacy camera; the one good spline in the file |
| `makeTrack(defaults, keys)` | 3865 | Partial poses pre-merged cumulatively ("sticky": omitted field inherits last value forever); segment eased with `ss` unless destination key has `_lin`; linear scan; fresh object per call | Zero velocity at every key; sticky leaks across cuts/teleports; `_lin` itself merged and interpolated as a number; non-numeric fields jump for the whole segment |
| `ss(t)` | 393 | Smoothstep | Fine as an easing, wrong as the only interpolation |
| `blink` / `blinkEvery` | 427 / 509 | Hand-placed frames (legacy) / fixed 89-frame metronome (generic), 3-frame dip to 0.06 | Periodic, identical rhythm for all humans (A-10) |
| `mouthFor(f, who)` | 497 | Sine syllable pulses + fixed pause dip at 34% of every line | Same shape every line; no rounding/jaw; ignores punctuation |

### 1.3 Pose application today

- `poseBody(f, rig, p, o)` (3889): root position/yaw, torso lean/twist,
  chest breath scale (fixed period per character: Kael 3.6 s, Elara 4.2 s,
  Lucien 5.2 s), head rotation, arms via nested `arm()` → `poseLimb`
  (2335, sagittal two-bone IK from `(forward, down)` reach targets, clamped
  reach `.12 … (l1+l2)*.995`, fixed bend sign), legs as standing targets
  blended toward kneel/knees targets plus the frame-phased walk
  (`phase = f*.42 + o.phase`, swing ±.34, lift .13, bob .028, arm swing
  ±.17 — A-07). Shoulder height is posed by overwriting `a.sh.position.y`.
- `poseHand(hand, curl, spread)` (2241): one curl drives all 12 finger
  joints with per-finger lag `[0,.06,.14,.24]`, one spread fans them, thumb
  coupled. No per-finger control, no grip aperture.
- `flatFoot(leg, heel)` (2907): ankle cancels hip+knee pitch plus heel lift.
- `faceOf(f, p, who, off)` (3934): maps pose face fields + `mouthFor` +
  laugh envelope + `blinkEvery(f, off, 89)` into `face.draw(p)` parameters
  (`open, pupilX, gazeY, mouth, round, browLift, browKnit, sad, tear,
  cheekDrop, chinDrop, pain`). Note `chinDrop` is never set by `faceOf`.
- `poseFox(f, p)` (3808): lie/sit/walk blends, tremble, ear fold, tail wave,
  injured-leg carry (`paw`), bandage boolean `f >= 2072` (A-18 pop), glow.
  Fox gait phase is `f*.62` — also frame-phased.
- Secondary: `waveCloth` (2184), `waveSkirt` (2885), `swayLocks` (2901) —
  summed sines of `f`, amplitudes authored per call site; no lag state, so
  cloth cannot settle after a stop.
- Props in `updateEpisode` (4428–4478): `ribbon`, `trapBranch`,
  inscription glow, door, crystal, watcher — all independent `K()` tracks,
  none constrained to hands (A-08).

### 1.4 Rig facts Wave 3 must respect (Wave 2 owns changes)

- No skeleton/skinning; hand-built `THREE.Group` hierarchies. Return-object
  API per AUDIT §4.4 must be preserved (`kael/elara/lucien/fox` field names).
- Arm segments .285/.265, leg segments .45/.435, identical for all humans;
  only radii, `shoulderW` (.208/.178/.218), hip width and root scale
  (1 / .975 / 1.045) differ. `poseLimb` call sites repeat the literals.
- Torso pivot y .96/.98/.99; head group at torso +.565/.565/.585; hips,
  skirt and coat skirt attach to **root**, not torso (A-09 shear on deep
  lean/kneel). Kneeling is root-Y drop (−.47/−.53) + leg-target blend.
- Fox: `root → body → head`, ears, 5-segment tail, 4 legs
  (`legFL/legFR/legBL/legBR`, each `{hip, knee}`), bandage group on
  `legFR.knee`. Injured leg is **front-right** (`legFR`, local x > 0) in
  every beat; never swaps.
- Face plate: painted canvas, `face.draw(p)` repaints 512² every call
  (A-04). Wave 3 adds parameters only if Wave 2 adds them (`jaw`,
  `smileAsym` per CHARACTER-DESIGN §1.4); the acting spec below is written
  to work with or without them (values supplied, ignored if unsupported).


---

## 2. Unified acting system: replacing the dual systems (A-03)

### 2.1 Target architecture

One pipeline for every actor, every frame:

```
updateScene(f)
  └─ applyEnv(f)                         (unchanged, Wave 4/5 territory)
  └─ for each visible actor:
       pose  = actorTrack(f)             makeTrack2 spline evaluation (§4)
       pose  = applyLocomotion(f, pose)  gait / kneel / lie state machine (§5, §6)
       pose  = applyEmotion(f, pose)     expression preset + breath + tension (§7)
       applyBody(f, rig, pose)           root/torso/head/legs (poseBody successor)
       applyContacts(f, rig, pose)       world-space arm IK, grips, props (§8)
       applySecondary(f, rig, pose)      cloth/hair/tail/ears (§9)
       rig.head.face.draw(faceOf2(...))  face incl. blink/gaze/mouth (§7.4–7.5)
  └─ camera = camTrack(f)                (makeTrack2; Wave 5 owns lens language)
  └─ weather / grade                     (unchanged)
```

Order is load-bearing: contacts solve **after** torso/head placement (they
need world shoulder positions) and **before** secondary motion (cloth trails
the solved body). Props that are hand-driven (branch, ribbon, bandage strip)
are posed inside `applyContacts`, not in `updateEpisode`.

`updateEpisode` keeps: stage/visibility logic, watcher/chamber-shadow
placement, door/crystal/inscription environment animation, camera
application, `faceKey`/`charFill` placement. It loses: `ribbon` and
`trapBranch` transform tracks (move to §8), and the `f <= 120` special case
in `updateScene` (legacy branch deleted entirely; visibility for beat 1 is
the same rule as beats 2–6: all three humans visible, fox/watcher hidden).

### 2.2 The F120/F121 seam, recomputed (the lock to preserve)

SHOT-LIST locks the F120 hand composition and continuous dolly into B02.
Legacy values at F120 vs generic defaults at F121, from code:

| Channel | Legacy F120 | Generic F121 | Snap |
|---|---|---|---|
| Kael root | (−0.88, 0, 0), yaw 45° | (−0.88, 0, 0), yaw 46° | 1° |
| Kael torso/head | lean .089, torsoY 2°, torsoZ .035; headX .202, headY −15°, headZ .09 | lean .10, torsoY 2°, torsoZ 0; headX .20, headY −15°, headZ .08 | torsoZ .035 |
| **Kael armR reach** | fwd **.354**, down **.279** (from `wx/wy`), armRY 30°, wristR .56 | fwd **.20**, down **.40**, armRY 28°, wristR .50 | **hand drops ~19 cm in one frame** |
| Kael legs | R fwd .165, L fwd −.185, down .878 | R .15, L −.16, down .878 | ~2 cm |
| Kael face | wide .78, pupil +2, gaze 3.5, browL .20, browK .12, sad 1, tear 1 | wide .82, pupil +4, gaze 2, browL .25, browK .15, sad 1, tear 1 | small |
| Elara root | (.719, 0, −.06), yaw 72° | (.72, 0, −.06), yaw 68° | 4° |
| **Elara head** | absolute head yaw **50°** (`headAbs`, hg rel −22°), headX −.038 | hg rel headY **−44°** (absolute 24°), headX 0 | **face cheats 26° toward camera in one frame** |
| Elara armR/legs | fwd .035, down .495, armRY −6°; legs R .061 / L .168 | fwd .04, down .50, armRY −4°; legs .15 / −.16 (standing defaults) | left leg ~33 cm |
| Elara face | pupil **+5.5**, gaze −1, browK .26, sad −.08 | pupil **−5**, gaze +1, browK .30, sad −.05 | **pupil sign flip** |
| Lucien root | (1.46, 0, −.52), yaw −31° | (1.46, 0, −.52), yaw −32° | 1° |
| **Lucien armR** | fwd **.39**, down **.19**, armRY −34°, wristR −.42, curl .14, spread .88 (hand offered, palm up) | fwd **.16**, down **.40**, armRY −18°, wristR .12, curl .35, palm .25 | **offered hand collapses ~32 cm** |
| Lucien aura/palm | aura .95, palm .30 | aura .98, palm .25 | small |
| Camera | `cameraAt3D(120)` = (−.30, 1.66, 3.66) → (−.48, .98, 0) | `camTrack` F121 key identical | position continuous, **velocity not** (KC spline → smoothstep) |

Conclusion: root positions were already matched by the original author; the
visible pop is hands + Elara's head/pupils. Any "blend 110–130 between
systems" fix would smear the F120 lock; transcription (below) is correct.

### 2.3 Migration plan (beat 1 → unified tracks)

**Step 1 — Transcribe, don't reinterpret.** For each human, author new
track keys F1–F120 in the §3 vocabulary whose evaluated pose at every legacy
keyframe reproduces the legacy pose. Conversion formulas (from
`poseKael/poseElara/poseLucien`):

- Kael: `x = KAEL_X + st.x*PX` (st.x = 0 through F120), `yaw` from inline
  track, `lean = .035 + st.lean*1.55`, `headX = st.head*1.3 + .02`,
  `shoulder = st.shoulder*PX*.72`, armR `rF = (st.wx−16)*PX + .035`,
  `rD = (st.wy+434−st.shoulder)*PX`, `curlR = st.curl`,
  `spreadR = st.spread`, wrist/head/torso tracks copied verbatim;
  `palmLight` → **deleted** (reflected lantern light only; `poseKaelG`
  already forces `kael.palmGlow` opacity 0 — keep that invariant from F1).
- Elara: `x = ELARA_X + st.x*PX`, `z` from inline track, `yaw =
  lerp(−45, 72, st.turnBody)`, `headY = clamp(lerp(−33,50,st.turnHead) −
  yaw, −72, 72)` (preserve the camera cheat as data, §7.4), legs from
  `rfX/rfLift/lfX/lfLift` become **authored footstep placements** (§6.5),
  not reach targets; `brow` splits into `browL = max(0,brow)*.5`,
  `browK = max(0,−brow)*.85`; `gem` copied; `violet` deleted.
- Lucien: `yaw`, torso, head tracks copied; armR from `handRaise`:
  `rF = lerp(.03,.39,ss(raise))`, `rD = lerp(.5,.19,ss(raise))`,
  `armRY = lerp(−6,−34,ss(raise))`, `wristR = lerp(.1,−.42,raise)`,
  `curlR/spreadR` likewise; `aura` copied; `palm` from inline palm track;
  `eyes` → `wide = .74 + st.eyes*.3`.
- Camera: `cameraAt3D`'s six `KC` key lists become `camTrack` keys F1–F120
  verbatim (same frames/values); with spline interpolation (§4) velocity is
  then continuous across F120/F121 by construction. Delete `cameraAt3D`.
- Face: legacy blink frames ≤120 (Kael 17/84, Elara 31/100, Lucien 56)
  become entries in the seeded blink schedule (§7.4) as forced blinks;
  `cheekDrop`/`tear` tracks copied; mouth from `mouthFor` (already the
  live path) — the dead mouth arrays are deleted, not revived.

Key placement: union of legacy `K()` breakpoints ≤120 per character
(Kael ≈ 14 distinct frames, Elara ≈ 12, Lucien ≈ 8), then **verify by
sampling**: evaluated unified pose at F1/24/48/60/72/96/110/120 must match
legacy pose channels within 0.01 (positions/reach), 1° (angles), 0.05
(face scalars). This check is a one-time migration gate run in CI against a
frozen copy of the legacy functions in the QA harness — not shipped code.

**Step 2 — Re-anchor generic defaults.** `kaelTrack/elaraTrack/lucienTrack`
defaults become the F120 transcribed values (table §2.2, legacy column);
first key moves 121 → 1 (beat-1 keys), existing F121 `{}` key deleted, and
the next existing keys (152/205/240…) become spline targets. Elara's
`pupil` sign and `headY` cheat are then continuous; her F158 key
(`headY −26, pupil −2`) must be re-checked by eye — it was authored against
the snapped pose, so expect to retune beats 2–3 head/gaze keys. Same for
Lucien F210–240 (authored with collapsed hand; the offered hand now stays
offered, which is what SHOT-LIST B02-S2/B05 wants).

**Step 3 — Delete legacy.** Remove `kaelState, elaraState, lucienState,
poseKael, poseElara, poseLucien, cameraAt3D, ELARA_MOUTH, KAEL2_MOUTH,
mouthAt, blink` (superseded §7.4), `KL, easeInOut` (superseded §4.3),
`KAEL_X/ELARA_X/LUCIEN_X/LUCIEN_Z` (absorbed into track defaults), `PX`
(pixel scale; check no other user — `PX2` passage offset is unrelated and
stays). Fix stale comments ("same 240 frames" 637, "BEATS 2–36" 3099).
`KC` is not deleted: it becomes the spline core inside `makeTrack2` (§4.2).

**Step 4 — Prove the seam.** Contact strip F112–F128 (§11.2) + automated
velocity-continuity check (§11.3): no channel's per-frame delta at F121 may
exceed 2× its median delta over F110–F132 (cuts exempt; F121 is not a cut).

### 2.4 Keep / replace / delete (exact names)

| Disposition | Names |
|---|---|
| **Keep unchanged** | `clamp, lerp, ss, rng, beatOf, BEATS, SUBS, mouthFor` (extended §7.5, same name/signature), `poseLimb` (kept as sagittal solver; world solver added beside it §8.2), `flatFoot` (extended §6.3), `waveCloth, waveSkirt, swayLocks` (re-driven §9), `makeHand/makeArm/makeLeg/makeHead/makeFace` (Wave 2), cast IIFEs and return shapes, `stageAt, applyEnv`, `subtitleAt/Alpha`, player/export |
| **Replace** | `makeTrack` → `makeTrack2` (§4); `poseBody` → `applyBody` + locomotion/emotion layers (§5); `faceOf` → `faceOf2` (§7.4); `poseKaelG/poseElaraG/poseLucienG` → per-character secondary/face hooks inside unified pipeline; `poseFox` → fox state machine (§5.4, §6.6); `poseHand` → `poseHand2` (§8.3, old signature kept as wrapper); `blinkEvery` → blink schedule (§7.4); `humanBase` → `POSE_BASE` (§3.3); tracks `kaelTrack/elaraTrack/lucienTrack/foxTrack/camTrack` re-authored on `makeTrack2` (names kept) |
| **Delete** | `kaelState, elaraState, lucienState, poseKael, poseElara, poseLucien, cameraAt3D, ELARA_MOUTH, KAEL2_MOUTH, mouthAt, blink, KL, easeInOut, KAEL_X, ELARA_X, LUCIEN_X, LUCIEN_Z, PX` |
| **Add** | `EASE` library, `makeTrack2`, `channelClass`, `precomputeArcLength`, `planFootsteps`, `gaitPose`, `solveArmWorld`, `solveLegWorld`, `ANCHORS`/`addAnchors`, `CONTACTS` table + `applyContacts`, `breathPhase`, `blinkAt`, `gazeSolve`, `mouthShape` (extends `mouthFor`), `secondaryDrive`, `window.__bwmAnimDebug` (QA hook §11.3) |


---

## 3. Pose vocabulary v2

### 3.1 Principles

- One flat numeric pose object per actor (as today) — no nested objects in
  tracks, so spline evaluation stays a tight loop and QA can diff poses.
- Every channel has: default, unit, legal range, channel class (§4.4),
  and owning layer (track / locomotion / emotion / contact). A channel is
  written by exactly one layer; later layers read earlier results.
- Backward compatible names/units for all existing `humanBase` fields so
  existing keys (F121–4320) keep their meaning during re-authoring.

### 3.2 Existing channels (kept, from `humanBase` 4005)

`x,y,z` (m, root), `yaw` (deg), `lean` (rad), `headX/headZ` (rad),
`headY` (deg, relative to root), `torsoY` (deg), `torsoZ` (rad),
`shoulder` (m drop, both shoulders), `rF/rD/lF/lD` (m arm reach targets,
sagittal), `curlR/L, spreadR/L` (0–1), `armRY/armLY` (deg), `armOut` (rad),
`armSwing` (0–1 multiplier), `wristR/L` (rad), `kneel, knees` (0–1),
`walk` (0–1, becomes locomotion blend weight §5), face: `sad` (−1..1),
`browL, browK` (0–1), `wide` (lid openness), `pupil` (−7..7), `gaze`
(−4..5), `tear, pain, cheek, laugh, mouth0, eyesShut, round` (0–1),
effects: `gem, aura, palm` (0–1+). Fox: `x,y,z,yaw,lie,sit,walk,limp,
headX,headY,headZ,headLift,ear,tailCurl,tailUp,tremble,glow,paw,eyeOpen`.
Camera: `px,py,pz,tx,ty,tz`.

### 3.3 New channels

| Channel | Unit/range | Owner | Meaning |
|---|---|---|---|
| `pelvisY` | m, −.6..0 | locomotion | Root height offset from gait/kneel solver (replaces hard-coded −.47/−.53 drops; kneel targets feed it) |
| `pelvisRoll, pelvisYaw` | rad / deg | locomotion | Weight-transfer roll/yaw (§6.3); torso counter-rotates |
| `shoulderR, shoulderL` | m drop | emotion/contact | Per-shoulder drop; `shoulder` remains as common-mode added to both |
| `spineX, spineZ` | rad | emotion | Upper-spine curl/lateral beyond `lean` (fold, shield, exhaustion); applied to torso, head counter-compensates per §7.2 |
| `gait` | enum-as-number | track | Gait style id (§6.7 table); stepped at segment start, blended params |
| `stride` | m, .2–1.1 | track | Step length override; 0 = derive from style+speed |
| `stepW` | m | track | Step width override; 0 = style default |
| `tension` | 0–1 | emotion | Whole-body tension: finger curl floor, shoulder raise, breath shallowness, tremor gain |
| `tremor` | 0–1 | emotion | Hand/head micro-tremor amplitude (deterministic, §7.2) |
| `breathRate, breathDepth` | Hz / 0–1 | emotion | Breathing pattern (§7.2); phase from precomputed integral |
| `holdBreath` | 0–1 | emotion | Breath freeze weight (listening, fear, spell) |
| `gazeTX, gazeTY, gazeTZ` + `gazeW` | m world / 0–1 | track | Gaze target; `gazeW=0` falls back to `pupil/gaze/headY` authoring (§7.4) |
| `jaw, smileAsym` | 0–1 / −1..1 | emotion | New face params (CHARACTER-DESIGN §1.4); harmless if Wave 2 hasn't landed them |
| `contactR, contactL` | contact id or 0 | track | Which §8 contact drives each hand; stepped, weight via contact's own window |
| `reachAssist` | 0–1 | contact | How much torso lean/root shift may help an out-of-reach target (§8.2) |
| `foxJaw` | 0–1 | fox track | Muzzle jaw drop (whimper/pant); needs Wave 2 jaw pivot, else ignored |

`POSE_BASE` = `humanBase` values + defaults for the above
(`pelvisY 0, gait 0=idle, stride 0, tension .3, breathRate .26 (≈3.8 s),
breathDepth .5, gazeW 0, contactR/L 0, reachAssist .5`, rest 0).

### 3.4 Channel ownership rule (anti-sticky)

Track keys may only author track-owned channels. Locomotion/emotion/contact
channels are computed per frame and never stored in keys (except their
*drivers*: `walk, gait, stride, tension, breathRate…` which are track-owned
inputs). This kills the class of bug where a sticky `walk:1` or `knees:1`
leaks past a cut: §4.5 resets driver channels at cuts unless re-authored.

---

## 4. Interpolation: splines, easing, anticipation/settle

### 4.1 Segment modes

Each key may carry metadata (not merged into the pose):

```js
[frame, { ...partialPose }, { mode: "spline" | "ease:<name>" | "hold" | "cut",
                              tension: 0..1,        // spline tangent scale
                              reset: ["walk","knees"] // channels reset to base at this key
                            }]
```

Back-compat: `_lin: 1` in a key = `{mode:"ease:linear"}`; `_cut: 1` =
`{mode:"cut"}`. Existing 1-frame-apart key pairs (960→961, 1000→1001,
1040→1041, 3720→3721…) must be explicitly re-marked `cut` during
re-authoring; the track linter (§11.3) flags any ≤2-frame segment without a
mode. Mode applies to the segment **ending** at that key (as `_lin` does
today).

- `spline` (default): Hermite with Catmull-Rom tangents (§4.2). Continuous
  velocity through keys — dolly moves, walks, reaches, head turns.
- `ease:<name>`: zero/controlled endpoint velocity from the easing library
  (§4.3) — gestures that start/stop dead: hand offer, head snap, collapse,
  door-adjacent stillness.
- `hold`: value = previous key for the whole segment, step at the key.
  Pauses (§7.3) are authored as hold + anticipation, not as near-equal keys.
- `cut`: segment is 1 frame; value steps; tangents on both sides are
  one-sided (no velocity leak across the cut); `reset` list applied.

### 4.2 Spline core (generalised `KC`)

For channel value `v` with keys `(f0,v0) (f1,v1) (f2,v2) (f3,v3)`, segment
`f1→f2`, `t = (f−f1)/(f2−f1)`, `dt = f2−f1`:

```
m1 = tension * (v2 − v0) / max(1, f2 − f0) * dt      // per-frame slope × dt
m2 = tension * (v3 − v1) / max(1, f3 − f1) * dt
v(t) = (2t³−3t²+1)v1 + (t³−2t²+t)m1 + (−2t³+3t²)v2 + (t³−t²)m2
```

Rules: default `tension = 1` (true Catmull-Rom, as `KC`); `tension 0` =
smoothstep-equivalent Hermite (zero tangents) for authored stops inside a
spline run; end keys use one-sided tangents (`v0=v1` / `v3=v2`); across a
`cut`, neighbour keys are not used. Yaw-class channels unwrap neighbour
values to within ±180° of `v1` before tangent computation, result re-wrapped
only at application (`root.rotation.y`), never in stored pose (so arc-length
and velocity checks see continuity).

**Overshoot control by channel class** (§4.4): bounded channels clamp to
legal range after evaluation; monotonic-required channels (root position
along a walk, contact weights, `kneel/knees/lie/sit`, bandage progress)
additionally clamp to `[min(v1,v2), max(v1,v2)]` per segment — a spline must
never make Kael step backward mid-stride or un-kneel mid-collapse.
Free channels (head, torso, arm reach, face) may overshoot ≤15% of segment
delta; beyond that, clamp (prevents Catmull-Rom ringing on sparse keys).

### 4.3 Easing library (`EASE`)

All easings are functions `t∈[0,1] → [0,1]` (overshoot variants may exceed
briefly, bounded channels still clamp). Implement exactly these; no others
without adding them here first.

| Name | Formula | Use |
|---|---|---|
| `linear` | `t` | Constant-speed travel (existing `_lin` walks), camera tracking |
| `smooth` | `ss(t)` = t²(3−2t) | Default authored stop/start (today's behaviour) |
| `smoother` | t³(6t²−15t+10) | Long gentle moves: posture straighten B23, memory dissolve poses |
| `inCubic` | t³ | Acceleration into action: collapse B08, fox flinch B16, head snap B33 |
| `outCubic` | 1−(1−t)³ | Deceleration to rest: hand lowering B01, kneel settle |
| `inOutCubic` | standard | Deliberate gestures: offer hand B05, spell gesture B17 |
| `inQuart / outQuart` | t⁴ / 1−(1−t)⁴ | Heavy/slow: branch lift accel, door-shield raise |
| `anticipate` | `t<.25 ? −.18*ss(t/.25) : lerp(−.18,1,ss((t−.25)/.75))` re-normalised so endpoints 0/1* | Counter-move before main action when a separate anticipation key is impractical (rise B11/B25, turn B33) |
| `overshoot` | `1 + 2.2(t−1)³ + 1.2(t−1)²` (back-out, s≈1.2) | Follow-through past target: head lift, ear flick, ribbon settle |
| `settle` | `1 − exp(−5t)·cos(9t)` clamped ≥0 at t=0 | Damped settle: knees after step, fox head on palm, branch set-down |
| `snap` | `ss(clamp(t*1.6,0,1))` then hold | Fast move + held pause inside one segment: glance, pain flash |

\* `anticipate` as written starts at 0, dips to −.18 at t=.25, ends at 1.
It is only legal on free channels (never root/contact/bounded-monotonic).

**Anticipation / acceleration / deceleration / follow-through / settle —
authoring doctrine** (the five are key patterns, not just easings):

1. **Anticipation:** 4–10 frames of counter-motion before any action the
   audience must read: weight shift before a step (§6), shoulder dip before
   branch lift, head dip before head lift B11, hand pull-back before reach.
   Author as an explicit key (preferred) or `ease:anticipate`.
2. **Acceleration:** spline tangents carry it; where a move starts from
   stillness use `inCubic/inQuart` or tension-0 spline key at rest.
3. **Deceleration:** arrivals use `outCubic` or spline with reduced tension
   on the arrival key; a character never stops at full speed except on a
   cut or a freeze beat (B28 voice freeze is authored `hold`, deliberate).
4. **Follow-through:** secondary channels (hair, cloth, skirt, tail, ears,
   fingers, ribbon tails) lag the body via §9 history sampling; finger
   curl lags wrist by 2–3 frames (extend `poseHand` lag), head lags torso
   by 2 frames on turns (apply `headY` evaluated at `f−2` blended 50%).
5. **Settle:** after contact/stop, `ease:settle` on the settling channel or
   §9 damped oscillation; settle amplitude ≤ 3 cm / ≤ 3°, period 8–14
   frames, gone within 24 frames. Wet/heavy things (cloak, branch) settle
   slower and smaller than light things (ribbon, ears).

### 4.4 Channel classes

| Class | Channels | Interpolation rule |
|---|---|---|
| `root` | `x,y,z`, camera `px..tz` | Spline or linear; monotonic clamp per axis per segment; cuts reset arc length |
| `angle` | `yaw, headY, torsoY, armRY, armLY, pelvisYaw` | Spline with unwrap; overshoot ≤10% |
| `free` | `lean, headX, headZ, torsoZ, spineX/Z, rF/rD/lF/lD, wristR/L, armOut` | Spline/ease; overshoot ≤15% |
| `bounded` | `curl/spread, sad, browL/K, wide, tear, pain, cheek, laugh, mouth0, eyesShut, round, jaw, tension, tremor, holdBreath, gem, aura, palm, ear, tailCurl/Up, eyeOpen, glow` | Spline/ease + clamp to legal range |
| `mono` | `walk, kneel, knees, lie, sit, limp, paw, tremble` | Spline/ease + segment monotonic clamp |
| `step` | `gait, contactR, contactL` | Value steps at segment start; params blend (§5) |

### 4.5 Sticky-field fixes

- Defaults come from `POSE_BASE` + per-actor overrides; cumulative merge
  remains (authoring convenience) **but** every `cut` key must list
  `reset: [...]` for driver channels that must not leak (`walk, kneel,
  knees, lie, sit, laugh, eyesShut, contactR/L` at minimum). Linter
  verifies: at each cut, pose equals base+overrides except channels the cut
  key explicitly authors.
- Metadata (`mode/tension/reset/_lin/_cut`) is stripped before merge —
  fixes today's `_lin` being interpolated as a number.
- Non-numeric pose values are forbidden (linter); enums are numbers (§3.3).

### 4.6 Evaluation cost

Binary search segment (keys sorted, linter-checked), precomputed merged
key poses + per-segment mode/tension, evaluate into a **reused** pose object
per actor (no per-frame allocation; today's fresh object per call goes).
Tangents computed on the fly from neighbour keys (4 array reads/channel) —
no tangent storage needed. Budget §10.


---

## 5. Animation state machines and blending

### 5.1 Deterministic FSM doctrine

There is no runtime state. A "state machine" here is a **compiled timeline**:
authored state intervals with blend windows, evaluated as pure functions of
`f`. Implementation: each actor has a `STATES` table
`[fromFrame, toFrame, layer, stateId, blendInFrames]`; `stateWeights(f,
layer)` returns up to two `(stateId, weight)` pairs (current + blending-out)
with weights summing to 1, using `ss` over the blend window. Illegal
transitions are a lint error, not a runtime branch. Seeking into the middle
of a blend is exact.

Layers (evaluated in order, §2.1): **locomotion** (root/legs/pelvis),
**upper** (torso/arms/head action), **emotion** (face/shoulders/breath/
tension offsets), **contact** (hand constraints, §8), **secondary** (§9).
Blending masks: locomotion owns legs+pelvis; upper owns torso+arms+head
base; emotion adds offsets (never replaces); contact overrides the hand it
owns (weight §8.1) and may add reach-assist lean; secondary only displaces
cloth/hair/tail/ears/fingers-lag.

### 5.2 Human locomotion states

| State | Entry condition (authored) | Pose source | Blend in |
|---|---|---|---|
| `idle` | default | Standing targets (existing standR/L), weight-shift sway §7.2, breath | 12 f |
| `shift` | before step/turn | Pelvis translates toward stance foot, anticipation §6.5 | 6 f |
| `step` | single authored step (B06 half-step abort, B04 step back) | One footfall placement (§6.5), then idle | 4 f |
| `walk` | `walk>0` + root moving | Distance-driven gait (§6) | 8 f (first step is `shift`+half stride) |
| `stairs` | B12 descent | Step-to gait on stair ground function (§6.4/6.7) | 8 f |
| `kneel` | `kneel→1` | One-knee targets + pelvisY solver; foot/knee ground-clamped | 16 f |
| `knees` | `knees→1` | Both-knees (B08 break, B10 return); cloak pool secondary | 20 f |
| `rise` | kneel/knees → idle/walk | Hand-on-knee/ground contact (§8.6.9) + anticipation dip | 12 f |
| `crouch` | B21/B25 bandage check | Deep knee bend, heels up, pelvisY −.35 | 12 f |

Transitions allowed: idle↔shift↔step, idle→walk→idle (via final step §6.5),
walk↔stairs, idle/walk→kneel/knees/crouch→rise→idle/walk. Direct
knees→walk is illegal (must pass rise) — linter enforces; existing keys
that jump (e.g. Kael 1360 `knees:0` after descent keys) must gain explicit
rise intervals during re-authoring.

### 5.3 Human upper-body / emotion states

Upper states: `rest, reach, offer, holdHands, lift, wrap, gesture`
(spell), `shield, brush` (inscription), `tear` (cloak strip), `plant`
(hand on ground/wall), `carry` (none in Ep01 — reserved). Each maps to arm
reach targets and/or a §8 contact; state alone never moves a hand without
either track reach keys or a contact.

Emotion states are the CHARACTER-DESIGN §7 presets by name
(`neutral, happiness, sadness, fear, surprise, confusion, disappointment,
determination, breakdown, subtleSmile, crying, concentration`, plus
Elara `ambition`, Lucien `satisfaction`; `anger` presets exist on the sheet
but are **not used in Ep01** for any character — linter rejects them).
Emotion layer output = preset face scalars × amplitude law + shoulder/head
offsets from the preset table + breath/tension defaults (§7.3 overrides per
beat). Crossfade 12–24 frames (emotion changes slower than action);
pain flash (Elara F≈522) is the one legal 4-frame emotion spike.

### 5.4 Fox states

`trappedLie, lie, sit, stand, limpWalk, flinch, sniff, restHead, alert`.
Fox locomotion/emotion are one layer (quadruped): state drives body
height/pitch, ear, tail, tremble, injured-paw carriage (§6.6). `flinch`
(B16) is a 10-frame impulse state (inCubic out, settle back) layered over
`lie`. Watcher/chamber shadow: **no states** — stillness plus existing eye
opacity only; any sway beyond current ±.015 rad is forbidden.

### 5.5 Blending rules

- Weights always sum to 1 per layer; blend curve `ss`; blend windows from
  tables above unless the STATES row overrides.
- Root position is **never blended** between states (track owns root;
  locomotion adds only `pelvisY/Roll/Yaw` and leg targets). This prevents
  the classic blend foot-slide.
- Arm swing from gait is masked out per-arm when that arm is in a contact
  or upper state ≠ rest (joined hands B06, wall hand B12, shield B31).
- Head stabilisation (§6.3) applies after emotion head offsets, scaled by
  gait weight.

---

## 6. Distance-driven walk cycle (A-07)

### 6.1 Root path and arc length

At load, for each actor track, sample root `(x,y,z)` at every frame
1–4320 (4320×5 actors, trivial). Build `arc[f]` = cumulative horizontal
distance, **resetting at cuts** and at any frame where root jump > .5 m
(teleports: memory 961/1001/1041/1131, under 1371, passage 2881, door
3121/3721 — these must also be marked `cut`, §4.1). Root speed
`speed[f] = (arc[f+1]−arc[f−1]) / (2/24)` m/s, smoothed over 5 frames.
Gait phase is then a function of distance, not frame:

```
phase[f] = phase0 + 2π * (arc[f] − arc[f0]) / strideLength
```

where `strideLength` = 2 × step length (one full cycle, both feet) and
`f0` is the start of the current walk interval. Phase is precomputed into
a Float32Array per actor at load; seeking is exact; retiming root keys
automatically retimes legs (the A-07 fix).

**Authoring consequence:** root keys during walks must be `linear` or
spline-with-monotonic-clamp so speed is deliberate. Existing `_lin` walk
segments (Kael 1040/1412/2520/3120, Elara 720/1040, Lucien 720, fox
2465/2520/2945/3120) already do this; spline walk segments must be checked
for speed pulsing by the §11.3 speed-variance metric.

### 6.2 Footstep planning (world-space planting)

For each walk/stairs/step interval, precompute footfalls at load:

1. Step events occur when phase crosses multiples of π (half cycle),
   alternating feet; first step foot is authored per interval
   (`firstFoot: "R"|"L"`, default: foot opposite the shift direction).
2. Footfall target = root position at touchdown frame + heading ×
   (stepLength/2) + lateral × (±stepW/2), heading from root velocity
   (or yaw if speed < .05 m/s), then snapped to ground height (§6.4) and,
   on stairs, to the tread centre (§6.7).
3. Between footfalls: stance foot world position is **constant** (planted);
   swing foot follows Hermite from previous placement to next with height
   profile `lift * sin(π·u)^0.8`, `u` = swing progress, plus heel-toe
   pitch (§6.3). Double-support fraction per gait style (§6.7): both feet
   planted during overlap; root passes over them.
4. Legs solve via `solveLegWorld` (§8.2 leg variant): hip world position
   (root + pelvis offset, rotated by yaw+pelvisYaw) → foot target, pole =
   character forward. If reach exceeds leg length × .995, pelvisY lowers
   (crouch compensation) rather than stretching; if still unreachable,
   footfall is pulled toward root at plan time (planner asserts reach).
5. Start/stop: walk interval begins with `shift` (pelvis over stance foot,
   6 f), first step is half-length; ends with a closing step bringing feet
   to idle stance width, then `idle`. `walk` channel weight ramps the
   *amplitudes* (bob, swing, arm swing) but foot planting is binary per
   foot — a half-weighted planted foot still does not slide.

This replaces `poseBody`'s `standR/standL` sine targets during locomotion.
Idle/kneel/knees keep target-blend legs (feet stationary anyway), with
ground clamping (§6.4).

### 6.3 Gait pose details (per cycle, phase φ, φ=0 = right heel strike)

| Element | Curve | Notes |
|---|---|---|
| Foot pitch (heel-toe) | Heel strike: toe up +18°→ flat by φ=.15π; flat stance; heel rise from φ=.75π; toe-off pitch −35° at φ=π; swing dorsiflexion +10° mid-swing | Extends `flatFoot(leg, heel)` to `footPitch(leg, pitchRad)`; ankle = −(hip+knee) + pitch |
| Knee flexion | Loading response 18° at φ=.2π; stance extension ~5° mid-stance; swing peak 55–65° at φ=1.35π (foot clearance) | Comes from IK + foot height profile; verify, don't keyframe |
| Hip | Flexion +22° at strike → extension −12° at toe-off (scaled by stride/leg length) | From IK |
| Pelvis bob | `pelvisY = −bobAmp·(0.5−0.5·cos2φ)`, lowest at double support, highest mid-stance; bobAmp .02–.035 by style | Replaces `abs(sin)*.028` (wrong phase: today bob peaks at swing extremes) |
| Pelvis roll/yaw | Roll ±3–5° toward stance leg; yaw ±4–7° (stance side back) | Weight transfer; torso counter-yaws 60% |
| Lateral sway | Pelvis shifts ±.02–.03 m toward stance foot | Keeps COM over support; wider for exhausted/cautious |
| Arm counter-swing | Shoulder swing opposite same-side leg, amplitude .10–.20 m reach-equivalent, elbow bend increases on forward swing; masked per-arm by contacts | Replaces `sin(phase)*.17` with phase-locked, style-scaled version |
| Head stabilisation | Head pitch/roll counter pelvis bob/roll at 70–85% gain; gaze target (§7.4) holds eye line; residual bob ≤ .01 m at eye | Confident gaits stabilise more; exhausted less (head nod leaks) |
| Torso lean | Style base lean + speed term `+.03·speed` rad; grief adds spine curl (§7) | Never lean so far the face plate leaves camera cheat range |

### 6.4 Ground height function

`groundY(stage, x, z)`: bridge/memory/passage/door/chamber = 0;
under-bridge = .028 (floodwater surface; feet splash, not sink — boot sole
at water level, ripples are Wave 4); stairs (under set, local
x −4.9…−1.9, z −.75): tread `i` top y = `2.42 − i*.225 + .08` for
`i = clamp(round((x+4.9)/.3), 0, 10)` from `buildUnder` step boxes
(.42×.16×1.35 at `−4.9+i*.3, 2.42−i*.225, −.75`). Kael's descent root keys
(1371: y 2.62 → 1412: y 1.28 → 1440: y 0) must be re-authored so root y =
tread y + pelvis height; planner snaps feet to treads and derives pelvisY.
Foot penetration/float tolerance §11.3.

### 6.5 Single steps and turns

Authored `step` intervals (Elara B04 step back, Kael B06 aborted half-step,
fox look-back pause B25): one footfall placement authored as offset from
root; weight shift precedes lift by 4–6 frames; aborted step = foot lifts,
moves ≤60% of step length, returns to original placement (Kael B06: he
*almost* follows — the return is the acting). Turns in place (Elara B01
quarter-turn, couple B05→B06 turn, Kael B11/B33 turns): pivot on stance
foot (heel pivot, foot yaw follows root yaw with 3-frame lag), other foot
steps around; no root-yaw-only spinning with planted feet (current
behaviour — feet would screw into the stone).

### 6.6 Fox gait (quadruped, injured)

Lateral-sequence walk: footfall order LH → LF → RH → RF at phase offsets
0, .25, .5, .75 cycles. Distance-driven like humans (arc length from
`foxTrack`), stride ≈ .38 m at limp, .45 m alert. Injured `legFR`:
duty factor (stance fraction) .35 vs .6 healthy; step length 55% of
healthy; paw clearance +.04 m carry; body roll dips 4° and head bobs down
when FR would load (weight avoidance — the limp read); after bandaging
(B21+) duty .45, step 70%, dip 2.5° — **limp never reaches zero in Ep01**
(CHARACTER-DESIGN §5.1). Before bandaging while trapped (B13–B16) fox is
`trappedLie/flinch`, no gait. Tail counter-sways at cycle frequency,
ears stabilise gaze direction. Fox root speed from keys is slow
(lead-and-pause B21/B25): planner must handle speed → 0 pauses mid-interval
(phase freezes, feet stay planted, look-back head turn overlays).

### 6.7 Emotional gait variants

Speeds are consequences of root keys; the table gives step length/cadence
targets the root keys should be retimed to hit (cadence = speed/stepLength;
if root speed and step length disagree, step length wins and phase follows
distance — cadence floats). Retiming root keys to these targets is part of
Wave 3 re-authoring; do not stretch legs to match bad root timing.

| Variant | Who / beats | Step len | Cadence | Step width | Foot lift | Pelvis bob/roll | Torso/head | Arms | Double support |
|---|---|---|---|---|---|---|---|---|---|
| Confident departure | Elara+Lucien B06 (joined hands, phase-locked, §8.6.1) | .62 / .68 m | ~1.9 steps/s | .09 m | .05 m | .022 m / 3° | Lean .02, chin up, head stab 85% | Outer arms swing .10 m; joined arms still | 18% |
| Memory relaxed | Kael+Elara B09-S2 hand-in-hand | .55 m | ~1.7/s | .11 m | .06 m | .028 / 4° | Lean .05, heads turn to each other | Joined hands swing gently ±.06 m together | 22% |
| Grieving rooted | Kael B06–B07 (no travel) | — | — | stance .30 m | — | sway only | Lean .14→.18, head down | Arms dead, curl .6 | — |
| Exhausted shuffle | Kael B11 rise→B12 top, B21 follow | .34 m | ~1.4/s | .16 m | .025 m (toe drag risk: pitch +6° swing) | .015 / 6° | Lean .16 + spine curl, head nod leaks 40% | Swing .05 m, shoulders dropped .05 | 35% |
| Cautious descent | Kael B12 stairs | one tread (.30 m) step-to | ~0.8/s | .14 m | .09 m (tread clearance) | .02 / 5°, pelvis low | Lean .20, gaze at feet, head stab 50% | Left hand wall contact (§8.6.6), right arm balance out | 45% (both feet per tread) |
| Determined passage | Kael B25–B27, B32 approach | .58 m | ~1.8/s | .11 m | .05 m | .026 / 4° | Lean .05, shoulders level, head stab 80% | Swing .14 m, hands open | 20% |
| Fox limp lead | Fox B21, B25–B26 | .30 m (FR .17) | ~2.2/s with pauses | .13 m | .05 m (FR +.04 carry) | roll dip 2.5–4° | Head low, look-backs | — | FR duty .45 |
| Fox alert | Fox B27 sit→B30 retreat | .34 m | ~2.4/s short burst | .12 m | .06 m | minimal dip | Ears pricked, head up | — | FR duty .5 |

Kael posture arc (CHARACTER-DESIGN §2): lean .10–.16 + dropped shoulders
B01–B08 → folded B08 → upright lean ≤.05, shoulders level from B23. Gait
variant changes must read as that arc, not as speed changes alone.


---

## 7. Whole-body emotional acting

### 7.1 Emotion layer mechanics

Emotion state (§5.3) supplies: face preset (CHARACTER-DESIGN §7 tables —
browL/K, wide, gaze, sad, jaw, smileAsym, tear/pain), head pitch/yaw/roll
offsets, shoulder drop, lean offset. Beat chart (§7.3) overrides: breath
pattern, tension, tremor, pause placement, hand behaviour. Track face keys
remain as *accents* multiplied/added over the preset (existing keys were
authored as absolutes; during re-authoring, convert: preset = base, key =
delta — or keep absolutes and set preset weight 0 for that beat; do not
double-apply). Amplitude law: Kael 100%, Elara 70% one channel leaking,
Lucien 35% brow/lid only, mouth closed all episode (no subtitle line).

### 7.2 Breath, tension, tremor, weight shift (procedural life)

- **Breath:** phase from precomputed integral of `breathRate[f]` per actor
  (rate changes must not jump phase). Chest scale as today
  (`chestX + b*.007, chestZ + b*.014`, b = sin phase × depth) **plus**
  shoulder rise `−.008·b·depth`, head micro-nod `.01·b`, cloak/dress
  secondary coupling (§9). Patterns: `calm` .20 Hz depth .5 (Lucien .19 Hz
  ≈5.2 s), `normal` .26 Hz, `shallow` .38 Hz depth .3 (grief/fear),
  `sob` double-inhale (phase warp: two rises, one fall, period ~2.8 s,
  B08/B10), `held` (`holdBreath→1`: phase freezes at 70% inhale, chest
  still, tension rises — B11 listening, B17 spell, B28 voice, B36),
  `exertion` .45 Hz depth 1 (branch lift B15, then recovery decay 3 s),
  `laugh` .9 Hz depth .8 with head bob (B09), fox `pant/tremble-breath`
  1.7 s period as today scaled by tremble.
- **Tension** (0–1): finger curl floor `curl ≥ .15+.55·tension` when hand
  is free, shoulder raise `−.02·tension`, breath depth ×(1−.5·tension),
  blink rate ×(1−.4·tension). Release of tension is an acting beat
  (B16 hands withdraw, B19 smile, B23 straighten) — author tension keys,
  don't let it ride sticky.
- **Tremor:** deterministic sum of sines at 2.3/3.1 Hz (as legacy wrist
  tremor) × `tremor` × .004 m on wrist target, ×.15 on curl; fox tremble
  keeps current form. Tremor is emotion, not noise: Kael B03 waiting,
  B17 gesture, Elara B05 hesitation (fingers first), fox B13–B16.
- **Weight shift (idle life):** pelvis lateral sway period 7–11 s
  (seeded per actor), amplitude .01–.025 m by emotion (Lucien .005 —
  stillness is his design; Kael grief .02 slow; memory relaxed .015).
  Shift precedes any step/turn (§6.5). No character is ever statue-still
  except Lucien (nearly) and the watcher (absolutely).

### 7.3 The 36-beat acting chart

Face preset names = CHARACTER-DESIGN §7. Breath/tension values are targets
for track keys. "Pause" = authored hold where motion deliberately stops
(silent-film punctuation; subtitle timing §7.5).

| Beat | Who / preset | Shoulders · head/gaze | Breath · tension/tremor | Hands · pause |
|---|---|---|---|---|
| 1 Breakup begins | Kael sadness→crying; Elara neutral(mask); Lucien neutral | Kael drop .03, head toward Elara, cheat −15°; Elara turns away, head cheat holds face; Lucien still | Kael shallow, catch at reach peak; tension .6 | Kael reach hesitates F58–103, lowers to F120 **lock**; pause on lowered hand |
| 2 Elara's answer | Elara ambition; Kael sadness; Lucien satisfaction micro | Elara chin up, gaze averted→Lucien glance F205; Kael head lifts hope | Elara controlled calm; Kael held during her line | No contact; F240 hands-not-touching gap held 12 f |
| 3 The question | Kael crying; couple soft bg | Brows centre-up, head shake small on "ever", gaze locked on Elara | Breath breaks mid-line; tremor .3 waiting | Hand half-raises, stops himself; slow blink withheld then released F340s |
| 4 Final answer | Elara subtleSmile(cold); Kael disappointment | Elara meets eyes first time, step back; Kael gaze drops at line end | Kael exhale collapse; tension .8→.4 numb | Kael hand opens/closes once (curl .7→.2→.6) |
| 5 The choice | Lucien determination; Elara confusion→ambition; Kael sadness | Lucien head tilt to hand; Elara gaze hand→Lucien→hand | Elara held breath during hesitation, exhale on contact | Offer/hesitate/tremble fingers; hands meet ~F565 (§8.6.1); pause 8 f joined |
| 6 Walk away | Couple ambition/satisfaction; Kael sadness | Profiles averted, no look back; Kael rooted, head tracks them | Kael shallow, stops breathing as they pass | Joined hands held walking; Kael aborted half-step (§6.5) |
| 7 Empty bridge | Kael sadness | Small in frame, head bowed .36, sway | Sob pattern begins, distant thunder no flinch (numb) | Arms dead; long pause — stillness is the beat |
| 8 The break | Kael breakdown | Fold: lean .62–.68, knees, head +23°, eyes shut .8 | Sob, shaking breath; tension collapses .2 | Hand plants on stone (§8.6.9), fingers spread then curl; settle |
| 9 Memory | Both happiness | Lean in, heads tilt toward each other, gaze mutual | Laugh breath; tension .1 | Sleeve touch, hand-in-hand stroll, ribbon exchange (§8.6.5) |
| 10 Memory fades | Happiness→sadness; Kael crying | Motion eases to stop, eyes close→open on bridge | Laugh dies to held, tear in rain | Return to exact F960 pose F1131; pause before eyes open |
| 11 Sound below | Kael surprise→concentration | Freeze, head lifts, gaze to stairway, ear-side turn | Held breath, then decision inhale | Hand pushes off stone, rise with anticipation dip |
| 12 Descent | Kael concentration | Gaze at feet, head stab 50% | Shallow careful; tension .5 | Left hand wall slide (§8.6.6), tests each tread, pause mid-stair |
| 13 Small creature | Fox fear; Kael surprise→concentration soft | Kael stops, lowers self, gaze down-R to fox; fox ears flat | Kael breath slows deliberately; fox tremble 1 | Hands open, visible, low; gap held |
| 14 Gentle approach | Kael subtleSmile-soft/concentration; fox fear easing | Kneel, head level with fox, gaze face not paw | Slow calm (he breathes for both); line over fox CU | Palms up low, no reach; pause after line |
| 15 Freeing paw | Kael concentration; fox pain | Braced lean, gaze paw/branch | Exertion breath, strain hold at peak lift | Both hands under branch (§8.6.2), fingers strain curl .85, slow accel |
| 16 Pain/patience | Fox pain→fear; Kael sadness→concentration | Fox flinch away; Kael recoils then stills, head bowed | Kael breath slows to calm offering; tension release | Hands withdraw palms-up immediately; long patient pause |
| 17 Failed spell | Kael concentration→disappointment; fox pain | Gesture precise, eyes shut .75, then head drops .46 | Held breath whole gesture; tremor .5 grows | Fingers form gesture, hold, tremble, uncurl; **nothing happens** — hold empty air 20 f |
| 18 Chooses kindness | Kael concentration→subtleSmile; fox fear→trust | Gaze paw, head close; fox ear relaxes .55→.3 | Calm focus; fox tremble decays .45→.15 | Tear strip (both hands), wrap paw (§8.6.3), knot; cloak tear continuity |
| 19 Little trust | Fox trust; Kael subtleSmile (first smile) | Fox sniffs, head rests on palm; Kael head tilts wonder | Breath releases; tension .15 | Palm still, thumb does not stroke; pause on contact |
| 20 Light not his | Fox trust calm; Kael surprise | Kael lean back then still, gaze fox flank | Startle inhale, held | Hands ordinary at frame edges, hover then rest; no gesture toward light |
| 21 Inscription | Fox alert; Kael confusion | Fox limps, sits, looks back; Kael crouches, gaze marker | Normal, puzzled shallow | Hand hovers near bandage, doesn't touch marker yet |
| 22 The words | Kael confusion→concentration | Eyes track line L→R, then to fox; lips still (voice line, no mouth) | Breath deepens reading | Fingertips brush moss (§8.6.8), trace not scratch |
| 23 Different strength | Kael determination | Spine uncurls lean .16→.03, chin lifts, shoulders level — not heroic | Deep steady; tension .3 purposeful | Hand rests near bandage; pause standing |
| 24 Watcher | Watcher only | Silhouette still, faint eye reflection ≤.45 opacity | — | No gesture; dread = stillness |
| 25 Fox leads | Fox alert/trust; Kael determination soft | Fox look-back; Kael kneel bandage check, nod, rise | Calm | Gentle bandage touch (§8.6.3 check), hand on knee rising |
| 26 Passage | Kael determination wary; fox alert | Duck drips, gaze ahead/fox | Shallow wonder | Hand brushes wall (light contact, not slide), careful steps |
| 27 Sealed door | Kael surprise/reverence; fox alert sit | Head up at door scale, gaze markings | Held at reveal | Hand half-raises, lowers **without touching** (F240 rhyme) |
| 28 Voice in stone | Kael fear; fox alert ears up | Freeze mid-breath, eyes search stone, swallow | Held, silence after line | Total stillness; shoulders lower as breath returns |
| 29 Kael's answer | Kael determination under fear | Gaze steady on door, stands straighter | Long breath before line, quiet delivery | Hands empty/open at sides — "nothing" is visual |
| 30 Door responds | Kael surprise/fear; fox fear | Watch carving trace; fox steps back to leg | Startle, held | Protective hand hovers, not yet shield |
| 31 First opening | Kael determination/fear; fox fear pressed | Face gap, crouch toward fox | Shallow fast | Arm shield barrier (§8.6.7), weight toward fox |
| 32 Threshold | Pair silhouettes | Still at doorway, crystal reveal | Held | Shield arm carries over; no advance |
| 33 The call | Kael fear; fox fear | Sharp head/shoulder snap to darkness, gaze locked | Held, silence | Arm stays near fox; neither advances — threshold locked |
| 34 Chamber answers | Kael fear/awe profile | Motionless, gaze crystal | Held through pulse | Inch forward only (root), hands still |
| 35 Shadow in light | Kael fear; shadow concealed | Shield eyes hand, squint (eyesShut .45), lean back | Shallow, held | One hand shields eyes, other arm close to fox (§8.6.7) |
| 36 Forgotten name | Kael fear→determination honesty; fox pressed | Frozen listening, head shake once on answer, tear .6 | Held; final breath before line | No step forward; hold frightened expression to F4319, cut black F4320 |

### 7.4 Gaze, blink, head cheat

- **Gaze targets:** where `gazeW>0`, `gazeSolve` splits look direction
  between head yaw/pitch (≤60% of angle, rate-limited 240°/s, saccade
  ease `snap`) and pupil offset (remainder, clamped ±7/−4..5). Targets per
  beat from chart (Elara, hands, fox, marker, door, crystal, darkness).
  Pupil direction must agree with head yaw (CHARACTER-DESIGN §8.1.5);
  beyond ±60° head yaw the face plate fades (Wave 2) — acting must not
  demand readable eyes past that.
- **Head cheat:** legacy Elara cheat (absolute head yaw clamped so face
  never leaves film during turn) becomes authored `headY` data (§2.3) plus
  a soft limit: head absolute yaw relative to camera direction is clamped
  to ±75° during beats 1–6 only, by adjusting headY (not root). Wave 5
  camera moves must re-verify; cheat is staging, not anatomy.
- **Blink schedule:** seeded per actor (rng seeds 7101/7102/7103, fox
  7104): interval 55–140 frames (mean ~89, preserving current rhythm
  statistically), 3-frame dip to .06 as today, slow blink (8-frame,
  dip to .2) for trust/relief moments (Kael B19, fox B19 eyeOpen .45),
  suppression window ±6 frames around dialogue accents and contact frames
  (hands meet, head-on-palm), rate ×1.4 grief crying, ×0.6 tension/fear
  stare (B28/B33/B36 wide eyes must not blink on the voice lines).
  Legacy forced blinks F17/84, F31/100, F56 preserved (§2.3).
- **Eyelid shape** beyond `open` scaling is Wave 2 (A-10); acting values
  here assume only `open/eyesShut/wide`.

### 7.5 Mouth: subtitle envelopes (silent film)

Mouth moves **only** for the 7 lines whose `SUBS.who` is `kael`/`elara`;
the 4 unnamed lines (inscription, door voice ×2, guardian) move no mouth;
Lucien never speaks. Displayed subtitles never carry names. No audio is
generated, analysed or required — envelopes derive from text + timing:

`mouthShape(f, who)` returns `{mouth, round, jaw}`:
1. Find active `SUBS` line for `who`; outside line → all zero (resting
   shape from `sad` only).
2. Tokenise line text into syllable beats: vowel groups
   (`aeiouy` runs) are nuclei; punctuation creates pauses
   (`,` 3 f, `...` 8 f, `.`/`?` end decay 6 f); distribute nuclei across
   line duration weighted by word length. This replaces the fixed 34%
   pause dip — "Was I... ever enough" pauses where the ellipsis is.
3. Envelope per nucleus: attack 1 f, decay 3 f, amplitude .35–.95 scaled
   by emotion (Kael pleading .9, Elara composed .55, Kael answer B29 .5
   quiet, final line .45) and by nucleus vowel (open `a/o` 1.0, `e/i` .6).
4. `round` peaks .6–.9 on `o/u/w` nuclei ("you", "more", "who" — who is
   unnamed, no mouth), `jaw` leads `mouth` by 1 frame at .7× amplitude.
5. Lips-have-mass smoothing: `v[f] = .68·raw[f] + .32·raw[f−1]` (the dead
   `mouthAt` filter, revived as a filter, not data).
6. Laugh (B09) overrides via existing `laugh` envelope; `mouth0` track
   accents (gasp B20 .3, B33 .2) remain max-combined as in `faceOf`.

`mouthFor(f, who)` keeps its signature returning `mouth` only, for any
external caller; `faceOf2` uses `mouthShape`.


---

## 8. Contact system (A-08)

### 8.1 Anchors and contact definition

Add invisible `THREE.Object3D` anchors (no draw calls) parented to rigs:

- Per human: `palmR/palmL` (palm centre, +Z = palm normal, at hand group
  origin offset (0,−.05,.01)), `fingerR/L` (fingertip centroid),
  `wristR/L` (= `arm.wr`), `elbowPoleR/L` (authored pole offset, §8.2),
  `heelR/L, toeR/L` (foot), `headTop`, `chestC`.
- Fox: `nose`, `headTop`, `pawFR` (bandage centre, on `legFR.knee`),
  `flankL/R` (body side, for leg-press).
- Props: `branchGripR/L` (points along `trapBranch` local +X at 35%/55%
  of main branch length, underside offset −radius), `ribbonKnot`,
  `stripEnd` (cloak strip during B18), `markerFace` (inscription plane),
  `wallSlide` (stair parapet surface, §8.6.6), `doorGap` (shield reference).

A contact is data, evaluated per frame:

```js
{ id, hand: "kael.R", target: anchorRef | worldPointTrack,
  offset: [x,y,z] in target space, normal: palm orientation mode,
  window: [approachStart, contactStart, contactEnd, releaseEnd],
  grip: {curl, spread, thumb}, weightCurve: "smooth",
  tolerance: 0.02, reachAssist: 0.5 }
```

Weight `w(f)`: 0 before approach, `ss` ramp approach→contact, 1 during
hold, `ss` down release. Hand target = lerp(track-driven wrist target,
contact target, w). Contact start/end frames below are **authoring
targets** aligned to SHOT-LIST; implementer may shift ±12 f for feel but
must keep tolerances and update this table in the same commit.

### 8.2 World-space IK solver

`solveArmWorld(rig, side, targetWorld, poleWorld, wristQuat, w)`:

1. Shoulder world position from `arm.sh` matrixWorld (after `applyBody`,
   call `rig.root.updateMatrixWorld(true)` once per actor — cost §10).
2. Two-bone analytic solve (lengths from rig constants, not literals):
   elbow via law of cosines as `poseLimb`, but in 3D: elbow position =
   shoulder + upperDir·l1 where upperDir is target direction rotated toward
   pole by angle A. Convert to shoulder/elbow rotations via quaternion
   look-at with joint-limit clamps: shoulder pitch −170..60°, yaw ±80°,
   abduction −10..120°; elbow bend 0..145° (no hyperextension, no flip:
   pole side is fixed per contact, continuity asserted §11.3).
3. Reach clamp: target distance clamped to `(l1+l2)*.995`; if clamped by
   >2 cm and `reachAssist>0`, add torso lean/twist toward target (≤.12 rad)
   and re-solve once; if still clamped, hand falls short along target
   direction (never stretch, never pop) and QA metric reports the gap.
4. Wrist orientation: slerp between track wrist rotation and contact palm
   orientation (palm normal vs target normal, fingers direction authored
   per contact) by `w`.
5. Blend with sagittal authoring: final joint rotations slerp between
   `poseLimb` result and IK result by `w`, so approach paths remain
   track-authored and only the contact is constrained.

`solveLegWorld` is the same solver for hip/knee/ankle with pole = forward,
used by gait foot planting (§6.2) and kneel ground clamp.

**Penetration avoidance:** palm capsule (centre `palm` anchor, radius
.035, half-length .05) vs target surface plane/sphere: target point is
offset along surface normal by capsule radius + .002 before solving, so
solved palm touches, never sinks. Finger curl is capped by grip aperture:
`curl ≤ curlForAperture(objectRadius)` (§8.3) so fingers wrap the branch/
paw/hand instead of passing through. Partner-hand contacts offset both
palms by half palm thickness (.018) along shared normal. Fox head vs palm:
head sphere r .105 offset so cheek rests on palm plane. Body-body
(fox vs Kael leg): capsule-capsule distance ≥ sum radii − .01 (fur
compression allowed .01, more reads as clipping).

### 8.3 Hands and grips (`poseHand2`)

Extends `poseHand(hand, curl, spread)` with optional grip object:
per-finger curl multipliers (index .85, middle 1, ring 1.05, pinky 1.15
for power grip; reverse for precision), thumb opposition angle, finger
abduction per contact. Grip presets:

| Grip | curl | spread | Thumb | Use |
|---|---|---|---|---|
| `open` | .08 | .85 | opposed flat | Palms-up offering/waiting B14/B16, spell B17 |
| `relaxed` | .45 | .3 | neutral | Rest, walking |
| `holdHand` | .55 | .25 | wraps partner thumb side | B05/B06, B09 stroll |
| `power` | .85 | .15 | locked over fingers | Branch lift B15, cloak tear B18 |
| `precision` | .5 | .4 | pinch opposed | Ribbon, bandage knot, moss brush |
| `flatPress` | .12 | .9 | flat | Wall slide, ground plant, shield |
| `cradle` | .3 | .55 | still, extended | Fox head on palm B19 (thumb must not stroke) |

### 8.4 Prop coupling rules

- **Hand-driven props** (branch while lifted, ribbon while held, strip
  while wrapping): prop transform derived from hand anchor(s) each frame;
  no independent track during contact window. Outside window, prop track
  resumes from the released transform (authored to match — linter checks
  continuity at window edges).
- **Partner-driven** (Elara hand → Lucien palm; fox head → Kael palm):
  follower target = leader anchor world transform + offset; leader is
  track-authored. Never solve both toward each other (oscillation).
- **Surface-driven** (wall, ground, marker): target constrained to surface
  plane; tangential motion track-authored, normal distance fixed.

### 8.5 Weight and effort cues (all contacts)

Contact effort feeds back into body: shoulder drop += load, torso lean
toward load, breath pattern switch, tremor gain, finger curl strain
(curl + .1 with tremor), secondary cloth lag increase. Branch is the
heavy case (§8.6.2); ribbon/fox-head are near-zero load — effort cues
there would lie.

### 8.6 Per-contact specs

#### 8.6.1 Hands meet — Elara takes Lucien's hand (B05, held B06; rhyme B09)

Window: Lucien offer authored F481–540 (palm up, `open` grip, palm glow
violet — his alone); Elara approach F522–565 (hesitation: hand rises,
stops 12 cm short F540–552, tremor .4 fingers-first, then closes);
contact F565–600, held through walk-away to F720. Target: Elara `palmR`
→ Lucien `palmR` + normal offset .036, fingers aligned, grip
`open→holdHand` over F565–585 (fingers settle after palm contact, not
before). During B06 walk: shared contact point travels with couple root
midpoint; both joined arms IK-solved, arm swing masked; gait phase-locked
(Elara phase = Lucien phase: matched stride, SHOT-LIST B06; step lengths
differ .62/.68 so roots must travel at speeds in that ratio or phase-lock
breaks — retime roots, §6.7). Kael hands:
explicitly no contact, gap readable (F240 lock is the before-picture).
Tolerance: palm distance ≤ .02 m F565–720; finger interpenetration none.
Memory rhyme B09-S2: same contact, grip relaxed, joined hands swing
together ±.06 m, phase-locked stroll.

#### 8.6.2 Branch lift (B15)

Window: grip F1681–1725 (hands slide under branch, `power` grip at
`branchGripR/L`, fingers curl around underside, aperture = branch radius
.055); lift F1725–1775; hold/set-aside F1775–1810; release by F1820.
Branch is hand-driven during lift: `trapBranch.rotation.z` derived from
mean hand height (angle = asin(clamp((handY−pivotY)/gripDist))) with
2-frame lag + strain tremor; current independent track
(`rotation.z` 0→.58→.16, `rotation.y` →.85) becomes the *target* the
hands must achieve, not a separate animation. Weight cues: lift speed
`inQuart` (slow break-free, water resistance), torso lean .34→.12 as he
straightens into lift, shoulder drop −.02 (raised, tense), breath
exertion, knees brace (kneel .5→.3), ripples/droplets Wave 4 keyed to
branch angle velocity. Paw clearance: fox `pawFR` must clear branch
underside by ≥.03 m at F1775 (metric §11.3); fox flinch is B16, not here.
Set-down: branch rests at rotation.z .16/y .85 for rest of film —
continuity locked, hands release only after branch weight is on ground
(hand load → 0 before grip opens).

#### 8.6.3 Bandage wrap (B18; check B25)

Window: tear strip F2041–2085 (both hands `power` grip on cloak inner
edge, pull apart, strip prop appears in right hand — cloak missing-strip
continuity from CHARACTER-DESIGN §2.3); wrap F2085–2145; knot F2145–2160.
Left hand stabilises fox leg: target `pawFR` offset, grip `precision`
gentle (curl capped .4 — holding, not squeezing; fox tremble decays in
response). Right hand path: circular wrap around legFR axis, radius
.055, 4 revolutions over F2085–2145 (one per ~15 f), strip prop follows
right palm, each completed revolution reveals one bandage wrap mesh
(fixes A-18 pop: wraps appear 1→4 + knot, colours cloak browns per
CHARACTER-DESIGN §5.2 — Wave 2 owns mesh/material, Wave 3 owns timing).
Fox leg is follower: paw target held steady by left hand, fox body
settles (lie .8, ear .55→.3). Knot: both hands precision, pull ends
apart 6 cm, settle. B25 check: one hand touches bandage lightly
(contact weight .6, 20 f), no re-wrap. Tolerance: wrapping hand distance
to leg axis .05–.07 m throughout; strip never intersects paw.

#### 8.6.4 Fox head on palm (B19)

Window: Kael palm offered stationary F2161–2210 (`cradle` grip, palm up,
wrist −.55); fox sniff F2161–2225 (nose target approaches fingers, gap
closes centre-frame — hands motif rhyme); head rest F2226–2280, held into
B20. Fox is follower: fox head anchor target = Kael `palmR` + offset
(cheek on palm, head pitch .42–.48), fox neck/body blend lie .65→.85,
weight settle `ease:settle` 12 f, eyeOpen →.45 slow blink, ear →.15,
tremble →0. Kael hand does not grab/stroke; thumb still. Tolerance:
head-palm distance ≤.015 m F2240–2280; palm movement during hold ≤.01 m
(he holds still for her — measurable acting).

#### 8.6.5 Ribbon exchange (B09-S3, per ruling C-1)

Window F1041–1080 insert, worn to F1130. Ribbon parent-by-frame:
Kael `fingerR` (offered, precision grip) F1041–1060 → shared contact
both hands F1060–1072 (Elara fingers close over ribbon, Kael releases
only after her grip weight = 1) → Elara `fingerR` F1072–1095 → Elara
hair anchor (above ear) F1095–1130. Transform continuity at each switch:
world position delta ≤.005 m (metric). Ribbon tails secondary (§9).
Current world-space ribbon track (1041–1130) is deleted; its path becomes
the hand-target path authoring reference.

#### 8.6.6 Wall slide (B12 descent; brush B26)

Stair parapet surface: stepped boxes at z=−1.55 (buildUnder), Kael root
z −.72 during descent — left hand target constrained to parapet top
surface line `y = parapetTop(x)`, `z = −1.40` (palm flat `flatPress`,
fingers spread, normal +Z toward Kael). Hand slides with root travel
F1371–1440, stick-slip: tangential speed modulated by seeded friction
pulses (hand lags root by up to .04 m, catches up — wet stone grip),
pressure cue: shoulder drop, elbow bend absorbs. Release at stair foot
F1440 (hand leaves wall, crouch-ready). If Wave 4/5 moves the parapet,
anchor moves with set — contact references anchor, not literals.
B26 passage brush: same system, weight .4, intermittent (contact windows
per pillar pass), no slide constraint (brush = brief touch).

#### 8.6.7 Door shield (B31, B35; fox leg-press B30–B36)

Shield arm (Kael left, per track `armLY 38` F3665): forearm barrier plane
between fox and door gap — hand target authored in world space relative
to fox position (fox + up .45, toward door .25), `flatPress` open hand,
palm facing door. Arm must not touch door (gap ≥.15 m to door plane —
he shields, he does not push the door). Fox pressed to Kael leg: fox
`flank` capsule vs Kael leg capsule distance per §8.2, fox follower
target beside leg F3550–4320 with retreat/press weight curve (steps back
B30, pressed B31+, chamber B33–B36). B35 variant: right hand shields
eyes (target = head front offset .18, palm toward crystal), left arm
stays at fox. Tolerance: shield hand-to-fox-top clearance .1–.3 m
(barrier reads, doesn't cover fox from camera — verify in stills).

#### 8.6.8 Inscription brush (B22), sleeve touch (B09), cloak tear (B18)

Brush: fingertips target `markerFace` plane, tangential sweep L→R
F2521–2585, `precision` grip, normal offset .01, moss particles Wave 4
keyed to fingertip speed. Sleeve touch B09-S1: Elara hand → Kael forearm
capsule, weight .7, 30 f, grip relaxed — tenderness, no grab. Cloak tear
§8.6.3.

#### 8.6.9 Ground plant / rise (B08, B11, B25)

Hand plant B08: right palm target ground point beside knee F915–960,
`flatPress`, weight transfer: pelvisY solver unloads knees as hand load
rises (root drop slows). Rise B11/B25: hand on ground→knee, anticipation
dip, push: pelvis rises with hand load curve, hand releases last.
Tolerance: palm-ground distance ≤.01 m during plant; no hand slide
(planted like a foot, §6.2 rule).

#### 8.6.10 Deliberate non-contacts (assert gaps)

F240 hands-not-touching (all palm pairs ≥.25 m), B17 spell (fingertips to
paw ≥.18 m — empty air readable), B27 door no-touch (hand-door ≥.12 m),
B01 reach (Kael hand to Elara ≥.35 m at closest — he cannot reach her,
that is the shot). QA metrics assert minimum gaps (§11.3); acting must
not drift into accidental contact when tracks are retuned.

---

## 9. Secondary motion rules

### 9.1 Drive model

Secondary channels are driven by **body motion history**: for lag `L`
frames, sample root/torso velocity at `f−L` (track evaluation is pure, so
history sampling is deterministic and seek-safe). `secondaryDrive(f, rig)`
returns `{trail, lift, sway}` per rig from root velocity (m/s), torso
angular velocity, and gait phase; existing `waveCloth/waveSkirt/swayLocks`
keep their vertex math but receive driven `amp/trail/lift` instead of
hand-authored sine amplitudes:

```
trail = clamp(-velAlongFacing * kTrail, -.12, .12)   // cloth lags travel
lift  = clamp(speed * kLift + gaitBobVel * kBob, 0, .08)
amp   = baseAmp * (1 + speed * kAmp) * wetFactor
```

Plus wind term (rain beats): seeded slow gust `sin` sum, amplitude by
stage rain amount (`envRain`), direction consistent with rain slant.
Settle: when speed drops to ~0 after motion, trail/lift decay as damped
oscillation in closed form from stop frame (precomputed stop events per
actor): `A·exp(−(f−fStop)/τ)·cos(2π(f−fStop)/T)`, τ/T per material below.
No accumulated simulation anywhere.

### 9.2 Per-element parameters

| Element | Lag | Base amp | Settle τ/T | Rules |
|---|---|---|---|---|
| Kael cloak (wet, heavy) | 5 f | .05 | τ18 f / T16 f | Trails turns/walk, pools on knees B08 (lift→0, amp→.02), never covers face/hands in contacts |
| Elara hair fall + locks | 4 f | .038 | τ14/T13 | Trail from turn/walk (replaces `hairTrail` track), locks sway ±.055 rad max, no strand over eyes (CHARACTER-DESIGN §3.2) |
| Elara skirt/overskirt/panels | 4 f | .014/.045/.032 | τ12/T12 | Hem swing opposite turn direction, train lags departure B06, steps visible under hem (§6) |
| Lucien hair/coat/tails | 3 f | .03/.01/.038 | τ10/T11 | Smallest amplitudes (stillness); aura adds tail lift only, never hair |
| Kael hair (rigid clumps) | 2 f | rotZ .018 | — | Whole-hair sway only; wet hair does not bounce |
| Fox tail (5 segs) | 2 f/seg | wave .07 rad | τ8/T10 | Curl state from track, wave phase travels root→tip, gait counter-sway §6.6 |
| Fox ears | 1 f | flick .04 rad | overshoot ease | Ear state from emotion; flick on sounds B11(fox absent)/B28/B33, seeded |
| Ribbon tails | 3 f | .03 | τ8/T9 | Follow hand/hair anchor motion |
| Bandage ends | 2 f | .015 | τ6/T8 | Small flap while fox walks; knot fixed to leg |
| Fingers | 2–3 f | curl lag | — | Curl lags wrist (§4.3 follow-through) |

### 9.3 Hard rules

Secondary motion never: moves a contact hand/foot, covers eyes/face plate,
changes silhouette identity (hair hem lengths, skirt bell, coat column),
emits light, or continues at full amplitude when body is still (except
wind term ≤30% base amp). Memory beats: wind term 0, amplitudes ×.8
(dry, warm, gentle — same garments, CHARACTER-DESIGN §8.1.7).


---

## 10. Determinism and performance budget

### 10.1 Determinism constraints

1. Pose, gait, contacts, secondary, face = pure functions of integer `f`
   (+ fixed seeds). No `Math.random`, no wall clock, no accumulated state,
   no frame-to-frame integration. History sampling (`f−lag`) and load-time
   precomputation (arc length, footfalls, breath phase, blink schedule,
   stop events) are the only "memory", and both are deterministic.
2. Precomputation happens once at load from track data; identical input
   tracks → identical tables on every machine (IEEE double math, fixed
   iteration order; no `Date`, no locale, no GPU readback).
3. Seeking is exact: `show(4320) → show(1) → show(565)` must produce
   pixel-identical F565 to direct `show(565)` (existing QA hash check,
   QA-AND-CI §5 — extend frames to F121 seam and F565 contact).
4. Cut frames reset: arc length, gait phase, secondary settle, contact
   weights — nothing leaks across a cut except authored continuity
   (bandage, cloak tear, fox limp).
5. `SOFT`/preview resolution must not change animation values (only
   sampling density, QA-AND-CI §4). Animation code must not read
   `SOFT`, DPR, canvas size or renderer info.

### 10.2 Performance budget (animation only; rendering is Waves 4/6)

| Item | Budget | How |
|---|---|---|
| Track evaluation | ≤ .05 ms/actor/frame | Binary search, reused pose object, ~55 channels |
| Locomotion + emotion | ≤ .05 ms/actor | Precomputed phase/footfall tables, array reads |
| Contact IK | ≤ .1 ms/contact, ≤4 concurrent | Analytic solve, one `updateMatrixWorld` per actor |
| Secondary drive | ≤ .02 ms/actor | History samples = track evals at f−lag (root channels only) |
| **Total animation JS** | **≤ 0.5 ms/frame** all actors (mid GPU machine; CI SwiftShader reports regression delta only) | QA seek timing (QA-AND-CI §7) |
| Allocations | 0 per frame in animation path | Reused pose/vector/quaternion temporaries (module-level) |
| Precompute memory | ≤ 2 MB | 4320 f × 5 actors × (arc+phase+breath) Float32 + footfalls |
| Load-time precompute | ≤ 50 ms | 21,600 root samples + planners |
| New draw calls | 0 | Anchors invisible; no new meshes (bandage wraps already exist) |

Existing per-frame costs Wave 3 must not worsen: face repaint 512² ×
visible humans (A-04), cloth vertex waves + `computeVertexNormals`,
rain matrices. If Wave 2/6 land face caching, `faceOf2` must supply
quantised parameters so cache keys are stable (round face scalars to
1/200 before draw).

---

## 11. Verification

Verification runs in GitHub Actions CI (standing law: no local builds/
renders as judge). Rendered frames are CI artifacts only, never committed.
Human-eye review of contact sheets outranks green metrics.

### 11.1 Track/data lint (static, seconds)

- Keys sorted, no duplicate frames; segment ≤2 f has explicit mode;
  channel names known, values in legal range, no non-numeric values,
  metadata stripped from pose.
- At each `cut`: reset list covers driver channels; pose continuity
  across cut is *not* required (teleport) but within-set cuts
  (memory 1001/1041) must match SHOT-LIST compositions by stills.
- Emotion states legal per character (no `anger` in Ep01, Lucien mouth
  channels zero, Kael `aura/palm/gem` zero all frames — magic lock).
- State transitions legal (§5.2); contact windows ordered
  approach ≤ contact ≤ release; gait intervals have firstFoot + style.
- Grep gates: no `kaelState|poseKael\(|cameraAt3D|ELARA_MOUTH` etc.
  remain; no `Math.random` in animation path; `f <= 120` dispatch gone.

### 11.2 Contact-sheet frames (CI artifact, human-eye gate)

Existing QA contact frames (F1, 320, 565, 940, 1020, 1500, 2120, 2600,
2820, 3060, 3300, 3780, 4035, 4319) **plus** Wave 3 strips (each strip =
one tiled row, frames labelled):

| Strip | Frames | Proves |
|---|---|---|
| Seam | F112, 116, 120, 121, 124, 128 | No pop at system seam; F120 hand lock |
| Hands-not-touching → meet | F240, 522, 552, 565, 585, 600 | Gap, hesitation, contact, finger settle |
| Departure gait | F600, 612, 624, 636, 648, 660, 690, 720 | Joined hands, matched stride, heel-toe, no skate (compare foot vs slab joints) |
| Break | F860, 900, 930, 960 | Knees contact, hand plant, cloak pool |
| Memory | F1001, 1020, 1041, 1060, 1072, 1095, 1130, 1131 | Stroll, ribbon exchange, worn ribbon, F960=F1131 return |
| Descent | F1371, 1390, 1412, 1430, 1440 | Step-to gait, wall hand slide, tread planting |
| Rescue | F1625, 1725, 1750, 1775, 1800, 1850, 1920 | Palms, branch grip/lift/clearance, flinch, withdraw |
| Spell/bandage/trust | F1975, 2040, 2085, 2120, 2145, 2160, 2215, 2240, 2280 | Empty-air gap, wrap progression 1→4, head-on-palm |
| Fox lead/passage | F2465, 2520, 2881, 2945, 3000, 3060, 3120 | Limp cycle, look-back, bandage intact |
| Door/shield | F3185, 3295, 3450, 3550, 3665, 3720 | No-touch, answer, fox retreat, shield arm |
| Chamber | F3885, 3960, 4145, 4200, 4265, 4319 | Snap turn, eye shield, final hold |
| Walk cycle detail | 8 frames across one cycle each: couple B06, Kael B26, fox B26 | Heel strike/flat/toe-off/swing, pelvis bob phase, arm counter-swing, head stab |

### 11.3 Automatable metrics (`window.__bwmAnimDebug`)

Add read-only hook (QA only, no player UI): `__bwmAnimDebug(f)` evaluates
animation for frame `f` without rendering and returns JSON-able data:
per actor root pos/yaw, pelvisY, gait phase/state weights, foot world
positions + planted flags, palm/finger world positions, contact list with
target distance + weight, face scalars, mouth value. QA (`qa/qa.mjs`)
asserts:

| Metric | Threshold | Frames |
|---|---|---|
| Seam continuity: max channel delta at F121 vs median F110–132 | ≤ 2× median, and hand world move ≤ .03 m | F120→121 |
| **Foot-slide:** stance foot world speed | ≤ .02 m/s (≤ .001 m/frame) | All walk/stairs intervals, sampled every frame |
| Foot ground error: planted foot sole vs `groundY` | −.005..+.01 m (no sink/float) | Walk, kneel, knees, plant |
| **Hand-target distance** at contact hold | ≤ tolerance per §8.6 (default .02 m) | Contact windows |
| Non-contact gaps | ≥ §8.6.10 minima | F240, B17, B27, B01 |
| Palm pair distance hands-meet | ≤ .02 m | F565–720, B09 stroll |
| Branch paw clearance | ≥ .03 m | F1775 |
| Ribbon switch continuity | ≤ .005 m world delta | F1060/1072/1095 |
| Joint limits / elbow flip | Within §8.2 limits; elbow pole side constant per contact | All frames sampled |
| Reach saturation | Clamped-reach frames reported; 0 during contact holds | Contact windows |
| Root speed variance in walk | CV ≤ .35 excluding start/stop 12 f | Walk intervals |
| Mouth discipline | Mouth > .05 only inside speaker's `SUBS` line; Lucien always 0 | All frames |
| Blink discipline | No blink dip within ±6 f of contact/dialogue accents | Schedule check |
| Bandage state | Wraps visible count = 0 before F2085, monotonic 1→4 to F2160, 4 after; leg = FR | Sampled |
| Magic lock | Kael aura/palm/gem = 0; palmGlow opacity 0 | All frames |
| Determinism | Seek-away-and-back hash identical (extend QA frames F121, F565, F2280) | QA browser |
| Animation eval time | Median seek+eval reported; >2× regression investigated | QA browser |

Metrics that fail must print frame, actor, value, threshold — a red gate
with no diagnosis is a bug in the gate.

### 11.4 Implementation order (for the Wave 3 implementer)

1. `makeTrack2` + `EASE` + linter; re-author existing tracks mechanically
   (modes: cuts marked, `_lin` converted); stills unchanged except spline
   smoothing — review strip by strip.
2. Beat-1 transcription + legacy deletion + seam proof (§2.3).
3. Pose v2 channels + emotion/breath/tension layer + acting-chart keys.
4. Locomotion: arc length, footstep planner, gait pose, variants;
   retime walk roots to §6.7; fox gait.
5. Anchors + IK solver + contacts in order: hands-meet, branch, bandage,
   fox-palm, ribbon, wall, shield, minor contacts; prop coupling.
6. Secondary drive; gaze/blink/mouth (`faceOf2`).
7. `__bwmAnimDebug` + QA metrics + contact strips; tune by stills.

Each step lands with its verification green; do not batch all seven into
one unreviewable change. Wave 2 rig anchors/proportions should land before
step 5 if possible; if not, anchors attach to current rig groups and move
with Wave 2 (contact targets reference anchors, never literals).

---

## 12. Risks and dependencies

| # | Risk | Impact | Mitigation in this spec |
|---|---|---|---|
| R-1 | Wave 2 changes rig proportions/anchors after contacts tuned | Every contact breaks silently (A-08 consequence) | Contacts reference anchors + tolerances + automated distance metrics; re-run §11.3 after any rig change |
| R-2 | Spline overshoot on sparse existing keys (91 Kael keys over 4320 f) | Poses drift from approved stills; ringing on face channels | Channel-class clamps (§4.4), tension per segment, strip review step 1 before acting changes |
| R-3 | Root retiming for gait (§6.7) fights camera track (Wave 5) | Couple/Kael leave frame or arrive early | Retiming budget ±10% speed; camera keys are spline too — flag beats needing Wave 5 pass (B06, B12, B26) |
| R-4 | IK pole flips / elbow pops on reach extremes (branch, shield) | Visible joint snap | Fixed pole per contact, joint limits, continuity metric, reach-assist before clamp |
| R-5 | Sticky-field conversion misses a leak | Pose from previous set bleeds into next (e.g. laugh in chamber) | Cut reset lists + linter + per-beat pose snapshot diff in QA |
| R-6 | Face repaint cost (A-04) masks animation perf; quantisation changes look | Perf budget misjudged; banding in expression | Budget separates animation JS; quantise 1/200 (below visible threshold), stills check |
| R-7 | Fox head-on-palm: fox rig has no neck IK, head is rigid group | Head intersects palm or floats | Follower target + body lie blend + offset sphere (§8.6.4); tolerance .015 m; Wave 2 jaw/neck help if available |
| R-8 | Stair geometry vs descent root keys disagree | Feet float/sink on treads | Ground function from set code (§6.4), planner snaps to treads, root y re-authored |
| R-9 | Subtitle timing ruling (C-4) changes line ends | Mouth envelopes shift | Mouth derives from `SUBS` only; one-line data change propagates |
| R-10 | Acting-chart values treated as exact instead of targets | Mechanical, over-keyed acting | Chart gives ranges/patterns; stills + human eye are final gate; pauses and holds matter more than decimals |

**Dependencies:** Wave 2 (anchors, `jaw/smileAsym`, bandage wrap meshes,
cloak tear, fox jaw), Wave 4 (ripples/dust keyed to contact events, wall/
parapet final geometry), Wave 5 (camera spline/lens, head-cheat
re-verification), Wave 6 (subtitle source of truth, QA hook wiring,
face-cache). None block starting step 1–2 (§11.4).

---

## Appendix A. Existing track key inventory (re-authoring checklist)

`kaelTrack` 91 keys F121–4320; `elaraTrack` 24 keys F121–4320 (visible
≤720 + memory); `lucienTrack` 10 keys F121–4320 (visible ≤720);
`foxTrack` 37 keys F1371–4320; `camTrack` 79 keys F121–4320. Cuts to mark:
960→961, 1000→1001, 1040→1041, 1130→1131, 1370→1371, 2760→2761,
2880→2881, 3120→3121, 3720→3721 (all actors + camera as applicable).
`_lin` segments to convert: Kael 1040/1412/2520/2945/3120, Elara 720/1040,
Lucien 720, fox 2465/2520/2945/3120. Beat-1 keys to add: §2.3.
Prop tracks to move into contacts: `ribbon` (4428), `trapBranch` (4439);
prop tracks staying in `updateEpisode`: inscription glow, door, crystal,
watcher, chamber shadow.

## Appendix B. Glossary

- **Beat** — 120-frame story unit (36 total). **Shot** — SHOT-LIST camera
  unit inside a beat. **Contact** — §8 constraint with window/tolerance.
  **Duty factor** — fraction of gait cycle a foot is in stance.
  **Footfall** — planned world placement of one step. **Hold** — authored
  pause (segment mode). **Mono channel** — interpolation may not reverse
  direction inside a segment. **Phase-lock** — two actors share gait phase.
  **Reach assist** — torso help for out-of-reach contact targets.
  **Sticky field** — partial-pose inheritance in `makeTrack` (being tamed,
  §4.5). **Step / stride** — one footfall distance / two steps (full cycle).
