// 10 s style test in the clean-vector explainer look: flat saturated colour, uniform black outlines (no boil),
// blob characters with big white eyes + eyebrows, ball-and-stick molecules, bubbly text with drop shadows,
// hard cuts, and a magnifying-glass zoom into the membrane.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { At, FPS, FontFaces, H, W, along, clamp01, lerp, pop, smooth } from "./doodle";

export const TEASER_FRAMES = 10 * FPS;
const K = "#000", LW = 4;
const P = {
  sky: "#55B5FF", skyIn: "#E6F6FF", cream: "#FFF9E6", board: "#4A6B52", wood: "#A06A45", blue: "#3385FF",
  mito: "#7ED957", mitoLine: "#4FA82E", O: "#D94141", Hy: "#FFFFFF", e: "#FFD93B", hion: "#5EC8F2",
  ims: "#FFD6A8", matrix: "#B8F0D2", head: "#FFC94D", I: "#FF85B3", III: "#B380FF", IV: "#FF9F43", Q: "#FFE66D", c: "#FF6B6B",
};

// ---------------- shared bits
const T: React.FC<{ x: number; y: number; size: number; color?: string; font?: string; shadow?: boolean; anchor?: "start" | "middle"; children: React.ReactNode }> =
  ({ x, y, size, color = K, font = "Bubble", shadow, anchor = "middle", children }) => (
    <>
      {shadow && <text x={x + size * 0.06} y={y + size * 0.06} fontFamily={font} fontSize={size} fill="rgba(0,0,0,0.3)" textAnchor={anchor} dominantBaseline="middle">{children}</text>}
      <text x={x} y={y} fontFamily={font} fontSize={size} fill={color} textAnchor={anchor} dominantBaseline="middle">{children}</text>
    </>
  );
const BlueBox: React.FC<{ x: number; y: number; s: number; text: string; size?: number }> = ({ x, y, s, text, size = 46 }) => {
  const w = text.length * size * 0.64 + 70;
  return (
    <At x={x} y={y} s={s}>
      <rect x={-w / 2 + 7} y={-size * 0.8 + 7} width={w} height={size * 1.6} rx={18} fill="rgba(0,0,0,0.25)" />
      <rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.6} rx={18} fill={P.blue} stroke={K} strokeWidth={LW} />
      <T x={0} y={3} size={size} color="#fff">{text}</T>
    </At>
  );
};

/** big white eyes with pupils + eyebrows; brow -1 (sad) .. 0 .. 1 (surprised) */
const Eyes: React.FC<{ s?: number; look?: [number, number]; brow?: number; blink?: boolean; gap?: number }> = ({ s = 1, look = [0, 0], brow = 0, blink, gap = 30 }) => (
  <g transform={`scale(${s})`}>
    {[-1, 1].map((sd) => (
      <g key={sd} transform={`translate(${sd * gap} 0)`}>
        {blink ? <path d="M-20 0 q20 10 40 0" fill="none" stroke={K} strokeWidth={LW} strokeLinecap="round" /> : <>
          <ellipse rx={22} ry={27} fill="#fff" stroke={K} strokeWidth={LW} />
          <circle cx={look[0] * 8} cy={look[1] * 9 + 3} r={11} fill={K} />
          <circle cx={look[0] * 8 + 4} cy={look[1] * 9 - 2} r={3.5} fill="#fff" />
        </>}
        <path d={`M-18 ${-40 - brow * 10} Q0 ${-50 - brow * 12 - (sd * brow < 0 ? 4 : 0)} 18 ${-40 - brow * 10 + sd * (brow < 0 ? 8 : 0)}`} fill="none" stroke={K} strokeWidth={LW + 1} strokeLinecap="round" />
      </g>
    ))}
  </g>
);
/** mouth: closed smile, or open oval with a tongue */
const Mouth: React.FC<{ open: number; s?: number; o?: boolean }> = ({ open, s = 1, o }) => (
  <g transform={`scale(${s})`}>
    {o ? <ellipse rx={12} ry={16} fill="#7A1F2B" stroke={K} strokeWidth={LW} />
      : open < 0.1 ? <path d="M-22 0 Q0 18 22 0" fill="none" stroke={K} strokeWidth={LW} strokeLinecap="round" />
      : <>
        <path d={`M-24 -2 Q0 ${6 + open * 38} 24 -2 Q0 4 -24 -2 Z`} fill="#7A1F2B" stroke={K} strokeWidth={LW} strokeLinejoin="round" />
        <ellipse cx={0} cy={open * 22} rx={11} ry={6 * open} fill="#FF7A8A" />
      </>}
  </g>
);

