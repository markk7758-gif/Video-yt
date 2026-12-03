// "Electron Transport Chain & Chemiosmosis", full 5:40 cut on the user's ElevenLabs voiceover
// (public/etc_chemiosmosis/vo_full.mp3, untouched). The clip covers the script from the dam story to "Thanks to all
// that pumping"; every beat below is keyed to phrase starts force-aligned from that audio (full_cues.json), and the
// on-screen hosts' mouths follow its loudness (full_talk.json).
import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { FPS, FontFaces, H, W, along, clamp01, lerp, pop, smooth } from "./doodle";
import { Complex, Drop, Electron, Eyes, H2O, INK, Mito, Mouth, O2, Person } from "./faces";
import { Arr, AtpCoin, Grad, Hand, Hplus, INNER, InfoBox, ShotBreath, ShotTitle, blink, bob, callout, loop } from "./Teaser";
import { DamT, ShotBus, ShotDream, ShotGuide, ShotLake, ShotWaiting } from "./Dam25";
import cues from "./full_cues.json";
import talk from "./full_talk.json";

const C = cues as Record<string, number>;
export const FULL_FRAMES = 613 * FPS;
const TALK = talk as number[];
// the host's mouth swaps drawings ~3x a second (held poses) instead of tracking the voice every frame
const talkAt = (t: number) => { const f = Math.round(Math.floor(t / 0.33) * 0.33 * FPS); return (TALK[Math.min(TALK.length - 1, Math.max(0, f))] ?? 0) > 0.15 ? 0.6 : 0.1; };
const mitoMood = (t: number, extra: object = {}) => ({ mouth: "talk" as const, open: talkAt(t), look: [0.3, -0.2] as [number, number], blink: blink(t), ...extra });
const appear = (t: number, t0: number) => (t >= t0 ? 1 : 0); // cut-in, no fade

// the dam shots, re-timed to this voiceover
const TD: DamT = { excited: C.excited, head: C.head, waterfall: C.waterfall, itwas: C.itwas, notthat: C.notthat, mostly: C.mostly, wall: C.wall, asked: C.asked, power: C.power, she: C.she, quote: C.quote, end: C.piled - 0.2 };
const DamOpen: React.FC<{ t: number }> = ({ t }) =>
  t < TD.excited ? <ShotBus t={t} T={TD} /> : t < TD.itwas ? <ShotDream t={t} T={TD} /> : t < TD.asked ? <ShotLake t={t} T={TD} /> : t < TD.quote ? <ShotGuide t={t} T={TD} /> : <ShotWaiting t={t} T={TD} />;

// ---------------------------------------------------------------- small props
const BOKEH = [...Array(16)].map((_, i) => [(i * 379 + 90) % 1920, (i * 227 + 60) % 1080, 22 + (i % 5) * 16] as const);
export const BG: React.FC<{ id: string; c0?: string; c1?: string }> = ({ id, c0 = "#C9EEFF", c1 = "#3D8FD9" }) => (
  <><Grad id={id} c0={c0} c1={c1} /><rect width={W} height={H} fill={`url(#${id})`} />
    {BOKEH.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.07 + (i % 3) * 0.03} />)}</>
);
/** green chalkboard with a brown frame (the reference's most common backdrop); faint chalk smudges */
export const Cream: React.FC<{ id: string }> = () => (
  <g>
    <rect width={W} height={H} fill="#617A57" />
    {[[420, 300, 360, 90, -8], [1380, 760, 420, 110, 6], [1500, 230, 260, 70, -4], [520, 860, 300, 80, 10]].map(([x, y, rx, ry, r], i) =>
      <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={0.035} transform={`rotate(${r} ${x} ${y})`} />)}
    <rect x={9} y={9} width={W - 18} height={H - 18} fill="none" stroke="#694C41" strokeWidth={18} />
  </g>
);
/** box truck carrying electrons (the delivery-truck gag) */
export const Truck: React.FC<{ label: string; color: string; load: number; t: number; drive?: number; flip?: boolean }> = ({ label, color, load, t, drive = 0, flip }) => (
  <g transform={flip ? "scale(-1 1)" : undefined}>
    {[...Array(load)].map((_, i) => <g key={i} transform={`translate(${-150 + i * 62} ${-112 + Math.sin(t * 6 + i) * 5})`}><Electron r={26} /></g>)}
    <rect x={-190} y={-90} width={270} height={150} rx={14} fill={color} stroke={INK} strokeWidth={6} />
    <path d="M80 -40 H150 Q190 -38 198 10 V60 H80 Z" fill="#FFF6E0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M100 -24 H145 Q170 -22 175 12 H100 Z" fill="#BFE9FA" stroke={INK} strokeWidth={4} />
    <g transform={flip ? "scale(-1 1)" : undefined}><text x={flip ? 55 : -55} y={-6} fontFamily="Bubble" fontSize={54} textAnchor="middle" dominantBaseline="middle" fill={INK}>{label}</text></g>
    {[-120, 130].map((wx) => <g key={wx} transform={`translate(${wx} 68) rotate(${drive * 400})`}><circle r={34} fill="#333" stroke={INK} strokeWidth={5} /><circle r={12} fill="#CCC" /><path d="M0 -22 V22 M-22 0 H22" stroke="#777" strokeWidth={4} /></g>)}
  </g>
);
export const Check: React.FC<{ x: number; y: number; s: number; ok?: boolean }> = ({ x, y, s, ok }) =>
  s <= 0.01 ? null : <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ok ? "#2FA84F" : "#E0434F"} strokeWidth={16} strokeLinecap="round" fill="none">
    {ok ? <path d="M-40 0 L-10 30 L45 -35" /> : <path d="M-38 -38 L38 38 M38 -38 L-38 38" />}</g>;
export const Banner: React.FC<{ x: number; y: number; s: number; text: string; color?: string; size?: number }> = ({ x, y, s, text, color = "#E8504F", size = 54 }) => {
  if (s <= 0.01) return null;
  const w = text.length * size * 0.52 + 90;
  return <g transform={`translate(${x} ${y}) scale(${s}) rotate(-2)`}>
    <path d={`M${-w / 2} -46 H${w / 2} L${w / 2 - 30} 0 L${w / 2} 46 H${-w / 2} L${-w / 2 + 30} 0 Z`} fill={color} stroke={INK} strokeWidth={5} />
    <Hand x={0} y={3} size={size} color="#fff">{text}</Hand></g>;
};
/** big text that writes on left to right */
/** scene title: cuts in whole, in the bolder comic hand (Gochi Hand) */
export const Write: React.FC<{ x: number; y: number; t: number; t0: number; dur?: number; size: number; children: string; color?: string; id: string }> = ({ x, y, t, t0, size, children, color = INK }) =>
  t < t0 ? null : <text x={x} y={y} fontFamily="Title" fontSize={size * 1.05} fill={color} textAnchor="middle" dominantBaseline="middle">{children}</text>;
