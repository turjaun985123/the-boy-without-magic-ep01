# THE BOY WITHOUT MAGIC Ep01 — Repository / `index.html` Audit (Seat A)

Scope: static, evidence-based audit of `index.html`, `README.md`, `subtitles.srt`,
`script/episode-01-production-script.txt`, `render/render.mjs`,
`.github/workflows/render-video.yml`, and `package.json` on branch `master-upgrade`.
No existing file was edited for this audit. Line numbers below are `index.html`
lines unless another file is named. Nothing here assumes a feature works because a
function exists; call sites were traced. No browser/render run was performed for this
audit, so draw-call and frame-time figures are labelled as static estimates, not
measurements.

Standing rulings honoured throughout: **silent film, no audio ever** (voice is added
later by the user), simple subtitles with **no speaker names**, 4320 frames / 24 fps /
180 s / 1920×1080 / 36 beats. Kael has no magic in any beat; violet is Lucien's;
pale blue belongs to the fox / door / crystal; the watcher stays concealed.

## 0. File anatomy — where the code actually is

| Region | Lines | Size | What it is |
|---|---:|---:|---|
| HTML head + CSS | 1–261 | ~9 KB | Player chrome, subtitle bar, veil, transport, beats grid, notes |
| HTML body markup | 263–379 | ~7 KB | `#film` + `#grade` canvases (both 1920×1080), DOM subtitle, controls, production notes |
| Bundled Three.js | **380 only** | 1,153,936 base64 chars → 865,452 decoded bytes | `<script src="data:application/javascript;base64,…">`, minified, includes `RoundedBoxGeometry` (an examples/addons class), so it is a custom bundle, not stock three core |
| **App code** | **381–5050** | **4,670 lines, 261,794 chars** | Everything audited below |
| Close tags | 5051–5052 | — | `</body></html>` |

Total `index.html`: 5,052 lines, 1,436,937 bytes. The app is one classic (non-module)
`<script>` in `"use strict"` mode; top-level `var`/`function` declarations therefore
become `window` properties. There are no external requests in app code (no
`fetch`/XHR/WebSocket/`http(s)://` strings), no audio code at all, and no
`Math.random` — all randomness is the seeded `rng(seed)` (417–425).

App-code section map:

| Lines | Section |
|---|---|
| 389–434 | Constants `W/H/FPS/FRAMES`, `clamp/lerp/ss/easeInOut`, keyframe tracks `K`/`KL`, `rng`, `blink` |
| 437–527 | `BEATS` (36×[title, blurb]), `beatOf`, `SUBS` (11 lines), `mouthFor`, `blinkEvery`, `ELARA_MOUTH`/`KAEL2_MOUTH`/`mouthAt` |
| 528–635 | Legacy 2D acting states `kaelState`/`elaraState`/`lucienState`, Catmull-Rom `KC` |
| 636–673 | Renderer/scene/camera bootstrap, `SOFT` (software-GL) detection, tone mapping, fog |
| 674–900 | Canvas textures (`ctex`), `glowSprite`, stone/sky/moon/cloud/window/flame/streak/rain textures, `std`/`M`/`lathe`/`limbGeo`/`ball` |
| 901–1394 | Bridge world: lights, sky/moon/clouds, `ridge` mountains, castle IIFE, `magicFar`, Moon Bridge IIFE, `buildLantern`, rain layers, splash, footstep `BURSTS` |
| 1395–1801 | Character materials: `rimify`/`cmat`, `sculpt`/`foldGeo`, painted cloth textures (tunic/cloak/dress/skirt/coat), `limbTex`, `hairTexOf` |
| 1802–2055 | Painted face: `makeFace(cfg)` → `{tex, draw(p)}`, nested `eye`/`draw`/`drop` |
| 2056–2386 | `shapeHead`, `makeHead`, `hairCap`, `lockGeo`/`lockAt`/`clump`, `clothSheet`/`waveCloth`, `makeHand`/`poseHand`, `makeArm`/`makeLeg`/`poseLimb`/`contactPool`/`longHair` |
| 2387–2883 | Cast IIFEs: `kael` (2390), `elara` (2525), `lucien` (2684) |
| 2884–3105 | Legacy bridge posing: `waveSkirt`, `swayLocks`, `flatFoot`, `poseKael`/`poseElara`/`poseLucien` |
| 3106–3860 | Offset sets + fox: `STG`, set builders (memory 3169, under 3318, passage 3434, door/chamber 3474), `makeSilhouette` (3641), `fox` IIFE (3678), `poseFox` (3808) |
| 3861–4335 | Keyframed director: `makeTrack`, `poseBody`, `faceOf`, `poseKaelG`/`poseElaraG`/`poseLucienG`, `humanBase`, `kaelTrack`/`elaraTrack`/`lucienTrack`/`foxTrack`/`camTrack` |
| 4336–4492 | `stageAt`, `applyEnv`, `updateEpisode` (visibility, props, door/crystal/watcher/ribbon/branch) |
| 4493–4697 | `cameraAt3D` (legacy), `updateScene` (frame dispatcher + weather/VFX), `drawGrade`, `sizeRenderer`, `renderFrame`/`exportPNG`/`filmComposite` |
| 4699–4752 | Subtitles: `subtitleAt`, `subtitleAlpha`, `updateSubtitle`, `drawSubtitle` |
| 4753–5050 | Player UI + export: `show`/`play`/`pause`, beats grid, PNG/SRT handlers, `renderWebM`, keyboard, hash deep-link, `startFilm` |

The single most important structural fact: **there are two acting systems.**
`updateScene(f)` (4510) dispatches `f <= 120` to the legacy system
(`kaelState`/`elaraState`/`lucienState` → `poseKael`/`poseElara`/`poseLucien` +
`cameraAt3D`) and `f > 120` to the generic director (`updateEpisode` →
`kaelTrack`/`elaraTrack`/`lucienTrack`/`foxTrack`/`camTrack` → `poseKaelG`/
`poseElaraG`/`poseLucienG`/`poseFox`). Comments claiming "the same 240 frames"
(637) and "BEATS 2–36" (3099) are stale: the legacy system only ever runs for
beat 1, and the generic tracks start at frame 121. Several legacy tracks, mouth
arrays and state fields are therefore dead or overwritten (Problem A-03).

---

## 1. Technical map

### 1.1 Timeline, frame evaluation, determinism, seeking

- Constants: `W=1920, H=1080, FPS=24, FRAMES=4320` (389). Beats are uniformly
  120 frames: `beatOf(f) = clamp(floor((f-1)/120), 0, 35)` (476). `BEATS` is
  display data only (title + blurb); no timing/shot data lives in it.
- Entry chain: `show(f)` (4801, player) → `renderFrame(frame)` (4663) →
  `updateScene(f)` (4510) → legacy branch or `updateEpisode(f)` (4403) →
  `renderer.render(scene, camera)` → `drawGrade(f)` (4608) onto the `#grade`
  overlay canvas. DOM subtitle is updated separately by `updateSubtitle` in `show`.
- Interpolation primitives:
  - `K(f, keys)` (396): piecewise smoothstep (`ss`) between `[frame, value]` keys,
    clamped at both ends. Velocity is zero at every key.
  - `KL(f, keys)` (407): linear variant — **defined, never called**.
  - `KC(f, keys)` (621): Catmull-Rom/Hermite spline — used only by `cameraAt3D`.
  - `easeInOut` (394): **defined, never called**.
  - `makeTrack(defaults, keys)` (3865): the generic director. Each key is
    `[frame, partialPose]`; poses are pre-merged cumulatively
    (`cur = Object.assign({}, cur, k[1])`), so **any field a key omits inherits the
    last value forever** ("sticky" fields). Evaluation linearly scans segments,
    interpolates every numeric field with `ss(t)` unless the destination key has
    `_lin`, and returns a fresh object per call. Non-numeric fields would jump to
    the destination value for the whole segment (none are used today). `_lin`
    itself is merged into the pose object and interpolated as a number.
- Track inventory: `kaelTrack` 91 keys (4013–4144), `elaraTrack` 24 (4146–4182),
  `lucienTrack` 10 (4184–4202), `foxTrack` 37 (4204–4246, first key 1371),
  `camTrack` 79 keys (4249–4332, array-of-arrays mapped to `{px,py,pz,tx,ty,tz}`).
  All key lists are sorted, no duplicate frames. Cuts are expressed as a key one
  frame after the previous key (e.g. 960→961, 1000→1001, 3720→3721).
- Determinism: pose, weather, particles, grade and subtitles are pure functions of
  the integer frame `f` (seeded `rng`, modular arithmetic on `t=(f-1)/FPS`, cloth
  waved from a remembered rest shape, skirt/coat waved from `skirtBase`/`coatBase`).
  There is no accumulated simulation state, so scrubbing/seeking is exact for
  everything that is re-posed every frame. Exceptions and stale-state risks are
  listed in A-14 (cloud wrap teleport, `SOFT`/DPR/font/GPU dependence, hidden-object
  state that is only written while visible).
- Playback is wall-clock: `play()` (4830) computes
  `f = startFrame + floor(elapsed * FPS)` on `requestAnimationFrame`, so on a slow
  machine frames are **skipped**, never slowed. `show()` clamps to 1–4320, updates
  scrub/readout/beat UI, and sets `selBeat = beatOf(frame)` (so "selected beat"
  always follows the playhead).

### 1.2 Character construction and rig hierarchy

There is no skeleton/skinning. Each human is a hand-built `THREE.Group` hierarchy
returned by an anonymous IIFE assigned to a global (`kael`, `elara`, `lucien`,
`fox`). Shared builders: `makeHead`, `makeArm`, `makeLeg`, `makeHand`, `longHair`,
`clothSheet`, `lockAt`/`clump`, `contactPool`.

Hierarchy (all three humans, same shape):

