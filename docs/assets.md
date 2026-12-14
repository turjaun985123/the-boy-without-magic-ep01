# THE BOY WITHOUT MAGIC — Assets Inventory (Director)

**Rule:** never specify an asset, clip, prop or sound that is not listed
here as EXISTS. Missing items are flagged with the simpler staging
shots.json uses instead. Verified in `episode-02/src/app.js` at HEAD
`370657c` (brief said `8ebdac3` — coordinator to confirm). Line numbers
are Ep2 `episode-02/src/app.js`. Episode 1 (`src/app.js`) shares the
same rig/set builders; Ep2 adds the chamber extension (L3426–3784) and
disables Elara/watcher/ribbon/branch.

## 1. Characters (procedural rigs — no clips, no external models)

| Asset | Status | Detail |
|---|---|---|
| Kael rig | EXISTS | Full body: head+canvas face (eyes/brows/mouth/tear), hair, torso, cloak cloth sheet, capelet, arms w/ 5-finger hands, legs w/ boots, contact pool. Height 1.88 m. `palmGlow` exists but forced 0 (L4107) — must stay 0 |
| Moon-fox rig | EXISTS | Body/chest/hips/ruff, head+muzzle+ears (articulated), 5-segment tail, 4 legs, **bandage on right front leg** (4 wraps + knot + ends, L3882–3894), glow sprite + point light (keep glow 0, see style-bible), contact pool |
| Guardian Witness | EXISTS (limited) | Translucent additive lathe dress, head, hair ball, pauldrons, static arms, **eyes + static mouth box + crescent crest** (L3600–3622). No mouth/brow articulation, no arm gesture channel, whole-group bow only. Intersects crystal — fix in style-bible §9.3b |
| Lucien rig | EXISTS | Full body + violet aura sprites, particles, palm glow/light, gem. Ep2 use: threshold silhouette beats 34–36 only; no silhouette material variant — stage with rim/aura + darkness + distance |
| Elara rig | EXISTS, **BANNED in Ep2** | `showElara=false` (L4529). Voice/subtitle only, beat 27 |
| Watcher / chamberShadow silhouettes | EXIST, **BANNED in Ep2** | `watcherBeat=false`, shadow hidden (L4527, L4614) |
| Memory guardian+child | EXISTS as texture | Painted canvas silhouette on additive plane (L3481–3502). Static; ash is baked dots, fragmentation baked holes. Plane floats at (5.0, 2.55, −6.6) — relocate per style-bible §9.3a |

## 2. Sets (all procedural geometry + canvas textures)

| Asset | Status | Geometry (doorSet-local) |
|---|---|---|
| Chamber shell | EXISTS | Floor 17×17 centre (0, 0.01, −10.4); side walls x ±7.6; back wall z −17.5; 10 pillars x ±3.6, z −4.6/−7.4/−10.2/−13/−15.6 (L3334–3351) |
| Facade + arch + steps | EXISTS | Wall z −2.2, arch 2.15 w × 3.85 h; facade pillars ±1.85, z −1.55; buttresses ±4.6 (L3222–3240) |
| Stone door | EXISTS | Hinge (−1.06, 0, −1.95), slab 2.12 × 3.84 × 0.24, carved rings/crown/heart texture, pale-blue carving glow rings + seam, door light, spill plane, dust (L3296–3326) |
| Dais + crystal | EXISTS | Dais r 2.0/1.4 at (0, −10.2), inlay ring; crystal octahedron scale (0.52, 1.38, 0.52) centre (0, 3.05, −10.2) + 9 shards, core/glow sprites, point light, broken chains (L3352–3379) |
| Name wall | EXISTS (texture defect) | Plane 9 × 5.6 at (6.4, 2.8, −6.4) rotY −90°, 40 legible names incl. "AUREN", name glow sprite + light (L3431–3452). Densify/illegible per style-bible §9.3e |
| Crescent-hand panel | EXISTS | (2.98, 0.62, −6.6) rotY −90°, slab 1.05 × 1.24 × 0.16, symbol face 0.92² emissive, glow sprite (L3469–3478). Symbol centre y 0.62 — high for fox nose (0.40); paw contact staged at face lower third y 0.42 |
| Trial platforms + void + ledge | EXISTS | 6 slabs 1.25 × 0.34 × 0.60, lane x −2.38/−1.98, z −7.15−0.78i, top y 0.29, rise/sink/tilt/retract; void plane 4.6 × 5.4 (resize §9.3c); ledge (−1.15, 0.10, −9.55) falls beat 18 (L3504–3516, L3685–3694) |
| Archive | EXISTS | Group (−5.6, 0, −12.1) rotY 69.2°: wall 5.6 × 5.2, 18 scroll tubes, 2 wall maps, damaged portrait + frame; visibility gate f ≥ 2360, wall-turn beat 21 (L3527–3563, L3713–3716). No shelves/desk/floor of its own — it is a decorated wall segment, not a room; do not stage "inside the archive" beyond its east face |
| Glass case + pendant + key | EXISTS (readability defect) | Case (−4.35, 0, −11.55) rotY 37°: pedestal, glass 0.62² opacity 0.22, lid lifts/tilts; pendant torus r 0.13 + hand blob, gold; key torus r 0.11 + shaft 0.30 + bit, silver-blue emissive 0.45 (L3564–3584). **Enlarge/re-light per §4 spec** |
| Scroll (record) | EXISTS (limited) | Plane 1.35 × 0.64 at (−3.95, 1.35, −12.55) rotY 0.8, text texture, scale-x unroll from centre. No rolls/curl/support — floats. Stage as chamber-held; camera never goes behind it |
| Drawer + map + AUREL text | EXISTS (limited) | Drawer box (−1.2, −9.35) rises through dais; map plane 0.92 × 0.69 (bridge/castle/forest texture), lift/cloak/unfold by scale; AUREL child plane fades in beat 36 (L3627–3662). No fold geometry — unfold is uniform scale 0.55→1.15 |
| Lantern (trial/archive) | EXISTS | Group rest (−2.2, 0.55, −11.25): warm core, glow, point light, frame; carry blend to Kael hand beats 24–28 (L3517–3525, L3702–3711). Rest x → −2.80 per style-bible §9.3d. No handle mesh — hand contact staged at frame top |
| Violet seam + spell | EXISTS | Glow sprites (0, 0.14, −1.8) 2.6 × 0.5 and (0, 2.2, −1.7) 3.6², violet point light (L3663–3669). Sprite, not a seam mesh — insert shots stage it low under door, never as a floor blob: camera height ≤ 0.9 m, door slab in frame |
| Dust / motes / particles | EXIST | Chamber dust 420 pts, door dust, guardian motes 240 pts, Lucien particles, rain/splash (disabled in chamber), footstep bursts (Ep1 events only — **no Ep2 burst triggers**; boot-dust beat 3 / door-seal beat 11 / spell beat 34 need new triggers or play without) |
| Ep1 sets (bridge, castle, memory market, under-bridge, passage) | EXIST, unused in Ep2 | `stageAt` always "D" (L4472); sets hidden. Do not stage Ep2 action in them |

