// Frame-exact GPU master renderer for THE BOY WITHOUT MAGIC Episode 01.
//
// The player's browser button is a real-time preview. This renderer instead
// asks the page for one exact 1920x1080 composite per authored frame, takes
// one binary screenshot of that canvas, and streams the JPEG frames into
// ffmpeg at a constant 24 fps. A slow frame therefore costs time, never a
// dropped or duplicated frame.
//
// Usage:
//   node render/render-gpu.mjs [output.mp4]
//   node render/render-gpu.mjs --workers 3 --quality 94
//   node render/render-gpu.mjs --preview
//   node render/render-gpu.mjs --frames 1-240 --out output/test.mp4

import { chromium } from "playwright";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const indexPath = resolve(root, "index.html");
const indexUrl = pathToFileURL(indexPath).href;
const outputDir = resolve(root, "output");
mkdirSync(outputDir, { recursive: true });

const argv = process.argv.slice(2);
function argValue(name, fallback) {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--")
    ? argv[i + 1]
    : fallback;
}
const positional = argv[0] && !argv[0].startsWith("--") ? argv[0] : undefined;
const outPath = resolve(
  root,
  argValue("--out", positional || "output/the-boy-without-magic_ep01_gpu_1080p24.mp4"),
);
const fps = 24;
const width = 1920;
const height = 1080;
const totalFrames = 4320;
let workers = Math.max(1, Math.min(4, parseInt(argValue("--workers", "3"), 10) || 3));
const jpegQuality = Math.max(80, Math.min(100, parseInt(argValue("--quality", "94"), 10) || 94));
const preset = argValue("--preset", "medium");
const crf = argValue("--crf", "18");
const preview = argv.includes("--preview");
const allowSoftware = argv.includes("--allow-software");
const noAudio = argv.includes("--no-audio");
const keepSegments = argv.includes("--keep-segments");
const segmentRoot = resolve(outputDir, `gpu-segments-${process.pid}`);

const rangeArg = argValue("--frames", preview ? "1,1800,3600,4320" : `1-${totalFrames}`);
let renderRange;
if (rangeArg.includes("-")) {
  const [a, b] = rangeArg.split("-").map((x) => parseInt(x, 10));
  renderRange = [Math.max(1, a || 1), Math.min(totalFrames, b || totalFrames)];
} else {
  renderRange = rangeArg.split(",").map((x) => Math.max(1, Math.min(totalFrames, parseInt(x, 10))));
}

const chromeCandidates = [
  process.env.CHROME,
  resolve(process.env.HOME || "", ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome"),
  resolve(process.env.HOME || "", ".cache/ms-playwright/chromium-1254/chrome-linux64/chrome"),
  "/home/user/.faceless-shorts/chrome/chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const executablePath = chromeCandidates.find((p) => existsSync(p));
if (!executablePath) throw new Error("No Chromium/Chrome executable found");

const browserArgs = [
  "--no-sandbox",
  "--disable-dev-shm-usage",
  "--enable-gpu",
  "--ignore-gpu-blocklist",
  "--use-gl=angle",
  "--use-angle=gl",
  "--enable-zero-copy",
  "--disable-gpu-vsync",
  "--disable-frame-rate-limit",
  "--disable-background-timer-throttling",
  "--disable-renderer-backgrounding",
  "--disable-backgrounding-occluded-windows",
  "--force-color-profile=srgb",
  "--hide-scrollbars",
  "--autoplay-policy=no-user-gesture-required",
];

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", ...opts });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${(r.stderr || r.stdout || "").slice(0, 500)}`);
  return r.stdout;
}

function probe(file) {
  const txt = run("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=nb_frames,avg_frame_rate,duration,width,height",
    "-of", "json", file,
  ]);
  return JSON.parse(txt).streams?.[0] || {};
}

function splitRanges(workers) {
  const ranges = [];
  const base = Math.floor(totalFrames / workers);
  let start = 1;
  for (let i = 0; i < workers; i++) {
    const end = i === workers - 1 ? totalFrames : start + base - 1;
    ranges.push([start, end]);
    start = end + 1;
  }
  return ranges;
}

async function openWorker(label) {
  const browser = await chromium.launch({ headless: true, executablePath, args: browserArgs });
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    colorScheme: "dark",
    reducedMotion: "reduce",
    acceptDownloads: false,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(indexUrl, { waitUntil: "load", timeout: 120_000 });
  await page.waitForFunction(
    () => /F\d{4}/.test(document.getElementById("frameNo")?.textContent || ""),
    { timeout: 120_000 },
  );
  const info = await page.evaluate(() => window.__bwmCapture.begin("final", 1920, 1080));
  const gpu = /swiftshader|software|llvmpipe|basic render/i.test(info.renderer || "");
  if (gpu && !allowSoftware) {
    await browser.close();
    throw new Error(`[${label}] GPU backend resolved to software: ${info.renderer}`);
  }
  return { label, browser, context, page, errors, info };
}