```
root (Group, scene-level; position/yaw posed; elara scaled .975, lucien 1.045)
├─ torso (Group at y .96 Kael / .98 Elara / .99 Lucien; lean/twist posed)
│  ├─ chest (sculpted lathe, painted cloth texture; breath-scaled)
│  ├─ costume detail (belt/pouch/capelet/cloak | waist ornament/gem | mantle/collar/gem)
│  ├─ head.group (makeHead; y .565/.565/.585; rotation posed)
│  │  ├─ neck lathe, skull (shapeHead sphere), nose bridge+tip, ears
│  │  ├─ face plate (sphere patch, painted CanvasTexture, renderOrder 3)
│  │  ├─ faceFill PointLight (per head)
│  │  └─ hairCap + locks/clumps / hairFall clothSheet
│  ├─ armR.sh / armL.sh (shoulder Group, rotation order YXZ)
│  │  └─ upper arm limbGeo → el (elbow Group, y -.285) → forearm limbGeo
│  │     └─ wr (wrist Group, y -.265) → hand.group (palm, knuckles, 4×3 finger joints, 2-joint thumb)
├─ legR.hip / legL.hip (hip Group at y .955, rotation order YXZ)
│  └─ thigh limbGeo (.45) → knee (y -.45) → shin limbGeo (.435) → ankle (y -.435) → foot/toe/heel
└─ hips lathe (Kael) / skirt+overskirt+panels (Elara) / coatSkirt+lining+tails (Lucien) — attached to root, NOT torso
pool (contactPool fake shadow) — separate scene-level Group, positioned by pose code
```

Key rig facts:

- Arm segment lengths are hard-coded in `makeArm` (upper .285, forearm .265) and
  leg lengths in `makeLeg` (thigh .45, shin .435) — identical for all three
  characters; only radii, shoulder width (`shoulderW` .208/.178/.218), hip width
  and root scale differ. `poseLimb` call sites repeat the literals `.285, .265`
  and `.45, .435` everywhere.
- `poseLimb(joint, mid, forward, down, l1, l2, knee)` (2335) is two-bone IK in the
  sagittal plane only: it sets `joint.rotation.x` and `mid.rotation.x` from a
  (forward, down) reach target, clamped to `.12 … (l1+l2)*.995`. Shoulder/hip yaw
  and abduction are set separately by pose code; there is no twist, no pole-vector
  control, no world-space target, and no contact constraint. Elbow/knee bend sign
  is fixed by the `knee` boolean.
- `poseHand(hand, curl, spread)` (2241): one curl value drives all 12 finger joints
  (with per-finger lag), one spread value fans them; thumb is coupled to curl/spread.
  No individual finger articulation, no grip targets.
- `flatFoot(leg, heel)` (2907) cancels hip+knee pitch at the ankle plus a heel lift.
- Head: `makeHead(cfg)` (2076) builds neck, `shapeHead`-deformed sphere skull
  (r=.122, scaled .95/1.05/.98), geometric nose and ears, the painted face plate,
  and a `faceFill` PointLight; group scaled ~1.09–1.13 ("anime proportions").
  Approximate standing heights from the numbers: Kael ≈1.88 m, Elara ≈1.86 m,
  Lucien ≈2.01 m.
- Costume identity is mostly **painted canvas texture** (`tunicTex`, `cloakTex`,
  `dressTex`, `skirtTex`, `coatTex`, `limbTex` variants, `hairTexOf`) on lathe/
  cloth geometry, plus small geometric ornaments (gems, clasps, circlet, pauldrons).
  Front of garment is texture u=.5; several comments record which texture rows map
  to chest/belt/waist — fragile if profiles change.
- Hair: `hairCap` sphere segment + individual lock meshes. Kael: 9 fringe clumps +
  3 rings of clumps (7/9/9, front ones skipped) + 7 crown spikes + 6 side/nape
  locks ≈ 40 meshes. Elara/Lucien: `longHair` (11 back locks + ~6 upper layer +
  6 face-framing) + 8 fringe clumps + `hairFall` alpha cloth sheet. Lock geometry
  is cached by rounded parameters in `lockGeoCache` (2128), but each lock is its
  own draw call and (via `M`) a shadow caster.
- Fox (`fox`, 3678): `root → body` (chest/hips/belly/ruff ellipsoids, spine spikes)
  `→ head` (skull, cheek cones, muzzle cone, nose, jaw, geometric eyes with pupils
  and glow highlights, 2 ear groups) + 5-segment tail chain + 4 legs
  (`leg(x,z,front)` → hip/knee/paw/toes). Bandage group hangs on `legFR.knee`
  (the injured front-right leg). Glow sprites + PointLight for the pale-blue light.
  Returns `{root, body, head, ears, eyes, tailSegs, legFL, legFR, legBL, legBR,
  bandage, glow, core, light}`.
- Watcher / chamber shadow: `makeSilhouette(scale, eyeColor)` (3641) — folded lathe
  robe, hood ball + peak cone, black void-face ball, two glow-sprite eyes, hanging
  sleeve limbs, dark hem plane. `watcher` scale 1.02, `chamberShadow` scale 1.5
  (≈3.3 m tall). No face geometry, correctly concealed; eyes are additive sprites.

### 1.3 Facial system

- `makeFace(cfg)` (1810) returns `{tex, draw}`. `draw(p)` repaints a 512×512 canvas
  (authored in 384-space, scaled 512/384) **from scratch on every call** and sets
  `tex.needsUpdate = true` (full texture re-upload). The plate material is
  `MeshBasicMaterial({map, transparent, depthWrite:false, toneMapped:false,
  polygonOffset})` — faces are deliberately unlit/untoned so acting reads in the
  storm, at the cost of matching the 3D lighting.
- Face parameters `p`: `open, pupilX, gazeY, mouth, round, browLift, browKnit, sad,
  tear, cheekDrop, chinDrop, pain`. Eyes: socket shadow, clipped sclera, gradient
  iris with 34 seeded fibres per eye, pupil, 4 highlights, winged lash shape,
  optional lower lashes, tear duct. Brows are two quadratic strokes driven by
  lift/knit. Nose is painted (plus the small geometric nose). Mouth is an ellipse
  (teeth band + tongue) when `mouth > .07`, otherwise shaped lips whose corners
  follow `sad` (negative `sad` = smile; there is no separate smile/cheek parameter).
  Rain/tear drops and a `pain` eye-glint are painted overlays.
- Per-character face configs are inline in each IIFE (eye size, iris colours —
  Kael `#32608f` blue-grey, Elara `#7a38d8` violet, Lucien `#eda812` golden —
  lash, brow, lip, skin tones). Identity lock lives in these literals plus hair/
  costume builders; there is no shared character-definition data structure.
- Blinking: legacy uses `blink(f, [frames])` with hand-placed frames per character;
  generic uses `blinkEvery(f, off, 89)` in `faceOf` (3934) — every character blinks
  on an exact 89-frame (3.7 s) cycle, offset only. Fox: `blinkEvery(f, 31, 97)`
  scaling eye mesh Y. Eyelid shape does not change; `open` scales eye height.
- Mouth/lip-sync: `mouthFor(f, who)` (497) synthesises syllable pulses from the
  subtitle timing (`sin` products + a fixed pause dip at 34% of every line) for
  `who` = `"kael"`/`"elara"`; unnamed lines move no mouth. `faceOf` takes
  `max(mouthFor, laugh envelope, mouth0)`. The hand-authored `ELARA_MOUTH` /
  `KAEL2_MOUTH` arrays and `mouthAt` are effectively dead (A-03). Lucien never
  speaks; his legacy face draw hard-codes `mouth: 0`.

### 1.4 Animation tracks and procedural systems

- Legacy (f ≤ 120): `kaelState/elaraState/lucienState` return ~26/23/6 fields of
  `K()` tracks in **2D production pixels** converted by `PX = 0.0031` m/px (642),
  plus hand-authored pose code in `poseKael/poseElara/poseLucien` with many inline
  `K()` tracks for root yaw, head cheat, wrist, etc. Heads are deliberately
  "cheated" toward camera (e.g. Elara's head yaw is clamped so her face never
  fully leaves frame during the turn, 2972–2978).
- Generic (f > 120): `humanBase` (4005) defines the full pose vocabulary
  (`x,y,z,yaw,lean,headX/Y/Z,torsoY/Z,shoulder,rF/rD/lF/lD` arm reach targets,
  `curlR/L,spreadR/L,armRY/LY,armOut,armSwing,wristR/L,kneel,knees,walk` and face
  fields `sad,browL,browK,wide,pupil,gaze,tear,pain,cheek,laugh,mouth0,eyesShut,
  round,gem,aura,palm`). `poseBody(f, rig, p, o)` (3889) applies root/torso/head,
  arm IK via nested `arm()`, and legs: standing targets blended toward kneel
  (one knee) / knees (both) targets, plus a walk cycle.
- Walk cycle is purely frame-phased: `phase = f * .42 + o.phase`; leg swing
  ±.34 m, lift .13, bob .028, arm swing ±.17, torso sway — all scaled by `walk`
  (0–1). It is **not** driven by root translation speed or stride length (A-07).
- Secondary motion: `waveCloth` (2184) re-waves cloth-sheet vertices from rest
  shape with summed sines and calls `computeVertexNormals()` every frame;
  `waveSkirt` (2885) does the same for Elara's skirt / Lucien's coat;
  `swayLocks` (2901) rotates the 6 face-framing locks. Breath scales chest X/Z.
  Hair/cloak/dress follow-through is sinusoidal, not simulated; there is no lag
  state, so it cannot settle after a stop except via track-authored amplitudes.
- Fox posing `poseFox(f, p)` (3808): lie/sit/walk blends, tremble, ear fold,
  tail-segment wave, injured-leg carry (`paw`), bandage visibility
  (`f >= 2072`), glow/light from `p.glow`.
- Props/acting beats in `updateEpisode`: ribbon transform (4428), trapping-branch
  rotation (4437), inscription glow (4440), door carving/opening/light/spill/dust
  (4447–4457), crystal pulse/shadow (4458–4478), watcher placement/eye opacity
  (4419–4427). All are `K()` tracks on frame number; none are constrained to hands.

### 1.5 Scenes / environments per set

One `THREE.Scene`. The bridge world is built at the origin and never grouped;
other sets are Groups offset in X via `STG = {M:-50, U:50, P:95, D:140}` (3106)
so a single camera track can cut between them. `stageAt(f)` (4340) hard-codes the
ranges; `applyEnv(f)` (4347) toggles set visibility and applies per-stage
background/fog/lights/exposure/rain from a config table.

