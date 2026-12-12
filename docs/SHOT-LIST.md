# THE BOY WITHOUT MAGIC — Ep01 Shot List / Storyboard System (Seat C)

**Film:** 4320 frames · 24 fps · 180 s · 1920×1080 · 36 beats × 120 frames · silent (voice added later by user; audio hooks only below) · simple subtitles, **no speaker names**.

**This document:** 65 shots. Every frame F0001–F4320 belongs to exactly one shot; shot durations sum to 4320 frames. Beats remain the story/timing skeleton — shots are the camera/acting unit inside them.

## How to read / production rules

- **Shot id** `B07-S2` = beat 07, shot 2. Frames are inclusive; duration = frames/24.
- **Lens** = full-frame-equivalent focal length. Lens changes happen **only on a cut** (marked † where the cut carries the change); pushes/pulls inside a shot are dolly moves, never zooms. *B01-S2 note: it is a continuous dolly from B01-S1, so the lens stays 24mm and the MS framing is achieved by dolly distance — the table lists the effective framing.
- **Camera position** is given in story geography (south side of bridge = camera side; castle/departure = screen-right/deep; under-bridge journey = left→right; door/chamber = deep). Wave 5 maps these to set coordinates.
- **Motivated camera only:** every move follows a look, a hand, a body, a light, or a reveal. No random shake, no zoom snaps, no camera reset at beat boundaries — where a beat boundary is not a cut, the move simply continues across it.
- **Screen direction / eyelines:** Kael screen-left looking right; Elara/Lucien screen-right; departure and the whole under-bridge→passage→door journey travel left→right/deep. Reverses stay on the same side of the axis.
- **Focus:** focus target + rack are specified per shot. Current build has no depth-of-field (see Gaps) — these are the intended sharp planes for Wave 5.
- **Deterministic:** same frame = same state. Shot, lens, focus and transition are pure functions of frame number; no stateful camera.
- **Kael never emits magic** — no sparks, aura, glowing eyes or lit hands in any shot. Violet = Lucien; pale blue = fox/door/crystal only. Reflected spill on Kael's skin is allowed and labelled as such.
- **Locks:** F120 hand composition, F240 hands-not-touching, memory dissolve out/in returning to the exact F960 bridge composition at F1131, bridge→descent→under-bridge spatial continuity, passage→door→chamber reveal, cut to black only at F4320.
- **Subtitles:** 11 lines from `subtitles.srt`, timings in seconds on the 180 s timeline, shown verbatim with no speaker name. A line may span a reaction cut (noted per shot).
- **Audio hooks only** (user adds voice later): rain/wind bed on bridge; thunder B07; market ambience B09 (warm, no rain); whimper B11/B16; footsteps/cloth/water B12/B15/B26; branch strain B15; drip B12–B26; stone groan B30–B31; crystal pulse tone B34–B35; silence held B28/B33. No dialogue recording, lip-sync to guessed timing, or speaker-labelled subtitles are specified here.

## Geography (one map for the whole film)

Moon Bridge runs left (Kael) → right/deep (castle). Elara centre-right, Lucien behind her right. Stairway at the bridge edge on Kael's side leads down to the lower arch / floodwater (fox, marker). Journey continues left→right under the bridge, through the passage under the city wall, to the sealed door at the passage end; chamber lies deep beyond the door, crystal centre-deep, pillars flanking. Watcher overlooks the under-bridge from behind a bridge pillar above. Memory market mirrors bridge screen positions (Kael L, Elara R) so the dissolve return matches.


### B01 — THE BREAKUP BEGINS (F0001–F0120) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B01-S1 | F0001–F0060 (2.50s) | PURPOSE establish world + triangle. WHO Kael L, Elara C-R, Lucien behind her R/deep. ACT Kael reaches toward Elara, speaks; Elara begins turning R away; Lucien still. FACE Kael pleading, wet eyes; Elara averted. BODY weight toward her, cloak/hair rain-lagged. | South of bridge, eye-level 1.9m, slow dolly-in + slight arc R; target Kael/Elara midpoint | 24mm / EWS→WS | Bridge diagonal L→castle R; triangle readable, headroom for moon/arch; focus Kael+Elara plane | Cool moon key, warm lanterns, diagonal rain, wet-stone reflections; no VFX beyond rain | #1 01.0–03.5 “Elara... you promised you'd stay.” | in: OPEN on establishing frame → out: continuous dolly (no cut) | Screen dir: Kael L looks R; Elara/Lucien R; castle/departure axis R/deep. Rain phase continuous. |
| B01-S2 | F0061–F0120 (2.50s) | PURPOSE the reach dies. WHO Kael L fg, Elara/Lucien R soft. ACT reaching hand hesitates, lowers to side by F120; Elara completes quarter-turn away. FACE hope→hurt. BODY shoulders drop, breath catches. | Continue same dolly, tilt down following hand, settle; target hand→Kael torso | 35mm equiv. framing / MS (lens change only if cut — here reframed by dolly, keep 24mm→see note*) | Hand lower-third R of Kael, negative space toward Elara; rack focus Elara→hand at F~84 | Moon rim on hand/cloak, lantern reflection in puddle; rain streaks fg | — (line ended) | in: continuous dolly (no cut) → out: continuous pan/tilt up to Elara (B02) | F120 HAND LOCK: exact hand height/pose/composition preserved; no reset into B02. |

### B02 — ELARA'S ANSWER (F0121–F0240) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B02-S1 | F0121–F0204 (3.50s) | PURPOSE her verdict. WHO Elara C, Lucien R/deep, Kael L edge soft. ACT Elara speaks without meeting his eyes, chin lifts. FACE controlled, guilt suppressed. BODY still, dress/necklace settle. | Same camera continues pan R + tilt up from hand to Elara, slow push; target Elara eyes | 50mm / MCU (cut-in lens — see transition note†) | Elara R-of-centre looking L (look-room to Kael); focus Elara, Lucien soft | Violet aura spill on wet stone R; cool moon on silver hair | #2 06.0–08.5 “Kael... I want more than this.” | in: continuous pan/tilt up to Elara (B02) → out: hard cut on her glance R (reverse) | Eyeline Elara→L to Kael, then glance R to Lucien motivates cut; F120 hand lock carried in opening frames. |
| B02-S2 | F0205–F0240 (1.50s) | PURPOSE what she is choosing / not choosing. WHO Lucien R, Elara C, Kael L hand visible. ACT Elara glances to Lucien; Lucien composed, does NOT reach; Kael hand stays lowered. FACE Lucien calm pride; Elara resolve. BODY no contact, space between all hands readable. | Static with micro push; target gap between Elara and Lucien hands | 50mm / MS two-shot + Kael hand edge | Hands in lower frame with clear air gap; focus hands plane, faces readable | Violet reflection strengthens slightly in rainwater; rain continuous | — | in: hard cut on her glance R (reverse) → out: hard cut reverse to Kael CU | F240 HANDS-NOT-TOUCHING LOCK: no hand contact anywhere; gap must read in still frame. |

