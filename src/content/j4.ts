// 第四章：第二次審判期日（通常程序）。鑑定人、物證書證、訊問被告、辯論、最後陳述，到定宣判期日為止。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C8，法律依據見 docs/LAW.md L7、L8。
//
// 用到前面的結果：f.j2.fang、f.j2.qiu（鑑定人會不會來）、f.j2.gao、ev.*.admitted、f.j3.next（今天是哪一天）、f.j3.o2、f.j3.o4。
// 這一章決定 ev.E1～E13.investigated（在法庭上調查過沒有）和 notice.lesser。其他旗標都在 f.j4，標 ★ 的後面章節會用到：
//   counsel ★  'wait' | 'start' | 'public'  辯護人沒到怎麼處理      renewed ★  更新過審判程序
//   fangOath ★ 'expert' | 'witness' | 'none'  o5、o6 'sustain' | 'overrule' | 'late'  異議的處分
//   asked、pen、argued、family、sargued、final ★   程序做了沒有（程序選單用）    warnA、warnF  提醒過一次
//   e5talk ★   'stop' | 'later' | 'skip'  檢察官在辯論時提到被排除的筆錄        sentence ★  宣判日期，例 '2027-06-04'
import type { Chapter, Choice, Cond, Doc, Effect, Node, RoleId, StageCue, WarrantForm } from '../engine/types';
import { files, records } from './j3.ts';
import { COURT, insert } from './deck.ts';

