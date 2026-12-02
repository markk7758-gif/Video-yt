// "Electron Transport Chain & Chemiosmosis", full 5:40 cut on the user's ElevenLabs voiceover
// (public/etc_chemiosmosis/vo_full.mp3, untouched). The clip covers the script from the dam story to "Thanks to all
// that pumping"; every beat below is keyed to phrase starts force-aligned from that audio (full_cues.json), and the
// on-screen hosts' mouths follow its loudness (full_talk.json).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { FPS, FontFaces, H, W, along, clamp01, lerp, pop, smooth } from "./doodle";
import { Complex, Drop, Electron, Eyes, H2O, INK, Mito, Mouth, O2 } from "./faces";
import { Arr, AtpCoin, Grad, Hand, Hplus, INNER, InfoBox, ShotBreath, ShotTitle, blink, bob, callout, loop } from "./Teaser";
import { DamT, ShotBus, ShotDream, ShotGuide, ShotLake, ShotWaiting } from "./Dam25";
import cues from "./full_cues.json";
import talk from "./full_talk.json";

const C = cues as Record<string, number>;
export const FULL_FRAMES = 340 * FPS;
const TALK = talk as number[];
const talkAt = (t: number) => TALK[Math.min(TALK.length - 1, Math.max(0, Math.round(t * FPS)))] ?? 0;
const mitoMood = (t: number, extra: object = {}) => ({ mouth: "talk" as const, open: talkAt(t), look: [0.3, -0.2] as [number, number], blink: blink(t), ...extra });
const appear = (t: number, t0: number) => smooth((t - t0) / 0.3);

// the dam shots, re-timed to this voiceover
const TD: DamT = { excited: C.excited, head: C.head, waterfall: C.waterfall, itwas: C.itwas, notthat: C.notthat, mostly: C.mostly, wall: C.wall, asked: C.asked, power: C.power, she: C.she, quote: C.quote, end: C.piled - 0.2 };
const DamOpen: React.FC<{ t: number }> = ({ t }) =>
  t < TD.excited ? <ShotBus t={t} T={TD} /> : t < TD.itwas ? <ShotDream t={t} T={TD} /> : t < TD.asked ? <ShotLake t={t} T={TD} /> : t < TD.quote ? <ShotGuide t={t} T={TD} /> : <ShotWaiting t={t} T={TD} />;

// ---------------------------------------------------------------- small props
const BG: React.FC<{ id: string; c0?: string; c1?: string }> = ({ id, c0 = "#C9EEFF", c1 = "#3D8FD9" }) => <><Grad id={id} c0={c0} c1={c1} /><rect width={W} height={H} fill={`url(#${id})`} /></>;
const Cream: React.FC<{ id: string }> = ({ id }) => <BG id={id} c0="#FFFDF4" c1="#FFE3A8" />;
/** box truck carrying electrons (the delivery-truck gag) */
const Truck: React.FC<{ label: string; color: string; load: number; t: number; drive?: number; flip?: boolean }> = ({ label, color, load, t, drive = 0, flip }) => (
  <g transform={flip ? "scale(-1 1)" : undefined}>
    {[...Array(load)].map((_, i) => <g key={i} transform={`translate(${-150 + i * 62} ${-112 + Math.sin(t * 6 + i) * 5})`}><Electron r={26} /></g>)}
    <rect x={-190} y={-90} width={270} height={150} rx={14} fill={color} stroke={INK} strokeWidth={6} />
    <path d="M80 -40 H150 Q190 -38 198 10 V60 H80 Z" fill="#FFF6E0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M100 -24 H145 Q170 -22 175 12 H100 Z" fill="#BFE9FA" stroke={INK} strokeWidth={4} />
    <g transform={flip ? "scale(-1 1)" : undefined}><text x={flip ? 55 : -55} y={-6} fontFamily="Bubble" fontSize={54} textAnchor="middle" dominantBaseline="middle" fill={INK}>{label}</text></g>
    {[-120, 130].map((wx) => <g key={wx} transform={`translate(${wx} 68) rotate(${drive * 400})`}><circle r={34} fill="#333" stroke={INK} strokeWidth={5} /><circle r={12} fill="#CCC" /><path d="M0 -22 V22 M-22 0 H22" stroke="#777" strokeWidth={4} /></g>)}
  </g>
);
const Check: React.FC<{ x: number; y: number; s: number; ok?: boolean }> = ({ x, y, s, ok }) =>
  s <= 0.01 ? null : <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ok ? "#2FA84F" : "#E0434F"} strokeWidth={16} strokeLinecap="round" fill="none">
    {ok ? <path d="M-40 0 L-10 30 L45 -35" /> : <path d="M-38 -38 L38 38 M38 -38 L-38 38" />}</g>;
const Banner: React.FC<{ x: number; y: number; s: number; text: string; color?: string; size?: number }> = ({ x, y, s, text, color = "#E8504F", size = 54 }) => {
  if (s <= 0.01) return null;
  const w = text.length * size * 0.52 + 90;
  return <g transform={`translate(${x} ${y}) scale(${s}) rotate(-2)`}>
    <path d={`M${-w / 2} -46 H${w / 2} L${w / 2 - 30} 0 L${w / 2} 46 H${-w / 2} L${-w / 2 + 30} 0 Z`} fill={color} stroke={INK} strokeWidth={5} />
    <Hand x={0} y={3} size={size} color="#fff">{text}</Hand></g>;
};
/** big text that writes on left to right */
const Write: React.FC<{ x: number; y: number; t: number; t0: number; dur?: number; size: number; children: string; color?: string; id: string }> = ({ x, y, t, t0, dur = 0.9, size, children, color = INK, id }) => {
  const k = clamp01((t - t0) / dur);
  if (k <= 0) return null;
  const w = children.length * size * 0.55;
  return <g><defs><clipPath id={id}><rect x={x - w / 2 - 20} y={y - size} width={(w + 40) * k} height={size * 2} /></clipPath></defs>
    <g clipPath={`url(#${id})`}><Hand x={x} y={y} size={size} color={color}>{children}</Hand></g></g>;
};
const Host: React.FC<{ x: number; y: number; s: number; t: number; mood?: object; armR?: number; armL?: number; id: string }> = ({ x, y, s, t, mood, armR = 0.3, armL = 0, id }) => (
  <g transform={`translate(${x} ${y + bob(t)})`}><Mito s={s} id={id} squash={0.02 * Math.sin(t * 6)} armR={armR} armL={armL} mood={mitoMood(t, mood)} /></g>
);

