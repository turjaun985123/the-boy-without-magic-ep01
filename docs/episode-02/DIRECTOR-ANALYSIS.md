# THE BOY WITHOUT MAGIC — Episode 2: Director Analysis

**Seat:** Director (analysis only, no code edited, nothing pushed)
**Build analysed:** `turjaun985123/the-boy-without-magic-ep01` @ `origin/main` `70bea0f`,
`episode-02/src/app.js` (5069 lines), against `docs/EPISODE-02.md`,
`docs/ANIMATION-ENGINE.md`, `docs/CHARACTER-DESIGN.md`, and the supplied
36-beat × 120-frame production script.
**Method:** code + script only (standing law: no local render). Every claim below is
derived from track values, set geometry, or arithmetic on them. Anything that still
needs eyes on pixels is marked **[VISUAL CHECK]**.
**Frame numbers** are authored 24 fps frames (F0001–F4320). Coordinates are
doorSet-local metres (x right, y up, z toward entrance; chamber deepens toward
−z; entrance door plane z≈−1.95, crystal/dais z=−10.2, archive z≈−11.5…−12.5).
Characters are built facing +z; `yaw:180` faces deep into the chamber, `yaw:0`
faces the entrance.

## Verdict in one paragraph

The user is right. This is not a film with polish problems; it is a film whose
staging layer was never directed. The camera is 36 formulaic locked shots joined
by 35 hard cuts (the exact thing the script and EPISODE-02.md §1/§3 forbid),
each shot drifting the same ~0.45 m with a frozen target while the subject walks
through it. Locomotion is a free-running sine disconnected from root motion, so
feet skate at 2–8× root speed and characters march in place during emotional
holds. The trial — the episode's centrepiece — happens over a solid floor (the
void is buried under it), on overlapping slabs with no gaps, with Kael's feet
embedded in the stone for two beats and the fox floating to his shoulder on an
invisible crane. The memory image (beat 9), Lucien (beats 34–36), the violet
seam reaction (beat 25) and Kael's whisper are staged **behind the camera**.
Props teleport, swap, spin in the hand, and vanish. The Guardian is a faceless
additive blob intersecting the crystal, with no mouth, no bow, no dissolve.
Almost none of this needs a better engine — it needs the existing engine
*directed*: continuous camera, planted-feet locomotion, contact targets, and
per-beat acting keys at anticipation/action/settle density instead of one key
per 60 frames. The rigs, sets, textures and locks are usable. The tracks are not.

**Locks audit (the good news):** silent, simple nameless subtitles, Kael emits
nothing (`palmGlow` forced 0, L4060), Elara never shown (`showElara=false`,
L4430), watcher never shown (L4428), violet only from Lucien/seam/spell, pale
blue for chamber/guardian/fox/map, bandage present every frame on the right
front leg (L3933–3937). Lock violations found are staging-level, listed per beat
(lantern is pale blue instead of warm; name wall legibly contains "AUREL" from
beat 4; Lucien is a solid full rig inside the chamber, not a silhouette at the
threshold; fox glow pulses read as emission in beats 5/20).

---

## Top-10 systemic problems (ranked)

### S1. Camera: 35 hard cuts + 36 identical locked drifts — BLOCKER
`camTrack` (L4284–4360) has exactly two keys per beat: beat-start and beat-end.
At every beat boundary the camera teleports (measured jumps 0.18–6.30 m,
target jumps 0.21–6.40 m; worst F1801: 6.30 m, F1321: 5.92 m, F3361: 5.86 m,
F1201: 5.17 m) and then, inside the beat, travels 0.37–0.56 m (avg 0.45 m)
along a near-identical vector every time: `py 2.05→1.92`, `pz +~0.35`,
`px ×~0.92`, **target completely frozen for 120 frames**. There is no pan,
tilt, arc, crane, track, or focus pull anywhere in the film, despite the
script/EPISODE-02.md calling for track-behind (3), crane reveal (4), tilt to
crystal (5), arc (6), circle (10), lateral track (16), glide (21). Consequences:
subjects walk out of the composed frame; reactions play off-axis; the "one
continuous film" rule is broken 35 times; every beat reads as a surveillance
still with a slow zoom. This single system is most of the "garbage" feeling.
**Fix:** one continuous camera spline across F1–4320 (Catmull-Rom `KC` already
exists, L323), motivated moves per beat (directions given per beat below),
cuts only where scripted (none until F4320 black; beat 34 may whip-pan).
Target must be a moving subject anchor, not a constant.

### S2. Locomotion: gait phase is a clock, not distance — BLOCKER
`poseBody` (L3984): `phase = f * .42 * GAIT[3]`, independent of root position.
Foot forward target (L4016–4017): `±.15 + sin(phase)·.34·walk·GAIT[0]`.
For the cautious gait the stance foot sweeps 0.42 m in a half-cycle of 9.35 f,
i.e. it moves backward relative to the root at ≈1.08 m/s average; no-slide
therefore requires root speed ≈1.08 m/s. Actual authored root speeds are
0.16–0.65 m/s for almost every move (crossing: 0.24–0.40 m/s), so feet skate
backward 3–5× faster than the body advances — moonwalking on stone. Worse,
`walk` is sticky-inherited (S3): Kael marches in place through the beat-20
emotional hold (`walk:.8` inherited F2260→2520), the fox leg-cycles while
sitting (beat 22, `walk:.5` + `sit:.4–.8`; beat 24 `walk:1` + `sit:.8`), and
several root moves happen with `walk:0` (glide: F480–545, F600–660,
F840–905, F1080–1140, F1440–1500, F2160–2210, F2520–2580, F2640–2700,
F3840–3900). Fox gait is the same defect (`phase = f*.62`, L3893) with the
injured leg swinging at 0.4 amplitude while supposedly carried (L3924).
**Fix:** distance-driven phase (phase += root arc-length / stride length),
foot-plant targets in world space during stance, `walk` derived from root
speed rather than authored, explicit start/stop steps. ANIMATION-ENGINE.md §6
already specs this; it was never implemented for Ep2.

### S3. `makeTrack` interpolation + sticky inheritance — BLOCKER
`makeTrack` (L3949–3973): (a) every segment is cubic ease-in-out, so velocity
is **zero at every key** — all motion pulses: start-stop-start every ~60 f,
including walks (root accelerates from rest mid-stride, stops dead at each
key). The `_lin` escape hatch exists but is used by **zero** keys in the film.
(b) Partial poses inherit forever: channels set once leak across the whole
film — `tear:.5` from F1 (Kael visibly tearing for 3 minutes), `sad:.7–1.0`
never below .45, `walk` leaks (S2), `contact:.5` leaks through the crossing,
arm poses from beat 5 persist into beat 6. (c) Non-numeric channels (`gait`)
take the destination value for the *entire* segment (L3966), so gait changes
instantly at segment start. (d) Yaw interpolates linearly through the long
way when keys cross 0/360 and through bodies on turns (beat 27: 150°→6°).
**Fix:** spline tracks with per-segment modes (spline/hold/cut), channel
ownership/reset at beats, angle unwrap. ANIMATION-ENGINE.md §4 specs it.

### S4. Acting density: ~2 keys per beat, dead holds everywhere — BLOCKER
Kael has 77 keys / 4320 f, fox 53. Typical beat = one 60 f move + one 60 f
single-channel drift (e.g. beat 32: only `headX` and `tear` change; beat 10
second half: only `headY`). Between keys, the only life is breath sine,
cloak sine, saccade noise and the 89-frame blink metronome (`blinkEvery`,
L145; identical rhythm all film). No anticipation, no settle overshoot, no
weight shift, no blink-on-thought, no gaze leads. Holds read as frozen
mannequins with a breathing chest scale. **Fix:** minimum 5–7 keys per beat
per actor (anticipation / action / settle / reaction / hold-with-life),
authored per beat below; blink and saccade driven by acting beats, not clocks.

