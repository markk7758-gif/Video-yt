// Screen-space scenes: hook, recap (carrier trucks), mitochondrion tour, end card.
import React from "react";
import { At, ATP, Arrow, Bubble, C, Electron, Hion, Host, INK, Label, O2, Txt, Water, clamp01, lerp, pop, rnd, smooth } from "./doodle";
import { Q, S, talkAt } from "./story";

type P = { t: number };

/** delivery truck carrying electrons */
export const Truck: React.FC<{ x: number; y: number; s?: number; label: string; color: string; load: number; t: number; drive?: number }> = ({ x, y, s = 1, label, color, load, t, drive = 0 }) => {
  const spin = drive * 6;
  const jig = drive > 0 ? Math.sin(t * 30) * 2 : 0;
  return (
    <At x={x} y={y + jig} s={s}>
      {[...Array(load)].map((_, i) => <Electron key={i} x={-130 + i * 48} y={-102 + Math.sin(t * 6 + i) * 5} s={0.85} />)}
      <rect x={-170} y={-80} width={240} height={135} rx={14} fill={color} stroke={INK} strokeWidth={6} />
      <path d="M70 -30 h60 q30 0 40 40 v45 h-100 z" fill="#fff6e0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M90 -15 h35 q15 0 20 25 h-55 z" fill="#bfe6ff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <Txt x={-50} y={-12} size={50} font="Bubble">{label}</Txt>
      {[-110, 110].map((wx) => (
        <g key={wx} transform={`translate(${wx} 62) rotate(${spin * 57})`}>
          <circle r={30} fill="#555" stroke={INK} strokeWidth={5} /><circle r={10} fill="#ddd" />
          <path d="M0 -20 v40 M-20 0 h40" stroke="#ddd" strokeWidth={3} />
        </g>
      ))}
    </At>
  );
};

// ---------------------------------------------------------------- hook
export const Hook: React.FC<P> = ({ t }) => {
  const inhale = smooth((t - 0.1) / 1.1) - smooth((t - Q.out) / 0.7);
  const hostX = lerp(960, 430, smooth((t - Q.where) / 0.6));
  const toTitle = smooth((t - Q.today) / 0.5);
  const o2o = 1 - smooth((t - Q.water0 + 0.1) / 0.25);
  const catchK = smooth((t - Q.electrons0 + 0.4) / 0.9);
  return (
    <g>
      <At x={0} y={0} o={1 - toTitle}>
        <Host x={hostX} y={600} s={1.25 + 0.15 * inhale} t={t} talk={talkAt(t)} mood={t > Q.where && t < Q.spoiler ? "worried" : "happy"} />
        {t > Q.out && t < Q.where + 0.3 && [0, 1, 2].map((i) => (
          <path key={i} d={`M${1150 + i * 30} ${520 + i * 40} q40 -20 80 0`} stroke={INK} strokeWidth={5} fill="none" opacity={1 - clamp01((t - Q.out) / 1.2)} />
        ))}
        <O2 x={1350} y={520} s={pop(t, Q.where) * 1.4} mood={t < Q.spoiler ? "worried" : "happy"} mitt={t > Q.catch} o={o2o} />
        {t > Q.oxygen0 && t < Q.spoiler && <Txt x={1360} y={330} size={140} font="Bubble" color={C.red}>?</Txt>}
        <Label t={t} t0={Q.spoiler} x={1350} y={250} text="SPOILER!" fill="#ffe14d" r={-6} size={60} />
        {t > Q.catch && t < Q.water0 && [0, 1, 2, 3].map((i) => {
          const k = clamp01(catchK * 1.3 - i * 0.1);
          return <Electron key={i} x={lerp(1900 + i * 60, 1225, k)} y={lerp(380 + i * 70, 470, k)} s={1.2} o={1 - smooth((k - 0.92) / 0.08)} />;
        })}
        <Water x={1350} y={540} s={pop(t, Q.water0) * 1.5} />
        {t > Q.water0 - 0.1 && t < Q.water0 + 0.5 && <circle cx={1350} cy={520} r={60 + 300 * (t - Q.water0 + 0.1)} fill="none" stroke={INK} strokeWidth={6} opacity={1 - (t - Q.water0 + 0.1) / 0.6} />}
      </At>
      <At x={0} y={0} o={toTitle}>
        <At x={960} y={360} s={pop(t, Q.etc)} r={-2}>
          <rect x={-760} y={-110} width={1520} height={220} rx={40} fill="#fff" stroke={INK} strokeWidth={7} />
          <Txt x={0} y={0} size={118} font="Bubble" color="#e8505b">Electron Transport Chain</Txt>
        </At>
        <At x={960} y={590} s={pop(t, Q.chemi0)} r={2}>
          <rect x={-520} y={-90} width={1040} height={180} rx={40} fill="#ffe14d" stroke={INK} strokeWidth={7} />
          <Txt x={0} y={0} size={104} font="Bubble">&amp; Chemiosmosis</Txt>
        </At>
        <Txt x={960} y={760} size={52} color="#6b5d7a"><tspan opacity={pop(t, Q.resp)}>part of cellular respiration</tspan></Txt>
        {t > Q.atp0 - 0.3 && [...Array(14)].map((_, i) => {
          const tt = t - (Q.atp0 - 0.3) - rnd(i) * 0.6;
          return tt > 0 ? <ATP key={i} x={100 + i * 133} y={-60 + tt * tt * 900} s={0.9 + rnd(i + 9) * 0.4} r={tt * 200 * (rnd(i + 3) - 0.5)} /> : null;
        })}
        <Host x={1700} y={900} s={0.6} t={t} talk={talkAt(t)} wave={t > Q.today && t < Q.etc ? 1 : 0} />
      </At>
    </g>
  );
};

