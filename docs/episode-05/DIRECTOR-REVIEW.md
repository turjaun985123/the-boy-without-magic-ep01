# Episode 5 (Finale) — Director Review (threejs-director loop)

Spec: `docs/episode-05/shots.json` (34 beats, written before code).
Review source: CI contact sheets + frame-QA stills (never code alone).
Verdict: **APPROVED-WITH-NOTES** — user's eyes remain the final gate.

## Rounds

1. QA 49516986205 PASS (all legs) — frame-QA 599 FAIL / 167 WARN,
   post-resolve penetration 0.304 (fox vs witness stone, Kael vs lock
   pedestal). Contact: beats 3/4 near-black (shutters block cameras),
   7 Aurel missing, 14 key invisible in macro, 16 empty chamber,
   19 guards/group tiny, 26 signpost blocks Mira, 33 Kael+fox facing
   camera (must be empty bridge). Good: 29 Elara memory, 32 rear walk
   to town, 34 title card.
   Fix: cameras 1/3/4/6/7/8/9/13/14/15/16/17/18/19/22/26/27/28/29/30/
   31/32/33, pedestal routes 15/16 + 21/22, witness stones visual-only,
   bench raised, corridor trees, support smoothing, lens envelope,
   bridge staging south, Kael/fox hidden beats 33-34 (empty bridge,
   then title), Lucien witness circle clear of stone.
2. QA 49519815490 / 49520865070 / 49521737563 / 49522380771 /
   49522735010 FAIL (ep05 leg) — determinism: first seek after page
   load differs by a few pixels under SwiftShader; repeat and
   away/back seeks are pixel-identical (verified hashes). Elara memory
   materials cloned + opacity/depthWrite restored when hidden so the
   memory treatment can never leak into the present timeline.
   Fix: documented warm-up seek in qa.mjs determinism check (steady-
   state repeat + away/back still exact); B4 Aurel face camera,
   B16/B19 cameras, guard cloth readable.
3. QA 49523616144 PASS (all legs) — frame-QA 396/148, collision post
   0.022 (camera vs gate wall beat 17; Kael graze pedestal beat 22;
   map prop jumping while Kael hidden beat 33).
   Fix: map/glow hidden with Kael beats 33-34, B17 camera off gate
   wall, B22 route clear of pedestal, B16/B19 cameras.
4. QA 49526760452 ep05 leg PASS (run later cancelled by next push) —
   frame-QA 309/150, collision post-penetration 0 over 4320 frames.
   Contact: guards missing beat 19 (double-offset: doorSet child given
   world x), B16 shelf-blocked.
   Fix: guard position doorSet-local, B16 lateral camera.
5. QA 49528811753 ep05 leg PASS — frame-QA 309 FAIL / 151 WARN
   (below Ep4 baseline 337/258), collision post-penetration 0.
   Guards visible hooded, faces hidden; B16 camera moved south of the
   archive shelf looking through the gate. Contact readable: witness
   circle, token beside lock, key turn, names wall, no-orders wide,
   buried-road exit with guards, forest fork, Moon Bridge, Elara
   memory faded/warm, bandage beat, walk to waking town, empty bridge,
   title card fade to black. No sequel hook.

## Locks verified on stills

Kael no magic/aura/glow ever, birthmark faint, never glows; pale blue
ancient/Gate/guardian/fox/map only; violet Lucien only (dark, gem dark
from beat 6); amber Mira lantern/charm only (charm unlit all film);
Aurel elderly, pale braid, ash-grey robes, crescent token placed beside
lock beat 4, no aura; fox silver-grey, bandaged paw + limp all film,
glow 0; Elara only in Kael's memory beat 29 (faded, warm grade, never
physically present, no reunion); guards hooded silhouettes, faces
hidden; key inserted unturned at frame 1 (Ep4 match), turned
mechanically beat 14, left in lock; silent, simple subtitles, no
speaker names; final title card, fade fully to black, series complete.

## Honest limits

- Frame-QA 309 FAIL remains, dominated by knee pops + sole slide in
  travel beats (22/23/24/26/27/28) at 127 frames/beat. Not studio
  quality; stylized Three.js figures, SwiftShader CI proof render.
- Some wide beats stage subjects small (19 no-orders wide by design;
  guards enter frame edges during the beat). Lock pedestal reads plain;
  key is small in macro. Guards read pale under dawn light beat 22.
- Collision: post-resolve penetration 0 over 4320 frames; authored
  corrections remain (resolver-raised support sink, staging grazes).
