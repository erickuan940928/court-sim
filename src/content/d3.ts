// 辯護人線　第三章：看守所。玩家是律師溫若瑾，2026 年 10 月 28 日到 2027 年 2 月 3 日。
// 檢察官那一邊做了什麼、哪一天做，和檢察官線第三章（a3）對得起來；偵查不公開，溫若瑾只知道他看得到的。真相只在結局揭曉，沈柏舟不能說出只有特定真相才成立的話。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C25。
//
// 旗標（都在 f.d3，後面的章節會用）：
//   paper  'look' | 'read' | 'block'     管理員要檢查文件       letter 'none' | 'wife' | 'both'   他託你帶兩封信
//   plea   'his' | 'push' | 'ban'        認不認罪              told   true                       他說出袖口的血是扶人沾到的
//   how    'ask' | 'self' | 'news'       怎麼查高啟仁          req    'all' | 'part' | 'over'     請求調查的內容
//   cai    'plain' | 'coach' | 'out'     蔡萬壽來找你          psych  'talk' | 'force' | 'drop'   精神鑑定
//   more   'less' | 'pity' | 'same'      延長羈押              kin    'hear' | 'sure' | 'money'   羅以恩來找你
//   secret 'keep' | 'tell'               他跟你說了什麼        say    'his' | 'all' | 'none'      最後一次訊問要不要說
//   times  'all' | 'part' | 'weak'       對不上的時間
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';

