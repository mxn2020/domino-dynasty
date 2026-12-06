import { initAnalytics, track } from "@analytics";
import { nullAds } from "./ads/nullAds";
import { localPlatform } from "./platform/localPlatform";
import { loadTexts } from "./sim/config";
import { nextLevel, openGate, retryLevel, takeOutcome } from "./sim/flow";
import { applyLevel, coinsFor, freshConfig, loadEconomy, metaOf } from "./sim/levels";
import { createRound, starCount, stepRound } from "./sim/round";
import { loadSave, remember, toggleMuted } from "./sim/save";
import { blip } from "./ui/audio";
import { mountCards, paintCards } from "./ui/cards";
import { mountHud, paintHud } from "./ui/hud";
import { bindInput, releaseHeld, stepInput } from "./ui/input";
import { makeView, syncSize } from "./view/boot";
import { paintWorld } from "./view/scene";

const canvas = document.querySelector("#view");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Missing view");
}

const economy = loadEconomy();
const texts = loadTexts();
const ads = nullAds();
const platform = localPlatform();
const save = loadSave();
const config = freshConfig();
const first = economy.levels[0];
if (!first) {
  throw new Error("Need a level");
}
applyLevel(config, first);
const round = createRound(config, metaOf(first), "gate");
const view = makeView(canvas, config.colors.sky);
const cards = mountCards(texts, {
  start: () => begin(openGate(round)),
  retry: () => begin(retryLevel(round, config)),
  next: () => begin(nextLevel(round, config, economy)),
});
mountHud(texts, () => {
  toggleMuted(save);
});
bindInput(canvas, round, config, {
  start: () => begin(openGate(round)),
  retry: () => begin(retryLevel(round, config)),
  next: () => begin(nextLevel(round, config, economy)),
});

initAnalytics("0.1.0");
void platform.name;
void ads.showMidgame("boot");

let last = performance.now();

function begin(ok: boolean): void {
  if (!ok) {
    return;
  }
  track("level_start", { level: round.levelId, attempt: save.rounds + 1 });
}

function report(kind: "win" | "lose"): void {
  const stars = starCount(round);
  const props = {
    level: round.levelId,
    stars,
    down: round.bestThisRound,
    seconds: Math.round(round.elapsed),
  };
  track(kind === "win" ? "level_complete" : "level_fail", props);
  track("chain_peak", { ...props, coins: coinsFor(round.bestThisRound, stars, economy) });
}

function frame(now: number): void {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (document.hidden) {
    releaseHeld();
  } else {
    const before = round.phase;
    stepInput(round, config, dt);
    stepRound(round, config, dt);
    if (before === "aim" && round.phase === "fall") {
      blip(save.muted);
    }
    const outcome = takeOutcome(round);
    if (outcome) {
      report(outcome);
    }
  }
  remember(save, round, round.phase === "result");
  syncSize(view);
  paintWorld(view, round, config);
  paintHud(round, save, config, texts, now);
  paintCards(cards, round, save, economy, texts);
  requestAnimationFrame(frame);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    releaseHeld();
    remember(save, round, round.phase === "result");
  }
});
window.addEventListener("pagehide", () => {
  remember(save, round, round.phase === "result");
});

requestAnimationFrame(frame);
