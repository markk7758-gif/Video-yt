// Part 3: photosynthesis
import React from "react";
import { along, pop } from "../etc/doodle";
import { Complex, Electron, H2O, O2 } from "../etc/faces";
import { Banner, BG, Chloroplast, Cream, HS, Note, Write } from "../etc/Full";
import { Arr, AtpCoin, Hand, Hplus, loop } from "../etc/Teaser";
import { between, CH, CO2, Corner, Enzyme, Glucose, INK, on, PartCard, Plant, steps, Sun, T } from "./kit";

type S = React.FC<{ t: number }>;
type Pt = [number, number];

export const ShotPart3: S = ({ t }) => (
  <PartCard n={3} title="Photosynthesis"><g transform={`scale(${pop(t, T("Part three: photosynthesis") + 0.6) * 0.8})`}><Plant /></g></PartCard>
);

/** an equation row of cut-in terms */
export const Eq: React.FC<{ t: number; y: number; terms: [number, React.ReactNode, string][]; gap?: number }> = ({ t, y, terms, gap = 250 }) => {
  const x0 = 960 - ((terms.length - 1) * gap) / 2;
  return <g>{terms.map(([t0, ic, lab], i) => t >= t0 && <g key={i} transform={`translate(${x0 + i * gap} ${y}) scale(${pop(t, t0)})`}>{ic}<Hand x={0} y={130} size={44} color={CH}>{lab}</Hand></g>)}</g>;
};
const sym = (s: string) => <Hand x={0} y={8} size={90} color={CH}>{s}</Hand>;

export const ShotPsEq: S = ({ t }) => {
  const a = T("Photosynthesis captures light energy"), eq = T("Here's the equation."), six = T("Six carbon dioxide plus six water");
  const w = (word: string) => T("Six carbon dioxide plus six water", word);
  if (t < eq) return (
    <g>
      <BG id="pe0" c0="#F1FFF0" c1="#9ED79A" />
      <Write x={960} y={120} t={t} t0={a} size={66} id="pe0w">Light energy → stored in SUGAR</Write>
      <g transform="translate(400 420)"><Sun r={110} t={t} /></g>
      {t >= a + 1.5 && <Arr a={[560, 470]} b={[860, 620]} bend={0.1} w={9} color="#F2A900" />}
      <g transform="translate(1000 900)"><Plant s={1.5} /></g>
      {t >= a + 2.5 && <g transform={`translate(1450 560) scale(${pop(t, a + 2.5)})`}><Glucose r={110} face id="pe0G" /><Hand x={0} y={180} size={46}>energy in chemical bonds</Hand></g>}
    </g>
  );
  return (
    <g>
      <Cream id="pe" />
      <Write x={960} y={120} t={t} t0={eq} size={76} id="pew" color={CH}>Photosynthesis</Write>
      <Eq t={t} y={500} gap={205} terms={[
        [w("Six carbon"), <g transform="scale(1.1)"><CO2 r={30} label={false} /></g>, "6 CO₂"], [w("plus six"), sym("+"), ""],
        [w("six water"), <H2O r={60} id="peW" face="dots" />, "6 H₂O"], [w("light"), sym("+"), ""],
        [w("light"), <Sun r={60} t={t} face={false} />, "light"], [w("makes"), sym("→"), ""],
        [w("one glucose"), <Glucose r={70} label="C₆H₁₂O₆" />, "glucose"], [w("plus six oxygen"), sym("+"), ""],
        [w("six oxygen"), <O2 r={50} id="peO" />, "6 O₂"],
      ]} />
      {t >= six + 5 && <Hand x={960} y={830} size={56} color="#FFE14D">memorize this one!</Hand>}
      <Corner t={t} id="peh" />
    </g>
  );
};

