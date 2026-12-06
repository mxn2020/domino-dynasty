import { measureShot } from "./aim";
import { countDown, settled, standUp, stepDominoes, sway } from "./chain";
import type { Domino, LevelMeta, Phase, Round, TableConfig } from "./types";

function blankDomino(): Domino {
  return { angle: 0, speed: 0, lateral: 0, down: false, tipped: false };
}

export function starCount(round: Round): number {
  const n = round.bestThisRound;
  if (n >= round.star3) {
    return 3;
  }
  if (n >= round.star2) {
    return 2;
  }
  if (n >= round.star1) {
    return 1;
  }
  return 0;
}

export function createRound(config: TableConfig, meta: LevelMeta, phase: Phase = "aim"): Round {
  const dominoes: Domino[] = [];
  let index = 0;
  while (index < config.dominoCount) {
    dominoes.push(blankDomino());
    index += 1;
  }
  return {
    phase,
    yaw: config.startYaw,
    power: config.startPower,
    flicksLeft: config.flicks,
    score: 0,
    bestThisRound: 0,
    hold: 0,
    wobble: 0,
    committed: false,
    reported: false,
    elapsed: 0,
    levelId: meta.id,
    star1: meta.star1,
    star2: meta.star2,
    star3: meta.star3,
    curveMilli: meta.curveMilli,
    shape: meta.shape,
    dominoes,
  };
}

export function stepRound(round: Round, config: TableConfig, dt: number): void {
  if (round.phase === "gate" || round.phase === "result") {
    return;
  }
  round.elapsed += dt;
  if (round.phase === "aim") {
    return;
  }
  if (round.phase === "fall") {
    if (round.wobble > 0) {
      sway(round, config, dt);
    } else {
      stepDominoes(round.dominoes, config, dt);
      round.score = countDown(round);
    }
    if (settled(round)) {
      if (round.score > round.bestThisRound) {
        round.bestThisRound = round.score;
      }
      round.phase = "hold";
      round.hold = config.holdTime;
    }
    return;
  }
  round.hold -= dt;
  if (round.hold > 0) {
    return;
  }
  if (round.flicksLeft <= 0 || starCount(round) >= 3) {
    round.phase = "result";
    return;
  }
  standUp(round);
  round.score = 0;
  round.phase = "aim";
}

export function launchFlick(round: Round, config: TableConfig): boolean {
  if (round.phase !== "aim" || round.flicksLeft <= 0) {
    return false;
  }
  const first = round.dominoes[0];
  if (!first) {
    return false;
  }
  round.flicksLeft -= 1;
  round.phase = "fall";
  round.score = 0;
  round.wobble = 0;
  const shot = measureShot(round.yaw, round.power, config);
  if (!shot.hit) {
    round.wobble = config.wobbleTime;
    return true;
  }
  first.speed = shot.speed;
  first.lateral = shot.lateral;
  return true;
}

export function restartRound(round: Round, config: TableConfig): void {
  const next = createRound(config, metaFrom(round), "aim");
  Object.assign(round, next);
}

function metaFrom(round: Round): LevelMeta {
  return {
    id: round.levelId,
    star1: round.star1,
    star2: round.star2,
    star3: round.star3,
    curveMilli: round.curveMilli,
    shape: round.shape,
  };
}
