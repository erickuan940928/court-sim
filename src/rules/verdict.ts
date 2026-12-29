// 評議、判決、上級審的計算。全部是純函式：只讀狀態，回傳 Effect 或要顯示的資料，不碰畫面。
// 已用 ENGINE G4、G5 的表和隨機玩一萬多次測過，不要改算法。規則說明在 docs/ENGINE.md G4、G5 和 docs/CASE.md C11、C12。
// 引擎遇到 Effect 的 run，就呼叫 run[名稱](state)，把回傳的 Effect 照順序套用（ENGINE G8 第 19 點）。
import type { Effect, RuleId, VoteId } from '../engine/types';
import { appealM, dealM, epilogueM, mainM } from './card.ts';

export type Crime = 'murder' | 'injury' | 'none';      // 殺人、傷害致死、無罪
export type Pen = 'death' | 'life' | number;           // 死刑、無期徒刑、有期徒刑幾年
export type Victim = 'luo' | 'he';
type Bag = Record<string, any>;
/** 引擎的狀態裡，這個檔用到的部分 */
export interface Facts {
  route: string | null; truth: string; ev: Record<string, { admitted: boolean | null; investigated: boolean }>;
  notice: { lesser: boolean }; errors: { code: string; node: string }[]; choices: { verdict: string; node?: string }[]; role?: string | null;
  score: { guilt: number }; f: Bag; seed?: number; verdict?: Record<Victim, Crime>; sentence?: Bag;
}

// ── 評議算票（G4）。人數由票數決定：3 人是合議庭，9 人含國民法官 ──
export interface Ballot<T> { judge: boolean; of: T }
const enough = (list: Ballot<unknown>[], all: number, need: number) =>
  list.length >= need && (all === 3 || (list.some(b => b.judge) && list.some(b => !b.judge)));
/** 有罪門檻：三人過半數；九人至少六票，而且法官、國民法官都至少一票 */
export const convict = (yes: Ballot<unknown>[], all: number) => enough(yes, all, all === 3 ? 2 : 6);
/** 罪名：先表決殺人；沒過再表決傷害致死，主張殺人的人這一輪一律同意；都沒過就是無罪 */
export function crimeOf(votes: Ballot<Crime>[]): Crime {
  if (convict(votes.filter(b => b.of === 'murder'), votes.length)) return 'murder';
  return convict(votes.filter(b => b.of !== 'none'), votes.length) ? 'injury' : 'none';
}
/** 死刑：法官全數同意；九人的時候還要合計六票 */
export const deathOk = (yes: Ballot<unknown>[], all: number) => yes.filter(b => b.judge).length === 3 && yes.length >= (all === 3 ? 3 : 6);
export const weight = (p: Pen) => p === 'death' ? 1e4 : p === 'life' ? 1e3 : p;
/** 科刑：由最不利到最有利，順次算入，直到過半數（九人還要含雙方）。死刑沒有通過時，主張死刑的票算進下一個意見 */
export function penOf(votes: Ballot<Pen>[]): Pen {
  const all = votes.length, need = all === 3 ? 2 : 5, sorted = [...votes].sort((a, b) => weight(b.of) - weight(a.of));
  const ok = deathOk(votes.filter(b => b.of === 'death'), all);
  for (const { of } of sorted) if ((of !== 'death' || ok) && enough(sorted.filter(b => weight(b.of) >= weight(of)), all, need)) return of;
  return 'life';
}
/** 定應執行刑的範圍（刑法 §51⑤）：最長的那一罪以上，合計以下，不超過三十年 */
export const range = (a: number, b: number): [number, number] => [Math.max(a, b), Math.min(30, a + b)];
export const within = ([low, high]: [number, number], r: number) => Math.round(low + r * (high - low));

// ── 心證分數與兩位陪席法官的意見（C11）──
const used = (s: Facts, e: string) => s.ev[e]?.investigated === true;
/** P16b：外套沒有結論、帳冊多一行（說清楚了）、後巷住戶作證，各少一分 */
const card3 = (s: Facts): number => (s.f.card?.coat === 'open' ? 1 : 0) + (s.f.card?.book === 'less' ? 1 : 0) + (s.f.card?.lane === 'heard' ? 1 : 0);
export function guiltOf(s: Facts): number {
  const j2 = s.f.j2 ?? {}, j3 = s.f.j3 ?? {}; let n = 2;                      // 拿走帳冊沒有報案 1、阮氏秋聽到爭吵 1
  if (used(s, 'E6')) n += 3;
  if (used(s, 'E8') || used(s, 'E9')) n += 1;
  if (used(s, 'E9') && used(s, 'E10')) n += 1;
  if (used(s, 'E4')) n += 3;
  if (used(s, 'E5')) n += 3;
  if (used(s, 'E7')) n += 1;
  if (j3.o2 !== 'overrule') n += 1;                                           // 反詰問被擋下，蔡萬壽的疑點沒問出來
  if (used(s, 'E12')) n -= 1;
  if (j2.gao) n -= j3.o4 === 'overrule' && s.f.card?.gao !== 'silent' ? 2 : 1;
  return n - (s.f.card?.cai === 'blur' ? 1 : 0) - card3(s);                               // P16a：蔡萬壽的日期沒有說清楚
}
const total = (s: Facts) => s.score.guilt + (s.f.j5?.shift ?? 0);
const YE = 5, ZHUANG = 7;                                                      // 葉沛琪、莊惟中的有罪門檻
const side = (n: number, line: number) => n >= line ? 'guilty' : 'not';
export const planned = (s: Facts) => ['E8', 'E9', 'E10'].filter(e => used(s, e)).length;
/** 兩位陪席法官為什麼不同意死刑；同意就回傳 '' */
export function deathNo(s: Facts): '' | 'doubt' | 'counsel' | 'mind' | 'thin' | 'talk' {
  if (total(s) < ZHUANG) return 'doubt';
  if (used(s, 'E5')) return 'counsel';
  if (!used(s, 'E13')) return 'mind';
  if (planned(s) < 3) return 'thin';
  return s.f.j5.reasons === 'full' ? '' : 'talk';
}
const RATE = { ye: 0.87, zhuang: 0.47 };

// ── 九個人的意見（P9，C10、C11）。順序是發言順序：國民法官 1～6 號，再來葉沛琪、莊惟中，審判長最後 ──
interface Member { name: string; judge: boolean; line: number; murder: Pen; injury: Pen; rate: number; death: boolean }
const J: Record<string, Omit<Member, 'name' | 'judge'>> = {
  1: { line: 4, murder: 'life', injury: 15, rate: 1, death: false }, 2: { line: 5, murder: 'life', injury: 15, rate: 0.87, death: true }, 3: { line: 7, murder: 12, injury: 8, rate: 0.33, death: false },
  4: { line: 5, murder: 15, injury: 10, rate: 0.6, death: true }, 5: { line: 7, murder: 15, injury: 10, rate: 0.6, death: false }, 6: { line: 4, murder: 'life', injury: 'life', rate: 1, death: true },
  r1: { line: 7, murder: 15, injury: 10, rate: 0.6, death: false }, r2: { line: 7, murder: 13, injury: 9, rate: 0.4, death: false },
};
/** 除了玩家以外的八個人。3 號、5 號的位子可能是備位的人（f.k3） */
export function others(s: Facts): Member[] {
  const out3 = s.f.k3?.third === 'out', press = s.errors.some(e => e.code === 'ERR_DELIB_PRESSURE') ? 1 : 0;
  const seat = (no: string, who = no): Member => ({ ...J[who], line: J[who].line - (no === '1' || no === '6' ? press : 0), name: no + ' 號', judge: false });
  return [seat('1'), seat('2'), seat('3', out3 ? 'r2' : '3'), seat('4'), seat('5', s.f.k3?.five ? 'r1' : '5'), seat('6'),
    { name: '葉沛琪', judge: true, line: YE, murder: 'life', injury: 14, rate: RATE.ye, death: true }, { name: '莊惟中', judge: true, line: ZHUANG, murder: 15, injury: 10, rate: RATE.zhuang, death: true }];
}
type View = Crime | Pen | boolean;
/** 九個人對這一項的意見，玩家在最後。玩家還沒表決時他的 of 是 undefined */
export function nine(s: Facts, id: VoteId): { name: string; judge: boolean; of: View | undefined }[] {
  if (s.f.n4) return nineN(s, id);
  const my = s.f.j5?.my ?? {}, mine = my[id], say = (f: (m: Member) => View, me: View | undefined) => [...others(s).map(m => ({ name: m.name, judge: m.judge, of: f(m) as View | undefined })), { name: '你', judge: true, of: me }];
  if (id === 'luo' || id === 'he') return say(m => total(s) >= m.line ? 'murder' : 'none', mine);
  if (id === 'death') { const ok = deathNo(s) === ''; return say(m => ok ? m.death : m.name === '6 號', true); }
  if (id === 'total') { const r = range(s.sentence!.luo, s.sentence!.he); return say(m => within(r, m.rate), mine); }
  const crime = s.verdict![id === 'penLuo' ? 'luo' : 'he'];
  return say(m => mine === 'death' && s.f.j5.death === true && m.death ? 'death' : crime === 'murder' ? m.murder : m.injury, mine);
}