/** the chloroplast map: thylakoids, stroma, two stages, pigments */
export const ShotChloro: S = ({ t }) => {
  const a = T("In plants and algae, photosynthesis happens"), thy = T("A chloroplast has stacks"), str = T("The fluid around them"), two = T("Photosynthesis happens in two stages"),
    st1 = T("Stage one is the light-dependent"), pig = T("Light is absorbed by pigments"), chl = T("Chlorophyll absorbs red and blue");
  if (t < pig) return (
    <g>
      <BG id="cl" c0="#EFFFF0" c1="#6CC08A" />
      <Write x={960} y={100} t={t} t0={a} size={66} id="clw">Photosynthesis happens in CHLOROPLASTS</Write>
      <g transform={`translate(900 560) scale(${1.45 * pop(t, a + 0.6)})`}><Chloroplast /></g>
      {t >= thy && <g><Arr a={[430, 300]} b={[640, 470]} bend={-0.2} w={6} /><HS x={360} y={270} size={54}>thylakoids (stacks)</HS></g>}
      {t >= str && <g><Arr a={[1480, 830]} b={[1250, 690]} bend={0.2} w={6} /><HS x={1500} y={880} size={54}>stroma (fluid)</HS></g>}
      {t >= two && <g>
        <Note x={1540} y={330} s={pop(t, two + 0.5)} w={560} n={1} lines={["light reactions:", "THYLAKOID membrane"]} size={40} />
        <Note x={360} y={860} s={pop(t, two + 1.4)} w={560} n={2} lines={["Calvin cycle:", "STROMA"]} size={40} />
      </g>}
      {t >= st1 && <Banner x={960} y={210} s={pop(t, st1)} text="stage 1: light-dependent reactions" color="#2F9E5B" size={46} />}
    </g>
  );
  // pigments: white light in, red+blue absorbed, green bounces to the eye
  const COL = ["#E8504F", "#F2A900", "#7CCB4E", "#3385FF", "#8E5BD6"];
  return (
    <g>
      <BG id="pg" c0="#F5FFF2" c1="#A6DB9B" />
      <Write x={960} y={100} t={t} t0={pig} size={64} id="pgw">Pigments absorb light (mainly chlorophyll)</Write>
      <g transform="translate(960 640) rotate(-8)">
        <path d="M-260 0 Q-120 -170 220 -60 Q300 -30 260 30 Q-60 170 -260 0 Z" fill="#7CCB4E" stroke="#2E6B1E" strokeWidth={8} />
        <path d="M-250 0 Q0 -30 250 0" stroke="#2E6B1E" strokeWidth={6} fill="none" />
      </g>
      {COL.map((c, i) => {
        const green = i === 2;
        const k = steps(t, chl - 0.2, chl + 1.4, 4);
        const sx = 200 + i * 60, sy = 240, ex = 820 + i * 60, ey = 600;
        const x1 = sx + (ex - sx) * k, y1 = sy + (ey - sy) * k;
        return <g key={c}>
          <path d={`M${sx} ${sy} L${x1} ${y1}`} stroke={c} strokeWidth={14} strokeLinecap="round" />
          {green && k >= 1 && <><path d={`M${ex} ${ey} L1460 330`} stroke={c} strokeWidth={14} strokeLinecap="round" /><Arr a={[1400, 360]} b={[1470, 320]} bend={0} w={10} color={c} /></>}
          {!green && k >= 1 && (i === 0 || i === 3) && <Hand x={ex} y={ey + 150 + (i === 3 ? 60 : 0)} size={42} color={c}>absorbed!</Hand>}
        </g>;
      })}
      {t >= chl + 1.8 && <g>
        <g transform="translate(1560 300)"><circle r={60} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={10} r={26} fill="#3F8F2A" /><circle cx={10} r={11} fill={INK} /></g>
        <Note x={1460} y={720} s={pop(t, chl + 2.2)} w={640} lines={["red + blue: absorbed", "green: REFLECTED", "→ plants look green"]} size={42} />
      </g>}
      <Hand x={250} y={180} size={44} o={on(t, pig + 1)}>sunlight</Hand>
    </g>
  );
};

