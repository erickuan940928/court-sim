// 被告線　第五章：被告席。玩家就是沈柏舟，2027 年 6 月 8 日到 10 日，國民法官法庭。
// 證人、鑑定人說的話，和法官線（k2～k4）、檢察官線（a5）、辯護人線（d5）一致；這次換成玩家坐在被告席上聽。
// 真相只有旁白和「只有你知道的事」可以說；玩家可以選擇在法庭上說出來。對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C33。
//
// 旗標（都在 f.s5，第六章會用）：
//   plea   'admit' | 'deny'              開庭時的答辯          guilty true | false        算不算認罪（第六章照這個走）
//   coat   'held' | 'deny' | 'mute'      外套的血（E4 能用才有）  ruan  'hear' | 'shout' | 'sorry'  阮氏秋作證
//   gao    'saw' | 'you' | 'none'        自己問高啟仁          talk  'all' | 'part' | 'mute'      要不要接受訊問
//   how    'plan' | 'sudden' | 'made'    認罪以後，怎麼說經過   why   'fear' | 'other' | 'mute'    為什麼沒有打電話
//   juror  'think' | 'late' | 'mute'     4 號的問題            look  'down' | 'meet'              第三天結束，看羅以恩
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';
import { CITIZEN, silent, insert, weave } from './deck.ts';
import { nine } from './people.ts';
import { chapter as s4, docs as before } from './s4.ts';