/** Mito: our original host, a green mitochondrion blob with goggles pushed up on its head */
const Mito: React.FC<{ x: number; y: number; s?: number; t: number; talk?: boolean; brow?: number; look?: [number, number]; wave?: boolean; mouthO?: boolean }> =
  ({ x, y, s = 1, t, talk, brow = 0, look = [0, 0], wave, mouthO }) => {
    const sq = 1 + Math.sin(t * 5) * 0.025; // squash/stretch idle
    const open = talk ? Math.abs(Math.sin(t * 13)) * (0.5 + 0.5 * Math.abs(Math.sin(t * 3.3))) : 0;
    const arm = wave ? -50 + Math.sin(t * 12) * 28 : -10;
    return (
      <At x={x} y={y} s={s}>
        <g transform={`scale(${1 / sq} ${sq})`}>
          <ellipse cx={-55} cy={150} rx={34} ry={18} fill={P.mito} stroke={K} strokeWidth={LW} />
          <ellipse cx={55} cy={150} rx={34} ry={18} fill={P.mito} stroke={K} strokeWidth={LW} />
          <g transform={`translate(-150 40) rotate(${200 + Math.sin(t * 2) * 6})`}><ellipse cx={34} rx={38} ry={17} fill={P.mito} stroke={K} strokeWidth={LW} /></g>
          <g transform={`translate(150 40) rotate(${arm})`}><ellipse cx={36} rx={40} ry={17} fill={P.mito} stroke={K} strokeWidth={LW} /></g>
          <path d="M0 -125 C 110 -130 175 -60 168 20 C 160 105 95 150 0 148 C -95 150 -165 105 -170 20 C -175 -60 -110 -128 0 -125 Z" fill={P.mito} stroke={K} strokeWidth={LW} />
          <path d="M-120 70 q18 -40 36 0 t36 0 t36 0 t36 0 t36 0 t36 0" fill="none" stroke={P.mitoLine} strokeWidth={5} strokeLinecap="round" />
          {/* goggles on the forehead */}
          <path d="M-128 -100 Q0 -140 128 -100" fill="none" stroke="#2D6CDF" strokeWidth={10} />
          {[-48, 48].map((gx) => <g key={gx}><circle cx={gx} cy={-122} r={26} fill="#BFE6FF" stroke={K} strokeWidth={LW} /><path d={`M${gx - 10} ${-132} l9 -5`} stroke="#fff" strokeWidth={5} strokeLinecap="round" /></g>)}
          <ellipse cx={-92} cy={32} rx={18} ry={10} fill="#FF8FB1" opacity={0.6} />
          <ellipse cx={92} cy={32} rx={18} ry={10} fill="#FF8FB1" opacity={0.6} />
        </g>
        <g transform="translate(0 -12)"><Eyes s={1.25} brow={brow} look={look} blink={(t % 3.3) < 0.1} gap={34} /></g>
        <g transform="translate(0 46)"><Mouth open={open} s={1.2} o={mouthO} /></g>
      </At>
    );
  };

