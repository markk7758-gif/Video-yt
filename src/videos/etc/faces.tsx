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
const Eye: React.FC<{ cx: number; cy: number; r: number; look: [number, number]; lid: Lid; side: -1 | 1; skin: string; lw: number; id: string; shine: boolean; pr: number }> = ({ cx, cy, r, look, lid, side, skin, lw, id, shine, pr }) => {
  // lid line from the inner edge (towards the other eye) to the outer edge, y relative to the eye centre
  const [yi, yo] = { none: [-2, -2], flat: [-0.15, -0.15], sleepy: [0.2, 0.2], angry: [0.05, -0.6], sad: [-0.6, 0.05] }[lid].map((v) => cy + v * r);
  const xi = cx - side * r * 1.2, xo = cx + side * r * 1.2;
  const lidPath = `M${xi} ${yi} L${xo} ${yo} L${xo} ${cy - r * 1.5} L${xi} ${cy - r * 1.5} Z`;
  const lidLine = `M${xi} ${yi} L${xo} ${yo}`;
  return (
    <g>
      <clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath>
      <circle cx={cx} cy={cy} r={r} fill="#fff" />
      <circle cx={cx + look[0] * r * (0.78 - pr)} cy={cy + look[1] * r * (0.78 - pr)} r={r * pr} fill={INK} />
      {shine && <circle cx={cx + look[0] * r * (0.78 - pr) + r * 0.1} cy={cy + look[1] * r * (0.78 - pr) - r * 0.1} r={r * 0.09} fill="#fff" />}
      {lid !== "none" && <g clipPath={`url(#${id})`}><path d={lidPath} fill={skin} /><path d={lidLine} stroke={INK} strokeWidth={lw} strokeLinecap="round" /></g>}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={lw} />
    </g>
  );
};

