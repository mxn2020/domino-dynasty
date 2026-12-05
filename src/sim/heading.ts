export interface Planar {
  x: number;
  z: number;
}

// Yaw 0 is world forward (0, 0, -1). mesh.rotation.y stores -yaw.
export function dirFromYaw(yaw: number): Planar {
  const side = Math.sin(yaw);
  const ahead = Math.cos(yaw);
  return { x: side, z: -ahead };
}

export function rotationYFromYaw(yaw: number): number {
  return -yaw;
}

export function clamp(value: number, min: number, max: number): number {
  if (value < min) {
    return min;
  }
  if (value > max) {
    return max;
  }
  return value;
}
