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
}

export function makeView(canvas: HTMLCanvasElement, sky: string): View {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const skyColor = hexColor(sky);
  scene.background = new THREE.Color(skyColor);
  scene.fog = new THREE.Fog(skyColor, 8, 20);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 2.2, 2.85);
  const look = new THREE.Vector3(0, 0.3, -1);
  camera.lookAt(look);
  scene.add(new THREE.AmbientLight(0xffffff, 0.72));
  const sun = new THREE.DirectionalLight(0xfff2dd, 1.15);
  sun.position.set(1.6, 5.4, 3.2);
  scene.add(sun);
  const aimMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const aim = new THREE.Group();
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
  };
}

export function syncCamera(view: View): void {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (width !== view.width || height !== view.height) {
    view.width = width;
    view.height = height;
    const narrow = width < 700;
    view.camera.aspect = width / Math.max(height, 1);
    view.camera.fov = narrow ? 54 : 40;
    const eyeY = narrow ? 3.15 : 2.2;
    const eyeZ = narrow ? 4.05 : 2.85;
    view.camera.position.set(0, eyeY, eyeZ);
    view.camera.updateProjectionMatrix();
    view.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    view.renderer.setSize(width, height, false);
  }
  view.camera.lookAt(view.look);
}
