// 28.6 s opening, "the dam", on the user's ElevenLabs voiceover, untouched (public/etc_chemiosmosis/vo_dam.wav, natural
// pauses and speed). Phrase starts measured from its pauses (silencedetect):
//  0.00  bus      "When I was in fifth grade, my class took a field trip to a dam."
//  3.55  excited  "I was so excited."   5.52 head "In my head, I pictured a giant wall of water crashing down nonstop,"
//  9.87  "like the world's biggest waterfall."
// 12.02  lake     "It was…"  13.33 "not that."  14.52 "Mostly it was a very calm lake, sitting behind a very large wall of concrete."
// 19.44  guide    "So I asked our tour guide,"  20.91 "Where's all the power?"
// 22.34  "And she said something I didn't appreciate until years later:"
// 25.96  section  "The power is in the water that's waiting."  (voice ends 28.0)
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { FPS, FontFaces, H, W, clamp01, lerp, pop, smooth } from "./doodle";
import { Drop, INK, Person } from "./faces";
import { Arr, Grad, Hand, Tree, blink, bob } from "./Teaser";

export const DAM_FRAMES = Math.round(28.6 * FPS);
export const T28 = { excited: 3.55, head: 5.52, waterfall: 9.87, itwas: 12.02, notthat: 13.33, mostly: 14.52, wall: 17.12, asked: 19.44, power: 20.91, she: 22.34, quote: 25.96, end: 28.0 };
export type DamT = typeof T28;
const flap = (t: number, a: number, b: number) => (t > a && t < b ? 0.25 + 0.55 * Math.abs(Math.sin(t * 13)) : 0);
const KID = { skin: "#BFEDEF", hat: "cap" as const, hatColor: "#E8504F" };
const GUIDE = { skin: "#F3D2B8", hat: "ranger" as const, hatColor: "#7C9A4A" };

/** comic speech bubble: rounded box, black outline, tail towards (tx, ty) (relative) */
const Say: React.FC<{ x: number; y: number; w: number; h: number; tx: number; ty: number; s: number; children: React.ReactNode }> = ({ x, y, w, h, tx, ty, s, children }) =>
  s <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M${-24} ${h / 2 - 4} L${tx} ${ty} L${24} ${h / 2 - 4} Z`} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.45} fill="#fff" stroke={INK} strokeWidth={5} />
      <path d={`M-20 ${h / 2 - 3} H20`} stroke="#fff" strokeWidth={10} />
      {children}
    </g>
  );

/** bumpy thought cloud (union outline) with trailing puffs towards (px, py) */
const Cloud: React.FC<{ cx: number; cy: number; rx: number; ry: number; k: number; px: number; py: number; children: React.ReactNode }> = ({ cx, cy, rx, ry, k, px, py, children }) => {
  if (k <= 0.01) return null;
  const bumps = [...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 70 + (i % 3) * 14] as const; });
  const puffs = [0.35, 0.62, 0.82].map((u, i) => [lerp(px, cx - rx * 0.55, u), lerp(py, cy + ry * 0.8, u), 14 + i * 10] as const);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`}>
      {puffs.map(([x, y, r], i) => <circle key={`p${i}`} cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={5} />)}
      {bumps.map(([x, y, r], i) => <circle key={`o${i}`} cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={10} />)}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" />
      {bumps.map(([x, y, r], i) => <circle key={`f${i}`} cx={x} cy={y} r={r - 1} fill="#fff" />)}
      {children}
    </g>
  );
};

