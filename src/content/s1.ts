// 被告線　第一章：那三天。玩家就是沈柏舟，2026 年 10 月 14 日到 17 日晚上被拘提。
// 每一局的真相是隨機的（truth：A 預謀、B 衝突中起意、C 另有其人），只有玩家在記憶裡知道，其他人物都不能說出來。
// 卷裡已經有紀錄的事（買東西、訊息、吵架、停車、通話、拿走帳冊、傳訊息、機票、旅館）改不了；玩家決定的是說什麼、怎麼面對。
// 動手的過程不演，直接跳到事情發生以後，遺體不出現在畫面裡。對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C29。
//
// 旗標（都在 f.s1，後面的章節會用）：
//   mouth 'fine' | 'gripe' | 'quiet'   跟蔡萬壽說了什麼        debt  'own' | 'wait' | 'blame'   羅永峻問起錢
//   fight 'plan' | 'threat' | 'leave'  六點以前那場爭吵        wife  'true' | 'work'            電話裡跟太太說了什麼
//   book  'keep' | 'burn'              帳冊怎麼處理            law   'look' | 'off'             在旅館想到律師
//   door  'read' | 'run' | 'push'      警察來了                ask   'why' | 'talk' | 'quiet'   抓到以後第一句話
//   car   'no' | 'yes' | 'hide'        警察要看車（yes＝同意搜索）  kin   'tell' | 'dont'          要不要通知太太
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';

