// Intro + Part 1: enzymes
import React from "react";
import { lerp, pop } from "../etc/doodle";
import { Eyes, Person } from "../etc/faces";
import { Banner, BG, Check, Cream, HS, Note, Write } from "../etc/Full";
import { Arr, AtpCoin, Hand, Hplus, loop } from "../etc/Teaser";
import { bell, between, CH, Corner, DOCK, Enzyme, Graph, Heat, Host, INK, on, PartCard, Plant, steps, Sun, T, Wedge } from "./kit";

type S = React.FC<{ t: number }>;

// ---------------------------------------------------------------- intro
const TOPICS: [string, string, string, number, number, number][] = [
  ["enzymes", "#E6DAFF", "enzymes", 420, 430, -6], ["energy", "#FFF4B8", "energy", 1180, 360, 5],
  ["photosynthesis", "#DDF7CF", "photosynthesis", 600, 700, 4], ["cellular respiration", "#FFE0E0", "cellular respiration", 1320, 650, -4],
];
export const ShotHook: S = ({ t }) => {
  const b = T("It looks like a pile"), c = T("But really, it's all one story");
  if (t < b) return (
    <g>
      <Cream id="h0" />
      <text x={1060} y={330} fontFamily="Title" fontSize={110} fill="#FFE14D" textAnchor="middle">AP BIO UNIT 3</text>
      <text x={1060} y={500} fontFamily="Title" fontSize={150} fill={CH} textAnchor="middle">Cellular Energy</text>
      <path d="M640 560 Q1060 600 1480 552" stroke={CH} strokeWidth={8} fill="none" strokeLinecap="round" />
      <g transform={`translate(1060 760) scale(${pop(t, 1.2)})`}><Sun r={70} t={t} /></g>
      <Host x={300} y={900} s={0.95} t={t} id="hk0" armL={0.95} armR={0.2} mood={{ look: [0.7, -0.2] }} />
      <Hand x={360} y={470} size={60} color={CH}>psst...</Hand>
    </g>
  );
  const lined = t >= c;
  return (
    <g>
      <BG id="hk1" c0="#FFF6E6" c1="#F5C9A8" />
      {TOPICS.map(([w, fill, label, x, y, r], i) => {
        const t0 = T("It looks like a pile", w);
        const lx = 300 + i * 440, ly = 520;
        return <g key={w} transform={`translate(${lined ? lx : x} ${lined ? ly : y}) rotate(${lined ? 0 : r}) scale(${lined ? 1 : pop(t, t0)})`}>
          <rect x={-190} y={-70} width={380} height={140} rx={18} fill={fill} stroke={INK} strokeWidth={5} />
          <Hand x={0} y={4} size={label.length > 14 ? 40 : 54}>{label}</Hand>
        </g>;
      })}
      {lined && [0, 1, 2].map((i) => <Arr key={i} a={[300 + i * 440 + 195, 520]} b={[300 + (i + 1) * 440 - 195, 520]} k={1} bend={0} w={6} />)}
      {lined && <Banner x={960} y={270} s={pop(t, c + 0.4)} text="it's all ONE story" color="#E8504F" size={72} />}
      {lined && <Hand x={960} y={760} size={56} o={on(t, c + 1.2)}>...about ENERGY</Hand>}
      <Corner t={t} id="hk1h" mood={lined ? {} : { look: [-0.6, -0.5], mouth: "talk" }} />
    </g>
  );
};

