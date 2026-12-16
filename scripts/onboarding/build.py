#!/usr/bin/env python3
"""
Jamool cinematic onboarding: edit, grade, score and master.

  python3 scripts/onboarding/build.py --src DIR_WITH_7_CLIPS --work WORKDIR

The seven source clips are never modified. Order (checked against the *content*
of each clip, not its name):
  1 camel welcomes you      2 camel + storybook     3 hoopoe (Noor)
  4 fox (Thaloob) puzzle    5 gazelle (Maha) garden 6 robot (Zizou) lab
  7 all five friends + finale

Pipeline
  1. demucs splits each clip into dialogue (vocals) and everything else (SFX / ambience).
  2. Dialogue is levelled clip by clip; SFX is kept under it; an original score
     (music.py) runs through the whole film and ducks under every spoken word.
  3. Video: per-clip colour matching, golden-star light dissolves, a unified grade,
     the original logo revealed over the last shot, and a gentle sparkle tail.
Outputs in WORK/final: JAMOOL_Onboarding_Master.mp4, JAMOOL_Onboarding_Mobile.mp4,
JAMOOL_Onboarding_Poster.webp, JAMOOL_Sound_Logo.wav (+ poster-start.webp).
"""
import argparse
import glob
import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
FPS = 24

# (file prefix, in, out)  - seconds of the source clip that make the cut
CLIPS = [
    ("94b8b457", 0.0, 7.6),
    ("4bd30dc5", 0.0, 6.0),
    ("eb83a7f5", 0.0, 7.6),
    ("61599d57", 0.0, 8.0),
    ("9ce2b3c3", 0.6, 8.0),
    ("d205b467", 0.0, 8.0),
    ("252f28e2", 0.0, 8.0),
]
OVERLAP = [0.5, 0.5, 0.5, 0.4, 0.5, 0.5]  # light dissolve length before clips 2..7
TAIL = 3.5  # extra seconds held after the last shot (logo + button time)
LOGO_AT_IN_LAST = 7.0  # logo reveal, seconds into the last clip (after "هيا بنا نطلق")

# colour matching (measured on the sources): target luma ~125, saturation ~0.5
STATS = {  # luma, saturation
    "94b8b457": (145, 0.47), "4bd30dc5": (107, 0.63), "eb83a7f5": (120, 0.53),
    "61599d57": (128, 0.53), "9ce2b3c3": (127, 0.38), "d205b467": (110, 0.47), "252f28e2": (135, 0.51),
}


def sh(cmd, **kw):
    print("+", " ".join(map(str, cmd))[:220])
    subprocess.run(cmd, check=True, **kw)


def timeline():
    starts, t = [], 0.0
    for i, (_, a, b) in enumerate(CLIPS):
        if i:
            t -= OVERLAP[i - 1]
        starts.append(t)
        t += b - a
    return starts, t  # last start, total w/o tail


def find(src, prefix):
    return glob.glob(os.path.join(src, prefix + "*.mp4"))[0]


def separate(src, work):
    os.makedirs(f"{work}/st", exist_ok=True)
    for i, (p, _, _) in enumerate(CLIPS, 1):
        wav = f"{work}/st/c{i}.wav"
        if not os.path.exists(wav):
            sh(["ffmpeg", "-v", "error", "-y", "-i", find(src, p), "-vn", "-ac", "2", "-ar", "44100", wav])
        if not os.path.exists(f"{work}/sep/htdemucs/c{i}/vocals.wav"):
            sh([sys.executable, "-m", "demucs", "-n", "htdemucs", "--two-stems=vocals", "-o", f"{work}/sep", wav])


def load48(path):
    x, sr = sf.read(path)
    x = signal.resample_poly(x, 160, 147, axis=0)
    return x.astype(np.float64)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-9)


