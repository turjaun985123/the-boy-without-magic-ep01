// Browser QA for the Episode 2 Short (9:16, 60 s, 12 segments) —
// headless Chromium, SwiftShader. Loads episode-02/short.html (the
// filename enables short mode in the shared player) and checks:
//   - player contract: 12 segment buttons, scrub 1..1800, portrait stage
//   - deterministic mapping + seek hash (same short frame, same pixels)
//   - subtitle cues exact vs episode-02/short-subtitles.srt (hook table
//     and DOM at mid-cue), no subtitle in a gap
//   - collision on sampled short frames (5 per segment): post-resolve
//     penetration must be 0 for Kael/fox/Lucien/reframed camera
//   - contact stills per segment (3 each, portrait, non-blank) and
//     the 1080x1920 cover capture (segment 10, frame 1485)
// Stills/cover are CI artifacts only — never committed.
// Usage: node qa/short-qa.mjs [output-dir]  (exit 1 on hard failure)

import { chromium } from "playwright";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const outDir = resolve(process.argv[2] || "qa-output-short");
const framesDir = resolve(outDir, "frames");
mkdirSync(framesDir, { recursive: true });

const HTML = "episode-02/short.html";
const SRT = "episode-02/short-subtitles.srt";
const COVER_FRAME = 1485;
if (!existsSync(resolve(root, HTML))) {
  console.error(`short QA: missing ${HTML} (run episode-02/tools/assemble.py)`);
  process.exit(1);
}
console.log(`Short QA: ${HTML} + ${SRT}`);

