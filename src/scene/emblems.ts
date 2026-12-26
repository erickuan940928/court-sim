// 國旗和牆上的圓形標誌（P10e）。全部畫在同一張貼圖上，每個場景只多一次 draw call。
// 國旗照《中華民國國徽國旗法》的比例。圓形標誌是自己設計的：法院是天平，地檢署是盾牌加天平，不是司法院、法務部的標誌。
import * as THREE from 'three';
import type { Builder } from './builder.ts';

const W = 1024, H = 1024;
const FLAG = { x: 0, y: 0, w: 768, h: 512 };
const SEALS = { court: { x: 0, y: 512, w: 512, h: 512 }, prosecution: { x: 512, y: 512, w: 512, h: 512 } } as const;
export type Seal = keyof typeof SEALS;

export function createEmblemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d')!;
  flagFace(c);
  sealFace(c, 'court', '#1f3a6e'); sealFace(c, 'prosecution', '#4c2f6b');
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** 紅地，左上角青天白日：青天是旗面的四分之一，十二道光芒 */
function flagFace(c: CanvasRenderingContext2D) {
  const { w, h } = FLAG, cw = w / 2, ch = h / 2, r = cw / 8;
  c.fillStyle = '#d6101c'; c.fillRect(0, 0, w, h); c.fillStyle = '#0a1a8c'; c.fillRect(0, 0, cw, ch);
  c.save(); c.translate(cw / 2, ch / 2); c.fillStyle = '#ffffff';
  for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.beginPath(); c.moveTo(0, -2 * r); const half = 2 * r * Math.tan(Math.PI / 12); c.lineTo(half, 0); c.lineTo(-half, 0); c.fill(); c.restore(); }
  c.fillStyle = '#0a1a8c'; c.beginPath(); c.arc(0, 0, r * (1 + 2 / 15), 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.restore();
}

function sealFace(c: CanvasRenderingContext2D, id: Seal, ground: string) {
  const s = SEALS[id], gold = '#e3bf6a';
  c.save(); c.translate(s.x + 256, s.y + 256);
  c.fillStyle = gold; c.fillRect(-256, -256, 512, 512);
  c.fillStyle = ground; c.beginPath(); c.arc(0, 0, 226, 0, Math.PI * 2); c.fill();
  c.strokeStyle = gold; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 202, 0, Math.PI * 2); c.stroke();
  if (id === 'prosecution') { c.lineWidth = 12; c.beginPath(); c.moveTo(-122, -132); c.quadraticCurveTo(0, -108, 122, -132); c.lineTo(122, 10); c.quadraticCurveTo(112, 116, 0, 166); c.quadraticCurveTo(-112, 116, -122, 10); c.closePath(); c.stroke(); c.scale(0.62, 0.62); c.translate(0, -4); }
  c.fillStyle = gold; c.strokeStyle = gold; c.lineCap = 'round';
  c.lineWidth = 16; c.beginPath(); c.moveTo(0, -128); c.lineTo(0, 118); c.moveTo(-128, -84); c.lineTo(128, -84); c.moveTo(-62, 126); c.lineTo(62, 126); c.stroke();
  c.beginPath(); c.arc(0, -134, 17, 0, Math.PI * 2); c.fill();
  for (const x of [-128, 128]) { c.lineWidth = 6; c.beginPath(); c.moveTo(x, -84); c.lineTo(x - 50, 26); c.moveTo(x, -84); c.lineTo(x + 50, 26); c.stroke(); c.beginPath(); c.arc(x, 24, 56, 0, Math.PI); c.fill(); }
  c.restore();
}

function remap(g: THREE.BufferGeometry, a: { x: number; y: number; w: number; h: number }) {
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (a.x + uv.getX(i) * a.w) / W, 1 - (a.y + (1 - uv.getY(i)) * a.h) / H);
}

/** 掛在牆上的圓形標誌，面向 +Z */
export function seal(b: Builder, id: Seal, x: number, y: number, z: number, radius: number) {
  b.cylinder('metal', radius * 1.03, 0.03, x, y, z, { x: Math.PI / 2 });
  const g = new THREE.CircleGeometry(radius, 40); remap(g, SEALS[id]); b.add('emblem', g, x, y, z + 0.018);
}

/** 立著的國旗，旗桿在觀看的人的左邊，旗面自然垂下。(x, z) 是旗桿的位置，y 是地面 */
export function flagStand(b: Builder, x: number, y: number, z: number) {
  b.cylinder('walnut', 0.15, 0.05, x, y + 0.025, z); b.cylinder('metal', 0.013, 2.3, x, y + 1.2, z); b.cylinder('metal', 0.028, 0.06, x, y + 2.37, z);
  const across = 48, down = 12, hoist = 0.98, reach = 0.72;
  const g = new THREE.PlaneGeometry(1, 1, across, down), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), fold = 0.045 * Math.min(1, u * 5) * (0.55 + 0.45 * v);
    p.setXYZ(i, reach * u - 0.03 * u * v, -v * hoist - 0.3 * u ** 1.3, fold * Math.sin(u * Math.PI * 7 + v * 0.7));
  }
  remap(g, FLAG); g.computeVertexNormals(); b.add('emblem', g, x + 0.012, y + 2.3, z);
}
