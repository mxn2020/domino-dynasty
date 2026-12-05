import { dirFromYaw } from "./heading";
import type { TableConfig } from "./types";

export interface Shot {
  speed: number;
  lateral: number;
  hit: boolean;
}

export function aimHitX(yaw: number, config: TableConfig): number | null {
  const dir = dirFromYaw(yaw);
  if (dir.z > -0.25) {
    return null;
  }
  const originZ = config.startZ + config.originGap;
  const t = (config.startZ - originZ) / dir.z;
  if (t <= 0) {
    return null;
  }
  return dir.x * t;
}

export function measureShot(yaw: number, power: number, config: TableConfig): Shot {
  const hitX = aimHitX(yaw, config);
  if (hitX === null) {
    return { speed: 0, lateral: 0, hit: false };
  }
  const fraction = hitX / config.hitHalfWidth;
  const lateral = fraction * config.lateralScale;
  if (Math.abs(fraction) > 1 || power < config.tipPower) {
    return { speed: 0, lateral, hit: false };
  }
  const glance = 1 - config.glancing * Math.abs(fraction);
  const speed = config.baseSpeed * power * glance;
  if (speed < config.minSpeed) {
    return { speed: 0, lateral, hit: false };
  }
  return { speed, lateral, hit: true };
}

export function knockCount(speed: number, lateral: number, config: TableConfig): number {
  let left = speed;
  let count = 0;
  const blocked = Math.abs(lateral) > config.chainHalfWidth;
  while (count < config.dominoCount) {
    if (left < config.minSpeed) {
      break;
    }
    count += 1;
    if (blocked) {
      break;
    }
    left -= config.speedLoss;
  }
  return count;
}

export function predictDown(yaw: number, power: number, config: TableConfig): number {
  const shot = measureShot(yaw, power, config);
  if (!shot.hit) {
    return 0;
  }
  return knockCount(shot.speed, shot.lateral, config);
}
