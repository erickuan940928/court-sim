// 被告線　第四章：等待審判。玩家就是沈柏舟，2027 年 2 月 5 日到 6 月 7 日。
// 準備程序、裁定、選任的日期和結果，和檢察官線第四章（a4）、辯護人線第四章（d4）、法官線（j2、k1）對得起來。聲請不行國民參與審判獲准，或認罪以後法院裁定改走通常程序，就由三位法官審理（第五、六章是 h5、h6），否則由國民法官審判。
// 真相只有旁白和「只有你知道的事」可以說。對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C32。
//
// 旗標（都在 f.s4，後面的章節會用）：
//   dear  'ask' | 'mail' | 'none'        寫信給羅以恩            join  'yes' | 'no'                羅以恩要不要參與訴訟
//   plea  'admit' | 'deny' | 'mute'      準備程序認不認罪        back  'yes' | 'no'                沒有做卻認了，要不要收回
//   guilty true | false                  開庭的時候，算不算認罪（第五章照這個演）
//   book  'give' | 'burn' | 'keep'       帳冊在哪裡              nine  'stay' | 'apply'            要不要由國民法官審
//   reason 'news' | 'look'  聲請的理由（具體／只是擔心）   told 'ask' | 'any'  認罪以後，聽審判長說明通常審判程序   move 'none' | 'yes' | 'no'  法院准不准（每局不同，verdict.ts 的 routeS）
//   gao   'fair' | 'push'                高啟仁                  beat  'no' | 'lie' | 'mute'       有沒有人打你
//   coat  'law' | 'plant'                外套                    pay   'pay' | 'wait' | 'no'       賣房子還錢
//   home  'stop' | 'let'                 太太到處說不是你（只有騙過他才有）
//   stand 'all' | 'part' | 'mute'        開庭時要不要接受訊問    hall  'go' | 'stay'               選任要不要到場
//   c28   'tell' | 'glare'               28 號
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';
import { lawful } from './bench.ts';
import { vary } from './deck.ts';
import { docs as before } from './s3.ts';

