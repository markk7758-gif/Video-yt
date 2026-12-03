"""Sentence timings for the Unit 3 voiceover (no transcript service needed): the text of each ElevenLabs part is known,
so sentence starts are matched to pauses in that part's audio by a monotonic DP (expected position from character
count, longer pauses preferred). Also writes the per-frame loudness the host's mouth follows.
usage: python3 scripts/u3_cues.py  ->  src/videos/u3/cues.json, src/videos/u3/talk.json"""
import json, re, subprocess
import numpy as np
from pathlib import Path

A = Path("videos/ap_bio_unit3/audio")
GAP = 0.6                       # silence inserted between parts in unit3_voiceover_M.mp3
SR, HOP = 16000, 160            # 10 ms frames

def pcm(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)

def db_env(x):
    r = np.sqrt((x[: len(x) // HOP * HOP].reshape(-1, HOP) ** 2).mean(1))
    return 20 * np.log10(r + 1e-9)

def pauses(db, thr=-33.0, min_len=0.16):
    """(start, end) of runs below thr, in seconds; speech onset = end"""
    q = np.convolve(db, np.ones(5) / 5, "same") < thr
    out, i = [], 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) * 0.01 >= min_len: out.append((i * 0.01, j * 0.01))
            i = j
        else: i += 1
    return out

def sentences(text):
    out = []
    for pi, para in enumerate(text.strip().split("\n\n")):
        for s in re.split(r"(?<=[.!?])\s+", para.strip()):
            if s: out.append((pi, s))
    return out

def align(sents, db):
    # the noise floor differs between takes: try a range of pause thresholds, keep the best-fitting alignment
    return min((align_at(sents, db, thr) for thr in range(-40, -26)), key=lambda r: r[2])

def align_at(sents, db, thr):
    ps = pauses(db, thr)
    dur = len(db) * 0.01
    speech0 = next(i for i, v in enumerate(db) if v > thr) * 0.01
    last = len(db) - next(i for i, v in enumerate(db[::-1]) if v > thr)
    speech1 = last * 0.01
    L = np.array([len(s) + 6 for _, s in sents], float)          # +6: each sentence ends with a pause
    exp = speech0 + (speech1 - speech0) * np.cumsum(L)[:-1] / L.sum()
    cand = [p for p in ps if p[0] > speech0 + 0.3 and p[1] < speech1 - 0.3]
    m, K = len(exp), len(cand)
    if K < m: return [], [], 1e9, thr
    para_break = [sents[i + 1][0] != sents[i][0] for i in range(m)]
    rate = (speech1 - speech0) / L.sum()
    on = [speech0] + [c[1] for c in cand]                        # possible sentence starts (index 0 = first)
    def node(i, j):                                              # boundary i placed at pause j: anchor + pause bonus
        ln = cand[j][1] - cand[j][0]
        return ((cand[j][1] - exp[i]) / 6.0) ** 2 - (2.5 if para_break[i] else 1.2) * min(ln, 1.2)
    def edge(i, t0, t1):                                         # sentence i runs t0..t1: duration vs its length
        d = t1 - t0
        return 1e9 if d <= 0.2 else (np.log(d / (rate * L[i])) / 0.3) ** 2
    INF = 1e18
    D = np.full((m, K), INF); B = np.zeros((m, K), int)
    for j in range(K): D[0, j] = node(0, j) + edge(0, speech0, cand[j][1])
    for i in range(1, m):
        for j in range(i, K):
            best, arg = INF, -1
            for jp in range(max(0, j - 40), j):
                if D[i - 1, jp] >= INF: continue
                v = D[i - 1, jp] + edge(i, cand[jp][1], cand[j][1])
                if v < best: best, arg = v, jp
            D[i, j] = best + node(i, j); B[i, j] = arg
    tot = [D[m - 1, j] + edge(m, cand[j][1], speech1) for j in range(K)]
    j = int(np.argmin(tot)); pick = [j]
    for i in range(m - 1, 0, -1):
        j = B[i, j]; pick.append(j)
    pick = pick[::-1]
    starts = [speech0] + [cand[j][1] - 0.04 for j in pick]
    ends = [cand[j][0] for j in pick] + [speech1]
    return starts, ends, float(np.abs(np.array([cand[j][1] for j in pick]) - exp).mean()), thr

S = A / "chunks"  # the text sent to ElevenLabs for each part
texts = [(A / "detect" / f"part{i}_{'b' if i in (2, 5) else 'a'}.wav", (S / n).read_text()) for i, n in enumerate(["u3_0.txt", "u3_1.txt", "u3_2.txt", "u3_3.txt", "u3_4b.txt"], 1)]
cues, off = [], 0.0
for path, text in texts:
    db = db_env(pcm(path))
    sts = sentences(text)
    st, en, err, thr = align(sts, db)
    print(path.name, len(sts), f"thr {thr} dB, mean |dev| {err:.2f}s")
    cues += [{"s": round(off + a, 2), "e": round(off + b, 2), "text": re.sub(r"(?<!D )\bP H\b", "pH", s)} for (_, s), a, b in zip(sts, st, en)]
    off += len(db) * 0.01 + GAP
Path("src/videos/u3/cues.json").write_text(json.dumps(cues, indent=0))
full = db_env(pcm("videos/ap_bio_unit3/unit3_voiceover_M.mp3"))
f30 = full[: len(full) // 10 * 10 * 1].reshape(-1)[:: 1]
talk = [round(float(np.clip((full[int(k / 30 * 100): int(k / 30 * 100) + 3].mean() + 34) / 18, 0, 1)), 2) for k in range(int(len(full) / 100 * 30))]
Path("src/videos/u3/talk.json").write_text(json.dumps(talk))
print(len(cues), "sentences;", f"{off - GAP:.2f}s total; talk frames {len(talk)}")
