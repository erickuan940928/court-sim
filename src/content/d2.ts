// 辯護人線　第二章：羈押庭。玩家是法律扶助律師溫若瑾，2026 年 10 月 18 日深夜到 21 日。
// 開庭的時間、檢察官說的理由、裁定的結果，和法官線（j1）、檢察官線（a2）對得起來。真相只在結局揭曉，沈柏舟不能說出只有特定真相才成立的話。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C24。
//
// 旗標（都在 f.d2，後面的章節會用）：
//   night  'tomorrow' | 'tonight' | 'release'   深夜要不要訊問        wife   'true' | 'all' | 'skip'    太太問能不能說整晚都在講電話
//   bail   true | false                         具保的資料有沒有備齊  hour   'hour' | 'none' | 'week'   閱卷的時間
//   sealed 'ask' | 'none' | 'clerk'             看不到的卷證          threat true | false              有沒有自己找到那則威脅簡訊
//   ticket 'face' | 'trip' | 'hide'             機票怎麼說明          argue  'all' | 'part' | 'bad'     反駁羈押的理由
//   other  'fair' | 'gao' | 'save'              威脅簡訊怎麼用        hush   'own' | 'care' | 'fake'    他傳給證人的訊息
//   offer  'all' | 'part' | 'trust'             替代羈押的方式        ban    'plain' | 'soon' | 'pass'  禁止通信，怎麼跟他說
//   appeal 'his' | 'self' | 'no'                抗告由誰決定          file   'now' | 'wait' | 'mail'    抗告狀什麼時候、交到哪裡
//   ground 'why' | 'bias' | 'clean'             抗告的理由            leak   'limit' | 'name' | 'off'   太太問卷裡寫什麼
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';

