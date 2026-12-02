// Character construction matched to the reference explainer (studied frame by frame):
// - eyes: two big white circles that OVERLAP, high on the head and poking past its outline; small black pupils
//   (can look different ways); no eyebrows - moods come from an eyelid line cutting the top of the eye
// - mouth: small and low, an open "D"/cat-mouth with dark-red inside and a pink tongue (optional single tooth)
// - blob hosts: tall soft body flared at the base, nub arms growing out of the outline, outline = darker shade of
//   the body colour (union-outline: all strokes first, then all fills), glossy spot, soft ground shadow
// - people: big pale round head, oversized overlapping eyes on the facing side, tiny mouth, capsule body,
//   thick black stick limbs without hands or feet
import React from "react";

export const INK = "#111";
export type Lid = "none" | "flat" | "angry" | "sad" | "sleepy";

/** one eye with optional eyelid cut, in its own clip */
const Eye: React.FC<{ cx: number; cy: number; r: number; look: [number, number]; lid: Lid; side: -1 | 1; skin: string; lw: number; id: string }> = ({ cx, cy, r, look, lid, side, skin, lw, id }) => {
  // lid line from the inner edge (towards the other eye) to the outer edge, y relative to the eye centre
  const [yi, yo] = { none: [-2, -2], flat: [-0.15, -0.15], sleepy: [0.2, 0.2], angry: [0.05, -0.6], sad: [-0.6, 0.05] }[lid].map((v) => cy + v * r);
  const xi = cx - side * r * 1.2, xo = cx + side * r * 1.2;
  const lidPath = `M${xi} ${yi} L${xo} ${yo} L${xo} ${cy - r * 1.5} L${xi} ${cy - r * 1.5} Z`;
  const lidLine = `M${xi} ${yi} L${xo} ${yo}`;
  return (
    <g>
      <clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath>
      <circle cx={cx} cy={cy} r={r} fill="#fff" />
      <circle cx={cx + look[0] * r * 0.5} cy={cy + look[1] * r * 0.5} r={r * 0.3} fill={INK} />
      <circle cx={cx + look[0] * r * 0.5 + r * 0.1} cy={cy + look[1] * r * 0.5 - r * 0.1} r={r * 0.09} fill="#fff" />
      {lid !== "none" && <g clipPath={`url(#${id})`}><path d={lidPath} fill={skin} /><path d={lidLine} stroke={INK} strokeWidth={lw} strokeLinecap="round" /></g>}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={lw} />
    </g>
  );
};

/** the overlapping pair; `look` per eye lets them wander apart; back eye drawn first */
export const Eyes: React.FC<{ r: number; look?: [number, number]; look2?: [number, number]; lid?: Lid; skin?: string; lw?: number; id: string; blink?: boolean }> =
  ({ r, look = [0, 0], look2, lid = "none", skin = "#fff", lw, id, blink }) => {
    const w = lw ?? Math.max(2.5, r * 0.11);
    const d = r * 0.85; // centre offset -> the eyes overlap
    if (blink) return <g stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round"><path d={`M${-d - r * 0.8} 0 Q${-d} ${r * 0.35} ${-d + r * 0.8} 0`} /><path d={`M${d - r * 0.8} 0 Q${d} ${r * 0.35} ${d + r * 0.8} 0`} /></g>;
    return (
      <g>
        <Eye cx={-d} cy={0} r={r} look={look} lid={lid} side={-1} skin={skin} lw={w} id={`${id}L`} />
        <Eye cx={d} cy={-r * 0.04} r={r} look={look2 ?? look} lid={lid} side={1} skin={skin} lw={w} id={`${id}R`} />
      </g>
    );
  };

