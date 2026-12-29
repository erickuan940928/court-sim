// 把國民法官法庭的劇本改成三位法官審理的版本（P16c，CASE C44）。和 reuse.ts 方向相反：
// 證人、鑑定人、沈柏舟說的話、選項、評價和旗標都沿用；換節點編號、位子、鏡位、條號。只有國民法官法庭才成立的句子，由各章的 patch 換掉。
import type { CamId, Choice, Cond, Node, RoleId, SeatId, StageCue } from '../engine/types';

const SEATS: Partial<Record<SeatId, SeatId>> = { chief: 'presiding', judgeA: 'judgeLeft', judgeB: 'judgeRight', cProsecutor: 'prosecutor', cParticipant: 'participant', cCompanion: 'companion', cDefender: 'defender', cDefendant: 'defendant', cBailiff: 'bailiff' };
const CAMS: Partial<Record<CamId, CamId>> = { nineBench: 'bench', nine: 'gallery', nineLeft: 'judgeLeft', nineRight: 'judgeRight', chief: 'presiding', judgeA: 'judgeLeft', judgeB: 'judgeRight', cProsecutor: 'prosecutor', cDefender: 'defender', cDefendant: 'defendant', cDefense: 'defense', cVictim: 'victim', cScreen: 'screen', cCrowd: 'crowd', cBenchTop: 'benchTop' };
/** 國民法官法專用的條號，換成一般程序的。空字串＝拿掉（同一格還有別的條號） */
const LAWS: Record<string, string> = {
  '國法§3Ⅰ': '刑訴§284-1Ⅰ', '國法§70Ⅰ': '刑訴§286', '國法§70Ⅱ': '刑訴§161Ⅰ', '國法細則§196': '刑訴§161Ⅰ', '國法細則§188Ⅰ④': '刑訴§154Ⅱ', '國法細則§188Ⅰ②': '刑訴§166-7Ⅱ②', '國法細則§188Ⅱ': '法組§88', '國法§46': '法組§88',
  '國法§62Ⅶ': '刑訴§273Ⅱ', '國法細則§190Ⅰ': '刑訴§273Ⅱ', '國法細則§190Ⅱ': '刑訴§273Ⅱ', '國法細則§191Ⅰ': '', '國法§76Ⅰ': '刑訴§164Ⅰ', '國法§77Ⅰ': '刑訴§288-1Ⅰ', '國法細則§233Ⅰ': '刑訴§288-1Ⅰ', '國法§74Ⅲ': '刑訴§165Ⅰ', '國法§74Ⅰ': '刑訴§165Ⅰ', '國法§75Ⅱ': '刑訴§165-1Ⅱ',
  '國法§73Ⅰ': '刑訴§170', '國法細則§215Ⅰ': '刑訴§166-1Ⅲ⑥', '國法細則§215Ⅲ': '刑訴§166-1Ⅲ⑥', '國法§64Ⅰ②': '刑訴§163Ⅰ', '國法§64Ⅱ': '刑訴§163-2Ⅰ', '國法§64Ⅰ': '刑訴§163-2Ⅰ',
  '國法§79Ⅰ': '刑訴§289Ⅰ', '國法§79Ⅰ①': '刑訴§289Ⅰ①', '國法§79Ⅰ②': '刑訴§289Ⅰ②', '國法§79Ⅰ③': '刑訴§289Ⅰ③', '國法§79Ⅱ': '刑訴§289Ⅱ', '國法§81': '刑訴§311', '國法§84': '刑訴§311', '國法§85Ⅰ': '刑訴§311', '國法§86Ⅰ': '刑訴§311', '國法§86Ⅱ': '刑訴§309', '國法§91': '刑訴§364', '國法§92Ⅰ': '刑訴§369Ⅰ',
  '國法§73Ⅱ': '刑訴§288Ⅲ',   // 被告線（P16e）
  // 檢察官線（P16d）
  '國法細則§188Ⅰ①': '刑訴§161Ⅰ', '國法細則§197Ⅰ': '刑訴§286', '國法§45③': '刑訴§2Ⅰ', '國法§45②': '刑訴§2Ⅰ', '國法細則§206': '刑訴§165Ⅰ', '國法細則§215Ⅱ': '刑訴§166-1Ⅲ③', '國法細則§138Ⅰ': '刑訴§187Ⅱ', '國法細則§138Ⅱ': '刑訴§2Ⅰ', '國法細則§138Ⅲ': '刑訴§2Ⅰ', '國法細則§121': '刑訴§166-7Ⅱ①', '國法細則§188Ⅰ⑤': '刑法§57', '國法§41Ⅱ': '法組§106Ⅰ',
  '國法§56Ⅰ': '刑訴§163-2Ⅰ', '國法§57Ⅰ': '刑訴§2Ⅰ', '國法§58': '刑訴§264Ⅲ', '國法§47Ⅱ⑧': '刑訴§273Ⅰ⑧',
  '國法§47Ⅰ': '刑訴§273Ⅰ', '國法§47Ⅱ⑥': '刑訴§273Ⅰ④', '國法§47Ⅱ②': '刑訴§273Ⅰ②', '國法§47Ⅱ③': '刑訴§273Ⅰ③', '國法§47Ⅲ': '刑訴§273Ⅰ⑥', '國法§54Ⅰ②': '刑訴§273Ⅰ④', '國法§54Ⅰ③': '刑訴§163Ⅰ', '國法§54Ⅰ④': '刑訴§163Ⅰ', '國法§54Ⅲ': '刑訴§163-2Ⅱ②', '國法§62Ⅰ': '刑訴§273Ⅰ④', '國法§62Ⅲ②': '刑訴§163-2Ⅱ②',
};
export const laws = (list?: string[]): string[] | undefined => list && [...new Set(list.map((x) => LAWS[x] ?? x).filter(Boolean))];
/** 只換條號（準備程序用，場景本來就是一般法庭） */
export const lawful = (n: Node): Partial<Node> => ({ ...(n.law && { law: laws(n.law)! }), ...(n.choices && { choices: n.choices.map((c) => ({ ...c, law: laws(c.law)! })) }) });