export const chapter: Chapter = {
  id: 'S1', title: '第一章　那三天', order: 1, line: 'defendant', me: 'defendant',
  brief: '你是沈柏舟。從案發前兩天開始，走到警察敲門的那一刻。有些事只有你知道。',
  start: 'S1.shop.010', date: '2026-10-14 15:10', audience: 0, cast: {},
  titles: { defendant: '印刷廠合夥人', witness_cai: '五金行老闆', witness_gao: '債主', witness_ruan: '印刷技術員', police_jiang: '偵查佐' },
  init: [{ set: ['role', 'defendant'] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.s1.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.s1.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const T = (t: 'A' | 'B' | 'C'): Cond => ({ eq: ['truth', t] });
const plan = T('A');
const gone: StageCue = { clear: true };

export const nodes: Node[] = [
  // ── 10/14（三）五金行 ──
  { id: 'S1.shop.010', scene: 'shop', cam: 'shop', light: 'day', step: '五金行', date: '2026-10-14 15:10', stage: [{ put: 'witness_cai', seat: 'shCai' }], set: [{ set: ['role', 'defendant'] }], text: '星期三下午。你是沈柏舟，永峻印刷廠的合夥人。廠子就在隔壁。', next: 'S1.shop.015' },
  { id: 'S1.shop.015', cam: 'shop', text: '這三天有些事會留在卷裡，你改變不了。你能決定的，是說什麼、怎麼面對。', next: 'S1.shop.020' },
  { id: 'S1.shop.020', cam: 'shCai', who: 'witness_cai', text: '沈先生，今天要拿什麼？', next: 'S1.shop.030' },
  { id: 'S1.shop.030', cam: 'shTop', stage: [{ lay: 'goods', at: 'table' }], text: '棉質手套一打、塑膠帆布、麻繩。你報了公司的統一編號，和平常一樣。', next: 'S1.shop.040' },
  { id: 'S1.shop.040', if: plan, cam: 'shTop', text: '和平常不一樣的是，這一次，你知道自己為什麼要買。', next: 'S1.shop.050' },
  { id: 'S1.shop.050', if: no(plan), cam: 'shTop', text: '廠裡的手套用完了，帆布和麻繩是送貨要用的。你沒有多想。', next: 'S1.shop.060' },
  { id: 'S1.shop.060', cam: 'shCai', who: 'witness_cai', text: '羅老闆最近臉色很難看。你們廠裡，沒事吧？',
    choices: [
      { id: 'fine', text: '「沒事，就是比較忙。」', verdict: 'discretion', law: ['刑訴§176-1'],
        why: '很平常的一句話。只是以後他如果成為證人，這幾天你說過什麼，他都可能被問到。', set: [set('mouth', 'fine')], next: 'S1.shop.080' },
      { id: 'gripe', text: '「錢的事，跟他有得吵了。」', verdict: 'flaw', law: ['刑訴§176-1'],
        why: '你只是抱怨一句，聽在別人耳裡就是「他們有過節」。任何人都可能成為證人，說過的話收不回來。', set: [set('mouth', 'gripe')], next: 'S1.shop.070' },
      { id: 'quiet', text: '笑一笑，沒有回答。', verdict: 'discretion', law: ['刑訴§176-1'],
        why: '你沒有義務告訴鄰居。他會記得你沒有回答，但是這說明不了什麼。', set: [set('mouth', 'quiet')], next: 'S1.shop.080' },
    ] },
  { id: 'S1.shop.070', if: is('mouth', 'gripe'), cam: 'shCai', who: 'witness_cai', text: '唉，合夥做生意就是這樣。有話好好講啦。', next: 'S1.shop.080' },
  { id: 'S1.shop.080', cam: 'shTop', text: '他把東西裝好，寫了收據。下午三點十二分。', next: 'S1.gao.010' },

  // ── 10/14 高啟仁來要錢 ──
  { id: 'S1.gao.010', fade: true, scene: 'works', cam: 'works', step: '印刷廠', date: '2026-10-14 16:20', stage: [gone, { put: 'victim_luo', seat: 'wkLuo' }, { put: 'witness_gao', seat: 'wkHe' }, { put: 'witness_ruan', seat: 'wkRuan' }], text: '你把東西放到角落，一直沒有拆。辦公室那邊，有人在罵人。', next: 'S1.gao.020' },
  { id: 'S1.gao.020', cam: 'wkHe', who: 'witness_gao', text: '九百萬！借據白紙黑字！十六號再看不到錢，你們試試看！', next: 'S1.gao.030' },
  { id: 'S1.gao.030', cam: 'wkLuo', who: 'victim_luo', anim: { victim_luo: 'nervous' }, text: '你小聲一點，我太太在後面。……再給我幾天。', next: 'S1.gao.040' },
  { id: 'S1.gao.040', cam: 'wkRuan', text: '阮氏秋站在機台旁邊，假裝在看紙。整間工廠都聽得到。', next: 'S1.gao.050' },
  { id: 'S1.gao.050', cam: 'works', stage: [{ remove: 'witness_gao' }], fade: true, text: '高啟仁從後門走了。那扇門的鎖壞了兩個星期，常來的人都知道，推一下就開。', next: 'S1.soup.010' },

  // ── 10/15（四）湯、帳 ──
  { id: 'S1.soup.010', fade: true, cam: 'wkHe', step: '星期四', date: '2026-10-15 18:40', stage: [gone, { put: 'victim_he', seat: 'wkHe' }], who: 'victim_he', anim: { victim_he: 'calm' }, text: '柏舟，還沒走啊？我燉了湯，留了一碗給以恩，也幫你裝一碗。', next: 'S1.soup.020' },
  { id: 'S1.soup.020', cam: 'wkHe', who: 'victim_he', text: '你最近瘦好多。永峻也是，兩個人都不說話。到底怎麼了？', next: 'S1.soup.030' },
  { id: 'S1.soup.030', cam: 'wkHe', text: '你說沒什麼。他看了你一眼，沒有再問，轉身去拿碗。', next: 'S1.debt.010' },
  { id: 'S1.debt.010', cam: 'wkSafe', step: '帳冊', stage: [{ remove: 'victim_he' }, { put: 'victim_luo', seat: 'wkLuo' }], fade: true, date: '2026-10-15 19:10', text: '羅永峻從架上抽出一本帳冊，翻到夾著紙條的那一頁。', next: 'S1.debt.020' },
  { id: 'S1.debt.020', cam: 'wkLuo', who: 'victim_luo', law: ['刑法§336Ⅱ'], text: '六百二十萬，都是經過你的手。柏舟，錢呢？',
    choices: [
      { id: 'own', text: '「是我拿的。我會還，給我一點時間。」', verdict: 'ok', law: ['刑法§336Ⅱ', '刑法§57'],
        why: '侵占公司的錢，你自己要負責。先承認、想辦法還，不會讓這件事消失，但是以後看你這個人的時候，會有差別。', set: [set('debt', 'own')], next: 'S1.debt.030' },
      { id: 'wait', text: '「星期五晚上，我們坐下來講清楚。」', verdict: 'discretion', law: ['刑法§336Ⅱ'],
        why: '你沒有說謊，也沒有回答。你把事情往後推了一天。', set: [set('debt', 'wait')], next: 'S1.debt.040' },
      { id: 'blame', text: '「會不會是阮氏秋？他也進過辦公室。」', verdict: 'flaw', law: ['刑法§336Ⅱ', '刑法§310Ⅰ'],
        why: '你知道不是他。把自己做的事推給一個沒有人會替他說話的員工，錢不會回來，只是多害了一個人。', set: [set('debt', 'blame')], next: 'S1.debt.035' },
    ] },
  { id: 'S1.debt.030', if: is('debt', 'own'), cam: 'wkLuo', who: 'victim_luo', anim: { victim_luo: 'sad' }, text: '……我們認識二十幾年。你先不要跟素雲說。', next: 'S1.debt.040' },
  { id: 'S1.debt.035', if: is('debt', 'blame'), cam: 'wkLuo', who: 'victim_luo', text: '他連帳冊放在哪裡都不知道。你看著我，再說一次。', next: 'S1.debt.040' },
  { id: 'S1.debt.040', cam: 'wkSafe', text: '他把帳冊放回架上。你記住了它的位置：左邊數過來第五本。', next: 'S1.debt.050' },
  { id: 'S1.debt.050', if: plan, cam: 'works', text: '保單放在同一個架子上。一千五百萬，受益人是公司。你算過很多次了。', next: 'S1.msg.010' },

  // ── 10/16（五）下午 ──
  { id: 'S1.msg.010', fade: true, scene: 'car', cam: 'carSeat', step: '星期五', date: '2026-10-16 16:08', stage: [gone, { lay: 'talkPhone', at: 'table' }], text: '你在車上打了一則訊息，看了兩次，送出去。', next: 'S1.msg.020' },
  { id: 'S1.msg.020', cam: 'carSeat', text: '「今天晚上一定要講清楚，不然大家都不好過。」四點零八分，已讀。', next: 'S1.fight.010' },
  { id: 'S1.fight.010', fade: true, scene: 'works', cam: 'wkLuo', step: '爭吵', date: '2026-10-16 17:40', stage: [gone, { put: 'victim_luo', seat: 'wkLuo' }, { put: 'witness_ruan', seat: 'wkRuan' }], who: 'victim_luo', anim: { victim_luo: 'nervous' }, text: '講什麼清楚？高啟仁今天就要錢！你不把錢補回來，我只能去報警！',
    choices: [
      { id: 'plan', text: '「我寫一張還款的計畫，房子也可以拿去抵。」', verdict: 'ok', law: ['刑法§57', '刑法§336Ⅱ'],
        why: '錢是你拿的，拿出辦法來是你該做的。他今天聽不進去，不表示這句話沒有意義。', set: [set('fight', 'plan')], next: 'S1.fight.020' },
      { id: 'threat', text: '「你去報啊！大家一起完！」', verdict: 'flaw', law: ['刑法§305', '刑訴§156Ⅱ'],
        why: '一句氣話。如果後來什麼事都沒有，沒有人會記得；如果出了事，每一個字都會被拿出來重新看一次。', set: [set('fight', 'threat')], next: 'S1.fight.030' },
      { id: 'leave', text: '不說話，拿起外套就走。', verdict: 'discretion', law: ['刑法§57'],
        why: '先離開，可以讓兩個人都冷靜下來。只是你走不到門口，他就擋在你前面。', set: [set('fight', 'leave')], next: 'S1.fight.020' },
    ] },
  { id: 'S1.fight.020', if: no(is('fight', 'threat')), cam: 'wkLuo', who: 'victim_luo', text: '來不及了！今天就是十六號！你現在就跟我去警察局！', next: 'S1.fight.040' },
  { id: 'S1.fight.030', if: is('fight', 'threat'), cam: 'wkLuo', who: 'victim_luo', text: '好，你自己說的！我現在就打電話！', next: 'S1.fight.040' },
  { id: 'S1.fight.040', cam: 'wkLuo', who: 'defendant', text: '你不要逼我。', next: 'S1.fight.050' },
  { id: 'S1.fight.050', cam: 'wkRuan', anim: { witness_ruan: 'nervous' }, text: '機器很吵，阮氏秋還是抬起了頭。他聽到的，只有這一句。', next: 'S1.night.010' },

  // ── 10/16 晚上，車上 ──
  { id: 'S1.night.010', fade: true, scene: 'car', cam: 'car', light: 'night', step: '巷口', date: '2026-10-16 21:52', stage: [gone, { lay: null, at: 'table' }], text: '晚上九點五十二分。你把車開進巷子，熄了火。印刷廠的燈還亮著。', next: 'S1.night.020' },
  { id: 'S1.night.020', cam: 'carSeat', date: '2026-10-16 21:55', stage: [{ lay: 'homePhone', at: 'table' }], text: '你打電話給你太太。他問你在哪裡，什麼時候回家。',
    choices: [
      { id: 'true', text: '告訴他：公司的錢，是你拿的。', verdict: 'discretion', law: ['刑訴§180Ⅰ①'],
        why: '很難開口，也可能是你這幾個月最誠實的十七分鐘。配偶可以拒絕作證，要不要說出來，以後由他決定。', set: [set('wife', 'true')], next: 'S1.night.030' },
      { id: 'work', text: '說你還在加班，叫他先睡。', verdict: 'discretion', law: ['刑訴§180Ⅰ①'],
        why: '你不想讓他擔心。只是明天以後，他會從別人那裡聽到所有的事，也會想起這通電話。', set: [set('wife', 'work')], next: 'S1.night.040' },
    ] },
  { id: 'S1.night.030', if: is('wife', 'true'), cam: 'car', text: '他很久沒有說話，然後說：「你先回來，我們一起想辦法。」', next: 'S1.night.050' },
  { id: 'S1.night.040', if: is('wife', 'work'), cam: 'car', text: '他說好。可是他沒有掛電話，跟你聊起結婚那一年的事。', next: 'S1.night.050' },
  { id: 'S1.night.050', cam: 'car', date: '2026-10-16 22:12', stage: [{ lay: null, at: 'table' }], text: '十點十二分，你掛了電話，在車上又坐了一會兒。', next: 'S1.night.060' },
  { id: 'S1.night.060', if: plan, cam: 'car', text: '你不是在猶豫。這一步，你想了兩個月。', next: 'S1.night.070' },
  { id: 'S1.night.070', if: T('B'), cam: 'car', text: '你告訴自己：只是去談，談完就回家。', next: 'S1.night.080' },
  { id: 'S1.night.080', if: T('C'), cam: 'car', text: '你在想要怎麼開口。快到二十分的時候，你終於打開車門。', next: 'S1.after.010' },

  // ── 之後。動手的過程不演 ──
  { id: 'S1.after.010', fade: true, scene: 'worksAfter', cam: 'wkSafe', light: 'night', step: '那扇門裡面', date: '2026-10-16 22:36', stage: [gone], text: '十點三十六分。工廠裡很安靜，你聽得到自己的呼吸。', next: 'S1.after.020' },
  { id: 'S1.after.020', if: plan, cam: 'wkSafe', text: '羅永峻倒在你後面。是你做的，你準備了很久。', next: 'S1.after.022' },
  { id: 'S1.after.022', if: plan, cam: 'wkDoor', text: '何素雲不在計畫裡。他聽到聲音跑過來，叫了你的名字。你沒有停下來。', next: 'S1.after.030' },
  { id: 'S1.after.030', if: T('B'), cam: 'wkSafe', text: '先拿起扳手的是他。你搶過來以後的事，只剩下聲音。他倒在你後面。', next: 'S1.after.032' },
  { id: 'S1.after.032', if: T('B'), cam: 'wkDoor', text: '何素雲衝進來，抓住你的手。你慌了，也打了他。你沒有想過會這樣。', next: 'S1.after.040' },
  { id: 'S1.after.040', if: T('C'), cam: 'wkDoor', text: '你進來的時候，後門沒有關好，兩個人已經倒在地上。你沒有看到是誰。', next: 'S1.after.042' },
  { id: 'S1.after.042', if: T('C'), cam: 'wkSafe', text: '你扶起羅永峻，叫他，他沒有反應。扳手在他旁邊，你把它移開了。', next: 'S1.after.050' },
  { id: 'S1.after.050', cam: 'wkTop', stage: [{ lay: 'dialPhone', at: 'work' }], law: ['刑法§57'], text: '你拿出手機，按了三個數字。手指停在撥出鍵上。', next: 'S1.after.060' },
  { id: 'S1.after.060', cam: 'wkTop', text: '警察來了，第一個看的就會是帳冊。你沒有按下去。這是你一輩子都會記得的事。', next: 'S1.after.070' },
  { id: 'S1.after.070', cam: 'wkSafe', stage: [{ lay: null, at: 'work' }], text: '左邊數過來第五本。你把它抽出來，抱在懷裡。保險箱裡的錢，你沒有碰。', next: 'S1.after.080' },
  { id: 'S1.after.080', fade: true, scene: 'car', cam: 'carSeat', date: '2026-10-16 22:41', stage: [{ lay: 'ledger', at: 'table' }], text: '你低著頭快步走回車上。五金行的燈還亮著。你把外套脫下來，丟到後座。', next: 'S1.after.090' },
  { id: 'S1.after.090', cam: 'carSeat', step: '帳冊', law: ['刑法§165', '刑訴§101Ⅰ②'], text: '十點四十一分，車子開出巷口。帳冊在旁邊的座位上。你要怎麼處理？',
    choices: [
      { id: 'keep', text: '先藏起來，不要毀掉。', verdict: 'discretion', law: ['刑法§165', '刑訴§101Ⅰ②'],
        why: '你拿走它已經是事實。東西還在，以後想說實話的時候，至少拿得出來。', set: [set('book', 'keep')], next: 'S1.day.010' },
      { id: 'burn', text: '找個地方燒掉。', verdict: 'flaw', law: ['刑法§165', '刑訴§101Ⅰ②'],
        why: '湮滅關於自己案件的證據，刑法第 165 條沒有處罰。但是這會變成羈押你的理由，而且影本早就在別的地方。', set: [set('book', 'burn')], next: 'S1.day.010' },
    ] },

  // ── 10/17（六）──
  { id: 'S1.day.010', fade: true, cam: 'carSeat', light: 'day', step: '星期六', date: '2026-10-17 09:12', stage: [{ lay: 'hushPhone', at: 'table' }], text: '早上，新聞已經播了。你傳訊息給阮氏秋：「警察問你就說你沒聽到我們吵架。」', next: 'S1.day.020' },
  { id: 'S1.day.020', cam: 'carSeat', law: ['刑訴§101Ⅰ②', '刑法§168'], text: '他沒有回。送出去以後你才想到：這句話，看起來像什麼。', next: 'S1.day.030' },
  { id: 'S1.day.030', if: T('C'), cam: 'carSeat', text: '你沒有殺人。可是你做的每一件事，都像是殺了人的人會做的。', next: 'S1.day.040' },
  { id: 'S1.day.040', if: no(T('C')), cam: 'carSeat', text: '你一直看後照鏡。每一台車，看起來都像在跟著你。', next: 'S1.inn.010' },
  { id: 'S1.inn.010', fade: true, scene: 'hotel', cam: 'hoTop', step: '旅館', date: '2026-10-17 17:20', stage: [gone, { lay: 'ticketPhone', at: 'table' }], law: ['刑訴§76②', '刑訴§101Ⅰ①'], text: '市區的旅館。你用同事的名字登記，買了明天早上十點二十分飛馬尼拉的機票。', next: 'S1.inn.020' },
  { id: 'S1.inn.020', cam: 'hoWindow', text: '窗外的街道和平常的星期六一樣。沒有人抬頭看你。', next: 'S1.inn.030' },
  { id: 'S1.inn.030', cam: 'hotel', light: 'night', date: '2026-10-17 19:30', law: ['刑訴§27Ⅰ'], text: '天黑了。你忽然想到，自己從來沒有請過律師。',
    choices: [
      { id: 'look', text: '查法律扶助的電話，記下來。', verdict: 'ok', law: ['刑訴§27Ⅰ', '刑訴§95Ⅰ③'],
        why: '任何人隨時都可以找律師，不用等到被抓，也不表示心虛。知道電話，等一下就說得出你要什麼。', set: [set('law', 'look')], next: 'S1.knock.010' },
      { id: 'off', text: '把手機關機，不要讓任何人找到你。', verdict: 'flaw', law: ['刑訴§27Ⅰ', '刑訴§76②'],
        why: '你現在最需要的，是有人告訴你能做什麼、不能做什麼。關掉手機，只剩下你自己和你的害怕。', set: [set('law', 'off')], next: 'S1.knock.010' },
    ] },

  // ── 20:45 ──
  { id: 'S1.knock.010', fade: true, cam: 'hoDoor', step: '敲門', date: '2026-10-17 20:45', stage: [{ lay: null, at: 'table' }], text: '八點四十五分。有人敲門，敲了三下。', next: 'S1.knock.020' },
  { id: 'S1.knock.020', cam: 'hoDoor', who: 'police_jiang', voice: true, law: ['刑訴§76', '刑訴§77Ⅰ'], text: '沈柏舟先生，我們是北岸分局的警察，有檢察官簽的拘票。請開門。',
    choices: [
      { id: 'read', text: '開門，請他讓你看拘票。', verdict: 'ok', law: ['刑訴§77Ⅰ', '刑訴§79'],
        why: '拘提要用拘票，上面寫著案由和理由，還有一聯要交給你。看清楚，是你的權利。', set: [set('door', 'read')], next: 'S1.knock.050' },
      { id: 'run', text: '打開窗戶，看看能不能爬出去。', verdict: 'flaw', law: ['刑訴§90', '刑訴§101Ⅰ①'],
        why: '這裡是六樓。就算沒有摔傷，抗拒拘提，警察可以用強制力；想逃的事也會寫進報告。', set: [set('door', 'run')], next: 'S1.knock.030' },
      { id: 'push', text: '開門的時候用力推開他，衝出去。', verdict: 'illegal', err: 'ERR_RESIST', law: ['刑法§135Ⅰ', '刑訴§90'],
        why: '警察在依法執行職務，用力推他就是妨害公務，會多一條罪。不管你有沒有殺人，都一樣。', set: [set('door', 'push')], next: 'S1.knock.040' },
    ] },
  { id: 'S1.knock.030', if: is('door', 'run'), cam: 'hoWindow', text: '六樓。你低頭看了一眼，兩隻腳都軟了。你關上窗，走過去開門。', next: 'S1.knock.050' },
  { id: 'S1.knock.040', if: is('door', 'push'), cam: 'hoDoor', text: '走廊上不只一個人。你只跑了兩步，肩膀就撞上了牆。', next: 'S1.knock.050' },
  { id: 'S1.knock.050', fade: true, cam: 'hoTop', stage: [{ put: 'police_jiang', seat: 'hoPolice' }, { lay: 'arrestPaper', at: 'table' }], law: ['刑訴§77Ⅱ', '刑訴§79'], text: '桌上多了一張紙。案由：殺人。理由：有逃亡的事實。最下面是檢察官的簽名。', next: 'S1.knock.060' },
  { id: 'S1.knock.060', cam: 'hoPolice', who: 'police_jiang', law: ['刑訴§89Ⅰ'], text: '羅永峻和何素雲的事，你應該知道了。跟我們回分局。',
    choices: [
      { id: 'why', text: '「你們憑什麼抓我？我有什麼權利？」', verdict: 'ok', law: ['刑訴§89Ⅰ', '刑訴§95Ⅰ'],
        why: '拘提的時候，警察應該當場告訴你原因和四項權利：罪名、可以不說、可以請律師、可以請求調查有利的證據。', set: [set('ask', 'why')], next: 'S1.knock.070' },
      { id: 'talk', text: '「不是你們想的那樣，我可以解釋！」', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '刑訴§100-1Ⅰ'],
        why: '你愈急，說得愈亂。沒有錄音、沒有律師，他聽到什麼，以後就可能變成你說過什麼。', set: [set('ask', 'talk')], next: 'S1.knock.075' },
      { id: 'quiet', text: '一句話都不說。', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '不說話是你的權利，不能因為這樣就認定你有罪。不過，你也沒有問清楚自己有哪些權利。', set: [set('ask', 'quiet')], next: 'S1.knock.080' },
    ] },
  { id: 'S1.knock.070', if: is('ask', 'why'), cam: 'hoPolice', who: 'police_jiang', law: ['刑訴§95Ⅰ'], text: '罪名是殺人。你可以不說話，可以請律師，也可以請我們查對你有利的證據。', next: 'S1.knock.080' },
  { id: 'S1.knock.075', if: is('ask', 'talk'), cam: 'hoPolice', who: 'police_jiang', text: '哦？那你說說看，你昨天晚上去過廠裡嗎？', next: 'S1.knock.077' },
  { id: 'S1.knock.077', if: is('ask', 'talk'), cam: 'hoPolice', text: '你張開嘴，又閉上。你發現，不管回答什麼，下一個問題都在等你。', next: 'S1.knock.080' },
  { id: 'S1.knock.080', cam: 'hoTop', step: '車鑰匙', stage: [{ lay: 'carKey', at: 'table' }], law: ['刑訴§131-1', '刑訴§128Ⅰ', '刑訴§130'], text: '他從你的口袋裡拿出車鑰匙，放在桌上。「樓下那台車，讓我們看一下，可以吧？」',
    choices: [
      { id: 'no', text: '「你們有搜索票嗎？沒有的話，我不同意。」', verdict: 'ok', law: ['刑訴§131-1', '刑訴§128Ⅰ'],
        why: '搜索原則上要有法官簽的搜索票。你可以不同意，不同意也不代表心虛。他們還是要搜，合不合法以後由法院判斷。', set: [set('car', 'no')], next: 'S1.car.010' },
      { id: 'yes', text: '「看啊。」把鑰匙推過去。', verdict: 'flaw', law: ['刑訴§131-1'],
        why: '你自願同意，他們就不需要搜索票，找到的東西也很難再爭執。後座有什麼，你應該想得起來。', set: [set('car', 'yes')], next: 'S1.car.020' },
      { id: 'hide', text: '「那不是我的車。」', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '車牌一查就知道是誰的。你可以不說話，沒有必要說一句馬上會被拆穿的話。', set: [set('car', 'hide')], next: 'S1.car.030' },
    ] },
  { id: 'S1.car.010', if: is('car', 'no'), cam: 'hoPolice', who: 'police_jiang', law: ['刑訴§130'], text: '我們是拘提，可以附帶搜索。', next: 'S1.car.015' },
  { id: 'S1.car.015', if: is('car', 'no'), cam: 'hoPolice', text: '他還是把鑰匙拿走了。你不知道他說的對不對。但是你說過「我不同意」，他也聽到了。', next: 'S1.car.040' },
  { id: 'S1.car.020', if: is('car', 'yes'), cam: 'hoPolice', who: 'police_jiang', law: ['刑訴§131-1'], text: '好，等一下在同意書上簽個名。', next: 'S1.car.025' },
  { id: 'S1.car.025', if: is('car', 'yes'), cam: 'hoTop', text: '鑰匙離開桌面的時候，你想起後座的那件外套。', next: 'S1.car.040' },
  { id: 'S1.car.030', if: is('car', 'hide'), cam: 'hoPolice', who: 'police_jiang', text: '行照上寫的是你的名字。……我們會去看。', next: 'S1.car.040' },
  { id: 'S1.car.040', cam: 'hoPolice', step: '通知', stage: [{ lay: null, at: 'table' }], who: 'police_jiang', law: ['刑訴§89Ⅱ'], text: '你要我們通知誰？',
    choices: [
      { id: 'tell', text: '「我太太。」', verdict: 'ok', law: ['刑訴§89Ⅱ', '刑訴§27Ⅱ'],
        why: '警察要用書面把拘提的原因通知你指定的親友。你太太知道了，也可以替你找律師。', set: [set('kin', 'tell')], next: 'S1.end.010' },
      { id: 'dont', text: '「不用通知。」', verdict: 'discretion', law: ['刑訴§89Ⅱ', '刑訴§27Ⅱ'],
        why: '這由你決定。你不想讓他看到你這個樣子，可是他會從電視上知道，也沒有辦法早一點幫你。', set: [set('kin', 'dont')], next: 'S1.end.010' },
    ] },
  { id: 'S1.end.010', cam: 'hoDoor', law: ['刑訴§89-1Ⅰ', '刑訴§89-1Ⅱ'], text: '手銬扣上的聲音很小。他拿一件衣服蓋住你的手，帶你走向門口。', next: 'S1.end.020' },
  { id: 'S1.end.020', if: T('C'), cam: 'hoDoor', text: '你想說「不是我」。可是這三個字，今天晚上聽起來，像每個人都會說的話。', next: 'S1.end.030' },
  { id: 'S1.end.030', if: no(T('C')), cam: 'hoDoor', text: '從現在開始，每個人都會問你同一個問題。答案，只有你知道。', next: 'END' },
];

const ME: RoleId[] = ['defendant'];
export const docs: Doc[] = [
  { id: 's1.mind', title: '只有你知道的事', for: ME, if: { flag: 'f.s1.book' }, body: [
    { if: plan, text: '是你做的。你計畫了兩個月：六百二十萬、一千五百萬的保單。何素雲不在計畫裡，你沒有停下來。' },
    { if: T('B'), text: '是你做的。你本來只想談，他先拿起扳手，你搶了過來。何素雲衝進來，你也打了何素雲。' },
    { if: T('C'), text: '不是你做的。你進去的時候，後門沒有關好，他們已經倒在地上。你扶過羅永峻，也動過扳手。' },
    '你沒有打 119，也沒有報警。你拿走了帳冊。', { if: is('book', 'burn'), text: '帳冊已經燒掉了。' }, { if: is('book', 'keep'), text: '帳冊還在，你把它藏了起來。' }, '這一頁，別人都看不到。'] },
  { id: 's1.time', title: '那天晚上的時間', for: ME, if: { flag: 'f.s1.book' }, body: ['21:52　你把車開進巷子。', '21:55 到 22:12　你和太太講電話。', '22:41　你開車離開。', '10 月 17 日 09:12　你傳訊息給阮氏秋。'] },
  { id: 's1.arrest', title: '拘票（給你的那一聯）', for: ME, if: { flag: 'f.s1.ask' }, body: ['案由：殺人。', '拘提的理由：有逃亡的事實。', '應解送的處所：北岸分局、地檢署。', { if: is('car', 'no'), text: '你當場說過：沒有搜索票，不同意搜車。' }, { if: is('car', 'yes'), text: '你同意警察搜車。' }] },
];
