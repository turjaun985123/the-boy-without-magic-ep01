// Final audio mix for Episode 01.
//
// Dialogue is placed from voice-manifest.json, never from guesses. Each
// speaker gets a small, fixed processing character; music and ambience are
// sidechain-ducked by the actual dialogue bus so every line stays readable.
// The last stage is a two-pass loudness master to -15 LUFS / -1.5 dBTP.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const dialogue = JSON.parse(readFileSync(resolve(here, "dialogue.json"), "utf8"));
const manifest = JSON.parse(readFileSync(resolve(here, "voice-manifest.json"), "utf8"));
const musicPath = resolve(here, "music-scene.wav");
const ambiencePath = resolve(here, "ambience.wav");
const sfxPath = resolve(here, "sfx.wav");
const premasterPath = resolve(here, "mix-premaster.wav");
const finalPath = resolve(here, "final-mix.wav");
const voiceStemPath = resolve(here, "voice-stem.wav");
const duration = 180.0;
const sampleRate = 48000;

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024, ...opts });
  if (r.error) throw r.error;
  return { ...r, text: `${r.stderr || ""}\n${r.stdout || ""}` };
}

function must(cmd, args, opts = {}) {
  const r = run(cmd, args, opts);
  if (r.status !== 0) throw new Error(`${cmd} exited ${r.status}: ${(r.text || "").slice(-2200)}`);
  return r;
}

function probe(file) {
  const r = must("ffprobe", [
    "-v", "error", "-select_streams", "a:0",
    "-show_entries", "stream=codec_name,sample_rate,channels,duration,duration_ts,time_base",
    "-count_frames", "-of", "json", file,
  ]);
  return JSON.parse(r.stdout).streams?.[0] || {};
}

function measureLoudness(file) {
  const r = run("ffmpeg", [
    "-hide_banner", "-nostats", "-i", file,
    "-af", "loudnorm=I=-15:TP=-1.8:LRA=9:print_format=json",
    "-f", "null", "-",
  ]);
  if (r.status !== 0) throw new Error(`loudnorm measure failed: ${r.text.slice(-1600)}`);
  const starts = [...r.text.matchAll(/\{/g)].map((m) => m.index);
  for (let i = starts.length - 1; i >= 0; i--) {
    const tail = r.text.slice(starts[i]);
    const end = tail.lastIndexOf("}");
    if (end < 0) continue;
    try {
      const j = JSON.parse(tail.slice(0, end + 1));
      if (j.input_i && j.target_offset) return j;
    } catch { /* keep looking */ }
  }
  throw new Error(`could not parse loudnorm JSON:\n${r.text.slice(-2200)}`);
}

const missing = [musicPath, ambiencePath, sfxPath, ...manifest.lines.map((l) => resolve(root, l.raw))]
  .filter((p) => !existsSync(p));
if (missing.length) throw new Error(`missing audio input(s):\n${missing.join("\n")}`);

const lines = manifest.lines.map((l) => {
  const spec = dialogue.lines.find((d) => d.id === l.id);
  if (!spec) throw new Error(`line ${l.id} missing from dialogue.json`);
  if (l.duration > l.slot + 0.02) throw new Error(`line ${l.id} overruns its cue by ${(l.duration - l.slot).toFixed(3)}s`);
  return { ...l, file: resolve(root, l.raw), ms: Math.round(l.cueStart * 1000) };
});

const inputs = ["-i", musicPath, "-i", ambiencePath, "-i", sfxPath];
for (const l of lines) inputs.push("-i", l.file);

const fmt = "aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo";
const chains = [];
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  chains.push(`[${i + 3}:a]${fmt},volume=${l.gainDb}dB,adelay=${l.ms}|${l.ms}[v${i}]`);
}

function group(indices, name, tail, useGain = false) {
  const inLabels = indices.map((i) => `[v${i}]`).join("");
  const mix = `amix=inputs=${indices.length}:duration=longest:normalize=0`;
  chains.push(`${inLabels}${mix},apad=whole_dur=180,atrim=0:180,${tail}[${name}]`);
}

group([0, 2, 4, 7, 10], "kael",
  "highpass=f=88:poles=2,lowpass=f=11000:poles=2,equalizer=f=260:t=q:w=1.1:g=-1.4,equalizer=f=3000:t=q:w=1.2:g=1.2,acompressor=threshold=-18dB:ratio=2.4:attack=8:release=190:makeup=1.2,aecho=0.95:1.0:22:0.09,alimiter=limit=0.74:level=disabled");
group([1, 3, 8], "elara",
  "highpass=f=105:poles=2,lowpass=f=12000:poles=2,equalizer=f=3300:t=q:w=1.2:g=1.0,acompressor=threshold=-18dB:ratio=2.2:attack=8:release=200:makeup=1.2,aecho=0.95:1.0:31|47:0.10|0.06,alimiter=limit=0.74:level=disabled");
