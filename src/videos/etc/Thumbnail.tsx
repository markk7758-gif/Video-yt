// YouTube thumbnail for the ETC & chemiosmosis video (rendered 2560x1440, saved at 1280x720).
// Few, big shapes so it still reads at phone size: title, H+ piled behind the membrane (the dam), ATP synthase
// pouring out ATP, and Mito reacting.
import React from "react";
import { AbsoluteFill } from "remotion";
import { FontFaces } from "./doodle";
import { Complex, Eyes, INK, Mito, Mouth } from "./faces";
import { AtpCoin, Hplus } from "./Teaser";

const TOP = 820, BOT = 960;
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <FontFaces />
    <svg viewBox="0 0 2560 1440" width={2560} height={1440}>
      <defs>
        <linearGradient id="thIms" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF1DE" /><stop offset="1" stopColor="#FFC58E" /></linearGradient>
        <linearGradient id="thMat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A8E8C8" /><stop offset="1" stopColor="#D9F8E8" /></linearGradient>
      </defs>
      <rect width={2560} height={TOP} fill="url(#thIms)" />
      <rect y={BOT} width={2560} height={1440 - BOT} fill="url(#thMat)" />
      {[...Array(44)].map((_, i) => { const x = i * 60; return <g key={i}>
        <path d={`M${x - 9} ${TOP + 40} q-8 18 0 36 t0 32 M${x + 9} ${TOP + 40} q8 18 0 36 t0 32`} stroke="#D29A2B" strokeWidth={6} fill="none" strokeLinecap="round" />
        <circle cx={x} cy={TOP + 22} r={26} fill="#FFC94D" stroke={INK} strokeWidth={6} /><circle cx={x} cy={BOT - 22} r={26} fill="#FFC94D" stroke={INK} strokeWidth={6} /></g>; })}
      {/* H+ piled up behind the membrane, like water behind a dam */}
      {[...Array(30)].map((_, i) => { const row = i % 3, col = Math.floor(i / 3); return <g key={i} transform={`translate(${90 + col * 150 + row * 70} ${770 - row * 105})`}><Hplus r={50} /></g>; })}
      {/* a proton pump with a strained face */}
      <g transform="translate(330 890) scale(1.7)"><Complex w={170} h={300} body="#C9A7F5" line="#7E52C4" id="thC" label="III" mood={{ mouth: "shout", lid: "angry", look: [0.6, -0.4] }} /></g>
      {/* ATP synthase: H+ rush through, ATP pours out */}
      <g transform="translate(1250 0)">
        <rect x={-110} y={TOP - 30} width={220} height={200} rx={40} fill="#8FD3E8" stroke={INK} strokeWidth={10} />
        {[-60, 0, 60].map((x) => <rect key={x} x={x - 14} y={TOP - 20} width={28} height={180} rx={12} fill="#4AA7C4" stroke={INK} strokeWidth={4} />)}
        <rect x={-22} y={BOT + 10} width={44} height={110} fill="#CFEFF7" stroke={INK} strokeWidth={8} />
        <ellipse cx={0} cy={BOT + 220} rx={190} ry={140} fill="#8FD3E8" stroke={INK} strokeWidth={10} />
        <g transform={`translate(0 ${BOT + 190})`}><Eyes r={46} id="thS" skin="#8FD3E8" look={[0.2, 0.3]} /></g>
        <g transform={`translate(0 ${BOT + 275})`}><Mouth w={50} kind="talk" open={0.9} /></g>
        {[[260, 1130, 70, -12], [420, 1300, 80, 10], [230, 1350, 62, -6], [560, 1180, 58, 14]].map(([x, y, r, a], i) =>
          <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><AtpCoin r={r} /></g>)}
        {[[180, 1060], [340, 1020], [470, 1090]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l${30 + i * 8} ${-26 - i * 6}`} stroke="#FFB800" strokeWidth={9} strokeLinecap="round" />)}
      </g>
      {/* title */}
      <text x={1280} y={185} fontFamily="Bubble" fontSize={200} fill="#fff" textAnchor="middle" dominantBaseline="middle"
        stroke={INK} strokeWidth={34} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>ETC + CHEMIOSMOSIS</text>
      {/* Mito reacting */}
      <g transform="translate(2120 1140) scale(1.7)"><Mito id="thM" armL={1} armR={0.85} mood={{ mouth: "shout", look: [-0.7, 0.1], look2: [-0.6, 0.1] }} /></g>
      {/* AP BIO badge */}
      <g transform="translate(2190 470) rotate(8)">
        <path d="M-250 -78 H250 L205 0 L250 78 H-250 L-205 0 Z" fill="#E8504F" stroke={INK} strokeWidth={10} />
        <text x={0} y={6} fontFamily="Bubble" fontSize={100} fill="#fff" textAnchor="middle" dominantBaseline="middle">AP BIO</text>
      </g>
    </svg>
  </AbsoluteFill>
);