// ---------------------------------------------------------------- 27.6 - 39.3: the turbine
const ShotTurbine: React.FC<{ t: number }> = ({ t }) => {
  const open = smooth((t - C.turbine - 0.6) / 0.6), spin = smooth((t - C.turbine - 0.8) / 1.2);
  const ang = spin * (t - C.turbine) * 600;
  const lit = smooth((t - C.spins - 1.2) / 0.4);
  return (
    <g>
      <BG id="gT" c0="#D6F3FF" c1="#5FB0E8" />
      <rect x={-20} y={360} width={1170} height={620} fill="#69BDEB" stroke={INK} strokeWidth={5} />
      <path d="M1150 360 H1300 L1500 980 H1150 Z" fill="#C9CCD1" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={1500} y={880} width={440} height={100} fill="#69BDEB" stroke={INK} strokeWidth={5} />
      {/* tunnel + gate + turbine */}
      <rect x={1150} y={830} width={350} height={80} fill={open > 0 ? "#69BDEB" : "#7D7F86"} stroke={INK} strokeWidth={4} />
      <rect x={1140} y={lerp(830, 750, open)} width={22} height={80} fill="#555" stroke={INK} strokeWidth={3} />
      <g transform={`translate(1330 870) rotate(${ang})`}>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M0 0 L46 -14 L46 14 Z" transform={`rotate(${i * 60})`} fill="#FFC93C" stroke={INK} strokeWidth={3} />)}<circle r={12} fill="#555" /></g>
      {open > 0.2 && loop(t, C.turbine + 0.6, 0.25, 1.4, (v, j) => <g key={j} transform={`translate(${lerp(1080, 1700, v)} ${lerp(870, 920, v * v)}) scale(0.18)`} opacity={1 - smooth((v - 0.85) / 0.15)}><Drop id={`fd${j % 8}`} t={t} mood={{ mouth: "shout", look: [1, 0] }} /></g>)}
      {[...Array(14)].map((_, i) => <g key={i} transform={`translate(${130 + (i % 7) * 150 + (i > 6 ? 70 : 0)} ${560 + Math.floor(i / 7) * 170 + Math.sin(t * 5 + i) * 6}) scale(0.34)`}><Drop id={`pd${i}`} t={t + i} mood={i % 2 ? { lid: "angry", mouth: "frown", look: [0.9, 0.1] } : { mouth: "flat", look: [0.9, 0] }} /></g>)}
      <rect x={-20} y={980} width={1960} height={120} fill="#8CD06A" stroke={INK} strokeWidth={5} />
      {/* power line to a lightbulb */}
      <path d="M1330 830 V700 Q1500 640 1700 520" stroke={INK} strokeWidth={6} fill="none" opacity={spin} />
      <g transform="translate(1740 430)" opacity={spin}>
        {lit > 0 && [...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 95} ${Math.sin(a) * 95} l${Math.cos(a) * 40} ${Math.sin(a) * 40}`} stroke="#FFC93C" strokeWidth={9} strokeLinecap="round" opacity={lit} />; })}
        <circle r={70} fill={lit > 0.5 ? "#FFF07A" : "#F2F2F2"} stroke={INK} strokeWidth={6} />
        <rect x={-30} y={62} width={60} height={50} rx={8} fill="#999" stroke={INK} strokeWidth={5} />
      </g>
      <Write x={560} y={250} t={t} t0={C.piled + 0.3} size={66} id="wT1">water wants to get to the other side →</Write>
      <Hand x={1330} y={1040} size={44} o={appear(t, C.turbine + 0.5)}>turbine</Hand>
      <Hand x={1740} y={300} size={52} o={lit}>electricity!</Hand>
    </g>
  );
};

// ---------------------------------------------------------------- 39.3 - 53.7: tiny dams in your cells
const Mitobean: React.FC<{ x: number; y: number; s: number; r?: number }> = ({ x, y, s, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <ellipse rx={640} ry={330} fill="#FFD9B0" stroke={INK} strokeWidth={22} />
    <path d={INNER} fill="#BFEFD6" stroke={INK} strokeWidth={20} />
  </g>
);
/** a strip of inner membrane with H+ held back on top and ATP synthase as the "turbine" (used in callouts) */
const DamStrip: React.FC<{ t: number; t0: number; hk: number; ak: number }> = ({ t, t0, hk, ak }) => (
  <g>
    <rect x={-420} y={-420} width={840} height={420} fill="#FFD9B0" />
    <rect x={-420} y={0} width={840} height={420} fill="#BFEFD6" />
    {[...Array(40)].map((_, i) => { const x = -420 + i * 22; return <g key={i}><circle cx={x} cy={-30} r={10} fill="#FFC94D" stroke={INK} strokeWidth={2.5} /><circle cx={x} cy={30} r={10} fill="#FFC94D" stroke={INK} strokeWidth={2.5} /></g>; })}
    {[...Array(16)].map((_, j) => <g key={j} transform={`translate(${-330 + ((j * 137) % 660)} ${-110 - ((j * 71) % 220) + Math.sin(t * 2 + j) * 5}) scale(${pop(t, t0 + j * 0.05) * hk})`}><Hplus r={22} /></g>)}
    <g transform="translate(150 0)">
      <rect x={-50} y={-45} width={100} height={90} rx={18} fill="#8FD3E8" stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${t * 200})`}>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M0 0 L34 -10 L34 10 Z" transform={`rotate(${i * 60})`} fill="#FFC93C" stroke={INK} strokeWidth={2.5} />)}</g>
      <rect x={-8} y={45} width={16} height={60} fill="#CFEFF7" stroke={INK} strokeWidth={3} />
      <ellipse cx={0} cy={140} rx={70} ry={52} fill="#8FD3E8" stroke={INK} strokeWidth={4} />
    </g>
    {loop(t, t0 + 0.5, 0.6, 1.1, (v, j) => <g key={j} transform={`translate(${130 + Math.sin(v * 8) * 6} ${lerp(-150, 110, v)}) scale(0.8)`} opacity={1 - v}><Hplus r={20} /></g>)}
    {ak > 0 && loop(t, t0 + 1, 0.8, 1.6, (v, j) => <g key={`a${j}`} transform={`translate(${210 + v * 120} ${200 + v * 120}) scale(${ak})`} opacity={1 - smooth((v - 0.7) / 0.3)}><AtpCoin r={30} /></g>)}
  </g>
);
const ShotCells: React.FC<{ t: number }> = ({ t }) => {
  const k1 = smooth((t - C.cells - 0.6) / 0.6);
  const P: [number, number] = [640, 520];
  const cl = callout(P, [1360, 540], 400, smooth((t - C.cells - 2.6) / 0.6));
  return (
    <g>
      <BG id="gC2" />
      {t < C.cells + 0.6 ? <g>
        <Host x={960} y={760} s={1.25} t={t} id="hQ" armR={0.9} armL={0.6} mood={{ look: [0.4, -0.5] }} />
        <Hand x={1340} y={330} size={160} color="#FFE14D" o={appear(t, C.goingwith)}>?</Hand>
      </g> : <g>
        {/* one cell packed with mitochondria */}
        <g transform={`translate(560 560) scale(${0.6 + 0.4 * k1})`}>
          <circle r={420} fill="#FFF2F2" stroke={INK} strokeWidth={6} />
          <circle cx={-60} cy={-40} r={110} fill="#D9CCF2" stroke={INK} strokeWidth={5} />
          {[[-260, 120, 20], [120, 220, -30], [200, -170, 15], [-200, -230, -10], [260, 60, 60], [-10, 300, 5]].map(([x, y, r], i) => <Mitobean key={i} x={x} y={y} s={0.13} r={r} />)}
        </g>
        <Hand x={560} y={90} size={56} o={k1}>one of your cells</Hand>
        {cl.r > 20 && <>
          {cl.tan.map(([x, y], i) => <path key={i} d={`M${P[0]} ${P[1]} L${x} ${y}`} stroke={INK} strokeWidth={4} />)}
          <defs><clipPath id="clC"><circle cx={cl.cx} cy={cl.cy} r={cl.r} /></clipPath></defs>
          <g clipPath="url(#clC)"><g transform={`translate(${cl.cx} ${cl.cy}) scale(${cl.r / 400})`}><DamStrip t={t} t0={C.hions} hk={1} ak={appear(t, C.atp0)} /></g></g>
          <circle cx={cl.cx} cy={cl.cy} r={cl.r} fill="none" stroke={INK} strokeWidth={5} />
        </>}
        <Hand x={1360} y={95} size={52} o={appear(t, C.cells + 3)}>thousands of tiny "dams"</Hand>
        <Hand x={1080} y={300} size={44} o={appear(t, C.hions)}>hydrogen ions (H⁺)</Hand>
        <Arr a={[1120, 330]} b={[1180, 400]} k={appear(t, C.hions + 0.2)} />
        <Hand x={1700} y={1010} size={52} o={appear(t, C.atp0 + 0.8)}>→ ATP!</Hand>
      </g>}
    </g>
  );
};

// ---------------------------------------------------------------- 62.9 - 117.2: quick recap
const AtpMolecule: React.FC<{ t: number; s: number; label: number }> = ({ t, s, label }) => (
  <g transform={`scale(${s})`}>
    <path d="M-330 -70 H-190 V70 H-330 Z" fill="#B9A3F0" stroke={INK} strokeWidth={6} />
    <path d="M-180 0 L-120 -60 L-50 -30 L-60 50 L-140 60 Z" fill="#FFE07A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <g key={i}><path d={`M${-50 + i * 110} 0 h50`} stroke={INK} strokeWidth={8} /><circle cx={30 + i * 110} cy={0} r={44} fill="#FF8A80" stroke={INK} strokeWidth={6} /><Hand x={30 + i * 110} y={3} size={52}>P</Hand></g>)}
    <g transform="translate(-260 -10)"><Eyes r={26} id="atpE" skin="#B9A3F0" look={[0.4, -0.2]} blink={blink(t, 0.5)} /></g>
    <g transform="translate(-260 40)"><Mouth w={26} kind="smile" /></g>
    <Hand x={-260} y={125} size={36} o={label}>adenosine</Hand>
    <Hand x={140} y={-90} size={40} o={label}>TRI-phosphate = 3 P's</Hand>
  </g>
);
const ShotRecap: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cream id="gR" />
    <Write x={960} y={110} t={t} t0={C.recap} size={84} id="wR">Quick recap!</Write>
    <Hand x={960} y={230} size={56} o={appear(t, C.recap + 1.6)}>Goal of cellular respiration: make ATP</Hand>
    <g transform={`translate(1060 ${470 + bob(t)})`}><g transform={`scale(${pop(t, C.recap + 2)})`}><AtpMolecule t={t} s={1.7} label={appear(t, C.atpstands + 0.4)} /></g></g>
    {t > C.currency && <>
      <Banner x={1060} y={800} s={pop(t, C.currency)} text="the cell's ENERGY CURRENCY" color="#2F9E5B" />
      {[0, 1].map((i) => {
        const x = i ? 1450 : 470, lab = i ? "building proteins" : "active transport";
        return <g key={i} transform={`translate(${x} 945)`} opacity={appear(t, C.currency + 1.5 + i * 0.8)}>
          {i ? [0, 1, 2, 3, 4].map((j) => <circle key={j} cx={-120 + j * 55} cy={0} r={24} fill={["#FF8FB1", "#7FD0FF", "#FFD23F", "#9BE06A", "#C9A7F5"][j]} stroke={INK} strokeWidth={4} />)
            : <g><rect x={-170} y={-30} width={340} height={60} fill="#FFC94D" stroke={INK} strokeWidth={4} /><rect x={-40} y={-60} width={80} height={120} rx={20} fill="#8FD3E8" stroke={INK} strokeWidth={5} /></g>}
          <Hand x={0} y={95} size={44}>{lab}</Hand>
          <g transform={`translate(${-200 + ((t * 0.6 + i * 0.5) % 1) * 160} -70) scale(0.7)`}><AtpCoin /></g>
        </g>;
      })}
    </>}
    <Host x={170} y={1020} s={0.5} t={t} id="hR" />
  </g>
);
const ShotEquation: React.FC<{ t: number }> = ({ t }) => {
  const parts: [string, string, number][] = [["C₆H₁₂O₆", "glucose", 250], ["+", "", 455], ["6O₂", "oxygen", 600], ["→", "", 760], ["6CO₂", "carbon dioxide", 930], ["+", "", 1095], ["6H₂O", "water", 1250], ["+", "", 1410], ["ATP", "energy!", 1570]];
  const eye = appear(t, C.keepeye);
  return (
    <g>
      <BG id="gE" />
      <Hand x={960} y={150} size={64} o={appear(t, C.equation)}>The overall equation</Hand>
      {parts.map(([s, lab, x], i) => <g key={i} opacity={appear(t, C.equation + 0.4 + i * 0.25)}>
        <Hand x={x} y={500} size={96}>{s}</Hand>{lab && <Hand x={x} y={610} size={40} color="#22466B">{lab}</Hand>}</g>)}
      {[600, 1250].map((x, i) => <ellipse key={x} cx={x} cy={505} rx={120} ry={80} fill="none" stroke="#E0434F" strokeWidth={9} strokeDasharray={760} strokeDashoffset={760 * (1 - smooth((t - C.keepeye - i * 0.4) / 0.5))} />)}
      <g transform="translate(925 800)" opacity={eye}><Eyes r={60} id="eqE" look={[Math.sin(t * 2), 0]} /><Hand x={0} y={130} size={52}>keep an eye on these two!</Hand></g>
    </g>
  );
};
const ShotFirstTwo: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cream id="gF" />
    <g transform="translate(480 420)" opacity={appear(t, C.firsttwo)}>
      <path d="M0 -70 L60 -35 L60 35 L0 70 L-60 35 L-60 -35 Z" fill="#FFF3A8" stroke={INK} strokeWidth={6} />
      <Hand x={0} y={4} size={34}>glucose</Hand>
      <Hand x={0} y={-140} size={60}>1. Glycolysis</Hand>
      {[0, 1].map((i) => <g key={i} transform={`translate(${-45 + i * 90} 170) scale(${pop(t, C.firsttwo + 1 + i * 0.2)})`}><AtpCoin r={38} /></g>)}
    </g>
    <g transform="translate(1440 420)" opacity={appear(t, C.firsttwo + 1.2)}>
      <g transform={`rotate(${t * 50})`}><circle r={90} fill="none" stroke={INK} strokeWidth={9} strokeDasharray="140 50" /><path d="M78 -50 l26 34 l-40 4 z" fill={INK} /></g>
      <Hand x={0} y={-160} size={60}>2. Krebs cycle</Hand>
      {[0, 1].map((i) => <g key={i} transform={`translate(${-45 + i * 90} 170) scale(${pop(t, C.firsttwo + 2 + i * 0.2)})`}><AtpCoin r={38} /></g>)}
    </g>
    <Banner x={960} y={810} s={pop(t, C.surprising + 1.5)} text="together: only about 4 ATP" color="#E8504F" size={60} />
    <Hand x={960} y={940} size={58} o={appear(t, C.thatsit)}>That's it.</Hand>
    <Host x={960} y={600} s={0.62} t={t} id="hF" mood={t > C.surprising + 1.5 ? { lid: "flat", look: [0, 0.4] } : {}} armR={0} />
  </g>
);
const ShotTrucks: React.FC<{ t: number }> = ({ t }) => {
  const drive = smooth((t - C.delivery - 0.6) / 2.2);
  return (
    <g>
      <BG id="gK" c0="#E2F7FF" c1="#69B6EC" />
      <rect x={-20} y={780} width={1960} height={320} fill="#7D7F86" stroke={INK} strokeWidth={5} />
      {[...Array(12)].map((_, i) => <rect key={i} x={((i * 180 - drive * 900) % 2160 + 2160) % 2160 - 200} y={920} width={100} height={14} rx={7} fill="#F4F1E6" />)}
      <Hand x={960} y={110} size={70} o={appear(t, C.whatelse)}>So what else did they make?</Hand>
      <Banner x={960} y={240} s={pop(t, C.carriers)} text="ELECTRON CARRIERS" color="#3385FF" size={58} />
      <g transform={`translate(${560 + drive * 1700} 760) scale(${pop(t, C.carriers + 1.2)})`}><Truck label="NADH" color="#F7A6C4" load={t > C.trucks + 1.2 ? 3 : 0} t={t} drive={t * drive} /></g>
      <g transform={`translate(${1260 + drive * 1500} 760) scale(${pop(t, C.carriers + 2.3)})`}><Truck label="FADH₂" color="#C9A7F5" load={t > C.trucks + 1.6 ? 2 : 0} t={t} drive={t * drive} /></g>
      <Hand x={960} y={420} size={48} o={appear(t, C.trucks + 1.2) * (1 - drive)}>delivery trucks full of high-energy electrons</Hand>
    </g>
  );
};
const ShotSimplify: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <BG id="gS" />
    <Host x={620} y={820} s={1.15} t={t} id="hS" armR={0.7} />
    <InfoBox x={1300} y={420} w={760} lines={["We're simplifying a VERY", "complex process!", "Further reading → video description"]} s={pop(t, C.simplify + 0.6)} size={42} />
  </g>
);

