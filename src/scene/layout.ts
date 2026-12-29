// 刑事法庭的座標（docs/SCENES.md S1）。單位公尺，Y 向上；法檯在 −Z，檢察官在 +X，辯護人與被告在 −X。
import type { DoorId, SeatId } from '../engine/types.ts';
import { CELL, CLERK_ROOM, JUROR, HOLDING, HOTEL, INTAKE, JAIL_MEET, PRISON_MEET, SHOP, SUSPECT, VISIT, WORKS } from './rooms-life.ts';
import { CHAMBER, INQUIRY, JAIL, PLANT, PRISON, STATION } from './rooms-inv.ts';
import { BENCH, HALL, MEETING, OUTER, PATHS } from './rooms-citizen.ts';

export type Vec3 = [number, number, number];

export interface Seat {
  at: Vec3;
  /** 面向：繞 Y 軸的角度，0 是面向 +Z */
  turn: number;
  /** 沒有人物時的臉高（離腳下地面）：坐 1.3、站 1.6 */
  face: number;
}
export interface Desk {
  at: [x: number, z: number];
  length: number;
  depth: number;
  /** 使用者的面向，與 Seat.turn 相同 */
  turn: number;
}

export const ROOM = { left: -5.5, right: 5.5, back: -10, front: 7, height: 3.6 };
export const PLATFORM = { left: -4, right: 4, back: -9.6, front: -7, height: 0.4 };
export const DESK_TOP = 0.75;
export const SEAT_TOP = 0.47;

const TO_GALLERY = 0;
const TO_BENCH = Math.PI;
const TO_LEFT = -Math.PI / 2; // 面向 −X
const TO_RIGHT = Math.PI / 2; // 面向 +X
const SIT = 1.3;
const STAND = 1.6;

/** 刑事法庭、羈押審查庭、辦公室的位子；國民法官路線的在 rooms-citizen.ts */
export const SEATS = {
  presiding: { at: [0, 0.4, -7.88], turn: TO_GALLERY, face: SIT },
  judgeLeft: { at: [-1.7, 0.4, -7.88], turn: TO_GALLERY, face: SIT },
  judgeRight: { at: [1.7, 0.4, -7.88], turn: TO_GALLERY, face: SIT },
  clerk: { at: [-0.7, 0, -6.2], turn: TO_GALLERY, face: SIT },
  interpreter: { at: [0.7, 0, -6.2], turn: TO_GALLERY, face: SIT },
  prosecutor: { at: [3.65, 0, -4.15], turn: TO_LEFT, face: SIT },
  participant: { at: [3.8, 0, -1.45], turn: TO_LEFT, face: SIT },
  companion: { at: [3.8, 0, -0.95], turn: TO_LEFT, face: SIT },
  defender: { at: [-3.65, 0, -4.15], turn: TO_RIGHT, face: SIT },
  defendant: { at: [-3.65, 0, -2.85], turn: TO_RIGHT, face: SIT },
  witness: { at: [0, 0, -2.6], turn: TO_BENCH, face: STAND }, // 離台子 0.6：說話時手會往前伸 0.5
  specialInterpreter: { at: [0.7, 0, -2.6], turn: TO_BENCH, face: STAND },
  waiting: { at: [2, 0, -0.6], turn: TO_BENCH, face: SIT },
  bailiff: { at: [-4.9, 0, -2.2], turn: TO_RIGHT, face: STAND },
  guest7: { at: [-3.4, 0, 2.4], turn: TO_BENCH, face: SIT }, // 旁聽長椅第一排，被告線給太太坐（P16e）
  // 法官辦公室：站在書桌對面
  deskLeft: { at: [0.38, 0, 0.8], turn: TO_BENCH, face: STAND },
  deskRight: { at: [-0.38, 0, 0.8], turn: TO_BENCH, face: STAND },
} satisfies Record<string, Seat>;
/** 旁聽長椅上有人坐的位置 [x, z] */
export const GALLERY_SEATS: [number, number][] = [[-2.1, 2.4], [-3.4, 2.4], [2.3, 2.4], [-2.7, 3.5], [1.8, 3.5], [3.5, 3.5]];
export type { SeatId };
const ALL: Record<string, Seat> = { ...SEATS, ...BENCH, ...OUTER, ...HALL, ...MEETING, ...PLANT, ...INQUIRY, ...STATION, ...PRISON, ...CHAMBER, ...JAIL, ...SHOP, ...WORKS, ...HOTEL, ...SUSPECT, ...HOLDING, ...INTAKE, ...CELL, ...JAIL_MEET, ...VISIT, ...PRISON_MEET, ...CLERK_ROOM, ...JUROR };
export function seatOf(id: SeatId): Seat {
  const s = ALL[id];
  if (!s) throw new Error(`沒有這個位子：${id}`);
  return s;
}

/** 走位路線（S1）：從門到位子經過的點 [x, z]。離場走相反方向；沒有的路線就直接出現或消失 */
export const ROUTES: Record<DoorId, Partial<Record<SeatId, readonly (readonly [number, number])[]>>> = {
  public: {
    witness: [[0, 6.6], [0, 1.2], [0, -1.2], [0, -2.6]],
    specialInterpreter: [[0, 6.6], [0, -1.2], [0.45, -1.8], [0.7, -2.6]],
  },
  custody: {
    defendant: [[-5.35, -5.5], [-4.6, -5.2], [-4.55, -3.5], [-3.68, -3.5], [-3.65, -2.85]],
    bailiff: [[-5.35, -5.5], [-4.75, -5.1], [-4.9, -2.2]],
    ...PATHS.custody, // 國民法官法庭（P8b）
  },
};

export const DESKS = {
  bench: { at: [0, -7.3], length: 7.6, depth: 0.75, turn: TO_GALLERY },
  clerk: { at: [0, -5.65], length: 2.8, depth: 0.65, turn: TO_GALLERY },
  prosecutor: { at: [3.1, -3.5], length: 2.8, depth: 0.7, turn: TO_LEFT },
  defense: { at: [-3.1, -3.5], length: 2.8, depth: 0.7, turn: TO_RIGHT },
  participant: { at: [3.3, -1.2], length: 1.4, depth: 0.6, turn: TO_LEFT },
} satisfies Record<string, Desk>;

export const PODIUM = { at: [0, -3.4] as [number, number], width: 0.9, depth: 0.4, height: 1.04 };

export function facePoint(id: SeatId): Vec3 {
  const { at, face } = seatOf(id);
  return [at[0], at[1] + face, at[2]];
}
