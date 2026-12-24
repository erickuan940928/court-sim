// 勾選幾張卡之後，依規則決定是哪個選項。純函式：由上往下，第一條成立的就是結果。
import type { CardRule, Cond } from '../engine/types.ts';

export const pickCards = (rules: CardRule[], on: ReadonlySet<string>, test: (c: Cond) => boolean): string =>
  rules.find((r) => (!r.if || test(r.if)) && (!r.has || r.has.some((id) => on.has(id))) && (!r.lacks || r.lacks.some((id) => !on.has(id)))
    && (!r.fewer || r.fewer[1].filter((id) => on.has(id)).length < r.fewer[0]))!.to;
