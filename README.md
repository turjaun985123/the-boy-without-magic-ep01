# THE BOY WITHOUT MAGIC — Episode 01: The Day She Chose Power

A complete 3-minute 3D animated short film in a single self-contained HTML file.

- **4320 frames · 24 fps · 180 seconds · 1920×1080 (16:9)**
- 36 beats of 120 frames each, one continuous timeline
- Full voice cast and scene-synchronised score (ElevenLabs, Kokoro fallback)
- Burned-in subtitles plus a matching `subtitles.srt`
- No external requests — open `index.html` in any modern browser, offline

## Story

On the rainy Moon Bridge of Eldoria, Elara leaves Kael — a boy with no magic —
for Lucien, a royal mage who can offer her power and status. Broken, Kael
rescues an injured moon-fox beneath the bridge, fails at a healing spell, and
chooses kindness instead: a strip torn from his cloak becomes a bandage. The
fox leads him to a sealed door and a dark chamber where an ancient voice
whispers, *"The last guardian has returned."* Kael answers, *"You have the
wrong person."*

## How to play

Open `index.html`. Use **Play full film**, jump by the 36-beat chapter list,
scrub/step frame by frame (F0001–F4320), toggle CC, export any frame as PNG,
download the `.srt`, or render a WebM preview (selected beat or full film).

## Files

| File | What |
| --- | --- |
| `index.html` | The film: real-time 3D (Three.js, inlined) + player + exports |
| `subtitles.srt` | 11 subtitle lines timed to the 3:00 timeline |
| `script/episode-01-production-script.txt` | Frame-by-frame production script (F0001–F4320) |
| `render/render-gpu.mjs` | Frame-exact GPU master renderer (ANGLE/GL, one binary capture per authored frame) |
| `render/render.mjs` | CI renderer: drives the player's own frame-paced WebM render in headless Chromium |
| `audio/dialogue.json` | Cast, cue timing, ElevenLabs voice IDs and Kokoro fallbacks |
| `audio/generate_voices.mjs` | Voice generation with caching, trimming and cue-fit speed correction |
| `audio/build_score.py` | Deterministic scene-synchronised score, ambience and SFX |
| `audio/mix.mjs` | Dialogue EQ/reverb, ducking and two-pass loudness mastering |
| `audio/final-mix.wav` | Mastered 48 kHz stereo mix (180.000 s) muxed into the film |
| `.github/workflows/render-video.yml` | GitHub Actions pipeline that renders and verifies the MP4 |

## Rendering

The delivery master is rendered locally on the GPU:

```bash
npm run render:gpu
# → output/the-boy-without-magic_ep01_gpu_1080p24.mp4
```

The renderer asks the page for one exact 1920×1080 composite per authored
frame, captures it as one JPEG and streams the frames into x264 at a constant
24 fps, so slow frames never become dropped or duplicated frames. It refuses
software WebGL unless `--allow-software` is passed, and muxes the mastered
`audio/final-mix.wav` at the end. The verified master is H.264, 1920×1080,
exact `24/1` fps, 4320 frames, 180.000 s, with AAC stereo 48 kHz audio at
about −15.6 LUFS.

To rebuild the soundtrack from scratch:

```bash
npm run audio:voices   # ElevenLabs primary, Kokoro fallback, cached
npm run audio:score    # music, ambience and SFX from the timeline
npm run audio:mix      # dialogue treatment, ducking and mastering
```

All 11 dialogue lines in the current master were generated with ElevenLabs;
the Kokoro path exists as an offline fallback and was not needed.

Generated stems (`audio/*.wav`) are not committed. Run the three commands above
to rebuild `audio/final-mix.wav` before rendering; the renderer warns and
writes a silent master if it is absent.

## CI video render

Every push that touches the film/renderer/workflow (or a manual
`workflow_dispatch`) runs the render on GitHub Actions:

1. Software WebGL renders far slower than real time, so 36 parallel jobs
   each render one beat in headless Chromium (SwiftShader) via the
   player's own frame-paced beat **Render WebM**, subtitles burned in.
   The workflow `fps` input selects the output rate: **30 fps** (default)
   evaluates 5400 genuinely distinct frames at t = i/30; 24 fps renders
   the authored 4320. Open `index.html?fps=30` to render 30 fps locally.
2. The assemble job re-times every beat to the exact chosen fps,
   concatenates the 36 beats and encodes H.264 MP4 (`yuv420p`, CRF 19,
   silent AAC track for editor compatibility).
3. ffprobe verifies duration / resolution / fps / frame count, and stills at
   10 s / 90 s / 170 s are checked non-blank.
4. `episode-01.mp4` + `subtitles.srt` + probe report are uploaded as the
   **`the-boy-without-magic-ep01-video-<fps>fps`** workflow artifact.

The CI MP4 is a silent review copy; the local GPU master is the version with
the full dialogue, score and final mix. Rendered video is never committed to
the repo.