### B03 — THE QUESTION HE CANNOT ASK (F0241–F0360) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B03-S1 | F0241–F0324 (3.50s) | PURPOSE the question. WHO Kael L/C, couple soft R bg. ACT Kael asks, voice breaks on ‘ever’; slight head shake. FACE brows raised centre, tear held. BODY leans in then stops himself. | South, Kael eye-level, very slow push; target Kael eyes | 85mm / CU | Kael L third, eyeline R across frame to soft couple; focus near eye | Soft moon key, lantern bokeh R; rain fg out of focus | #3 11.0–13.5 “Was I... ever enough for you?” | in: hard cut reverse to Kael CU → out: continuous push (no cut) | Reverse of B02: Kael looks R, couple R bg; 180° axis held. |
| B03-S2 | F0325–F0360 (1.50s) | PURPOSE waiting. WHO Kael only sharp. ACT silence, blink withheld then slow blink, tear gathers. FACE naked hope. BODY breath shallow, shoulders still. | Push settles to static hold; target eyes | 85mm / ECU eyes | Eyes upper third, couple bokeh only; focus locked, no rack | Catchlight from lantern; rain droplet on cheek | — | in: continuous push (no cut) → out: match cut on gaze to Elara | End-frame eyeline R matches B04-S1 Elara looking L. |

### B04 — ELARA'S ANSWER (final) (F0361–F0480) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B04-S1 | F0361–F0420 (2.50s) | PURPOSE her answer begins. WHO Elara C-R, Lucien behind R. ACT Elara finally meets Kael's eyes, speaks ‘You were kind...’ FACE pity, not cruelty. BODY small step back toward Lucien. | Mirror of B02-S1 position, slow push; target Elara eyes | 50mm / MCU | Elara R third looking L; focus Elara | Moon key cooler; violet rim from Lucien side | #4 16.0–19.5 begins “You were kind... but kindness cannot give me the life I want.” | in: match cut on gaze to Elara → out: hard cut to Kael reaction (line continues over) | Step back increases Kael–Elara distance; do not reset positions from B03. |
| B04-S2 | F0421–F0480 (2.50s) | PURPOSE the blow lands. WHO Kael L sharp, Elara/Lucien soft R. ACT Kael silent, stunned; mouth closes, gaze drops at line end. FACE disbelief→numb. BODY weight sinks, hand opens/closes once. | Static, almost imperceptible pull; target Kael face | 85mm / CU | Same axis/composition family as B03, wider negative space R; focus Kael | Lantern flicker only; rain sound hook carries | #4 continues/ends over reaction | in: hard cut to Kael reaction (line continues over) → out: rack-focus + tilt down to hands (continuous) | Subtitle spans cut; mouth of Elara off-screen — Kael mouth closed. |

### B05 — THE CHOICE (F0481–F0600) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B05-S1 | F0481–F0552 (3.00s) | PURPOSE the offer. WHO Lucien hand R, Elara hand C, Kael out of frame/edge. ACT Lucien offers open hand, holds; Elara hand rises, hesitates, trembles. FACE (partial) Elara torn. BODY hesitation in fingers first. | Low, south, tilt down from B04 + rack to hands; slow push; target air gap | 85mm / ECU insert hands | Gap centre frame; focus rack Kael→hands at start, then locked | Violet aura reflects in rainwater below hands | — | in: rack-focus + tilt down to hands (continuous) → out: continuous (no cut) as hands meet | Contrast F240: gap now closing by her choice; sleeves/ornaments identify owners. |
| B05-S2 | F0553–F0600 (2.00s) | PURPOSE the choice made. WHO Elara C, Lucien R, Kael L soft. ACT hands meet, fingers settle; Elara exhales, turns with Lucien. FACE resolve/sadness. BODY posture aligns to Lucien. | Pull back + pan R following turn; target joined hands→couple | 50mm / MS | Joined hands lower C, Kael soft L; rack hands→Elara face | Aura reflection blooms briefly, then restrained | — | in: continuous (no cut) as hands meet → out: continuous tracking into walk-away | First hand contact of film; Kael remains L, rooted. |

### B06 — THEY WALK AWAY (F0601–F0720) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B06-S1 | F0601–F0665 (2.71s) | PURPOSE they leave. WHO couple C→R/deep, Kael L edge. ACT Elara/Lucien walk toward castle, joined hands, dress/coat follow-through. FACE profiles averted. BODY matched stride, no look back. | Track R parallel then let them recede; target couple | 35mm / FS→WS | Couple moves L→R/deep (established departure dir); focus couple | Rain veils, lanterns recede, castle lights R | — | in: continuous tracking into walk-away → out: rack-focus to Kael fg (continuous) | Foot contact, wet reflections travel with them; Kael position unchanged. |
| B06-S2 | F0666–F0720 (2.29s) | PURPOSE he cannot follow. WHO Kael L fg sharp, couple small R bg. ACT Kael rooted, one half-step aborted. FACE hollow. BODY weight shifts, stops. | Camera stops tracking, slow pull; target Kael, couple in depth | 50mm / MWS | Kael L fg, couple diminishing R; rack couple→Kael at F~680 | Bridge empties of violet; cool moon remains | — | in: rack-focus to Kael fg (continuous) → out: continuous crane pull (no cut) | Couple scale/distance continuous from S1; no teleport to castle. |

### B07 — THE EMPTY BRIDGE (F0721–F0840) · 1 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B07-S1 | F0721–F0840 (5.00s) | PURPOSE emptiness. WHO Kael small L/C alone. ACT couple disappears into rain/arch; Kael motionless, rain hits cloak. FACE unreadable at distance — by design. BODY tiny sway, breath. | Crane up + pull back slowly, then hold; target Kael/bridge centre | 24mm / EWS | Bridge dominates, Kael small L of centre, castle R; deep focus | Lantern flicker, distant thunder hook, rain sheets | — | in: continuous crane pull (no cut) → out: continuous push/tilt down into break | Same bridge geography; camera move is one motivated reveal of scale. |

### B08 — THE BREAK (F0841–F0960) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B08-S1 | F0841–F0915 (3.12s) | PURPOSE collapse begins. WHO Kael C-L. ACT knees weaken, torso folds, reaches for ground. FACE grief breaks through numbness. BODY controlled fall, cloak pools. | Crane down + push in from B07 end position; target Kael torso/head | 35mm / MS | Kael descending through frame; focus Kael | Wet stone reflections, moon rim | — | in: continuous push/tilt down into break → out: continuous tilt down (no cut) | Descent of body and camera matched; knees contact stone, no slide. |
| B08-S2 | F0916–F0960 (1.88s) | PURPOSE ground level. WHO Kael seated/kneeling on stone. ACT one hand plants on wet stone, head bows, eyes close. FACE exhausted. BODY shoulders fold inward, breath shakes. | Settle low at stone level, static; target hand→bowed head | 50mm / MCU low | Hand fg lower R, head upper L; rack hand→face F~935 | Puddle reflection of lantern; rain rings | — | in: continuous tilt down (no cut) → out: light/atmospheric dissolve to memory | THIS composition (F960) is the exact return target for B10-S2. |

### B09 — MEMORY: BEFORE THE RAIN (F0961–F1080) · 3 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B09-S1 | F0961–F1000 (1.67s) | PURPOSE memory: laughter. WHO Kael+Elara under market awning, close, facing each other. ACT shared laugh, Elara touches his sleeve. FACE unguarded joy both. BODY relaxed, leaning in. | Warm set, eye-level, gentle arc L; target two faces | 50mm / MS two-shot | Faces C, awning frames top; focus both (same plane) | Warm afternoon, soft contrast, no rain; dust motes | — | in: light/atmospheric dissolve to memory → out: dissolve (memory montage) | Memory screen dir mirrors bridge (Kael L, Elara R) so return match works. |
| B09-S2 | F1001–F1040 (1.67s) | PURPOSE memory: walking together. WHO Kael L, Elara R, hand in hand. ACT stroll L→R through market light, glance at each other. FACE content. BODY easy matched stride (contrast B06). | Lateral track R with them; target couple | 35mm / FS | Market parallax fg/bg; focus couple | Golden backlight, awning shadows | — | in: dissolve (memory montage) → out: dissolve to ribbon insert | Hand contact here rhymes B05; direction L→R same as departure. |
| B09-S3 | F1041–F1080 (1.67s) | PURPOSE memory: the ribbon. WHO hands C, faces soft above. ACT Elara gives/ties small handmade ribbon; Kael fingers close over it. FACE tender. BODY hands careful. | Slow push; target ribbon/hands | 85mm / CU insert | Ribbon centre, warm bokeh; rack faces→ribbon | Warm glow, soft halation (memory only) | — | in: dissolve to ribbon insert → out: dissolve + desaturation begins | Ribbon design/colour locked for any later appearance; Kael emits no magic. |

