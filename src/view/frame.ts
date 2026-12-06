import * as THREE from "three";
import type { TableConfig } from "../sim/types";
import type { View } from "./boot";

export function frameChain(view: View, config: TableConfig, span: number): void {
  const count = Math.max(config.dominoCount, 2);
  const length = Math.max((count - 1) * config.spacing, span * 2, 1.2);
  const midZ = config.startZ - ((count - 1) * config.spacing) / 2;
  const aspect = view.width / Math.max(view.height, 1);
  const portrait = aspect < 1;
  const fov = portrait ? 44 : 28;
  view.camera.fov = fov;
  view.camera.aspect = aspect;
  view.look.set(0, config.height * 0.4, midZ);
  const vHalf = (fov * Math.PI) / 360;
  const hHalf = Math.atan(Math.tan(vHalf) * aspect);
  const along = portrait ? vHalf : hHalf;
  const fill = portrait ? 0.7 : 0.76;
  const perp = (length * 0.5) / (Math.tan(along) * fill);
  const side = perp * (portrait ? 0.22 : 0.62);
  const lift = perp * (portrait ? 0.78 : 0.7);
  const back = perp * (portrait ? 0.58 : 0.16);
  view.camera.position.set(side, Math.max(lift, 1.4), midZ + back);
  view.camera.updateProjectionMatrix();
  view.camera.lookAt(view.look);
  const fog = view.scene.fog;
  if (fog instanceof THREE.Fog) {
    fog.near = perp * 4;
    fog.far = perp * 14;
  }
}