export const ShotStory: S = ({ t }) => {
  const a = T("Every living thing needs energy"), b = T("This unit is about where"), c = T("If you understand that story"), d = T("At the end, there are practice");
  if (t < b) return (
    <g>
      <BG id="st0" c0="#E9FBFF" c1="#7EC6EE" />
      <Write x={960} y={130} t={t} t0={a} size={78} id="st0w">Every living thing needs energy</Write>
      <g transform="translate(420 850)"><Plant s={1.3} /></g>
      <g transform="translate(960 900)"><Person id="stP" s={0.9} skin="#F3D2B8" t={t} pose="wave" mood={{ mouth: "smile", look: [0.2, -0.4] }} /></g>
      <g transform="translate(1440 780) scale(0.55)"><Host x={0} y={0} s={1} t={t} id="stM" armR={0.9} armL={0.9} /></g>
      {[[420, 380], [960, 330], [1440, 380]].map(([x, y], i) => <path key={i} d="M0 -40 l-26 40 h20 l-12 38 l38 -50 h-20 l14 -28 z" transform={`translate(${x} ${y}) scale(1.3)`} fill="#FFD93B" stroke={INK} strokeWidth={4} opacity={on(t, a + 0.5 + i * 0.3)} />)}
    </g>
  );
  if (t < c) {
    const items: [string, string, string][] = [["comes from", "where energy", "comes from"], ["store", "how cells", "STORE it"], ["spend", "how cells", "SPEND it"]];
    return (
      <g>
        <Cream id="st1" />
        <Write x={960} y={130} t={t} t0={b} size={74} id="st1w" color={CH}>This unit is about...</Write>
        {items.map(([w, l1, l2], i) => (
          <Note key={w} x={380 + i * 580} y={560} s={pop(t, T("This unit is about where", w))} w={500} lines={[l1, l2]} size={52} r={i - 1}>
          </Note>
        ))}
        {[0, 1, 2].map((i) => {
          const s = pop(t, T("This unit is about where", items[i][0]) + 0.3);
          return s > 0 && <g key={i} transform={`translate(${380 + i * 580} 820) scale(${s})`}>
            {i === 0 ? <Sun r={60} t={t} /> : i === 1 ? <AtpCoin r={60} /> : <g transform="scale(0.5)"><Person id="stF" t={t} pose="shrug" skin="#F3D2B8" mood={{ mouth: "smile" }} /></g>}
          </g>;
        })}
        {[0, 1].map((i) => <Arr key={i} a={[640 + i * 580, 560]} b={[700 + i * 580, 560]} k={on(t, T("This unit is about where", items[i + 1][0]))} bend={0} w={7} color={CH} />)}
      </g>
    );
  }
  if (t < d) {
    const parts = ["Enzymes", "Cellular energy", "Photosynthesis", "Cellular respiration", "Variation & fitness"];
    const p0 = T("So let's go through it");
    return (
      <g>
        <BG id="st2" />
        <Host x={300} y={900} s={0.95} t={t} id="st2h" armR={t > p0 ? 0.95 : 0.4} mood={{ look: [0.6, -0.3] }} />
        <Write x={1100} y={140} t={t} t0={c} size={70} id="st2w">Understand the story = understand Unit 3</Write>
        {parts.map((p, i) => (
          <g key={p} transform={`translate(${1100} ${300 + i * 135}) scale(${pop(t, p0 + 0.3 + i * 0.35)})`}>
            <rect x={-360} y={-52} width={720} height={104} rx={20} fill="#fff" stroke={INK} strokeWidth={5} />
            <circle cx={-360} cy={0} r={38} fill="#FFE14D" stroke={INK} strokeWidth={5} />
            <Hand x={-360} y={2} size={46}>{String(i + 1)}</Hand>
            <Hand x={20} y={4} size={52}>{p}</Hand>
          </g>
        ))}
      </g>
    );
  }
  return (
    <g>
      <BG id="st3" c0="#FFFBE0" c1="#F2C94C" />
      <g transform={`translate(760 560) rotate(-4) scale(${pop(t, d + 0.2)})`}>
        <rect x={-230} y={-300} width={460} height={600} rx={24} fill="#B5835A" stroke={INK} strokeWidth={6} />
        <rect x={-195} y={-250} width={390} height={520} rx={10} fill="#fff" stroke={INK} strokeWidth={4} />
        <rect x={-80} y={-325} width={160} height={70} rx={14} fill="#BFC5CC" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(-140 ${-170 + i * 115})`}><rect x={-22} y={-22} width={44} height={44} rx={6} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M40 0 H300" stroke="#9AA" strokeWidth={8} strokeLinecap="round" /><Hand x={0} y={2} size={36}>?</Hand></g>)}
      </g>
      <Banner x={1340} y={420} s={pop(t, d + 0.8)} text="practice questions at the end!" color="#3385FF" size={52} />
      <Hand x={1340} y={560} size={52} o={on(t, T("At the end, there are practice", "test yourself"))}>stick around & test yourself</Hand>
      <Corner t={t} id="st3h" />
    </g>
  );
};

export const ShotPart1: S = () => (
  <PartCard n={1} title="Enzymes"><g transform="scale(0.55)"><Enzyme id="pc1" mood={{ mouth: "smile" }} /></g></PartCard>
);

// ---------------------------------------------------------------- why enzymes
export const ShotReactions: S = ({ t }) => {
  const a = T("Cells need to run thousands"), slow = T("Most of those reactions would happen"), enz = T("That's where enzymes come in"),
    cat = T("An enzyme is a biological catalyst"), used = T("A catalyst speeds up"), prot = T("Most enzymes are proteins");
  return (
    <g>
      <BG id="rx" c0="#F3FFF4" c1="#9ED9B0" />
      {/* a busy cell full of little reactions */}
      <g transform="translate(560 560)">
        <ellipse rx={440} ry={360} fill="#FFF4F4" stroke={INK} strokeWidth={7} />
        <ellipse cx={-90} cy={-30} rx={120} ry={95} fill="#E7D7FF" stroke={INK} strokeWidth={5} />
        {[...Array(18)].map((_, i) => {
          const x = Math.cos(i * 2.4) * (180 + (i % 4) * 55), y = Math.sin(i * 2.4) * (140 + (i % 3) * 50);
          const live = t < slow || t >= enz;
          const k = live ? (Math.floor(t / 0.25) + i) % 3 : 0;
          return <g key={i} transform={`translate(${x} ${y})`} opacity={on(t, a + 0.3 + (i % 6) * 0.15)}>
            <circle cx={-14} cy={0} r={12} fill="#FFB84D" stroke={INK} strokeWidth={3} /><circle cx={14} cy={0} r={12} fill="#7FD0FF" stroke={INK} strokeWidth={3} />
            {k === 1 && <path d="M-30 -24 l-10 -10 M30 -24 l10 -10 M0 -30 v-14" stroke="#F2A900" strokeWidth={5} strokeLinecap="round" />}
          </g>;
        })}
        {t >= slow && t < enz && <g transform="translate(130 250)">
          <path d="M-60 30 Q-60 -40 0 -40 Q60 -40 60 20 Q60 50 30 50 H-80 Q-100 50 -90 30 Z" fill="#C9A27A" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={0} r={34} fill="none" stroke={INK} strokeWidth={5} /><path d="M-80 40 q-30 0 -30 -30 q0 -20 20 -20" fill="#B8E0A0" stroke={INK} strokeWidth={5} />
          <Hand x={0} y={-90} size={46}>sloooow...</Hand>
        </g>}
        {t >= enz && <g transform={`translate(240 160) scale(${0.62 * pop(t, enz)})`}><Enzyme id="rxE" mood={{ mouth: "talk", open: 0.5 }} /></g>}
      </g>
      <Write x={1400} y={150} t={t} t0={a} size={62} id="rxw">1000s of reactions, FAST</Write>
      <Banner x={1400} y={300} s={pop(t, cat)} text="ENZYME = biological catalyst" color="#7B4FD1" size={50} />
      <Note x={1400} y={500} s={pop(t, used)} w={720} lines={["catalyst: speeds up a reaction", "without being USED UP"]} size={44} />
      <Note x={1400} y={740} s={pop(t, prot)} w={720} lines={["most are PROTEINS", "(a few are made of RNA)"]} size={44} />
      <Corner t={t} id="rxh" />
    </g>
  );
};

// ---------------------------------------------------------------- activation energy: the boulder
const hillY = (x: number, h: number) => lerp(760, 880, 1 / (1 + Math.exp(-(x - 980) / 120))) - h * Math.exp(-(((x - 980) / 230) ** 2));
export const ShotHill: S = ({ t }) => {
  const push = T("Every reaction needs a little push"), ae = T("That push is called the activation"), boulder = T("Think of it like pushing a boulder"),
    lower = T("An enzyme lowers that hill"), noAdd = T("It doesn't add energy"), faster = T("It just makes the starting push");
  const h = t >= lower ? 150 : 330;
  // the boulder rolls over in steps: before lower, over the tall hill; after `faster`, quickly over the low hill
  const run = t < lower ? steps(t, boulder + 1.5, boulder + 4.8, 10) : steps(t, faster + 0.8, faster + 2.4, 6);
  const bx = lerp(330, 1640, run), by = hillY(bx, h) - 62;
  const groundD = `M-20 1100 L-20 ${hillY(0, h)} ` + [...Array(97)].map((_, i) => `L${i * 20} ${hillY(i * 20, h).toFixed(1)}`).join(" ") + " L1940 1100 Z";
  const oldD = [...Array(97)].map((_, i) => `${i ? "L" : "M"}${i * 20} ${hillY(i * 20, 330).toFixed(1)}`).join(" ");
  return (
    <g>
      <BG id="hl" c0="#EAF8FF" c1="#8CC8F0" />
      <path d={groundD} fill="#8FD06A" stroke={INK} strokeWidth={6} />
      {t >= lower && <path d={oldD} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="20 16" opacity={0.5} />}
      {/* the boulder (+ a pusher while it's at the start) */}
      <g transform={`translate(${bx} ${by}) rotate(${run * 540})`}>
        <circle r={62} fill="#A7A39C" stroke={INK} strokeWidth={6} /><path d="M-30 -20 q10 -12 24 -4 M10 22 q14 -4 18 8" stroke="#6E6A64" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      {run < 0.05 && <g transform={`translate(${bx - 120} ${hillY(bx - 120, h) + 10})`}><Person id="hlP" s={0.42} skin="#F3D2B8" t={t} pose="point" mood={{ mouth: "flat", lid: "angry", look: [0.8, 0] }} step={Math.floor(t / 0.25) % 2} /></g>}
      {run > 0.95 && <Hand x={1700} y={hillY(1640, h) - 170} size={50}>wheee!</Hand>}
      <Write x={960} y={120} t={t} t0={push} size={68} id="hlw">Every reaction needs a little push</Write>
      {t >= ae && <g>
        <path d={`M980 ${hillY(330, h)} V${hillY(980, h) - 4}`} stroke="#E8504F" strokeWidth={8} strokeDasharray="4 14" strokeLinecap="round" />
        <Arr a={[980, hillY(330, h)]} b={[980, hillY(980, h) + 10]} bend={0} w={7} color="#E8504F" />
        <HS x={1290} y={hillY(980, h) - 30} size={50} color="#C0303C">activation energy</HS>
      </g>}
      {t >= lower && <g transform={`translate(560 ${hillY(560, h) - 120}) scale(${0.42 * pop(t, lower)})`}><Enzyme id="hlE" mood={{ mouth: "smile" }} /></g>}
      {t >= lower && <Banner x={960} y={250} s={pop(t, lower + 0.3)} text="an enzyme LOWERS the hill" color="#7B4FD1" size={56} />}
      {t >= noAdd && <Note x={1480} y={420} s={pop(t, noAdd)} w={560} lines={["it doesn't ADD energy"]} size={46}><Check x={0} y={0} s={0.6} /></Note>}
      {t >= faster && <Note x={480} y={420} s={pop(t, faster + 0.5)} w={600} lines={["smaller push", "= FASTER reaction"]} size={46} />}
      <Corner t={t} id="hlh" />
    </g>
  );
};

// ---------------------------------------------------------------- the energy diagram
const sig = (u: number) => 1 / (1 + Math.exp(-(u - 0.5) * 14));
const eCurve = (hump: number) => (u: number) => lerp(0.45, 0.2, sig(u)) + hump * Math.exp(-(((u - 0.5) / 0.12) ** 2));
export const ShotGraph: S = ({ t }) => {
  const a = T("This shows up on the exam as a graph"), axes = T("You'll see energy on the y-axis"), curve = T("There's a curve with a hump"), hump = T("The hump is the activation energy"),
    withE = T("With an enzyme, the hump is lower"), trap = T("But here's the trap"), overall = T("An enzyme does not change how much"), only = T("It only lowers the hump");
  const G = { x: 260, y: 900, w: 1100, h: 640 };
  const yOf = (v: number) => G.y - v * G.h, xOf = (u: number) => G.x + u * G.w;
  return (
    <g>
      <Cream id="gr" />
      <Write x={960} y={95} t={t} t0={a} size={66} id="grw" color={CH}>On the exam: the energy graph</Write>
      {t >= axes && <Graph {...G} xl="reaction progress →" yl="energy" curves={[
        { f: eCurve(0.5), k: t >= curve ? 1 : 0, color: "#FFE14D" },
        { f: eCurve(0.2), k: t >= withE ? 1 : 0, color: "#C9A7F5", dash: true },
      ]} />}
      {t >= hump && <g>
        <path d={`M${xOf(0.5)} ${yOf(0.45)} V${yOf(0.82)}`} stroke="#FF8A80" strokeWidth={7} strokeDasharray="6 12" strokeLinecap="round" />
        <Arr a={[xOf(0.5) + 40, yOf(0.45)]} b={[xOf(0.5) + 40, yOf(0.8)]} bend={0} w={6} color="#FF8A80" />
        <Hand x={xOf(0.5) + 70} y={yOf(0.88)} size={44} color="#FF8A80" anchor="start">activation energy (no enzyme)</Hand>
      </g>}
      {t >= withE && <g>
        <Arr a={[xOf(0.5) - 40, yOf(0.45)]} b={[xOf(0.5) - 40, yOf(0.52)]} bend={0} w={6} color="#C9A7F5" />
        <Hand x={xOf(0.5) - 70} y={yOf(0.62)} size={44} color="#C9A7F5" anchor="end">with enzyme: LOWER</Hand>
      </g>}
      {t >= trap && <g>
        <circle cx={xOf(0.08)} cy={yOf(0.45)} r={34} fill="none" stroke="#7FD0FF" strokeWidth={6} />
        <circle cx={xOf(0.93)} cy={yOf(0.2)} r={34} fill="none" stroke="#7FD0FF" strokeWidth={6} />
        <Hand x={xOf(0.08)} y={yOf(0.45) + 70} size={40} color="#7FD0FF">start</Hand>
        <Hand x={xOf(0.93)} y={yOf(0.2) + 70} size={40} color="#7FD0FF">end</Hand>
      </g>}
      {t >= overall && <g>
        <path d={`M${xOf(1.02)} ${yOf(0.45)} H${xOf(1.1)} M${xOf(1.02)} ${yOf(0.2)} H${xOf(1.1)}`} stroke={CH} strokeWidth={5} strokeDasharray="10 10" />
        <Arr a={[xOf(1.08), yOf(0.45)]} b={[xOf(1.08), yOf(0.2)]} bend={0} w={6} color={CH} />
      </g>}
      <Note x={1600} y={470} s={pop(t, overall + 0.4)} w={520} lines={["overall energy change:", "the SAME"]} size={44} />
      <Banner x={1600} y={700} s={pop(t, only)} text="it ONLY lowers the hump" color="#E8504F" size={46} />
      <Corner t={t} id="grh" />
    </g>
  );
};

// ---------------------------------------------------------------- active site, substrate, induced fit
export const ShotActive: S = ({ t }) => {
  const how = T("Now, how does an enzyme work"), site = T("Each enzyme has a pocket"), sub = T("The molecule that fits into that active site"), match = T("The active site's shape and chemistry"),
    binds = T("When the substrate binds"), induced = T("That's called induced fit"), then = T("Then the reaction happens"), same = T("Same enzyme, over and over");
  const E: [number, number] = [760, 560];
  const docked = t >= binds, grip = t >= induced - 0.6 ? 1 : 0;
  const split = t >= then + 1 ? 1 : 0;
  // substrate: floats in during `sub`, docks at `binds`
  const sx = docked ? E[0] + DOCK(grip) : lerp(1500, 1180, steps(t, sub + 0.4, sub + 2, 4));
  const loopK = t >= same ? ((t - same) % 1.6) / 1.6 : -1;
  return (
    <g>
      <BG id="ac" c0="#FBF6FF" c1="#C9B4F0" />
      <Write x={960} y={110} t={t} t0={how} size={68} id="acw">How does an enzyme work?</Write>
      <g transform={`translate(${E[0]} ${E[1]})`}><Enzyme id="acE" grip={grip && !split ? 1 : 0} mood={{ mouth: split ? "smile" : "talk", open: talkPulse(t) }} /></g>
      {t >= site && <g><Arr a={[900, 320]} b={[E[0] + 70, E[1] - 30]} bend={-0.2} w={6} /><HS x={880} y={290} size={50} color="#5B37A8">active site</HS></g>}
      {t >= sub && t < same && <g transform={`translate(${sx + (split ? 80 : 0)} ${E[1]})`}><Wedge id="acS" split={split} /></g>}
      {t >= sub && t < binds && <Hand x={sx + 110} y={E[1] + 110} size={48}>substrate</Hand>}
      {t >= match && t < binds && <g transform="translate(1500 860)">
        <rect x={-70} y={-70} width={140} height={140} rx={16} fill="#8FD3E8" stroke={INK} strokeWidth={6} /><g transform="translate(0 -10)"><Eyes r={18} id="acQ" skin="#8FD3E8" lid="sad" /></g>
        <Check x={130} y={-60} s={0.6} /><Hand x={0} y={120} size={40}>wrong shape</Hand>
      </g>}
      <Note x={1500} y={330} s={t < binds ? pop(t, match + 0.6) : 0} w={620} lines={["shape + chemistry MATCH", "→ enzymes are SPECIFIC"]} size={42} />
      <Banner x={1450} y={330} s={between(t, induced, then) ? pop(t, induced) : 0} text="INDUCED FIT" color="#7B4FD1" size={64} />
      {t >= induced && t < then && <Hand x={1450} y={450} size={44}>the enzyme shifts to grip tighter</Hand>}
      {t >= then && t < same && <g><Hand x={1450} y={330} size={50}>products released...</Hand><Hand x={1450} y={410} size={50} o={on(t, then + 2.5)}>enzyme ready again!</Hand></g>}
      {loopK >= 0 && <g>
        <g transform={`translate(${loopK < 0.4 ? lerp(1500, E[0] + DOCK(), loopK / 0.4) : E[0] + DOCK() + (loopK > 0.7 ? 80 : 0)} ${E[1]})`}><Wedge id="acL" split={loopK > 0.7 ? 1 : 0} /></g>
        <Banner x={1450} y={300} s={1} text="same enzyme, over & over" color="#2F9E5B" size={50} />
        <Hand x={1450} y={420} size={60}>×{1 + Math.floor((t - same) / 1.6)}</Hand>
      </g>}
      <Corner t={t} id="ach" />
    </g>
  );
};
const talkPulse = (t: number) => (Math.floor(t / 0.33) % 2 ? 0.5 : 0.15);

/** what changes an enzyme's shape: the four things coming up */
export const ShotEnv: S = ({ t }) => {
  const a = T("Since an enzyme's job depends on its shape"), env = T("And that brings us to the environment");
  const icons: [string, React.ReactNode][] = [
    ["temperature", <g><rect x={-16} y={-90} width={32} height={140} rx={16} fill="#fff" stroke={INK} strokeWidth={5} /><rect x={-7} y={-30} width={14} height={80} fill="#E8504F" /><circle cx={0} cy={70} r={30} fill="#E8504F" stroke={INK} strokeWidth={5} /></g>],
    ["pH", <g><rect x={-30} y={-90} width={60} height={180} rx={8} fill="#fff" stroke={INK} strokeWidth={5} />{["#E8504F", "#FFB84D", "#9BE06A", "#3385FF"].map((c, i) => <rect key={c} x={-24} y={-84 + i * 44} width={48} height={40} fill={c} />)}</g>],
    ["substrate", <g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${-60 + i * 30} ${-30 + i * 30}) scale(0.4)`}><Wedge face={false} /></g>)}</g>],
    ["inhibitors", <g><circle r={60} fill="#FF8A80" stroke={INK} strokeWidth={5} /><path d="M-30 -30 L30 30 M30 -30 L-30 30" stroke={INK} strokeWidth={10} strokeLinecap="round" /></g>],
  ];
  return (
    <g>
      <Cream id="en" />
      <Write x={960} y={140} t={t} t0={a} size={64} id="enw" color={CH}>Change the SHAPE → change how well it works</Write>
      <g transform="translate(960 420) scale(0.7)"><Enzyme id="enE" bent={Math.floor(t / 0.5) % 2 ? 0.3 : 0} /></g>
      {icons.map(([lab, ic], i) => <g key={lab} transform={`translate(${330 + i * 420} 820) scale(${pop(t, env + 0.3 + i * 0.3)})`}>{ic}<Hand x={0} y={150} size={46} color={CH}>{lab}</Hand></g>)}
    </g>
  );
};

