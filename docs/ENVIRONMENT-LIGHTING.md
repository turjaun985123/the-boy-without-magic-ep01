# THE BOY WITHOUT MAGIC Ep01 — Wave 4 Environment / Lighting / VFX Spec

**Deliverable of this seat:** this spec only. **Implementer:** Wave 4, editing
`index.html` app code (lines 381+; never line 380, the bundled Three.js).
**Film locks honoured throughout:** 4320 frames / 24 fps / 180 s / 1920×1080 /
36 beats, **silent film — no audio code, hooks, or assets of any kind**, simple
subtitles with no speaker names, F4320 pure black. **Colour law:** cool blue
world + **warm** lanterns; warm memory; **violet = Lucien only**; **pale blue =
fox / door / crystal only**; **Kael emits no magic light in any beat** (reflected
spill on his skin/cloak is allowed and must read as reflection); watcher and
chamber shadow stay faceless/concealed.

Sources: `docs/AUDIT.md` (A-11 envMap/lights, A-12 culling/splash transplant,
A-20 water, A-25 transparency, A-14 clouds, A-15 draw calls, A-01 SOFT shadows),
`docs/SHOT-LIST.md` (per-shot lighting/environment/VFX column + geography locks),
`index.html` scene code as cited by line. Line numbers are pre-Wave-4 and will
drift; function/global names are the stable reference (AUDIT §4 API surface must
be preserved — additions are allowed, renames/removals of listed globals are not,
except where this spec explicitly retires an internal).

---

## 0. Decisions taken in this spec (do not re-litigate in implementation)

1. **No planar reflector, no post chain, no bloom.** Reflections = generated
   environment map (§2) + authored sheen streaks re-aimed at camera/light (§3.1)
   + splash/ripple rings. Glow stays additive sprites. Rationale: single-file,
   SwiftShader CI (`SOFT`), deterministic seeking.
2. **Lanterns become warm.** Current bridge lanterns are blue-flame
   (`buildLantern` 1274, light `0x5fb4ff`, `flameTex` blue) and passage/door
   lamps are blue (`0x4f9fe8`). That competes with the fox/door pale-blue and
   contradicts the shot list ("warm lanterns", B01/B19). Wave 4 retunes all
   *practical* flames/lamps to warm amber; pale blue is then unambiguous.
   Blue remains as moonlight, sky, wet stone, and the fox/door/crystal.
3. **One shadow-casting light, reused per stage** (`moonLight` becomes the
   stage key: moon / memory sun / arch shaft / door spill). No point-light
   shadows anywhere.
4. **Light budget: ≤ 8 active lights in any frame, ≤ 3 of them point lights**
   (§4.1). Achieved by deleting camera-following lights and per-head fills,
   not by dimming everything.
5. **Sets become real groups and are culled whole** (§7). The bridge world
   stops being scene-level orphans (A-12).
6. **Splash/rain/drips are per-stage data**, never transplanted bridge
   coordinates (A-12/A-20).
7. **Everything remains a pure function of integer frame `f`** (§8). No
   accumulated simulation, no `Math.random`, no wall-clock VFX.

---

## 1. Current state map (what exists, where)

One `THREE.Scene`; bridge at origin (ungrouped), other sets offset in X:
`STG = {M:-50, U:50, P:95, D:140}` (3106). `stageAt(f)` (4340):
M 961–1130, U 1371–2760, P 2881–3120, D 3121–4320, else B (1–960, 1131–1370,
2761–2880 watcher). `applyEnv(f)` (4347) toggles only
`memorySet/underSet/passageSet/doorSet`, sky/moon/clouds, rain, splash, and
snaps bg/fog/hemi/moon/fill/faceKey/charFill/exposure/rain from a config table.

| Set | Builder(s) | Contents today |
|---|---|---|
| B bridge | lights 901–920; sky/moon/clouds IIFE ~924–958; `ridge()` ×3; `buildCastle()` IIFE; `magicFar` IIFE (90 violet pts); `buildBridge()` IIFE (river, deck, arched flanks, instanced slabs ~23×10, 12 `PUDDLES`, 3 sheens, balustrade/pillars/orbs); `buildLantern()` ×4 (2 lit); `rainLayer()` ×3 (1500+1050+420); splash (300); `BURSTS`/`burstPts`/`burstRings` | All `scene.add`, never hidden |
| M memory | `buildMemory()` IIFE (3169): warm backdrop + sun sprite, cobble ground, 9 buildings, 3 `stall()` (striped awnings, ball goods), barrels/crates, bunting + paper lanterns, 2 trees, `ribbon` (scene-level) | `memorySet` |
| U under-bridge | `buildUnder()` IIFE (3318): ground, floodwater plane, 3-arch `wallWithArches(19,6.4)`, piers, deck above, 11-step stair + parapet, `rocks()`, `branch()` ×5 incl. pivoting `trapBranch`, inscription marker + `inscriptionGlow`, drip `dustPoints` named `"drips"` | `underSet` |
| P passage | `buildPassage()` IIFE (3434): wet ground, 6-arch wall + battlements, 5 lamp glows, foreground piers, rooftops + city-light `dustPoints`, rocks, `"drips"` | `passageSet` |
| D door+chamber | `buildDoor()` IIFE (3474): facade arch 2.15×3.85, columns/orbs/pediment/steps, extruded `stoneDoor` hinge + painted `doorTex` seal + additive `doorCarving` rings/seam + `doorLight` + `spill` + `doorDust`; city backdrop behind camera; chamber: floor, walls, 10 pillars (8.4 m), dais, inlay ring, suspended `crystal` + 9 shards + core/glow + `crystalLight`, broken chains, `chamberDust` 420 pts, rocks | `doorSet` |

Shared helpers: `ctex/speckle/glowSprite` (674–706), textures
`slabTex/stoneWallTex→castleTex,bridgeTex/roofTex/skyTex/moonTex/cloudTex/
windowTex/flameTex/streakTex/rainTex`, `std/M/lathe/limbGeo/ball` (874–900),
`rimify/cmat` (1403–1420), `contactPool` (2345), set helpers
`put/box/cyl/groundPlane/archHole/wallWithArches/rocks/dustPoints/driftDust`
(3107–3167), shared mats `stoneMat/stoneDarkMat/wetGroundMat/woodMat/
woodDarkMat`. Weather update lives in `updateScene` (4531–4595); prop/env
animation in `updateEpisode` (4403–4487); grade in `drawGrade` (4608).

