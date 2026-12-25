// 示範劇情，也是劇本格式的基本範例。內容不要改字。
// 對白、評價、條號都已核對；法律依據見 docs/LAW.md L7、L8。
import type { Chapter, Doc, Node } from '../engine/types';

export const chapter: Chapter = {
  id: 'demo', title: '示範：第一次開庭', order: 0, me: 'presiding',
  brief: '你是審判長，練習開庭、訊問和處理異議。大約三分鐘。',
  start: 'D.open.010', date: '2027-05-11', audience: 6,
  cast: { clerk: 'clerk', interpreter: 'interpreter', prosecutor: 'prosecutor', daughter: 'participant', defender: 'defender', bailiff: 'bailiff' },
  init: [{ set: ['role', 'judge.presiding'] }, { set: ['route', 'ordinary'] }, { set: ['detention', 'detained'] }],
};

export const nodes: Node[] = [
  // ── 開庭 ──
  { id: 'D.open.010', scene: 'court', cam: 'gallery', step: '開庭前',
    text: '2027 年 5 月 11 日上午，臺灣澄安地方法院。永峻印刷廠命案今天第一次開庭。', next: 'D.open.020' },
  { id: 'D.open.020', fade: true, law: ['法組§84Ⅳ'],
    stage: [{ put: 'presiding', seat: 'presiding' }, { put: 'judge_a', seat: 'judgeLeft' }, { put: 'judge_b', seat: 'judgeRight' }, { all: 'stand' }],
    text: '「起立！」三位法官入庭，法庭裡的人都站了起來。', next: 'D.open.030' },
  { id: 'D.open.030', cam: 'bench', step: '開庭',
    text: '你是審判長。大家站著，等你開庭。',
    choices: [
      { id: 'gavel-first', text: '先敲法槌，再宣示開庭。', verdict: 'ok', law: ['法槌使用要點一'],
        why: '開庭是先敲槌、後宣示；閉庭相反。', next: 'D.open.040' },
      { id: 'speak-first', text: '先宣示開庭，再敲法槌。', verdict: 'flaw', law: ['法槌使用要點一'],
        why: '順序反了。開庭先敲槌再宣示，閉庭才是先宣示再敲槌。', next: 'D.open.050' },
    ] },
  { id: 'D.open.040', who: 'presiding', stage: [{ gavel: 1 }, { all: 'sit' }], text: '現在開庭，請坐。', next: 'D.open.060' },
  { id: 'D.open.050', who: 'presiding', stage: [{ all: 'sit' }], text: '現在開庭，請坐。', next: 'D.open.055' },
  { id: 'D.open.055', stage: [{ gavel: 1 }], text: '你說完才敲下法槌。書記官抬頭看了你一眼。', next: 'D.open.060' },

  { id: 'D.open.060', cam: 'defendant', step: '確認被告到庭', law: ['刑訴§281Ⅰ', '刑訴§282'],
    stage: [{ enter: 'defendant', door: 'custody', seat: 'defendant' }, { hold: 'cuffs', who: 'defendant' }],
    text: '被告沈柏舟從在押通道進來，在辯護人旁邊坐下。他手上還戴著手銬。',
    choices: [
      { id: 'uncuff', text: '請解開手銬，由法警在旁看守。', verdict: 'ok', law: ['刑訴§282'],
        why: '被告在庭時不得拘束他的身體，但可以派人看守。', next: 'D.open.070' },
      { id: 'ignore', text: '先不處理，直接往下進行。', verdict: 'flaw', law: ['刑訴§282'],
        why: '被告在庭時不得拘束他的身體。審判長要主動處理，不必等辯護人提醒。', next: 'D.open.080' },
    ] },
  { id: 'D.open.070', stage: [{ hold: null, who: 'defendant' }], text: '法警石志堅解開手銬，退到被告後面站著。', next: 'D.case.010' },
  { id: 'D.open.080', cam: 'defender', who: 'defender', law: ['刑訴§282'],
    text: '審判長，被告在庭不應該戴手銬，請先解除。', next: 'D.open.085' },
  { id: 'D.open.085', cam: 'defense', stage: [{ hold: null, who: 'defendant' }], who: 'presiding', text: '請法警解開手銬，在旁邊看守就好。', next: 'D.case.010' },

  // ── 案由與人別 ──
  { id: 'D.case.010', cam: 'clerk', step: '朗讀案由', who: 'clerk', law: ['刑訴§285'],
    text: '臺灣澄安地方法院 116 年度重訴字第 8 號，被告沈柏舟殺人案件。', next: 'D.case.020' },
  { id: 'D.case.020', cam: 'bench', step: '人別訊問', who: 'presiding', law: ['刑訴§94'],
    text: '被告，請說你的姓名、年齡、籍貫、職業，還有住居所。', next: 'D.case.030' },
  { id: 'D.case.030', cam: 'defendant', who: 'defendant', law: ['法組§84Ⅲ'],
    text: '審判長，我昨天整晚沒睡，站不太穩，可以坐著回答嗎？',
    choices: [
      { id: 'sit', text: '可以，你坐著回答。', verdict: 'discretion', law: ['法組§84Ⅲ'],
        why: '在庭的人陳述時原則上要起立，審判長可以許可坐著。', set: [{ set: ['f.demo.sit', true] }], next: 'D.case.040' },
      { id: 'stand', text: '請先站著，問完就可以坐下。', verdict: 'discretion', law: ['法組§84Ⅲ'],
        why: '在庭的人陳述時原則上要起立，要不要許可坐著由審判長決定。', next: 'D.case.040' },
    ] },
  { id: 'D.case.040', if: { flag: 'f.demo.sit' }, anim: { defendant: 'sit' }, who: 'defendant', text: '謝謝審判長。', next: 'D.case.050' },
  { id: 'D.case.050', who: 'defendant',
    text: '沈柏舟，四十七歲，澄安人，印刷廠的業務主管。住澄安市北岸區，現在押在看守所。', next: 'D.case.060' },
  { id: 'D.case.060', cam: 'bench', who: 'presiding', anim: { defendant: 'sit' }, text: '和卷內資料相符，人別沒有錯。', next: 'D.ev.010' },

  // ── 調查證據 ──
  { id: 'D.ev.010', fade: true, cam: 'gallery', step: '調查證據', law: ['刑訴§286', '刑訴§287', '刑訴§288Ⅰ'],
    text: '檢察官陳述起訴要旨，你告知被告四項權利，接著開始調查證據。', next: 'D.ev.020' },
  { id: 'D.ev.020', fade: true, law: ['刑訴§184Ⅰ'],
    text: '第一位證人已經問完。下一位是蔡萬壽，他在印刷廠隔壁開五金行，現在庭外等候。', next: 'D.ev.030' },
  { id: 'D.ev.030', cam: 'bench', step: '調查證據：證人蔡萬壽', who: 'presiding',
    stage: [{ enter: 'witness_cai', door: 'public', seat: 'witness' }], text: '請證人蔡萬壽入庭。', next: 'D.ev.040' },
  { id: 'D.ev.040', cam: 'witness', stage: [{ hold: 'paper', who: 'witness_cai' }], law: ['刑訴§187Ⅰ', '刑訴§189Ⅰ', '刑訴§189Ⅱ', '刑訴§189Ⅲ'],
    text: '你確認他的身分，告知具結的義務和偽證的處罰。他朗讀結文，簽了名。', next: 'D.ev.050' },
  { id: 'D.ev.050', cam: 'prosecutor', stage: [{ hold: null, who: 'witness_cai' }], who: 'prosecutor', law: ['刑訴§166Ⅱ①'],
    text: '去年 10 月 16 日晚上，你看到什麼？', next: 'D.ev.060' },
  { id: 'D.ev.060', cam: 'witness', who: 'witness_cai',
    text: '十點四十分左右，有個穿深色外套的男人快步走出來，上車就開走了。', next: 'D.ev.070' },
  { id: 'D.ev.070', cam: 'prosecutor', who: 'prosecutor', text: '主詰問完畢。', next: 'D.ev.080' },
  { id: 'D.ev.080', cam: 'defender', who: 'defender', law: ['刑訴§166Ⅱ②'],
    text: '你離巷口有五十公尺，又沒戴眼鏡，對嗎？', next: 'D.ev.090' },
  { id: 'D.ev.090', cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§167-1'], text: '異議！辯護人誘導詰問。', next: 'D.ev.100' },
  { id: 'D.ev.100', cam: 'bench', law: ['刑訴§167-2Ⅱ', '刑訴§167-2Ⅲ'],
    widget: { kind: 'objection', ask: { who: 'defender', text: '你離巷口有五十公尺，又沒戴眼鏡，對嗎？' },
      by: 'prosecutor', ground: '誘導詰問。', reply: '這是反詰問，我在確認他看得清不清楚。', seconds: 12, late: 'late' },
    choices: [
      { id: 'sustain', text: '異議有理由，請辯護人換個方式問。', verdict: 'flaw', law: ['刑訴§166-2Ⅱ'],
        why: '主詰問原則上不得誘導，但這是反詰問，必要時可以。這樣擋下來，證人看得清不清楚就問不出來了。',
        set: [{ set: ['f.demo.o2', 'sustain'] }], next: 'D.ev.210' },
      { id: 'overrule', text: '異議駁回，證人請回答。', verdict: 'ok', law: ['刑訴§166-2Ⅱ', '刑訴§167-4'],
        why: '反詰問必要時可以誘導。辯護人是在檢驗證人看得清不清楚，有必要這樣問。',
        set: [{ set: ['f.demo.o2', 'overrule'] }], next: 'D.ev.110' },
      { id: 'late', text: '沒有立即處分。', hidden: true, verdict: 'flaw', law: ['刑訴§167-2Ⅱ', '刑訴§167-2Ⅳ'],
        why: '對異議要立即處分。在那之前證人必須停下來，問題就卡在那裡。',
        set: [{ set: ['f.demo.o2', 'late'] }], next: 'D.ev.310' },
    ] },
  // 駁回：證人的弱點問出來了
  { id: 'D.ev.110', cam: 'witness', who: 'witness_cai', anim: { witness_cai: 'nervous' },
    text: '對……眼鏡放在店裡。我看到的是衣服，沒看到臉。', next: 'D.ev.130' },
  { id: 'D.ev.130', cam: 'defender', who: 'defender', text: '我沒有其他問題了。', next: 'D.end.010' },
  // 有理由：換個問法，證人把推測講成事實
  { id: 'D.ev.210', cam: 'defender', who: 'defender', text: '那我換個問法。你當時看得清楚嗎？', next: 'D.ev.220' },
  { id: 'D.ev.220', cam: 'witness', who: 'witness_cai', text: '清楚啊，我一看就知道是他。', next: 'D.ev.230' },
  { id: 'D.ev.230', cam: 'defender', who: 'defender', text: '我沒有其他問題了。', next: 'D.end.010' },
  // 逾時
  { id: 'D.ev.310', cam: 'witness', text: '你沒有立即處分。證人停在那裡，不知道能不能回答，辯護人只好放棄這一題。', next: 'D.end.010' },

  // ── 閉庭 ──
  { id: 'D.end.010', cam: 'bench', step: '閉庭', anim: { witness_cai: 'calm' }, stage: [{ exit: 'witness_cai', door: 'public' }],
    text: '證人作證完，離開法庭。今天審理到這裡，你準備結束這次開庭。',
    choices: [
      { id: 'speak-first', text: '先宣示閉庭，再敲法槌。', verdict: 'ok', law: ['法槌使用要點一'],
        why: '閉庭是先宣示、後敲槌，和開庭相反。', next: 'D.end.020' },
      { id: 'gavel-first', text: '先敲法槌，再宣示閉庭。', verdict: 'flaw', law: ['法槌使用要點一'],
        why: '順序反了。閉庭先宣示再敲槌，開庭才是先敲槌再宣示。', next: 'D.end.030' },
    ] },
  { id: 'D.end.020', who: 'presiding', text: '下次期日另行通知，閉庭。', next: 'D.end.025' },
  { id: 'D.end.025', stage: [{ gavel: 1 }], text: '法槌落下，今天的程序結束。', next: 'D.end.038' },
  { id: 'D.end.030', stage: [{ gavel: 1 }], text: '法槌落下。大家以為已經結束，開始收東西。', next: 'D.end.035' },
  { id: 'D.end.035', who: 'presiding', text: '下次期日另行通知，閉庭。', next: 'D.end.038' },
  { id: 'D.end.038', branch: [{ if: { eq: ['f.demo.o2', 'overrule'] }, to: 'D.end.040' }], next: 'D.end.050' },
  { id: 'D.end.040', fade: true, cam: 'gallery', text: '散庭後你翻看筆錄：蔡萬壽沒有看到那個人的臉。', next: 'END' },
  { id: 'D.end.050', fade: true, cam: 'gallery', text: '散庭後你翻看筆錄：蔡萬壽到底看得多清楚，沒有問出來。', next: 'END' },
];

export const docs: Doc[] = [
  { id: 'demo.indictment', title: '起訴書（節本）', for: ['presiding', 'judge_a', 'judge_b', 'prosecutor', 'defender', 'defendant'],
    body: ['被告：沈柏舟', '所犯法條：刑法第 271 條第 1 項殺人罪，兩罪。',
      '檢察官認為，被告在 2026 年 10 月 16 日晚間，在永峻印刷廠內基於殺人的犯意，持鈍器毆打羅永峻、何素雲，造成兩人死亡。'] },
  { id: 'demo.roll', title: '今天的報到單', for: ['presiding', 'judge_a', 'judge_b', 'clerk'],
    body: ['檢察官　梁書瑜', '被告　沈柏舟（在押）', '辯護人　溫若瑾', '訴訟參與人　羅以恩', '證人　阮氏秋、蔡萬壽', '特約通譯　黎明珠（越南語）'] },
  { id: 'demo.cai.a', title: '審判筆錄：證人蔡萬壽（節本）', for: ['presiding', 'judge_a', 'judge_b', 'prosecutor', 'defender', 'defendant'],
    if: { eq: ['f.demo.o2', 'overrule'] },
    body: ['約晚間十點四十分，看到穿深色外套的男子快步走出、上車離開。', '距離約五十公尺，當時沒有戴眼鏡。', '只看到衣服，沒有看到臉。'] },
  { id: 'demo.cai.b', title: '審判筆錄：證人蔡萬壽（節本）', for: ['presiding', 'judge_a', 'judge_b', 'prosecutor', 'defender', 'defendant'],
    if: { eq: ['f.demo.o2', 'sustain'] },
    body: ['約晚間十點四十分，看到穿深色外套的男子快步走出、上車離開。', '表示看得清楚，一看就知道是被告。', '距離和眼鏡的問題，因異議有理由而沒有回答。'] },
  { id: 'demo.cai.c', title: '審判筆錄：證人蔡萬壽（節本）', for: ['presiding', 'judge_a', 'judge_b', 'prosecutor', 'defender', 'defendant'],
    if: { eq: ['f.demo.o2', 'late'] },
    body: ['約晚間十點四十分，看到穿深色外套的男子快步走出、上車離開。', '距離和眼鏡的問題，沒有得到回答。'] },
];
