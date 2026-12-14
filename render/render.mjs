// CI renderer for THE BOY WITHOUT MAGIC (legacy full-film path; the
// workflow renders per-beat via render-beats.mjs). Episode selected by
// EPISODE env: ep01 default (index.html), ep02 (episode-02/index.html).
//
// Drives the film player's own frame-paced "Render WebM" flow in headless
// Chromium (SwiftShader software WebGL): every one of the 4320 frames is
// composited at 1920x1080 with subtitles burned in and captured via
// MediaRecorder. On software WebGL a frame can take longer than 1/24 s, so
// the WebM's wall-clock duration may exceed 180 s; the workflow re-times it
// to exact constant 24 fps with ffmpeg (setpts by frame index), which keeps
// every rendered frame on the film's timeline.
//
// Usage: [EPISODE=ep01|ep02] node render/render.mjs [output.webm]

import { chromium } from "playwright";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const EPISODES = {
  ep01: "index.html",
  ep02: "episode-02/index.html",
};
const episode = process.env.EPISODE || "ep01";
if (!EPISODES[episode]) {
  console.error(`unknown EPISODE '${episode}' (expected ep01 or ep02)`);
  process.exit(1);
}
const here = dirname(fileURLToPath(import.meta.url));
const indexHtml = resolve(here, "..", EPISODES[episode]);
if (!existsSync(indexHtml)) {
  console.error(`${episode} render: missing ${EPISODES[episode]}`);
  process.exit(1);
}
const outPath = resolve(process.argv[2] || "output/film.webm");
mkdirSync(dirname(outPath), { recursive: true });

const RENDER_TIMEOUT_MS = 100 * 60 * 1000; // generous: software WebGL is slow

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
const context = await browser.newContext({
  viewport: { width: 1920, height: 1200 },
  acceptDownloads: true,
});
const page = await context.newPage();
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning")
    console.log(`[page:${m.type()}] ${m.text()}`);
});
page.on("pageerror", (e) => console.log(`[pageerror] ${e.message}`));

console.log("Opening", indexHtml);
await page.goto(pathToFileURL(indexHtml).href, { waitUntil: "load" });

// Wait for the player + first film frame.
await page.waitForSelector("#webmBtn", { timeout: 60_000 });
await page.waitForFunction(
  () => {
    const el = document.getElementById("frameNo");
    return el && /F\d{4}/.test(el.textContent || "");
  },
  { timeout: 120_000 },
);
const glInfo = await page.evaluate(() => {
  const c = document.createElement("canvas");
  const gl = c.getContext("webgl2") || c.getContext("webgl");
  if (!gl) return "no webgl";
  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  return dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "unknown";
});
console.log("WebGL renderer:", glInfo);

// Full-film mode, then the player's own Render WebM button.
await page.click('button[data-mode="full"]');
const downloadPromise = page.waitForEvent("download", {
  timeout: RENDER_TIMEOUT_MS,
});
console.log("Starting full-film WebM render (4320 frames)…");
const t0 = Date.now();
await page.click("#webmBtn");

// Progress logging while the frame-paced render runs.
let lastLog = "";
const poll = setInterval(async () => {
  try {
    const text = await page.evaluate(() => {
      const m = /Rendering F\d{4} · \d+%|Done — silent WebM downloaded\.|The render failed[^\n]*/.exec(
        document.body.innerText,
      );
      return m ? m[0] : "";
    });
    if (text && text !== lastLog) {
      lastLog = text;
      const mins = ((Date.now() - t0) / 60000).toFixed(1);
      console.log(`[${mins} min] ${text}`);
      if (text.startsWith("The render failed")) {
        console.error("Player reported render failure");
        process.exit(2);
      }
    }
  } catch {
    /* page busy rendering; try again next tick */
  }
}, 20_000);

const download = await downloadPromise;
clearInterval(poll);
await download.saveAs(outPath);
console.log(
  `Download saved: ${outPath} (${download.suggestedFilename()}) in ${(
    (Date.now() - t0) /
    60000
  ).toFixed(1)} min`,
);
await browser.close();
