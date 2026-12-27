// 書記官線　第一章：開庭以前。玩家是法院書記官鄒雅雯，2027 年 2 月 1 日到 6 月 7 日。
// 日期、裁定和其他角色的故事對得起來（j2、k1、a4、d4、s4）；這條線一律由國民法官審判。書記官不知道真相，也不能替法官決定。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C35。
//
// 旗標（都在 f.c1，後面的章節會用）：
//   box   'report' | 'sign' | 'open'     三箱卷證              duty  'duty' | 'desk' | 'back'     接續羈押的公文送到哪裡
//   copy  'both' | 'shred' | 'swap'      起訴書的兩個版本      press 'refer' | 'leak' | 'hint'    記者第一次打來
//   yien  'form' | 'wait' | 'side'       羅以恩來問            line  'full' | 'short' | 'mine'    被告的回答怎麼記
//   fix   'note' | 'change' | 'refuse'   被告請求補充          sent  'april' | 'may' | 'ask'      什麼時候寄通知
//   call  'plain' | 'tell' | 'off'       28 號打來             vi    'court' | 'none' | 'friend'  阮氏秋的通譯
//   note  'early' | 'late' | 'none'      被告的傳票            pick  'no' | 'job' | 'list'        記者第二次打來
//   rec   'fix' | 'hope' | 'type'        錄音有雜音（第三章核對錄音時會用到）
import type { Chapter, Cond, Doc, Effect, Node, StageCue } from '../engine/types';

