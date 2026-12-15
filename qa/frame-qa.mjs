// Frame-level QA for THE BOY WITHOUT MAGIC Episode 2 — QA seat draft.
// Integrator: adopt as qa/frame-qa.mjs in the repo. CI only (headless
// Chromium, SwiftShader, same launch flags as qa/qa.mjs). Never commit
// the PNGs it writes; artifacts only.
//
// Modes:
//   node qa/frame-qa.mjs [outDir]              numeric pass, all 4320
//                                              authored frames (needs
//                                              window.__bwmQaSample, see
//                                              bwm-qa-hook.js.txt)
//   node qa/frame-qa.mjs [outDir] --contact    + 432 contact stills
//                                              (beat-local 10..120)
//   node qa/frame-qa.mjs [outDir] --pixel-only contact/hash/subtitle
//                                              checks that work TODAY,
//                                              without the hook
// Exit 1 on any FAIL-severity finding. WARN findings are reported but
// do not fail the job until the baseline is clean (see report §7).

import { chromium } from "playwright";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, ".."); // qa/ -> repo root (adjust if kept elsewhere)
const outDir = resolve(process.argv[2] || "qa-frame-output");
const CONTACT = process.argv.includes("--contact") || process.argv.includes("--pixel-only");
const PIXEL_ONLY = process.argv.includes("--pixel-only");
const EPISODE = process.env.EPISODE || "ep02";
const EP_CFG = {
  ep02: { html: "episode-02/index.html", srt: "episode-02/subtitles.srt" },
  ep03: { html: "episode-03/index.html", srt: "episode-03/subtitles.srt" },
  ep04: { html: "episode-04/index.html", srt: "episode-04/subtitles.srt" },
  ep05: { html: "episode-05/index.html", srt: "episode-05/subtitles.srt" },
}[EPISODE];
if (!EP_CFG) { console.error(`unknown EPISODE '${EPISODE}' (expected ep02, ep03, ep04 or ep05)`); process.exit(1); }
const HTML = resolve(root, EP_CFG.html);
const SRT = resolve(root, EP_CFG.srt);
mkdirSync(resolve(outDir, "frames"), { recursive: true });
if (!existsSync(HTML)) { console.error(`missing ${HTML}`); process.exit(1); }

const FPS = 24, FRAMES = 4320, BEAT = 120;
const BEAT_RANGES = EPISODE === "ep05" ? [[1,127],[128,254],[255,381],[382,508],[509,635],[636,762],[763,889],[890,1016],[1017,1144],[1145,1271],[1272,1398],[1399,1525],[1526,1652],[1653,1779],[1780,1906],[1907,2033],[2034,2160],[2161,2287],[2288,2414],[2415,2541],[2542,2668],[2669,2795],[2796,2922],[2923,3049],[3050,3176],[3177,3304],[3305,3431],[3432,3558],[3559,3685],[3686,3812],[3813,3939],[3940,4066],[4067,4193],[4194,4320]]
  : EPISODE === "ep04" ? [[1,92],[93,184],[185,276],[277,368],[369,460],[461,551],[552,643],[644,735],[736,827],[828,919],[920,1011],[1012,1103],[1104,1195],[1196,1287],[1288,1379],[1380,1471],[1472,1563],[1564,1654],[1655,1746],[1747,1838],[1839,1930],[1931,2022],[2023,2114],[2115,2206],[2207,2298],[2299,2390],[2391,2482],[2483,2574],[2575,2666],[2667,2757],[2758,2849],[2850,2941],[2942,3033],[3034,3125],[3126,3217],[3218,3309],[3310,3401],[3402,3493],[3494,3585],[3586,3677],[3678,3769],[3770,3860],[3861,3952],[3953,4044],[4045,4136],[4137,4228],[4229,4320]] : null;
const NBEATS = BEAT_RANGES ? BEAT_RANGES.length : 36;
const pad = (n) => String(n).padStart(4, "0");
const beatOf = (f) => BEAT_RANGES
  ? Math.max(0, BEAT_RANGES.findIndex((r) => f <= r[1]))
  : Math.min(35, Math.floor((f - 1) / BEAT));

