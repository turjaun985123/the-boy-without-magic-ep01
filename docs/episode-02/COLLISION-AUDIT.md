# COLLISION AUDIT — THE BOY WITHOUT MAGIC Episode 2

QA/collision seat, audit only (no code edited, nothing committed).
Code read: `episode-02/src/app.js` at merge `8ebdac3` (= polish tip
`370657c`), `qa/frame-qa.mjs`, `docs/episode-02/QA-FRAME-REPORT.md`,
`POLISH-REPORT.md`. All coordinates below are **doorSet-local metres**
(world x = local x + 140, `STG.D`, app.js:2852); +z is toward the
entrance/camera side, −z deep into the chamber. Beat b = frames
(b−1)·120+1 … b·120.

**Method.** The track system was executed headlessly, not eyeballed:
`makeTrack` (app.js:3974), `kaelTrack` (:4176), `lucienTrack` (:4265),
`foxTrack` (:4279), `camTrack` + its orbit/target-blend wrapper
(:4339/:4442), the fox shoulder-attach blend (`updateEpisode`,
:4546ff), door/archive/platform animation tracks, and `lensAt`
(:4642) were extracted verbatim and sampled at **every authored frame
1..4320**. Clearance = horizontal distance from actor root axis to
collider surface − capsule radius (Kael/Lucien 0.35, fox 0.25, camera
0.30), counted only where the actor's y-interval overlaps the
collider's. Negative clearance = penetration; "root inside" means the
root point itself is inside the geometry (distance < 0 before radius).
Support analysis compares root y against the top of whatever is under
the root xz. Occlusion = segment camera→subject crossing a solid in
XZ. Rock positions were reproduced exactly from the seeded `rng`
(app.js:45, `rocks` :2882). This is root-capsule math: limbs, cloak
(0.7 m sheet), stride (±0.34 m) and fox head/tail extend beyond it, so
every number here is a *minimum* clip. Fox head (+0.38 fwd) and Kael
chest (+0.18 fwd) point checks are reported where they convict.

**Verdict: the user is right, and it is not the outer walls.** Nobody
ever gets near the side/back/name walls (min clearances 3.4–3.6 m) or
the archive (≥1.39 m). The clipping is the **stone door slab, one
pillar the camera sits inside, the dais, the glass case, pillar
bases, the panel, platforms and two floor rocks** — i.e. exactly the
geometry the staging hugs. Worst: Lucien stands *inside* the door slab
for all of beats 34–36, the sealing door sweeps *through* Kael and
the fox in beat 11, the beat-12 camera grazes a pillar shaft 1.4 cm
from its surface (inside the 0.1 m near plane), and Kael/fox stand
with legs sunk 0.30 m into the dais for beats 29–36.

---

## 1. Set geometry (exact, from code)

The chamber is **rectangular, not circular** — there is no annulus
anywhere. One set (`doorSet`, app.js:3217) serves the whole film
(`stageAt` always `"D"`, :4466).