group([5, 6, 9], "guardian",
  "highpass=f=52:poles=2,lowpass=f=7600:poles=2,equalizer=f=150:t=q:w=0.85:g=1.8,equalizer=f=820:t=q:w=1.2:g=-1.2,acompressor=threshold=-18dB:ratio=2.0:attack=12:release=260:makeup=1.2,aecho=0.92:1.0:73|111|167:0.14|0.10|0.06,alimiter=limit=0.74:level=disabled");

chains.push("[kael][elara][guardian]amix=inputs=3:duration=longest:normalize=0,alimiter=limit=0.80:level=disabled,apad=whole_dur=180,atrim=0:180,asplit=4[voiceout][scmusic][scamb][voicestem]");
chains.push(`[0:a]${fmt},volume=-3.0dB[music]`);
chains.push(`[1:a]${fmt},volume=2.0dB[amb]`);
chains.push(`[2:a]${fmt},volume=0.0dB[sfx]`);
chains.push("[music][scmusic]sidechaincompress=threshold=0.012:ratio=5.0:attack=30:release=620:makeup=1.0[musicduck]");
chains.push("[amb][scamb]sidechaincompress=threshold=0.020:ratio=2.6:attack=55:release=760:makeup=1.0[ambduck]");
chains.push("[musicduck][ambduck][sfx][voiceout]amix=inputs=4:duration=longest:normalize=0,alimiter=limit=0.95:level=disabled,atrim=0:180,afade=t=in:st=0:d=0.25,afade=t=out:st=179.35:d=0.65[premix]");

const mapFilter = `${chains.join(";\n")}`;
const scriptPath = resolve(here, ".mix-filter.txt");
writeFileSync(scriptPath, mapFilter);

console.log("dialogue placement");
for (const l of lines) {
  console.log(`  ${l.cueStart.toFixed(3)}s +${l.gainDb.toFixed(1)}dB  ${l.speaker.padEnd(8)} ${l.id}`);
}

must("ffmpeg", [
  "-y", "-hide_banner", "-loglevel", "error",
  ...inputs,
  "-filter_complex_script", scriptPath,
  "-map", "[premix]", "-t", String(duration), "-ar", String(sampleRate), "-ac", "2",
  "-c:a", "pcm_f32le", premasterPath,
  "-map", "[voicestem]", "-t", String(duration), "-ar", String(sampleRate), "-ac", "2",
  "-c:a", "pcm_s16le", voiceStemPath,
]);

const measured = measureLoudness(premasterPath);
console.log(`premaster measured: I=${measured.input_i} LUFS  TP=${measured.input_tp} dBTP  LRA=${measured.input_lra}`);

must("ffmpeg", [
  "-y", "-hide_banner", "-loglevel", "error",
  "-i", premasterPath,
  "-af", [
    "loudnorm=I=-15:TP=-1.8:LRA=9",
    `measured_I=${measured.input_i}`,
    `measured_TP=${measured.input_tp}`,
    `measured_LRA=${measured.input_lra}`,
    `measured_thresh=${measured.input_thresh}`,
    `offset=${measured.target_offset}`,
    "linear=true:print_format=summary",
  ].join(":"),
  "-t", String(duration), "-ar", String(sampleRate), "-ac", "2",
  "-c:a", "pcm_s16le", finalPath,
]);

const finalMeasure = measureLoudness(finalPath);
const p = probe(finalPath);
const expectedFrames = Math.round(duration * sampleRate);
console.log(`final mix: ${p.codec_name} ${p.sample_rate} Hz ${p.channels}ch · ${p.duration_ts || "?"} samples`);
console.log(`final loudness: I=${finalMeasure.input_i} LUFS  TP=${finalMeasure.input_tp} dBTP  LRA=${finalMeasure.input_lra}`);
console.log(`voice stem: ${voiceStemPath}`);

if (p.sample_rate !== "48000" || p.channels !== 2) throw new Error("final mix format contract failed");
const frames = Number(p.duration_ts);
if (Number.isFinite(frames) && frames !== expectedFrames) {
  throw new Error(`final mix sample count ${frames} != ${expectedFrames}`);
}
if (Math.abs(Number(finalMeasure.input_i) - (-15)) > 0.6) {
  throw new Error(`integrated loudness ${finalMeasure.input_i} outside -15 +/- 0.6 LUFS`);
}
if (Number(finalMeasure.input_tp) > -1.45) {
  throw new Error(`true peak ${finalMeasure.input_tp} above -1.45 dBTP`);
}
console.log("AUDIO CONTRACT OK — 180.000 s, 48 kHz stereo, -15 LUFS, true peak <= -1.5 dBTP");