/** small open mouth: open 0 = closed smile line, 0..1 = open with tongue; kinds for flat / frown / tooth / tick */
export const Mouth: React.FC<{ w: number; open?: number; kind?: "talk" | "smile" | "flat" | "frown" | "tick" | "shout"; tooth?: boolean; lw?: number }> =
  ({ w, open = 0.6, kind = "talk", tooth, lw }) => {
    const s = lw ?? Math.max(2, w * 0.12);
    if (kind === "smile" || (kind === "talk" && open < 0.08)) return <path d={`M${-w * 0.6} 0 Q0 ${w * 0.55} ${w * 0.6} 0`} fill="none" stroke={INK} strokeWidth={s} strokeLinecap="round" />;
    if (kind === "flat") return <path d={`M${-w * 0.5} 0 H${w * 0.5}`} stroke={INK} strokeWidth={s} strokeLinecap="round" />;
    if (kind === "frown") return <path d={`M${-w * 0.35} ${w * 0.15} Q0 ${-w * 0.25} ${w * 0.35} ${w * 0.15}`} fill="none" stroke={INK} strokeWidth={s} strokeLinecap="round" />;
    if (kind === "tick") return <path d={`M${-w * 0.15} ${-w * 0.25} L${-w * 0.05} ${w * 0.2} L${w * 0.3} ${-w * 0.05}`} fill="none" stroke={INK} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />;
    const h = w * (kind === "shout" ? 1.5 : 0.5 + open * 0.9);
    // cat-mouth top (small "v" dip in the middle), rounded bottom
    const d = `M${-w / 2} 0 Q${-w * 0.25} ${-w * 0.12} 0 ${w * 0.06} Q${w * 0.25} ${-w * 0.12} ${w / 2} 0 C${w * 0.55} ${h * 0.8} ${w * 0.2} ${h} 0 ${h} C${-w * 0.2} ${h} ${-w * 0.55} ${h * 0.8} ${-w / 2} 0 Z`;
    return (
      <g>
        <path d={d} fill="#7B1730" />
        <ellipse cx={w * 0.05} cy={h * 0.82} rx={w * 0.32} ry={h * 0.28} fill="#F48FB1" />
        {tooth && <rect x={w * 0.02} y={w * 0.03} width={w * 0.2} height={w * 0.22} fill="#fff" stroke={INK} strokeWidth={s * 0.6} />}
        <path d={d} fill="none" stroke={INK} strokeWidth={s} strokeLinejoin="round" />
      </g>
    );
  };

/** soft ground shadow */
export const Shadow: React.FC<{ x?: number; y: number; w: number }> = ({ x = 0, y, w }) => <ellipse cx={x} cy={y} rx={w} ry={w * 0.12} fill="rgba(0,0,0,0.14)" />;

// ---------------------------------------------------------------- Mito, our host (original character)
export type Mood = { lid?: Lid; mouth?: "talk" | "smile" | "flat" | "frown" | "shout"; open?: number; look?: [number, number]; look2?: [number, number]; tooth?: boolean; blink?: boolean };
/** Mito: a mitochondrion-bean blob in the host construction: lime body, darker-green outline, cristae squiggle
 *  across the belly in place of a nucleus spot, a little yellow lightning-bolt clip (energy!). arm: -1..1 raise. */
