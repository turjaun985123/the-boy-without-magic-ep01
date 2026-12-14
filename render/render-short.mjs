// Chunk renderer for the Episode 2 Short (9:16, 60 s): renders one
// 5 s segment via the player's own frame-paced Render WebM in segment
// mode (150 genuinely evaluated frames at 30 fps, 1080x1920
// composite; internal software render 720x1280 upscaled, as the
// film's 720p-internal path). Segment 10 (index 9) also captures the
// 1080x1920 cover PNG (frame 1485, guardian coalescence).
// Usage: node render/render-short.mjs <segment 0-11> [outdir]

import { chromium } from "playwright";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const indexHtml = resolve(here, "..", "episode-02/short.html");
if (!existsSync(indexHtml)) {
  console.error("short render: missing episode-02/short.html");
  process.exit(1);
}
const segment = parseInt(process.argv[2] || "0", 10);
if (!(segment >= 0 && segment <= 11)) {
  console.error(`segment must be 0-11, got ${process.argv[2]}`);
  process.exit(1);
}
const outDir = resolve(process.argv[3] || "output");
mkdirSync(outDir, { recursive: true });
console.log(`rendering short segment ${segment + 1}/12 at 30 fps (episode-02/short.html)`);

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader",
         "--enable-unsafe-swiftshader", "--disable-dev-shm-usage",
         "--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 900, height: 1300 }, acceptDownloads: true });
const page = await context.newPage();
page.on("pageerror", (e) => console.log(`[pageerror] ${e.message}`));

async function loadPlayer() {
  await page.goto(`${pathToFileURL(indexHtml).href}?fps=30`, { waitUntil: "load" });
  await page.waitForSelector("#webmBtn", { timeout: 60_000 });
  await page.waitForFunction(
    () => document.querySelectorAll(".beat").length === 12 &&
          /F\d{4}/.test(document.getElementById("frameNo")?.textContent || ""),
    { timeout: 120_000 });
  const got = await page.evaluate(() => ({
    fps: window.__bwmRenderFps, short: !!window.__bwmShort }));
  if (!got.short || got.fps !== 30)
    throw new Error(`player short=${got.short} fps=${got.fps}, expected short 30 fps`);
}

async function renderSegment() {
  await page.click(`button.beat[data-beat="${segment}"]`);
  await page.click('button[data-mode="beat"]');
  const downloadPromise = page.waitForEvent("download", { timeout: 45 * 60 * 1000 });
  await page.click("#webmBtn");
  const download = await downloadPromise;
  const name = `segment-${String(segment + 1).padStart(2, "0")}.webm`;
  await download.saveAs(resolve(outDir, name));
  await page.waitForFunction(
    () => !document.getElementById("webmBtn").disabled, { timeout: 300_000 });
  return name;
}

await loadPlayer();
const t0 = Date.now();
let name;
try {
  name = await renderSegment();
} catch (e) {
  console.log(`segment ${segment + 1} failed (${e.message}); reloading, retrying once`);
  await loadPlayer();
  name = await renderSegment();
}
console.log(`${name} done in ${((Date.now() - t0) / 60000).toFixed(1)} min`);

if (segment === 9) {
  const coverB64 = await page.evaluate((sf) => new Promise((done) => {
    window.__bwmShortCover(sf, (blob) => {
      const r = new FileReader();
      r.onload = () => done(String(r.result).split(",")[1]);
      r.readAsDataURL(blob);
    });
  }), 1485);
  writeFileSync(resolve(outDir, "cover.png"), Buffer.from(coverB64, "base64"));
  console.log("cover.png captured (frame 1485)");
}
await browser.close();
