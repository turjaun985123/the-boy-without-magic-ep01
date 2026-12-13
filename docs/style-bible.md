# THE BOY WITHOUT MAGIC — Style Bible (Director)

**Seat:** Director. No animation code in this document — staging law for coders.
**Verified against:** `episode-02/src/app.js` (5298 lines) and `src/app.js`
(Episode 1, 4851 lines) at repo HEAD `370657c` (the task brief said `8ebdac3`;
the checkout is `370657c` — coordinator to confirm which is canonical),
`episode-02/script/episode-02-production-script.txt`,
`docs/episode-02/DIRECTOR-ANALYSIS.md`, `DIRECTOR-REREVIEW.md`,
`POLISH-REPORT.md`, `docs/EPISODE-02.md`. Line numbers below are Ep2
`episode-02/src/app.js` unless marked Ep1.
**Companion:** `docs/assets.md` (what exists), `docs/episode-02/shots.json`
(72 shots, 36 beats × 2, exact staging).

---

## 1. Units, axes, coordinate frames (verified, not assumed)

- **1 unit = 1 metre.** Evidence: human hip height 0.955, leg segments
  0.45 + 0.435, arm segments 0.285 + 0.265 (`poseBody`, L4020–4078);
  door slab 2.12 m wide × 3.84 m tall (L3297–3303); `PX = 0.0031`
  m per 2D production pixel (L344).
- **Up axis +Y.** Ground plane y = 0 (chamber floor y = 0.01, L3334).
- **World vs doorSet-local:** the chamber set (`doorSet`) sits at world
  x = `STG.D = 140` (L2852, L3217). Character/camera tracks author
  `x: DX + …`. **All coordinates in shots.json are doorSet-local metres**
  (x right when facing into the chamber, z toward the entrance).
  Coder adds `DX = 140` to every x for characters/camera; set props are
  already doorSet children and take local coordinates directly.
  y and z are identical in both frames.
- **Chamber deepens toward −z.** Entrance door plane z = −1.95,
  crystal/dais z = −10.2, archive z ≈ −9.6…−14.8, back wall z = −17.5.
- **Yaw convention:** `root.rotation.y = yaw * DEG` (L4031, fox L3911).
  Yaw 0 = facing +z (toward entrance/camera-south), yaw 180 = facing −z
  (deep into chamber), yaw 90 = facing +x (name wall), yaw 270 = facing −x
  (archive). Facing direction vector = `(sin yaw, 0, cos yaw)`.
  Yaw to face a target: `atan2(dx, dz)` in degrees.

### Forward axis per character — VERIFIED from geometry

All rigs are built **facing +z in local space**; yaw rotates that forward.

| Character | Evidence (local +z features) |
|---|---|
| Kael | Nose bridge/tip z +0.112/+0.121, face plate +z, face fill z +0.52 (L1836–1859); toe z +0.148 (L2078); cloak behind torso |
| Elara | Same `makeHead`/`makeLeg` builders; gem z +0.108…+0.112 (L2297–2398). **Not shown in Ep2** (`showElara=false`, L4529) |
| Lucien | Same builders; chest gem z +0.148 (L2514); palm glow forward. Ep2: threshold silhouette only, beats 34–36 |
| Moon-fox | Head z +0.27, muzzle/nose z +0.13/+0.225, tail z −0.33…−0.88 (L3812–3864). Comment L3796: "Built facing +z like the human rigs" |
| Guardian | Eyes z +0.185, mouth z +0.19, crest z +0.24 (L3613–3619); group at (0, 0.32, −10.2), scale 0.88 (L3600). Faces +z (toward entrance/Kael) at rotation.y = 0; code adds only ±0.18 rad sway (L3745) |
| Watcher / chamberShadow | Void face z +0.055, eyes z +0.15 (L3396–3402). **Never shown in Ep2** (`watcherBeat=false`, L4527) |

