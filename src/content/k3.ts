// 國民法官路線　第五章：證人（6/9，審判第二天）。玩家是審判長。接在 K2 後面。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C9 的「審判期日」，法律依據見 docs/LAW.md L11。
// 三位證人的詰問和異議沿用 j3.ts（reuse.ts），旗標一樣寫在 f.j3：oath、cam、o1～o4、o7、view1、warn、clock。
//
// 旗標在 f.k3，標 ★ 的後面章節會用到：
//   five ★  'replaced' 早上就遞補 | 'short' 上午只有五位國民法官   again  遞補之後有沒有主動要他另行宣誓
//   ask3 'word' | 'raw' | 'scold'  3 號想問阮氏秋的問題，怎麼處理   ask2 'self' | 'you' | 'no'  2 號想問蔡萬壽
//   web 'stop' | 'read' | 'hush'  3 號說他上網查了，當下怎麼處理    third ★ 'warn' 告誡後留下 | 'out' 解任，備位 2 號遞補 | 'ignored' 沒有處理
// 這一章結束時，5 號的位子一定是 reserve_1；third 是 'out' 時，3 號的位子是 reserve_2。
import type { Chapter, Cond, Doc, Effect, Node } from '../engine/types';
import { CITIZEN, drawn, insert, silent, vary, weave } from './deck.ts';
import { base as j3, docs as j3docs } from './j3.ts';
import { chapter as k2, evidence } from './k2.ts';
import { closed, nine, room } from './people.ts';
import { reuse } from './reuse.ts';

