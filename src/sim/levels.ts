import economyFile from "../../config/economy.json";
import { loadTable } from "./config";
import type { LevelMeta, TableConfig } from "./types";

export interface LevelRow {
  id: number;
  count: number;
  flicks: number;
  spacingMilli: number;
  curveMilli: number;
  shape: number;
  star1: number;
  star2: number;
  star3: number;
  baseSpeedMilli: number;
  speedLossMilli: number;
  minSpeedMilli: number;
  yawMaxMilli: number;
  tipPowerMilli: number;
  halfWidthMilli: number;
  startPowerMilli: number;
  lateralMilli: number;
}

export interface Economy {
  coinsPerDomino: number;
  starBonus: number[];
  levels: LevelRow[];
}

const ROW_KEYS: (keyof LevelRow)[] = [
  "id", "count", "flicks", "spacingMilli", "curveMilli", "shape",
  "star1", "star2", "star3", "baseSpeedMilli", "speedLossMilli", "minSpeedMilli",
  "yawMaxMilli", "tipPowerMilli", "halfWidthMilli", "startPowerMilli", "lateralMilli",
];

export function loadEconomy(): Economy {
  const data = economyFile as Economy;
  if (!Number.isInteger(data.coinsPerDomino) || data.coinsPerDomino < 1) {
    throw new Error("Bad coin rate");
  }
  if (!Array.isArray(data.starBonus) || data.starBonus.length !== 4) {
    throw new Error("Bad star bonus");
  }
  for (const bonus of data.starBonus) {
    if (!Number.isInteger(bonus) || bonus < 0) {
      throw new Error("Bad star bonus");
    }
  }
  if (!Array.isArray(data.levels) || data.levels.length < 10) {
    throw new Error("Need 10 levels");
  }
  data.levels.forEach(assertRow);
  return data;
}

export function freshConfig(): TableConfig {
  const raw = loadTable();
  return { ...raw, colors: { ...raw.colors } };
}

export function applyLevel(config: TableConfig, level: LevelRow): void {
  config.dominoCount = level.count;
  config.flicks = level.flicks;
  config.spacing = level.spacingMilli / 1000;
  config.baseSpeed = level.baseSpeedMilli / 1000;
  config.speedLoss = level.speedLossMilli / 1000;
  config.minSpeed = level.minSpeedMilli / 1000;
  config.yawMax = level.yawMaxMilli / 1000;
  config.tipPower = level.tipPowerMilli / 1000;
  config.chainHalfWidth = level.halfWidthMilli / 1000;
  config.startPower = level.startPowerMilli / 1000;
  config.lateralScale = level.lateralMilli / 1000;
}

export function metaOf(level: LevelRow): LevelMeta {
  return {
    id: level.id,
    star1: level.star1,
    star2: level.star2,
    star3: level.star3,
    curveMilli: level.curveMilli,
    shape: level.shape,
  };
}

export function coinsFor(down: number, stars: number, economy: Economy): number {
  const bonus = economy.starBonus[stars] ?? 0;
  return down * economy.coinsPerDomino + bonus;
}

function assertRow(row: LevelRow, index: number): void {
  for (const key of ROW_KEYS) {
    const value = row[key];
    if (typeof value !== "number" || !Number.isInteger(value)) {
      throw new Error(`Bad level ${index} ${key}`);
    }
  }
  if (row.id !== index + 1 || row.shape < 0 || row.shape > 2) {
    throw new Error(`Bad level id ${row.id}`);
  }
  if (row.count < 2 || row.flicks < 1 || row.spacingMilli < 1) {
    throw new Error(`Bad size ${row.id}`);
  }
  if (row.star1 < 1 || row.star1 > row.star2 || row.star2 > row.star3 || row.star3 > row.count) {
    throw new Error(`Bad stars ${row.id}`);
  }
}
