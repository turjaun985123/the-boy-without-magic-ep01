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