// ---- thresholds (report §3; units: metres, authored frames) ----
const T = {
  footSlideWarn: 0.12, footSlideFail: 0.38,       // m/s, planted sole
  rootAccelFail: 0.006,                            // m/frame^2
  rootJerkFail: 0.0015,                            // m/frame^3
  jointPopWarn: 10, jointPopFail: 19,               // deg/frame
  jointJerkFail: 8,                                // deg/frame^2
  rootYawRateFail: 4,                              // deg/frame sustained
  camVelFail: 0.03, camAccelFail: 0.0015,          // m/frame, m/frame^2
  camAngFail: 0.48, fovRateFail: 0.08,             // deg/frame
  penFail: -0.015, floatWarn: 0.04,                // sole - support, m
  foxAttachWarn: 0.12, foxAttachFail: 0.20,        // m to nearest shoulder
  platSyncFail: 0.03,                              // |sole - platform top|
  propJumpFail: 0.09,                              // m/frame, unscripted
  nonBlank: { stdMin: 2.5, maxMin: 30, meanMin: 1 },
};
// Frames where a hard camera cut is authored (beat starts). The pair
// (f-1, f) is exempt from camera continuity but reported as a cut.
const CUT_FRAMES = new Set(BEAT_RANGES
  ? BEAT_RANGES.slice(1).map((r) => r[0])
  : Array.from({ length: 35 }, (_, i) => (i + 1) * BEAT + 1));
// Authored visibility toggles: [frame, what]. Anything else is a pop.
const VIS_WHITELIST = EPISODE === "ep05" ? new Map([
  [2288, "guards arrive"], [3559, "elara memory in"], [3686, "elara memory out"],
]) : EPISODE === "ep04" ? new Map([
  [920, "lucien voice/enters"],
]) : EPISODE === "ep03" ? new Map([
  [961, "lucien left behind"], [1081, "mira enters"], [2041, "watcher appears"],
  [2401, "watcher gone"], [3721, "hunters arrive"],
]) : new Map([
  [3241, "pendant->key swap"], [3900, "key pocketed"],
  [3961, "lucien enters"], [4140, "map into cloak"], [4235, "map unfolds"],
]);

const findings = [];
function find(sev, metric, frame, detail) {
  findings.push({ sev, metric, frame, beat: beatOf(frame) + 1, detail });
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a) => Math.hypot(a[0], a[1], a[2]);

