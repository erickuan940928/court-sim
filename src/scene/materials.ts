// 法庭與其他房間共用的材質。貼圖來自 Poly Haven（CC0），由 tools/build-textures.mjs 轉檔。
import * as THREE from 'three';
import type { Quality } from './models.ts';

/** 貼圖一張對應的實際寬度（公尺），以及木紋在貼圖上的方向 */
export const TILE: Record<string, { size: number; grain?: 'u' | 'v' }> = {
  oak: { size: 1.2, grain: 'v' },
  walnut: { size: 1.2, grain: 'u' },
  wall: { size: 2 },
  floor: { size: 2.4 },
  leather: { size: 0.9 },
};

export type MaterialId = 'oak' | 'walnut' | 'wall' | 'ceiling' | 'floor' | 'leather' | 'metal' | 'black' | 'plastic' | 'lamp' | 'screen'
  | 'paper' | 'pink' | 'blue' | 'shade' | 'sky' | 'concrete' | 'press' | 'green' | 'yellow' | 'red' | 'steel' | 'cash' | 'led' | 'glass';

export interface MaterialSet {
  get: (id: MaterialId) => THREE.Material;
  /** 貼圖載入結果：成功與全部的張數 */
  ready: Promise<{ ok: number; total: number }>;
  dispose: () => void;
}

export function createMaterials(quality: Quality, anisotropy: number): MaterialSet {
  const loader = new THREE.TextureLoader();
  const textures: THREE.Texture[] = [];
  const jobs: Promise<boolean>[] = [];

  function map(name: string, kind: 'diff' | 'nor_gl' | 'rough', apply: (t: THREE.Texture) => void) {
    const url = `${import.meta.env.BASE_URL}textures/${quality}/${name}_${kind}.webp`;
    jobs.push(loader.loadAsync(url).then((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = anisotropy;
      if (kind === 'diff') t.colorSpace = THREE.SRGBColorSpace;
      textures.push(t);
      apply(t);
      return true;
    }, () => {
      console.error(`貼圖載入失敗：${url}`);
      return false;
    }));
  }
  /** plain：貼圖載入前（或失敗時）的顏色；tint：有貼圖後乘上去的顏色 */
  function textured(name: string, plain: string, tint: string, bump: number, useColor = true) {
    const m = new THREE.MeshStandardMaterial({ color: plain, roughness: 0.6 });
    if (useColor) map(name, 'diff', (t) => { m.map = t; m.color.set(tint); m.needsUpdate = true; });
    map(name, 'nor_gl', (t) => { m.normalMap = t; m.normalScale.setScalar(bump); m.needsUpdate = true; });
    map(name, 'rough', (t) => { m.roughnessMap = t; m.roughness = 1; m.needsUpdate = true; });
    return m;
  }

  const set: Record<MaterialId, THREE.Material> = {
    oak: textured('oak_veneer_01', '#a17e57', '#ffffff', 0.6),
    walnut: textured('american_walnut_veneer', '#64472f', '#e3aa78', 0.6), // 原檔偏灰，補成褐色
    wall: textured('beige_wall_001', '#f7f1e4', '#f7f1e4', 0.5, false), // 原檔的顏色不是乳白，只取凹凸與粗糙度
    // 天花板沒有光直接照到，補一點自發光才會是乳白色
    ceiling: new THREE.MeshStandardMaterial({ color: '#f7f1e4', roughness: 0.95, emissive: '#f7f1e4', emissiveIntensity: 0.22 }),
    floor: textured('marble_01', '#b19c79', '#fff6ea', 0.5),
    leather: textured('fabric_leather_01', '#54392a', '#9d8f88', 0.8),
    metal: new THREE.MeshStandardMaterial({ color: '#8d8d8a', metalness: 0.8, roughness: 0.35 }),
    black: new THREE.MeshStandardMaterial({ color: '#1f1f22', roughness: 0.5 }),
    plastic: new THREE.MeshStandardMaterial({ color: '#f1f0ea', roughness: 0.4 }),
    lamp: new THREE.MeshBasicMaterial({ color: '#fffaf0' }),
    screen: new THREE.MeshStandardMaterial({ color: '#10141a', roughness: 0.25 }),
    // 辦公室：卷宗、燈罩、窗外
    paper: new THREE.MeshStandardMaterial({ color: '#efeae0', roughness: 0.8 }),
    pink: new THREE.MeshStandardMaterial({ color: '#d9a9a0', roughness: 0.8 }),
    blue: new THREE.MeshStandardMaterial({ color: '#7f93a8', roughness: 0.8 }),
    shade: new THREE.MeshStandardMaterial({ color: '#e9dcc0', roughness: 0.7, emissive: '#ffcf8a', emissiveIntensity: 0 }),
    sky: new THREE.MeshBasicMaterial({ color: '#dfe9f2' }),
    // 印刷廠（P10a）
    concrete: new THREE.MeshStandardMaterial({ color: '#a9a59b', roughness: 0.9 }),
    press: new THREE.MeshStandardMaterial({ color: '#6f7f86', roughness: 0.55, metalness: 0.15 }),
    green: new THREE.MeshStandardMaterial({ color: '#5d7268', roughness: 0.6 }),
    yellow: new THREE.MeshStandardMaterial({ color: '#e2b52c', roughness: 0.6 }),
    red: new THREE.MeshStandardMaterial({ color: '#a8382e', roughness: 0.55 }),
    steel: new THREE.MeshStandardMaterial({ color: '#4c5358', roughness: 0.5, metalness: 0.3 }),
    led: new THREE.MeshBasicMaterial({ color: '#ff3b2a' }),
    glass: new THREE.MeshStandardMaterial({ color: '#d5e6ea', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.17, depthWrite: false }),
    cash: new THREE.MeshStandardMaterial({ color: '#7f97ad', roughness: 0.8 }),
  };
  return {
    get: (id) => set[id],
    ready: Promise.all(jobs).then((r) => ({ ok: r.filter(Boolean).length, total: r.length })),
    dispose() {
      for (const t of textures) t.dispose();
      for (const m of Object.values(set)) m.dispose();
    },
  };
}