const Host: React.FC<{ x: number; y: number; s: number; t: number; mood?: object; armR?: number; armL?: number; id: string }> = ({ x, y, s, t, mood, armR = 0.3, armL = 0, id }) => (
  <g transform={`translate(${x} ${y + bob(t)})`}><Mito s={s} id={id} armR={armR} armL={armL} mood={mitoMood(t, mood)} /></g>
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
export const Mitobean: React.FC<{ x: number; y: number; s: number; r?: number }> = ({ x, y, s, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <ellipse rx={640} ry={330} fill="#FFD9B0" stroke={INK} strokeWidth={22} />
    <path d={INNER} fill="#BFEFD6" stroke={INK} strokeWidth={20} />
  </g>
);
/** a strip of inner membrane with H+ held back on top and ATP synthase as the "turbine" (used in callouts) */
export const DamStrip: React.FC<{ t: number; t0: number; hk: number; ak: number }> = ({ t, t0, hk, ak }) => (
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
        <Hand x={1750} y={160} size={42} o={appear(t, C.hions)}>hydrogen ions (H⁺)</Hand>
        <Arr a={[1700, 190]} b={[1600, 290]} k={appear(t, C.hions + 0.2)} />
        <Hand x={1700} y={1010} size={52} o={appear(t, C.atp0 + 0.8)}>→ ATP!</Hand>
      </g>}
    </g>
  );
};