### S5. The trial has no void, no gaps, no contact — BLOCKER
Chamber floor is a solid 17×17 m plane at y=.01, z −1.9…−18.9 (L3334). The
void plane sits at y=−.55 (L3506) **under** it — invisible. Platforms
(L3508–3515): 6 slabs, depth 1.05 m, spaced 0.72 m in z → they overlap;
there are no gaps to cross. Kael's root y stays 0 through beats 14–15 while
platform tops are at y≈.29, so his feet/legs are embedded ~0.2–0.29 m inside
the slab; y jumps to .28 only at F1860 (beat 16), i.e. he rises out of the
stone mid-crossing. Platform sink is a Gaussian on a timer
(`1620 + i*95`, L3681) unrelated to where Kael stands — most slabs sink
before he arrives or while he kneels. Tilt (beat 17) rotates slab 3 by
.17 rad but Kael's root/feet do not follow it. The "ledge that breaks behind
them" (beat 18) is beside the lane (x=−1.15) and falls on a timer while Kael
detours *toward* it. **Fix:** cut a real void into the floor (or raise the
trial lane), space slabs with true gaps, drive sink/tilt from Kael's actual
foot placement, root y = slab top at all times.

### S6. Key story images staged behind / outside the camera — BLOCKER
Measured angle of Kael off camera axis at beat mid: beat 25 = **123°**
(Kael and his whisper are behind camera; camera stares at the door seam),
beat 34 = 64° (Lucien, spell and door behind camera; camera looks at Kael
kneeling), beat 26 = 39°, beat 35 = 20° with Lucien behind camera. Beat 9's
memory plane (x=6.25, L3501) is ~90° off-axis — the episode's first
revelation is literally not in the film. Beat 5's crystal, beat 13's lantern,
beat 21's archive reveal and beat 29's Guardian are at frame edge or
8.5 m away (beat 29 camera distance to Kael) because targets are frozen
constants chosen near Kael's *start* position. **Fix:** per-beat composition
with both subject and story object in frame (given below); two-shots for
25/34/35/36 keeping door axis and Kael in one frame.

### S7. No contact system: hands, paws, props float near targets — MAJOR
Arm targets are `(fwd, down)` guesses in body space (`poseBody` L3997–4014);
nothing solves to a world point. Measured misses: panel press hand stops
~0.5 m short of the panel face (beats 8/9/12); key/lantern/map are positioned
at fixed offsets from Kael's root (`kp.x+.3, 1.06, kp.z+.34`, L3715;
lantern L3702; map L3739) regardless of yaw or hand pose, and the key spins
(`rotation.y = f*.01`) in his grip; fox-on-shoulder is a world-space track
that ignores Kael's bob/lean/kneel, so the fox hovers/slides relative to the
cloak. `contact` channel only firms finger curl (L4010) — it constrains
nothing. **Fix:** world-space two-bone IK to named anchors (panel face, case
key, drawer map, lantern handle, fox chest), props parented to hand anchor
while held. ANIMATION-ENGINE.md §8 specs it.

### S8. Prop state machine is frame-condition spaghetti — MAJOR
`updateEp2` (L3667–3760) toggles props by raw frame comparisons, producing
pops: pendant→key swap at F3241 *before* the case opens (F3260–3315), visible
through glass; key vanishes F3900 with no pocketing; lantern teleports to
Kael at F2761 and back to the far ledge at F3361; map visible in the drawer
from F3880 before the drawer opens (F3880–3945), floats at y=.3, vanishes
F4140 mid-walk ("into cloak" with no hand action), reappears F4235 and
"unfolds" by uniform scale; pendant spins continuously (`rotation.y=f*.012`,
L3710) from F1; archive/scroll/case/portrait all exist and are visible from
F1, so beats 21–23 reveal nothing. **Fix:** prop state per beat with
approach/hold/release staging; conceal archive contents until the wall turns
(occlusion or visibility gated to beat 21 with the wall actually covering them).

### S9. Faces: metronome blink, random saccades, one mouth shape — MAJOR
`mouthFor` (L133–144): same sine syllable train + fixed pause dip at 34% of
every line, for every speaker; `round` is never keyed in Ep2 tracks so
visemes never round; jaw = mouth×.8. Guardian lines (cues 12/14/15) have
`who:""` and the Guardian has no face at all — she "speaks" as a glowing
ball head. Lucien's line (cue 16) mouths behind camera. Saccades
(L195–201) are seeded noise every 17 f, unrelated to eyeline targets, fighting
the authored `pupil` channel. Eyelines are authored as yaw+headY guesses and
are measurably wrong at the important moments (beat 28 "checks the fox":
~123° off; beat 30 Guardian two-shot: ~35° off; beat 27 turn-to-fox: ~57°
off). **Fix:** gaze targets in world space (head+eyes solve to a point),
blink on thought/action, per-line mouth envelopes with rounding for
"Who"/"Only"/"You don't".

### S10. Lighting is camera-mounted; colour story is flat — MAJOR
`faceKey` is repositioned every frame relative to the camera (L4501–4503)
and `charFill` sits between camera and target: faces are always front-lit
from lens direction, shadow direction changes at every cut, and the chamber
never actually darkens a face. Crystal light swings 2.5→64.5 intensity
(L4491) with an 8.5 m additive glow sprite — beats 5/29 will blow out
**[VISUAL CHECK]**. Lantern is pale blue (L3518–3521), violating the warm
practical lock and removing the only warm/cold contrast in the trial/archive
act. Fog density .02 + heavy constant vignette (`deep=.95`, L4643) crush the
already dark set; name wall/panel/archive readability depends on glow
sprites, not motivated light. **Fix:** fixed motivated sources (crystal,
lantern warm, door spill, violet seam), face fill only as weak bounce,
exposure per act.

**Also systemic (minor):** contact pools (`contactPool`, L2091) are unrotated
dark blobs + sheen always extending +z, floating at root y on platforms;
cloak/hair secondary is free-running sine (`waveCloth` amp by `walk`), not
driven by body motion, so cloth waves during dead holds and doesn't lag on
stops; dust drift is uniform, no spiral in beat 5, no burst at boot beat 3
(`BURSTS` are Ep1 events); grade fade-in is 72 f of black over a composition
that isn't Ep1's ending; final fade F4314–4319 dims 55% then pops to black
at F4320 instead of a clean cut.

---

## Per-beat director notes

Format: **Staging / Camera / Intention** (what it should be, per script +
EPISODE-02.md) → **Broken** (code evidence) → **Severity** → **Fix**
(anticipation/action/settle in authored frames). "Cut" = camera teleport at
beat boundary (S1) and is not repeated in every beat's Broken list after
beat 2; assume it everywhere until S1 is fixed.

