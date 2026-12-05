import { clamp } from "../sim/heading";
import { launchFlick, restartRound } from "../sim/round";
import type { Round, TableConfig } from "../sim/types";
import { bindDrag, clearDrag } from "./drag";

const held = { left: false, right: false, soft: false, hard: false };

export function bindInput(canvas: HTMLCanvasElement, round: Round, config: TableConfig): void {
  bindKeys(round, config);
  bindButtons(round, config);
  bindDrag(canvas, round, config);
}

export function stepInput(round: Round, config: TableConfig, dt: number): void {
  if (round.phase !== "aim") {
    return;
  }
  if (held.left) {
    glide(round, config, -config.yawRate, 0, dt);
  }
  if (held.right) {
    glide(round, config, config.yawRate, 0, dt);
  }
  if (held.soft) {
    glide(round, config, 0, -config.powerRate, dt);
  }
  if (held.hard) {
    glide(round, config, 0, config.powerRate, dt);
  }
}

function glide(round: Round, config: TableConfig, yawRate: number, powerRate: number, dt: number): void {
  round.yaw = clamp(round.yaw + yawRate * dt, -config.yawMax, config.yawMax);
  round.power = clamp(round.power + powerRate * dt, config.powerMin, config.powerMax);
}

function bumpYaw(round: Round, config: TableConfig, sign: number): void {
  if (round.phase !== "aim") {
    return;
  }
  round.yaw = clamp(round.yaw + sign * config.yawStep, -config.yawMax, config.yawMax);
}

function bumpPower(round: Round, config: TableConfig, sign: number): void {
  if (round.phase !== "aim") {
    return;
  }
  round.power = clamp(round.power + sign * config.powerStep, config.powerMin, config.powerMax);
}

function bindKeys(round: Round, config: TableConfig): void {
  window.addEventListener("keydown", (event) => {
    if (event.repeat) {
      return;
    }
    if (event.code === "ArrowLeft") {
      event.preventDefault();
      held.left = true;
      bumpYaw(round, config, -1);
      return;
    }
    if (event.code === "ArrowRight") {
      event.preventDefault();
      held.right = true;
      bumpYaw(round, config, 1);
      return;
    }
    if (event.code === "ArrowDown") {
      event.preventDefault();
      held.soft = true;
      bumpPower(round, config, -1);
      return;
    }
    if (event.code === "ArrowUp") {
      event.preventDefault();
      held.hard = true;
      bumpPower(round, config, 1);
      return;
    }
    if (event.code === "Space") {
      event.preventDefault();
      launchFlick(round, config);
      return;
    }
    if (event.code === "KeyR") {
      restartRound(round, config);
    }
  });
  window.addEventListener("keyup", (event) => {
    if (event.code === "ArrowLeft") {
      held.left = false;
    }
    if (event.code === "ArrowRight") {
      held.right = false;
    }
    if (event.code === "ArrowDown") {
      held.soft = false;
    }
    if (event.code === "ArrowUp") {
      held.hard = false;
    }
  });
  window.addEventListener("blur", () => {
    held.left = false;
    held.right = false;
    held.soft = false;
    held.hard = false;
    clearDrag();
  });
}

function bindButtons(round: Round, config: TableConfig): void {
  holdButton("#left", "left", () => bumpYaw(round, config, -1), round);
  holdButton("#right", "right", () => bumpYaw(round, config, 1), round);
  holdButton("#soft", "soft", () => bumpPower(round, config, -1), round);
  holdButton("#hard", "hard", () => bumpPower(round, config, 1), round);
  tap("#flick", () => launchFlick(round, config));
  tap("#reset", () => restartRound(round, config));
}

function holdButton(id: string, key: keyof typeof held, bump: () => void, round: Round): void {
  const button = needButton(id);
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (round.phase !== "aim") {
      return;
    }
    button.setPointerCapture(event.pointerId);
    held[key] = true;
    bump();
  });
  const release = (): void => {
    held[key] = false;
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
}

function tap(id: string, run: () => void): void {
  const button = needButton(id);
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    run();
  });
}

function needButton(id: string): HTMLButtonElement {
  const button = document.querySelector(id);
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`Missing ${id}`);
  }
  return button;
}