export const chapter: Chapter = {
  id: 'J4', title: '第四章　審判：鑑定與辯論', order: 4, me: 'presiding', route: 'ordinary', after: 'J3',
  brief: '你是審判長。鑑定人到庭說明，雙方辯論，走到宣判前的最後一步。',
  start: 'J4.open.010', date: '2027-05-20 09:30', audience: 6,
  cast: { presiding: 'presiding', judge_a: 'judgeLeft', judge_b: 'judgeRight', clerk: 'clerk', interpreter: 'interpreter', prosecutor: 'prosecutor', daughter: 'participant', defendant: 'defendant', bailiff: 'bailiff' },
  path: { if: { eq: ['route', 'ordinary'] }, note: '你在第二章決定由國民法官一起審判。這一章是三位法官審理的版本，可以改走這條路線，你在第二章的其他決定都會保留。', go: '改由三位法官審理，進第四章', set: [{ set: ['route', 'ordinary'] }] },
  init: [{ set: ['role', 'judge.presiding'] }, { set: ['route', 'ordinary'] }, { set: ['detention', 'detained'] },
    ...['E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', true] })),
    ...['E5', 'E7'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', false] })),
    { set: ['f.j2', { join: true, fixed: true, ruled: true, plan: true, e4: 'weighIn', fang: true, qiu: true, gao: true, friend: false }] },
    { set: ['f.j3', { cuff: true, read: true, who: true, charge: true, rights: true, oath: 'both', cam: 'stop', o1: 'sustain', o2: 'overrule', o3: 'sustain', o4: 'overrule', o7: 'overrule', view1: 'all', warn: true, clock: true, next: '0520' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.j4.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.j4.' + path, value] });
const has = (path: string): Cond => ({ flag: 'f.j4.' + path });
const no = (path: string): Cond => ({ not: has(path) });
const on = (day: string): Cond => ({ eq: ['f.j3.next', day] });
const j2 = (path: string): Cond => ({ flag: 'f.j2.' + path });
const ev = (item: string, value: boolean): Cond => ({ eq: ['ev.' + item + '.admitted', value] });
const heard = (...items: string[]): Effect[] => items.map(e => ({ set: ['ev.' + e + '.investigated', true] as [string, unknown] }));
const both = (...all: Cond[]): Cond => ({ all });
const lesser: Cond = { flag: 'notice.lesser' };

const court = (audience: number, ...more: StageCue[]): StageCue[] => [{ clear: true }, { audience },
  { put: 'presiding', seat: 'presiding' }, { put: 'judge_a', seat: 'judgeLeft' }, { put: 'judge_b', seat: 'judgeRight' }, { put: 'clerk', seat: 'clerk' }, { put: 'interpreter', seat: 'interpreter' },
  { put: 'prosecutor', seat: 'prosecutor' }, { put: 'daughter', seat: 'participant' }, { put: 'defender', seat: 'defender' }, { put: 'defendant', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }, ...more];

const late = (flag: string, next: string): Choice => ({ id: 'late', text: '沒有立即處分。', hidden: true, verdict: 'flaw', law: ['刑訴§167-2Ⅱ', '刑訴§167-2Ⅳ'],
  why: '對異議要立即處分。在那之前證人必須停下來，問題就卡在那裡。', set: [set(flag, 'late')], next });

const table: WarrantForm = {
  title: '證據調查表（節本）',
  head: [['案由', '殺人'], ['被告', '沈柏舟'], ['提出的人', '檢察官、辯護人']],
  rows: [
    { node: 'J4.exh.110', label: '警詢', ask: '被告的警詢筆錄。檢察官想第一個就宣讀。', mark: { last: '排到最後', now: '先宣讀' }, if: ev('E5', true) },
    { node: 'J4.exh.120', label: '扳手', ask: '印刷廠裡扣到的扳手，握柄上有三個人的 DNA。', mark: { show: '提示辨認', say: '只看照片' } },
    { node: 'J4.exh.130', label: '監視器', ask: '巷口監視器的錄影，拍到被告的車子進出。', mark: { play: '播放', read: '只唸時間' } },
    { node: 'J4.exh.140', label: '外套', ask: '車上扣到的深色外套，右邊袖口有羅永峻的血。', mark: { show: '提示辨認', ask: '先問被告' }, if: ev('E4', true) },
    { node: 'J4.exh.150', label: '帳冊', ask: '帳冊影本，還有案發當天被告傳給羅永峻的訊息。', mark: { read: '告以要旨', skip: '沒有唸' } },
    { node: 'J4.exh.170', label: '通聯', ask: '當晚的通話紀錄，還有高啟仁的簡訊和行蹤。檢察官說不打算用。', mark: { read: '告以要旨', skip: '沒有調查' } },
  ],
};

export const nodes: Node[] = insert([
  // ── 開庭前：依第三章選的日期 ──
  { id: 'J4.open.010', scene: 'court', cam: 'gallery', step: '開庭前', set: [{ set: ['role', 'judge.presiding'] }], next: 'J4.open.011' },
  { id: 'J4.open.011', if: on('0520'), date: '2027-05-20 09:30', next: 'J4.open.012' },
  { id: 'J4.open.012', if: on('0525'), date: '2027-05-25 09:30', next: 'J4.open.013' },
  { id: 'J4.open.013', if: on('0601'), date: '2027-06-01 09:30', next: 'J4.open.020' },
  { id: 'J4.open.020', cam: 'gallery', text: '第二次審判期日。大家都坐定了，只有辯護人的位子是空的。', next: 'J4.open.030' },
  { id: 'J4.open.030', cam: 'clerk', who: 'clerk', text: '審判長，溫律師來電。他路上出了車禍，人沒事，可是上午趕不到。',
    choices: [
      { id: 'wait', text: '先休庭，等他下午到了再繼續。', verdict: 'ok', law: ['刑訴§31Ⅰ①', '刑訴§284'],
        why: '殺人罪一定要有辯護人到庭才能審判。他有正當的理由，等他到最合適。', set: [set('counsel', 'wait')], next: 'J4.open.040' },
      { id: 'start', text: '先開始調查證據，邊進行邊等他。', verdict: 'illegal', err: 'ERR_NO_COUNSEL', law: ['刑訴§31Ⅰ①', '刑訴§284', '刑訴§379⑦'],
        why: '殺人罪一定要有辯護人到庭才能審判。辯護人不在就往下進行，判決會當然違背法令。', set: [set('counsel', 'start')], next: 'J4.open.060' },
      { id: 'public', text: '馬上指定公設辯護人接手，照原定時間開始。', verdict: 'flaw', law: ['刑訴§31Ⅱ'],
        why: '這是針對沒有正當理由不到庭的情形。臨時接手的人沒看過卷，也來不及準備。', set: [set('counsel', 'public')], next: 'J4.open.050' },
    ] },
  { id: 'J4.open.040', cam: 'defendant', who: 'presiding', text: '辯護人上午不能到庭。現在休庭，下午兩點開始。', next: 'J4.open.071' },
  { id: 'J4.open.050', cam: 'exhibit', stage: [{ lay: 'boxes', at: 'exhibit' }], text: '公設辯護人匆匆趕來，看著三箱卷證搖頭：他不可能今天就幫被告辯護。', next: 'J4.open.055' },
  { id: 'J4.open.055', cam: 'defendant', stage: [{ lay: null, at: 'exhibit' }], who: 'presiding', text: '那還是等溫律師。現在休庭，下午兩點開始。', next: 'J4.open.071' },
  { id: 'J4.open.060', cam: 'screen', step: '調查證據', who: 'prosecutor', stage: [{ gavel: 1 }, { screen: 'plan' }], text: '那檢方先說明現場勘察報告。正門沒有被破壞，後門的鎖是壞的。', next: 'J4.open.062' },
  { id: 'J4.open.062', cam: 'defendant', who: 'defendant', anim: { defendant: 'nervous' }, text: '審判長……我的律師還沒有到。', next: 'J4.open.064' },
  { id: 'J4.open.064', cam: 'defendant', text: '他旁邊的位子空著。檢察官看了你一眼，繼續往下唸。', next: 'J4.open.065' },
  { id: 'J4.open.065', if: on('0520'), date: '2027-05-20 11:00', next: 'J4.open.066' },
  { id: 'J4.open.066', if: on('0525'), date: '2027-05-25 11:00', next: 'J4.open.067' },
  { id: 'J4.open.067', if: on('0601'), date: '2027-06-01 11:00', next: 'J4.open.068' },
  { id: 'J4.open.068', fade: true, cam: 'defender', step: '開庭', stage: [{ put: 'defender', seat: 'defender' }], anim: { defendant: 'calm' }, text: '十一點，溫若瑾趕到了，說話還有點喘。', next: 'J4.open.069' },
  { id: 'J4.open.069', cam: 'defender', who: 'defender', law: ['刑訴§284'], text: '我不在的時候，法庭已經開始調查證據了？這一點，請記明筆錄。', next: 'J4.open.100' },
  { id: 'J4.open.071', if: on('0520'), date: '2027-05-20 14:00', next: 'J4.open.072' },
  { id: 'J4.open.072', if: on('0525'), date: '2027-05-25 14:00', next: 'J4.open.073' },
  { id: 'J4.open.073', if: on('0601'), date: '2027-06-01 14:00', next: 'J4.open.080' },
  { id: 'J4.open.080', fade: true, cam: 'defender', step: '開庭', stage: [...court(6), { gavel: 1 }], text: '下午兩點，溫若瑾到了，說話還有點喘。你敲下法槌，宣示開庭。', next: 'J4.open.090' },
  { id: 'J4.open.090', cam: 'defender', who: 'defender', text: '謝謝審判長。我可以繼續。', next: 'J4.open.100' },
  { id: 'J4.open.100', cam: 'clerk', step: '程序進行', who: 'clerk', text: '審判長，人都到齊了。今天從哪裡開始？',
    choices: [
      { id: 'go', if: { not: on('0601') }, text: '接著上次的進度，繼續調查證據。', verdict: 'ok', law: ['刑訴§293'],
        why: '兩次開庭沒有隔到十五天，接著上次的進度就可以。', next: 'J4.fang.001' },
      { id: 'goLate', if: on('0601'), text: '接著上次的進度，繼續調查證據。', verdict: 'illegal', err: 'ERR_NO_RENEWAL', law: ['刑訴§293', '刑訴§379⑨'],
        why: '兩次開庭隔了二十一天。隔到十五天以上，要先更新審判程序，漏掉了，判決會當然違背法令。', next: 'J4.fang.001' },
      { id: 'renew', if: on('0601'), text: '先宣示更新審判程序，再繼續調查證據。', verdict: 'ok', law: ['刑訴§293'],
        why: '兩次開庭隔了二十一天。隔到十五天以上，就要更新審判程序，前面的審理才接得上。', set: [set('renewed', true)], next: 'J4.open.110' },
      { id: 'renewEarly', if: { not: on('0601') }, text: '先宣示更新審判程序，再繼續調查證據。', verdict: 'discretion', law: ['刑訴§293'],
        why: '沒有隔到十五天，法律不要求更新。多做一次不違法，只是比較花時間。', set: [set('renewed', true)], next: 'J4.open.110' },
    ] },
  { id: 'J4.open.110', cam: 'defense', step: '更新審判程序', law: ['刑訴§293'], text: '檢察官重新陳述起訴的要旨，你再告知一次權利，並提示上次的審判筆錄。', next: 'J4.fang.001' },

  // ── 鑑定人方靜儀（第二章決定傳他才會來） ──
  { id: 'J4.fang.001', set: heard('E2'), branch: [{ if: { not: j2('fang') }, to: 'J4.fang.900' }], next: 'J4.fang.010' },
  { id: 'J4.fang.010', cam: 'bench', step: '調查證據：鑑定人方靜儀', who: 'presiding', stage: [{ enter: 'expert_fang', door: 'public', seat: 'witness' }], law: ['刑訴§206Ⅳ'], text: '請鑑定人方靜儀入庭。', next: 'J4.fang.020' },
  { id: 'J4.fang.020', cam: 'witness', text: '方靜儀是法醫師，兩位被害人都由他解剖。開始說明之前，先做什麼？',
    choices: [
      { id: 'expert', text: '請他朗讀鑑定人的結文，簽名具結。', verdict: 'ok', law: ['刑訴§202'],
        why: '鑑定人要具結，結文寫的是「必為公正誠實之鑑定」。', set: [set('fangOath', 'expert')], next: 'J4.fang.030' },
      { id: 'witness', text: '請他朗讀證人的結文，簽名具結。', verdict: 'flaw', law: ['刑訴§189Ⅰ', '刑訴§202'],
        why: '他是用專業知識說明鑑定的結果，要用鑑定人的結文。證人的結文，保證的是據實陳述自己的見聞。', set: [set('fangOath', 'witness')], next: 'J4.fang.031' },
      { id: 'none', text: '他是專業的法醫師，直接請他說明。', verdict: 'illegal', err: 'ERR_NO_OATH', law: ['刑訴§158-3', '刑訴§202'],
        why: '鑑定人依法應該具結而沒有具結，鑑定意見不能當證據。專業身分不能代替具結。', set: [set('fangOath', 'none')], next: 'J4.fang.032' },
    ] },
  { id: 'J4.fang.030', cam: 'witness', stage: [{ hold: 'paper', who: 'expert_fang' }], law: ['刑訴§202'], text: '他朗讀結文，保證公正誠實地鑑定，簽上名字。', next: 'J4.fang.040' },
  { id: 'J4.fang.031', cam: 'witness', stage: [{ hold: 'paper', who: 'expert_fang' }], text: '他拿著證人的結文看了一眼，還是唸完，簽上名字。', next: 'J4.fang.040' },
  { id: 'J4.fang.032', cam: 'witness', text: '他看著你，像是在等什麼。你請檢察官直接開始。', next: 'J4.fang.040' },
  { id: 'J4.fang.040', cam: 'prosecutor', stage: [{ hold: null, who: 'expert_fang' }, { screen: 'injury' }], who: 'prosecutor', law: ['刑訴§166Ⅱ①'], text: '兩位被害人是怎麼死的？', next: 'J4.fang.045' },
  { id: 'J4.fang.045', cam: 'screen', who: 'expert_fang', text: '都是頭部的鈍力傷。羅永峻先生有三處，何素雲女士一處。', next: 'J4.fang.050' },
  { id: 'J4.fang.050', cam: 'prosecutor', who: 'prosecutor', text: '可以判斷是幾點發生的嗎？', next: 'J4.fang.055' },
  { id: 'J4.fang.055', cam: 'witness', who: 'expert_fang', text: '大約晚上九點半到十一點半。再縮小，就不是鑑定能回答的了。', next: 'J4.fang.060' },
  // O5
  { id: 'J4.fang.060', cam: 'prosecutor', who: 'prosecutor', text: '如果動手的人慣用右手，和傷口的位置相符嗎？', next: 'J4.fang.070' },
  { id: 'J4.fang.070', cam: 'defender', who: 'defender', law: ['刑訴§167-1'], text: '異議！這是假設性的問題。', next: 'J4.fang.080' },
  { id: 'J4.fang.080', cam: 'bench', law: ['刑訴§167-2Ⅱ', '刑訴§167-2Ⅲ'],
    widget: { kind: 'objection', ask: { who: 'prosecutor', text: '如果動手的人慣用右手，和傷口的位置相符嗎？' }, by: 'defender', ground: '對假設性的事項詰問。', reply: '我是請鑑定人依他的專業判斷。', seconds: 12, late: 'late' },
    choices: [
      { id: 'sustain', text: '異議有理由，請檢察官換個問題。', verdict: 'flaw', law: ['刑訴§166-7Ⅱ⑤'],
        why: '假設性的問題，有正當理由就可以問。請鑑定人就設定的條件作專業判斷，正是需要他到庭的原因。', set: [set('o5', 'sustain')], next: 'J4.fang.100' },
      { id: 'overrule', text: '異議駁回，鑑定人請回答。', verdict: 'ok', law: ['刑訴§166-7Ⅱ⑤', '刑訴§167-4'],
        why: '假設性的問題，有正當理由就可以問。請鑑定人就設定的條件作專業判斷，就是正當的理由。', set: [set('o5', 'overrule')], next: 'J4.fang.090' },
      late('o5', 'J4.fang.110'),
    ] },
  { id: 'J4.fang.090', cam: 'witness', who: 'expert_fang', text: '相符。不過換個角度，或是換一隻手，也可能造成同樣的傷。', next: 'J4.fang.120' },
  { id: 'J4.fang.100', cam: 'prosecutor', who: 'prosecutor', text: '那我沒有其他問題了。', next: 'J4.fang.120' },
  { id: 'J4.fang.110', cam: 'witness', law: ['刑訴§167-2Ⅱ'], text: '你沒有立即處分。方靜儀停下來等，檢察官只好放棄這一題。', next: 'J4.fang.120' },
  { id: 'J4.fang.120', cam: 'defender', who: 'defender', law: ['刑訴§166Ⅱ②'], text: '羅永峻左手前臂的傷，是怎麼來的？', next: 'J4.fang.125' },
  { id: 'J4.fang.125', cam: 'witness', who: 'expert_fang', text: '那是防禦傷。他當時應該舉手擋過。', next: 'J4.fang.130' },
  { id: 'J4.fang.130', cam: 'defender', who: 'defender', text: '看得出是一個人打的，還是兩個人打的嗎？', next: 'J4.fang.135' },
  { id: 'J4.fang.135', cam: 'witness', who: 'expert_fang', text: '看不出來。誰先受傷，也看不出來。', next: 'J4.fang.140' },
  { id: 'J4.fang.140', cam: 'bench', stage: [{ exit: 'expert_fang', door: 'public' }, { screen: null }], law: ['刑訴§288-1Ⅰ'], text: '你問了大家的意見。方靜儀收好報告，離開法庭。', next: 'J4.qiu.001' },
  { id: 'J4.fang.900', cam: 'screen', stage: [{ screen: 'injury' }], step: '調查證據：解剖鑑定報告', who: 'prosecutor', law: ['刑訴§165Ⅰ'], text: '解剖鑑定報告的結論是：兩位被害人都死於頭部鈍力傷。', next: 'J4.fang.905' },
  { id: 'J4.fang.905', cam: 'defender', stage: [{ screen: null }], who: 'defender', law: ['刑訴§206Ⅳ'], text: '辯方從來沒有同意只看書面。我們有問題想問，法醫師卻不在這裡。', next: 'J4.qiu.001' },

  // ── 鑑定人邱彥衡（第二章決定傳他才會來） ──
  { id: 'J4.qiu.001', branch: [{ if: { not: j2('qiu') }, to: 'J4.qiu.900' }], next: 'J4.qiu.010' },
  { id: 'J4.qiu.010', cam: 'bench', step: '調查證據：鑑定人邱彥衡', who: 'presiding', set: heard('E13'), stage: [{ enter: 'expert_qiu', door: 'public', seat: 'witness' }], law: ['刑訴§206Ⅳ'], text: '請鑑定人邱彥衡入庭。', next: 'J4.qiu.020' },
  { id: 'J4.qiu.020', cam: 'witness', stage: [{ hold: 'paper', who: 'expert_qiu' }], law: ['刑訴§202'], text: '邱彥衡是精神科醫師，替沈柏舟做過精神鑑定。他朗讀鑑定人的結文，簽了名。', next: 'J4.qiu.030' },
  { id: 'J4.qiu.030', cam: 'prosecutor', stage: [{ hold: null, who: 'expert_qiu' }], who: 'prosecutor', law: ['刑訴§166Ⅱ①'], text: '案發的時候，被告的精神狀態怎麼樣？', next: 'J4.qiu.035' },
  { id: 'J4.qiu.035', cam: 'witness', who: 'expert_qiu', law: ['刑法§19Ⅱ'], text: '他有憂鬱症的病史。不過辨識和控制行為的能力，沒有到顯著減低的程度。', next: 'J4.qiu.040' },
  { id: 'J4.qiu.040', cam: 'prosecutor', who: 'prosecutor', text: '那現在呢？他有能力為自己辯護嗎？', next: 'J4.qiu.045' },
  { id: 'J4.qiu.045', cam: 'witness', who: 'expert_qiu', law: ['憲判8'], text: '有。他聽得懂問題，也能和律師討論。', next: 'J4.qiu.050' },
  // O6
  { id: 'J4.qiu.050', cam: 'defender', who: 'defender', law: ['刑訴§166Ⅱ②'], text: '醫師，您覺得他是會預謀殺人的人嗎？', next: 'J4.qiu.060' },
  { id: 'J4.qiu.060', cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§167-1'], text: '異議！鑑定沒有做這一項，這是個人評論。', next: 'J4.qiu.070' },
  { id: 'J4.qiu.070', cam: 'bench', law: ['刑訴§167-2Ⅱ', '刑訴§167-2Ⅲ'],
    widget: { kind: 'objection', ask: { who: 'defender', text: '醫師，您覺得他是會預謀殺人的人嗎？' }, by: 'prosecutor', ground: '問的是沒有鑑定的事項，也是個人評論。', reply: '醫師和他談過很多次，應該看得出來。', seconds: 12, late: 'late' },
    choices: [
      { id: 'sustain', text: '異議有理由，請辯護人換個問題。', verdict: 'ok', law: ['刑訴§166-7Ⅱ⑦', '刑訴§166-7Ⅱ⑨', '刑訴§167-5'],
        why: '鑑定人只能就鑑定過的事項說明。一個人會不會預謀殺人，不在這次鑑定的範圍裡。', set: [set('o6', 'sustain')], next: 'J4.qiu.080' },
      { id: 'overrule', text: '異議駁回，鑑定人請回答。', verdict: 'flaw', law: ['刑訴§166-7Ⅱ⑦', '刑訴§166-7Ⅱ⑨'],
        why: '沒有鑑定過的事項，不能要鑑定人回答。得到的只是個人看法，卻會被當成專業意見。', set: [set('o6', 'overrule')], next: 'J4.qiu.090' },
      late('o6', 'J4.qiu.095'),
    ] },
  { id: 'J4.qiu.080', cam: 'defender', who: 'defender', text: '那我換個問題。他接受鑑定的時候，有沒有裝病？', next: 'J4.qiu.085' },
  { id: 'J4.qiu.085', cam: 'witness', who: 'expert_qiu', text: '沒有發現這種情形。', next: 'J4.qiu.100' },
  { id: 'J4.qiu.090', cam: 'witness', who: 'expert_qiu', text: '這不是鑑定能回答的。我只能說，談話的時候他很壓抑。', next: 'J4.qiu.100' },
  { id: 'J4.qiu.095', cam: 'witness', law: ['刑訴§167-2Ⅱ'], text: '你沒有立即處分。邱彥衡等了一下，辯護人自己收回了問題。', next: 'J4.qiu.100' },
  { id: 'J4.qiu.100', cam: 'bench', stage: [{ exit: 'expert_qiu', door: 'public' }], law: ['刑訴§288-1Ⅰ'], text: '你問了大家的意見。邱彥衡向法檯點點頭，離開法庭。', next: 'J4.exh.010' },
  { id: 'J4.qiu.900', cam: 'defender', step: '調查證據', who: 'defender', law: ['刑法§19Ⅱ'], text: '被告有憂鬱症的病史，行為時的狀態卻沒有人來說明。請記明筆錄。', next: 'J4.exh.010' },

  // ── 物證、書證、影像：一張表逐項調查 ──
  { id: 'J4.exh.010', cam: 'screen', stage: [{ screen: 'plan' }], step: '調查證據：物證與書證', who: 'prosecutor', set: heard('E1', 'E3', 'E6', 'E8', 'E11'), text: '接下來是物品、文書和影像。現場勘察報告、診斷書，都已經請書記官列在表上。', next: 'J4.exh.110' },
  { id: 'J4.exh.110', if: ev('E5', true), cam: 'prosecutor', stage: [{ screen: null }], law: ['刑訴§161-3'], text: '被告的警詢筆錄，什麼時候調查？', widget: { kind: 'warrant', form: table }, next: 'J4.exh.120',
    choices: [
      { id: 'last', text: '其他證據都調查完，最後才調查。', verdict: 'ok', law: ['刑訴§161-3'],
        why: '自白要等犯罪事實的其他證據調查完，才能調查。先聽到自白，看其他證據就容易有成見。', set: [set('e5when', 'last')], next: 'J4.exh.120' },
      { id: 'now', text: '可以，請檢察官先宣讀。', verdict: 'flaw', law: ['刑訴§161-3'],
        why: '自白要等犯罪事實的其他證據調查完，才能調查。先聽到自白，看其他證據就容易有成見。', set: [set('e5when', 'now'), ...heard('E5')], next: 'J4.exh.115' },
    ] },
  { id: 'J4.exh.115', if: is('e5when', 'now'), cam: 'screen', stage: [{ screen: 'statementShen' }], who: 'prosecutor', text: '被告在警局說：「我跟他吵起來，後來我有動手。」', next: 'J4.exh.120' },
  { id: 'J4.exh.120', cam: 'prosecutor', stage: [{ screen: null }], law: ['刑訴§164Ⅰ', '刑訴§165Ⅰ'], text: '扳手，怎麼調查？', widget: { kind: 'warrant', form: table },
    choices: [
      { id: 'show', text: '拿給被告和雙方辨認，再說明鑑定書的要旨。', verdict: 'ok', law: ['刑訴§164Ⅰ', '刑訴§165Ⅰ'],
        why: '物證要拿出來，讓當事人和辯護人辨認；鑑定書是文書，宣讀或告以要旨。', next: 'J4.exh.124' },
      { id: 'say', text: '卷裡有照片，說明鑑定書的要旨就好。', verdict: 'flaw', law: ['刑訴§164Ⅰ'],
        why: '物證要拿出來，讓當事人和辯護人辨認。照片和說明不能代替實物。', next: 'J4.exh.122' },
    ] },
  { id: 'J4.exh.122', cam: 'defender', who: 'defender', law: ['刑訴§164Ⅰ'], text: '扳手是重要的物證，請拿出來讓被告辨認。', next: 'J4.exh.124' },
  { id: 'J4.exh.124', cam: 'exhibit', stage: [{ lay: 'wrench', at: 'exhibit' }], text: '扳手裝在透明的證物袋裡，放到法庭中間，讓被告和雙方看清楚。', next: 'J4.exh.125' },
  { id: 'J4.exh.125', cam: 'defendant', who: 'defendant', text: '這是廠裡的扳手。我用過，大家都用過。', next: 'J4.exh.130' },
  { id: 'J4.exh.130', cam: 'prosecutor', stage: [{ lay: null, at: 'exhibit' }], law: ['刑訴§165-1Ⅱ'], text: '監視器的錄影，怎麼調查？', widget: { kind: 'warrant', form: table },
    choices: [
      { id: 'play', text: '用法庭的螢幕播放，請大家一起看。', verdict: 'ok', law: ['刑訴§165-1Ⅱ'],
        why: '錄音、錄影要用適當的設備播放出來，讓當事人和辯護人辨認。', next: 'J4.exh.135' },
      { id: 'read', text: '請書記官唸出車子進出的時間就好。', verdict: 'flaw', law: ['刑訴§165-1Ⅱ'],
        why: '錄影要用適當的設備播放出來，讓當事人和辯護人辨認。只唸時間，等於只聽到別人看過的結論。', next: 'J4.exh.132' },
    ] },
  { id: 'J4.exh.132', cam: 'defender', who: 'defender', law: ['刑訴§165-1Ⅱ'], text: '請把錄影播放出來。有沒有拍到人，自己看過才知道。', next: 'J4.exh.135' },
  { id: 'J4.exh.135', cam: 'screen', stage: [{ screen: 'cctv' }], text: '螢幕上，一輛車在 21:52 開進巷口，22:41 離開。看不到開車的人。', next: 'J4.exh.140' },
  { id: 'J4.exh.140', if: ev('E4', true), cam: 'prosecutor', stage: [{ screen: null }], law: ['刑訴§164Ⅰ', '刑訴§165Ⅰ'], text: '外套，怎麼調查？', widget: { kind: 'warrant', form: table }, next: 'J4.exh.150',
    choices: [
      { id: 'show', text: '提示外套讓大家辨認，再說明血跡鑑定的要旨。', verdict: 'ok', law: ['刑訴§164Ⅰ', '刑訴§165Ⅰ'],
        why: '物證要拿出來，讓當事人和辯護人辨認；鑑定書是文書，宣讀或告以要旨。', set: heard('E4'), next: 'J4.exh.145' },
      { id: 'ask', text: '先問被告袖口的血是怎麼來的，再看外套。', verdict: 'flaw', law: ['刑訴§164Ⅰ', '刑訴§288Ⅲ'],
        why: '訊問被告犯罪事實，要放在調查證據的最後。外套是物證，要先提示出來讓大家辨認。', set: heard('E4'), next: 'J4.exh.142' },
    ] },
  { id: 'J4.exh.142', if: ev('E4', true), cam: 'defender', who: 'defender', law: ['刑訴§288Ⅲ'], text: '審判長，現在是調查外套，還沒有到訊問被告的時候。', next: 'J4.exh.145' },
  { id: 'J4.exh.145', if: ev('E4', true), cam: 'exhibit', stage: [{ lay: 'coat', at: 'exhibit' }], who: 'prosecutor', text: '這是被告車上的外套。右邊袖口的血跡，和羅永峻相符。', next: 'J4.exh.147' },
  { id: 'J4.exh.147', if: ev('E4', true), cam: 'defendant', who: 'defendant', anim: { defendant: 'nervous' }, text: '我有去扶羅永峻……他沒有反應。', next: 'J4.exh.150' },
  { id: 'J4.exh.150', cam: 'prosecutor', stage: [{ lay: null, at: 'exhibit' }, { screen: null }], anim: { defendant: 'calm' }, law: ['刑訴§165Ⅰ'], text: '帳冊影本和訊息，怎麼調查？', widget: { kind: 'warrant', form: table },
    choices: [
      { id: 'read', text: '宣讀重要的部分，或告以要旨。', verdict: 'ok', law: ['刑訴§165Ⅰ'],
        why: '文書要在法庭上宣讀，或說明要旨，大家才知道根據的是什麼。', next: 'J4.exh.155' },
      { id: 'skip', text: '大家都看過卷了，不用再唸。', verdict: 'flaw', law: ['刑訴§155Ⅱ', '刑訴§165Ⅰ'],
        why: '看過卷，不等於在法庭上調查過。沒有合法調查的證據，不能拿來判斷。', next: 'J4.exh.152' },
    ] },
  { id: 'J4.exh.152', cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§165Ⅰ'], text: '審判長，這是檢方證明動機的證據，請准許在法庭上宣讀。', next: 'J4.exh.155' },
  { id: 'J4.exh.155', cam: 'screen', stage: [{ screen: 'talk' }], who: 'prosecutor', text: '案發當天，他傳訊息說：「今天晚上一定要講清楚，不然大家都不好過。」', next: 'J4.exh.160' },
  { id: 'J4.exh.160', if: ev('E9', true), cam: 'screen', stage: [{ screen: 'policy' }], who: 'prosecutor', set: heard('E9'), text: '還有合夥人互保的保單，保額一千五百萬元，受益人是公司。', next: 'J4.exh.162' },
  { id: 'J4.exh.162', if: ev('E9', true), cam: 'defender', who: 'defender', text: '保險是羅永峻提議的。錢會進公司，不是進被告的口袋。', next: 'J4.exh.164' },
  { id: 'J4.exh.164', if: ev('E10', true), cam: 'screen', stage: [{ screen: 'receipt' }], who: 'prosecutor', set: heard('E10'), text: '案發前兩天，被告買了手套、帆布和麻繩。', next: 'J4.exh.166' },
  { id: 'J4.exh.166', if: ev('E10', true), cam: 'defender', who: 'defender', text: '用的是公司的統一編號。帆布和麻繩，到現在都沒有拆封。', next: 'J4.exh.168' },
  { id: 'J4.exh.168', if: ev('E7', true), cam: 'screen', stage: [{ screen: 'statementCai' }], who: 'prosecutor', set: heard('E7'), text: '另外宣讀蔡萬壽的警詢筆錄。他在警局，就指認了被告。', next: 'J4.exh.170' },
  { id: 'J4.exh.170', cam: 'prosecutor', stage: [{ screen: null }], law: ['刑訴§165Ⅰ', '刑訴§288-1Ⅱ'], text: '通話紀錄，還有高啟仁的簡訊和行蹤。', widget: { kind: 'warrant', form: table },
    choices: [
      { id: 'read', text: '照樣調查，請書記官告以要旨。', verdict: 'ok', law: ['刑訴§163Ⅱ', '刑訴§165Ⅰ'],
        why: '準備程序已經准許調查，而且對被告有利。不管是誰提出來的，都要在法庭上調查。', set: heard('E12'), next: 'J4.exh.175' },
      { id: 'skip', text: '檢察官不用，就不用調查了。', verdict: 'illegal', err: 'ERR_NOT_INVESTIGATED', law: ['刑訴§163Ⅱ', '刑訴§379⑩'],
        why: '準備程序已經准許調查，而且對被告有利。應該調查卻沒有調查，判決會當然違背法令。', next: 'J4.exh.178' },
    ] },
  { id: 'J4.exh.175', cam: 'screen', stage: [{ screen: 'calls' }], who: 'defender', text: '晚上十點零二分，高啟仁的機車經過後巷。被告那時候還在講電話。', next: 'J4.exh.180' },
  { id: 'J4.exh.178', cam: 'defender', who: 'defender', law: ['刑訴§379⑩'], text: '這是對被告有利的證據，法院卻不調查。請記明筆錄。', next: 'J4.exh.180' },
  { id: 'J4.exh.180', if: is('e5when', 'last'), cam: 'screen', stage: [{ screen: 'statementShen' }], who: 'prosecutor', set: heard('E5'), law: ['刑訴§161-3'], text: '最後是警詢筆錄。被告說：「我跟他吵起來，後來我有動手。」', next: 'J4.exh.190' },
  { id: 'J4.exh.190', cam: 'clerk', stage: [{ screen: null }], step: '程序進行', text: '表上的項目都做完了。接下來呢？',
    choices: [
      { id: 'ask', text: '問大家有沒有意見，並告訴被告可以提出有利的證據。', verdict: 'ok', law: ['刑訴§288-1Ⅰ', '刑訴§288-1Ⅱ', '刑訴§455-46Ⅰ'],
        why: '每調查完一項證據，都要問當事人和訴訟參與人有沒有意見。也要讓被告知道，他可以提出對自己有利的證據。', next: 'J4.exh.195' },
      { id: 'silent', text: '剛才沒有人說話，就當作都沒有意見。', verdict: 'flaw', law: ['刑訴§288-1Ⅰ', '刑訴§288-1Ⅱ'],
        why: '要由審判長主動詢問，不能把沉默當成沒有意見。被告也可能不知道自己還能提出證據。', next: 'J4.exh.192' },
    ] },
  { id: 'J4.exh.192', cam: 'defender', who: 'defender', law: ['刑訴§288-1Ⅰ'], text: '審判長，請問過我們的意見，再往下進行。', next: 'J4.exh.195' },
  { id: 'J4.exh.195', cam: 'defense', text: '大家表示了意見。溫若瑾說，目前沒有其他證據要聲請調查。', next: 'J4.step.100' },

  // ── 程序選單一：辯論之前 ──
  { id: 'J4.step.100', cam: 'clerk', step: '程序進行', text: '書記官看著你。接下來要進行哪一步？',
    choices: [
      { id: 'ask', if: no('asked'), text: '就起訴的事實訊問被告。', verdict: 'ok', law: ['刑訴§288Ⅲ'],
        why: '其他證據都調查完了，最後才就起訴的事實訊問被告。', next: 'J4.ask.010' },
      { id: 'pen', if: both(has('asked'), no('pen')), text: '調查前科、家庭這些科刑的資料。', verdict: 'ok', law: ['刑訴§288Ⅳ'],
        why: '科刑的資料排在訊問被告之後，並請雙方指出證明的方法。', next: 'J4.pen.010' },
      { id: 'penEarly', if: both(no('asked'), no('pen')), text: '調查前科、家庭這些科刑的資料。', verdict: 'flaw', law: ['刑訴§288Ⅳ'],
        why: '科刑的資料要排在訊問被告之後。太早看到，容易影響對有沒有罪的判斷。', next: 'J4.pen.010' },
      { id: 'lesser', if: { not: lesser }, text: '告知被告可能涉及傷害致死罪，請雙方一併辯論。', verdict: 'ok', law: ['刑訴§95Ⅰ①', '刑訴§300'],
        why: '判決可能改用起訴以外的罪名時，要先告知被告，讓雙方有機會辯論。', next: 'J4.lesser.010' },
      { id: 'argue', if: both(has('asked'), has('pen')), text: '開始辯論。', verdict: 'ok', law: ['刑訴§289Ⅰ'],
        why: '證據和科刑的資料都調查完，才進入辯論。順序是檢察官、被告、辯護人。', next: 'J4.argue.010' },
      { id: 'argueEarly', if: both({ not: both(has('asked'), has('pen')) }, no('warnA')), text: '開始辯論。', verdict: 'flaw', law: ['刑訴§288Ⅲ', '刑訴§288Ⅳ', '刑訴§289Ⅰ'],
        why: '辯論要等調查證據完畢。訊問被告和調查科刑資料，都還在調查證據的範圍裡。', next: 'J4.step.190' },
    ] },
  { id: 'J4.step.190', cam: 'judgeLeft', set: [set('warnA', true)], who: 'judge_a', text: '等一下，該調查的還沒有調查完。', next: 'J4.step.100' },

  { id: 'J4.ask.010', cam: 'defendant', step: '訊問被告', set: [set('asked', true)], who: 'presiding', law: ['刑訴§288Ⅲ'], text: '那天晚上，你是什麼時候進去印刷廠的？', next: 'J4.ask.020' },
  { id: 'J4.ask.020', cam: 'defendant', who: 'defendant', text: '我在車上跟我太太講完電話，過了一會兒才進去。進去的時候，他們已經倒在地上了。', next: 'J4.ask.030' },
  { id: 'J4.ask.030', cam: 'defendant', who: 'presiding', text: '為什麼沒有報警，還拿走帳冊？', next: 'J4.ask.040' },
  { id: 'J4.ask.040', cam: 'defendant', who: 'defendant', anim: { defendant: 'nervous' }, text: '我怕挪用的事被發現。那時候，我腦子一片空白……', next: 'J4.ask.050' },
  { id: 'J4.ask.050', cam: 'defendant', text: '他看著桌面，不再說話。', next: 'J4.ask.060' },
  { id: 'J4.ask.060', cam: 'judgeRight', who: 'judge_b', law: ['刑訴§170'], text: '你不回答，是不是心虛？',
    choices: [
      { id: 'remind', text: '提醒被告可以不回答，也不會因此對他不利。', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '被告可以保持緘默，不能因為他不說話就推論他有罪。陪席法官這樣問，審判長也要適時提醒。', next: 'J4.ask.070' },
      { id: 'let', text: '讓葉法官繼續問，聽他怎麼說。', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '被告可以保持緘默，不能因為他不說話就推論他有罪。這個問題，已經把沉默當成心虛了。', next: 'J4.ask.080' },
      { id: 'reword', text: '請葉法官換個問法，問他為什麼不回答。', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '追問沉默的理由，一樣是在逼他開口。他不需要說明為什麼不說。', next: 'J4.ask.080' },
    ] },
  { id: 'J4.ask.070', cam: 'defendant', who: 'presiding', law: ['刑訴§156Ⅳ'], text: '這個問題你可以不回答。不回答，也不會對你不利。', next: 'J4.ask.090' },
  { id: 'J4.ask.080', cam: 'defender', who: 'defender', law: ['刑訴§156Ⅳ'], text: '審判長，被告保持緘默，不能這樣追問。請制止。', next: 'J4.ask.085' },
  { id: 'J4.ask.085', cam: 'defendant', who: 'presiding', text: '好。這個問題，被告不用回答。', next: 'J4.ask.090' },
  { id: 'J4.ask.090', cam: 'judgeRight', who: 'judge_b', anim: { defendant: 'calm' }, text: '我收回剛才的問題。', next: 'J4.step.100' },

  { id: 'J4.pen.010', cam: 'prosecutor', step: '科刑資料', set: [set('pen', true)], who: 'presiding', law: ['刑訴§288Ⅳ'], text: '接下來調查科刑的資料，請雙方指出證明的方法。', next: 'J4.pen.020' },
  { id: 'J4.pen.020', cam: 'prosecutor', who: 'prosecutor', text: '被告沒有前科，已婚。到今天為止，沒有和羅以恩和解。', next: 'J4.pen.030' },
  { id: 'J4.pen.030', cam: 'defender', who: 'defender', text: '他願意歸還公司的錢。至於殺人，他一直否認，所以沒有談過和解。', next: 'J4.step.100' },

  { id: 'J4.lesser.010', cam: 'defense', step: '告知罪名', set: [{ set: ['notice.lesser', true] }], who: 'presiding', law: ['刑訴§95Ⅰ①', '刑訴§300', '刑法§277Ⅱ'], text: '本案也可能涉及傷害致死罪。請雙方就這個罪名一併辯論。', next: 'J4.lesser.020' },
  { id: 'J4.lesser.020', cam: 'prosecutor', who: 'prosecutor', text: '檢方認為是殺人。傷都在頭上，羅永峻還被打了三下。', next: 'J4.lesser.030' },
  { id: 'J4.lesser.030', cam: 'defender', who: 'defender', text: '我們主張被告沒有動手，兩個罪名都不成立。', branch: [{ if: has('argued'), to: 'J4.step.200' }], next: 'J4.step.100' },

  // ── 辯論 ──
  { id: 'J4.argue.010', cam: 'prosecutor', step: '辯論', set: [set('argued', true)], who: 'prosecutor', law: ['刑訴§289Ⅰ①'], text: '監視器拍到他的車，帳冊是他拿走的。隔天，他還要證人說沒聽到吵架。', next: 'J4.argue.015' },
  { id: 'J4.argue.015', if: ev('E4', true), cam: 'prosecutor', who: 'prosecutor', text: '他說他只是去扶人。可是，為什麼不叫救護車？', next: 'J4.argue.020' },
  { id: 'J4.argue.020', if: ev('E5', false), cam: 'prosecutor', who: 'prosecutor', text: '而且，他在警局也承認動手了。', next: 'J4.argue.030',
    choices: [
      { id: 'stop', text: '立刻制止：那份筆錄沒有證據能力，不能引用。', verdict: 'ok', law: ['刑訴§155Ⅱ', '刑訴§158-2Ⅰ'],
        why: '已經排除的證據，辯論時也不能再拿出來說。當場制止，並說清楚法院不會考慮。', set: [set('e5talk', 'stop')], next: 'J4.argue.025' },
      { id: 'later', text: '等他說完，再提醒他注意。', verdict: 'flaw', law: ['刑訴§155Ⅱ', '刑訴§158-2Ⅰ'],
        why: '已經排除的證據，要當場制止。等到說完再提醒，話都已經說出去了。', set: [set('e5talk', 'later')], next: 'J4.argue.027' },
      { id: 'skip', text: '不處理，反正我們不會採用。', verdict: 'flaw', law: ['刑訴§155Ⅱ', '刑訴§158-2Ⅰ'],
        why: '已經排除的證據，辯論時也不能再拿出來說。不制止，別人會以為法院接受了這句話。', set: [set('e5talk', 'skip')], next: 'J4.argue.027' },
    ] },
  { id: 'J4.argue.025', if: ev('E5', false), cam: 'prosecutor', who: 'presiding', law: ['刑訴§155Ⅱ'], text: '請停止。那份筆錄已經排除，不能引用，法院也不會考慮。', next: 'J4.argue.040' },
  { id: 'J4.argue.027', if: ev('E5', false), cam: 'defender', who: 'defender', law: ['刑訴§155Ⅱ'], text: '那份筆錄已經排除了，檢察官不能引用。請審判長處理。', next: 'J4.argue.028' },
  { id: 'J4.argue.028', if: ev('E5', false), cam: 'prosecutor', who: 'presiding', text: '剛才那句話，法院不會考慮。請檢察官不要再提。', next: 'J4.argue.040' },
  { id: 'J4.argue.030', if: ev('E5', true), cam: 'prosecutor', who: 'prosecutor', text: '他自己也在警局說過：「後來我有動手。」', next: 'J4.argue.040' },
  { id: 'J4.argue.040', cam: 'defendant', who: 'defendant', law: ['刑訴§289Ⅰ②'], text: '我拿了公司的錢，是我不對。可是，我沒有殺人。', next: 'J4.argue.050' },
  { id: 'J4.argue.050', if: { eq: ['f.j3.o2', 'overrule'] }, cam: 'defender', who: 'defender', law: ['刑訴§289Ⅰ③'], text: '沒有人看到他動手。蔡萬壽在法庭上說了，他沒有看到臉。', next: 'J4.argue.055' },
  { id: 'J4.argue.055', if: { not: { eq: ['f.j3.o2', 'overrule'] } }, cam: 'defender', who: 'defender', law: ['刑訴§289Ⅰ③'], text: '沒有人看到他動手。扳手上的 DNA，三個人都有。', next: 'J4.argue.060' },
  { id: 'J4.argue.060', if: both(j2('gao'), { eq: ['f.j3.o4', 'overrule'] }), cam: 'defender', who: 'defender', text: '高啟仁要錢要不到，那天晚上也在後巷。這個疑點，檢方沒有解釋。', next: 'J4.argue.065' },
  { id: 'J4.argue.065', if: { not: both(j2('gao'), { eq: ['f.j3.o4', 'overrule'] }) }, cam: 'defender', who: 'defender', text: '後門的鎖壞了兩個星期，誰都進得去。檢方只看著被告一個人。', next: 'J4.step.200' },

  // ── 程序選單二：辯論之後 ──
  { id: 'J4.step.200', cam: 'clerk', stage: [{ hold: null, who: 'daughter' }], step: '程序進行', text: '事實和法律都辯論過了。接下來要進行哪一步？',
    choices: [
      { id: 'family', if: no('family'), text: '請羅以恩就科刑表示意見。', verdict: 'ok', law: ['刑訴§289Ⅱ', '刑訴§455-47'],
        why: '科刑辯論之前，要給到場的被害人家屬和訴訟參與人表示意見的機會。', next: 'J4.family.010' },
      { id: 'sargue', if: both(has('family'), no('sargued')), text: '請雙方就科刑的範圍辯論。', verdict: 'ok', law: ['刑訴§289Ⅱ'],
        why: '家屬表示過意見，再請雙方就科刑辯論。順序一樣是檢察官、被告、辯護人。', next: 'J4.sargue.010' },
      { id: 'sargueEarly', if: both(no('family'), no('sargued')), text: '請雙方就科刑的範圍辯論。', verdict: 'flaw', law: ['刑訴§289Ⅱ', '刑訴§455-47'],
        why: '科刑辯論之前，要先給到場的被害人家屬和訴訟參與人表示意見的機會。', next: 'J4.sargue.010' },
      { id: 'lesser', if: { not: lesser }, text: '告知被告可能涉及傷害致死罪，請雙方補充辯論。', verdict: 'ok', law: ['刑訴§95Ⅰ①', '刑訴§289Ⅲ', '刑訴§300'],
        why: '判決可能改用起訴以外的罪名時，要先告知被告。已經辯論過，也可以再請雙方辯論。', next: 'J4.lesser.010' },
      { id: 'final', if: both(has('sargued'), has('family')), text: '問被告最後還有沒有話要說。', verdict: 'ok', law: ['刑訴§290'],
        why: '宣示辯論終結之前，最後要問被告有沒有陳述。這是他在判決之前最後一次說話的機會。', next: 'J4.final.010' },
      { id: 'finalSkip', if: both(has('sargued'), no('family')), text: '問被告最後還有沒有話要說。', verdict: 'flaw', law: ['刑訴§289Ⅱ', '刑訴§455-47'],
        why: '羅以恩還沒有機會對科刑表示意見，審理就要結束了。他是訴訟參與人，也是被害人的女兒。', next: 'J4.final.010' },
      { id: 'finalEarly', if: both(no('sargued'), no('warnF')), text: '問被告最後還有沒有話要說。', verdict: 'flaw', law: ['刑訴§289Ⅱ', '刑訴§290'],
        why: '最後陳述要放在最後。科刑的範圍還沒有辯論，現在問就太早了。', next: 'J4.step.290' },
      { id: 'close', if: has('sargued'), text: '宣示辯論終結。', verdict: 'illegal', err: 'ERR_NO_FINAL_STATEMENT', law: ['刑訴§290', '刑訴§379⑪'],
        why: '宣示辯論終結之前，最後一定要問被告有沒有陳述。漏掉這一步，判決會當然違背法令。', next: 'J4.close.010' },
    ] },
  { id: 'J4.step.290', cam: 'judgeLeft', set: [set('warnF', true)], who: 'judge_a', text: '科刑的範圍還沒有辯論。最後陳述，要放在最後。', next: 'J4.step.200' },

  { id: 'J4.family.010', cam: 'victim', stage: [{ hold: 'paper', who: 'daughter' }], step: '家屬表示意見', set: [set('family', true)], who: 'daughter', law: ['刑訴§289Ⅱ', '刑訴§455-47'], text: '我媽媽每天都會幫我留一碗湯。那天晚上，湯還放在電鍋裡。', next: 'J4.family.020' },
  { id: 'J4.family.020', cam: 'victim', who: 'daughter', text: '我不知道是不是他。我只希望判決寫清楚，那天晚上發生過什麼。', next: 'J4.family.030' },
  { id: 'J4.family.030', cam: 'victim', text: '他拿著一張紙，停在那裡，說不出話。法庭裡很安靜。',
    choices: [
      { id: 'wait', text: '不催他，讓他慢慢說完。', verdict: 'ok', law: ['刑訴§289Ⅱ', '刑訴§455-47'],
        why: '表示意見的機會，是法律給他的。他需要時間，就給他時間。', next: 'J4.family.040' },
      { id: 'cut', text: '提醒他，只要說希望判多重就好。', verdict: 'flaw', law: ['刑訴§289Ⅱ', '刑訴§455-47'],
        why: '他失去了什麼、有什麼感受，本來就和科刑有關。不必要的打斷，會讓這個機會只剩下形式。', next: 'J4.family.050' },
      { id: 'stop', text: '說不下去的話，請他坐下，改用書面。', verdict: 'flaw', law: ['刑訴§289Ⅱ', '刑訴§455-47'],
        why: '他人在法庭，也準備了要說的話。只是停頓一下，不必急著結束。', next: 'J4.family.050' },
    ] },
  { id: 'J4.family.040', cam: 'victim', who: 'daughter', text: '我爸爸叫羅永峻，我媽媽叫何素雲。請大家記得他們的名字。', next: 'J4.step.200' },
  { id: 'J4.family.050', cam: 'victim', text: '羅以恩點點頭，坐了下來。那張紙，還有一半沒唸。', next: 'J4.step.200' },

  { id: 'J4.sargue.010', cam: 'prosecutor', step: '科刑辯論', set: [set('sargued', true)], who: 'prosecutor', law: ['刑訴§289Ⅱ', '刑法§271Ⅰ'], text: '兩條人命，事後還要證人說謊。檢方請求判處死刑。', next: 'J4.sargue.020' },
  { id: 'J4.sargue.020', cam: 'defendant', who: 'defendant', text: '我沒有殺人。該判多重，我不知道要說什麼。', next: 'J4.sargue.030' },
  { id: 'J4.sargue.030', cam: 'defender', who: 'defender', law: ['憲判8'], text: '我們主張無罪。退一步說，本案也不是情節最嚴重的情形，不能判死刑。', next: 'J4.step.200' },

  { id: 'J4.final.010', cam: 'defendant', step: '最後陳述', set: [set('final', true)], who: 'presiding', law: ['刑訴§290'], text: '辯論終結之前，你還有沒有最後要說的話？', next: 'J4.final.020' },
  { id: 'J4.final.020', cam: 'defendant', who: 'defendant', anim: { defendant: 'sad' }, text: '我每天都會想到，他們倒在那裡的樣子。', next: 'J4.final.030' },
  { id: 'J4.final.030', cam: 'defendant', who: 'defendant', text: '我沒有救他們，轉身就走。這件事，我一輩子都對不起羅小姐。', next: 'J4.close.010' },

  // ── 辯論終結，定宣判期日 ──
  { id: 'J4.close.010', cam: 'bench', step: '辯論終結', who: 'presiding', text: '本案辯論終結。', next: 'J4.close.015' },
  { id: 'J4.close.015', if: no('final'), cam: 'defendant', text: '沈柏舟好像想說什麼，又把話吞了回去。', next: 'J4.close.020' },
  { id: 'J4.close.020', if: on('0520'), cam: 'clerk', step: '定宣判期日', who: 'clerk', text: '審判長，宣判要定在哪一天？', next: 'J4.close.021',
    choices: [
      { id: 'soon', text: '六月四日，星期五。', verdict: 'ok', law: ['刑訴§311'],
        why: '合議審判的案件，要在辯論終結後三星期內宣判。', set: [set('sentence', '2027-06-04')], next: 'J4.close.030' },
      { id: 'far', text: '七月二日，星期五。', verdict: 'flaw', law: ['刑訴§311'],
        why: '合議審判的案件，要在辯論終結後三星期內宣判。超過了，就要有案情繁雜或特殊的情形。', set: [set('sentence', '2027-07-02')], next: 'J4.close.030' },
      { id: 'farWhy', text: '七月二日，並說明案情繁雜的理由。', verdict: 'discretion', law: ['刑訴§311'],
        why: '原則上三星期內宣判，案情繁雜或有特殊情形時可以延後。有沒有到這個程度，由法院判斷。', set: [set('sentence', '2027-07-02')], next: 'J4.close.030' },
    ] },
  { id: 'J4.close.021', if: on('0525'), cam: 'clerk', step: '定宣判期日', who: 'clerk', text: '審判長，宣判要定在哪一天？', next: 'J4.close.022',
    choices: [
      { id: 'soon', text: '六月十一日，星期五。', verdict: 'ok', law: ['刑訴§311'],
        why: '合議審判的案件，要在辯論終結後三星期內宣判。', set: [set('sentence', '2027-06-11')], next: 'J4.close.030' },
      { id: 'far', text: '七月九日，星期五。', verdict: 'flaw', law: ['刑訴§311'],
        why: '合議審判的案件，要在辯論終結後三星期內宣判。超過了，就要有案情繁雜或特殊的情形。', set: [set('sentence', '2027-07-09')], next: 'J4.close.030' },
      { id: 'farWhy', text: '七月九日，並說明案情繁雜的理由。', verdict: 'discretion', law: ['刑訴§311'],
        why: '原則上三星期內宣判，案情繁雜或有特殊情形時可以延後。有沒有到這個程度，由法院判斷。', set: [set('sentence', '2027-07-09')], next: 'J4.close.030' },
    ] },
  { id: 'J4.close.022', if: on('0601'), cam: 'clerk', step: '定宣判期日', who: 'clerk', text: '審判長，宣判要定在哪一天？', next: 'J4.close.030',
    choices: [
      { id: 'soon', text: '六月十八日，星期五。', verdict: 'ok', law: ['刑訴§311'],
        why: '合議審判的案件，要在辯論終結後三星期內宣判。', set: [set('sentence', '2027-06-18')], next: 'J4.close.030' },
      { id: 'far', text: '七月十六日，星期五。', verdict: 'flaw', law: ['刑訴§311'],
        why: '合議審判的案件，要在辯論終結後三星期內宣判。超過了，就要有案情繁雜或特殊的情形。', set: [set('sentence', '2027-07-16')], next: 'J4.close.030' },
      { id: 'farWhy', text: '七月十六日，並說明案情繁雜的理由。', verdict: 'discretion', law: ['刑訴§311'],
        why: '原則上三星期內宣判，案情繁雜或有特殊情形時可以延後。有沒有到這個程度，由法院判斷。', set: [set('sentence', '2027-07-16')], next: 'J4.close.030' },
    ] },
  { id: 'J4.close.030', cam: 'defense', step: '閉庭', who: 'presiding', law: ['法槌使用要點一'], text: '宣判的日期記明筆錄，不另外通知。閉庭。', next: 'J4.close.040' },
  { id: 'J4.close.040', cam: 'bench', stage: [{ gavel: 1 }, { exit: 'bailiff', door: 'custody' }, { exit: 'defendant', door: 'custody' }], anim: { defendant: 'calm' }, text: '法槌落下。沈柏舟離開之前，朝羅以恩的方向低下頭。羅以恩沒有看過去。', next: 'J4.close.050' },
  { id: 'J4.close.050', fade: true, cam: 'gallery', stage: [{ clear: true }], text: '法庭空了。接下來，三位法官要關起門來，決定他有沒有罪。', next: 'END' },
], 'J4', 'judge', COURT, [{ card: 'coat', after: 'exh.147' }, { card: 'book', before: 'exh.160' }]);

const ALL: RoleId[] = ['presiding', 'judge_a', 'judge_b', 'prosecutor', 'defender', 'defendant', 'daughter'];
export const docs: Doc[] = [...files, ...records,
  { id: 'j4.fang', title: '審判筆錄：鑑定人方靜儀（節本）', for: ALL, if: { any: [is('o5', 'sustain'), is('o5', 'overrule'), is('o5', 'late')] }, mark: [{ if: is('fangOath', 'none'), text: '結文：空白' }],
    body: ['兩人都死於頭部鈍力傷，羅永峻三處，何素雲一處。', '死亡時間約 21:30 到 23:30，無法再縮小。', { if: is('o5', 'overrule'), text: '傷口的位置和慣用右手的人相符，但換個角度或換一隻手，也可能造成同樣的傷。' }, '羅永峻左前臂是防禦傷。看不出是一個人還是兩個人打的，也看不出誰先受傷。'] },
  { id: 'j4.qiu', title: '審判筆錄：鑑定人邱彥衡（節本）', for: ALL, if: { any: [is('o6', 'sustain'), is('o6', 'overrule'), is('o6', 'late')] },
    body: ['被告有憂鬱症病史。行為時辨識和控制的能力，沒有到顯著減低的程度。', '現在聽得懂問題，能和律師討論，有能力為自己辯護。', { if: is('o6', 'sustain'), text: '沒有發現被告裝病。' }, { if: is('o6', 'overrule'), text: '被問到被告是不是會預謀殺人，回答「這不是鑑定能回答的」。' }] },
  { id: 'j4.accused', title: '審判筆錄：訊問被告（節本）', for: ALL, if: has('asked'),
    body: ['在車上和太太講完電話，過了一會兒才進去。進去的時候，兩人已經倒在地上。', { if: { eq: ['ev.E4.investigated', true] }, text: '袖口的血，是去扶羅永峻的時候沾到的。' }, '怕挪用的事被發現，拿了帳冊就走，沒有報警。', '之後保持緘默。'] },
  { id: 'j4.argue', title: '審判筆錄：辯論（節本）', for: ALL, if: has('sargued'),
    body: ['檢察官：車輛進出、拿走帳冊、要求證人說謊，都指向被告。請求判處死刑。', '被告：承認挪用公司的錢，否認殺人。', '辯護人：沒有人看到被告動手，請求判決無罪。退一步說，也不是情節最嚴重的情形。',
      { if: lesser, text: '審判長已經告知被告可能涉及傷害致死罪，並請雙方一併辯論。' }, { if: is('e5talk', 'stop'), text: '檢察官引用警詢筆錄時，經審判長當場制止。' }] },
];
