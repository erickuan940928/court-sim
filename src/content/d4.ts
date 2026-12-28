// 辯護人線　第四章：開示與準備。玩家是律師溫若瑾，2027 年 3 月 12 日到 6 月 7 日。
// 日期、裁定和檢察官線第四章（a4）、法官線（j2、k1）對得起來；聲請獲准就由三位法官審理（第五、六章是 f5、f6），否則由國民法官審判。真相只在結局揭曉，沈柏舟不能說出只有特定真相才成立的話。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C26。
//
// 旗標（都在 f.d4，後面的章節會用）：
//   open  'all' | 'some' | 'trust'      聲請開示的範圍        gap   'ask' | 'miss' | 'press'    發現少了一張訪查紀錄
//   court 'stay' | 'apply' | 'mine'     要不要請求不由國民法官審理   why   'news' | 'dumb' | 'long'    聲請的理由
//   fact  'full' | 'loud'               具體的事實            grant 法院准不准（每局不同）      look  'both' | 'safe'  怎麼跟沈柏舟說明
//   list  'fine' | 'thin' | 'mud'       聲請調查的證據        show  'give' | 'hide'             要不要先告訴檢察官
//   e5    'law' | 'beat' | 'let'        警詢筆錄怎麼爭執      coat  'late' | 'rule' | 'plant'   外套怎麼爭執（late 才會排除）
//   cai   'fact' | 'deny'               教過蔡萬壽的事        fear  'plain' | 'swear' | 'later' 他問會不會判死刑
//   ask   'fair' | 'pity' | 'party'     問候選國民法官        c28   'cause' | 'quota' | 'quiet'   strike 'keep' | 'use' | 'peer'
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';
import { lawful } from './bench.ts';
import { vary } from './deck.ts';

