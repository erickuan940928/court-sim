// 檢察官線　第六章：論告到執行。玩家是公訴檢察官梁書瑜，2027 年 6 月 11 日辯論，一直到判決確定、指揮執行，走到結局頁。
// 辯護人、被告、羅以恩在辯論時說的話，和法官線（j4、k4）一致。判決由九個人決定，玩家看不到評議；票數由 verdict.ts 的 trial 算。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C22。
//
// 旗標（f.a6）：
//   stance 'guilty' | 'doubt'  論告的結論                how    'full' | 'feel' | 'police'  怎麼說證據
//   gao    'face' | 'hide' | 'fake'  高啟仁的疑點怎麼說  ask    'death' | 'life' | 'years' | 'crowd'  求刑
//   why    'full' | 'short'  求處死刑的理由              mild   'both' | 'bad' | 'deny'  科刑的情狀
//   wait   'wait' | 'peek'   評議的時候                  tell   'plain' | 'win' | 'blame'  宣判後怎麼跟羅以恩說
//   up     'appeal' | 'stop' | 'crowd'  要不要上訴       ground 'rule' | 'again'  上訴理由
//   check  true | false       執行前有沒有查清楚          run    'done' | 'stop'   執行，還是請法務部再審核
//   word、share  最後的話      days、call、send、back、cold  指揮執行               end    'free' | 'years' | 'life' | 'death'  確定的結果（verdict.ts 的 final）
// 判決寫在 verdict、sentence、f.j5（主文、日期），和法官線同一個地方，結局頁共用。
import type { Chapter, Cond, Doc, Effect, Ending, Node, RoleId, StageCue } from '../engine/types';
import { happened, vary } from './deck.ts';
import { chapter as a5 } from './a5.ts';
import { ending as j5ending } from './j5.ts';
import { nine } from './people.ts';