// ---------------------------------------------------------------- 62.9 - 117.2: quick recap
export const AtpMolecule: React.FC<{ t: number; s: number; label: number }> = ({ t, s, label }) => (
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
    <Host x={150} y={1062} s={0.8} t={t} id="hR" armR={Math.floor(t / 3.1) % 2 ? 0.95 : 0.35} />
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
  const z = 1;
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
      <Host x={1810} y={1062} s={0.8} t={t} id="hWh" armR={Math.floor(t / 3.1) % 2 ? 0.95 : 0.35} />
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
const JAMS: Pt[] = [[C.nowhere + 0.4, C.damback], [C.cyanide + 1.2, C.dnp]]; // no oxygen, then cyanide
const jamOf = (t: number) => JAMS.find(([a, b]) => t >= a && t < b);
const jamT = (t: number) => jamOf(t)?.[0] ?? t;
const inJam = (t: number) => !!jamOf(t);
const o2Here = (t: number) => (t >= C.oxygen - 0.2 && t < C.nooxy + 1.2) || t >= C.conc;
const dnpOn = (t: number) => t >= C.leaky && t < C.brown;
const HOLES = [470, 1390];
const SYN = 1620;
const CAM: [number, number, number, number][] = [[C.chain, 1, 960, 540], [C.nadh, 1.3, 520, 560], [C.oxid, 1, 960, 540], [C.fromI - 0.4, 1.3, 470, 560], [C.toIII - 0.4, 1.3, 800, 540],
  [C.toIV - 0.4, 1.3, 1120, 540], [C.relay + 1.5, 1, 960, 540], [C.pump, 1.2, 640, 580], [C.thinkabout, 1, 960, 540], [C.fadh, 1.3, 760, 560], [C.ratio, 1, 960, 540],
  [C.whowaits, 1.3, 1150, 560], [C.nooxy, 1, 960, 540], [C.cyanide, 1.3, 1150, 520], [C.dnp, 1, 960, 540]];
const cam = (t: number) => {
  let cur = CAM[0].slice(1);
  for (const [k, ...v] of CAM.slice(1)) { if (t < k) break; cur = v; } // hard cuts between framings, no camera moves
  return cur as [number, number, number];
};

const World: React.FC<{ t: number }> = ({ t }) => {
  const te = jamT(t), shake = inJam(t) ? Math.sin(t * 40) * 3 : 0;
  const pumpOn = t >= C.pump && !inJam(t);
  const els: React.ReactNode[] = [], crowd: React.ReactNode[] = [];
  // H+ crowd: two rows piled against the membrane (like water behind the dam), so the top of the frame stays clear for text
  const n = Math.round(6 + clamp01((t - C.pump) / 50) * 28 + (t > C.conc ? 8 : 0) - (dnpOn(t) ? 22 * smooth((t - C.bypass) / 8) : 0));
  for (let i = 0; i < 42; i++) if (i < n) {
    const slot = (i * 13) % 42, row = slot % 2, col = Math.floor(slot / 2);
    crowd.push(<g key={`h${i}`} transform={`translate(${70 + col * 88 + row * 44 + Math.sin(t * 1.7 + i) * 6} ${(row ? 370 : 428) + Math.cos(t * 1.3 + i) * 5})`}><Hplus r={22} /></g>);
  }
  ([[120, 760], [1130, 1000], [1860, 680]] as Pt[]).forEach(([x, y], i) => crowd.push(<g key={`m${i}`} transform={`translate(${x} ${y + Math.sin(t + i) * 8})`}><Hplus r={20} /></g>));
  // proton pumps I, III, IV
  if (t >= C.pump) ([X.I, X.III, X.IV]).forEach((x, m) => els.push(...loop(jamT(t), C.pump + m * 0.35, 1.3, 1.7, (v, j) =>
    <g key={`p${m}${j}`} transform={`translate(${x + 100 + Math.sin(v * 9) * 6} ${lerp(720, 400, smooth(v))})`} opacity={(1 - smooth((v - 0.85) / 0.15)) * (pumpOn ? 1 : inJam(t) ? 0.5 : 1)}><Hplus r={22} /></g>)));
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
  // part 2: H+ bounce off the bilayer ("they're charged"), then flow through ATP synthase and out through DNP holes
  if (t > C.charged && t < C.synthase) els.push(...loop(t, C.charged, 0.4, 1.0, (v, j) => {
    const x = 200 + ((j * 397) % 1500), y = v < 0.5 ? lerp(340, TOP - 30, smooth(v * 2)) : lerp(TOP - 30, 340, smooth((v - 0.5) * 2));
    return <g key={`b${j}`} transform={`translate(${x} ${y})`}><Hplus r={22} /></g>;
  }));
  const slow = dnpOn(t) && t > C.bypass;
  if (t > C.flow) els.push(...loop(t, C.flow, slow ? 2.2 : 0.5, 1.5, (v, j) => {
    const [x, y] = along([[SYN - 40, 380], [SYN - 40, TOP], [SYN, BOT], [SYN + 90 * (((j * 7) % 5) - 2), 980]], v);
    return <g key={`s${j}`} transform={`translate(${x} ${y})`} opacity={1 - smooth((v - 0.85) / 0.15)}><Hplus r={22} /></g>;
  }));
  if (t > C.phosphate) els.push(...loop(t, C.phosphate, slow ? 4 : 1.2, 2.2, (v, j) =>
    <g key={`a${j}`} transform={`translate(${SYN + 130 + v * 160} ${780 + v * 170}) scale(${pop(v * 2.2, 0, 0.3)})`} opacity={1 - smooth((v - 0.75) / 0.25)}><AtpCoin r={34} /></g>));
  if (dnpOn(t) && t > C.bypass - 0.5) HOLES.forEach((hx, h) => els.push(...loop(t, C.bypass - 0.5 + h * 0.2, 0.45, 1.2, (v, j) =>
    <g key={`l${h}${j}`} transform={`translate(${hx + Math.sin(v * 8 + j) * 8} ${lerp(380, 920, smooth(v))})`} opacity={1 - smooth((v - 0.85) / 0.15)}><Hplus r={22} /></g>)));
  // water made by oxygen
  if (t > C.becomes && o2Here(t) && !inJam(t)) els.push(...loop(t, C.becomes, 2.2, 3, (v, j) => <g key={`w${j}`} transform={`translate(${O2P[0] + 150 + v * 200} ${O2P[1] + 60 + v * 100}) scale(${0.42 * pop(v * 3, 0, 0.3)})`} opacity={1 - smooth((v - 0.7) / 0.3)}><H2O r={60} id={`wm${j % 4}`} mood={{ mouth: "smile", look: [0.4, -0.3] }} /></g>));
  const heads = [];
  const holeR = (h: number) => (dnpOn(t) ? 34 * pop(t, C.leaky + 0.8 + h * 0.4) : 0);
  for (let x = -300; x < 2240; x += 30) if (!HOLES.some((hx, h) => Math.abs(x - hx) < holeR(h))) heads.push(<g key={x}>
    <path d={`M${x - 5} ${TOP + 24} q-5 10 0 20 t0 20 M${x + 5} ${TOP + 24} q5 10 0 20 t0 20 M${x - 5} ${BOT - 24} q-5 -10 0 -20 t0 -20 M${x + 5} ${BOT - 24} q5 -10 0 -20 t0 -20`} stroke="#D29A2B" strokeWidth={3} fill="none" strokeLinecap="round" />
    <circle cx={x} cy={TOP + 12} r={14} fill="#FFC94D" stroke={INK} strokeWidth={3} /><circle cx={x} cy={BOT - 12} r={14} fill="#FFC94D" stroke={INK} strokeWidth={3} />
    <circle cx={x - 4} cy={TOP + 7} r={4} fill="#fff" opacity={0.7} /><circle cx={x - 4} cy={BOT - 17} r={4} fill="#fff" opacity={0.7} /></g>);
  const cx: [number, number, string, string, string][] = [[X.I, 0, "#F7A6C4", "#C2507F", "I"], [X.III, 2, "#C9A7F5", "#7E52C4", "III"], [X.IV, 3, "#FFC27A", "#D9822B", "IV"]];
  const strain = (x: number) => (pumpOn && Math.sin(t * 7 + x) > 0.6 ? 1.03 : 1);
  return (
    <g transform={`translate(${shake} 0)`}>
      <defs>
        <linearGradient id="imsG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE9D0" /><stop offset="1" stopColor="#FFCB98" /></linearGradient>
        <linearGradient id="matG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B4ECCF" /><stop offset="1" stopColor="#D9F8E8" /></linearGradient>
      </defs>
      <rect x={-400} y={-400} width={2800} height={TOP + 400} fill="url(#imsG)" />
      <rect x={-400} y={BOT} width={2800} height={900} fill="url(#matG)" />
      {heads}
      {crowd}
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
      <g transform={`translate(${lerp(-400, FADHP[0] - 40, smooth((t - C.fadh) / 1.2)) - (t > C.dnp ? 900 * smooth((t - C.dnp) / 2) : 0)} 920) scale(0.5)`}><Truck label="FADH₂" color="#C9A7F5" load={0} t={t} drive={t} /></g>
      {HOLES.map((hx, h) => holeR(h) > 1 && <ellipse key={`hole${h}`} cx={hx} cy={(TOP + BOT) / 2} rx={holeR(h)} ry={52} fill="#5A4A3A" stroke={INK} strokeWidth={4} />)}
      {dnpOn(t) && t > C.heat - 0.3 && <rect x={-400} y={BOT} width={2800} height={900} fill="#FF9A4A" opacity={0.25 * smooth((t - C.heat) / 0.8)} />}
      {/* ATP synthase: rotor in the membrane, stalk, head in the matrix */}
      {t > C.synthase && <g transform={`translate(${SYN} 0) scale(${pop(t, C.synthase + 0.4)})`}>
        <rect x={92} y={TOP - 60} width={26} height={420} rx={12} fill="#5DB4CF" stroke={INK} strokeWidth={5} />
        <rect x={-14} y={BOT - 10} width={28} height={130} fill="#CFEFF7" stroke={INK} strokeWidth={5} />
        <g transform={`translate(0 ${(TOP + BOT) / 2})`}>
          <rect x={-85} y={-80} width={170} height={160} rx={28} fill="#8FD3E8" stroke={INK} strokeWidth={6} />
          {[...Array(6)].map((_, i) => { const a = (((t > C.flow ? (t - C.flow) * (slow ? 50 : 230) : 0) + i * 60) * Math.PI) / 180; return <rect key={i} x={Math.sin(a) * 62 - 9} y={-72} width={18} height={144} rx={8} fill="#4AA7C4" stroke={INK} strokeWidth={2} opacity={0.3 + 0.7 * clamp01(Math.cos(a))} />; })}
        </g>
        <g transform={`translate(0 ${BOT + 200})`}>
          <ellipse rx={120} ry={92} fill="#8FD3E8" stroke={INK} strokeWidth={6} />
          <g transform="translate(0 -22)"><Eyes r={30} id="synE" skin="#8FD3E8" look={[0.3, 0.2]} blink={blink(t, 3)} /></g>
          <g transform="translate(0 36)"><Mouth w={30} kind="talk" open={t > C.flow ? 0.5 + 0.3 * Math.abs(Math.sin(t * 8)) : 0} /></g>
        </g>
      </g>}
      {els}
      {/* cyanide bottle drops onto complex IV */}
      {t > C.cyanide - 0.3 && t < C.dnp && <g transform={`translate(${X.IV + 50} ${lerp(-200, 300, smooth((t - C.cyanide + 0.3) / 0.8))}) rotate(-12)`}>
        <rect x={-55} y={-85} width={110} height={160} rx={22} fill="#C7F0A0" stroke={INK} strokeWidth={6} />
        <rect x={-26} y={-125} width={52} height={44} rx={8} fill="#9B7653" stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={-18} r={26} fill="#fff" stroke={INK} strokeWidth={4} />
        <path d="M-10 -24 h7 M3 -24 h7 M-7 -2 v9 M0 -2 v9 M7 -2 v9" stroke={INK} strokeWidth={4} />
        <Hand x={0} y={44} size={34}>CN⁻</Hand>
      </g>}
      {/* DNP pokes the holes */}
      {t > C.dnp && t < C.brown && <g transform={`translate(${lerp(960, HOLES[1] + 120, smooth((t - C.leaky) / 1.2))} ${300 + Math.sin(t * 3) * 10}) scale(${pop(t, C.dnp + 0.5)})`}>
        <path d="M0 -60 L52 -30 L52 30 L0 60 L-52 30 L-52 -30 Z" fill="#FFE14D" stroke={INK} strokeWidth={5} />
        <g transform="translate(0 -10)"><Eyes r={16} id="dnpE" skin="#FFE14D" lid="angry" look={[-0.5, 0.5]} /></g>
        <g transform="translate(0 22)"><Mouth w={20} kind="smile" /></g>
        <path d="M-50 20 L-120 70" stroke="#888" strokeWidth={6} strokeLinecap="round" />
        <Hand x={0} y={90} size={36}>DNP</Hand>
      </g>}
      {dnpOn(t) && t > C.heat - 0.2 && HOLES.flatMap((hx, h) => [0, 1, 2].map((i) => {
        const f = 1 + 0.15 * Math.sin(t * 18 + i + h * 3);
        return <g key={`fl${h}${i}`} transform={`translate(${hx - 90 + i * 90} ${940 + (i % 2) * 30}) scale(${0.9 * pop(t, C.heat + h * 0.2 + i * 0.1)})`}>
          <path d={`M0 ${-70 * f} C 30 -30 40 -10 40 10 A 40 40 0 0 1 -40 10 C -40 -10 -20 -20 0 ${-70 * f} Z`} fill="#FF8A3D" stroke={INK} strokeWidth={5} />
          <path d={`M0 ${-30 * f} C 14 -10 20 0 20 12 A 20 20 0 0 1 -20 12 C -20 0 -8 -8 0 ${-30 * f} Z`} fill="#FFE14D" /></g>;
      }))}
      {o2Here(t) && <g transform={`translate(${O2P[0]} ${O2P[1] + bob(t)}) scale(${0.85 * (t > C.conc ? 1 : pop(t, C.oxygen - 0.2))})`}>
        <path d="M-150 -40 q-34 -10 -32 24 q2 32 36 28 q22 -4 20 -28 q-4 -26 -24 -24z" fill="#C98F4E" stroke={INK} strokeWidth={4} />
        <O2 r={60} id="wO2" mood={t > C.nooxy && t < C.conc ? { mouth: "shout", look: [0, -0.5] } : { mouth: "talk", open: 0.3 + 0.4 * Math.abs(Math.sin(t * 6)), look: [-0.6, -0.4], look2: [-0.4, -0.4] }} />
      </g>}
      {t > C.nooxy + 1.2 && t < C.nooxy + 1.8 && <circle cx={O2P[0]} cy={O2P[1]} r={60 + (t - C.nooxy - 1.2) * 400} fill="none" stroke={INK} strokeWidth={6} opacity={1 - (t - C.nooxy - 1.2) / 0.6} />}
    </g>
  );
};

/** handwriting with a light outline, for labels over the busy H+ crowd */
export const HS: React.FC<React.ComponentProps<typeof Hand>> = (p) => <g stroke="#FFF8EC" strokeWidth={p.size * 0.22} strokeLinejoin="round" style={{ paintOrder: "stroke" }}><Hand {...p} /></g>;
/** screen-space labels over the membrane world */
const WorldOverlay: React.FC<{ t: number; z: number }> = ({ t, z }) => (
  <g>
    <g opacity={1 - smooth((z - 1) / 0.1)}>
      <HS x={40} y={50} size={44} anchor="start" color="#9A4F14">intermembrane space</HS>
      <HS x={40} y={1040} size={44} anchor="start" color="#1F7A4F">matrix</HS>
    </g>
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
      <HS x={1480} y={200} size={46} o={appear(t, C.thinkabout + 0.6)}>lots of H⁺ up here already...</HS>
      <HS x={1420} y={262} size={42} o={appear(t, C.against)}>pumping: LOW → HIGH (against the gradient)</HS>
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
      <Banner x={640} y={830} s={pop(t, C.final)} text="O₂ = FINAL ELECTRON ACCEPTOR" color="#3385FF" size={44} />
      <HS x={640} y={910} size={44} o={appear(t, C.electroO)}>the MOST electronegative of all</HS>
      {t > C.eqwater && <InfoBox x={640} y={1010} w={620} lines={["glucose + O₂ → CO₂ + H₂O ✓ + ATP"]} s={pop(t, C.eqwater)} size={36} />}
    </>}
    {t > C.nooxy && t < C.damback && <>
      <HS x={960} y={110} size={70} o={appear(t, C.nooxy)}>No oxygen?</HS>
      <Banner x={1250} y={250} s={pop(t, C.nowhere + 1.5)} text="TRAFFIC JAM!" color="#FFC93C" size={64} />
      <HS x={560} y={260} size={52} o={appear(t, C.cantmove + 1)}>pumping stops...</HS>
      {t > C.cantmove + 2.5 && <g transform={`translate(1700 230) scale(${pop(t, C.cantmove + 2.5)})`}><AtpCoin r={50} /><Check x={0} y={0} s={1} /></g>}
      <InfoBox x={1000} y={860} w={760} lines={["some cells switch to fermentation", "(but it makes way less ATP)"]} s={pop(t, C.ferment)} size={34} />
    </>}
    {/* ---- part 2: chemiosmosis */}
    {t > C.conc && t < C.synthase && <>
      <HS x={210} y={200} size={60} color="#B5262F" o={appear(t, C.conc + 1)}>HIGH [H⁺]</HS>
      <HS x={300} y={900} size={52} color="#1F7A4F" o={appear(t, C.conc + 2.2)}>low [H⁺]</HS>
      {t > C.charge && t < C.pmf + 0.8 && [0, 1, 2, 3, 4, 5, 6].map((i) => <HS key={`p${i}`} x={420 + i * 220} y={285} size={80} color="#E0434F" o={appear(t, C.charge + 1 + i * 0.1)}>+</HS>)}
      {t > C.charge && [0, 1, 2, 3, 4, 5].map((i) => <HS key={`m${i}`} x={620 + i * 220} y={800 + (i % 2) * 60} size={90} color="#2F6FD6" o={appear(t, C.charge + 1.6 + i * 0.1)}>−</HS>)}
      <Banner x={960} y={120} s={t < C.want ? pop(t, C.emg + 0.8) : 0} text="ELECTROCHEMICAL GRADIENT" color="#3385FF" />
      <InfoBox x={960} y={225} w={600} lines={["= the PROTON-MOTIVE FORCE"]} s={t < C.want ? pop(t, C.pmf + 0.8) : 0} size={38} />
      <InfoBox x={1650} y={190} w={530} lines={["intermembrane space: LOWER pH", "(more acidic!)"]} s={t > C.ph && t < C.want ? pop(t, C.ph + 0.5) : 0} size={34} />
      {t > C.want && <HS x={960} y={120} size={60} o={appear(t, C.want)}>H⁺ want to flow back DOWN ↓</HS>}
      {t > C.charged && [0, 1, 2].map((i) => <HS key={`k${i}`} x={560 + i * 600} y={250} size={64} color="#E0434F" o={appear(t, C.charged + 0.6 + i * 0.3)}>BONK!</HS>)}
      <InfoBox x={880} y={790} w={700} lines={["charged → can't cross the lipid bilayer"]} s={t > C.charged ? pop(t, C.charged + 1.5) : 0} size={36} />
      {t > C.doorway && <HS x={1000} y={945} size={72} o={appear(t, C.doorway)}>They need a doorway!</HS>}
    </>}
    {t > C.synthase && t < C.oxphos && <>
      <Banner x={760} y={110} s={t < C.chemi ? pop(t, C.synthase + 0.8) : 0} text="ATP SYNTHASE" color="#2F9E5B" size={64} />
      <HS x={760} y={200} size={42} o={appear(t, C.synthsz)}>"synthase" ≈ "synthesize" = it MAKES ATP</HS>
      <HS x={1650} y={130} size={50} color="#E0434F" o={appear(t, C.fav)}>♥ my favourite!</HS>
      <HS x={760} y={250} size={42} o={appear(t, C.flow)}>H⁺ flow DOWN their gradient through it</HS>
      <HS x={760} y={298} size={42} o={appear(t, C.spin)}>...and make it SPIN, like a turbine!</HS>
      <InfoBox x={720} y={1030} w={700} lines={["passive: HIGH → LOW, no extra energy"]} s={pop(t, C.passive + 0.5)} size={34} />
      {t > C.phosphate && <g transform={`translate(1480 1010) scale(${pop(t, C.phosphate + 1)})`}>
        <rect x={-300} y={-60} width={600} height={120} rx={26} fill="#fff" stroke={INK} strokeWidth={5} />
        <Hand x={-90} y={2} size={52}>ADP + Pᵢ →</Hand><g transform="translate(180 0)"><AtpCoin r={44} /></g>
      </g>}
      <Banner x={760} y={110} s={pop(t, C.chemi)} text="that's CHEMIOSMOSIS!" color="#E8504F" size={70} />
    </>}
    {/* ---- AP exam: cyanide, DNP */}
    {t > C.ap && t < C.brown && <>
      <Banner x={960} y={120} s={t < C.cyanide ? pop(t, C.ap) : 0} text="★ AP EXAM FAVORITE ★" color="#FFC93C" size={64} />
      {t < C.cyanide && <HS x={960} y={230} size={56} o={appear(t, C.ap + 1.5)}>What if something interferes?</HS>}
      {t > C.cyanide && t < C.dnp && <>
        <Banner x={620} y={150} s={pop(t, C.cyanide + 0.5)} text="CYANIDE blocks complex IV" color="#2F9E5B" size={54} />
        <HS x={600} y={245} size={44} o={appear(t, C.cantreach)}>e⁻ can't reach O₂ → the chain STOPS</HS>
        {t > C.cantreach + 2 && <g transform={`translate(1720 240) scale(${pop(t, C.cantreach + 2)})`}><AtpCoin r={50} /><Check x={0} y={0} s={1} /></g>}
        <HS x={700} y={990} size={50} color="#E0434F" o={appear(t, C.dangerous)}>☠ that's why it's so dangerous</HS>
      </>}
      {t > C.dnp && <>
        <Banner x={620} y={120} s={pop(t, C.dnp + 0.4)} text="UNCOUPLERS (like DNP)" color="#E8504F" size={56} />
        <HS x={620} y={215} size={42} o={appear(t, C.leaky)}>poke holes → membrane leaks H⁺</HS>
        <HS x={620} y={270} size={42} o={appear(t, C.bypass)}>H⁺ SKIP ATP synthase!</HS>
        <HS x={1200} y={215} size={42} o={appear(t, C.keepsrun)}>ETC keeps running...</HS>
        <HS x={1200} y={270} size={42} o={appear(t, C.keepsrun + 2)}>...but very little ATP</HS>
        {t > C.whereenergy && t < C.heat && <HS x={960} y={880} size={90} o={appear(t, C.whereenergy)}>?</HS>}
        <Banner x={920} y={935} s={pop(t, C.heat)} text="energy lost as HEAT" color="#FF8A3D" size={60} />
      </>}
    </>}
  </g>
);