| Element | Geometry (local) | Source |
|---|---|---|
| Facade wall | Extruded 15 × 7.2, depth 0.8 from z=−2.2 toward +z ⇒ solid z ∈ [−2.2,−1.4]; arch hole w 2.15, h 3.85 (straight sides to y=2.78, semicircle r=1.075 above) | :3222–23, `wallWithArches` :2876 |
| Stone door slab | Hinge group at (−1.06, 0, −1.95); slab local x∈[0,2.12], y∈[0,3.84] (arch top), extrude depth 0.24 (z∈[0,.24] local). Rotation track: 1.52 rad open F1–1200 → 0 sealed F1320 → 0.16 F4010 → 0.30 F4080+. **Open (1.52) the slab is a wall segment inside the chamber along x≈−1.0, z −1.95…−4.07** | :3295–3303; rot :4586 |
| Facade pillars | Cyl r .30/.36 h5.6 at (±1.85, −1.55); base box .98² y∈[0,.545]; capital .92² y≈5.75 | :3224–29 |
| Pilasters | Box .8×6.2×.9 at (±4.6, −1.8) | :3230–33 |
| Door steps | 3 boxes, tops y=.13/.25/.37, z centres −.75/−1.09/−1.43, widths 3.6/3.1/2.6, depth .55 | :3237–39 |
| Chamber floor | 17×17 plane y=.01, z centre −10.4 ⇒ z∈[−18.9,−1.9], x∈[−8.5,8.5] | :3334 |
| Back wall | Plane 19×11 at z=−17.5 | :3336–37 |
| Side walls | Planes 17×11 at x=±7.6, z centre −9.5 ⇒ z∈[−18,−1] | :3338–41 |
| Chamber pillars | 10× cyl r .34(top)/.42(bottom) h8.4 at x=±3.6, z=−4.6,−7.4,−10.2,−13,−15.6; base box 1.1² y∈[0,.6]; capital 1.05² y≈7.6; ring torus r=.4 at y=5.6 | :3342–50 |
| Dais | Cyl r 1.7/2.0 h.3 at (0,−10.2), top y=.30; second cyl r 1.15/1.4 h.26, top y=.55 | :3351–52 |
| Crystal | Group (0,3.05,−10.2); main octahedron scaled (.52,1.38,.52) ⇒ r_xz=.52, y∈[1.67,4.43]; 9 shards on ring r=1.05–1.45, y≈2.05–4.05, each ~.3–.6 tall | :3359–72 |
| Name wall | Plane 9×5.6 at x=6.4 (1.2 m in front of side wall), z centre −6.4 ⇒ z∈[−10.9,−1.9], y∈[0,5.6], single-sided facing −x | :3445–48 |
| Crescent panel | Group (2.98,.62,−6.6) rotY −90°; slab 1.05×1.24×.16 ⇒ x∈[2.90,3.06], z∈[−7.13,−6.08], y∈[0,1.24]; face plane at x=2.89 | :3468–74 |
| Memory image | Additive plane 2.1×2.6 at x=5.0, z=−6.6 (not solid) | :3499–502 |
| Void | Black plane 4.6×5.4 y=.015 at (−2.2,−8.9) ⇒ x∈[−4.5,.1], z∈[−11.6,−6.2]. **Visual only, always visible — never closes after the trial** | :3504–07 |
| Platforms | 6× box 1.25×.34×.6, x=−2.38/−1.98 alternating, z=−7.15−.78i (gap .18), rise to centre y=.12 (top .29) beat 13, retract F2380–2490; plat 3 tilts beat 17 | :3509–14, anim :3681–92 |
| Ledge | Box 1.5×.3×1.1 at (−1.15,−9.55), top y=.25, falls F2075–2135 | :3515, :3693–94 |
| Lantern | Rest (−2.2,.55,−11.25), carried beat 24+, rest2 (−3.55,.55,−11.0) | :3516–23, :3700–09 |
| Archive | Group (−5.6,0,−12.1) rotY π/2.6=69.2° (animates from (−6.3, π/1.55) F2420–2515, visible F≥2360); back box 5.6×5.2×.5 local centre z=−.3; scroll tubes protrude to local z≈.23, x∈[−2.2,.4], y∈[1.0,3.0] | :3525–27, :3710–12 |
| Glass case | Group (−4.35,0,−11.55) rotY .65, visible F≥2400; pedestal .72² y∈[0,.955]; slab .84² y∈[.945,1.035]; **glass is a solid box** .62² y∈[1.04,1.76]; lid .7² y≈1.79 (lifts/tilts F3260–3315) | :3562–70, :3718–21 |
| Pendant / key | Pendant at case-local (0,1.32,0) ⇒ world (−4.35,1.32,−11.55). Key staged at doorSet (−3.95,1.22,−11.35) — **outside the glass footprint** (local lz=.40 > half .31), floating ~9 cm in front of the glass | :3571,:3577, key anim :3729–37 |
| Scroll | Plane 1.35×.64 at (−3.95,1.35,−12.55) rotY .8, unrolls beat 23 | :3595–99 |
| Guardian | Translucent projection (0,.32,−10.2) scale .88, beats 29–32 (not solid) | :3600 |
| Drawer / map | Drawer box .95×.16×.7 at (−1.2,−9.35), top y=.02→.22 beat 33; map above it | :3626, :3749 |
| Floor rocks | 16 seeded dodecahedra r=.07–.37 scattered x∈[−6,6], z∈[−15,−4] + 20 by the door. Two sit on actor paths: **(1.25,−6.48,r=.20)** and **(−0.62,−9.18,r=.24)** | :3240, :3382 |

Camera: PerspectiveCamera fov animated 36–46° (`lensAt` :4642),
**near plane 0.1** (:418), per-beat dolly keys + wrapper that blends
the target 30% toward the Kael/fox midpoint, orbits ±0.045 rad and
pushes in 7% across each beat (:4442–60). That wrapper is why several
authored-safe framings drift into geometry by beat end.

Character root paths (beat start→end, local xz) are tabulated in the
appendix; tracks at :4176 (Kael), :4265 (Lucien), :4279 (fox),
:4339 (camera). Lucien is invisible until F3940, parked at
(.1,−1.55) inside the archway.

---

## 2. Penetrations and near-misses, worst first

Clearance < 0 = capsule overlaps geometry. Depth = −clearance.

### P0 — body through solid geometry

1. **Lucien inside the stone door, beats 34–36 (F3961–4320, all 360
   frames).** He walks (.1,−1.15)→(.1,−2.35) F3940–4020 while the
   door only cracks to rotY .16–.30. Root point is 0.117 m *inside*
   the slab at F3990; final standing position (.1,−2.35) vs slab at
   rotY .30: slab surface 0.039 m from his root axis, clearance
   **−0.311** for the rest of the film. He does not enter through the
   gap (free edge at x≈1.0); he walks through the slab centre and
   stays embedded in it. Chest point −0.112 inside. Also feet sink
   through door steps 1–2 (tops .25/.37, root y=0) F3940–3978,
   −0.37 support penetration.
