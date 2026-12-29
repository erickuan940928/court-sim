// 第二個案件「一張提款卡」　法官線第一章：一個人審。玩家是葉沛琪，2027 年 3 月 2 日到 4 月 13 日。
// 情節混合好幾件公開的判決以後重新編寫，姓名、地點、金額都是虛構的。設定見 docs/CASE.md C47。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。
//
// 每局不同的情節在 f.m（out 餘額領光、ask 問過人頭帳戶、loan 以前貸過款、late 隔幾天才報案），由 src/rules/card.ts 抽，和真相無關。
// 旗標（都在 f.m1，後面的章節會用）：
//   panel  'one' | 'later' | 'must'     要不要合議              form   'wait' | 'ready'            還沒開庭就先寫判決格式
//   right  'tell' | 'skip' | 'scold'    開庭先說什麼            law    'aid' | 'pause' | 'none'    他沒有律師
//   plea   'deny' | 'simple' | 'press'  他只承認寄了卡片        push   'stop' | 'take'             他說「那我認好了」
//   point  'mind' | 'act' | 'anyone'    爭點                    chat   'whole' | 'part'            對話紀錄
//   su     'paper' | 'call'             蘇玉琴的筆錄            bank   'yes' | 'no'                以前的貸款資料
//   past   'no' | 'yes'                 高中的記過紀錄          report 'yes' | 'no'                報案紀錄
//   pay    'med' | 'later' | 'price'    蘇玉琴問錢拿不拿得回來
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue, WarrantForm } from '../engine/types';

