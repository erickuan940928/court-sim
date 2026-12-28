// 國民法官線　第二章：旁邊的椅子。玩家是備位 1 號，2027 年 6 月 8 日到 9 日；9 日早上遞補成國民法官 5 號（和法官線 k2、k3 一致）。
// 證人說的話沿用其他角色的證詞，三種真相都說得通。玩家不知道真相。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C39。
//
// 筆記：note() 的選項就是要寫進筆記本的一句，都是法庭上真的說過的話，沒有對錯。選了存進 f.n2.t.*，第四章評議時拿出來用。
//   car 'time' | 'money' | 'dna'        第一天           ruan 'words' | 'gao' | 'hush'         阮氏秋
//   cai 'face' | 'time' | 'coat'        蔡萬壽           gao  'turn' | 'bike' | 'out'          高啟仁
// 其他旗標（f.n2）：
//   slip 'cross' | 'write' | 'leave'    檢察官說溜嘴     photo 'look' | 'stop' | 'skip'       現場照片
//   nap  'keep' | 'drift'               只是備位         group 'stop' | 'join' | 'watch'      群組
//   miss 'say' | 'fine'                 漏聽的地方       ask   'how' | 'who' | 'mute'         問蔡萬壽
//   lunch 'away' | 'lean'               3 號的手機       web   'no' | 'look'                  晚上想上網查
import type { Chapter, Choice, Cond, Doc, Effect, Node, StageCue } from '../engine/types';
import { CITIZEN, insert, weave } from './deck.ts';
import { docs as before } from './n1.ts';
import { nine, room } from './people.ts';

const set = (path: string, value: unknown): Effect => ({ set: ['f.n2.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.n2.' + path, value] });

export const chapter: Chapter = {
  id: 'N2', title: '第二章　旁邊的椅子', order: 2, line: 'juror', after: 'N1', me: 'reserve_1',
  brief: '你是備位，坐在最旁邊，不能投票。第二天早上，有一個人沒有來。',
  start: 'N2.open.010', date: '2027-06-08 08:40', audience: 0, cast: {},
  titles: { daughter: '被害人的女兒', witness_ruan: '證人', witness_cai: '證人', witness_gao: '證人' },
  init: [{ set: ['role', 'juror'] }, { set: ['route', 'citizen'] }, { set: ['f.n1', { letter: 'call', form: 'true', leave: 'show', link: 'no', hand: 'up', ask: 'reserve', mom: 'short' }] }],
};

const defendant: StageCue = { put: 'defendant', seat: 'cDefendant' };
/** 第一天坐備位 1 號；第二天起坐 5 號。玩家自己不放進畫面 */
const day1 = (...more: StageCue[]): StageCue[] => [...nine({ reserve_1: null }), defendant, { lay: 'notebook', at: 'seatR' }, ...more];
const day2 = (...more: StageCue[]): StageCue[] => [...nine({ reserve_1: null, citizen_5: null }), defendant, { lay: 'notebook', at: 'seat5' }, ...more];
const chief: StageCue = { put: 'presiding_plain', seat: 'meetChief' };
type Line = [id: string, line: string];
/** 筆記：三句都是真的聽到的，選哪一句都可以 */
const note = (key: string, next: string, lines: [Line, Line, Line]): Choice[] => lines.map(([id, line]) => ({ id, text: line, verdict: 'discretion', law: ['國法§9Ⅱ'], why: '筆記要寫什麼，由你決定。這三句都是法庭上說過的，評議的時候，你記得的就是你寫下來的。', set: [set(key, id), set('t.' + key, line)], next }));

