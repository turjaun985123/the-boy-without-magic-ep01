#!/usr/bin/env python3
"""Scene-synchronised score, ambience and story SFX for Episode 01.

Everything here is synthesised deterministically from the authored timeline:
no samples, no network, no external instruments. The film is 36 five-second
beats; set changes land on the exact frame boundaries used by src/app.js.

Outputs (48 kHz, stereo, 16-bit WAV, exactly 180.000 s):
  audio/music-scene.wav   the dramatic score, section by section
  audio/ambience.wav      rain, floodwater, drips, wind, memory market
  audio/sfx.wav           thunder, fox, stone door, crystal, impacts
"""

from __future__ import annotations

import math
import wave
from pathlib import Path

import numpy as np

SR = 48_000
DUR = 180.0
N = int(round(SR * DUR))
TAU = 2.0 * math.pi
RNG = np.random.default_rng(20261213)


def sec(x: float) -> int:
    return int(round(x * SR))


def midi_hz(note: float) -> float:
    return 440.0 * (2.0 ** ((note - 69.0) / 12.0))


def adsr(n: int, attack: float, release: float, curve: float = 1.6) -> np.ndarray:
    e = np.ones(n, dtype=np.float32)
    a = min(n, max(1, sec(attack)))
    r = min(n, max(1, sec(release)))
    if a > 0:
        e[:a] = np.linspace(0.0, 1.0, a, dtype=np.float32) ** curve
    if r > 0:
        e[-r:] *= np.linspace(1.0, 0.0, r, dtype=np.float32) ** curve
    return e


def moving_average(x: np.ndarray, k: int) -> np.ndarray:
    if k <= 1:
        return x.copy()
    c = np.cumsum(x, dtype=np.float64)
    out = np.empty_like(x)
    out[k - 1:] = (c[k - 1:] - np.concatenate(([0.0], c[:-k]))) / k
    out[:k - 1] = out[k - 1]
    return out.astype(np.float32)


class Stereo:
    def __init__(self) -> None:
        self.x = np.zeros((N, 2), dtype=np.float32)

    def add(self, sig: np.ndarray, start: float, gain: float = 1.0, pan: float = 0.0) -> None:
        i = sec(start)
        if i >= N or i + len(sig) <= 0:
            return
        if i < 0:
            sig = sig[-i:]
            i = 0
        m = min(len(sig), N - i)
        if m <= 0:
            return
        ang = (np.clip(pan, -1.0, 1.0) + 1.0) * math.pi / 4.0
        self.x[i:i + m, 0] += sig[:m] * (gain * math.cos(ang))
        self.x[i:i + m, 1] += sig[:m] * (gain * math.sin(ang))

    def peak(self) -> float:
        return float(np.max(np.abs(self.x))) if self.x.size else 0.0


