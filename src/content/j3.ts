// 第三章：第一次審判期日（通常程序）。玩家是審判長，三位法官審理。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C8，法律依據見 docs/LAW.md L7、L8。
//
// 誰會出庭看第二章的結果：f.j2.gao 是 true，高啟仁才會來；f.j2.friend 是 true，用一格旁白帶過國中同學。
// 旗標都在 f.j3，標 ★ 的後面章節會用到：
//   cuff、read、who、charge、rights、asked、hurried   開庭的步驟做了沒有（程序選單 J3.step.100 用）
//   oath ★  'both' | 'one' | 'none'  阮氏秋和通譯有沒有具結       cam     'stop' | 'skip' | 'jail'  有人在旁聽席錄影怎麼處理
//   o1、o2 ★、o3、o4 ★、o7   'sustain' | 'overrule' | 'late'  異議的處分（o2、o4 會影響心證，見 CASE C11）
//   view1   'all' | 'two' | 'none'  問完阮氏秋有沒有問大家的意見    warn ★  有沒有主動告知高啟仁可以拒絕證言
//   clock   補問過蔡萬壽怎麼知道時間       next ★  '0520' | '0525' | '0601'  第二次審判期日
import { COURT, drawn, insert, silent, vary, weave } from './deck.ts';
import type { Chapter, Choice, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';

export const chapter: Chapter = {
  id: 'J3', title: '第三章　審判：證人', order: 3, me: 'presiding', route: 'ordinary', after: 'J2',
  brief: '你是審判長。案子正式開庭，證人一個一個走上應訊台。',
  start: 'J3.open.010', date: '2027-05-11 09:00', audience: 0,
  cast: { judge_a_plain: 'deskLeft', judge_b_plain: 'deskRight' },
  path: { if: { eq: ['route', 'ordinary'] }, note: '你在第二章決定由國民法官一起審判。這一章是三位法官審理的版本，可以改走這條路線，你在第二章的其他決定都會保留。', go: '改由三位法官審理，進第三章', set: [{ set: ['route', 'ordinary'] }] },
  init: [{ set: ['role', 'judge.presiding'] }, { set: ['route', 'ordinary'] }, { set: ['detention', 'detained'] },
    ...['E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', true] })),
    ...['E5', 'E7'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', false] })),
    { set: ['f.j2', { join: true, fixed: true, ruled: true, plan: true, e4: 'weighIn', fang: true, qiu: true, gao: true, friend: false }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.j3.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.j3.' + path, value] });
const has = (path: string): Cond => ({ flag: 'f.j3.' + path });
const no = (path: string): Cond => ({ not: has(path) });
const j2 = (path: string): Cond => ({ flag: 'f.j2.' + path });
const ev = (item: string, value: boolean): Cond => ({ eq: ['ev.' + item + '.admitted', value] });
const both = (...all: Cond[]): Cond => ({ all });

// 換場時的人：clear 先請所有人離場，再把這一場的人放好。被告從在押通道進來，不在這裡
const judgeRoom: StageCue[] = [{ clear: true }, { put: 'judge_a_plain', seat: 'deskLeft' }, { put: 'judge_b_plain', seat: 'deskRight' }];
const court = (audience: number, ...more: StageCue[]): StageCue[] => [{ clear: true }, { audience },
  { put: 'presiding', seat: 'presiding' }, { put: 'judge_a', seat: 'judgeLeft' }, { put: 'judge_b', seat: 'judgeRight' }, { put: 'clerk', seat: 'clerk' }, { put: 'interpreter', seat: 'interpreter' },
  { put: 'prosecutor', seat: 'prosecutor' }, { put: 'daughter', seat: 'participant' }, { put: 'defender', seat: 'defender' }, { put: 'bailiff', seat: 'bailiff' }, ...more];

// 異議沒有立即處分，三種情況共用
const late = (flag: string, next: string): Choice => ({ id: 'late', text: '沒有立即處分。', hidden: true, verdict: 'flaw', law: ['刑訴§167-2Ⅱ', '刑訴§167-2Ⅳ'],
  why: '對異議要立即處分。在那之前證人必須停下來，問題就卡在那裡。', set: [set(flag, 'late')], next });
const ready = both(has('read'), has('who'), has('charge'), has('rights'));      // 開始調查證據之前該做的都做了

/** 還沒接上變化的劇本，k3 沿用這一份 */
export const base: Node[] = [
  // ── 開庭前 ──
  { id: 'J3.open.010', scene: 'office', cam: 'desk', light: 'day', step: '開庭前', date: '2027-05-11 09:00', set: [{ set: ['role', 'judge.presiding'] }],
    text: '五月十一日，第一次審判期日。離開庭還有半小時，法袍還掛在椅背上。', next: 'J3.open.020' },
  { id: 'J3.open.020', cam: 'deskLeft', who: 'judge_a_plain', law: ['刑訴§155Ⅱ'], text: '卷我都看完了。不過判決要靠法庭上調查過的證據，不是靠我們先看過什麼。', next: 'J3.open.030' },
  { id: 'J3.open.030', cam: 'deskRight', who: 'judge_b_plain', law: ['法組§88'], text: '程序由你指揮。每一步該做什麼、什麼時候做，不會有人提醒你。', next: 'J3.open.040' },
  { id: 'J3.open.040', if: j2('gao'), cam: 'desk', law: ['刑訴§184Ⅰ'], text: '今天的證人是阮氏秋、蔡萬壽、高啟仁。輪到之前，他們都在法庭外面等。', next: 'J3.open.045' },
  { id: 'J3.open.045', if: { not: j2('gao') }, cam: 'desk', law: ['刑訴§184Ⅰ'], text: '今天的證人是阮氏秋和蔡萬壽。輪到之前，他們都在法庭外面等。', next: 'J3.open.100' },

  // ── 開庭 ──
  { id: 'J3.open.100', fade: true, scene: 'court', cam: 'gallery', step: '開庭', date: '2027-05-11 09:30', stage: [...court(6), { all: 'stand' }], law: ['法組§84Ⅳ'],
    text: '「起立！」你們穿著法袍走上法檯。旁聽席坐滿了人，記者也來了。', next: 'J3.open.110' },
  { id: 'J3.open.110', cam: 'bench', who: 'presiding', stage: [{ gavel: 1 }, { all: 'sit' }], law: ['法槌使用要點一'], text: '現在開庭，請坐。', next: 'J3.open.120' },
  { id: 'J3.open.120', cam: 'defendant', stage: [{ enter: 'defendant', door: 'custody', seat: 'defendant' }, { hold: 'cuffs', who: 'defendant' }], text: '沈柏舟從在押通道走進來，在辯護人旁邊坐下。手銬碰到桌面，響了一聲。', next: 'J3.open.130' },
  { id: 'J3.open.130', cam: 'clerk', step: '程序進行', text: '書記官停下打字，等你宣布第一步。',
    choices: [
      { id: 'uncuff', text: '請法警解開被告的手銬，在旁邊看守。', verdict: 'ok', law: ['刑訴§282'],
        why: '被告在庭時不能拘束他的身體，只能派人看守。', next: 'J3.open.140' },
      { id: 'read', text: '請書記官朗讀案由。', verdict: 'flaw', law: ['刑訴§282'],
        why: '被告在庭時不能拘束他的身體，只能派人看守。手銬要先解開，不必等辯護人提醒。', next: 'J3.open.150' },
      { id: 'who', text: '先問被告的姓名、年齡這些資料。', verdict: 'flaw', law: ['刑訴§282'],
        why: '被告在庭時不能拘束他的身體，只能派人看守。手銬要先解開，不必等辯護人提醒。', next: 'J3.open.150' },
    ] },
  { id: 'J3.open.140', cam: 'defendant', stage: [{ hold: null, who: 'defendant' }], set: [set('cuff', true)], text: '法警石志堅解開手銬，退到被告後面站著。沈柏舟揉了揉手腕。', next: 'J3.step.100' },
  { id: 'J3.open.150', cam: 'defender', who: 'defender', law: ['刑訴§282'], text: '審判長，被告還戴著手銬，請先解除。', next: 'J3.open.155' },
  { id: 'J3.open.155', cam: 'defense', stage: [{ hold: null, who: 'defendant' }], who: 'presiding', set: [set('cuff', true)], text: '請法警解開手銬，在旁邊看守就好。', next: 'J3.step.100' },

  // ── 程序選單：每做完一步就回到這裡。同一步有兩種寫法，時機對的和時機不對的，一次只會看到一種 ──
  { id: 'J3.step.100', cam: 'clerk', step: '程序進行', text: '書記官看著你。接下來要進行哪一步？',
    choices: [
      { id: 'read', if: no('read'), text: '請書記官朗讀案由。', verdict: 'ok', law: ['刑訴§285'],
        why: '審判期日從朗讀案由開始。', next: 'J3.step.200' },
      { id: 'who', if: both(has('read'), no('who')), text: '訊問被告的姓名、年齡這些人別資料。', verdict: 'ok', law: ['刑訴§94', '刑訴§286'],
        why: '先確認坐在被告席的人沒有錯，檢察官再陳述起訴的要旨。', next: 'J3.step.210' },
      { id: 'whoEarly', if: both(no('read'), no('who')), text: '訊問被告的姓名、年齡這些人別資料。', verdict: 'flaw', law: ['刑訴§285'],
        why: '審判期日從朗讀案由開始，人別訊問接在後面。', next: 'J3.step.210' },
      { id: 'charge', if: both(has('who'), no('charge')), text: '請檢察官陳述起訴的要旨。', verdict: 'ok', law: ['刑訴§286'],
        why: '審判長問完被告的人別，就由檢察官陳述起訴的要旨。', next: 'J3.step.220' },
      { id: 'chargeEarly', if: both(no('who'), no('charge')), text: '請檢察官陳述起訴的要旨。', verdict: 'flaw', law: ['刑訴§286'],
        why: '要先做完人別訊問，檢察官才陳述起訴的要旨。', next: 'J3.step.220' },
      { id: 'rights', if: both(has('charge'), no('rights')), text: '告知被告所犯的罪名和他的權利。', verdict: 'ok', law: ['刑訴§287', '刑訴§95Ⅰ'],
        why: '檢察官陳述起訴要旨之後，審判長就要告知罪名、緘默、選任辯護人、請求調查證據這四件事。', next: 'J3.step.240' },
      { id: 'rightsEarly', if: both(no('charge'), no('rights')), text: '告知被告所犯的罪名和他的權利。', verdict: 'flaw', law: ['刑訴§287'],
        why: '順序是檢察官先陳述起訴的要旨，審判長再告知權利。', next: 'J3.step.240' },
      { id: 'evidence', if: ready, text: '開始調查證據，請第一位證人入庭。', verdict: 'ok', law: ['刑訴§288Ⅰ'],
        why: '告知權利的程序做完之後，才進入調查證據。', next: 'J3.ruan.010' },
      { id: 'evidenceEarly', if: both({ not: ready }, no('hurried')), text: '開始調查證據，請第一位證人入庭。', verdict: 'flaw', law: ['刑訴§288Ⅰ'],
        why: '調查證據要等前面的程序都做完。跳過去，被告連自己有哪些權利都還沒聽到。', next: 'J3.step.290' },
      { id: 'ask', if: both(has('rights'), no('asked')), text: '問被告那天晚上做了什麼。', verdict: 'flaw', law: ['刑訴§288Ⅲ'],
        why: '就起訴的事實訊問被告，要放在調查證據的最後。一開始就問，容易變成要被告自己證明清白。', next: 'J3.step.280' },
    ] },
  { id: 'J3.step.200', cam: 'clerk', step: '朗讀案由', set: [set('read', true)], who: 'clerk', law: ['刑訴§285'], text: '臺灣澄安地方法院 116 年度重訴字第 8 號，被告沈柏舟殺人案件。', next: 'J3.step.100' },
  { id: 'J3.step.210', cam: 'defendant', step: '人別訊問', set: [set('who', true)], who: 'presiding', law: ['刑訴§94'], text: '請說你的姓名、年齡、籍貫、職業，還有住居所。', next: 'J3.step.215' },
  { id: 'J3.step.215', cam: 'defendant', who: 'defendant', text: '沈柏舟，四十七歲，澄安人，印刷廠的業務主管。住北岸區，現在押在看守所。', next: 'J3.step.100' },
  { id: 'J3.step.220', cam: 'prosecutor', step: '起訴要旨', set: [set('charge', true)], who: 'prosecutor', law: ['刑訴§286'], text: '被告挪用公司 620 萬元，怕被發現，在去年 10 月 16 日晚上打死了羅永峻和何素雲。', next: 'J3.step.225' },
  { id: 'J3.step.225', cam: 'prosecutor', who: 'prosecutor', law: ['刑法§271Ⅰ'], text: '所犯是刑法第 271 條第 1 項的殺人罪，一共兩罪。', next: 'J3.step.100' },
  { id: 'J3.step.240', cam: 'defendant', step: '權利告知', set: [set('rights', true)], who: 'presiding', law: ['刑訴§95Ⅰ①', '刑訴§95Ⅰ②'], text: '檢察官起訴你殺人罪，兩罪。你可以保持緘默，不用違背自己的意思說話。', next: 'J3.step.245' },
  { id: 'J3.step.245', cam: 'defense', who: 'presiding', law: ['刑訴§95Ⅰ③', '刑訴§95Ⅰ④'], text: '你可以選任辯護人，也可以請求法院調查對你有利的證據。', next: 'J3.step.250' },
  { id: 'J3.step.250', cam: 'defendant', who: 'defendant', anim: { defendant: 'nervous' }, text: '人不是我殺的。其他的……我現在不想說。',
    choices: [
      { id: 'quiet', text: '可以。你可以先不說，之後想說再說。', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '被告可以保持緘默，要不要開口由他決定。不說話，也不能拿來推論他有罪。', next: 'J3.step.260' },
      { id: 'press', text: '現在不說清楚，對你會很不利。', verdict: 'flaw', law: ['刑訴§156Ⅳ', '刑訴§95Ⅰ②'],
        why: '不能因為被告不說話，就推論他有罪。審判長這樣講，等於在逼他開口。', next: 'J3.step.270' },
      { id: 'once', text: '好，那就當作你放棄說明，後面不再問你。', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '刑訴§290'],
        why: '這次不說，不等於以後都不能說。後面還有訊問、辯論和最後陳述，都要給他機會。', next: 'J3.step.270' },
    ] },
  { id: 'J3.step.260', cam: 'defense', anim: { defendant: 'calm' }, text: '沈柏舟點了點頭，看向溫若瑾。', next: 'J3.step.100' },
  { id: 'J3.step.270', cam: 'defender', who: 'defender', anim: { defendant: 'calm' }, law: ['刑訴§95Ⅰ②'], text: '審判長，被告可以保持緘默，也隨時可以再陳述。請記明筆錄。', next: 'J3.step.100' },
  { id: 'J3.step.280', cam: 'defender', set: [set('asked', true)], who: 'defender', law: ['刑訴§288Ⅲ'], text: '審判長，訊問被告犯罪事實，要放在調查證據的最後。', next: 'J3.step.100' },
  { id: 'J3.step.290', cam: 'judgeLeft', set: [set('hurried', true)], who: 'judge_a', text: '等一下，前面的程序還沒做完。', next: 'J3.step.100' },

  // ── 證人阮氏秋，黎明珠傳譯 ──
  { id: 'J3.ruan.010', cam: 'bench', step: '調查證據：證人阮氏秋', who: 'presiding', stage: [{ enter: 'witness_ruan', door: 'public', seat: 'witness' }, { enter: 'interp_vi', door: 'public', seat: 'specialInterpreter' }], law: ['刑訴§99Ⅱ'],
    text: '請證人阮氏秋入庭。越南語的特約通譯黎明珠，也請一起進來。', next: 'J3.ruan.020' },
  { id: 'J3.ruan.020', cam: 'testimony', law: ['刑訴§99Ⅰ', '刑訴§99Ⅱ'], text: '阮氏秋在工廠裡講國語沒問題。但是作證，他想用越南語，怕說錯。', next: 'J3.ruan.030' },
  { id: 'J3.ruan.030', cam: 'testimony', text: '兩個人站在應訊台前。開始問之前，先做什麼？',
    choices: [
      { id: 'both', text: '確認身分，請證人和通譯都具結。', verdict: 'ok', law: ['刑訴§186Ⅰ', '刑訴§202', '刑訴§211'],
        why: '證人作證要具結。通譯準用鑑定人的規定，傳譯之前也要具結。', set: [set('oath', 'both')], next: 'J3.ruan.040' },
      { id: 'one', text: '確認身分，請證人具結就好。', verdict: 'flaw', law: ['刑訴§202', '刑訴§211'],
        why: '通譯準用鑑定人的規定，傳譯之前也要具結。少了這一步，翻譯的內容比較容易被質疑。', set: [set('oath', 'one')], next: 'J3.ruan.041' },
      { id: 'none', text: '確認身分，請檢察官直接開始問。', verdict: 'illegal', err: 'ERR_NO_OATH', law: ['刑訴§158-3', '刑訴§186Ⅰ'],
        why: '證人依法應該具結而沒有具結，他的證言不能當證據。', set: [set('oath', 'none')], next: 'J3.ruan.042' },
    ] },
  { id: 'J3.ruan.040', if: is('oath', 'both'), cam: 'testimony', stage: [{ hold: 'paper', who: 'interp_vi' }, { hold: 'paper', who: 'witness_ruan' }], law: ['刑訴§187Ⅰ', '刑訴§189Ⅰ'], text: '黎明珠先具結，保證公正誠實地傳譯。阮氏秋也朗讀結文，簽了名。', next: 'J3.ruan.041' },
  { id: 'J3.ruan.041', if: is('oath', 'one'), cam: 'testimony', stage: [{ hold: 'paper', who: 'witness_ruan' }], law: ['刑訴§187Ⅰ', '刑訴§189Ⅰ'], text: '阮氏秋朗讀結文，簽了名。黎明珠看了你一眼，沒有人請他具結。', next: 'J3.ruan.042' },
  { id: 'J3.ruan.042', if: is('oath', 'none'), cam: 'clerk', text: '沒有人具結。書記官打字的手停了一下，又繼續。', next: 'J3.ruan.050' },
  { id: 'J3.ruan.050', cam: 'prosecutor', stage: [{ hold: null, who: 'interp_vi' }, { hold: null, who: 'witness_ruan' }], who: 'prosecutor', law: ['刑訴§166Ⅱ①'], text: '案發那天傍晚，你在工廠裡聽到什麼？', next: 'J3.ruan.060' },
  { id: 'J3.ruan.060', cam: 'testimony', who: 'witness_ruan', native: 'Khoảng 5 giờ 40, anh Thẩm cãi nhau với ông chủ. Anh ấy nói: “Đừng ép tôi.”', text: '大概五點四十分，沈先生和老闆在吵架。他說：「你不要逼我。」', next: 'J3.ruan.070' },
  { id: 'J3.ruan.070', cam: 'prosecutor', who: 'prosecutor', text: '隔天早上呢？', next: 'J3.ruan.080' },
  { id: 'J3.ruan.080', cam: 'testimony', who: 'witness_ruan', native: 'Tôi đến xưởng lúc 7 giờ 20. Ông bà chủ nằm trên sàn. Tôi gọi cảnh sát ngay.', text: '我七點二十分到工廠。老闆和老闆娘倒在地上，我馬上打電話報警。', next: 'J3.ruan.090' },
  { id: 'J3.ruan.090', cam: 'prosecutor', who: 'prosecutor', text: '那天早上，被告有沒有跟你聯絡？', next: 'J3.ruan.100' },
  { id: 'J3.ruan.100', cam: 'testimony', who: 'witness_ruan', native: 'Hơn 9 giờ, anh ấy nhắn: cảnh sát hỏi thì nói là không nghe thấy cãi nhau.', text: '九點多，他傳訊息說，警察問的話，就說沒聽到他們吵架。', next: 'J3.ruan.110' },
  // 旁聽席有人錄影
  { id: 'J3.ruan.110', cam: 'crowd', stage: [{ hold: 'phone', who: 'citizen_2' }], step: '法庭秩序', text: '旁聽席有人舉起手機，對著阮氏秋。',
    choices: [
      { id: 'stop', text: '敲法槌，命他停止拍攝，把影片刪掉。', verdict: 'ok', law: ['法組§91Ⅰ', '法組§91Ⅱ', '法槌使用要點一'],
        why: '法庭裡不能自行錄影。審判長可以命他停止，並消除已經拍到的內容。', set: [set('cam', 'stop')], next: 'J3.ruan.120' },
      { id: 'skip', text: '先不管他，讓檢察官繼續問。', verdict: 'flaw', law: ['法組§89', '法組§91Ⅱ'],
        why: '維持法庭秩序是審判長的責任。證人發現自己被拍，後面的話可能就不敢說了。', set: [set('cam', 'skip')], next: 'J3.ruan.130' },
      { id: 'jail', text: '請法警把他帶走，移送法辦。', verdict: 'flaw', law: ['法組§91Ⅱ', '法組§95'],
        why: '要先命他停止、刪除。制止了還不聽，才有刑責的問題。', set: [set('cam', 'jail')], next: 'J3.ruan.140' },
    ] },
  { id: 'J3.ruan.120', cam: 'crowd', who: 'presiding', stage: [{ gavel: 1 }], law: ['法組§91Ⅰ', '法組§91Ⅱ'], text: '旁聽席不可以錄影。請停止，並且把影片刪掉。', next: 'J3.ruan.125' },
  { id: 'J3.ruan.125', cam: 'crowd', stage: [{ hold: null, who: 'citizen_2' }], text: '那個人刪掉影片，把手機收起來，小聲說了對不起。', next: 'J3.ruan.160' },
  { id: 'J3.ruan.130', cam: 'testimony', anim: { witness_ruan: 'nervous' }, text: '阮氏秋也看見那支手機了。他低下頭，聲音變小。', next: 'J3.ruan.160' },
  { id: 'J3.ruan.140', cam: 'judgeLeft', who: 'judge_a', law: ['法組§95'], text: '先命他停止、刪除就好。制止了不聽，才有移送的問題。', next: 'J3.ruan.145' },
  { id: 'J3.ruan.145', cam: 'crowd', who: 'presiding', stage: [{ gavel: 1 }, { hold: null, who: 'citizen_2' }], text: '請停止錄影，把影片刪掉。不聽的話，會依法處理。', next: 'J3.ruan.160' },
  // O1
  { id: 'J3.ruan.160', cam: 'prosecutor', step: '調查證據：證人阮氏秋', who: 'prosecutor', text: '那天晚上，最後留在工廠裡和老闆吵架的就是被告，對不對？', next: 'J3.ruan.170' },
  { id: 'J3.ruan.170', cam: 'defender', who: 'defender', law: ['刑訴§167-1'], text: '異議！這是誘導，而且他那時候已經下班了。', next: 'J3.ruan.180' },
  { id: 'J3.ruan.180', cam: 'bench', law: ['刑訴§167-2Ⅱ', '刑訴§167-2Ⅲ'],
    widget: { kind: 'objection', ask: { who: 'prosecutor', text: '那天晚上，最後留在工廠裡和老闆吵架的就是被告，對不對？' }, by: 'defender', ground: '誘導詰問，而且證人沒有親身經歷。', reply: '他在工廠做了六年，最清楚誰會留下來。', seconds: 12, late: 'late' },
    choices: [
      { id: 'sustain', text: '異議有理由，請檢察官換個方式問。', verdict: 'ok', law: ['刑訴§166-1Ⅲ', '刑訴§166-7Ⅱ④', '刑訴§166-7Ⅱ⑨', '刑訴§167-5'],
        why: '主詰問原則上不能誘導。他六點就下班了，沒有親眼看到的事，也不能要他回答。', set: [set('o1', 'sustain')], next: 'J3.ruan.190' },
      { id: 'overrule', text: '異議駁回，證人請回答。', verdict: 'flaw', law: ['刑訴§166-1Ⅲ', '刑訴§166-7Ⅱ④', '刑訴§166-7Ⅱ⑨'],
        why: '這一題把答案放進問句裡，問的又是他沒看到的事。得到的只會是猜測。', set: [set('o1', 'overrule')], next: 'J3.ruan.200' },
      late('o1', 'J3.ruan.210'),
    ] },
  { id: 'J3.ruan.190', cam: 'prosecutor', who: 'prosecutor', text: '我換個方式問。你幾點下班？那時候工廠裡還有誰？', next: 'J3.ruan.195' },
  { id: 'J3.ruan.195', cam: 'testimony', who: 'witness_ruan', native: 'Sáu giờ. Ông bà chủ vẫn còn ở đó. Chuyện sau đó thì tôi không biết.', text: '六點。老闆和老闆娘還在。後來的事，我不知道。', next: 'J3.ruan.220' },
  { id: 'J3.ruan.200', cam: 'testimony', who: 'witness_ruan', anim: { witness_ruan: 'nervous' }, native: 'Chắc là vậy... Sáu giờ tôi đã về rồi.', text: '……應該是吧。我六點就下班了。', next: 'J3.ruan.220' },
  { id: 'J3.ruan.210', cam: 'testimony', law: ['刑訴§167-2Ⅱ'], text: '你沒有立即處分。阮氏秋不知道能不能回答，檢察官只好放棄這一題。', next: 'J3.ruan.220' },
  { id: 'J3.ruan.220', cam: 'prosecutor', who: 'prosecutor', anim: { witness_ruan: 'calm' }, text: '主詰問完畢。', next: 'J3.ruan.230' },
  { id: 'J3.ruan.230', cam: 'defender', who: 'defender', law: ['刑訴§166Ⅱ②'], text: '那句「你不要逼我」，前後還說了什麼？', next: 'J3.ruan.240' },
  { id: 'J3.ruan.240', cam: 'testimony', who: 'witness_ruan', native: 'Máy chạy ồn lắm, tôi chỉ nghe được câu đó.', text: '機器很吵，我只聽到那一句。', next: 'J3.ruan.250' },
  { id: 'J3.ruan.250', cam: 'defender', who: 'defender', text: '那個星期，還有別人來找老闆吵架嗎？', next: 'J3.ruan.260' },
  { id: 'J3.ruan.260', cam: 'testimony', who: 'witness_ruan', native: 'Có. Thứ Tư, anh Cao đến đòi tiền, la còn to hơn.', text: '有。星期三，高先生來要錢，罵得更大聲。', next: 'J3.ruan.270' },
  { id: 'J3.ruan.270', cam: 'defender', who: 'defender', text: '工廠的後門，平常鎖得起來嗎？', next: 'J3.ruan.280' },
  { id: 'J3.ruan.280', cam: 'testimony', who: 'witness_ruan', native: 'Khóa hỏng hai tuần rồi. Ai hay đến cũng biết, đẩy nhẹ là mở.', text: '鎖壞了兩個星期。常來的人都知道，推一下就開。', next: 'J3.ruan.290' },
  { id: 'J3.ruan.290', cam: 'screen', stage: [{ screen: 'hush' }], who: 'prosecutor', law: ['刑訴§166Ⅱ③'], text: '覆主詰問。你剛才說的那封訊息，你怎麼回他？', next: 'J3.ruan.295' },
  { id: 'J3.ruan.295', cam: 'testimony', who: 'witness_ruan', native: 'Tôi không trả lời. Tôi đưa điện thoại cho cảnh sát xem.', text: '我沒有回。我把手機拿給警察看。', next: 'J3.ruan.300' },
  { id: 'J3.ruan.300', cam: 'clerk', stage: [{ screen: null }], step: '程序進行', text: '雙方都問完了。接下來呢？',
    choices: [
      { id: 'all', text: '問雙方、被告和羅以恩，對他的證詞有沒有意見。', verdict: 'ok', law: ['刑訴§288-1Ⅰ', '刑訴§455-46Ⅰ'],
        why: '每調查完一項證據，都要問當事人有沒有意見，也要問訴訟參與人。', set: [set('view1', 'all')], next: 'J3.ruan.330' },
      { id: 'two', text: '問檢察官和辯護人，對他的證詞有沒有意見。', verdict: 'flaw', law: ['刑訴§288-1Ⅰ', '刑訴§455-46Ⅰ'],
        why: '少問了人。被告自己是當事人，訴訟參與人也有權表示意見。', set: [set('view1', 'two')], next: 'J3.ruan.310' },
      { id: 'none', text: '時間有點趕，直接請下一位證人。', verdict: 'flaw', law: ['刑訴§288-1Ⅰ'],
        why: '每調查完一項證據，都要問當事人有沒有意見。漏掉了，他們就少一次說明的機會。', set: [set('view1', 'none')], next: 'J3.ruan.320' },
    ] },
  { id: 'J3.ruan.310', cam: 'defender', who: 'defender', law: ['刑訴§455-46Ⅰ'], text: '審判長，也請問一下被告本人，還有訴訟參與人。', next: 'J3.ruan.330' },
  { id: 'J3.ruan.320', cam: 'defender', who: 'defender', law: ['刑訴§288-1Ⅰ'], text: '審判長，請先讓我們對這位證人的證詞表示意見。', next: 'J3.ruan.330' },
  { id: 'J3.ruan.330', cam: 'victim', step: '調查證據：證人阮氏秋', who: 'daughter', text: '阮小姐在我們家工廠做了很多年。他不會亂說。', next: 'J3.ruan.340' },
  { id: 'J3.ruan.340', cam: 'bench', stage: [{ exit: 'witness_ruan', door: 'public' }, { exit: 'interp_vi', door: 'public' }], text: '大家的意見都記進筆錄。阮氏秋鞠了一個躬，和黎明珠一起離開。', next: 'J3.cai.010' },

  // ── 證人蔡萬壽 ──
  { id: 'J3.cai.010', cam: 'bench', step: '調查證據：證人蔡萬壽', who: 'presiding', stage: [{ enter: 'witness_cai', door: 'public', seat: 'witness' }], text: '請證人蔡萬壽入庭。', next: 'J3.cai.020' },
  { id: 'J3.cai.020', cam: 'witness', stage: [{ hold: 'paper', who: 'witness_cai' }], law: ['刑訴§187Ⅰ', '刑訴§189Ⅰ', '刑訴§189Ⅱ'], text: '他在印刷廠隔壁開五金行。你告知具結的義務和偽證的處罰，他朗讀結文，簽了名。', next: 'J3.cai.030' },
  { id: 'J3.cai.030', cam: 'prosecutor', stage: [{ hold: null, who: 'witness_cai' }], who: 'prosecutor', law: ['刑訴§166Ⅱ①'], text: '去年 10 月 16 日晚上，你在店裡聽到什麼？', next: 'J3.cai.040' },
  { id: 'J3.cai.040', cam: 'witness', who: 'witness_cai', text: '十點出頭吧，隔壁有人在吵，還有「鏗」的一聲，像鐵的東西。', next: 'J3.cai.050' },
  { id: 'J3.cai.050', cam: 'prosecutor', who: 'prosecutor', text: '後來呢？', next: 'J3.cai.060' },
  { id: 'J3.cai.060', cam: 'witness', who: 'witness_cai', text: '十點四十分左右，有個穿深色外套的男人快步走出來，上車就開走了。', next: 'J3.cai.070' },
  { id: 'J3.cai.070', cam: 'prosecutor', who: 'prosecutor', text: '主詰問完畢。', next: 'J3.cai.080' },
  { id: 'J3.cai.080', cam: 'defender', who: 'defender', law: ['刑訴§166Ⅱ②'], text: '你在那裡開店十幾年，跟羅老闆很熟，對嗎？', next: 'J3.cai.090' },
  { id: 'J3.cai.090', cam: 'witness', who: 'witness_cai', text: '對啊，他要什麼零件都來找我買。', next: 'J3.cai.100' },
  { id: 'J3.cai.100', cam: 'defender', who: 'defender', text: '從你的店門口，到那個人上車的地方，有多遠？', next: 'J3.cai.110' },
  { id: 'J3.cai.110', cam: 'witness', who: 'witness_cai', text: '五十公尺左右吧。', next: 'J3.cai.120' },
  // O2
  { id: 'J3.cai.120', cam: 'defender', who: 'defender', text: '巷子的路燈壞了一盞，你又沒戴眼鏡，對嗎？', next: 'J3.cai.130' },
  { id: 'J3.cai.130', cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§167-1'], text: '異議！辯護人誘導詰問。', next: 'J3.cai.140' },
  { id: 'J3.cai.140', cam: 'bench', law: ['刑訴§167-2Ⅱ', '刑訴§167-2Ⅲ'],
    widget: { kind: 'objection', ask: { who: 'defender', text: '巷子的路燈壞了一盞，你又沒戴眼鏡，對嗎？' }, by: 'prosecutor', ground: '誘導詰問。', reply: '這是反詰問。我要確認他到底看不看得清楚。', seconds: 12, late: 'late' },
    choices: [
      { id: 'sustain', text: '異議有理由，請辯護人換個方式問。', verdict: 'flaw', law: ['刑訴§166-2Ⅱ'],
        why: '主詰問原則上不能誘導，但這是反詰問，必要時可以。這樣擋下來，證人看得清不清楚就問不出來了。', set: [set('o2', 'sustain')], next: 'J3.cai.160' },
      { id: 'overrule', text: '異議駁回，證人請回答。', verdict: 'ok', law: ['刑訴§166-2Ⅱ', '刑訴§167-4'],
        why: '反詰問必要時可以誘導。辯護人在檢驗證人看得清不清楚，有必要這樣問。', set: [set('o2', 'overrule')], next: 'J3.cai.150' },
      late('o2', 'J3.cai.170'),
    ] },
  { id: 'J3.cai.150', cam: 'witness', who: 'witness_cai', anim: { witness_cai: 'nervous' }, text: '對……那邊暗暗的。我看到的是外套，沒看到臉。', next: 'J3.cai.180' },
  { id: 'J3.cai.160', cam: 'defender', who: 'defender', text: '那我換個方式問。你當時看得清楚嗎？', next: 'J3.cai.165' },
  { id: 'J3.cai.165', cam: 'witness', who: 'witness_cai', text: '清楚啊，一看就知道是他。', next: 'J3.cai.180' },
  { id: 'J3.cai.170', cam: 'witness', law: ['刑訴§167-2Ⅱ'], text: '你沒有立即處分。蔡萬壽停在那裡，辯護人只好放棄這一題。', next: 'J3.cai.180' },
  { id: 'J3.cai.180', cam: 'defender', who: 'defender', text: '警察請你指認的時候，給你看了幾張照片？', next: 'J3.cai.190' },
  { id: 'J3.cai.190', cam: 'witness', who: 'witness_cai', text: '一張，就是他的。', next: 'J3.cai.200' },
  { id: 'J3.cai.200', cam: 'defender', who: 'defender', text: '後巷有沒有人進出，你看得到嗎？', next: 'J3.cai.205' },
  { id: 'J3.cai.205', cam: 'witness', who: 'witness_cai', text: '看不到，我的店在前面。', next: 'J3.cai.210' },
  // O7
  { id: 'J3.cai.210', cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§167-1'], text: '異議！辯護人一開始問「跟羅老闆很熟，對嗎」，那也是誘導。', next: 'J3.cai.220' },
  { id: 'J3.cai.220', cam: 'bench', law: ['刑訴§167-2Ⅰ', '刑訴§167-2Ⅱ'],
    widget: { kind: 'objection', ask: { who: 'defender', text: '你在那裡開店十幾年，跟羅老闆很熟，對嗎？' }, by: 'prosecutor', ground: '誘導詰問。', reply: '那一題早就答完了，後面又問了好幾題。', seconds: 12, late: 'late' },
    choices: [
      { id: 'sustain', text: '異議有理由，那一題的回答不算。', verdict: 'flaw', law: ['刑訴§167-2Ⅰ', '刑訴§167-3'],
        why: '異議要在當下立即提出。這一題早就答完，和案情的重點也沒有關係，已經遲誤了時機。', set: [set('o7', 'sustain')], next: 'J3.cai.235' },
      { id: 'overrule', text: '異議駁回，請繼續。', verdict: 'ok', law: ['刑訴§167-2Ⅰ', '刑訴§167-3'],
        why: '異議要在當下立即提出，遲誤了時機就駁回。只有和案情有重要關係的事項，才有例外。', set: [set('o7', 'overrule')], next: 'J3.cai.230' },
      late('o7', 'J3.cai.240'),
    ] },
  { id: 'J3.cai.230', cam: 'defender', who: 'defender', text: '我沒有其他問題了。', next: 'J3.cai.250' },
  { id: 'J3.cai.235', cam: 'clerk', text: '書記官往前翻筆錄，找那一題在哪裡。法庭裡等了好一會兒。', next: 'J3.cai.250' },
  { id: 'J3.cai.240', cam: 'prosecutor', law: ['刑訴§167-2Ⅱ'], text: '你沒有立即處分，大家停在那裡。過了一會兒，檢察官自己坐下了。', next: 'J3.cai.250' },
  // O3
  { id: 'J3.cai.250', cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§166Ⅱ③'], text: '覆主詰問。你認識被告這麼久，你覺得他做得出這種事嗎？', next: 'J3.cai.260' },
  { id: 'J3.cai.260', cam: 'defender', who: 'defender', law: ['刑訴§167-1'], text: '異議！這是要證人說個人意見。', next: 'J3.cai.270' },
  { id: 'J3.cai.270', cam: 'bench', law: ['刑訴§167-2Ⅱ', '刑訴§167-2Ⅲ'],
    widget: { kind: 'objection', ask: { who: 'prosecutor', text: '你認識被告這麼久，你覺得他做得出這種事嗎？' }, by: 'defender', ground: '要求證人說個人意見。', reply: '證人認識被告很多年，可以說說他的為人。', seconds: 12, late: 'late' },
    choices: [
      { id: 'sustain', text: '異議有理由，請檢察官換個問題。', verdict: 'ok', law: ['刑訴§166-7Ⅱ⑦', '刑訴§160', '刑訴§167-5'],
        why: '不能要證人說個人意見或推測。他覺得被告做不做得出來，和那天晚上看到什麼是兩回事。', set: [set('o3', 'sustain')], next: 'J3.cai.280' },
      { id: 'overrule', text: '異議駁回，證人請回答。', verdict: 'flaw', law: ['刑訴§166-7Ⅱ⑦', '刑訴§160'],
        why: '不能要證人說個人意見或推測。這種回答不能當證據，卻會留下印象。', set: [set('o3', 'overrule')], next: 'J3.cai.285' },
      late('o3', 'J3.cai.288'),
    ] },
  { id: 'J3.cai.280', cam: 'prosecutor', who: 'prosecutor', text: '沒有其他問題了。', next: 'J3.cai.290' },
  { id: 'J3.cai.285', cam: 'witness', who: 'witness_cai', text: '唉，他那陣子臉色很難看。人被逼急了，誰知道會怎樣。', next: 'J3.cai.290' },
  { id: 'J3.cai.288', cam: 'witness', law: ['刑訴§167-2Ⅱ'], text: '你沒有立即處分。蔡萬壽看看你，又看看檢察官，最後沒有回答。', next: 'J3.cai.290' },
  { id: 'J3.cai.290', cam: 'witness', anim: { witness_cai: 'calm' }, step: '補充訊問', text: '雙方都問完了。你要補問什麼嗎？',
    choices: [
      { id: 'time', text: '問他怎麼知道那時候是十點出頭。', verdict: 'discretion', law: ['刑訴§166Ⅳ'],
        why: '雙方詰問完，審判長可以補充訊問。要不要問、問什麼，由你決定。', set: [set('clock', true)], next: 'J3.cai.300' },
      { id: 'none', text: '沒有要補問的。', verdict: 'discretion', law: ['刑訴§166Ⅳ'],
        why: '雙方詰問完，審判長可以補充訊問。要不要問、問什麼，由你決定。', next: 'J3.cai.320' },
      { id: 'guess', text: '問他覺得那個人是不是被告。', verdict: 'flaw', law: ['刑訴§160'],
        why: '證人要說的是親身經歷的事，個人的推測不能當證據。審判長也不應該要他猜。', next: 'J3.cai.310' },
    ] },
  { id: 'J3.cai.300', cam: 'witness', who: 'presiding', text: '你說十點出頭，是怎麼知道時間的？', next: 'J3.cai.305' },
  { id: 'J3.cai.305', cam: 'witness', who: 'witness_cai', text: '我沒有看鐘。電視上十點的節目播了一陣子，我是這樣記的。', next: 'J3.cai.320' },
  { id: 'J3.cai.310', cam: 'witness', who: 'presiding', text: '你覺得那個人是不是被告？', next: 'J3.cai.315' },
  { id: 'J3.cai.315', cam: 'witness', who: 'witness_cai', text: '我看就是他啊。不然警察怎麼會抓他？', next: 'J3.cai.320' },
  { id: 'J3.cai.320', cam: 'bench', step: '調查證據：證人蔡萬壽', stage: [{ exit: 'witness_cai', door: 'public' }], law: ['刑訴§288-1Ⅰ', '刑訴§288-1Ⅱ'], text: '你問了大家的意見，也告訴被告可以提出有利的證據。蔡萬壽離開法庭。', next: 'J3.cai.330' },
  { id: 'J3.cai.330', if: j2('friend'), cam: 'defense', step: '調查證據：國中同學', text: '接著是辯方傳的國中同學。他說沈柏舟以前很溫和，不過三十多年沒見面了。', next: 'J3.cai.340' },
  { id: 'J3.cai.340', if: { not: j2('gao') }, cam: 'defender', step: '調查證據', who: 'defender', law: ['刑訴§163Ⅰ'], text: '羅永峻欠高啟仁錢，案發前還收過他的簡訊。法院沒有傳他，請記明筆錄。',
    branch: [{ if: { not: j2('gao') }, to: 'J3.fin.010' }], next: 'J3.noon.010' },

  // ── 中午休庭（高啟仁會來才有下午） ──
  { id: 'J3.noon.010', cam: 'bench', step: '休庭', who: 'presiding', law: ['法槌使用要點一'], text: '上午到這裡，休庭。下午一點半繼續。', next: 'J3.noon.020' },
  { id: 'J3.noon.020', cam: 'bench', stage: [{ gavel: 1 }, { hold: null, who: 'citizen_2' }], text: '法槌落下，旁聽席的人陸續起身。', next: 'J3.noon.030' },
  { id: 'J3.noon.030', if: is('cam', 'skip'), fade: true, scene: 'office', cam: 'deskLeft', date: '2027-05-11 12:20', stage: [{ clear: true }, { put: 'clerk_plain', seat: 'deskLeft' }], who: 'clerk_plain',
    text: '審判長，阮小姐作證的畫面已經在網路上了。臉拍得很清楚。', next: 'J3.noon.035' },
  { id: 'J3.noon.035', if: is('cam', 'skip'), cam: 'deskLeft', who: 'presiding', law: ['法組§91Ⅱ'], text: '請法警室查是誰拍的。也請人告訴阮小姐，我們會處理。', next: 'J3.noon.040' },
  { id: 'J3.noon.040', if: { not: is('cam', 'skip') }, fade: true, scene: 'office', cam: 'deskTop', date: '2027-05-11 12:20', stage: [{ clear: true }, { put: 'clerk_plain', seat: 'deskLeft' }, { lay: 'lunch', at: 'desk' }], who: 'clerk_plain',
    text: '審判長，便當放這邊。下午那位高先生已經到了，在走廊上走來走去。', next: 'J3.noon.050' },
  { id: 'J3.noon.050', fade: true, scene: 'court', cam: 'gallery', step: '繼續開庭', date: '2027-05-11 13:30', stage: [...court(6, { put: 'defendant', seat: 'defendant' }), { gavel: 1 }], law: ['法槌使用要點一'],
    text: '下午一點半，你敲下法槌，宣示繼續開庭。', next: 'J3.gao.010' },

  // ── 證人高啟仁 ──
  { id: 'J3.gao.010', cam: 'bench', step: '調查證據：證人高啟仁', who: 'presiding', stage: [{ enter: 'witness_gao', door: 'public', seat: 'witness' }], text: '請證人高啟仁入庭。', next: 'J3.gao.020' },
  { id: 'J3.gao.020', cam: 'witness', who: 'witness_gao', text: '人家欠我錢，我還要來給你們問。我講了，會不會害到我自己？',
    choices: [
      { id: 'tell', text: '告訴他：會害自己被追訴的問題，可以拒絕回答。', verdict: 'ok', law: ['刑訴§181', '刑訴§186Ⅱ'],
        why: '證人可能因為作證而受到追訴時，審判長要主動告訴他可以拒絕證言。', set: [set('warn', true)], next: 'J3.gao.030' },
      { id: 'must', text: '告訴他：具結之後，每一題都要回答。', verdict: 'flaw', law: ['刑訴§181', '刑訴§186Ⅱ'],
        why: '作證是義務，但是會讓自己受到追訴的問題可以拒絕。審判長要主動告知，不能說反了。', set: [set('warn', false)], next: 'J3.gao.040' },
      { id: 'self', text: '這種事，請他自己去問律師。', verdict: 'flaw', law: ['刑訴§186Ⅱ'],
        why: '告知證人可以拒絕證言，是審判長的責任，不能推給別人。', set: [set('warn', false)], next: 'J3.gao.040' },
    ] },
  { id: 'J3.gao.030', cam: 'witness', stage: [{ hold: 'paper', who: 'witness_gao' }], law: ['刑訴§187Ⅰ', '刑訴§189Ⅰ'], text: '他想了一下，朗讀結文，簽了名。', next: 'J3.gao.050' },
  { id: 'J3.gao.040', cam: 'benchTop', stage: [{ lay: 'noteRefuse', at: 'slip' }], text: '葉沛琪在紙上寫了幾個字，推到你面前：「要告知他可以拒絕證言。」', next: 'J3.gao.045' },
  { id: 'J3.gao.045', cam: 'witness', stage: [{ lay: null, at: 'slip' }], who: 'presiding', law: ['刑訴§181', '刑訴§186Ⅱ'], text: '我更正。會讓你自己受到追訴的問題，你可以拒絕回答。', next: 'J3.gao.030' },
  { id: 'J3.gao.050', cam: 'defender', stage: [{ hold: null, who: 'witness_gao' }], who: 'defender', law: ['刑訴§166Ⅱ①'], text: '羅永峻欠你多少錢？', next: 'J3.gao.055' },
  { id: 'J3.gao.055', cam: 'witness', who: 'witness_gao', text: '九百萬，有借據。怎麼，討債犯法嗎？', next: 'J3.gao.060' },
  { id: 'J3.gao.060', cam: 'defender', who: 'defender', text: '案發前一天晚上，你傳了什麼簡訊給他？', next: 'J3.gao.065' },
  { id: 'J3.gao.065', cam: 'witness', who: 'witness_gao', text: '忘了。我每天傳那麼多，你會記得嗎？', next: 'J3.gao.070' },
  // O4
  { id: 'J3.gao.070', cam: 'screen', stage: [{ screen: 'threat' }], who: 'defender', text: '你傳「別怪我」，就是要給他好看，是不是？', next: 'J3.gao.080' },
  { id: 'J3.gao.080', cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§167-1'], text: '異議！主詰問不能誘導。', next: 'J3.gao.090' },
  { id: 'J3.gao.090', cam: 'bench', law: ['刑訴§167-2Ⅱ', '刑訴§167-2Ⅲ'],
    widget: { kind: 'objection', ask: { who: 'defender', text: '你傳「別怪我」，就是要給他好看，是不是？' }, by: 'prosecutor', ground: '主詰問不能誘導。', reply: '證人一直在閃避，對我也有敵意。', seconds: 12, late: 'late' },
    choices: [
      { id: 'sustain', text: '異議有理由，請辯護人換個方式問。', verdict: 'flaw', law: ['刑訴§166-1Ⅲ④', '刑訴§166-1Ⅲ⑤'],
        why: '證人對詰問的人有敵意，又故意閃避，主詰問也可以誘導。這樣擋下來，重要的疑點就問不出來了。', set: [set('o4', 'sustain')], next: 'J3.gao.130' },
      { id: 'overrule', text: '異議駁回，證人請回答。', verdict: 'ok', law: ['刑訴§166-1Ⅲ④', '刑訴§166-1Ⅲ⑤', '刑訴§167-4'],
        why: '主詰問原則上不能誘導，但證人有敵意、故意閃避的時候可以。他剛才的回答，兩樣都有。', set: [set('o4', 'overrule')], next: 'J3.gao.100' },
      late('o4', 'J3.gao.140'),
    ] },
  { id: 'J3.gao.100', cam: 'witness', who: 'witness_gao', anim: { witness_gao: 'nervous' }, text: '……對，我就是要他怕。可是我只是嘴巴講講。', next: 'J3.gao.110' },
  { id: 'J3.gao.110', cam: 'defender', who: 'defender', text: '案發那天晚上十點零二分，你的機車在工廠後巷。你在做什麼？', next: 'J3.gao.115' },
  { id: 'J3.gao.115', cam: 'witness', who: 'witness_gao', text: '買菸。那邊有便利商店，不行嗎？', next: 'J3.gao.120' },
  { id: 'J3.gao.120', cam: 'defender', who: 'defender', text: '那十點五十分，你為什麼又打電話給羅永峻？', next: 'J3.gao.125' },
  { id: 'J3.gao.125', cam: 'witness', who: 'witness_gao', text: '問他錢準備好了沒有。他沒接。', next: 'J3.gao.150' },
  { id: 'J3.gao.130', cam: 'defender', who: 'defender', text: '那封簡訊，你是什麼意思？', next: 'J3.gao.135' },
  { id: 'J3.gao.135', cam: 'witness', who: 'witness_gao', text: '就字面上的意思。', next: 'J3.gao.145' },
  { id: 'J3.gao.140', cam: 'witness', law: ['刑訴§167-2Ⅱ'], text: '你沒有立即處分。高啟仁乾脆不說話，辯護人只好放棄這一題。', next: 'J3.gao.145' },
  { id: 'J3.gao.145', cam: 'defender', who: 'defender', text: '案發那天晚上，你在哪裡？', next: 'J3.gao.148' },
  { id: 'J3.gao.148', cam: 'witness', who: 'witness_gao', text: '到處跑啊，半年多了，誰記得。', next: 'J3.gao.150' },
  { id: 'J3.gao.150', cam: 'prosecutor', stage: [{ screen: null }], who: 'prosecutor', law: ['刑訴§166Ⅱ②'], text: '那天晚上，你有沒有進去印刷廠？', next: 'J3.gao.155' },
  { id: 'J3.gao.155', cam: 'witness', who: 'witness_gao', text: '沒有。', next: 'J3.gao.160' },
  { id: 'J3.gao.160', cam: 'defendant', step: '被告詢問證人', who: 'defendant', text: '審判長，我可以問他一句話嗎？',
    choices: [
      { id: 'allow', text: '可以，你問。', verdict: 'ok', law: ['刑訴§163Ⅰ'],
        why: '被告是當事人，調查證據時可以詢問證人。除非問得不當，審判長不能禁止。', next: 'J3.gao.170' },
      { id: 'lawyer', text: '請告訴你的辯護人，由他來問。', verdict: 'flaw', law: ['刑訴§163Ⅰ'],
        why: '有辯護人，被告自己還是可以詢問證人。', next: 'J3.gao.165' },
      { id: 'no', text: '雙方都問完了，不用再問。', verdict: 'flaw', law: ['刑訴§163Ⅰ'],
        why: '被告是當事人，調查證據時可以詢問證人。除非問得不當，審判長不能禁止。', next: 'J3.gao.165' },
    ] },
  { id: 'J3.gao.165', cam: 'defender', who: 'defender', law: ['刑訴§163Ⅰ'], text: '審判長，被告自己也有權詢問證人，請讓他問。', next: 'J3.gao.170' },
  { id: 'J3.gao.170', cam: 'defendant', who: 'defendant', text: '那天晚上……你在後巷，有沒有看到什麼人？', next: 'J3.gao.175' },
  { id: 'J3.gao.175', cam: 'witness', who: 'witness_gao', text: '我誰都沒看到。', next: 'J3.gao.180' },
  { id: 'J3.gao.180', cam: 'bench', step: '調查證據：證人高啟仁', stage: [{ exit: 'witness_gao', door: 'public' }], law: ['刑訴§288-1Ⅰ'], text: '你問了大家的意見。高啟仁頭也不回，走出法庭。', next: 'J3.fin.010' },

  // ── 定下次期日 ──
  { id: 'J3.fin.010', cam: 'clerk', step: '定下次期日', who: 'clerk', text: '審判長，今天的證人都問完了。五月二十日、二十五日和六月一日，法庭都空著。', next: 'J3.fin.020' },
  { id: 'J3.fin.020', cam: 'clerk', text: '下一次開庭，定在哪一天？',
    choices: [
      { id: 'd0520', text: '五月二十日，星期四。', verdict: 'ok', law: ['刑訴§293'],
        why: '一次審不完，原則上隔天就要接著開。有事故要隔開，也不要超過十四天。', set: [set('next', '0520')], next: 'J3.fin.031' },
      { id: 'd0525', text: '五月二十五日，星期二。', verdict: 'ok', law: ['刑訴§293'],
        why: '一次審不完，原則上隔天就要接著開。有事故要隔開，也不要超過十四天。', set: [set('next', '0525')], next: 'J3.fin.032' },
      { id: 'd0601', text: '六月一日，星期二。', verdict: 'discretion', law: ['刑訴§293'],
        why: '日期由審判長決定，隔久一點也可以。只是隔得越久，下次開庭要先做的事就越多。', set: [set('next', '0601')], next: 'J3.fin.033' },
    ] },
  { id: 'J3.fin.031', if: is('next', '0520'), cam: 'defense', who: 'presiding', text: '五月二十日上午九點半續行審理，請各位準時到庭。閉庭。', next: 'J3.fin.032' },
  { id: 'J3.fin.032', if: is('next', '0525'), cam: 'defense', who: 'presiding', text: '五月二十五日上午九點半續行審理，請各位準時到庭。閉庭。', next: 'J3.fin.033' },
  { id: 'J3.fin.033', if: is('next', '0601'), cam: 'defense', who: 'presiding', text: '六月一日上午九點半續行審理，請各位準時到庭。閉庭。', next: 'J3.fin.040' },
  { id: 'J3.fin.040', cam: 'bench', step: '閉庭', stage: [{ gavel: 1 }, { exit: 'bailiff', door: 'custody' }, { exit: 'defendant', door: 'custody' }], law: ['法槌使用要點一'], text: '法槌落下。沈柏舟被帶走的時候，回頭看了一眼應訊台。', next: 'J3.fin.100' },

  // ── 散庭後 ──
  { id: 'J3.fin.100', fade: true, scene: 'office', cam: 'desk', step: '散庭後', date: '2027-05-11 17:30', stage: judgeRoom, text: '傍晚，三位法官在辦公室看今天的筆錄。', next: 'J3.fin.110' },
  { id: 'J3.fin.110', if: is('o2', 'overrule'), cam: 'deskLeft', who: 'judge_a_plain', text: '蔡萬壽承認沒有看到臉。這句話，雙方辯論的時候一定會提。', next: 'J3.fin.115' },
  { id: 'J3.fin.115', if: { not: is('o2', 'overrule') }, cam: 'deskLeft', who: 'judge_a_plain', text: '蔡萬壽到底看得多清楚，今天沒有問出來。可惜了。', next: 'J3.fin.120' },
  { id: 'J3.fin.120', if: both(j2('gao'), is('o4', 'overrule')), cam: 'deskRight', who: 'judge_b_plain', text: '高啟仁那天晚上也在後巷，還說要讓羅永峻怕。這個疑點，問得很清楚。', next: 'J3.fin.125' },
  { id: 'J3.fin.125', if: both(j2('gao'), { not: is('o4', 'overrule') }), cam: 'deskRight', who: 'judge_b_plain', text: '高啟仁什麼都推說忘了。那天晚上他在哪裡，還是不清楚。', next: 'J3.fin.130' },
  { id: 'J3.fin.130', if: { not: j2('gao') }, cam: 'deskRight', who: 'judge_b_plain', text: '高啟仁沒有來，後門和後巷的事，今天只聽到一半。', next: 'J3.fin.135' },
  { id: 'J3.fin.135', if: is('oath', 'none'), cam: 'deskTop', stage: [{ lay: 'oath', at: 'desk' }], text: '你翻到阮氏秋的筆錄。結文那一頁，是空的。', next: 'J3.fin.140' },
  { id: 'J3.fin.140', cam: 'desk', law: ['法組§103'], text: '誰都沒有說出自己的結論。現在還不是時候，證據還沒調查完。', next: 'END' },
];
export const nodes: Node[] = vary(insert(weave(base, { chapter: 'J3', line: 'judge', cams: COURT, ruan: ['ruan.010', 'ruan.340', { 'ruan.010': '螢幕那一邊，請阮氏秋先核對身分。通譯黎明珠也準備好了。', 'ruan.040': '黎明珠先具結，保證公正誠實地傳譯。阮氏秋在那邊念完結文，也簽了名。', 'ruan.041': '阮氏秋在那邊念完結文，簽了名。黎明珠看了你一眼，沒有人請他具結。', 'ruan.030': '螢幕裡一個人，應訊台前一個人。開始問之前，先做什麼？', 'ruan.110': '旁聽席有人舉起手機，對著螢幕裡的阮氏秋。', 'ruan.340': '大家的意見都記進筆錄。阮氏秋在病床上點了點頭，螢幕暗了下來。' }], cai: 'cai.060', gao: { after: ['gao.110', 'gao.145'], join: 'gao.150' }, alt: { 'gao.175': '……這個我也不回答。' } }), 'J3', 'judge', COURT, [{ card: 'lane', before: 'fin.010' }]), [
  ['J3.fin.120', silent, '高啟仁那天晚上也在後巷，問他做什麼，他不肯回答。這個疑點還在。'],
  ['J3.fin.125', silent, '高啟仁那天晚上做了什麼，他不肯回答。我們不能替他猜。'],
  ['J3.open.040', drawn('ruan'), '今天的證人是阮氏秋、蔡萬壽、高啟仁。阮氏秋住院，用視訊；另外兩位在法庭外面等。'],
  ['J3.open.045', drawn('ruan'), '今天的證人是阮氏秋和蔡萬壽。阮氏秋住院，用視訊；蔡萬壽在法庭外面等。'],
]);

const ALL: RoleId[] = ['presiding', 'judge_a', 'judge_b', 'prosecutor', 'defender', 'defendant', 'daughter'];
const outside = '不能在審判時提出或引用';

// 卷證：第三、四章共用（通常程序，法官看得到全部卷證）
export const files: Doc[] = [
  { id: 'file.indict', title: '起訴書（節本）', for: ALL,
    body: ['被告：沈柏舟，在押。', '犯罪事實：被告挪用公司款項，怕被發現，於 2026 年 10 月 16 日晚間，在永峻印刷廠內基於殺人的犯意，持鈍器毆打羅永峻、何素雲，造成兩人死亡。', '所犯法條：刑法第 271 條第 1 項殺人罪，兩罪。'] },
  { id: 'file.ruling', title: '準備程序的證據裁定（節本）', for: ALL,
    body: ['准許調查：現場勘察報告、解剖鑑定報告、扳手和 DNA 鑑定、監視器、帳冊影本和訊息、診斷書、通聯紀錄。', { if: ev('E4', true), text: '車上扣到的外套：准許調查。' }, { if: ev('E4', false), text: '車上扣到的外套：沒有證據能力，' + outside + '。' },
      { if: ev('E5', true), text: '被告的警詢筆錄：准許調查。' }, { if: ev('E5', false), text: '被告的警詢筆錄：沒有證據能力，' + outside + '。' }, { if: ev('E7', true), text: '蔡萬壽的警詢筆錄：准許調查。' }, { if: ev('E7', false), text: '蔡萬壽的警詢筆錄：沒有證據能力，' + outside + '。' },
      { if: both(ev('E9', true), ev('E10', true)), text: '合夥人互保的保單、五金行的購買紀錄：都准許調查。' }, { if: both(ev('E9', true), ev('E10', false)), text: '合夥人互保的保單：准許調查。五金行的購買紀錄：駁回。' }, { if: both(ev('E9', false), ev('E10', false)), text: '合夥人互保的保單、五金行的購買紀錄：都駁回。' },
      { if: ev('E13', true), text: '精神鑑定報告：准許調查。' }, { if: ev('E13', false), text: '精神鑑定報告：駁回。' }] },
  { id: 'file.scene', title: '現場、解剖和扳手（節本）', for: ALL,
    body: ['E1　正門沒有破壞，後門的鎖壞了兩週。保險箱開著，三十八萬元現金還在，少了一本帳冊。後巷有一枚無法比對的鞋印。', 'E2　兩人都死於頭部鈍力傷。羅永峻頭部三處，左前臂有防禦傷；何素雲頭部一處。死亡時間約 21:30 到 23:30，無法再縮小。', 'E3　廠裡公用的扳手。握柄驗出沈柏舟、羅永峻、阮氏秋三個人的 DNA。'] },
  { id: 'file.accused', title: '被告的車子、訊息和傷勢（節本）', for: ALL,
    body: ['E6　巷口監視器：被告的車 21:52 進入，22:41 離開。看不到駕駛人。', 'E8　六百二十萬元經過被告的手，去向不明。案發當天 16:08，他傳訊息給羅永峻：「今天晚上一定要講清楚，不然大家都不好過」。', 'E11　10 月 18 日就醫，右前臂瘀傷，兩三天內形成。', { if: ev('E4', true), text: 'E4　車上扣到的深色外套。右邊袖口的血跡，和羅永峻相符。' }] },
  { id: 'file.calls', title: 'E12　通聯紀錄和簡訊（節本）', ev: 'E12', for: ALL,
    body: ['10 月 15 日 21:20　高啟仁傳簡訊給羅永峻：「十六號再不還，別怪我」。', '10 月 16 日 21:55 到 22:12　被告的手機和太太通話，共十七分鐘。', '10 月 16 日 22:02　高啟仁的機車經過後巷的便利商店。', '10 月 16 日 22:50　高啟仁打給羅永峻，沒有人接。'] },
  { id: 'file.motive', title: '保單和購買紀錄（節本）', for: ALL, if: ev('E9', true),
    body: ['E9　合夥人互保的保單：2026 年 7 月投保，保額一千五百萬元，受益人是公司，由羅永峻提議。', { if: ev('E10', true), text: 'E10　購買紀錄：10 月 14 日，被告用公司的統一編號買了棉質手套一打、塑膠帆布和麻繩。帆布和麻繩在廠裡找到，沒有拆封。' }] },
];
const said = (id: string, when: string): Cond => both({ flag: 'f.j3.' + id }, { eq: ['f.j3.' + id, when] });
export const records: Doc[] = [      // 審判筆錄：第三章邊審邊長出來，第四章也看得到
  { id: 'rec.ruan', title: '審判筆錄：證人阮氏秋（節本）', for: ALL, if: has('view1'), mark: [{ if: is('oath', 'none'), text: '結文：空白' }, { if: is('oath', 'one'), text: '通譯結文：空白' }],
    body: ['以越南語作證，由特約通譯黎明珠傳譯。', '10 月 16 日 17:40 左右，聽到被告和羅永峻吵架，被告說「你不要逼我」。機器很吵，沒聽到前後的話。', '隔天 07:20 發現兩人倒在廠裡，馬上報警。當天早上收到被告的訊息，要他說沒聽到吵架。', '那個星期三，高啟仁來要錢，罵得更大聲。後門的鎖壞了兩個星期，常來的人都知道。',
      { if: said('o1', 'sustain'), text: '18:00 下班，當時羅永峻夫婦還在。後來的事不知道。' }, { if: said('o1', 'overrule'), text: '被問到最後留在工廠的是不是被告，回答「應該是吧」。他 18:00 就下班了。' }] },
  { id: 'rec.cai', title: '審判筆錄：證人蔡萬壽（節本）', for: ALL, if: { any: [is('o3', 'sustain'), is('o3', 'overrule'), is('o3', 'late')] },
    body: ['晚間十點出頭，聽到爭吵和金屬碰撞的聲音。', { if: has('clock'), text: '時間不是看鐘，是從電視節目推算的。' }, '約 22:40，看到穿深色外套的男子快步走出、上車離開。距離約五十公尺。',
      { if: is('o2', 'overrule'), text: '路燈壞了一盞，當時沒有戴眼鏡。看到的是外套，沒有看到臉。' }, { if: is('o2', 'sustain'), text: '表示看得清楚，一看就知道是被告。路燈和眼鏡的問題，因異議有理由而沒有回答。' }, { if: is('o2', 'late'), text: '路燈和眼鏡的問題，沒有得到回答。' },
      '警察指認時只給他看一張照片，就是被告的。後巷有沒有人進出，他看不到。', { if: is('o3', 'overrule'), text: '被問到被告的為人，說「人被逼急了，誰知道會怎樣」。' }] },
  { id: 'rec.gao', title: '審判筆錄：證人高啟仁（節本）', for: ALL, if: { any: [is('o4', 'sustain'), is('o4', 'overrule'), is('o4', 'late')] },
    body: ['羅永峻欠他九百萬元，有借據。', { if: is('o4', 'overrule'), text: '承認傳簡訊是要讓羅永峻怕，但「只是嘴巴講講」。' }, { if: silent, text: '那天晚上在哪裡：拒絕回答，怕自己受到追訴。' }, { if: { all: [is('o4', 'overrule'), { not: silent }] }, text: '22:02 在工廠後巷，說是去便利商店買菸。22:50 打電話，是問錢準備好了沒有。' }, { if: { not: is('o4', 'overrule') }, text: '對簡訊的意思、案發當晚在哪裡，都沒有具體回答。' }, '否認進過印刷廠，也說沒有看到任何人。'] },
];
export const docs: Doc[] = [...files,
  { id: 'j3.roll', title: '今天的報到單', for: ['presiding', 'judge_a', 'judge_b', 'clerk'],
    body: ['檢察官　梁書瑜', '被告　沈柏舟（在押）', '辯護人　溫若瑾', '訴訟參與人　羅以恩', '證人　阮氏秋、蔡萬壽', { if: j2('gao'), text: '證人　高啟仁（下午）' }, { if: j2('friend'), text: '證人　被告的國中同學' }, '特約通譯　黎明珠（越南語）'] },
  ...records];