// ---------------------------------------------------------------- temperature
export const ShotTemp: S = ({ t }) => {
  const a = T("Let's start with temperature"), up = T("As temperature goes up"), point = T("But only to a point"), opt = T("Each enzyme has an optimal temperature"), hot = T("Go too hot"),
    loses = T("The active site loses its shape"), den = T("That's called denaturation"), graph = T("On a graph, this looks like"), mist = T("And here's a common mistake"),
    cold = T("Cold temperatures slow an enzyme down"), warm = T("Warm it back up");
  const f = (u: number) => (u < 0.62 ? 0.08 + 0.85 * (u / 0.62) ** 1.6 : 0.93 * Math.exp(-(((u - 0.62) / 0.12) ** 2)));
  const k = t < up ? 0 : t < point ? 0.45 : t < hot ? 0.62 : t < graph ? 0.8 : 1;
  const cool = t >= mist;
  const state = cool ? (t >= warm ? "warm" : "cold") : t >= hot ? "hot" : "ok";
  return (
    <g>
      <Cream id="tp" />
      <Write x={960} y={95} t={t} t0={a} size={70} id="tpw" color={CH}>Temperature</Write>
      <Graph x={180} y={880} w={820} h={620} xl="temperature →" yl="reaction rate" curves={[{ f, k, color: "#FFE14D" }]}>
        {t >= opt && <g><path d={`M${0.62 * 820} 0 V${-0.93 * 620}`} stroke="#7FD0FF" strokeWidth={5} strokeDasharray="12 12" /><Hand x={0.62 * 820} y={-0.93 * 620 - 40} size={40} color="#7FD0FF">optimal</Hand></g>}
        {t >= den && <Hand x={0.86 * 820} y={-0.45 * 620} size={38} color="#FF8A80" anchor="start">denatured!</Hand>}
        {cool && <g><circle cx={0.15 * 820} cy={-f(0.15) * 620} r={22} fill="none" stroke="#7FD0FF" strokeWidth={6} /><Hand x={0.15 * 820} y={-f(0.15) * 620 - 50} size={38} color="#7FD0FF">cold: just slow</Hand></g>}
      </Graph>
      <g transform="translate(1420 520)">
        {state === "hot" && <g transform="translate(0 -250)"><Heat t={t} n={5} /></g>}
        {state === "cold" && [...Array(6)].map((_, i) => <g key={i} transform={`translate(${-230 + i * 92} ${-250 + (i % 2) * 40})`} stroke="#BFE9FA" strokeWidth={5} strokeLinecap="round"><path d="M0 -22 V22 M-19 -11 L19 11 M-19 11 L19 -11" /></g>)}
        <g transform={`translate(${state === "cold" && Math.floor(t / 0.2) % 2 ? 6 : 0} 0) scale(0.95)`}>
          <Enzyme id="tpE" melt={state === "hot" && t >= loses ? 1 : 0} mood={state === "cold" ? { mouth: "flat", lid: "sad" } : state === "hot" ? { mouth: "shout", open: 0.7 } : { mouth: "smile" }} body={state === "cold" ? "#C6C8F7" : undefined} />
        </g>
        {t >= up && t < hot && [...Array(6)].map((_, i) => <g key={i} transform={`translate(${-260 + ((i * 97 + Math.floor(t / 0.25) * 60) % 520)} ${210 + (i % 3) * 40})`}><circle r={12} fill="#FFB84D" stroke={INK} strokeWidth={3} /><path d="M-20 0 h-40" stroke={CH} strokeWidth={4} strokeLinecap="round" /></g>)}
      </g>
      <Banner x={1420} y={830} s={between(t, den, mist) ? pop(t, den) : 0} text="DENATURATION" color="#E8504F" size={62} />
      <Note x={1420} y={850} s={cool ? pop(t, cold + 0.3) : 0} w={760} lines={t >= warm ? ["warm it back up →", "it works again!"] : ["cold = SLOWER,", "NOT denatured"]} size={46} />
      {state === "warm" && <g transform="translate(1720 260)"><Sun r={50} t={t} face={false} /></g>}
      {t >= mist && t < cold && <Hand x={1420} y={200} size={56} color="#FFE14D">common mistake!</Hand>}
    </g>
  );
};