**Bandaged paw side (critical for fox readability):** bandage is on
`legFR` — the fox's **right** front leg, local x = +0.085 (L3877, L3883).
When the fox faces +x (yaw 90, panel beats), its right side faces −z:
**camera must be on the −z side of the fox to see the bandage.**
When the fox faces −z (yaw 180, crossing), bandage side faces −x:
camera west of the lane sees it; camera east sees the unbandaged side.
Every fox close shot in shots.json is staged on the bandage side.

## 2. Heights and body scale (CHAR table L152–158 + rig geometry)

| Character | Height | Notes |
|---|---|---|
| Kael | **1.88 m** | 6.6 heads, rootScale 1.0; torso origin y 0.96, head group y +0.565 above torso, head scale 1.11 |
| Elara | 1.86 m | rootScale 0.975. Absent in Ep2 |
| Lucien | **2.01 m** | 6.9 heads, rootScale 1.045 (applied L2617) |
| Moon-fox | **0.52 m** at head top, **ear tip 0.71 m** | Head centre y 0.42, chest centre y 0.30, body length ≈ 0.95 m nose-to-tail-base, tail ≈ 0.55 m more. Root y = paw ground |
| Guardian | ≈ **2.28 m** above her base; base y 0.32 ⇒ head top ≈ **y 2.60** | Lathe dress to y 2.02, head centre y 2.22, hair top ≈ 2.59, all × 0.88 scale. **Intersects crystal** (tip y 1.67 at same x/z) — see §9 fix |
| Watcher | 2.07 m, hood peak 2.23 | Absent in Ep2 |

Root y law: human root y = ground/platform top under the feet.
`poseBody` subtracts kneel×0.47 / knees×0.53 internally (L4030) — author
root y as the **standing ground height**, never pre-lowered for kneeling.
Fox root y = surface under paws; on Kael's shoulder root y =
Kael root y + 1.34 (attach blend L4553).

## 3. Locomotion: speeds, stride, gait (verified)

Distance-driven gait (polish pass): `gaitAt` (L4432–4438) derives phase
from root arc-length, amplitude from root speed (`clamp(speed/0.12)`).
`distTable` (L4423) precomputes cumulative XZ distance per track.

- Human `strideAmp = 0.30` ⇒ phase advances π per **0.60 m** of root
  travel = one step. Foot forward target ±0.34 × GAIT[0] (L4062–4063),
  so stance-foot sweep = 0.68 × GAIT[0] per step.
  No-slide condition: sweep ≈ step length ⇒ GAIT[0] ≈ 0.88.
- Fox `strideAmp = 0.16` ⇒ step cycle 0.32 m; leg swing 0.62 rad ×
  ≈0.32 m leg ⇒ sweep ≈ 0.40 m per 0.32 m travel — fox feet always
  slide ≈ 25% fast. Keep fox speeds low and shots short; do not
  stage long fox tracking shots at ground level.

| Gait (`p.gait`, L4024–4027) | [stride, bob, armSwing, cadence] | Foot sweep/step | Director use |
|---|---|---|---|
| cautious | [0.88, 0.45, 0.55, 0.80] | 0.60 m = exact no-slide | **Default for all Ep2 walking** |
| relaxed | [0.95, 0.90, 0.90, 0.94] | 0.65 m, 8% slide | Archive stroll only |
| nervous | [0.85, 0.80, 1.30, 1.22] | 0.58 m, 3% slide | Hurry/sprint beats 11–12, 35 |
| grieving | [0.72, 0.55, 0.45, 0.78] | 0.49 m, 18% slide | Standing/short steps only |
| exhausted | [0.68, 0.50, 0.40, 0.74] | 0.46 m | Do not travel on it |
| confident | [1.12, 1.05, 1.15, 1.08] | 0.76 m, 27% slide | **Banned in Ep2** (skates) |

**Authored speed law (shots.json obeys it; validator-checked):**

| Actor | Walk | Hurry | Sprint (max, ≤3.5 s) | Step length |
|---|---|---|---|---|
| Kael | 0.55–0.95 m/s | 1.0–1.25 m/s | 1.9 m/s (beat 11 only, staged 1.1) | 0.60 m |
| Fox (limping, `limp 0.8`) | 0.45–0.85 m/s | 0.9–1.15 m/s | dart 1.6 m/s (beat 11 only) | 0.32 m |
| Lucien | does not travel in Ep2 | — | — | — |

