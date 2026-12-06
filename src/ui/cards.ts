import { coinsFor } from "../sim/levels";
import type { Economy } from "../sim/levels";
import { starCount } from "../sim/round";
import type { Round, SaveData, Texts } from "../sim/types";

export interface CardActions {
  start: () => void;
  retry: () => void;
  next: () => void;
}

interface Cards {
  gate: HTMLElement;
  result: HTMLElement;
  heading: HTMLElement;
  detail: HTMLElement;
  next: HTMLButtonElement;
}

export function mountCards(texts: Texts, actions: CardActions): Cards {
  const gate = card("gate");
  gate.append(heading(texts.title), sub(texts.how), steps(texts), tapButton("start", texts.start, actions.start));
  const result = card("result");
  const title = heading(texts.win);
  const detail = sub("");
  const next = tapButton("next", texts.next, actions.next);
  const row = document.createElement("div");
  row.className = "row";
  row.append(tapButton("retry", texts.retry, actions.retry), next);
  result.append(title, detail, row);
  document.body.append(gate, result);
  return { gate, result, heading: title, detail, next };
}

export function paintCards(ui: Cards, round: Round, save: SaveData, economy: Economy, texts: Texts): void {
  ui.gate.hidden = round.phase !== "gate";
  ui.result.hidden = round.phase !== "result";
  if (round.phase !== "result") {
    return;
  }
  const stars = starCount(round);
  const win = stars > 0;
  const total = round.dominoes.length;
  const coins = coinsFor(round.bestThisRound, stars, economy);
  ui.heading.textContent = win ? texts.win : texts.lose;
  const best = Math.max(save.best, round.bestThisRound);
  ui.detail.textContent = win
    ? `${texts.score} ${round.bestThisRound}/${total} · ${texts.stars} ${glyph(stars)} · ${texts.coins} ${coins} · ${texts.best} ${best}`
    : `${texts.loseTip} ${texts.score} ${round.bestThisRound}/${total}.`;
  ui.next.hidden = !win || round.levelId >= economy.levels.length;
}

function glyph(stars: number): string {
  return `${"★★★".slice(0, stars)}${"☆☆☆".slice(0, 3 - stars)}`;
}

function card(id: string): HTMLElement {
  const el = document.createElement("section");
  el.id = id;
  el.className = "card";
  el.hidden = true;
  return el;
}

function heading(text: string): HTMLHeadingElement {
  const el = document.createElement("h2");
  el.textContent = text;
  return el;
}

function sub(text: string): HTMLParagraphElement {
  const el = document.createElement("p");
  el.textContent = text;
  return el;
}

function steps(texts: Texts): HTMLOListElement {
  const list = document.createElement("ol");
  for (const line of [texts.step1, texts.step2, texts.step3]) {
    const item = document.createElement("li");
    item.textContent = line;
    list.append(item);
  }
  return list;
}

function tapButton(id: string, label: string, run: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.id = id;
  button.type = "button";
  button.textContent = label;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    run();
  });
  return button;
}