def mix_audio(work, starts, total, logo_t):
    n = int((total + TAIL + 0.5) * SR)
    voc = np.zeros((n, 2))
    sfx = np.zeros((n, 2))
    b, a = signal.butter(2, 80 / (SR / 2), "high")
    for i, (p, ci, co) in enumerate(CLIPS, 1):
        v = load48(f"{work}/sep/htdemucs/c{i}/vocals.wav")
        s = load48(f"{work}/sep/htdemucs/c{i}/no_vocals.wav")
        i0, i1 = int(ci * SR), int(co * SR)
        v, s = v[i0:i1], s[i0:i1]
        v = signal.lfilter(b, a, v, axis=0)
        # level the dialogue: RMS of the speaking parts -> -22 dBFS
        env = np.convolve(np.abs(v).mean(1), np.ones(2400) / 2400, "same")
        speaking = env > 0.02
        if speaking.sum() > SR // 4:
            v *= 10 ** ((-22 - rms_db(v[speaking])) / 20)
        # tiny fades only; the words are never touched
        k = int(0.012 * SR)
        v[:k] *= np.linspace(0, 1, k)[:, None]
        v[-k:] *= np.linspace(1, 0, k)[:, None]
        # SFX/ambience bed: crossfaded across each cut
        ov_in = OVERLAP[i - 2] if i > 1 else 0.6
        ov_out = OVERLAP[i - 1] if i <= len(OVERLAP) else 1.2
        fi, fo = int(ov_in * SR), int(ov_out * SR)
        s[:fi] *= np.linspace(0, 1, fi)[:, None]
        s[-fo:] *= np.linspace(1, 0, fo)[:, None]
        o = int(starts[i - 1] * SR)
        voc[o : o + len(v)] += v
        sfx[o : o + len(s)] += s * 0.7
    # ducking envelope from the dialogue (fast attack, slow release)
    act = np.convolve(np.abs(voc).mean(1), np.ones(1200) / 1200, "same")
    act = np.clip(act / 0.05, 0, 1)
    duck = np.zeros_like(act)
    atk, rel = np.exp(-1 / (0.06 * SR)), np.exp(-1 / (0.55 * SR))
    g = 0.0
    for t in range(len(act)):  # python loop over 2.6M samples is OK (few sec)
        c = act[t]
        g = c + (g - c) * (atk if c > g else rel)
        duck[t] = g
    duck = duck[:n]
    sfx *= (1 - 0.45 * duck)[:, None]
    music = sf.read(f"{work}/music/music.wav")[0]
    music = np.vstack([music, np.zeros((max(0, n - len(music)), 2))])[:n]
    music *= (0.20 * (1 - 0.62 * duck))[:, None]  # ~ -27 dBFS free, ~ -36 under speech
    logo, _ = sf.read(f"{work}/music/JAMOOL_Sound_Logo.wav")
    mix = voc + sfx + music
    o = int(logo_t * SR)
    mix[o : o + len(logo)] += logo * 0.55
    # glue: soft limiter then EBU R128 normalisation in ffmpeg
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    out = f"{work}/mix_raw.wav"
    sf.write(out, mix.astype(np.float32), SR, subtype="FLOAT")
    return out