### Beat 1 — THE DARK AFTER THE VOICE (F0001–0120)
**Staging/Camera/Intention:** Fade up from Ep1's final black to the *exact*
Ep1 end composition: partly open door, Kael at threshold not yet inside, fox
beside him, crystal dark. Held stillness; dread. Locked camera, fade only.
**Broken:** Kael starts at z=−3.05, already 1.1 m *inside* the chamber (door
plane z≈−1.95); camera is inside at z=−5.6 looking back, so the composition
cannot match Ep1's exterior threshold shot. Door is 87° open
(`stoneDoor.rotation.y=1.52`, L4475), not "partly open". Not still: headY
sweeps 18°→−24° over the beat, `tear:.5`, `sad:.7` from F1. Fox `lie:.3`
half-collapsed, trembling. Fade is 72 f black overlay (L4640) over this
wrong composition. **Severity: blocker** (continuity contract broken in
frame 1). **Fix:** place Kael z≈−1.6 (outside/at threshold), fox at his
heel, door ~35° open; camera locked on Ep1 framing. F1–36 fade up; F36–96
true hold (breath only, one blink ~F70, fox ear flick F84); F96–120 Kael's
head begins to lift toward the voice's source (anticipation for beat 2).
Remove tear; sad .35.

### Beat 2 — NO ONE THERE (F0121–0240)
**Staging/Camera/Intention:** Kael scans the dark, "Who said that?" (cue 1,
F145–192). No answer. Fox ears turn to a distant passage. Slow push past
Kael into the depth he's scanning.
**Broken:** Camera cut is small (0.18 m) but still a cut; then frozen target
— no push into depth. Head scan is yaw 132→165 (F120–180) plus headY
−24→+30→−38: a ~100°+ combined sweep, owl-like, and it happens *through*
the line instead of before/after it. `mouth0:.1` at F180 adds to the cue
envelope. Fox ear turn exists (headY 52 at F200) but fox is half-lying and
camera target never includes the passage. **Severity: major.**
**Fix:** F121–144 hold on echo (head still, eyes move); F145–192 line to
camera-left dark, head turn *on* "Who", settle; F193–240 silence, fox ears
snap F205, Kael follows fox's eyeline F215–240. Camera: continuous push
0.8 m past Kael's shoulder toward pillars, target drifting to passage.

### Beat 3 — ONE STEP INSIDE (F0241–0360)
**Staging/Camera/Intention:** First step across threshold, arm low protecting
fox, boot disturbs ancient dust. Track behind him through doorway.
**Broken:** He's already inside (beat 1), so this is a 1.11 m shuffle deeper
(F240–300, 0.44 m/s) with gait demanding 1.08 m/s → feet skate ~2.5×.
`walk` ramps 0→1 across the whole move, so legs cycle before/after root
motion (ease pulse, S3). No dust burst at boot (no Ep2 burst events).
Protective arm: `lF:.34,lD:.3` is a forward reach, not a low shield over the
fox, and fox walks at x=+.55, not under the arm. Camera cut 3.93 m to
z=−1.2 (outside, behind door facade?) then frozen — no track through
doorway; facade/door likely occlude **[VISUAL CHECK]**. **Severity: blocker.**
**Fix:** F241–264 anticipation: weight shift, look down at threshold, arm
lowers over fox; F265–300 single deliberate step across (planted foot, dust
burst at plant ~F282), fox slips in beside boot; F301–360 second step,
settle, look up into chamber. Camera tracks behind at shoulder height
through the doorway, no cut.

