# THE BOY WITHOUT MAGIC — Episode 2 Short (9:16, 60 s) — Director spec

**Seat:** Director + implementer/integrator. Written BEFORE code, per the
threejs-director skill: read `docs/style-bible.md`, `docs/assets.md`,
`docs/episode-02/shots.json` (72 shots), `COLLISION-FIX-REPORT.md`
(penetration 0 post-resolve, frame-QA 70 FAIL residual on main `f9b0ad2`,
PR #6 merged), the player source and the render/QA workflows first.
**Format:** 1080×1920, 9:16, exactly 60.000 s, 30 fps, 1800 frames,
silent (silent AAC track for player compatibility only), big burned-in
subtitles, no speaker names. Cover is 1080×1920 PNG only — there is
**no 16:9 thumbnail** (standing user ruling).

## Edit decision (no beat swaps)

The preferred arc is kept exactly — no swaps. It already has the three
things a Short needs: a question in the first 10 s ("What do you
seek?"), a rule + a cost in the middle (crossing with the fox on his
shoulder, the slipping stone), and a name + a threat at the end
(AUREL / "Find her before he does."). Swapping in e.g. B11 (door
seals) or B34 (Lucien silhouette) would cost the fox-panel symbol
(B8, the series' visual motif) or the mercy verdict (B20, the
emotional thesis). Lucien is present as violet trace (B25) — enough
for a Short; his full silhouette belongs to the full film.

12 segments × 5 s = 60 s. Hook: segment 1 fades up fast (0.5 s, not
the full film's 3 s fade — a Short cannot spend its first 3 s black)
on Kael + bandaged fox at the partly open door, crystal dark; the
voice's question lands at 6 s. Cliffhanger: map reveal, AUREL
subtitle, fade to black under "Find her before he does.", end card.

### Timing table (exact)

| Seg | Short time | Short frames (30 fps) | Source beat | Source authored frames (24 fps) | Source time |
|---|---|---|---|---|---|
| 1 | 0.000–5.000 | 1–150 | B1 Dark After Voice | F0001–F0120 | 0–5 s |
| 2 | 5.000–10.000 | 151–300 | B6 First Question | F0601–F0720 | 25–30 s |
| 3 | 10.000–15.000 | 301–450 | B8 Fox Finds Mark | F0841–F0960 | 35–40 s |
| 4 | 15.000–20.000 | 451–600 | B13 Trial Begins | F1441–F1560 | 60–65 s |
| 5 | 20.000–25.000 | 601–750 | B16 Crossing | F1801–F1920 | 75–80 s |
| 6 | 25.000–30.000 | 751–900 | B17 Slipping Stone | F1921–F2040 | 80–85 s |
| 7 | 30.000–35.000 | 901–1050 | B20 Light of Mercy | F2281–F2400 | 95–100 s |
| 8 | 35.000–40.000 | 1051–1200 | B25 Lucien's Trace | F2881–F3000 | 120–125 s |
| 9 | 40.000–45.000 | 1201–1350 | B28 Sealed Case | F3241–F3360 | 135–140 s |
| 10 | 45.000–50.000 | 1351–1500 | B29 Witness Awakens | F3361–F3480 | 140–145 s |
| 11 | 50.000–55.000 | 1501–1650 | B32 Last Message | F3721–F3840 | 155–160 s |
| 12 | 55.000–60.000 | 1651–1800 | B36 Name on Map | F4201–F4320 | 175–180 s |

End card lives **inside segment 12's 5 s** (no beat is trimmed):
map/AUREL plays 55.0–58.0, picture fades to black 58.0–58.6, end
card "Episode 2 — full film" (with series title above it) is held
58.4–60.0 over black, and the final subtitle "Find her before he
does." (58.0–59.8) stays burned in its safe zone over the fade/end
card — the cliffhanger line is the last thing read. Total is exactly
1800 frames / 60.000 s.

**Deterministic mapping (pure function):** short frame `sf` (1–1800)
→ segment `s = floor((sf-1)/150)`, index `i = (sf-1) mod 150`,
source authored frame `f = (beat-1)*120 + 1 + i*0.8`. Each segment's
150 output frames evaluate the source beat's 120 authored frames at
fractional positions, exactly like the existing `?fps=30` path
(150 genuinely evaluated states per 5 s beat, no duplicated frames).
Same short frame ⇒ same pixels (QA seek-hash proves it).

## Subtitles (retimed, exact lines)

Lines are copied character-for-character from `episode-02/subtitles.srt`
for the chosen beats; timings are the source cue offset inside its
beat, shifted to the segment. One clamp: B6's second line runs
28.2–31.5 s in the full film (into B7); in the Short it is clamped
to the segment end (8.2–10.0) because the next picture is B8. Mouth
envelopes still follow the source cue (the scene is evaluated at the
source frame), so Kael's mouth moves exactly as authored.

| # | Short time | Line |
|---|---|---|
| 1 | 6.000–8.000 | What do you seek? |
| 2 | 8.200–10.000 | I don't know. I heard someone call me. |
| 3 | 16.000–19.500 | Cross without abandoning what follows you. |
| 4 | 31.000–34.500 | You carried no power. You carried a life. |
| 5 | 36.000–38.500 | He followed us. |
| 6 | 51.000–53.500 | Not a weapon. A promise. |
| 7 | 56.000–57.800 | AUREL — THE FIRST WITNESS. |
| 8 | 58.000–59.800 | Find her before he does. |

Burned-in style: 54 px at 1080 wide (≈5% of width), weight 600,
white on a dark rounded bar, wrapped to ≤920 px (≥80 px side
margins), bar bottom at 84% of frame height — the bottom ~16% stays
clear for platform UI, and the subject is reframed above the
subtitle safe zone (bottom ~18%). No speaker names, ever. The same
8 cues ship as `subtitles-episode-02-short.srt`.

## Vertical reframing law (not a center crop)

The Short is a **9:16 render mode of the shared player**
(`?short=1`, and `episode-02/short.html` assembled from the same
`src/` parts — filename alone enables short mode, so the delivered
offline `episode-02-short.html` opens as the Short). One source tree,
no forked scene code; the full film is byte-identical in behaviour
when short mode is off.

Per segment, the authored 16:9 camera is reframed, subject-tracked:

1. **Target re-aim:** the look-at target blends from the authored
   target toward the segment's subject (Kael/fox midpoint, fox+panel,
   key, guardian, map — live resolved positions, so it tracks).
2. **Dolly:** camera offset from the (new) target is scaled per
   segment (pull back for two-shots/wides, push in for inserts) so
   the subject fills the portrait frame without leaving it.
3. **Headroom / safe zone:** target height is biased so heads sit in
   the upper-middle and feet/action stay above the subtitle zone.
4. **Lens:** vertical FOV is widened per segment (portrait aspect
   9:16 makes horizontal FOV narrow; authored 36–46° vertical would
   crop the subject out sideways). Inserts stay longer-lens than
   wides, preserving the style-bible lens language.
5. **Collision:** the reframed camera goes back through
   `collideCamera` (capsule + boom pull-in) at the source frame.
   Penetration must remain 0 on sampled short frames; actor
   collision is untouched (same source frames as the merged film).

### Per-segment shot spec

Camera numbers are the reframe parameters applied to the authored
camera (dolly = offset scale, blend = target blend to subject,
fov = vertical degrees in portrait). Acceptance is yes/no from
contact stills + QA numbers.

**S1 · B1 Dark After Voice (0–5 s).** Purpose/hook: boy + bandaged
fox, partly open door, dark crystal — "where are they?" inside 3 s.
Subject Kael/fox midpoint, blend .55, dolly 1.15, fov 62, target
height +0.15 (headroom for the arch). Fast 0.5 s fade-up (short-only
grade override). No subtitle. Accept: Kael and fox both in frame at
1 s/2.5 s/4.5 s stills? Fox bandage side visible? Door/arch reads
behind them, not cropped out? Nothing in bottom 18% but floor?

**S2 · B6 First Question (5–10 s).** Purpose: the voice asks; Kael
freezes, fox presses to his leg; he answers. Subject Kael (fox at
leg), blend .6, dolly 1.05, fov 58, camera offset rotated 160°
(round-1 fix: authored angle is back-of-head; portrait needs his
face for the question/answer). Subs 6–8, 8.2–10. Accept:
Kael's face readable at 7 s still? Fox in frame at his leg? Mouth
moves on the answer (source envelope)? Subtitle clear of his body?

**S3 · B8 Fox Finds Mark (10–15 s).** Purpose: fox sniffs the
crescent-hand panel, bandaged paw held clear; Kael kneels, gaze
panel→bandage. Subject fox+panel midpoint, blend .65, dolly 0.95,
fov 54, low target (fox eye level). No subtitle — pure motif.
Accept: fox ≥35% of frame height at peak? Panel symbol in frame?
Bandage wraps readable? Kael's kneel not cropped at the head?

**S4 · B13 Trial Begins (15–20 s).** Purpose: platforms rise over
the void, lantern kindles, the rule is spoken. Subject Kael/fox with
lane ahead, blend .55, dolly 0.92, fov 60, offset rotated -35° so the
lane reads across frame (round-1: 1.25/64 made Kael+fox tiny;
round-2: lane was hidden behind Kael). Sub 16–19.5. Accept: ≥3 platforms + void
visible? Lantern warm point in frame? Kael+fox both in frame?
Subtitle not covering the platforms' near edge action?

**S5 · B16 Crossing (20–25 s).** Purpose: measured steps slab to
slab, fox clinging to his shoulder. Subject Kael (fox on shoulder),
blend .6, dolly 1.1, fov 58, target height +0.2 (fox head headroom).
No subtitle. Accept: fox on shoulder fully in frame incl. tail?
Slabs/void below read? No pillar eclipsing Kael at mid-segment?

**S6 · B17 Slipping Stone (25–30 s).** Purpose: slab tilts, foot
slides, hand catches the edge — effort, not magic. Subject Kael,
blend .6, dolly 1.05, fov 56. No subtitle. Accept: tilt readable
(slab angle vs neighbours)? Catch hand in frame? Fox grip visible?
Kael emits no glow (lock)?

**S7 · B20 Light of Mercy (30–35 s).** Purpose: both arrived,
lantern brightens, the verdict line. Subject Kael/fox midpoint,
blend .55, dolly 1.1, fov 58. Sub 31–34.5. Accept: warm lantern
reads as the only warm source? Fox set down in frame? Kael's
reaction face readable? Fox glow ≤0.12 pulse only (lock)?

**S8 · B25 Lucien's Trace (35–40 s).** Purpose: violet shimmer
under the sealed door; "He followed us." Authored portrait
override camera (-2.55, 1.60, -13.40) -> target (-1.60, 1.15, -7.80)
doorSet-local, slow push-in: over Kael's shoulder toward the door
so the violet seam is in frame (round-1 fix: the authored 16:9
camera + target blend cropped Kael/fox at the frame edge with the
crystal dominating and no violet visible); violet is the only violet. Sub
36–38.5. Accept: violet seam/glow visible in at least the 37.5 s
still? Kael+fox in frame, fox trembling against him? No other
violet anywhere?

**S9 · B28 Sealed Case (40–45 s).** Purpose: lid lifts by itself,
pendant sinks, crescent key revealed and lifted clear — macro.
Subject key (live prop position), blend .75, dolly 0.82, fov 50
(longest lens in the Short). No subtitle. Accept: key silhouette
(crescent bow + shaft + teeth) readable at 43 s still? Key ≥25% of
frame height at lift? Hand contact on the ring, no spin/teleport?
Glass/lid not eclipsing the key?

**S10 · B29 Witness Awakens (45–50 s).** Purpose: motes coalesce
into the translucent Guardian under the raised crystal; Kael steps
back, fox behind his leg. Subject guardian/Kael midpoint, blend
.55, dolly 1.3, fov 62, target height +0.20 (round-1: less
crystal-shard dominance) (guardian head +
crystal headroom). No subtitle. Accept: guardian reads translucent
pale blue, not blown white? Crystal clear of her head? Kael+fox in
lower frame? **Cover frame is taken here (see below).**

**S11 · B32 Last Message (50–55 s).** Purpose: "Not a weapon. A
promise." She dissolves into motes; his hand lowers through where
she was. Subject guardian/Kael midpoint, blend .55, dolly 1.15,
fov 60. Sub 51–53.5. Accept: dissolve/motes readable at 54 s still?
Kael's raised hand in frame? Guardian opacity falling, not popping?

**S12 · B36 Name on Map (55–60 s).** Purpose: map unfolds, AUREL
kindles, whisper, cut to black + end card. Subject map/Kael
midpoint, blend .7, dolly 0.92, fov 56 (round-1: map/AUREL
were small). Subs 56–57.8, 58–59.8.
Fade to black 58.0–58.6, end card 58.4–60.0. Accept: map + AUREL
text legible at 57 s still (before fade)? Violet flare present but
Lucien not shown solid (lock)? End card text crisp over black at
59.5 s still, subtitle still readable below it? Final frame black
except end card + subtitle?

## Cover choice

**Segment 10 (B29), short frame 1485 (49.5 s)** — guardian near full
coalescence under the raised crystal, Kael + fox small below her.
Rationale: it is the only frame that sells all three hooks at once
(translucent pale-blue witness, crystal, boy+fox scale contrast),
it is spoiler-free (no AUREL text, no key), and portrait composition
is native to it (tall figure, headroom for the title). Title text
"THE BOY WITHOUT MAGIC / Episode 2" is burned into the top safe
zone by the capture hook; no subtitle is present in B29. Captured
in CI at 1080×1920 from the player composite (internal software
render 720×1280 upscaled — same honest limit as the film's
720p-internal path, adapted to portrait). 1080×1920 PNG only.

## Locks (unchanged from the film)

Silent; Kael NO magic/glow/aura in any frame; pale blue =
chamber/guardian/fox/map; violet = Lucien only; Elara not present;
guardian translucent projection; fox bandage on right front leg,
consistent; fox glow 0 except the single 0.12 B20 pulse; simple
subtitles, no speaker names; frames/video/cover never committed to
GitHub (CI artifacts + chat delivery only).

## QA + render contract (CI only, no local builds/renders)

- Short QA (`qa/short-qa.mjs`, own workflow job): syntax/load of
  `episode-02/short.html`, 12 segment buttons, scrub 1–1800,
  deterministic seek hash (repeat + away-and-back), subtitle cue
  exactness vs `episode-02/short-subtitles.srt` (DOM at mid-cue +
  hook table), collision metric on sampled short frames (every
  segment, ≥5 frames each: post-resolve penetration must be 0 for
  Kael/fox/Lucien/camera), contact stills per segment (3 each,
  portrait) + non-blank, cover still capture. Artifact only.
- Render (`render-video.yml` gains a short mode, or a sibling
  workflow if cleaner): 12 parallel segment jobs, each renders its
  segment via the player's frame-paced WebM (150 frames at 30 fps,
  1080×1920 composite); assemble re-times each segment to exactly
  150 frames, concatenates 1800, adds silent AAC, strict verify
  1080×1920 / 30/1 fps / 1800 frames / 60.000 s (container window
  ±0.1 s for AAC priming, as the film), captured vs held-filled
  frame count reported honestly. Artifact `ep02-short-9x16`:
  mp4 + srt + ffprobe report + cover PNG.