const ShotWorld: React.FC<{ t: number }> = ({ t }) => {
  const [s, cx, cy] = cam(t);
  return (
    <g>
      <g transform={`translate(960 540) scale(${s}) translate(${-cx} ${-cy})`}><World t={t} /></g>
      <WorldOverlay t={t} z={s} />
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
    </g>
  );
};

// ---------------------------------------------------------------- part 2 standalone shots
/** white note card with a numbered yellow badge */
export const Note: React.FC<{ x: number; y: number; s: number; n?: number; w?: number; lines: string[]; size?: number; children?: React.ReactNode; r?: number }> = ({ x, y, s, n, w = 760, lines, size = 42, children, r = 0 }) => {
  if (s <= 0.01) return null;
  const h = 60 + lines.length * size * 1.25;
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} rx={24} fill="rgba(0,0,0,0.15)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={24} fill="#fff" stroke={INK} strokeWidth={5} />
    {n !== undefined && <><circle cx={-w / 2} cy={-h / 2} r={34} fill="#FFE14D" stroke={INK} strokeWidth={5} /><Hand x={-w / 2} y={-h / 2 + 2} size={44}>{String(n)}</Hand></>}
    {lines.map((l, i) => <Hand key={i} x={children ? 70 : 0} y={-h / 2 + 30 + size * 0.62 + i * size * 1.25} size={size}>{l}</Hand>)}
    {children && <g transform={`translate(${-w / 2 + 95} 0)`}>{children}</g>}
  </g>;
};

