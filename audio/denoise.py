"""Spectral noise gate for voiceovers with a steady hum/hiss floor (the cloned ElevenLabs voice has one).
Noise is estimated per frequency as a low percentile of the magnitude over a sliding ~12 s window (minimum
statistics), so it follows a floor that changes between takes; bins near that floor are pulled down, speech passes.
Length and timing are unchanged, so cues aligned on the original still hold."""
import numpy as np
from scipy.ndimage import percentile_filter, uniform_filter
from scipy.signal import istft, stft
from dsp import SR, hp

N, HOP = 2048, 512


def denoise(x, reduce_db=30.0, over=4.0, gap_db=-12.0, low_cut=120):
    x = hp(hp(x, low_cut, order=4), low_cut, order=4)         # wind-like rumble; the M voice's pitch is ~150-260 Hz
    _, _, Z = stft(x, SR, nperseg=N, noverlap=N - HOP)
    mag = np.abs(Z)
    win = int(12.0 * SR / HOP)
    D = 8  # the floor moves slowly: estimate it on every 8th frame and hold (a full-rate filter takes minutes)
    noise = np.repeat(percentile_filter(mag[:, ::D], 10, size=(1, win // D), mode="nearest"), D, axis=1)[:, : mag.shape[1]]
    noise = uniform_filter(noise, size=(5, 1))               # smooth across frequency
    # 10th percentile of a noise bin's magnitude is ~0.46 sigma; its mean power is 2 sigma^2 (~9.5x p10^2)
    snr = mag ** 2 / (over * 9.5 * noise ** 2 + 1e-20)
    g = np.clip(1 - 1 / np.maximum(snr, 1e-9), 0, 1)         # Wiener-style
    g = uniform_filter(g, size=(3, 5))                       # smooth in time/freq: no "musical" chirps
    g = np.maximum(g, 10 ** (-reduce_db / 20))
    _, y = istft(Z * g, SR, nperseg=N, noverlap=N - HOP)
    return expand(y[: len(x)], gap_db)


def expand(y, gap_db, hop_s=0.01):
    """downward expander: 10 ms frames more than ~20 dB under the local speech level are turned down by up to
    `gap_db` (fast attack so word onsets survive, 120 ms release so word tails don't get chopped)"""
    hop = int(hop_s * SR)
    n = len(y) // hop
    e = 20 * np.log10(np.sqrt((y[: n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
    ref = percentile_filter(e, 80, size=int(6 / hop_s), mode="nearest")          # local speech level
    tgt = np.clip((e - (ref - 20)) / 10, 0, 1)                                     # 0 in gaps, 1 in speech
    tgt = np.maximum.reduce([np.roll(tgt, -k) for k in range(3)])                 # look ahead 30 ms
    g = np.empty(n); a_rel = hop_s / 0.12
    for i in range(n):
        g[i] = tgt[i] if i == 0 or tgt[i] > g[i - 1] else g[i - 1] + (tgt[i] - g[i - 1]) * a_rel
    gain = 10 ** (gap_db * (1 - g) / 20)
    return y * np.interp(np.arange(len(y)), np.arange(n) * hop + hop / 2, gain)


if __name__ == "__main__":
    # self-check: a tone over steady noise keeps its level, the noise-only stretch drops by >15 dB
    r = np.random.default_rng(0)
    n = r.standard_normal(SR * 12) * 0.01
    s = np.zeros_like(n); s[SR * 7: SR * 10] = 0.2 * np.sin(2 * np.pi * 440 * np.arange(SR * 3) / SR)  # a held 3 s note
    y = denoise(n + s)
    rms = lambda a: 20 * np.log10(np.sqrt((a ** 2).mean()))
    assert rms(y[SR: SR * 5]) < rms(n[SR: SR * 5]) - 15, (rms(y[SR: SR * 5]), rms(n[SR: SR * 5]))
    assert abs(rms(y[int(SR * 7.5): int(SR * 9.5)]) - rms((n + s)[int(SR * 7.5): int(SR * 9.5)])) < 1.0
    print("ok")