export const chapter: Chapter = {
  id: 'S5', title: '第五章　被告席', order: 5, line: 'defendant', after: 'S4', me: 'defendant', route: 'citizen',
  path: { if: { not: { eq: ['route', 'ordinary'] } }, note: '這件案子改由三位法官審理。這一章是國民法官一起審判的版本，可以改走這條路線，你在前面的其他決定都會保留。', go: '改由國民法官一起審判，進第五章', set: [{ set: ['route', 'citizen'] }] },
  brief: '三天的審判。你坐在被告席上，聽別人說那天晚上的事。輪到你的時候，要說什麼？',
  start: 'S5.open.010', date: '2027-06-08 08:50', audience: 0, cast: {},
  titles: { prosecutor: '檢察官', defender: '你的律師', witness_cai: '證人', witness_gao: '證人', witness_ruan: '證人', daughter: '訴訟參與人' },
  init: [...s4.init!, { set: ['route', 'citizen'] },
    ...['E1', 'E2', 'E3', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', true] })), ...['E4', 'E5', 'E7'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', false] })),
    { set: ['f.s4', { dear: 'ask', join: 'yes', plea: 'deny', guilty: false, book: 'give', nine: 'stay', gao: 'fair', beat: 'no', coat: 'law', pay: 'pay', stand: 'all', hall: 'go', c28: 'tell' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.s5.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.s5.' + path, value] });
const was = (path: string, value: unknown): Cond => ({ eq: ['f.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...all: Cond[]): Cond => ({ all });
const T = (t: 'A' | 'B' | 'C'): Cond => ({ eq: ['truth', t] });
const mine = no(T('C')), notMine = T('C');
const guilty = is('guilty', true), coat: Cond = { eq: ['ev.E4.admitted', true] };
const knows: Cond = { any: [was('s2.say', 'truth'), was('s3.tell', 'truth')] };
const seen = (...items: string[]): Effect[] => items.map((e) => ({ set: ['ev.' + e + '.investigated', true] }));
const court = (...more: StageCue[]): StageCue[] => [...nine(), { remove: 'candidate_28' }, { put: 'wife', seat: 'guest2' }, ...more];

export const nodes: Node[] = insert(weave([
  // ── 第一天 ──
  { id: 'S5.open.010', scene: 'holding', cam: 'hdBailiff', light: 'day', step: '開庭以前', date: '2027-06-08 08:50', stage: [{ clear: true }, { put: 'bailiff', seat: 'hdBailiff' }], set: [{ set: ['role', 'defendant'] }], who: 'bailiff', law: ['刑訴§282'], text: '襯衫很好看。走到法庭門口，我會幫你把手銬拿掉，不讓國民法官看到。', next: 'S5.open.020' },
  { id: 'S5.open.020', fade: true, scene: 'courtCitizen', cam: 'nine', step: '開庭', date: '2027-06-08 09:00', stage: court({ gavel: 1 }), law: ['國法§3Ⅰ'], text: '法檯上坐著九個人。三位穿法袍，六位穿著平常的衣服。九個人都在看你。', next: 'S5.open.030' },
  { id: 'S5.open.030', cam: 'cDefender', who: 'defender', text: '看說話的人就好。我在你旁邊。', next: 'S5.open.040' },
  { id: 'S5.open.040', cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§286', '刑法§271Ⅰ'], text: '被告因為挪用公司的錢，在去年十月十六日晚上，殺害了羅永峻和何素雲。', next: 'S5.open.050' },
  { id: 'S5.open.050', cam: 'chief', who: 'presiding', law: ['刑訴§287', '刑訴§95Ⅰ②'], text: '被告，你可以保持緘默，也可以說話。檢察官說的事實，你承認嗎？', next: 'S5.open.060' },
  { id: 'S5.open.060', if: both(mine, was('s4.guilty', true)), cam: 'chief', law: ['刑訴§156Ⅱ', '刑法§57'], text: '三月的時候，你已經說過一次。', next: 'S5.open.070',
    choices: [
      { id: 'admit', text: '「承認。人是我殺的。」', verdict: 'discretion', law: ['刑訴§156Ⅱ', '刑法§57'],
        why: '這一次，他們的女兒坐在你對面。你說出來以後，接下來三天要決定的，是你該受什麼樣的刑。', set: [set('plea', 'admit'), set('guilty', true)], next: 'S5.open.100' },
      { id: 'deny', text: '「……不承認。三月說的不算。」', verdict: 'flaw', law: ['刑訴§156Ⅱ', '刑法§57⑩'],
        why: '你可以改變答辯，但是你做了，也承認過。九個人會一直想：哪一次說的才是真的？', set: [set('plea', 'deny'), set('guilty', false)], next: 'S5.open.110' },
    ] },
  { id: 'S5.open.070', if: both(mine, no(was('s4.guilty', true))), cam: 'chief', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅱ'], text: '你張開嘴。九個人、三個月、同一個問題。', next: 'S5.open.080',
    choices: [
      { id: 'deny', text: '「我不承認殺人。」', verdict: 'discretion', law: ['刑訴§154Ⅱ', '刑訴§156Ⅳ'],
        why: '你有權利要檢察官證明。接下來的三天，你會聽到每一個人說，他們看到、聽到了什麼。', set: [set('plea', 'deny'), set('guilty', false)], next: 'S5.open.120' },
      { id: 'admit', text: '「……我承認。」', verdict: 'discretion', law: ['刑訴§156Ⅱ', '刑法§57⑩'],
        why: '開庭才承認，比三月晚，還是來得及。法院會看你為什麼現在說、有沒有說完整。', set: [set('plea', 'admit'), set('guilty', true)], next: 'S5.open.100' },
    ] },
  { id: 'S5.open.080', if: both(notMine, was('s4.guilty', true)), cam: 'chief', law: ['刑訴§156Ⅰ', '刑訴§156Ⅱ'], text: '你三月認了。溫若瑾轉過頭，看著你。', next: 'S5.open.090',
    choices: [
      { id: 'deny', text: '「不承認。我沒有做，三月是因為我害怕。」', verdict: 'ok', law: ['刑訴§156Ⅰ'],
        why: '自白要和事實相符才能當證據。你說出為什麼認、為什麼收回，九個人才有辦法判斷。', set: [set('plea', 'deny'), set('guilty', false)], next: 'S5.open.110' },
      { id: 'admit', text: '「承認。」', verdict: 'flaw', law: ['刑訴§156Ⅰ', '刑訴§156Ⅱ'],
        why: '你沒有做。這九個人願意花三天聽，你卻把他們最需要聽到的話留在心裡。', set: [set('plea', 'admit'), set('guilty', true)], next: 'S5.open.100' },
    ] },
  { id: 'S5.open.090', if: both(notMine, no(was('s4.guilty', true))), cam: 'chief', law: ['刑訴§154Ⅱ', '刑訴§95Ⅰ④'], text: '你張開嘴。九個人、三個月、同一個問題。', next: 'S5.open.100',
    choices: [
      { id: 'deny', text: '「不承認。錢是我拿的，人不是我殺的。」', verdict: 'ok', law: ['刑訴§154Ⅱ', '刑訴§95Ⅰ④'],
        why: '你把做過的和沒做過的分開說。前面那一句很難堪，後面那一句才有人願意聽。', set: [set('plea', 'deny'), set('guilty', false)], next: 'S5.open.120' },
      { id: 'admit', text: '「承認。」你忽然覺得好累。', verdict: 'flaw', law: ['刑訴§156Ⅰ', '刑訴§156Ⅱ'],
        why: '你沒有做。為了結束而承認，真正動手的人就再也不會有人去找。', set: [set('plea', 'admit'), set('guilty', true)], next: 'S5.open.100' },
    ] },
  { id: 'S5.open.100', if: guilty, cam: 'cVictim', text: '羅以恩閉上眼睛。他沒有哭，兩隻手緊緊抓著椅子。', next: 'S5.open.110' },
  { id: 'S5.open.110', if: both(no(guilty), was('s4.guilty', true)), cam: 'nineLeft', text: '3 號和 5 號同時抬頭，看著你，又看著檢察官。', next: 'S5.open.120' },
  { id: 'S5.open.120', cam: 'cScreen', stage: [{ screen: 'openP' }], who: 'prosecutor', law: ['國法§70Ⅰ'], text: '請各位注意三件事：他為什麼去、那天晚上的時間，還有他後來做了什麼。', next: 'S5.open.130' },
  { id: 'S5.open.130', if: guilty, cam: 'cDefender', stage: [{ screen: null }], who: 'defender', law: ['國法§70Ⅱ', '刑訴§156Ⅱ'], text: '被告承認。但是各位不能只憑他的話，還是要看證據。也請各位看完整的他。', next: 'S5.open.140' },
  { id: 'S5.open.140', if: no(guilty), cam: 'cScreen', stage: [{ screen: 'openD' }], who: 'defender', law: ['國法§70Ⅱ', '刑訴§161Ⅰ'], text: '他到過工廠，也拿走帳冊，我們不爭執。要證明是他殺的，是檢察官的責任。', next: 'S5.ev.010' },

  { id: 'S5.ev.010', fade: true, cam: 'exhibit', step: '扳手', date: '2027-06-08 10:30', stage: [{ screen: null }, { lay: 'wrench', at: 'exhibit' }], set: seen('E1', 'E3'), who: 'prosecutor', law: ['國法§76Ⅰ'], text: '這是工廠裡的扳手。握柄上有被告、羅永峻、阮氏秋三個人的 DNA。', next: 'S5.ev.020' },
  { id: 'S5.ev.020', if: mine, cam: 'exhibit', text: '你認得握柄上那道刮痕。你把手放到桌子下面。', next: 'S5.ev.030' },
  { id: 'S5.ev.030', if: notMine, cam: 'exhibit', text: '你認得它。那天晚上，你把它從羅永峻的手邊移開。它比你記得的還要重。', next: 'S5.ev.040' },
  { id: 'S5.ev.040', cam: 'cScreen', stage: [{ lay: null, at: 'exhibit' }, { screen: 'injury' }], set: seen('E11'), text: '螢幕上是線條圖，標出他們受傷的位置。照片沒有放出來。羅以恩把頭轉開。', next: 'S5.ev.050' },
  { id: 'S5.ev.050', branch: [{ if: coat, to: 'S5.coat.010' }], next: 'S5.ev.100' },
  { id: 'S5.coat.010', if: coat, cam: 'exhibit', step: '外套', stage: [{ screen: null }, { lay: 'coat', at: 'exhibit' }], set: seen('E4'), who: 'prosecutor', law: ['國法§76Ⅰ'], text: '這是在被告車上找到的外套。右邊袖口的血跡，和羅永峻相符。', next: 'S5.coat.020' },
  { id: 'S5.coat.020', if: both(coat, was('s2.coat', 'lie')), cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§100-1Ⅰ'], text: '準備程序裡，被告沒有爭執這件外套是他的。', next: 'S5.coat.030' },
  { id: 'S5.coat.030', if: both(coat, guilty), cam: 'cVictim', text: '羅以恩看著那隻袖子。沒有人說話。你也沒有什麼可以說的。', next: 'S5.coat.040' },
  { id: 'S5.coat.040', if: both(coat, no(guilty)), cam: 'chief', who: 'presiding', law: ['刑訴§288-1Ⅰ', '國法§77Ⅰ'], text: '被告，對這項證據，你有沒有意見？', next: 'S5.coat.060',
    choices: [
      { id: 'held', text: '「我扶過他，血是那時候沾到的。」', verdict: 'discretion', law: ['國法§77Ⅰ', '刑訴§288-1Ⅰ'],
        why: '扶人會沾到血，打人也會。你說的是真是假，只有你知道。說出來以後，就要一直這樣說下去。', set: [set('coat', 'held')], next: 'S5.coat.060' },
      { id: 'deny', text: '「那不是他的血。」', verdict: 'flaw', law: ['國法§77Ⅰ'],
        why: '鑑定報告寫得很清楚。否認一件已經證明的事，只會讓人不相信你說的其他話。', set: [set('coat', 'deny')], next: 'S5.coat.050' },
      { id: 'mute', text: '「請律師說明。」', verdict: 'ok', law: ['國法§77Ⅰ', '刑訴§95Ⅰ②'],
        why: '你不用每一項都自己回答。律師可以說明血跡能證明什麼、不能證明什麼。', set: [set('coat', 'mute')], next: 'S5.coat.060' },
    ] },
  { id: 'S5.coat.050', if: is('coat', 'deny'), cam: 'nineRight', text: '2 號低頭翻了一下資料，搖搖頭。', next: 'S5.coat.060' },
  { id: 'S5.coat.060', if: both(coat, no(guilty)), cam: 'cDefender', who: 'defender', law: ['國法§77Ⅰ'], text: '只看袖口有血，看不出是怎麼沾到的。請各位聽法醫師怎麼說。', next: 'S5.ev.100' },
  { id: 'S5.ev.100', cam: 'cProsecutor', step: '帳冊', date: '2027-06-08 13:30', fade: true, stage: [{ screen: null }, { lay: null, at: 'exhibit' }], set: seen('E8', 'E9', 'E10'), who: 'prosecutor', law: ['國法§74Ⅰ'], text: '六百二十萬元經過被告的手，就不見了。案發前兩天，他還買了手套、帆布和麻繩。', next: 'S5.ev.110' },
  { id: 'S5.ev.110', if: was('s4.book', 'give'), cam: 'cDefender', who: 'defender', law: ['刑法§57⑩'], text: '少掉的那一本帳冊，是被告自己交出來的。錢的事，他從來沒有否認。', next: 'S5.ev.120' },
  { id: 'S5.ev.120', if: was('s1.book', 'burn'), cam: 'cProsecutor', who: 'prosecutor', text: '至於少掉的那一本帳冊，到今天都沒有找到。', next: 'S5.ev.130' },
  { id: 'S5.ev.130', cam: 'cScreen', stage: [{ screen: 'cctv' }], set: seen('E6'), who: 'prosecutor', text: '他的車 9 點 52 分進來，10 點 41 分離開。前後四十九分鐘。', next: 'S5.ev.140' },
  { id: 'S5.ev.140', cam: 'cScreen', stage: [{ screen: 'calls' }], set: seen('E12'), who: 'defender', text: '其中十七分鐘，他在和太太講電話。10 點 02 分，後巷有另一個人的機車。', next: 'S5.ev.150' },
  { id: 'S5.ev.150', cam: 'cCrowd', stage: [{ screen: null }], text: '你轉頭看旁聽席。太太坐在那裡，穿著第一次去看守所看你的那一件毛衣。', next: 'S5.night1.010' },
  { id: 'S5.night1.010', fade: true, scene: 'cell', cam: 'ceWindow', light: 'night', step: '第一晚', date: '2027-06-08 21:00', stage: [{ clear: true }], text: '回到舍房，耳朵裡還有那支扳手放在桌上的聲音。', next: 'S5.ruan.010' },

  // ── 第二天 ──
  { id: 'S5.ruan.010', fade: true, scene: 'courtCitizen', cam: 'testimony', light: 'day', step: '阮氏秋', date: '2027-06-09 09:30', stage: court({ put: 'witness_ruan', seat: 'witness' }, { put: 'interp_vi', seat: 'specialInterpreter' }), law: ['國法§73Ⅰ', '刑訴§99Ⅰ'], text: '阮氏秋具結了。他站在離你四公尺的地方，沒有看你。', next: 'S5.ruan.020' },
  { id: 'S5.ruan.020', cam: 'testimony', who: 'witness_ruan', text: '大概五點四十分，沈先生和老闆在吵架。他說：「你不要逼我。」', next: 'S5.ruan.030' },
  { id: 'S5.ruan.030', cam: 'testimony', who: 'witness_ruan', text: '隔天早上九點多，他傳訊息說，警察問的話，就說沒聽到他們吵架。', next: 'S5.ruan.040' },
  { id: 'S5.ruan.040', if: was('s3.note', 'yes'), cam: 'cProsecutor', who: 'prosecutor', law: ['刑法§29Ⅰ', '刑法§168'], text: '他在看守所裡，還託人帶紙條，要你開庭的時候改口。你知道嗎？', next: 'S5.ruan.050' },
  { id: 'S5.ruan.050', if: was('s3.note', 'yes'), cam: 'testimony', who: 'witness_ruan', anim: { witness_ruan: 'nervous' }, text: '……檢察官給我看過。我很怕。我來台灣工作，我不想說謊。', next: 'S5.ruan.060' },
  { id: 'S5.ruan.060', cam: 'testimony', law: ['刑訴§163Ⅰ', '國法§46'], text: '他說的每一句，都是他聽到的。你想要做什麼？',
    choices: [
      { id: 'hear', text: '坐著聽完，把他說的時間寫下來。', verdict: 'ok', law: ['刑訴§163Ⅰ'],
        why: '他沒有說你殺人，只說他聽到的。你把細節記下來，律師等一下問得更清楚。', set: [set('ruan', 'hear')], next: 'S5.ruan.080' },
      { id: 'shout', text: '「你為什麼不說他也罵我！」', verdict: 'flaw', law: ['國法§46', '刑訴§163Ⅰ'],
        why: '沒有輪到你說話的時候對證人大聲，國民法官看到的，就是一個會「逼人」的人。', set: [set('ruan', 'shout')], next: 'S5.ruan.070' },
      { id: 'sorry', text: '舉手，請審判長讓你跟他說一句對不起。', verdict: 'discretion', law: ['刑訴§163Ⅰ', '國法§46'],
        why: '你傳了那則訊息，讓他為難了八個月。審判長不一定會答應，不過你有問，沒有自己開口。', set: [set('ruan', 'sorry')], next: 'S5.ruan.075' },
    ] },
  { id: 'S5.ruan.070', if: is('ruan', 'shout'), cam: 'chief', who: 'presiding', law: ['國法§46'], text: '被告，請不要對證人大聲。有話想說，先告訴你的律師。', next: 'S5.ruan.075' },
  { id: 'S5.ruan.075', if: is('ruan', 'sorry'), cam: 'testimony', who: 'witness_ruan', text: '……沈先生以前對我很好。我只是把我聽到的說出來。', next: 'S5.ruan.080' },
  { id: 'S5.ruan.080', cam: 'testimony', who: 'witness_ruan', text: '還有，星期三高先生來要錢，罵得更大聲。後門的鎖壞了，推一下就開。', next: 'S5.cai.010' },

  { id: 'S5.cai.010', fade: true, cam: 'witness', step: '蔡萬壽', date: '2027-06-09 10:40', stage: court({ put: 'witness_cai', seat: 'witness' }), who: 'witness_cai', text: '十點出頭，隔壁有人在吵架，還有「鏗」的一聲。', next: 'S5.cai.020' },
  { id: 'S5.cai.020', cam: 'witness', who: 'witness_cai', text: '十點四十分左右，有個穿深色外套的男人快步走出來，上車就開走了。沒看到臉。', next: 'S5.cai.030' },
  { id: 'S5.cai.030', if: was('s1.mouth', 'gripe'), cam: 'witness', who: 'witness_cai', law: ['刑訴§176-1'], text: '喔對，他那個禮拜來買東西，還跟我說：「錢的事，跟他有得吵了。」', next: 'S5.cai.040' },
  { id: 'S5.cai.040', if: both(mine, no(guilty)), cam: 'witness', text: '他說的那個男人是你。你記得五金行的燈還亮著，你沒有抬頭。', next: 'S5.cai.050' },
  { id: 'S5.cai.050', if: notMine, cam: 'witness', text: '他聽到吵架的時候，你在車上講電話。你想站起來大喊：不是我，那不是我的聲音。', next: 'S5.cai.060' },
  { id: 'S5.cai.060', if: guilty, cam: 'cVictim', text: '羅以恩問了律師一句話。他想知道，「鏗」的那一聲以後，他爸爸還活了多久。', next: 'S5.cai.070' },
  { id: 'S5.cai.070', if: no(coat), cam: 'citizen3', stage: [{ hold: 'oath', who: 'citizen_3' }], who: 'citizen_3', law: ['國法§73Ⅰ'], text: '他說那個人穿深色外套。那件外套呢？為什麼都沒有人說？', next: 'S5.cai.080' },
  { id: 'S5.cai.080', if: no(coat), cam: 'chief', stage: [{ hold: null, who: 'citizen_3' }], who: 'presiding', law: ['國法細則§190Ⅱ'], text: '沒有在法庭上調查的東西，請不要猜，也不要拿來判斷。', next: 'S5.cai.090' },
  { id: 'S5.cai.090', if: no(coat), cam: 'cVictim', text: '你和羅以恩同時低下頭。這個法庭裡，知道那件外套的人都沒有說話。', next: 'S5.gao.010' },

  { id: 'S5.gao.010', fade: true, cam: 'witness', step: '高啟仁', date: '2027-06-09 13:30', stage: court({ put: 'witness_gao', seat: 'witness' }), who: 'witness_gao', text: '那天晚上十點左右？到處跑啊，半年多了，誰記得。', next: 'S5.gao.020' },
  { id: 'S5.gao.020', cam: 'witness', who: 'witness_gao', text: '……好啦，我有去後巷買菸，沒有進去工廠。那時候不說，是怕麻煩。', next: 'S5.gao.030' },
  { id: 'S5.gao.030', if: mine, cam: 'witness', text: '他滿頭是汗，九個人都盯著他看。你知道他說的是真的。', next: 'S5.gao.040' },
  { id: 'S5.gao.040', if: notMine, cam: 'witness', text: '你盯著他的手。你沒有看到他，沒有證據。可是後門，推一下就開。', next: 'S5.gao.050' },
  { id: 'S5.gao.050', cam: 'chief', who: 'presiding', law: ['刑訴§163Ⅰ'], text: '被告，你有沒有話想問證人？',
    choices: [
      { id: 'saw', text: '「你在後巷，有沒有看到什麼人？」', verdict: 'ok', law: ['刑訴§163Ⅰ'],
        why: '你問的是他看到什麼，沒有指控他。九個人會自己判斷他的回答。', set: [set('gao', 'saw')], next: 'S5.gao.060' },
      { id: 'you', text: '「是你殺的，對不對？」', verdict: 'flaw', law: ['刑訴§166-7Ⅱ⑤', '刑訴§154Ⅰ'],
        why: '沒有證據就指控他，和別人對你做的一模一樣。要是你知道不是他，這就是在害一個無辜的人。', set: [set('gao', 'you')], next: 'S5.gao.070' },
      { id: 'none', text: '「沒有。」', verdict: 'discretion', law: ['刑訴§163Ⅰ'],
        why: '你可以自己問，也可以讓律師問。不問，沒有人會覺得奇怪。', set: [set('gao', 'none')], next: 'S5.gao.090' },
    ] },
  { id: 'S5.gao.060', if: is('gao', 'saw'), cam: 'witness', who: 'witness_gao', text: '我誰都沒看到。', next: 'S5.gao.070' },
  { id: 'S5.gao.070', if: is('gao', 'you'), cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§166-7Ⅱ⑤'], text: '異議！這個問題沒有證據支持。', next: 'S5.gao.080' },
  { id: 'S5.gao.080', if: is('gao', 'you'), cam: 'chief', who: 'presiding', text: '異議有理由。被告，請坐下。各位請不要考慮這句話。', next: 'S5.gao.090' },
  { id: 'S5.gao.090', cam: 'cDefender', who: 'defender', text: '今天就到這裡。明天換你。你想好了嗎？', next: 'S5.night2.010' },
  { id: 'S5.night2.010', fade: true, scene: 'cell', cam: 'cell', light: 'night', step: '第二晚', date: '2027-06-09 22:00', stage: [{ clear: true }], text: '你對著牆壁練習說話。說到「我進去的時候」，後面就說不下去了。', next: 'S5.fang.010' },

  // ── 第三天 ──
  { id: 'S5.fang.010', fade: true, scene: 'courtCitizen', cam: 'witness', light: 'day', step: '法醫師', date: '2027-06-10 09:30', stage: court({ put: 'expert_fang', seat: 'witness' }), set: seen('E2'), who: 'expert_fang', law: ['刑訴§206Ⅳ'], text: '兩個人都是頭部被硬的東西打到。羅永峻先生有三處，何素雲女士一處。', next: 'S5.fang.020' },
  { id: 'S5.fang.020', if: coat, cam: 'witness', who: 'expert_fang', text: '只看袖口有血，不能確定是怎麼沾到的。扶人的時候，也可能會沾到。', next: 'S5.fang.030' },
  { id: 'S5.fang.030', cam: 'cProsecutor', who: 'prosecutor', text: '羅小姐想知道，他媽媽那時候，會不會很痛？', next: 'S5.fang.040' },
  { id: 'S5.fang.040', cam: 'witness', who: 'expert_fang', text: '他很快就失去意識了。這是我能告訴你的。', next: 'S5.fang.050' },
  { id: 'S5.fang.050', if: T('B'), cam: 'cVictim', text: '你想起他最後叫的是你的名字。你用力咬住嘴唇，不讓自己出聲。', next: 'S5.fang.060' },
  { id: 'S5.fang.060', if: T('A'), cam: 'cVictim', text: '他不在你的計畫裡。這句話你對自己說了八個月，今天聽起來，一點用都沒有。', next: 'S5.fang.070' },
  { id: 'S5.fang.070', if: notMine, cam: 'cVictim', text: '你沒有打他。可是你看到他倒在那裡，你跨過去，拿了帳冊。', next: 'S5.qiu.010' },
  { id: 'S5.qiu.010', fade: true, cam: 'witness', step: '精神科醫師', date: '2027-06-10 11:00', stage: court({ put: 'expert_qiu', seat: 'witness' }), set: seen('E13'), who: 'expert_qiu', law: ['刑法§19Ⅱ'], text: '他有憂鬱症的病史。不過辨識和控制行為的能力，沒有到顯著減低的程度。', next: 'S5.qiu.020' },
  { id: 'S5.qiu.020', if: was('s3.mind', 'act'), cam: 'witness', who: 'expert_qiu', text: '鑑定的時候，他說聽到聲音、什麼都不記得。這和病歷不符，也和他自己前面說的不符。', next: 'S5.talk.010' },

  { id: 'S5.talk.010', fade: true, cam: 'chief', step: '訊問被告', date: '2027-06-10 14:00', stage: court(), who: 'presiding', law: ['刑訴§288Ⅲ', '刑訴§95Ⅰ②'], text: '證據都調查完了。現在要問被告。你可以不回答，不會因此認定你有罪。', next: 'S5.talk.020' },
  { id: 'S5.talk.020', cam: 'cDefender', law: ['刑訴§95Ⅰ②', '刑訴§288Ⅲ'], text: '五月的時候你想過要怎麼做。現在你還是可以改變主意。',
    choices: [
      { id: 'all', text: '「我願意回答。」', verdict: 'discretion', law: ['刑訴§288Ⅲ'],
        why: '這是他們第一次聽你把話說完。你說的每一句，都會和過去說過的比對。', set: [set('talk', 'all')], next: 'S5.tell.010' },
      { id: 'part', text: '「錢的事我回答，那天晚上的事我不說。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '你可以選擇。九個人會知道你有權利不說，但是他們還是會想知道。', set: [set('talk', 'part')], next: 'S5.money.010' },
      { id: 'mute', text: '「我不回答。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '緘默是權利。明天辯論結束以前，你還有一次說話的機會。', set: [set('talk', 'mute')], next: 'S5.quiet.010' },
    ] },
  { id: 'S5.quiet.010', if: is('talk', 'mute'), cam: 'chief', who: 'presiding', law: ['刑訴§156Ⅳ', '國法§46'], text: '請各位記得：被告不說話，不能當作他有罪的理由。', next: 'S5.end.010' },
  { id: 'S5.money.010', if: is('talk', 'part'), cam: 'nineLeft', text: '你說你怎麼把錢一筆一筆拿走、拿去補了哪裡的洞。5 號是會計，他一直在記。', next: 'S5.money.020' },
  { id: 'S5.money.020', if: is('talk', 'part'), cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§95Ⅰ②'], text: '那天晚上的事，你不說。好。檢方沒有其他問題。', next: 'S5.end.010' },

  // 不認罪：說那天晚上
  { id: 'S5.tell.010', if: no(guilty), cam: 'chief', who: 'presiding', text: '那天晚上，你什麼時候進去的？看到了什麼？', next: 'S5.tell.020' },
  { id: 'S5.tell.020', if: no(guilty), cam: 'nine', text: '你說：「我在車上講完電話，過一會兒才進去。他們已經倒在地上了。」九個人都沒有動。', next: 'S5.tell.030' },
  { id: 'S5.tell.030', if: both(no(guilty), mine), cam: 'cVictim', text: '羅以恩看著你的眼睛。你沒有移開。你忽然發現，說謊的時候，你可以看著他。', next: 'S5.tell.040' },
  { id: 'S5.tell.040', if: both(no(guilty), mine, knows), cam: 'cDefender', text: '溫若瑾低著頭，沒有寫字，也沒有替你補充。', next: 'S5.tell.050' },
  { id: 'S5.tell.050', if: both(no(guilty), notMine), cam: 'nine', text: '你說你扶過他，你移開了扳手，你叫了他三次。你把沒有人看到的那二十分鐘，全部說出來。', next: 'S5.tell.060' },
  { id: 'S5.tell.060', if: both(no(guilty), was('s3.last', 'admit')), cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§156Ⅰ'], text: '今年一月，你在檢察官面前，律師也在場，你說：「是我。」為什麼今天不一樣？', next: 'S5.tell.070' },
  { id: 'S5.tell.070', if: both(no(guilty), was('s4.plea', 'admit')), cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§156Ⅰ'], text: '三月的準備程序，你也說過「我承認」。哪一次是真的？', next: 'S5.how.010' },
  // 認罪：說經過
  { id: 'S5.how.010', if: guilty, cam: 'chief', who: 'presiding', law: ['刑訴§156Ⅱ'], text: '你承認了。請你告訴我們，那天晚上是怎麼開始的？', next: 'S5.how.020' },
  { id: 'S5.how.020', if: both(guilty, T('A')), cam: 'nine', law: ['刑法§57①', '刑法§57⑩'], text: '你買手套的那天、那兩個月，只有你知道。', next: 'S5.how.030',
    choices: [
      { id: 'plan', text: '「我想了兩個月。東西是為了那天買的。」', verdict: 'ok', law: ['刑法§57①', '刑法§57⑩'],
        why: '這句話對你最不利，也沒有人能證明。你還是說了。九個人會知道，你沒有替自己留一半。', set: [set('how', 'plan')], next: 'S5.how.060' },
      { id: 'sudden', text: '「我們吵起來，我一時衝動。」', verdict: 'flaw', law: ['刑法§57①', '刑法§57⑩'],
        why: '你承認了一半，另一半是假的。檢察官會把手套、保單、訊息一件一件拿出來問。', set: [set('how', 'sudden')], next: 'S5.how.050' },
    ] },
  { id: 'S5.how.030', if: both(guilty, T('B')), cam: 'nine', text: '你說：「他先拿起扳手。我搶過來，就沒有停。何素雲衝進來，我……」你說不下去了。', set: [set('how', 'sudden')], next: 'S5.how.040' },
  { id: 'S5.how.040', if: both(guilty, T('C')), cam: 'nine', text: '你說：「我們吵架，我拿扳手打了他。」這是你從起訴書上看來的。', set: [set('how', 'made')], next: 'S5.how.050' },
  { id: 'S5.how.050', if: both(guilty, T('A'), is('how', 'sudden')), cam: 'cProsecutor', who: 'prosecutor', text: '一時衝動？那兩天前買的手套和帆布，是做什麼用的？你十六號下午為什麼先傳訊息約他？', next: 'S5.how.060' },
  { id: 'S5.how.060', if: is('how', 'made'), cam: 'judgeB', who: 'judge_b', law: ['刑訴§156Ⅰ', '刑訴§163Ⅱ'], text: '你打了他幾下？何女士那時候站在哪裡？', next: 'S5.how.070' },
  { id: 'S5.how.070', if: is('how', 'made'), cam: 'nineRight', text: '你答不出來。你說「兩下吧」。6 號抬起頭：法醫師早上說的，是三處。', next: 'S5.how.080' },
  { id: 'S5.how.080', if: is('how', 'plan'), cam: 'nineLeft', text: '1 號把手摀在嘴上。3 號放下筆，很久都沒有再拿起來。', next: 'S5.why.010' },

  { id: 'S5.why.010', cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§95Ⅰ②', '刑法§57⑩'], text: '你離開的時候，手機在口袋裡。為什麼沒有打 119？',
    choices: [
      { id: 'fear', text: '「我按了 119，沒有撥出去。我怕錢的事被發現。」', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑法§57⑩'],
        why: '這是真的，也很難聽。九個人看得出來，你沒有挑好聽的說。', set: [set('why', 'fear')], next: 'S5.juror.010' },
      { id: 'other', text: '「我以為他們只是昏倒。」', verdict: 'flaw', law: ['刑訴§95Ⅰ②'],
        why: '你看得很清楚。而且就算是昏倒，也應該叫救護車。這句話兩邊都說不通。', set: [set('why', 'other')], next: 'S5.why.020' },
      { id: 'mute', text: '「……我不知道怎麼回答。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②'],
        why: '你可以不回答。只是這個問題，羅以恩等了八個月。', set: [set('why', 'mute')], next: 'S5.juror.010' },
    ] },
  { id: 'S5.why.020', if: is('why', 'other'), cam: 'cVictim', who: 'daughter', text: '……昏倒？', next: 'S5.juror.010' },
  { id: 'S5.juror.010', cam: 'citizen4', step: '國民法官的問題', stage: [{ hold: 'oath', who: 'citizen_4' }], who: 'citizen_4', law: ['國法§73Ⅱ'], text: '我想問被告。這八個月，你最常想到的是什麼？',
    choices: [
      { id: 'think', text: '「那通沒有打出去的電話。」', verdict: 'discretion', law: ['國法§73Ⅱ'],
        why: '沒有標準答案。你說的是你沒有做的那件事，不管你做了什麼，這一句都是真的。', set: [set('juror', 'think')], next: 'S5.juror.020' },
      { id: 'late', text: '「何素雲幫我裝的那碗湯。」', verdict: 'discretion', law: ['國法§73Ⅱ'],
        why: '沒有標準答案。你讓他們看到，他在你心裡是一個人，不是起訴書上的名字。', set: [set('juror', 'late')], next: 'S5.juror.020' },
      { id: 'mute', text: '搖搖頭，說不出話。', verdict: 'discretion', law: ['刑訴§95Ⅰ②'],
        why: '沒有標準答案。有些事情，說不出來也是一種回答。', set: [set('juror', 'mute')], next: 'S5.juror.020' },
    ] },
  { id: 'S5.juror.020', cam: 'nineRight', stage: [{ hold: null, who: 'citizen_4' }], text: '4 號點點頭，說謝謝。這三天裡，他是第一個跟你說謝謝的人。', next: 'S5.end.010' },

  { id: 'S5.end.010', cam: 'cVictim', step: '第三天結束', law: ['刑訴§455-46Ⅰ'], text: '審判長宣布休庭。羅以恩收好東西，沒有馬上離開。他轉過頭，看著你。',
    choices: [
      { id: 'meet', text: '抬起頭，看著他。', verdict: 'discretion', law: ['刑訴§455-46Ⅰ'],
        why: '你不能跟他說話，但是你沒有躲開。他在你臉上看到什麼，只有他知道。', set: [set('look', 'meet')], next: 'S5.end.020' },
      { id: 'down', text: '低下頭。', verdict: 'discretion', law: ['刑訴§455-46Ⅰ'],
        why: '也許是愧疚，也許是害怕。你自己也分不清楚。', set: [set('look', 'down')], next: 'S5.end.030' },
    ] },
  { id: 'S5.end.020', if: is('look', 'meet'), cam: 'cVictim', text: '他的眼睛長得像何素雲。他先轉開了頭。', next: 'S5.end.030' },
  { id: 'S5.end.030', if: is('look', 'down'), cam: 'cVictim', text: '你聽到他把椅子靠好。過了很久，才聽到他走開的聲音。', next: 'S5.end.040' },
  { id: 'S5.end.040', cam: 'cDefender', who: 'defender', text: '明天辯論。最後，審判長會問你還有沒有話要說。那一段話，沒有人能替你寫。', next: 'END' },
], { chapter: 'S5', line: 'defendant', cams: CITIZEN, ruan: ['ruan.010', 'ruan.080', { 'ruan.010': '阮氏秋在螢幕裡具結了。聲音慢了半秒，他沒有看鏡頭。' }], cai: 'cai.020', gao: { after: [], join: 'gao.030' }, alt: { 'gao.020': '（辯護人拿出通聯紀錄）……這一題我不回答。講了，會害到我自己。', 'gao.030': '他滿頭是汗，九個人都盯著他看。你知道他只是在怕，不是他做的。', 'gao.060': '……這個我也不回答。' } }), 'S5', 'defendant', CITIZEN, [{ card: 'coat', before: 'ev.100' }, { card: 'lane', before: 'gao.090' }]);

const ME: RoleId[] = ['defendant'];
export const docs: Doc[] = [...before.filter((d) => !/^s4\.(stand3|trio)$/.test(d.id)),   // 這兩份只有三位法官那條路才有（h5.ts）
 
  { id: 's5.heard', title: '這三天我聽到的', for: ME, if: { flag: 'f.s5.ruan' }, body: ['扳手：三個人的 DNA。', { if: coat, text: '外套：袖口有羅永峻的血。' }, '阮氏秋：聽到「你不要逼我」，隔天收到我的訊息。', { if: was('s3.note', 'yes'), text: '檢察官提了那張紙條。' }, { if: { flag: 'f.s5.gao' }, text: '蔡萬壽：十點出頭聽到吵架，十點四十分左右有人離開，沒看到臉。' }, { if: { all: [{ flag: 'f.s5.gao' }, { not: silent }] }, text: '高啟仁：他去過後巷，說是買菸。' }, { if: { all: [{ flag: 'f.s5.gao' }, silent] }, text: '高啟仁：問到那天晚上，他拒絕回答。' }] },
  { id: 's5.said', title: '我在法庭上說的', for: ME, if: { flag: 'f.s5.talk' }, body: [{ if: guilty, text: '我承認了。' }, { if: no(guilty), text: '我不承認殺人。' }, { if: is('coat', 'held'), text: '外套：我說是扶他的時候沾到的。' }, { if: is('how', 'plan'), text: '我說，我想了兩個月。' }, { if: is('how', 'sudden'), text: '我說，是吵起來一時衝動。' }, { if: is('how', 'made'), text: '我說我打了他。細節我答不出來。' }, { if: is('why', 'fear'), text: '119：我按了，沒有撥出去。' }, { if: is('talk', 'mute'), text: '訊問的時候，我沒有回答。' }] },
];