// ── 國民法官線（P15d，CASE C41）：玩家是 5 號，不是審判長 ──
/** 玩家說的話讓 1、2、4 號改變看法：doubt 投無罪，之後也不同意死刑、不主張無期徒刑；sure 投有罪。這條線的 4 號不同意死刑，所以死刑剛好差玩家一票 */
function nineN(s: Facts, id: VoteId): { name: string; judge: boolean; of: View | undefined }[] {
  const { my = {}, sway = {} } = s.f.n4, n = total(s), board: Member[] = [...others({ ...s, errors: [], f: { ...s.f, k3: { five: true } } }).filter(m => m.name !== '5 號'), { name: '審判長', judge: true, line: 6, murder: 15, injury: 10, rate: 0.6, death: true }];
  const no = (m: Member) => m.name[0]!, r = id === 'total' ? range(s.sentence!.luo, s.sentence!.he) : null, all = judgesN(s);
  const of = (m: Member): View => id === 'luo' || id === 'he' ? (sway[no(m)] === 'doubt' ? 'none' : sway[no(m)] === 'sure' || n >= m.line ? 'murder' : 'none')
    : id === 'death' ? (m.judge ? all : m.death && no(m) !== '4' && sway[no(m)] !== 'doubt') : r ? within(r, m.rate) : sway[no(m)] === 'doubt' && m.murder === 'life' ? 15 : m.murder;
  return [...board.map(m => ({ name: m.name, judge: m.judge, of: of(m) as View | undefined })), { name: '你', judge: false, of: my[id] }];
}
/** 三位法官同不同意死刑。檢察官求處死刑、分數 7 以上、精神鑑定和三項預謀的證據都調查過 */
const judgesN = (s: Facts) => s.f.n3?.ask === 'death' && total(s) >= ZHUANG && used(s, 'E13') && planned(s) === 3;
/** 檢察官求什麼刑：三分之一死刑，三分之二無期徒刑 */
const askN = (s: Facts) => Math.floor((s.seed ?? 0) / 3) % 3 ? 'life' : 'death';
const ballots = <T>(s: Facts, id: VoteId) => nine(s, id).map(v => ({ judge: v.judge, of: v.of as T }));
/** 三個人對這一項的意見，照發言順序：葉沛琪、莊惟中、玩家。玩家還沒表決時是 undefined */
export function views(s: Facts, id: VoteId): [Crime | Pen | boolean, Crime | Pen | boolean, Crime | Pen | boolean | undefined] {
  const my = s.f.j5?.my ?? {}, mine = my[id];
  if (id === 'luo' || id === 'he') return [total(s) >= YE ? 'murder' : 'none', total(s) >= ZHUANG ? 'murder' : 'none', mine];
  if (id === 'death') { const ok = deathNo(s) === ''; return [ok, ok, true]; }
  if (id === 'total') { const r = range(s.sentence!.luo, s.sentence!.he); return [within(r, RATE.ye), within(r, RATE.zhuang), mine]; }
  const crime = s.verdict![id === 'penLuo' ? 'luo' : 'he'];
  if (mine === 'death' && s.f.j5.death === true) return ['death', 'death', mine];
  return crime === 'murder' ? ['life', 15, mine] : [14, 10, mine];
}

// ── 文字 ──
const D = '〇一二三四五六七八九';
export const cn = (n: number) => n < 10 ? D[n] : (n < 20 ? '' : D[Math.floor(n / 10)]) + '十' + (n % 10 ? D[n % 10] : '');
export const crimeName = (c: Crime) => c === 'murder' ? '殺人' : c === 'injury' ? '傷害致死' : '無罪';
export const penName = (p: Pen) => p === 'death' ? '死刑' : p === 'life' ? '無期徒刑' : `有期徒刑${cn(p)}年`;
export const victimName = (v: Victim) => v === 'luo' ? '羅永峻' : '何素雲';
const NAMES = ['葉沛琪', '莊惟中', '你'];
export const VOTE_TITLE: Record<VoteId, string> = { luo: '羅永峻的部分：罪名', he: '何素雲的部分：罪名', penLuo: '羅永峻的部分：刑度', penHe: '何素雲的部分：刑度', death: '死刑：要三位法官一致同意', total: '兩罪合併，應該執行多久' };
export interface Board { title: string; rows: { name: string; text: string; sum?: string; hit?: boolean; also?: boolean }[] }   // hit＝算到這裡過半數；also＝後面意見相同的人
/** 表決板。還沒表決：照發言順序列出意見；表決之後：由最不利被告的排到最有利的，逐一累計，標出算到哪裡過半數 */
export function board(s: Facts, id: VoteId): Board {
  if (s.route === 'citizen') return boardNine(s, id);
  const v = views(s, id), title = VOTE_TITLE[id];
  const say = (x: Crime | Pen | boolean) => typeof x === 'boolean' ? (x ? '同意' : '不同意') : x === 'murder' || x === 'injury' || x === 'none' ? crimeName(x) : typeof x === 'number' ? `${cn(x)}年` : penName(x);
  if (id === 'death') return { title, rows: v.map((x, i) => ({ name: NAMES[i], text: say(x!) })) };
  if (v[2] === undefined) return { title, rows: v.map((x, i) => ({ name: NAMES[i], text: x === undefined ? '還沒表決' : say(x) })) };
  const rank = (x: unknown) => x === 'murder' ? 2 : x === 'injury' ? 1 : x === 'none' ? 0 : weight(x as Pen);
  const rows = v.map((x, i) => ({ name: NAMES[i], x: x! })).sort((a, b) => rank(b.x) - rank(a.x));
  // 三個人的時候，算到第二票就過半數；三個人意見一致就算到第三票
  const at = rows[0].x === rows[2].x ? 2 : 1;
  return { title, rows: rows.map((r, i) => ({ name: r.name, text: say(r.x), ...(i <= at && { sum: `${i + 1} 票` }), ...(i === at && { hit: true }), ...(i > at && r.x === rows[at].x && { also: true }) })) };
}