| Stage | Frames | Set |
|---|---|---|
| `B` bridge | default (1–960, 1131–1370, 2761–2880) | Sky sphere, moon + glows, 52 cloud sprites, 3 mountain ridges, gothic castle (towers/walls/keep/rose window, instanced lit windows, 130 instanced pines, mist sprites), `magicFar` 90 violet points, Moon Bridge (instanced wet slabs ~23×10, 12 puddles, sheen streaks, balustrade with instanced balusters, pillars/orbs, chasm flank + river), 4 blue-flame lanterns (2 with real PointLights), rain/splash/bursts |
| `M` memory market | 961–1130 | `memorySet` at x=-50: warm backdrop plane + sun sprite, cobble ground, 9 buildings with windows, 3 market stalls (striped awnings, crates of ball "goods"), barrels/crates, bunting + paper lanterns, 2 plane trees, scene-level `ribbon` prop |
| `U` under-bridge | 1371–2760 | `underSet` at x=+50: ground, floodwater plane, 3-arch wall + piers + deck above, 11-step stair + parapet, rocks, fallen branches incl. pivoting `trapBranch`, inscription marker (painted carving texture + glow sprite), drip points |
| `P` passage | 2881–3120 | `passageSet` at x=+95: wet ground, 6-arch city wall, battlements, 5 lamp glows, foreground piers for parallax, rooftops + city-light points beyond, rocks, drips |
| `D` door + chamber | 3121–4320 | `doorSet` at x=+140: facade with arch, columns/orbs/pediment/steps, extruded stone door on a hinge Group with painted seal texture + additive carving rings/seam + `doorLight` + floor spill + dust; city backdrop behind camera; chamber beyond (floor, walls, 10 pillars, dais, glowing inlay ring, suspended crystal + 9 shards + core/glow sprites + `crystalLight`, broken chains, 420 dust points, rocks) |

Character visibility is also hard-coded in `updateEpisode` (4406–4413): Kael
hidden only during the watcher beat (2761–2880), Elara `f<=720` or memory, Lucien
`f<=720`, fox `f>=1371` except watcher beat. Note the descent beat (1321–1440)
starts on the bridge stage; the under-bridge set only appears at 1371, and the
memory ends at 1130, mid-beat-10 (1081–1200), returning to the bridge.

### 1.6 Camera controller

- Legacy: `cameraAt3D(f)` (4493) — six `KC` spline tracks (position + target),
  one continuous dolly/pan for beat 1.
- Generic: `camTrack` (4249) — 79 keys of `{px,py,pz,tx,ty,tz}` interpolated by
  `makeTrack` smoothstep; applied in `updateEpisode` (4480–4486) with
  `camera.lookAt`. The 121 key exactly matches `cameraAt3D(120)`, so position is
  continuous across the system seam (velocity is not).
- Camera is `PerspectiveCamera(40, 16/9, 0.1, 420)` (673), fixed FOV for the whole
  film. No roll, no lens/focus model; "focus" is a vignette shift in `drawGrade`.
  `faceKey` and `charFill` lights are repositioned relative to the camera/target
  every frame, so key lighting follows the camera rather than the world.
- Cuts are 1-frame track keys, usually under a grade fade (see 1.8). Inside a set
  the camera is continuous; there is no collision/near-plane protection.

### 1.7 Lighting, materials, weather, particles

- Renderer: `WebGLRenderer({canvas, antialias:true})`, ACES filmic tone mapping,
  exposure per stage (1.18–1.55), `FogExp2`, shadow map `PCFShadowMap` enabled
  **only when not `SOFT`** (667). `SOFT` is set by regex-matching the unmasked GL
  renderer string for swiftshader/software/llvmpipe/basic-render (658–665) — i.e.
  CI headless Chromium is `SOFT`, a real GPU usually is not.
- Lights: hemisphere + moon directional (only shadow caster, 1024² map, ±6 m
  ortho box, bias -0.0004) + fill directional + `faceKey` directional +
  `charFill` point + 2 lantern points + 3 per-head `faceFill` points + Lucien
  rim/palm points + fox/door/crystal points. A typical bridge frame has ~12
  lights in every `MeshStandardMaterial` shader; point-light `distance` does not
  remove them from the shader. There is **no `scene.environment`/envMap anywhere**,
  although many materials set `envMapIntensity` and metalness up to .94 (A-11).
- Materials: `std()` = `MeshStandardMaterial`; `cmat()` adds `rimify()` — an
  `onBeforeCompile` fresnel emissive term injected after
  `#include <emissivemap_fragment>`, with `customProgramCacheKey = "bwm-rim"` for
  all rim materials (1403–1420). Painted canvas textures carry most surface detail;
  there are no normal/roughness maps. `M(geo, mat, x, y, z, shadow)` (878) defaults
  `castShadow = receiveShadow = true` for almost every mesh, including fingers,
  hair locks and ornaments.
- Weather/VFX (all in `updateScene`, 4531–4595, plus builders 1334–1394):
  - Rain: 3 instanced plane layers, 1500+1050+420 = **2,970 instances**, matrices
    recomputed on CPU every frame when `envRain > 0`; wind slant oscillates.
    Rain amount/depth-scale per stage via `applyEnv` (`rain`, `rz`).
  - Splash rings: 300 instanced rings at bridge-puddle coordinates, matrix +
    instance colour updated per frame; the mesh is offset by `envX` so the same
    puddle pattern is transplanted onto under/passage/door stages.
  - Footstep bursts: 6 fixed events (`BURSTS`, 1371) at frames 7/94/107/198/225/237
    only — i.e. beat 1–2; later walking (beats 6, 12, 21, 24–26…) has no bursts.
  - Lantern flames (crossed alpha planes + glow sprites) flicker/rotate every
    frame regardless of stage; `magicFar` points drift every frame (visible only
    on stage B); clouds drift with a `(t % 60)` wrap.
  - Dust/drips: `dustPoints`/`driftDust` for under/passage/door/chamber.
  - Lucien aura: 2 glow sprites + rim light + 170 rising points; fox/door/crystal
    glows are sprites + point lights. No bloom/post chain; glow is additive sprites.
- Grade: `drawGrade(f)` (4608) paints the 1920×1080 `#grade` 2D canvas every frame:
  cold/warm wash, memory colour-drain, thunder flashes at F792/F804, focus
  vignette, top gradient, tiled 480×270 grain (16 `drawImage`s, `overlay`
  composite), transition fades, and full black at F4320.

### 1.8 Transitions

`drawGrade` fades at cuts `[961, 1001, 1041, 1131, 1371, 2761, 2881, 3121, 3721]`
(4643): alpha ramps in over 9 frames before and out over 11 after, peaking at
`ss(1) * .9` — **never fully opaque**, so the set/actor teleport underneath is
~10% visible at the cut frame. Memory cuts fade through warm light, others through
near-black. Environment config (background, fog, lights, exposure, rain) snaps
instantly at the stage boundary under the fade; only the memory drain
(1080–1130) is gradual, and it only lerps 3 of the config values. Subtitles are
drawn above the grade (DOM) / after it (export), so they do not fade with cuts.
Beat boundaries inside a set have no transition, as intended.

### 1.9 Subtitles

- `SUBS` (480–494): 11 entries `[startSec, endSec, who, text]` mapped to
  `{from: round(start*24)+1, to: round(end*24), who, text}`. `who` is `"kael"`,
  `"elara"` or `""` and is used only for mouth movement; displayed text never
  carries a speaker name (correct per ruling).
- `subtitleAt(f)` returns the last matching line; `subtitleAlpha` fades in over
  3 frames / out over ~4 (alpha is 0 on the first frame and .25 on the last).
- DOM bar: `updateSubtitle(f, enabled)` (4712) honours the CC toggle.
  Export bar: `drawSubtitle(x, f)` (4727) paints the same text at 1920×1080 with
  auto-shrinking font — and **ignores the CC toggle** (A-05).
- SRT export is generated from `SUBS` (`(from-1)/FPS → to/FPS`), which does **not**
  match the repo `subtitles.srt` timings on 10 of 11 lines (A-05).

### 1.10 Export / render architecture

- `exportPNG(f, subs, done)` (4668): resizes renderer to 1920×1080, renders,
  composites film + grade (+ subtitle if enabled) to an offscreen canvas, restores
  preview size, re-renders, `toBlob` PNG. Filename
  `the-boy-without-magic_ep01_F####.png`.
- `filmComposite` (4683): `begin()` sets renderer to 1920×1080 — **or 1280×720 when
  `SOFT`** — `frame(f, out)` renders and `drawImage`s film + grade + subtitle into
  a 1920×1080 canvas (upscaling the 720p render on software GL), `end()` restores.
- `renderWebM(mime)` (4956): renders the selected range (full film or one beat)
  frame-by-frame into `out.captureStream(0)` + `track.requestFrame()`, paced by
  `sleepUntil(t0 + i*1000/FPS)`, recorded by `MediaRecorder` at 16 Mbit/s,
  VP8 preferred over VP9. Fallback if `requestFrame` is missing:
  `captureStream(FPS)` (clock-sampled). All chunks are held in memory; no cancel;
  controls are disabled during render; progress text is
  `Rendering F#### · N%`, then `Done — silent WebM downloaded.`
- Preview sizing: `sizeRenderer()` (4654) — width = clamp(stageWidth × min(DPR,1.75),
  640, 1600), or 960 when `SOFT`; aspect fixed 16/9. The grade overlay is always
  1920×1080 regardless of preview resolution.
- CI: `render/render.mjs` (Playwright) opens `index.html` in headless Chromium
  (SwiftShader), clicks full-film mode + `#webmBtn`, waits for the download
  (100 min timeout), saves `output/film.webm`. The workflow then re-times with
  ffmpeg `setpts=N/(24*TB),fps=24`, encodes H.264 CRF19 + silent AAC, verifies
  with ffprobe (duration 175–185 s, 1920×1080, **frames ≥ 4200**) and non-blank
  stills at 10/90/170 s, and uploads MP4 + `subtitles.srt` + report as an artifact.
  The workflow triggers on push to **`main` only** (plus `workflow_dispatch`).
- `package.json`: private, `type: module`, single devDependency
  `playwright ^1.49.1`, no scripts, **no lockfile** in the repo.

### 1.11 Player UI