- Director review: contact stills downloaded from the QA artifact
  and LOOKED at; verdict APPROVED / APPROVED-WITH-NOTES / numbered
  fix list recorded below. Iterate consolidated fix rounds until
  approved-with-notes at worst. User's eyes are the final gate.

## Director review

### Round 1 — QA run 49205776540, artifact ep02-short-qa-45

Short QA 73/76: only failures were 3 cue timings off by authored
frame rounding (8.208 vs 8.200, 57.792 vs 57.800, 59.792 vs
59.800) — fixed by deriving SHORT_SUBS from raw cue seconds
(SUBS_RAW; static-QA regex updated). Collision: penetration
2.2e-16 ≈ 0 on 60 sampled short frames, min camera surface
0.350 m, max reframe correction 0.542 m. All 36 contact stills
non-blank; cover 1080×1920 captured.

Looked at the contact sheet + S01/S03/S08/S09 stills + cover.
**NOT APPROVED — fix list:**
1. S8 broken: Kael/fox cropped at right edge, crystal shards
   dominate, no violet visible. → portrait override camera
   over-shoulder toward the door seam (above).
2. S2 back-of-head for the question/answer; face must read.
   → rotate camera offset 160°.
3. S4 Kael/fox tiny at top of frame. → dolly 1.25→1.00, fov 64→60.
4. S9 key readable but small; S12 map/AUREL small.
   → dolly 0.90→0.82 / 1.05→0.92, blends up.