Distance ÷ duration in every shot must land in these bands; a root move
with no leg cycle (glide) or leg cycle with no root move (march-in-place)
is a reject. Turns > 60° must be step-turns (root arcs ≥ 0.35 m radius
while yaw changes), never planted spins.

## 4. Procedural actions available (the only legal vocabulary)

There are **no animation clips**. Everything is procedural channels on
`makeTrack` partial poses (L3974–4019: Hermite root/angle spline,
smoothstep pose channels, shortest-way angle unwrap, sticky inheritance —
channels persist until overwritten; author resets explicitly).

### Human pose channels (`humanBase` L4172–4178, `poseBody` L4020–4078)

Root `x y z yaw`; torso `lean torsoY torsoZ shoulder`;
head `headX headY headZ`; arms by IK target `rF rD lF lD` (forward/down
metres from shoulder, segment lengths 0.285/0.265, max reach ≈ 0.545),
`armRY armLY armOut armSwing wristR wristL curlR curlL spreadR spreadL
contact` (contact firms grip only — it solves nothing);
legs `kneel` (one knee, −0.47 m), `knees` (both, −0.53 m), `walk`
(overridden by distance gait), `gait` (table above).
Face (`faceOf` L4080–4097): `wide pupil gaze sad tear pain cheek laugh
mouth0 eyesShut round browL browK`, mouth from `mouthFor` subtitle
envelope (L133–144), blink metronome `blinkEvery(f, off, 89)`,
saccade noise every 17 f (L195–201). Breath sine 3.6 s (Kael),
cloak/hair `waveCloth` sine follow-through.
Kael `palmGlow` is forced 0 every frame (L4107) — **Kael emits nothing,
ever.** Lucien only: `aura palm` (violet glow/particles/rim, L4128–4165).

### Fox channels (`poseFox` L3909–3971)

Root `x y z yaw`; `lie sit walk limp tremble glow paw` (paw = injured-leg
carry amount), `headX headY headZ headLift ear tailCurl tailUp eyeOpen`.
Bandage always visible in Ep2 (L3958–3962). Blink `blinkEvery(f,31,97)`.
**No paw-raise / paw-pat channel exists** — the healthy front-left leg
only walk-swings. Beat 8/12 pawing needs the new channel specified in
assets.md §Missing; until it exists, stage sniff + head-bob contact
(see shots.json beat 8 fallback acceptance).
Fox `glow` = pale-blue emission. Director law, reaffirmed in the
collision-round review (the .35–.45 glow floor was REJECTED — it made
the fox a translucent blown-white ghost and washed out the bandage):
**glow = 0 in all Ep2 shots** except a single 0.12 pulse in beat 20
(mercy light answering, not fox magic). Enforced in code (track values
zeroed, `poseFox` clamps to .12) and in frame QA (`fox-glow-law`).
Fox readability is staging instead: opaque darker fur, bandage-side
camera, a soft key/rim point light on the fox (not emission), darker
backing behind it.

### Set/prop procedural actions (`updateEp2` L3671–3784, `updateEpisode`)

Door rotation (open 1.52 rad → sealed 0, beat 11; crack 0.16–0.30 rad
beats 34–36, L4588); door carving glow; crystal pulse/flicker/light
(L4602–4613, intensity 2.5 + pulse×26); name glow/light (beats 4/7);
panel emissive + glow (beats 8/9/12); memory plane opacity (beat 9);
platforms rise (beat 13, staggered 9 f), proximity sink ≤ 0.055 m,
slab-3 tilt 0.17 rad (beat 17), retract after beat 20; ledge fall
(beat 18, timer); lantern kindle/brighten, carry blend beats 24–28
(hand offset from Kael root, L3702–3711); archive visibility gate
f ≥ 2360 + wall rotation beat 21; case gate f ≥ 2400, lid lift
+0.34 m / tilt −0.5 rad beat 28; pendant sink/fade + key reveal
f ≥ 3270; key case→hand→drawer blends (L3732–3743); scroll scale-x
unroll beat 23; guardian opacity/bow (whole-group rotation.x ≤ 0.24,
L3749–3751) + motes dissolve beat 32; drawer rise + map
lift/cloak/unfold blends (L3763–3780); AUREL text opacity beat 36;
violet seam/spell/light (beats 25/34/36); chamber/door dust drift;
grade fade-in 72 f, vignette, cut to black F4320 (L4740–4762).

