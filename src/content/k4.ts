// 國民法官路線　第六章：鑑定人、訊問被告、辯論（6/10、6/11，審判第三、四天）。玩家是審判長。接在 K3 後面。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C9 的「審判期日」，法律依據見 docs/LAW.md L11。
// 鑑定、訊問被告、辯論大多沿用 j4.ts（reuse.ts），旗標一樣寫在 f.j4：fangOath、o5、o6、asked、pen、argued、family、sargued、final、warnA、warnF；notice.lesser、ev.*.investigated 也一樣。
//
// 旗標在 f.k4，標 ★ 的後面章節會用到：
//   term、ill   5 號、4 號的提問怎麼處理       past 'explain' | 'tell' | 'him'  2 號問前科
//   mind 'stop' | 'skip' | 'wait'  檢察官訴諸情感，怎麼處理      delib ★ 'now' | 'later' | 'home'  什麼時候評議（最後都是馬上開始）
// 國民法官的名單看 f.k3.third：是 'out' 時 3 號的位子坐 reserve_2，其他情形坐 citizen_3。5 號的位子一定坐 reserve_1。
import type { Chapter, Cond, Doc, Effect, Node } from '../engine/types';
import { nodes as j4, docs as j4docs } from './j4.ts';
import { chapter as k3, docs as k3docs } from './k3.ts';
import { nine, room } from './people.ts';
import { reuse } from './reuse.ts';

