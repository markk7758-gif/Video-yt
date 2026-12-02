// Character test sheet for the faces/people pass (one still).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FontFaces } from "./doodle";
import { Complex, Drop, Electron, H2O, Mito, O2, Person } from "./faces";

const L: React.FC<{ x: number; y: number; children: string }> = ({ x, y, children }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Hand" fontSize={34} fill="#123">{children}</text>
);

export const FaceSheet: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill>
      <FontFaces />
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} strokeLinejoin="round">
        <defs><radialGradient id="bg" cx="50%" cy="50%" r="75%"><stop offset="0" stopColor="#A9D2FF" /><stop offset="1" stopColor="#3D7FD9" /></radialGradient></defs>
        <rect width={1920} height={1080} fill="url(#bg)" />
        <g transform="translate(170 350)"><Mito s={0.95} id="m1" t={t} armR={0.9} mood={{ mouth: "talk", open: 0.7, look: [0.3, 0.2] }} /></g>
        <g transform="translate(460 350)"><Mito s={0.95} id="m2" t={t} armL={0.7} armR={0.7} mood={{ mouth: "shout", look: [0, -0.7], look2: [0.1, -0.7] }} /></g>
        <g transform="translate(750 350)"><Mito s={0.95} id="m3" t={t} armR={0} mood={{ lid: "flat", mouth: "flat", look: [0.7, 0.2] }} /></g>
        <g transform="translate(1040 350)"><Mito s={0.95} id="m4" t={t} armR={0.4} armL={0.4} mood={{ lid: "angry", mouth: "shout", tooth: true, look: [0.4, 0.4], look2: [-0.4, 0.4] }} /></g>
        <g transform="translate(1390 470)"><Person s={0.6} id="p1" pose="chin" mood={{ look: [0.5, -0.7] }} /></g>
        <g transform="translate(1700 470)"><Person s={0.6} id="p2" face={-1} skin="#F3DCC8" pose="wave" mood={{ mouth: "talk", open: 0.7, look: [-0.5, 0] }} /></g>
        <L x={170} y={570}>Mito: talking</L><L x={460} y={570}>surprised</L><L x={750} y={570}>unimpressed</L><L x={1040} y={570}>angry</L><L x={1545} y={640}>people</L>
        <g transform="translate(180 880)"><H2O r={64} id="w1" mood={{ mouth: "talk", open: 0.8, look: [0.3, -0.3] }} /></g>
        <g transform="translate(440 890)"><H2O r={52} rot={20} face="dots" id="w2" /></g>
        <g transform="translate(730 870)"><O2 r={56} id="o1" mood={{ lid: "sad", mouth: "frown", look: [0.4, 0.4], look2: [-0.4, 0.4] }} /></g>
        <g transform="translate(1010 890)"><Drop s={0.72} id="d1" t={t} mood={{ mouth: "shout" }} /></g>
        <g transform="translate(1230 800)"><Electron r={34} face id="e1" /></g>
        <g transform="translate(1230 900)"><Electron r={30} /></g>
        <g transform="translate(1500 860)"><Complex w={150} h={290} body="#F7A6C4" line="#C2507F" id="c1" label="I" mood={{ mouth: "talk", open: 0.5 }} /></g>
        <g transform="translate(1720 860)"><Complex w={150} h={290} body="#C9A7F5" line="#7E52C4" id="c3" label="III" mood={{ lid: "sleepy", mouth: "flat" }} /></g>
        <L x={180} y={1050}>H₂O (hero)</L><L x={440} y={1050}>H₂O (extra)</L><L x={730} y={1050}>O₂</L><L x={1010} y={1050}>water drop</L><L x={1230} y={1050}>electrons</L><L x={1610} y={1050}>protein complexes</L>
      </svg>
    </AbsoluteFill>
  );
};

/** people pose sheet (compared against the reference people) */
export const PeopleSheet: React.FC = () => (
  <AbsoluteFill>
    <FontFaces />
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} strokeLinejoin="round">
      <defs><linearGradient id="pbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C4F0F2" /><stop offset="1" stopColor="#9FE2E8" /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#pbg)" />
      <g transform="translate(220 900)"><Person s={1.3} id="q1" skin="#CDD0D4" pose="hold" mood={{ look: [-0.5, 0.6], look2: [-0.4, 0.6] }} face={1} /></g>
      <g transform="translate(700 900)"><Person s={1.3} id="q2" pose="chin" mood={{ look: [0.4, -0.7], look2: [0.5, -0.7] }} /></g>
      <g transform="translate(1180 900)"><Person s={1.3} id="q3" skin="#F3DCC8" face={-1} pose="point" mood={{ mouth: "talk", open: 0.6, look: [-0.6, -0.2] }} /></g>
      <g transform="translate(1660 900)"><Person s={1.3} id="q4" skin="#D9CCF2" face={-1} pose="wave" mood={{ mouth: "smile", look: [-0.3, -0.3] }} /></g>
    </svg>
  </AbsoluteFill>
);
