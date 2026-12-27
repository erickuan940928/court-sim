// 遊戲狀態（ENGINE G3）：讀寫路徑、條件、效果。純函式，不碰畫面。
import { run, type Crime, type Pen, type Victim } from '../rules/verdict.ts';
import type { AnimId, CamId, Cond, Effect, ErrCode, HeldId, ItemId, PictureId, RoleId, SceneId, SeatId, SpotId, Verdict } from './types.ts';

export type Posture = 'sit' | 'stand';
export type Mood = 'nervous' | 'sad';
/** 畫面該長什麼樣子。3D 只照著擺，讀檔時直接回到這個樣子 */
export interface View {
  scene: SceneId; cam: CamId; step: string; date: string; light: 'day' | 'night';
  /** 在場的人坐在哪裡。旁聽人沒有座位代號，只出現在 posture */
  seats: Partial<Record<RoleId, SeatId>>;
  posture: Partial<Record<RoleId, Posture>>;
  mood: Partial<Record<RoleId, Mood>>;
  /** 手上、身上的東西；桌上的東西；法庭螢幕的畫面（ENGINE G8 第 23 點） */
  held: Partial<Record<RoleId, HeldId>>;
  items: Partial<Record<SpotId, ItemId>>;
  screen?: PictureId;
  /** 書記官螢幕上的筆錄，最多六行（P14a） */
  record?: string[];
}
export interface State {
  role: string | null; route: 'ordinary' | 'citizen' | null; truth: 'A' | 'B' | 'C'; detention: string | null;
  ev: Record<string, { admitted: boolean | null; investigated: boolean }>;
  notice: { lesser: boolean };
  errors: { code: ErrCode; node: string; note: string }[];
  /** 選項打亂用的數字（ENGINE G8 第 14 點），0 是照劇本的順序 */
  seed: number;
  /** step、date 是選的當下畫面上的步驟和日期；note 是勾選卡片、時間表時標了什麼 */
  choices: { node: string; choice: string; verdict: Verdict; step: string; date: string; note?: string }[];
  score: { guilt: number };
  /** 評議的結果，第五章才有 */
  verdict?: Record<Victim, Crime>; sentence?: Partial<Record<Victim | 'total', Pen>>;
  f: Record<string, unknown>;
  view: View;
  /** 引擎自己用的：劇本指定的姿勢；自動起立後，連續幾格沒輪到他說話 */
  stance: { fixed: Partial<Record<RoleId, Posture>>; quiet: Partial<Record<RoleId, number>> };
}

type Bag = Record<string, unknown>;
const isBag = (v: unknown): v is Bag => typeof v === 'object' && v !== null;

export function read(state: object, path: string): unknown {
  return path.split('.').reduce<unknown>((v, k) => (isBag(v) && Object.hasOwn(v, k) ? v[k] : undefined), state);
}
function write(state: object, path: string, value: unknown) {
  const keys = path.split('.');
  const last = keys.pop()!;
  let at = state as Bag;
  for (const k of keys) {
    if (['__proto__', 'constructor', 'prototype'].includes(k)) throw new Error(`路徑不合法：${path}`);
    if (!Object.hasOwn(at, k) || !isBag(at[k])) at[k] = {};
    at = at[k] as Bag;
  }
  at[last] = value;
}

/** 寫了好幾個鍵，就是全部都要成立 */
export function test(cond: Cond, state: object): boolean {
  if (cond.all && !cond.all.every((c) => test(c, state))) return false;
  if (cond.any && !cond.any.some((c) => test(c, state))) return false;
  if (cond.not && test(cond.not, state)) return false;
  if (cond.flag !== undefined && !read(state, cond.flag)) return false;
  if (cond.eq && read(state, cond.eq[0]) !== cond.eq[1]) return false;
  if (cond.gte && !(Number(read(state, cond.gte[0]) ?? 0) >= cond.gte[1])) return false;
  return true;
}

/** 把 {路徑} 換成狀態裡的值，沒有值就是空字串（ENGINE G8 第 20 點） */
export const fill = (text: string, state: object): string => text.replace(/\{([^{}]+)\}/g, (_, path: string) => String(read(state, path) ?? ''));

/** 直接改 state；log 交給呼叫的人寫進紀錄 */
export function apply(effects: Effect[] | undefined, state: State, log: (text: string) => void) {
  for (const e of effects ?? []) {
    if (e.set) write(state, e.set[0], structuredClone(e.set[1]));
    if (e.add) write(state, e.add[0], Number(read(state, e.add[0]) ?? 0) + e.add[1]);
    if (e.log) log(e.log);
    if (e.run) apply(run[e.run](state), state, log);
  }
}

export const JUDGES: readonly RoleId[] = ['presiding', 'judge_a', 'judge_b', 'judge_a_plain', 'judge_b_plain', 'judge_warrant', 'judge_duty', 'presiding_plain'];
/** 這些位子沒有椅子，只能站著 */
export const STANDING_SEATS: readonly SeatId[] = ['witness', 'specialInterpreter', 'bailiff', 'cBailiff', 'deskLeft', 'deskRight', 'plantLeft', 'plantRight', 'inqBailiff', 'stPolice', 'prGuard', 'chInmate', 'chDoctor', 'chGuard', 'chClerk', 'jvDoor', 'jvGuard', 'shCai', 'wkLuo', 'wkHe', 'wkRuan', 'hoPolice', 'ssDoor', 'hdBailiff', 'inGuard', 'ceGuard', 'crVisitor', 'fsBoss'];
/** 法檯上的國民法官和備位，說話、舉手都坐著，和法官一樣（ENGINE G8 第 5 點） */
const isJuror = (seat: SeatId | undefined) => /^(citizen|reserve)\d$/.test(seat ?? '');
/** 說話時不用起立的人 */
export const staysSeated = (role: RoleId, seat: SeatId | undefined): boolean => JUDGES.includes(role) || isJuror(seat);
export const homePosture = (seat: SeatId | undefined): Posture => (seat && STANDING_SEATS.includes(seat) ? 'stand' : 'sit');
export const isPosture = (a: AnimId): a is Posture => a === 'sit' || a === 'stand';
export const isMood = (a: AnimId): a is Mood | 'calm' => a === 'nervous' || a === 'sad' || a === 'calm';

/** 新的一局。truth 由外面抽，法官線全程不能顯示 */
export function freshState(truth: State['truth']): State {
  const ev: State['ev'] = {};
  for (let i = 1; i <= 13; i++) ev[`E${i}`] = { admitted: null, investigated: false };
  return {
    role: null, route: null, truth, seed: 0, detention: null, ev, notice: { lesser: false }, errors: [], choices: [], score: { guilt: 0 }, f: {},
    view: { scene: 'court', cam: 'gallery', step: '', date: '', light: 'day', seats: {}, posture: {}, mood: {}, held: {}, items: {} },
    stance: { fixed: {}, quiet: {} },
  };
}