// ---------------- 1. bus to the dam (0 - 3.26)
export const ShotBus: React.FC<{ t: number; T?: DamT }> = ({ t, T = T28 }) => {
  const scroll = t * 520;
  return (
    <g>
      <defs><linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FD8F2" /><stop offset="1" stopColor="#DDF6FA" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#skyA)" />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 760 - scroll * 0.15) % 2300 + 2300) % 2300 - 200} cy={160 + i * 50} rx={120} ry={40} fill="#fff" opacity={0.9} />)}
      <path d={`M-100 640 ${[...Array(12)].map((_, i) => `Q${i * 200 + 100 - (scroll * 0.3) % 400} ${540 + (i % 2) * 40} ${i * 200 + 200 - (scroll * 0.3) % 400} 640`).join(" ")} V1100 H-100 Z`} fill="#8CD06A" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3, 4].map((i) => { const x = ((i * 520 - scroll * 0.6) % 2600 + 2600) % 2600 - 300; return <Tree key={i} x={x} y={700} s={0.55} />; })}
      {/* road */}
      <rect x={-10} y={760} width={1940} height={190} fill="#7D7F86" stroke={INK} strokeWidth={5} />
      {[...Array(14)].map((_, i) => <rect key={i} x={((i * 180 - scroll) % 2520 + 2520) % 2520 - 300} y={848} width={100} height={14} rx={7} fill="#F4F1E6" />)}
      <rect x={-10} y={950} width={1940} height={140} fill="#8CD06A" />
      {/* sign "DAM ->" slides past */}
      <g transform={`translate(${lerp(2200, -300, clamp01((t - 0.6) / 2.8))} 0)`}>
        <rect x={-10} y={560} width={20} height={200} fill="#8A5A44" stroke={INK} strokeWidth={4} />
        <path d="M-120 520 H90 L140 570 L90 620 H-120 Z" fill="#2F9E5B" stroke={INK} strokeWidth={5} />
        <Hand x={0} y={572} size={56} color="#fff">DAM →</Hand>
      </g>
      {/* the school bus */}
      <g transform={`translate(760 ${560 + Math.abs(Math.sin(t * 9)) * -6})`}>
        <path d="M-330 40 H300 Q360 40 370 110 L380 250 H-340 Z" fill="#FFC93C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-340} y={182} width={720} height={24} fill="#1E1E1E" />
        {[0, 1, 2, 3, 4].map((i) => {
          const x = -300 + i * 120;
          return <g key={i}>
            <rect x={x} y={70} width={96} height={88} rx={10} fill="#BFE9FA" stroke={INK} strokeWidth={5} />
            {i === 4 ? <g clipPath="url(#busWin)"><g transform={`translate(${x + 46} 214) scale(0.27)`}><Person id="kidBus" {...KID} face={1} t={t} pose="sides" mood={{ mouth: "smile", look: [0.6, -0.1], blink: blink(t, 0.4) }} /></g></g>
              : <g><circle cx={x + 48} cy={128} r={30} fill={["#F3D2B8", "#D9CCF2", "#CDE9C8", "#FFD6A8"][i]} stroke={INK} strokeWidth={4} />
                <circle cx={x + 40} cy={120} r={9} fill="#fff" stroke={INK} strokeWidth={2.5} /><circle cx={x + 56} cy={120} r={9} fill="#fff" stroke={INK} strokeWidth={2.5} />
                <circle cx={x + 42} cy={121} r={3.5} fill={INK} /><circle cx={x + 58} cy={121} r={3.5} fill={INK} /></g>}
          </g>;
        })}
        <defs><clipPath id="busWin"><rect x={180} y={72} width={92} height={84} rx={9} /></clipPath></defs>
        <path d="M300 70 H340 Q356 72 360 110 L364 160 H300 Z" fill="#BFE9FA" stroke={INK} strokeWidth={5} />
        <rect x={-130} y={212} width={300} height={34} rx={6} fill="#FFC93C" />
        <Hand x={20} y={230} size={36}>FIELD TRIP!</Hand>
        {[-220, 230].map((wx) => (
          <g key={wx} transform={`translate(${wx} 262) rotate(${t * 520})`}>
            <circle r={52} fill="#222" stroke={INK} strokeWidth={5} /><circle r={22} fill="#BBB" stroke={INK} strokeWidth={4} />
            <path d="M0 -22 V22 M-22 0 H22" stroke="#777" strokeWidth={4} />
          </g>
        ))}
        {[0, 1, 2].map((i) => { const v = (t * 2.2 + i / 3) % 1; return <circle key={i} cx={-350 - v * 90} cy={230 - v * 40} r={12 + v * 22} fill="#DDD" opacity={0.7 * (1 - v)} />; })}
      </g>
      <Hand x={60} y={80} size={64} anchor="start">5th grade field trip...</Hand>
    </g>
  );
};

