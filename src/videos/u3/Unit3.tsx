// "AP Bio Unit 3 Review: Cellular Energy in 15 Minutes" on the ElevenLabs "M" voiceover. Every beat is keyed to a
// sentence start found from the audio (cues.json, scripts/u3_cues.py). Same look and post as the ETC video:
// drawings held on fours, line boil added after rendering (scripts/u3_master.sh).
import React from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { FPS, FontFaces, H, W } from "../etc/doodle";
import { END, T } from "./kit";
import * as P1 from "./part1";
import * as P2 from "./part2";
import * as P3 from "./part3";
import * as P4 from "./part4";
import * as P5 from "./part5";

export const U3_FRAMES = Math.ceil((END + 2.5) * FPS);

// [start sentence, shot]; each shot runs until the next one starts
const SHOTS: [number, React.FC<{ t: number }>][] = [
  [0, P1.ShotHook], [T("Every living thing needs energy"), P1.ShotStory], [T("Part one: enzymes"), P1.ShotPart1],
  [T("Cells need to run thousands"), P1.ShotReactions], [T("Here's how they speed things up"), P1.ShotHill], [T("This shows up on the exam as a graph"), P1.ShotGraph],
  [T("Now, how does an enzyme work"), P1.ShotActive], [T("Since an enzyme's job depends"), P1.ShotEnv], [T("Let's start with temperature"), P1.ShotTemp],
  [T("pH works in a similar way"), P1.ShotPH], [T("What about substrate concentration"), P1.ShotSubstrate], [T("Next up: inhibitors"), P1.ShotInhib],
  [T("Some enzymes also need helpers"), P1.ShotHelpers],
  [T("Part two: cellular energy"), P2.ShotPart2], [T("Before we get to photosynthesis"), P2.ShotThermo], [T("So how do living things stay"), P2.ShotInput],
  [T("Reactions come in two types"), P2.ShotCoupling], [T("ATP, or adenosine triphosphate"), P2.ShotAtp],
  [T("Part three: photosynthesis"), P3.ShotPart3], [T("Photosynthesis captures light energy"), P3.ShotPsEq], [T("In plants and algae"), P3.ShotChloro],
  [T("The pigments are organized into two groups"), P3.ShotThylakoid], [T("Stage two is the Calvin cycle"), P3.ShotCalvin], [T("One evolution connection"), P3.ShotCyano],
  [T("Part four: cellular respiration"), P4.ShotPart4], [T("Cellular respiration does the opposite"), P4.ShotRespEq], [T("Aerobic respiration happens in four steps"), P4.ShotSteps],
  [T("Step four is oxidative phosphorylation"), P4.ShotOxPhos], [T("Quick tip: in prokaryotes"), P4.ShotProkBrown], [T("So what happens when there's no oxygen"), P4.ShotNoO2],
  [T("The solution is fermentation"), P4.ShotFerment],
  [T("Part five: variation and fitness"), P5.ShotPart5], [T("The last idea in this unit"), P5.ShotVariation], [T("Let's put it all together"), P5.ShotTogether],
  [T("Now pause the video"), P5.ShotQuiz], [T("If you got all four"), P5.ShotEnd],
];
const sceneAt = (t: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0] - 0.15) i++; // cut a hair before the line
  const Shot = SHOTS[i][1];
  return <Shot t={t} />;
};

const GRAIN = staticFile("etc_chemiosmosis/fx/grain.png");
const useFx = () => {
  const [h] = React.useState(() => delayRender("fx"));
  React.useEffect(() => {
    Promise.all([new Promise((res) => { const im = new Image(); im.onload = im.onerror = res; im.src = GRAIN; }), document.fonts.load("40px Title"), document.fonts.load("40px Hand"), document.fonts.load("40px Bubble")])
      .then(() => continueRender(h));
  }, [h]);
};
/** drawings=true: one frame per held drawing (7.5 fps, no audio) for scripts/u3_master.sh */
export const Unit3: React.FC<{ drawings?: boolean; at?: number }> = ({ drawings, at }) => {
  useFx();
  const f = useCurrentFrame() * (drawings ? 4 : 1), t = at ?? Math.floor(f / 4) * 4 / FPS;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <FontFaces />
      {!drawings && at === undefined && <Audio src={staticFile("u3/mix.m4a")} />}
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} strokeLinejoin="round">
        {sceneAt(t)}
        <image href={GRAIN} width={W} height={H} preserveAspectRatio="none" />
        <defs><radialGradient id="vigU" cx="50%" cy="50%" r="75%"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#001030" stopOpacity="0.22" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#vigU)" />
      </svg>
    </AbsoluteFill>
  );
};