async function renderSegment(index, [first, last], done) {
  const label = `w${index + 1}`;
  const w = await openWorker(label);
  const count = last - first + 1;
  const segPath = resolve(segmentRoot, `segment-${String(index).padStart(2, "0")}.mp4`);
  console.log(`[${label}] F${String(first).padStart(4, "0")}-F${String(last).padStart(4, "0")} · ${count} frames · ${w.info.renderer}`);

  // Compile the shaders that this segment will use before the timed loop.
  const warm = Math.min(12, count);
  for (let i = 0; i < warm; i++) {
    await w.page.evaluate((f) => window.__bwmCapture.frame(f), first + i);
  }
  await w.page.screenshot({ clip: { x: 0, y: 0, width, height }, type: "jpeg", quality: jpegQuality });

  const ff = spawn("ffmpeg", [
    "-y", "-hide_banner", "-loglevel", "error",
    "-f", "image2pipe", "-framerate", String(fps), "-vcodec", "mjpeg", "-i", "-",
    "-an", "-c:v", "libx264", "-preset", preset, "-crf", String(crf),
    "-pix_fmt", "yuv420p", "-g", "48", "-keyint_min", "24", "-sc_threshold", "0",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-movflags", "+faststart", segPath,
  ], { stdio: ["pipe", "ignore", "pipe"] });
  let ffErr = "";
  ff.stderr.on("data", (d) => { ffErr += d.toString(); });

  const t0 = Date.now();
  for (let f = first; f <= last; f++) {
    await w.page.evaluate((frame) => window.__bwmCapture.frame(frame), f);
    const buf = await w.page.screenshot({
      clip: { x: 0, y: 0, width, height },
      type: "jpeg",
      quality: jpegQuality,
      animations: "disabled",
      caret: "hide",
    });
    if (!ff.stdin.write(buf)) await once(ff.stdin, "drain");
    done(1);
    if (f === first || f % 24 === 0 || f === last) {
      const elapsed = (Date.now() - t0) / 1000;
      const n = f - first + 1;
      const rate = n / elapsed;
      const eta = (count - n) / rate;
      console.log(`[${label}] F${String(f).padStart(4, "0")} ${n}/${count} · ${rate.toFixed(2)} fps · ETA ${(eta / 60).toFixed(1)} min`);
    }
  }
  ff.stdin.end();
  await once(ff, "close");
  if (ff.exitCode !== 0) throw new Error(`[${label}] ffmpeg segment failed: ${ffErr.slice(-1200)}`);
  if (w.errors.length) console.warn(`[${label}] page warnings: ${w.errors.slice(-3).join(" | ")}`);
  const p = probe(segPath);
  console.log(`[${label}] segment done: ${p.nb_frames || "?"} frames, ${p.width}x${p.height}`);
  await w.browser.close();
  return segPath;
}

async function previewFrames() {
  const dir = resolve(outputDir, "preview");
  mkdirSync(dir, { recursive: true });
  const w = await openWorker("preview");
  for (const f of renderRange) {
    await w.page.evaluate((frame) => window.__bwmCapture.frame(frame), f);
    const file = resolve(dir, `F${String(f).padStart(4, "0")}.jpg`);
    const buf = await w.page.screenshot({ clip: { x: 0, y: 0, width, height }, type: "jpeg", quality: 94 });
    writeFileSync(file, buf);
    console.log(`preview ${file}`);
  }
  await w.browser.close();
  return dir;
}

if (preview) {
  const dir = await previewFrames();
  console.log(`\nPreview frames written to ${dir}`);
  process.exit(0);
}

if (renderRange.length === 2) workers = 1;
rmSync(segmentRoot, { recursive: true, force: true });
mkdirSync(segmentRoot, { recursive: true });
const ranges = renderRange.length === 2 ? [renderRange] : splitRanges(workers);
const total = ranges.reduce((n, [a, b]) => n + (b - a + 1), 0);
let rendered = 0;
const started = Date.now();
console.log(`GPU master: ${width}x${height} · ${fps} fps · ${total} frames · ${ranges.length} worker(s) · JPEG q${jpegQuality} → x264 CRF ${crf}`);

const segments = await Promise.all(
  ranges.map((range, i) => renderSegment(i, range, (n) => { rendered += n; })),
);

const concatList = resolve(segmentRoot, "concat.txt");
writeFileSync(concatList, segments.map((p) => `file '${p.replaceAll("'", "'\\''")}'`).join("\n") + "\n");
const videoOnly = resolve(segmentRoot, "video-only.mp4");
run("ffmpeg", [
  "-y", "-hide_banner", "-loglevel", "error",
  "-f", "concat", "-safe", "0", "-i", concatList,
  "-c", "copy", "-an", videoOnly,
]);

mkdirSync(dirname(outPath), { recursive: true });
const audioPath = resolve(root, "audio/final-mix.wav");
const hasAudio = !noAudio && existsSync(audioPath);
if (!noAudio && !hasAudio) {
  console.warn(`warning: ${audioPath} is missing; writing a silent master. Run npm run audio:score && npm run audio:mix first.`);
}
if (hasAudio) {
  run("ffmpeg", [
    "-y", "-hide_banner", "-loglevel", "error",
    "-i", videoOnly, "-i", audioPath,
    "-map", "0:v:0", "-map", "1:a:0",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
    "-shortest", "-movflags", "+faststart", outPath,
  ]);
} else {
  run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", videoOnly, "-c", "copy", "-movflags", "+faststart", outPath]);
}

const p = probe(outPath);
const seconds = (Date.now() - started) / 1000;
console.log(`\nMaster written: ${outPath}`);
console.log(`frames=${p.nb_frames} fps=${p.avg_frame_rate} size=${p.width}x${p.height} duration=${p.duration}s`);
console.log(`GPU render wall time ${(seconds / 60).toFixed(1)} min · ${(total / seconds).toFixed(2)} output frames/s · audio=${hasAudio ? "yes" : "no"}`);
if (!keepSegments) rmSync(segmentRoot, { recursive: true, force: true });
if (String(p.nb_frames) !== String(total) || p.avg_frame_rate !== "24/1" || p.width !== width || p.height !== height) {
  console.error("FRAME CONTRACT FAILED");
  process.exit(2);
}
console.log("FRAME CONTRACT OK — exact 24/1 fps, 1920x1080, no real-time pacing");
