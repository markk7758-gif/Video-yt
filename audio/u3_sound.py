"""Soundtrack for "AP Bio Unit 3 Review": the M voiceover (videos/ap_bio_unit3/unit3_voiceover_M.mp3) over the same
music bed and master as the ETC video (etc_sound.py), stretched to this video's length.
usage: python audio/u3_sound.py  ->  public/u3/mix.m4a"""
import json, math, os
import numpy as np
import etc_sound as E
from dsp import ns
from denoise import denoise

ROOT = E.ROOT
END = json.load(open(os.path.join(ROOT, "src/videos/u3/cues.json")))[-1]["e"]
E.DUR = math.ceil((END + 2.5) * 30) / 30   # = U3_FRAMES / 30 in Unit3.tsx
E.OUT = os.path.join(ROOT, "public/u3/mix.m4a")


def voice():
    x = denoise(E._pcm(os.path.join(ROOT, "videos/ap_bio_unit3/unit3_voiceover_M.mp3")))  # hum/hiss floor of the cloned voice
    v = np.zeros(ns(E.DUR))
    v[: min(len(v), len(x))] = x[: len(v)]
    return np.stack([v, v])


E.voice = voice
E.I.brush = lambda *a, **k: np.zeros(ns(0.35))  # no brush hits: the noise bursts read as wind under a long voiceover
_duck = E.duck_gain
E.duck_gain = lambda v: _duck(v, hold=0.7)  # the denoised voice has real gaps: don't pump the bed between words
if __name__ == "__main__":
    E.main()
