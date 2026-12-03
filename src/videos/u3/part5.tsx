// Part 5: variation & fitness, the big picture, practice questions, end card
import React from "react";
import { pop } from "../etc/doodle";
import { H2O, Mito, O2 } from "../etc/faces";
import { Banner, BG, Check, Chloroplast, Cream, Mitobean, Note, Write } from "../etc/Full";
import { Arr, AtpCoin, Hand, blink } from "../etc/Teaser";
import { bell, CH, CO2, Corner, Glucose, Graph, Heat, Host, INK, on, PartCard, Plant, steps, Sun, T } from "./kit";

type S = React.FC<{ t: number }>;

export const ShotPart5: S = ({ t }) => (
  <PartCard n={5} title="Variation & Fitness"><g transform={`scale(${pop(t, T("Part five: variation") + 0.6) * 0.7})`}><Plant /></g></PartCard>
);

export const ShotVariation: S = ({ t }) => {
  const a = T("The last idea in this unit"), varm = T("Variation in molecules can help"), pig = T("For example, plants have several kinds"), each = T("Each pigment absorbs slightly"), more = T("Having a variety lets a plant"),
    sw = T("Another example: some organisms can switch"), both = T("Organisms that can do both"), varP = T("So more variety in molecules"), fit = T("And that's fitness");
  if (t < sw) {
    const curves = [{ f: (u: number) => 0.85 * (bell(u, 0.12, 0.06) + 0.8 * bell(u, 0.82, 0.05)), color: "#7CCB4E", k: on(t, T("For example, plants have several kinds", "chlorophyll a")) },
      { f: (u: number) => 0.8 * (bell(u, 0.22, 0.06) + 0.6 * bell(u, 0.72, 0.05)), color: "#B9E86A", k: on(t, T("For example, plants have several kinds", "chlorophyll b")) },
      { f: (u: number) => 0.75 * bell(u, 0.3, 0.09), color: "#FFA23D", k: on(t, T("For example, plants have several kinds", "carotenoids")) }];
    return (
      <g>
        <Cream id="va" />
        <Write x={960} y={100} t={t} t0={a} size={66} id="vaw" color={CH}>Energy + evolution</Write>
        {t >= varm && t < pig && <Note x={960} y={500} s={pop(t, varm)} w={980} lines={["VARIATION in molecules", "→ survive in different environments"]} size={52} />}
        {t >= pig && <g>
          {/* spectrum strip */}
          <defs><linearGradient id="spec" x1="0" x2="1"><stop offset="0" stopColor="#7B4FD1" /><stop offset="0.25" stopColor="#3385FF" /><stop offset="0.45" stopColor="#7CCB4E" /><stop offset="0.6" stopColor="#FFE14D" /><stop offset="0.8" stopColor="#F2A900" /><stop offset="1" stopColor="#E8504F" /></linearGradient></defs>
          <rect x={220} y={900} width={1000} height={40} fill="url(#spec)" stroke={INK} strokeWidth={4} />
          <Graph x={220} y={880} w={1000} h={600} xl="" yl="light absorbed" curves={curves} />
          {(["chlorophyll a", "chlorophyll b", "carotenoids"] as const).map((n, i) => curves[i].k > 0 && <Hand key={n} x={1300} y={340 + i * 80} size={46} color={curves[i].color} anchor="start">— {n}</Hand>)}
          {t >= each && t < more && <Hand x={1500} y={640} size={42} color={CH}>each absorbs different colours</Hand>}
          {t >= more && <Note x={1520} y={720} s={pop(t, more)} w={600} lines={["more of the spectrum", "+ protection from", "too much light"]} size={40} />}
        </g>}
      </g>
    );
  }
  return (
    <g>
      <BG id="va2" c0="#F3F9FF" c1="#A9CBEA" />
      <Write x={960} y={100} t={t} t0={sw} size={62} id="va2w">Switch: aerobic respiration ⇄ fermentation</Write>
      <g transform="translate(960 520)">
        <ellipse rx={220} ry={150} fill="#F2E2B5" stroke={INK} strokeWidth={7} />
        <g transform="translate(-50 -20)"><circle cx={-30} r={20} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={30} r={20} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={-26} cy={4} r={9} fill={INK} /><circle cx={34} cy={4} r={9} fill={INK} /></g>
        <path d="M-90 50 q40 30 80 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <Hand x={0} y={210} size={40}>yeast can do both</Hand>
      </g>
      {t >= both && <g>
        <g transform="translate(360 520)"><O2 r={70} id="vaO" /><Check x={0} y={150} s={0.7} ok /><Hand x={0} y={240} size={40}>oxygen: respiration</Hand></g>
        <g transform="translate(1560 520)"><circle r={70} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="14 12" /><Hand x={0} y={8} size={44}>no O₂</Hand><Check x={0} y={150} s={0.7} ok /><Hand x={0} y={240} size={40}>fermentation</Hand></g>
      </g>}
      {t >= varP && t < fit && <Note x={960} y={880} s={pop(t, varP)} w={1100} lines={["more variety = more ways to survive change"]} size={46} />}
      <Banner x={960} y={890} s={pop(t, fit)} text="that's FITNESS" color="#2F9E5B" size={72} />
    </g>
  );
};

