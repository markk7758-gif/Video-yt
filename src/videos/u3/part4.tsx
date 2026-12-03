// Part 4: cellular respiration
import React from "react";
import { along, pop } from "../etc/doodle";
import { Complex, Electron, H2O, O2, Person } from "../etc/faces";
import { Baby, Banner, Bear, BG, Cream, Glow, HS, Mitobean, Note, Truck, Write } from "../etc/Full";
import { Arr, AtpCoin, Hand, Hplus, loop } from "../etc/Teaser";
import { CH, CO2, Corner, Glucose, Heat, INK, on, PartCard, Plant, Pyruvate, steps, T } from "./kit";
import { Bilayer, Eq, Synthase } from "./part3";
import { staticFile } from "remotion";

type S = React.FC<{ t: number }>;
type Pt = [number, number];
const sym = (s: string) => <Hand x={0} y={8} size={90} color={CH}>{s}</Hand>;

export const ShotPart4: S = ({ t }) => (
  <PartCard n={4} title="Cellular Respiration"><g transform={`scale(${pop(t, T("Part four: cellular") + 0.6)})`}><Mitobean x={0} y={0} s={0.45} /></g></PartCard>
);

export const ShotRespEq: S = ({ t }) => {
  const a = T("Cellular respiration does the opposite"), br = T("It breaks down sugar and captures"), eq = T("Here's the equation: glucose"), rev = T("Notice it's basically"),
    plants = T("And remember: plants do cellular"), make = T("They make sugar with photosynthesis"), mis = T("This is one of the most common misconceptions");
  const w = (word: string) => T("Here's the equation: glucose", word);
  if (t < plants) return (
    <g>
      <Cream id="re" />
      <Write x={960} y={120} t={t} t0={a} size={70} id="rew" color={CH}>Respiration: the OPPOSITE of photosynthesis</Write>
      {t < eq && t >= br && <g>
        <g transform={`translate(640 560) scale(${pop(t, br)})`}><Glucose r={110} face id="reG" /></g>
        <Arr a={[800, 560]} b={[1100, 560]} bend={-0.2} w={9} color={CH} />
        <g transform={`translate(1300 560) scale(${pop(t, br + 1)})`}>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${(i - 1) * 100} ${(i % 2) * -60})`}><AtpCoin r={60} /></g>)}</g>
      </g>}
      {t >= eq && <Eq t={t} y={480} gap={205} terms={[
        [w("glucose"), <Glucose r={70} label="C₆H₁₂O₆" />, "glucose"], [w("plus six"), sym("+"), ""],
        [w("six oxygen"), <O2 r={50} id="reO" />, "6 O₂"], [w("makes"), sym("→"), ""],
        [w("six carbon"), <g transform="scale(1.1)"><CO2 r={30} label={false} /></g>, "6 CO₂"], [w("plus six water"), sym("+"), ""],
        [w("six water"), <H2O r={60} id="reW" face="dots" />, "6 H₂O"], [w("plus ATP"), sym("+"), ""],
        [w("ATP."), <AtpCoin r={60} />, "ATP"],
      ]} />}
      {t >= rev && <g>
        <path d="M400 700 Q960 860 1520 700" stroke="#FFE14D" strokeWidth={8} fill="none" strokeDasharray="24 16" />
        <Arr a={[1500, 712]} b={[1530, 696]} bend={0} w={8} color="#FFE14D" />
        <Hand x={960} y={880} size={56} color="#FFE14D">= photosynthesis in REVERSE</Hand>
      </g>}
      <Corner t={t} id="reh" />
    </g>
  );
  return (
    <g>
      <BG id="rp" c0="#F3FFF0" c1="#9BD8A6" />
      <Banner x={960} y={130} s={pop(t, plants)} text="PLANTS do cellular respiration too!" color="#E8504F" size={56} />
      <g transform="translate(960 840)"><Plant s={1.6} /></g>
      {t >= make && <g>
        <g transform="translate(560 520)"><Glucose r={70} label="sugar" /><Hand x={0} y={120} size={42}>made by photosynthesis</Hand></g>
        <Arr a={[650, 520]} b={[1200, 520]} bend={-0.15} w={8} />
        <g transform="translate(1350 520)"><AtpCoin r={60} /><Hand x={0} y={120} size={42}>...broken down by respiration</Hand></g>
      </g>}
      {t >= mis && <Note x={960} y={960} s={pop(t, mis)} w={940} lines={["#1 misconception: \"plants only photosynthesize\""]} size={42} />}
      <Corner t={t} id="rph" />
    </g>
  );
};

/** the four steps, on a cell map: cytoplasm (glycolysis) -> matrix (pyruvate ox, Krebs) -> inner membrane (ox phos) */
export const ShotSteps: S = ({ t }) => {
  const four = T("Aerobic respiration happens in four steps"), s1 = T("Step one is glycolysis"), splits = T("Glycolysis splits one glucose"), net = T("It makes a net of two ATP"), noO = T("And it doesn't need oxygen"),
    s2 = T("Step two is pyruvate oxidation"), moves = T("The pyruvate moves into"), acet = T("There, it's turned into a molecule"), carb = T("A carbon is removed"),
    s3 = T("Step three is the Krebs cycle"), enters = T("Acetyl co A enters"), exhale = T("That's where the carbon dioxide you breathe out"), main = T("The Krebs cycle makes a little ATP"),
    four2 = T("So after the first three steps"), stored = T("Most of the energy is now stored");
  const M: Pt = [1250, 560]; // mitochondrion
  const stepCards: [number, string, string][] = [[s1, "1. glycolysis", "cytoplasm"], [s2, "2. pyruvate oxidation", "matrix"], [s3, "3. Krebs cycle", "matrix"], [four, "4. oxidative phosphorylation", "inner membrane"]];
  const pyr = t >= splits + 1;
  const inM = t >= moves + 0.6;
  const isAcet = t >= acet + 0.5;
  const krebsSpin = t >= enters ? Math.floor(t / 0.25) * 15 : 0;
  return (
    <g>
      <BG id="sp" c0="#FFF5F0" c1="#F2B9A6" />
      <Write x={960} y={80} t={t} t0={four} size={60} id="spw">Aerobic respiration: 4 steps</Write>
      {/* cell */}
      <path d="M90 300 C90 160 300 140 960 150 C1650 160 1840 200 1840 500 C1840 900 1650 1000 960 1000 C300 1000 90 920 90 300 Z" fill="#FFE9DE" stroke={INK} strokeWidth={8} />
      <Hand x={330} y={940} size={40}>cytoplasm</Hand>
      <g transform={`translate(${M[0]} ${M[1]}) rotate(-6)`}>
        <ellipse rx={470} ry={290} fill="#FFB89A" stroke={INK} strokeWidth={8} />
        <path d="M-430 0 C-420 -200 -350 -230 -300 -120 C-270 -50 -250 200 -200 120 C-160 40 -140 -240 -80 -200 C-20 -150 -20 220 40 160 C100 100 80 -240 150 -200 C210 -160 200 200 260 150 C320 100 320 -200 380 -120 C420 -60 430 0 430 0" fill="#FFD2C0" stroke={INK} strokeWidth={6} />
      </g>
      <Hand x={M[0] + 200} y={M[1] - 330} size={38}>mitochondrion</Hand>
      {/* glycolysis in the cytoplasm */}
      {t >= s1 && <g transform="translate(400 500)">
        {!pyr ? <g transform={`scale(${pop(t, s1 + 0.5)})`}><Glucose r={80} face id="spG" /></g>
          : !inM && [0, 1].map((i) => <g key={i} transform={`translate(${(i - 0.5) * 140} 0)`}><Pyruvate r={50} label={i ? "" : "2 pyruvate"} /></g>)}
        {t >= splits && !pyr && <path d="M0 -110 V110" stroke="#E8504F" strokeWidth={8} strokeDasharray="16 12" />}
        {t >= net && <g transform="translate(0 210)">
          <g transform="translate(-140 0)"><AtpCoin r={44} /></g><g transform="translate(-50 0)"><AtpCoin r={44} /></g>
          <g transform="translate(110 0) scale(0.28)"><Truck label="NADH" color="#F7A6C4" load={2} t={t} /></g><Hand x={110} y={-60} size={34}>×2</Hand>
        </g>}
        {t >= noO && t < s2 && <g transform="translate(220 -170)"><O2 r={40} id="spO" mood={{ mouth: "flat" }} /><path d="M-60 -60 L60 60" stroke="#E8504F" strokeWidth={12} strokeLinecap="round" /><Hand x={0} y={90} size={36}>no O₂ needed</Hand></g>}
      </g>}
      {/* pyruvate -> acetyl CoA in the matrix */}
      {inM && t < enters && <g transform={`translate(${M[0] - 300} ${M[1]})`}>
        {isAcet ? <g><rect x={-90} y={-40} width={180} height={80} rx={20} fill="#FFE07A" stroke={INK} strokeWidth={5} /><Hand x={0} y={4} size={36}>acetyl CoA</Hand></g> : <Pyruvate r={50} />}
        {t >= carb && <g transform={`translate(${60 + steps(t, carb, carb + 1.5, 3) * 60} ${-110 - steps(t, carb, carb + 1.5, 3) * 60})`}><CO2 r={22} /></g>}
        {t >= carb + 1 && <g transform="translate(40 150) scale(0.28)"><Truck label="NADH" color="#F7A6C4" load={2} t={t} /></g>}
      </g>}
      {t >= moves && !inM && <Arr a={[520, 500]} b={[860, 540]} bend={-0.2} w={8} />}
      {/* Krebs */}
      {t >= s3 && <g transform={`translate(${M[0] + 40} ${M[1]}) scale(${pop(t, s3)})`}>
        <circle r={150} fill="none" stroke={INK} strokeWidth={9} strokeDasharray="44 22" transform={`rotate(${krebsSpin})`} />
        <Hand x={0} y={-10} size={46}>Krebs</Hand><Hand x={0} y={36} size={30}>(citric acid)</Hand>
        {t >= enters && [0, 1].map((i) => <g key={i} transform={`translate(${200 + i * 70} ${-170 - i * 60 - steps(t % 2, 0, 1.6, 4) * 40})`}><CO2 r={22} label={i === 0} /></g>)}
        {t >= main && <g>
          <g transform="translate(-260 -60)"><AtpCoin r={34} /></g>
          <g transform="translate(-230 120) scale(0.26)"><Truck label="NADH" color="#F7A6C4" load={2} t={t} /></g>
          <g transform="translate(-30 230) scale(0.26)"><Truck label="FADH₂" color="#C9A7F5" load={2} t={t} /></g>
        </g>}
      </g>}
      {t >= exhale && t < main && <Note x={460} y={290} s={pop(t, exhale)} w={620} lines={["the CO₂ you breathe out", "comes from here!"]} size={40} />}
      {/* step cards */}
      {stepCards.map(([t0, a, b], i) => t >= t0 && i < 3 && <g key={a} transform={`translate(${260 + i * 470} 1040)`}><Hand x={0} y={0} size={34} color="#7B2F1E">{`${a} (${b})`}</Hand></g>)}
      {t >= four2 && <Note x={500} y={300} s={pop(t, four2)} w={700} lines={["after 3 steps: only ~4 ATP", t >= stored ? "energy is in the CARRIERS" : ""].filter(Boolean) as string[]} size={42} />}
      {t >= four && t < s1 && [0, 1, 2, 3].map((i) => <Note key={i} x={480 + (i % 2) * 960} y={360 + Math.floor(i / 2) * 330} s={pop(t, four + 0.4 + i * 0.4)} w={760} n={i + 1} lines={[stepCards[i][1].slice(3), `(${stepCards[i][2]})`]} size={40} />)}
    </g>
  );
};

/** oxidative phosphorylation on the inner membrane: trucks, ETC, H+ pumped, synthase, O2 -> water */
const TOP = 420, BOT = 560; // intermembrane space above, matrix below
const X = { I: 360, III: 700, IV: 1040, SYN: 1500 };
export const ShotOxPhos: S = ({ t }) => {
  const a = T("Step four is oxidative phosphorylation"), incl = T("This includes the electron transport chain and"), drop = T("N A D H and F A D H two drop off their electrons at"),
    move = T("As the electrons move from carrier"), grad = T("That builds a gradient."), back = T("Then the H plus flows back"), oxy = T("At the very end, oxygen"), forms = T("It takes the electrons, picks up"),
    total = T("Altogether, aerobic respiration"), vid = T("If you want the full story"), link = T("It's linked in the description");
  if (t >= vid) return (
    <g>
      <Cream id="vd" />
      <Write x={960} y={120} t={t} t0={vid} size={66} id="vdw" color={CH}>Want the full story?</Write>
      <g transform="translate(960 540) rotate(-2)">
        <rect x={-500} y={-290} width={1000} height={580} rx={20} fill="#fff" stroke={INK} strokeWidth={8} />
        <image href={staticFile("u3/etc_thumb.png")} x={-480} y={-270} width={960} height={540} preserveAspectRatio="xMidYMid slice" />
      </g>
      <Banner x={960} y={930} s={pop(t, link)} text="link in the description!" color="#E8504F" size={56} />
      <Corner t={t} id="vdh" />
    </g>
  );
  const els: React.ReactNode[] = [];
  const PATH: Pt[] = [[X.I - 120, 760], [X.I, 600], [X.I, 470], [X.III, 470], [X.IV, 470], [X.IV, 600], [X.IV + 140, 760]];
  if (t >= drop + 1) els.push(...loop(t, drop + 1, 1.2, 4, (v, j) => { const [x, y] = along(PATH, v); return <g key={`e${j}`} transform={`translate(${x} ${y})`} opacity={v > 0.95 ? 0 : 1}><Electron r={20} /></g>; }));
  if (t >= move) [X.I, X.III, X.IV].forEach((x, m) => els.push(...loop(t, move + m * 0.3, 1.2, 1.5, (v, j) => <g key={`p${m}${j}`} transform={`translate(${x + 100} ${700 - v * 450})`} opacity={v > 0.9 ? 0 : 1}><Hplus r={22} /></g>)));
  if (t >= back) els.push(...loop(t, back, 0.5, 1.4, (v, j) => <g key={`s${j}`} transform={`translate(${X.SYN - 30} ${250 + v * 600})`} opacity={v > 0.9 ? 0 : 1}><Hplus r={22} /></g>));
  if (t >= back + 1) els.push(...loop(t, back + 1, 0.8, 2, (v, j) => <g key={`a${j}`} transform={`translate(${X.SYN + 150 + v * 240} ${860 + v * 60})`}><AtpCoin r={34} /></g>));
  if (t >= forms) els.push(...loop(t, forms, 2, 3, (v, j) => <g key={`w${j}`} transform={`translate(${X.IV + 330 + v * 120} ${820 + v * 80}) scale(0.4)`}><H2O r={60} id={`oxW${j % 3}`} face="dots" /></g>));
  const nH = t < move ? 4 : Math.min(30, 4 + Math.floor((t - move) / 0.4));
  const bars = t >= total;
  return (
    <g>
      <rect width={1920} height={TOP} fill="#FFE9D0" /><rect y={BOT} width={1920} height={1080 - BOT} fill="#C9F0DA" />
      <Hand x={60} y={60} size={40} anchor="start">intermembrane space</Hand><Hand x={60} y={1050} size={40} anchor="start">matrix</Hand>
      {[...Array(nH)].map((_, i) => <g key={i} transform={`translate(${100 + ((i * 173) % 1300)} ${150 + ((i * 59) % 3) * 80})`}><Hplus r={22} /></g>)}
      <Bilayer top={TOP} bot={BOT} />
      {([[X.I, "#F7A6C4", "#C2507F", "I"], [X.III, "#C9A7F5", "#7E52C4", "III"], [X.IV, "#FFC27A", "#D9822B", "IV"]] as const).map(([x, b, l, n], i) =>
        <g key={n} transform={`translate(${x} 490) scale(${pop(t, incl + i * 0.3)})`}><Complex w={150} h={300} body={b} line={l} id={`ox${n}`} label={n} mood={{ mouth: t >= move ? "talk" : "smile", open: 0.4 }} /></g>)}
      {t >= back - 0.6 && <g transform={`translate(${X.SYN} 0) scale(${pop(t, back - 0.6)})`}><Synthase t={t} top={TOP} bot={BOT} spin={Math.floor(t / 0.125) * 25} id="oxSyn" /></g>}
      {t >= drop && <g transform={`translate(${X.I - 200} 830) scale(0.42)`}><Truck label="NADH" color="#F7A6C4" load={t < drop + 1 ? 2 : 0} t={t} /></g>}
      {t >= drop && <g transform={`translate(${X.I + 130} 950) scale(0.38)`}><Truck label="FADH₂" color="#C9A7F5" load={t < drop + 1.5 ? 2 : 0} t={t} /></g>}
      {t >= oxy && <g transform={`translate(${X.IV + 200} 800) scale(${pop(t, oxy)})`}><O2 r={50} id="oxO" mood={{ mouth: "talk", open: 0.5, look: [-0.6, -0.4] }} /></g>}
      {t >= a && t < drop && <Write x={960} y={300} t={t} t0={a} size={58} id="oxw">Step 4: oxidative phosphorylation</Write>}
      {t >= incl && t < drop && <Hand x={960} y={370} size={44}>= electron transport chain + chemiosmosis</Hand>}
      {t >= grad && t < back && <Banner x={960} y={330} s={pop(t, grad)} text="H⁺ gradient!" color="#3385FF" size={52} />}
      {t >= oxy && t < total && <HS x={X.IV + 220} y={680} size={40}>final electron acceptor</HS>}
      {els}
      {bars && <g>
        <rect x={160} y={140} width={1600} height={800} rx={30} fill="#FFFBF2" stroke={INK} strokeWidth={6} opacity={0.96} />
        <Hand x={960} y={230} size={58}>ATP per glucose</Hand>
        {([["glycolysis + Krebs", 0.13, "#DDD", "≈ 4"], ["oxidative phosphorylation", 0.87, "#FFD23F", "≈ 26–28"]] as const).map(([nm, v, col, lab], i) => {
          const k = steps(t, total + 0.5 + i, total + 1.5 + i, 4) * v;
          return <g key={nm} transform={`translate(260 ${400 + i * 200})`}>
            <Hand x={0} y={-40} size={44} anchor="start">{nm}</Hand>
            <rect x={0} y={-10} width={Math.max(1, 1100 * k)} height={80} rx={16} fill={col} stroke={INK} strokeWidth={5} />
            <Hand x={1100 * k + 30} y={32} size={48} anchor="start">{lab}</Hand>
          </g>;
        })}
        <Banner x={960} y={840} s={pop(t, total + 3)} text="TOTAL ≈ 30–32 ATP" color="#E8504F" size={56} />
      </g>}
    </g>
  );
};

/** prokaryotes + brown fat */
export const ShotProkBrown: S = ({ t }) => {
  const tip = T("Quick tip: in prokaryotes"), plasma = T("Their electron transport chain is in the plasma"), fav = T("And here's a related exam favorite"), dec = T("Some organisms decouple"),
    brown = T("In brown fat, H plus"), heat = T("That energy is released as heat"), thermo = T("That's an example of thermoregulation");
  if (t < fav) return (
    <g>
      <BG id="pk" c0="#F2FAFF" c1="#9FCDEB" />
      <Write x={960} y={110} t={t} t0={tip} size={66} id="pkw">Prokaryotes: NO mitochondria</Write>
      <g transform="translate(960 600)">
        <rect x={-460} y={-220} width={920} height={440} rx={220} fill="#C8F0D8" stroke={INK} strokeWidth={9} />
        <rect x={-436} y={-196} width={872} height={392} rx={196} fill="none" stroke="#FFC94D" strokeWidth={14} />
        <path d="M-200 -40 q60 -60 120 0 t120 0 t120 0" stroke="#5B37A8" strokeWidth={8} fill="none" />
        {t >= plasma && [...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return <g key={i} transform={`translate(${Math.cos(a) * 436} ${Math.sin(a) * 196})`}><rect x={-20} y={-28} width={40} height={56} rx={14} fill="#F7A6C4" stroke={INK} strokeWidth={4} /></g>; })}
      </g>
      {t >= plasma && <Note x={960} y={940} s={pop(t, plasma)} w={900} lines={["their ETC is in the PLASMA MEMBRANE"]} size={44} />}
      <Corner t={t} id="pkh" />
    </g>
  );
  const warm = t >= heat;
  return (
    <g>
      <BG id="bf" c0={warm ? "#FFF1E0" : "#EAF4FF"} c1={warm ? "#F5A86B" : "#93B9DE"} />
      <Write x={960} y={110} t={t} t0={fav} size={64} id="bfw">Exam favourite: DECOUPLING</Write>
      {t >= dec && <Hand x={960} y={200} size={46}>on purpose!</Hand>}
      {t >= brown && <g>
        <g transform="translate(560 640)">
          {warm && <Glow t={t} r={330} k={1} />}
          <g transform="scale(0.85)"><Bear t={t} glow={warm ? 1 : 0} /></g>
        </g>
        <g transform="translate(1340 690)">{warm && <Glow t={t} r={200} k={1} />}<Baby t={t} /></g>
        <Note x={1340} y={330} s={pop(t, brown + 0.5)} w={760} lines={["brown fat: H⁺ leaks back", "WITHOUT ATP synthase"]} size={40} />
      </g>}
      {warm && <g transform="translate(560 330)"><Heat t={t} n={4} /></g>}
      {warm && <Banner x={960} y={960} s={pop(t, thermo)} text="energy → HEAT = thermoregulation" color="#E8504F" size={50} />}
    </g>
  );
};

/** no oxygen: chain jams, NAD+ runs out; fermentation */
export const ShotNoO2: S = ({ t }) => {
  const a = T("So what happens when there's no oxygen"), stops = T("Without oxygen, the electron transport chain stops"), runs = T("That means N A D H can't drop"), even = T("And without N A D plus, even glycolysis");
  const jam = t >= stops;
  return (
    <g>
      <BG id="no" c0="#FFF3F0" c1="#F0A9A0" />
      <Write x={960} y={110} t={t} t0={a} size={68} id="now">No oxygen?</Write>
      {/* a road of trucks stuck before a closed gate */}
      <path d="M0 640 H1920" stroke="#8A8A8A" strokeWidth={180} />
      <path d="M0 640 H1920" stroke="#fff" strokeWidth={8} strokeDasharray="60 40" />
      {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${(jam ? 1300 - i * 300 : 300 + i * 300 + ((t * 120) % 300))} ${600 + (jam && Math.floor(t / 0.25) % 2 ? 3 : 0)}) scale(0.5)`}><Truck label="NADH" color="#F7A6C4" load={2} t={t} drive={jam ? 0 : t} /></g>)}
      <g transform="translate(1620 560)">
        <rect x={-20} y={-160} width={40} height={260} fill="#B5835A" stroke={INK} strokeWidth={5} />
        {jam && <g><circle cx={0} cy={-200} r={70} fill="#E8504F" stroke={INK} strokeWidth={6} /><Hand x={0} y={-196} size={40} color="#fff">STOP</Hand></g>}
        {!jam && <g transform="translate(0 -220)"><O2 r={50} id="noO" /></g>}
        {jam && <Hand x={0} y={160} size={40}>no O₂ = no final acceptor</Hand>}
      </g>
      {t >= runs && <g transform="translate(400 300)">
        <rect x={-140} y={-60} width={280} height={120} rx={20} fill="#fff" stroke={INK} strokeWidth={5} />
        <Hand x={0} y={4} size={44}>NAD⁺: {t >= runs + 3 ? "0" : t >= runs + 1.5 ? "1" : "3"}</Hand>
      </g>}
      {t >= even && <Note x={960} y={940} s={pop(t, even)} w={980} lines={["no NAD⁺ → even GLYCOLYSIS stops"]} size={46} />}
    </g>
  );
};