5. S10/cover crystal shard blown-white and dominant (guardian,
   Kael, fox composition itself works; cover title readable).
   → dolly 1.20→1.30, target height +0.35→+0.20.
6. S6 push in slightly (dolly 1.05→0.95) so the catch reads.
Good as-is: S1 hook (face, fox + bandage, door heart carving),
S3 panel symbol + fox + kneel, S5 fox on shoulder, S11 dissolve,
S12 end card + subtitle over black.

### Round 2 — QA run 49207237805, artifact ep02-short-qa-47

Short QA **76/76 PASS**, penetration 0, min camera surface
0.350 m. Looked at contact sheet + S02/S04/S08 stills + cover.
S2 face profile + fox/bandage at leg: fixed. S9 key, S12 map,
cover composition: approved. **NOT APPROVED yet — fix list:**
1. S8 door + violet seam now visible, but Kael cropped at the
   right edge (cloak only, fox hidden). Target was too far NE;
   → target (-0.20,1.00,-7.50) → (-1.60,1.15,-7.80) so Kael is
   foreground right-third, door/seam centre background.
2. S4 subject big now but the trial lane/platforms hide behind
   Kael; crystal/dais dominate. → rotate offset -35°, dolly 0.92.

### Round 3 — QA run 49208790736, artifact ep02-short-qa-48

Short QA **76/76 PASS**, penetration ~0, min camera surface
0.350 m. Looked at contact sheet + S04/S08 stills. S8 now reads:
Kael foreground right, door centre-left, violet seam glow visible,
lantern warm, subtitle clear. S4 lane slab foreground + lantern +
Kael/fox profile reads as the trial threshold. **Director verdict:
APPROVED-WITH-NOTES** for render + merge. Residual notes (honest,
user's eyes final): several segments play on Kael's back/profile
(authored staging, kept); crystal shards blow near-white in
S10/cover; fox is partly behind Kael's legs/subtitle in S8; the
full platform lane is implied rather than fully readable in S4;
software render is 720×1280 internal upscaled to 1080×1920 and
MediaRecorder may held-fill some captured frames (count reported
by the render assemble). Frame-QA residuals of the full film
(70 FAIL gait/pose polish on main) are inherited unchanged.
