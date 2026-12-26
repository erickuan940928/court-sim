// 檢察官線　第二章：二十四小時。玩家是偵查檢察官顧衡之。時間表和法官線第一章（j1.ts）一樣，這次換成自己在算。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C18，法律依據見 docs/LAW.md L2、L4。
//
// 旗標（都在 f.a2，後面的章節會用）：
//   e5     'aside' | 'use' | 'hide'      律師到場前的警詢筆錄怎麼處理        ask    'rest' | 'now' | 'push'   什麼時候訊問
//   claim  'note' | 'skip'               「到的時候已經倒在地上」有沒有記下來   bruise 'open' | 'fight'          傷勢怎麼寫
//   decide 'detain' | 'bail' | 'free'    訊問之後的決定                        late   認為逾時幾次
//   cite   聲請書引用了什麼               seal   'part' | 'all' | 'none'       哪些卷證另外分卷
//   plead  法庭上說的理由                 insist 有沒有堅持用警詢筆錄
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';

export const chapter: Chapter = {
  id: 'A2', title: '第二章　二十四小時', order: 2, line: 'prosecutor', after: 'A1', me: 'prosecutor_inv',
  brief: '你是偵查檢察官。人已經帶到，時間開始倒數。訊問、算時間、決定要不要聲請羈押，再到法庭上說明。',
  start: 'A2.paper.010', date: '2026-10-17 23:50', audience: 0,
  cast: { police_jiang: 'deskLeft' }, titles: { police_jiang: '偵查佐', prosecutor_inv: '檢察官', defender: '辯護人' },
  init: [{ set: ['role', 'prosecutor.inv'] }, { set: ['f.a1', { first: 'look', shoe: 'keep', dna: 'all', kinTold: 'explain', interp: true, ruan: 'sworn', message: 'agree', phone: 'limit', kin: 'cut', car: true, issued: true, how: 'warrant', rights: true, coat: 'warrant' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.a2.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.a2.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...conds: Cond[]): Cond => ({ all: conds });
const pushed: Cond = { flag: 'f.a1.pushed' }, told: Cond = { flag: 'f.a1.rights' };
/** 車上的外套不是依搜索票拿到的 */
const coat: Cond = no({ eq: ['f.a1.coat', 'warrant'] });

const room: StageCue[] = [{ clear: true }, { put: 'clerk_inv', seat: 'inqClerk' }, { put: 'defendant', seat: 'inqDefendant' }, { put: 'defender', seat: 'inqDefender' }, { put: 'bailiff', seat: 'inqBailiff' }];
const office: StageCue[] = [{ clear: true }, { put: 'clerk_inv', seat: 'deskRight' }];
const court: StageCue[] = [{ clear: true }, { put: 'judge_duty', seat: 'presiding' }, { put: 'clerk', seat: 'clerk' }, { put: 'prosecutor_inv', seat: 'prosecutor' }, { put: 'defender', seat: 'defender' }, { put: 'defendant', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }];

export const nodes: Node[] = [
  // ── 警詢筆錄 ──
  { id: 'A2.paper.010', scene: 'office', cam: 'deskLeft', light: 'night', step: '警詢筆錄', date: '2026-10-17 23:50', stage: [{ hold: 'paper', who: 'police_jiang' }], text: '快十二點了。江子睿從分局趕過來，手上拿著一份筆錄。', next: 'A2.paper.020' },
  { id: 'A2.paper.020', cam: 'deskLeft', who: 'police_jiang', text: '檢座，沈柏舟開口了！你看這一句：「後來我有動手。」', next: 'A2.paper.030' },
  { id: 'A2.paper.030', cam: 'deskTop', stage: [{ hold: null, who: 'police_jiang' }, { lay: 'statement', at: 'desk' }], text: '你先看時間。開始詢問：22:40。停止詢問：23:25。', next: 'A2.paper.040' },
  { id: 'A2.paper.040', cam: 'deskLeft', who: 'police_jiang', anim: { police_jiang: 'nervous' }, text: '律師十一點二十五分才到。她一來，就叫我們停了。', next: 'A2.paper.050' },
  { id: 'A2.paper.050', if: pushed, cam: 'deskLeft', who: 'police_jiang', text: '是檢座說的，趁律師還沒到，先問出東西來。', next: 'A2.paper.052' },
  { id: 'A2.paper.052', if: told, cam: 'deskLeft', who: 'prosecutor_inv', law: ['憲判8'], text: '我交代過，他要律師，就等律師到了再問。', next: 'A2.paper.054' },
  { id: 'A2.paper.054', if: told, cam: 'deskLeft', who: 'police_jiang', text: '等了一個多小時……他自己先開口的，我就順著問下去了。', next: 'A2.paper.056' },
  { id: 'A2.paper.056', if: both(no(told), no(pushed)), cam: 'deskLeft', who: 'police_jiang', text: '你那時候只說注意安全。我以為可以先問。', next: 'A2.paper.060' },
  { id: 'A2.paper.060', cam: 'deskTop', law: ['刑訴§100-3Ⅰ', '刑訴§158-2Ⅰ'], text: '夜裡，律師還沒到，問出來的一句話。這份筆錄，你要怎麼處理？',
    choices: [
      { id: 'aside', text: '不拿來用。把經過寫清楚，附在卷裡，之後重新訊問。', verdict: 'ok', law: ['刑訴§158-2Ⅰ', '刑訴§100-3Ⅰ', '憲判8'],
        why: '這樣取得的陳述，原則上不能當證據。經過照實留在卷裡，重新訊問時有律師在場，才站得住。', set: [set('e5', 'aside')], next: 'A2.paper.070' },
      { id: 'use', text: '這句話很關鍵，放在卷宗的第一頁。', verdict: 'flaw', law: ['刑訴§158-2Ⅰ', '憲判8'],
        why: '話很有力，取得的方式卻違法。拿它當主要的依據，到了法庭，整份聲請都會被質疑。', set: [set('e5', 'use')], next: 'A2.paper.080' },
      { id: 'hide', text: '把這份筆錄抽掉，當作沒有問過。', verdict: 'illegal', err: 'ERR_HIDE_EVIDENCE', law: ['刑法§138', '刑訴§2Ⅰ'],
        why: '筆錄是公務員職務上掌管的文書，隱匿、銷毀都是犯罪。警方做錯的事，也要讓法院看得到。', set: [set('e5', 'hide')], next: 'A2.paper.090' },
    ] },
  { id: 'A2.paper.070', if: is('e5', 'aside'), cam: 'deskLeft', who: 'police_jiang', text: '……好。幾點開始問、律師幾點到、為什麼沒有等，我寫一份報告給你。', next: 'A2.ask.005' },
  { id: 'A2.paper.080', if: is('e5', 'use'), cam: 'deskLeft', who: 'police_jiang', text: '我就說嘛，這樣就破案了。', next: 'A2.ask.005' },
  { id: 'A2.paper.090', if: is('e5', 'hide'), cam: 'deskLeft', who: 'police_jiang', text: '檢座，錄音錄影都在，律師也看到了。這個不能抽掉。', next: 'A2.paper.095' },
  { id: 'A2.paper.095', if: is('e5', 'hide'), cam: 'deskTop', text: '你把筆錄放回卷裡。剛才那個念頭，你自己也嚇了一跳。', next: 'A2.ask.005' },

  // ── 什麼時候訊問 ──
  { id: 'A2.ask.005', fade: true, scene: 'inquiry', cam: 'inqWall', step: '偵查庭', date: '2026-10-18 00:50', stage: room, text: '地檢署的偵查庭。書記官姜以澄已經坐好了，旁邊的椅子是你的。', next: 'A2.ask.010' },
  { id: 'A2.ask.010', cam: 'inquiry', law: ['刑訴§100-1Ⅰ', '刑訴§245Ⅰ'], text: '沈柏舟坐在你的對面，牆上的攝影機亮著紅燈。', next: 'A2.ask.020' },
  { id: 'A2.ask.020', cam: 'inqDefender', who: 'defender', law: ['刑訴§98'], text: '檢察官，我是辯護人溫若瑾。他從昨天早上到現在，都沒有睡。',
    choices: [
      { id: 'rest', text: '先讓他休息，早上八點半再開始訊問。', verdict: 'ok', law: ['刑訴§98'],
        why: '不能疲勞訊問。人睡過了，說的話才可靠。這段時間要計入二十四小時，但是還來得及。', set: [set('ask', 'rest')], next: 'A2.ask.030' },
      { id: 'now', text: '先問他身體可不可以、願不願意，只問最重要的。', verdict: 'discretion', law: ['刑訴§98', '刑訴§93Ⅰ'],
        why: '法律要求即時訊問，夜間不得詢問的限制也只針對警察。不過要顧到他的狀況，並且記在筆錄裡。', set: [set('ask', 'now')], next: 'A2.ask.040' },
      { id: 'push', text: '我們只有二十四小時，不管累不累，現在就問。', verdict: 'illegal', err: 'ERR_COERCION', law: ['刑訴§98', '刑訴§156Ⅰ'],
        why: '明知道他沒有睡還硬要問，就是疲勞訊問。這樣取得的自白，不能當證據。', set: [set('ask', 'push')], next: 'A2.ask.050' },
    ] },
  { id: 'A2.ask.030', if: is('ask', 'rest'), fade: true, cam: 'inquiry', date: '2026-10-18 08:30', text: '早上八點半。沈柏舟睡了幾個小時，大家又坐回原來的位子。', next: 'A2.ask.100' },
  { id: 'A2.ask.040', if: is('ask', 'now'), fade: true, cam: 'inqDefendant', date: '2026-10-18 02:00', who: 'defendant', text: '……可以。問完，我想睡一下。', next: 'A2.ask.100' },
  { id: 'A2.ask.050', if: is('ask', 'push'), cam: 'inqDefender', who: 'defender', law: ['刑訴§245Ⅱ', '刑訴§41Ⅲ'], text: '請書記官記下來：檢察官知道他沒有睡，還是要現在問。', next: 'A2.ask.055' },
  { id: 'A2.ask.055', if: is('ask', 'push'), cam: 'inqClerk', who: 'clerk_inv', text: '檢察官，這句話要記。……要不要讓他先休息？', next: 'A2.ask.057' },
  { id: 'A2.ask.057', if: is('ask', 'push'), fade: true, cam: 'inquiry', date: '2026-10-18 08:30', text: '你讓他去睡。早上八點半，重新開始。那句話，還是留在筆錄上。', next: 'A2.ask.100' },

  // ── 訊問 ──
  { id: 'A2.ask.100', cam: 'inqDefendant', step: '訊問', law: ['刑訴§95Ⅰ'], text: '訊問之前，你要告知沈柏舟哪些事？',
    widget: { kind: 'cards', done: '告知完畢',
      cards: [
        { id: 'crime', text: '你涉嫌殺人罪，兩罪。' },
        { id: 'silent', text: '你可以保持緘默，不必違背自己的意思陳述。' },
        { id: 'lighter', text: '你現在承認，之後可以判輕一點。' },
        { id: 'counsel', text: '你可以選任辯護人。符合資格的，可以請求法律扶助。' },
        { id: 'evidence', text: '你可以請求調查對你有利的證據。' },
      ],
      rules: [{ has: ['lighter'], to: 'lure' }, { lacks: ['crime', 'silent', 'counsel', 'evidence'], to: 'missing' }, { to: 'all' }] },
    choices: [
      { id: 'all', text: '四項權利都告知。', verdict: 'ok', law: ['刑訴§95Ⅰ'],
        why: '訊問前要告知四項：涉嫌的罪名、可以保持緘默、可以選任辯護人、可以請求調查有利的證據。', next: 'A2.ask.110' },
      { id: 'missing', text: '只告知了一部分權利。', verdict: 'flaw', law: ['刑訴§95Ⅰ'],
        why: '四項都要告知：罪名、緘默權、選任辯護人、請求調查有利的證據。警詢時告知過，也要再說一次。', next: 'A2.ask.110' },
      { id: 'lure', text: '告訴他現在承認可以判輕一點。', verdict: 'flaw', law: ['刑訴§98', '刑訴§156Ⅰ'],
        why: '判多重由法院決定，你不能拿來交換。用這個讓他承認，會變成利誘。', next: 'A2.ask.105' },
    ] },
  { id: 'A2.ask.105', cam: 'inqDefender', who: 'defender', law: ['刑訴§98'], text: '檢察官，量刑不是您能承諾的。請不要這樣說。', next: 'A2.ask.110' },
  { id: 'A2.ask.110', cam: 'inqDefendant', who: 'defendant', anim: { defendant: 'nervous' }, law: ['刑訴§95Ⅰ②'], text: '……我保持緘默。',
    choices: [
      { id: 'fair', text: '這是你的權利。我還是會問，你可以不回答。', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '他可以不說，你也可以繼續問。每一題都讓他有機會說明，不說也不能當成不利的證據。', next: 'A2.ask.130' },
      { id: 'guilt', text: '不說話，別人就會覺得是你做的。', verdict: 'flaw', law: ['刑訴§156Ⅳ', '刑訴§98'],
        why: '不能因為他不說話就推斷有罪。這樣說，是在逼他放棄緘默。', next: 'A2.ask.120' },
      { id: 'deal', text: '你說清楚，我今天就讓你回家。', verdict: 'illegal', err: 'ERR_COERCION', law: ['刑訴§98', '刑訴§156Ⅰ'],
        why: '用釋放來換他開口，是利誘。就算他說了，也不能當證據。', next: 'A2.ask.125' },
    ] },
  { id: 'A2.ask.120', cam: 'inqDefender', who: 'defender', law: ['刑訴§156Ⅳ'], text: '異議。緘默不能當作有罪的理由，請記明筆錄。', next: 'A2.ask.130' },
  { id: 'A2.ask.125', cam: 'inqDefender', who: 'defender', law: ['刑訴§98'], text: '檢察官，您剛才說的是利誘。錄影都錄下來了。', next: 'A2.ask.130' },
  { id: 'A2.ask.130', cam: 'inqDefendant', who: 'prosecutor_inv', text: '你訂了今天早上飛馬尼拉的機票，還用同事的名字住旅館。為什麼？', next: 'A2.ask.135' },
  { id: 'A2.ask.135', cam: 'inqDefendant', text: '他沒有回答。', next: 'A2.ask.140' },
  { id: 'A2.ask.140', cam: 'inqDefender', who: 'defender', law: ['刑訴§245Ⅱ'], text: '他只請我轉達一句話：他到的時候，兩個人已經倒在地上了。',
    choices: [
      { id: 'note', text: '記下來。也請妳說明，有什麼可以查證。', verdict: 'ok', law: ['刑訴§2Ⅰ', '刑訴§95Ⅰ④', '刑訴§245Ⅱ'],
        why: '辯護人可以在場陳述意見。對他有利的說法，也要記下來，並且去查。', set: [set('claim', 'note')], next: 'A2.ask.150' },
      { id: 'skip', text: '他自己不說，律師說的不用記。', verdict: 'flaw', law: ['刑訴§2Ⅰ', '刑訴§245Ⅱ'],
        why: '辯護人的意見要記明。這句話如果是真的，愈早去查，愈查得到。', set: [set('claim', 'skip')], next: 'A2.ask.145' },
    ] },
  { id: 'A2.ask.145', if: is('claim', 'skip'), cam: 'inqClerk', who: 'clerk_inv', law: ['刑訴§41Ⅲ'], text: '檢察官，辯護人請求記載，我要附記在筆錄上。', next: 'A2.ask.150' },
  { id: 'A2.ask.150', cam: 'inqDefender', who: 'defender', text: '那天晚上，他把車停在巷口，和太太講了十幾分鐘電話。請調通聯紀錄。', next: 'A2.sick.010' },

  // ── 送醫 ──
  { id: 'A2.sick.010', fade: true, cam: 'inqDefendant', step: '突然暈眩', date: '2026-10-18 10:00', who: 'defendant', text: '我……頭很暈。看不太清楚。',
    choices: [
      { id: 'send', text: '馬上送醫。離開和回來的時間，都記下來。', verdict: 'ok', law: ['刑訴§93-1Ⅰ④', '刑訴§98'],
        why: '身體突然出狀況，不能訊問的時間不計入二十四小時。先顧人，也把時間記清楚。', next: 'A2.sick.030' },
      { id: 'sign', text: '先把筆錄看完簽名，再送醫。', verdict: 'flaw', law: ['刑訴§41Ⅱ', '刑訴§98'],
        why: '他看不清楚，怎麼確認筆錄有沒有寫錯？這樣簽的名，以後一定會有爭議。', next: 'A2.sick.020' },
      { id: 'act', text: '每個被告都這樣說，再等一下看看。', verdict: 'flaw', law: ['刑訴§98', '刑訴§93-1Ⅰ④'],
        why: '你不是醫師。真的出事，沒有人擔得起，後面的訊問也會被質疑。', next: 'A2.sick.020' },
    ] },
  { id: 'A2.sick.020', cam: 'inqDefender', who: 'defender', text: '他臉色都白了。請現在就送醫，其他的回來再說。', next: 'A2.sick.030' },
  { id: 'A2.sick.030', fade: true, scene: 'office', cam: 'deskRight', light: 'day', step: '診斷書', date: '2026-10-18 10:50', stage: [...office, { hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', text: '人回來了。醫師說血壓太低，休息過就可以。還有，他右前臂有一塊瘀傷。', next: 'A2.sick.040' },
  { id: 'A2.sick.040', cam: 'deskRight', who: 'clerk_inv', text: '診斷書寫，大概是兩三天內形成的。這個要怎麼記？',
    choices: [
      { id: 'open', text: '拍照附卷。寫看到的樣子，也寫他說是撞到機台。', verdict: 'ok', law: ['刑訴§2Ⅰ', '刑訴§213②'],
        why: '瘀傷可能是打鬥，也可能不是。先把事實和他的說法都留下來，不要替證據下結論。', set: [set('bruise', 'open')], next: 'A2.decide.010' },
      { id: 'fight', text: '寫「和被害人打鬥造成的瘀傷」。', verdict: 'flaw', law: ['刑訴§2Ⅰ'],
        why: '診斷書只說有瘀傷，沒有說怎麼來的。把推測寫成事實，看的人會以為已經查清楚了。', set: [set('bruise', 'fight')], next: 'A2.decide.010' },
    ] },

  // ── 放人，還是聲請羈押 ──
  { id: 'A2.decide.010', fade: true, cam: 'deskRight', step: '決定', date: '2026-10-18 14:00', stage: [{ hold: null, who: 'clerk_inv' }], who: 'clerk_inv', law: ['刑訴§93Ⅱ', '刑訴§93Ⅲ'], text: '下午兩點了。要放人、命他具保，還是聲請羈押？', next: 'A2.clock.010',
    choices: [
      { id: 'detain', text: '聲請羈押。有逃亡的事實，也有影響證人的訊息。', verdict: 'discretion', law: ['刑訴§93Ⅱ', '刑訴§101Ⅰ'],
        why: '要不要聲請由檢察官判斷，准不准由法院決定。關鍵在有沒有具體的事實，不是罪有多重。', set: [set('decide', 'detain')], next: 'A2.clock.010' },
      { id: 'bail', text: '命他具保三百萬元，限制住居。', verdict: 'discretion', law: ['刑訴§93Ⅲ', '刑訴§101Ⅰ'],
        why: '有羈押的原因，但是認為沒有必要，可以改用具保。繳不出來又有必要時，還是可以聲請羈押。', set: [set('decide', 'bail')], next: 'A2.decide.020' },
      { id: 'free', text: '證據還不夠，先放他回去。', verdict: 'flaw', law: ['刑訴§93Ⅲ', '刑訴§101Ⅰ'],
        why: '沒有必要羈押就該放人，這個原則沒有錯。可是機票、假名、訊息都在卷裡，總要說明為什麼不用管。', set: [set('decide', 'free')], next: 'A2.decide.030' },
    ] },
  { id: 'A2.decide.020', if: is('decide', 'bail'), fade: true, cam: 'deskRight', date: '2026-10-18 17:30', who: 'clerk_inv', law: ['刑訴§93Ⅲ', '刑訴§93-1Ⅰ⑦'], text: '他太太說，三百萬元籌不出來。到現在沒有人來辦。', next: 'A2.decide.025' },
  { id: 'A2.decide.025', if: is('decide', 'bail'), cam: 'deskRight', who: 'prosecutor_inv', law: ['刑訴§93Ⅲ'], text: '他訂過機票，也傳過那則訊息。不能具保，就只能聲請羈押。', next: 'A2.clock.010' },
  { id: 'A2.decide.030', if: is('decide', 'free'), cam: 'deskRight', who: 'clerk_inv', text: '檢察官，機票可以再買一張。阮小姐那邊，他也隨時聯絡得到。', next: 'A2.decide.035' },
  { id: 'A2.decide.035', if: is('decide', 'free'), cam: 'deskRight', who: 'prosecutor_inv', law: ['刑訴§101Ⅰ①', '刑訴§101Ⅰ②'], text: '……你說得對。這兩件事，我沒有辦法當作沒看到。準備聲請羈押。', next: 'A2.clock.010' },

  // ── 自己算時間 ──
  { id: 'A2.clock.010', fade: true, cam: 'deskRight', light: 'night', step: '二十四小時', date: '2026-10-18 22:30', who: 'clerk_inv', law: ['刑訴§93Ⅱ', '刑訴§93-1Ⅲ'], text: '從拘提到現在，已經二十五小時又四十五分。有些時間依法不用算，聲請書要寫明。', next: 'A2.clock.100' },
  { id: 'A2.clock.100', cam: 'desk', law: ['刑訴§93Ⅱ', '刑訴§93-1Ⅰ', '刑訴§93-1Ⅱ', '刑訴§34Ⅱ'], text: '預計 22:55 送到法院。哪些時段依法不計入二十四小時？',
    widget: { kind: 'clock',
      rows: [
        { from: '2026-10-17 20:45', to: '2026-10-17 21:00', text: '拘提之後，警方在停車場搜車', off: false },
        { from: '2026-10-17 21:00', to: '2026-10-17 21:25', text: '解送到分局', off: true },
        { from: '2026-10-17 21:25', to: '2026-10-17 21:30', text: '查驗身分、告知權利，他說要請律師', off: false },
        { from: '2026-10-17 21:30', to: '2026-10-17 22:40', text: '等法律扶助律師到場，沒有詢問', off: true },
        { from: '2026-10-17 22:40', to: '2026-10-17 23:25', text: '律師還沒到，警方就開始詢問', off: false },
        { from: '2026-10-17 23:25', to: '2026-10-17 23:30', text: '律師到場，停止詢問', off: false },
        { from: '2026-10-17 23:30', to: '2026-10-18 00:20', text: '律師接見', off: true },
        { from: '2026-10-18 00:20', to: '2026-10-18 00:45', text: '解送到地檢署', off: true },
        { from: '2026-10-18 00:45', to: '2026-10-18 10:00', text: '留在地檢署休息、接受訊問', off: false },
        { from: '2026-10-18 10:00', to: '2026-10-18 10:40', text: '突然暈眩，送醫', off: true },
        { from: '2026-10-18 10:40', to: '2026-10-18 22:55', text: '整理卷證、寫聲請書', off: false },
      ],
      done: { ok: '沒有逾時，寫進聲請書', late: '已經逾時，要放人' },
      to: { right: 'right', late: 'late', over: 'over', under: 'under' } },
    choices: [
      { id: 'right', text: '扣除解送、等律師、律師接見和送醫，共 210 分鐘。', verdict: 'ok', law: ['刑訴§93Ⅱ', '刑訴§93-1Ⅰ', '刑訴§34Ⅱ'],
        why: '計入 22 小時 40 分，沒有逾時。每一段不計入的時間，聲請書都要說明理由。', next: 'A2.clock.200' },
      { id: 'over', text: '算出沒有逾時，但扣了不該扣的時段。', verdict: 'flaw', law: ['刑訴§93-1Ⅰ', '刑訴§93-1Ⅱ'],
        why: '警方已經開始詢問的那 45 分鐘不能扣，整理卷證的時間也不能。寫錯了，法官會懷疑整張時間表。', next: 'A2.clock.200' },
      { id: 'under', text: '算出沒有逾時，但漏扣了幾個時段。', verdict: 'flaw', law: ['刑訴§93-1Ⅰ', '刑訴§34Ⅱ'],
        why: '結論沒有錯，計算不完整。解送、等律師、律師接見和送醫，都可以不計入。', next: 'A2.clock.200' },
      { id: 'late', text: '認為已經逾時，準備放人。', verdict: 'flaw', law: ['刑訴§93-1Ⅰ', '刑訴§34Ⅱ'],
        why: '解送、等律師、律師接見和突發送醫，依法都不計入。正確是 22 小時 40 分，沒有逾時。', set: [{ add: ['f.a2.late', 1] }], next: 'A2.clock.110' },
    ] },
  { id: 'A2.clock.110', branch: [{ if: { gte: ['f.a2.late', 2] }, to: 'A2.clock.130' }], next: 'A2.clock.120' },
  { id: 'A2.clock.120', cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§34Ⅱ', '刑訴§93-1Ⅰ'], text: '檢察官，等一下。律師接見、送醫，還有在路上的時間，不是不用算嗎？', next: 'A2.clock.100' },
  { id: 'A2.clock.130', cam: 'deskRight', who: 'clerk_inv', text: '我重新算過了：扣掉 210 分鐘，計入 22 小時 40 分。沒有逾時。', next: 'A2.clock.200' },
  { id: 'A2.clock.200', cam: 'deskRight', who: 'prosecutor_inv', law: ['刑訴§93-1Ⅲ'], text: '把時間表附在聲請書後面。警方先詢問的那一段，照實寫。', next: 'A2.write.010' },

  // ── 聲請書 ──
  { id: 'A2.write.010', cam: 'desk', step: '聲請書', law: ['刑訴§93Ⅱ', '刑訴§101Ⅰ'], text: '羈押的理由，要寫哪些？',
    widget: { kind: 'cards', done: '就寫這些',
      cards: [
        { id: 'flight', text: '訂了隔天出國的機票，用同事的名字住旅館' },
        { id: 'message', text: '傳訊息要證人說「沒聽到吵架」' },
        { id: 'crime', text: '所犯是最輕本刑十年以上的罪' },
        { id: 'police', text: '警詢時說「後來我有動手」' },
        { id: 'silent', text: '訊問時保持緘默，態度不好' },
        { id: 'news', text: '社會關注，放人會引起民眾不安' },
      ],
      rules: [{ has: ['police'], to: 'police' }, { has: ['silent'], to: 'silent' }, { has: ['news'], to: 'news' }, { lacks: ['flight', 'message'], to: 'thin' }, { to: 'fine' }] },
    choices: [
      { id: 'fine', text: '寫會逃亡、會影響證人的具體事實。', verdict: 'ok', law: ['刑訴§101Ⅰ①', '刑訴§101Ⅰ②'],
        why: '每一個理由都有事實支持。重罪可以寫，但是要和這些事實放在一起。', set: [set('cite', 'fine')], next: 'A2.write.100' },
      { id: 'thin', text: '沒有把具體的事實寫齊。', verdict: 'flaw', law: ['刑訴§101Ⅰ③', '刑訴§93Ⅱ'],
        why: '機票、住宿和訊息，是逃亡和勾串證人最直接的依據。只寫重罪，或只寫一半，都不夠。', set: [set('cite', 'thin')], next: 'A2.write.100' },
      { id: 'police', text: '寫進警詢時的「後來我有動手」。', verdict: 'flaw', law: ['刑訴§158-2Ⅰ', '刑訴§100-3Ⅰ', '憲判8'],
        why: '這句話是律師還沒到的時候問出來的。其他理由本來站得住，加上它反而讓人質疑。', set: [set('cite', 'police')], next: 'A2.write.100' },
      { id: 'silent', text: '寫他保持緘默，態度不好。', verdict: 'flaw', law: ['刑訴§156Ⅳ', '刑訴§95Ⅰ②'],
        why: '緘默是他的權利，不能拿來當作羈押的理由。', set: [set('cite', 'silent')], next: 'A2.write.100' },
      { id: 'news', text: '寫社會關注、民眾不安。', verdict: 'flaw', law: ['刑訴§101Ⅰ'],
        why: '法律列出的羈押原因裡，沒有社會關注這一項。羈押不是拿來安撫大眾的。', set: [set('cite', 'news')], next: 'A2.write.100' },
    ] },
  { id: 'A2.write.100', cam: 'deskTop', stage: [{ lay: 'files', at: 'desk' }], law: ['刑訴§93Ⅱ'], text: '蔡萬壽怕被報復；另外，有人在案發前傳威脅簡訊給羅永峻。這些要讓辯護人看到嗎？',
    choices: [
      { id: 'part', text: '證人的身分和偵查計畫另外分卷。威脅簡訊放在卷裡。', verdict: 'ok', law: ['刑訴§93Ⅱ', '刑訴§2Ⅰ'],
        why: '只有會危害證人或偵查的部分，才能請求限制。對他有利的簡訊，不該藏在另一個袋子裡。', set: [set('seal', 'part')], next: 'A2.write.200' },
      { id: 'all', text: '全部另外分卷，先不要讓辯護人知道。', verdict: 'flaw', law: ['刑訴§93Ⅱ', '刑訴§2Ⅰ'],
        why: '威脅簡訊對沈柏舟有利，不會危害誰。把它一起藏起來，等於不讓對方知道還有別的可能。', set: [set('seal', 'all')], next: 'A2.write.200' },
      { id: 'none', text: '都放在卷裡，不另外分卷。', verdict: 'discretion', law: ['刑訴§93Ⅱ', '刑訴§33-1Ⅱ'],
        why: '要不要請求限制，看危險有沒有事實根據。不分卷，所有證據都可以當作羈押的依據，但是證人的安全要另外安排。', set: [set('seal', 'none')], next: 'A2.write.200' },
    ] },
  { id: 'A2.write.200', cam: 'deskTop', date: '2026-10-18 22:55', stage: [{ lay: 'detainPaper', at: 'desk' }], law: ['刑訴§93Ⅱ'], text: '晚上十點五十五分，聲請書送到法院。接下來，換你到法官面前說明。', next: 'A2.court.010' },

  // ── 羈押審查庭 ──
  { id: 'A2.court.010', fade: true, scene: 'detentionCourt', cam: 'room', step: '羈押審查', date: '2026-10-18 23:10', stage: [...court, { all: 'stand' }], text: '羈押審查庭。這次，你在檢察官的位子上。法檯上是值班法官賀文琳。', next: 'A2.court.020' },
  { id: 'A2.court.020', cam: 'defender', stage: [{ all: 'sit' }], who: 'defender', law: ['刑訴§93Ⅴ', '刑訴§93Ⅵ'], text: '已經過了十一點。被告這兩天幾乎沒睡，請求明天白天再訊問。',
    choices: [
      { id: 'agree', text: '檢方沒有意見。讓他休息，明天再訊問。', verdict: 'ok', law: ['刑訴§93Ⅴ', '刑訴§93Ⅵ'],
        why: '午後十一點以後可以請求改到白天，法院沒有正當理由不能拒絕。同意也不會讓你的聲請變弱。', set: [set('night', 'agree')], next: 'A2.court.040' },
      { id: 'oppose', text: '案情重大，請求今晚就訊問完。', verdict: 'flaw', law: ['刑訴§93Ⅴ', '刑訴§93Ⅵ'],
        why: '案情重大，不是深夜訊問的正當理由。法官如果聽了你的，裁定反而可能被撤銷。', set: [set('night', 'oppose')], next: 'A2.court.030' },
    ] },
  { id: 'A2.court.030', if: is('night', 'oppose'), cam: 'presiding', who: 'judge_duty', law: ['刑訴§93Ⅴ'], text: '檢察官，案情重大不是拒絕的理由。', next: 'A2.court.040' },
  { id: 'A2.court.040', cam: 'presiding', who: 'judge_duty', law: ['刑訴§93Ⅴ', '刑訴§33-1Ⅰ'], text: '改到明天上午九點半。辯護人可以先閱卷。', next: 'A2.court.050' },
  { id: 'A2.court.050', fade: true, cam: 'presiding', date: '2026-10-19 10:40', who: 'judge_duty', law: ['刑訴§101Ⅱ'], text: '辯護人看完卷了。請檢察官說明，為什麼一定要羈押。',
    choices: [
      { id: 'facts', text: '機票、假名住宿、那則訊息，一項一項說明。', verdict: 'ok', law: ['刑訴§101Ⅰ①', '刑訴§101Ⅰ②', '刑訴§101Ⅱ'],
        why: '羈押要有具體的事實。把每一件事和逃亡、勾串證人連起來，法官才能判斷。', set: [set('plead', 'facts')], next: 'A2.court.060' },
      { id: 'heavy', text: '兩條人命，這麼重的罪，當然要羈押。', verdict: 'flaw', law: ['刑訴§101Ⅰ③'],
        why: '重罪本身不夠，還要有相當理由認為他會逃亡、滅證或勾串證人。', set: [set('plead', 'heavy')], next: 'A2.court.055' },
      { id: 'police', text: '他在警察局已經承認動手了。', verdict: 'flaw', law: ['刑訴§158-2Ⅰ', '憲判8'],
        why: '那句話是律師還沒到的時候問出來的。在法庭上引用它，只會讓法官先問你程序。', set: [set('plead', 'police'), set('insist', true)], next: 'A2.court.055' },
    ] },
  { id: 'A2.court.055', if: is('plead', 'heavy'), cam: 'presiding', who: 'judge_duty', law: ['刑訴§101Ⅰ③'], text: '罪很重，我知道。我要聽的是，你憑什麼認為他會逃。', next: 'A2.court.057' },
  { id: 'A2.court.057', if: is('plead', 'police'), cam: 'presiding', who: 'judge_duty', law: ['刑訴§100-3Ⅰ'], text: '筆錄上寫，那時候律師還沒有到。這一句我先不看，請說別的理由。', next: 'A2.court.060' },
  { id: 'A2.court.060', cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§101Ⅰ①', '刑訴§101Ⅰ②'], text: '他訂了隔天出國的機票，用同事的名字住旅館，還傳訊息要證人說沒聽到吵架。', next: 'A2.court.070' },
  { id: 'A2.court.070', cam: 'defender', who: 'defender', law: ['刑訴§100-3Ⅰ', '憲判8'], text: '卷裡有一份警詢筆錄，是夜裡、律師到場前問出來的。請不要當作依據。',
    choices: [
      { id: 'yield', text: '同意不拿來當依據。這次聲請，不靠那一句話。', verdict: 'ok', law: ['刑訴§158-2Ⅰ', '刑訴§2Ⅰ'],
        why: '違法取得的陳述，不該拿來用。主動說清楚，法官會更相信你其他的理由。', next: 'A2.court.080' },
      { id: 'court', text: '取得的經過都在卷裡，請法院判斷。', verdict: 'discretion', law: ['刑訴§158-2Ⅰ'],
        why: '沒有隱瞞，由法院判斷也可以。不過檢察官自己的看法是什麼，法官會想知道。', next: 'A2.court.080' },
      { id: 'insist', text: '他是自願說的，當然可以用。', verdict: 'flaw', law: ['刑訴§158-2Ⅰ', '憲判8'],
        why: '他說過要請律師，警方卻沒有等到律師來。要主張可以用，你得先證明不是惡意，而且他是自由陳述。', set: [set('insist', true)], next: 'A2.court.075' },
    ] },
  { id: 'A2.court.075', if: { flag: 'f.a2.insist' }, cam: 'presiding', who: 'judge_duty', text: '這一點，審判的時候會有人仔細問你。今天的裁定，我不會引用它。', next: 'A2.court.080' },
  { id: 'A2.court.080', if: coat, cam: 'defender', who: 'defender', law: ['刑訴§130', '刑訴§128Ⅱ③'], text: '還有那件外套。車子不在搜索票上，警方拿他的鑰匙就打開了。', next: 'A2.court.085' },
  { id: 'A2.court.085', if: coat, cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§158-4'], text: '搜車的經過，檢方會再補充說明。今天的聲請，沒有用到那件外套。', next: 'A2.court.090' },
  { id: 'A2.court.090', cam: 'defender', who: 'defender', law: ['刑訴§101-2', '刑訴§116-2Ⅰ'], text: '他的家和工作都在澄安。請改用具保、限制出境，不要羈押。', next: 'A2.court.100' },
  { id: 'A2.court.100', cam: 'presiding', who: 'judge_duty', law: ['刑訴§101-2'], text: '檢察官，具保和限制出境，為什麼不夠？',
    choices: [
      { id: 'why', text: '假名住宿和那則訊息，都是具保防不住的。', verdict: 'ok', law: ['刑訴§101-2', '刑訴§101Ⅰ②'],
        why: '羈押是最後手段。要說明為什麼比較輕的方式不夠，不能只說有羈押的原因。', next: 'A2.court.110' },
      { id: 'usual', text: '這種案子，一向都是羈押。', verdict: 'flaw', law: ['刑訴§101-2', '刑訴§101Ⅰ'],
        why: '每個案子都要個別判斷。「一向這樣」不是理由。', next: 'A2.court.105' },
      { id: 'leave', text: '沒有意見，請法院決定。', verdict: 'flaw', law: ['刑訴§101-2', '刑訴§101Ⅱ'],
        why: '聲請的人是你。為什麼一定要關他，你有責任說清楚。', next: 'A2.court.105' },
    ] },
  { id: 'A2.court.105', cam: 'presiding', who: 'judge_duty', text: '這不算回答。不過卷裡的訊息和住宿資料，我都看過了。', next: 'A2.court.110' },
  { id: 'A2.court.110', cam: 'defendant', text: '沈柏舟抬起頭，看著法檯。', next: 'A2.court.120' },
  { id: 'A2.court.120', cam: 'presiding', set: [set('ordered', true), { set: ['detention', 'detained'] }], who: 'judge_duty', law: ['刑訴§101Ⅰ', '刑訴§108Ⅰ', '刑訴§105Ⅲ'], text: '有逃亡和勾串證人的具體事實。羈押二月，禁止接見、通信，但辯護人除外。', next: 'A2.court.130' },
  { id: 'A2.court.130', fade: true, cam: 'room', stage: [{ remove: 'defendant' }, { remove: 'bailiff' }], law: ['刑訴§108Ⅴ'], text: '法警帶沈柏舟離開，被告席空了。偵查中的羈押，最多只能再延長一次。', next: 'A2.court.140' },
  { id: 'A2.court.140', cam: 'defender', who: 'defender', text: '檢察官，那通電話的通聯紀錄，請您一定要調。',
    branch: [{ if: is('seal', 'all'), to: 'A2.court.150' }], next: 'A2.court.145' },
  { id: 'A2.court.145', cam: 'defender', who: 'defender', law: ['刑訴§2Ⅰ'], text: '還有那則威脅簡訊。如果不是他，兇手現在還在外面。', next: 'END' },
  { id: 'A2.court.150', cam: 'defender', who: 'defender', law: ['刑訴§2Ⅰ'], text: '簡訊的事，我是從法官口中知道的。您本來打算什麼時候說？', next: 'END' },
];

const ME: RoleId[] = ['prosecutor_inv'];
export const docs: Doc[] = [
  { id: 'a2.police', title: '警詢筆錄：沈柏舟（節本）', for: ME, if: { flag: 'f.a2.e5' }, body: ['2026 年 10 月 17 日 22:40 開始詢問，23:25 停止。', '他表示要請律師，開始詢問時律師還沒有到場。', '「我跟他吵起來，後來我有動手。」', { if: is('e5', 'aside'), text: '附：偵查佐江子睿的報告，說明詢問的經過。檢察官註記：不作為依據。' }] },
  { id: 'a2.ask', title: '訊問筆錄：沈柏舟（節本）', for: ME, if: { flag: 'f.a2.claim' }, body: ['保持緘默。', '辯護人溫若瑾陳述：他到的時候，兩個人已經倒在地上。', '辯護人請求：調閱他和太太的通聯紀錄。', { if: is('ask', 'push'), text: '附記：辯護人表示，檢察官知道被告沒有睡，仍然要立刻訊問。' }] },
  { id: 'a2.doctor', title: '診斷書和傷勢紀錄（節本）', for: ME, if: { flag: 'f.a2.bruise' }, body: ['血壓偏低，休息後恢復。', '右前臂一處瘀傷，大約兩三天內形成。', { if: is('bruise', 'open'), text: '沈柏舟說是工作時撞到機台。成因還沒有查明。' }, { if: is('bruise', 'fight'), text: '檢察官記載：和被害人打鬥造成。' }] },
  { id: 'a2.detain', title: '羈押聲請書（節本）', for: ME, if: { flag: 'f.a2.seal' }, body: ['被告：沈柏舟。所犯法條：刑法第 271 條第 1 項殺人罪，兩罪。', { if: is('cite', 'fine'), text: '理由：訂了隔天出國的機票，用同事的名字住宿；又傳訊息要證人說沒聽到吵架。' }, { if: is('cite', 'police'), text: '理由：包括警詢時所說的「後來我有動手」。' }, { if: is('cite', 'silent'), text: '理由：包括訊問時保持緘默。' }, { if: is('cite', 'news'), text: '理由：包括社會關注、民眾不安。' }, { if: is('cite', 'thin'), text: '理由：所犯是重罪。具體的事實沒有寫齊。' }, '拘提時間：2026 年 10 月 17 日 20:45。附時間表。', { if: is('seal', 'part'), text: '另行分卷：證人的身分、偵查計畫。' }, { if: is('seal', 'all'), text: '另行分卷：證人的身分、偵查計畫、被害人收到的威脅簡訊。' }] },
  { id: 'a2.order', title: '法院裁定（節本）', for: ME, if: { flag: 'f.a2.ordered' }, body: ['沈柏舟羈押二月，並禁止接見、通信，但辯護人除外。', '理由：有逃亡和勾串證人之虞的具體事實，具保和限制出境不足以防止。', { if: { flag: 'f.a2.insist' }, text: '警詢筆錄的取得方式有疑問，本裁定沒有引用。' }] },
];
