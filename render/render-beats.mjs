// Chunk renderer: renders selected beats (120 frames each) via the player's
// own frame-paced Render WebM in beat mode, one WebM per beat.
// Usage: node render/render-beats.mjs <beat,beat,...> [outdir]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const indexHtml = resolve(here, "..", "index.html");
const beats = (process.argv[2] || "0").split(",").map((s) => parseInt(s, 10));
const outDir = resolve(process.argv[3] || "output");
mkdirSync(outDir, { recursive: true });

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
await page.goto(pathToFileURL(indexHtml).href, { waitUntil: "load" });
await page.waitForSelector("#webmBtn", { timeout: 60_000 });
await page.waitForFunction(
  () => /F\d{4}/.test(document.getElementById("frameNo")?.textContent || ""),
  { timeout: 120_000 },
);

for (const beat of beats) {
  const t0 = Date.now();
  await page.click(`button.beat[data-beat="${beat}"]`);
  await page.click('button[data-mode="beat"]');
  const downloadPromise = page.waitForEvent("download", {
    timeout: 25 * 60 * 1000,
  });
  await page.click("#webmBtn");
  const download = await downloadPromise;
  const name = `beat-${String(beat + 1).padStart(2, "0")}.webm`;
  await download.saveAs(resolve(outDir, name));
  console.log(
    `${name} done in ${((Date.now() - t0) / 60000).toFixed(1)} min`,
  );
  // wait until controls re-enable before the next beat
  await page.waitForFunction(
    () => !document.getElementById("webmBtn").disabled,
    { timeout: 60_000 },
  );
}
await browser.close();