/** 九個人的表決板：意見相同的人合成一列，由最不利被告的排到最有利的。表決之後逐列累計，標出算到哪裡通過 */
function boardNine(s: Facts, id: VoteId): Board {
  const all = nine(s, id), title = id === 'death' ? '死刑：三位法官全部同意，而且一共要六票' : VOTE_TITLE[id], voted = all[8].of !== undefined;
  const rank = (x: unknown) => typeof x === 'boolean' ? +x : x === 'murder' ? 2 : x === 'injury' ? 1 : x === 'none' ? 0 : weight(x as Pen);
  const say = (x: View) => typeof x === 'boolean' ? (x ? '同意' : '不同意') : x === 'murder' || x === 'injury' || x === 'none' ? crimeName(x) : typeof x === 'number' ? `${cn(x)}年` : penName(x);
  const kinds = [...new Set(all.map(v => v.of).filter(x => x !== undefined))].sort((a, b) => rank(b) - rank(a)) as View[];
  const names = (list: typeof all) => { 
    const c = list.filter(v => !v.judge && v.name !== '你').map(v => +v.name[0]), runs: number[][] = [];                      // 連續三個以上的號碼寫成「1～3 號」
    for (const n of c) { const r = runs.at(-1); if (r && r.at(-1) === n - 1) r.push(n); else runs.push([n]); }
    const no = runs.flatMap(r => r.length > 2 ? [`${r[0]}～${r.at(-1)}`] : r.map(String)).join('、');
    return [...(no ? [no + ' 號'] : []), ...list.filter(v => v.judge || v.name === '你').map(v => v.name)].join('、');
  };
  const crime = id === 'luo' || id === 'he', result = crime && voted ? crimeOf(ballots<Crime>(s, id)) : undefined, sum: typeof all = []; let hit = false;
  const rows = kinds.map(k => {
    const list = all.filter(v => v.of === k); sum.push(...list); if (!voted) return { name: say(k), text: names(list) };
    // 有罪：累計到六票而且含雙方。都沒有通過就是無罪，標在無罪那一列。科刑：累計到五票而且含雙方
    const pass = !hit && (id === 'death' ? k === true && deathOk(sum, 9) : crime ? k === result : (k !== 'death' || deathOk(sum, 9)) && enough(sum, 9, 5)); hit ||= pass;
    return { name: say(k), text: names(list), sum: id === 'death' || (crime && k === 'none') ? `${list.length} 票` : `${sum.length} 票`, ...(pass && { hit: true }) };
  });
  const at = rows.findIndex(r => 'hit' in r);                                   // 超過五列的時候，通過以後的合成一列「更輕」，手機橫放才放得下
  if (at >= 0 && rows.length > 5 && rows.length - at > 2) { const rest = kinds.slice(at + 1); rows.splice(at + 1, rest.length, { name: '更輕', text: names(all.filter(v => rest.includes(v.of as View))), sum: '9 票' }); }
  return { title, rows };
}

