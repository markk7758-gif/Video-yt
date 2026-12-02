// YouTube channel banner, 2560x1440. Everything important sits in the 1546x423 safe area (x 507-2053, y 508-931)
// that every device shows; science doodles fill the wider desktop strip and the TV-only top/bottom.
import React from "react";
import { AbsoluteFill } from "remotion";
import { FontFaces } from "./doodle";
import { Complex, Electron, H2O, INK, Mito, O2 } from "./faces";
import { AtpCoin, Hplus, INNER } from "./Teaser";

const Bean: React.FC<{ x: number; y: number; s: number; r: number }> = ({ x, y, s, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <ellipse rx={640} ry={330} fill="#FFD9B0" stroke={INK} strokeWidth={22} />
    <path d={INNER} fill="#BFEFD6" stroke={INK} strokeWidth={20} />
  </g>
);

export const ChannelBanner: React.FC = () => (
  <AbsoluteFill>
    <FontFaces />
    <svg viewBox="0 0 2560 1440" width={2560} height={1440}>
      <defs><radialGradient id="bnBg" cx="50%" cy="50%" r="65%"><stop offset="0" stopColor="#C9EEFF" /><stop offset="1" stopColor="#3D8FD9" /></radialGradient></defs>
      <rect width={2560} height={1440} fill="url(#bnBg)" />
      {[...Array(26)].map((_, i) => <circle key={i} cx={(i * 397 + 60) % 2560} cy={(i * 263 + 90) % 1440} r={24 + (i % 5) * 18} fill="#fff" opacity={0.08 + (i % 3) * 0.03} />)}
      {/* desktop-only edges (left of x 507 / right of x 2053) */}
      <Bean x={270} y={615} s={0.26} r={-18} />
      <g transform="translate(410 860)"><AtpCoin r={50} /></g>
      <g transform="translate(230 885)"><Hplus r={34} /></g>
      <g transform="translate(420 700)"><Hplus r={26} /></g>
      <g transform="translate(95 800) rotate(-10) scale(0.45)"><Complex w={170} h={300} body="#F7A6C4" line="#C2507F" id="bnC1" mood={{ mouth: "smile", look: [0.4, 0.1] }} /></g>
      <g transform="translate(2290 620) scale(0.55)"><O2 r={70} id="bnO" mood={{ mouth: "smile", look: [-0.5, 0.1] }} /></g>
      <g transform="translate(2200 840) scale(0.5)"><H2O r={80} id="bnW" mood={{ mouth: "talk", open: 0.5, look: [-0.5, -0.2] }} /></g>
      <g transform="translate(2370 880)"><Electron r={30} /></g>
      <g transform="translate(2130 560)"><Hplus r={28} /></g>
      <g transform="translate(2470 715) rotate(12) scale(0.45)"><Complex w={170} h={300} body="#C9A7F5" line="#7E52C4" id="bnC2" mood={{ mouth: "smile", look: [-0.4, 0.1] }} /></g>
      {/* safe area: Mito + name + tagline */}
      <g transform="translate(800 765) scale(0.9)"><Mito id="bnM" armL={0.15} armR={1} mood={{ mouth: "talk", open: 0.65, look: [0.5, -0.1] }} /></g>
      <text x={1500} y={660} fontFamily="Title" fontSize={150} fill={INK} textAnchor="middle" dominantBaseline="middle"
        stroke="#fff" strokeWidth={14} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>Mito Explains</text>
      <text x={1500} y={790} fontFamily="Hand" fontSize={64} fill="#16365C" textAnchor="middle" dominantBaseline="middle">AP Biology, drawn out simply</text>
      <g transform="translate(1500 875) rotate(-2)">
        <path d="M-300 -38 H300 L276 0 L300 38 H-300 L-276 0 Z" fill="#E8504F" stroke={INK} strokeWidth={5} />
        <text x={0} y={3} fontFamily="Hand" fontSize={50} fill="#fff" textAnchor="middle" dominantBaseline="middle">⚡ Keep asking why! ⚡</text>
      </g>
      <g transform="translate(1980 560)"><AtpCoin r={36} /></g>
      <g transform="translate(1050 560)"><Hplus r={24} /></g>
    </svg>
  </AbsoluteFill>
);