// ---------------------------------------------------------------- pH
export const ShotPH: S = ({ t }) => {
  const a = T("pH works in a similar way"), opt = T("Each enzyme has an optimal pH"), toomuch = T("Too much H plus"), pep = T("For example, pepsin"), intest = T("Enzymes in your small intestine");
  return (
    <g>
      <Cream id="ph" />
      <Write x={960} y={95} t={t} t0={a} size={70} id="phw" color={CH}>pH</Write>
      <Graph x={180} y={880} w={1000} h={600} xl="pH →   0 . . . . . 7 . . . . . 14" yl="reaction rate" curves={[
        { f: (u) => 0.9 * bell(u, 2 / 14, 0.06), k: t >= pep ? 1 : 0, color: "#FF8A80" },
        { f: (u) => 0.9 * bell(u, 8 / 14, 0.07), k: t >= intest ? 1 : 0, color: "#9BE06A" },
      ]}>
        {t >= pep && <Hand x={60} y={-0.9 * 600 - 40} size={42} color="#FF8A80" anchor="start">pepsin (stomach) ≈ 2</Hand>}
        {t >= intest && <Hand x={(8 / 14) * 1000} y={-0.9 * 600 - 40} size={42} color="#9BE06A">small intestine ≈ 8</Hand>}
      </Graph>
      <g transform="translate(1520 470)">
        <g transform="scale(0.8)"><Enzyme id="phE" bent={t >= toomuch && t < pep ? 0.6 : 0} mood={t >= toomuch && t < pep ? { mouth: "shout", open: 0.6 } : { mouth: "smile" }} /></g>
        {t >= toomuch && t < pep && [...Array(9)].map((_, i) => <g key={i} transform={`translate(${Math.cos(i * 0.7) * 230} ${Math.sin(i * 0.7) * 190})`}><Hplus r={26} /></g>)}
      </g>
      <Note x={1520} y={830} s={pop(t, opt)} w={600} lines={t >= toomuch ? ["too much or too little H⁺", "disrupts its bonds"] : ["each enzyme has", "an OPTIMAL pH"]} size={42} />
    </g>
  );
};