/** ball-and-stick O2 with a face, morphing into H2O as k goes 0 -> 1 */
const Oxygen: React.FC<{ x: number; y: number; s?: number; t: number; k: number }> = ({ x, y, s = 1, t, k }) => {
  const o2 = 1 - smooth(k * 2), h2o = smooth(k * 2 - 1);
  const bob = Math.sin(t * 4) * 6;
  return (
    <At x={x} y={y + bob} s={s}>
      {o2 > 0.01 && <g opacity={o2}>
        <path d="M-60 -12 H60 M-60 12 H60" stroke={K} strokeWidth={LW + 3} />
        <circle cx={-88} r={64} fill={P.O} stroke={K} strokeWidth={LW} />
        <circle cx={88} r={64} fill={P.O} stroke={K} strokeWidth={LW} />
        <g transform="translate(-88 -5)"><Eyes s={0.75} brow={0.2} look={[0.6, 0]} gap={26} /></g>
        <g transform="translate(88 -5)"><Eyes s={0.75} brow={0.2} look={[-0.6, 0]} gap={26} /></g>
        <g transform="translate(-88 38)"><Mouth open={0} s={0.7} o /></g>
        <g transform="translate(88 38)"><Mouth open={0} s={0.7} o /></g>
      </g>}
      {h2o > 0.01 && <At x={0} y={0} s={0.6 + 0.4 * pop(k * 3, 1.6, 1)} o={h2o}>
        {[-1, 1].map((sd) => <g key={sd}><path d={`M0 0 L${sd * 105} -95`} stroke={K} strokeWidth={LW + 2} /><circle cx={sd * 105} cy={-95} r={50} fill={P.Hy} stroke={K} strokeWidth={LW} /></g>)}
        <circle r={92} fill={P.O} stroke={K} strokeWidth={LW} />
        <g transform="translate(0 -10)"><Eyes s={1} brow={0.6} gap={30} /></g>
        <g transform="translate(0 42)"><Mouth open={0.8} s={1} /></g>
      </At>}
    </At>
  );
};

const Electron: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <At x={x} y={y} s={s}>
    <circle r={26} fill={P.e} stroke={K} strokeWidth={LW} />
    <circle cx={-8} cy={-9} r={6} fill="#fff" opacity={0.8} />
    <T x={1} y={3} size={30} font="Bubble">e⁻</T>
  </At>
);
const Hplus: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <At x={x} y={y} s={s}>
    <circle r={24} fill={P.hion} stroke={K} strokeWidth={LW} />
    <T x={0} y={3} size={28} font="Bubble" color="#fff">H⁺</T>
  </At>
);

// ---------------- shot A: chalkboard title (0 - 3.4 s)
const ShotTitle: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs><radialGradient id="sky" cx="50%" cy="45%" r="70%"><stop offset="0%" stopColor={P.skyIn} /><stop offset="100%" stopColor={P.sky} /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#sky)" />
    {[...Array(9)].map((_, i) => <circle key={i} cx={(i * 263) % 1920} cy={80 + ((i * 197) % 900)} r={10 + (i % 3) * 8} fill="#fff" opacity={0.25 + 0.15 * Math.sin(t * 2 + i)} />)}
    <At x={960} y={430} s={pop(t, 0.05, 0.4)}>
      <rect x={-640 + 10} y={-300 + 10} width={1280} height={600} rx={26} fill="rgba(0,0,0,0.25)" />
      <rect x={-640} y={-300} width={1280} height={600} rx={26} fill={P.wood} stroke={K} strokeWidth={LW} />
      <rect x={-605} y={-265} width={1210} height={530} rx={12} fill={P.board} stroke={K} strokeWidth={LW} />
      <path d="M-540 -200 q60 -40 120 0" stroke="rgba(255,255,255,0.18)" strokeWidth={6} fill="none" />
      <path d="M380 190 q70 20 140 -10" stroke="rgba(255,255,255,0.18)" strokeWidth={6} fill="none" />
      <At x={0} y={-90} s={pop(t, 0.4)}><T x={0} y={0} size={80} color="#FFF3A0" shadow>Electron Transport Chain</T></At>
      <At x={0} y={40} s={pop(t, 0.9)}><T x={0} y={0} size={76} color="#fff" shadow>&amp; Chemiosmosis</T></At>
      <At x={0} y={160} s={pop(t, 1.4)}><T x={0} y={0} size={46} font="Hand" color="#BFE6FF">AP Biology</T></At>
      {/* chalk electron doodle orbiting */}
      <g transform={`translate(${Math.cos(t * 2.5) * 470} ${150 + Math.sin(t * 2.5) * 60})`} opacity={pop(t, 1.6)}>
        <circle r={22} fill="none" stroke="#FFF3A0" strokeWidth={4} /><T x={0} y={3} size={26} font="Hand" color="#FFF3A0">e⁻</T>
      </g>
    </At>
    <Mito x={250} y={850} s={0.95 * pop(t, 0.6)} t={t} wave brow={0.4} look={[0.6, -0.4]} />
    <At x={1680} y={880} s={pop(t, 1.1)}><Oxygen x={0} y={0} s={0.85} t={t} k={0} /></At>
  </g>
);

