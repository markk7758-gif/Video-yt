// Hand-drawn doodle kit for the 2D science explainers: paper, line boil, pop-ins, labels, faces, ions, the host.
// Everything is plain SVG in a 1920x1080 viewBox; the "boil" filter re-seeds every 4 frames so outlines wobble
// like redrawn animation frames.
import React from "react";
import { staticFile, useCurrentFrame } from "remotion";

export const W = 1920, H = 1080, FPS = 30;
export const INK = "#2f2b3a";
export const C = {
  paper: "#fdf8ee", ims: "#ffe7d6", matrix: "#dff3ea", mem: "#f6d98b", memDark: "#e0b95a",
  I: "#f7a8b8", II: "#c9b6f2", III: "#a8e6cf", IV: "#ffc999", Q: "#fff09a", cyt: "#ffb27a", syn: "#8fd3e8",
  e: "#ffe14d", h: "#ff7b8a", o2: "#9fd0ff", water: "#7cc4ff", atp: "#ffcf3f", host: "#b7e27a", red: "#e8505b",
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** pop-in the way limited animation does it: one slightly-too-big drawing, then the real one (no tweened scale) */
export const pop = (t: number, t0: number, dur = 0.14) => (t < t0 ? 0 : t < t0 + dur ? 1.08 : 1);
/** point along a polyline at fraction k (by length) */
export const along = (pts: [number, number][], k: number): [number, number] => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let d = clamp01(k) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) { const u = seg[i] ? d / seg[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; }
    d -= seg[i];
  }
  return pts[pts.length - 1];
};
/** deterministic pseudo-random in [0,1) */
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const FontFaces: React.FC = () => (
  <style>{`
    @font-face { font-family: Hand; src: url(${staticFile("fonts/PatrickHand-Regular.ttf")}); }
    @font-face { font-family: Bubble; src: url(${staticFile("fonts/Sniglet-ExtraBold.ttf")}); }
    @font-face { font-family: Title; src: url(${staticFile("fonts/GochiHand-Regular.woff2")}); }
  `}</style>
);

/** line boil + paper grain filters; use filter="url(#boil)" on any group */
export const Defs: React.FC = () => {
  const seed = Math.floor(useCurrentFrame() / 4) % 3;
  return (
    <defs>
      <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={seed + 1} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={4.5} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={7} />
        <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0.07 0" />
      </filter>
    </defs>
  );
};

/** group scaled about (x,y) by s (pop-ins) */
export const At: React.FC<{ x: number; y: number; s?: number; r?: number; o?: number; children: React.ReactNode }> = ({ x, y, s = 1, r = 0, o = 1, children }) =>
  s <= 0.001 || o <= 0.001 ? null : <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>{children}</g>;

export const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; font?: "Hand" | "Bubble"; anchor?: "start" | "middle" | "end"; children: React.ReactNode; stroke?: boolean }> =
  ({ x, y, size = 44, color = INK, font = "Hand", anchor = "middle", children, stroke }) => (
    <text x={x} y={y} fontFamily={font} fontSize={size} fill={color} textAnchor={anchor} dominantBaseline="middle"
      {...(stroke ? { stroke: C.paper, strokeWidth: size * 0.16, paintOrder: "stroke", strokeLinejoin: "round" } : {})}>{children}</text>
  );

/** sticky-note style label that pops in at t0 */
export const Label: React.FC<{ t: number; t0: number; x: number; y: number; text: string; size?: number; fill?: string; r?: number }> =
  ({ t, t0, x, y, text, size = 46, fill = "#fffdf6", r = -2 }) => {
    const s = pop(t, t0);
    const w = text.length * size * 0.5 + 40;
    return (
      <At x={x} y={y} s={s} r={r}>
        <rect x={-w / 2} y={-size * 0.75} width={w} height={size * 1.5} rx={14} fill={fill} stroke={INK} strokeWidth={4} />
        <Txt x={0} y={2} size={size}>{text}</Txt>
      </At>
    );
  };

/** simple cartoon face: eyes + mouth; mood changes mouth, `talk` 0..1 opens it */
export const Face: React.FC<{ s?: number; mood?: "happy" | "worried" | "shock" | "sleep"; talk?: number; look?: number; blink?: boolean }> =
  ({ s = 1, mood = "happy", talk = 0, look = 0, blink }) => (
    <g transform={`scale(${s})`} stroke={INK} strokeLinecap="round" strokeWidth={4} fill={INK}>
      {blink || mood === "sleep"
        ? <><path d="M-22 -6 q6 5 12 0" fill="none" /><path d="M10 -6 q6 5 12 0" fill="none" /></>
        : <><ellipse cx={-16 + look * 3} cy={-6} rx={5} ry={mood === "shock" ? 9 : 7} stroke="none" /><ellipse cx={16 + look * 3} cy={-6} rx={5} ry={mood === "shock" ? 9 : 7} stroke="none" />
          <circle cx={-14 + look * 3} cy={-9} r={1.8} fill="#fff" stroke="none" /><circle cx={18 + look * 3} cy={-9} r={1.8} fill="#fff" stroke="none" /></>}
      {mood === "shock" ? <ellipse cx={0} cy={14} rx={7} ry={9} fill="#7a3040" />
        : mood === "worried" ? <path d="M-10 16 q10 -8 20 0" fill="none" />
        : talk > 0.05 ? <path d={`M-11 9 Q0 ${10 + 16 * talk} 11 9 Z`} fill="#7a3040" />
        : <path d="M-10 9 q10 9 20 0" fill="none" />}
    </g>
  );

/** electron: small sparkly yellow ball */
export const Electron: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <At x={x} y={y} s={s} o={o}>
    <circle r={20} fill={C.e} stroke={INK} strokeWidth={3.5} />
    <Txt x={0} y={1} size={26}>e⁻</Txt>
  </At>
);

