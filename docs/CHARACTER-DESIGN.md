# THE BOY WITHOUT MAGIC — Ep01 Character Design System

**Seat B deliverable · branch `master-upgrade` · design spec only (no code changed by this document)**

Sources read: `index.html` character builders (`makeFace`/`makeHead`/`makeHand`/`makeArm`/`makeLeg`,
the Kael/Elara/Lucien/fox/watcher builders, `poseKael`/`poseElara`/`poseLucien`, `poseFox`,
`faceOf`, the keyframed tracks), `README.md`, `script/episode-01-production-script.txt`
(36 beats × 120 frames, F0001–F4320, 24 fps, 180 s), `subtitles.srt` (11 lines).

This document is the buildable lock for Wave 2. Where a number already exists in
`index.html` and is correct, it is adopted verbatim so Wave 2 is a refactor, not a
re-design. Where current code contradicts an identity lock, this document says so
and §10 prioritises the fix. **Identity locks outrank this document's taste, and
outrank current code.**

---

## 0. Identity locks (never change)

| Character | Age | Hair | Eyes | Costume lock | Temperament | Magic lock |
|---|---|---|---|---|---|---|
| **KAEL** | 19 | messy black | blue-grey | worn dark-brown tunic, charcoal trousers, leather boots, old brown shoulder cloak; slim | kind / loyal / vulnerable → determined | **NO visible magic ever** — no aura, no sparks, no glowing eyes, no palm glow, in any beat including the failed spell (Beat 17) and the door/chamber (Beats 30–36) |
| **ELARA** | 18 | long silver | violet | elegant white-blue dress, silver waist ornament, blue gem necklace | ambitious / conflicted | none of her own in Ep01; her gem is jewellery glint only (§8.3) |
| **LUCIEN** | 24 | long white | golden | black royal mage coat, purple gem chest ornament | controlled / proud | violet aura, his alone |
| **MOON-FOX** | — | silver-grey fur, soaked | pale-blue | injured front paw; bandage consistent after treatment (Beat 18, F2041+) | frightened → trusting | faint pale-blue light is the fox's own (Beat 20) |
| **HOODED WATCHER** | — | — | — | hooded silhouette only | still, watching | identity/face concealed all episode; same for the chamber shadow (Beat 35) |

Beat numbering used throughout: Beat *n* = frames `(n-1)*120+1 … n*120`
(Beat 1 F0001–F0120 … Beat 18 F2041–F2160 … Beat 36 F4201–F4320).

---

## 1. Global proportion & rig system

### 1.1 Units and axes

- 1 scene unit ≈ 1 m. Ground plane `y = 0`. Characters built facing **+Z**
  (fox included); `root.rotation.y` is screen yaw. Character's own left is +X
  when facing +Z — "fox's right front paw" below means the paw at local `x > 0`
  (`legFR` in code), regardless of screen side in a given shot.
- Every pose is a pure function of frame number. Design parameters below must
  therefore be constants or keyframed tracks — never accumulated state.

### 1.2 Canonical heights (measured from current rig, now locked)

Height = ground to top of skull (hair excluded), neutral standing pose, boots on.

| Character | Height (units) | Root scale in code | Head height | Heads-tall | Eye line (approx.) | Relationship read |
|---|---:|---:|---:|---:|---:|---|
| Lucien | **2.01** | 1.045 | 0.29 | 6.9 | 1.86 | towers: +0.13 over Kael, +0.15 over Elara; looks *down* at both |
| Kael | **1.88** | 1.000 | 0.28 | 6.6 | 1.73 | reference height |
| Elara | **1.86** | 0.975 | 0.28 | 6.6 | 1.71 | deliberately near Kael's eye level (−0.02): she meets him as an equal and chooses to leave; do **not** shrink her into a diminutive read |
| Moon-fox | **0.52** head top standing; **0.71** ear tip; shoulder 0.46 | 1.000 | 0.20 (skull) | — | 0.45 | head reaches Kael's knee; nose-to-hip 0.87 long, tail adds ≈0.60 |
| Watcher | **2.07** hood top, **2.23** hood peak | 1.02 | concealed | — | concealed | taller than Lucien — wrongness is the point; never stand him beside a human for scale comparison in Ep01 |

Tolerance: ±0.02 units on any model-sheet capture (§6). Hair adds: Kael spikes to
≈1.94, Elara crown ≈1.90, Lucien crown ≈2.05. Lucien's collar tips reach ≈1.95
(below his chin line from front, above his shoulders — see §4.3).

**Wave-2 rule:** replace the scattered `root.scale.setScalar(...)` magic numbers
with named constants (`HEIGHT = { kael: 1.88, elara: 1.86, lucien: 2.01, … }`)
and derive root scale from measured rig height, so a future proportion tweak
cannot silently change who towers over whom.

### 1.3 Shared human rig landmarks (local, pre-root-scale)

All three humans share one rig; identity comes from proportions layered on it,
not from separate skeletons. Landmarks (current code values, locked):

| Landmark | y | Notes |
|---|---:|---|
| Ankle | 0.07 | hip 0.955 − thigh 0.45 − shin 0.435 |
| Knee | 0.505 | |
| Hip joint | 0.955 | hip half-width: Kael 0.098 / Elara 0.082 / Lucien 0.100 |
| Torso pivot | Kael 0.96 / Elara 0.98 / Lucien 0.99 | waist/belt sits just above pivot |
| Shoulder joint | torso + 0.495 | shoulder half-width: Kael 0.208 / Elara 0.178 / Lucien 0.218 |
| Elbow | shoulder − 0.285 | upper arm 0.285, forearm 0.265 |
| Wrist | shoulder − 0.550 | hand ≈0.19 long (palm 0.12 + fingers 0.064–0.084) |
| Head group origin | torso + 0.565 (Lucien +0.585) | neck lathe 0.175 tall inside head group |
| Skull centre | head + 0.19 | skull r = 0.122, scaled (0.95, 1.05, 0.98), then head-group scale Kael 1.11 / Elara 1.13 / Lucien 1.09 |
| Chin | skull centre − ≈0.15 | jaw taper factor: Kael 0.46 / Elara 0.56 / Lucien 0.48 (`shapeHead`) |

Build differences that must survive any refactor:

- **Kael slim:** chest lathe max r 0.212 scaled (1.04, 1, 0.73); arm radii
  0.067/0.048/0.047/0.032; thigh 0.089 → ankle 0.038. Narrower than Lucien at
  every station, wider than Elara at shoulder/hip.
- **Elara narrow:** chest max r 0.168 scaled (1.02, 1, 0.75), waist r 0.119;
  arm radii 0.050/0.037/0.034/0.024, `slim` hands (×0.85 width, ×1.08 finger
  length); the skirt, not the body, provides her wide silhouette.
- **Lucien imposing:** chest max r 0.220 scaled (1.05, 1, 0.74), waist r 0.164;
  arm radii 0.065/0.047/0.046/0.031 with pauldron lames on top; mantle +
  high collar widen the shoulder line to ≈0.56 total, the widest human read.

### 1.4 Face system (shared plate, per-character config)

Faces are a painted canvas plate (384-space, rendered at 512) on a spherical
segment over the skull, redrawn from acting parameters each frame. This is the
right architecture for this film — acting must read at wide-shot distance — and
Wave 2 keeps it. Canonical face geometry in plate pixels (origin top-left,
centre x = 192); 384 px ≈ 0.26 units of head width, so 1 px ≈ 0.00068 units:

| Feature | Position / size (plate px) | Rule |
|---|---|---|
| Eye centres | (116, 225) and (268, 225); spacing 152 | eyes sit just below head middle; spacing = 0.40 × plate width |
| Eye white | W 97–101, H 85–97 (per character, §2–4) | anime-large on purpose; never below W 95 or the wide shot loses the acting |
| Iris | r 33–34 (Ø 66–68), ellipse ×1.24 tall | pupil Ø ≈ 0.36 × iris; 34 painted fibres; 4 highlights (big moon, spark, wet glint, rim dot) |
| Brow line | inner y ≈178, mid y ≈156, outer y ≈168 (neutral) | brow length ≈86 px; thickness 10.5–12 px |
| Nose | bridge x≈198–206, tip y≈298, base y≈301–309 | small; profile silhouette comes from the 3D bridge/tip balls, not the plate |
| Mouth | centre (192, 332); closed width 62 × `mouthS`; open height ≤ 28 | corners move ±6 px with `sad` |
| Chin / jaw | plate feather fades by y≈384 | pointed chin from `shapeHead` taper, not painted |