// ---------------------------------------------------------------- 117.2 - 165.4: where it happens
const ShotWhere: React.FC<{ t: number }> = ({ t }) => {
  const glow = t > C.specific && t < C.twomem + 1;
  const z = 1 + 0.12 * smooth((t - C.where) / (C.bacteria - C.where));
  return (
    <g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}>
      <BG id="gW2" />
      <Write x={960} y={95} t={t} t0={C.where + 0.3} size={72} id="wW">Where? The mitochondria!</Write>
      <g transform={`translate(960 560) scale(${0.78 * pop(t, C.where + 0.5, 0.4)})`}>
        <ellipse rx={640} ry={330} fill="#FFD9B0" stroke={INK} strokeWidth={9} />
        <path d={INNER} fill="#BFEFD6" stroke={glow ? "#E0434F" : INK} strokeWidth={glow ? 16 : 8} />
        {t > C.keep2 && [...Array(20)].map((_, i) => { const a = (i / 20) * Math.PI * 2 + 0.1; return <g key={i} transform={`translate(${Math.cos(a) * 612} ${Math.sin(a) * 302}) scale(${0.6 * pop(t, C.keep2 + i * 0.05)})`}><Hplus r={24} /></g>; })}
      </g>
      <Hand x={960} y={190} size={50} color="#B5262F" o={appear(t, C.specific + 0.8)}>the INNER mitochondrial membrane</Hand>
      <Hand x={330} y={300} size={44} o={appear(t, C.twomem + 1)}>outer membrane</Hand><Arr a={[330, 330]} b={[470, 430]} k={appear(t, C.twomem + 1.2)} />
      <Hand x={250} y={850} size={44} o={appear(t, C.twomem + 2.2)}>inner membrane</Hand><Arr a={[300, 820]} b={[480, 720]} k={appear(t, C.twomem + 2.4)} />
      <Hand x={1630} y={300} size={44} o={appear(t, C.folded + 1.5)}>cristae (folds)</Hand><Arr a={[1600, 330]} b={[1430, 440]} k={appear(t, C.folded + 1.7)} />
      <InfoBox x={960} y={980} w={640} lines={["more folds = more surface area", "= more room for ETCs"]} s={t < C.matrix ? pop(t, C.morefolds) : 0} size={34} />
      <Hand x={960} y={560} size={54} o={appear(t, C.matrix + 0.6)}>matrix</Hand>
      <Hand x={1580} y={880} size={44} o={appear(t, C.ims + 0.8)}>intermembrane space</Hand><Arr a={[1500, 850]} b={[1330, 760]} k={appear(t, C.ims + 1)} />
      <Host x={1790} y={1075} s={0.42} t={t} id="hWh" />
      {t > C.inter && t < C.keep2 && <g transform={`translate(960 960) scale(${pop(t, C.inter)})`}>
        <rect x={-290} y={-66} width={580} height={132} rx={18} fill="#1E7A46" stroke={INK} strokeWidth={5} /><rect x={-280} y={-56} width={560} height={112} rx={12} fill="none" stroke="#fff" strokeWidth={4} />
        <Hand x={0} y={-16} size={46} color="#fff">"INTER" = BETWEEN</Hand>
        <Hand x={0} y={34} size={32} color="#fff">(an interstate goes between states)</Hand>
      </g>}
    </g>
  );
};
const ShotBacteria: React.FC<{ t: number }> = ({ t }) => {
  const P: [number, number] = [640, 420];
  const cl = callout(P, [1340, 560], 360, smooth((t - C.plasma) / 0.6));
  return (
    <g>
      <BG id="gB2" c0="#E8FFE0" c1="#7DC66A" />
      <g transform={`translate(520 ${560 + bob(t)}) rotate(-8) scale(${pop(t, C.bacteria)})`}>
        <rect x={-300} y={-140} width={600} height={280} rx={140} fill="#9BE06A" stroke="#4C9A2A" strokeWidth={14} />
        <rect x={-300} y={-140} width={600} height={280} rx={140} fill="none" stroke={INK} strokeWidth={4} />
        <path d="M300 0 q60 -30 120 0 t120 0" stroke={INK} strokeWidth={6} fill="none" />
        <g transform="translate(-40 -20)"><Eyes r={44} id="bacE" skin="#9BE06A" look={[0.5, 0]} blink={blink(t)} /></g>
        <g transform="translate(-30 60)"><Mouth w={36} kind="talk" open={0.4} /></g>
      </g>
      <Hand x={520} y={200} size={56} o={appear(t, C.bacteria + 0.3)}>bacteria: no mitochondria!</Hand>
      {cl.r > 20 && <>
        {cl.tan.map(([x, y], i) => <path key={i} d={`M${P[0]} ${P[1]} L${x} ${y}`} stroke={INK} strokeWidth={4} />)}
        <defs><clipPath id="clB2"><circle cx={cl.cx} cy={cl.cy} r={cl.r} /></clipPath></defs>
        <g clipPath="url(#clB2)"><g transform={`translate(${cl.cx} ${cl.cy}) scale(${cl.r / 360})`}>
          <rect x={-400} y={-400} width={800} height={400} fill="#E8F7FF" /><rect x={-400} y={0} width={800} height={400} fill="#C8F2B0" />
          {[...Array(38)].map((_, i) => <g key={i}><circle cx={-400 + i * 22} cy={-28} r={10} fill="#FFC94D" stroke={INK} strokeWidth={2.5} /><circle cx={-400 + i * 22} cy={28} r={10} fill="#FFC94D" stroke={INK} strokeWidth={2.5} /></g>)}
          {[-180, 0, 180].map((x, i) => <g key={x} transform={`translate(${x} 0) scale(0.55)`}><Complex w={150} h={290} body={["#F7A6C4", "#C9A7F5", "#FFC27A"][i]} line={["#C2507F", "#7E52C4", "#D9822B"][i]} id={`bc${i}`} mood={{ mouth: "smile", blink: blink(t, i) }} /></g>)}
        </g></g>
        <circle cx={cl.cx} cy={cl.cy} r={cl.r} fill="none" stroke={INK} strokeWidth={5} />
        <Hand x={1340} y={140} size={50} o={appear(t, C.plasma + 0.6)}>ETC in the PLASMA membrane</Hand>
      </>}
      <Banner x={540} y={900} s={pop(t, C.aploves)} text="★ AP BIO LOVES THIS ★" color="#E8504F" />
    </g>
  );
};