/** hydrogen ion */
export const Hion: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <At x={x} y={y} s={s} o={o}>
    <circle r={21} fill={C.h} stroke={INK} strokeWidth={3.5} />
    <Txt x={0} y={1} size={27}>H⁺</Txt>
  </At>
);

/** ATP: a coin-like badge */
export const ATP: React.FC<{ x: number; y: number; s?: number; o?: number; r?: number }> = ({ x, y, s = 1, o = 1, r = 0 }) => (
  <At x={x} y={y} s={s} o={o} r={r}>
    <circle r={38} fill={C.atp} stroke={INK} strokeWidth={4} />
    <circle r={28} fill="none" stroke={INK} strokeWidth={2} strokeDasharray="5 6" />
    <Txt x={0} y={2} size={30} font="Bubble">ATP</Txt>
  </At>
);

/** oxygen molecule character (two balls) */
export const O2: React.FC<{ x: number; y: number; s?: number; mood?: "happy" | "worried" | "shock"; mitt?: boolean; o?: number }> = ({ x, y, s = 1, mood = "happy", mitt, o = 1 }) => (
  <At x={x} y={y} s={s} o={o}>
    <circle cx={-30} cy={0} r={42} fill={C.o2} stroke={INK} strokeWidth={5} />
    <circle cx={30} cy={0} r={42} fill={C.o2} stroke={INK} strokeWidth={5} />
    <Face mood={mood} s={1.1} />
    {mitt && <g transform="translate(-86 -30) rotate(-20)"><path d="M0 0 q-30 -10 -28 22 q2 30 32 26 q20 -4 18 -26 q-4 -24 -22 -22z" fill="#c9884d" stroke={INK} strokeWidth={4} /></g>}
    <Txt x={0} y={62} size={34}>O₂</Txt>
  </At>
);

/** water drop character */
export const Water: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <At x={x} y={y} s={s} o={o}>
    <path d="M0 -70 C 30 -30 52 -6 52 22 A 52 52 0 0 1 -52 22 C -52 -6 -30 -30 0 -70 Z" fill={C.water} stroke={INK} strokeWidth={5} />
    <Face s={1} />
    <Txt x={0} y={98} size={34}>H₂O</Txt>
  </At>
);

/** The host: "Mito", an original bean-shaped mitochondrion with a cristae squiggle, stick arms and a talking mouth. */
export const Host: React.FC<{ x: number; y: number; s?: number; talk?: number; mood?: "happy" | "worried" | "shock"; wave?: number; point?: number; t: number; flip?: boolean }> =
  ({ x, y, s = 1, talk = 0, mood = "happy", wave = 0, point = 0, t, flip }) => {
    const bob = Math.sin(t * 3.1) * 5;
    const blink = (t % 3.7) < 0.12;
    const armR = -40 - wave * (35 + 25 * Math.sin(t * 14)) - point * 70;
    return (
      <At x={x} y={y + bob} s={s}>
        <g transform={flip ? "scale(-1 1)" : undefined}>
          <path d="M-60 120 l-10 50 M60 120 l10 50" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <path d="M-72 172 h-24 M72 172 h24" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <path d={`M-118 20 l-62 ${30 + Math.sin(t * 2) * 6}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <g transform={`translate(118 10) rotate(${armR})`}><path d="M0 0 h70" stroke={INK} strokeWidth={7} strokeLinecap="round" /><circle cx={74} cy={0} r={9} fill="#fff" stroke={INK} strokeWidth={4} /></g>
          <ellipse cx={0} cy={30} rx={130} ry={100} fill={C.host} stroke={INK} strokeWidth={7} />
          <path d="M-95 50 q15 -40 30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none" stroke="#7fb24a" strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={-62} cy={8} rx={14} ry={8} fill="#ff9fb2" opacity={0.7} />
          <ellipse cx={62} cy={8} rx={14} ry={8} fill="#ff9fb2" opacity={0.7} />
        </g>
        <g transform="translate(0 -12)"><Face s={1.5} talk={talk} mood={mood} blink={blink} /></g>
      </At>
    );
  };

/** speech bubble */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; s: number; tail?: [number, number]; children: React.ReactNode }> = ({ x, y, w, h, s, tail = [-0.3, 1], children }) => (
  <At x={x} y={y} s={s}>
    <path d={`M${-w / 2 + 30} ${-h / 2} h${w - 60} q30 0 30 30 v${h - 60} q0 30 -30 30 H${tail[0] * w + 30} l${-40} ${44 * tail[1]} l${-4} ${-44 * tail[1]} H${-w / 2 + 30} q-30 0 -30 -30 v${-(h - 60)} q0 -30 30 -30 Z`}
      fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {children}
  </At>
);

/** hand-drawn arrow from a to b */
export const Arrow: React.FC<{ a: [number, number]; b: [number, number]; k?: number; color?: string; w?: number; bend?: number }> = ({ a, b, k = 1, color = INK, w = 7, bend = 0 }) => {
  if (k <= 0.01) return null;
  const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  const ex = lerp(lerp(a[0], mx, k), lerp(mx, b[0], k), k), ey = lerp(lerp(a[1], my, k), lerp(my, b[1], k), k);
  const qx = lerp(a[0], mx, k), qy = lerp(a[1], my, k);
  const ang = Math.atan2(ey - qy, ex - qx);
  const hd = (d: number) => `${ex - 26 * Math.cos(ang + d)} ${ey - 26 * Math.sin(ang + d)}`;
  return (
    <g stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${a[0]} ${a[1]} Q${qx} ${qy} ${ex} ${ey}`} />
      <path d={`M${hd(0.5)} L${ex} ${ey} L${hd(-0.5)}`} />
    </g>
  );
};
