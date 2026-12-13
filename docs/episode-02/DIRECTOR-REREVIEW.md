# THE BOY WITHOUT MAGIC — Episode 2: Director Re-Review (polish pass)

**Seat:** Director, re-review. Analysis only — no repo edits, nothing pushed.
**Build reviewed:** branch `episode-02-polish` @ `c40e6f8`, `episode-02/src/app.js` (5295 lines).
**Evidence:** latest CI stills `/tmp/ep02qc/ep02-qa-19/` (task named qa-18; qa-19 is the
newer artifact, same layout: 108 beat stills B01–B36 ×3, 14 qa.mjs stills, contact sheet,
`frame-qa/frame-summary.txt`). I viewed all 36 beat-mid stills, the contact sheet, and
triptychs for beats 7/9/10/15/18/24/25/34, and read the current code.

## Verdict in one paragraph

**Not ready to render for user verdict.** The integrator built real machinery
(distance gait, Hermite tracks, prop blends, QA harness) and several systemic
items genuinely improved — but the film on screen still fails at the first
director question: *can you see the subject and the story object?* In the
latest stills, **beats 7, 10, 18 and 24 are a pillar filling the frame for
the whole beat; beat 25 (whisper) and beat 34 (Lucien enters) contain neither
Kael nor Lucien in any of their three stills; beat 9's memory image is still
not in the film; the Guardian (29–32) is a blown-out white dress mannequin
with her head inside the crystal shards and no face.** The numeric frame QA
the integrator added agrees: **FAILED — 1281 FAIL / 1023 WARN**, including a
62.7 m/s sole slide and 67° one-frame yaw pop at F3445 (beat 29 teleport is
still there) and 61 planted-sole-slide FAILs. Rendering this for the user
would spend his verdict on defects we already know about. Fix the ranked
blockers below (camera occlusion first — it is cheap), re-run stills, then render.

**Locks audit:** silent ✓, simple nameless subtitles ✓ (visible, legible),
Kael emits nothing ✓ (`palmGlow` forced 0, L4107), Elara never shown ✓
(`showElara=false`, L4528), violet only Lucien/seam ✓, lantern now warm ✓
(L3518–3521), bandage present ✓ (but unreadable at shot distance; no clasp
symbol visible). **Lock-adjacent violations remaining:** name wall still
legibly reads **"AUREL"** (texture L3434; readable in B16 still) — spoils
beat 36; fox glow still pulses (`.25` b5, `.35` b20, `.3` b30 in fox track)
reading as emission; Guardian is opaque-white, not translucent pale blue;
Lucien, when he finally appears, is still a full solid rig inside the chamber
(z −1.15→−2.35, L4268–4270), not a threshold silhouette — and in beat 34 he
is not in frame at all.

---

## S1–S10 verdicts

### S1 Camera — IMPROVED, not fixed
Cuts kept (72 cam keys, 2/beat) — acceptable only if reframing is clean, but
the "directed move" is formulaic: orbit `ang = ±(prog−.5)·.09` = ±2.6° total
5.2°, direction alternating by beat parity, 7% push, +0.12 m sine lift
(L4447–4456) — the same move every beat with sign flipped. Target is
`lerp(authored, Kael/fox midpoint, .3)` — still 70% frozen constant, and the
midpoint is wrong whenever fox and Kael separate. Worst: **no occlusion
awareness** — beats 7/10/18/24 camera sits inside/behind a pillar for all
120 frames (all 3 stills each). Frame QA: 49 `camera-angular` FAILs.
Gaussian blend comment at L4435 describes code that was reverted — comment
now lies; fix or delete.

### S2 Locomotion — IMPROVED, not fixed
Distance-driven phase is real: `gaitAt` (L4428–4434) phase from root
arc-length, amplitude from root speed (`clamp(speed/.12)`), applied to
Kael/fox/Lucien; sticky `walk` overridden. But foot stride (`.34·GAIT[0]`,
L4067–4068) doesn't match phase stride (`.30`), stance foot still slides:
**32+29 sole-slide FAILs**, peaks 0.4–2.4 m/s (b12 2.38, b13 1.44, b24 1.49),
plus joint-pop FAILs by the dozen (kneeLX 54, kneeRX 46) — legs snap at
segment joins. Beat 29 root teleport survives: F3445 sole slide 62.73 m/s,
yaw pop 67.1°/frame, key jump 2.65 m/frame. That one key pair must be
re-authored, not smoothed.

### S3 Track interpolation — IMPROVED
Hermite clamped spline on root/angles + smoothstep pose channels + shortest-
way angle unwrap (L3989–4012) is exactly the right shape; tear discipline
added (L4101–4102). Remaining: sticky inheritance untouched (channels still
leak; only tear/walk patched downstream), non-numeric `gait` now switches at
segment midpoint (L3993) — a pop mid-stride instead of at start, and the
segment clamp reintroduces velocity discontinuity at keys (visible as the
joint pops in QA).