### B10 — MEMORY FADES (F1081–F1200) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B10-S1 | F1081–F1130 (2.08s) | PURPOSE memory dies. WHO Kael/Elara memory image losing saturation. ACT laugh freezes/slows, colour drains, rain sound/visuals bleed in. FACE joy→stillness. BODY motion eases to stop. | Push stops; image dissolves toward bridge composition; target Kael face | 50mm / MCU | Memory Kael position aligns to bridge Kael screen position for match | Warm→cold grade, rain streaks fade in over memory | — | in: dissolve + desaturation begins → out: dissolve completes to exact bridge comp | Dissolve is motivated (memory), not a scene-change cover. |
| B10-S2 | F1131–F1200 (2.92s) | PURPOSE back on bridge. WHO Kael seated as F960. ACT eyes open, tear mixes with rain, stare at empty R side. FACE grief, present again. BODY still, breath returns. | EXACT B08-S2 camera (pos/target/lens), static then micro push; target face | 50mm / MCU low (identical to B08-S2) | Pixel-comparable framing to F960; focus face | Cold moon/rain fully restored; no warm residue | — | in: dissolve completes to exact bridge comp → out: continuous push into hearing (B11) | MEMORY RETURN LOCK: F1131 comp = F960 comp; only tear/eyes/breath differ. |

### B11 — A SOUND BELOW (F1201–F1320) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B11-S1 | F1201–F1270 (2.92s) | PURPOSE a sound below. WHO Kael seated. ACT whimper (audio hook); Kael freezes, head lifts, eyes shift toward stairway. FACE grief interrupted by attention. BODY breath held. | Slow push from B10-S2; target eyes/ear side | 85mm / CU | Kael L, look-room toward stairway side; focus eyes | Rain continues; lantern flicker; no visual VFX for sound | — | in: continuous push into hearing (B11) → out: continuous pan with head turn | Eyeline leads camera; stairway side established here and kept. |
| B11-S2 | F1271–F1320 (2.08s) | PURPOSE decision to move. WHO Kael C, stairway revealed at bridge edge. ACT turns toward steps, hand pushes off stone, begins rising. FACE concern replaces numbness. BODY weight to feet. | Pan + pull back revealing stairway in same geography; target Kael→stair mouth | 35mm / MWS | Stairway and under-bridge darkness in frame with Kael; deep focus | Dark stair mouth vs lantern-lit bridge | — | in: continuous pan with head turn → out: continuous tracking to stair top | Bridge→descent spatial link shown in one move; no cut to a new set. |

### B12 — THE DESCENT (F1321–F1440) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B12-S1 | F1321–F1370 (2.08s) | PURPOSE descent begins. WHO Kael on slick steps, wall beside him. ACT cautious first steps, hand slides on wet wall, tests footing. FACE concentrated, wary. BODY weight low, heel-toe. | Track alongside/down (crane down parallel), south side; target Kael full body | 35mm / FS | Steps diagonal, wall texture fg; focus Kael | Rain thinning under arch, drips, wet sheen | — | in: continuous tracking to stair top → out: occlusion wipe: pillar/arch passes frame | Descent direction screen L→R/down; hand-wall contact continuous. |
| B12-S2 | F1371–F1440 (2.92s) | PURPOSE under the bridge. WHO Kael arrives lower arch, floodwater/branches ahead R. ACT last steps, pauses, scans darkness. FACE listening. BODY hand leaves wall, crouch-ready. | Camera emerges from occlusion at lower level, slow push; target Kael→darkness R | 35mm / WS→MWS | Arch frames top, water reflections below; focus Kael, bg readable | Dim blue under-bridge, drip rings, distant lantern spill | — | in: occlusion wipe: pillar/arch passes frame → out: continuous dolly toward creature area | Same continuous space: bridge above, arch, water level established. |

### B13 — THE SMALL CREATURE (F1441–F1560) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B13-S1 | F1441–F1500 (2.50s) | PURPOSE reveal the fox. WHO moon-fox R in branches/floodwater, Kael L edge. ACT fox trapped, paw caught, trembles, looks toward Kael. FACE (fox) fear, ears flat. BODY soaked fur, shallow breath. | Slow push past Kael shoulder toward fox; target fox eyes/paw | 50mm / MS (fox) over Kael shoulder edge | Fox R third, branches diagonal cage; rack Kael edge→fox | Pale moon spill, water reflections; fox fur silver-grey | — | in: continuous dolly toward creature area → out: hard cut reverse Kael reaction | Fox screen R, Kael L: approach axis L→R for rescue sequence. |
| B13-S2 | F1501–F1560 (2.50s) | PURPOSE he sees suffering. WHO Kael L/C, fox soft R. ACT Kael stops, lowers himself slightly, hands open. FACE recognition/concern. BODY makes himself smaller, non-threatening. | Static low, micro push; target Kael face | 50mm / MCU | Kael looking R/down to fox; focus Kael | Under-bridge blue, lantern rim | — | in: hard cut reverse Kael reaction → out: continuous dolly into approach | Eyeline down-R matches fox position in S1. |

### B14 — A GENTLE APPROACH (F1561–F1680) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B14-S1 | F1561–F1630 (2.92s) | PURPOSE gentle approach. WHO Kael kneeling L at safe distance, fox R. ACT kneels, palms visible low, speaks softly. FACE gentle, patient. BODY slow, no looming. | Low dolly-in at fox height; target midpoint hands/fox | 35mm / MWS two-shot | Both in frame, gap between them readable; focus Kael→fox rack at line end | Water ripples from knees; drips | #5 66.0–69.0 begins “Easy... I'm not going to hurt you.” | in: continuous dolly into approach → out: hard cut fox CU (line continues) | Kneel contact, cloak in water; distance gap preserved. |
| B14-S2 | F1631–F1680 (2.08s) | PURPOSE trust not yet. WHO fox C-R, Kael hands L edge. ACT fox watches his face, trembles, ear flicks. FACE fear easing fractionally. BODY paw still trapped, tail curled. | Static at fox eye-level; target fox eyes | 85mm / CU (fox) | Fox eyes upper third, hands soft L; focus fox eyes | Pale-blue eye catchlight (natural, not magic emission) | #5 ends over fox | in: hard cut fox CU (line continues) → out: match cut palms→hands under branch | Hands enter next shot from same L side. |

