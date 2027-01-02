// 第二個案件「一張提款卡」　法官線第三章：主文。2027 年 5 月 31 日寫判決，6 月 3 日宣判，一直到判決確定，走到結局頁。
// 有罪、無罪都可以選，沒有標準答案；上級審看的是理由有沒有寫清楚、該查的有沒有查（src/rules/card.ts）。設定見 docs/CASE.md C48。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。
//
// 旗標（都在 f.m3）：
//   talk 'own' | 'ask' | 'borrow'     同事的建議             w.out、w.ask、w.loan、w.late  'with' | 'alone' | 'skip'  理由怎麼寫
//   how  'guilty' | 'clear'           有罪、無罪              why  'ok' | 其他是有瑕疵的理由
//   crime 'one' | 'two'               罪數                   pen  'p3' | 'p5' | 'p10'（選 p2 會改成 p3）
//   comm 'yes' | 'no'                 折算標準               prob 'pay' | 'plain' | 'no'   緩刑
//   tell 'ok' | 'law'                 宣判後怎麼說           main 主文    up 上級審（由 mainM、appealM 算出來）
import type { Chapter, Choice, Cond, Doc, Effect, Ending, Node, RoleId, StageCue, WarrantForm } from '../engine/types';
import { aided, chapter as m2, docs as before, seen } from './m2.ts';

