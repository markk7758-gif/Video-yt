// Shared pieces for "AP Bio Unit 3 Review: Cellular Energy": cue lookup on the voiceover, the host, the enzyme
// character, chalk graphs and small molecule props. Same limited-animation rules as the ETC video: drawings cut in
// (no tweened fades), poses swap, motion steps on fours.
import React from "react";
import { INK } from "../etc/doodle";
import { Eyes, Mito, Mood, Mouth } from "../etc/faces";
import { Hand, blink } from "../etc/Teaser";
import cues from "./cues.json";
import talk from "./talk.json";

export { INK };
export const CH = "#F4F4EE"; // chalk
type Cue = { s: number; e: number; text: string };
const CU = cues as Cue[];

/** start time of the sentence containing `snip` (must match exactly one sentence); with `w`, the estimated start
 *  of that word inside it (by character position: sentences were timed from the audio, words are interpolated) */
export const T = (snip: string, w?: string): number => {
  const hits = CU.filter((c) => c.text.includes(snip));
  if (hits.length !== 1) throw new Error(`cue "${snip}": ${hits.length} matches`);
  const c = hits[0];
  if (!w) return c.s;
  const k = c.text.indexOf(w);
  if (k < 0) throw new Error(`word "${w}" not in "${c.text}"`);
  return c.s + ((c.e - c.s) * k) / c.text.length;
};
export const END = CU[CU.length - 1].e;

const TALK = talk as number[];
/** mouth swaps drawings ~3x a second (held poses), like the reference */
export const talkAt = (t: number) => ((TALK[Math.max(0, Math.min(TALK.length - 1, Math.round(Math.floor(t / 0.33) * 0.33 * 30)))] ?? 0) > 0.3 ? 0.6 : 0.1);
export const on = (t: number, t0: number) => (t >= t0 ? 1 : 0);
export const between = (t: number, a: number, b: number) => t >= a && t < b;
/** stepped progress 0..1 between a and b, `n` drawings (limited animation, no smooth tween) */
export const steps = (t: number, a: number, b: number, n = 6) => (t <= a ? 0 : t >= b ? 1 : Math.floor(((t - a) / (b - a)) * n) / n);

/** Mito the host, mouth on the voiceover */
export const Host: React.FC<{ x: number; y: number; s: number; t: number; id: string; mood?: Mood; armR?: number; armL?: number }> = ({ x, y, s, t, id, mood, armR = 0.3, armL = 0 }) => (
  <g transform={`translate(${x} ${y})`}><Mito s={s} id={id} armR={armR} armL={armL} mood={{ mouth: "talk", open: talkAt(t), look: [0.3, -0.2], blink: blink(t), ...mood }} /></g>
);
/** host in the bottom-right corner (keep content out of x>1600, y>820), swapping arm poses every ~3 s */
export const Corner: React.FC<{ t: number; id: string; mood?: Mood; left?: boolean }> = ({ t, id, mood, left }) => (
  <Host x={left ? 150 : 1790} y={1062} s={0.8} t={t} id={id} mood={{ look: [left ? 0.5 : -0.5, -0.3], ...mood }} armR={Math.floor(t / 3.1) % 2 ? 0.95 : 0.35} />
);

// ---------------------------------------------------------------- the enzyme character
/** purple blob with a wedge-shaped active site on its right. grip 0..1 closes the pocket (induced fit),
 *  bent 0..1 twists the pocket shut (noncompetitive inhibitor), melt 0..1 swaps in the denatured drawing. */