def tone(
    freq: float,
    dur: float,
    kind: str = "piano",
    amp: float = 1.0,
    detune: float = 0.0,
    seed: int = 0,
) -> np.ndarray:
    n = max(8, sec(dur))
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(seed)
    if kind == "piano":
        parts = ((1.0, 1.0, 1.5), (2.003, 0.42, 2.7), (3.01, 0.18, 4.2),
                 (4.02, 0.09, 6.0), (5.04, 0.045, 8.0))
        sig = np.zeros(n, dtype=np.float32)
        for ratio, a, d in parts:
            sig += a * np.sin(TAU * freq * ratio * t + rng.uniform(0, TAU)).astype(np.float32) * np.exp(-t * d / max(dur, 0.4))
        sig *= (1.0 - np.exp(-t * 70.0)) * np.exp(-t * 0.55)
    elif kind == "musicbox":
        parts = ((1.0, 1.0, 2.8), (2.01, 0.31, 4.2), (3.93, 0.14, 6.0), (5.41, 0.07, 8.0))
        sig = np.zeros(n, dtype=np.float32)
        for ratio, a, d in parts:
            sig += a * np.sin(TAU * freq * ratio * t).astype(np.float32) * np.exp(-t * d)
        sig *= (1.0 - np.exp(-t * 180.0))
    elif kind == "harp":
        parts = ((1.0, 1.0, 1.8), (2.0, 0.38, 2.8), (3.0, 0.16, 4.2), (4.01, 0.07, 6.0))
        sig = np.zeros(n, dtype=np.float32)
        for ratio, a, d in parts:
            sig += a * np.sin(TAU * freq * ratio * t).astype(np.float32) * np.exp(-t * d)
        sig *= (1.0 - np.exp(-t * 90.0))
    elif kind == "bell":
        parts = ((1.0, 1.0, 0.8), (2.01, 0.35, 1.4), (2.72, 0.20, 2.0),
                 (4.08, 0.12, 2.8), (5.43, 0.07, 3.6), (7.1, 0.04, 5.0))
        sig = np.zeros(n, dtype=np.float32)
        for ratio, a, d in parts:
            sig += a * np.sin(TAU * freq * ratio * t).astype(np.float32) * np.exp(-t * d / max(dur, 0.5))
        sig *= (1.0 - np.exp(-t * 120.0)) * adsr(n, 0.002, min(dur * 0.25, 1.2), 2.2)
    elif kind == "strings":
        vib = 1.0 + 0.0022 * np.sin(TAU * 4.7 * t + rng.uniform(0, TAU))
        sig = np.zeros(n, dtype=np.float32)
        for h, a in ((1, 1.0), (2, 0.34), (3, 0.15), (4, 0.07)):
            sig += a * np.sin(TAU * freq * h * t * vib).astype(np.float32) / h
        if detune:
            sig += 0.55 * np.sin(TAU * freq * (1.0 + detune) * t + 0.7).astype(np.float32)
        sig *= adsr(n, min(1.1, dur * 0.28), min(1.5, dur * 0.3), 1.4)
    elif kind == "choir":
        vib = 1.0 + 0.0035 * np.sin(TAU * 5.1 * t + rng.uniform(0, TAU))
        sig = np.zeros(n, dtype=np.float32)
        for h, a in ((1, 1.0), (2, 0.52), (3, 0.31), (4, 0.18), (5, 0.10)):
            sig += a * np.sin(TAU * freq * h * t * vib + 0.15 * h).astype(np.float32)
        sig *= adsr(n, min(1.8, dur * 0.34), min(2.2, dur * 0.34), 1.2)
    elif kind == "pad":
        sig = np.zeros(n, dtype=np.float32)
        for ratio, a in ((0.997, 0.5), (1.0, 1.0), (1.003, 0.5), (2.0, 0.18)):
            sig += a * np.sin(TAU * freq * ratio * t + rng.uniform(0, TAU)).astype(np.float32)
        sig *= adsr(n, min(2.2, dur * 0.3), min(2.6, dur * 0.35), 1.3)
    elif kind == "sub":
        sig = np.sin(TAU * freq * t).astype(np.float32)
        sig *= adsr(n, 0.02, min(dur * 0.5, 1.5), 1.8)
    else:
        sig = np.sin(TAU * freq * t).astype(np.float32) * adsr(n, 0.01, dur * 0.4)
    return (sig * amp).astype(np.float32)


def note(buf: Stereo, start: float, dur: float, midi: float, kind: str = "piano",
         gain: float = 1.0, pan: float = 0.0, seed: int = 0) -> None:
    buf.add(tone(midi_hz(midi), dur, kind, 1.0, seed=seed), start, gain, pan)


def chord(buf: Stereo, start: float, dur: float, notes: list[float], kind: str,
          gain: float = 1.0, spread: float = 0.45, seed: int = 0) -> None:
    for i, m in enumerate(notes):
        pan = 0.0 if len(notes) == 1 else (-spread + 2.0 * spread * i / (len(notes) - 1))
        note(buf, start, dur, m, kind, gain, pan, seed + i * 17)