Static HTML/CSS + `show/play/pause` (4801–4863): veil play button over the stage,
full-film / selected-beat mode buttons, play/pause, prev/next frame, scrub slider
(1–4320) with frame/timecode readout, CC toggle, PNG frame button, SRT download,
WebM render with progress bar, 36 beat chapter buttons (built by `buildBeats`,
4770), production-notes `<details>`, keyboard Space/←/→/R, `#F####` hash deep-link
on load (`startFilm`, 5039). If WebGL fails, a `.gl-fail` message is shown and the
player/subtitle/SRT still work (`renderFrame` defaults to a no-op, `exportPNG`/
`filmComposite` stay `null` and are guarded). `show()` rewrites several DOM text
nodes and toggles `active` on all 36 beat buttons on every displayed frame.

---

## 2. Prioritized problem list

Format per problem: **Problem / Root cause / Affected / Consequence / Proposed
solution / Verification / Wave.** Waves: 2 = character/rig/facial, 3 =
animation/acting/interaction, 4 = environment/lighting/VFX, 5 =
camera/transitions, 6 = architecture/perf/QA. Section 3 re-lists every problem by
wave.

### P0 — correctness of the delivered film / render pipeline

#### A-01. CI render is 720p-upscaled and shadowless, but reported as 1920×1080
- **Problem:** On software GL (`SOFT`, which includes CI SwiftShader),
  `filmComposite.begin()` renders at 1280×720 and `frame()` upscales into the
  1920×1080 composite; `renderer.shadowMap.enabled = !SOFT` disables all shadows.
  The CI MP4 therefore never contains native-1080 detail or any shadow, while
  README/workflow present it as a 1920×1080 render and ffprobe only checks the
  container size.
- **Root cause:** Performance guard for software rendering (658–668, 4684–4695)
  silently changes image quality instead of only preview quality.
- **Affected:** `SOFT` detection (658), `sizeRenderer` (4654), `filmComposite`
  (4683), `render/render.mjs`, workflow verify step.
- **Consequence:** The artifact the user reviews/voices over is softer and lit
  differently from the same film on a real GPU; shadow-dependent staging (contact,
  chamber, door) cannot be judged from CI stills; "verified 1920×1080" is true of
  the container, false of the render.
- **Proposed solution:** Decide explicitly: either render CI at native 1920×1080
  with shadows (accept longer CI, possibly chunked by beat), or keep the fast path
  but label it honestly everywhere and add a native-quality gate for release.
  Do not let `SOFT` change exported pixels without a visible flag in the report.
- **Verification:** Render one beat both ways; compare PNG stills at F120/F2400/
  F4080 pixel dimensions of detail (e.g. face plate, slab texture) and shadow
  presence; ffprobe report must state render resolution, not just container.
- **Wave:** 6 (with 4 for shadow look).

#### A-02. WebM frame count/timing is assumed, not guaranteed; CI accepts 120 missing frames
- **Problem:** `renderWebM` paces by wall clock and `requestFrame()`; if a frame
  takes longer than 1/24 s (normal on SwiftShader), timestamps bunch up and the
  encoder may drop/merge frames. The `captureStream(FPS)` fallback is
  clock-sampled and can duplicate/drop by design. Nothing counts captured frames.
  CI then re-times by frame index (`setpts=N/(24*TB)`) assuming exactly 4320
  frames, but verification only requires `nb_read_frames >= 4200` and duration
  175–185 s — up to 5 s of film can be missing/duplicated and still pass.
- **Root cause:** MediaRecorder/canvas-capture is a real-time API used as an
  offline frame-exact renderer; verification thresholds were set loose to absorb it.
- **Affected:** `renderWebM` (4956–5026), `filmComposite.frame` (4688),
  `.github/workflows/render-video.yml` encode + verify steps, `render/render.mjs`.
- **Consequence:** Subtitle/voice sync drift, missing acting beats, or duplicated
  holds in the delivered MP4 that no gate catches. This directly threatens the
  user's later voice layback against the `.srt`.
- **Proposed solution:** Make capture frame-exact (count `requestFrame` calls and
  verify encoded frame count == range length; fail otherwise), tighten CI to
  exactly 4320 frames / 180.000 s, and consider a deterministic frame-sequence
  export (PNG/WebCodecs) for CI instead of MediaRecorder timing.
- **Verification:** Force a slow frame (throttle CPU) during a beat render and
  confirm the output still has exactly 120 frames; CI fails if count ≠ 4320.
- **Wave:** 6.

#### A-03. Two acting systems with a visible seam; legacy mouth/state data is dead
- **Problem:** Beat 1 uses legacy states/pose functions; frames 121+ use generic
  tracks. At the seam, Kael's root X goes from `KAEL_X + 37*PX = -0.765` (legacy
  `st.x` at F120) to generic `x=-0.88` — an ~11.5 cm backward snap in one frame.
  Elara matches in X (0.719→0.72) but snaps Z 0→-0.06 and yaw 72°→68°. Camera
  position matches, velocity does not (`KC` spline → smoothstep track). Inside
  the legacy system, `updateScene` overwrites `ks.mouth = mouthFor(...)` and
  `es.mouth = 0`, so the hand-authored mouth tracks in `kaelState` and
  `ELARA_MOUTH`/`KAEL2_MOUTH`/`mouthAt` never reach the screen (`KAEL2_MOUTH`
  starts at F195, but `kaelState` is never called after F120). Dead state fields:
  Kael `ex, ey, handAng, handWater`; Elara `violet`. Legacy blink frames after
  120, `chinDrop` window 158–192, and all legacy keys past 240 are unreachable.
- **Root cause:** A 240-frame 2D-film port was extended to 4320 frames with a new
  director, but the first beat was never migrated and the old data was left in place.
- **Affected:** `kaelState/elaraState/lucienState` (531–620), `poseKael/poseElara/
  poseLucien` (2911–3097), `updateScene` dispatch (4512–4527), `humanBase` +
  track defaults (4005–4019, 4146–4151), `cameraAt3D` vs `camTrack`.
- **Consequence:** A one-frame pop at F121 in the hero's position (the emotional
  peak of beat 2), misleading comments ("same 240 frames", "BEATS 2–36"), and
  integrators editing dead mouth/state data believing it is live.
- **Proposed solution:** Migrate beat 1 onto the generic director (or explicitly
  blend 110–130 between systems), delete or revive the dead mouth arrays/fields,
  and fix the stale comments. Preserve the F120 hand composition deliberately.
- **Verification:** Export F118–F124 PNGs; root positions/yaw/camera must be
  continuous (no >1-frame delta spike); grep shows no uncalled mouth data.
- **Wave:** 3 (seam/acting), 6 (dead code).

#### A-04. Per-frame CPU work: face repaint + texture upload, cloth normals, rain matrices, 1080p grade
- **Problem:** Every displayed frame: each visible character's 512×512 face canvas
  is fully repainted (gradients, 68 iris fibres, seeded RNG) and re-uploaded
  (`tex.needsUpdate`), even when the face is unchanged, turned away, or tiny on
  screen; `waveCloth`/`waveSkirt` rewrite vertices and `computeVertexNormals()`
  for cloak (575 verts), hair falls (~500), overskirt/panels (~750), skirt
  (~1,387) and coat (~1,037); 2,970 rain matrices + 300 splash matrices/colours
  are recomputed; `drawGrade` fills a 1920×1080 canvas several times plus 16 grain
  tiles even for a 640 px preview. `show()` also churns DOM (36 beat buttons).
- **Root cause:** "Pure function of frame" was implemented as "recompute
  everything every frame" with no caching, quantization, dirty-checking, or
  resolution scaling for the grade.
- **Affected:** `makeFace.draw` (1912–2054), `waveCloth` (2184), `waveSkirt`
  (2885), rain/splash in `updateScene` (4550–4575), `drawGrade` (4608),
  `show` (4801).
- **Consequence:** This is the likely frame-time bottleneck on software GL (hence
  A-01/A-02 workarounds) and a battery/thermal cost on real GPUs; playback skips
  frames under load instead of degrading gracefully.
- **Proposed solution:** Cache faces keyed by quantized parameters (redraw only on
  change; lower rate when small/back-turned); move cloth wave to vertex shader or
  skip normal recompute; update rain in shader/instanced attributes; render grade
  at preview resolution and only at 1080p for export; cache DOM writes in `show`.
- **Verification:** Profile F240 (3 faces + rain) and F2400 before/after on
  SwiftShader and a real GPU: ms/frame by section, identical stills at sampled frames.
- **Wave:** 6 (face part 2, cloth/rain part 4).

#### A-05. Subtitle timings disagree between code, repo `.srt`, and export; CC toggle ignored by WebM
- **Problem:** `SUBS` end times differ from `subtitles.srt` on 10/11 lines
  (e.g. line 1: 3.8 vs 3.5; line 9: 162.7 vs 163.0; line 11: 179.7 vs 179.8).
  The in-player SRT download is generated from `SUBS`, so the repo file and the
  downloaded file are different subtitle tracks. Mouth movement follows `SUBS`.
  Separately, `drawSubtitle` always burns subtitles into WebM/PNG-composite
  frames; turning CC off changes only the DOM bar (and PNG via its `subs` flag),
  so a user who disables CC still gets burned-in WebM subtitles.
- **Root cause:** Two sources of truth for timings; export path never received the
  `subsOn` flag that `exportPNG` has.
- **Affected:** `SUBS` (480), `subtitles.srt`, SRT handler (4924), `drawSubtitle`
  (4727), `filmComposite.frame` (4688), `renderWebM` progress (4972).
- **Consequence:** Voice layback sync ambiguity of up to 0.3 s; surprising exports.
- **Proposed solution:** Pick one timing source (the user's ruling: simple
  subtitles, no names; timings to be confirmed), generate `subtitles.srt` from it
  or vice versa, and thread `subsOn` through `filmComposite` with the choice
  labelled in the UI ("burned-in" vs CC state).
- **Verification:** Diff generated SRT vs repo SRT = empty; render one beat with
  CC off and confirm output matches the labelled behaviour.
- **Wave:** 6 (timing data), 3 (mouth sync).

