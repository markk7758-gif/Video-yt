// "Electron Transport Chain & Chemiosmosis": scene boundaries and story cues, in seconds of the voice track
// (word onsets from the ElevenLabs Scribe transcript of videos/etc_chemiosmosis/audio/voice).
import talk from "../../../videos/etc_chemiosmosis/audio/talk.json";
import { FPS } from "./doodle";

export const VOICE_END = 244.41;
export const DUR = VOICE_END + 2.6;
export const TOTAL = Math.round(DUR * FPS);

/** scene starts */
export const S = {
  hook: 0, recap: 19.05, mito: 38.62, chain: 61.75, stairs: 75.15, pump: 84.95, fad: 99.95, oxy: 115.15,
  chemi: 137.75, synth: 160.95, ap: 191.25, sum: 217.1, end: 239.45,
};

/** cue words */
export const Q = {
  // hook
  breath: 0.6, out: 1.44, where: 2.76, oxygen0: 3.38, spoiler: 5.39, catch: 6.86, electrons0: 7.4, water0: 8.9,
  today: 9.95, etc: 11.2, chemi0: 13.04, resp: 15.21, atp0: 18.0,
  // recap
  glyco: 20.49, krebs: 21.82, few: 23.37, loaded: 25.54, nadh: 27.71, fadh: 29.34, trucks: 32.0, hiE: 33.4, headed: 37.0, place: 37.96,
  // mitochondrion
  inner: 40.0, mito: 41.33, cristae: 43.71, surface: 46.06, matrix: 49.67, outer: 51.97, ims: 53.46, keep: 55.32, hions: 57.84, pile: 59.75,
  // chain
  nadh2: 63.11, c1: 65.67, ubi: 68.92, c3: 70.36, cytc: 71.97, c4: 73.89,
  each: 75.26, harder: 77.79, fall: 80.52, downhill: 80.85, ball: 83.01, stair: 84.11,
  // pumping
  released: 85.36, cx1: 88.56, cx3: 88.93, cx4: 89.49, pump: 90.49, intoIMS: 94.19, active: 96.18, against: 98.52,
  // FADH2
  fadh2: 100.08, c2: 104.63, nopump: 107.01, less: 111.72, thanN: 113.44,
  // oxygen
  who: 115.76, veryEnd: 117.89, oxy: 119.03, final: 121.37, grabs: 124.11, picks: 125.71, becomes: 127.99, noOxy: 129.43,
  jam: 131.74, pumpStops: 133.29, atpProd: 135.94,
  // chemiosmosis
  chemi: 138.36, crowded: 142.59, conc: 145.82, charge: 147.99, pmf: 149.94, rush: 153.23, wont: 155.83, except: 157.26, synth: 159.08,
  // ATP synthase
  flow: 162.31, spins: 166.27, wheel: 167.53, phosphate: 171.13, adp: 172.32, makingATP: 173.88, together: 175.07, oxphos: 179.7,
  n26: 183.04, perGlu: 185.98, wayMore: 187.3, glyco2: 188.06,
  // AP exam
  apfav: 191.34, cyanide: 195.89, blocks: 196.51, cantReach: 199.2, stops: 201.64, dnp: 202.93, holes: 205.26, leak: 208.55,
  heat: 213.8, makeATP: 215.98,
  // summary
  r1: 218.65, r2: 224.93, r3: 229.99, r4: 233.53,
  // end
  nextTime: 239.52, curious: 243.31,
};

/** mouth openness 0..1 per video frame (from the voice's loudness envelope) */
const T = talk as number[];
export const talkAt = (t: number) => {
  if (!T.length) return t < VOICE_END ? 0.5 + 0.5 * Math.sin(t * 22) : 0;
  return T[Math.min(T.length - 1, Math.max(0, Math.round(t * FPS)))] ?? 0;
};