Known defects this wave owns: no `scene.environment` while `envMapIntensity`
and metalness ≤ .94 are set (A-11); ~12 lights in every standard shader;
`faceKey`/`charFill` follow the camera (`updateEpisode` 4482–4486,
`updateScene` legacy branch); `contactPool` sheen always toward +Z, pool at
y=0 on stairs/water, fox pool rotates inside `fox.root`; moon shadow box ±6 m
at stage origin, moon intensity .8 indoors after F3720; bridge world + lantern
lights + `magicFar` live on every stage; splash pattern transplanted by
`envX` onto passage/door floors; floodwater/puddles static (A-20); clouds
teleport on `(t % 60)` (A-14); `M()` makes nearly everything cast+receive
shadow (A-15); ad-hoc `renderOrder` (A-25).

---

## 2. Materials system

### 2.1 Environment map (A-11) — the one structural fix

Generate **three** small PMREM environments at startup from procedural
equirect canvas textures (reuse `ctex`; no external assets, single-file rule):

| Env | Used on stages | Painting recipe (1024×512 canvas) |
|---|---|---|
| `envNight` | B, U, P, D-exterior | Vertical gradient matching `skyTex` stops (`#03050c→#16264a→#2a4068` horizon→`#05080f` floor); one bright cool disc (moon, upper right, `#dfeaff`, small + halo); 4–6 dim warm blobs low on horizon (lantern/castle windows, `#ffb45e` at ≤35% alpha); faint violet smudge right-of-centre ≤15% (castle/Lucien side, must not tint Kael). |
| `envWarm` | M | Sky `#5f8fc4→#a8c4dd→#f2d3a0→#f7c98a`; one large warm sun disc + halo upper right; warm ground bounce lower third. |
| `envChamber` | D with f>3720 | Near-black blue-grey (`#04060e`→`#0a1220`); one pale-blue vertical slit (door gap) and one faint pale-blue blob centre (crystal, ≤20% — pulse is carried by `crystalLight`, not env). |

Implementation rules:

- `tex.mapping = THREE.EquirectangularReflectionMapping`;
  `var pmrem = new THREE.PMREMGenerator(renderer);`
  `envRT = pmrem.fromEquirectangular(tex)`; store `envRT.texture` per env;
  dispose PMREM + source textures after generation.
- `applyEnv` sets `scene.environment = envFor(stage, f)`. Swap only when the
  stage/env actually changes (cache last key) to avoid needless program churn.
- **Do not** use `scene.environmentIntensity` / `scene.backgroundIntensity`
  (three version in the bundle is unrecorded, A-17). Control strength per
  material via `envMapIntensity` only.
- **Fallback (mandatory):** wrap generation in try/catch. On failure set
  `scene.environment = null` and cap every material's metalness at .35 via the
  `std()` clamp below, so metals never render black. Log once to console.
- Because `scene.environment` lights **every** `MeshStandardMaterial`
  including characters, defaults must be conservative (next section) or faces/
  costumes wash out and identity (Wave 2 lock) drifts. Verify at F240/F600/
  F1800 against pre-wave stills; character brightness change must come from
  the rig in §4, not env bleed.

### 2.2 `std()` / `cmat()` defaults and the wetness model

Extend `std(color, rough, extra)` (874) — same signature — to inject defaults
when `extra` omits them: `metalness: 0`, `envMapIntensity: .22`. Extend
`cmat()` (1417) similarly with `envMapIntensity: .16` (rim term already
separates silhouettes; characters are mostly cloth/skin/hair = dielectric).
Explicit `extra` values always win. No other call-site signature changes.

**Wetness is a material table, not a shader.** Every surface picks one row;
implementer replaces ad-hoc roughness/metalness literals in set builders with
these values (character materials keep Wave 2 values except the env default):

| Surface | roughness | metalness | envMapIntensity | Notes |
|---|---:|---:|---:|---|
| Dry stone (castle, memory walls) | .92 | 0 | .15 | `castleTex`/`bridgeTex` map |
| Damp stone (arch walls, piers, facade) | .62 | 0 | .35 | + bump (below) |
| Wet slab / wet ground | .30 | 0 | .85 | remove fake metalness .06–.08 (`slabMat`, `wetGroundMat`, chamber floor) |
| Puddle | .06 | 0 | 1.35 | transparent .9, colour `0x2c4066`; remove metalness .12 |
| Floodwater | .10 | 0 | 1.15 | transparent .88; remove metalness .18 |
| River (chasm) | .16 | 0 | .9 | remove metalness .15 |
| Wet wood (branches, stall posts) | .55 | 0 | .3 | dry wood .85/.15 |
| Iron (lantern cage, chains) | .40 | .85 | 1.0 | keep current .82–.85, now actually reflecting |
| Gold/silver ornament | .28 | .9 | .8 | existing .85–.94 acceptable, env now present |
| Crystal | .12 | 0 | 1.2 | dielectric: change metalness .25→0, keep flatShading + emissive pulse |
| Cloth/skin/hair (cast) | per Wave 2 | 0 (gems .25) | .16 | via `cmat` default |
| Ribbon | .5 | 0 | .25 | §3.3 identity lock; emissive ≤ .25, it is cloth, not magic |

Rules: **metalness > 0 only for real metal** (iron, gold, silver, buckles,
clasps). Stone/water/cloth/crystal are dielectrics — their reflections come
from envMap + low roughness, never metalness. Roughness below .2 only for
standing water/puddle/crystal/gems.

**Bump detail:** clone `bridgeTex`/`slabTex` once each as bump maps
(`tex.clone()`, `colorSpace = THREE.NoColorSpace`, `needsUpdate = true`) and
apply `bumpMap` + `bumpScale: .02` (damp stone) / `.012` (wet slab) on
`stoneMat`, `stoneDarkMat`, `wetGroundMat`, `slabMat`, floodwater (`.006`,
animated offset §6.3). No normal maps, no new painted textures required.
Watch texture-unit cost: map+bump+env is fine; do not add bump to character
materials in this wave.

### 2.3 Transparency / renderOrder policy (A-25)

One table, applied everywhere; `depthWrite:false` for all additive/alpha
decals; alphaTest cutout preferred over blending where edges are hard
(hair falls already `.14`, keep):

| renderOrder | Class |
|---:|---|
| 0 | opaque (default) |
| 1 | water surfaces (floodwater, puddles), contact-pool dark blob, AO decals |
| 2 | sheen streaks, floor spill, inlay ring, overskirt/panels (existing) |
| 3 | face plate (existing), door carving, volumetric shafts (§3.5) |
| 4 | splash/ripple rings, drip streaks |
| 5 | burst rings/points, event ripples |
| 6 | glow sprites (lantern halo, fox/door/crystal glow, aura) — set in `glowSprite()` |
| 7 | dust/motes/magic points |
| 8 | rain (existing) |

