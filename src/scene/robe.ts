import * as THREE from 'three';
import type { Duty } from '../content/cast.ts';

/** 法袍鑲邊顏色（SCENES S5） */
export const TRIM: Record<Duty, string> = {
  judge: '#1b3f94',
  prosecutor: '#4a2670',
  lawyer: '#ecebe6',
  clerk: '#0b0b0e',
  interpreter: '#a98a5a',
};

/** _robe.x 是鑲邊座標（小於 1 為鑲邊），_robe.y 小於 0 是領口開口 */
export function robeMaterial(trim: string) {
  const m = new THREE.MeshStandardMaterial({ color: '#0b0b0e', roughness: 0.82, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTrim = { value: new THREE.Color(trim) };
    s.vertexShader = 'attribute vec2 _robe; varying vec2 vRobe;\n' + s.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvRobe = _robe;');
    s.fragmentShader = 'uniform vec3 uTrim; varying vec2 vRobe;\n' + s.fragmentShader.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\nif (vRobe.y < 0.0) discard;\nfloat w = fwidth(vRobe.x); diffuseColor.rgb = mix(uTrim, diffuseColor.rgb, smoothstep(1.0 - w, 1.0 + w, vRobe.x));');
  };
  m.customProgramCacheKey = () => 'robe';
  return m;
}
