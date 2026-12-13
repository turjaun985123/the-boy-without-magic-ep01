# COLLISION + VISIBILITY FIX — Episode 2 integrator report

Branch `episode-02-collision-director` from `origin/main` (`8ebdac3`).
Spec: `docs/episode-02/COLLISION-AUDIT.md`, `docs/style-bible.md`,
`docs/assets.md`, `docs/episode-02/shots.json` (72 shots, integrated
verbatim; this wave re-authors the convicted beats to the director's
clearance law, it does not yet restage all 72 shots — director review
loop decides that).

## Engine collision layer (Ep2 only)

`collidePose` / `collideCamera` in `episode-02/src/app.js`: pure
function of frame, no history (seek-safe). Collider table per audit
§3.1 — wall/name-wall planes, facade OBBs with arch gap + lintel,
pilasters, facade/chamber pillar cylinders (r .36/.42) + base OBBs,
panel, archive back + tube block (from `archPoseAt(f)`, f≥2360),
case pedestal/slab/glass/lid (rot .65, f≥2400), crystal cylinder,
dynamic stone-door OBB from `doorAngleAt(f)` with ±1-frame sweep
while moving; soft colliders (warn only): crystal shard ring r1.50,
floor rocks (recorded by `rocks()`), scroll. Support surfaces:
floor, dais .30 (r2.0) / .55 (r1.4), door steps .13/.25/.37,
platforms (rise/retract/sink as rendered), ledge, drawer.
Capsules: Kael/Lucien r .35, fox r .25 + head point (+.426 fwd,
r .12, scale 1.12) + tail point (−.56, r .12), camera r .35
(0.30 capsule + ≥0.35 m surface rule). Resolve: support raise
(step-up), then deepest-penetration clamp+slide, 3 iterations,
correction capped 0.6 m, support re-checked after XZ push.
Camera: same resolve + dais height rule + boom pull-in
(occluder hit −0.35 m, capped 0.6 m, ramped in-beat; door/facade/
walls excluded so threshold shots can look through the arch).
Applied to Kael/Lucien/fox (fox after shoulder-attach blend) and
camera in `updateEpisode`; `updateEp2` prop placement (platform
proximity, lantern carry, key take, map lift) now reads the
resolved Kael pose so props stay in hands. Correction logging hook:
`window.__bwmCollisionLog` (any frame needing >0.02 m), plus
per-frame `collision:{kael,fox,lucien,cam,occlusion}` in
`__bwmQaSample` (archive/case visibility in the hook also fixed).
Ep1 does **not** share the layer yet: its tracks are unaudited and
the resolver would silently move its staging — separate audit first
(audit §3.5).

## Re-authored staging (corrections must be near-zero)

- Lucien beats 34–36: threshold silhouette on the door steps
  (0.35, .37, −1.35), climbs steps y .13→.25→.37, never crosses
  z=−1.95, never inside the slab.
- Beat 11: Kael stops (1.30, −2.95), fox (1.72, −2.92) — east of
  the door sweep disc; camera inside the east lane (was outside
  behind the facade).
- Beat 12 camera out of pillar (+3.6, −4.6): (2.50, −3.60)→
  (2.35, −3.35). Beat 10/5/6 cameras also pulled off pillar bases.
- Dais beats 29–36: Kael steps up y .30 (key F3505), fox y .30
  (F3440), both stay on the dais; drawer rises to top y .46 clear
  of the dais, kneel north of it (−1.05, .30, −8.62).
- Glass case beats 22/23/28: Kael stop (−3.52, −11.12), scroll
  (−3.22, −12.05), hide (−2.55, −10.75) east of the pillar base,
  routed south of pillar bases beats 28/29 (waypoints
  (−2.90, −11.55)).
- Fox panel stop x 2.32 (nose ~0.03 m from face, skull clear),
  beats 8/12. Platform-5 step-off: root y holds .29/.30 until the
  footprint clears, then steps down (F2328→F2352). Floor rocks
  repositioned out of actor corridors by `rocks()` keep-out.
  Void plane resized to lane-only 1.70 m and fades closed as the
  platforms retract (beat 21). Beat-27 camera re-aimed
  (−3.90, 2.35, −8.60)→target (−2.65, .80, −10.65) so the fox is
  in frame; beat-24 camera moved east so the hide reads to the
  audience; beat-34 camera east aisle looking through the door
  crack, panning to Kael. Formula camera drift/lens reduced or
  disabled on authored close beats (8/11/12/15/19/22/27/28/34).

## Visibility

