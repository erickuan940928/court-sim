// 第二章：起訴與準備程序。玩家是審判長，和第一章的法官是不同的人。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C7，法律依據見 docs/LAW.md L6、L9。
//
// 這一章決定 route（'ordinary' 三位法官審理 | 'citizen' 國民法官一起審判）和 ev.E1～ev.E13.admitted。
// 其他旗標都在 f.j2，標 ★ 的後面章節會用到：
//   box    'return' | 'lock' | 'peek'  起訴時送來的卷證怎麼處理       fixed   起訴書的素行記載刪掉了
//   closed 準備程序不公開            join ★ 羅以恩已經參與訴訟        heard   裁定之前聽過意見
//   want   'keep' | 'drop'  合議庭的結論                             ground  'complex' | 'unfair' | 'admit' | 'media'  准許的理由
//   weigh  'full' | 'short' | 'stray'  裁定有沒有寫清楚審酌           high    'late' | 'upheld' | 'revoked'  高等法院的結果
//   e4 ★   'weighIn' | 'weighOut' | 'legal' | 'flat'  外套怎麼判斷    photo ★ 'soft' | 'raw'  國民法官怎麼看現場照片
//   fang、qiu、gao、friend ★  要不要傳這個人到庭（蔡萬壽一定會到庭）
import type { CardRule, Chapter, Cond, Doc, Effect, Node, RoleId, StageCue, WarrantForm } from '../engine/types';

