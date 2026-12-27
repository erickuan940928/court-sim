// 被告線的場景（P13a）：五金行、還在營業的印刷廠、車上、旅館房間。用法和 rooms-inv.ts 一樣。
// 玩家就是沈柏舟，鏡頭是他的眼睛，往 +Z 看。遺體不出現。
import * as THREE from 'three';
import type { Builder } from './builder.ts';
import type { Parts } from './rooms.ts';
import { PLANT_CAMS, plant } from './rooms-inv.ts';
const PI = Math.PI;
type Place = { at: [number, number, number]; turn: number; face: number };
const TOP = 0.75;

function shell(b: Builder, left: number, right: number, back: number, front: number, h: number, floor: string) {
  const w = right - left, d = front - back, cx = (left + right) / 2, cz = (front + back) / 2;
  b.plane(floor, w, d, cx, 0, cz, { x: -PI / 2 }); b.plane('ceiling', w, d, cx, h, cz, { x: PI / 2 });
  b.plane('wall', w, h, cx, h / 2, back); b.plane('wall', w, h, cx, h / 2, front, { y: PI }); b.plane('wall', d, h, left, h / 2, cz, { y: PI / 2 }); b.plane('wall', d, h, right, h / 2, cz, { y: -PI / 2 });
}

// ── 五金行 ──
export const SHOP: Record<string, Place> = { shCai: { at: [0.1, 0, 1.15], turn: PI, face: 1.6 } };
export const SHOP_TABLE = [-0.05, 0.96, 0.3] as const;
export function shop(b: Builder, k: Parts) {
  const left = -2.7, right = 2.7, back = -2.4, front = 2.6, h = 2.9;
  shell(b, left, right, back, front, h, 'concrete');
  for (const x of [-1.2, 1.2]) { b.box('lamp', 0.16, 0.05, 1.5, x, h - 0.1, 0.2); b.box('metal', 0.24, 0.05, 1.56, x, h - 0.05, 0.2); }
  // 櫃檯、收銀機
  b.at(0, 0, 0.32, 0, () => { b.box('oak', 2.7, 0.04, 0.62, 0, 0.94, 0); b.box('walnut', 2.6, 0.92, 0.52, 0, 0.46, 0); k.shadow(b, 2.7, 0.62); });
  b.at(-0.95, 0.96, 0.38, PI, () => { b.box('plastic', 0.34, 0.12, 0.34, 0, 0.06, 0); b.box('black', 0.3, 0.02, 0.2, 0, 0.13, -0.05, { x: 0.25 }); b.box('black', 0.2, 0.13, 0.02, 0, 0.23, 0.1, { x: 0.2 }); });
  // 後面的層架：盒子、罐子
  let seed = 11; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  b.at(0, 0, front - 0.22, PI, () => {
    b.box('steel', 5.1, 2.35, 0.02, 0, 1.18, -0.18); for (let i = 0; i <= 5; i++) b.box('metal', 5.1, 0.03, 0.4, 0, 0.06 + i * 0.46, 0); for (let i = 0; i <= 4; i++) b.box('metal', 0.04, 2.36, 0.4, -2.53 + i * 1.265, 1.18, 0);
    for (let r = 0; r < 5; r++) { let x = -2.45; while (x < 2.35) { const w = 0.1 + random() * 0.17, t = 0.12 + random() * 0.24; if (random() < 0.9) { const c = ['paper', 'blue', 'red', 'yellow', 'green', 'plastic', 'cash'][Math.floor(random() * 7)]!; if (random() < 0.24) b.cylinder(c, w * 0.42, t, x + w / 2, 0.08 + r * 0.46 + t / 2, 0.04); else b.box(c, w - 0.015, t, 0.24, x + w / 2, 0.08 + r * 0.46 + t / 2, 0.03); } x += w; } }
  });
  // 兩側：工具板、一捆一捆的線材
  for (const s of [-1, 1]) b.at(s * (right - 0.04), 1.5, 0.1, -s * PI / 2, () => {
    b.box('oak', 2.6, 1.3, 0.03, 0, 0, 0);
    for (let i = 0; i < 9; i++) for (const y of [0.36, -0.2]) { const x = -1.12 + i * 0.28; if ((i + (y > 0 ? 0 : 1)) % 3 === 0) b.add(['yellow', 'red', 'black'][i % 3]!, new THREE.TorusGeometry(0.09, 0.024, 6, 18), x, y, 0.05); else { b.box('metal', 0.03, 0.24, 0.016, x, y + 0.03, 0.03); b.box(i % 2 ? 'red' : 'black', 0.045, 0.13, 0.03, x, y - 0.14, 0.035); } }
  });
  for (const [x, z, c] of [[-2.2, -0.9, 'blue'], [-2.25, -0.55, 'green'], [2.2, -0.8, 'plastic']] as const) b.cylinder(c, 0.17, 0.42, x, 0.21, z);
}
export const SHOP_CAMS = {
  shop: { from: [0.1, 1.7, -2.05], to: [0, 1.12, 1.3], fov: [54, 66] }, shCai: { from: [0.0, 1.55, -0.85], to: 'shCai', fov: [36, 46], lift: true },
  shTop: { from: [-0.05, 1.72, -0.35], to: [-0.05, 0.96, 0.28], fov: [38, 76], lift: true },
} as const;

// ── 還在營業的印刷廠：沒有屏風、沒有警方的標示，保險箱關著，架上的帳冊是滿的。lit 是晚上收工以後的樣子，保險箱開著、少一本 ──
export const WORKS: Record<string, Place> = {
  wkLuo: { at: [0.5, 0, 0.35], turn: PI, face: 1.6 }, wkHe: { at: [-0.62, 0, 0.75], turn: PI - 0.12, face: 1.5 }, wkRuan: { at: [0.98, 0, 2.55], turn: PI + 0.25, face: 1.5 },
};
export const works = (b: Builder, k: Parts) => plant(b, k, 'day');
export const worksAfter = (b: Builder, k: Parts) => plant(b, k, 'after');
export const WORKS_CAMS = {
  works: PLANT_CAMS.plant, wkLuo: { from: [0.08, 1.55, -1.65], to: 'wkLuo', fov: [36, 46], lift: true }, wkHe: { from: [-0.05, 1.5, -1.3], to: 'wkHe', fov: [36, 46], lift: true }, wkRuan: { from: [0.35, 1.55, 0.55], to: 'wkRuan', fov: [38, 48], lift: true },
  wkDoor: PLANT_CAMS.plantDoor, wkSafe: { ...PLANT_CAMS.plantSafe, fov: [36, 74] }, wkTop: PLANT_CAMS.plantTop,
} as const;