2. **Sealing door sweeps through Kael and fox, beat 11.** Kael runs
   to (.30,−2.65), fox to (.80,−2.75) as the slab rotates 1.52→0
   (F1200–1320). Kael capsule penetration **F1247–1303, max depth
   0.470 @F1264, root point 0.120 inside the slab**; fox **F1269–1302,
   max 0.348 @F1294, root 0.098 inside**. The beat is scripted "Kael
   stops safely" — geometrically the 2.12 m slab arm passes through
   both of them. Camera (outside at ~(1.8,.6)) additionally has the
   facade between it and Kael F1201–1254 and the door occluding Kael
   F1262–1320 / fox F1293–1319, so the audience watches the clip
   through the closing door.
3. **Beat-12 camera inside pillar (+3.6,−4.6) for the whole beat
   (F1321–1440).** Authored key (4.2,−4.4)→(3.86,−4.05) plus
   orbit/push wrapper ends at (3.87,1.92,−4.28): axis distance
   0.416 m vs tapered shaft radius 0.402 m at that height ⇒
   **surface 0.014 m from the camera, inside the 0.1 m near plane**.
   The pillar surface is near-clipped open; the camera is effectively
   inside the pillar looking out, and the pillar occludes Kael
   F1331–1440 (110/120 f) and fox F1329–1440. This is the single
   clearest "camera deyaler vitore" shot. Capsule clearance −0.304.
4. **Legs sunk in the dais, beats 29–36.** Kael root y=0 while xz is
   inside dais r=2.0 (top .30): **F3493–4116, −0.30 support
   penetration** (positions (−1.1,−8.7), (−1.2,−9.15), (−.45,−7.9)
   are all on the dais disc). Fox same: **F3395–4320** at (−.35,−8.55)
   etc., belly (y≈.24) below dais top — fox is half-buried in the
   dais edge for the last 8 beats. Neither ever steps up (root y
   stays 0; guardian stands on dais-top .55, they stand *in* the
   dais). Drawer (top .22) is also under Kael's kneel beat 33 and
   the rock at (−0.62,−9.18) overlaps both (below).
5. **Kael merged into the glass case, beats 22–23 & 28.**
   Case-approach position (−3.85,−11.75): clearance vs case slab
   **−0.251** (F2541–2670, again −0.241 F3276–3401), pedestal
   −0.191, glass −0.141; root axis only 0.099 m from the slab OBB,
   chest point 0.028 *inside* the slab. Torso/cloak visibly intersect
   the case corner while he "gazes" at the pendant and takes the key.
6. **Pillar-base clipping, beats 23–29.** Hiding position
   (−2.85,−10.75) is 0.20 m east of pillar-base (−3.6,−10.2) face:
   capsule **−0.208, F2803–3264** (beats 24–27, the whole hide), and
   −0.308 passing it F3405–3419 (beat 29). Scroll position
   (−3.70,−12.35) vs pillar (−3.6,−13): shaft −0.112 (F2685–2768),
   base **−0.250** (F2674–2773); chest point 0.038 m from shaft
   surface. He is staged *against* pillars with no capsule margin.
7. **Fox head inside the panel, beats 7–10 & 12.** Fox root
   (2.75,−6.35) is 0.15 m from panel face x=2.90: capsule −0.100
   (F790–1206, F1374–1449), head/nose point **0.079 inside the
   slab**. Pawing the panel is intended; the skull embedded in it is
   not. Kael kneeling at panel: clearance +0.106 (near, cloak/arm
   will touch — acceptable contact if deliberate).