export const chapter: Chapter = {
  id: 'J2', title: '第二章　準備程序', order: 2, me: 'presiding', after: 'J1',
  brief: '你是審判長。開庭審判之前，決定由誰一起審、哪些證據可以用。',
  start: 'J2.open.010', date: '2027-02-01 10:00', audience: 0,
  cast: { clerk_plain: 'deskLeft' }, titles: { daughter: '被害人的女兒' },
  init: [{ set: ['detention', 'detained'] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.j2.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.j2.' + path, value] });
const has = (path: string): Cond => ({ flag: 'f.j2.' + path });
const no = (path: string): Cond => ({ not: has(path) });
const admit = (value: boolean, ...items: string[]): Effect[] => items.map(e => ({ set: ['ev.' + e + '.admitted', value] as [string, unknown] }));
const ev = (item: string, value: boolean): Cond => ({ eq: ['ev.' + item + '.admitted', value] });
const citizen: Cond = { eq: ['route', 'citizen'] }, ordinary: Cond = { eq: ['route', 'ordinary'] };

// 換場時的人：clear 先請所有人離場，再把這一場的人放好
const clerkRoom: StageCue[] = [{ clear: true }, { put: 'clerk_plain', seat: 'deskLeft' }];
const judgeRoom: StageCue[] = [{ clear: true }, { put: 'judge_a_plain', seat: 'deskLeft' }, { put: 'judge_b_plain', seat: 'deskRight' }];
const court = (audience: number, ...more: StageCue[]): StageCue[] => [{ clear: true }, { audience },
  { put: 'presiding', seat: 'presiding' }, { put: 'judge_a', seat: 'judgeLeft' }, { put: 'judge_b', seat: 'judgeRight' }, { put: 'clerk', seat: 'clerk' }, { put: 'interpreter', seat: 'interpreter' },
  { put: 'prosecutor', seat: 'prosecutor' }, { put: 'defender', seat: 'defender' }, { put: 'defendant', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }, ...more];
const seated: StageCue = { put: 'daughter', seat: 'participant' };

const list: WarrantForm = {
  title: '證據清單（節本）',
  head: [['案由', '殺人'], ['被告', '沈柏舟'], ['聲請人', '檢察官、辯護人']],
  rows: [
    { node: 'J2.rule.110', label: '警詢', ask: '沈柏舟的警詢筆錄。檢方：他承認動手。辯方：違法取得。', mark: { out: '排除', weigh: '准', free: '准' } },
    { node: 'J2.rule.120', label: '外套', ask: '車上扣到的外套。檢方：袖口有羅永峻的血。辯方：違法搜索。', mark: { weighIn: '准', weighOut: '排除', legal: '准', flat: '排除' } },
    { node: 'J2.rule.140', label: '蔡萬壽', ask: '五金行老闆的警詢筆錄。檢方也聲請傳喚他本人。辯方不同意用筆錄。', mark: { call: '只傳本人', both: '筆錄也准' } },
    { node: 'J2.rule.150', label: '解剖', ask: '檢察官選任方靜儀法醫師做的鑑定報告。辯方不同意只看書面。', mark: { call: '傳本人', paper: '只看書面' } },
    { node: 'J2.rule.160', label: '照片', ask: '命案現場的照片，上面有血跡。國民法官也要看。', mark: { soft: '改用線條圖', raw: '放原圖' }, if: citizen },
    { node: 'J2.rule.170', label: '動機', ask: '合夥人互保的保單、五金行的購買紀錄。檢方要證明動機和預謀。', mark: { both: '都准', policy: '只准保單', none: '都駁回' } },
    { node: 'J2.rule.180', label: '精神', ask: '檢察官選任精神科醫師邱彥衡做的鑑定報告。', mark: { call: '傳本人', deny: '駁回' } },
    { node: 'J2.rule.190', label: '高啟仁', ask: '辯方聲請傳喚。他是羅永峻的債主，案發前一天傳過「別怪我」。', mark: { call: '傳喚', deny: '駁回' } },
    { node: 'J2.rule.200', label: '同學', ask: '辯方聲請傳喚被告的國中同學，證明他個性溫和。', mark: { deny: '駁回', call: '傳喚' } },
    { node: 'J2.rule.210', label: '其他', ask: 'DNA 鑑定、監視器、帳冊、訊息、診斷書、通聯紀錄等。雙方都不爭執。', mark: { hear: '准', skip: '免調查' } },
  ],
};

const reasons: CardRule[] = [{ has: ['speed', 'online'], to: 'stray' }, { lacks: ['public', 'burden', 'rights'], to: 'short' }, { to: 'full' }];
const factors: CardRule[] = [{ has: ['media', 'past'], to: 'stray' }, { fewer: [3, ['degree', 'intent', 'harm', 'crime', 'could']], to: 'few' }, { to: 'enough' }];

export const nodes: Node[] = [
  // ── J2-1 收案 ──
  { id: 'J2.open.010', scene: 'office', cam: 'desk', light: 'day', step: '收案', date: '2027-02-01 10:00', set: [{ set: ['role', 'judge.presiding'] }],
    text: '星期一早上，臺灣澄安地方法院。印刷廠命案起訴了，分到你這一庭。你是審判長。', next: 'J2.open.020' },
  { id: 'J2.open.020', cam: 'deskLeft', stage: [{ hold: 'paper', who: 'clerk_plain' }], who: 'clerk_plain', law: ['刑法§271Ⅰ'], text: '審判長，這是起訴書。被告沈柏舟，殺人罪兩罪，人還在押。', next: 'J2.open.030' },
  { id: 'J2.open.030', stage: [{ hold: null, who: 'clerk_plain' }], who: 'clerk_plain', text: '地檢署把偵查卷證也一起送來了。三大箱，就放在外面。', next: 'J2.open.040' },
  { id: 'J2.open.040', cam: 'desk', law: ['國法§5Ⅰ', '國法§43Ⅰ'], text: '這類案件，原則上由國民法官一起審判。三箱卷證，你要怎麼處理？',
    choices: [
      { id: 'return', text: '不看，請檢察官領回去。', verdict: 'ok', law: ['國法§43Ⅰ', '國法細則§83'],
        why: '這類案件起訴時只能送起訴書，不能連卷證一起送。法官要和國民法官一樣，從法庭上的證據開始認識案子。', set: [set('box', 'return')], next: 'J2.open.050' },
      { id: 'lock', text: '先收下來鎖好，暫時不看。', verdict: 'flaw', law: ['國法§43Ⅰ', '國法細則§83'],
        why: '不看是對的，但不能留下來。法院應該通知檢察官取回。', set: [set('box', 'lock')], next: 'J2.open.060' },
      { id: 'peek', text: '先翻一下，比較快進入狀況。', verdict: 'illegal', err: 'ERR_PREJUDGE', law: ['國法§43Ⅰ', '國法細則§83'],
        why: '法院不能看隨起訴書送來的偵查卷證。先看過，就會帶著印象上法庭。', set: [set('box', 'peek')], next: 'J2.open.070' },
    ] },
  { id: 'J2.open.050', cam: 'deskLeft', who: 'clerk_plain', text: '好，我請地檢署今天就來搬回去。', next: 'J2.open.080' },
  { id: 'J2.open.060', cam: 'deskLeft', who: 'clerk_plain', text: '那先鎖進檔案室。不過辯護人知道卷在我們這裡，應該會有意見。', next: 'J2.open.080' },
  { id: 'J2.open.070', cam: 'deskTop', stage: [{ lay: 'statement', at: 'desk' }], text: '你打開第一箱。最上面的警詢筆錄寫著：「後來我有動手。」', next: 'J2.open.075' },
  { id: 'J2.open.075', cam: 'deskLeft', stage: [{ lay: null, at: 'desk' }], who: 'clerk_plain', text: '審判長，這種案子我們不能看卷……辯護人知道了，會說您已經有成見。', next: 'J2.open.080' },
  { id: 'J2.open.080', cam: 'deskLeft', who: 'clerk_plain', text: '還有，被告在押。要不要繼續羈押，也是您決定嗎？', next: 'J2.open.090' },
  { id: 'J2.open.090', cam: 'desk', who: 'presiding', law: ['國法§44Ⅰ'], text: '不是。第一次開庭審判之前，由沒有參與審理的法官決定。', next: 'J2.indict.010' },

  // ── J2-2 起訴書 ──
  { id: 'J2.indict.010', cam: 'deskTop', stage: [{ lay: 'badIndictment', at: 'desk' }], step: '起訴書', text: '你讀起訴書。最後一段寫著：「被告素行不良，曾與人鬥毆。」',
    choices: [
      { id: 'fix', text: '請檢察官說明，並把這句話刪掉。', verdict: 'ok', law: ['國法§43Ⅳ', '國法細則§85Ⅱ③'],
        why: '起訴書不能寫會讓法院產生預斷的內容。以前的素行，不能說明這次是不是他做的。', next: 'J2.indict.020' },
      { id: 'skip', text: '不處理，反正我不會受影響。', verdict: 'flaw', law: ['國法§43Ⅳ', '國法細則§85Ⅱ③'],
        why: '檢察官開庭時要陳述起訴的要旨，國民法官也會聽到。會造成預斷的內容，要在開庭之前處理掉。', next: 'J2.indict.030' },
      { id: 'dismiss', text: '起訴違反規定，直接判決不受理。', verdict: 'flaw', law: ['國法細則§85Ⅰ', '刑訴§273Ⅵ'],
        why: '可以改正的缺失，先請檢察官補正。為了一句話就不受理，處理得太重了。', set: [set('harsh', true)], next: 'J2.indict.100' },
    ] },
  { id: 'J2.indict.020', fade: true, cam: 'deskLeft', stage: [{ hold: 'paper', who: 'clerk_plain' }], date: '2027-02-03 10:00', set: [set('fixed', true)], who: 'clerk_plain', text: '檢察官送來更正後的起訴書，那句話已經刪掉了。', next: 'J2.indict.100' },
  { id: 'J2.indict.030', cam: 'deskLeft', who: 'clerk_plain', text: '好，那起訴書就照這樣送達給被告和辯護人。', next: 'J2.indict.100' },
  { id: 'J2.indict.100', fade: true, cam: 'desk', date: '2027-02-03 14:00', stage: judgeRoom, text: '合議庭的三位法官第一次碰面討論這件案子：你、莊惟中，還有葉沛琪。', next: 'J2.indict.105' },
  { id: 'J2.indict.105', if: has('harsh'), cam: 'deskLeft', who: 'judge_a_plain', set: [set('fixed', true)], text: '不受理太重了。這可以補正，請檢察官把那句話刪掉就好。', next: 'J2.indict.110' },
  { id: 'J2.indict.110', cam: 'deskLeft', who: 'judge_a_plain', law: ['國法§43Ⅰ'], text: '以前我都說，先看卷裡有什麼。這種案子不行，卷不在我們手上。', next: 'J2.indict.120' },
  { id: 'J2.indict.120', cam: 'deskRight', who: 'judge_b_plain', law: ['國法§47Ⅰ'], text: '那就先聽。三月十六日開準備程序，看雙方要爭的是什麼。', next: 'J2.hear.010' },

  // ── J2-3 第一次準備程序 ──
  { id: 'J2.hear.010', fade: true, scene: 'court', cam: 'audience', step: '準備程序', date: '2027-03-16 09:30', stage: court(6), law: ['國法§48Ⅰ'],
    text: '三月十六日，第一次準備程序。旁聽席上來了好幾家媒體的記者。', next: 'J2.hear.020' },
  { id: 'J2.hear.020', cam: 'clerk', who: 'clerk', law: ['國法§50Ⅰ'], text: '審判長，外面還有記者在排隊。今天的準備程序，要公開進行嗎？',
    choices: [
      { id: 'open', text: '公開進行。', verdict: 'ok', law: ['國法§50Ⅰ'],
        why: '準備程序原則上要在公開的法庭進行。記者多，不是關上門的理由。', next: 'J2.hear.030' },
      { id: 'ask', text: '先問雙方的意見，再裁定不公開並說明理由。', verdict: 'discretion', law: ['國法§50Ⅰ③', '法組§87Ⅰ'],
        why: '為了讓程序順利進行，聽過雙方意見之後，可以裁定不公開。有沒有這個必要，由法院判斷。', set: [set('closed', true)], next: 'J2.hear.040' },
      { id: 'shut', text: '請旁聽的人都離開，不用說明。', verdict: 'flaw', law: ['國法§50Ⅰ③', '法組§87Ⅰ'],
        why: '不公開是例外，要先聽取雙方的意見再裁定。審判長也要當庭說明不公開的理由。', set: [set('closed', true)], next: 'J2.hear.060' },
    ] },
  { id: 'J2.hear.030', cam: 'bench', who: 'presiding', law: ['法組§91Ⅰ'], text: '今天公開進行。旁聽的人請保持肅靜，也不要錄音、錄影。', next: 'J2.hear.070' },
  { id: 'J2.hear.040', cam: 'prosecutor', who: 'prosecutor', text: '檢方沒有意見。', next: 'J2.hear.045' },
  { id: 'J2.hear.045', cam: 'defender', who: 'defender', text: '辯方同意。這陣子被告每天都在新聞裡。', next: 'J2.hear.050' },
  { id: 'J2.hear.050', fade: true, cam: 'gallery', stage: [{ audience: 0 }], law: ['國法§50Ⅱ'], text: '你說明理由，裁定今天不公開。旁聽的人陸續離開了。', next: 'J2.hear.070' },
  { id: 'J2.hear.060', fade: true, cam: 'gallery', stage: [{ audience: 0 }], text: '你請旁聽的人離開，沒有說明理由。門外傳來抗議的聲音。', next: 'J2.hear.070' },
  { id: 'J2.hear.070', cam: 'defendant', step: '認罪與否', law: ['刑訴§94', '刑訴§95Ⅰ'], text: '你確認沈柏舟的身分，告知他的權利，然後問到最核心的事。', next: 'J2.hear.080' },
  { id: 'J2.hear.080', cam: 'defendant', who: 'presiding', law: ['國法§47Ⅱ②'], text: '檢察官起訴你殺害羅永峻和何素雲。你承認嗎？', next: 'J2.hear.090' },
  { id: 'J2.hear.090', cam: 'defendant', who: 'defendant', text: '不承認。我進去的時候，他們已經倒在地上了。', next: 'J2.hear.100' },
  { id: 'J2.hear.100', who: 'defendant', anim: { defendant: 'nervous' }, text: '我挪用公司的錢，怕被發現，拿了帳冊就走。沒有報警，是我不對。', next: 'J2.hear.110' },
  { id: 'J2.hear.110', cam: 'defender', who: 'defender', law: ['國法§54Ⅰ①'], text: '他到過現場，也拿走帳冊，這些我們不爭執。人不是他殺的。', next: 'J2.hear.115' },
  { id: 'J2.hear.115', if: is('box', 'peek'), cam: 'defender', who: 'defender', law: ['刑訴§18②'], text: '另外，辯方得知審判長看過偵查卷證。我們保留聲請迴避的權利，請記明筆錄。', next: 'J2.hear.120' },
  { id: 'J2.hear.120', if: no('fixed'), cam: 'defender', who: 'defender', law: ['國法§43Ⅳ'], text: '還有，起訴書寫被告素行不良。這和本案無關，請檢察官刪除。', next: 'J2.hear.125' },
  { id: 'J2.hear.125', if: no('fixed'), cam: 'prosecutor', who: 'prosecutor', set: [set('fixed', true)], text: '檢方同意刪除，會補送更正的起訴書。', next: 'J2.join.010' },

  // ── J2-4 訴訟參與 ──
  { id: 'J2.join.010', fade: true, cam: 'witness', step: '訴訟參與', stage: [{ put: 'daughter', seat: 'witness' }], anim: { defendant: 'calm' },
    text: '羅以恩站到應訊台前。羅永峻和何素雲，是她的父母。', next: 'J2.join.020' },
  { id: 'J2.join.020', cam: 'witness', who: 'daughter', law: ['刑訴§455-38Ⅰ①', '刑訴§455-38Ⅱ'], text: '我不想只坐在後面聽。我想聲請參與訴訟。', next: 'J2.join.030' },
  { id: 'J2.join.030', cam: 'prosecutor', who: 'prosecutor', text: '檢方同意。她是最有理由知道真相的人。', next: 'J2.join.040' },
  { id: 'J2.join.040', cam: 'defender', who: 'defender', law: ['刑訴§455-40Ⅱ'], text: '請依法處理。也請審判長說清楚，她可以做什麼、不可以做什麼。',
    choices: [
      { id: 'allow', text: '准許她參與，並告訴她有哪些權利。', verdict: 'ok', law: ['刑訴§455-38Ⅱ', '刑訴§455-40Ⅱ'],
        why: '被害人死亡時，子女可以聲請參與訴訟。法院徵詢檢察官、被告和辯護人的意見後，認為適當就應該准許。', next: 'J2.join.050' },
      { id: 'cross', text: '准許，並告訴她可以自己詰問證人。', verdict: 'flaw', law: ['刑訴§455-46Ⅰ', '刑訴§455-47'],
        why: '准許沒有錯，權利說錯了。訴訟參與人可以對證據和量刑表示意見，但不能詰問證人。', next: 'J2.join.060' },
      { id: 'deny', text: '駁回，不用說明理由。', verdict: 'flaw', law: ['刑訴§455-40Ⅱ', '刑訴§223'],
        why: '她是死者的女兒，聲請也合法。認為不適當才能駁回，而且要說明為什麼。', next: 'J2.join.070' },
    ] },
  { id: 'J2.join.050', cam: 'witness', who: 'presiding', law: ['刑訴§455-41Ⅰ', '刑訴§455-46Ⅰ', '刑訴§455-47'], text: '准許參與。你可以到庭，對證據和量刑表示意見，也可以請律師。', next: 'J2.join.080' },
  { id: 'J2.join.060', cam: 'prosecutor', who: 'prosecutor', text: '審判長，依照法律，訴訟參與人不能詰問證人。', next: 'J2.join.065' },
  { id: 'J2.join.065', cam: 'witness', who: 'presiding', law: ['刑訴§455-46Ⅰ', '刑訴§455-47'], text: '我更正。你可以對證據和量刑表示意見，詰問由檢察官進行。', next: 'J2.join.080' },
  { id: 'J2.join.070', cam: 'witness', text: '羅以恩等了一下，沒有等到理由。她把聲請書摺好，收進包包。', next: 'J2.join.075' },
  { id: 'J2.join.075', fade: true, cam: 'defense', stage: [{ remove: 'daughter' }], text: '她離開應訊台。沈柏舟一直低著頭，沒有看她。', next: 'J2.route.010' },
  { id: 'J2.join.080', fade: true, cam: 'victim', stage: [seated], set: [set('join', true)], text: '羅以恩坐到訴訟參與人席，就在檢察官這一側。', next: 'J2.route.010' },

  // ── J2-5 由誰來審 ──
  { id: 'J2.route.010', cam: 'defender', step: '由誰來審', who: 'defender', law: ['國法§6Ⅰ'], text: '辯方還有一個聲請：這件案子不行國民參與審判，改由三位法官審理。', next: 'J2.route.020' },
  { id: 'J2.route.020', who: 'defender', law: ['國法§6Ⅰ③'], text: '證人和鑑定人有六位，又有解剖、DNA 和精神鑑定，要審很久。', set: [set('motion', true)], next: 'J2.route.030' },
  { id: 'J2.route.030', who: 'defender', law: ['國法§6Ⅰ①'], text: '而且警詢筆錄外流，新聞天天在播「他說他有動手」。國民法官還沒開庭就聽過了。', next: 'J2.route.040' },
  { id: 'J2.route.040', cam: 'prosecutor', law: ['國法§6Ⅰ', '國法細則§6Ⅱ'], text: '檢察官也想表示意見。這個聲請，你要怎麼處理？',
    choices: [
      { id: 'hear', text: '請大家都表示意見，合議庭再裁定。', verdict: 'ok', law: ['國法§6Ⅰ', '國法細則§6Ⅱ'],
        why: '裁定不行國民參與審判之前，要聽取當事人和辯護人的意見。被害人參與訴訟時，也要徵詢訴訟參與人。', set: [set('heard', true)], next: 'J2.route.050' },
      { id: 'now', text: '聲請狀寫得很清楚，不用再聽了。', verdict: 'illegal', err: 'ERR_NO_HEARING', law: ['國法§6Ⅰ', '國法細則§6Ⅱ'],
        why: '法律要求先聽取意見，再作裁定。只看一方的聲請狀，不算聽過意見。', next: 'J2.route.090' },
    ] },
  { id: 'J2.route.050', cam: 'prosecutor', who: 'prosecutor', law: ['國法§5Ⅰ'], text: '檢方反對。爭點很單純：是不是他做的。專業的部分，鑑定人會到庭說明。', next: 'J2.route.060' },
  { id: 'J2.route.060', cam: 'defendant', who: 'defendant', text: '我希望審我的人，是第一次聽到這件事的人。', next: 'J2.route.070' },
  { id: 'J2.route.070', if: has('join'), cam: 'victim', who: 'daughter', law: ['國法細則§6Ⅱ'], text: '由誰來審都可以。我只想知道，那天晚上到底發生了什麼事。', next: 'J2.route.080' },
  { id: 'J2.route.080', cam: 'defense', who: 'presiding', text: '各位的意見都記明筆錄。合議庭討論之後會裁定。', next: 'J2.route.100' },
  { id: 'J2.route.090', cam: 'prosecutor', who: 'presiding', text: '聲請狀寫得很清楚。合議庭會直接裁定。', next: 'J2.route.095' },
  { id: 'J2.route.095', cam: 'prosecutor', who: 'prosecutor', text: '審判長，檢方還沒有表示意見。請把這句話記明筆錄。', next: 'J2.route.100' },

  { id: 'J2.route.100', fade: true, scene: 'office', cam: 'desk', step: '合議', date: '2027-03-16 15:00', stage: judgeRoom, text: '下午，三位法官關起門來討論。這種裁定，不能由你一個人決定。', next: 'J2.route.110' },
  { id: 'J2.route.110', cam: 'deskLeft', who: 'judge_a_plain', text: '六位證人和鑑定人，要連著開四天庭，再加上評議。負擔不輕，但不是做不到。', next: 'J2.route.120' },
  { id: 'J2.route.120', cam: 'deskRight', who: 'judge_b_plain', text: '新聞多，不等於一定不公平。不過那句「他說他有動手」，很多人都聽過了。', next: 'J2.route.130' },
  { id: 'J2.route.130', cam: 'desk', law: ['國法§5Ⅰ', '國法§6Ⅰ', '國法§6Ⅲ'], text: '兩位法官都看著你。你提出什麼結論？',
    choices: [
      { id: 'keep', text: '駁回聲請，由國民法官一起審判。', verdict: 'discretion', law: ['國法§5Ⅰ', '國法§6Ⅰ'],
        why: '這類案件原則上由國民法官一起審判，有法定的例外事由才能改。有沒有到那個程度，由合議庭判斷。', set: [set('want', 'keep')], next: 'J2.route.200' },
      { id: 'drop', text: '准許聲請，由三位法官審理。', verdict: 'discretion', law: ['國法§6Ⅰ', '國法§6Ⅲ'],
        why: '有法定的例外事由，可以裁定不行國民參與審判。關鍵在下一步：理由能不能說清楚。', set: [set('want', 'drop')], next: 'J2.route.300' },
    ] },
  // 駁回聲請：不能抗告
  { id: 'J2.route.200', cam: 'deskLeft', who: 'judge_a_plain', text: '我同意。選任的時候，再仔細問候選的人聽過哪些新聞。', next: 'J2.route.210' },
  { id: 'J2.route.210', cam: 'deskRight', who: 'judge_b_plain', law: ['國法§6Ⅳ'], text: '裁定書的最後一行，要怎麼告訴他們能不能抗告？',
    choices: [
      { id: 'final', text: '寫「本裁定不得抗告」。', verdict: 'ok', law: ['國法§6Ⅳ'],
        why: '可以抗告的，是「不行國民參與審判」的裁定。駁回聲請只是照原來的程序走，之後情況改變還可以再聲請。', set: [set('order', true)], next: 'J2.route.220' },
      { id: 'appeal', text: '寫「不服可以在十日內抗告」。', verdict: 'flaw', law: ['國法§6Ⅳ'],
        why: '能不能抗告由法律決定，裁定書寫錯也不會變成可以抗告。辯護人照著抗告，只會白跑一趟。', set: [set('order', true), set('high', 'late')], next: 'J2.route.230' },
    ] },
  { id: 'J2.route.220', fade: true, cam: 'deskLeft', step: '裁定之後', date: '2027-03-24 10:00', stage: clerkRoom, who: 'clerk_plain', text: '裁定都送達了。辯護人說她知道不能抗告，會在選任的時候好好問。', next: 'J2.route.600' },
  { id: 'J2.route.230', fade: true, cam: 'deskLeft', step: '高等法院裁定', date: '2027-04-02 10:00', stage: clerkRoom, who: 'clerk_plain', law: ['國法§6Ⅳ'], text: '辯護人照裁定書寫的抗告了。高等法院駁回：這種裁定本來就不能抗告。', next: 'J2.route.600' },
  // 准許聲請：檢察官抗告
  { id: 'J2.route.300', cam: 'deskLeft', who: 'judge_a_plain', law: ['國法§6Ⅰ'], text: '要准許，得寫出法律規定的理由。你要寫哪一個？',
    choices: [
      { id: 'complex', text: '證據又多又專業，要很長的時間才審得完。', verdict: 'discretion', law: ['國法§6Ⅰ③', '國法細則§6Ⅰ'],
        why: '案情繁雜或需要高度專業知識，要很久才審得完，是法定的事由。六位證人和鑑定人算不算，法院可以有不同的判斷。', set: [set('ground', 'complex')], next: 'J2.route.310' },
      { id: 'unfair', text: '難期公正：筆錄外流，很多人已經聽過那句話。', verdict: 'discretion', law: ['國法§6Ⅰ①'],
        why: '難期公正要有具體的事實，光是新聞報得多還不夠。這裡寫出了外流的內容和影響，夠不夠，法院可以有不同的判斷。', set: [set('ground', 'unfair')], next: 'J2.route.310' },
      { id: 'admit', text: '被告已經認罪。', verdict: 'illegal', err: 'ERR_WRONG_GROUND', law: ['國法§6Ⅰ④'],
        why: '他承認的是挪用公款，不是殺人。沒有對起訴的事實認罪，就不能用這個理由。', set: [set('ground', 'admit')], next: 'J2.route.320' },
      { id: 'media', text: '新聞報導很多，大家都知道這件案子。', verdict: 'flaw', law: ['國法§6Ⅰ①'],
        why: '法律要求的是「有事實足認」難期公正，新聞多不等於國民法官一定有成見。選任的時候也可以排除有成見的人。', set: [set('ground', 'media')], next: 'J2.route.330' },
    ] },
  { id: 'J2.route.310', cam: 'desk', law: ['國法§6Ⅲ'], text: '裁定還要說明你們審酌了哪些事。要寫哪幾項？',
    widget: { kind: 'cards', done: '就寫這些',
      cards: [
        { id: 'public', text: '公共利益' }, { id: 'burden', text: '國民法官和備位國民法官的負擔' }, { id: 'rights', text: '檢察官和被告雙方的訴訟權益' },
        { id: 'speed', text: '法院的結案速度' }, { id: 'online', text: '網路上的意見' },
      ], rules: reasons },
    choices: [
      { id: 'full', text: '公共利益、國民法官的負擔、雙方的權益，都有審酌。', verdict: 'ok', law: ['國法§6Ⅲ'],
        why: '法律要求審酌這三件事，還要顧到它們之間的均衡。', set: [set('weigh', 'full')], next: 'J2.route.400' },
      { id: 'short', text: '漏寫了法律要求審酌的事。', verdict: 'flaw', law: ['國法§6Ⅲ'],
        why: '公共利益、國民法官的負擔、當事人的訴訟權益，三件都要審酌。少寫一件，就看不出你們怎麼衡量。', set: [set('weigh', 'short')], next: 'J2.route.400' },
      { id: 'stray', text: '把不相干的事也寫進去了。', verdict: 'flaw', law: ['國法§6Ⅲ'],
        why: '結案速度和網路上的意見，不是法律要求審酌的事。寫進去，反而讓人懷疑你們在乎的是什麼。', set: [set('weigh', 'stray')], next: 'J2.route.400' },
    ] },
  { id: 'J2.route.320', cam: 'deskRight', who: 'judge_b_plain', text: '他說的是挪用公款，不是殺人。這個理由，高等法院不會接受。', next: 'J2.route.400' },
  { id: 'J2.route.330', cam: 'deskRight', who: 'judge_b_plain', text: '只寫新聞很多，沒有寫影響在哪裡。檢察官一定會抗告。', next: 'J2.route.400' },
  { id: 'J2.route.400', fade: true, cam: 'deskLeft', step: '高等法院裁定', date: '2027-04-02 10:00', stage: clerkRoom, set: [set('order', true)], who: 'clerk_plain', law: ['國法§6Ⅳ'],
    text: '審判長，檢察官不服，提起抗告。高等法院的裁定剛送到。',
    branch: [{ if: { all: [has('heard'), { any: [is('ground', 'complex'), is('ground', 'unfair')] }] }, to: 'J2.route.410' }], next: 'J2.route.420' },
  { id: 'J2.route.410', cam: 'desk', set: [set('high', 'upheld')], law: ['國法§6Ⅳ'], text: '「抗告駁回。」高等法院認為，你們的理由具體，也聽取了各方的意見。', next: 'J2.route.415' },
  { id: 'J2.route.415', if: { not: is('weigh', 'full') }, text: '不過裁定裡也提醒：該審酌哪些事，寫得不夠好。', next: 'J2.route.700' },
  { id: 'J2.route.420', cam: 'desk', set: [set('high', 'revoked')], law: ['國法§6Ⅳ'], text: '「原裁定撤銷，聲請駁回。」你往下看理由。', next: 'J2.route.430' },
  { id: 'J2.route.430', if: no('heard'), law: ['國法§6Ⅰ'], text: '裁定之前，沒有聽取檢察官和被告的意見，程序違法。', next: 'J2.route.440' },
  { id: 'J2.route.440', if: is('ground', 'admit'), law: ['國法§6Ⅰ④'], text: '被告否認殺人，不是法律所說的「為有罪之陳述」。', next: 'J2.route.450' },
  { id: 'J2.route.450', if: is('ground', 'media'), law: ['國法§6Ⅰ①'], text: '只寫新聞報導很多，沒有說明憑什麼事實認為難期公正。', next: 'J2.route.600' },
  // 兩條路線
  { id: 'J2.route.600', cam: 'deskLeft', set: [{ set: ['route', 'citizen'] }], who: 'clerk_plain', law: ['國法§5Ⅰ', '國法§43Ⅰ'], text: '確定由國民法官一起審判。開庭之前，我們還是看不到卷證。', next: 'J2.route.610' },
  { id: 'J2.route.610', cam: 'deskTop', stage: [{ lay: 'list', at: 'desk' }], set: [set('list', true)], law: ['國法§52Ⅰ①', '國法§54Ⅰ③'], text: '你手上只有起訴書，和雙方聲請調查的證據清單。', next: 'J2.ev.005' },
  { id: 'J2.route.700', cam: 'deskLeft', set: [{ set: ['route', 'ordinary'] }], who: 'clerk_plain', law: ['國法細則§7'], text: '確定由三位法官審理。案號改了，檢察官也依規定把卷證送來了。', next: 'J2.route.710' },
  { id: 'J2.route.710', cam: 'desk', stage: [{ lay: 'boxes', at: 'floor' }], set: [set('list', true)], text: '三箱卷證搬進辦公室。這一次，你可以打開看了。', next: 'J2.ev.005' },

  // ── J2-6 證據能力：第二次準備程序 ──
  { id: 'J2.ev.005', if: no('closed'), fade: true, scene: 'court', cam: 'gallery', step: '證據能力', date: '2027-04-20 09:30', stage: court(6, seated), law: ['國法§62Ⅰ', '刑訴§273Ⅰ④'],
    text: '四月二十日，第二次準備程序。今天要處理的是：哪些證據可以用。', next: 'J2.ev.006' },
  { id: 'J2.ev.006', if: has('closed'), fade: true, scene: 'court', cam: 'gallery', step: '證據能力', date: '2027-04-20 09:30', stage: court(0, seated), law: ['國法§62Ⅰ', '刑訴§273Ⅰ④'],
    text: '四月二十日，第二次準備程序，一樣不公開。今天要處理的是：哪些證據可以用。', next: 'J2.ev.010' },
  { id: 'J2.ev.010', if: no('join'), cam: 'victim', set: [set('join', true)], law: ['刑訴§455-40Ⅱ'], text: '羅以恩補上理由，重新聲請參與訴訟。你徵詢意見之後，這次准許了。', next: 'J2.ev.020' },
  { id: 'J2.ev.020', cam: 'defender', who: 'defender', law: ['國法§54Ⅰ②', '刑訴§273Ⅰ④'], text: '辯方爭執三項：警詢筆錄、車上扣到的外套、蔡萬壽的警詢筆錄。', next: 'J2.ev.030' },
  { id: 'J2.ev.030', cam: 'bench', who: 'presiding', stage: [{ enter: 'police_jiang', door: 'public', seat: 'witness' }], law: ['國法§62Ⅳ'], text: '先處理警詢筆錄。請當時詢問的偵查佐江子睿入庭。', next: 'J2.ev.040' },
  { id: 'J2.ev.040', cam: 'witness', stage: [{ hold: 'paper', who: 'police_jiang' }], law: ['刑訴§187Ⅰ', '刑訴§189Ⅰ'], text: '江子睿朗讀結文、簽名具結，站在應訊台前。', next: 'J2.ev.050' },
  { id: 'J2.ev.050', cam: 'witness', stage: [{ hold: null, who: 'police_jiang' }], who: 'presiding', text: '那天晚上十點四十分，你們開始詢問。律師到了嗎？', next: 'J2.ev.060' },
  { id: 'J2.ev.060', cam: 'witness', who: 'police_jiang', text: '還沒有。法律扶助的律師還在路上。', next: 'J2.ev.070' },
  { id: 'J2.ev.070', cam: 'defender', who: 'defender', law: ['刑訴§95Ⅰ③', '刑訴§100-3Ⅰ①'], text: '他九點半就說要請律師。你們有沒有問他，同不同意在夜間接受詢問？', next: 'J2.ev.080' },
  { id: 'J2.ev.080', cam: 'witness', who: 'police_jiang', anim: { police_jiang: 'nervous' }, text: '……沒有問。他也沒有說不要。', next: 'J2.ev.090' },
  { id: 'J2.ev.090', cam: 'gallery', law: ['國法細則§160Ⅰ①', '國法細則§160Ⅱ'], text: '接著播放詢問的錄音。只播開頭，還沒問到案情就停。', next: 'J2.ev.100' },
  { id: 'J2.ev.100', cam: 'defendant', who: 'police_jiang', voice: true, text: '律師來了你就不好講了，先說清楚比較快。', next: 'J2.ev.110' },
  { id: 'J2.ev.110', cam: 'prosecutor', who: 'prosecutor', text: '沒有人打他，也沒有人罵他，話是他自己說的。這是兩條人命的案子。', next: 'J2.ev.120' },
  { id: 'J2.ev.120', cam: 'defender', who: 'defender', law: ['刑訴§100-3Ⅰ', '刑訴§95Ⅱ'], text: '夜間、律師沒到、也沒有得到同意。這份筆錄不能當證據。', next: 'J2.ev.130' },
  { id: 'J2.ev.130', cam: 'witness', who: 'presiding', text: '接著是外套。外套是在哪裡找到的？', next: 'J2.ev.140' },
  { id: 'J2.ev.140', cam: 'witness', who: 'police_jiang', text: '在他車上。車停在旅館的停車場，上了鎖，離房間大概六十公尺。', next: 'J2.ev.150' },
  { id: 'J2.ev.150', cam: 'defender', who: 'defender', law: ['刑訴§128Ⅰ', '刑訴§131-1'], text: '那時候他在房間裡，已經被你們控制了。你們有搜索票嗎？有得到他同意嗎？', next: 'J2.ev.160' },
  { id: 'J2.ev.160', cam: 'witness', who: 'police_jiang', law: ['刑訴§130'], text: '都沒有。不過那是他平常開的車，我們認為拘提的時候可以一起搜。', next: 'J2.ev.170' },
  { id: 'J2.ev.170', cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§158-4'], text: '就算有瑕疵，也請法院權衡。右邊袖口的血，鑑定結果是羅永峻的。', next: 'J2.ev.180' },
  { id: 'J2.ev.180', cam: 'bench', stage: [{ exit: 'police_jiang', door: 'public' }], text: '江子睿作證完，離開法庭。你宣布休庭，三位法官回去討論。', next: 'J2.rule.010' },

  // ── 逐項裁定：回到辦公室 ──
  { id: 'J2.rule.010', fade: true, scene: 'office', cam: 'deskTop', step: '證據裁定', date: '2027-04-20 11:00', stage: [...judgeRoom, { lay: 'list', at: 'desk' }], text: '桌上攤著證據清單。三個人一項一項討論，下午就要宣示。', next: 'J2.rule.020' },
  { id: 'J2.rule.020', cam: 'deskLeft', who: 'judge_a_plain', text: '先看證據是怎麼來的，再看案子有多重。順序不能反過來。', next: 'J2.rule.110' },
  { id: 'J2.rule.110', cam: 'desk', law: ['刑訴§158-2Ⅰ', '刑訴§158-2Ⅱ', '刑訴§158-4'], text: '第一項：沈柏舟的警詢筆錄。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'out', text: '排除。夜間、律師沒到就問，又不能證明不是惡意。', verdict: 'ok', law: ['刑訴§100-3Ⅰ', '刑訴§158-2Ⅰ', '刑訴§158-2Ⅱ'],
        why: '違反夜間詢問的禁止，又沒有等律師，原則上不能當證據，除非證明不是惡意、而且出於自由意志。錄音裡聽到的剛好相反。', set: admit(false, 'E5'), next: 'J2.rule.115' },
      { id: 'weigh', text: '和其他違法證據一樣權衡：這是重罪，可以用。', verdict: 'illegal', err: 'ERR_CONFESSION', law: ['刑訴§158-2Ⅰ', '刑訴§158-4'],
        why: '夜間違法詢問的筆錄有特別規定，原則上直接排除，不走一般的權衡。法律也沒有說重罪就可以用。', set: admit(true, 'E5'), next: 'J2.rule.116' },
      { id: 'free', text: '可以用。他沒有被打，是自己願意說的。', verdict: 'illegal', err: 'ERR_CONFESSION', law: ['刑訴§158-2Ⅰ', '刑訴§158-2Ⅱ'],
        why: '沒有被打，不代表取得的方式合法。還要證明警方的違法不是出於惡意，檢察官沒有證明。', set: admit(true, 'E5'), next: 'J2.rule.116' },
    ] },
  { id: 'J2.rule.115', cam: 'deskRight', who: 'judge_b_plain', text: '錄音裡那句話太清楚了。他知道律師快到了，才急著先問。', next: 'J2.rule.120' },
  { id: 'J2.rule.116', cam: 'deskLeft', who: 'judge_a_plain', text: '可以，不過理由要寫得禁得起檢驗。這一項，上級審一定會仔細看。', next: 'J2.rule.120' },
  { id: 'J2.rule.120', cam: 'desk', law: ['刑訴§130', '刑訴§158-4'], text: '第二項：車上扣到的外套。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'weighIn', text: '違法搜索。權衡之後，外套還是可以當證據。', verdict: 'discretion', law: ['刑訴§130', '刑訴§158-4'],
        why: '車鎖在六十公尺外，他當時碰不到，超出附帶搜索的範圍。違法取得的物證要權衡人權保障和公共利益，結論可以不同。', set: [...admit(true, 'E4'), set('e4', 'weighIn')], next: 'J2.rule.130' },
      { id: 'weighOut', text: '違法搜索。權衡之後，外套不能當證據。', verdict: 'discretion', law: ['刑訴§130', '刑訴§158-4'],
        why: '車鎖在六十公尺外，他當時碰不到，超出附帶搜索的範圍。違法取得的物證要權衡人權保障和公共利益，結論可以不同。', set: [...admit(false, 'E4'), set('e4', 'weighOut')], next: 'J2.rule.130' },
      { id: 'legal', text: '車是他在開的，附帶搜索合法，可以當證據。', verdict: 'flaw', law: ['刑訴§130'],
        why: '附帶搜索是為了保護執法的人、防止湮滅隨身的證據，要看他當時能不能立即掌控那輛車。人在房間、車鎖在停車場，裁定卻沒有說明。', set: [...admit(true, 'E4'), set('e4', 'legal')], next: 'J2.rule.140' },
      { id: 'flat', text: '違法取得的一律排除，不用權衡。', verdict: 'illegal', err: 'ERR_BALANCING', law: ['刑訴§158-4'],
        why: '違法取得的物證不是一律排除，法律要求審酌人權保障和公共利益的均衡。直接排除，等於少做了一步。', set: [...admit(false, 'E4'), set('e4', 'flat')], next: 'J2.rule.140' },
    ] },
  { id: 'J2.rule.130', law: ['刑訴§158-4'], text: '權衡的理由要寫哪些？至少寫三項。',
    widget: { kind: 'cards', done: '就寫這些',
      cards: [
        { id: 'degree', text: '違反程序的情節有多嚴重' }, { id: 'intent', text: '警方是不是明知故犯' }, { id: 'media', text: '媒體和社會的期待' }, { id: 'harm', text: '侵害了被告哪些權利' },
        { id: 'crime', text: '犯罪造成多大的危害' }, { id: 'past', text: '被告以前的素行' }, { id: 'could', text: '依法聲請的話，是不是也找得到' },
      ], rules: factors },
    choices: [
      { id: 'enough', text: '該權衡的事，寫了三項以上。', verdict: 'ok', law: ['刑訴§158-4'],
        why: '違反的情節、警方的主觀意圖、侵害的權利、犯罪的危害、依法是否也會發現，都是實務上常看的因素。寫得越具體，越禁得起檢驗。', next: 'J2.rule.140' },
      { id: 'few', text: '權衡的理由寫得太少。', verdict: 'flaw', law: ['刑訴§158-4'],
        why: '只寫一兩項，看不出你們怎麼衡量人權保障和公共利益。實務上會逐項交代。', next: 'J2.rule.140' },
      { id: 'stray', text: '把不相干的事也放進權衡。', verdict: 'flaw', law: ['刑訴§158-4'],
        why: '媒體的期待、被告以前的素行，和證據怎麼取得沒有關係。放進權衡，反而讓裁定站不住腳。', next: 'J2.rule.140' },
    ] },
  { id: 'J2.rule.140', cam: 'desk', law: ['刑訴§159Ⅰ', '刑訴§159-5Ⅰ'], text: '第三項：蔡萬壽的警詢筆錄。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'call', text: '筆錄不能用，請蔡萬壽到法庭上說。', verdict: 'ok', law: ['刑訴§159Ⅰ'],
        why: '警詢筆錄是法庭外的陳述，辯方不同意，原則上不能當證據。本人到庭，辯方才有機會問他。', set: admit(false, 'E7'), next: 'J2.rule.150' },
      { id: 'both', text: '本人要傳，筆錄也一起當證據，比較保險。', verdict: 'illegal', err: 'ERR_HEARSAY', law: ['刑訴§159Ⅰ', '刑訴§159-2'],
        why: '警詢筆錄是法庭外的陳述，辯方不同意，原則上不能當證據。要等他在法庭上的說法和筆錄不同，才有例外可以討論。', set: admit(true, 'E7'), next: 'J2.rule.150' },
    ] },
  { id: 'J2.rule.150', law: ['刑訴§206Ⅳ', '刑訴§206Ⅴ'], text: '第四項：解剖鑑定報告。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'call', text: '傳方靜儀法醫師到庭說明。', verdict: 'ok', law: ['刑訴§206Ⅳ', '刑訴§206Ⅴ'],
        why: '鑑定人交的是書面報告時，審判中應該到庭用言詞說明。只有當事人明示同意，才可以只看書面。', set: [...admit(true, 'E2'), set('fang', true)], next: 'J2.rule.160' },
      { id: 'paper', text: '報告寫得很完整，看書面就好。', verdict: 'illegal', err: 'ERR_EXPERT_PAPER', law: ['刑訴§206Ⅳ', '刑訴§206Ⅴ'],
        why: '辯方已經表明不同意只看書面。寫得完整，不能代替到庭說明和接受詰問。', set: [...admit(true, 'E2'), set('fang', false)], next: 'J2.rule.160' },
    ] },
  { id: 'J2.rule.160', if: citizen, law: ['國法細則§118Ⅰ', '國法細則§119Ⅰ'], text: '第五項：現場照片。', widget: { kind: 'warrant', form: list }, next: 'J2.rule.165',
    choices: [
      { id: 'soft', text: '改用線條圖或去色照片，看之前先說明。', verdict: 'ok', law: ['國法細則§119Ⅰ①', '國法細則§119Ⅰ②'],
        why: '血腥的畫面容易讓人先有情緒，很難冷靜判斷。換一種呈現方式，同樣能說明現場的情況。', set: [set('photo', 'soft')], next: 'J2.rule.165' },
      { id: 'raw', text: '用大螢幕播放原圖，才看得清楚。', verdict: 'flaw', law: ['國法細則§119Ⅰ①', '國法細則§119Ⅰ②'],
        why: '畫面的衝擊太大，國民法官很難冷靜判斷。可以先說明、不用大螢幕，或改用別的方式呈現。', set: [set('photo', 'raw')], next: 'J2.rule.165' },
    ] },
  { id: 'J2.rule.165', cam: 'deskRight', who: 'judge_b_plain', law: ['國法§62Ⅲ', '刑訴§163-2Ⅱ'], text: '接下來看有沒有必要。和「是不是他做的」有重要關係，才值得花時間。', next: 'J2.rule.170' },
  { id: 'J2.rule.170', cam: 'desk', law: ['國法§62Ⅲ②', '刑訴§163-2Ⅱ②'], text: '保單和五金行的購買紀錄。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'both', text: '兩項都准許調查。', verdict: 'discretion', law: ['國法§62Ⅲ②', '刑訴§163-2Ⅱ②'],
        why: '兩項都和檢方主張的動機、預謀有關，是不是重要由法院判斷。能證明多少，審判時再說。', set: admit(true, 'E9', 'E10'), next: 'J2.rule.180' },
      { id: 'policy', text: '只准保單。購買紀錄看起來是一般採購。', verdict: 'discretion', law: ['國法§62Ⅲ②', '刑訴§163-2Ⅱ②'],
        why: '保單可能和動機有關；購買紀錄如果只是一般採購，關聯就很弱。是不是重要，由法院判斷。', set: [...admit(true, 'E9'), ...admit(false, 'E10')], next: 'J2.rule.180' },
      { id: 'none', text: '都駁回，和殺人的關聯太弱。', verdict: 'discretion', law: ['國法§62Ⅲ②', '刑訴§163-2Ⅱ②'],
        why: '和本案有沒有重要關係，由法院判斷。駁回之後，檢方就少了說明動機和預謀的證據。', set: admit(false, 'E9', 'E10'), next: 'J2.rule.180' },
    ] },
  { id: 'J2.rule.180', law: ['刑法§19', '憲判8'], text: '精神鑑定報告。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'call', text: '傳邱彥衡醫師到庭說明。', verdict: 'ok', law: ['刑法§19Ⅱ', '憲判8'],
        why: '行為時的精神狀態會影響責任；如果可能判死刑，審判時能不能為自己辯護也要查清楚。請醫師到庭，雙方才問得到細節。', set: [...admit(true, 'E13'), set('qiu', true)], next: 'J2.rule.190' },
      { id: 'deny', text: '駁回。他開庭的時候看起來很正常。', verdict: 'flaw', law: ['刑法§19Ⅱ', '憲判8'],
        why: '精神狀態不能用看的。這件案子可能判死刑，沒有調查清楚，後面的判決會有問題。', set: [...admit(false, 'E13'), set('qiu', false)], next: 'J2.rule.190' },
    ] },
  { id: 'J2.rule.190', law: ['刑訴§163Ⅰ', '刑訴§163-2Ⅱ②'], text: '傳喚高啟仁。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'call', text: '准許，請高啟仁到庭。', verdict: 'ok', law: ['刑訴§163Ⅰ'],
        why: '他和羅永峻有債務糾紛，案發前一天還傳過那種簡訊。行為人是不是另有其人，和本案直接有關。', set: [set('gao', true)], next: 'J2.rule.200' },
      { id: 'deny', text: '駁回，他不是本案的被告。', verdict: 'illegal', err: 'ERR_NOT_INVESTIGATED', law: ['刑訴§163-2Ⅱ②', '刑訴§379⑩'],
        why: '是不是被告，不是能不能傳喚的標準。和「是不是他做的」有重要關係的證據沒有調查，判決會違背法令。', set: [set('gao', false)], next: 'J2.rule.200' },
    ] },
  { id: 'J2.rule.200', law: ['國法§62Ⅲ②', '刑訴§163-2Ⅱ②'], text: '傳喚被告的國中同學。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'deny', text: '駁回，和這件案子沒有重要關係。', verdict: 'ok', law: ['國法§62Ⅲ②', '刑訴§163-2Ⅱ②'],
        why: '三十多年前的個性，證明不了那天晚上發生的事。沒有重要關係的證據，法院可以駁回。', set: [set('friend', false)], next: 'J2.rule.210' },
      { id: 'call', text: '准許，多聽一個人的說法也好。', verdict: 'flaw', law: ['國法§62Ⅲ②', '刑訴§163-2Ⅱ②'],
        why: '三十多年前的個性，證明不了那天晚上發生的事。傳沒有必要的證人，只會拖長審理。', set: [set('friend', true)], next: 'J2.rule.210' },
    ] },
  { id: 'J2.rule.210', law: ['刑訴§155Ⅱ'], text: '其他雙方都不爭執的證據。', widget: { kind: 'warrant', form: list },
    choices: [
      { id: 'hear', text: '准許調查，審判時照樣在法庭上提出來。', verdict: 'ok', law: ['刑訴§155Ⅱ'],
        why: '沒有在法庭上合法調查過的證據，不能拿來判斷。雙方不爭執，調查可以簡單一點，但不能省略。', set: admit(true, 'E1', 'E3', 'E6', 'E8', 'E11', 'E12'), next: 'J2.rule.220' },
      { id: 'skip', text: '雙方都不爭執，審判時就不用再調查了。', verdict: 'flaw', law: ['刑訴§155Ⅱ'],
        why: '不爭執，只表示可以當證據。沒有在法庭上合法調查過，還是不能拿來判斷。', set: admit(true, 'E1', 'E3', 'E6', 'E8', 'E11', 'E12'), next: 'J2.rule.220' },
    ] },
  { id: 'J2.rule.220', cam: 'deskTop', stage: [{ lay: 'ruling', at: 'desk' }], set: [set('ruled', true)], text: '每一項都寫上結論和理由，三位法官都簽了名。', next: 'J2.fin.005' },

  // ── 宣示裁定 ──
  { id: 'J2.fin.005', if: no('closed'), fade: true, scene: 'court', cam: 'judges', step: '宣示裁定', date: '2027-04-20 14:00', stage: court(6, seated), law: ['國法§62Ⅷ', '刑訴§404Ⅰ'],
    text: '下午兩點，重新開庭。你逐項宣示證據的裁定，這些裁定不能抗告。', next: 'J2.fin.006' },
  { id: 'J2.fin.006', if: has('closed'), fade: true, scene: 'court', cam: 'judges', step: '宣示裁定', date: '2027-04-20 14:00', stage: court(0, seated), law: ['國法§62Ⅷ', '刑訴§404Ⅰ'],
    text: '下午兩點，重新開庭。你逐項宣示證據的裁定，這些裁定不能抗告。', next: 'J2.fin.010' },
  { id: 'J2.fin.010', if: ev('E5', false), cam: 'defense', who: 'presiding', law: ['國法§62Ⅶ', '刑訴§273Ⅱ'], text: '警詢筆錄沒有證據能力。審判的時候不能提出，也不能引用。', next: 'J2.fin.011' },
  { id: 'J2.fin.011', if: ev('E5', true), cam: 'defense', who: 'presiding', text: '警詢筆錄，准許調查。', next: 'J2.fin.012' },
  { id: 'J2.fin.012', if: ev('E5', true), cam: 'defender', who: 'defender', text: '辯方不服，請記明筆錄。這一點，我們上訴的時候會主張。', next: 'J2.fin.020' },
  { id: 'J2.fin.020', if: ev('E4', true), cam: 'prosecutor', who: 'presiding', text: '車上扣到的外套，准許調查。', next: 'J2.fin.021' },
  { id: 'J2.fin.021', if: ev('E4', false), cam: 'prosecutor', who: 'presiding', law: ['國法§62Ⅶ', '刑訴§273Ⅱ'], text: '車上扣到的外套，沒有證據能力。', next: 'J2.fin.022' },
  { id: 'J2.fin.022', if: ev('E4', false), cam: 'prosecutor', who: 'prosecutor', text: '……檢方尊重。不過少了外套，這件案子會很不一樣。', next: 'J2.fin.030' },
  { id: 'J2.fin.030', cam: 'clerk', text: '其他的證據和證人也逐項宣示。書記官鄒雅雯把結果記進筆錄。', next: 'J2.fin.100' },

  // ── J2-7 爭點與審理計畫 ──
  { id: 'J2.fin.100', cam: 'defense', step: '整理爭點', law: ['國法§47Ⅱ③', '國法細則§122', '刑訴§273Ⅰ③'], text: '哪些不爭執？哪些是爭點？點一下切換。',
    widget: { kind: 'cards', done: '整理完畢', tags: ['不爭執', '爭點'],
      cards: [
        { id: 'here', text: '沈柏舟當晚到過印刷廠' }, { id: 'who', text: '打死兩個人的是不是沈柏舟' }, { id: 'cause', text: '羅永峻、何素雲死於頭部重擊' },
        { id: 'intent', text: '如果是他，有沒有殺人的犯意和預謀' }, { id: 'ledger', text: '沈柏舟拿走了帳冊' }, { id: 'penalty', text: '如果有罪，該判什麼刑' },
      ],
      rules: [{ has: ['here', 'cause', 'ledger'], to: 'wrong' }, { lacks: ['who', 'intent', 'penalty'], to: 'wrong' }, { to: 'right' }] },
    choices: [
      { id: 'right', text: '三件不爭執，三件是爭點。', verdict: 'ok', law: ['國法§47Ⅱ③', '國法細則§122', '刑訴§273Ⅰ③'],
        why: '不爭執的事可以很快帶過，審判的時間留給真正的爭點。', next: 'J2.fin.110' },
      { id: 'wrong', text: '有幾件放錯了。', verdict: 'flaw', law: ['國法§47Ⅱ③', '國法細則§122', '刑訴§273Ⅰ③'],
        why: '到過現場、拿走帳冊、兩個人的死因，雙方都不爭執。是不是他做的、有沒有犯意和預謀、怎麼量刑，才是爭點。', next: 'J2.fin.105' },
    ] },
  { id: 'J2.fin.105', cam: 'defender', who: 'defender', text: '審判長，有幾件我們的意見不是這樣。請對照雙方的書狀更正。', next: 'J2.fin.110' },
  { id: 'J2.fin.110', cam: 'prosecutor', set: [set('plan', true)], who: 'prosecutor', text: '檢方對爭點沒有其他意見。我們會證明，那個人就是他。', next: 'J2.fin.120' },
  { id: 'J2.fin.120', cam: 'defender', who: 'defender', text: '辯方也沒有其他意見。我們會請法院看看，那天晚上還有誰在附近。', next: 'J2.fin.200' },
  { id: 'J2.fin.200', if: ordinary, cam: 'defense', step: '審理計畫', who: 'presiding', law: ['刑訴§271Ⅰ'], text: '第一次審判期日，五月十一日上午九點半。請各位準時到庭。', next: 'J2.fin.210' },
  { id: 'J2.fin.210', if: citizen, cam: 'defense', step: '審理計畫', who: 'presiding', law: ['國法§47Ⅲ', '國法§68'], text: '六月七日選任國民法官，八日到十一日連續開庭審判。', next: 'J2.fin.220' },
  { id: 'J2.fin.220', cam: 'victim', text: '羅以恩把日期抄在筆記本上，又重新描了一遍。', next: 'J2.fin.230' },
  { id: 'J2.fin.230', if: citizen, cam: 'bench', who: 'presiding', law: ['國法§63Ⅰ', '國法§64Ⅰ'], text: '準備程序終結。之後除非有法定的例外，不能再聲請新的證據。', next: 'J2.fin.240' },
  { id: 'J2.fin.240', if: ordinary, cam: 'bench', who: 'presiding', text: '準備程序到這裡。退庭。', next: 'J2.fin.300' },
  { id: 'J2.fin.300', if: ordinary, fade: true, cam: 'gallery', stage: [{ clear: true }], text: '法庭空了下來。下次大家再走進這裡，就是真正的審判。', next: 'J2.fin.310' },
  { id: 'J2.fin.310', if: citizen, fade: true, cam: 'gallery', stage: [{ clear: true }], text: '法庭空了下來。下次開庭，會有六位素不相識的國民坐在你的兩側。', next: 'END' },
];

