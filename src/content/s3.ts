// 被告線　第三章：看守所。玩家就是沈柏舟，2026 年 10 月 19 日晚上到 2027 年 2 月 3 日。
// 接見、鑑定、延長羈押、最後一次訊問、起訴的日期和結果，和檢察官線第三章（a3）、辯護人線第三章（d3）對得起來。
// 真相只有旁白和「只有你知道的事」可以說；玩家可以選擇告訴律師、太太、檢察官。對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C31。
//
// 旗標（都在 f.s3，後面的章節會用）：
//   mate  'short' | 'quiet' | 'talk'     跟阿國說了什麼          letter 'wife' | 'both' | 'none'   寫信
//   tell  'truth' | 'half' | 'later'     跟溫若瑾補說（第二章沒說清楚才有）   pill 'ask' | 'bear'  斷掉的藥
//   note  'no' | 'yes' | 'report'        請人帶紙條給阮氏秋      psych  'yes' | 'no'               願不願意做鑑定
//   mind  'plain' | 'act' | 'mute'       跟醫生說了什麼          plead  'change' | 'cry' | 'mute'  延長羈押
//   news  'write' | 'shout' | 'mute'     報紙登出來              wife   'sorry' | 'not' | 'mute'   他問「是不是你」
//   call  'plain' | 'long'               通話的時間              last   'deny' | 'admit' | 'mute'  最後一次訊問
//   why   'fear' | 'other' | 'mute'      為什麼沒有打電話        read   'all' | 'skip'             起訴書
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';
import { docs as before } from './s2.ts';

