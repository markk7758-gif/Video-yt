// "Electron Transport Chain & Chemiosmosis": an original 1920x1080 doodle-style AP Bio explainer.
// Plain SVG per frame: the scene for the current time, wrapped in the line-boil filter, over paper with grain.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { C, Defs, FPS, FontFaces, H, W, smooth } from "./doodle";
import { End, Hook, Mito, Recap } from "./scenes";
import { Membrane } from "./membrane";
import { S, TOTAL } from "./story";

export const ETC_FRAMES = TOTAL;

const sceneAt = (t: number) =>
  t < S.recap ? <Hook t={t} /> : t < S.mito ? <Recap t={t} /> : t < S.chain ? <Mito t={t} /> : t < S.end ? <Membrane t={t} /> : <End t={t} />;

export const EtcVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const xf = smooth((t - (S.chain - 0.35)) / 0.35); // mitochondrion zoom -> membrane crossfade
  const { audio = true } = getInputProps() as { audio?: boolean };
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <FontFaces />
      {audio && <Audio src={staticFile("etc_chemiosmosis/mix.m4a")} />}
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <Defs />
        <rect width={W} height={H} fill={C.paper} />
        <g filter="url(#boil)" strokeLinejoin="round">
          {xf > 0 && xf < 1 ? <><Mito t={t} /><g opacity={xf}><Membrane t={t} /></g></> : sceneAt(t)}
        </g>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
