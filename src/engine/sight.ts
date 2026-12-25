// 鏡位、位子和場景的關係（SCENES S3、S7）。內容檢查與走位都用這一份。
import type { CamId, SceneId, SeatId, SpotId } from './types.ts';

/** 直式也看得到哪些位子（SCENES S7「直式看得到誰」） */
export const SEES: Record<CamId, readonly SeatId[]> = {
  bench: ['witness', 'specialInterpreter'], judges: ['presiding', 'clerk'], gallery: [], defense: ['defender', 'defendant'],
  witness: ['witness'], testimony: ['witness', 'specialInterpreter'], prosecutor: ['prosecutor'], defender: ['defender'], defendant: ['defendant'],
  victim: ['participant'], clerk: ['clerk'], interpreter: ['interpreter'], judgeLeft: ['judgeLeft'], judgeRight: ['judgeRight'],
  presiding: ['presiding'], bailiff: ['bailiff'], audience: [],
  exhibit: [], screen: [], crowd: [], benchTop: [], deskTop: [],
  room: [], desk: ['deskLeft', 'deskRight'], deskLeft: ['deskLeft'], deskRight: ['deskRight'],
};

/** 看物件用的鏡位，不拍說話的人（P7b）；後面是一定要有東西的位置，任一個就可以 */
export const LOOKS: Partial<Record<CamId, readonly SpotId[]>> = { exhibit: ['exhibit'], benchTop: ['bench', 'slip'], deskTop: ['desk'], screen: [], crowd: [] };

const OFFICE: readonly CamId[] = ['desk', 'deskLeft', 'deskRight', 'deskTop'];
/** 每個場景有哪些鏡位和位子。還沒做的場景不列 */
export const PLACES: Partial<Record<SceneId, { cams: readonly CamId[]; seats: readonly SeatId[] }>> = {
  court: {
    cams: (Object.keys(SEES) as CamId[]).filter((c) => c !== 'room' && !OFFICE.includes(c)),
    seats: ['presiding', 'judgeLeft', 'judgeRight', 'clerk', 'interpreter', 'prosecutor', 'participant', 'companion', 'defender', 'defendant', 'witness', 'specialInterpreter', 'waiting', 'bailiff'],
  },
  detentionCourt: { cams: ['room', 'screen', 'bench', 'defense', 'prosecutor', 'defender', 'defendant', 'clerk', 'bailiff'], seats: ['clerk', 'prosecutor', 'defender', 'defendant', 'bailiff'] },
  office: { cams: OFFICE, seats: ['deskLeft', 'deskRight'] },
};
