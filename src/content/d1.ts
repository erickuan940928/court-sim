// 辯護人線　第一章：深夜的電話。玩家是法律扶助律師溫若瑾，2026 年 10 月 17 日深夜到 18 日晚上。
// 時間、警方的作法、沈柏舟說的話，和法官線（j1）、檢察官線（a2）對得起來。真相只在結局揭曉，沈柏舟不能說出只有特定真相才成立的話。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C23。
//
// 旗標（都在 f.d1，後面的章節會用）：
//   call   'tell' | 'go' | 'rest'      出門以前怎麼處理       stop   'now' | 'read' | 'finish'  到場時還在詢問
//   paper  'note' | 'sign' | 'erase'   那份警詢筆錄           door   'out' | 'stay'     接見時警察站在哪裡
//   first  'rights' | 'truth' | 'script'  第一句話說什麼      help   'yes' | 'dont' | 'leave'  如果是我做的，你還會幫我嗎
//   ask    'refuse' | 'pass'           他請你傳話給阮氏秋     talk   'his' | 'order' | 'all'   要不要說話，誰決定
//   rest   'ask' | 'now' | 'none'      半夜要不要訊問         mute   'note' | 'none' | 'speak'  檢察官說緘默就是心虛
//   keep   true | false                有沒有聲請保全後巷的錄影  sick 'send' | 'sign' | 'free'  暈眩
//   bruise 'open' | 'wait' | 'lie'     手臂的瘀傷
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';

