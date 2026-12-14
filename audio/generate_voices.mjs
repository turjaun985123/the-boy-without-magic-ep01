// Character voices for Episode 01.
//
// ElevenLabs is the primary performer. Every line is generated and cached
// separately so a re-run never pays for a line that already exists. If the
// CLI is missing, unauthenticated, out of credits, or the network is down,
// that line (or the whole cast) falls back to the local Kokoro models.
//
// Each raw take is trimmed, EQ'd lightly, resampled to 48 kHz stereo and
// fitted to its authored cue. The resulting WAVs and voice-manifest.json are
// the only inputs the final mix needs.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const dialogue = JSON.parse(readFileSync(resolve(here, "dialogue.json"), "utf8"));
const linesDir = resolve(here, "lines");
const processedDir = resolve(here, "processed");
mkdirSync(linesDir, { recursive: true });
mkdirSync(processedDir, { recursive: true });

const argv = process.argv.slice(2);
const force = argv.includes("--force");
const dryRun = argv.includes("--dry-run");
function argValue(name, fallback) {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : fallback;
}
const requestedProvider = argValue("--provider", "auto");

const elevenCandidates = [
  process.env.ELEVENLABS_CLI,
  "/home/user/.npm/_npx/3ec27755a3d7fccf/node_modules/.bin/elevenlabs",
  "/home/user/.local/bin/elevenlabs",
  "/usr/local/bin/elevenlabs",
  "/usr/bin/elevenlabs",
].filter(Boolean);
const elevenCli = elevenCandidates.find((p) => existsSync(p)) || null;
const kokoroPython = process.env.KOKORO_PYTHON
  || "/home/user/.faceless-shorts/venv/bin/python";
const kokoroWorker = process.env.KOKORO_WORKER
  || "/home/user/.agents/skills/cartoon-animation-25d/scripts/kokoro_tts.py";

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024, ...opts });
  if (r.error) throw r.error;
  if (r.status !== 0) {
    const msg = (r.stderr || r.stdout || "").trim().slice(-1800);
    throw new Error(`${cmd} exited ${r.status}: ${msg}`);
  }
  return r.stdout;
}

function duration(file) {
  const txt = run("ffprobe", [
    "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file,
  ]);
  return Number.parseFloat(txt.trim());
}

