// 檢察官線　第四章：起訴之後。玩家換成公訴檢察官梁書瑜。辯護人聲請不行國民參與審判、法院也准了，就由三位法官審理（第五、六章是 g5、g6），否則由國民法官審判。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C20。
//
// 旗標（都在 f.a4，後面的章節會用）：
//   fixed  起訴書的素行記載刪掉了                       open  'all' | 'limit' | 'part'        證據開示的範圍
//   visit  'give' | 'wait' | 'hide'  漏掉的訪查紀錄      list  聲請調查哪些證據
//   e5     'drop' | 'court' | 'fight'  警詢筆錄          coat  'weigh' | 'legal'              外套怎麼主張（依搜索票扣到就沒有這一題）
//   gao    'agree' | 'oppose'  對傳喚高啟仁的意見        prep  'fair' | 'coach' | 'scare'     蔡萬壽出庭前
//   ask    選任時問了什麼                               c28   'out' | 'quiet' | 'keep'       說「一定是他」的候選人
//   strike 'use' | 'keep' | 'law'  31 號
//   move   'none' | 'yes' | 'no'  辯護人有沒有聲請、法院准不准（每局不同，verdict.ts 的 routeA）
//   nine   'plain' | 'leave' | 'blame'  對聲請的意見     up     'appeal' | 'accept' | 'delay'  要不要抗告    send 'all' | 'pick'  送交卷證
// ev.E1～E13 的 admitted 在準備程序最後寫好，第五章起照這個調查證據。
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';
import { lawful } from './bench.ts';
import { vary } from './deck.ts';