## 3. Effects / systems

| System | Status | Notes |
|---|---|---|
| Subtitles | EXISTS | 19 cues, burned-in, no speaker names (SUBS L101–121); mouth envelope follows cue for Kael/Lucien; guardian/voice cues have `who:""` — no mouth moves for them |
| Grade | EXISTS | Cold wash, vignette deep 0.68, grain, fade-in 72 f, cut black F4320 (L4728–4762) |
| Distance gait | EXISTS | `gaitAt`/`distTable` (L4423–4438); fox slide ≈25% inherent |
| Track interpolation | EXISTS | Hermite root/angles + smoothstep pose + angle unwrap (L3974–4019); sticky inheritance remains — author channel resets |
| Camera subject blend + orbit drift | EXISTS (formulaic) | Target lerps 30% to Kael/fox midpoint, ±2.6° orbit, 7% push (L4443–4463). **Director shots.json replaces this** with per-shot authored camera; coder must disable formula drift for authored shots or it will fight clearance |
| Lens track | EXISTS | Global FOV drift 46→36 (L4642–4645); replaced by per-shot FOV |
| Face system | EXISTS | Canvas face: brows, lids, pupils, mouth/viseme/round, tear, cheek; blink metronome 89 f, saccade noise 17 f |
| Cloth/hair secondary | EXISTS | `waveCloth`/`swayLocks`/`waveSkirt` sines; not body-driven — holds still wave slightly |
| Contact pools | EXIST | Dark blob + sheen under humans/fox; unrotated, extends +z; on platforms pool y = root y (floats/sinks with sink) |
| Sound | **NONE** | Silent film by lock. No audio assets exist or may be specified. Dialogue = subtitle cues only |
| Collision | **NOT YET** (coming, per user) | Staging clearance in style-bible §8 is the contract it must enforce, not a substitute for it |

## 4. Missing / defective — flag + simpler staging used in shots.json

