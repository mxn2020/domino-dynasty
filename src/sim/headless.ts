import { clamp } from "./heading";
import { applyLevel, coinsFor, freshConfig, loadEconomy } from "./levels";
import type { Economy, LevelRow } from "./levels";
import { launchFlick, starCount } from "./round";
import { createRound, stepRound } from "./round";

export interface PaceRow {
  level: number;
  policy: string;
  runs: number;
  wins: number;
  first60: number;
  down: number;
  coins: number;
  time: number;
}

const DT = 1 / 60;

export function runPolicies(runs: number, seed: number): PaceRow[] {
  const economy = loadEconomy();
  const rows: PaceRow[] = [];
  const names = ["center", "shaky", "miss"];
  for (const level of economy.levels) {
    for (const policy of names) {
      rows.push(runLevel(economy, level, policy, runs, seed));
    }
  }
  return rows;
}

function runLevel(economy: Economy, level: LevelRow, policy: string, runs: number, seed: number): PaceRow {
  const row: PaceRow = {
    level: level.id, policy, runs, wins: 0, first60: 0, down: 0, coins: 0, time: 0,
  };
  let index = 0;
  while (index < runs) {
    const rng = mulberry32(seed + level.id * 1000 + index * 17 + policy.length);
    const shot = aimFor(policy, rng);
    const result = play(level, economy, shot.yaw, shot.power);
    row.wins += result.win ? 1 : 0;
    row.first60 += result.win && result.seconds <= 60 ? 1 : 0;
    row.down += result.down;
    row.coins += result.coins;
    row.time += result.seconds;
    index += 1;
  }
  return row;
}

function play(level: LevelRow, economy: Economy, yaw: number, power: number): {
  win: boolean;
  down: number;
  coins: number;
  seconds: number;
} {
  const config = freshConfig();
  applyLevel(config, level);
  const round = createRound(config, {
    id: level.id,
    star1: level.star1,
    star2: level.star2,
    star3: level.star3,
    curveMilli: level.curveMilli,
    shape: level.shape,
  });
  let guard = 0;
  while (round.phase !== "result" && guard < 20000) {
    if (round.phase === "aim") {
      round.yaw = clamp(yaw, -config.yawMax, config.yawMax);
      round.power = clamp(power, config.powerMin, config.powerMax);
      launchFlick(round, config);
    }
    stepRound(round, config, DT);
    guard += 1;
  }
  const stars = starCount(round);
  return {
    win: stars > 0 && round.phase === "result",
    down: round.bestThisRound,
    coins: coinsFor(round.bestThisRound, stars, economy),
    seconds: round.elapsed,
  };
}

function aimFor(policy: string, rng: () => number): { yaw: number; power: number } {
  if (policy === "miss") {
    return { yaw: 0.58 + (rng() - 0.5) * 0.08, power: 1 };
  }
  if (policy === "shaky") {
    return { yaw: (rng() - 0.5) * 0.36, power: 0.55 + rng() * 0.45 };
  }
  return { yaw: (rng() - 0.5) * 0.08, power: 1 };
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
