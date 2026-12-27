// 檢察官線的場景：印刷廠現場（P10a）、地檢署偵查庭（P10b）。用法和 rooms-citizen.ts 一樣：b 是零件收集器，k 是家具函式。座標、鏡位的說明在 docs/SCENES.md S3。
// 玩家站在 (0, 0, −2.6) 往 +Z 看，來的人站在前面，面向玩家。遺體不出現，只有屏風。
import type { Builder } from './builder.ts';
import type { Parts } from './rooms.ts';
const PI = Math.PI;
type Place = { at: [number, number, number]; turn: number; face: number };

export const PLANT: Record<string, Place> = {
  plantLeft: { at: [0.46, 0, 0.2], turn: PI, face: 1.6 }, plantRight: { at: [-0.46, 0, 0.2], turn: PI, face: 1.6 },
};
export const PLANT_EYES = [0, 1.5, -2.6] as const;
/** 工作檯上放東西的地方 */
export const WORK = [-2.35, 0.86, -0.75] as const;
const LOCK = { x: 2.75, z: 5.48 }, SAFE = { x: -3.72, z: 2.6 };

/** state 不寫＝警方勘察時；day、after＝被告線（P13a）：還在營業、收工以後 */
export function plant(b: Builder, k: Parts, state?: 'day' | 'after') {
  const left = -4.2, right = 4.2, back = -3.6, front = 5.6, h = 3.8, w = right - left, d = front - back, cz = (front + back) / 2;
  b.plane('concrete', w, d, 0, 0, cz, { x: -PI / 2 }); b.plane('ceiling', w, d, 0, h, cz, { x: PI / 2 });
  b.plane('wall', w, h, 0, h / 2, back); b.plane('wall', w, h, 0, h / 2, front, { y: PI }); b.plane('wall', d, h, left, h / 2, cz, { y: PI / 2 }); b.plane('wall', d, h, right, h / 2, cz, { y: -PI / 2 });
  // 牆的下半截漆成綠色
  b.box('green', w, 1.15, 0.02, 0, 0.575, front - 0.01); b.box('green', w, 1.15, 0.02, 0, 0.575, back + 0.01); for (const s of [-1, 1]) b.box('green', 0.02, 1.15, d, s * (right - 0.01), 0.575, cz);
  // 屋樑和吊燈
  for (const z of [-1.6, 1, 3.6]) { b.box('metal', w, 0.14, 0.12, 0, h - 0.12, z); for (const x of [-2, 2]) { b.box('lamp', 1.5, 0.05, 0.16, x, 2.95, z); b.box('metal', 1.56, 0.06, 0.22, x, 2.99, z); for (const s of [-1, 1]) b.box('black', 0.01, 0.62, 0.01, x + s * 0.6, 3.32, z); } }
  // 高窗
  for (const x of [-2.6, -0.6]) b.at(x, 2.55, front - 0.02, PI, () => { b.box('sky', 1.5, 0.7, 0.01, 0, 0, 0); for (const y of [-0.37, 0.37]) b.box('metal', 1.58, 0.05, 0.06, 0, y, 0.02); for (const t of [-0.77, 0, 0.77]) b.box('metal', 0.05, 0.78, 0.06, t, 0, 0.02); });
  // 後門：鎖鬆脫，歪掛在門板上
  b.at(LOCK.x, 0, front - 0.03, PI, () => {
    b.box('steel', 0.94, 2.08, 0.05, 0, 1.04, 0.02); for (const s of [-1, 1]) b.box('metal', 0.06, 2.16, 0.09, s * 0.5, 1.08, 0.02); b.box('metal', 1.06, 0.06, 0.09, 0, 2.13, 0.02);
    b.cylinder('black', 0.03, 0.012, 0.36, 1.1, 0.048, { x: PI / 2 }); b.box('metal', 0.075, 0.2, 0.02, 0.345, 1.0, 0.062, { z: 0.42 }); b.cylinder('metal', 0.022, 0.05, 0.31, 0.93, 0.085, { x: PI / 2, z: 0.3 }); b.cylinder('black', 0.006, 0.008, 0.385, 1.07, 0.074, { x: PI / 2 });
    if (!state) { b.box('yellow', 0.12, 0.16, 0.004, 0.02, 1.16, 0.05); b.box('black', 0.02, 0.09, 0.006, 0.02, 1.16, 0.052); }   // 1 號標示
  });
  // 印刷機：機座、滾筒、墨斗、收紙檯
  b.at(2.3, 0, 2.2, -PI / 2, () => {
    b.box('press', 2.9, 1.05, 1.15, 0, 0.55, 0); b.box('black', 2.96, 0.08, 1.2, 0, 0.04, 0); k.shadow(b, 2.9, 1.15);
    for (const x of [-0.95, 0, 0.95]) { b.box('press', 0.72, 0.62, 1.0, x, 1.38, 0); b.cylinder('metal', 0.13, 0.94, x - 0.12, 1.77, 0, { x: PI / 2 }); b.cylinder('black', 0.09, 0.94, x + 0.13, 1.76, 0, { x: PI / 2 }); b.box('metal', 0.6, 0.34, 0.012, x, 1.36, 0.51); }
    b.box('black', 0.42, 0.28, 0.03, 1.18, 1.0, 0.6); for (let i = 0; i < 4; i++) b.cylinder(i === 1 ? 'red' : 'yellow', 0.018, 0.02, 1.05 + i * 0.09, 1.03, 0.625, { x: PI / 2 });
    b.box('metal', 0.7, 0.05, 0.9, -1.78, 0.62, 0); b.box('paper', 0.6, 0.2, 0.8, -1.78, 0.745, 0); for (const s of [-1, 1]) b.box('metal', 0.04, 0.6, 0.04, -2.06, 0.3, s * 0.4);
  });
  // 紙堆
  for (const [x, z, n] of [[-1.7, 4.7, 4], [-0.7, 4.8, 3]] as const) b.at(x, 0, z, 0.03, () => { for (const s of [-1, 0, 1]) b.box('oak', 0.86, 0.09, 0.09, 0, 0.05, s * 0.28); b.box('oak', 0.86, 0.02, 0.7, 0, 0.11, 0); for (let i = 0; i < n; i++) b.box('paper', 0.78, 0.19, 0.6, (i % 2) * 0.012, 0.22 + i * 0.2, 0); k.shadow(b, 0.86, 0.7); });
  // 屏風，把最裡面圍起來
  if (!state) for (const [x, z, t] of [[0.55, 3.35, 0.12], [1.32, 3.32, -0.16], [-0.2, 3.5, -0.2]] as const) b.at(x, 0, z, PI + t, () => { b.box('plastic', 0.72, 1.5, 0.012, 0, 1.0, 0); for (const s of [-1, 1]) { b.box('metal', 0.025, 1.8, 0.025, s * 0.37, 0.9, 0); b.box('metal', 0.03, 0.03, 0.44, s * 0.37, 0.02, 0); } for (const y of [0.24, 1.77]) b.box('metal', 0.74, 0.025, 0.025, 0, y, 0); });
  // 工作檯和工具板
  b.at(WORK[0], 0, WORK[2], 0, () => {
    b.box('oak', 1.5, 0.05, 0.8, 0, 0.835, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) b.box('metal', 0.05, 0.81, 0.05, x * 0.69, 0.405, z * 0.34); b.box('metal', 1.4, 0.03, 0.7, 0, 0.28, 0); k.shadow(b, 1.5, 0.8);
    for (const [x, c] of [[-0.45, 'blue'], [-0.2, 'pink'], [0.1, 'black']] as const) b.cylinder(c, 0.09, 0.2, x, 0.395, 0.1);
  });
  b.at(left + 0.02, 1.62, WORK[2] + 0.1, PI / 2, () => { b.box('walnut', 1.5, 0.8, 0.025, 0, 0, 0); for (let i = 0; i < 6; i++) { b.box('metal', 0.026, 0.2 + (i % 3) * 0.05, 0.014, -0.55 + i * 0.2, 0.06, 0.03); b.box(i % 2 ? 'red' : 'black', 0.04, 0.12, 0.026, -0.55 + i * 0.2, -0.1, 0.034); } });
  // 辦公角落：保險箱開著、現金還在；架上的帳冊空了一格
  b.at(SAFE.x, 0, SAFE.z, PI / 2, () => {
    b.box('walnut', 1.5, 0.45, 0.62, 0.1, 0.225, 0); k.shadow(b, 1.5, 0.62);
    b.at(-0.22, 0.45, 0, 0, () => {
      const W = 0.6, H = 0.62, D = 0.52, t = 0.05; b.box('steel', W, t, D, 0, t / 2, 0); b.box('steel', W, t, D, 0, H - t / 2, 0); for (const s of [-1, 1]) b.box('steel', t, H, D, s * (W / 2 - t / 2), H / 2, 0); b.box('steel', W, H, t, 0, H / 2, -D / 2 + t / 2); b.box('metal', W - 0.1, 0.015, D - 0.08, 0, 0.31, 0);
      b.at(-W / 2, 0, D / 2, state === 'day' ? 0 : -1.95, () => { b.box('steel', W, H, 0.06, W / 2, H / 2, 0); b.cylinder('metal', 0.05, 0.03, W * 0.55, H * 0.55, -0.04, { x: PI / 2 }); b.box('metal', 0.16, 0.022, 0.022, W * 0.55, H * 0.36, -0.05); });
      if (state === 'day') { b.cylinder('metal', 0.05, 0.03, 0.06, 0.34, D / 2 + 0.045, { x: PI / 2 }); b.box('metal', 0.16, 0.022, 0.022, 0.06, 0.22, D / 2 + 0.05); }
      for (let i = 0; i < 6; i++) b.at(-0.15 + (i % 3) * 0.15, 0.335 + Math.floor(i / 3) * 0.034, 0.08, 0.04 * (i % 3 - 1), () => { b.box('cash', 0.13, 0.03, 0.19, 0, 0, 0); b.box('paper', 0.134, 0.032, 0.03, 0, 0, 0); });
      for (let i = 0; i < 3; i++) b.box('paper', 0.21, 0.02, 0.3, 0, 0.065 + i * 0.022, 0.03);
    });
    b.at(0.52, 0.45, -0.05, 0, () => {
      for (const s of [-1, 1]) b.box('walnut', 0.02, 0.4, 0.34, s * 0.29, 0.2, 0); b.box('walnut', 0.6, 0.02, 0.34, 0, 0.4, 0);
      for (let i = 0; i < 8; i++) if (i !== 4 || state === 'day') { b.box('leather', 0.056, 0.31, 0.24, -0.24 + i * 0.066, 0.165, 0.02); b.box('paper', 0.04, 0.09, 0.004, -0.24 + i * 0.066, 0.2, 0.142); }
    });
    if (!state) b.box('yellow', 0.09, 0.13, 0.004, 0.14, 0.53, 0.24, { x: -0.25 }); if (!state) for (const s of [-1, 1]) b.box('black', 0.014, 0.07, 0.006, 0.14 + s * 0.016, 0.53, 0.244, { x: -0.25 });   // 2 號標示
  });
}
export const PLANT_CAMS = {
  plant: { from: [0, 1.72, -3.3], to: [0, 1.12, 1.6], fov: [54, 66] },
  plantLeft: { from: [0.08, 1.55, -1.75], to: 'plantLeft', fov: [36, 46], lift: true }, plantRight: { from: [-0.08, 1.55, -1.75], to: 'plantRight', fov: [36, 46], lift: true },
  plantDoor: { from: [2.35, 1.55, 3.95], to: [LOCK.x - 0.14, 1.12, LOCK.z], fov: [38, 60], lift: true },
  plantSafe: { from: [-1.75, 1.5, 2.55], to: [SAFE.x + 0.1, 0.8, SAFE.z - 0.04], fov: [36, 58], lift: true },
  plantTop: { from: [WORK[0], 1.7, WORK[2] - 0.62], to: [WORK[0], WORK[1], WORK[2] - 0.02], fov: [34, 46], lift: true },
} as const;