export const chapter: Chapter = {
  id: 'C1', title: '第一章　開庭以前', order: 1, line: 'clerk', me: 'clerk',
  brief: '你是書記官鄒雅雯。你不能決定結果，但是這件案子的每一張紙，都會經過你的手。',
  start: 'C1.box.010', date: '2027-02-01 09:20', audience: 0, cast: {},
  titles: { clerk_inv: '地檢署書記官', daughter: '被害人的女兒' },
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.c1.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.c1.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const any = (...any: Cond[]): Cond => ({ any });
const room: StageCue[] = [{ clear: true }];
const court: StageCue[] = [{ clear: true }, { audience: 6 }, { put: 'presiding', seat: 'presiding' }, { put: 'judge_a', seat: 'judgeLeft' }, { put: 'judge_b', seat: 'judgeRight' }, { put: 'prosecutor', seat: 'prosecutor' }, { put: 'defender', seat: 'defender' }, { put: 'defendant', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }];

export const nodes: Node[] = [
  // ── 2/1 收案 ──
  { id: 'C1.box.010', scene: 'clerkRoom', cam: 'clerkRoom', light: 'day', step: '收案', date: '2027-02-01 09:20', stage: room, set: [{ set: ['role', 'clerk'] }], text: '星期一早上，臺灣澄安地方法院的書記官辦公室。你是鄒雅雯，刑事庭的書記官。', next: 'C1.box.020' },
  { id: 'C1.box.020', cam: 'clerkRoom', stage: [{ put: 'clerk_inv', seat: 'crVisitor' }, { lay: 'boxes', at: 'floor' }], text: '地檢署的書記官姜以澄推著推車進來，上面有三個箱子。', next: 'C1.box.030' },
  { id: 'C1.box.030', cam: 'crVisitor', stage: [{ hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', law: ['刑法§271Ⅰ', '國法§5Ⅰ'], text: '印刷廠那件，今天起訴。起訴書，還有三箱卷證，麻煩你簽收。', next: 'C1.box.040' },
  { id: 'C1.box.040', cam: 'clerkRoom', stage: [{ hold: null, who: 'clerk_inv' }], law: ['國法§43Ⅰ', '國法細則§83'], text: '殺人罪，由國民法官一起審判的案件。你看著那三個箱子。',
    choices: [
      { id: 'report', text: '收起訴書。箱子先不要動，馬上報告審判長。', verdict: 'ok', law: ['國法§43Ⅰ', '國法細則§83'],
        why: '這類案件起訴時不能連卷證一起送。法院不能看，要通知檢察官取回。', set: [set('box', 'report')], next: 'C1.box.050' },
      { id: 'sign', text: '照平常的案件，全部簽收，推到審判長那裡。', verdict: 'flaw', law: ['國法§43Ⅰ', '國法細則§83'],
        why: '一般案件是這樣，這一件不行。卷證放在審判長旁邊，別人會懷疑法官先看過了。', set: [set('box', 'sign')], next: 'C1.box.060' },
      { id: 'open', text: '先打開來，對一下目錄再說。', verdict: 'flaw', law: ['國法細則§83', '國法§43Ⅰ'],
        why: '不能看的是整個法院，也包括你。你每天和審判長說話，不小心就會把內容說出去。', set: [set('box', 'open')], next: 'C1.box.070' },
    ] },
  { id: 'C1.box.050', if: is('box', 'report'), cam: 'crVisitor', who: 'clerk_inv', text: '啊，對，國民法官的案件。一般案件送習慣了，我等一下推回去。', next: 'C1.box.080' },
  { id: 'C1.box.060', if: is('box', 'sign'), cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'presiding', voice: true, law: ['國法細則§83'], text: '雅雯，我門口怎麼有三箱卷證？我不能看，請他們今天就搬走。', next: 'C1.box.080' },
  { id: 'C1.box.070', if: is('box', 'open'), cam: 'crTop', stage: [{ lay: 'statement', at: 'desk' }], law: ['國法細則§83'], text: '最上面是警詢筆錄：「後來我有動手。」你馬上蓋起來，可是已經看到了。', next: 'C1.box.080' },
  { id: 'C1.box.080', cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'presiding', voice: true, law: ['國法§43Ⅰ'], text: '起訴書給我就好，卷證請檢察官領回。也寫一張公文給他們，留下紀錄。', next: 'C1.duty.010' },
  { id: 'C1.duty.010', cam: 'crVisitor', step: '接續羈押', stage: [{ lay: null, at: 'desk' }, { hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', law: ['國法細則§86Ⅰ', '國法細則§86Ⅱ'], text: '還有這一包。被告在押，要請法院審查要不要繼續羈押，所以附了一些偵查資料。',
    choices: [
      { id: 'duty', text: '送去分案，交給處理強制處分的法官。', verdict: 'ok', law: ['國法§44Ⅰ', '國法細則§86Ⅲ'],
        why: '第一次審判期日以前，羈押由沒有參與審理的法官決定。這些資料不能送到審理這件案子的法官手上。', set: [set('duty', 'duty')], next: 'C1.duty.040' },
      { id: 'desk', text: '人是我們這一庭的，一起放審判長桌上。', verdict: 'flaw', law: ['國法§44Ⅰ', '國法細則§86Ⅲ'],
        why: '那一包裡面有偵查資料。審判長看了，和看那三箱沒有兩樣。', set: [set('duty', 'desk')], next: 'C1.duty.020' },
      { id: 'back', text: '卷證都不能收，請他全部帶回去。', verdict: 'flaw', law: ['國法細則§86Ⅰ', '國法細則§86Ⅱ'],
        why: '這一包依規定就是要送來。退回去，今天就沒有法官可以審查他要不要繼續關。', set: [set('duty', 'back')], next: 'C1.duty.030' },
    ] },
  { id: 'C1.duty.020', if: is('duty', 'desk'), cam: 'crVisitor', who: 'clerk_inv', law: ['國法細則§86Ⅲ'], text: '等一下，信封上寫「處理強制處分之法官」。這個不是給你們審判長的吧？', next: 'C1.duty.040' },
  { id: 'C1.duty.030', if: is('duty', 'back'), cam: 'crVisitor', who: 'clerk_inv', law: ['國法細則§86Ⅰ'], text: '這包真的要收啦。人還關著，今天就要有法官看。你問一下分案的同事？', next: 'C1.duty.040' },
  { id: 'C1.duty.040', cam: 'clerkRoom', stage: [{ hold: null, who: 'clerk_inv' }], law: ['國法細則§93'], text: '你把那一包另外登記，送去給別的法官。三箱卷證推走了，你的桌上只剩下起訴書。', next: 'C1.copy.010' },

  // ── 2/3 兩個版本、記者 ──
  { id: 'C1.copy.010', fade: true, cam: 'crTop', step: '編卷', date: '2027-02-03 10:00', stage: [...room, { lay: 'twoCharges', at: 'desk' }], law: ['國法§43Ⅳ', '刑訴§54Ⅰ'], text: '檢察官送來更正後的起訴書，刪掉了一句話。現在你桌上有兩份。',
    choices: [
      { id: 'both', text: '兩份都編進卷裡，註明日期，送達更正後的。', verdict: 'ok', law: ['刑訴§54Ⅰ', '國法§43Ⅳ'],
        why: '法院收到的文書，由書記官編進卷宗。改過什麼、什麼時候改的，以後都查得到。', set: [set('copy', 'both')], next: 'C1.copy.040' },
      { id: 'shred', text: '舊的已經沒有用了，放進碎紙機。', verdict: 'flaw', law: ['刑訴§54Ⅰ'],
        why: '那是檢察官正式送來的文書，不是草稿。碎掉以後，沒有人能證明它寫過什麼。', set: [set('copy', 'shred')], next: 'C1.copy.020' },
      { id: 'swap', text: '抽掉舊的，換成新的，日期寫二月一日。', verdict: 'illegal', err: 'ERR_FALSE_RECORD', law: ['刑法§213', '刑訴§54Ⅰ'],
        why: '起訴書是二月三日才更正的。明知道不是真的還寫進卷裡，可能構成公務員登載不實。', set: [set('copy', 'swap')], next: 'C1.copy.030' },
    ] },
  { id: 'C1.copy.020', if: is('copy', 'shred'), cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'presiding', voice: true, law: ['刑訴§54Ⅰ'], text: '原來那一份呢？……請地檢署補一份影本，附在卷裡，寫清楚為什麼是影本。', next: 'C1.copy.040' },
  { id: 'C1.copy.030', if: is('copy', 'swap'), cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'presiding', voice: true, law: ['刑法§213'], text: '收文章是二月三日，卷面寫二月一日？改回來。卷宗上的日期，一天都不能動。', next: 'C1.copy.040' },
  { id: 'C1.copy.040', cam: 'crTop', stage: [{ lay: 'servePaper', at: 'desk' }], law: ['刑訴§56Ⅱ', '刑訴§61Ⅱ'], text: '要送達給沈柏舟的那一份，你囑託看守所的長官交給他。他簽收了，才會有送達證書回來。', next: 'C1.press.010' },
  { id: 'C1.press.010', cam: 'crTop', step: '電話', date: '2027-02-03 16:10', stage: [{ lay: 'deskPhone', at: 'desk' }], law: ['刑法§132Ⅰ', '法組§86Ⅰ'], text: '電話響了。「書記官你好，我是記者。印刷廠那件，起訴書裡他有承認嗎？」',
    choices: [
      { id: 'refer', text: '「案件內容我不能說，請您問法院的發言人。」', verdict: 'ok', law: ['刑法§132Ⅰ', '法組§86Ⅰ'],
        why: '你因為工作才知道的事，不能私下告訴別人。開庭的時間會公告，他可以來旁聽。', set: [set('press', 'refer')], next: 'C1.press.020' },
      { id: 'hint', text: '「我不能說。不過你下個月來旁聽，會很精彩。」', verdict: 'flaw', law: ['刑法§132Ⅰ'],
        why: '你沒有說內容，可是聽的人會自己猜。明天的報導可能會寫「法院人士透露」。', set: [set('press', 'hint')], next: 'C1.press.030' },
      { id: 'leak', text: '「沒有承認。我把起訴書那一段唸給你聽。」', verdict: 'illegal', err: 'ERR_LEAK', law: ['刑法§132Ⅰ'],
        why: '公務員把職務上應該保密的消息告訴別人，有刑事責任。而且以後的國民法官，也會看到這則新聞。', set: [set('press', 'leak')], next: 'C1.press.030' },
    ] },
  { id: 'C1.press.020', if: is('press', 'refer'), cam: 'crTop', text: '「好吧，我再問問看。」他聽起來一點也不意外。', next: 'C1.yien.010' },
  { id: 'C1.press.030', if: any(is('press', 'hint'), is('press', 'leak')), cam: 'crTop', law: ['刑法§132Ⅰ'], text: '隔天早上，網路新聞寫著「據法院人士透露」。整個辦公室都在問，是誰說的。', next: 'C1.yien.010' },

  // ── 2/22 羅以恩 ──
  { id: 'C1.yien.010', fade: true, cam: 'crVisitor', step: '櫃檯', date: '2027-02-22 11:00', stage: [...room, { put: 'daughter', seat: 'crVisitor' }], who: 'daughter', text: '我是羅以恩，羅永峻的女兒。我想問，開庭的時候，會有人通知我嗎？', next: 'C1.yien.020' },
  { id: 'C1.yien.020', cam: 'crVisitor', who: 'daughter', text: '還是說……我只能看新聞才知道？',
    choices: [
      { id: 'form', text: '跟她說可以聲請參與訴訟，拿空白的聲請狀給她。', verdict: 'ok', law: ['刑訴§455-38Ⅱ', '刑訴§455-43Ⅰ', '刑訴§271Ⅱ'],
        why: '你可以說明有哪些程序。她參與訴訟以後，準備程序也要通知她；准不准，由法官決定。', set: [set('yien', 'form')], next: 'C1.yien.030' },
      { id: 'wait', text: '「法院會寄通知，您在家裡等就好。」', verdict: 'flaw', law: ['刑訴§271Ⅱ', '刑訴§455-38Ⅱ'],
        why: '審判期日會通知她，準備程序不一定會。她問了你才沒有錯過，你可以多說一句。', set: [set('yien', 'wait')], next: 'C1.yien.040' },
      { id: 'side', text: '「您放心，這種案子一定會重判的。」', verdict: 'flaw', law: ['刑訴§154Ⅰ', '刑訴§455-38Ⅱ'],
        why: '你是想安慰她。可是案子還沒有審，她會以為這是法院的意思。', set: [set('yien', 'side')], next: 'C1.yien.050' },
    ] },
  { id: 'C1.yien.030', if: is('yien', 'form'), cam: 'crVisitor', stage: [{ hold: 'paper', who: 'daughter' }], who: 'daughter', text: '原來可以坐在前面。謝謝。你是第一個跟我說清楚的人。', next: 'C1.yien.060' },
  { id: 'C1.yien.040', if: is('yien', 'wait'), cam: 'crVisitor', who: 'daughter', law: ['刑訴§455-38Ⅱ'], text: '好……那我自己再去問檢察官。她說過，家屬好像可以聲請什麼。', next: 'C1.yien.060' },
  { id: 'C1.yien.050', if: is('yien', 'side'), cam: 'crVisitor', law: ['刑訴§154Ⅰ'], text: '「真的嗎？是法官說的嗎？」你把話收回來，她的表情又暗了下去。', next: 'C1.yien.060' },
  { id: 'C1.yien.060', cam: 'clerkRoom', stage: [{ remove: 'daughter' }], text: '她走了以後，你把開庭日期寫在月曆上。三月十六日，第一次準備程序。', next: 'C1.first.010' },

  // ── 3/16 準備程序 ──
  { id: 'C1.first.010', fade: true, scene: 'court', cam: 'recView', step: '第一份筆錄', date: '2027-03-16 09:30', stage: [...court, { write: null }], law: ['國法§47Ⅰ', '刑訴§273Ⅳ'], text: '第一次準備程序。你坐在法官前面，面對整個法庭。別人看人，你看螢幕。', next: 'C1.first.020' },
  { id: 'C1.first.020', cam: 'recTop', stage: [{ write: '（被告到庭，未受拘束）' }], law: ['刑訴§273Ⅳ', '刑訴§41Ⅰ①'], text: '準備程序處理的事，由書記官做成筆錄。問了什麼、答了什麼，都由你打下來。', next: 'C1.first.030' },
  { id: 'C1.first.030', if: any(is('box', 'sign'), is('box', 'open')), cam: 'defender', who: 'defender', law: ['國法§43Ⅰ', '國法細則§83'], text: '審判長，偵查卷證曾經留在法院，書記官也處理過。請記明筆錄。', next: 'C1.first.040' },
  { id: 'C1.first.040', if: any(is('box', 'sign'), is('box', 'open')), cam: 'recTop', stage: [{ write: '辯護人：偵查卷證一度留在法院，請記明。' }], text: '你把自己做錯的事打下來。一個字都沒有少。', next: 'C1.first.050' },
  { id: 'C1.first.050', cam: 'presiding', who: 'presiding', law: ['國法§47Ⅱ②'], text: '檢察官起訴你殺害羅永峻和何素雲。你承認嗎？', next: 'C1.first.060' },
  { id: 'C1.first.060', cam: 'defendant', stage: [{ write: '審判長問：你承認嗎？' }], who: 'defendant', text: '不承認。我進去的時候，他們已經倒在地上了。', next: 'C1.first.070' },
  { id: 'C1.first.070', cam: 'recTop', law: ['刑訴§41Ⅰ①', '刑訴§273Ⅳ'], text: '游標停在「被告答」後面。你要怎麼記？',
    choices: [
      { id: 'full', text: '「不承認。我進去的時候，他們已經倒在地上了。」', verdict: 'ok', law: ['刑訴§41Ⅰ①', '刑訴§273Ⅳ'],
        why: '他說的每一句都有意思。照他的話記，以後的人才知道他從一開始就是這樣說的。', set: [set('line', 'full')], next: 'C1.first.080' },
      { id: 'short', text: '「否認犯罪。」', verdict: 'flaw', law: ['刑訴§41Ⅰ①'],
        why: '沒有錯，但是少了最重要的一句：他說進去的時候，人已經倒了。以後會有人想知道他什麼時候開始這樣說。', set: [set('line', 'short')], next: 'C1.first.090' },
      { id: 'mine', text: '「承認到過現場，但否認殺人。」', verdict: 'flaw', law: ['刑訴§41Ⅰ①'],
        why: '這是你整理出來的，不是他說的。「承認」兩個字，看的人會當成是他自己說的。', set: [set('line', 'mine')], next: 'C1.first.100' },
    ] },
  { id: 'C1.first.080', if: is('line', 'full'), cam: 'recTop', stage: [{ write: '被告答：不承認。我進去的時候，他們已經倒在地上了。' }], text: '你按下換行。他說的話，一個字一個字留在螢幕上。', next: 'C1.first.110' },
  { id: 'C1.first.090', if: is('line', 'short'), cam: 'recTop', stage: [{ write: '被告答：否認犯罪。' }], text: '四個字，很快就打完了。你抬起頭，他還看著審判長，好像以為自己說了很多。', next: 'C1.first.110' },
  { id: 'C1.first.100', if: is('line', 'mine'), cam: 'recTop', stage: [{ write: '被告答：承認到過現場，但否認殺人。' }], text: '唸起來很清楚。你沒有多想，就按下換行。', next: 'C1.first.110' },
  { id: 'C1.first.110', cam: 'defendant', who: 'defendant', anim: { defendant: 'nervous' }, text: '我挪用公司的錢，怕被發現，拿了帳冊就走。沒有報警，是我不對。', next: 'C1.fix.010' },

  { id: 'C1.fix.010', cam: 'recTop', step: '更正', date: '2027-03-16 11:20', stage: [{ write: '被告答：我挪用公司的錢，怕被發現，拿了帳冊就走。' }], law: ['刑訴§41Ⅱ', '刑訴§273Ⅳ'], text: '結束之前，你把筆錄拿給沈柏舟看，問他有沒有記錯。溫若瑾站在旁邊一起看。', next: 'C1.fix.020' },
  { id: 'C1.fix.020', cam: 'defender', who: 'defender', law: ['刑訴§41Ⅱ', '刑訴§41Ⅲ'], text: '「怕被發現」後面，請補一句：他怕被發現的是挪用公款，不是別的事。', next: 'C1.fix.030' },
  { id: 'C1.fix.030', cam: 'defendant', who: 'defendant', law: ['刑訴§41Ⅲ'], text: '對，我說的是錢的事。',
    choices: [
      { id: 'note', text: '原來那句不動，把他和律師的補充記在後面。', verdict: 'ok', law: ['刑訴§41Ⅲ'],
        why: '請求增加、刪除或變更的時候，把他們的陳述附記上去。原來說過什麼、後來補了什麼，兩樣都看得到。', set: [set('fix', 'note')], next: 'C1.fix.040' },
      { id: 'change', text: '直接改成「怕挪用公款被發現」，比較通順。', verdict: 'flaw', law: ['刑訴§41Ⅲ', '刑訴§100-1Ⅱ'],
        why: '他當時不是這樣說的。以後拿錄音來對，會對不起來；要補充，就寫明是補充。', set: [set('fix', 'change')], next: 'C1.fix.050' },
      { id: 'refuse', text: '「剛才沒有說，現在不能加。」', verdict: 'flaw', law: ['刑訴§41Ⅱ', '刑訴§41Ⅲ'],
        why: '給他看筆錄，就是要讓他有機會說哪裡不對。請求補充是他的權利，律師也可以表示意見。', set: [set('fix', 'refuse')], next: 'C1.fix.060' },
    ] },
  { id: 'C1.fix.040', if: is('fix', 'note'), cam: 'recTop', stage: [{ write: '被告及辯護人補充：怕被發現的是挪用公款。' }], law: ['刑訴§41Ⅲ'], text: '你在後面加上一行。沈柏舟又看了一次，點點頭。', next: 'C1.fix.070' },
  { id: 'C1.fix.050', if: is('fix', 'change'), cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§41Ⅲ'], text: '等一下，他剛才不是這樣說的。要補充可以，請寫在後面，不要改前面。', next: 'C1.fix.065' },
  { id: 'C1.fix.060', if: is('fix', 'refuse'), cam: 'presiding', who: 'presiding', law: ['刑訴§41Ⅲ'], text: '書記官，他可以請求補充。請把他們的意思記在後面。', next: 'C1.fix.065' },
  { id: 'C1.fix.065', if: no(is('fix', 'note')), cam: 'recTop', stage: [{ write: '被告及辯護人補充：怕被發現的是挪用公款。' }], law: ['刑訴§41Ⅲ'], text: '你照著改過來。原來那一句還在，補充的寫在下面一行。', next: 'C1.fix.070' },
  { id: 'C1.fix.070', cam: 'recView', law: ['刑訴§273Ⅳ'], text: '印出來以後，到庭的人一個一個在最後一行後面簽名。沈柏舟簽得很慢。', next: 'C1.fix.080' },
  { id: 'C1.fix.080', cam: 'recTop', text: '下面還有很多空白，你沒有讓別人再加一個字。', next: 'C1.sent.010' },

  // ── 4/12 通知候選國民法官 ──
  { id: 'C1.sent.010', fade: true, scene: 'clerkRoom', cam: 'crTop', step: '通知書', date: '2027-04-12 10:00', stage: [...room, { lay: 'noticePaper', at: 'desk' }], law: ['國法§21Ⅰ', '選任辦法§23Ⅱ'], text: '名冊抽好了。每個人一份通知書、一本說明書、一張調查表。選任期日是六月七日。',
    choices: [
      { id: 'april', text: '四月底以前全部寄出去，退回來的還來得及補寄。', verdict: 'ok', law: ['國法§22Ⅰ', '選任辦法§23Ⅰ'],
        why: '選任期日的三十日以前就要通知。有人搬家、有人沒收到，要留時間重寄。', set: [set('sent', 'april')], next: 'C1.sent.040' },
      { id: 'may', text: '太早寄大家會忘記，五月二十日再寄。', verdict: 'flaw', law: ['國法§22Ⅰ', '國法§22Ⅱ'],
        why: '離六月七日只剩十八天，不到三十日。收到的人還要填調查表，在選任期日十日以前送回來。', set: [set('sent', 'may')], next: 'C1.sent.020' },
      { id: 'ask', text: '先打電話問誰有空，有空的再寄。', verdict: 'flaw', law: ['國法§21Ⅰ', '選任辦法§23Ⅰ'],
        why: '名單是隨機抽出來的，每個人都要通知。只找有空的人，就不是隨機抽選了。', set: [set('sent', 'ask')], next: 'C1.sent.030' },
    ] },
  { id: 'C1.sent.020', if: is('sent', 'may'), cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'presiding', voice: true, law: ['國法§22Ⅰ'], text: '五月二十日？你算一下，那樣不到三十日。這個月就寄。', next: 'C1.sent.040' },
  { id: 'C1.sent.030', if: is('sent', 'ask'), cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'presiding', voice: true, law: ['國法§21Ⅰ'], text: '不能先挑過。名單上的人全部都寄，不能來的，請他寫在調查表上。', next: 'C1.sent.040' },
  { id: 'C1.sent.040', cam: 'crTop', stage: [{ lay: 'noticePaper', at: 'desk' }], law: ['國法§40Ⅰ'], text: '你把信一封一封封好。信封上的名字和地址，除了法院，誰都不能知道。', next: 'C1.call.010' },
  { id: 'C1.call.010', fade: true, cam: 'crTop', step: '28 號', date: '2027-05-03 14:30', stage: [...room, { lay: 'deskPhone', at: 'desk' }], who: 'candidate_28', voice: true, law: ['國法細則§82Ⅰ', '國法§22Ⅱ'], text: '我收到通知書，編號 28。是不是印刷廠那個？那種人還要審嗎？',
    choices: [
      { id: 'plain', text: '「案件內容我不能說。調查表請照實填，當天會再問您。」', verdict: 'ok', law: ['國法§22Ⅱ', '國法§26Ⅱ'],
        why: '你只說明程序。他對案子有什麼想法，選任那天由法官、檢察官和辯護人來問。', set: [set('call', 'plain')], next: 'C1.call.020' },
      { id: 'tell', text: '「對，就是那件。新聞寫得很清楚了。」', verdict: 'flaw', law: ['國法§46', '國法細則§82Ⅰ'],
        why: '他會去找新聞來看，還會覺得法院也認為新聞是對的。國民法官要從法庭上的證據開始認識這件案子。', set: [set('call', 'tell')], next: 'C1.call.030' },
      { id: 'off', text: '「您這樣想，那天就不用來了。」', verdict: 'flaw', law: ['國法§99②', '國法§27Ⅰ'],
        why: '要不要選任他，由法院裁定，不是你在電話裡決定。他沒有正當理由不到，還可能被罰錢。', set: [set('call', 'off')], next: 'C1.call.040' },
    ] },
  { id: 'C1.call.020', if: is('call', 'plain'), cam: 'crTop', who: 'candidate_28', voice: true, text: '好啦，我會去。你們書記官講話都這麼小心嗎？', next: 'C1.vi.010' },
  { id: 'C1.call.030', if: is('call', 'tell'), cam: 'crTop', text: '「我就知道！我每天都在看那個新聞。」你後悔了，可是話收不回來。', next: 'C1.vi.010' },
  { id: 'C1.call.040', if: is('call', 'off'), cam: 'crTop', law: ['國法§99②'], text: '你想起通知書上寫的罰鍰，趕快打回去更正：「對不起，您還是要來。」', next: 'C1.vi.010' },

  // ── 5/20 證人、通譯、傳票 ──
  { id: 'C1.vi.010', fade: true, cam: 'crTop', step: '通譯', date: '2027-05-20 10:00', stage: [...room, { lay: 'summonsPaper', at: 'desk' }], law: ['刑訴§175Ⅰ', '法組§98'], text: '證人的傳票今天要寄。阮氏秋是越南籍，國語說得不錯，在工廠跟大家都能聊天。',
    choices: [
      { id: 'court', text: '先問她要用哪一種語言作證，安排法院的特約通譯。', verdict: 'ok', law: ['法組§98', '刑訴§99Ⅱ'],
        why: '會聊天，不一定能在法庭上把時間、聲音說得準。通譯也不能和案子的人有關係。', set: [set('vi', 'court')], next: 'C1.vi.020' },
      { id: 'none', text: '她國語很好，不用通譯。', verdict: 'flaw', law: ['法組§98', '刑訴§99Ⅱ'],
        why: '一個字的差別，在法庭上可能很重要。她需不需要通譯，至少要先問她。', set: [set('vi', 'none')], next: 'C1.vi.030' },
      { id: 'friend', text: '請她找一位同鄉陪她來，順便翻譯。', verdict: 'flaw', law: ['法組§98', '刑訴§99Ⅱ'],
        why: '同鄉可能認識工廠的人，也沒有受過法庭通譯的訓練。翻錯了，沒有人知道。', set: [set('vi', 'friend')], next: 'C1.vi.030' },
    ] },
  { id: 'C1.vi.020', if: is('vi', 'court'), cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'witness_ruan', voice: true, text: '我可以講國語。可是那天的事情，我想用越南話講，比較不會講錯。', next: 'C1.vi.040' },
  { id: 'C1.vi.030', if: no(is('vi', 'court')), cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'presiding', voice: true, law: ['法組§98'], text: '通譯找好了嗎？請用法院的特約通譯。記得先問她，想用什麼語言。', next: 'C1.vi.040' },
  { id: 'C1.vi.040', cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'interp_vi', voice: true, text: '六月九日對嗎？我是黎明珠，可以。請先告訴我會用到哪些專有名詞。', next: 'C1.note.010' },
  { id: 'C1.note.010', cam: 'crTop', step: '傳票', stage: [{ lay: 'summonsPaper', at: 'desk' }], law: ['刑訴§271Ⅰ', '刑訴§272'], text: '最後一張是沈柏舟的傳票。第一次審判期日，六月八日。',
    choices: [
      { id: 'early', text: '今天就請看守所轉交，確定六月一日以前送到。', verdict: 'ok', law: ['刑訴§272', '刑訴§73', '刑訴§56Ⅱ'],
        why: '第一次審判期日的傳票，至遲要在七日以前送達。人在看守所，要通知監所的長官。', set: [set('note', 'early')], next: 'C1.note.030' },
      { id: 'late', text: '他人在看守所，很快。六月四日再送就好。', verdict: 'flaw', law: ['刑訴§272'],
        why: '那天離開庭只剩四天，不到七日。七日是留給他準備的時間，和路途遠近沒有關係。', set: [set('note', 'late')], next: 'C1.note.020' },
      { id: 'none', text: '法警那天會去帶他，不用傳票。', verdict: 'flaw', law: ['刑訴§271Ⅰ', '刑訴§73'],
        why: '審判期日一定要傳喚被告。他要知道哪一天、幾點、為了什麼事，而不是突然被帶出來。', set: [set('note', 'none')], next: 'C1.note.020' },
    ] },
  { id: 'C1.note.020', if: no(is('note', 'early')), cam: 'crTop', law: ['刑訴§272', '刑訴§56Ⅱ'], text: '你翻了一下月曆，又算了一次，還是今天就送出去。', next: 'C1.note.030' },
  { id: 'C1.note.030', fade: true, cam: 'crTop', date: '2027-05-26 09:10', stage: [...room, { lay: 'servePaper', at: 'desk' }], law: ['刑訴§61Ⅱ'], text: '送達證書回來了，上面有沈柏舟的簽名和日期。你把它釘進卷裡。', next: 'C1.pick.010' },

  // ── 6/7 開庭前一晚 ──
  { id: 'C1.pick.010', fade: true, cam: 'clerkRoom', light: 'night', step: '前一晚', date: '2027-06-07 18:30', stage: room, law: ['國法§25Ⅰ'], text: '六月七日，選任結束了。六位國民法官、兩位備位都選好了，明天早上九點開庭。', next: 'C1.pick.020' },
  { id: 'C1.pick.020', cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], law: ['國法§40Ⅰ', '國法細則§80Ⅰ'], text: '又是那位記者。「選到什麼樣的人？不用名字，說職業就好。」',
    choices: [
      { id: 'no', text: '「都不能說。也請您不要去找他們。」', verdict: 'ok', law: ['國法§40Ⅰ', '國法§41Ⅰ'],
        why: '他們的個人資料不能公開，任何人也不能為了影響審判去接觸他們。', set: [set('pick', 'no')], next: 'C1.rec.010' },
      { id: 'job', text: '「有上班族，也有自己做生意的。這樣可以了吧。」', verdict: 'flaw', law: ['國法§40Ⅰ'],
        why: '這個城市不大，職業加上性別、年齡，很容易猜出是誰。', set: [set('pick', 'job')], next: 'C1.pick.030' },
      { id: 'list', text: '「名單我傳給你，不要說是我給的。」', verdict: 'illegal', err: 'ERR_LEAK', law: ['國法§40Ⅰ', '刑法§132Ⅰ'],
        why: '這是殺人案。你把他們的名字交出去，他們和家人都可能遇到危險，你也有刑事責任。', set: [set('pick', 'list')], next: 'C1.pick.040' },
    ] },
  { id: 'C1.pick.030', if: is('pick', 'job'), cam: 'crTop', law: ['國法§40Ⅰ'], text: '他馬上接著問：「做什麼生意？店在哪裡？」你這才發現不對，把電話掛了。', next: 'C1.rec.010' },
  { id: 'C1.pick.040', if: is('pick', 'list'), cam: 'crTop', who: 'presiding', voice: true, law: ['國法§40Ⅰ', '刑法§132Ⅰ'], text: '我都聽到了。名單放下，不准傳。這件事我會往上報告，今晚先把工作做完。', next: 'C1.rec.010' },
  { id: 'C1.rec.010', fade: true, scene: 'courtCitizen', cam: 'recView', step: '測試', date: '2027-06-07 19:10', stage: [...room, { write: null }], law: ['刑訴§44-1Ⅰ', '法組§90Ⅰ'], text: '最後一件事，測試錄音。你對著空的法庭說：「測試，一、二、三。」', next: 'C1.rec.020' },
  { id: 'C1.rec.020', cam: 'recTop', stage: [{ write: '測試，一、二、三。' }], law: ['刑訴§44-1Ⅰ'], text: '播出來，後面有沙沙的雜音。人聲聽得到，只是不太清楚。資訊室的人剛剛下班。',
    choices: [
      { id: 'fix', text: '打電話請他回來修，今天一定要弄好。', verdict: 'ok', law: ['刑訴§44-1Ⅰ', '刑訴§44-1Ⅱ'],
        why: '審判期日要全程錄音。以後有人說筆錄記錯了，就要靠它來核對。', set: [set('rec', 'fix')], next: 'C1.rec.030' },
      { id: 'type', text: '不修也沒關係，我打字很快，記得下來。', verdict: 'flaw', law: ['刑訴§44-1Ⅰ', '刑訴§44-1Ⅱ'],
        why: '你打得再快，也會有記錯的時候。錄音就是用來檢查你的。', set: [set('rec', 'type')], next: 'C1.rec.040' },
      { id: 'hope', text: '聽得到就好，明天再請他來看。', verdict: 'flaw', law: ['刑訴§44-1Ⅰ'],
        why: '明天早上九點就開庭，來不及的話，第一天的錄音就會是這個樣子。', set: [set('rec', 'hope')], next: 'C1.rec.040' },
    ] },
  { id: 'C1.rec.030', if: is('rec', 'fix'), cam: 'recView', text: '他回來換了一條線，雜音不見了。「書記官，你是第一個開庭前一晚還在測的。」', next: 'C1.end.010' },
  { id: 'C1.rec.040', if: no(is('rec', 'fix')), cam: 'recView', text: '你關掉機器。那個沙沙的聲音，好像還留在耳朵裡。', next: 'C1.end.010' },
  { id: 'C1.end.010', cam: 'recTop', stage: [{ write: null }], law: ['刑訴§44Ⅰ', '刑訴§47'], text: '明天開始的三天，會有很多人說話。審判有沒有照程序走，以後只看你寫的筆錄。', next: 'C1.end.020' },
  { id: 'C1.end.020', cam: 'recView', text: '你把椅子推好，關了燈。法檯上的九張椅子，都還空著。', next: 'END' },
];

const ME: Doc['for'] = ['clerk'];
export const docs: Doc[] = [
  { id: 'c1.dates', title: '期限表（你自己做的）', for: ME, body: ['選任期日：六月七日。三十日以前通知候選國民法官；調查表在十日以前送回來。', '第一次審判期日：六月八日。被告的傳票，七日以前送達。', '證人的傳票：到場期日二十四小時以前送達。', '審判筆錄：每次開庭後三日內整理好。'] },
  { id: 'c1.charge', title: '起訴書（節本）', for: ME, body: ['被告：沈柏舟。', '犯罪事實：被告於民國一一五年十月十六日晚間，在澄安市永峻印刷廠內，持鈍器殺害羅永峻、何素雲。', '所犯法條：刑法第二百七十一條第一項，兩罪。', { if: is('copy', 'both'), text: '卷內註記：二月一日收到原本，二月三日收到更正後的版本，兩份都編在卷內。' }, { if: is('copy', 'shred'), text: '卷內註記：二月一日收到的那一份已經銷毀，由地檢署補送影本。' }, { if: is('copy', 'swap'), text: '卷內註記：收文日期曾經誤寫，已經改回二月三日。' }] },
  { id: 'c1.prep', title: '三月十六日準備程序筆錄（節本）', for: ME, if: { any: [is('line', 'full'), is('line', 'short'), is('line', 'mine')] }, body: [
    { if: any(is('box', 'sign'), is('box', 'open')), text: '辯護人：偵查卷證一度留在法院，請記明。' }, '審判長問：檢察官起訴你殺害羅永峻和何素雲。你承認嗎？',
    { if: is('line', 'full'), text: '被告答：不承認。我進去的時候，他們已經倒在地上了。' }, { if: is('line', 'short'), text: '被告答：否認犯罪。' }, { if: is('line', 'mine'), text: '被告答：承認到過現場，但否認殺人。' },
    { if: any(is('fix', 'note'), is('fix', 'change'), is('fix', 'refuse')), text: '被告答：我挪用公司的錢，怕被發現，拿了帳冊就走。沒有報警，是我不對。' }, { if: any(is('fix', 'note'), is('fix', 'change'), is('fix', 'refuse')), text: '被告及辯護人補充：怕被發現的是挪用公款。' }] },
];