/** the thylakoid membrane: PSII -> cyt -> PSI -> NADP+ reductase, ATP synthase; H+ into the thylakoid space */
const TOP = 430, BOT = 570; // stroma above, thylakoid space below
export const Bilayer: React.FC<{ top: number; bot: number; head?: string; tail?: string }> = ({ top, bot, head = "#FFC94D", tail = "#D29A2B" }) => (
  <g>{[...Array(70)].map((_, i) => { const x = -20 + i * 30; return <g key={i}>
    <path d={`M${x - 5} ${top + 24} q-5 10 0 20 t0 20 M${x + 5} ${top + 24} q5 10 0 20 t0 20 M${x - 5} ${bot - 24} q-5 -10 0 -20 t0 -20 M${x + 5} ${bot - 24} q5 -10 0 -20 t0 -20`} stroke={tail} strokeWidth={3} fill="none" strokeLinecap="round" />
    <circle cx={x} cy={top + 12} r={14} fill={head} stroke={INK} strokeWidth={3} /><circle cx={x} cy={bot - 12} r={14} fill={head} stroke={INK} strokeWidth={3} /></g>; })}</g>
);
/** ATP synthase: rotor in the membrane, head on the `headDown` side */
export const Synthase: React.FC<{ t: number; top: number; bot: number; headDown?: boolean; spin?: number; id: string }> = ({ t, top, bot, headDown = true, spin = 0, id }) => {
  const mid = (top + bot) / 2, hy = headDown ? bot + 190 : top - 190;
  return <g>
    <rect x={-14} y={headDown ? bot - 10 : top - 120} width={28} height={130} fill="#CFEFF7" stroke={INK} strokeWidth={5} />
    <g transform={`translate(0 ${mid})`}>
      <rect x={-85} y={-80} width={170} height={160} rx={28} fill="#8FD3E8" stroke={INK} strokeWidth={6} />
      {[...Array(6)].map((_, i) => { const a = ((spin + i * 60) * Math.PI) / 180; return <rect key={i} x={Math.sin(a) * 62 - 9} y={-72} width={18} height={144} rx={8} fill="#4AA7C4" stroke={INK} strokeWidth={2} opacity={Math.cos(a) > 0 ? 1 : 0.3} />; })}
    </g>
    <g transform={`translate(0 ${hy})`}>
      <ellipse rx={110} ry={86} fill="#8FD3E8" stroke={INK} strokeWidth={6} />
      <g transform="translate(0 -18)"><EyesLite id={id} t={t} /></g>
    </g>
  </g>;
};
const EyesLite: React.FC<{ id: string; t: number }> = ({ id }) => (
  <g><circle cx={-24} r={16} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={24} r={16} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={-20} cy={3} r={7} fill={INK} /><circle cx={28} cy={3} r={7} fill={INK} />
    <path d="M-16 40 q16 14 32 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" /></g>
);
const PX = { II: 330, cyt: 640, I: 950, R: 1180, SYN: 1560 };
export const ShotThylakoid: S = ({ t }) => {
  const groups = T("The pigments are organized into two groups"), first = T("And yes, photosystem two comes first"), hits = T("When light hits photosystem two"), split = T("To replace those electrons"),
    oxy = T("And splitting water releases oxygen"), breathe = T("That's where the oxygen you breathe"), loves = T("The AP exam loves that fact"), chain = T("The energized electrons travel"),
    pump = T("As they move, energy is used to pump"), fam = T("Sound familiar"), grad = T("That builds a gradient, and the H plus"), chemi = T("That's chemiosmosis, the same idea"),
    end = T("At the end of the chain, after a second boost"), fin = T("So N A D P plus is the final"), three = T("So the light reactions produce three things"), calvin = T("Stage two is the Calvin cycle");
  const els: React.ReactNode[] = [];
  const PATH: Pt[] = [[PX.II, 500], [PX.II + 80, 470], [PX.cyt, 470], [PX.cyt + 90, 470], [PX.I - 60, 470], [PX.I, 420], [PX.I + 80, 330], [PX.R, 330]];
  if (t >= chain) els.push(...loop(t, chain, 1.1, 3.4, (v, j) => { const [x, y] = along(PATH, v); return <g key={`e${j}`} transform={`translate(${x} ${y})`}><Electron r={20} /></g>; }));
  if (t >= pump) [PX.cyt].forEach((x) => els.push(...loop(t, pump, 1.0, 1.6, (v, j) => <g key={`h${j}`} transform={`translate(${x + 110} ${TOP - 120 + v * 560})`}><Hplus r={22} /></g>)));
  if (t >= grad) els.push(...loop(t, grad, 0.6, 1.4, (v, j) => <g key={`s${j}`} transform={`translate(${PX.SYN - 30} ${840 - v * 640})`} opacity={v > 0.9 ? 0 : 1}><Hplus r={22} /></g>));
  if (t >= grad + 1) els.push(...loop(t, grad + 1, 1.2, 2, (v, j) => <g key={`a${j}`} transform={`translate(${PX.SYN + 140 + v * 200} ${200 - v * 80})`}><AtpCoin r={34} /></g>));
  const nH = t < pump ? 3 : Math.min(26, 3 + Math.floor((t - pump) / 0.5));
  const lightOn = t >= hits;
  return (
    <g>
      <rect width={1920} height={TOP} fill="#DDF5D0" />
      <rect y={BOT} width={1920} height={1080 - BOT} fill="#BFE8C8" />
      <Hand x={60} y={380} size={44} anchor="start">STROMA</Hand>
      <Hand x={110} y={1040} size={44} anchor="start">THYLAKOID SPACE</Hand>
      {[...Array(nH)].map((_, i) => <g key={i} transform={`translate(${80 + ((i * 151) % 1400)} ${660 + ((i * 67) % 3) * 110})`}><Hplus r={22} /></g>)}
      <Bilayer top={TOP} bot={BOT} />
      <g transform={`translate(${PX.II} 500) scale(${pop(t, groups)})`}><Complex w={190} h={340} body="#9BE06A" line="#3F8F2A" id="psII" label="PS II" mood={{ mouth: lightOn ? "talk" : "smile", open: 0.4, look: [0, -0.5] }} /></g>
      <g transform={`translate(${PX.cyt} 500) scale(${pop(t, chain)})`}><Complex w={150} h={300} body="#FFC27A" line="#D9822B" id="cyt" label="cyt" mood={{ mouth: "smile" }} /></g>
      <g transform={`translate(${PX.I} 500) scale(${pop(t, groups + 0.6)})`}><Complex w={190} h={340} body="#7CCB4E" line="#2E6B1E" id="psI" label="PS I" mood={{ mouth: "smile", look: [0, -0.5] }} /></g>
      {t >= grad && <g transform={`translate(${PX.SYN} 0) scale(${pop(t, grad)})`}><Synthase t={t} top={TOP} bot={BOT} headDown={false} spin={Math.floor(t / 0.125) * 25} id="thySyn" /></g>}
      {t >= first && t < hits && <g><HS x={PX.II} y={220} size={46}>II comes FIRST</HS><HS x={PX.II} y={280} size={36}>(named in order of discovery)</HS></g>}
      {/* light beams */}
      {lightOn && [PX.II, ...(t >= end ? [PX.I] : [])].map((x) => <g key={x}><path d={`M${x - 160} 40 L${x - 30} ${TOP - 150}`} stroke="#F2A900" strokeWidth={14} strokeDasharray="30 18" strokeLinecap="round" /><g transform={`translate(${x - 190} 50)`}><Sun r={40} t={t} face={false} /></g></g>)}
      {/* water splits below PSII, O2 floats out */}
      {t >= split && <g transform={`translate(${PX.II - 30} 820) scale(${pop(t, split)})`}>
        <H2O r={56} id="thW" face="dots" />
        {t >= oxy && <g transform={`translate(${-140 - steps(t, oxy, oxy + 2, 4) * 40} ${-steps(t, oxy, oxy + 2, 4) * 60})`}><O2 r={44} id="thO" mood={{ mouth: "smile" }} /></g>}
        <Hand x={170} y={10} size={40} anchor="start">water splits</Hand>
      </g>}
      {t >= breathe && t < chain && <Note x={1300} y={820} s={pop(t, breathe)} w={760} lines={["the O₂ you breathe comes from", "WATER, not CO₂"]} size={44} />}
      {t >= loves && t < chain && <Banner x={1300} y={640} s={pop(t, loves)} text="AP exam favourite!" color="#E8504F" size={48} />}
      {t >= fam && t < grad + 3 && <Banner x={1250} y={150} s={pop(t, fam)} text="sound familiar?" color="#7B4FD1" size={56} />}
      {t >= chemi && t < end && <Banner x={1100} y={150} s={pop(t, chemi)} text="CHEMIOSMOSIS (same as respiration!)" color="#3385FF" size={48} />}
      {/* NADP+ reductase + NADPH */}
      {t >= end && <g transform={`translate(${PX.R} 450) scale(${pop(t, end)})`}>
        <Complex w={130} h={200} body="#C9A7F5" line="#7E52C4" id="ndp" mood={{ mouth: "smile" }} />
        <g transform="translate(110 -230)"><rect x={-110} y={-44} width={220} height={88} rx={30} fill="#FFE07A" stroke={INK} strokeWidth={5} /><Hand x={0} y={4} size={42}>{t >= end + 3 ? "NADPH" : "NADP⁺"}</Hand></g>
      </g>}
      {t >= fin && t < three && <Note x={1300} y={820} s={pop(t, fin)} w={700} lines={["NADP⁺ = final electron", "acceptor (photosynthesis)"]} size={44} />}
      {t >= three && t < calvin && <g>
        {(["O₂ → released", "ATP → Calvin cycle", "NADPH → Calvin cycle"] as const).map((l, i) => <Note key={l} x={1500} y={700 + i * 120} s={pop(t, three + 1 + i * 1.3)} w={620} n={i + 1} lines={[l]} size={42} />)}
      </g>}
      {els}
    </g>
  );
};