export const chapter: Chapter = {
  id: 'M1', title: '第一章　一個人審', order: 1, case: 'card', me: 'judge_b',
  brief: '你是法官葉沛琪。這件案子沒有審判長，也沒有別人可以商量。開庭以前，先弄清楚要審什麼。',
  start: 'M1.open.010', date: '2027-03-02 09:40', audience: 0, cast: { clerk_plain: 'deskLeft' },
  titles: { prosecutor_inv: '檢察官', su: '被害人' },
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.m1.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.m1.' + path, value] });
const m = (path: string): Cond => ({ flag: 'f.m.' + path });
const no = (cond: Cond): Cond => ({ not: cond });
const any = (...any: Cond[]): Cond => ({ any });
const court: StageCue[] = [{ clear: true }, { audience: 3 }, { remove: 'citizen_2' }, { put: 'su', seat: 'guest7' }, { put: 'clerk', seat: 'clerk' }, { put: 'prosecutor_inv', seat: 'prosecutor' }, { put: 'fan', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }];

const list: WarrantForm = {
  title: '要調查的證據（節本）',
  head: [['案由', '幫助詐欺等'], ['被告', '范育誠'], ['提出的人', '檢察官、被告']],
  rows: [
    { node: 'M1.list.010', label: '對話', ask: '范育誠和「貸款專員」的對話截圖。卷裡只有最後兩天的，前面的沒有附。', mark: { whole: '看完整的', part: '用現有的' } },
    { node: 'M1.list.020', label: '蘇玉琴', ask: '蘇玉琴的警詢筆錄：怎麼被騙、匯了多少。檢察官提出，范育誠說沒有意見。', mark: { paper: '用筆錄', call: '傳本人' } },
    { node: 'M1.list.030', label: '貸款', ask: '檢察官聲請向銀行調取：范育誠以前有沒有貸過款、當時交了哪些資料。', mark: { yes: '准', no: '駁回' } },
    { node: 'M1.list.040', label: '記過', ask: '檢察官提出：范育誠高中時偷拿同學的錢，被記過。', mark: { no: '駁回', yes: '准' } },
    { node: 'M1.list.050', label: '報案', ask: '范育誠說他去派出所報過案，請法院調紀錄。', mark: { yes: '准', no: '駁回' } },
  ],
};

export const nodes: Node[] = [
  // ── 3/2 收案 ──
  { id: 'M1.open.010', scene: 'office', cam: 'desk', light: 'day', step: '收案', date: '2027-03-02 09:40', set: [{ set: ['role', 'judge.single'] }, { run: 'dealM' }], stage: [{ lay: 'files', at: 'desk' }], text: '你是法官葉沛琪。桌上這一件，不是印刷廠那件，是新分給你的案子。', next: 'M1.open.020' },
  { id: 'M1.open.020', cam: 'deskLeft', who: 'clerk_plain', law: ['刑訴§264Ⅲ'], text: '幫助詐欺、幫助洗錢。起訴書和偵查卷一起送來了，這種案子可以先看卷。', next: 'M1.open.030' },
  { id: 'M1.open.030', cam: 'deskTop', stage: [{ lay: 'cardCharge', at: 'desk' }], law: ['刑法§30Ⅰ', '刑法§339Ⅰ', '洗防§19Ⅰ'], text: '被告范育誠，二十六歲。去年九月，他把提款卡寄給沒有見過面的人，密碼用訊息傳過去。', next: 'M1.open.040' },
  { id: 'M1.open.040', cam: 'deskTop', stage: [{ lay: 'mailSlip', at: 'desk' }], text: '寄件單上，收件人寫「林專員」。四天後，蘇玉琴被騙的十二萬元，匯進了他的帳戶。', next: 'M1.open.050' },
  { id: 'M1.open.050', if: m('out'), cam: 'deskTop', stage: [{ lay: 'bankOut', at: 'desk' }], text: '交易明細：寄出前一天，他把八千七百元領出來，剩下四十二元。', next: 'M1.open.060' },
  { id: 'M1.open.060', if: no(m('out')), cam: 'deskTop', stage: [{ lay: 'bankLeft', at: 'desk' }], text: '交易明細：寄出的時候，帳戶裡還有八千七百元。後來，連這些錢也一起被領走。', next: 'M1.open.070' },
  { id: 'M1.open.070', cam: 'deskTop', text: '十二萬元進來以後，十一分鐘就被領光了。他說：「我只是想借錢。」', next: 'M1.panel.010' },
  { id: 'M1.panel.010', cam: 'deskLeft', step: '幾位法官', who: 'clerk_plain', law: ['刑訴§284-1Ⅰ⑦', '刑訴§284-1Ⅱ'], text: '這件分給你一個人審。洗錢罪最重可以判五年，要不要改成三位法官合議？',
    choices: [
      { id: 'one', text: '這是詐欺和它一起的洗錢，可以一個人審。', verdict: 'ok', law: ['刑訴§284-1Ⅰ⑦'],
        why: '第一審原則上由三位法官合議，但是法律列了例外。詐欺罪和跟它有裁判上一罪關係的洗錢罪，可以由一位法官審理。', set: [set('panel', 'one')], next: 'M1.form.010' },
      { id: 'later', text: '先記下來，聽過雙方的意見再決定。', verdict: 'ok', law: ['刑訴§284-1Ⅱ'],
        why: '案情繁雜或有特殊情形，才改成合議，而且要在第一次審判期日以前，先聽雙方的意見。', set: [set('panel', 'later')], next: 'M1.form.010' },
      { id: 'must', text: '最重超過三年的罪，一定要三位法官。', verdict: 'flaw', law: ['刑訴§284-1Ⅰ⑦', '刑訴§284-1Ⅰ①'],
        why: '最重三年以下只是例外的其中一種。詐欺罪和跟它一起的洗錢罪，法律另外列出來，不用看刑度。', set: [set('panel', 'must')], next: 'M1.panel.020' },
    ] },
  { id: 'M1.panel.020', if: is('panel', 'must'), cam: 'deskLeft', who: 'clerk_plain', law: ['刑訴§284-1Ⅰ⑦'], text: '第七款有寫詐欺罪。上個月那幾件，也都是一位法官審的。我先照一個人排期日？', next: 'M1.form.010' },
  { id: 'M1.form.010', cam: 'deskLeft', step: '還沒開庭', who: 'clerk_plain', law: ['刑訴§154Ⅰ'], text: '這種案子好多，寫法都差不多。要不要我先把有罪判決的格式開好？',
    choices: [
      { id: 'wait', text: '先不用。還沒有聽他說話，先排準備程序。', verdict: 'ok', law: ['刑訴§154Ⅰ', '刑訴§273Ⅰ'],
        why: '案子長得像，不代表每個人心裡想的一樣。審判以前先寫好結論，後面聽到的話就只是在填空。', set: [set('form', 'wait')], next: 'M1.form.030' },
      { id: 'ready', text: '好，先開。反正最後大多是那樣寫。', verdict: 'flaw', law: ['刑訴§154Ⅰ', '刑訴§154Ⅱ'],
        why: '沒有證明有罪以前，要推定他無罪。同樣是把提款卡寄出去，有人被判有罪，也有人被判無罪。', set: [set('form', 'ready')], next: 'M1.form.020' },
    ] },
  { id: 'M1.form.020', if: is('form', 'ready'), cam: 'desk', text: '檔案開好了，主文那一欄閃著游標。你看了一會兒，還是把它關掉。', next: 'M1.form.030' },
  { id: 'M1.form.030', cam: 'desk', law: ['刑訴§273Ⅰ', '刑訴§271Ⅱ'], text: '準備程序排在四月十三日。傳票寄給范育誠，也通知了蘇玉琴。', next: 'M1.hear.010' },

  // ── 4/13 準備程序 ──
  { id: 'M1.hear.010', fade: true, scene: 'court', cam: 'bench', light: 'day', step: '準備程序', date: '2027-04-13 10:00', stage: court, law: ['刑訴§273Ⅰ'], text: '法檯很長，今天只坐了你一個人。應訊台後面，旁聽席有三、四個人。', next: 'M1.hear.020' },
  { id: 'M1.hear.020', cam: 'defendant', text: '范育誠坐得很直，兩隻手放在膝蓋上。他旁邊，辯護人的位子是空的。', next: 'M1.right.010' },
  { id: 'M1.right.010', cam: 'defendant', step: '第一句話', law: ['刑訴§95Ⅰ', '刑訴§98'], text: '他看著你，等你開口。',
    choices: [
      { id: 'tell', text: '告訴他起訴的罪名，還有他可以不說話、可以請律師。', verdict: 'ok', law: ['刑訴§95Ⅰ', '刑訴§273Ⅰ'],
        why: '訊問以前要先告知：被起訴什麼罪、可以保持緘默、可以選任辯護人、可以請求調查對自己有利的證據。', set: [set('right', 'tell')], next: 'M1.law.010' },
      { id: 'skip', text: '「起訴書你收到了。你承不承認？」', verdict: 'flaw', law: ['刑訴§95Ⅰ'],
        why: '還沒有告訴他有哪些權利，就要他回答最重要的問題。他沒有律師，更不會知道自己可以先不說。', set: [set('right', 'skip')], next: 'M1.right.020' },
      { id: 'scold', text: '「你知不知道，那是別人存了多久的錢？」', verdict: 'flaw', law: ['刑訴§98', '刑訴§154Ⅰ'],
        why: '訊問要用懇切的態度。這句話聽起來，你已經認定他有罪了。', set: [set('right', 'scold')], next: 'M1.right.030' },
    ] },
  { id: 'M1.right.020', if: is('right', 'skip'), cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§95Ⅰ'], text: '法官，權利告知的部分，是不是先請被告聽一下？筆錄也比較完整。', next: 'M1.right.040' },
  { id: 'M1.right.030', if: is('right', 'scold'), cam: 'defendant', who: 'fan', anim: { fan: 'nervous' }, text: '……我知道。對不起。', next: 'M1.right.040' },
  { id: 'M1.right.040', if: no(is('right', 'tell')), cam: 'defendant', law: ['刑訴§95Ⅰ'], text: '你停下來，從頭來過：起訴的罪名、可以不說話、可以請律師、可以請求調查證據。', next: 'M1.law.010' },
  { id: 'M1.law.010', cam: 'defendant', step: '沒有律師', who: 'fan', law: ['刑訴§95Ⅰ③', '刑訴§31Ⅰ'], text: '律師很貴吧。我一個月領兩萬九，還要還卡費。……沒有律師也可以嗎？',
    choices: [
      { id: 'aid', text: '告訴他可以申請法律扶助，今天先整理他願意說的。', verdict: 'ok', law: ['刑訴§95Ⅰ③', '刑訴§31Ⅰ'],
        why: '這件案子不是一定要有辯護人，但是他有權利選任，經濟困難也可以請求扶助。先讓他知道，再問他要不要。', set: [set('law', 'aid')], next: 'M1.law.020' },
      { id: 'pause', text: '問他要不要今天先不談，等有律師再開庭。', verdict: 'discretion', law: ['刑訴§95Ⅰ③'],
        why: '你把選擇交給他。改期會讓他有準備，也會讓所有人再等一個月。', set: [set('law', 'pause')], next: 'M1.law.030' },
      { id: 'none', text: '「可以。這種案子不用律師，我們繼續。」', verdict: 'flaw', law: ['刑訴§95Ⅰ③', '刑訴§31Ⅰ'],
        why: '法律沒有強制，不等於他不需要。他問的是錢，你沒有告訴他，付不起的人還有別的辦法。', set: [set('law', 'none')], next: 'M1.law.040' },
    ] },
  { id: 'M1.law.020', if: is('law', 'aid'), cam: 'defendant', who: 'fan', text: '可以申請喔？……我想申請看看。那今天，我先說我知道的。', next: 'M1.charge.010' },
  { id: 'M1.law.030', if: is('law', 'pause'), cam: 'defendant', who: 'fan', text: '我請了一天假來的，今天先說好了。律師……我回去會去問。', next: 'M1.charge.010' },
  { id: 'M1.law.040', if: is('law', 'none'), cam: 'clerk', text: '書記官看了你一眼，把一張法律扶助的說明，請法警拿給他。', next: 'M1.charge.010' },

  // ── 起訴的意旨、認不認罪 ──
  { id: 'M1.charge.010', cam: 'prosecutor', step: '認不認罪', who: 'prosecutor_inv', law: ['刑訴§273Ⅰ①', '刑法§30Ⅰ', '洗防§19Ⅰ'], text: '被告可以預見帳戶會被拿去騙人，還是寄出提款卡。起訴他幫助詐欺取財、幫助洗錢。', next: 'M1.plea.010' },
  { id: 'M1.plea.010', cam: 'defendant', who: 'fan', law: ['刑訴§273Ⅰ②', '刑訴§273-1Ⅰ'], text: '卡片是我寄的，密碼也是我給的。可是我真的不知道會變成這樣。',
    choices: [
      { id: 'deny', text: '記下來：承認寄出卡片，否認知道會被拿去騙人。照通常程序審理。', verdict: 'ok', law: ['刑訴§273Ⅰ②', '刑法§13Ⅱ'],
        why: '有沒有故意，是犯罪成立的條件。他只承認做了這件事，沒有承認自己知道，所以不是認罪。', set: [set('plea', 'deny')], next: 'M1.point.010' },
      { id: 'simple', text: '他已經承認了。改走簡式審判，今天就能審完。', verdict: 'flaw', law: ['刑訴§273-1Ⅰ', '刑訴§273-1Ⅱ'],
        why: '簡式審判要被告對起訴的事實為有罪的陳述。他說「不知道」，否認的正是故意那一部分。', set: [set('plea', 'simple')], next: 'M1.plea.020' },
      { id: 'press', text: '「你認了，通常會判輕一點。要不要再想一想？」', verdict: 'flaw', law: ['刑訴§98', '刑訴§156Ⅰ'],
        why: '法官用判輕一點來勸他認罪，他會以為否認就會被判重。這樣得來的承認，不一定是真的。', set: [set('plea', 'press')], next: 'M1.push.010' },
    ] },
  { id: 'M1.push.010', if: is('plea', 'press'), cam: 'defendant', who: 'fan', anim: { fan: 'sad' }, law: ['刑訴§156Ⅰ', '刑訴§273-1Ⅰ'], text: '……那我認好了。認了，今天是不是就可以回家？', next: 'M1.plea.020',
    choices: [
      { id: 'stop', text: '「今天本來就可以回家。你不用認，先說你知道什麼。」', verdict: 'ok', law: ['刑訴§156Ⅰ', '刑訴§98'],
        why: '你聽出來他是因為害怕才這樣說。把話收回來，讓他說事實，比拿到一句承認重要。', set: [set('push', 'stop'), set('plea', 'deny')], next: 'M1.push.020' },
      { id: 'take', text: '「好。請書記官記明：被告認罪。」', verdict: 'flaw', law: ['刑訴§156Ⅰ', '刑訴§156Ⅱ'],
        why: '他一分鐘以前才說不知道。這樣的承認和他說的事實對不起來，也不能當作唯一的證據。', set: [set('push', 'take')], next: 'M1.plea.020' },
    ] },
  { id: 'M1.push.020', if: is('push', 'stop'), cam: 'defendant', who: 'fan', text: '……喔。那，卡片是我寄的。可是我以為，他真的要幫我辦貸款。', next: 'M1.point.010' },
  { id: 'M1.plea.020', if: any(is('plea', 'simple'), is('push', 'take')), cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§273-1Ⅱ'], text: '法官，被告剛才說他不知道。他沒有承認故意，檢方認為還是照通常程序比較好。', next: 'M1.plea.030' },
  { id: 'M1.plea.030', if: any(is('plea', 'simple'), is('push', 'take')), cam: 'clerk', law: ['刑訴§273-1Ⅱ'], text: '你請書記官更正筆錄：被告承認寄出卡片，否認知情，照通常程序審理。', next: 'M1.point.010' },

  // ── 爭點 ──
  { id: 'M1.point.010', cam: 'bench', step: '爭點', law: ['刑訴§273Ⅰ③', '刑法§13Ⅱ', '刑法§14Ⅱ'], text: '卡片是他寄的，錢進了他的帳戶，這些都沒有人爭執。那這件案子，到底要審什麼？',
    choices: [
      { id: 'mind', text: '他寄出去的時候，有沒有想到會被拿去騙人，而且覺得無所謂。', verdict: 'ok', law: ['刑法§13Ⅱ', '刑法§12Ⅱ'],
        why: '這是不確定故意：預見會發生，而且發生了也不違背他的本意。要是他想到了，但是確信不會發生，就只是過失，這兩個罪都不罰過失。', set: [set('point', 'mind')], next: 'M1.point.040' },
      { id: 'act', text: '他有沒有把提款卡和密碼交給別人。', verdict: 'flaw', law: ['刑訴§273Ⅰ③'],
        why: '這件事他已經承認，雙方也沒有爭執。把時間花在這裡，真正有爭執的部分就沒有人準備。', set: [set('point', 'act')], next: 'M1.point.020' },
      { id: 'anyone', text: '一般人遇到這種事，會不會覺得奇怪。', verdict: 'flaw', law: ['刑法§13Ⅱ', '刑訴§154Ⅱ'],
        why: '一般人的想法可以拿來參考，但是要判斷的是他本人，當時、在那個處境裡，心裡怎麼想。', set: [set('point', 'anyone')], next: 'M1.point.030' },
    ] },
  { id: 'M1.point.020', if: is('point', 'act'), cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑法§13Ⅱ'], text: '這一點被告承認了。檢方要證明的，是他早就想到帳戶會出問題，還是寄了出去。', next: 'M1.point.040' },
  { id: 'M1.point.030', if: is('point', 'anyone'), cam: 'defendant', who: 'fan', text: '他們都說，一般人都知道不可以寄。……可是，那時候沒有人跟我說啊。', next: 'M1.point.040' },
  { id: 'M1.point.040', cam: 'clerk', law: ['刑訴§273Ⅰ③', '刑法§13Ⅱ'], text: '書記官記下爭點：范育誠寄出提款卡時，有沒有幫助詐欺、幫助洗錢的不確定故意。', next: 'M1.list.010' },

  // ── 要調查哪些證據 ──
  { id: 'M1.list.010', cam: 'bench', step: '調查什麼', law: ['刑訴§163Ⅱ', '刑訴§273Ⅰ⑤'], text: '第一項：對話紀錄。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'whole', text: '請他把手機裡完整的對話交出來，當庭核對。', verdict: 'ok', law: ['刑訴§163Ⅱ', '刑訴§273Ⅰ⑤'],
        why: '他怎麼開始相信、有沒有懷疑過，多半在前面的對話裡。只看最後兩天，對他有利、不利的都可能漏掉。', set: [set('chat', 'whole')], next: 'M1.list.020' },
      { id: 'part', text: '用卷裡的截圖就好，重點都在最後兩天。', verdict: 'flaw', law: ['刑訴§163Ⅱ', '刑訴§2Ⅰ'],
        why: '你還沒有看過前面的對話，不會知道重點在哪裡。爭點是他當時怎麼想，這是最直接的證據。', set: [set('chat', 'part')], next: 'M1.list.020' },
    ] },
  { id: 'M1.list.020', cam: 'bench', law: ['刑訴§159Ⅰ', '刑訴§159-5Ⅰ'], text: '第二項：蘇玉琴的筆錄。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'paper', text: '雙方都同意，被騙的經過也沒有爭執，用筆錄就好。', verdict: 'ok', law: ['刑訴§159-5Ⅰ', '刑訴§159Ⅰ'],
        why: '法庭外的陳述原則上不能當證據。雙方同意，法院也認為適當，就可以用。他還是可以來旁聽、表示意見。', set: [set('su', 'paper')], next: 'M1.list.030' },
      { id: 'call', text: '還是傳他到庭，讓他自己說。', verdict: 'discretion', law: ['刑訴§163Ⅱ', '刑訴§271Ⅱ'],
        why: '沒有爭執的事，不一定要他再說一次。不過他親口說，你會更清楚這筆錢對他是什麼。', set: [set('su', 'call')], next: 'M1.list.030' },
    ] },
  { id: 'M1.list.030', cam: 'bench', law: ['刑訴§163Ⅰ', '刑訴§163-2Ⅰ'], text: '第三項：以前的貸款資料。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'yes', text: '准。他知不知道貸款不用交提款卡，和爭點有關。', verdict: 'ok', law: ['刑訴§163Ⅰ', '刑訴§163-2Ⅰ'],
        why: '要是他以前向銀行貸過款，就知道正常的流程；要是沒有，他不懂也比較說得通。兩種結果都有用。', set: [set('bank', 'yes')], next: 'M1.list.040' },
      { id: 'no', text: '駁回。以前的貸款和這件案子沒有關係。', verdict: 'flaw', law: ['刑訴§163-2Ⅰ', '刑訴§163-2Ⅱ'],
        why: '他說自己是為了貸款才寄卡片。他以前有沒有辦過貸款，正好可以檢查這句話。', set: [set('bank', 'no')], next: 'M1.list.040' },
    ] },
  { id: 'M1.list.040', cam: 'bench', law: ['刑訴§163-2Ⅱ②'], text: '第四項：高中的記過紀錄。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'no', text: '駁回。以前偷過錢，不能證明這次他知道。', verdict: 'ok', law: ['刑訴§163-2Ⅱ②', '刑訴§154Ⅱ'],
        why: '這和爭點沒有關係，只會讓人覺得他本來就是這種人。', set: [set('past', 'no')], next: 'M1.list.050' },
      { id: 'yes', text: '准。可以看出他是什麼樣的人。', verdict: 'flaw', law: ['刑訴§163-2Ⅱ②', '刑訴§154Ⅱ'],
        why: '九年前的記過，證明不了他寄卡片的時候在想什麼。要審的是這件事，不是他這個人。', set: [set('past', 'yes')], next: 'M1.list.050' },
    ] },
  { id: 'M1.list.050', cam: 'bench', law: ['刑訴§163Ⅰ', '刑訴§163Ⅱ'], text: '第五項：報案紀錄。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'yes', text: '准。向派出所調紀錄，看他什麼時候去、說了什麼。', verdict: 'ok', law: ['刑訴§163Ⅰ', '刑訴§163Ⅱ'],
        why: '發現不對以後他做了什麼，可以幫忙判斷他原本知不知道。這也是他自己請求、可能對他有利的證據。', set: [set('report', 'yes')], next: 'M1.ask.010' },
      { id: 'no', text: '駁回。錢已經被領走了，事後報案沒有意義。', verdict: 'flaw', law: ['刑訴§163Ⅱ', '刑訴§163-2Ⅰ'],
        why: '報案不能把錢找回來，但是時間和內容，可能說明他當時的想法。他沒有律師，更需要你注意對他有利的部分。', set: [set('report', 'no')], next: 'M1.ask.010' },
    ] },
  { id: 'M1.ask.010', if: is('panel', 'later'), cam: 'prosecutor', step: '要不要合議', who: 'prosecutor_inv', law: ['刑訴§284-1Ⅱ'], text: '一位被害人、一個帳戶，證據只有五項。檢方認為案情不複雜，不用改成合議。', next: 'M1.ask.020' },
  { id: 'M1.ask.020', if: is('panel', 'later'), cam: 'defendant', who: 'fan', law: ['刑訴§284-1Ⅱ'], text: '幾位法官……我不懂。有人願意聽我說完就好。', next: 'M1.ask.030' },
  { id: 'M1.ask.030', if: is('panel', 'later'), cam: 'bench', law: ['刑訴§284-1Ⅱ'], text: '你聽過雙方的意見，決定還是自己一個人審。', next: 'M1.pay.010' },

  // ── 蘇玉琴 ──
  { id: 'M1.pay.010', cam: 'crowd', step: '旁聽席', who: 'su', anim: { su: 'sit' }, law: ['刑訴§271-4Ⅰ', '刑訴§271Ⅱ'], text: '法官，我膝蓋不好，坐著說。那十二萬，是我要開刀的錢。……還拿得回來嗎？',
    choices: [
      { id: 'med', text: '問雙方願不願意調解，也說明：調解不等於認罪。', verdict: 'ok', law: ['刑訴§271-4Ⅰ'],
        why: '辯論終結以前，可以把案件移付調解。賠償和有沒有罪是兩件事，先說清楚，兩邊才敢談。', set: [set('pay', 'med')], next: 'M1.pay.020' },
      { id: 'later', text: '「這要等判決以後，才能處理。」', verdict: 'discretion', law: ['刑訴§271-4Ⅰ'],
        why: '你沒有說錯，他還可以另外請求賠償。只是有一條比較快的路，今天沒有人告訴他。', set: [set('pay', 'later')], next: 'M1.pay.030' },
      { id: 'price', text: '對范育誠說：「你先賠，判決會比較好看。」', verdict: 'flaw', law: ['刑訴§271-4Ⅰ', '刑訴§154Ⅰ'],
        why: '還沒有審，就用判決來換賠償，他會以為自己一定有罪。蘇玉琴也會以為，拿不到錢是因為他不肯認。', set: [set('pay', 'price')], next: 'M1.pay.040' },
    ] },
  { id: 'M1.pay.020', if: is('pay', 'med'), cam: 'defendant', who: 'fan', law: ['刑訴§271-4Ⅰ'], text: '我每個月可以還三千。……我不是認罪，可是他的錢，是從我的帳戶不見的。', next: 'M1.end.010' },
  { id: 'M1.pay.030', if: is('pay', 'later'), cam: 'crowd', text: '蘇玉琴點點頭，沒有再說話。他的手，一直放在膝蓋上。', next: 'M1.end.010' },
  { id: 'M1.pay.040', if: is('pay', 'price'), cam: 'defendant', who: 'fan', anim: { fan: 'nervous' }, text: '所以，法官已經覺得是我了嗎？', next: 'M1.end.010' },
  { id: 'M1.end.010', cam: 'bench', step: '定期日', law: ['刑訴§273Ⅰ', '刑訴§271Ⅱ'], text: '你定五月二十五日審判，請雙方到庭，也請蘇玉琴表示意見。法槌落下。', stage: [{ gavel: 1 }], next: 'M1.end.020' },
  { id: 'M1.end.020', cam: 'crowd', text: '散庭以後，蘇玉琴沒有馬上離開。他看著范育誠的背影，像是想問他什麼。', next: 'M1.night.010' },

  // ── 晚上 ──
  { id: 'M1.night.010', fade: true, scene: 'office', cam: 'deskTop', light: 'night', step: '晚上', date: '2027-04-13 19:20', stage: [{ clear: true }, { lay: 'loanChat', at: 'desk' }], text: '你又翻開對話截圖的最後一頁。「林專員」說：「放心，我們是正派公司。」', next: 'M1.night.020' },
  { id: 'M1.night.020', cam: 'deskTop', stage: [{ lay: 'bankCard', at: 'desk' }], law: ['刑法§13Ⅱ'], text: '卷裡有一張提款卡的照片，是銀行補發的。同樣的卡片，你的皮夾裡也有一張。', next: 'M1.night.030' },
  { id: 'M1.night.030', cam: 'desk', law: ['刑訴§154Ⅱ'], text: '他那時候想到了沒有？沒有人看得到。你能看的，只有他留下來的東西。', next: 'END' },
];

