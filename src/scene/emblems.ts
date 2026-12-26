// 國旗和牆上的標誌（P10e）。全部畫在同一張貼圖上，每個場景只多一次 draw call。
// 國旗照《中華民國國徽國旗法》的比例。標誌是使用者提供的圖檔（public/ui/seal-*.webp）：法庭掛司法院的，偵查庭掛法務部的。原圖照貼，不改形狀和顏色。
import * as THREE from 'three';
import type { Builder } from './builder.ts';

const W = 1024, H = 1024;
const FLAG = { x: 0, y: 0, w: 768, h: 512 };
const SEALS = { court: { x: 0, y: 512, w: 512, h: 512, file: 'seal-judicial' }, prosecution: { x: 512, y: 512, w: 512, h: 512, file: 'seal-justice' } } as const;
export type Seal = keyof typeof SEALS;

export function createEmblemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d')!;
  flagFace(c);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  sealFace(c, 'court', t); sealFace(c, 'prosecution', t);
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

/** 司法院的標誌畫在白底圓盤上，木牆上才看得清楚金色的字；法務部的直接貼在牆上，透明的地方不畫 */
function sealFace(c: CanvasRenderingContext2D, id: Seal, texture: THREE.CanvasTexture) {
  const s = SEALS[id], image = new Image();
  if (id === 'court') { c.fillStyle = '#ffffff'; c.fillRect(s.x, s.y, s.w, s.h); }
  image.onload = () => {
    const k = (id === 'court' ? 476 : 490) / Math.max(image.width, image.height), w = image.width * k, h = image.height * k;
    c.drawImage(image, s.x + (s.w - w) / 2, s.y + (s.h - h) / 2, w, h); texture.needsUpdate = true;
  };
  image.src = `${import.meta.env.BASE_URL}ui/${s.file}.webp`;
}

function remap(g: THREE.BufferGeometry, a: { x: number; y: number; w: number; h: number }) {
  const uv = g.getAttribute('uv'), pad = 4; // 往內縮一點，不會沾到隔壁那一格
  a = { x: a.x + pad, y: a.y + pad, w: a.w - 2 * pad, h: a.h - 2 * pad };
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (a.x + uv.getX(i) * a.w) / W, 1 - (a.y + (1 - uv.getY(i)) * a.h) / H);
}

/** 掛在牆上的標誌，面向 +Z */
export function seal(b: Builder, id: Seal, x: number, y: number, z: number, radius: number) {
  if (id === 'court') b.cylinder('metal', radius * 1.03, 0.03, x, y, z, { x: Math.PI / 2 });
  const g = id === 'court' ? new THREE.CircleGeometry(radius, 48) : new THREE.PlaneGeometry(radius * 2, radius * 2); remap(g, SEALS[id]); b.add('emblem', g, x, y, z + 0.018);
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
