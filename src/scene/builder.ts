// 用程式做家具：把零件依材質收集起來，最後各材質合併成一個網格，draw calls 才會少。
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TILE } from './materials.ts';

/** 倒角一公分；薄的零件自動縮小 */
const BEVEL = 0.01;
const AXES = ['x', 'y', 'z'] as const;

/** 依實際尺寸貼圖；木紋順著最長的一邊 */
function boxUV(g: THREE.BufferGeometry, size: THREE.Vector3, key: string, seed: number) {
  const tile = TILE[key];
  if (!tile) return;
  const longest = size.x >= size.y && size.x >= size.z ? 0 : size.y >= size.z ? 1 : 2;
  const pos = g.getAttribute('position');
  const normal = g.getAttribute('normal');
  const uv = g.getAttribute('uv');
  const shift = (seed * 0.381966) % 1;
  for (let i = 0; i < pos.count; i += 3) {
    const n = [0, 0, 0];
    for (let k = 0; k < 3; k++) AXES.forEach((_, a) => { n[a]! += normal.getComponent(i + k, a); });
    const abs = n.map(Math.abs);
    const facing = abs.indexOf(Math.max(...abs));
    const plane = [0, 1, 2].filter((a) => a !== facing);
    const along = plane.includes(longest) ? longest : plane[0]!;
    const cross = plane.find((a) => a !== along)!;
    for (let k = 0; k < 3; k++) {
      const s = pos.getComponent(i + k, along) / tile.size + shift;
      const t = pos.getComponent(i + k, cross) / tile.size + shift * 3;
      if (tile.grain === 'v') uv.setXY(i + k, t, s);
      else uv.setXY(i + k, s, t);
    }
  }
}

export interface Turn { x?: number; y?: number; z?: number }

export class Builder {
  private parts = new Map<string, THREE.BufferGeometry[]>();
  private frame = new THREE.Matrix4();
  private count = 0;

  /** 在某個位置與方向上擺一組零件，裡面用區域座標 */
  at(x: number, y: number, z: number, turn: number, make: () => void) {
    const before = this.frame.clone();
    this.frame.multiply(new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z));
    make();
    this.frame.copy(before);
  }

  add(key: string, source: THREE.BufferGeometry, x: number, y: number, z: number, turn: Turn = {}) {
    const g = source.index ? source.toNonIndexed() : source;
    g.clearGroups();
    const local = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(turn.x ?? 0, turn.y ?? 0, turn.z ?? 0)).setPosition(x, y, z);
    g.applyMatrix4(local.premultiply(this.frame));
    const list = this.parts.get(key);
    if (list) list.push(g);
    else this.parts.set(key, [g]);
  }

  /** 倒角方塊，(x, y, z) 是中心 */
  box(key: string, w: number, h: number, d: number, x: number, y: number, z: number, turn?: Turn) {
    const g = new RoundedBoxGeometry(w, h, d, 1, Math.min(BEVEL, w / 4, h / 4, d / 4));
    boxUV(g, new THREE.Vector3(w, h, d), key, this.count++);
    this.add(key, g, x, y, z, turn);
  }

  /** 平面，面向 +Z；用在牆、地板 */
  plane(key: string, w: number, h: number, x: number, y: number, z: number, turn?: Turn) {
    const g = new THREE.PlaneGeometry(w, h);
    const { size } = TILE[key] ?? { size: 1 };
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / size, (uv.getY(i) * h) / size);
    this.add(key, g, x, y, z, turn);
  }

  cylinder(key: string, r: number, h: number, x: number, y: number, z: number, turn?: Turn, top = r) {
    this.add(key, new THREE.CylinderGeometry(top, r, h, 16), x, y, z, turn);
  }

  /** 各材質合併後的幾何 */
  merged(): Map<string, THREE.BufferGeometry> {
    const out = new Map<string, THREE.BufferGeometry>();
    for (const [key, list] of this.parts) {
      const g = mergeGeometries(list);
      if (!g) throw new Error(`零件無法合併：${key}`);
      for (const p of list) p.dispose();
      out.set(key, g);
    }
    return out;
  }
}