- Pendant scale 1.7 in case, key scale 1.35 in case → 1.0 in hand
  → .75 pocketed; emissive pendant `0x9a6a1e`×1.4, key shared
  material (ring+shaft+teeth) `0x4a7ab0`×1.3, metalness .35,
  roughness .38. Glass opacity .10, `depthWrite:false`,
  renderOrder 5, brass edge frame. Case interior glow sprite
  (opacity .30 beats 22/28, .12 otherwise) + point light
  (intensity 3, distance 3) at (−4.0, 1.5, −11.2). Key staged
  inside the glass at (−4.22, 1.58, −11.48), teeth clear of the
  slab; take blends to the resolved hand position (y 1.16) with
  contact pose. Camera beat 22 ≈1.9 m to pendant, beat 28 macro
  ≈1.7 m to key, both offset so Kael does not eclipse the object;
  lens overrides beat 22 FOV 34, beat 28 FOV 31 (ramped in-beat).
- Fox: glow floor .35–.45 on beats 8/15/19/27 (and .3+ through
  the archive/dais beats), rim fur .9 / pale .7, fur base
  `#a7b4ca`, scale 1.12, shoulder offset .33, beat-8 camera south
  of the fox (bandage side), low at fox eye level. Note: this
  overrides style-bible §4 "glow = 0" per the audit/task
  visibility ruling — director to confirm in review.
- Set fixes: memory plane above panel (2.86, 2.15, −6.6),
  crystal rises to y 4.15 beats 29–32 (light follows), void
  resize+close (above), lantern rest x −2.80 / rest2
  (−3.15, .55, −11.65), name-wall texture densified to 240
  small low-contrast names with no AUREL/AUREN.

## QA M19–M22 (`qa/frame-qa.mjs`)

All 4320 authored frames sampled. M19 post-resolve penetration
FAIL (max must be 0), authored penetration WARN, actor correction
>0.25 m FAIL / >0.08 m WARN, soft clearance WARN. M20 support
sink authored WARN / post FAIL, sustained float WARN. M21 camera
surface <0.35 m FAIL. M22 occlusion run >24 f in a beat WARN.
Contact stills: 3/beat everywhere, 6/beat on beats
8/11/12/15/19/22/27/28/34 (QA artifact only, never committed).

### Before (audit baseline, authored, no resolver)

| Metric | Before |
|---|---|
| M19 max penetration | 0.470 m (Kael vs sealing door, F1264) |
| M20 support sink | −0.37 m (Lucien vs door steps) |
| M21 camera surface | 0.014 m (beat 12, inside pillar) |
| Fox beat 27 | out of frame 120/120 f |

### After (CI frame QA, this branch)

QA workflow green (ep01 + ep02 legs) on every push:
49134297990, 49135761783, 49137175374, 49138580915, 49140023742.
Frame QA itself is `continue-on-error` in the workflow (pre-existing
waived classes); its FAIL count fell 485 (polish baseline) → 93,
all remaining in the waived joint-pop / sole-slide / sole-penetration
/ root-accel / fox-shoulder classes, none collision.

Collision numbers, run 49140023742 artifact `ep02-qa-28`
(`frame-report.json` → `collision`), all 4320 frames:

| Metric | After |
|---|---|
| M19 max penetration, post-resolve (renders) | **0** (4e-17) |
| M19 max penetration, authored | 0.014 m (fox tail vs pillar-base, F2790; waypoint added in the report commit, re-verified by its CI run) |
| Max resolver correction | 0.014 m (fox, F2790); Kael / Lucien / camera correction **0 on every frame** |
| M20 authored support sink, worst | Kael −0.017 m dais F3483, fox −0.008 m dais F3390, Lucien −0.005 m steps F3983 (all resolver-raised, post sink 0) |
| M21 camera surface distance, min | **0.489 m** (beat 19, crystal) — rule ≥0.35 m |
| M22 occlusion runs >24 f | none |
| Soft clearance, worst | fox vs crystal shard ring −0.041 m F2100 (warn-only envelope; shards are sparse) |
| Contact stills artifact | 135 stills (3/beat + 6/beat on 8/11/12/15/19/22/27/28/34) in `ep02-qa-28` |

Honest residuals: authored fox tail graze above (post-resolve 0);
shard-ring soft envelope −0.041 m on the shoulder crossing;
arch-shoulder facade under-coverage noted in code; Ep1 not yet
sharing the layer; full 72-shot restage not done — convicted beats
re-authored to director clearances, director review loop next.
No merge, no final render in this wave.

## Director round 2 (blockers B08/B11/B12/B15/B19/B22/B27/B28/B34)

Commits `a8d5be6`, `3f64175`, `cec8af1`, `e139639`, `a083420`,
`e52d118` on `episode-02-collision-director`. QA workflow green on
every push: 49143436150, 49144701841, 49145881102, 49146940579,
49148213627, 49149336178 (ep01 + ep02 legs). Frame QA is
`continue-on-error`; its FAIL count went 93 (director baseline,
run 49141463857) → 220 → 140 → 91 → 119 → 85 → **84 FAIL /
1235 WARN** (run 49149336178, artifact `ep02-qa-35`, 135 contact
stills: 6/beat on 8/11/12/15/19/22/27/28/34). Remaining FAILs are
sole-slide (43 runs), sole-penetration frames and 4 joint pops;
no camera, yaw-spin, occlusion, fox-attach, glow-law or
case/tube FAILs remain. The green headline must still not be
quoted without the frame-QA line above.

