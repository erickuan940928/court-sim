// 國民法官路線　第三章：選任、宣誓、審前說明。玩家是審判長。第二章決定由國民法官一起審判（route 是 'citizen'）才走這一章。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C9 的 K1～K3，法律依據見 docs/LAW.md L11。
//
// 旗標都在 f.k1，標 ★ 的後面章節會用到：
//   07、12、19、23、28、31   個別詢問的結果，key 是 c07 這樣：'out' 不選任 | 'keep' 留下
//   used ★  'one' | 'some'  辯護人的不附理由名額，有沒有拿來補救你該排除而沒有排除的人（'some' 表示那個人最後沒有被選上）
//   brief ★ 'full' | 'few' | 'advice' | 'silent' | 'evidence'  審前說明說了什麼
//   web ★   'no' | 'yes'  3 號問能不能上網查，你怎麼回答      five ★ 5 號擔心死刑，你有沒有好好回答
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue, WarrantForm } from '../engine/types';

export const chapter: Chapter = {
  id: 'K1', title: '第三章　選任國民法官', order: 3, me: 'presiding', route: 'citizen', after: 'J2',
  brief: '你是審判長。從三十四位候選人裡，選出六位國民法官和兩位備位，再告訴他們怎麼當法官。',
  start: 'K1.open.010', date: '2027-06-07 09:00', audience: 0, cast: {},
  path: { if: { eq: ['route', 'citizen'] }, note: '你在第二章決定由三位法官審理。想看國民法官怎麼選出來，可以改用國民法官一起審判的版本，你在第二章的其他決定都會保留。', go: '改由國民法官一起審判，進第三章', set: [{ set: ['route', 'citizen'] }] },
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.k1.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.k1.' + path, value] });
const not = (cond: Cond): Cond => ({ not: cond });

// ── 每一場的人 ──
const officials: StageCue[] = [{ clear: true }, { put: 'judge_a', seat: 'hallJudgeA' }, { put: 'judge_b', seat: 'hallJudgeB' }, { put: 'clerk', seat: 'hallClerk' }, { put: 'prosecutor', seat: 'hallProsecutor' }, { put: 'defender', seat: 'hallDefender' }];
const pool: StageCue[] = [{ put: 'citizen_1', seat: 'hall1' }, { put: 'citizen_2', seat: 'hall3' }, { put: 'citizen_3', seat: 'hall5' }, { put: 'citizen_4', seat: 'hall7' }, { put: 'citizen_5', seat: 'hall9' }, { put: 'citizen_6', seat: 'hall11' }, { put: 'reserve_1', seat: 'hall13' }, { put: 'reserve_2', seat: 'hall15' }];
const everyone: StageCue[] = [...officials, ...pool, { put: 'candidate_07', seat: 'hall2' }, { put: 'candidate_12', seat: 'hall4' }, { put: 'candidate_19', seat: 'hall8' }, { put: 'candidate_23', seat: 'hall6' }, { put: 'candidate_28', seat: 'hall10' }, { put: 'candidate_31', seat: 'hall12' }];
const PEOPLE = ['citizen_1', 'citizen_2', 'citizen_3', 'citizen_4', 'citizen_5', 'citizen_6', 'reserve_1', 'reserve_2'] as const;
const NINE: StageCue[] = [{ clear: true }, { put: 'presiding', seat: 'chief' }, { put: 'judge_a', seat: 'judgeA' }, { put: 'judge_b', seat: 'judgeB' }, { put: 'clerk', seat: 'clerk' }, { put: 'prosecutor', seat: 'cProsecutor' }, { put: 'defender', seat: 'cDefender' },
  { put: 'citizen_1', seat: 'citizen1' }, { put: 'citizen_2', seat: 'citizen2' }, { put: 'citizen_3', seat: 'citizen3' }, { put: 'citizen_4', seat: 'citizen4' }, { put: 'citizen_5', seat: 'citizen5' }, { put: 'citizen_6', seat: 'citizen6' }, { put: 'reserve_1', seat: 'reserve1' }, { put: 'reserve_2', seat: 'reserve2' }];
const ROOM: StageCue[] = [{ clear: true }, { put: 'judge_a_plain', seat: 'meetJudgeA' }, { put: 'judge_b_plain', seat: 'meetJudgeB' }, { put: 'citizen_1', seat: 'meet1' }, { put: 'citizen_2', seat: 'meet2' }, { put: 'citizen_3', seat: 'meet3' }, { put: 'citizen_4', seat: 'meet4' }, { put: 'citizen_5', seat: 'meet5' }, { put: 'citizen_6', seat: 'meet6' }, { put: 'reserve_1', seat: 'meet7' }, { put: 'reserve_2', seat: 'meet8' }];
const all = (thing: 'oath' | 'paper' | null): StageCue[] => PEOPLE.map(who => ({ hold: thing, who }));

const names: WarrantForm = {
  title: '個別詢問名單',
  head: [['案由', '殺人'], ['被告', '沈柏舟'], ['預定人數', '國民法官六人、備位二人']],
  rows: [
    { node: 'K1.ask.080', label: '07 號', ask: '女，三十八歲，家管。全體詢問時舉手，表示認識被害人。', mark: { out: '不選任', both: '不選任', keep: '留下' } },
    { node: 'K1.ask.130', label: '12 號', ask: '男，七十二歲，已經退休。', mark: { out: '不選任', stay: '留下', proof: '留下' } },
    { node: 'K1.ask.230', label: '19 號', ask: '女，三十一歲，國小老師。', mark: { keep: '留下', law: '不選任', class: '不選任' } },
    { node: 'K1.ask.340', label: '23 號', ask: '男，三十六歲，調查表寫「公務員」。', mark: { out: '不選任', traffic: '留下', promise: '留下' } },
    { node: 'K1.ask.430', label: '28 號', ask: '男，五十四歲，自己開店。全體詢問時舉手。', mark: { out: '不選任', wait: '不選任', keep: '留下' } },
    { node: 'K1.ask.530', label: '31 號', ask: '男，二十九歲，律師事務所的行政助理。', mark: { keep: '留下', link: '不選任', boss: '留下' } },
  ],
};

export const nodes: Node[] = [
  // ── 選任會場 ──
  { id: 'K1.open.010', scene: 'selection', cam: 'hall', step: '選任期日', stage: everyone, set: [{ set: ['role', 'judge.presiding'] }],
    text: '星期一早上，臺灣澄安地方法院的選任會場。候選國民法官坐成三排，沒有人說話。', next: 'K1.open.020' },
  { id: 'K1.open.020', cam: 'hallClerk', who: 'clerk', law: ['國法§24Ⅱ', '國法細則§60Ⅰ', '選任辦法§54Ⅰ'], text: '今天到了三十四位，分成兩組。這裡是第一組，另一組在隔壁看轉播。沈柏舟說他不來。', next: 'K1.open.030' },
  { id: 'K1.open.030', cam: 'hallClerk', who: 'clerk', law: ['國法§25Ⅰ'], text: '門口有兩位記者，想進來看怎麼選。要讓他們進來嗎？',
    choices: [
      { id: 'no', text: '不行，選任程序不公開。', verdict: 'ok', law: ['國法§25Ⅰ', '選任辦法§37'],
        why: '選任時會問到候選人的家庭、工作和想法，依法不公開。', next: 'K1.duty.010' },
      { id: 'back', text: '請他們坐最後一排，不要拍照。', verdict: 'flaw', law: ['國法§25Ⅰ', '選任辦法§42Ⅱ'],
        why: '不拍照也一樣。選任程序依法不公開，不是審判長可以隨意開放的。', next: 'K1.open.040' },
      { id: 'vote', text: '問大家介不介意，都不介意就讓他們進來。', verdict: 'flaw', law: ['國法§25Ⅰ', '選任辦法§37'],
        why: '不公開是法律的規定，不能用大家同意來代替。在場的人也不容易說出自己介意。', next: 'K1.open.040' },
    ] },
  { id: 'K1.open.040', cam: 'hallJudgeB', who: 'judge_b', text: '審判長，這個程序依法不公開。我請法警帶他們到外面等。', next: 'K1.duty.010' },

  { id: 'K1.duty.010', cam: 'hall', step: '告知義務', law: ['國法§26Ⅵ'], text: '三排人都看著你。開始詢問之前，第一件事是什麼？',
    choices: [
      { id: 'tell', text: '告訴大家要據實回答，也不能洩漏今天知道的秘密。', verdict: 'ok', law: ['國法§26Ⅳ', '國法§26Ⅴ', '國法§26Ⅵ'],
        why: '第一次詢問之前，法院要先告知據實陳述和保密的義務，還有違反的後果。', next: 'K1.duty.030' },
      { id: 'intro', text: '請大家輪流站起來，介紹自己。', verdict: 'flaw', law: ['國法§26Ⅵ', '國法§40Ⅰ'],
        why: '要先告知義務。而且姓名、住處這些資料要保密，不能請他們在大家面前說。', next: 'K1.duty.020' },
      { id: 'later', text: '先請檢察官發問，義務等選出來再說。', verdict: 'flaw', law: ['國法§26Ⅵ', '選任辦法§50Ⅱ'],
        why: '義務要在第一次詢問之前告知。問完才說，他們不會知道剛才的回答有多重要。', next: 'K1.duty.020' },
    ] },
  { id: 'K1.duty.020', cam: 'hallDefender', who: 'defender', law: ['國法§26Ⅵ'], text: '審判長，法院還沒有告知據實陳述和保密的義務。', next: 'K1.duty.030' },
  { id: 'K1.duty.030', cam: 'hall', who: 'presiding', law: ['國法§98①', '國法§99③'], text: '請據實回答，說謊可以處罰鍰。今天知道的秘密，出去以後也不能說，否則有刑責。', next: 'K1.name.010' },

  { id: 'K1.name.010', cam: 'hallClerk', who: 'clerk', law: ['國法§40Ⅰ'], text: '等一下請人回答的時候，要怎麼叫他們？',
    choices: [
      { id: 'code', text: '一律叫號碼，不要說出名字。', verdict: 'ok', law: ['國法§40Ⅰ', '選任辦法§72'],
        why: '候選人的個人資料不能公開。叫號碼，才不會讓別人知道他是誰。', next: 'K1.all.010' },
      { id: 'full', text: '叫全名，比較有禮貌。', verdict: 'flaw', law: ['國法§40Ⅰ', '選任辦法§72'],
        why: '姓名是要保密的個人資料。這是殺人案，更要讓他們能安心參與。', next: 'K1.name.020' },
      { id: 'last', text: '叫姓氏，加上先生、小姐。', verdict: 'flaw', law: ['國法§40Ⅰ', '選任辦法§72'],
        why: '姓氏加上長相，也可能認出是誰。用號碼最安全。', next: 'K1.name.020' },
    ] },
  { id: 'K1.name.020', cam: 'hallJudgeB', who: 'judge_b', text: '用號碼就好。他們住在這個城市，有人可能會在街上認出來。', next: 'K1.all.010' },

  // ── 全體詢問 ──
  { id: 'K1.all.010', cam: 'hall', step: '全體詢問', who: 'presiding', law: ['選任辦法§49Ⅰ', '選任辦法§52Ⅰ'], text: '這是一件殺人案。認識沈柏舟、羅永峻或何素雲的人，請舉手。', next: 'K1.all.020' },
  { id: 'K1.all.020', cam: 'hallTwo', stage: [{ hold: 'oath', who: 'candidate_07' }], law: ['選任辦法§52Ⅱ'], text: '07 號舉起手。你請她先不要說原因，等一下個別告訴你。', next: 'K1.all.030' },
  { id: 'K1.all.030', cam: 'hallProsecutor', stage: [{ hold: null, who: 'candidate_07' }], who: 'prosecutor', law: ['選任辦法§9Ⅱ②'], text: '我也想問大家：看過新聞之後，你覺得他有沒有做？',
    choices: [
      { id: 'stop', text: '制止，請檢察官換一個問題。', verdict: 'ok', law: ['選任辦法§9Ⅱ①', '選任辦法§9Ⅱ②'],
        why: '這是在打聽他們對這個案子的心證，也會讓其他人跟著有成見。', next: 'K1.all.050' },
      { id: 'hands', text: '可以，請大家用舉手的方式回答。', verdict: 'flaw', law: ['選任辦法§9Ⅱ①', '選任辦法§9Ⅱ②'],
        why: '這是在打聽心證。看到多少人舉手，本身就會影響其他人。', next: 'K1.all.040' },
      { id: 'paper', text: '改成寫在紙上，不要公開回答。', verdict: 'flaw', law: ['選任辦法§9Ⅱ②'],
        why: '問題不在公不公開。檢察官和辯護人都不能在選任的時候打聽個案的心證。', next: 'K1.all.040' },
    ] },
  { id: 'K1.all.040', cam: 'hallDefender', who: 'defender', law: ['選任辦法§53Ⅰ'], text: '異議。這是在打聽每個人的心證，請審判長限制。', next: 'K1.all.045' },
  { id: 'K1.all.045', cam: 'hallProsecutor', who: 'presiding', law: ['選任辦法§53Ⅱ'], text: '異議有理由。這一題大家不用回答，請檢察官換一個問題。', next: 'K1.all.050' },
  { id: 'K1.all.050', cam: 'hallProsecutor', who: 'prosecutor', text: '那我換個方式問。有沒有人覺得，自己沒辦法只看法庭上的證據？', next: 'K1.all.060' },
  { id: 'K1.all.060', cam: 'hallTen', stage: [{ hold: 'oath', who: 'candidate_28' }], text: '28 號馬上舉手，舉得很高。檢察官和辯護人同時低頭寫字。', next: 'K1.all.070' },
  { id: 'K1.all.070', cam: 'hallDefender', stage: [{ hold: null, who: 'candidate_28' }], who: 'defender', law: ['國法§26Ⅱ', '國法§26Ⅲ'], text: '辯方也想個別問 23 號和 31 號。他們在調查表上寫的職業，要再確認。', next: 'K1.ask.010' },

  // ── 個別詢問 ──
  { id: 'K1.ask.010', fade: true, cam: 'asked', step: '個別詢問', stage: [...officials, { put: 'candidate_07', seat: 'asked' }, { lay: 'no07', at: 'asked' }], law: ['選任辦法§52Ⅱ'], text: '其他人先到隔壁休息，一次只留一位。07 號坐下來，雙手放在腿上。', next: 'K1.ask.020' },
  { id: 'K1.ask.020', cam: 'asked', who: 'candidate_07', text: '何素雲是我表姊。小時候放暑假，我都住她家。', next: 'K1.ask.030' },
  { id: 'K1.ask.030', cam: 'asked', who: 'candidate_07', text: '我會努力公平。我只是很想知道，那天晚上到底發生什麼事。', next: 'K1.ask.080' },
  { id: 'K1.ask.080', cam: 'asked', law: ['國法§15②', '國法§27Ⅰ'], text: '07 號，你怎麼決定？', widget: { kind: 'warrant', form: names },
    choices: [
      { id: 'out', text: '裁定不選任。', verdict: 'ok', law: ['國法§15②', '國法§27Ⅰ'],
        why: '表姊妹是四親等的血親。八親等以內的血親，依法不能擔任這件案子的國民法官。', set: [set('c07', 'out')], next: 'K1.ask.090' },
      { id: 'keep', text: '她說會努力公平，留下來。', verdict: 'illegal', err: 'ERR_SELECTION', law: ['國法§15②', '國法§27Ⅰ'],
        why: '被害人八親等以內的血親，依法不能擔任。她願意公平，也不能改變這件事。', set: [set('c07', 'keep')], next: 'K1.ask.095' },
      { id: 'both', text: '問檢察官和辯護人，都同意才排除。', verdict: 'flaw', law: ['國法§15②', '國法§27Ⅰ'],
        why: '有依法不能擔任的情形，法院就要裁定不選任，不需要雙方同意。', set: [set('c07', 'out')], next: 'K1.ask.085' },
    ] },
  { id: 'K1.ask.085', cam: 'hallProsecutor', who: 'prosecutor', law: ['國法§27Ⅰ'], text: '檢方沒有意見。不過這是法律的規定，審判長可以直接決定。', next: 'K1.ask.090' },
  { id: 'K1.ask.090', if: is('c07', 'out'), cam: 'asked', anim: { candidate_07: 'nod' }, law: ['選任辦法§64Ⅰ'], text: '你告訴她，這是法律的規定，不是她不好。她點點頭，很久才站起來。', next: 'K1.ask.110' },
  { id: 'K1.ask.095', if: is('c07', 'keep'), cam: 'hallDefender', who: 'defender', law: ['選任辦法§56Ⅲ'], text: '07 號是被害人的表妹。辯方認為應該排除，請記明筆錄。', next: 'K1.ask.110' },

  { id: 'K1.ask.110', fade: true, cam: 'asked', stage: [...officials, { put: 'candidate_12', seat: 'asked' }, { lay: 'no12', at: 'asked' }], text: '12 號七十二歲。他坐下之前，先向你鞠了一個躬。', next: 'K1.ask.120' },
  { id: 'K1.ask.120', cam: 'asked', who: 'candidate_12', text: '審判長，我年紀大了，坐不了一整天。我可以不要參加嗎？', next: 'K1.ask.130' },
  { id: 'K1.ask.130', cam: 'asked', law: ['國法§16Ⅰ①', '國法§27Ⅱ'], text: '12 號，你怎麼決定？', widget: { kind: 'warrant', form: names },
    choices: [
      { id: 'out', text: '准許，裁定不選任。', verdict: 'ok', law: ['國法§16Ⅰ①', '國法§27Ⅱ'],
        why: '年滿七十歲可以拒絕擔任。他有說出來，法院就要裁定不選任。', set: [set('c12', 'out')], next: 'K1.ask.140' },
      { id: 'stay', text: '人都來了，請他盡量配合。', verdict: 'flaw', law: ['國法§16Ⅰ①', '國法§27Ⅱ'],
        why: '年滿七十歲，法律讓他自己決定。他說不參加，就不能勉強。', set: [set('c12', 'keep')], next: 'K1.ask.145' },
      { id: 'proof', text: '請他補一張診斷書，才能准許。', verdict: 'flaw', law: ['國法§16Ⅰ①', '國法§27Ⅱ'],
        why: '他可以拒絕，是因為年滿七十歲，不是因為生病。不需要診斷書。', set: [set('c12', 'keep')], next: 'K1.ask.145' },
    ] },
  { id: 'K1.ask.140', if: is('c12', 'out'), cam: 'asked', who: 'candidate_12', text: '謝謝審判長。那我回去看新聞，看你們怎麼判。', next: 'K1.ask.210' },
  { id: 'K1.ask.145', if: is('c12', 'keep'), cam: 'hallJudgeB', who: 'judge_b', law: ['國法§16Ⅰ①'], text: '滿七十歲就可以拒絕，不用再找其他理由。我們還是讓他回去吧。', set: [set('c12', 'out')], next: 'K1.ask.210' },

  { id: 'K1.ask.210', fade: true, cam: 'asked', stage: [...officials, { put: 'candidate_19', seat: 'asked' }, { lay: 'no19', at: 'asked' }], text: '19 號是國小老師。她坐得很直，像是等著被叫起來回答問題。', next: 'K1.ask.220' },
  { id: 'K1.ask.220', cam: 'asked', who: 'candidate_19', text: '我知道老師可以不參加。可是我想參加，代課的老師也找好了。', next: 'K1.ask.230' },
  { id: 'K1.ask.230', cam: 'asked', law: ['國法§16Ⅰ②', '國法§27Ⅱ'], text: '19 號，你怎麼決定？', widget: { kind: 'warrant', form: names },
    choices: [
      { id: 'keep', text: '讓她留下來。', verdict: 'ok', law: ['國法§16Ⅰ②', '國法§27Ⅱ'],
        why: '老師是「可以拒絕」，不是「不能擔任」。她自己願意，就沒有理由排除。', set: [set('c19', 'keep')], next: 'K1.ask.240' },
      { id: 'law', text: '老師依法不能擔任，裁定不選任。', verdict: 'flaw', law: ['國法§16Ⅰ②', '國法§27Ⅱ'],
        why: '老師是「可以拒絕」，不是「不能擔任」。要她自己說不參加，才能裁定不選任。', set: [set('c19', 'out')], next: 'K1.ask.245' },
      { id: 'class', text: '學生比較重要，請她回去上課。', verdict: 'flaw', law: ['國法§16Ⅰ②', '國法§27Ⅱ'],
        why: '要不要用這個理由拒絕，由她自己決定。法院不能替她做選擇。', set: [set('c19', 'out')], next: 'K1.ask.245' },
    ] },
  { id: 'K1.ask.240', if: is('c19', 'keep'), cam: 'asked', who: 'candidate_19', law: ['國法§26Ⅴ'], text: '謝謝。我答應過學生，回去要講給他們聽……可以講的部分。', next: 'K1.ask.310' },
  { id: 'K1.ask.245', if: is('c19', 'out'), cam: 'hallJudgeB', who: 'judge_b', law: ['國法§16Ⅰ②'], text: '那是她可以拒絕的理由，不是我們可以排除她的理由。可惜了。', next: 'K1.ask.310' },

  { id: 'K1.ask.310', fade: true, cam: 'asked', stage: [...officials, { put: 'candidate_23', seat: 'asked' }, { lay: 'no23', at: 'asked' }], who: 'presiding', text: '23 號，你在調查表上寫「公務員」。請問在哪個機關，做什麼工作？', next: 'K1.ask.320' },
  { id: 'K1.ask.320', cam: 'asked', who: 'candidate_23', text: '……派出所。我是警察，不過我只管交通，跟刑案沒有關係。', next: 'K1.ask.340' },
  { id: 'K1.ask.340', cam: 'asked', law: ['國法§14④', '國法§27Ⅰ'], text: '23 號，你怎麼決定？', widget: { kind: 'warrant', form: names },
    choices: [
      { id: 'out', text: '裁定不選任。', verdict: 'ok', law: ['國法§14④', '國法§27Ⅰ'],
        why: '現職警察依法不能擔任國民法官，負責什麼業務都一樣。', set: [set('c23', 'out')], next: 'K1.ask.350' },
      { id: 'traffic', text: '他不辦刑案，留下來。', verdict: 'flaw', law: ['國法§14④', '國法§27Ⅰ'],
        why: '法律排除的是所有現職警察，不看他負責什麼業務。', set: [set('c23', 'keep')], next: 'K1.ask.355' },
      { id: 'promise', text: '請他保證不問同事案情，就可以留下。', verdict: 'flaw', law: ['國法§14④', '國法§27Ⅰ'],
        why: '警察依法就不能擔任，不能用保證來代替。', set: [set('c23', 'keep')], next: 'K1.ask.355' },
    ] },
  { id: 'K1.ask.350', if: is('c23', 'out'), cam: 'asked', anim: { candidate_23: 'stand' }, text: '23 號站起來，差一點就要敬禮。他想了一下，改成點頭。', next: 'K1.ask.410' },
  { id: 'K1.ask.355', if: is('c23', 'keep'), cam: 'hallDefender', who: 'defender', law: ['國法§14④'], text: '警察依法不能擔任，管交通也是警察。辯方不同意，請記明筆錄。', next: 'K1.ask.410' },

  { id: 'K1.ask.410', fade: true, cam: 'asked', stage: [...officials, { put: 'candidate_28', seat: 'asked' }, { lay: 'no28', at: 'asked' }], who: 'candidate_28', text: '我老實說，看新聞就知道他有罪。誰來講都一樣。', next: 'K1.ask.420' },
  { id: 'K1.ask.420', cam: 'asked', who: 'presiding', law: ['國法細則§41'], text: '如果法庭上的證據，和新聞說的不一樣呢？', next: 'K1.ask.425' },
  { id: 'K1.ask.425', cam: 'asked', who: 'candidate_28', text: '新聞都拍到他的車了，還要看什麼證據？', next: 'K1.ask.430' },
  { id: 'K1.ask.430', cam: 'asked', law: ['國法§15⑨', '國法§27Ⅰ'], text: '28 號，你怎麼決定？', widget: { kind: 'warrant', form: names },
    choices: [
      { id: 'out', text: '裁定不選任。', verdict: 'ok', law: ['國法§15⑨', '國法§27Ⅰ'],
        why: '他說得很清楚，不會看證據就已經有結論。這是很難公正審判的具體情形。', set: [set('c28', 'out')], next: 'K1.ask.440' },
      { id: 'keep', text: '每個人都有自己的看法，留下來。', verdict: 'illegal', err: 'ERR_SELECTION', law: ['國法§15⑨', '國法§27Ⅰ'],
        why: '有看法沒關係，但是他說連證據都不用看。這樣的人不能擔任這件案子的國民法官。', set: [set('c28', 'keep')], next: 'K1.ask.445' },
      { id: 'wait', text: '請他到外面想一想，等一下再問一次。', verdict: 'flaw', law: ['國法§15⑨', '國法§27Ⅰ'],
        why: '你已經再問過他一次，他的回答一樣。該排除的時候就要排除，不能等他改口。', set: [set('c28', 'out')], next: 'K1.ask.435' },
    ] },
  { id: 'K1.ask.435', cam: 'asked', who: 'candidate_28', text: '不用想了，我想得很清楚。', next: 'K1.ask.440' },
  { id: 'K1.ask.440', if: is('c28', 'out'), cam: 'asked', law: ['選任辦法§64Ⅰ'], text: '你謝謝他說實話。28 號愣了一下，好像沒想過會聽到這一句。', next: 'K1.ask.510' },
  { id: 'K1.ask.445', if: is('c28', 'keep'), cam: 'hallDefender', who: 'defender', law: ['選任辦法§56Ⅲ'], text: '他已經說了不看證據。辯方聲請裁定不選任，請記明筆錄。', next: 'K1.ask.510' },

  { id: 'K1.ask.510', fade: true, cam: 'asked', stage: [...officials, { put: 'candidate_31', seat: 'asked' }, { lay: 'no31', at: 'asked' }], who: 'candidate_31', text: '我在律師事務所上班。我不是律師，就是排行程、影印、訂便當。', next: 'K1.ask.520' },
  { id: 'K1.ask.520', cam: 'hallProsecutor', who: 'prosecutor', text: '審判長，律師不能擔任國民法官。他每天都和律師一起工作。', next: 'K1.ask.530' },
  { id: 'K1.ask.530', cam: 'asked', law: ['國法§14⑦', '國法細則§36Ⅰ'], text: '31 號，你怎麼決定？', widget: { kind: 'warrant', form: names },
    choices: [
      { id: 'keep', text: '他不是律師，留下來。', verdict: 'ok', law: ['國法§14⑦', '國法細則§36Ⅰ'],
        why: '法律排除的是領過律師證書的人，不包括事務所的行政助理。檢察官不放心，還有不附理由的名額。', set: [set('c31', 'keep')], next: 'K1.ask.540' },
      { id: 'link', text: '和律師太接近，裁定不選任。', verdict: 'flaw', law: ['國法§14⑦', '國法細則§36Ⅰ'],
        why: '法律排除的是領過律師證書的人。沒有法律規定的理由，法院不能自己排除。', set: [set('c31', 'out')], next: 'K1.ask.545' },
      { id: 'boss', text: '先請他說出事務所和老闆的名字，再決定。', verdict: 'flaw', law: ['選任辦法§9Ⅱ③', '國法細則§36Ⅰ'],
        why: '要確認的是他有沒有律師證書，還有事務所和本案有沒有關係。不需要說出老闆是誰。', set: [set('c31', 'keep')], next: 'K1.ask.535' },
    ] },
  { id: 'K1.ask.535', cam: 'hallDefender', who: 'defender', text: '問他的事務所有沒有接過本案就夠了。名字不需要說。', next: 'K1.ask.540' },
  { id: 'K1.ask.540', if: is('c31', 'keep'), cam: 'asked', who: 'candidate_31', text: '我們沒有接過這件案子。我是看到通知書，才知道要審什麼。', next: 'K1.strike.010' },
  { id: 'K1.ask.545', if: is('c31', 'out'), cam: 'hallDefender', who: 'defender', law: ['國法§14⑦'], text: '法律排除的是律師，不是在事務所上班的每一個人。請記明筆錄。', next: 'K1.strike.010' },

  // ── 不附理由不選任 ──
  { id: 'K1.strike.010', fade: true, cam: 'hallClerk', step: '不附理由不選任', stage: officials, who: 'clerk', law: ['國法§28Ⅰ', '選任辦法§60Ⅰ'], text: '審判長，接下來雙方可以不說理由，請法院不選某個人。各自最多四位。', next: 'K1.strike.020' },
  { id: 'K1.strike.020', cam: 'hallClerk', law: ['國法§28Ⅲ'], text: '誰先提出？',
    choices: [
      { id: 'pros', text: '檢察官先，再換辯護人，一人一次輪流。', verdict: 'ok', law: ['國法§28Ⅲ', '選任辦法§61Ⅰ'],
        why: '雙方都要提出時，由檢察官先開始，再交互進行。', next: 'K1.strike.030' },
      { id: 'def', text: '辯護人先，這樣對被告比較公平。', verdict: 'flaw', law: ['國法§28Ⅲ', '選任辦法§61Ⅰ'],
        why: '法律規定由檢察官先聲請。後面的人看得到前面的選擇，這個順序對被告並不吃虧。', next: 'K1.strike.025' },
      { id: 'four', text: '檢察官一次說完四位，再換辯護人。', verdict: 'flaw', law: ['國法§28Ⅲ', '選任辦法§61Ⅲ'],
        why: '要交互進行，不是一方全部說完才換另一方。', next: 'K1.strike.025' },
    ] },
  { id: 'K1.strike.025', cam: 'hallJudgeB', who: 'judge_b', law: ['國法§28Ⅲ'], text: '依法是檢察官先，再交互進行，一次一位。', next: 'K1.strike.030' },
  { id: 'K1.strike.030', if: is('c31', 'keep'), cam: 'hallProsecutor', who: 'prosecutor', law: ['國法§28Ⅰ'], text: '檢方聲請不選任 31 號。', next: 'K1.strike.031' },
  { id: 'K1.strike.031', if: is('c31', 'out'), cam: 'hallProsecutor', who: 'prosecutor', law: ['國法§28Ⅰ'], text: '檢方聲請不選任 06 號。', next: 'K1.strike.040' },
  { id: 'K1.strike.040', cam: 'hallProsecutor', law: ['國法§28Ⅳ'], text: '檢察官說完就坐下，沒有說明理由。你怎麼處理？',
    choices: [
      { id: 'grant', text: '照聲請，裁定不選任。', verdict: 'ok', law: ['國法§28Ⅰ', '國法§28Ⅳ'],
        why: '這是雙方各有四個的名額，不需要理由。提出來，法院就應該裁定不選任。', next: 'K1.strike.050' },
      { id: 'why', text: '請檢察官說明為什麼。', verdict: 'flaw', law: ['國法§28Ⅰ', '國法§28Ⅳ'],
        why: '「不附理由」就是不用說明。要求說理由，這個制度就沒有意義了。', next: 'K1.strike.045' },
      { id: 'deny', text: '他沒有不能擔任的情形，駁回。', verdict: 'flaw', law: ['國法§28Ⅰ', '國法§28Ⅳ'],
        why: '這和前面的裁定不同，本來就不需要有不能擔任的情形。法院應該准許。', next: 'K1.strike.045' },
    ] },
  { id: 'K1.strike.045', cam: 'hallDefender', who: 'defender', law: ['國法§28Ⅳ'], text: '不附理由，就是不用說明。等一下辯方提出來，也不會說明。', next: 'K1.strike.050' },
  { id: 'K1.strike.050', if: is('c28', 'keep'), cam: 'hallDefender', set: [set('used', 'some')], who: 'defender', law: ['國法§28Ⅰ'], text: '那辯方只好用名額。聲請不選任 28 號。', next: 'K1.strike.052' },
  { id: 'K1.strike.052', if: is('c07', 'keep'), cam: 'hallDefender', set: [set('used', 'some')], who: 'defender', law: ['國法§28Ⅰ'], text: '還有 07 號，辯方也聲請不選任。', next: 'K1.strike.054' },
  { id: 'K1.strike.054', if: is('c23', 'keep'), cam: 'hallDefender', set: [set('used', 'some')], who: 'defender', law: ['國法§28Ⅰ'], text: '辯方聲請不選任 23 號。', next: 'K1.strike.056' },
  { id: 'K1.strike.056', if: { flag: 'f.k1.used' }, cam: 'hallDefender', law: ['國法§28Ⅰ'], text: '辯方的名額，用在本來就該排除的人身上。其他想排除的人，就排不掉了。', next: 'K1.strike.060' },
  { id: 'K1.strike.060', if: not({ flag: 'f.k1.used' }), cam: 'hallDefender', set: [set('used', 'one')], who: 'defender', law: ['國法§28Ⅰ'], text: '辯方聲請不選任 04 號。', next: 'K1.strike.070' },
  { id: 'K1.strike.070', cam: 'hallProsecutor', who: 'prosecutor', law: ['選任辦法§60Ⅱ'], text: '檢方沒有其他聲請了。', next: 'K1.draw.001' },

  // ── 抽籤 ──
  { id: 'K1.draw.001', fade: true, cam: 'hall', step: '抽籤', stage: [...officials, ...pool], next: 'K1.draw.002' },
  { id: 'K1.draw.002', if: is('c19', 'keep'), stage: [{ put: 'candidate_19', seat: 'hall8' }], next: 'K1.draw.010' },
  { id: 'K1.draw.010', cam: 'hall', law: ['國法§29Ⅰ'], text: '留下來的人回到會場，另一組在隔壁看轉播。要從他們當中，選出六位國民法官和兩位備位。', next: 'K1.draw.020' },
  { id: 'K1.draw.020', cam: 'hallClerk', who: 'clerk', law: ['國法§29Ⅰ'], text: '審判長，要怎麼選？',
    choices: [
      { id: 'draw', text: '現在就抽籤，讓大家都看得到。', verdict: 'ok', law: ['國法§29Ⅰ', '選任辦法§65Ⅰ'],
        why: '國民法官要用抽籤選出來，而且要當場操作。', next: 'K1.draw.040' },
      { id: 'pick', text: '我來挑六位看起來最穩重的。', verdict: 'flaw', law: ['國法§29Ⅰ'],
        why: '法律規定用抽籤。由法院挑人，選出來的就是法官喜歡的人，不是一般的國民。', next: 'K1.draw.030' },
      { id: 'later', text: '我們回辦公室抽，再打電話通知。', verdict: 'flaw', law: ['選任辦法§65Ⅰ'],
        why: '抽籤要當場操作。大家看得到過程，才會相信結果。', next: 'K1.draw.030' },
    ] },
  { id: 'K1.draw.030', cam: 'hallJudgeB', who: 'judge_b', law: ['國法§29Ⅰ', '選任辦法§65Ⅰ'], text: '要當場抽籤才可以。箱子已經準備好了，請書記官拿過來。', next: 'K1.draw.040' },
  { id: 'K1.draw.040', cam: 'askedTop', stage: [{ lay: 'drawBox', at: 'asked' }], text: '號碼卡都放進透明的抽籤箱。書記官在大家面前，把手伸進去攪了幾下。', next: 'K1.draw.050' },
  { id: 'K1.draw.050', cam: 'askedTop', stage: [{ lay: 'drawn3', at: 'asked' }], text: '第一張，08 號。接著是 14 號、02 號。後排有人倒吸了一口氣。', next: 'K1.draw.060' },
  { id: 'K1.draw.060', cam: 'askedTop', stage: [{ lay: 'drawn6', at: 'asked' }], law: ['國法§29Ⅰ'], text: '26 號、17 號、05 號。六位國民法官到齊了。', next: 'K1.draw.070' },
  { id: 'K1.draw.070', cam: 'askedTop', stage: [{ lay: 'drawn8', at: 'asked' }], law: ['國法§29Ⅱ'], text: '再抽兩張：20 號、11 號，依順序是備位 1 號和備位 2 號。', next: 'K1.draw.080' },
  { id: 'K1.draw.080', if: is('c19', 'keep'), cam: 'hall', text: '19 號沒有抽到。她還是跟著大家拍手，看起來有點失望。', next: 'K1.draw.090' },
  { id: 'K1.draw.090', cam: 'hallClerk', stage: [{ lay: null, at: 'asked' }], who: 'clerk', law: ['選任辦法§66Ⅰ'], text: '從現在起，改用新的代號：國民法官 1 號到 6 號，備位 1 號、2 號。', next: 'K1.oath.010' },

  // ── 宣誓 ──
  { id: 'K1.oath.010', fade: true, scene: 'courtCitizen', cam: 'nine', step: '宣誓', date: '2027-06-07 11:30', stage: NINE, text: '國民法官法庭。法檯是圓弧形的，你坐中間，兩邊是法官，再過去是六位國民法官。', next: 'K1.oath.015' },
  { id: 'K1.oath.015', cam: 'nineRight', text: '最外側是備位。法官穿著法袍，他們穿著早上出門的那套衣服，坐在同樣高的位子上。', next: 'K1.oath.020' },
  { id: 'K1.oath.020', cam: 'clerk', who: 'clerk', law: ['國法§65Ⅰ'], text: '審判長，接下來是宣誓。要怎麼進行？',
    choices: [
      { id: 'all', text: '請大家起立、舉右手，一起宣讀誓詞。', verdict: 'ok', law: ['宣誓辦法§7', '宣誓辦法§8'],
        why: '宣誓可以全體一起做。要站著，右手向上伸直，手掌放開向前。', next: 'K1.oath.030' },
      { id: 'name', text: '一位一位來，先唸自己的名字，再宣讀。', verdict: 'flaw', law: ['宣誓辦法§7', '宣誓辦法§13'],
        why: '一位一位來可以，但不能讓他們唸出名字。檢察官和辯護人都在場。', next: 'K1.oath.025' },
      { id: 'skip', text: '時間晚了，開庭之後再找時間補。', verdict: 'flaw', law: ['國法§65Ⅰ', '宣誓辦法§18Ⅰ'],
        why: '宣誓要在第一次審判期日之前完成。沒有宣誓，就不能執行職務。', next: 'K1.oath.025' },
    ] },
  { id: 'K1.oath.025', cam: 'clerk', who: 'clerk', law: ['國法§65Ⅰ', '宣誓辦法§13'], text: '審判長，開庭前就要宣誓完，名字也不能唸出來。誓詞準備好了，現在就可以開始。', next: 'K1.oath.030' },
  { id: 'K1.oath.030', cam: 'nine', stage: [{ all: 'stand' }, ...all('oath')], law: ['宣誓辦法§8'], text: '八個人站起來，舉起右手，向上伸直。', next: 'K1.oath.040' },
  { id: 'K1.oath.040', cam: 'nineLeft', law: ['宣誓辦法§9'], text: '他們一起宣讀：會公平誠實地審判，只依據法律和證據，不受干涉，也會保守秘密。', next: 'K1.oath.050' },
  { id: 'K1.oath.050', cam: 'nineRight', text: '2 號的手有點抖。唸到最後一句，聲音穩了下來。', next: 'K1.oath.060' },
  { id: 'K1.oath.060', cam: 'nineLeft', stage: [{ all: 'sit' }, ...all('paper')], law: ['宣誓辦法§15'], text: '書記官發下證書。從頭到尾，沒有人唸出他們的名字。', next: 'K1.brief.010' },

  // ── 審前說明 ──
  { id: 'K1.brief.010', fade: true, scene: 'briefing', cam: 'meeting', step: '審前說明', date: '2027-06-07 13:30', stage: [...ROOM, ...all(null)], law: ['國法§66Ⅰ', '國法細則§178Ⅱ'], text: '下午的會議室。三位法官都脫下法袍，和大家圍著同一張桌子。', next: 'K1.brief.020' },
  { id: 'K1.brief.020', cam: 'meeting', law: ['國法§66Ⅰ', '國法細則§183Ⅰ'], text: '明天就要開庭了。今天要先向他們說明哪些事？',
    widget: { kind: 'cards', done: '開始說明', cards: [
      { id: 'steps', text: '審判怎麼進行' }, { id: 'proof', text: '檢察官手上有哪些證據' }, { id: 'power', text: '國民法官能做什麼、不能做什麼' },
      { id: 'innocent', text: '不能證明有罪，就要判無罪' }, { id: 'advice', text: '大家提供意見，最後由法官決定' }, { id: 'element', text: '殺人和傷害致死，差在哪裡' },
      { id: 'silent', text: '被告不說話，可以想想為什麼' }, { id: 'time', text: '開庭四天，每天的時間' }, { id: 'care', text: '身體不舒服、有壓力，怎麼求助' } ],
      rules: [{ has: ['proof'], to: 'evidence' }, { has: ['silent'], to: 'silent' }, { has: ['advice'], to: 'advice' }, { lacks: ['steps', 'power', 'innocent', 'element', 'time', 'care'], to: 'few' }, { to: 'full' }] },
    choices: [
      { id: 'full', text: '向國民法官說明審判的規則。', verdict: 'ok', law: ['國法§66Ⅰ', '國法細則§182'],
        why: '程序、權限和義務、刑事審判的原則、罪名的意思、需要的時間和其他該注意的事，都說到了。', set: [set('brief', 'full')], next: 'K1.brief.040' },
      { id: 'few', text: '向國民法官說明審判的規則。', verdict: 'flaw', law: ['國法§66Ⅰ'],
        why: '法律規定要說明的事有好幾項。漏掉的，他們明天就要自己猜。', set: [set('brief', 'few')], next: 'K1.brief.030' },
      { id: 'advice', text: '向國民法官說明審判的規則。', verdict: 'flaw', law: ['國法§8', '國法§82Ⅰ'],
        why: '國民法官不是提供意見的人。認定事實和決定刑度時，他們的票和法官一樣重。', set: [set('brief', 'advice')], next: 'K1.brief.032' },
      { id: 'silent', text: '向國民法官說明審判的規則。', verdict: 'illegal', err: 'ERR_PREJUDICE', law: ['國法細則§183Ⅱ', '刑訴§156Ⅳ'],
        why: '保持沉默是被告的權利。這樣說，會讓他們還沒開庭就懷疑被告。', set: [set('brief', 'silent')], next: 'K1.brief.034' },
      { id: 'evidence', text: '向國民法官說明審判的規則。', verdict: 'illegal', err: 'ERR_PREJUDICE', law: ['國法細則§183Ⅱ'],
        why: '審前說明不能提到證據的內容。證據要在法庭上，由雙方提出來給大家看。', set: [set('brief', 'evidence')], next: 'K1.brief.036' },
    ] },
  { id: 'K1.brief.030', if: is('brief', 'few'), cam: 'meetJudgeA', who: 'judge_a_plain', text: '還有幾件事沒有說到，我來補充。', next: 'K1.brief.032' },
  { id: 'K1.brief.032', if: is('brief', 'advice'), cam: 'meetJudgeA', who: 'judge_a_plain', law: ['國法§8'], text: '我更正一下。大家不是提供意見，你們的一票，和我們的一票一樣重。', next: 'K1.brief.034' },
  { id: 'K1.brief.034', if: is('brief', 'silent'), cam: 'meetJudgeA', who: 'judge_a_plain', law: ['刑訴§156Ⅳ'], text: '被告可以不說話。不能因為他不說，就往壞的地方想。剛才那句，請大家忘掉。', next: 'K1.brief.036' },
  { id: 'K1.brief.036', if: is('brief', 'evidence'), cam: 'meetJudgeA', who: 'judge_a_plain', law: ['國法細則§183Ⅱ'], text: '審判長，證據要等開庭才能說。現在先聽到，大家就有印象了。', next: 'K1.brief.040' },
  { id: 'K1.brief.040', cam: 'wall', stage: [{ screen: 'schedule' }], law: ['國法§66Ⅰ⑤', '國法§68'], text: '牆上是審理計畫。六月八日到十一日，連續四天。', next: 'K1.brief.050' },

  { id: 'K1.brief.050', cam: 'meet3', who: 'citizen_3', law: ['國法細則§182③'], text: '我可以先上網查一下這個案子嗎？這樣明天比較聽得懂。',
    choices: [
      { id: 'no', text: '不行。只能用法庭上看到、聽到的來判斷。', verdict: 'ok', law: ['國法細則§182③'],
        why: '審判只能依據法庭上的證據。網路上的說法，雙方都沒有機會反駁。', set: [set('web', 'no')], next: 'K1.brief.060' },
      { id: 'quiet', text: '可以，不要告訴別人就好。', verdict: 'flaw', law: ['國法細則§182③'],
        why: '問題不在告訴別人。自己先看過網路上的說法，就已經受到影響了。', set: [set('web', 'yes')], next: 'K1.brief.055' },
      { id: 'news', text: '看新聞就好，不要看留言。', verdict: 'flaw', law: ['國法細則§182③'],
        why: '新聞也是法庭外的資訊。報導對不對，沒有經過檢察官和辯護人的檢驗。', set: [set('web', 'yes')], next: 'K1.brief.055' },
    ] },
  { id: 'K1.brief.055', cam: 'meetJudgeA', who: 'judge_a_plain', law: ['國法細則§182③'], text: '最好完全不要查。我們三個也一樣，只看法庭上的證據。', next: 'K1.brief.060' },
  { id: 'K1.brief.060', cam: 'meet2', who: 'citizen_2', law: ['國法§66Ⅱ', '國法§73Ⅰ'], text: '那聽不懂的時候怎麼辦？我怕問了很丟臉。',
    choices: [
      { id: 'ask', text: '隨時可以問我。想問證人，先告訴我就可以。', verdict: 'ok', law: ['國法§66Ⅱ', '國法§73Ⅰ', '國法細則§177Ⅰ'],
        why: '有疑問可以請審判長說明。證人問完之後，也可以告訴審判長，自己問或請審判長問。', next: 'K1.brief.070' },
      { id: 'note', text: '先記下來，評議的時候再一起問。', verdict: 'flaw', law: ['國法§66Ⅱ'],
        why: '到了評議，證人已經離開了。聽不懂的地方，當場就可以請審判長說明。', next: 'K1.brief.065' },
      { id: 'trust', text: '聽不懂的地方，相信法官就好。', verdict: 'flaw', law: ['國法§9Ⅰ', '國法§66Ⅱ'],
        why: '國民法官要獨立判斷。聽不懂還跟著投票，等於只有三個人在審判。', next: 'K1.brief.065' },
    ] },
  { id: 'K1.brief.065', cam: 'meetJudgeB', who: 'judge_b_plain', law: ['國法§66Ⅱ'], text: '當場問就好。你聽不懂的地方，旁邊的人多半也聽不懂。', next: 'K1.brief.070' },
  { id: 'K1.brief.070', cam: 'meet5', who: 'citizen_5', text: '那……如果要不要判死刑，也是我們決定嗎？我怕我說不出口。',
    choices: [
      { id: 'step', text: '會一步一步來。先看證據，每個人的意見都會有時間說。', verdict: 'ok', law: ['國法§82Ⅰ', '國法§82Ⅲ'],
        why: '評議會先討論事實，再談法律，最後才是刑度。審判長要讓每個人有充分的機會說話。', set: [set('five', true)], next: 'K1.brief.080' },
      { id: 'pass', text: '說不出口就跳過，讓其他人決定。', verdict: 'flaw', law: ['國法§82Ⅵ', '國法§101②'],
        why: '每個人都要說出自己的意見。無正當理由拒絕表示意見，還可以處罰鍰。', next: 'K1.brief.075' },
      { id: 'rare', text: '不用擔心，現在很少判死刑了。', verdict: 'flaw', law: ['國法細則§183Ⅱ', '國法§82Ⅲ'],
        why: '還沒開庭就談判刑的結果，會讓人先有想法。他需要知道的是，評議會怎麼進行。', next: 'K1.brief.075' },
    ] },
  { id: 'K1.brief.075', cam: 'meetJudgeA', who: 'judge_a_plain', law: ['國法§82Ⅰ'], text: '不用今天就想那麼遠。先看證據，再討論他有沒有做，最後才談刑度。', next: 'K1.brief.080' },
  { id: 'K1.brief.080', cam: 'meeting', stage: [{ screen: null }], text: '散會了，還沒有人站起來。早上九點，他們還是互不認識的八個人。', next: 'K1.brief.090' },
  { id: 'K1.brief.090', cam: 'meeting', who: 'presiding', law: ['國法細則§182⑥', '國法細則§182⑦'], text: '這幾天請不要私下討論案子，也不要告訴家人。明天早上九點，我們法庭見。', next: 'END' },
];

const ALL: RoleId[] = ['presiding', 'judge_a', 'judge_b'];
const seen = (n: string): Cond => ({ flag: 'f.k1.c' + n });
const row = (n: string, reason: string, stays: string) => [{ if: is('c' + n, 'out'), text: `${n} 號：不選任。${reason}` }, { if: is('c' + n, 'keep'), text: `${n} 號：留下。${stays}` }];
export const docs: Doc[] = [
  { id: 'k1.plan', title: '選任期日的流程', for: ALL,
    body: ['一、告知據實陳述和保密的義務。', '二、全體詢問，再個別詢問。', '三、裁定不選任：不能擔任的人、可以拒絕而且拒絕的人。', '四、雙方不附理由聲請不選任，各自最多四位。', '五、抽籤：國民法官六位，備位兩位。', '全程不公開，只用號碼稱呼。'] },
  { id: 'k1.asked', title: '個別詢問的結果', for: ALL, if: seen('07'),
    body: [...row('07', '被害人的表妹。', '辯護人不同意，已記明筆錄。'), ...row('12', '年滿七十歲，本人拒絕。', ''), ...row('19', '', '國小老師，本人願意參加。'), ...row('23', '現職警察。', '辯護人不同意，已記明筆錄。'), ...row('28', '本人表示不看證據就認定有罪。', '辯護人不同意，已記明筆錄。'), ...row('31', '', '律師事務所的行政助理，不是律師。')] },
];