Acting parameters the plate already accepts (`face.draw(p)`):
`open` (lid openness 0.03–1.15), `pupilX` (−7…7), `gazeY` (−4 up … +5 down),
`browLift` (inner brow up = grief/pleading), `browKnit` (inner brow down+in =
anger/concentration), `mouth` (0–1 open), `round` (0–1 lip rounding),
`sad` (−1 smile … +1 downturn), `tear`, `cheekDrop`, `chinDrop`, `pain`
(wet lower-lid line). §7 builds all 13 expressions from these plus three
**new parameters Wave 2 must add**: `jaw` (jaw drop independent of lip open),
`smileAsym` (−1…1, one corner higher — Elara's cold smile, Lucien's
satisfaction), and `browAngle` is *derived* (see §7.1), not stored.

Skin shading model (locked): 3D skin `MeshStandardMaterial` roughness 0.52,
emissive = own skin colour at 0.15 so necks/hands hold colour under blue storm
light, plus fresnel rim (`rimify`, power 3.8, strength 0.18). Face plate is
untoned (`toneMapped: false`) with its own painted moon key, cool shadow side,
blush, cheek rain-sheen, and a per-character point-light face fill
(intensity 0.34, distance 1.35). Memory beats (9–10) warm the *light*, never
the skin albedo — same skin hex in memory and present (§8.2).

### 1.5 Material conventions