Durations are authored per shot in shots.json (`actions[].from/to`,
seconds within shot, with blendIn/blendOut/easing). Typical legal
durations: blink 0.25 s, head turn 0.6–1.0 s, kneel/rise 1.0–1.4 s,
step 0.65 s at walk speed, door seal 3.3 s, lid open 2.3 s,
guardian dissolve 2.5 s, scroll unroll 2.7 s.

## 5. Palette and colour ownership (locks)

- **Pale blue = chamber / guardian / fox / map:** crystal emissive
  0x5fb4e8, glow 0x8fd0ff / 0xaee2ff, panel emissive 0x2f6fae,
  guardian 0x5ea9dd additive, fox eyes emissive 0x3f8fc9, map glow
  0x8fd0ff, name light 0x8fd0ff.
- **Violet = Lucien only:** seam/spell 0x9a5cff / 0xb07fff, aura
  0x6d3fd0, palm 0x9a68f0, gem emissive 0x3d149e.
- **Warm = lantern practical only:** core emissive 0xe89a4a, glow/light
  0xffb36b (L3518–3521). No other warm source inside the chamber.
- **Kael = no colour.** No emission from his body/hands/eyes in any shot.
- Stone: floor 0x2c3752, walls 0x111a2e / 0x141e36, name wall texture
  base #232e4a, panel #2a3552. Background 0x04060e, fog 0x070c18
  density 0.012 (chamber env override L4493–4496).
- Costume: Kael dark-brown tunic/leather 0x45301d, skin 0xe8b48c,
  iris #32608f; Lucien black-violet coat 0x1b1f33 / 0x2a1650, skin
  0xf0c39c; fox fur texture #8d99b2 base, pale 0xd6e0ee, dark 0x46536e,
  bandage cloth 0x5a4028 / 0x7a5c3e (cloak strip, not tan).

## 6. Lighting rig (as coded — and its staging consequence)

Chamber env (stage "D", L4490–4496): hemi 0.82, moon dir 0.8,
fill 0.7, faceKey 1.15, charFill point 5.5, exposure 1.55,
ACES filmic, PCF shadows (off on software GL).
**Defect coders must not rely on:** `faceKey` and `charFill` are
repositioned relative to the camera every frame (L4649–4651) — faces
are always front-lit from lens direction. Director staging therefore
never depends on a face falling into shadow; readability is achieved
by angle and distance, not by lighting falloff. Motivated sources
that do exist in world space: crystal point (0, 3.1, −10.2) range 17,
door light (0, 2.1, −1.1), name light (5.2, 2.6, −6.2), lantern point
range 7, violet light (0, 1.6, −1.2), fox soft key/rim light (staging light, not fox emission; glow stays 0),
per-head face fill 0.34 range 1.35.
Per-shot `lighting` in shots.json names the motivated source that must
read as key; intensities are caps, not targets (crystal pulse ≤ 15
except beats 29–32 ≤ 28; violet ≤ 7 except beat 34 strike ≤ 16).

## 7. Lenses, camera, format

- **1920×1080, 16:9, authored 24 fps × 4320 f = 180.000 s** (L4, L8);
  true-30 fps render evaluates 5400 states (L9–17). Silent film,
  burned-in subtitles, no speaker names (19 cues, SUBS L101–121).
- Camera `PerspectiveCamera(40, 16/9, 0.1, 420)` (L418); lens track
  `lensAt` (L4642–4645) drifts FOV 46→36 across the film. **Director
  override:** shots.json specifies FOV per shot (30–46°); coder replaces
  the global lens drift with per-shot FOV, easing only inside a shot
  where specified, never snapping mid-shot. FOV is vertical degrees.
  Reference: 46° wide establishing, 40° dialogue two-shot, 36° single,
  32–34° fox/key inserts, 30° key/pendant macro inserts.