def sparkles(work, t0, dur):
    """Rising golden sparkle particles (transparent PNG sequence)."""
    from PIL import Image, ImageDraw, ImageFilter

    d = f"{work}/sparkle"
    os.makedirs(d, exist_ok=True)
    W, H = 540, 960
    rng = np.random.default_rng(11)
    N = 70
    px, py = rng.uniform(0, W, N), rng.uniform(0.3 * H, 1.1 * H, N)
    sp, ph, sz = rng.uniform(25, 80, N), rng.uniform(0, 6.28, N), rng.uniform(1.5, 5.5, N)
    for f in range(int(dur * FPS)):
        t = f / FPS
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        dr = ImageDraw.Draw(im)
        for i in range(N):
            y = (py[i] - sp[i] * t) % (H * 1.1)
            x = px[i] + 14 * np.sin(1.6 * t + ph[i])
            tw = 0.5 + 0.5 * np.sin(5 * t + ph[i] * 3)
            a = int(255 * tw * min(1, t / 0.8))
            r = sz[i] * (0.7 + 0.5 * tw)
            dr.ellipse([x - r, y - r, x + r, y + r], fill=(255, 226, 140, a))
            if sz[i] > 3.8:  # little four-point stars
                dr.line([x - r * 2.6, y, x + r * 2.6, y], fill=(255, 240, 190, a // 2), width=1)
                dr.line([x, y - r * 2.6, x, y + r * 2.6], fill=(255, 240, 190, a // 2), width=1)
        im = im.filter(ImageFilter.GaussianBlur(0.8))
        im.save(f"{d}/s_{f:04d}.png")
    return f"{d}/s_%04d.png"


def build_video(src, work, starts, total, logo_png, audio):
    final_len = total + TAIL
    lt = starts[-1] + LOGO_AT_IN_LAST
    inputs = []
    for p, _, _ in CLIPS:
        inputs += ["-i", find(src, p)]
    logo_in = len(CLIPS)
    spark_in = len(CLIPS) + 1
    audio_in = len(CLIPS) + 2
    inputs += ["-loop", "1", "-framerate", str(FPS), "-t", f"{final_len - lt + 0.2:.2f}", "-i", logo_png]
    sp_t0 = lt - 0.6
    spark = sparkles(work, sp_t0, final_len - sp_t0)
    inputs += ["-framerate", str(FPS), "-i", spark]
    inputs += ["-i", audio]

    f = []
    for i, (p, a, b) in enumerate(CLIPS):
        luma, sat = STATS[p]
        gamma = float(np.clip((np.log(luma / 255) / np.log(125 / 255)) ** 0.7, 0.85, 1.18))
        gamma = round(1 / gamma if luma > 125 else gamma, 3)
        saturation = round(float(np.clip((0.5 / sat) ** 0.6, 0.85, 1.2)), 3)
        chain = f"[{i}:v]trim=start={a}:end={b},setpts=PTS-STARTPTS,fps={FPS},scale=1080:1920:flags=lanczos,setsar=1"
        chain += f",eq=gamma={gamma}:saturation={saturation}"
        if i == len(CLIPS) - 1:  # finale: hold the last frame and push in very slowly while the logo lands
            hold = f"tpad=stop_mode=clone:stop_duration={TAIL}"
            z = "1+0.045*pow(clip((t-6.4)/4.0,0,1),1.5)"
            chain += f",{hold},scale=w='trunc(1080*({z})/2)*2':h='trunc(1920*({z})/2)*2':eval=frame:flags=bicubic,crop=1080:1920"
        f.append(chain + f"[v{i}]")
    # light dissolves
    prev = "v0"
    for i in range(1, len(CLIPS)):
        f.append(f"[{prev}][v{i}]xfade=transition=fade:duration={OVERLAP[i-1]}:offset={starts[i]:.3f}[x{i}]")
        prev = f"x{i}"
    # unified grade
    f.append(f"[{prev}]curves=all='0/0 0.18/0.165 0.5/0.5 0.82/0.845 1/1',colorbalance=rh=0.018:bh=-0.018:rs=0.01:bs=-0.008,format=gbrp[gr]")
    # golden light flashes at the cuts + soft burst at the logo
    centres = [starts[i] + OVERLAP[i - 1] / 2 for i in range(1, len(CLIPS))] + [lt]
    terms = "+".join(f"exp(-pow((T-{c:.3f})/{0.26 if c != lt else 0.4},2))" for c in centres)
    I = f"clip(({terms})*(0.32+0.68*exp(-(pow(X-90,2)+pow(Y-130,2))/(2*pow(70,2)))),0,1)*0.8"
    f.append(f"color=c=black:s=180x320:r={FPS}:d={final_len:.3f},format=gbrp,geq=r='255*({I})':g='214*({I})':b='120*({I})',scale=1080:1920:flags=bicubic,format=gbrp[fl]")
    f.append("[gr][fl]blend=all_mode=screen:shortest=1[lit]")
    # logo: pop-in with a soft overshoot, over the fireworks, characters stay clear below
    sc = "(0.62+0.38*(1-pow(1-clip(t/0.75,0,1),3))+0.06*sin(clip(t/0.75,0,1)*3.14159))"
    f.append(
        f"[{logo_in}:v]format=rgba,fade=t=in:st=0:d=0.5:alpha=1,scale=w='trunc(640*{sc}/2)*2':h=-2:eval=frame:flags=lanczos,setpts=PTS+{lt:.3f}/TB[lg]"
    )
    f.append(f"[lit][lg]overlay=x='(W-w)/2':y='H*0.185-h/2':enable='gte(t,{lt:.3f})':format=auto[wl]")
    f.append(f"[{spark_in}:v]format=rgba,scale=1080:1920:flags=bicubic,fade=t=in:st=0:d=0.8:alpha=1,setpts=PTS+{sp_t0:.3f}/TB[sp]")
    f.append(f"[wl][sp]overlay=enable='gte(t,{sp_t0:.3f})':eof_action=pass,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,trim=duration={final_len:.3f},setpts=PTS-STARTPTS[vout]")
    f.append(f"[{audio_in}:a]atrim=duration={final_len:.3f},afade=t=in:st=0:d=0.35,afade=t=out:st={final_len-1.2:.3f}:d=1.2,"
             f"loudnorm=I=-16:TP=-1.5:LRA=9[aout]")
    graph = ";".join(f)
    os.makedirs(f"{work}/final", exist_ok=True)
    gf = f"{work}/graph.txt"
    open(gf, "w").write(graph)
    master = f"{work}/final/JAMOOL_Onboarding_Master.mp4"
    sh(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex_script", gf, "-map", "[vout]", "-map", "[aout]",
        "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-pix_fmt", "yuv420p", "-profile:v", "high", "-r", str(FPS),
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", master])
    mobile = f"{work}/final/JAMOOL_Onboarding_Mobile.mp4"
    sh(["ffmpeg", "-v", "error", "-y", "-i", master, "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-preset", "slow",
        "-crf", "27", "-maxrate", "1600k", "-bufsize", "3200k", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-pix_fmt", "yuv420p", "-profile:v", "main", "-g", "48",
        "-c:a", "aac", "-b:a", "112k", "-ac", "2", "-movflags", "+faststart", mobile])
    # posters
    sh(["ffmpeg", "-v", "error", "-y", "-ss", f"{final_len-0.15:.2f}", "-i", master, "-frames:v", "1", "-c:v", "libwebp", "-quality", "92",
        f"{work}/final/JAMOOL_Onboarding_Poster.webp"])
    sh(["ffmpeg", "-v", "error", "-y", "-ss", "0.9", "-i", mobile, "-frames:v", "1", "-c:v", "libwebp", "-quality", "82",
        f"{work}/final/poster-start.webp"])
    json.dump({"starts": starts, "total": total, "final": final_len, "logo_at": lt}, open(f"{work}/final/timeline.json", "w"))
    return final_len, lt


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--reuse-audio", action="store_true")
    ap.add_argument("--logo", default=os.path.join(HERE, "../../design-source/originals/logo/jamool-logo.png"))
    a = ap.parse_args()
    os.makedirs(a.work, exist_ok=True)
    starts, total = timeline()
    print("starts", [round(s, 2) for s in starts], "total", round(total, 2))
    lt = starts[-1] + LOGO_AT_IN_LAST
    if a.reuse_audio and os.path.exists(f"{a.work}/mix_raw.wav"):
        mix = f"{a.work}/mix_raw.wav"
    else:
        separate(a.src, a.work)
        sh([sys.executable, os.path.join(HERE, "music.py"), f"{a.work}/music", "--length", f"{total + TAIL:.2f}", "--logo-at", f"{lt:.2f}"])
        mix = mix_audio(a.work, starts, total, lt)
    build_video(a.src, a.work, starts, total, os.path.abspath(a.logo), mix)
    sh(["cp", f"{a.work}/music/JAMOOL_Sound_Logo.wav", f"{a.work}/final/JAMOOL_Sound_Logo.wav"])