def heartbeat(buf: Stereo, start: float, gain: float = 1.0) -> None:
    for off, a in ((0.0, 1.0), (0.16, 0.62)):
        sig = tone(52, 0.26, "sub", 1.0) * np.exp(-np.arange(sec(0.26), dtype=np.float32) / SR * 12.0)
        buf.add(sig, start + off, gain * a, 0.0)


def boom(buf: Stereo, start: float, gain: float = 1.0, dur: float = 2.4) -> None:
    n = sec(dur)
    t = np.arange(n, dtype=np.float32) / SR
    env = (1.0 - np.exp(-t * 35.0)) * np.exp(-t * 1.4)
    sig = np.sin(TAU * (54.0 * np.exp(-t * 0.7) + 30.0) * t).astype(np.float32) * env
    buf.add(sig, start, gain, 0.0)


def thunder(buf: Stereo, start: float, gain: float = 1.0, dur: float = 6.0) -> None:
    n = sec(dur)
    t = np.arange(n, dtype=np.float32) / SR
    noise = RNG.standard_normal(n).astype(np.float32)
    low = moving_average(noise, 240)
    body = moving_average(noise, 38) - low * 0.55
    env = (1.0 - np.exp(-t * 12.0)) * np.exp(-t * 0.62)
    sig = (low * 1.35 + body * 0.45) * env
    rattle = np.sin(TAU * 31.0 * t) * env * 0.18
    sig = sig + rattle
    buf.add(sig, start, gain, -0.25)
    buf.add(np.roll(sig, 311), start + 0.045, gain * 0.72, 0.35)


def drip(buf: Stereo, start: float, gain: float = 1.0, f0: float = 1250.0, pan: float = 0.0) -> None:
    n = sec(0.22)
    t = np.arange(n, dtype=np.float32) / SR
    env = np.exp(-t * 26.0) * (1.0 - np.exp(-t * 900.0))
    sig = np.sin(TAU * (f0 * np.exp(-t * 8.0) + 260.0) * t).astype(np.float32) * env
    buf.add(sig, start, gain, pan)


def braam(buf: Stereo, start: float, gain: float = 1.0, dur: float = 3.5) -> None:
    n = sec(dur)
    t = np.arange(n, dtype=np.float32) / SR
    env = (1.0 - np.exp(-t * 3.0)) * np.exp(-t * 0.75)
    sig = np.zeros(n, dtype=np.float32)
    for f, a in ((48, 1.0), (72, 0.5), (96, 0.3), (113, 0.16)):
        sig += a * np.sin(TAU * f * t + RNG.uniform(0, 1)).astype(np.float32)
    sig *= env
    buf.add(sig, start, gain, 0.0)


def noise_sweep(start: float, dur: float, up: bool = True, gain: float = 1.0) -> np.ndarray:
    n = sec(dur)
    t = np.arange(n, dtype=np.float32) / SR
    noise = RNG.standard_normal(n).astype(np.float32)
    air = noise - moving_average(noise, 6)
    env = np.linspace(0.0, 1.0, n, dtype=np.float32) ** 2 if up else np.linspace(1.0, 0.0, n, dtype=np.float32) ** 2
    sig = air * env
    return (sig * gain).astype(np.float32)


def slow_curve(points: list[tuple[float, float]]) -> np.ndarray:
    xs = np.array([p[0] for p in points], dtype=np.float64)
    ys = np.array([p[1] for p in points], dtype=np.float64)
    t = np.arange(N, dtype=np.float64) / SR
    return np.interp(t, xs, ys).astype(np.float32)


# ---------------------------------------------------------------------------
# MUSIC
# ---------------------------------------------------------------------------
music = Stereo()

DM = [38, 50, 53, 57]
BB = [34, 46, 50, 53]
GM = [31, 43, 50, 55]
AM = [33, 45, 52, 57]
FA = [29, 41, 53, 57, 60]
CC = [36, 48, 55, 60]