- Camera near plane 0.1 m — but staging clearance (§8) keeps the camera
  ≥ 0.75 m from all solid geometry regardless; near-plane clipping is
  not a staging tool.
- One focal point per shot; camera moves only with a reason; 180° line:
  Kael↔fox and Kael↔Guardian axes are never crossed inside a beat pair
  without an insert/cutaway shot to reset it (beats 25/34 use motivated
  inserts for exactly this).
- Shot size or angle changes by a clear amount on every cut
  (≥ 15° azimuth or ≥ 25% distance change), except the deliberate
  matched inserts in beats 8, 22, 28 (panel→clasp, pendant→clasp,
  case→hand), where the subject changes instead.

## 8. Collision clearance law (user complaint #1 — binding)

Engine collision is coming; staging must already be clean so the
collision pass has nothing to fix. All distances are centre-to-surface
unless stated. shots.json was machine-validated against these rules.

### Solid geometry inventory (doorSet-local, from code)

| Object | Geometry | Keep-out |
|---|---|---|
| Side walls | planes x = ±7.6, z −1…−18, y −0.9…10.1 (L3339–3342) | actor centre \|x\| ≤ 6.9; camera \|x\| ≤ 7.0 |
| Back wall | plane z = −17.5 (L3336) | z ≥ −16.8 |
| Facade | wall z = −2.2 ± 0.4 thick, arch opening x ∈ [−1.075, 1.075], h 3.85 (L3222) | crossing z = −2.2 only with \|x\| ≤ 0.80 (camera/actor) |
| Stone door | hinge (−1.06, 0, −1.95), slab 2.12 wide × 0.24 thick, swings into chamber quadrant x ≥ −1.06, z ≤ −1.95, radius 2.12 (L3296–3303) | **sweep disc r = 2.30 about hinge is empty of actors/camera whenever the door moves (beats 11, 34–36) and of actors always**; open slab rests along x ≈ −1.0, z −1.95…−4.07: keep paths x ≥ −0.55 in that z band |
| Facade pillars | x = ±1.85, z = −1.55, r 0.36, base 0.98² (L3224–3229) | centre ≥ 0.88 m from axis |
| Chamber pillars | x = ±3.6, z = −4.6, −7.4, −10.2, −13.0, −15.6; shaft r 0.42, base 1.1² half 0.55 (L3344–3351) | actor centre ≥ 0.88 m (base half 0.55 + body 0.30 + gap), camera ≥ 0.82 m from axis |
| Dais | centre (0, −10.2), lower r 2.0 top y 0.30, upper r 1.4 top y 0.55 (L3352–3353) | inside r 2.05 ⇒ root y = 0.30 (on lower dais) or camera y ≥ 1.10; never root y 0 inside the disc |
| Crystal + shards | centre (0, 3.05, −10.2), main half-height 1.38 (tip y 1.67), shards r ≤ 1.45, y 2.05…4.05 (L3359–3370) | no actor/camera inside r 1.65 of axis below y 4.3; guardian fix §9 |
| Name wall | plane x = 6.4, z −10.9…−1.9, y 0…5.6 (L3445–3448) | actor x ≤ 5.55 (hand reach), camera x ≤ 5.9 |
| Panel | centre (2.98, 0.62, −6.6), slab 1.05 (z) × 1.24 (y) × 0.16 (x), face plane x = 2.89 facing −x (L3469–3475) | bodies x ≤ 2.55 at z ∈ [−7.25, −5.95] except authored hand/paw contact ≤ 0.02 m from face |
| Memory plane | currently floating (5.0, 2.55, −6.6) 2.1 × 2.6 (L3502) | **relocate per §9**; until moved, treat x = 5.0, z ∈ [−7.65, −5.55] as solid |
| Platforms | 6 slabs 1.25 × 0.34 × 0.60, centres x −2.38/−1.98 alternating, z −7.15 − 0.78i, top y 0.29 (L3509–3515) | on-lane root y = 0.29; gaps between slabs 0.18 m — steps land on slab centres ± 0.15 m |
| Void plane | 4.6 × 5.4 at (−2.2, 0.015, −8.9), visual only (L3505–3508) | resize per §9; until resized, fox waiting spots must be x ≥ 0.25 or z ≥ −6.0 so it never stands "on the void" |
| Ledge | (−1.15, 0.10, −9.55) 1.5 × 0.3 × 1.1, top y 0.25 (L3516) | treat as solid until it falls beat 18 |
| Lantern (rest) | (−2.2, 0.55, −11.25), frame 0.44², top y 0.88 (L3517–3525) | centre ≥ 0.55 m; **rest x moves to −2.80 per §9** (lane exit) |
| Archive wall | group (−5.6, 0, −12.1) rotY 69.2°, wall 5.6 × 5.2 × 0.5; world segment ≈ (−6.33, −9.60)…(−4.31, −14.82) (L3527–3530) | actor ≥ 0.95 m, camera ≥ 0.85 m from segment |
| Glass case | centre (−4.35, 0, −11.55) rotY 37°, pedestal 0.72² h 0.95, glass 0.62² y 1.04…1.76, lid y 1.79 (L3564–3570) | body centre ≥ 0.85 m from case axis except authored hand-in-case beat 28; camera ≥ 0.80 m |
| Scroll | floating (−3.95, 1.35, −12.55) 1.35 × 0.64 rotY 0.8 (L3595–3597) | faces/hands ≥ 0.35 m from plane; camera ≥ 0.9 m |
| Drawer + map | drawer (−1.2, −9.35) 0.95 × 0.70 **inside dais disc** (L3627); map 0.92 × 0.69 | kneel on dais y 0.30 north of drawer; flag §9 |
| Guardian | (0, 0.32, −10.2) r ≈ 0.55 dress hem | Kael ≥ 1.55 m from axis (she is projection — clearance is for readability, not collision) |