// ---------------------------------------------------------------- recap: glycolysis, Krebs, the carrier trucks
const Glucose: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <At x={x} y={y} s={s}>
    <path d="M0 -60 L52 -30 L52 30 L0 60 L-52 30 L-52 -30 Z" fill="#fff3a8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <Txt x={0} y={4} size={30}>glucose</Txt>
  </At>
);

export const Recap: React.FC<P> = ({ t }) => {
  const drive = smooth((t - Q.headed) / 1.6);
  return (
    <g>
      <Label t={t} t0={S.recap} x={960} y={90} text="Quick recap" size={64} fill="#c9b6f2" />
      <At x={430} y={330} s={pop(t, Q.glyco)}>
        <Glucose x={-120} y={0} s={1} />
        <Arrow a={[-50, 0]} b={[60, 0]} />
        <Txt x={140} y={-110} size={56} font="Bubble">Glycolysis</Txt>
        <ATP x={140} y={0} s={pop(t, Q.few) * 0.9} /><ATP x={230} y={0} s={pop(t, Q.few + 0.1) * 0.9} />
      </At>
      <At x={1220} y={330} s={pop(t, Q.krebs)}>
        <g transform={`rotate(${t * 40})`}>
          <circle r={80} fill="none" stroke={INK} strokeWidth={7} strokeDasharray="120 40" />
          <path d="M72 -40 l18 30 l-34 2 z" fill={INK} />
        </g>
        <Txt x={0} y={-130} size={56} font="Bubble">Krebs cycle</Txt>
        <ATP x={180} y={0} s={pop(t, Q.few + 0.2) * 0.9} /><ATP x={270} y={0} s={pop(t, Q.few + 0.3) * 0.9} />
      </At>
      <Txt x={960} y={480} size={50} color="#6b5d7a"><tspan opacity={pop(t, Q.few)}>only a few ATP...</tspan></Txt>
      <path d="M-50 930 H1970" stroke={INK} strokeWidth={6} strokeDasharray="60 40" opacity={pop(t, Q.loaded)} />
      <Truck x={500 + drive * 1700} y={800} label="NADH" color={C.I} load={t > Q.hiE ? 4 : 0} t={t} drive={drive > 0 ? (t - Q.headed) * 8 : Math.sin(t * 8) * 0.1} s={pop(t, Q.nadh) * (1 + (t > Q.trucks && t < Q.trucks + 0.4 ? 0.08 : 0))} />
      <Truck x={1180 + drive * 1400} y={800} label="FADH₂" color={C.II} load={t > Q.hiE ? 3 : 0} t={t} drive={drive > 0 ? (t - Q.headed) * 8 : 0} s={pop(t, Q.fadh) * (1 + (t > Q.trucks + 0.2 && t < Q.trucks + 0.6 ? 0.08 : 0))} />
      <Label t={t} t0={Q.loaded + 0.4} x={840} y={610} text="electron carriers" size={48} fill="#fff09a" />
      {t > Q.hiE && t < Q.headed && <Txt x={500} y={630} size={40} color="#b8860b">high-energy e⁻!</Txt>}
      <Host x={1720} y={560} s={0.55} t={t} talk={talkAt(t)} point={t > Q.nadh && t < Q.trucks ? 1 : 0} flip />
    </g>
  );
};