### S4 Acting density — STILL BROKEN
Key counts essentially unchanged: Kael 80 keys (was 77), fox 53 (was 53) over
4320 frames. No anticipation/settle re-author happened. Holds still read as
breath + blink metronome (`blinkEvery(…,89)` unchanged, saccade noise
unchanged). Stills confirm: most beats are one pose, often back-to-camera
(B03, B06, B13, B14, B20, B22, B23, B28 — cloak fills frame, face unreadable).

### S5 Trial void/platforms — IMPROVED
Void plane now visible above floor (y=.015, L3506), gaps read in B14/B16/B19
stills, sink from Kael proximity (L3679–3683), platforms retract after trial
(rise term L3678), Kael root y on platforms. Remaining: platform-sync WARNs
(sole 0.05–0.13 m off slab top, b14–b21; −0.21 m b21), sole penetration
FAILs (b21 −209 mm, b29 −204 mm), tilt still doesn't carry Kael's feet
(b17), ledge still beside lane and timer-driven (L3687), fox shoulder attach
FAIL b17 (0.29 m from shoulder, F1960+49).

### S6 Story images behind camera — STILL BROKEN (worst item)
Beat 25: all 3 stills = empty chamber + violet blob on floor; Kael absent,
whisper off-screen. Beat 34: all 3 stills = empty archive/platforms; neither
Kael, Lucien, door nor spell visible. Beat 9: memory plane still not in
frame (B09 = Kael behind a brick wall, no memory image). Beat 35: Lucien/
entrance absent, blocking unreadable. Beats 7/10/18/24: pillar occlusion
(above). This alone blocks a user render.

### S7 Contact — IMPROVED, not fixed
Panel moved into reach; prop blends are pure functions of frame (key
case→hand→drawer L3724–3732, lantern carry L3693–3702, map
lift/cloak/unfold L3753–3764, pendant sink L3717–3720); fox shoulder attach
blend (L4540–4547). But hands still solve to body-space guesses, props to
root offsets — B15 fox climbs as a white glow-blob up Kael's back, B17 fox
floats horizontal above his shoulders, B22/B28 case contents unreadable,
no paw-on-panel, no clasp. Contact is approximated, not solved.

### S8 Prop state machine — IMPROVED
Archive/case concealed until f≥2360/2400 (L3704), key revealed after lid
opens (f≥3270 vs lid 3260–3315), lantern/map/key no longer teleport
(blends above), final cut clean (black at F4320, L4761; 2-frame pre-dim
only). Remaining: map visible f≥3880 as drawer starts opening (WARN),
guardian visibility WARNs, key jump at F3445 is the root teleport showing
through the hand offset, scroll still scale-unrolls from centre (L3710),
map "unfold" still uniform scale .55→1.15 (L3761).

### S9 Faces — STILL BROKEN
Guardian has no face/mouth (ball head + hair ball, L3607–3608) and speaks
cues 12/14/15 as a glowing mannequin; "bow" is whole-group `rotation.x`
.14 (L3741) — in stills she reads as a tilted dress form, head inside
crystal geometry, blown to white (opacity .62 × additive glow .55 +
crystal light). Blink/saccade/mouth systems unchanged; eyelines still
authored guesses, mostly unverifiable because faces are turned away or
occluded in the majority of stills.

### S10 Lighting — IMPROVED, not fixed
Warm lantern ✓, crystal capped (2.5+pulse·26, L4601 — still blows Guardian
beats to white in stills), fog .0115, vignette deep .95→.68 (L4749).
But `faceKey`/`charFill` are still repositioned relative to camera every
frame (L4610–4612) — faces front-lit from lens direction, shadow direction
changes at every cut. Several beats are near-black (B25, B34 mean ≈20–25 in
qa.mjs) while Guardian beats clip — exposure story still flat/inverted.

---

## Per-beat approval (mid-still + triptych where checked + QA)