### B15 — FREEING THE PAW (F1681–F1800) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B15-S1 | F1681–F1760 (3.33s) | PURPOSE freeing the paw (insert). WHO Kael hands + branch + fox paw. ACT both hands lift branch slowly, fingers strain, paw slips free. FACE off-screen; effort in hands. BODY (partial) braced arms. | Low static, slight tilt up with branch; target paw/branch contact | 85mm / ECU insert | Contact point centre; focus paw, branch fg soft edge | Water ripples outward, droplets fall | — | in: match cut palms→hands under branch → out: continuous pull-back (no cut) | Branch weight: slow accel, water displacement, paw injury side locked. |
| B15-S2 | F1761–F1800 (1.67s) | PURPOSE freed. WHO Kael kneeling L, fox R. ACT branch set aside, Kael exhales; fox paw free but held up. FACE relief/caution. BODY boots braced in stones visible. | Pull back to two-shot, settle; target fox | 35mm / MWS | Full rescue geography re-established; focus fox | Ripples settle, drip rings | — | in: continuous pull-back (no cut) → out: hard cut fox flinch reaction | Branch resting position locked for later frames. |

### B16 — PAIN AND PATIENCE (F1801–F1920) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B16-S1 | F1801–F1880 (3.33s) | PURPOSE pain. WHO fox C-R. ACT flinches, pulls away, whimpers (hook), guards paw. FACE pain/fear spike. BODY scramble limited, fur shakes water. | Static fox-level, no chase move; target fox | 50mm / MS (fox) | Fox moves R away from Kael side; focus fox | Splash droplets, water rings | — | in: hard cut fox flinch reaction → out: hard cut Kael reaction | Fox retreat direction R increases gap; bandage not yet present. |
| B16-S2 | F1881–F1920 (1.67s) | PURPOSE patience. WHO Kael L. ACT immediately withdraws hands, palms up, waits, breath slows. FACE despair→concern. BODY stillness as offering. | Slow push; target face/hands | 50mm / MCU | Withdrawn hands lower frame, face upper; rack hands→face | Blue dim, lantern rim on hands | — | in: hard cut Kael reaction → out: rack-focus to paw glow / gesture (B17) | Hands empty and ordinary — set up failed spell honestly. |

### B17 — THE FAILED SPELL (F1921–F2040) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B17-S1 | F1921–F1985 (2.71s) | PURPOSE the failed spell begins. WHO Kael L, fox paw R soft with faint injury-glow. ACT notices glow, forms child's healing gesture from memory. FACE hope/focus. BODY fingers precise, breath held. | Push in; target Kael hands/face | 50mm / MCU | Hands C, face above, paw glow R bokeh; rack paw→hands at start | Faint pale glow at paw only (fox/injury), none on Kael | — | in: rack-focus to paw glow / gesture (B17) → out: continuous push to hands ECU | KAEL NEVER EMITS MAGIC: no sparks/aura/glow on his hands/eyes. |
| B17-S2 | F1986–F2040 (2.29s) | PURPOSE nothing happens. WHO Kael hands C, fox soft. ACT gesture held, trembles, lowers; fingers uncurl. FACE (partial) shame/acceptance. BODY shoulders drop. | Static ECU hold — duration is the point; target fingertips | 85mm / ECU insert | Empty air between fingers and paw readable; focus fingertips | Glow at paw fades; rain drips only | — | in: continuous push to hands ECU → out: match cut empty hands→tearing cloak | Same hands, new decision; no hidden-power reveal, no cutaway cheat. |

### B18 — HE CHOOSES KINDNESS (F2041–F2160) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B18-S1 | F2041–F2100 (2.50s) | PURPOSE chooses kindness. WHO Kael torso/hands. ACT tears clean strip from inside cloak, checks it. FACE resolve, gentle. BODY tear with controlled force, cloak damage visible. | Static MS, tilt down to tear; target strip | 50mm / MS→CU | Strip diagonal across frame; focus strip | Cloth fibres, wet cloak contrast dry inner strip | — | in: match cut empty hands→tearing cloak → out: continuous pan to paw (no cut) | Cloak tear location/size locked thereafter; strip colour = cloak inner. |
| B18-S2 | F2101–F2160 (2.50s) | PURPOSE bandaging. WHO hands + fox paw, fox head R. ACT wraps paw gently, knots, fox gradually relaxes. FACE fox fear→calm; Kael concentration softens. BODY fingers careful, no pulling. | Slow arc to fox face side; target paw→fox eyes | 85mm / CU insert | Wrap centre, fox eyes enter frame; rack paw→fox eyes at end | Water stills; soft blue spill | — | in: continuous pan to paw (no cut) → out: continuous push into trust | Bandage wraps/position locked; injured paw = same paw throughout. |

### B19 — A LITTLE TRUST (F2161–F2280) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B19-S1 | F2161–F2225 (2.71s) | PURPOSE a little trust. WHO fox R, Kael palm L. ACT fox sniffs fingers cautiously, whiskers forward. FACE fox curiosity over fear. BODY limping shift closer, bandaged paw favoured. | Fox-level static, micro push; target nose/fingers gap | 85mm / CU | Gap closing centre frame (rhyme with hands motif); focus fox nose | Droplets on whiskers, soft reflections | — | in: continuous push into trust → out: continuous (no cut) head settles | Approach is fox's choice; Kael hand does not grab. |
| B19-S2 | F2226–F2280 (2.29s) | PURPOSE first smile. WHO fox head on Kael palm, Kael face above L. ACT head rests, Kael surprised small smile, eyes wet. FACE wonder/grief easing. BODY breath releases, thumb still (does not stroke yet). | Tilt up palm→Kael face, settle; target face | 50mm / MCU | Fox lower R, Kael face upper L diagonal; rack fox→Kael | Warm lantern rim returns subtly (motivated source) | — | in: continuous (no cut) head settles → out: light transition: pulse begins same framing | Smile is small; grief not erased. |

### B20 — A LIGHT THAT IS NOT HIS (F2281–F2400) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B20-S1 | F2281–F2340 (2.50s) | PURPOSE light that is not his. WHO fox C, Kael hands ordinary at edges. ACT pale-blue pulse under fox fur, illuminates fox + nearby water only. FACE fox calm. BODY breathing slows. | Slow push; target fox flank/eyes | 85mm / CU (fox) | Pulse source under fur, water reflection below; focus fox | Pale-blue VFX pulse, local radius only; Kael hands unlit | — | in: light transition: pulse begins same framing → out: hard cut Kael reaction | Light ownership unambiguous: fox, not Kael. |
| B20-S2 | F2341–F2400 (2.50s) | PURPOSE startled. WHO Kael L, glowing fox soft R. ACT Kael stares, hand hovers then rests ordinary. FACE awe/wariness. BODY lean back slightly, then still. | Static; target Kael eyes | 50mm / MCU | Kael looking down-R; focus Kael, glow bokeh R | Blue spill on Kael face from fox (reflected, not emitted) | — | in: hard cut Kael reaction → out: continuous track as fox rises (B21) | Distinguish spill light on skin vs emission — no aura geometry on Kael. |

### B21 — THE OLD INSCRIPTION (F2401–F2520) · 1 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B21-S1 | F2401–F2520 (5.00s) | PURPOSE fox leads to marker. WHO fox R moving, Kael follows L→R. ACT fox limps to carved marker, sits; Kael follows slowly, crouches. FACE Kael puzzled. BODY fox favours bandaged paw each step. | Lateral track R at low height, then settle; target fox→marker | 35mm / MWS tracking | Under-bridge parallax, marker enters R; focus fox, rack to marker at end | Pulse faded; moon spill on carved stone | — | in: continuous track as fox rises (B21) → out: match cut marker insert | Travel direction L→R maintained; limp/bandage continuity. |

