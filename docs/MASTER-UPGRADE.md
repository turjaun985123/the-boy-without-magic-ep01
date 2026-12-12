# Master Production Upgrade — status & honest limits

Silent film per user ruling (no voice/music/SFX; user adds voice after
render). Subtitles simple, no speaker names, `.srt` export, mouth
envelopes synced to subtitle lines. Audio hooks documented only.

## Waves
1. Audit + character design system + 65-shot list + QA CI (contact
   sheet, deterministic-seek hash, subtitle checks). QA green.
2. Character system: canonical heights, 13-expression presets
   (amplitude Kael 100 / Elara 70 / Lucien 35), visemes, saccades,
   two-bone IK helper, lagged secondary motion. P0 fixes: Kael palm
   glow removed (no magic ever), bandage wraps progressively in
   cloak-strip cloth, SUBS timings reconciled exactly to subtitles.srt.
   App source split to `src/app.js` + `tools/assemble.py`
   (byte-identical reassembly proven before edits).
3. Animation: acting ease (anticipation/settle), emotional gait
   variants, heel-toe walk, head stabilization, contact grip,
   saccade/viseme/jaw in face evaluation, contact-beat table.
4. Environment/lighting: procedural PMREM environments
   (night/warm/chamber) swapped per stage, wet-dielectric materials.
   Blue-flame lanterns KEPT (identity lock) — warm retune rejected.
5. Cinematography: lens/focal-length track (31–50° FOV by shot),
   focus model, 65-shot vocabulary from docs/SHOT-LIST.md.
6. Architecture/QA: quality presets (Preview/Standard/Cinematic/
   Final), `window.__bwmStats()` + `__bwmQuality()` hooks, QA CI on
   every wave, final CI render + ffprobe.

## Honest limits (procedural Three.js, not a studio pipeline)
- Characters are stylized procedural rigs with painted faces, not
  sculpted/retopologized models; no true skinning/morph targets.
- Contact is staged/constrained by tracks + IK helper, not a physics
  solver; finger-level contact is approximate.
- CI renders on SwiftShader (software): shadowless, reduced backing
  resolution — timing/story proof, not a true GPU master. User's PC
  GPU render is the quality reference; user's eyes are final gate.
- Scene transitions are designed per docs/SHOT-LIST.md; disjoint
  stage sets still snap under fades at set changes (spatially
  continuous descent/passage/threshold needs set rebuild).
- No audio by ruling; lip-sync is subtitle-envelope based until the
  user records voice and phoneme timing can be derived from it.
