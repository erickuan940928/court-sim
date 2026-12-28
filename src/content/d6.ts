// 辯護人線　第六章：辯論到上訴。玩家是律師溫若瑾，2027 年 6 月 11 日辯論，一直到判決確定，走到結局頁。
// 檢察官、沈柏舟、羅以恩在辯論時說的話，和法官線（j4、k4）、檢察官線（a6）一致。判決由九個人決定，玩家看不到評議；票數由 verdict.ts 的 trialD 算。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C28。
//
// 旗標（f.d6）：
//   alt   'his' | 'secret' | 'push'    要不要說「就算是他做的」    how   'whole' | 'sure' | 'heart'  怎麼說證據
//   gao   'doubt' | 'blame' | 'skip'   高啟仁的疑點怎麼說          blank 'only' | 'twist' | 'lie'    血跡（外套被排除才有）
//   mild  'both' | 'none' | 'sorry'    科刑辯論                    home  'plain' | 'swear'           太太問他會不會回家
//   tell  'limit' | 'clean' | 'cold'   無罪之後羅以恩的問題        up    'his' | 'mine' | 'fear'     要不要上訴（有罪才有）
//   ground 'rule' | 'again'            上訴理由                    answer 'rule' | 'idle'            檢察官上訴，怎麼答辯（無罪才有）
//   again 'file' | 'news' | 'wait'     判決確定以後的新線索        faith 'yes' | 'open' | 'work'     你相不相信我
// 判決寫在 verdict、sentence、f.j5（主文、日期），和其他角色同一個地方，結局頁共用。
import type { Chapter, Choice, Cond, Doc, Effect, Ending, Node, RoleId, StageCue } from '../engine/types';
import { happened, silent, vary } from './deck.ts';
import { chapter as d5 } from './d5.ts';
import { ending as j5ending } from './j5.ts';
import { nine } from './people.ts';

