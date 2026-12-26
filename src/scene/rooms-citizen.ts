// 國民法官路線的三個場景：選任會場、國民法官法庭、會議室。整份來自 docs/samples/rooms-citizen.ts，只改了型別。
// 用法和 rooms.ts 一樣：b 是零件收集器，k 是現有的家具函式。座標、鏡位的說明在 docs/SCENES.md S2、S3。尺寸和位置不要改。
import type { Builder } from './builder.ts';
import type { LabelText } from './labels.ts';
import type { Parts } from './rooms.ts';
const PI = Math.PI, TOP = 0.75;
type Place = { at: [number, number, number]; turn: number; face: number };

function shell(b: Builder, r: { left: number; right: number; back: number; front: number; h: number }, floor: string, lamps: [number, number, number, number][]) {
  const w = r.right - r.left, d = r.front - r.back, cx = (r.right + r.left) / 2, cz = (r.front + r.back) / 2, h = r.h;
  b.plane(floor, w, d, cx, 0, cz, { x: -PI / 2 }); b.plane('ceiling', w, d, cx, h, cz, { x: PI / 2 });
  b.plane('wall', w, h, cx, h / 2, r.back); b.plane('wall', w, h, cx, h / 2, r.front, { y: PI }); b.plane('wall', d, h, r.left, h / 2, cz, { y: PI / 2 }); b.plane('wall', d, h, r.right, h / 2, cz, { y: -PI / 2 });
  for (const s of [-1, 1]) { b.box('walnut', 0.03, 0.12, d, s > 0 ? r.right - 0.015 : r.left + 0.015, 0.06, cz); b.box('walnut', w, 0.12, 0.03, cx, 0.06, s > 0 ? r.front - 0.015 : r.back + 0.015); }
  for (const [x, z, lw, ld] of lamps) { b.box('lamp', lw, 0.03, ld, x, h - 0.012, z); b.box('metal', lw + 0.06, 0.02, ld + 0.06, x, h - 0.008, z); }
}
const wallScreen = (b: Builder, x: number, y: number, z: number, turn: number) => b.at(x, y, z, turn, () => { b.box('black', 1.66, 0.96, 0.05, 0, 0, 0); b.box('screen', 1.6, 0.9, 0.012, 0, 0, 0.026); });