### B22 — THE WORDS (F2521–F2640) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B22-S1 | F2521–F2585 (2.71s) | PURPOSE uncovering words. WHO Kael hand + inscription. ACT brushes moss from carved symbols, letters emerge. FACE off-screen. BODY fingertips trace, not scratch. | Static insert, slight push; target carving | 85mm / ECU insert | Symbols fill frame, hand enters L; focus carving plane | Moss particles, damp stone sheen; symbols atmospheric, no glow yet | #6 106.0–109.5 begins “A heart that protects is never empty.” | in: match cut marker insert → out: continuous pull to reading shot | Inscription text/design locked; subtitle is translation, no speaker name. |
| B22-S2 | F2586–F2640 (2.29s) | PURPOSE reading. WHO Kael profile L, inscription R, fox below. ACT reads silently, lips still, eyes move along line, then to fox. FACE absorption. BODY breath deepens. | Pull back + arc to profile; target Kael eyes/inscription | 50mm / MCU OTS | Inscription over-shoulder R, Kael L; rack inscription→Kael eyes | Soft blue-grey stone light | #6 ends over reading | in: continuous pull to reading shot → out: rack-focus to posture (continuous) | Eyeline L→R along text; fox position below marker kept. |

### B23 — A DIFFERENT KIND OF STRENGTH (F2641–F2760) · 1 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B23-S1 | F2641–F2760 (5.00s) | PURPOSE different strength. WHO Kael C, fox at feet R, inscription behind. ACT looks inscription→fox, posture gradually straightens, hand rests near bandage. FACE grief remains, purpose returns. BODY spine uncurls slowly, chin lifts — not heroic. | Slow push + slight crane up matching posture; target Kael face/torso | 35mm / MWS→MS | Kael grows in frame by posture+camera; focus Kael, fox readable | Moon spill strengthens naturally as cloud gap (motivated) | — | in: rack-focus to posture (continuous) → out: crane/tilt up reveal watcher (continuous) | No confidence/power transformation; cloak tear + bandage visible. |

### B24 — THE WATCHER (F2761–F2880) · 1 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B24-S1 | F2761–F2880 (5.00s) | PURPOSE the watcher. WHO hooded silhouette high behind bridge pillar, Kael/fox tiny below (start of move). ACT watcher utterly still, one faint eye reflection. FACE concealed. BODY no gesture. | Crane up from B23 framing past arch to pillar, settle; target silhouette | 85mm / MS (silhouette) high angle context | Pillar occludes half figure; deep space to Kael below at start; focus silhouette | Backlit rain, rim only; identity/face hidden | — | in: crane/tilt up reveal watcher (continuous) → out: match cut watcher eyeline→fox below | Watcher geography: above under-bridge, same pillar as descent route. |

### B25 — THE FOX LEADS (F2881–F3000) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B25-S1 | F2881–F2960 (3.33s) | PURPOSE fox leads on. WHO fox C-R toward passage mouth, Kael L. ACT fox takes careful steps, pauses, looks back. FACE fox expectant. BODY limp, tail up slightly. | Low track R short, stop when fox stops; target fox | 35mm / MWS | Passage darkness R bg; focus fox, Kael soft L | Drips, distant city lights through passage | — | in: match cut watcher eyeline→fox below → out: hard cut bandage check insert/reaction | Look-back eyeline to Kael L motivates cut. |
| B25-S2 | F2961–F3000 (1.67s) | PURPOSE he follows. WHO Kael kneeling by fox, passage R. ACT checks bandage gently, nods, rises to follow. FACE tender resolve. BODY hand supports knee rising. | Static low; target hands/bandage→face tilt up | 50mm / MCU | Bandage fg, passage mouth R bg; rack bandage→face | Blue spill, wet stone | — | in: hard cut bandage check insert/reaction → out: occlusion wipe passage pillar | Bandage intact; fox waits, does not teleport ahead. |

### B26 — THE HIDDEN PASSAGE (F3001–F3120) · 1 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B26-S1 | F3001–F3120 (5.00s) | PURPOSE hidden passage. WHO Kael+fox moving L→R through narrow passage. ACT walk, fox limps ahead, Kael ducks drips, hand brushes wall. FACE wary wonder. BODY footsteps careful on wet stone. | Slow lateral tracking R, parallax pillars fg; target pair | 24mm / WS tracking | Passage depth, city lights far R, fg pillars wipe occasionally; focus pair | Dripping water, wet parallax, distant lights; rain reduced | — | in: occlusion wipe passage pillar → out: continuous tracking exit to door (no cut) | One continuous journey shot; screen dir L→R never reverses. |

### B27 — THE SEALED DOOR (F3121–F3240) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B27-S1 | F3121–F3200 (3.33s) | PURPOSE sealed door reveal. WHO door C/R large, fox sits before it, Kael L. ACT pair enters frame, stops; scale of door lands. FACE Kael awe. BODY stillness after travel. | Tracking continues out of passage, crane up slightly revealing door height, settle; target door | 24mm / EWS→WS | Door dominates R/C, pair small L; deep focus | Faded royal-mage markings, cold spill from seams none yet; dust | — | in: continuous tracking exit to door (no cut) → out: continuous push to study shot | Passage→door geography: door at passage end, same axis. |
| B27-S2 | F3201–F3240 (1.67s) | PURPOSE he does not touch. WHO Kael L profile, door markings R, fox below. ACT studies symbols, hand half-raises then lowers without touching. FACE reverence/fear. BODY lean in, stop. | Push in; target Kael face/markings | 50mm / MCU OTS | Markings over-shoulder; rack markings→Kael eyes | Markings matte/faded, no glow yet | — | in: continuous push to study shot → out: atmospheric dim + voice (continuous) | Hand-no-touch mirrors F240 motif; door still sealed/dark. |

### B28 — A VOICE IN THE STONE (F3241–F3360) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B28-S1 | F3241–F3300 (2.50s) | PURPOSE voice in stone. WHO Kael+fox before door. ACT low voice (hook); Kael freezes mid-breath, fox ears up. FACE shock. BODY total stillness. | Push stops dead (motivated freeze), static hold; target Kael | 35mm / MWS | Door looms bg, pair fg; focus Kael, door readable | Light dims fractionally, dust motes; source ambiguous | #7 136.0–138.5 begins “Who comes without a gift?” | in: atmospheric dim + voice (continuous) → out: hard cut closer eyeline (line tail) | No visible speaker; subtitle has no name; fox beside Kael. |
| B28-S2 | F3301–F3360 (2.50s) | PURPOSE listening. WHO Kael CU L, door soft R. ACT eyes search stone, swallow, breath returns. FACE fear + honesty gathering. BODY shoulders lower. | Static; target eyes | 85mm / CU | Eyeline R to door; focus near eye | Cold rim, dust in light shaft | #7 ends; silence held | in: hard cut closer eyeline (line tail) → out: continuous push into answer | Silence beat preserved before answer; no camera reset. |

### B29 — KAEL'S ANSWER (F3361–F3480) · 1 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B29-S1 | F3361–F3480 (5.00s) | PURPOSE Kael's answer. WHO Kael C-L, fox at leg, door R bg. ACT long breath, speaks quietly, gaze steady on door. FACE fragile honesty. BODY stands straighter, hands empty/open at sides. | Slow push MCU→CU throughout line; target face | 50mm / MCU→CU (dolly, not zoom) | Kael L third looking R, fox lower frame; focus Kael eyes | Soft cold key; markings still dark until he finishes | #8 141.5–145.0 “Someone who has nothing... but can still help.” | in: continuous push into answer → out: light match cut to carving | Empty hands visible — ‘nothing’ is visual; no magic from Kael. |

