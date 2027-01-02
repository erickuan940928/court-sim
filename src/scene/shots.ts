// 鏡位表（docs/SCENES.md S7）。只算數字，不碰 three，方便測試。
import type { CamId } from '../engine/types.ts';
import { CAMS } from './rooms-citizen.ts';
import { CHAMBER_CAMS, INQUIRY_CAMS, JAIL_CAMS, PLANT_CAMS, PRISON_CAMS, STATION_CAMS } from './rooms-inv.ts';
import { CAR_CAMS, CELL_CAMS, CLERK_CAMS, JUROR_CAMS, HOLDING_CAMS, HOTEL_CAMS, INTAKE_CAMS, JAIL_MEET_CAMS, PRISON_MEET_CAMS, SHOP_CAMS, SUSPECT_CAMS, VISIT_CAMS, WORKS_CAMS } from './rooms-life.ts';
import { facePoint, type SeatId, type Vec3 } from './layout.ts';

export type ShotId = CamId;

interface Shot {
  from: Readonly<Vec3>;
  /** 看向固定點，或某個座位上的臉 */
  to: Readonly<Vec3> | SeatId;
  /** 垂直視角：橫式、直式 */
  fov: readonly [landscape: number, portrait: number];
  /** 看向點往下移，讓臉落在畫面上方 */
  lift?: true;
}