// ---------------------------------------------------------------- substrate concentration
export const ShotSubstrate: S = ({ t }) => {
  const a = T("What about substrate concentration"), more = T("Adding more substrate speeds up"), busy = T("But eventually, every active site"), sat = T("The enzymes are saturated"),
    lev = T("After that, adding more substrate"), moreE = T("If you want to go faster at that point");
  const f = (u: number) => 0.85 * (1 - Math.exp(-u * 4.5)), k = t < more ? 0 : t < busy ? 0.35 : t < lev ? 0.6 : 1;
  const nE = t >= moreE ? 4 : 3, nS = t < more ? 1 : t < busy ? 2 : 6;
  return (
    <g>
      <Cream id="sb" />
      <Write x={960} y={95} t={t} t0={a} size={66} id="sbw" color={CH}>Substrate concentration</Write>
      <Graph x={180} y={880} w={820} h={620} xl="substrate concentration →" yl="reaction rate" curves={[{ f, k, color: "#FFE14D" },
        { f: (u) => Math.min(0.95, 1.25 * f(u)), k: t >= moreE ? 1 : 0, color: "#C9A7F5", dash: true }]}>
        {t >= lev && <Hand x={620} y={-0.85 * 620 + 60} size={40} color={CH}>levels off</Hand>}
        {t >= moreE && <Hand x={620} y={-0.95 * 620 - 40} size={40} color="#C9A7F5">+ more enzyme</Hand>}
      </Graph>
      {[...Array(nE)].map((_, i) => {
        const x = 1180 + (i % 2) * 330, y = 330 + Math.floor(i / 2) * 330, full = i < Math.min(nE, nS);
        return <g key={i} transform={`translate(${x} ${y}) scale(${0.5 * (i === 3 ? pop(t, moreE) : 1)})`}>
          <Enzyme id={`sbE${i}`} grip={full ? 1 : 0} mood={{ mouth: full && t >= busy ? "flat" : "smile", lid: full && t >= busy ? "flat" : undefined }} />
          {full && <g transform={`translate(${DOCK(1)} 0)`}><Wedge id={`sbS${i}`} /></g>}
        </g>;
      })}
      {t >= busy && [...Array(5)].map((_, i) => <g key={i} transform={`translate(${1120 + i * 120} ${940 - (i % 2) * 30}) scale(0.35)`}><Wedge id={`sbQ${i}`} /></g>)}
      <Banner x={1400} y={170} s={between(t, sat, moreE) ? pop(t, sat) : 0} text="SATURATED: every site busy" color="#E8504F" size={46} />
    </g>
  );
};

