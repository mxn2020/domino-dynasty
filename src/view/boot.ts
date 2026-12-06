import * as THREE from "three";
import { hexColor } from "./color";

export interface View {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  look: THREE.Vector3;
  width: number;
  height: number;
  dominoes: THREE.Group[];
  aim: THREE.Group;
  aimMat: THREE.MeshLambertMaterial;
  table: THREE.Group;
  built: string;
}

export function makeView(canvas: HTMLCanvasElement, sky: string): View {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const skyColor = hexColor(sky);
  scene.background = new THREE.Color(skyColor);
  scene.fog = new THREE.Fog(skyColor, 12, 40);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  camera.position.set(2.4, 2.2, 2.4);
  const look = new THREE.Vector3(0, 0.3, -1);
  camera.lookAt(look);
  scene.add(new THREE.AmbientLight(0xffffff, 0.78));
  const sun = new THREE.DirectionalLight(0xfff2dd, 1.2);
  sun.position.set(2.4, 6.2, 3.4);
  scene.add(sun);
  const aimMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const aim = new THREE.Group();
  const table = new THREE.Group();
  scene.add(table);
  return {
    renderer,
    scene,
    camera,
    look,
    width: 0,
    height: 0,
    dominoes: [],
    aim,
    aimMat,
    table,
    built: "",
  };
}

export function syncSize(view: View): void {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (width === view.width && height === view.height) {
    return;
  }
  view.width = width;
  view.height = height;
  view.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  view.renderer.setSize(width, height, false);
}