export const SHOTS: Record<ShotId, Shot> = {
  ...PLANT_CAMS, ...INQUIRY_CAMS, ...STATION_CAMS, ...PRISON_CAMS, ...CHAMBER_CAMS, ...JAIL_CAMS, // 檢察官線的印刷廠（P10a）、偵查庭（P10b）
  ...SHOP_CAMS, ...WORKS_CAMS, ...CAR_CAMS, ...HOTEL_CAMS, ...SUSPECT_CAMS, ...HOLDING_CAMS, ...INTAKE_CAMS, ...CELL_CAMS, ...JAIL_MEET_CAMS, ...VISIT_CAMS, ...PRISON_MEET_CAMS, ...CLERK_CAMS, ...JUROR_CAMS, // 被告線（P13a、P13b）
  ...CAMS, // 國民法官路線的三個場景（P8a）
  bench: { from: [0, 1.95, -9.2], to: [0, 0.95, -2.5], fov: [50, 62] },
  judges: { from: [0, 1.7, -3.2], to: [0, 1.35, -7.9], fov: [42, 74] },
  gallery: { from: [0, 2.6, 6.3], to: [0, 0.95, -6], fov: [50, 62] },
  defense: { from: [-0.6, 1.5, -4.6], to: [-3.65, 1.2, -3.5], fov: [42, 60], lift: true },
  witness: { from: [0.9, 1.5, -4.9], to: 'witness', fov: [36, 46], lift: true },
  prosecutor: { from: [0.7, 1.5, -4.5], to: 'prosecutor', fov: [36, 46], lift: true },
  defender: { from: [-0.7, 1.5, -4.5], to: 'defender', fov: [36, 46], lift: true },
  defendant: { from: [-0.7, 1.5, -3.2], to: 'defendant', fov: [36, 46], lift: true },
  victim: { from: [1.1, 1.45, -1.9], to: 'participant', fov: [36, 46], lift: true },
  testimony: { from: [0.35, 1.6, -5.75], to: [0.35, 1.6, -2.6], fov: [36, 46], lift: true },
  clerk: { from: [-0.1, 1.5, -3.85], to: 'clerk', fov: [36, 46], lift: true },
  interpreter: { from: [0.1, 1.5, -3.85], to: 'interpreter', fov: [36, 46], lift: true },
  judgeLeft: { from: [-2.2, 1.9, -4.9], to: 'judgeLeft', fov: [36, 46], lift: true },
  judgeRight: { from: [2.2, 1.9, -4.9], to: 'judgeRight', fov: [36, 46], lift: true },
  presiding: { from: [0, 1.85, -4.8], to: 'presiding', fov: [36, 46], lift: true },
  bailiff: { from: [-2.2, 1.6, -1.5], to: 'bailiff', fov: [36, 46], lift: true },
  audience: { from: [0.4, 1.9, -1.1], to: [-2.3, 1, 2.7], fov: [50, 62] },
  room: { from: [1.6, 2.3, 0.45], to: [-0.35, 0.95, -5.2], fov: [50, 62] },
  exhibit: { from: [0, 2.02, -3.3], to: [0, 0.8, -4.47], fov: [27, 42], lift: true },
  screen: { from: [-2.72, 2.16, -4.1], to: [-5.4, 2.18, -4.1], fov: [34, 58], lift: true },
  crowd: { from: [-2.35, 1.66, 0.25], to: [-3.5, 1.14, 2.4], fov: [36, 46], lift: true },
  benchTop: { from: [-0.06, 1.84, -7.98], to: [-0.06, 1.15, -7.44], fov: [38, 54], lift: true },
  deskTop: { from: [-0.24, 1.4, -1.16], to: [-0.24, 0.75, -0.67], fov: [36, 48], lift: true },
  desk: { from: [0, 1.5, -1.62], to: [0, 1.08, 0.8], fov: [46, 56] },
  deskLeft: { from: [0.05, 1.5, -1.62], to: 'deskLeft', fov: [36, 46], lift: true },
  deskRight: { from: [-0.05, 1.5, -1.62], to: 'deskRight', fov: [36, 46], lift: true },
};
/** 會議室說話的人。文字特大時對話框較高，人坐著托腮也不能被蓋到臉 */
const MEET_RISE = Object.fromEntries((['meet1', 'meet2', 'meet3', 'meet4', 'meet5', 'meet6', 'meetJudgeA', 'meetJudgeB'] as const).map((id) => [id, 0.045]));
/** 橫式時整個畫面往上移多少（畫面高度的比例，負的是往下），桌上的東西才不會被對話框或上方列蓋住。鏡位的座標不變 */
export const RISE: Partial<Record<ShotId, number>> = { asked: 0.185, askedTop: -0.045, cDefendant: 0.06, deskLeft: 0.1, deskRight: 0.1, plantLeft: 0.05, plantRight: 0.05, inqDefendant: 0.05, inqDefender: 0.05, inqClerk: 0.05, inqProsecutor: 0.05, stDefendant: 0.05, stPolice: 0.05, prInmate: 0.05, prGuard: 0.05, chInmate: 0.05, chDoctor: 0.05, chGuard: 0.05, chClerk: 0.05, shCai: 0.05, wkLuo: 0.05, wkHe: 0.05, wkRuan: 0.05, hoPolice: 0.05, ssPolice: 0.05, ssLawyer: 0.05, ssDoor: 0.05, isLawyer: 0.05, hdBailiff: 0.05, inGuard: 0.05, ceMate: 0.05, ceGuard: 0.05, jsSeat: 0.05, vwWife: 0.05, pmSeat: 0.05, crVisitor: 0.05, fsBoss: 0.05, jvDefendant: 0.05, jvDoor: 0.05, jvWindow: 0.05, ...MEET_RISE };
/** 候選人站起來時鏡頭跟著臉抬高，號碼牌會掉到畫面下面，所以再多移一些。臉和號碼牌放不下時，保住號碼牌 */
const STANDING = { low: 1.4, high: 1.6, more: 0.24 };
export function riseOf(id: ShotId, face?: Vec3): number {
  const up = id === 'asked' && face ? Math.max(0, Math.min(1, (face[1] - STANDING.low) / (STANDING.high - STANDING.low))) : 0;
  const more = up === 1 && roomy(id, false) ? 0.03 : STANDING.more; // 鏡位已經拉遠，人站直了還往上移，臉會跑到上方列後面（P12f）
  return (RISE[id] ?? 0) + more * up;
}
export const SHOT_IDS = Object.keys(SHOTS) as ShotId[];

export interface Pose { from: Vec3; to: Vec3; fov: number }