// ---------------- 2. so excited + the imagined waterfall (3.26 - 10.69)
const Waterfall: React.FC<{ t: number; cx: number; cy: number }> = ({ t, cx, cy }) => (
  <g>
    <defs><clipPath id="wfc"><ellipse cx={cx} cy={cy} rx={430} ry={260} /></clipPath></defs>
    <g clipPath="url(#wfc)">
      <rect x={cx - 450} y={cy - 280} width={900} height={560} fill="#BDE8FF" />
      <path d={`M${cx - 450} ${cy - 140} L${cx - 170} ${cy - 160} L${cx - 150} ${cy + 300} L${cx - 450} ${cy + 300} Z`} fill="#A07050" stroke={INK} strokeWidth={5} />
      <path d={`M${cx + 450} ${cy - 150} L${cx + 170} ${cy - 160} L${cx + 150} ${cy + 300} L${cx + 450} ${cy + 300} Z`} fill="#A07050" stroke={INK} strokeWidth={5} />
      <rect x={cx - 170} y={cy - 170} width={340} height={460} fill="#4FA8F0" />
      {[...Array(9)].map((_, i) => { const y = ((t * 900 + i * 90) % 540) - 120; return <path key={i} d={`M${cx - 150 + (i % 4) * 90} ${cy + y - 180} v80`} stroke="#E8F7FF" strokeWidth={10} strokeLinecap="round" opacity={0.85} />; })}
      {[...Array(8)].map((_, i) => <circle key={i} cx={cx - 190 + i * 55} cy={cy + 205 + Math.sin(t * 14 + i) * 10} r={36 + (i % 3) * 10} fill="#fff" stroke={INK} strokeWidth={3} />)}
      <path d={`M${cx + 150} ${cy + 60} A200 200 0 0 1 ${cx + 420} ${cy + 60}`} stroke="#FF8FB1" strokeWidth={12} fill="none" opacity={0.7} />
      <path d={`M${cx + 165} ${cy + 60} A185 185 0 0 1 ${cx + 405} ${cy + 60}`} stroke="#FFE14D" strokeWidth={12} fill="none" opacity={0.7} />
      <path d={`M${cx + 180} ${cy + 60} A170 170 0 0 1 ${cx + 390} ${cy + 60}`} stroke="#7FD0FF" strokeWidth={12} fill="none" opacity={0.7} />
    </g>
    <text x={cx - 230} y={cy - 40} fontFamily="Bubble" fontSize={70} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke" transform={`rotate(-12 ${cx - 230} ${cy - 40})`}>WHOOSH!!</text>
  </g>
);

export const ShotDream: React.FC<{ t: number; T?: DamT }> = ({ t, T = T28 }) => {
  const cloud = smooth((t - T.head + 0.1) / 0.45);
  const jump = t < T.head ? Math.abs(Math.sin((t - T.excited) * 7)) * 50 : Math.abs(Math.sin(t * 3)) * 8;
  return (
    <g>
      <Grad id="gD" c0="#C9F0FF" c1="#3B9BE0" />
      <rect width={W} height={H} fill="url(#gD)" />
      {[...Array(10)].map((_, i) => <circle key={i} cx={(i * 397) % 1920} cy={(i * 251) % 1080} r={18 + (i % 3) * 10} fill="#fff" opacity={0.18} />)}
      <g transform={`translate(${cloud > 0 ? 330 : 960} ${1010 - jump})`}>
        <Person id="kidD" {...KID} s={cloud > 0 ? 1.05 : 1.25} face={1} t={t} pose={t < T.head ? "wave" : "chin"}
          mood={t < T.head ? { mouth: "shout", look: [0.2, -0.4] } : { mouth: "smile", look: [0.7, -0.8], look2: [0.8, -0.8], blink: blink(t, 0.7) }} />
      </g>
      {t < T.head && [0, 1, 2].map((i) => <text key={i} x={1180 + i * 70} y={420 - i * 30} fontFamily="Bubble" fontSize={110} fill="#FFE14D" stroke={INK} strokeWidth={5} paintOrder="stroke" opacity={pop(t, T.excited + 0.1 + i * 0.12) > 0 ? 1 : 0}>!</text>)}
      <Cloud cx={1180} cy={430} rx={560} ry={330} k={cloud} px={560} py={690}>
        <Waterfall t={t} cx={1180} cy={430} />
      </Cloud>
      {t > T.waterfall && <g transform={`translate(1180 ${860}) scale(${pop(t, T.waterfall)}) rotate(-2)`}>
        <path d="M-430 -48 H430 L400 0 L430 48 H-430 L-400 0 Z" fill="#E8504F" stroke={INK} strokeWidth={5} />
        <Hand x={0} y={4} size={58} color="#fff">WORLD'S BIGGEST WATERFALL</Hand>
      </g>}
    </g>
  );
};