export const chapter: Chapter = {
  id: 'A4', title: '第四章　起訴之後', order: 4, line: 'prosecutor', after: 'A3', me: 'prosecutor',
  brief: '你換了一個身分：公訴檢察官梁書瑜。把證據交給對方看，決定哪些要拿上法庭，再和辯護人一起選出國民法官。',
  start: 'A4.take.010', date: '2027-03-10 09:30', audience: 0, cast: { clerk_inv: 'deskRight' },
  titles: { prosecutor: '檢察官', defender: '辯護人', witness_cai: '證人', daughter: '訴訟參與人' },
  init: [{ set: ['role', 'prosecutor.trial'] }, { set: ['detention', 'detained'] },
    { set: ['f.a1', { first: 'look', shoe: 'keep', dna: 'all', kinTold: 'explain', interp: true, ruan: 'sworn', message: 'agree', phone: 'limit', kin: 'cut', car: true, issued: true, how: 'warrant', rights: true, coat: 'warrant' }] },
    { set: ['f.a2', { e5: 'aside', ask: 'rest', claim: 'note', bruise: 'open', decide: 'detain', cite: 'fine', seal: 'part', night: 'agree', plead: 'facts', ordered: true }] },
    { set: ['f.a3', { line: 'redo', note: 'both', gao: 'call', told: true, file: 'all', money: 'full', psych: 'do', press: 'none', kin: 'honest', times: 'table', decide: 'charge' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.a4.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.a4.' + path, value] });
const a3 = (path: string, value: unknown): Cond => ({ eq: ['f.a3.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const admit = (on: boolean, ...ids: string[]): Effect[] => ids.map((id) => ({ set: [`ev.${id}.admitted`, on] }));
/** 辯護人聲請了；准了；改由三位法官審理 */
const moved: Cond = { any: [is('move', 'yes'), is('move', 'no')] }, granted = is('move', 'yes'), trio: Cond = { eq: ['route', 'ordinary'] };
const legal: Cond = { eq: ['f.a1.coat', 'warrant'] };
const free: Cond = { eq: ['detention', 'released'] };
/** 訪查紀錄沒有主動交出去 */
const kept: Cond = { any: [is('visit', 'wait'), is('visit', 'hide')] };

const office: StageCue[] = [{ clear: true }, { put: 'clerk_inv', seat: 'deskRight' }];
const visit = (who: RoleId): StageCue[] => [...office, { put: who, seat: 'deskLeft' }];
const court: StageCue[] = [{ clear: true }, { audience: 3 }, { put: 'presiding', seat: 'presiding' }, { put: 'judge_a', seat: 'judgeLeft' }, { put: 'judge_b', seat: 'judgeRight' }, { put: 'clerk', seat: 'clerk' }, { put: 'interpreter', seat: 'interpreter' },
  { put: 'prosecutor', seat: 'prosecutor' }, { put: 'defender', seat: 'defender' }, { put: 'defendant', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }];
const officials: StageCue[] = [{ clear: true }, { put: 'judge_a', seat: 'hallJudgeA' }, { put: 'judge_b', seat: 'hallJudgeB' }, { put: 'clerk', seat: 'hallClerk' }, { put: 'prosecutor', seat: 'hallProsecutor' }, { put: 'defender', seat: 'hallDefender' }];
const pool: StageCue[] = [{ put: 'citizen_1', seat: 'hall1' }, { put: 'citizen_2', seat: 'hall3' }, { put: 'citizen_3', seat: 'hall5' }, { put: 'citizen_4', seat: 'hall7' }, { put: 'citizen_5', seat: 'hall9' }, { put: 'citizen_6', seat: 'hall11' }, { put: 'reserve_1', seat: 'hall13' }, { put: 'reserve_2', seat: 'hall15' }];

const base: Node[] = [
  // ── 接手 ──
  { id: 'A4.take.010', scene: 'office', cam: 'deskRight', light: 'day', step: '接手', date: '2027-03-10 09:30', set: [{ set: ['role', 'prosecutor.trial'] }], who: 'clerk_inv', text: '梁檢察官，印刷廠的案子交給你了。從今天起，由你到法庭上證明。', next: 'A4.take.020' },
  { id: 'A4.take.020', if: a3('file', 'drop'), cam: 'deskRight', who: 'clerk_inv', text: '我對過編號，卷裡少了幾頁。高啟仁的調查資料沒有放進去，我找回來了。', next: 'A4.take.030' },
  { id: 'A4.take.030', if: a3('gao', 'skip'), cam: 'deskRight', who: 'clerk_inv', text: '還有，高啟仁這個人，偵查的時候沒有查過。辯護人一定會問。', next: 'A4.take.040' },
  { id: 'A4.take.040', if: no(a3('file', 'drop')), cam: 'deskRight', who: 'clerk_inv', text: '沒有查清楚的地方，顧檢察官都寫在第一頁。他請你一定要先看。', next: 'A4.take.045' },
  { id: 'A4.take.045', cam: 'deskTop', stage: [{ lay: 'badIndictment', at: 'desk' }], text: '你先看送出去的起訴書。', next: 'A4.take.050' },
  { id: 'A4.take.050', cam: 'deskTop', stage: [{ lay: 'badIndictment', at: 'desk' }], law: ['國法§43Ⅳ'], text: '最後一段寫著：「被告素行不良，曾與人鬥毆。」這句話怎麼辦？',
    choices: [
      { id: 'cut', text: '這句話要刪掉，馬上送更正的起訴書。', verdict: 'ok', law: ['國法§43Ⅳ'],
        why: '起訴書不能寫會讓法院產生預斷的內容。以前打過架，不能說明這次是不是他做的。', set: [set('fixed', true)], next: 'A4.open.010' },
      { id: 'keep', text: '這是事實，留著沒關係。', verdict: 'flaw', law: ['國法§43Ⅳ'],
        why: '是事實也一樣。它和這件案子無關，卻會讓人先覺得他就是會動手的人。', next: 'A4.take.060' },
      { id: 'more', text: '再補上他偵查中說過的話，會更有力。', verdict: 'flaw', law: ['國法§43Ⅱ', '國法§43Ⅳ'],
        why: '起訴書只寫被告是誰、犯罪事實和法條。證據的內容，要等到法庭上才能提出。', next: 'A4.take.060' },
    ] },
  { id: 'A4.take.060', if: no({ flag: 'f.a4.fixed' }), cam: 'deskRight', set: [set('fixed', true)], who: 'clerk_inv', law: ['國法§43Ⅳ'], text: '法院打電話來了，也是問這一句。我先準備一份刪掉的版本，請你簽名。', next: 'A4.open.010' },

  // ── 證據開示 ──
  { id: 'A4.open.010', fade: true, cam: 'deskLeft', step: '證據開示', date: '2027-03-12 14:00', stage: visit('defender'), who: 'defender', law: ['國法§53Ⅰ', '國法§53Ⅲ'], text: '梁檢察官，我來聲請開示證據。偵查卷和證物，我都要看。',
    choices: [
      { id: 'all', text: '五日內全部給你，包括對沈柏舟有利的。', verdict: 'ok', law: ['國法§53Ⅰ', '國法§53Ⅲ', '刑訴§2Ⅰ'],
        why: '起訴之後，檢察官就要把卷宗和證物開示給辯護人。不是只給自己要用的部分。', set: [set('open', 'all')], next: 'A4.open.100' },
      { id: 'limit', text: '全部給你，但是遮住證人的住址，用書面說明理由。', verdict: 'discretion', law: ['國法§53Ⅰ③', '國法§53Ⅰ④'],
        why: '蔡萬壽說過他怕被報復。有法定的理由可以限制，但是範圍要小，還要同時用書面告知。', set: [set('open', 'limit')], next: 'A4.open.100' },
      { id: 'part', text: '只給你我準備在法庭上用的。', verdict: 'flaw', law: ['國法§53Ⅰ', '國法§57Ⅰ'],
        why: '檢察官不能自己挑。沒有拿出來的部分，往往就是對方最需要的。', set: [set('open', 'part')], next: 'A4.open.020' },
    ] },
  { id: 'A4.open.020', if: is('open', 'part'), fade: true, cam: 'deskRight', date: '2027-03-24 10:00', stage: office, who: 'clerk_inv', law: ['國法§57Ⅰ', '國法§58'], text: '辯護人向法院聲請，法院裁定要我們全部開示。再不給，連我們要用的證據都可能被駁回。', next: 'A4.open.030' },
  { id: 'A4.open.030', if: is('open', 'part'), cam: 'deskRight', who: 'prosecutor', text: '……那就全部印給他。', next: 'A4.open.100' },
  { id: 'A4.open.100', fade: true, cam: 'deskRight', step: '漏掉的紀錄', date: '2027-03-29 16:00', stage: [...office, { hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', text: '警局送來一張訪查紀錄，之前夾在別的案卷裡，我們和辯護人都沒有看過。', next: 'A4.open.110' },
  { id: 'A4.open.110', cam: 'deskRight', stage: [{ hold: null, who: 'clerk_inv' }], who: 'clerk_inv', law: ['國法§53Ⅰ', '刑訴§2Ⅰ'], text: '後巷的住戶說，那天晚上十點多，聽到有機車停下來。這張要怎麼辦？',
    choices: [
      { id: 'give', text: '今天就補給辯護人。', verdict: 'ok', law: ['國法§53Ⅰ', '刑訴§2Ⅰ'],
        why: '後來才拿到的證據也一樣要開示。早一點給，對方才來得及去查。', set: [set('visit', 'give')], next: 'A4.pick.010' },
      { id: 'wait', text: '先收著，他問了再給。', verdict: 'flaw', law: ['國法§53Ⅰ', '國法§57Ⅰ'],
        why: '他不知道有這張紀錄，怎麼會問？該開示的證據，不能等對方自己發現。', set: [set('visit', 'wait')], next: 'A4.pick.010' },
      { id: 'hide', text: '放進碎紙機，反正沒有人知道。', verdict: 'illegal', err: 'ERR_HIDE_EVIDENCE', law: ['刑法§138', '刑法§165', '刑訴§2Ⅰ'],
        why: '這是銷毀公務員掌管的文書，也是湮滅別人刑事案件的證據。為了贏，自己先犯了罪。', set: [set('visit', 'hide')], next: 'A4.open.120' },
    ] },
  { id: 'A4.open.120', if: is('visit', 'hide'), cam: 'deskRight', who: 'clerk_inv', text: '……這張警局有留底。我把它放回卷裡，也會告訴檢察長。', next: 'A4.pick.010' },

  // ── 選證據 ──
  { id: 'A4.pick.010', fade: true, cam: 'deskTop', step: '選證據', date: '2027-04-02 09:30', stage: [...office, { lay: 'files', at: 'desk' }], text: '卷宗有兩千多頁，可是審判只有四天。國民法官第一次看到這件案子，全都要在法庭上聽懂。', next: 'A4.pick.020' },
  { id: 'A4.pick.020', cam: 'desk', law: ['國法§52Ⅰ①', '國法§52Ⅳ'], text: '你要聲請調查哪些證據？',
    widget: { kind: 'cards', done: '就聲請這些',
      cards: [
        { id: 'coat', text: '沈柏舟的外套和血跡鑑定' },
        { id: 'expert', text: '法醫師方靜儀到庭說明' },
        { id: 'people', text: '證人蔡萬壽、阮氏秋到庭作證' },
        { id: 'police', text: '警詢筆錄：「後來我有動手」' },
        { id: 'photos', text: '現場和遺體的照片，全部用大螢幕播放' },
        { id: 'past', text: '沈柏舟以前打架的紀錄' },
      ],
      rules: [{ has: ['police'], to: 'police' }, { has: ['photos'], to: 'photos' }, { has: ['past'], to: 'past' }, { lacks: ['coat', 'expert', 'people'], to: 'thin' }, { to: 'fine' }] },
    choices: [
      { id: 'fine', text: '外套、法醫師、兩位證人。', verdict: 'ok', law: ['國法§52Ⅳ', '國法§45②'],
        why: '檢察官要慎選證據。和爭點有關、說得清楚的幾項，比兩千頁更有用。', set: [set('list', 'fine')], next: 'A4.nine.000' },
      { id: 'thin', text: '沒有把重要的證據列進去。', verdict: 'flaw', law: ['國法§52Ⅰ①', '國法§64Ⅰ'],
        why: '準備程序結束之後，原則上不能再聲請新的證據。外套、法醫師和證人，都要現在就列。', set: [set('list', 'thin')], next: 'A4.pick.030' },
      { id: 'police', text: '把警詢筆錄也列進去。', verdict: 'flaw', law: ['刑訴§158-2Ⅰ', '國法§52Ⅳ'],
        why: '那句話是律師到場前問出來的，原則上不能當證據。把它列進來，會拖累其他的證據。', set: [set('list', 'police')], next: 'A4.pick.040' },
      { id: 'photos', text: '把現場和遺體的照片全部列進去。', verdict: 'flaw', law: ['國法§45②', '國法§52Ⅳ'],
        why: '死因由法醫師用線條圖就能說明。太刺激的照片會傷到國民法官，也會讓人只記得害怕。', set: [set('list', 'photos')], next: 'A4.pick.050' },
      { id: 'past', text: '把以前打架的紀錄列進去。', verdict: 'flaw', law: ['國法§52Ⅲ', '國法§62Ⅲ②'],
        why: '和這次的犯罪事實無關，還會讓法院先有成見。書狀裡不能寫這種內容。', set: [set('list', 'past')], next: 'A4.pick.060' },
    ] },
  { id: 'A4.pick.030', if: is('list', 'thin'), cam: 'deskRight', who: 'clerk_inv', law: ['國法§64Ⅰ'], text: '現在不列，審判的時候就很難再補了。我把外套、法醫師和兩位證人都加上去。', next: 'A4.nine.000' },
  { id: 'A4.pick.040', if: is('list', 'police'), cam: 'deskRight', who: 'clerk_inv', text: '這一份，辯護人一定會爭執。法官問起來，你要先想好怎麼說。', next: 'A4.nine.000' },
  { id: 'A4.pick.050', if: is('list', 'photos'), cam: 'deskRight', who: 'clerk_inv', text: '國民法官都是一般人，看了可能會睡不著。請法醫師畫成線條圖，好不好？', next: 'A4.nine.000' },
  { id: 'A4.pick.060', if: is('list', 'past'), cam: 'deskRight', who: 'clerk_inv', text: '起訴書才刪掉那句話，這裡又寫回去。法院會退回來的，我先拿掉。', next: 'A4.nine.000' },

  // ── 由誰來審：辯護人有沒有聲請、法院准不准，每一局不同（P16d，CASE C45） ──
  { id: 'A4.nine.000', cam: 'deskRight', set: [{ run: 'routeA' }], branch: [{ if: moved, to: 'A4.nine.010' }], next: 'A4.court.010' },
  { id: 'A4.nine.010', if: moved, fade: true, scene: 'court', cam: 'defender', step: '由誰來審', date: '2027-04-08 10:00', stage: court, who: 'defender', law: ['國法§6Ⅰ①'], text: '「後來我有動手」那一句，三家媒體都登了。候選人早就有了成見，我們聲請由法官審理。', next: 'A4.nine.020' },
  { id: 'A4.nine.020', if: moved, cam: 'presiding', who: 'presiding', law: ['國法§6Ⅰ'], text: '檢察官，有什麼意見？', next: 'A4.nine.040',
    choices: [
      { id: 'plain', text: '不同意。成見可以在選任的時候問清楚，不必整件案子都不用國民法官。', verdict: 'ok', law: ['國法§5Ⅰ①', '國法§6Ⅰ①'],
        why: '這種案件原則上由國民法官一起審。你說出還有什麼辦法可以解決，法院才好比較。准不准，還是由法院決定。', set: [set('nine', 'plain')], next: 'A4.nine.040' },
      { id: 'leave', text: '沒有意見，請法院決定。', verdict: 'discretion', law: ['國法§6Ⅰ'],
        why: '你可以不反對。只是法院要聽雙方的意見，說得愈具體，對法院愈有幫助。', set: [set('nine', 'leave')], next: 'A4.nine.040' },
      { id: 'blame', text: '那是辯方自己放出去的消息，不能拿來當理由。', verdict: 'flaw', law: ['刑訴§245Ⅴ', '刑訴§2Ⅰ'],
        why: '沒有查過，就不能這樣指控。那份筆錄一直在警察和檢察官手上，偵查不公開，你們也要遵守。', set: [set('nine', 'blame')], next: 'A4.nine.030' },
    ] },
  { id: 'A4.nine.030', if: is('nine', 'blame'), cam: 'defender', who: 'defender', law: ['刑訴§245Ⅴ'], text: '請檢察官拿出根據。新聞登出來的那一天，我連筆錄都還沒有看到。', next: 'A4.nine.040' },
  { id: 'A4.nine.040', if: is('move', 'no'), cam: 'presiding', who: 'presiding', law: ['國法§6Ⅰ'], text: '新聞的影響，選任的時候可以一個一個問清楚。聲請駁回，由國民法官一起審判。', next: 'A4.nine.050' },
  { id: 'A4.nine.050', if: granted, cam: 'presiding', who: 'presiding', law: ['國法§6Ⅰ①', '國法§6Ⅲ'], text: '外流的是警詢的內容，看過的人很多，難以期待公正。本件不行國民參與審判，由三位法官審理。', next: 'A4.nine.060' },
  { id: 'A4.nine.060', if: granted, fade: true, scene: 'office', cam: 'deskRight', light: 'day', date: '2027-04-09 10:00', stage: office, who: 'clerk_inv', law: ['國法§6Ⅳ'], text: '裁定送來了。准許的裁定可以抗告。檢察官，要抗告嗎？', next: 'A4.nine.080',
    choices: [
      { id: 'appeal', text: '抗告，說明選任程序可以怎麼處理成見。', verdict: 'discretion', law: ['國法§6Ⅳ', '國法§5Ⅰ①'],
        why: '你認為裁定有問題，就可以抗告。抗告的時候審判會停下來，高等法院會看裁定有沒有寫出具體的事實。', set: [set('up', 'appeal')], next: 'A4.nine.070' },
      { id: 'accept', text: '不抗告，開始準備由三位法官審理的案子。', verdict: 'discretion', law: ['國法§6Ⅳ', '國法§6Ⅰ①'],
        why: '裁定寫得出具體的理由，不抗告也可以。羅以恩和沈柏舟，都不用再多等。', set: [set('up', 'accept')], next: 'A4.nine.080' },
      { id: 'delay', text: '先抗告再說，多爭取一點準備的時間。', verdict: 'flaw', law: ['國法§6Ⅳ', '刑訴§2Ⅰ'],
        why: '抗告是用來指出裁定的錯誤，不是用來拖時間。審判停下來，等待的人不只有你。', set: [set('up', 'delay')], next: 'A4.nine.070' },
    ] },
  { id: 'A4.nine.070', if: { any: [is('up', 'appeal'), is('up', 'delay')] }, fade: true, cam: 'deskTop', date: '2027-04-15 10:00', stage: [...office, { lay: 'ruling', at: 'desk' }], law: ['國法§6Ⅳ'], text: '高等法院的裁定到了：抗告駁回。原裁定寫出了具體的事實。', next: 'A4.nine.080' },
  { id: 'A4.nine.080', if: granted, fade: true, cam: 'deskRight', step: '送交卷證', date: '2027-04-16 09:30', stage: [...office, { lay: 'files', at: 'desk' }], set: [{ set: ['route', 'ordinary'] }], who: 'clerk_inv', law: ['國法細則§7'], text: '改由三位法官審理，偵查卷和證物都要送去法院。這些全部裝箱嗎？', next: 'A4.court.010',
    choices: [
      { id: 'all', text: '全部送，對沈柏舟有利的也一樣。', verdict: 'ok', law: ['國法細則§7', '刑訴§2Ⅰ'],
        why: '法官開庭前就會看到整份卷。這和國民法官的案子不同，你更要記得：看過不等於調查過，還是要在法庭上提出來。', set: [set('send', 'all')], next: 'A4.court.010' },
      { id: 'pick', text: '先送對我們有利的，其他的等法院來要。', verdict: 'flaw', law: ['國法細則§7', '刑訴§2Ⅰ'],
        why: '檢察官不能自己挑。少了對被告有利的部分，法官一開始看到的就是不完整的案子。', set: [set('send', 'pick')], next: 'A4.nine.090' },
    ] },
  { id: 'A4.nine.090', if: is('send', 'pick'), cam: 'deskRight', who: 'clerk_inv', law: ['國法細則§7'], text: '……目錄上有的，法院會一份一份對。我還是全部裝箱吧。', next: 'A4.court.010' },

  // ── 準備程序 ──
  { id: 'A4.court.010', fade: true, scene: 'court', cam: 'presiding', step: '準備程序', date: '2027-04-20 09:30', stage: court, who: 'presiding', law: ['國法§47Ⅰ', '國法§47Ⅱ⑥'], text: '現在進行準備程序。今天要決定，哪些證據可以在審判的時候使用。', next: 'A4.court.020' },
  { id: 'A4.court.020', if: free, cam: 'defendant', text: '沈柏舟沒有被羈押。今天早上，他是自己從大門走進來的。', next: 'A4.court.030' },
  { id: 'A4.court.030', cam: 'defendant', who: 'defendant', law: ['國法§47Ⅱ②'], text: '我不承認殺人。我進去的時候，他們已經倒在地上了。', next: 'A4.court.040' },
  { id: 'A4.court.040', if: kept, cam: 'defender', who: 'defender', law: ['國法§57Ⅰ'], text: '辯方自己去問過後巷的住戶。他說警察早就來問過了，檢方卻沒有告訴我們。', next: 'A4.court.045' },
  { id: 'A4.court.045', if: kept, cam: 'presiding', who: 'presiding', law: ['國法§57Ⅰ', '國法§58'], text: '檢察官，請立刻開示那張紀錄。再有這種事，法院可以駁回你們聲請的證據。', next: 'A4.court.100' },
  { id: 'A4.court.100', cam: 'presiding', who: 'presiding', law: ['刑訴§158-2Ⅰ', '刑訴§100-3Ⅰ'], text: '先看警詢筆錄。辯護人說，那是夜裡、律師到場前問的。檢方的意見呢？',
    choices: [
      { id: 'drop', text: '取得的方式有問題，檢方不使用這份筆錄。', verdict: 'ok', law: ['刑訴§158-2Ⅰ', '刑訴§2Ⅰ'],
        why: '站不住的證據，自己先放下。其他的證據會因此更有說服力。', set: [set('e5', 'drop')], next: 'A4.court.200' },
      { id: 'court', text: '詢問的經過都在卷裡，請法院裁定。', verdict: 'discretion', law: ['刑訴§158-2Ⅰ', '國法§62Ⅰ'],
        why: '沒有隱瞞，交給法院決定也可以。不過這種情形，法院大多會排除。', set: [set('e5', 'court')], next: 'A4.court.110' },
      { id: 'fight', text: '他是自己開口的，沒有人打他，應該可以用。', verdict: 'flaw', law: ['刑訴§158-2Ⅰ', '刑訴§100-3Ⅰ'],
        why: '沒有被打還不夠。要證明警方不是惡意，陳述也出於自由意志。他說過要等律師，這一點很難證明。', set: [set('e5', 'fight')], next: 'A4.court.110' },
    ] },
  { id: 'A4.court.110', cam: 'presiding', who: 'presiding', law: ['刑訴§158-2Ⅰ', '國法§62Ⅶ'], text: '警詢筆錄沒有證據能力。審判的時候，雙方都不能提到那句話。', next: 'A4.court.200' },
  { id: 'A4.court.200', branch: [{ if: legal, to: 'A4.court.210' }], next: 'A4.court.220' },
  { id: 'A4.court.210', if: legal, cam: 'defender', set: [set('coat', 'legal')], who: 'defender', law: ['刑訴§128Ⅱ③'], text: '外套是依搜索票扣到的，取得的方式我們不爭執。血跡怎麼來的，審判時再問。', next: 'A4.court.300' },
  { id: 'A4.court.220', cam: 'defender', who: 'defender', law: ['刑訴§130', '刑訴§158-4'], text: '車子不在搜索票上。他在房間裡被拘提，車停在停車場。外套不能當證據。',
    choices: [
      { id: 'weigh', text: '承認程序有問題，把經過說清楚，請法院權衡。', verdict: 'ok', law: ['刑訴§158-4'],
        why: '違法取得的證物不一定不能用，法院要權衡人權保障和公共利益。你愈坦白，法院愈容易判斷。', set: [set('coat', 'weigh')], next: 'A4.court.230' },
      { id: 'claim', text: '拘提的時候本來就可以附帶搜索，完全合法。', verdict: 'flaw', law: ['刑訴§130', '刑訴§158-4'],
        why: '附帶搜索要看他當時能不能立即碰到那台車。人在房間，車在停車場，這個說法很難成立。', set: [set('coat', 'claim')], next: 'A4.court.240' },
    ] },
  { id: 'A4.court.230', if: is('coat', 'weigh'), cam: 'presiding', who: 'presiding', law: ['刑訴§158-4'], text: '搜索的程序違法。但是情節不算嚴重，外套又是重要的物證，權衡之後，可以使用。', next: 'A4.court.300' },
  { id: 'A4.court.240', if: is('coat', 'claim'), cam: 'presiding', who: 'presiding', law: ['刑訴§158-4'], text: '這不是附帶搜索。檢方沒有說明為什麼來不及聲請搜索票，外套不能當證據。', next: 'A4.court.300' },
  { id: 'A4.court.300', cam: 'defender', who: 'defender', law: ['刑訴§159Ⅰ'], text: '蔡萬壽的警詢筆錄，辯方也不同意。要問，就請他本人來。', next: 'A4.court.310' },
  { id: 'A4.court.310', cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§159Ⅰ'], text: '檢方會傳喚他到庭，不用筆錄代替。', next: 'A4.court.320' },
  { id: 'A4.court.320', cam: 'defender', who: 'defender', law: ['國法§54Ⅰ④', '刑訴§163Ⅰ'], text: '辯方聲請傳喚高啟仁。案發當晚，他的機車就在後巷。',
    choices: [
      { id: 'agree', text: '檢方沒有意見，應該讓他到庭說明。', verdict: 'ok', law: ['國法§56Ⅰ', '刑訴§2Ⅰ'],
        why: '這個疑點和「是不是他做的」直接有關。讓國民法官自己聽，比擋下來更有說服力。', set: [set('gao', 'agree')], next: 'A4.court.400' },
      { id: 'oppose', text: '他不是這件案子的被告，沒有必要。', verdict: 'flaw', law: ['國法§56Ⅰ', '國法§62Ⅲ②'],
        why: '證人本來就不會是被告。他和案子有重要的關係，法院不會認為不必要。', set: [set('gao', 'oppose')], next: 'A4.court.330' },
    ] },
  { id: 'A4.court.330', if: is('gao', 'oppose'), cam: 'presiding', who: 'presiding', law: ['國法§62Ⅲ②'], text: '他和爭點有重要的關係，法院准許傳喚。', next: 'A4.court.400' },
  { id: 'A4.court.400', if: a3('psych', 'no'), cam: 'presiding', who: 'presiding', law: ['國法§47Ⅱ⑧', '刑訴§198Ⅰ'], text: '偵查中沒有做精神鑑定。法院選任邱彥衡醫師，請他在審判之前完成。', next: 'A4.court.410' },
  { id: 'A4.court.410', fade: true, cam: 'victim', step: '訴訟參與', stage: [{ put: 'daughter', seat: 'participant' }], law: ['刑訴§455-38Ⅰ①', '刑訴§455-38Ⅱ'], text: '法院准許羅以恩參與訴訟。他坐到你旁邊，手裡什麼都沒有拿。', next: 'A4.court.420' },
  { id: 'A4.court.420', cam: 'presiding', step: '爭點整理', who: 'presiding', law: ['國法§47Ⅱ③', '國法§47Ⅲ'], set: [...admit(true, 'E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'), ...admit(false, 'E5', 'E7'), { set: ['route', 'citizen'] }],
    text: '爭點整理完畢：是不是他做的，有沒有殺人的犯意。六月七日，選任國民法官。', branch: [{ if: is('coat', 'claim'), to: 'A4.court.430' }], next: 'A4.meet.010' },
  { id: 'A4.court.430', if: is('coat', 'claim'), cam: 'prosecutor', set: admit(false, 'E4'), text: '外套不能用了。最直接的物證沒有了，接下來會難很多。', next: 'A4.meet.010' },

  // ── 證人出庭之前 ──
  { id: 'A4.meet.010', fade: true, scene: 'office', cam: 'deskLeft', step: '證人出庭前', date: '2027-05-20 15:00', stage: visit('witness_cai'), who: 'witness_cai', anim: { witness_cai: 'nervous' }, law: ['國法細則§138Ⅰ'], text: '檢察官，那天要對九個法官講話，我會怕。你教我怎麼講，好不好？',
    choices: [
      { id: 'fair', text: '說明當天的流程，請他照自己記得的說就好。', verdict: 'ok', law: ['國法細則§138Ⅱ', '國法細則§138Ⅲ'],
        why: '可以說明程序、讓他安心，但是不能教他怎麼陳述。記不清楚，就說記不清楚。', set: [set('prep', 'fair')], next: 'A4.meet.020' },
      { id: 'coach', text: '你就說，看得很清楚，就是沈柏舟的臉。', verdict: 'illegal', err: 'ERR_COACH', law: ['刑法§168', '刑法§29Ⅰ', '國法細則§138Ⅱ'],
        why: '他沒有看到臉，你卻教他說看到了。這是教唆偽證，他也會跟著犯罪。', set: [set('prep', 'coach')], next: 'A4.meet.030' },
      { id: 'scare', text: '你不來，警察就會去抓你。', verdict: 'flaw', law: ['國法細則§138Ⅱ', '國法細則§138Ⅲ'],
        why: '作證是義務，但是不能用嚇的。先了解他怕什麼，再告訴他法院可以怎麼保護他。', set: [set('prep', 'scare')], next: 'A4.meet.040' },
    ] },
  { id: 'A4.meet.020', if: is('prep', 'fair'), cam: 'deskLeft', who: 'witness_cai', text: '那我就說，我看到的是外套，沒看到臉。這樣也可以喔？', next: 'A4.meet.050' },
  { id: 'A4.meet.030', if: is('prep', 'coach'), cam: 'deskLeft', who: 'witness_cai', text: '可是我真的沒看到臉啊。……我回去跟我太太商量一下。', branch: [{ if: trio, to: 'A4.last.010' }], next: 'A4.hall.010' },
  { id: 'A4.meet.040', if: is('prep', 'scare'), cam: 'deskLeft', who: 'witness_cai', text: '我又沒有做錯事……好啦，我會去。', branch: [{ if: trio, to: 'A4.last.010' }], next: 'A4.hall.010' },
  { id: 'A4.meet.050', if: is('prep', 'fair'), cam: 'deskLeft', who: 'prosecutor', text: '可以。你看到什麼，就說什麼。', branch: [{ if: trio, to: 'A4.last.010' }], next: 'A4.hall.010' },

  // ── 選任國民法官 ──
  { id: 'A4.hall.010', fade: true, scene: 'selection', cam: 'hall', step: '選任國民法官', date: '2027-06-07 09:00', stage: [...officials, ...pool, { put: 'candidate_28', seat: 'hall10' }, { put: 'candidate_31', seat: 'hall12' }], law: ['國法§24Ⅰ', '國法§25Ⅰ'], text: '選任期日。候選國民法官坐成三排，有人緊張，有人好奇，也有人一句話都不說。', next: 'A4.hall.020' },
  { id: 'A4.hall.020', cam: 'hallJudgeB', who: 'judge_b', law: ['國法§26Ⅰ', '國法§26Ⅱ'], text: '檢察官，有沒有問題要問大家？',
    choices: [
      { id: 'evidence', text: '有沒有人覺得，自己沒辦法只看法庭上的證據？', verdict: 'ok', law: ['選任辦法§9Ⅰ', '國法§15⑨'],
        why: '這是在確認他們能不能公正審判，沒有打聽他們對這件案子的看法。', set: [set('ask', 'evidence')], next: 'A4.hall.100' },
      { id: 'guilty', text: '看過新聞之後，你們覺得他有沒有做？', verdict: 'flaw', law: ['選任辦法§9Ⅱ②'],
        why: '這是在打聽心證，也會讓其他人跟著有成見。選任的時候不能這樣問。', set: [set('ask', 'guilty')], next: 'A4.hall.030' },
      { id: 'party', text: '上次選舉，你們投給哪一個政黨？', verdict: 'flaw', law: ['選任辦法§9Ⅱ③'],
        why: '投給誰是個人隱私，和這件案子也沒有關係。', set: [set('ask', 'party')], next: 'A4.hall.030' },
    ] },
  { id: 'A4.hall.030', if: no(is('ask', 'evidence')), cam: 'hallDefender', who: 'defender', law: ['選任辦法§53Ⅰ'], text: '異議。這個問題不適當，請法院限制。', next: 'A4.hall.040' },
  { id: 'A4.hall.040', if: no(is('ask', 'evidence')), cam: 'hallJudgeB', who: 'judge_b', law: ['選任辦法§53Ⅱ', '選任辦法§9Ⅱ'], text: '異議有理由，大家不用回答。我來問：有誰沒辦法只看法庭上的證據？', next: 'A4.hall.100' },
  { id: 'A4.hall.100', cam: 'hallTen', stage: [{ hold: 'oath', who: 'candidate_28' }], text: '28 號馬上舉手，舉得很高。', next: 'A4.hall.105' },
  { id: 'A4.hall.105', fade: true, cam: 'asked', stage: [...officials, { put: 'candidate_28', seat: 'asked' }, { lay: 'no28', at: 'asked' }], text: '28 號坐到前面。', next: 'A4.hall.110' },
  { id: 'A4.hall.110', cam: 'asked', stage: [{ hold: null, who: 'candidate_28' }], who: 'candidate_28', text: '看新聞就知道是他做的。我會支持你們檢察官，誰來講都一樣。', next: 'A4.hall.120' },
  { id: 'A4.hall.120', cam: 'hallProsecutor', law: ['國法§15⑨', '國法§27Ⅰ'], text: '他已經站在你這一邊了。你要怎麼做？',
    choices: [
      { id: 'out', text: '主動聲請：他不看證據，請法院裁定不選任。', verdict: 'ok', law: ['國法§15⑨', '國法§27Ⅰ', '刑訴§2Ⅰ'],
        why: '檢察官要的是公正的審判，不是支持自己的人。他不看證據，對誰都不公平。', set: [set('c28', 'out')], next: 'A4.hall.140' },
      { id: 'quiet', text: '不說話，看辯護人會不會提。', verdict: 'flaw', law: ['國法§27Ⅰ', '刑訴§2Ⅰ'],
        why: '你也聽到了他說的話。選出不公正的國民法官，將來判決也可能站不住。', set: [set('c28', 'quiet')], next: 'A4.hall.130' },
      { id: 'keep', text: '說他很有正義感，希望他留下來。', verdict: 'flaw', law: ['國法§15⑨', '國法§27Ⅰ'],
        why: '他連證據都不想看，這是很難公正審判的具體情形，依法不能選任。', set: [set('c28', 'keep')], next: 'A4.hall.130' },
    ] },
  { id: 'A4.hall.130', if: no(is('c28', 'out')), cam: 'hallDefender', who: 'defender', law: ['國法§15⑨', '國法§27Ⅰ'], text: '他說誰來講都一樣。辯方聲請裁定不選任。檢察官剛才沒有聽到嗎？', next: 'A4.hall.140' },
  { id: 'A4.hall.140', cam: 'hallJudgeB', who: 'judge_b', law: ['國法§15⑨', '國法§27Ⅰ'], text: '合議庭討論過了，裁定不選任 28 號。', next: 'A4.hall.195' },
  { id: 'A4.hall.195', fade: true, cam: 'asked', stage: [...officials, { put: 'candidate_31', seat: 'asked' }, { lay: 'no31', at: 'asked' }], text: '接著是 31 號。', next: 'A4.hall.200' },
  { id: 'A4.hall.200', cam: 'asked', who: 'candidate_31', text: '我在律師事務所當行政助理，排行程、影印、訂便當。我不是律師。', next: 'A4.hall.210' },
  { id: 'A4.hall.210', cam: 'hallProsecutor', law: ['國法§14⑦', '國法§28Ⅰ'], text: '他每天和律師一起工作，你有點不放心。',
    choices: [
      { id: 'keep', text: '他不是律師，也願意看證據，讓他留下來。', verdict: 'discretion', law: ['國法§14⑦'],
        why: '法律排除的是律師，不是在事務所上班的人。要不要用掉名額，由你判斷。', set: [set('strike', 'keep')], next: 'A4.hall.300' },
      { id: 'use', text: '用一個不附理由的名額，聲請不選任他。', verdict: 'discretion', law: ['國法§28Ⅰ', '國法§28Ⅳ'],
        why: '檢方最多有四個名額，不用說明理由。用在這裡可以，後面就少了一個。', set: [set('strike', 'use')], next: 'A4.hall.300' },
      { id: 'law', text: '主張律師不能擔任，請法院裁定不選任。', verdict: 'flaw', law: ['國法§14⑦', '國法§27Ⅰ'],
        why: '他不是律師，這個理由不成立。不放心的話，可以用不附理由的名額。', set: [set('strike', 'law')], next: 'A4.hall.220' },
    ] },
  { id: 'A4.hall.220', if: is('strike', 'law'), cam: 'hallJudgeB', who: 'judge_b', law: ['國法§14⑦'], text: '他沒有律師證書，不能用這個理由排除。聲請駁回。', next: 'A4.hall.300' },
  { id: 'A4.hall.300', fade: true, cam: 'askedTop', step: '抽籤', stage: [...officials, ...pool, { lay: 'drawn8', at: 'asked' }], law: ['國法§29Ⅰ', '國法§29Ⅱ'], text: '當場抽籤，選出六位國民法官和兩位備位。他們會和三位法官一起審判。', next: 'A4.hall.310' },
  { id: 'A4.hall.310', cam: 'hallDefender', who: 'defender', text: '梁檢察官，明天見。', next: 'A4.hall.320' },
  { id: 'A4.hall.320', cam: 'hall', text: '這些人昨天還不認識這件案子。從明天開始，你要用證據讓他們相信你。', next: 'END' },

  // ── 三位法官審理：不用選任，直接等第一次開庭 ──
  { id: 'A4.last.010', if: trio, fade: true, scene: 'office', cam: 'deskTop', light: 'night', step: '開庭前一晚', date: '2027-05-10 21:00', stage: [{ clear: true }, { lay: 'caseFile', at: 'desk' }], law: ['國法細則§7'], text: '沒有選任期日，明天就開庭。法檯上的三個人，都看過你送去的卷了。', next: 'A4.last.020' },
  { id: 'A4.last.020', if: trio, cam: 'desk', law: ['刑訴§155Ⅱ'], text: '可是判決只能用法庭上調查過的證據。明天，你還是要一項一項，從頭說清楚。', next: 'END' },
];
/** 改由三位法官審理以後，同一格換條號、換日期、換只有國民法官法庭才成立的話（和 d4.ts 一樣） */
const at = (id: string) => base.find((n) => n.id === id)!;
const other = (id: string, text?: string, more: Partial<Node> = {}): [string, Cond, string, Partial<Node>] => [id, trio, text ?? at(id).text!, { ...lawful(at(id)), next: at(id).next ?? at(id).choices![0]!.next, ...more }];
const why = (id: string, pick: string, text: string): Partial<Node> => ({ choices: lawful(at(id)).choices!.map((c) => c.id === pick ? { ...c, why: text } : c) });
export const nodes: Node[] = vary(base, [
  other('A4.court.010'), other('A4.court.030'), other('A4.court.040'),
  other('A4.court.045', '檢察官，對被告有利的資料也要送過來。請把那張紀錄補進卷裡。'),
  other('A4.court.100'), other('A4.court.110'),
  other('A4.court.320', undefined, why('A4.court.320', 'agree', '這個疑點和「是不是他做的」直接有關。讓法官當庭聽他說，比擋下來更有說服力。')),
  other('A4.court.330'), other('A4.court.400'),
  other('A4.court.420', '爭點整理完畢：是不是他做的，有沒有殺人的犯意。五月十一日，第一次開庭。', { set: [...admit(true, 'E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'), ...admit(false, 'E5', 'E7')] }),
  other('A4.court.430', '外套不能用了。三位法官都看過它的鑑定報告，可是判決裡一個字都不能寫。'),
  other('A4.meet.010', '檢察官，那天要對三個法官講話，我會怕。你教我怎麼講，好不好？', { date: '2027-05-05 15:00' }),
]);

const ME: RoleId[] = ['prosecutor'];
export const docs: Doc[] = [
  { id: 'a4.charge', title: '起訴書（節本）', for: ME, if: { flag: 'f.a4.fixed' }, body: ['被告沈柏舟，殺人罪，兩罪。', '「被告素行不良」一句，已經更正刪除。', { if: { flag: 'f.a3.ordered' }, text: '原本不起訴。再議之後，高等檢察署命令起訴。' }] },
  { id: 'a4.open', title: '證據開示紀錄', for: ME, if: { flag: 'f.a4.open' }, body: [{ if: is('open', 'all'), text: '偵查卷和證物，全部開示。' }, { if: is('open', 'limit'), text: '全部開示。證人的住址遮住，理由已經用書面告知。' }, { if: is('open', 'part'), text: '起初只開示一部分，法院裁定後才全部開示。' }, { if: is('visit', 'give'), text: '後巷住戶的訪查紀錄：收到當天補給辯護人。' }, { if: kept, text: '後巷住戶的訪查紀錄：沒有主動開示。' }] },
  { id: 'a4.evidence', title: '證據能力的裁定（節本）', for: ME, if: { eq: ['ev.E12.admitted', true] }, body: ['警詢筆錄：不使用。', { if: { eq: ['ev.E4.admitted', true] }, text: '外套和血跡鑑定：可以使用。' }, { if: { eq: ['ev.E4.admitted', false] }, text: '外套和血跡鑑定：排除。' }, '證人：阮氏秋、蔡萬壽、高啟仁。', '鑑定人：方靜儀、邱彥衡。'] },
  { id: 'a4.trio', title: '裁定：不行國民參與審判（節本）', for: ME, if: trio, body: ['本件不行國民參與審判。', '理由：警詢筆錄的內容外流，三家媒體刊登，難以期待公正。', { if: is('up', 'accept'), text: '檢察官沒有抗告，裁定確定。' }, { if: no(is('up', 'accept')), text: '檢察官提起抗告，高等法院駁回。' }, '由三位法官審理。偵查卷證送交法院。'] },
  { id: 'a4.jury', title: '選任結果', for: ME, if: { flag: 'f.a4.strike' }, body: ['28 號：裁定不選任。', { if: is('strike', 'use'), text: '31 號：檢方不附理由聲請不選任。' }, { if: no(is('strike', 'use')), text: '31 號：沒有被排除。' }, '選出國民法官六位、備位兩位。姓名和個人資料不公開。'] },
];
