// 鏡位在直式也看得到哪些位子（SCENES S7「直式看得到誰」）。內容檢查與走位都用這一份。
import type { CamId, SeatId } from './types.ts';

export const SEES: Record<CamId, readonly SeatId[]> = {
  bench: ['witness', 'specialInterpreter'], judges: ['presiding', 'clerk'], gallery: [], defense: ['defender', 'defendant'],
  witness: ['witness'], testimony: ['witness', 'specialInterpreter'], prosecutor: ['prosecutor'], defender: ['defender'], defendant: ['defendant'],
  victim: ['participant'], clerk: ['clerk'], interpreter: ['interpreter'], judgeLeft: ['judgeLeft'], judgeRight: ['judgeRight'],
  presiding: ['presiding'], bailiff: ['bailiff'], audience: [],
};