const ME: RoleId[] = ['judge_b'];
export const docs: Doc[] = [
  { id: 'm1.charge', title: '起訴書（節本）', for: ME, body: ['被告：范育誠，二十六歲，送貨員，未受羈押。', '犯罪事實：被告可預見提供帳戶給他人，會被用來詐騙和隱匿犯罪所得，仍於 2026 年 9 月 10 日寄出提款卡，並告知密碼。蘇玉琴受騙，於 9 月 14 日匯入十二萬元，隨即被提領一空。', '所犯法條：刑法第 30 條第 1 項、第 339 條第 1 項，洗錢防制法第 19 條第 1 項後段。'] },
  { id: 'm1.bank', title: '帳戶交易明細（節本）', for: ME, body: [{ if: m('out'), text: '9 月 9 日：提領 8,700 元，餘額 42 元。' }, { if: no(m('out')), text: '9 月 10 日：餘額 8,742 元。' }, '9 月 14 日 11:20：匯入 120,000 元。', '9 月 14 日 11:23～11:31：分七次提領，餘額不足一百元。', '9 月 14 日 15:40：銀行列為警示帳戶。'] },
  { id: 'm1.point', title: '爭點', for: ME, if: { flag: 'f.m1.point' }, body: ['不爭執：范育誠寄出提款卡、告知密碼；蘇玉琴受騙匯款。', '爭點：寄出的時候，他有沒有幫助詐欺、幫助洗錢的不確定故意。'] },
  { id: 'm1.list', title: '審判時要調查的證據', for: ME, if: { flag: 'f.m1.report' }, body: ['寄件單、交易明細。', { if: is('chat', 'whole'), text: '對話紀錄：請范育誠交出完整的內容。' }, { if: is('chat', 'part'), text: '對話紀錄：卷裡最後兩天的截圖。' }, { if: is('su', 'paper'), text: '蘇玉琴：用警詢筆錄。' }, { if: is('su', 'call'), text: '蘇玉琴：傳喚到庭。' }, { if: is('bank', 'yes'), text: '以前的貸款資料：向銀行調取。' }, { if: is('past', 'yes'), text: '高中的記過紀錄。' }, { if: is('report', 'yes'), text: '報案紀錄：向派出所調取。' }] },
];
