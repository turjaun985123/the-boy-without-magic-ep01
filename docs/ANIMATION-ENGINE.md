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