// ── 車上。駕駛座在左邊，畫面上也在左邊（+X）。擋風玻璃外面是巷子，盡頭是印刷廠 ──
export const CAR_SEAT = [-0.38, 0.62, 0.02] as const;
export function car(b: Builder, _k: Parts) {
  // 車內：儀表板、方向盤、座椅、車頂、兩側的柱子
  b.box('black', 1.5, 0.22, 0.42, 0, 0.86, 0.86); b.box('black', 1.5, 0.05, 0.5, 0, 0.985, 0.92, { x: 0.12 }); b.box('steel', 0.4, 0.14, 0.03, 0.37, 0.94, 0.655, { x: 0.25 }); for (const s of [-1, 1]) b.cylinder('plastic', 0.045, 0.006, 0.37 + s * 0.08, 0.945, 0.636, { x: PI / 2 + 0.25 });
  b.box('screen', 0.24, 0.14, 0.02, 0, 0.93, 0.645); b.box('metal', 0.26, 0.16, 0.012, 0, 0.93, 0.652); b.box('led', 0.012, 0.012, 0.01, 0.09, 0.83, 0.645);
  b.add('black', new THREE.TorusGeometry(0.185, 0.017, 10, 36), 0.37, 0.93, 0.44, { x: -0.38 }); b.box('black', 0.35, 0.045, 0.02, 0.37, 0.93, 0.44, { x: -0.38 }); b.cylinder('black', 0.055, 0.03, 0.37, 0.93, 0.435, { x: PI / 2 - 0.38 });
  for (const s of [-1, 1]) { b.box('leather', 0.52, 0.16, 0.54, s * 0.38, 0.53, 0.0); b.box('leather', 0.5, 0.66, 0.14, s * 0.38, 0.88, -0.34, { x: -0.18 }); b.box('black', 0.07, 0.75, 0.07, s * 0.76, 1.22, 0.92, { x: -0.62 }); b.box('black', 0.05, 0.62, 1.7, s * 0.8, 0.66, 0.1); }
  b.box('black', 0.2, 0.24, 0.6, 0, 0.55, 0.12); b.cylinder('metal', 0.012, 0.14, 0, 0.74, 0.25, { x: 0.2 }); b.cylinder('black', 0.026, 0.04, 0, 0.815, 0.265);
  b.box('steel', 1.56, 0.04, 1.7, 0, 1.5, -0.1); b.box('black', 1.64, 0.03, 2.4, 0, 0.3, 0.1); b.box('black', 1.6, 0.6, 0.05, 0, 0.55, 1.02); b.box('black', 1.56, 0.05, 0.08, 0, 1.485, 0.72); b.box('black', 0.24, 0.07, 0.03, 0, 1.4, 0.7); b.box('sky', 0.22, 0.052, 0.006, 0, 1.4, 0.682);
  b.box('blue', 1.6, 0.05, 1.05, 0, 0.93, 1.75, { x: 0.05 });   // 引擎蓋
  // 巷子：路面、兩邊的牆、鐵捲門、電線桿
  b.plane('concrete', 14, 26, 0, 0, 11, { x: -PI / 2 }); b.plane('sky', 60, 24, 0, 10, 26, { y: PI });
  for (const s of [-1, 1]) { b.box('wall', 0.3, 3.1, 19, s * 3.9, 1.55, 12); b.box('green', 0.32, 1.0, 19, s * 3.88, 0.5, 12); for (let i = 0; i < 4; i++) { b.box('metal', 0.04, 2.4, 2.4, s * 3.72, 1.25, 6 + i * 4.2); for (let y = 0; y < 8; y++) b.box('steel', 0.02, 0.02, 2.36, s * 3.695, 0.3 + y * 0.29, 6 + i * 4.2); } }
  b.cylinder('concrete', 0.12, 6, 2.9, 3, 7.5); b.box('metal', 0.9, 0.05, 0.08, 2.5, 5.2, 7.5); b.box('lamp', 0.4, 0.06, 0.16, 2.15, 5.16, 7.5);
  // 盡頭：印刷廠的門面，門上一盞燈，窗戶亮著
  b.box('wall', 8, 3.7, 0.3, 0, 1.85, 21); b.box('green', 8, 1.1, 0.32, 0, 0.55, 20.98); b.box('steel', 1.3, 2.3, 0.1, -0.9, 1.15, 20.82); b.box('metal', 1.44, 2.4, 0.06, -0.9, 1.2, 20.84); b.box('lamp', 0.44, 0.12, 0.12, -0.9, 2.66, 20.76);
  for (const x of [0.7, 2.1]) { b.box('lamp', 1.05, 0.7, 0.04, x, 2.05, 20.84); for (const t of [-0.54, 0, 0.54]) b.box('metal', 0.05, 0.8, 0.06, x + t, 2.05, 20.8); for (const y of [-0.38, 0.38]) b.box('metal', 1.13, 0.05, 0.06, x, 2.05 + y, 20.8); }
}
export const CAR_EYES = [0.36, 1.2, -0.12] as const;
export const CAR_CAMS = {
  car: { from: [0.33, 1.24, -0.3], to: [0.08, 1.2, 4], fov: [58, 78] }, carSeat: { from: [0.12, 1.3, -0.3], to: [-0.38, 0.62, 0.02], fov: [33, 46], lift: true },
} as const;