const ShotOxPhos: React.FC<{ t: number }> = ({ t }) => {
  const bars = t > C.howmuch;
  return (
    <g>
      <Cream id="gOx" />
      {!bars && <>
        <Write x={960} y={150} t={t} t0={C.oxphos + 0.2} size={70} id="wOx">ETC + chemiosmosis =</Write>
        <Banner x={960} y={290} s={pop(t, C.oxphos + 2.4)} text="OXIDATIVE PHOSPHORYLATION" color="#E8504F" size={66} />
        <Note x={520} y={640} s={pop(t, C.oxidative)} w={720} lines={["OXIDATIVE:", "carriers get oxidized", "(they LOSE electrons)"]} size={44}>
          <g transform="scale(0.32)"><Truck label="NADH" color="#F7A6C4" load={0} t={t} /></g>
        </Note>
        <Note x={1400} y={640} s={pop(t, C.phosph)} w={720} lines={["PHOSPHORYLATION:", "a phosphate gets", "added to ADP"]} size={44}>
          <AtpCoin r={44} />
        </Note>
      </>}
      {bars && <>
        <Write x={960} y={120} t={t} t0={C.howmuch} size={76} id="wHm">So how much ATP?</Write>
        <Banner x={960} y={245} s={pop(t, C.range + 0.6)} text="a RANGE, not one exact number" color="#3385FF" size={52} />
        {t < C.est + 0.3 && [...Array(9)].map((_, i) => <g key={i} transform={`translate(${760 + (i % 5) * 100 + (i > 4 ? 50 : 0)} ${640 - (i > 4 ? 80 : 0) - Math.abs(Math.sin(t * 5 + i)) * 24}) scale(${pop(t, C.howmuch + 0.6 + i * 0.08)})`}><AtpCoin r={46} /></g>)}
        {t < C.est + 0.3 && <Hand x={960} y={420} size={120} color="#E8504F" o={appear(t, C.howmuch + 1)}>???</Hand>}
        {([["oxidative phosphorylation", 1, "#FFD23F", "≈ 26–28 ATP", C.est], ["glycolysis + Krebs", 0.15, "#DDD", "≈ 4 ATP", C.compare]] as const).map(([nm, v, col, lab, t0], i) => {
          const k = smooth((t - t0 - 0.3) / 0.8) * v;
          return <g key={nm} transform={`translate(240 ${450 + i * 170})`} opacity={appear(t, t0)}>
            <Hand x={0} y={-48} size={44} anchor="start">{nm}</Hand>
            <rect x={0} y={-10} width={Math.max(1, 1100 * k)} height={80} rx={16} fill={col} stroke={INK} strokeWidth={5} />
            <Hand x={1100 * k + 30} y={32} size={52} anchor="start">{lab}</Hand>
          </g>;
        })}
        <Note x={960} y={900} s={pop(t, C.est + 3)} w={900} lines={["TOTAL ≈ 30–32 ATP per glucose"]} size={52} />
        <HS x={1500} y={390} size={50} color="#E0434F" o={appear(t, C.most)}>← MOST of the ATP comes from here!</HS>
      </>}
      <Host x={1790} y={1062} s={0.8} t={t} id="hOx" armR={Math.floor(t / 3.1) % 2 ? 0.95 : 0.35} />
    </g>
  );
};