// ---------- subtitle ground truth from the .srt ----------
function parseSrt(text) {
  const cues = [];
  for (const block of text.replace(/\r\n/g, "\n").trim().split(/\n\n+/)) {
    const lines = block.split("\n");
    const m = /^(\d{2}):(\d{2}):(\d{2}),(\d{3}) --> (\d{2}):(\d{2}):(\d{2}),(\d{3})$/
      .exec((lines[1] ?? "").trim());
    if (!m) continue;
    const t = (h, mi, s, ms) => +h * 3600 + +mi * 60 + +s + +ms / 1000;
    cues.push({ n: Number(lines[0]), start: t(m[1], m[2], m[3], m[4]),
      end: t(m[5], m[6], m[7], m[8]), text: lines.slice(2).join(" ").trim() });
  }
  return cues;
}
const cues = parseSrt(readFileSync(SRT, "utf8"));
// Page mapping (app.js SUBS): from = round(start*24)+1, to = round(end*24).
const cueFrames = cues.map((c) => ({
  ...c, from: Math.round(c.start * FPS) + 1, to: Math.round(c.end * FPS),
}));
function expectedSubtitle(f) {
  const c = cueFrames.find((q) => f >= q.from && f <= q.to);
  return c ? c.text : null;
}

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader", "--disable-dev-shm-usage", "--no-sandbox",
    "--autoplay-policy=no-user-gesture-required"],
});
const report = { episode: EPISODE, hookPresent: false, findings, beats: {} };
try {
  const page = await (await browser.newContext({
    viewport: { width: 960, height: 800 }, deviceScaleFactor: 1,
  })).newPage();
  page.setDefaultTimeout(120_000);
  const consoleErrors = [];
  page.on("pageerror", (e) => consoleErrors.push(e.message));
  await page.goto(pathToFileURL(HTML).href, { waitUntil: "load" });
  await page.waitForFunction(
    (n) => document.querySelectorAll(".beat").length === n &&
      /F\d{4}/.test(document.getElementById("frameNo")?.textContent || ""),
    NBEATS, { timeout: 120_000 });

  report.hookPresent = await page.evaluate(
    () => typeof window.__bwmQaSample === "function");
  console.log(`hook window.__bwmQaSample: ${report.hookPresent ? "present" : "MISSING"}`);

  // Seek + pixel stats in ONE page task (no preserveDrawingBuffer).
  async function seekPixels(f) {
    return page.evaluate((fr) => {
      const scrub = document.getElementById("scrub");
      scrub.value = String(fr);
      scrub.dispatchEvent(new Event("input", { bubbles: true }));
      const out = document.createElement("canvas");
      out.width = 480; out.height = 270;
      const x = out.getContext("2d");
      x.drawImage(document.getElementById("film"), 0, 0, 480, 270);
      x.drawImage(document.getElementById("grade"), 0, 0, 480, 270);
      const d = x.getImageData(0, 0, 480, 270).data;
      let h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0xdeadbeef, sum = 0, sumSq = 0, max = 0;
      for (let i = 0; i < d.length; i++) {
        h1 = Math.imul(h1 ^ d[i], 0x01000193);
        h2 = Math.imul(h2 ^ d[i], 0x85ebca6b);
      }
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        sum += lum; sumSq += lum * lum; if (lum > max) max = lum;
      }
      const n = d.length / 4, mean = sum / n;
      const subEl = document.getElementById("subtitle");
      return { frame: fr,
        hash: (h1 >>> 0).toString(16).padStart(8, "0") +
              (h2 >>> 0).toString(16).padStart(8, "0"),
        mean: +mean.toFixed(2),
        std: +Math.sqrt(Math.max(0, sumSq / n - mean * mean)).toFixed(2),
        max: Math.round(max),
        subtitleVisible: !subEl.hidden,
        subtitleText: document.getElementById("subtitleText").textContent,
        subtitleOpacity: Number(subEl.style.opacity || 1) };
    }, f);
  }

  // ---- [A] deterministic seek hash, adversarial order ----
  // Every beat start/mid/end + prop-transition neighbourhoods. Seek in
  // a fixed shuffled order, away and back: stateful code (key
  // reparenting, cached FOV) must not change the pixels.
  const hashFrames = new Set();
  if (BEAT_RANGES) BEAT_RANGES.forEach((r) => hashFrames.add(Math.floor((r[0] + r[1]) / 2)));
  else for (let b = 0; b < 36; b++) [60].forEach((o) => hashFrames.add(b * BEAT + o));
  [2760, 2761, 3240, 3241, 3360, 3361, 3389, 3390, 3391, 3899, 3900,
   3960, 3961, 4019, 4020, 4139, 4140, 4234, 4235, 4313, 4314, 4319, 4320]
    .forEach((f) => hashFrames.add(f));
  const shuffled = [...hashFrames].sort((a, b) => ((a * 2654435761) >>> 0) - ((b * 2654435761) >>> 0));
  const firstHash = new Map();
  for (const f of shuffled) firstHash.set(f, await seekPixels(f));
  for (const f of [...hashFrames].sort((a, b) => a - b)) {
    const again = await seekPixels(f), first = firstHash.get(f);
    if (again.hash !== first.hash &&
        (Math.abs(again.mean - first.mean) > 1.5 || Math.abs(again.std - first.std) > 1.5))
      find("FAIL", "deterministic-hash", f,
        `mean ${again.mean} vs ${first.mean}, std ${again.std} vs ${first.std} (seek-order dependent state)`);
  }
  console.log(`[A] hash determinism: ${hashFrames.size} frames, shuffled then sorted`);

  // ---- [B] subtitle exactness at every cue edge + gap middles ----
  const subFrames = new Set([1, 72, 4320]);
  for (const c of cueFrames)
    [c.from - 2, c.from - 1, c.from, c.from + 1, c.to - 1, c.to, c.to + 1, c.to + 2]
      .forEach((f) => { if (f >= 1 && f <= FRAMES) subFrames.add(f); });
  for (const f of [...subFrames].sort((a, b) => a - b)) {
    const got = await page.evaluate((fr) => window.__bwmQaSubtitle(fr), f);
    const want = expectedSubtitle(f);
    if (got !== want)
      find("FAIL", "subtitle-exact", f, `DOM ${JSON.stringify(got)} != SRT ${JSON.stringify(want)}`);
  }
  console.log(`[B] subtitle edges: ${subFrames.size} frames vs ${cues.length} SRT cues`);

  // ---- [C] contact stills + luminance (432 = 12 per beat) ----
  if (CONTACT) {
    const stage = page.locator(".stage");
    const lum = [];
    const CLOSE_BEATS = new Set([8, 11, 12, 15, 19, 22, 27, 28, 34]);
    for (let b = 0; b < NBEATS; b++) {
      const offsets = BEAT_RANGES ? [18, 46, 74]
        : CLOSE_BEATS.has(b + 1) ? [20, 45, 60, 85, 100, 115] : [20, 60, 100];
      for (const o of offsets) {
        const f = BEAT_RANGES ? BEAT_RANGES[b][0] + o : b * BEAT + o;
        const s = await seekPixels(f);
        lum.push(s);
        await stage.screenshot({
          path: resolve(outDir, "frames", `B${String(b + 1).padStart(2, "0")}-F${pad(f)}.png`) });
        const fadeZone = f <= 72 || f >= 4314;
        const blank = !(s.std > T.nonBlank.stdMin && s.max >= T.nonBlank.maxMin &&
                        s.mean > T.nonBlank.meanMin);
        if (blank && !fadeZone)
          find("FAIL", "luminance-nonblank", f, `mean ${s.mean} std ${s.std} max ${s.max}`);
        if (f === 4320 && s.mean > 1)
          find("FAIL", "final-black", f, `F4320 mean ${s.mean}, expected cut to black`);
      }
    }
    report.luminance = lum;
    console.log(`[C] contact stills: ${lum.length}`);
  }

  // ---- [D] numeric frame pass (needs the hook) ----
  if (!PIXEL_ONLY && report.hookPresent) {
    const samples = [];
    for (let start = 1; start <= FRAMES; start += BEAT) {
      const chunk = await page.evaluate((a) => {
        const out = [];
        for (let f = a; f < a + 120; f++) out.push(window.__bwmQaSample(f));
        return out;
      }, start);
      samples.push(...chunk);
    }
    report.sampleCount = samples.length;
    analyse(samples);
    console.log(`[D] numeric pass: ${samples.length} frames`);
  } else if (!PIXEL_ONLY) {
    find("FAIL", "hook-missing", 1,
      "window.__bwmQaSample absent: joint/camera/prop metrics cannot run");
  }
  if (consoleErrors.length)
    find("FAIL", "console-errors", 1, consoleErrors.join(" | "));
} finally {
  await browser.close().catch(() => {});
}