// ── 旅館房間。玩家坐在床邊，正面是門 ──
export const HOTEL: Record<string, Place> = { hoPolice: { at: [0.35, 0, 0.75], turn: PI, face: 1.6 } };
export const HOTEL_TABLE = [-1.7, TOP, -0.5] as const;
const DOOR = 0.75;
export function hotel(b: Builder, k: Parts) {
  const left = -2.1, right = 2.1, back = -2.5, front = 2.4, h = 2.6;
  shell(b, left, right, back, front, h, 'oak');
  for (const s of [-1, 1]) b.box('walnut', 0.03, 0.12, front - back, s * (right - 0.015), 0.06, (front + back) / 2); b.box('walnut', right - left, 0.12, 0.03, 0, 0.06, front - 0.015);
  b.at(DOOR, 0, front - 0.03, PI, () => { k.door(b, 0.9, 2.1, 1); b.box('metal', 0.012, 0.16, 0.02, -0.34, 1.28, 0.06); b.box('paper', 0.2, 0.28, 0.006, 0, 1.55, 0.045); for (let i = 0; i < 4; i++) b.box('steel', 0.15, 0.008, 0.004, 0, 1.62 - i * 0.04, 0.05); });
  b.box('lamp', 0.36, 0.05, 0.36, 0.2, h - 0.03, 0.4); b.box('metal', 0.42, 0.03, 0.42, 0.2, h - 0.015, 0.4);
  // 床在右邊（畫面左側是 +X）
  b.at(1.18, 0, -0.75, 0, () => { b.box('walnut', 1.5, 0.3, 2.05, 0, 0.16, 0); b.box('plastic', 1.46, 0.24, 2.0, 0, 0.42, 0); b.box('paper', 1.5, 0.07, 1.5, 0, 0.55, 0.26); b.box('blue', 1.52, 0.03, 0.5, 0, 0.6, 0.66); for (const s of [-1, 1]) b.box('plastic', 0.6, 0.13, 0.38, s * 0.35, 0.6, -0.75, { x: -0.18 }); b.box('walnut', 1.6, 1.0, 0.06, 0, 0.5, -1.05); k.shadow(b, 1.5, 2.05); });
  // 書桌靠左邊的牆：檯燈、電視、鏡子
  b.at(-1.72, 0, -0.55, PI / 2, () => { k.desk(b, 1.7, 0.66); });
  b.at(-1.86, TOP, -1.12, 0, () => { b.cylinder('metal', 0.07, 0.02, 0, 0.01, 0); b.cylinder('metal', 0.01, 0.26, 0, 0.14, 0); b.cylinder('shade', 0.12, 0.16, 0, 0.33, 0, {}, 0.08); });
  b.box('black', 0.04, 0.5, 0.86, left + 0.04, 1.45, -0.5); b.box('screen', 0.012, 0.46, 0.82, left + 0.064, 1.45, -0.5);
  // 窗戶在左邊的前半段，窗簾拉上一半
  b.at(left + 0.02, 1.5, 1.35, PI / 2, () => { b.box('sky', 1.2, 1.2, 0.01, 0, 0, 0); for (const s of [-1, 1]) { b.box('oak', 0.05, 1.3, 0.05, s * 0.62, 0, 0.02); b.box('oak', 1.3, 0.05, 0.05, 0, s * 0.62, 0.02); } b.box('metal', 1.5, 0.02, 0.02, 0, 0.74, 0.1); for (let i = 0; i < 9; i++) b.cylinder('cash', 0.045, 1.5, 0.62 - i * 0.075, -0.02, 0.1); });
  // 行李
  b.at(-0.75, 0, 1.75, 0.3, () => { b.box('black', 0.42, 0.6, 0.24, 0, 0.34, 0); for (const s of [-1, 1]) b.box('metal', 0.014, 0.36, 0.014, s * 0.1, 0.8, -0.08); b.box('black', 0.24, 0.03, 0.03, 0, 0.98, -0.08); for (const y of [0.2, 0.34, 0.48]) b.box('steel', 0.4, 0.012, 0.25, 0, y, 0); k.shadow(b, 0.42, 0.24); });
}
export const HOTEL_EYES = [0.1, 1.3, -1.35] as const;
export const HOTEL_CAMS = {
  hotel: { from: [-0.05, 1.6, -2.2], to: [-0.05, 1.0, 1.4], fov: [58, 72] }, hoPolice: { from: [0.12, 1.5, -1.35], to: 'hoPolice', fov: [36, 46], lift: true },
  hoDoor: { from: [0.15, 1.45, -1.2], to: [DOOR, 1.25, 2.4], fov: [42, 56], lift: true }, hoTop: { from: [-1.28, 1.62, -0.5], to: [-1.7, TOP, -0.5], fov: [34, 46], lift: true },
  hoWindow: { from: [0.2, 1.5, 0.1], to: [-2.1, 1.45, 1.35], fov: [44, 58], lift: true },
} as const;

// ── 被告線第二章（P13b）。分局、偵查庭是同一個房間，換成沈柏舟的位子看出去 ──
/** 分局：他坐玩家的位子，警察和律師先後坐在對面 */
export const SUSPECT: Record<string, Place> = {
  ssPolice: { at: [-0.12, 0, 1.0], turn: PI, face: 1.3 }, ssLawyer: { at: [-0.12, 0, 1.0], turn: PI, face: 1.3 }, ssDoor: { at: [1.38, 0, 1.35], turn: PI + 0.5, face: 1.6 },
};
export const SUSPECT_CAMS = {
  ssPolice: { from: [0.16, 1.5, -1.42], to: 'ssPolice', fov: [36, 46], lift: true }, ssLawyer: { from: [0.16, 1.5, -1.42], to: 'ssLawyer', fov: [36, 46], lift: true }, ssDoor: { from: [0.45, 1.5, -1.1], to: 'ssDoor', fov: [36, 46], lift: true },
  isLawyer: { from: [-0.42, 1.42, -0.62], to: 'inqDefender', fov: [38, 48], lift: true },
} as const;
export const SUSPECT_EYES = [-0.5, 1.3, 1.15] as const;

/** 一排直的鐵條，中間兩道橫的 */
function bars(b: Builder, x0: number, x1: number, z: number, h: number) {
  const n = Math.round((x1 - x0) / 0.125), mid = (x0 + x1) / 2;
  for (let i = 0; i <= n; i++) b.cylinder('steel', 0.012, h, x0 + (x1 - x0) * i / n, h / 2, z);
  for (const y of [0.05, 1.02, h - 0.05]) b.box('steel', x1 - x0, 0.05, 0.03, mid, y, z);
}
// ── 候審室：法院、地檢署讓被告等的地方。玩家坐在長椅上，隔著鐵欄杆看走廊 ──
export const HOLDING: Record<string, Place> = { hdBailiff: { at: [0.55, 0, 2.0], turn: PI + 0.15, face: 1.6 } };
export const HOLDING_BENCH = [-1.12, 0.47, -0.55] as const;
export function holding(b: Builder, k: Parts) {
  const left = -1.5, right = 1.5, back = -1.9, front = 3.0, h = 2.7, d = front - back, cz = (front + back) / 2;
  shell(b, left, right, back, front, h, 'concrete');
  for (const s of [-1, 1]) b.box('green', 0.02, 1.05, d, s * (right - 0.01), 0.525, cz); b.box('green', right - left, 1.05, 0.02, 0, 0.525, front - 0.01);
  bars(b, left, right, 1.0, h); for (const x of [0.12, 0.98]) b.box('steel', 0.05, 2.1, 0.05, x, 1.05, 1.0); b.box('steel', 0.9, 0.05, 0.05, 0.55, 2.1, 1.0); b.box('metal', 0.1, 0.17, 0.07, 0.18, 1.05, 0.98);
  b.box('oak', 0.46, 0.05, 2.5, -1.24, 0.445, -0.4); for (const z of [-1.4, -0.4, 0.6]) b.box('steel', 0.4, 0.42, 0.05, -1.24, 0.21, z); k.shadow(b, 0.46, 2.5, -1.24, -0.4);
  b.box('lamp', 0.24, 0.03, 1.1, 0, h - 0.012, -0.5); b.box('lamp', 1.4, 0.03, 0.24, 0, h - 0.012, 2.1); b.box('metal', 0.3, 0.02, 1.16, 0, h - 0.008, -0.5);
  b.at(-0.7, 0, front - 0.03, PI, () => k.door(b, 0.9, 2.1, 1)); b.at(0.75, 1.65, front - 0.02, PI, () => { b.box('metal', 0.5, 0.36, 0.015, 0, 0, 0); b.box('paper', 0.46, 0.32, 0.01, 0, 0, 0.01); for (let i = 0; i < 5; i++) b.box('steel', i ? 0.36 : 0.2, i ? 0.012 : 0.024, 0.004, 0, 0.1 - i * 0.05, 0.017); });
}
export const HOLDING_EYES = [-0.55, 1.2, -1.1] as const;
export const HOLDING_CAMS = {
  holding: { from: [-0.45, 1.35, -1.65], to: [0.1, 1.15, 1.6], fov: [58, 70] }, hdBailiff: { from: [0.3, 1.5, -0.6], to: 'hdBailiff', fov: [36, 46], lift: true }, hdBench: { from: [-0.5, 1.42, -0.55], to: [-1.12, 0.47, -0.55], fov: [36, 48], lift: true },
} as const;

