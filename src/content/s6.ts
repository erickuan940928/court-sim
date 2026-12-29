// 被告線　第六章：最後陳述。玩家就是沈柏舟，2027 年 6 月 11 日辯論，一直到判決確定、執行，走到結局頁。
// 日期、辯論、上級審，和檢察官線（a6）、辯護人線（d6）一致。判決由九個人決定，玩家看不到評議；算法是 verdict.ts 的 askS、trialS。
// 死刑執行照《執行死刑規則》的順序，從他的眼睛看出去；麻醉之後他沒有知覺，鏡頭離開他，把過程拍完。不做傷口、血。
// 真相只有旁白和他自己的話可以說。對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C34。
//
// 旗標（f.s6）：
//   turn  'tell' | 'hold' | 'back'       辯論以前最後一次改變主意   guilty true | false      最後算不算認罪
//   ask   'death' | 'life' | 'years'     檢察官求什麼刑（askS）      last  'sorry' | 'save' | 'deny' | 'blame' | 'mute'  最後陳述
//   up    'yes' | 'no'                   要不要上訴（有罪、不是死刑）  meet  'tell' | 'not' | 'mute'  羅以恩來看你
//   retry 'file' | 'no'                  後巷住戶的陳述書            door  'tell' | 'mute' | 'lie'   無罪以後，羅以恩問你
//   word  'truth' | 'wife' | 'none'      最後的留言                 see   true | false              要不要看刑場
//   think 'keep' | 'end' | 'open'        怎麼想死刑
// 判決寫在 verdict、sentence、f.j5（主文、日期），和其他角色同一個地方，結局頁共用。
import type { Chapter, Cond, Doc, Effect, Ending, Node, RoleId, StageCue } from '../engine/types';
import { happened, vary } from './deck.ts';
import { ending as j5ending } from './j5.ts';
import { nine } from './people.ts';
import { chapter as s5, docs as before } from './s5.ts';