// ── 國民法官法庭 ──
/** 弧形法檯上的位子。x 是從旁聽席看過去的左右 */
const arc = (x: number): Place => { const slope = 0.09 * x; return { at: [x, 0.4, -8.6 + 0.045 * x * x], turn: Math.atan2(-slope, 1), face: 1.3 }; };
export const BENCH: Record<string, Place> = {
  citizen5: arc(-4.4), citizen3: arc(-3.3), citizen1: arc(-2.2), judgeA: arc(-1.1), chief: arc(0), judgeB: arc(1.1), citizen2: arc(2.2), citizen4: arc(3.3), citizen6: arc(4.4), reserve1: arc(-5.7), reserve2: arc(5.7),
};
const PLATES: Record<string, LabelText> = { citizen1: '國民法官1', citizen2: '國民法官2', citizen3: '國民法官3', citizen4: '國民法官4', citizen5: '國民法官5', citizen6: '國民法官6', judgeA: '法官', judgeB: '法官', reserve1: '備位1', reserve2: '備位2' };
/** 其他席位：S1 的位子，x 往外移 0.8。書記官、通譯、應訊台、特約通譯和 S1 一樣 */
export const OUTER: Record<string, Place> = {
  cProsecutor: { at: [4.45, 0, -4.15], turn: -PI / 2, face: 1.3 }, cParticipant: { at: [4.6, 0, -1.45], turn: -PI / 2, face: 1.3 }, cCompanion: { at: [4.6, 0, -0.95], turn: -PI / 2, face: 1.3 },
  cDefender: { at: [-4.45, 0, -4.15], turn: PI / 2, face: 1.3 }, cDefendant: { at: [-4.45, 0, -2.85], turn: PI / 2, face: 1.3 }, cBailiff: { at: [-5.9, 0, -2.2], turn: PI / 2, face: 1.6 },
  // P8b：旁聽席，坐姿用椅子
  guest1: { at: [-2.1, 0, 2.7], turn: PI, face: 1.3 }, guest2: { at: [-3.4, 0, 2.7], turn: PI, face: 1.3 }, guest3: { at: [2.3, 0, 2.7], turn: PI, face: 1.3 }, guest4: { at: [-2.7, 0, 3.8], turn: PI, face: 1.3 }, guest5: { at: [1.8, 0, 3.8], turn: PI, face: 1.3 }, guest6: { at: [3.5, 0, 3.8], turn: PI, face: 1.3 },
};
/** P8b：走位。第一個點在門邊，最後一個點是位子。證人和特約通譯從旁聽區的門進來，和 S1 一樣 */
export const PATHS = { custody: {
  cDefendant: [[-6.85, -5.5], [-5.4, -5.2], [-5.35, -3.5], [-4.48, -3.5], [-4.45, -2.85]], cBailiff: [[-6.85, -5.5], [-5.75, -5.1], [-5.9, -2.2]],
} } as const;
export function courtCitizen(b: Builder, k: Parts) {
  const back = -10, front = 7;
  shell(b, { left: -7, right: 7, back, front, h: 3.6 }, 'floor', [-4.6, 0, 4.6].flatMap(x => [-8.2, -5, -1.8, 1.8, 4.8].map(z => [x, z, 1.5, 0.32] as [number, number, number, number])));
  b.box('walnut', 9.8, 3.2, 0.04, 0, 1.6, back + 0.03); for (let i = 0; i < 70; i++) b.box('oak', 0.09, 3.16, 0.045, -4.83 + i * 0.14, 1.6, back + 0.07); b.box('walnut', 9.9, 0.07, 0.14, 0, 3.23, back + 0.07);
  k.seal(b, 'court', 0, 2.52, back + 0.11, 0.3); for (const x of [-4.6, 3.88]) k.flag(b, x, 0, back + 0.22);
  b.at(6, 0, back + 0.01, 0, () => k.door(b, 0.9, 2.1, 1)); b.at(-6, 0, back + 0.01, 0, () => k.door(b, 0.9, 2.1, 1)); b.at(-6.99, 0, -5.5, PI / 2, () => k.door(b, 0.9, 2.1, 1)); b.at(0, 0, front - 0.01, PI, () => k.door(b, 1.7, 2.2, 2));
  for (const s of [-1, 1]) wallScreen(b, s * 6.94, 2.1, -3.7, -s * PI / 2);
  // 弧形法檯：平台和桌子都是一段一段接起來
  for (const [id, p] of Object.entries(BENCH)) {
    const extra = id.startsWith('reserve'); b.at(p.at[0], 0, p.at[2], p.turn, () => { b.box('walnut', 1.36, 0.4, 2.5, 0, 0.2, -0.15); k.shadow(b, 1.36, 2.5, 0, -0.15); });
    b.at(p.at[0], 0.4, p.at[2], p.turn, () => {
      const w = extra ? 1.02 : 1.12, z = 0.575; b.box('oak', w, 0.05, 0.75, 0, TOP - 0.025, z); for (const s of [-1, 1]) if (extra) b.box('walnut', 0.04, TOP - 0.05, 0.69, s * (w / 2 - 0.03), (TOP - 0.05) / 2, z);
      b.at(0, 0, z, 0, () => { k.panel(b, w, 1.06, -0.36, 0.335, 1); b.box('walnut', w + 0.01, 0.1, 0.05, 0, -0.35, 0.355); });
      if (id !== 'chief') { k.plate(b, PLATES[id]!, 0, TOP, z + 0.27, 0, extra ? 0.34 : id.startsWith('citizen') ? 0.5 : 0.34); k.chair(b, true); }
      k.mic(b, -0.32, z + 0.12, TOP); if (id !== 'chief') k.benchScreen(b, 0.36, z - 0.05, TOP, -0.35);
    });
  }
  const desk = (x: number, z: number, turn: number, length: number, depth: number, more: () => void) => b.at(x, 0, z, turn, () => { k.desk(b, length, depth); more(); });
  desk(0, -5.65, 0, 2.8, 0.65, () => { k.plate(b, '書記官', -0.7, TOP, 0.24); k.plate(b, '通譯', 0.7, TOP, 0.24); k.monitor(b, -1.12, 0.02, TOP, 0.35); k.monitor(b, 1.12, 0.02, TOP, -0.35); });
  desk(3.9, -3.5, -PI / 2, 2.8, 0.7, () => { k.plate(b, '檢察官', -1.01, TOP, 0.18, -0.75); k.mic(b, -0.35, 0.1); k.monitor(b, 0.1, 0.02, TOP, -0.35); });
  desk(4.1, -1.2, -PI / 2, 1.4, 0.6, () => { k.plate(b, '訴訟參與人', -0.38, TOP, 0.18, -0.5); k.monitor(b, 0.44, 0.04, TOP, -0.3); });
  desk(-3.9, -3.5, PI / 2, 2.8, 0.7, () => { k.plate(b, '辯護人', 1.01, TOP, 0.18, 0.75); k.plate(b, '被告', -0.99, TOP, 0.18, 0.75); k.mic(b, 0.35, 0.1); k.mic(b, -0.35, 0.1); k.monitor(b, 0, 0.02); });
  b.at(0, 0, -3.4, PI, () => { k.stand(b, 0.9, 0.4, 1.04); k.mic(b, 0.3, 0.08, 1.04); k.seatPlate(b, '應訊台', 0, 0.86, 0.188, 0, 0.44); });
  for (const p of [...Object.values(OUTER).slice(0, 5), { at: [-0.7, 0, -6.2], turn: 0 }, { at: [0.7, 0, -6.2], turn: 0 }]) b.at(p.at[0], 0, p.at[2], p.turn, () => k.chair(b, false));
  // 欄杆和旁聽席
  for (const s of [-1, 1]) { const w = 6.4, x = s * (0.6 + w / 2); b.box('oak', w, 0.05, 0.08, x, 0.875, 0); b.box('walnut', w, 0.05, 0.05, x, 0.1, 0); for (let i = 0; i <= 40; i++) b.box('walnut', i % 40 ? 0.028 : 0.06, 0.84, i % 40 ? 0.028 : 0.06, x + (i / 40 - 0.5) * (w - 0.06), 0.45, 0); }
  for (const z of [1.6, 2.7, 3.8, 4.9]) for (const s of [-1, 1]) b.at(s * 3.5, 0, z, PI, () => bench(b, k, 5));
}
function bench(b: Builder, k: Parts, w: number) { b.box('oak', w, 0.04, 0.42, 0, 0.45, 0); b.box('oak', w, 0.34, 0.03, 0, 0.72, -0.23, { x: -0.12 }); for (let i = 0; i < 5; i++) { const x = (i / 4 - 0.5) * (w - 0.16); b.box('walnut', 0.045, 0.43, 0.38, x, 0.215, 0); b.box('walnut', 0.045, 0.5, 0.035, x, 0.66, -0.2, { x: -0.12 }); } k.shadow(b, w, 0.42); }
/** 審判長自己的椅子、螢幕、名牌，另外成一組：nineBench 鏡位要藏起來 */
export function courtCitizenChief(b: Builder, k: Parts) { b.at(0, 0.4, -8.6, 0, () => { k.chair(b, true); k.benchScreen(b, 0.36, 0.525, TOP, -0.35); k.plate(b, '審判長', 0, TOP, 0.845);
  b.cylinder('walnut', 0.055, 0.022, -0.42, TOP + 0.011, 0.78); }); }   // P8b：法槌的槌座
