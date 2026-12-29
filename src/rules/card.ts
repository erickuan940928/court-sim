// 第二個案件「一張提款卡」的規則（P17a、P17b，CASE C47、C48）。純函式，和 verdict.ts 一樣由 run 呼叫。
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

// ══ 第三章：主文、上級審、結局頁（P17b，CASE C48） ══
interface Facts { f: Record<string, any> }
export type FinalM = 'guilty' | 'clear';
export interface UpM { how: 'none' | 'dismiss' | 'fix' | 'turn'; final: FinalM; result: string; why: string }

const PEN: Record<string, string> = { p3: '處有期徒刑三月，併科罰金二萬元', p5: '處有期徒刑五月，併科罰金三萬元', p10: '處有期徒刑十月，併科罰金五萬元' };
const PROB: Record<string, string> = { pay: '緩刑四年，每月賠償蘇玉琴三千元。', plain: '緩刑二年。', no: '' };
/** 主文，節本。折算標準放在結局頁的說明，念出來才不會太長 */
export const mainTextM = ({ f }: Facts): string => f['m3'].how === 'clear' ? '范育誠無罪。' : `范育誠幫助犯洗錢罪，${PEN[f['m3'].pen]}。${PROB[f['m3'].prob]}`;
export const mainM = (s: Facts): Effect[] => [{ set: ['f.m3.main', mainTextM(s)] }];

/** 第一章、第二章都沒有查的項目 */
export const gapsM = ({ f }: Facts): string[] => [f['m1'].chat !== 'whole' && f['m2'].chat !== 'now' && '完整的對話', f['m1'].bank !== 'yes' && f['m2'].bank !== 'now' && '以前的貸款資料', f['m1'].report !== 'yes' && f['m2'].report !== 'now' && '報案紀錄'].filter((x): x is string => !!x);

/**
 * 上級審。有罪或無罪本身不算錯，看的是理由和調查。
 * 沒有上訴：有罪而且緩刑。其他的，有罪由被告上訴，無罪由檢察官上訴。
 * 理由寫清楚、該查的都查了：駁回，只有「無罪，但是不利的情節有三項」會改判有罪。
 * 理由有問題或有東西沒查：第二審自己補查，不利的情節一項就認定無罪，兩項以上就認定有罪。
 */
export function upM(s: Facts): UpM {
  const { m, m3 } = s.f as Record<string, any>, guilty = m3.how === 'guilty', bad = Object.values(m as Clues).filter(Boolean).length, gaps = gapsM(s);
  const marks = Object.values(m3.w ?? {}), loose = m3.why !== 'ok' ? 'why' : marks.includes('alone') ? 'alone' : marks.includes('skip') ? 'skip' : gaps.length ? 'gap' : '';
  if (guilty && m3.prob !== 'no') return { how: 'none', final: 'guilty', result: '', why: '' };
  const REASON: Record<string, string> = { why: '原判決沒有說明被告本人當時怎麼想，理由不夠。', alone: '原判決只憑一項情節就下結論，沒有把全部的證據放在一起看。', skip: '原判決漏掉了重要的情節，沒有交代為什麼不採。', gap: `原審沒有調查${gaps[0] ?? ''}，第二審補查以後，重新判斷。` };
  if (!loose) return guilty ? { how: 'dismiss', final: 'guilty', result: '范育誠上訴。高等法院判決：上訴駁回。', why: '原判決把有利、不利的證據都寫出來，也說明了怎麼取捨，沒有違背經驗法則。' }
    : bad < 3 ? { how: 'dismiss', final: 'clear', result: '檢察官上訴。高等法院判決：上訴駁回，維持無罪。', why: '原判決說明了合理的懷疑在哪裡。檢察官沒有提出新的證據，不能只因為看法不同就改判。' }
      : { how: 'turn', final: 'guilty', result: '檢察官上訴。高等法院撤銷原判決，改判有期徒刑三月，併科罰金二萬元。', why: '原判決的理由寫得清楚，但是四項情節有三項對被告不利，放在一起看，足以認定他有預見。' };
  const now: FinalM = bad >= 2 ? 'guilty' : 'clear';
  if (guilty) return now === 'guilty' ? { how: 'fix', final: 'guilty', result: '范育誠上訴。高等法院撤銷原判決，重寫理由，罪名和刑度都一樣。', why: REASON[loose]! } : { how: 'turn', final: 'clear', result: '范育誠上訴。高等法院撤銷原判決，改判無罪。', why: REASON[loose]! };
  return now === 'clear' ? { how: 'dismiss', final: 'clear', result: '檢察官上訴。高等法院判決：上訴駁回，維持無罪。', why: `${REASON[loose]!}不過結論沒有錯。` } : { how: 'turn', final: 'guilty', result: '檢察官上訴。高等法院撤銷原判決，改判有期徒刑三月，併科罰金二萬元。', why: REASON[loose]! };
}
export const appealM = (s: Facts): Effect[] => [{ set: ['f.m3.up', upM(s)] }];

/** 結局頁最上面：每一審的結果 */
export function epilogueM(s: Facts) {
  const { m3, m2 } = s.f as Record<string, any>, up = m3.up as UpM, guilty = m3.how === 'guilty', none: string[] = [];
  const rate = !guilty ? '' : m3.pen === 'p10' ? '罰金可以易服勞役，以一千元折算一日。' : '徒刑可以易科罰金，罰金可以易服勞役，都以一千元折算一日。';
  const first = { court: '第一審　澄安地方法院', date: '2027-06-03', result: mainTextM(s), why: rate, law: guilty ? ['洗防§19Ⅰ', '刑法§30Ⅱ', '刑法§55'] : ['刑訴§301Ⅰ'] };
  const deal = m2?.deal === 'early' || m2?.deal === 'late' ? '范育誠和蘇玉琴調解成立，每個月賠三千元，分四十個月。這和有沒有罪是兩件事。' : m3.prob === 'pay' && up.how === 'none' ? '' : '兩個人沒有調解。蘇玉琴想拿回十二萬元，要另外請求賠償。';
  const notes = ['同樣是為了貸款寄出提款卡，真實的判決有罪、無罪都有。', deal].filter(Boolean);
  if (up.how === 'none') return { courts: [first], notes: ['兩邊都沒有上訴，判決確定。', ...notes], law: ['刑訴§349'] };
  const second = { court: '第二審　高等法院', date: '2027-11-30', result: up.result, why: up.why, law: up.how === 'dismiss' ? ['刑訴§368'] : ['刑訴§369Ⅰ'] };
  const last = up.final === 'clear' ? (guilty ? '第二審改判無罪，檢察官沒有再上訴，判決確定。' : '第二審維持無罪以後，再上訴的理由限制得更嚴。檢察官沒有再上訴，判決確定。') : guilty ? '還可以上訴第三審，不過只能主張判決違背法令。范育誠沒有再上訴。' : '第一審無罪、第二審改判有罪，他還可以上訴第三審。故事就說到這裡。';
  return { courts: [first, second], notes: [last, ...notes], law: up.final === 'clear' ? (guilty ? none : ['速審法§9Ⅰ']) : ['刑訴§377'] };
}
/** 這一局抽到的情節，結局頁用 */
export const toldM = (m: Clues): string[] => [m.out ? '寄出以前，他把帳戶裡的錢領光了。' : '寄出的時候，帳戶裡還有八千七百元。', m.ask ? '他問過對方，會不會變成人頭帳戶。' : '他和對方從頭到尾只談貸款。', m.loan ? '他兩年前向銀行貸過款。' : '他從來沒有向銀行貸過款。', m.late ? '他隔了四天才報案。' : '他當天就去報案。'];