export const chapter: Chapter = {
  id: 'A6', title: '第六章　論告到執行', order: 6, line: 'prosecutor', after: 'A5', me: 'prosecutor', ending: true, route: 'citizen', path: { ...a5.path!, go: '改由國民法官一起審判，進第六章' },
  brief: '你是公訴檢察官梁書瑜。說出你的結論，等待判決，決定要不要上訴，最後指揮執行。',
  start: 'A6.argue.010', date: '2027-06-11 09:00', audience: 0, cast: {},
  titles: { prosecutor: '檢察官', defender: '辯護人', daughter: '訴訟參與人', expert_fang: '法醫師' },
  init: [...a5.init!, ...['E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: ['ev.' + e + '.investigated', true] })),
    { set: ['f.a5', { say: 'plan', ledger: 'gist', tool: 'both', coat: 'fact', ruan: 'open', o1: 'opinion', cai: 'open', ident: 'self', o2: 'none', gao: 'confront', fang: 'plain', shen: 'open' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.a6.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.a6.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...conds: Cond[]): Cond => ({ all: conds });
const guilty: Cond = { flag: 'f.j5.guilty' };
const coat: Cond = { eq: ['ev.E4.investigated', true] };
const free: Cond = { eq: ['detention', 'released'] };
const asked: Cond = { eq: ['f.a3.gao', 'call'] };
const heavy = (kind: string): Cond => ({ eq: ['f.j5.heavy', kind] });
const jail: Cond = { any: [is('end', 'years'), is('end', 'life')] };
const seeing: Cond = { flag: 'f.a6.see' };
const WHY = '這一題沒有標準答案。支持的人看重罪刑相當和被害人的感受，反對的人看重生命權，以及誤判無法挽回。';
const court: StageCue[] = [...nine(), { put: 'defendant', seat: 'cDefendant' }];
const office: StageCue[] = [{ clear: true }, { put: 'clerk_inv', seat: 'deskRight' }];
const kin: StageCue[] = [...office, { put: 'daughter', seat: 'deskLeft' }];

export const nodes: Node[] = vary([
  // ── 6/11 論告 ──
  { id: 'A6.argue.010', scene: 'courtCitizen', cam: 'nine', light: 'day', step: '論告', date: '2027-06-11 09:00', stage: [...court, { gavel: 1 }], set: [{ set: ['role', 'prosecutor.trial'] }], law: ['國法§79Ⅰ'], text: '六月十一日，最後一天。審判長宣布開始辯論，檢察官先說。', next: 'A6.argue.015' },
  { id: 'A6.argue.015', if: no(coat), cam: 'cProsecutor', text: '沒有外套上的血跡，你手上剩下帳冊、訊息、監視器和證人的話。', next: 'A6.argue.020' },
  { id: 'A6.argue.020', cam: 'cProsecutor', anim: { prosecutor: 'stand' }, law: ['刑訴§2Ⅰ', '國法§79Ⅰ①'], text: '你站起來。證據都調查完了。你的結論是什麼？',
    choices: [
      { id: 'guilty', text: '證據足夠。請判決被告犯殺人罪，兩罪。', verdict: 'discretion', law: ['國法§79Ⅰ①', '刑訴§2Ⅰ'],
        why: '證據夠不夠，要由你判斷。說有罪，就要說明證據怎麼連起來，也要面對說不通的地方。', set: [set('stance', 'guilty')], next: 'A6.argue.100' },
      { id: 'doubt', text: '還有合理的懷疑。檢方請求判決無罪。', verdict: 'discretion', law: ['刑訴§2Ⅰ', '刑訴§154Ⅱ'],
        why: '檢察官不是只能求有罪。認為證據不足，就可以在法庭上說出來，最後還是由法院決定。', set: [set('stance', 'doubt')], next: 'A6.argue.030' },
    ] },
  { id: 'A6.argue.030', if: is('stance', 'doubt'), cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§2Ⅰ', '刑訴§154Ⅱ'], text: '沒有人看到是誰動手，後門那天晚上誰都進得去。檢方不能說已經證明了。', next: 'A6.argue.035' },
  { id: 'A6.argue.035', if: is('stance', 'doubt'), cam: 'nineRight', text: '法檯上有人抬起頭。他們沒有想到，這句話會從你的嘴裡說出來。', next: 'A6.argue.040' },
  { id: 'A6.argue.040', if: is('stance', 'doubt'), cam: 'cVictim', anim: { daughter: 'sad' }, text: '羅以恩轉過頭看你，沒有說話。他把手裡的紙握成一團。', stage: [{ hold: 'paper', who: 'daughter' }], next: 'A6.reply.010' },

  { id: 'A6.argue.100', if: is('stance', 'guilty'), cam: 'cProsecutor', law: ['國法細則§188Ⅰ④', '國法細則§188Ⅱ'], text: '你要怎麼向九個人說明？', next: 'A6.argue.150',
    choices: [
      { id: 'full', text: '一項一項說：證據能證明什麼，不能證明什麼。', verdict: 'ok', law: ['刑訴§154Ⅱ', '國法§45②', '刑訴§2Ⅰ'],
        why: '論告不是證據，是幫大家整理證據。把界線說清楚，國民法官才能自己判斷。', set: [set('how', 'full')], next: 'A6.argue.110' },
      { id: 'feel', text: '請大家閉上眼睛，想像倒在地上的是自己的爸媽。', verdict: 'flaw', law: ['國法細則§188Ⅱ', '國法§46'],
        why: '要大家把自己當成家屬，就很難公正地判斷。審判長會制止，你也少了說明證據的時間。', set: [set('how', 'feel')], next: 'A6.argue.120' },
      { id: 'police', text: '加上一句：他在警察局，早就承認動手了。', verdict: 'illegal', err: 'ERR_EXCLUDED_MENTION', law: ['國法§62Ⅶ', '國法細則§190Ⅰ', '刑訴§155Ⅱ'],
        why: '不能用的證據，辯論的時候也不能拿出來說。判決可能因此被撤銷。', set: [set('how', 'police')], next: 'A6.argue.130' },
    ] },
  { id: 'A6.argue.110', if: is('how', 'full'), cam: 'nineLeft', text: '你每說一項，就停一下。1 號把筆記翻回第一天，一條一條對。', next: 'A6.argue.150' },
  { id: 'A6.argue.120', if: is('how', 'feel'), cam: 'chief', stage: [{ gavel: 1 }], who: 'presiding', law: ['國法細則§188Ⅱ', '國法§46'], text: '檢察官，請針對證據辯論。也請各位只依照證據來判斷。', next: 'A6.argue.150' },
  { id: 'A6.argue.130', if: is('how', 'police'), cam: 'cDefender', who: 'defender', law: ['國法細則§190Ⅰ', '國法細則§191Ⅰ'], text: '異議！那份筆錄不能用，檢察官不能提。', next: 'A6.argue.135' },
  { id: 'A6.argue.135', if: is('how', 'police'), cam: 'chief', stage: [{ gavel: 1 }], who: 'presiding', law: ['國法細則§190Ⅱ', '國法§46'], text: '異議有理由。剛才那句話不是證據，請各位不要考慮。', next: 'A6.argue.150' },
  { id: 'A6.argue.150', if: is('stance', 'guilty'), cam: 'cProsecutor', who: 'prosecutor', law: ['國法§79Ⅰ①'], text: '監視器拍到他的車，帳冊是他拿走的。隔天，他還要證人說沒聽到吵架。', next: 'A6.argue.155' },
  { id: 'A6.argue.155', if: both(is('stance', 'guilty'), coat), cam: 'cProsecutor', who: 'prosecutor', text: '他的袖口有羅永峻的血。他說他只是去扶人。可是，為什麼不叫救護車？', next: 'A6.argue.160' },
  { id: 'A6.argue.160', if: is('stance', 'guilty'), cam: 'cProsecutor', law: ['刑訴§2Ⅰ', '國法細則§188Ⅰ④'], text: '還有一件事：高啟仁的機車那天晚上經過後巷。你要說嗎？', next: 'A6.reply.010',
    choices: [
      { id: 'face', text: '主動說明這個疑點，再說為什麼不影響你的結論。', verdict: 'ok', law: ['刑訴§2Ⅰ'],
        why: '對被告有利的事，檢察官也要注意。自己先說，大家才會相信你想清楚了。', set: [set('gao', 'face')], next: 'A6.argue.170' },
      { id: 'hide', text: '不提，等辯護人自己說。', verdict: 'flaw', law: ['刑訴§2Ⅰ', '國法細則§188Ⅰ④'],
        why: '所有人都聽過高啟仁作證。你跳過他，國民法官會想，是不是檢方也沒有辦法解釋。', set: [set('gao', 'hide')], next: 'A6.reply.010' },
      { id: 'fake', text: '說這是辯護人編出來，要讓大家分心的。', verdict: 'flaw', law: ['國法細則§188Ⅰ④', '刑訴§2Ⅰ'],
        why: '通聯紀錄是真的，已經在法庭上調查過。這樣說沒有根據，也會讓人懷疑你其他的話。', set: [set('gao', 'fake')], next: 'A6.argue.180' },
    ] },
  { id: 'A6.argue.170', if: is('gao', 'face'), cam: 'cProsecutor', who: 'prosecutor', text: '高啟仁到過後巷，檢方查不到他進去工廠的證據。這一點，請各位自己衡量。', next: 'A6.reply.010' },
  { id: 'A6.argue.180', if: is('gao', 'fake'), cam: 'chief', who: 'presiding', law: ['國法細則§188Ⅱ', '國法§46'], text: '通聯紀錄是調查過的證據。檢察官，請不要這樣說。', next: 'A6.reply.010' },

  // ── 被告、辯護人 ──
  { id: 'A6.reply.010', cam: 'cDefendant', stage: [{ hold: null, who: 'daughter' }], anim: { prosecutor: 'sit' }, who: 'defendant', law: ['國法§79Ⅰ②'], text: '我拿了公司的錢，是我不對。可是，我沒有殺人。', next: 'A6.reply.020' },
  { id: 'A6.reply.020', if: is('stance', 'doubt'), cam: 'cDefender', who: 'defender', law: ['國法§79Ⅰ③'], text: '檢察官剛才說的，就是我們想說的。證據不夠，就應該判無罪。', next: 'A6.reply.030' },
  { id: 'A6.reply.030', if: is('stance', 'guilty'), cam: 'cDefender', who: 'defender', law: ['國法§79Ⅰ③'], text: '沒有人看到他動手。蔡萬壽在法庭上說了，他沒有看到臉。', next: 'A6.reply.040' },
  { id: 'A6.reply.040', if: is('gao', 'hide'), cam: 'cDefender', who: 'defender', text: '高啟仁要錢要不到，那天晚上也在後巷。檢察官一個字都沒有提，為什麼？', next: 'A6.reply.050' },
  { id: 'A6.reply.050', if: both(is('stance', 'guilty'), no(asked)), cam: 'cDefender', who: 'defender', law: ['刑訴§2Ⅰ'], text: '高啟仁這個人，檢方半年來沒有找過他。這不是我們編的，是他自己說的。', next: 'A6.kin.010' },

  // ── 科刑：家屬的意見、求刑 ──
  { id: 'A6.kin.010', fade: true, cam: 'cVictim', step: '家屬表示意見', date: '2027-06-11 13:30', stage: [{ hold: 'paper', who: 'daughter' }], anim: { daughter: 'calm' }, who: 'daughter', law: ['國法§79Ⅱ', '刑訴§455-47'], text: '我媽媽每天都會幫我留一碗湯。那天晚上，湯還放在電鍋裡。', next: 'A6.kin.020' },
  { id: 'A6.kin.020', cam: 'cVictim', who: 'daughter', text: '我爸爸叫羅永峻，我媽媽叫何素雲。請大家記得他們的名字。', next: 'A6.pen.010' },
  { id: 'A6.pen.010', if: is('stance', 'doubt'), cam: 'cProsecutor', step: '科刑辯論', stage: [{ hold: null, who: 'daughter' }], who: 'prosecutor', law: ['國法§79Ⅱ'], text: '檢方不具體求刑。如果各位認定他有罪，請依照法律和卷裡的資料來決定。', next: 'A6.pen.020' },
  { id: 'A6.pen.020', if: is('stance', 'guilty'), cam: 'cProsecutor', step: '科刑辯論', stage: [{ hold: null, who: 'daughter' }], law: ['國法§79Ⅱ', '刑法§271Ⅰ', '刑法§57'], text: '輪到你對刑度表示意見。你要怎麼求刑？', next: 'A6.pen.100',
    choices: [
      { id: 'death', text: '兩罪都求處死刑。', verdict: 'discretion', law: ['刑法§271Ⅰ', '憲判8'],
        why: '法律有這個選項，但是限制很嚴：要是情節最嚴重的案件，還要三位法官全部同意。', set: [set('ask', 'death')], next: 'A6.pen.030' },
      { id: 'life', text: '兩罪都求處無期徒刑。', verdict: 'discretion', law: ['刑法§271Ⅰ', '刑法§57'],
        why: '求刑是檢察官的意見，法院不受拘束。重要的是說得出理由。', set: [set('ask', 'life')], next: 'A6.pen.100' },
      { id: 'years', text: '兩罪都求處有期徒刑，請法院決定幾年。', verdict: 'discretion', law: ['刑法§271Ⅰ', '刑法§57'],
        why: '殺人罪可以判十年以上有期徒刑。求刑是檢察官的意見，法院不受拘束。', set: [set('ask', 'years')], next: 'A6.pen.100' },
      { id: 'crowd', text: '整個社會都在看，請判最重的刑。', verdict: 'flaw', law: ['刑法§57', '國法細則§188Ⅰ⑤'],
        why: '刑度要看被告的責任和這件案子的情形，不是看社會有多生氣。', set: [set('ask', 'crowd')], next: 'A6.pen.040' },
    ] },
  { id: 'A6.pen.030', if: is('ask', 'death'), cam: 'cProsecutor', law: ['憲判8'], text: '法庭裡沒有一點聲音。求處死刑，你要怎麼說明？', next: 'A6.pen.100',
    choices: [
      { id: 'full', text: '逐項說明：直接故意、情節最嚴重、程序保障、精神狀況。', verdict: 'ok', law: ['憲判8', '刑法§19Ⅱ'],
        why: '憲法法庭列出的條件，每一項都要說得出理由。少一項，就不能判死刑。', set: [set('why', 'full')], next: 'A6.pen.100' },
      { id: 'short', text: '兩條人命，就應該用命來還。', verdict: 'flaw', law: ['憲判8', '刑法§57'],
        why: '有兩位被害人，不等於一定是情節最嚴重。沒有說明條件，法院不能只因為這句話判死刑。', set: [set('why', 'short')], next: 'A6.pen.050' },
    ] },
  { id: 'A6.pen.040', if: is('ask', 'crowd'), cam: 'chief', who: 'presiding', law: ['國法§46', '刑法§57'], text: '各位要看的是這件案子本身。外面的人怎麼想，請不要放進來。', next: 'A6.pen.100' },
  { id: 'A6.pen.050', if: is('why', 'short'), cam: 'judgeB', text: '葉沛琪停下筆，看著你，像是在等下一句。你沒有下一句了。', next: 'A6.pen.100' },
  { id: 'A6.pen.100', if: is('stance', 'guilty'), cam: 'cProsecutor', law: ['刑法§57', '刑訴§2Ⅰ'], text: '他沒有前科，有憂鬱症的病史，也願意還公司的錢。這些你要說嗎？', next: 'A6.pen.120',
    choices: [
      { id: 'both', text: '和不利的情形一起說，請法院全部考慮。', verdict: 'ok', law: ['刑法§57', '刑訴§2Ⅰ'],
        why: '科刑要考慮一切情狀。對被告有利的，也是檢察官該提出來的。', set: [set('mild', 'both')], next: 'A6.pen.120' },
      { id: 'bad', text: '只說不利的，有利的留給辯護人。', verdict: 'flaw', law: ['刑訴§2Ⅰ', '刑法§57'],
        why: '你和辯護人的角色不一樣。有利、不利的情形，檢察官都要注意。', set: [set('mild', 'bad')], next: 'A6.pen.120' },
      { id: 'deny', text: '強調他到今天都不認罪，應該判更重。', verdict: 'flaw', law: ['刑訴§156Ⅳ', '刑訴§95Ⅰ②', '刑法§57'],
        why: '否認犯罪、保持緘默，都是他的權利。不能因為這樣，就說他的態度不好、要判更重。', set: [set('mild', 'deny')], next: 'A6.pen.110' },
    ] },
  { id: 'A6.pen.110', if: is('mild', 'deny'), cam: 'cDefender', who: 'defender', law: ['刑訴§95Ⅰ②'], text: '他有權利說自己沒有做。不能因為他否認，就加重他的刑。', next: 'A6.pen.120' },
  { id: 'A6.pen.120', if: is('ask', 'death'), cam: 'cDefender', who: 'defender', law: ['憲判8'], text: '我們主張無罪。退一步說，本案也不是情節最嚴重的情形，不能判死刑。', next: 'A6.pen.130' },
  { id: 'A6.pen.130', if: both(is('stance', 'guilty'), no(is('ask', 'death'))), cam: 'cDefender', who: 'defender', law: ['國法§79Ⅱ'], text: '我們主張無罪。就算各位有不同的看法，也請考慮他沒有前科。', next: 'A6.last.010' },
  { id: 'A6.last.010', cam: 'chief', step: '最後陳述', who: 'presiding', law: ['刑訴§290'], text: '辯論終結之前，被告還有沒有最後要說的話？', next: 'A6.last.020' },
  { id: 'A6.last.020', cam: 'cDefendant', who: 'defendant', anim: { defendant: 'sad' }, text: '我沒有救他們，轉身就走。這件事，我一輩子都對不起羅小姐。', next: 'A6.last.030' },
  { id: 'A6.last.030', cam: 'nine', stage: [{ gavel: 1 }], law: ['國法§81'], text: '辯論終結。九個人站起來，走進會議室，門關上了。', next: 'A6.wait.010' },

  // ── 等待 ──
  { id: 'A6.wait.010', fade: true, scene: 'office', cam: 'deskRight', step: '等待評議', date: '2027-06-11 17:10', stage: office, who: 'clerk_inv', law: ['國法§81', '國法§85Ⅰ'], text: '還沒有消息。有人說，2 號剛才在走廊打電話。要不要去打聽一下？',
    choices: [
      { id: 'wait', text: '不去。評議的事不能打聽，我們就在這裡等。', verdict: 'ok', law: ['國法§41Ⅱ', '國法§85Ⅰ'],
        why: '任何人都不能向國民法官打聽評議的內容。知道了也不能做什麼，只會傷害這次審判。', set: [set('wait', 'wait')], next: 'A6.wait.030' },
      { id: 'peek', text: '去問問看，大家現在傾向哪一邊。', verdict: 'illegal', err: 'ERR_CONTACT', law: ['國法§41Ⅱ', '國法§85Ⅰ'],
        why: '法律禁止任何人向國民法官打聽該保密的事。只是問一句，也可能毀掉這次審判。', set: [set('wait', 'peek')], next: 'A6.wait.020' },
    ] },
  { id: 'A6.wait.020', if: is('wait', 'peek'), cam: 'deskRight', who: 'clerk_inv', law: ['國法§41Ⅱ'], text: '……對不起，我不該提的。這是法律禁止的，誰都不能去問。', next: 'A6.wait.030' },
  { id: 'A6.wait.030', cam: 'desk', set: [{ run: 'trial' }, { run: 'kind' }, { run: 'paper' }], text: '你把筆記收進抽屜。能說的，早上都說完了。', next: 'A6.wait.040' },
  { id: 'A6.wait.040', if: guilty, cam: 'deskRight', who: 'clerk_inv', law: ['國法§84'], text: '法院通知，今天談不完，下一個上班日接著評議。', next: 'A6.wait.050' },
  { id: 'A6.wait.050', if: no(guilty), cam: 'deskRight', who: 'clerk_inv', law: ['國法§86Ⅰ'], text: '電話來了！評議結束，馬上要宣判。', next: 'A6.say.010' },

  // ── 宣判 ──
  { id: 'A6.say.010', fade: true, scene: 'courtCitizen', cam: 'nine', step: '宣判', date: '{f.j5.day} {f.j5.hour}', stage: [...court, { all: 'stand' }], law: ['國法§86Ⅰ', '法組§84Ⅳ'], text: '「起立！」你站起來。九個人走上法檯，沒有一個人看你。', next: 'A6.say.020' },
  { id: 'A6.say.020', cam: 'chief', step: '宣示主文', who: 'presiding', law: ['國法§86Ⅱ', '刑訴§309'], text: '主文：{f.j5.main.a}', next: 'A6.say.022' },
  { id: 'A6.say.022', if: { flag: 'f.j5.main.b' }, cam: 'chief', who: 'presiding', text: '{f.j5.main.b}', next: 'A6.say.030' },
  { id: 'A6.say.030', if: guilty, cam: 'chief', who: 'presiding', law: ['國法§86Ⅱ'], text: '意思是：法院認為證據足夠，羅永峻、何素雲都是被告殺害的。', next: 'A6.say.032' },
  { id: 'A6.say.032', if: no(guilty), cam: 'chief', who: 'presiding', law: ['國法§86Ⅱ'], text: '意思是：證據還不足以證明是被告做的。這不等於法院說他一定沒有做。', next: 'A6.say.034' },
  { id: 'A6.say.034', if: both(is('ask', 'death'), guilty, no(heavy('death'))), cam: 'judgeA', who: 'judge_a', law: ['憲判8'], text: '檢察官求處死刑。死刑的條件，在本案沒有全部具備。', next: 'A6.say.040' },
  { id: 'A6.say.040', if: guilty, cam: 'cDefendant', text: '沈柏舟低著頭，一動也不動。', next: 'A6.say.042' },
  { id: 'A6.say.042', if: guilty, cam: 'cVictim', text: '羅以恩深深吸了一口氣。他沒有哭，也沒有笑。', next: 'A6.say.044' },
  { id: 'A6.say.044', if: no(guilty), cam: 'cDefendant', text: '沈柏舟抬起頭，像是沒有聽懂那兩個字。', next: 'A6.say.046' },
  { id: 'A6.say.046', if: no(guilty), cam: 'cVictim', who: 'daughter', text: '那……是誰做的？', next: 'A6.say.050' },
  { id: 'A6.say.050', if: heavy('death'), cam: 'chief', who: 'presiding', law: ['刑訴§344Ⅴ'], text: '本案宣告死刑。不必等上訴，本院會依職權送高等法院審判。', next: 'A6.say.060' },
  { id: 'A6.say.060', if: no(heavy('death')), cam: 'chief', who: 'presiding', law: ['刑訴§314Ⅰ', '刑訴§349', '刑訴§350Ⅰ'], text: '不服判決，可以在收到判決書以後二十日內，向本院提出上訴狀。', next: 'A6.say.070' },
  { id: 'A6.say.070', if: both(guilty, no(free)), cam: 'nine', stage: [{ all: 'sit' }, { gavel: 1 }, { exit: 'bailiff', door: 'custody' }, { exit: 'defendant', door: 'custody' }], text: '法槌落下。沈柏舟跟著法警走進在押通道，沒有回頭。', next: 'A6.say.072' },
  { id: 'A6.say.072', if: both(guilty, free), cam: 'cDefense', stage: [{ all: 'sit' }, { gavel: 1 }], law: ['刑訴§456Ⅰ'], text: '法槌落下。判決還沒有確定，法院今天沒有羈押沈柏舟。', next: 'A6.say.074' },
  { id: 'A6.say.074', if: both(no(guilty), no(free)), cam: 'cDefense', stage: [{ all: 'sit' }, { gavel: 1 }], law: ['刑訴§316'], text: '法槌落下。羈押視為撤銷，法警往後退了一步，沒有再碰他。', next: 'A6.say.076' },
  { id: 'A6.say.076', if: both(no(guilty), free), cam: 'cDefense', stage: [{ all: 'sit' }, { gavel: 1 }], text: '法槌落下。溫若瑾輕輕按住沈柏舟的手臂，他還是沒有站起來。', next: 'A6.tell.010' },

  // ── 跟羅以恩說明 ──
  { id: 'A6.tell.010', cam: 'cVictim', step: '宣判之後', who: 'daughter', text: '梁檢察官，現在要怎麼看這個結果？我不知道該有什麼感覺。',
    choices: [
      { id: 'plain', text: '說明判決的意思、接下來的程序，也讓他知道可以表示意見。', verdict: 'ok', law: ['刑訴§314Ⅱ', '刑訴§344Ⅲ'],
        why: '他會收到判決書，也可以請求檢察官上訴。把還能做的事說清楚，比替他下結論有用。', set: [set('tell', 'plain')], next: 'A6.tell.020' },
      { id: 'win', text: '告訴他案子已經結束，可以放下了。', verdict: 'flaw', law: ['刑訴§349', '刑訴§456Ⅰ'],
        why: '判決還沒有確定，還會有上訴。要不要放下，也不是別人能替他決定的。', set: [set('tell', 'win')], next: 'A6.tell.030' },
      { id: 'blame', text: '告訴他，結果不好的話，要怪那幾位國民法官。', verdict: 'flaw', law: ['國法§85Ⅰ', '刑訴§2Ⅰ'],
        why: '你不知道誰怎麼投票，也不該讓他去怪特定的人。判決是九個人一起作成的。', set: [set('tell', 'blame')], next: 'A6.tell.030' },
    ] },
  { id: 'A6.tell.020', if: is('tell', 'plain'), cam: 'cVictim', who: 'daughter', text: '好。等我讀完判決書，我再去找你。', next: 'A6.up.005' },
  { id: 'A6.tell.030', if: no(is('tell', 'plain')), cam: 'cVictim', text: '他看著你，搖了搖頭。「我想自己看判決書。」', next: 'A6.up.005' },

  // ── 要不要上訴 ──
  { id: 'A6.up.005', fade: true, scene: 'office', cam: 'deskTop', step: '收到判決書', date: '2027-07-09 14:00', stage: [...kin, { lay: 'judgment', at: 'desk' }], text: '七月初，判決書送到了。', next: 'A6.up.010' },
  { id: 'A6.up.010', cam: 'deskTop', step: '收到判決書', date: '2027-07-09 14:00', text: '羅以恩也收到了一份。他讀完，坐車來找你。', branch: [{ if: heavy('death'), to: 'A6.up.200' }], next: 'A6.up.020' },
  { id: 'A6.up.020', if: guilty, cam: 'deskLeft', who: 'daughter', law: ['刑訴§344Ⅲ'], text: '判決書說是他。可是我覺得太輕了。你可不可以上訴？', next: 'A6.up.030' },
  { id: 'A6.up.030', if: no(guilty), cam: 'deskLeft', who: 'daughter', law: ['刑訴§344Ⅲ'], text: '九個人說證據不夠。那你呢？你可不可以上訴？', next: 'A6.up.040' },
  { id: 'A6.up.040', cam: 'deskTop', law: ['刑訴§344Ⅰ', '刑訴§344Ⅲ', '刑訴§349'], text: '你把判決理由從頭到尾讀了兩次。二十天之內要決定。',
    choices: [
      { id: 'appeal', text: '上訴，把判決有問題的地方寫出來。', verdict: 'discretion', law: ['刑訴§344Ⅰ', '刑訴§361Ⅱ'],
        why: '對判決不服，檢察官可以上訴。上訴狀要寫具體理由，不能只說不滿意。', set: [set('up', 'appeal')], next: 'A6.up.100' },
      { id: 'stop', text: '不上訴，把理由好好說給他聽。', verdict: 'discretion', law: ['刑訴§344Ⅲ', '國法§91'],
        why: '家屬可以請求，要不要上訴由檢察官判斷。找不到具體的理由，不上訴也是負責的決定。', set: [set('up', 'stop')], next: 'A6.up.060' },
      { id: 'crowd', text: '新聞都在罵，不上訴會很難看，先上訴再說。', verdict: 'flaw', law: ['刑訴§361Ⅱ', '國法§92Ⅰ'],
        why: '輿論不是上訴的理由。拿不出具體的錯誤，只會讓所有人再等半年。', set: [set('up', 'crowd')], next: 'A6.up.050' },
    ] },
  { id: 'A6.up.050', if: is('up', 'crowd'), cam: 'deskRight', set: [set('up', 'stop')], who: 'clerk_inv', law: ['刑訴§361Ⅱ'], text: '檢察官，上訴狀的理由欄是空的。這樣送出去，會被退回來補。……還是算了？', next: 'A6.up.060' },
  { id: 'A6.up.060', if: is('up', 'stop'), cam: 'deskLeft', who: 'prosecutor', text: '我找過了，沒有找到能說服高等法院的錯誤。對不起，讓你失望了。', next: 'A6.up.070' },
  { id: 'A6.up.070', if: is('up', 'stop'), cam: 'deskLeft', who: 'daughter', text: '……謝謝你跟我說實話。至少，你不是連看都沒看。', next: 'A6.up.150' },
  { id: 'A6.up.100', if: is('up', 'appeal'), cam: 'deskTop', stage: [{ lay: 'appealForm', at: 'desk' }], law: ['刑訴§361Ⅱ', '國法§91', '國法§92Ⅰ'], text: '上訴狀只寫了開頭。上訴理由要怎麼寫？', next: 'A6.up.150',
    choices: [
      { id: 'rule', text: '指出判決哪一段推理不合理，或哪個量刑情狀漏掉了。', verdict: 'ok', law: ['刑訴§361Ⅱ', '國法§92Ⅰ', '刑法§57'],
        why: '高等法院會尊重國民法官的判斷。要指出具體的錯誤，還要說明它影響了判決。', set: [set('ground', 'rule')], next: 'A6.up.120' },
      { id: 'again', text: '把論告再寫一遍，請高等法院重新判斷證據。', verdict: 'flaw', law: ['國法§91', '國法§92Ⅰ'],
        why: '上訴不是重來一次。只是看法不同，高等法院不能因此推翻國民法官法庭認定的事實。', set: [set('ground', 'again')], next: 'A6.up.110' },
    ] },
  { id: 'A6.up.110', if: is('ground', 'again'), cam: 'deskRight', who: 'clerk_inv', law: ['國法§91'], text: '這和六月的論告幾乎一樣。高等法院會問，一審到底錯在哪裡？', next: 'A6.up.120' },
  { id: 'A6.up.120', if: is('up', 'appeal'), cam: 'deskLeft', who: 'daughter', text: '不管結果怎麼樣，謝謝你幫我再問一次。', next: 'A6.up.150' },
  { id: 'A6.up.150', cam: 'deskLeft', set: [{ run: 'final' }], branch: [{ if: both(no(guilty), is('up', 'stop')), to: 'A6.free.010' }], next: 'A6.high.010' },
  { id: 'A6.up.200', if: heavy('death'), cam: 'deskLeft', who: 'daughter', law: ['刑訴§344Ⅴ'], text: '判了死刑。我以為我會覺得比較好。……可是沒有。', next: 'A6.up.210' },
  { id: 'A6.up.210', if: heavy('death'), cam: 'deskLeft', set: [{ run: 'final' }], who: 'prosecutor', law: ['刑訴§344Ⅴ', '憲判8'], text: '接下來，法院會自己把案子送到高等法院。每一審都要重新確認。', next: 'A6.high.010' },

  // ── 上級審 ──
  { id: 'A6.high.010', fade: true, cam: 'deskRight', step: '高等法院', date: '2027-12-17 15:00', stage: [...office, { hold: 'paper', who: 'clerk_inv' }], set: [{ run: 'appeal' }], next: 'A6.high.012' },
  { id: 'A6.high.012', if: both(guilty, no(heavy('death')), is('up', 'stop')), cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§344Ⅰ'], text: '檢察官，沈柏舟自己上訴的那一件，高等法院判了。', next: 'A6.high.014' },
  { id: 'A6.high.014', if: is('up', 'appeal'), cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§361Ⅰ'], text: '檢察官，你上訴的那一件，高等法院判了。', next: 'A6.high.016' },
  { id: 'A6.high.016', if: heavy('death'), cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§344Ⅴ'], text: '檢察官，法院依職權送上去的那一件，高等法院判了。', next: 'A6.high.018' },
  { id: 'A6.high.018', cam: 'deskTop', stage: [{ hold: null, who: 'clerk_inv' }, { lay: 'appeal', at: 'desk' }], text: '你翻開高等法院的判決。', next: 'A6.high.020' },
  { id: 'A6.high.020', cam: 'deskTop', law: ['刑訴§368', '刑訴§369Ⅰ'], text: '{f.j5.up.result}', next: 'A6.high.030' },
  { id: 'A6.high.030', cam: 'deskTop', text: '理由寫著：{f.j5.up.why}', next: 'A6.high.035' },
  { id: 'A6.high.035', if: { eq: ['f.j5.up.ground', 'sway'] }, cam: 'desk', law: ['國法細則§190Ⅰ'], text: '判決書裡提到你說過的那句話。那份警詢筆錄，本來就不該出現在法庭上。', next: 'A6.high.040' },
  { id: 'A6.high.040', branch: [{ if: is('end', 'free'), to: 'A6.high.050' }, { if: is('end', 'death'), to: 'A6.high.070' }], next: 'A6.high.060' },
  { id: 'A6.high.050', if: is('end', 'free'), cam: 'deskTop', law: ['速審法§9Ⅰ'], text: '第二審維持無罪，再上訴的理由限制得更嚴。你找不到符合的理由，判決確定。', next: 'A6.free.010' },
  { id: 'A6.high.060', if: jail, fade: true, cam: 'deskTop', step: '最高法院', date: '2028-04-14 15:00', stage: [{ lay: 'appeal', at: 'desk' }], law: ['刑訴§377'], text: '隔年四月，最高法院駁回沈柏舟的上訴。判決確定。', next: 'A6.jail.010' },
  { id: 'A6.high.070', if: is('end', 'death'), fade: true, cam: 'deskTop', step: '最高法院', date: '2028-06-16 15:00', stage: [{ lay: 'appeal', at: 'desk' }], law: ['刑訴§389Ⅰ', '憲判8'], text: '又過了半年。最高法院開庭辯論以後，駁回上訴，判決確定。', next: 'A6.dead.005' },

  // ── 指揮執行：徒刑 ──
  { id: 'A6.jail.010', if: jail, fade: true, cam: 'deskRight', step: '指揮執行', date: '2028-05-02 10:00', stage: [...office, { hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', law: ['刑訴§456Ⅰ', '刑訴§457Ⅲ', '刑訴§458'], text: '卷送回來了，由我們執行。這是執行指揮書，請檢察官核對。', next: 'A6.jail.020' },
  { id: 'A6.jail.020', if: free, cam: 'deskRight', law: ['刑訴§469Ⅰ'], text: '沈柏舟沒有被羈押，每次開庭都有到。你要怎麼讓他來執行？', next: 'A6.jail.040',
    choices: [
      { id: 'call', text: '先寄傳票，通知他哪一天來報到。', verdict: 'ok', law: ['刑訴§469Ⅰ'],
        why: '沒有被羈押的人，執行時原則上要先傳喚。傳了不來，才拘提。', set: [set('call', 'call')], next: 'A6.jail.040' },
      { id: 'catch', text: '刑期這麼長，直接派人去拘提。', verdict: 'flaw', law: ['刑訴§469Ⅰ'],
        why: '刑期超過兩年，還要有相當理由認為他會逃，才能直接拘提。他每次都有到庭，看不出這種理由。', set: [set('call', 'catch')], next: 'A6.jail.030' },
    ] },
  { id: 'A6.jail.030', if: is('call', 'catch'), cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§469Ⅰ'], text: '他這兩年沒有一次不到。我還是先寄傳票吧。', next: 'A6.jail.040' },
  { id: 'A6.jail.040', if: is('end', 'years'), cam: 'deskTop', stage: [{ hold: null, who: 'clerk_inv' }, { lay: 'orderPaper', at: 'desk' }], text: '你看著這張指揮書。羈押日數那一欄，是空的。', next: 'A6.jail.050' },
  { id: 'A6.jail.050', if: is('end', 'years'), cam: 'deskTop', law: ['刑法§37-2Ⅰ', '刑訴§108Ⅳ'], text: '他判決確定以前被關過。這一欄怎麼辦？', next: 'A6.jail.100',
    choices: [
      { id: 'fix', text: '退回去算清楚，從被抓的那天開始，一天抵一天。', verdict: 'ok', law: ['刑法§37-2Ⅰ', '刑訴§108Ⅳ'],
        why: '判決確定前被羈押的日子，一天抵刑期一天，拘提、逮捕的期間也算在內。', set: [set('days', 'fix')], next: 'A6.jail.100' },
      { id: 'sign', text: '先簽名送出去，監獄會自己算。', verdict: 'flaw', law: ['刑法§37-2Ⅰ', '刑訴§484'],
        why: '監獄照指揮書執行。少寫了，他就會多關，他和太太都可以向法院聲明異議。', set: [set('days', 'sign')], next: 'A6.jail.060' },
    ] },
  { id: 'A6.jail.060', if: is('days', 'sign'), cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§484'], text: '檢察官，這樣他會多關好幾個月。我拿回來重算，算好再請你簽。', next: 'A6.jail.100' },
  { id: 'A6.jail.100', if: jail, fade: true, cam: 'deskLeft', step: '羅以恩的問題', date: '2028-05-02 14:30', stage: kin, who: 'daughter', law: ['刑法§77Ⅰ'], text: '他會關到什麼時候？有人跟我說，過幾年就出來了。', next: 'A6.last.200',
    choices: [
      { id: 'law', text: '說明假釋的條件，也說明不是時間到了就一定會放人。', verdict: 'ok', law: ['刑法§77Ⅰ'],
        why: '有期徒刑要超過一半，無期徒刑要超過二十五年，還要有悔改的實據，才能報請假釋。', set: [set('kin', 'law')], next: 'A6.jail.110' },
      { id: 'never', text: '你放心，他這輩子都不會出來。', verdict: 'flaw', law: ['刑法§77Ⅰ'],
        why: '有期徒刑和無期徒刑，法律上都可能假釋。今天說的安慰，以後會變成第二次傷害。', set: [set('kin', 'never')], next: 'A6.jail.120' },
    ] },
  { id: 'A6.jail.110', if: is('kin', 'law'), cam: 'deskLeft', who: 'daughter', text: '好。知道了，就不用一直猜。', next: 'A6.last.200' },
  { id: 'A6.jail.120', if: is('kin', 'never'), cam: 'deskRight', who: 'clerk_inv', law: ['刑法§77Ⅰ'], text: '羅小姐，還是有假釋的可能。我把規定印一份給你，好嗎？', next: 'A6.last.200' },

  // ── 死刑確定：送法務部 ──
  { id: 'A6.dead.005', if: is('end', 'death'), fade: true, cam: 'deskTop', step: '確定之後', date: '2028-06-28 10:00', stage: [...office, { lay: 'caseFile', at: 'desk' }], text: '死刑確定的案子，全部的卷都送來了。', next: 'A6.dead.010' },
  { id: 'A6.dead.010', if: is('end', 'death'), cam: 'deskTop', law: ['刑訴§460', '刑訴§461'], text: '接下來你要做什麼？', next: 'A6.last.200',
    choices: [
      { id: 'send', text: '把卷送到法務部，附上還沒走完的救濟程序。', verdict: 'ok', law: ['刑訴§460', '刑訴§461', '執行死刑規則§2'],
        why: '檢察官要儘快把卷送交法務部。有沒有再審、非常上訴，都要先查清楚，才談得到執行。', set: [set('send', 'send')], next: 'A6.dead.030' },
      { id: 'date', text: '自己先排定執行的日期。', verdict: 'flaw', law: ['刑訴§461'],
        why: '死刑要經法務部令准才能執行，檢察官不能自己決定。這一步，錯了就沒有辦法挽回。', set: [set('send', 'date')], next: 'A6.dead.020' },
    ] },
  { id: 'A6.dead.020', if: is('send', 'date'), cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§460', '刑訴§461'], text: '這不是我們能排的。要先把卷送到法務部，由他們審核。', next: 'A6.dead.030' },
  { id: 'A6.dead.030', if: is('end', 'death'), cam: 'deskRight', text: '姜以澄把卷裝箱，一箱一箱對過編號。剩下的，要等法務部審核。', next: 'A6.exec.010' },

  // ── 執行令。執行檢察官由高等檢察署指派，在監獄執行。先提醒玩家，可以跳過。照執行死刑規則的順序走；槍響和遺體都在畫面裡，臉用頭罩蓋著；槍看得到，沒有傷口、沒有血 ──
  { id: 'A6.exec.010', if: is('end', 'death'), fade: true, cam: 'deskTop', step: '執行令', date: '2028-11-14 10:00', stage: [...office, { lay: 'execPaper', at: 'desk' }], text: '五個月後，法務部的執行令送到了。', next: 'A6.exec.020' },
  { id: 'A6.exec.020', if: is('end', 'death'), cam: 'deskTop', law: ['執行死刑規則§3Ⅰ', '刑訴§461'], text: '執行檢察官由高等檢察署指派。這一段，你就是那位檢察官。你有三天。', next: 'A6.exec.030' },
  { id: 'A6.exec.030', if: is('end', 'death'), cam: 'deskRight', law: ['執行死刑規則§3Ⅲ', '執行死刑規則§11Ⅰ', '刑訴§465Ⅰ'], text: '姜以澄打開紀錄本。執行以前，你要他查清楚哪些事？', next: 'A6.exec.050',
    widget: { kind: 'cards', done: '去查',
      cards: [
        { id: 'court', text: '法院或憲法法庭有沒有裁定停止執行。' },
        { id: 'mind', text: '沈柏舟現在的精神狀況。' },
        { id: 'kin', text: '他的近親在七天之內有沒有人過世。' },
        { id: 'news', text: '新聞媒體有沒有支持執行。' },
      ],
      rules: [{ has: ['news'], to: 'bad' }, { lacks: ['court', 'mind', 'kin'], to: 'part' }, { to: 'all' }] },
    choices: [
      { id: 'all', text: '停止執行的裁定、精神狀況、近親的喪事，都查清楚。', verdict: 'ok', law: ['執行死刑規則§3Ⅲ', '刑訴§465Ⅰ', '執行死刑規則§11Ⅰ'],
        why: '這三件事，只要有一件成立，就不能在這時候執行。每一件都要有書面紀錄。', set: [set('check', true)], next: 'A6.exec.050' },
      { id: 'part', text: '只查了其中一部分。', verdict: 'flaw', law: ['執行死刑規則§3Ⅲ', '刑訴§465Ⅰ', '執行死刑規則§11Ⅰ'],
        why: '停止執行的裁定、心神喪失、近親七天內過世，都是不能執行的情形。漏掉一件，就可能無法挽回。', set: [set('check', false)], next: 'A6.exec.040' },
      { id: 'bad', text: '把媒體的反應也列進去。', verdict: 'flaw', law: ['刑訴§461', '執行死刑規則§3Ⅲ'],
        why: '能不能執行，要看法律規定的情形。媒體支不支持，不是理由。', set: [set('check', false)], next: 'A6.exec.040' },
    ] },
  { id: 'A6.exec.040', if: { eq: ['f.a6.check', false] }, cam: 'deskRight', who: 'clerk_inv', law: ['執行死刑規則§3Ⅲ', '刑訴§465Ⅰ'], text: '檢察官，規則寫的三件事，我全部再查一次。這種事，不能漏。', next: 'A6.exec.050' },
  { id: 'A6.exec.050', if: is('end', 'death'), fade: true, cam: 'deskRight', step: '最後一次看卷', date: '2028-11-15 16:00', stage: [...office, { hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', text: '三件都沒有。不過，溫律師今天送來一份陳述書，是後巷一位住戶寫的。', next: 'A6.exec.060' },
  { id: 'A6.exec.060', if: is('end', 'death'), cam: 'deskRight', who: 'clerk_inv', text: '他說那天晚上十點多，聽到有人跑過後巷，然後機車就發動了。這一句，卷裡從來沒有。', next: 'A6.exec.070' },
  { id: 'A6.exec.070', if: is('end', 'death'), cam: 'deskTop', stage: [{ hold: null, who: 'clerk_inv' }, { lay: 'caseFile', at: 'desk' }], law: ['刑訴§461', '刑訴§420Ⅰ⑥', '執行死刑規則§3Ⅰ'], text: '離期限還有兩天。你把卷和這份陳述書，從頭到尾看了一遍。你要怎麼做？', next: 'A6.exec.100',
    choices: [
      { id: 'stop', text: '電請法務部再審核。這可能是再審的理由。', verdict: 'discretion', law: ['刑訴§461', '執行死刑規則§3Ⅱ', '刑訴§420Ⅰ⑥'],
        why: '執行檢察官發現有合於再審的理由，可以在三日內請法務部再審核。夠不夠，由你判斷。', set: [set('run', 'stop')], next: 'A6.exec.080' },
      { id: 'go', text: '這份陳述書改變不了判決。依照執行令執行。', verdict: 'discretion', law: ['刑訴§461', '執行死刑規則§3Ⅲ'],
        why: '沒有法律規定的情形，就要在三日內執行。不過這個判斷做錯了，沒有辦法重來。', set: [set('run', 'done')], next: 'A6.exec.100' },
    ] },
  { id: 'A6.exec.080', if: is('run', 'stop'), cam: 'deskRight', who: 'clerk_inv', law: ['執行死刑規則§3Ⅱ'], text: '法務部收到了，會交給最高檢察署重新審核。這一次的執行，先停下來。', next: 'A6.exec.090' },
  { id: 'A6.exec.090', if: is('run', 'stop'), cam: 'desk', text: '沒有人知道要等多久。你只知道，現在還來得及。', next: 'A6.exec.300' },

  { id: 'A6.exec.100', if: is('run', 'done'), fade: true, scene: 'prison', cam: 'prDoor', step: '監獄', date: '2028-11-16 19:30', stage: [{ clear: true }, { put: 'defendant', seat: 'prInmate' }, { hold: 'cuffs', who: 'defendant' }, { put: 'bailiff', seat: 'prGuard' }], law: ['刑訴§462', '刑訴§463Ⅰ', '執行死刑規則§10'], text: '晚上七點半，監獄。書記官坐在你旁邊。房間的另一頭，有一扇鐵門。', next: 'A6.exec.110' },
  { id: 'A6.exec.110', if: is('run', 'done'), cam: 'prInmate', who: 'prosecutor', law: ['執行死刑規則§4Ⅰ', '執行死刑規則§4Ⅱ①'], text: '請說你的姓名和出生年月日。', next: 'A6.exec.120' },
  { id: 'A6.exec.120', if: is('run', 'done'), cam: 'prInmate', who: 'defendant', text: '沈柏舟。……是今天，對不對？', next: 'A6.exec.130' },
  { id: 'A6.exec.130', if: is('run', 'done'), cam: 'prInmate', who: 'prosecutor', law: ['執行死刑規則§4Ⅱ②', '執行死刑規則§4Ⅱ③'], text: '是今天。你有沒有話要留下來？想通知誰？', next: 'A6.exec.140' },
  { id: 'A6.exec.140', if: is('run', 'done'), cam: 'prInmate', who: 'defendant', anim: { defendant: 'sad' }, text: '我太太。……我要說的，還是那句話。我進去的時候，他們已經倒在地上了。', next: 'A6.exec.170',
    choices: [
      { id: 'listen', text: '讓他說完。照他的意思錄下來，今天就交給監獄轉給他太太。', verdict: 'ok', law: ['執行死刑規則§4Ⅱ③', '執行死刑規則§4Ⅲ', '執行死刑規則§4Ⅳ'],
        why: '他可以留下最後的話，也可以指定三個以內的人。錄音錄影最長十分鐘，要在二十四小時內通知。', set: [set('word', 'listen')], next: 'A6.exec.160' },
      { id: 'argue', text: '法院都判了，你到現在還不承認嗎？', verdict: 'flaw', law: ['執行死刑規則§4Ⅱ③', '刑訴§2Ⅰ'],
        why: '現在不是訊問犯罪事實的時候。這是他最後一次說話的機會，不需要再跟他爭論。', set: [set('word', 'argue')], next: 'A6.exec.150' },
      { id: 'short', text: '時間差不多了，請他寫一句話就好。', verdict: 'flaw', law: ['執行死刑規則§4Ⅲ'],
        why: '規則讓他用錄音或錄影留言，最長十分鐘。沒有理由縮短它。', set: [set('word', 'short')], next: 'A6.exec.150' },
    ] },
  { id: 'A6.exec.150', if: both(is('run', 'done'), no(is('word', 'listen'))), cam: 'prGuard', text: '法警看了你一眼。書記官輕聲說：「檢察官，他還有十分鐘。」你點了頭。', next: 'A6.exec.160' },
  { id: 'A6.exec.160', if: is('run', 'done'), cam: 'prTop', stage: [{ lay: 'recorder', at: 'interview' }], text: '錄音機的紅燈，亮了將近六分鐘。', next: 'A6.exec.165' },
  { id: 'A6.exec.165', if: is('run', 'done'), cam: 'prInmate', anim: { defendant: 'calm' }, text: '說完，他自己擦了眼淚。', next: 'A6.exec.170' },
  { id: 'A6.exec.170', if: is('run', 'done'), cam: 'prInmate', law: ['執行死刑規則§5'], text: '有人問他要不要誦經或禱告。他搖搖頭，站了起來。', anim: { defendant: 'stand' }, next: 'A6.exec.172' },
  { id: 'A6.exec.172', if: is('run', 'done'), cam: 'prGuard', law: ['刑訴§463Ⅰ'], text: '門後面就是刑場。接下來會呈現槍決的過程和遺體。會有很大的槍聲，不會有血。', next: 'A6.exec.180',
    choices: [
      { id: 'see', text: '走進去，看完整個過程。', verdict: 'ok', law: ['刑訴§463Ⅰ', '執行死刑規則§4Ⅰ'],
        why: '執行死刑的時候，檢察官和書記官都必須在場。你看到的每一步，都寫在規則裡。', set: [set('see', true)], next: 'A6.exec.174' },
      { id: 'skip', text: '跳過這一段畫面。', verdict: 'ok', law: ['刑訴§463Ⅰ'],
        why: '你跳過的只是畫面。依規定，檢察官還是必須在場。', set: [set('see', false)], next: 'A6.exec.180' },
    ] },
  { id: 'A6.exec.174', if: seeing, fade: true, scene: 'chamber', cam: 'chamber', step: '刑場', date: '2028-11-16 20:00', stage: [{ clear: true }, { put: 'defendant', seat: 'chInmate' }, { put: 'expert_fang', seat: 'chDoctor' }, { put: 'bailiff', seat: 'chGuard' }, { put: 'clerk_inv', seat: 'chClerk' }, { hold: 'phone', who: 'clerk_inv' }], law: ['執行死刑規則§9', '執行死刑規則§10', '刑訴§463Ⅱ'], text: '沙地，一張墊子，一盞燈。沒有得到許可的人，不能進來。', next: 'A6.exec.175' },
  { id: 'A6.exec.175', if: seeing, cam: 'chInmate', who: 'defendant', anim: { defendant: 'nervous' }, text: '……會痛嗎？', next: 'A6.exec.176' },
  { id: 'A6.exec.176', if: seeing, cam: 'chDoctor', stage: [{ hold: 'syringe', who: 'expert_fang' }], who: 'expert_fang', law: ['執行死刑規則§6Ⅱ'], text: '我會先幫你麻醉。你會睡著，不會有感覺。', next: 'A6.exec.177' },
  { id: 'A6.exec.177', if: seeing, cam: 'chClerk', law: ['執行死刑規則§3Ⅲ'], text: '書記官姜以澄拿著電話，看著你。只要你還沒有開口，就還沒有開始。', next: 'A6.exec.179',
    choices: [
      { id: 'call', text: '再打一次電話，確認沒有停止執行的裁定。', verdict: 'ok', law: ['執行死刑規則§3Ⅲ', '刑訴§461'],
        why: '停止執行的裁定隨時可能送到。多打一通電話，只要一分鐘。', set: [set('phone', 'call')], next: 'A6.exec.178' },
      { id: 'start', text: '剛才來之前已經確認過了，開始。', verdict: 'discretion', law: ['執行死刑規則§3Ⅲ'],
        why: '規則沒有規定要在最後一刻再確認。要不要多問一次，由你決定。', set: [set('phone', 'start')], next: 'A6.exec.179' },
    ] },
  { id: 'A6.exec.178', if: is('phone', 'call'), cam: 'chClerk', text: '電話響了很久。對方說：「沒有。」', next: 'A6.exec.179' },
  { id: 'A6.exec.179', if: seeing, fade: true, cam: 'chMat', date: '2028-11-16 20:15', stage: [{ remove: 'defendant' }, { remove: 'expert_fang' }, { lay: 'lying', at: 'floor' }], law: ['執行死刑規則§6Ⅱ', '執行死刑規則§6Ⅲ'], text: '麻醉之後，他趴在墊子上，閉著眼睛，沒有了知覺。', next: 'A6.exec.17902' },
  { id: 'A6.exec.17902', if: seeing, cam: 'chMat', stage: [{ lay: 'hooded', at: 'floor' }], law: ['執行死刑規則§6Ⅲ'], text: '依規定，要用頭罩蓋住他的臉。', next: 'A6.exec.17905' },
  { id: 'A6.exec.17905', if: seeing, cam: 'chGuard', stage: [{ hold: 'gun', who: 'bailiff' }], law: ['執行死刑規則§6Ⅲ'], text: '執行的是法警。他低頭站了一會兒。', next: 'A6.exec.1791' },
  { id: 'A6.exec.1791', if: seeing, cam: 'chShot', law: ['執行死刑規則§7Ⅰ', '執行死刑規則§7Ⅱ'], text: '他握著槍，站到墊子後面。規則寫著：不超過兩公尺。', next: 'A6.exec.1792' },
  { id: 'A6.exec.1792', if: seeing, cam: 'chShot', stage: [{ lay: 'hooded', at: 'floor' }], text: '一聲槍響。', next: 'A6.exec.1793' },
  { id: 'A6.exec.1793', if: seeing, cam: 'chShot', text: '他趴在那裡，沒有動。法警退後一步，低著頭。沒有人說話。', next: 'A6.exec.1794' },
  { id: 'A6.exec.1794', if: seeing, fade: true, cam: 'chShot', date: '2028-11-16 20:38', stage: [{ remove: 'bailiff' }, { put: 'expert_fang', seat: 'chGuard' }, { lay: 'hooded', at: 'floor' }], law: ['執行死刑規則§8Ⅰ'], text: '依規定，要等二十分鐘以後才能覆驗。方靜儀站在遺體旁邊，安靜地等。', next: 'A6.exec.180' },
  { id: 'A6.exec.180', if: { eq: ['f.a6.see', false] }, fade: true, cam: 'prDoor', stage: [{ remove: 'defendant' }, { remove: 'bailiff' }], text: '鐵門打開，又關上了。', next: 'A6.exec.190' },
  { id: 'A6.exec.190', if: { eq: ['f.a6.see', false] }, cam: 'prison', text: '房間裡只剩下你和書記官。對面的椅子空著。', next: 'A6.exec.192' },
  { id: 'A6.exec.192', if: is('run', 'done'), fade: true, scene: 'prison', cam: 'prDoor', step: '覆驗', date: '2028-11-16 20:40', stage: [{ clear: true }, { lay: 'stretcher', at: 'floor' }, { put: 'expert_fang', seat: 'prGuard' }], law: ['執行死刑規則§8Ⅰ'], text: '門再打開的時候，推床上蓋著白布。法醫師方靜儀站在旁邊。', next: 'A6.exec.194' },
  { id: 'A6.exec.194', if: is('run', 'done'), cam: 'prGuard', who: 'expert_fang', law: ['執行死刑規則§8Ⅰ'], text: '已經超過二十分鐘。我和檢察官一起覆驗，確認死亡。', next: 'A6.exec.196' },
  { id: 'A6.exec.196', if: is('run', 'done'), cam: 'prDoor', law: ['執行死刑規則§8Ⅲ', '執行死刑規則§8Ⅳ'], text: '監獄會馬上通知他的太太。七天之內，太太可以來領回遺體。', next: 'A6.exec.200' },
  { id: 'A6.exec.200', if: is('run', 'done'), fade: true, cam: 'prClock', date: '2028-11-16 20:50', stage: [{ remove: 'expert_fang' }, { lay: null, at: 'floor' }], law: ['刑訴§464Ⅰ', '刑訴§464Ⅱ'], text: '八點五十分。執行完畢。', next: 'A6.exec.205' },
  { id: 'A6.exec.205', if: is('run', 'done'), cam: 'prTop', stage: [{ lay: 'execRecord', at: 'interview' }], law: ['刑訴§464Ⅰ', '刑訴§464Ⅱ'], text: '你在執行筆錄上簽了名。簽完以後，手停了很久。', next: 'A6.exec.210' },
  { id: 'A6.exec.210', if: is('run', 'done'), fade: true, scene: 'office', cam: 'deskLeft', light: 'day', step: '羅以恩的問題', date: '2028-11-20 14:00', stage: kin, who: 'daughter', law: ['執行死刑規則§4Ⅳ', '執行死刑規則§4Ⅴ'], text: '我看到新聞了。他最後……說了什麼？有沒有承認？', next: 'A6.exec.300',
    choices: [
      { id: 'keep', text: '對不起，他最後的話，只能交給他指定的人。', verdict: 'ok', law: ['執行死刑規則§4Ⅴ', '執行死刑規則§4Ⅳ'],
        why: '最後的留言，除了他指定的家屬或親友，不能公開。你可以陪羅以恩談，但是不能說出內容。', set: [set('share', 'keep')], next: 'A6.exec.230' },
      { id: 'tell', text: '告訴羅以恩：他到最後都沒有承認。', verdict: 'flaw', law: ['執行死刑規則§4Ⅴ'],
        why: '這是他留給太太的話，依規則不公開。告訴羅以恩，也不會讓人比較好過。', set: [set('share', 'tell')], next: 'A6.exec.220' },
    ] },
  { id: 'A6.exec.220', if: is('share', 'tell'), cam: 'deskRight', who: 'clerk_inv', law: ['執行死刑規則§4Ⅴ'], text: '檢察官……那段留言，依規定不能公開。', next: 'A6.exec.230' },
  { id: 'A6.exec.230', if: is('run', 'done'), cam: 'deskLeft', who: 'daughter', text: '我一直以為，到了這一天，我就會知道答案。', next: 'A6.exec.300' },
  { id: 'A6.exec.300', if: is('run', 'stop'), fade: true, cam: 'deskLeft', step: '羅以恩的問題', date: '2028-11-20 14:00', stage: kin, who: 'daughter', text: '新聞說，執行停下來了。……是你決定的嗎？', next: 'A6.exec.310' },
  { id: 'A6.exec.310', if: is('run', 'stop'), cam: 'deskLeft', who: 'prosecutor', law: ['刑訴§461'], text: '是。有一件事還沒有查清楚。查清楚以前，我不能簽這個名。', next: 'A6.exec.320' },
  { id: 'A6.exec.320', if: is('run', 'stop'), cam: 'deskLeft', who: 'daughter', text: '……好。我也想知道，到底是不是他。', next: 'A6.exec.400' },
  // 死刑該不該存在：兩邊的理由都說，不下結論
  { id: 'A6.exec.400', if: is('end', 'death'), fade: true, cam: 'deskRight', step: '那天傍晚', stage: office, who: 'clerk_inv', text: '有人說，奪走兩條人命，就該用最重的刑罰。不這樣，對被害人和家屬不公平。', next: 'A6.exec.410' },
  { id: 'A6.exec.410', if: is('end', 'death'), cam: 'deskRight', who: 'clerk_inv', text: '也有人說，國家不該奪走人命。而且只要判錯一次，就沒有辦法還給他。', next: 'A6.exec.420' },
  { id: 'A6.exec.420', if: is('end', 'death'), cam: 'desk', law: ['憲判8'], text: '憲法法庭說，最嚴重的案件才可以判死刑，程序也要最嚴格。走到這裡，你怎麼想？', next: 'A6.last.200',
    choices: [
      { id: 'keep', text: '有些罪，只有這個刑罰才配得上。', verdict: 'discretion', law: ['憲判8'], why: WHY, set: [set('think', 'keep')], next: 'A6.last.200' },
      { id: 'end', text: '國家不應該有這個權力。', verdict: 'discretion', law: ['憲判8'], why: WHY, set: [set('think', 'end')], next: 'A6.last.200' },
      { id: 'open', text: '我還說不清楚。', verdict: 'discretion', law: ['憲判8'], why: WHY, set: [set('think', 'open')], next: 'A6.last.200' },
    ] },

  // ── 無罪確定：發還、還沒有答案的案子 ──
  { id: 'A6.free.010', if: is('end', 'free'), cam: 'deskTop', fade: true, step: '確定之後', stage: [...office, { lay: 'caseFile', at: 'desk' }], next: 'A6.free.012' },
  { id: 'A6.free.012', if: is('up', 'appeal'), date: '2028-01-25 10:00', set: [set('late', true)], next: 'A6.free.014' },
  { id: 'A6.free.014', if: is('up', 'stop'), date: '2027-08-10 10:00', next: 'A6.free.020' },
  { id: 'A6.free.020', cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§317'], text: '無罪確定了。扣押的東西還在贓物庫：外套、扳手、影本。要怎麼處理？',
    choices: [
      { id: 'give', text: '沒有要沒收的，發還給原來的主人。', verdict: 'ok', law: ['刑訴§317', '刑訴§142Ⅰ'],
        why: '判決沒有宣告沒收，扣押物就應該發還。還需要當證據的，要另外依法處理，並說明理由。', set: [set('back', 'give')], next: 'A6.free.035' },
      { id: 'keep', text: '先不要還，誰來要再說。', verdict: 'flaw', law: ['刑訴§317'],
        why: '沒有宣告沒收的扣押物應該馬上發還，不用等當事人來要。', set: [set('back', 'keep')], next: 'A6.free.030' },
    ] },
  { id: 'A6.free.030', if: is('back', 'keep'), cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§317'], text: '法律寫的是「應即發還」。我先通知他們來領。', next: 'A6.free.035' },
  { id: 'A6.free.035', cam: 'deskTop', text: '東西處理好了，卷還攤在桌上。', next: 'A6.free.040' },
  { id: 'A6.free.040', cam: 'deskTop', law: ['刑訴§228Ⅰ', '刑法§80Ⅰ①'], text: '兩個人死了，沒有人被定罪。這件案子怎麼辦？',
    choices: [
      { id: 'open', text: '重新分案，從還沒查清楚的地方繼續查。', verdict: 'ok', law: ['刑訴§228Ⅰ', '刑法§80Ⅰ①'],
        why: '知道有犯罪嫌疑，就應該繼續偵查。有人死亡的殺人案，沒有追訴期限。', set: [set('cold', 'open')], next: 'A6.free.060' },
      { id: 'close', text: '歸檔。該做的都做了。', verdict: 'flaw', law: ['刑訴§228Ⅰ'],
        why: '無罪的是沈柏舟這個人，兩個人被殺的事實還在。沒有找到兇手，就不能當作結束。', set: [set('cold', 'close')], next: 'A6.free.050' },
      { id: 'charge', text: '直接起訴高啟仁。', verdict: 'flaw', law: ['刑訴§251Ⅰ', '刑訴§154Ⅱ'],
        why: '起訴要有足夠的證據。他到過後巷，沒有證據證明他進去過。不能因為少一個人負責，就換一個人。', set: [set('cold', 'charge')], next: 'A6.free.050' },
    ] },
  { id: 'A6.free.050', if: no(is('cold', 'open')), cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§228Ⅰ'], text: '羅小姐昨天又打電話來了。……我先分一個新的案號，讓它繼續查，好嗎？', next: 'A6.free.060' },
  { id: 'A6.free.060', cam: 'deskTop', stage: [{ lay: 'files', at: 'desk' }], text: '你在新的卷上寫下日期。第一頁，還是羅永峻和何素雲的名字。', next: 'A6.last.200' },

  // ── 最後 ──
  { id: 'A6.last.200', fade: true, cam: 'desk', step: '傍晚', stage: [{ clear: true }, { lay: 'caseFile', at: 'desk' }], next: 'A6.last.210' },
  { id: 'A6.last.210', cam: 'deskTop', text: '你合上卷宗。那天晚上在印刷廠裡發生的事，只有在場的人知道。', next: 'END' },
], [
  ['A6.argue.155', happened.open, '第一份鑑定說，他袖口的血和羅永峻相符。他說他只是去扶人。可是，為什麼不叫救護車？'],
]);

const ME: RoleId[] = ['prosecutor'];
export const docs: Doc[] = [
  { id: 'a6.argue', title: '論告的重點', for: ME, if: { flag: 'f.a6.stance' }, body: [{ if: is('stance', 'guilty'), text: '結論：請求判決殺人罪，兩罪。' }, { if: is('stance', 'doubt'), text: '結論：還有合理的懷疑，請求判決無罪。' }, { if: is('ask', 'death'), text: '求刑：死刑。' }, { if: is('ask', 'life'), text: '求刑：無期徒刑。' }, { if: is('ask', 'years'), text: '求刑：有期徒刑，請法院決定幾年。' }] },
  { id: 'a6.main', title: '第一審判決', for: ME, if: { flag: 'f.a6.tell' }, body: ['{f.j5.main.all}', { if: guilty, text: '國民法官法庭評議之後，認定被告有罪。' }, { if: no(guilty), text: '不能證明被告犯罪，應該判決無罪。' }] },
  { id: 'a6.up', title: '高等法院判決', for: ME, if: { flag: 'f.j5.up' }, body: ['{f.j5.up.result}', '理由：{f.j5.up.why}'] },
];

const truth = (t: string): Cond => ({ eq: ['truth', t] });
export const ending: Ending = {
  truth: j5ending.truth,
  // 由上往下，第一個成立的就顯示
  match: [
    { if: both(truth('C'), is('run', 'done')), text: '沈柏舟已經被執行。動手的是別人。這件事，沒有任何程序可以挽回。' },
    { if: both(truth('C'), is('run', 'stop')), text: '法院判他死刑，動手的卻是別人。你在最後三天把執行停了下來，他還活著。' },
    { if: both(guilty, truth('C')), text: '法院判他有罪。證據看起來都指向他，動手的卻是別人。' },
    { if: both(guilty, truth('B')), text: '法院判他有罪，人沒有判錯。只是動手的那一刻他在想什麼，法庭上沒有人能確定。' },
    { if: guilty, text: '法院判他有罪，和事實相符。不過在法庭上，沒有人能確定這件事。' },
    { if: both(truth('C'), is('stance', 'doubt')), text: '你說出還有懷疑，法院判他無罪，和事實相符。真正動手的人，還沒有被起訴。' },
    { if: truth('C'), text: '法院判他無罪，和事實相符。真正動手的人，還沒有被起訴。' },
    { if: {}, text: '法院判他無罪。動手的人是他，但是證據不夠，就不能處罰他。' },
  ],
  close: '檢察官也看不到真相。能做的，是把有利和不利的證據都交到法庭上。',
};