def strings_bar(start: float, dur: float, notes: list[float], gain: float, seed: int) -> None:
    chord(music, start, dur + 0.55, notes[:3], "strings", gain, 0.55, seed)
    note(music, start, dur + 0.55, notes[0] - 12, "strings", gain * 0.75, 0.0, seed + 5)


# Act I — the breakup. Sparse, cold, one idea repeated as it falls apart.
strings_bar(0.0, 5.0, DM, 0.038, 1)
strings_bar(5.0, 5.0, BB, 0.040, 7)
strings_bar(10.0, 5.0, GM, 0.042, 13)
strings_bar(15.0, 5.0, AM, 0.048, 19)
for st, m, g in ((0.55, 74, 0.16), (2.4, 69, 0.11), (5.5, 77, 0.14), (7.0, 74, 0.10),
                 (10.6, 79, 0.12), (12.0, 74, 0.09), (15.7, 76, 0.13), (17.3, 72, 0.09)):
    note(music, st, 2.6, m, "piano", g, -0.12)

# Beats 5-8 — the choice, the walk away, the empty bridge, the break.
for st, notes, g in ((20.0, DM, 0.050), (25.0, BB, 0.044), (30.0, FA, 0.040), (35.0, CC, 0.048)):
    strings_bar(st, 5.0, notes, g, int(st * 3))
for st, m, g in ((20.4, 74, 0.10), (22.0, 77, 0.08), (25.4, 70, 0.09), (28.0, 65, 0.08),
                 (31.2, 65, 0.10), (34.0, 60, 0.07), (36.1, 62, 0.08), (38.1, 60, 0.06)):
    note(music, st, 3.4, m, "piano", g, 0.2)
note(music, 20.0, 19.7, 38, "sub", 0.035, 0.0)
heartbeat(music, 36.0, 0.05)
heartbeat(music, 38.0, 0.045)
thunder(music, 32.8, 0.055)

# Memory — warm, close, a different world for seven seconds.
mem_chords = [(39.55, 2.35, FA), (41.8, 2.15, [36, 48, 52, 55]),
              (43.8, 1.85, [38, 50, 53, 57]), (45.5, 1.95, BB)]
for i, (st, d, ch) in enumerate(mem_chords):
    chord(music, st, d + 0.4, ch, "pad", 0.060, 0.65, 200 + i)
    note(music, st, d, ch[0] - 12, "harp", 0.055, 0.0, 230 + i)
memory_melody = [(39.8, 72, 0.85), (40.7, 69, 0.65), (41.55, 65, 0.85), (42.4, 67, 0.6),
                 (43.25, 69, 0.8), (44.15, 72, 0.7), (45.1, 77, 0.65), (46.0, 72, 0.9)]
for st, m, d in memory_melody:
    note(music, st, 1.45, m, "musicbox", 0.105, 0.25)
    note(music, st + 0.012, 1.45, m + 12, "musicbox", 0.028, -0.25)
note(music, 39.55, 7.8, 41, "choir", 0.022, 0.0)
note(music, 45.9, 2.0, 77, "bell", 0.025, 0.45)

# Cold return. The memory theme is reduced to two falling notes.
note(music, 47.15, 10.3, 38, "sub", 0.040, 0.0)
for st, m, g in ((48.0, 74, 0.085), (50.6, 69, 0.07), (53.2, 65, 0.075), (55.6, 62, 0.06)):
    note(music, st, 3.2, m, "piano", g, -0.2)
strings_bar(47.15, 10.25, DM, 0.030, 300)
thunder(music, 57.0, 0.05, 5.0)

# Rescue — mystery with a pulse under it, then warmth when trust arrives.
for st, ch, g in ((57.15, DM, 0.038), (62.15, BB, 0.036), (67.15, GM, 0.036), (72.15, AM, 0.042)):
    strings_bar(st, 5.0, ch, g, int(st * 7))