export const Mito: React.FC<{ s?: number; armL?: number; armR?: number; mood?: Mood; t?: number; id: string; squash?: number }> = ({ s = 1, armL = 0, armR = 0.8, mood = {}, t = 0, id, squash = 0 }) => {
  const body = "#93D85A", line = "#4C9A2A", lw = 7;
  const sq = 1 + squash;
  const bodyD = "M0 -235 C 82 -235 112 -165 114 -65 C 116 25 126 88 148 124 C 163 150 143 170 104 170 L -104 170 C -143 170 -163 150 -148 124 C -126 88 -116 25 -114 -65 C -112 -165 -82 -235 0 -235 Z";
  // nub arm: a fat ellipse rooted in the side of the body; raise 0 = hanging, 1 = straight up
  const nub = (side: -1 | 1, raise: number, k: string, p: object) => {
    const ang = side * (155 - raise * 135), rad = (ang * Math.PI) / 180;
    const cx = side * 104 + Math.sin(rad) * 36, cy = 5 - Math.cos(rad) * 36;
    return <ellipse key={k} cx={cx} cy={cy} rx={25} ry={50} transform={`rotate(${ang} ${cx} ${cy})`} {...p} />;
  };
  const parts = (p: object, k: string) => [<path key={k + "b"} d={bodyD} {...p} />, nub(-1, armL, k + "l", p), nub(1, armR, k + "r", p)];
  return (
    <g transform={`scale(${s * (1 - squash * 0.5)} ${s * sq})`}>
      <Shadow y={172} w={160} />
      {parts({ fill: line, stroke: line, strokeWidth: lw * 2, strokeLinejoin: "round" }, "o")}
      <defs><radialGradient id={`${id}g`} cx="45%" cy="38%" r="70%"><stop offset="0" stopColor="#CDF5A6" /><stop offset="1" stopColor={body} /></radialGradient></defs>
      {parts({ fill: `url(#${id}g)` }, "f")}
      
      {/* cristae squiggle on the belly */}
      <path d="M-78 100 q13 -26 26 0 t26 0 t26 0 t26 0 t26 0 t26 0" fill="none" stroke={line} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
      <ellipse cx={60} cy={60} rx={30} ry={14} fill="#fff" opacity={0.25} transform="rotate(-20 60 60)" />
      {/* lightning-bolt clip */}
      <path d="M0 -40 l-26 40 h20 l-12 38 l38 -50 h-20 l14 -28 z" transform="translate(92 -195) rotate(22) scale(1.15)" fill="#FFD93B" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <g transform="translate(-4 -172)"><Eyes r={46} id={`${id}e`} skin={body} lid={mood.lid} look={mood.look ?? [0.2, 0.1]} look2={mood.look2} blink={mood.blink} /></g>
      <g transform="translate(-2 -88)"><Mouth w={42} kind={mood.mouth ?? "talk"} open={mood.open ?? 0.6} tooth={mood.tooth} /></g>
    </g>
  );
};

// ---------------------------------------------------------------- generic person
/** reference construction: big round head with no neck, huge overlapping eyes at the front-top poking past the head
 *  outline, tiny dash mouth, short rounded body tucked under the head, arms = thick black lines drawn down the front
 *  of the body (or reaching out), legs = thick black lines. pose: "sides" | "point" | "wave" | "think". breathe 0..1 puffs the chest. */