// ── 看守所，新收的櫃檯。右邊的鐵門通往舍房 ──
export const INTAKE: Record<string, Place> = { inGuard: { at: [0.15, 0, 1.25], turn: PI, face: 1.6 } };
export const INTAKE_TABLE = [0.05, 0.96, 0.42] as const;
const GATE = -1.75;
export function intake(b: Builder, k: Parts) {
  const left = -2.7, right = 2.5, back = -2.4, front = 2.5, h = 2.8, far = 7.5;
  // 牆：右前方留一個門洞，後面是走廊
  b.plane('concrete', right - left, front - back, (left + right) / 2, 0, 0.05, { x: -PI / 2 }); b.plane('ceiling', right - left, front - back, (left + right) / 2, h, 0.05, { x: PI / 2 });
  b.plane('wall', right - left, h, (left + right) / 2, h / 2, back); for (const s of [-1, 1]) b.plane('wall', front - back, h, s < 0 ? left : right, h / 2, 0.05, { y: -s * PI / 2 });
  const g0 = GATE - 0.55, g1 = GATE + 0.55, top = 2.2;
  b.box('wall', right - g1, h, 0.12, (right + g1) / 2, h / 2, front); b.box('wall', g0 - left, h, 0.12, (g0 + left) / 2, h / 2, front); b.box('wall', g1 - g0, h - top, 0.12, GATE, (h + top) / 2, front);
  b.box('blue', right - g1, 1.0, 0.02, (right + g1) / 2, 0.5, front - 0.07); b.box('blue', g0 - left, 1.0, 0.02, (g0 + left) / 2, 0.5, front - 0.07); b.box('blue', 0.02, 1.0, front - back, left + 0.01, 0.5, 0.05); b.box('blue', 0.02, 1.0, front - back, right - 0.01, 0.5, 0.05);
  // 走廊：兩邊是舍房的門
  const len = far - front, zc = (far + front) / 2; b.plane('concrete', 1.9, len, GATE, 0, zc, { x: -PI / 2 }); b.plane('ceiling', 1.9, len, GATE, h, zc, { x: PI / 2 }); b.plane('wall', 1.9, h, GATE, h / 2, far, { y: PI });
  for (const s of [-1, 1]) { b.plane('wall', len, h, GATE + s * 0.95, h / 2, zc, { y: -s * PI / 2 }); b.box('blue', 0.02, 1.0, len, GATE + s * 0.94, 0.5, zc); for (const z of [3.4, 4.8, 6.2]) { b.box('steel', 0.05, 2.0, 0.8, GATE + s * 0.92, 1.0, z); b.box('black', 0.02, 0.14, 0.3, GATE + s * 0.885, 1.5, z); b.box('metal', 0.03, 0.05, 0.2, GATE + s * 0.88, 1.05, z - 0.25); } }
  for (const z of [3.6, 5.8]) b.box('lamp', 0.24, 0.03, 0.9, GATE, h - 0.012, z);
  // 鐵門：欄杆、門框、鎖
  b.at(GATE, 0, front - 0.02, 0, () => { bars(b, -0.5, 0.5, 0, top); for (const s of [-1, 1]) b.box('metal', 0.07, top, 0.16, s * 0.53, top / 2, 0); b.box('metal', 1.13, 0.07, 0.16, 0, top, 0); b.box('metal', 0.14, 0.24, 0.07, 0.42, 1.05, -0.03); });
  // 櫃檯
  b.at(0.35, 0, 0.45, 0, () => { b.box('steel', 2.6, 0.04, 0.66, 0, 0.94, 0); b.box('plastic', 2.5, 0.92, 0.56, 0, 0.46, 0); k.shadow(b, 2.6, 0.66); }); b.at(1.2, 0.96, 0.5, 0, () => k.monitor(b, 0, 0, 0, 0));
  // 後面的層架：一格一個人的保管袋，貼著號碼
  b.at(0.95, 0, front - 0.26, PI, () => { b.box('steel', 2.7, 2.2, 0.02, 0, 1.12, -0.16); for (let r = 0; r <= 5; r++) b.box('metal', 2.7, 0.03, 0.34, 0, 0.1 + r * 0.42, 0); for (let i = 0; i <= 6; i++) b.box('metal', 0.03, 2.12, 0.34, -1.35 + i * 0.45, 1.15, 0); for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) if ((r * 5 + i * 3) % 7) { const x = -1.125 + i * 0.45; b.box(['cash', 'plastic', 'leather'][(r + i) % 3]!, 0.32, 0.22 + (r * i % 3) * 0.03, 0.22, x, 0.23 + r * 0.42, 0.0); b.box('paper', 0.1, 0.07, 0.006, x, 0.24 + r * 0.42, 0.114); } });
  for (const x of [-0.9, 1.0]) { b.box('lamp', 0.26, 0.03, 1.4, x, h - 0.012, 0.1); b.box('metal', 0.32, 0.02, 1.46, x, h - 0.008, 0.1); }
}
export const INTAKE_EYES = [0.05, 1.6, -0.9] as const;
export const INTAKE_CAMS = {
  intake: { from: [0.35, 1.65, -2.15], to: [-0.4, 1.12, 1.6], fov: [58, 72] }, inGuard: { from: [0.0, 1.55, -0.85], to: 'inGuard', fov: [36, 46], lift: true }, inTop: { from: [0.05, 1.72, -0.24], to: [0.05, 0.96, 0.4], fov: [38, 60], lift: true },
  inGate: { from: [-1.25, 1.55, 0.0], to: [GATE, 1.35, 3.6], fov: [44, 60], lift: true },
} as const;