### Path law

- Actor paths are straight segments between shot start/end positions
  (spline smoothing may bow ≤ 0.15 m). Every segment, not just its
  endpoints, must satisfy the keep-outs above. Corridors that are
  always safe: central aisle x ∈ [−2.85, 2.85] (pillars at ±3.6),
  east lane x ∈ [1.2, 2.55] for door↔panel travel (panel x 2.98,
  pillar 3.6), archive approach x ∈ [−3.6, −2.6], z ∈ [−13.2, −10.6]
  (west of case, east of archive segment).
- Camera paths obey the same keep-outs with camera margins, plus:
  camera height 0.55…2.60 m inside chamber (no ceiling geometry, but
  fog/vignette crush above 2.6), camera-to-subject ≥ 0.85 m
  (macro inserts) and ≤ 6.5 m (readability), subject inside central
  80% of frame at action peak.
- Fox-on-shoulder (beats 15–19): fox root = Kael root + left-shoulder
  offset (−0.30 m on Kael's left, +1.34 m up) via attach blend;
  authored fox track positions in shots.json already equal that offset
  so blend on/off cannot pop. Fox body radius 0.22 m must clear
  pillars by the actor rule using Kael's path + offset.

## 9. Readability law (user complaint #2 — binding) + required set fixes

Fox and key/pendant failed because they were small, far, backlit by
glow sprites, and shot from the wrong side. The fixes are staging
first, asset tweaks second (full specs in assets.md):

1. **Fox close staging** (beats 8, 15, 19, 27 + inserts 22B): camera
   1.0–1.7 m from fox, FOV 32–38°, camera height 0.55–1.35 m (fox eye
   level ≈ 0.45 m standing, ≈ 1.75 m on shoulder), bandage side to
   camera (§1), fox occupies ≥ 35% of frame height at action peak,
   bandage wraps (0.043 r × 0.10 m stack) readable as three dark bands.
   Acceptance phrases in shots.json: "fox bandage visible",
   "bandaged paw favoured / held clear", "healthy paw contacts panel".
2. **Key/pendant close staging** (beats 22, 28, insert 33A): camera
   0.85–1.40 m from case glass, FOV 30–32°, lookAt on the object, not
   on Kael. Object must occupy ≥ 30% of frame height. That requires
   the asset spec: crescent bow/ring with pointed horns (pendant over
   an open hand with fingers; key with straight shaft + two teeth),
   **shaded metal** (metalness .8+, emissive ≤ .55 — the emissive-white
   U/Y silhouettes were rejected in director review), dark backing
   panel inside the glass so no archive tube reads through the case;
   glass opacity **0.10**, roughness 0.08,
   depthWrite false, renderOrder above contents; a 0.35 m pale rim
   glow sprite behind the object inside the case (not in front).
   Hand contact: fingers close on ring, key parents to hand anchor,
   no spin (`rotation.y = f*…` style motion banned), lift path clears
   glass by ≥ 0.06 m. Acceptance: "key silhouette readable",
   "crescent opening faces camera ±25°", "hand contacts key ring".
3. **Set fixes the staging assumes** (coder/engine, small):
   a. Memory plane → flush on name wall: position (6.34, 2.55, −6.6),
      rotY −90°, or onto panel wall above panel (2.86, 1.95, −6.6).
      shots.json stages beat 9 for the panel-wall option (image forms
      above the touched panel, camera over Kael's shoulder). Until
      moved, beat 9 cannot be shot as specified.
   b. Crystal rises beats 29–32: centre y 3.05 → **4.15** (tip y 2.77,
      0.17 m above guardian head top 2.60), or guardian scale 0.88 →
      0.74 and base y 0.32. Prefer crystal rise (she must stay tall).
   c. Void plane resize to lane only: 1.70 × 5.40 at (−2.2, 0.015, −8.9)
      so fox waiting ground east of lane reads as floor.
   d. Lantern rest position x −2.2 → **−2.80** (west of lane exit;
      Kael/fox exit path x −1.75…−2.45 otherwise walks through it).
   e. Name-wall texture: remove legible names at reading distance —
      current 20-name set includes "AUREN" (L3438) at 25 px on a
      9 m wall; densify to ≥ 200 names, ≤ 40% contrast. "AUREL" must
      not be readable before beat 36 (spoiler lock).
   f. Drawer is inside the dais disc; staging kneels Kael on the dais
      (y 0.30). If engine prefers, relocate drawer to dais base east
      (1.62, −8.95) — shots.json does **not** assume this; it stages
      the dais kneel so no set move is required.
   g. Ledge (beat 18) sits beside the lane, not behind it; staging
      plays it as side-ledge break + look-back. Relocating it behind
      the lane collides with slab 2 — do not move it.
4. **Guardian readability:** opacity 0.62 × additive + glow 0.14 blows
   to white (re-review). Cap guardianMat opacity ≤ 0.34 total,
   guardianGlow ≤ 0.08, crystalLight ≤ 28 in beats 29–32. She must
   read translucent pale blue with face (eyes/mouth exist L3613–3617;
   mouth articulation does not — stage head bow/tilt, not lip-sync).
5. **Lucien readability:** full solid rig inside the chamber is banned.
   Beats 34–36: silhouette at threshold (0.35, 0, −1.35), outside the
   sealed door, violet rim/aura only, face unreadable. Door cracks
   0.16 rad; he never crosses z = −1.95.

## 10. Continuity locks (every shot)

Silent film; subtitles only, no speaker names; Elara voice-only
(beat 27), watcher never shown, Guardian only beats 29–32 translucent,
Lucien violet only at threshold beats 34–36 (seam/spell 25/34),
pale blue chamber/fox/map, warm lantern only, Kael emits nothing,
bandage on right front leg every frame, prop state persists
(panel pressed → case opened → key taken → map pocketed → unfolded),
screen direction: chamber depth is screen-left in east-lane shots and
screen-right in archive shots — do not flip within a beat pair.
Fade up from black beat 1 (72 f), cut to black end of beat 36, no
pre-fade. Idle life: breath always; blink on thought/action beats
(metronome is engine debt, staging assumes authored blinks at the
action keys listed per shot); fox ear/tail micro-motion in holds.