`glowSprite()` (698) gains `s.renderOrder = 6`. Sprites keep `fog:false`
only for moon/lantern core; distant glows (castle rose/gate, city lamps)
should take fog so depth reads — set `fog:true` there via a new optional
4th-arg-compatible flag object or post-set `sprite.material.fog = true` at
call site (do not break the `glowSprite(color,sx,sy,opacity)` signature).

---

## 3. Per-set upgrade plan

Coordinates below are set-local (add `STG` offset for world). Camera/track
positions are Wave 5's; **do not move set footprints, door hinge, crystal,
marker, stair, or actor anchor geometry** — upgrades are dressing, materials,
light and VFX inside existing volumes. Screen geography per shot list:
bridge L→castle R/deep; under-bridge journey L→R; passage→door→chamber deep;
memory mirrors bridge (Kael L, Elara R).

### 3.1 B — Moon Bridge (F1–960, 1131–1370, 2761–2880)

Extend `buildBridge()`, `buildCastle()`, `buildLantern()`, `ridge()`, cloud
IIFE; replace sheen placement logic; keep `PUDDLES` coordinates (splash,
bursts, F960/F1131 composition depend on them).

- **Architecture:** keep deck (30×6.4), arched flanks (extruded, 6 arches),
  piers, balustrade (far rail z=-1.68 full length; near rail z=3.0 with the
  existing centre gap for the dolly). Add: (a) end gate-piers at x=±9.6 on
  both rails (reuse `pillar()` at scale 1.35 + orb) so the bridge reads as
  entering/exiting somewhere in the B07 empty-bridge EWS; (b) carved
  medallions on far-rail pillars: torus ring (r=.16, tube .025) + recessed
  disc with a crescent-moon canvas motif, damp-stone mat, one shared geometry,
  instanced or merged — ≤1 extra draw call; (c) arch rib + keystone strip on
  the camera-side flank (`flankMesh` z=3.1) so B07 crane sees structure, not a
  flat extrusion; (d) drainage channel: dark wet strip (roughness .18) along
  each rail base, catching lantern streaks.
- **Wet stone / puddles:** slabs keep instancing + per-instance HSL tone;
  apply §2.2 wet-slab row + bump. Puddles keep shapes/positions, §2.2 puddle
  row. **Sheen re-aim:** replace the 3 fixed `sheen()` planes with authored
  streaks anchored at their sources — moon streak at (0.35, z .7), lantern
  streaks under x=±3.45 — whose length/opacity are pure functions of camera
  position each frame in `updateScene`: stretch toward camera azimuth,
  opacity `base * clamp(1 - |camX - srcX|/6, .25, 1)`. Deterministic (camera
  is a function of f). Violet streak under Lucien: reuse his pool sheen
  (§4.3), opacity from `aura` track — reflection blooms at B05 hand-meet,
  drains as couple leaves B06, gone B07 (shot list). No violet streak may
  appear under Kael.
- **Railings/carvings:** balusters stay instanced; top rail wet row
  (roughness .26, env .9). Orb finials env .8. Medallions as above; no
  emissive carving on bridge (pale-blue carving is door-only).
- **Lanterns (warm retune):** `buildLantern(x,z,phase,lit)` keeps geometry
  (lathe base, scroll braces, hex cage). Change: `flameTex` repainted warm
  (white core → `#ffd9a0` → `#ff9a3c` → transparent) or add `flameWarmTex`
  and use it here + passage/door lamps; glass `0xffb45e` opacity .28; core
  glow `0xffe2b0`, halo `0xff9a3c`, halo2 `0xb35c1e`; tip emissive warm;
  lit light `0xffa64d`, intensity ~15, distance 11, decay 2 (was blue 17/12).
  Flicker/lean in `updateScene` driven by shared `windAt(f)` (§6.1) so flame
  lean, rain slant and (memory) bunting agree. Only the two inner lanterns
  (±3.45) carry real lights; outer pair (±6.9) emissive+glow only.
- **Fog/mist:** `FogExp2` density .0115 keep; add 3 large soft mist sprites
  over the chasm/river (y≈-3.5, z -6..-14, opacity .18–.28, cloudTex, fog
  colour) + keep castle-crag mist (9 sprites). Mist drifts with `windAt`
  phase, wrap modulo field width (§8) — no teleport.
- **Layered rain:** §6.1. Foreground layer must not veil faces in CU beats
  (B03/B04): foreground opacity scales down when camera z < 4.2 (pure
  function of camTrack) to ≤40% — rain bokeh, not a curtain.
- **Castle/sky:** keep; windows instanced warm/cool mix keep (warm majority);
  rose window violet keep (distant, restrained); `magicFar` 90 pts: size
  .34→.26, opacity cap .6, only stage B (§7). Clouds: seamless wrap (§8),
  moon glow keep. Thunder grade flashes F792/F804 keep (visual only).
- **Watcher beat (2761–2880):** watcher stands at (2.72, 0, -1.92) behind
  far rail; ensure a pillar actually occludes him — far pillars sit at
  x = -9.6 + 2.4k (…, 2.4, 4.8…), so add/align one pillar at x=2.55 or move
  watcher anchor behind x=2.4 pillar (coordinate with Wave 3/5; env side
  guarantees the pillar + a lantern rim source nearby). Backlit rain + rim
  only; eyes ≤ .5 opacity, never a face.

### 3.2 U — Under-bridge (F1371–2760)

Extend `buildUnder()`, `branch()`, `rocks()`; replace drip system (§6.4);
keep stair (11 steps from (-4.9,2.42) descending +x), arch wall, marker at
(2.75,0,-.85), `trapBranch` pivot (-.15,.1,.32).

- **Arches:** 3-arch wall (19×6.4, arches 3.4/4.4/3.4 wide) + piers + deck
  above keep. Add: arch intrados darkening — inner arch band geometry or
  AO decal planes (§4.3) inside each arch mouth; voussoir ring (torus arc
  segments, damp stone) on centre arch; hanging moss/weed strands from arch
  crowns (instanced thin cones/planes, dark green, ≤60 instances, 1 draw);
  waterline stain band on piers (dark gradient decal plane, y 0–.5).