Collision numbers, run 49149336178 (`frame-report.json`), all
4320 frames: **max penetration post-resolve 0, authored 0**;
max resolver correction 0.065 m (Lucien door-steps support raise;
Kael/fox/camera correction 0 on every frame); camera surface
distance min 0.375 m (rule ≥0.35); no M22 occlusion runs.

What changed: B08 bandage-side two-shot insert (Kael kneels NW of
fox, panel in frame, cloak clear); B11 wide lane shot (door +
dart + stop, fox lane offset east of Kael); B12 lead-back wide
into panel two-shot, fox beside not under Kael, opaque; B15 west
side angle, forearm offer, fox climbs to the west/left shoulder
(attach offset .13 m, lean/knees-compensated — fox-shoulder
0.29 m FAIL → 0.14 m WARN); B19 west side two-shot, fox set on
slab east of Kael, both-hands lift-across; B22/B28 lower archive
tube rows removed (empty shelves) + dark backing inside the
glass so no tube reads through the case, hinged case lid
(pivot + hinges, collider follows), pendant rebuilt as shaded
gold crescent (horns up) over an open hand with fingers, key as
shaded steel crescent bow + shaft + two teeth, emissive ≤0.55
(was blown white U/Y), staged B28 take: fox-check turn, hand
enters over the open lid to the bow, key lifts to y1.98 clear of
the glass before travelling to the hand; B27 off the pillar
axis, Kael kneels beside (not over) the fox, forehead near fox,
bandage to camera, lantern set down before the beat; B34 Lucien
centred in the door crack (door cracks to 0.42 rad, never
opens, never crosses z=-1.95), violet strike on the crack,
camera pulls wide to include Kael/map/fox reaction; B35/B26
headroom/distance pass; authored camera beats are linear
(`_lin`, no hermite neighbour-tangent whip) with formula drift
off. Notes: B09 memory image dark guardian on pale ash, normal
blending; B23 scroll profile shot, scroll moved clear of insert
sightlines; B25 wide hide+seam frame, seam strengthened; B33
closer key/drawer insert, fox sits upright beside Kael. Gait:
stride matched to root speed and walk amplitude proportional
to speed (sole-slide B11 peak 2.06 → 1.04 m/s, knee pops
20 → 2).

**Fox glow floor removed.** Track glow = 0 everywhere except the
single 0.12 pulse in beat 20; `poseFox` clamps to .12; frame QA
guards it (`fox-glow-law`) plus `case-tube-clearance`.
Readability is staging: opaque darker fur, bandage-side camera,
soft key/rim light on the fox, darker backing. Style-bible §4/§9
updated accordingly; the earlier report section claiming a
.35–.45 glow floor is superseded by this round.

Honest residuals for director re-review: sole-slide FAIL runs
remain (43, worst B28 2.03 m/s), sole penetration frames in
beats 19/20, 4 joint pops, fox-shoulder WARN 0.14 m, Lucien
silhouette in the crack is narrow (violet sliver + strike read,
full figure does not), B22 Kael head still occupies the left
third beside (not over) the case. No merge, no final render in
this round.

## Final round (director APPROVED-WITH-NOTES, HEAD `1e9655c`)

Director verdict on round 3e: **APPROVED-WITH-NOTES** — cleared for
final 30 fps render and merge to `main`. Final CI numbers, QA run
49158082834 (artifact `ep02-qa-41`, 135 contact stills), all 4320
authored frames: static/browser QA **34/34 PASS**; frame QA headline
**70 FAIL / 1127 WARN** (aggregated findings: 49 FAIL runs / 99 WARN
— the green headline must not be quoted without this line).
Collision: max penetration post-resolve **0**, authored **0**; max
resolver correction 0.116 m (fox dais support raise, beat 34);
camera surface distance min 0.375 m (rule ≥0.35); no occlusion,
yaw-spin, fox-attach, glow-law or case/tube FAILs.

Remaining FAILs are gait/pose polish, accepted as residuals for this
merge: 39 sole-slide runs (worst 2.02 m/s, beat 12), 2 sole
penetration frames (beat 20, −16/−24 mm), 8 joint pops (worst
elbow 33.7°/frame, beat 24). WARNs include fox-shoulder attach
0.15 m (beat 16), platform-sync offsets, prop-visibility toggles.
Silent film, simple nameless subtitles, fox glow law (0 except the
single 0.12 beat-20 pulse) and Kael-no-magic locks unchanged.