// ── 看守所（P13c、P13d）。舍房：玩家坐在地上靠著牆，對面是木板床，阿國坐在床沿；門上有一個小窗 ──
export const CELL: Record<string, Place> = { ceMate: { at: [-0.5, 0, 0.62], turn: PI - 0.25, face: 1.3 }, ceGuard: { at: [0.72, 0, 2.22], turn: PI + 0.2, face: 1.6 } };
export const CELL_TABLE = [0.1, 0.31, -0.3] as const;
export function cell(b: Builder, k: Parts) {
  const left = -1.35, right = 1.25, back = -1.8, front = 1.75, h = 2.7, w = right - left, cx = (left + right) / 2, cz = (front + back) / 2, d = front - back;
  b.plane('concrete', w, d, cx, 0, cz, { x: -PI / 2 }); b.plane('ceiling', w, d, cx, h, cz, { x: PI / 2 }); b.plane('wall', w, h, cx, h / 2, back); b.plane('wall', d, h, left, h / 2, cz, { y: PI / 2 }); b.plane('wall', d, h, right, h / 2, cz, { y: -PI / 2 });
  for (const s of [left + 0.01, right - 0.01]) b.box('blue', 0.02, 1.0, d, s, 0.5, cz);
  // 門在畫面左邊：厚鐵門，上面一個小窗，下面一個送東西的口；門外是走廊
  const x0 = 0.3, x1 = 1.14, y0 = 1.36, y1 = 1.82, dx = (x0 + x1) / 2, wx = 0.56;
  b.box('wall', x0 - left, h, 0.12, (left + x0) / 2, h / 2, front + 0.06); b.box('blue', x0 - left, 1.0, 0.02, (left + x0) / 2, 0.5, front - 0.01); b.box('wall', right - x1, h, 0.12, (right + x1) / 2, h / 2, front + 0.06); b.box('wall', x1 - x0, h - 2.08, 0.12, dx, (h + 2.08) / 2, front + 0.06);
  b.box('steel', x1 - x0, y0, 0.06, dx, y0 / 2, front + 0.04); b.box('steel', x1 - x0, 2.08 - y1, 0.06, dx, (2.08 + y1) / 2, front + 0.04); for (const s of [-1, 1]) b.box('steel', (x1 - x0 - wx) / 2, y1 - y0, 0.06, dx + s * (wx / 2 + (x1 - x0 - wx) / 4), (y0 + y1) / 2, front + 0.04);
  for (let i = 1; i < 5; i++) b.cylinder('metal', 0.008, y1 - y0, dx - wx / 2 + wx * i / 5, (y0 + y1) / 2, front + 0.04); b.box('black', 0.34, 0.13, 0.012, dx, 0.42, front + 0.005); b.box('metal', 0.38, 0.02, 0.05, dx, 0.35, front); b.box('metal', 0.09, 0.17, 0.05, x0 + 0.08, 1.05, front);
  b.plane('concrete', 4, 1.6, 0.6, 0, 2.6, { x: -PI / 2 }); b.plane('wall', 4, h, 0.6, h / 2, 3.35, { y: PI }); b.box('blue', 4, 1.0, 0.02, 0.6, 0.5, 3.34); b.plane('ceiling', 4, 1.6, 0.6, h, 2.6, { x: PI / 2 }); b.box('lamp', 1.2, 0.03, 0.2, 0.6, h - 0.012, 2.6);
  // 木板床：棉被摺好靠牆
  b.box('oak', x0 - 0.1 - left, 0.05, 1.12, (left + x0 - 0.1) / 2, 0.43, 1.18); b.box('walnut', x0 - 0.16 - left, 0.4, 1.02, (left + x0 - 0.1) / 2, 0.2, 1.21);
  for (const [x, c] of [[-1.02, 'cash'], [-0.3, 'plastic']] as const) for (let i = 0; i < 3; i++) b.box(c, 0.46, 0.075, 0.34, x, 0.495 + i * 0.08, 1.53, { y: (i - 1) * 0.03 });
  // 高的小窗，有鐵條
  b.at(-0.62, 2.12, front - 0.005, PI, () => { b.box('sky', 0.7, 0.4, 0.012, 0, 0, 0); for (const s of [-1, 1]) { b.box('metal', 0.76, 0.04, 0.05, 0, s * 0.21, 0.02); b.box('metal', 0.04, 0.44, 0.05, s * 0.36, 0, 0.02); } for (let i = 1; i < 7; i++) b.cylinder('steel', 0.009, 0.4, -0.35 + i * 0.1, 0, 0.02); });
  // 半截的牆後面是馬桶和水龍頭；一張矮桌
  b.box('wall', 0.07, 0.95, 0.9, -0.62, 0.475, -1.35); b.box('metal', 0.09, 0.03, 0.92, -0.62, 0.96, -1.35); b.cylinder('plastic', 0.17, 0.38, -1.0, 0.19, -1.4); b.box('plastic', 0.36, 0.34, 0.16, -1.0, 0.55, -1.7);
  b.box('oak', 0.62, 0.03, 0.44, 0.1, 0.295, -0.3); for (const s of [-1, 1]) for (const t of [-1, 1]) b.box('walnut', 0.04, 0.28, 0.04, 0.1 + s * 0.27, 0.14, -0.3 + t * 0.18); k.shadow(b, 0.62, 0.44, 0.1, -0.3);
  b.box('lamp', 0.2, 0.03, 0.9, -0.05, h - 0.012, 0.1); b.box('metal', 0.26, 0.02, 0.96, -0.05, h - 0.008, 0.1);
  for (const [x, c] of [[1.12, 'blue'], [0.98, 'green'], [0.84, 'plastic']] as const) b.cylinder(c, 0.045, 0.1, x, 1.2, -0.7); b.box('oak', 0.5, 0.025, 0.14, 0.98, 1.14, -0.7);
}
export const CELL_EYES = [0.25, 1.15, -1.45] as const;
export const CELL_CAMS = {
  cell: { from: [0.35, 1.45, -1.68], to: [-0.12, 1.08, 1.3], fov: [62, 76] }, ceMate: { from: [0.05, 1.32, -1.25], to: 'ceMate', fov: [40, 50], lift: true }, ceGuard: { from: [0.5, 1.5, -0.3], to: 'ceGuard', fov: [34, 46], lift: true },
  ceTop: { from: [0.1, 1.08, -0.92], to: [0.1, 0.31, -0.3], fov: [38, 56], lift: true }, ceWindow: { from: [-0.75, 1.3, -0.6], to: [-0.62, 2.42, 1.75], fov: [44, 60], lift: true },
} as const;

// ── 律師接見室，從沈柏舟的位子看出去。律師、做鑑定的醫生先後坐在對面 ──
export const JAIL_MEET: Record<string, Place> = { jsSeat: { at: [-0.3, 0, 1.0], turn: PI, face: 1.3 } };
export const JAIL_MEET_CAMS = { jsSeat: { from: [0.0, 1.5, -1.42], to: 'jsSeat', fov: [36, 46], lift: true } } as const;