export const chapter: Chapter = {
  id: 'D4', title: '第四章　開示與準備', order: 4, line: 'defender', after: 'D3', me: 'defender',
  brief: '檢察官的證據終於要給你看了。看完以後，決定哪些要爭執、哪些要拿上法庭，再和檢察官一起選出國民法官。',
  start: 'D4.open.010', date: '2027-03-12 14:00', audience: 0, cast: {},
  titles: { prosecutor: '檢察官', defender: '辯護人', defendant: '你的當事人', daughter: '訴訟參與人', bailiff: '法警' },
  init: [{ set: ['role', 'defender'] }, { set: ['detention', 'detained'] },
    { set: ['f.d1', { call: 'tell', stop: 'now', paper: 'note', door: 'out', first: 'rights', help: 'yes', ask: 'refuse', talk: 'his', rest: 'ask', mute: 'note', keep: true, sick: 'send', bruise: 'open' }] },
    { set: ['f.d2', { night: 'tomorrow', wife: 'true', bail: true, hour: 'hour', sealed: 'ask', threat: true, ticket: 'face', argue: 'all', other: 'fair', hush: 'own', offer: 'all', ruled: true, ban: 'plain', appeal: 'his', file: 'now', ground: 'why', leak: 'limit' }] },
    { set: ['f.d3', { paper: 'look', letter: 'none', plea: 'his', told: true, how: 'ask', req: 'all', cai: 'plain', psych: 'talk', more: 'less', kin: 'hear', secret: 'keep', say: 'his', times: 'all' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.d4.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.d4.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const admit = (on: boolean, ...ids: string[]): Effect[] => ids.map((id) => ({ set: [`ev.${id}.admitted`, on] }));
const trio: Cond = { eq: ['route', 'ordinary'] };
const coached: Cond = { eq: ['f.d3.cai', 'coach'] }, spilled: Cond = { eq: ['f.d3.secret', 'tell'] };

const meet: StageCue[] = [{ clear: true }, { put: 'prosecutor', seat: 'meet3' }];
const jail: StageCue[] = [{ clear: true }, { put: 'defendant', seat: 'jvDefendant' }, { put: 'bailiff', seat: 'jvGuard' }, { lay: 'files', at: 'interview' }];
const court: StageCue[] = [{ clear: true }, { audience: 3 }, { put: 'presiding', seat: 'presiding' }, { put: 'judge_a', seat: 'judgeLeft' }, { put: 'judge_b', seat: 'judgeRight' }, { put: 'clerk', seat: 'clerk' },
  { put: 'prosecutor', seat: 'prosecutor' }, { put: 'defender', seat: 'defender' }, { put: 'defendant', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }];
const officials: StageCue[] = [{ clear: true }, { put: 'judge_a', seat: 'hallJudgeA' }, { put: 'judge_b', seat: 'hallJudgeB' }, { put: 'clerk', seat: 'hallClerk' }, { put: 'prosecutor', seat: 'hallProsecutor' }, { put: 'defender', seat: 'hallDefender' }];
const pool: StageCue[] = [{ put: 'citizen_1', seat: 'hall1' }, { put: 'citizen_2', seat: 'hall3' }, { put: 'citizen_3', seat: 'hall5' }, { put: 'citizen_4', seat: 'hall7' }, { put: 'citizen_5', seat: 'hall9' }, { put: 'citizen_6', seat: 'hall11' }, { put: 'reserve_1', seat: 'hall13' }, { put: 'reserve_2', seat: 'hall15' }];

const base: Node[] = [
  // ── 3/12 聲請開示 ──
  { id: 'D4.open.010', scene: 'briefing', cam: 'meet3', step: '證據開示', date: '2027-03-12 14:00', stage: meet, who: 'prosecutor', text: '溫律師，我是公訴檢察官梁書瑜。你要看哪些證據？',
    choices: [
      { id: 'all', text: '全部。偵查卷和證物，不管你要不要用。', verdict: 'ok', law: ['國法§53Ⅰ', '國法§53Ⅲ'],
        why: '起訴以後，檢察官應該開示本案的卷宗和證物，不只是他要用的。對沈柏舟有利的東西，常常就在他不用的那些裡面。', set: [set('open', 'all')], next: 'D4.open.040' },
      { id: 'some', text: '你準備在法庭上用的就好。', verdict: 'flaw', law: ['國法§53Ⅰ', '律師法§31'],
        why: '他不打算用的，你就不會知道有這些東西。通聯、高啟仁的資料，可能都不在裡面。', set: [set('open', 'some')], next: 'D4.open.020' },
      { id: 'trust', text: '由你決定，覺得重要的給我就好。', verdict: 'flaw', law: ['國法§53Ⅰ', '律師法§31'],
        why: '什麼重要，要由你替沈柏舟判斷。他再公正，站的位置也和你不一樣。', set: [set('open', 'trust')], next: 'D4.open.020' },
    ] },
  { id: 'D4.open.020', if: no(is('open', 'all')), cam: 'meet3', who: 'prosecutor', law: ['國法§53Ⅰ'], text: '只要這些嗎？依法你可以看全部。', next: 'D4.open.030' },
  { id: 'D4.open.030', if: no(is('open', 'all')), cam: 'meet3', who: 'defender', law: ['國法§53Ⅰ', '國法§53Ⅲ'], text: '……那我要全部。謝謝你提醒。', next: 'D4.open.040' },
  { id: 'D4.open.040', cam: 'meet3', who: 'prosecutor', law: ['國法§53Ⅲ'], text: '五天內給你。', next: 'D4.read.010' },

  // ── 3/17 少了一張 ──
  { id: 'D4.read.010', fade: true, cam: 'tableTop', step: '少了一張', date: '2027-03-15 10:00', stage: [{ clear: true }, { lay: 'files', at: 'table' }], text: '卷宗送來了，兩千多頁。', next: 'D4.read.020' },
  { id: 'D4.read.020', cam: 'meeting', text: '警方的訪查表寫著，後巷問了三戶。可是卷裡只有兩張紀錄。',
    choices: [
      { id: 'ask', text: '寫信給檢察官，指出少了哪一戶，請他補上。', verdict: 'ok', law: ['國法§53Ⅰ', '國法§57Ⅰ'],
        why: '說得出少了哪一張，對方就很難回答「都給了」。他不補，才需要請法院裁定。', set: [set('gap', 'ask')], next: 'D4.read.040' },
      { id: 'miss', text: '大概是沒有人在家，繼續看下去。', verdict: 'flaw', law: ['律師法§31', '國法§53Ⅰ'],
        why: '也許是，也許不是。你沒有問，就永遠不知道那一戶說了什麼。', set: [set('gap', 'miss')], next: 'D4.read.030' },
      { id: 'press', text: '直接向法院指控檢察官藏匿證據。', verdict: 'flaw', law: ['國法§57Ⅰ', '國法§57Ⅲ'],
        why: '還沒問過他，就說他藏證據，你拿不出根據。可能只是漏了。先問，留下紀錄，再請法院處理。', set: [set('gap', 'press')], next: 'D4.read.035' },
    ] },
  { id: 'D4.read.030', if: is('gap', 'miss'), cam: 'meeting', text: '你翻到下一頁。那個「三」字，你一直沒有忘記。', next: 'D4.read.040' },
  { id: 'D4.read.035', if: is('gap', 'press'), cam: 'meeting', law: ['國法§57Ⅲ'], text: '法院請檢察官表示意見。他說不知道有這一張，會去找。', next: 'D4.read.040' },
  { id: 'D4.read.040', fade: true, cam: 'meet3', date: '2027-03-29 17:00', stage: meet, who: 'prosecutor', text: '找到了，夾在警局別的案卷裡。我也是今天才看到，馬上給你。', next: 'D4.read.050' },
  { id: 'D4.read.050', if: is('gap', 'miss'), cam: 'meet3', who: 'prosecutor', law: ['國法§53Ⅰ', '刑訴§2Ⅰ'], text: '你沒有發現少了一張嗎？對你的當事人可能很重要。', next: 'D4.read.060' },
  { id: 'D4.read.060', cam: 'tableTop', stage: [{ lay: 'visitNote', at: 'table' }], text: '後巷的住戶說：那天晚上十點多，聽到機車停下來。', next: 'D4.nine.010' },

  // ── 由誰來審 ──
  { id: 'D4.nine.010', fade: true, scene: 'jailVisit', cam: 'jvDefendant', step: '由誰來審', date: '2027-04-01 14:00', stage: jail, who: 'defendant', anim: { defendant: 'nervous' }, law: ['國法§2①', '國法§5Ⅰ①'], text: '六個不懂法律的人，要決定我會不會死？可以只給法官審嗎？',
    choices: [
      { id: 'stay', text: '說明兩邊的好處和風險，建議他讓國民法官審。', verdict: 'discretion', law: ['國法§5Ⅰ①', '國法§82Ⅰ'],
        why: '沒有看過太多案子的人，不容易把疑點當成常見的事。但是他們也可能被照片和新聞影響。兩種看法都有律師支持。', set: [set('court', 'stay')], next: 'D4.nine.060' },
      { id: 'apply', text: '說明兩邊的好處和風險，照他的意思聲請。', verdict: 'discretion', law: ['國法§6Ⅰ', '國法§6Ⅲ'],
        why: '法律允許聲請，但是要有法定的理由，法院不一定會准。先讓他知道可能被駁回，再去做。', set: [set('court', 'apply')], next: 'D4.nine.020' },
      { id: 'mine', text: '這種事很專業，你不用管，我來決定。', verdict: 'flaw', law: ['律師法§31', '國法§6Ⅰ'],
        why: '這是他的審判。你可以給建議，但是要讓他知道你選了什麼、為什麼。', set: [set('court', 'mine')], next: 'D4.nine.050' },
    ] },
  { id: 'D4.nine.020', next: 'D4.nine.060', if: is('court', 'apply'), fade: true, scene: 'court', cam: 'presiding', date: '2027-04-08 10:00', stage: court, who: 'presiding', law: ['國法§6Ⅰ'], text: '辯護人聲請不行國民參與審判。理由是什麼？',
    choices: [
      { id: 'news', text: '警詢的內容被媒體登出來，候選人可能已經有了成見。', verdict: 'ok', law: ['國法§6Ⅰ①', '國法§6Ⅲ'],
        why: '這是法律列出的理由：有具體的事實，可能很難公正。法院不一定會准，但是一定要回答。', set: [set('why', 'news')], next: 'D4.nine.100' },
      { id: 'dumb', text: '一般人不懂法律，一定會亂判。', verdict: 'flaw', law: ['國法§1', '國法§6Ⅰ'],
        why: '這等於說整個制度都不對，不是這件案子的理由。說話的對象，正是要主持這個制度的法官。', set: [set('why', 'dumb')], next: 'D4.nine.030' },
      { id: 'long', text: '他們要上班，太辛苦了。', verdict: 'flaw', law: ['國法§6Ⅰ③', '國法§6Ⅲ'],
        why: '負擔可以考慮，但要說出這件案子為什麼特別難、要審多久。四天的審理計畫，很難說太長。', set: [set('why', 'long')], next: 'D4.nine.030' },
    ] },
  { id: 'D4.nine.030', if: { all: [is('court', 'apply'), no(is('why', 'news'))] }, cam: 'judgeRight', who: 'judge_b', law: ['國法§6Ⅰ'], text: '這不是法律列出的理由。這件案子，有什麼特別不適合的地方嗎？', next: 'D4.nine.040' },
  { id: 'D4.nine.040', if: is('court', 'apply'), cam: 'presiding', who: 'presiding', law: ['國法§6Ⅰ', '國法§6Ⅲ'], text: '新聞的影響，可以在選任的時候一個一個問清楚。聲請駁回。', next: 'D4.pick.010' },
  // ── 理由具體：准不准每一局不同（P16c，CASE C44） ──
  { id: 'D4.nine.100', if: is('why', 'news'), cam: 'judgeLeft', who: 'judge_a', law: ['國法§6Ⅰ①'], text: '新聞多，不等於不公平。有什麼具體的事實？', next: 'D4.nine.105',
    choices: [
      { id: 'full', text: '「後來我有動手」那一句，三家媒體都登了。報導和看過的人數都附在後面。', verdict: 'ok', law: ['國法§6Ⅰ①', '國法§6Ⅲ'],
        why: '哪一句話、誰登的、多少人看過，都說得出來，法院才能判斷。這樣也不一定會准，不同的法院會有不同的看法。', set: [set('fact', 'full')], next: 'D4.nine.105' },
      { id: 'loud', text: '網路上大家都在罵他，誰都知道。', verdict: 'flaw', law: ['國法§6Ⅰ①'],
        why: '法律要的是具體的事實。有人罵他，不等於坐上法檯的人不能公正。只說到這裡，法院一定不會准。', set: [set('fact', 'loud')], next: 'D4.nine.105' },
    ] },
  { id: 'D4.nine.105', if: is('why', 'news'), cam: 'prosecutor', who: 'prosecutor', law: ['國法§5Ⅰ①', '國法§6Ⅰ'], text: '檢方反對。這些問題，選任的時候可以一個一個問清楚。', next: 'D4.nine.110' },
  { id: 'D4.nine.110', if: is('why', 'news'), cam: 'defendant', who: 'defendant', law: ['國法§6Ⅰ'], set: [{ run: 'routeD' }], text: '看過那句話的人，心裡早就有答案了。我想給法官審。', branch: [{ if: { flag: 'f.d4.grant' }, to: 'D4.nine.120' }], next: 'D4.nine.040' },
  { id: 'D4.nine.120', if: { flag: 'f.d4.grant' }, cam: 'presiding', who: 'presiding', law: ['國法§6Ⅰ①', '國法§6Ⅲ'], text: '外流的是警詢的內容，看過的人很多，難以期待公正。本件不行國民參與審判，由三位法官審理。', next: 'D4.nine.130' },
  { id: 'D4.nine.130', if: { flag: 'f.d4.grant' }, cam: 'prosecutor', who: 'prosecutor', law: ['國法§6Ⅳ'], text: '檢方會提起抗告。', next: 'D4.nine.140' },
  { id: 'D4.nine.140', if: { flag: 'f.d4.grant' }, fade: true, scene: 'office', cam: 'deskTop', light: 'day', date: '2027-04-15 10:00', stage: [{ clear: true }, { lay: 'ruling', at: 'desk' }], set: [{ set: ['route', 'ordinary'] }], law: ['國法§6Ⅳ'], text: '一個星期以後，高等法院的裁定到了：抗告駁回。原裁定寫出了具體的事實。', next: 'D4.nine.150' },
  { id: 'D4.nine.150', if: { flag: 'f.d4.grant' }, fade: true, scene: 'jailVisit', cam: 'jvDefendant', date: '2027-04-15 15:00', stage: jail, who: 'defendant', law: ['國法細則§7'], text: '所以是三位法官審我。這樣比較好，對不對？', next: 'D4.nine.170',
    choices: [
      { id: 'both', text: '「不一定。法官懂法律，可是開庭前會先看過整份卷。」', verdict: 'ok', law: ['國法細則§7', '刑訴§155Ⅱ'],
        why: '改成一般的程序，檢察官會把卷和證物送到法院。法官會看到所有的東西，包括以後可能被排除的。好處和壞處都要讓他知道。', set: [set('look', 'both')], next: 'D4.nine.170' },
      { id: 'safe', text: '「放心，法官不會亂判。」', verdict: 'flaw', law: ['律師法§43Ⅱ', '國法細則§7'],
        why: '你保證不了。他也不知道，法官開庭前會先看過整份卷，包括他在警察局說的那一句。', set: [set('look', 'safe')], next: 'D4.nine.160' },
    ] },
  { id: 'D4.nine.160', if: is('look', 'safe'), cam: 'jvDefendant', who: 'defendant', text: '那我在警察局說的那句話，他們看得到嗎？', next: 'D4.nine.165' },
  { id: 'D4.nine.165', if: is('look', 'safe'), cam: 'jvDefendant', who: 'defender', law: ['國法細則§7'], text: '……看得到。對不起，我應該先告訴你。我會請法院不要用那份筆錄。', next: 'D4.nine.170' },
  { id: 'D4.nine.170', if: { flag: 'f.d4.grant' }, cam: 'jvDefendant', who: 'defendant', anim: { defendant: 'calm' }, text: '好。至少，那是我自己選的。', next: 'D4.pick.010' },
  { id: 'D4.nine.050', if: is('court', 'mine'), cam: 'jvDefendant', who: 'defendant', text: '被關的是我，會死的也是我。你至少告訴我為什麼。', next: 'D4.nine.055' },
  { id: 'D4.nine.055', if: is('court', 'mine'), cam: 'jvDefendant', who: 'defender', text: '對不起。我把兩邊的差別說給你聽，再一起決定。', next: 'D4.nine.060' },
  { id: 'D4.nine.060', if: no(is('court', 'apply')), cam: 'jvDefendant', who: 'defendant', anim: { defendant: 'calm' }, text: '好，那就讓他們審。至少，他們還不認識我。', next: 'D4.pick.010' },

  // ── 選證據 ──
  { id: 'D4.pick.010', fade: true, scene: 'office', cam: 'desk', light: 'night', step: '辯方的證據', date: '2027-04-12 20:00', stage: [{ clear: true }], law: ['國法§54Ⅰ③', '國法§54Ⅰ④', '國法§54Ⅲ'], text: '你可以聲請自己的證據。國民法官只有四天，要選真的有用的。',
    widget: { kind: 'cards', done: '就聲請這些',
      cards: [
        { id: 'gao', text: '傳高啟仁到庭作證' },
        { id: 'phone', text: '通聯紀錄：21:55 到 22:12 在講電話' },
        { id: 'lane', text: '後巷住戶的訪查紀錄' },
        { id: 'pal', text: '沈柏舟的國中同學，說他很善良' },
        { id: 'talk', text: '羅永峻生前和別人吵架的傳聞' },
      ],
      rules: [{ has: ['pal', 'talk'], to: 'mud' }, { lacks: ['gao', 'phone', 'lane'], to: 'thin' }, { to: 'fine' }] },
    choices: [
      { id: 'fine', text: '高啟仁、通聯紀錄、訪查紀錄。', verdict: 'ok', law: ['國法§54Ⅰ③', '國法§54Ⅰ④', '國法§54Ⅲ'],
        why: '三樣都指向同一個問題：吵架的時候，沈柏舟在講電話，後巷卻有另一個人的機車。', set: [set('list', 'fine')], next: 'D4.show.010' },
      { id: 'thin', text: '漏掉了重要的證據。', verdict: 'flaw', law: ['國法§64Ⅰ', '國法§54Ⅰ③'],
        why: '準備程序結束以後，原則上不能再聲請新的證據。少一樣，那條時間線就接不起來。', set: [set('list', 'thin')], next: 'D4.pick.020' },
      { id: 'mud', text: '加上他的為人，或被害人的傳聞。', verdict: 'flaw', law: ['國法§62Ⅲ②', '國法§54Ⅲ'],
        why: '國中同學不知道那天的事，傳聞也沒有證人。拿來攻擊死者，還會讓國民法官不想聽你說話。', set: [set('list', 'mud')], next: 'D4.pick.030' },
    ] },
  { id: 'D4.pick.020', if: is('list', 'thin'), cam: 'desk', law: ['國法§64Ⅰ'], text: '你把時間表畫在紙上，發現中間空了一格。你把漏掉的補進去。', next: 'D4.show.010' },
  { id: 'D4.pick.030', if: is('list', 'mud'), cam: 'desk', text: '你想起羅以恩坐在這裡的樣子，把那兩行刪掉，換成通聯和訪查紀錄。', next: 'D4.show.010' },
  { id: 'D4.show.010', cam: 'desk', step: '要不要先說', law: ['國法§55Ⅰ'], text: '你要用的證據，要不要先讓檢察官知道？',
    choices: [
      { id: 'give', text: '照規定開示，也寫明高啟仁大概會說什麼。', verdict: 'ok', law: ['國法§55Ⅰ①', '國法§55Ⅰ②'],
        why: '開示是雙向的。他準備好了，法庭上爭的就是證據本身，不是誰嚇到誰。', set: [set('show', 'give')], next: 'D4.pre.010' },
      { id: 'hide', text: '先不說，開庭那天再拿出來，讓他措手不及。', verdict: 'flaw', law: ['國法§55Ⅰ', '國法§58', '國法§64Ⅰ'],
        why: '你要求他全部拿出來，自己也要做到。不開示，法院可以駁回聲請，高啟仁就不用來了。', set: [set('show', 'hide')], next: 'D4.show.020' },
    ] },
  { id: 'D4.show.020', if: is('show', 'hide'), cam: 'desk', law: ['國法§58'], text: '法院書記官來電：「辯方的證據還沒有開示。再不補，審判長會駁回。」你當天就送出去。', next: 'D4.pre.010' },

  // ── 4/20 準備程序 ──
  { id: 'D4.pre.010', fade: true, scene: 'court', cam: 'presiding', step: '準備程序', date: '2027-04-20 09:30', stage: court, who: 'presiding', law: ['國法§47Ⅰ', '國法§47Ⅱ⑥'], text: '現在進行準備程序。今天要決定，哪些證據可以在審判的時候使用。', next: 'D4.pre.020' },
  { id: 'D4.pre.020', cam: 'defendant', who: 'defendant', law: ['國法§47Ⅱ②'], text: '我不承認殺人。我進去的時候，他們已經倒在地上了。', next: 'D4.pre.022' },
  { id: 'D4.pre.022', cam: 'victim', step: '訴訟參與', stage: [{ put: 'daughter', seat: 'participant' }], law: ['刑訴§455-38Ⅰ①', '刑訴§455-38Ⅱ'], text: '法院准許羅以恩參與訴訟。', next: 'D4.pre.024' },
  { id: 'D4.pre.024', if: spilled, cam: 'victim', who: 'daughter', anim: { daughter: 'sad' }, law: ['律師法§36'], text: '他的律師跟我說過，他扶過我爸爸。那他為什麼不叫救護車？', next: 'D4.pre.026' },
  { id: 'D4.pre.026', if: spilled, cam: 'defendant', anim: { defendant: 'sad' }, law: ['律師法§36'], text: '沈柏舟轉頭看你。那句話，他只跟你說過。', next: 'D4.pre.030' },
  { id: 'D4.pre.030', cam: 'presiding', step: '警詢筆錄', who: 'presiding', law: ['國法§54Ⅰ②', '刑訴§158-2Ⅱ'], text: '警詢筆錄裡有一句：「後來我有動手。」辯護人對證據能力有什麼意見？',
    choices: [
      { id: 'law', text: '他要求等律師，警察沒有停。那一段是律師到場前問的。', verdict: 'ok', law: ['刑訴§95Ⅰ③', '刑訴§95Ⅱ', '刑訴§158-2Ⅱ'],
        why: '時間寫在筆錄上，那三行附記是你當晚請求記下來的。違反這條取得的陳述，原則上不能當證據。', set: [set('e5', 'law')], next: 'D4.pre.060' },
      { id: 'beat', text: '那是警察打他，他才說的。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38', '刑訴§156Ⅰ'],
        why: '他從來沒有這樣說過，警詢也有錄音。編一個更嚴重的理由，會讓真的那個也沒有人相信。', set: [set('e5', 'beat')], next: 'D4.pre.040' },
      { id: 'let', text: '沒有意見，國民法官自己會判斷。', verdict: 'flaw', law: ['刑訴§158-2Ⅱ', '國法§62Ⅶ'],
        why: '這句話一唸出來，聽過的人就忘不掉。能不能進法庭，要在今天就決定。', set: [set('e5', 'let')], next: 'D4.pre.050' },
    ] },
  { id: 'D4.pre.040', if: is('e5', 'beat'), cam: 'defendant', who: 'defendant', text: '……沒有人打我。是我累了，想趕快結束。', next: 'D4.pre.045' },
  { id: 'D4.pre.045', if: is('e5', 'beat'), cam: 'defender', who: 'defender', law: ['刑訴§95Ⅱ'], text: '我更正。我要主張的是：他請求等律師，警察沒有停止詢問。', next: 'D4.pre.060' },
  { id: 'D4.pre.050', if: is('e5', 'let'), cam: 'judgeLeft', who: 'judge_a', law: ['刑訴§95Ⅱ'], text: '筆錄後面有附記：他說過要等律師。辯護人真的沒有意見嗎？', next: 'D4.pre.055' },
  { id: 'D4.pre.055', if: is('e5', 'let'), cam: 'defender', who: 'defender', law: ['刑訴§158-2Ⅱ'], text: '……有。那一段取得的方式違法，請不要採用。', next: 'D4.pre.060' },
  { id: 'D4.pre.060', cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§2Ⅰ', '刑訴§158-2Ⅱ'], text: '取得的方式有問題，檢方不使用這份筆錄。', next: 'D4.pre.100' },

  // ── 外套 ──
  { id: 'D4.pre.100', cam: 'prosecutor', step: '外套', who: 'prosecutor', law: ['刑訴§130'], text: '外套在他的車上找到，袖口有羅永峻的血。警察是拘提的時候附帶搜索的。', next: 'D4.pre.110' },
  { id: 'D4.pre.110', cam: 'defender', law: ['刑訴§130', '刑訴§158-4'], text: '他在旅館房間被拘提，車停在停車場，警察沒有搜索票。你怎麼主張？',
    choices: [
      { id: 'late', text: '車子不在他伸手可及的地方。人和鑰匙都在警察手上，來得及聲請搜索票。', verdict: 'ok', law: ['刑訴§130', '刑訴§128Ⅰ', '刑訴§158-4'],
        why: '先說為什麼不是附帶搜索，再說為什麼不能原諒：沒有急迫的情況，警察只是沒有去聲請。法院權衡時，看的就是這些。', set: [set('coat', 'late')], next: 'D4.pre.150' },
      { id: 'rule', text: '只要搜索違法，拿到的東西就一律不能用。', verdict: 'flaw', law: ['刑訴§158-4'],
        why: '法律不是這樣寫。違法搜索拿到的物證，法院要權衡人權和公共利益。你沒有說明嚴重在哪裡，就很難贏。', set: [set('coat', 'rule')], next: 'D4.pre.130' },
      { id: 'plant', text: '血是警察自己抹上去的。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38', '律師法§43Ⅱ'],
        why: '你沒有任何根據，而且他告訴過你，血是扶人的時候沾到的。', set: [set('coat', 'plant')], next: 'D4.pre.120' },
    ] },
  { id: 'D4.pre.120', if: is('coat', 'plant'), cam: 'presiding', who: 'presiding', text: '這是很嚴重的指控。辯護人有證據嗎？', next: 'D4.pre.125' },
  { id: 'D4.pre.125', if: is('coat', 'plant'), cam: 'defender', who: 'defender', text: '……沒有。我收回這句話。', next: 'D4.pre.130' },
  { id: 'D4.pre.130', if: no(is('coat', 'late')), cam: 'judgeRight', who: 'judge_b', law: ['刑訴§158-4'], text: '違法的情節有多嚴重？當時來不來得及聲請搜索票？辯護人沒有說。', next: 'D4.pre.140' },
  { id: 'D4.pre.140', if: no(is('coat', 'late')), cam: 'presiding', who: 'presiding', law: ['刑訴§158-4'], text: '搜索的程序違法。但是外套是重要的物證，權衡之後，可以使用。', next: 'D4.pre.160' },
  { id: 'D4.pre.150', if: is('coat', 'late'), cam: 'presiding', who: 'presiding', law: ['刑訴§130', '刑訴§158-4'], text: '這不是附帶搜索，也沒有急迫的情況。權衡之後，外套不能當證據。', next: 'D4.pre.155' },
  { id: 'D4.pre.155', if: is('coat', 'late'), cam: 'victim', text: '羅以恩坐在檢察官那一邊。他看著你，一句話都沒有說。', next: 'D4.pre.160' },

  // ── 蔡萬壽、羅以恩 ──
  { id: 'D4.pre.160', next: 'D4.pre.180', if: coached, cam: 'prosecutor', step: '證人說的話', who: 'prosecutor', law: ['刑法§168'], text: '蔡萬壽說，辯護人叫他說「那個人比沈柏舟高很多」。請辯護人說明。',
    choices: [
      { id: 'fact', text: '他自己來找我。我說錯了那一句，當場就收回，請他照實說。', verdict: 'ok', law: ['律師法§38', '律師法§43Ⅱ'],
        why: '難堪，但是事實。你現在說清楚，國民法官以後聽到的就只是一個錯誤，不是一個謊言。', set: [set('cai', 'fact')], next: 'D4.pre.180' },
      { id: 'deny', text: '我沒有說過那種話，他記錯了。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38'],
        why: '你說過。對法院說謊，比原來那個錯誤嚴重得多，也把一個老實的證人說成騙子。', set: [set('cai', 'deny')], next: 'D4.pre.170' },
    ] },
  { id: 'D4.pre.170', if: is('cai', 'deny'), cam: 'defender', who: 'defender', text: '……不對，我說過。當場就收回了。我向證人道歉。', next: 'D4.pre.180' },
  { id: 'D4.pre.180', cam: 'defender', who: 'defender', law: ['刑訴§159Ⅰ'], text: '蔡萬壽的警詢筆錄，辯方不同意當證據。請他本人到庭。', next: 'D4.pre.190' },
  { id: 'D4.pre.190', cam: 'presiding', who: 'presiding', law: ['國法§62Ⅰ', '刑訴§159Ⅰ'], text: '傳喚蔡萬壽本人。辯方聲請的高啟仁、通聯和訪查紀錄，都准許。', next: 'D4.pre.230' },
  { id: 'D4.pre.230', cam: 'presiding', step: '爭點整理', who: 'presiding', law: ['國法§47Ⅱ③', '國法§47Ⅲ'], set: [...admit(true, 'E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'), ...admit(false, 'E5', 'E7'), { set: ['route', 'citizen'] }],
    text: '爭點整理完畢：是不是他做的，有沒有殺人的犯意。六月七日，選任國民法官。', branch: [{ if: is('coat', 'late'), to: 'D4.pre.240' }], next: 'D4.fear.010' },
  { id: 'D4.pre.240', if: is('coat', 'late'), cam: 'defender', set: admit(false, 'E4'), text: '外套不會出現在法庭上了。你知道這有多重要，也知道它上面的血是真的。', next: 'D4.fear.010' },

  // ── 5/20 他問會不會判死刑 ──
  { id: 'D4.fear.010', fade: true, scene: 'jailVisit', cam: 'jvDefendant', step: '開庭之前', date: '2027-05-20 14:00', stage: jail, who: 'defendant', anim: { defendant: 'nervous' }, law: ['刑法§271Ⅰ'], text: '律師，你老實說。我會不會被判死刑？',
    choices: [
      { id: 'plain', text: '有可能。我把檢察官要證明什麼、我們要做什麼，一步一步說給你聽。', verdict: 'ok', law: ['刑法§271Ⅰ', '律師法§31'],
        why: '他已經在想了，你不說，他只會自己猜。知道最壞的情況，也知道有人在做什麼，人比較撐得住。', set: [set('fear', 'plain')], next: 'D4.fear.040' },
      { id: 'swear', text: '不會，我保證你一定沒事。', verdict: 'flaw', law: ['律師法§43Ⅱ', '刑法§271Ⅰ'],
        why: '這件事由九個人決定，你保證不了。如果結果不是這樣，他會覺得連你都騙他。', set: [set('fear', 'swear')], next: 'D4.fear.020' },
      { id: 'later', text: '現在想這個沒有用，開庭再說。', verdict: 'flaw', law: ['律師法§31'],
        why: '你走了以後，他一個人在裡面，只剩下這件事可以想。', set: [set('fear', 'later')], next: 'D4.fear.020' },
    ] },
  { id: 'D4.fear.020', if: no(is('fear', 'plain')), cam: 'jvDefendant', who: 'defendant', text: '你不敢看我。……所以是有可能，對不對？', next: 'D4.fear.030' },
  { id: 'D4.fear.030', if: no(is('fear', 'plain')), cam: 'jvDefendant', who: 'defender', text: '對，有可能。我把接下來會發生的事，全部告訴你。', next: 'D4.fear.040' },
  { id: 'D4.fear.040', cam: 'jvDefendant', who: 'defendant', anim: { defendant: 'calm' }, text: '好。知道了，反而比較睡得著。', branch: [{ if: trio, to: 'D4.last.010' }], next: 'D4.hall.010' },

  // ── 6/7 選任國民法官 ──
  { id: 'D4.hall.010', fade: true, scene: 'selection', cam: 'hall', step: '選任國民法官', date: '2027-06-07 09:00', stage: [...officials, ...pool, { put: 'candidate_28', seat: 'hall10' }, { put: 'candidate_31', seat: 'hall12' }], law: ['國法§24Ⅰ', '國法§25Ⅰ'], text: '選任期日。這些人裡面，有六個會決定沈柏舟的命運。', next: 'D4.hall.020' },
  { id: 'D4.hall.020', cam: 'hallJudgeB', who: 'judge_b', law: ['國法§26Ⅰ', '國法§26Ⅱ'], text: '辯護人，有沒有問題要問大家？',
    choices: [
      { id: 'fair', text: '有誰覺得，被起訴的人大概就是有罪？', verdict: 'ok', law: ['選任辦法§9Ⅰ', '國法§15⑨', '刑訴§154Ⅰ'],
        why: '很多人心裡都這樣想，問出來才能處理。這個問題和公平審判直接有關，也沒有問他們對這件案子的看法。', set: [set('ask', 'fair')], next: 'D4.hall.100' },
      { id: 'pity', text: '我的當事人關了八個月，你們會不會同情他？', verdict: 'flaw', law: ['選任辦法§9Ⅱ①', '選任辦法§9Ⅱ②'],
        why: '這是在拉票，不是在問問題。還沒開始審判，就先讓他們有了印象。', set: [set('ask', 'pity')], next: 'D4.hall.030' },
      { id: 'party', text: '你們平常支持哪一個政黨？', verdict: 'flaw', law: ['選任辦法§9Ⅱ③'],
        why: '這是個人的隱私，和這件案子沒有關係。', set: [set('ask', 'party')], next: 'D4.hall.030' },
    ] },
  { id: 'D4.hall.030', if: no(is('ask', 'fair')), cam: 'hallProsecutor', who: 'prosecutor', law: ['選任辦法§53Ⅰ'], text: '異議。這個問題不適當，請法院限制。', next: 'D4.hall.040' },
  { id: 'D4.hall.040', if: no(is('ask', 'fair')), cam: 'hallJudgeB', who: 'judge_b', law: ['選任辦法§53Ⅱ', '選任辦法§9Ⅱ'], text: '異議有理由，大家不用回答。我來問：有誰覺得，被起訴的人大概就是有罪？', next: 'D4.hall.100' },
  { id: 'D4.hall.100', cam: 'hallTen', stage: [{ hold: 'oath', who: 'candidate_28' }], text: '28 號馬上舉手，舉得很高。', next: 'D4.hall.105' },
  { id: 'D4.hall.105', fade: true, cam: 'asked', stage: [...officials, { put: 'candidate_28', seat: 'asked' }, { lay: 'no28', at: 'asked' }], text: '28 號坐到前面。', next: 'D4.hall.110' },
  { id: 'D4.hall.110', cam: 'asked', stage: [{ hold: null, who: 'candidate_28' }], who: 'candidate_28', text: '看新聞就知道是他做的。我會支持檢察官，誰來講都一樣。', next: 'D4.hall.120' },
  { id: 'D4.hall.120', cam: 'hallDefender', law: ['國法§15⑨', '國法§27Ⅰ', '國法§28Ⅰ'], text: '你有四個不用說理由的名額。這個人，你怎麼處理？',
    choices: [
      { id: 'cause', text: '附理由聲請：他說不看證據，請法院裁定不選任。', verdict: 'ok', law: ['國法§15⑨', '國法§27Ⅰ'],
        why: '他自己把理由說出來了，用這條就好。四個名額要留給說不出理由、但是你不放心的人。', set: [set('c28', 'cause')], next: 'D4.hall.140' },
      { id: 'quota', text: '用掉一個不附理由的名額。', verdict: 'flaw', law: ['國法§28Ⅰ', '國法§27Ⅰ'],
        why: '也能讓他離開，但是浪費了。有法定理由的時候，不用動到名額。', set: [set('c28', 'quota')], next: 'D4.hall.130' },
      { id: 'quiet', text: '不說話，免得得罪其他人。', verdict: 'flaw', law: ['國法§27Ⅰ', '律師法§31'],
        why: '他已經說了誰來講都一樣。你不提，他可能就坐上那個位子。', set: [set('c28', 'quiet')], next: 'D4.hall.135' },
    ] },
  { id: 'D4.hall.130', if: is('c28', 'quota'), cam: 'hallJudgeB', who: 'judge_b', law: ['國法§27Ⅰ'], text: '不用動到名額。他說的話，法院本來就可以裁定不選任。', next: 'D4.hall.140' },
  { id: 'D4.hall.135', if: is('c28', 'quiet'), cam: 'hallProsecutor', who: 'prosecutor', law: ['國法§15⑨', '國法§27Ⅰ', '刑訴§2Ⅰ'], text: '檢方聲請不選任。他說誰來講都一樣，這樣對被告不公平。', next: 'D4.hall.140' },
  { id: 'D4.hall.140', cam: 'hallJudgeB', who: 'judge_b', law: ['國法§15⑨', '國法§27Ⅰ'], text: '合議庭討論過了，裁定不選任 28 號。', next: 'D4.hall.195' },
  { id: 'D4.hall.195', fade: true, cam: 'asked', stage: [...officials, { put: 'candidate_31', seat: 'asked' }, { lay: 'no31', at: 'asked' }], text: '接著是 31 號。', next: 'D4.hall.200' },
  { id: 'D4.hall.200', cam: 'asked', who: 'candidate_31', text: '我在律師事務所當行政助理，排行程、影印、訂便當。我不是律師。', next: 'D4.hall.210' },
  { id: 'D4.hall.210', cam: 'hallDefender', law: ['國法§14⑦', '國法§28Ⅰ'], text: '他看著你笑了一下。你怎麼做？',
    choices: [
      { id: 'keep', text: '他願意看證據，沒有意見。', verdict: 'discretion', law: ['國法§14⑦'],
        why: '他不是律師，沒有法定的理由要排除。也許比較懂你在說什麼，也許因為看多了，反而更嚴格。', set: [set('strike', 'keep')], next: 'D4.hall.300' },
      { id: 'use', text: '用一個不附理由的名額，聲請不選任。', verdict: 'discretion', law: ['國法§28Ⅰ', '國法§28Ⅱ'],
        why: '你擔心他在評議室裡變成「懂法律的那個人」，大家都聽他的。這是你的判斷，不用說理由，但是不能違反沈柏舟的意思。', set: [set('strike', 'use')], next: 'D4.hall.300' },
      { id: 'peer', text: '說「我們算同行，以後請多幫忙」。', verdict: 'flaw', law: ['律師法§43Ⅱ', '選任辦法§9Ⅱ⑧'],
        why: '這是在請他站在你這邊。他應該幫的是證據，不是你。說這種話，也會害他被懷疑。', set: [set('strike', 'peer')], next: 'D4.hall.220' },
    ] },
  { id: 'D4.hall.220', if: is('strike', 'peer'), cam: 'hallJudgeB', who: 'judge_b', law: ['選任辦法§9Ⅱ⑧'], text: '辯護人，請不要對候選人說這種話。31 號，你只要看證據就好。', next: 'D4.hall.300' },
  { id: 'D4.hall.300', fade: true, cam: 'askedTop', step: '抽籤', stage: [...officials, ...pool, { lay: 'drawn8', at: 'asked' }], law: ['國法§29Ⅰ', '國法§29Ⅱ'], text: '當場抽籤，選出六位國民法官和兩位備位。', next: 'D4.hall.310' },
  { id: 'D4.hall.310', cam: 'hallProsecutor', who: 'prosecutor', text: '溫律師，明天見。', next: 'D4.hall.320' },
  { id: 'D4.hall.320', cam: 'hall', text: '他們第一次聽到沈柏舟的名字，是從新聞。明天，要從你這裡聽到第二次。', next: 'END' },
  // ── 三位法官審理：不用選任，直接等第一次開庭 ──
  { id: 'D4.last.010', if: trio, fade: true, scene: 'office', cam: 'deskTop', light: 'night', step: '開庭前一晚', date: '2027-05-10 21:00', stage: [{ clear: true }, { lay: 'caseFile', at: 'desk' }], law: ['國法細則§7'], text: '不用選任國民法官，明天就開庭。那三位法官，這幾天應該也在看同一份卷。', next: 'D4.last.020' },
  { id: 'D4.last.020', if: trio, cam: 'desk', text: '你把排除掉的那幾項，用紅筆寫在第一頁。明天，要讓他們只看法庭上的東西。', next: 'END' },
];
/** 改由三位法官審理以後，同一格換條號、換日期、換只有國民法官法庭才成立的話 */
const at = (id: string) => base.find((n) => n.id === id)!;
const other = (id: string, text?: string, more: Partial<Node> = {}): [string, Cond, string, Partial<Node>] => [id, trio, text ?? at(id).text!, { ...lawful(at(id)), next: at(id).next ?? at(id).choices![0]!.next, ...more }];
const why = (id: string, pick: string, text: string): Partial<Node> => ({ choices: lawful(at(id)).choices!.map((c) => c.id === pick ? { ...c, why: text } : c) });
export const nodes: Node[] = vary(base, [
  other('D4.pick.010', '你可以聲請自己的證據。沒有用的，法院會駁回。要選真的有用的。', { date: '2027-04-16 20:00', choices: lawful(at('D4.pick.010')).choices!.map((c) => ({ ...c, next: 'D4.pre.010', ...(c.id === 'thin' && { next: 'D4.pick.020', why: '準備程序就是要先把證據說清楚。臨時才想到，法院可能認為沒有必要，那條時間線就接不起來。' }), ...(c.id === 'mud' && { next: 'D4.pick.030', why: '國中同學不知道那天的事，傳聞也沒有證人。拿來攻擊死者，只會讓法官不想聽你說話。' }) })) }),
  other('D4.pick.020', undefined, { next: 'D4.pre.010' }), other('D4.pick.030', undefined, { next: 'D4.pre.010' }),
  other('D4.pre.010'), other('D4.pre.020'),
  other('D4.pre.030', undefined, { choices: lawful(at('D4.pre.030')).choices!.map((c) => ({ ...c, ...(c.id === 'let' && { text: '沒有意見，法官自己會判斷。', why: '法官已經看過這句話了。更要在今天決定它能不能用，判決才不能寫進去。' }) })) }),
  other('D4.pre.160', undefined, why('D4.pre.160', 'fact', '難堪，但是事實。你現在說清楚，它就只是一個錯誤，不是一個謊言。')),
  other('D4.pre.190'),
  other('D4.pre.230', '爭點整理完畢：是不是他做的，有沒有殺人的犯意。五月十一日，第一次開庭。', { set: [...admit(true, 'E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'), ...admit(false, 'E5', 'E7')] }),
  other('D4.pre.240', '外套不能用了。可是法官都看過卷，知道它在哪裡，也知道上面有什麼。'),
  other('D4.fear.010', undefined, { date: '2027-05-05 14:00', ...why('D4.fear.010', 'swear', '這件事由三位法官決定，你保證不了。如果結果不是這樣，他會覺得連你都騙他。') }),
]);

const ME: RoleId[] = ['defender'];
export const docs: Doc[] = [
  { id: 'd4.lane', title: '訪查紀錄（後巷住戶）', for: ME, if: { flag: 'f.d4.court' }, body: ['警方訪查日期：2026 年 10 月 18 日。', '那天晚上十點多，聽到有機車停下來。沒有出去看，不知道是誰的車。', '檢察官 3 月 29 日補開示。'] },
  { id: 'd4.list', title: '辯方聲請調查的證據', for: ME, if: { flag: 'f.d4.list' }, body: ['證人：高啟仁。', '通聯紀錄：21:55 到 22:12，沈柏舟和太太講電話。22:02，高啟仁的機車經過後巷。', '後巷住戶的訪查紀錄。'] },
  { id: 'd4.evidence', title: '證據能力的裁定（節本）', for: ME, if: { eq: ['ev.E12.admitted', true] }, body: ['警詢筆錄：不使用。', { if: { eq: ['ev.E4.admitted', true] }, text: '外套和血跡鑑定：可以使用。' }, { if: { eq: ['ev.E4.admitted', false] }, text: '外套和血跡鑑定：排除。' }, '證人：阮氏秋、蔡萬壽、高啟仁。', '鑑定人：方靜儀、邱彥衡。'] },
  { id: 'd4.trio', title: '裁定：不行國民參與審判（節本）', for: ME, if: trio, body: ['本件不行國民參與審判。', '理由：警詢筆錄的內容外流，三家媒體刊登，難以期待公正。', '檢察官提起抗告，高等法院駁回。', '由三位法官審理。偵查卷證送交法院。'] },
  { id: 'd4.jury', title: '選任結果', for: ME, if: { flag: 'f.d4.strike' }, body: ['28 號：裁定不選任。', { if: is('strike', 'use'), text: '31 號：辯方不附理由聲請不選任。' }, { if: no(is('strike', 'use')), text: '31 號：沒有被排除。' }, '選出國民法官六位、備位兩位。姓名和個人資料不公開。'] },
];
