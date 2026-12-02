// 10 s test in the reference explainer look, every shot filled with AP Bio content:
//  A (0-3.2 s)  bokeh + chalkboard: title writes on, chalk "glucose -> mitochondrion -> ATP" and the respiration
//               equation, lab bench with beaker/flask, Mito waving, a person looking at the board
//  B (3.2-6.6)  outdoor sky + tree + grass: a person takes a deep breath, O2 streams in; dotted callout "inside your
//               mitochondria": O2 + 4e- + 4H+ -> 2 H2O; info box "final electron acceptor"
//  C (6.6-10)   labelled mitochondrion + big callout of the inner membrane: complexes I, III, IV, Q, cyt c, ATP synthase;
//               electron hops to O2 (-> water), H+ pumped up and piling in the IMS, H+ through ATP synthase -> ATP
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS, FontFaces, H, W, clamp01, lerp, pop, smooth } from "./doodle";
import { Complex, Electron, Eyes, H2O, INK, Mito, Mouth, O2, Person, RED } from "./faces";

export const TEASER_FRAMES = 10 * FPS;

// ---------------- shared
export const Hand: React.FC<{ x: number; y: number; size: number; color?: string; anchor?: "start" | "middle" | "end"; o?: number; children: React.ReactNode }> = ({ x, y, size, color = INK, anchor = "middle", o = 1, children }) => (
  <text x={x} y={y} fontFamily="Hand" fontSize={size} fill={color} textAnchor={anchor} dominantBaseline="middle" opacity={o}>{children}</text>
);
export const Grad: React.FC<{ id: string; c0: string; c1: string; cy?: string }> = ({ id, c0, c1, cy = "48%" }) => (
  <defs><radialGradient id={id} cx="50%" cy={cy} r="72%"><stop offset="0" stopColor={c0} /><stop offset="1" stopColor={c1} /></radialGradient></defs>
);
/** pops a group in at t0 (scale about its own origin) */
export const Pop: React.FC<{ u: number; t0: number; x: number; y: number; children: React.ReactNode; dur?: number }> = ({ u, t0, x, y, children, dur = 0.3 }) => {
  const s = pop(u, t0, dur);
  return s <= 0.01 ? null : <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>;
};
/** glossy blue info box, plain sans text */
export const InfoBox: React.FC<{ x: number; y: number; w: number; lines: string[]; s: number; size?: number }> = ({ x, y, w, lines, s, size = 30 }) => {
  if (s <= 0.01) return null;
  const lh = size * 1.3, h = 26 + lines.length * lh;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><linearGradient id="ib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4FA3FF" /><stop offset="1" stopColor="#1B5FD1" /></linearGradient></defs>
      <rect x={-w / 2 + 5} y={-h / 2 + 6} width={w} height={h} rx={14} fill="rgba(0,0,40,0.25)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="url(#ib)" stroke="#BFDFFF" strokeWidth={2.5} />
      <rect x={-w / 2 + 6} y={-h / 2 + 5} width={w - 12} height={h * 0.4} rx={10} fill="#fff" opacity={0.16} />
      {lines.map((l, i) => <text key={i} x={0} y={-h / 2 + 13 + lh * (i + 0.5)} fontFamily="Arial, Helvetica, sans-serif" fontSize={size} fill="#fff" textAnchor="middle" dominantBaseline="middle">{l}</text>)}
    </g>
  );
};
/** hand-drawn label arrow */
export const Arr: React.FC<{ a: [number, number]; b: [number, number]; k?: number; bend?: number; w?: number; color?: string }> = ({ a, b, k = 1, bend = 0.2, w = 4, color = INK }) => {
  if (k <= 0.01) return null;
  const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  const ex = lerp(lerp(a[0], mx, k), lerp(mx, b[0], k), k), ey = lerp(lerp(a[1], my, k), lerp(my, b[1], k), k);
  const qx = lerp(a[0], mx, k), qy = lerp(a[1], my, k), an = Math.atan2(ey - qy, ex - qx);
  const hd = (d: number) => `${ex - 18 * Math.cos(an + d)} ${ey - 18 * Math.sin(an + d)}`;
  return <g stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={`M${a[0]} ${a[1]} Q${qx} ${qy} ${ex} ${ey}`} /><path d={`M${hd(0.55)} L${ex} ${ey} L${hd(-0.55)}`} /></g>;
};
// characters hold still between poses (limited animation), so no idle float
export const bob = (..._args: number[]) => 0;
export const blink = (t: number, k = 0) => ((t + k) % 2.9) < 0.1;
export const Hplus: React.FC<{ r?: number }> = ({ r = 24 }) => (
  <g><circle r={r} fill="#7FD0FF" stroke={INK} strokeWidth={Math.max(2.5, r * 0.13)} /><ellipse cx={-r * 0.35} cy={-r * 0.42} rx={r * 0.32} ry={r * 0.18} fill="#fff" opacity={0.6} transform={`rotate(-30 ${-r * 0.35} ${-r * 0.42})`} /><path d={`M${-r * 0.45} 0 H${r * 0.45} M0 ${-r * 0.45} V${r * 0.45}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" /></g>
);
export const AtpCoin: React.FC<{ r?: number }> = ({ r = 30 }) => (
  <g><circle r={r} fill="#FFD23F" stroke={INK} strokeWidth={3.5} /><circle r={r * 0.78} fill="none" stroke="#E9A800" strokeWidth={r * 0.08} /><ellipse cx={-r * 0.4} cy={-r * 0.45} rx={r * 0.25} ry={r * 0.14} fill="#fff" opacity={0.7} transform={`rotate(-35 ${-r * 0.4} ${-r * 0.45})`} /><text y={2} fontFamily="Hand" fontSize={r * 0.85} textAnchor="middle" dominantBaseline="middle" fill={INK}>ATP</text></g>
);
/** callout circle growing out of point P, with the two tangent lines (reference "zoom" device) */
export const callout = (P: [number, number], C: [number, number], R: number, k: number) => {
  const cx = lerp(P[0], C[0], k), cy = lerp(P[1], C[1], k), r = lerp(14, R, k);
  const d = Math.hypot(P[0] - cx, P[1] - cy), th = Math.atan2(P[1] - cy, P[0] - cx), al = Math.acos(Math.min(1, r / Math.max(d, r + 1)));
  return { cx, cy, r, tan: [th + al, th - al].map((a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]) };
};
/** looping spawner: calls fn(local progress 0..1, index) for every live particle */
export const loop = (u: number, t0: number, every: number, dur: number, fn: (v: number, j: number) => React.ReactNode) => {
  const out: React.ReactNode[] = [];
  if (u < t0) return out;
  for (let j = Math.max(0, Math.floor((u - t0 - dur) / every)); j <= Math.floor((u - t0) / every); j++) {
    const v = (u - t0 - j * every) / dur;
    if (v >= 0 && v <= 1) out.push(fn(v, j));
  }
  return out;
};

// ---------------- A: chalkboard title
export const CHALK = "#F4F4EE";
export const ShotTitle: React.FC<{ t: number }> = ({ t }) => {
  const write = (t0: number, dur: number) => clamp01((t - t0) / dur);
  const doodle = (t0: number) => pop(t, t0, 0.3);
  return (
    <g>
      <Grad id="gA" c0="#A9DDF7" c1="#2C7CC6" />
      <rect width={W} height={H} fill="url(#gA)" />
      <defs>
        <filter id="bok"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id="chalk"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="n" /><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.9" result="a" /><feComposite in="SourceGraphic" in2="a" operator="in" result="g" /><feDisplacementMap in="g" in2="n" scale={2.5} /></filter>
        <clipPath id="w1"><rect x={-640} y={-240} width={1280 * write(0.3, 0.9)} height={110} /></clipPath>
        <clipPath id="w2"><rect x={-640} y={-130} width={1280 * write(1.0, 0.7)} height={110} /></clipPath>
        <clipPath id="w3"><rect x={-640} y={150} width={1280 * write(1.9, 0.9)} height={110} /></clipPath>
      </defs>
      <g filter="url(#bok)">{[...Array(18)].map((_, i) => <circle key={i} cx={(i * 337) % 1920} cy={40 + ((i * 211) % 1000)} r={26 + (i % 4) * 16} fill="#fff" opacity={0.14 + 0.08 * Math.sin(t + i)} />)}</g>
      <g transform="translate(960 395)">
        <rect x={-660} y={-305} width={1320} height={610} fill="#6B4A36" stroke="#3E2A1E" strokeWidth={4} />
        <rect x={-635} y={-280} width={1270} height={560} fill="#7A9566" />
        <rect x={-640} y={300} width={1280} height={22} fill="#5A3C2B" stroke="#3E2A1E" strokeWidth={3} />
        <rect x={380} y={286} width={70} height={16} rx={4} fill="#F4F4EE" stroke="#3E2A1E" strokeWidth={2} />
        <path d="M-560 240 q90 -30 180 0 M420 -250 q70 20 140 0 M-600 -60 q40 10 80 -6" stroke="#fff" strokeWidth={6} opacity={0.1} fill="none" />
        <Hand x={-600} y={-245} size={34} color="#DDE8D0" anchor="start" o={doodle(0.1)}>AP Bio · Unit 3: Cellular Energetics</Hand>
        <g clipPath="url(#w1)" filter="url(#chalk)"><Hand x={0} y={-180} size={100} color={CHALK}>Electron Transport Chain</Hand></g>
        <g clipPath="url(#w2)" filter="url(#chalk)"><Hand x={0} y={-72} size={100} color={CHALK}>&amp; Chemiosmosis</Hand></g>
        {/* chalk chain: glucose -> mitochondrion -> lots of ATP */}
        <g stroke={CHALK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#chalk)">
          <g transform={`translate(-430 65) scale(${doodle(1.5)})`}><path d="M0 -52 L45 -26 L45 26 L0 52 L-45 26 L-45 -26 Z" /><text y={4} fontFamily="Hand" fontSize={26} fill={CHALK} stroke="none" textAnchor="middle" dominantBaseline="middle">glucose</text></g>
          {t > 1.65 && <path d="M-360 65 h110 m-20 -14 l20 14 l-20 14" opacity={doodle(1.65)} />}
          <g transform={`translate(-95 65) scale(${doodle(1.8)})`}><ellipse rx={130} ry={62} /><path d="M-105 0 q15 -40 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" /></g>
          {t > 1.95 && <path d="M60 65 h110 m-20 -14 l20 14 l-20 14" opacity={doodle(1.95)} />}
          <g transform={`translate(${330} 65) scale(${doodle(2.1)})`}>
            {[0, 1, 2].map((i) => <g key={i} transform={`translate(${(i - 1) * 78} ${i === 1 ? -14 : 8})`}><circle r={34} /><text y={3} fontFamily="Hand" fontSize={28} fill={CHALK} stroke="none" textAnchor="middle" dominantBaseline="middle">ATP</text></g>)}
            <path d="M140 -40 l22 -16 M150 0 h28 M140 40 l22 16" />
          </g>
          <text x={485} y={140} fontFamily="Hand" fontSize={30} fill={CHALK} stroke="none" textAnchor="middle" opacity={doodle(2.3)}>~30-32 ATP!</text>
        </g>
        <g clipPath="url(#w3)" filter="url(#chalk)"><Hand x={0} y={205} size={52} color="#FFF4A8">C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP</Hand></g>
      </g>
      {/* lab bench */}
      <g transform="translate(960 0)">
        <rect x={-430} y={930} width={860} height={34} rx={6} fill="#A06A45" stroke={INK} strokeWidth={5} />
        <path d="M-390 964 v120 M390 964 v120" stroke={INK} strokeWidth={14} />
        {/* beaker of water */}
        <g transform="translate(-170 0)">
          <path d="M-90 760 L-82 920 Q-80 930 -70 930 L70 930 Q80 930 82 920 L90 760" fill="#E6FBF6" stroke={INK} strokeWidth={5} />
          <path d="M-86 820 L-82 920 Q-80 930 -70 930 L70 930 Q80 930 82 920 L86 820 Z" fill="#9FE3F2" opacity={0.8} />
          <path d="M-100 752 Q-92 760 -90 760 M90 760 L98 752" stroke={INK} strokeWidth={5} fill="none" />
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-45 + i * 45} ${880 - (i % 2) * 30 + Math.sin(t * 3 + i) * 5}) scale(0.32)`}><H2O r={34} face="none" rot={i * 40} id={`bk${i}`} /></g>)}
          <path d="M-60 790 v120 M-40 790 h20 M-40 830 h14 M-40 870 h20" stroke={INK} strokeWidth={3} opacity={0.4} />
        </g>
        {/* flask */}
        <g transform="translate(150 0)">
          <path d="M-28 760 v70 L-95 920 Q-100 932 -86 932 H86 Q100 932 95 920 L28 830 v-70" fill="#F3E6FF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-62 880 L-95 920 Q-100 932 -86 932 H86 Q100 932 95 920 L62 880 Z" fill="#C9A7F5" />
          <rect x={-36} y={748} width={72} height={16} rx={5} fill="#F3E6FF" stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((i) => { const v = ((t * 0.8 + i * 0.33) % 1); return <circle key={i} cx={-6 + i * 8} cy={740 - v * 80} r={6 + v * 6} fill="none" stroke={INK} strokeWidth={3} opacity={1 - v} />; })}
        </g>
        {/* test tube rack */}
        <g transform="translate(330 0)">
          <rect x={-60} y={850} width={120} height={22} fill="#D9A066" stroke={INK} strokeWidth={4} />
          {["#FF8FB1", "#FFD23F", "#7FD0FF"].map((c, i) => <g key={i} transform={`translate(${-35 + i * 35} 0)`}><path d="M-11 800 v110 a11 11 0 0 0 22 0 v-110" fill="#fff" stroke={INK} strokeWidth={4} /><path d="M-11 860 v50 a11 11 0 0 0 22 0 v-50 Z" fill={c} /></g>)}
          <rect x={-60} y={905} width={120} height={25} fill="#D9A066" stroke={INK} strokeWidth={4} />
        </g>
      </g>
      <g transform={`translate(230 ${905 + bob(t)})`}><Mito s={0.78} squash={0.025 * Math.sin(t * 6)} id="tA" armR={0.75 + 0.25 * Math.sin(t * 9)} armL={0.1} mood={{ mouth: "talk", open: 0.35 + 0.35 * Math.abs(Math.sin(t * 7)), look: [0.5, -0.4], blink: blink(t) }} /></g>
      <g transform={`translate(1760 1000)`}><Person s={0.78} id="pA" face={-1} t={t} pose={t < 1.6 ? "chin" : "point"} mood={{ look: [-0.5, -0.6], look2: [-0.35, -0.6], blink: blink(t, 1.3), mouth: t > 2.2 ? "talk" : undefined, open: 0.3 + 0.3 * Math.abs(Math.sin(t * 9)) }} /></g>
    </g>
  );
};