// ---------------- 3. reality: a calm lake behind a concrete wall (10.69 - 17.10)
const DamWall: React.FC = () => (
  <g>
    <path d="M1180 330 H1330 L1560 930 H1180 Z" fill="#C9CCD1" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[430, 530, 630, 730, 830].map((y) => <path key={y} d={`M1180 ${y} H${1330 + (y - 330) * 0.383}`} stroke="#9EA3AA" strokeWidth={4} />)}
    {[1220, 1270].map((x) => <path key={x} d={`M${x} 330 V930`} stroke="#9EA3AA" strokeWidth={3} />)}
    <rect x={1170} y={300} width={180} height={34} fill="#B3B7BE" stroke={INK} strokeWidth={5} />
    {[1180, 1220, 1260, 1300, 1340].map((x) => <path key={x} d={`M${x} 300 V262`} stroke={INK} strokeWidth={5} />)}
    <path d="M1172 262 H1348" stroke={INK} strokeWidth={6} />
  </g>
);
export const ShotLake: React.FC<{ t: number; T?: DamT }> = ({ t, T = T28 }) => {
  const u = t - T.itwas;
  return (
    <g>
      <defs><linearGradient id="skyL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9DDF2" /><stop offset="1" stopColor="#E6F7FA" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#skyL)" />
      <path d="M-20 420 L220 230 L400 380 L560 260 L780 420 Z" fill="#B7C7D9" stroke={INK} strokeWidth={4} />
      <path d="M520 420 L760 280 L980 420 Z" fill="#A8BACF" stroke={INK} strokeWidth={4} />
      {/* the calm lake, level with the top of the dam */}
      <rect x={-20} y={420} width={1205} height={540} fill="#69BDEB" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${120 + i * 210 + Math.sin(t * 0.8 + i) * 12} ${490 + (i % 3) * 110} q20 -8 40 0 t40 0`} stroke="#E3F6FF" strokeWidth={5} fill="none" />)}
      <DamWall />
      {/* downstream: low ground and a trickle */}
      <path d="M1560 930 L1930 930 V1090 H1180 V930 Z" fill="#8CD06A" stroke={INK} strokeWidth={5} />
      <path d="M1560 925 Q1700 915 1930 925" stroke="#69BDEB" strokeWidth={14} fill="none" />
      <rect x={-20} y={930} width={1210} height={160} fill="#8CD06A" stroke={INK} strokeWidth={5} />
      {/* a duck drifts by */}
      <g transform={`translate(${lerp(200, 640, clamp01(u / 6))} ${560 + Math.sin(t * 2) * 4})`}>
        <ellipse cx={0} cy={0} rx={46} ry={26} fill="#FFE14D" stroke={INK} strokeWidth={4} />
        <circle cx={38} cy={-28} r={20} fill="#FFE14D" stroke={INK} strokeWidth={4} />
        <path d="M54 -28 L74 -22 L54 -16 Z" fill="#F7A238" stroke={INK} strokeWidth={3} />
        <circle cx={42} cy={-33} r={4} fill={INK} />
      </g>
      {u > 2.2 && u < 4.4 && <Hand x={720} y={500} size={40} o={pop(u, 2.2) > 0 ? 1 : 0}>quack.</Hand>}
      <g transform="translate(320 1050)"><Person id="kidL" {...KID} s={0.62} face={1} t={t}
        mood={u < T.notthat - T.itwas ? { look: [0.6, -0.3], look2: [0.7, -0.3] } : { lid: "flat", look: [0.1, 0.3], look2: [0.2, 0.3] }} /></g>
      {u > T.notthat - T.itwas && u < 2.6 && <Hand x={430} y={660} size={80} o={1}>...</Hand>}
      <Hand x={400} y={345} size={56} o={smooth((t - T.mostly - 0.2) / 0.3)}>a very calm lake</Hand>
      <Arr a={[400, 380]} b={[470, 470]} k={smooth((t - T.mostly - 0.3) / 0.35)} />
      <Hand x={1540} y={200} size={56} o={smooth((t - T.wall) / 0.3)}>a very large wall of concrete</Hand>
      <Arr a={[1530, 240]} b={[1400, 380]} k={smooth((t - T.wall - 0.1) / 0.35)} bend={0.15} />
    </g>
  );
};

// ---------------- 4. asking the guide (17.10 - 22.65)
export const ShotGuide: React.FC<{ t: number; T?: DamT }> = ({ t, T = T28 }) => {
  const knowing = t > T.she;
  return (
    <g>
      <defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9DDF2" /><stop offset="1" stopColor="#E6F7FA" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#skyG)" />
      <path d="M-20 560 L260 380 L520 520 L760 400 L1060 560 Z" fill="#B7C7D9" stroke={INK} strokeWidth={4} />
      <rect x={-20} y={560} width={1960} height={260} fill="#69BDEB" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${200 + i * 430} ${640 + (i % 2) * 70} q20 -8 40 0 t40 0`} stroke="#E3F6FF" strokeWidth={5} fill="none" />)}
      {/* walkway on top of the dam + railing */}
      <rect x={-20} y={800} width={1960} height={300} fill="#C9CCD1" stroke={INK} strokeWidth={5} />
      <path d="M-20 700 H1940" stroke={INK} strokeWidth={9} />
      {[...Array(13)].map((_, i) => <path key={i} d={`M${60 + i * 155} 700 V810`} stroke={INK} strokeWidth={7} />)}
      <g transform={`translate(620 ${1040 + (t > T.power && t < T.she ? -Math.abs(Math.sin(t * 8)) * 10 : 0)})`}>
        <Person id="kidG" {...KID} s={0.7} face={1} t={t} pose={t > T.power && t < T.she ? "shrug" : "sides"}
          mood={t > T.power && t < T.she ? { mouth: "talk", open: flap(t, T.power, T.she - 0.2), look: [0.5, -0.6] }
            : knowing ? { mouth: undefined, look: [0.5, -0.7], look2: [0.6, -0.7], lid: t > T.she + 1.2 ? "flat" : "none" } : { look: [0.6, -0.5], blink: blink(t, 0.2) }} /></g>
      <g transform="translate(1250 1040)">
        <Person id="guide" {...GUIDE} s={0.95} face={-1} t={t} pose={knowing ? "point" : "hold"}
          mood={knowing ? { mouth: "smile", lid: "sleepy", look: [-0.5, 0.2] } : { mouth: "smile", look: [-0.6, 0.3], blink: blink(t, 1.1) }} />
        {!knowing && <g transform="translate(-60 -150) rotate(-8)">
          <rect x={-50} y={-70} width={100} height={140} rx={6} fill="#C98F4E" stroke={INK} strokeWidth={4} />
          <rect x={-38} y={-52} width={76} height={110} fill="#fff" />
          <path d="M-28 -30 H28 M-28 -8 H28 M-28 14 H18" stroke="#999" strokeWidth={4} />
        </g>}
        <rect x={-30} y={-215} width={70} height={40} rx={6} fill="#fff" stroke={INK} strokeWidth={3} />
        <Hand x={5} y={-194} size={24}>GUIDE</Hand>
      </g>
      {knowing && [0, 1, 2].map((i) => {
        const a = t * 3 + i * 2.1, x = 1250 + Math.cos(a) * 190, y = 590 + Math.sin(a) * 70;
        return <path key={i} d={`M${x} ${y - 22} L${x + 6} ${y - 6} L${x + 22} ${y} L${x + 6} ${y + 6} L${x} ${y + 22} L${x - 6} ${y + 6} L${x - 22} ${y} L${x - 6} ${y - 6} Z`} fill="#FFE14D" stroke={INK} strokeWidth={3} />;
      })}
      <Say x={760} y={300} w={640} h={150} tx={-80} ty={260} s={t > T.power - 0.05 && t < T.she + 0.3 ? pop(t, T.power - 0.05) : 0}>
        <Hand x={0} y={4} size={62}>Where's all the power?!</Hand>
      </Say>
      {knowing && <Hand x={500} y={150} size={44} o={smooth((t - T.she - 0.3) / 0.4)}>(I didn't get it... until years later)</Hand>}
    </g>
  );
};

