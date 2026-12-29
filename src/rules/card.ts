// 第二個案件「一張提款卡」的規則（P17a，CASE C47）。純函式，和 verdict.ts 一樣由 run 呼叫。
import type { Effect } from '../engine/types';

/** 四項情節：帳戶餘額領光了沒有、問過會不會變成人頭帳戶、以前向銀行貸過款、隔幾天才報案。true＝對被告不利 */
export interface Clues { out: boolean; ask: boolean; loan: boolean; late: boolean }
/** 不利的項目一到三項，不會全部有利或全部不利。第一組是亂數 0 用的 */
const HANDS: readonly Clues[] = [3, 5, 6, 9, 10, 12, 1, 2, 4, 8, 7, 11, 13, 14].map((n) => ({ out: !!(n & 1), ask: !!(n & 2), loan: !!(n & 4), late: !!(n & 8) }));
/** 抽這一局的情節和真相。兩件事分開抽，看情節猜不出真相。真相 A＝早就懷疑，還是寄了；C＝真的被騙 */
export const dealM = ({ seed = 0 }: { seed?: number }): Effect[] => [
  { set: ['f.m', { ...HANDS[Math.floor(seed / 7) % HANDS.length]! }] },
  { set: ['truth', Math.floor(seed / 101) % 2 ? 'C' : 'A'] },
];
