# Episode 03 — Director Review

Verdict: **APPROVED-WITH-NOTES** (contact-sheet review, QA run 49481803757,
artifact ep03-qa-63; render run 49481832255). User's eyes remain final gate.

## Confirmed on stills
- B1 map readable ("AUREL — THE FIRST WITNESS"), Kael front/profile, fox beside him.
- B4 Kael kneeling shielding fox; Lucien violet at frame edge.
- B7 corridor escape readable (Kael cloak back + fox, facade portal ahead).
- B10 Mira (amber lantern, left) and Kael (right) both in frame; subtitle exact.
- B13 fox/Mira/Kael readable, "The little keeper."
- B14 fire alcove party readable; Mira cloak dark green.
- B18 party foreground, boot prints visible; watcher distant in east trees,
  face hidden (small/dark in still).
- B21–B25 bridge readable: fox held at chest, Mira lantern, rope-snap kneel,
  violet flare B25.
- B28 memory window with guardian/child/crescent above door, party below.
- B32 hunter silhouette with cold lantern at frame edge; party at tower door.
- B34 stair party front close, map open, fox between legs.
- B36 backs to camera facing dawn arch, fox visible, final subtitle exact.

## Notes / known limits
- Ivy on watchtower reads as stylized green blobs/dots.
- Facade mesh is solid; corridor portal is frame + north black plane, so Kael
  may visibly cross facade mesh for ~10 frames around z=-1.8.
- Watcher (B18) and hunters (B32) are small/dark in stills.
- Frame-QA: 271 FAIL / 265 WARN (continue-on-error), vs Ep2 baseline 70 FAIL.
  Dominant: sole-slide and knee pops. Collision post-resolve penetration ~0
  (1.9e-15), authored max 0.228, max correction 0.27, min camera surface 0.35.
- Render: 5400 frames @30fps, 5110 captured + 290 held-filled, 180.000s,
  1920x1080, silent AAC, burned-in simple subtitles, no speaker names.
- Not studio/Pixar quality; stylized Three.js film. User verdict pending.