### Beat 4 — THE CHAMBER OF NAMES (F0361–0480)
**Staging/Camera/Intention:** Reveal: walls of thousands of carved names, a
few glow then fade. Kael small against them, studies without touching.
Crane/pan reveal, settle on Kael.
**Broken:** One name wall only (x=6.4 plane, L3447), texture is 40 legible
names repeated — including **"AUREL"**, readable from this beat, spoiling
beat 36 and violating "unreadable" staging. Kael walks 1.9 m (F360–430)
*arriving* at the wall as the beat's action, then headY −18 drift; glow
peaks F455 after he's stopped looking up (`headX` −.12→.04). Camera cut
4.12 m, frozen target (2.0,1.5,−5.4): wall is at frame edge/behind camera
axis; no crane, no scale reveal. Fox walk/sit overlap (`walk:.85,sit:.09`
mid-beat). **Severity: blocker** (spoiler + no reveal).
**Fix:** F361–420 camera cranes/pans from Kael to wall expanse (names
illegible: smaller, denser, no AUREL in texture); F400–455 three names
glow/fade staggered; Kael takes two slow steps *toward* wall F420–468,
stops short, hand half-raises and withdraws F455–480 (doesn't touch).
Settle F468–480.

### Beat 5 — THE CRYSTAL STIRS (F0481–0600)
**Staging/Camera/Intention:** Weak crystal pulse, dust spirals up, Kael
shields eyes, fox crouches. No light from Kael. Tilt up to crystal, back
down to reaction.
**Broken:** Crystal (0,3.05,−10.2) is ~5 m behind/above the frozen camera
target (1.2,1.9,−6.2) — pulse happens off-frame; only light spill reads.
Pulse peaks F555 (L4482) but shield pose key is F545 and Kael has glided
0.51 m with `walk:0` to get there (F480–545). `eyesShut:.5` + hand up reads
as flinch, held ~55 f. Fox `glow:.25` — fox emits light here, muddying
"no light from Kael" by putting glow on the pair. Dust: uniform drift +
opacity, no spiral. Crystal light 2.5→~52 intensity is not "weak".
**Severity: major.** **Fix:** F481–510 stillness, dust begins rising;
F511–555 pulse builds, camera tilts up to crystal (in frame), Kael's hand
rises F530–548 *as* light hits, fox crouches F525–545; F556–600 pulse dies,
hand lowers slowly, eyes reopen F575–600, camera tilts back to reaction.
Fox glow 0. Pulse intensity ≤15.

### Beat 6 — THE FIRST QUESTION (F0601–0720)
**Staging/Camera/Intention:** "What do you seek?" (cue 2, F625–672) /
"I don't know. I heard someone call me." (cue 3, F677–756, crosses into
beat 7). Slow arc; eyeline searching dark, no reverse on speaker.
**Broken:** No arc (cut + drift). Kael glides 0.39 m `walk:0` (F600–660)
during the voice's line, then is static; headX −.14 (looking up) held, then
sad .6 — no search, no reaction beat between question and answer. Eyeline
yaw 172 vs crystal direction ~195°: 23° off the only plausible source.
Mouth envelope runs F677–756 while he starts walking at F720 (beat 7) with
head down — line finishes into the floor. **Severity: major.**
**Fix:** F601–624 silence/arc begins; F625–672 voice: Kael freezes, head
turns toward crystal F635–655, fox presses to leg; F673–700 held breath
(anticipation), F701–756 answer delivered standing still, gaze dropping on
"call me"; walk to name wall starts only after F756 (retime beat 7 entry).
Camera arcs 25° around him across the beat.

### Beat 7 — THE NAME THAT FADES (F0721–0840)
**Staging/Camera/Intention:** One worn name brightens; Kael approaches; glow
dies before he can read it. Name stays unreadable. Push with approach.
**Broken:** Glow is a 2.6×1.6 m sprite at fixed wall point (L3449), not one
name; peak F790 coincides with Kael's arrival key, dead by F835 — but the
texture names are legible the whole time (beat 4), so "can't read it" is
false. Approach 1.32 m at 0.45 m/s with skating gait; hand reaches
(`rF:.34`) toward a wall still ~3.9 m away (Kael x=2.45, wall x=6.4) —
reaching at nothing. Camera cut 2.05 m, frozen target; no push.
**Severity: major.** **Fix:** F721–756 finish cue 3 standing; F745 name
begins to glow (single carved name, emissive patch, text blurred/illegible);
F757–810 approach with planted steps, hand rising; F811–835 glow dies as
hand nears; F836–840 hand stops, drops — disappointment settle. Camera
pushes with him, focus on carving then rack to face.

### Beat 8 — THE FOX FINDS A MARK (F0841–0960)
**Staging/Camera/Intention:** Fox paws low panel (crescent over open hand);
Kael notices same symbol on bandage clasp. Low track to fox/panel; insert
match panel→clasp.
**Broken:** Fox never paws: `poseFox` has no paw-raise channel; injured leg
is permanently carried (L3924–3927) and healthy front leg only walk-swings.
Fox arrives F800, lies/sits by panel. There is **no clasp geometry** on the
bandage (wraps + knot only, L3860–3871), so the symbol match cannot be
shown. Kael kneels F840–905 gliding 0.56 m `walk:0`, hand stops ~0.5 m
short of panel face (x≈2.75 vs face x≈3.26). Panel is 1.24 m tall slab at
y=.62 — not "low" for a 0.5 m fox; symbol centre ~0.75 m, fox nose ~0.4 m.
Camera target (2.6,1.0,−6.6) from (4.0,2.05,−4.6): panel at frame edge,
bandage (4 cm wraps) unreadable at 3 m. **Severity: blocker** (story beat
unreadable). **Fix:** F841–880 fox limps to panel, sniffs symbol; F881–905
healthy paw lifts, pats panel twice (new paw-raise channel, bandaged paw
stays favoured); F906–935 Kael kneels beside, gaze panel→fox; F936–960
insert: camera pushes to bandage clasp (add clasp mesh with symbol), Kael's
thumb brushes it. Panel lowered: symbol centre y≈0.45.

### Beat 9 — A MEMORY IN STONE (F0961–1080)
**Staging/Camera/Intention:** Touch triggers faceless memory: cloaked
guardian carrying child through ash. Kael withdraws hand. Push into image
as it fragments, pull back on withdrawal.
**Broken:** Memory plane at x=6.25 (L3501) is behind the camera
(cam x=4.6 looking toward x=2.8) — **not in the film**. Kael's hand never
touches panel (beat 8), yet memory opacity runs F975–1085 on a timer.
Kael looks down (`headX:.3`) throughout; no look-up, no withdrawal action
(`rF` .44→.14 over F1010–1060 is a slow drift, `contact` .8→0). Memory
texture is a static additive billboard; ash doesn't fall, fragmentation is
baked holes. **Severity: blocker.** **Fix:** Restage: memory appears on the
name wall/panel surface in front of Kael, camera over his shoulder.
F961–990 hand presses panel (contact), symbol flares; F991–1040 memory
forms, ash falling (animated points), Kael's head lifts F1000–1020;
F1041–1065 image fragments; F1066–1080 hand snatches back, memory dies,
Kael stares at his palm. Camera push F991–1040, pull F1066–1080.

### Beat 10 — THE CHAMBER'S WARNING (F1081–1200)
**Staging/Camera/Intention:** "Memory is not truth. A name is not a
destiny." (cue 4, F1105–1188). Slowly circle Kael and fox (script).
**Broken:** No circle — cut + drift. Kael rises from kneel while gliding
0.54 m (F1080–1140, `walk:0`), i.e. levitates sideways into standing.
Second half is one `headY` drift to 26°; fox sits at panel 0.9 m away,
not in the two-shot composition (camera target between them, both off-axis).
No reaction timing against the two clauses of the line. **Severity: major.**
**Fix:** F1081–1104 Kael still kneeling, breathing hard; F1105–1145 first
clause: he looks at panel/memory wall; F1146–1155 pause, rises (planted,
hand on knee); F1156–1188 second clause: turns to fox, fox looks back;
F1189–1200 settle, door sound anticipation (head turns toward entrance
F1195). Camera circles 40° at constant radius.

### Beat 11 — A DOOR CLOSES (F1201–1320)
**Staging/Camera/Intention:** Door begins closing; Kael hurries to it, stone
too fast; fox darts ahead; Kael stops safely. Sealed in. Track with Kael,
door fills frame.
**Broken:** Door rotation 1.52→.55 by F1285, →0 at F1320 (L4475): 87%
closed before Kael arrives. Kael runs 3.47 m in 60 f (1.39 m/s, nervous
gait wants 2.26 m/s — still skating, now in fast-forward) starting F1200
with no reaction/anticipation, arriving z=−2.65, still 0.7 m from door
plane; he never reaches or touches it, stops with `lean:−.04` (leaning
back) at F1310. Fox "darts ahead" on identical timing (both keyed F1260),
arriving beside him, `lie:.4` mid-run inherited. Camera cut 5.17 m to
outside the door (pz=+0.6) looking in — door closes *toward* camera,
Kael small behind it; no track. **Severity: blocker.**
**Fix:** F1201–1224 stone groan: Kael/fox heads snap to door; F1225–1290
sprint (planted stride, fox genuinely ahead by F1250, skids to stop);
door closes F1230–1310 accelerating; F1291–1310 Kael reaches, hand slaps
stone as it seals F1305, dust burst; F1311–1320 forehead/hand against door,
settle. Camera tracks beside Kael, ends with door filling frame, Kael
silhouetted against seam light dying.

### Beat 12 — THE HIDDEN EXIT (F1321–1440)
**Staging/Camera/Intention:** Fox returns to panel, paws it; Kael notices
floor seam to side arch, presses panel.
**Broken:** Return trip is 4.34 m in 60 f (1.74 m/s) — faster than the
desperate sprint of beat 11, played as a casual walk (`gait:cautious`
demanding 1.08 m/s, root at 1.74: feet now slide *forward*). No floor seam
geometry exists; no side arch; Kael never looks at floor (`headX:.3` only
at press). Press hand again ~0.5 m short. Fox pawing still not animated.
Camera cut 5.92 m back to panel framing. **Severity: major.**
**Fix:** F1321–1360 Kael pushes off door, follows fox (fox leads, limping
fast); F1361–1395 fox paws panel, panel glow answers; F1396–1415 Kael
notices seam (camera tilts down, seam light travels toward arch — add seam
geometry); F1416–1440 kneel + press with contact, deep rumble anticipation
(dust sifts). Travel time is the beat: use all 120 f, don't teleport-speed.

### Beat 13 — THE TRIAL BEGINS (F1441–1560)
**Staging/Camera/Intention:** Floor separates into platforms over shallow
void; lantern light across gap; "Cross without abandoning what follows
you." (cue 5, F1465–1548). Wide reveal, push toward far light.
**Broken:** Floor never separates (S5: solid floor, buried void); slabs
rise through the floor plane. Lantern is pale blue, not warm (S10), and
already existed. Kael glides 1.61 m `walk:0` (F1440–1500) turning yaw
94→205 while kneeling→standing — a spinning levitation during the reveal.
Fox walks to x=+.25 then sits mid-lane. Camera cut, frozen target
(.2,1.2,−7.6): lantern at z=−11.25 is distant edge; platforms lane x=−2.2
is left of frame. **Severity: blocker.** **Fix:** F1441–1470 press payoff:
floor cracks along seam, slabs separate/rise staggered, void revealed
(real hole), dust falls into dark; F1471–1500 lantern kindles warm across
gap; F1501–1548 voice line over wide two-shot Kael+fox looking across;
F1549–1560 Kael looks down at fox (understands "what follows you").
Camera: wide reveal crane up, then slow push toward lantern, Kael/fox
foreground silhouettes.

### Beat 14 — THE FIRST PLATFORM (F1561–1680)
**Staging/Camera/Intention:** Tests nearest platform with one boot, shifts
weight; stone sinks slightly, steadies. Fox waits. Low angle on contact.
**Broken:** No test: Kael walks 2.93 m (F1560–1620) straight onto slab 0
centre and stops, both feet cycling. Root y=0 vs slab top .29: feet
embedded in stone (S5). Slab 0 sink peaks exactly at arrival F1620 then
recovers under him while he stands (F1620–1680), so the stone rises
through his boots. Fox sits at (−1.55,−7.0) on solid floor beside the
lane — "waits" on ground that shouldn't exist. Camera at (−0.4,2.05,−4.6)
target (−2.1,1.0,−7.4): not low, boot contact small in frame.
**Severity: blocker.** **Fix:** F1561–1590 Kael at edge, fox sits behind;
F1591–1620 one boot reaches, toe-taps slab (contact), slab dips 3 cm;
F1621–1655 weight shift onto it, arms balance, slab sinks 6 cm and steadies
(sink driven by his weight, holds while he stands); F1656–1680 second foot
joins, settle, looks back at fox. Camera low at slab height, tilt up to face.

### Beat 15 — A SAFE WAY FOR TWO (F1681–1800)
**Staging/Camera/Intention:** Kneels, offers forearm; fox steps onto sleeve
and shoulder, settles against cloak; rises slowly. Bandaged paw favoured.
Slow arc at platform level.
**Broken:** Fox floats: (−1.55,0,−7.0)→(−2.05,.55,−7.2) F1680–1740 with
`walk:.6` legs cycling in air →(−2.38,1.32,−7.25) F1800. No paw ever
contacts sleeve/shoulder; it's a crane shot without the crane. Kael kneels
with root y=0 (embedded in slab, knee below slab top). Fox ends 0.18 m
left of Kael's root axis at y=1.32, `lie:.45` — draped beside his neck,
not on shoulder **[VISUAL CHECK exact intersection]**. No arc.
**Severity: blocker.** **Fix:** F1681–1710 Kael kneels on slab (root y =
slab top), forearm offered horizontal; F1711–1755 fox steps: healthy paw
on forearm (contact), bandaged paw held clear, hind paws push off slab;
F1756–1785 climbs to shoulder, tail wraps, settles against cloak, Kael's
hand steadies it; F1786–1800 Kael rises slowly with weight (knees, lean,
breath). Fox parented to shoulder anchor from F1756. Camera arcs 30° low.

### Beat 16 — THE CROSSING (F1801–1920)
**Staging/Camera/Intention:** Platform to platform, measured steps, each
stone responds. Fox clings to shoulder. Lateral track, void below in frame.
**Broken:** Root moves 1.6 m in 120 f (0.32 m/s) with gait demanding
1.08 m/s: feet skate backward ~3.4×; steps don't land on slab centres
(slabs overlap anyway, S5); root y .28→.30 floats above/below slab tops as
they sink on timers. Fox is a world-tracked prop at fixed offset, not
attached: Kael's bob (±.028 m) and lean don't transfer, so fox slides
against cloak every step. Camera cut 6.30 m (largest in film) to x=−5.2,
then drift; target frozen at z=−8.6 while Kael crosses z −7.15→−8.75 —
he walks through and out of the composed centre. Void not visible (floor).
**Severity: blocker.** **Fix:** F1801–1920 four planted steps slab-to-slab
(step, settle, slab dips under weight, next), fox attached to shoulder with
lag/bob transfer and grip paws; camera tracks laterally at slab height+1 m
keeping void below and lantern ahead in frame; root y = slab top each step.

### Beat 17 — THE SLIPPING STONE (F1921–2040)
**Staging/Camera/Intention:** Platform tilts; Kael slips, catches carved
edge; fox slides, grips cloak; steadies by effort, not magic. Push in.
**Broken:** Slab 3 tilts .17 rad F1955–1990 (L3683) but Kael's root y/yaw/
feet ignore it — he kneels (`knees:.45`) in place while stone rotates
through his boots. "Catch" is `rF:.46` reach into air; no carved edge
geometry exists on slabs. Fox drops y 1.62→1.35 on its own track while
Kael's root drops .24 m from knees — roughly matched by luck, but fox x/z
don't slide and paws don't grip (lie pose unchanged). `mouth0:.2` gasp is
static. Recovery F1980–2040 is lean/knees easing back — no effort beats
(no strain tremble, no second slip). Camera cut + drift, no push-in.
**Severity: blocker.** **Fix:** F1921–1950 step onto slab 3, it holds;
F1951–1970 slab tilts, Kael's foot slides (planted foot moves *with* slab),
body pitches, fox slides 8 cm and claws cloak; F1971–1995 hand catches
carved edge (add edge geometry + IK contact), hang moment, breath held;
F1996–2040 haul upright by arm+leg effort, slab settles at slight tilt,
fox re-grips. Camera pushes in F1951–1995, holds.

### Beat 18 — THE CHOICE TO TURN BACK (F2041–2160)
**Staging/Camera/Intention:** Far light brightens; ledge breaks behind;
Kael chooses safer route at cost of time. Pan broken ledge → chosen route.
**Broken:** Ledge (x=−1.15,z=−9.55) is beside the lane, never behind them,
and was raised at F1500 as scenery; it falls F2075–2135 on a timer. Kael
detours *toward* the falling ledge (x −2.2→−1.75). Lantern doesn't brighten
(lamp track flat .6 until beat 20). "Choice" acting: `headY:34` at F2160
only; no look-back at break, no look at routes, no hesitation. Fox x/z
track drifts independently. Camera cut, frozen target; ledge at frame edge.
**Severity: major.** **Fix:** F2041–2070 Kael advances, light brightens;
F2071–2100 crack + ledge behind breaks, falls into void, Kael/fox heads
snap back; F2101–2130 Kael weighs two routes (gaze left slab vs right
slab, weight shift false start); F2131–2160 commits to safer longer route,
first step. Camera pans ledge→Kael→chosen route.

### Beat 19 — THE LAST GAP (F2161–2280)
**Staging/Camera/Intention:** Places fox on stable ledge, crosses first,
turns, helps it across. Neither abandoned. Two-shot across gap, focus rack.
**Broken:** Fox placed F2160–2210 by world-track float to y=.32 while Kael
kneels gliding `walk:0`; then fox **walks itself across** F2210–2310
(`walk:.7`, y=.3) — the trial's point (he carries/helps it) is contradicted:
the injured fox crosses alone while Kael kneels reaching at air
(`rF/lF .42/.4`, yaw 8). Kael's own crossing F2210–2260 is a 0.7 m glide
with walk ramping. Yaw flip 205→8 during F2260–2310 spin. Camera frozen
target; no rack (no focus system at all in engine). **Severity: blocker.**
**Fix:** F2161–2200 Kael sets fox on ledge (hands under chest, contact,
fox reluctant paw); F2201–2245 Kael crosses gap alone, lands, turns;
F2246–2280 kneels, reaches both hands back, fox steps into hands
(bandaged paw clear), he lifts it across toward camera-side ledge —
complete the help inside the beat or carry the lift into beat 20 opening.
Camera two-shot across gap, rack Kael→fox on reach.

### Beat 20 — THE LIGHT OF MERCY (F2281–2400)
**Staging/Camera/Intention:** Lantern brightens when both arrive; "You
carried no power. You carried a life." (cue 6, F2305–2388). Kael unsure if
praise or test. Slow push, hold uncertainty.
**Broken:** Kael marches in place `walk:.8` the entire beat (sticky leak,
S2/S3) while supposedly standing in lantern light receiving the line.
Arrival is a yaw spin 8→160 (F2310–2340) + glide; lantern brightens
F2280–2345 before fox is down. Fox `glow:.35` pulses — reads as fox magic
reward. Kael never takes the lantern (script/EPISODE-02: carries it from
here); it teleports to him at beat 24 instead. Acting: headX −.06→.14,
sad .55 — no uncertainty beats. **Severity: major.** **Fix:** F2281–2310
fox set down, Kael stands, lantern brightens warm; F2311–2388 line: Kael
looks at fox, then toward voice, brow shifts praise→doubt, hand rests on
fox; F2389–2400 he lifts lantern by handle (contact, light moves with hand
from here). Fox glow 0. Camera slow push to two-shot.

### Beat 21 — THE ARCHIVE OPENS (F2401–2520)
**Staging/Camera/Intention:** Circular wall turns revealing archive: scroll
tubes, maps, damaged portrait. Glide into room behind Kael.
**Broken:** Archive contents visible since F1 (S8); wall rotation
116°→69° (L3704) swings a flat decorated panel, revealing nothing that
wasn't already readable; case/scroll/pendant pre-exist in the open. Kael
walks `walk:.8→1` sticky from beat 20, fox `walk:.5` while sitting.
Camera cut 4.48 m to (−1.2,−8.8) — not behind Kael, no glide; archive at
x=−5.6 is frame-left edge. **Severity: major.** **Fix:** Archive concealed
behind wall until F2420; F2401–2430 Kael+fox approach, rumble; F2431–2500
wall rotates, contents revealed progressively, dust falls, lantern light
rakes shelves; F2501–2520 Kael steps in, fox follows. Camera glides behind
Kael through the opening.

### Beat 22 — A FAMILIAR PENDANT (F2521–2640)
**Staging/Camera/Intention:** Pendant in glass case; symbol matches clasp;
strange sadness, no recognition. Push to case, insert match pendant→clasp.
**Broken:** Pendant has been spinning in the case since F1 (S8). Kael glides
0.57 m `walk:0` to case, yaw 262 vs case direction ~292°: eyeline 30° off
the pendant. No clasp to match (beat 8). Fox leg-cycles sitting
(`walk:.5,sit:.4`). `eyesShut:.35` + headX .26 at F2640 is the whole
"sadness" performance; tear .4 sticky. Camera frozen target on Kael, case
contents (13 cm ring) unreadable at 2.6 m through .22-opacity glass
**[VISUAL CHECK]**. **Severity: major.** **Fix:** F2521–2560 Kael notices
case, approaches; F2561–2600 leans in, pendant still (hanging, slight sway
only), symbol readable; F2601–2630 gaze drops to fox clasp (insert match),
hand hovers at glass, doesn't touch; F2631–2640 sadness settle, withdraw.
Camera push to case, rack pendant→clasp.

### Beat 23 — THE RECORD (F2641–2760)
**Staging/Camera/Intention:** Scroll unrolls by itself: "When the nameless
child returns…" (cue 7 text, F2665–2748). Kael reads twice. Push to text,
pull to Kael, eyes tracking twice.
**Broken:** Scroll scales x .06→1 from centre (L3706) — grows both ways
like a banner, no rolls, no curl, floating at (−3.95,1.35,−12.55) with no
support. Kael glides 0.62 m `walk:0`, reaches `contact:.4` at air; head
static `headX:.3,gaze:4` F2700–2760 — no reading eye movement (saccade
noise only), reads once at most. Scroll rotation.z wobbles `sin(f*.2)*.02`
forever. Text legibility at camera distance **[VISUAL CHECK]**; subtitle
duplicates it anyway. **Severity: major.** **Fix:** F2641–2670 scroll
stirs on shelf/desk, rolls open from one roll with curl; F2671–2710 Kael
leans in, eyes track line 1→2 (gaze target moves across text); F2711–2748
reads again slower, lips still, brow knits on "nameless child";
F2749–2760 straightens, looks toward crystal. Camera push to text, pull
to face.

### Beat 24 — FOOTSTEPS OUTSIDE (F2761–2880)
**Staging/Camera/Intention:** Footsteps near entrance; Kael shields lantern,
moves behind pillar with fox.
**Broken:** Lantern teleports from far ledge to Kael's side at F2761 (S8)
and is pale blue; shielding doesn't dim it (lamp .9 flat, no hand over it —
`rF:.34` reach). Kael ends at (−2.85,−10.75); nearest pillar (−3.6,−10.2)
does not cover him from entrance axis or camera — he stands in open floor.
Fox `walk:1` + `sit:.8` simultaneously. No footsteps staging (silent film:
needs visual cue — dust sift, fox ears, Kael freeze) — Kael just walks
F2760–2820 then stands. Camera cut, target on Kael. **Severity: major.**
**Fix:** F2761–2790 freeze: fox ears toward door, dust sifts from arch,
Kael's head turns; F2791–2840 he cups lantern (light dims to ember, warm),
backs behind pillar with fox at heel; F2841–2880 both peer around pillar
edge toward entrance. Camera tracks with him, pillar foreground frame.

