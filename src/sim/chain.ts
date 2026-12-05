import type { Domino, Round, TableConfig } from "./types";

export function countDown(round: Round): number {
  let count = 0;
  for (const domino of round.dominoes) {
    if (domino.down) {
      count += 1;
    }
  }
  return count;
}

function pushNext(list: Domino[], index: number, config: TableConfig): void {
  const current = list[index];
  const next = list[index + 1];
  if (!current || !next) {
    return;
  }
  if (Math.abs(current.lateral) > config.chainHalfWidth) {
    return;
  }
  const give = current.speed - config.speedLoss;
  if (give < config.minSpeed) {
    return;
  }
  next.speed = give;
  next.lateral = current.lateral;
}

export function stepDominoes(list: Domino[], config: TableConfig, dt: number): void {
  let index = 0;
  while (index < list.length) {
    const domino = list[index];
    if (domino && domino.speed > 0 && !domino.down) {
      domino.angle += domino.speed * dt;
      if (!domino.tipped && domino.angle >= config.contactAngle) {
        domino.tipped = true;
        pushNext(list, index, config);
      }
      if (domino.angle >= config.flatAngle) {
        domino.angle = config.flatAngle;
        domino.speed = 0;
        domino.down = true;
      }
    }
    index += 1;
  }
}

function pulse(time: number): number {
  const scaled = time * 7;
  const frac = scaled - Math.floor(scaled);
  if (frac < 0.5) {
    return frac * 2;
  }
  return (1 - frac) * 2;
}

export function sway(round: Round, config: TableConfig, dt: number): void {
  round.wobble -= dt;
  const first = round.dominoes[0];
  if (!first || first.down) {
    return;
  }
  if (round.wobble <= 0) {
    first.angle = 0;
    first.speed = 0;
    return;
  }
  first.angle = pulse(round.wobble) * config.wobbleAmp;
}

export function settled(round: Round): boolean {
  if (round.wobble > 0) {
    return false;
  }
  for (const domino of round.dominoes) {
    if (domino.speed > 0) {
      return false;
    }
    if (!domino.down && domino.angle > 0.001) {
      return false;
    }
  }
  return true;
}

export function standUp(round: Round): void {
  for (const domino of round.dominoes) {
    domino.angle = 0;
    domino.speed = 0;
    domino.lateral = 0;
    domino.down = false;
    domino.tipped = false;
  }
}
