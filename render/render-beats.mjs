// Chunk renderer: renders selected beats via the player's own frame-paced
// Render WebM in beat mode, one WebM per beat.
// Usage: RENDER_FPS=30 node render/render-beats.mjs <beat,beat,...> [outdir]
// At 30 fps each 5 s beat is 150 genuinely evaluated frames (the player
// evaluates scene state at t = i/30); at 24 fps it is the authored 120.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const indexHtml = resolve(here, "..", "index.html");
const beats = (process.argv[2] || "0").split(",").map((s) => parseInt(s, 10));
const outDir = resolve(process.argv[3] || "output");
const fps = [24, 30].includes(+process.env.RENDER_FPS)
  ? +process.env.RENDER_FPS
  : 24;
mkdirSync(outDir, { recursive: true });
console.log(`rendering beats ${beats.join(",")} at ${fps} fps`);

const browser = await chromium.launch({
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--disable-dev-shm-usage",
    "--no-sandbox",
  ],
});
const context = await browser.newContext({
  viewport: { width: 1920, height: 1200 },
  acceptDownloads: true,
});
const page = await context.newPage();
page.on("pageerror", (e) => console.log(`[pageerror] ${e.message}`));

async function loadPlayer() {
  await page.goto(`${pathToFileURL(indexHtml).href}?fps=${fps}`, {
    waitUntil: "load",
  });
  await page.waitForSelector("#webmBtn", { timeout: 60_000 });
  await page.waitForFunction(
    () => /F\d{4}/.test(document.getElementById("frameNo")?.textContent || ""),
    { timeout: 120_000 },
  );
  const got = await page.evaluate(() => window.__bwmRenderFps);
  if (got !== fps) throw new Error(`player render fps ${got} != ${fps}`);
}

async function renderBeat(beat) {
  await page.click(`button.beat[data-beat="${beat}"]`);
  await page.click('button[data-mode="beat"]');
  const downloadPromise = page.waitForEvent("download", {
    timeout: 45 * 60 * 1000,
  });
  await page.click("#webmBtn");
  const download = await downloadPromise;
  const name = `beat-${String(beat + 1).padStart(2, "0")}.webm`;
  await download.saveAs(resolve(outDir, name));
  // Controls re-enable after the download is handed off; on software
  // WebGL the page can be unresponsive for a while after a long beat
  // (this wait timing out at 30 s is what failed main run 48982677062).
  await page.waitForFunction(
    () => !document.getElementById("webmBtn").disabled,
    { timeout: 300_000 },
  );
  return name;
}

await loadPlayer();
for (const beat of beats) {
  const t0 = Date.now();
  let name;
  try {
    name = await renderBeat(beat);
  } catch (e) {
    console.log(`beat ${beat + 1} failed (${e.message}); reloading, retrying once`);
    await loadPlayer();
    name = await renderBeat(beat);
  }
  console.log(`${name} done in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
}
await browser.close();