// ── 家屬接見室：一格一格的座位，中間隔著玻璃，用話筒說話 ──
export const VISIT: Record<string, Place> = { vwWife: { at: [0, 0, 1.08], turn: PI, face: 1.3 } };
export const VISIT_TABLE = [0.02, 0.79, -0.05] as const;
export function visitRoom(b: Builder, k: Parts) {
  const right = 2.6, back = -2.0, front = 2.6, h = 2.7, z = 0.25;
  shell(b, -right, right, back, front, h, 'concrete');
  for (const s of [-1, 1]) b.box('green', 0.02, 1.0, front - back, s * (right - 0.01), 0.5, (front + back) / 2); b.box('green', right * 2, 1.0, 0.02, 0, 0.5, front - 0.01);
  b.box('wall', right * 2, 0.75, 0.1, 0, 0.375, z); b.box('steel', right * 2, 0.04, 0.86, 0, 0.77, z); b.box('glass', right * 2, 1.15, 0.02, 0, 1.365, z); b.box('metal', right * 2, 0.06, 0.08, 0, 1.96, z); b.box('wall', right * 2, h - 1.99, 0.1, 0, (h + 1.99) / 2, z);
  for (const x of [-1.95, -0.72, 0.72, 1.95]) { b.box('metal', 0.05, 1.17, 0.07, x, 1.365, z); for (const t of [-1, 1]) b.box('plastic', 0.03, 0.75, 0.42, x, 1.16, z + t * 0.24); }
  // 話機：兩邊各一支，座位上面有號碼
  for (const x of [-1.33, 0, 1.33]) { for (const t of [-1, 1]) { b.box('black', 0.1, 0.2, 0.05, x + 0.56, 1.22, z + t * 0.06); b.box('steel', 0.05, 0.05, 0.012, x + 0.56, 1.26, z + t * 0.09); } b.box('paper', 0.14, 0.1, 0.006, x, 2.12, z - 0.055); if (x) b.at(x, 0, 1.08, PI, () => k.chair(b, false)); }
  b.at(0, 0, 1.08, PI, () => k.chair(b, false)); b.at(-1.7, 0, front - 0.03, PI, () => k.door(b, 0.9, 2.1, 1));
  for (const x of [-1.1, 1.1]) for (const t of [-0.9, 1.4]) { b.box('lamp', 1.2, 0.03, 0.24, x, h - 0.012, t); b.box('metal', 1.26, 0.02, 0.3, x, h - 0.008, t); }
}
export const VISIT_EYES = [0, 1.25, -0.75] as const;
export const VISIT_CAMS = {
  visitRoom: { from: [0.5, 1.5, -1.75], to: [0, 1.15, 1.2], fov: [56, 70] }, vwWife: { from: [0.06, 1.38, -0.75], to: 'vwWife', fov: [38, 48], lift: true }, vwTop: { from: [0.02, 1.5, -0.62], to: [0.02, 0.79, -0.05], fov: [36, 50], lift: true },
} as const;

// ── 監獄，從他的位子看出去（P13f）：檢察官坐在對面，和 prison 同一個房間 ──
export const PRISON_MEET: Record<string, Place> = { pmSeat: { at: [0.1, 0, 1.0], turn: PI, face: 1.3 } };
export const PRISON_MEET_CAMS = { pmSeat: { from: [-0.14, 1.5, -1.42], to: 'pmSeat', fov: [36, 46], lift: true } } as const;

// ── 法院的書記官辦公室（P14a）。玩家坐在自己的桌子後面，正面是服務櫃檯，來的人站在櫃檯外面；右邊（畫面左側）是同事的桌子和卷宗架 ──
export const CLERK_ROOM: Record<string, Place> = { crVisitor: { at: [0.12, 0, 1.42], turn: PI, face: 1.6 } };
export const CLERK_CLOCK = [-0.55, 2.25, 2.97] as const;
export function clerkRoom(b: Builder, k: Parts) {
  const left = -3.0, right = 3.0, back = -2.2, front = 3.0, h = 2.8;
  shell(b, left, right, back, front, h, 'floor');
  for (const s of [-1, 1]) b.box('plastic', 0.02, 0.1, front - back, s * (right - 0.01), 0.05, 0.4); b.box('plastic', right * 2, 0.1, 0.02, 0, 0.05, front - 0.01);
  for (const x of [-1.5, 1.5]) for (const z of [-0.7, 1.6]) { b.box('lamp', 1.3, 0.03, 0.3, x, h - 0.012, z); b.box('metal', 1.36, 0.02, 0.36, x, h - 0.008, z); }
  // 自己的桌子：螢幕背面朝外、卷宗、筆筒、釘卷的工具
  b.at(0, 0, -0.55, PI, () => k.desk(b, 1.9, 0.8)); b.at(0, 0, -1.2, 0, () => k.chair(b, false));
  b.at(-0.74, TOP, -0.52, PI - 0.5, () => { b.box('black', 0.2, 0.012, 0.15, 0, 0.006, 0); b.box('black', 0.04, 0.1, 0.02, 0, 0.05, -0.02); b.box('black', 0.46, 0.28, 0.022, 0, 0.2, -0.02); });
  for (const [x, z, n] of [[0.42, -0.4, 6], [0.72, -0.44, 4]] as const) b.at(x, TOP, z, 0.06, () => { for (let i = 0; i < n; i++) b.box(i % 3 === 1 ? 'pink' : 'paper', 0.23, 0.03, 0.31, (i % 2) * 0.01, 0.016 + i * 0.031, (i % 3) * 0.008); });
  b.at(0.14, TOP, -0.3, 0.4, () => { b.cylinder('blue', 0.04, 0.09, 0, 0.045, 0); for (let i = 0; i < 3; i++) b.cylinder('black', 0.005, 0.15, -0.012 + i * 0.012, 0.11, (i % 2) * 0.012, { z: (i - 1) * 0.14 }); });
  // 服務櫃檯，左右各留一點空；右邊可以推推車進來
  b.at(0.75, 0, 0.72, 0, () => { b.box('oak', 2.9, 0.04, 0.5, 0, 1.0, 0); b.box('plastic', 2.8, 0.98, 0.4, 0, 0.49, 0); b.box('walnut', 2.9, 0.08, 0.42, 0, 0.04, 0); k.shadow(b, 2.9, 0.5); });
  b.at(1.05, 1.02, 0.72, PI, () => { b.box('steel', 0.24, 0.1, 0.3, 0, 0.05, 0); for (let i = 0; i < 3; i++) b.box('paper', 0.21, 0.006, 0.28, 0, 0.104 + i * 0.007, 0, { y: i * 0.03 }); });
  // 門、掛鐘、月曆、公告
  b.at(-1.75, 0, front - 0.02, PI, () => k.door(b, 0.95, 2.1, 1));
  b.at(CLERK_CLOCK[0], CLERK_CLOCK[1], CLERK_CLOCK[2], PI, () => { b.cylinder('black', 0.2, 0.05, 0, 0, 0, { x: PI / 2 }); b.cylinder('plastic', 0.18, 0.02, 0, 0, 0.022, { x: PI / 2 }); for (let i = 0; i < 12; i++) { const t = i * PI / 6; b.box('black', 0.012, i % 3 ? 0.02 : 0.04, 0.004, Math.sin(t) * 0.155, Math.cos(t) * 0.155, 0.034, { z: -t }); } });
  b.at(-0.55, 1.5, front - 0.02, PI, () => { b.box('paper', 0.52, 0.66, 0.012, 0, 0, 0); b.box('red', 0.52, 0.12, 0.016, 0, 0.27, 0); for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) b.box(r === 2 && i === 1 ? 'red' : 'steel', 0.036, 0.03, 0.004, -0.21 + i * 0.07, 0.13 - r * 0.085, 0.009); });
  // 牆邊的卷宗架，一格一格的卷
  b.at(1.45, 0, front - 0.22, PI, () => {
    const W = 2.7, H = 2.15; b.box('steel', W, H, 0.02, 0, H / 2, -0.17); for (let i = 0; i <= 3; i++) b.box('metal', 0.03, H, 0.36, (i / 3 - 0.5) * (W - 0.03), H / 2, 0); for (let i = 0; i <= 5; i++) b.box('metal', W, 0.03, 0.36, 0, 0.06 + i * (H - 0.09) / 5, 0);
    let seed = 23; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { let x = (c / 3 - 0.5) * W + 0.05; const end = ((c + 1) / 3 - 0.5) * W - 0.05, y = 0.075 + r * (H - 0.09) / 5; while (x < end - 0.06) { const t = 0.05 + random() * 0.06, q = 0.27 + random() * 0.05; if (random() < 0.92 && x + t < end) b.box(['paper', 'pink', 'paper', 'pink', 'blue'][Math.floor(random() * 5)]!, t - 0.004, q, 0.24, x + t / 2, y + q / 2, 0.03); x += t; } }
  });
  // 兩側：同事的桌子和一疊疊的卷；窗戶
  for (const s of [-1, 1]) b.at(s * 2.45, 0, -0.75, -s * PI / 2, () => { k.desk(b, 1.5, 0.7); k.monitor(b, 0.35, 0.02, TOP, -0.2); for (let n = 0; n < 2; n++) for (let i = 0; i < 5 + n * 3; i++) b.box(i % 4 === 2 ? 'pink' : 'paper', 0.23, 0.03, 0.31, -0.2 - n * 0.28 + (i % 2) * 0.01, TOP + 0.016 + i * 0.031, 0); });
  b.at(right - 0.02, 1.6, 0.9, -PI / 2, () => { b.box('sky', 1.5, 1.1, 0.01, 0, 0, 0); for (const s of [-1, 1]) { b.box('metal', 0.05, 1.2, 0.05, s * 0.77, 0, 0.02); b.box('metal', 1.58, 0.05, 0.05, 0, s * 0.57, 0.02); } b.box('metal', 0.04, 1.1, 0.04, 0, 0, 0.02); });
}
export const CLERK_CAMS = {
  clerkRoom: { from: [0.1, 1.6, -1.85], to: [-0.15, 1.12, 1.2], fov: [54, 68] }, crVisitor: { from: [-0.12, 1.5, -1.15], to: 'crVisitor', fov: [36, 46], lift: true }, crTop: { from: [-0.24, 1.42, -1.18], to: [-0.24, 0.75, -0.67], fov: [36, 48], lift: true },
  // 開庭時從書記官的位子看出去、看自己的螢幕。通常的法庭和國民法官法庭，書記官坐同一個位子
  recView: { from: [-0.72, 1.36, -6.15], to: [0.05, 1.08, -1.6], fov: [54, 68] }, recTop: { from: [-1.3, 1.14, -6.26], to: [-1.12, 0.975, -5.645], fov: [31, 68], lift: true },
} as const;

