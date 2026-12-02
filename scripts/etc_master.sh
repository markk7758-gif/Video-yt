#!/usr/bin/env bash
# ETC video master: render one frame per held drawing (EtcFullDrawings, 7.5 fps, 4K), give the lines a freehand
# wobble in post (one static warp so straight lines aren't ruler-straight + a light boil that changes with each new
# drawing), repeat each drawing 4x back to 30 fps, add the soundtrack, then make 1080p and 720p copies.
# A displacement filter inside Chrome costs ~1.3 s per 4K frame; ffmpeg's displace does it in a fraction of that.
# usage: scripts/etc_master.sh
set -euo pipefail
cd "$(dirname "$0")/.."
V=videos/etc_chemiosmosis; D=out/etc/fx; mkdir -p "$D"
npx remotion render src/index.ts EtcFullDrawings out/etc/drawings4k.mp4 --gl=angle --concurrency=4 --scale=2 --crf=10 --x264-preset=fast
python3 - "$D" <<'PY'
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
d = sys.argv[1]
def field(seed, sigma):
    n = gaussian_filter(np.random.default_rng(seed).standard_normal((540, 960)), sigma, mode="wrap")
    n = (n / np.abs(n).max()).astype(np.float32)
    return np.asarray(Image.fromarray(n).resize((3840, 2160), Image.BICUBIC))
for nm, base in (("x", 101), ("y", 202)):
    warp = field(base, 16) * 6.0                       # freehand: +-6 px at 4K, ~250 px waves
    for s in range(3):
        boil = field(base + 10 + s, 7) * 1.8           # per-drawing boil: +-1.8 px at 4K
        Image.fromarray(np.clip(np.round(128 + warp + boil), 0, 255).astype(np.uint8), "L").save(f"{d}/{nm}{s}.png")
PY
for nm in x y; do
  ffmpeg -v error -y -framerate 7.5 -i "$D/${nm}%d.png" -vf format=gbrp -c:v ffv1 "$D/$nm.mkv"
done
ffmpeg -v error -stats -y -i out/etc/drawings4k.mp4 -stream_loop -1 -i "$D/x.mkv" -stream_loop -1 -i "$D/y.mkv" \
  -i public/etc_chemiosmosis/mix_full.m4a \
  -filter_complex "[0:v]format=gbrp[m];[m][1:v][2:v]displace=edge=smear,fps=30,format=yuv420p[v]" \
  -map "[v]" -map 3:a -c:v libx264 -crf 18 -preset slow -tune animation -c:a copy -t 613 -movflags +faststart $V/etc_chemiosmosis_4k.mp4
ffmpeg -v error -y -i $V/etc_chemiosmosis_4k.mp4 -vf scale=1920:1080:flags=lanczos -c:v libx264 -crf 17 -preset slow -tune animation -c:a copy -movflags +faststart $V/etc_chemiosmosis_1080p_hq.mp4
ffmpeg -v error -y -i $V/etc_chemiosmosis_4k.mp4 -vf scale=1280:720:flags=lanczos -c:v libx264 -crf 24 -preset slow -tune animation -c:a copy -movflags +faststart $V/etc_chemiosmosis_full_720p.mp4
rm -f out/etc/drawings4k.mp4
echo ALL_DONE
