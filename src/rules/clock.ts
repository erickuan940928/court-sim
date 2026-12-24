// 二十四小時計算。純函式。
import type { ClockRow } from '../engine/types.ts';

const at = (t: string) => Date.parse(t.replace(' ', 'T') + ':00+08:00') / 60000;
export const minutes = (r: ClockRow) => at(r.to) - at(r.from);
export const hm = (m: number) => `${Math.floor(m / 60)} 小時 ${m % 60} 分`;
/** off＝玩家認為不計入的是第幾列；limit＝時限（小時，取自 law-constants） */
export function countClock(rows: ClockRow[], off: ReadonlySet<number>, limit: number) {
  const sum = (pick: (i: number) => boolean) => rows.reduce((a, r, i) => a + (pick(i) ? minutes(r) : 0), 0);
  const total = sum(() => true), cut = sum((i) => off.has(i)), counted = total - cut, late = counted > limit * 60;
  const extra = rows.some((r, i) => off.has(i) && !r.off), missed = rows.some((r, i) => !off.has(i) && r.off);
  const result: 'right' | 'late' | 'over' | 'under' = !extra && !missed ? 'right' : late ? 'late' : extra ? 'over' : 'under';
  return { total, cut, counted, late, result };
}