// ---------------- shot B: where does the oxygen go? (3.4 - 6.8 s)
const ShotOxygen: React.FC<{ t: number }> = ({ t }) => {
  const u = t - 3.4;
  const fly = smooth((u - 1.5) / 0.6);
  const morph = clamp01((u - 2.1) / 0.6);
  return (
    <g>
      <defs><radialGradient id="cream" cx="50%" cy="50%" r="75%"><stop offset="0%" stopColor="#FFFDF5" /><stop offset="100%" stopColor="#FFE9B8" /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#cream)" />
      <rect y={880} width={W} height={200} fill="#FFD98A" stroke={K} strokeWidth={LW} />
      <Mito x={480} y={700} s={1.25} t={t} talk={u < 1.5} brow={morph > 0.5 ? 1 : 0.3} look={[0.8, -0.2]} mouthO={morph > 0.3 && morph < 0.95} />
      <At x={560} y={250} s={pop(u, 0.15)}>
        <rect x={-380 + 7} y={-85 + 7} width={760} height={170} rx={40} fill="rgba(0,0,0,0.2)" />
        <path d="M-340 -85 H340 Q380 -85 380 -45 V45 Q380 85 340 85 H-120 L-170 150 L-180 85 H-340 Q-380 85 -380 45 V-45 Q-380 -85 -340 -85 Z" fill="#fff" stroke={K} strokeWidth={LW} strokeLinejoin="round" />
        <T x={0} y={-22} size={52} font="Hand">Where does the oxygen</T>
        <T x={0} y={36} size={52} font="Hand">you breathe actually go?</T>
      </At>
      <Oxygen x={1370} y={560} s={1.05 * pop(u, 0.4)} t={t} k={morph} />
      {fly < 1 && u > 1.4 && [0, 1].map((i) => <Electron key={i} x={lerp(1950, 1300 + i * 140, fly)} y={lerp(200 + i * 120, 470, fly)} s={1} />)}
      {fly < 1 && u > 1.4 && [0, 1].map((i) => <Hplus key={i} x={lerp(1950, 1280 + i * 180, fly)} y={lerp(900 - i * 60, 640, fly)} />)}
      {morph > 0.4 && morph < 1 && [...Array(8)].map((_, i) => {
        const a = (i / 8) * Math.PI * 2, r = 120 + morph * 160;
        return <path key={i} d={`M${1370 + Math.cos(a) * r} ${560 + Math.sin(a) * r} l${Math.cos(a) * 40} ${Math.sin(a) * 40}`} stroke={K} strokeWidth={LW + 1} strokeLinecap="round" opacity={1 - morph} />;
      })}
      <BlueBox x={1370} y={820} s={pop(u, 2.55)} text="it becomes WATER!" size={48} />
    </g>
  );
};