// ---------------------------------------------------------------- 165.4 - 334.8: the membrane world
const TOP = 470, BOT = 610;
const X = { I: 330, II: 560, Q: 700, III: 880, c: 1040, IV: 1200 };
type Pt = [number, number];
const NADHP: Pt = [250, 830], FADHP: Pt = [560, 860], O2P: Pt = [1340, 820];
const P_N: Pt[] = [NADHP, [X.I, 640], [X.I, 540], [X.Q, 540], [X.III, 545], [X.III, 470], [X.c, 430], [X.IV, 470], [X.IV, 600]];
const P_F: Pt[] = [FADHP, [X.II, 640], [X.Q, 540], [X.III, 545], [X.III, 470], [X.c, 430], [X.IV, 470], [X.IV, 600]];
const TO_O2: Pt[] = [[X.IV, 600], [1270, 720], [O2P[0] - 70, O2P[1] - 20]];
const JAM: Pt = [C.nowhere + 0.4, C.damback];
const jamT = (t: number) => (t >= JAM[0] && t < JAM[1] ? JAM[0] : t);
const inJam = (t: number) => t >= JAM[0] && t < JAM[1];
const o2Here = (t: number) => t >= C.oxygen - 0.2 && t < C.nooxy + 1.2;
const CAM: [number, number, number, number][] = [[C.chain, 1, 960, 540], [C.nadh, 1.3, 520, 640], [C.oxid, 1, 960, 540], [C.fromI - 0.4, 1.3, 470, 560], [C.toIII - 0.4, 1.3, 800, 540],
  [C.toIV - 0.4, 1.3, 1120, 540], [C.relay + 1.5, 1, 960, 540], [C.pump, 1.2, 640, 580], [C.thinkabout, 1, 960, 540], [C.fadh, 1.3, 760, 600], [C.ratio, 1, 960, 540],
  [C.whowaits, 1.45, 1170, 640], [C.nooxy, 1, 960, 540]];
