// 把零件收集器做成網格。每個場景一組；名牌與接觸陰影的貼圖也在這裡。
import * as THREE from 'three';
import { Builder } from './builder.ts';
import { createEmblemTexture } from './emblems.ts';
import { createLabelTexture } from './labels.ts';
import type { MaterialId, MaterialSet } from './materials.ts';

export type Place = { at: readonly [number, number, number]; turn: number };
export type Assembly = ReturnType<typeof assembly>;

export function assembly(materials: MaterialSet) {
  const group = new THREE.Group();
  const labelTexture = createLabelTexture();
  const contactTexture = softSquare();
  const label = new THREE.MeshStandardMaterial({ map: labelTexture, roughness: 0.5 });
  const contact = new THREE.MeshBasicMaterial({ map: contactTexture, transparent: true, depthWrite: false, toneMapped: false });
  // 有國旗、標誌的房間才畫這張貼圖。旗子兩面都看得到
  let emblemMaterial: THREE.MeshStandardMaterial | undefined;
  const emblem = () => (emblemMaterial ??= new THREE.MeshStandardMaterial({ map: createEmblemTexture(), roughness: 0.75, side: THREE.DoubleSide, transparent: true }));
  const material = (key: string) => (key === 'label' ? label : key === 'emblem' ? emblem() : key === 'contact' ? contact : materials.get(key as MaterialId));

  function finish<T extends THREE.Mesh>(mesh: T, key: string): T {
    mesh.name = key;
    mesh.castShadow = !['wall', 'ceiling', 'floor', 'lamp', 'contact', 'label', 'emblem', 'shade', 'sky'].includes(key); // 天花板不能擋住主光
    mesh.receiveShadow = !['lamp', 'contact', 'shade', 'sky'].includes(key);
    return mesh;
  }
  function meshes(b: Builder) {
    const g = new THREE.Group();
    for (const [key, geometry] of b.merged()) g.add(finish(new THREE.Mesh(geometry, material(key)), key));
    return g;
  }
  function instances(make: (b: Builder) => void, places: Place[]) {
    const b = new Builder();
    make(b);
    return [...b.merged()].map(([key, geometry]) => {
      const mesh = finish(new THREE.InstancedMesh(geometry, material(key), places.length), key);
      places.forEach((p, i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeRotationY(p.turn).setPosition(...p.at)));
      mesh.computeBoundingSphere();
      group.add(mesh);
      return mesh;
    });
  }

  function dispose() {
    group.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
      if (o instanceof THREE.InstancedMesh) o.dispose();
    });
    for (const x of [label, contact, labelTexture, contactTexture]) x.dispose();
    emblemMaterial?.map?.dispose(); emblemMaterial?.dispose();
  }
  return { group, meshes, instances, dispose };
}

/** 中間實、邊緣淡出的方形暗影 */
function softSquare(): THREE.CanvasTexture {
  const n = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = n;
  const c = canvas.getContext('2d')!;
  const image = c.createImageData(n, n);
  const edge = (i: number) => Math.min(1, Math.min(i + 0.5, n - i - 0.5) / (n * 0.3));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = edge(x) * edge(y);
    image.data[(y * n + x) * 4 + 3] = 120 * k * k * (3 - 2 * k);
  }
  c.putImageData(image, 0, 0);
  return new THREE.CanvasTexture(canvas);
}