### B30 — THE DOOR RESPONDS (F3481–F3600) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B30-S1 | F3481–F3545 (2.71s) | PURPOSE door responds. WHO carving ECU. ACT thin pale-blue line traces one old carving, dust falls. FACE n/a. BODY n/a (stone/dust motion). | Static insert, micro push following light trace; target tracing line | 85mm / ECU insert | Light line diagonal; focus carving plane | Pale-blue VFX from markings only; dust particles | — | in: light match cut to carving → out: continuous pull to pair reaction | Light originates in door, never Kael's body/hand. |
| B30-S2 | F3546–F3600 (2.29s) | PURPOSE reaction. WHO Kael+fox before glowing carving. ACT fox steps back to Kael leg; Kael watches, hand hovers protective. FACE wonder/fear. BODY slight crouch toward fox. | Pull back; target pair/carving | 35mm / MWS | Carving glow R, pair L; rack carving→Kael | Blue spill on stone/faces (reflected) | — | in: continuous pull to pair reaction → out: match cut glow line→door gap | Fox retreats toward Kael (L), not away from scene. |

### B31 — THE FIRST OPENING (F3601–F3720) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B31-S1 | F3601–F3670 (2.92s) | PURPOSE first opening. WHO door edge/gap ECU. ACT door shifts inward centimetres, stone groan (hook), cold light spills, dust bursts. FACE n/a. BODY stone mass movement slow/heavy. | Low static, slight push toward gap; target light slit | 50mm / CU insert | Vertical light slit C; focus door edge | Cold light spill, dust, no warm light | — | in: match cut glow line→door gap → out: continuous pull to shield shot | Gap width/direction (inward) locked; light colour pale/cold. |
| B31-S2 | F3671–F3720 (2.08s) | PURPOSE shielding. WHO Kael L, fox at leg, gap R. ACT Kael shields fox with one arm, faces gap. FACE protective fear. BODY arm barrier, weight toward fox. | Pull back + arc; target Kael/fox | 35mm / MS | Arm diagonal protects fox lower R; focus Kael | Cold spill rims arm/fox fur | — | in: continuous pull to shield shot → out: crane/push through threshold (continuous) | Arm position carries into chamber shots; fox pressed to leg. |

### B32 — BEYOND THE THRESHOLD (F3721–F3840) · 1 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B32-S1 | F3721–F3840 (5.00s) | PURPOSE beyond threshold. WHO vast chamber, suspended unlit crystal C/deep, pillars; Kael/fox silhouettes at doorway edge start. ACT reveal only; dust drifts. FACE n/a. BODY pair still at threshold. | Camera pushes through door gap (occlusion by door edge) into chamber, crane up slightly; target crystal | 24mm / EWS | Crystal centre-deep, pillars frame, doorway fg edge; deep focus | Mostly shadow, cold spill from behind camera, crystal unlit | — | in: crane/push through threshold (continuous) → out: hard cut reverse Kael (voice) | Door→chamber spatial continuity: camera crosses threshold plane once, motivated by reveal. |

### B33 — THE CALL (F3841–F3960) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B33-S1 | F3841–F3900 (2.50s) | PURPOSE the call. WHO Kael at threshold, chamber darkness R. ACT whisper ‘Kael...’ (hook); he turns sharply toward darkness. FACE startled recognition. BODY head/shoulders snap, arm stays near fox. | Static MCU, pan R with turn; target face | 50mm / MCU | Kael L looking R into dark; focus eyes | Cold spill from door behind, face half-lit | #9 161.0–163.5 begins “Kael...” | in: hard cut reverse Kael (voice) → out: continuous pull to wary two-shot | Turn direction into chamber (R/deep) consistent with crystal axis. |
| B33-S2 | F3901–F3960 (2.50s) | PURPOSE wary. WHO Kael + fox pressed to leg. ACT holds gaze, fox presses close, neither advances. FACE wary eyes. BODY protective arm lowers to fox. | Pull back slightly, settle; target pair | 35mm / MS | Pair L, darkness R majority of frame; focus Kael | Shadow-dominant, faint crystal silhouette bg | #9 ends; silence | in: continuous pull to wary two-shot → out: continuous inch past threshold / rack to crystal | They have NOT stepped forward yet — threshold position locked. |

### B34 — THE CHAMBER ANSWERS (F3961–F4080) · 1 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B34-S1 | F3961–F4080 (5.00s) | PURPOSE chamber answers. WHO crystal deep C, pillars, pair edge L. ACT crystal one faint pulse, dust/pillar edges catch light, fades to near-dark. FACE Kael profile awe. BODY pair motionless. | Camera inches past threshold (slow dolly), rack Kael→crystal; target crystal | 35mm / WS | Crystal centre, pair fg edge scale reference; rack focus at pulse | Pale pulse VFX, dust illuminated, then shadow returns | — | in: continuous inch past threshold / rack to crystal → out: light transition: second pulse/shadow (continuous) | Pulse count = one here; crystal suspended position locked. |

### B35 — THE SHADOW IN THE LIGHT (F4081–F4200) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B35-S1 | F4081–F4145 (2.71s) | PURPOSE shadow in light. WHO tall indistinct shadow far beyond crystal, crystal fg/deep. ACT shadow appears as light rises, stands, begins vanishing as light fades. FACE concealed/none. BODY still, unidentified. | Static WS (stillness = dread), micro push; target shadow/crystal | 85mm / WS compressed | Shadow beyond crystal aligned centre; focus shadow plane, crystal soft fg | Pulse light, dust, shadow opacity tied to light | — | in: light transition: second pulse/shadow (continuous) → out: hard cut Kael reaction | Figure identity/face never revealed; scale vs pillars consistent. |
| B35-S2 | F4146–F4200 (2.29s) | PURPOSE shielding eyes. WHO Kael L, fox at leg, crystal glow R bg. ACT raises one hand to shield eyes, other arm close to fox, squints. FACE fear/awe. BODY lean back fractionally. | Static MCU; target face/hand | 50mm / MCU | Hand fg upper, eyes below it; focus eyes | Glow spill, then fading | — | in: hard cut Kael reaction → out: match cut on eyeline to final voice shot | Shielding hand ≠ magic gesture; no emission. |

### B36 — THE FORGOTTEN NAME (F4201–F4320) · 2 shot(s)

| Shot | Frames (dur) | Story purpose · characters/positions · actions · facial · body | Camera pos/target/movement | Lens / size | Composition · focus/rack | Lighting · environment · VFX | Subtitle | Transition in → out | Continuity |
|---|---|---|---|---|---|---|---|---|---|
| B36-S1 | F4201–F4260 (2.50s) | PURPOSE forgotten name. WHO Kael+fox L, dark crystal R/deep. ACT ancient voice (hook); crystal darkens; Kael listens, frozen. FACE frightened comprehension. BODY still, arm near fox. | Slow push; target Kael | 35mm / MWS→MS | Darkness majority, pair L; focus Kael, crystal silhouette bg | Crystal goes dark; only door spill rim | #10 176.0–178.0 “The last guardian has returned.” | in: match cut on eyeline to final voice shot → out: hard cut CU answer | Voice source unseen; subtitle no name; mystery unresolved. |
| B36-S2 | F4261–F4320 (2.50s) | PURPOSE his answer / end. WHO Kael CU, fox edge below. ACT quietly answers, shakes head once, holds frightened expression; F4319 last image, F4320 cut to black. FACE fear + honesty. BODY breath held, no step forward. | Push settles static hold; target eyes; NO fade | 85mm / CU | Eyes upper third, darkness bg; focus locked to final image frame | Near-dark, faint rim; black frame exact | #11 178.2–179.8 “You have the wrong person.” | in: hard cut CU answer → out: CUT TO BLACK F4320 (final frame) | Final lock: black only at F4320; no fade-out, no logo, no extra frames. |