export const chapter: Chapter = {
  id: 'D1', title: '第一章　深夜的電話', order: 1, line: 'defender', me: 'defender',
  brief: '你是法律扶助律師溫若瑾。一個涉嫌殺人的人在分局等你。你還不知道他有沒有做，但是今晚只有你站在他這一邊。',
  start: 'D1.call.010', date: '2026-10-17 22:15', audience: 0, cast: {},
  titles: { police_jiang: '偵查佐', prosecutor_inv: '檢察官', defendant: '你的當事人', defender: '辯護人' },
  init: [{ set: ['role', 'defender'] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.d1.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.d1.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const station: StageCue[] = [{ clear: true }, { put: 'defendant', seat: 'stDefendant' }, { hold: 'cuffs', who: 'defendant' }, { put: 'police_jiang', seat: 'stPolice' }];
const room: StageCue[] = [{ clear: true }, { put: 'prosecutor_inv', seat: 'inqProsecutor' }, { put: 'clerk_inv', seat: 'inqClerk' }, { put: 'defendant', seat: 'inqDefendant' }, { put: 'bailiff', seat: 'inqBailiff' }];

export const nodes: Node[] = [
  // ── 電話 ──
  { id: 'D1.call.010', scene: 'office', cam: 'deskTop', light: 'night', step: '深夜的電話', date: '2026-10-17 22:15', stage: [{ lay: 'aidPhone', at: 'desk' }], text: '星期六晚上十點十五分，手機響了。今晚輪到你待命。', next: 'D1.call.020' },
  { id: 'D1.call.020', cam: 'desk', law: ['刑訴§95Ⅰ③', '律師法§37Ⅰ'], text: '派案的人說：北岸分局，殺人案，兩位被害人。他叫沈柏舟，說要等律師來。', next: 'D1.call.030' },
  { id: 'D1.call.030', cam: 'desk', law: ['刑訴§95Ⅱ', '刑訴§93-1Ⅰ⑤'], text: '開車過去要一個小時。出門以前，你先做什麼？',
    choices: [
      { id: 'tell', text: '打給分局：律師在路上，請等我到了再問。留下通話時間。', verdict: 'ok', law: ['刑訴§95Ⅱ', '刑訴§93-1Ⅱ'],
        why: '他已經說要請律師，等候的時間不能詢問。你留下紀錄，之後警方就不能說不知道。', set: [set('call', 'tell')], next: 'D1.call.040' },
      { id: 'go', text: '什麼都不說，拿了包包就出門。', verdict: 'flaw', law: ['刑訴§95Ⅱ', '刑訴§93-1Ⅰ⑤'],
        why: '趕快到場沒有錯，但是一通電話不用一分鐘。警方不知道你什麼時候到，更可能不等你。', set: [set('call', 'go')], next: 'D1.stop.010' },
      { id: 'rest', text: '太晚了，請他們先問，明天早上再過去。', verdict: 'flaw', law: ['刑訴§245Ⅱ', '律師法§43Ⅱ'],
        why: '被抓的第一個晚上，是最需要律師的時候。你不在場，他說的每一句話都可能留在卷裡。', set: [set('call', 'rest')], next: 'D1.call.050' },
    ] },
  { id: 'D1.call.040', if: is('call', 'tell'), cam: 'desk', text: '值班的人說「知道了」。你把時間寫在筆記本上：二十二點十八分。', next: 'D1.stop.010' },
  { id: 'D1.call.050', if: is('call', 'rest'), cam: 'deskTop', stage: [{ lay: 'aidPhone', at: 'desk' }], text: '手機放下不到一分鐘，你又把它拿起來。「我現在就過去。」', next: 'D1.stop.010' },

  // ── 23:25 到分局 ──
  { id: 'D1.stop.010', fade: true, scene: 'station', cam: 'stWall', light: 'night', step: '分局詢問室', date: '2026-10-17 23:25', stage: station, text: '晚上十一點二十五分。攝影機亮著紅燈，詢問已經開始了。', next: 'D1.stop.020' },
  { id: 'D1.stop.020', cam: 'stPolice', who: 'police_jiang', text: '律師喔？剛好，快問完了。你先坐一下。', next: 'D1.stop.030' },
  { id: 'D1.stop.030', cam: 'stDefendant', anim: { defendant: 'nervous' }, law: ['刑訴§95Ⅱ', '刑訴§245Ⅱ', '刑訴§100-3Ⅰ'], text: '沈柏舟戴著手銬，低著頭。你還沒有跟他說過一句話。你怎麼做？',
    choices: [
      { id: 'now', text: '請立刻停止。記下現在的時間，還有是幾點開始問的。', verdict: 'ok', law: ['刑訴§95Ⅱ', '刑訴§158-2Ⅱ', '刑訴§100-3Ⅰ'],
        why: '他說了要請律師，警方就要停下來等。先停止，再把時間留在紀錄裡，以後才說得清楚。', set: [set('stop', 'now')], next: 'D1.stop.060' },
      { id: 'read', text: '先不出聲，看看螢幕上的筆錄寫到哪裡。', verdict: 'flaw', law: ['刑訴§95Ⅱ', '刑訴§245Ⅱ'],
        why: '你看得愈久，他就被多問幾句。先請警方停下來，筆錄等一下再看。', set: [set('stop', 'read')], next: 'D1.stop.040' },
      { id: 'finish', text: '既然快問完了，就讓他們問完。', verdict: 'flaw', law: ['刑訴§95Ⅱ', '刑訴§158-2Ⅱ'],
        why: '你坐在旁邊不說話，後面的問答看起來就像有律師在場。這會讓違法的部分更難爭執。', set: [set('stop', 'finish')], next: 'D1.stop.040' },
    ] },
  { id: 'D1.stop.040', if: no(is('stop', 'now')), cam: 'stPolice', who: 'police_jiang', text: '所以你昨天晚上到底……', next: 'D1.stop.050' },
  { id: 'D1.stop.050', if: no(is('stop', 'now')), cam: 'stDefendant', text: '沈柏舟抬起頭看你，像是在問：我可以不回答嗎？你終於開口：「請停止。」', next: 'D1.stop.060' },
  { id: 'D1.stop.060', cam: 'stPolice', who: 'police_jiang', law: ['刑訴§95Ⅱ'], text: '十點四十開始問的。等了一個多小時，他自己先開口，我就順著問了。', next: 'D1.stop.070' },
  { id: 'D1.stop.070', if: is('call', 'tell'), cam: 'stPolice', who: 'defender', law: ['刑訴§95Ⅱ'], text: '我十點十八分打過電話，值班的人說知道了。請把這件事也記下來。', next: 'D1.paper.005' },

  // ── 警詢筆錄 ──
  { id: 'D1.paper.005', cam: 'stTop', step: '警詢筆錄', stage: [{ lay: 'statement', at: 'interview' }], text: '印表機停了。', next: 'D1.paper.010' },
  { id: 'D1.paper.010', cam: 'stTop', text: '筆錄放在桌上，中間有一行：「後來我有動手。」', next: 'D1.paper.020' },
  { id: 'D1.paper.020', cam: 'stPolice', who: 'police_jiang', law: ['刑訴§41Ⅱ', '刑訴§41Ⅲ', '刑訴§100-2'], text: '他都承認了。律師，請他看一看，簽個名。',
    choices: [
      { id: 'note', text: '請附記：幾點開始問、他說過要等律師、那時律師不在場。', verdict: 'ok', law: ['刑訴§41Ⅱ', '刑訴§41Ⅲ', '刑訴§100-2'],
        why: '辯護人可以對筆錄表示意見，請求附記。這幾行字，之後就是爭執這份筆錄的根據。', set: [set('paper', 'note')], next: 'D1.paper.050' },
      { id: 'sign', text: '請他先簽，有問題以後到法院再說。', verdict: 'flaw', law: ['刑訴§41Ⅱ', '刑訴§41Ⅳ'],
        why: '他還不知道簽了會怎麼樣，你也還沒跟他談過。他可以拒絕簽名，也可以先更正。', set: [set('paper', 'sign')], next: 'D1.paper.030' },
      { id: 'erase', text: '把「後來我有動手」這一行刪掉。', verdict: 'flaw', law: ['刑訴§41Ⅲ', '刑訴§100-1Ⅱ'],
        why: '他說過的話不能要警察刪掉，錄音也還在。可以請求附記更正或補充，不能讓它消失。', set: [set('paper', 'erase')], next: 'D1.paper.040' },
    ] },
  { id: 'D1.paper.030', if: is('paper', 'sign'), cam: 'stDefendant', who: 'defendant', text: '……我可以先跟律師談一下，再決定要不要簽嗎？', next: 'D1.paper.050' },
  { id: 'D1.paper.040', if: is('paper', 'erase'), cam: 'stPolice', who: 'police_jiang', law: ['刑訴§100-1Ⅰ'], text: '不行，錄音錄影都在。你有意見，我可以幫你附記在後面。', next: 'D1.paper.050' },
  { id: 'D1.paper.050', cam: 'stTop', stage: [{ lay: 'statement', at: 'interview' }], law: ['刑訴§158-2Ⅱ'], text: '你在筆錄後面加了三行字，寫清楚時間。這份筆錄以後能不能用，要由法院決定。', next: 'D1.meet.010' },

  // ── 接見：一次，最多一小時 ──
  { id: 'D1.meet.010', fade: true, cam: 'station', step: '律師接見', date: '2026-10-17 23:30', stage: [{ lay: null, at: 'interview' }], law: ['刑訴§34Ⅱ'], text: '你要求單獨接見。法律規定：只有一次，最多一個小時。', next: 'D1.meet.020' },
  { id: 'D1.meet.020', cam: 'stPolice', who: 'police_jiang', text: '好啊。我站在這裡就好，你們談你們的。',
    choices: [
      { id: 'out', text: '請你到門外。可以看著我們，但不能聽。', verdict: 'ok', law: ['刑訴§34Ⅱ', '律師法§36'],
        why: '有警察在旁邊聽，他就不敢說真話。接見的內容要保密，這次談話才有意義。', set: [set('door', 'out')], next: 'D1.meet.040' },
      { id: 'stay', text: '沒關係，我們小聲一點就好。', verdict: 'flaw', law: ['刑訴§34Ⅱ', '律師法§36'],
        why: '他說的每一句話警方都聽得到，等於是另一次詢問。你有保密的責任，要先守住這個房間。', set: [set('door', 'stay')], next: 'D1.meet.030' },
    ] },
  { id: 'D1.meet.030', if: is('door', 'stay'), cam: 'stDefendant', text: '沈柏舟看了警察一眼，把嘴閉上。過了兩分鐘，你還是請警察出去了。', next: 'D1.meet.040' },
  { id: 'D1.meet.040', fade: true, cam: 'stDefendant', stage: [{ remove: 'police_jiang' }], law: ['律師法§36'], text: '門關上了。他等著你開口。你的第一句話是什麼？',
    choices: [
      { id: 'rights', text: '我是你的律師。你跟我說的話，我會保密。你可以慢慢來。', verdict: 'ok', law: ['律師法§36', '刑訴§95Ⅰ②'],
        why: '他不認識你，也不知道你站在哪一邊。先讓他知道你是誰、哪些話會保密，他才說得出口。', set: [set('first', 'rights')], next: 'D1.meet.070' },
      { id: 'truth', text: '人是不是你殺的？', verdict: 'flaw', law: ['律師法§36', '律師法§31'],
        why: '他剛被問了四十五分鐘同一個問題。還沒有信任就這樣問，他只會覺得你是另一個警察。', set: [set('first', 'truth')], next: 'D1.meet.050' },
      { id: 'script', text: '記住，不管誰問，都說你那天沒有去過工廠。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38', '律師法§43Ⅱ'],
        why: '你什麼都還不知道，就教他說謊。律師不能矇騙法院和檢警，而且監視器早就拍到他的車了。', set: [set('first', 'script')], next: 'D1.meet.060' },
    ] },
  { id: 'D1.meet.050', if: is('first', 'truth'), cam: 'stDefendant', who: 'defendant', text: '……你也這樣問。剛才那個警察，問了我十幾次。', next: 'D1.meet.070' },
  { id: 'D1.meet.060', if: is('first', 'script'), cam: 'stDefendant', who: 'defendant', text: '可是我有去。我的車停在巷口，一定有拍到。你為什麼要我說謊？', next: 'D1.meet.065' },
  { id: 'D1.meet.065', if: is('first', 'script'), cam: 'stDefendant', who: 'defender', law: ['律師法§38'], text: '對不起，我不該這樣說。我們重新開始。我是你的律師，溫若瑾。', next: 'D1.meet.070' },
  { id: 'D1.meet.070', cam: 'stDefendant', step: '他的問題', who: 'defendant', anim: { defendant: 'nervous' }, text: '律師……如果是我做的，你還會幫我嗎？',
    choices: [
      { id: 'yes', text: '會。但我不能幫你說謊，也不能幫你藏東西。', verdict: 'ok', law: ['律師法§38', '律師法§36', '刑訴§154Ⅰ'],
        why: '每個人都有權利得到辯護，不管有沒有做。同時要說清楚界線，他才知道可以期待什麼。', set: [set('help', 'yes')], next: 'D1.meet.080' },
      { id: 'dont', text: '會。有沒有做，你先不用告訴我。', verdict: 'discretion', law: ['律師法§31', '律師法§38'],
        why: '有些律師會這樣做，讓自己辯護時沒有負擔。缺點是，重要的事你可能很晚才知道。', set: [set('help', 'dont')], next: 'D1.meet.080' },
      { id: 'leave', text: '那要看情況。真的是你做的，我可能沒辦法。', verdict: 'flaw', law: ['律師法§32', '刑訴§154Ⅰ'],
        why: '他聽到的是：說實話就會失去律師。以後他有事瞞著你，你也不會知道。', set: [set('help', 'leave')], next: 'D1.meet.075' },
    ] },
  { id: 'D1.meet.075', if: is('help', 'leave'), cam: 'stDefendant', text: '他點點頭，身體往後靠。有些話，他決定不說了。', next: 'D1.meet.080' },
  { id: 'D1.meet.080', cam: 'stDefendant', who: 'defendant', anim: { defendant: 'calm' }, text: '我進去的時候，他們已經倒在地上了。我嚇到，拿了帳冊就跑。', next: 'D1.meet.090' },
  { id: 'D1.meet.090', cam: 'stDefendant', who: 'defender', text: '那筆錄上，為什麼寫「後來我有動手」？', next: 'D1.meet.100' },
  { id: 'D1.meet.100', cam: 'stDefendant', who: 'defendant', anim: { defendant: 'nervous' }, text: '他一直問，我一直沒有睡……我不知道我為什麼會那樣說。', next: 'D1.meet.110' },
  { id: 'D1.meet.110', cam: 'stDefendant', text: '你沒有辦法判斷他說的是不是真的。你把兩句話都寫下來，一句在左邊，一句在右邊。', next: 'D1.meet.120' },
  { id: 'D1.meet.120', cam: 'stDefendant', step: '幫他傳話', who: 'defendant', text: '還有一件事。我早上傳了訊息給阮小姐。你可以請他刪掉嗎？拜託。',
    choices: [
      { id: 'refuse', text: '不行。這會害了他，也會害了你。你也不要再聯絡他。', verdict: 'ok', law: ['律師法§43Ⅱ', '刑法§165', '刑訴§101Ⅰ②'],
        why: '請證人刪掉訊息，就是湮滅證據。這也會變成羈押他的理由。拒絕他，才是在保護他。', set: [set('ask', 'refuse')], next: 'D1.meet.140' },
      { id: 'pass', text: '好，我出去以後打電話跟他說。', verdict: 'illegal', err: 'ERR_PASS_MESSAGE', law: ['刑法§165', '律師法§43Ⅱ', '刑訴§34Ⅰ'],
        why: '幫他叫證人刪掉證據，你自己就可能犯罪，以後接見也會被限制。訊息通常也早就被拍下來了。', set: [set('ask', 'pass')], next: 'D1.meet.130' },
    ] },
  { id: 'D1.meet.130', if: is('ask', 'pass'), cam: 'stDefendant', text: '話一出口，你就想到：阮氏秋是證人。你看著沈柏舟說：「不行，我收回。我不能打這通電話。」', next: 'D1.meet.140' },
  { id: 'D1.meet.140', cam: 'stDefendant', step: '要不要說話', who: 'defendant', law: ['刑訴§95Ⅰ②'], text: '等一下檢察官還會再問一次，對不對？我應該說，還是不要說？',
    choices: [
      { id: 'his', text: '把說和不說的好處、風險都講清楚，由他決定。', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '緘默是他的權利，不是你的。你的工作是讓他知道後果，再尊重他的選擇。', set: [set('talk', 'his')], next: 'D1.meet.160' },
      { id: 'order', text: '聽我的，從現在開始一個字都不要說。', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '律師法§43Ⅱ'],
        why: '這個建議也許是對的，但是你沒有告訴他為什麼。真的被逼問的時候，他撐不住。', set: [set('talk', 'order')], next: 'D1.meet.150' },
      { id: 'all', text: '全部說出來，說清楚就沒事了。', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '刑訴§95Ⅰ①'],
        why: '他一直沒有睡，你也還沒看過卷。現在說錯一句，以後要花很多力氣解釋。', set: [set('talk', 'all')], next: 'D1.meet.150' },
    ] },
  { id: 'D1.meet.150', if: no(is('talk', 'his')), cam: 'stDefendant', who: 'defendant', text: '為什麼？……你可不可以先告訴我，會怎麼樣？', next: 'D1.meet.160' },
  { id: 'D1.meet.160', cam: 'stDefendant', who: 'defendant', anim: { defendant: 'calm' }, text: '我想先不要說。可是有一句，請你幫我說：我到的時候，他們已經倒在地上了。', next: 'D1.meet.170' },
  { id: 'D1.meet.170', cam: 'stDefendant', who: 'defendant', text: '那天晚上我先在車上跟我太太講電話，講了十幾分鐘，才進去的。', next: 'D1.meet.180' },
  { id: 'D1.meet.180', cam: 'stWall', text: '十二點二十分，有人敲門。五十分鐘，就這樣過去了。', date: '2026-10-18 00:20', next: 'D1.ask.010' },

  // ── 地檢署偵查庭 ──
  { id: 'D1.ask.010', fade: true, scene: 'inquiryDefense', cam: 'inqWall', step: '偵查庭', date: '2026-10-18 00:50', stage: room, law: ['刑訴§245Ⅱ'], text: '地檢署偵查庭，凌晨十二點五十分。你坐在沈柏舟旁邊，桌上有一塊「辯護人」的名牌。', next: 'D1.ask.020' },
  { id: 'D1.ask.020', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§98', '刑訴§245Ⅱ'], text: '我是檢察官顧衡之。人到了，我們開始吧。',
    choices: [
      { id: 'ask', text: '他從昨天早上到現在都沒有睡，請讓他休息之後再問。', verdict: 'ok', law: ['刑訴§98', '刑訴§245Ⅱ'],
        why: '不能疲勞訊問。辯護人在場，就可以把他的狀況說出來，請檢察官處理。', set: [set('rest', 'ask')], next: 'D1.ask.040' },
      { id: 'now', text: '先問他本人，想現在問完，還是先休息。', verdict: 'discretion', law: ['刑訴§98', '刑訴§95Ⅰ②'],
        why: '有些人想趕快結束，有些人撐不住。問過他再決定，也是一種做法，不過要看他是不是真的清醒。', set: [set('rest', 'now')], next: 'D1.ask.030' },
      { id: 'none', text: '不說話。半夜了，配合檢察官比較快。', verdict: 'flaw', law: ['刑訴§98', '刑訴§245Ⅱ'],
        why: '你坐在這裡，就是為了說這些話。他自己已經沒有力氣說了。', set: [set('rest', 'none')], next: 'D1.ask.035' },
    ] },
  { id: 'D1.ask.030', if: is('rest', 'now'), cam: 'inqDefendant', who: 'defendant', text: '我……想先睡一下。我連你們的臉都看不清楚。', next: 'D1.ask.040' },
  { id: 'D1.ask.035', if: is('rest', 'none'), cam: 'inqClerk', who: 'clerk_inv', text: '檢察官，他眼睛都快閉起來了。要不要先讓他休息？', next: 'D1.ask.040' },
  { id: 'D1.ask.040', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§98'], text: '好。先讓他睡，早上八點半再開始。', next: 'D1.ask.050' },
  { id: 'D1.ask.050', fade: true, cam: 'inquiry', step: '訊問', date: '2026-10-18 08:30', text: '早上八點半。檢察官告知四項權利，每一項都問他聽懂了沒有。', next: 'D1.ask.060' },
  { id: 'D1.ask.060', cam: 'inqDefendant', who: 'defendant', law: ['刑訴§95Ⅰ②'], text: '……我保持緘默。', next: 'D1.ask.070' },
  { id: 'D1.ask.070', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§156Ⅳ', '刑訴§245Ⅱ'], text: '你什麼都不說，別人只會覺得就是你做的。',
    choices: [
      { id: 'note', text: '緘默不能當作有罪的理由。請把這句話和我的意見記明筆錄。', verdict: 'ok', law: ['刑訴§156Ⅳ', '刑訴§245Ⅱ', '刑訴§41Ⅲ'],
        why: '這是在逼他放棄緘默。辯護人可以當場陳述意見，並且請求記在筆錄上。', set: [set('mute', 'note')], next: 'D1.ask.090' },
      { id: 'none', text: '不說話，低頭繼續寫筆記。', verdict: 'flaw', law: ['刑訴§156Ⅳ', '刑訴§245Ⅱ'],
        why: '他會看你的反應。你不出聲，他會以為檢察官說的是對的。', set: [set('mute', 'none')], next: 'D1.ask.080' },
      { id: 'speak', text: '替他回答：他那天晚上是去談帳的，後來發生了一些事。', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '律師法§36'],
        why: '他決定不說，你卻替他說了，還說得不清不楚。沒有得到他同意的內容，不能由你說出來。', set: [set('mute', 'speak')], next: 'D1.ask.080' },
    ] },
  { id: 'D1.ask.080', if: no(is('mute', 'note')), cam: 'inqDefendant', anim: { defendant: 'nervous' }, text: '沈柏舟轉過頭看你，手握得很緊。你對他搖搖頭：可以不用回答。', next: 'D1.ask.090' },
  { id: 'D1.ask.090', cam: 'inqProsecutor', who: 'prosecutor_inv', text: '那辯護人有沒有意見？', next: 'D1.ask.100' },
  { id: 'D1.ask.100', cam: 'inqProsecutor', who: 'defender', law: ['刑訴§245Ⅱ'], text: '他請我轉達一句話：他到的時候，兩個人已經倒在地上了。', next: 'D1.keep.010' },

  // ── 請求調查、保全證據 ──
  { id: 'D1.keep.010', cam: 'inqProsecutor', step: '請求調查證據', law: ['刑訴§95Ⅰ④', '刑訴§219-1Ⅰ'], text: '輪到你請求調查證據。你要請檢察官先留下哪些東西？',
    widget: { kind: 'cards', done: '提出請求',
      cards: [
        { id: 'phone', text: '他和太太的通聯紀錄。' },
        { id: 'store', text: '工廠後巷、附近商店的監視器。' },
        { id: 'tape', text: '分局從十點四十分開始的錄音錄影。' },
        { id: 'girl', text: '請阮氏秋把手機裡的訊息刪掉。' },
      ],
      rules: [{ has: ['girl'], to: 'bad' }, { lacks: ['phone', 'store', 'tape'], to: 'part' }, { to: 'all' }] },
    choices: [
      { id: 'all', text: '通聯紀錄、後巷的監視器、分局的錄音錄影，都請求保全。', verdict: 'ok', law: ['刑訴§219-1Ⅰ', '刑訴§95Ⅰ④', '律師法§31'],
        why: '監視器常常幾個星期就蓋掉了，要趁早請求保全。這三樣，之後都可能用得到。', set: [set('keep', true)], next: 'D1.keep.040' },
      { id: 'part', text: '只請求了其中一部分。', verdict: 'flaw', law: ['刑訴§219-1Ⅰ', '律師法§31'],
        why: '錄影會被蓋掉，漏掉的可能就再也找不回來。通聯、後巷的監視器、分局的錄音錄影，都要一起請求。', set: [set('keep', false)], next: 'D1.keep.030' },
      { id: 'bad', text: '請阮氏秋刪掉訊息。', verdict: 'flaw', law: ['刑法§165', '律師法§43Ⅱ', '刑訴§101Ⅰ②'],
        why: '保全證據是把證據留下來，不是讓它消失。說出這句話，檢察官更有理由羈押他。', set: [set('keep', false)], next: 'D1.keep.020' },
    ] },
  { id: 'D1.keep.020', cam: 'inqClerk', who: 'clerk_inv', text: '律師……這句話，要記嗎？', next: 'D1.keep.025' },
  { id: 'D1.keep.025', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§101Ⅰ②'], text: '那則訊息早就拍照附卷了。我只調通聯紀錄，其他的再說。', next: 'D1.sick.010' },
  { id: 'D1.keep.030', cam: 'inqProsecutor', who: 'prosecutor_inv', text: '好，你說的這些我會處理。沒有提到的，我就先不動了。', next: 'D1.sick.010' },
  { id: 'D1.keep.040', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§219-1Ⅱ', '刑訴§2Ⅰ'], text: '記下來了。後巷的監視器，我今天就請警方去調。', next: 'D1.sick.010' },

  // ── 暈眩、瘀傷 ──
  { id: 'D1.sick.010', fade: true, cam: 'inqDefendant', step: '突然暈眩', date: '2026-10-18 10:00', who: 'defendant', anim: { defendant: 'nervous' }, text: '我……頭很暈。看不太清楚。',
    choices: [
      { id: 'send', text: '請立刻停止訊問，送他去醫院。', verdict: 'ok', law: ['刑訴§98', '刑訴§93-1Ⅰ④', '刑訴§245Ⅱ'],
        why: '身體撐不住的時候，不能再訊問。送醫的時間不計入二十四小時，檢察官也不用趕。', set: [set('sick', 'send')], next: 'D1.sick.030' },
      { id: 'sign', text: '忍一下，先把筆錄看完簽名。', verdict: 'flaw', law: ['刑訴§41Ⅱ', '刑訴§98'],
        why: '他連字都看不清楚，怎麼知道筆錄寫得對不對？辯護人要先顧到人。', set: [set('sick', 'sign')], next: 'D1.sick.020' },
      { id: 'free', text: '人都這樣了，請馬上放他回家。', verdict: 'flaw', law: ['刑訴§93-1Ⅰ④', '刑訴§101Ⅰ'],
        why: '送醫和釋放是兩回事。現在最急的是讓醫師看他，要不要放人，晚一點再爭取。', set: [set('sick', 'free')], next: 'D1.sick.020' },
    ] },
  { id: 'D1.sick.020', if: no(is('sick', 'send')), cam: 'inqClerk', who: 'clerk_inv', text: '他臉色都白了！檢察官，我先叫救護車。', next: 'D1.sick.030' },
  { id: 'D1.sick.030', fade: true, cam: 'inquiry', step: '診斷書', date: '2026-10-18 10:50', text: '四十分鐘後，沈柏舟回來了。醫師說血壓太低，休息過就可以。', next: 'D1.sick.040' },
  { id: 'D1.sick.040', cam: 'inqClerk', stage: [{ hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', text: '診斷書還寫，右前臂有一塊瘀傷，大概兩三天內形成的。', next: 'D1.sick.050' },
  { id: 'D1.sick.050', cam: 'inqDefendant', stage: [{ hold: null, who: 'clerk_inv' }], text: '他靠過來，小聲跟你說：是撞到機台。你要怎麼處理？',
    choices: [
      { id: 'open', text: '請求拍照附卷，也把他說撞到機台的話記下來。', verdict: 'ok', law: ['刑訴§41Ⅲ', '刑訴§95Ⅰ④'],
        why: '診斷書已經在卷裡了。先把傷的樣子和他的說明一起留下來，之後才有得比對。', set: [set('bruise', 'open')], next: 'D1.end.010' },
      { id: 'wait', text: '先不表示意見，等看過卷再說。', verdict: 'discretion', law: ['律師法§36', '刑訴§95Ⅰ②'],
        why: '你沒有義務主動說出對他不利的事。不過瘀傷會消失，太晚說明，別人可能不相信。', set: [set('bruise', 'wait')], next: 'D1.end.010' },
      { id: 'lie', text: '跟檢察官說，這是昨天晚上警察打的。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38', '刑法§169Ⅰ', '律師法§43Ⅱ'],
        why: '他沒有這樣說，你也沒有看到。編造事實會害了別人，也會讓法院不再相信你說的任何話。', set: [set('bruise', 'lie')], next: 'D1.sick.060' },
    ] },
  { id: 'D1.sick.060', if: is('bruise', 'lie'), cam: 'inqDefendant', who: 'defendant', text: '……沒有。沒有人打我。律師，不要這樣說。', next: 'D1.sick.070' },
  { id: 'D1.sick.070', if: is('bruise', 'lie'), cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['律師法§38'], text: '律師，請注意你說的話。詢問室全程都有錄影。', next: 'D1.end.010' },

  // ── 聲請羈押 ──
  { id: 'D1.end.010', fade: true, scene: 'office', cam: 'deskTop', light: 'night', step: '聲請羈押', date: '2026-10-18 22:55', stage: [{ clear: true }, { lay: 'aidPhone', at: 'desk' }], law: ['刑訴§93Ⅱ', '刑訴§101Ⅰ'], text: '晚上十點五十五分，電話又響了。檢察官向法院聲請羈押，十一點十分開庭。', next: 'D1.end.020' },
  { id: 'D1.end.020', cam: 'desk', law: ['刑訴§33-1Ⅰ'], text: '你還沒有看過一頁卷。你拿起黑色的律師袍，往法院走。', next: 'END' },
];

const ME: RoleId[] = ['defender'];
export const docs: Doc[] = [
  { id: 'd1.time', title: '我的筆記：時間', for: ME, if: { flag: 'f.d1.stop' }, body: [{ if: is('call', 'tell'), text: '22:18　打電話到分局，請他們等我。值班的人說知道了。' }, '22:40　警方開始詢問。他說過要等律師。', '23:25　我到分局，詢問停止。'] },
  { id: 'd1.talk', title: '我的筆記：他說的話', for: ME, if: { flag: 'f.d1.talk' }, body: ['「我進去的時候，他們已經倒在地上了。」', '警詢筆錄上：「後來我有動手。」他說不知道自己為什麼會那樣說。', '進去以前，他在車上和太太講了十幾分鐘電話。', { if: is('ask', 'refuse'), text: '他請我叫阮氏秋刪訊息。我拒絕了。' }, { if: is('ask', 'pass'), text: '他請我叫阮氏秋刪訊息。我差一點答應，最後沒有打。' }] },
  { id: 'd1.keep', title: '我的筆記：請求保全的證據', for: ME, if: { any: [{ eq: ['f.d1.keep', true] }, { eq: ['f.d1.keep', false] }] }, body: [{ if: { eq: ['f.d1.keep', true] }, text: '通聯紀錄、後巷和商店的監視器、分局的錄音錄影，都請求了。' }, { if: { eq: ['f.d1.keep', false] }, text: '只留下一部分。後巷的監視器，要再想辦法。' }] },
];
