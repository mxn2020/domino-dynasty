import { predictDown } from "../sim/aim";
import type { Round, SaveData, TableConfig, Texts } from "../sim/types";

export function mountHud(texts: Texts): void {
  const top = need("#top");
  top.replaceChildren(
    chip("title", texts.title),
    chip("score", texts.score),
    chip("flicks", texts.flicks),
    chip("power", texts.power),
    chip("best", texts.best),
  );
  const bar = need("#bar");
  bar.replaceChildren(
    button("left", texts.left),
    button("right", texts.right),
    button("soft", texts.soft),
    button("hard", texts.hard),
    button("flick", texts.flick),
    button("reset", texts.reset),
  );
}

export function paintHud(round: Round, save: SaveData, config: TableConfig, texts: Texts): void {
  text("score", `${texts.score} ${round.score}/${config.dominoCount}`);
  text("flicks", `${texts.flicks} ${round.flicksLeft}`);
  const percent = Math.round(round.power * 100);
  text("power", `${texts.power} ${percent}%`);
  const best = Math.max(save.best, round.bestThisRound);
  text("best", `${texts.best} ${best}`);
  paintHint(round, save, config, texts);
  paintToast(round, config, texts);
  const aiming = round.phase === "aim";
  setDisabled("left", !aiming);
  setDisabled("right", !aiming);
  setDisabled("soft", !aiming);
  setDisabled("hard", !aiming);
  setDisabled("flick", !aiming);
  setDisabled("reset", false);
}

function paintHint(round: Round, save: SaveData, config: TableConfig, texts: Texts): void {
  const hint = need("#hint");
  if (round.phase === "aim") {
    hint.textContent = texts.hintAim;
    return;
  }
  if (round.phase === "fall") {
    hint.textContent = texts.hintFall;
    return;
  }
  if (round.phase === "hold") {
    hint.textContent = `${texts.hintHold} ${round.score}/${config.dominoCount}.`;
    return;
  }
  const best = Math.max(save.best, round.bestThisRound);
  hint.textContent = `${texts.hintResult} ${round.bestThisRound}/${config.dominoCount}. ${texts.best} ${best}.`;
}

function paintToast(round: Round, config: TableConfig, texts: Texts): void {
  const toast = need("#toast");
  if (round.phase !== "aim") {
    toast.hidden = true;
    return;
  }
  const likely = predictDown(round.yaw, round.power, config);
  toast.hidden = false;
  if (likely <= 0) {
    toast.textContent = texts.none;
    return;
  }
  toast.textContent = `${texts.likely} ${likely}/${config.dominoCount}`;
}

function chip(id: string, label: string): HTMLSpanElement {
  const el = document.createElement("span");
  el.id = id;
  el.textContent = label;
  return el;
}

function button(id: string, label: string): HTMLButtonElement {
  const el = document.createElement("button");
  el.id = id;
  el.type = "button";
  el.textContent = label;
  return el;
}

function need(selector: string): HTMLElement {
  const el = document.querySelector(selector);
  if (!(el instanceof HTMLElement)) {
    throw new Error(`Missing ${selector}`);
  }
  return el;
}

function text(id: string, value: string): void {
  const el = document.querySelector(`#${id}`);
  if (!(el instanceof HTMLElement)) {
    throw new Error(`Missing ${id}`);
  }
  el.textContent = value;
}

function setDisabled(id: string, disabled: boolean): void {
  const el = document.querySelector(`#${id}`);
  if (el instanceof HTMLButtonElement) {
    el.disabled = disabled;
  }
}
