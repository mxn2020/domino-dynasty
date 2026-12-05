import * as THREE from "three";
import { predictDown } from "../sim/aim";
import { rotationYFromYaw } from "../sim/heading";
import type { Round, TableConfig } from "../sim/types";
import type { View } from "./boot";
import { hexColor } from "./color";

export function buildWorld(view: View, config: TableConfig): void {
  const endZ = config.startZ - (config.dominoCount - 1) * config.spacing;
  const frontZ = config.startZ + config.originGap + 0.45;
  const backZ = endZ - 0.55;
  const centerZ = (frontZ + backZ) / 2;
  const depth = frontZ - backZ;
  view.look.set(0, config.height * 0.32, (config.startZ + endZ) / 2);
  addTable(view, config, centerZ, depth);
  addLine(view, config);
  addAim(view, config);
}

function addTable(view: View, config: TableConfig, centerZ: number, depth: number): void {
  const felt = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.1, depth),
    new THREE.MeshLambertMaterial({ color: hexColor(config.colors.felt) }),
  );
  felt.position.set(0, -0.05, centerZ);
  view.scene.add(felt);
  const wood = new THREE.Mesh(
    new THREE.BoxGeometry(1.68, 0.12, depth + 0.22),
    new THREE.MeshLambertMaterial({ color: hexColor(config.colors.wood) }),
  );
  wood.position.set(0, -0.12, centerZ);
  view.scene.add(wood);
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.4, 18),
    new THREE.MeshLambertMaterial({ color: hexColor(config.colors.floor) }),
  );
  floor.position.set(0, -0.38, centerZ);
  view.scene.add(floor);
}

function addLine(view: View, config: TableConfig): void {
  const pipMat = new THREE.MeshLambertMaterial({ color: hexColor(config.colors.pip) });
  const pipGeo = new THREE.BoxGeometry(0.045, 0.045, 0.02);
  let index = 0;
  while (index < config.dominoCount) {
    const group = makeDomino(config, index, pipGeo, pipMat);
    const z = config.startZ - index * config.spacing;
    group.position.set(0, 0, z);
    view.scene.add(group);
    view.dominoes.push(group);
    index += 1;
  }
}

function makeDomino(
  config: TableConfig,
  index: number,
  pipGeo: THREE.BoxGeometry,
  pipMat: THREE.Material,
): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({ color: hexColor(config.colors.domino) });
  bodyMat.color.offsetHSL(0, 0, (index % 2) * 0.05 - 0.02);
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(config.width, config.height, config.thickness),
    bodyMat,
  );
  body.position.y = config.height / 2;
  group.add(body);
  const spots = [-0.16, 0, 0.16];
  for (const spot of spots) {
    const pip = new THREE.Mesh(pipGeo, pipMat);
    pip.position.set(0, config.height / 2 + spot, config.thickness / 2 + 0.008);
    group.add(pip);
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

function addAim(view: View, config: TableConfig): void {
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 1), view.aimMat);
  bar.position.set(0, 0, -0.5);
  view.aim.add(bar);
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.18), view.aimMat);
  tip.position.set(0, 0.01, -1);
  view.aim.add(tip);
  view.aim.position.set(0, 0.03, config.startZ + config.originGap);
  view.scene.add(view.aim);
}

export function paintWorld(view: View, round: Round, config: TableConfig): void {
  let index = 0;
  while (index < view.dominoes.length) {
    const mesh = view.dominoes[index];
    const domino = round.dominoes[index];
    if (mesh && domino) {
      mesh.rotation.x = -domino.angle;
    }
    index += 1;
  }
  view.aim.visible = round.phase === "aim";
  view.aim.rotation.y = rotationYFromYaw(round.yaw);
  view.aim.scale.set(1, 1, 0.4 + round.power);
  const likely = predictDown(round.yaw, round.power, config);
  const tint = likely > 0 ? config.colors.aim : config.colors.aimBad;
  view.aimMat.color.setHex(hexColor(tint));
  view.renderer.render(view.scene, view.camera);
}