const cam = (t: number) => {
  let cur = CAM[0].slice(1);
  for (const [k, ...v] of CAM.slice(1)) { if (t < k) break; const u = smooth((t - k) / 1.1); cur = cur.map((c, i) => lerp(c, v[i], u)); }
  return cur as [number, number, number];
};

const World: React.FC<{ t: number }> = ({ t }) => {
  const te = jamT(t), shake = inJam(t) ? Math.sin(t * 40) * 3 : 0;
  const pumpOn = t >= C.pump && !inJam(t);
  const els: React.ReactNode[] = [];
  // H+ crowd in the intermembrane space (grows as the pumps run) and a few in the matrix
  const n = Math.round(6 + clamp01((t - C.pump) / 50) * 28);
  for (let i = 0; i < 34; i++) if (i < n) els.push(<g key={`h${i}`} transform={`translate(${60 + ((i * 263) % 1800) + Math.sin(t * 1.7 + i) * 8} ${150 + ((i * 97) % 270) + Math.cos(t * 1.3 + i) * 8})`}><Hplus r={22} /></g>);
  for (let i = 0; i < 4; i++) els.push(<g key={`m${i}`} transform={`translate(${200 + i * 460} ${990 + Math.sin(t + i) * 8})`}><Hplus r={20} /></g>);
  // proton pumps I, III, IV
  if (t >= C.pump) ([X.I, X.III, X.IV]).forEach((x, m) => els.push(...loop(jamT(t), C.pump + m * 0.35, 1.3, 1.7, (v, j) =>
    <g key={`p${m}${j}`} transform={`translate(${x + 100 + Math.sin(v * 9) * 6} ${lerp(870, 320, smooth(v))})`} opacity={(1 - smooth((v - 0.85) / 0.15)) * (pumpOn ? 1 : inJam(t) ? 0.5 : 1)}><Hplus r={22} /></g>)));
  // electrons
  if (t < C.released) {
    // the first pair walks the chain as each carrier is named
    const keys: [number, number][] = [[C.nadh + 1, 0], [C.fromI, 2], [C.toIII - 0.6, 3], [C.toIII + 0.4, 5], [C.tocyt + 0.5, 6], [C.toIV + 0.5, 8]];
    let pi = 0;
    for (let k = 1; k < keys.length; k++) if (t >= keys[k - 1][0]) pi = lerp(keys[k - 1][1], keys[k][1], smooth((t - keys[k - 1][0]) / 0.9));
    const seg = Math.min(P_N.length - 2, Math.floor(pi)), u = pi - seg;
    const p = [lerp(P_N[seg][0], P_N[seg + 1][0], u), lerp(P_N[seg][1], P_N[seg + 1][1], u)];
    if (t > C.nadh + 1) [0, 1].forEach((i) => els.push(<g key={`f${i}`} transform={`translate(${p[0] + (i - 0.5) * 50} ${p[1]}) scale(${pop(t, C.nadh + 1)})`}><Electron r={24} /></g>));
  } else {
    const stream = (path: Pt[], t0: number, every: number, dur: number, tag: string) => {
      for (let j = Math.max(0, Math.floor((te - t0) / every) - 6); j <= Math.floor((te - t0) / every); j++) {
        let u = (te - t0 - j * every) / dur;
        if (u < 0 || u > 1) continue;
        if (inJam(t)) u = Math.min(u, 0.92 - 0.07 * ((Math.floor((te - t0) / every) - j) % 6));
        const [x, y] = along(path, u);
        const fade = o2Here(t) ? 1 - smooth((u - 0.95) / 0.05) : 1 - smooth((u - 0.8) / 0.08);
        els.push(<g key={`${tag}${j}`} transform={`translate(${x + shake} ${y})`} opacity={fade}><Electron r={22} /></g>);
      }
    };
    const toO2 = t >= C.oxygen - 1;
    stream(toO2 ? [...P_N, ...TO_O2.slice(1)] : P_N, C.released - 1, 1.5, 6, "n");
    if (t >= C.fadh + 1.5) stream(toO2 ? [...P_F, ...TO_O2.slice(1)] : P_F, C.fadh + 1.5, 3, 6, "f");
  }
  // water made by oxygen
  if (t > C.becomes && o2Here(t)) els.push(...loop(t, C.becomes, 2.2, 3, (v, j) => <g key={`w${j}`} transform={`translate(${O2P[0] + 150 + v * 200} ${O2P[1] + 60 + v * 100}) scale(${0.42 * pop(v * 3, 0, 0.3)})`} opacity={1 - smooth((v - 0.7) / 0.3)}><H2O r={60} id={`wm${j % 4}`} mood={{ mouth: "smile", look: [0.4, -0.3] }} /></g>));
  const heads = [];
  for (let x = -300; x < 2240; x += 30) heads.push(<g key={x}>
    <path d={`M${x - 5} ${TOP + 24} v40 M${x + 5} ${TOP + 24} v40 M${x - 5} ${BOT - 24} v-40 M${x + 5} ${BOT - 24} v-40`} stroke="#D29A2B" strokeWidth={3} />
    <circle cx={x} cy={TOP + 12} r={14} fill="#FFC94D" stroke={INK} strokeWidth={3} /><circle cx={x} cy={BOT - 12} r={14} fill="#FFC94D" stroke={INK} strokeWidth={3} /></g>);
  const cx: [number, number, string, string, string][] = [[X.I, 0, "#F7A6C4", "#C2507F", "I"], [X.III, 2, "#C9A7F5", "#7E52C4", "III"], [X.IV, 3, "#FFC27A", "#D9822B", "IV"]];
  const strain = (x: number) => (pumpOn && Math.sin(t * 7 + x) > 0.6 ? 1.03 : 1);
  return (
    <g transform={`translate(${shake} 0)`}>
      <rect x={-400} y={-400} width={2800} height={TOP + 400} fill="#FFD9B0" />
      <rect x={-400} y={BOT} width={2800} height={900} fill="#BFEFD6" />
      {heads}
      {cx.map(([x, d, b, l, n2]) => (
        <g key={n2} transform={`translate(${x} 540) scale(${pop(t, C.complexes + 0.5 + d * 0.5) * strain(x)})`}>
          <Complex w={170} h={330} body={b} line={l} id={`W${n2}`} label={n2}
            mood={n2 === "IV" && inJam(t) ? { mouth: "shout", look: [0.6, 0.4] } : pumpOn && t < C.fadh ? { mouth: "talk", open: 0.3 + 0.3 * Math.abs(Math.sin(t * 5 + x)), lid: "flat", look: [0, -0.5] } : { mouth: "smile", blink: blink(t, x), look: [0, 0.2] }} />
        </g>
      ))}
      <g transform={`translate(${X.II} 615) scale(${pop(t, C.complexes + 1)})`}>
        <Complex w={140} h={240} body="#C2E6A0" line="#6FA14B" id="WII" label="II" mood={t > C.noII && t < C.whowaits ? { mouth: "frown", lid: "sad", look: [0, 0.3] } : { mouth: "smile", blink: blink(t, 2) }} />
      </g>
      <g transform={`translate(${X.Q} 540) scale(${pop(t, C.helpers + 1.2)})`}><circle r={36} fill="#FFE66D" stroke={INK} strokeWidth={4} /><Hand x={0} y={3} size={44}>Q</Hand></g>
      <g transform={`translate(${X.c} 430) scale(${pop(t, C.helpers + 2.6)})`}><circle r={34} fill="#FF7B7B" stroke={INK} strokeWidth={4} /><Hand x={0} y={3} size={42}>c</Hand></g>
      {/* delivery trucks parked in the matrix */}
      <g transform={`translate(${t > C.recycle + 1 ? lerp(250, -400, smooth((t - C.recycle - 1) / 2)) : lerp(-400, 250, smooth((t - C.nadh) / 1.2))} 900) scale(0.55)`}>
        <Truck label={t > C.becomesnad + 0.8 ? "NAD⁺" : "NADH"} color="#F7A6C4" load={0} t={t} flip={t > C.recycle + 1} drive={t} />
      </g>
      <g transform={`translate(${lerp(-400, FADHP[0] - 40, smooth((t - C.fadh) / 1.2))} 920) scale(0.5)`}><Truck label="FADH₂" color="#C9A7F5" load={0} t={t} drive={t} /></g>
      {els}
      {o2Here(t) && <g transform={`translate(${O2P[0]} ${O2P[1] + bob(t)}) scale(${0.85 * pop(t, C.oxygen - 0.2)})`}>
        <path d="M-150 -40 q-34 -10 -32 24 q2 32 36 28 q22 -4 20 -28 q-4 -26 -24 -24z" fill="#C98F4E" stroke={INK} strokeWidth={4} />
        <O2 r={60} id="wO2" mood={t > C.nooxy ? { mouth: "shout", look: [0, -0.5] } : { mouth: "talk", open: 0.3 + 0.4 * Math.abs(Math.sin(t * 6)), look: [-0.6, -0.4], look2: [-0.4, -0.4] }} />
      </g>}
      {t > C.nooxy + 1.2 && t < C.nooxy + 1.8 && <circle cx={O2P[0]} cy={O2P[1]} r={60 + (t - C.nooxy - 1.2) * 400} fill="none" stroke={INK} strokeWidth={6} opacity={1 - (t - C.nooxy - 1.2) / 0.6} />}
    </g>
  );
};