export const Enzyme: React.FC<{ id: string; grip?: number; bent?: number; melt?: number; mood?: Mood; body?: string; line?: string; name?: string }> =
  ({ id, grip = 0, bent = 0, melt = 0, mood = {}, body = "#BFA2F5", line = "#6B47B8", name }) => {
    if (melt > 0.5) {
      return (
        <g>
          <path d="M-170 120 C -190 40 -120 -40 -60 -60 C 0 -90 20 -20 70 -50 C 130 -90 190 -10 160 60 C 200 100 150 150 60 140 C 0 175 -60 130 -110 155 C -150 170 -175 150 -170 120 Z" fill={body} stroke={line} strokeWidth={8} />
          <path d="M-120 100 q20 -30 40 0 t40 0 t40 0 t40 0" fill="none" stroke={line} strokeWidth={6} strokeLinecap="round" />
          <g transform="translate(-20 20)"><Eyes r={30} id={id} skin={body} lid="sleepy" look={[0.6, 0.6]} /></g>
          <path d="M-40 75 q10 -10 20 0 t20 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    }
    const h0 = 64 - 20 * grip - 30 * bent, depth = 26 + 14 * grip + 50 * bent, skew = -40 * bent;
    const d = `M0 -150 C 92 -150 142 -108 143 ${-h0} L ${depth} ${skew} L 143 ${h0} C 142 108 92 150 0 150 C -96 150 -150 96 -150 0 C -150 -96 -96 -150 0 -150 Z`;
    return (
      <g>
        <ellipse cx={0} cy={168} rx={130} ry={16} fill="rgba(0,0,0,0.15)" />
        <path d={d} fill={body} stroke={line} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-95 -95 Q-60 -128 -15 -128" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.45} fill="none" />
        <g transform="translate(-48 -42)"><Eyes r={34} id={id} skin={body} lid={mood.lid} look={mood.look ?? [0.5, 0]} blink={mood.blink} /></g>
        <g transform="translate(-50 38)"><Mouth w={30} kind={mood.mouth ?? "smile"} open={mood.open} /></g>
        {name && <text x={-40} y={110} fontFamily="Hand" fontSize={40} textAnchor="middle" fill={INK}>{name}</text>}
      </g>
    );
  };
/** offset that docks a Wedge in an Enzyme's pocket */
export const DOCK = (grip = 0) => 26 + 14 * grip + 6;
/** substrate wedge (tip at the origin, pointing left); split 0..1 breaks it into two products */
export const Wedge: React.FC<{ color?: string; line?: string; split?: number; face?: boolean; angry?: boolean; id?: string; label?: string }> =
  ({ color = "#FFB84D", line = "#B86E00", split = 0, face = true, angry, id = "wg", label }) => {
    const top = "M0 0 L 100 -56 L 186 -56 Q 206 -56 206 -36 L 206 0 Z", bot = "M0 0 L 206 0 L 206 36 Q 206 56 186 56 L 100 56 Z";
    return (
      <g>
        <g transform={`translate(${split * 40} ${-split * 70}) rotate(${-split * 15})`}><path d={top} fill={color} stroke={line} strokeWidth={6} strokeLinejoin="round" /></g>
        <g transform={`translate(${split * 40} ${split * 70}) rotate(${split * 15})`}><path d={bot} fill={color} stroke={line} strokeWidth={6} strokeLinejoin="round" /></g>
        {split < 0.1 && face && <g transform="translate(140 -6)"><Eyes r={16} id={id} skin={color} lid={angry ? "angry" : undefined} look={[-0.6, 0]} /></g>}
        {split < 0.1 && face && <path d={angry ? "M128 26 q12 -8 24 0" : "M128 22 q12 10 24 0"} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
        {label && <text x={110} y={100} fontFamily="Hand" fontSize={40} textAnchor="middle" fill={INK}>{label}</text>}
      </g>
    );
  };

// ---------------------------------------------------------------- chalk graph
/** axes with origin at (x, y), size w x h; each curve f(u) -> 0..1 is drawn for u in [0, k] */
export const Graph: React.FC<{ x: number; y: number; w: number; h: number; xl: string; yl: string; curves: { f: (u: number) => number; k?: number; color?: string; dash?: boolean; w?: number }[]; color?: string; children?: React.ReactNode }> =
  ({ x, y, w, h, xl, yl, curves, color = CH, children }) => (
    <g transform={`translate(${x} ${y})`}>
      <g stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M0 ${-h - 20} V0 H${w + 20}`} />
        <path d={`M-14 ${-h - 2} L0 ${-h - 26} L14 ${-h - 2}`} /><path d={`M${w - 2} -14 L${w + 26} 0 L${w - 2} 14`} />
      </g>
      <Hand x={w / 2} y={52} size={44} color={color}>{xl}</Hand>
      <g transform={`translate(-44 ${-h / 2}) rotate(-90)`}><Hand x={0} y={0} size={44} color={color}>{yl}</Hand></g>
      {curves.map((c, i) => {
        const k = c.k ?? 1;
        if (k <= 0) return null;
        const n = Math.max(2, Math.round(80 * k));
        const pts = [...Array(n + 1)].map((_, j) => { const u = (j / n) * k; return `${(u * w).toFixed(1)} ${(-c.f(u) * h).toFixed(1)}`; });
        return <path key={i} d={`M${pts.join(" L")}`} fill="none" stroke={c.color ?? "#FFE14D"} strokeWidth={c.w ?? 9} strokeLinecap="round" strokeDasharray={c.dash ? "22 18" : undefined} />;
      })}
      {children}
    </g>
  );
export const bell = (u: number, mu: number, sd: number) => Math.exp(-(((u - mu) / sd) ** 2) / 2);

// ---------------------------------------------------------------- props
export const Sun: React.FC<{ r?: number; t: number; face?: boolean }> = ({ r = 90, t, face = true }) => (
  <g>
    {[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2 + (Math.floor(t / 0.5) % 2) * 0.13; return <path key={i} d={`M${Math.cos(a) * r * 1.2} ${Math.sin(a) * r * 1.2} L${Math.cos(a) * r * 1.6} ${Math.sin(a) * r * 1.6}`} stroke="#F2A900" strokeWidth={r * 0.13} strokeLinecap="round" />; })}
    <circle r={r} fill="#FFD93B" stroke={INK} strokeWidth={6} />
    {face && <><g transform={`translate(0 ${-r * 0.12})`}><Eyes r={r * 0.3} id="sunE" skin="#FFD93B" look={[0.2, 0.3]} /></g><path d={`M${-r * 0.25} ${r * 0.38} q${r * 0.25} ${r * 0.22} ${r * 0.5} 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" /></>}
  </g>
);
/** potted plant; droop 0..1 wilts it */
export const Plant: React.FC<{ droop?: number; s?: number }> = ({ droop = 0, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d={`M0 0 Q ${droop * 40} -120 ${droop * 90} ${-220 + droop * 90}`} stroke="#3F8F2A" strokeWidth={12} fill="none" strokeLinecap="round" />
    {[[-1, -80], [1, -130], [-1, -180]].map(([sd, y], i) => (
      <g key={i} transform={`translate(${droop * 50 * (y / -220)} ${y + droop * 40}) rotate(${sd * (-30 + droop * 80)})`}>
        <path d={`M0 0 Q ${sd * 50} -40 ${sd * 110} -10 Q ${sd * 50} 20 0 0 Z`} fill={droop > 0.5 ? "#B9B36A" : "#7CCB4E"} stroke="#2E6B1E" strokeWidth={5} />
      </g>))}
    <path d="M-70 0 H70 L52 110 H-52 Z" fill="#D9774A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-80} y={-14} width={160} height={28} rx={8} fill="#E88B5C" stroke={INK} strokeWidth={6} />
  </g>
);
/** ball-and-stick CO2 (grey C, red O) */
export const CO2: React.FC<{ r?: number; label?: boolean }> = ({ r = 26, label = true }) => (
  <g>
    <path d={`M${-r * 1.9} 0 H${r * 1.9}`} stroke={INK} strokeWidth={r * 0.35} />
    <circle cx={-r * 1.9} cy={0} r={r} fill="#FF7B7B" stroke={INK} strokeWidth={4} /><circle cx={r * 1.9} cy={0} r={r} fill="#FF7B7B" stroke={INK} strokeWidth={4} />
    <circle r={r * 1.1} fill="#8A8F99" stroke={INK} strokeWidth={4} />
    {label && <text y={r * 2.2} fontFamily="Hand" fontSize={r * 1.3} textAnchor="middle" dominantBaseline="middle" fill={INK}>CO₂</text>}
  </g>
);
/** glucose: yellow hexagon */
export const Glucose: React.FC<{ r?: number; label?: string; face?: boolean; id?: string }> = ({ r = 60, label = "glucose", face, id = "glu" }) => (
  <g>
    <path d={[...Array(6)].map((_, i) => `${i ? "L" : "M"}${(Math.cos((i / 6) * Math.PI * 2 + Math.PI / 6) * r).toFixed(1)} ${(Math.sin((i / 6) * Math.PI * 2 + Math.PI / 6) * r).toFixed(1)}`).join(" ") + " Z"} fill="#FFF07A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {face ? <><g transform={`translate(0 ${-r * 0.15})`}><Eyes r={r * 0.28} id={id} skin="#FFF07A" /></g><path d={`M${-r * 0.2} ${r * 0.32} q${r * 0.2} ${r * 0.18} ${r * 0.4} 0`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /></>
      : <text y={3} fontFamily="Hand" fontSize={r * 0.42} textAnchor="middle" dominantBaseline="middle" fill={INK}>{label}</text>}
  </g>
);
/** pyruvate: orange triangle */
export const Pyruvate: React.FC<{ r?: number; label?: string }> = ({ r = 44, label = "pyruvate" }) => (
  <g>
    <path d={`M0 ${-r} L${r * 0.95} ${r * 0.65} L${-r * 0.95} ${r * 0.65} Z`} fill="#FFB067" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {label && <text y={r * 1.25} fontFamily="Hand" fontSize={r * 0.62} textAnchor="middle" dominantBaseline="middle" fill={INK}>{label}</text>}
  </g>
);
/** wavy heat lines */
export const Heat: React.FC<{ t: number; n?: number; color?: string }> = ({ t, n = 3, color = "#FF6A3D" }) => (
  <g transform={`translate(0 ${-(Math.floor(t / 0.25) % 2) * 8})`}>
    {[...Array(n)].map((_, i) => <path key={i} d={`M${(i - (n - 1) / 2) * 44} 0 q14 -20 0 -40 t0 -40`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />)}
  </g>
);
/** a part title card on the chalkboard */
export const PartCard: React.FC<{ n: number; title: string; children?: React.ReactNode }> = ({ n, title, children }) => (
  <g>
    <rect width={1920} height={1080} fill="#617A57" />
    <rect x={9} y={9} width={1902} height={1062} fill="none" stroke="#694C41" strokeWidth={18} />
    <text x={960} y={330} fontFamily="Title" fontSize={92} fill="#FFE14D" textAnchor="middle" dominantBaseline="middle">PART {n}</text>
    <text x={960} y={470} fontFamily="Title" fontSize={150} fill={CH} textAnchor="middle" dominantBaseline="middle">{title}</text>
    <path d="M560 560 Q960 600 1360 556" stroke={CH} strokeWidth={8} fill="none" strokeLinecap="round" />
    <g transform="translate(960 790)">{children}</g>
  </g>
);
