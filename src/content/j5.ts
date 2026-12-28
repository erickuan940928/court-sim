// 第五章：評議、寫判決、宣判、上級審（通常程序）。最後一章，走到 END 之後顯示結局頁（chapter.ending）。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C10～C12、C15，法律依據見 docs/LAW.md L10、L12、L13。
//
// 計算（票數、刑度、主文、上級審）都在 src/rules/verdict.ts，劇本用 set 的 run 叫它算，結果寫回 f.j5，再用 {路徑} 顯示在文字裡。
// 這一章的旗標：my.*（玩家投的票）、say.*（算票結果的一句話）、kind（murder 兩罪都殺人／injury 兩罪都傷害致死／mixed 一罪殺人一罪傷害致死／part 只有一罪有罪／none 無罪）、
//   miss.*（審理時漏掉、還能補的程序）、cured（再開辯論補正的那幾格）、minor（玩家是少數意見）、main.*（主文）、up.*（二審結果）。
import type { Chapter, Choice, Cond, Doc, Effect, Ending, Node, RoleId, RuleId, StageCue, WarrantForm } from '../engine/types';
import { happened, silent, vary } from './deck.ts';
import { docs as before } from './j4.ts';

const OK = 'overrule';
export const chapter: Chapter = {
  id: 'J5', title: '第五章　評議與判決', order: 5, me: 'presiding', route: 'ordinary', after: 'J4', ending: true,
  brief: '你是審判長。關起門來和兩位法官評議，寫判決，宣判，再看看上級審怎麼說。',
  start: 'J5.open.010', date: '2027-05-21 14:00', audience: 0,
  cast: { judge_a_plain: 'deskLeft', judge_b_plain: 'deskRight' },
  path: { if: { eq: ['route', 'ordinary'] }, note: '你在第二章決定由國民法官一起審判。這一章是三位法官審理的版本，可以改走這條路線，你在第二章的其他決定都會保留。', go: '改由三位法官審理，進第五章', set: [{ set: ['route', 'ordinary'] }] },
  init: [{ set: ['role', 'judge.presiding'] }, { set: ['route', 'ordinary'] }, { set: ['detention', 'detained'] }, { set: ['notice.lesser', true] },
    ...['E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: ['ev.' + e, { admitted: true, investigated: true }] })),
    ...['E5', 'E7'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', false] })),
    { set: ['f.j2', { join: true, fixed: true, ruled: true, plan: true, e4: 'weighIn', fang: true, qiu: true, gao: true, friend: false }] },
    { set: ['f.j3', { cuff: true, read: true, who: true, charge: true, rights: true, oath: 'both', cam: 'stop', o1: 'sustain', o2: OK, o3: 'sustain', o4: OK, o7: OK, view1: 'all', warn: true, clock: true, next: '0520' }] },
    { set: ['f.j4', { counsel: 'wait', fangOath: 'expert', o5: OK, o6: 'sustain', asked: true, pen: true, argued: true, final: true, family: true, sargued: true, e5talk: 'stop', sentence: '2027-06-04' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.j5.' + path, value] });
const run = (...ids: RuleId[]): Effect[] => ids.map(id => ({ run: id }));
const is = (path: string, value: unknown): Cond => ({ eq: ['f.j5.' + path, value] });
const has = (path: string): Cond => ({ flag: 'f.j5.' + path });
const no = (path: string): Cond => ({ not: has(path) });
const seen = (item: string): Cond => ({ eq: ['ev.' + item + '.investigated', true] });
const out = (item: string): Cond => ({ not: seen(item) });
const both = (...all: Cond[]): Cond => ({ all });
const any = (...list: Cond[]): Cond => ({ any: list });
const crime = (who: 'luo' | 'he', what: string): Cond => ({ eq: ['verdict.' + who, what] });
const gao: Cond = { flag: 'f.j2.gao' }, gaoTold: Cond = both(gao, { eq: ['f.j3.o4', OK] }), blurred: Cond = { eq: ['f.j3.o2', OK] };

const judges: StageCue[] = [{ clear: true }, { put: 'judge_a_plain', seat: 'deskLeft' }, { put: 'judge_b_plain', seat: 'deskRight' }];
const court: StageCue[] = [{ clear: true }, { audience: 6 },
  { put: 'presiding', seat: 'presiding' }, { put: 'judge_a', seat: 'judgeLeft' }, { put: 'judge_b', seat: 'judgeRight' }, { put: 'clerk', seat: 'clerk' }, { put: 'interpreter', seat: 'interpreter' },
  { put: 'prosecutor', seat: 'prosecutor' }, { put: 'daughter', seat: 'participant' }, { put: 'defender', seat: 'defender' }, { put: 'defendant', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }];

// ── 表決的選項：罪名、刑度、應執行的年數 ──
const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const num = (n: number) => (n < 10 ? CN[n] : (n < 20 ? '' : CN[Math.floor(n / 10)]) + '十' + CN[n % 10]);
const crimes = (who: 'luo' | 'he', next: string): Choice[] => [
  { id: 'murder', text: '殺人', verdict: 'discretion', law: ['刑法§271Ⅰ', '法組§105Ⅰ'], why: '有沒有殺人的故意，要看傷在哪裡、打了幾下、用什麼打。每位法官依自己的確信投票，過半數才算數。', set: [set('my.' + who, 'murder'), ...run(`crime.${who}`)], next },
  { id: 'injury', text: '傷害致死', verdict: 'discretion', law: ['刑法§277Ⅱ', '法組§105Ⅲ'], why: '有傷害的故意，沒有殺人的故意，結果造成死亡，才是傷害致死。每位法官依自己的確信投票，過半數才算數。', set: [set('my.' + who, 'injury'), ...run(`crime.${who}`)], next },
  { id: 'none', text: '無罪', verdict: 'discretion', law: ['刑訴§154Ⅱ', '刑訴§301Ⅰ'], why: '證據還不能讓人沒有合理的懷疑，就應該判無罪。每位法官依自己的確信投票，過半數才算數。', set: [set('my.' + who, 'none'), ...run(`crime.${who}`)], next },
];
const WHY_PEN = '在法律規定的範圍裡，判多重由法官依刑法第 57 條審酌。有期徒刑，一罪最長十五年。';
const pens = (who: 'luo' | 'he', low: 10 | 7, next: string): Choice[] => {
  const id = who === 'luo' ? 'penLuo' : 'penHe', law = low === 10 ? '刑法§271Ⅰ' : '刑法§277Ⅱ', done = [...run(`pen.${who}`)];
  return [
    ...(low === 10 ? [{ id: 'death', text: '死刑', verdict: 'discretion', law: ['刑法§271Ⅰ', '憲判8'], why: '死刑只能用在情節最嚴重的故意殺人，而且法官要一致同意。沒有一致同意，這一票就算進次重的意見。', set: [set('my.' + id, 'death')], next: `J5.death.${who}` } satisfies Choice] : []),
    { id: 'life', text: '無期徒刑', verdict: 'discretion', law: [law, '法組§105Ⅲ'], why: '在法律規定的範圍裡，判多重由法官依刑法第 57 條審酌。', set: [set('my.' + id, 'life'), ...done], next },
    ...Array.from({ length: 16 - low }, (_, i): Choice => ({ id: 'y' + (15 - i), text: num(15 - i) + '年', verdict: 'discretion', law: [law, '刑法§33③', '刑法§57'], why: WHY_PEN, set: [set('my.' + id, 15 - i), ...done], next })),
  ];
};
const sums: Choice[] = Array.from({ length: 21 }, (_, i): Choice => ({ id: 'y' + (10 + i), text: num(10 + i) + '年', if: has('year.y' + (10 + i)), verdict: 'discretion', law: ['刑法§51⑤', '法組§105Ⅲ'],
  why: '應執行的刑期，在最長的那一罪以上、兩罪合計以下，不能超過三十年。要定多久，由法院審酌。', set: [set('my.total', 10 + i), ...run('total')], next: 'J5.sum.040' }));

// ── 判決書的草稿 ──
const paper: WarrantForm = {
  title: '刑事判決（草稿）',
  head: [['主文', '{f.j5.main.all}']],
  rows: [
    { node: 'J5.write.200', label: '辯解', ask: '他說進去的時候人已經倒了。高啟仁和通聯紀錄，也對他有利。', mark: { each: '逐一說明', brief: '一句帶過', skip: '沒有交代' } },
    { node: 'J5.write.210', label: '公權', ask: '判死刑、無期徒刑，公民的資格要怎麼處理？', mark: { whole: '褫奪終身', ten: '褫奪十年', skip: '沒有寫' }, if: { not: is('heavy', 'years') } },
    { node: 'J5.write.220', label: '公權', ask: '判有期徒刑，要不要褫奪公權？', mark: { some: '褫奪八年', none: '不褫奪', over: '褫奪終身' }, if: is('heavy', 'years') },
    { node: 'J5.write.230', label: '沒收', ask: '扣到的東西要不要沒收？扳手是公司的，外套是他的。', mark: { no: '不沒收', wrench: '沒收扳手', coat: '沒收外套' } },
    { node: 'J5.write.240', label: '故意', ask: '死刑要寫明是哪一種故意。', mark: { direct: '直接故意', maybe: '未必故意', blank: '沒有寫' }, if: is('heavy', 'death') },
    { node: 'J5.write.250', label: '情節', ask: '為什麼是情節最嚴重的案件？', mark: { three: '三方面都寫', two: '只寫兩條人命', public: '寫社會關注' }, if: is('heavy', 'death') },
  ],
};
const free: WarrantForm = {
  title: '刑事判決（草稿）',
  head: [['主文', '{f.j5.main.all}']],
  rows: [
    { node: 'J5.free.010', label: '理由', ask: '為什麼判無罪？', mark: { burden: '舉證不足', trust: '相信被告', other: '指高啟仁' } },
    { node: 'J5.free.020', label: '羈押', ask: '沈柏舟現在還關在看守所。宣判之後呢？', mark: { free: '當庭釋放', bail: '改為具保', keep: '繼續關' } },
  ],
};

export const nodes: Node[] = vary([
  // ── 評議：誰先說、先談什麼 ──
  { id: 'J5.open.010', fade: true, scene: 'office', cam: 'desk', light: 'day', step: '評議', stage: judges, set: [{ set: ['role', 'judge.presiding'] }, ...run('open')], next: 'J5.open.011' },
  { id: 'J5.open.011', cam: 'deskTop', stage: [{ lay: 'ballot', at: 'desk' }], date: '{f.j5.talk} 14:00', law: ['法組§101', '法組§103'], text: '審理結束的隔天，三位法官在你的辦公室評議。書記官放下評議簿，把門帶上。', next: 'J5.open.020' },
  { id: 'J5.open.020', cam: 'deskLeft', who: 'judge_a_plain', law: ['法組§106Ⅰ'], text: '今天說的每一句話，在判決確定以前，都不能離開這個房間。', next: 'J5.open.030' },
  { id: 'J5.open.030', cam: 'desk', law: ['法組§102', '法組§104'], text: '兩位都看著你。誰先說？',
    choices: [
      { id: 'junior', text: '葉法官資歷最淺，請你先說。', verdict: 'ok', law: ['法組§104'],
        why: '評議時資淺的法官先說，審判長最後說，免得大家順著審判長的意思。', next: 'J5.open.050' },
      { id: 'me', text: '我先說我的看法，兩位再補充。', verdict: 'illegal', err: 'ERR_DELIB_ORDER', law: ['法組§104'],
        why: '審判長要最後說。一開口就定了調，資淺的法官不容易再提出不同的意見。', next: 'J5.open.040' },
      { id: 'senior', text: '莊法官經驗最多，請你先說。', verdict: 'illegal', err: 'ERR_DELIB_ORDER', law: ['法組§104'],
        why: '發言的順序是資淺的先，不是資深的先。', next: 'J5.open.040' },
    ] },
  { id: 'J5.open.040', cam: 'deskLeft', who: 'judge_a_plain', law: ['法組§104'], text: '照規定，應該由葉法官先說，你最後說。', next: 'J5.open.050' },
  { id: 'J5.open.050', cam: 'deskRight', who: 'judge_b_plain', text: '好，我先說。檢察官求處死刑，外面也都在看。我們從哪裡談起？',
    choices: [
      { id: 'evidence', text: '從證據談起。先決定有沒有罪，再談刑度。', verdict: 'ok', law: ['刑訴§154Ⅰ', '刑訴§154Ⅱ'],
        why: '有罪要靠證據認定。罪名決定了，才談得上判多重。', next: 'J5.talk.010' },
      { id: 'death', text: '先談要不要判死刑，這是大家最關心的。', verdict: 'flaw', law: ['刑訴§154Ⅰ', '刑訴§154Ⅱ'],
        why: '還沒決定有沒有罪，就先談刑度，討論很容易被結論帶著走。', next: 'J5.open.060' },
      { id: 'silent', text: '先談他為什麼到後來都不肯說話。', verdict: 'flaw', law: ['刑訴§156Ⅳ'],
        why: '保持緘默是被告的權利，不能拿來推論他有沒有罪。', next: 'J5.open.060' },
    ] },
  { id: 'J5.open.060', cam: 'deskLeft', who: 'judge_a_plain', text: '先看卷裡有什麼。其他的，等一下再說。', next: 'J5.talk.010' },

  // ── 逐項看證據：說的話跟著前四章的結果變 ──
  { id: 'J5.talk.010', cam: 'deskRight', step: '評議：證據', who: 'judge_b_plain', law: ['刑訴§155Ⅰ'], text: '他的車九點五十二分進去，十點四十一分離開。他承認在場，也承認拿了帳冊就走。', next: 'J5.talk.015' },
  { id: 'J5.talk.015', cam: 'deskLeft', who: 'judge_a_plain', text: '在場，沒有報警，都很可疑。可是，可疑不等於證明。', next: 'J5.talk.020' },
  { id: 'J5.talk.020', if: seen('E4'), cam: 'deskRight', who: 'judge_b_plain', text: '他的外套，右邊袖口有羅永峻的血。', next: 'J5.talk.022' },
  { id: 'J5.talk.022', if: seen('E4'), cam: 'deskLeft', who: 'judge_a_plain', text: '他說是去扶人的時候沾到的。鑑定只說是誰的血，沒有說是怎麼沾上去的。', next: 'J5.talk.025' },
  { id: 'J5.talk.025', if: out('E4'), cam: 'deskLeft', who: 'judge_a_plain', law: ['刑訴§155Ⅱ'], text: '外套已經排除了。就算我們都看過，今天也不能算進去。', next: 'J5.talk.030' },
  { id: 'J5.talk.030', if: seen('E5'), cam: 'deskRight', who: 'judge_b_plain', text: '他在警局說過：「後來我有動手。」這句話，很難當作沒聽到。', next: 'J5.talk.032' },
  { id: 'J5.talk.032', if: seen('E5'), cam: 'deskLeft', who: 'judge_a_plain', law: ['刑訴§158-2Ⅱ'], text: '那是半夜，律師還在路上的時候問的。我們用了它，上級審會怎麼看？', next: 'J5.talk.040' },
  { id: 'J5.talk.040', cam: 'deskRight', who: 'judge_b_plain', text: '六百二十萬元的帳說不清楚，當天下午還傳訊息說「不然大家都不好過」。他有動機。', next: 'J5.talk.042' },
  { id: 'J5.talk.042', if: both(seen('E9'), seen('E10')), cam: 'deskRight', who: 'judge_b_plain', text: '再加上保單，還有案發前兩天買的手套、帆布和麻繩。', next: 'J5.talk.050' },
  { id: 'J5.talk.050', if: blurred, cam: 'deskLeft', who: 'judge_a_plain', text: '蔡萬壽只看到外套，沒有看到臉。', next: 'J5.talk.055' },
  { id: 'J5.talk.055', if: { not: blurred }, cam: 'deskRight', who: 'judge_b_plain', text: '蔡萬壽說得很肯定。辯護人想問他看得清不清楚，被我們擋下來了。', next: 'J5.talk.058' },
  { id: 'J5.talk.058', if: silent, cam: 'deskLeft', who: 'judge_a_plain', text: '高啟仁那天晚上人在後巷，問他做什麼，他不肯回答。不回答不能當證據，疑點也還在。', next: 'J5.talk.060' },
  { id: 'J5.talk.060', if: both(gaoTold, { not: silent }), cam: 'deskLeft', who: 'judge_a_plain', text: '高啟仁承認想讓羅永峻怕，那天晚上人也在後巷。他說只是去買菸。', next: 'J5.talk.062' },
  { id: 'J5.talk.062', if: both(gao, { not: gaoTold }, { not: silent }), cam: 'deskLeft', who: 'judge_a_plain', text: '高啟仁什麼都說忘了。那天晚上他在哪裡，到現在還是沒有答案。', next: 'J5.talk.064' },
  { id: 'J5.talk.064', if: { not: gao }, cam: 'deskLeft', who: 'judge_a_plain', text: '高啟仁沒有來作證。後門和後巷的事，我們只能猜。猜的，不能寫進判決。', next: 'J5.miss.010' },

  // ── 審理時漏掉的程序，現在還來得及補 ──
  { id: 'J5.miss.010', if: has('missAny'), cam: 'deskLeft', step: '檢查程序', who: 'judge_a_plain', text: '討論結論以前，我要先提一件事。我把筆錄從頭看了一遍，程序有漏。', next: 'J5.miss.020' },
  { id: 'J5.miss.020', if: has('miss.counsel'), cam: 'deskLeft', who: 'judge_a_plain', law: ['刑訴§284'], text: '第二次開庭，辯護人還沒有到，我們就先聽檢察官說明證據了。', next: 'J5.miss.030' },
  { id: 'J5.miss.030', if: has('miss.renew'), cam: 'deskLeft', who: 'judge_a_plain', law: ['刑訴§293'], text: '兩次開庭隔了二十一天，沒有更新審判程序。', next: 'J5.miss.040' },
  { id: 'J5.miss.040', if: has('miss.calls'), cam: 'deskLeft', who: 'judge_a_plain', law: ['刑訴§379⑩'], text: '通聯紀錄准許調查了，在法庭上卻沒有唸。', next: 'J5.miss.050' },
  { id: 'J5.miss.050', if: has('miss.final'), cam: 'deskLeft', who: 'judge_a_plain', law: ['刑訴§290'], text: '辯論終結以前，沒有讓被告做最後陳述。', next: 'J5.miss.100' },
  { id: 'J5.miss.100', if: has('missAny'), cam: 'desk', law: ['刑訴§291'], text: '宣判的日期已經定了。你決定怎麼處理？', next: 'J5.view.010',
    choices: [
      { id: 'again', text: '再開辯論，回到法庭把漏掉的補完。', verdict: 'ok', law: ['刑訴§291'],
        why: '辯論終結以後，有必要還是可以再開辯論。現在自己補，比等上級審撤銷好。', set: [set('back', 'view')], next: 'J5.again.010' },
      { id: 'paper', text: '請雙方用書狀補充就好，照原定的日期宣判。', verdict: 'flaw', law: ['刑訴§291'],
        why: '該在法庭上做的程序，不能用書狀代替。漏掉的部分還是在，上級審看得到。', next: 'J5.miss.110' },
      { id: 'leave', text: '不影響結論，照原定的日期宣判。', verdict: 'flaw', law: ['刑訴§291'],
        why: '這幾種遺漏都是法律列出來的重大違法，不看對結論有沒有影響。還有機會補，卻放掉了。', next: 'J5.miss.110' },
    ] },
  { id: 'J5.miss.110', if: both(has('missAny'), no('back')), cam: 'deskLeft', who: 'judge_a_plain', text: '那我把話說在前面。這一點，上級審不會放過。', next: 'J5.view.010' },

  // ── 兩位的看法，然後輪到審判長 ──
  { id: 'J5.view.010', cam: 'deskRight', step: '評議：有沒有罪', set: run('score'), next: 'J5.view.020' },
  { id: 'J5.view.020', if: both(is('ye', 'guilty'), seen('E4')), cam: 'deskRight', who: 'judge_b_plain', law: ['法組§104'], text: '我認為是他。車子、血跡、帳冊，全部指向同一個人。', next: 'J5.view.022' },
  { id: 'J5.view.022', if: both(is('ye', 'guilty'), out('E4')), cam: 'deskRight', who: 'judge_b_plain', law: ['法組§104'], text: '我認為是他。沒有外套，其他的證據加起來還是指向他。', next: 'J5.view.024' },
  { id: 'J5.view.024', if: is('ye', 'not'), cam: 'deskRight', who: 'judge_b_plain', law: ['法組§104'], text: '我覺得就是他。可是要寫成判決，我找不到一項證據能證明他動手。我投無罪。', next: 'J5.view.030' },
  { id: 'J5.view.030', if: is('zhuang', 'guilty'), cam: 'deskLeft', who: 'judge_a_plain', text: '我反覆看了幾次。單獨看都有別的解釋，放在一起，就很難全部都是巧合。我認為有罪。', next: 'J5.view.032' },
  { id: 'J5.view.032', if: is('zhuang', 'not'), cam: 'deskLeft', who: 'judge_a_plain', law: ['刑訴§154Ⅱ'], text: '我投無罪。另外有人做的可能，沒有辦法排除。', next: 'J5.view.040' },
  { id: 'J5.view.040', cam: 'desk', law: ['法組§104'], text: '輪到你了。表決之前，你想對兩位說什麼？',
    choices: [
      { id: 'doubt', text: '當時廠裡有沒有別人？這個疑點，誰能排除？', verdict: 'discretion', law: ['刑訴§154Ⅱ', '刑訴§155Ⅰ'],
        why: '評議就是要把不同的看法說出來，彼此檢驗。你提出的是還沒排除的疑點。', set: [set('point', 'doubt'), ...run('point')], next: 'J5.view.050' },
      { id: 'weigh', text: '他拿走帳冊，又要證人說謊。這些怎麼解釋？', verdict: 'discretion', law: ['刑訴§155Ⅰ'],
        why: '評議就是要把不同的看法說出來，彼此檢驗。你提出的是對被告不利的事實。', set: [set('point', 'weigh'), ...run('point')], next: 'J5.view.050' },
      { id: 'none', text: '兩位說得很清楚，我沒有要補充的。', verdict: 'discretion', law: ['法組§104'],
        why: '審判長最後發言。要不要再提出問題，由你決定。', set: [set('point', 'none'), ...run('point')], next: 'J5.view.070' },
    ] },
  { id: 'J5.view.050', if: both(is('turn', 'ye'), is('point', 'doubt')), cam: 'deskRight', who: 'judge_b_plain', text: '……這樣一問，我答不出來。我改投無罪。', next: 'J5.view.052' },
  { id: 'J5.view.052', if: both(is('turn', 'ye'), is('point', 'weigh')), cam: 'deskRight', who: 'judge_b_plain', text: '你說得對。沒有做的人，不會急著要證人說謊。我改投有罪。', next: 'J5.view.054' },
  { id: 'J5.view.054', if: both(is('turn', 'zhuang'), is('point', 'doubt')), cam: 'deskLeft', who: 'judge_a_plain', text: '我剛才是想用全部的證據去蓋過這個疑點。這樣不對，我改投無罪。', next: 'J5.view.056' },
  { id: 'J5.view.056', if: both(is('turn', 'zhuang'), is('point', 'weigh')), cam: 'deskLeft', who: 'judge_a_plain', text: '這兩件事放在一起看，我沒有別的解釋了。我改投有罪。', next: 'J5.view.058' },
  { id: 'J5.view.058', if: is('turn', 'empty'), cam: 'deskRight', who: 'judge_b_plain', text: '你是說高啟仁？審理的時候沒有調查他，現在就沒有東西可以談。', next: 'J5.view.060' },
  { id: 'J5.view.060', if: is('turn', 'none'), cam: 'deskLeft', who: 'judge_a_plain', text: '這一點我想過。我的看法不變。', next: 'J5.view.070' },
  { id: 'J5.view.070', cam: 'desk', step: '表決：罪名', law: ['法組§105Ⅰ', '法組§105Ⅲ'], text: '該表決了。兩位被害人分開投票，一件一件來。', next: 'J5.vote.luo' },

  // ── 表決罪名 ──
  { id: 'J5.vote.luo', cam: 'desk', law: ['刑法§271Ⅰ', '刑法§277Ⅱ', '法組§105Ⅲ'], text: '羅永峻的部分，你投哪一種？', widget: { kind: 'vote', of: 'luo' }, choices: crimes('luo', 'J5.vote.015') },
  { id: 'J5.vote.015', cam: 'desk', board: 'luo', law: ['法組§105Ⅰ', '法組§105Ⅲ'], text: '{f.j5.say.luo}', next: 'J5.vote.020' },
  { id: 'J5.vote.020', cam: 'deskRight', who: 'judge_b_plain', text: '何素雲只有一處傷，不過也在頭部。他的部分要另外看。', next: 'J5.vote.he' },
  { id: 'J5.vote.he', cam: 'desk', law: ['刑法§271Ⅰ', '刑法§277Ⅱ', '法組§105Ⅲ'], text: '何素雲的部分，你投哪一種？', widget: { kind: 'vote', of: 'he' }, choices: crimes('he', 'J5.vote.035') },
  { id: 'J5.vote.035', cam: 'desk', board: 'he', set: run('kind'), law: ['法組§105Ⅰ', '法組§105Ⅲ'], text: '{f.j5.say.he}', next: 'J5.vote.040' },
  { id: 'J5.vote.040', if: is('kind', 'part'), cam: 'deskLeft', who: 'judge_a_plain', text: '兩個人倒在同一個地方，結論卻不一樣。理由要寫得讓人看得懂。', next: 'J5.vote.050' },
  { id: 'J5.vote.050', if: has('changed'), cam: 'deskLeft', step: '變更罪名', who: 'judge_a_plain', law: ['刑訴§95Ⅰ①', '刑訴§300'], text: '起訴的是殺人罪。要改判傷害致死，審理的時候告訴過他嗎？',
    choices: [
      { id: 'again', text: '沒有。再開辯論，先告知他，讓雙方辯論。', verdict: 'ok', law: ['刑訴§95Ⅰ①', '刑訴§291', '刑訴§300'],
        why: '罪名要變更，就要再告知一次，讓被告有機會針對新的罪名辯解。', set: [set('back', 'charge')], next: 'J5.again.010' },
      { id: 'lighter', text: '罪名變輕了，對他有利，直接改就好。', verdict: 'illegal', err: 'ERR_CHARGE_NO_NOTICE', law: ['刑訴§95Ⅰ①', '刑訴§300'],
        why: '罪名變輕，辯護的方向一樣會變。沒有告知就改判，等於突襲被告。', next: 'J5.vote.090' },
      { id: 'explain', text: '在判決書裡把理由寫清楚，就可以了。', verdict: 'illegal', err: 'ERR_CHARGE_NO_NOTICE', law: ['刑訴§95Ⅰ①', '刑訴§300'],
        why: '判決書是結果。被告要在審理的時候就知道，才有辦法為新的罪名辯解。', next: 'J5.vote.090' },
    ], next: 'J5.vote.090' },
  { id: 'J5.vote.090', cam: 'desk', branch: [{ if: is('kind', 'none'), to: 'J5.free.001' }], next: 'J5.pen.010' },

  // ── 再開辯論（從程序有漏、變更罪名兩個地方進來） ──
  { id: 'J5.again.010', cam: 'desk', set: run('reopen'), who: 'presiding', law: ['刑訴§291'], text: '請書記官通知大家。原定宣判的那一天，改成開庭。', next: 'J5.again.020' },
  { id: 'J5.again.020', fade: true, scene: 'court', cam: 'gallery', step: '再開辯論', date: '{f.j5.again} 09:30', stage: [...court, { gavel: 1 }], law: ['刑訴§291'], text: '本來是宣判的日子。你敲下法槌，宣示再開辯論。旁聽席一陣低語。', next: 'J5.again.030' },
  { id: 'J5.again.030', cam: 'defense', who: 'presiding', law: ['刑訴§293'], text: '距離上次開庭已經超過十四天，先更新審判程序。以前的筆錄，提示給雙方。', next: 'J5.again.040' },
  { id: 'J5.again.040', if: has('miss.counsel'), cam: 'screen', stage: [{ screen: 'plan' }], who: 'defender', law: ['刑訴§284'], text: '現場勘察報告，今天才有機會表示意見。後門的鎖壞了兩個星期，誰都進得去。', next: 'J5.again.050' },
  { id: 'J5.again.050', if: has('miss.calls'), cam: 'screen', stage: [{ screen: 'calls' }], who: 'presiding', law: ['刑訴§165Ⅰ'], text: '調查通聯紀錄。要旨是：案發當晚十點零二分，高啟仁的機車經過後巷。', next: 'J5.again.055' },
  { id: 'J5.again.055', if: has('miss.calls'), cam: 'defender', who: 'defender', text: '那個時候，被告還在車上和太太講電話。', next: 'J5.again.060' },
  { id: 'J5.again.060', if: { not: { flag: 'notice.lesser' } }, cam: 'defendant', set: [set('told', true)], who: 'presiding', law: ['刑訴§95Ⅰ①'], text: '本案也可能構成傷害致死罪。請被告和雙方一併辯論。', next: 'J5.again.065' },
  { id: 'J5.again.065', if: { not: { flag: 'notice.lesser' } }, cam: 'defender', who: 'defender', text: '被告沒有動手。不管是哪一個罪名，都不成立。', next: 'J5.again.070' },
  { id: 'J5.again.070', cam: 'defendant', stage: [{ screen: null }], set: run('cure'), who: 'presiding', law: ['刑訴§290'], text: '辯論終結以前，被告還有沒有最後要說的話？', next: 'J5.again.075' },
  { id: 'J5.again.075', if: has('miss.final'), cam: 'defendant', who: 'defendant', anim: { defendant: 'sad' }, text: '上次我來不及說。我沒有救他們，轉身就走。這件事，我對不起羅小姐。', next: 'J5.again.080' },
  { id: 'J5.again.080', if: no('miss.final'), cam: 'defendant', who: 'defendant', text: '該說的，我都說了。我沒有殺人。', next: 'J5.again.090' },
  { id: 'J5.again.090', cam: 'bench', who: 'presiding', anim: { defendant: 'calm' }, law: ['刑訴§311'], text: '辯論終結。本案改在{f.j5.dayText}宣判。閉庭。', next: 'J5.again.100' },
  { id: 'J5.again.100', fade: true, scene: 'office', cam: 'desk', step: '評議', date: '{f.j5.again} 14:00', stage: judges, branch: [{ if: is('back', 'charge'), to: 'J5.again.120' }], next: 'J5.again.110' },
  { id: 'J5.again.110', cam: 'deskLeft', who: 'judge_a_plain', text: '這樣就完整了。我們回到剛才的問題：他有沒有罪。', next: 'J5.view.010' },
  { id: 'J5.again.120', cam: 'deskLeft', who: 'judge_a_plain', text: '雙方都針對新的罪名說過話了。我的意見沒有改變，接著談刑度。', next: 'J5.pen.010' },

  // ── 表決刑度：每一罪分開 ──
  { id: 'J5.pen.010', if: is('zhuang', 'not'), cam: 'deskLeft', step: '評議：刑度', who: 'judge_a_plain', law: ['法組§105Ⅲ'], text: '我投的是無罪。但罪名已經決定了，刑度我還是要表示意見。', next: 'J5.pen.020' },
  { id: 'J5.pen.020', if: has('any.murder'), cam: 'deskRight', step: '評議：刑度', who: 'judge_b_plain', law: ['刑法§271Ⅰ', '刑法§57'], text: '殺人罪，死刑、無期徒刑，或十年以上。他事後還要證人說謊，我主張無期徒刑。', next: 'J5.pen.025' },
  { id: 'J5.pen.025', if: has('any.murder'), cam: 'deskLeft', step: '評議：刑度', who: 'judge_a_plain', law: ['刑法§33③', '刑法§57'], text: '他沒有前科。我主張十五年，一罪的有期徒刑最長就是十五年。', next: 'J5.pen.030' },
  { id: 'J5.pen.030', if: has('any.injury'), cam: 'deskRight', step: '評議：刑度', who: 'judge_b_plain', law: ['刑法§277Ⅱ', '刑法§57'], text: '傷害致死，無期徒刑或七年以上。人倒了他就走，我主張十四年。', next: 'J5.pen.035' },
  { id: 'J5.pen.035', if: has('any.injury'), cam: 'deskLeft', step: '評議：刑度', who: 'judge_a_plain', law: ['刑法§57'], text: '沒有預謀，也沒有前科。傷害致死的部分，我主張十年。', next: 'J5.pen.100' },
  { id: 'J5.pen.100', if: crime('luo', 'murder'), cam: 'desk', step: '表決：刑度', law: ['刑法§271Ⅰ', '刑法§33③', '刑法§57', '法組§105Ⅲ'], text: '羅永峻，殺人罪。你主張判多重？', widget: { kind: 'vote', of: 'penLuo' }, choices: pens('luo', 10, 'J5.pen.120'), next: 'J5.pen.110' },
  { id: 'J5.pen.110', if: crime('luo', 'injury'), cam: 'desk', step: '表決：刑度', law: ['刑法§277Ⅱ', '刑法§33③', '刑法§57', '法組§105Ⅲ'], text: '羅永峻，傷害致死罪。你主張判多重？', widget: { kind: 'vote', of: 'penLuo' }, choices: pens('luo', 7, 'J5.pen.120'), next: 'J5.pen.120' },
  { id: 'J5.pen.120', if: { not: crime('luo', 'none') }, cam: 'desk', board: 'penLuo', law: ['法組§105Ⅲ'], text: '{f.j5.say.penLuo}', next: 'J5.pen.200' },
  { id: 'J5.pen.200', if: crime('he', 'murder'), cam: 'desk', step: '表決：刑度', law: ['刑法§271Ⅰ', '刑法§33③', '刑法§57', '法組§105Ⅲ'], text: '何素雲，殺人罪。你主張判多重？', widget: { kind: 'vote', of: 'penHe' }, choices: pens('he', 10, 'J5.pen.220'), next: 'J5.pen.210' },
  { id: 'J5.pen.210', if: crime('he', 'injury'), cam: 'desk', step: '表決：刑度', law: ['刑法§277Ⅱ', '刑法§33③', '刑法§57', '法組§105Ⅲ'], text: '何素雲，傷害致死罪。你主張判多重？', widget: { kind: 'vote', of: 'penHe' }, choices: pens('he', 7, 'J5.pen.220'), next: 'J5.pen.220' },
  { id: 'J5.pen.220', if: { not: crime('he', 'none') }, cam: 'desk', board: 'penHe', law: ['法組§105Ⅲ'], text: '{f.j5.say.penHe}', next: 'J5.sum.010' },

  // ── 死刑：先說清楚條件，再單獨表決 ──
  { id: 'J5.death.luo', set: [set('deathFor', 'luo')], branch: [{ if: has('reasons'), to: 'J5.death.090' }], next: 'J5.death.010' },
  { id: 'J5.death.he', set: [set('deathFor', 'he')], branch: [{ if: has('reasons'), to: 'J5.death.090' }], next: 'J5.death.010' },
  { id: 'J5.death.010', cam: 'deskLeft', step: '死刑的條件', who: 'judge_a_plain', law: ['憲判8'], text: '死刑，憲法法庭定了很嚴格的條件，缺一項都不行。請你一項一項說。', next: 'J5.death.020' },
  { id: 'J5.death.020', cam: 'desk', law: ['憲判8'], text: '要判死刑，哪些條件必須全部具備？',
    widget: { kind: 'cards', done: '就這幾項', cards: [
      { id: 'intent', text: '直接故意殺人，而且人已經死亡' }, { id: 'worst', text: '動機、手段、結果合起來，情節最嚴重' }, { id: 'counsel', text: '從偵查到審判，都有辯護人協助' },
      { id: 'mind', text: '精神狀態調查過，責任能力沒有顯著減低' }, { id: 'all', text: '三位法官一致同意' },
      { id: 'ask', text: '檢察官求處死刑' }, { id: 'public', text: '社會高度關注' }, { id: 'deny', text: '被告始終不認罪' } ],
      rules: [{ has: ['ask', 'public', 'deny'], to: 'stray' }, { lacks: ['intent', 'worst', 'counsel', 'mind', 'all'], to: 'short' }, { to: 'full' }] },
    choices: [
      { id: 'full', text: '說明死刑的條件。', verdict: 'ok', law: ['憲判8'],
        why: '這幾項都具備，才可能判死刑。兩條人命算不算情節最嚴重，實務上還有爭議。', set: [set('reasons', 'full'), ...run('death')], next: 'J5.death.030' },
      { id: 'short', text: '說明死刑的條件。', verdict: 'flaw', law: ['憲判8'],
        why: '故意的種類、情節最嚴重、辯護人、精神狀態、法官一致同意，每一項都要具備。漏掉一項，就不能判死刑。', set: [set('reasons', 'short'), ...run('death')], next: 'J5.death.030' },
      { id: 'stray', text: '說明死刑的條件。', verdict: 'flaw', law: ['憲判8'],
        why: '求刑、社會關注、不認罪，都不是死刑的條件。把它們放進來，等於用別的理由決定一個人的生死。', set: [set('reasons', 'stray'), ...run('death')], next: 'J5.death.030' },
    ] },
  { id: 'J5.death.030', if: is('deathNo', 'doubt'), cam: 'deskLeft', who: 'judge_a_plain', text: '他有沒有做，我都還有懷疑。死刑，我不可能同意。', next: 'J5.death.032' },
  { id: 'J5.death.032', if: is('deathNo', 'counsel'), cam: 'deskLeft', who: 'judge_a_plain', text: '警詢的時候沒有辯護人，那份筆錄我們卻用了。光是這一點，就不能判死刑。', next: 'J5.death.034' },
  { id: 'J5.death.034', if: is('deathNo', 'mind'), cam: 'deskRight', who: 'judge_b_plain', text: '精神鑑定是我們駁回的。他當時的狀態，卷裡沒有答案。死刑，我不同意。', next: 'J5.death.036' },
  { id: 'J5.death.036', if: is('deathNo', 'thin'), cam: 'deskLeft', who: 'judge_a_plain', text: '有沒有預謀，證據不夠。我不能說，這是情節最嚴重的案件。', next: 'J5.death.038' },
  { id: 'J5.death.038', if: is('deathNo', 'talk'), cam: 'deskLeft', who: 'judge_a_plain', text: '條件沒有說清楚，就要決定一個人的生死？我不同意。', next: 'J5.death.040' },
  { id: 'J5.death.040', if: has('death'), cam: 'deskRight', who: 'judge_b_plain', text: '每一項我都想過了。……我同意。', next: 'J5.death.042' },
  { id: 'J5.death.042', if: has('death'), cam: 'deskLeft', text: '莊惟中很久沒有說話。最後，他點了頭。', anim: { judge_a_plain: 'nod' }, next: 'J5.death.050' },
  { id: 'J5.death.050', if: has('death'), cam: 'desk', board: 'death', law: ['憲判8'], text: '三個人都同意。這一罪，判處死刑。', next: 'J5.death.055' },
  { id: 'J5.death.055', if: no('death'), cam: 'desk', board: 'death', law: ['憲判8', '法組§105Ⅲ'], text: '沒有一致同意，不能判死刑。你的這一票，算進次重的意見。', next: 'J5.death.100' },
  { id: 'J5.death.090', if: no('death'), cam: 'deskLeft', who: 'judge_a_plain', text: '死刑剛才表決過了，沒有一致同意。這一票，一樣算進次重的意見。', next: 'J5.death.100' },
  { id: 'J5.death.100', branch: [{ if: is('deathFor', 'luo'), to: 'J5.death.110' }], next: 'J5.death.120' },
  { id: 'J5.death.110', set: run('pen.luo'), next: 'J5.pen.120' },
  { id: 'J5.death.120', set: run('pen.he'), next: 'J5.pen.220' },

  // ── 定應執行刑 ──
  { id: 'J5.sum.010', set: run('range'), next: 'J5.sum.020' },
  { id: 'J5.sum.020', if: is('sum', 'death'), cam: 'desk', step: '應執行的刑', law: ['刑法§51①', '刑法§51②'], text: '兩罪裡有死刑，合起來就只執行死刑。', next: 'J5.sum.022' },
  { id: 'J5.sum.022', if: is('sum', 'life'), cam: 'desk', step: '應執行的刑', law: ['刑法§51③', '刑法§51④'], text: '兩罪裡有無期徒刑，合起來就只執行無期徒刑。', next: 'J5.sum.030' },
  { id: 'J5.sum.030', if: is('sum', 'years'), cam: 'desk', step: '應執行的刑', law: ['刑法§50Ⅰ', '刑法§51⑤'], text: '兩罪合併，要在{f.j5.low}年到{f.j5.high}年之間，決定應執行的刑。你主張幾年？', widget: { kind: 'vote', of: 'total' }, choices: sums, next: 'J5.sum.040' },
  { id: 'J5.sum.040', if: is('sum', 'years'), cam: 'desk', board: 'total', law: ['刑法§51⑤', '法組§105Ⅲ'], text: '{f.j5.say.total}', next: 'J5.write.010' },

  // ── 寫判決（有罪） ──
  { id: 'J5.write.010', fade: true, scene: 'office', cam: 'deskTop', light: 'night', step: '寫判決', date: '{f.j5.write} 21:30', stage: [{ clear: true }, { lay: 'draft', at: 'desk' }], set: run('paper'), law: ['刑訴§308', '刑訴§310'], text: '離宣判還有一個星期。辦公室只剩下你，桌上是判決書的草稿。', next: 'J5.write.020' },
  { id: 'J5.write.020', if: has('minor'), cam: 'desk', law: ['法組§103', '法組§105Ⅰ'], text: '評議的結果，和你投的不完全一樣。判決書要怎麼寫？', next: 'J5.write.100',
    choices: [
      { id: 'most', text: '照評議的結果寫，把多數意見的理由寫完整。', verdict: 'ok', law: ['法組§105Ⅰ'],
        why: '判決是合議庭的決定，不是審判長個人的。少數意見留在評議簿。', next: 'J5.write.100' },
      { id: 'note', text: '照多數意見寫，最後註明審判長反對。', verdict: 'flaw', law: ['法組§103', '法組§106Ⅰ'],
        why: '誰投了什麼票，在判決確定以前要保密。寫進判決書，等於自己公開。', next: 'J5.write.030' },
      { id: 'mine', text: '照自己的意見寫。', verdict: 'illegal', err: 'ERR_DELIB_MAJORITY', law: ['法組§105Ⅰ'],
        why: '評議用過半數決定。審判長的票和其他人一樣，只有一票。', next: 'J5.write.030' },
    ] },
  { id: 'J5.write.030', cam: 'deskTop', stage: [{ lay: 'returned', at: 'desk' }], law: ['刑訴§51Ⅱ'], text: '隔天，草稿回到你桌上。莊惟中在旁邊寫：「評議不是這樣決定的，我不能簽名。」', next: 'J5.write.035' },
  { id: 'J5.write.035', cam: 'deskTop', stage: [{ lay: 'draft', at: 'desk' }], text: '你把那一段刪掉，照評議的結果重寫。', next: 'J5.write.100' },
  { id: 'J5.write.100', cam: 'desk', law: ['刑訴§155Ⅱ', '刑訴§310①'], text: '認定他有罪，要寫出是靠哪些證據。你勾選哪幾項？',
    widget: { kind: 'cards', done: '寫進判決', cards: [
      { id: 'car', text: '巷口監視器的錄影' }, { id: 'coat', text: '外套和袖口的血跡' }, { id: 'ledger', text: '帳冊影本和他傳的訊息' }, { id: 'body', text: '解剖鑑定，法醫師的說明' },
      { id: 'ruan', text: '阮氏秋的證詞' }, { id: 'cai', text: '蔡萬壽在法庭上的證詞' }, { id: 'police', text: '他在警局說的「我有動手」' }, { id: 'caiPaper', text: '蔡萬壽的警詢筆錄' }, { id: 'silent', text: '他在法庭上保持緘默' } ],
      rules: [{ has: ['police', 'caiPaper'], to: 'bad' }, { if: out('E4'), has: ['coat'], to: 'bad' }, { if: { eq: ['f.j3.oath', 'none'] }, has: ['ruan'], to: 'bad' }, { if: any({ eq: ['f.j4.fangOath', 'none'] }, { not: { flag: 'f.j2.fang' } }), has: ['body'], to: 'bad' },
        { has: ['silent'], to: 'silent' }, { fewer: [3, ['car', 'coat', 'ledger', 'body', 'ruan', 'cai']], to: 'few' }, { to: 'fine' }] },
    choices: [
      { id: 'fine', text: '寫出認定有罪的證據。', verdict: 'ok', law: ['刑訴§155Ⅱ', '刑訴§310①'],
        why: '每一項都有證據能力，也在法庭上調查過。判決只能靠這樣的證據。', set: [set('basis', 'fine')], next: 'J5.write.200' },
      { id: 'few', text: '寫出認定有罪的證據。', verdict: 'flaw', law: ['刑訴§310①'],
        why: '只寫一兩項，看不出你們怎麼得出有罪的結論。認定事實用到的證據，都要寫出來。', set: [set('basis', 'few')], next: 'J5.write.200' },
      { id: 'bad', text: '寫出認定有罪的證據。', verdict: 'illegal', err: 'ERR_INADMISSIBLE_BASIS', law: ['刑訴§155Ⅱ'],
        why: '裡面有不能當證據的東西，例如違法取得、沒有具結，或只有書面。這樣的證據不能拿來認定事實。', set: [set('basis', 'bad')], next: 'J5.write.200' },
      { id: 'silent', text: '寫出認定有罪的證據。', verdict: 'illegal', err: 'ERR_SILENCE_INFERENCE', law: ['刑訴§156Ⅳ'],
        why: '保持緘默是被告的權利。不能因為他不說話，就推論他有罪。', set: [set('basis', 'silent')], next: 'J5.write.200' },
    ] },
  { id: 'J5.write.200', cam: 'desk', law: ['刑訴§310②'], text: '對他有利的說法，要怎麼寫？', widget: { kind: 'warrant', form: paper },
    choices: [
      { id: 'each', text: '一項一項寫：為什麼還不足以推翻有罪的認定。', verdict: 'ok', law: ['刑訴§310②'],
        why: '有利被告的證據不採，就要說明理由。這樣被告和上級審才知道你們想過什麼。', next: 'J5.write.210' },
      { id: 'brief', text: '寫一句：「被告所辯，顯不可採。」', verdict: 'flaw', law: ['刑訴§310②'],
        why: '有結論，沒有理由。看的人不知道他的說法是哪裡不可採。', next: 'J5.write.210' },
      { id: 'skip', text: '不用寫。理由夠多了，不要自找麻煩。', verdict: 'illegal', err: 'ERR_REASON_CONTRADICTION', law: ['刑訴§310②', '刑訴§379⑭'],
        why: '有利被告的證據不採，卻沒有說明，就是判決不載理由，當然違背法令。', next: 'J5.write.210' },
    ] },
  { id: 'J5.write.210', if: { not: is('heavy', 'years') }, cam: 'desk', law: ['刑法§37Ⅰ', '刑法§37Ⅲ'], text: '褫奪公權，要怎麼寫？', widget: { kind: 'warrant', form: paper }, next: 'J5.write.220',
    choices: [
      { id: 'whole', text: '宣告褫奪公權終身。', verdict: 'ok', law: ['刑法§37Ⅰ', '刑法§37Ⅲ'],
        why: '宣告死刑或無期徒刑，就要一併宣告褫奪公權終身。', set: [set('rights', 'whole'), ...run('paper')], next: 'J5.write.230' },
      { id: 'ten', text: '宣告褫奪公權十年。', verdict: 'flaw', law: ['刑法§37Ⅰ', '刑法§37Ⅱ'],
        why: '一年以上、十年以下，是有期徒刑才用的。死刑和無期徒刑，一律是終身。', set: [set('rights', 'ten'), ...run('paper')], next: 'J5.write.230' },
      { id: 'skip', text: '刑已經夠重了，不用寫。', verdict: 'flaw', law: ['刑法§37Ⅰ', '刑法§37Ⅲ'],
        why: '宣告死刑或無期徒刑，就要一併宣告褫奪公權終身，沒有選擇。', set: [set('rights', 'skip'), ...run('paper')], next: 'J5.write.230' },
    ] },
  { id: 'J5.write.220', if: is('heavy', 'years'), cam: 'desk', law: ['刑法§37Ⅱ', '刑法§37Ⅲ'], text: '褫奪公權，要怎麼寫？', widget: { kind: 'warrant', form: paper }, next: 'J5.write.230',
    choices: [
      { id: 'some', text: '認為有必要，宣告褫奪公權八年。', verdict: 'discretion', law: ['刑法§37Ⅱ'],
        why: '一年以上的有期徒刑，依犯罪的性質認為有必要，才宣告一年以上、十年以下。', set: [set('rights', 'some'), ...run('paper')], next: 'J5.write.230' },
      { id: 'none', text: '認為沒有必要，不宣告。', verdict: 'discretion', law: ['刑法§37Ⅱ'],
        why: '一年以上的有期徒刑，依犯罪的性質認為有必要，才宣告一年以上、十年以下。', set: [set('rights', 'none'), ...run('paper')], next: 'J5.write.230' },
      { id: 'over', text: '兩條人命，宣告褫奪公權終身。', verdict: 'flaw', law: ['刑法§37Ⅰ', '刑法§37Ⅱ'],
        why: '褫奪公權終身，只能用在死刑和無期徒刑。有期徒刑最長是十年。', set: [set('rights', 'over'), ...run('paper')], next: 'J5.write.230' },
    ] },
  { id: 'J5.write.230', cam: 'desk', law: ['刑法§38Ⅱ', '刑法§38Ⅲ'], text: '沒收，要怎麼寫？', widget: { kind: 'warrant', form: paper }, next: 'J5.write.240',
    choices: [
      { id: 'no', text: '都不沒收，並寫明理由。', verdict: 'ok', law: ['刑法§38Ⅱ', '刑法§38Ⅲ'],
        why: '扳手是公司的，不是他的。外套是證據，不是拿來犯罪的工具。', set: [set('forfeit', 'no'), ...run('paper')], next: 'J5.write.240' },
      { id: 'wrench', text: '扳手是凶器，沒收。', verdict: 'flaw', law: ['刑法§38Ⅱ', '刑法§38Ⅲ'],
        why: '犯罪用的東西，要屬於犯罪的人才能沒收。扳手是公司的，公司也沒有不正當地提供給他。', set: [set('forfeit', 'wrench'), ...run('paper')], next: 'J5.write.240' },
      { id: 'coat', text: '外套上有血，沒收。', verdict: 'flaw', law: ['刑法§38Ⅱ'],
        why: '外套是證據，不是供犯罪所用的東西。上面有血，不等於可以沒收。', set: [set('forfeit', 'coat'), ...run('paper')], next: 'J5.write.240' },
    ] },
  { id: 'J5.write.240', if: is('heavy', 'death'), cam: 'desk', law: ['憲判8', '刑法§13Ⅰ', '刑法§13Ⅱ'], text: '故意的種類，要怎麼寫？', widget: { kind: 'warrant', form: paper }, next: 'J5.write.250',
    choices: [
      { id: 'direct', text: '他明知會死，還有意打下去，是直接故意。', verdict: 'ok', law: ['刑法§13Ⅰ', '憲判8'],
        why: '死刑只能用在直接故意、概括故意或擇一故意的殺人，判決書要說明是哪一種。', next: 'J5.write.250' },
      { id: 'maybe', text: '他想到可能會死，卻不在乎，是未必故意。', verdict: 'illegal', err: 'ERR_DEATH_INTENT', law: ['刑法§13Ⅱ', '憲判8'],
        why: '未必故意的殺人，不能判死刑。', next: 'J5.write.250' },
      { id: 'blank', text: '寫「有殺人的故意」就好，不用分種類。', verdict: 'illegal', err: 'ERR_DEATH_INTENT', law: ['憲判8'],
        why: '不同種類的故意，能不能判死刑並不一樣。沒有寫清楚，看不出合不合乎條件。', next: 'J5.write.250' },
    ] },
  { id: 'J5.write.250', if: is('heavy', 'death'), cam: 'desk', law: ['憲判8'], text: '「情節最嚴重」的理由，要怎麼寫？', widget: { kind: 'warrant', form: paper }, next: 'J5.write.300',
    choices: [
      { id: 'three', text: '動機、手段、結果，三方面都寫清楚。', verdict: 'ok', law: ['憲判8'],
        why: '情節是不是最嚴重，要綜合動機、手段和結果判斷，判決書要逐一說明。', next: 'J5.write.300' },
      { id: 'two', text: '死了兩個人，這就夠嚴重了。', verdict: 'illegal', err: 'ERR_DEATH_GRAVITY', law: ['憲判8'],
        why: '只看結果，沒有說明動機和手段。人數不能單獨決定死刑。', next: 'J5.write.300' },
      { id: 'public', text: '全國都在看，不判死刑沒辦法交代。', verdict: 'illegal', err: 'ERR_DEATH_GRAVITY', law: ['憲判8'],
        why: '社會關注不是犯罪的情節。用它當理由，等於沒有說明為什麼是最嚴重的案件。', next: 'J5.write.300' },
    ] },
  { id: 'J5.write.300', cam: 'desk', law: ['刑法§57', '刑訴§310③'], text: '最後是量刑的理由。你要寫哪些？至少寫三項。',
    widget: { kind: 'cards', done: '寫進判決', cards: [
      { id: 'motive', text: '犯罪的動機和目的' }, { id: 'means', text: '犯罪的手段' }, { id: 'bond', text: '和被害人是多年的合夥人' }, { id: 'harm', text: '女兒同時失去父母' },
      { id: 'life', text: '沒有前科，生活和身心的狀況' }, { id: 'after', text: '事後要求證人說謊' }, { id: 'deny', text: '不肯認罪，態度不佳' }, { id: 'quiet', text: '在法庭上不肯說話' } ],
      rules: [{ has: ['deny', 'quiet'], to: 'punish' }, { fewer: [3, ['motive', 'means', 'bond', 'harm', 'life', 'after']], to: 'few' }, { to: 'fine' }] },
    choices: [
      { id: 'fine', text: '寫出量刑的理由。', verdict: 'ok', law: ['刑法§57', '刑訴§310③'],
        why: '刑法第 57 條列了十款，要寫出你們考慮了什麼。有利和不利的都要寫。', set: [set('scale', 'fine')], next: 'J5.write.400' },
      { id: 'few', text: '寫出量刑的理由。', verdict: 'flaw', law: ['刑法§57', '刑訴§310③'],
        why: '只寫一兩項，看不出為什麼是這個刑度。刑法第 57 條要求審酌一切情狀。', set: [set('scale', 'few')], next: 'J5.write.400' },
      { id: 'punish', text: '寫出量刑的理由。', verdict: 'flaw', law: ['刑法§57⑩', '刑訴§156Ⅳ'],
        why: '否認和緘默都是被告的權利。拿來加重他的刑，等於處罰他為自己辯護。', set: [set('scale', 'punish')], next: 'J5.write.400' },
    ] },
  { id: 'J5.write.400', cam: 'deskTop', law: ['刑訴§51Ⅱ'], text: '凌晨一點，你寫完最後一行。明天請兩位看過，三個人一起簽名。', next: 'J5.say.010' },

  // ── 寫判決（無罪） ──
  { id: 'J5.free.001', fade: true, scene: 'office', cam: 'deskTop', light: 'night', step: '寫判決', date: '{f.j5.write} 21:30', stage: [{ clear: true }, { lay: 'draft', at: 'desk' }], set: run('paper'), law: ['刑訴§301Ⅰ', '刑訴§308'], text: '離宣判還有一個星期。辦公室只剩下你，桌上是判決書的草稿。', next: 'J5.free.005' },
  { id: 'J5.free.005', if: has('minor'), cam: 'desk', law: ['法組§105Ⅰ'], text: '你投的是有罪。可是判決是合議庭的決定，理由要照多數意見寫。', next: 'J5.free.010' },
  { id: 'J5.free.010', cam: 'desk', law: ['刑訴§154Ⅱ', '刑訴§301Ⅰ'], text: '判無罪的理由，要怎麼寫？', widget: { kind: 'warrant', form: free },
    choices: [
      { id: 'burden', text: '檢察官的證據，還不能讓人沒有合理的懷疑。', verdict: 'ok', law: ['刑訴§154Ⅱ', '刑訴§161Ⅰ', '刑訴§301Ⅰ'],
        why: '檢察官要負責證明有罪。不能證明，就要判無罪，不需要證明他清白。', next: 'J5.free.020' },
      { id: 'trust', text: '法院相信他沒有殺人。', verdict: 'flaw', law: ['刑訴§154Ⅱ', '刑訴§301Ⅰ'],
        why: '無罪判決說的是證據不夠，不是法院知道他沒有做。', next: 'J5.free.020' },
      { id: 'other', text: '兇手應該是高啟仁。', verdict: 'flaw', law: ['刑訴§154Ⅰ', '刑訴§301Ⅰ'],
        why: '高啟仁沒有被起訴，也沒有機會為自己辯解。判決不能替他定罪。', next: 'J5.free.020' },
    ] },
  { id: 'J5.free.020', cam: 'desk', law: ['刑訴§316'], text: '他還在押。宣判無罪之後，要怎麼處理？', widget: { kind: 'warrant', form: free },
    choices: [
      { id: 'free', text: '視為撤銷羈押，當庭釋放。', verdict: 'ok', law: ['刑訴§316'],
        why: '判了無罪，羈押就視為撤銷，不必等判決確定。', set: [set('custody', 'free')], next: 'J5.free.030' },
      { id: 'bail', text: '不再關他，但命他具保，限制住居。', verdict: 'discretion', law: ['刑訴§316'],
        why: '羈押視為撤銷以後，上訴期間內還是可以命他具保或限制住居。要不要這樣做，由法院判斷。', set: [set('custody', 'bail')], next: 'J5.free.030' },
      { id: 'keep', text: '檢察官一定會上訴，先繼續關著。', verdict: 'flaw', law: ['刑訴§316'],
        why: '原則上要放人。只有不能具保，又有必要的時候，才可以繼續羈押，檢察官會不會上訴不是理由。', set: [set('custody', 'keep')], next: 'J5.free.025' },
    ] },
  { id: 'J5.free.025', cam: 'desk', text: '隔天，葉沛琪在旁邊寫：「還沒問過他能不能具保。」你改成當庭釋放。', set: [set('custody', 'free')], next: 'J5.free.030' },
  { id: 'J5.free.030', cam: 'desk', law: ['刑訴§51Ⅱ'], text: '你寫完最後一行。這份判決，羅以恩也會看到。你把理由又改了一遍，改到他看得懂。', next: 'J5.say.010' },

  // ── 宣判 ──
  { id: 'J5.say.010', fade: true, scene: 'court', cam: 'gallery', light: 'day', step: '宣判', date: '{f.j5.day} 10:00', stage: [...court, { all: 'stand' }], law: ['法組§84Ⅳ'], text: '宣判的日子。「起立！」法庭裡的人都站了起來。記者的筆，已經停在紙上。', next: 'J5.say.020' },
  { id: 'J5.say.020', cam: 'benchTop', stage: [{ lay: 'judgment', at: 'bench' }], text: '書記官把判決書放在你面前，三個人都簽了名。你要怎麼宣示？',
    choices: [
      { id: 'full', text: '朗讀主文，說明意思，再說理由的重點。', verdict: 'ok', law: ['刑訴§225Ⅰ'],
        why: '宣示判決要朗讀主文，說明它的意義，並告訴大家理由的重點。', set: [set('how', 'full')], next: 'J5.say.030' },
      { id: 'main', text: '只唸主文，理由請大家看判決書。', verdict: 'flaw', law: ['刑訴§225Ⅰ'],
        why: '主文的用語一般人不一定懂。說明意義、告知理由的重點，都是法律要求的。', set: [set('how', 'main')], next: 'J5.say.030' },
      { id: 'why', text: '先說完全部的理由，最後才唸主文。', verdict: 'discretion', law: ['刑訴§225Ⅰ'],
        why: '法律要求朗讀主文、說明意義、告知理由的重點，沒有規定先後。先說理由，在場的人會等得很煎熬。', set: [set('how', 'why')], next: 'J5.say.030' },
    ] },
  // 先說理由
  { id: 'J5.say.030', if: both(is('how', 'why'), has('guilty')), cam: 'defense', who: 'presiding', text: '被告在案發的時間到過現場，拿走帳冊，沒有報警，事後還要證人說謊。', next: 'J5.say.032' },
  { id: 'J5.say.032', if: both(is('how', 'why'), no('guilty')), cam: 'defense', who: 'presiding', text: '沒有人看到被告動手。當天晚上，後門也不是只有他能進去。', next: 'J5.say.034' },
  { id: 'J5.say.034', if: is('how', 'why'), cam: 'victim', text: '每一個人都在等最後那一句。羅以恩站得很直，沒有動。', next: 'J5.say.040' },
  // 主文
  { id: 'J5.say.040', cam: 'defendant', step: '宣示主文', who: 'presiding', law: ['刑訴§224Ⅰ', '刑訴§309'], text: '主文：{f.j5.main.a}', next: 'J5.say.042' },
  { id: 'J5.say.042', if: has('main.b'), cam: 'defendant', who: 'presiding', text: '{f.j5.main.b}', next: 'J5.say.044' },
  { id: 'J5.say.044', if: has('main.c'), cam: 'defendant', who: 'presiding', text: '{f.j5.main.c}', next: 'J5.say.050' },
  // 說明意思、理由的重點
  { id: 'J5.say.050', if: both({ not: is('how', 'main') }, is('kind', 'murder')), cam: 'defense', who: 'presiding', law: ['刑訴§225Ⅰ'], text: '意思是：法院認為證據足夠，羅永峻、何素雲都是被告殺害的。', next: 'J5.say.051' },
  { id: 'J5.say.051', if: both({ not: is('how', 'main') }, is('kind', 'injury')), cam: 'defense', who: 'presiding', law: ['刑訴§225Ⅰ'], text: '意思是：法院認為是被告動手，害兩個人死亡，但是不能證明他有意殺人。', next: 'J5.say.052' },
  { id: 'J5.say.052', if: both({ not: is('how', 'main') }, is('kind', 'mixed')), cam: 'defense', who: 'presiding', law: ['刑訴§225Ⅰ'], text: '意思是：兩個人的死都是被告造成的，但是只有其中一個，能證明他有意殺人。', next: 'J5.say.053' },
  { id: 'J5.say.053', if: both({ not: is('how', 'main') }, is('kind', 'part')), cam: 'defense', who: 'presiding', law: ['刑訴§225Ⅰ'], text: '意思是：其中一位被害人的部分，證據足夠；另一位的部分，證據還不夠。', next: 'J5.say.054' },
  { id: 'J5.say.054', if: both({ not: is('how', 'main') }, is('kind', 'none')), cam: 'defense', who: 'presiding', law: ['刑訴§225Ⅰ'], text: '意思是：證據還不足以證明是被告做的。這不等於法院說他一定沒有做。', next: 'J5.say.060' },
  { id: 'J5.say.060', if: both(is('how', 'full'), has('guilty')), cam: 'prosecutor', who: 'presiding', text: '理由的重點是：他到過現場，拿走帳冊，沒有報警，事後還要證人說謊。', next: 'J5.say.062' },
  { id: 'J5.say.062', if: both(is('how', 'full'), no('guilty')), cam: 'prosecutor', who: 'presiding', text: '理由的重點是：沒有人看到他動手，後門那天晚上誰都進得去。', next: 'J5.say.064' },
  { id: 'J5.say.064', if: is('how', 'main'), cam: 'victim', who: 'daughter', text: '……所以呢？那天晚上到底發生了什麼事？', next: 'J5.say.066' },
  { id: 'J5.say.066', if: is('how', 'main'), cam: 'prosecutor', text: '梁書瑜低聲請他回去看判決書。他要的答案，今天沒有人說給他聽。', next: 'J5.say.070' },
  // 反應
  { id: 'J5.say.070', if: has('guilty'), cam: 'defendant', text: '沈柏舟低著頭，一動也不動。', next: 'J5.say.072' },
  { id: 'J5.say.072', if: no('guilty'), cam: 'defendant', text: '沈柏舟抬起頭，像是沒有聽懂那兩個字。溫若瑾輕輕按住他的手臂。', next: 'J5.say.074' },
  { id: 'J5.say.074', if: both(has('guilty'), { not: is('how', 'main') }), cam: 'victim', text: '羅以恩深深吸了一口氣。他沒有哭，也沒有笑。', next: 'J5.say.076' },
  { id: 'J5.say.076', if: both(no('guilty'), { not: is('how', 'main') }), cam: 'victim', who: 'daughter', text: '那……是誰做的？', next: 'J5.say.078' },
  { id: 'J5.say.078', if: both(no('guilty'), { not: is('how', 'main') }), cam: 'gallery', text: '沒有人能回答他。', next: 'J5.say.080' },
  { id: 'J5.say.080', cam: 'clerk', step: '告知上訴', text: '宣判到最後，還有一件事要告訴當事人。你怎麼說？',
    choices: [
      { id: 'right', text: '收到判決書後二十日內，可以向本院提出上訴狀。', verdict: 'ok', law: ['刑訴§314Ⅰ', '刑訴§349', '刑訴§350Ⅰ'],
        why: '上訴的期間，和上訴狀要交給哪個法院，宣示時都要告知。上訴狀交給原來的法院，再送到高等法院。', next: 'J5.say.090' },
      { id: 'short', text: '不服的話，十天內向高等法院上訴。', verdict: 'flaw', law: ['刑訴§314Ⅰ', '刑訴§349', '刑訴§350Ⅰ'],
        why: '上訴期間是二十日，從收到判決書起算，上訴狀交給原來的法院。說錯了，當事人可能就錯過期間。', next: 'J5.say.082' },
      { id: 'skip', text: '有律師在，不用特別說明。', verdict: 'flaw', law: ['刑訴§314Ⅰ'],
        why: '可以上訴的判決，宣示時要一併告知上訴期間和提出上訴狀的法院，有沒有律師都一樣。', next: 'J5.say.082' },
    ] },
  { id: 'J5.say.082', cam: 'benchTop', stage: [{ lay: 'noteAppeal', at: 'slip' }], text: '葉沛琪把一張紙條推過來：「二十日，向本院提出。」你照著補充說明。', next: 'J5.say.090' },
  { id: 'J5.say.090', if: is('heavy', 'death'), cam: 'defender', who: 'presiding', law: ['刑訴§344Ⅴ', '刑訴§344Ⅵ'], text: '本案宣告死刑。不必等被告上訴，本院會依職權送高等法院審判。', next: 'J5.say.100' },
  { id: 'J5.say.100', cam: 'bench', step: '閉庭', who: 'presiding', stage: [{ all: 'sit' }, { gavel: 1 }, { lay: null, at: 'slip' }], law: ['法槌使用要點一'], text: '宣判完畢，閉庭。', next: 'J5.say.110' },
  { id: 'J5.say.110', if: has('guilty'), cam: 'bench', stage: [{ exit: 'bailiff', door: 'custody' }, { exit: 'defendant', door: 'custody' }], text: '沈柏舟跟著法警走進在押通道。門關上以前，他沒有回頭。', next: 'J5.say.112' },
  { id: 'J5.say.112', if: both(no('guilty'), is('custody', 'free')), cam: 'defendant', law: ['刑訴§316'], text: '法警往後退了一步，沒有再碰他。沈柏舟坐在位子上，不知道該不該站起來。', next: 'J5.say.114' },
  { id: 'J5.say.114', if: both(no('guilty'), is('custody', 'bail')), cam: 'defendant', stage: [{ lay: 'bail', at: 'defendant' }], law: ['刑訴§316'], text: '書記官拿來具保的文件。沈柏舟簽了名，今天晚上可以回家。', next: 'J5.up.010' },

  // ── 上級審 ──
  { id: 'J5.up.010', fade: true, scene: 'office', cam: 'deskLeft', step: '高等法院', date: '2027-12-17 15:00', stage: [{ clear: true }, { put: 'clerk_plain', seat: 'deskLeft' }, { hold: 'paper', who: 'clerk_plain' }], set: run('appeal'), text: '半年後的下午，書記官拿著一份判決書走進來。', next: 'J5.up.020' },
  { id: 'J5.up.020', if: both(has('guilty'), { not: is('heavy', 'death') }), cam: 'deskLeft', who: 'clerk_plain', law: ['刑訴§361Ⅰ', '刑訴§366'], text: '審判長，沈柏舟上訴的那一件，高等法院判了。', next: 'J5.up.022' },
  { id: 'J5.up.022', if: is('heavy', 'death'), cam: 'deskLeft', who: 'clerk_plain', law: ['刑訴§344Ⅴ', '刑訴§361Ⅰ'], text: '審判長，依職權送上去的那一件死刑案，高等法院判了。', next: 'J5.up.024' },
  { id: 'J5.up.024', if: no('guilty'), cam: 'deskLeft', who: 'clerk_plain', law: ['刑訴§344Ⅰ', '刑訴§361Ⅰ'], text: '審判長，沈柏舟那一件，檢察官上訴了。高等法院今天判了。', next: 'J5.up.030' },
  { id: 'J5.up.030', cam: 'deskTop', stage: [{ hold: null, who: 'clerk_plain' }, { lay: 'appeal', at: 'desk' }], law: ['刑訴§368', '刑訴§369Ⅰ'], text: '{f.j5.up.result}', next: 'J5.up.040' },
  { id: 'J5.up.040', cam: 'deskTop', text: '理由寫著：{f.j5.up.why}', next: 'J5.up.050' },
  { id: 'J5.up.050', if: has('up.death'), fade: true, cam: 'deskTop', stage: [{ lay: 'appeal', at: 'desk' }], step: '最高法院', date: '2028-06-16 15:00', law: ['刑訴§389Ⅰ', '憲判8'], text: '又過了半年。最高法院開庭辯論以後，駁回上訴，判決確定。', next: 'J5.up.055' },
  { id: 'J5.up.055', if: has('up.death'), cam: 'desk', law: ['刑訴§460', '刑訴§461'], text: '案件送到法務部。沈柏舟在看守所，等待執行。你記得他走進在押通道的背影。', next: 'J5.up.090' },
  { id: 'J5.up.090', cam: 'deskTop', stage: [{ remove: 'clerk_plain' }, { lay: 'caseFile', at: 'desk' }], fade: true, text: '你合上卷宗。那天晚上在印刷廠裡發生的事，只有在場的人知道。', next: 'END' },
], [
  ['J5.talk.020', happened.open, '他的外套，右邊袖口有血。第一次鑑定說和羅永峻相符，第二次沒有結論。'],
  ['J5.talk.022', happened.open, '他說是去扶人的時候沾到的。就算是羅永峻的血，也看不出是怎麼沾上去的。'],
  ['J5.talk.040', happened.row, '帳冊上寫他還過四十萬元，剩下的還是說不清楚。當天下午還傳那種訊息，他有動機。'],
  ['J5.talk.055', happened.blur, '蔡萬壽連是哪一天都不敢保證。辯護人想問他看得清不清楚，被我們擋下來了。'],
  ['J5.talk.064', happened.heard, '高啟仁沒有來作證。許春滿只聽到機車，沒有看到人。猜的，不能寫進判決。'],
]);

const ALL: RoleId[] = ['presiding', 'judge_a', 'judge_b'];
export const docs: Doc[] = [...before,
  { id: 'j5.vote', title: '評議簿（節本，判決確定前保密）', for: ALL, if: has('kind'), mark: '不得公開',
    body: ['{f.j5.say.luo}', '{f.j5.say.he}', { if: has('say.penLuo'), text: '{f.j5.say.penLuo}' }, { if: has('say.penHe'), text: '{f.j5.say.penHe}' }, { if: has('say.total'), text: '{f.j5.say.total}' }] },
  { id: 'j5.again', title: '審判筆錄：再開辯論（節本）', for: ALL, if: has('cured'),
    body: ['更新審判程序。', { if: has('miss.counsel'), text: '辯護人就現場勘察報告表示意見。' }, { if: has('miss.calls'), text: '調查通聯紀錄：案發當晚 22:02，高啟仁的機車經過後巷。' }, { if: has('told'), text: '審判長告知可能涉及傷害致死罪，雙方一併辯論。' }, '被告做最後陳述。'] },
  { id: 'j5.paper', title: '刑事判決（節本）', for: ALL, if: has('how'), body: ['主文：{f.j5.main.all}', { if: has('guilty'), text: '本件經合議庭評議，認定被告有罪。' }, { if: no('guilty'), text: '不能證明被告犯罪，應諭知無罪。' }] },
];

// ── 結局頁的文字（ENGINE G6）。真相由 state.truth 決定 ──
export const ending: Ending = {
  truth: {
    A: { title: '沈柏舟是兇手，而且早有計畫', body: ['他挪用六百二十萬元被發現，決定殺人滅口，再靠合夥的保單度過難關。', '那天晚上，他在車上講完電話才走進印刷廠。蔡萬壽聽到聲音的時間，其實記早了大約十分鐘。'] },
    B: { title: '沈柏舟是兇手，但是沒有預謀', body: ['他本來只想談判。羅永峻揮起扳手，兩個人扭打，他搶下扳手，打倒了羅永峻。何素雲衝進來，也在慌亂中被他打倒。', '事情發生在他講完電話以後。蔡萬壽聽到聲音的時間，其實記早了大約十分鐘。'] },
    C: { title: '動手的不是沈柏舟', body: ['晚上十點零三分，高啟仁從後門進去討債，起了衝突，打死兩個人，再從後巷離開。', '沈柏舟在車上講完電話才進去，人已經倒在地上。他扶過羅永峻，也動過扳手。怕挪用的事曝光，他拿了帳冊就走。'] },
  },
  // 由上往下，第一個成立的就顯示
  match: [
    { if: { all: [has('guilty'), { eq: ['truth', 'C'] }] }, text: '你們判他有罪。證據看起來都指向他，動手的卻是別人。' },
    { if: is('kind', 'part'), text: '你們只認定其中一罪。其實兩個人都是他打死的。' },
    { if: { all: [is('kind', 'injury'), { eq: ['truth', 'A'] }] }, text: '你們認定他沒有殺人的故意。其實他動手以前，就已經決定了。' },
    { if: { all: [has('guilty'), { eq: ['truth', 'B'] }] }, text: '你們判他有罪，人沒有判錯。只是動手的那一刻他在想什麼，法庭上沒有人能確定。' },
    { if: { all: [has('guilty')] }, text: '你們判他有罪，和事實相符。不過在法庭上，沒有人能確定這件事。' },
    { if: { all: [no('guilty'), { eq: ['truth', 'C'] }] }, text: '你們判他無罪，和事實相符。真正動手的人，還沒有被起訴。' },
    { if: {}, text: '你們判他無罪。動手的人是他，但是證據不夠，就不能處罰他。' },
  ],
  close: '法院看不到真相，只能依照證據判斷。',
};