/** handwriting with a light outline, for labels over the busy H+ crowd */
const HS: React.FC<React.ComponentProps<typeof Hand>> = (p) => <g stroke="#FFF8EC" strokeWidth={p.size * 0.22} strokeLinejoin="round" style={{ paintOrder: "stroke" }}><Hand {...p} /></g>;
/** screen-space labels over the membrane world */
const WorldOverlay: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <HS x={40} y={50} size={44} anchor="start" color="#9A4F14">intermembrane space</HS>
    <HS x={40} y={1040} size={44} anchor="start" color="#1F7A4F">matrix</HS>
    {t < C.complexes + 3 && <Write x={960} y={150} t={t} t0={C.chain + 0.3} size={72} id="wCh">The electron transport chain</Write>}
    {t > C.becomesnad && t < C.oxid + 0.4 && <InfoBox x={960} y={150} w={700} lines={["NADH gives away its electrons → NAD⁺"]} s={pop(t, C.becomesnad + 0.6)} size={38} />}
    {t > C.oxid && t < C.recycle && <g transform={`translate(960 210) scale(${pop(t, C.oxid)})`}>
      <rect x={-470} y={-130} width={940} height={260} rx={30} fill="#fff" stroke={INK} strokeWidth={6} />
      <HS x={0} y={-70} size={52}>oxidation = LOSING electrons</HS>
      <HS x={0} y={-10} size={52}>reduction = GAINING electrons</HS>
      <HS x={0} y={70} size={64} color="#E8504F" o={appear(t, C.oilrig + 1)}>OIL RIG!</HS>
    </g>}
    {t > C.recycle + 1 && t < C.fromI && <HS x={700} y={760} size={52} o={appear(t, C.recycle + 1)}>♻ back to glycolysis & the Krebs cycle!</HS>}
    <Banner x={960} y={150} s={t > C.relay && t < C.whydir ? pop(t, C.relay) : 0} text="a relay race: pass the baton!" color="#2F9E5B" />
    {t > C.released && t < C.thinkabout && <Banner x={960} y={150} s={pop(t, C.pump + 0.5)} text="I, III & IV PUMP H⁺ UP" color="#3385FF" />}
    {t > C.thinkabout && t < C.fadh && <>
      <HS x={1500} y={240} size={46} o={appear(t, C.thinkabout + 0.6)}>lots of H⁺ up here already...</HS>
      <HS x={1420} y={310} size={42} o={appear(t, C.against)}>pumping: LOW → HIGH (against the gradient)</HS>
      <Banner x={760} y={150} s={pop(t, C.active + 1.5)} text="ACTIVE TRANSPORT" color="#E8504F" size={60} />
      <InfoBox x={760} y={880} w={640} lines={["energy from the ELECTRONS, not ATP"]} s={pop(t, C.fromelectrons + 0.8)} size={36} />
    </>}
    {t > C.fadh && t < C.whowaits && <>
      <HS x={960} y={100} size={60} o={appear(t, C.fadh)}>What about FADH₂?</HS>
      <g transform={`translate(1250 960) scale(${t < C.ratio ? pop(t, C.noII + 0.5) : 0})`}>
        <rect x={-270} y={-50} width={540} height={100} rx={22} fill="#fff" stroke="#E0434F" strokeWidth={6} />
        <HS x={0} y={4} size={46} color="#E0434F">complex II pumps NO H⁺ ✗</HS>
      </g>
      {t > C.ratio && <g transform={`translate(1300 820) scale(${pop(t, C.ratio)})`}>
        <rect x={-380} y={-150} width={760} height={300} rx={26} fill="#fff" stroke={INK} strokeWidth={5} />
        <HS x={0} y={-100} size={46}>ATP per carrier</HS>
        {([["NADH", 1, "#F7A6C4", "≈ 2.5"], ["FADH₂", 0.6, "#C9A7F5", "≈ 1.5"]] as const).map(([nm, v, col, lab], i) => {
          const k = smooth((t - C.ratio - 0.4 - i * 0.5) / 0.6) * v;
          return <g key={nm} transform={`translate(0 ${-20 + i * 95})`}><HS x={-250} y={20} size={44}>{nm}</HS>
            <rect x={-150} y={-5} width={Math.max(1, 360 * k)} height={50} rx={12} fill={col} stroke={INK} strokeWidth={4} />
            <HS x={-130 + 360 * k + 60} y={20} size={42}>{lab}</HS></g>;
        })}
      </g>}
    </>}
    {t > C.whowaits && t < C.nooxy && <>
      <HS x={960} y={110} size={64} o={appear(t, C.whowaits)}>Who catches the electrons at the end?</HS>
      <Banner x={1560} y={250} s={pop(t, C.final)} text="O₂ = FINAL ELECTRON ACCEPTOR" color="#3385FF" size={44} />
      <HS x={1530} y={340} size={44} o={appear(t, C.electroO)}>the MOST electronegative of all</HS>
      {t > C.eqwater && <InfoBox x={560} y={930} w={620} lines={["glucose + O₂ → CO₂ + H₂O ✓ + ATP"]} s={pop(t, C.eqwater)} size={36} />}
    </>}
    {t > C.nooxy && <>
      <HS x={960} y={110} size={70} o={appear(t, C.nooxy)}>No oxygen?</HS>
      <Banner x={1250} y={250} s={pop(t, C.nowhere + 1.5)} text="TRAFFIC JAM!" color="#FFC93C" size={64} />
      <HS x={560} y={260} size={52} o={appear(t, C.cantmove + 1)}>pumping stops...</HS>
      {t > C.cantmove + 2.5 && <g transform={`translate(1650 380) scale(${pop(t, C.cantmove + 2.5)})`}><AtpCoin r={50} /><Check x={0} y={0} s={1} /></g>}
      <InfoBox x={760} y={800} w={760} lines={["some cells switch to fermentation", "(but it makes way less ATP)"]} s={pop(t, C.ferment)} size={34} />
    </>}
  </g>
);

