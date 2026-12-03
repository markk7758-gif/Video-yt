// Part 2: cellular energy (thermodynamics, coupling, ATP)
import React from "react";
import { pop } from "../etc/doodle";
import { Person } from "../etc/faces";
import { AtpMolecule, Banner, BG, Cream, Note, Write } from "../etc/Full";
import { Arr, AtpCoin, Hand } from "../etc/Teaser";
import { between, CH, Corner, Glucose, Heat, Host, INK, on, PartCard, Plant, Sun, T } from "./kit";

type S = React.FC<{ t: number }>;

export const ShotPart2: S = ({ t }) => (
  <PartCard n={2} title="Cellular Energy"><g transform={`translate(-120 0) scale(${pop(t, T("Part two: cellular") + 0.6)})`}><AtpCoin r={90} /></g><g transform="translate(140 10)"><Sun r={70} t={t} /></g></PartCard>
);

/** energy changes form: light -> chemical (first law), heat leaks out every transfer (second law) */
export const ShotThermo: S = ({ t }) => {
  const a = T("Before we get to photosynthesis and respiration"), laws = T("They're called the laws of thermodynamics"), first = T("The first law says"), form = T("It can only change form"),
    cant = T("So cells can't make energy"), transform = T("They can only transform it"), second = T("The second law says"), ent = T("Scientists call that disorder entropy");
  const page2 = t >= second;
  return (
    <g>
      <Cream id="th" />
      <Write x={960} y={110} t={t} t0={laws} size={72} id="thw" color={CH}>The laws of thermodynamics</Write>
      {t < laws && <Hand x={960} y={110} size={64} color={CH}>two rules of physics...</Hand>}
      {!page2 && t >= first && <g>
        <Hand x={960} y={230} size={56} color="#FFE14D">1st law: energy can't be created or destroyed</Hand>
        <Hand x={960} y={310} size={52} color={CH} o={on(t, form)}>...it only CHANGES FORM</Hand>
        <g transform={`translate(520 620) scale(${pop(t, form + 0.3)})`}><Sun r={110} t={t} /><Hand x={0} y={230} size={46} color={CH}>light energy</Hand></g>
        {t >= transform && <Arr a={[720, 620]} b={[1160, 620]} bend={-0.25} w={9} color={CH} />}
        {t >= transform && <g transform={`translate(1400 620) scale(${pop(t, transform + 0.6)})`}><Glucose r={110} face id="thG" /><Hand x={0} y={230} size={46} color={CH}>chemical energy</Hand></g>}
        {t >= cant && t < transform && <g transform="translate(1400 620)"><path d="M-110 -110 L110 110 M110 -110 L-110 110" stroke="#FF8A80" strokeWidth={16} strokeLinecap="round" /><Hand x={0} y={200} size={46} color="#FF8A80">cells can't MAKE energy</Hand></g>}
      </g>}
      {page2 && <g>
        <Hand x={960} y={230} size={54} color="#FFE14D">2nd law: every transfer loses some as HEAT</Hand>
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${430 + i * 530} 560) scale(${pop(t, second + 0.6 + i * 0.6)})`}>
          <rect x={-130} y={-80} width={260} height={160} rx={30} fill={["#FFE07A", "#9BE06A", "#FFB84D"][i]} stroke={INK} strokeWidth={6} />
          <Hand x={0} y={4} size={46}>{["light", "sugar", "ATP"][i]}</Hand>
          <g transform="translate(0 -110)"><Heat t={t} n={2 + i} /></g>
        </g>)}
        {[0, 1].map((i) => <Arr key={i} a={[580 + i * 530, 560]} b={[800 + i * 530, 560]} bend={0} w={8} color={CH} k={on(t, second + 1.2 + i * 0.6)} />)}
        {/* tidy blocks -> scattered mess */}
        <g transform="translate(560 860)">{[...Array(9)].map((_, i) => {
          const messy = t >= ent - 2;
          return <rect key={i} x={messy ? -150 + ((i * 97) % 300) : -90 + (i % 3) * 60} y={messy ? -60 + ((i * 53) % 110) : -60 + Math.floor(i / 3) * 40} width={46} height={34} rx={6} fill="#7FD0FF" stroke={INK} strokeWidth={4} transform={messy ? `rotate(${(i * 37) % 60 - 30})` : undefined} />;
        })}</g>
        <Hand x={900} y={880} size={46} color={CH} anchor="start" o={on(t, second + 4)}>more disorder</Hand>
        <Banner x={1280} y={970} s={pop(t, ent)} text="disorder = ENTROPY" color="#E8504F" size={50} />
      </g>}
      {t < first && t >= a && <g transform="translate(960 600)"><Host x={0} y={300} s={1} t={t} id="thH" armR={0.95} armL={0.95} /></g>}
    </g>
  );
};

/** staying organized needs constant energy input */
export const ShotInput: S = ({ t }) => {
  const a = T("So how do living things stay so organized"), need = T("They need a constant input"), sun = T("Plants get it from sunlight"), food = T("You get it from food"), stops = T("If that input stops");
  const dead = t >= stops + 1.2;
  return (
    <g>
      <BG id="in" c0="#FFFBEA" c1="#BFE3A8" />
      <Write x={960} y={110} t={t} t0={a} size={70} id="inw">How do living things stay so organized?</Write>
      <Banner x={960} y={240} s={pop(t, need)} text="a CONSTANT input of energy" color="#2F9E5B" size={56} />
      <g transform="translate(520 830)"><Plant s={1.4} droop={dead ? 1 : 0} /></g>
      {t >= sun && !dead && <g transform="translate(260 380)"><Sun r={80} t={t} /><Arr a={[90, 60]} b={[220, 220]} bend={0} w={8} color="#F2A900" /></g>}
      {t >= food && <g transform="translate(1330 900)">
        <Person id="inP" s={0.75} skin="#F3D2B8" t={t} pose="hold" mood={dead ? { mouth: "frown", lid: "sad" } : { mouth: Math.floor(t / 0.3) % 2 ? "talk" : "smile", open: 0.5 }} />
        {!dead && <g transform="translate(150 -330)"><circle r={50} fill="#E8504F" stroke={INK} strokeWidth={5} /><path d="M0 -50 q10 -24 26 -28" stroke="#5B3A26" strokeWidth={6} fill="none" /><path d="M8 -60 q30 -20 40 6 q-26 6 -40 -6z" fill="#7CCB4E" stroke={INK} strokeWidth={4} /></g>}
      </g>}
      {dead && <Note x={960} y={560} s={pop(t, stops + 1.2)} w={700} lines={["input stops →", "organization falls apart"]} size={46} />}
    </g>
  );
};

/** exergonic vs endergonic, coupled by gears */
const Gear: React.FC<{ r: number; a: number; fill: string }> = ({ r, a, fill }) => (
  <g transform={`rotate(${a})`}>
    {[...Array(10)].map((_, i) => <rect key={i} x={-r * 0.14} y={-r - r * 0.22} width={r * 0.28} height={r * 0.34} rx={6} fill={fill} stroke={INK} strokeWidth={5} transform={`rotate(${i * 36})`} />)}
    <circle r={r} fill={fill} stroke={INK} strokeWidth={6} /><circle r={r * 0.28} fill="#fff" stroke={INK} strokeWidth={5} />
  </g>
);
export const ShotCoupling: S = ({ t }) => {
  const a = T("Reactions come in two types"), ex = T("Exergonic reactions release energy"), en = T("Endergonic reactions need energy"), link = T("Cells power their endergonic"),
    coup = T("That's called energy coupling"), atp = T("And the most common exergonic reaction");
  const spin = t >= link ? Math.floor((t - link) / 0.25) * 18 : 0;
  return (
    <g>
      <Cream id="cp" />
      <Write x={960} y={110} t={t} t0={a} size={70} id="cpw" color={CH}>Two types of reactions</Write>
      {t < link && <g>
        <g transform={`translate(520 560) scale(${pop(t, ex)})`}>
          <path d="M-220 -120 Q0 -120 40 0 T220 120" stroke="#FFE14D" strokeWidth={10} fill="none" strokeLinecap="round" />
          <g transform="translate(-30 -60)"><Heat t={t} n={3} color="#FFB84D" /></g>
          <Hand x={0} y={230} size={60} color="#FFE14D">EXergonic</Hand><Hand x={0} y={300} size={44} color={CH}>energy EXits (released)</Hand>
        </g>
        <g transform={`translate(1400 560) scale(${pop(t, en)})`}>
          <path d="M-220 120 Q0 120 40 0 T220 -120" stroke="#7FD0FF" strokeWidth={10} fill="none" strokeLinecap="round" />
          <Arr a={[-60, -180]} b={[-20, -40]} bend={0} w={8} color="#7FD0FF" />
          <Hand x={0} y={230} size={60} color="#7FD0FF">ENdergonic</Hand><Hand x={0} y={300} size={44} color={CH}>energy goes IN</Hand>
        </g>
      </g>}
      {t >= link && <g>
        <g transform="translate(700 560)"><Gear r={150} a={spin} fill={t >= atp ? "#FFD23F" : "#FFE07A"} /><Hand x={0} y={8} size={t >= atp ? 46 : 40}>{t >= atp ? "ATP" : "exergonic"}</Hand></g>
        <g transform="translate(1040 560)"><Gear r={150} a={-spin + 18} fill="#9FD7F5" /><Hand x={0} y={8} size={40}>endergonic</Hand></g>
        {t >= atp && <Hand x={700} y={810} size={46} color={CH}>breaking down ATP</Hand>}
        <Banner x={960} y={250} s={pop(t, coup)} text="ENERGY COUPLING" color="#E8504F" size={64} />
      </g>}
      <Corner t={t} id="cph" />
    </g>
  );
};

/** ATP: the phosphate pops off, ADP + P; jobs; recycle */
export const ShotAtp: S = ({ t }) => {
  const a = T("ATP, or adenosine triphosphate"), last = T("When the last phosphate is removed"), uses = T("Cells use that energy to power"), rebuild = T("Then cells rebuild ATP"),
    weight = T("You recycle your own body weight"), where = T("So where does the energy to rebuild"), ps = T("That's where photosynthesis and cellular");
  const off = t >= last + 1 && t < rebuild;
  const jobs: [string, React.ReactNode][] = [
    ["active transport", <g><rect x={-70} y={-50} width={140} height={100} rx={12} fill="#FFC94D" stroke={INK} strokeWidth={5} /><path d="M-30 30 V-40 M-50 -20 L-30 -42 L-10 -20" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" /></g>],
    ["building molecules", <g>{[0, 1, 2, 3].map((i) => <circle key={i} cx={-60 + i * 40} cy={(i % 2) * 20 - 10} r={22} fill="#C9A7F5" stroke={INK} strokeWidth={4} />)}</g>],
    ["muscle movement", <g><path d="M-80 30 Q-60 -60 0 -40 Q40 -70 70 -20 Q80 30 40 40 Z" fill="#FF8A80" stroke={INK} strokeWidth={5} /></g>],
  ];
  if (t < where) return (
    <g>
      <BG id="at" c0="#FFF8EC" c1="#F7C77E" />
      <Write x={960} y={110} t={t} t0={a} size={66} id="atw">ATP = adenosine TRIphosphate</Write>
      {t < rebuild && <g transform={`translate(${t >= uses ? 760 : 860} ${t >= uses ? 360 : 430})`}>
        <g transform={t >= uses ? "scale(0.7)" : undefined}>
          <defs><clipPath id="adpC"><rect x={-400} y={-200} width={565} height={400} /></clipPath></defs>
          <g clipPath={t >= last + 1 ? "url(#adpC)" : undefined}><AtpMolecule t={t} s={1} label={t < last ? 1 : 0} /></g>
        </g>
      </g>}
      {/* the third phosphate flies off with a burst */}
      {off && t < rebuild && <g transform={`translate(${t >= uses ? 1180 : 1270} ${t >= uses ? 330 : 400})`}>
        <path d="M-60 -60 L-90 -90 M60 -60 L90 -90 M-70 40 L-110 60 M70 40 L110 60 M0 -80 V-120" stroke="#F2A900" strokeWidth={9} strokeLinecap="round" />
        <circle r={44} fill="#FF8A80" stroke={INK} strokeWidth={6} /><Hand x={0} y={3} size={52}>P</Hand>
      </g>}
      {t >= last + 1 && t < uses && <Banner x={960} y={700} s={pop(t, last + 1)} text="ATP → ADP + P  + ENERGY!" color="#E8504F" size={60} />}
      {t >= uses && t < rebuild && jobs.map(([lab, ic], i) => <g key={lab} transform={`translate(${380 + i * 520} 760) scale(${pop(t, T("Cells use that energy to power", lab.split(" ")[0]))})`}>{ic}<Hand x={0} y={110} size={44}>{lab}</Hand></g>)}
      {t >= rebuild && <g>
        <g transform="translate(960 640)">
          <path d="M-330 0 A330 220 0 0 1 330 0" stroke={INK} strokeWidth={9} fill="none" /><path d="M330 0 A330 220 0 0 1 -330 0" stroke={INK} strokeWidth={9} fill="none" />
          <path d="M300 -60 L335 4 L370 -60" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" /><path d="M-370 60 L-335 -4 L-300 60" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
          <g transform="translate(-460 0)"><AtpCoin r={90} /></g>
          <g transform="translate(460 0)"><circle r={90} fill="#FFE9A8" stroke={INK} strokeWidth={5} /><Hand x={0} y={4} size={60}>ADP</Hand></g>
          <Hand x={0} y={-270} size={46}>energy released</Hand><Hand x={0} y={300} size={46}>rebuilt (needs energy)</Hand>
          {[0, 1].map((i) => { const ang = ((Math.floor((t - rebuild) / 0.25) * 0.25 * 0.9 + i * Math.PI) % (Math.PI * 2)); return <g key={i} transform={`translate(${Math.cos(ang) * 330} ${-Math.sin(ang) * 220})`}><circle r={26} fill="#FF8A80" stroke={INK} strokeWidth={4} /><Hand x={0} y={2} size={30}>P</Hand></g>; })}
        </g>
        {t >= weight && <g transform={`translate(960 640) scale(${pop(t, weight)})`}><Person id="atP" s={0.45} skin="#F3D2B8" t={t} pose="shrug" mood={{ mouth: "shout", open: 0.6 }} /></g>}
        <Note x={960} y={950} s={pop(t, weight + 0.6)} w={980} lines={["you recycle your BODY WEIGHT in ATP every day!"]} size={44} />
      </g>}
      <Corner t={t} id="ath" />
    </g>
  );
  return (
    <g>
      <Cream id="at2" />
      <Write x={960} y={150} t={t} t0={where} size={68} id="at2w" color={CH}>Where does the energy to rebuild ATP come from?</Write>
      {t >= ps && <g>
        <g transform={`translate(560 600) scale(${pop(t, ps)})`}><Sun r={90} t={t} /><Hand x={0} y={220} size={56} color="#9BE06A">photosynthesis</Hand></g>
        <Hand x={960} y={620} size={70} color={CH}>+</Hand>
        <g transform={`translate(1360 600) scale(${pop(t, ps + 0.7)})`}><Glucose r={90} face id="at2G" /><Hand x={0} y={220} size={56} color="#FF8A80">cellular respiration</Hand></g>
      </g>}
      {between(t, where, ps) && <Hand x={960} y={600} size={150} color="#FFE14D">?</Hand>}
      <Host x={1790} y={1062} s={0.8} t={t} id="at2h" armR={0.95} />
    </g>
  );
};