## Transition design — all 35 beat boundaries

Technique key: continuous tracking / match cut / occlusion wipe / crane / rack-focus / light / atmospheric / hard cut / dissolve (memory only). A boundary with no cut means the camera move, rain phase, positions and lighting carry straight across the beat line.

| # | Boundary | Technique | How it works / what it preserves |
|---|---|---|---|
| 1 | B01→B02 | Continuous tracking (pan/tilt) | No cut. Camera tilts/pans from F120 locked hand up to Elara; hand leaves frame bottom as her face enters. Preserves lock + geography. |
| 2 | B02→B03 | Hard cut (reverse) | Cut on Elara glance to Lucien / held F240 gap → Kael CU looking R. Axis + eyelines preserved; hands-not-touching established before cut. |
| 3 | B03→B04 | Match cut (gaze) | Kael eyes looking R (F360) → Elara MCU looking L. Same screen height for eyes. |
| 4 | B04→B05 | Rack-focus + tilt (continuous) | No cut. Focus/tilt from Kael reaction down to Lucien's offered hand entering R; motivated by her step back. |
| 5 | B05→B06 | Continuous tracking | Joined-hands MS tracks R as couple turns/walks; no reframing jump. |
| 6 | B06→B07 | Continuous crane/pull | Rack to Kael, then crane up/pull back into empty-bridge EWS in one move. |
| 7 | B07→B08 | Continuous crane/push | Crane reverses down toward Kael as knees weaken; body and camera descend together. |
| 8 | B08→B09 | Light / atmospheric dissolve | Warm bloom grows from lantern reflection in puddle/hand; dissolve to market awning. Only motivated memory entry. |
| 9 | B09→B10 | Dissolve + desaturation | Ribbon warmth drains, rain streaks bleed over; dissolve lands on exact F960 bridge composition at F1131. |
| 10 | B10→B11 | Continuous push | Same bridge comp pushes to CU as whimper (audio hook) lifts his head. |
| 11 | B11→B12 | Continuous tracking | Pan/pull reveals stairway, track follows Kael to stair top; bridge→descent in one geography. |
| 12 | B12→B13 | Occlusion wipe + crane | Bridge pillar/arch occludes frame during descent; camera emerges under bridge at water level. Spatial, not a fade. |
| 13 | B13→B14 | Continuous dolly | Fox reveal dolly continues into kneeling approach two-shot; gap preserved. |
| 14 | B14→B15 | Match cut (hands) | Kael low open palms (fox CU edge) → same hands sliding under branch. Hand side/screen position matched. |
| 15 | B15→B16 | Hard cut (reaction) | Paw frees in wide → fox flinch CU/MS. Cut on movement/splash. |
| 16 | B16→B17 | Rack-focus (continuous) | Focus from fox paw faint glow → Kael face/hands as he forms gesture; camera pushes. |
| 17 | B17→B18 | Match cut (empty hands) | Held empty gesture ECU → same hands tearing cloak strip. Decision shown by hands. |
| 18 | B18→B19 | Continuous push | Wrap CU pushes/tilts into sniff/head-on-palm without cut. |
| 19 | B19→B20 | Light transition (continuous) | Fox pulse begins inside trust framing; cut to fox CU only after light motivates it (B20-S1) — boundary itself is continuous light onset. |
| 20 | B20→B21 | Continuous tracking | Fox rises and limps R; camera tracks, Kael follows into frame. L→R journey resumes. |
| 21 | B21→B22 | Match cut (marker) | Marker entering R in tracking shot → ECU of same carving as hand brushes moss. |
| 22 | B22→B23 | Rack-focus (continuous) | Inscription → Kael eyes → pull/crane as posture straightens. |
| 23 | B23→B24 | Crane reveal (continuous) | Crane up past arch/pillar from Kael to watcher above; proves watcher overlooks same space. |
| 24 | B24→B25 | Match cut (eyeline) | Watcher looking down → fox below looking back at Kael. Cut on stillness, no identity reveal. |
| 25 | B25→B26 | Occlusion wipe | Passage-mouth pillar wipes frame as pair enters; lateral track continues inside. |
| 26 | B26→B27 | Continuous tracking | Passage track exits into door reveal; crane up for door scale. No reset at beat line. |
| 27 | B27→B28 | Atmospheric / light (continuous) | Push to study shot stops dead as voice arrives; light dims fractionally. Freeze is the transition. |
| 28 | B28→B29 | Continuous push | Listening CU widens/pushes through breath into answer; silence preserved. |
| 29 | B29→B30 | Light match cut | Kael finishes line, markings dark → ECU carving as pale line ignites. Cause/effect cut. |
| 30 | B30→B31 | Match cut (light line) | Tracing light line → vertical gap light slit, same screen position/colour. |
| 31 | B31→B32 | Crane/push through threshold (occlusion) | Camera pushes through door gap, door edge occludes, chamber revealed. One threshold crossing. |
| 32 | B32→B33 | Hard cut (reverse) | Chamber EWS/crystal → Kael turning toward voice. Eyeline into darkness R/deep. |
| 33 | B33→B34 | Continuous dolly + rack-focus | Camera inches past threshold; rack pair→crystal as pulse begins. |
| 34 | B34→B35 | Light transition (continuous) | Second pulse rises in same wide; shadow appears inside light. No cut needed at boundary. |
| 35 | B35→B36 | Match cut (eyeline/light fade) | Kael shielding eyes as light fades → MWS pair/dark crystal as voice speaks. Same eyeline R. |

**Technique mix:** Match cut ×7, Continuous tracking ×5, Hard cut ×3, Rack-focus ×3, Continuous push ×3, Occlusion wipe ×2, Continuous dolly ×2, Light transition ×2, Continuous crane/pull ×1, Continuous crane/push ×1, Light / atmospheric dissolve ×1, Dissolve ×1, Crane reveal ×1, Atmospheric / light ×1, Light match cut ×1, Crane/push through threshold ×1. Hard cuts are reserved for dialogue reverses/reactions and the voice reversals; everything spatial (descent, passage, door, threshold) is continuous, occluded, or light-led so geography is never reset.


## Storyboard / contact-sheet frame list (CI continuity checks)

Capture these 61 exact frames (PNG, subtitles on for subtitle frames, off for composition diffs). Pairs around cuts/locks are deliberate: check both sides. F960 vs F1131 must overlay-diff to the same composition; F4319 must be image, F4320 pure black.