function volumeStats(file) {
  const r = spawnSync("ffmpeg", [
    "-hide_banner", "-nostats", "-i", file,
    "-af", "volumedetect", "-f", "null", "-",
  ], { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
  const text = `${r.stderr || ""}\n${r.stdout || ""}`;
  const mean = Number.parseFloat((text.match(/mean_volume:\s*(-?[\d.]+) dB/) || [])[1]);
  const peak = Number.parseFloat((text.match(/max_volume:\s*(-?[\d.]+) dB/) || [])[1]);
  return { mean: Number.isFinite(mean) ? mean : -24, peak: Number.isFinite(peak) ? peak : -6 };
}

function cueStart(line) {
  // A two-frame lead keeps consonants inside the authored subtitle.
  return Math.max(0, line.start - 2 / dialogue.fps);
}

function cueLength(line) {
  return line.end - cueStart(line) + 0.02;
}

function processTake(line, raw, provider) {
  const cast = dialogue.cast[line.speaker];
  const out = resolve(processedDir, `${line.id}.wav`);
  if (existsSync(out) && !force) return { out, provider };

  const isKael = cast.processing === "kael";
  const isGuardian = cast.processing === "guardian";
  const lowCut = isGuardian ? 52 : isKael ? 78 : 96;
  const presence = isGuardian ? 0.8 : isKael ? 1.6 : 1.2;
  const trim = [
    "silenceremove=start_periods=1:start_duration=0.04:start_threshold=-46dB",
    "areverse",
    "silenceremove=start_periods=1:start_duration=0.10:start_threshold=-46dB",
    "areverse",
    `highpass=f=${lowCut}:poles=2`,
    "lowpass=f=12500:poles=2",
    `equalizer=f=2800:t=q:w=1.2:g=${presence}`,
    "acompressor=threshold=-21dB:ratio=2.4:attack=8:release=180:makeup=1.5",
    "aresample=48000",
  ].join(",");
  const tmp = resolve(processedDir, `.${line.id}.tmp.wav`);
  run("ffmpeg", [
    "-y", "-hide_banner", "-loglevel", "error", "-i", raw,
    "-af", trim, "-ac", "2", "-c:a", "pcm_s16le", tmp,
  ]);

  let d = duration(tmp);
  const max = cueLength(line);
  let atempo = 1;
  if (d > max + 0.015) {
    atempo = Math.min(1.45, d / max);
    run("ffmpeg", [
      "-y", "-hide_banner", "-loglevel", "error", "-i", tmp,
      "-af", `atempo=${atempo.toFixed(4)}`, "-ac", "2", "-ar", "48000",
      "-c:a", "pcm_s16le", out,
    ]);
    rmSync(tmp, { force: true });
  } else {
    run("ffmpeg", [
      "-y", "-hide_banner", "-loglevel", "error", "-i", tmp,
      "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", out,
    ]);
    rmSync(tmp, { force: true });
  }
  d = duration(out);
  return { out, provider, atempo, duration: d };
}

function elevenGenerate(line) {
  const cast = dialogue.cast[line.speaker];
  const raw = resolve(linesDir, `${line.id}.mp3`);
  if (existsSync(raw) && !force) return { raw, provider: "elevenlabs" };
  if (!elevenCli) throw new Error("ElevenLabs CLI not found");
  const voiceSettings = JSON.stringify({
    stability: cast.stability,
    similarity_boost: cast.similarity,
    style: cast.style,
    use_speaker_boost: true,
    speed: cast.speed,
  });
  run(elevenCli, [
    "text-to-speech", "convert",
    "--text", line.text,
    "--voice-id", cast.elevenlabsVoiceId,
    "--model-id", cast.model,
    "--output-format", "mp3_44100_128",
    "--voice-settings", voiceSettings,
    "--output", raw,
  ], { timeout: 240000, env: { ...process.env, ELEVENLABS_OUTPUT: "json" } });
  if (!existsSync(raw) || !readFileSync(raw).length) throw new Error("ElevenLabs wrote no audio");
  return { raw, provider: "elevenlabs" };
}

function kokoroGenerate(missingLines) {
  const jobs = missingLines.map((line) => {
    const cast = dialogue.cast[line.speaker];
    return {
      id: line.id,
      text: line.text,
      voice: cast.kokoroVoice,
      speed: cast.speed,
      lang: cast.kokoroVoice.startsWith("b") ? "en-gb" : "en-us",
      outPath: resolve(linesDir, `${line.id}.kokoro.wav`),
    };
  });
  const jobsPath = resolve(linesDir, ".kokoro-jobs.json");
  writeFileSync(jobsPath, JSON.stringify(jobs, null, 2));
  run(kokoroPython, [kokoroWorker, jobsPath], { timeout: 600000 });
  return jobs;
}

async function main() {
  if (dryRun) {
    console.log(`ElevenLabs CLI: ${elevenCli || "not found"}`);
    console.log(`Kokoro: ${kokoroPython} ${kokoroWorker}`);
    for (const line of dialogue.lines) {
      console.log(`${line.id} ${line.speaker} ${cueStart(line).toFixed(3)}s–${line.end.toFixed(3)}s (${cueLength(line).toFixed(3)}s) "${line.text}"`);
    }
    return;
  }

  const results = new Map();
  const failed = [];
  for (const line of dialogue.lines) {
    if (requestedProvider === "kokoro") {
      failed.push(line);
      continue;
    }
    try {
      const { raw, provider } = elevenGenerate(line);
      results.set(line.id, { raw, provider });
      console.log(`[elevenlabs] ${line.id}`);
    } catch (e) {
      console.warn(`[elevenlabs] ${line.id} unavailable: ${String(e.message).split("\n")[0]}`);
      failed.push(line);
    }
  }

  if (failed.length) {
    const cached = failed.filter((line) => existsSync(resolve(linesDir, `${line.id}.kokoro.wav`)) && !force);
    const missing = failed.filter((line) => !cached.includes(line));
    if (missing.length) {
      console.log(`[kokoro] generating ${missing.length} fallback line(s)`);
      kokoroGenerate(missing);
    }
    for (const line of failed) {
      results.set(line.id, {
        raw: resolve(linesDir, `${line.id}.kokoro.wav`),
        provider: "kokoro",
      });
    }
  }

  const manifest = {
    project: dialogue.project,
    fps: dialogue.fps,
    sampleRate: 48000,
    channels: 2,
    generatedAt: new Date().toISOString(),
    lines: [],
  };
  for (const line of dialogue.lines) {
    const take = results.get(line.id);
    if (!take || !existsSync(take.raw)) throw new Error(`no take for ${line.id}`);
    const cast = dialogue.cast[line.speaker];
    const p = processTake(line, take.raw, take.provider);
    const d = duration(p.out);
    const v = volumeStats(p.out);
    const gainDb = Math.max(-1, Math.min(8, -20.5 - v.mean));
    manifest.lines.push({
      id: line.id,
      speaker: line.speaker,
      display: cast.display,
      provider: p.provider,
      voice: p.provider === "elevenlabs" ? cast.elevenlabsVoiceName : `Kokoro ${cast.kokoroVoice}`,
      raw: p.out.replace(root + "/", ""),
      duration: Number(d.toFixed(3)),
      cueStart: Number(cueStart(line).toFixed(3)),
      cueEnd: line.end,
      slot: Number(cueLength(line).toFixed(3)),
      atempo: Number((p.atempo || 1).toFixed(4)),
      gainDb: Number(gainDb.toFixed(2)),
      measuredMeanDb: v.mean,
      measuredPeakDb: v.peak,
      processing: cast.processing,
      text: line.text,
    });
    const fit = d <= cueLength(line) + 0.015 ? "fits" : "OVER";
    console.log(`[voice] ${line.id} ${p.provider} ${d.toFixed(2)}s / ${cueLength(line).toFixed(2)}s ${fit}`);
  }

  writeFileSync(resolve(here, "voice-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  const providers = [...new Set(manifest.lines.map((l) => l.provider))];
  console.log(`\nvoice manifest: ${manifest.lines.length} lines · ${providers.join(" + ")}`);
}

main().catch((e) => {
  console.error(e.stack || e.message);
  process.exit(1);
});