// ---------------- B: deep breath -> O2 becomes water in the mitochondria
export const Tree: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40 0 C -30 -120 -40 -220 -20 -300 L 20 -300 C 40 -220 30 -120 45 0 Z" fill="#8A5A44" stroke={INK} strokeWidth={5} />
    <path d="M-10 -250 L -80 -330 M 10 -230 L 90 -320" stroke="#8A5A44" strokeWidth={22} strokeLinecap="round" />
    {[[-110, -360, 90], [0, -420, 110], [110, -360, 95], [-40, -300, 80], [60, -300, 80]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#2FA84F" stroke={INK} strokeWidth={5} />)}
    {[[-110, -360, 90], [0, -420, 110], [110, -360, 95], [-40, -300, 80], [60, -300, 80]].map(([cx, cy, r], i) => <circle key={`f${i}`} cx={cx} cy={cy} r={r - 3} fill="#2FA84F" />)}
    {[[-120, -390], [-20, -460], [80, -410], [130, -330], [-80, -320], [20, -350]].map(([x, y], i) => <path key={`h${i}`} d={`M${x - 26} ${y} q26 -24 52 0`} stroke="#59C96B" strokeWidth={9} fill="none" strokeLinecap="round" />)}
  </g>
);

export const ShotBreath: React.FC<{ t: number }> = ({ t }) => {
  const u = t - 3.2;
  const inhale = smooth(u / 1.3) - smooth((u - 2.6) / 0.6) * 0.6;
  const zoom = smooth((u - 0.55) / 0.5);
  const P: [number, number] = [580, 720], C = callout(P, [1340, 500], 335, zoom);
  const fly = smooth((u - 1.0) / 0.8), poof = u > 1.85 && u < 2.3 ? (u - 1.85) / 0.45 : -1, split = smooth((u - 1.9) / 0.4);
  return (
    <g>
      <defs><linearGradient id="skyB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A8E4EC" /><stop offset="1" stopColor="#E2FAF8" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#skyB)" />
      <defs><radialGradient id="sunB"><stop offset="0.3" stopColor="#FFF9D6" /><stop offset="0.45" stopColor="#FFE680" stopOpacity="0.9" /><stop offset="1" stopColor="#FFE680" stopOpacity="0" /></radialGradient></defs><circle cx={1830} cy={70} r={230} fill="url(#sunB)" />
      <path d="M-20 920 C 300 880 700 900 1000 930 S 1700 900 1940 910 V1100 H-20 Z" fill="#7CC95E" stroke={INK} strokeWidth={5} />
      {[...Array(14)].map((_, i) => <path key={i} d={`M${60 + i * 140} ${960 + (i % 3) * 30} l6 -18 l6 18`} stroke="#4E9A3A" strokeWidth={4} fill="none" />)}
      <Tree x={150} y={935} s={1.0} />
      <Hand x={60} y={70} size={66} anchor="start" o={pop(u, 0.05) > 0 ? 1 : 0}>TAKE A DEEP BREATH...</Hand>
      {/* O2 streaming into the person's mouth */}
      {loop(u, 0, 0.28, 1.5, (v, j) => {
        const x = lerp(1010 + (j % 3) * 60, 560, v), y = lerp(250 + (j % 4) * 40, 590, v) - Math.sin(v * Math.PI) * 60;
        return <g key={`o${j}`} transform={`translate(${x} ${y}) scale(${0.5 * (1 - v * 0.6)}) rotate(${j * 40 + v * 90})`} opacity={1 - smooth((v - 0.85) / 0.15)}><O2 r={40} face={false} id={`s${j}`} /></g>;
      })}
      <Hand x={930} y={200} size={44} o={pop(u, 0.3) > 0 ? 1 : 0}>oxygen (O₂)</Hand>
      <Arr a={[930, 230]} b={[860, 330]} k={smooth((u - 0.4) / 0.3)} />
      <g transform="translate(520 840)"><Person s={0.92} id="pB" face={1} breathe={inhale} t={t} pose="sides" mood={u < 2.0 ? { lid: "sleepy", open: inhale, look: [0.3, -0.2] } : { mouth: "talk", open: 0.6, look: [0.6, -0.3], look2: [0.4, -0.3] }} /></g>
      {/* callout: inside your mitochondria */}
      {zoom > 0 && <>
        {C.tan.map(([x, y], i) => <path key={i} d={`M${P[0]} ${P[1]} L${x} ${y}`} stroke={INK} strokeWidth={4} strokeDasharray="12 10" />)}
        <defs><radialGradient id="cB" cx="50%" cy="45%" r="60%"><stop offset="0" stopColor="#EAF7FF" /><stop offset="1" stopColor="#8FC8F5" /></radialGradient><clipPath id="clB"><circle cx={C.cx} cy={C.cy} r={C.r} /></clipPath></defs>
        <circle cx={C.cx} cy={C.cy} r={C.r} fill="url(#cB)" />
        <g clipPath="url(#clB)"><g transform={`translate(${C.cx} ${C.cy}) scale(${C.r / 335})`}>
          {u < 1.9 && <g transform={`translate(0 ${-10 + bob(t)})`}><O2 r={62} id="oB" mood={{ mouth: u > 1.0 ? "talk" : "smile", open: 0.9, look: [-0.7, 0], look2: [0.7, 0] }} /></g>}
          {u > 0.9 && u < 1.9 && [0, 1, 2, 3].map((i) => <g key={`e${i}`} transform={`translate(${lerp(-330, -150 - (i % 2) * 40, fly)} ${lerp(-180 + i * 110, -60 + i * 40, fly)})`}><Electron r={24} /></g>)}
          {u > 0.9 && u < 1.9 && [0, 1, 2, 3].map((i) => <g key={`h${i}`} transform={`translate(${lerp(330, 150 + (i % 2) * 40, fly)} ${lerp(-180 + i * 110, -60 + i * 40, fly)})`}><Hplus r={22} /></g>)}
          {u > 1.0 && u < 1.9 && <><Hand x={-210} y={-170} size={40} color="#B5541B">4 e⁻</Hand><Hand x={210} y={-170} size={40} color="#1E6FB8">4 H⁺</Hand></>}
          {poof > 0 && [...Array(10)].map((_, i) => { const a = (i / 10) * Math.PI * 2, r0 = 110 + poof * 140; return <path key={i} d={`M${Math.cos(a) * r0} ${Math.sin(a) * r0} l${Math.cos(a) * 36} ${Math.sin(a) * 36}`} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={1 - poof} />; })}
          {u >= 1.9 && [-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * lerp(20, 130, split)} ${40 + bob(t, sd)}) scale(${pop(u, 1.9, 0.35)})`}>
            <H2O r={54} rot={sd * 12} id={`wB${sd}`} mood={{ mouth: "talk", open: 0.4 + 0.4 * Math.abs(Math.sin(t * 8 + sd)), look: [-sd * 0.5, -0.2] }} /></g>)}
          {u > 2.3 && <Hand x={0} y={225} size={46} o={pop(u, 2.3) > 0 ? 1 : 0}>2 H₂O (water!)</Hand>}
        </g></g>
        <circle cx={C.cx} cy={C.cy} r={C.r} fill="none" stroke={INK} strokeWidth={5} />
        <circle cx={P[0]} cy={P[1]} r={12} fill="none" stroke={INK} strokeWidth={4} />
        <Hand x={1340} y={120} size={46} o={zoom > 0.9 ? 1 : 0}>...inside your mitochondria:</Hand>
      </>}
      <InfoBox x={1340} y={985} w={760} lines={["O₂ + 4e⁻ + 4H⁺ → 2H₂O", "Oxygen = the FINAL electron acceptor"]} s={pop(u, 2.4)} size={34} />
    </g>
  );
};

// ---------------- C: labelled mitochondrion + inner-membrane callout
export const INNER = (() => {
  const rx = 580, ry = 270, fw = 32, depth = 190;
  const edge = (x: number) => ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
  const side = (folds: number[], sgn: number) => {
    const out: string[] = [];
    const xs = sgn < 0 ? [-rx, rx] : [rx, -rx], dir = sgn < 0 ? 1 : -1;
    for (let x = xs[0]; dir * x <= dir * xs[1]; x += dir * 8) {
      const f = folds.find((c) => Math.abs(x - (c - dir * fw)) < 4);
      out.push(`L${x.toFixed(0)} ${(sgn * edge(x)).toFixed(0)}`);
      if (f !== undefined) {
        const y0 = sgn * edge(f), tip = y0 - sgn * depth;
        out.push(`L${f - dir * fw} ${tip + sgn * fw} Q${f - dir * fw} ${tip} ${f} ${tip} Q${f + dir * fw} ${tip} ${f + dir * fw} ${tip + sgn * fw} L${f + dir * fw} ${(sgn * edge(f + dir * fw)).toFixed(0)}`);
        x = f + dir * fw;
      }
    }
    return out.join(" ");
  };
  return `M${-rx} 0 ${side([-380, -190, 0, 190, 380], -1)} ${side([285, 95, -95, -285], 1)} Z`;
})();

const X = { I: -305, Q: -192, III: -85, c: 18, IV: 118, S: 268 };
const Membrane: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const heads = [];
  for (let x = -440; x <= 440; x += 22) heads.push(
    <g key={x}>
      <path d={`M${x - 4} -24 v26 M${x + 4} -24 v26 M${x - 4} 24 v-26 M${x + 4} 24 v-26`} stroke="#D29A2B" strokeWidth={2.5} />
      <circle cx={x} cy={-34} r={10} fill="#FFC94D" stroke={INK} strokeWidth={2.5} /><circle cx={x} cy={34} r={10} fill="#FFC94D" stroke={INK} strokeWidth={2.5} />
    </g>);
  // electron: NADH -> I -> Q -> III -> c -> IV -> O2
  const pts: [number, number][] = [[X.I + 10, 200], [X.I, 0], [X.Q, 0], [X.III, 0], [X.III, -55], [X.c, -82], [X.IV, -55], [X.IV, 60], [X.IV - 15, 205]];
  const k = smooth(clamp01((u - 0.9) / 1.9)) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(k)), f = k - i;
  const e = [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
  const near = (x: number) => Math.abs(e[0] - x) < 45 && u > 0.9 && u < 2.8;
  const cx: [number, number, string, string, string][] = [[X.I, 0.1, "#F7A6C4", "#C2507F", "I"], [X.III, 0.2, "#C9A7F5", "#7E52C4", "III"], [X.IV, 0.3, "#FFC27A", "#D9822B", "IV"]];
  const ang = u * 260;
  const water = u > 2.75;
  return (
    <g>
      <rect x={-450} y={-450} width={900} height={450} fill="#FFD9B0" />
      <rect x={-450} y={0} width={900} height={450} fill="#BFEFD6" />
      {/* H+ crowd in the intermembrane space (grows as the pumps run) */}
      {[...Array(16)].map((_, j) => j < 7 + Math.floor(clamp01((u - 1.2) / 1.8) * 9) && (
        <g key={j} transform={`translate(${-300 + ((j * 137) % 600)} ${-140 - ((j * 71) % 150) + Math.sin(t * 2 + j) * 5})`}><Hplus r={16} /></g>))}
      {heads}
      {cx.map(([x, d, b, l, n]) => (
        <g key={n} transform={`translate(${x} 0) scale(${0.68 * pop(u, 0.5 + d, 0.3) * (near(x) ? 1.06 : 1)})`}>
          <Complex w={150} h={290} body={b} line={l} id={`cx${n}`} label={n} mood={near(x) ? { mouth: "talk", open: 0.7, look: [0, 0.3] } : { mouth: "smile", look: [(e[0] - x) / 300, 0], blink: blink(t, x) }} />
        </g>
      ))}
      <Pop u={u} t0={0.75} x={X.Q} y={0}><circle r={26} fill="#FFE66D" stroke={INK} strokeWidth={3.5} /><Hand x={0} y={2} size={34}>Q</Hand></Pop>
      <Pop u={u} t0={0.8} x={X.c} y={-82}><circle r={24} fill="#FF7B7B" stroke={INK} strokeWidth={3.5} /><Hand x={0} y={2} size={32}>c</Hand></Pop>
      {/* ATP synthase */}
      <Pop u={u} t0={0.9} x={X.S} y={0}>
        <rect x={52} y={-62} width={18} height={210} rx={8} fill="#5DB4CF" stroke={INK} strokeWidth={3.5} />
        <rect x={-9} y={40} width={18} height={80} fill="#CFEFF7" stroke={INK} strokeWidth={3.5} />
        <rect x={-55} y={-48} width={110} height={96} rx={20} fill="#8FD3E8" stroke={INK} strokeWidth={4} />
        {[...Array(5)].map((_, j) => { const a = ((ang + j * 72) * Math.PI) / 180; return <rect key={j} x={Math.sin(a) * 40 - 7} y={-42} width={14} height={84} rx={6} fill="#4AA7C4" opacity={0.3 + 0.7 * clamp01(Math.cos(a))} />; })}
        <g transform="translate(0 165)">
          <ellipse rx={78} ry={60} fill="#8FD3E8" stroke={INK} strokeWidth={4} />
          <g transform="translate(0 -12)"><Eyes r={18} id="syn" skin="#8FD3E8" look={[0.4, 0.3]} /></g>
          <g transform="translate(0 22)"><Mouth w={18} kind="talk" open={0.4 + 0.3 * Math.abs(Math.sin(t * 9))} /></g>
        </g>
      </Pop>
      {/* pumps: I, III, IV push H+ up into the IMS */}
      {[X.I, X.III, X.IV].flatMap((x, m) => loop(u, 1.2 + m * 0.25, 0.9, 1.0, (v, j) => <g key={`p${m}${j}`} transform={`translate(${x + 62} ${lerp(190, -170, smooth(v))})`} opacity={1 - smooth((v - 0.85) / 0.15)}><Hplus r={16} /></g>))}
      {/* H+ back down through ATP synthase, ATP out */}
      {loop(u, 1.0, 0.45, 1.0, (v, j) => <g key={`s${j}`} transform={`translate(${X.S - 20 + Math.sin(v * 9) * 6} ${lerp(-170, 120, smooth(v))})`} opacity={1 - smooth((v - 0.8) / 0.2)}><Hplus r={16} /></g>)}
      {loop(u, 1.5, 0.7, 1.2, (v, j) => <g key={`a${j}`} transform={`translate(${X.S - 15 - v * 40} ${248 + v * 55}) scale(${pop(v * 1.2, 0, 0.25)})`} opacity={1 - smooth((v - 0.75) / 0.25)}><AtpCoin r={26} /></g>)}
      {/* NADH drop-off, O2 -> water */}
      <Pop u={u} t0={0.6} x={X.I + 30} y={222}><rect x={-62} y={-28} width={124} height={56} rx={14} fill="#F7A6C4" stroke={INK} strokeWidth={3.5} /><Hand x={0} y={2} size={36}>NADH</Hand></Pop>
      {u > 1.2 && <Hand x={X.I + 30} y={278} size={28} o={pop(u, 1.2) > 0 ? 1 : 0}>→ NAD⁺</Hand>}
      {!water && <Pop u={u} t0={0.9} x={X.IV - 15} y={235}><g transform="scale(0.36)"><O2 r={60} id="oC" mood={{ mouth: "talk", open: 0.6, look: [-0.3, -0.6], look2: [0, -0.6] }} /></g></Pop>}
      {water && <g transform={`translate(${X.IV - 15} ${245}) scale(${0.42 * pop(u, 2.75, 0.3)})`}><H2O r={60} id="wC" mood={{ mouth: "talk", open: 0.7, look: [0.3, -0.3] }} /></g>}
      {u > 0.9 && u < 2.8 && <g transform={`translate(${e[0]} ${e[1]})`}><Electron r={24} /></g>}
      <Hand x={0} y={-345} size={36} color="#9A4F14">intermembrane space (high H⁺)</Hand>
      <Hand x={-30} y={355} size={36} color="#1F7A4F">matrix (low H⁺)</Hand>
    </g>
  );
};

const ShotZoom: React.FC<{ t: number }> = ({ t }) => {
  const u = t - 6.6;
  const mx = 360, my = 600, ms = 0.44;
  const P: [number, number] = [mx + 0, my - 270 * ms + 3];
  const grow = smooth((u - 0.25) / 0.5);
  const C = callout(P, [1255, 545], 420, grow);
  const lab = (t0: number) => smooth((u - t0) / 0.3);
  return (
    <g>
      <Grad id="gC" c0="#B5E2FA" c1="#2F7FCB" />
      <rect width={W} height={H} fill="url(#gC)" />
      <Hand x={mx} y={250} size={62}>Mitochondrion</Hand>
      <g transform={`translate(${mx} ${my}) scale(${ms})`}>
        <ellipse rx={640} ry={330} fill="#FFD9B0" stroke={INK} strokeWidth={9} />
        <path d={INNER} fill="#BFEFD6" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>
      <Hand x={mx} y={my + 4} size={34} o={lab(0.3)}>matrix</Hand>
      <Hand x={150} y={350} size={36} o={lab(0.4)}>outer membrane</Hand><Arr a={[160, 372]} b={[150, 470]} k={lab(0.45)} bend={-0.2} />
      <Hand x={180} y={850} size={36} o={lab(0.55)}>cristae</Hand><Arr a={[200, 825]} b={[275, 735]} k={lab(0.6)} />
      <Hand x={500} y={870} size={36} o={lab(0.7)}>intermembrane space</Hand><Arr a={[540, 845]} b={[560, 738]} k={lab(0.75)} bend={0.15} />
      {grow > 0 && <>
        {C.tan.map(([x, y], i) => <path key={i} d={`M${P[0]} ${P[1]} L${x} ${y}`} stroke={INK} strokeWidth={4} />)}
        <defs><clipPath id="lensC"><circle cx={C.cx} cy={C.cy} r={C.r} /></clipPath></defs>
        <g clipPath="url(#lensC)"><g transform={`translate(${C.cx} ${C.cy}) scale(${C.r / 420})`}><Membrane t={t} u={u} /></g></g>
        <circle cx={C.cx} cy={C.cy} r={C.r} fill="none" stroke={INK} strokeWidth={5} />
        <circle cx={P[0]} cy={P[1]} r={12} fill="none" stroke={INK} strokeWidth={4} />
      </>}
      <Hand x={1255} y={80} size={56} o={lab(0.6)}>Inner Membrane</Hand>
      <Hand x={1800} y={230} size={38} o={lab(1.6)}>H⁺ piles up!</Hand><Arr a={[1770, 255]} b={[1620, 340]} k={lab(1.65)} />
      <Hand x={1800} y={600} size={38} o={lab(1.9)}>ATP synthase</Hand><Arr a={[1780, 625]} b={[1640, 690]} k={lab(1.95)} bend={-0.2} />
      <Hand x={1770} y={880} size={38} o={lab(2.9)}>O₂ → H₂O</Hand><Arr a={[1690, 880]} b={[1410, 805]} k={lab(2.95)} bend={0.2} />
      <InfoBox x={380} y={985} w={700} lines={["ETC pumps H⁺ into the intermembrane space;", "H⁺ flow back through ATP synthase → ATP"]} s={pop(u, 2.2)} size={30} />
      <g transform={`translate(1830 ${1065 + bob(t)})`}><Mito s={0.5} squash={0.025 * Math.sin(t * 6)} id="tC" armL={0.8} armR={0} mood={u > 2.0 ? { mouth: "shout", look: [-0.6, -0.6], look2: [-0.4, -0.6] } : { mouth: "smile", look: [-0.7, -0.5] }} /></g>
    </g>
  );
};

export const EtcTeaser: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <FontFaces />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} strokeLinejoin="round">
        {t < 3.2 ? <ShotTitle t={t} /> : t < 6.6 ? <ShotBreath t={t} /> : <ShotZoom t={t} />}
        <defs><radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#001030" stopOpacity="0.22" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};