// ---------------------------------------------------------------- mitochondrion tour
const CRISTAE = [-2.65, -2.2, -1.75, -1.3, -0.85, -0.4, 0.4, 0.85, 1.3, 1.75, 2.2, 2.65].map((a, i) => a + (i % 2 ? 0.08 : -0.08));
const innerPath = (rx: number, ry: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 480; i++) {
    const th = (i / 480) * Math.PI * 2 - Math.PI;
    let r = 1;
    for (const c of CRISTAE) { const d = Math.atan2(Math.sin(th - c), Math.cos(th - c)); r -= 0.55 * Math.exp(-((d / 0.05) ** 4)); }
    pts.push(`${(Math.cos(th) * rx * r).toFixed(1)} ${(Math.sin(th) * ry * r).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
};
const INNER = innerPath(690, 320);

export const Mito: React.FC<P> = ({ t }) => {
  const zoom = smooth((t - 60.1) / 1.65);
  const z = 1 + zoom * 5;
  // zoom target: the top edge of the inner membrane, IMS above / matrix below (matches the membrane view)
  const cy = lerp(540, 540 - 318, zoom);
  const hl = (t0: number) => (t > t0 && t < t0 + 1.4 ? 1 : 0);
  return (
    <g>
      <g transform={`translate(960 540) scale(${z}) translate(-960 ${-cy})`}>
        <At x={960} y={540} s={pop(t, S.mito, 0.5)}>
          <ellipse rx={760} ry={380} fill={C.ims} stroke={INK} strokeWidth={9} />
          <path d={INNER} fill={C.matrix} stroke={hl(Q.inner) ? "#e8505b" : INK} strokeWidth={hl(Q.inner) ? 14 : 8} strokeLinejoin="round" />
          {t > Q.matrix && t < Q.matrix + 1.2 && <path d={INNER} fill="#9fe0c4" opacity={0.5 * (1 - (t - Q.matrix) / 1.2)} />}
          {[...Array(10)].map((_, i) => <circle key={i} cx={-500 + i * 110} cy={Math.sin(i * 2.1) * 60} r={10} fill="#8fcfb2" stroke={INK} strokeWidth={3} />)}
          {t > Q.hions && [...Array(26)].map((_, i) => {
            const a = -Math.PI + (i / 26) * Math.PI * 2 + 0.05;
            return <Hion key={i} x={Math.cos(a) * 728} y={Math.sin(a) * 352} s={pop(t, Q.hions + i * 0.06) * 0.55} />;
          })}
        </At>
        <Label t={t} t0={Q.mito} x={960} y={100} text="mitochondrion" size={60} fill="#fff" />
        <Label t={t} t0={Q.inner} x={430} y={880} text="inner membrane" size={46} fill="#ffd6dc" r={3} />
        {t > Q.inner && <Arrow a={[470, 840]} b={[560, 720]} k={smooth((t - Q.inner - 0.2) / 0.4)} />}
        <Label t={t} t0={Q.cristae} x={1360} y={420} text="cristae (folds)" size={46} fill="#fff09a" r={2} />
        {t > Q.cristae && <Arrow a={[1330, 450]} b={[1210, 520]} k={smooth((t - Q.cristae - 0.2) / 0.4)} />}
        {t > Q.surface && <Txt x={1360} y={490} size={36} color="#6b5d7a"><tspan opacity={pop(t, Q.surface)}>= more surface area</tspan></Txt>}
        <Label t={t} t0={Q.matrix} x={900} y={560} text="matrix" size={58} fill="#c8f0de" />
        <Label t={t} t0={Q.outer} x={1550} y={990} text="outer membrane" size={42} fill="#fff" r={-3} />
        {t > Q.outer && <Arrow a={[1500, 950]} b={[1440, 860]} k={smooth((t - Q.outer - 0.2) / 0.4)} />}
        <Label t={t} t0={Q.ims} x={560} y={160} text="intermembrane space" size={46} fill="#ffe0c8" r={-3} />
        {t > Q.ims && <Arrow a={[620, 195]} b={[700, 200]} k={smooth((t - Q.ims - 0.2) / 0.4)} bend={0.4} />}
      </g>
      <At x={0} y={0} o={1 - zoom}>
        {t > Q.keep && t < 60.2 && <Bubble x={1500} y={880} w={640} h={150} s={pop(t, Q.keep)} tail={[-0.1, -1]}>
          <Txt x={0} y={0} size={44}>H⁺ will pile up out here!</Txt>
        </Bubble>}
        <Host x={1780} y={980} s={0.5} t={t} talk={talkAt(t)} point={t > Q.hions ? 1 : 0} />
      </At>
    </g>
  );
};

// ---------------------------------------------------------------- end card
export const End: React.FC<P> = ({ t }) => (
  <g>
    <At x={960} y={540} s={1}>
      <circle r={380 + Math.sin(t * 2) * 10} fill="#fff4c2" />
    </At>
    <Host x={960} y={520} s={1.4 * pop(t, S.end, 0.5)} t={t} talk={talkAt(t)} wave={t > Q.curious - 0.3 ? 1 : 0} />
    <O2 x={430} y={560} s={pop(t, Q.nextTime + 0.6)} />
    <Arrow a={[520, 620]} b={[610, 760]} k={smooth((t - Q.nextTime - 1) / 0.5)} />
    <Water x={650} y={840} s={pop(t, Q.nextTime + 1.4) * 0.9} />
    <At x={1460} y={360} s={pop(t, Q.curious)} r={-5}>
      <rect x={-300} y={-80} width={600} height={160} rx={36} fill="#ffe14d" stroke={INK} strokeWidth={7} />
      <Txt x={0} y={0} size={80} font="Bubble">Stay curious!</Txt>
    </At>
  </g>
);