| # | Verdict | Reason |
|---|---|---|
| 1 | approve-with-notes | Kael/fox/door readable; already inside, door shut — Ep1 continuity still broken, tear gated |
| 2 | approve-with-notes | Line + scan readable; fox half out of frame bottom |
| 3 | approve-with-notes | Back-to-camera walk-in; protective arm/fox relationship unreadable; sole-slide FAILs |
| 4 | reject | No name wall in frame — the reveal beat shows dais and pillars |
| 5 | approve-with-notes | Crystal shards + shield hand in frame ✓; fox glow .25 muddies no-magic |
| 6 | approve-with-notes | Back-to-camera, crystal in frame; answer delivered to cloak |
| 7 | **reject** | Pillar fills frame all beat; name/approach invisible |
| 8 | reject | Panel is a brick wall hiding Kael; no paw, no clasp, symbol match unreadable |
| 9 | **reject** | Memory image not in film; Kael behind wall |
| 10 | **reject** | Pillar occlusion all beat; warning line over empty frame |
| 11 | approve-with-notes | Door + Kael readable; Kael tiny, never reaches door; 69 QA FAILs (joint pops) |
| 12 | reject | Return at sprint speed (sole slide 2.38 m/s), 128 QA FAILs, no seam/arch/paw |
| 13 | approve-with-notes | Platforms/void/lantern read; Kael small, back to camera |
| 14 | approve-with-notes | Slab + warm lantern + fox read; no boot-test staging visible |
| 15 | reject | Fox = white blob climbing cloak back; no forearm/shoulder contact readable |
| 16 | approve-with-notes | Crossing + fox on shoulder read; **AUREL legible** on wall behind |
| 17 | reject | Fox floats horizontal above back; attach FAIL 0.29 m; tilt doesn't carry feet |
| 18 | **reject** | Pillar occlusion all beat; ledge break invisible |
| 19 | approve-with-notes | Lantern/fox/Kael two-shot partially pillar-blocked; help-across unclear |
| 20 | approve-with-notes | Mercy line two-shot reads; fox glow .35; lantern take not visible |
| 21 | approve-with-notes | Archive reveal now gated ✓; pillar eats left third, Kael back-to-camera |
| 22 | reject | Case/pendant unreadable (giant scroll tube + crescent hook); no clasp match |
| 23 | approve-with-notes | Scroll + subtitle read; scroll scale-unroll, no read-twice eyeline |
| 24 | **reject** | Pillar occlusion; Kael visible only at frame edge F2780 |
| 25 | **reject** | Kael absent all beat; violet blob on floor; whisper off-screen |
| 26 | approve-with-notes | Kael + crystal in frame; small, back three-quarter |
| 27 | approve-with-notes | Face + lantern close, hurt reads; lantern oversized foreground, fox absent |
| 28 | reject | Case/key take unreadable; back-to-camera; key jump follows in b29 |
| 29 | **reject** | Root teleport F3445 (62.7 m/s); Guardian blown white inside crystal |
| 30 | reject | Guardian faceless mannequin; no bow readable; Kael back-to-camera |
| 31 | reject | Same; warning over static dress form |
| 32 | approve-with-notes | Dissolve/motes read; still opaque-white, no edge dissolve |
| 33 | approve-with-notes | Drawer/map/fox present; key-in-palm warmth beat unreadable |
| 34 | **reject** | Empty room all beat — Lucien, Kael, door, spell all off-screen |
| 35 | reject | Lucien/entrance absent; blocking geometry unreadable; fox exposed |
| 36 | approve-with-notes | Map + AUREL readable ✓, clean black cut ✓; no Lucien flare in frame, crude map art |

**Totals: 0 approve, 16 approve-with-notes, 20 reject.**

---

## Remaining blockers, ranked, with exact fix direction

1. **Camera occlusion / subject absence (b4,7,9,10,18,24,25,34,35).** Per-beat
   camera keys must be re-aimed against actual subject+story-object positions
   and checked in stills — not formula-adjusted. Add a QA check: project Kael
   (and beat story object) to screen space every frame; FAIL if outside
   central 80% or occluded by pillar geometry (raycast). Beats 25/34 need the
   two-shot compositions from the original analysis (pillar foreground +
   seam background; whip-pan to door on spell strike, Lucien silhouette in
   frame). Beat 9: move memory plane onto panel/wall surface in front of
   Kael, camera over shoulder.
2. **Beat 29 teleport + joint pops.** Re-author Kael keys F3360–3480 so he
   walks case→dais at planted pace and stops as light builds (kill the
   F3444–3480 jump). Then drive QA FAILs down: sole-slide (match phase stride
   to foot stride `.34·GAIT[0]`, or scale foot amplitude by speed), joint
   pops at segment joins (clamp is breaking velocity continuity — use
   monotone cubic with matched tangents instead of post-clamp).
3. **Guardian (b29–32).** Lower/shrink crystal or Guardian so head clears
   crystal tip; cut guardianGlow/crystal intensity until she reads
   translucent pale blue, not white; add face plate with mouth/brow; bow =
   head+torso, not whole-group tilt. She is the episode's second lead —
   currently a dress form.
4. **AUREL spoiler + fox glow (locks).** Remove AUREL from name-wall texture
   (L3434), shrink/densify names to illegible; fox glow → 0 in b5/b20/b30
   (or justify as chamber light on fur, not emission).
5. **Acting density (S4) + faces (S9).** 5–7 keys/actor/beat re-author per
   original per-beat notes; gaze targets; blink-on-thought. This is the bulk
   work and the difference between "directed" and "moving".
6. **Contact staging (b8,15,17,22,28).** Paw-raise channel + clasp mesh;
   fox climb via forearm contact keys, attach offset at shoulder not back;
   case insert framing so pendant/key read.
7. **Lighting (S10).** Fix faceKey/charFill in world space (motivated:
   crystal, lantern, seam); lift b25/b34 exposure, pull Guardian beats down.

## Ready to render for user verdict?

**No.** Six beats have no visible subject, the Guardian is blown out, AUREL
is spoiled in beat 16, and the integrator's own frame QA fails 1281 checks.
The machinery is now good enough that blocker 1 is a camera-key pass, not an
engine rewrite — do blockers 1–4, re-shoot the 108 stills, get frame QA
green (or FAILs individually waived with reasons), and *then* render. The
user's eyes are the final gate; they should judge a directed film, not
rediscover a pillar.