export const chapter: Chapter = {
  id: 'K3', title: '第五章　審判：證人', order: 5, me: 'presiding', route: 'citizen', after: 'K2',
  brief: '你是審判長。三位證人輪流作證，國民法官也有話想問。',
  start: 'K3.open.010', date: '2027-06-09 08:20', audience: 0, cast: { clerk_plain: 'deskLeft', judge_a_plain: 'deskRight' },
  path: { ...k2.path!, go: '改由國民法官一起審判，進第五章' },
  init: [...k2.init!, ...['E1', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12'].map((e): Effect => ({ set: ['ev.' + e + '.investigated', true] })),
    { set: ['f.k2', { open: true, issues: true, say: 'stop', photo: 'warn', ledger: 'gist', view: 'all' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.k3.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.k3.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...conds: Cond[]): Cond => ({ all: conds });
const either = (...conds: Cond[]): Cond => ({ any: conds });
const gao: Cond = { flag: 'f.j2.gao' }, more: Cond = { any: [gao, drawn('lane')] }; // 下午還有證人：高啟仁，或後巷住戶（P16b）
const filmed: Cond = { eq: ['f.j3.cam', 'skip'] };
const hearing = no(is('third', 'ignored'));                                   // 3 號上網的事，要不要開庭處理
const out5 = { citizen_5: null } as const, in5 = { citizen_5: null, reserve_1: 'citizen5' } as const, in35 = { ...in5, citizen_3: null, reserve_2: 'citizen3' } as const;
const present = { put: 'defendant', seat: 'cDefendant' } as const;

export const nodes: Node[] = vary(insert(weave([
  // ── 早上：5 號不能來 ──
  { id: 'K3.open.010', scene: 'office', cam: 'desk', light: 'day', step: '開庭前', date: '2027-06-09 08:20', set: [{ set: ['role', 'judge.presiding'] }],
    text: '六月九日早上，辦公室。離開庭還有四十分鐘，書記官敲門進來，表情不太對。', next: 'K3.open.020' },
  { id: 'K3.open.020', cam: 'deskLeft', who: 'clerk_plain', text: '審判長，國民法官 5 號昨天半夜掛急診，是急性腸胃炎。他還在打點滴，今天來不了。', next: 'K3.open.025' },
  { id: 'K3.open.025', if: { flag: 'f.k1.five' }, cam: 'deskLeft', who: 'clerk_plain', text: '他請我轉告你：對不起，他本來想撐到最後的。', next: 'K3.open.030' },
  { id: 'K3.open.030', cam: 'deskLeft', step: '國民法官缺席', who: 'clerk_plain', text: '證人都通知了，兩位備位也在會議室。要怎麼處理？',
    choices: [
      { id: 'replace', text: '請雙方表示意見，決定要不要解任他，由備位遞補。', verdict: 'ok', law: ['國法§35Ⅰ⑧', '國法§35Ⅱ', '國法§37Ⅰ'],
        why: '生病不能來，是不可抗力。聽取雙方意見、讓他本人說明之後裁定解任，再由備位依序遞補。', set: [set('five', 'replaced')], next: 'K3.swap.010' },
      { id: 'short', text: '五位國民法官先開始，他好一點再回來。', verdict: 'illegal', err: 'ERR_CITIZEN_SHORTAGE', law: ['國法§67', '刑訴§379①'],
        why: '國民法官少一個人就不能審判。這樣進行的程序，法院的組織不合法，判決會被撤銷。', set: [set('five', 'short')], next: 'K3.court.020' },
      { id: 'postpone', text: '今天取消，等他康復再開庭。', verdict: 'flaw', law: ['國法§68', '國法§37Ⅰ'],
        why: '審判期日原則上要連日開庭。選出備位，就是為了這種時候。', set: [set('five', 'replaced')], next: 'K3.open.040' },
    ] },
  { id: 'K3.open.040', cam: 'deskRight', who: 'judge_a_plain', law: ['國法§37Ⅰ', '國法§68'], text: '我們有兩位備位，不用讓七個人和三位證人都再跑一趟。先處理解任和遞補吧。', next: 'K3.swap.010' },

  // ── 解任和遞補：不公開 ──
  { id: 'K3.swap.010', fade: true, scene: 'courtCitizen', cam: 'nine', step: '解任和遞補', date: '2027-06-09 08:50', stage: [...closed, present], law: ['國法§35Ⅱ'],
    text: '法庭的門關著，旁聽席沒有人。解任的程序不公開，國民法官也都在會議室等。', next: 'K3.swap.020' },
  { id: 'K3.swap.020', cam: 'clerk', who: 'clerk', law: ['國法§35Ⅱ'], text: '他在電話裡說，醫生要他住院觀察，請法院解除他的職務。診斷證明也傳過來了。', next: 'K3.swap.030' },
  { id: 'K3.swap.030', cam: 'cProsecutor', who: 'prosecutor', law: ['國法§35Ⅱ'], text: '檢方沒有意見。', next: 'K3.swap.035' },
  { id: 'K3.swap.035', cam: 'cDefender', who: 'defender', law: ['國法§35Ⅱ'], text: '辯方也沒有意見，請依序遞補。', next: 'K3.swap.040' },
  { id: 'K3.swap.040', cam: 'nineBench', who: 'presiding', law: ['國法§35Ⅰ⑧', '國法§37Ⅰ'], text: '國民法官 5 號因為生病，不能執行職務，裁定解任。由備位 1 號遞補。', next: 'K3.swap.050' },
  { id: 'K3.swap.050', fade: true, cam: 'nineLeft', stage: [...nine(in5), present], text: '備位 1 號從最旁邊的位子，換到 5 號的椅子上。名牌沒有換，坐在後面的人換了。', next: 'K3.swap.060' },
  { id: 'K3.swap.060', cam: 'clerk', who: 'clerk', text: '審判長，他星期一已經和大家一起宣誓過了。今天還要再宣誓嗎？',
    choices: [
      { id: 'again', text: '要，請他另行宣誓。', verdict: 'ok', law: ['國法§65Ⅱ'],
        why: '備位遞補成為國民法官，要另行宣誓。身分不同了，責任也不同。', set: [set('again', true)], next: 'K3.swap.070' },
      { id: 'same', text: '不用，星期一的誓詞還有效。', verdict: 'flaw', law: ['國法§65Ⅱ'],
        why: '法律規定，遞補之後要另行宣誓。沒有依規定宣誓，還是解任的事由。', next: 'K3.swap.065' },
      { id: 'noon', text: '證人在等了，中午休息再補。', verdict: 'flaw', law: ['國法§65Ⅱ'],
        why: '要先宣誓才能執行職務，不能先審判再補。', next: 'K3.swap.065' },
    ] },
  { id: 'K3.swap.065', cam: 'judgeB', who: 'judge_b', law: ['國法§65Ⅱ'], text: '遞補之後要另行宣誓。一分鐘就好，做完再請證人進來。', next: 'K3.swap.070' },
  { id: 'K3.swap.070', cam: 'citizen5', stage: [{ all: 'stand' }, { hold: 'oath', who: 'reserve_1' }], law: ['國法§65Ⅱ'], text: '全體起立。備位 1 號舉起右手，一個人把誓詞唸完。聲音比星期一大得多。', next: 'K3.court.010' },

  // ── 開庭 ──
  { id: 'K3.court.010', fade: true, cam: 'nineBench', step: '開庭', date: '2027-06-09 09:20', stage: [...nine(in5), present, { gavel: 1 }], who: 'presiding', law: ['國法§80Ⅰ'], text: '現在繼續開庭。今天由備位 1 號遞補國民法官 5 號，程序接著昨天進行。', next: 'K3.ruan.010' },
  { id: 'K3.court.020', fade: true, scene: 'courtCitizen', cam: 'nine', step: '開庭', date: '2027-06-09 09:00', stage: [...nine(out5), present, { gavel: 1 }], text: '九點整開庭。法檯左邊空了一張椅子，名牌還寫著「國民法官5」。', next: 'K3.court.030' },
  { id: 'K3.court.030', cam: 'cDefender', who: 'defender', law: ['國法§67'], text: '審判長，國民法官少了一位，依法不能審判。請書記官記明筆錄。', next: 'K3.court.040' },
  { id: 'K3.court.040', cam: 'nineLeft', text: '你還是決定往下進行。1 號和 3 號看著那張空椅子，沒有說話。', next: 'K3.ruan.010' },

  // ── 阮氏秋 ──
  ...reuse(j3, 'J3.ruan.010', 'J3.ruan.295', 'K3', {
    'K3.ruan.110': { law: ['法組§90-1Ⅰ', '國法細則§80Ⅰ'], text: '旁聽席的 28 號舉起手機，對著阮氏秋，也拍到了法檯上的國民法官。' },
    'K3.ruan.295': { next: 'K3.ruan.400' },
  }),
  { id: 'K3.ruan.400', cam: 'citizen3', step: '國民法官提問', stage: [{ screen: null }, { hold: 'oath', who: 'citizen_3' }], who: 'citizen_3', law: ['國法§73Ⅰ'], text: '審判長，我想問他：你是不是怕丟了工作，才不敢說實話？',
    choices: [
      { id: 'word', text: '先問清楚他想知道什麼，再換個方式由你來問。', verdict: 'ok', law: ['國法§73Ⅰ', '國法細則§237Ⅰ', '國法細則§237Ⅳ'],
        why: '他真正的疑問是證詞可不可信，這可以問。說法不適當，就幫他換一種問法，不是不准他問。', set: [set('ask3', 'word')], next: 'K3.ruan.410' },
      { id: 'raw', text: '請證人直接回答。', verdict: 'flaw', law: ['國法§73Ⅳ', '國法細則§237Ⅰ'],
        why: '這個問法已經認定他沒有說實話。審判長要先看看提問的內容和說法適不適當。', set: [set('ask3', 'raw')], next: 'K3.ruan.420' },
      { id: 'scold', text: '告訴他這樣問很不禮貌，請他坐好聽就好。', verdict: 'flaw', law: ['國法細則§237Ⅳ', '國法§73Ⅰ'],
        why: '要好好說明不適當的理由，讓他有機會換個方式問。當眾責備，以後就沒有人敢問了。', set: [set('ask3', 'scold')], next: 'K3.ruan.430' },
    ] },
  { id: 'K3.ruan.410', if: is('ask3', 'word'), cam: 'testimony', stage: [{ hold: null, who: 'citizen_3' }], who: 'presiding', law: ['國法§73Ⅰ'], text: '國民法官想了解一件事。案發之後，有沒有人要求你怎麼說？', next: 'K3.ruan.420' },
  { id: 'K3.ruan.420', if: is('ask3', 'raw'), cam: 'cDefender', stage: [{ hold: null, who: 'citizen_3' }], who: 'defender', law: ['國法細則§237Ⅲ'], text: '審判長，這個問題等於說他在說謊。請換個方式，問有沒有人要求他怎麼說。', next: 'K3.ruan.430' },
  { id: 'K3.ruan.430', if: is('ask3', 'scold'), cam: 'judgeB', stage: [{ hold: null, who: 'citizen_3' }], who: 'judge_b', law: ['國法細則§237Ⅳ'], text: '他想問的其實很重要。我來問：案發之後，有沒有人要求你怎麼說？', next: 'K3.ruan.440' },
  { id: 'K3.ruan.440', cam: 'testimony', who: 'witness_ruan', native: 'Chỉ có tin nhắn của anh Thẩm thôi. Ngoài ra không có ai cả.', text: '只有沈先生那封訊息，沒有別人了。', next: 'K3.ruan.300' },
  ...reuse(j3, 'J3.ruan.300', 'J3.ruan.340', 'K3'),

  // ── 蔡萬壽 ──
  ...reuse(j3, 'J3.cai.010', 'J3.cai.288', 'K3', {
    'K3.cai.280': { next: 'K3.cai.400' }, 'K3.cai.285': { next: 'K3.cai.400' }, 'K3.cai.288': { next: 'K3.cai.400' },
  }),
  { id: 'K3.cai.400', cam: 'citizen2', step: '國民法官提問', stage: [{ hold: 'oath', who: 'citizen_2' }], who: 'citizen_2', law: ['國法§73Ⅰ', '國法細則§236Ⅰ'], text: '我也想問一題，可以嗎？我想知道，他和被告以前有沒有吵過架。',
    choices: [
      { id: 'self', text: '可以，請你自己問。', verdict: 'ok', law: ['國法§73Ⅰ', '國法細則§237Ⅰ'],
        why: '雙方詰問完，國民法官告知審判長之後，可以自己問。這個問題和證詞可不可信有關，問法也很單純。', set: [set('ask2', 'self')], next: 'K3.cai.410' },
      { id: 'you', text: '可以，我替你問。', verdict: 'ok', law: ['國法§73Ⅰ', '國法細則§237Ⅰ'],
        why: '國民法官可以自己問，也可以請審判長代問。由誰來問，審判長可以看情況決定。', set: [set('ask2', 'you')], next: 'K3.cai.412' },
      { id: 'no', text: '雙方都問完了，不能再問。', verdict: 'flaw', law: ['國法§73Ⅰ'],
        why: '正好相反。雙方詰問完，才輪到國民法官補充訊問。', set: [set('ask2', 'no')], next: 'K3.cai.414' },
    ] },
  { id: 'K3.cai.410', if: is('ask2', 'self'), cam: 'citizen2', stage: [{ hold: null, who: 'citizen_2' }], who: 'citizen_2', text: '蔡先生你好。你和被告以前有沒有吵過架？', next: 'K3.cai.412' },
  { id: 'K3.cai.412', if: is('ask2', 'you'), cam: 'witness', stage: [{ hold: null, who: 'citizen_2' }], who: 'presiding', text: '國民法官想知道，你和被告以前有沒有吵過架？', next: 'K3.cai.414' },
  { id: 'K3.cai.414', if: is('ask2', 'no'), cam: 'judgeA', stage: [{ hold: null, who: 'citizen_2' }], who: 'judge_a', law: ['國法§73Ⅰ'], text: '現在正是國民法官可以問的時候。蔡先生，你和被告以前有沒有吵過架？', next: 'K3.cai.420' },
  { id: 'K3.cai.420', cam: 'witness', who: 'witness_cai', text: '沒有啦，見面就點個頭。他都來買零件，我跟他哪有什麼好吵的。', next: 'K3.cai.290' },
  ...reuse(j3, 'J3.cai.290', 'J3.cai.330', 'K3'),
  { id: 'K3.cai.340', if: no(gao), cam: 'cDefender', who: 'defender', law: ['刑訴§163Ⅰ'], text: '羅永峻欠高啟仁錢，案發前還收過他的簡訊。法院沒有傳他，請記明筆錄。', next: 'K3.noon.010' },

  // ── 中午 ──
  { id: 'K3.noon.010', if: gao, cam: 'nineBench', step: '休庭', stage: [{ gavel: 1 }, { hold: null, who: 'candidate_28' }], who: 'presiding', law: ['法槌使用要點一'], text: '上午到這裡，休庭。下午一點半繼續。', next: 'K3.noon.015' },
  { id: 'K3.noon.015', if: no(gao), cam: 'nineBench', step: '休庭', stage: [{ gavel: 1 }, { hold: null, who: 'candidate_28' }], who: 'presiding', law: ['國法§68'], text: '今天的證人都問完了。明天早上九點，請鑑定人到庭。', next: 'K3.noon.030' },
  { id: 'K3.noon.030', if: filmed, fade: true, scene: 'office', cam: 'deskLeft', step: '中午', date: '2027-06-09 12:05', stage: [{ clear: true }, { put: 'clerk_plain', seat: 'deskLeft' }], who: 'clerk_plain', law: ['國法細則§80Ⅰ', '國法細則§79Ⅰ'], text: '審判長，上午的影片已經在網路上了。阮小姐和三位國民法官的臉，都拍得很清楚。', next: 'K3.noon.035' },
  { id: 'K3.noon.035', if: filmed, cam: 'deskLeft', who: 'presiding', law: ['國法細則§79Ⅱ'], text: '請法警室查是誰拍的，馬上要求下架。也要告訴他們本人，法院會處理。', next: 'K3.web.010' },
  { id: 'K3.web.010', fade: true, scene: 'briefing', cam: 'tableTop', step: '中午', date: '2027-06-09 12:20', stage: [...room({ citizen_5: null, reserve_1: 'meet5' }), { lay: 'lunches', at: 'table' }], text: '會議室裡，便當發到一半。大家聊著天氣和小孩，沒有人提到早上的證人。', next: 'K3.web.020' },
  { id: 'K3.web.020', cam: 'meet3', who: 'citizen_3', step: '3 號說的事', text: '審判長，有件事我想了一個早上，還是應該告訴你。', next: 'K3.web.030' },
  { id: 'K3.web.030', if: { eq: ['f.k1.web', 'yes'] }, cam: 'meet3', who: 'citizen_3', text: '星期一你說可以看，我昨天晚上就上網查了這個案子，看到一篇爆料。', next: 'K3.web.035' },
  { id: 'K3.web.035', if: no({ eq: ['f.k1.web', 'yes'] }), cam: 'meet3', who: 'citizen_3', text: '我知道你說過不能查。可是昨天晚上我還是上網了，看到一篇爆料。', next: 'K3.web.040' },
  { id: 'K3.web.040', cam: 'tableTop', stage: [{ lay: 'webPost', at: 'table' }], text: '他把手機推到桌子中間。其他人都放下了筷子。',
    choices: [
      { id: 'stop', text: '請他收起手機，不要說內容，你單獨和他談。', verdict: 'ok', law: ['國法細則§182③', '國法§35Ⅰ⑦', '國法§35Ⅱ'],
        why: '先不要讓其他人也看到，再弄清楚他看了什麼。後面要聽取雙方的意見，決定要不要解任。', set: [set('web', 'stop')], next: 'K3.web.050' },
      { id: 'read', text: '既然都看到了，請他唸出來，大家一起討論。', verdict: 'flaw', law: ['國法細則§182③', '國法§46'],
        why: '網路上的話沒有在法庭上調查過。唸出來，等於讓每一位國民法官都受到影響。', set: [set('web', 'read')], next: 'K3.web.044' },
      { id: 'hush', text: '當作沒有看到，請大家先吃飯。', verdict: 'flaw', law: ['國法§35Ⅰ⑦', '國法§35Ⅱ'],
        why: '他可能已經受到影響，這件事要讓雙方知道，並且聽取意見。不處理，以後會變成更大的問題。', set: [set('web', 'hush'), set('third', 'ignored')], next: 'K3.web.060' },
    ] },
  { id: 'K3.web.044', if: is('web', 'read'), cam: 'meet3', who: 'citizen_3', text: '上面說，他以前就打過人，還說兇手一定就是他。', next: 'K3.web.046' },
  { id: 'K3.web.046', if: is('web', 'read'), cam: 'meetJudgeA', who: 'judge_a_plain', law: ['國法細則§182③', '國法細則§121'], text: '請停下來。那是誰寫的、是不是真的，我們都不知道。剛才那些話，請大家不要拿來判斷。', next: 'K3.web.050' },
  { id: 'K3.web.050', cam: 'meet3', stage: [{ lay: 'lunches', at: 'table' }], who: 'citizen_3', text: '我只看了標題和前面幾行。我以為知道多一點，會比較公平。', next: 'K3.web.055' },
  { id: 'K3.web.055', cam: 'meet3', who: 'presiding', law: ['國法§35Ⅱ'], text: '謝謝你告訴我。這件事要讓雙方知道，等一下也會讓你說明。', next: 'K3.hear.010' },
  { id: 'K3.web.060', if: is('web', 'hush'), cam: 'meetJudgeB', stage: [{ lay: 'lunches', at: 'table' }], who: 'judge_b_plain', text: '審判長，標題大家都看到了。現在不處理，以後雙方知道了，一定會問。', next: 'K3.hear.010' },

  // ── 不公開的程序：補足缺額、處理 3 號 ──
  { id: 'K3.hear.010', if: either(is('five', 'short'), hearing), fade: true, scene: 'courtCitizen', cam: 'nine', step: '不公開的程序', date: '2027-06-09 13:00', stage: [...closed, present], law: ['國法§35Ⅱ'], text: '午休還沒結束，法庭的門關著。旁聽席沒有人，國民法官的位子也空著。', next: 'K3.hear.020' },
  { id: 'K3.hear.020', if: is('five', 'short'), cam: 'judgeA', who: 'judge_a', law: ['國法§67', '國法§37Ⅰ'], text: '缺額一定要先補。早上少一個人也審了兩位證人，這件事抹不掉，但是不能再少下去。', next: 'K3.hear.025' },
  { id: 'K3.hear.025', if: is('five', 'short'), cam: 'nineBench', who: 'presiding', law: ['國法§35Ⅰ⑧', '國法§37Ⅰ', '國法§65Ⅱ'], text: '國民法官 5 號因為生病，裁定解任。由備位 1 號遞補，另行宣誓之後執行職務。', next: 'K3.hear.030' },
  { id: 'K3.hear.030', if: hearing, cam: 'cProsecutor', who: 'prosecutor', law: ['國法§35Ⅱ'], text: '他主動說出來，看的也不多。檢方認為，告誡他就夠了。', next: 'K3.hear.035' },
  { id: 'K3.hear.035', if: hearing, cam: 'cDefender', who: 'defender', law: ['國法§35Ⅱ'], text: '那篇爆料說被告以前打過人。看過的人，很難當作沒看過。辯方希望解任。', next: 'K3.hear.040' },
  { id: 'K3.hear.040', if: hearing, cam: 'witness', stage: [{ enter: 'citizen_3', door: 'public', seat: 'witness' }], who: 'citizen_3', law: ['國法§35Ⅱ'], text: '我會只看法庭上的證據。可是如果法院覺得我不適合，我也接受。', next: 'K3.hear.050' },
  { id: 'K3.hear.050', if: hearing, cam: 'witness', text: '3 號說完了。三位法官要怎麼決定？', next: 'K3.hear.060',
    choices: [
      { id: 'warn', text: '告誡他不能再查，讓他繼續擔任國民法官。', verdict: 'discretion', law: ['國法§35Ⅰ⑦', '國法細則§182③'],
        why: '解任要到「繼續執行職務不適當」的程度。他主動說明、看的不多，留下來也說得過去。', set: [set('third', 'warn')], next: 'K3.hear.060' },
      { id: 'out', text: '裁定解任，由備位 2 號遞補。', verdict: 'discretion', law: ['國法§35Ⅰ⑦', '國法§37Ⅰ'],
        why: '他看到的是被告以前打過人，很容易影響判斷，解任也說得過去。不過備位就全部用完了。', set: [set('third', 'out')], next: 'K3.hear.070' },
      { id: 'self', text: '不做決定，讓他自己選擇要不要退出。', verdict: 'flaw', law: ['國法§35Ⅰ', '國法§35Ⅱ'],
        why: '要不要解任，由法院裁定。把決定推給他，他很難說得出口，雙方也等不到答案。', set: [set('third', 'warn')], next: 'K3.hear.055' },
    ] },
  { id: 'K3.hear.055', if: hearing, cam: 'judgeA', who: 'judge_a', law: ['國法§35Ⅰ'], text: '這要由我們來決定。他主動說了，看的也不多，我認為告誡就好。', next: 'K3.hear.060' },
  { id: 'K3.hear.060', if: is('third', 'warn'), cam: 'witness', who: 'presiding', law: ['國法細則§182③', '國法§35Ⅰ⑦'], text: '請你把看到的放掉，也不要告訴其他人。如果再上網查，就會解任。', next: 'K3.hear.065' },
  { id: 'K3.hear.065', if: is('third', 'warn'), cam: 'witness', text: '3 號用力點頭。他說，從今天晚上開始，只看連續劇。', next: 'K3.hear.070' },
  { id: 'K3.hear.070', if: is('third', 'out'), cam: 'witness', who: 'presiding', law: ['國法§35Ⅰ⑦', '國法§37Ⅰ'], text: '國民法官 3 號，裁定解任，由備位 2 號遞補。謝謝你這三天來到法院，也謝謝你說出來。', next: 'K3.hear.075' },
  { id: 'K3.hear.075', if: is('third', 'out'), cam: 'judgeB', who: 'judge_b', law: ['國法§37Ⅱ'], text: '備位都用完了。再少一個人，就要重新選任。', next: 'K3.hear.080' },
  { id: 'K3.hear.080', if: is('third', 'out'), fade: true, cam: 'citizen3', stage: [...nine(in35), present, { all: 'stand' }, { hold: 'oath', who: 'reserve_2' }], law: ['國法§65Ⅱ'], text: '備位 2 號走到 3 號的位子，舉起右手，另行宣誓。', next: 'K3.gao.001' },

  // ── 高啟仁 ──
  { id: 'K3.gao.001', if: both(more, is('third', 'out')), fade: true, cam: 'nine', step: '繼續開庭', date: '2027-06-09 13:30', stage: [...nine(in35), present, { gavel: 1 }], law: ['法槌使用要點一'], text: '下午一點半，你敲下法槌。法檯上又是九個人，最旁邊的兩張備位椅子都空了。', next: 'K3.gao.002' },
  { id: 'K3.gao.002', if: both(more, no(is('third', 'out'))), fade: true, scene: 'courtCitizen', cam: 'nine', step: '繼續開庭', date: '2027-06-09 13:30', stage: [...nine(in5), present, { gavel: 1 }], law: ['法槌使用要點一'], text: '下午一點半，你敲下法槌，宣示繼續開庭。法檯上坐滿了九個人。', next: 'K3.gao.003' },
  { id: 'K3.gao.003', branch: [{ if: both(no(gao), drawn('lane')), to: 'K3.fin.010' }, { if: no(gao), to: 'K3.fin.100' }], next: 'K3.gao.010' },
  ...reuse(j3, 'J3.gao.010', 'J3.gao.180', 'K3', { 'K3.gao.180': { next: 'K3.fin.010' } }),
  { id: 'K3.fin.010', cam: 'nineBench', step: '閉庭', who: 'presiding', law: ['國法§68'], text: '今天的證人都問完了。明天早上九點繼續，請鑑定人到庭。', next: 'K3.fin.020' },
  { id: 'K3.fin.020', cam: 'cDefense', stage: [{ gavel: 1 }, { exit: 'bailiff', door: 'custody' }, { exit: 'defendant', door: 'custody' }], text: '沈柏舟被帶走的時候，回頭看了一眼應訊台。', next: 'K3.fin.100' },

  // ── 傍晚的辦公室 ──
  { id: 'K3.fin.100', fade: true, scene: 'office', cam: 'desk', step: '第二天結束', date: '2027-06-09 17:10', stage: [{ clear: true }, { put: 'judge_a_plain', seat: 'deskLeft' }, { put: 'judge_b_plain', seat: 'deskRight' }], text: '國民法官都回家了。三位法官在辦公室看今天的筆錄。', next: 'K3.fin.110' },
  ...reuse(j3, 'J3.fin.110', 'J3.fin.135', 'K3'),
  { id: 'K3.fin.140', cam: 'deskLeft', who: 'judge_a_plain', text: '明天是鑑定人，還要訊問被告。他們問的問題，比我想的還要好。', next: 'END' },
], { chapter: 'K3', line: 'judge', cams: CITIZEN, ruan: ['ruan.010', 'ruan.340', { 'ruan.010': '螢幕那一邊，請阮氏秋先核對身分。通譯黎明珠也準備好了。', 'ruan.040': '黎明珠先具結，保證公正誠實地傳譯。阮氏秋在那邊念完結文，也簽了名。', 'ruan.041': '阮氏秋在那邊念完結文，簽了名。黎明珠看了你一眼，沒有人請他具結。', 'ruan.030': '螢幕裡一個人，應訊台前一個人。開始問之前，先做什麼？', 'ruan.110': '旁聽席有人舉起手機，對著螢幕裡的阮氏秋。', 'ruan.340': '大家的意見都記進筆錄。阮氏秋在病床上點了點頭，螢幕暗了下來。' }], cai: 'cai.060', gao: { after: ['gao.110', 'gao.145'], join: 'gao.150' }, alt: { 'gao.175': '……這個我也不回答。' } }), 'K3', 'judge', CITIZEN, [{ card: 'lane', before: 'fin.010' }]), [
  ['K3.fin.120', silent, '高啟仁那天晚上也在後巷，問他做什麼，他不肯回答。這個疑點還在。'],
  ['K3.fin.125', silent, '高啟仁那天晚上做了什麼，他不肯回答。我們不能替他猜。'],
]);

const roll: Doc = { id: 'k3.roll', title: '國民法官的名單', for: ['presiding', 'judge_a', 'judge_b', 'clerk'],
  body: ['國民法官 1 號、2 號、4 號、6 號', { if: no(is('third', 'out')), text: '國民法官 3 號' }, { if: is('third', 'out'), text: '國民法官 3 號：解任，由備位 2 號遞補' }, { if: is('five', 'short'), text: '國民法官 5 號：急性腸胃炎，上午缺席' }, { if: is('five', 'replaced'), text: '國民法官 5 號：解任，由備位 1 號遞補' }, '一律稱呼代號，不寫姓名。'] };
export const docs: Doc[] = [roll, ...evidence, ...j3docs.filter(d => d.id.startsWith('rec.'))];