note(music, 57.15, 17.7, 38, "sub", 0.032, 0.0)
for i, st in enumerate((60.0, 62.5, 65.0, 67.5, 70.0, 72.5, 75.0)):
    note(music, st, 1.15, 57 if i % 2 == 0 else 62, "harp", 0.045, -0.35 if i % 2 else 0.35, 350 + i)
for st in (70.0, 71.0, 72.0, 73.0, 74.0, 75.0):
    heartbeat(music, st, 0.028)

# Pain / failed spell / kindness / trust.
for st, ch, g in ((77.15, DM, 0.032), (82.15, BB, 0.042), (87.15, FA, 0.052), (92.15, [38, 50, 57, 62], 0.046)):
    strings_bar(st, 5.0, ch, g, int(st * 11))
for st, m, d, g in ((80.2, 86, 3.0, 0.055), (82.8, 77, 2.4, 0.06), (85.4, 74, 2.0, 0.07),
                    (87.6, 72, 1.4, 0.095), (88.6, 77, 1.4, 0.08), (89.6, 81, 1.5, 0.075),
                    (91.0, 84, 1.8, 0.06), (93.2, 86, 2.4, 0.045)):
    note(music, st, d, m, "musicbox" if st >= 87 else "piano", g, 0.25)
note(music, 95.0, 4.7, 86, "bell", 0.032, 0.4)
note(music, 95.1, 4.7, 93, "bell", 0.020, -0.4)

# Inscription and purpose — the old theme returns low and certain.
for st, ch, g in ((97.15, BB, 0.040), (102.15, DM, 0.044), (107.15, BB, 0.046), (112.15, AM, 0.040)):
    strings_bar(st, 5.0, ch, g, int(st * 13))
note(music, 97.15, 9.8, 34, "choir", 0.030, 0.0)
note(music, 97.15, 9.8, 46, "choir", 0.020, 0.25)
for st, m in ((98.3, 62), (100.1, 65), (102.3, 69), (104.0, 65)):
    note(music, st, 2.7, m, "harp", 0.045, -0.2)
braam(music, 105.4, 0.020, 3.2)
note(music, 106.0, 4.0, 50, "choir", 0.022, 0.0)

# Watcher — cold, close, one held breath.
strings_bar(115.05, 5.0, [33, 45, 52, 57], 0.035, 700)
note(music, 115.05, 5.0, 33, "sub", 0.045, 0.0)
note(music, 116.2, 3.4, 81, "bell", 0.018, -0.5)
heartbeat(music, 116.0, 0.050)
heartbeat(music, 118.0, 0.045)

# Passage — no melody, just stone, breath and a low pedal.
note(music, 120.05, 9.9, 38, "sub", 0.042, 0.0)
strings_bar(120.05, 5.0, [38, 50, 53, 57], 0.024, 710)
strings_bar(125.05, 4.9, [34, 46, 50, 53], 0.028, 720)
for st, m in ((121.0, 86), (123.0, 81), (125.5, 84), (127.0, 79), (128.6, 81)):
    note(music, st, 1.8, m, "musicbox", 0.025, 0.4 if st % 2 else -0.4)

# The sealed door — ancient, heavy, patient.
wood = [62, 65, 69]
for st, ch, g in ((130.05, [38, 50, 53, 57], 0.050), (135.05, [33, 45, 52, 57], 0.046),
                  (140.05, [34, 46, 50, 53], 0.052), (145.05, [36, 48, 55, 60], 0.058)):
    strings_bar(st, 5.0, ch, g, int(st * 17))
note(music, 130.05, 14.9, 26, "choir", 0.040, 0.0)
note(music, 130.05, 14.9, 38, "choir", 0.030, 0.2)
for st, m in ((130.6, 50), (132.3, 53), (134.1, 57), (136.0, 50), (138.0, 57), (140.3, 53), (142.0, 50)):
    note(music, st, 3.6, m, "choir", 0.018, 0.0)
heartbeat(music, 136.1, 0.035)

