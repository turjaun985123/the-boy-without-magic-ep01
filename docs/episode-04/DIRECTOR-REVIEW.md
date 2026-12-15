# Episode 4 — Director Review (threejs-director loop)

Spec: `docs/episode-04/shots.json` (47 beats, written before code).
Review source: CI contact sheets + frame-QA stills (never code alone).
Verdict: **APPROVED-WITH-NOTES** — user's eyes remain the final gate.

## Rounds

1. QA 49489777501 FAIL — static: subtitle em-dash escaped vs SRT. Fixed literal.
2. QA 49491486283 FAIL — browser: beat-12 camera inside tunnel wall (blank
   frame). Contact review: sky visible over walls, lock pedestal barrel-sized,
   Aurel robe bell, gate seam/cords too hot, macro ending pedestal-dominated.
   Fix: ceilings, no sky, slimmer lock/robe, softer effects, cameras
   12/21/38/41/47, gait reset per beat.
3. QA 49492162892 PASS (all legs) — frame-QA 1835 FAIL / 229 WARN vs Ep3
   271/265. Root causes: escape/archive travel distances sprinted inside
   92-frame beats (knee pops, sole slide, token jump), camera inherited full
   subject velocity, lens overrides snapped at beat boundaries, fox glow
   decayed past its allowance, passage/gate authored penetration.
   Fix: staging travel rebalanced across beats 18–25/29–41, camera
   partial-follow, lens envelope, fox glow exact decay, map to belt when
   folded, plain-stone lock.
4. QA 49494688523 PASS — frame-QA 597/272. Passage corridor was sealed by a
   misplaced north box; gate-wall collider wider than visual; lens override
   beat index off by one. Fixed all three + cameras 1/8/12/18/21/40.
5. QA 49497550386 PASS — frame-QA 628/262 (lens deltas vs rising base track;
   camera velocity marginal in travel beats; east wall blocked passage exit).
   Fix: lens overrides track base, camera follow 0.18, east-wall exit gap,
   support rect, cameras 4/29/39/47.
6. QA 49499430852 PASS — frame-QA 311/267. One post-resolve penetration
   (fox vs pillar, beat 21). Contact: opening continuity readable, Aurel
   reveal/token, Lucien violet entrance, Run! binding, passage exit, names
   wall, oath, final witnesses (Lucien/Kael/Aurel/Mira) around lock readable.
   Weak: beat-26 lock alone in frame. Fix: east pillar z76 removed, Mira/
   Lucien staging clear, cameras 26/27/31.
7. QA 49502445831 PASS (all legs) — frame-QA 337 FAIL / 258 WARN,
   post-resolve penetration 0 over 4320 frames (authored corrections only:
   fox/Mira/Aurel staging vs pedestal/pillar/wall-east, resolver-raised
   support sink on lower-road slope). Camera-angular in beats 21/31 accepted.

## Locks verified on stills

Kael no aura/glow; pale blue ancient/guardian/fox/map only; violet Lucien
only; amber Mira lantern/charm only; Aurel elderly, pale braid, ash-grey
robes, crescent token, no aura; fox silver-grey, bandaged paw, limp, single
pale pulse beat 37; silent, simple subtitles, no speaker names; ending key
inserted NOT turned, shutters descend, cut to black.

## Honest limits

- Frame-QA remains above Ep3 baseline (travel beats at 92 frames: knee pops
  and sole slide during escape/archive crossings; token jump while Aurel
  hurries). Not studio quality; stylized Three.js figures, SwiftShader CI
  renders, 720p-class internal upscale in proof renders.
- Some wide beats stage subjects small; beat-29/33 compositions are wide by
  design but sparse. Lock pedestal reads plain.
- Collision: post-resolve penetration target 0 over 4320 frames (see final
  frame-QA); authored support sink on lower-road slope is resolver-raised
  (WARN).
