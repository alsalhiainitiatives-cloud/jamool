#!/usr/bin/env python3
"""
Original score + sound logo for the Jamool onboarding film.

Everything is synthesised from scratch (no samples, no third-party music), so it
is ours to use commercially. Style: playful orchestral-fairytale in D Hijaz
(D Eb F# G A Bb C) with plucked "oud/harp" arpeggios, a string pad, bells,
frame-drum and riq touches, risers at the star transitions and a big finale.

Usage:  music.py OUTDIR [--length 53.1] [--logo-at 48.6]
Writes: OUTDIR/music.wav (stereo 48 kHz float) and OUTDIR/JAMOOL_Sound_Logo.wav
"""
import argparse
import os

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
rng = np.random.default_rng(7)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def env_ad(n, a, d_tau):
    t = np.arange(n) / SR
    e = np.exp(-t / d_tau)
    k = int(a * SR)
    if k:
        e[:k] *= np.linspace(0, 1, k)
    return e


def lp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def hp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), "high")
    return signal.lfilter(b, a, x)


def pluck(freq, dur, decay=0.996, bright=0.5):
    """Karplus-Strong string: the oud/harp voice."""
    n = int(dur * SR)
    N = int(SR / freq)
    x = np.zeros(n)
    burst = rng.uniform(-1, 1, N)
    burst = lp(burst, 2500 + 6000 * bright, 1)
    x[:N] = burst
    den = np.zeros(N + 2)
    den[0] = 1
    den[N] = -0.5 * decay
    den[N + 1] = -0.5 * decay
    y = signal.lfilter([1], den, x)
    return y / (np.max(np.abs(y)) + 1e-9)


def bell(freq, dur, tau=0.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for ratio, amp, dec in ((1, 1, 1), (2.76, 0.45, 0.6), (5.4, 0.22, 0.35), (8.93, 0.1, 0.2)):
        y += amp * np.sin(2 * np.pi * freq * ratio * t) * np.exp(-t / (tau * dec))
    k = int(0.003 * SR)
    y[:k] *= np.linspace(0, 1, k)
    return y / (np.max(np.abs(y)) + 1e-9)


def pad_voice(freq, dur, detune=(0.997, 1.0, 1.003), cutoff=1800):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for d in detune:
        ph = (freq * d * t) % 1.0
        y += 2 * ph - 1
        y += 0.5 * (2 * ((freq * d * 2.0 * t) % 1.0) - 1) * 0.4
    y = lp(y, cutoff, 2)
    vib = 1 + 0.0025 * np.sin(2 * np.pi * 4.8 * t)
    y *= vib
    return y / (np.max(np.abs(y)) + 1e-9)


def drum_dum(n=int(0.35 * SR)):
    t = np.arange(n) / SR
    f = 55 + 70 * np.exp(-t / 0.05)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.11)


def drum_tak(n=int(0.18 * SR)):
    t = np.arange(n) / SR
    nz = hp(rng.uniform(-1, 1, n), 1800) * np.exp(-t / 0.03)
    tone = np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.04) * 0.4
    return nz * 0.7 + tone


def riq_hit(n=int(0.12 * SR)):
    t = np.arange(n) / SR
    nz = hp(rng.uniform(-1, 1, n), 5500, 2)
    jingle = sum(np.sin(2 * np.pi * f * t) for f in (6200, 7400, 8900)) * 0.15
    return (nz + jingle) * np.exp(-t / 0.035)


def riser(dur, f0=400, f1=9000):
    n = int(dur * SR)
    nz = rng.uniform(-1, 1, n)
    out = np.zeros(n)
    steps = 40
    seg = n // steps
    for i in range(steps):
        fc = f0 * (f1 / f0) ** (i / steps)
        s = slice(i * seg, (i + 1) * seg if i < steps - 1 else n)
        b, a = signal.butter(2, [fc * 0.7 / (SR / 2), min(fc * 1.4, SR / 2 - 100) / (SR / 2)], "band")
        out[s] = signal.lfilter(b, a, nz[s])
    e = np.linspace(0, 1, n) ** 2.2
    return out * e