// ---------------- shot C: magnifying-glass zoom into the inner membrane (6.8 - 10 s)
const TOP = 470, BOT = 600;
const Membrane: React.FC<{ t: number }> = ({ t }) => {
  const u = t - 8.0;
  const path: [number, number][] = [[360, 760], [360, 560], [700, 540], [960, 545], [960, 470], [1130, 430], [1300, 470], [1300, 580]];
  const k = smooth(u / 1.9);
  const [ex, ey] = along(path, k);
  const heads = [];
  for (let x = -1400; x < 3300; x += 34) heads.push(
    <g key={x}>
      <path d={`M${x - 5} ${TOP + 16} v38 M${x + 5} ${TOP + 16} v38 M${x - 5} ${BOT - 16} v-38 M${x + 5} ${BOT - 16} v-38`} stroke="#C98F1E" strokeWidth={3} />
      <circle cx={x} cy={TOP + 4} r={15} fill={P.head} stroke={K} strokeWidth={3} />
      <circle cx={x} cy={BOT - 4} r={15} fill={P.head} stroke={K} strokeWidth={3} />
    </g>);
  const Prot: React.FC<{ x: number; w: number; fill: string; name: string; d: number }> = ({ x, w, fill, name, d }) => (
    <At x={x} y={535} s={pop(u, d, 0.3) * (1 + (Math.abs(ex - x) < 60 ? 0.05 : 0))}>
      <rect x={-w / 2} y={-165} width={w} height={330} rx={w * 0.45} fill={fill} stroke={K} strokeWidth={LW} />
      <g transform="translate(0 -95)"><Eyes s={0.7} look={[(ex - x) / 400, 0]} brow={0.3} gap={24} /></g>
      <g transform="translate(0 -45)"><Mouth open={Math.abs(ex - x) < 80 ? 0.6 : 0} s={0.6} /></g>
      <T x={0} y={110} size={48}>{name}</T>
    </At>
  );
  return (
    <g>
      <rect x={-3000} y={-3000} width={8000} height={3000 + TOP} fill={P.ims} />
      <rect x={-3000} y={BOT} width={8000} height={3000} fill={P.matrix} />
      {heads}
      <Prot x={360} w={180} fill={P.I} name="I" d={0} />
      <Prot x={960} w={170} fill={P.III} name="III" d={0.1} />
      <Prot x={1300} w={170} fill={P.IV} name="IV" d={0.2} />
      <At x={700} y={540} s={pop(u, 0.15)}><circle r={40} fill={P.Q} stroke={K} strokeWidth={LW} /><T x={0} y={3} size={40}>Q</T></At>
      <At x={1130} y={410} s={pop(u, 0.25)}><circle r={38} fill={P.c} stroke={K} strokeWidth={LW} /><T x={0} y={3} size={40} color="#fff">c</T></At>
      {[360, 960, 1300].map((px, i) => {
        const v = clamp01((u - 0.6 - i * 0.35) / 1.2);
        return v > 0 && v < 1 ? <Hplus key={px} x={px + 110} y={lerp(860, 300, smooth(v))} /> : null;
      })}
      {[...Array(6)].map((_, i) => <Hplus key={i} x={160 + i * 330} y={170 + (i % 2) * 120 + Math.sin(t * 2 + i) * 8} s={0.9} />)}
      {u > 0 && <Electron x={ex} y={ey} s={1.1} />}
      <At x={360} y={830} s={pop(u, 0.05)}>
        <rect x={-110} y={-48} width={220} height={96} rx={22} fill={P.I} stroke={K} strokeWidth={LW} />
        <T x={0} y={4} size={50}>NADH</T>
      </At>
      <T x={40} y={60} size={44} anchor="start" color="#B5541B" shadow>intermembrane space</T>
      <T x={40} y={1030} size={44} anchor="start" color="#1F8A5B" shadow>matrix</T>
    </g>
  );
};