const ShotWorld: React.FC<{ t: number }> = ({ t }) => {
  const [s, cx, cy] = cam(t);
  return (
    <g>
      <g transform={`translate(960 540) scale(${s}) translate(${-cx} ${-cy})`}><World t={t} /></g>
      <WorldOverlay t={t} />
      <Host x={1830} y={1070} s={0.4} t={t} id="hW" mood={inJam(t) ? { lid: "sad" } : {}} />
    </g>
  );
};

// ---------------------------------------------------------------- 219.6 - 237.3: the energy staircase
const STEPS: [string, string][] = [["NADH", "#F7A6C4"], ["I", "#F7A6C4"], ["Q", "#FFE66D"], ["III", "#C9A7F5"], ["cyt c", "#FF7B7B"], ["IV", "#FFC27A"], ["O₂", "#7FBFFF"]];
const ShotStairs: React.FC<{ t: number }> = ({ t }) => {
  const x0 = 330, y0 = 260, dx = 205, dy = 100;
  const k = clamp01((t - C.downhill) / (C.released - 0.8 - C.downhill)) * (STEPS.length - 1);
  const i = Math.min(STEPS.length - 2, Math.floor(k)), u = k - i;
  const bx = x0 + (i + u) * dx + 70, by = y0 + i * dy - 50 - Math.sin(u * Math.PI) * 80 + (u > 0.5 ? dy * smooth((u - 0.5) * 2) : 0);
  return (
    <g>
      <Cream id="gSt" />
      <Arr a={[170, 960]} b={[170, 230]} k={appear(t, C.whydir)} w={6} />
      <Hand x={110} y={600} size={46} o={appear(t, C.whydir)}>energy</Hand>
      {STEPS.map(([s, col], j) => (
        <g key={s} transform={`translate(${x0 + j * dx} ${y0 + j * dy}) scale(${pop(t, C.whydir + 0.5 + j * 0.25)})`}>
          <rect x={0} y={0} width={dx + 6} height={1000 - (y0 + j * dy)} fill={col} stroke={INK} strokeWidth={6} />
          <Hand x={dx / 2} y={46} size={46}>{s}</Hand>
          <g transform={`translate(${dx / 2} 130)`}><Eyes r={20} id={`st${j}`} skin={col} look={[(bx - (x0 + j * dx + dx / 2)) / 300, -0.3]} /></g>
        </g>
      ))}
      <InfoBox x={1220} y={150} w={820} lines={["each carrier pulls on electrons harder", "→ more ELECTRONEGATIVE"]} s={pop(t, C.harder + 0.5)} size={38} />
      {t > C.downhill - 0.3 && <g transform={`translate(${t < C.downhill ? x0 + 70 : bx} ${t < C.downhill ? y0 - 50 : by})`}><Electron r={34} face id="stE" /></g>}
      {t > C.everytime && [...Array(STEPS.length - 1)].map((_, j) => j < k && <Hand key={j} x={x0 + (j + 1) * dx + 70} y={y0 + (j + 1) * dy - 120} size={40} color="#E8504F" o={1 - clamp01((k - j - 1) / 1.5)}>energy!</Hand>)}
      <Banner x={1420} y={330} s={pop(t, C.downhill + 0.5)} text="DOWNHILL in energy" color="#2F9E5B" />
    </g>
  );
};