# Door answer — rise from darkness into pale-blue light.
note(music, 145.05, 9.95, 38, "sub", 0.040, 0.0)
for i, m in enumerate((50, 53, 57, 60, 62, 65, 69, 72)):
    note(music, 145.4 + i * 0.56, 2.0 + i * 0.16, m, "harp", 0.040 + i * 0.003, -0.5 + i * 0.14, 800 + i)
note(music, 145.0, 9.9, 62, "choir", 0.035, 0.0)
note(music, 149.0, 6.0, 69, "choir", 0.030, 0.25)
thunder(music, 151.7, 0.040, 3.2)

# Chamber — vast, unresolved, a cathedral with no roof.
for st, ch, g in ((155.05, [38, 50, 53, 57, 62], 0.052), (160.05, [29, 41, 53, 57, 60], 0.046),
                  (165.05, [38, 50, 53, 56, 62], 0.048), (170.05, [38, 49, 53, 56], 0.044)):
    chord(music, st, 5.4, ch, "choir", g, 0.7, int(st * 19))
    chord(music, st, 5.4, ch[:3], "strings", g * 0.65, 0.5, int(st * 23))
note(music, 155.05, 24.95, 26, "sub", 0.032, 0.0)
for st, m, g in ((155.4, 86, 0.055), (157.0, 81, 0.040), (159.0, 84, 0.045), (161.0, 77, 0.050),
                 (163.2, 81, 0.040), (165.2, 74, 0.040), (167.0, 80, 0.045), (169.0, 74, 0.045),
                 (171.0, 68, 0.055), (173.0, 67, 0.045)):
    note(music, st, 2.3, m, "bell", g, 0.35 if int(st) % 2 else -0.35)

# Elara's memory returns at the call.
for st, m, d in ((160.85, 72, 1.1), (161.85, 69, 1.2), (162.9, 65, 1.8)):
    note(music, st, d, m, "musicbox", 0.075, 0.3)

# Shadow — a dissonant held breath, then the guardian's cadence.
braam(music, 171.8, 0.040, 4.2)
heartbeat(music, 172.2, 0.055)
heartbeat(music, 174.2, 0.050)
chord(music, 175.2, 4.6, [38, 49, 53, 56], "choir", 0.042, 0.6, 950)
for st, m in ((176.0, 50), (177.0, 57), (178.2, 53)):
    note(music, st, 1.7, m, "choir", 0.030, 0.0)

# Final refusal: the theme falls to an unresolved C-sharp and stops.
note(music, 178.15, 1.65, 38, "sub", 0.070, 0.0)
note(music, 178.15, 1.55, 50, "strings", 0.035, 0.0)
note(music, 179.15, 0.75, 61, "strings", 0.028, 0.0)
boom(music, 179.55, 0.045, 0.8)


# ---------------------------------------------------------------------------
# AMBIENCE
# ---------------------------------------------------------------------------
amb = Stereo()

rain_env = slow_curve([(0, 1.0), (36, 1.0), (39.5, 0.35), (40.0, 0.08),
                       (47.0, 0.08), (47.5, 0.85), (57.0, 0.85), (58.0, 0.28),
                       (115.0, 0.26), (115.4, 0.80), (120.0, 0.72), (130.0, 0.55),
                       (130.4, 0.88), (154.8, 0.82), (155.6, 0.18), (180, 0.10)])
for ch, pan in ((0, -0.25), (1, 0.25)):
    noise = RNG.standard_normal(N).astype(np.float32)
    soft = moving_average(noise, 18)
    air = noise - moving_average(noise, 5)
    rain = (air * 0.55 + soft * 0.30)
    gust = slow_curve([(0, 0.75), (9, 1.0), (18, 0.8), (26, 0.95), (35, 0.75),
                       (44, 0.9), (55, 1.0), (70, 0.8), (95, 0.9), (115, 0.8),
                       (130, 1.0), (150, 0.75), (160, 0.5), (180, 0.45)])
    rain *= rain_env * gust * 0.052
    amb.x[:, ch] += rain.astype(np.float32)