| # | Missing / defective | Impact | Simpler staging in shots.json (no new asset assumed) | Asset spec if built |
|---|---|---|---|---|
| M1 | **Fox paw-raise/pat channel** (healthy FL leg) | Beats 8/12 "fox paws panel" cannot be shown | Fox sniffs symbol (nose ≤0.05 m from face), head-bob ×2, bandaged paw held clear and visible to camera; Kael's gaze panel→bandage sells the match. Acceptance checks sniff contact, not paw pat | New channel `pawRaise` 0–1: FL hip −0.9 rad, knee +0.5, paw target panel face (2.89, 0.42, −6.6); pat = 2 cycles 0.45 s |
| M2 | **Bandage clasp mesh + symbol** | Beat 8/22 symbol match has nothing to match to | Insert on bandage wraps + knot; Kael thumb brushes knot; pendant symbol and bandage in matched inserts (same screen position) | Clasp disc r 0.028 on knot, symbol texture, pale rim; sits on legFR knee outer (+x local) |
| M3 | **Key/pendant readability** (small, dim, glass 0.22) | Beats 22/28 unreadable (user complaint) | Macro insert staging: camera 0.85–1.40 m, FOV 30–32°, lookAt object, ≥30% frame height — **requires the size/emissive/glass spec at right; staging alone cannot fix a 0.49 m key at 2.6 m** | Key length 0.62 (ring r 0.155 tube 0.032, shaft 0.36), emissive 1.15 pale blue; pendant ring r 0.17, emissive 1.0; glass opacity 0.10 depthWrite false; inner rim glow sprite 0.35 m behind object |
| M4 | **World-space hand IK / prop parenting** | Hand-to-panel/case/lantern/fox contact is body-space guess (`rF/rD`, root offsets) | Shots specify exact root positions + `rF/rD` targets so hand lands ≤0.05 m from contact point at authored yaw; props blend on contact frames listed per shot; no spin, no teleport | IK to named anchors (panel face, key ring, lantern top, fox chest, drawer map); parent prop to hand while held |
| M5 | **Guardian face articulation + arm gesture** | Beats 30–32 dialogue/bow/warning | Head bow/tilt via group rotation + opacity/motes; Kael reaction carries dialogue; camera two-shot, never guardian ECU | Face plate with mouth/brow channels; arm raise channel; edge dissolve shader |
| M6 | **Lucien silhouette treatment** | Beats 34–36 full solid rig inside chamber | Stage outside door (z −1.35), backlit violet, door crack, camera exposes for chamber so he reads dark; never crosses threshold | Silhouette material swap + rim-only lighting beats 34–36 |
| M7 | **Floor seam + side arch** (beat 12) | No seam geometry exists | Panel glow pulse + Kael gaze floor→panel + camera tilt down to floor line between panel and lane; trial reveal beat 13 pays it off | Seam emissive strip panel→lane, arch trim on west wall |
| M8 | **Carved edge on slab 3** (beat 17) | Catch has nothing to catch | Hand lands on slab east edge (authored contact point in shot), fingers curl `contact 0.9`; tilt carries root y per shot spec | Edge lip geometry + hand anchor |
| M9 | **Scroll rolls/curl, map folds** | Unroll/unfold read as scale tricks | Camera front-three-quarter only, object fills frame, motion slow (2.5 s+) so scale reads as opening; text/AUREL legibility is the acceptance, not mechanics | Two-roll scroll, two-panel map fold |
| M10 | **Memory ash/fragment animation** | Beat 9 image static | Opacity form/fragment timing + Kael withdrawal + camera push/pull carries it; image relocated above panel (style-bible §9.3a) | Animated ash points + dissolve mask |
| M11 | **Ep2 dust burst triggers** (boot, door seal, slab crack, spell) | Beats 3/11/13/34 lose impact cue | Existing door/chamber dust opacity keys + acting sells it; acceptance does not require bursts | Burst events at authored frames in shots.json notes |
| M12 | **Gaze-target system** | Eyelines are yaw/headY guesses | Shots specify facing target coordinates + yaw per character; acceptance: eyeline ≤10° at dialogue keys, checked from numbers | Head+eyes solve to world point |
| M13 | **Focus/rack system** | No DOF in engine | "Rack" staged as camera push + lookAt shift between subjects; acceptance is framing, not blur | — (do not build DOF for this) |
| M14 | **Lantern handle / shield dim** | Beat 20 take, beat 24 shield | Hand to frame top, carry blend; shield = hand cup + lamp intensity key down (authored in shot lighting) | Handle mesh; lamp dim channel |
| M15 | **Name-wall illegibility** | Spoiler + false "can't read it" beats 4/7 | Camera never closer than 2.2 m to wall, names out of focus of attention, glow patch is the subject | Densify texture ≥200 names, low contrast, no AUREL/AUREN |

## 5. Prop state timeline (continuity contract)

Door open → seals beat 11 → cracked beats 34–36. Panel dormant →
glow beat 8 → press beats 9/12. Platforms hidden → rise beat 13 →
crossing 14–19 → retract after beat 20. Lantern dark → kindle beat 13
→ brighten beat 20 → carried beats 24–28 → set down by case.
Archive/case concealed → reveal beat 21 (gates f ≥ 2360/2400).
Pendant in case beat 22 → sinks as case opens beat 28 → key revealed
→ taken beat 28 → held beats 29–32 → drawer lock beat 33 → gone
(pocketed in drawer action; never vanishes in hand). Scroll rolled →
unrolls beat 23 → stays. Guardian absent → appears beat 29 →
dissolves beat 32. Map in drawer → lifted beat 33 → cloak beat 35 →
unfolded + AUREL beat 36. Violet seam beat 25 → spell beat 34 →
aura flare beat 36. Any pop/teleport/swap outside these transitions
is a reject.