// ---------------------------------------------------------------- inhibitors
export const ShotInhib: S = ({ t }) => {
  const a = T("Next up: inhibitors"), slow = T("These are molecules that slow"), comp = T("A competitive inhibitor looks"), blocks = T("It binds to the active site and blocks"),
    park = T("It's competing for the same parking spot"), good = T("The good news"), lots = T("If you add lots of substrate"),
    non = T("A noncompetitive inhibitor binds"), changes = T("That changes the enzyme's shape, so"), noFix = T("Since it isn't competing");
  const L: [number, number] = [520, 560], R: [number, number] = [1400, 560];
  const outcompete = t >= lots;
  return (
    <g>
      <BG id="ih" c0="#FFF8F2" c1="#F4B9A6" />
      <Write x={960} y={95} t={t} t0={a} size={70} id="ihw">Inhibitors: slow enzymes down</Write>
      {t >= comp && <g>
        <Hand x={L[0]} y={220} size={56}>COMPETITIVE</Hand>
        <g transform={`translate(${L[0] - 90} ${L[1]}) scale(0.8)`}>
          <Enzyme id="ihE1" grip={t >= blocks ? 1 : 0} mood={{ mouth: outcompete ? "smile" : "frown" }} />
          {t >= blocks && <g transform={`translate(${outcompete ? DOCK(1) : DOCK(1)} 0)`}><Wedge id="ihI1" color={outcompete ? "#FFB84D" : "#FF6B81"} line={outcompete ? "#B86E00" : "#A3243A"} angry={!outcompete} /></g>}
          {t < blocks && <g transform="translate(240 -60)"><Wedge id="ihI0" color="#FF6B81" line="#A3243A" angry /></g>}
        </g>
        {t >= blocks && !outcompete && <g transform={`translate(${L[0] + 260} ${L[1] + 200}) scale(0.5)`}><Wedge id="ihS1" /><Check x={120} y={-120} s={1} /></g>}
        {t >= park && t < lots && <g transform={`translate(${L[0] - 330} 380)`}><rect x={-45} y={-45} width={90} height={90} rx={14} fill="#3385FF" stroke={INK} strokeWidth={5} /><Hand x={0} y={4} size={64} color="#fff">P</Hand><Hand x={0} y={90} size={36}>same spot!</Hand></g>}
        {outcompete && [...Array(7)].map((_, i) => <g key={i} transform={`translate(${L[0] + 120 + (i % 4) * 70} ${L[1] + 150 + Math.floor(i / 4) * 80}) scale(0.34)`}><Wedge id={`ihL${i}`} /></g>)}
        {outcompete && <g transform={`translate(${L[0] - 330} ${L[1] + 130}) scale(0.4) rotate(40)`}><Wedge id="ihOut" color="#FF6B81" line="#A3243A" angry /></g>}
        <Note x={L[0]} y={930} s={pop(t, good)} w={700} lines={["lots of substrate can", "OUTCOMPETE it"]} size={42} />
      </g>}
      {t >= non && <g>
        <Hand x={R[0]} y={220} size={56}>NONCOMPETITIVE</Hand>
        <g transform={`translate(${R[0] - 90} ${R[1]}) scale(0.8)`}>
          <Enzyme id="ihE2" bent={t >= changes ? 1 : 0} mood={{ mouth: t >= changes ? "frown" : "smile" }} />
          <g transform="translate(-40 170)"><circle r={42} fill="#FF6B81" stroke="#A3243A" strokeWidth={6} />{[...Array(8)].map((_, i) => <path key={i} d="M0 -42 L0 -62" stroke="#A3243A" strokeWidth={6} transform={`rotate(${i * 45})`} />)}</g>
          {t >= changes && <g transform="translate(250 30) rotate(20)"><Wedge id="ihS2" /></g>}
        </g>
        <Arr a={[R[0] - 330, R[1] + 215]} b={[R[0] - 170, R[1] + 170]} bend={0.2} w={5} />
        <HS x={R[0] - 330} y={R[1] + 250} size={40}>allosteric site</HS>
        <Note x={R[0]} y={930} s={pop(t, noFix)} w={700} lines={["more substrate", "does NOT fix it"]} size={42}><Check x={0} y={0} s={0.55} /></Note>
      </g>}
      {t >= slow && t < comp && <g transform="translate(960 560) scale(0.9)"><Enzyme id="ihE0" mood={{ mouth: "frown", lid: "sad" }} /><g transform="translate(-40 -230)"><Hand x={0} y={0} size={60}>zzz... slower</Hand></g></g>}
    </g>
  );
};