export const chapter: Chapter = {
  id: 'M3', title: '第三章　主文', order: 3, case: 'card', after: 'M2', me: 'judge_b', ending: true,
  brief: '證據都看完了。有罪、無罪，都有法官這樣判過。這一次，由你一個人決定，也由你說明理由。',
  start: 'M3.open.010', date: '2027-05-31 18:20', audience: 0, cast: { judge_a_plain: 'deskRight' },
  titles: { prosecutor_inv: '檢察官', su: '被害人' },
  init: [...m2.init!, { set: ['f.m2', { su: 'read', first: 'open', key: 'moment', deal: 'early', last: 'listen' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.m3.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.m3.' + path, value] });
const m = (path: string): Cond => ({ flag: 'f.m.' + path });
const no = (cond: Cond): Cond => ({ not: cond });
const any = (...any: Cond[]): Cond => ({ any });
const both = (...all: Cond[]): Cond => ({ all });
const guilty = is('how', 'guilty'), clear = is('how', 'clear');
const deal = (x: string): Cond => ({ eq: ['f.m2.deal', x] });
const up = (x: string): Cond => is('up.how', x);
const court: StageCue[] = [{ clear: true }, { audience: 3 }, { remove: 'citizen_2' }, { put: 'su', seat: 'guest7' }, { put: 'clerk', seat: 'clerk' }, { put: 'prosecutor_inv', seat: 'prosecutor' }, { put: 'fan', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }];

// ── 理由草稿：查到的情節一項一項寫。同一項有不利、有利兩種，每局只會出現一種 ──
type Clue = 'out' | 'ask' | 'loan' | 'late';
const CLUES: { id: Clue; label: string; known?: Cond; bad: string; good: string; also: string; less: string }[] = [
  { id: 'out', label: '餘額', bad: '寄出前一天，他把帳戶裡的錢領光了。', good: '寄出的時候，帳戶裡還有八千七百元。', also: '人也可能只是要用錢，才先領出來。', less: '還留著錢，也可能是沒有想那麼多。' },
  { id: 'ask', label: '對話', known: seen.ask, bad: '他問過對方，會不會變成人頭帳戶。', good: '十一天的對話，都只談貸款。', also: '問過，表示他想到了；聽了回答以後信不信，是另一件事。', less: '沒有問，也可能是有懷疑卻沒有說。' },
  { id: 'loan', label: '貸款', known: seen.loan, bad: '他以前貸過款，那次不用交提款卡。', good: '他從來沒有向銀行貸過款。', also: '那次是車行代辦，他未必清楚流程。', less: '沒有貸過款，不代表完全不會懷疑。' },
  { id: 'late', label: '報案', known: seen.late, bad: '錢被領走四天以後，他才去報案。', good: '錢被領走的當天，他就去報案。', also: '晚報案有很多原因，要和其他證據一起看。', less: '報案是後來的事，只能幫忙推測當時的想法。' },
];
const when = (c: (typeof CLUES)[number], bad: boolean): Cond => { const mine = bad ? m(c.id) : no(m(c.id)); return c.known ? both(c.known, mine) : mine; };
const rows = CLUES.flatMap((c) => [true, false].map((bad) => ({ c, bad, id: `M3.weigh.${c.id}${bad ? '1' : '2'}` })));
const draft: WarrantForm = {
  title: '判決理由（草稿）', head: [['被告', '范育誠'], ['爭點', '有沒有不確定故意']],
  rows: rows.map(({ c, bad, id }) => ({ node: id, label: c.label, ask: bad ? c.bad : c.good, mark: { with: bad ? '不利' : '有利', alone: '單憑這點', skip: '沒有寫' }, if: when(c, bad) })),
};
const weigh = rows.map(({ c, bad, id }, i): Node => {
  const next = rows[i + 1]?.id ?? 'M3.weigh.gap';
  const choices: Choice[] = [
    { id: 'with', text: bad ? '寫：對他不利，再和其他證據一起判斷。' : '寫：對他有利，再和其他證據一起判斷。', verdict: 'ok', law: bad ? ['刑訴§155Ⅰ', '刑訴§310①'] : ['刑訴§155Ⅰ', '刑訴§310②'], why: (bad ? c.also : c.less) + '一項一項寫出來，別人才看得懂你怎麼想。', set: [set(`w.${c.id}`, 'with')], next },
    { id: 'alone', text: bad ? '寫：只看這一點，就證明他知道。' : '寫：只看這一點，就證明他不知道。', verdict: 'flaw', law: ['刑訴§155Ⅰ', '刑法§13Ⅱ'], why: (bad ? c.also : c.less) + '一項情節，撐不起整個結論。', set: [set(`w.${c.id}`, 'alone')], next },
    { id: 'skip', text: '不寫。反正影響不大。', verdict: 'flaw', law: bad ? ['刑訴§310①', '刑訴§155Ⅰ'] : ['刑訴§310②', '刑訴§155Ⅰ'], why: bad ? '這是檢察官一直主張的事。你有看到，判決裡卻沒有交代。' : '這是對他有利的事。不採納可以，但是要說明為什麼。', set: [set(`w.${c.id}`, 'skip')], next },
  ];
  return { id, if: when(c, bad), cam: 'deskTop', step: '一項一項寫', law: ['刑訴§155Ⅰ', '刑訴§310'], text: bad ? c.bad : c.good, widget: { kind: 'warrant', form: draft }, choices, next };
});

export const nodes: Node[] = [
  // ── 5/31 晚上，寫判決 ──
  { id: 'M3.open.010', scene: 'office', cam: 'desk', light: 'night', step: '寫判決', date: '2027-05-31 18:20', stage: [{ lay: 'files', at: 'desk' }], law: ['刑訴§311'], text: '三天後宣判。這一件沒有評議，只有你。莊惟中下班以前，走過來看了一眼。', next: 'M3.talk.010' },
  { id: 'M3.talk.010', cam: 'deskRight', who: 'judge_a_plain', law: ['憲法§80'], text: '帳戶案？我大部分都判有罪，寫法有現成的。你要的話，我傳給你。',
    choices: [
      { id: 'own', text: '「謝謝。我想先把這一件的證據再看一次。」', verdict: 'ok', law: ['憲法§80', '刑訴§155Ⅰ'],
        why: '別人的案子大部分有罪，不代表這一件也是。先看證據，再決定需不需要參考別人的寫法。', set: [set('talk', 'own')], next: 'M3.talk.030' },
      { id: 'borrow', text: '「法律的部分我想參考，事實我自己寫。」', verdict: 'discretion', law: ['憲法§80', '刑訴§310'],
        why: '參考別人怎麼整理法律，沒有問題。要小心的是，看著現成的格式，很容易連結論也跟著填進去。', set: [set('talk', 'borrow')], next: 'M3.talk.030' },
      { id: 'ask', text: '「那你覺得，這一件我該怎麼判？」', verdict: 'flaw', law: ['憲法§80', '刑訴§284-1Ⅰ⑦'],
        why: '法律問題可以討論，結論不能請別人決定。他沒有開過這個庭，也沒有聽過范育誠說話。', set: [set('talk', 'ask')], next: 'M3.talk.020' },
    ] },
  { id: 'M3.talk.020', if: is('talk', 'ask'), cam: 'deskRight', who: 'judge_a_plain', law: ['憲法§80'], text: '這個我不能替你決定。……我沒有看過卷，也沒有看過他說話的樣子。', next: 'M3.talk.040' },
  { id: 'M3.talk.030', if: no(is('talk', 'ask')), cam: 'deskRight', who: 'judge_a_plain', text: '好。那你慢慢寫，不要太晚回去。', next: 'M3.talk.040' },
  { id: 'M3.talk.040', fade: true, cam: 'deskTop', step: '一項一項寫', date: '2027-05-31 19:30', stage: [{ clear: true }, { lay: 'draft', at: 'desk' }], law: ['刑訴§310', '刑訴§155Ⅰ'], text: '你打開草稿。查到的事情，一項一項寫下來：對他不利，還是對他有利？', next: rows[0]!.id },
  ...weigh,
  { id: 'M3.weigh.gap', if: any(no(seen.ask), no(seen.loan), no(seen.late)), cam: 'desk', law: ['刑訴§163Ⅱ'], text: '草稿上有空格。有些事你沒有查，判決裡寫不出來。讀的人也不會知道你沒有查。', next: 'M3.how.010' },

  // ── 有罪，還是無罪 ──
  { id: 'M3.how.010', cam: 'desk', step: '有罪，還是無罪', law: ['刑法§13Ⅱ', '刑法§14Ⅱ', '刑訴§154Ⅱ'], text: '全部寫完了，還差最上面那一行。同樣的情節，有人判有罪，也有人判無罪。',
    choices: [
      { id: 'guilty', text: '有罪：他想到了，也覺得發生了無所謂。', verdict: 'discretion', law: ['刑訴§299Ⅰ', '刑法§13Ⅱ'],
        why: '要相信到沒有合理的懷疑，才能判有罪。這一件有利、不利的情節都有，重點是理由能不能說服人。', set: [set('how', 'guilty')], next: 'M3.why.010' },
      { id: 'clear', text: '無罪：證據不夠，不能認定他有故意。', verdict: 'discretion', law: ['刑訴§301Ⅰ', '刑訴§154Ⅱ'],
        why: '還有合理的懷疑，就要判無罪。這一件有利、不利的情節都有，重點是理由能不能說服人。', set: [set('how', 'clear')], next: 'M3.why.020' },
    ] },
  { id: 'M3.why.010', if: guilty, cam: 'deskTop', step: '最重要的一段', law: ['刑法§13Ⅱ', '刑訴§310①'], text: '有罪判決最重要的一段：為什麼認定他有不確定故意？', next: 'M3.why.020',
    choices: [
      { id: 'ok', text: '他想到了風險，沒有查證，為了拿到錢還是寄出去。', verdict: 'ok', law: ['刑法§13Ⅱ', '刑訴§310①'],
        why: '預見、不違背本意，兩件事都要寫，而且要從他做過的事、說過的話推出來。', set: [set('why', 'ok')], next: 'M3.crime.010' },
      { id: 'all', text: '一般人都知道不能寄提款卡，所以他一定知道。', verdict: 'flaw', law: ['刑法§13Ⅱ', '刑訴§154Ⅱ'],
        why: '這是在說別人怎麼想。要認定的是他本人，在那個時候、那個處境裡怎麼想。', set: [set('why', 'all')], next: 'M3.crime.010' },
      { id: 'deny', text: '他到現在還不承認，可見他心虛。', verdict: 'flaw', law: ['刑訴§154Ⅰ', '刑訴§154Ⅱ'],
        why: '否認是他的權利，不能反過來當成有罪的證據。真的不知道的人，也會這樣說。', set: [set('why', 'deny')], next: 'M3.crime.010' },
    ] },
  { id: 'M3.why.020', if: clear, cam: 'deskTop', step: '最重要的一段', law: ['刑訴§301Ⅰ', '刑訴§154Ⅱ'], text: '無罪判決最重要的一段：為什麼不能認定他有故意？', next: 'M3.crime.010',
    choices: [
      { id: 'ok', text: '他可能想到了風險，但不能排除他真的相信對方。', verdict: 'ok', law: ['刑訴§301Ⅰ', '刑法§14Ⅱ'],
        why: '你說明了懷疑在哪裡，也沒有說得比證據更多。想到了卻相信不會發生，就不是故意。', set: [set('why', 'ok')], next: 'M3.write.010' },
      { id: 'sure', text: '他完全是被騙的，這一點很清楚。', verdict: 'flaw', law: ['刑訴§301Ⅰ', '刑訴§155Ⅰ'],
        why: '證據沒有那麼清楚。判無罪不用證明他是清白的，把話說滿，反而經不起檢查。', set: [set('why', 'sure')], next: 'M3.write.010' },
      { id: 'blame', text: '蘇玉琴自己也沒有查證，不能全怪他。', verdict: 'flaw', law: ['刑訴§155Ⅰ', '刑訴§301Ⅰ'],
        why: '蘇玉琴小不小心，和范育誠有沒有故意是兩件事。這一句回答不了爭點，還會再傷他一次。', set: [set('why', 'blame')], next: 'M3.write.010' },
    ] },

  // ── 有罪：罪數、刑度、折算、緩刑 ──
  { id: 'M3.crime.010', if: guilty, cam: 'deskTop', step: '幾個罪', law: ['刑法§55', '刑法§30Ⅰ'], text: '他寄出一張卡片，同時幫助了詐欺，也幫助了洗錢。要怎麼論罪？', next: 'M3.crime.020',
    choices: [
      { id: 'one', text: '一個行為，從比較重的幫助洗錢罪處斷。', verdict: 'ok', law: ['刑法§55', '洗防§19Ⅰ'],
        why: '一個行為觸犯好幾個罪名，從一重處斷。兩個罪都要寫，但是只判一個刑。', set: [set('crime', 'one')], next: 'M3.pen.010' },
      { id: 'two', text: '兩個罪分開判，再合併起來。', verdict: 'flaw', law: ['刑法§55'],
        why: '他只寄了一次。分開判，等於為了同一個行為處罰他兩次。', set: [set('crime', 'two')], next: 'M3.crime.020' },
    ] },
  { id: 'M3.crime.020', if: is('crime', 'two'), cam: 'desk', law: ['刑法§55'], text: '寫到一半，你停下來。他只寄了一次。你把那一段刪掉，改成從一重處斷。', next: 'M3.pen.010' },
  { id: 'M3.pen.010', if: guilty, cam: 'deskTop', step: '刑度', law: ['洗防§19Ⅰ', '刑法§30Ⅱ', '刑法§66', '刑法§57'], text: '這個罪判六個月以上、五年以下，還要併科罰金。幫助犯，最多可以減到一半。', next: 'M3.pen.020',
    choices: [
      { id: 'p3', text: '有期徒刑三月，併科罰金二萬元。', verdict: 'discretion', law: ['刑法§57', '刑法§30Ⅱ'],
        why: '法律允許的最輕程度。他沒有前科，也沒有分到錢；另一邊，是一個人存了六年的十二萬元。', set: [set('pen', 'p3')], next: 'M3.comm.010' },
      { id: 'p5', text: '有期徒刑五月，併科罰金三萬元。', verdict: 'discretion', law: ['刑法§57', '刑法§30Ⅱ'],
        why: '比下限重一點，還在可以易科罰金的範圍裡。要在理由裡說明，為什麼不是最輕。', set: [set('pen', 'p5')], next: 'M3.comm.010' },
      { id: 'p10', text: '有期徒刑十月，併科罰金五萬元。', verdict: 'discretion', law: ['刑法§57', '刑法§41Ⅰ'],
        why: '超過六個月，就不能易科罰金。如果沒有緩刑，他就要入監。', set: [set('pen', 'p10')], next: 'M3.prob.010' },
      { id: 'p2', text: '有期徒刑二月，併科罰金一萬元。', verdict: 'flaw', law: ['洗防§19Ⅰ', '刑法§30Ⅱ', '刑法§66'],
        why: '最低六個月，減到一半是三個月。想判得更輕，也不能低於法律的下限。', set: [set('low', true), set('pen', 'p3')], next: 'M3.pen.020' },
    ] },
  { id: 'M3.pen.020', if: { flag: 'f.m3.low' }, cam: 'deskTop', law: ['刑法§66', '洗防§19Ⅰ'], text: '你回頭核對法條：六個月，減到一半，最低是三個月。你把刑度改成三月，罰金二萬元。', next: 'M3.comm.010' },
  { id: 'M3.comm.010', if: both(guilty, no(is('pen', 'p10'))), cam: 'deskTop', step: '折算標準', law: ['刑法§41Ⅰ', '刑法§42Ⅲ', '刑訴§309②', '刑訴§309③'], text: '六個月以下的刑，還有罰金。主文還要寫什麼？', next: 'M3.comm.020',
    choices: [
      { id: 'yes', text: '寫上折算標準：都以一千元折算一日。', verdict: 'ok', law: ['刑訴§309②', '刑訴§309③', '刑法§41Ⅰ'],
        why: '徒刑可以易科罰金，罰金繳不出來可以易服勞役。折算的標準都要寫在主文裡。', set: [set('comm', 'yes')], next: 'M3.prob.010' },
      { id: 'no', text: '不用寫，執行的時候再決定。', verdict: 'flaw', law: ['刑訴§309②', '刑訴§309③'],
        why: '法律規定主文就要寫。少了這一行，他不知道自己有別的選擇，執行的時候也沒有依據。', set: [set('comm', 'no')], next: 'M3.comm.020' },
    ] },
  { id: 'M3.comm.020', if: is('comm', 'no'), cam: 'desk', law: ['刑訴§309②'], text: '列印以前，你又檢查了一遍主文，把折算標準補上去：一千元折算一日。', next: 'M3.prob.010' },
  { id: 'M3.prob.010', if: guilty, cam: 'deskTop', step: '緩刑', law: ['刑法§74Ⅰ①', '刑法§74Ⅱ③'], text: '他沒有前科，刑度在兩年以下。要不要給他緩刑？', next: 'M3.write.010',
    choices: [
      { id: 'pay', text: '緩刑四年，條件是每個月賠蘇玉琴三千元。', verdict: 'discretion', law: ['刑法§74Ⅰ①', '刑法§74Ⅱ③'],
        why: '十二萬元分四十個月，四年剛好夠他還完。沒有照著付，情節重大的，緩刑可能被撤銷。', set: [set('prob', 'pay')], next: 'M3.write.010' },
      { id: 'plain', text: '緩刑二年，不附條件。', verdict: 'discretion', law: ['刑法§74Ⅰ①'],
        why: '給他一次機會，也沒有另外的要求。蘇玉琴的錢，就要靠調解或另外請求。', set: [set('prob', 'plain')], next: 'M3.write.010' },
      { id: 'no', text: '不緩刑。', verdict: 'discretion', law: ['刑法§74Ⅰ', '刑法§57'],
        why: '緩刑是「得」宣告，不是一定要給。不給的話，在量刑的理由裡說明，他比較能明白。', set: [set('prob', 'no')], next: 'M3.write.010' },
    ] },
  { id: 'M3.write.010', cam: 'deskTop', step: '主文', date: '2027-05-31 23:10', set: [{ run: 'mainM' }], stage: [{ lay: 'soloVerdict', at: 'desk' }], law: ['刑訴§308'], text: '判決印出來了。最後只有一個簽名的位置，你簽上自己的名字。', next: 'M3.write.020' },
  { id: 'M3.write.020', if: deal('late'), cam: 'deskTop', stage: [{ lay: 'dealPaper', at: 'desk' }], text: '旁邊是今天下午送來的調解筆錄：每個月三千元，分四十個月。蘇玉琴簽了名。', next: 'M3.say.001' },

  // ── 6/3 宣判 ──
  { id: 'M3.say.001', fade: true, scene: 'court', cam: 'bench', light: 'day', step: '宣判', date: '2027-06-03 10:00', stage: court, next: 'M3.say.002' },
  { id: 'M3.say.002', if: aided, stage: [{ put: 'defender', seat: 'defender' }], next: 'M3.say.010' },
  { id: 'M3.say.010', cam: 'bench', stage: [{ all: 'stand' }], law: ['刑訴§225Ⅰ'], text: '全部的人都站著。你拿起判決，開始念主文。', next: 'M3.say.020' },
  { id: 'M3.say.020', cam: 'defendant', law: ['刑訴§225Ⅰ', '刑訴§309'], text: '「{f.m3.main}」', next: 'M3.say.030' },
  { id: 'M3.say.030', if: guilty, cam: 'defendant', stage: [{ all: 'sit' }], who: 'fan', law: ['刑訴§225Ⅰ'], text: '所以……我也是騙他的人嗎？', next: 'M3.say.040',
    choices: [
      { id: 'ok', text: '說明：判決認定他幫了騙人的人，沒有說他動手騙。', verdict: 'ok', law: ['刑訴§225Ⅰ', '刑法§30Ⅰ'],
        why: '宣判要說明主文的意義，也要告知理由的要旨。他聽得懂，才能決定要不要上訴。', set: [set('tell', 'ok')], next: 'M3.say.050' },
      { id: 'law', text: '「理由都寫在判決書裡，你回去看。」', verdict: 'flaw', law: ['刑訴§225Ⅰ'],
        why: '法律要你當庭說明意義和理由的要旨。他等了三個月，得到的是一句回去看。', set: [set('tell', 'law')], next: 'M3.say.060' },
    ] },
  { id: 'M3.say.040', if: clear, cam: 'crowd', stage: [{ all: 'sit' }], who: 'su', anim: { su: 'sit' }, law: ['刑訴§225Ⅰ'], text: '他沒有罪？那我的錢，到底是誰拿走的？', next: 'M3.say.050',
    choices: [
      { id: 'ok', text: '說明：證據不夠，不能判他有罪；他的損失是真的。', verdict: 'ok', law: ['刑訴§225Ⅰ', '刑訴§301Ⅰ'],
        why: '宣判要說明主文的意義，也要告知理由的要旨。無罪不等於沒有人受害，這句話他需要聽到。', set: [set('tell', 'ok')], next: 'M3.say.070' },
      { id: 'law', text: '「法律就是這樣規定的。」', verdict: 'flaw', law: ['刑訴§225Ⅰ'],
        why: '這句話沒有錯，也什麼都沒有說明。他只會記得，法院沒有回答他。', set: [set('tell', 'law')], next: 'M3.say.080' },
    ] },
  { id: 'M3.say.050', if: both(guilty, is('tell', 'ok')), cam: 'defendant', who: 'fan', text: '……我聽懂了。謝謝法官，肯聽我說完。', next: 'M3.say.090' },
  { id: 'M3.say.060', if: both(guilty, is('tell', 'law')), cam: 'defendant', text: '他點點頭，沒有再問。判決書要過幾天，才會寄到他家。', next: 'M3.say.090' },
  { id: 'M3.say.070', if: both(clear, is('tell', 'ok')), cam: 'crowd', who: 'su', anim: { su: 'sit' }, text: '……我聽得懂。只是，還是很難過。', next: 'M3.say.090' },
  { id: 'M3.say.080', if: both(clear, is('tell', 'law')), cam: 'crowd', text: '蘇玉琴看著你，等了一會兒。你沒有再說下去，他就把頭低下來了。', next: 'M3.say.090' },
  { id: 'M3.say.090', cam: 'bench', law: ['刑訴§314Ⅰ', '刑訴§349', '刑訴§344Ⅲ'], stage: [{ gavel: 1 }], set: [{ run: 'appealM' }], text: '你告訴大家：不服判決，收到以後二十日內可以上訴。被害人也可以請檢察官上訴。', next: 'M3.up.010' },

  // ── 上級審 ──
  { id: 'M3.up.010', if: up('none'), fade: true, scene: 'office', cam: 'deskLeft', light: 'day', step: '判決確定', date: '2027-07-12 15:00', stage: [{ clear: true }, { put: 'clerk_plain', seat: 'deskLeft' }], who: 'clerk_plain', law: ['刑訴§349'], text: '法官，范育誠那一件，兩邊都沒有上訴，判決確定了。', next: 'M3.up.020' },
  { id: 'M3.up.020', if: both(up('none'), is('prob', 'pay')), cam: 'deskLeft', who: 'clerk_plain', law: ['刑法§74Ⅱ③'], text: '對了，蘇玉琴打電話來，說第一筆三千元收到了。他問，要不要寫收據。', next: 'M3.up.030' },
  { id: 'M3.up.030', if: no(up('none')), fade: true, scene: 'office', cam: 'deskLeft', light: 'day', step: '高等法院', date: '2027-11-30 15:00', stage: [{ clear: true }, { put: 'clerk_plain', seat: 'deskLeft' }, { hold: 'paper', who: 'clerk_plain' }], who: 'clerk_plain', law: ['刑訴§361Ⅰ'], text: '法官，范育誠那一件有人上訴。高等法院今天判了。', next: 'M3.up.040' },
  { id: 'M3.up.040', if: no(up('none')), cam: 'deskTop', stage: [{ hold: null, who: 'clerk_plain' }, { lay: 'appeal', at: 'desk' }], law: ['刑訴§368', '刑訴§369Ⅰ'], text: '{f.m3.up.result}', next: 'M3.up.050' },
  { id: 'M3.up.050', if: no(up('none')), cam: 'deskTop', law: ['刑訴§155Ⅰ', '刑訴§310'], text: '理由寫著：{f.m3.up.why}', next: 'M3.up.060' },
  { id: 'M3.up.060', cam: 'deskTop', fade: true, stage: [{ remove: 'clerk_plain' }, { lay: 'bankCard', at: 'desk' }], text: '你把卷裡那張提款卡的照片，又看了一眼。他那時候在想什麼，只有他自己知道。', next: 'END' },
];

const ME: RoleId[] = ['judge_b'];
export const docs: Doc[] = [...before,
  { id: 'm3.paper', title: '刑事判決（節本）', for: ME, if: { flag: 'f.m3.main' }, body: ['主文：{f.m3.main}', { if: both(guilty, is('why', 'ok')), text: '理由要旨：被告想到了風險，沒有查證，為了拿到錢還是寄出提款卡，有幫助的不確定故意。' }, { if: both(clear, is('why', 'ok')), text: '理由要旨：不能排除被告真的相信對方，還有合理的懷疑，應為無罪的諭知。' }] },
];

// ── 結局頁的文字（ENGINE G6）。真相由 state.truth 決定，這個案件只有 A、C 兩種 ──
const known = { title: '他早就懷疑，還是寄了', body: ['在超商，他停了一下。他心裡想，這八成是騙人的。', '可是卡費後天就要繳。他告訴自己，出了事再說，然後把信封交了出去。'] };
const final = (x: string): Cond => is('up.final', x), truth = (x: string): Cond => ({ eq: ['truth', x] });
export const ending: Ending = {
  show: '看他寄出卡片時在想什麼',
  truth: { A: known, B: known, C: { title: '他真的以為自己在辦貸款', body: ['林專員每天傳訊息問他吃飯了沒有，比銀行的人都客氣。他想過會不會有問題，後來相信了對方。', '在超商，他停了一下。他在想的是，卡片要是寄丟了，要去哪裡補辦。'] } },
  match: [
    { if: both(final('guilty'), truth('C')), text: '最後他被判有罪。他其實沒有想到帳戶會被拿去騙人。證據可以那樣解釋，只是這一次，不是那樣。' },
    { if: final('guilty'), text: '最後他被判有罪，和事實相符。不過在法庭上，沒有人能確定這件事。' },
    { if: truth('C'), text: '最後他被判無罪，和事實相符。不過在法庭上，沒有人能確定這件事。' },
    { if: {}, text: '最後他被判無罪。他其實早就懷疑了，但是證據不夠，就不能處罰他。' },
  ],
  close: '打電話騙蘇玉琴的人，還沒有找到。',
};
