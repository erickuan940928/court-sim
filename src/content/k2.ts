// 國民法官路線　第四章：開審陳述、書證物證（6/8，審判第一天）。玩家是審判長。接在 K1 後面。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C9 的「審判期日」，法律依據見 docs/LAW.md L11。
// 開庭前半段的步驟沿用 j3.ts（reuse.ts），旗標一樣寫在 f.j3：cuff、read、who、charge、rights、asked、hurried。證據調查過沒有，一樣寫在 ev.*.investigated。
//
// 旗標在 f.k2，標 ★ 的後面章節會用到：
//   open、issues   開審陳述、說明爭點做了沒有      say ★ 'stop' | 'later' | 'skip'  檢察官在開審陳述說了不該說的話，怎麼處理
//   photo 'warn' | 'big' | 'none'  現場照片怎麼看   ledger 帳冊唸多少   view 'all' | 'two' | 'none'  當天結束前問了誰的意見
import type { Chapter, Cond, Doc, Effect, Node, RoleId } from '../engine/types';
import { nodes as j3, files } from './j3.ts';
import { all, nine, room } from './people.ts';
import { reuse } from './reuse.ts';
import { CITIZEN, happened, insert } from './deck.ts';

export const chapter: Chapter = {
  id: 'K2', title: '第四章　開審與證據', order: 4, me: 'presiding', route: 'citizen', after: 'K1',
  brief: '你是審判長。第一次和國民法官一起坐上法檯，聽雙方開審陳述，看書證和物證。',
  start: 'K2.open.010', date: '2027-06-08 08:40', audience: 0, cast: {},
  path: { if: { eq: ['route', 'citizen'] }, note: '你在第二章決定由三位法官審理。這一章是國民法官一起審判的版本，可以改走這條路線，你在第二章的其他決定都會保留。', go: '改由國民法官一起審判，進第四章', set: [{ set: ['route', 'citizen'] }] },
  init: [{ set: ['role', 'judge.presiding'] }, { set: ['route', 'citizen'] }, { set: ['detention', 'detained'] },
    ...['E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', true] })),
    ...['E5', 'E7'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', false] })),
    { set: ['f.j2', { join: true, fixed: true, ruled: true, plan: true, e4: 'weighIn', fang: true, qiu: true, gao: true, friend: false }] },
    { set: ['f.k1', { c07: 'out', c12: 'out', c19: 'keep', c23: 'out', c28: 'out', c31: 'keep', used: 'one', brief: 'full', web: 'no', five: true }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.k2.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.k2.' + path, value] });
const has = (path: string): Cond => ({ flag: 'f.k2.' + path });
const step = (path: string): Cond => ({ flag: 'f.j3.' + path });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...conds: Cond[]): Cond => ({ all: conds });
const ev = (item: string, value: boolean): Cond => ({ eq: ['ev.' + item + '.admitted', value] });
const seen = (...items: string[]): Effect[] => items.map(e => ({ set: ['ev.' + e + '.investigated', true] }));
const ready = both(step('read'), step('who'), step('charge'), step('rights'));

export const nodes: Node[] = insert([
  // ── 開庭前 ──
  { id: 'K2.open.010', scene: 'briefing', cam: 'meeting', light: 'day', step: '開庭前', date: '2027-06-08 08:40', stage: room(), set: [{ set: ['role', 'judge.presiding'] }],
    text: '六月八日早上，會議室。八個人都到了，比約好的時間早了二十分鐘。', next: 'K2.open.020' },
  { id: 'K2.open.020', cam: 'meet2', who: 'citizen_2', text: '昨天晚上我幾乎沒睡。等一下聽不懂，真的可以舉手嗎？', next: 'K2.open.030' },
  { id: 'K2.open.030', cam: 'meet2', who: 'presiding', law: ['國法細則§233Ⅱ'], text: '真的可以。你舉手，我就停下來。', next: 'K2.open.100' },

  // ── 開庭 ──
  { id: 'K2.open.100', fade: true, scene: 'courtCitizen', cam: 'nine', step: '開庭', date: '2027-06-08 09:00', stage: [...nine(), { all: 'stand' }], law: ['國法§3Ⅰ', '法組§84Ⅳ'],
    text: '「起立！」三位法官和六位國民法官一起走上法檯，兩位備位坐在最外側。', next: 'K2.open.105' },
  { id: 'K2.open.105', cam: 'cCrowd', stage: [{ all: 'sit' }], text: '旁聽席坐著幾張見過的臉。昨天沒有選上的 28 號，今天自己來旁聽。', next: 'K2.open.110' },
  { id: 'K2.open.110', cam: 'nineBench', who: 'presiding', stage: [{ gavel: 1 }], law: ['法槌使用要點一'], text: '現在開庭。', next: 'K2.open.120' },
  ...reuse(j3, 'J3.open.120', 'J3.open.155', 'K2', { 'K2.open.120': { text: '沈柏舟從在押通道走進來。手銬碰到桌面，響了一聲。六位國民法官都看了過去。' } }),

  // ── 程序選單：每做完一步就回到這裡 ──
  { id: 'K2.step.100', cam: 'clerk', step: '程序進行', text: '書記官看著你。接下來要進行哪一步？',
    choices: [
      { id: 'read', if: no(step('read')), text: '請書記官朗讀案由。', verdict: 'ok', law: ['刑訴§285'],
        why: '審判期日從朗讀案由開始。', next: 'K2.step.200' },
      { id: 'who', if: both(step('read'), no(step('who'))), text: '訊問被告的姓名、年齡這些人別資料。', verdict: 'ok', law: ['刑訴§286', '刑訴§94'],
        why: '朗讀案由之後，先確認來的人就是被告本人。', next: 'K2.step.210' },
      { id: 'whoEarly', if: both(no(step('read')), no(step('who'))), text: '訊問被告的姓名、年齡這些人別資料。', verdict: 'flaw', law: ['刑訴§285'],
        why: '審判期日從朗讀案由開始，再做人別訊問。', next: 'K2.step.210' },
      { id: 'charge', if: both(step('who'), no(step('charge'))), text: '請檢察官陳述起訴的要旨。', verdict: 'ok', law: ['刑訴§286'],
        why: '人別訊問之後，由檢察官陳述起訴的要旨。', next: 'K2.step.220' },
      { id: 'chargeEarly', if: both(no(step('who')), no(step('charge'))), text: '請檢察官陳述起訴的要旨。', verdict: 'flaw', law: ['刑訴§286'],
        why: '先確認被告是誰，檢察官再陳述起訴的要旨。', next: 'K2.step.220' },
      { id: 'rights', if: both(step('charge'), no(step('rights'))), text: '告知被告所犯的罪名和他的權利。', verdict: 'ok', law: ['刑訴§287', '刑訴§95Ⅰ'],
        why: '檢察官陳述要旨之後，要告知罪名和緘默、辯護、請求調查證據的權利。', next: 'K2.step.240' },
      { id: 'rightsEarly', if: both(no(step('charge')), no(step('rights'))), text: '告知被告所犯的罪名和他的權利。', verdict: 'flaw', law: ['刑訴§287'],
        why: '先由檢察官陳述起訴的要旨，被告才知道是為了什麼事被告知權利。', next: 'K2.step.240' },
      { id: 'open', if: both(ready, no(has('open'))), text: '請檢察官和辯護人進行開審陳述。', verdict: 'ok', law: ['國法§70Ⅰ', '國法§70Ⅱ'],
        why: '調查證據之前，雙方要先向國民法官法庭說明想證明什麼、用什麼證據。檢察官先說。', next: 'K2.say.010' },
      { id: 'issues', if: both(has('open'), no(has('issues'))), text: '由你說明這件案子的爭點，還有證據調查的順序。', verdict: 'ok', law: ['國法§71'],
        why: '開審陳述之後，審判長要說明爭點整理的結果，還有調查證據的範圍、次序和方法。', next: 'K2.issue.010' },
      { id: 'issuesEarly', if: both(ready, no(has('open')), no(has('issues'))), text: '由你說明這件案子的爭點，還有證據調查的順序。', verdict: 'flaw', law: ['國法§71'],
        why: '順序反了。雙方開審陳述完畢，才輪到審判長說明爭點。', next: 'K2.issue.010' },
      { id: 'evidence', if: both(has('open'), has('issues')), text: '開始調查證據。', verdict: 'ok', law: ['刑訴§288Ⅰ', '國法§70Ⅰ'],
        why: '該說明的都說明了，國民法官知道要看什麼，可以開始調查證據。', next: 'K2.ev.010' },
      { id: 'evidenceEarly', if: both(ready, no(both(has('open'), has('issues'))), no(step('hurried'))), text: '開始調查證據。', verdict: 'flaw', law: ['國法§70Ⅰ', '國法§71'],
        why: '國民法官沒有看過卷。開審陳述和爭點說明都做完，他們才知道要看什麼。', next: 'K2.step.290' },
    ] },
  ...reuse(j3, 'J3.step.200', 'J3.step.270', 'K2', {
    'K2.step.200': { text: '臺灣澄安地方法院 116 年度國審重訴字第 3 號，被告沈柏舟殺人案件。' },
  }),
  { id: 'K2.step.290', cam: 'judgeA', who: 'judge_a', set: [{ set: ['f.j3.hurried', true] }], text: '等一下，他們還不知道這件案子在爭什麼。', next: 'K2.step.100' },

  // ── 開審陳述 ──
  { id: 'K2.say.010', cam: 'cProsecutor', step: '開審陳述', who: 'presiding', set: [set('open', true)], law: ['國法§70Ⅰ'], text: '請檢察官先說明。請用大家聽得懂的話。', next: 'K2.say.020' },
  { id: 'K2.say.020', cam: 'cScreen', stage: [{ screen: 'openP' }], who: 'prosecutor', law: ['國法§70Ⅰ①', '國法細則§197Ⅰ'], text: '檢方要證明，被告殺了羅永峻和何素雲。請各位注意兩件事：他為什麼這樣做，那天晚上他在哪裡。', next: 'K2.say.025' },
  { id: 'K2.say.025', cam: 'cProsecutor', who: 'prosecutor', law: ['國法§70Ⅰ②', '國法§70Ⅰ③'], text: '今天會看到帳冊、訊息和監視器。明天，證人會說他們親眼看到、親耳聽到的事。', next: 'K2.say.030' },
  { id: 'K2.say.030', if: ev('E5', false), cam: 'cProsecutor', who: 'prosecutor', law: ['國法細則§190Ⅰ'], text: '其實被告在警察局，已經承認動手了。', next: 'K2.say.032',
    choices: [
      { id: 'stop', text: '立刻制止，告訴國民法官：這句話不能拿來判斷。', verdict: 'ok', law: ['國法§46', '國法細則§190Ⅱ'],
        why: '法院沒有准許調查的證據，不能在審判期日提出來。要馬上制止，並且向國民法官說清楚。', set: [set('say', 'stop')], next: 'K2.say.040' },
      { id: 'later', text: '等他全部說完，再提醒大家不要放在心上。', verdict: 'flaw', law: ['國法細則§190Ⅱ'],
        why: '要即時制止。等他說完，這句話已經在大家心裡放了很久。', set: [set('say', 'later')], next: 'K2.say.045' },
      { id: 'skip', text: '不處理。特別提醒，大家反而記得更清楚。', verdict: 'illegal', err: 'ERR_EXCLUDED_MENTION', law: ['國法§46', '國法細則§190Ⅱ'],
        why: '這份筆錄已經排除了。審判長不制止也不說明，國民法官可能就用它來判斷。', set: [set('say', 'skip')], next: 'K2.say.048' },
    ] },
  { id: 'K2.say.032', if: ev('E5', true), cam: 'cProsecutor', who: 'prosecutor', law: ['國法細則§196'], text: '等一下各位會聽到警詢筆錄。一聽就知道，他後來說的都是謊話。', next: 'K2.say.040',
    choices: [
      { id: 'stop', text: '立刻制止，告訴國民法官：證據可不可信，還沒有到討論的時候。', verdict: 'ok', law: ['國法細則§196', '國法§46'],
        why: '開審陳述只說明要證明什麼、用什麼證據。證據可不可信，要等調查完才辯論。', set: [set('say', 'stop')], next: 'K2.say.040' },
      { id: 'later', text: '等他全部說完，再提醒大家不要放在心上。', verdict: 'flaw', law: ['國法細則§188Ⅱ'],
        why: '會讓國民法官先入為主的話，要即時制止。', set: [set('say', 'later')], next: 'K2.say.045' },
      { id: 'skip', text: '不處理，辯護人等一下可以自己反駁。', verdict: 'flaw', law: ['國法§46', '國法細則§188Ⅱ'],
        why: '注意大家的話會不會造成預斷，是審判長的責任，不能只靠辯護人。', set: [set('say', 'skip')], next: 'K2.say.048' },
    ] },
  { id: 'K2.say.040', if: is('say', 'stop'), cam: 'cProsecutor', who: 'presiding', stage: [{ gavel: 1 }], law: ['國法§46'], text: '檢察官，請停止。剛才那句話不是證據，請各位不要拿來判斷。', next: 'K2.say.042' },
  { id: 'K2.say.042', if: is('say', 'stop'), cam: 'citizen4', who: 'citizen_4', text: '可是我已經聽到了，怎麼辦？', next: 'K2.say.043' },
  { id: 'K2.say.043', if: is('say', 'stop'), cam: 'citizen4', who: 'presiding', law: ['國法細則§182③'], text: '聽到了沒有關係。討論的時候，只用法庭上調查過的證據，就可以了。', next: 'K2.say.045' },
  { id: 'K2.say.045', if: is('say', 'later'), cam: 'cDefender', who: 'defender', law: ['國法細則§191Ⅰ'], text: '審判長，剛才那句話應該當場制止。請現在就向國民法官說明。', next: 'K2.say.046' },
  { id: 'K2.say.046', if: is('say', 'later'), cam: 'nineLeft', who: 'presiding', law: ['國法§46'], text: '檢察官剛才提到警察局的那句話不是證據，請各位不要拿來判斷。', next: 'K2.say.048' },
  { id: 'K2.say.048', if: is('say', 'skip'), cam: 'nineLeft', text: '3 號低頭，把檢察官剛才那句話寫了下來。沒有人告訴他，那句話不能用。', stage: [{ hold: 'paper', who: 'citizen_3' }], next: 'K2.say.049' },
  { id: 'K2.say.049', if: is('say', 'skip'), cam: 'cDefender', stage: [{ hold: null, who: 'citizen_3' }], who: 'defender', law: ['國法細則§191Ⅰ'], text: '審判長沒有制止，請書記官記明筆錄。', next: 'K2.say.060' },
  { id: 'K2.say.060', cam: 'cScreen', stage: [{ screen: 'openD' }], who: 'defender', law: ['國法§70Ⅱ'], text: '被告到過工廠，也拿走了帳冊。這兩件事，我們不爭執。', next: 'K2.say.065' },
  { id: 'K2.say.065', cam: 'cDefender', who: 'defender', law: ['國法§70Ⅱ'], text: '我們爭執的是，人不是他打死的。請各位看每一項證據的時候，都問自己：這樣夠不夠？', next: 'K2.say.070' },
  { id: 'K2.say.070', cam: 'nineRight', stage: [{ screen: null }], text: '雙方說完了。2 號偷偷呼了一口氣，好像這才想起來要呼吸。', next: 'K2.step.100' },

  // ── 說明爭點 ──
  { id: 'K2.issue.010', cam: 'clerk', step: '說明爭點', who: 'clerk', set: [set('issues', true)], law: ['國法§71'], text: '審判長，爭點的表準備好了。要怎麼向大家說明？',
    choices: [
      { id: 'table', text: '說明哪些有爭執、哪些沒有，還有這幾天調查的順序。', verdict: 'ok', law: ['國法§71', '國法細則§201Ⅰ'],
        why: '用簡單的話說清楚爭點和調查的重點，大家看證據的時候才知道要看什麼。', next: 'K2.issue.030' },
      { id: 'weigh', text: '順便告訴大家，哪幾項證據最重要。', verdict: 'flaw', law: ['國法§46', '國法細則§201Ⅰ'],
        why: '說明的是爭點和調查的順序。審判長先說哪項證據重要，等於替大家先下了評價。', next: 'K2.issue.020' },
      { id: 'skip', text: '昨天審前說明都講過了，直接往下進行。', verdict: 'flaw', law: ['國法§71', '國法細則§183Ⅱ'],
        why: '審前說明不能提到雙方的主張和證據。這件案子在爭什麼，要在這時候說。', next: 'K2.issue.025' },
    ] },
  { id: 'K2.issue.020', cam: 'judgeB', who: 'judge_b', law: ['國法§46'], text: '證據重不重要，等大家都看過再討論。先說在爭什麼就好。', next: 'K2.issue.030' },
  { id: 'K2.issue.025', cam: 'judgeA', who: 'judge_a', law: ['國法細則§183Ⅱ'], text: '昨天不能提到案情，所以爭點還沒有說過。現在要說。', next: 'K2.issue.030' },
  { id: 'K2.issue.030', cam: 'cScreen', stage: [{ screen: 'issues' }], who: 'presiding', law: ['國法§71'], text: '有爭執的是：被告有沒有動手？如果有，他有沒有殺人的意思？', next: 'K2.issue.035' },
  { id: 'K2.issue.035', cam: 'nineRight', who: 'presiding', law: ['國法§71'], text: '沒有爭執的是，那天晚上他到過工廠，拿走了帳冊。今天先看書證和物證，明天問證人。', next: 'K2.issue.040' },
  { id: 'K2.issue.040', cam: 'clerk', stage: [{ screen: null }], text: '書記官把這張表附在筆錄後面。', law: ['國法細則§201Ⅲ'], next: 'K2.step.100' },

  // ── 現場圖和照片 ──
  { id: 'K2.ev.010', cam: 'cProsecutor', step: '調查證據：現場', text: '第一項是現場的平面圖，檢察官聲請調查的。由誰來說明？', law: ['國法§74Ⅰ'],
    choices: [
      { id: 'party', text: '請檢察官自己向大家提示、說明。', verdict: 'ok', law: ['國法§74Ⅰ', '國法§76Ⅰ'],
        why: '誰聲請調查的證據，就由誰向國民法官法庭提出來說明。', next: 'K2.ev.020' },
      { id: 'court', text: '交給書記官，由你來唸給大家聽。', verdict: 'flaw', law: ['國法§74Ⅰ'],
        why: '這是檢察官聲請的證據，要由檢察官自己說明。審判長只處理法院依職權調查的證據。', next: 'K2.ev.015' },
      { id: 'copy', text: '印出來發給每個人，各自看完就好。', verdict: 'flaw', law: ['國法§74Ⅰ', '國法§45②'],
        why: '證據要在法庭上說明，讓大家當場看懂、聽懂，不能變成回家作業。', next: 'K2.ev.015' },
    ] },
  { id: 'K2.ev.015', cam: 'judgeA', who: 'judge_a', law: ['國法§74Ⅰ'], text: '讓檢察官自己說明吧。我們和國民法官一樣，坐在這裡聽。', next: 'K2.ev.020' },
  { id: 'K2.ev.020', cam: 'cScreen', stage: [{ screen: 'plan' }], set: seen('E1'), who: 'prosecutor', law: ['國法§74Ⅰ'], text: '這是印刷廠的平面圖。正門沒有破壞，後門的鎖是壞的。', next: 'K2.ev.025' },
  { id: 'K2.ev.025', cam: 'cDefender', who: 'defender', law: ['國法§77Ⅰ'], text: '後門的鎖壞了兩個星期。保險箱開著，三十八萬元現金還在裡面。', next: 'K2.ev.030' },
  { id: 'K2.ev.030', cam: 'cProsecutor', stage: [{ screen: null }], who: 'prosecutor', text: '接下來是現場的照片。照片裡有血，也看得到兩位被害人。',
    choices: [
      { id: 'warn', text: '先說明照片的內容，不放上大螢幕，一份一份傳著看。', verdict: 'ok', law: ['國法細則§119Ⅰ①', '國法細則§119Ⅰ②'],
        why: '血腥的照片可能讓人沒辦法冷靜判斷。先提醒、不用大螢幕，都是可以採取的作法。', set: [set('photo', 'warn')], next: 'K2.ev.040' },
      { id: 'big', text: '放上大螢幕，大家一起看比較快。', verdict: 'flaw', law: ['國法細則§119Ⅰ②'],
        why: '沒有先提醒，就把血腥的照片放得很大，大家可能只剩下情緒，家屬也在場。', set: [set('photo', 'big')], next: 'K2.ev.034' },
      { id: 'none', text: '太血腥了，請檢察官跳過這一項。', verdict: 'flaw', law: ['國法細則§119Ⅰ①', '國法§74Ⅰ'],
        why: '法院已經准許調查的證據，不能因為難受就不看。可以換一種比較不刺激的方式。', set: [set('photo', 'none')], next: 'K2.ev.036' },
    ] },
  { id: 'K2.ev.034', if: is('photo', 'big'), cam: 'cVictim', anim: { daughter: 'sad' }, text: '檢察官正要按下播放。羅以恩知道接下來會看到什麼。', next: 'K2.ev.035' },
  { id: 'K2.ev.035', if: is('photo', 'big'), cam: 'cDefender', anim: { daughter: 'calm' }, who: 'defender', law: ['國法細則§119Ⅰ'], text: '審判長，請換一種方式。先提醒大家，不要用大螢幕。', next: 'K2.ev.036' },
  { id: 'K2.ev.036', if: is('photo', 'none'), cam: 'cProsecutor', who: 'prosecutor', law: ['國法§74Ⅰ'], text: '這些照片已經准許調查。檢方可以印成小張，用傳的，請讓大家看到。', next: 'K2.ev.040' },
  { id: 'K2.ev.040', cam: 'nineLeft', stage: all('paper', ['citizen_1', 'citizen_3', 'citizen_5']), text: '照片一份一份傳過去。每個人都看得很慢，沒有人說話。', next: 'K2.ev.042' },
  { id: 'K2.ev.042', cam: 'nineRight', stage: [...all(null, ['citizen_1', 'citizen_3', 'citizen_5']), ...all('paper', ['citizen_2', 'citizen_4', 'citizen_6'])], text: '傳到另一邊。4 號看完了，很久都沒有把紙放下。', next: 'K2.ev.045' },
  { id: 'K2.ev.045', cam: 'citizen4', stage: all(null, ['citizen_2', 'citizen_4', 'citizen_6']), who: 'citizen_4', text: '審判長，對不起，我想出去一下。', next: 'K2.ev.046' },
  { id: 'K2.ev.046', cam: 'citizen4', who: 'presiding', law: ['國法細則§119Ⅰ③'], text: '不用說對不起。休庭十分鐘，大家都出去走一走。', next: 'K2.ev.050' },

  // ── 扳手 ──
  { id: 'K2.ev.050', fade: true, cam: 'nine', step: '調查證據：扳手', date: '2027-06-08 10:50', stage: [{ gavel: 1 }], text: '十分鐘後，每個位子又坐滿了。4 號對你點點頭。', next: 'K2.ev.055' },
  { id: 'K2.ev.055', cam: 'exhibit', stage: [{ lay: 'wrench', at: 'exhibit' }], set: seen('E3'), who: 'prosecutor', law: ['國法§76Ⅰ', '國法細則§207Ⅲ'], text: '這是廠裡扣到的扳手。握柄上驗出三個人的 DNA：被告、羅永峻，還有阮氏秋。', next: 'K2.ev.060' },
  { id: 'K2.ev.060', cam: 'citizen1', stage: [{ hold: 'oath', who: 'citizen_1' }], who: 'citizen_1', text: '審判長，我想問。這支扳手，平常是誰在用的？',
    choices: [
      { id: 'ask', text: '這是證據的內容，請雙方各自說明。', verdict: 'ok', law: ['國法§45③', '國法細則§233Ⅰ'],
        why: '國民法官有疑惑，要想辦法讓他弄清楚。證據的內容由雙方說明，審判長不要自己替證據下註解。', next: 'K2.ev.070' },
      { id: 'tell', text: '廠裡的人都會用，所以有三個人的 DNA 很正常。', verdict: 'flaw', law: ['國法細則§234'],
        why: '回答疑問的時候，要避免先評價證據。「很正常」就是審判長自己的評價。', next: 'K2.ev.065' },
      { id: 'later', text: '現在是調查證據，有問題請留到評議的時候。', verdict: 'flaw', law: ['國法§45③', '國法細則§233Ⅲ'],
        why: '國民法官隨時可以請求說明。留到評議才問，後面的證據可能都聽不懂。', next: 'K2.ev.065' },
    ] },
  { id: 'K2.ev.065', cam: 'judgeB', who: 'judge_b', law: ['國法細則§233Ⅰ'], text: '這個問題問得很好。請檢察官和辯護人說明一下吧。', next: 'K2.ev.070' },
  { id: 'K2.ev.070', cam: 'cProsecutor', stage: [{ hold: null, who: 'citizen_1' }], who: 'prosecutor', text: '是工廠公用的工具，平常放在機台旁邊。', next: 'K2.ev.072' },
  { id: 'K2.ev.072', cam: 'cDefendant', who: 'defendant', text: '我用過，大家都用過。', next: 'K2.ev.080' },

  // ── 監視器、外套 ──
  { id: 'K2.ev.080', cam: 'cScreen', step: '調查證據：監視器', stage: [{ lay: null, at: 'exhibit' }, { screen: 'cctv' }], set: seen('E6'), who: 'prosecutor', law: ['國法§75Ⅱ'], text: '巷口的監視器。晚上 9 點 52 分，被告的車開進來。10 點 41 分，車子離開。', next: 'K2.ev.085' },
  { id: 'K2.ev.085', cam: 'cDefender', who: 'defender', law: ['國法§77Ⅰ'], text: '開車的是被告，我們不爭執。不過監視器只拍到巷口，沒有拍到工廠裡面。', next: 'K2.ev.090' },
  { id: 'K2.ev.090', if: ev('E4', true), cam: 'exhibit', step: '調查證據：外套', stage: [{ screen: null }, { lay: 'coat', at: 'exhibit' }], set: seen('E4'), who: 'prosecutor', law: ['國法§76Ⅰ'], text: '這是被告車上的外套。右邊袖口的血跡，和羅永峻相符。', next: 'K2.ev.092' },
  { id: 'K2.ev.092', if: ev('E4', true), cam: 'cDefendant', who: 'defendant', text: '我有去扶羅永峻……他沒有反應。', next: 'K2.ev.100' },

  // ── 下午：帳冊、訊息、其他書證 ──
  { id: 'K2.ev.100', fade: true, cam: 'nine', step: '調查證據：帳冊和訊息', date: '2027-06-08 13:30', stage: [{ screen: null }, { lay: null, at: 'exhibit' }, { gavel: 1 }], law: ['法槌使用要點一'], text: '下午一點半，繼續開庭。陽光照進來，有幾個人忍著呵欠。', next: 'K2.ev.105' },
  { id: 'K2.ev.105', cam: 'cProsecutor', stage: [{ hold: 'paper', who: 'prosecutor' }], who: 'prosecutor', text: '接下來是帳冊影本，一共八十七頁。要從第一頁開始宣讀嗎？',
    choices: [
      { id: 'gist', text: '問辯護人同不同意，同意的話，說明重點就好。', verdict: 'ok', law: ['國法§74Ⅲ', '國法細則§206'],
        why: '宣讀是原則。雙方同意，法院也認為適當，就可以改成說明要旨。八十七頁的數字，重點比較聽得懂。', set: [set('ledger', 'gist')], next: 'K2.ev.112' },
      { id: 'full', text: '依法要宣讀，請從第一頁開始。', verdict: 'discretion', law: ['國法§74Ⅰ', '國法§45②'],
        why: '宣讀是法律的原則，沒有錯。不過國民法官很難用聽的記住八十七頁，可以先問能不能說明重點。', set: [set('ledger', 'full')], next: 'K2.ev.110' },
      { id: 'none', text: '不用唸了，放在桌上，有需要再翻。', verdict: 'flaw', law: ['國法§74Ⅰ', '國法§74Ⅲ'],
        why: '書證要宣讀，或在雙方同意之後說明要旨。都沒有，就等於沒有在法庭上調查。', set: [set('ledger', 'none')], next: 'K2.ev.111' },
    ] },
  { id: 'K2.ev.110', if: is('ledger', 'full'), cam: 'nineLeft', text: '唸到第三十頁，法檯上已經沒有人跟得上那些數字了。', next: 'K2.ev.111' },
  { id: 'K2.ev.111', if: no(is('ledger', 'gist')), cam: 'cDefender', who: 'defender', law: ['國法§74Ⅲ'], text: '審判長，辯方同意檢察官說明重點就好。', next: 'K2.ev.112' },
  { id: 'K2.ev.112', cam: 'cProsecutor', set: seen('E8'), who: 'prosecutor', law: ['國法§74Ⅲ'], text: '重點是，有六百二十萬元經過被告的手，之後就不知道去了哪裡。', next: 'K2.ev.115' },
  { id: 'K2.ev.115', cam: 'cScreen', stage: [{ hold: null, who: 'prosecutor' }, { screen: 'talk' }], who: 'prosecutor', law: ['國法§75Ⅰ'], text: '案發當天，他傳訊息給羅永峻：「今天晚上一定要講清楚，不然大家都不好過。」', next: 'K2.ev.118' },
  { id: 'K2.ev.118', cam: 'cDefender', who: 'defender', law: ['國法§77Ⅰ'], text: '要講清楚的是帳。這句話沒有說要動手。', next: 'K2.ev.120' },
  { id: 'K2.ev.120', if: ev('E9', true), cam: 'cScreen', step: '調查證據：其他書證', stage: [{ screen: 'policy' }], set: seen('E9'), who: 'prosecutor', law: ['國法§74Ⅰ'], text: '還有合夥人互保的保單，保額一千五百萬元，受益人是公司。', next: 'K2.ev.122' },
  { id: 'K2.ev.122', if: ev('E9', true), cam: 'cDefender', who: 'defender', law: ['國法§77Ⅰ'], text: '保險是羅永峻提議的。錢會進公司，不是進被告的口袋。', next: 'K2.ev.124' },
  { id: 'K2.ev.124', if: ev('E10', true), cam: 'cScreen', stage: [{ screen: 'receipt' }], set: seen('E10'), who: 'prosecutor', law: ['國法§74Ⅰ'], text: '案發前兩天，被告買了手套、帆布和麻繩。', next: 'K2.ev.126' },
  { id: 'K2.ev.126', if: ev('E10', true), cam: 'cDefender', who: 'defender', law: ['國法§77Ⅰ'], text: '用的是公司的統一編號。帆布和麻繩，到現在都沒有拆封。', next: 'K2.ev.128' },
  { id: 'K2.ev.128', if: ev('E7', true), cam: 'cScreen', stage: [{ screen: 'statementCai' }], set: seen('E7'), who: 'prosecutor', law: ['國法§74Ⅰ'], text: '另外宣讀蔡萬壽的警詢筆錄。他在警局，就指認了被告。', next: 'K2.ev.130' },
  { id: 'K2.ev.130', cam: 'cProsecutor', stage: [{ screen: null }, { hold: 'paper', who: 'prosecutor' }], set: seen('E11'), who: 'prosecutor', law: ['國法§74Ⅰ'], text: '最後是診斷書。被告在案發兩天後就醫，右前臂有瘀傷。', next: 'K2.ev.132' },
  { id: 'K2.ev.132', cam: 'cDefender', stage: [{ hold: null, who: 'prosecutor' }], who: 'defender', law: ['國法§77Ⅰ'], text: '被告說是在廠裡撞到機台。診斷書沒有寫是怎麼受傷的。', next: 'K2.ev.140' },

  // ── 通聯紀錄：辯護人聲請 ──
  { id: 'K2.ev.140', cam: 'cDefender', step: '調查證據：通聯紀錄', stage: [{ hold: 'paper', who: 'defender' }], who: 'defender', law: ['國法§74Ⅰ'], text: '接下來是辯方聲請的通聯紀錄。', next: 'K2.ev.145' },
  { id: 'K2.ev.145', cam: 'cProsecutor', who: 'prosecutor', text: '審判長，這份紀錄大部分是別人的電話，和被告沒有關係。請不要浪費大家的時間。',
    choices: [
      { id: 'go', text: '這項證據已經准許調查，請辯護人說明。', verdict: 'ok', law: ['國法§74Ⅰ', '刑訴§155Ⅱ'],
        why: '準備程序已經准許調查，也對被告有利。辯護人聲請的證據，由辯護人自己說明。', set: seen('E12'), next: 'K2.ev.150' },
      { id: 'skip', text: '時間不多了，這一項就不調查了。', verdict: 'illegal', err: 'ERR_NOT_INVESTIGATED', law: ['刑訴§379⑩', '國法§74Ⅰ'],
        why: '應該調查的證據沒有調查，判決會違背法令。這又是對被告有利的證據。', next: 'K2.ev.148' },
      { id: 'court', text: '收下來，由你用一句話告訴大家內容。', verdict: 'flaw', law: ['國法§74Ⅰ'],
        why: '辯護人聲請的證據，要由辯護人自己說明。審判長替他摘要，重點可能就跑掉了。', set: seen('E12'), next: 'K2.ev.149' },
    ] },
  { id: 'K2.ev.148', if: no({ eq: ['ev.E12.investigated', true] }), cam: 'cDefender', stage: [{ hold: null, who: 'defender' }], who: 'defender', law: ['刑訴§379⑩'], text: '這是對被告有利的證據，法院卻不調查。請記明筆錄。', next: 'K2.ev.160' },
  { id: 'K2.ev.149', cam: 'cDefender', who: 'defender', law: ['國法§74Ⅰ'], text: '審判長，這是辯方的證據，請讓我自己說明。', next: 'K2.ev.150' },
  { id: 'K2.ev.150', cam: 'cScreen', stage: [{ hold: null, who: 'defender' }, { screen: 'calls' }], who: 'defender', law: ['國法§74Ⅰ'], text: '晚上十點零二分，高啟仁的機車經過後巷。被告那時候還在講電話。', next: 'K2.ev.160' },
  { id: 'K2.ev.160', if: ev('E5', true), cam: 'cScreen', step: '調查證據：警詢筆錄', stage: [{ screen: 'statementShen' }], set: seen('E5'), who: 'prosecutor', law: ['刑訴§161-3', '國法§74Ⅰ'], text: '最後是被告的警詢筆錄。他說：「我跟他吵起來，後來我有動手。」', next: 'K2.ev.190' },

  // ── 問意見、休庭 ──
  { id: 'K2.ev.190', cam: 'clerk', step: '問意見', stage: [{ screen: null }], law: ['國法§78'], text: '檢察官和辯護人把今天的證據交給書記官，一件一件登記。接下來呢？',
    choices: [
      { id: 'all', text: '問雙方、被告和羅以恩的意見，再問國民法官有沒有疑問。', verdict: 'ok', law: ['國法§77Ⅱ', '國法細則§228Ⅱ', '國法細則§233Ⅲ'],
        why: '證據調查完，要讓大家對證據表示意見，也要主動問國民法官聽懂了沒有。', set: [set('view', 'all')], next: 'K2.ev.200' },
      { id: 'two', text: '問檢察官和辯護人有沒有意見，就可以休庭了。', verdict: 'flaw', law: ['國法細則§228Ⅱ', '國法細則§233Ⅲ'],
        why: '漏了被告本人、訴訟參與人，也沒有問國民法官有沒有疑問。', set: [set('view', 'two')], next: 'K2.ev.195' },
      { id: 'none', text: '大家都累了，直接休庭，明天再說。', verdict: 'flaw', law: ['國法§77Ⅱ'],
        why: '證據調查完畢之後，要告知雙方可以對證據表示意見。', set: [set('view', 'none')], next: 'K2.ev.195' },
    ] },
  { id: 'K2.ev.195', cam: 'judgeA', who: 'judge_a', law: ['國法§77Ⅱ', '國法細則§233Ⅲ'], text: '先問問大家的意見吧。國民法官有沒有聽懂，也要問一聲。', next: 'K2.ev.200' },
  { id: 'K2.ev.200', cam: 'cVictim', who: 'daughter', law: ['國法細則§228Ⅰ'], text: '那支扳手，我爸用了十幾年。我沒有別的意見。', next: 'K2.ev.210' },
  { id: 'K2.ev.210', cam: 'nineBench', who: 'presiding', law: ['國法§68'], text: '今天到這裡。明天早上九點繼續，請證人到庭。', next: 'K2.ev.220' },
  { id: 'K2.ev.220', cam: 'cDefense', stage: [{ gavel: 1 }, { exit: 'bailiff', door: 'custody' }, { exit: 'defendant', door: 'custody' }], text: '法槌落下。沈柏舟站起來，跟著法警走回在押通道。', next: 'K2.fin.010' },

  // ── 傍晚的會議室 ──
  { id: 'K2.fin.010', fade: true, scene: 'briefing', cam: 'meeting', step: '第一天結束', date: '2027-06-08 16:40', stage: room(), text: '回到會議室。門一關上，好幾個人同時往椅背上一靠。', next: 'K2.fin.020' },
  { id: 'K2.fin.020', cam: 'meet6', who: 'citizen_6', text: '我覺得就是他。錢是他拿的，車子也拍到了。',
    choices: [
      { id: 'wait', text: '請大家先不要下結論，等證據全部看完再說。', verdict: 'ok', law: ['國法細則§234'],
        why: '有人先說出心證，要提醒大家保持開放，把雙方的證據和主張都看完再判斷。', next: 'K2.fin.040' },
      { id: 'poll', text: '問問看，現在還有誰也這樣想。', verdict: 'flaw', law: ['國法細則§234', '國法§81'],
        why: '辯論終結之後才評議。現在就表態，後面的證據會變成只是在找理由。', next: 'K2.fin.030' },
      { id: 'argue', text: '告訴他沒有那麼簡單，後門的鎖是壞的。', verdict: 'flaw', law: ['國法細則§234'],
        why: '回應的時候，也要避免先評價證據。審判長替其中一邊說話，影響更大。', next: 'K2.fin.030' },
    ] },
  { id: 'K2.fin.030', cam: 'meetJudgeB', who: 'judge_b_plain', law: ['國法細則§234'], text: '先不要討論。明天還有證人，我自己也還沒有答案。', next: 'K2.fin.040' },
  { id: 'K2.fin.040', cam: 'meet3', who: 'citizen_3', text: '那我們幾個，晚上可以一起去吃飯嗎？', next: 'K2.fin.045' },
  { id: 'K2.fin.045', cam: 'meet3', who: 'presiding', law: ['國法細則§182⑥', '國法細則§182③'], text: '可以。只有一件事，不要談這個案子，也不要上網查。', next: 'K2.fin.050' },
  { id: 'K2.fin.050', cam: 'meet5', who: 'citizen_5', text: '你們去吧。我肚子怪怪的，想早點回家。', next: 'K2.fin.060' },
  { id: 'K2.fin.060', cam: 'meeting', text: '他們收拾東西，說了再見。明天，輪到證人說話。', next: 'END' },
], 'K2', 'judge', CITIZEN, [{ card: 'coat', after: 'ev.092' }, { card: 'book', before: 'ev.120' }]);

const ALL: RoleId[] = ['presiding', 'judge_a', 'judge_b', 'prosecutor', 'defender', 'defendant', 'daughter'];
const done = (item: string): Cond => ({ eq: ['ev.' + item + '.investigated', true] });
const file = (id: string): Doc => files.find(d => d.id === id)!;
/** 法官事先沒有看過卷證，所以案卷裡的證據，在法庭上調查過才會出現。第五章也用這一份 */
export const evidence: Doc[] = [file('file.indict'), file('file.ruling'),
  { id: 'k2.seen', title: '法庭上調查過的證據', for: ALL, if: done('E1'),
    body: ['現場平面圖和照片：正門沒有破壞，後門的鎖壞了。保險箱開著，現金還在。', { if: done('E3'), text: '扳手：廠裡公用，握柄上有被告、羅永峻、阮氏秋三個人的 DNA。' }, { if: done('E6'), text: '監視器：被告的車 21:52 開進巷口，22:41 離開。沒有拍到工廠裡面。' },
      { if: { all: [done('E4'), { not: happened.open }] }, text: '外套：右邊袖口的血跡和羅永峻相符。被告說是去扶他的時候沾到的。' }, { if: { all: [done('E4'), happened.open] }, text: '外套：第一次鑑定，袖口的血跡和羅永峻相符；第二次檢體太少，沒有結論。被告說是去扶他的時候沾到的。' }, { if: done('E8'), text: '帳冊和訊息：六百二十萬元經過被告的手。案發當天，被告傳訊息說「今天晚上一定要講清楚」。' }, { if: happened.row, text: '帳冊的原本：第 43 頁比影本多一行「四十萬，已還」，羅永峻的筆跡。' }, { if: done('E9'), text: '保單：保額一千五百萬元，受益人是公司，由羅永峻提議。' },
      { if: done('E10'), text: '購買紀錄：手套、帆布、麻繩，用公司的統一編號買的。' }, { if: done('E7'), text: '蔡萬壽的警詢筆錄：指認被告。' }, { if: done('E11'), text: '診斷書：被告右前臂有瘀傷。沒有寫是怎麼受傷的。' },
      { if: done('E12'), text: '通聯紀錄：22:02，高啟仁的機車經過後巷，被告還在講電話。' }, { if: done('E5'), text: '被告的警詢筆錄：「我跟他吵起來，後來我有動手。」' }] },
];
export const docs: Doc[] = [
  { id: 'k2.plan', title: '審理計畫', for: ALL, body: ['6 月 8 日（二）　開審陳述、書證和物證', '6 月 9 日（三）　證人', '6 月 10 日（四）　鑑定人、訊問被告', '6 月 11 日（五）　辯論、評議'] },
  ...evidence,
];