// ---------- numeric analysis over per-frame samples ----------
// Sample schema: see bwm-qa-hook.js.txt. All positions world metres,
// angles degrees. Missing sub-objects are skipped, never guessed.
function analyse(S) {
  const at = (f) => S[f - 1];
  const supportY = (s, x, z) => {
    let y = 0; // chamber floor
    if (EPISODE === "ep05") {
      if (z >= 84) return -2.6;
      if (z >= 74) return -2.1 - 0.5 * (z - 74) / 10;
      if (z >= 54) return -2.1;
      if (z >= 44) return -2.1 + (54 - z) * 0.11;
      return -0.85;
    }
    if (EPISODE === "ep04") {
      if (z < 74) return -2.1;
      if (z >= 84) return -2.6;
      return -2.1 - 0.5 * (z - 74) / 10;
    }
    if (EPISODE === "ep03") {
      const lx = x - 140;
      y = (s.frame ?? 1) >= 3841 ? -2.1 : 0;
      if (Math.hypot(lx, z + 10.2) <= 2.0) y = Math.max(y, 0.30);
      if (Math.hypot(lx, z + 10.2) <= 1.4) y = Math.max(y, 0.55);
      if (Math.abs(lx + 2.4) <= 0.6 && z >= 30.8 && z <= 38.6) y = Math.max(y, 0.55);
      for (let i = 0; i < 10; i++)
        if (Math.abs(lx - 2.6) <= 0.75 && Math.abs(z - (49.85 + i * 0.68)) <= 0.42)
          y = Math.max(y, -0.21 * (i + 1));
      return y;
    }
    for (const p of s.props?.platforms ?? [])
      if (Math.abs(x - p.pos[0]) < 0.62 && Math.abs(z - p.pos[2]) < 0.52)
        y = Math.max(y, p.topY);
    const ledge = s.props?.ledge;
    if (ledge && Math.abs(x - ledge.pos[0]) < 0.75 && Math.abs(z - ledge.pos[2]) < 0.55)
      y = Math.max(y, ledge.topY);
    return y;
  };
  // run-length helper: report a sustained violation once, at its worst frame
  function sustained(metric, sev, values, limit, fmt) {
    let run = null;
    const flush = () => { if (run && run.len >= 6)
      find(sev, metric, run.worstF, fmt(run)); run = null; };
    values.forEach((v, i) => {
      if (v != null && v > limit) {
        if (!run) run = { len: 0, worst: 0, worstF: i + 1, from: i + 1 };
        run.len++; if (v > run.worst) { run.worst = v; run.worstF = i + 1; }
      } else flush();
    });
    flush();
  }

  for (const who of ((EPISODE === "ep04" || EPISODE === "ep05") ? ["kael", "lucien", "mira", "aurel"] : EPISODE === "ep03" ? ["kael", "lucien", "mira"] : ["kael", "lucien"])) {
    const vis = S.map((s) => s.actors?.[who]?.visible);
    // root velocity / accel / jerk
    const vel = S.map((s, i) => (i && vis[i] && vis[i - 1])
      ? sub(s.actors[who].root, S[i - 1].actors[who].root) : null);
    const spd = vel.map((v) => (v ? norm(v) : null));
    const acc = vel.map((v, i) => (v && vel[i - 1]) ? norm(sub(v, vel[i - 1])) : null);
    const jerk = acc.map((a, i) => (a != null && acc[i - 1] != null)
      ? Math.abs(a - acc[i - 1]) : null);
    sustained(`${who}-root-accel`, "FAIL", acc, T.rootAccelFail,
      (r) => `accel peak ${r.worst.toFixed(4)} m/f^2 over F${r.from}+${r.len}`);
    sustained(`${who}-root-jerk`, "WARN", jerk, T.rootJerkFail,
      (r) => `jerk peak ${r.worst.toFixed(4)} m/f^3 over F${r.from}+${r.len}`);
    // gliding: root moves while walk == 0 and not kneeling-transition
    sustained(`${who}-glide-no-walk`, "FAIL",
      S.map((s, i) => (spd[i] != null && (s.pose?.[who]?.walk ?? 0) < 0.05 &&
        (s.pose?.[who]?.kneel ?? 0) < 0.05 && (s.pose?.[who]?.knees ?? 0) < 0.05)
        ? spd[i] * FPS : null),
      0.08, (r) => `root moves ${(r.worst).toFixed(2)} m/s with walk=0, F${r.from}+${r.len}`);
    // foot slide + penetration/float, per foot
    for (const foot of ["soleL", "soleR"]) {
      const slide = S.map((s, i) => {
        if (!i || !vis[i]) return null;
        const sole = s.actors[who][foot], prev = S[i - 1].actors[who][foot];
        const gap = sole[1] - supportY(s, sole[0], sole[2]);
        if (gap > 0.02) return null; // swing / airborne: not planted
        return Math.hypot(sole[0] - prev[0], sole[2] - prev[2]) * FPS; // m/s
      });
      sustained(`${who}-${foot}-slide`, "FAIL", slide, T.footSlideFail,
        (r) => `planted sole slides ${r.worst.toFixed(2)} m/s peak, F${r.from}+${r.len}`);
      sustained(`${who}-${foot}-slide-warn`, "WARN", slide, T.footSlideWarn,
        (r) => `planted sole slides ${r.worst.toFixed(2)} m/s peak, F${r.from}+${r.len}`);
      S.forEach((s, i) => {
        if (!vis[i]) return;
        const sole = s.actors[who][foot];
        const gap = sole[1] - supportY(s, sole[0], sole[2]);
        if (gap < T.penFail && (s.pose?.[who]?.kneel ?? 0) < 0.5)
          find("FAIL", `${who}-${foot}-penetration`, i + 1,
            `sole ${(gap * 1000).toFixed(0)}mm below support`);
      });
    }
    // joint pops: angular delta per frame, named joints from the hook
    const joints = ["rootYaw", "torsoX", "torsoY", "headX", "headY",
      "shoulderLX", "shoulderRX", "elbowLX", "elbowRX",
      "hipLX", "hipRX", "kneeLX", "kneeRX"];
    for (const j of joints) {
      const d = S.map((s, i) => {
        if (!i || !vis[i] || !vis[i - 1]) return null;
        let a = s.actors[who].angles?.[j], b = S[i - 1].actors[who].angles?.[j];
        if (a == null || b == null) return null;
        let dd = Math.abs(a - b); if (dd > 180) dd = 360 - dd;
        return dd;
      });
      d.forEach((v, i) => {
        if (v != null && v > T.jointPopFail)
          find("FAIL", `${who}-${j}-pop`, i + 1, `${v.toFixed(1)} deg in one frame`);
      });
      if (j === "rootYaw")
        sustained(`${who}-yaw-spin`, "FAIL", d, T.rootYawRateFail,
          (r) => `root yaw ${r.worst.toFixed(1)} deg/f sustained, F${r.from}+${r.len}`);
    }
  }

  // fox-on-shoulder attachment, beats 15-19 (F1681-2280)
  const attach = S.map((s, i) => {
    const f = i + 1;
    if (EPISODE === "ep04" || EPISODE === "ep05") return null; // fox walks beside Kael, never carried
    if (EPISODE === "ep03") {
      // cradled at Kael's chest across the bridge, beats 21-24
      if (f < 2540 || f > 2940 || !s.actors?.fox?.visible) return null;
      const kr = s.actors.kael.root;
      return dist(s.actors.fox.root, [kr[0], kr[1] + 0.92, kr[2]]);
    }
    if (f < 1820 || f > 2140 || !s.actors?.fox?.visible) return null;
    const fox = s.actors.fox.root;
    const dL = dist(fox, s.actors.kael.shoulderL);
    const dR = dist(fox, s.actors.kael.shoulderR);
    return Math.min(dL, dR);
  });
  sustained("fox-shoulder-attach", "FAIL", attach, EPISODE === "ep03" ? 0.5 : T.foxAttachFail,
    (r) => `fox root ${r.worst.toFixed(2)}m from nearest shoulder, F${r.from}+${r.len}`);
  sustained("fox-shoulder-attach-warn", "WARN", attach, T.foxAttachWarn,
    (r) => `fox root ${r.worst.toFixed(2)}m from nearest shoulder, F${r.from}+${r.len}`);

  // camera continuity inside beats; cuts reported, not failed
  for (let i = 1; i < S.length; i++) {
    const f = i + 1, a = S[i - 1].camera, b = S[i].camera;
    if (!a || !b) continue;
    const v = dist(b.pos, a.pos);
    if (CUT_FRAMES.has(f)) {
      report.cuts = report.cuts ?? [];
      report.cuts.push({ frame: f, jump: +v.toFixed(2) });
      continue;
    }
    if (v > T.camVelFail)
      find("FAIL", "camera-velocity", f, `${v.toFixed(3)} m/frame inside beat`);
    const fovRate = Math.abs(b.fov - a.fov);
    if (fovRate > T.fovRateFail)
      find("FAIL", "camera-fov-rate", f, `${fovRate.toFixed(3)} deg/frame`);
    // view-direction angular rate
    const dir = (c) => { const d = sub(c.target, c.pos), n = norm(d) || 1;
      return [d[0] / n, d[1] / n, d[2] / n]; };
    const da = dir(a), db = dir(b);
    const cos = Math.min(1, Math.max(-1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2]));
    const ang = Math.acos(cos) * 180 / Math.PI;
    if (ang > T.camAngFail)
      find("FAIL", "camera-angular", f, `${ang.toFixed(2)} deg/frame inside beat`);
  }

  // prop continuity: position jumps + visibility toggles
  const propNames = (EPISODE === "ep04" || EPISODE === "ep05")
    ? ["key", "map", "gate", "lock", "shutters", "token"]
    : EPISODE === "ep03"
    ? ["door", "panel", "key", "archive", "map", "guardian", "watcher"]
    : ["door", "panel", "caseLid", "key", "scroll", "archive",
       "map", "drawer", "lantern", "guardian", "ledge"];
  for (const name of propNames) {
    for (let i = 1; i < S.length; i++) {
      const a = S[i - 1].props?.[name], b = S[i].props?.[name];
      if (!a || !b) continue;
      if (a.pos && b.pos && a.visible && b.visible) {
        const v = dist(b.pos, a.pos);
        // Ep03: map/key are carried at a run; continuity is judged
        // relative to the carrier root, not absolute speed.
        let limit = T.propJumpFail;
        if ((EPISODE === "ep03" || EPISODE === "ep04" || EPISODE === "ep05") && (name === "map" || name === "key")) {
          const ka = S[i - 1].actors?.kael?.root, kb = S[i].actors?.kael?.root;
          if (ka && kb) limit = Math.max(limit, dist(kb, ka) + 0.06);
        }
        if (v > limit)
          find("FAIL", `prop-${name}-jump`, i + 1, `moved ${v.toFixed(2)}m in one frame`);
      }
      if (a.visible !== b.visible && !VIS_WHITELIST.has(i + 1))
        find("WARN", `prop-${name}-visibility`, i + 1,
          `visible ${a.visible} -> ${b.visible} (not whitelisted)`);
    }
  }
  // platform sync: sole over a platform must rest on its top
  S.forEach((s, i) => {
    for (const foot of ["soleL", "soleR"]) {
      const sole = s.actors?.kael?.[foot];
      if (!sole) continue;
      for (const p of s.props?.platforms ?? [])
        if (Math.abs(sole[0] - p.pos[0]) < 0.62 && Math.abs(sole[2] - p.pos[2]) < 0.52 &&
            Math.abs(sole[1] - p.topY) > T.platSyncFail &&
            (s.pose?.kael?.walk ?? 0) > 0.05)
          find("WARN", "platform-sync", i + 1,
            `${foot} ${(sole[1] - p.topY).toFixed(2)}m from platform ${p.i} top`);
    }
  });
  void at;

  // ---- M19-M22 collision metrics (COLLISION-AUDIT.md S3.4) ----
  // Sampled every authored frame via the hook's collision block:
  // authoredClear = staging clearance before the resolver, clear =
  // post-resolve (what renders). Max post penetration must be 0.
  const coll = { maxPenetrationPost: 0, maxPenetrationAuthored: 0,
                 maxCorrection: 0, minCameraSurface: 9, actors: {} };
  for (const who of ((EPISODE === "ep04" || EPISODE === "ep05") ? ["kael", "fox", "lucien", "mira", "aurel", "cam"] : EPISODE === "ep03" ? ["kael", "fox", "lucien", "mira", "cam"] : ["kael", "fox", "lucien", "cam"])) {
    let worstPost = null, worstAuth = null, worstCorr = null, worstSup = null;
    S.forEach((smp, i) => {
      const c = smp.collision?.[who];
      if (!c || !c.visible) return;
      if (c.clear != null && (!worstPost || c.clear < worstPost.clear))
        worstPost = { frame: i + 1, clear: c.clear, id: c.worstId };
      if (c.authoredClear != null && (!worstAuth || c.authoredClear < worstAuth.clear))
        worstAuth = { frame: i + 1, clear: c.authoredClear, id: c.authoredId };
      if (c.correction != null && (!worstCorr || c.correction > worstCorr.correction))
        worstCorr = { frame: i + 1, correction: c.correction, id: c.correctionId ?? c.authoredId };
      if (c.authoredSupport != null && (!worstSup || c.authoredSupport < worstSup.v))
        worstSup = { frame: i + 1, v: c.authoredSupport, id: c.supportId };
      if (who === "cam" && c.surface != null)
        coll.minCameraSurface = Math.min(coll.minCameraSurface, c.surface);
    });
    coll.actors[who] = { worstPost, worstAuthored: worstAuth, worstCorrection: worstCorr,
                         worstAuthoredSupport: worstSup };
    if (worstPost) coll.maxPenetrationPost =
      Math.max(coll.maxPenetrationPost, -worstPost.clear);
    if (worstAuth) coll.maxPenetrationAuthored =
      Math.max(coll.maxPenetrationAuthored, -worstAuth.clear);
    if (worstCorr) coll.maxCorrection = Math.max(coll.maxCorrection, worstCorr.correction);
    // M19: post-resolve penetration FAIL; authored penetration WARN
    // (staging debt the resolver had to move), correction magnitude gated
    if (worstPost && worstPost.clear < -0.005)
      find("FAIL", `M19-${who}-penetration`, worstPost.frame,
        `post-resolve penetration ${(-worstPost.clear).toFixed(3)}m vs ${worstPost.id}`);
    if (worstAuth && worstAuth.clear < -0.005)
      find("WARN", `M19-${who}-authored-penetration`, worstAuth.frame,
        `authored penetration ${(-worstAuth.clear).toFixed(3)}m vs ${worstAuth.id} (resolver-corrected)`);
    if (worstCorr && worstCorr.correction > 0.25 && who !== "cam")
      find("FAIL", `M19-${who}-correction`, worstCorr.frame,
        `resolver moved root ${worstCorr.correction.toFixed(3)}m vs ${worstCorr.id} (staging relies on clipping)`);
    else if (worstCorr && worstCorr.correction > 0.08)
      find("WARN", `M19-${who}-correction`, worstCorr.frame,
        `resolver correction ${worstCorr.correction.toFixed(3)}m vs ${worstCorr.id}`);
    // M20: support sink (authored WARN, post FAIL) + sustained float WARN
    if (worstSup && worstSup.v < -0.02)
      find("WARN", `M20-${who}-authored-support-sink`, worstSup.frame,
        `authored root ${(-worstSup.v).toFixed(3)}m below ${worstSup.id} top (resolver-raised)`);
    S.forEach((smp, i) => {
      const c = smp.collision?.[who];
      if (c?.visible && c.support != null && c.support < -0.02 && !c.carried)
        find("FAIL", `M20-${who}-support-penetration`, i + 1,
          `root ${(-c.support).toFixed(3)}m below support top post-resolve`);
    });
    if (who !== "cam") sustained(`M20-${who}-support-float`, "WARN",
      S.map((smp) => { const c = smp.collision?.[who];
        // stepping over gaps / stepping down reads as floor float;
        // fox climbing to the shoulder is airborne by staging
        if (!c?.visible || c.carried || c.support == null) return null;
        if (c.supportId === "floor") return null;
        if (who === "fox" && (smp.actors?.fox?.root?.[1] ?? 0) > 0.25) return null; // climbing/carried
        return c.support; }),
      0.13, (r) => `root floats ${r.worst.toFixed(2)}m above support, F${r.from}+${r.len}`);
    // soft colliders (shard ring, rocks, scroll): WARN only
    let worstSoft = null;
    S.forEach((smp, i) => { const c = smp.collision?.[who];
      if (c?.visible && c.softClear != null && (!worstSoft || c.softClear < worstSoft.clear))
        worstSoft = { frame: i + 1, clear: c.softClear, id: c.softId }; });
    if (worstSoft && worstSoft.clear < -0.005)
      find("WARN", `M19-${who}-soft-clearance`, worstSoft.frame,
        `soft collider ${worstSoft.id} clearance ${worstSoft.clear.toFixed(3)}m`);
    coll.actors[who].worstSoft = worstSoft;
  }
  // M21: camera surface distance >= 0.35m everywhere (near plane 0.1)
  if (coll.minCameraSurface < 0.35) {
    let wf = 1, wv = 9;
    S.forEach((smp, i) => { const c = smp.collision?.cam;
      if (c?.visible && c.surface != null && c.surface < wv) { wv = c.surface; wf = i + 1; } });
    find("FAIL", "M21-camera-clearance", wf,
      `camera surface distance ${wv.toFixed(3)}m < 0.35m rule`);
  }
  // M22: occlusion runs > 24 consecutive frames inside a beat (WARN)
  for (const who of ((EPISODE === "ep04" || EPISODE === "ep05") ? ["kael", "fox", "mira", "aurel"] : EPISODE === "ep03" ? ["kael", "fox", "mira"] : ["kael", "fox"])) {
    let run = null;
    const flush = () => { if (run && run.len > 24)
      find("WARN", `M22-occlusion-${who}`, run.from,
        `${who} occluded by ${run.id} for ${run.len}f from F${run.from}`); run = null; };
    S.forEach((smp, i) => {
      const occ = smp.collision?.occlusion?.[who];
      const beat = beatOf(i + 1);
      if (occ && run && run.id === occ && run.beat === beat) run.len++;
      else { flush(); if (occ) run = { id: occ, len: 1, from: i + 1, beat }; }
    });
    flush();
  }
  report.collision = coll;

  // ---- director round 2 guards ----
  // Fox glow law: 0 everywhere, single 0.12 pulse in beat 20 only.
  S.forEach((smp, i) => {
    const f = i + 1, gl = smp.pose?.fox?.glow ?? 0;
    const inPulse = EPISODE === "ep04" ? (f >= 3310 && f <= 3401) : (EPISODE === "ep03" || EPISODE === "ep05") ? false : (f >= 2281 && f <= 2400);
    if (gl > 0.125 || (gl > 0.005 && !inPulse))
      find("FAIL", "fox-glow-law", f,
        `fox glow ${gl.toFixed(3)} outside beat-20 0.12 pulse allowance`);
  });
  // Case/tube clearance: no archive tube centre within 0.80 m (XZ,
  // y-overlapping the glass) of the case centre while both visible —
  // a tube on that line reads as passing through the glass case.
  let worstTube = null;
  S.forEach((smp, i) => {
    const cs = smp.props?.case, tubes = smp.props?.archive?.tubes;
    if (!cs?.visible || !smp.props?.archive?.visible || !tubes) return;
    for (const t of tubes) {
      if (t[1] < 0.75 || t[1] > 2.05) continue; // glass band y1.04-1.76 + tube r
      const d = Math.hypot(t[0] - cs.pos[0], t[2] - cs.pos[2]);
      if (!worstTube || d < worstTube.d) worstTube = { d, frame: i + 1 };
    }
  });
  report.caseTubeClearance = worstTube;
  if (worstTube && worstTube.d < 0.8)
    find("FAIL", "case-tube-clearance", worstTube.frame,
      `archive tube centre ${worstTube.d.toFixed(2)}m from case centre (<0.80m, reads through glass)`);
}

