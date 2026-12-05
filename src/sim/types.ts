export const SAVE_VERSION = 1;

export type Phase = "aim" | "fall" | "hold" | "result";

export interface Domino {
  angle: number;
  speed: number;
  lateral: number;
  down: boolean;
  tipped: boolean;
}

export interface Round {
  phase: Phase;
  yaw: number;
  power: number;
  flicksLeft: number;
  score: number;
  bestThisRound: number;
  hold: number;
  wobble: number;
  committed: boolean;
  dominoes: Domino[];
}

export interface SaveData {
  version: number;
  best: number;
  rounds: number;
}

export interface Colors {
  sky: string;
  felt: string;
  wood: string;
  domino: string;
  pip: string;
  aim: string;
  aimBad: string;
  floor: string;
}

export interface TableConfig {
  dominoCount: number;
  spacing: number;
  width: number;
  height: number;
  thickness: number;
  startZ: number;
  originGap: number;
  flicks: number;
  startYaw: number;
  startPower: number;
  yawMax: number;
  yawRate: number;
  yawStep: number;
  powerMin: number;
  powerMax: number;
  powerRate: number;
  powerStep: number;
  yawPerPx: number;
  powerPerPx: number;
  hitHalfWidth: number;
  tipPower: number;
  baseSpeed: number;
  glancing: number;
  lateralScale: number;
  contactAngle: number;
  flatAngle: number;
  speedLoss: number;
  minSpeed: number;
  chainHalfWidth: number;
  holdTime: number;
  wobbleTime: number;
  wobbleAmp: number;
  colors: Colors;
}

export interface Texts {
  title: string;
  hintAim: string;
  hintFall: string;
  hintHold: string;
  hintResult: string;
  score: string;
  best: string;
  flicks: string;
  power: string;
  left: string;
  right: string;
  soft: string;
  hard: string;
  flick: string;
  reset: string;
  likely: string;
  none: string;
}