export const chapter: Chapter = {
  id: 'D3', title: '第三章　看守所', order: 3, line: 'defender', after: 'D2', me: 'defender',
  brief: '沈柏舟關在看守所，除了你，誰都不能見他。檢察官還有兩個月到四個月。你要陪他撐過去，也要找出對他有利的事。',
  start: 'D3.visit.010', date: '2026-10-28 14:00', audience: 0, cast: {},
  titles: { bailiff: '看守所管理員', prosecutor_inv: '檢察官', defendant: '你的當事人', defender: '辯護人', witness_cai: '五金行老闆', daughter: '被害人的女兒' },
  init: [{ set: ['role', 'defender'] }, { set: ['detention', 'detained'] },
    { set: ['f.d1', { call: 'tell', stop: 'now', paper: 'note', door: 'out', first: 'rights', help: 'yes', ask: 'refuse', talk: 'his', rest: 'ask', mute: 'note', keep: true, sick: 'send', bruise: 'open' }] },
    { set: ['f.d2', { night: 'tomorrow', wife: 'true', bail: true, hour: 'hour', sealed: 'ask', threat: true, ticket: 'face', argue: 'all', other: 'fair', hush: 'own', offer: 'all', ruled: true, ban: 'plain', appeal: 'his', file: 'now', ground: 'why', leak: 'limit' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.d3.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.d3.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const left: Cond = { eq: ['f.d1.help', 'leave'] }, kept: Cond = { eq: ['f.d1.keep', true] }, leaked: Cond = { eq: ['f.d2.leak', 'name'] };
const jail: StageCue[] = [{ clear: true }, { put: 'defendant', seat: 'jvDefendant' }, { put: 'bailiff', seat: 'jvGuard' }];
const office: StageCue[] = [{ clear: true }];
const visit = (who: RoleId): StageCue[] => [{ clear: true }, { put: who, seat: 'deskLeft' }];
const court: StageCue[] = [{ clear: true }, { put: 'judge_duty', seat: 'presiding' }, { put: 'clerk', seat: 'clerk' }, { put: 'prosecutor_inv', seat: 'prosecutor' }, { put: 'defender', seat: 'defender' }, { put: 'defendant', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }];
const room: StageCue[] = [{ clear: true }, { put: 'prosecutor_inv', seat: 'inqProsecutor' }, { put: 'clerk_inv', seat: 'inqClerk' }, { put: 'defendant', seat: 'inqDefendant' }, { put: 'bailiff', seat: 'inqBailiff' }];

export const nodes: Node[] = [
  // ── 10/28 第一次接見 ──
  { id: 'D3.visit.010', scene: 'jailVisit', cam: 'jail', step: '看守所', date: '2026-10-28 14:00', stage: [{ clear: true }, { put: 'defendant', seat: 'jvDefendant' }, { put: 'bailiff', seat: 'jvDoor' }, { lay: 'files', at: 'interview' }], law: ['刑訴§34Ⅰ', '羈押法§65Ⅲ'], text: '十月二十八日，看守所的律師接見室。沈柏舟瘦了一圈。', next: 'D3.visit.020' },
  { id: 'D3.visit.020', cam: 'jvDoor', law: ['羈押法§65Ⅱ'], text: '管理員走過來：「律師，你桌上的資料，我要看一下。」',
    choices: [
      { id: 'look', text: '可以檢查有沒有夾帶東西，但是內容不能看。', verdict: 'ok', law: ['羈押法§65Ⅱ', '刑訴§34Ⅰ'],
        why: '看守所只能檢查有沒有違禁品，不能讀律師和被告往來的文件。說清楚，雙方都好做事。', set: [set('paper', 'look')], next: 'D3.visit.050' },
      { id: 'read', text: '好，你慢慢看。', verdict: 'flaw', law: ['羈押法§65Ⅱ', '律師法§36'],
        why: '裡面有他跟你說過的話。你有保密的責任，不能因為方便就讓別人讀。', set: [set('paper', 'read')], next: 'D3.visit.030' },
      { id: 'block', text: '律師的東西，你們一樣都不能碰。', verdict: 'flaw', law: ['羈押法§65Ⅱ'],
        why: '檢查有沒有違禁品，是法律允許的。全部拒絕沒有依據，只會讓接見開始不了。', set: [set('paper', 'block')], next: 'D3.visit.040' },
    ] },
  { id: 'D3.visit.030', if: is('paper', 'read'), cam: 'jvDefendant', text: '管理員翻開第一頁，沈柏舟的臉色變了。你伸手把卷宗闔上：「內容不能看。」', next: 'D3.visit.050' },
  { id: 'D3.visit.040', if: is('paper', 'block'), cam: 'jvDoor', law: ['羈押法§65Ⅱ'], text: '「我只看有沒有夾東西，不看字。」他說得對。你把卷宗遞過去。', next: 'D3.visit.050' },
  { id: 'D3.visit.050', fade: true, cam: 'jvWindow', stage: [{ put: 'bailiff', seat: 'jvGuard' }], law: ['羈押法§65Ⅰ'], text: '他檢查完，走到玻璃外面。看得到你們，聽不到，也不能錄音。', next: 'D3.letter.010' },

  // ── 兩封信 ──
  { id: 'D3.letter.010', cam: 'jvTop', step: '兩封信', stage: [{ lay: 'letters', at: 'interview' }], text: '沈柏舟把兩封信推過來。', next: 'D3.letter.020' },
  { id: 'D3.letter.020', cam: 'jvDefendant', who: 'defendant', anim: { defendant: 'sad' }, law: ['刑訴§105Ⅲ', '刑訴§34Ⅰ'], text: '一封給我太太，一封給阮小姐。我只是想跟他說對不起，不該叫他那樣說。',
    choices: [
      { id: 'none', text: '兩封都不能帶。你太太那邊，我可以說你的身體和開庭的日子。', verdict: 'ok', law: ['刑訴§105Ⅲ', '刑訴§34Ⅰ', '律師法§43Ⅱ'],
        why: '法院禁止他通信，太太也在內。替他偷帶，你的接見可能被限制。能說的部分，你好好幫他說。', set: [set('letter', 'none')], next: 'D3.letter.050' },
      { id: 'wife', text: '給阮小姐的不行。給你太太的，我帶。', verdict: 'flaw', law: ['刑訴§105Ⅲ', '律師法§43Ⅱ'],
        why: '你想幫他，但是裁定寫的是禁止通信，沒有把太太排除。真的有需要，可以向法院聲請解除一部分。', set: [set('letter', 'wife')], next: 'D3.letter.030' },
      { id: 'both', text: '只是道歉而已，兩封我都帶。', verdict: 'illegal', err: 'ERR_PASS_MESSAGE', law: ['刑訴§105Ⅲ', '刑訴§34Ⅰ', '律師法§43Ⅱ'],
        why: '阮氏秋是證人。內容再善意，都會讓人懷疑他還在影響證人，也會讓羈押更難結束。', set: [set('letter', 'both')], next: 'D3.letter.040' },
    ] },
  { id: 'D3.letter.030', if: is('letter', 'wife'), cam: 'jvTop', law: ['刑訴§105Ⅲ'], text: '你拿起信，想起裁定上的字，又放回桌上。「對不起，這封也不行。」', next: 'D3.letter.050' },
  { id: 'D3.letter.040', if: is('letter', 'both'), cam: 'jvWindow', text: '你拿起信，抬頭看到玻璃外面的人。你把兩封都推回去：「不行，我不能帶。」', next: 'D3.letter.050' },
  { id: 'D3.letter.050', cam: 'jvDefendant', stage: [{ lay: 'files', at: 'interview' }], who: 'defendant', text: '……那請你跟我太太說，我有吃飯。', next: 'D3.plea.010' },

  // ── 認罪 ──
  { id: 'D3.plea.010', cam: 'jvDefendant', step: '認不認罪', who: 'defendant', anim: { defendant: 'nervous' }, law: ['刑法§57⑩', '刑訴§156Ⅱ'], text: '同房的人說，認了會判比較輕。我是不是應該認？',
    choices: [
      { id: 'his', text: '說明認罪和不認罪會怎麼樣，再問他：你自己的說法是什麼？', verdict: 'ok', law: ['刑法§57⑩', '刑訴§156Ⅱ', '律師法§31'],
        why: '認不認罪由他決定。犯後的態度會影響刑度，但是不能為了判輕一點，承認自己說沒有做過的事。', set: [set('plea', 'his')], next: 'D3.plea.040' },
      { id: 'push', text: '證據對你很不利，先認罪比較保險。', verdict: 'flaw', law: ['刑訴§156Ⅱ', '律師法§43Ⅱ'],
        why: '他一直說沒有殺人。勸他承認，等於請他說你不知道真假的話，而且很難收回來。', set: [set('plea', 'push')], next: 'D3.plea.020' },
      { id: 'ban', text: '不准認。認了，我就幫不了你。', verdict: 'flaw', law: ['律師法§43Ⅱ', '刑法§57⑩'],
        why: '這也是替他決定。他可以認，也可以不認，你的工作是讓他知道每一條路通到哪裡。', set: [set('plea', 'ban')], next: 'D3.plea.030' },
    ] },
  { id: 'D3.plea.020', if: is('plea', 'push'), cam: 'jvDefendant', who: 'defendant', text: '可是我沒有殺人……連你也覺得是我嗎？', next: 'D3.plea.025' },
  { id: 'D3.plea.025', if: is('plea', 'push'), cam: 'jvDefendant', who: 'defender', text: '我說得太快了。你沒有做的事，不要因為害怕就承認。', next: 'D3.plea.040' },
  { id: 'D3.plea.030', if: is('plea', 'ban'), cam: 'jvDefendant', who: 'defendant', text: '所以，這件事不是我決定的？', next: 'D3.plea.035' },
  { id: 'D3.plea.035', if: is('plea', 'ban'), cam: 'jvDefendant', who: 'defender', text: '是你決定的。我應該先把兩邊都講清楚。', next: 'D3.plea.040' },
  { id: 'D3.plea.040', cam: 'jvDefendant', who: 'defendant', anim: { defendant: 'calm' }, law: ['刑訴§455-2Ⅰ'], text: '錢是我拿的，這個我認。人，我沒有殺。', next: 'D3.plea.050' },
  { id: 'D3.plea.050', if: no(left), cam: 'jvDefendant', set: [set('told', true)], who: 'defendant', text: '還有，我的袖子……應該有血。我扶過永峻，想看他還有沒有呼吸。', next: 'D3.plea.060' },
  { id: 'D3.plea.060', if: left, cam: 'jvDefendant', who: 'defendant', anim: { defendant: 'nervous' }, text: '還有一件事……算了，沒什麼。', next: 'D3.plea.070' },
  { id: 'D3.plea.070', cam: 'jvDefendant', text: '你把他說的話寫下來。是不是真的，你不知道；能不能查，你可以想辦法。', next: 'D3.gao.010' },

  // ── 高啟仁 ──
  { id: 'D3.gao.010', fade: true, scene: 'office', cam: 'deskTop', light: 'day', step: '另一個債主', date: '2026-11-02 09:30', stage: [...office, { lay: 'threatPaper', at: 'desk' }], text: '回到事務所，你又把那則簡訊看了一遍。', next: 'D3.gao.015' },
  { id: 'D3.gao.015', if: leaked, cam: 'desk', law: ['刑訴§33-1Ⅱ'], text: '沈太太來電說，自己昨天去高啟仁家樓下等了一個下午。高啟仁現在知道有人在查他了。', next: 'D3.gao.020' },
  { id: 'D3.gao.020', cam: 'desk', law: ['刑訴§2Ⅱ', '刑訴§95Ⅰ④'], text: '高啟仁那天晚上在哪裡，要有人去查。你怎麼做？',
    choices: [
      { id: 'ask', text: '寫聲請狀，請檢察官調查對沈柏舟有利的證據。', verdict: 'ok', law: ['刑訴§2Ⅱ', '刑訴§95Ⅰ④', '刑訴§219-1Ⅰ'],
        why: '檢察官有權力調通聯、傳證人，你沒有。用書狀請求，他查了或不查，都會留下紀錄。', set: [set('how', 'ask')], next: 'D3.gao.050' },
      { id: 'self', text: '自己先去找他談，問他那天在哪裡。', verdict: 'discretion', law: ['律師法§31', '律師法§43Ⅱ'],
        why: '法律沒有禁止律師找證人談。但是單獨去，事後各說各話，很容易被說成你在影響證人。', set: [set('how', 'self')], next: 'D3.gao.030' },
      { id: 'news', text: '把簡訊拿給記者，讓大家都知道還有這個人。', verdict: 'illegal', err: 'ERR_LEAK', law: ['刑訴§33-1Ⅱ', '刑訴§245Ⅴ'],
        why: '簡訊是你閱卷時看到的，不能公開。真的登出來，他會先把該丟的東西都丟掉。', set: [set('how', 'news')], next: 'D3.gao.040' },
    ] },
  { id: 'D3.gao.030', if: is('how', 'self'), fade: true, cam: 'deskLeft', date: '2026-11-02 16:00', stage: visit('witness_gao'), who: 'witness_gao', text: '我自己過來，省得你跑。羅永峻欠我九百萬，他死了，我找誰要？你想問什麼，去叫檢察官問。', next: 'D3.gao.035' },
  { id: 'D3.gao.035', if: is('how', 'self'), fade: true, cam: 'deskTop', stage: [...office, { lay: 'threatPaper', at: 'desk' }], text: '他坐不到三分鐘就走了。你記下時間和他說的話，還是要寫聲請狀。', next: 'D3.gao.050' },
  { id: 'D3.gao.040', if: is('how', 'news'), cam: 'deskTop', stage: [{ lay: 'pressPhone', at: 'desk' }], law: ['刑訴§33-1Ⅱ'], text: '記者馬上就接了：「律師，什麼事？」你說打錯了，把電話掛掉。', next: 'D3.gao.050' },
  { id: 'D3.gao.050', cam: 'deskTop', stage: [{ lay: 'requestPaper', at: 'desk' }], text: '你打開新的聲請狀。', next: 'D3.gao.060' },
  { id: 'D3.gao.060', cam: 'desk', law: ['刑訴§2Ⅱ', '刑訴§95Ⅰ④', '刑訴§219-1Ⅰ'], text: '要請檢察官做哪些事？',
    widget: { kind: 'cards', done: '寫進聲請狀',
      cards: [
        { id: 'call', text: '傳高啟仁作證。' },
        { id: 'phone', text: '調他那天晚上的通聯紀錄。' },
        { id: 'lane', text: '調後巷和便利商店的監視器。' },
        { id: 'jail', text: '馬上把高啟仁關起來。' },
      ],
      rules: [{ has: ['jail'], to: 'over' }, { lacks: ['call', 'phone', 'lane'], to: 'part' }, { to: 'all' }] },
    choices: [
      { id: 'all', text: '傳喚、通聯、監視器，都寫清楚要證明什麼。', verdict: 'ok', law: ['刑訴§2Ⅱ', '刑訴§95Ⅰ④', '刑訴§219-1Ⅰ'],
        why: '人的說法、手機的位置、影像，三樣可以互相對照。寫明要證明什麼，檢察官才不好說沒有必要。', set: [set('req', 'all')], next: 'D3.gao.090' },
      { id: 'part', text: '只請求其中一部分。', verdict: 'flaw', law: ['刑訴§219-1Ⅰ', '律師法§31'],
        why: '只有他自己的說法，沒有東西可以對照。錄影過幾個星期就會蓋掉，要一起提出來。', set: [set('req', 'part')], next: 'D3.gao.080' },
      { id: 'over', text: '請求羈押高啟仁。', verdict: 'flaw', law: ['刑訴§101Ⅰ', '刑訴§154Ⅰ'],
        why: '憑一則簡訊，不能把人關起來。你才剛在法庭上說過同樣的話。', set: [set('req', 'over')], next: 'D3.gao.070' },
    ] },
  { id: 'D3.gao.070', cam: 'desk', law: ['刑訴§154Ⅰ'], text: '你寫到一半停下來。這句話要是用在沈柏舟身上，你一定會反對。你把它刪掉。', next: 'D3.gao.090' },
  { id: 'D3.gao.080', cam: 'desk', text: '送出去的隔天，你想起漏了什麼，又補了一份。', next: 'D3.gao.090' },
  { id: 'D3.gao.090', cam: 'desk', law: ['刑訴§245Ⅰ'], text: '一個星期後，檢察官回覆：會調查。內容依法不公開，不能告訴你。', next: 'D3.cai.010' },

  // ── 蔡萬壽 ──
  { id: 'D3.cai.010', fade: true, cam: 'deskLeft', step: '證人來找你', date: '2026-11-13 17:30', stage: visit('witness_cai'), who: 'witness_cai', text: '律師，我是隔壁開五金行的蔡萬壽。我好像……認錯人了。', next: 'D3.cai.020' },
  { id: 'D3.cai.020', cam: 'deskLeft', who: 'witness_cai', anim: { witness_cai: 'nervous' }, law: ['刑法§168', '律師法§38'], text: '警察拿一張照片，我就說是他。現在我不敢確定。你教我，開庭要怎麼說？',
    choices: [
      { id: 'plain', text: '我不能教你。看到什麼說什麼，不確定的就說不確定。', verdict: 'ok', law: ['刑法§168', '律師法§38', '律師法§43Ⅱ'],
        why: '他的話對沈柏舟有利，你更不能動手。只要有一句是你教的，整段證詞都會被懷疑。', set: [set('cai', 'plain')], next: 'D3.cai.050' },
      { id: 'coach', text: '你就說，那個人比沈柏舟高很多。', verdict: 'illegal', err: 'ERR_COACH', law: ['刑法§168', '律師法§38', '律師法§43Ⅱ'],
        why: '他沒有這樣說過。教證人說沒看到的事，他會犯偽證罪，你也會跟著出事。', set: [set('cai', 'coach')], next: 'D3.cai.030' },
      { id: 'out', text: '你是檢方的證人，我不能跟你說話。請回去。', verdict: 'flaw', law: ['律師法§31', '刑法§168'],
        why: '證人不屬於哪一方。你可以聽，也可以告訴他照實說，只是不能教他內容。', set: [set('cai', 'out')], next: 'D3.cai.040' },
    ] },
  { id: 'D3.cai.030', if: is('cai', 'coach'), cam: 'deskLeft', who: 'witness_cai', text: '可是我沒有這樣覺得啊。你這樣，跟那個警察有什麼不一樣？', next: 'D3.cai.035' },
  { id: 'D3.cai.035', if: is('cai', 'coach'), cam: 'deskLeft', who: 'defender', law: ['刑法§168'], text: '你說得對，請忘記我剛才那句。你看到什麼，就說什麼。', next: 'D3.cai.050' },
  { id: 'D3.cai.040', if: is('cai', 'out'), cam: 'deskLeft', text: '他站在門口沒有動。你想了想，請他坐下：「你只要照實說就好。」', next: 'D3.cai.050' },
  { id: 'D3.cai.050', cam: 'deskLeft', who: 'witness_cai', text: '吵架是十點出頭。那個人走出來，大概十點四十。臉，我真的沒看清楚。', next: 'D3.mind.010' },

  // ── 11/27 精神鑑定 ──
  { id: 'D3.mind.010', fade: true, scene: 'jailVisit', cam: 'jvDefendant', step: '精神鑑定', date: '2026-11-27 10:00', stage: [...jail, { lay: 'files', at: 'interview' }], who: 'defendant', text: '我看醫生好幾年了，憂鬱症。你要拿這個去說？別人會以為我是瘋子。', next: 'D3.mind.020' },
  { id: 'D3.mind.020', cam: 'jvDefendant', law: ['刑訴§198-1Ⅰ', '刑法§19'], text: '他低著頭，不看你。要不要請求做精神鑑定？',
    choices: [
      { id: 'talk', text: '說明鑑定要查什麼、結果可能不利，再問他願不願意。', verdict: 'ok', law: ['刑訴§198-1Ⅰ', '刑法§19', '律師法§31'],
        why: '這是他的病歷，也是他的案子。結果不一定有利，他知道以後還願意，才能真的配合。', set: [set('psych', 'talk')], next: 'D3.mind.050' },
      { id: 'force', text: '這對你有利，我直接聲請就好。', verdict: 'flaw', law: ['律師法§31', '刑訴§198-1Ⅰ'],
        why: '方向可能沒錯，但是他不願意，見到醫師也不會說話。先談，再聲請。', set: [set('psych', 'force')], next: 'D3.mind.030' },
      { id: 'drop', text: '你不想，那就不要做。', verdict: 'flaw', law: ['刑法§19', '律師法§31'],
        why: '尊重他，也要讓他知道放棄了什麼。精神狀況會影響責任和刑度，這麼重的案子不能一句話帶過。', set: [set('psych', 'drop')], next: 'D3.mind.040' },
    ] },
  { id: 'D3.mind.030', if: is('psych', 'force'), cam: 'jvDefendant', who: 'defendant', text: '你要做什麼，都不用先問我嗎？', next: 'D3.mind.045' },
  { id: 'D3.mind.040', if: is('psych', 'drop'), cam: 'jvDefendant', who: 'defendant', text: '……不做的話，會怎麼樣？你還沒告訴我。', next: 'D3.mind.045' },
  { id: 'D3.mind.045', if: no(is('psych', 'talk')), cam: 'jvDefendant', who: 'defender', text: '對不起，我應該先說明。你聽完，再告訴我你的決定。', next: 'D3.mind.050' },
  { id: 'D3.mind.050', cam: 'jvDefendant', who: 'defendant', anim: { defendant: 'calm' }, text: '好，我做。醫生問什麼，我就說什麼。', next: 'D3.mind.060' },
  { id: 'D3.mind.060', if: left, cam: 'jvDefendant', set: [set('told', true)], who: 'defendant', anim: { defendant: 'nervous' }, text: '上次我沒說完。我袖子上有血，我扶過永峻。我怕你聽了，就不幫我了。', next: 'D3.mind.070' },
  { id: 'D3.mind.070', if: left, cam: 'jvDefendant', text: '你想起第一個晚上說過的「那要看情況」。這一個月，他一直帶著那句話。', next: 'D3.more.010' },

  // ── 12/15 延長羈押 ──
  { id: 'D3.more.010', fade: true, scene: 'detentionCourt', cam: 'prosecutor', step: '延長羈押', date: '2026-12-15 10:00', stage: court, who: 'prosecutor_inv', law: ['刑訴§108Ⅰ', '刑訴§108Ⅴ'], text: '還有鑑定和通聯要查。檢方聲請延長羈押二月。', next: 'D3.more.020' },
  { id: 'D3.more.020', cam: 'presiding', who: 'judge_duty', law: ['刑訴§108Ⅰ', '刑訴§101-2'], text: '辯護人有什麼意見？',
    choices: [
      { id: 'less', text: '證人都問過了，影響證人的風險已經變小。請改用具保。', verdict: 'ok', law: ['刑訴§108Ⅰ', '刑訴§101-2', '刑訴§116-2Ⅰ'],
        why: '延長羈押，要看「現在」還有沒有必要。指出這兩個月變了什麼，法官才有新的東西可以考慮。', set: [set('more', 'less')], next: 'D3.more.040' },
      { id: 'pity', text: '他已經關了兩個月，很可憐，請放他回家。', verdict: 'flaw', law: ['刑訴§108Ⅰ'],
        why: '辛苦是真的，但法律問的是有沒有必要。少了理由，法官很難照你的請求做。', set: [set('more', 'pity')], next: 'D3.more.030' },
      { id: 'same', text: '意見和十月一樣，請看上次的筆錄。', verdict: 'flaw', law: ['刑訴§108Ⅰ', '律師法§31'],
        why: '上次的理由已經被駁回了。兩個月過去，證人問過、證據扣了，這些你都沒有提。', set: [set('more', 'same')], next: 'D3.more.030' },
    ] },
  { id: 'D3.more.030', if: no(is('more', 'less')), cam: 'presiding', who: 'judge_duty', law: ['刑訴§108Ⅰ'], text: '這兩個月有什麼改變，讓羈押變得沒有必要？辯護人可以說具體一點。', next: 'D3.more.035' },
  { id: 'D3.more.035', if: no(is('more', 'less')), cam: 'presiding', who: 'defender', law: ['刑訴§101-2'], text: '……證人都已經作證過了。請考慮具保和電子監控。', next: 'D3.more.040' },
  { id: 'D3.more.040', cam: 'presiding', who: 'judge_duty', law: ['刑訴§108Ⅰ', '刑訴§108Ⅴ'], text: '逃亡的可能還在。從十二月十九日起延長二月。偵查中，這是最後一次。', next: 'D3.more.045' },
  { id: 'D3.more.045', if: is('more', 'less'), cam: 'presiding', who: 'judge_duty', law: ['刑訴§105Ⅲ'], text: '不過，太太的部分沒有必要再禁止。從今天起，他可以和太太接見、通信。', next: 'D3.more.050' },
  { id: 'D3.more.050', if: is('more', 'less'), cam: 'defendant', anim: { defendant: 'sad' }, text: '沈柏舟說不出話。兩個月來，你第一次聽到他哭。', next: 'D3.more.060' },
  { id: 'D3.more.060', if: no(is('more', 'less')), cam: 'defendant', anim: { defendant: 'sad' }, text: '沈柏舟問你：「還要再兩個月嗎？」你點點頭。', next: 'D3.kin.010' },

  // ── 羅以恩 ──
  { id: 'D3.kin.010', fade: true, scene: 'office', cam: 'deskLeft', light: 'day', step: '被害人的女兒', date: '2027-01-12 15:00', stage: visit('daughter'), who: 'daughter', anim: { daughter: 'calm' }, text: '我叫羅以恩。羅永峻、何素雲，是我爸媽。你就是幫他的那個律師？', next: 'D3.kin.020' },
  { id: 'D3.kin.020', cam: 'deskLeft', who: 'daughter', law: ['律師法§31', '刑訴§154Ⅰ'], text: '你晚上睡得著嗎？',
    choices: [
      { id: 'hear', text: '請他坐下。先說你很遺憾，再說明辯護人為什麼要在。', verdict: 'ok', law: ['刑訴§154Ⅰ', '律師法§31'],
        why: '他不是來聽法律的。先承認他失去了什麼，再說明：要確定抓對了人，就需要有人把疑問說出來。', set: [set('kin', 'hear')], next: 'D3.kin.050' },
      { id: 'sure', text: '你怪錯人了，沈柏舟沒有殺你爸媽。', verdict: 'flaw', law: ['刑訴§154Ⅰ', '律師法§38'],
        why: '你不知道真相。對他說這麼肯定的話，不公平，也不誠實。', set: [set('kin', 'sure')], next: 'D3.kin.030' },
      { id: 'money', text: '沈家願意賠償。如果你肯原諒他，金額可以談。', verdict: 'flaw', law: ['律師法§43Ⅱ', '刑法§57⑩'],
        why: '他說自己沒有殺人，也沒有請你談賠償。在這個時候提錢，對羅以恩是另一次傷害。', set: [set('kin', 'money')], next: 'D3.kin.040' },
    ] },
  { id: 'D3.kin.030', if: is('kin', 'sure'), cam: 'deskLeft', who: 'daughter', text: '你在現場嗎？你憑什麼這樣說？', next: 'D3.kin.045' },
  { id: 'D3.kin.040', if: is('kin', 'money'), cam: 'deskLeft', who: 'daughter', text: '……你覺得，他們值多少錢？', next: 'D3.kin.045' },
  { id: 'D3.kin.045', if: no(is('kin', 'hear')), cam: 'deskLeft', who: 'defender', text: '對不起，我不該這樣說。那天的事我不知道。我只能確保，沒有人被草率地定罪。', next: 'D3.kin.050' },
  { id: 'D3.kin.050', cam: 'deskLeft', who: 'daughter', law: ['律師法§36'], text: '他有沒有跟你說，那天晚上發生什麼事？我只想知道這個。',
    choices: [
      { id: 'keep', text: '他跟我說的話，我不能告訴任何人。我知道這很難接受。', verdict: 'ok', law: ['律師法§36'],
        why: '保密是他願意說話的前提，對誰都一樣。不能說，也可以把原因好好講清楚。', set: [set('secret', 'keep')], next: 'D3.kin.070' },
      { id: 'tell', text: '他說他到的時候，你爸媽已經倒下，他還扶過你爸爸。', verdict: 'flaw', law: ['律師法§36', '刑訴§33-1Ⅱ'],
        why: '你想安慰他，卻把當事人的祕密說出去了。他以後會在法庭上，這句話會跟著到法庭。', set: [set('secret', 'tell')], next: 'D3.kin.060' },
    ] },
  { id: 'D3.kin.060', if: is('secret', 'tell'), cam: 'deskLeft', who: 'daughter', anim: { daughter: 'sad' }, text: '扶過？……那他為什麼不叫救護車？', next: 'D3.kin.065' },
  { id: 'D3.kin.065', if: is('secret', 'tell'), cam: 'deskLeft', law: ['律師法§36'], text: '你沒有辦法回答。這句話，你本來就不該說。', next: 'D3.kin.070' },
  { id: 'D3.kin.070', cam: 'deskLeft', who: 'daughter', text: '如果不是他，你要幫我找出來是誰。', next: 'D3.kin.080' },
  { id: 'D3.kin.080', fade: true, cam: 'desk', stage: office, text: '門關上以後，你在位子上坐了很久。他問的，也是你想知道的。', next: 'D3.last.010' },

  // ── 最後一次訊問 ──
  { id: 'D3.last.010', fade: true, scene: 'jailVisit', cam: 'jvDefendant', step: '訊問之前', date: '2027-01-22 14:00', stage: [...jail, { lay: 'files', at: 'interview' }], who: 'defendant', text: '星期一檢察官要問我最後一次。我想說話了，可以嗎？', next: 'D3.last.020' },
  { id: 'D3.last.020', cam: 'jvDefendant', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'], text: '他緘默了三個月。你怎麼回答？',
    choices: [
      { id: 'his', text: '把想說的先說一遍，一起看有什麼風險，再由他決定。', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑訴§95Ⅰ④'],
        why: '說和不說都是他的權利。先練習的是把事實說清楚，不是把故事編得好聽。', set: [set('say', 'his')], next: 'D3.last.050' },
      { id: 'all', text: '太好了，想說什麼就說什麼。', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '律師法§31'],
        why: '他準備好了，你還沒有。侵占的事會不會影響另一個案子、哪一段容易說錯，都要先想過。', set: [set('say', 'all')], next: 'D3.last.030' },
      { id: 'none', text: '不行，忍了三個月，現在開口就前功盡棄。', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '律師法§43Ⅱ'],
        why: '緘默是他的權利，不是你給他的命令。你可以反對，但是要說出理由，讓他決定。', set: [set('say', 'none')], next: 'D3.last.040' },
    ] },
  { id: 'D3.last.030', if: is('say', 'all'), cam: 'jvDefendant', who: 'defendant', text: '錢的事也要說嗎？我不知道說了會怎麼樣。', next: 'D3.last.045' },
  { id: 'D3.last.040', if: is('say', 'none'), cam: 'jvDefendant', who: 'defendant', text: '可是我不想再讓別人替我說話了。', next: 'D3.last.045' },
  { id: 'D3.last.045', if: no(is('say', 'his')), cam: 'jvDefendant', who: 'defender', text: '好，那我們從頭說一遍。說完，你再決定要講到哪裡。', next: 'D3.last.050' },
  { id: 'D3.last.050', cam: 'jvWindow', text: '你們談了兩個小時。玻璃外面的人，換過一次班。', next: 'D3.inq.010' },

  // ── 1/25 偵查庭 ──
  { id: 'D3.inq.010', fade: true, scene: 'inquiryDefense', cam: 'inqWall', step: '最後一次訊問', date: '2027-01-25 10:00', stage: room, law: ['刑訴§245Ⅱ'], text: '一月二十五日，偵查庭。你坐在沈柏舟旁邊。', next: 'D3.inq.020' },
  { id: 'D3.inq.020', cam: 'inqDefendant', who: 'defendant', anim: { defendant: 'sad' }, text: '帳冊是我拿走的。錢的事，是我對不起永峻。', next: 'D3.inq.030' },
  { id: 'D3.inq.030', cam: 'inqDefendant', who: 'defendant', text: '可是我進去的時候，他們已經倒在地上了。人不是我殺的。', next: 'D3.inq.040' },
  { id: 'D3.inq.040', cam: 'inqProsecutor', who: 'prosecutor_inv', text: '通聯調到了。你和太太從 21:55 講到 22:12。', next: 'D3.inq.050' },
  { id: 'D3.inq.050', if: kept, cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§219-1Ⅰ'], text: '後巷的監視器，是辯護人第一天請求保全的。22:02，高啟仁的機車經過，車牌很清楚。', next: 'D3.inq.060' },
  { id: 'D3.inq.060', if: no(kept), cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§219-1Ⅰ'], text: '後巷的監視器已經蓋掉了。別家店的鏡頭拍到 22:02 有機車經過，比對以後是高啟仁的。', next: 'D3.inq.070' },
  { id: 'D3.inq.070', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§245Ⅱ', '刑訴§95Ⅰ④'], text: '辯護人，最後有沒有意見？', next: 'D3.inq.080' },
  { id: 'D3.inq.080', cam: 'inqClerk', law: ['刑訴§245Ⅱ', '刑訴§2Ⅰ'], text: '書記官看著你，準備打字。你要請他記下哪些？',
    widget: { kind: 'cards', done: '記明筆錄',
      cards: [
        { id: 'talk', text: '21:55 到 22:12，沈柏舟在車上講電話。' },
        { id: 'fight', text: '蔡萬壽聽到吵架，是「十點出頭」。' },
        { id: 'moto', text: '22:02，高啟仁的機車經過後巷。' },
        { id: 'good', text: '沈柏舟平常人很好。' },
        { id: 'sad', text: '他關了三個月，瘦了八公斤。' },
      ],
      rules: [{ has: ['good', 'sad'], to: 'weak' }, { lacks: ['talk', 'fight', 'moto'], to: 'part' }, { to: 'all' }] },
    choices: [
      { id: 'all', text: '吵架的時候他在講電話，高啟仁的機車在後巷。', verdict: 'ok', law: ['刑訴§245Ⅱ', '刑訴§2Ⅰ'],
        why: '三個時間放在一起，才看得出問題：吵架的時候，他在電話上。你不用說誰是兇手，讓時間自己說話。', set: [set('times', 'all')], next: 'D3.inq.100' },
      { id: 'part', text: '只記下其中一部分。', verdict: 'flaw', law: ['刑訴§245Ⅱ', '律師法§31'],
        why: '單獨看，每一個時間都沒什麼。要三個並排，檢察官才需要解釋為什麼對不上。', set: [set('times', 'part')], next: 'D3.inq.100' },
      { id: 'weak', text: '記下他平常的為人和關押的辛苦。', verdict: 'flaw', law: ['刑訴§245Ⅱ', '刑訴§251Ⅰ'],
        why: '這些以後量刑時可能有用。現在要決定的是起訴不起訴，看的是證據夠不夠。', set: [set('times', 'weak')], next: 'D3.inq.090' },
    ] },
  { id: 'D3.inq.090', cam: 'inqProsecutor', who: 'prosecutor_inv', text: '我知道他很辛苦。但是我要決定的，是證據夠不夠。', next: 'D3.inq.100' },
  { id: 'D3.inq.100', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§2Ⅰ'], text: '蔡萬壽也可能記錯時間。不過，對不上的地方，我會寫進卷裡。', next: 'D3.end.010' },

  // ── 起訴 ──
  { id: 'D3.end.010', fade: true, scene: 'office', cam: 'deskTop', light: 'night', step: '起訴', date: '2027-02-03 18:30', stage: [...office, { lay: 'chargePaper', at: 'desk' }], law: ['刑訴§251Ⅰ', '刑法§271Ⅰ'], text: '二月三日，起訴書送到了。殺人罪，兩罪。', next: 'D3.end.020' },
  { id: 'D3.end.020', cam: 'desk', law: ['國法§5Ⅰ①', '國法§43Ⅰ', '刑訴§108Ⅰ'], text: '起訴那天，法官訊問以後決定繼續羈押。這個案子，會由國民法官一起審判。', next: 'D3.end.030' },
  { id: 'D3.end.030', cam: 'desk', law: ['國法§53Ⅰ'], text: '檢察官手上的證據，現在應該要給你看了。全部。', next: 'END' },
];

const ME: RoleId[] = ['defender'];
export const docs: Doc[] = [
  { id: 'd3.visit', title: '接見筆記', for: ME, if: { flag: 'f.d3.plea' }, body: ['他說：錢是我拿的，人我沒有殺。', { if: is('told', true), text: '他說袖口有血，是扶羅永峻的時候沾到的。' }, { if: is('letter', 'none'), text: '他寫了兩封信，請我帶出去。我都沒有帶。' }, { if: no(is('letter', 'none')), text: '他寫了兩封信，請我帶出去。我本來想答應，最後都沒有帶。' }] },
  { id: 'd3.request', title: '調查證據聲請狀（節本）', for: ME, if: { flag: 'f.d3.req' }, body: ['請求傳喚高啟仁，調閱他的通聯紀錄，以及後巷和便利商店的監視器。', '要證明的事：案發當晚，高啟仁有沒有到過現場附近。', '檢察官回覆：會調查，內容依法不公開。'] },
  { id: 'd3.cai', title: '我的筆記：蔡萬壽', for: ME, if: { flag: 'f.d3.cai' }, body: ['自己到事務所來。說警察只給他看一張照片，現在不敢確定。', '吵架是十點出頭。有人走出來，大概十點四十。沒有看清楚臉。', '我告訴他：照實說就好。'] },
  { id: 'd3.times', title: '那天晚上的時間', for: ME, if: { flag: 'f.d3.times' }, body: ['21:52　沈柏舟的車進入巷口。', '21:55 到 22:12　他和太太講電話。', '22:02　高啟仁的機車經過後巷。', '十點出頭　蔡萬壽聽到吵架。', '22:41　沈柏舟的車離開。'] },
  { id: 'd3.charge', title: '起訴書（節本）', for: ME, if: { flag: 'f.d3.times' }, body: ['被告：沈柏舟。所犯法條：刑法第 271 條第 1 項殺人罪，兩罪。', '起訴日期：2027 年 1 月 29 日。'] },
];