/** the overlapping pair; `look` per eye lets them wander apart; back eye drawn first */
export const Eyes: React.FC<{ r: number; look?: [number, number]; look2?: [number, number]; lid?: Lid; skin?: string; lw?: number; id: string; blink?: boolean; shine?: boolean; pr?: number; gap?: number }> =
  ({ r, look = [0, 0], look2, lid = "none", skin = "#fff", lw, id, blink, shine = true, pr = 0.3, gap = 0.85 }) => {
    const w = lw ?? Math.max(2.5, r * 0.11);
    const d = r * gap; // centre offset -> the eyes overlap
    if (blink) return <g stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round"><path d={`M${-d - r * 0.8} 0 Q${-d} ${r * 0.35} ${-d + r * 0.8} 0`} /><path d={`M${d - r * 0.8} 0 Q${d} ${r * 0.35} ${d + r * 0.8} 0`} /></g>;
    return (
      <g>
        <Eye cx={-d} cy={0} r={r} look={look} lid={lid} side={-1} skin={skin} lw={w} id={`${id}L`} shine={shine} pr={pr} />
        <Eye cx={d} cy={-r * 0.04} r={r} look={look2 ?? look} lid={lid} side={1} skin={skin} lw={w} id={`${id}R`} shine={shine} pr={pr} />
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
/** matched to the reference people (studied at full resolution):
 *  - huge round head (~1.4x the body width) sitting straight on the body, no neck; small highlight stroke on top
 *  - very big overlapping eyes near the middle of the face (nudged towards the facing side), plain black pupils
 *  - tiny slightly wobbly line mouth centred under the eyes
 *  - sack-shaped body: narrow under the head, wider and round at the bottom, same colour as the head
 *  - arms = thick black strokes: the back arm hangs inside the body edge, the front arm bends (rest / hold / point /
 *    chin / wave); legs = two short straight thick lines, no feet
 *  origin = between the feet. */
export type Pose = "sides" | "hold" | "point" | "chin" | "wave" | "shrug";
export const Person: React.FC<{ s?: number; skin?: string; mood?: Mood; id: string; face?: -1 | 1; pose?: Pose; breathe?: number; t?: number; step?: number; hat?: "cap" | "ranger"; hatColor?: string }> =
  ({ s = 1, skin = "#BFEDEF", mood = {}, id, face = 1, pose = "sides", breathe = 0, t = 0, step = 0, hat, hatColor = "#E8504F" }) => {
    const f = face, lw = 6, limb = 17;
    const bx = 1 + breathe * 0.1;
    const body = `M-72 -262 C -80 -190 -116 -118 -112 -60 C -108 -14 -58 -6 0 -6 C 58 -6 108 -14 112 -60 C 116 -118 80 -190 72 -262 Z`;
    const hx = f * 4, hy = -356, hr = 135;
    const front: Record<Pose, string> = {
      sides: `M${f * 66} -200 Q${f * 90} -145 ${f * 82} -92`,
      hold: `M${f * 92} -165 Q${f * 165} -150 ${f * 140} -112 Q${f * 120} -92 ${f * 30} -100`,
      point: `M${f * 85} -185 Q${f * 140} -195 ${f * 205} -245`,
      chin: `M${f * 74} -170 Q${f * 100} -205 ${f * 60} -222 Q${f * 38} -232 ${f * 16} -226`,
      wave: `M${f * 88} -185 Q${f * 140} -220 ${f * (150 + Math.sin(t * 10) * 14)} -300`,
      shrug: `M${f * 88} -180 Q${f * 140} -170 ${f * 165} -225`,
    };
    const back = pose === "shrug" ? `M${-f * 88} -180 Q${-f * 140} -170 ${-f * 165} -225` : `M${-f * 62} -200 Q${-f * 84} -145 ${-f * 78} -92`;
    return (
      <g transform={`scale(${s})`}>
        <g stroke={INK} strokeWidth={limb} strokeLinecap="round" fill="none">
          <path d={`M-38 -14 L${-40 - step * 14} 85`} /><path d={`M38 -14 L${40 + step * 14} 85`} />
        </g>
        <g transform={`scale(${bx} 1)`}><path d={body} fill={skin} stroke={INK} strokeWidth={lw} strokeLinejoin="round" /></g>
        <g stroke={INK} strokeWidth={limb - 1} strokeLinecap="round" fill="none">
          <path d={back} />
        </g>
        <circle cx={hx} cy={hy} r={hr} fill={skin} stroke={INK} strokeWidth={lw} />
        <path d={`M${hx - 80} ${hy - 94} Q${hx - 46} ${hy - 124} ${hx - 2} ${hy - 128}`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.55} />
        {hat === "cap" && <g>
          <path d={`M${hx - 128} ${hy - 50} Q${hx - 120} ${hy - 150} ${hx} ${hy - 152} Q${hx + 120} ${hy - 150} ${hx + 128} ${hy - 50} Z`} fill={hatColor} stroke={INK} strokeWidth={lw} />
          <path d={`M${hx + f * 60} ${hy - 58} Q${hx + f * 170} ${hy - 70} ${hx + f * 205} ${hy - 40} Q${hx + f * 150} ${hy - 30} ${hx + f * 40} ${hy - 44} Z`} fill={hatColor} stroke={INK} strokeWidth={lw} />
          <circle cx={hx} cy={hy - 152} r={9} fill={hatColor} stroke={INK} strokeWidth={4} />
        </g>}
        {hat === "ranger" && <g>
          <ellipse cx={hx} cy={hy - 98} rx={190} ry={30} fill={hatColor} stroke={INK} strokeWidth={lw} />
          <path d={`M${hx - 95} ${hy - 100} Q${hx - 90} ${hy - 200} ${hx} ${hy - 205} Q${hx + 90} ${hy - 200} ${hx + 95} ${hy - 100} Z`} fill={hatColor} stroke={INK} strokeWidth={lw} />
          <path d={`M${hx - 92} ${hy - 118} Q${hx} ${hy - 104} ${hx + 92} ${hy - 118}`} stroke="#7A4E2D" strokeWidth={14} fill="none" />
          <path d={`M${hx - 20} ${hy - 200} Q${hx} ${hy - 180} ${hx + 20} ${hy - 200}`} stroke={INK} strokeWidth={4} fill="none" />
        </g>}
        <g transform={`translate(${hx + f * 24} ${hy - 8})`}><Eyes r={64} lw={6} gap={0.9} id={`${id}e`} skin={skin} shine={false} pr={0.25} lid={mood.lid} look={mood.look ?? [f * 0.3, -0.5]} look2={mood.look2} blink={mood.blink} /></g>
        <g transform={`translate(${hx + f * 22} ${hy + 84})`}>
          {mood.mouth === "talk" || mood.mouth === "shout" ? <Mouth w={30} kind={mood.mouth} open={mood.open ?? 0.6} />
            : mood.mouth === "smile" ? <path d="M-18 -2 Q0 12 18 -2" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
            : mood.open ? <ellipse rx={9 + mood.open * 7} ry={7 + mood.open * 13} fill="#7B1730" stroke={INK} strokeWidth={4.5} />
            : <path d="M-19 3 Q-8 -3 2 0 T19 -2" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />}
        </g>
        <path d={front[pose]} stroke={INK} strokeWidth={limb - 1} strokeLinecap="round" fill="none" />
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
    <ellipse cx={-r * 0.38} cy={-r * 0.45} rx={r * 0.3} ry={r * 0.17} fill="#fff" opacity={0.55} transform={`rotate(-30 ${-r * 0.38} ${-r * 0.45})`} />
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
    <g transform={`translate(0 ${-h / 2 + Math.min(130, h * 0.48)})`}><Mouth w={w * 0.2} kind={mood.mouth ?? "smile"} open={mood.open} /></g>
    {label && <text y={h / 2 - 45} textAnchor="middle" dominantBaseline="middle" fontFamily="Hand" fontSize={52} letterSpacing={9} fill={INK} style={{ fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "dlig" 0' }}>{label}</text>}
  </g>
);
