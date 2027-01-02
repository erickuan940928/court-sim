// 第二個案件「一張提款卡」　法官線第二章：他那時候怎麼想。2027 年 5 月 25 日審判。
// 情節（f.m）查得到幾項，要看第一章准了哪些證據（f.m1）；第一章駁回的，今天還可以改變決定。
// 范育誠的回答不管真相是哪一種都一樣，不能從台詞猜出答案。設定見 docs/CASE.md C48。內容照搬，不要改字。
//
// 旗標（都在 f.m2，第三章會用）：
//   su    'read' | 'skip'            蘇玉琴的筆錄有沒有告以要旨     guess 'stop' | 'let'       問證人的個人意見
//   chat  'now' | 'no'               第一章沒有要完整的對話          bank  'now' | 'no'         第一章駁回的貸款資料
//   report 'now' | 'no'              第一章駁回的報案紀錄            past  'out' | 'read'       記過紀錄
//   first 'open' | 'all' | 'sorry'   第一個問題                      qask、qout、qloan、qlate   'open' | 'lead'  怎麼問
//   key   'moment' | 'yesno' | 'none' 最後一個問題                   deal  'early' | 'late' | 'no'  調解
//   last  'listen' | 'cut'           最後陳述
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';
import { docs as before } from './m1.ts';