/** 開「特大」字時對話框比較高。看法庭螢幕、候選人號碼牌的鏡位拉遠一些、往上一些，才不會被擋住（P12d、P12e）。[視角的倍數, 往上移的比例] */
const ROOMY: Partial<Record<ShotId, { land: readonly [number, number]; port?: readonly [number, number] }>> = { screen: { land: [1.52, 0.37] }, cScreen: { land: [1.52, 0.37] }, asked: { land: [1.42, 0.22], port: [1.1, 0.6] },
  // 被告線看物件的鏡位，選項出現以後也看得到（P13b）
  fsBoss: { land: [1.42, 0.42] }, mtChief: { land: [1.3, 0.36] }, shTop: { land: [1.5, 0.5] }, carSeat: { land: [1.5, 0.5] }, hoTop: { land: [1.5, 0.62], port: [1.15, 0.86] }, wkTop: { land: [1.5, 0.5] }, hdBench: { land: [1.5, 0.5] }, inTop: { land: [1.5, 0.5] }, ceTop: { land: [1.5, 0.5], port: [1.15, 0.62] }, vwTop: { land: [1.5, 0.5] }, jvTop: { land: [1.5, 0.5] }, crTop: { land: [1.5, 0.5], port: [1.15, 0.62] }, crVisitor: { land: [1.42, 0.42] }, recTop: { land: [1.75, 0.34] }, fsTop: { land: [1.5, 0.5], port: [1.15, 0.62] }, myTop: { land: [1.5, 0.5], port: [1.15, 0.62] }, rvTop: { land: [1.5, 0.4], port: [1.15, 0.62] }, c5Top: { land: [1.5, 0.4], port: [1.15, 0.62] }, ssLawyer: { land: [1.3, 0.36] }, jsSeat: { land: [1.38, 0.44] }, stDefendant: { land: [1.62, 0.56] }, chGuard: { land: [1.45, 0.5] }, stTop: { land: [1.45, 0.62], port: [1.15, 0.62] },
  // 直放開特大字，選項把桌上的東西蓋掉一半（P18）
  deskTop: { land: [1.25, 0.42], port: [1.15, 0.62] }, benchTop: { land: [1.3, 0.34], port: [1.15, 0.62] }, cBenchTop: { land: [1, 0.22], port: [1.15, 0.62] }, tableTop: { land: [1, 0.22], port: [1.15, 0.62] }, plantTop: { land: [1, 0.22], port: [1.15, 0.62] } };
const roomy = (id: ShotId, portrait: boolean) => {
  if (!ROOMY[id] || typeof window === 'undefined' || document.documentElement.dataset['size'] !== 'xl') return undefined;
  return portrait ? ROOMY[id].port : window.innerHeight < 480 ? ROOMY[id].land : undefined; // 橫放只有手機需要
};

/** face：人物實際的臉部位置；沒有人物時用座位表的預設臉高 */
export function shotPose(id: ShotId, portrait: boolean, face?: Vec3): Pose {
  const shot = SHOTS[id], wide = roomy(id, portrait);
  const fov = shot.fov[portrait ? 1 : 0] * (wide?.[0] ?? 1);
  const to: Vec3 = typeof shot.to === 'string' ? [...(face ?? facePoint(shot.to))] : [...shot.to];
  if (shot.lift) {
    const distance = Math.hypot(to[0] - shot.from[0], to[1] - shot.from[1], to[2] - shot.from[2]);
    to[1] -= distance * Math.tan((fov * Math.PI) / 360) * (wide?.[1] ?? (portrait ? 0.42 : 0.22));
  }
  return { from: [...shot.from], to, fov };
}

export function blendPose(a: Pose, b: Pose, t: number): Pose {
  const k = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
  const mix = (x: number, y: number) => x + (y - x) * k;
  const mix3 = (p: Vec3, q: Vec3): Vec3 => [mix(p[0], q[0]), mix(p[1], q[1]), mix(p[2], q[2])];
  return { from: mix3(a.from, b.from), to: mix3(a.to, b.to), fov: mix(a.fov, b.fov) };
}