### Beat 25 — LUCIEN'S TRACE (F2881–3000)
**Staging/Camera/Intention:** Violet shimmer under door seam; Kael whispers
"He followed us." (cue 8, F2905–2964). Push past pillar to seam, focus
seam→Kael.
**Broken:** Kael is **123° off camera axis** (S6) — whisper delivered
off-screen; camera stares down the chamber at the seam from 7 m, shimmer
sprite (2.6×.5 m glow at z=−1.8) reads as a violet blob, not light under a
door **[VISUAL CHECK]**. Kael acting: yaw 28→12, headY −12 — he doesn't
look at the seam (direction from Kael to door ≈ yaw 20–30°, headY −12
turns away). Violet light intensity 7 at z=−1.2 spills into chamber centre.
**Severity: blocker.** **Fix:** Two-shot composition: Kael+fox behind
pillar foreground right, door seam background left in same frame.
F2881–2920 shimmer kindles under seam, Kael sees it, freezes; F2921–2964
whisper to fox, hand on fox; F2965–3000 shimmer pulses once, fox trembles.
Camera slow push past pillar keeping both in frame.

### Beat 26 — THE VOICE KNOWS LUCIEN (F3001–3120)
**Staging/Camera/Intention:** "The royal mage seeks what was buried."
(cue 9, F3025–3084) / "What was buried?" (cue 10, F3089–3132). Crystal
flickers once. Arc seam→Kael/crystal.
**Broken:** Kael 39° off-axis at beat mid; camera target (−0.6,1.9,−8.8)
is empty air between Kael and crystal. Kael turns yaw 12→150 (F3000–3060)
— a 138° spin in 60 f with feet planted (no step turn) — then static.
Crystal flicker F3060–3140 (L4482) peaks F3100, after Kael's question
starts; nobody looks at crystal. Cue 10 ends F3132, inside beat 27, while
Kael begins his Elara turn — mouth/acting collision. **Severity: major.**
**Fix:** F3001–3024 Kael still watching seam; F3025–3084 voice: he turns
(step-turn) toward crystal; F3085–3100 crystal flickers once, his gaze
snaps to it; F3101–3132 question to crystal, hold. Camera arcs from seam
composition to Kael/crystal two-shot. (Cue 10 spill into beat 27 is in the
SRT; stage the freeze after it ends.)