export const nodes: Node[] = insert(weave([
  // ── 6/8 第一天 ──
  { id: 'N2.open.010', scene: 'briefing', cam: 'mtView', light: 'day', step: '第一天', date: '2027-06-08 08:40', stage: [...room({ reserve_1: null }), chief], set: [{ set: ['role', 'juror'] }, { set: ['route', 'citizen'] }, set('t', {})], text: '會議室。每個人面前一本筆記本、一枝筆。2 號說他昨天幾乎沒有睡。', next: 'N2.open.020' },
  { id: 'N2.open.020', fade: true, scene: 'courtCitizen', cam: 'rvView', step: '開庭', date: '2027-06-08 09:00', stage: day1({ write: null }), text: '你走上法檯，坐在最旁邊。從這裡看得到每一個人，也離每一個人最遠。', next: 'N2.open.030' },
  { id: 'N2.open.030', cam: 'cDefendant', text: '那個人就坐在那裡。他比電視上瘦，手放在膝蓋上。你趕快看別的地方。', next: 'N2.open.040' },
  { id: 'N2.open.040', cam: 'cProsecutor', who: 'prosecutor', text: '其實在警察局的時候，被告已經承認動手了。', next: 'N2.open.050' },
  { id: 'N2.open.050', cam: 'chief', who: 'presiding', law: ['國法§46'], text: '檢察官，請停止。這句話不是證據，請各位不要拿來判斷。', next: 'N2.open.060' },
  { id: 'N2.open.060', cam: 'rvTop', law: ['國法§46', '國法§9Ⅰ'], text: '你的筆記本上，已經寫了「警察局」三個字。',
    choices: [
      { id: 'cross', text: '劃掉，旁邊寫「這句不算，不要用」。', verdict: 'ok', law: ['國法§46', '國法§69Ⅰ'],
        why: '聽到了沒有辦法忘記，但是可以提醒自己不要用。能不能當證據，由法官決定。', set: [set('slip', 'cross'), set('t.slip', '「警察局」：這句不算，不要用')], next: 'N2.open.070' },
      { id: 'write', text: '寫完：「在警察局承認過」。說不定以後用得到。', verdict: 'flaw', law: ['國法§46', '國法§9Ⅰ'],
        why: '過幾天再看筆記，你會忘記這句話不能用，只記得他承認過。', set: [set('slip', 'write'), set('t.slip', '他在警察局承認過')], next: 'N2.open.070' },
      { id: 'leave', text: '不管它，先聽下一句。', verdict: 'discretion', law: ['國法§46'],
        why: '這樣也可以。只是那三個字還在那裡，之後要記得它是怎麼來的。', set: [set('slip', 'leave'), set('t.slip', '警察局')], next: 'N2.open.070' },
    ] },
  { id: 'N2.open.070', cam: 'rvTop', stage: [{ write: '{f.n2.t.slip}' }], text: '旁邊的 5 號也在寫。他的字很小、很整齊，像帳本。', next: 'N2.photo.010' },
  { id: 'N2.photo.010', cam: 'cProsecutor', step: '照片', who: 'prosecutor', law: ['國法§74Ⅳ'], text: '接下來是現場的照片。不放在大螢幕上，請各位一張一張傳閱。裡面有血。', next: 'N2.photo.020' },
  { id: 'N2.photo.020', cam: 'rvView', law: ['國法§9Ⅱ', '國法§45③'], text: '照片從中間傳過來。5 號看完，把它蓋起來，推到你面前。',
    choices: [
      { id: 'look', text: '深呼吸，把它翻過來，一張一張看完。', verdict: 'discretion', law: ['國法§9Ⅱ'],
        why: '每個人的承受力不一樣。你選擇看完，它是證據的一部分。', set: [set('photo', 'look')], next: 'N2.photo.030' },
      { id: 'stop', text: '舉手，請審判長讓你休息一下再看。', verdict: 'discretion', law: ['國法§45③', '國法細則§82Ⅰ'],
        why: '每個人的承受力不一樣。不舒服就說，法院要照顧到你的狀況。', set: [set('photo', 'stop')], next: 'N2.photo.040' },
      { id: 'skip', text: '假裝看過，直接傳給下一個人。', verdict: 'flaw', law: ['國法§9Ⅱ'],
        why: '看不下去沒有關係，但是要說出來。假裝看過，你就少了一項證據，也沒有人能幫你。', set: [set('photo', 'skip')], next: 'N2.photo.050' },
    ] },
  { id: 'N2.photo.030', if: is('photo', 'look'), cam: 'rvTop', text: '看到第三張的時候，你想起店裡剪下來的玫瑰。你不知道為什麼會想到這個。', next: 'N2.photo.040' },
  { id: 'N2.photo.040', if: is('photo', 'stop'), cam: 'chief', who: 'presiding', text: '休庭十分鐘。需要的人，外面有心理師，也可以找書記官。', next: 'N2.photo.050' },
  { id: 'N2.photo.050', if: is('photo', 'skip'), cam: 'nineRight', text: '對面的 4 號看完，臉色發白，舉手說想出去一下。你有點後悔剛才沒有舉手。', next: 'N2.item.010' },
  { id: 'N2.item.010', fade: true, cam: 'exhibit', step: '證據', date: '2027-06-08 10:50', stage: day1({ lay: 'wrench', at: 'exhibit' }), who: 'prosecutor', text: '這是工廠裡的扳手。握柄上有被告、羅永峻、阮氏秋三個人的 DNA。', next: 'N2.item.020' },
  { id: 'N2.item.020', cam: 'citizen1', who: 'citizen_1', law: ['國法§45③'], text: '審判長，我想問。這支扳手，平常是誰在用的？', next: 'N2.item.030' },
  { id: 'N2.item.030', cam: 'cDefendant', who: 'defendant', text: '我用過，大家都用過。', next: 'N2.item.040' },
  { id: 'N2.item.040', cam: 'cScreen', stage: [{ lay: null, at: 'exhibit' }, { screen: 'cctv' }], who: 'prosecutor', text: '巷口的監視器。九點五十二分，被告的車開進來。十點四十一分，車子離開。', next: 'N2.nap.010' },
  { id: 'N2.nap.010', fade: true, cam: 'cProsecutor', step: '只是備位', date: '2027-06-08 13:50', stage: day1(), who: 'prosecutor', text: '帳冊一共八十七頁。有六百二十萬元經過被告的手，之後就不知道去了哪裡。', next: 'N2.nap.020' },
  { id: 'N2.nap.020', cam: 'rvView', law: ['國法§10Ⅱ', '國法§9Ⅱ'], text: '下午的陽光照進來。數字一個接一個，你的眼皮越來越重。反正你不能投票。',
    choices: [
      { id: 'keep', text: '坐直，繼續聽，把聽不懂的先記下來。', verdict: 'ok', law: ['國法§10Ⅱ', '國法§9Ⅱ'],
        why: '備位隨時可能要遞補。到那時候，前面沒有聽到的，沒有人能替你重來一次。', set: [set('nap', 'keep')], next: 'N2.nap.030' },
      { id: 'drift', text: '讓自己放空一下。真正重要的是前面六個人。', verdict: 'flaw', law: ['國法§10Ⅱ', '國法§35Ⅰ④'],
        why: '備位要從頭到尾在場，就是為了隨時可以接上。人在這裡，心也要在這裡。', set: [set('nap', 'drift')], next: 'N2.nap.040' },
    ] },
  { id: 'N2.nap.030', if: is('nap', 'keep'), cam: 'rvTop', text: '你在紙上畫了一條線，把日期一個一個標上去。畫完，就不想睡了。', next: 'N2.nap.050' },
  { id: 'N2.nap.040', if: is('nap', 'drift'), cam: 'rvView', text: '等你回過神，檢察官已經在說保單了。中間說了什麼，你完全沒有印象。', next: 'N2.nap.050' },
  { id: 'N2.nap.050', cam: 'cScreen', stage: [{ screen: 'calls' }], who: 'defender', text: '那天晚上，他有十七分鐘在和太太講電話。十點零二分，後巷有另一個人的機車。', next: 'N2.nap.060' },
  { id: 'N2.nap.060', cam: 'rvTop', stage: [{ screen: null }], step: '筆記', law: ['國法§9Ⅱ'], text: '第一天快結束了。今天聽到的，你想留下哪一句？',
    choices: note('car', 'N2.nap.070', [['time', '車子進出四十九分鐘，十七分鐘在講電話'], ['money', '六百二十萬元經過他的手，不見了'], ['dna', '扳手上有他的 DNA，但是大家都用過']]) },
  { id: 'N2.nap.070', cam: 'rvTop', stage: [{ write: '{f.n2.t.car}' }], text: '你把這一句圈起來。你發現自己開始想知道，後面會怎麼樣。', next: 'N2.fin.010' },
  { id: 'N2.fin.010', fade: true, scene: 'briefing', cam: 'meet6', step: '散會', date: '2027-06-08 16:40', stage: [...room({ reserve_1: null }), chief], who: 'citizen_6', text: '我覺得就是他。錢是他拿的，車子也拍到了。', next: 'N2.fin.020' },
  { id: 'N2.fin.020', cam: 'meetJudgeB', who: 'judge_b_plain', text: '先不要討論。明天還有證人，我自己也還沒有答案。', next: 'N2.fin.030' },
  { id: 'N2.fin.030', cam: 'meet5', who: 'citizen_5', text: '我先回去了，肚子怪怪的。……備位的那位，你今天記了好多。', next: 'N2.group.010' },
  { id: 'N2.group.010', fade: true, scene: 'myRoom', cam: 'myTop', light: 'night', step: '群組', date: '2027-06-08 21:00', stage: [{ clear: true }, { lay: 'groupPhone', at: 'desk' }], law: ['國法細則§182⑥', '國法§9Ⅱ'], text: '有人開了一個群組。6 號寫：「在這裡聊應該沒關係吧？你們覺得他有沒有做？」',
    choices: [
      { id: 'stop', text: '回：「等評議的時候大家一起說吧，先不要在這裡聊。」', verdict: 'ok', law: ['國法細則§182⑥', '國法§82Ⅰ'],
        why: '證據還沒有看完，先說出想法，後面就只會找支持自己的理由。而且法官不在，不是每個人都看得到。', set: [set('group', 'stop')], next: 'N2.group.020' },
      { id: 'join', text: '回：「我也覺得怪怪的，他一直低著頭。」', verdict: 'flaw', law: ['國法細則§182⑥', '國法§82Ⅰ'],
        why: '低著頭可能有很多原因。這句話一傳出去，另外幾個人明天看他的時候，就會先想到它。', set: [set('group', 'join')], next: 'N2.group.030' },
      { id: 'watch', text: '不說話，看大家怎麼說。', verdict: 'flaw', law: ['國法細則§182⑥', '國法§82Ⅰ'],
        why: '你沒有說，但是你都看到了。別人的想法會跟著你走進法庭。', set: [set('group', 'watch')], next: 'N2.group.030' },
    ] },
  { id: 'N2.group.020', if: is('group', 'stop'), cam: 'myTop', text: '過了一分鐘，3 號說：「對耶。」6 號把訊息收回了。群組安靜下來。', next: 'N2.swap.010' },
  { id: 'N2.group.030', if: { any: [is('group', 'join'), is('group', 'watch')] }, cam: 'myTop', text: '你一來一往看了二十幾則。關燈以後，那些字還在眼前。', next: 'N2.swap.010' },

  // ── 6/9 遞補 ──
  { id: 'N2.swap.010', fade: true, cam: 'myTop', light: 'day', step: '遞補', date: '2027-06-09 07:50', stage: [{ clear: true }, { lay: 'courtPhone', at: 'desk' }], who: 'clerk_plain', voice: true, law: ['國法§35Ⅰ⑧', '國法§37Ⅰ'], text: '我是書記官。國民法官 5 號昨天半夜住院了。今天，可能要請你遞補。', next: 'N2.swap.020' },
  { id: 'N2.swap.020', cam: 'myWindow', text: '你站在窗邊，手機還貼在耳朵上。你聽到自己說：「好。」', next: 'N2.swap.030' },
  { id: 'N2.swap.030', fade: true, scene: 'courtCitizen', cam: 'chief', date: '2027-06-09 08:50', stage: day2({ write: null }, { write: '{f.n2.t.car}' }), who: 'presiding', law: ['國法§37Ⅰ', '國法§65Ⅱ'], text: '國民法官 5 號因病解任，由備位 1 號遞補。請你另行宣誓。', next: 'N2.swap.040' },
  { id: 'N2.swap.040', cam: 'c5View', stage: [{ all: 'stand' }], law: ['國法§65Ⅱ'], text: '你換了一張椅子，名牌上寫著「國民法官5」。所有的人都站著，等你一個人把誓詞唸完。', next: 'N2.swap.050' },
  { id: 'N2.swap.050', cam: 'chief', stage: [{ all: 'sit' }], who: 'presiding', law: ['國法§45③'], text: '昨天的證據，有沒有哪裡不清楚？現在可以問。', next: 'N2.swap.060' },
  { id: 'N2.swap.060', if: is('nap', 'drift'), cam: 'c5Top', law: ['國法§45③', '國法§9Ⅱ'], text: '你低頭看筆記。昨天下午那一頁，是空的。', next: 'N2.swap.080',
    choices: [
      { id: 'say', text: '「帳冊那一段我沒有聽懂，可以再說明一次嗎？」', verdict: 'ok', law: ['國法§45③'],
        why: '說出來有一點丟臉，但是只要五分鐘。你等一下要投的票，和其他人的一樣重。', set: [set('miss', 'say')], next: 'N2.swap.070' },
      { id: 'fine', text: '「都清楚。」', verdict: 'flaw', law: ['國法§45③', '國法§9Ⅱ'],
        why: '你現在不是備位了。不清楚的地方不問，評議的時候就只能跟著別人走。', set: [set('miss', 'fine')], next: 'N2.swap.080' },
    ] },
  { id: 'N2.swap.070', if: is('miss', 'say'), cam: 'cProsecutor', who: 'prosecutor', text: '好。簡單說，公司少了六百二十萬元，每一筆都是被告經手的。', next: 'N2.swap.080' },
  { id: 'N2.swap.080', if: is('nap', 'keep'), cam: 'c5Top', text: '你翻了一下筆記，搖搖頭。每一頁都寫滿了。', next: 'N2.ruan.010' },

  // ── 證人 ──
  { id: 'N2.ruan.010', fade: true, cam: 'c5View', step: '阮氏秋', date: '2027-06-09 09:30', stage: day2({ put: 'witness_ruan', seat: 'witness' }, { put: 'interp_vi', seat: 'specialInterpreter' }), text: '第一位證人站到應訊台前。他看起來和你差不多年紀，一直捏著自己的袖子。', next: 'N2.ruan.020' },
  { id: 'N2.ruan.020', cam: 'testimony', who: 'witness_ruan', native: 'Khoảng 5 giờ 40, anh Thẩm cãi nhau với ông chủ. Anh ấy nói: “Đừng ép tôi.”', text: '大概五點四十分，沈先生和老闆在吵架。他說：「你不要逼我。」', next: 'N2.ruan.030' },
  { id: 'N2.ruan.030', cam: 'testimony', who: 'witness_ruan', native: 'Hơn 9 giờ, anh ấy nhắn: cảnh sát hỏi thì nói là không nghe thấy cãi nhau.', text: '九點多，他傳訊息說，警察問的話，就說沒聽到他們吵架。', next: 'N2.ruan.040' },
  { id: 'N2.ruan.040', cam: 'testimony', who: 'witness_ruan', native: 'Thứ Tư, anh Cao đến đòi tiền, la còn to hơn.', text: '星期三，高先生也來要錢，罵得更大聲。', next: 'N2.ruan.050' },
  { id: 'N2.ruan.050', cam: 'testimony', who: 'witness_ruan', native: 'Khóa hỏng hai tuần rồi. Ai hay đến cũng biết, đẩy nhẹ là mở.', text: '後門的鎖壞了兩個星期。常來的人都知道，推一下就開。', next: 'N2.ruan.060' },
  { id: 'N2.ruan.060', cam: 'c5Top', law: ['國法§9Ⅱ'], text: '他說了好幾件事。你的筆只來得及寫完整的一句。',
    choices: note('ruan', 'N2.ruan.070', [['words', '「你不要逼我。」那天下午他們吵過架'], ['hush', '他叫阮小姐跟警察說沒聽到吵架'], ['gao', '高啟仁也來吵過，後門推一下就開']]) },
  { id: 'N2.ruan.070', cam: 'c5Top', stage: [{ write: '{f.n2.t.ruan}' }], text: '你抬起頭，他已經走了。你忽然想到，他說的另外兩件事，等一下就會開始模糊。', next: 'N2.cai.010' },
  { id: 'N2.cai.010', fade: true, cam: 'witness', step: '蔡萬壽', date: '2027-06-09 10:40', stage: day2({ put: 'witness_cai', seat: 'witness' }), who: 'witness_cai', text: '我記得啦。十點出頭，隔壁有人在吵架，還有「鏗」的一聲，像鐵的東西。', next: 'N2.cai.020' },
  { id: 'N2.cai.020', cam: 'witness', who: 'witness_cai', text: '後來十點四十左右，有個穿深色外套的男人快步走出來，上車就開走了。沒看到臉啦。', next: 'N2.cai.030' },
  { id: 'N2.cai.030', cam: 'chief', step: '發問', who: 'presiding', law: ['國法§73Ⅰ'], text: '雙方都問完了。各位國民法官，有沒有想問證人的？', next: 'N2.cai.040' },
  { id: 'N2.cai.040', cam: 'c5View', law: ['國法§73Ⅰ', '國法§73Ⅳ'], text: '你心裡有一個問題。心跳得很快，整個法庭都會聽到你的聲音。',
    choices: [
      { id: 'how', text: '「請問你怎麼知道那時候是十點出頭？」', verdict: 'ok', law: ['國法§73Ⅰ'],
        why: '你問的是他怎麼知道的，讓他自己說。時間是這件案子最重要的事情之一。', set: [set('ask', 'how')], next: 'N2.cai.050' },
      { id: 'who', text: '「你覺得，那個人是不是被告？」', verdict: 'flaw', law: ['國法§73Ⅳ', '刑訴§166-7Ⅱ⑦'],
        why: '他說沒有看到臉，再問就只能用猜的。他的猜測，會讓大家以為他看到了。', set: [set('ask', 'who')], next: 'N2.cai.060' },
      { id: 'mute', text: '不問了。說不定別人會問。', verdict: 'discretion', law: ['國法§73Ⅰ'],
        why: '發問是你的權利，不是義務。也可以寫下來，請審判長幫你問。', set: [set('ask', 'mute')], next: 'N2.cai.070' },
    ] },
  { id: 'N2.cai.050', if: is('ask', 'how'), cam: 'witness', who: 'witness_cai', text: '我沒有看鐘。電視上十點的節目播了一陣子，我是這樣記的。', next: 'N2.cai.060' },
  { id: 'N2.cai.060', if: is('ask', 'who'), cam: 'chief', who: 'presiding', law: ['國法§73Ⅳ'], text: '這個問題是請證人猜。我換個方式問：你有沒有看到他的臉？……好，沒有看到。', next: 'N2.cai.070' },
  { id: 'N2.cai.070', if: is('ask', 'mute'), cam: 'nineRight', text: '沒有人舉手。蔡萬壽走下應訊台，那個問題還留在你的喉嚨裡。', next: 'N2.cai.080' },
  { id: 'N2.cai.080', cam: 'c5Top', law: ['國法§9Ⅱ'], text: '你翻到新的一頁。',
    choices: note('cai', 'N2.cai.090', [['time', '十點出頭，吵架，「鏗」的一聲'], ['coat', '十點四十，深色外套的男人快步上車'], ['face', '他看到一個人走出來，沒看到臉']]) },
  { id: 'N2.cai.090', cam: 'c5Top', stage: [{ write: '{f.n2.t.cai}' }], text: '你旁邊的 3 號在畫表格，把每個人說的時間排成一直線。', next: 'N2.lunch.010' },

  { id: 'N2.lunch.010', fade: true, scene: 'briefing', cam: 'meet3', step: '3 號的手機', date: '2027-06-09 12:20', stage: [...room({ reserve_1: null, citizen_5: null }), chief, { lay: 'lunches', at: 'table' }], who: 'citizen_3', law: ['國法細則§182③'], text: '我要說一件事。我昨天晚上上網了，看到一篇爆料。就是這個。', next: 'N2.lunch.020' },
  { id: 'N2.lunch.020', cam: 'tableTop', stage: [{ lay: 'webPost', at: 'table' }], law: ['國法§9Ⅰ', '國法細則§182③'], text: '他把手機推到桌子中間。螢幕是亮的，離你只有一隻手臂遠。',
    choices: [
      { id: 'away', text: '把椅子往後移，請他先把螢幕關掉。', verdict: 'ok', law: ['國法§9Ⅰ', '國法細則§182③'],
        why: '他願意說出來，很好。但是不能讓全部的人都看到，那樣就沒有一個人是乾淨的了。', set: [set('lunch', 'away')], next: 'N2.lunch.030' },
      { id: 'lean', text: '湊過去看一眼，只看標題。', verdict: 'flaw', law: ['國法§9Ⅰ', '國法細則§182③'],
        why: '標題就已經是結論了。你沒有辦法查證，寫的人也不會來法庭接受詰問。', set: [set('lunch', 'lean')], next: 'N2.lunch.040' },
    ] },
  { id: 'N2.lunch.030', if: is('lunch', 'away'), cam: 'meet3', stage: [{ lay: null, at: 'table' }], who: 'citizen_3', text: '啊，對不起。我關掉了。', next: 'N2.lunch.050' },
  { id: 'N2.lunch.040', if: is('lunch', 'lean'), cam: 'tableTop', text: '「他以前就打過人。」你往後靠，可是已經看到了。', next: 'N2.lunch.050' },
  { id: 'N2.lunch.050', cam: 'mtChief', stage: [{ lay: null, at: 'table' }], who: 'presiding_plain', law: ['國法§46'], text: '謝謝你說出來。這件事我會告訴雙方，再決定怎麼處理。其他人，請不要去找那篇文章。', next: 'N2.gao.010' },

  { id: 'N2.gao.010', fade: true, scene: 'courtCitizen', cam: 'witness', step: '高啟仁', date: '2027-06-09 13:30', stage: day2({ put: 'witness_gao', seat: 'witness' }), who: 'witness_gao', text: '那天晚上十點左右？到處跑啊，半年多了，誰記得。', next: 'N2.gao.020' },
  { id: 'N2.gao.020', cam: 'cScreen', stage: [{ screen: 'calls' }], who: 'defender', text: '十點零二分，你的機車在工廠後巷。要不要再想一下？', next: 'N2.gao.030' },
  { id: 'N2.gao.030', cam: 'witness', stage: [{ screen: null }], anim: { witness_gao: 'nervous' }, who: 'witness_gao', text: '……好啦，我有去後巷買菸，沒有進去工廠。那時候不說，是怕麻煩。', next: 'N2.gao.040' },
  { id: 'N2.gao.040', cam: 'nineRight', text: '對面的 6 號把手抱在胸前。2 號搖搖頭。你看不出來他們是不相信誰。', next: 'N2.gao.050' },
  { id: 'N2.gao.050', cam: 'c5Top', law: ['國法§9Ⅱ'], text: '今天最後一位證人。你想留下哪一句？',
    choices: note('gao', 'N2.gao.060', [['turn', '高啟仁先說不記得，後來才承認去過後巷'], ['bike', '十點零二分，後巷有高啟仁的機車'], ['out', '他說去買菸，沒有進工廠。沒有人看到他進去']]) },
  { id: 'N2.gao.060', cam: 'c5Top', stage: [{ write: '{f.n2.t.gao}' }], text: '你把今天的三句，和昨天的一句排在一起看。它們好像在說不一樣的故事。', next: 'N2.web.010' },
  { id: 'N2.web.010', fade: true, scene: 'myRoom', cam: 'myTop', light: 'night', step: '晚上', date: '2027-06-09 23:20', stage: [{ clear: true }, { lay: 'searchPhone', at: 'desk' }], law: ['國法§9Ⅰ', '國法細則§182③'], text: '睡不著。你拿起手機，不知不覺打了「沈柏舟」三個字。手指停在搜尋上面。',
    choices: [
      { id: 'no', text: '一個字一個字刪掉，把手機放到客廳。', verdict: 'ok', law: ['國法§9Ⅰ', '國法細則§182③'],
        why: '想知道很正常。但是法庭上的每一句話，雙方都有機會反駁；網路上的沒有。', set: [set('web', 'no')], next: 'N2.web.020' },
      { id: 'look', text: '按下去。知道多一點，應該會更公平。', verdict: 'illegal', err: 'ERR_OUTSIDE', law: ['國法§9Ⅰ', '國法§35Ⅰ⑦'],
        why: '你宣誓過，只依據法律和證據。偷偷查了，檢察官、被告和其他八個人，都不知道你是用什麼在判斷。', set: [set('web', 'look')], next: 'N2.web.030' },
    ] },
  { id: 'N2.web.020', if: is('web', 'no'), cam: 'myWindow', text: '你躺回床上，在心裡把這兩天寫下的四句話唸了一遍。唸到第三遍，就睡著了。', next: 'N2.web.040' },
  { id: 'N2.web.030', if: is('web', 'look'), cam: 'myTop', stage: [{ lay: 'webPost', at: 'desk' }], law: ['國法§35Ⅰ⑦'], text: '跳出來一千多筆。你看到半夜兩點，每一篇都很肯定，每一篇都不一樣。', next: 'N2.web.040' },
  { id: 'N2.web.040', cam: 'myWindow', text: '明天是第三天。你已經不是坐在最旁邊的那個人了。', next: 'END' },
], { chapter: 'N2', line: 'juror', cams: CITIZEN, ruan: ['ruan.010', 'ruan.070', { 'ruan.010': '他在螢幕裡，看起來和你差不多年紀，一直捏著被子的邊邊。', 'ruan.070': '你抬起頭，螢幕已經暗了。你忽然想到，他說的另外兩件事，等一下就會開始模糊。' }], cai: 'cai.020', gao: { after: ['gao.020'], join: 'gao.060' } }), 'N2', 'juror', CITIZEN, [{ card: 'book', before: 'nap.050' }, { card: 'lane', before: 'web.010' }]);

const ME: Doc['for'] = ['reserve_1'];
const line = (key: string): { if: Cond; text: string } => ({ if: { flag: `f.n2.t.${key}` }, text: `{f.n2.t.${key}}` });
export const docs: Doc[] = [
  ...before,
  { id: 'n2.notes', title: '你的筆記', for: ME, if: { any: [{ flag: 'f.n2.t.slip' }, { flag: 'f.n2.t.car' }] }, body: ['第一天', line('slip'), line('car'), { if: { flag: 'f.n2.t.ruan' }, text: '第二天' }, line('ruan'), line('cai'), line('gao')] },
];