/** 法槌自己一組才能抬起來（P8c）。形狀、位置和範本一樣，原點改在握柄尾端 */
export const GAVEL_AT = [-0.42, 0.4 + TOP + 0.048, -8.6 + 0.58] as const;
export function courtCitizenGavel(b: Builder) { b.cylinder('walnut', 0.024, 0.085, 0, 0, 0.2, { z: PI / 2 }); b.cylinder('oak', 0.0075, 0.2, 0, 0, 0.1, { x: PI / 2 }); }

// ── 選任會場。玩家坐在 (0, 0, −4.2) 往 +Z 看，候選人面向玩家 ──
const ROWS = [1.1, 2.35, 3.6], COLS = [2.4, 1.2, 0, -1.2, -2.4];
export const HALL: Record<string, Place> = {
  hallJudgeA: { at: [-1.45, 0, -4.2], turn: 0, face: 1.3 }, hallJudgeB: { at: [1.45, 0, -4.2], turn: 0, face: 1.3 }, hallClerk: { at: [3.55, 0, -4.2], turn: 0, face: 1.3 },
  hallProsecutor: { at: [4.3, 0, -1.6], turn: -PI / 2, face: 1.3 }, hallDefender: { at: [-4.3, 0, -1.6], turn: PI / 2, face: 1.3 }, asked: { at: [0, 0, -0.75], turn: PI, face: 1.3 },
  ...Object.fromEntries(ROWS.flatMap((z, r) => COLS.map((x, c) => ['hall' + (r * 5 + c + 1), { at: [x, 0, z], turn: PI, face: 1.3 } as Place]))),
};
export function selection(b: Builder, k: Parts) {
  shell(b, { left: -5, right: 5, back: -5.4, front: 5.2, h: 3 }, 'floor', [-2.6, 2.6].flatMap(x => [-3.4, -0.4, 2.6].map(z => [x, z, 1.5, 0.32] as [number, number, number, number])));
  b.at(-3.4, 0, 5.19, PI, () => k.door(b, 1.6, 2.1, 2)); b.at(4.99, 0, 3.6, -PI / 2, () => k.door(b, 0.9, 2.1, 1));
  b.at(0, 0, -3.65, 0, () => { k.desk(b, 4.4, 0.7); k.plate(b, '法官', -1.45, TOP, 0.26); k.plate(b, '審判長', 0, TOP, 0.26); k.plate(b, '法官', 1.45, TOP, 0.26); k.mic(b, -0.35, 0.1); });
  b.at(3.55, 0, -3.65, 0, () => { k.desk(b, 1.5, 0.7); k.plate(b, '書記官', 0, TOP, 0.26); k.monitor(b, 0.45, 0.02, TOP, -0.35); });
  b.at(3.75, 0, -1.6, -PI / 2, () => { k.desk(b, 1.6, 0.7); k.plate(b, '檢察官', -0.42, TOP, 0.2, -0.4); }); b.at(-3.75, 0, -1.6, PI / 2, () => { k.desk(b, 1.6, 0.7); k.plate(b, '辯護人', 0.42, TOP, 0.2, 0.4); });
  b.at(0, 0, -1.35, 0, () => k.desk(b, 1.1, 0.6)); k.mic(b, 0.36, -1.45, TOP);
  for (const p of Object.values(HALL)) b.at(p.at[0], 0, p.at[2], p.turn, () => k.chair(b, false));
  wallScreen(b, -4.95, 1.75, 1.2, PI / 2);
  // 報到桌
  b.at(3.6, 0, 4.75, PI, () => { k.desk(b, 1.6, 0.55); k.plate(b, '報到處', 0, TOP, 0.18); for (let i = 0; i < 3; i++) b.box('paper', 0.22, 0.05, 0.3, -0.5 + i * 0.3, TOP + 0.025, -0.05); });
}