// ---------------------------------------------------------------- cofactors & coenzymes
export const ShotHelpers: S = ({ t }) => {
  const a = T("Some enzymes also need helpers"), co = T("Inorganic helpers, like metal ions"), coe = T("Organic helpers, like many vitamins");
  return (
    <g>
      <BG id="hp" c0="#F2FFF6" c1="#9FD9B8" />
      <Write x={960} y={110} t={t} t0={a} size={70} id="hpw">Some enzymes need helpers</Write>
      <g transform="translate(960 560) scale(0.85)"><Enzyme id="hpE" mood={{ mouth: "smile" }} /></g>
      {t >= co && <g transform={`translate(470 520) scale(${pop(t, co)})`}>
        <circle r={80} fill="#C9CED6" stroke={INK} strokeWidth={6} /><ellipse cx={-25} cy={-30} rx={26} ry={14} fill="#fff" opacity={0.7} />
        <Hand x={0} y={6} size={56}>Mg²⁺</Hand>
        <Hand x={0} y={150} size={50}>COFACTOR</Hand><Hand x={0} y={205} size={40}>inorganic (metal ions)</Hand>
      </g>}
      {t >= coe && <g transform={`translate(1450 520) scale(${pop(t, coe)}) rotate(-20)`}>
        <rect x={-110} y={-50} width={220} height={100} rx={50} fill="#FFB84D" stroke={INK} strokeWidth={6} /><path d="M0 -50 V50" stroke={INK} strokeWidth={5} /><rect x={0} y={-50} width={110} height={100} rx={0} fill="#FFE07A" opacity={0.0} />
        <g transform="rotate(20)"><Hand x={0} y={150} size={50}>COENZYME</Hand><Hand x={0} y={205} size={40}>organic (many vitamins)</Hand></g>
      </g>}
      <Corner t={t} id="hph" />
    </g>
  );
};