8. **Platform step-down sink, beats 20–21.** Kael steps y .28→0 at
   F2340 while still over platform 5 footprint (top .29): feet
   **−0.29 inside platform F2313–2419** until it retracts under him.
   Fox −0.195 F2316–2329. (Beat 14–15 platform-top root y is now
   correct at .29 — the old QA report's 0.29 m sink is fixed there.)
9. **Floor rocks on paths.** Rock (1.25,−6.48,r=.20): Kael walks
   through it beat 13 (**−0.397, F1463–1495**, root 0.05 from rock
   centre) and fox follows (**−0.258, F1495–1524**). Rock
   (−0.62,−9.18,r=.24): fox −0.222 F3433–3462 and F3899–4062, Kael
   −0.078 F3870–4105 (drawer kneel). Rock (−0.93,−7.37) grazes fox
   −0.008 F1594–1598.

### P1 — near-misses / envelope violations (clearance 0…+0.15)

- Kael vs pillar (−3.6,−10.2) shaft **+0.046** F3406–3419 (beat 29
  pass); fox vs its base +0.131 beat 24.
- Camera vs pillar (−3.6,−13) beat 20: surface 0.387 m, clearance
  +0.067 @F2281 — inside the 0.3 m camera capsule margin, pillar
  looms at frame edge.
- Camera vs crystal shard ring beat 21 start: envelope clearance
  −0.055 F2401–2421 (camera (−1.2,−8.8) is 1.84 m from crystal axis;
  shards reach r=1.45 + shard size). Actual shard hit depends on
  shard angle/height; treat ring as keep-out.
- Fox-on-shoulder vs shard ring beat 18: envelope −0.176 F2078–2164
  (fox head y≈2.0 at r≈1.53 from axis). Kael +0.020 same window.
- Scroll plane vs Kael capsule −0.051 F2686–2764 (floating prop at
  chest height, beat 23 — reads as paper through torso if it
  overlaps silhouette).
- Camera vs facade-R +0.284 beat 3 (in the archway); Kael vs facade
  +0.546 / fox +0.365 beat 11 (arch sides are fine — it's the slab).
- Support float: Kael root y .28–.30 over platform gaps/floor for
  5–18 f stretches beats 16–19 (F1822–29, 1871–85, 1950–67,
  2186–90, 2239–48) — stepping over the .18 gaps, acceptable if
  stride sells it; fox float only F2330.
- **Void never closes:** after platforms retract, fox stands on the
  black void plane beats 21–28 ((−3.0,−11.35) is inside the void
  rect) and both actors are over the void rect (on dais/floor)
  F3395–4320. The trial void should fill/cover or the rect shrink;
  currently the archive corner floats over "void".

### Occlusion (solid between camera and subject, XZ segment)

| Beat | Occluder | Frames |
|---|---|---|
| 11 | facade → Kael / fox | F1201–1254 / F1201–1296 |
| 11 | closing door → Kael / fox | F1262–1320 / F1293–1319 |
| 12 | pillar (+3.6,−4.6) → Kael / fox (camera inside it) | F1331–1440 / F1329–1440 |
| 24 | pillar (−3.6,−10.2) → Kael (the hide — 96/120 f fully hidden from audience) / fox F2761–2804 | F2785–2880 |
| 25 | pillar (−3.6,−7.4) → Kael / fox | F3001–3045 / F3001–3024 |
| 24 | case → Kael (first 15 f) | F2761–2775 |

Beat 24 hiding *from Lucien* is story; hiding from the camera for
80% of the beat is staging debt — offset Kael 0.3–0.4 m toward
camera-side of the pillar (which also fixes P0-6).

### Clean (verified, no action)

Side walls, back wall, name wall (≥3.4 m), archive + tubes
(Kael ≥1.11 m, camera ≥1.46 m — archive rotation sweep beat 21 hits
nothing), crystal main body (≥0.73 m), pilasters, facade pillars,
guardian (translucent, Kael ≥1.5 m from axis), lantern, map/drawer
as props (drawer only as support, P0-4). Camera never enters
archive/case/name-wall/door (min door clearance +1.04).

---

## 3. Collision layer spec for the coder

Deterministic, pure function of frame — same law as everything else
in this film. No physics engine; a static collider list + analytic
resolve applied to track output before posing. Authored keys that
violate will be *moved* by the resolver, so treat resolver output
diffs as the re-authoring list (below), not as a silent fix.

### 3.1 Colliders (doorSet-local; add stage offset x at build)

```js
// {id, type:'obb'|'cyl'|'plane', cx,cz, hx,hz| r, rot, y0,y1,
//  mode:'solid'|'support'|'soft', active:[f0,f1] | fn(f)}
```

- **Planes (half-space, solid):** side walls x=±7.6 (z −18…−1),
  back z=−17.5, name wall x=6.4 (z −10.9…−1.9, y 0…5.6). Resolve by
  clamping the axis. (Cheap insurance; currently never triggered.)
- **OBB solid:** facade-L/R (arch gap |x|<1.075 open, lintel
  y>3.85 — approximate arch shoulders with the lintel box; note it
  under-covers the curve at y 2.78–3.85 near |x|≈1), pilasters ×2,
  facade pillar bases ×2, chamber pillar bases ×10 (1.1², y<0.6),
  panel, archive back + tube block (rot/pos from `archPose(f)`,
  active f≥2360), case pedestal+slab+glass (rot .65, active
  f≥2400), scroll (soft).
- **Cylinder solid:** chamber pillars ×10 r=0.42 (use bottom radius;
  taper .34 top — 0.42 is the safe envelope), facade pillars r=.36,
  crystal r=.52 y∈[1.67,4.43], shard ring r=1.50 y∈[1.9,4.2]
  (**soft** — warn only, shards are sparse), rocks ×36 r=s (**soft**
  or delete/reposition the two on paths — preferred).
- **Dynamic OBB solid:** stone door slab — centre/rot from
  `stoneDoor.rotation.y` each frame, half (1.06,.12), y 0…3.84.
  This is the collider that convicts beats 11/34; it must be
  evaluated at the *same* f as the actor (swept: also test f±1 slab
  angle vs actor at f, since slab tip speed ≈ 2.12·Δθ ≈ 0.05 m/f
  during F1285–1320 — one-frame lookahead prevents tunnelling).
- **Support (top surface, not XZ-solid):** floor y=0, dais .30
  (r2.0) / .55 (r1.4), platforms (top = platY+.17, active while
  risen), ledge, drawer top, door steps. Rule: if root xz inside
  footprint and rootY < top−0.02 and actor not carried/jumping ⇒
  either raise rootY to top (step-up ≤0.30) or push XZ out —
  per-actor choice: Kael/fox step *up* onto dais beats 29+ (rootY
  .30, fox .30) is the staging-correct fix; platform-5 step-down
  needs rootY held at .29 until xz leaves footprint (~F2420) or
  platform retract delayed.

### 3.2 Capsules & resolve

- Radii: Kael 0.35, Lucien 0.37 (rootScale 1.045, :2617), fox 0.25
  **plus head/tail points** (fox body is ~0.85 long; root capsule
  alone passed the panel while the skull was inside it — test
  root±fwd·0.38/0.50 as r=0.12 spheres), camera 0.30.
- Resolve per actor per frame, 2 iterations: for each solid collider
  with y-overlap, compute closest point / penetration normal in XZ;
  if clearance < 0, translate root along normal by −clearance
  (clamp), which naturally slides along walls across frames because
  the track keeps pushing tangentially. Cap correction at 0.5 m/f;
  log any frame needing >0.02 m — those are re-authoring tickets,
  not runtime behaviour to ship silently. Determinism: resolver is
  a pure function of (f, track pose, collider state at f); no
  history, no velocity state (seek-safe, matches `__bwmQaSample`).
- **Camera:** same resolve with r=0.30, then near-plane pull-in:
  raycast camera→target against solid colliders; if nearest hit
  distance < desired subject distance, pull camera toward target to
  hit−0.35 (min subject distance 1.2 m) — standard third-person
  boom. Also hard rule: camera surface distance ≥ 0.35 m everywhere
  (near plane 0.1 + margin); beat 12 fails at 0.014. Pull-in must
  blend over the beat (smoothstep on prog) to avoid pops at cuts.
- **Re-author list the resolver will flag** (fix keys, don't rely on
  push-out): beat 11 stop points (Kael z≥−3.3 or door seals later /
  slower: slab tip must not cross r=2.12 arc through their stop
  disc), Lucien entry (route x≈+0.85 through the cracked gap with
  door rot ≥0.55, or stop him outside at z=−1.15 — "step away from
  the archive" works from the threshold), beat 12 camera key
  (move to x≤3.4 or z≥−3.6, i.e. ≥0.75 m from pillar axis), case
  approach (stop 0.45 m further out: (−3.55,−11.35) area), hide
  position (x −2.55), scroll position (x −3.35), fox panel stop
  (x 2.45, head clear), dais step-up rootY, rock removal.

### 3.3 Where to hook

- New `collidePose(f, who, pose)` + `collideCamera(f, cam)` beside
  `makeTrack` (:3974), collider table built next to `buildEp2`
  (:3426) from the same constants (single source: read positions
  from `ep2.*`/`stoneDoor` objects where they exist so geometry and
  colliders can't drift).
- Apply in `updateEpisode` (:4525): wrap `kaelTrack(f)` /
  `lucienTrack(f)` / `foxTrack(f)` (after fox attach blend, :4546)
  before `poseKaelG/poseLucienG/poseFox`; camera after `camTrack(f)`
  (:4609) before `camera.position.set` (:4610). `updateEp2` prop
  placement (key/lantern hand targets, :3700/:3729) reads
  `kaelTrack(f)` raw — feed it the resolved pose or props detach
  from hands when resolver moves Kael.
- QA hook: extend `__bwmQaSample` (:4868) with
  `collision:{kael:{minClear,worst,correction},fox:{…},lucien:{…},
  cam:{…}}` computed pre-resolve (authored clearance) and
  post-resolve. Note existing hook bugs for this use:
  `props.archive.visible` is hardcoded `true` (:4910) though archive
  is hidden f<2360; case group visibility/pos not exposed at all.

### 3.4 QA metric (add to `qa/frame-qa.mjs` analyse())

Sample **every authored frame 1..4320** via `__bwmQaSample` (already
the harness's numeric pass). New metrics:

- **M19 collision-clearance (FAIL):** min over frames/actors/solids
  of authored clearance; **max penetration must be 0** (tolerance
  −0.005 m for float). Report per (actor, collider) worst frame +
  run, like existing `sustained()`. Soft colliders (shard ring,
  rocks, scroll) = WARN.
- **M20 support-penetration (FAIL):** rootY − supportTop < −0.02
  while not carried (fox attach window exempt) — catches dais/
  platform/steps class. Float > +0.08 sustained ≥6 f = WARN.
- **M21 camera-clearance (FAIL):** camera surface distance < 0.35 m
  any frame; < 0.1 (near plane) is the headline number.
- **M22 occlusion (WARN):** camera→Kael and camera→fox segment
  crosses solid > 24 consecutive frames inside a beat, whitelist
  beat 24 hide (but cap it: currently 96 f).
- Baseline today (this audit): M19 max penetration 0.470 (Kael/door
  F1264), M20 −0.37 (Lucien/steps), M21 0.014 m (beat 12). Land
  report-only, fix P0 keys, then promote to FAIL — same sequence as
  QA-FRAME-REPORT §7. Do not waive by loosening radii.

### 3.5 Ep1 sharing

Feasible and cheap: Ep1 `src/app.js` shares the identical doorSet
build (facade/door/pillars/dais/crystal at same coordinates, STG
offsets identical) and the same `makeTrack`/pose/camera structure,
but has 5 stages (bridge/memory/under/passage/door) and no ep2
extension. Ship the collider module stage-parameterised:
`COLLIDERS = {D:[…shared chamber…], B:[…], M:[…], U:[…], P:[…]}`
with ep2-only colliders (panel/archive/case/platforms) appended
only in the ep2 build. Ep1's door beats will need the same slab
check (its Lucien/Kael door staging differs — re-run this audit
against ep1 tracks before enabling FAIL there).

---

## 4. Visibility audit — key/case (beats 22/28), fox (8/15/19/27)

Headline: **nothing here is too small or too far.** Subjects are
18–35% of frame height. The failures are contrast (dark metal in a
dark chamber, glow=0), glass, and — beat 27 — the fox being
**entirely out of frame**.

### Case / pendant (beat 22) / key (beat 28)

Current state: pendant ring torus r=.13 tube .022 + hand ball,
overall ~0.35 tall × 0.30 wide, gold `0xd8b878` metalness .8,
emissive `0x6a4d16`×0.5 (:3572–76). Key ring r=.11 + shaft/teeth,
overall 0.52 × 0.27, silver `0xc7d2e8` metalness .85, emissive
`0x33506e`×0.45 **on the ring only — shaft/teeth have no emissive**
(:3578–84). Scale 1.0 in case (shrinks to .75 pocketed, :3736). No
glow sprite, no case light. Glass: solid box, `MeshPhysicalMaterial`
opacity **.22**, roughness .08, depthWrite default true (:3566–68) —
pendant is inside a tinted solid; key floats 9 cm *in front* of the
glass (see §1), so beat 28's "key in case" is already not in the
case. Camera: beat 22 dist 2.74–2.80 m, FOV ~39°, pendant = 17.6%
frame height (~190 px @1080), NDC (−0.34, +0.16) — well placed.
Beat 28 dist 2.34–2.39 m, FOV ~36.5°, key = 33% (~355 px), NDC
(−0.30, 0.0). Kael's capsule crosses the camera→key segment
(min segment-to-root 0.31 m < r .35, F3247) — he partially eclipses
the key at beat start, compounding P0-5.

Concrete changes (numeric):
- Pendant scale **1.0 → 1.7** in case (→ ~30% frame height);
  key scale **1.0 → 1.35** in case, blend back to 1.0 during take
  (F3360–3415, existing `ks` hook :3736) so it isn't oversized in
  hand. Move key staging point inside glass: casePos
  (−3.95,1.22,−11.35) → (−4.22,1.26,−11.48) (local lz≈.13).
- Emissive: pendant `0x6a4d16`×0.5 → **`0x9a6a1e`×1.4**; key ring
  `0x33506e`×0.45 → **`0x4a7ab0`×1.3** and give shaft/teeth the same
  material (one shared key material). Metalness .8/.85 → **.35**
  both (dark chamber env makes high-metal read black), roughness
  .3 → .38.
- Glass opacity .22 → **.10**, `depthWrite:false`, and add a thin
  brass edge frame (the lid material) so the case reads as a case
  at glancing angles. Or build glass as 5 planes; solid box + .10
  is the cheap version.
- Add case glow sprite (pale blue, 1.1 m, opacity .30 beats 22/28,
  .12 otherwise) + point light intensity 3, distance 3 at
  (−4.0,1.5,−11.2) — the lantern rest2 position already puts warm
  light 1.05 m from the key in beat 28; beat 22 has no local light
  (lantern still at trial lane, 2.2 m away).
- Camera: beat 22 push dist 2.74 → **2.0 m** (key (px) 4.2→3.55 in
  camTrack beat-22 keys) *or* FOV 39→33 for F2521–2640 in
  `lensAt`; beat 28 dist is fine once emissive lands — keep.
  Fix Kael eclipse by the P0-5 stop-point move (0.45 m out clears
  the segment).

### Fox (beats 8/15/19/27)

Current state: root scale 1.0, body ~0.85 long, ~0.55–0.62 tall at
ears (:3795ff) — already dog-sized, do not scale much. Fur map base
`#8d99b2` with dark soaked clumps, rimify strength **.5** (pale
fur .4), colour `0x9fc4ee` (:3800–01). Glow track: **0.00 in beats
8, 15, 19**; 0.15 in beat 27 (inherited from F2400 key) ⇒ glow
sprite opacity .15×.62=.093, core .12, point light 1.1
(`poseFox` :3963–67) — nearly nothing. Camera dist 2.4–3.2 m,
fox = 21–35% frame height where in frame. Screen position is the
real problem: beat 8 NDC y −0.65…−0.68 (lower third, subtitle
zone, head in panel); beat 15 y −0.84→+0.61 (climbs through frame,
ends top-third on shoulder, against dark cloak, glow 0); beat 19
y −0.47→+0.76; **beat 27 NDC y −1.25…−1.12, in-frame 0/120 frames**
— camera target blend centres Kael at (−2.85,−10.75) and the fox at
(−2.45,−10.55) on the floor falls below the frame for the entire
"Elara's voice / he turns to the fox" beat. No material change
fixes an out-of-frame fox.

Concrete changes (numeric):
- Beat 27 camera: target tz/ty re-aim — authored target
  (−2.6,1.25,−10.7) with wrapper blend still lands fox at NDC
  y≈−1.18; lower ty to **0.75** and pull camera back/up:
  key (−3.6,2.05,−9.2) → **(−3.9,2.35,−8.6)**, target
  (−2.65,0.8,−10.65). Verify fox NDC y ∈ [−0.75,−0.35] and Kael
  head still < +0.85. (Same check for beat 8: raise fox in frame
  by ty 0.9→0.75 or camera y 2.05→2.3; target NDC y −0.45.)
- Glow floor in fox beats: key `glow:.35` at F800 (beat 8), F1740
  (15), F2210 (19), raise beat 27 to **.45** (sprite opacity .28,
  light 3.4) — fox's own pale-blue light is already the design
  language; beats 20+ sit at .15 and read better for it.
- Rim strength fur .5 → **.9**, pale .4 → **.7**; fur base
  `#8d99b2` → `#a7b4ca` (one step lighter against panel/pillar/
  cloak backgrounds, all dark blue-brown).
- Fox root scale 1.0 → **1.12** (height ~0.62→0.70, still fox, not
  wolf; re-check panel head clearance after P0-7 stop move and
  shoulder attach offset .30→.33).
- Beat 15: fox against cloak needs separation — glow .35 (above)
  plus charFill already tracks camera/target midpoint; add fox to
  the wrapper target blend during F1681–2280 (currently Kael/fox
  midpoint already — keep, it works: NDC x ∈ [−0.01,0.15]).

---

## Appendix — root paths per beat (local xz, start→end)

```
 1 K(+0.18,-3.05)->(+0.18,-3.05) F(+0.62,-2.90)->(+0.62,-2.90) C(+2.18,-5.69)->(+2.08,-5.01)
 2 K(+0.18,-3.05)->(+0.18,-3.05) F(+0.62,-2.90)->(+0.62,-2.90) C(+2.09,-5.12)->(+1.66,-4.80)
 3 K(+0.18,-3.05)->(+0.05,-4.15) F(+0.62,-2.90)->(+0.55,-4.05) C(+0.52,-1.21)->(+0.21,-1.08)
 4 K(+0.06,-4.15)->(+1.70,-5.10) F(+0.55,-4.05)->(+1.15,-5.35) C(+0.70,-3.30)->(+1.06,-3.00)
 5 K(+1.70,-5.10)->(+1.45,-5.55) F(+1.15,-5.35)->(+1.15,-5.35) C(+3.30,-3.69)->(+2.71,-3.37)
 6 K(+1.45,-5.55)->(+1.15,-5.80) F(+1.15,-5.35)->(+1.15,-5.35) C(+2.47,-3.14)->(+2.43,-3.14)
 7 K(+1.15,-5.80)->(+2.45,-6.00) F(+1.15,-5.35)->(+2.75,-6.35) C(+2.72,-3.40)->(+2.37,-3.39)
 8 K(+2.45,-6.00)->(+2.35,-6.55) F(+2.75,-6.35)->(+2.75,-6.35) C(+1.50,-4.25)->(+1.69,-4.08)
 9 K(+2.35,-6.55)->(+2.35,-6.55) F(+2.75,-6.35)->(+2.75,-6.35) C(+2.29,-4.55)->(+2.05,-4.56)
10 K(+2.35,-6.55)->(+1.90,-6.25) F(+2.75,-6.35)->(+2.75,-6.35) C(+2.88,-3.77)->(+2.86,-3.77)
11 K(+1.89,-6.24)->(+0.30,-2.65) F(+2.74,-6.33)->(+0.94,-3.02) C(+2.00,+0.56)->(+1.42,+0.74)
12 K(+0.31,-2.67)->(+2.30,-6.50) F(+0.97,-3.07)->(+2.72,-6.40) C(+4.15,-4.30)->(+3.87,-4.28)  <- cam in pillar
13 K(+2.29,-6.50)->(+0.70,-6.70) F(+2.72,-6.40)->(+0.25,-6.85) C(+2.97,-3.49)->(+2.24,-3.26)
14 K(+0.69,-6.70)->(-2.20,-7.15) F(+0.23,-6.85)->(-1.55,-7.00) C(-0.52,-4.56)->(-0.36,-4.53)
15 K(-2.20,-7.15)->(-2.20,-7.15) F(-1.55,-7.00)->(-1.92,-7.15) C(-0.39,-4.87)->(-0.70,-4.58)
16 K(-2.20,-7.15)->(-2.20,-8.75) F(-1.91,-7.16)->(-1.90,-8.75) C(-5.18,-8.73)->(-4.58,-8.17)
17 K(-2.20,-8.75)->(-2.20,-9.25) F(-1.90,-8.75)->(-1.90,-9.25) C(-4.93,-9.68)->(-4.34,-9.54)
18 K(-2.20,-9.25)->(-1.75,-9.70) F(-1.90,-9.25)->(-1.60,-9.81) C(-4.43,-9.01)->(-3.94,-8.64)
19 K(-1.75,-9.70)->(-2.20,-10.85) F(-1.61,-9.81)->(-2.23,-10.62) C(-4.87,-11.68)->(-4.23,-11.48)
20 K(-2.20,-10.85)->(-2.35,-11.15) F(-2.23,-10.63)->(-2.75,-11.00) C(-4.33,-12.69)->(-3.98,-12.10)
21 K(-2.35,-11.15)->(-3.30,-11.60) F(-2.75,-11.00)->(-3.00,-11.35) C(-1.08,-8.89)->(-1.39,-8.59)
22 K(-3.30,-11.60)->(-3.85,-11.75) F(-3.00,-11.35)->(-3.00,-11.35) C(-2.27,-10.14)->(-2.06,-10.05)
23 K(-3.85,-11.75)->(-3.70,-12.35) F(-3.00,-11.35)->(-3.00,-11.35) C(-2.23,-10.66)->(-2.30,-10.32)
24 K(-3.70,-12.34)->(-2.85,-10.75) F(-3.00,-11.35)->(-2.45,-10.55) C(-4.92,-8.49)->(-4.27,-8.26)
25 K(-2.85,-10.75)->(-2.85,-10.75) F(-2.45,-10.55)->(-2.45,-10.55) C(-1.98,-8.13)->(-2.17,-8.06)
26 K(-2.85,-10.75)->(-2.85,-10.75) F(-2.45,-10.55)->(-2.45,-10.55) C(-3.54,-6.30)->(-2.85,-6.02)
27 K(-2.85,-10.75)->(-2.85,-10.75) F(-2.45,-10.55)->(-2.45,-10.55) C(-3.53,-9.16)->(-3.34,-9.01)  <- fox out of frame
28 K(-2.85,-10.75)->(-3.80,-11.70) F(-2.45,-10.55)->(-2.45,-10.55) C(-2.46,-9.95)->(-2.23,-9.84)
29 K(-3.80,-11.70)->(-2.00,-9.60) F(-2.45,-10.55)->(-0.35,-8.55) C(+2.39,-5.96)->(+1.66,-5.63)
30 K(-1.99,-9.59)->(-1.10,-8.70) F(-0.35,-8.55)->(-0.35,-8.55) C(+1.84,-5.88)->(+1.81,-6.01)
31 K(-1.10,-8.70)->(-1.10,-8.70) F(-0.35,-8.55)->(-0.35,-8.55) C(+2.45,-6.34)->(+1.78,-5.99)
32 K(-1.10,-8.70)->(-1.10,-8.70) F(-0.35,-8.55)->(-0.35,-8.55) C(+1.66,-6.29)->(+1.63,-6.38)
33 K(-1.10,-8.70)->(-1.20,-9.15) F(-0.35,-8.55)->(-0.55,-8.90) C(+1.50,-6.91)->(+1.02,-6.54)
34 K(-1.20,-9.15)->(-1.20,-9.15) F(-0.55,-8.90)->(-0.32,-8.62) C(+1.91,-7.50)->(+1.47,-7.27)
35 K(-1.20,-9.14)->(-0.45,-7.90) F(-0.32,-8.62)->(-0.10,-8.35) C(+2.44,-9.94)->(+2.34,-9.19)
36 K(-0.45,-7.90)->(-0.45,-7.90) F(-0.10,-8.35)->(-0.10,-8.35) C(+1.10,-5.83)->(+1.10,-5.80)
Lucien (visible F>=3940): (+0.10,-1.15) -> (+0.10,-2.35) F4020, static after. Door rotY .16@F4010, .30@F4080.
```

Door slab closed z∈[−1.95,−1.71] sits inside the facade arch tunnel (z∈[−2.2,−1.4]).