#### A-06. Upgrade branch gets no CI render; CI driver can false-pass readiness and swallow page errors
- **Problem:** Workflow triggers on push to `main` only, so pushes to
  `master-upgrade` (this programme) never render unless manually dispatched.
  `render/render.mjs` waits for `#webmBtn` and `#frameNo` matching `/F\d{4}/` —
  both exist in static HTML (`F0001`) before any JS runs — so a broken app script
  passes readiness, then hangs until the 100-minute download timeout. Page errors
  and console errors are only logged, never fail the run. The poller's
  `process.exit(2)` on render failure skips browser cleanup.
- **Root cause:** Readiness checks test static markup, not app state; error
  handling is log-only.
- **Affected:** `.github/workflows/render-video.yml` (`on.push.branches`),
  `render/render.mjs` (waitForSelector/waitForFunction, pageerror handler, poll).
- **Consequence:** Waves can merge unverified; a broken build burns up to
  100 minutes of CI before failing, or passes with console errors.
- **Proposed solution:** Add the upgrade branch (or PR trigger) to the workflow;
  expose an explicit app-ready flag (e.g. `window.__bwmReady` set in `startFilm`
  after first `show`) and wait for it; fail on `pageerror`; always close browser.
- **Verification:** Break the app script on a scratch branch: CI must fail in
  minutes with the page error in the log; a good push to `master-upgrade` renders.
- **Wave:** 6.

### P1 — quality, robustness, maintainability

#### A-07. Walk cycle is frame-phased, not distance-driven: foot sliding is structural
- **Problem:** `poseBody` walk phase is `f*.42`, swing/lift/bob amplitudes are
  fixed, and root translation comes from track keys with varying speeds and
  easing. Stride frequency therefore cannot match ground speed (e.g. Kael's
  passage walk 3000–3120 covers 4.4 m in 120 frames while legs cycle every
  ~15 frames at ±.34 m). `walk` also eases 0↔1 independently of position keys,
  and legacy Elara steps (`rfX/lfX`) are a third, different gait system.
- **Root cause:** No locomotion model linking root velocity, stride length and phase.
- **Affected:** `poseBody` (3889–3933), all `walk` track keys, `poseElara` legs
  (3005–3013), fox gait in `poseFox` (3837–3852, phase `f*.62`).
- **Consequence:** Visible foot skating in every travelling beat; the production
  script's "no sliding / heel-to-toe" rule cannot be met by key tweaks alone.
- **Proposed solution:** Drive phase from accumulated root distance (still a pure
  function of frame via precomputed track arc length), scale swing by speed, and
  plant feet with simple ground targets during stance.
- **Verification:** Track a foot's world position during stance frames in beats
  6/12/25; stance-foot velocity ≈ 0.
- **Wave:** 3.