const report = { checks: [], frames: [], collision: {}, consoleErrors: [], externalRequests: [] };
let failures = 0;
function record(name, pass, detail = "") {
  report.checks.push({ name, pass, detail });
  if (!pass) failures++;
  console.log(`  ${pass ? "ok  " : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}
const pad = (n) => String(n).padStart(4, "0");

// Parse the short .srt (the exactness reference).
const cues = [];
for (const block of readFileSync(resolve(root, SRT), "utf8")
    .replace(/\r\n/g, "\n").trim().split(/\n\n+/)) {
  const lines = block.split("\n");
  const m = /^(\d{2}):(\d{2}):(\d{2}),(\d{3}) --> (\d{2}):(\d{2}):(\d{2}),(\d{3})$/
    .exec((lines[1] ?? "").trim());
  if (!m) continue;
  const t = (h, mi, s, ms) => +h * 3600 + +mi * 60 + +s + +ms / 1000;
  cues.push({ n: Number(lines[0]), start: t(m[1], m[2], m[3], m[4]),
              end: t(m[5], m[6], m[7], m[8]),
              text: lines.slice(2).join(" ").trim() });
}

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader",
         "--enable-unsafe-swiftshader", "--disable-dev-shm-usage",
         "--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
});

try {
  const context = await browser.newContext({
    viewport: { width: 760, height: 1200 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(60_000);
  page.on("console", (m) => {
    if (m.type() === "error") report.consoleErrors.push(m.text());
  });
  page.on("pageerror", (e) => report.consoleErrors.push(`pageerror: ${e.message}`));
  page.on("request", (r) => {
    if (!/^(file|data|blob):/.test(r.url())) report.externalRequests.push(r.url());
  });

  console.log("[1] page load + contract");
  await page.goto(pathToFileURL(resolve(root, HTML)).href, { waitUntil: "load" });
  await page.waitForSelector("#webmBtn", { timeout: 60_000 });
  await page.waitForFunction(
    () => document.querySelectorAll(".beat").length === 12 &&
          /F\d{4}/.test(document.getElementById("frameNo")?.textContent || ""),
    { timeout: 120_000 });
  const contract = await page.evaluate(() => {
    const film = document.getElementById("film");
    const r = film.getBoundingClientRect();
    const scrub = document.getElementById("scrub");
    return {
      short: window.__bwmShort && {
        beats: window.__bwmShort.beats, frames: window.__bwmShort.frames,
        fps: window.__bwmShort.fps, subs: window.__bwmShort.subs,
        map: [1, 150, 151, 900, 1800].map((sf) => window.__bwmShort.sourceFrame(sf)),
      },
      renderFps: window.__bwmRenderFps,
      beats: document.querySelectorAll(".beat").length,
      scrub: [scrub.min, scrub.max, scrub.step].join("/"),
      stageCss: `${Math.round(r.width)}x${Math.round(r.height)}`,
      aspect: +(r.width / r.height).toFixed(4),
      bodyShort: document.body.classList.contains("short"),
    };
  });
  record("short mode on (body.short)", contract.bodyShort);
  record("12 segment buttons", contract.beats === 12, `${contract.beats}`);
  record("scrubber range 1/1800/1", contract.scrub === "1/1800/1", contract.scrub);
  record("portrait stage 9:16", Math.abs(contract.aspect - 9 / 16) < 0.01,
    `css ${contract.stageCss} aspect ${contract.aspect}`);
  record("render fps 30", contract.renderFps === 30, `${contract.renderFps}`);
  record("segment beats [1,6,8,13,16,17,20,25,28,29,32,36]",
    JSON.stringify(contract.short?.beats) ===
    JSON.stringify([1, 6, 8, 13, 16, 17, 20, 25, 28, 29, 32, 36]),
    JSON.stringify(contract.short?.beats));
  const expectMap = [1, 120.2, 601, 2040.2, 4320.2];
  record("deterministic mapping sf->source frame",
    contract.short?.map.every((v, i) => Math.abs(v - expectMap[i]) < 1e-9),
    `map ${JSON.stringify(contract.short?.map)} expect ${JSON.stringify(expectMap)}`);

  console.log("[2] subtitles exact vs .srt");
  record(`${SRT} parsed`, cues.length === 8, `${cues.length} cues`);
  const subs = contract.short?.subs ?? [];
  record("player SHORT_SUBS count = .srt cues", subs.length === cues.length,
    `${subs.length} vs ${cues.length}`);
  subs.forEach((c, i) => {
    const e = cues[i];
    if (!e) return;
    record(`cue ${i + 1} exact (text + timing)`,
      c.text === e.text && Math.abs(c.start - e.start) < 0.001 &&
      Math.abs(c.end - e.end) < 0.001,
      `${c.start}-${c.end} ${JSON.stringify(c.text)}`);
  });

  // Seek + portrait composite hash/stats in one synchronous task
  // (WebGL buffer readable only before compositing — same as qa.mjs).
  async function seek(frame) {
    return page.evaluate((f) => {
      const scrub = document.getElementById("scrub");
      scrub.value = String(f);
      scrub.dispatchEvent(new Event("input", { bubbles: true }));
      const out = document.createElement("canvas");
      out.width = 270; out.height = 480;
      const x = out.getContext("2d");
      x.drawImage(document.getElementById("film"), 0, 0, 270, 480);
      x.drawImage(document.getElementById("grade"), 0, 0, 270, 480);
      const d = x.getImageData(0, 0, 270, 480).data;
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
      const n = d.length / 4, mean = sum / n;
      const sub = document.getElementById("subtitle");
      return { frame: f,
        frameNo: document.getElementById("frameNo").textContent,
        beatTitle: document.getElementById("beatTitle").textContent,
        hash: (h1 >>> 0).toString(16).padStart(8, "0") +
              (h2 >>> 0).toString(16).padStart(8, "0"),
        mean: +mean.toFixed(2),
        std: +Math.sqrt(Math.max(0, sumSq / n - mean * mean)).toFixed(2),
        max: Math.round(max),
        subtitleVisible: !sub.hidden,
        subtitleText: document.getElementById("subtitleText").textContent };
    }, frame);
  }

  console.log("[3] deterministic seek");
  for (const { frame, away } of [{ frame: 375, away: 1275 },
                                  { frame: 1425, away: 225 }]) {
    const a = await seek(frame), a2 = await seek(frame);
    const b = await seek(away), c = await seek(frame);
    record(`F${pad(frame)} readout`, a.frameNo === `F${pad(frame)}`, a.frameNo);
    record(`F${pad(frame)} repeat seek identical`, a.hash === a2.hash, a.hash);
    record(`F${pad(frame)} seek away changes pixels`, a.hash !== b.hash, b.hash);
    record(`F${pad(frame)} away-and-back identical`, a.hash === c.hash, c.hash);
  }

  console.log("[4] subtitle DOM at mid-cue + gap");
  for (const cue of cues) {
    const f = Math.round(((cue.start + cue.end) / 2) * 30);
    const s = await seek(f);
    record(`cue ${cue.n} visible at F${pad(f)}`,
      s.subtitleVisible && s.subtitleText === cue.text,
      JSON.stringify(s.subtitleText));
  }
  const gap = await seek(750); // 25.0 s, between cues 3 and 4
  record("no subtitle at F0750 (gap)", !gap.subtitleVisible);

  console.log("[5] collision on sampled short frames (5/segment)");
  const sampleFrames = [];
  for (let seg = 0; seg < 12; seg++)
    for (const off of [1, 38, 75, 113, 150]) sampleFrames.push(seg * 150 + off);
  const samples = await page.evaluate((frames) =>
    frames.map((sf) => {
      const s = window.__bwmShortSample(sf);
      const pen = (c) => (c && c.visible !== false && typeof c.clear === "number")
        ? Math.max(0, -c.clear) : 0;
      return { sf, beat: s.beat, source: s.sourceFrame,
        penKael: pen(s.collision.kael), penFox: pen(s.collision.fox),
        penLucien: pen(s.collision.lucien), penCam: pen(s.collision.cam),
        camSurface: s.collision.cam.clear + 0.35,
        camCorrection: s.collision.cam.correction,
        occlusion: s.collision.occlusion, fov: s.camera.fov,
        aspect: s.camera.aspect, subtitle: s.subtitle };
    }), sampleFrames);
  const maxPen = Math.max(...samples.flatMap((s) =>
    [s.penKael, s.penFox, s.penLucien, s.penCam]));
  const minSurface = Math.min(...samples.map((s) => s.camSurface));
  const maxCorr = Math.max(...samples.map((s) => s.camCorrection));
  report.collision = { sampled: samples.length, maxPenetration: maxPen,
    minCameraSurface: minSurface, maxCameraCorrection: maxCorr, samples };
  record(`penetration 0 on ${samples.length} sampled short frames`,
    maxPen <= 1e-6, `max penetration ${maxPen}`);
  record("camera surface distance >= 0.35 m", minSurface >= 0.35 - 1e-6,
    `min ${minSurface.toFixed(3)} m, max reframe correction ${maxCorr.toFixed(3)} m`);
  record("camera aspect 9:16 in samples",
    samples.every((s) => Math.abs(s.aspect - 9 / 16) < 1e-6),
    `aspect ${samples[0]?.aspect}`);

  console.log("[6] contact stills per segment + cover");
  const stage = page.locator(".stage");
  for (let seg = 0; seg < 12; seg++) {
    for (const off of [30, 75, 135]) {
      const f = seg * 150 + off;
      const s = await seek(f);
      await page.evaluate(() => new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30)))));
      const file = `frames/S${String(seg + 1).padStart(2, "0")}-F${pad(f)}.png`;
      await stage.screenshot({ path: resolve(outDir, file) });
      // End-card still (S12 late) is black + text by design: lower bar.
      const endCard = seg === 11 && off === 135;
      const nonBlank = endCard
        ? s.max >= 30 && s.std > 0.5
        : s.std > 2.5 && s.max >= 30 && s.mean > 1;
      report.frames.push({ ...s, segment: seg + 1, file, nonBlank });
      record(`S${seg + 1} F${pad(f)} non-blank`, nonBlank,
        `mean ${s.mean} std ${s.std} max ${s.max} "${s.beatTitle}"` +
        (s.subtitleVisible ? ` sub=${JSON.stringify(s.subtitleText)}` : ""));
    }
  }
  const coverB64 = await page.evaluate((sf) => new Promise((done) => {
    window.__bwmShortCover(sf, (blob) => {
      const r = new FileReader();
      r.onload = () => done(String(r.result).split(",")[1]);
      r.readAsDataURL(blob);
    });
  }), COVER_FRAME);
  const coverBuf = Buffer.from(coverB64, "base64");
  writeFileSync(resolve(outDir, "cover.png"), coverBuf);
  const cw = coverBuf.readUInt32BE(16), ch = coverBuf.readUInt32BE(20);
  record("cover PNG 1080x1920", cw === 1080 && ch === 1920 && coverBuf.length > 10000,
    `${cw}x${ch}, ${coverBuf.length} bytes, frame ${COVER_FRAME}`);

  console.log("[7] console + network hygiene");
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
    `<figure><img src="${f.file}" alt="S${f.segment} F${pad(f.frame)}">` +
    `<figcaption>S${f.segment} · F${pad(f.frame)} · ${f.beatTitle}` +
    `<br>mean ${f.mean} std ${f.std} max ${f.max}</figcaption></figure>`).join("\n");
  writeFileSync(resolve(outDir, "contact-sheet.html"),
    `<!doctype html><meta charset="utf-8"><title>Ep02 Short QA contact sheet</title>` +
    `<style>body{background:#0b0f18;color:#dbe4f2;font-family:system-ui}` +
    `.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}` +
    `figure{margin:0}img{width:100%}figcaption{font-size:13px;padding:4px 2px}</style>` +
    `<h1>THE BOY WITHOUT MAGIC Ep02 Short — QA contact sheet (9:16)</h1>` +
    `<p>SwiftShader (720x1280 internal). Director check: subject in frame, ` +
    `headroom, subtitle safe zone, fox/key/guardian readability. ` +
    `Cover: cover.png (frame ${COVER_FRAME}).</p><div class="grid">${rows}</div>`);
  const summary = [
    `SHORT QA ${report.pass ? "PASSED" : "FAILED"} — ` +
    `${report.checks.filter((c) => c.pass).length}/${report.checks.length} checks`,
    `collision sampled=${report.collision.sampled ?? "?"} ` +
    `maxPenetration=${report.collision.maxPenetration ?? "?"} ` +
    `minCameraSurface=${report.collision.minCameraSurface?.toFixed?.(3) ?? "?"}`,
    ...report.frames.map((f) =>
      `S${f.segment} F${pad(f.frame)} mean=${f.mean} std=${f.std} max=${f.max}` +
      (f.nonBlank ? "" : " BLANK?")),
    ...(report.fatal ? [`FATAL: ${report.fatal}`] : []),
  ].join("\n");
  writeFileSync(resolve(outDir, "summary.txt"), summary + "\n");
  console.log(`\n${summary}\nArtifacts in ${outDir}`);
}
process.exit(failures ? 1 : 0);