const ALL: RoleId[] = ['presiding', 'judge_a', 'judge_b', 'judge_a_plain', 'judge_b_plain', 'clerk', 'clerk_plain', 'prosecutor', 'defender', 'defendant', 'daughter'];
const files: Cond = { all: [ordinary, has('list')] };
const outside = '不得於審判期日主張或調查';

export const docs: Doc[] = [
  { id: 'j2.indict', title: '起訴書（節本）', for: ALL,
    body: ['被告：沈柏舟，在押。', '犯罪事實：被告挪用公司款項，怕被發現，於 2026 年 10 月 16 日晚間，在永峻印刷廠內基於殺人的犯意，持鈍器毆打羅永峻、何素雲，造成兩人死亡。', '所犯法條：刑法第 271 條第 1 項殺人罪，兩罪。',
      { if: no('fixed'), text: '被告素行不良，曾與人鬥毆。' }, { if: has('fixed'), text: '（原本關於素行的記載，已經由檢察官刪除。）' }] },
  { id: 'j2.peek', title: '警詢筆錄（你翻過的那一頁）', for: ['presiding'], if: is('box', 'peek'), mark: '依法不能看的卷證',
    body: ['「我跟他吵起來，後來我有動手。」', '行國民參與審判的案件，起訴時不能送卷證。法院收到了也不能看，要通知檢察官取回。'] },
  { id: 'j2.motion', title: '聲請狀：不行國民參與審判（節本）', for: ALL, if: has('motion'),
    body: ['聲請人：辯護人溫若瑾。', '理由一：證人和鑑定人共六位，涉及解剖、DNA 和精神鑑定，非經長久時日，難以完成審判。', '理由二：警詢筆錄外流，新聞反覆播出「他說他有動手」，由國民法官審判，有難期公正之虞。',
      { if: has('heard'), text: '檢察官的意見：反對。爭點單純，專業的部分可以請鑑定人到庭說明。' }] },
  { id: 'j2.order', title: '法院裁定：由誰審判（節本）', for: ALL, if: has('order'),
    body: [{ if: is('want', 'keep'), text: '聲請駁回。' }, { if: is('want', 'drop'), text: '本件不行國民參與審判。' },
      { if: is('want', 'keep'), text: '理由：證人和鑑定人的人數，還在國民法官可以負擔的範圍；接觸過新聞的人，可以在選任時詢問和排除。' },
      { if: is('ground', 'complex'), text: '理由：證人和鑑定人共六位，涉及多種專業鑑定，非經長久時日，顯難完成審判。' }, { if: is('ground', 'unfair'), text: '理由：警詢筆錄外流，未必能當證據的內容已經廣為人知，有事實足認難期公正。' },
      { if: is('ground', 'admit'), text: '理由：被告已經認罪。' }, { if: is('ground', 'media'), text: '理由：新聞報導很多，大家都知道這件案子。' },
      { if: is('weigh', 'full'), text: '已經審酌公共利益、國民法官和備位國民法官的負擔，以及雙方的訴訟權益。' },
      { if: { all: [is('want', 'keep'), { not: is('high', 'late') }] }, text: '本裁定不得抗告。' }, { if: { all: [is('want', 'keep'), is('high', 'late')] }, text: '不服本裁定，可以在十日內抗告。' }, { if: is('want', 'drop'), text: '不服本裁定，可以在十日內抗告。' }] },
  { id: 'j2.high', title: '高等法院裁定：由誰審判（節本）', for: ALL, if: { any: [is('high', 'late'), is('high', 'upheld'), is('high', 'revoked')] },
    body: [{ if: is('high', 'late'), text: '抗告駁回。駁回聲請的裁定不能抗告，原裁定寫錯，也不會因此變成可以抗告。' },
      { if: is('high', 'upheld'), text: '抗告駁回。原裁定聽取了各方的意見，也寫明了具體的理由。' }, { if: { all: [is('high', 'upheld'), { not: is('weigh', 'full') }] }, text: '原裁定對公共利益、國民法官的負擔和雙方權益的審酌，記載不夠完整，但不影響結論。' },
      { if: is('high', 'revoked'), text: '原裁定撤銷，不行國民參與審判的聲請駁回。' }, { if: { all: [is('high', 'revoked'), no('heard')] }, text: '裁定之前，應該聽取當事人和辯護人的意見，原審沒有做到。' },
      { if: is('ground', 'admit'), text: '被告否認殺人，不符合「就被訴事實為有罪之陳述」的要件。' }, { if: is('ground', 'media'), text: '新聞報導多，不足以認為難期公正。' }] },
  { id: 'j2.list', title: '證據清單和裁定（節本）', for: ALL, if: has('list'),
    body: ['E1　現場勘察報告和照片。', { if: { all: [has('ruled'), { not: is('photo', 'soft') }] }, text: '裁定：准許調查。' }, { if: { all: [has('ruled'), is('photo', 'soft')] }, text: '裁定：准許調查。照片改用線條圖或去色的版本，看之前先說明。' },
      'E2　解剖鑑定報告（方靜儀）。辯方不同意只看書面。', { if: { all: [has('ruled'), has('fang')] }, text: '裁定：傳方靜儀到庭說明。' }, { if: { all: [has('ruled'), no('fang')] }, text: '裁定：以書面報告作為證據。' },
      'E4　車上扣到的外套。辯方主張違法搜索。', { if: { all: [has('ruled'), ev('E4', true)] }, text: '裁定：有證據能力，准許調查。' }, { if: { all: [has('ruled'), ev('E4', false)] }, text: '裁定：沒有證據能力，' + outside + '。' },
      'E5　被告的警詢筆錄。辯方主張違法取得。', { if: { all: [has('ruled'), ev('E5', true)] }, text: '裁定：准許調查。' }, { if: { all: [has('ruled'), ev('E5', false)] }, text: '裁定：沒有證據能力，' + outside + '。' },
      'E7　蔡萬壽的警詢筆錄。辯方不同意作為證據。', { if: { all: [has('ruled'), ev('E7', true)] }, text: '裁定：筆錄准許調查，並傳喚本人。' }, { if: { all: [has('ruled'), ev('E7', false)] }, text: '裁定：筆錄沒有證據能力，傳喚本人。' },
      'E9　合夥人互保的保單。E10　五金行的購買紀錄。', { if: { all: [has('ruled'), ev('E10', true)] }, text: '裁定：都准許調查。' }, { if: { all: [has('ruled'), ev('E9', true), ev('E10', false)] }, text: '裁定：准許保單，駁回購買紀錄。' }, { if: { all: [has('ruled'), ev('E9', false)] }, text: '裁定：都駁回。' },
      'E13　精神鑑定報告（邱彥衡）。', { if: { all: [has('ruled'), has('qiu')] }, text: '裁定：傳邱彥衡到庭說明。' }, { if: { all: [has('ruled'), no('qiu')] }, text: '裁定：駁回。' },
      '辯方聲請的證人：高啟仁、被告的國中同學。', { if: { all: [has('ruled'), has('gao')] }, text: '裁定：傳喚高啟仁。' }, { if: { all: [has('ruled'), no('gao')] }, text: '裁定：駁回傳喚高啟仁的聲請。' },
      { if: { all: [has('ruled'), has('friend')] }, text: '裁定：傳喚被告的國中同學。' }, { if: { all: [has('ruled'), no('friend')] }, text: '裁定：駁回傳喚國中同學的聲請。' },
      'E3　DNA 鑑定。E6　監視器。E8　帳冊影本和訊息。E11　診斷書。E12　通聯紀錄和高啟仁的簡訊。證人阮氏秋。雙方都不爭執。', { if: has('ruled'), text: '裁定：准許調查。' }] },
  { id: 'j2.e5', title: 'E5　警詢的經過（節本）', ev: 'E5', for: ALL, if: has('list'), mark: [{ if: { all: [has('ruled'), ev('E5', false)] }, text: outside }],
    body: ['2026 年 10 月 17 日 21:30　被告表示要請律師。', '22:40　律師還沒有到，開始詢問。筆錄沒有記載被告同意夜間詢問。', '23:25　律師到場，停止詢問。', { if: ordinary, text: '筆錄內容：「我跟他吵起來，後來我有動手。」' }] },
  { id: 'j2.e4', title: 'E4　扣押外套的經過（節本）', ev: 'E4', for: ALL, if: has('list'), mark: [{ if: { all: [has('ruled'), ev('E4', false)] }, text: outside }],
    body: ['2026 年 10 月 17 日 20:45　在旅館房間內拘提被告。', '20:45 到 21:00　警方用被告的鑰匙打開停車場的車，扣得外套。車子原本上鎖，離房間約六十公尺。', '沒有搜索票，也沒有記載被告同意。', '檢察官要證明的事：右邊袖口的血跡和羅永峻相符。'] },
  { id: 'j2.file1', title: '偵查卷證一：現場和鑑定（節本）', for: ALL, if: files,
    body: ['E1　正門沒有破壞，後門的鎖壞了兩週。保險箱開著，三十八萬元現金還在，少了一本帳冊。後巷有一枚無法比對的鞋印。', 'E2　兩人都死於頭部鈍力傷。羅永峻頭部三處，左前臂有防禦傷；何素雲頭部一處。死亡時間約 21:30 到 23:30，無法再縮小。',
      'E3　廠裡公用的扳手。握柄驗出沈柏舟、羅永峻、阮氏秋三個人的 DNA。'] },
  { id: 'j2.file2', title: '偵查卷證二：被告（節本）', for: ALL, if: files,
    body: ['E6　巷口監視器：被告的車 21:52 進入，22:41 離開。看不到駕駛人。', 'E8　六百二十萬元經過被告的手，去向不明。案發當天 16:08，他傳訊息給羅永峻：「今天晚上一定要講清楚，不然大家都不好過」。', 'E11　10 月 18 日就醫，右前臂瘀傷，兩三天內形成。',
      'E13　有憂鬱症病史。行為時的辨識和控制能力，沒有到顯著減低的程度；現在有能力為自己辯護。'] },
  { id: 'j2.file3', title: '偵查卷證三：其他的人（節本）', for: ALL, if: files,
    body: ['阮氏秋：案發當天 17:40 聽到兩人吵架，被告說「你不要逼我」。隔天早上發現兩人倒在廠裡。', 'E7　蔡萬壽：十點出頭聽到爭吵和金屬碰撞聲，約十點四十分看到穿深色外套的男子上車。警察只給他看被告一張照片。', 'E9　2026 年 7 月投保，保額一千五百萬元，受益人是公司，由羅永峻提議。',
      'E10　案發前兩天，用公司的統一編號買了手套、帆布和麻繩。帆布和麻繩在廠裡找到，沒有拆封。', 'E12　高啟仁在案發前一天傳簡訊：「十六號再不還，別怪我」。案發當晚 22:02，他的機車經過後巷。被告的手機 21:55 到 22:12 和太太通話。'] },
  { id: 'j2.plan', title: '爭點和審理計畫（節本）', for: ALL, if: has('plan'),
    body: ['不爭執：被告當晚到過印刷廠；兩名被害人死於頭部重擊；被告拿走了帳冊。', '爭點：行為人是不是被告。如果是，有沒有殺人的犯意和預謀。如果有罪，該怎麼量刑。', '證人：阮氏秋、蔡萬壽。', { if: has('gao'), text: '證人：高啟仁。' }, { if: has('friend'), text: '證人：被告的國中同學。' },
      { if: has('fang'), text: '鑑定人：方靜儀。' }, { if: has('qiu'), text: '鑑定人：邱彥衡。' }, { if: ordinary, text: '第一次審判期日：2027 年 5 月 11 日 09:30。' }, { if: citizen, text: '選任期日：2027 年 6 月 7 日。審判期日：6 月 8 日到 11 日，連續開庭。' }] },
];
