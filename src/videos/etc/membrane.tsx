// The inner mitochondrial membrane, one continuous world from "Here's the chain" to the recap (61.75 s - 239.45 s):
// complexes I-IV, ubiquinone, cytochrome c, ATP synthase, the electron stream, the proton pumps, the H+ crowd in the
// intermembrane space, oxygen catching electrons, the traffic jam, cyanide and DNP. A screen-space overlay layer holds
// banners, labels and the energy staircase. IMS on top, matrix below (same orientation as the end of the zoom-in).
import React from "react";
import { At, ATP, Arrow, C, Electron, Face, Hion, Host, INK, Label, O2, Txt, Water, along, clamp01, lerp, pop, rnd, smooth } from "./doodle";
import { Q, S, talkAt } from "./story";

type P = { t: number };
type Pt = [number, number];

// ---------------- geometry
const TOP = 470, BOT = 610, MID = (TOP + BOT) / 2;
const X = { I: 330, II: 560, Q: 700, III: 880, c: 1040, IV: 1200, SYN: 1590 };
const NADH: Pt = [215, 830], FADH: Pt = [560, 850], O2P: Pt = [1335, 820];
const P_NADH: Pt[] = [NADH, [X.I, 600], [X.I, 540], [X.Q, 540], [X.III, 545], [X.III, 470], [X.c, 440], [X.IV, 470], [X.IV, 590]];
const P_FADH: Pt[] = [FADH, [X.II, 620], [X.Q, 540], [X.III, 545], [X.III, 470], [X.c, 440], [X.IV, 470], [X.IV, 590]];
const TO_O2: Pt[] = [[X.IV, 590], [1260, 700], [O2P[0] - 60, O2P[1] - 20]];
const HOLES = [1000, 1400];

// ---------------- clocks: the chain freezes in the traffic jam and under cyanide
const JAM: Pt = [130.6, S.chemi], CYAN: Pt = [197.1, 202.7];
const frozen = (t: number) => (t >= JAM[0] && t < JAM[1] ? JAM[0] : t >= CYAN[0] && t < CYAN[1] ? CYAN[0] : t);
const inJam = (t: number) => t >= JAM[0] && t < JAM[1];
const inCyan = (t: number) => t >= CYAN[0] && t < CYAN[1];
const dnpOn = (t: number) => t >= Q.holes && t < S.sum;
const o2Present = (t: number) => t >= S.oxy && !(t >= Q.noOxy + 0.2 && t < S.chemi);

// ---------------- camera keys: (time, scale, centre x, centre y)
const CAM: [number, number, number, number][] = [
  [S.chain, 1, 960, 540], [S.fad + 0.5, 1.3, 760, 600], [S.oxy + 0.3, 1.45, 1160, 640], [Q.noOxy + 0.4, 1, 960, 540],
  [S.chemi, 1, 960, 540], [Q.synth - 0.3, 1.6, 1520, 620], [Q.together, 1, 960, 540], [Q.cyanide, 1.35, 1120, 560],
  [Q.dnp, 1, 960, 540],
];
const cam = (t: number) => {
  let cur = CAM[0].slice(1);
  for (const [k, ...v] of CAM.slice(1)) {
    if (t < k) break;
    const u = smooth((t - k) / 1.1);
    cur = cur.map((c, i) => lerp(c, v[i], u));
  }
  return cur as [number, number, number];
};

// ---------------- pieces
const Bilayer: React.FC<{ t: number }> = ({ t }) => {
  const holes = dnpOn(t) ? HOLES.map((h, i) => ({ x: h, r: 34 * pop(t, Q.holes + i * 0.45) })) : [];
  const out = (x: number) => holes.some((h) => Math.abs(x - h.x) < h.r);
  const heads = [];
  for (let x = -220; x < 2140; x += 30) {
    if (out(x)) continue;
    heads.push(
      <g key={x}>
        <path d={`M${x - 4} ${TOP + 12} q-4 25 2 50 M${x + 4} ${TOP + 12} q4 25 -2 50 M${x - 4} ${BOT - 12} q-4 -25 2 -50 M${x + 4} ${BOT - 12} q4 -25 -2 -50`} stroke={C.memDark} strokeWidth={3} fill="none" />
        <circle cx={x} cy={TOP + 4} r={13} fill={C.mem} stroke={INK} strokeWidth={3} />
        <circle cx={x} cy={BOT - 4} r={13} fill={C.mem} stroke={INK} strokeWidth={3} />
      </g>,
    );
  }
  return (
    <g>
      <rect x={-300} y={TOP} width={2500} height={BOT - TOP} fill="#fbecc0" />
      {heads}
      {holes.map((h, i) => h.r > 1 && <ellipse key={i} cx={h.x} cy={MID} rx={h.r} ry={BOT - TOP - 46} fill="#5a4a3a" stroke={INK} strokeWidth={4} opacity={0.85} />)}
    </g>
  );
};