// ── 國民法官線（P15a）：花店、自己的房間，還有從候選人、備位、5 號的位子看出去 ──
/** 沒有自己椅子的位子：審判長在選任會場、會議室的位置，法官線是玩家自己 */
export const JUROR: Record<string, Place> = { fsBoss: { at: [0.42, 0, 1.12], turn: PI, face: 1.6 }, hallChief: { at: [0, 0, -4.2], turn: 0, face: 1.3 }, meetChief: { at: [0, 0, -2.45], turn: 0, face: 1.3 } };
export const FLOWER_TABLE = [-0.32, 0.92, 0.2] as const, MY_DESK = [-0.12, TOP, 0.5] as const;
const bud = new THREE.IcosahedronGeometry(1, 1);
export function flower(b: Builder, k: Parts) {
  const left = -2.6, right = 2.6, back = -2.4, front = 2.8, h = 2.9; let seed = 31; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  shell(b, left, right, back, front, h, 'concrete');
  for (const x of [-1.1, 1.1]) { b.box('lamp', 0.16, 0.05, 1.5, x, h - 0.1, 0.3); b.box('metal', 0.24, 0.05, 1.56, x, h - 0.05, 0.3); }
  // 工作檯：包裝紙、緞帶、剪刀
  b.at(0, 0, 0.22, 0, () => { b.box('oak', 2.5, 0.05, 0.72, 0, 0.895, 0); b.box('green', 2.4, 0.87, 0.6, 0, 0.435, 0); k.shadow(b, 2.5, 0.72); });
  for (const [x, c] of [[0.86, 'pink'], [0.86, 'paper'], [0.86, 'cash']] as const) { const i = c === 'pink' ? 0 : c === 'paper' ? 1 : 2; b.cylinder(c, 0.035, 0.52, x, 0.955 + (i === 2 ? 0.06 : 0), 0.2 + (i === 2 ? 0.035 : i * 0.075), { z: PI / 2 }); }
  for (const [x, c] of [[-0.92, 'red'], [-1.02, 'yellow'], [-0.97, 'blue']] as const) b.cylinder(c, 0.04, 0.03, x, 0.935, 0.05 + (c === 'yellow' ? 0.1 : c === 'blue' ? 0.2 : 0), {});
  // 一桶一桶的花
  const bucket = (x: number, y: number, z: number, color: string, n: number, tall: number) => { b.cylinder('metal', 0.11, 0.26, x, y + 0.13, z); for (let i = 0; i < n; i++) { const t = i * 2.4, r = 0.03 + 0.1 * Math.sqrt(i / n), fx = x + Math.cos(t) * r, fz = z + Math.sin(t) * r, fy = y + 0.26 + tall * (0.8 + random() * 0.35), s = 0.034 + random() * 0.014; b.cylinder('green', 0.005, fy - y - 0.2, (fx + x) / 2, (fy + y + 0.2) / 2, (fz + z) / 2); b.add(color, bud.clone().scale(s, s * 0.85, s), fx, fy, fz); } for (let i = 0; i < 5; i++) b.box('green', 0.035, 0.12, 0.006, x + Math.cos(i * 1.26) * 0.09, y + 0.32, z + Math.sin(i * 1.26) * 0.09, { y: i, z: 0.5 }); };
  // 後面三層的花架
  for (const [y, z] of [[0.12, 2.1], [0.55, 2.38], [1.0, 2.6]] as const) { b.box('oak', 3.5, 0.04, 0.32, 0.72, y, z); for (const s of [-1, 0, 1]) b.box('walnut', 0.05, y, 0.28, 0.72 + s * 1.65, y / 2, z); [-0.75, -0.25, 0.25, 0.75, 1.25, 1.75, 2.2].forEach((x, i) => bucket(x, y + 0.02, z, ['pink', 'red', 'paper', 'pink', 'yellow', 'red', 'paper'][(i + Math.round(y * 5)) % 7]!, 11, 0.2)); }
  for (const [x, z, c] of [[-2.2, 0.1, 'pink'], [-2.25, 0.55, 'red'], [-2.2, -0.4, 'yellow'], [2.25, 0.5, 'paper'], [2.2, 0.95, 'pink']] as const) bucket(x, 0, z, c, 14, 0.32);
  // 玻璃門和店面的窗在畫面右側
  b.at(-1.62, 0, front - 0.02, PI, () => { b.box('sky', 1.3, 2.2, 0.01, 0, 1.12, 0); for (const s of [-1, 0, 1]) b.box('metal', 0.05, 2.3, 0.06, s * 0.66, 1.15, 0.02); for (const y of [0.05, 2.28]) b.box('metal', 1.38, 0.06, 0.06, 0, y, 0.02); b.box('metal', 0.03, 0.4, 0.05, 0.09, 1.05, 0.06); });
}
export function myRoom(b: Builder, k: Parts) {
  const left = -1.9, right = 1.9, back = -2.0, front = 1.35, h = 2.6;
  shell(b, left, right, back, front, h, 'oak');
  for (const s of [-1, 1]) b.box('oak', 0.03, 0.1, front - back, s * (right - 0.015), 0.05, (front + back) / 2); b.box('oak', right - left, 0.1, 0.03, 0, 0.05, front - 0.015);
  b.box('lamp', 0.34, 0.05, 0.34, 0, h - 0.03, -0.6); b.box('metal', 0.4, 0.03, 0.4, 0, h - 0.015, -0.6);
  // 靠窗的書桌
  b.at(0, 0, 0.62, PI, () => k.desk(b, 1.6, 0.7));
  b.at(0.62, TOP, 0.72, 0, () => { b.cylinder('metal', 0.08, 0.02, 0, 0.01, 0); b.cylinder('metal', 0.01, 0.34, 0, 0.18, 0); b.cylinder('shade', 0.13, 0.15, 0, 0.4, 0, {}, 0.08); });
  b.at(-0.62, TOP, 0.75, 0, () => { b.cylinder('glass', 0.045, 0.2, 0, 0.1, 0); for (let i = 0; i < 5; i++) { const x = Math.cos(i * 1.3) * 0.05, z = Math.sin(i * 1.3) * 0.05; b.cylinder('green', 0.004, 0.24, x * 0.6, 0.2, z * 0.6); b.add('pink', bud.clone().scale(0.036, 0.03, 0.036), x, 0.33 + i % 2 * 0.03, z); } });
  for (let i = 0; i < 5; i++) b.box(['blue', 'paper', 'red', 'cash', 'green'][i]!, 0.028, 0.2 - i % 3 * 0.02, 0.15, 0.36 + i * 0.032, TOP + 0.1, 0.84);
  // 窗
  b.at(0, 1.62, front - 0.01, PI, () => { b.box('sky', 1.5, 1.05, 0.01, 0, 0, 0); for (const s of [-1, 0, 1]) b.box('oak', 0.05, 1.15, 0.05, s * 0.76, 0, 0.02); for (const s of [-1, 1]) b.box('oak', 1.57, 0.05, 0.05, 0, s * 0.55, 0.02); b.box('metal', 2.1, 0.02, 0.02, 0, 0.66, 0.1); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.cylinder('cash', 0.04, 1.36, s * (0.72 + i * 0.062), -0.02, 0.1); });
  // 對面大樓的燈，晚上看得到
  // 床在畫面左側、衣櫃在右側；門後掛著明天的衣服
  b.at(1.3, 0, -0.6, 0, () => { b.box('oak', 1.0, 0.3, 1.95, 0, 0.16, 0); b.box('plastic', 0.98, 0.2, 1.9, 0, 0.4, 0); b.box('blue', 1.02, 0.07, 1.35, 0, 0.52, 0.25); b.box('paper', 0.6, 0.12, 0.36, 0, 0.55, -0.72); k.shadow(b, 1.0, 1.95); });
  b.at(-1.6, 0, -0.45, PI / 2, () => { b.box('oak', 1.2, 2.0, 0.55, 0, 1.0, 0); b.box('walnut', 0.01, 1.9, 0.01, 0, 1.0, 0.28); for (const s of [-1, 1]) b.box('metal', 0.02, 0.16, 0.03, s * 0.06, 1.0, 0.29); });
}
export const JUROR_CAMS = {
  flower: { from: [0.1, 1.62, -2.1], to: [0.05, 1.0, 1.6], fov: [54, 68] }, fsBoss: { from: [0.12, 1.55, -1.0], to: 'fsBoss', fov: [36, 46], lift: true }, fsTop: { from: [-0.32, 1.62, -0.36], to: [-0.32, 0.92, 0.21], fov: [36, 52], lift: true },
  myRoom: { from: [-0.3, 1.5, -1.85], to: [0.1, 0.95, 0.9], fov: [58, 72] }, myTop: { from: [-0.12, 1.36, 0.02], to: [-0.12, TOP, 0.51], fov: [38, 50], lift: true }, myWindow: { from: [0.05, 1.35, -0.95], to: [0, 1.45, 1.35], fov: [44, 58], lift: true },
  hlView: { from: [0.62, 1.62, 4.0], to: [0.1, 1.05, -4.2], fov: [44, 58] }, hlChief: { from: [0.45, 1.45, -1.9], to: 'hallChief', fov: [36, 46], lift: true },
  mtView: { from: [-1.3, 1.5, 2.1], to: [0.15, 0.95, -1.9], fov: [50, 62] }, mtChief: { from: [-0.42, 1.42, -0.45], to: 'meetChief', fov: [36, 46], lift: true },
  // 備位 1 號、5 號：坐著往法庭中間看、低頭看筆記本
  rvView: { from: [-5.62, 1.74, -7.2], to: [0.1, 0.5, -3.2], fov: [50, 64] }, rvTop: { from: [-5.74, 1.8, -7.15], to: [-5.55, 1.15, -6.73], fov: [36, 52], lift: true },
  c5View: { from: [-4.34, 1.74, -7.78], to: [0.1, 0.5, -2.9], fov: [50, 64] }, c5Top: { from: [-4.45, 1.8, -7.76], to: [-4.29, 1.15, -7.31], fov: [36, 52], lift: true },
} as const;