| Frame | Capture | Check |
|---|---|---|
| F0001 | Opening EWS | Triangle, bridge, castle axis, rain direction |
| F0024 | B01-S1 mid | Subtitle #1 readable, faces not covered |
| F0060 | B01 shot join | Dolly continuity, no jump |
| F0096 | Reach hesitation | Hand height vs Elara distance |
| F0120 | HAND LOCK | Exact locked composition; hand lowered |
| F0121 | B02 first frame | No reset from F120; pan begins |
| F0180 | Elara MCU | Eyeline L, Lucien soft R, subtitle #2 |
| F0204 | Glance to Lucien | Cut point motivation |
| F0240 | HANDS-NOT-TOUCHING LOCK | Air gap between all hands reads in still |
| F0241 | Kael CU reverse | Axis/eyeline vs F240 |
| F0300 | Question CU | Subtitle #3, couple soft R |
| F0360 | Eyes hold | Match-cut eye height |
| F0420 | B04 join | Line continues over reaction cut |
| F0468 | Subtitle #4 end | Kael mouth closed, stunned |
| F0552 | Offer hesitation | Hand gap ECU, sleeves identify owners |
| F0600 | Hands meet | First contact; violet reflection |
| F0665 | Walk-away rack point | Couple/Kael focus swap |
| F0720 | Couple receded | Kael rooted, scale continuity |
| F0840 | Empty bridge EWS | Kael small, bridge geography |
| F0960 | Break end / memory-return target | Reference comp for F1131 overlay diff |
| F0961 | Memory entry | Warm dissolve, no hard set jump |
| F1000 | Memory laugh end | Dissolve point |
| F1040 | Memory walk end | Hand contact rhyme |
| F1080 | Ribbon end | Ribbon design lock |
| F1130 | Memory faded | Desaturation complete |
| F1131 | Bridge return | Overlay-diff vs F960: comp identical |
| F1200 | Tear/eyes open | Cold grade restored |
| F1320 | Stairway reveal | Bridge→descent geography in frame |
| F1370 | Descent occlusion start | Pillar wipe begins |
| F1371 | Under-bridge emergence | Water level/arch continuity |
| F1500 | Fox reveal | Trapped paw side, branch cage |
| F1630 | Approach two-shot | Gap + palms visible, subtitle #5 |
| F1760 | Branch lift insert | Paw/branch contact, ripples |
| F1800 | Paw freed wide | Branch resting position |
| F1920 | Patience wait | Hands withdrawn, empty |
| F1985 | Gesture MCU | Glow at paw only, none on Kael |
| F2040 | Failed spell ECU | Empty air fingers↔paw; NO magic on Kael |
| F2160 | Bandage complete | Wrap position/knot lock |
| F2280 | First smile | Fox head on palm |
| F2340 | Fox pulse CU | Light local to fox/water |
| F2520 | Marker arrival | Fox sit, Kael crouch, travel dir |
| F2585 | Inscription insert | Carving design, subtitle #6 |
| F2760 | Posture straightened | Grief + purpose, cloak tear visible |
| F2880 | Watcher | Silhouette occluded, face hidden |
| F3000 | Passage entry | Bandage check done, fox ahead |
| F3120 | Passage end | L→R direction held, parallax |
| F3240 | Door study | Hand not touching markings |
| F3360 | Listening CU | Silence before answer |
| F3480 | Answer end | Empty hands, markings still dark |
| F3545 | Carving trace | Light in door only |
| F3670 | Door gap insert | Gap width, cold spill, dust |
| F3720 | Shielding fox | Arm barrier, threshold position |
| F3840 | Chamber reveal | Crystal unlit, pillars, scale |
| F3960 | Wary pair | Fox at leg, not advanced |
| F4080 | Crystal pulse end | One pulse only, dust lit |
| F4145 | Shadow peak | Shadow beyond crystal, unidentified |
| F4200 | Shield eyes end | Hand ≠ spell gesture |
| F4260 | Voice shot end | Crystal dark, subtitle #10 |
| F4315 | Subtitle #11 end | Answer delivered, hold begins |
| F4319 | Last image frame | Frightened hold, pre-black |
| F4320 | BLACK | Pure black, final frame only |

## Gaps vs current camera implementation — prioritised for Wave 5

Audited from `index.html` (beat table `BEATS`, `cameraAt3D` F0001–F0120, `camTrack` keyframes F0121–F4320, `stageAt`/`applyEnv`, grade-overlay `cuts` list). Credit where due first: F120/F240 compositions are explicitly locked in code comments and keys; memory return camera at F1131 exactly repeats F960; black frame at F4320 is exact; Kael has no aura/sparks in his track; everything is a pure function of frame (deterministic).

### P0 — blocks this shot list
1. **No shot/cut system.** One continuous keyframe spline (`camTrack`, ~70 keys) covers F0121–F4320; the only cuts are 9 set-changes hidden under a soft fade overlay (F961/1001/1041/1131/1371/2761/2881/3121/3721, 9 frames in + 11 out). Dialogue reverses, inserts and reactions in this list (e.g. B02-S2, B05-S1, B15-S1, B17-S2, B30-S1) do not exist as cuts. Wave 5: data-driven shot table (id, frame range, camera keys, lens, focus, transition) evaluated deterministically per frame.
2. **Fixed lens, no focus.** `PerspectiveCamera(40, 16/9)` for the whole film (≈33mm vertical-equivalent); no `fov` animation, no depth-of-field/rack focus anywhere. Every lens/size and rack in this list is currently approximated by camera distance alone. Wave 5: per-shot fov (change only on cuts) + DOF or simulated focus plane.
3. **Sets are disjoint; geography is faked by fades.** Stages sit at x offsets (memory −50, under-bridge +50, passage +95, door +140) and `stageAt` switches environment instantly at F961/1371/2761/2881/3121/3721. Bridge→descent→under-bridge, passage→door and door→chamber therefore cannot be the continuous/occlusion/threshold moves specified here. Wave 5: either build connected geography or implement the specified occlusion/light transitions with matched screen direction and interpolated environment (rain/fog/exposure currently snap per stage; e.g. rain 0.7→0 at F3721).

### P1 — quality / continuity risks
4. **Stop-start camera velocity.** `makeTrack` smoothsteps (`ss(t)`) every segment, so camera eases to a halt at every key — visible as pulsing moves, and keys cluster on beat boundaries, reading as resets. `cameraAt3D` (Hermite `KC`) is velocity-continuous but only covers F0001–F0120, with unused keys to F240. Wave 5: one velocity-continuous spline system; keys placed by shot, not by beat.
5. **F240 lock needs verification.** The comment promises locked F120/F240 compositions, but F240 in `camTrack` (0.10, 1.86, 3.70 → −0.05, 1.22) differs from `cameraAt3D`'s F240 keys (0.58, 1.97, 4.24 → 0.70, 1.18), which are never evaluated. Confirm which framing is the approved hands-not-touching lock and pin it in the contact sheet (F240).
6. **Lights follow the camera.** `faceKey`/`charFill` are repositioned from camera position/target every frame, so key light swims during moves and reverses would relight faces. Wave 5: motivated fixed sources per set (moon, lanterns, door spill, crystal) with per-shot intensity only.
7. **No eyeline/screen-direction encoding or checks.** Nothing in code or CI verifies axis, look direction, hand-contact state, bandage/cloak-tear continuity, or the F960=F1131 composition. Wave 5: contact-sheet capture (list above) in CI with frame-pair diffs for locks and cut points.
8. **Watcher/passage/door arrivals are fade cuts** (F2761/2881/3121) where this list specifies crane reveal / occlusion wipe / continuous tracking. Even if sets stay disjoint, replace fades with the specified motivated transitions.

### P2 — polish
9. **Subtitle timing drift:** in-film `SUBS` timings differ slightly from `subtitles.srt` (e.g. #1 ends 3.8s vs 3.5s; #4 16.0–19.7 vs 16.0–19.5; #11 178.2–179.7 vs 178.2–179.8). Pick one canonical timing (this list uses the .srt) before voice is added; mouth envelope is generic syllable pulses, to be replaced by real phoneme timing later — do not bake lip-sync to guessed timing.
10. **Memory montage** currently cuts at F1001/F1041 under warm fades — close to this list; convert to true dissolves with the desaturation return landing exactly on F1131 comp.
11. **Finale framing:** current camera ends inside the chamber looking back at Kael (keys to F4320 at door-set z −5.2); this list ends on Kael CU with dark crystal in depth. Reconcile in Wave 5 so B35 shadow, B36 voice and answer share one axis.

