import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import castSource from '../../tools/cast.json';
import type { CastMember } from '../content/cast.ts';
import { TRIM, robeMaterial } from './robe.ts';

export type Quality = 'hi' | 'lo';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const url = (path: string) => `${import.meta.env.BASE_URL}models/${path}.glb`;
const sources: Record<string, { src: string }> = castSource.avatars;

/** 動作檔依模型性別分 m_、f_ 兩版 */
export const animPrefix = (id: string) => (sources[id]?.src.includes('Female') ? 'f_' : 'm_');

export async function loadAvatar(member: CastMember, quality: Quality): Promise<THREE.Group> {
  const { scene } = await loader.loadAsync(url(`${quality}/${member.id}`));
  let robed = false;
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.frustumCulled = false;
    o.castShadow = o.receiveShadow = true;
    const { name } = o.material;
    if (member.duty && (name === 'robe' || name === 'robe_skirt')) {
      o.material.dispose();
      o.material = robeMaterial(TRIM[member.duty]);
      o.material.name = name; // Actor 靠名稱找下襬
      robed = true;
    }
  });
  if (member.duty && !robed) throw new Error('模型缺少法袍');
  return scene;
}

const clips = new Map<string, Promise<THREE.AnimationClip>>();
export function loadClip(name: string): Promise<THREE.AnimationClip> {
  let p = clips.get(name);
  if (!p) {
    p = loader.loadAsync(url(`anim/${name}`)).then((g) => {
      if (!g.animations[0]) throw new Error(`${name} 沒有動作資料`);
      return g.animations[0];
    });
    clips.set(name, p);
    p.catch(() => clips.delete(name)); // 下次可以再試
  }
  return p;
}

export function disposeModel(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    if (o instanceof THREE.SkinnedMesh) o.skeleton.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
      m.dispose();
    }
  });
}