### Beat 27 — ELARA'S DISTANT VOICE (F3121–3240)
**Staging/Camera/Intention:** Faint "Lucien..." (cue 11, F3145–3192) beyond
stone. Kael freezes, hurt, turns away, focuses on fox. Elara not shown.
Hold freeze, slow push as he turns to fox. No cutaway.
**Broken:** Elara correctly absent. But Kael's turn is yaw 150→6 (F3120–3180,
144° planted spin) then 6→120 (F3180–3240) — he spins like a top, ending
yaw 120 while fox is at direction ~63° from him: he turns *past* the fox.
`eyesShut:.25, tear:.8` is the hurt performance; no freeze (motion is
continuous through the cue). Fox static lie/sit, no reaction to Kael.
Camera cut 3.39 m. **Severity: major.** **Fix:** F3121–3144 stillness;
F3145–3192 voice: Kael freezes mid-breath (all channels hold, blink
suppressed), eyes close F3170; F3193–3220 exhale, shoulders drop, turns
away from door with two small steps; F3221–3240 kneels to fox, hand on
fox, forehead near fox. Camera holds, then slow push.

### Beat 28 — THE SEALED CASE (F3241–3360)
**Staging/Camera/Intention:** Case opens slightly (chamber effect); crescent
key inside; Kael pauses, checks fox, takes it. Push to case, insert hand.
**Broken:** Pendant→key swap at F3241 before lid opens F3260–3315 (S8) —
visible through glass. Kael walks to case F3240–3300 arriving as lid
finishes; "checks the fox" headY 26 at F3340 is ~123° off the fox's actual
direction (S9). Take: key jumps to hand-offset at F3390 (beat 29) — during
beat 28 he never touches it; `contact:.8` curls fingers in air. Key then
spins in hand (L3716). **Severity: blocker.** **Fix:** Case contains
pendant above, key below from beat 22 (staged reveal, EPISODE-02 §7);
F3241–3280 lid lifts by itself, Kael watches, doesn't reach; F3281–3310
pause, genuine look to fox (gaze target), fox looks back; F3311–3360 hand
enters case, fingers close on key (IK + parent to hand), lifts it out.
Camera push to case, insert on hand/key.