/** the big cycle: sun -> chloroplast -> sugar + O2 -> mitochondrion -> CO2 + H2O -> back; ATP -> heat */
export const ShotTogether: S = ({ t }) => {
  const a = T("Let's put it all together"), ps = T("Photosynthesis takes light energy, carbon"), cr = T("Cellular respiration takes sugar"), prod = T("The products of one"), flow = T("Energy flows in as sunlight"),
    matter = T("Meanwhile, matter"), enz = T("And every single step is run by enzymes"), e1 = T("Energy flows."), e2 = T("Matter cycles."), e3 = T("Enzymes make it happen."), u3 = T("That's Unit 3.");
  if (t >= e1) return (
    <g>
      <Cream id="tg2" />
      {([[e1, "Energy flows."], [e2, "Matter cycles."], [e3, "Enzymes make it happen."]] as const).map(([t0, s], i) => t >= t0 && <text key={s} x={960} y={260 + i * 170} fontFamily="Title" fontSize={110} fill={["#FFE14D", "#7FD0FF", "#C9A7F5"][i]} textAnchor="middle">{s}</text>)}
      {t >= u3 && <Banner x={960} y={850} s={pop(t, u3)} text="That's Unit 3!" color="#E8504F" size={80} />}
      <Host x={250} y={1000} s={0.9} t={t} id="tg2h" armR={0.95} armL={t >= u3 ? 0.95 : 0} />
    </g>
  );
  const flowK = t >= flow ? steps(t, flow, flow + 6, 4) : 0;
  return (
    <g>
      <BG id="tg" c0="#FFFDF3" c1="#D7EAC0" />
      <Write x={960} y={80} t={t} t0={a} size={64} id="tgw">Let's put it all together</Write>
      <g transform="translate(200 260)"><Sun r={80} t={t} /></g>
      <g transform="translate(560 520) scale(0.75)"><Chloroplast /></g><Hand x={560} y={700} size={44}>photosynthesis</Hand>
      <g transform="translate(1380 520)"><Mitobean x={0} y={0} s={0.42} /></g><Hand x={1380} y={700} size={44}>cellular respiration</Hand>
      {t >= ps && <g>
        <Arr a={[290, 320]} b={[440, 420]} bend={0} w={8} color="#F2A900" />
        <g transform="translate(560 900)"><g transform="translate(-80 0)"><CO2 r={22} label={false} /></g><g transform="translate(60 0) scale(0.5)"><H2O r={60} id="tgW" face="dots" /></g></g>
        <Arr a={[560, 850]} b={[560, 740]} bend={0} w={7} />
      </g>}
      {t >= ps + 3 && <g>
        <path d="M820 420 Q960 330 1120 420" stroke={INK} strokeWidth={8} fill="none" /><Arr a={[1100, 408]} b={[1130, 428]} bend={0} w={8} />
        <g transform="translate(900 300)"><Glucose r={50} label="sugar" /></g><g transform="translate(1040 300) scale(0.6)"><O2 r={60} id="tgO" face={false} /></g>
      </g>}
      {t >= cr && <g>
        <path d="M1120 640 Q960 760 820 640" stroke={INK} strokeWidth={8} fill="none" /><Arr a={[840, 652]} b={[810, 632]} bend={0} w={8} />
        <g transform="translate(900 800)"><CO2 r={22} label={false} /></g><g transform="translate(1040 800) scale(0.45)"><H2O r={60} id="tgW2" face="dots" /></g>
        <g transform="translate(1620 520)"><AtpCoin r={60} /></g><Arr a={[1530, 520]} b={[1560, 520]} bend={0} w={7} />
      </g>}
      {t >= prod && t < flow && <Note x={960} y={990} s={pop(t, prod)} w={1100} lines={["products of one = starting materials of the other"]} size={42} />}
      {t >= flow && <g>
        <path d={`M200 180 ${["L560 420", "L1000 300", "L1620 470", "L1760 300"].slice(0, Math.max(1, Math.round(flowK * 4))).join(" ")}`} stroke="#E8504F" strokeWidth={10} fill="none" strokeDasharray="30 16" strokeLinecap="round" />
        {flowK >= 1 && <g transform="translate(1760 300)"><Heat t={t} n={3} /><Hand x={0} y={-150} size={40} color="#E8504F">lost as heat</Hand></g>}
        <Hand x={960} y={180} size={46} color="#E8504F">ENERGY flows (one way)</Hand>
      </g>}
      {t >= matter && <g>
        <circle cx={970} cy={540} r={230} fill="none" stroke="#3385FF" strokeWidth={9} strokeDasharray="28 18" transform={`rotate(${Math.floor(t / 0.25) * 10} 970 540)`} />
        <Hand x={960} y={1000} size={46} color="#3385FF">MATTER cycles (C, O...)</Hand>
      </g>}
      {t >= enz && [[560, 380], [1380, 380], [960, 540]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) scale(${0.22 * pop(t, enz + i * 0.3)})`}><EnzymeMini /></g>)}
    </g>
  );
};
const EnzymeMini: React.FC = () => (
  <g><path d="M0 -150 C 92 -150 142 -108 143 -64 L 26 0 L 143 64 C 142 108 92 150 0 150 C -96 150 -150 96 -150 0 C -150 -96 -96 -150 0 -150 Z" fill="#BFA2F5" stroke="#6B47B8" strokeWidth={10} />
    <circle cx={-80} cy={-40} r={26} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={-20} cy={-40} r={26} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={-74} cy={-36} r={11} fill={INK} /><circle cx={-14} cy={-36} r={11} fill={INK} /></g>
);

// ---------------------------------------------------------------- practice questions / answers
const QS: [string, string[], string, string[]][] = [
  ["Question one", ["Enzyme at max rate + a", "COMPETITIVE inhibitor.", "How do you speed it back up?"], "Answer one", ["Add MORE SUBSTRATE:", "it outcompetes the", "inhibitor for the active site"]],
  ["Question two", ["Water with traceable O atoms.", "Where does that O show up:", "sugar or O₂ gas?"], "Answer two", ["In the O₂ GAS:", "water is split in the", "light reactions"]],
  ["Question three", ["Fermentation makes no ATP", "of its own. Why do", "cells bother?"], "Answer three", ["It regenerates NAD⁺", "so glycolysis can keep", "making its 2 ATP"]],
  ["Question four", ["Enzyme heated way above", "optimal, then cooled.", "Still slow. Why?"], "Answer four", ["It was DENATURED:", "the active site lost its", "shape; cooling won't fix it"]],
];
export const ShotQuiz: S = ({ t }) => {
  const pause = T("Now pause the video"), ans = T("Answer one: Add more substrate");
  const answers = t >= ans;
  return (
    <g>
      <Cream id="qz" />
      <Write x={960} y={80} t={t} t0={pause} size={66} id="qzw" color={answers ? "#9BE06A" : "#FFE14D"}>{answers ? "Answers" : "Pause & try these!"}</Write>
      {!answers && t < T("Question one: An enzyme") && <g transform="translate(960 560)"><rect x={-110} y={-130} width={80} height={260} rx={16} fill={CH} /><rect x={30} y={-130} width={80} height={260} rx={16} fill={CH} /></g>}
      {QS.map(([q, ql, a, al], i) => {
        const t0 = answers ? T(`${a}:`) : t >= T("Question one: An enzyme") ? T(`${q}:`) : 1e9;
        const lines = answers ? al : ql;
        return <Note key={i} x={i % 2 ? 1430 : 490} y={i < 2 ? 340 : 740} s={pop(t, t0)} n={i + 1} w={820} lines={lines} size={40} r={i % 2 ? 1.2 : -1.2} />;
      })}
      {answers && QS.map((_, i) => t >= T(`${QS[i][2]}:`) + 0.5 && <Check key={i} x={(i % 2 ? 1430 : 490) + 360} y={(i < 2 ? 340 : 740) - 90} s={0.6} ok />)}
    </g>
  );
};

export const ShotEnd: S = ({ t }) => {
  const great = T("If you got all four"), back = T("If not, go back"), chap = T("The chapters are in the description"), luck = T("Good luck studying");
  return (
    <g>
      <BG id="ed" c0="#FFF6E6" c1="#F5C9A8" />
      {t < luck && <g>
        <Banner x={960} y={200} s={pop(t, great)} text="all four? you're in great shape!" color="#2F9E5B" size={54} />
        {t >= back && <Note x={960} y={430} s={pop(t, back)} w={900} lines={["missed one? rewatch that part", t >= chap ? "(chapters in the description)" : ""].filter(Boolean)} size={44} />}
        <Host x={960} y={1000} s={1} t={t} id="edh" armR={0.95} armL={0.3} />
      </g>}
      {t >= luck && <g>
        <text x={960} y={260} fontFamily="Title" fontSize={120} fill={INK} textAnchor="middle">Good luck studying!</text>
        <g transform="translate(960 900)"><Mito s={1.1} id="edM" armR={Math.floor(t / 0.33) % 2 ? 0.95 : 0.75} armL={0.2} mood={{ mouth: "smile", look: [0, -0.2], blink: blink(t) }} /></g>
        <Banner x={960} y={420} s={pop(t, luck + 1.6)} text="Keep asking why!" color="#E8504F" size={70} />
      </g>}
    </g>
  );
};
