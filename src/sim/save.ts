import { SAVE_VERSION } from "./types";
import type { Round, SaveData } from "./types";

const KEY = "domino-dynasty";

function fresh(): SaveData {
  return { version: SAVE_VERSION, best: 0, rounds: 0, muted: false };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return fresh();
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    if (typeof data.best !== "number" || typeof data.rounds !== "number") {
      return fresh();
    }
    return {
      version: SAVE_VERSION,
      best: data.best,
      rounds: data.rounds,
      muted: data.muted === true,
    };
  } catch {
    return fresh();
  }
}

function writeSave(save: SaveData): void {
  save.version = SAVE_VERSION;
  localStorage.setItem(KEY, JSON.stringify(save));
}

export function remember(save: SaveData, round: Round, countRound: boolean): void {
  let changed = false;
  if (round.bestThisRound > save.best) {
    save.best = round.bestThisRound;
    changed = true;
  }
  if (countRound && !round.committed) {
    round.committed = true;
    save.rounds += 1;
    changed = true;
  }
  if (!changed) {
    return;
  }
  try {
    writeSave(save);
  } catch {
    save.version = SAVE_VERSION;
  }
}

export function toggleMuted(save: SaveData): boolean {
  save.muted = !save.muted;
  try {
    writeSave(save);
  } catch {
    save.version = SAVE_VERSION;
  }
  return save.muted;
}