# Floodwater under the bridge: low lapping, not a river.
water_env = slow_curve([(0, 0), (56.8, 0), (58.0, 1.0), (114.0, 1.0), (116.0, 0), (180, 0)])
for ch, pan in ((0, -0.3), (1, 0.3)):
    noise = RNG.standard_normal(N).astype(np.float32)
    water = moving_average(noise, 900) - moving_average(noise, 240)
    lap = 0.65 + 0.35 * np.sin(TAU * 0.21 * np.arange(N) / SR + (0.7 if ch else 0.0))
    amb.x[:, ch] += (water * lap * water_env * 0.120).astype(np.float32)
for st, f, g, p in ((58.6, 420, 0.020, -0.4), (61.2, 510, 0.016, 0.3), (66.3, 380, 0.018, -0.2),
                    (71.5, 470, 0.015, 0.4), (77.0, 560, 0.018, -0.1), (84.0, 390, 0.014, 0.2),
                    (93.0, 520, 0.015, -0.3), (102.0, 430, 0.016, 0.3), (108.0, 610, 0.013, -0.2)):
    n = sec(0.6)
    t = np.arange(n, dtype=np.float32) / SR
    bub = np.sin(TAU * (f + 70 * np.sin(TAU * 3.1 * t)) * t) * np.exp(-t * 8.0) * (1 - np.exp(-t * 80))
    amb.add(bub.astype(np.float32), st, g, p)

# Dripping stone — passage, door, chamber.
drip_starts = [120.8, 121.6, 123.1, 124.3, 125.6, 126.4, 127.9, 129.0,
               131.2, 132.0, 133.7, 135.1, 137.3, 139.1, 141.0, 143.4, 147.0, 149.2,
               156.2, 158.6, 163.1, 168.4, 174.0]
for i, st in enumerate(drip_starts):
    drip(amb, st, 0.016 + (i % 3) * 0.003, 900 + (i * 137) % 700, -0.45 + (i % 4) * 0.3)

# Memory market: a warm crowd murmur and two distant bells.
market_env = slow_curve([(0, 0), (39.9, 0), (40.3, 1), (46.7, 1), (47.2, 0), (180, 0)])
noise = RNG.standard_normal(N).astype(np.float32)
murmur = moving_average(noise, 120) - moving_average(noise, 520)
amb.x[:, 0] += (murmur * market_env * 0.015).astype(np.float32)
amb.x[:, 1] += (np.roll(murmur, 977) * market_env * 0.015).astype(np.float32)
for st, m in ((40.4, 84), (44.6, 88)):
    amb.add(tone(midi_hz(m), 2.4, "bell", 1.0), st, 0.012, 0.5)

# Chamber air and passage wind.
wind_env = slow_curve([(0, 0), (119.8, 0), (121.0, 0.7), (129.5, 0.5), (130.5, 0.45),
                       (154.5, 0.35), (155.5, 0.8), (170.0, 0.55), (180, 0.35)])
for ch in (0, 1):
    noise = RNG.standard_normal(N).astype(np.float32)
    wind = moving_average(noise, 1400) - moving_average(noise, 4200)
    wind *= (0.7 + 0.3 * np.sin(TAU * 0.055 * np.arange(N) / SR + ch)) * wind_env * 0.20
    amb.x[:, ch] += wind.astype(np.float32)


# ---------------------------------------------------------------------------
# SFX
# ---------------------------------------------------------------------------
sfx = Stereo()

# Thunder outside the bridge and beyond the sealed door.
thunder(sfx, 32.9, 0.090, 6.5)
thunder(sfx, 57.0, 0.060, 4.5)
thunder(sfx, 131.0, 0.035, 5.0)