export const ShotFerment: S = ({ t }) => {
  const sol = T("The solution is fermentation"), noExtra = T("Fermentation doesn't make any extra"), job = T("Its job is to recycle"), two = T("There are two main types"),
    lac = T("In lactic acid fermentation"), mus = T("This happens in some bacteria"), alc = T("In alcohol fermentation"), yeast = T("This happens in yeast"), less = T("Two ATP is a lot less");
  if (t < two) {
    const spin = Math.floor(t / 0.25) * 20;
    return (
      <g>
        <Cream id="fe" />
        <Banner x={960} y={130} s={pop(t, sol)} text="FERMENTATION" color="#2F9E5B" size={72} />
        {t >= noExtra && t < job && <Hand x={960} y={300} size={56} color={CH}>no extra ATP...</Hand>}
        {t >= job && <g>
          <Hand x={960} y={260} size={52} color="#FFE14D">its job: NADH → NAD⁺ (recycle!)</Hand>
          <g transform="translate(960 640)">
            <circle r={210} fill="none" stroke={CH} strokeWidth={9} strokeDasharray="50 26" transform={`rotate(${spin})`} />
            <g transform="translate(-330 0)"><rect x={-100} y={-50} width={200} height={100} rx={20} fill="#FFE07A" stroke={INK} strokeWidth={5} /><Hand x={0} y={4} size={40}>glycolysis</Hand></g>
            <g transform="translate(330 0)"><rect x={-110} y={-50} width={220} height={100} rx={20} fill="#C9F0DA" stroke={INK} strokeWidth={5} /><Hand x={0} y={4} size={36}>fermentation</Hand></g>
            <g transform="translate(0 -210)"><rect x={-70} y={-34} width={140} height={68} rx={24} fill="#F7A6C4" stroke={INK} strokeWidth={4} /><Hand x={0} y={4} size={34}>NADH</Hand></g>
            <g transform="translate(0 210)"><rect x={-70} y={-34} width={140} height={68} rx={24} fill="#fff" stroke={INK} strokeWidth={4} /><Hand x={0} y={4} size={34}>NAD⁺</Hand></g>
            <g transform="translate(-330 -110)"><AtpCoin r={34} /></g><g transform="translate(-260 -120)"><AtpCoin r={34} /></g>
          </g>
        </g>}
        <Corner t={t} id="feh" />
      </g>
    );
  }
  return (
    <g>
      <BG id="fe2" c0="#FFFBF0" c1="#EBC79A" />
      <Write x={960} y={100} t={t} t0={two} size={66} id="fe2w">Two main types</Write>
      {t >= lac && <g transform="translate(500 0)">
        <Hand x={0} y={240} size={52}>LACTIC ACID</Hand>
        <g transform="translate(-120 380)"><Pyruvate r={50} /></g><Arr a={[-50, 380]} b={[60, 380]} bend={0} w={7} /><g transform="translate(150 380)"><rect x={-80} y={-40} width={160} height={80} rx={20} fill="#FFD2D2" stroke={INK} strokeWidth={5} /><Hand x={0} y={4} size={38}>lactate</Hand></g>
        {t >= mus && <g transform="translate(0 790)">
          <g transform="translate(-140 0)"><Person id="feP" s={0.5} skin="#F3D2B8" t={t} pose="shrug" mood={{ mouth: "shout", open: 0.5, lid: "sad" }} /><Hand x={0} y={60} size={36}>your muscles</Hand></g>
          <g transform="translate(160 -60)">{[0, 1, 2].map((i) => <rect key={i} x={-60 + i * 45} y={(i % 2) * 30} width={38} height={22} rx={11} fill="#B8E0A0" stroke={INK} strokeWidth={3} />)}<Hand x={0} y={120} size={36}>some bacteria</Hand></g>
        </g>}
      </g>}
      {t >= alc && <g transform="translate(1420 0)">
        <Hand x={0} y={240} size={52}>ALCOHOL</Hand>
        <g transform="translate(-140 380)"><Pyruvate r={50} /></g><Arr a={[-70, 380]} b={[30, 380]} bend={0} w={7} />
        <g transform="translate(120 380)"><rect x={-80} y={-40} width={160} height={80} rx={20} fill="#E0F0FF" stroke={INK} strokeWidth={5} /><Hand x={0} y={4} size={38}>ethanol</Hand></g>
        <g transform="translate(260 300)"><CO2 r={22} /></g>
        {t >= yeast && <g transform="translate(0 760)">
          <g transform="translate(-160 0)">{[0, 1, 2].map((i) => <ellipse key={i} cx={-30 + i * 40} cy={(i % 2) * 24} rx={30} ry={24} fill="#F2E2B5" stroke={INK} strokeWidth={4} />)}<Hand x={0} y={90} size={36}>yeast</Hand></g>
          <g transform={`translate(150 0) scale(${1 + steps(t, yeast + 0.5, yeast + 2.5, 4) * 0.35})`}><path d="M-110 40 C-120 -60 -40 -90 0 -90 C40 -90 120 -60 110 40 Z" fill="#E3A65B" stroke={INK} strokeWidth={6} /><path d="M-60 -40 q20 -20 40 0 M10 -50 q20 -20 40 0" stroke="#B5763A" strokeWidth={5} fill="none" /></g>
          <Hand x={150} y={100} size={36}>bread rises!</Hand>
        </g>}
      </g>}
      {t >= less && <Note x={960} y={560} s={pop(t, less)} w={560} lines={["2 ATP vs ~30", "...but better than 0!"]} size={44} />}
    </g>
  );
};