export const chapter: Chapter = {
  id: 'S4', title: '第四章　等待審判', order: 4, line: 'defendant', after: 'S3', me: 'defendant',
  brief: '你是沈柏舟。離開庭還有四個月。認不認罪、誰來審你、要不要開口，都要在這段時間決定。',
  start: 'S4.eve.010', date: '2027-02-05 17:40', audience: 0, cast: {},
  titles: { defender: '你的律師', defender_plain: '你的律師', prosecutor: '檢察官', daughter: '被害人的女兒' },
  init: [{ set: ['role', 'defendant'] }, { set: ['detention', 'detained'] },
    { set: ['f.s1', { mouth: 'fine', debt: 'own', fight: 'plan', wife: 'true', book: 'keep', law: 'look', door: 'read', ask: 'why', car: 'no', kin: 'tell' }] },
    { set: ['f.s2', { counsel: 'ask', wait: 'point', coat: 'mute', paper: 'ask', say: 'truth', more: 'own', talk: 'mute', sleep: 'rest', hold: 'mute', dizzy: 'say', bruise: 'mute', night: 'day', word: 'true', ticket: 'face', last: 'stay', appeal: 'yes', kin: 'tell', health: 'open', ruled: true }] },
    { set: ['f.s3', { mate: 'short', letter: 'none', pill: 'ask', note: 'no', psych: 'yes', mind: 'plain', plead: 'change', news: 'write', wife: 'mute', call: 'plain', last: 'mute', why: 'fear', read: 'all' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.s4.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.s4.' + path, value] });
const s1 = (path: string, value: unknown): Cond => ({ eq: ['f.s1.' + path, value] });
const s3 = (path: string, value: unknown): Cond => ({ eq: ['f.s3.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...all: Cond[]): Cond => ({ all });
const T = (t: 'A' | 'B' | 'C'): Cond => ({ eq: ['truth', t] });
const mine = no(T('C')), notMine = T('C');
/** 溫若瑾知道實情：前兩章說過，或在法庭上認了 */
const knows: Cond = { any: [{ eq: ['f.s2.say', 'truth'] }, s3('tell', 'truth')] };
const guilty = is('guilty', true);
/** 法院要決定由誰來審；准了；改由三位法官審理 */
const heard: Cond = { any: [is('move', 'yes'), is('move', 'no')] }, granted = is('move', 'yes'), refused = is('move', 'no'), applied = is('nine', 'apply'), trio: Cond = { eq: ['route', 'ordinary'] };
/** 外套不能用：當時明白說過不同意搜車，也沒有亂指控警察 */
const coatOut = both(s1('car', 'no'), is('coat', 'law'));
const admit = (on: boolean, ...ids: string[]): Effect[] => ids.map((id) => ({ set: [`ev.${id}.admitted`, on] }));
const meet: StageCue[] = [{ clear: true }, { put: 'defender_plain', seat: 'jsSeat' }, { put: 'jailer', seat: 'jvGuard' }, { hold: 'paper', who: 'defender_plain' }, { lay: null, at: 'interview' }];
const court: StageCue[] = [{ clear: true }, { audience: 3 }, { put: 'presiding', seat: 'presiding' }, { put: 'judge_a', seat: 'judgeLeft' }, { put: 'judge_b', seat: 'judgeRight' }, { put: 'clerk', seat: 'clerk' }, { put: 'prosecutor', seat: 'prosecutor' }, { put: 'defender', seat: 'defender' }, { put: 'bailiff', seat: 'bailiff' }];
const officials: StageCue[] = [{ clear: true }, { put: 'judge_a', seat: 'hallJudgeA' }, { put: 'judge_b', seat: 'hallJudgeB' }, { put: 'clerk', seat: 'hallClerk' }, { put: 'prosecutor', seat: 'hallProsecutor' }, { put: 'defender', seat: 'hallDefender' }];
const pool: StageCue[] = [{ put: 'citizen_1', seat: 'hall1' }, { put: 'citizen_2', seat: 'hall3' }, { put: 'citizen_3', seat: 'hall5' }, { put: 'citizen_4', seat: 'hall7' }, { put: 'citizen_5', seat: 'hall9' }, { put: 'citizen_6', seat: 'hall11' }, { put: 'reserve_1', seat: 'hall13' }, { put: 'reserve_2', seat: 'hall15' }];

const base: Node[] = [
  // ── 2/5 除夕 ──
  { id: 'S4.eve.010', scene: 'cell', cam: 'ceTop', light: 'night', step: '除夕', date: '2027-02-05 17:40', stage: [{ clear: true }, { lay: 'meal', at: 'table' }], set: [{ set: ['role', 'defendant'] }], text: '除夕，看守所加菜。你把飯吃完，連湯也喝了。', next: 'S4.eve.020' },
  { id: 'S4.eve.020', cam: 'ceWindow', text: '外面有鞭炮聲。去年這個時候，你和太太在羅永峻家吃火鍋。何素雲一直夾菜給你。', next: 'S4.eve.030' },
  { id: 'S4.eve.030', cam: 'ceTop', stage: [{ lay: 'letters', at: 'table' }], law: ['刑訴§105Ⅲ', '刑訴§34Ⅰ'], text: '太太寄了信紙和信封來。你想到羅以恩，今年他一個人過年。',
    choices: [
      { id: 'ask', text: '先寫下來，下次問律師可不可以給他。', verdict: 'ok', law: ['刑訴§34Ⅰ', '刑法§57'],
        why: '他不一定想收到你的信，也可能覺得受傷。先問過律師，再由對方決定要不要看。', set: [set('dear', 'ask')], next: 'S4.eve.040' },
      { id: 'mail', text: '直接寫他家的地址，寄出去。', verdict: 'flaw', law: ['刑訴§105Ⅲ'],
        why: '你能通信的只有太太和律師。他在除夕收到被告的信，對他來說可能很可怕。', set: [set('dear', 'mail')], next: 'S4.eve.035' },
      { id: 'none', text: '不寫。他不會想看到你的字。', verdict: 'discretion', law: ['刑訴§105Ⅲ'],
        why: '你也許是對的。不寫，也是一種不打擾。', set: [set('dear', 'none')], next: 'S4.eve.050' },
    ] },
  { id: 'S4.eve.035', if: is('dear', 'mail'), cam: 'ceGuard', stage: [{ put: 'jailer', seat: 'ceGuard' }], who: 'jailer', law: ['刑訴§105Ⅲ'], text: '2613，這封不能寄，他不在你可以通信的名單上。……新年快樂。', next: 'S4.eve.040' },
  { id: 'S4.eve.040', cam: 'ceTop', stage: [{ remove: 'jailer' }], text: '你寫了「以恩」兩個字，停了一個晚上，不知道下一句要寫什麼。', next: 'S4.eve.050' },
  { id: 'S4.eve.050', cam: 'ceWindow', stage: [{ lay: null, at: 'table' }], text: '十二點，遠遠的地方有煙火。你只看得到牆上一閃一閃的光。', next: 'S4.first.010' },

  // ── 3/16 第一次準備程序 ──
  { id: 'S4.first.010', fade: true, scene: 'court', cam: 'judges', light: 'day', step: '準備程序', date: '2027-03-16 09:30', stage: court, law: ['國法§47Ⅰ', '國法§50Ⅰ'], text: '你第一次走進這間法庭。三位法官，比你想的高很多。後面有人在小聲說你的名字。', next: 'S4.first.020' },
  { id: 'S4.first.020', cam: 'defender', who: 'defender', text: '等一下審判長會問你，承不承認起訴書寫的事。你可以承認、否認，也可以先不說。', next: 'S4.first.030' },
  { id: 'S4.first.030', if: both(mine, knows), cam: 'defender', who: 'defender', law: ['律師法§38'], text: '記得我說過的：你要否認，是你的權利。但是那句話，要由你自己說。', next: 'S4.first.040' },
  { id: 'S4.first.040', cam: 'presiding', who: 'presiding', law: ['國法§47Ⅱ②', '刑訴§95Ⅰ②'], text: '檢察官起訴你殺害羅永峻和何素雲。你承認嗎？', next: 'S4.first.050' },
  { id: 'S4.first.050', if: mine, cam: 'presiding', law: ['國法§47Ⅱ②', '刑訴§156Ⅱ', '刑法§57'], text: '整個法庭都在等你。', next: 'S4.first.060',
    choices: [
      { id: 'admit', text: '「我承認。」', verdict: 'discretion', law: ['刑訴§156Ⅱ', '刑法§57'],
        why: '這是你的決定。檢察官還是要拿出其他證據，不能只靠你的話。早一點認，量刑的時候可能會被考慮，沒有人能保證。', set: [set('plea', 'admit'), set('guilty', true)], next: 'S4.first.070' },
      { id: 'deny', text: '「我不承認殺人。錢是我拿的。」', verdict: 'discretion', law: ['國法§47Ⅱ②', '刑訴§156Ⅳ'],
        why: '你有權利要求檢察官證明。只是證據一項一項拿出來的時候，羅以恩會坐在這裡，全部聽完。', set: [set('plea', 'deny'), set('guilty', false)], next: 'S4.first.080' },
      { id: 'mute', text: '「我現在不想回答。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '不回答，法院會當作你沒有承認，照一般的程序走。不能因此認定你有罪。', set: [set('plea', 'mute'), set('guilty', false)], next: 'S4.first.080' },
    ] },
  { id: 'S4.first.060', if: notMine, cam: 'presiding', law: ['國法§47Ⅱ②', '刑訴§156Ⅱ'], text: '整個法庭都在等你。', next: 'S4.first.070',
    choices: [
      { id: 'deny', text: '「不承認。我進去的時候，他們已經倒在地上了。」', verdict: 'ok', law: ['國法§47Ⅱ②', '刑訴§95Ⅰ④'],
        why: '你沒有做，就說沒有做。拿帳冊、沒有報警的部分，也可以照實承認。', set: [set('plea', 'deny'), set('guilty', false)], next: 'S4.first.080' },
      { id: 'admit', text: '「我承認。」同房的人說，認了會輕一點。', verdict: 'flaw', law: ['刑訴§156Ⅰ', '刑訴§156Ⅱ'],
        why: '你沒有做。為了怕判重而承認，等於替別人擔下兩條人命，那個人也不會再有人去找。', set: [set('plea', 'admit'), set('guilty', true)], next: 'S4.first.070' },
      { id: 'mute', text: '「我現在不想回答。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '不回答，法院會當作你沒有承認。不過你有話可以說，早一點說，法院才知道要查什麼。', set: [set('plea', 'mute'), set('guilty', false)], next: 'S4.first.080' },
    ] },
  { id: 'S4.first.070', if: is('plea', 'admit'), cam: 'judges', text: '後面有人倒抽了一口氣。三位法官互相看了一眼，書記官的手停在鍵盤上。', next: 'S4.first.080' },
  { id: 'S4.first.080', if: both(s3('last', 'admit'), no(is('plea', 'admit'))), cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§156Ⅰ'], text: '審判長，被告一月在偵查中說過「是我」。今天的說法不一樣了，請記明筆錄。', next: 'S4.first.090' },
  { id: 'S4.first.090', if: both(s3('last', 'deny'), is('plea', 'admit')), cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§156Ⅱ'], text: '被告一月說他進去的時候人已經倒了，今天承認。檢方還是會提出其他證據。', next: 'S4.join.010' },
  { id: 'S4.join.010', cam: 'witness', step: '羅以恩', fade: true, stage: [{ put: 'daughter', seat: 'witness' }], who: 'daughter', law: ['刑訴§455-38Ⅰ①', '刑訴§455-38Ⅱ'], text: '我不想只坐在後面聽。我想聲請參與訴訟。', next: 'S4.join.020' },
  { id: 'S4.join.020', cam: 'presiding', who: 'presiding', law: ['刑訴§455-40Ⅱ'], text: '法院要聽各方的意見。被告，你有沒有意見？',
    choices: [
      { id: 'yes', text: '「沒有意見。他應該在這裡。」', verdict: 'ok', law: ['刑訴§455-40Ⅱ', '刑訴§455-46Ⅰ'],
        why: '他是他們的女兒，有權利知道、也有權利說話。他能對證據和量刑表示意見，但是不能詰問證人。', set: [set('join', 'yes')], next: 'S4.join.040' },
      { id: 'no', text: '「我不要他坐在那裡看著我。」', verdict: 'flaw', law: ['刑訴§455-40Ⅱ'],
        why: '你可以表示意見，但是「不想看到他」不是理由。法院考慮的是案件的情節，和他跟這件事的關係。', set: [set('join', 'no')], next: 'S4.join.030' },
    ] },
  { id: 'S4.join.030', if: is('join', 'no'), cam: 'witness', who: 'daughter', text: '那你就低著頭。反正，你本來就不敢看我。', next: 'S4.join.040' },
  { id: 'S4.join.040', cam: 'witness', text: '他轉身走回去的時候，經過你旁邊。你聞到他身上的味道，是何素雲常用的那種洗衣精。', next: 'S4.file.010' },

  // ── 4/1 看證據、收回、帳冊、由誰來審 ──
  { id: 'S4.file.010', fade: true, scene: 'jailMeet', cam: 'jvTop', step: '卷宗', date: '2027-04-01 14:00', stage: [...meet, { lay: 'files', at: 'interview' }], law: ['國法§53Ⅰ', '刑訴§33Ⅱ'], text: '檢察官的證據，全部都給律師了。兩千多頁，他把重要的貼上標籤，一頁一頁翻給你看。', next: 'S4.file.020' },
  { id: 'S4.file.020', cam: 'jsSeat', who: 'defender_plain', text: '扳手的握柄上，驗出你、羅永峻，還有阮氏秋的 DNA。三個人平常都會用。', next: 'S4.file.030' },
  { id: 'S4.file.030', if: both(notMine, no(knows)), cam: 'jsSeat', text: '你這時候才告訴他，那天你移開過扳手，手上也有血。他閉上眼睛，又張開。「你早該說的。」', next: 'S4.file.040' },
  { id: 'S4.file.040', if: both(notMine, is('plea', 'admit')), cam: 'jsSeat', step: '收回', who: 'defender_plain', law: ['刑訴§156Ⅰ'], text: '我看完全部的卷，還是找不到你做這件事的樣子。沈先生，你為什麼要認？', next: 'S4.file.050',
    choices: [
      { id: 'yes', text: '「我沒有做。我怕會判死刑，才那樣說。」', verdict: 'ok', law: ['刑訴§156Ⅰ', '國法§54Ⅱ'],
        why: '說錯了可以更正。法院不能只憑你認過一次就判你有罪，還要看和事實符不符合。', set: [set('back', 'yes'), set('guilty', false)], next: 'S4.book.010' },
      { id: 'no', text: '「就這樣吧。反正沒有人會相信我。」', verdict: 'flaw', law: ['刑訴§156Ⅰ', '刑訴§156Ⅱ'],
        why: '有一個人相信你，他就坐在你對面。法院還是要調查，但是你把自己最重要的證人拿掉了：你自己。', set: [set('back', 'no')], next: 'S4.file.050' },
    ] },
  { id: 'S4.file.050', if: is('back', 'no'), cam: 'jsSeat', who: 'defender_plain', law: ['刑訴§156Ⅱ'], text: '……我會繼續查。你什麼時候想改變主意，就告訴我。', next: 'S4.book.010' },
  { id: 'S4.book.010', if: s1('book', 'keep'), cam: 'jsSeat', step: '帳冊', who: 'defender_plain', law: ['律師法§36', '刑法§165'], text: '還有一件事。少掉的那本帳冊，現在在哪裡？', next: 'S4.book.050',
    choices: [
      { id: 'give', text: '告訴他藏在哪裡，請他處理。', verdict: 'ok', law: ['刑法§57', '律師法§36'],
        why: '錢的事你已經承認了，帳冊只是證明你說的是真的。交出來，也讓羅以恩算得清楚公司剩下什麼。', set: [set('book', 'give')], next: 'S4.book.020' },
      { id: 'burn', text: '「請我太太去燒掉。」', verdict: 'illegal', err: 'ERR_HIDE_EVIDENCE', law: ['刑法§165', '刑法§167', '律師法§43Ⅱ'],
        why: '你藏自己案子的證據不會多一條罪，他替你燒掉，就可能犯湮滅證據罪。配偶只是可以減輕或免除其刑。', set: [set('book', 'burn')], next: 'S4.book.030' },
      { id: 'keep', text: '「我不想說。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '律師法§36'],
        why: '你沒有義務交出對自己不利的東西。不過大家都知道少了一本，不說，別人就會自己猜。', set: [set('book', 'keep')], next: 'S4.book.040' },
    ] },
  { id: 'S4.book.020', if: is('book', 'give'), cam: 'jsSeat', who: 'defender_plain', law: ['刑法§57'], text: '好。我會向檢察官說明是你主動交出來的。', next: 'S4.book.030' },
  { id: 'S4.book.030', if: is('book', 'burn'), cam: 'jsSeat', who: 'defender_plain', law: ['律師法§43Ⅱ', '刑法§165'], text: '不可能。你要讓他也坐進來這裡嗎？', next: 'S4.book.040' },
  { id: 'S4.book.040', if: is('book', 'keep'), cam: 'jsSeat', text: '他點點頭，在紙上寫了「帳冊」，後面打了一個問號。', next: 'S4.book.050' },
  { id: 'S4.book.050', if: s1('book', 'burn'), cam: 'jsSeat', text: '他問起那本帳冊。你說：「燒掉了。」他停了很久，才把那一行字寫下來。', next: 'S4.nine.010' },
  { id: 'S4.nine.010', cam: 'jsSeat', step: '由誰來審', who: 'defender_plain', law: ['國法§5Ⅰ', '國法§3Ⅰ'], text: '你的案子會由三位法官和六位國民法官一起審。有些人不想這樣，你呢？',
    choices: [
      { id: 'stay', text: '「好。至少他們還不認識我。」', verdict: 'discretion', law: ['國法§5Ⅰ'],
        why: '有人覺得一般人比較願意聽你的故事，也有人怕他們先看過新聞。兩種想法都有道理。', set: [set('nine', 'stay')], next: 'S4.nine.015' },
      { id: 'apply', text: '「我想只給法官審。可以聲請看看嗎？」', verdict: 'discretion', law: ['國法§6Ⅰ'],
        why: '你可以聲請，但是要有法律寫的理由，例如很難公平。法院不一定會准。', set: [set('nine', 'apply')], next: 'S4.nine.012' },
    ] },
  { id: 'S4.nine.012', if: applied, cam: 'jsSeat', who: 'defender_plain', law: ['國法§6Ⅰ①'], text: '要有法律寫的理由，還要有具體的事實。你為什麼不想給國民法官審？', next: 'S4.nine.015',
    choices: [
      { id: 'news', text: '「警察局那一句話，新聞一直在播。」', verdict: 'ok', law: ['國法§6Ⅰ①'],
        why: '外流的是偵查的內容，看過的人很多，這是查得到的事實。律師可以把報導一篇一篇附上去。准不准，還是由法院決定。', set: [set('reason', 'news')], next: 'S4.nine.015' },
      { id: 'look', text: '「一般人看到我，就會覺得是我做的。」', verdict: 'discretion', law: ['國法§6Ⅰ①'],
        why: '你會這樣想，很自然。但是這是擔心，不是事實。法院要看到具體的情形，才會認為審判很難公平。', set: [set('reason', 'look')], next: 'S4.nine.015' },
    ] },
  { id: 'S4.nine.015', cam: 'jsSeat', set: [{ run: 'routeS' }], branch: [{ if: heard, to: 'S4.nine.016' }], next: 'S4.gao.010' },
  { id: 'S4.nine.016', if: heard, fade: true, scene: 'court', cam: 'judges', date: '2027-04-08 10:00', stage: court, law: ['國法§6Ⅰ'], text: '你又被帶到法庭。今天只談一件事：由誰來審你。', next: 'S4.nine.017' },
  { id: 'S4.nine.017', if: both(heard, is('reason', 'news')), cam: 'defender', who: 'defender', law: ['國法§6Ⅰ①'], text: '「後來我有動手」那一句，三家媒體都登了。候選人早就有了成見，我們聲請由法官審理。', next: 'S4.nine.018' },
  { id: 'S4.nine.018', if: both(heard, is('reason', 'look')), cam: 'defender', who: 'defender', law: ['國法§6Ⅰ①'], text: '被告擔心國民法官對他有成見。我們聲請由法官審理。', next: 'S4.nine.019' },
  { id: 'S4.nine.019', if: both(heard, guilty), cam: 'presiding', who: 'presiding', law: ['國法§6Ⅰ④', '刑訴§156Ⅱ'], text: '你認罪了。法院可以改照通常審判程序，由三位法官審理，還是會調查證據。你聽懂了嗎？', next: 'S4.nine.020',
    choices: [
      { id: 'ask', text: '「聽懂了。我認罪，法院還是要看其他證據。」', verdict: 'ok', law: ['國法§6Ⅰ④', '刑訴§156Ⅱ'],
        why: '兩種程序都要調查其他證據，也都要決定刑度。審判長先說明清楚，法院才能考慮要不要改由法官審理。', set: [set('told', 'ask')], next: 'S4.nine.020' },
      { id: 'any', text: '「都可以。反正我都認了。」', verdict: 'flaw', law: ['國法§6Ⅰ④', '刑訴§95Ⅰ③'],
        why: '由誰來審，會影響審判怎麼進行、由幾個人決定你的刑度。聽不懂可以先問律師，不用急著點頭。', set: [set('told', 'any')], next: 'S4.nine.020' },
    ] },
  { id: 'S4.nine.020', if: both(heard, guilty), cam: 'prosecutor', who: 'prosecutor', law: ['國法§6Ⅰ'], text: '檢方沒有意見，請法院依照案件的情節決定。', next: 'S4.nine.022' },
  { id: 'S4.nine.022', if: both(heard, no(guilty)), cam: 'prosecutor', who: 'prosecutor', law: ['國法§6Ⅰ'], text: '檢方不同意。有沒有成見，選任的時候就可以問清楚。', next: 'S4.nine.024' },
  { id: 'S4.nine.024', if: both(refused, no(guilty), is('reason', 'news')), cam: 'presiding', who: 'presiding', law: ['國法§6Ⅰ'], text: '新聞的影響，選任的時候可以一個一個問清楚。聲請駁回，由國民法官一起審判。', next: 'S4.nine.026' },
  { id: 'S4.nine.026', if: both(refused, no(guilty), is('reason', 'look')), cam: 'presiding', who: 'presiding', law: ['國法§6Ⅰ①'], text: '聲請沒有提出具體的事實。駁回，由國民法官一起審判。', next: 'S4.nine.028' },
  { id: 'S4.nine.028', if: both(refused, guilty), cam: 'presiding', who: 'presiding', law: ['國法§6Ⅰ④', '國法§6Ⅲ'], text: '被告雖然認罪，但是依照這件案子的情節，還是由國民法官一起審理比較適當。', next: 'S4.nine.030' },
  { id: 'S4.nine.030', if: both(refused, applied), cam: 'defender', who: 'defender', text: '沒關係，至少他們知道我們擔心什麼。', next: 'S4.nine.040' },
  { id: 'S4.nine.040', if: both(granted, no(guilty)), cam: 'presiding', who: 'presiding', law: ['國法§6Ⅰ①', '國法§6Ⅲ'], text: '外流的是警詢的內容，看過的人很多，難以期待公正。本件不行國民參與審判，由三位法官審理。', next: 'S4.nine.045' },
  { id: 'S4.nine.045', if: both(granted, guilty), cam: 'presiding', who: 'presiding', law: ['國法§6Ⅰ④', '國法§6Ⅲ'], text: '被告認罪，也了解通常審判的程序。本件不行國民參與審判，由三位法官審理。', next: 'S4.nine.050' },
  { id: 'S4.nine.050', if: granted, cam: 'defender', who: 'defender', law: ['國法§6Ⅳ', '國法細則§7'], text: '檢察官還可以抗告。確定以後，整份卷會先送給三位法官看，包括警察局的那份筆錄。', next: 'S4.gao.010' },

  // ── 4/12 高啟仁，和律師意見不同 ──
  { id: 'S4.gao.010', fade: true, scene: 'jailMeet', cam: 'jsSeat', step: '另一個名字', date: '2027-04-12 15:00', stage: meet, who: 'defender_plain', law: ['刑訴§154Ⅱ'], text: '後巷的住戶說，那天晚上十點多聽到機車停下來。我會請高啟仁來作證。', next: 'S4.gao.020' },
  { id: 'S4.gao.020', if: both(mine, knows), cam: 'jsSeat', who: 'defender_plain', law: ['律師法§38'], text: '我會問檢察官為什麼沒有查清楚。但是我不會說是他殺的，因為我知道不是。', next: 'S4.gao.030' },
  { id: 'S4.gao.030', cam: 'jsSeat', law: ['律師法§38', '刑訴§154Ⅰ'], text: '你想了一下，跟他說：',
    choices: [
      { id: 'fair', text: '「證據到哪裡，就說到哪裡。」', verdict: 'ok', law: ['刑訴§154Ⅱ', '律師法§38'],
        why: '要證明的人是檢察官，不是你。指出哪裡沒有查清楚就夠了，不用替他找一個兇手。', set: [set('gao', 'fair')], next: 'S4.gao.070' },
      { id: 'push', text: '「你要跟他們說，就是高啟仁做的。」', verdict: 'flaw', law: ['律師法§38', '刑訴§154Ⅰ'],
        why: '沒有證據就在法庭上說別人殺人，聽的人會覺得你在推卸。他也一樣受無罪推定保護。', set: [set('gao', 'push')], next: 'S4.gao.040' },
    ] },
  { id: 'S4.gao.040', if: both(is('gao', 'push'), mine, knows), cam: 'jsSeat', who: 'defender_plain', law: ['律師法§38', '律師法§32'], text: '我做不到。你可以換一個律師，但是只要我還在這裡，我就不會說這句話。', next: 'S4.gao.050' },
  { id: 'S4.gao.050', if: both(is('gao', 'push'), no(both(mine, knows))), cam: 'jsSeat', who: 'defender_plain', law: ['律師法§38'], text: '我手上只有一則簡訊、一輛機車。這可以讓人懷疑，還不能說是他。', next: 'S4.gao.060' },
  { id: 'S4.gao.060', if: is('gao', 'push'), cam: 'jsSeat', text: '你看著桌子，過了很久才說：「……你留下來。就照你說的。」', next: 'S4.gao.070' },
  { id: 'S4.gao.070', if: mine, cam: 'jvWindow', text: '高啟仁說不清楚那天晚上在哪裡，而你知道他只是經過。這件事，你每天都帶著。', next: 'S4.gao.080' },
  { id: 'S4.gao.080', if: notMine, cam: 'jvWindow', text: '你沒有看到他，所以你也只能說：我沒有看到。', next: 'S4.gao.090' },
  { id: 'S4.gao.090', if: both(granted, no(guilty)), fade: true, scene: 'jailMeet', cam: 'jsSeat', step: '三位法官', date: '2027-04-16 10:00', stage: meet, set: [{ set: ['route', 'ordinary'] }], who: 'defender_plain', law: ['國法§6Ⅳ'], text: '檢察官抗告，高等法院昨天駁回了。你的案子，確定由三位法官審理。', next: 'S4.gao.095' },
  { id: 'S4.gao.095', if: both(granted, guilty), fade: true, scene: 'jailMeet', cam: 'jsSeat', step: '三位法官', date: '2027-04-16 10:00', stage: meet, set: [{ set: ['route', 'ordinary'] }], who: 'defender_plain', law: ['國法§6Ⅳ'], text: '兩邊都不抗告，裁定確定了。你的案子，由三位法官審理。', next: 'S4.pre.010' },

  // ── 4/20 準備程序 ──
  { id: 'S4.pre.010', fade: true, scene: 'court', cam: 'victim', step: '哪些證據可以用', date: '2027-04-20 09:30', stage: [...court, { put: 'daughter', seat: 'participant' }], law: ['刑訴§455-40Ⅱ', '國法§47Ⅱ⑥'], text: '法院准許羅以恩參與訴訟。他現在坐在檢察官旁邊，正對著你。', next: 'S4.pre.020' },
  { id: 'S4.pre.020', if: guilty, cam: 'presiding', who: 'presiding', law: ['刑訴§156Ⅱ', '國法§47Ⅱ⑥'], text: '被告承認起訴的事實，但是其他證據仍然要調查。今天要決定，哪些證據可以使用。', next: 'S4.pre.030' },
  { id: 'S4.pre.030', if: no(guilty), cam: 'presiding', who: 'presiding', law: ['國法§47Ⅱ②', '國法§47Ⅱ⑥'], text: '被告沒有承認殺人。今天要決定，哪些證據可以在審判的時候使用。', next: 'S4.pre.040' },
  { id: 'S4.pre.040', cam: 'presiding', who: 'presiding', law: ['刑訴§156Ⅰ', '刑訴§158-2Ⅱ'], text: '警詢筆錄寫著：「後來我有動手。」被告，那天晚上有沒有人打你、罵你？',
    choices: [
      { id: 'no', text: '「沒有。我說過要等律師，可是他一直問。」', verdict: 'ok', law: ['刑訴§158-2Ⅱ', '刑訴§95Ⅱ'],
        why: '你說的是真的，也剛好說到重點：不用有人打你，律師沒到就繼續問，已經足以讓這份筆錄不能用。', set: [set('beat', 'no')], next: 'S4.pre.060' },
      { id: 'lie', text: '「有，他打我的手臂。」', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['刑法§169Ⅰ', '刑訴§100-1Ⅰ'],
        why: '沒有這回事。全程的錄影都在，一播就知道。你本來有理的地方，也會因為這句話變得沒有人相信。', set: [set('beat', 'lie')], next: 'S4.pre.050' },
      { id: 'mute', text: '請律師替你說。', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§158-2Ⅱ'],
        why: '這是法律問題，可以由律師說明。', set: [set('beat', 'mute')], next: 'S4.pre.060' },
    ] },
  { id: 'S4.pre.050', if: is('beat', 'lie'), cam: 'defender', who: 'defender', law: ['律師法§38'], text: '審判長，請讓我和他說一句話。……被告更正：沒有人打他。', next: 'S4.pre.060' },
  { id: 'S4.pre.060', cam: 'defender', who: 'defender', law: ['刑訴§95Ⅱ', '刑訴§158-2Ⅱ'], text: '他九點半就說要請律師，十點四十還是開始問。這份筆錄不能當作證據。', next: 'S4.pre.070' },
  { id: 'S4.pre.070', cam: 'prosecutor', who: 'prosecutor', text: '取得的方式有問題，檢方不使用這份筆錄。', next: 'S4.coat.010' },
  { id: 'S4.coat.010', cam: 'prosecutor', step: '外套', who: 'prosecutor', law: ['刑訴§130', '刑訴§131-1'], text: '外套在被告的車上找到，袖口有羅永峻的血。', next: 'S4.coat.020' },
  { id: 'S4.coat.020', if: s1('car', 'yes'), cam: 'prosecutor', who: 'prosecutor', law: ['刑訴§131-1'], text: '搜車是被告自己同意的。這是他簽名的同意書。', next: 'S4.coat.030' },
  { id: 'S4.coat.030', cam: 'presiding', who: 'presiding', law: ['刑訴§158-4'], text: '被告、辯護人，對外套有什麼意見？',
    choices: [
      { id: 'law', text: '把那天在房間裡說過的話，照實說出來。', verdict: 'ok', law: ['刑訴§131-1', '刑訴§158-4'],
        why: '你有沒有同意、警察怎麼說，只有你和他在場。說清楚了，法院才能判斷搜索合不合法。', set: [set('coat', 'law')], next: 'S4.coat.050' },
      { id: 'plant', text: '「血是警察自己抹上去的。」', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['刑法§169Ⅰ', '刑訴§158-4'],
        why: '你知道那些血是怎麼來的。編造這種話是在誣賴別人，也會讓法院不再聽你說搜索的問題。', set: [set('coat', 'plant')], next: 'S4.coat.040' },
    ] },
  { id: 'S4.coat.040', if: is('coat', 'plant'), cam: 'judgeRight', who: 'judge_b', text: '這是很嚴重的指控。你有證據嗎？……沒有的話，請你想清楚再說。', next: 'S4.coat.050' },
  { id: 'S4.coat.050', if: both(is('coat', 'law'), s1('car', 'no')), cam: 'defender', text: '你說：「我問他有沒有搜索票，我說我不同意。他還是把鑰匙拿走了。」溫若瑾接著說明法律。', next: 'S4.coat.060' },
  { id: 'S4.coat.060', if: both(is('coat', 'law'), s1('car', 'yes')), cam: 'defender', text: '你說：「是我把鑰匙推過去的。」溫若瑾看著同意書，沒有再爭執。', next: 'S4.coat.070' },
  { id: 'S4.coat.070', if: both(is('coat', 'law'), s1('car', 'hide')), cam: 'defender', text: '你說：「我跟他說，那不是我的車。」你騙了他，也就沒有說過你不同意。', next: 'S4.coat.080' },
  { id: 'S4.coat.080', if: coatOut, cam: 'presiding', who: 'presiding', law: ['刑訴§130', '刑訴§158-4'], text: '被告明白拒絕，也沒有急迫的情況，警察仍然搜車。權衡之後，外套不能當證據。', next: 'S4.coat.090' },
  { id: 'S4.coat.090', if: both(no(coatOut), s1('car', 'yes')), cam: 'presiding', who: 'presiding', law: ['刑訴§131-1'], text: '搜索經過被告同意，程序合法。外套可以使用。', next: 'S4.coat.100' },
  { id: 'S4.coat.100', if: both(no(coatOut), no(s1('car', 'yes'))), cam: 'presiding', who: 'presiding', law: ['刑訴§158-4'], text: '搜索的程序違法。但是外套是重要的物證，權衡之後，可以使用。', next: 'S4.coat.110' },
  { id: 'S4.coat.110', if: both(coatOut, mine), cam: 'victim', text: '你應該要鬆一口氣。可是你看到羅以恩的手，把紙捏成了一團。', next: 'S4.coat.120' },
  { id: 'S4.coat.120', if: both(coatOut, notMine), cam: 'victim', text: '那些血，是你扶羅永峻的時候沾到的。現在不會有人問你了，也不會有人知道你扶過羅永峻。', next: 'S4.coat.130' },
  { id: 'S4.coat.130', cam: 'presiding', step: '爭點', who: 'presiding', law: ['國法§47Ⅱ③', '國法§47Ⅲ'], set: [...admit(true, 'E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'), ...admit(false, 'E5', 'E7'), { set: ['route', 'citizen'] }],
    text: '證據整理完畢。六月七日選任國民法官，八日開庭。', branch: [{ if: coatOut, to: 'S4.coat.140' }], next: 'S4.home.010' },
  { id: 'S4.coat.140', if: coatOut, cam: 'defender', set: admit(false, 'E4'), who: 'defender', text: '外套不會出現在法庭上，國民法官也不會知道有這件東西。我們先回去。', next: 'S4.home.010' },

  // ── 5/6 太太 ──
  { id: 'S4.home.010', fade: true, scene: 'visitRoom', cam: 'vwWife', step: '太太', date: '2027-05-06 10:20', stage: [{ clear: true }, { put: 'wife', seat: 'vwWife' }], who: 'wife', text: '我把陽台的花都換過了。……房子的事，我想跟你商量。', next: 'S4.home.020' },
  { id: 'S4.home.020', cam: 'vwWife', who: 'wife', law: ['刑法§57'], text: '你拿公司的六百二十萬，是以恩的錢了。我想把房子賣掉，先還他一些。',
    choices: [
      { id: 'pay', text: '「賣吧。那本來就不是我們的。」', verdict: 'ok', law: ['刑法§57'],
        why: '錢的事你已經承認了。還錢不是買原諒，是把不屬於你的東西還回去。量刑的時候，法院也會看犯後的態度。', set: [set('pay', 'pay')], next: 'S4.home.050' },
      { id: 'wait', text: '「等判決出來再說。你還要住。」', verdict: 'discretion', law: ['刑法§57'],
        why: '你擔心他沒有地方住，這也是真的。只是羅以恩要等的，又多了好幾個月。', set: [set('pay', 'wait')], next: 'S4.home.050' },
      { id: 'no', text: '「還了，不就等於承認人是我殺的？」', verdict: 'flaw', law: ['刑法§57'],
        why: '這是兩件事。你一直說錢是你拿的，還錢只是照你說過的話去做。', set: [set('pay', 'no')], next: 'S4.home.030' },
    ] },
  { id: 'S4.home.030', if: is('pay', 'no'), cam: 'vwWife', who: 'wife', text: '……你自己說過，錢是你拿的。', next: 'S4.home.050' },
  { id: 'S4.home.050', if: both(mine, s3('wife', 'not'), no(guilty)), cam: 'vwWife', step: '他替你說話', who: 'wife', text: '昨天有記者來，我又跟他說了一次：不是你。鄰居問，我也這樣說。', next: 'S4.home.070',
    choices: [
      { id: 'stop', text: '「不要再替我說話了。」', verdict: 'ok', law: ['刑訴§180Ⅰ①', '羈押法§62Ⅰ'],
        why: '你沒有在錄音裡說更多，但是你讓他停下來。他不用再為一句他不知道真假的話，去面對所有人。', set: [set('home', 'stop')], next: 'S4.home.060' },
      { id: 'let', text: '「謝謝你。」', verdict: 'flaw', law: ['刑訴§180Ⅰ①'],
        why: '他每說一次，以後就要多收回一次。你可以不告訴他原因，但是可以請他不要再說。', set: [set('home', 'let')], next: 'S4.home.070' },
    ] },
  { id: 'S4.home.060', if: is('home', 'stop'), cam: 'vwWife', text: '他把話筒握得很緊。過了很久，他說：「……好。我知道了。」', next: 'S4.home.070' },
  { id: 'S4.home.070', if: both(mine, guilty), cam: 'vwWife', who: 'wife', text: '你認罪的那天，我在新聞上看到的。……我還是會來。我不知道為什麼，但是我會來。', next: 'S4.home.080' },
  { id: 'S4.home.080', if: both(notMine, guilty), cam: 'vwWife', who: 'wife', text: '你跟我說過不是你的。你為什麼要認？你不要這樣，我會怕。', next: 'S4.home.090' },
  { id: 'S4.home.090', cam: 'visitRoom', stage: [{ remove: 'wife' }], fade: true, text: '他走以前，把手貼在玻璃上。你也把手放上去。玻璃很冷。', next: 'S4.fear.010' },

  // ── 5/20 開庭以前 ──
  { id: 'S4.fear.010', fade: true, scene: 'jailMeet', cam: 'jsSeat', step: '開庭以前', date: '2027-05-20 14:00', stage: meet, text: '你問他：「你老實說，我會不會被判死刑？」', next: 'S4.fear.020' },
  { id: 'S4.fear.020', cam: 'jsSeat', who: 'defender_plain', law: ['國法§83Ⅲ', '憲判8'], text: '有可能。要三位法官全部，加上國民法官，九個人裡至少六個人同意。', next: 'S4.fear.030' },
  { id: 'S4.fear.030', if: guilty, cam: 'jsSeat', who: 'defender_plain', law: ['刑法§57', '憲判8'], text: '你認了，審判會花比較多時間在該怎麼判。你是什麼樣的人、做了什麼、之後做了什麼。', next: 'S4.fear.040' },
  { id: 'S4.fear.040', if: no(guilty), cam: 'jsSeat', who: 'defender_plain', law: ['刑訴§154Ⅱ', '刑訴§161Ⅰ'], text: '前兩天，檢察官要證明是你做的。他證明不了，就不會走到那一步。', next: 'S4.fear.050' },
  { id: 'S4.fear.050', cam: 'jsSeat', step: '要不要開口', who: 'defender_plain', law: ['刑訴§288Ⅲ', '刑訴§95Ⅰ②'], text: '第三天，審判長會問你問題，檢察官也會問。你想回答嗎？現在先想好。',
    choices: [
      { id: 'all', text: '「我想自己說，全部都回答。」', verdict: 'discretion', law: ['刑訴§288Ⅲ'],
        why: '國民法官會第一次聽到你的聲音。好處是他們認識你，風險是檢察官每一題都可以追問。', set: [set('stand', 'all')], next: 'S4.fear.060' },
      { id: 'part', text: '「錢的事我說，那天晚上的事我不說。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '你可以選擇回答哪些題目。國民法官會被告知，不能因為你不說就認定你有罪。', set: [set('stand', 'part')], next: 'S4.fear.060' },
      { id: 'mute', text: '「我不說。你替我說。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '緘默是你的權利。最後你還是有一次說話的機會，沒有人可以打斷你。', set: [set('stand', 'mute')], next: 'S4.fear.060' },
    ] },
  { id: 'S4.fear.060', cam: 'jsSeat', who: 'defender_plain', law: ['刑訴§95Ⅰ②'], text: '好。到那天，你還是可以改變主意。', next: 'S4.fear.070' },
  { id: 'S4.fear.070', if: is('dear', 'ask'), cam: 'jsSeat', who: 'defender_plain', text: '你寫給羅以恩的信，我問過了。他說：「開完庭再說。」信我先替你收著。', next: 'S4.fear.080' },
  { id: 'S4.fear.080', cam: 'jsSeat', branch: [{ if: trio, to: 'S4.night.010' }], next: 'S4.hall.010' },

  // ── 6/7 選任 ──
  { id: 'S4.hall.010', fade: true, scene: 'cell', cam: 'ceGuard', light: 'day', step: '選任', date: '2027-06-07 07:20', stage: [{ clear: true }, { put: 'jailer', seat: 'ceGuard' }], who: 'jailer', law: ['國法§24Ⅱ'], text: '2613，今天選國民法官。你可以不到場，要不要去？',
    choices: [
      { id: 'go', text: '「我要去。」', verdict: 'discretion', law: ['國法§24Ⅱ'],
        why: '你可以看到要審你的人，也可以小聲告訴律師你的感覺。', set: [set('hall', 'go')], next: 'S4.hall.020' },
      { id: 'stay', text: '「不去了，讓律師處理。」', verdict: 'discretion', law: ['國法§24Ⅱ'],
        why: '選任程序律師會在場，你不到也沒有關係。有些律師也覺得這樣比較好，候選人不會一直看著你。', set: [set('hall', 'stay')], next: 'S4.hall.080' },
    ] },
  { id: 'S4.hall.020', if: is('hall', 'go'), fade: true, scene: 'selection', cam: 'hall', date: '2027-06-07 09:00', stage: [...officials, ...pool, { put: 'candidate_28', seat: 'hall10' }, { put: 'candidate_31', seat: 'hall12' }], law: ['國法§24Ⅰ', '國法§25Ⅰ'], text: '他們一排一排坐著，看起來就像早上一起等公車的人。有幾個人看著你，很快又轉開。', next: 'S4.hall.030' },
  { id: 'S4.hall.030', if: is('hall', 'go'), cam: 'hallJudgeB', who: 'judge_b', law: ['國法§26Ⅰ', '國法§26Ⅱ'], text: '有誰覺得，被起訴的人大概就是有罪？', next: 'S4.hall.040' },
  { id: 'S4.hall.040', if: is('hall', 'go'), cam: 'hallTen', stage: [{ hold: 'oath', who: 'candidate_28' }], law: ['國法§15⑨', '國法§27Ⅰ'], text: '28 號舉手，舉得很高。他盯著你看，沒有移開。',
    choices: [
      { id: 'tell', text: '小聲告訴律師：「那個人，我怕他不會聽。」', verdict: 'ok', law: ['國法§27Ⅰ', '國法§15⑨'],
        why: '律師可以附理由聲請不選任他，而且這種聲請不能違反你明白表示的意思。你的感覺，律師需要知道。', set: [set('c28', 'tell')], next: 'S4.hall.060' },
      { id: 'glare', text: '也盯著他看，不移開。', verdict: 'flaw', law: ['國法§24Ⅱ'],
        why: '你很委屈，但是其他三十幾個人也在看你。法院覺得不適當，還可以不讓你在場。', set: [set('c28', 'glare')], next: 'S4.hall.050' },
    ], next: 'S4.hall.050' },
  { id: 'S4.hall.050', if: is('c28', 'glare'), cam: 'hallDefender', who: 'defender', text: '沈先生，看我這邊。……他的事，我來處理。', next: 'S4.hall.060' },
  { id: 'S4.hall.060', if: is('hall', 'go'), cam: 'hallJudgeB', stage: [{ hold: null, who: 'candidate_28' }], who: 'judge_b', law: ['國法§27Ⅰ'], text: '28 號說他不看證據也知道答案。合議庭裁定不選任。', next: 'S4.hall.070' },
  { id: 'S4.hall.070', if: is('hall', 'go'), fade: true, cam: 'askedTop', stage: [...officials, ...pool, { lay: 'drawn8', at: 'asked' }], law: ['國法§29Ⅰ', '國法§29Ⅱ'], text: '抽籤抽出六位國民法官，兩位備位。你記住了他們的號碼，不知道他們的名字。', next: 'S4.night.010' },
  { id: 'S4.hall.080', if: is('hall', 'stay'), cam: 'ceWindow', stage: [{ remove: 'jailer' }], date: '2027-06-07 15:30', text: '下午，律師打電話來轉告：六位國民法官、兩位備位，選好了。', next: 'S4.night.010' },
  { id: 'S4.night.010', fade: true, scene: 'cell', cam: 'cell', light: 'night', step: '前一晚', date: '2027-06-07 21:30', stage: [{ clear: true }], text: '太太送來的襯衫摺好放在床上，是你以前開會穿的那一件。領口大了一圈。', next: 'S4.night.020' },
  { id: 'S4.night.020', if: both(mine, guilty), cam: 'ceWindow', text: '明天你要在他們的女兒面前，聽別人把那天晚上從頭說一遍。這一次，你不能走開。', next: 'S4.night.030' },
  { id: 'S4.night.030', if: both(mine, no(guilty)), cam: 'ceWindow', text: '明天會有九個人看著你，想知道你有沒有說實話。你自己知道答案。', next: 'S4.night.040' },
  { id: 'S4.night.040', if: both(notMine, no(guilty)), cam: 'ceWindow', text: '明天會有九個人看著你。你要怎麼讓他們相信，一個沒有打電話求救的人，說的是真的？', next: 'S4.night.050' },
  { id: 'S4.night.050', if: both(notMine, guilty), cam: 'ceWindow', text: '明天你要坐在那裡，替一個你不知道名字的人受審。現在說，還來得及嗎？', next: 'S4.night.060' },
  { id: 'S4.night.060', cam: 'ceWindow', text: '燈沒有全部關掉。你數著牆外的車聲，等天亮。', next: 'END' },
];

/** 改由三位法官審理以後，同一格換條號、換日期、換只有國民法官法庭才成立的話（和 a4.ts、d4.ts 一樣） */
const at = (id: string) => base.find((n) => n.id === id)!;
const other = (id: string, text?: string, more: Partial<Node> = {}): [string, Cond, string, Partial<Node>] => [id, trio, text ?? at(id).text!, { ...lawful(at(id)), next: at(id).next ?? at(id).choices![0]!.next, ...more }];
const whys = (id: string, list: Record<string, string>): Partial<Node> => ({ choices: lawful(at(id)).choices!.map((c) => list[c.id] ? { ...c, why: list[c.id]! } : c) });
export const nodes: Node[] = vary(base, [
  other('S4.pre.010'), other('S4.pre.020'), other('S4.pre.030'),
  other('S4.coat.130', '證據整理完畢。五月十一日第一次開庭。', { set: [...admit(true, 'E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'), ...admit(false, 'E5', 'E7')] }),
  other('S4.coat.140', '外套不能用。三位法官都看過它的報告，可是判決裡一個字都不能寫。我們先回去。'),
  other('S4.fear.010', undefined, { date: '2027-05-07 14:00' }),
  other('S4.fear.020', '有可能。要三位法官全部同意。少一個人，就不能判死刑。', { law: ['憲判8'] }),
  other('S4.fear.040', '檢察官要先證明是你做的。他證明不了，就不會走到那一步。'),
  other('S4.fear.050', '第二次開庭，審判長會問你問題，檢察官也會問。你想回答嗎？現在先想好。', whys('S4.fear.050', { all: '法官看過你的筆錄，但是沒有聽過你自己從頭說一次。風險是檢察官每一題都可以追問。', part: '你可以選擇回答哪些題目。法官不能因為你不說，就認定你有罪。' })),
  other('S4.night.010', undefined, { date: '2027-05-10 21:30' }),
  other('S4.night.030', '明天三位法官會看著你，想知道你有沒有說實話。你自己知道答案。'),
  other('S4.night.040', '明天三位法官會看著你。你要怎麼讓他們相信，一個沒有打電話求救的人，說的是真的？'),
]);

const ME: RoleId[] = ['defendant'];
export const docs: Doc[] = [...before,
  { id: 's4.plea', title: '我在法庭上的答辯', for: ME, if: { flag: 'f.s4.plea' }, body: [{ if: is('plea', 'admit'), text: '三月十六日：我承認。' }, { if: is('plea', 'deny'), text: '三月十六日：我不承認殺人。' }, { if: is('plea', 'mute'), text: '三月十六日：我沒有回答。' }, { if: is('back', 'yes'), text: '四月，我告訴律師，我沒有做。他會替我更正。' }, { if: is('back', 'no'), text: '四月，律師問我為什麼要認。我沒有收回。' }] },
  { id: 's4.list', title: '開庭會用的證據', for: ME, if: { eq: ['ev.E12.admitted', true] }, body: ['扳手：握柄有我、羅永峻、阮氏秋的 DNA。', '監視器：我的車 21:52 進、22:41 出。', '通聯：21:55 到 22:12，我和太太講電話。', '五金行的購買紀錄、保單、帳目、精神鑑定。', { if: coatOut, text: '外套：不能用。' }, { if: no(coatOut), text: '外套：可以用。袖口有羅永峻的血。' }, '警詢筆錄：不能用。'] },
  { id: 's4.stand', title: '第三天，要不要回答', for: ME, if: both({ flag: 'f.s4.stand' }, no(trio)), body: [{ if: is('stand', 'all'), text: '我想全部都回答。' }, { if: is('stand', 'part'), text: '錢的事我說，那天晚上的事不說。' }, { if: is('stand', 'mute'), text: '我不說，請律師替我說。' }, '到那天，還可以改變主意。'] },
  { id: 's4.stand3', title: '第二次開庭，要不要回答', for: ME, if: both({ flag: 'f.s4.stand' }, trio), body: [{ if: is('stand', 'all'), text: '我想全部都回答。' }, { if: is('stand', 'part'), text: '錢的事我說，那天晚上的事不說。' }, { if: is('stand', 'mute'), text: '我不說，請律師替我說。' }, '到那天，還可以改變主意。'] },
  { id: 's4.trio', title: '裁定：不行國民參與審判（節本）', for: ME, if: trio, body: ['本件不行國民參與審判，由三位法官審理。', { if: no(guilty), text: '理由：警詢筆錄的內容外流，三家媒體刊登，難以期待公正。' }, { if: guilty, text: '理由：被告認罪，也了解通常審判的程序，依案件情節，由法官審理為適當。' }, '偵查卷證全部送交法院。'] },
];
