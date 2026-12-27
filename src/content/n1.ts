// 國民法官線　第一章：通知書。玩家是編號 20 號的候選國民法官，在花店上班，2027 年 5 月 3 日到 6 月 7 日，最後抽到備位 1 號。
// 選任、抽籤、宣誓、審前說明和法官線第三章（k1）對得起來。玩家不知道真相；遊戲不替玩家決定性別、年紀和姓名。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C38。
//
// 旗標（都在 f.n1，後面的章節會用）：
//   letter 'call' | 'bin' | 'post'      收到通知書            form  'true' | 'clean' | 'mad'     調查表怎麼填
//   leave  'show' | 'own' | 'hide'      怎麼請假              link  'no' | 'look' | 'share'      朋友傳來的爆料
//   hand   'up' | 'down'                選任時舉不舉手        ask   'reserve' | 'wrong' | 'mute' 審前說明問了什麼
//   mom    'short' | 'tell' | 'lie'     媽媽問是什麼案子
import type { Chapter, Cond, Doc, Effect, Node, StageCue } from '../engine/types';
import { room } from './people.ts';

export const chapter: Chapter = {
  id: 'N1', title: '第一章　通知書', order: 1, line: 'juror', me: 'reserve_1',
  brief: '你在花店上班。有一天，法院寄來一封信，請你去當國民法官。',
  start: 'N1.letter.010', date: '2027-05-03 15:20', audience: 0, cast: {},
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.n1.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.n1.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const shop: StageCue[] = [{ clear: true }];
/** 選任會場，從第三排的椅子看出去 */
const hall: StageCue[] = [{ clear: true }, { put: 'presiding', seat: 'hallChief' }, { put: 'judge_a', seat: 'hallJudgeA' }, { put: 'judge_b', seat: 'hallJudgeB' }, { put: 'clerk', seat: 'hallClerk' }, { put: 'prosecutor', seat: 'hallProsecutor' }, { put: 'defender', seat: 'hallDefender' },
  { put: 'citizen_1', seat: 'hall1' }, { put: 'citizen_2', seat: 'hall3' }, { put: 'citizen_3', seat: 'hall5' }, { put: 'citizen_4', seat: 'hall7' }, { put: 'citizen_5', seat: 'hall9' }, { put: 'candidate_28', seat: 'hall10' }, { put: 'candidate_07', seat: 'hall2' }];
const meeting: StageCue[] = [...room({ reserve_1: null }), { put: 'presiding_plain', seat: 'meetChief' }];

export const nodes: Node[] = [
  // ── 5/3 花店 ──
  { id: 'N1.letter.010', scene: 'flower', cam: 'flower', light: 'day', step: '一封信', date: '2027-05-03 15:20', stage: shop, set: [{ set: ['role', 'juror'] }], text: '星期一下午的花店。再過六天就是母親節，康乃馨堆到門口。你已經包了一整天的花。', next: 'N1.letter.020' },
  { id: 'N1.letter.020', cam: 'fsBoss', stage: [{ put: 'florist', seat: 'fsBoss' }, { hold: 'paper', who: 'florist' }], who: 'florist', text: '有你的信，你媽媽從老家轉寄過來的。法院寄的耶。你做了什麼？', next: 'N1.letter.030' },
  { id: 'N1.letter.030', cam: 'fsTop', stage: [{ hold: null, who: 'florist' }, { lay: 'noticePaper', at: 'table' }], law: ['國法§22Ⅰ', '選任辦法§23Ⅱ'], text: '「候選國民法官到庭通知書」。日期是六月七日，後面還寫著，不去可能要罰錢。',
    choices: [
      { id: 'call', text: '自己上網查法院的電話，打去問是不是真的。', verdict: 'ok', law: ['國法細則§82Ⅰ', '國法§22Ⅰ'],
        why: '法院有專門的電話可以問。用自己查到的號碼打，不管信是真是假都不會吃虧。', set: [set('letter', 'call')], next: 'N1.letter.040' },
      { id: 'bin', text: '一定是詐騙。揉一揉，丟掉。', verdict: 'flaw', law: ['國法§99②', '國法§22Ⅰ'],
        why: '小心詐騙是對的，丟掉之前可以先查證。收到通知卻沒有理由不去，可能要罰三萬元以下。', set: [set('letter', 'bin')], next: 'N1.letter.050' },
      { id: 'post', text: '拍照放上網路，問大家是真的還是假的。', verdict: 'flaw', law: ['國法§40Ⅰ', '國法§41Ⅰ'],
        why: '看到的人就知道你可能會去審案子，也知道是哪一天。想影響你的人，可能就會找上你。', set: [set('letter', 'post')], next: 'N1.letter.060' },
    ] },
  { id: 'N1.letter.040', if: is('letter', 'call'), cam: 'fsTop', text: '電話那一頭的人說：「是真的。名單是抽出來的，恭喜您。」你不確定該不該說謝謝。', next: 'N1.form.010' },
  { id: 'N1.letter.050', if: is('letter', 'bin'), cam: 'fsBoss', who: 'florist', text: '欸，這個是真的啦，我隔壁的也收過。我幫你撿回來了，有一點花粉。', next: 'N1.form.010' },
  { id: 'N1.letter.060', if: is('letter', 'post'), cam: 'fsTop', text: '不到十分鐘，三十幾個人留言。有一個人問：「是不是印刷廠那件？」你趕快把照片刪掉。', next: 'N1.form.010' },

  // ── 5/5 調查表 ──
  { id: 'N1.form.010', fade: true, scene: 'myRoom', cam: 'myTop', light: 'night', step: '調查表', date: '2027-05-05 21:40', stage: [{ clear: true }, { lay: 'surveyForm', at: 'desk' }], law: ['國法§22Ⅱ', '國法§99①'], text: '晚上，你在房間填調查表。最後一題：有沒有什麼事，會讓你很難公平地審判？', next: 'N1.form.020' },
  { id: 'N1.form.020', cam: 'myTop', law: ['國法§22Ⅱ', '國法§99①'], text: '去年十月，印刷廠的新聞播了好幾個星期。你看過，也跟阿蘭姐聊過。',
    choices: [
      { id: 'true', text: '照實寫：看過新聞，但是還沒有認定誰做了什麼。', verdict: 'ok', law: ['國法§22Ⅱ', '國法§26Ⅱ'],
        why: '看過新聞不代表不能當國民法官。寫出來，法院才能當面問你，確認你可不可以公平。', set: [set('form', 'true')], next: 'N1.form.030' },
      { id: 'clean', text: '寫「沒看過新聞」。這樣比較像一個公平的人。', verdict: 'flaw', law: ['國法§99①', '國法§22Ⅱ'],
        why: '你很想去，所以想給一個好答案。但是明知不是真的還這樣填，可能被罰，也可能因此被解任。', set: [set('form', 'clean')], next: 'N1.form.030' },
      { id: 'mad', text: '寫「殺人的都該死」。這樣就不會被選上了。', verdict: 'flaw', law: ['國法§99①', '國法§16Ⅰ⑧'],
        why: '不是真心話，就是不實的內容。真的有困難，可以寫出理由，請法院不要選你。', set: [set('form', 'mad')], next: 'N1.form.040' },
    ] },
  { id: 'N1.form.030', if: no(is('form', 'mad')), cam: 'myWindow', text: '你把表格放進回郵信封。窗外有人在遛狗，今天和每一天都一樣。', next: 'N1.form.040' },
  { id: 'N1.form.040', if: is('form', 'mad'), cam: 'myTop', text: '你看著自己寫的五個字，看了很久。你重新印了一張，照實寫。', next: 'N1.leave.010' },

  // ── 5/12 請假 ──
  { id: 'N1.leave.010', fade: true, scene: 'flower', cam: 'fsBoss', light: 'day', step: '請假', date: '2027-05-12 10:30', stage: [...shop, { put: 'florist', seat: 'fsBoss' }], who: 'florist', text: '六月初？那是畢業季耶。選上的話一去就五天，店裡只剩我一個人。', next: 'N1.leave.020' },
  { id: 'N1.leave.020', cam: 'fsBoss', law: ['國法§39', '費用支給辦法§10Ⅰ'], text: '她手上還在剪玫瑰的刺，沒有抬頭看你。',
    choices: [
      { id: 'show', text: '拿通知書給她看，說明這要給公假，再一起排人手。', verdict: 'ok', law: ['國法§39'],
        why: '去法院的日子，店家應該給公假，也不能因此對你不利。早一點說，她才來得及找人。', set: [set('leave', 'show')], next: 'N1.leave.030' },
      { id: 'own', text: '「那我用自己的特休，不要讓妳為難。」', verdict: 'flaw', law: ['國法§39'],
        why: '你很體貼，但是不用這樣。法律規定的是公假，特休是你自己的。', set: [set('leave', 'own')], next: 'N1.leave.040' },
      { id: 'hide', text: '先不說原因，只說家裡有事。', verdict: 'flaw', law: ['國法§39'],
        why: '你可以告訴老闆要去法院，這不是秘密。說謊，以後就更難開口了。', set: [set('leave', 'hide')], next: 'N1.leave.050' },
    ] },
  { id: 'N1.leave.030', if: is('leave', 'show'), cam: 'fsBoss', stage: [{ hold: 'paper', who: 'florist' }], who: 'florist', law: ['國法§39'], text: '「應給予公假」……好啦，法律都這樣寫了。我叫我女兒來幫忙。你要好好當。', next: 'N1.link.010' },
  { id: 'N1.leave.040', if: is('leave', 'own'), cam: 'fsBoss', stage: [{ hold: 'paper', who: 'florist' }], who: 'florist', law: ['國法§39'], text: '你傻啊，上面寫公假。特休留著，你不是說要帶你媽媽去玩？', next: 'N1.link.010' },
  { id: 'N1.leave.050', if: is('leave', 'hide'), cam: 'fsBoss', who: 'florist', text: '家裡有事？上次法院那封信是我拿給你的耶。……你直接講就好了嘛。', next: 'N1.link.010' },

  // ── 6/6 前一晚 ──
  { id: 'N1.link.010', fade: true, scene: 'myRoom', cam: 'myTop', light: 'night', step: '前一晚', date: '2027-06-06 22:10', stage: [{ clear: true }, { lay: 'friendPhone', at: 'desk' }], text: '朋友小潔傳來一個連結：「你明天是不是要去法院？印刷廠凶手的真面目，超扯，快看。」',
    choices: [
      { id: 'no', text: '不點開。回她：「先不要傳這件事給我。」', verdict: 'ok', law: ['國法§9Ⅰ', '國法§15⑨'],
        why: '你還不知道是哪一件案子。先看過別人的結論，明天就很難當作沒看過。', set: [set('link', 'no')], next: 'N1.link.020' },
      { id: 'look', text: '點開看一下。今天還不是國民法官。', verdict: 'discretion', law: ['國法§15⑨', '國法§26Ⅳ'],
        why: '現在還沒有人規定你不能看。但是看過了，明天有人問，你就要老實說。', set: [set('link', 'look')], next: 'N1.link.030' },
      { id: 'share', text: '看完轉傳到家人的群組。', verdict: 'flaw', law: ['國法§15⑨', '國法§9Ⅰ'],
        why: '你不知道那是不是真的。等你選上以後，家人每天都會想跟你討論這一篇。', set: [set('link', 'share')], next: 'N1.link.030' },
    ] },
  { id: 'N1.link.020', if: is('link', 'no'), cam: 'myTop', text: '小潔回了一個吐舌頭的貼圖。你把手機翻過去，螢幕朝下。', next: 'N1.hall.010' },
  { id: 'N1.link.030', if: no(is('link', 'no')), cam: 'myTop', stage: [{ lay: 'webPost', at: 'desk' }], text: '那是一篇沒有寫作者的爆料，說凶手一定就是那個合夥人。你關掉它，那句話卻關不掉。', next: 'N1.hall.010' },

  // ── 6/7 選任 ──
  { id: 'N1.hall.010', fade: true, scene: 'selection', cam: 'hlView', light: 'day', step: '選任期日', date: '2027-06-07 09:00', stage: hall, law: ['國法§25Ⅰ', '國法§40Ⅰ'], text: '你坐在第三排，胸前貼著「20」。三十四個人，沒有人知道彼此的名字。', next: 'N1.hall.020' },
  { id: 'N1.hall.020', cam: 'hlChief', who: 'presiding', law: ['國法§26Ⅵ', '國法§99③'], text: '這是一件殺人案，被告是沈柏舟。請據實回答，今天知道的秘密，出去以後也不能說。', next: 'N1.hall.030' },
  { id: 'N1.hall.030', cam: 'hallProsecutor', who: 'prosecutor', law: ['國法§26Ⅱ'], text: '看過這件案子新聞的人，請舉手。', next: 'N1.hall.040' },
  { id: 'N1.hall.040', cam: 'hlView', law: ['國法§26Ⅳ', '國法§99③'], text: '前面有幾隻手慢慢舉起來。有人左右看了一下，又把手放下。',
    choices: [
      { id: 'up', text: '舉手。', verdict: 'ok', law: ['國法§26Ⅳ'],
        why: '看過新聞的人很多，說出來就好。法院要知道的是，你能不能把它放在一邊。', set: [set('hand', 'up')], next: 'N1.hall.050' },
      { id: 'down', text: '不舉。舉了可能就選不上，也可能一直被問。', verdict: 'flaw', law: ['國法§26Ⅳ', '國法§99③'],
        why: '候選國民法官對這些問題不能說謊。不舉手，就等於告訴他們你沒有看過。', set: [set('hand', 'down')], next: 'N1.hall.060' },
    ] },
  { id: 'N1.hall.050', if: is('hand', 'up'), cam: 'hallDefender', who: 'defender', law: ['國法§26Ⅱ'], text: '20 號，謝謝。你可以只看法庭上的證據，不管新聞怎麼說嗎？', next: 'N1.hall.055' },
  { id: 'N1.hall.055', if: is('hand', 'up'), cam: 'hallDefender', text: '你說：「我會盡量。如果做不到，我會說出來。」她低頭寫了幾個字。', next: 'N1.hall.060' },
  { id: 'N1.hall.060', if: is('hand', 'down'), cam: 'hallDefender', text: '辯護人的眼睛從第一排看到第三排，在你這裡停了一下。你低頭看自己的鞋子。', next: 'N1.draw.010' },
  { id: 'N1.draw.010', cam: 'hallClerk', step: '抽籤', who: 'clerk', law: ['國法§29Ⅰ'], text: '現在抽籤。08 號、14 號、02 號、26 號、17 號、05 號，六位國民法官。', next: 'N1.draw.020' },
  { id: 'N1.draw.020', cam: 'hlView', text: '沒有你。你發現自己一直憋著氣，不知道是放心，還是失望。', next: 'N1.draw.030' },
  { id: 'N1.draw.030', cam: 'hallClerk', who: 'clerk', law: ['國法§29Ⅱ', '國法§10Ⅰ'], text: '再抽兩位備位。20 號，備位 1 號。11 號，備位 2 號。', next: 'N1.oath.010' },
  { id: 'N1.oath.010', fade: true, scene: 'courtCitizen', cam: 'rvView', step: '宣誓', date: '2027-06-07 11:30', stage: [{ clear: true }, { put: 'clerk', seat: 'clerk' }], law: ['國法§65Ⅰ', '宣誓辦法§8'], text: '你的位子在法檯最旁邊。你站起來，舉起右手，和另外七個人一起唸誓詞。', next: 'N1.oath.020' },
  { id: 'N1.oath.020', cam: 'rvView', law: ['宣誓辦法§9'], text: '「公平誠實，依據法律及證據，不受任何干涉。」你唸得很小聲，可是每個字都聽到了。', next: 'N1.brief.010' },

  // ── 審前說明 ──
  { id: 'N1.brief.010', fade: true, scene: 'briefing', cam: 'mtView', step: '審前說明', date: '2027-06-07 13:30', stage: meeting, law: ['國法§66Ⅰ'], text: '下午的會議室。法官脫下法袍，看起來像學校的老師。你坐在桌子最後面。', next: 'N1.brief.020' },
  { id: 'N1.brief.020', cam: 'mtChief', who: 'presiding_plain', law: ['國法§66Ⅰ③', '刑訴§154Ⅰ'], text: '最重要的一件事：沒有證明有罪以前，他就是無罪的。要證明的是檢察官，不是他。', next: 'N1.brief.030' },
  { id: 'N1.brief.030', cam: 'mtChief', who: 'presiding_plain', law: ['國法§9Ⅰ', '國法§97Ⅱ'], text: '請不要上網查，也不要告訴別人。有沒有想問的？什麼都可以問。',
    choices: [
      { id: 'reserve', text: '「我是備位，不能投票。我也可以發問嗎？」', verdict: 'discretion', law: ['國法§73Ⅰ', '國法§10Ⅱ'],
        why: '想問什麼都可以。備位國民法官在審判的時候，和國民法官一樣可以發問。', set: [set('ask', 'reserve')], next: 'N1.brief.040' },
      { id: 'wrong', text: '「如果我們判錯了，怎麼辦？」', verdict: 'discretion', law: ['國法§83Ⅰ', '刑訴§154Ⅱ'],
        why: '想問什麼都可以。這個問題，每一個坐在這裡的人都想過。', set: [set('ask', 'wrong')], next: 'N1.brief.050' },
      { id: 'mute', text: '不問。前面六個人比較重要。', verdict: 'discretion', law: ['國法§10Ⅱ', '國法§66Ⅱ'],
        why: '不想問也沒有關係。以後有不懂的地方，還是隨時可以問。', set: [set('ask', 'mute')], next: 'N1.brief.060' },
    ] },
  { id: 'N1.brief.040', if: is('ask', 'reserve'), cam: 'meetJudgeA', who: 'judge_a_plain', law: ['國法§73Ⅰ'], text: '可以。明天起，請你當作自己就是國民法官。有一天你可能真的是。', next: 'N1.brief.050' },
  { id: 'N1.brief.050', if: is('ask', 'wrong'), cam: 'meetJudgeB', who: 'judge_b_plain', law: ['刑訴§154Ⅱ', '國法§83Ⅰ'], text: '所以要九個人，所以要六票，所以有懷疑就不能判有罪。……我每一次也還是會怕。', next: 'N1.brief.060' },
  { id: 'N1.brief.060', if: is('ask', 'mute'), cam: 'mtView', text: '5 號問了死刑的事，聲音很小。你在心裡把那個答案也聽了一遍。', next: 'N1.mom.010' },
  { id: 'N1.mom.010', fade: true, scene: 'myRoom', cam: 'myTop', light: 'night', step: '媽媽', date: '2027-06-07 20:30', stage: [{ clear: true }, { lay: 'motherPhone', at: 'desk' }], law: ['國法§97Ⅱ'], text: '媽媽打電話來：「選上了沒？是什麼案子？是不是電視上那個？」',
    choices: [
      { id: 'short', text: '「選上備位了。案子的事我不能說，結束以後也有不能說的。」', verdict: 'ok', law: ['國法§97Ⅱ', '國法§9Ⅲ'],
        why: '可以說你要去法院，不能說你在裡面知道的事。一次講清楚，她後面幾天就不會一直問。', set: [set('mom', 'short')], next: 'N1.mom.020' },
      { id: 'tell', text: '「對，就是那個。今天還有一個人說……」', verdict: 'flaw', law: ['國法§97Ⅱ', '國法§26Ⅴ'],
        why: '選任的時候聽到的事，依規定不能說出去。她不會害你，但是她會跟阿姨說。', set: [set('mom', 'tell')], next: 'N1.mom.030' },
      { id: 'lie', text: '「沒選上啦。」', verdict: 'discretion', law: ['國法§97Ⅱ'],
        why: '這樣她就不會問了。只是接下來四天，你都要想理由。', set: [set('mom', 'lie')], next: 'N1.mom.040' },
    ] },
  { id: 'N1.mom.020', if: is('mom', 'short'), cam: 'myTop', text: '「喔……那你要穿好一點。」她停了一下，「你要好好聽人家講話。」', next: 'N1.mom.050' },
  { id: 'N1.mom.030', if: is('mom', 'tell'), cam: 'myTop', law: ['國法§97Ⅱ'], text: '說到一半，你想起今天舉手唸過的那句話。「媽，我不能說，你也不要跟別人說。」', next: 'N1.mom.050' },
  { id: 'N1.mom.040', if: is('mom', 'lie'), cam: 'myTop', text: '「這樣也好，不用看那些恐怖的東西。」你嗯了一聲。', next: 'N1.mom.050' },
  { id: 'N1.mom.050', cam: 'myWindow', text: '你把明天要穿的衣服掛在門後。你是備位 1 號。你想，大概輪不到我吧。', next: 'END' },
];

const ME: Doc['for'] = ['reserve_1'];
export const docs: Doc[] = [
  { id: 'n1.notice', title: '到庭通知書（節本）', for: ME, body: ['候選國民法官　編號 20', '選任期日：六月七日上午九時，臺灣澄安地方法院。', '請據實填寫調查表，在十日以前寄回。沒有正當理由不到場，得處新臺幣三萬元以下罰鍰。', '到庭期間，任職的公司、店家應給予公假。'] },
  { id: 'n1.rules', title: '審前說明的重點', for: ME, if: { flag: 'f.n1.ask' }, body: ['沒有證明有罪以前，他就是無罪的。', '要負責證明的是檢察官，不是被告。', '被告可以不說話，不能因此認定他有罪。', '只看法庭上的證據，不要上網查，不要告訴別人。', '聽不懂，隨時可以舉手。'] },
];