// ---------------------------------------------------------------- 334.8 - 340: back to the dam
const ShotDamBack: React.FC<{ t: number }> = ({ t }) => {
  const end = smooth((t - C.voiceEnd + 0.2) / 0.6);
  return (
    <g>
      <BG id="gDB" />
      <Write x={960} y={95} t={t} t0={C.damback + 0.3} size={70} id="wDB">Remember the dam?</Write>
      <g transform="translate(470 560) scale(0.85)">
        <circle r={330} fill="#D6F3FF" stroke={INK} strokeWidth={6} />
        <defs><clipPath id="dbL"><circle r={330} /></clipPath></defs>
        <g clipPath="url(#dbL)">
          <rect x={-340} y={-120} width={330} height={460} fill="#69BDEB" />
          <path d="M-10 -120 H60 L150 340 H-10 Z" fill="#C9CCD1" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${-260 + (i % 2) * 120} ${-20 + Math.floor(i / 2) * 140}) scale(0.3)`}><Drop id={`db${i}`} t={t + i} mood={{ lid: "flat", mouth: "flat", look: [0.9, 0] }} /></g>)}
        </g>
        <Hand x={0} y={400} size={52}>water piled up</Hand>
      </g>
      <Hand x={960} y={560} size={110} o={appear(t, C.comesback)}>=</Hand>
      <g transform="translate(1450 560) scale(0.85)">
        <circle r={330} fill="#fff" stroke={INK} strokeWidth={6} />
        <defs><clipPath id="dbR"><circle r={330} /></clipPath></defs>
        <g clipPath="url(#dbR)"><g transform="scale(0.8)"><DamStrip t={t} t0={C.comesback} hk={appear(t, C.comesback)} ak={0} /></g></g>
        <Hand x={0} y={400} size={52} o={appear(t, C.comesback)}>H⁺ piled up</Hand>
      </g>
      <rect width={W} height={H} fill="#13233A" opacity={end} />
      <Hand x={960} y={540} size={90} color="#fff" o={end}>To be continued...</Hand>
    </g>
  );
};

const sceneAt = (t: number) =>
  t < C.piled ? <DamOpen t={t} />
  : t < C.goingwith ? <ShotTurbine t={t} />
  : t < C.today ? <ShotCells t={t} />
  : t < C.recap ? <ShotTitle t={t - C.today + 0.1} />
  : t < C.equation ? <ShotRecap t={t} />
  : t < C.firsttwo ? <ShotEquation t={t} />
  : t < C.whatelse ? <ShotFirstTwo t={t} />
  : t < C.simplify ? <ShotTrucks t={t} />
  : t < C.where ? <ShotSimplify t={t} />
  : t < C.bacteria ? <ShotWhere t={t} />
  : t < C.chain ? <ShotBacteria t={t} />
  : t < C.whydir ? <ShotWorld t={t} />
  : t < C.released ? <ShotStairs t={t} />
  : t < C.breathe ? <ShotWorld t={t} />
  : t < C.nooxy ? <ShotBreath t={t - C.breathe + 3.2} />
  : t < C.damback ? <ShotWorld t={t} />
  : <ShotDamBack t={t} />;

export const EtcFull: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <FontFaces />
      {/* mix_full.m4a = voice + music bed, mastered by audio/etc_sound.py (fades out under the end card) */}
      <Audio src={staticFile("etc_chemiosmosis/mix_full.m4a")} />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} strokeLinejoin="round">
        {sceneAt(t)}
        <defs><radialGradient id="vigF" cx="50%" cy="50%" r="75%"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#001030" stopOpacity="0.22" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#vigF)" />
      </svg>
    </AbsoluteFill>
  );
};