// ---------- report ----------
const fails = findings.filter((x) => x.sev === "FAIL");
const warns = findings.filter((x) => x.sev === "WARN");
// de-duplicate penetration/platform spam: keep first per beat+metric
const seen = new Set(), dedup = [];
for (const x of findings) {
  const k = `${x.metric}|${x.beat}`;
  if ((x.metric.includes("penetration") || x.metric === "platform-sync") && seen.has(k)) continue;
  seen.add(k); dedup.push(x);
}
report.findings = dedup;
report.pass = fails.length === 0;
writeFileSync(resolve(outDir, "frame-report.json"), JSON.stringify(report, null, 2));
const lines = [
  `${EPISODE.toUpperCase()} FRAME QA ${report.pass ? "PASSED" : "FAILED"} — ${fails.length} FAIL, ${warns.length} WARN`,
  `hook: ${report.hookPresent ? "present" : "MISSING"}`,
  ...dedup.map((x) => `${x.sev} beat ${x.beat} F${pad(x.frame)} ${x.metric}: ${x.detail}`),
];
writeFileSync(resolve(outDir, "frame-summary.txt"), lines.join("\n") + "\n");
console.log(lines.slice(0, 60).join("\n"));
console.log(`\nArtifacts in ${outDir} (frame-report.json, frame-summary.txt, frames/)`);
process.exit(report.pass ? 0 : 1);