/** Calvin cycle wheel in the stroma */
export const ShotCalvin: S = ({ t }) => {
  const a = T("Stage two is the Calvin cycle"), takes = T("The Calvin cycle takes carbon dioxide"), fix = T("Turning carbon dioxide into an organic"), abund = T("It's likely the most abundant"),
    spends = T("Building sugar takes energy"), g3p = T("It makes a three-carbon sugar"), indep = T("You might hear the Calvin cycle"), mis = T("That's a little misleading"), dep = T("It doesn't use light directly"), off = T("So if the lights go off");
  const dark = t >= off + 0.8;
  const spin = dark ? Math.floor((off + 0.8) / 0.25) * 12 : Math.floor(t / 0.25) * 12;
  const C0: Pt = [880, 600];
  return (
    <g>
      <BG id="cv" c0={dark ? "#4A5A6A" : "#F3FFF0"} c1={dark ? "#1E2833" : "#9BD8A6"} />
      <Write x={960} y={95} t={t} t0={a} size={66} id="cvw" color={dark ? CH : INK}>Stage 2: the Calvin cycle (in the stroma)</Write>
      <g transform={`translate(${C0[0]} ${C0[1]})`}>
        <circle r={230} fill="none" stroke={INK} strokeWidth={10} strokeDasharray="60 30" transform={`rotate(${spin})`} />
        {[0, 120, 240].map((d) => <path key={d} d="M0 -230 l-26 -22 M0 -230 l-26 22" stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${d + spin + 30})`} />)}
        <Hand x={0} y={10} size={60} color={dark ? CH : INK}>Calvin cycle</Hand>
      </g>
      {t >= takes && <g transform={`translate(${380 + (dark ? 0 : steps(t % 3, 0, 2.4, 4) * 150)} 330)`}><CO2 r={28} /></g>}
      {t >= takes && <Arr a={[430, 380]} b={[690, 450]} bend={0.1} w={7} color={dark ? CH : INK} />}
      {t >= fix && <g transform={`translate(560 820) scale(${pop(t, fix + 2)})`}>
        <g transform="scale(0.55)"><Enzyme id="rub" mood={{ mouth: dark ? "frown" : "smile", lid: dark ? "sleepy" : undefined }} name="rubisco" /></g>
        <Hand x={0} y={140} size={42} color={dark ? CH : INK}>carbon fixation</Hand>
      </g>}
      {t >= abund && t < spends && <Note x={1450} y={300} s={pop(t, abund)} w={640} lines={["rubisco: most abundant", "enzyme on Earth"]} size={42} />}
      {t >= spends && <g>
        <g transform="translate(1340 300)"><AtpCoin r={50} /></g>
        <g transform="translate(1500 300)"><rect x={-80} y={-36} width={160} height={72} rx={26} fill="#FFE07A" stroke={INK} strokeWidth={5} /><Hand x={0} y={4} size={36}>NADPH</Hand></g>
        <Arr a={[1300, 360]} b={[1120, 480]} bend={0.1} w={7} color={dark ? CH : INK} />
        <HS x={1420} y={210} size={40}>from the light reactions</HS>
      </g>}
      {t >= g3p && <g transform={`translate(1380 780) scale(${pop(t, g3p)})`}>
        <path d="M0 -60 L56 40 H-56 Z" fill="#FFF07A" stroke={INK} strokeWidth={6} /><Hand x={0} y={20} size={36}>G3P</Hand>
        <Arr a={[80, 0]} b={[220, 0]} bend={0} w={7} color={dark ? CH : INK} />
        <g transform="translate(320 0) scale(0.75)"><Glucose r={70} /></g>
        <Hand x={150} y={120} size={38} color={dark ? CH : INK}>3-carbon sugar → glucose & more</Hand>
      </g>}
      {t >= indep && t < off && <Banner x={1300} y={560} s={pop(t, indep)} text={'"light-INDEPENDENT"?'} color="#3385FF" size={48} />}
      {t >= mis && t < off && <Hand x={1300} y={660} size={44} color="#E8504F">...a little misleading</Hand>}
      {t >= dep && t < off && <Note x={1300} y={170} s={1} w={720} lines={["needs ATP + NADPH", "from the light reactions"]} size={40} />}
      {t >= off && <g>
        <g transform="translate(1700 180)"><rect x={-50} y={-80} width={100} height={160} rx={16} fill="#fff" stroke={INK} strokeWidth={6} /><rect x={-22} y={dark ? 0 : -60} width={44} height={60} rx={8} fill="#BFC5CC" stroke={INK} strokeWidth={5} /></g>
        {dark && <Banner x={1300} y={990} s={pop(t, off + 0.8)} text="lights off → Calvin cycle stops" color="#E8504F" size={46} />}
      </g>}
    </g>
  );
};

/** cyanobacteria oxygenate the planet; endosymbiosis */
export const ShotCyano: S = ({ t }) => {
  const a = T("One evolution connection"), pro = T("Photosynthesis first evolved in prokaryotes"), bil = T("Over billions of years"), chl = T("Chloroplasts likely came"), endo = T("That's endosymbiosis");
  if (t < chl) {
    const k = steps(t, bil, bil + 6, 8);
    return (
      <g>
        <BG id="cy" c0={k > 0.5 ? "#E8F6FF" : "#F7EBD8"} c1={k > 0.5 ? "#7EC6EE" : "#C9A37A"} />
        <Write x={960} y={100} t={t} t0={a} size={66} id="cyw">Evolution connection</Write>
        <g transform="translate(960 600)">
          <circle r={300} fill={k > 0.5 ? "#4FA3E0" : "#9A7A5A"} stroke={INK} strokeWidth={8} />
          <path d="M-200 -120 q60 -60 140 -10 q40 40 -20 80 q-80 30 -120 -70z M60 80 q80 -40 140 20 q-20 80 -100 70 q-60 -20 -40 -90z" fill={k > 0.5 ? "#7CCB4E" : "#7A6048"} stroke={INK} strokeWidth={5} />
          {k > 0 && [...Array(Math.round(k * 14))].map((_, i) => <g key={i} transform={`translate(${Math.cos(i * 0.9) * (330 + (i % 3) * 40)} ${Math.sin(i * 0.9) * (330 + (i % 3) * 40)}) scale(0.4)`}><O2 r={60} id={`cyO${i % 3}`} face={false} /></g>)}
        </g>
        {t >= pro && <g transform={`translate(300 520) scale(${pop(t, pro)})`}>
          {[0, 1, 2].map((i) => <rect key={i} x={-110 + i * 75} y={-30} width={70} height={60} rx={28} fill="#4FB7A5" stroke={INK} strokeWidth={5} />)}
          <Hand x={0} y={90} size={42}>cyanobacteria</Hand>
        </g>}
        {t >= bil && <Note x={1560} y={850} s={pop(t, bil + 1)} w={560} lines={["they changed the", "whole planet's air"]} size={42} />}
      </g>
    );
  }
  const eaten = t >= endo - 1;
  return (
    <g>
      <BG id="cy2" c0="#F3FFF0" c1="#9BD8A6" />
      <Write x={960} y={100} t={t} t0={chl} size={64} id="cy2w">Where did chloroplasts come from?</Write>
      <g transform="translate(860 600)">
        <path d="M-330 0 C-330 -230 -120 -300 60 -270 C260 -240 360 -80 330 60 C300 230 100 300 -80 270 C-250 240 -330 140 -330 0 Z" fill="#FFE9D9" stroke={INK} strokeWidth={8} />
        <circle cx={-120} cy={-40} r={80} fill="#E7D7FF" stroke={INK} strokeWidth={5} />
        <g transform={`translate(${eaten ? 140 : 560} ${eaten ? 60 : 0})`}><rect x={-80} y={-40} width={160} height={80} rx={38} fill="#4FB7A5" stroke={INK} strokeWidth={6} /><path d="M-50 -10 H50 M-50 10 H50" stroke="#2E7D6B" strokeWidth={5} /></g>
        {eaten && <ellipse cx={140} cy={60} rx={110} ry={70} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="12 10" />}
      </g>
      <Hand x={1500} y={600} size={44} o={on(t, chl + 1)}>ancient cyanobacterium</Hand>
      <Banner x={960} y={950} s={pop(t, endo)} text="ENDOSYMBIOSIS" color="#2F9E5B" size={64} />
      <Corner t={t} id="cy2h" />
    </g>
  );
};