- `std(color, rough, extra)` = `MeshStandardMaterial`, metalness 0 unless stated.
- `cmat(...)` = `std` + fresnel rim. Rim colour is *light*, not identity:
  moon-blue `0x5f83c4` (Kael), violet-tinged `0x8a7fe0` (Elara, she stands in
  Lucien's light), violet `0x7c5fe0` (Lucien). Rim strength 0.15–0.22 cloth,
  0.36–0.52 hair. **Rim on Kael must stay moon-blue and ≤0.20** — a violet or
  saturated rim on Kael reads as magic (§8.3).
- Cloth textures are canvas-painted (fold shading, seams, stitching, rain-dark
  gradient at hem). Wet look = darker hem gradient + roughness 0.58–0.90;
  no character is ever dry in present-day beats, including under the bridge.
- Metals: silver roughness 0.20, metalness 0.92–0.94; brass (Kael buckles)
  `0xb08d4f`, roughness 0.30, metalness 0.85. Gems: roughness 0.10–0.12,
  metalness 0.25–0.30, emissive as specified per character — emissive is a
  *glint budget*, capped in §8.3.


---

## 2. KAEL (19) — the boy without magic

**Silhouette read (wide shot):** spiky dark head, hunched shoulder cloak forming
a single hunched triangle over a slim body, torn cloak hem, no light source on
him. If you black out the frame he is the only figure whose outline is
*asymmetric and broken* (cloak + spikes) against Elara's bell and Lucien's
column. Posture arc: lean 0.10–0.16 / shoulders dropped in Beats 1–8 → folded
to the ground Beat 8 → upright lean ≤0.05, shoulders level from Beat 23 on.
That posture change, not any effect, is his power-up.

### 2.1 Face

| Parameter | Value |
|---|---|
| Skin | base `#e8b48c`; plate hi `rgb(242,196,158)`, mid `rgb(230,172,132)`, shade `rgb(190,130,100)`; blush `rgba(186,110,92,.34)` — warmest, most weather-beaten skin of the three |
| Jaw taper | 0.46 (softest male jaw; still pointed chin) |
| Eyes | eyeW 99, eyeH 88, irisR 33; iris `#32608f`, dark `#122238`, light `#9fc4e4` (blue-**grey**: desaturated, never saturated royal blue, never glowing) |
| Lash | `#0c0a16`, width 12.5, wing 2 (minimal wing — no elegance) |
| Brows | `#14121e`, width 12 (thickest brows; they carry his grief) |
| Lips | `#6e3630`, soft `rgba(176,102,92,.72)`, `mouthS` 1.0 |
| Distinguishing | tear track on his left cheek (plate x≈124) from Beat 1's end; rain cheek-drop right side; **no scar, no mark, no glowing anything** — his face must stay ordinary |

### 2.2 Hair — messy black, soaked clumps

- Construction: hair cap (sphere r 0.1335, tilt −0.56) + 9 fringe clumps swept
  down-forward then up (tips clear of brow line by ≥0.03 units at rest) +
  3 rings of sculpted clumps (≈25, swept up/back, none with z > 0.22 over the
  face) + 7 crown spikes + sideburn/nape locks. Clump = `lockGeo` tapered
  elliptical rings, width 0.054–0.092, length 0.086–0.124.
- Strand texture: 230 painted strokes, dark `#090d18`, mid `#202a44`,
  light `#54688f`, base `#161d2e`, shine band `rgba(155,185,235,.52)`;
  roughness 0.38, rim `0x7d9ce0` strength 0.52.
- **Lock:** hair reads *black* first, blue sheen second. Wave 2 cap: rim
  strength ≤0.40 and shine alpha ≤0.40 so he never reads navy-haired next to
  Lucien's white (see §10, G-06).
- Motion: whole-hair sway `rotation.z = sin(f·0.31)·0.018` only; clumps are
  rigid. Wet hair does not bounce — keep amplitude this small.

### 2.3 Costume, layer by layer (inside → out)

| Layer | Geometry | Colour (hex) | Material |
|---|---|---|---|
| Undershirt V | painted in tunic texture | `#241a14` | — |
| Tunic body | lathe chest r 0.159–0.212, scale (1.04,1,0.73), skirt to y≈0.83 | base `#4e3624`, gradient `#634631`→`#3a2817`, sleeves `#4c3524` | roughness 0.86–0.88, rim moon-blue 0.15 |
| Tunic detail (painted) | princess seams, laced placket (7 eyelet pairs, brass `#c8a468`, lace `#d9b47c`), diagonal strap `#46301c` with brass buckle `#b08d4f`, 3 mended patches `rgba(108,80,50,.85)`, hem slits | as listed | texture 512² |
| Belt | lathe r≈0.18 at torso y 0.01–0.10 + hanging end | leather dark `#2e2013`, strap leather `#45301d` | roughness 0.55–0.60 |
| Bracers | lathe on both forearms, 3 straps + brass buckles | `#45301d` / `#2e2013` | roughness 0.55 |
| Trousers | thigh/shin limbs, hip lathe r 0.152–0.184 | charcoal `#30343f` (texture base) | roughness 0.90 |
| Boots | shaft lathe to mid-shin, folded cuff, 2 straps + buckles, heel 0.04 | leather `#45301d`, trim `#2e2013` | roughness 0.55 |
| Shoulder cloak | cloth sheet 0.70 × 1.00 (22×24 seg) at torso y 0.57 + capelet lathe r 0.088–0.252 + collar torus | base `#40301f`, gradient `#4d3a26`→`#2a1d11` | roughness 0.82, DoubleSide, alphaTest 0.45 (torn hem + moth holes cut in alpha), 2 patches |
| **Cloak strip (Beat 18+)** | a strip is torn from the cloak's inside to bandage the fox | cloak browns above | **continuity:** from F2041 the cloak gains a visible missing strip / fresh tear on its inner lower edge, and the bandage is this cloth (§5.3, §8.1). Currently neither happens — §10 G-02 |

No jewellery, no ornament, no weapon, no bag. The diagonal strap and bracers
are the only "designed" elements and both are worn leather, not insignia.

---

## 3. ELARA (18) — silver, white-blue, choosing power

**Silhouette read (wide shot):** pale bell — long silver fall behind the
shoulders merging into a folded white-blue skirt with train, narrow waist
pinched by the silver ornament. She is the brightest value mass in every
present-day frame she occupies (Beats 1–6, memory 9–10). If her dress value
drops to Kael's tunic value, the breakup staging collapses.

### 3.1 Face

| Parameter | Value |
|---|---|
| Skin | base `#f4cba8`; plate hi `rgb(250,218,190)`, mid `rgb(243,197,162)`, shade `rgb(208,156,126)`; blush `rgba(216,130,142,.42)` — palest, coolest skin |
| Jaw taper | 0.56 (narrowest jaw, smallest chin) |
| Eyes | eyeW 101, eyeH 97 (largest eyes), irisR 34; iris `#7a38d8`, dark `#280a54`, light `#dcbcff` (violet — distinct from Lucien's aura violet by being *in* the eye, smaller, and pinker in highlight) |
| Lash | `#140c20`, width 14, wing 9, separate lower lashes (only character with them) |
| Brows | `#2c3248`, width 10.5 (fine, arched; silver hair, dark brow — keep the contrast or her expression vanishes) |
| Lips | `#96384a`, soft `rgba(212,120,136,.78)`, `mouthS` 0.9 (smallest mouth) |

### 3.2 Hair — long silver fall

- Construction: cap (tilt −0.57) + painted fall sheet 0.37 × 0.90 behind the
  shoulders (alphaTest 0.14 strand ends) + 11 back locks length 0.92 width
  0.082 in two layers + 6 face-framing locks kept behind the cheek line
  (no strand ever veils an eye, even mid-sway) + 8 centre-part fringe clumps
  swept up/out, forehead and brows fully clear. Hair hem reaches ≈waist
  (y≈1.02 world) — **longer than Lucien's fall relative to body**; that length
  difference is one of only three things separating their silhouettes from
  behind (others: skirt vs coat tails, §8.4).
- Strand texture: dark `#242b42`, mid `#4e5772`, light `#aeb8d0`,
  base `#545c76`, shine `rgba(232,238,254,.50)`; roughness 0.34, rim
  `0x8a7ad8` 0.40.
- **Lock / known tension:** base `#545c76` is blue-grey, deliberately kept a
  tone away from the pale dress so hair and dress don't melt together. It must
  still read *silver*, i.e. lighter than Kael's hair by ≥3 value steps and
  lighter than Lucien's shadow side, with the shine band doing the silver work.
  Wave 2: raise light strand to `#c3cbdd` and base to `#626b84` if model-sheet
  captures (§6) show her reading grey-blue rather than silver (§10 G-06).
- Ornaments in hair: silver pin + blue gem drop above each ear, silver circlet
  with blue brow gem. These are **secondary** — subordinate in size/glow to the
  necklace; if a capture shows the brow gem reading as a "third eye" or magic
  mark, remove the brow gem first (§10 G-09).

### 3.3 Costume, layer by layer

| Layer | Geometry | Colour (hex) | Material |
|---|---|---|---|
| Dress bodice | lathe r 0.119–0.168, scale (1.02,1,0.75), bust sculpt | base `#c9d6ee`, gradient `#d7e1f4`→`#7f95bd` | roughness 0.58, rim `0x8a7fe0` 0.17 |
| Bodice detail (painted) | silver vine embroidery `#eef3fd` with blue gems `#5f8fe0`, sheer neckline `rgba(190,205,238,.45)` scalloped silver edge, princess seams | as listed | texture 512² |
| Sleeves | upper-arm limb + flared cuff lathe over elbow, silver cuff trim, silver arm band + bracelet; forearm bare skin | sleeve tex base `#c2d0ea` | roughness 0.60, DoubleSide |
| Silver waist ornament | lathe band r≈0.127 at torso y 0.02–0.09 + centre blue gem (octahedron 0.034, scale 0.8/1.3/0.55) + 2 silver swirls + 10 hanging beads (silver / `#4f8fe8`) | silver `#d3def2`, gem `#3f7fe0` emissive `#174a9e` ×1.2 | silver metalness 0.92 rough 0.20; gem rough 0.12 |
| Skirt | folded lathe (15 folds), waist r 0.13 → hem r≈0.49, hem y≈0.03, small train | base `#bdcde8`, gradient `#c9d6ee`→`#677da8`, moon-and-wave hem embroidery | roughness 0.58, DoubleSide |
| Sheer overskirt + 2 front panels | cloth sheets 0.52×0.98 / 0.34×0.90 | `#8fa4cc` | **opacity 0.22**, roughness 0.42, depthWrite false, rim 0.32 |
| Blue gem necklace | silver chain torus r 0.072 + setting torus r 0.028 + gem octahedron 0.026 at torso (0, 0.48, 0.126) + glow sprite | gem `#3f7fe0`, emissive `#174a9e` ×1.3 (×(1.1+1.6·gem) animated), glow `0x4f8fe8` | gem rough 0.10, metalness 0.25 |
| Shoes | boot last under skirt, heel 0.072 | `#2c3a5e`, silver trim/buckle | roughness 0.45 |

**White-blue lock:** bodice/skirt highlights must reach near-white (`#d7e1f4`
and above in moon key) even though shadow sides go blue. Current hem gradient
bottom `#677da8` is the floor — do not darken further or she stops reading
"white-blue dress" and becomes "blue dress" (§10 G-07).


---

## 4. LUCIEN (24) — black coat, white hair, violet aura

**Silhouette read (wide shot):** dark column with a pale head — high collar
flaring behind the jaw, mantle widening the shoulders, coat falling open over
a violet lining to split tails, one violet point of light at the chest. He is
the only figure who *emits* light in Beats 1–6. Stillness is part of the
design: breath period 5.2 s (slowest), hair sway amplitude smallest, no
fidget tracks.

### 4.1 Face

| Parameter | Value |
|---|---|
| Skin | base `#f0c39c`; plate hi `rgb(248,212,180)`, mid `rgb(238,190,150)`, shade `rgb(202,148,116)`; blush `rgba(198,128,112,.26)` (least blush — composed) |
| Jaw taper | 0.48 (stronger than Kael's, still anime-pointed; age reads from height, collar, and stillness, not wrinkles) |
| Eyes | eyeW 97, eyeH 85 (narrowest, most lidded), irisR 34; iris `#eda812`, dark `#573200`, light `#ffe694` (golden — warm point in a cool frame; the only warm eye colour) |
| Lash | `#160e18`, width 13, wing 13 (sharpest wing — predatory elegance) |
| Brows | `#343b53`, width 11, resting `browKnit` 0.22 (permanent slight severity) |
| Lips | `#703a36`, soft `rgba(190,118,110,.70)`, `mouthS` 0.96; mouth stays closed in Ep01 (he has no subtitle line) — his acting is eyes, head tilt, hand |

### 4.2 Hair — long white, straight

- Construction: cap (tilt −0.57) + fall sheet 0.35 × 0.86 + 11 back locks
  length 0.88 width 0.076 + 6 framing locks + 8 centre-part fringe points,
  sharper/narrower than Elara's (widths 0.044–0.049 vs her 0.050–0.057).
  Hair hem ≈ mid-back (y≈1.15 world) — shorter than Elara's relative fall.
- Strand texture: dark `#2a3045`, mid `#5f677c`, light `#c6cde0`,
  base `#687084`, shine `rgba(240,244,254,.52)`; roughness 0.32, rim
  `0x8a6fd8` 0.42.
- **White vs silver lock:** Lucien's hair is *white* (warm-neutral highlights
  `#c6cde0`→near-white shine, grey shadow), Elara's is *silver* (blue-grey
  shadow, cooler shine). Current bases (`#687084` vs `#545c76`) separate them
  by barely one value step — Wave 2 must widen: Lucien base → `#7a8090`,
  light → `#dde3ee`; keep Elara as §3.2. Verify on the §6 lineup capture:
  from behind, in silhouette+value only, the two heads must not match.
- Silver circlet + purple brow gem: secondary, same rule as Elara's (§3.2);
  the chest gem is his one hero ornament.

### 4.3 Costume, layer by layer

| Layer | Geometry | Colour (hex) | Material |
|---|---|---|---|
| Under-robe | painted centre strip in coat texture | `#180c30` with violet sheen | — |
| Coat body | lathe r 0.164–0.220, scale (1.05,1,0.74) | base `#191d30`, gradient `#262b45`→`#101324`, diamond brocade `rgba(140,150,215,.13)` | roughness 0.66, rim `0x7c5fe0` 0.18 |
| Coat detail (painted) | violet front trim `#3c1f72`/`#6d43b8`/`rgba(196,160,255,.85)`, silver edge line, 9 diamond motifs with `#9a68f0` centres, 5 silver frog clasps with `#7c4fc9` centres | as listed | texture 512² |
| Coat skirt + lining | folded lathe open at front (13 folds), waist y 1.02 → hem y 0.06; duplicate mesh as lining | coat plain `#1b1f33`; lining violet `#2a1650` emissive `#140830` ×0.45 | roughness 0.64 / 0.58, DoubleSide |
| Front trim tubes | 2 tube curves per side down the coat fronts | violet `#5b359e` emissive `#2a1260` ×1 + silver | — |
| Coat tails | 2 cloth sheets 0.30 × 0.95 behind, split | `#1b1f33` | roughness 0.64 |
| Mantle | folded lathe r 0.092–0.268 over shoulders | `#1b1f33` | roughness 0.64 |
| High collar | open cylinder r 0.102–0.158, h 0.25, violet lining, silver tip spikes | `#1b1f33` / `#2a1650` / silver `#c9d4ec` | collar top ≈ chin height; never covers mouth |
| Pauldrons | 3 lames per shoulder (dark silver / silver / dark silver) + purple gem drop | dark silver `#59637e` metalness 0.78 rough 0.42; silver metalness 0.94 | |
| Sleeves + cuffs | limb + violet cuff lathe + silver trim torus | sleeve tex base `#1b1f33`, cuff `#2a1650` | roughness 0.66 |
| Sash | lathe band r≈0.188, centre purple gem | `#1e1436`, gem `#7c3fe0` | roughness 0.60 |
| **Purple chest gem (hero)** | octahedron 0.044 scale (0.82,1.32,0.60) at torso (0, 0.44, 0.158), double silver setting rings, 2 silver wings, 2 gem drops, chains to shoulders, glow sprite | gem `#7c3fe0`, emissive `#3d149e` ×1.7 (animated ×(1.1+1.1·aura)), glow `0x8a5fe0` | rough 0.10, metalness 0.25 |
| Trousers / boots | limbs; boot shaft, violet trim, silver buckle, heel 0.04 | leg tex base `#202336`; boot `#171423` | roughness 0.85 / 0.40 |
| Aura (effect, not costume) | halo sprite 2.1×3.0 + core 1.15×2.0 + rim point light + 170 rising particles | halo `0x6d3fd0`, core `0x9a68f0`, particles `0xb18cff`, light `0x8a5fe0` | additive; opacity 0.34·aura / 0.27·aura; palm glow `0x9a68f0` + palm light when hand offered (Beat 5) |

**Black lock:** coat reads black with blue-violet modelling, not navy suit.
Current base `#191d30` is the ceiling for lightness; highlights come from rim
and trim, never from raising albedo (§10 G-07).

---

## 5. MOON-FOX and HOODED WATCHER

### 5.1 Moon-fox proportions

Built facing +Z like the humans. Standing neutral:

| Part | Spec |
|---|---|
| Body | chest ellipsoid r 0.155 scale (0.92,1,1.55) at y 0.30; hips r 0.14 at z −0.19; pale belly; neck ruff r 0.135 pale; 9 wet spine spikes (cones 0.022×0.085, dark) |
| Head | group at (0, 0.42, 0.27); skull r 0.105 scale (1.02,0.94,1); cheek-ruff cones; muzzle cone 0.058×0.19 pale; nose r 0.021 `#1c1420` rough 0.32 at z +0.225; jaw ellipsoid pale |
| Eyes | socket r 0.034 dark `#46536e`; eyeball r 0.027 scale (0.92,1.18,0.65) at (±0.057, +0.03, 0.09), colour `#9fdcff`, emissive `#3f8fc9` ×1.15; vertical pupil; highlight sprite. **Cap:** emissive is for readability in the dark arch — it must not read as glowing magic before Beat 20; Wave 2 tie emissiveIntensity to the fox-glow track (0.55 base → 1.15 during pulse) (§10 G-08) |
| Ears | groups at (±0.072, +0.085, −0.015); outer cone 0.058×0.21, dark tip cone, inner cone `#c9a8b4` rough 0.80; ear parameter 0 = up/alert, 1 = flattened back (rotation.z ±(0.16+0.72·ear), rotation.x −0.08+0.55·ear) |
| Legs | front hip (±0.085, 0.30, 0.17), hind hip (±0.095, 0.30, −0.22); upper 0.17 + lower 0.15; paw ellipsoid + 3 toes, dark `#46536e`; hind thigh ellipsoid |
| Tail | 5 chained segments from (0, 0.36, −0.33), fluff r 0.085–0.13, pale from segment 3 (pale tip is an identity marker — visible in every rear/wide shot) |
| Fur | texture base `#8d99b2`, 2600 strand strokes (`rgba(210,222,240,.55)` … `rgba(52,64,88,.55)`), 30 soaked dark clumps `rgba(44,56,80,.5)`; fur roughness 0.62 rim `0x9fc4ee` 0.50; pale fur `#d6e0ee` rough 0.70; dark fur `#46536e` rough 0.70. **Soaked always** in Ep01: clumped spikes + dark patches never dry out, even in the chamber |
| Fox light (effect) | glow sprite `0x7fc4f0`, core `0xcfeaff`, point light `0x8fd0ff`; opacity 0.62·glow / 0.80·glow. Pale blue only (§8.3) |

**Injured paw:** fox's **right front** leg (`legFR`, local x +0.085) is the
injured one in every beat from first appearance (Beat 13, fox visible from
F1371) to F4320. It is carried (`paw`/`hurt` track): hip flexed, knee bent,
never bearing full weight; limp decreases after bandaging but never reaches
zero in Ep01. Left/right must never swap across a cut — QA §8.5.

### 5.2 Bandage (from Beat 18)

- Current build: 4 wrap cylinders (r≈0.043, h 0.03) alternating tan `#c4a173`
  and brown `#7a5c3e`, knot ball, 2 hanging ends, on `legFR` knee group;
  `bandage.visible = f >= 2072`.
- **Locked design:** the bandage is a strip torn from Kael's cloak, so its
  colours are cloak colours: outer face `#4d3a26`–`#40301f`, inner face (the
  "clean inside" of the script) `#6b4f33`, frayed edge `#8a6a44`; roughness
  0.92, DoubleSide. Knot on the outer side of the leg, two short ends. Four
  wraps, slight alternating tilt (±0.1 rad) so it reads hand-wrapped.
- **Continuity:** wrapping is *shown* during Beat 18 (F2041–F2160): wraps
  appear progressively (one per ≈30 frames from ≈F2072) rather than the whole
  bandage popping in on one frame; once complete it never disappears, shifts
  leg, changes wrap count, or cleans up. It stays on through Beats 19–36
  including passage, door, and chamber, and is checked at every beat boundary
  in §8.5. Kael's cloak shows the missing strip from the same beat (§2.3).

### 5.3 Hooded watcher / chamber shadow (silhouette rules)

- Build: folded lathe body (hem r 0.46 → shoulders r 0.27 → neck r 0.08,
  h 1.76) scale z 0.8; hood ellipsoid r 0.17 scale (1,1.22,1.05) at y 1.82;
  hood peak cone 0.13×0.34 tilted back; void face ellipsoid r 0.125
  `MeshBasicMaterial #02040a` (unlit black — no skin, no features, ever);
  hanging sleeve limbs; cloth `#0a0f1e` roughness 0.96 DoubleSide.
- Eyes: two glow sprites (0.045×0.03) at (±0.045, 1.83, 0.15), watcher
  `0xbdd8f6`, chamber shadow `0x8fd0ff`. **Rule:** a *faint reflection* only —
  opacity ≤0.45, no pupil, no blink, no gaze movement that implies a face.
  Current sprite opacity 0.8 is too strong (§10 G-08).
- Watcher appears Beat 24 only (F2761–F2880), behind a bridge pillar, still;
  chamber shadow Beat 35, scale 1.5 (≈3.2 units tall — deliberately not
  human-scale, never identified as the watcher or anyone else).
- No hands, no feet, no costume detail, no voice-attributed mouth. If a
  capture shows anything face-like, it fails QA outright.


---

## 6. Model sheet spec (CI captures)

There is currently **no model-sheet mode**: CI (`.github/workflows/render-video.yml`
+ `render/render.mjs`) renders only the full-film WebM→MP4 and checks stills at
10 s / 90 s / 170 s; the player can export a single frame PNG manually. Wave 2
adds a deterministic sheet mode; this section is its contract. Nothing here
requires changing the film timeline.

### 6.1 Capture mode contract

- Entry: query parameters on the same self-contained `index.html`, e.g.
  `?sheet=kael&view=front&expr=neutral&light=neutral` — no external requests,
  same builders, same materials. A `render/model-sheet.mjs` driver (headless
  Chromium, SwiftShader, like `render.mjs`) enumerates the shot list below,
  waits for first frame, screenshots, and writes PNGs + a JSON manifest
  (character, view, expression, camera, measured height in px) as a CI
  artifact. Sheets are **never committed** (same rule as the rendered video).
- Pose: neutral A-pose derived from the rig, not a film frame — feet flat,
  arms lowered 12° from vertical with slight elbow bend (curl 0.25), head
  level (headX 0.02), neutral expression (§7), breath frozen at mid, hair/cloth
  wave amplitude 0, rain off, aura off (Lucien gets one extra aura-on capture),
  fox standing alert (ear 0.15, no tremble, bandage **on** + one bandage-off
  capture), watcher as-is.
- Background: flat mid-grey `#3a3f4a` for value reads, plus one pure-black and
  one pure-white silhouette pass per character (all materials overridden to
  flat black/white) to prove the §2–5 silhouette reads.
- Lighting: (a) neutral 3-point — key 45° camera-left, fill 0.4, rim 0.6,
  no coloured light; (b) film-night — moon-blue key + lantern warm fill +
  character rim as in film. Both, every view: identity must survive neutral
  light, not just storm light.
- Camera: perspective fov 35 (less distortion than film wide), positioned to
  fit full height + 8% margin; camera height 0.52 × character height, aimed at
  0.50 × height. Full-body captures 1024×1536; face close-ups 1024×1024
  (head + shoulders, camera at eye line); expression grid cells 512×512.

### 6.2 Shot list (per human character; fox/watcher adapted)

| View | Yaw | Must prove |
|---|---|---|
| Front full-body | 0° | height, shoulder/hip widths, costume layer order, gem/ornament placement, hem/tail length |
| Back full-body | 180° | hair fall length/hem shape, cloak/coat tails/skirt train, no missing back geometry |
| Left profile | +90° | nose/chin silhouette, collar/cloak depth, chest/bust line, hair fall depth, boot heel |
| Right profile | −90° | same, other side; Kael strap diagonal, fox bandage leg |
| Three-quarter front | ±35° (both) | face plate wrap on skull, framing locks clear of eyes, ornament depth |
| Three-quarter back | 145° | hair-over-costume layering, mantle/capelet edge |
| Face front close-up | 0° | §1.4 proportions, iris colour, brow/lash/lip config |
| Face three-quarter close-up | 35° | plate feather edge invisible, ear placement, fringe clearance |
| Expression grid | 0° face | all 13 expressions (§7) at identical camera/light |
| Costume layer strip | 0° front | layers toggled one at a time (base → costume → outer → ornaments) |

Plus three group captures: **height lineup** (all five, front, neutral light,
ground line + 0.1-unit grid backdrop — proves §1.2), **back lineup** (proves
Elara-vs-Lucien hair separation, §4.2), **wide-shot read** (the three humans at
Beat-1 spacing, film-night light, downscaled to 480 px wide — silhouettes and
value masses must still identify each character).

### 6.3 Cross-view match rules (fail = block Wave 2 merge)

1. Measured height within ±0.02 units of §1.2 in front/back/profile.
2. Landmark heights (chin, shoulder, waist ornament/belt/sash, hem) agree
   within ±0.015 units across views.
3. Hair hem y and widest hair x agree front/back within ±0.02; no lock
   intersects an eye or brow in any view.
4. Gem/ornament centre positions match §2–4 coordinates; necklace/chest gem
   never intersects chest geometry at A-pose or arms-raised pose.
5. Left/right identity: Kael strap diagonal direction, fox bandage on right
   front paw, Elara/Lucien framing-lock asymmetry — identical in sheet and film.
6. Colour: sampled albedo (neutral light, flat area) within ΔE ≈ 6 of the hex
   locks in §2–5; skin/hair/eye colours sampled from face close-up.
7. Silhouette passes: each character identifiable by outline alone at 480 px.
8. Determinism: same query → byte-identical PNG across two CI runs
   (seeded textures already guarantee this; sheet mode must not add
   time-based sway).

---

## 7. Expression sheet

### 7.1 Parameter definitions

All values are `face.draw` parameters (§1.4) plus body parameters from the
tracks. Ranges: `browLift`/`browKnit` 0–1, `open` 0.05–1.20 (1.0 = resting
wide; blink multiplies separately), `pupilX` −7…7 (+ = toward character's
left), `gazeY` −4 (up) … +5 (down), `mouth` 0–1 open, `round` 0–1,
`sad` −1 (smile) … +1 (downturn), `jaw` 0–1 (new, §1.4), `smileAsym` −1…1
(new), `tear`/`pain` 0–1. Head: pitch° (+ down), yaw°, roll°. Shoulders:
drop in units (+ down; track `shoulder`), lean rad (torso pitch).

Derived brow angle for artist reference: inner-brow height change ≈
`−15·browLift + 11·browKnit` plate px, outer ≈ `+7·browLift + 2·browKnit` px;
brow slope ≈ atan((outer−inner)/86). Grief = inner up (negative slope),
anger/concentration = inner down (positive slope). Wave 2 may keep storing
lift/knit; the angle is for checking captures against this sheet.

**Amplitude law:** Kael plays expressions at 100% (he is the emotional
instrument). Elara at ≈70% with conflict leaking through one channel at a time
(eyes *or* mouth, rarely both). Lucien at ≈35% — brow and eyelid only, mouth
nearly still; his "big" expressions are reserved-sheet only and must not appear
in Ep01. Blink: natural cycle ≈89 frames offset per character, 3-frame close;
never blink on a dialogue accent frame.

**Mouth/viseme law:** silent = closed/resting shape from `sad`. Speaking =
`mouth` envelope from the subtitle line (existing `mouthFor` syllable pulses)
× expression's resting shape; `round` peaks on /o, u/ ("you", "more", "who"),
jaw leads lip-open by 1 frame. The 11 subtitle lines are the only mouth-open
dialogue in Ep01; inscription/voice lines (Beats 22, 28, 33, 36 voice) move
**no** character's mouth.

### 7.2 KAEL — 13 expressions

| # | Expression | browL / browK | open | gaze (pupilX, gazeY) | mouth / round / sad / jaw | head pitch/yaw/roll | shoulders / lean | Used in beats |
|---|---|---|---|---|---|---|---|---|
| 1 | Neutral | 0.05 / 0.05 | 0.95 | (0, 0.5) | 0 / 0 / 0 / 0 | +3° / 0 / 0 | 0 / 0.05 | sheet only; near-neutral Beat 23 end, 25 |
| 2 | Happiness | 0.30 / 0 | 0.88 | (toward Elara, 0) | laugh 0.42–0.92 / 0.1 / −0.75 / 0.5 | −3°→+6° bob / −12° / −4° | 0 / 0.06 | **9** (memory laugh) |
| 3 | Sadness | 0.55 / 0.30 | 0.84 | (4, 2) | 0 / 0 / +0.85 / 0 | +10° / −8° / +3° | +0.045 / 0.12 | 4, 6, 7, 10, 21–22 |
| 4 | Anger | 0 / 0.85 | 0.98 | (target, −1) | 0.08 / 0 / +0.35 / 0.15 | +6° / 0 / 0 | −0.01 (raised, tense) / 0.14 | **not in Ep01** as true anger; frustration flash only, Beat 17 (see #8/#13) |
| 5 | Fear | 1.0 / 0.55 | 1.18 | (toward threat, −1) | 0.14 / 0.2 / +0.65 / 0.2 | −4° / ±20° / 0 | +0.02, drawn in / −0.02 | 28, 33, 36; startle 20 |
| 6 | Surprise | 0.85 / 0.05 | 1.15 | (source, −0.5) | 0.30 / 0.55 / +0.1 / 0.35 | −5° / toward source / 0 | −0.015 / 0.02 | 11 (whimper), 20 (fox light), 30 |
| 7 | Confusion | 0.65 / 0.45 | 1.02 | (4, 1) saccade | 0.06 / 0.15 / +0.4 / 0.1 | +4° / −15° / +6° | +0.02 / 0.10 | 21–22 (inscription), 27, 34 |
| 8 | Disappointment | 0.35 / 0.55 | 0.80 | (2, 4) down | 0 / 0 / +0.9 / 0 | +16° / −6° / +4° | +0.06 / 0.30 | **17** (failed spell), 3–4 |
| 9 | Determination | 0.35 / 0.45 | 1.0 | (target, 0) steady | 0 / 0 / +0.35 / 0.05, lips pressed | +2° / 0 / 0 | 0, level / 0.05 | **23, 29** (answer), 31 (shields fox) |
| 10 | Emotional breakdown | 0.45 / 0.35 | 0.55, eyesShut→0.8 | (2, 5) unfocused | 0.12 tremble / 0 / +1.0 / 0.25 | +23° / −10° / +6° | +0.07, folded / 0.62–0.68, knees | **8**, into 10 |
| 11 | Subtle smile | 0.55 / 0.05 | 0.92 | (fox, 2.5) | 0.05 / 0 / −0.35 / 0.05 | +14° / −6° / −3° | +0.02 relaxing / 0.24 | **19** (first smile), 23 |
| 12 | Crying | 0.80 / 0.45 | 0.82, tear 1, pain 0.4 | (4, 2) | 0.18 unsteady / 0.1 / +0.95 / 0.3 | +12° / −8° / +4° | +0.05, shaking breath / 0.16 | 2–3 (tear forms), **10** (tear in rain), 36 end (tear 0.6) |
| 13 | Concentration | 0.15 / 0.80 | 0.90 | (task, 3) locked | 0.04 / 0.2 / +0.45 / 0.05 | +20° / 0 / 0 | +0.01 / 0.30 kneeling | 15–16 (branch), 17 (gesture), 18 (wrapping), 22 (reading) |

Kael arc check: expressions 3/12/10 dominate Beats 1–10; 13/8/11 turn the film
at Beats 15–19; 9 is earned at Beat 23 and held, under fear (5), to F4320.
He never plays 4 (anger) or full 2 outside memory — kindness, not rage or joy,
is the character.

### 7.3 ELARA — 13 expressions (≈70% amplitude, one channel leaks)

| # | Expression | browL / browK | open | gaze | mouth / round / sad / jaw | head | shoulders / lean | Used in beats |
|---|---|---|---|---|---|---|---|---|
| 1 | Neutral | 0 / 0.30 | 0.92 | (−5, 1) averted | 0 / 0 / −0.05 / 0 | 0° / −30° / +2° | 0 / 0.02 | 1 (composed mask) |
| 2 | Happiness | 0.35 / 0 | 0.88 | (−4, 0) | laugh / 0.1 / −0.80 / 0.45 | −3° / +12° / +4° | 0 / 0.05 | **9** (memory) only |
| 3 | Sadness | 0.50 / 0.25 | 0.86 | (−6, 2) | 0 / 0 / +0.45 / 0 | +7° / −20° / 0 | +0.02 / 0.06 | leaks Beat 5 hesitation; 10 fade |
| 4 | Anger | 0 / 0.60 | 0.95 | (target, −0.5) | 0 / 0 / +0.20 / 0.05, smileAsym −0.3 | −2° / 0 / 0 | −0.01 / 0.03 | **not in Ep01** (sheet only) |
| 5 | Fear | 0.70 / 0.40 | 1.08 | (threat, −1) | 0.10 / 0.3 / +0.40 / 0.15 | −3° / ±15° / 0 | +0.015 / 0 | **not in Ep01** (sheet only) |
| 6 | Surprise | 0.60 / 0.05 | 1.05 | (source, 0) | 0.18 / 0.45 / 0 / 0.2 | −4° / toward / 0 | −0.01 / 0.01 | micro-beat 3 (his question lands) |
| 7 | Confusion | 0.55 / 0.35 | 0.98 | saccade Kael↔Lucien | 0.04 / 0.1 / +0.25 / 0.05 | +3° / ±18° / +5° | +0.015 / 0.04 | **5** (hesitates, then takes hand) |
| 8 | Disappointment | 0.25 / 0.40 | 0.85 | (−5, 2.5) | 0 / 0 / +0.35 / 0 | +6° / −25° / 0 | +0.025 / 0.05 | 2, 4 (in Kael / in herself — play ambiguous) |
| 9 | Determination (ambition) | 0.10 / 0.45 | 0.96 | (5, −1) toward Lucien/castle | 0 / 0 / −0.15 / 0, smileAsym +0.4 | −4° chin up / +20° / 0 | −0.01, squared / 0.015 | **2, 4, 6** (walks away, no look back) |
| 10 | Emotional breakdown | 0.70 / 0.30 | 0.60, tear 0.7 | (0, 4) | 0.15 / 0 / +0.80 / 0.25 | +18° / 0 / +5° | +0.06 / 0.25 | **never in Ep01** (sheet only; she does not break) |
| 11 | Subtle smile | 0.20 / 0.10 | 0.90 | (−4, 0.5) | 0 / 0 / −0.30 / 0, smileAsym +0.5 (cold) | −2° / −10° / +3° | 0 / 0.02 | 4 (kindness line), 9 warm variant asym 0 |
| 12 | Crying | 0.65 / 0.35 | 0.80, tear 0.8, pain 0.5 | (−6, 2) | 0.10 / 0.05 / +0.70 / 0.2 | +10° / −15° / 0 | +0.04 / 0.10 | **never in Ep01**; nearest is pain flash F≈522 (Beat 5, `pain` 0.7, one beat only) |
| 13 | Concentration | 0.10 / 0.55 | 0.90 | (5, 0.5) | 0 / 0.1 / +0.10 / 0 | +2° / +15° / 0 | 0 / 0.03 | 5 (choosing), 6 |

Elara dialogue mouth: Beat 2 line (F145+) and Beat 4 line use the §7.1 viseme
law over expression 9/11 resting shapes; eyes avert (gazeY +2.6 → glance to
Lucien) while mouth stays composed — the conflict is in the eyes.

### 7.4 LUCIEN — 13 expressions (≈35% amplitude; mouth near-still)

| # | Expression | browL / browK | open | gaze | mouth / round / sad / jaw | head | shoulders / lean | Used in beats |
|---|---|---|---|---|---|---|---|---|
| 1 | Neutral (proud) | 0 / 0.22 | 0.98 | (−4, 0.5) down at Kael | 0 / 0 / −0.25 / 0 | +2° / +6° / 0 | 0 / 0.015 | **1–4, 6** default |
| 2 | Happiness | 0.10 / 0.10 | 0.92 | (−3, 0) | 0 / 0 / −0.45 / 0, asym +0.4 | −2° / 0 / 0 | 0 / 0.01 | not in Ep01 (sheet) |
| 3 | Sadness | 0.25 / 0.20 | 0.88 | (0, 2) | 0 / 0 / +0.25 / 0 | +6° / 0 / 0 | +0.02 / 0.04 | not in Ep01 (sheet) |
| 4 | Anger | 0 / 0.70 | 0.92, lids lower | (target, −1) | 0 / 0 / +0.15 / 0.05 | +4° / 0 / 0 | −0.01 / 0.05, aura +0.2 | not in Ep01; aura rise Beats 2/5 is *display*, not anger |
| 5 | Fear | 0.50 / 0.35 | 1.10 | (threat, −1) | 0.06 / 0.2 / +0.30 / 0.1 | −3° / ±12° / 0 | +0.01 / 0 | **never in Ep01** |
| 6 | Surprise | 0.45 / 0.05 | 1.06 | (source, 0) | 0.05 / 0.25 / 0 / 0.08 | −3° / toward / 0 | −0.008 / 0.01 | micro-beat 3 only, if at all |
| 7 | Confusion | 0.35 / 0.30 | 0.98 | saccade once | 0 / 0.05 / +0.05 / 0 | +2° / ±10° / +3° | 0 / 0.02 | not in Ep01 (sheet) |
| 8 | Disappointment | 0.10 / 0.45 | 0.86 | (−4, 1.5) | 0 / 0 / +0.10 / 0 | +5° / −8° / 0 | +0.01 / 0.03 | 3 (contempt-adjacent, play as #1 + browK 0.35) |
| 9 | Determination | 0.05 / 0.40 | 0.97 | (−2, 0) | 0 / 0 / −0.30 / 0 | 0° / 0 / 0 | 0 / 0.02 | **5** (offers hand, palm glow), 6 |
| 10 | Emotional breakdown | 0.55 / 0.30 | 0.55, tear 0.6 | (0, 4) | 0.12 / 0 / +0.65 / 0.2 | +16° / 0 / +4° | +0.06 / 0.22 | **never in Ep01** |
| 11 | Subtle smile (satisfaction) | 0.05 / 0.15 | 0.94 | (−3, 0.5) | 0 / 0 / −0.40 / 0, asym +0.6 | −2° chin up / +4° / 0 | 0 / 0.01 | **5–6** (she takes his hand; they leave) |
| 12 | Crying | 0.55 / 0.30 | 0.78, tear 0.7 | (0, 3) | 0.08 / 0 / +0.55 / 0.15 | +12° / 0 / 0 | +0.05 / 0.12 | **never in Ep01** |
| 13 | Concentration | 0.05 / 0.55 | 0.90 | (hand/Elara, 1.5) | 0 / 0.05 / −0.10 / 0 | +7° / +10° / 0 | 0 / 0.04 | **5** (palm light control) |

Lucien has no subtitle line; `mouth` stays 0 in all Ep01 beats. His aura
track (0.06→1.38 across Beats 1–6, palm 0→1 at Beat 5) is his expression
channel — never raise aura to compensate for a face the camera cannot see.

### 7.5 Moon-fox expressions

Parameters: `ear` 0 up … 1 flattened, `eyeOpen` multiplier, head pitch/yaw,
`tremble` 0–1, tail curl/up, injured-paw carriage, jaw (new: muzzle jaw drop
for whimper/pant — currently jaw is rigid, §10 G-10).

| Expression | ear | eyeOpen | head | tremble | tail | paw / body | Beats |
|---|---:|---:|---|---:|---|---|---|
| Fear | 0.85–1.0 | 1.0 wide | low, turned from Kael, headX +0.18…0.28 | 0.8–1.0 | curled tight (curl 0.8–1.0), low | lie 0.7–1.0, hurt paw stretched out | 13–16, 28/30 (steps back), 33–36 pressed to Kael's leg |
| Pain | 0.6–1.0 flinch spike | 0.45–0.8 squint | jerk away then freeze, headX −0.04…+0.14 | 0.7–1.0 | curl 1.0 | flinch/pull-away Beat 16; glow 0.34 injury-light Beat 17 | 15–17 |
| Trust | 0.05–0.30 relaxing | 0.45–0.90 soft, slow blink | head rests on Kael's palm headX +0.42–0.48, sniff then settle | 0–0.15 | curl 1.0 loose, slow sway | lie 0.65–0.85, bandaged paw still | **19**, 23–25 (looks back, leads) |
| Alert | 0.05–0.15 pricked | 1.0 | up, ears toward sound, headYaw toward source | 0–0.2 | up −0.22, still | sit 0.7–1.0 before door; stand/walk lead | 21, 25–27, 32–34 |

Watcher: **no expressions** — §5.3 silhouette rules only. Any parameter that
implies a face (blink, gaze, brow) is forbidden.


---

## 8. Consistency rules & QA checklist

### 8.1 Continuity invariants (every frame, no exceptions)

1. Heights/landmarks §1.2–1.3; costume layer order §2–4; hair hem lengths.
2. Kael: zero magic (§8.3). Elara/Lucien absent after Beat 6 except memory
   (Beats 9–10, Elara visible to ≈F1130); fox absent before F1371 and during
   watcher Beat 24; watcher only Beat 24; chamber shadow only Beat 35.
3. Fox injured paw = right front, always; bandage from Beat 18 wrapping
   (≈F2072 first wrap) to F4320, same wraps/knot/colours (§5.2); limp never
   fully resolves; fur always soaked.
4. Kael cloak missing-strip tear from Beat 18 on (§2.3); cloak otherwise
   identical in memory and present (memory is warmer light, not a new cloak).
5. Eye-lines: characters look at who the beat says (Kael→Elara→fox→door;
   Elara→away→Lucien; Lucien→Elara/Kael; fox→Kael→passage). Pupil direction
   must agree with head yaw — no cross-eyed plate at profile angles; fade
   plate influence beyond ±60° head yaw rather than wrapping painted eyes
   around the skull.
6. Hands/feet: finger count, hand size (`slim` only Elara/Lucien), boot/shoe
   identity, ground contact, no foot sliding in walk beats (6, 12, 25–26).
7. Rain/wetness direction and hem-darkening consistent; memory beats are the
   only dry/warm exception and even there costumes are the same garments.

### 8.2 Ribbon identity (memory vs present)

- The handmade ribbon exists **only** in memory: visible F1041–F1130
  (Beats 9–10), offered by Kael, taken, worn in Elara's hair above the ear.
- Design lock (current build, adopted): two torus loops r 0.052 tube 0.018
  scale (1.25,0.72,0.5), two tails 0.045×0.17, knot r 0.026; cloth
  `#4a7fc9` roughness 0.55 emissive `#142c52` ×0.5, knot `#6f9ce0`.
  Matte cornflower cloth — deliberately **not** the saturated glowing blue of
  Elara's necklace gem (`#3f7fe0` + glow sprite), so the audience never reads
  ribbon = necklace or ribbon = magic.
- Present day: no ribbon on Elara (Beats 1–6), none on Kael, none on the fox,
  none in the chamber. Its absence in the present is the story point; do not
  add a keepsake ribbon to Kael's wrist/cloak in Wave 2.
- Memory Elara otherwise identical to present Elara (same dress, necklace,
  waist ornament, hair) — only light/palette and expression change. If Wave 2
  wants a "before" costume difference, it needs a story ruling first.

### 8.3 Magic colour rules (hard)

| Source | Colour lock | Budget |
|---|---|---|
| Lucien aura / palm / chest gem | violet `#6d3fd0` halo, `#9a68f0` core/palm, gem `#7c3fe0` | aura opacity ≤0.47 (0.34×1.38), particles `0xb18cff`; only Beats 1–6 (he leaves) |
| Fox light | pale blue `#7fc4f0` / core `#cfeaff` / light `0x8fd0ff` | pulse Beat 20 (glow 1.0), faint injury-glow Beat 17 (0.34), else 0; illuminates fox + nearby water only |
| Door / inscription / crystal | pale blue, same family as fox | from the markings/crystal themselves, Beats 22 (faint), 30–36; never from Kael's body/hands |
| Elara necklace/waist gems | blue `#3f7fe0`, glow `0x4f8fe8` | jewellery glint: glow opacity ≤0.35 at rest, brief rise Beat 5 (`gem` track) as Lucien's light catches it — must never read as Elara casting |
| **Kael** | **none** | no aura, sparks, palm glow, glowing eyes, violet rim, or light parented to him. Moon/lantern light *falling on* him is fine; light *emitted by* him is a fail |
| Watcher / shadow eyes | `0xbdd8f6` / `0x8fd0ff` faint reflection | opacity ≤0.45 (§5.3); not magic, not a face |

Colour separation test: in any frame, violet pixels belong to Lucien or his
reflection; pale-blue glow belongs to fox/door/crystal; saturated blue glint
belongs to Elara's jewellery. A frame violating this fails QA even if it looks
good.

### 8.4 Identity checks per beat (spot-check frames in brackets)

- **Beats 1–2** [F0001, F0120, F0240]: three silhouettes distinct (cloak
  triangle / pale bell / dark column); Kael tear forming, **no palm glow**;
  Elara gaze averted then to Lucien; Lucien aura restrained, gold eyes visible.
- **Beats 3–4** [F0300, F0420]: Kael close-up expression #12/#3, mouth only on
  his line; Elara #11/#9, pain flash single-beat; Lucien #1, mouth closed.
- **Beat 5** [F0540, F0600]: hand-meet — Lucien palm violet, Elara hand bare,
  Kael hands ordinary and empty; gem glint within budget.
- **Beat 6** [F0660]: couple receding — Elara skirt/train + Lucien tails read
  from behind; hair falls distinguishable (§4.2); Kael rooted, expression #3.
- **Beats 7–8** [F0780, F0930]: Kael alone #3→#10, knees/ground contact,
  cloak folds over him, no effect of any kind around him.
- **Beats 9–10** [F1020, F1072, F1175]: memory warmth = light only; ribbon
  F1041–F1130 only (§8.2); laugh expressions; tear returns with rain at fade.
- **Beats 11–12** [F1260, F1400]: Kael #6→#13 descent, hand on wall, cautious
  feet; fox not yet visible (until F1371).
- **Beats 13–14** [F1500, F1625]: fox fear expression, soaked, right paw
  trapped/carried, **no bandage**; Kael kneels, palms visible/low, #13 soft.
- **Beats 15–16** [F1775, F1850]: branch weight, fox pain flinch, Kael
  withdraws hands; bandage still absent.
- **Beat 17** [F1975, F2040]: failed spell — gesture correct, **nothing
  happens**: no sparks/aura/glow on Kael; fox injury-glow pale blue only;
  Kael #8 disappointment.
- **Beat 18** [F2072, F2120, F2160]: bandage wraps progressively on right
  front paw in cloak colours; cloak gains missing strip; fox tremble decays.
- **Beat 19** [F2215, F2280]: fox trust (head on palm), Kael subtle smile #11,
  bandage complete and unchanged.
- **Beat 20** [F2330]: pale-blue pulse under fox fur only; Kael #6 startle,
  his hands ordinary in the same frame (the film's thesis shot — check it
  every wave).
- **Beats 21–23** [F2520, F2630, F2750]: fox limp + bandage while leading;
  Kael #7→#9 posture straightens; inscription glow pale/faint.
- **Beat 24** [F2820]: watcher silhouette only, faint eyes, Kael/fox hidden;
  no face, no identity hint beyond hood peak.
- **Beats 25–27** [F2945, F3121, F3185]: fox leads (bandage, limp, look-back),
  Kael follows; door markings faded, Kael does not touch yet.
- **Beats 28–29** [F3295, F3450]: Kael fear→determination #5→#9, mouth only on
  his answer line; voice moves no mouth.
- **Beats 30–32** [F3575, F3665, F3760]: door light from carvings; Kael shields
  fox with arm, bandage visible; crystal unlit until Beat 34 pulse.
- **Beats 33–36** [F3885, F4040, F4145, F4295]: Kael wary/frightened #5,
  fox pressed to leg (bandage on), shadow unidentified Beat 35, final line
  mouth, tear 0.6, cut to black F4320 — Kael still magicless.

### 8.5 QA checklist (run per wave, record pass/fail per item)

- [ ] Model-sheet captures (§6) within tolerances; lineup + back lineup +
      480 px wide-shot read pass.
- [ ] Expression grid matches §7 tables (brow slope sign, open, gaze, sad,
      head/shoulder) for all 13 × 3 humans + fox 4.
- [ ] Frame spot-checks §8.4 at listed frames, full-res, plus beat-boundary
      pairs (F0120/F0121 … F4200/F4201) for pops: bandage, ribbon, costume,
      hair, eye-line, foot contact.
- [ ] Magic colour audit §8.3: grep/track audit (no glow parented to Kael
      with opacity > 0 in any beat) + visual check Beats 1–2, 17, 20, 30.
- [ ] Bandage audit: absent F1371–F2071, progressive F2072–F2160, present and
      identical F2160–F4320 whenever fox visible; right front paw throughout.
- [ ] Ribbon audit: visible only F1041–F1130.
- [ ] Subtitle/mouth audit: mouth opens only for the speaker of each of the
      11 lines; Lucien/fox/watcher mouths never move for dialogue.
- [ ] Silhouette audit: black-pass frames at Beats 1, 6, 13, 24, 31 identify
      every figure by outline alone.
- [ ] Determinism: scrub to F0001/F2072/F4320 twice, identical frames.

---

## 9. What already exists and is good (keep)

- One shared rig + painted face plate with per-character config; acting reads
  at film distance. Sculpted hair clumps/locks over painted strand textures;
  folded cloth geometry + painted fold/seam textures; fresnel rim system.
- Distinct costume construction per character (cloak sheet, folded skirt +
  sheer panels, open coat + lining + tails + mantle + collar), hero ornaments
  (Elara waist + necklace, Lucien chest gem), fox with articulated ears/tail/
  legs and carried injured paw, watcher as true void-face silhouette.
- Keyframed tracks already encode most of §7's acting (brow lift/knit, wide,
  sad incl. negative-smile, tear, pain, laugh, ear/tremble/tail for the fox);
  bandage persistence and ribbon window are already frame-locked; magic colour
  separation is already the stated intent in code comments and mostly honoured
  in Beats 3–36.

## 10. Gap list vs current `index.html` (prioritised for Wave 2)

### P0 — identity-lock violations

- **G-01 Kael palm glow, Beats 1–2.** `kaelState.palmLight` peaks 1.0 at
  F116–F142 and `poseKael` sets `kael.palmGlow.material.opacity = .85 *
  st.palmLight` (blue `0x78c3ff` sprite on his right wrist). This is visible
  magic on Kael and directly breaks the lock (§0, §8.3), even though the
  general track correctly forces opacity 0 from Beat 3. Fix: delete the
  `palmLight` track and the sprite (or hard-zero it in `poseKael`); add the
  §8.5 grep audit so it cannot regress.
- **G-02 Bandage/cloak continuity.** Bandage pops in whole at F2072 in tan
  `#c4a173`/`#7a5c3e` — not cloak cloth — and Kael's cloak never loses its
  strip. Fix per §5.2/§2.3: progressive wraps, cloak colours, cloak tear from
  Beat 18.

### P1 — identity readability

- **G-03 No canonical heights/proportions constants.** Root scales 1.0 / 0.975 /
  1.045 are scattered magic numbers; §1.2 heights are emergent. Fix: named
  constants + model-sheet measurement (§6) before any proportion tweak.
- **G-04 Elara vs Lucien hair separation too weak.** Bases `#545c76` vs
  `#687084`, same lock construction/lengths (0.92 vs 0.88). From behind in
  Beat 6 they risk reading as the same person. Fix per §3.2/§4.2 value split
  + back-lineup capture.
- **G-05 No model-sheet / expression-grid capture mode.** CI renders only the
  full film; identity regressions are found by watching 3 minutes. Fix: §6
  sheet mode + artifact + manifest; wire §8.5 checks to it.
- **G-06 Kael hair reads navy, not black.** Base `#161d2e` + shine 0.52 + rim
  0.52 `0x7d9ce0` is the strongest rim on any character. Cap per §2.2.
- **G-07 Costume value drift.** Elara hem `#677da8` risks "blue dress";
  Lucien coat `#191d30`/`#262b45` risks "navy suit". Hold §3.3/§4.3 floors/
  ceilings; verify on neutral-light sheet, not only storm light.
- **G-08 Always-on glows.** Fox eye emissive ×1.15 before Beat 20 reads as
  glowing eyes; watcher eye sprites opacity 0.8 read as a face. Fix per
  §5.1/§5.3 budgets.

### P2 — expression/acting system

- **G-09 Extra ornaments compete with hero ornaments.** Circlet + brow gem on
  both Elara and Lucien, Elara hair pins, Lucien pauldron gems/sash gem —
  none in the identity locks. Keep only if §6 captures prove subordination;
  brow gems are first to cut.
- **G-10 Missing expression parameters.** No independent `jaw`, no
  `smileAsym`, fox jaw rigid (no whimper/pant), mouth viseme = open+round
  only (no lip-press for determination, no teeth/tongue variation). Add per
  §1.4/§7.1; encode §7 tables as named presets instead of raw track numbers
  so beats reference `expr: "determination"` with per-character amplitude.
- **G-11 Two acting systems.** Beats 1–2 use bespoke `kaelState`/`elaraState`/
  `lucienState` + `poseKael` etc.; Beats 3–36 use `makeTrack` + `poseBody`/
  `faceOf`. Same parameters, different names/ranges (e.g. Elara `brow` vs
  `browL`/`browK`, Lucien `eyes` vs `wide`). Unify on the §7 parameter set;
  G-01 lives in the legacy system, which is how it survived.
- **G-12 Face plate limits.** Same eye/nose/mouth positions for all three
  (only size/colour/jaw differ); plate feather and painted eyes at extreme
  head yaw/profile need the §8.1 fade rule; skin emissive 0.15 + untoned plate
  can flatten close-ups (Beats 3, 29) — check face close-up captures.

### P3 — polish / robustness

- **G-13** Hands share one construction (Elara/Lucien both `slim`); Lucien's
  hands read small for his frame — consider non-slim Lucien hand with longer
  fingers. Elara shoes/heel almost never visible under skirt — verify walk
  Beat 6 hem/shoe clearance.
- **G-14** Hair/cloth sway is sinusoidal per-frame, not simulated; acceptable
  at film distance, but sheet mode must freeze it (§6.1) and walk beats must
  not show lock/skirt intersection at extremes.
- **G-15** No automated identity regression checks (bandage window, ribbon
  window, Kael-glow audit, height measurement). Add as CI steps beside the
  existing render verification; they are cheap track/manifest assertions, not
  image diffs, except the §6 determinism check.

---

*End of Seat B spec. Implementation order for Wave 2: G-01 → G-02 → G-05/G-03
(sheet mode + constants, so everything after is measurable) → G-04/G-06/G-07/
G-08 (value/colour) → G-10/G-11 (expression presets) → rest.*
