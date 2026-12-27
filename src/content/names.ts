// 姓名與職稱（CASE C2）。姓名來自 CAST，只在一個地方維護。每一場有哪些人在 people.ts（P8b）。
import type { RoleId } from '../engine/types.ts';
import { JUDGES } from '../engine/state.ts';
import { CAST } from './cast.ts';

export interface Person {
  /** 名牌上的字 */
  plate: string;
  /** 名牌旁邊的職稱 */
  title: string;
  /** 筆錄裡的稱呼，例：檢察官、證人蔡萬壽 */
  record: string;
  /** 法官用木質名牌 */
  judge: boolean;
}

const TITLE: Partial<Record<RoleId, string>> = {
  prosecutor: '檢察官', prosecutor_inv: '檢察官', interpreter: '通譯', interp_vi: '特約通譯',
  witness_ruan: '證人', witness_cai: '證人', witness_gao: '證人', police_jiang: '證人，偵查佐', expert_fang: '鑑定人，法醫師', expert_qiu: '鑑定人，精神科醫師',
};
/** 只有一位，筆錄直接寫職稱 */
const BY_TITLE: RoleId[] = ['prosecutor', 'prosecutor_inv', 'defender', 'defender_plain', 'defendant', 'clerk', 'clerk_plain', 'bailiff', 'daughter', 'interpreter'];

/** me：這個人是不是玩家自己；titles：這一章另外指定的職稱 */
export function person(id: RoleId, me = false, titles: Partial<Record<RoleId, string>> = {}): Person {
  if (id === 'judge_warrant') return { plate: '法官', title: me ? '你' : '', record: '法官', judge: true }; // 沒有模型，不在 CAST 裡
  const c = CAST.find((x) => x.id === id);
  if (!c) throw new Error(`沒有這個人：${id}`);
  const title = titles[id] ?? TITLE[id] ?? c.title;
  const judge = JUDGES.includes(id);
  if (me) return { plate: title, title: '你', record: title, judge };
  if (id === 'presiding' || id === 'presiding_plain') return { plate: title, title: '', record: title, judge };
  if (id === 'interpreter') return { plate: title, title: '庭內通譯', record: title, judge };
  if (/^(citizen|reserve)_/.test(id)) return { plate: c.name, title: '', record: c.name, judge };
  if (id.startsWith('candidate_')) return { plate: c.name, title, record: c.name, judge }; // 只叫號碼
  return { plate: c.name, title, record: BY_TITLE.includes(id) ? title : `${title.split('，')[0]}${c.name}`, judge };
}