export const chapter: Chapter = {
  id: 'K4', title: '第六章　鑑定與辯論', order: 6, me: 'presiding', route: 'citizen', after: 'K3',
  brief: '你是審判長。聽鑑定人說明，訊問被告，再聽雙方辯論，走到評議前的最後一步。',
  start: 'K4.open.010', date: '2027-06-10 09:00', audience: 0, cast: {},
  path: { ...k3.path!, go: '改由國民法官一起審判，進第六章' },
  init: [...k3.init!,
    { set: ['f.j3', { cuff: true, read: true, who: true, charge: true, rights: true, oath: 'both', cam: 'stop', o1: 'sustain', o2: 'overrule', o3: 'sustain', o4: 'overrule', o7: 'overrule', view1: 'all', warn: true, clock: true }] },
    { set: ['f.k3', { five: 'replaced', again: true, ask3: 'word', ask2: 'self', web: 'stop', third: 'warn' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.k4.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.k4.' + path, value] });
const done = (path: string): Cond => ({ flag: 'f.j4.' + path });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...conds: Cond[]): Cond => ({ all: conds });
const out: Cond = { eq: ['f.k3.third', 'out'] };
const lesser: Cond = { flag: 'notice.lesser' };
const in5 = { citizen_5: null, reserve_1: 'citizen5' } as const, in35 = { ...in5, citizen_3: null, reserve_2: 'citizen3' } as const;
const at5 = { citizen_5: null, reserve_1: 'meet5' } as const, at35 = { ...at5, citizen_3: null, reserve_2: 'meet3' } as const;
const present = { put: 'defendant', seat: 'cDefendant' } as const;

export const nodes: Node[] = [
  // ── 6/10 開庭 ──
  { id: 'K4.open.010', scene: 'courtCitizen', cam: 'nine', step: '開庭', date: '2027-06-10 09:00', set: [{ set: ['role', 'judge.presiding'] }], next: 'K4.open.020' },
  { id: 'K4.open.020', if: out, fade: true, cam: 'nine', stage: [...nine(in35), present, { gavel: 1 }], text: '六月十日，第三天。三位法官和六位國民法官都坐好了，備位的兩張椅子空著。', next: 'K4.open.030' },
  { id: 'K4.open.030', if: no(out), fade: true, cam: 'nine', stage: [...nine(in5), present, { gavel: 1 }], text: '六月十日，第三天。三位法官和六位國民法官都坐好了，沒有人遲到。', next: 'K4.open.040' },
  { id: 'K4.open.040', cam: 'nineRight', who: 'presiding', law: ['國法細則§233Ⅱ'], text: '今天會請鑑定人說明，也會訊問被告。鑑定的內容比較難，聽不懂請馬上舉手。', next: 'K4.fang.001' },

  // ── 方靜儀 ──
  ...reuse(j4, 'J4.fang.001', 'J4.fang.045', 'K4', { 'K4.fang.045': { next: 'K4.fang.400' } }),
  { id: 'K4.fang.400', cam: 'citizen5', step: '國民法官提問', stage: [{ screen: null }, { hold: 'oath', who: 'reserve_1' }], who: 'reserve_1', law: ['國法§45③'], text: '不好意思，什麼是「鈍力傷」？',
    choices: [
      { id: 'expert', text: '請鑑定人用平常的話，再說一次。', verdict: 'ok', law: ['國法§45③', '國法細則§208'],
        why: '聽不懂專業用語，就等於沒有聽到這項證據。請鑑定人自己換個說法，最準確。', set: [set('term', 'expert')], next: 'K4.fang.420' },
      { id: 'self', text: '你自己解釋：就是被那支扳手打到的傷。', verdict: 'flaw', law: ['國法細則§234', '國法§46'],
        why: '「鈍力傷」沒有說是哪一支扳手。審判長這樣說，等於替大家先認定了兇器。', set: [set('term', 'self')], next: 'K4.fang.410' },
      { id: 'later', text: '請她先記下來，回去再查。', verdict: 'flaw', law: ['國法§45③', '國法細則§182③'],
        why: '國民法官有疑惑，要當場說明清楚。叫她回去查，更會讓她去看法庭外的資料。', set: [set('term', 'later')], next: 'K4.fang.412' },
    ] },
  { id: 'K4.fang.410', if: is('term', 'self'), cam: 'cDefender', stage: [{ hold: null, who: 'reserve_1' }], who: 'defender', law: ['國法§46'], text: '審判長，鑑定人沒有說是哪一支扳手。請讓她自己說明。', next: 'K4.fang.412' },
  { id: 'K4.fang.412', if: is('term', 'later'), cam: 'judgeB', stage: [{ hold: null, who: 'reserve_1' }], who: 'judge_b', law: ['國法§45③'], text: '現在問最清楚。方醫師，可以請你用平常的話再說一次嗎？', next: 'K4.fang.420' },
  { id: 'K4.fang.420', cam: 'witness', stage: [{ hold: null, who: 'reserve_1' }], who: 'expert_fang', text: '就是被硬的東西打到，或是撞到。不是刀子割的那種傷。', next: 'K4.fang.050' },
  ...reuse(j4, 'J4.fang.050', 'J4.fang.905', 'K4', { 'K4.fang.050': { step: '調查證據：鑑定人方靜儀' } }),

  // ── 邱彥衡 ──
  ...reuse(j4, 'J4.qiu.001', 'J4.qiu.900', 'K4', {
    'K4.qiu.085': { next: 'K4.qiu.400' }, 'K4.qiu.090': { next: 'K4.qiu.400' }, 'K4.qiu.095': { next: 'K4.qiu.400' }, 'K4.qiu.100': { next: 'K4.step.100', step: '調查證據：鑑定人邱彥衡' }, 'K4.qiu.900': { next: 'K4.step.100' },
  }),
  { id: 'K4.qiu.400', cam: 'citizen4', step: '國民法官提問', stage: [{ hold: 'oath', who: 'citizen_4' }], who: 'citizen_4', law: ['國法§73Ⅰ'], text: '我想問醫師：有憂鬱症的人，是不是比較容易打人？',
    choices: [
      { id: 'let', text: '可以，請醫師說明。', verdict: 'ok', law: ['國法§73Ⅰ', '國法細則§236Ⅱ'],
        why: '這正好是鑑定人的專業。讓他說清楚，比每個人各自帶著印象去評議好得多。', set: [set('ill', 'let')], next: 'K4.qiu.420' },
      { id: 'bias', text: '這是偏見，不准問。', verdict: 'flaw', law: ['國法細則§237Ⅳ', '國法§73Ⅰ'],
        why: '她是真的不知道才問。不准問，誤會就留在心裡。提問不適當時，也要好好說明理由。', set: [set('ill', 'bias')], next: 'K4.qiu.410' },
      { id: 'self', text: '你直接回答她：不會，下一題。', verdict: 'flaw', law: ['國法§73Ⅰ', '國法細則§234'],
        why: '醫學的問題要由鑑定人回答。審判長的說法不是證據，也可能說錯。', set: [set('ill', 'self')], next: 'K4.qiu.410' },
    ] },
  { id: 'K4.qiu.410', if: no(is('ill', 'let')), cam: 'judgeA', stage: [{ hold: null, who: 'citizen_4' }], who: 'judge_a', law: ['國法§73Ⅰ'], text: '審判長，鑑定人就在這裡，請他說明比較好。', next: 'K4.qiu.420' },
  { id: 'K4.qiu.420', cam: 'witness', stage: [{ hold: null, who: 'citizen_4' }], who: 'expert_qiu', text: '不能這樣說。大部分的患者不會傷害別人，診斷也不能告訴我們那天發生了什麼事。', next: 'K4.qiu.100' },

  // ── 程序選單一 ──
  { id: 'K4.step.100', cam: 'clerk', step: '程序進行', text: '書記官看著你。接下來要進行哪一步？',
    choices: [
      { id: 'ask', if: no(done('asked')), text: '就起訴的事實訊問被告。', verdict: 'ok', law: ['刑訴§288Ⅲ'],
        why: '其他證據都調查完了，最後才就起訴的事實訊問被告。', next: 'K4.ask.010' },
      { id: 'pen', if: both(done('asked'), no(done('pen'))), text: '調查前科、家庭這些科刑的資料。', verdict: 'ok', law: ['刑訴§288Ⅳ'],
        why: '科刑的資料排在訊問被告之後，並請雙方指出證明的方法。', next: 'K4.pen.010' },
      { id: 'penEarly', if: both(no(done('asked')), no(done('pen'))), text: '調查前科、家庭這些科刑的資料。', verdict: 'flaw', law: ['刑訴§288Ⅳ'],
        why: '科刑的資料要排在訊問被告之後。國民法官太早看到，容易影響對有沒有罪的判斷。', next: 'K4.pen.010' },
      { id: 'lesser', if: no(lesser), text: '告知被告可能涉及傷害致死罪，請雙方一併辯論。', verdict: 'ok', law: ['刑訴§95Ⅰ①', '刑訴§300'],
        why: '判決可能改用起訴以外的罪名時，要先告知被告，讓雙方有機會辯論。', next: 'K4.lesser.010' },
      { id: 'argue', if: both(done('asked'), done('pen')), text: '證據都調查完了。今天到這裡，明天辯論。', verdict: 'ok', law: ['國法§79Ⅰ', '國法§68'],
        why: '證據和科刑的資料都調查完，才進入辯論。隔天接著開庭，雙方和國民法官都能先整理一下。', next: 'K4.night.010' },
      { id: 'argueEarly', if: both(no(both(done('asked'), done('pen'))), no(done('warnA'))), text: '證據都調查完了。今天到這裡，明天辯論。', verdict: 'flaw', law: ['刑訴§288Ⅲ', '刑訴§288Ⅳ', '國法§79Ⅰ'],
        why: '辯論要等調查證據完畢。訊問被告和調查科刑資料，都還在調查證據的範圍裡。', next: 'K4.step.190' },
    ] },
  ...reuse(j4, 'J4.step.190', 'J4.step.190', 'K4'),

  // ── 訊問被告、國民法官提問 ──
  ...reuse(j4, 'J4.ask.010', 'J4.ask.050', 'K4'),
  { id: 'K4.ask.060', cam: 'citizen6', step: '國民法官提問', stage: [{ hold: 'oath', who: 'citizen_6' }], who: 'citizen_6', law: ['國法§73Ⅱ'], text: '我想問被告。你什麼都不說，是不是心虛？',
    choices: [
      { id: 'remind', text: '說明被告可以不回答，也不能因為這樣就認為他有罪。', verdict: 'ok', law: ['刑訴§156Ⅳ', '國法細則§237Ⅱ', '國法細則§237Ⅳ'],
        why: '國民法官可以問被告，但是這個問法把沉默當成心虛。要說明理由，也提醒大家緘默是他的權利。', next: 'K4.ask.070' },
      { id: 'let', text: '請被告回答。', verdict: 'flaw', law: ['刑訴§156Ⅳ', '國法§73Ⅳ'],
        why: '被告可以保持緘默，不能因為他不說話就推論他有罪。不適當的提問，審判長要限制。', next: 'K4.ask.080' },
      { id: 'reword', text: '換個問法：請被告說明，為什麼不回答。', verdict: 'flaw', law: ['刑訴§156Ⅳ', '刑訴§95Ⅰ②'],
        why: '追問沉默的理由，一樣是在逼他開口。他不需要說明為什麼不說。', next: 'K4.ask.080' },
    ] },
  ...reuse(j4, 'J4.ask.070', 'J4.ask.085', 'K4', {
    'K4.ask.070': { stage: [{ hold: null, who: 'citizen_6' }], text: '這個問題你可以不回答。也請各位國民法官記得，不能因為他不說話，就認為他有罪。' },
    'K4.ask.080': { stage: [{ hold: null, who: 'citizen_6' }] },
  }),
  { id: 'K4.ask.090', cam: 'citizen6', who: 'citizen_6', text: '我知道了。這一題，我收回。', next: 'K4.ask.100' },
  { id: 'K4.ask.100', cam: 'citizen2', stage: [{ hold: 'oath', who: 'citizen_2' }], who: 'citizen_2', law: ['國法§73Ⅱ'], text: '審判長，他以前有沒有前科？',
    choices: [
      { id: 'explain', text: '說明現在要判斷的是他有沒有做，前科不能拿來證明這件事。', verdict: 'ok', law: ['國法細則§121', '國法細則§237Ⅳ'],
        why: '以前做過什麼，不能證明這次是不是他做的。前科是決定要判多重的時候才看的資料。', set: [set('past', 'explain')], next: 'K4.ask.110' },
      { id: 'tell', text: '直接告訴他有沒有。', verdict: 'flaw', law: ['國法細則§121', '國法細則§234'],
        why: '不管答案是有還是沒有，都會影響大家對「是不是他做的」的判斷。', set: [set('past', 'tell')], next: 'K4.ask.120' },
      { id: 'him', text: '請被告自己說。', verdict: 'flaw', law: ['國法細則§121', '國法§73Ⅳ'],
        why: '現在還在判斷有沒有罪，不適合問前科。審判長要先看提問的內容適不適當。', set: [set('past', 'him')], next: 'K4.ask.120' },
    ] },
  { id: 'K4.ask.110', if: is('past', 'explain'), cam: 'citizen2', stage: [{ hold: null, who: 'citizen_2' }], who: 'presiding', law: ['國法細則§121'], text: '現在先看證據，判斷是不是他做的。前科是決定要判多重的時候，才需要看的。', next: 'K4.ask.120' },
  { id: 'K4.ask.120', if: no(is('past', 'explain')), cam: 'cDefender', stage: [{ hold: null, who: 'citizen_2' }], who: 'defender', law: ['國法細則§121'], text: '審判長，前科不能拿來證明這件案子。請向國民法官說明，等到科刑的時候再談。', next: 'K4.ask.130' },
  { id: 'K4.ask.130', cam: 'nineRight', text: '2 號點點頭，在紙上寫了幾個字：「先看有沒有做。」', stage: [{ hold: 'paper', who: 'citizen_2' }], next: 'K4.ask.140' },
  { id: 'K4.ask.140', stage: [{ hold: null, who: 'citizen_2' }], next: 'K4.step.100' },
  ...reuse(j4, 'J4.pen.010', 'J4.lesser.030', 'K4'),

  // ── 第三天傍晚的會議室 ──
  { id: 'K4.night.010', if: out, fade: true, scene: 'briefing', cam: 'meeting', step: '第三天結束', date: '2027-06-10 16:50', stage: room(at35), text: '會議室。桌上的水杯空了又倒滿。明天就要聽雙方辯論了。', next: 'K4.night.020' },
  { id: 'K4.night.020', if: no(out), fade: true, scene: 'briefing', cam: 'meeting', step: '第三天結束', date: '2027-06-10 16:50', stage: room(at5), text: '會議室。桌上的水杯空了又倒滿。明天就要聽雙方辯論了。', next: 'K4.night.030' },
  { id: 'K4.night.030', cam: 'meet2', who: 'citizen_2', text: '明天檢察官和律師，一定都說得很有道理。我們要聽誰的？',
    choices: [
      { id: 'evidence', text: '辯論是雙方的看法。聽完之後，回頭看證據夠不夠。', verdict: 'ok', law: ['刑訴§154Ⅱ', '國法細則§182③'],
        why: '辯論不是證據。要認定犯罪事實，只能靠在法庭上調查過的證據。', next: 'K4.night.050' },
      { id: 'state', text: '檢察官代表國家，他們說的比較可靠。', verdict: 'flaw', law: ['刑訴§154Ⅰ', '刑訴§154Ⅱ'],
        why: '檢察官是其中一方，要負責證明被告有罪。證明之前，推定被告無罪。', next: 'K4.night.040' },
      { id: 'heart', text: '相信自己的感覺，誰打動你就聽誰的。', verdict: 'flaw', law: ['刑訴§154Ⅱ'],
        why: '感動不是證據。說得好不好聽，和事實是不是這樣，是兩回事。', next: 'K4.night.040' },
    ] },
  { id: 'K4.night.040', cam: 'meetJudgeA', who: 'judge_a_plain', law: ['刑訴§154Ⅱ'], text: '不管誰說得好，都要回到證據。檢察官要證明他有罪，他不用證明自己清白。', next: 'K4.night.050' },
  { id: 'K4.night.050', cam: 'meeting', text: '有人把這句話抄在筆記本上。他們互道再見，走進傍晚的走廊。', next: 'K4.argue.001' },

  // ── 6/11 辯論 ──
  { id: 'K4.argue.001', if: out, fade: true, scene: 'courtCitizen', cam: 'nine', step: '辯論', date: '2027-06-11 09:00', stage: [...nine(in35), present, { gavel: 1 }], law: ['國法§79Ⅰ'], text: '六月十一日，最後一天。你宣布開始辯論，順序是檢察官、被告、辯護人。', next: 'K4.argue.002' },
  { id: 'K4.argue.002', if: no(out), fade: true, scene: 'courtCitizen', cam: 'nine', step: '辯論', date: '2027-06-11 09:00', stage: [...nine(in5), present, { gavel: 1 }], law: ['國法§79Ⅰ'], text: '六月十一日，最後一天。你宣布開始辯論，順序是檢察官、被告、辯護人。', next: 'K4.argue.010' },
  ...reuse(j4, 'J4.argue.010', 'J4.argue.015', 'K4', { 'K4.argue.015': { next: 'K4.argue.200' } }),
  { id: 'K4.argue.200', cam: 'cProsecutor', who: 'prosecutor', law: ['國法細則§188Ⅱ'], text: '請各位閉上眼睛想一想。如果躺在那裡的，是你自己的爸爸媽媽呢？',
    choices: [
      { id: 'stop', text: '制止她，提醒國民法官依照證據判斷。', verdict: 'ok', law: ['國法細則§188Ⅱ', '國法§46'],
        why: '要大家把自己當成家屬，就很難公正地判斷。訴諸情感到這個程度，要即時制止並且說明。', set: [set('mind', 'stop')], next: 'K4.argue.210' },
      { id: 'skip', text: '不處理。家屬的痛苦，大家本來就應該知道。', verdict: 'flaw', law: ['國法細則§188Ⅱ', '國法§46'],
        why: '家屬可以在科刑的時候表示意見。現在是在判斷被告有沒有做，不能靠情感來決定。', set: [set('mind', 'skip')], next: 'K4.argue.220' },
      { id: 'wait', text: '等辯護人辯論的時候，讓她自己反駁。', verdict: 'flaw', law: ['國法細則§188Ⅱ'],
        why: '有預斷疑慮的時候，審判長要即時制止，不能等另一方來處理。', set: [set('mind', 'wait')], next: 'K4.argue.220' },
    ] },
  { id: 'K4.argue.210', if: is('mind', 'stop'), cam: 'cProsecutor', who: 'presiding', stage: [{ gavel: 1 }], law: ['國法§46'], text: '檢察官，請針對證據辯論。也請各位國民法官，只依照證據來判斷。', next: 'K4.argue.220' },
  { id: 'K4.argue.220', if: no(is('mind', 'stop')), cam: 'cDefender', who: 'defender', law: ['國法細則§188Ⅰ⑤', '國法細則§191Ⅰ'], text: '審判長，這是要國民法官把自己當成家屬。請提醒大家依照證據判斷。', next: 'K4.argue.030' },
  ...reuse(j4, 'J4.argue.030', 'J4.argue.065', 'K4'),

  // ── 程序選單二：家屬的意見、科刑辯論、最後陳述 ──
  ...reuse(j4, 'J4.step.200', 'J4.close.015', 'K4', { 'K4.close.015': { next: 'K4.close.100' } }),
  { id: 'K4.close.100', cam: 'clerk', step: '辯論終結', who: 'clerk', text: '審判長，現在是下午三點半。評議要什麼時候開始？',
    choices: [
      { id: 'now', text: '休息二十分鐘，馬上開始評議。', verdict: 'ok', law: ['國法§81', '國法§84'],
        why: '辯論終結之後，原則上要馬上評議。今天討論不完，再接著進行。', set: [set('delib', 'now')], next: 'K4.close.120' },
      { id: 'later', text: '先定兩個星期後宣判，評議的時間再說。', verdict: 'flaw', law: ['國法§81', '國法§86Ⅰ'],
        why: '這是三位法官審理時的作法。國民法官參與的案件，辯論完就評議，評議完就宣判。', set: [set('delib', 'later')], next: 'K4.close.110' },
      { id: 'home', text: '請大家各自回家想清楚，下星期把意見寄來。', verdict: 'flaw', law: ['國法§81', '國法§82Ⅱ'],
        why: '評議要全部的人一起討論，從頭到尾都參加，不能各自寫意見。', set: [set('delib', 'home')], next: 'K4.close.110' },
    ] },
  { id: 'K4.close.110', cam: 'judgeA', who: 'judge_a', law: ['國法§81'], text: '辯論終結就要評議。大家的記憶最清楚的，就是現在。', next: 'K4.close.120' },
  { id: 'K4.close.120', cam: 'nineBench', who: 'presiding', law: ['國法§81', '國法§86Ⅰ'], text: '現在休庭，隨後進行評議。評議終結之後宣示判決，時間會另外通知。', next: 'K4.close.040' },
  ...reuse(j4, 'J4.close.040', 'J4.close.040', 'K4', { 'K4.close.040': { next: 'K4.end.010' } }),
  { id: 'K4.end.010', if: out, fade: true, scene: 'briefing', cam: 'meeting', step: '評議之前', date: '2027-06-11 15:50', stage: room(at35), text: '會議室的門關上了。三位法官，六位國民法官，九個人要一起決定他有沒有罪。', next: 'K4.end.020' },
  { id: 'K4.end.020', if: no(out), fade: true, scene: 'briefing', cam: 'meeting', step: '評議之前', date: '2027-06-11 15:50', stage: room(at5), law: ['國法§82Ⅷ'], text: '會議室的門關上了。九個人要一起決定他有沒有罪。備位 2 號坐在一旁，只能聽，不能說。', next: 'END' },
];

export const docs: Doc[] = [...k3docs, ...j4docs.filter(d => d.id.startsWith('j4.'))];
