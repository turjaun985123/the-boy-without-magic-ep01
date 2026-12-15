// Browser QA for THE BOY WITHOUT MAGIC — headless Chromium, SwiftShader.
// Episode selected by EPISODE env (ep01 default, ep02 for Episode 2):
//   ep01: index.html, hand-picked contact frames + cue checks below
//   ep02: episode-02/index.html, evenly spread contact frames, and
//         subtitle DOM checks derived from episode-02/subtitles.srt
//         (first/last cue visible at mid-cue, largest gap empty), so
//         no Episode 2 dialogue is hardcoded here.
// Both players share the same contract (36 beats, scrub 1..4320).
//
// Same launch setup as render/render.mjs (the proven CI configuration),
// but this never renders the film: it seeks to a handful of frames and
// checks the player contract. Target: a couple of minutes, not a render.
//
// How seeking works (there is no JS seek API in index.html — the only
// hooks are the #F#### location hash on load and window.__bwmShow(),
// which merely repaints the current frame): set #scrub's value and
// dispatch an "input" event. The player's scrub handler pauses, hides
// the veil and calls show(frame) synchronously, which renders the frame
// before the handler returns.
//
// How the pixel hash works: inside the SAME evaluate() task, immediately
// after dispatching the scrub event, composite #film (WebGL) + #grade
// (2D overlay) onto a 480x270 canvas and hash the pixels. Same-task
// readback is essential — the WebGL canvas has no preserveDrawingBuffer,
// so its buffer is only guaranteed readable before compositing. This is
// the exact pattern the player's own PNG export uses (renderFrame then
// drawImage). The DOM subtitle bar is not in this composite; it is
// checked separately via the DOM and is visible in the screenshots.
//
// Contact-sheet frames are Playwright screenshots of the .stage element
// (film + grade + subtitle bar, veil hidden by the seek), saved under
// <out>/frames/. They are CI artifacts only — never committed
// (.gitignore already blocks *.png).
//
// Usage: [EPISODE=ep01|ep02] node qa/qa.mjs [output-dir]
//        (exit 1 on any hard failure)

import { chromium } from "playwright";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const outDir = resolve(process.argv[2] || "qa-output");
const framesDir = resolve(outDir, "frames");
mkdirSync(framesDir, { recursive: true });

const EPISODES = {
  ep01: {
    html: "index.html",
    srt: "subtitles.srt",
    label: "Ep01",
    contactFrames: [1, 320, 565, 940, 1020, 1500, 2120, 2600, 2820, 3060, 3300, 3780, 4035, 4319],
    determinism: [
      { frame: 565, away: 1500 },
      { frame: 2600, away: 940 },
    ],
  },
  ep03: {
    html: "episode-03/index.html",
    srt: "episode-03/subtitles.srt",
    label: "Ep03",
    contactFrames: [110, 420, 780, 1140, 1500, 1860, 2220, 2580, 2940, 3300, 3660, 4020, 4260, 4319],
    determinism: [
      { frame: 1500, away: 3300 },
      { frame: 2940, away: 1140 },
    ],
  },
  ep04: {
    html: "episode-04/index.html",
    srt: "episode-04/subtitles.srt",
    label: "Ep04",
    beats: 47,
    contactFrames: [46, 322, 506, 782, 1100, 1518, 1930, 2345, 2666, 3033, 3401, 3769, 4136, 4275],
    determinism: [
      { frame: 1518, away: 3401 },
      { frame: 2666, away: 782 },
    ],
  },
  ep05: {
    html: "episode-05/index.html",
    srt: "episode-05/subtitles.srt",
    label: "Ep05",
    beats: 34,
    contactFrames: [64, 445, 826, 1208, 1589, 1970, 2351, 2732, 3113, 3495, 3876, 4003, 4130, 4257],
    determinism: [
      { frame: 1589, away: 3622 },
      { frame: 2732, away: 64 },
    ],
  },
  ep02: {
    html: "episode-02/index.html",
    srt: "episode-02/subtitles.srt",
    label: "Ep02",
    // Even spread across the 180 s film (mid-beat frames). Not F0001:
    // Episode 2 beat 1 fades up from Episode 1's exact black final
    // frame, so F0001 is black by design and would fail non-blank.
    // Tune after the first contact sheet if a frame lands on a fade
    // or a hold that hides a beat's content.
    contactFrames: [110, 420, 780, 1140, 1500, 1860, 2220, 2580, 2940, 3300, 3660, 4020, 4260, 4319],
    determinism: [
      { frame: 1500, away: 3300 },
      { frame: 2940, away: 1140 },
    ],
  },
};
const episode = process.env.EPISODE || "ep01";
const cfg = EPISODES[episode];
if (!cfg) {
  console.error(`unknown EPISODE '${episode}' (expected ep01, ep02, ep03, ep04 or ep05)`);
  process.exit(1);
}
if (!existsSync(resolve(root, cfg.html))) {
  console.error(`${episode} browser QA: missing ${cfg.html}`);
  process.exit(1);
}
console.log(`Browser QA: ${cfg.label} (${cfg.html})`);

