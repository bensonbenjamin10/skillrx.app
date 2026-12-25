"""Makes the music and the small scene sound under an update's film (ADR-0041): our own notes from plain tones, so no
one else holds a right in them. Run by hand when the music changes: python3 tools/updates/film-sound.py (numpy, ffmpeg)."""
import subprocess
from pathlib import Path
import numpy as np

RATE = 44100
OUT = Path(__file__).resolve().parents[2] / 'apps/learner/assets/updates'
BEAT = 60 / 104
BARS = 20
CHORDS = [(57, 60, 64, 67), (53, 57, 60, 64), (48, 55, 60, 64), (55, 59, 62, 67)]
rng = np.random.default_rng(7)
mix = np.zeros((int(RATE * (BARS * 4 * BEAT + 2)), 2))


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def put(at, wave, gain, pan=0.0):
    i = int(at * RATE)
    wave = wave[: len(mix) - i] * gain
    mix[i : i + len(wave), 0] += wave * (1 - max(0, pan))
    mix[i : i + len(wave), 1] += wave * (1 + min(0, pan))


def span(secs):
    return np.arange(int(RATE * secs)) / RATE


def pluck(note, secs=0.5):
    t, f = span(secs), hz(note)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * np.exp(-7 * t) * np.minimum(1, t / 0.004)


def pad(note, secs):
    t, f = span(secs + 0.6), hz(note)
    wave = sum(np.sin(2 * np.pi * f * k * (1 + d) * t) / k**1.7 for k in range(1, 6) for d in (-0.0016, 0.0016))
    return wave * np.minimum(1, t / 0.6) * np.minimum(1, (secs + 0.6 - t) / 0.6)


def kick():
    t = span(0.28)
    return np.sin(2 * np.pi * (46 * t + 95 / 26 * (1 - np.exp(-26 * t)))) * np.exp(-13 * t)


def hat():
    t = span(0.05)
    return np.diff(rng.standard_normal(len(t) + 1)) * np.exp(-90 * t)


for bar in range(BARS):
    at, chord = bar * 4 * BEAT, CHORDS[bar % 4]
    for i, n in enumerate(chord):
        put(at, pad(n, 4 * BEAT), 0.035, (i - 1.5) * 0.3)
    for s in range(16):
        when = at + s * BEAT / 4
        # Fewer things in the first two bars, then all of it.
        if s % 4 == 0 and bar >= 1:
            put(when, kick(), 0.34)
        if s % 2 == 0 and s % 4 and bar >= 2:
            put(when, hat(), 0.025, 0.3)
        if s in (0, 3, 6, 10, 12):
            put(when, pluck(chord[0] - 12, 0.45), 0.2)
        if s % 2 == 0 or bar % 4 == 3:
            put(when, pluck(chord[(0, 2, 1, 3)[s % 4]] + 12), 0.075 if s % 4 else 0.11, -0.4 if s % 4 == 1 else 0.25)
put(BARS * 4 * BEAT, pluck(69, 1.6) + pluck(64, 1.6) + pluck(57, 1.6), 0.14)

t = span(0.45)
sweep = np.sin(2 * np.pi * (320 * t + 900 * t**2)) * np.sin(np.pi * t / 0.45) ** 2 * 0.25


def save(name, wave, rate):
    wave = np.tanh(wave * 1.1)
    wave = wave / np.abs(wave).max() * 0.8
    raw = (wave * 32767).astype('<i2').tobytes()
    ch = '1' if wave.ndim == 1 else str(wave.shape[1])
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(RATE), '-ac', ch, '-i', '-', '-map_metadata', '-1', '-b:a', rate, str(OUT / name)], input=raw, check=True)


save('film-music.mp3', mix, '72k')
save('film-move.mp3', sweep, '48k')