// ── 地檢署偵查庭（P10b）。玩家坐在 (0, 0.2, −2.75) 往 +Z 看，書記官坐旁邊，被告和辯護人坐對面 ──
const TOP = 0.75;
export const INQUIRY: Record<string, Place> = {
  inqClerk: { at: [1.55, 0.2, -2.75], turn: 0, face: 1.3 }, inqDefendant: { at: [-0.5, 0, 1.15], turn: PI, face: 1.3 }, inqDefender: { at: [0.62, 0, 1.15], turn: PI, face: 1.3 }, inqBailiff: { at: [-2.05, 0, 1.5], turn: PI, face: 1.6 },
  inqProsecutor: { at: [0, 0.2, -2.75], turn: 0, face: 1.3 },   // 辯護人線才有人坐（P12a）
};
export const INQUIRY_EYES = [0, 1.55, -2.75] as const;
/** 辯護人線：玩家坐在 inqDefender 的位子 */
export const DEFENSE_EYES = [0.62, 1.3, 1.15] as const;
/** 訊問證人時同一個房間：對面只有一個人，名牌換成「證人」（P10c） */
export const inquiryWitness = (b: Builder, k: Parts) => room(b, k, true);
export const inquiry = (b: Builder, k: Parts) => room(b, k, false);
function room(b: Builder, k: Parts, witness: boolean) {
  const left = -3, right = 3, back = -3.6, front = 2.9, h = 2.9, w = right - left, d = front - back, cz = (front + back) / 2;
  b.plane('floor', w, d, 0, 0, cz, { x: -PI / 2 }); b.plane('ceiling', w, d, 0, h, cz, { x: PI / 2 });
  b.plane('wall', w, h, 0, h / 2, back); b.plane('wall', w, h, 0, h / 2, front, { y: PI }); b.plane('wall', d, h, left, h / 2, cz, { y: PI / 2 }); b.plane('wall', d, h, right, h / 2, cz, { y: -PI / 2 });
  // 牆的下半截是木板
  b.box('oak', w, 1.0, 0.03, 0, 0.5, front - 0.015); for (const s of [-1, 1]) b.box('oak', 0.03, 1.0, d, s * (right - 0.015), 0.5, cz); b.box('walnut', w, 0.05, 0.05, 0, 1.02, front - 0.025); for (const s of [-1, 1]) b.box('walnut', 0.05, 0.05, d, s * (right - 0.025), 1.02, cz);
  for (const x of [-1.4, 1.4]) for (const z of [-1.6, 1.1]) { b.box('lamp', 0.3, 0.03, 1.3, x, h - 0.012, z); b.box('metal', 0.36, 0.02, 1.36, x, h - 0.008, z); }
  b.at(-2.2, 0, front - 0.03, PI, () => k.door(b, 0.9, 2.1, 1));
  // 攝影機：圓頂、紅燈亮著
  b.at(0.06, 2.3, front - 0.02, PI, () => { b.box('plastic', 0.36, 0.26, 0.08, 0, 0, 0.04); b.cylinder('black', 0.1, 0.1, -0.04, 0, 0.12, { x: PI / 2 }); b.cylinder('metal', 0.055, 0.02, -0.04, 0, 0.175, { x: PI / 2 }); b.cylinder('led', 0.026, 0.014, 0.125, 0.07, 0.084, { x: PI / 2 }); });
  // 檢察官和書記官的長桌，墊高二十公分
  b.box('walnut', 4.4, 0.2, 1.75, 0.5, 0.1, -2.72); k.shadow(b, 4.4, 1.75, 0.5, -2.72);
  b.at(0.6, 0.2, -2.1, 0, () => { k.desk(b, 3.5, 0.7); k.plate(b, '檢察官', -0.6, TOP, 0.26); k.plate(b, '書記官', 0.95, TOP, 0.26); k.monitor(b, 1.42, 0.02, TOP, -0.35); });
  b.at(1.55, 0.2, -2.75, 0, () => k.chair(b, false)); b.at(0, 0.2, -2.75, 0, () => k.chair(b, true));
  // 檢察官後面的牆：中間是標誌，書記官這一側立一面國旗（P10e）
  k.seal(b, 'prosecution', 0, 2.25, back + 0.02, 0.38); k.flag(b, 1.95, 0.2, back + 0.17);
  // 對面的桌子
  b.at(0.06, 0, 0.5, PI, () => { k.desk(b, 2.3, 0.6); k.plate(b, witness ? '證人' : '被告', 0.56, TOP, 0.18); k.mic(b, 0.24, 0.1); if (!witness) { k.plate(b, '辯護人', -0.56, TOP, 0.18); k.mic(b, -0.86, 0.1); } });
  for (const p of [INQUIRY.inqDefendant!, INQUIRY.inqDefender!]) b.at(p.at[0], 0, p.at[2], p.turn, () => k.chair(b, false));
}
export const INQUIRY_CAMS = {
  inquiry: { from: [0, 1.95, -3.3], to: [0, 0.95, 1.2], fov: [48, 62] },
  inqWall: { from: [0.4, 1.6, 0.5], to: [0.9, 1.42, -3.6], fov: [50, 66] },
  inqDefendant: { from: [-0.12, 1.5, -1.45], to: 'inqDefendant', fov: [36, 46], lift: true }, inqDefender: { from: [0.24, 1.5, -1.45], to: 'inqDefender', fov: [36, 46], lift: true }, inqClerk: { from: [1.1, 1.65, -0.25], to: 'inqClerk', fov: [36, 46], lift: true },
  inqProsecutor: { from: [0.32, 1.6, -0.4], to: 'inqProsecutor', fov: [36, 46], lift: true },
} as const;