export const chapter: Chapter = {
  id: 'M2', title: '第二章　他那時候怎麼想', order: 2, case: 'card', after: 'M1', me: 'judge_b',
  brief: '審判的日子。證據會說一些話，他也會說一些話。怎麼問，會決定你聽得到什麼。',
  start: 'M2.open.010', date: '2027-05-25 09:20', audience: 0, cast: { clerk_plain: 'deskLeft' },
  titles: { prosecutor_inv: '檢察官', su: '被害人' },
  init: [{ set: ['role', 'judge.single'] }, { run: 'dealM' }, { set: ['f.m1', { panel: 'one', form: 'wait', right: 'tell', law: 'aid', plea: 'deny', point: 'mind', chat: 'whole', su: 'paper', bank: 'yes', past: 'no', report: 'yes', pay: 'med' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.m2.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.m2.' + path, value] });
const was = (path: string, value: unknown): Cond => ({ eq: ['f.m1.' + path, value] });
const m = (path: string): Cond => ({ flag: 'f.m.' + path });
const no = (cond: Cond): Cond => ({ not: cond });
const any = (...any: Cond[]): Cond => ({ any });
const both = (...all: Cond[]): Cond => ({ all });
/** 看過完整的對話、查過貸款資料、查過報案紀錄 */
export const seen = { ask: any(was('chat', 'whole'), is('chat', 'now')), loan: any(was('bank', 'yes'), is('bank', 'now')), late: any(was('report', 'yes'), is('report', 'now')) };
/** 有法律扶助的律師 */
export const aided: Cond = any(was('law', 'aid'), was('law', 'pause'));
const called = was('su', 'call');
const court: StageCue[] = [{ clear: true }, { audience: 3 }, { remove: 'citizen_2' }, { put: 'clerk', seat: 'clerk' }, { put: 'prosecutor_inv', seat: 'prosecutor' }, { put: 'fan', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }, { gavel: 1 }];

export const nodes: Node[] = [
  // ── 開庭以前 ──
  { id: 'M2.open.010', scene: 'office', cam: 'deskLeft', light: 'day', step: '開庭以前', date: '2027-05-25 09:20', stage: [{ lay: 'files', at: 'desk' }], who: 'clerk_plain', text: '還有四十分鐘開庭。這一個月調回來的東西，都放在最上面。', next: 'M2.open.020' },
  { id: 'M2.open.020', if: both(was('bank', 'yes'), m('loan')), cam: 'deskTop', stage: [{ lay: 'oldLoan', at: 'desk' }], text: '銀行回函：兩年前，他向銀行貸款八萬元買機車。那一次，不用交提款卡。', next: 'M2.open.030' },
  { id: 'M2.open.030', if: both(was('bank', 'yes'), no(m('loan'))), cam: 'deskTop', stage: [{ lay: 'noLoan', at: 'desk' }], text: '銀行回函：查不到他向銀行貸過款的紀錄。', next: 'M2.open.040' },
  { id: 'M2.open.040', if: both(was('report', 'yes'), m('late')), cam: 'deskTop', stage: [{ lay: 'reportLate', at: 'desk' }], text: '派出所回函：他九月十八日來報案。那時候，錢已經被領走四天了。', next: 'M2.open.050' },
  { id: 'M2.open.050', if: both(was('report', 'yes'), no(m('late'))), cam: 'deskTop', stage: [{ lay: 'reportSame', at: 'desk' }], text: '派出所回函：九月十四日下午五點五十分，他來報案。就是錢被領走的那一天。', next: 'M2.open.060' },
  { id: 'M2.open.060', if: both(was('report', 'no'), was('bank', 'no')), cam: 'deskTop', stage: [{ lay: 'files', at: 'desk' }], text: '你翻了一遍。貸款資料、報案紀錄，你都沒有准，卷裡也就沒有。', next: 'M2.open.070' },
  { id: 'M2.open.070', if: was('pay', 'med'), cam: 'deskTop', stage: [{ lay: 'dealPaper', at: 'desk' }], set: [set('deal', 'early')], law: ['刑訴§271-4Ⅰ'], text: '調解筆錄：范育誠每個月賠三千元，分四十個月。蘇玉琴簽了名。', next: 'M2.open.080' },
  { id: 'M2.open.080', if: aided, cam: 'deskLeft', who: 'clerk_plain', law: ['刑訴§95Ⅰ③'], text: '法律扶助准了。今天溫若瑾律師會來，他昨天下午已經來看過卷。', next: 'M2.open.090' },
  { id: 'M2.open.090', if: no(aided), cam: 'deskLeft', who: 'clerk_plain', text: '他還是一個人來。剛才在走廊，他問我等一下要坐哪裡。', next: 'M2.court.001' },

  // ── 5/25 審判 ──
  { id: 'M2.court.001', fade: true, scene: 'court', cam: 'bench', step: '開庭', date: '2027-05-25 10:00', stage: court, next: 'M2.court.002' },
  { id: 'M2.court.002', if: aided, stage: [{ put: 'defender', seat: 'defender' }], next: 'M2.court.003' },
  { id: 'M2.court.003', if: no(called), stage: [{ put: 'su', seat: 'guest7' }], next: 'M2.court.010' },
  { id: 'M2.court.010', if: no(called), cam: 'bench', text: '你敲下法槌。今天要把證據看完，也要把他的話聽完。', next: 'M2.court.020' },
  { id: 'M2.court.020', if: called, cam: 'bench', text: '你敲下法槌。蘇玉琴今天是證人，先在外面等。', next: 'M2.court.030' },
  { id: 'M2.court.030', if: aided, cam: 'defense', text: '溫若瑾坐在范育誠旁邊，把卷宗翻到貼了標籤的那一頁。', next: 'M2.court.040' },
  { id: 'M2.court.040', if: no(aided), cam: 'defendant', text: '范育誠旁邊的位子還是空的。他坐下來，先看了一眼那張椅子。', next: 'M2.court.050' },
  { id: 'M2.court.050', cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§286', '刑法§30Ⅰ', '洗防§19Ⅰ'], text: '被告寄出提款卡、說出密碼，他可以預見會被拿去騙人。請依幫助詐欺、幫助洗錢論罪。', next: 'M2.court.060' },
  { id: 'M2.court.060', cam: 'defendant', law: ['刑訴§287', '刑訴§95Ⅰ'], text: '你再告訴他一次有哪些權利。范育誠點頭：「我還是一樣，我真的不知道。」', next: 'M2.su.010' },

  // ── 蘇玉琴 ──
  { id: 'M2.su.010', if: no(called), cam: 'benchTop', step: '被騙的經過', stage: [{ lay: 'suPaper', at: 'bench' }], law: ['刑訴§288Ⅱ', '刑訴§165Ⅰ'], text: '蘇玉琴的筆錄：有人說他的健保卡被盜用，要他把錢轉到「安全帳戶」。', next: 'M2.su.020',
    choices: [
      { id: 'read', text: '說明筆錄的重點，再問雙方有沒有意見。', verdict: 'ok', law: ['刑訴§288Ⅱ', '刑訴§165Ⅰ', '刑訴§288-1Ⅰ'],
        why: '沒有爭執的筆錄，可以只說重點，不用一個字一個字念。不過每調查完一項，都要問當事人有沒有意見。', set: [set('su', 'read')], next: 'M2.chat.010' },
      { id: 'skip', text: '大家都看過了，直接看下一項。', verdict: 'flaw', law: ['刑訴§165Ⅰ', '刑訴§288-1Ⅰ', '刑訴§155Ⅱ'],
        why: '證據要在法庭上經過合法的調查，才能寫進判決。省掉這一步，這份筆錄後面就不能用。', set: [set('su', 'skip')], next: 'M2.su.020' },
    ] },
  { id: 'M2.su.020', if: is('su', 'skip'), cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§165Ⅰ', '刑訴§288-1Ⅰ'], text: '法官，這份筆錄還沒有告以要旨，也還沒有問我們的意見。', next: 'M2.su.030' },
  { id: 'M2.su.030', if: is('su', 'skip'), cam: 'clerk', law: ['刑訴§288-1Ⅰ'], text: '你把重點說了一遍，補問雙方的意見。書記官把那一行補進筆錄。', next: 'M2.su.040' },
  { id: 'M2.su.040', if: called, cam: 'witness', step: '被騙的經過', stage: [{ enter: 'su', door: 'public', seat: 'witness' }], law: ['刑訴§186Ⅰ', '刑訴§187Ⅰ'], text: '蘇玉琴慢慢走到應訊台前。他念完結文，簽了名。', next: 'M2.su.050' },
  { id: 'M2.su.050', if: called, cam: 'witness', who: 'su', text: '他說我的健保卡被盜用，叫我把錢轉到安全帳戶。我轉完，電話就打不通了。', next: 'M2.su.060' },
  { id: 'M2.su.060', if: called, cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§160'], text: '你覺得，被告和騙你的人，是不是一起的？', next: 'M2.su.070',
    choices: [
      { id: 'stop', text: '「這是在問個人意見。請問他看到、聽到的事。」', verdict: 'ok', law: ['刑訴§160'],
        why: '他沒有見過范育誠，也不知道帳戶是怎麼來的。沒有實際經驗做基礎的猜測，不能當證據。', set: [set('guess', 'stop')], next: 'M2.su.070' },
      { id: 'let', text: '讓他回答。他是被害人，聽聽他的想法。', verdict: 'flaw', law: ['刑訴§160'],
        why: '他可以表示意見，但不是在作證的時候。這時候說的猜測會寫進筆錄，看起來就像證據。', set: [set('guess', 'let')], next: 'M2.su.090' },
    ] },
  { id: 'M2.su.070', if: is('guess', 'stop'), cam: 'prosecutor', who: 'prosecutor_inv', text: '我換一個問題。在這件事以前，你認不認識被告？', next: 'M2.su.080' },
  { id: 'M2.su.080', if: is('guess', 'stop'), cam: 'witness', who: 'su', text: '不認識。我第一次看到他，就是在這個地方。', next: 'M2.su.100' },
  { id: 'M2.su.090', if: is('guess', 'let'), cam: 'witness', who: 'su', text: '……我不知道。可是錢是進了他的帳戶，不然呢？', next: 'M2.su.100' },
  { id: 'M2.su.100', if: called, fade: true, cam: 'crowd', date: '2027-05-25 10:25', stage: [{ put: 'su', seat: 'guest7' }], text: '作證結束。法警扶蘇玉琴到旁聽席坐下，他說了聲謝謝。', next: 'M2.chat.010' },

  // ── 對話紀錄 ──
  { id: 'M2.chat.010', if: was('chat', 'part'), cam: 'benchTop', step: '對話紀錄', stage: [{ lay: 'loanChat', at: 'bench' }], law: ['刑訴§165-1Ⅱ', '刑訴§163Ⅱ'], text: '卷裡只有最後兩天的對話：卡片寄到哪裡、密碼是什麼、什麼時候撥款。', next: 'M2.chat.020',
    choices: [
      { id: 'now', text: '請他拿出手機，把前面的對話也當庭看一遍。', verdict: 'ok', law: ['刑訴§163Ⅱ', '刑訴§165-1Ⅱ'],
        why: '上次沒有請他交出來，今天還來得及。電子的紀錄，要用適當的方式讓雙方都看到內容。', set: [set('chat', 'now')], next: 'M2.chat.020' },
      { id: 'no', text: '這兩天就夠了，不用再看。', verdict: 'flaw', law: ['刑訴§163Ⅱ', '刑訴§2Ⅰ'],
        why: '爭點是他當時怎麼想，前面的對話是最直接的線索。沒有看，就不知道自己漏掉了什麼。', set: [set('chat', 'no')], next: 'M2.chat.040' },
    ] },
  { id: 'M2.chat.020', if: both(seen.ask, m('ask')), cam: 'benchTop', step: '對話紀錄', stage: [{ lay: 'chatAsk', at: 'bench' }], law: ['刑訴§165-1Ⅱ'], text: '對話一共十一天。第六天他問：「這樣會不會變成人頭帳戶？」對方說，放心。', next: 'M2.chat.030' },
  { id: 'M2.chat.030', if: both(seen.ask, no(m('ask'))), cam: 'benchTop', step: '對話紀錄', stage: [{ lay: 'chatLoan', at: 'bench' }], law: ['刑訴§165-1Ⅱ'], text: '對話一共十一天，從頭到尾都在談貸款：借多少、分幾期、要準備什麼資料。', next: 'M2.bank.010' },
  { id: 'M2.chat.040', if: is('chat', 'no'), cam: 'defendant', text: '范育誠的手本來已經伸進口袋。聽你這樣說，他又把手放回膝蓋上。', next: 'M2.bank.010' },

  // ── 帳戶明細 ──
  { id: 'M2.bank.010', if: m('out'), cam: 'benchTop', step: '帳戶明細', stage: [{ lay: 'bankOut', at: 'bench' }], law: ['刑訴§165Ⅰ'], text: '交易明細：寄出前一天，領走八千七百元，剩下四十二元。', next: 'M2.bank.020' },
  { id: 'M2.bank.020', if: m('out'), cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§288-2'], text: '先把錢領光，再把卡片寄出去。檢方認為，他那時候就在防對方了。', next: 'M2.bank.030' },
  { id: 'M2.bank.030', if: no(m('out')), cam: 'benchTop', step: '帳戶明細', stage: [{ lay: 'bankLeft', at: 'bench' }], law: ['刑訴§165Ⅰ'], text: '交易明細：寄出的時候還有八千七百元。後來，這些錢也一起被領走了。', next: 'M2.bank.040' },
  { id: 'M2.bank.040', if: no(m('out')), cam: 'defendant', who: 'fan', text: '那八千七百元，是我要繳房租的。', next: 'M2.loan.010' },

  // ── 貸款資料、報案紀錄、記過 ──
  { id: 'M2.loan.010', if: was('bank', 'no'), cam: 'prosecutor', step: '以前的貸款', who: 'prosecutor_inv', law: ['刑訴§163Ⅱ', '刑訴§163-2Ⅱ②'], text: '上次駁回的貸款資料，檢方還是認為很重要。銀行說，今天就能傳真過來。', next: 'M2.loan.020',
    choices: [
      { id: 'now', text: '改變決定：現在調。', verdict: 'ok', law: ['刑訴§163Ⅱ', '刑訴§163-2Ⅰ'],
        why: '他說自己是為了貸款，以前有沒有貸過款，和爭點有關。發現上次的決定不對，判決以前都還可以改。', set: [set('bank', 'now')], next: 'M2.loan.020' },
      { id: 'no', text: '維持上次的決定，不調。', verdict: 'flaw', law: ['刑訴§163-2Ⅱ②', '刑訴§163Ⅱ'],
        why: '法院可以不調查沒有關係的證據，可是這一項有關係。堅持原來的決定，不會讓它變成對的。', set: [set('bank', 'no')], next: 'M2.report.010' },
    ] },
  { id: 'M2.loan.020', if: both(seen.loan, m('loan')), cam: 'benchTop', step: '以前的貸款', stage: [{ lay: 'oldLoan', at: 'bench' }], law: ['刑訴§165Ⅰ'], text: '銀行回函：兩年前貸款八萬元，買機車。那一次交了薪資單和身分證，沒有交提款卡。', next: 'M2.loan.030' },
  { id: 'M2.loan.030', if: both(seen.loan, no(m('loan'))), cam: 'benchTop', step: '以前的貸款', stage: [{ lay: 'noLoan', at: 'bench' }], law: ['刑訴§165Ⅰ'], text: '銀行回函：查無貸款紀錄。雙方都說沒有意見。', next: 'M2.report.010' },
  { id: 'M2.report.010', if: was('report', 'no'), cam: 'defendant', step: '報案紀錄', who: 'fan', law: ['刑訴§163Ⅰ', '刑訴§163Ⅱ'], text: '上次說的報案紀錄……可以再查一次嗎？我真的有去派出所。', next: 'M2.report.020',
    choices: [
      { id: 'now', text: '改變決定：請派出所現在傳真過來。', verdict: 'ok', law: ['刑訴§163Ⅱ', '刑訴§2Ⅰ'],
        why: '什麼時候報案、說了什麼，可能對他有利，也可能不利。對被告的利益有重大關係，法院要主動注意。', set: [set('report', 'now')], next: 'M2.report.020' },
      { id: 'no', text: '「這個上次已經說過了。」', verdict: 'flaw', law: ['刑訴§163Ⅱ', '刑訴§2Ⅰ'],
        why: '他第二次提出來，你還是沒有告訴他理由，也沒有想過上次的決定對不對。', set: [set('report', 'no')], next: 'M2.past.010' },
    ] },
  { id: 'M2.report.020', if: both(seen.late, m('late')), cam: 'benchTop', step: '報案紀錄', stage: [{ lay: 'reportLate', at: 'bench' }], law: ['刑訴§165Ⅰ'], text: '派出所回函：九月十八日上午報案。他說帳戶不能用，懷疑自己被騙。', next: 'M2.report.030' },
  { id: 'M2.report.030', if: both(seen.late, no(m('late'))), cam: 'benchTop', step: '報案紀錄', stage: [{ lay: 'reportSame', at: 'bench' }], law: ['刑訴§165Ⅰ'], text: '派出所回函：九月十四日下午五點五十分報案。他說帳戶不能用，懷疑自己被騙。', next: 'M2.past.010' },
  { id: 'M2.past.010', if: was('past', 'yes'), cam: 'prosecutor', step: '記過紀錄', who: 'prosecutor_inv', law: ['刑訴§163-2Ⅱ②'], text: '下一項，是被告高中時的記過紀錄。原因是偷拿同學的錢。', next: 'M2.past.020',
    choices: [
      { id: 'out', text: '收回上次的決定：這和爭點沒有關係，不調查。', verdict: 'ok', law: ['刑訴§163-2Ⅱ②', '刑訴§154Ⅱ'],
        why: '以前做錯過事，不能證明這一次他知道。沒有關係的證據，留在外面就好。', set: [set('past', 'out')], next: 'M2.ask.010' },
      { id: 'read', text: '照上次排好的，念出來。', verdict: 'flaw', law: ['刑訴§163-2Ⅱ②', '刑訴§154Ⅱ'],
        why: '念出來以後，所有人看他的眼光都變了，可是爭點一點也沒有比較清楚。', set: [set('past', 'read')], next: 'M2.past.020' },
    ] },
  { id: 'M2.past.020', if: is('past', 'read'), cam: 'defendant', who: 'fan', anim: { fan: 'sad' }, text: '……那是我十七歲的時候。老師說，寫完悔過書，就過去了。', next: 'M2.ask.010' },

  // ── 訊問被告 ──
  { id: 'M2.ask.010', cam: 'defendant', step: '訊問被告', anim: { fan: 'calm' }, law: ['刑訴§288Ⅲ', '刑訴§95Ⅰ②'], text: '證據看完了，最後才輪到問他。你提醒他，還是可以不回答。先問什麼？',
    choices: [
      { id: 'open', text: '「從你想借錢的那一天開始，慢慢說。」', verdict: 'ok', law: ['刑訴§96', '刑訴§98'],
        why: '要給他機會，從頭到尾連續說一次。先聽完，才知道哪裡需要追問。', set: [set('first', 'open')], next: 'M2.ask.050' },
      { id: 'all', text: '「一般人都知道不能寄卡片，你怎麼會不知道？」', verdict: 'flaw', law: ['刑訴§96', '刑法§13Ⅱ'],
        why: '這不是問題，是責備。他沒有辦法回答自己為什麼不知道，你也聽不到他當時的想法。', set: [set('first', 'all')], next: 'M2.ask.020' },
      { id: 'sorry', text: '「事情變成這樣，你後不後悔？」', verdict: 'flaw', law: ['刑訴§288Ⅲ', '刑訴§288Ⅳ'],
        why: '後不後悔和量刑有關，要等事實問完再談。現在就問，等於已經認定他做錯了。', set: [set('first', 'sorry')], next: 'M2.ask.030' },
    ] },
  { id: 'M2.ask.020', if: is('first', 'all'), cam: 'defendant', who: 'fan', anim: { fan: 'nervous' }, text: '……我不知道，我為什麼不知道。', next: 'M2.ask.040' },
  { id: 'M2.ask.030', if: is('first', 'sorry'), cam: 'defendant', who: 'fan', text: '後悔。可是我後悔，跟我那時候知不知道，不一樣吧。', next: 'M2.ask.040' },
  { id: 'M2.ask.040', if: no(is('first', 'open')), cam: 'bench', law: ['刑訴§96'], text: '你停了一下，換一個問法：請他從想借錢的那一天開始說。', next: 'M2.ask.050' },
  { id: 'M2.ask.050', cam: 'defendant', who: 'fan', anim: { fan: 'calm' }, text: '卡費逾期，銀行說我信用不夠。我上網填資料，半小時後，林專員就打來了。', next: 'M2.ask.060' },
  { id: 'M2.ask.060', cam: 'defendant', who: 'fan', text: '他說要幫我把帳戶做漂亮，銀行才會過。要有卡片，才能把錢存進去又領出來。', next: 'M2.ask.070' },
  { id: 'M2.ask.070', if: both(seen.ask, m('ask')), cam: 'defendant', law: ['刑訴§96', '刑訴§98'], text: '對話的第六天，他問過會不會變成人頭帳戶。這一句，你要怎麼問？', next: 'M2.ask.080',
    choices: [
      { id: 'open', text: '「你那時候，為什麼會問這一句？」', verdict: 'ok', law: ['刑訴§96'],
        why: '他可能是起了疑心，也可能只是聽過這個詞。讓他自己說，你才聽得到後面那一段。', set: [set('qask', 'open')], next: 'M2.ask.080' },
      { id: 'lead', text: '「你會這樣問，就表示你早就知道了，對不對？」', verdict: 'flaw', law: ['刑訴§96', '刑訴§98'],
        why: '答案已經放在問題裡了。他只能說對或不對，為什麼會問、聽到回答以後怎麼想，都沒有說出來。', set: [set('qask', 'lead')], next: 'M2.ask.090' },
    ] },
  { id: 'M2.ask.080', if: is('qask', 'open'), cam: 'defendant', who: 'fan', text: '新聞有講過，我就問一下。他說有合約，還傳名片給我。我想說……應該不會吧。', next: 'M2.ask.100' },
  { id: 'M2.ask.090', if: is('qask', 'lead'), cam: 'defendant', who: 'fan', anim: { fan: 'nervous' }, text: '不是……我沒有知道。……我不知道要怎麼講。', next: 'M2.ask.100' },
  { id: 'M2.ask.100', if: m('out'), cam: 'defendant', law: ['刑訴§96'], text: '寄出前一天，他把八千七百元領了出來。這一點，你要怎麼問？', next: 'M2.ask.110',
    choices: [
      { id: 'open', text: '「那八千七百元，你為什麼領出來？」', verdict: 'ok', law: ['刑訴§96'],
        why: '領光有好幾種可能：怕被拿走、要用錢、對方叫他領的。先問原因，不要先替他選一個。', set: [set('qout', 'open')], next: 'M2.ask.110' },
      { id: 'lead', text: '「你怕錢被拿走，才先領光的吧？」', verdict: 'flaw', law: ['刑訴§96', '刑訴§98'],
        why: '你替他想好了理由。他不管怎麼回答，聽起來都像在辯解。', set: [set('qout', 'lead')], next: 'M2.ask.120' },
    ] },
  { id: 'M2.ask.110', if: is('qout', 'open'), cam: 'defendant', who: 'fan', text: '那是我的生活費。……而且卡片要寄走，錢留在裡面，我要怎麼領？', next: 'M2.ask.130' },
  { id: 'M2.ask.120', if: is('qout', 'lead'), cam: 'defendant', who: 'fan', anim: { fan: 'nervous' }, text: '……也不是怕。就是，總不能留在裡面吧。', next: 'M2.ask.130' },
  { id: 'M2.ask.130', if: both(seen.loan, m('loan')), cam: 'defendant', law: ['刑訴§96'], text: '兩年前，他向銀行貸過款。這一點，你要怎麼問？', next: 'M2.ask.140',
    choices: [
      { id: 'open', text: '「上次貸款要交哪些東西？這次不一樣，你怎麼想？」', verdict: 'ok', law: ['刑訴§96'],
        why: '重點不是他貸過款，是他有沒有發現兩次不一樣，發現以後怎麼想。', set: [set('qloan', 'open')], next: 'M2.ask.140' },
      { id: 'lead', text: '「你明明貸過款，還說不懂？」', verdict: 'flaw', law: ['刑訴§98', '刑訴§96'],
        why: '辦過一次車貸，不代表什麼都懂。這句話讓他只想解釋自己很笨，不會說他當時有沒有懷疑。', set: [set('qloan', 'lead')], next: 'M2.ask.150' },
    ] },
  { id: 'M2.ask.140', if: is('qloan', 'open'), cam: 'defendant', who: 'fan', text: '那次車行都弄好了，我只有簽名。林專員說我現在信用不好，程序不一樣。', next: 'M2.ask.160' },
  { id: 'M2.ask.150', if: is('qloan', 'lead'), cam: 'defendant', who: 'fan', anim: { fan: 'nervous' }, text: '……我就是不懂，今天才會坐在這裡啊。', next: 'M2.ask.160' },
  { id: 'M2.ask.160', if: both(seen.late, m('late')), cam: 'defendant', law: ['刑訴§96'], text: '錢十四日被領走，他十八日才去報案。這一點，你要怎麼問？', next: 'M2.ask.170',
    choices: [
      { id: 'open', text: '「十四日到十八日，中間發生了什麼事？」', verdict: 'ok', law: ['刑訴§96'],
        why: '晚了四天，可能是在想要怎麼說，也可能是還在等對方。讓他把那幾天說一遍。', set: [set('qlate', 'open')], next: 'M2.ask.170' },
      { id: 'lead', text: '「拖了四天，是在想要怎麼說吧？」', verdict: 'flaw', law: ['刑訴§98', '刑訴§96'],
        why: '你只給他一種可能。那四天他做了什麼，還是沒有人知道。', set: [set('qlate', 'lead')], next: 'M2.ask.180' },
    ] },
  { id: 'M2.ask.170', if: is('qlate', 'open'), cam: 'defendant', who: 'fan', text: '卡刷不過，我以為是系統的問題。林專員叫我再等兩天，後來就找不到他了。', next: 'M2.ask.190' },
  { id: 'M2.ask.180', if: is('qlate', 'lead'), cam: 'defendant', who: 'fan', anim: { fan: 'nervous' }, text: '不是。……我那幾天一直在打他的電話。', next: 'M2.ask.190' },
  { id: 'M2.ask.190', if: both(seen.late, no(m('late'))), cam: 'defendant', who: 'fan', text: '下午刷卡刷不過，我打去銀行，才知道帳戶被警示。我馬上騎車去派出所。', next: 'M2.ask.200' },
  { id: 'M2.ask.200', cam: 'defendant', step: '最後一題', law: ['刑法§13Ⅱ', '刑訴§96'], text: '他說完了，等著你。你還可以再問一題。',
    choices: [
      { id: 'moment', text: '「把信封交出去的那一刻，你在想什麼？」', verdict: 'ok', law: ['刑法§13Ⅱ', '刑訴§96'],
        why: '爭點就是那一刻：他有沒有想到，想到以後在不在乎。問得越具體，回答越有用。', set: [set('key', 'moment')], next: 'M2.ask.210' },
      { id: 'yesno', text: '「你到底知不知道？知道，還是不知道？」', verdict: 'flaw', law: ['刑法§13Ⅱ', '刑法§14Ⅱ'],
        why: '真正的問題在知道和不知道的中間：想到了，但是覺得無所謂，還是相信不會發生。這樣問，中間那一段就不見了。', set: [set('key', 'yesno')], next: 'M2.ask.220' },
      { id: 'none', text: '不用問了。他一定會說不知道。', verdict: 'flaw', law: ['刑訴§96', '刑訴§154Ⅰ'],
        why: '你替他回答了。全案最重要的那一刻，沒有人問過他。', set: [set('key', 'none')], next: 'M2.pay.010' },
    ] },
  { id: 'M2.ask.210', if: is('key', 'moment'), cam: 'defendant', who: 'fan', text: '店員問我寄什麼，我說文件。……我有停一下。可是我想，錢下來就好了。', next: 'M2.pay.010' },
  { id: 'M2.ask.220', if: is('key', 'yesno'), cam: 'defendant', text: '「……不知道。」他說得很小聲。你還是不清楚，他不知道的是哪一件事。', next: 'M2.pay.010' },

  // ── 調解、辯論 ──
  { id: 'M2.pay.010', if: no(was('pay', 'med')), cam: 'crowd', step: '辯論以前', law: ['刑訴§271-4Ⅰ'], text: '蘇玉琴還坐在旁聽席。他和范育誠要不要調解，到今天都沒有人問過。', next: 'M2.pay.020',
    choices: [
      { id: 'late', text: '現在問雙方，願不願意在宣判以前調解。', verdict: 'ok', law: ['刑訴§271-4Ⅰ'],
        why: '辯論終結以前，都可以移付調解。晚了一點，但是還來得及。', set: [set('deal', 'late')], next: 'M2.pay.020' },
      { id: 'no', text: '不問，直接開始辯論。', verdict: 'discretion', law: ['刑訴§271-4Ⅰ'],
        why: '法律說「得」移付調解，沒有一定要。蘇玉琴之後還是可以另外請求賠償，只是要再走一次程序。', set: [set('deal', 'no')], next: 'M2.argue.010' },
    ] },
  { id: 'M2.pay.020', if: is('deal', 'late'), cam: 'defendant', who: 'fan', law: ['刑訴§271-4Ⅰ'], text: '好。我每個月可以拿三千出來。……不管最後怎麼判，都可以。', next: 'M2.argue.010' },
  { id: 'M2.argue.010', cam: 'prosecutor', step: '辯論', who: 'prosecutor_inv', law: ['刑訴§289Ⅰ①', '刑法§13Ⅱ'], text: '他沒有見過對方，還是把卡片和密碼都交出去。出了事也無所謂，這就是不確定故意。', next: 'M2.argue.020' },
  { id: 'M2.argue.020', if: aided, cam: 'defender', who: 'defender', law: ['刑訴§289Ⅰ③', '刑法§14Ⅱ'], text: '想到有風險，和出了事也無所謂，中間還有一段路。檢察官沒有證明他走完了。', next: 'M2.argue.030' },
  { id: 'M2.argue.030', if: no(aided), cam: 'defendant', who: 'fan', law: ['刑訴§289Ⅰ②'], text: '我不會講法律。我那時候只是想，把卡費還掉。', next: 'M2.argue.040' },
  { id: 'M2.argue.040', cam: 'crowd', who: 'su', anim: { su: 'sit' }, law: ['刑訴§289Ⅱ'], text: '我不知道他有沒有騙我。我只知道，那十二萬，我存了六年。', next: 'M2.last.005' },
  { id: 'M2.last.005', cam: 'defendant', step: '最後陳述', stage: [{ hold: 'paper', who: 'fan' }], anim: { fan: 'stand' }, law: ['刑訴§290'], text: '你問他最後還有沒有話要說。范育誠站起來，拿出一張寫滿字的紙。', next: 'M2.last.010' },
  { id: 'M2.last.010', cam: 'defendant', law: ['刑訴§290'], text: '他念得很慢，念完一行，要停下來找下一行在哪裡。',
    choices: [
      { id: 'listen', text: '讓他念完。', verdict: 'ok', law: ['刑訴§290'],
        why: '這是法律留給他的最後一次機會。說得好不好、重複不重複，都是他要對你說的話。', set: [set('last', 'listen')], next: 'M2.last.020' },
      { id: 'cut', text: '「說重點就好，寫的可以交上來。」', verdict: 'flaw', law: ['刑訴§290'],
        why: '你省下了三分鐘。他準備了很久的話，只剩下一張附在卷裡的紙。', set: [set('last', 'cut')], next: 'M2.last.030' },
    ] },
  { id: 'M2.last.020', if: is('last', 'listen'), cam: 'defendant', who: 'fan', text: '我每天都在想，那天沒有寄就好了。可是我想不起來，我那時候到底有沒有怕過。', next: 'M2.end.010' },
  { id: 'M2.last.030', if: is('last', 'cut'), cam: 'defendant', text: '他看著手上的紙，翻到最後一行，又翻回來。「那……沒有了。」', next: 'M2.end.010' },
  { id: 'M2.end.010', cam: 'bench', step: '辯論終結', stage: [{ hold: null, who: 'fan' }, { gavel: 1 }], anim: { fan: 'sit' }, law: ['刑訴§311'], text: '辯論終結。你定六月三日上午十點宣判。', next: 'M2.end.020' },
  { id: 'M2.end.020', cam: 'defendant', text: '人慢慢走光了。范育誠還坐在原來的位子上，像是在等人告訴他，可以走了。', next: 'END' },
];

const ME: RoleId[] = ['judge_b'];
export const docs: Doc[] = [...before,
  { id: 'm2.chat', title: '完整的對話紀錄（節本）', for: ME, if: seen.ask, body: ['8 月 31 日到 9 月 10 日，共十一天。', { if: m('ask'), text: '9 月 5 日，范育誠：「這樣會不會變成人頭帳戶？」林專員：「不會，我們有合約，放心。」' }, { if: no(m('ask')), text: '內容都是貸款的金額、期數、要準備的資料。' }, '9 月 10 日，范育誠：「卡片寄出了。」'] },
  { id: 'm2.loan', title: '銀行回函', for: ME, if: seen.loan, body: [{ if: m('loan'), text: '2024 年 11 月，機車貸款八萬元，由車行代辦。應備文件：身分證、薪資單。不需要提款卡。' }, { if: no(m('loan')), text: '查無范育誠的貸款紀錄。' }] },
  { id: 'm2.report', title: '派出所回函', for: ME, if: seen.late, body: [{ if: m('late'), text: '受理時間：2026 年 9 月 18 日 10:15。' }, { if: no(m('late')), text: '受理時間：2026 年 9 月 14 日 17:50。' }, '報案內容：帳戶不能使用，懷疑被騙。'] },
  { id: 'm2.ask', title: '審判筆錄：訊問被告（節本）', for: ME, if: { flag: 'f.m2.key' }, body: ['對方說要「把帳戶做漂亮」，才需要提款卡。', { if: is('qask', 'open'), text: '問人頭帳戶：新聞講過，問一下。對方說有合約，「應該不會吧」。' }, { if: is('qout', 'open'), text: '領出餘額：是生活費，卡片寄走以後就領不到了。' }, { if: is('qloan', 'open'), text: '以前的車貸：車行代辦，自己只有簽名。' }, { if: is('qlate', 'open'), text: '隔四天報案：以為是系統問題，對方叫他再等兩天。' }, { if: is('key', 'moment'), text: '寄出的那一刻：「我有停一下。可是我想，錢下來就好了。」' }] },
  { id: 'm2.deal', title: '調解筆錄', for: ME, if: any(is('deal', 'early'), both(is('deal', 'late'), { flag: 'f.m3' })), body: ['范育誠願意賠償蘇玉琴十二萬元，每月三千元，分四十個月。', '這是民事的賠償，不表示范育誠承認犯罪。'] },
];