### Beat 29 — THE WITNESS AWAKENS (F3361–3480)
**Staging/Camera/Intention:** Crystal lights from within; translucent
Guardian appears beneath it. Tilt crystal→projection, wide enough to read
translucency.
**Broken:** Kael **glides 4.04 m in 36 f (2.69 m/s)** F3444–3480 from case
to (−1.1,−8.7) — the fastest move in the film, during the awakening, walk
ramping 0→.8. Fox similarly walks F3360–3480. Camera cut 5.86 m; Kael
8.5 m from camera at beat mid, tiny. Guardian (0,.55,−10.2) head top
y≈2.99 intersects crystal lower tip (y≈1.67–4.43 span, L3359–3363): she
materialises *inside* the crystal geometry. Opacity fades in F3380–3480
with sin flicker; no formation (motes coalescing), no light change on Kael
except crystalLight blast to ~64. Lantern teleports back to far ledge at
F3361. **Severity: blocker.** **Fix:** Kael already positioned from beat 28
(case near dais or walk completed F3361–3420 at planted pace, stopping as
light builds); F3421–3480 crystal lights, motes coalesce into Guardian
*below* crystal tip (lower crystal or shorten it; Guardian head ≤ y2.2),
Kael steps back one pace, fox behind his leg. Camera tilts crystal→Guardian,
Kael foreground.

### Beat 30 — THE GUARDIAN'S QUESTION (F3481–3600)
**Staging/Camera/Intention:** "Do you know the name you carry?" (cue 12,
F3505–3564) / "Only Kael." (cue 13, F3569–3600). She lowers her head,
recognising something painful. Two-shot, slow push, bow ends beat.
**Broken:** Guardian has no face/mouth (ball head + larger hair ball,
L3608–3609) and cue 12 has `who:""` — she speaks with no mouth, no head
movement (only sin bob/rotation ±.06 rad, L3729–3730). **The bow does not
exist.** Kael yaw 178 vs Guardian direction ~143°: eyeline 35° off her.
Kael acting: headX −.04→.08 drift; "Only Kael" delivered looking past her.
Fox sit/lie overlap static. **Severity: blocker.** **Fix:** Give Guardian
a face plate (translucent, pale blue) with mouth/brow channels; F3481–3504
she regards him; F3505–3564 question, slight head tilt; F3565–3600 Kael
answers to her eyes (gaze target), she bows head F3575–3600 and holds.
Camera two-shot push.

### Beat 31 — A WARNING ABOUT THE CROWN (F3601–3720)
**Staging/Camera/Intention:** "The crown will come for the door. Do not let
the mage open it." (cue 14, F3625–3720). Kael asks what lies behind it
(unsubtitled); projection flickers. Push on Guardian, reaction on Kael.
**Broken:** Same faceless Guardian; flicker is constant sin, not an event.
Kael's unsubtitled question has no mouth/acting keys (headX .18, sad .7,
headY −16 drift) — he just stands. 120 f of near-dead hold for both actors
(S4). Violet threat off-screen is correct, but nothing in frame changes
except glow opacity. **Severity: major.** **Fix:** F3601–3624 Guardian
raises head from bow; F3625–3680 warning, she gestures toward door (arm
channel — currently arms are static lathe limbs); F3681–3720 Kael steps
half-pace forward, asks (mouth envelope, no subtitle), projection flickers
hard once F3700, she looks toward door. Camera push Guardian→Kael reaction.

### Beat 32 — THE LAST MESSAGE (F3721–3840)
**Staging/Camera/Intention:** "Not a weapon. A promise." (cue 15,
F3745–3804). Projection dissolves into blue motes; crystal dims. Hold wide.
**Broken:** Dissolve is opacity fade F3720–3840 (wit .58→0) — she becomes
transparent uniformly, edges don't dissolve; motes fade in F3740–3820 at
fixed position with generic dust drift, not from her silhouette. Crystal
dims pulse .9→.22 by F3840 but crystalLight stays ~16 — chamber stays lit.
Kael: headX .26, tear .4 — no reach toward her, no reaction to "promise".
Camera cut + drift, not wide (dist ~3.8 m). **Severity: major.**
**Fix:** F3721–3744 she straightens; F3745–3804 line, Kael's hand half-
rises toward her F3780; F3805–3840 dissolve from edges/hem upward into
motes that drift toward crystal, crystal dims to near-dark, Kael's hand
lowers through where she was. Camera pulls wide.

### Beat 33 — THE KEY TURNS (F3841–3960)
**Staging/Camera/Intention:** Key warms in palm (warmth, no Kael-glow);
hidden floor drawer opens: folded map (bridge, castle, northern forest).
Insert key, tilt to drawer, push to markings.
**Broken:** Key vanishes at F3900 (S8) — the warming beat has no key.
Drawer rises through solid floor at (−1.2,−9.35) while Kael kneels at
(−1.2,−9.15) gliding there `walk:0` F3840–3900; map visible from F3880
before drawer opens, floating y=.3, already unfolded-looking (scale .45
uniform). Kael's hands reach down `contact:.6` to nothing; he never picks
up the map (it jumps to hand-offset at F4020, beat 34). No warmth cue
(allowed: key emissive slight, his fingers flex). **Severity: blocker.**
**Fix:** F3841–3880 insert: key in palm, faint warm emissive *on key*,
fingers flex, Kael looks from key to floor as seam glows; F3881–3930
drawer slides open (horizontal, from dais base — not through floor), map
folded inside; F3931–3960 Kael lifts map out (contact, parent to hand),
markings catch light. Camera insert→tilt→push.