// ── 分局詢問室（P12a，辯護人線）。玩家坐在 (0, 0, −0.95) 往 +Z 看，沈柏舟坐對面，警察站在右後方。沒有警徽、沒有機關標誌 ──
export const STATION: Record<string, Place> = {
  stDefendant: { at: [-0.12, 0, 1.0], turn: PI, face: 1.3 }, stPolice: { at: [1.38, 0, 1.25], turn: PI + 0.3, face: 1.6 },
};
export const STATION_EYES = [0, 1.3, -0.95] as const;
/** 桌上放東西的地方 */
export const INTERVIEW = [0, TOP, 0.0] as const;
/** 掛鐘照劇本的時刻走 */
export const STATION_CLOCK = [-0.52, 2.16, 2.33] as const;
export function station(b: Builder, k: Parts) {
  const left = -2.3, right = 2.3, back = -2.4, front = 2.4, h = 2.75, w = right - left, d = front - back;
  b.plane('concrete', w, d, 0, 0, 0, { x: -PI / 2 }); b.plane('ceiling', w, d, 0, h, 0, { x: PI / 2 });
  b.plane('wall', w, h, 0, h / 2, back); b.plane('wall', w, h, 0, h / 2, front, { y: PI }); b.plane('wall', d, h, left, h / 2, 0, { y: PI / 2 }); b.plane('wall', d, h, right, h / 2, 0, { y: -PI / 2 });
  // 牆的下半截是淡藍灰色的防撞板，上緣一條金屬收邊
  b.box('plastic', w, 1.05, 0.02, 0, 0.525, front - 0.01); for (const s of [-1, 1]) b.box('plastic', 0.02, 1.05, d, s * (right - 0.01), 0.525, 0); b.box('metal', w, 0.03, 0.03, 0, 1.06, front - 0.015); for (const s of [-1, 1]) b.box('metal', 0.03, 0.03, d, s * (right - 0.015), 1.06, 0);
  for (const x of [-0.95, 0.95]) { b.box('lamp', 0.3, 0.03, 1.5, x, h - 0.012, 0.2); b.box('metal', 0.36, 0.02, 1.56, x, h - 0.008, 0.2); }
  b.at(1.6, 0, front - 0.03, PI, () => k.door(b, 0.9, 2.1, 1));
  // 牆上：掛鐘的鐘面、攝影機（紅燈亮著）
  b.at(STATION_CLOCK[0], STATION_CLOCK[1], front - 0.012, PI, () => { b.cylinder('black', 0.19, 0.03, 0, 0, 0.012, { x: PI / 2 }); b.cylinder('paper', 0.172, 0.03, 0, 0, 0.018, { x: PI / 2 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.box('black', i % 3 ? 0.008 : 0.014, i % 3 ? 0.02 : 0.034, 0.004, Math.sin(a) * 0.145, Math.cos(a) * 0.145, 0.035, { z: -a }); } });
  b.at(0, 2.2, front - 0.02, PI, () => { b.box('plastic', 0.3, 0.2, 0.08, 0, 0, 0.04); b.cylinder('black', 0.075, 0.1, -0.04, 0, 0.12, { x: PI / 2 }); b.cylinder('metal', 0.042, 0.02, -0.04, 0, 0.175, { x: PI / 2 }); b.cylinder('led', 0.022, 0.014, 0.1, 0.05, 0.084, { x: PI / 2 }); });
  // 詢問桌
  b.at(0, 0, 0.12, PI, () => { k.desk(b, 1.6, 0.72); k.shadow(b, 1.6, 0.72); });
  const p = STATION.stDefendant!; b.at(p.at[0], 0, p.at[2], p.turn, () => k.chair(b, false));
  // 打筆錄的桌子靠右邊的牆
  b.at(1.88, 0, -0.35, -PI / 2, () => { k.desk(b, 1.2, 0.6); k.monitor(b, 0.1, -0.02, TOP, 0); k.shadow(b, 1.2, 0.6); });
  // 左邊靠牆的長椅
  b.at(-1.98, 0, 0.5, PI / 2, () => { b.box('oak', 1.5, 0.05, 0.4, 0, 0.44, 0); for (const s of [-1, 1]) b.box('metal', 0.05, 0.42, 0.36, s * 0.62, 0.21, 0); k.shadow(b, 1.5, 0.4); });
}
export const STATION_CAMS = {
  station: { from: [-0.35, 1.85, -2.1], to: [0.35, 1.0, 1.1], fov: [52, 66] },
  stDefendant: { from: [0.16, 1.5, -1.42], to: 'stDefendant', fov: [36, 46], lift: true }, stPolice: { from: [0.55, 1.55, -1.05], to: 'stPolice', fov: [36, 46], lift: true },
  stTop: { from: [0, 1.42, -0.52], to: [0, TOP, 0.0], fov: [36, 48], lift: true }, stWall: { from: [-0.27, 1.95, 0.75], to: [-0.27, 2.17, 2.4], fov: [46, 60], lift: true },
} as const;

// ── 看守所的律師接見室（P12c，辯護人線）。玩家坐在 (0, 0, −0.95) 往 +Z 看，沈柏舟坐對面。右後方的牆是一大片玻璃，管理員站在外面的走廊：看得到，聽不到（羈押法 §65Ⅰ）──
export const JAIL: Record<string, Place> = {
  jvDefendant: { at: [-0.3, 0, 1.0], turn: PI, face: 1.3 }, jvDoor: { at: [1.35, 0, 0.75], turn: PI + 0.5, face: 1.6 }, jvGuard: { at: [1.15, 0, 3.05], turn: PI + 0.18, face: 1.6 },
};
export function jailVisit(b: Builder, k: Parts) {
  const left = -2.1, right = 2.1, back = -2.3, front = 2.2, far = 4.1, h = 2.7, w = right - left, d = front - back, cz = (front + back) / 2, x0 = 0.35, x1 = 1.95, y0 = 0.95, y1 = 2.15;
  b.plane('concrete', w, far - back, 0, 0, (far + back) / 2, { x: -PI / 2 }); b.plane('ceiling', w, far - back, 0, h, (far + back) / 2, { x: PI / 2 });
  b.plane('wall', w, h, 0, h / 2, back); b.plane('wall', far - back, h, left, h / 2, (far + back) / 2, { y: PI / 2 }); b.plane('wall', far - back, h, right, h / 2, (far + back) / 2, { y: -PI / 2 }); b.plane('wall', w, h, 0, h / 2, far, { y: PI });
  // 前面的牆留一個窗洞
  b.box('wall', x0 - left, h, 0.1, (left + x0) / 2, h / 2, front); b.box('wall', right - x1, h, 0.1, (right + x1) / 2, h / 2, front); b.box('wall', x1 - x0, y0, 0.1, (x0 + x1) / 2, y0 / 2, front); b.box('wall', x1 - x0, h - y1, 0.1, (x0 + x1) / 2, (h + y1) / 2, front);
  for (const y of [y0, y1]) b.box('metal', x1 - x0 + 0.08, 0.06, 0.16, (x0 + x1) / 2, y, front); for (const x of [x0, (x0 + x1) / 2, x1]) b.box('metal', x === x0 || x === x1 ? 0.06 : 0.035, y1 - y0, 0.16, x, (y0 + y1) / 2, front);
  b.box('glass', x1 - x0, y1 - y0, 0.02, (x0 + x1) / 2, (y0 + y1) / 2, front);
  // 牆的下半截漆成灰藍色，走廊也是
  b.box('blue', w, 0.85, 0.02, 0, 0.425, front - 0.06); for (const s of [-1, 1]) b.box('blue', 0.02, 0.85, d, s * (right - 0.01), 0.425, cz); b.box('blue', w, 0.85, 0.02, 0, 0.425, far - 0.01);
  b.box('lamp', 1.4, 0.03, 0.28, -0.2, h - 0.012, 0.3); b.box('metal', 1.46, 0.02, 0.34, -0.2, h - 0.008, 0.3); b.box('lamp', 1.2, 0.03, 0.2, 0.9, h - 0.012, 3.2);
  // 左邊的門，牆上一塊告示
  b.at(-1.5, 0, front - 0.08, PI, () => { b.box('steel', 0.86, 2.05, 0.05, 0, 1.025, 0.02); for (const s of [-1, 1]) b.box('metal', 0.06, 2.12, 0.09, s * 0.46, 1.06, 0.02); b.box('metal', 0.98, 0.06, 0.09, 0, 2.1, 0.02); b.box('black', 0.2, 0.28, 0.01, 0, 1.55, 0.05); b.cylinder('metal', 0.016, 0.13, 0.32, 1.02, 0.09, { z: PI / 2 }); });
  b.at(-0.5, 1.72, front - 0.07, PI, () => { b.box('metal', 0.5, 0.36, 0.015, 0, 0, 0); b.box('paper', 0.46, 0.32, 0.01, 0, 0, 0.01); for (let i = 0; i < 5; i++) b.box('steel', i ? 0.36 : 0.2, i ? 0.012 : 0.024, 0.004, 0, 0.1 - i * 0.05, 0.017); });
  // 桌子、對面的椅子
  b.at(-0.05, 0, 0.12, PI, () => { k.desk(b, 1.5, 0.72); k.shadow(b, 1.5, 0.72); });
  const p = JAIL.jvDefendant!; b.at(p.at[0], 0, p.at[2], p.turn, () => k.chair(b, false));
}
export const JAIL_CAMS = {
  jail: { from: [-0.55, 1.8, -2.05], to: [0.35, 1.05, 1.3], fov: [52, 68] },
  jvDefendant: { from: [0.0, 1.5, -1.42], to: 'jvDefendant', fov: [36, 46], lift: true }, jvDoor: { from: [0.35, 1.55, -1.35], to: 'jvDoor', fov: [36, 46], lift: true },
  jvWindow: { from: [0.55, 1.6, -0.2], to: 'jvGuard', fov: [36, 48], lift: true }, jvTop: { from: [0, 1.42, -0.52], to: [0, TOP, 0.0], fov: [36, 48], lift: true },
} as const;

// ── 監獄裡確認身分的房間（P10g，檢察官線）。玩家坐在 (0, 0, −0.95) 往 +Z 看。執行的當下不演，門後面沒有做；覆驗時只有蓋著白布的推床 ──
export const PRISON: Record<string, Place> = {
  prInmate: { at: [0.1, 0, 1.0], turn: PI, face: 1.3 }, prGuard: { at: [-0.85, 0, 1.75], turn: PI - 0.2, face: 1.6 },
};
export const PRISON_CLOCK = [0.72, 2.16, 2.53] as const;
const GATE = -1.65;
export function prison(b: Builder, k: Parts) {
  const left = -2.4, right = 2.4, back = -2.4, front = 2.6, h = 2.8, w = right - left, d = front - back, cz = (front + back) / 2;
  b.plane('concrete', w, d, 0, 0, cz, { x: -PI / 2 }); b.plane('ceiling', w, d, 0, h, cz, { x: PI / 2 });
  b.plane('wall', w, h, 0, h / 2, back); b.plane('wall', w, h, 0, h / 2, front, { y: PI }); b.plane('wall', d, h, left, h / 2, cz, { y: PI / 2 }); b.plane('wall', d, h, right, h / 2, cz, { y: -PI / 2 });
  b.box('green', w, 1.1, 0.02, 0, 0.55, front - 0.01); for (const s of [-1, 1]) b.box('green', 0.02, 1.1, d, s * (right - 0.01), 0.55, cz);
  b.box('lamp', 1.5, 0.03, 0.3, 0, h - 0.012, 0.3); b.box('metal', 1.56, 0.02, 0.36, 0, h - 0.008, 0.3);
  // 鐵門：厚門板、鉚釘、門閂、小窗（關著）
  b.at(GATE, 0, front - 0.03, PI, () => {
    b.box('steel', 0.96, 2.1, 0.07, 0, 1.05, 0.03); for (const s of [-1, 1]) b.box('metal', 0.08, 2.2, 0.12, s * 0.52, 1.1, 0.03); b.box('metal', 1.12, 0.08, 0.12, 0, 2.16, 0.03);
    for (const y of [0.35, 1.05, 1.8]) { b.box('metal', 0.92, 0.07, 0.015, 0, y, 0.072); for (const x of [-0.4, -0.14, 0.14, 0.4]) b.cylinder('steel', 0.016, 0.02, x, y, 0.085, { x: PI / 2 }); }
    b.box('metal', 0.24, 0.13, 0.02, 0, 1.52, 0.072); b.box('black', 0.2, 0.02, 0.006, 0, 1.52, 0.084); b.box('metal', 0.3, 0.05, 0.05, 0.3, 1.18, 0.1); b.cylinder('metal', 0.02, 0.14, 0.24, 1.18, 0.15);
  });
  b.at(PRISON_CLOCK[0], PRISON_CLOCK[1], front - 0.012, PI, () => { b.cylinder('black', 0.19, 0.03, 0, 0, 0.012, { x: PI / 2 }); b.cylinder('paper', 0.172, 0.03, 0, 0, 0.018, { x: PI / 2 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.box('black', i % 3 ? 0.008 : 0.014, i % 3 ? 0.02 : 0.034, 0.004, Math.sin(a) * 0.145, Math.cos(a) * 0.145, 0.035, { z: -a }); } });
  b.at(0, 0, 0.12, PI, () => { k.desk(b, 1.5, 0.72); k.shadow(b, 1.5, 0.72); });
  const p = PRISON.prInmate!; b.at(p.at[0], 0, p.at[2], p.turn, () => k.chair(b, false));
}
export const PRISON_CAMS = {
  prison: { from: [0.55, 1.85, -2.1], to: [-0.3, 1.0, 1.3], fov: [52, 66] },
  prInmate: { from: [-0.14, 1.5, -1.42], to: 'prInmate', fov: [36, 46], lift: true }, prGuard: { from: [-0.3, 1.55, -0.75], to: 'prGuard', fov: [36, 46], lift: true },
  prDoor: { from: [-0.9, 1.6, -0.5], to: [GATE, 1.3, 2.6], fov: [44, 60], lift: true },
  prTop: { from: [0, 1.42, -0.52], to: [0, TOP, 0.0], fov: [36, 48], lift: true }, prClock: { from: [0.62, 1.95, 0.9], to: [0.72, 2.12, 2.6], fov: [44, 52], lift: true },
} as const;

// ── 刑場（P10g）。只有墊子、一盞燈、四面牆。執行的那一刻用 chShot：看得到法警站在他身後，他蓋著毯子和頭罩。法警手上有槍，沒有傷口和血 ──
export const CHAMBER: Record<string, Place> = {
  chInmate: { at: [0.62, 0, 0.55], turn: PI, face: 1.6 }, chDoctor: { at: [-0.75, 0, 0.75], turn: PI - 0.35, face: 1.6 }, chGuard: { at: [0.15, 0, 2.55], turn: PI, face: 1.6 }, chClerk: { at: [1.95, 0, -0.3], turn: PI + 0.5, face: 1.6 },
};
export const CHAMBER_EYES = [0, 1.6, -1.9] as const;
export function chamber(b: Builder, k: Parts) {
  const left = -2.6, right = 2.6, back = -2.6, front = 3.6, h = 3, w = right - left, d = front - back, cz = (front + back) / 2;
  b.plane('concrete', w, d, 0, 0, cz, { x: -PI / 2 }); b.plane('concrete', w, d, 0, h, cz, { x: PI / 2 });
  b.plane('concrete', w, h, 0, h / 2, back); b.plane('concrete', w, h, 0, h / 2, front, { y: PI }); b.plane('concrete', d, h, left, h / 2, cz, { y: PI / 2 }); b.plane('concrete', d, h, right, h / 2, cz, { y: -PI / 2 });
  // 鋪沙的地面，四邊用木條圍起來
  b.box('wall', 3.4, 0.03, 2.1, 0, 0.015, 1.4); for (const s of [-1, 1]) { b.box('walnut', 3.5, 0.07, 0.06, 0, 0.035, 1.4 + s * 1.08); b.box('walnut', 0.06, 0.07, 2.1, s * 1.73, 0.035, 1.4); }
  b.box('blue', 2.1, 0.07, 0.86, 0, 0.065, 1.4); k.shadow(b, 2.1, 0.86, 0, 1.4);
  b.box('lamp', 0.9, 0.04, 0.24, 0, h - 0.3, 1.2); b.box('metal', 0.96, 0.05, 0.3, 0, h - 0.27, 1.2); for (const s of [-1, 1]) b.box('black', 0.01, 0.26, 0.01, s * 0.4, h - 0.13, 1.2);
  b.at(-1.7, 0, front - 0.03, PI, () => { b.box('steel', 0.96, 2.1, 0.07, 0, 1.05, 0.03); for (const s of [-1, 1]) b.box('metal', 0.08, 2.2, 0.12, s * 0.52, 1.1, 0.03); b.box('metal', 1.12, 0.08, 0.12, 0, 2.16, 0.03); });
}
export const CHAMBER_CAMS = {
  chamber: { from: [0.25, 1.75, -2.2], to: [0, 0.85, 1.5], fov: [52, 66] },
  chInmate: { from: [0.3, 1.6, -1.6], to: 'chInmate', fov: [36, 46], lift: true }, chDoctor: { from: [-0.35, 1.6, -1.35], to: 'chDoctor', fov: [36, 46], lift: true }, chGuard: { from: [0.05, 1.7, 0.1], to: 'chGuard', fov: [36, 46], lift: true },
  chClerk: { from: [0.85, 1.6, -2.15], to: 'chClerk', fov: [36, 46], lift: true },
  chLamp: { from: [0.5, 1.5, -0.4], to: [0, 2.62, 1.2], fov: [46, 60] },
  chMat: { from: [0.1, 1.75, -0.95], to: [0, 0.2, 1.4], fov: [44, 80], lift: true }, chShot: { from: [-1.35, 1.62, -1.35], to: [0.12, 0.98, 1.9], fov: [52, 66], lift: true },
} as const;
