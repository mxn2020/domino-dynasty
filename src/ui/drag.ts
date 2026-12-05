import { clamp } from "../sim/heading";
import { launchFlick } from "../sim/round";
import type { Round, TableConfig } from "../sim/types";

interface Drag {
  id: number;
  x: number;
  y: number;
  yaw: number;
  power: number;
}

let drag: Drag | null = null;

export function clearDrag(): void {
  drag = null;
}

export function bindDrag(canvas: HTMLCanvasElement, round: Round, config: TableConfig): void {
  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });
  canvas.addEventListener("pointerdown", (event) => {
    onDown(canvas, round, event);
  });
  canvas.addEventListener("pointermove", (event) => {
    onMove(round, config, event);
  });
  canvas.addEventListener("pointerup", (event) => {
    onUp(round, config, event);
  });
  canvas.addEventListener("pointercancel", (event) => {
    if (drag && event.pointerId === drag.id) {
      drag = null;
    }
  });
}

function onDown(canvas: HTMLCanvasElement, round: Round, event: PointerEvent): void {
  if (event.button !== 0 || round.phase !== "aim" || drag) {
    return;
  }
  drag = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    yaw: round.yaw,
    power: round.power,
  };
  canvas.setPointerCapture(event.pointerId);
}

function onMove(round: Round, config: TableConfig, event: PointerEvent): void {
  if (!drag || event.pointerId !== drag.id || round.phase !== "aim") {
    return;
  }
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  round.yaw = clamp(drag.yaw + dx * config.yawPerPx, -config.yawMax, config.yawMax);
  round.power = clamp(drag.power - dy * config.powerPerPx, config.powerMin, config.powerMax);
}

function onUp(round: Round, config: TableConfig, event: PointerEvent): void {
  if (!drag || event.pointerId !== drag.id) {
    return;
  }
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  drag = null;
  if (round.phase !== "aim") {
    return;
  }
  if (dx * dx + dy * dy >= 18 * 18) {
    launchFlick(round, config);
  }
}