/** inner membrane outline with rounded finger-like cristae from the top and bottom */
const INNER = (() => {
  const rx = 580, ry = 270, fw = 32, depth = 190;
  const edge = (x: number) => ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
  const side = (folds: number[], sgn: number) => {
    const out: string[] = [];
    const xs = sgn < 0 ? [-rx, rx] : [rx, -rx], dir = sgn < 0 ? 1 : -1;
    for (let x = xs[0]; dir * x <= dir * xs[1]; x += dir * 8) {
      const f = folds.find((c) => Math.abs(x - (c - dir * fw)) < 4);
      out.push(`L${x.toFixed(0)} ${(sgn * edge(x)).toFixed(0)}`);
      if (f !== undefined) {
        const y0 = sgn * edge(f), tip = y0 - sgn * depth;
        out.push(`L${f - dir * fw} ${tip + sgn * fw} Q${f - dir * fw} ${tip} ${f} ${tip} Q${f + dir * fw} ${tip} ${f + dir * fw} ${tip + sgn * fw} L${f + dir * fw} ${(sgn * edge(f + dir * fw)).toFixed(0)}`);
        x = f + dir * fw;
      }
    }
    return out.join(" ");
  };
  return `M${-rx} 0 ${side([-380, -190, 0, 190, 380], -1)} ${side([285, 95, -95, -285], 1)} Z`;
})();

const ShotZoom: React.FC<{ t: number }> = ({ t }) => {
  const u = t - 6.8;
  const lens = smooth((u - 0.85) / 0.6); // lens grows to fill the frame
  const R = lerp(150, 1250, lens), cx = lerp(1000, 960, lens), cy = lerp(430, 540, lens);
  return (
    <g>
      <defs>
        <radialGradient id="sky2" cx="50%" cy="50%" r="70%"><stop offset="0%" stopColor={P.skyIn} /><stop offset="100%" stopColor={P.sky} /></radialGradient>
        <clipPath id="lensclip"><circle cx={cx} cy={cy} r={R} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#sky2)" />
      {/* the whole mitochondrion */}
      <At x={960} y={540} s={pop(u, 0, 0.35)}>
        <ellipse rx={640} ry={330} fill={P.ims} stroke={K} strokeWidth={LW + 1} />
        <path d={INNER} fill={P.matrix} stroke={K} strokeWidth={LW} strokeLinejoin="round" />
      </At>
      <BlueBox x={960} y={110} s={pop(u, 0.2) * (1 - lens)} text="mitochondrion" size={50} />
      {u > 0.85 && <g clipPath="url(#lensclip)"><g transform={`translate(${cx} ${cy}) scale(${lerp(0.25, 1, lens)}) translate(-960 -540)`}><Membrane t={t} /></g></g>}
      {/* magnifying glass: slides in, then its rim grows past the frame edges */}
      <g opacity={1 - smooth((lens - 0.7) / 0.3)}>
        <g transform={`translate(${lerp(1500, cx, smooth(u / 0.6))} ${lerp(900, cy, smooth(u / 0.6))})`}>
          {u <= 0.85 && <circle r={150} fill="rgba(255,255,255,0.35)" />}
          <path d={`M${R * 0.7} ${R * 0.7} L${R * 0.7 + 190} ${R * 0.7 + 190}`} stroke="#6B3E1F" strokeWidth={46} strokeLinecap="round" />
          <circle r={R} fill="none" stroke="#333" strokeWidth={26} />
          <circle r={R} fill="none" stroke={K} strokeWidth={LW} />
        </g>
      </g>
      <BlueBox x={960} y={110} s={pop(u, 1.35)} text="the inner membrane" size={50} />
    </g>
  );
};

export const EtcTeaser: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <FontFaces />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} strokeLinejoin="round">
        {t < 3.4 ? <ShotTitle t={t} /> : t < 6.8 ? <ShotOxygen t={t} /> : <ShotZoom t={t} />}
      </svg>
    </AbsoluteFill>
  );
};