export const chapter: Chapter = {
  id: 'S6', title: '第六章　最後陳述', order: 6, line: 'defendant', after: 'S5', me: 'defendant', ending: true, route: 'citizen', path: { ...s5.path!, go: '改由國民法官一起審判，進第六章' },
  brief: '最後一次說話的機會。然後，九個人會決定你剩下的人生。',
  start: 'S6.turn.010', date: '2027-06-11 08:40', audience: 0, cast: {},
  titles: { prosecutor: '檢察官', defender: '你的律師', defender_plain: '你的律師', daughter: '訴訟參與人', clerk_inv: '書記官', expert_fang: '法醫師' },
  init: [...s5.init!, ...['E1', 'E2', 'E3', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: ['ev.' + e + '.investigated', true] })),
    { set: ['f.s5', { plea: 'deny', guilty: false, ruan: 'hear', gao: 'saw', talk: 'all', why: 'fear', juror: 'think', look: 'meet' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.s6.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.s6.' + path, value] });
const was = (path: string, value: unknown): Cond => ({ eq: ['f.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...all: Cond[]): Cond => ({ all });
const T = (t: 'A' | 'B' | 'C'): Cond => ({ eq: ['truth', t] });
const mine = no(T('C')), notMine = T('C');
/** 他自己認不認；found＝法院判有罪 */
const plead = is('guilty', true), found: Cond = { flag: 'f.j5.found' };
const heavy = (x: string): Cond => ({ eq: ['f.j5.heavy', x] });
const dead = both(found, heavy('death')), jail = both(found, no(heavy('death')));
const knows: Cond = { any: [was('s2.say', 'truth'), was('s3.tell', 'truth')] };
const coat: Cond = { eq: ['ev.E4.investigated', true] };
const seeing: Cond = { flag: 'f.s6.see' };
const WHY = '這一題沒有標準答案。支持和反對的人，都有自己的理由。法律現在的規定，是最嚴重的案件才可以，而且每一步都要最嚴格。';
const court: StageCue[] = [...nine(), { remove: 'candidate_28' }, { put: 'wife', seat: 'guest2' }];
const meet: StageCue[] = [{ clear: true }, { put: 'defender_plain', seat: 'jsSeat' }, { put: 'jailer', seat: 'jvGuard' }, { hold: 'paper', who: 'defender_plain' }];

export const nodes: Node[] = vary([
  // ── 6/11 辯論以前 ──
  { id: 'S6.turn.010', scene: 'courtCitizen', cam: 'cDefender', light: 'day', step: '開庭以前', date: '2027-06-11 08:40', stage: [{ clear: true }, { put: 'defender', seat: 'cDefender' }, { put: 'bailiff', seat: 'cBailiff' }], set: [{ set: ['role', 'defendant'] }], who: 'defender', text: '今天辯論。在那之前，你有沒有什麼想改變的？', next: 'S6.turn.020' },
  { id: 'S6.turn.020', if: both(mine, was('s5.guilty', false)), cam: 'cDefender', law: ['刑訴§156Ⅱ', '刑法§57⑩'], text: '你看著空的法檯。再過二十分鐘，那裡會坐滿九個人。', next: 'S6.turn.030',
    choices: [
      { id: 'tell', text: '「我想承認。今天就說。」', verdict: 'discretion', law: ['刑訴§156Ⅱ', '刑法§57⑩'],
        why: '很晚了，但是還沒有太晚。他們聽了三天，今天會第一次聽到你說實話。', set: [set('turn', 'tell'), set('guilty', true)], next: 'S6.turn.060' },
      { id: 'hold', text: '「沒有。照原來的說。」', verdict: 'discretion', law: ['刑訴§154Ⅱ', '刑訴§156Ⅳ'],
        why: '你有權利到最後都不承認。法院不能因為你否認，就加重你的刑。', set: [set('turn', 'hold'), set('guilty', false)], next: 'S6.turn.070' },
    ] },
  { id: 'S6.turn.030', if: both(notMine, was('s5.guilty', true)), cam: 'cDefender', law: ['刑訴§156Ⅰ'], text: '「你昨天說不出打了幾下。」溫若瑾看著你，「沈先生，這是最後一次機會。」', next: 'S6.turn.040',
    choices: [
      { id: 'back', text: '「我沒有做。我要自己跟他們說。」', verdict: 'ok', law: ['刑訴§156Ⅰ'],
        why: '你的自白和證據對不上，九個人昨天就看到了。你說出為什麼會認，他們才能重新想一次。', set: [set('turn', 'back'), set('guilty', false)], next: 'S6.turn.065' },
      { id: 'hold', text: '「就這樣吧。」', verdict: 'flaw', law: ['刑訴§156Ⅰ', '刑訴§156Ⅱ'],
        why: '你替別人坐進去，外面那個人就永遠不會被找到。羅以恩以為他知道答案，其實他不知道。', set: [set('turn', 'hold'), set('guilty', true)], next: 'S6.argue.010' },
    ] },
  { id: 'S6.turn.040', if: both(mine, was('s5.guilty', true)), cam: 'cDefender', set: [set('turn', 'hold'), set('guilty', true)], text: '你搖搖頭。該說的，你昨天說了。', next: 'S6.turn.050' },
  { id: 'S6.turn.050', if: both(notMine, was('s5.guilty', false)), cam: 'cDefender', set: [set('turn', 'hold'), set('guilty', false)], text: '你搖搖頭。你沒有做的事，再問一百次，也是一樣的答案。', next: 'S6.argue.010' },
  { id: 'S6.turn.060', if: is('turn', 'tell'), cam: 'cDefender', who: 'defender', text: '……好。等一下輪到你的時候，你自己說。我會在你旁邊。', next: 'S6.argue.010' },
  { id: 'S6.turn.065', if: is('turn', 'back'), cam: 'cDefender', who: 'defender', text: '好。慢慢說，從那輛車開始說。', next: 'S6.argue.010' },
  { id: 'S6.turn.070', if: both(is('turn', 'hold'), mine, knows, no(plead)), cam: 'cDefender', who: 'defender', law: ['律師法§38', '刑訴§154Ⅱ'], text: '那我會說檢察官證明了多少，還差多少。我不會說你沒有做。你知道為什麼。', next: 'S6.argue.010' },

  // ── 辯論 ──
  { id: 'S6.argue.010', fade: true, cam: 'cProsecutor', step: '辯論', date: '2027-06-11 09:00', stage: [...court, { gavel: 1 }], who: 'prosecutor', law: ['國法§79Ⅰ①'], text: '監視器拍到他的車，帳冊是他拿走的。隔天，他還要證人說沒聽到吵架。', next: 'S6.argue.020' },
  { id: 'S6.argue.020', if: coat, cam: 'cProsecutor', who: 'prosecutor', text: '他的袖口有羅永峻的血。', next: 'S6.argue.030' },
  { id: 'S6.argue.030', if: was('s3.note', 'yes'), cam: 'cProsecutor', who: 'prosecutor', law: ['刑法§57⑩'], text: '在看守所裡，他還寫紙條叫證人改口。一個人沒有做，為什麼要這樣？', next: 'S6.argue.040' },
  { id: 'S6.argue.040', cam: 'chief', who: 'presiding', law: ['國法§79Ⅰ②'], text: '被告，換你就事實辯論。', next: 'S6.argue.050' },
  { id: 'S6.argue.050', if: is('turn', 'tell'), cam: 'nine', text: '你站起來：「我騙了你們三天。是我做的。」法庭裡靜得聽得到冷氣的聲音。', next: 'S6.argue.055' },
  { id: 'S6.argue.055', if: is('turn', 'back'), cam: 'nine', text: '你站起來：「我昨天說的是假的。我沒有打他們。我太累了，只想讓它結束。」', next: 'S6.argue.060' },
  { id: 'S6.argue.060', if: both(is('turn', 'hold'), plead), cam: 'nine', text: '你站起來：「我沒有要辯論的。」你又坐下。', next: 'S6.argue.070' },
  { id: 'S6.argue.070', if: both(is('turn', 'hold'), no(plead)), cam: 'nine', text: '你站起來：「我拿了公司的錢，是我不對。可是，我沒有殺人。」', next: 'S6.argue.080' },
  { id: 'S6.argue.080', if: is('turn', 'tell'), cam: 'cVictim', text: '羅以恩站了起來，又坐下。旁邊的人握住他的手。', next: 'S6.argue.090' },
  { id: 'S6.argue.090', if: plead, cam: 'cDefender', who: 'defender', law: ['刑法§57⑩', '刑訴§156Ⅱ'], text: '他承認了。請各位看清楚他做了什麼，也看清楚他後來做了什麼。', next: 'S6.argue.100' },
  { id: 'S6.argue.100', if: no(plead), cam: 'cDefender', who: 'defender', law: ['國法§79Ⅰ③', '刑訴§154Ⅱ'], text: '檢察官證明他去過、他拿了帳冊、他害怕。中間那一段，沒有人證明。請各位只看證據。', next: 'S6.kin.010' },
  { id: 'S6.kin.010', fade: true, cam: 'cVictim', step: '家屬表示意見', date: '2027-06-11 13:30', who: 'daughter', law: ['刑訴§455-47', '國法§79Ⅱ'], text: '我媽媽每天都會幫我留一碗湯。那天晚上，湯還放在電鍋裡。', next: 'S6.kin.020' },
  { id: 'S6.kin.020', cam: 'cVictim', who: 'daughter', text: '我爸爸叫羅永峻，我媽媽叫何素雲。請大家記得他們的名字。', next: 'S6.kin.030' },
  { id: 'S6.kin.030', cam: 'cVictim', set: [{ run: 'askS' }], text: '你低著頭。你記得那碗湯的味道。', next: 'S6.pen.010' },
  { id: 'S6.pen.010', if: is('ask', 'death'), cam: 'cProsecutor', step: '科刑辯論', who: 'prosecutor', law: ['國法§79Ⅱ', '憲判8'], text: '他事先準備，殺害兩個人，事後妨害追查。檢方請求，兩罪都判處死刑。', next: 'S6.pen.020' },
  { id: 'S6.pen.020', if: is('ask', 'life'), cam: 'cProsecutor', step: '科刑辯論', who: 'prosecutor', law: ['國法§79Ⅱ'], text: '如果各位認定他有罪，檢方請求兩罪都判無期徒刑。', next: 'S6.pen.030' },
  { id: 'S6.pen.030', if: is('ask', 'years'), cam: 'cProsecutor', step: '科刑辯論', who: 'prosecutor', law: ['國法§79Ⅱ', '刑法§57⑩'], text: '他承認犯行，也開始還公司的錢。檢方請求判處有期徒刑，期間由各位決定。', next: 'S6.pen.040' },
  { id: 'S6.pen.040', if: is('ask', 'death'), cam: 'cCrowd', text: '你聽到那兩個字，第一個動作是轉頭找太太。他沒有看你，他看著檢察官。', next: 'S6.pen.050' },
  { id: 'S6.pen.050', if: is('ask', 'death'), cam: 'cDefender', who: 'defender', law: ['憲判8'], text: '死刑只能用在情節最嚴重的案件，每一個條件都要證明。請各位一項一項想。', next: 'S6.last.010' },

  // ── 最後陳述 ──
  { id: 'S6.last.010', cam: 'chief', step: '最後陳述', who: 'presiding', law: ['刑訴§290'], text: '辯論終結以前，被告還有沒有最後要說的話？', next: 'S6.last.020' },
  { id: 'S6.last.020', if: plead, cam: 'cVictim', law: ['刑訴§290', '刑法§57⑩'], text: '你轉向羅以恩那一邊。沒有人可以打斷你。', next: 'S6.last.030',
    choices: [
      { id: 'sorry', text: '「對不起。我不求你原諒。」', verdict: 'discretion', law: ['刑訴§290'],
        why: '這是你想說的話，不是為了刑度。他不必回應，也不必原諒。', set: [set('last', 'sorry')], next: 'S6.last.050' },
      { id: 'save', text: '「他們倒下以後，我還有機會打電話。我沒有打。」', verdict: 'discretion', law: ['刑訴§290'],
        why: '你說出他最想知道、也最難聽的一件事。這是他的權利，也是你欠他的。', set: [set('last', 'save')], next: 'S6.last.050' },
      { id: 'mute', text: '張開嘴，又閉上。', verdict: 'discretion', law: ['刑訴§290'],
        why: '你可以不說。只是這是最後一次，你能在他面前說話。', set: [set('last', 'mute')], next: 'S6.last.050' },
    ] },
  { id: 'S6.last.030', if: no(plead), cam: 'nine', law: ['刑訴§290', '刑訴§156Ⅳ'], text: '你轉向那九個人。沒有人可以打斷你。', next: 'S6.last.050',
    choices: [
      { id: 'save', text: '「我沒有打電話救他們。這件事，我一輩子對不起羅小姐。」', verdict: 'discretion', law: ['刑訴§290'],
        why: '你沒有承認殺人，但是承認了你真的沒有做的那件事。', set: [set('last', 'save')], next: 'S6.last.050' },
      { id: 'deny', text: '「人不是我殺的。請你們相信我。」', verdict: 'discretion', law: ['刑訴§290', '刑訴§154Ⅱ'],
        why: '這是你的權利。他們要依照證據決定，不是依照相不相信你。', set: [set('last', 'deny')], next: 'S6.last.050' },
      { id: 'blame', text: '「你們應該去抓高啟仁！」', verdict: 'flaw', law: ['刑訴§290', '刑訴§154Ⅰ'],
        why: '最後一句話，你拿來指控別人，而且沒有證據。九個人會帶著這句話走進評議室。', set: [set('last', 'blame')], next: 'S6.last.040' },
      { id: 'mute', text: '「沒有。」', verdict: 'discretion', law: ['刑訴§290', '刑訴§156Ⅳ'],
        why: '你可以不說。審判長問過你，這個程序就完成了。', set: [set('last', 'mute')], next: 'S6.last.050' },
    ] },
  { id: 'S6.last.040', if: is('last', 'blame'), cam: 'chief', who: 'presiding', law: ['國法§46'], text: '請各位只依照調查過的證據判斷。', next: 'S6.last.050' },
  { id: 'S6.last.050', cam: 'nine', set: [{ run: 'trialS' }, { run: 'paper' }], law: ['國法§81'], text: '辯論終結。九個人站起來，走進會議室，門關上了。', next: 'S6.last.055' },
  { id: 'S6.last.055', if: { eq: ['verdict.luo', 'murder'] }, set: [{ set: ['f.j5.found', true] }], next: 'S6.wait.010' },

  // ── 等 ──
  { id: 'S6.wait.010', fade: true, scene: 'holding', cam: 'holding', step: '等待', date: '2027-06-11 17:10', stage: [{ clear: true }, { put: 'bailiff', seat: 'hdBailiff' }], text: '候審室。你坐在第一天坐過的那張長椅上。沒有人知道要等多久。', next: 'S6.wait.020' },
  { id: 'S6.wait.020', cam: 'hdBailiff', who: 'bailiff', text: '要不要喝水？……我在這裡做十二年了。我也不知道他們會怎麼決定。', next: 'S6.wait.030' },
  { id: 'S6.wait.030', if: found, cam: 'hdBailiff', law: ['國法§81'], text: '他接了一通電話：「今天談不完，星期一接著評議。」你又回到舍房，過了兩個晚上。', next: 'S6.wait.040' },
  { id: 'S6.wait.040', if: no(found), cam: 'hdBailiff', who: 'bailiff', text: '……評議結束了。走吧，要宣判了。', next: 'S6.say.010' },

  // ── 宣判 ──
  { id: 'S6.say.010', fade: true, scene: 'courtCitizen', cam: 'nine', step: '宣判', date: '{f.j5.day} {f.j5.hour}', stage: [...court, { all: 'stand' }], law: ['國法§86Ⅰ'], text: '「起立！」九個人走上法檯。你想從他們的臉上看出什麼。4 號沒有看你。', next: 'S6.say.020' },
  { id: 'S6.say.020', cam: 'chief', step: '宣示主文', who: 'presiding', law: ['刑訴§225Ⅰ'], text: '主文：{f.j5.main.a}', next: 'S6.say.022' },
  { id: 'S6.say.022', if: { flag: 'f.j5.main.b' }, cam: 'chief', who: 'presiding', text: '{f.j5.main.b}', next: 'S6.say.030' },
  { id: 'S6.say.030', if: both(found, no(plead)), cam: 'chief', who: 'presiding', text: '意思是：法院認為證據足夠，羅永峻、何素雲都是被告殺害的。', next: 'S6.say.032' },
  { id: 'S6.say.032', if: both(found, plead), cam: 'chief', who: 'presiding', law: ['刑訴§156Ⅱ'], text: '被告承認犯行，也有其他證據可以證明，所以認定有罪。', next: 'S6.say.034' },
  { id: 'S6.say.034', if: no(found), cam: 'chief', who: 'presiding', law: ['刑訴§154Ⅱ', '刑訴§301Ⅰ'], text: '意思是：證據還不足以證明是被告做的。這不等於法院說他一定沒有做。', next: 'S6.say.040' },
  { id: 'S6.say.040', if: dead, cam: 'chief', text: '死刑。你聽懂了那兩個字，但是它們好像在說一個很遠的人。', next: 'S6.say.042' },
  { id: 'S6.say.042', if: dead, cam: 'chief', who: 'presiding', law: ['刑訴§344Ⅴ'], text: '本案宣告死刑。不必等上訴，本院會依職權送高等法院審判。', next: 'S6.say.044' },
  { id: 'S6.say.044', if: both(jail, notMine), cam: 'cDefender', text: '你聽到自己說：「不是我。」聲音很小，只有溫若瑾聽到。', next: 'S6.say.046' },
  { id: 'S6.say.046', if: both(jail, mine, no(plead)), cam: 'cVictim', text: '他們說對了。你應該生氣的，你卻只覺得累。', next: 'S6.say.048' },
  { id: 'S6.say.048', if: both(jail, mine, plead), cam: 'cVictim', text: '你把主文聽完，一個字都沒有漏。羅以恩也是。', next: 'S6.say.050' },
  { id: 'S6.say.050', if: both(no(found), mine), cam: 'cVictim', text: '無罪。羅以恩轉過頭看你。他不知道，你知道。', next: 'S6.say.052' },
  { id: 'S6.say.052', if: both(no(found), notMine), cam: 'cVictim', text: '無罪。你想笑，又想哭。然後你看到羅以恩的臉：對他來說，什麼都沒有結束。', next: 'S6.say.054' },
  { id: 'S6.say.054', if: found, cam: 'cCrowd', stage: [{ all: 'sit' }], text: '法警站到你旁邊。你回頭看了旁聽席一眼。太太還坐在那裡，沒有動。', next: 'S6.say.056' },
  { id: 'S6.say.056', if: no(found), cam: 'cDefender', who: 'defender', law: ['刑訴§316'], text: '羈押視為撤銷。沈先生，你今天可以回家了。', branch: [{ if: no(found), to: 'S6.free.010' }], next: 'S6.up.010' },

  // ── 有罪、不是死刑：上訴 ──
  { id: 'S6.up.010', if: jail, fade: true, scene: 'jailMeet', cam: 'jsSeat', step: '判決書', date: '2027-07-09 14:00', stage: meet, who: 'defender_plain', law: ['刑訴§349', '刑訴§370Ⅰ'], text: '判決書到了。二十天之內可以上訴。只有你上訴的話，原則上不會判得更重。你決定。',
    choices: [
      { id: 'yes', text: '「我要上訴。」', verdict: 'discretion', law: ['刑訴§344Ⅰ', '刑訴§349'],
        why: '這是你的權利，不管判決對不對。高等法院會看一審有沒有違背經驗法則、有沒有漏掉什麼。', set: [set('up', 'yes')], next: 'S6.up.020' },
      { id: 'no', text: '「不用了。就到這裡。」', verdict: 'discretion', law: ['刑訴§349', '刑訴§344Ⅰ'],
        why: '不上訴也是你的決定。二十天過了，判決就確定，之後只剩下再審和非常上訴。', set: [set('up', 'no')], next: 'S6.up.040' },
    ], next: 'S6.dead.010' },
  { id: 'S6.up.020', if: is('up', 'yes'), fade: true, cam: 'jsSeat', step: '高等法院', date: '2027-12-20 14:00', stage: meet, set: [{ run: 'appeal' }], who: 'defender_plain', law: ['國法§91', '國法§92Ⅰ'], text: '高等法院判了：{f.j5.up.result}', next: 'S6.up.030' },
  { id: 'S6.up.030', if: is('up', 'yes'), fade: true, scene: 'cell', cam: 'ceTop', light: 'day', step: '最高法院', date: '2028-04-17 10:00', stage: [{ clear: true }, { lay: 'judgment', at: 'table' }], law: ['刑訴§377'], text: '隔年四月，最高法院駁回上訴。判決確定。你把那幾張紙，按日期疊在一起。', next: 'S6.move.010' },
  { id: 'S6.up.040', if: is('up', 'no'), fade: true, scene: 'cell', cam: 'cell', light: 'day', step: '確定', date: '2027-08-02 10:00', stage: [{ clear: true }], text: '二十天過了，沒有人上訴。判決確定。', next: 'S6.move.010' },
  { id: 'S6.move.010', if: jail, cam: 'ceWindow', stage: [{ lay: null, at: 'table' }], text: '你從看守所換到監獄。窗戶的方向不一樣，陽光改成下午才來。', next: 'S6.meet.010' },

  // ── 死刑：上訴到確定 ──
  { id: 'S6.dead.010', if: dead, fade: true, scene: 'jailMeet', cam: 'jsSeat', step: '高等法院', date: '2027-12-20 14:00', stage: meet, set: [{ run: 'appeal' }], who: 'defender_plain', law: ['刑訴§344Ⅴ', '憲判8'], text: '高等法院判了：{f.j5.up.result}', next: 'S6.dead.020' },
  { id: 'S6.dead.020', if: dead, cam: 'jsSeat', who: 'defender_plain', text: '還有最高法院。他們要開庭辯論，每一位法官都要同意。還沒有結束。', next: 'S6.dead.030' },
  { id: 'S6.dead.030', if: dead, fade: true, scene: 'cell', cam: 'ceTop', light: 'day', step: '最高法院', date: '2028-06-20 10:00', stage: [{ clear: true }, { lay: 'judgment', at: 'table' }], law: ['刑訴§389Ⅰ'], text: '六月，最高法院駁回上訴。死刑確定。沒有人告訴你，會是哪一天。', next: 'S6.dead.040' },
  { id: 'S6.dead.040', if: dead, cam: 'ceWindow', light: 'night', stage: [{ lay: null, at: 'table' }], fade: true, date: '2028-08-10 02:00', text: '從那天開始，每天傍晚聽到走廊的腳步聲，你都會停下手上的事。', next: 'S6.meet.010' },

  // ── 羅以恩來看你（有罪） ──
  { id: 'S6.meet.010', if: found, fade: true, scene: 'visitRoom', cam: 'vwWife', light: 'day', step: '玻璃的另一邊', date: '2028-09-12 10:30', stage: [{ clear: true }, { put: 'daughter', seat: 'vwWife' }], text: '管理員說有人來看你。你以為是太太。坐在玻璃另一邊的，是羅以恩。', next: 'S6.meet.020' },
  { id: 'S6.meet.020', if: both(found, was('s4.dear', 'ask')), cam: 'vwWife', who: 'daughter', text: '你寫的信，溫律師轉給我了。我放了一年，上個禮拜才打開。', next: 'S6.meet.030' },
  { id: 'S6.meet.030', if: both(found, plead), cam: 'vwWife', who: 'daughter', text: '你說是你。我聽到了。……我來，是想問你，他們最後有沒有說什麼？', next: 'S6.meet.040' },
  { id: 'S6.meet.040', if: both(found, no(plead)), cam: 'vwWife', who: 'daughter', text: '法院說是你。你說不是。我只問一次，我想聽你自己說。是不是你？', next: 'S6.meet.050' },
  { id: 'S6.meet.050', if: both(found, plead, T('B')), cam: 'vwWife', text: '你告訴他：「你媽媽叫我的名字，叫我停下來。」他把話筒貼在胸口，很久沒有動。', next: 'S6.meet.060' },
  { id: 'S6.meet.060', if: both(found, plead, T('A')), cam: 'vwWife', text: '你告訴他：「你媽媽叫了我的名字。他不知道我為什麼會在那裡。」他哭了，沒有出聲。', next: 'S6.meet.070' },
  { id: 'S6.meet.070', if: both(found, plead, T('C')), cam: 'vwWife', text: '你答不出來。你沒有聽到他們最後說什麼。他看著你，表情慢慢變了：「……真的是你嗎？」', next: 'S6.meet.080' },
  { id: 'S6.meet.080', if: both(found, no(plead), mine), cam: 'vwWife', law: ['刑訴§95Ⅰ②', '刑法§57⑩'], text: '判決已經確定了，你說什麼都不會改變它。', next: 'S6.meet.090',
    choices: [
      { id: 'tell', text: '「是我。對不起，讓你問了這麼多次。」', verdict: 'discretion', law: ['刑訴§156Ⅱ'],
        why: '這句話不會讓你的刑變輕。你說，是因為他問了兩年。', set: [set('meet', 'tell')], next: 'S6.meet.100' },
      { id: 'not', text: '「不是我。」', verdict: 'flaw', law: ['刑訴§156Ⅳ'],
        why: '對法院，你可以否認。對他，你可以不說。可是你又讓他回去，繼續找一個不存在的人。', set: [set('meet', 'not')], next: 'S6.meet.110' },
      { id: 'mute', text: '放下話筒，低著頭。', verdict: 'discretion', law: ['刑訴§156Ⅳ'],
        why: '你沒有騙他，也沒有告訴他。他也許會自己明白。', set: [set('meet', 'mute')], next: 'S6.meet.120' },
    ] },
  { id: 'S6.meet.090', if: both(found, no(plead), notMine), cam: 'vwWife', law: ['刑訴§420Ⅰ⑥'], text: '判決已經確定了。他還是坐了三個小時的車來。', next: 'S6.meet.100',
    choices: [
      { id: 'tell', text: '「不是我。可是我看到他們倒在那裡，沒有救他們。」', verdict: 'ok', law: ['刑訴§420Ⅰ⑥'],
        why: '你說的話和第一天一樣，連最難聽的那一半也一樣。他記得你說過的每一次。', set: [set('meet', 'tell')], next: 'S6.meet.105' },
      { id: 'mute', text: '「說了，你也不會相信。」', verdict: 'discretion', law: ['刑訴§156Ⅳ'],
        why: '你累了。但是他來，就是還沒有決定要不要相信。', set: [set('meet', 'mute')], next: 'S6.meet.120' },
    ] },
  { id: 'S6.meet.100', if: both(mine, is('meet', 'tell')), cam: 'vwWife', who: 'daughter', text: '……謝謝你告訴我。我不會原諒你。可是我今天晚上，應該睡得著。', next: 'S6.meet.105' },
  { id: 'S6.meet.105', if: both(notMine, is('meet', 'tell')), cam: 'vwWife', who: 'daughter', text: '你每一次都這樣說。……我不知道。我真的不知道了。', next: 'S6.meet.110' },
  { id: 'S6.meet.110', if: is('meet', 'not'), cam: 'vwWife', text: '他看著你，看了很久。「我知道了。」他掛上話筒。你不知道，他知道的是什麼。', next: 'S6.meet.120' },
  { id: 'S6.meet.120', if: is('meet', 'mute'), cam: 'vwWife', text: '他等了十分鐘，然後站起來，把椅子靠好。他的動作，和何素雲一模一樣。', next: 'S6.retry.010' },

  // ── 有期、無期：後巷住戶的陳述書 ──
  { id: 'S6.retry.010', if: jail, fade: true, scene: 'jailMeet', cam: 'jsSeat', step: '一份陳述書', date: '2028-09-20 14:00', stage: meet, who: 'defender_plain', law: ['刑訴§420Ⅰ⑥'], text: '後巷那位住戶又來找我。他說，那天晚上還聽到有人跑過去，機車才發動。', next: 'S6.retry.020' },
  { id: 'S6.retry.020', if: both(jail, mine), cam: 'jsSeat', law: ['刑訴§420Ⅰ⑥', '律師法§38'], text: '可以拿來聲請再審。他看著你，等你說話。', next: 'S6.retry.030',
    choices: [
      { id: 'no', text: '「不用了。那個人不是我，也不是兇手。」', verdict: 'ok', law: ['刑訴§420Ⅰ⑥', '律師法§38'],
        why: '你知道那只是一個怕麻煩、跑掉的人。你沒有用一件不相干的事，再讓所有人重來一次。', set: [set('retry', 'no')], next: 'S6.retry.040' },
      { id: 'file', text: '「送吧，說不定有用。」', verdict: 'flaw', law: ['刑訴§420Ⅰ⑥', '律師法§38'],
        why: '你有權利聲請。但是你知道真相，也知道這會讓高啟仁和羅以恩再被問一次。', set: [set('retry', 'file')], next: 'S6.retry.050' },
    ] },
  { id: 'S6.retry.030', if: both(jail, notMine), cam: 'jsSeat', law: ['刑訴§420Ⅰ⑥', '刑訴§427②'], text: '你的手開始發抖。有人跑過去。真的有人。', next: 'S6.retry.040',
    choices: [
      { id: 'file', text: '「請你幫我聲請再審。」', verdict: 'ok', law: ['刑訴§420Ⅰ⑥', '刑訴§427②'],
        why: '判決確定以後，發現足以動搖判決的新證據，可以聲請再審。不一定會准，但是這是第一次，有人聽到了別的聲音。', set: [set('retry', 'file')], next: 'S6.retry.050' },
      { id: 'no', text: '「算了。我不想再抱希望了。」', verdict: 'discretion', law: ['刑訴§420Ⅰ⑥'],
        why: '你有權利不再試。再審沒有期限，哪一天你想試，還是可以。', set: [set('retry', 'no')], next: 'S6.retry.040' },
    ] },
  { id: 'S6.retry.040', if: is('retry', 'no'), cam: 'jsSeat', text: '溫若瑾把那張紙收進卷宗。「我會留著。」他說。', next: 'S6.retry.050' },
  { id: 'S6.retry.050', if: is('retry', 'file'), cam: 'jsSeat', text: '你在聲請書上簽了名。簽名的手，比第一天晚上穩了很多。', next: 'S6.years.010' },
  { id: 'S6.years.010', if: both(jail, heavy('years')), fade: true, scene: 'visitRoom', cam: 'vwWife', step: '後來', date: '2028-10-16 10:00', stage: [{ clear: true }, { put: 'wife', seat: 'vwWife' }], who: 'wife', law: ['刑法§77Ⅰ'], text: '兩年了。……我算過，你出來的時候，我們都七十歲了。', next: 'S6.years.020' },
  { id: 'S6.years.020', if: both(jail, heavy('life')), fade: true, scene: 'visitRoom', cam: 'vwWife', step: '後來', date: '2028-10-16 10:00', stage: [{ clear: true }, { put: 'wife', seat: 'vwWife' }], who: 'wife', law: ['刑法§77Ⅰ'], text: '兩年了。……律師說，至少要關二十五年，才能申請假釋。', next: 'S6.years.030' },
  { id: 'S6.years.030', if: jail, cam: 'vwWife', text: '你們沒有再說話。他把手貼在玻璃上。三十分鐘，就這樣過去了。', branch: [{ if: jail, to: 'S6.end.010' }], next: 'S6.day.010' },

  // ── 死刑：那一天 ──
  { id: 'S6.day.010', if: dead, fade: true, scene: 'cell', cam: 'cell', light: 'night', step: '腳步聲', date: '2028-11-16 18:50', stage: [{ clear: true }], law: ['刑訴§461'], text: '晚飯剛收走。走廊有腳步聲，不只一個人。腳步聲停在你的門口。', next: 'S6.day.020' },
  { id: 'S6.day.020', if: dead, cam: 'ceGuard', stage: [{ put: 'jailer', seat: 'ceGuard' }], who: 'jailer', text: '沈柏舟。……出來一下。', next: 'S6.day.030' },
  { id: 'S6.day.030', if: dead, cam: 'ceGuard', text: '兩年來，他第一次叫你的名字，沒有叫號碼。你就知道了。', next: 'S6.day.040' },
  { id: 'S6.day.040', if: dead, cam: 'ceWindow', stage: [{ remove: 'jailer' }], text: '你把棉被摺好，把太太的信按日期疊齊。窗戶外面已經暗了。', next: 'S6.room.010' },
  { id: 'S6.room.010', if: dead, fade: true, scene: 'prisonMeet', cam: 'prison', light: 'day', step: '確認身分', date: '2028-11-16 19:30', stage: [{ clear: true }, { put: 'prosecutor', seat: 'pmSeat' }, { put: 'bailiff', seat: 'prGuard' }], law: ['執行死刑規則§4Ⅰ', '刑訴§463Ⅰ'], text: '一張桌子，兩張椅子，一個時鐘。房間的另一頭，有一扇鐵門。', next: 'S6.room.020' },
  { id: 'S6.room.020', if: dead, cam: 'pmSeat', who: 'prosecutor', law: ['執行死刑規則§4Ⅱ①'], text: '請說你的姓名和出生年月日。', next: 'S6.room.030' },
  { id: 'S6.room.030', if: dead, cam: 'pmSeat', text: '你說了。你問他：「是今天，對不對？」', next: 'S6.room.040' },
  { id: 'S6.room.040', if: dead, cam: 'pmSeat', who: 'prosecutor', law: ['執行死刑規則§4Ⅱ②', '執行死刑規則§4Ⅱ③'], text: '是今天。你可以留下最後的話，最長十分鐘。可以指定三個人，我們會轉交。', next: 'S6.room.050' },
  { id: 'S6.room.050', if: dead, cam: 'prTop', stage: [{ lay: 'recorder', at: 'interview' }], law: ['執行死刑規則§4Ⅱ③', '執行死刑規則§4Ⅲ'], text: '錄音機的紅燈亮了。你要說什麼？',
    choices: [
      { id: 'truth', text: '把那天晚上的事，從頭到尾說一次。', verdict: 'discretion', law: ['執行死刑規則§4Ⅲ'],
        why: '沒有標準答案。再也沒有人會因為這些話判你什麼，你說給想知道的人聽。', set: [set('word', 'truth')], next: 'S6.room.060' },
      { id: 'wife', text: '只說給太太聽：「暖爐，天冷了要拿出來。」', verdict: 'discretion', law: ['執行死刑規則§4Ⅲ'],
        why: '沒有標準答案。最後的話，可以是很小的事。', set: [set('word', 'wife')], next: 'S6.room.080' },
      { id: 'none', text: '搖搖頭，請他們把錄音機關掉。', verdict: 'discretion', law: ['執行死刑規則§4Ⅱ③'],
        why: '沒有標準答案。你可以不留話。', set: [set('word', 'none')], next: 'S6.room.090' },
    ], next: 'S6.cham.010' },
  { id: 'S6.room.060', if: both(dead, is('word', 'truth'), mine), cam: 'prTop', text: '你說：「是我做的。請告訴以恩，不用再找別人了。」說完，還剩下七分鐘。', next: 'S6.room.070' },
  { id: 'S6.room.070', if: both(dead, is('word', 'truth'), notMine), cam: 'prTop', text: '你說：「我進去的時候，他們已經倒在地上了。」八百多天，每一次都是同一句話。', next: 'S6.room.080' },
  { id: 'S6.room.080', if: both(dead, is('word', 'wife')), cam: 'prTop', text: '你說完，想了一下，又說：「還有，陽台的花，我看不到了，你幫我看。」', next: 'S6.room.090' },
  { id: 'S6.room.090', if: dead, cam: 'pmSeat', stage: [{ lay: null, at: 'interview' }], who: 'prosecutor', law: ['執行死刑規則§5'], text: '需不需要誦經或禱告？', next: 'S6.room.100' },
  { id: 'S6.room.100', if: dead, cam: 'prDoor', text: '你說不用。你站起來，發現腿還有力氣。鐵門打開了。', next: 'S6.room.110' },
  { id: 'S6.room.110', if: dead, cam: 'prDoor', law: ['刑訴§463Ⅰ'], text: '接下來會呈現槍決的過程和遺體。會有很大的槍聲，不會有血。', next: 'S6.after.010',
    choices: [
      { id: 'see', text: '走進去，看完整個過程。', verdict: 'ok', law: ['刑訴§463Ⅰ', '執行死刑規則§9'],
        why: '你看到的每一步，都寫在規則裡。', set: [set('see', true)], next: 'S6.cham.010' },
      { id: 'skip', text: '跳過這一段畫面。', verdict: 'ok', law: ['刑訴§463Ⅰ'],
        why: '不看也可以。結果不會改變。', set: [set('see', false)], next: 'S6.after.010' },
    ] },
  { id: 'S6.cham.010', if: seeing, fade: true, scene: 'chamber', cam: 'chamber', step: '刑場', date: '2028-11-16 20:00', stage: [{ clear: true }, { put: 'expert_fang', seat: 'chDoctor' }, { put: 'bailiff', seat: 'chGuard' }, { put: 'clerk_inv', seat: 'chClerk' }, { hold: 'phone', who: 'clerk_inv' }], law: ['執行死刑規則§9', '執行死刑規則§10'], text: '沙地，一張墊子，一盞燈。比你想的小很多。', next: 'S6.cham.020' },
  { id: 'S6.cham.020', if: seeing, cam: 'chDoctor', stage: [{ hold: 'syringe', who: 'expert_fang' }], text: '你認得他。三天的審判裡，他說過羅永峻有三處傷。你問他：「會痛嗎？」', next: 'S6.cham.030' },
  { id: 'S6.cham.030', if: seeing, cam: 'chDoctor', who: 'expert_fang', law: ['執行死刑規則§6Ⅱ'], text: '我會先幫你麻醉。你會睡著，不會有感覺。', next: 'S6.cham.040' },
  { id: 'S6.cham.040', if: seeing, cam: 'chClerk', law: ['執行死刑規則§3Ⅲ'], text: '書記官拿著電話，最後確認一次。電話響了很久。他搖搖頭：沒有停止執行的裁定。', next: 'S6.cham.050' },
  { id: 'S6.cham.050', if: both(seeing, mine), cam: 'chLamp', stage: [{ hold: null, who: 'expert_fang' }], text: '針很細。你看著那盞燈，想起何素雲端來的那碗湯。還是熱的。', next: 'S6.cham.055' },
  { id: 'S6.cham.055', if: both(seeing, notMine), cam: 'chLamp', stage: [{ hold: null, who: 'expert_fang' }], text: '針很細。你看著那盞燈，想著：做這件事的人，現在在哪裡？', next: 'S6.cham.060' },
  { id: 'S6.cham.060', if: seeing, cam: 'chLamp', text: '燈光慢慢散開。然後，你睡著了。', next: 'S6.cham.070' },
  { id: 'S6.cham.070', if: seeing, fade: true, cam: 'chMat', date: '2028-11-16 20:15', stage: [{ remove: 'expert_fang' }, { lay: 'lying', at: 'floor' }], law: ['執行死刑規則§6Ⅱ'], text: '從這裡開始，你看不到了。鏡頭離開你的眼睛。沈柏舟趴在墊子上，沒有了知覺。', next: 'S6.cham.080' },
  { id: 'S6.cham.080', if: seeing, cam: 'chMat', stage: [{ lay: 'hooded', at: 'floor' }], law: ['執行死刑規則§6Ⅲ'], text: '依規定，要用頭罩蓋住他的臉。', next: 'S6.cham.090' },
  { id: 'S6.cham.090', if: seeing, cam: 'chGuard', stage: [{ hold: 'gun', who: 'bailiff' }], law: ['執行死刑規則§7Ⅰ'], text: '執行的是高等檢察署的法警。他低頭站了一會兒。', next: 'S6.cham.100' },
  { id: 'S6.cham.100', if: seeing, cam: 'chShot', law: ['執行死刑規則§6Ⅲ'], text: '他握著槍，站到墊子後面。', next: 'S6.cham.110' },
  { id: 'S6.cham.110', if: seeing, cam: 'chShot', stage: [{ lay: 'hooded', at: 'floor' }], text: '一聲槍響。', next: 'S6.cham.120' },
  { id: 'S6.cham.120', if: seeing, cam: 'chShot', text: '沈柏舟趴在那裡，沒有動。法警退後一步，低著頭。沒有人說話。', next: 'S6.cham.130' },
  { id: 'S6.cham.130', if: seeing, fade: true, cam: 'chShot', date: '2028-11-16 20:38', stage: [{ remove: 'bailiff' }, { put: 'expert_fang', seat: 'chGuard' }, { lay: 'hooded', at: 'floor' }], law: ['執行死刑規則§8Ⅰ'], text: '要等二十分鐘以後才能覆驗。方靜儀站在遺體旁邊，安靜地等。', next: 'S6.after.010' },
  { id: 'S6.after.010', if: dead, fade: true, scene: 'prisonMeet', cam: 'prDoor', step: '覆驗', date: '2028-11-16 20:50', stage: [{ clear: true }, { lay: 'stretcher', at: 'floor' }, { put: 'expert_fang', seat: 'prGuard' }], law: ['執行死刑規則§8Ⅰ', '執行死刑規則§8Ⅲ'], text: '八點五十分。推床上蓋著白布。監獄打了一通電話給他的太太。', next: 'S6.after.020' },
  { id: 'S6.after.020', if: both(dead, no(is('word', 'none'))), fade: true, scene: 'office', cam: 'deskLeft', light: 'day', step: '留下來的話', date: '2028-11-18 10:00', stage: [{ clear: true }, { put: 'wife', seat: 'deskLeft' }, { put: 'defender_plain', seat: 'deskRight' }, { lay: 'recorder', at: 'desk' }], law: ['執行死刑規則§4Ⅳ'], text: '沈太太把錄音聽了三次。溫若瑾站在旁邊，沒有說話。', next: 'S6.after.025' },
  { id: 'S6.after.025', if: both(dead, is('word', 'none')), fade: true, scene: 'office', cam: 'deskLeft', light: 'day', step: '留下來的話', date: '2028-11-18 10:00', stage: [{ clear: true }, { put: 'wife', seat: 'deskLeft' }, { put: 'defender_plain', seat: 'deskRight' }], text: '「他沒有留話。」溫若瑾說。沈太太點點頭：「他一直都是這樣。」', next: 'S6.after.030' },
  { id: 'S6.after.030', if: both(dead, is('word', 'truth'), mine), cam: 'deskLeft', who: 'wife', text: '……我去跟以恩說。我親自去。', next: 'S6.after.035' },
  { id: 'S6.after.035', if: both(dead, is('word', 'truth'), notMine), cam: 'deskLeft', who: 'wife', text: '他到最後都說不是他。律師，現在，還有沒有人可以還他清白？', next: 'S6.after.040' },
  { id: 'S6.after.040', if: both(dead, is('word', 'truth'), notMine), cam: 'deskRight', who: 'defender_plain', law: ['刑訴§427④'], text: '你可以替他聲請再審。……就算贏了，他也不會回來。', next: 'S6.after.045' },
  { id: 'S6.after.045', if: both(dead, is('word', 'wife')), cam: 'deskLeft', who: 'wife', text: '那個暖爐，我每年都有拿出來。他不知道嗎？', next: 'S6.after.050' },
  { id: 'S6.after.050', if: dead, cam: 'deskRight', step: '那天以後', who: 'defender_plain', text: '有人說，奪走兩條人命，就該用最重的刑罰。不這樣，對被害人和家屬不公平。', next: 'S6.after.060' },
  { id: 'S6.after.060', if: dead, cam: 'deskRight', who: 'defender_plain', text: '也有人說，國家不該奪走人命。而且只要判錯一次，就沒有辦法還給他。', next: 'S6.after.070' },
  { id: 'S6.after.070', if: dead, cam: 'desk', law: ['憲判8'], text: '你從他的眼睛，看完了這件事。走到這裡，你怎麼想？', next: 'S6.free.010',
    choices: [
      { id: 'keep', text: '有些罪，只有這個刑罰才配得上。', verdict: 'discretion', law: ['憲判8'], why: WHY, set: [set('think', 'keep')], next: 'S6.end.020' },
      { id: 'end', text: '國家不應該有這個權力。', verdict: 'discretion', law: ['憲判8'], why: WHY, set: [set('think', 'end')], next: 'S6.end.020' },
      { id: 'open', text: '我還說不清楚。', verdict: 'discretion', law: ['憲判8'], why: WHY, set: [set('think', 'open')], next: 'S6.end.020' },
    ] },

  // ── 無罪 ──
  { id: 'S6.free.010', if: no(found), fade: true, scene: 'intake', cam: 'inTop', step: '回家', date: '2027-06-11 21:00', stage: [{ clear: true }, { put: 'jailer', seat: 'inGuard' }, { lay: 'belongings', at: 'table' }], law: ['刑訴§316'], text: '皮夾、皮帶、手錶、戒指。戒指一下就戴進去了，你瘦了太多。', next: 'S6.free.020' },
  { id: 'S6.free.020', if: no(found), cam: 'inGuard', stage: [{ lay: null, at: 'table' }], who: 'jailer', text: '2613……沈先生。你太太在外面等。', next: 'S6.free.030' },
  { id: 'S6.free.030', if: no(found), fade: true, scene: 'car', cam: 'car', light: 'night', date: '2027-06-11 21:40', stage: [{ clear: true }], text: '太太請人把車開來了。你坐上駕駛座。車停在巷口，你不知道為什麼，會開到這裡。', next: 'S6.free.040' },
  { id: 'S6.free.040', if: no(found), fade: true, scene: 'office', cam: 'deskRight', light: 'day', step: '檢察官上訴', date: '2028-01-25 10:00', stage: [{ clear: true }, { put: 'defender_plain', seat: 'deskRight' }, { put: 'wife', seat: 'deskLeft' }], set: [{ run: 'appeal' }], who: 'defender_plain', law: ['速審法§9Ⅰ'], text: '檢察官上訴，高等法院維持無罪。他們沒有再上訴。判決確定了。', next: 'S6.free.050' },
  { id: 'S6.free.050', if: both(no(found), was('s4.pay', 'pay')), cam: 'deskLeft', who: 'wife', text: '房子賣掉了，錢還給以恩了。我們租的地方很小，可是有陽台。', next: 'S6.free.060' },
  { id: 'S6.free.060', if: no(found), fade: true, scene: 'works', cam: 'works', light: 'day', step: '印刷廠', date: '2028-02-18 15:00', stage: [{ clear: true }, { put: 'daughter', seat: 'wkHe' }], text: '羅以恩要把工廠賣掉，請你來簽字。機器都停了。你站在門口，過了很久才走進去。', next: 'S6.free.070' },
  { id: 'S6.free.070', if: no(found), cam: 'wkHe', who: 'daughter', text: '法院說證據不夠。這裡只有我們兩個人。你告訴我，那天晚上到底怎麼了？', next: 'S6.free.080' },
  { id: 'S6.free.080', if: both(no(found), mine), cam: 'wkHe', law: ['刑訴§422②', '刑訴§156Ⅱ'], text: '他站的地方，就是何素雲那天站的地方。', next: 'S6.free.090',
    choices: [
      { id: 'tell', text: '「是我。」', verdict: 'discretion', law: ['刑訴§422②'],
        why: '無罪確定以後，你自己承認，檢察官可以聲請再審，你可能重新被審判。你知道，還是說了。', set: [set('door', 'tell')], next: 'S6.free.100' },
      { id: 'mute', text: '「……我不能說。」', verdict: 'discretion', law: ['刑訴§422②', '刑訴§156Ⅳ'],
        why: '你沒有騙他。他聽得懂「不能說」和「不是我」不一樣。', set: [set('door', 'mute')], next: 'S6.free.110' },
      { id: 'lie', text: '「不是我。」', verdict: 'flaw', law: ['刑訴§154Ⅱ'],
        why: '法院不能證明，不代表你可以這樣告訴他。他會用一輩子，去找一個不存在的人。', set: [set('door', 'lie')], next: 'S6.free.120' },
    ] },
  { id: 'S6.free.090', if: both(no(found), notMine), cam: 'wkHe', law: ['刑訴§154Ⅱ'], text: '他站的地方，就是何素雲倒下去的地方。', next: 'S6.free.100',
    choices: [
      { id: 'tell', text: '從後門沒關好開始，把你看到的全部告訴他。', verdict: 'ok', law: ['刑訴§228Ⅰ'],
        why: '你說了扳手、說了血、說了你沒有打的那通電話。這些也許有一天，能幫他找到真正的那個人。', set: [set('door', 'tell')], next: 'S6.free.105' },
      { id: 'mute', text: '「我都在法庭上說過了。」', verdict: 'discretion', law: ['刑訴§154Ⅱ'],
        why: '你不欠他一次新的說明。但是他在法庭上，只能聽，不能問。', set: [set('door', 'mute')], next: 'S6.free.110' },
    ] },
  { id: 'S6.free.100', if: both(mine, is('door', 'tell')), cam: 'wkHe', who: 'daughter', text: '……我等這句話，等了四百八十九天。你知道我會去跟檢察官說吧？', next: 'S6.free.103' },
  { id: 'S6.free.103', if: both(mine, is('door', 'tell')), cam: 'wkHe', text: '你說你知道。你把工廠的鑰匙放在他手上。', next: 'S6.free.105' },
  { id: 'S6.free.105', if: both(notMine, is('door', 'tell')), cam: 'wkHe', who: 'daughter', text: '後門……。那扇門，我催我爸修了好幾次。', next: 'S6.free.110' },
  { id: 'S6.free.110', if: is('door', 'mute'), cam: 'wkHe', text: '他沒有再問。他走到後門，推了一下。鎖還是壞的。', next: 'S6.free.120' },
  { id: 'S6.free.120', if: is('door', 'lie'), cam: 'wkHe', text: '他點點頭，說了謝謝。你走出去的時候，覺得那兩個字比什麼都重。', next: 'S6.end.030' },

  // ── 最後 ──
  { id: 'S6.end.030', if: no(found), cam: 'works', stage: [{ remove: 'daughter' }], fade: true, step: '傍晚', text: '太陽快下山了。你關上工廠的燈，和那天晚上一樣，最後一個離開。', branch: [{ if: no(found), to: 'END' }], next: 'END' },
  { id: 'S6.end.010', if: jail, fade: true, scene: 'cell', cam: 'ceWindow', light: 'night', step: '晚上', stage: [{ clear: true }], text: '熄燈以前，你又看了一次那扇窗。你還有很多個晚上，可以想那天晚上。', branch: [{ if: jail, to: 'END' }], next: 'END' },
  { id: 'S6.end.020', if: dead, cam: 'desk', stage: [{ clear: true }, { lay: 'caseFile', at: 'desk' }], fade: true, step: '傍晚', text: '溫若瑾合上卷宗。第一頁寫著：2026 年 10 月 17 日，深夜。他問溫若瑾：你還會幫我嗎？', next: 'END' },
], [
  ['S6.argue.020', happened.open, '第一份鑑定說，他袖口的血和羅永峻相符。'],
]);

const ME: RoleId[] = ['defendant'];
export const docs: Doc[] = [...before,
  { id: 's6.last', title: '我的最後陳述', for: ME, if: { flag: 'f.s6.last' }, body: [{ if: is('last', 'sorry'), text: '「對不起。我不求你原諒。」' }, { if: both(plead, is('last', 'save')), text: '「他們倒下以後，我還有機會打電話。我沒有打。」' }, { if: both(no(plead), is('last', 'save')), text: '「我沒有打電話救他們。這件事，我一輩子對不起羅小姐。」' }, { if: is('last', 'deny'), text: '「人不是我殺的。請你們相信我。」' }, { if: is('last', 'blame'), text: '「你們應該去抓高啟仁！」' }, { if: is('last', 'mute'), text: '我沒有說話。' }] },
  { id: 's6.main', title: '第一審判決', for: ME, if: { any: [{ flag: 'f.s6.up' }, { flag: 'f.s6.meet' }, { flag: 'f.s6.door' }, { flag: 'f.j5.up' }] }, body: ['{f.j5.main.all}'] },
  { id: 's6.up', title: '高等法院判決', for: ME, if: { flag: 'f.j5.up' }, body: ['{f.j5.up.result}', '理由：{f.j5.up.why}'] },
];

export const ending: Ending = {
  truth: j5ending.truth,
  // 由上往下，第一個成立的就顯示
  match: [
    { if: both(dead, T('C')), text: '你說的一直是真話。你被執行了，動手的是別人。這件事，沒有任何程序可以挽回。' },
    { if: dead, text: '法院沒有判錯人。你到最後要不要說，由你決定；但是在法庭上，沒有人能確定自己沒有判錯。' },
    { if: both(found, T('C'), plead), text: '你承認了一件你沒有做的事。法院相信了你，真正動手的人還在外面。' },
    { if: both(found, T('C')), text: '你一直說的是真話，九個人沒有相信。真正動手的人還在外面。' },
    { if: both(found, plead), text: '你做了，你也說了。這不會讓他們回來，但是羅以恩不用再找別人了。' },
    { if: found, text: '你做了，你說沒有。法院判對了，可是你沒有告訴過他們，你知道他們判對了。' },
    { if: T('C'), text: '你說的是真話，九個人說證據不夠。這不是一樣的意思，但是你回家了。' },
    { if: both(is('door', 'tell')), text: '你做了，法院放你走。最後，是你自己說出來的。' },
    { if: {}, text: '你做了，但是證據不夠，就不能處罰你。法庭裡，只有你一個人知道這條規則今天保護了誰。' },
  ],
  close: '從頭到尾，只有你知道真相。其他人能做的，是照著證據和程序，盡量不要弄錯。',
};