// ---------------- 5. the water that's waiting (22.65 - 25)
export const ShotWaiting: React.FC<{ t: number; T?: DamT }> = ({ t, T = T28 }) => {
  const u = t - T.quote;
  const write = clamp01(u / 1.7);
  const drops: [number, number][] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) drops.push([150 + c * 150 + (r % 2) * 70, 520 + r * 150]);
  return (
    <g>
      <Grad id="gW" c0="#D6F3FF" c1="#5FB0E8" />
      <rect width={W} height={H} fill="url(#gW)" />
      <defs><clipPath id="qw"><rect x={0} y={0} width={1920 * write} height={260} /></clipPath></defs>
      <g clipPath="url(#qw)">
        <Hand x={960} y={110} size={84}>"The power is in the water</Hand>
        <Hand x={960} y={200} size={84}>that's WAITING."</Hand>
      </g>
      {/* deep water piled behind the wall */}
      <rect x={-20} y={420} width={1170} height={560} fill="#69BDEB" stroke={INK} strokeWidth={5} />
      <path d="M1150 420 H1300 L1480 980 H1150 Z" fill="#C9CCD1" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* low side + a closed tunnel with a turbine, waiting */}
      <rect x={1480} y={880} width={460} height={100} fill="#69BDEB" stroke={INK} strokeWidth={5} />
      <rect x={1150} y={840} width={260} height={70} fill="#7D7F86" stroke={INK} strokeWidth={4} />
      <g transform={`translate(1280 875) rotate(${u * 10})`}>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M0 0 L26 -8 L26 8 Z" transform={`rotate(${i * 60})`} fill="#FFC93C" stroke={INK} strokeWidth={2.5} />)}<circle r={8} fill="#555" /></g>
      <rect x={-20} y={980} width={1960} height={120} fill="#8CD06A" stroke={INK} strokeWidth={5} />
      {drops.map(([x, y], i) => (
        <g key={i} transform={`translate(${x + Math.sin(t * 6 + i) * 4} ${y + Math.abs(Math.sin(t * 5 + i * 1.7)) * -8}) scale(${0.36 * pop(u, i * 0.04, 0.3)})`}>
          <Drop id={`wd${i}`} t={t + i} mood={i % 3 === 0 ? { lid: "flat", mouth: "flat", look: [0.8, 0], look2: [0.9, 0] } : i % 3 === 1 ? { lid: "angry", mouth: "frown", look: [0.8, 0.1] } : { mouth: "flat", look: [0.9, -0.2] }} />
        </g>
      ))}
      <Hand x={600} y={360} size={44} o={smooth((u - 0.8) / 0.3)}>waiting... and waiting...</Hand>
      <g transform="translate(1740 1060)">
        <Person id="guideW" {...GUIDE} s={0.5} face={-1} t={t} pose="point" mood={{ mouth: "talk", open: flap(t, T.quote, T.end), look: [-0.6, -0.3] }} />
      </g>
    </g>
  );
};

export const Dam25: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <FontFaces />
      <Audio src={staticFile("etc_chemiosmosis/vo_dam.wav")} />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} strokeLinejoin="round">
        {t < T28.excited ? <ShotBus t={t} /> : t < T28.itwas ? <ShotDream t={t} /> : t < T28.asked ? <ShotLake t={t} /> : t < T28.quote ? <ShotGuide t={t} /> : <ShotWaiting t={t} />}
        <defs><radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#001030" stopOpacity="0.22" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};