def add(buf, snd, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= buf.shape[0] or i < 0:
        return
    j = min(buf.shape[0], i + len(snd))
    s = snd[: j - i] * gain
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    buf[i:j, 0] += s * l
    buf[i:j, 1] += s * r


# --------------------------------------------------------------- the score
D4, EB4, FS4, G4, A4, BB4, C5 = 62, 63, 66, 67, 69, 70, 72
CHORDS = {  # (bass, triad) in D Hijaz
    "D": (38, [62, 66, 69]),
    "Eb": (39, [63, 67, 70]),
    "Gm": (43, [62, 67, 70]),
    "A": (45, [64, 69, 73]),
}
PROG = ["D", "Eb", "Gm", "A"]  # four bars, repeated


def score(length, logo_at):
    bar = logo_at / 20.0  # the logo lands on the downbeat of bar 21
    beat = bar / 4
    nbars = int(np.ceil(length / bar)) + 1
    buf = np.zeros((int(length * SR) + SR, 2))

    for b in range(nbars):
        t0 = b * bar
        name = PROG[b % 4] if b < 19 else ("A" if b == 19 else "D")
        bass, triad = CHORDS[name]
        intro = b < 2
        finale = b >= 20
        # --- string pad (sustained, slow swell)
        for note in triad + [triad[0] + 12]:
            v = pad_voice(midi(note), bar * 1.08, cutoff=1500 if intro else 2200)
            e = np.minimum(1, np.arange(len(v)) / SR / 0.7) * np.minimum(1, (len(v) - np.arange(len(v))) / SR / 0.6)
            gain = 0.045 * (1.6 if finale else 1.0)
            add(buf, v * e, t0, gain, pan=0.0)
        # --- bass (soft, bar root + fifth on beat 3)
        if b >= 2:
            add(buf, lp(pluck(midi(bass), 1.6, 0.997, 0.1), 600) * 1.0, t0, 0.22)
            add(buf, lp(pluck(midi(bass + 7), 1.2, 0.997, 0.1), 700), t0 + 2 * beat, 0.12)
        # --- harp / oud arpeggio, 8ths, up-down over the chord (+ Hijaz neighbour tone)
        if b >= 1 and not (b == 19):
            tones = [triad[0], triad[1], triad[2], triad[0] + 12, triad[2], triad[1], triad[0] + 12, triad[2] + 3 if name == "D" else triad[1] + 12]
            for k in range(8):
                note = tones[k] + (12 if b < 2 else 0)
                pan = -0.35 + 0.7 * (k / 7)
                add(buf, pluck(midi(note + 12), 1.1, 0.994, 0.6), t0 + k * beat / 2, 0.13 if b >= 4 else 0.09, pan)
        # --- bells on the bar start and a sparkle on beat 3
        add(buf, bell(midi(triad[2] + 24), 2.0, 1.1), t0, 0.07, 0.4)
        if b >= 3:
            add(buf, bell(midi(triad[1] + 24), 1.5, 0.9), t0 + 2.5 * beat, 0.05, -0.4)
        # --- percussion: frame drum + riq from bar 4
        if b >= 4 and not finale:
            for k, kind in enumerate(["dum", None, "tak", None, None, "dum", "tak", None]):
                if kind == "dum":
                    add(buf, drum_dum(), t0 + k * beat / 2, 0.30)
                elif kind == "tak":
                    add(buf, drum_tak(), t0 + k * beat / 2, 0.18)
            if b >= 6:
                for k in range(8):
                    add(buf, riq_hit(), t0 + k * beat / 2 + beat / 4, 0.05 if k % 2 == 0 else 0.03, 0.3)
        if finale and b == 20:
            add(buf, drum_dum(), t0, 0.45)
            add(buf, drum_dum(), t0 + 2 * beat, 0.3)
            for k in range(8):
                add(buf, riq_hit(), t0 + k * beat / 2, 0.05, 0.3)

    # --- lead melody (flute-ish) over bars 8-19: a gentle Hijaz phrase
    motif = [(D4 + 12, 1), (EB4 + 12, 0.5), (FS4 + 12, 0.5), (G4 + 12, 1.5), (FS4 + 12, 0.5), (EB4 + 12, 1), (D4 + 12, 1.5), (A4, 1), (BB4, 0.5), (A4 + 12, 2.5)]
    for rep in range(3):
        t = (8 + rep * 4) * bar
        for note, dur in motif:
            n = int(dur * beat * SR)
            tt = np.arange(n) / SR
            f = midi(note)
            y = np.sin(2 * np.pi * f * tt + 0.3 * np.sin(2 * np.pi * 5.2 * tt)) + 0.25 * np.sin(2 * np.pi * 2 * f * tt)
            e = np.minimum(1, tt / 0.05) * np.minimum(1, (n / SR - tt) / 0.08)
            add(buf, y * e, t, 0.055, 0.1)
            t += dur * beat
        # one gentle bar rest to breathe
    # --- risers into the star transitions + finale
    for at, dur in ((7.1, 0.9), (12.6, 0.9), (19.7, 0.9), (27.2, 0.8), (34.1, 0.9), (41.6, 0.9), (logo_at - 1.6, 1.6)):
        r = riser(dur)
        add(buf, r / (np.max(np.abs(r)) + 1e-9), at - dur + 0.45 if at != logo_at - 1.6 else at, 0.05 if at != logo_at - 1.6 else 0.12)
    # --- tail
    return buf


def sound_logo():
    """A 2.4 s signature: rising D-Hijaz chime run, shimmer, warm chord bloom."""
    n = int(2.6 * SR)
    buf = np.zeros((n, 2))
    run = [62, 63, 66, 69, 74]  # D Eb F# A D' (the b2 gives it the Arabic accent)
    for k, note in enumerate(run):
        add(buf, bell(midi(note + 12), 1.8, 1.0), 0.0 + k * 0.11, 0.45, -0.3 + 0.15 * k)
        add(buf, pluck(midi(note), 1.0, 0.995, 0.7), k * 0.11, 0.25, 0.0)
    for note in (62, 66, 69, 74):  # D major bloom
        v = pad_voice(midi(note), 2.4, cutoff=2600)
        e = np.minimum(1, np.arange(len(v)) / SR / 0.25) * np.exp(-np.arange(len(v)) / SR / 1.3)
        add(buf, v * e, 0.5, 0.12)
    add(buf, bell(midi(86), 2.0, 1.4), 0.62, 0.25, 0.2)
    sh = hp(rng.uniform(-1, 1, int(1.4 * SR)), 6000) * np.exp(-np.arange(int(1.4 * SR)) / SR / 0.45) * np.minimum(1, np.arange(int(1.4 * SR)) / SR / 0.2)
    add(buf, sh, 0.45, 0.05)
    add(buf, drum_dum(), 0.5, 0.35)
    return buf


def finish(buf, peak=0.89):
    m = np.max(np.abs(buf))
    return buf / m * peak if m else buf


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--length", type=float, default=53.1)
    ap.add_argument("--logo-at", type=float, default=48.6)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    m = score(a.length, a.logo_at)[: int(a.length * SR)]
    # soft fade-in / out so it can be slid under the dialogue
    fi, fo = int(0.8 * SR), int(2.2 * SR)
    m[:fi] *= np.linspace(0, 1, fi)[:, None]
    m[-fo:] *= np.linspace(1, 0, fo)[:, None]
    sf.write(os.path.join(a.out, "music.wav"), finish(m, 0.9), SR, subtype="FLOAT")
    sl = sound_logo()
    sl = sl[: int(2.4 * SR)]
    fo = int(0.5 * SR)
    sl[-fo:] *= np.linspace(1, 0, fo)[:, None]
    sf.write(os.path.join(a.out, "JAMOOL_Sound_Logo.wav"), finish(sl, 0.9), SR, subtype="PCM_16")
    print("ok")
