// 燈光與色調（docs/SCENES.md S4）。法庭與角色頁共用。不要用 ACES：法袍的藍、紫會變亮。
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function sunLight() {
  const sun = new THREE.DirectionalLight('#fff3e0', 0.5);
  sun.position.set(1.5, 6, 3);
  return sun;
}

/** 回傳環境貼圖，離開時要 dispose */
export function applyLight(renderer: THREE.WebGLRenderer, scene: THREE.Scene, sun = sunLight()): THREE.WebGLRenderTarget {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.6;
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9a58a', 1.2), sun);
  return environment;
}
