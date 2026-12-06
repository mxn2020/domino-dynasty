import * as THREE from "three";
import { predictDown } from "../sim/aim";
import { rotationYFromYaw } from "../sim/heading";
import { chainSpan, slotX, slotYaw } from "../sim/layout";
import type { Round, TableConfig } from "../sim/types";
import type { View } from "./boot";
import { hexColor } from "./color";
import { frameChain } from "./frame";

const FLAT = 1.57079632679;

export function paintWorld(view: View, round: Round, config: TableConfig): void {
  const sign = `${config.dominoCount}|${config.spacing}|${round.shape}|${round.curveMilli}`;
  if (view.built !== sign) {
    view.built = sign;
    rebuild(view, config);
  }
  pose(view, round, config);
  frameChain(view, config, chainSpan(config.dominoCount, round.shape, round.curveMilli));
  view.renderer.render(view.scene, view.camera);
}

function rebuild(view: View, config: TableConfig): void {
  clearGroup(view.table);
  clearDominoes(view);
  const endZ = config.startZ - (config.dominoCount - 1) * config.spacing;
  const frontZ = config.startZ + config.originGap + 0.55;
  const backZ = endZ - 0.7;
  const centerZ = (frontZ + backZ) / 2;
  const depth = frontZ - backZ + 0.4;
  addSlab(view, 42, 0.1, Math.max(depth + 14, 22), config.colors.felt, 0, -0.05, centerZ);
  addSlab(view, 2.2, 0.14, depth, config.colors.wood, 0, -0.16, centerZ);
  const pipMat = new THREE.MeshLambertMaterial({ color: hexColor(config.colors.pip) });
  const pipGeo = new THREE.BoxGeometry(0.045, 0.045, 0.02);
  let index = 0;
  while (index < config.dominoCount) {
    const group = makeDomino(config, index, pipGeo, pipMat);
    view.scene.add(group);
    view.dominoes.push(group);
    index += 1;
  }
  if (!view.aim.parent) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 1), view.aimMat);
    bar.position.set(0, 0, -0.5);
    view.aim.add(bar);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.18), view.aimMat);
    tip.position.set(0, 0.01, -1);
    view.aim.add(tip);
    view.scene.add(view.aim);
  }
  view.aim.position.set(0, 0.03, config.startZ + config.originGap);
}

function pose(view: View, round: Round, config: TableConfig): void {
  let index = 0;
  while (index < view.dominoes.length) {
    const mesh = view.dominoes[index];
    const domino = round.dominoes[index];
    if (mesh && domino) {
      const x = slotX(index, config.dominoCount, round.shape, round.curveMilli);
      const fall = domino.angle / FLAT;
      mesh.position.set(x + domino.lateral * 1.8, Math.sin(Math.min(fall, 1) * Math.PI) * 0.05, config.startZ - index * config.spacing);
      mesh.rotation.x = -domino.angle;
      mesh.rotation.y = slotYaw(index, config.dominoCount, round.shape, round.curveMilli);
      mesh.rotation.z = -domino.lateral * 0.9;
    }
    index += 1;
  }
  view.aim.visible = round.phase === "aim";
  view.aim.rotation.y = rotationYFromYaw(round.yaw);
  view.aim.scale.set(1, 1, 0.4 + round.power);
  const likely = predictDown(round.yaw, round.power, config);
  view.aimMat.color.setHex(hexColor(likely > 0 ? config.colors.aim : config.colors.aimBad));
}

function makeDomino(config: TableConfig, index: number, pipGeo: THREE.BoxGeometry, pipMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({ color: hexColor(config.colors.domino) });
  bodyMat.color.offsetHSL(0, 0, (index % 2) * 0.05 - 0.02);
  const body = new THREE.Mesh(new THREE.BoxGeometry(config.width, config.height, config.thickness), bodyMat);
  body.position.y = config.height / 2;
  group.add(body);
  const spots = [-0.16, 0, 0.16];
  for (const spot of spots) {
    const front = new THREE.Mesh(pipGeo, pipMat);
    front.position.set(0, config.height / 2 + spot, config.thickness / 2 + 0.008);
    group.add(front);
    const side = new THREE.Mesh(pipGeo, pipMat);
    side.rotation.y = Math.PI / 2;
    side.position.set(config.width / 2 + 0.008, config.height / 2 + spot, 0);
    group.add(side);
  }
  if (index === 0) {
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(config.width * 0.72, 0.045, config.thickness + 0.012),
      new THREE.MeshLambertMaterial({ color: hexColor(config.colors.aimBad) }),
    );
    band.position.y = config.height * 0.82;
    group.add(band);
  }
  return group;
}

function addSlab(view: View, w: number, h: number, d: number, color: string, x: number, y: number, z: number): void {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color: hexColor(color) }),
  );
  mesh.position.set(x, y, z);
  view.table.add(mesh);
}

function clearDominoes(view: View): void {
  for (const group of view.dominoes) {
    view.scene.remove(group);
    disposeGroup(group);
  }
  view.dominoes = [];
}

function clearGroup(group: THREE.Group): void {
  for (const child of [...group.children]) {
    group.remove(child);
    disposeGroup(child);
  }
}

function disposeGroup(obj: THREE.Object3D): void {
  obj.traverse((node) => {
    const mesh = node as THREE.Mesh;
    mesh.geometry?.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) {
      for (const item of material) {
        item.dispose();
      }
    } else {
      material?.dispose();
    }
  });
}