- **Floodwater reflections:** water plane (15×6.4 at y=.028) gets §2.2 row +
  animated bump offset + 2 authored streak decals: moon-shaft streak under
  centre arch, warm lantern-spill streak from stair side (motivated: bridge
  lantern above). Fox pale-blue reflection: small streak decal parented to
  fox pool, opacity = fox glow (light is fox's; Kael gets spill only).
  Ripples: §6.2 event rings (kneel, branch lift, paw, flinch, footsteps).
- **Debris/branches:** `branch()` gains bark texture (reuse `woodDarkMat` +
  bump clone) and wet row on the trapping branch; add instanced debris:
  twigs/leaves/stones scattered in floodwater (≤120 instances, 1–2 draws,
  seeded, avoiding actor paths x -2..3, z -.5..1 acting area centre).
  Branch resting position after F1820 is continuity-locked — do not move.
- **Inscription marker:** keep painted `inscTex` (heart-in-ring + runes +
  moss). Add moss-particle burst when Kael brushes it (F2521–2585, §6.5);
  `inscriptionGlow` pale-blue opacity track keep (≤.4) — atmospheric, the
  symbols do not "activate"; no light source added here.
- **Stair:** wet-slab row on treads, drip line along parapet, warm spill
  decal at stair top fading down (bridge lantern motivation), hand-height
  wall sheen strip where Kael's hand slides (B12).
- **Rain:** no open rain under arch. Rain curtain only at stair mouth /
  arch edges (§6.1 counts), drips from arch crowns (§6.4), splash rings in
  floodwater + on stair treads (§6.2). Distant lantern spill + moon shaft
  are the motivated sources; interior stays dim blue (B13–B23).

### 3.3 M — Warm memory market (F961–1130)

Extend `buildMemory()`, `stall()`; keep backdrop/sun, building row, ribbon
anchor animation in `updateEpisode` (1041–1130). No rain, no splash, no
violet, no pale blue.

- **Awnings/props:** stalls keep striped awnings (red/teal/ochre) + scalloped
  flap edge (alphaTest canvas edge or instanced half-discs); awning cloth
  roughness .9, slight translucency fake: emissive warm ≤.08 on underside
  material clone. Goods: replace per-ball meshes (14/crate × ~10 crates =
  ~140 draws, A-15) with one `InstancedMesh` per goods colour (shared sphere
  geo via `ball()` geometry cache) — target memory set ≤160 draws total.
  Add: hanging sign boards, stacked bowls/jars (lathe), fabric bolts (rolled
  cylinders) as dressing at stall ends; barrels/crates keep + AO decals.
- **Grading:** warm key (§4.2), `envWarm`, fog warm haze density .0075,
  grade warm wash keep; memory drain F1080–1130 must now lerp **all** env
  values (bg, fog colour/density, hemi colour/intensity, key colour/
  intensity, exposure, envMap swap at dissolve midpoint under fade) from
  memory config to bridge config — fixing the partial lerp (A-19 env half;
  fade peak itself is Wave 5). Rain streaks bleed in over F1100–1130 at
  ≤20% opacity before the cut (shot B10-S1), splash still off until bridge.
- **Ribbon identity lock:** handmade **blue** ribbon (`0x4a7fc9`, loops +
  tails + knot, existing geometry) — same design/colour every appearance,
  memory only (F1041–1130), never worn by Kael/Elara in present day, never
  glowing (emissiveIntensity .5→.22, §2.2). Add stitch detail via small
  canvas texture (dashed edge stitch) so the B09-S3 CU reads handmade.
  Size check: loops span ~.19 m — readable at CU distance; do not enlarge
  into a bow prop.
- **Atmosphere:** warm dust motes (§6.5, 120 pts), bunting/paper lanterns
  sway with `windAt(f)` at low amplitude, tree canopy keep; soft contrast —
  no deep vignette (grade `deep=.25` keep).

### 3.4 P — Passage (F2881–3120)

Extend `buildPassage()`; keep 6-arch wall (24×5.2), battlements, foreground
piers (parallax), rooftops/city lights beyond.

- **Perspective:** add ceiling vault ribs (torus arcs spanning wall→fg piers
  every 3.6 m, damp stone) so the passage reads as a covered way, not a wall
  with sticks; floor centre drainage channel (wet strip, roughness .15)
  running L→R leading the eye to the door; repeat medallion carvings
  (bridge motif, worn) on fg piers; arch-mouth AO decals like §3.2.
- **Practicals/city lights:** 5 wall lamps retuned warm amber (glow + cage
  emissive), **one** real point light total for the passage (fixed at
  x=0 lamp, warm, distance 9) — the rest are emissive/glow only. City-light
  points beyond wall: warm `0xffc478` keep, count 90, size .09, opacity .8;
  rooftops keep silhouetted. No blue lamps remain.
- **Drips/wet:** drip sources from vault ribs + arch crowns (§6.4, 110);
  puddle list for passage floor (6 authored ellipses along channel) driving
  splash rings (§6.2); reduced rain (§6.1) only near arch openings —
  implement as rain volume z compressed to wall side (existing `rz` trick)
  + count scale.
- Journey continuity: L→R travel, fg pillars wipe frame (Wave 5 camera);
  env must not place dressing in the walk lane (z -.5..1.5, x -6..6 clear
  except channel/puddles).

### 3.5 D — Sealed door + chamber (F3121–4320)

Extend `buildDoor()`; keep facade footprint, `stoneDoor` hinge at
(-1.06,0,-1.95), door slab 2.12×3.84, chamber pillars x=±3.6,
z=-4.6..-15.6, dais/crystal at (0,3.05,-10.2). Monumental scale is achieved
by dressing + light + darkness, not by moving anchors (tracks depend on them).

- **Door exterior:** facade 15×7.2 keep; add flanking tower stubs + taller
  pediment extension above frame line, buttress fins, carved medallions +
  worn royal-mage ring motif repeated faintly on facade (painted, matte —
  only the door carving lights up); steps keep + wet row + puddle/splash on
  forecourt (§6.2); city backdrop behind camera lamps retuned warm.
  `doorTex` seal keep (rings/crown/heart, faded violet thread ≤ existing —
  it is old paint, not Lucien's light; do not brighten).
- **Carving trace (B30):** replace whole-ring opacity fade with a **trace**:
  `doorCarving` rings built as arc segments (e.g. 48-segment torus with
  `geometry.setDrawRange` driven by carve progress, or 24 small emissive
  beads revealed sequentially) so a thin pale-blue line travels one carving
  F3495–3575, then seam lights, then spill. Deterministic from existing
  `carve` K-track in `updateEpisode`. Light originates in door only.
- **Chamber scale:** add ceiling: dark vault plane/beams at y≈8.6 spanning
  pillars (silhouette only), back-wall arch niches (3, AO-dark, one behind
  crystal framing the B35 shadow), floor inlay: keep ring + add 2 larger
  concentric worn rings (opacity ≤.1 unlit) + radial seam lines; pillar
  bases/capitals keep + AO decals; broken chains keep (iron row §2.2) +
  2 more chain stubs from ceiling. Foreground pillar silhouettes near
  threshold (x=±3.6, z=-4.6 pair already) must stay near-black — they frame
  Kael small at threshold (B32/B34).
- **Suspended crystal:** main octahedron + 9 shards keep; §2.2 crystal row;
  slow rotation/bob keep (`f*.004`, sin bob — deterministic); shards get
  individual slow orbit offsets (seeded phase, radius ±.05) so pulse light
  catches moving facets; core/glow sprites keep, opacity from `pulse`
  K-track (one pulse B34, second B35, dark B36 — count locked by shot list).
- **Volumetric-feel (fake, no volumetrics):** (a) door-slit shaft: additive
  tapered plane pair from door gap into chamber, opacity from door-open
  track, pale blue, renderOrder 3; (b) crystal shaft: 2 crossed additive
  cones (open, gradient alpha texture `streakTex` rotated) from crystal
  down to dais, opacity = pulse×.18; (c) dust (§6.5) brightens with pulse
  (existing `chamberDust` opacity coupling). Shafts must not read as solid
  geometry at CU — opacity caps are hard limits.
- **Deep shadow:** chamber config (§4.2): hemi .35, key = door spill only,
  envChamber, fog density .02, grade vignette deep=1. Crystal unlit =
  silhouette with faint env facet glints. Kael/fox at threshold rimmed by
  door spill from behind; faces readable via spill + fox glow, **not** via
  a camera fill. B36: crystal dark, only door rim remains, F4319 last image,
  F4320 black (grade).

---

## 4. Lighting rig

### 4.1 Budget and what gets deleted

Active = `visible` through ancestors (three.js excludes invisible subtrees
from light collection; grouping in §7 therefore also culls lights — verify
with the stats hook, §9). Budget: **≤8 active, ≤3 point, 1 shadow caster.**

Delete/retire:
- `faceKey` directional (camera-following) — remove creation + all placement
  code in `updateEpisode`/`updateScene`.
- `charFill` point (camera-following) — remove likewise.
- Per-head `faceFill` point in `makeHead` (2112) — remove (face plate is
  unlit `MeshBasicMaterial`; skull/hair get stage key + rimify). This is the
  single biggest shader saving on bridge (3 lights).
- Lucien `palmLight` point — remove; palm glow sprite + emissive gem carry
  it. Keep `lucien.rim` point (violet rim is his signature).
- `fill` directional — keep but make it a **fixed per-stage fill** (position
  from stage table, never camera).

Keep/repurpose: `hemi`, `moonLight` (stage key + only shadow), `fill`,
2 lantern points (bridge), `lucien.rim`, `fox.light`, `doorLight`,
`crystalLight`, + 1 passage lamp point (new, §3.4). Resulting maxima:
B = hemi+key+fill+2 lantern+lucien.rim = **6**; M = **3**; U = hemi+key+fill+
fox = **4**; P = **5**; D-ext = hemi+key+fill+door+fox = **5**;
D-chamber = hemi+key(spill)+crystal+fox = **4** (fill off indoors).
Toggling light count recompiles programs at stage cuts — acceptable under
fades; optionally prewarm by `renderer.compile(scene,camera)` once per stage
visibility combo at startup behind the veil (only if it does not delay first
frame measurably; measure, don't assume).

Shadow: `moonLight.castShadow`, map 1024 (2048 only if QA frame budget
allows on GPU; SOFT has shadows off entirely — A-01, look must not depend on
shadows alone, §4.3). Per-stage shadow camera in `applyEnv` table:
B ±7/±7, M ±6, U ±6.5, P ±7, D ±6, chamber ±5 centred on threshold→crystal
axis; `bias -0.0004`, `normalBias .02` (add — acne on slabs/arches),
`radius 4` keep. Key position/target per stage (fixed, motivated):
B moon (3.5,9,-5.5)→origin; M sun (7,9,3.5); U shaft (2,9,-6) through centre
arch; P moon (3.5,9,-5.5); D-ext moon same; chamber door spill: position at
door gap (DX, 2.6, -1.6) target (DX,1.2,-8) — light rakes in from behind
Kael. `moonLight.intensity` indoors is spill intensity, not ".8 moon through
the roof" (A-11).

Caster policy: traverse each set group after build; default
`castShadow=false, receiveShadow=true` for set dressing; whitelist casters:
balustrade rails+pillars, arch walls, stall awnings+posts, passage fg piers,
door facade+slab, chamber pillars+dais, marker, trapBranch. Instanced slabs/
balusters/pines/windows: receive only (balusters currently cast — turn off).
Characters keep Wave 2 flags. Implement via `shadowFlags(root, castList)`
helper + `userData.keepShadow` marks at build time; do not change `M()`
defaults globally (character builders rely on them).

### 4.2 Per-stage rig table (replaces `applyEnv` cfg)

`applyEnv(f)` becomes table-driven from one `ENV` object; values below are
starting points to tune against §9 stills, but structure/counts are fixed.
Exposure = `renderer.toneMappingExposure` (ACES). Hemi colours: sky/ground.

| Stage | bg / fog (density) | hemi (sky,ground,I) | key `moonLight` (colour,I) | fill (colour,I) | practicals / magic points | env | exposure | rain |
|---|---|---|---|---|---|---|---:|---:|
| B bridge | `0x0a1226` / `0x141f3a` (.0115) | `0x879ec8,0x1a2132`, .85 | `0xc4d6f8`, 2.6 moon | `0x6d84b4`, .55 fixed (-4,3.5,7) | 2 lantern warm 15; lucien.rim violet ≤8.5·aura | night | 1.42 | 1 |
| M memory | `0xe9c294` / `0xe6bf92` (.0075) | `0xffe0b8,0x8a6a4e`, 1.1 | `0xffdcae`, 3.2 sun | `0xa8c4dd`, .5 | none (paper lanterns emissive) | warm | 1.18 | 0 |
| U under | `0x070d1a` / `0x0e1830` (.015) | `0x5f76a6,0x0e1424`, .6 | `0xb9cdf2`, 1.9 shaft | `0x54688f`, .45 | fox pale ≤7.5·glow | night | 1.50 | curtain only |
| P passage | `0x090f20` / `0x121c36` (.013) | `0x6d84b4,0x121a2e`, .65 | `0xc4d6f8`, 2.2 | `0x54688f`, .5 | 1 lamp warm 9; fox | night | 1.46 | .45 |
| D door ext | `0x080d1a` / `0x101a32` (.014) | `0x6d84b4,0x121a2e`, .65 | `0xc4d6f8`, 2.2 | `0x54688f`, .5 | door pale carve·10+open·5; fox | night | 1.48 | .6 |
| D chamber f>3720 | `0x04060e` / `0x070c18` (.02) | `0x2c3c62,0x05080f`, .35 | `0x8fd0ff`, 1.6 door spill | off | crystal pale 2.5+pulse·60; fox dim | chamber | 1.55 | 0 |

Colour-language checks: bridge = cool key/fill + warm practicals (contrast
is the look); violet appears only via Lucien rim/aura/particles/pool sheen
+ distant castle rose/magicFar; pale blue only fox/door/crystal (+ moonlit
stone is desaturated blue-grey, not saturated pale blue — keep key colour
`0xc4d6f8`, do not push toward cyan). Memory drain lerps M→B rows (§3.3).
Grade washes in `drawGrade` keep, retuned only if stills demand: cold wash
`.05`, memory warm `.09`, thunder, vignette depths (M .25 / night .62 /
chamber 1).

Face readability without camera fills: face plate is unlit; skull/hair/cloth
get key+fill+rimify+env. If CU stills (F300/F420) read too dark, raise stage
`fill` or hemi — **never** reintroduce a camera-following light (Wave 5
reverses would relight faces, shot-list gap 6).

### 4.3 Contact shadows & AO fakes

Rework `contactPool(color,w,op)` (2345), same signature/return
(`Group` + `userData.sheen`):

- Dark blob: two stacked radial planes keep, opacity .78/.8, renderOrder 1.
- Sheen child: streak plane whose yaw is set per stage toward the dominant
  practical (bridge: nearest lantern azimuth; under: stair/shaft; passage:
  lamp; door: door glow; chamber: crystal/door axis; memory: sun) — store
  `pool.userData.sheenYaw` set in `applyEnv` for visible pools, instead of
  fixed +Z. Lucien sheen colour violet, fox/Kael/Elara sheen warm/cool per
  stage, Kael sheen never violet/pale-blue saturated.
- Ground height: pool Y from stage ground table — B/M/P/D-ext 0, U floodwater
  .03 (stone .0 where x<-3 stair base), chamber floor .02, door steps by
  step index if Kael stands on them. `poseBody` pool placement (3895) reads
  `envGroundY(x,z,stage)` helper (new, pure). Kneel/knees: pool scale
  widens ×1.25 and darkens (pure function of pose `kneel/knees`).
- Fox pool: move out of `fox.root` to scene-level (add `pool` to fox return
  object — additive API), positioned in `poseFox` at fox x/z, y=water .035,
  no yaw inheritance (A-18).
- AO decals: shared radial-gradient black plane (`aoDecal(w,d,op)`, glowTex,
  renderOrder 1) placed at: arch mouths (U/P/D), wall bases, stall/barrel/
  crate bases (M), pillar bases (B/D), marker base, dais edge, branch
  resting spot, building fronts (M). Static, baked at build; ≤40 planes
  total, merged geometry where trivial. This is the shadow look on SOFT/CI
  where shadow maps are off — sets must read grounded with shadows disabled.

---

## 5. (Reserved — camera is Wave 5; env must not assume new framings)

Wave 4 stills are judged at current `camTrack` framings. Sheen/AO/shaft
placement uses set geography, not shot-specific hacks, so Wave 5 cuts/lenses
do not invalidate it. F120 hand / F240 hands-not-touching / F960=F1131 /
F4319/F4320 locks are composition locks — env changes must not move actors,
anchors, or occlude hands/faces at those frames.

---

## 6. VFX system

All systems: seeded `rng(seed)` at build, per-frame state = f(frame, seed
data). Counts are **active-instance budgets**; use `mesh.count` to scale
instanced systems per stage instead of rebuilding.

### 6.1 Rain + wind

Keep `rainLayer()` instanced planes + `rainTex`. Add `windAt(f)` pure
function: `slant = .165 + sin(f*.1)*.028 + sin(f*.023+1.7)*.02` (gusts),
shared by rain rotation/offset, lantern flame lean, bunting sway, mist drift.
Layer counts (near/mid/far = current 420/1050/1500 order by z):

| Stage | far | mid | near | Notes |
|---|---:|---:|---:|---|
| B | 1500 | 1050 | 420 | full storm; near opacity dip in CU (§3.1) |
| M | 0 | 0 | 0 | bleed-in ≤20% F1100–1130 uses mid layer only, count 300 |
| U | 0 | 260 curtain | 0 | volume compressed to stair/arch mouths (x -6..-3 + arch crowns), z scale .45 |
| P | 700 | 500 | 160 | z scale .5, near arch side |
| D-ext | 900 | 650 | 240 | z scale .32 |
| D-chamber | 0 | 0 | 0 | |

Implement per-stage `{counts, opacityScale, zScale, xOffset}` in `ENV`
table; `applyEnv` sets `mesh.count`, material opacity, position/scale.
Matrix update in `updateScene` only for visible layers and only `count`
instances (A-04). Rain colour cool `0x9db9e2..0xd8e9ff` keep; warm tint
near lanterns is faked by lantern halo, not per-instance colour.

### 6.2 Splashes, ripples, bursts (correct per set)

Replace transplant logic: precompute `SPLASH_SETS = {B:[…], U:[…], P:[…],
D:[…]}` (each entry `{x,y,z,p,s,rate}` set-local), one shared
`splashMesh` (300 ring instances) whose data source + group offset switch
per stage in `applyEnv`. M/chamber: hidden.

- B: current 300 (55% in `PUDDLES`, rest deck), y=.02.
- U: 220 in floodwater ellipse (x -4..4.5, z -.8..2.2, y=.04) + 40 on stair
  treads (y = tread height), rate slower (drips, not storm).
- P: 180 in authored passage puddles + channel, y=.02.
- D: 200 forecourt/steps puddles, y=.02 (steps by height).
Ring cycle/colour logic in `updateScene` keep; add slight ellipse stretch
along wind slant on B.

**Event ripples:** generalise `BURSTS`/`burstRings` into `EVENT_RIPPLES`
table `{at, x, z, y, big, stage}` + pooled rings (12) and burst points
(existing 6×34). Required events (coords read from actor tracks at those
frames by implementer; frames from shot list): Elara/Lucien footsteps B06
(~F630/F675), Kael descent steps B12 (~F1340/F1390, stair/under), kneel B14
(~F1600), branch lift/set-down (F1760/F1810, big), fox flinch splash
(~F1830), bandage settle (F2140, small), fox lead steps B21/B25 (~F2450/
F2920), passage footsteps B26 (~F3030/F3090), door dust ring on first
opening (F3670, on stone, dust colour not water). Existing 6 bridge bursts
keep. No ripple without a contact cause; no footstep bursts in memory
(dry) or chamber (dust only).

### 6.3 Water motion

Floodwater + puddles: bump-map offset `offset.set((f%240)/240*.05, …)` pure
function of f (wrap-safe), plus sheen streak opacity micro-flicker
`1+sin(f*.31+phase)*.06`. No vertex waves, no shader chunk injection
(rimify fragility A-27 is enough). River: same treatment, slower.

### 6.4 Drips (replace `dustPoints`-as-drips)

New `dripSystem(sources, seed)` : instanced thin stretched planes
(`rainTex`, additive, renderOrder 4) falling from authored source points
(arch crowns, vault ribs, parapet, facade) to floor/water, each with cycle
`phase/rate` seeded; landing ring reuses splash pool entries at source x/z.
Counts: U 90, P 110, D-ext 40 (facade), B 0 (rain covers it), M/chamber 0.
Named `"drips"` lookup in `updateEpisode` replaced by direct refs
`underDrips/passageDrips/doorDrips` updated only when stage active.
`dustPoints/driftDust` remain for dust/motes/city lights only.

### 6.5 Dust, motes, moss

- Chamber dust 420 keep, opacity `.13+pulse*.55`, drift keep; size .045.
- Door dust 170 keep, opacity track keep (burst at carving/opening).
- Memory motes: new `dustPoints(120, seed, …)` warm `0xffd9a0`, opacity .35,
  slow drift, stage M only.
- Inscription moss: 60-pt burst, age from F2521, gravity fall, green-grey,
  one-shot pure function of f (like `burstPts`).
- Under/passage ambient dust: ≤80 pts each, very dim, only in light shaft
  volume. Total dust active ≤ 600 any frame.

### 6.6 Magical particles (restrained)

- `magicFar` violet distant: 90 keep, B only, §3.1 caps. It is castle-side
  ambience, never around Kael.
- Lucien particles 170 rising violet keep, opacity from aura, B only
  (he exists only there). Cap .95 keep; size unchanged.
- Fox pulse: **no particles** — glow sprites + point light + water streak.
- Door carving: trace + dust only, no sparkles. Crystal: dust + shafts +
  glow only. Kael: nothing, ever (`poseKaelG` palmGlow=0 invariant keep;
  legacy F112–120 palm glow is lantern reflection — retune colour warm to
  match new lanterns so it cannot read as magic).

### 6.7 Fog layers

`FogExp2` per §4.2 + sprite layers: bridge chasm mist (§3.1), under-arch
mist band (2 sprites, opacity .14), passage depth haze (2, .12), chamber
none (dust+shafts instead), memory warm haze (1, .1). Mist sprites use
cloudTex, fog-colour tint, depthWrite false, renderOrder 2, drift+wrap §8.

---

## 7. Stage culling, visibility, budgets

### 7.1 Grouping (A-12)

Create `bridgeSet` group; **every** bridge-world builder adds to it instead
of `scene`: sky/moon/glows/clouds (or `skySet` child), ridges, castle,
`magicFar.pts`, bridge, lanterns. Rain/splash/bursts become `weatherSet`
(scene-level, stage-configured per §6 — they serve multiple stages).
Characters/pools/ribbon/watcher/chamberShadow stay scene-level (posed in
world coords). `applyEnv` sets exactly one of
`bridgeSet/memorySet/underSet/passageSet/doorSet` visible (watcher beat =
bridgeSet), sky/moon/clouds visible only B/P/D-ext as today, weather per
§6 tables. Lantern flicker, `magicFar` drift, cloud drift update **only**
when their set is visible (move those blocks in `updateScene` under stage
guards). `envX` remains for weather/sky offset + light placement; splash no
longer uses it as a transplant (§6.2 data is set-local + group offset).

Frustum culling: default true everywhere; `frustumCulled=false` only on
active rain/splash/points whose bounds span the set (existing rain/splash/
points). Instanced meshes (slabs, balusters, pines, windows, goods, debris)
get computed bounding spheres (`geometry.computeBoundingSphere()` +
instance spread accounted by generous manual `mesh.frustumCulled=false`
only if bounds wrong — prefer correct bounds, test at EWS frames).

### 7.2 Budgets (verify §9; QA doc §7 ceilings: ≤600 draws, ≤1.5M tris)

| Stage | Set draw calls ≤ | Active particles ≤ | Active lights ≤ | CPU matrix updates/frame ≤ |
|---|---:|---:|---:|---:|
| B | 220 (+cast) | 4200 (rain 2970+splash 300+magic 90+lucien 170+bursts 204) | 6 | 3300 |
| M | 160 (+cast) | 300 (motes 120+bunting) | 3 | 200 |
| U | 120 (+cast) | 700 (curtain 260+splash 260+drips 90+dust 80) | 4 | 650 |
| P | 110 (+cast) | 1900 (rain 1360+splash 180+drips 110+city 90+fox) | 5 | 1700 |
| D-ext | 150 (+cast) | 2100 (rain 1790+splash 200+drips 40+dust 170) | 5 | 2100 |
| D-chamber | 130 (+cast) | 700 (chamber dust 420+door dust 170) | 4 | 600 |

Memory goods instancing (§3.3) and caster whitelist (§4.1) are required to
hit these; if a set exceeds budget, instance/merge dressing before cutting
story geometry. No per-frame allocations in weather/VFX updates (reuse
`dummy3/tmpCol` pattern).

---

## 8. Determinism contract (A-14, env portion)

- Every env/VFX value is a pure function of integer `f` (+ seeded build
  data): rain/splash/drip cycles from `(f-1)/FPS`, flicker/wind from sin
  sums of f, texture offsets from `f % period`, sheen aim from camTrack(f),
  env/light/fog from stage table + authored K-tracks (carve/pulse/open).
- Clouds/mist wrap seamlessly: `x = envX + mod(x0 + t*v*2.4 + 52, 104) - 52`
  (field width 104) — no `(t % 60)` teleport; sprite pairs (body+belly)
  share x0/v so they wrap together.
- Hidden-state rule: any env prop written only while visible (door, crystal,
  watcher eyes, inscription glow, lanterns) must be **recomputed from f on
  the first visible frame** — since all are K-track/sin functions, simply
  evaluate them whenever stage matches, never accumulate. Seeking
  F4320→F1→F2881→F120 must reproduce direct-seek stills exactly (pose/env;
  pixel identity across GPU/SOFT is explicitly not promised, A-01/A-14).
- Seeds: reuse existing `rng(seed)` values when extending a system; new
  systems take new documented seeds (drips U 551/P 567/D 591, debris 512,
  motes 301, moss 541 — or implementer's, recorded in code comment).

---

## 9. Verification

Stills via existing `exportPNG` (1920×1080) + stats. Implementer adds (or
QA seat adds) read-only `window.__bwmStats()` returning
`renderer.info.render.{calls,triangles}`, active light count by type
(traverse scene, count visible lights), stage, env key — QA doc §7 already
calls for this hook; Wave 4 must not ship budgets unverified.

**Frame set (minimum):** F1, F120, F240, F600, F720, F840, F960, F1040
(ribbon), F1080, F1131 (=F960 comp), F1320, F1371, F1500, F1630, F1760,
F1800, F2040 (failed spell: no light on Kael), F2160, F2280, F2340 (fox
pulse local), F2585 (inscription), F2760, F2880 (watcher occluded),
F3000, F3120, F3240, F3480 (markings dark), F3545 (carve trace mid),
F3670 (gap), F3720, F3840 (chamber reveal, crystal unlit), F3960, F4080
(pulse 1 end), F4145 (shadow peak), F4200, F4260 (crystal dark), F4319,
F4320 (black). Plus boundary pairs F960/961, F1130/1131, F1370/1371,
F2760/2761, F2880/2881, F3120/3121, F3720/3721 (no ghost set, no light pop
beyond fade).

**Checks per frame/stage:**
1. Light count ≤ budget (§7.2), no lantern/bridge light active off-bridge,
   no `faceKey/charFill/faceFill` in scene graph (grep + stats).
2. Draw calls/triangles ≤ §7.2; particles ≤ budget.
3. Colour law: sample stills — warm lanterns, violet only at Lucien/castle,
   pale blue only fox/door/crystal, Kael unlit by magic at F2040/F2340/
   F3480; memory warm, drain complete by F1130.
4. Splash/ripples only where water/puddles exist per stage; none in memory/
   chamber; drips land with rings; event ripples at contacts.
5. Contact pools grounded (stairs/water/steps/chamber), sheen aimed at
   practical, fox pool not rotating; AO grounding visible with shadows
   **disabled** (SOFT) and enabled (GPU) — both judged.
6. EnvMap: metals/wet stone reflect (lantern iron, slabs, puddles, crystal
   facets) without washing faces/costumes vs pre-wave F240/F600/F1800.
7. Determinism: seek-order test §8; cloud continuity across F2880/2881
   apart from cut; F960 vs F1131 overlay diff = composition only.
8. No audio code/assets added (grep `Audio|audio|\.mp3|\.wav` in app code =
   no new hits); subtitles unchanged; single file, no external requests.

CI note: workflow renders on `main`/dispatch only and SOFT output is
720p-upscaled shadowless (A-01/A-06) — Wave 4 look sign-off needs GPU stills
at the frames above, not only the CI MP4. Do not claim shadow/env quality
from CI stills alone.

---

## 10. Implementation order (function-level)

1. **Grouping + culling:** create `bridgeSet` (+`weatherSet`); retarget
   `scene.add` in sky/cloud IIFE, `ridge()`, `buildCastle()`, `magicFar`,
   `buildBridge()`, `buildLantern()`; stage guards in `updateScene` weather/
   lantern/cloud/magic blocks; `applyEnv` visibility rewrite. *(Extend all;
   replace `applyEnv` body with `ENV` table.)*
2. **Materials:** `std/cmat` defaults + metalness clamp fallback; §2.2 row
   values at set-builder call sites (`buildBridge/buildMemory/buildUnder/
   buildPassage/buildDoor/buildLantern`, shared mats 3107–3111); bump clones;
   `glowSprite` renderOrder; renderOrder sweep §2.3.
3. **EnvMap:** procedural env canvases + PMREM + `applyEnv` swap (§2.1).
4. **Lights:** delete `faceKey/charFill` (901–920 block + placement code),
   `makeHead` faceFill, Lucien palmLight; fixed `fill`; per-stage key/shadow
   table in `applyEnv`; passage lamp point in `buildPassage()`; warm retune
   `buildLantern()` + `flameTex` + passage/door lamp colours; caster
   whitelist traversal after each set build.
5. **Contact/AO:** `contactPool` rework, `envGroundY`, fox pool extraction
   (`fox` IIFE + `poseFox`), `aoDecal` placements in set builders.
6. **Set dressing:** §3.1–3.5 additions inside existing builders
   (`buildBridge/buildCastle/buildMemory+stall/buildUnder+branch/
   buildPassage/buildDoor`); goods/debris/moss instancing; carving trace in
   `buildDoor` + `updateEpisode` carve block; shafts in `buildDoor`.
7. **VFX:** `windAt`, rain stage table (`rainLayer` keep, `applyEnv`/
   `updateScene` rework), `SPLASH_SETS` + `EVENT_RIPPLES` (replace splash
   transplant + extend `BURSTS`), `dripSystem` (replace `"drips"`
   dustPoints in `buildUnder/buildPassage`, add door drips), motes/moss,
   water bump offset, mist sprites, cloud wrap fix.
8. **Grade/env transitions:** memory drain full lerp in `applyEnv` +
   `drawGrade` rain bleed; chamber config split at F3720 (exists, retune
   to §4.2). Fade peak/cuts remain Wave 5.
9. **Verify:** §9 stills/stats/seek tests; tune §4.2 intensities only
   against stills; record final values in code table comments.

**Keep untouched:** tracks/posing (Waves 2/3/5), `stageAt` ranges, `STG`
offsets, subtitle/export/player code, line 380. **Replace:** `applyEnv`
body, splash data/update, drip implementation, sheen logic in
`buildBridge`, light creation block 901–920 (partial). **Extend:** every
set builder named above, `std/cmat/glowSprite/contactPool/dustPoints`
(call-compatible), `updateScene` weather block, `updateEpisode` env-prop
blocks (carve trace, crystal shards).

---

## 11. Risks / open items for parent

- **Warm-lantern retune is a visible identity change** from the current
  blue-flame build, mandated by shot list + colour law (§0.2). If the user
  actually wants blue-flame lanterns kept, §3.1/§4.2 practical colours flip
  back and pale-blue exclusivity weakens — needs user ruling before
  implementation, not after.
- **PMREM in the opaque bundle (A-17):** `PMREMGenerator.fromEquirectangular`
  is long-standing three API and `RoundedBoxGeometry` proves addons are
  bundled, but version is unrecorded — fallback in §2.1 is mandatory, and
  first implementation step should smoke-test env generation in headless
  Chromium before building on it.
- **EnvMap washing character identity:** scene.environment hits cast
  materials; conservative defaults + F240/F600/F1800 comparison gate this,
  but Wave 2 may still need per-costume env tweaks.
- **SOFT/CI cannot judge shadows or fine reflection** (A-01): AO decals +
  contact pools carry grounding there; GPU stills required for sign-off.
- **Light-count program recompiles at cuts** could hitch on slow GPUs;
  prewarm only if measured necessary (§4.1).
- **Wave 5 camera changes** (cuts/lenses/connected geography) may expose
  set edges this spec dresses only for current framings (bridge ends,
  passage ceiling, chamber vault) — dressing is volumetric where cheap,
  but a reframe audit is owed after Wave 5.
- Watcher-pillar alignment (§3.1) and event-ripple coordinates (§6.2) need
  Wave 3 track values; env guarantees geometry/sources, acting owns anchors.