const CONTACT_FRAMES = cfg.contactFrames;
const DETERMINISM = cfg.determinism;
// Non-blank thresholds on 0..255 luminance of the 480x270 composite.
// Deliberately low: the chamber frames (F4035, F4319) are near-black by
// design. A truly blank/black frame has std ~0 and max ~0, so these
// still catch a dead renderer while passing intentional darkness.
const NONBLANK = { stdMin: 2.5, maxMin: 30, meanMin: 1 };

const report = { episode, player: cfg.html, checks: [], frames: [], determinism: [], consoleErrors: [], externalRequests: [] };
let failures = 0;
function record(name, pass, detail = "") {
  report.checks.push({ name, pass, detail });
  if (!pass) failures++;
  console.log(`  ${pass ? "ok  " : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}
const pad = (n) => String(n).padStart(4, "0");

const browser = await chromium.launch({
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--disable-dev-shm-usage",
    "--no-sandbox",
    "--autoplay-policy=no-user-gesture-required",
  ],
});

try {
  const context = await browser.newContext({
    viewport: { width: 960, height: 800 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(60_000);
  page.on("console", (m) => {
    if (m.type() === "error") report.consoleErrors.push(m.text());
    else if (m.type() === "warning") console.log(`  [page:warning] ${m.text()}`);
  });
  page.on("pageerror", (e) => report.consoleErrors.push(`pageerror: ${e.message}`));
  page.on("request", (r) => {
    if (!/^(file|data|blob):/.test(r.url())) report.externalRequests.push(r.url());
  });

  console.log("[1] page load");
  await page.goto(pathToFileURL(resolve(root, cfg.html)).href, { waitUntil: "load" });
  await page.waitForSelector("#webmBtn", { timeout: 60_000 });
  // First frame paints ~40 ms after load; beat list is built synchronously.
  await page.waitForFunction(
    (n) =>
      document.querySelectorAll(".beat").length === n &&
      /F\d{4}/.test(document.getElementById("frameNo")?.textContent || ""),
    cfg.beats || 36,
    { timeout: 120_000 },
  );
  const glInfo = await page.evaluate(() => {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return "no webgl";
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    return dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "unknown";
  });
  console.log(`  WebGL renderer: ${glInfo}`);
  report.webglRenderer = glInfo;
  record("WebGL available", glInfo !== "no webgl", glInfo);

  const controls = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const film = q("#film");
    const r = film.getBoundingClientRect();
    return {
      canvas: !!film && r.width > 0 && r.height > 0,
      canvasCss: `${Math.round(r.width)}x${Math.round(r.height)}`,
      canvasBacking: `${film.width}x${film.height}`,
      scrub: q("#scrub") && [q("#scrub").min, q("#scrub").max, q("#scrub").step].join("/"),
      buttons: ["playBtn", "prevBtn", "nextBtn", "subBtn", "pngBtn", "srtBtn", "webmBtn"]
        .every((id) => !!document.getElementById(id)),
      modes: document.querySelectorAll("[data-mode]").length,
      beats: document.querySelectorAll(".beat").length,
    };
  });
  record("canvas present and laid out", controls.canvas,
    `css ${controls.canvasCss}, backing ${controls.canvasBacking} (960x540 expected under SwiftShader SOFT mode)`);
  record("scrubber range 1/4320/1", controls.scrub === "1/4320/1", controls.scrub);
  record("transport/export controls present", controls.buttons);
  record("mode buttons (full/beat)", controls.modes === 2, `${controls.modes}`);
  record(`${cfg.beats || 36} beat buttons`, controls.beats === (cfg.beats || 36), `${controls.beats}`);

  // Seek + hash + stats, all in one synchronous page task (see header).
  async function seek(frame) {
    return page.evaluate((f) => {
      const scrub = document.getElementById("scrub");
      const t0 = performance.now();
      scrub.value = String(f);
      scrub.dispatchEvent(new Event("input", { bubbles: true }));
      const renderMs = performance.now() - t0;
      const out = document.createElement("canvas");
      out.width = 480; out.height = 270;
      const x = out.getContext("2d");
      x.drawImage(document.getElementById("film"), 0, 0, 480, 270);
      x.drawImage(document.getElementById("grade"), 0, 0, 480, 270);
      const d = x.getImageData(0, 0, 480, 270).data;
      let h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0xdeadbeef;
      let sum = 0, sumSq = 0, max = 0;
      for (let i = 0; i < d.length; i++) {
        h1 = Math.imul(h1 ^ d[i], 0x01000193);
        h2 = Math.imul(h2 ^ d[i], 0x85ebca6b);
      }
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        sum += lum; sumSq += lum * lum;
        if (lum > max) max = lum;
      }
      const n = d.length / 4;
      const mean = sum / n;
      const sub = document.getElementById("subtitle");
      return {
        frame: f,
        frameNo: document.getElementById("frameNo").textContent,
        beatTitle: document.getElementById("beatTitle").textContent,
        hash: (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0"),
        mean: +mean.toFixed(2),
        std: +Math.sqrt(Math.max(0, sumSq / n - mean * mean)).toFixed(2),
        max: Math.round(max),
        renderMs: +renderMs.toFixed(1),
        subtitleVisible: !sub.hidden,
        subtitleText: document.getElementById("subtitleText").textContent,
      };
    }, frame);
  }

  console.log("[2] deterministic seek (same frame => same pixels)");
  for (const { frame, away } of DETERMINISM) {
    // Warm-up seek: the first render after page load can differ by a
    // few pixels under SwiftShader (shader/shadow-map first use);
    // determinism is judged on steady-state repeat + away/back seeks.
    await seek(frame);
    const a = await seek(frame);
    const a2 = await seek(frame);
    const b = await seek(away);
    const c = await seek(frame);
    const entry = { frame, away, hashA: a.hash, hashRepeat: a2.hash, hashAway: b.hash, hashBack: c.hash };
    report.determinism.push(entry);
    record(`F${pad(frame)} readout after seek`, a.frameNo === `F${pad(frame)}`, a.frameNo);
    record(`F${pad(frame)} repeat seek identical`, a.hash === a2.hash, a.hash);
    record(`F${pad(frame)} seek away to F${pad(away)} changes pixels`, a.hash !== b.hash,
      `away hash ${b.hash} (guards against a stuck scrubber)`);
    record(`F${pad(frame)} seek away and back identical`, a.hash === c.hash, c.hash);
  }

  console.log("[3] subtitle DOM");
  if (episode === "ep01") {
    const sub1 = await seek(48); // 2.0 s, inside cue 1 (1.0-3.8 s page timing)
    record("cue 1 visible at F0048",
      sub1.subtitleVisible && sub1.subtitleText === "Elara... you promised you'd stay.",
      JSON.stringify(sub1.subtitleText));
    const subNone = await seek(1000); // 41.6 s, between cues
    record("no subtitle at F1000", !subNone.subtitleVisible);
    const sub11 = await seek(4300); // inside cue 11 (178.2-179.7 s)
    record("cue 11 visible at F4300",
      sub11.subtitleVisible && sub11.subtitleText === "You have the wrong person.",
      JSON.stringify(sub11.subtitleText));
  } else {
    // Derive checks from the episode .srt: seek to the middle of the
    // first and last cues (mid-cue is safe under the small page/.srt
    // end-time drift check-static tolerates) and to the middle of the
    // largest gap between cues. Authored timing is 24 fps, F = t*24.
    const srtText = readFileSync(resolve(root, cfg.srt), "utf8");
    const cues = [];
    for (const block of srtText.replace(/\r\n/g, "\n").trim().split(/\n\n+/)) {
      const lines = block.split("\n");
      const m = /^(\d{2}):(\d{2}):(\d{2}),(\d{3}) --> (\d{2}):(\d{2}):(\d{2}),(\d{3})$/
        .exec((lines[1] ?? "").trim());
      if (!m) continue;
      const t = (h, mi, s, ms) => +h * 3600 + +mi * 60 + +s + +ms / 1000;
      cues.push({
        n: Number(lines[0]),
        start: t(m[1], m[2], m[3], m[4]),
        end: t(m[5], m[6], m[7], m[8]),
        text: lines.slice(2).join(" ").trim(),
      });
    }
    record(`${cfg.srt} parsed for DOM checks`, cues.length > 0, `${cues.length} cues`);
    const frameAt = (t) => Math.min(4320, Math.max(1, Math.round(t * 24)));
    for (const cue of [cues[0], cues[cues.length - 1]]) {
      if (!cue) continue;
      const f = frameAt((cue.start + cue.end) / 2);
      const s = await seek(f);
      record(`cue ${cue.n} visible at F${pad(f)}`,
        s.subtitleVisible && s.subtitleText === cue.text,
        JSON.stringify(s.subtitleText));
    }
    let gap = null;
    for (let i = 1; i < cues.length; i++) {
      const g = { from: cues[i - 1].end, to: cues[i].start };
      if (!gap || g.to - g.from > gap.to - gap.from) gap = g;
    }
    if (gap && gap.to - gap.from > 1) {
      const f = frameAt((gap.from + gap.to) / 2);
      const s = await seek(f);
      record(`no subtitle in largest gap at F${pad(f)}`, !s.subtitleVisible,
        `gap ${gap.from.toFixed(1)}-${gap.to.toFixed(1)}s`);
    } else {
      record("largest subtitle gap > 1s exists for DOM check", false,
        gap ? `largest gap ${(gap.to - gap.from).toFixed(2)}s` : "no gaps");
    }
  }

  console.log("[4] contact-sheet frames (non-blank + screenshot)");
  const stage = page.locator(".stage");
  for (const frame of CONTACT_FRAMES) {
    const s = await seek(frame);
    // Let the compositor present the seeked frame before screenshotting.
    await page.evaluate(() => new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30)))));
    const file = `frames/F${pad(frame)}.png`;
    await stage.screenshot({ path: resolve(outDir, file) });
    const nonBlank = s.std > NONBLANK.stdMin && s.max >= NONBLANK.maxMin && s.mean > NONBLANK.meanMin;
    report.frames.push({ ...s, file, nonBlank });
    record(`F${pad(frame)} non-blank`, nonBlank,
      `mean ${s.mean} std ${s.std} max ${s.max} hash ${s.hash} seek+render ${s.renderMs}ms "${s.beatTitle}"`);
    if (s.frameNo !== `F${pad(frame)}`)
      record(`F${pad(frame)} readout`, false, `frameNo shows ${s.frameNo}`);
  }
  const times = report.frames.map((f) => f.renderMs).sort((x, y) => x - y);
  report.seekRenderMs = {
    median: times[Math.floor(times.length / 2)],
    max: times[times.length - 1],
    note: "SwiftShader software WebGL at 960x540 SOFT backing; a regression signal, not a device perf claim",
  };
  console.log(`  seek+render ms: median ${report.seekRenderMs.median}, max ${report.seekRenderMs.max} (SwiftShader)`);

  console.log("[5] console + network hygiene");
  record("no console errors / page errors", report.consoleErrors.length === 0,
    report.consoleErrors.join(" | ") || "clean");
  record("no external network requests", report.externalRequests.length === 0,
    report.externalRequests.join(" | ") || "file/data/blob only");
} catch (e) {
  failures++;
  report.fatal = String(e?.stack || e);
  console.log(`  FAIL  fatal: ${e?.message || e}`);
} finally {
  await browser.close().catch(() => {});
  report.pass = failures === 0;
  writeFileSync(resolve(outDir, "report.json"), JSON.stringify(report, null, 2));
  const rows = report.frames.map((f) =>
    `<figure><img src="${f.file}" alt="F${pad(f.frame)}"><figcaption>F${pad(f.frame)} · ${f.beatTitle}` +
    `<br>mean ${f.mean} std ${f.std} max ${f.max}</figcaption></figure>`).join("\n");
  writeFileSync(resolve(outDir, "contact-sheet.html"),
    `<!doctype html><meta charset="utf-8"><title>${cfg.label} QA contact sheet</title>` +
    `<style>body{background:#0b0f18;color:#dbe4f2;font-family:system-ui}` +
    `.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:12px}` +
    `figure{margin:0}img{width:100%}figcaption{font-size:13px;padding:4px 2px}</style>` +
    `<h1>THE BOY WITHOUT MAGIC ${cfg.label} — QA contact sheet</h1>` +
    `<p>SwiftShader (shadows off, 960x540 backing). Human-eye check: composition, ` +
    `character identity, continuity, subtitle legibility. See docs/QA-AND-CI.md.</p>` +
    `<div class="grid">${rows}</div>`);
  const summary = [
    `QA ${report.pass ? "PASSED" : "FAILED"} (${cfg.label}) — ${report.checks.filter((c) => c.pass).length}/${report.checks.length} checks`,
    `WebGL: ${report.webglRenderer ?? "unknown"}`,
    ...report.frames.map((f) =>
      `F${pad(f.frame)} mean=${f.mean} std=${f.std} max=${f.max} hash=${f.hash} ${f.renderMs}ms ${f.nonBlank ? "" : "BLANK?"}`),
    ...(report.fatal ? [`FATAL: ${report.fatal}`] : []),
  ].join("\n");
  writeFileSync(resolve(outDir, "summary.txt"), summary + "\n");
  console.log(`\n${summary}\nArtifacts in ${outDir} (report.json, summary.txt, contact-sheet.html, frames/)`);
}
process.exit(failures ? 1 : 0);