### Beat 34 — THE PURSUER ENTERS (F3961–4080)
**Staging/Camera/Intention:** Violet spell strikes outer door; dust falls;
"Kael. Step away from the archive." (cue 16, F3985–4068); Lucien's
silhouette at entrance. Motivated pan to door, silhouette in violet rim.
**Broken:** Lucien pops in at F3961 (`showLucien = f>=3961`, L4431) as a
full solid rig at z=−1.55, **inside** the chamber in front of the sealed
door, aura+palm glow — not a silhouette at the threshold. Camera looks
away (Kael 64° off-axis; door/Lucien behind camera, S6): spell strike,
dust, silhouette all off-screen. Door then opens .3 rad (17°) F3960–4080 —
the sealed door casually opens. Kael rises from kneel turning yaw 178→14
planted spin. Lucien mouths cue 16 unseen. **Severity: blocker.**
**Fix:** Camera whip-pans (motivated) Kael→door on spell strike F3961–3980;
Lucien as rim-lit silhouette *behind* door seam/grille or in doorway
opening he forces a crack — never full solid inside; F3985–4068 line from
beyond stone, violet light through seam; Kael reaction insert F4030–4080
(rises, map clutched). Door stays sealed; spell cracks it, doesn't open it.

### Beat 35 — NO MORE RUNNING (F4081–4200)
**Staging/Camera/Intention:** Map inside cloak; Kael stands between
entrance and fox: "You don't get to decide what happens here." (cue 17,
F4105–4188). Track into blocking position; fox behind him, entrance beyond.
**Broken:** Map vanishes F4140 mid-walk (S8) — no cloak action; Kael's hand
never goes to cloak. He walks F4080–4140 then stands `walk` ramping down;
fox walks beside/ahead (x=−.1,z=−8.35 vs Kael −.45,−7.9: fox is behind-left,
partially exposed). Lucien/entrance behind camera (S6): the blocking
geometry (Kael between threat and fox) cannot be read. Line delivered to
camera-ish (yaw 4, camera at z=−5.6 looking −z: Kael faces camera, not
Lucien). **Severity: blocker.** **Fix:** Composition: door/Lucien
background, Kael mid, fox behind him foreground-side — all in frame.
F4081–4110 Kael puts map inside cloak (hand to chest, map parented→hidden
on contact), steps into blocking line; F4111–4188 line to Lucien (eyeline
to door), fox presses behind his leg; F4189–4200 hold, violet light grows.
Camera tracks laterally into the three-layer composition.

### Beat 36 — THE NAME ON THE MAP (F4201–4320)
**Staging/Camera/Intention:** Map unfolds; "AUREL — THE FIRST WITNESS"
(cue 18 text, F4225–4267); Lucien's aura flares; whisper "Find her before
he does." (cue 19, F4281–4315). Push to name, pull to Kael/fox vs flare,
cut to black.
**Broken:** Map reappears in hand F4235 (from cloak, no draw action) and
"unfolds" by scaling .55→1.15 (S8); AUREL text fades in F4245–4290 as a
child plane — but Kael faces camera holding map at chest offset, map
rotation (−.55,.15) tilts it away; readability **[VISUAL CHECK]**. Aura
flare (Lucien aura 1.7–1.85) happens behind camera. Kael head-down at map
through whisper; no look up toward Lucien/fox; fox lie static. Grade dims
55% F4314–4319 then black pop F4320 — neither hold nor clean cut.
**Severity: blocker.** **Fix:** F4201–4235 Kael draws map from cloak as
violet flare builds behind him (in frame), unfolds it properly (two-panel
fold), name kindles pale blue F4245–4270; F4271–4315 whisper: Kael looks
up from name to Lucien, then down to fox, decision in face; F4316–4319
hold full frame; F4320 cut to black, no pre-fade. Camera push to name,
pull to final three-layer composition.

---

## Fix priority order for animation seats

Do these in order; each unblocks the next. Do not start per-beat polish
until P0–P2 land, or the polish will be re-authored.

**P0 — Engine/director foundations (one seat, blocks everything)**
1. Continuous camera spline + moving target anchors; delete 35 cuts (S1).
   Recompose beats 9, 25, 34, 35, 36 so story object + subject share frame (S6).
2. Distance-driven locomotion with planted stance feet; `walk` derived from
   root speed; step-turns (S2). Fox gait likewise, injured leg carried.
3. Track system: spline segments, hold/cut modes, channel reset/ownership,
   yaw unwrap; kill sticky leaks (`tear`, `walk`, `contact`) (S3).
4. World-space IK contact anchors + prop parenting (hand/panel/case/drawer/
   lantern/fox-shoulder) (S7); prop state staging, no frame-condition pops (S8).

**P1 — Set/staging corrections (parallel with P0 after camera)**
5. Trial: real void in floor, slab gaps, sink/tilt driven by foot weight,
   root y = slab top, carved edge on slab 3, ledge behind lane (S5).
6. Guardian: face plate + mouth/brow/arm channels, position clear of crystal,
   edge dissolve to motes (beats 29–32). Lucien silhouette treatment at
   threshold (34–36). Memory image restaged in front of Kael (9).
7. Name wall texture: illegible names, remove AUREL; single-name glow (4, 7).
   Bandage clasp mesh with symbol (8, 22). Floor seam + side arch (12).
   Lantern warm + handle + shielding dim (13, 20, 24).

**P2 — Per-beat acting re-author (the bulk; 5–7 keys/actor/beat)**
8. Beats 1–13: threshold continuity, scan, step-in, reveal, pulse, question,
   name, panel/clasp, memory, warning circle, door sprint, hidden exit, trial reveal.
9. Beats 14–20: boot test, fox climb (contact), crossing steps, slip/catch,
   choice, last gap help-across, mercy hold + lantern take.
10. Beats 21–28: archive reveal, pendant/clasp, scroll read-twice, pillar hide,
    seam two-shot, voice/crystal, Elara freeze/turn, case/key take.
11. Beats 29–36: awakening (kill 2.69 m/s glide), Guardian dialogue + bow,
    warning gesture, dissolve, key/drawer/map, spell/silhouette, blocking
    line, map name + flare + clean black cut.
12. Face pass: gaze targets, blink-on-thought, per-line mouth envelopes with
    rounding, Guardian mouth (S9). Lighting pass: motivated sources only,
    camera-key removed, crystal/lantern/violet levels (S10).

**P3 — Polish (only after P0–P2 verified on contact frames)**
13. Secondary motion driven by body history (cloak/hair/tail lag + settle),
    dust events (boot, door seal, slab crack, spell), contact pools aligned
    to yaw/surface, grade/vignette rebalance.

**Verification gate for every wave:** contact frames at each beat's action
peak (not beat mid), foot-slide measurement (stance foot world velocity ≈ 0),
camera continuity check (no inter-frame jump > spline bound except F4320),
eyeline angle to target < 10° at dialogue keys, prop contact distance < 2 cm
at contact keys. CI proves determinism/timeline; the user's eyes remain the
final gate — but with P0–P2 done, there will finally be a directed film for
those eyes to judge.

**Honest limit:** procedural rigs will not reach studio feature acting; the
target is readable, weight-true, continuity-true motion inside this engine.
Every fix above is achievable with the existing rigs/sets plus the P0 track/
locomotion/contact work — none requires new characters, new story, or
breaking any lock (silent, simple subtitles, Kael no magic, pale blue
chamber/guardian/fox, violet Lucien only, Elara voice only, Guardian
translucent, bandage consistent).
