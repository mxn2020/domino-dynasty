import { nullAds } from "./ads/nullAds";
import { localPlatform } from "./platform/localPlatform";
import { loadTable, loadTexts } from "./sim/config";
import { createRound, stepRound } from "./sim/round";
import { loadSave, remember } from "./sim/save";
import { bindInput, stepInput } from "./ui/input";
import { mountHud, paintHud } from "./ui/hud";
import { makeView, syncCamera } from "./view/boot";
import { buildWorld, paintWorld } from "./view/scene";

const canvas = document.querySelector("#view");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Missing view");
}

const config = loadTable();
const texts = loadTexts();
const ads = nullAds();
const platform = localPlatform();
const save = loadSave();
const round = createRound(config);
const view = makeView(canvas, config.colors.sky);
buildWorld(view, config);
mountHud(texts);
bindInput(canvas, round, config);

const bootBreak = platform.name === "local" ? "boot" : "boot";
void ads.showMidgame(bootBreak);

let last = performance.now();

function frame(now: number): void {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  stepInput(round, config, dt);
  stepRound(round, config, dt);
  remember(save, round, round.phase === "result");
  syncCamera(view);
  paintWorld(view, round, config);
  paintHud(round, save, config, texts);
  requestAnimationFrame(frame);
}

window.addEventListener("resize", () => syncCamera(view));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    remember(save, round, round.phase === "result");
  }
});
window.addEventListener("pagehide", () => {
  remember(save, round, round.phase === "result");
});

syncCamera(view);
requestAnimationFrame(frame);