# The fox: two small, hurt calls and one answer after trust.
for st, base, g in ((50.55, 780, 0.030), (63.2, 880, 0.022), (75.5, 720, 0.016)):
    n = sec(0.52)
    t = np.arange(n, dtype=np.float32) / SR
    f = base + 170 * np.sin(TAU * 1.9 * t) - 160 * t / 0.52
    whine = np.sin(TAU * f * t + 2.5 * np.sin(TAU * 7.0 * t))
    whine *= (1 - np.exp(-t * 16)) * np.exp(-t * 3.4)
    sfx.add(whine.astype(np.float32), st, g, -0.15)

# Transition air: memory bloom and the return to rain.
sfx.add(noise_sweep(39.7, 0.7, True, 0.015), 39.7, 1.0, 0.0)
sfx.add(noise_sweep(47.0, 0.65, False, 0.012), 47.0, 1.0, 0.0)

# Stone door wakes, grinds, and opens.
dur = 9.6
n = sec(dur)
t = np.arange(n, dtype=np.float32) / SR
noise = RNG.standard_normal(n).astype(np.float32)
rumble = moving_average(noise, 280) * ((1 - np.exp(-t * 1.8)) * np.exp(-t * 0.10))
rumble *= 0.42 + 0.58 * (1 / (1 + np.exp(-(t - 4.6) * 1.3)))
sfx.add(rumble.astype(np.float32), 145.1, 0.11, 0.0)
for i, st in enumerate((149.8, 151.1, 152.0, 152.9)):
    n = sec(0.55)
    t2 = np.arange(n, dtype=np.float32) / SR
    nz = RNG.standard_normal(n).astype(np.float32)
    grind = (nz - moving_average(nz, 3)) * np.exp(-t2 * 4.0) * (1 - np.exp(-t2 * 40))
    sfx.add(grind.astype(np.float32), st, 0.035 - i * 0.004, -0.3 + i * 0.2)

# Crystal finds its voice.
for i, (st, m, g) in enumerate(((155.3, 86, 0.050), (155.42, 93, 0.030), (158.0, 81, 0.022),
                                (161.0, 88, 0.020), (165.2, 84, 0.018), (170.9, 79, 0.016))):
    sfx.add(tone(midi_hz(m), 2.6, "bell", 1.0), st, g, -0.5 + (i % 3) * 0.5)

# The shadow arrives.
braam(sfx, 171.75, 0.055, 4.0)
heartbeat(sfx, 172.1, 0.070)

# Final refusal and the cut to black.
boom(sfx, 178.25, 0.040, 1.3)
boom(sfx, 179.55, 0.060, 0.45)


# ---------------------------------------------------------------------------
# MASTER + WRITE
# ---------------------------------------------------------------------------
def finish(buf: Stereo, path: Path, peak_db: float, fade_in: float = 0.0, fade_out: float = 0.0) -> None:
    x = buf.x.copy()
    peak = float(np.max(np.abs(x)))
    if peak > 0:
        x *= (10.0 ** (peak_db / 20.0)) / peak
    if fade_in > 0:
        k = min(N, sec(fade_in))
        x[:k] *= np.linspace(0.0, 1.0, k, dtype=np.float32)[:, None]
    if fade_out > 0:
        k = min(N, sec(fade_out))
        x[-k:] *= np.linspace(1.0, 0.0, k, dtype=np.float32)[:, None]
    x = np.clip(x, -0.999, 0.999)
    pcm = (x * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    rms = float(np.sqrt(np.mean(x.astype(np.float64) ** 2)))
    print(f"{path.name}: {DUR:.3f}s peak {20*math.log10(max(peak, 1e-9)):.1f} dBFS -> "
          f"mastered {20*math.log10(max(float(np.max(np.abs(x))), 1e-9)):.1f} dBFS, "
          f"RMS {20*math.log10(max(rms, 1e-9)):.1f} dBFS")


out = Path(__file__).resolve().parent
finish(music, out / "music-scene.wav", -9.0, 0.4, 0.8)
finish(amb, out / "ambience.wav", -13.0, 1.0, 2.0)
finish(sfx, out / "sfx.wav", -6.0, 0.0, 0.6)
