import { measureShot } from "./aim";
import { countDown, settled, standUp, stepDominoes, sway } from "./chain";
import type { Domino, Round, TableConfig } from "./types";

function blankDomino(): Domino {
  return { angle: 0, speed: 0, lateral: 0, down: false, tipped: false };
}

export function createRound(config: TableConfig): Round {
  const dominoes: Domino[] = [];
  let index = 0;
  while (index < config.dominoCount) {
    dominoes.push(blankDomino());
    index += 1;
  }
  return {
    phase: "aim",
    yaw: config.startYaw,
    power: config.startPower,
    flicksLeft: config.flicks,
    score: 0,
    bestThisRound: 0,
    hold: 0,
    wobble: 0,
    committed: false,
    dominoes,
  };
}

export function stepRound(round: Round, config: TableConfig, dt: number): void {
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
  if (round.phase !== "hold") {
    return;
  }
  round.hold -= dt;
  if (round.hold > 0) {
    return;
  }
  if (round.flicksLeft <= 0) {
    round.phase = "result";
    return;
  }
  standUp(round);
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
  const next = createRound(config);
  round.phase = next.phase;
  round.yaw = next.yaw;
  round.power = next.power;
  round.flicksLeft = next.flicksLeft;
  round.score = next.score;
  round.bestThisRound = next.bestThisRound;
  round.hold = next.hold;
  round.wobble = next.wobble;
  round.committed = false;
  round.dominoes = next.dominoes;
}