export const chapter: Chapter = {
  id: 'D2', title: '第二章　羈押庭', order: 2, line: 'defender', after: 'D1', me: 'defender',
  brief: '檢察官要把沈柏舟關起來。你有一小時看卷，然後要在法官面前，說明為什麼不必這樣做。',
  start: 'D2.night.010', date: '2026-10-18 23:10', audience: 0, cast: {},
  titles: { prosecutor_inv: '檢察官', defendant: '你的當事人', defender: '辯護人' },
  init: [{ set: ['role', 'defender'] }, { set: ['f.d1', { call: 'tell', stop: 'now', paper: 'note', door: 'out', first: 'rights', help: 'yes', ask: 'refuse', talk: 'his', rest: 'ask', mute: 'note', keep: true, sick: 'send', bruise: 'open' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.d2.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.d2.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const found = is('threat', true), missed = is('threat', false), left: Cond = { eq: ['f.d1.help', 'leave'] };
const court: StageCue[] = [{ clear: true }, { put: 'judge_duty', seat: 'presiding' }, { put: 'clerk', seat: 'clerk' }, { put: 'prosecutor_inv', seat: 'prosecutor' }, { put: 'defender', seat: 'defender' }, { put: 'defendant', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }];

export const nodes: Node[] = [
  // ── 10/18 深夜 ──
  { id: 'D2.night.010', scene: 'detentionCourt', cam: 'room', step: '羈押審查', date: '2026-10-18 23:10', stage: [...court, { lay: 'detainPaper', at: 'defender' }], law: ['刑訴§93Ⅴ'], text: '晚上十一點十分，羈押審查庭。這裡沒有旁聽席。', next: 'D2.night.015' },
  { id: 'D2.night.015', cam: 'defense', text: '你坐在沈柏舟旁邊。桌上只有一份羈押聲請書。', next: 'D2.night.020' },
  { id: 'D2.night.020', cam: 'presiding', who: 'judge_duty', text: '我是值班法官賀文琳。現在審查沈柏舟的羈押聲請。', next: 'D2.night.030' },
  { id: 'D2.night.030', cam: 'defendant', anim: { defendant: 'nervous' }, law: ['刑訴§93Ⅴ', '刑訴§93Ⅵ'], text: '沈柏舟的眼睛快要睜不開了。你先提出什麼？',
    choices: [
      { id: 'tomorrow', text: '已經過了十一點，請改到明天白天再訊問。', verdict: 'ok', law: ['刑訴§93Ⅴ', '刑訴§93Ⅵ'],
        why: '晚上十一點以後，可以請求改到白天。沒有正當理由，法院不能拒絕。這個請求要有人提出來。', set: [set('night', 'tomorrow')], next: 'D2.night.060' },
      { id: 'tonight', text: '請今晚就訊問完，讓他早點知道結果。', verdict: 'flaw', law: ['刑訴§93Ⅴ', '刑訴§98'],
        why: '他已經撐不住，你也還沒看過卷。今晚問完，只會讓他在最沒有準備的時候面對法官。', set: [set('night', 'tonight')], next: 'D2.night.040' },
      { id: 'release', text: '已經超過二十四小時了，請馬上放人。', verdict: 'flaw', law: ['刑訴§93-1Ⅰ', '刑訴§34Ⅱ'],
        why: '檢查時間是對的，但是要先算過。解送、等律師、律師接見和送醫都不計入，扣掉以後沒有逾時。', set: [set('night', 'release')], next: 'D2.night.050' },
    ] },
  { id: 'D2.night.040', if: is('night', 'tonight'), cam: 'defendant', who: 'defendant', text: '律師……我聽不太懂你們在說什麼。可以讓我先睡一下嗎？', next: 'D2.night.045' },
  { id: 'D2.night.045', if: is('night', 'tonight'), cam: 'defendant', who: 'defender', law: ['刑訴§93Ⅴ'], text: '法官，我更正。請改到明天白天再訊問。', next: 'D2.night.060' },
  { id: 'D2.night.050', if: is('night', 'release'), cam: 'presiding', who: 'judge_duty', law: ['刑訴§93-1Ⅰ'], text: '不計入的時間扣掉，是二十二小時四十分。沒有逾時。他的身體，你有沒有要說的？', next: 'D2.night.055' },
  { id: 'D2.night.055', if: is('night', 'release'), cam: 'defendant', who: 'defender', law: ['刑訴§93Ⅴ'], text: '有。他這兩天幾乎沒睡，請改到明天白天再訊問。', next: 'D2.night.060' },
  { id: 'D2.night.060', cam: 'presiding', who: 'judge_duty', law: ['刑訴§93Ⅴ', '刑訴§93Ⅵ'], text: '准許。改到明天上午九點半，今晚讓他好好休息。', next: 'D2.night.070' },
  { id: 'D2.night.070', cam: 'defendant', who: 'defendant', text: '律師，可以打電話給我太太嗎？跟他說我還好。', next: 'D2.wife.010' },

  // ── 太太的電話 ──
  { id: 'D2.wife.010', fade: true, scene: 'office', cam: 'deskTop', light: 'night', step: '太太的電話', date: '2026-10-19 00:10', stage: [{ clear: true }, { lay: 'wifePhone', at: 'desk' }], text: '凌晨十二點十分，你還沒撥過去，沈柏舟的太太就先打來了。', next: 'D2.wife.020' },
  { id: 'D2.wife.020', cam: 'desk', law: ['刑法§168', '律師法§38'], text: '「那天他打給我，講了十幾分鐘。我說他整晚都在跟我講電話，好不好？」',
    choices: [
      { id: 'true', text: '不好。記得多少就說多少，不要多，也不要少。', verdict: 'ok', law: ['刑法§168', '律師法§38', '律師法§43Ⅱ'],
        why: '那十幾分鐘是真的，以後可能很重要。加上一句假的，連真的部分也不會有人相信。', set: [set('wife', 'true')], next: 'D2.wife.050' },
      { id: 'all', text: '可以，說整晚對他比較有利。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['刑法§168', '律師法§38', '律師法§43Ⅱ'],
        why: '教證人說謊，會讓他自己犯偽證罪。通聯紀錄一調就知道講了多久，最後受害的還是沈柏舟。', set: [set('wife', 'all')], next: 'D2.wife.030' },
      { id: 'skip', text: '現在很晚了，這件事以後再說。', verdict: 'flaw', law: ['律師法§43Ⅱ', '刑法§168'],
        why: '他問的是能不能說謊，不能留到以後。你沒有說不行，他就可能當作可以。', set: [set('wife', 'skip')], next: 'D2.wife.040' },
    ] },
  { id: 'D2.wife.030', if: is('wife', 'all'), cam: 'desk', text: '「可是，警察查得到我們講了多久吧？」你收回剛才的話：不行，要照實說。', next: 'D2.wife.050' },
  { id: 'D2.wife.040', if: is('wife', 'skip'), cam: 'desk', text: '「那如果明天警察就來問我呢？」你坐直了身體：那就照實說。', next: 'D2.wife.050' },
  { id: 'D2.wife.050', cam: 'desk', who: 'defender', law: ['刑訴§180Ⅰ①', '刑法§168'], text: '你是他太太，可以拒絕作證。但是只要作證，就要說實話。', next: 'D2.wife.060' },
  { id: 'D2.wife.060', cam: 'desk', step: '準備具保', law: ['刑訴§101-2', '刑訴§93-6', '刑訴§116-2Ⅰ'], text: '明天要請法官不要羈押沈柏舟。你請沈太太今晚先準備什麼？',
    widget: { kind: 'cards', done: '請他準備',
      cards: [
        { id: 'pass', text: '找出他的護照，隨時可以交出來。' },
        { id: 'money', text: '算一算家裡能拿出多少保證金。' },
        { id: 'home', text: '準備資料，證明他的家和工作都在澄安。' },
        { id: 'wipe', text: '把他家裡電腦的資料先刪掉。' },
      ],
      rules: [{ has: ['wipe'], to: 'wipe' }, { lacks: ['pass', 'money', 'home'], to: 'part' }, { to: 'all' }] },
    choices: [
      { id: 'all', text: '護照、保證金、住家和工作的資料。', verdict: 'ok', law: ['刑訴§101-2', '刑訴§93-6', '刑訴§116-2Ⅰ⑥'],
        why: '只說「請具保」沒有用。拿得出護照、金額和資料，法官才能判斷這些方式夠不夠。', set: [set('bail', true)], next: 'D2.wife.080' },
      { id: 'part', text: '只請他準備其中一部分。', verdict: 'flaw', law: ['刑訴§101-2', '刑訴§116-2Ⅰ'],
        why: '法官會問：護照在哪裡、錢從哪裡來、他為什麼不會跑。三樣都要有人回答得出來。', set: [set('bail', false)], next: 'D2.wife.080' },
      { id: 'wipe', text: '請他刪掉電腦的資料。', verdict: 'illegal', err: 'ERR_HIDE_EVIDENCE', law: ['刑法§165', '律師法§43Ⅱ', '刑訴§101Ⅰ②'],
        why: '這是湮滅證據，他和你都可能犯罪。而且「會湮滅證據」正是羈押的理由之一。', set: [set('bail', false)], next: 'D2.wife.070' },
    ] },
  { id: 'D2.wife.070', cam: 'desk', text: '「刪掉？這樣不是更奇怪嗎？」他說得對。你告訴他：什麼都不要動。', next: 'D2.wife.080' },
  { id: 'D2.wife.080', cam: 'desk', text: '「存款有八十萬。」沈太太停了很久，又問：「他有沒有吃東西？」', next: 'D2.file.010' },

  // ── 10/19 上午：請求閱卷 ──
  { id: 'D2.file.010', fade: true, scene: 'detentionCourt', cam: 'defense', step: '請求閱卷', date: '2026-10-19 09:30', stage: court, text: '上午九點半。沈柏舟睡了幾個小時，臉色好了一點。', next: 'D2.file.020' },
  { id: 'D2.file.020', cam: 'presiding', who: 'judge_duty', law: ['刑訴§33-1Ⅰ', '刑訴§101Ⅳ'], text: '人都到了。辯護人，可以開始了嗎？',
    choices: [
      { id: 'hour', text: '卷還沒看。請給我一小時，也讓我和他談一下。', verdict: 'ok', law: ['刑訴§33-1Ⅰ', '刑訴§101Ⅳ'],
        why: '羈押審查時，辯護人可以看卷，也可以請求適當的時間準備。沒有看過，就沒有辦法答辯。', set: [set('hour', 'hour')], next: 'D2.file.050' },
      { id: 'none', text: '可以。聲請書我已經看過了。', verdict: 'flaw', law: ['刑訴§33-1Ⅰ', '刑訴§101Ⅳ'],
        why: '聲請書是檢察官寫的。證據怎麼來的、有沒有對他有利的東西，要看卷才知道。', set: [set('hour', 'none')], next: 'D2.file.030' },
      { id: 'week', text: '卷很多，請改到下個星期再開庭。', verdict: 'flaw', law: ['刑訴§101Ⅳ', '刑訴§93Ⅴ'],
        why: '法律給的是「適當時間」。他還被留在法院，拖一個星期對他更不利，法官也不會准。', set: [set('hour', 'week')], next: 'D2.file.040' },
    ] },
  { id: 'D2.file.030', if: is('hour', 'none'), cam: 'defendant', who: 'defendant', text: '律師……他們手上有什麼，你都看過了嗎？', next: 'D2.file.035' },
  { id: 'D2.file.035', if: is('hour', 'none'), cam: 'defendant', who: 'defender', law: ['刑訴§33-1Ⅰ', '刑訴§101Ⅳ'], text: '……還沒有。法官，請給我一小時看卷。', next: 'D2.file.050' },
  { id: 'D2.file.040', if: is('hour', 'week'), cam: 'presiding', who: 'judge_duty', text: '他人還在這裡，不能等一個星期。', next: 'D2.file.050' },
  { id: 'D2.file.050', cam: 'presiding', who: 'judge_duty', law: ['刑訴§33-1Ⅰ', '刑訴§101Ⅳ'], text: '給你一小時。看完以後，你可以先和他談。', next: 'D2.file.060' },
  { id: 'D2.file.060', cam: 'presiding', step: '看不到的卷證', who: 'judge_duty', law: ['刑訴§93Ⅱ', '刑訴§101Ⅲ'], text: '有一部分卷證另外分卷，不能給你看。辯護人有沒有意見？',
    choices: [
      { id: 'ask', text: '請說明理由和範圍，也請確認不會當作羈押的依據。', verdict: 'ok', law: ['刑訴§93Ⅱ', '刑訴§101Ⅱ', '刑訴§101Ⅲ'],
        why: '不能看，至少要知道為什麼、有多少。被禁止獲知的卷證，依法不能拿來當作羈押的依據。', set: [set('sealed', 'ask')], next: 'D2.file.080' },
      { id: 'none', text: '沒有意見。', verdict: 'flaw', law: ['刑訴§101Ⅲ', '刑訴§93Ⅱ'],
        why: '你看不到的東西，更要問清楚。法官可能用它來決定要不要關他，你卻不知道。', set: [set('sealed', 'none')], next: 'D2.file.080' },
      { id: 'clerk', text: '沒有意見。等一下再私下問書記官。', verdict: 'flaw', law: ['律師法§43Ⅱ', '刑訴§93Ⅱ', '刑訴§245Ⅴ'],
        why: '這是在請書記官違反規定。有意見要當庭說，用公開的方式請法官決定。', set: [set('sealed', 'clerk')], next: 'D2.file.070' },
    ] },
  { id: 'D2.file.070', if: is('sealed', 'clerk'), cam: 'clerk', who: 'clerk', text: '律師，這個我不能說。請您當庭問法官。', next: 'D2.file.080' },
  { id: 'D2.file.080', cam: 'presiding', who: 'judge_duty', law: ['刑訴§101Ⅲ'], text: '關係到證人的安全。你沒有看過的，我不會拿來當作依據。', next: 'D2.read.010' },

  // ── 一小時閱卷 ──
  { id: 'D2.read.010', fade: true, scene: 'briefing', cam: 'tableTop', step: '一小時閱卷', date: '2026-10-19 09:40', stage: [{ clear: true }, { lay: 'files', at: 'table' }], text: '法院的閱卷室，桌上是偵查卷。', next: 'D2.read.020' },
  { id: 'D2.read.020', cam: 'tableTop', law: ['刑訴§33-1Ⅰ'], text: '只有一小時，沒辦法每一頁都看。你先看哪幾樣？',
    widget: { kind: 'cards', done: '開始看',
      cards: [
        { id: 'flight', text: '機票和旅館的住宿資料' },
        { id: 'police', text: '警詢筆錄，還有詢問的時間' },
        { id: 'hush', text: '他傳給阮氏秋的訊息' },
        { id: 'victim', text: '羅永峻手機裡的資料' },
        { id: 'news', text: '附在後面的新聞剪報' },
      ],
      rules: [{ has: ['news'], to: 'news' }, { lacks: ['flight', 'police', 'hush'], to: 'thin' }, { lacks: ['victim'], to: 'miss' }, { to: 'all' }] },
    choices: [
      { id: 'all', text: '羈押的理由、警詢筆錄，再看被害人的手機。', verdict: 'ok', law: ['刑訴§33-1Ⅰ', '律師法§31'],
        why: '先看檢察官靠什麼聲請，再找對他有利的東西。被害人的手機，可能會告訴你還有誰恨他。', set: [set('threat', true)], next: 'D2.read.030' },
      { id: 'miss', text: '看完羈押的理由和警詢筆錄。', verdict: 'flaw', law: ['刑訴§33-1Ⅰ', '律師法§31'],
        why: '你準備好回答檢察官了，但是沒有找對他有利的東西。那一疊被害人的手機資料，就這樣漏掉了。', set: [set('threat', false)], next: 'D2.read.030' },
      { id: 'thin', text: '漏看了檢察官聲請羈押的依據。', verdict: 'flaw', law: ['刑訴§33-1Ⅰ', '刑訴§101Ⅲ'],
        why: '機票、訊息和警詢筆錄，等一下法官都會問。這三樣沒有看完，你就只能聽檢察官說。', set: [set('threat', false)], next: 'D2.read.030' },
      { id: 'news', text: '花時間看了新聞剪報。', verdict: 'flaw', law: ['刑訴§33-1Ⅰ', '刑訴§101Ⅰ'],
        why: '新聞不是羈押的理由，看了也幫不上他。時間有限，要先看會影響裁定的東西。', set: [set('threat', false)], next: 'D2.read.030' },
    ] },
  { id: 'D2.read.030', cam: 'tableTop', stage: [{ lay: 'flightPaper', at: 'table' }], text: '機票是十八日上午飛馬尼拉。', next: 'D2.read.035' },
  { id: 'D2.read.035', cam: 'tableTop', text: '旅館登記的，是一位同事的名字。', next: 'D2.read.040' },
  { id: 'D2.read.040', cam: 'tableTop', stage: [{ lay: 'statement', at: 'table' }], law: ['刑訴§158-2Ⅱ', '刑訴§95Ⅱ'], text: '警詢筆錄。你附記的那三行字還在。', next: 'D2.read.050' },
  { id: 'D2.read.050', if: found, cam: 'tableTop', stage: [{ lay: 'threatPaper', at: 'table' }], text: '羅永峻的手機裡，有一則案發前一天的簡訊。', next: 'D2.read.060' },
  { id: 'D2.read.060', if: found, cam: 'tableTop', law: ['刑訴§2Ⅰ'], text: '傳的人叫高啟仁。聲請書裡沒有提到他。', next: 'D2.read.070' },
  { id: 'D2.read.070', if: missed, cam: 'tableTop', stage: [{ lay: 'files', at: 'table' }], text: '時間到了。羅永峻的手機資料，你還沒有翻開。', next: 'D2.talk.010' },

  // ── 和他談 ──
  { id: 'D2.talk.010', fade: true, scene: 'detentionCourt', cam: 'defendant', step: '開庭前談話', date: '2026-10-19 10:30', stage: court, law: ['刑訴§101Ⅳ'], who: 'defender', text: '機票是怎麼回事？為什麼用同事的名字住旅館？', next: 'D2.talk.020' },
  { id: 'D2.talk.020', if: left, cam: 'defendant', who: 'defendant', text: '……我怕說了，你就不幫我了。你那天晚上說，要看情況。', next: 'D2.talk.030' },
  { id: 'D2.talk.030', if: no(left), cam: 'defendant', who: 'defendant', text: '那天晚上就該跟你說的。對不起，我那時候腦袋一片空白。', next: 'D2.talk.040' },
  { id: 'D2.talk.040', cam: 'defendant', who: 'defendant', anim: { defendant: 'nervous' }, text: '我很怕，只想先離開。我知道這樣看起來很糟。',
    choices: [
      { id: 'face', text: '承認有訂機票，再說明怎樣可以讓他走不了。', verdict: 'ok', law: ['刑訴§101-2', '刑訴§93-6', '刑訴§116-2Ⅰ⑥'],
        why: '機票就在卷裡，躲不掉。承認事實，再提出交護照、限制出境，法官才會認真考慮別的方式。', set: [set('ticket', 'face')], next: 'D2.hear.010' },
      { id: 'trip', text: '就說是公司早就排好的出差。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38', '律師法§43Ⅱ'],
        why: '這是編出來的。律師不能矇騙法院，而且問一下公司的人就會被拆穿。', set: [set('ticket', 'trip')], next: 'D2.talk.050' },
      { id: 'hide', text: '先不要提，也許法官不會注意到。', verdict: 'flaw', law: ['刑訴§101Ⅱ', '刑訴§101Ⅲ'],
        why: '檢察官第一個就會說機票。你沒有準備，等一下就只能沉默。', set: [set('ticket', 'hide')], next: 'D2.talk.060' },
    ] },
  { id: 'D2.talk.050', if: is('ticket', 'trip'), cam: 'defendant', who: 'defendant', text: '沒有出差。這種話，問一下阮小姐就知道是假的。', next: 'D2.talk.055' },
  { id: 'D2.talk.055', if: is('ticket', 'trip'), cam: 'defendant', who: 'defender', law: ['律師法§38'], text: '你說得對，我不能這樣說。我們就承認有訂，再談怎麼處理。', next: 'D2.hear.010' },
  { id: 'D2.talk.060', if: is('ticket', 'hide'), cam: 'defendant', who: 'defendant', text: '可是，檢察官一定會說吧？那我們要怎麼回答？', next: 'D2.hear.010' },

  // ── 訊問 ──
  { id: 'D2.hear.010', cam: 'presiding', step: '訊問', date: '2026-10-19 10:40', who: 'judge_duty', law: ['刑訴§95Ⅰ②', '刑訴§95Ⅰ④'], text: '開始。沈先生，你可以保持緘默，也可以請求調查有利的證據。', next: 'D2.hear.020' },
  { id: 'D2.hear.020', cam: 'defendant', who: 'defendant', law: ['刑訴§95Ⅰ②'], text: '……我保持緘默。', next: 'D2.hear.030' },
  { id: 'D2.hear.030', cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§101Ⅰ①'], text: '他訂了隔天出國的機票，還用同事的名字住進旅館。這是要逃。', next: 'D2.hear.040' },
  { id: 'D2.hear.040', cam: 'screen', stage: [{ screen: 'hush' }], who: 'prosecutor_inv', law: ['刑訴§101Ⅰ②'], text: '這是他傳給證人阮氏秋的訊息。他在影響證人。', next: 'D2.hear.050' },
  { id: 'D2.hear.050', cam: 'prosecutor', stage: [{ screen: null }], who: 'prosecutor_inv', law: ['刑訴§101Ⅰ③', '刑法§271Ⅰ'], text: '殺人罪最輕本刑十年。他自己也說過：「後來我有動手。」', next: 'D2.hear.060' },
  { id: 'D2.hear.060', cam: 'presiding', law: ['刑訴§101Ⅰ', '刑訴§101Ⅲ'], text: '法官看向你。你要提出哪些意見？',
    widget: { kind: 'cards', done: '陳述意見',
      cards: [
        { id: 'police', text: '那句話是律師到場前問的，不能當作依據。' },
        { id: 'heavy', text: '罪很重，不能單獨當作羈押的理由。' },
        { id: 'home', text: '他的家和工作都在澄安。' },
        { id: 'swear', text: '我保證他沒有殺人。' },
        { id: 'rude', text: '檢察官只是想要業績。' },
      ],
      rules: [{ has: ['swear', 'rude'], to: 'bad' }, { lacks: ['police', 'heavy', 'home'], to: 'part' }, { to: 'all' }] },
    choices: [
      { id: 'all', text: '警詢筆錄違法、重罪不能單獨當理由、他有固定的家和工作。', verdict: 'ok', law: ['刑訴§158-2Ⅱ', '刑訴§101Ⅰ③', '刑訴§101-2'],
        why: '三點各自對準檢察官的一個理由，而且都有卷證或法條可以查。', set: [set('argue', 'all')], next: 'D2.hear.080' },
      { id: 'part', text: '只提出了一部分意見。', verdict: 'flaw', law: ['刑訴§101Ⅰ③', '刑訴§158-2Ⅱ'],
        why: '檢察官說了機票、重罪和警詢的那句話。沒有回應的部分，法官會當作你沒有意見。', set: [set('argue', 'part')], next: 'D2.hear.080' },
      { id: 'bad', text: '替他擔保，或指責檢察官。', verdict: 'flaw', law: ['律師法§43Ⅱ', '刑訴§101Ⅰ'],
        why: '你沒有看到那天的事，不能替他擔保。罵檢察官也不能讓法官少看一頁卷。要說的是證據和法律。', set: [set('argue', 'bad')], next: 'D2.hear.070' },
    ] },
  { id: 'D2.hear.070', if: is('argue', 'bad'), cam: 'presiding', who: 'judge_duty', text: '辯護人，請說證據和法律。其他的，今天幫不了他。', next: 'D2.hear.080' },
  { id: 'D2.hear.080', cam: 'presiding', who: 'judge_duty', law: ['刑訴§158-2Ⅱ', '刑訴§100-3Ⅰ'], text: '警詢筆錄後面的附記，我看到了。那一句話，今天我不會引用。', next: 'D2.sms.010' },

  // ── 威脅簡訊 ──
  { id: 'D2.sms.010', if: missed, cam: 'presiding', step: '另一個人', who: 'judge_duty', text: '卷裡還有一則別人傳給羅永峻的簡訊。辯護人看到了嗎？', next: 'D2.sms.020' },
  { id: 'D2.sms.020', if: missed, cam: 'screen', stage: [{ screen: 'threat' }], text: '你抬頭看螢幕。這一頁，你剛才沒有翻到。', next: 'D2.sms.030' },
  { id: 'D2.sms.030', cam: 'screen', step: '另一個人', stage: [{ screen: 'threat' }], law: ['刑訴§2Ⅰ', '刑訴§101Ⅰ'], text: '螢幕上是高啟仁傳的簡訊。你怎麼說？',
    choices: [
      { id: 'fair', text: '案發前一天，有別人威脅過被害人。請一併考慮。', verdict: 'ok', law: ['刑訴§101Ⅰ', '刑訴§2Ⅰ'],
        why: '羈押要嫌疑重大。你不用證明是誰做的，只要指出還有別的可能，而且還沒有人去查。', set: [set('other', 'fair')], next: 'D2.sms.050' },
      { id: 'gao', text: '兇手就是高啟仁，請馬上放了我的當事人。', verdict: 'flaw', law: ['律師法§38', '刑訴§154Ⅰ'],
        why: '一則簡訊不能證明他殺人。你的當事人受無罪推定保護，高啟仁也一樣。說得太滿，反而讓人不相信。', set: [set('other', 'gao')], next: 'D2.sms.040' },
      { id: 'save', text: '先不說，留到審判的時候再用。', verdict: 'discretion', law: ['律師法§31', '刑訴§101Ⅰ'],
        why: '有些律師會先保留，不讓對方有準備。不過檢方早就有這則簡訊，現在不說，也少了一個不羈押的理由。', set: [set('other', 'save')], next: 'D2.sms.060' },
    ] },
  { id: 'D2.sms.040', if: is('other', 'gao'), cam: 'presiding', stage: [{ screen: null }], who: 'judge_duty', law: ['刑訴§154Ⅰ'], text: '這一則簡訊，證明得了他殺人嗎？請說到證據能說的地方就好。', next: 'D2.sms.050' },
  { id: 'D2.sms.050', if: no(is('other', 'save')), cam: 'prosecutor', stage: [{ screen: null }], who: 'prosecutor_inv', law: ['刑訴§2Ⅰ'], text: '這個人，檢方也會查。但是現在要逃的，是沈柏舟。', next: 'D2.msg.010' },
  { id: 'D2.sms.060', if: is('other', 'save'), cam: 'defendant', stage: [{ screen: null }], text: '你沒有開口。沈柏舟看了你一眼，又看著螢幕。', next: 'D2.msg.010' },

  // ── 他傳的訊息 ──
  { id: 'D2.msg.010', cam: 'presiding', step: '傳給證人的訊息', who: 'judge_duty', law: ['刑訴§101Ⅰ②'], text: '他叫阮氏秋說沒有聽到吵架。這一點，辯護人怎麼說？',
    choices: [
      { id: 'own', text: '訊息已經在卷裡。請命他不得接觸證人，違反就拘提。', verdict: 'ok', law: ['刑訴§116-2Ⅰ②', '刑訴§116-2Ⅳ', '刑訴§117-1Ⅰ'],
        why: '不否認發生過的事，再提出防止它重演的方法。法官要的是以後不會再影響證人。', set: [set('hush', 'own')], next: 'D2.offer.010' },
      { id: 'care', text: '他只是關心阮小姐，沒有別的意思。', verdict: 'flaw', law: ['刑訴§101Ⅰ②', '律師法§38'],
        why: '訊息的字寫得很清楚。硬說成別的意思，法官會懷疑你其他的話。', set: [set('hush', 'care')], next: 'D2.msg.020' },
      { id: 'fake', text: '那則訊息不一定是他傳的。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38', '律師法§36'],
        why: '他親口告訴過你是他傳的。你可以不說，因為要保密；但是不能對法官說相反的話。', set: [set('hush', 'fake')], next: 'D2.msg.030' },
    ] },
  { id: 'D2.msg.020', if: is('hush', 'care'), cam: 'presiding', who: 'judge_duty', text: '「你就說你沒聽到我們吵架」，這是關心嗎？', next: 'D2.offer.010' },
  { id: 'D2.msg.030', if: is('hush', 'fake'), cam: 'presiding', who: 'judge_duty', law: ['律師法§38'], text: '號碼和手機都對得上。辯護人，請想清楚再說。', next: 'D2.msg.040' },
  { id: 'D2.msg.040', if: is('hush', 'fake'), cam: 'presiding', who: 'defender', text: '……這一句我收回。', next: 'D2.offer.010' },

  // ── 替代方式 ──
  { id: 'D2.offer.010', cam: 'presiding', step: '不羈押的方式', who: 'judge_duty', law: ['刑訴§101-2', '刑訴§116-2Ⅰ', '刑訴§93-6'], text: '不羈押的話，怎麼防止他逃走、影響證人？',
    widget: { kind: 'cards', done: '提出',
      cards: [
        { id: 'money', text: '繳保證金八十萬元。' },
        { id: 'pass', text: '交出護照，限制出境、出海。' },
        { id: 'away', text: '不得接觸證人和被害人的家屬。' },
        { id: 'track', text: '接受電子監控，定期報到。' },
        { id: 'trust', text: '不用任何條件，請相信他。' },
      ],
      rules: [{ has: ['trust'], to: 'trust' }, { lacks: ['money', 'pass', 'away', 'track'], to: 'part' }, { to: 'all' }] },
    choices: [
      { id: 'all', text: '保證金、交護照、不得接觸證人、電子監控。', verdict: 'ok', law: ['刑訴§101-2', '刑訴§116-2Ⅰ', '刑訴§93-6', '刑訴§117-1Ⅰ'],
        why: '羈押是最後手段。逃亡和影響證人，兩種風險都提出對應的方法，法官就要說明為什麼還不夠。', set: [set('offer', 'all')], next: 'D2.offer.030' },
      { id: 'part', text: '只提出了其中一部分。', verdict: 'flaw', law: ['刑訴§101-2', '刑訴§116-2Ⅰ'],
        why: '檢察官說的是兩種風險：會逃、會影響證人。只防住一種，法官還是有理由羈押。', set: [set('offer', 'part')], next: 'D2.offer.020' },
      { id: 'trust', text: '不用任何條件，請法官相信他。', verdict: 'flaw', law: ['刑訴§101-2', '刑訴§101Ⅰ①'],
        why: '有機票，又用別人的名字住宿，光說相信不夠。沒有條件，等於沒有給法官別的選擇。', set: [set('offer', 'trust')], next: 'D2.offer.020' },
    ] },
  { id: 'D2.offer.020', if: no(is('offer', 'all')), cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§101-2'], text: '這樣防不住。他一走，證人和證據都來不及保護。', next: 'D2.offer.030' },
  { id: 'D2.offer.030', if: is('bail', false), cam: 'presiding', who: 'judge_duty', text: '護照現在在哪裡？錢誰出？有沒有資料？', next: 'D2.offer.040' },
  { id: 'D2.offer.040', if: is('bail', false), cam: 'defendant', text: '你翻了翻筆記，答不完整。昨晚的電話裡，你沒有問齊。', next: 'D2.rule.010' },

  // ── 裁定 ──
  { id: 'D2.rule.010', cam: 'defendant', step: '裁定', date: '2026-10-19 11:30', who: 'defendant', text: '法官，我不會再跑了。我太太還在家裡等我。', next: 'D2.rule.020' },
  { id: 'D2.rule.020', cam: 'presiding', who: 'judge_duty', law: ['刑訴§101Ⅰ①', '刑訴§101Ⅰ②', '刑訴§101-2'], text: '有逃亡和勾串證人的具體事實。具保和監控，不足以防止。', next: 'D2.rule.030' },
  { id: 'D2.rule.030', cam: 'presiding', set: [set('ruled', true), { set: ['detention', 'detained'] }], who: 'judge_duty', law: ['刑訴§108Ⅰ', '刑訴§105Ⅲ', '刑訴§34Ⅰ'], text: '羈押二月，禁止接見、通信，但辯護人除外。', next: 'D2.rule.040' },
  { id: 'D2.rule.040', cam: 'defendant', who: 'defendant', anim: { defendant: 'sad' }, law: ['刑訴§105Ⅲ', '刑訴§34Ⅰ'], text: '禁止通信……我連打電話給我太太都不行嗎？',
    choices: [
      { id: 'plain', text: '對，暫時不行。但是我可以去看你，也可以寫信。', verdict: 'ok', law: ['刑訴§105Ⅲ', '刑訴§34Ⅰ'],
        why: '壞消息要說清楚，也要讓他知道還剩下什麼。辯護人的接見和通信，不在禁止的範圍。', set: [set('ban', 'plain')], next: 'D2.appeal.010' },
      { id: 'soon', text: '不用擔心，你很快就會出來。', verdict: 'flaw', law: ['刑訴§108Ⅰ', '律師法§43Ⅱ'],
        why: '你不知道他什麼時候會出來。他會一天一天數，最後連你說的真話也不相信。', set: [set('ban', 'soon')], next: 'D2.rule.050' },
      { id: 'pass', text: '你有話要跟阮小姐說，我可以幫你帶。', verdict: 'illegal', err: 'ERR_PASS_MESSAGE', law: ['刑訴§105Ⅲ', '刑訴§34Ⅰ', '律師法§43Ⅱ'],
        why: '禁止接見、通信，就是為了不讓他影響證人。律師幫忙傳話，接見也可能被法院限制。', set: [set('ban', 'pass')], next: 'D2.rule.060' },
    ] },
  { id: 'D2.rule.050', if: is('ban', 'soon'), cam: 'defendant', who: 'defendant', text: '很快……是多久？', next: 'D2.rule.055' },
  { id: 'D2.rule.055', if: is('ban', 'soon'), cam: 'defendant', who: 'defender', law: ['刑訴§108Ⅰ', '刑訴§108Ⅴ'], text: '我不該這樣說。先是兩個月，偵查中最多再延長一次。', next: 'D2.appeal.010' },
  { id: 'D2.rule.060', if: is('ban', 'pass'), cam: 'bailiff', who: 'bailiff', text: '律師，剛才法官說禁止通信。這種話，請不要在這裡說。', next: 'D2.rule.065' },
  { id: 'D2.rule.065', if: is('ban', 'pass'), cam: 'defendant', who: 'defender', law: ['刑訴§34Ⅰ'], text: '他說得對，我不能幫你帶話給證人。你也不要再試。', next: 'D2.appeal.010' },

  // ── 抗告 ──
  { id: 'D2.appeal.010', cam: 'defendant', step: '要不要抗告', law: ['刑訴§404Ⅰ②', '刑訴§406', '刑訴§419'], text: '法警已經站到他旁邊。你還有一分鐘可以跟他說話。',
    choices: [
      { id: 'his', text: '說明期限、理由和可能的結果，問他要不要抗告。', verdict: 'ok', law: ['刑訴§404Ⅰ②', '刑訴§406', '刑訴§346'],
        why: '被關的人是他。你可以替他提出，但是不能違反他的意思，所以要先問。', set: [set('appeal', 'his')], next: 'D2.appeal.030' },
      { id: 'self', text: '不用問，直接跟法官說要抗告。', verdict: 'flaw', law: ['刑訴§346', '刑訴§419'],
        why: '多數人會想抗告，但這還是他的事。先花三十秒問他，他才會覺得自己有參與。', set: [set('appeal', 'self')], next: 'D2.appeal.020' },
      { id: 'no', text: '告訴他重罪都會羈押，抗告沒有用。', verdict: 'flaw', law: ['刑訴§404Ⅰ②', '刑訴§101Ⅰ③'],
        why: '機會不大，和不能抗告是兩回事。把困難說清楚，讓他自己決定要不要試。', set: [set('appeal', 'no')], next: 'D2.appeal.020' },
    ] },
  { id: 'D2.appeal.020', if: no(is('appeal', 'his')), cam: 'defendant', who: 'defendant', text: '等一下……抗告是什麼意思？我可以決定嗎？', next: 'D2.appeal.030' },
  { id: 'D2.appeal.030', cam: 'defendant', who: 'defendant', text: '我想試。就算沒有用，我也想讓別的法官看一次。', next: 'D2.appeal.040' },
  { id: 'D2.appeal.040', cam: 'defense', stage: [{ exit: 'defendant', door: 'custody' }, { exit: 'bailiff', door: 'custody' }], text: '法警帶他從側門離開。你旁邊的位子空了。', next: 'D2.write.010' },
  { id: 'D2.write.010', fade: true, scene: 'office', cam: 'deskTop', light: 'day', step: '抗告狀', date: '2026-10-19 14:00', stage: [{ clear: true }, { lay: 'appealPaper', at: 'desk' }], text: '下午兩點，你回到事務所，開始寫抗告狀。', next: 'D2.write.020' },
  { id: 'D2.write.020', cam: 'desk', law: ['刑訴§406', '刑訴§407'], text: '裁定的正本還沒有送到。這份抗告狀，你打算怎麼處理？',
    choices: [
      { id: 'now', text: '今天就送。宣示以後、正本送到以前，也可以抗告。', verdict: 'ok', law: ['刑訴§406', '刑訴§407'],
        why: '裁定當庭宣示過，送達以前提出的抗告也有效。人關在裡面，早一天就是一天。', set: [set('file', 'now')], next: 'D2.write.040' },
      { id: 'wait', text: '等正本送到，看清楚理由再寫。期間還有十日。', verdict: 'discretion', law: ['刑訴§406', '刑訴§407'],
        why: '十日從送達後起算，所以來得及，理由也能寫得更準。代價是他要多等幾天。', set: [set('file', 'wait')], next: 'D2.write.040' },
      { id: 'mail', text: '直接寄到高等法院，比較快。', verdict: 'flaw', law: ['刑訴§407', '刑訴§408Ⅱ'],
        why: '抗告狀要向原來裁定的法院提出，由它先看一次，再送到高等法院。寄錯地方，反而更慢。', set: [set('file', 'mail')], next: 'D2.write.030' },
    ] },
  { id: 'D2.write.030', if: is('file', 'mail'), cam: 'desk', law: ['刑訴§407'], text: '你翻開法條再看一次，把信封上的「高等法院」改成「澄安地方法院」。', next: 'D2.write.040' },
  { id: 'D2.write.040', cam: 'desk', step: '抗告的理由', law: ['刑訴§407', '刑訴§101-2'], text: '抗告的理由，第一句寫什麼？',
    choices: [
      { id: 'why', text: '原裁定沒有說明，護照、監控為什麼還不夠。', verdict: 'ok', law: ['刑訴§101-2', '刑訴§223', '刑訴§407'],
        why: '這是裁定最弱的一點：只說「不足以防止」，沒有說為什麼。上級法院能審查的，就是這種具體的問題。', set: [set('ground', 'why')], next: 'D2.leak.010' },
      { id: 'bias', text: '法官偏袒檢察官。', verdict: 'flaw', law: ['刑訴§407', '律師法§43Ⅱ'],
        why: '沒有事實根據的指責，上級法院沒有東西可以審查，也會傷到你的信用。', set: [set('ground', 'bias')], next: 'D2.leak.010' },
      { id: 'clean', text: '他沒有殺人，應該馬上釋放。', verdict: 'flaw', law: ['刑訴§101Ⅰ', '刑訴§407'],
        why: '有沒有罪，是以後審判的事。現在要爭的是：有沒有羈押的原因，有沒有必要。', set: [set('ground', 'clean')], next: 'D2.leak.010' },
    ] },

  // ── 卷裡寫了什麼 ──
  { id: 'D2.leak.010', fade: true, cam: 'deskTop', light: 'night', step: '卷裡寫了什麼', date: '2026-10-19 19:00', stage: [{ lay: 'wifePhone', at: 'desk' }], text: '晚上七點，沈柏舟的太太又打來了。', next: 'D2.leak.020' },
  { id: 'D2.leak.020', cam: 'desk', law: ['刑訴§33-1Ⅱ', '刑訴§245Ⅴ'], text: '「卷你看過了，對不對？是不是還有別人？告訴我是誰，我去問他。」',
    choices: [
      { id: 'limit', text: '卷的內容我不能說。我可以告訴你裁定的結果，還有他的情況。', verdict: 'ok', law: ['刑訴§33-1Ⅱ', '刑訴§245Ⅴ'],
        why: '辯護人看卷得到的資料，不能公開或揭露，家人也一樣。能說的部分，好好說清楚。', set: [set('leak', 'limit')], next: 'D2.leak.050' },
      { id: 'name', text: '有一個叫高啟仁的人，傳過威脅簡訊。', verdict: 'illegal', err: 'ERR_LEAK', law: ['刑訴§33-1Ⅱ', '刑訴§245Ⅴ'],
        why: '這是你從卷裡看到的。說出去，沈太太可能去找高啟仁，證據可能消失，自己也可能有危險。', set: [set('leak', 'name')], next: 'D2.leak.030' },
      { id: 'off', text: '我什麼都不能說。請不要再打來。', verdict: 'flaw', law: ['律師法§43Ⅱ', '刑訴§33-1Ⅱ'],
        why: '卷不能說，不代表什麼都不能說。他連丈夫會被關多久都不知道。', set: [set('leak', 'off')], next: 'D2.leak.040' },
    ] },
  { id: 'D2.leak.030', if: is('leak', 'name'), cam: 'desk', text: '「我知道他，我現在就去！」你花了十分鐘才勸住沈太太，答應不會去找任何人。', next: 'D2.leak.050' },
  { id: 'D2.leak.040', if: is('leak', 'off'), cam: 'desk', text: '電話斷了。過了幾分鐘，你還是撥回去，跟他說對不起。', next: 'D2.leak.050' },
  { id: 'D2.leak.050', cam: 'desk', who: 'defender', law: ['刑訴§105Ⅲ', '刑訴§34Ⅰ'], text: '他睡過了，也吃了東西。你暫時不能見他，我會去看他。', next: 'D2.high.001' },

  // ── 高等法院 ──
  { id: 'D2.high.001', fade: true, light: 'day', step: '高等法院裁定', date: '2026-10-21 10:00', next: 'D2.high.002' },
  { id: 'D2.high.002', if: is('file', 'wait'), date: '2026-10-26 10:00', next: 'D2.high.010' },
  { id: 'D2.high.010', cam: 'deskTop', stage: [{ lay: 'ruling', at: 'desk' }], law: ['刑訴§412'], text: '高等法院的裁定到了：抗告駁回。', next: 'D2.high.020' },
  { id: 'D2.high.020', if: is('ground', 'why'), cam: 'desk', law: ['刑訴§101-2', '刑訴§107Ⅰ'], text: '不過裁定回答了你的問題，用了整整一頁，說明為什麼監控還不夠。', next: 'D2.high.030' },
  { id: 'D2.high.030', if: no(is('ground', 'why')), cam: 'desk', law: ['刑訴§412'], text: '理由只有短短幾行：抗告沒有指出原裁定哪裡有錯。', next: 'D2.high.040' },
  { id: 'D2.high.040', cam: 'desk', law: ['刑訴§415Ⅰ', '刑訴§110Ⅰ', '刑訴§107Ⅱ'], text: '不能再抗告了。但是情況有變，隨時可以聲請停止羈押或撤銷羈押。', next: 'D2.high.050' },
  { id: 'D2.high.050', cam: 'desk', law: ['刑訴§34Ⅰ'], text: '你把下一件事寫進行事曆：看守所，律師接見。', next: 'END' },
];

const ME: RoleId[] = ['defender'];
export const docs: Doc[] = [
  { id: 'd2.detain', title: '羈押聲請書（節本）', for: ME, body: ['被告：沈柏舟。所犯法條：刑法第 271 條第 1 項殺人罪，兩罪。', '理由：一、訂了 10 月 18 日上午飛馬尼拉的機票，並用同事的名字住宿。二、傳訊息要證人阮氏秋說沒聽到吵架。三、所犯是最輕本刑十年以上有期徒刑的罪。', '另行分卷：證人的身分、偵查計畫。'] },
  { id: 'd2.file', title: '閱卷筆記', for: ME, if: { any: [found, missed] }, body: ['航空公司訂位紀錄：沈柏舟，10 月 18 日 10:20 飛馬尼拉。旅館登記的是一位同事的名字。', '警詢筆錄：22:40 開始，23:25 停止。後面有我請求附記的三行字。', '巷口監視器：他的車 21:52 進入，22:41 離開。看不到駕駛人。',
    { if: found, text: '羅永峻的手機：10 月 15 日 21:20，高啟仁傳來「十六號再不還，別怪我」。' }, { if: missed, text: '羅永峻的手機資料：時間不夠，沒有看到。' }, '依法不能公開，也不能告訴家屬。'] },
  { id: 'd2.wife', title: '我的筆記：他太太說的', for: ME, if: { flag: 'f.d2.wife' }, body: ['那天晚上他打電話給太太，講了十幾分鐘。', '已經告訴他：可以拒絕作證，但是要作證就要照實說。', { if: is('bail', true), text: '護照在家裡。存款八十萬。住家和工作的資料都準備了。' }, { if: is('bail', false), text: '存款八十萬。其他的資料沒有問齊。' }] },
  { id: 'd2.order', title: '法院裁定（節本）', for: ME, if: { flag: 'f.d2.ruled' }, body: ['沈柏舟羈押二月，並禁止接見、通信，但辯護人除外。', '理由：有逃亡和勾串證人之虞的具體事實，具保和監控不足以防止。', '警詢筆錄的取得方式有疑問，本裁定沒有引用。', '不服裁定，可以在十日內抗告。'] },
];