export const chapter: Chapter = {
  id: 'S3', title: '第三章　看守所', order: 3, line: 'defendant', after: 'S2', me: 'defendant',
  brief: '你是沈柏舟。一百多天，除了律師，誰都不能見。外面的人在查你，裡面的人想幫你，也有人想利用你。',
  start: 'S3.first.010', date: '2026-10-19 19:10', audience: 0, cast: {},
  titles: { defender: '你的律師', defender_plain: '你的律師', prosecutor_inv: '檢察官', expert_qiu: '精神科醫師' },
  init: [{ set: ['role', 'defendant'] }, { set: ['detention', 'detained'] },
    { set: ['f.s1', { mouth: 'fine', debt: 'own', fight: 'plan', wife: 'true', book: 'keep', law: 'look', door: 'read', ask: 'why', car: 'no', kin: 'tell' }] },
    { set: ['f.s2', { counsel: 'ask', wait: 'point', coat: 'mute', paper: 'ask', say: 'truth', more: 'own', talk: 'mute', sleep: 'rest', hold: 'mute', dizzy: 'say', bruise: 'mute', night: 'day', word: 'true', ticket: 'face', last: 'stay', appeal: 'yes', kin: 'tell', health: 'open', ruled: true }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.s3.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.s3.' + path, value] });
const s2 = (path: string, value: unknown): Cond => ({ eq: ['f.s2.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...all: Cond[]): Cond => ({ all });
const T = (t: 'A' | 'B' | 'C'): Cond => ({ eq: ['truth', t] });
const mine = no(T('C')), notMine = T('C');
/** 第二章已經跟律師說清楚了 */
const told = s2('say', 'truth');
/** 溫若瑾知道實情：第二章說了，或這一章補說了 */
const knows: Cond = { any: [told, is('tell', 'truth')] };
const cell: StageCue[] = [{ clear: true }, { put: 'cellmate', seat: 'ceMate' }];
const meet: StageCue[] = [{ clear: true }, { put: 'defender_plain', seat: 'jsSeat' }, { put: 'jailer', seat: 'jvGuard' }, { hold: 'paper', who: 'defender_plain' }];
const court: StageCue[] = [{ clear: true }, { put: 'judge_duty', seat: 'presiding' }, { put: 'clerk', seat: 'clerk' }, { put: 'prosecutor_inv', seat: 'prosecutor' }, { put: 'defender', seat: 'defender' }, { put: 'bailiff', seat: 'bailiff' }];
const room: StageCue[] = [{ clear: true }, { put: 'prosecutor_inv', seat: 'inqProsecutor' }, { put: 'clerk_inv', seat: 'inqClerk' }, { put: 'defender_plain', seat: 'inqDefender' }, { put: 'bailiff', seat: 'inqBailiff' }];

export const nodes: Node[] = [
  // ── 10/19 第一晚 ──
  { id: 'S3.first.010', scene: 'cell', cam: 'cell', light: 'night', step: '舍房', date: '2026-10-19 19:10', stage: cell, set: [{ set: ['role', 'defendant'] }], law: ['羈押法§15Ⅱ'], text: '你的舍房很小：一張木板床、一張矮桌、一扇很高的窗。裡面已經有一個人。', next: 'S3.first.020' },
  { id: 'S3.first.020', cam: 'ceMate', who: 'cellmate', text: '新來的？叫我阿國就好。我詐欺，關四個月了。你咧？', next: 'S3.first.030' },
  { id: 'S3.first.030', cam: 'ceMate', who: 'cellmate', text: '等一下，你是電視上那個？印刷廠的？',
    choices: [
      { id: 'short', text: '「案子還在查，我不能說。」', verdict: 'ok', law: ['刑訴§176-1', '刑訴§95Ⅰ②'],
        why: '同房的人也可能被傳去作證。不是律師的人，沒有義務替你保密。', set: [set('mate', 'short')], next: 'S3.first.050' },
      { id: 'quiet', text: '點點頭，沒有說話。', verdict: 'discretion', law: ['刑訴§95Ⅰ②'],
        why: '他本來就知道你是誰。你沒有說到案子，也就沒有留下什麼。', set: [set('mate', 'quiet')], next: 'S3.first.050' },
      { id: 'talk', text: '把那天晚上的事說給他聽。', verdict: 'flaw', law: ['刑訴§176-1', '律師法§36'],
        why: '你憋了兩天，很想找人說。但是他隨時可以告訴別人，也可能為了自己的案子，拿你的話去換好處。', set: [set('mate', 'talk')], next: 'S3.first.040' },
    ] },
  { id: 'S3.first.040', if: is('mate', 'talk'), cam: 'ceMate', who: 'cellmate', text: '……兄弟，這種話，在這裡不要跟第二個人講。', next: 'S3.first.050' },
  { id: 'S3.first.050', cam: 'ceTop', stage: [{ lay: 'meal', at: 'table' }], text: '晚飯從門下面的洞口送進來。塑膠碗，塑膠湯匙。湯已經涼了。', next: 'S3.first.060' },
  { id: 'S3.first.060', if: s2('kin', 'dont'), cam: 'ceGuard', stage: [{ put: 'jailer', seat: 'ceGuard' }], who: 'jailer', text: '2613，你太太打來問你在不在這裡。他說，他是問了律師才知道的。', next: 'S3.first.065' },
  { id: 'S3.first.065', if: s2('kin', 'tell'), cam: 'ceGuard', stage: [{ put: 'jailer', seat: 'ceGuard' }], who: 'jailer', law: ['羈押法§13Ⅰ'], text: '2613，你太太通知到了。早點睡，六點半點名。', next: 'S3.first.070' },
  { id: 'S3.first.070', cam: 'ceWindow', stage: [{ remove: 'jailer' }, { lay: null, at: 'table' }], text: '燈沒有全部關掉。窗戶外面，只看得到一小塊天空。', next: 'S3.high.010' },

  // ── 10/22 抗告的結果 ──
  { id: 'S3.high.010', if: s2('appeal', 'yes'), fade: true, cam: 'ceTop', light: 'day', step: '抗告', date: '2026-10-26 10:00', stage: [...cell, { lay: 'ruling', at: 'table' }], law: ['刑訴§412', '刑訴§415Ⅰ'], text: '高等法院的裁定寄來了：抗告駁回。這一次不能再抗告。你摺好，放在棉被下面。', next: 'S3.letter.010' },

  // ── 10/27 寫信 ──
  { id: 'S3.letter.010', fade: true, cam: 'cell', light: 'night', step: '寫信', date: '2026-10-27 20:30', stage: [...cell, { lay: null, at: 'table' }], text: '進來第九天。白天很長，晚上更長。阿國借你信紙。', next: 'S3.letter.020' },
  { id: 'S3.letter.020', cam: 'ceTop', stage: [{ lay: 'letters', at: 'table' }], law: ['刑訴§105Ⅲ'], text: '你被禁止通信。明天律師會來。你想寫給誰？',
    choices: [
      { id: 'wife', text: '寫給太太，請律師看看能不能交給他。', verdict: 'discretion', law: ['刑訴§105Ⅲ', '刑訴§34Ⅰ'],
        why: '想念他不是錯。不過禁止通信也包括他，律師不能替你帶信。他可以幫你轉達你平安。', set: [set('letter', 'wife')], next: 'S3.visit.010' },
      { id: 'both', text: '寫給太太，也寫給阮氏秋，跟他說對不起。', verdict: 'flaw', law: ['刑訴§101Ⅰ②', '刑訴§105Ⅲ'],
        why: '就算只是道歉，他是證人，看起來就像你又在找他。這也會變成下一次延長羈押的理由。', set: [set('letter', 'both')], next: 'S3.visit.010' },
      { id: 'none', text: '寫了幾個字，又揉掉。', verdict: 'ok', law: ['刑訴§105Ⅲ'],
        why: '你知道現在寄不出去。想說的話，可以先記著，等禁止通信解除。', set: [set('letter', 'none')], next: 'S3.visit.010' },
    ] },

  // ── 10/28 律師接見 ──
  { id: 'S3.visit.010', fade: true, scene: 'jailMeet', cam: 'jail', light: 'day', step: '律師接見', date: '2026-10-28 14:00', stage: meet, law: ['羈押法§65Ⅰ'], text: '律師接見室。玻璃外面站著一個管理員，看得到你們，但是聽不到。', next: 'S3.visit.020' },
  { id: 'S3.visit.020', if: no(is('letter', 'none')), cam: 'jvTop', stage: [{ lay: 'letters', at: 'interview' }], text: '你把信推過去。', next: 'S3.visit.030' },
  { id: 'S3.visit.030', if: no(is('letter', 'none')), cam: 'jsSeat', stage: [{ lay: null, at: 'interview' }], who: 'defender_plain', law: ['刑訴§105Ⅲ', '律師法§43Ⅱ'], text: '信我不能帶。你太太那邊，我會說你有在吃飯，還有下一次開庭的日子。', next: 'S3.visit.040' },
  { id: 'S3.visit.040', cam: 'jsSeat', text: '你問他：「同房的人說，認了會判比較輕。我是不是應該認？」', next: 'S3.visit.050' },
  { id: 'S3.visit.050', cam: 'jsSeat', who: 'defender_plain', law: ['刑法§57', '刑訴§156Ⅱ'], text: '有做，承認可能會判輕一點，不保證。沒有做，就不要因為害怕而承認。', next: 'S3.visit.060' },
  { id: 'S3.visit.060', if: told, cam: 'jsSeat', who: 'defender_plain', text: '認不認，由你決定。等我們看到全部的證據，再決定也不遲。', next: 'S3.visit.070' },
  { id: 'S3.visit.070', if: both(mine, no(told)), cam: 'jsSeat', step: '那天晚上', law: ['律師法§36', '律師法§38'], text: '他抬起頭，看著你：「那天晚上的事，有沒有什麼要補充的？」', next: 'S3.visit.080',
    choices: [
      { id: 'truth', text: '「……是我做的。」', verdict: 'ok', law: ['律師法§36', '律師法§38'],
        why: '晚說也比不說好。他會保密，也會從今天起，照著事實替你準備。', set: [set('tell', 'truth')], next: 'S3.visit.090' },
      { id: 'half', text: '「我扶過永峻，袖子上應該有血。」', verdict: 'flaw', law: ['律師法§36', '律師法§31'],
        why: '你先替那些血找好了說法。他會照著這句話去準備，等證據對不上，受傷的是你自己。', set: [set('tell', 'half')], next: 'S3.visit.100' },
      { id: 'later', text: '「沒有。」', verdict: 'discretion', law: ['律師法§36'],
        why: '你可以不說。只是他每一次問，都是一次機會，離開庭愈近，能改的愈少。', set: [set('tell', 'later')], next: 'S3.visit.110' },
    ] },
  { id: 'S3.visit.080', if: both(notMine, no(told)), cam: 'jsSeat', step: '那天晚上', law: ['律師法§36', '律師法§31'], text: '他抬起頭，看著你：「那天晚上的事，有沒有什麼要補充的？」', next: 'S3.visit.090',
    choices: [
      { id: 'truth', text: '「我扶過永峻，也把扳手移開了。」', verdict: 'ok', law: ['律師法§36', '律師法§31'],
        why: '這兩件事會讓你的 DNA 和他的血出現在不該出現的地方。律師先知道，才能提早準備怎麼說明。', set: [set('tell', 'truth')], next: 'S3.visit.095' },
      { id: 'half', text: '「我扶過他。……其他的沒有了。」', verdict: 'flaw', law: ['律師法§36', '律師法§31'],
        why: '你漏了扳手。你怕他多想，可是鑑定報告遲早會寫出來。', set: [set('tell', 'half')], next: 'S3.visit.100' },
      { id: 'later', text: '「沒有。」', verdict: 'discretion', law: ['律師法§36'],
        why: '你可以不說。只是你沒有做，他要替你證明這件事，每一個細節都用得到。', set: [set('tell', 'later')], next: 'S3.visit.110' },
    ] },
  { id: 'S3.visit.090', if: both(mine, is('tell', 'truth')), cam: 'jsSeat', who: 'defender_plain', law: ['律師法§36', '律師法§38'], text: '……我聽到了。這句話會留在這個房間裡。但是，我不能再說你沒有做。', next: 'S3.visit.095' },
  { id: 'S3.visit.095', if: both(notMine, is('tell', 'truth')), cam: 'jsSeat', who: 'defender_plain', text: '好，這個很重要。手碰到哪裡，移到哪裡，你畫給我看。', next: 'S3.visit.100' },
  { id: 'S3.visit.100', if: is('tell', 'half'), cam: 'jsSeat', who: 'defender_plain', text: '我記下來了。還有別的嗎？……好，那今天先這樣。', next: 'S3.visit.110' },
  { id: 'S3.visit.110', cam: 'jvWindow', text: '他走了以後，你在位子上多坐了一下。這是這九天裡，唯一有人好好跟你說話。', next: 'S3.pill.010' },

  // ── 11/5 藥 ──
  { id: 'S3.pill.010', fade: true, scene: 'cell', cam: 'cell', light: 'night', step: '睡不著', date: '2026-11-05 02:30', stage: cell, text: '半夜兩點半。你看憂鬱症好幾年了，藥已經斷了快三個星期。', next: 'S3.pill.020' },
  { id: 'S3.pill.020', cam: 'ceGuard', stage: [{ put: 'jailer', seat: 'ceGuard' }], who: 'jailer', law: ['羈押法§11Ⅰ', '羈押法§56Ⅰ'], text: '2613，你怎麼每天晚上都坐著？不舒服嗎？',
    choices: [
      { id: 'ask', text: '「我本來在吃藥。我想看醫生。」', verdict: 'ok', law: ['羈押法§56Ⅰ'],
        why: '生病可以看醫生，不用等到撐不住。你看診的紀錄，以後做鑑定的時候也用得到。', set: [set('pill', 'ask')], next: 'S3.pill.040' },
      { id: 'bear', text: '「沒事，睡不著而已。」', verdict: 'flaw', law: ['羈押法§56Ⅰ'],
        why: '你怕別人覺得你有問題。但是沒有睡、沒有吃藥，後面每一次訊問你都會更難撐。', set: [set('pill', 'bear')], next: 'S3.pill.030' },
    ] },
  { id: 'S3.pill.030', if: is('pill', 'bear'), cam: 'ceMate', stage: [{ remove: 'jailer' }], who: 'cellmate', text: '長官！他三個禮拜沒睡好了啦，幫他掛個號。……不用謝，你吵到我。', next: 'S3.pill.040' },
  { id: 'S3.pill.040', fade: true, cam: 'ceTop', light: 'day', date: '2026-11-07 16:00', stage: [...cell, { lay: 'pills', at: 'table' }], law: ['羈押法§56Ⅰ'], text: '兩天後，藥送來了。那天晚上，你第一次睡超過四個小時。', next: 'S3.note.010' },

  // ── 11/12 紙條 ──
  { id: 'S3.note.010', fade: true, cam: 'ceMate', light: 'night', step: '紙條', date: '2026-11-12 21:00', stage: [...cell, { lay: null, at: 'table' }], who: 'cellmate', text: '我明天交保出去。你要是有話要跟外面的人說，寫一張，我幫你帶。', next: 'S3.note.020' },
  { id: 'S3.note.020', cam: 'ceMate', law: ['刑法§29Ⅰ', '刑法§168', '刑訴§101Ⅰ②'], text: '你想到阮氏秋。他聽到你說「你不要逼我」。要是他願意說沒聽到……',
    choices: [
      { id: 'no', text: '「不用。他聽到什麼，就讓他說什麼。」', verdict: 'ok', law: ['刑法§168', '刑訴§105Ⅲ'],
        why: '他作證要具結，說謊就是犯罪。你不寫這張紙條，保護的是他，也是你自己。', set: [set('note', 'no')], next: 'S3.note.060' },
      { id: 'yes', text: '寫一張紙條，請他開庭的時候改口。', verdict: 'illegal', err: 'ERR_SMUGGLE', law: ['刑法§29Ⅰ', '刑法§168', '刑訴§105Ⅲ'],
        why: '叫證人說謊，可能是教唆偽證。這不是不自證己罪，你是在把別人拉進來，也違反了禁止通信的裁定。', set: [set('note', 'yes')], next: 'S3.note.030' },
      { id: 'report', text: '「不要。你也不要再幫別人帶，會害到你。」', verdict: 'ok', law: ['刑訴§105Ⅲ', '刑法§168'],
        why: '你拒絕了，也提醒了他。他如果帶了，自己也會有麻煩。', set: [set('note', 'report')], next: 'S3.note.050' },
    ] },
  { id: 'S3.note.030', if: is('note', 'yes'), cam: 'ceTop', stage: [{ lay: 'noteSlip', at: 'table' }], text: '你寫了三行字，摺得很小。阿國把它塞進鞋子裡。', next: 'S3.note.040' },
  { id: 'S3.note.040', if: is('note', 'yes'), fade: true, cam: 'ceGuard', light: 'day', date: '2026-11-13 09:30', stage: [{ clear: true }, { lay: null, at: 'table' }, { put: 'jailer', seat: 'ceGuard' }], who: 'jailer', law: ['羈押法§16Ⅳ', '刑訴§105Ⅲ'], text: '2613。他出去的時候搜到這個，是你的字吧？我們會送給檢察官。', next: 'S3.note.070' },
  { id: 'S3.note.050', if: is('note', 'report'), cam: 'ceMate', who: 'cellmate', text: '……你這個人很奇怪。電視上不是這樣演你的。', next: 'S3.note.060' },
  { id: 'S3.note.060', if: no(is('note', 'yes')), fade: true, cam: 'cell', light: 'day', date: '2026-11-13 09:30', stage: [{ clear: true }], text: '阿國走了。他把信紙和一包餅乾留給你。房間忽然變得很大。', next: 'S3.note.070' },
  { id: 'S3.note.070', cam: 'ceWindow', text: '十一月的陽光，每天會在牆上停四十分鐘。你開始知道現在是幾點。', next: 'S3.psych.010' },

  // ── 11/27 精神鑑定 ──
  { id: 'S3.psych.010', fade: true, scene: 'jailMeet', cam: 'jsSeat', light: 'day', step: '精神鑑定', date: '2026-11-27 10:00', stage: meet, who: 'defender_plain', law: ['刑法§19Ⅱ', '刑訴§203Ⅲ'], text: '你有看醫生的紀錄。我想請求做精神鑑定，看那天晚上你能不能控制自己。', next: 'S3.psych.020' },
  { id: 'S3.psych.020', if: is('note', 'yes'), cam: 'jsSeat', who: 'defender_plain', law: ['刑訴§101Ⅰ②'], text: '還有，那張紙條我看到了。……你知道這會讓我多難替你說話嗎？', next: 'S3.psych.030' },
  { id: 'S3.psych.030', cam: 'jsSeat', who: 'defender_plain', text: '結果可能對你有利，也可能不利。願不願意，由你決定。',
    choices: [
      { id: 'yes', text: '「好，我做。醫生問什麼，我就說什麼。」', verdict: 'ok', law: ['刑法§19Ⅱ', '刑訴§203Ⅲ'],
        why: '你聽過了好處和風險才決定。鑑定看的是那個時候的你，不是你是不是好人。', set: [set('psych', 'yes')], next: 'S3.mind.010' },
      { id: 'no', text: '「我不想。別人會以為我是瘋子。」', verdict: 'discretion', law: ['刑法§19Ⅱ'],
        why: '你可以拒絕律師的建議。不過檢察官也可能自己請人鑑定，到時候你還是要面對這些問題。', set: [set('psych', 'no')], next: 'S3.psych.040' },
    ] },
  { id: 'S3.psych.040', if: is('psych', 'no'), cam: 'jsSeat', who: 'defender_plain', law: ['刑訴§2Ⅰ', '刑訴§203Ⅲ'], text: '我知道了，我不會聲請。不過檢察官看到你的病歷，也可能自己決定要做。', next: 'S3.mind.010' },
  { id: 'S3.mind.010', fade: true, cam: 'jsSeat', step: '醫生', date: '2026-12-10 14:00', stage: [{ clear: true }, { put: 'expert_qiu', seat: 'jsSeat' }, { put: 'jailer', seat: 'jvGuard' }, { hold: 'paper', who: 'expert_qiu' }], who: 'expert_qiu', law: ['刑訴§203Ⅰ', '刑訴§204Ⅰ'], text: '我是精神科醫師邱彥衡，檢察官請我來做鑑定。我不是來治療你，你說的話我會寫進報告。', next: 'S3.mind.020' },
  { id: 'S3.mind.020', cam: 'jsSeat', who: 'expert_qiu', text: '那天晚上，你腦子裡在想什麼？',
    choices: [
      { id: 'plain', text: '照實說那幾個月的狀況：睡不著、怕、沒辦法想事情。', verdict: 'ok', law: ['刑法§19Ⅱ', '刑訴§95Ⅰ②'],
        why: '病是真的，照實說就好。他會比對你的病歷、你那天做的事，還有別人看到的你。', set: [set('mind', 'plain')], next: 'S3.mind.050' },
      { id: 'act', text: '說你聽到聲音，那天什麼都不記得了。', verdict: 'flaw', law: ['刑法§19Ⅱ'],
        why: '這不是你的症狀。醫生會用別的問題核對，他寫下「說法前後不一」，連真的病也會被懷疑。', set: [set('mind', 'act')], next: 'S3.mind.030' },
      { id: 'mute', text: '「那天晚上的事，我不想說。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②'],
        why: '你對他也可以不說。他會寫下你沒有回答，再從其他資料判斷。', set: [set('mind', 'mute')], next: 'S3.mind.040' },
    ] },
  { id: 'S3.mind.030', if: is('mind', 'act'), cam: 'jsSeat', who: 'expert_qiu', text: '你剛才說不記得。可是前面你說過，那天晚上你在車上跟太太講電話。', next: 'S3.mind.040' },
  { id: 'S3.mind.040', if: is('mind', 'mute'), cam: 'jsSeat', who: 'expert_qiu', text: '好。那我們先談你什麼時候開始看醫生。', next: 'S3.mind.050' },
  { id: 'S3.mind.050', if: T('A'), cam: 'jsSeat', text: '他問你，那兩個月睡得好不好。你忽然發現，那兩個月，你其實想得很清楚。', next: 'S3.mind.060' },
  { id: 'S3.mind.060', if: T('B'), cam: 'jsSeat', text: '他問你，平常會不會對人動手。不會。四十幾年來，只有那一次。', next: 'S3.mind.070' },
  { id: 'S3.mind.070', if: T('C'), cam: 'jsSeat', text: '他問你，為什麼沒有求救。這個問題，你每天晚上都問自己。', next: 'S3.more.010' },

  // ── 12/15 延長羈押 ──
  { id: 'S3.more.010', fade: true, scene: 'detentionCourt', cam: 'prosecutor', step: '延長羈押', date: '2026-12-15 10:00', stage: court, who: 'prosecutor_inv', law: ['刑訴§108Ⅰ', '刑訴§108Ⅴ'], text: '還有鑑定和通聯要查。檢方聲請延長羈押二月。', next: 'S3.more.020' },
  { id: 'S3.more.020', if: is('note', 'yes'), cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§101Ⅰ②', '刑訴§105Ⅲ'], text: '他還託同房的人帶紙條，要證人阮氏秋改口。紙條在卷裡。', next: 'S3.more.030' },
  { id: 'S3.more.030', cam: 'defender', who: 'defender', law: ['刑訴§107Ⅱ', '刑訴§101-2'], text: '證人都已經作證過，影響證人的風險變小了。請改用具保。', next: 'S3.more.040' },
  { id: 'S3.more.040', cam: 'presiding', who: 'judge_duty', law: ['刑訴§108Ⅰ', '刑訴§95Ⅰ②'], text: '沈先生，你自己有沒有要說的？',
    choices: [
      { id: 'change', text: '「護照可以扣著，我每天去派出所報到。」', verdict: 'ok', law: ['刑訴§101-2', '刑訴§116-2Ⅰ'],
        why: '法官在想的是：不關你，有沒有別的辦法。你給了具體的方法，他才有東西可以考慮。', set: [set('plead', 'change')], next: 'S3.more.050' },
      { id: 'cry', text: '「我受不了了，拜託讓我回家。」', verdict: 'discretion', law: ['刑訴§108Ⅰ'],
        why: '這是真的，說出來沒有錯。只是法官要判斷的是逃亡和影響證人的風險，辛苦本身不是理由。', set: [set('plead', 'cry')], next: 'S3.more.050' },
      { id: 'mute', text: '搖搖頭，讓律師說就好。', verdict: 'discretion', law: ['刑訴§95Ⅰ②'],
        why: '你可以把話留給律師。不過這是少數你能直接對法官說話的時候。', set: [set('plead', 'mute')], next: 'S3.more.050' },
    ] },
  { id: 'S3.more.050', cam: 'presiding', who: 'judge_duty', law: ['刑訴§108Ⅰ', '刑訴§108Ⅴ'], text: '逃亡的可能還在。從十二月十九日起延長二月。偵查中，這是最後一次。', next: 'S3.more.060' },
  { id: 'S3.more.060', cam: 'presiding', who: 'judge_duty', law: ['刑訴§105Ⅲ'], text: '不過，太太的部分沒有必要再禁止。從今天起，你可以和太太接見、通信。', next: 'S3.more.070' },
  { id: 'S3.more.070', cam: 'defender', text: '你想說謝謝，發不出聲音。兩個月來，你第一次哭。', next: 'S3.news.010' },

  // ── 12/17 報紙 ──
  { id: 'S3.news.010', fade: true, scene: 'cell', cam: 'ceTop', light: 'day', step: '報紙', date: '2026-12-17 11:00', stage: [{ clear: true }, { lay: 'newspaper', at: 'table' }], law: ['刑訴§245Ⅴ'], text: '頭版的字很大：「他說他有動手」。那句話，本來只在警詢筆錄裡。', next: 'S3.news.020' },
  { id: 'S3.news.020', cam: 'ceGuard', stage: [{ put: 'jailer', seat: 'ceGuard' }], who: 'jailer', text: '2613，外面有記者想採訪你，問你願不願意寫幾句話。',
    choices: [
      { id: 'write', text: '「不用。我要寫信給律師，告訴他這件事。」', verdict: 'ok', law: ['刑訴§34Ⅰ', '刑訴§245Ⅴ', '羈押法§66Ⅱ'],
        why: '偵查的內容本來不能公開。律師可以要求查是誰說出去的，也可以在選國民法官的時候提出來。', set: [set('news', 'write')], next: 'S3.news.030' },
      { id: 'shout', text: '寫一封長信給記者，把事情講清楚。', verdict: 'flaw', law: ['刑訴§105Ⅲ', '刑訴§95Ⅰ②'],
        why: '除了太太和律師，你還是被禁止通信。而且你寫的每一個字，都可能變成對你不利的證據。', set: [set('news', 'shout')], next: 'S3.news.025' },
      { id: 'mute', text: '把報紙翻過去，不看了。', verdict: 'discretion', law: ['刑訴§245Ⅴ'],
        why: '你管不了別人怎麼寫。不過律師需要知道這件事對你的影響，下次見面記得告訴他。', set: [set('news', 'mute')], next: 'S3.news.030' },
    ] },
  { id: 'S3.news.025', if: is('news', 'shout'), cam: 'ceGuard', who: 'jailer', law: ['刑訴§105Ⅲ'], text: '你還在禁見，這封寄不出去。……要不要先問你的律師？', next: 'S3.news.030' },
  { id: 'S3.news.030', cam: 'ceWindow', stage: [{ remove: 'jailer' }, { lay: null, at: 'table' }], text: '報紙上沒有寫律師那時候還沒到，也沒有寫你多久沒有睡。', next: 'S3.wife.010' },

  // ── 12/22 太太 ──
  { id: 'S3.wife.010', fade: true, scene: 'visitRoom', cam: 'visitRoom', step: '太太', date: '2026-12-22 10:20', stage: [{ clear: true }, { put: 'wife', seat: 'vwWife' }], law: ['羈押法§60Ⅱ', '羈押法§62Ⅰ'], text: '隔著玻璃，你看到他了。六十七天。這裡的規定是：接見三十分鐘，全程錄影錄音。', next: 'S3.wife.020' },
  { id: 'S3.wife.020', cam: 'vwTop', stage: [{ lay: 'handset', at: 'table' }], text: '你拿起話筒，手一直抖。', next: 'S3.wife.030' },
  { id: 'S3.wife.030', cam: 'vwWife', stage: [{ lay: null, at: 'table' }], who: 'wife', anim: { wife: 'nervous' }, text: '你瘦了。……家裡的暖爐，我拿出來了。', next: 'S3.wife.040' },
  { id: 'S3.wife.040', if: s2('word', 'allnight'), cam: 'vwWife', who: 'wife', text: '律師沒有跟我說，可是我猜得到。你想叫我說，我們講了一整晚，對不對？', next: 'S3.wife.050' },
  { id: 'S3.wife.050', if: no(s2('word', 'allnight')), cam: 'vwWife', who: 'wife', text: '警察來問過，我們那天講了多久。', next: 'S3.wife.060' },
  { id: 'S3.wife.060', cam: 'vwWife', law: ['刑法§168', '刑訴§180Ⅰ①', '羈押法§62Ⅰ'], text: '他看著你，等你說話。',
    choices: [
      { id: 'plain', text: '「十幾分鐘。照實說就好，你也可以不作證。」', verdict: 'ok', law: ['刑法§168', '刑訴§180Ⅰ①'],
        why: '十七分鐘，通聯紀錄都有。那是真的，不需要再加什麼，也不該讓他替你冒險。', set: [set('call', 'plain')], next: 'S3.wife.080' },
      { id: 'long', text: '「你就說講了很久，一直到十點半以後。」', verdict: 'flaw', law: ['刑法§29Ⅰ', '刑法§168', '羈押法§62Ⅰ'],
        why: '通聯紀錄一查就知道。他照做會犯偽證罪，而且這裡全程錄音，你剛剛說的話也留下來了。', set: [set('call', 'long')], next: 'S3.wife.070' },
    ] },
  { id: 'S3.wife.070', if: is('call', 'long'), cam: 'vwWife', who: 'wife', text: '……不要這樣。你不要連我都要這樣。', next: 'S3.wife.080' },
  { id: 'S3.wife.080', cam: 'vwWife', step: '是不是你', who: 'wife', anim: { wife: 'sad' }, text: '柏舟，你看著我。是不是你？', next: 'S3.wife.090' },
  { id: 'S3.wife.090', if: mine, cam: 'vwWife', law: ['羈押法§62Ⅰ', '刑訴§95Ⅰ②'], text: '話筒裡，聽得到他的呼吸。', next: 'S3.wife.100',
    choices: [
      { id: 'sorry', text: '「對不起。」', verdict: 'discretion', law: ['羈押法§62Ⅰ', '刑訴§180Ⅰ①'],
        why: '你沒有騙他，也沒有把話說完。這裡有錄音，他要是聽到更多，也會變成有人想問的證人。', set: [set('wife', 'sorry')], next: 'S3.wife.110' },
      { id: 'not', text: '「不是我。」', verdict: 'flaw', law: ['羈押法§62Ⅰ'],
        why: '你可以選擇不說。可是他會帶著這句話去面對所有人，等到他知道的那一天，他會想起今天。', set: [set('wife', 'not')], next: 'S3.wife.120' },
      { id: 'mute', text: '「在這裡，我不能說。」', verdict: 'ok', law: ['羈押法§62Ⅰ', '刑訴§95Ⅰ②'],
        why: '這是實話：全程都在錄音。你沒有騙他，也沒有讓他變成證人。', set: [set('wife', 'mute')], next: 'S3.wife.130' },
    ] },
  { id: 'S3.wife.100', if: notMine, cam: 'vwWife', law: ['羈押法§62Ⅰ', '刑訴§95Ⅰ②'], text: '話筒裡，聽得到他的呼吸。', next: 'S3.wife.110',
    choices: [
      { id: 'not', text: '「不是我。可是我沒有救他們。」', verdict: 'ok', law: ['羈押法§62Ⅰ'],
        why: '你說的都是真的，包括最難說出口的那一半。他有權利知道你做了什麼、沒有做什麼。', set: [set('wife', 'not')], next: 'S3.wife.125' },
      { id: 'sorry', text: '「對不起。」', verdict: 'discretion', law: ['羈押法§62Ⅰ'],
        why: '你想說的是沒有求救的事，他聽到的可能是另一個意思。錄音裡，也只會有這三個字。', set: [set('wife', 'sorry')], next: 'S3.wife.110' },
      { id: 'mute', text: '「在這裡，我不能說。」', verdict: 'discretion', law: ['羈押法§62Ⅰ', '刑訴§95Ⅰ②'],
        why: '這裡有錄音，小心沒有錯。不過他等了兩個月，等的就是這一句。', set: [set('wife', 'mute')], next: 'S3.wife.130' },
    ] },
  { id: 'S3.wife.110', if: is('wife', 'sorry'), cam: 'vwWife', text: '他的眼淚掉下來。他沒有問你，對不起什麼。', next: 'S3.wife.120' },
  { id: 'S3.wife.120', if: both(mine, is('wife', 'not')), cam: 'vwWife', who: 'wife', text: '好。……好，我相信你。我會跟每一個人說，不是你。', next: 'S3.wife.125' },
  { id: 'S3.wife.125', if: both(notMine, is('wife', 'not')), cam: 'vwWife', who: 'wife', text: '……我相信你。可是柏舟，你那時候為什麼不打電話？', next: 'S3.wife.130' },
  { id: 'S3.wife.130', if: is('wife', 'mute'), cam: 'vwWife', text: '他點點頭。他點得很慢，像是聽懂了什麼，又希望自己沒有聽懂。', next: 'S3.wife.140' },
  { id: 'S3.wife.140', cam: 'visitRoom', stage: [{ remove: 'wife' }], fade: true, text: '話筒「喀」一聲斷掉。三十分鐘到了。', next: 'S3.last.010' },

  // ── 1/22、1/25 最後一次訊問 ──
  { id: 'S3.last.010', fade: true, scene: 'jailMeet', cam: 'jsSeat', light: 'day', step: '訊問之前', date: '2027-01-22 14:00', stage: meet, who: 'defender_plain', law: ['刑法§19Ⅱ'], text: '鑑定報告出來了：你有憂鬱症，但是當時能辨識、能控制自己。這不能減輕你的責任。', next: 'S3.last.015' },
  { id: 'S3.last.015', if: is('mind', 'act'), cam: 'jsSeat', who: 'defender_plain', text: '報告還寫：「部分說法與病歷不符。」你跟他說了什麼？', next: 'S3.last.020' },
  { id: 'S3.last.020', cam: 'jsSeat', who: 'defender_plain', law: ['刑訴§95Ⅰ②'], text: '星期一，檢察官會問最後一次，然後決定要不要起訴。你想說話嗎？', next: 'S3.last.030' },
  { id: 'S3.last.030', if: both(mine, knows), cam: 'jsSeat', who: 'defender_plain', law: ['律師法§38', '刑訴§95Ⅰ②'], text: '你可以不說，也可以承認。但是你要是說「不是我」，我不會幫你接下去。', next: 'S3.inq.010' },
  { id: 'S3.inq.010', fade: true, scene: 'inquirySuspect', cam: 'inqWall', step: '最後一次訊問', date: '2027-01-25 10:00', stage: room, text: '一月二十五日，偵查庭。三個月以前，你在這裡頭暈。', next: 'S3.inq.020' },
  { id: 'S3.inq.020', cam: 'inqClerk', text: '你先說了一件事：帳冊是你拿走的，錢的事，是你對不起羅永峻。書記官打得很快。', next: 'S3.inq.030' },
  { id: 'S3.inq.030', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅱ'], text: '好。那他們兩個人，是不是你殺的？', next: 'S3.inq.040' },
  { id: 'S3.inq.040', if: mine, cam: 'inqProsecutor', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅱ', '刑法§57'], text: '房間裡只剩下鍵盤停下來的聲音。', next: 'S3.inq.050',
    choices: [
      { id: 'admit', text: '「是我。」', verdict: 'discretion', law: ['刑訴§156Ⅱ', '刑法§57'],
        why: '沒有人能替你決定要不要認。自白不能當作唯一的證據，檢察官還是要查；量刑的時候，法院會看你犯後的態度。', set: [set('last', 'admit')], next: 'S3.inq.060' },
      { id: 'deny', text: '「我進去的時候，他們已經倒在地上了。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '被告否認，不會因此犯偽證罪。可是這句話從今天起要一直說下去，每一次都會被拿來和證據比對。', set: [set('last', 'deny')], next: 'S3.inq.070' },
      { id: 'mute', text: '「這一題，我不回答。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '不回答不能當作有罪的理由。你沒有說謊，也沒有承認。', set: [set('last', 'mute')], next: 'S3.inq.080' },
    ] },
  { id: 'S3.inq.050', if: notMine, cam: 'inqProsecutor', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅱ'], text: '房間裡只剩下鍵盤停下來的聲音。', next: 'S3.inq.060',
    choices: [
      { id: 'deny', text: '「不是。我進去的時候，他們已經倒在地上了。」', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑訴§95Ⅰ④'],
        why: '三個月以來，你第一次自己說出來。你和律師準備過，知道要說到哪裡。', set: [set('last', 'deny')], next: 'S3.inq.070' },
      { id: 'admit', text: '「……是我。」你只想讓這一切結束。', verdict: 'flaw', law: ['刑訴§156Ⅱ', '刑訴§156Ⅰ'],
        why: '你沒有做。自白要和事實相符，才能當證據。你認了，真正動手的人就不會有人去找。', set: [set('last', 'admit')], next: 'S3.inq.065' },
      { id: 'mute', text: '「這一題，我不回答。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '不回答不能當作有罪的理由。只是這是起訴以前，你最後一次對檢察官說話的機會。', set: [set('last', 'mute')], next: 'S3.inq.080' },
    ] },
  { id: 'S3.inq.060', if: both(mine, is('last', 'admit')), cam: 'isLawyer', text: '溫若瑾沒有說話。他把手放在桌上，離你很近。', next: 'S3.inq.065' },
  { id: 'S3.inq.065', if: both(notMine, is('last', 'admit')), cam: 'isLawyer', who: 'defender_plain', law: ['刑訴§156Ⅰ', '刑訴§245Ⅱ'], text: '檢察官，這和他之前告訴我的完全不一樣。他的狀況不好，請把我的意見記下來。', next: 'S3.inq.070' },
  { id: 'S3.inq.070', if: both(mine, knows, is('last', 'deny')), cam: 'isLawyer', text: '你說完，轉頭看溫若瑾。他低著頭寫字，沒有看你。', next: 'S3.inq.080' },
  { id: 'S3.inq.080', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§95Ⅰ②'], text: '那天晚上，你為什麼沒有打 119？',
    choices: [
      { id: 'fear', text: '「我怕。警察一來，錢的事就瞞不住了。」', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑法§57'],
        why: '這很難堪，但是是真的。說得出難堪的事，別人才會聽你說其他的。', set: [set('why', 'fear')], next: 'S3.inq.100' },
      { id: 'other', text: '「我以為阮氏秋會報警。」', verdict: 'flaw', law: ['刑訴§95Ⅰ②'],
        why: '他那天晚上六點以後就不在廠裡了。這句話一查就知道不對，還把責任推給別人。', set: [set('why', 'other')], next: 'S3.inq.090' },
      { id: 'mute', text: '低著頭，沒有回答。', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '你可以不回答。但是這個問題，羅以恩以後也會問你。', set: [set('why', 'mute')], next: 'S3.inq.100' },
    ] },
  { id: 'S3.inq.090', if: is('why', 'other'), cam: 'inqProsecutor', who: 'prosecutor_inv', text: '他是隔天早上七點二十分才進廠的。', next: 'S3.inq.100' },
  { id: 'S3.inq.100', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§2Ⅰ'], text: '通聯調到了，你和太太從 21:55 講到 22:12。22:02，高啟仁的機車經過後巷。', next: 'S3.inq.110' },
  { id: 'S3.inq.110', if: notMine, cam: 'inqProsecutor', text: '22:02。你坐在車上，跟太太說你會早點回家。那個時候，他就在後巷。', next: 'S3.inq.120' },
  { id: 'S3.inq.120', if: mine, cam: 'inqProsecutor', text: '你知道他只是經過。這個房間裡，沒有別人知道。', next: 'S3.charge.010' },

  // ── 2/3 起訴書 ──
  { id: 'S3.charge.010', fade: true, scene: 'cell', cam: 'cell', light: 'day', step: '起訴', date: '2027-02-03 15:00', stage: [{ clear: true }], law: ['刑訴§108Ⅲ', '國法§5Ⅰ'], text: '你被起訴了。前兩天，法官問過你，決定繼續羈押。案子會由國民法官一起審判。', next: 'S3.charge.020' },
  { id: 'S3.charge.020', cam: 'ceTop', stage: [{ lay: 'chargePaper', at: 'table' }], law: ['刑訴§264Ⅱ', '刑法§271Ⅰ'], text: '起訴書從門上的小窗遞進來。被告：沈柏舟。所犯法條：殺人罪，兩罪。',
    choices: [
      { id: 'all', text: '從第一個字看到最後，有疑問的地方畫線。', verdict: 'ok', law: ['刑訴§264Ⅱ', '國法§54Ⅰ'],
        why: '起訴書寫的，就是檢察官要證明的事。哪裡對、哪裡不對，只有你最清楚，也要告訴律師。', set: [set('read', 'all')], next: 'S3.charge.050' },
      { id: 'skip', text: '看到「殺人」兩個字，就把它摺起來。', verdict: 'flaw', law: ['刑訴§264Ⅱ', '國法§54Ⅰ'],
        why: '不看，它也還在那裡。寫錯的地方沒有人比你清楚，律師需要你告訴他。', set: [set('read', 'skip')], next: 'S3.charge.030' },
    ] },
  { id: 'S3.charge.030', if: is('read', 'skip'), cam: 'ceTop', text: '到了晚上，你還是把它打開，從頭看了一遍。', next: 'S3.charge.050' },
  { id: 'S3.charge.050', if: is('last', 'admit'), cam: 'ceTop', text: '你讀到「被告坦承犯行」。那六個字，看起來像在說另外一個人。', next: 'S3.charge.060' },
  { id: 'S3.charge.060', if: no(is('last', 'admit')), cam: 'ceTop', text: '你讀到「被告否認殺人」。至少這一句，他們照你說的寫了。', next: 'S3.charge.070' },
  { id: 'S3.charge.070', cam: 'ceWindow', stage: [{ lay: null, at: 'table' }], text: '進來一百零八天。牆上的陽光，又多停了幾分鐘。', next: 'END' },
];

const ME: RoleId[] = ['defendant'];
/** 前面章節的案卷一直留著（「只有你知道的事」、押票……） */
export const docs: Doc[] = [...before,
  { id: 's3.lawyer', title: '後來告訴溫若瑾的事', for: ME, if: { flag: 'f.s3.tell' }, body: [
    { if: both(mine, is('tell', 'truth')), text: '十月二十八日，我告訴他，是我做的。他不會再說我沒有做。' }, { if: both(notMine, is('tell', 'truth')), text: '十月二十八日，我告訴他，我扶過羅永峻，也移開了扳手。' },
    { if: both(mine, is('tell', 'half')), text: '我只說我扶過羅永峻，袖子上有血。' }, { if: both(notMine, is('tell', 'half')), text: '我說我扶過羅永峻，沒有說扳手。' }, { if: is('tell', 'later'), text: '他問我有沒有要補充的，我說沒有。' }, '這一頁，別人都看不到。'] },
  { id: 's3.report', title: '精神鑑定（律師告訴我的）', for: ME, if: { flag: 'f.s3.last' }, body: ['有憂鬱症的病史。', '當時辨識和控制自己的能力，沒有顯著減低。', { if: is('mind', 'act'), text: '報告寫：部分說法與病歷不符。' }] },
  { id: 's3.said', title: '最後一次訊問，我說的話', for: ME, if: { flag: 'f.s3.why' }, body: ['帳冊是我拿走的。錢的事，是我對不起羅永峻。', { if: is('last', 'admit'), text: '他們是不是你殺的：「是我。」' }, { if: is('last', 'deny'), text: '他們是不是你殺的：「我進去的時候，他們已經倒在地上了。」' }, { if: is('last', 'mute'), text: '他們是不是你殺的：我沒有回答。' }, { if: is('why', 'fear'), text: '為什麼沒有打 119：我怕錢的事瞞不住。' }, { if: is('why', 'other'), text: '為什麼沒有打 119：我說我以為阮氏秋會報警。' }] },
  { id: 's3.charge', title: '起訴書（節本）', for: ME, if: { flag: 'f.s3.read' }, body: ['被告：沈柏舟。', '所犯法條：刑法第二百七十一條第一項，殺人罪，兩罪。', { if: is('last', 'admit'), text: '被告坦承犯行。' }, { if: no(is('last', 'admit')), text: '被告否認殺人。' }] },
];