export const Person: React.FC<{ s?: number; skin?: string; mood?: Mood; id: string; face?: -1 | 1; pose?: "sides" | "point" | "wave" | "think"; breathe?: number; t?: number; walk?: number }> =
  ({ s = 1, skin = "#BFEDEA", mood = {}, id, face = 1, pose = "sides", breathe = 0, t = 0, walk }) => {
    const f = face, lw = 7, limb = 12;
    const bw = 64 * (1 + breathe * 0.12), bh = 78; // body half-width / half-height
    const step = walk === undefined ? 0 : Math.sin(walk) * 16;
    const armBack = `M${-f * (bw - 18)} -10 Q${-f * (bw - 4)} 40 ${-f * (bw - 22)} 75`;
    const armFront = {
      sides: `M${f * (bw - 20)} -10 Q${f * (bw - 6)} 40 ${f * (bw - 24)} 78`,
      point: `M${f * (bw - 20)} -5 Q${f * (bw + 40)} -10 ${f * (bw + 95)} -45`,
      wave: `M${f * (bw - 20)} -5 Q${f * (bw + 30)} -40 ${f * (bw + 40)} ${-100 + Math.sin(t * 10) * 18}`,
      think: `M${f * (bw - 20)} -5 Q${f * (bw + 10)} 30 ${f * 30} -60`,
    }[pose];
    return (
      <g transform={`scale(${s})`}>
        <Shadow y={232} w={78} />
        {/* legs */}
        <g stroke={INK} strokeWidth={limb} strokeLinecap="round" fill="none">
          <path d={`M-22 ${bh - 6} Q-26 150 ${-24 - step} 228`} /><path d={`M22 ${bh - 6} Q26 150 ${24 + step} 228`} />
        </g>
        {/* body (drawn first so the head overlaps it - no neck) */}
        <rect x={-bw} y={-bh} width={bw * 2} height={bh * 2} rx={bw * 0.7} fill={skin} stroke={INK} strokeWidth={lw} />
        <g stroke={INK} strokeWidth={limb - 2} strokeLinecap="round" fill="none"><path d={armBack} /><path d={armFront} /></g>
        {/* head */}
        <circle cx={f * 6} cy={-168} r={112} fill={skin} stroke={INK} strokeWidth={lw} />
        <g transform={`translate(${f * 58} -205)`}><Eyes r={52} lw={6} id={`${id}e`} skin={skin} lid={mood.lid} look={mood.look ?? [f * 0.35, -0.55]} look2={mood.look2} blink={mood.blink} /></g>
        <g transform={`translate(${f * 50} -118)`}>
          {mood.mouth === "talk" || mood.mouth === "shout" ? <Mouth w={30} kind={mood.mouth} open={mood.open ?? 0.6} />
            : mood.mouth === "smile" ? <Mouth w={30} kind="smile" />
            : mood.open ? <ellipse rx={10 + mood.open * 6} ry={8 + mood.open * 12} fill="#7B1730" stroke={INK} strokeWidth={5} />
            : <path d="M-12 0 H12" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
        </g>
      </g>
    );
  };

// ---------------------------------------------------------------- molecules and objects
export const RED = "#C23B4B";
export const Ball: React.FC<{ x: number; y: number; r: number; fill?: string; lw?: number }> = ({ x, y, r, fill = "#fff", lw = 4 }) => <circle cx={x} cy={y} r={r} fill={fill} stroke={INK} strokeWidth={lw} />;
export const Bond: React.FC<{ a: [number, number]; b: [number, number]; w?: number }> = ({ a, b, w = 9 }) => <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={INK} strokeWidth={w} strokeLinecap="round" />;

/** water: red O + two white H in the 104.5 deg "ears"; optional face (big eyes or dot eyes) */
export const H2O: React.FC<{ r?: number; rot?: number; face?: "big" | "dots" | "none"; mood?: Mood; id: string }> = ({ r = 80, rot = 0, face = "big", mood = {}, id }) => {
  const a = (rot * Math.PI) / 180, hr = r * 0.62, L = r * 2.15;
  const hs = [-52, 52].map((d) => { const b = a + (d * Math.PI) / 180 - Math.PI / 2; return [Math.cos(b) * L, Math.sin(b) * L] as [number, number]; });
  return (
    <g>
      {hs.map((h, i) => <Bond key={i} a={[0, 0]} b={h} w={r * 0.13} />)}
      {hs.map((h, i) => <Ball key={i} x={h[0]} y={h[1]} r={hr} />)}
      <Ball x={0} y={0} r={r} fill={RED} />
      {face === "big" && <><g transform={`translate(${-r * 0.1} ${-r * 0.2})`}><Eyes r={r * 0.42} id={id} skin={RED} lid={mood.lid} look={mood.look} look2={mood.look2} /></g>
        <g transform={`translate(${-r * 0.05} ${r * 0.38})`}><Mouth w={r * 0.38} kind={mood.mouth ?? "talk"} open={mood.open ?? 0.6} tooth={mood.tooth} /></g></>}
      {face === "dots" && <><circle cx={-r * 0.38} cy={-r * 0.15} r={r * 0.11} fill={INK} /><circle cx={r * 0.38} cy={-r * 0.05} r={r * 0.11} fill={INK} />
        <g transform={`translate(0 ${r * 0.3})`}><Mouth w={r * 0.5} kind={mood.mouth === "smile" ? "smile" : "tick"} /></g></>}
    </g>
  );
};

/** O2: two red balls, double bond */
export const O2: React.FC<{ r?: number; face?: boolean; mood?: Mood; id: string }> = ({ r = 70, face = true, mood = {}, id }) => (
  <g>
    <path d={`M${-r} ${-r * 0.16} H${r} M${-r} ${r * 0.16} H${r}`} stroke={INK} strokeWidth={r * 0.12} />
    <Ball x={-r * 1.25} y={0} r={r} fill={RED} /><Ball x={r * 1.25} y={0} r={r} fill={RED} />
    {face && <><g transform={`translate(${-r * 1.25} ${-r * 0.18})`}><Eyes r={r * 0.38} id={`${id}a`} skin={RED} lid={mood.lid} look={mood.look ?? [0.5, 0]} /></g>
      <g transform={`translate(${r * 1.25} ${-r * 0.18})`}><Eyes r={r * 0.38} id={`${id}b`} skin={RED} lid={mood.lid} look={mood.look2 ?? [-0.5, 0]} /></g>
      <g transform={`translate(${-r * 1.25} ${r * 0.4})`}><Mouth w={r * 0.36} kind={mood.mouth ?? "smile"} open={mood.open} /></g>
      <g transform={`translate(${r * 1.25} ${r * 0.4})`}><Mouth w={r * 0.36} kind={mood.mouth ?? "smile"} open={mood.open} /></g></>}
  </g>
);

/** blue water drop with floating squiggle arms */
export const Drop: React.FC<{ s?: number; mood?: Mood; id: string; t?: number }> = ({ s = 1, mood = {}, id, t = 0 }) => (
  <g transform={`scale(${s})`}>
    <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#4F8EF0" /><stop offset="1" stopColor="#1F4FB8" /></linearGradient></defs>
    <Shadow y={150} w={110} />
    <path d="M0 -190 C 40 -110 125 -40 125 50 A 125 110 0 0 1 -125 50 C -125 -40 -40 -110 0 -190 Z" fill={`url(#${id}g)`} stroke="#1A3F94" strokeWidth={4} />
    <path d="M-20 -140 C -40 -100 -70 -60 -78 -20" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.55} fill="none" />
    {[-1, 1].map((sd) => <path key={sd} d={`M${sd * 160} ${-40 + Math.sin(t * 6) * 6} q${sd * -12} 30 ${sd * 4} 55 q${sd * 14} 25 ${sd * -6} 60`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />)}
    <g transform="translate(0 -20)"><Eyes r={46} id={id} skin="#3A72DA" lid={mood.lid} look={mood.look ?? [0, -0.6]} look2={mood.look2} /></g>
    <g transform="translate(-4 62)"><Mouth w={40} kind={mood.mouth ?? "talk"} open={mood.open ?? 0.8} /></g>
  </g>
);

/** electron: orange ball with a minus (as the reference draws charges) */
export const Electron: React.FC<{ r?: number; face?: boolean; id?: string }> = ({ r = 26, face, id = "e" }) => (
  <g>
    <circle r={r} fill="#F7A238" stroke={INK} strokeWidth={3.5} />
    {face ? <><g transform={`translate(0 ${-r * 0.15})`}><Eyes r={r * 0.36} id={id} skin="#F7A238" look={[0.3, 0]} /></g><path d={`M${-r * 0.2} ${r * 0.45} H${r * 0.2}`} stroke={INK} strokeWidth={3} strokeLinecap="round" /></>
      : <path d={`M${-r * 0.42} 0 H${r * 0.42}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />}
  </g>
);

/** protein complex in the blob construction (darker same-hue outline, overlapping eyes, little mouth) */
export const Complex: React.FC<{ w?: number; h?: number; body: string; line: string; mood?: Mood; id: string; label?: string }> = ({ w = 170, h = 320, body, line, mood = {}, id, label }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.45} fill={body} stroke={line} strokeWidth={7} />
    <path d={`M${-w * 0.25} ${-h / 2 + 30} Q0 ${-h / 2 + 16} ${w * 0.25} ${-h / 2 + 30}`} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.4} fill="none" />
    <g transform={`translate(0 ${-h / 2 + 70})`}><Eyes r={w * 0.2} id={id} skin={body} lid={mood.lid} look={mood.look} look2={mood.look2} /></g>
    <g transform={`translate(0 ${-h / 2 + 130})`}><Mouth w={w * 0.2} kind={mood.mouth ?? "smile"} open={mood.open} /></g>
    {label && <text y={h / 2 - 45} textAnchor="middle" dominantBaseline="middle" fontFamily="Hand" fontSize={52} fill={INK}>{label}</text>}
  </g>
);