// ── 會議室。玩家坐在 (0, 0, −2.35) 往 +Z 看，國民法官坐兩側，兩位法官坐對面 ──
const side = (x: number, z: number): Place => ({ at: [x, 0, z], turn: x > 0 ? -PI / 2 : PI / 2, face: 1.3 });
export const MEETING: Record<string, Place> = {
  meet1: side(-1.1, -1.05), meet3: side(-1.1, -0.2), meet5: side(-1.1, 0.65), meet7: side(-1.1, 1.5), meet2: side(1.1, -1.05), meet4: side(1.1, -0.2), meet6: side(1.1, 0.65), meet8: side(1.1, 1.5),
  meetJudgeA: { at: [-0.36, 0, 2.62], turn: PI, face: 1.3 }, meetJudgeB: { at: [0.36, 0, 2.62], turn: PI, face: 1.3 },
};
export function briefing(b: Builder, k: Parts) {
  shell(b, { left: -3, right: 3, back: -3.2, front: 3.7, h: 2.8 }, 'oak', [[-1.2, -0.6, 0.3, 1.4], [1.2, -0.6, 0.3, 1.4], [-1.2, 1.8, 0.3, 1.4], [1.2, 1.8, 0.3, 1.4]]);
  b.at(2.99, 0, 2.6, -PI / 2, () => k.door(b, 0.9, 2.1, 1)); wallScreen(b, 0, 1.92, 3.66, PI);
  // 長桌
  b.box('oak', 1.48, 0.05, 3.9, 0, TOP - 0.025, 0.12); for (const z of [-1.4, 0.12, 1.64]) b.box('walnut', 0.7, TOP - 0.05, 0.08, 0, (TOP - 0.05) / 2, z); b.box('walnut', 0.06, 0.5, 3.1, 0, 0.42, 0.12); k.shadow(b, 1.48, 3.9, 0, 0.12);
  for (const p of [...Object.values(MEETING), { at: [0, 0, -2.45], turn: 0 }]) b.at(p.at[0], 0, p.at[2], p.turn, () => k.chair(b, false));
  // 每個人面前的說明資料和水杯
  for (const p of Object.values(MEETING)) b.at(p.at[0], TOP, p.at[2], p.turn, () => { b.box('paper', 0.21, 0.008, 0.297, -0.14, 0.004, 0.62); b.cylinder('plastic', 0.032, 0.09, 0.16, 0.045, 0.6); });
  // 側牆的窗
  b.at(-2.98, 1.5, 0.2, PI / 2, () => { b.box('sky', 3.2, 1.2, 0.01, 0, 0, 0); for (const x of [-1.62, 0, 1.62]) b.box('oak', 0.06, 1.32, 0.06, x, 0, 0.02); for (const y of [-0.63, 0.63]) b.box('oak', 3.3, 0.06, 0.06, 0, y, 0.02); for (let i = 0; i < 15; i++) b.box('plastic', 3.18, 0.012, 0.05, 0, -0.55 + i * 0.08, 0.05, { x: 0.5 }); });
}
/** 玩家看不到自己時，大家看的位置（ENGINE G8 第 12 點） */
export const EYES = { selection: [0, 1.32, -4.15], briefing: [0, 1.32, -2.4] } as const;
/** 牆上螢幕的畫面貼在哪裡：位置、轉向。courtCitizen 兩側各一片 */
export const SCREENS = { courtCitizen: [[-6.9, 2.1, -3.7, PI / 2], [6.9, 2.1, -3.7, -PI / 2]], selection: [[-4.91, 1.75, 1.2, PI / 2]], briefing: [[0, 1.92, 3.62, PI]] } as const;
export const CAMS = {
  nine: { from: [0, 2.35, 3.4], to: [0, 1.15, -8.2], fov: [28, 66], lift: true }, nineLeft: { from: [-1.7, 2.1, -2.6], to: [-3.35, 1.62, -8.1], fov: [30, 52], lift: true }, nineRight: { from: [1.7, 2.1, -2.6], to: [3.35, 1.62, -8.1], fov: [30, 52], lift: true },
  nineBench: { from: [0, 2.0, -9.4], to: [0, 0.95, -2.5], fov: [54, 64] },
  hall: { from: [0, 2.25, -4.9], to: [0, 0.62, 1.6], fov: [50, 62] }, asked: { from: [0.28, 1.45, -3.0], to: 'asked', fov: [36, 46], lift: true }, askedTop: { from: [0, 1.72, -2.1], to: [0, 0.76, -1.4], fov: [34, 46], lift: true }, hallTwo: { from: [0.75, 1.5, -1.0], to: 'hall2', fov: [36, 46], lift: true }, hallTen: { from: [-1.3, 1.75, -0.6], to: 'hall10', fov: [36, 46], lift: true },
  hallProsecutor: { from: [1.7, 1.45, -2.3], to: 'hallProsecutor', fov: [36, 46], lift: true }, hallDefender: { from: [-1.7, 1.45, -2.3], to: 'hallDefender', fov: [36, 46], lift: true }, hallClerk: { from: [2.9, 1.45, -1.9], to: 'hallClerk', fov: [36, 46], lift: true }, hallJudgeB: { from: [0.8, 1.45, -1.9], to: 'hallJudgeB', fov: [36, 46], lift: true },
  meeting: { from: [0, 1.62, -2.75], to: [0, 0.9, 1.1], fov: [54, 64] }, meet2: { from: [-0.75, 1.4, -1.6], to: 'meet2', fov: [38, 48], lift: true }, meet3: { from: [0.8, 1.4, -0.9], to: 'meet3', fov: [38, 48], lift: true }, meet5: { from: [0.8, 1.4, 0], to: 'meet5', fov: [38, 48], lift: true }, meetJudgeA: { from: [0.1, 1.45, 0.4], to: 'meetJudgeA', fov: [38, 48], lift: true }, meetJudgeB: { from: [-0.1, 1.45, 0.4], to: 'meetJudgeB', fov: [38, 48], lift: true }, wall: { from: [0, 1.95, 0.9], to: [0, 1.98, 3.62], fov: [34, 58], lift: true },
  // P8b：國民法官法庭的近景。名字和位子一樣的，看向那個位子的臉
  chief: { from: [0, 1.95, -4.9], to: 'chief', fov: [36, 46], lift: true }, judgeA: { from: [-1.9, 1.9, -4.9], to: 'judgeA', fov: [36, 46], lift: true }, judgeB: { from: [1.9, 1.9, -4.9], to: 'judgeB', fov: [36, 46], lift: true },
  citizen1: { from: [-1.7, 1.9, -5.0], to: 'citizen1', fov: [36, 46], lift: true }, citizen3: { from: [-2.4, 1.9, -4.8], to: 'citizen3', fov: [36, 46], lift: true }, citizen5: { from: [-3.2, 1.9, -4.5], to: 'citizen5', fov: [36, 46], lift: true },
  citizen2: { from: [1.7, 1.9, -5.0], to: 'citizen2', fov: [36, 46], lift: true }, citizen4: { from: [2.4, 1.9, -4.8], to: 'citizen4', fov: [36, 46], lift: true }, citizen6: { from: [3.2, 1.9, -4.5], to: 'citizen6', fov: [36, 46], lift: true },
  cProsecutor: { from: [1.5, 1.5, -4.5], to: 'cProsecutor', fov: [36, 46], lift: true }, cDefender: { from: [-1.5, 1.5, -4.5], to: 'cDefender', fov: [36, 46], lift: true }, cDefendant: { from: [-1.5, 1.5, -3.2], to: 'cDefendant', fov: [36, 46], lift: true },
  cDefense: { from: [-1.4, 1.5, -4.6], to: [-4.45, 1.2, -3.5], fov: [42, 60], lift: true }, cVictim: { from: [1.9, 1.45, -1.9], to: 'cParticipant', fov: [36, 46], lift: true },
  cScreen: { from: [-4.22, 2.16, -3.7], to: [-6.9, 2.18, -3.7], fov: [34, 58], lift: true }, cCrowd: { from: [-2.35, 1.66, 0.55], to: [-3.5, 1.14, 2.7], fov: [36, 46], lift: true }, cBenchTop: { from: [-0.06, 1.84, -8.58], to: [-0.06, 1.15, -8.04], fov: [38, 54], lift: true },
  meet1: { from: [0.8, 1.4, -1.6], to: 'meet1', fov: [38, 48], lift: true }, meet4: { from: [-0.8, 1.4, -0.9], to: 'meet4', fov: [38, 48], lift: true },   // P9
  meet6: { from: [-0.8, 1.4, 0], to: 'meet6', fov: [38, 48], lift: true }, tableTop: { from: [0, 1.6, -2.0], to: [0, 0.75, -1.25], fov: [36, 48], lift: true },
} as const;