#### A-08. No contact system: hands, props and partners are eyeballed, never constrained
- **Problem:** Arm IK targets are (forward, down) pairs in torso space. Hand-to-hand
  (Elara takes Lucien's hand, beat 5), both hands under the branch (beat 15),
  bandage wrapping (beat 18), fox head on palm (beat 19), ribbon hand-off
  (beat 9), hand sliding down the stair wall (beat 12) and shielding the fox
  (beat 31) are all independent track values that merely hope to coincide.
  `trapBranch` rotates on its own track; `ribbon` flies on its own track.
- **Root cause:** No world-space IK targets, attach points, or prop constraints.
- **Affected:** `poseLimb` (2335), `poseBody.arm` (3905), `updateEpisode` prop
  blocks (4428–4446), relevant `kaelTrack/elaraTrack/lucienTrack/foxTrack` keys.
- **Consequence:** Interpenetration/gaps at the film's most emotional contacts;
  any rig proportion change (Wave 2) silently breaks every contact.
- **Proposed solution:** Add named attach/target points (wrist, palm, branch grip,
  fox head, ribbon) and solve arms to world targets for contact beats; keep
  (forward, down) authoring elsewhere.
- **Verification:** Measure hand-to-target distance at contact frames
  (F600, F1775, F2120, F2280, F1095); < 2 cm and no interpenetration in stills.
- **Wave:** 3 (depends on 2 rig anchors).

#### A-09. Rig proportions and hierarchy limits: identical limb lengths, torso/hips disconnect, kneel by root drop
- **Problem:** All humans share arm/leg segment lengths and hip height; only root
  scale differs. Torso leans from the waist while hips/skirt/coat stay on root, so
  deep leans/kneels shear costume from body. Kneeling is root Y drop
  (-.47/-.53) + leg-target blend, with feet targets fixed — boots can sink/float
  and the skirt/coat (root-attached) does not follow the torso. Shoulder Y is
  posed by overwriting `a.sh.position.y` in both pose systems.
- **Root cause:** One generic rig parametrised by radii/scale only; no pelvis
  joint, no spine chain, no ground IK.
- **Affected:** `makeArm` (2256), `makeLeg` (2300), `poseBody` (3889), cast IIFEs
  (torso/hips/skirt/coat attachment), `flatFoot` (2907).
- **Consequence:** Silhouette/proportion upgrades (Wave 2) fight the hierarchy;
  kneel/break beats (8, 14–19, 31) risk costume clipping that keys cannot fix.
- **Proposed solution:** Introduce pelvis/spine pivots, per-character segment
  lengths, costume attachment rules (what follows torso vs pelvis), and ground
  clamping for feet/knees — while preserving the return-object API (Section 4).
- **Verification:** Still set at F930 (break), F1775 (branch), F3665 (shield):
  no costume/body separation, feet/knees on ground plane.
- **Wave:** 2.

#### A-10. Facial system ceiling: painted plate, periodic blink, synthetic mouth, no asymmetry
- **Problem:** One front sphere-patch plate per character; profile/back views rely
  on hair/cheat angles. Expression vocabulary is 12 scalars; smile is negative
  `sad`; brows/mouth are symmetric; eyelids don't change shape; blink is a fixed
  89-frame metronome in the generic system; mouth is a sine syllable envelope with
  the same 34% pause in every line, not phoneme shapes. Painted nose + geometric
  nose can double in three-quarter view. Face is untoned while body is ACES-toned,
  so face/body match shifts with stage exposure.
- **Root cause:** 2D painted-face approach carried into 3D without an expression
  rig or viseme set.
- **Affected:** `makeFace` (1810), `makeHead` plate (2103–2108), `faceOf` (3934),
  `mouthFor` (497), `blinkEvery` (509).
- **Consequence:** Acting ceiling for close beats (3, 4, 22, 28–29, 36); repetitive
  blinking; lip-sync will not match the user's later voice recording.
- **Proposed solution:** Keep the painted identity, add: asymmetric brow/lid
  controls, smile/cheek separation, blink scheduling with variation (seeded by
  beat), viseme-ish mouth shapes driven by subtitle text timing, and exposure
  compensation for the plate per stage.
- **Verification:** Close-up stills F300/F420/F2640/F4265; blink intervals vary;
  mouth shapes differ for "promised" vs "kindness" at matched frames.
- **Wave:** 2 (facial), 3 (acting tracks).

#### A-11. Lighting/material debt: no environment map, ~12 lights, fake contact shadows, camera-following keys
- **Problem:** `envMapIntensity`/metalness are set with no envMap, so metals and
  wet stone have nothing to reflect; gloss is faked with additive sheen streaks
  and contact pools. Every standard material pays for ~12 lights. `faceKey`/
  `charFill` follow the camera, so relighting occurs on camera moves. Contact
  pools are horizontal glow planes at y=0 with a sheen streak toward +Z in world
  space — wrong direction in the chamber (camera looks back +Z) and floating/
  sinking on stairs/water. Moon shadow camera is a ±6 m box aimed at stage origin;
  chamber actors at z≈-3…-10 are at/outside its edge, and the moon still "shines"
  indoors at intensity .8 after F3720.
- **Root cause:** Accumulated local fixes (face fills, pools, sheens) instead of a
  lighting model per set.
- **Affected:** lights (901–920), `rimify/cmat` (1403–1420), `contactPool` (2345),
  `applyEnv` (4347), `updateEpisode` light placement (4482–4486), `M` shadow
  defaults (878).
- **Consequence:** Flat metals, shader cost, inconsistent shadows, pools that
  read as decals in later sets.
- **Proposed solution:** Add a small generated environment (PMREM from the sky
  gradient) or remove envMapIntensity/metalness pretence; budget lights per stage
  (disable lantern/face lights when irrelevant); orient pools to camera/set;
  fit shadow camera per stage or use blob shadows deliberately indoors.
- **Verification:** Stills F240/F1800/F3900 with/without env; light count per
  stage logged; shadow presence checked in chamber.
- **Wave:** 4.

#### A-12. Sets are offset in one scene and only partially culled; bridge world is always live
- **Problem:** `applyEnv` toggles only `memorySet/underSet/passageSet/doorSet`,
  sky/moon/clouds, rain and splash. The entire bridge/castle/lantern/mountain
  world at the origin is never hidden; lantern flames and `magicFar` update every
  frame on every stage; lantern PointLights remain in shaders at x=±3.45 while
  the camera is at x=140. Frustum culling saves most draw calls, but sprites,
  `frustumCulled=false` rain/points and lights do not cull. Splash/rain patterns
  are bridge-local and transplanted by `envX` offset (puddle splashes appear on
  door/passage floors). Stage ranges and visibility ranges are magic frame
  numbers duplicated across `stageAt`, `updateEpisode`, `drawGrade` cuts and tracks.
- **Root cause:** Single-scene offset staging without a set manager.
- **Affected:** bridge builders (922–1394), `applyEnv` (4347), `updateScene`
  weather block (4530–4595), `stageAt` (4340).
- **Consequence:** Wasted CPU/shader cost, wrong-place weather details, and
  fragile edits (changing a beat boundary means hunting frame literals).
- **Proposed solution:** Group bridge world as `bridgeSet`, toggle/update per
  stage, give each stage its own rain/splash placement or disable splash off-bridge,
  and centralise stage/visibility ranges in one table derived from beats.
- **Verification:** Per-stage draw-call/light counts (renderer.info) before/after;
  no bridge lantern light in chamber shader; splashes only where puddles exist.
- **Wave:** 4 (sets/weather), 6 (range table).

#### A-13. Camera: fixed 40° FOV, smoothstep pulsing, no roll/focus, cheat-dependent faces
- **Problem:** `camTrack` segments all ease with `ss` (velocity zero at each of 79
  keys) — the exact "ease pulsing" the unused `KL` comment warns against; no
  `_lin` keys exist in `camTrack`. FOV never changes (no lens language between
  wide bridge and chamber close-ups); `lookAt` gives no roll; focus is a vignette.
  Several compositions depend on head-cheat clamps rather than camera placement.
- **Root cause:** Camera authored as position/target keys in the generic track
  system without camera-specific interpolation or lens parameters.
- **Affected:** `camTrack` (4249), `cameraAt3D` (4493), `makeTrack` easing (3865),
  camera creation (673), `drawGrade` focus vignette (4628–4636).
- **Consequence:** Stop-start dolly feel inside beats; limited cinematic range for
  Wave 5 upgrades; seam velocity pop at F121 (A-03).
- **Proposed solution:** Camera-specific interpolation (Catmull-Rom like `KC`, or
  per-segment easing), optional FOV/roll channels in `camTrack`, and focus
  expressed as grade parameters keyed to subject distance.
- **Verification:** Plot camera speed per frame for beats 2/12/26; no zero-velocity
  dips at interior keys unless authored as holds.
- **Wave:** 5.

#### A-14. Determinism exceptions and stale hidden state
- **Problem:** (1) Clouds: `x = envX + x0 + (t % 60) * v * 2.4` teleports every
  60 s (visible at F2881 passage cut, under fade). Rain/splash/particle cycles pop
  by design. (2) Output depends on `SOFT`, DPR/preview size, system fonts
  (subtitle metrics), GPU/driver and anisotropy — same frame ≠ same pixels across
  machines. (3) State written only while visible (watcher eye opacity, ribbon
  rotation, trapBranch, door/crystal, fox bandage, Lucien aura/particles, Elara
  gem) goes stale when hidden; today visibility guards hide the staleness, but any
  Wave 4/5 visibility change can expose it. (4) `shownSubtitle` cache and
  `rendering/playing` flags are the only intentional state; seeking during render
  is prevented by disabling controls, but resize during render is ignored and
  `sizeRenderer` after export uses current stage width.
- **Root cause:** Pure-function design with a few pragmatic exceptions, undocumented.
- **Affected:** `updateScene` clouds/weather (4543–4595), `updateEpisode` prop
  blocks, `sizeRenderer` (4654), subtitle font (4732).
- **Consequence:** "Scrubbing always lands on that exact frame" (README/notes) is
  true for pose, not strictly for pixels or hidden props.
- **Proposed solution:** Document the determinism contract precisely; make cloud
  drift wrap seamlessly (modulo field width); reset/pose hidden props from frame
  when they become visible; pin subtitle font metrics for export.
- **Verification:** Seek F4320→F1→F2881→F120 and compare stills vs direct seeks;
  cloud positions continuous across F2880/F2881 apart from the cut.
- **Wave:** 6 (contract), 4 (clouds/weather), 5 (cut behaviour).

#### A-15. Draw-call and geometry proliferation outside the instanced systems
- **Problem:** Instancing is good where used (slabs, balusters, pines, windows,
  rain, splash), but characters and sets are hundreds of individual meshes:
  ~40 hand meshes per character, ~25–40 hair locks each, market goods as
  individual balls (14 per crate × ~10 crates), battlements/rocks/twigs/stall
  parts as individual boxes/cylinders. `ball()` allocates a new
  `SphereGeometry(24,18)` per call; `std()`/`cmat()` create new materials in
  loops; `M()` makes nearly everything a shadow caster+receiver. Static estimate:
  several hundred draw calls on bridge beats, more in shadow pass; not measured.
- **Root cause:** Builder convenience (`M`, `ball`, `box`, `cyl`) with no sharing
  or merging policy.
- **Affected:** `ball` (896), `M` (878), `makeHand` (2201), hair builders,
  `buildMemory`/`buildPassage`/`buildCastle` loops, `rocks` (3136).
- **Consequence:** CPU draw overhead compounds A-04; shadow pass doubles it on GPU.
- **Proposed solution:** Share geometries/materials by key, instance or merge
  static set dressing, restrict shadow casting to hero geometry, and add a
  renderer.info budget check per beat in QA.
- **Verification:** Log `renderer.info.render.calls/triangles` at one frame per
  beat before/after; stills unchanged.
- **Wave:** 6 (with 2/4 for character/set specifics).

#### A-16. Hard-coded timeline constants everywhere
- **Problem:** 120-frame beats, 36 beats, stage frame ranges, cut frames, burst
  frames, bandage frame 2072, thunder frames 792/804, focus window 112–165 and
  1920×1080 literals (export, subtitle, grade) are scattered across pose, env,
  grade, player and export code, despite `FPS/FRAMES/W/H` existing. `beatOf`,
  `buildBeats`, `rangeOf`, `show` each re-derive beat geometry.
- **Root cause:** Single-episode file grown by accretion.
- **Affected:** 476, 4340, 4406–4413, 4619–4652, 4727–4752, 4770–4817, 3853.
- **Consequence:** Any retiming (even ±1 beat) is a repo-wide hunt; waves editing
  in parallel will collide on literals.
- **Proposed solution:** One `TIMELINE` table (beats, stages, cuts, events)
  consumed by all systems; keep frame numbers as data, not code.
- **Verification:** Grep for bare `120|4320|1920|1080` outside the table/constants
  returns only justified cases.
- **Wave:** 6.

#### A-17. Opaque Three.js bundle: no version, source, or licence record
- **Problem:** Line 380 is 865 KB of minified JS as a base64 data URI, including
  addons (`RoundedBoxGeometry`). No version string, build recipe, or licence
  notice is recorded in the repo (README only says "Three.js, inlined").
  `rimify` depends on shader chunk names (`emissivemap_fragment`, `normal`,
  `vViewPosition`) that can change between three versions; failure mode is silent
  (string replace no-ops). Data-URI scripts also block strict CSP deployment.
- **Root cause:** Self-contained-file requirement met by pasting a bundle.
- **Affected:** line 380, `rimify` (1403), README files table.
- **Consequence:** Cannot audit, patch, upgrade, or legally attribute the largest
  dependency; integrators cannot know which three API surface is safe.
- **Proposed solution:** Record three version + addons + build command + licence in
  README (keep the single-file deliverable); add a runtime assert that rim
  injection actually happened; consider a reproducible bundle script in `render/`.
- **Verification:** Fresh checkout can rebuild byte-identical (or functionally
  identical) line 380 from recorded sources.
- **Wave:** 6.

### P2 — polish, edge cases, documentation truth

#### A-18. Fox bandage pops in fully-formed; fox glow during the failed spell needs care
- **Problem:** `fox.bandage.visible = f >= 2072` (3853) — the complete wrapped
  bandage appears in one frame mid-beat-18, before Kael's wrapping keys finish
  (~2120). Fox `glow` rises to .34 at F1975 during Kael's failed spell; script
  allows a faint injury-glow, but any increase risks reading as Kael's magic.
  Fox contact pool is inside `fox.root`, so it rotates with yaw and sits at
  y=.035 above floodwater.
- **Root cause:** Boolean visibility instead of a wrap progression.
- **Affected:** `poseFox` (3853–3859), `foxTrack` glow keys (4216–4218), fox pool
  (3798–3801).
- **Consequence:** Continuity pop on a story-critical prop.
- **Proposed solution:** Stage bandage wraps (show 1→4 wraps + knot across
  2072–2160), keep fox glow clearly fox-local, counter-rotate/flatten pool.
- **Verification:** Stills F2071/F2072/F2120/F2160 show progressive wrapping.
- **Wave:** 3 (bandage acting), 2 (fox rig).

#### A-19. Transition fades peak at 90% and env snaps underneath
- **Problem:** Grade fades multiply to max .9 alpha; background/fog/lights/
  exposure/rain snap at the cut frame; subtitles don't fade. Memory colour-drain
  lerps only hemi/moon/exposure, then snaps to bridge config at 1131.
- **Root cause:** Fade implemented as overlay alpha, not as env interpolation.
- **Affected:** `drawGrade` cuts (4642–4651), `applyEnv` config table (4362–4400).
- **Consequence:** Faint double-image of both sets at every cut; lighting pop
  visible through the fade on bright memory→bridge return.
- **Proposed solution:** Peak fade at 1.0 (or crossfade env configs over the same
  window); include subtitle alpha in cut fades for export parity.
- **Verification:** Frame-step F960–962, F1130–1132, F3720–3722: no ghost set.
- **Wave:** 5 (with 4 env).

#### A-20. Water, puddles and reflections are static fakes
- **Problem:** Floodwater is a transparent standard-material plane with no normal
  motion, ripples only from splash rings at bridge coordinates; puddles are glossy
  shapes with no reflection source (A-11); sheen streaks are additive planes that
  don't track lantern/camera. Branch lift and fox movement produce no water
  response despite script ripples.
- **Root cause:** No water shader/reflection budget in the original build.
- **Affected:** under-bridge water (3320–3323), puddles/sheen (1206–1233),
  splash system (1352–1370).
- **Consequence:** Under-bridge beats (13–23) sit on visually dead water.
- **Proposed solution:** Animated normal/opacity ripple shader for floodwater,
  ripple rings keyed to branch/fox/paw events, env reflection via A-11.
- **Verification:** Stills/video F1500/F1775 show moving water and event ripples.
- **Wave:** 4.

#### A-21. Player UX/accessibility gaps
- **Problem:** `show()` DOM churn every frame (A-04); subtitle `aria-live` region
  changes text without announcement control; Space key handler also fires when
  focus is on buttons (preventDefault may fight native activation); reduced-motion
  media query only disables UI transitions; hash deep-link is read once and never
  updated; beat mode's `selBeat` is overwritten by `show`, so mode semantics are
  "current beat" rather than a chosen beat; no playback-speed or quality control
  when frames skip under load.
- **Root cause:** Player grew around the film; a11y/UX pass not done.
- **Affected:** player block (4753–5050), CSS (9–261), subtitle markup (280–282).
- **Consequence:** Screen-reader noise, keyboard surprises, no graceful degradation.
- **Proposed solution:** Cache DOM writes, manage live-region politely, scope
  keyboard shortcuts, sync hash on pause/seek, add quality toggle tied to A-04.
- **Verification:** Keyboard-only run-through; screen-reader subtitle check;
  hash round-trip F2400.
- **Wave:** 6.

#### A-22. Export robustness: memory, no cancel, silent failure modes
- **Problem:** WebM chunks for 180 s at 16 Mbit/s (~360 MB theoretical) are held in
  memory as one Blob; there is no cancel button (controls disabled, keyboard
  guarded); render errors collapse to one generic message with the exception
  discarded; PNG `toBlob` null is handled only by silent return in the click
  handler; `filmComposite.end()` runs even if `begin()` threw.
- **Root cause:** Happy-path export implementation.
- **Affected:** `renderWebM` (4956–5026), PNG handler (4895), `downloadBlob` (4908).
- **Consequence:** Long renders can OOM or trap the user; failures are undebuggable.
- **Proposed solution:** Stream chunks to disk where possible (or lower bitrate
  with quality note), add cancel, surface error name/message in the render note.
- **Verification:** Cancel mid-beat render; forced encoder failure shows a real error.
- **Wave:** 6.

#### A-23. No tests, no lockfile, floating toolchain
- **Problem:** No test suite, lint, or type checking anywhere; `package.json` has
  no scripts and no lockfile, so `npm install` floats Playwright within ^1.49.1
  and its Chromium; actions are tag-pinned only (`@v4`). The only verification is
  the full 4320-frame render + loose ffprobe checks (A-02).
- **Root cause:** Single-file film project; QA = watch the render.
- **Affected:** `package.json`, workflow install steps, absence of `tests/`.
- **Consequence:** Toolchain drift can change render output/behaviour unnoticed;
  waves have no fast regression gate below a full render.
- **Proposed solution:** Commit lockfile, pin actions by SHA, add fast checks:
  track-data validation (sorted keys, ranges), subtitle/SRT consistency, seam
  continuity, still-frame smoke renders per beat in CI.
- **Verification:** CI fast job fails on deliberately broken track/SRT data.
- **Wave:** 6.

#### A-24. Documentation claims that code does not support
- **Problem:** README/notes claim: CI renders "every one of the 4320 frames"
  (A-02: not verified), 1920×1080 (A-01: upscaled on CI), "every pose is a pure
  function of the frame number" (A-14 exceptions), "beats join without resets
  inside a set" (memory teleports at 1001/1041 inside the set, under fades),
  bandage "appears while Kael wraps the paw" (A-18 pop), subtitle timings as one
  track (A-05). Production script additionally specifies recorded voices/Whisper
  timing, 2D direction, spline motion and phoneme lip-sync — superseded by the
  user's silent-film ruling and the 3D implementation; script should be annotated
  so future seats don't implement audio.
- **Root cause:** Docs written aspirationally; script predates rulings.
- **Affected:** `README.md`, notes markup (340–376), script header/rules (lines 5–32).
- **Consequence:** Integrators trust claims instead of code; risk of audio work
  being started against the ruling.
- **Proposed solution:** Correct claims to match verified behaviour; add a rulings
  banner to the script (silent, no audio, subtitles without names).
- **Verification:** Each README claim traces to a gate or code path.
- **Wave:** 6.

#### A-25. Transparent-object sorting and alpha hazards
- **Problem:** Many transparent/additive objects with manual `renderOrder` only in
  places (face plate 3, sheens 2, rain 8, splash 4, bursts 5, spill 3, water 1);
  glow sprites, hair-fall alpha sheets (`transparent + alphaTest .14`), sheer
  overskirt/panels, lantern glass/flames and contact pools rely on default depth
  sorting. Face plate has `depthWrite:false` over the skull. Sorting artefacts
  are view-dependent and will shift as Wave 4/5 change sets/cameras.
- **Root cause:** Ad-hoc renderOrder per effect, no transparency policy.
- **Affected:** `glowSprite` (698), face plate (2103), hair falls (2620, 2802),
  overskirt/panels (2591–2607), lantern builder (1274), pools (2345).
- **Consequence:** Halo/veil popping, hair-over-face or pool-over-boot artefacts
  in some angles.
- **Proposed solution:** Document a renderOrder/alpha policy; prefer alphaTest
  cutout where possible; audit worst angles per beat.
- **Verification:** Orbit stills at beats 5/18/31 from film cameras; no sorting pops frame-to-frame.
- **Wave:** 4 (with 2 for hair/face).

#### A-26. Character identity is scattered literals, not data
- **Problem:** Each character's colours, proportions, face config, hair parameters
  and costume are inline literals inside three IIFEs plus texture painters.
  There is no single place that states the model lock (Kael messy black hair/
  blue-grey eyes/brown tunic/cloak; Elara silver/violet/white-blue; Lucien white/
  golden/black coat/violet aura; fox silver-grey + bandage; watcher concealed),
  so Wave 2 changes can drift identity silently. Elara/Lucien hair colours are
  deliberately blue-grey in shadow (2531, 2693) — easy to "fix" wrongly.
- **Root cause:** Builder-per-character authoring.
- **Affected:** cast IIFEs (2390–2883), cloth/hair texture painters (1475–1801),
  face configs (2455, 2608, 2792).
- **Consequence:** Identity regressions across waves; review has no reference.
- **Proposed solution:** Extract a `CAST` definition table (colours, proportions,
  face params) consumed by builders, without changing output; snapshot stills as
  identity reference.
- **Verification:** Before/after stills identical at F240/F600/F1800.
- **Wave:** 2.

#### A-27. `rimify` shader injection is fragile and unvalidated
- **Problem:** String-replace injection into `MeshStandardMaterial` fragment
  shader; if the chunk name or `normal`/`vViewPosition` availability changes
  (three upgrade, A-17), rim silently disappears or shader fails to compile.
  All rim materials share `customProgramCacheKey "bwm-rim"`; correctness relies on
  three's program-cache key also covering material defines.
- **Root cause:** No supported rim-lighting extension point used.
- **Affected:** `rimify` (1403–1416), all `cmat` materials.
- **Consequence:** Silent look change or black materials after a bundle update.
- **Proposed solution:** Assert injection success at startup; record three version
  (A-17); consider `onBeforeCompile` with explicit program cache key including
  rim parameters.
- **Verification:** Console assert passes; rim visible in F240 still after any bundle change.
- **Wave:** 6 (with 4 look check).

#### A-28. Beat/stage geography vs script: descent and memory boundaries
- **Problem:** Script beat 12 (descent, 1321–1440) plays partly on the bridge
  stage (under-set appears 1371, Kael teleports to stair top under fade); memory
  beat 10 returns to bridge at 1131, not at beat end 1200; watcher beat replaces
  Kael entirely (hidden) rather than intercutting; chamber entry teleports Kael/
  fox through the door at 3721 under fade. These are defensible film choices but
  are encoded as magic ranges (A-16) and contradict script continuity rule 1
  ("never reset … at a beat boundary") without a recorded decision.
- **Root cause:** Stage system built around set offsets, not beat geography.
- **Affected:** `stageAt` (4340), `updateEpisode` visibility (4406–4413),
  `kaelTrack/foxTrack` teleport keys, `drawGrade` cuts.
- **Consequence:** Future seats may "fix" intentional choices or miss real pops.
- **Proposed solution:** Record staging decisions per boundary in the timeline
  table (A-16); smooth the descent geography if Wave 5 revisits it.
- **Verification:** Boundary still pairs (F1370/71, F1130/31, F3720/21) reviewed and signed off.
- **Wave:** 5 (with 4 sets).

---

## 3. Wave mapping

| Wave | Problems | Notes |
|---|---|---|
| **2 — character / rig / facial** | A-09, A-10, A-26; parts of A-04 (face cache), A-15 (hair/hand draw calls), A-18 (fox rig), A-25 (hair/face alpha) | Preserve return-object API (§4); identity stills before/after |
| **3 — animation / acting / interaction** | A-03, A-07, A-08, A-18; parts of A-05 (mouth), A-10 (acting tracks) | Seam fix first; contacts need Wave 2 anchors |
| **4 — environment / lighting / VFX** | A-11, A-12, A-20; parts of A-01 (shadows), A-04 (rain/cloth), A-14 (clouds), A-19 (env crossfade), A-25, A-27 (look) | Light budget + env map decision early |
| **5 — camera / transitions** | A-13, A-19, A-28; parts of A-03 (camera seam), A-14 (cuts) | Camera interpolation change affects every beat — gate with stills |
| **6 — architecture / perf / QA** | A-01, A-02, A-04, A-05, A-06, A-14, A-15, A-16, A-17, A-21, A-22, A-23, A-24, A-27 | Frame-exact export + CI gates protect all other waves |

Suggested order of attack (dependency, not priority): A-06/A-23 fast gates →
A-03 seam → A-04 perf → A-01/A-02 render truth → then wave feature work.

---

## 4. Key API surface integrators must preserve

Everything is global scope in one classic script. Renaming or reordering these
breaks the player, export, or CI. `render/render.mjs` additionally depends on DOM
ids `#webmBtn`, `#frameNo`, `button[data-mode="full"]`, and the progress text
regex `Rendering F\d{4} · \d+%` / `Done — silent WebM downloaded.` /
`The render failed…` in `renderMessage` output — do not change those strings
without updating `render/render.mjs`.

### 4.1 Constants and data (exact names/shapes)

- `W, H, FPS, FRAMES` = 1920, 1080, 24, 4320 (389). `DEG`, `PX` (642).
- `BEATS`: 36 × `[title, blurb]` (438). `beatOf(f)` → 0–35 (476).
- `SUBS`: 11 × `{from, to, who, text}` frame-timed (480); `who ∈ {"kael","elara",""}`.
- `ELARA_MOUTH`, `KAEL2_MOUTH`: number arrays (517–520) — currently dead (A-03);
  delete only with the seam fix.
- `STG = {M:-50, U:50, P:95, D:140}` (3106); stage letters `"B"|"M"|"U"|"P"|"D"`.
- `humanBase`: full generic pose vocabulary (4005–4011). Track pose fields:
  `x,y,z,yaw,lean,headX,headY,headZ,torsoY,torsoZ,shoulder,rF,rD,lF,lD,curlR,
  curlL,spreadR,spreadL,armRY,armLY,armOut,armSwing,wristR,wristL,kneel,knees,
  walk,sad,browL,browK,wide,pupil,gaze,tear,pain,cheek,laugh,mouth0,eyesShut,
  round,gem,aura,palm` (+ `_lin` segment flag). Fox pose fields: `x,y,z,yaw,lie,
  sit,walk,limp,headX,headY,headZ,headLift,ear,tailCurl,tailUp,tremble,glow,paw,
  eyeOpen`. Camera pose: `{px,py,pz,tx,ty,tz}`.
- Face parameter object for `face.draw(p)`: `{open,pupilX,gazeY,mouth,round,
  browLift,browKnit,sad,tear,cheekDrop,chinDrop,pain}`.

### 4.2 Frame evaluation entry points

- `renderFrame(f)` — assigned at 4663 (no-op default at 648 if WebGL fails).
  Contract: pose + render + grade for integer frame `f`, no DOM subtitle.
- `updateScene(f)` (4510) — dispatcher; `f<=120` legacy, else `updateEpisode(f)`
  (4403). `applyEnv(f)` (4347) returns stage letter, sets `envX/envRain`.
  `stageAt(f)` (4340). `drawGrade(f)` (4608). `sizeRenderer()` (4654).
- Player: `show(f)` (4801), `play(from?)` (4830), `pause()` (4824),
  `rangeOf()` (4790) → `[first,last]`, `setMode(m)` (4794); state globals
  `frame, playing, subsOn, rendering, mode, selBeat, endFrame`.
- `window.__bwmShow` (5035): resize/font repaint hook — keep or replace in both places.

### 4.3 Interpolation / utility

- `clamp(v,a,b)`, `lerp(a,b,t)`, `ss(t)`, `K(f,keys)`, `KL(f,keys)` (unused),
  `KC(f,keys)`, `rng(seed)` → `() => [0,1)`, `blink(f,at[])`,
  `blinkEvery(f,off,cycle)`, `mouthFor(f,who)`, `mouthAt(f,from,arr)` (dead path),
  `makeTrack(defaults,keys)` → `(f) => poseObject` (3865). Keys are
  `[frame, partialPose]`; omission = inherit previous value.

### 4.4 Builders and rig objects

- Materials/textures: `ctex(w,h,draw,repX,repY)`, `speckle`, `glowSprite(color,
  sx,sy,opacity)`, `stoneWallTex`, `std(color,rough,extra)`, `M(geo,mat,x,y,z,
  shadow)`, `lathe(profile,seg,phiStart,phiLength)`, `limbGeo(r1,r2,len)`,
  `ball(r,mat,sx,sy,sz)`, `rimify(mat,color,strength,power)`,
  `cmat(color,rough,extra,rimColor,rimStrength)`, `sculpt(geo,fn)`,
  `foldGeo(geo,topY,len,n,amp,phase)`, `clothTex`, `foldShading`, `seam`,
  `limbTex`, `hairTexOf`.
- Head/face/hair/cloth: `makeFace(cfg)` → `{tex,draw}`, `shapeHead(geo,r,jaw)`,
  `makeHead(cfg)` → `{group,face,skin,skull}`, `hairCap(mat,tilt,len)`,
  `lockGeo(len,w,bend,drift)` (cached), `lockAt(parent,mat,x,y,z,len,w,bend,
  drift,rx,ry,rz)` → pivot Group with `userData.rz/rx`, `clump(mat,from,dir,len,
  w,bend)`, `clothSheet(w,h,segX,segY,mat,shapeFn)` (rest shape in
  `mesh.userData.base`), `waveCloth(mesh,f,amp,trail,phase,lift)`,
  `longHair(headG,mat,{seed,back,len,w})` → locks[].
- Limbs: `makeHand(side,skin,slim)` → `{group,fingers:[{joints[3],i}],thumb,
  thumb2,side}`, `poseHand(hand,curl,spread)`, `makeArm(side,opts)` →
  `{sh,el,wr,hand,side}`, `makeLeg(side,opts)` → `{hip,knee,ankle,side}`,
  `poseLimb(joint,mid,forward,down,l1,l2,knee)`, `flatFoot(leg,heel)`,
  `contactPool(color,w,op)` → Group with `userData.sheen`.
- Cast globals and return shapes (preserve field names):
  - `kael`: `{root,torso,chest,head,hairG,cloak,armR,armL,legR,legL,palmGlow,pool}`
  - `elara`: `{root,torso,chest,head,hairFall,locks,skirt,skirtBase,overskirt,
    panels,gemGlow,gemMat,armR,armL,legR,legL,pool}`
  - `lucien`: `{root,torso,chest,head,hairFall,locks,coatSkirt,coatBase,lining,
    tails,gemGlow,gemMat,armR,armL,legR,legL,aura,auraCore,rim,palmGlow,
    palmLight,particles,pBase,pool}`
  - `fox`: `{root,body,head,ears,eyes,tailSegs,legFL,legFR,legBL,legBR,bandage,
    glow,core,light}`
  - `watcher`, `chamberShadow`: Groups from `makeSilhouette(scale,eyeColor)` with
    `userData.eyes[]`, `userData.cloth`.
- Set globals: `memorySet, underSet, passageSet, doorSet` (Groups at `STG`
  offsets), `ribbon`, `trapBranch`, `inscriptionGlow`, `stoneDoor` (hinge Group),
  `doorCarving` (`userData.mat`, `userData.glow`), `doorLight`, `doorDust`,
  `spill`, `crystal` (`userData.mat`, `userData.main`), `crystalCore`,
  `crystalGlow`, `crystalLight`, `chamberDust`, `doorSet.userData.inlay`.
  Dust points are found by name: `underSet.getObjectByName("drips")`,
  `passageSet.getObjectByName("drips")`.
- World globals: `renderer, scene, camera, canvas, overlay, octx, stageEl, SOFT`,
  lights `hemi, moonLight, fill, faceKey, charFill`, `sky, moon, moonGlow,
  moonGlow2, clouds[]`, `lanterns[]` (`{flame,core,halo,light,phase,glass}`),
  `magicFar {pts,base}`, `PUDDLES`, `rainLayers[]` (`{mesh,drops,baseOp}`),
  `splashData, splashMesh`, `BURSTS, burstPts {pts,seeds,per}, burstRings[]`.
- Set-builder helpers: `put, box, cyl, groundPlane, archHole, wallWithArches,
  rocks, dustPoints(n,seed,w,h,d,color,size)` (`userData.base`), `driftDust(p,f,fall)`,
  shared materials `stoneMat, stoneDarkMat, wetGroundMat, woodMat, woodDarkMat`.

### 4.5 Posing / director

- Legacy: `kaelState(f)`, `elaraState(f)`, `lucienState(f)`,
  `poseKael(f,st)`, `poseElara(f,st)`, `poseLucien(f,st)`, `cameraAt3D(f)` →
  `{px,py,pz,tx,ty,tz}`, `KAEL_X, ELARA_X, LUCIEN_X, LUCIEN_Z` (2884).
- Generic: `poseBody(f,rig,p,o)` (`o={chestX,chestZ,breath,phase}`),
  `faceOf(f,p,who,off)`, `poseKaelG(f,p)`, `poseElaraG(f,p)`, `poseLucienG(f,p)`,
  `poseFox(f,p)`, `waveSkirt(mesh,base,f,topY,len,amp,swingX,swingZ,phase)`,
  `swayLocks(locks,f,trail,phase)`.
- Tracks: `kaelTrack, elaraTrack, lucienTrack, foxTrack, camTrack` — each a
  function `(f) => pose`. Stage offsets `MX, UX, PX2, DX` (4004; note `PX` is the
  pixel scale, `PX2` is passage X — do not confuse).

### 4.6 Subtitles and export hooks

- `subtitleAt(f)` → sub|null, `subtitleAlpha(f,sub)`, `updateSubtitle(f,enabled)`,
  `drawSubtitle(ctx,f)` (1920×1080 space).
- `exportPNG(f, subs, done)` (4668; `null` if no WebGL), `filmComposite`
  `{begin(), frame(f,outCanvas), end()}` (4683; `null` if no WebGL),
  `renderWebM(mime)` (4956, async), `downloadBlob(blob,name)`, `srtTime(seconds)`,
  `renderMessage(text,pct)` (progress UI + CI-scraped strings, see above).
- DOM ids used by JS/CI: `film, grade, subtitle, subtitleText, veil, veilLabel,
  playBtn, playIcon, prevBtn, nextBtn, scrub, frameNo, timeNo, subBtn, pngBtn,
  beatNo, beatTitle, beatRange, beatModeNote, srtBtn, webmBtn, exportHint,
  renderState, renderFill, renderNote, beats`; mode buttons `button[data-mode]`,
  beat buttons `.beat[data-frame][data-beat]`.
- Filenames: PNG `the-boy-without-magic_ep01_F####.png`, SRT
  `the-boy-without-magic_ep01.srt`, WebM `the-boy-without-magic_ep01_full-3min.webm`
  / `..._beat-NN.webm`. CI artifact `the-boy-without-magic-ep01-video`.

### 4.7 Invariants other seats must not break

1. Silent film: no audio code, no speaker names in subtitles.
2. Kael emits no magic/glow/aura in any beat (`poseKaelG` forces
   `kael.palmGlow.material.opacity = 0`; legacy `palmLight` glow at F112–120 is
   lantern light on his palm — keep it reading as reflected light, not magic).
   Violet = Lucien only; pale blue = fox/door/crystal only.
3. Frame purity: pose/weather/grade as functions of integer frame; seeking exact.
4. F4320 is full black (cut to black); F1 is the opening wide.
5. Bandage stays on the fox from beat 18 to the end; watcher face never revealed.
6. Single self-contained `index.html`, no external requests, works offline.
7. Export composite = film + grade + subtitle at 1920×1080 canvas size
   (render-resolution truth is A-01, to be fixed explicitly, not silently).

---

## 5. What was not verified

No browser execution, render, or profiling was run for this audit; visual quality,
actual draw calls, frame times, and whether contacts interpenetrate on screen are
inferred from code and must be confirmed with stills/video by the owning waves.
Three.js version inside the bundle could not be determined from the repo (A-17).
The production script was skimmed by beat (36 beats, frame lines F0001–F4320);
its per-frame text is templated repetition of beat actions, so beat-level intent
was used, not line-level detail.