export const chapter: Chapter = {
  id: 'D6', title: '第六章　辯論到上訴', order: 6, line: 'defender', after: 'D5', me: 'defender', ending: true, route: 'citizen', path: { ...d5.path!, go: '改由國民法官一起審判，進第六章' },
  brief: '最後一次替他說話。然後等九個人的決定，陪他走到判決確定。',
  start: 'D6.alt.010', date: '2027-06-11 08:40', audience: 0, cast: {},
  titles: { prosecutor: '檢察官', defender: '辯護人', defendant: '你的當事人', daughter: '訴訟參與人' },
  init: [...d5.init!, ...['E1', 'E2', 'E3', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: ['ev.' + e + '.investigated', true] })),
    { set: ['f.d5', { say: 'plan', tool: 'when', calls: 'line', o1: 'opinion', ruan: 'other', cai: 'fine', time: 'stop', out: 'judge', gao: 'open', old: 'confirm', his: 'hear', talk: 'his', fang: 'who', o2: 'none', last: 'regret' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.d6.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.d6.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...conds: Cond[]): Cond => ({ all: conds });
const guilty: Cond = { flag: 'f.j5.guilty' };
const coat: Cond = { eq: ['ev.E4.investigated', true] };
const life: Cond = { eq: ['f.j5.heavy', 'life'] };
const FAITH = '這一題沒有標準答案。律師不一定知道真相，也不一定要說出自己相不相信。你怎麼回答，他都會記得。';
const court: StageCue[] = [...nine(), { put: 'defendant', seat: 'cDefendant' }];
const early: StageCue[] = [{ clear: true }, { put: 'defender', seat: 'cDefender' }, { put: 'defendant', seat: 'cDefendant' }, { put: 'bailiff', seat: 'cBailiff' }];
const jail: StageCue[] = [{ clear: true }, { put: 'defendant', seat: 'jvDefendant' }, { put: 'bailiff', seat: 'jvGuard' }];

const GAO: Choice[] = [
      { id: 'doubt', text: '他到過後巷，也換過說法。這個疑點，檢方沒有解開。', verdict: 'ok', law: ['刑訴§154Ⅱ', '刑訴§161Ⅰ'],
        why: '你不用說兇手是誰。只要還有另一種合理的可能沒有排除，就不能說已經證明是沈柏舟。', set: [set('gao', 'doubt')], next: 'D6.gao.030' },
      { id: 'blame', text: '人就是他殺的，請大家想清楚。', verdict: 'flaw', law: ['國法細則§188Ⅰ④', '刑訴§154Ⅰ'],
        why: '沒有證據說他進去過。他沒有律師在這裡替他說話，你卻當著所有人的面說他殺了人。', set: [set('gao', 'blame')], next: 'D6.gao.020' },
      { id: 'skip', text: '不提。大家都聽過他作證了。', verdict: 'flaw', law: ['律師法§31', '國法§79Ⅰ③'],
        why: '三天聽了那麼多，沒有人把它接起來，就只是一件小事。你請他來，就是為了今天這一段。', set: [set('gao', 'skip')], next: 'D6.blank.010' },
];

export const nodes: Node[] = vary([
  // ── 6/11 開庭之前 ──
  { id: 'D6.alt.010', scene: 'courtCitizen', cam: 'cDefendant', light: 'day', step: '開庭之前', date: '2027-06-11 08:40', stage: early, set: [{ set: ['role', 'defender'] }], who: 'defendant', anim: { defendant: 'nervous' }, text: '今天就會有結果嗎？', next: 'D6.alt.020' },
  { id: 'D6.alt.020', cam: 'cDefender', law: ['刑法§277Ⅱ', '刑法§271Ⅰ'], text: '你可以主張無罪，也可以加一句：「就算是他做的，也沒有殺人的意思。」要加嗎？',
    choices: [
      { id: 'his', text: '把好處和壞處都說給他聽，由他決定。', verdict: 'ok', law: ['律師法§31', '刑法§277Ⅱ'],
        why: '加上去，萬一有罪，可能判得比較輕；但是大家會想，你們是不是自己也不相信。這是他的人生，要由他選。', set: [set('alt', 'his')], next: 'D6.alt.040' },
      { id: 'secret', text: '不告訴他，等一下直接在辯論的時候加上去。', verdict: 'flaw', law: ['律師法§43Ⅱ', '律師法§31'],
        why: '他三天都說自己沒有動手，他的律師最後卻說「就算是他」。這句話不能讓他在法庭上第一次聽到。', set: [set('alt', 'secret')], next: 'D6.alt.030' },
      { id: 'push', text: '勸他改口，說是吵架失手，刑度會輕很多。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38', '律師法§43Ⅱ'],
        why: '他從來沒有這樣說過。為了比較輕的刑，編一個他沒有說過的經過，就是教他說謊。', set: [set('alt', 'push')], next: 'D6.alt.030' },
    ] },
  { id: 'D6.alt.030', if: no(is('alt', 'his')), cam: 'cDefendant', who: 'defendant', text: '律師，你在想什麼？你的表情不太對。', next: 'D6.alt.035' },
  { id: 'D6.alt.035', if: no(is('alt', 'his')), cam: 'cDefender', who: 'defender', text: '……我差點替你做了決定。對不起，我說給你聽，你來選。', next: 'D6.alt.040' },
  { id: 'D6.alt.040', cam: 'cDefendant', who: 'defendant', anim: { defendant: 'calm' }, text: '不要加。我沒有做，我不要說「就算」。', next: 'D6.argue.010' },

  // ── 辯論 ──
  { id: 'D6.argue.010', fade: true, cam: 'nine', step: '辯論', date: '2027-06-11 09:00', stage: [...court, { gavel: 1 }], law: ['國法§79Ⅰ'], text: '審判長宣布開始辯論。檢察官先說，再來是被告，最後是你。', next: 'D6.argue.020' },
  { id: 'D6.argue.020', cam: 'cProsecutor', who: 'prosecutor', law: ['國法§79Ⅰ①'], text: '監視器拍到他的車，帳冊是他拿走的。隔天，他還要證人說沒聽到吵架。', next: 'D6.argue.025' },
  { id: 'D6.argue.025', if: coat, cam: 'cProsecutor', who: 'prosecutor', text: '他的袖口有羅永峻的血。他說他只是去扶人。可是，為什麼不叫救護車？', next: 'D6.argue.030' },
  { id: 'D6.argue.030', cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§2Ⅰ'], text: '高啟仁到過後巷，檢方查不到他進去工廠的證據。這一點，請各位自己衡量。', next: 'D6.argue.035' },
  { id: 'D6.argue.035', cam: 'cDefendant', who: 'defendant', law: ['國法§79Ⅰ②'], text: '我拿了公司的錢，是我不對。可是，我沒有殺人。', next: 'D6.argue.040' },
  { id: 'D6.argue.040', cam: 'cDefender', anim: { defender: 'stand' }, law: ['國法§79Ⅰ③', '刑訴§154Ⅱ', '刑訴§161Ⅰ'], text: '你站起來。這是最後一次。你要怎麼說？',
    choices: [
      { id: 'whole', text: '一項一項說：證明了什麼，還有哪一段沒有人證明。', verdict: 'ok', law: ['國法§79Ⅰ③', '刑訴§154Ⅱ'],
        why: '車子、帳冊、訊息，都承認。再指出缺的那一段：沒有人看到是誰動手。大家自己會看見那個洞。', set: [set('how', 'whole')], next: 'D6.argue.050' },
      { id: 'sure', text: '告訴大家，沈柏舟絕對是清白的，這已經證明了。', verdict: 'flaw', law: ['刑訴§154Ⅱ', '國法細則§188Ⅰ④'],
        why: '你不需要證明他清白，也沒有證明。說過頭，大家就會用這個標準看你：你證明了嗎？', set: [set('how', 'sure')], next: 'D6.argue.060' },
      { id: 'heart', text: '請大家想像，今天坐在被告席的是自己的兄弟。', verdict: 'flaw', law: ['國法細則§188Ⅱ', '國法§46'],
        why: '檢察官不能請大家把自己當成家屬，你也不能請大家把自己當成被告的家人。', set: [set('how', 'heart')], next: 'D6.argue.070' },
    ] },
  { id: 'D6.argue.050', if: is('how', 'whole'), cam: 'nineLeft', text: '5 號停下筆，往前翻了幾頁。他在找那一段，沒有找到。', next: 'D6.gao.010' },
  { id: 'D6.argue.060', if: is('how', 'sure'), cam: 'nineRight', text: '6 號皺起眉頭，在紙上寫了幾個字，後面打了一個問號。', next: 'D6.gao.010' },
  { id: 'D6.argue.070', if: is('how', 'heart'), cam: 'chief', stage: [{ gavel: 1 }], who: 'presiding', law: ['國法細則§188Ⅱ', '國法§46'], text: '辯護人，請針對證據辯論。也請各位只依照證據來判斷。', next: 'D6.gao.010' },
  { id: 'D6.gao.010', cam: 'cDefender', law: ['國法細則§188Ⅰ④', '刑訴§154Ⅱ'], text: '還有高啟仁。你要怎麼說他？', choices: GAO },
  { id: 'D6.gao.020', if: is('gao', 'blame'), cam: 'chief', who: 'presiding', law: ['國法§46', '國法細則§188Ⅱ'], text: '辯護人，沒有證據支持這句話。請各位不要拿來判斷。', next: 'D6.blank.010' },
  { id: 'D6.gao.030', if: is('gao', 'doubt'), cam: 'cDefender', who: 'defender', text: '十點零二分，沈柏舟還在講電話，高啟仁的機車已經在後巷。後門，推一下就開。', next: 'D6.blank.010' },

  // ── 外套被排除：你知道它在哪裡 ──
  { id: 'D6.blank.010', branch: [{ if: no(coat), to: 'D6.blank.020' }], next: 'D6.kin.010' },
  { id: 'D6.blank.020', next: 'D6.kin.010', if: no(coat), cam: 'cDefender', step: '沒有說出來的事', law: ['律師法§38', '國法§62Ⅶ'], text: '有一句話很有力：「檢察官拿不出他身上有血的證據。」你知道那件外套。你要說嗎？',
    choices: [
      { id: 'only', text: '不說血跡。只說檢察官提出來的證據不夠。', verdict: 'ok', law: ['國法§62Ⅶ', '律師法§38'],
        why: '外套不能用，你也不能拿「沒有外套」來占便宜。守住規則，也守住自己說的話。', set: [set('blank', 'only')], next: 'D6.kin.010' },
      { id: 'twist', text: '說：「三天下來，各位沒有看到任何血跡的證據。」', verdict: 'flaw', law: ['國法細則§188Ⅰ④', '律師法§38'],
        why: '每個字都是真的，合起來卻會讓人誤會。你知道他們為什麼沒有看到。', set: [set('blank', 'twist')], next: 'D6.blank.030' },
      { id: 'lie', text: '說：「他的衣服上，根本沒有血。」', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38', '律師法§43Ⅱ'],
        why: '你看過鑑定報告，知道這是假的。證據被排除，不會讓你可以對法院說謊。', set: [set('blank', 'lie')], next: 'D6.blank.040' },
    ] },
  { id: 'D6.blank.030', if: is('blank', 'twist'), cam: 'cVictim', text: '羅以恩看著你。他知道，你也知道。', next: 'D6.kin.010' },
  { id: 'D6.blank.040', if: is('blank', 'lie'), cam: 'cProsecutor', who: 'prosecutor', law: ['國法細則§191Ⅰ', '律師法§38'], text: '審判長，辯護人說的和事實不符，請制止。', next: 'D6.blank.050' },
  { id: 'D6.blank.050', if: is('blank', 'lie'), cam: 'chief', who: 'presiding', law: ['國法§46', '國法細則§188Ⅱ'], text: '辯護人，請收回那句話。各位請不要考慮。', next: 'D6.kin.010' },

  // ── 科刑辯論 ──
  { id: 'D6.kin.010', fade: true, cam: 'cVictim', step: '家屬表示意見', date: '2027-06-11 13:30', stage: [{ hold: 'paper', who: 'daughter' }], anim: { daughter: 'calm', defender: 'sit' }, who: 'daughter', law: ['國法§79Ⅱ', '刑訴§455-47'], text: '我媽媽每天都會幫我留一碗湯。那天晚上，湯還放在電鍋裡。', next: 'D6.kin.020' },
  { id: 'D6.kin.020', cam: 'cVictim', who: 'daughter', text: '我爸爸叫羅永峻，我媽媽叫何素雲。請大家記得他們的名字。', next: 'D6.pen.010' },
  { id: 'D6.pen.010', cam: 'cProsecutor', step: '科刑辯論', stage: [{ hold: null, who: 'daughter' }], who: 'prosecutor', law: ['國法§79Ⅱ', '刑法§271Ⅰ'], text: '如果各位認定他有罪，檢方請求兩罪都判無期徒刑。', next: 'D6.pen.020' },
  { id: 'D6.pen.020', cam: 'cDefender', law: ['國法§79Ⅱ', '刑法§57'], text: '你們主張無罪。那麼，刑度要不要談？',
    choices: [
      { id: 'both', text: '先說我們主張無罪，再請大家注意對他有利的情形。', verdict: 'ok', law: ['國法§79Ⅱ', '刑法§57'],
        why: '辯論完就不會再有機會。沒有前科、憂鬱症的病史、願意還錢，要有人說出來，這不等於認罪。', set: [set('mild', 'both')], next: 'D6.pen.030' },
      { id: 'none', text: '不談。談了，就好像承認他有罪。', verdict: 'discretion', law: ['國法§79Ⅱ', '刑訴§154Ⅰ'],
        why: '有些律師會這樣選，讓主張更一致。代價是，萬一有罪，沒有人替他說刑度為什麼應該輕一點。', set: [set('mild', 'none')], next: 'D6.last.010' },
      { id: 'sorry', text: '說他是一時衝動，現在非常後悔。', verdict: 'flaw', law: ['律師法§43Ⅱ', '律師法§31'],
        why: '這等於替他認罪。早上他才說過，不要說「就算」。', set: [set('mild', 'sorry')], next: 'D6.pen.040' },
    ] },
  { id: 'D6.pen.030', if: is('mild', 'both'), cam: 'cDefender', who: 'defender', law: ['刑法§57'], text: '我們主張無罪。就算各位有不同的看法，也請考慮他沒有前科。', next: 'D6.last.010' },
  { id: 'D6.pen.040', if: is('mild', 'sorry'), cam: 'cDefendant', who: 'defendant', text: '……我沒有這樣說。我沒有打他們。', next: 'D6.pen.045' },
  { id: 'D6.pen.045', if: is('mild', 'sorry'), cam: 'cDefender', who: 'defender', text: '我收回。被告從頭到尾都說他沒有動手，剛才是我說錯了。', next: 'D6.last.010' },
  { id: 'D6.last.010', cam: 'chief', step: '最後陳述', who: 'presiding', law: ['刑訴§290'], text: '辯論終結之前，被告還有沒有最後要說的話？', next: 'D6.last.020' },
  { id: 'D6.last.020', cam: 'cDefendant', who: 'defendant', anim: { defendant: 'sad' }, text: '我沒有救他們，轉身就走。這件事，我一輩子都對不起羅小姐。', next: 'D6.last.030' },
  { id: 'D6.last.030', cam: 'nine', stage: [{ gavel: 1 }], law: ['國法§81'], text: '辯論終結。九個人站起來，走進會議室，門關上了。', next: 'D6.wait.010' },

  // ── 等待 ──
  { id: 'D6.wait.010', fade: true, scene: 'office', cam: 'deskTop', step: '等待評議', date: '2027-06-11 17:10', stage: [{ clear: true }, { lay: 'wifePhone', at: 'desk' }], law: ['國法§85Ⅰ', '國法§86Ⅰ'], text: '沈太太打電話來：「律師，他今天會不會回家？」',
    choices: [
      { id: 'plain', text: '「我不知道。我先告訴你，兩種結果，今天晚上各會怎麼樣。」', verdict: 'ok', law: ['刑訴§316', '國法§86Ⅰ'],
        why: '無罪，羈押視為撤銷；有罪，被告會回看守所。先說清楚，沈太太才知道等一下要面對什麼。', set: [set('home', 'plain')], next: 'D6.wait.030' },
      { id: 'swear', text: '「會，你先把晚飯煮好。」', verdict: 'flaw', law: ['律師法§43Ⅱ', '國法§85Ⅰ'],
        why: '九個人在裡面談什麼，誰都不知道。你想讓他好過一點，可是這句話收不回來。', set: [set('home', 'swear')], next: 'D6.wait.020' },
    ] },
  { id: 'D6.wait.020', if: is('home', 'swear'), cam: 'deskTop', text: '他哭了。你急著再說：「對不起，我不該這樣講。我也不知道，要等宣判。」', next: 'D6.wait.030' },
  { id: 'D6.wait.030', cam: 'desk', set: [{ run: 'trialD' }, { run: 'kind' }, { run: 'paper' }], text: '你把電話放下。能說的，都說完了。', next: 'D6.wait.040' },
  { id: 'D6.wait.040', if: guilty, cam: 'desk', law: ['國法§84'], text: '法院通知，今天談不完，下一個上班日接著評議。', next: 'D6.wait.050' },
  { id: 'D6.wait.050', if: no(guilty), cam: 'desk', law: ['國法§86Ⅰ'], text: '法院通知，評議結束，馬上要宣判。', next: 'D6.say.010' },

  // ── 宣判 ──
  { id: 'D6.say.010', fade: true, scene: 'courtCitizen', cam: 'nine', step: '宣判', date: '{f.j5.day} {f.j5.hour}', stage: [...court, { all: 'stand' }], law: ['國法§86Ⅰ', '法組§84Ⅳ'], text: '「起立！」你站在沈柏舟旁邊。九個人走上法檯。', next: 'D6.say.020' },
  { id: 'D6.say.020', cam: 'chief', step: '宣示主文', who: 'presiding', law: ['國法§86Ⅱ', '刑訴§309'], text: '主文：{f.j5.main.a}', next: 'D6.say.022' },
  { id: 'D6.say.022', if: { flag: 'f.j5.main.b' }, cam: 'chief', who: 'presiding', text: '{f.j5.main.b}', next: 'D6.say.030' },
  { id: 'D6.say.030', if: guilty, cam: 'chief', who: 'presiding', law: ['國法§86Ⅱ'], text: '意思是：法院認為證據足夠，羅永峻、何素雲都是被告殺害的。', next: 'D6.say.032' },
  { id: 'D6.say.032', if: no(guilty), cam: 'chief', who: 'presiding', law: ['國法§86Ⅱ'], text: '意思是：證據還不足以證明是被告做的。這不等於法院說他一定沒有做。', next: 'D6.say.040' },
  { id: 'D6.say.040', if: guilty, cam: 'cDefendant', who: 'defendant', text: '……不是我。', next: 'D6.say.042' },
  { id: 'D6.say.042', if: guilty, cam: 'cVictim', text: '羅以恩深深吸了一口氣。他沒有哭，也沒有笑。', next: 'D6.say.044' },
  { id: 'D6.say.044', if: no(guilty), cam: 'cDefendant', text: '沈柏舟抬起頭，像是沒有聽懂那兩個字。', next: 'D6.say.060' },
  { id: 'D6.say.060', cam: 'chief', who: 'presiding', law: ['刑訴§314Ⅰ', '刑訴§349', '刑訴§350Ⅰ'], text: '不服判決，可以在收到判決書以後二十日內，向本院提出上訴狀。', next: 'D6.say.070' },
  { id: 'D6.say.070', if: guilty, cam: 'cDefender', stage: [{ all: 'sit' }, { gavel: 1 }], who: 'defender', text: '我明天去看你。先不要想，什麼都還沒有確定。', next: 'D6.say.072' },
  { id: 'D6.say.072', if: guilty, cam: 'nine', stage: [{ exit: 'bailiff', door: 'custody' }, { exit: 'defendant', door: 'custody' }], text: '沈柏舟跟著法警走進在押通道，沒有回頭。', next: 'D6.say.080' },
  { id: 'D6.say.080', if: no(guilty), cam: 'cDefense', stage: [{ all: 'sit' }, { gavel: 1 }], law: ['刑訴§316'], text: '法槌落下。羈押視為撤銷，法警往後退了一步，沒有再碰他。', next: 'D6.tell.010' },

  // ── 無罪：羅以恩的問題 ──
  { id: 'D6.tell.010', next: 'D6.tell.040', if: no(guilty), cam: 'cVictim', step: '宣判之後', who: 'daughter', anim: { daughter: 'sad' }, law: ['刑訴§154Ⅱ', '律師法§36'], text: '溫律師，你贏了。那你告訴我，是誰殺了我爸媽？',
    choices: [
      { id: 'limit', text: '「我不知道。法院只說，證據不夠證明是他。」', verdict: 'ok', law: ['刑訴§154Ⅱ', '律師法§36'],
        why: '他有權利聽到實話：這個判決沒有回答他的問題。你也只能說到這裡。', set: [set('tell', 'limit')], next: 'D6.tell.020' },
      { id: 'clean', text: '「法院已經證明，不是他做的。」', verdict: 'flaw', law: ['刑訴§154Ⅱ'],
        why: '審判長剛剛才說過，無罪不等於法院說他一定沒有做。', set: [set('tell', 'clean')], next: 'D6.tell.030' },
      { id: 'cold', text: '「這要去問檢察官，不是我的工作。」', verdict: 'flaw', law: ['律師法§43Ⅱ'],
        why: '也許沒有說錯，但是他剛聽完判決。你可以不回答案情，不必讓他覺得自己不該問。', set: [set('tell', 'cold')], next: 'D6.tell.030' },
    ] },
  { id: 'D6.tell.020', if: is('tell', 'limit'), cam: 'cVictim', who: 'daughter', text: '……至少你沒有騙我。', next: 'D6.tell.040' },
  { id: 'D6.tell.030', if: { any: [is('tell', 'clean'), is('tell', 'cold')] }, cam: 'cVictim', text: '他看著你，沒有再說話，轉身走向旁聽席的門。', next: 'D6.tell.040' },
  { id: 'D6.tell.040', branch: [{ if: guilty, to: 'D6.up.010' }], next: 'D6.back.010' },

  // ── 有罪：要不要上訴 ──
  { id: 'D6.up.010', if: guilty, fade: true, scene: 'jailVisit', cam: 'jvTop', step: '收到判決書', date: '2027-07-09 14:00', stage: [...jail, { lay: 'judgment', at: 'interview' }], law: ['刑訴§349'], text: '判決書送到了。從今天起，有二十天。', next: 'D6.up.020' },
  { id: 'D6.up.020', next: 'D6.up.050', if: guilty, cam: 'jvDefendant', who: 'defendant', anim: { defendant: 'nervous' }, law: ['刑訴§346', '刑訴§370Ⅰ'], text: '上訴有用嗎？會不會越判越重？',
    choices: [
      { id: 'his', text: '說明高等法院會看什麼、機會有多大，由他決定。', verdict: 'ok', law: ['刑訴§346', '刑訴§370Ⅰ', '國法§91'],
        why: '只有他上訴，原則上不能判得更重。但是高等法院會尊重一審的判斷，機會不大。這些都要先讓他知道。', set: [set('up', 'his')], next: 'D6.up.040' },
      { id: 'mine', text: '不用問他，你今天就替他上訴。', verdict: 'flaw', law: ['刑訴§346', '律師法§31'],
        why: '辯護人可以替他上訴，但是不能違反他說清楚的意思。他就坐在你面前，先問他。', set: [set('up', 'mine')], next: 'D6.up.030' },
      { id: 'fear', text: '「算了吧，上訴可能會判得更重。」', verdict: 'flaw', law: ['刑訴§370Ⅰ', '律師法§31'],
        why: '只有被告這一邊上訴，原則上不能判得更重，除非一審用錯法條。這樣說，會讓他因為誤會而放棄。', set: [set('up', 'fear')], next: 'D6.up.030' },
    ] },
  { id: 'D6.up.030', if: both(guilty, no(is('up', 'his'))), cam: 'jvDefendant', who: 'defender', law: ['刑訴§346', '刑訴§370Ⅰ'], text: '我說得不對。只有你上訴，原則上不會更重。要不要上訴，你決定。', next: 'D6.up.040' },
  { id: 'D6.up.040', if: guilty, cam: 'jvDefendant', who: 'defendant', text: '我要上訴。就算只剩一次機會，我也要再說一次。', next: 'D6.up.050' },
  { id: 'D6.up.050', next: 'D6.high.010', if: guilty, fade: true, scene: 'office', cam: 'desk', light: 'night', step: '上訴理由', date: '2027-07-16 21:00', stage: [{ clear: true }], law: ['刑訴§361Ⅱ', '國法§91', '國法§92Ⅰ'], text: '你打開空白的書狀。上訴理由要怎麼寫？',
    choices: [
      { id: 'rule', text: '指出判決哪一段推理不合理，還有漏掉了什麼。', verdict: 'ok', law: ['刑訴§361Ⅱ', '國法§92Ⅰ', '刑訴§310②'],
        why: '高等法院要看到具體的錯誤。例如，高啟仁的疑點對他有利，判決為什麼不採，有沒有說明。', set: [set('ground', 'rule')], next: 'D6.high.010' },
      { id: 'again', text: '把辯論的內容再寫一遍，請高等法院重新判斷。', verdict: 'flaw', law: ['國法§91', '國法§92Ⅰ'],
        why: '上訴不是重來一次。只是看法不同，高等法院不能因此推翻一審認定的事實。', set: [set('ground', 'again')], next: 'D6.up.060' },
    ] },
  { id: 'D6.up.060', if: is('ground', 'again'), cam: 'desk', law: ['國法§92Ⅰ'], text: '寫到第三頁，你停下來，全部刪掉，從「一審錯在哪裡」重新開始。', next: 'D6.high.010' },

  // ── 無罪：回家、檢察官上訴 ──
  { id: 'D6.back.010', if: no(guilty), fade: true, scene: 'office', cam: 'deskLeft', light: 'day', step: '檢察官上訴', date: '2027-07-23 10:00', stage: [{ clear: true }, { put: 'defendant', seat: 'deskLeft' }], who: 'defendant', anim: { defendant: 'nervous' }, law: ['刑訴§344Ⅰ'], text: '檢察官上訴了。我是不是又要被關？', next: 'D6.back.020' },
  { id: 'D6.back.020', next: 'D6.high.010', if: no(guilty), cam: 'deskLeft', law: ['國法§92Ⅰ', '國法§91'], text: '上訴書放在你的手邊。你要怎麼做？',
    choices: [
      { id: 'rule', text: '寫答辯狀：一審的判斷沒有違背經驗法則，高等法院應該尊重。', verdict: 'ok', law: ['國法§92Ⅰ', '國法§91'],
        why: '上訴的重點不是再證明一次，而是說明一審的判斷站得住。也要告訴他，還沒有確定，要繼續到庭。', set: [set('answer', 'rule')], next: 'D6.high.010' },
      { id: 'idle', text: '已經判無罪了，不用理它。', verdict: 'flaw', law: ['律師法§31', '刑訴§344Ⅰ'],
        why: '無罪還沒有確定。檢察官說了理由，你不回應，法官聽到的就只有一邊。', set: [set('answer', 'idle')], next: 'D6.back.030' },
    ] },
  { id: 'D6.back.030', if: is('answer', 'idle'), cam: 'deskLeft', who: 'defendant', text: '可是上面寫了十幾頁，都在說我。……真的不用回嗎？', next: 'D6.back.035' },
  { id: 'D6.back.035', if: is('answer', 'idle'), cam: 'deskLeft', who: 'defender', text: '你說得對，要回。我們一頁一頁看。', next: 'D6.high.010' },

  // ── 上級審 ──
  { id: 'D6.high.010', fade: true, scene: 'office', cam: 'deskTop', light: 'day', step: '高等法院', date: '2027-12-17 15:00', stage: [{ clear: true }, { lay: 'appeal', at: 'desk' }], set: [{ run: 'appeal' }], text: '十二月，高等法院的判決送到了。', next: 'D6.high.020' },
  { id: 'D6.high.020', cam: 'deskTop', law: ['刑訴§368', '國法§92Ⅰ'], text: '{f.j5.up.result}', next: 'D6.high.030' },
  { id: 'D6.high.030', cam: 'deskTop', text: '理由寫著：{f.j5.up.why}', next: 'D6.high.040' },
  { id: 'D6.high.040', branch: [{ if: guilty, to: 'D6.high.060' }], next: 'D6.high.050' },
  { id: 'D6.high.050', if: no(guilty), cam: 'deskTop', law: ['速審法§9Ⅰ'], text: '第二審維持無罪，再上訴的理由限制得更嚴。檢察官沒有再上訴，判決確定。', next: 'D6.free.010' },
  { id: 'D6.high.060', if: guilty, fade: true, cam: 'deskTop', step: '最高法院', date: '2028-04-14 15:00', stage: [{ lay: 'appeal', at: 'desk' }], law: ['刑訴§377'], text: '隔年四月，最高法院駁回上訴。判決確定。', next: 'D6.new.010' },

  // ── 有罪確定：新線索 ──
  { id: 'D6.new.010', if: guilty, fade: true, cam: 'deskTop', step: '一份陳述書', date: '2028-06-08 16:00', stage: [{ lay: 'visitNote', at: 'desk' }], law: ['刑訴§420Ⅰ⑥'], text: '後巷那位住戶又找到你。他說，那天晚上還聽到有人跑過去，機車才發動。', branch: [{ if: { eq: ['f.card.lane', 'heard'] }, to: 'D6.new.015' }], next: 'D6.new.020' },
  { id: 'D6.new.015', if: { eq: ['f.card.lane', 'heard'] }, cam: 'desk', text: '他在法庭上沒有說過這一句。他說，那天太緊張，回家才想起來。', next: 'D6.new.020' },
  { id: 'D6.new.020', next: 'D6.faith.010', if: guilty, cam: 'desk', law: ['刑訴§420Ⅰ⑥', '刑訴§420Ⅲ', '刑訴§427②'], text: '「有人跑過去」，卷裡從來沒有這一句。你要怎麼做？',
    choices: [
      { id: 'file', text: '先查證，請他寫清楚，再問沈柏舟要不要聲請再審。', verdict: 'ok', law: ['刑訴§420Ⅰ⑥', '刑訴§420Ⅲ', '刑訴§427②'],
        why: '新的證據要和原來的證據一起看，足以動搖判決才可以再審。聲請的人是他，查證是你的工作。', set: [set('again', 'file')], next: 'D6.new.040' },
      { id: 'news', text: '馬上開記者會，宣布他是冤枉的。', verdict: 'flaw', law: ['刑訴§420Ⅰ⑥', '律師法§31'],
        why: '還沒有查證，也沒有問過他。住戶沒有看到人，只聽到聲音。說得太早，反而害了這條線索。', set: [set('again', 'news')], next: 'D6.new.030' },
      { id: 'wait', text: '光憑這一句很難成功。先告訴他實情，再繼續找。', verdict: 'discretion', law: ['刑訴§420Ⅰ⑥', '刑訴§420Ⅲ'],
        why: '同樣的理由被駁回以後，不能再用一次。等證據多一點再聲請，也是負責的選擇，但是他要多等。', set: [set('again', 'wait')], next: 'D6.faith.010' },
    ] },
  { id: 'D6.new.030', if: is('again', 'news'), cam: 'desk', text: '電話拿起來，你又放下。你先打給那位住戶，約好明天見面。', next: 'D6.new.040' },
  { id: 'D6.new.040', if: { any: [is('again', 'file'), is('again', 'news')] }, cam: 'desk', law: ['刑訴§420Ⅰ⑥'], text: '查證花了三個星期。沈柏舟在聲請書上簽了名。法院會不會准，沒有人知道。', next: 'D6.faith.010' },

  // ── 無罪確定 ──
  { id: 'D6.free.010', if: no(guilty), fade: true, cam: 'deskLeft', step: '確定之後', date: '2028-01-25 10:00', stage: [{ clear: true }, { put: 'defendant', seat: 'deskLeft' }], who: 'defendant', anim: { defendant: 'calm' }, text: '確定了。可是巷口的人看到我，還是會走到對面去。', next: 'D6.free.020' },
  { id: 'D6.free.020', if: no(guilty), cam: 'deskLeft', who: 'defendant', text: '公司那筆錢，我會還。那是我做的，我自己面對。', next: 'D6.faith.010' },

  // ── 他最後的問題 ──
  { id: 'D6.faith.010', branch: [{ if: guilty, to: 'D6.faith.015' }], next: 'D6.faith.030' },
  { id: 'D6.faith.015', if: guilty, fade: true, scene: 'jailVisit', cam: 'jail', step: '最後的問題', date: '2028-07-05 14:00', stage: jail, text: '判決確定以後，他從看守所換到監獄。律師接見的房間，長得都差不多。', next: 'D6.faith.020' },
  { id: 'D6.faith.020', if: guilty, cam: 'jvDefendant', who: 'defendant', anim: { defendant: 'calm' }, text: '快兩年了。每次都是你來。', next: 'D6.faith.040' },
  { id: 'D6.faith.030', if: no(guilty), cam: 'deskLeft', step: '最後的問題', who: 'defendant', text: '有一件事，我一直想問你。', next: 'D6.faith.050' },
  { id: 'D6.faith.040', next: 'D6.end.010', if: guilty, cam: 'jvDefendant', who: 'defendant', text: '律師，你心裡，到底相不相信我？',
    choices: [
      { id: 'yes', text: '「我相信你。」', verdict: 'discretion', law: ['律師法§31'], why: FAITH, set: [set('faith', 'yes')], next: 'D6.end.010' },
      { id: 'open', text: '「我不知道那天晚上的事。我只知道，他們沒有證明。」', verdict: 'discretion', law: ['刑訴§154Ⅱ'], why: FAITH, set: [set('faith', 'open')], next: 'D6.end.010' },
      { id: 'work', text: '「不管我相不相信，我都會坐在你旁邊。」', verdict: 'discretion', law: ['律師法§31'], why: FAITH, set: [set('faith', 'work')], next: 'D6.end.010' },
    ] },
  { id: 'D6.faith.050', next: 'D6.end.010', if: no(guilty), cam: 'deskLeft', who: 'defendant', text: '你心裡，到底相不相信我？',
    choices: [
      { id: 'yes', text: '「我相信你。」', verdict: 'discretion', law: ['律師法§31'], why: FAITH, set: [set('faith', 'yes')], next: 'D6.end.010' },
      { id: 'open', text: '「我不知道那天晚上的事。我只知道，他們沒有證明。」', verdict: 'discretion', law: ['刑訴§154Ⅱ'], why: FAITH, set: [set('faith', 'open')], next: 'D6.end.010' },
      { id: 'work', text: '「不管我相不相信，我都會坐在你旁邊。」', verdict: 'discretion', law: ['律師法§31'], why: FAITH, set: [set('faith', 'work')], next: 'D6.end.010' },
    ] },
  { id: 'D6.end.010', if: guilty, cam: 'jvDefendant', text: '他想了很久，點點頭，沒有再問。', next: 'D6.end.020' },
  { id: 'D6.end.020', if: no(guilty), cam: 'deskLeft', text: '他想了很久，點點頭，沒有再問。', next: 'D6.end.030' },
  { id: 'D6.end.030', fade: true, scene: 'office', cam: 'desk', light: 'night', step: '晚上', stage: [{ clear: true }, { lay: 'caseFile', at: 'desk' }], next: 'D6.end.040' },
  { id: 'D6.end.040', cam: 'deskTop', text: '你合上卷宗。第一頁的日期，是 2026 年 10 月 17 日，深夜的那通電話。', next: 'END' },
], [
  ['D6.argue.025', happened.open, '第一份鑑定說，他袖口的血和羅永峻相符。他說他只是去扶人。可是，為什麼不叫救護車？'],
  ['D6.gao.010', silent, '還有高啟仁。你要怎麼說他？', { next: 'D6.blank.010', choices: GAO.map((c) => c.id === 'doubt' ? { ...c, text: '他到過後巷，問他做什麼，他不肯說。這個疑點，檢方沒有解開。' } : c) }],
]);

const ME: RoleId[] = ['defender'];
export const docs: Doc[] = [
  { id: 'd6.argue', title: '辯論的重點', for: ME, if: { flag: 'f.d6.gao' }, body: ['結論：請求判決無罪。', '不爭執：他的車進出巷口、拿走帳冊、傳訊息給阮氏秋。', '沒有證明的：是誰動手，是幾個人動手。', '沈柏舟決定，不主張「就算是他做的」。'] },
  { id: 'd6.main', title: '第一審判決', for: ME, if: { eq: ['f.j5.guilty', true] }, body: ['{f.j5.main.all}', '國民法官法庭評議之後，認定被告有罪。', { if: both(life, is('mild', 'none')), text: '判決寫著：辯護人沒有對刑度表示意見。' }] },
  { id: 'd6.free', title: '第一審判決', for: ME, if: { eq: ['f.j5.guilty', false] }, body: ['{f.j5.main.all}', '不能證明被告犯罪，應該判決無罪。'] },
  { id: 'd6.up', title: '高等法院判決', for: ME, if: { flag: 'f.j5.up' }, body: ['{f.j5.up.result}', '理由：{f.j5.up.why}'] },
];

const truth = (t: string): Cond => ({ eq: ['truth', t] });
export const ending: Ending = {
  truth: j5ending.truth,
  // 由上往下，第一個成立的就顯示
  match: [
    { if: both(guilty, truth('C')), text: '他一直說的是真話。法院判他有罪，動手的卻是別人。' },
    { if: both(guilty, truth('B')), text: '他對你說了謊。人是他打死的，只是他沒有告訴你，事情是怎麼開始的。' },
    { if: guilty, text: '他對你說了謊，從第一個晚上就是。法院判他有罪，和事實相符。' },
    { if: truth('C'), text: '他一直說的是真話。法院判他無罪，和事實相符。真正動手的人，還沒有被起訴。' },
    { if: {}, text: '他對你說了謊。動手的人是他，但是證據不夠，就不能處罰他。你守住的，是這條規則。' },
  ],
  close: '辯護人也看不到真相。能做的，是讓他不用一個人面對，也不讓沒有證明的事變成事實。',
};