/** Barnaby: a hibernating bear curled up asleep, striped nightcap with a bobbing pom-pom; host construction
 *  (union outline in a darker shade of the fur, soft radial shading, lighter muzzle/belly), slow sleep-breathing */
export const Bear: React.FC<{ t: number; glow: number }> = ({ t, glow }) => {
  const fur = "#9A6342", line = "#5B3A26", light = "#D9B48F";
  const br = 1 + 0.03 * Math.sin(t * 1.6); // sleep breathing
  const parts = (p: object, k: string) => [
    <ellipse key={k + "b"} cx={40} cy={20} rx={250 * br} ry={150 * br} {...p} />,
    <circle key={k + "h"} cx={180} cy={-40} r={95 * br} {...p} />,
    <circle key={k + "e1"} cx={-265} cy={-105} r={40} {...p} />, <circle key={k + "e2"} cx={-135} cy={-122} r={40} {...p} />,
    <circle key={k + "hd"} cx={-200} cy={-15} r={118} {...p} />,
    <ellipse key={k + "p1"} cx={-160} cy={118} rx={70} ry={40} {...p} />, <ellipse key={k + "p2"} cx={-40} cy={135} rx={70} ry={40} {...p} />,
  ];
  const bob = Math.sin(t * 1.6) * 6;
  return (
    <g>
      <defs><radialGradient id="bearG" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#B98260" /><stop offset="1" stopColor={fur} /></radialGradient></defs>
      <ellipse cx={0} cy={175} rx={340} ry={34} fill="rgba(0,0,0,0.15)" />
      {parts({ fill: line, stroke: line, strokeWidth: 14 }, "o")}
      {parts({ fill: "url(#bearG)" }, "f")}
      <circle cx={-265} cy={-105} r={20} fill="#F2A7A0" /><circle cx={-135} cy={-122} r={20} fill="#F2A7A0" />
      {/* brown-fat furnace glowing through the back */}
      <g opacity={glow}><defs><radialGradient id="bfG"><stop offset="0" stopColor="#FFD36B" stopOpacity="0.95" /><stop offset="1" stopColor="#FF8A3D" stopOpacity="0" /></radialGradient></defs>
        <ellipse cx={90} cy={-30} rx={130 * (1 + 0.06 * Math.sin(t * 5))} ry={80} fill="url(#bfG)" /></g>
      <ellipse cx={20} cy={70} rx={150} ry={60} fill={light} opacity={0.55} />
      <ellipse cx={-250} cy={30} rx={62} ry={44} fill={light} stroke={line} strokeWidth={5} />
      <path d="M-282 8 q16 -12 32 0 q-6 18 -16 18 q-10 0 -16 -18z" fill="#3A2418" />
      <path d="M-262 52 q8 8 16 0 q8 8 16 0" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <g transform="translate(-205 -38)"><Eyes r={26} id="bearE" skin={fur} blink lw={5} /></g>
      <ellipse cx={-150} cy={10} rx={22} ry={12} fill="#FF8FB1" opacity={0.55} />
      {[-180, -150, -70, -40].map((x) => <path key={x} d={`M${x} ${x > -100 ? 160 : 143} v-14`} stroke={line} strokeWidth={4} strokeLinecap="round" />)}
      {/* striped nightcap flopping back, pom-pom bobbing */}
      <g transform="translate(-210 -120) rotate(-8)">
        <path d="M-95 20 Q-80 -60 0 -80 Q90 -95 170 -30 Q120 -40 60 -30 Q20 0 95 30 Z" fill="#E8504F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {[[-50, -55, -40, 10], [10, -72, 30, 15], [70, -70, 75, 0], [120, -55, 125, -25]].map(([x1, y1, x2, y2], i) => <path key={i} d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 12} ${(y1 + y2) / 2} ${x2} ${y2}`} stroke="#fff" strokeWidth={14} fill="none" />)}
        <path d="M-100 22 Q0 0 100 30" stroke="#fff" strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d="M-100 22 Q0 0 100 30" stroke={INK} strokeWidth={3} fill="none" strokeDasharray="2 10" />
        <circle cx={182} cy={-24 + bob} r={26} fill="#fff" stroke={INK} strokeWidth={5} />
      </g>
      {[0, 1, 2].map((i) => { const v = (t * 0.45 + i / 3) % 1; return <text key={i} x={-120 + v * 140 + i * 14} y={-230 - v * 150} fontFamily="Bubble" fontSize={44 + i * 16} fill="#5B6FA8" opacity={1 - v}>Z</text>; })}
    </g>
  );
};
/** swaddled newborn with a knit hat, asleep (people construction: pale head, black outline) */
export const Baby: React.FC<{ t: number }> = ({ t }) => {
  const br = Math.sin(t * 2.2) * 3;
  return (
    <g>
      <ellipse cx={0} cy={200} rx={170} ry={26} fill="rgba(0,0,0,0.14)" />
      <path d={`M-120 ${40 + br} Q-150 140 -95 190 Q0 225 95 190 Q150 140 120 ${40 + br} Q0 ${10 + br} -120 ${40 + br} Z`} fill="#BFDDF8" stroke={INK} strokeWidth={6} />
      <path d={`M-118 ${50 + br} Q0 120 118 ${60 + br}`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />
      {[[-60, 140], [10, 165], [70, 130]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 12} l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z`} fill="#FFE14D" stroke={INK} strokeWidth={2} />)}
      <circle cx={0} cy={-40} r={100} fill="#F6D6BE" stroke={INK} strokeWidth={6} />
      <path d="M-98 -60 Q-95 -160 0 -162 Q95 -160 98 -60 Q0 -84 -98 -60 Z" fill="#FF9CC0" stroke={INK} strokeWidth={6} />
      {[-60, -30, 0, 30, 60].map((x) => <path key={x} d={`M${x} -70 V-150`} stroke="#E27AA3" strokeWidth={6} />)}
      <circle cx={0} cy={-170} r={24} fill="#FF9CC0" stroke={INK} strokeWidth={5} />
      <g transform="translate(2 -30)"><Eyes r={28} id="babyE" skin="#F6D6BE" blink lw={5} /></g>
      <ellipse cx={-55} cy={0} rx={18} ry={10} fill="#FF8FB1" opacity={0.55} /><ellipse cx={58} cy={0} rx={18} ry={10} fill="#FF8FB1" opacity={0.55} />
      <path d="M-10 18 Q0 26 10 18" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};
export const Glow: React.FC<{ t: number; r: number; k: number }> = ({ t, r, k }) => (
  <g opacity={k}>
    <defs><radialGradient id={`glow${r}`}><stop offset="0" stopColor="#FFB347" stopOpacity="0.55" /><stop offset="1" stopColor="#FFB347" stopOpacity="0" /></radialGradient></defs>
    <circle r={r * (1 + 0.04 * Math.sin(t * 4))} fill={`url(#glow${r})`} />
    {[-1, 0, 1].map((i) => <path key={i} d={`M${i * 70} ${-r * 0.55} q16 -22 0 -44 t0 -44`} stroke="#FF8A3D" strokeWidth={7} fill="none" strokeLinecap="round" transform={`translate(0 ${-((t * 30) % 20)})`} />)}
  </g>
);
const ShotBrownFat: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <BG id="gBF" c0="#FFF4E0" c1="#F2B98A" />
    <Write x={960} y={110} t={t} t0={C.brown + 0.3} size={70} id="wBF">Some animals do this ON PURPOSE!</Write>
    <g transform="translate(480 660)">
      <Glow t={t} r={300} k={appear(t, C.babies)} />
      <g transform="translate(0 20)"><Baby t={t} /></g>
      <Hand x={0} y={265} size={50} o={appear(t, C.babies + 1.2)}>newborn babies</Hand>
    </g>
    <g transform="translate(1400 690)">
      <path d="M-420 190 Q-430 -250 0 -280 Q430 -250 420 190 Z" fill="#5E6B86" stroke={INK} strokeWidth={6} />
      <path d="M-340 190 Q-345 -170 0 -195 Q345 -170 340 190 Z" fill="#3B4560" />
      <path d="M-440 -150 Q-300 -330 0 -300 Q300 -330 440 -150 Q300 -250 0 -235 Q-300 -250 -440 -150 Z" fill="#F4FAFF" stroke={INK} strokeWidth={5} />
      <rect x={-470} y={180} width={940} height={60} rx={30} fill="#F4FAFF" stroke={INK} strokeWidth={5} />
      {[...Array(10)].map((_, i) => <circle key={i} cx={-460 + ((i * 113) % 920)} cy={-260 + ((t * 40 + i * 70) % 460)} r={6} fill="#fff" opacity={0.9} />)}
      <Glow t={t} r={300} k={appear(t, C.babies + 0.8) * 0.8} />
      <g transform="translate(30 30) scale(0.82)"><Bear t={t} glow={appear(t, C.thermo)} /></g>
      <HS x={300} y={-360} size={44} color="#B5541B" o={appear(t, C.thermo + 1)}>brown fat</HS>
      <Arr a={[290, -330]} b={[180, -140]} k={appear(t, C.thermo + 1.2)} w={5} />
      <Hand x={0} y={265} size={50} o={appear(t, C.babies + 2)}>hibernating animals</Hand>
    </g>
    <InfoBox x={960} y={260} w={980} lines={["BROWN FAT: thermogenin lets H⁺ leak back → HEAT"]} s={t < C.decouple + 1 ? pop(t, C.thermo + 0.6) : 0} size={38} />
    <Banner x={960} y={250} s={pop(t, C.decouple + 1)} text="decoupling → THERMOREGULATION" color="#E8504F" size={56} />
  </g>
);

export const Chloroplast: React.FC = () => (
  <g>
    <ellipse rx={330} ry={190} fill="#9BE06A" stroke="#3F8F2A" strokeWidth={14} />
    <ellipse rx={330} ry={190} fill="none" stroke={INK} strokeWidth={4} />
    {[-200, -60, 80, 210].map((x, i) => <g key={x}>{[0, 1, 2, 3, 4].map((j) => <ellipse key={j} cx={x} cy={-60 + j * 28 + (i % 2) * 20} rx={48} ry={13} fill="#3FA34D" stroke={INK} strokeWidth={3} />)}</g>)}
    <path d="M-150 -20 H-110 M-10 0 H30 M130 -10 H160" stroke="#3FA34D" strokeWidth={8} />
  </g>
);
const ShotChloro: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <BG id="gCh" c0="#EFFFF0" c1="#6CC08A" />
    <Write x={960} y={100} t={t} t0={C.chloro + 0.3} size={68} id="wCh2">Chloroplasts use chemiosmosis too!</Write>
    <g transform="translate(480 430)"><Mitobean x={0} y={0} s={0.5} /><Hand x={0} y={230} size={48}>mitochondrion</Hand></g>
    <g transform={`translate(1440 430) scale(${pop(t, C.chloro + 1.5)})`}><Chloroplast /><Hand x={0} y={250} size={48}>chloroplast</Hand></g>
    <Note x={1440} y={860} s={t < C.nadp + 1.8 ? pop(t, C.thyla + 1) : 0} w={760} lines={["ETC in the THYLAKOID membrane", "pumps H⁺ → ATP synthase → ATP"]} size={40} />
    <g opacity={appear(t, C.nadp + 0.5)}>
      <Hand x={960} y={640} size={46}>final electron acceptor:</Hand>
      <Note x={480} y={830} s={pop(t, C.nadp + 1.2)} w={420} lines={["O₂"]} size={70} />
      <Note x={960} y={830} s={pop(t, C.nadp + 2)} w={160} lines={["vs"]} size={46} />
    </g>
    {t > C.nadp + 2.4 && <g transform={`translate(1440 830) scale(${pop(t, C.nadp + 2.4)})`}><Banner x={0} y={0} s={1} text="NADP⁺ (not O₂!)" color="#2F9E5B" size={60} /></g>}
  </g>
);

const RecapIcon: React.FC<{ i: number; t: number }> = ({ i, t }) =>
  i === 0 ? <g transform="scale(0.3)"><Truck label="NADH" color="#F7A6C4" load={2} t={t} /></g>
  : i === 1 ? <g><rect x={-40} y={-50} width={80} height={100} rx={26} fill="#C9A7F5" stroke={INK} strokeWidth={4} /><g transform={`translate(0 ${-20 - ((t * 40) % 40)})`}><Hplus r={18} /></g></g>
  : i === 2 ? <g transform="scale(0.42)"><H2O r={60} id="rcW" mood={{ mouth: "smile" }} /></g>
  : <AtpCoin r={42} />;
const ShotRecap2: React.FC<{ t: number }> = ({ t }) => {
  const items = [[C.r1, "NADH & FADH₂ drop off", "high-energy electrons"], [C.r2, "electrons move down the chain:", "energy pumps H⁺ into the IMS"], [C.r3, "O₂ (final acceptor) takes", "the electrons → water"], [C.r4, "H⁺ flow back through ATP synthase", "(chemiosmosis) → ATP!"]] as const;
  return (
    <g>
      <Cream id="gR2" />
      <Write x={960} y={100} t={t} t0={C.recap2 + 0.1} size={80} id="wR2">Let's recap!</Write>
      {items.map(([t0, a, b], i) => (
        <Note key={i} x={i % 2 ? 1430 : 490} y={i < 2 ? 380 : 760} s={pop(t, t0)} n={i + 1} w={820} lines={[a, b]} size={40} r={i % 2 ? 1.5 : -1.5}>
          <RecapIcon i={i} t={t} />
        </Note>
      ))}
    </g>
  );
};

const ShotQuiz: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <BG id="gQz" />
    <g transform={`translate(960 110) scale(${pop(t, C.pause)})`}>
      <rect x={-330} y={-62} width={660} height={124} rx={30} fill="#FFE14D" stroke={INK} strokeWidth={6} />
      <rect x={-290} y={-34} width={20} height={68} rx={5} fill={INK} /><rect x={-258} y={-34} width={20} height={68} rx={5} fill={INK} />
      <Hand x={30} y={4} size={64}>PAUSE &amp; TRY!</Hand>
    </g>
    <Note x={960} y={330} s={pop(t, C.q1)} n={1} w={1500} lines={["Which space has the higher H⁺ concentration:", "the matrix or the intermembrane space?"]} size={44} />
    <Note x={960} y={620} s={pop(t, C.q2)} n={2} w={1500} lines={["If a drug blocked ATP synthase,", "what would happen to the H⁺ gradient?"]} size={44} />
    {t > C.a1 && <g transform={`translate(960 460) scale(${pop(t, C.a1 + 0.6)})`}><Check x={-600} y={0} s={0.8} ok /><Hand x={30} y={2} size={50} color="#1E7A46">the INTERMEMBRANE SPACE (where H⁺ get pumped)</Hand></g>}
    {t > C.a2 && <g transform={`translate(960 770) scale(${pop(t, C.a2 + 0.6)})`}><Check x={-470} y={0} s={0.8} ok /><Hand x={30} y={2} size={50} color="#1E7A46">it gets BIGGER (H⁺ can't flow back)</Hand></g>}
    <HS x={960} y={880} size={46} o={appear(t, C.steeper)}>...then the chain slows down → no ATP either way</HS>
    <Host x={1790} y={1062} s={0.8} t={t} id="hQz" mood={{ look: [-0.5, -0.5] }} armR={Math.floor(t / 3.1) % 2 ? 0.95 : 0.35} />
  </g>
);

const ShotLab: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <BG id="gLab" c0="#F4FBFF" c1="#9CCBEA" />
    <g transform="translate(1120 420)">
      <rect x={-470} y={-270} width={940} height={500} fill="#6B4A36" stroke="#3E2A1E" strokeWidth={4} />
      <rect x={-445} y={-245} width={890} height={450} fill="#7A9566" />
      <g transform={`scale(${pop(t, C.notjust + 0.5)})`}><Mitobean x={-170} y={-40} s={0.33} /></g>
      <path d="M140 -110 h60 v-60 h60 v60 h60 v60 h-60 v60 h-60 v-60 h-60 z" fill="#E8504F" stroke="#F4F4EE" strokeWidth={5} opacity={appear(t, C.notjust + 3)} transform="translate(0 40)" />
      <Hand x={-170} y={130} size={40} color={CHALK_LOCAL} o={appear(t, C.notjust + 2)}>mitochondria ↔ many diseases</Hand>
      <Hand x={250} y={150} size={40} color={CHALK_LOCAL} o={appear(t, C.notjust + 4)}>new treatments</Hand>
    </g>
    <g transform="translate(380 1010)"><Person id="labP" s={0.85} skin="#F3D2B8" face={1} t={t} pose="point" mood={{ mouth: "smile", look: [0.6, -0.3], blink: blink(t) }} /></g>
    <Banner x={1120} y={850} s={pop(t, C.maybe + 0.6)} text="Maybe someday... YOU!" color="#E8504F" size={64} />
    <Host x={1790} y={1062} s={0.8} t={t} id="hLab" armR={t > C.maybe ? 0.95 : 0.35} />
  </g>
);
const CHALK_LOCAL = "#F4F4EE";

const ShotEnd: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <BG id="gEnd" c0="#C9EEFF" c1="#3D8FD9" />
    {[...Array(14)].map((_, i) => <circle key={i} cx={(i * 337) % 1920} cy={(i * 211) % 1080} r={20 + (i % 4) * 14} fill="#fff" opacity={0.15} />)}
    <Hand x={960} y={120} size={64} o={appear(t, C.byebye)}>That's all for today!</Hand>
    <Host x={960} y={720} s={1.3} t={t} id="hEnd" armR={Math.floor(t / 0.4) % 2 ? 1 : 0.6} armL={0.3} />
    <g transform="translate(330 1010)"><Person id="endP" s={0.7} t={t} pose="wave" mood={{ mouth: "smile", look: [0.4, -0.4] }} /></g>
    <g transform={`translate(1580 ${560 + bob(t)}) scale(0.9)`}><H2O r={70} id="endW" mood={{ mouth: "talk", open: 0.5, look: [-0.4, -0.3] }} /></g>
    <g transform={`translate(1650 ${880 + bob(t, 2)}) scale(0.7)`}><O2 r={60} id="endO" mood={{ mouth: "smile", look: [-0.5, -0.4] }} /></g>
    <Banner x={960} y={300} s={pop(t, C.ask)} text="Keep asking why!" color="#E8504F" size={84} />
  </g>
);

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
  : t < C.conc ? <ShotDamBack t={t} />
  : t < C.oxphos ? <ShotWorld t={t} />
  : t < C.ap ? <ShotOxPhos t={t} />
  : t < C.brown ? <ShotWorld t={t} />
  : t < C.chloro ? <ShotBrownFat t={t} />
  : t < C.recap2 ? <ShotChloro t={t} />
  : t < C.pause ? <ShotRecap2 t={t} />
  : t < C.notjust ? <ShotQuiz t={t} />
  : t < C.nexttime ? <ShotLab t={t} />
  : t < C.byebye ? <ShotBreath t={t - C.nexttime + 3.2} />
  : <ShotEnd t={t} />;

// paper grain overlay. The line boil is added after rendering (scripts/etc_boil.sh): as an SVG filter it costs ~1.3 s per 4K frame
const GRAIN = staticFile("etc_chemiosmosis/fx/grain.png");
const useFx = () => {
  const [h] = React.useState(() => delayRender("fx maps"));
  React.useEffect(() => {
    Promise.all([...[GRAIN].map((src) => new Promise((res) => { const im = new Image(); im.onload = im.onerror = res; im.src = src; })), document.fonts.load("40px Title"), document.fonts.load("40px Hand")])
      .then(() => continueRender(h));
  }, [h]);
};
/** drawings=true: one frame per held drawing (7.5 fps, no audio); scripts/etc_master.sh boils it, repeats each
 *  drawing 4x back to 30 fps and adds the soundtrack - same picture as EtcFull at a quarter of the render work */
export const EtcFull: React.FC<{ drawings?: boolean }> = ({ drawings }) => {
  useFx();
  // limited animation like the reference: every drawing is held 4 frames ("on fours"); line warp/boil in post (scripts/etc_boil.sh)
  const f = useCurrentFrame() * (drawings ? 4 : 1), t = Math.floor(f / 4) * 4 / FPS;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <FontFaces />
      {/* mix_full.m4a = voice + music bed, mastered by audio/etc_sound.py (fades out under the end card) */}
      {!drawings && <Audio src={staticFile("etc_chemiosmosis/mix_full.m4a")} />}
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} strokeLinejoin="round">
        {sceneAt(t)}
        <image href={GRAIN} width={W} height={H} preserveAspectRatio="none" />
        <defs><radialGradient id="vigF" cx="50%" cy="50%" r="75%"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#001030" stopOpacity="0.22" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#vigF)" />
      </svg>
    </AbsoluteFill>
  );
};
