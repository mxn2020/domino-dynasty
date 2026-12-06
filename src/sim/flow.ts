import { applyLevel, metaOf } from "./levels";
import type { Economy } from "./levels";
import { createRound, restartRound, starCount } from "./round";
import type { Round, TableConfig } from "./types";

export function openGate(round: Round): boolean {
  if (round.phase !== "gate") {
    return false;
  }
  round.phase = "aim";
  round.elapsed = 0;
  round.reported = false;
  return true;
}

export function retryLevel(round: Round, config: TableConfig): boolean {
  if (round.phase === "gate") {
    return false;
  }
  restartRound(round, config);
  return true;
}

export function nextLevel(round: Round, config: TableConfig, economy: Economy): boolean {
  if (round.phase !== "result" || starCount(round) < 1) {
    return false;
  }
  const level = economy.levels[round.levelId];
  if (!level) {
    return false;
  }
  applyLevel(config, level);
  Object.assign(round, createRound(config, metaOf(level), "aim"));
  return true;
}

export function takeOutcome(round: Round): "win" | "lose" | null {
  if (round.phase !== "result" || round.reported) {
    return null;
  }
  round.reported = true;
  return starCount(round) > 0 ? "win" : "lose";
}
