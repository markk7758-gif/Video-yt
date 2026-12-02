// YouTube channel profile picture (800x800, shown as a circle): Mito waving on the video's blue backdrop.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Mito } from "./faces";

export const ChannelIcon: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <defs><radialGradient id="icBg" cx="50%" cy="42%" r="70%"><stop offset="0" stopColor="#C9EEFF" /><stop offset="1" stopColor="#3D8FD9" /></radialGradient></defs>
      <rect width={800} height={800} fill="url(#icBg)" />
      {[[130, 170, 46], [660, 140, 30], [690, 560, 54], [110, 600, 34], [600, 300, 18]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.14} />)}
      <g transform="translate(390 735) scale(1.75)">
        <Mito id="icM" s={1} armL={0.15} armR={1} mood={{ mouth: "talk", open: 0.65, look: [0.15, 0.05], blink: false }} />
      </g>
    </svg>
  </AbsoluteFill>
);
