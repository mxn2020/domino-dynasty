import { predictDown } from "../sim/aim";
import type { Round, SaveData, TableConfig, Texts } from "../sim/types";

let hintPhase = "";
let hintAt = 0;

export function mountHud(texts: Texts, onMute: () => void): void {
  const top = need("#top");
  top.replaceChildren(
    chip("level", texts.level),
    chip("score", texts.score),
    chip("flicks", texts.flicks),
    chip("power", texts.power),
    chip("likely", texts.likely),
    chip("best", texts.best),
  );
  const mute = document.createElement("button");
  mute.id = "mute";
  mute.type = "button";
  mute.textContent = texts.sound;
  mute.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    onMute();
  });
  top.append(mute);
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

export function paintHud(round: Round, save: SaveData, config: TableConfig, texts: Texts, now: number): void {
  text("level", `${texts.level} ${round.levelId} · ${texts.goal} ${round.star1}`);
  text("score", `${texts.score} ${round.score}/${config.dominoCount}`);
  text("flicks", `${texts.flicks} ${round.flicksLeft}`);
  text("power", `${texts.power} ${Math.round(round.power * 100)}%`);
  const best = Math.max(save.best, round.bestThisRound);
  text("best", `${texts.best} ${best}`);
  paintLikely(round, config, texts);
  paintHint(round, texts, now);
  paintMute(save.muted, texts);
  const aiming = round.phase === "aim";
  setDisabled("left", !aiming);
  setDisabled("right", !aiming);
  setDisabled("soft", !aiming);
  setDisabled("hard", !aiming);
  setDisabled("flick", !aiming);
  setDisabled("reset", round.phase === "gate");
}

function paintLikely(round: Round, config: TableConfig, texts: Texts): void {
  if (round.phase !== "aim") {
    text("likely", `${texts.likely} —`);
    return;
  }
  const likely = predictDown(round.yaw, round.power, config);
  text("likely", likely > 0 ? `${texts.likely} ${likely}/${config.dominoCount}` : texts.none);
}

function paintHint(round: Round, texts: Texts, now: number): void {
  const hint = need("#hint");
  if (round.phase === "gate" || round.phase === "result") {
    hint.hidden = true;
    return;
  }
  if (round.phase !== hintPhase) {
    hintPhase = round.phase;
    hintAt = now;
  }
  hint.hidden = now - hintAt > 5000;
  if (hint.hidden) {
    return;
  }
  if (round.phase === "aim") {
    hint.textContent = texts.hintAim;
    return;
  }
  if (round.phase === "fall") {
    hint.textContent = texts.hintFall;
    return;
  }
  hint.textContent = `${texts.hintHold} ${round.score}.`;
}

export function paintMute(muted: boolean, texts: Texts): void {
  const button = need("#mute");
  button.textContent = muted ? texts.mute : texts.sound;
  button.setAttribute("aria-pressed", muted ? "true" : "false");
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