// ── 給劇本的 Effect.run 用 ──
const set = (path: string, value: unknown): Effect => ({ set: [path, value] });
const j5 = (path: string, value: unknown): Effect => set('f.j5.' + path, value);
const shiftDay = (day: string, n: number) => new Date(Date.parse(day + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const dayText = (day: string) => { const [, m, d] = day.split('-').map(Number); return `${cn(m)}月${cn(d)}日（星期${'日一二三四五六'[new Date(day + 'T00:00:00Z').getUTCDay()]}）`; };
const days = (day: string): Effect[] => [j5('day', day), j5('dayText', dayText(day)), j5('write', shiftDay(day, -7))];

/** 九個人的罪名：先表決殺人，要六票而且含雙方 */
function crimeNine(s: Facts, v: Victim): Effect[] {
  const x = ballots<Crime>(s, v), r = crimeOf(x), m = x.filter(b => b.of === 'murder').length, g = x.filter(b => b.of !== 'none').length;
  const head = r === 'murder' ? `殺人 ${m} 票，達到三分之二。` : r === 'injury' ? `殺人 ${m} 票，沒有到六票。加上主張傷害致死的，一共 ${g} 票。` : g ? `有罪只有 ${g} 票，沒有到六票。` : '九個人都投無罪。';
  return [set('verdict.' + v, r), j5('say.' + v, `${head}${victimName(v)}的部分，${r === 'none' ? '判決無罪' : `認定${crimeName(r)}罪`}。`), ...(x[8].of !== r ? [j5('minor', true)] : [])];
}
function crimeRun(s: Facts, v: Victim): Effect[] {
  if (s.route === 'citizen') return crimeNine(s, v);
  const x = views(s, v) as Crime[], r = crimeOf(x.map(of => ({ judge: true, of }))), n = x.filter(y => y === r).length;
  const head = r === 'injury' && n === 1 ? '三種意見各一票。最不利被告的算進次不利的，過了半數。' : `${r === 'none' ? '無罪' : crimeName(r)}${n === 3 ? '三票，全體一致。' : '兩票，過了半數。'}`;
  return [set('verdict.' + v, r), j5('say.' + v, `${head}${victimName(v)}的部分，${r === 'none' ? '判決無罪' : `認定${crimeName(r)}罪`}。`), ...(x[2] !== r ? [j5('minor', true)] : [])];
}
function penRun(s: Facts, v: Victim): Effect[] {
  const id: VoteId = v === 'luo' ? 'penLuo' : 'penHe';
  if (s.route === 'citizen') {
    const x = ballots<Pen>(s, id), r = penOf(x), n = x.filter(b => weight(b.of) >= weight(r)).length;
    return [set('sentence.' + v, r), j5('say.' + id, `${r === 'death' ? '死刑六票，三位法官都同意。' : `從最重的意見往下算，算到 ${n} 票過了半數。`}${victimName(v)}的部分，處${penName(r)}。`), ...(x[8].of !== r ? [j5('minor', true)] : [])];
  }
  const x = views(s, id) as Pen[], r = penOf(x.map(of => ({ judge: true, of }))), n = x.filter(y => y === r).length;
  const head = n === 3 ? '三個人意見一致。' : n === 2 ? '兩票，過了半數。' : '從最不利被告的意見往下算，算到兩票就過半數。';
  return [set('sentence.' + v, r), j5('say.' + id, `${head}${victimName(v)}的部分，處${penName(r)}。`), ...(x[2] !== r ? [j5('minor', true)] : [])];
}
/** 主文。rights、forfeit 還沒決定時就先不寫 */
export function mainText(s: Facts): string[] {
  const c = s.verdict!, p = s.sentence ?? {}, my = s.f.j5 ?? {};
  if (c.luo === 'none' && c.he === 'none') return ['沈柏舟無罪。'];
  const loss = (x: Pen) => typeof x === 'number' ? (my.rights === 'some' ? '，褫奪公權八年' : my.rights === 'over' ? '，褫奪公權終身' : '') : my.rights === 'whole' ? '，褫奪公權終身' : my.rights === 'ten' ? '，褫奪公權十年' : '';
  const one = (v: Victim) => `犯${crimeName(c[v])}罪，處${penName(p[v])}${loss(p[v])}`, out: string[] = [];
  if (c.luo !== 'none' && c.he !== 'none') {
    out.push(...(c.luo === c.he && p.luo === p.he ? [`沈柏舟犯${crimeName(c.luo)}罪，共二罪，各處${penName(p.luo)}${loss(p.luo)}。`] : [`沈柏舟${one('luo')}。`, `又${one('he')}。`]));
    if (p.total !== undefined) out.push(`應執行${penName(p.total)}${loss(p.total)}。`);
  } else { const v: Victim = c.luo !== 'none' ? 'luo' : 'he'; out.push(`沈柏舟${one(v)}。`, `被訴殺害${victimName(v === 'luo' ? 'he' : 'luo')}的部分，無罪。`); }
  if (my.forfeit === 'wrench') out[out.length - 1] += '扣案的扳手沒收。';
  if (my.forfeit === 'coat') out[out.length - 1] += '扣案的外套沒收。';
  return out;
}

// ── 上級審（G5）──
export type Ground = 'basis' | 'taint' | 'silence' | 'charge' | 'balancing' | 'death' | 'counsel' | 'final' | 'renewal' | 'evidence' | 'reason' | 'thin' | 'rethink' | 'court' | 'selection' | 'sway' | 'flaw' | 'clean';
export interface Appeal { how: 'dismiss' | 'quash' | 'remand'; ground: Ground; law: string[]; why: string; result: string; crimes: Record<Victim, Crime>; total: Pen | null; death: boolean }
const WHY: Record<Ground, [string, string[]]> = {
  basis: ['第一審拿不能用的證據認定事實，違背法令。', ['刑訴§155Ⅱ']],
  taint: ['第一審採用了不該採用的證據。判決書就算沒有寫，也已經影響了心證。', ['刑訴§155Ⅱ']],
  silence: ['第一審用保持緘默推論他有罪。緘默是被告的權利，不能這樣用。', ['刑訴§156Ⅳ']],
  charge: ['罪名改變，卻沒有先告知被告。他沒有機會針對新的罪名辯解。', ['刑訴§95Ⅰ①', '刑訴§300']],
  balancing: ['第一審沒有權衡就排除外套。高等法院權衡以後，認為可以當證據。', ['刑訴§158-4']],
  death: ['死刑的條件沒有全部說明清楚，不能維持死刑。', ['憲判8']],
  counsel: ['辯護人還沒到庭，程序就開始了。這一類案件一定要有辯護人在場。', ['刑訴§379⑦']],
  final: ['辯論終結以前，沒有讓被告做最後陳述。', ['刑訴§379⑪', '刑訴§290']],
  renewal: ['兩次開庭隔了十五日以上，卻沒有更新審判程序。', ['刑訴§379⑨', '刑訴§293']],
  evidence: ['對被告有利的證據應該調查，第一審卻沒有調查。', ['刑訴§379⑩', '刑訴§163-2Ⅱ']],
  reason: ['有利被告的證據為什麼不採，判決書沒有說明，理由不完備。', ['刑訴§379⑭', '刑訴§310②']],
  thin: ['外套排除以後，剩下的證據還不能讓人沒有合理的懷疑。', ['刑訴§154Ⅱ', '刑訴§301Ⅰ']],
  rethink: ['第一審把每一項證據分開來看。血跡、監視器和訊息合在一起判斷，已經沒有合理的懷疑。', ['刑訴§155Ⅰ', '刑訴§369Ⅰ']],
  court: ['參與審判的人數不足，法院的組織不合法。', ['刑訴§379①', '國法§92Ⅱ②']],
  selection: ['國民法官的選任違反規定，影響了法庭的組成。', ['國法§92Ⅱ⑤']],
  sway: ['國民法官可能受到不當的影響，判決不能維持。', ['國法§92Ⅰ']],
  flaw: ['審理的過程有瑕疵，但是對判決沒有影響。認定事實和量刑都可以維持。', ['刑訴§368']],
  clean: ['證據的取捨、認定的事實和量刑，都沒有錯誤。', ['刑訴§368']],
};
/** 後來再開辯論補正過的錯誤不算 */
export const live = (s: Facts) => s.errors.filter(e => !(s.f.j5?.cured ?? []).includes(e.node)
  && !(e.code === 'ERR_SELECTION' && s.f.k1?.used === 'some'));                 // P9：辯護人用自己的名額補救了，那個人最後沒有選上
export function appeal(s: Facts): Appeal {
  const codes = new Set(live(s).map(e => e.code)), any = (...c: string[]) => c.some(x => codes.has('ERR_' + x));
  const crimes = s.verdict!, guilty = crimes.luo !== 'none' || crimes.he !== 'none', citizen = s.route === 'citizen';
  const sum = s.sentence?.total ?? null as Pen | null, death = guilty && sum === 'death', out = s.ev.E4.admitted === false, weighed = out && !any('BALANCING');
  const end = (how: Appeal['how'], ground: Ground): Appeal => {
    const base = { how, ground, why: WHY[ground][0], law: WHY[ground][1], death };
    if (how === 'dismiss') return { ...base, result: '上訴駁回，維持第一審的判決。', crimes, total: sum };
    if (how === 'remand') return { ...base, result: '原判決撤銷，發回第一審法院重新審判。', crimes, total: null };
    if (!guilty && (ground === 'balancing' || ground === 'rethink')) return { ...base, result: '原判決撤銷。改判沈柏舟犯殺人罪，共二罪，各處有期徒刑十五年，應執行二十四年。', crimes: { luo: 'murder', he: 'murder' }, total: 24 };
    if (!guilty) return { ...base, result: '原判決撤銷。高等法院補正程序，重新判決，結果還是無罪。', crimes, total: null };
    if (weighed) return { ...base, result: `原判決撤銷。${ground === 'thin' ? '' : '扣掉不能用的部分，剩下的證據不足以認定有罪，'}改判沈柏舟無罪。`, crimes: { luo: 'none', he: 'none' }, total: null };
    if (death) return { ...base, result: '原判決撤銷。改判無期徒刑，褫奪公權終身。', crimes, total: 'life' };
    return { ...base, result: '原判決撤銷。高等法院補正以後重新判決，罪名和刑度跟第一審一樣。', crimes, total: sum };
  };
  if (citizen) {
    if (any('CITIZEN_SHORTAGE')) return end('remand', 'court');
    if (any('NO_COUNSEL')) return end('remand', 'counsel');
    if (!guilty && any('BALANCING')) return end('remand', 'balancing');
    if (any('SELECTION')) return end('remand', 'selection');
  }
  if (guilty && any('INADMISSIBLE_BASIS')) return end('quash', 'basis');
  if (guilty && any('SILENCE_INFERENCE')) return end('quash', 'silence');
  if (guilty && any('CONFESSION', 'HEARSAY', 'EXPERT_PAPER', 'NO_OATH')) return end('quash', 'taint');
  if (guilty && any('CHARGE_NO_NOTICE')) return end('quash', 'charge');
  if (!guilty && any('BALANCING')) return end('quash', 'balancing');
  if (death && any('DEATH_INTENT', 'DEATH_GRAVITY', 'DEATH_UNANIMOUS', 'DEATH_NO_EXPERT', 'DEATH_COUNSEL')) return end('quash', 'death');
  if (any('NO_COUNSEL')) return end('quash', 'counsel');
  if (any('NO_FINAL_STATEMENT')) return end('quash', 'final');
  if (any('NO_RENEWAL')) return end('quash', 'renewal');
  if (any('NOT_INVESTIGATED')) return end('quash', 'evidence');
  if (any('REASON_CONTRADICTION')) return end('quash', 'reason');
  if (citizen && (guilty || !s.f.a6) && any('PREJUDICE', 'EXCLUDED_MENTION')) return end('quash', 'sway');
  if (!citizen && guilty && weighed && !s.f.s6?.guilty) return end('quash', 'thin');               // 通常程序的二審是覆審，可以重新評價證據
  // 差一票的無罪：檢察官上訴時指得出哪一段推理有問題，第二審重新評價，改判有罪（P16d，CASE C45）
  if (!citizen && !guilty && s.f.a6?.up === 'appeal' && s.f.a6.ground === 'rule' && s.f.a6.stance === 'guilty' && used(s, 'E4') && s.f.card?.coat !== 'open' && total(s) === YE) return end('quash', 'rethink');
  // 被告線：檢察官一定會上訴，所以每局不同，一半改判有罪（P16e，CASE C46）
  if (!citizen && !guilty && s.f.s6 && Math.floor((s.seed ?? 0) / 5) % 2 === 1 && used(s, 'E4') && s.f.card?.coat !== 'open' && total(s) === YE) return end('quash', 'rethink');
  const trialOnly = s.f.d6 || s.f.s6 || s.f.c2 || s.f.n4 ? [] : s.role?.startsWith('prosecutor') ? s.choices.filter(c => /^A[56]\./.test(c.node ?? '')) : s.choices;   // 檢察官線：偵查中的瑕疵不是審理的瑕疵。辯護人線：辯護人做不好，不是法院的瑕疵
  return end('dismiss', trialOnly.some(c => c.verdict === 'flaw' || c.verdict === 'illegal') ? 'flaw' : 'clean');
}

// ── 檢察官線（P10f，CASE C22）：玩家是檢察官，不參加評議。證據看第五章調查過哪些，再加上玩家的論告 ──
/** 證據的分數，和 guiltOf 同一張表（C11）。警詢筆錄在這條線一定不能用；高啟仁一定會出庭 */
export function guiltA(s: Facts): number {
  let n = 2;
  if (used(s, 'E6')) n += 3;
  if (used(s, 'E8') || used(s, 'E9')) n += 1;
  if (used(s, 'E9') && used(s, 'E10')) n += 1;
  if (used(s, 'E4')) n += 3;
  if (used(s, 'E12')) n -= 1;
  return n - (s.f.card?.cai === 'blur' ? 1 : 0) - card3(s) - (s.f.a3?.gao === 'call' && s.f.card?.gao !== 'silent' ? 2 : 1);                                  // 偵查時查過他，前後說法不同才問得出來
}
/** 論告的影響：自己說證據不足 −3；疑點沒有說明清楚 −1；教過證人被當庭說出來 −1 */
export const shiftA = (s: Facts) => (s.f.a6?.stance === 'doubt' ? -3 : s.f.a6?.gao === 'face' ? 0 : -1) - (s.f.a4?.prep === 'coach' ? 1 : 0);
/** 這條線的審判長是 NPC。有罪門檻 6；檢察官求處死刑或無期徒刑時主張無期徒刑，否則十五年 */
const CHIEF = 6;
const trial = (s: Facts) => (s.route === 'ordinary' ? decideThree : decide)(s, guiltA(s), shiftA(s), s.f.a6?.ask, s.f.a6?.why === 'full');
/** 玩家不參加評議時，九個人怎麼決定。檢察官線、辯護人線共用 */
function decide(s: Facts, guilt: number, shift: number, ask: string | undefined, full: boolean): Effect[] {
  const n = guilt + shift;
  const t: Facts = { ...s, score: { guilt }, f: { ...s.f, j5: { shift, reasons: ask === 'death' && full ? 'full' : 'short' } } };
  const eight = others(t), crime = crimeOf([...eight.map(m => ({ judge: m.judge, of: (n >= m.line ? 'murder' : 'none') as Crime })), { judge: true, of: n >= CHIEF ? 'murder' : 'none' }]);
  const day = [set('score.guilt', guilt), set('verdict', { luo: crime, he: crime })], base = { shift, forfeit: 'none' };
  if (crime === 'none') return [...day, set('sentence', {}), set('f.j5', { ...base, hour: '18:40' }), ...days('2027-06-11')];
  const death = ask === 'death' && deathNo(t) === '', chief: Pen = death ? 'death' : ask === 'death' || ask === 'life' ? 'life' : 15;
  const pen = penOf([...eight.map(m => ({ judge: m.judge, of: (death && m.death ? 'death' : m.murder) as Pen })), { judge: true, of: chief }]);
  const r = typeof pen === 'number' ? range(pen, pen) : null, sum: Pen = r ? penOf([...eight.map(m => ({ judge: m.judge, of: within(r, m.rate) as Pen })), { judge: true, of: within(r, J[5].rate) }]) : pen;
  return [...day, set('sentence', { luo: pen, he: pen, total: sum }), set('f.j5', { ...base, rights: r ? 'some' : 'whole', hour: '15:00' }), ...days('2027-06-14')];
}
/** 三位法官審理時（P16c，CASE C44）：葉沛琪 5 分、審判長 6 分、莊惟中 7 分以上認為有罪，兩票就決定。辯論終結以後另外定期日宣判 */
function decideThree(s: Facts, guilt: number, shift: number, ask: string | undefined, full: boolean): Effect[] {
  const n = guilt + shift, vote = <T>(...of: T[]) => of.map((x) => ({ judge: true, of: x })), crime = crimeOf(vote<Crime>(...[YE, CHIEF, ZHUANG].map((line): Crime => n >= line ? 'murder' : 'none')));
  const first = [set('score.guilt', guilt), set('verdict', { luo: crime, he: crime })], base = { shift, forfeit: 'none', hour: '10:00' }, date = days('2027-06-04');
  if (crime === 'none') return [...first, set('sentence', {}), set('f.j5', base), ...date];
  // 死刑：檢察官求處死刑、理由說得完整，憲判8 的條件都有，而且三個人都同意（莊惟中也認為有罪）
  const death = ask === 'death' && deathNo({ ...s, score: { guilt }, f: { ...s.f, j5: { shift, reasons: full ? 'full' : 'short' } } }) === '';
  const pen = death ? 'death' as Pen : penOf(vote<Pen>('life', ask === 'life' || ask === 'death' ? 'life' : 15, 15)), r = typeof pen === 'number' ? range(pen, pen) : null, sum: Pen = r ? penOf(vote<Pen>(within(r, RATE.ye), within(r, J[5].rate), within(r, RATE.zhuang))) : pen;
  return [...first, set('sentence', { luo: pen, he: pen, total: sum }), set('f.j5', { ...base, rights: r ? 'some' : 'whole' }), ...date];
}
/** 檢察官線：辯護人有沒有聲請、法院准不准，每局不同：四分之一沒有聲請，四分之二准許，四分之一駁回。亂數是 0 時沒有聲請（P16d，CASE C45） */
const routeA = (s: Facts): Effect[] => [set('f.a4.move', (['none', 'yes', 'no', 'yes'] as const)[Math.floor((s.seed ?? 0) / 5) % 4]!)];
/** 辯護人聲請不行國民參與審判：理由具體，每局不同，一半一半；不具體一定不准 */
const routeD = (s: Facts): Effect[] => [set('f.d4.grant', s.f.d4?.fact === 'full' && Math.floor((s.seed ?? 0) / 5) % 2 === 1)];
// ── 辯護人線（P12f，CASE C28）：玩家是辯護人，不參加評議。檢察官一律求處無期徒刑 ──
/** 高啟仁一定出庭，也一定承認前後說法不同，所以固定 −2 */
export const guiltD = (s: Facts) => guiltA({ ...s, f: { ...s.f, a3: { gao: 'call' } } });
/** 辯論說得清楚 −1；外套能用，又把血跡、高啟仁的疑點都說清楚，再 −1。失去信用的事，一件 +1 */
export function shiftD(s: Facts): number {
  const d3 = s.f.d3 ?? {}, d5 = s.f.d5 ?? {}, d6 = s.f.d6 ?? {}, whole = d6.how === 'whole';
  const lost = [d3.cai === 'coach', d5.out === 'lie' || d5.blood === 'fake', d6.how === 'sure', d6.gao === 'blame', d6.blank === 'lie'].filter(Boolean).length;
  return (whole ? -1 : 0) - (used(s, 'E4') && whole && d6.gao === 'doubt' && d5.blood === 'touch' ? 1 : 0) + lost;
}
/** 對刑度表示過意見，審判長主張十五年，否則主張無期徒刑 */
const trialD = (s: Facts) => (s.route === 'ordinary' ? decideThree : decide)(s, guiltD(s), shiftD(s), s.f.d6?.mild === 'both' ? 'years' : 'life', false);

// ── 被告線（P13f，CASE C34）：玩家是被告，不參加評議 ──
/** 妨害追查、叫證人改口、裝病、不肯還錢、在法庭上失控。四件以上而且不認罪，檢察官求處死刑 */
export const badS = (s: Facts) => { const { s1 = {}, s3 = {}, s4 = {}, s5 = {} } = s.f; return [s3.note === 'yes', s1.door === 'push', s1.book === 'burn', s3.mind === 'act', s4.pay === 'no', s5.ruan === 'shout', s5.gao === 'you'].filter(Boolean).length; };
export const askOf = (s: Facts): 'death' | 'life' | 'years' => s.f.s6?.guilty ? (s.f.s4?.pay === 'pay' || s.f.s4?.book === 'give' ? 'years' : 'life') : badS(s) >= 4 ? 'death' : 'life';
/** 認罪而且有其他證據，一定有罪。不認罪：照實回答難堪的問題 −1；外套能用而且說明過怎麼沾到的 −1；說法前後不一、叫證人改口、亂指控，一件 +1（在檢察官面前認過又否認 +2） */
export function shiftS(s: Facts): number {
  const { s2 = {}, s3 = {}, s5 = {}, s6 = {} } = s.f;
  if (s6.guilty) return 9;
  const lost = [s3.note === 'yes', used(s, 'E4') && (s2.coat === 'lie' || s5.coat === 'deny'), s5.ruan === 'shout', s5.gao === 'you', s5.why === 'other', s6.last === 'blame', s.f.s4?.guilty === true].filter(Boolean).length;
  return lost + (s3.last === 'admit' ? 2 : 0) - (s5.talk === 'all' && s5.why === 'fear' ? 1 : 0) - (used(s, 'E4') && s5.coat === 'held' ? 1 : 0);
}
/** 由誰來審：聲請的理由具體，或已經認罪，每局不同，一半一半；只說擔心，一定不准；沒有聲請也沒有認罪，照國民法官程序（P16e，CASE C46） */
const routeS = (s: Facts): Effect[] => { const { nine, reason, guilty } = s.f.s4 ?? {}, able = guilty === true || (nine === 'apply' && reason === 'news'); return [set('f.s4.move', able && Math.floor((s.seed ?? 0) / 5) % 2 === 1 ? 'yes' : able || nine === 'apply' ? 'no' : 'none')]; };
const trialS = (s: Facts) => (s.route === 'ordinary' ? decideThree : decide)(s, guiltD(s), shiftS(s), s.f.s6?.ask, true);

// ── 書記官線（P14c，CASE C37）：書記官不參加評議，記得好不好也不會改變有罪無罪 ──
/** 外套不能用，證據分數固定 4。門裡面怎麼討論，書記官不會知道，所以用這一章的亂數：三分之一無罪、三分之二有罪；檢察官求處無期徒刑或有期徒刑各半 */
export const dice = (s: Facts) => ({ shift: [0, 2, 3][(s.seed ?? 0) % 3]!, ask: Math.floor((s.seed ?? 0) / 3) % 2 ? 'years' : 'life' });
const trialC = (s: Facts) => { const { shift, ask } = dice(s); return decide(s, guiltD(s), shift, ask, false); };

/** 確定以後要執行什麼 */
function finalOf(s: Facts): 'free' | 'years' | 'life' | 'death' {
  const guilty = s.verdict!.luo !== 'none', a = guilty || s.f.a6?.up === 'appeal' ? appeal(s) : null;
  if (!a || a.crimes.luo === 'none') return 'free';
  return a.total === 'death' ? 'death' : a.total === 'life' ? 'life' : 'years';
}

/** 結局頁第一段：主文，三個審級各自的結果，補充說明（ENGINE G6） */
export function epilogue(s: Facts) {
  if (s.f.m3) return epilogueM(s);
  if (s.f.n4) return epilogueN(s);
  if (s.f.a6) return epilogueA(s);
  if (s.f.d6) return epilogueD(s);
  if (s.f.s6) return epilogueS(s);
  if (s.f.c2) return epilogueC(s);
  const a = appeal(s), final = a.death && a.how === 'dismiss', upheld = a.how === 'dismiss' && a.crimes.luo === 'none' && a.crimes.he === 'none';
  const courts = [
    { court: '第一審　澄安地方法院', date: s.f.j5.day as string, result: mainText(s).join(''), why: '', law: [] as string[] },
    { court: '第二審　高等法院', date: '2027-12-17', result: a.result, why: a.why, law: a.law },
    ...(final ? [{ court: '第三審　最高法院', date: '2028-06-16', result: '上訴駁回，死刑確定。', why: '死刑案件在第三審也要開庭辯論，法官也要一致同意。案件送到法務部，等待執行。', law: ['刑訴§389Ⅰ', '憲判8'] }] : []),
  ];
  const notes = [
    ...(a.how === 'quash' && ['counsel', 'final', 'renewal', 'evidence', 'reason'].includes(a.ground) ? ['這是法律列出來的重大違法。如果第二審也犯同樣的錯，第三審會撤銷判決，發回更審。'] : []),
    ...(s.sentence?.total === 'death' ? ['兩位被害人算不算「情節最嚴重」，實務上還有爭議。遊戲裡的結果只是其中一種可能。'] : []),
    ...(final || a.how === 'remand' ? [] : upheld ? ['檢察官還可以上訴第三審，但是第二審維持無罪的時候，上訴的理由限制得更嚴。'] : ['還可以上訴第三審，不過只能主張判決違背法令。故事就說到這裡。']),
  ];
  return { courts, notes, law: final || a.how === 'remand' ? [] : [upheld ? '速審法§9Ⅰ' : '刑訴§377'] };
}

/** 檢察官線：無罪而且沒有上訴，第一審就確定；有罪一定走到第三審，因為接著要指揮執行 */
function epilogueA(s: Facts) {
  const guilty = s.verdict!.luo !== 'none', first = { court: '第一審　澄安地方法院', date: s.f.j5.day as string, result: mainText(s).join(''), why: '', law: [] as string[] };
  if (!guilty && s.f.a6.up !== 'appeal') return { courts: [first], notes: ['檢察官沒有上訴，判決確定。'], law: ['刑訴§349'] };
  const a = appeal(s), second = { court: '第二審　高等法院', date: '2027-12-17', result: a.result, why: a.why, law: a.law };
  const again = ['由三位法官審理的案件，第二審可以重新評價證據。'];
  if (a.ground === 'rethink') return { courts: [first, second, { court: '第三審　最高法院', date: '2028-04-14', result: '沈柏舟的上訴駁回，有罪確定。', why: '第一審無罪、第二審改判有罪，被告還可以上訴一次。最高法院沒有找到違背法令的地方。', law: ['刑訴§376Ⅰ', '刑訴§377'] }], notes: again, law: ['刑訴§369Ⅰ'] };
  if (!guilty) return { courts: [first, second], notes: ['第二審維持無罪以後，再上訴的理由限制得更嚴。檢察官沒有再上訴，判決確定。'], law: ['速審法§9Ⅰ'] };
  const death = a.total === 'death', run = s.f.a6.run as string | undefined;
  const last = !death || !run ? [] : [run === 'done' ? { court: '執行', date: '2028-11-16', result: '法務部令准之後，在監獄執行死刑。', why: '', law: ['刑訴§461', '刑訴§462'] }
    : { court: '停止執行', date: '2028-11-15', result: '執行檢察官電請法務部再審核，這次的執行先停下來。', why: '案件交給最高檢察署重新審核，看看有沒有再審的理由。', law: ['刑訴§461', '執行死刑規則§3Ⅱ'] }];
  return { courts: [first, second, death ? { court: '第三審　最高法院', date: '2028-06-16', result: '上訴駁回，死刑確定。', why: '死刑案件在第三審也要開庭辯論，法官也要一致同意。案件送到法務部，等待執行。', law: ['刑訴§389Ⅰ', '憲判8'] }
    : { court: '第三審　最高法院', date: '2028-04-14', result: '上訴駁回，判決確定。', why: '第三審只審查判決有沒有違背法令，沒有找到這樣的錯誤。', law: ['刑訴§377'] }, ...last],
    notes: s.sentence?.total === 'death' ? ['兩位被害人算不算「情節最嚴重」，實務上還有爭議。遊戲裡的結果只是其中一種可能。'] : [], law: [] as string[] };
}

/** 辯護人線：無罪，檢察官上訴，第二審維持就確定；有罪，走到第三審確定，再加上有沒有聲請再審 */
function epilogueD(s: Facts) {
  const guilty = s.verdict!.luo !== 'none', a = appeal(s);
  const courts = [{ court: '第一審　澄安地方法院', date: s.f.j5.day as string, result: mainText(s).join(''), why: '', law: [] as string[] }, { court: '第二審　高等法院', date: '2027-12-17', result: a.result, why: a.why, law: a.law }];
  if (!guilty) return { courts, notes: ['第二審維持無罪以後，再上訴的理由限制得更嚴。檢察官沒有再上訴，判決確定。'], law: ['速審法§9Ⅰ'] };
  if (a.how === 'quash') return { courts: [...courts, { court: '第三審　最高法院', date: '2028-04-14', result: '檢察官的上訴駁回，無罪確定。', why: '第二審怎麼評價證據，沒有違背經驗法則，也說明了理由。', law: ['刑訴§377'] }], notes: ['由三位法官審理的案件，第二審可以重新評價證據。'], law: ['刑訴§369Ⅰ'] };
  courts.push({ court: '第三審　最高法院', date: '2028-04-14', result: '上訴駁回，判決確定。', why: '第三審只審查判決有沒有違背法令，沒有找到這樣的錯誤。', law: ['刑訴§377'] });
  if (s.f.d6.again !== 'wait') courts.push({ court: '聲請再審', date: '2028-07-03', result: '沈柏舟用後巷住戶的陳述書，聲請再審。', why: '法院還沒有決定。故事就說到這裡。', law: ['刑訴§420Ⅰ⑥', '刑訴§427②'] });
  return { courts, notes: s.f.d6.again === 'wait' ? ['判決確定以後，只要發現足以動搖判決的新證據，還是可以聲請再審。'] : [], law: s.f.d6.again === 'wait' ? ['刑訴§420Ⅰ⑥'] : [] as string[] };
}

/** 被告線：無罪，檢察官上訴，第二審維持就確定；有罪沒有上訴，第一審就確定；死刑一定走到第三審和執行 */
function epilogueS(s: Facts) {
  const guilty = s.verdict!.luo !== 'none', first = { court: '第一審　澄安地方法院', date: s.f.j5.day as string, result: mainText(s).join(''), why: '', law: [] as string[] }, death = s.sentence?.total === 'death', none: string[] = [];
  if (guilty && !death && s.f.s6.up === 'no') return { courts: [first], notes: ['你和檢察官都沒有上訴，判決確定。'], law: ['刑訴§349'] };
  const a = appeal(s), second = { court: '第二審　高等法院', date: '2027-12-17', result: a.result, why: a.why, law: a.law };
  const again = ['由三位法官審理的案件，第二審可以重新評價證據。'], told = (date: string) => s.f.s6.door === 'tell' && s.truth !== 'C' ? [{ court: '聲請再審', date, result: '檢察官以被告在法庭外承認為理由，聲請再審。', why: '無罪確定以後，被告自己承認犯罪，檢察官可以為他的不利益聲請再審。法院還沒有決定。', law: ['刑訴§422②'] }] : [];
  const retry = s.f.s6.retry === 'file' ? [{ court: '聲請再審', date: '2028-10-02', result: '用後巷住戶的陳述書，聲請再審。', why: '法院還沒有決定。故事就說到這裡。', law: ['刑訴§420Ⅰ⑥', '刑訴§427②'] }] : [];
  if (a.ground === 'rethink') return { courts: [first, second, { court: '第三審　最高法院', date: '2028-04-14', result: '你的上訴駁回，有罪確定。', why: '第一審無罪、第二審改判有罪，被告還可以上訴一次。最高法院沒有找到違背法令的地方。', law: ['刑訴§376Ⅰ', '刑訴§377'] }, ...retry], notes: again, law: ['刑訴§369Ⅰ'] };
  if (a.ground === 'thin') return { courts: [first, second, { court: '第三審　最高法院', date: '2028-04-14', result: '檢察官的上訴駁回，無罪確定。', why: '第二審怎麼評價證據，沒有違背經驗法則，也說明了理由。', law: ['刑訴§377'] }, ...told('2028-05-29')], notes: again, law: ['刑訴§369Ⅰ'] };
  if (!guilty) return { courts: [first, second, ...told('2028-03-06')], notes: ['第二審維持無罪以後，再上訴的理由限制得更嚴。檢察官沒有再上訴，判決確定。'], law: ['速審法§9Ⅰ'] };
  if (death) return { courts: [first, second, { court: '第三審　最高法院', date: '2028-06-16', result: '上訴駁回，死刑確定。', why: '死刑案件在第三審也要開庭辯論，法官也要一致同意。案件送到法務部，等待執行。', law: ['刑訴§389Ⅰ', '憲判8'] }, { court: '執行', date: '2028-11-16', result: '法務部令准之後，在監獄執行死刑。', why: '', law: ['刑訴§461', '刑訴§462'] }], notes: ['兩位被害人算不算「情節最嚴重」，實務上還有爭議。遊戲裡的結果只是其中一種可能。'], law: none };
  return { courts: [first, second, { court: '第三審　最高法院', date: '2028-04-14', result: '上訴駁回，判決確定。', why: '第三審只審查判決有沒有違背法令，沒有找到這樣的錯誤。', law: ['刑訴§377'] },
    ...retry], notes: [] as string[], law: none };
}

/** 書記官線：第二審維持。有罪走到第三審確定，無罪在第二審以後確定。補充說明寫筆錄起了什麼作用 */
function epilogueC(s: Facts) {
  const guilty = s.verdict!.luo !== 'none', a = appeal(s), c3 = s.f.c3 ?? {};
  const courts = [{ court: '第一審　澄安地方法院', date: s.f.j5.day as string, result: mainText(s).join(''), why: '', law: [] as string[] },
    { court: '第二審　高等法院', date: '2027-12-17', result: a.result, why: guilty ? '上訴理由主張第一審沒有讓被告最後陳述。高等法院查了審判筆錄，上面記著問過，也記著他說了什麼。' : '上訴理由主張證人看到了被告。高等法院查了審判筆錄，上面記著證人說「沒看到臉」。', law: guilty ? ['刑訴§47', '刑訴§290'] : ['刑訴§47', '刑訴§154Ⅱ'] },
    ...(guilty ? [{ court: '第三審　最高法院', date: '2028-04-14', result: '上訴駁回，判決確定。', why: '第三審只審查判決有沒有違背法令，沒有找到這樣的錯誤。', law: ['刑訴§377'] }] : [])];
  return { courts, notes: [...(guilty ? [] : ['第二審維持無罪以後，再上訴的理由限制得更嚴。檢察官沒有再上訴，判決確定。']), ...(c3.fixed ? ['筆錄核對錄音以後更正過。更正的地方都看得到原來寫了什麼。'] : [])], law: guilty ? [] as string[] : ['速審法§9Ⅰ'] };
}

/** 國民法官線：第二審維持。有罪走到第三審確定；死刑走到執行。評議的票數是秘密，不寫在這裡 */
function epilogueN(s: Facts) {
  const guilty = Object.values(s.verdict!).some(c => c !== 'none'), a = appeal(s), death = s.sentence?.total === 'death', n2 = s.f.n2 ?? {}, n3 = s.f.n3 ?? {};
  const courts = [{ court: '第一審　澄安地方法院', date: s.f.j5.day as string, result: mainText(s).join(''), why: '', law: [] as string[] }, { court: '第二審　高等法院', date: '2027-12-17', result: a.result, why: a.why, law: a.law },
    ...(death ? [{ court: '第三審　最高法院', date: '2028-06-16', result: '上訴駁回，死刑確定。', why: '死刑案件在第三審也要開庭辯論，法官也要一致同意。案件送到法務部，等待執行。', law: ['刑訴§389Ⅰ', '憲判8'] }, { court: '執行', date: '2028-11-16', result: '法務部令准之後，在監獄執行死刑。', why: '', law: ['刑訴§461', '刑訴§462'] }]
      : guilty ? [{ court: '第三審　最高法院', date: '2028-04-14', result: '上訴駁回，判決確定。', why: '第三審只審查判決有沒有違背法令，沒有找到這樣的錯誤。', law: ['刑訴§377'] }] : [])];
  return { courts, notes: [...(guilty ? [] : ['第二審維持無罪以後，再上訴的理由限制得更嚴。檢察官沒有再上訴，判決確定。']), ...(n2.web === 'look' && n3.web === 'hide' ? ['你查過網路的事，沒有告訴任何人。所以也沒有人能檢查，它有沒有影響這個判決。'] : []),
    ...(death ? ['兩位被害人算不算「情節最嚴重」，實務上還有爭議。遊戲裡的結果只是其中一種可能。'] : [])], law: guilty ? [] as string[] : ['速審法§9Ⅰ'] };
}

export const run: Record<RuleId, (s: Facts) => Effect[]> = {
  /** 第五章開始：定出評議、宣判的日期，找出審理時漏掉、還來得及補的程序 */
  open: s => {
    if (s.route === 'citizen') {                                                // P9：評議當天就開始，評議完馬上宣判
      const bad = (code: string, node: string) => s.errors.some(e => e.code === code && e.node === node), miss = { final: bad('ERR_NO_FINAL_STATEMENT', 'K4.step.200'), calls: bad('ERR_NOT_INVESTIGATED', 'K2.ev.145') };
      return [set('verdict', {}), set('sentence', {}), set('f.j5', { shift: 0, miss, missAny: miss.final || miss.calls }), ...days('2027-06-14'), j5('hour', '15:00')];
    }
    const has = (code: string, node: string) => s.errors.some(e => e.code === code && e.node === node), f = s.f.j4 ?? {};
    const miss = { final: has('ERR_NO_FINAL_STATEMENT', 'J4.step.200'), calls: has('ERR_NOT_INVESTIGATED', 'J4.exh.170'), renew: has('ERR_NO_RENEWAL', 'J4.open.100'), counsel: has('ERR_NO_COUNSEL', 'J4.open.030') };
    const talk = ({ '0525': '2027-05-26', '0601': '2027-06-02' } as Bag)[s.f.j3?.next] ?? '2027-05-21';
    return [set('verdict', {}), set('sentence', {}), set('f.j5', { talk, shift: 0, miss, missAny: Object.values(miss).some(Boolean) }), ...days(f.sentence ?? '2027-06-04')];
  },
  /** 算心證分數，決定兩位陪席法官的看法 */
  score: s => { const n = guiltOf(s) + (s.f.j5.shift ?? 0); return [set('score.guilt', guiltOf(s)), ...(s.route === 'citizen' ? [j5('two', side(n, 5)), j5('five', side(n, 7))] : []), j5('ye', side(n, YE)), j5('zhuang', side(n, ZHUANG))]; },
  /** 審判長說完話，兩位有沒有改變看法 */
  point: s => {
    const doubt = used(s, 'E12') || !!s.f.j2?.gao, shift = s.f.j5.point === 'weigh' ? 1 : s.f.j5.point === 'doubt' && doubt ? -1 : 0, n = s.score.guilt + shift;
    const ye = side(n, YE), zhuang = side(n, ZHUANG);
    return [j5('shift', shift), j5('turn', ye !== s.f.j5.ye ? 'ye' : zhuang !== s.f.j5.zhuang ? 'zhuang' : s.f.j5.point === 'doubt' && !doubt ? 'empty' : 'none'), j5('ye', ye), j5('zhuang', zhuang)];
  },
  'crime.luo': s => crimeRun(s, 'luo'),
  'crime.he': s => crimeRun(s, 'he'),
  /** 兩罪的罪名都決定了：分類，給劇本用 */
  kind: s => {
    const { luo, he } = s.verdict!, all = [luo, he], guilty = all.filter(c => c !== 'none').length;
    return [j5('kind', guilty === 0 ? 'none' : guilty === 1 ? 'part' : luo !== he ? 'mixed' : luo), j5('guilty', guilty > 0), j5('changed', all.includes('injury') && !s.notice.lesser), j5('any', { murder: all.includes('murder'), injury: all.includes('injury') })];
  },
  'pen.luo': s => penRun(s, 'luo'),
  'pen.he': s => penRun(s, 'he'),
  death: s => { const no = deathNo(s); return [j5('death', no === ''), j5('deathNo', no)]; },
  /** 兩罪都有罪時，要不要定應執行刑、範圍是多少 */
  range: s => {
    const { luo, he } = s.sentence ?? {}, guilty = [luo, he].filter(p => p !== undefined) as Pen[];
    if (guilty.length < 2) return [set('sentence.total', guilty[0]), j5('sum', 'one')];
    if (guilty.some(p => typeof p !== 'number')) return [set('sentence.total', guilty.includes('death') ? 'death' : 'life'), j5('sum', guilty.includes('death') ? 'death' : 'life')];
    const [low, high] = range(luo, he);
    return [j5('sum', 'years'), j5('low', cn(low)), j5('high', cn(high)), j5('year', Object.fromEntries(Array.from({ length: high - low + 1 }, (_, i) => ['y' + (low + i), true])))];
  },
  total: s => {
    if (s.route === 'citizen') {
      const x = ballots<Pen>(s, 'total'), r = penOf(x) as number, n = x.filter(b => weight(b.of) >= r).length;
      return [set('sentence.total', r), j5('say.total', `從最長的意見往下算，算到 ${n} 票過了半數。應執行有期徒刑${cn(r)}年。`)];
    }
    const x = views(s, 'total') as number[], r = penOf(x.map(of => ({ judge: true, of }))) as number;
    return [set('sentence.total', r), j5('say.total', `從最長的意見往下算，算到兩票過半數。應執行有期徒刑${cn(r)}年。`)];
  },
  /** 主文。寫判決的過程中會重算好幾次 */
  paper: s => { const [a = '', b = '', c = ''] = mainText(s); return [j5('main', { a, b, c, all: a + b + c }), j5('heavy', s.sentence?.total === 'death' ? 'death' : s.sentence?.total === 'life' ? 'life' : 'years')]; },
  /** 再開辯論：原定宣判的那一天改成開庭，宣判往後兩個星期 */
  reopen: s => s.route === 'citizen' ? [j5('again', '2027-06-14'), ...days('2027-06-15')] : [j5('again', s.f.j5.day), ...days(shiftDay(s.f.j5.day, 14))],
  /** 再開辯論補正了哪些 */
  cure: s => {
    if (s.route === 'citizen') return [j5('cured', [s.f.j5.miss.final && 'K4.step.200', s.f.j5.miss.calls && 'K2.ev.145'].filter(Boolean)), set('notice.lesser', true), ...(s.f.j5.miss.calls ? [set('ev.E12.investigated', true)] : [])];
    const m = s.f.j5.miss, nodes = [m.final && 'J4.step.200', m.calls && 'J4.exh.170', m.renew && 'J4.open.100', m.counsel && 'J4.open.030'].filter(Boolean);
    return [j5('cured', nodes), set('notice.lesser', true), ...(m.calls ? [set('ev.E12.investigated', true)] : [])];
  },
  appeal: s => { const a = appeal(s); return [j5('up', { how: a.how, ground: a.ground, result: a.result, why: a.why, death: a.death && a.how === 'dismiss' })]; },
  trial,
  trialD,
  routeD,
  routeA,
  /** 被告線：檢察官求什麼刑 */
  routeS,
  /** 第二個案件：抽這一局的情節和真相（P17a，規則在 card.ts） */
  dealM, mainM, appealM,
  askS: s => [set('f.s6.ask', askOf(s))],
  trialS,
  trialC,
  /** 國民法官線：第三章開始時決定檢察官要求什麼刑、大家怎麼看證據（mood）。每一章的亂數會重抽，所以先存起來 */
  askN: s => [set('f.n3.ask', askN(s)), set('f.n3.mood', (s.seed ?? 0) % 3)],
  /** 第四章開始：外套不能用，證據分數固定 4。各人怎麼看證據，每局不同（5、6、7 分） */
  trialN: s => { const guilt = guiltD(s), shift = 1 + (s.f.n3?.mood ?? 0), n = guilt + shift; return [set('score.guilt', guilt), set('verdict', {}), set('sentence', {}), set('f.n4', { my: {}, sway: {} }), set('f.j5', { shift, forfeit: 'none', zhuang: side(n, ZHUANG), chief: side(n, CHIEF) })]; },
  /** 兩罪都表決完：分類，決定哪一天宣判（無罪當天，有罪下一個上班日接著談刑度） */
  dayN: s => { const free = s.verdict!.luo === 'none' && s.verdict!.he === 'none'; return [...run.kind(s), j5('hour', free ? '18:40' : '15:00'), ...days(free ? '2027-06-11' : '2027-06-14')]; },
  /** 死刑：三位法官全部同意，而且一共要六票 */
  deathN: s => {
    const x = ballots<boolean>(s, 'death'), yes = x.filter(b => b.of), ok = deathOk(yes, 9), all = judgesN(s);
    return [set('f.n4.dead', ok), set('f.n4.judges', all), set('f.n4.short', all && yes.length === 5), set('f.n4.tell', ok ? `同意的有 ${yes.length} 票，三位法官都在裡面。判處死刑。` : all ? `三位法官都同意，但是一共只有 ${yes.length} 票，沒有到六票。不能判死刑。` : `三位法官沒有同意，一共 ${yes.length} 票。不能判死刑。`),
      ...(ok ? [set('sentence', Object.fromEntries((['luo', 'he'] as const).filter(v => s.verdict![v] !== 'none').map(v => [v, 'death'])))] : [])];
  },
  /** 主文：褫奪公權跟著刑度 */
  sealN: s => { const rights = typeof s.sentence?.total === 'number' ? 'some' : 'whole', t = { ...s, f: { ...s.f, j5: { ...s.f.j5, rights } } }; return [j5('rights', rights), ...run.paper(t)]; },
  final: s => [set('f.a6.end', finalOf(s))],
};