const JUROR = /^(citizen|reserve|candidate)_/;
const WIFE = (x: StageCue) => 'put' in x && x.put === 'wife' && x.seat === 'guest2';
/** 三位法官的法庭，旁聽席坐滿 */
export const bench = (...more: StageCue[]): StageCue[] => [{ clear: true }, { audience: 6 }, ...([['presiding', 'presiding'], ['judge_a', 'judgeLeft'], ['judge_b', 'judgeRight'], ['clerk', 'clerk'], ['prosecutor', 'prosecutor'], ['daughter', 'participant'], ['defender', 'defender'], ['defendant', 'defendant'], ['bailiff', 'bailiff']] as [RoleId, SeatId][]).map(([put, seat]) => ({ put, seat })), ...more];
/** 太太坐旁聽席第一排（被告線）；那個位子原本的旁聽民眾讓開 */
export const WIFE_HERE: StageCue[] = [{ remove: 'citizen_2' }, { put: 'wife', seat: 'guest7' }];
const stageOf = (list: StageCue[]): StageCue[] => {
  const full = list.some((x) => 'put' in x && JUROR.test(x.put)), rest = list.filter((x) => !(('put' in x && JUROR.test(x.put)) || ('who' in x && JUROR.test(x.who)) || ('remove' in x && JUROR.test(x.remove)))).map((x) => 'seat' in x ? { ...x, seat: SEATS[x.seat] ?? x.seat } : x);
  if (!full) return rest;
  const base = [...bench(), ...(list.some(WIFE) ? WIFE_HERE : [])], same = (a: StageCue) => base.some((b) => JSON.stringify(a) === JSON.stringify(b)); return [...base, ...rest.filter((x) => !same(x) && !WIFE(x))];
};
type ChoicePatch = Partial<Omit<Choice, 'id'>>;
export type Patch = Record<string, Partial<Omit<Node, 'choices'>> & { choices?: Record<string, ChoicePatch>; who?: RoleId }>;
/** from、to 是章名，例如 D5、F5。patch 的代號不用寫章名；words 是整章都要換的詞 */
export function toBench(source: Node[], from: string, to: string, patch: Patch, words: [RegExp, string][]): Node[] {
  const re = (id: string) => id.startsWith(from + '.') ? to + id.slice(from.length) : id, w = (t: string) => words.reduce((x, [a, b]) => x.replace(a, b), t), used = new Set<string>();
  const out = source.map((n): Node => {
    const key = n.id.slice(from.length + 1), { choices: cp = {}, ...np } = patch[key] ?? {}; if (patch[key]) used.add(key);
    return { ...n, id: re(n.id), ...(n.cam && { cam: CAMS[n.cam] ?? n.cam }), ...(n.scene === 'courtCitizen' && { scene: 'court' as const }), ...(n.stage && { stage: stageOf(n.stage) }), ...(n.text !== undefined && { text: w(n.text) }), ...(n.law && { law: laws(n.law)! }), ...(n.next && { next: re(n.next) }),
      ...(n.branch && { branch: n.branch.map((b) => ({ ...b, to: re(b.to) })) }),
      ...(n.choices && { choices: n.choices.map((c) => ({ ...c, text: w(c.text), why: w(c.why), law: laws(c.law)!, next: re(c.next), ...cp[c.id] })) }), ...np };
  });
  const lost = Object.keys(patch).filter((k) => !used.has(k)); if (lost.length) throw new Error(`${to} 沒有這幾格：${lost.join('、')}`);
  return out;
}
/** 把條件裡的某一條換成另一條 */
export const swapCond = <T>(x: T, a: Cond, b: Cond): T => JSON.stringify(x) === JSON.stringify(a) ? b as T : Array.isArray(x) ? x.map((y) => swapCond(y, a, b)) as T : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, swapCond(v, a, b)])) as T : x;