const Blob: React.FC<{ x: number; y0: number; y1: number; w: number; fill: string; name: string; s: number; mood?: "happy" | "worried" | "shock" | "sleep"; bump?: number }> = ({ x, y0, y1, w, fill, name, s, mood = "happy", bump = 0 }) => {
  const h = y1 - y0, cy = (y0 + y1) / 2;
  return (
    <At x={x} y={cy} s={s * (1 + bump * 0.08)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.42} fill={fill} stroke={INK} strokeWidth={6} />
      <path d={`M${-w / 2 + 18} ${-h / 2 + 40} q${w / 2 - 18} -24 ${w - 36} 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />
      <g transform={`translate(0 ${-h / 2 + 64})`}><Face s={0.95} mood={mood} /></g>
      <Txt x={0} y={h / 2 - 50} size={46} font="Bubble">{name}</Txt>
    </At>
  );
};

const Synthase: React.FC<{ t: number; ang: number; s: number }> = ({ t, ang, s }) => (
  <At x={X.SYN} y={0} s={s}>
    <rect x={92} y={TOP - 40} width={26} height={360} rx={12} fill="#6fbfd6" stroke={INK} strokeWidth={5} />
    <rect x={-14} y={BOT - 20} width={28} height={170} fill="#cfeef7" stroke={INK} strokeWidth={5} />
    <g transform={`translate(0 ${MID})`}>
      <rect x={-95} y={-78} width={190} height={156} rx={30} fill={C.syn} stroke={INK} strokeWidth={6} />
      {[...Array(6)].map((_, i) => {
        const a = ((ang + i * 60) * Math.PI) / 180;
        const vis = Math.cos(a);
        return <rect key={i} x={Math.sin(a) * 70 - 9} y={-70} width={18} height={140} rx={8} fill="#4aa7c4" stroke={INK} strokeWidth={3} opacity={0.35 + 0.65 * clamp01(vis)} />;
      })}
    </g>
    <g transform={`translate(0 ${BOT + 190})`}>
      <ellipse rx={110} ry={88} fill={C.syn} stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={(i - 1) * 62} cy={10} rx={30} ry={52} fill="#b9e6f2" stroke={INK} strokeWidth={3} />)}
      <g transform="translate(0 -30)"><Face s={0.95} mood={t > Q.wont && t < Q.flow ? "worried" : "happy"} /></g>
    </g>
  </At>
);

const Cyanide: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <At x={x} y={y} s={s} r={-12}>
    <rect x={-50} y={-80} width={100} height={150} rx={20} fill="#c7f0a0" stroke={INK} strokeWidth={6} />
    <rect x={-24} y={-118} width={48} height={42} rx={8} fill="#9b7653" stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-15} r={24} fill="#fff" stroke={INK} strokeWidth={4} />
    <path d="M-9 -20 h6 M3 -20 h6 M-6 0 v8 M0 0 v8 M6 0 v8" stroke={INK} strokeWidth={4} />
    <Txt x={0} y={40} size={30} font="Bubble">CN⁻</Txt>
  </At>
);

const Flame: React.FC<{ x: number; y: number; s: number; t: number; i: number }> = ({ x, y, s, t, i }) => {
  const f = 1 + 0.15 * Math.sin(t * 18 + i * 2);
  return (
    <At x={x} y={y} s={s}>
      <path d={`M0 ${-70 * f} C 30 -30 40 -10 40 10 A 40 40 0 0 1 -40 10 C -40 -10 -20 -20 0 ${-70 * f} Z`} fill="#ff8a3d" stroke={INK} strokeWidth={5} />
      <path d={`M0 ${-30 * f} C 14 -10 20 0 20 12 A 20 20 0 0 1 -20 12 C -20 0 -8 -8 0 ${-30 * f} Z`} fill="#ffe14d" />
    </At>
  );
};

// ---------------- the world
const World: React.FC<P> = ({ t }) => {
  const te = frozen(t);
  const shake = inJam(t) || inCyan(t) ? Math.sin(t * 40) * 3 : 0;
  const pumpsOn = (from: number) => t >= from && !inJam(t) && !inCyan(t);
  const sum = t >= S.sum;
  const elems: React.ReactNode[] = [];

  // ---- H+ crowd in the IMS (grows as the pumps run) and the few in the matrix
  const nIMS = Math.round(clamp01((t - S.pump) / 55) * 40 + 4);
  const push = t > Q.rush && t < Q.flow ? Math.max(0, Math.sin((t - Q.rush) * 5)) * 22 : 0;
  for (let i = 0; i < 44; i++) {
    if (t < S.mito + 1 || i >= nIMS) continue;
    const x = -60 + rnd(i) * 2040, y = 150 + rnd(i + 50) * 270 + (t > Q.crowded && t < Q.flow ? 30 * rnd(i + 7) : 0);
    elems.push(<Hion key={`h${i}`} x={x + Math.sin(t * 1.7 + i) * 8} y={y + Math.cos(t * 1.3 + i * 2) * 8 + push * rnd(i + 3)} s={0.95} />);
  }
  for (let i = 0; i < 5; i++) elems.push(<Hion key={`m${i}`} x={140 + i * 420 + Math.sin(t + i) * 10} y={960 + rnd(i + 90) * 60} s={0.9} />);

  // ---- proton pumps: I, III, IV push H+ from the matrix up into the IMS
  ([["I", Q.cx1], ["III", Q.cx3], ["IV", Q.cx4]] as const).forEach(([k, a]) => {
    if (t < a) return;
    const tp = frozen(t);
    for (let j = Math.max(0, Math.floor((tp - a) / 1.3) - 2); j <= Math.floor((tp - a) / 1.3); j++) {
      const u = (tp - a - j * 1.3) / 1.7;
      if (u < 0 || u > 1) continue;
      const x = X[k] + 48 + Math.sin(u * 9) * 6;
      elems.push(<Hion key={`p${k}${j}`} x={x} y={lerp(860, 330, smooth(u))} o={1 - smooth((u - 0.85) / 0.15)} />);
    }
  });

  // ---- H+ back through ATP synthase (and through the DNP holes)
  if (t >= Q.flow - 1) {
    const rate = dnpOn(t) && t > Q.leak ? 2.2 : 0.75;
    for (let j = Math.max(0, Math.floor((t - Q.flow + 1) / rate) - 3); j <= Math.floor((t - Q.flow + 1) / rate); j++) {
      const u = (t - (Q.flow - 1) - j * rate) / 1.8;
      if (u < 0 || u > 1) continue;
      const [x, y] = along([[X.SYN - 40, 330], [X.SYN - 40, 470], [X.SYN, 610], [X.SYN + 60 * (rnd(j) - 0.5) * 4, 990]], u);
      elems.push(<Hion key={`s${j}`} x={x} y={y} o={1 - smooth((u - 0.85) / 0.15)} />);
    }
  }
  if (dnpOn(t) && t > Q.leak - 0.6) {
    HOLES.forEach((hx, h) => {
      for (let j = Math.floor((t - Q.leak) / 0.5) - 3; j <= Math.floor((t - Q.leak) / 0.5); j++) {
        const u = (t - Q.leak + 0.6 - j * 0.5 - h * 0.2) / 1.3;
        if (u < 0 || u > 1) continue;
        elems.push(<Hion key={`l${h}${j}`} x={hx + Math.sin(u * 8 + j) * 8} y={lerp(330, 900, smooth(u))} o={1 - smooth((u - 0.85) / 0.15)} />);
      }
    });
  }

  // ---- electrons
  const ePath = (t: number) => (t < S.oxy - 1 ? P_NADH : [...P_NADH, ...TO_O2.slice(1)]);
  if (t < S.stairs) {
    // the first pair walks the chain as each carrier is named
    const keys: [number, number][] = [[Q.nadh2, 0], [Q.c1 + 0.3, 2], [Q.ubi + 0.3, 3], [Q.c3 + 0.3, 5], [Q.cytc + 0.3, 6], [Q.c4 + 0.3, 8]];
    let pi = 0;
    for (let k = 1; k < keys.length; k++) if (t >= keys[k - 1][0]) pi = lerp(keys[k - 1][1], keys[k][1], smooth((t - keys[k - 1][0] - 0.2) / 0.9));
    const seg = Math.min(P_NADH.length - 2, Math.floor(pi)), u = pi - seg;
    const p = [lerp(P_NADH[seg][0], P_NADH[seg + 1][0], u), lerp(P_NADH[seg][1], P_NADH[seg + 1][1], u)];
    if (t > Q.c1 - 0.2) [0, 1].forEach((i) => elems.push(<Electron key={`f${i}`} x={p[0] + (i - 0.5) * 34} y={p[1] - 4} s={pop(t, Q.c1 - 0.2)} />));
  } else if (t >= S.pump) {
    const stream = (path: Pt[], t0: number, every: number, dur: number, tag: string, until = 1e9) => {
      for (let j = Math.max(0, Math.floor((te - t0) / every) - 6); j <= Math.floor((te - t0) / every); j++) {
        const s0 = t0 + j * every;
        if (s0 > until) continue;
        let u = (te - s0) / dur;
        if (u < 0 || u > 1) continue;
        if (inJam(t) || inCyan(t)) u = Math.min(u, 0.93 - 0.06 * ((Math.floor((te - t0) / every) - j) % 6));
        const [x, y] = along(path, u);
        const fade = o2Present(t) || sum ? 1 - smooth((u - 0.95) / 0.05) : 1 - smooth((u - 0.8) / 0.08);
        elems.push(<Electron key={`${tag}${j}`} x={x + shake} y={y} o={fade} />);
      }
    };
    stream(ePath(t), S.pump - 3, 1.5, 6, "n");
    if (t >= Q.fadh2 + 1) stream(t < S.oxy - 1 ? P_FADH : [...P_FADH, ...TO_O2.slice(1)], Q.fadh2 + 1, 3, 6, "f");
  }

  // ---- water made by oxygen
  if (t > Q.becomes - 0.3 && o2Present(t)) {
    for (let j = 0; j <= Math.floor((t - Q.becomes) / 2.5); j++) {
      const u = (t - Q.becomes - j * 2.5) / 3;
      if (u < 0 || u > 1) continue;
      elems.push(<Water key={`w${j}`} x={O2P[0] + 120 + u * 180} y={O2P[1] + 60 + u * 120} s={0.5 * pop(t, Q.becomes + j * 2.5)} o={1 - smooth((u - 0.7) / 0.3)} />);
    }
  }

  const ang = t > Q.flow - 1 ? (t - Q.flow + 1) * (dnpOn(t) && t > Q.leak ? 60 : 160) : 0;
  const sick = inCyan(t);
  return (
    <g transform={`translate(${shake} 0)`}>
      <rect x={-400} y={-400} width={2800} height={TOP + 400} fill={C.ims} />
      <rect x={-400} y={BOT} width={2800} height={900} fill={C.matrix} />
      {dnpOn(t) && t > Q.heat && <rect x={-400} y={BOT} width={2800} height={900} fill="#ffb27a" opacity={0.35 * smooth((t - Q.heat) / 0.8)} />}
      <Bilayer t={t} />
      <Blob x={X.I} y0={395} y1={720} w={180} fill={C.I} name="I" s={pop(t, Q.c1)} bump={pop(t, Q.cx1) * (t < Q.cx1 + 0.4 ? 1 : 0)} />
      <Blob x={X.II} y0={545} y1={700} w={130} fill={C.II} name="II" s={pop(t, Q.fadh2 + 0.5)} mood={t > Q.nopump && t < Q.less ? "worried" : "happy"} />
      <At x={X.III} y={0} s={1}><Blob x={0} y0={405} y1={720} w={165} fill={C.III} name="III" s={pop(t, Q.c3)} bump={t > Q.cx3 && t < Q.cx3 + 0.4 ? 1 : 0} /></At>
      <Blob x={X.IV} y0={405} y1={720} w={165} fill={C.IV} name="IV" s={pop(t, Q.c4)} mood={sick ? "shock" : "happy"} bump={t > Q.cx4 && t < Q.cx4 + 0.4 ? 1 : 0} />
      <At x={X.Q} y={540} s={pop(t, Q.ubi)}><circle r={38} fill={C.Q} stroke={INK} strokeWidth={5} /><Txt x={0} y={2} size={40} font="Bubble">Q</Txt></At>
      <At x={X.c} y={430} s={pop(t, Q.cytc)}><circle r={36} fill={C.cyt} stroke={INK} strokeWidth={5} /><Txt x={0} y={2} size={40} font="Bubble">c</Txt></At>
      <Synthase t={t} ang={ang} s={pop(t, Q.synth - 0.6)} />
      {elems}
      {t > Q.nadh2 - 0.3 && <Carriers t={t} />}
      {o2Present(t) && <O2 x={O2P[0]} y={O2P[1]} s={pop(t, Q.oxy - 0.2) * 0.9} mitt mood={sum ? "happy" : "happy"} />}
      {t > Q.noOxy && t < Q.noOxy + 0.6 && <circle cx={O2P[0]} cy={O2P[1]} r={60 + (t - Q.noOxy) * 300} fill="none" stroke={INK} strokeWidth={5} opacity={1 - (t - Q.noOxy) / 0.6} />}
      {t > Q.cyanide - 0.4 && t < CYAN[1] + 0.3 && <Cyanide x={X.IV + 40} y={lerp(-200, 330, smooth((t - Q.cyanide + 0.4) / 0.8))} s={1 - smooth((t - CYAN[1]) / 0.3)} />}
      {dnpOn(t) && t > Q.heat - 0.2 && HOLES.flatMap((hx, h) => [0, 1, 2].map((i) => <Flame key={`fl${h}${i}`} x={hx - 90 + i * 90} y={930 + (i % 2) * 30} s={pop(t, Q.heat + h * 0.2 + i * 0.1) * 0.9} t={t} i={i + h * 3} />))}
    </g>
  );
};

/** the carrier trucks parked in the matrix (NADH from the chain intro, FADH2 from its own scene) */
const Carriers: React.FC<P> = ({ t }) => (
  <g>
    <At x={NADH[0]} y={NADH[1] + 40} s={pop(t, Q.nadh2) * 0.75}>
      <rect x={-110} y={-55} width={220} height={110} rx={20} fill={C.I} stroke={INK} strokeWidth={6} />
      <Txt x={0} y={2} size={52} font="Bubble">NADH</Txt>
    </At>
    {t > Q.fadh2 && <At x={FADH[0]} y={FADH[1] + 50} s={pop(t, Q.fadh2) * 0.75}>
      <rect x={-120} y={-55} width={240} height={110} rx={20} fill={C.II} stroke={INK} strokeWidth={6} />
      <Txt x={0} y={2} size={52} font="Bubble">FADH₂</Txt>
    </At>}
  </g>
);

// ---------------- energy staircase (75.15 - 84.95)
const STEPS = ["NADH", "I", "Q", "III", "cyt c", "IV", "O₂"];
const Stairs: React.FC<P> = ({ t }) => {
  const x0 = 330, y0 = 230, dx = 210, dy = 105;
  const k = clamp01((t - Q.fall) / (Q.stair + 0.6 - Q.fall)) * (STEPS.length - 1);
  const i = Math.min(STEPS.length - 2, Math.floor(k)), u = k - i;
  const bx = x0 + (i + u) * dx + 60, by = y0 + i * dy - 46 - Math.sin(u * Math.PI) * 70 + (u > 0.5 ? dy * smooth((u - 0.5) * 2) : 0);
  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill={C.paper} />
      <Arrow a={[170, 900]} b={[170, 200]} k={pop(t, S.stairs)} />
      <Txt x={110} y={560} size={46}><tspan opacity={pop(t, S.stairs)}>energy</tspan></Txt>
      {STEPS.map((s, j) => (
        <At key={s} x={x0 + j * dx} y={y0 + j * dy} s={pop(t, Q.each + j * 0.22)}>
          <rect x={0} y={0} width={dx + 8} height={1000 - (y0 + j * dy)} fill={[C.I, C.I, C.Q, C.III, C.cyt, C.IV, C.o2][j]} stroke={INK} strokeWidth={6} />
          <Txt x={dx / 2 + 4} y={44} size={44} font="Bubble">{s}</Txt>
        </At>
      ))}
      {t > Q.harder && <At x={1180} y={180} s={pop(t, Q.harder)} r={-3}>
        <rect x={-360} y={-60} width={720} height={120} rx={26} fill="#fff" stroke={INK} strokeWidth={5} />
        <Txt x={0} y={0} size={46}>each one pulls e⁻ harder →</Txt>
      </At>}
      {t > Q.fall - 0.3 && <Electron x={t < Q.fall ? x0 + 60 : bx} y={t < Q.fall ? y0 - 46 : by} s={1.5} />}
      <Label t={t} t0={Q.downhill} x={1500} y={330} text="downhill in energy!" size={46} fill="#fff09a" r={4} />
    </g>
  );
};

// ---------------- screen-space overlays
const Banner: React.FC<{ t: number; t0: number; t1?: number; text: string; fill?: string; y?: number; size?: number }> = ({ t, t0, t1 = 1e9, text, fill = "#fff", y = 74, size = 56 }) =>
  t < t1 ? <Label t={t} t0={t0} x={960} y={y} text={text} size={size} fill={fill} r={-1.5} /> : null;

const Bars: React.FC<{ t: number; t0: number; rows: [string, number, string, string][]; x: number; y: number; title?: string }> = ({ t, t0, rows, x, y, title }) => (
  <At x={x} y={y} s={pop(t, t0)}>
    <rect x={-40} y={title ? -100 : -50} width={820} height={rows.length * 110 + (title ? 120 : 70)} rx={26} fill="#fff" stroke={INK} strokeWidth={5} />
    {title && <Txt x={370} y={-50} size={44} font="Bubble">{title}</Txt>}
    {rows.map(([name, v, col, lab], i) => (
      <g key={name} transform={`translate(0 ${i * 110})`}>
        <Txt x={0} y={30} size={40} anchor="start">{name}</Txt>
        <rect x={260} y={5} width={Math.max(1, 440 * v * smooth((t - t0 - 0.3 - i * 0.4) / 0.7))} height={50} rx={12} fill={col} stroke={INK} strokeWidth={4} />
        <Txt x={270 + 440 * v * smooth((t - t0 - 0.3 - i * 0.4) / 0.7) + 14} y={30} size={40} anchor="start">{lab}</Txt>
      </g>
    ))}
  </At>
);

const Overlay: React.FC<P> = ({ t }) => (
  <g>
    {t < S.sum && <>
      <Txt x={40} y={52} size={40} anchor="start" stroke color="#b0603a">intermembrane space</Txt>
      <Txt x={40} y={1036} size={40} anchor="start" stroke color="#2f8a63">matrix</Txt>
    </>}
    {/* chain */}
    <Banner t={t} t0={S.chain + 0.2} t1={S.stairs} text="the electron transport chain" fill="#ffd6dc" />
    {/* pumping */}
    <Banner t={t} t0={Q.pump} t1={S.fad} text="pumps H⁺ into the intermembrane space" fill="#ffe0c8" />
    <Label t={t} t0={Q.active} x={1500} y={190} text="ACTIVE TRANSPORT" size={50} fill="#ffe14d" r={3} />
    {t > Q.against && t < S.fad && <Txt x={1500} y={260} size={38} stroke><tspan opacity={pop(t, Q.against)}>(against the gradient ↑)</tspan></Txt>}
    {/* FADH2 */}
    {t >= S.fad && t < S.oxy && <>
      <Banner t={t} t0={Q.fadh2} text="FADH₂ enters at complex II" fill="#e4dafb" />
      {t > Q.nopump && <At x={700} y={300} s={pop(t, Q.nopump)} r={4}>
        <rect x={-190} y={-50} width={380} height={100} rx={22} fill="#fff" stroke={C.red} strokeWidth={6} />
        <Txt x={0} y={0} size={44} color={C.red}>II: no H⁺ pumping ✗</Txt>
      </At>}
      {t > Q.less - 0.3 && <Bars t={t} t0={Q.less - 0.3} x={1040} y={760} title="ATP per carrier" rows={[["NADH", 1, C.I, "≈ 2.5"], ["FADH₂", 0.6, C.II, "≈ 1.5"]]} />}
    </>}
    {/* oxygen */}
    {t >= S.oxy && t < S.chemi && <>
      <Banner t={t} t0={Q.final} t1={Q.noOxy} text="O₂ = final electron acceptor" fill="#cfe6ff" />
      {t > Q.picks && t < Q.noOxy && <At x={960} y={180} s={pop(t, Q.picks)}>
        <rect x={-380} y={-55} width={760} height={110} rx={24} fill="#fff" stroke={INK} strokeWidth={5} />
        <Txt x={0} y={0} size={50}>½O₂ + 2e⁻ + 2H⁺ → H₂O</Txt>
      </At>}
      <Banner t={t} t0={Q.noOxy} text="No O₂?" fill="#ffd6dc" size={64} />
      <Label t={t} t0={Q.jam} x={1250} y={250} text="TRAFFIC JAM" size={60} fill="#ffe14d" r={-5} />
      <Label t={t} t0={Q.pumpStops} x={560} y={250} text="pumping stops" size={50} fill="#fff" r={3} />
      {t > Q.atpProd && <At x={1640} y={360} s={pop(t, Q.atpProd)}><ATP x={0} y={0} s={1.4} /><path d="M-60 -60 L60 60 M60 -60 L-60 60" stroke={C.red} strokeWidth={14} strokeLinecap="round" /></At>}
    </>}
    {/* chemiosmosis */}
    {t >= S.chemi && t < S.synth && <>
      <Banner t={t} t0={Q.chemi} text="CHEMIOSMOSIS" fill="#ffe14d" size={70} />
      <Label t={t} t0={Q.conc} x={420} y={200} text="HIGH [H⁺]" size={52} fill="#ffd6dc" r={-3} />
      <Label t={t} t0={Q.conc + 0.4} x={420} y={830} text="low [H⁺]" size={52} fill="#fff" r={2} />
      {t > Q.charge && <>
        {[0, 1, 2, 3, 4].map((i) => <Txt key={i} x={760 + i * 180} y={210 + (i % 2) * 40} size={80} color={C.red} stroke><tspan opacity={pop(t, Q.charge + i * 0.08)}>+</tspan></Txt>)}
        {[0, 1, 2, 3, 4].map((i) => <Txt key={i} x={760 + i * 180} y={860 + (i % 2) * 40} size={80} color="#3a6fd8" stroke><tspan opacity={pop(t, Q.charge + 0.3 + i * 0.08)}>−</tspan></Txt>)}
      </>}
      <Label t={t} t0={Q.pmf} x={960} y={330} text="proton-motive force" size={54} fill="#c8f0de" r={2} />
      {t > Q.wont && t < Q.except && <Txt x={760} y={420} size={60} font="Bubble" color={C.red} stroke><tspan opacity={pop(t, Q.wont)}>BLOCKED!</tspan></Txt>}
      {t > Q.except && <path fillRule="evenodd" d={`M0 0 H1920 V1080 H0 Z M${X.SYN - 200} 560 a200 330 0 1 0 400 0 a200 330 0 1 0 -400 0 Z`} fill="#000" opacity={0.42 * smooth((t - Q.except) / 0.5)} />}
      <Label t={t} t0={Q.synth} x={1240} y={850} text="ATP synthase" size={56} fill="#cfeef7" r={-3} />
    </>}
    {/* ATP synthase */}
    {t >= S.synth && t < S.ap && <>
      <Banner t={t} t0={S.synth} t1={Q.together} text="H⁺ flow DOWN their gradient" fill="#cfeef7" />
      <Label t={t} t0={Q.wheel} x={1000} y={300} text="spins like a water wheel!" size={48} fill="#fff09a" r={-3} />
      {t > Q.phosphate - 0.3 && t < Q.together && <At x={1000} y={880} s={pop(t, Q.phosphate - 0.3)}>
        <rect x={-330} y={-60} width={660} height={120} rx={26} fill="#fff" stroke={INK} strokeWidth={5} />
        <Txt x={-120} y={0} size={50}>ADP + Pᵢ →</Txt>
        <ATP x={190} y={0} s={pop(t, Q.makingATP) * 1.1} />
      </At>}
      {t > Q.together && <At x={960} y={250} s={pop(t, Q.together)}>
        <rect x={-760} y={-120} width={1520} height={240} rx={30} fill="#fff" stroke={INK} strokeWidth={6} />
        <Txt x={0} y={-50} size={56}>ETC + chemiosmosis =</Txt>
        <Txt x={0} y={40} size={72} font="Bubble" color="#e8505b"><tspan opacity={pop(t, Q.oxphos)}>oxidative phosphorylation</tspan></Txt>
      </At>}
      {t > Q.n26 && <Bars t={t} t0={Q.n26} x={560} y={620} rows={[["ox. phos.", 1, C.atp, "26–28 ATP"], ["glyc. + Krebs", 0.15, "#ddd", "4 ATP"]]} />}
    </>}
    {/* AP exam */}
    {t >= S.ap && t < S.sum && <>
      <Banner t={t} t0={Q.apfav} text="★ AP EXAM FAVORITE ★" fill="#ffe14d" size={62} />
      <Label t={t} t0={Q.blocks} x={600} y={240} text="cyanide blocks complex IV" size={48} fill="#fff" r={-2} />
      {t > Q.stops && t < Q.dnp && <Txt x={600} y={320} size={52} font="Bubble" color={C.red} stroke><tspan opacity={pop(t, Q.stops)}>chain stops!</tspan></Txt>}
      <Label t={t} t0={Q.dnp} x={1250} y={230} text="DNP = uncoupler" size={50} fill="#ffd6dc" r={3} />
      {t > Q.holes && <Txt x={1250} y={310} size={40} stroke><tspan opacity={pop(t, Q.holes)}>pokes holes → H⁺ leak</tspan></Txt>}
      <Label t={t} t0={Q.heat} x={700} y={780} text="energy lost as HEAT" size={52} fill="#ffb27a" r={-3} />
      {t > Q.makeATP && <At x={1700} y={780} s={pop(t, Q.makeATP)}><ATP x={0} y={0} s={1.3} /><path d="M-55 -55 L55 55 M55 -55 L-55 55" stroke={C.red} strokeWidth={13} strokeLinecap="round" /></At>}
    </>}
    {/* recap */}
    {t >= S.sum && <>
      <Banner t={t} t0={S.sum} text="Let's recap!" fill="#c9b6f2" size={62} />
      <Step t={t} t0={Q.r1} n={1} x={560} y={200} text="e⁻ move down the chain" />
      <Step t={t} t0={Q.r2} n={2} x={1340} y={200} text="pumps H⁺ into the IMS" />
      <Step t={t} t0={Q.r3} n={3} x={900} y={980} text="O₂ + e⁻ + H⁺ → H₂O" />
      <Step t={t} t0={Q.r4} n={4} x={1400} y={980} text="H⁺ → ATP synthase → ATP" small />
    </>}
  </g>
);

const Step: React.FC<{ t: number; t0: number; n: number; x: number; y: number; text: string; small?: boolean }> = ({ t, t0, n, x, y, text, small }) => (
  <At x={x} y={y} s={pop(t, t0)} r={n % 2 ? -2 : 2}>
    <rect x={-300} y={-52} width={600} height={104} rx={24} fill="#fff" stroke={INK} strokeWidth={5} />
    <circle cx={-300} cy={-52} r={34} fill="#ffe14d" stroke={INK} strokeWidth={5} />
    <Txt x={-300} y={-50} size={44} font="Bubble">{n}</Txt>
    <Txt x={10} y={2} size={small ? 40 : 44}>{text}</Txt>
  </At>
);

/** ATP coins popping out of the synthase head */
const ATPout: React.FC<P> = ({ t }) => {
  if (t < Q.makingATP - 0.4) return null;
  const every = dnpOn(t) && t > Q.leak ? 4 : 1.4;
  const out: React.ReactNode[] = [];
  for (let j = Math.max(0, Math.floor((t - Q.makingATP) / every) - 3); j <= Math.floor((t - Q.makingATP) / every); j++) {
    const u = (t - Q.makingATP - j * every) / 2.4;
    if (u < 0 || u > 1) continue;
    out.push(<ATP key={j} x={X.SYN + 120 + u * 220} y={BOT + 190 + Math.sin(u * Math.PI) * -60 + u * 120} s={pop(t, Q.makingATP + j * every) * 0.8} o={1 - smooth((u - 0.75) / 0.25)} />);
  }
  return <>{out}</>;
};

export const Membrane: React.FC<P> = ({ t }) => {
  if (t >= S.stairs && t < S.pump) return <Stairs t={t} />;
  const [s, cx, cy] = cam(t);
  return (
    <g>
      <g transform={`translate(960 540) scale(${s}) translate(${-cx} ${-cy})`}>
        <World t={t} />
        <ATPout t={t} />
      </g>
      <Overlay t={t} />
      <Host x={1830} y={1000} s={0.42} t={t} talk={talkAt(t)} mood={inJam(t) || inCyan(t) ? "worried" : "happy"} point={t > Q.except && t < Q.flow ? 1 : 0} />
    </g>
  );
};
