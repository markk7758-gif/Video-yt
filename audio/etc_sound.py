"""Soundtrack for the ETC & chemiosmosis explainer: the user's voiceover (gain only) over an original, light music bed
(pizzicato arpeggios, warm pad, soft brushes, a glock sparkle every 4 bars) that ducks under the voice.
Master: -14 LUFS integrated, true peak <= -1 dBTP.
usage: python audio/etc_sound.py  ->  public/etc_chemiosmosis/mix_full.m4a"""
import os, subprocess
import numpy as np
import instruments as I
from dsp import SR, ns, rng, place, integrated, true_peak, write_wav, dbg, lp, pan

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VO = os.path.join(ROOT, "public/etc_chemiosmosis/vo_full.mp3")      # part 1 (cut mid-word at the end)
VO2 = os.path.join(ROOT, "public/etc_chemiosmosis/vo_part2.mp3")    # part 2, starts at "Thanks to all that pumping"
P1CUT = 337.85                                                       # end of "...This is where it comes back."
OUT = os.path.join(ROOT, "public/etc_chemiosmosis/mix_full.m4a")
DUR = 613.0
BPM = 104.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
# C - Am - F - G, two bars each (MIDI roots + chord tones)
CHORDS = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62])]
ARP = [0, 7, 12, 7, 16, 7, 12, 7]  # semitones above the root, eighth notes


def _pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def voice():
    """part 1 up to P1CUT (20 ms fade at the join) + part 2"""
    a, b = _pcm(VO)[: ns(P1CUT)].copy(), _pcm(VO2)
    a[-ns(0.02):] *= np.linspace(1, 0, ns(0.02))
    x = np.concatenate([a, b])
    v = np.zeros(ns(DUR))
    v[: min(len(v), len(x))] = x[: len(v)]
    return np.stack([v, v])


def music():
    r = rng(7)
    buf = np.zeros((2, ns(DUR + 3)))
    cache = {}
    def note(kind, m, vel):
        k = (kind, m)
        if k not in cache:
            f = I.m2f(m)
            cache[k] = I.pluck(f, 1.0, rng(m), 0.8, 0.45) if kind == "pl" else I.glock(f, 1.0, rng(m), 1.6)
        return cache[k] * vel
    pads = {i: I.pad([I.m2f(m) for m in c[1]], 2 * BAR, 0.5, rng(i), att=0.4, rel=0.6) for i, c in enumerate(CHORDS)}
    brushes = [I.brush(0.5, rng(s)) for s in range(3)]
    nbars = int(DUR / BAR) + 1
    for b in range(nbars):
        t0 = b * BAR
        ci = (b // 2) % 4
        root, tones = CHORDS[ci]
        if b % 2 == 0:
            place(buf, pads[ci], t0, 0.55)
        for e, iv in enumerate(ARP):
            m = root + 12 + iv
            sw = 0.045 if e % 2 else 0.0  # a little swing
            place(buf, pan(note("pl", m, 0.5 + 0.12 * (e % 4 == 0)), -0.25 + 0.5 * (e % 2)), t0 + e * BEAT / 2 + sw, 1.0)
        for k in (1, 3):
            place(buf, brushes[(b + k) % 3], t0 + k * BEAT, 0.35)
        if b % 4 == 0:
            place(buf, pan(note("gl", tones[-1] + 24, 0.35), 0.3), t0 + 0.02, 1.0)
        if b % 4 == 2:
            place(buf, pan(note("gl", tones[0] + 24, 0.3), -0.3), t0 + 2 * BEAT, 1.0)
    m = buf[:, : ns(DUR)]
    return np.stack([lp(m[0], 9000), lp(m[1], 9000)])


def duck_gain(v, depth_db=-8.0, hold=0.0):
    """smoothed sidechain from the voice: music dips while she speaks (stays down through gaps shorter than `hold` s)"""
    hop = ns(0.02)
    n = v.shape[1] // hop
    rms = np.sqrt((v[0, : n * hop].reshape(n, hop) ** 2).mean(1))
    on = (20 * np.log10(rms + 1e-9) > -45).astype(float)
    if hold:
        from scipy.ndimage import maximum_filter1d
        on = maximum_filter1d(on, int(hold / 0.02) + 1, origin=-(int(hold / 0.02) // 2))  # extend each "on" forward
    g = np.ones(n)
    for i in range(n):  # attack 60 ms, release 450 ms
        tgt = 1 - on[i]
        a = 0.28 if tgt < g[i - 1] else 0.045
        g[i] = g[i - 1] + (tgt - g[i - 1]) * a if i else tgt
    gdb = depth_db * (1 - g)
    return np.interp(np.arange(v.shape[1]), np.arange(n) * hop, dbg(gdb))


def limit(x, ceil_db=-1.6, look=0.005, rel=0.08):
    """look-ahead peak limiter: gain follows the max |x| over the next 5 ms, 80 ms release"""
    from scipy.ndimage import maximum_filter1d
    from scipy.signal import lfilter
    c = dbg(ceil_db)
    pk = maximum_filter1d(np.abs(x).max(0), size=ns(2 * look) + 1)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    a = np.exp(-1.0 / (rel * SR))
    sm = 1 - lfilter([1 - a], [1, -a], 1 - g)   # smooth the gain reduction (release)
    return x * np.minimum(g, sm)[None, :]


def main():
    v = voice()
    v *= dbg(-16.0 - integrated(v))           # voice to -16 LUFS before the bed goes under it
    m = music()
    m *= dbg(-16.0 - 14.0 - integrated(m))     # bed ~14 LU under the voice
    m *= duck_gain(v)[None, :]
    fade = np.ones(m.shape[1])
    fade[: ns(1.5)] = np.linspace(0, 1, ns(1.5))
    fade[ns(DUR - 3.0):] = np.linspace(1, 0, m.shape[1] - ns(DUR - 3.0))
    mix = v + m * fade[None, :]
    for _ in range(3):  # loudness up, peaks caught by the limiter, repeat until it settles
        mix *= dbg(-14.0 - integrated(mix))
        mix = limit(mix)
    tp = true_peak(mix)
    if tp > -1.0:
        mix *= dbg(-1.0 - tp)
    assert true_peak(mix) <= -0.99 and abs(mix.shape[1] / SR - DUR) < 1e-3
    tmp = OUT.replace(".m4a", "_tmp.wav")
    write_wav(tmp, mix, bits=16)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "aac", "-b:a", "192k", OUT], check=True)
    os.remove(tmp)
    print(f"mix: {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP -> {OUT}")


if __name__ == "__main__":
    main()
