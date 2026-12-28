// 國民法官線　第三章：不能說的事。玩家坐 5 號，2027 年 6 月 10 日到 11 日下午辯論終結。
// 法醫師、精神科醫師、被告說的話沿用其他角色的證詞，三種真相都說得通。玩家不知道真相。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C40。
//
// 旗標（f.n3）：
//   ask   'death' | 'life'              檢察官求什麼刑（askN，每局不同）
//   web   'tell' | 'hide'               前一晚查過網路，要不要說      term 'ask' | 'fake' | 'later'   聽不懂的名詞
//   talk  'saw' | 'swear' | 'her' | 'mute'   問被告                  man  'stop' | 'hear' | 'tell'    28 號找上門
//   told  'yes' | 'no'                  28 號的事有沒有告訴法院      eyes 'open' | 'close'            檢察官請大家閉上眼睛
//   trust、doubt 'car' | 'ruan' | 'cai' | 'gao'   最相信、最不確定的筆記；t.* 是寫進筆記本的字
import type { Chapter, Choice, Cond, Doc, Effect, Node, StageCue } from '../engine/types';
import { chapter as n2, docs as before, nodes as n2nodes } from './n2.ts';
import { nine, room } from './people.ts';

const set = (path: string, value: unknown): Effect => ({ set: ['f.n3.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.n3.' + path, value] });
const was = (path: string, value: unknown): Cond => ({ eq: ['f.n2.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });

export type Topic = 'car' | 'ruan' | 'cai' | 'gao';
export const TOPICS: readonly Topic[] = ['car', 'ruan', 'cai', 'gao'];
/** 視訊作證、拒絕證言的那幾格，會有重複的句子 */
const unique = (list: [string, string][]) => list.filter(([id], i) => list.findIndex((x) => x[0] === id) === i);
const extra = (n: Node) => /\.(ref|rvid)\./.test(n.id);
/** 第二章的筆記：每個題目三句（高啟仁拒絕回答的時候，另外兩句），[代號, 那一句] */
export const NOTES = Object.fromEntries(TOPICS.map((k) => [k, unique([...n2nodes.filter((n) => !extra(n)), ...n2nodes.filter(extra)].flatMap((n) => n.choices ?? []).flatMap((c) => (c.set ?? []).flatMap((e) => (e.set?.[0] === `f.n2.${k}` ? [[c.id, c.text] as [string, string]] : []))))])) as Record<Topic, [string, string][]>;

export const chapter: Chapter = {
  id: 'N3', title: '第三章　不能說的事', order: 3, line: 'juror', after: 'N2', me: 'reserve_1',
  brief: '現在你是 5 號，你的一票會算進去。有人想知道你在想什麼，也有人想告訴你該怎麼想。',
  start: 'N3.web.010', date: '2027-06-10 08:40', audience: 0, cast: {},
  titles: { ...n2.titles, expert_fang: '法醫師', expert_qiu: '精神科醫師', candidate_28: '沒有選上的候選人' },
  init: [...n2.init!, { set: ['f.n2', { slip: 'cross', photo: 'look', nap: 'keep', group: 'stop', ask: 'how', lunch: 'away', web: 'no', car: 'time', ruan: 'gao', cai: 'face', gao: 'turn',
    t: { slip: '「警察局」：這句不算，不要用', car: NOTES.car[0]![1], ruan: NOTES.ruan.find((x) => x[0] === 'gao')![1], cai: NOTES.cai.find((x) => x[0] === 'face')![1], gao: NOTES.gao[0]![1] } }] }],
};

const day = (...more: StageCue[]): StageCue[] => [...nine({ reserve_1: null, citizen_5: null }), { put: 'defendant', seat: 'cDefendant' }, { lay: 'notebook', at: 'seat5' }, ...more];
const table: StageCue[] = [...room({ reserve_1: null, citizen_5: null }), { put: 'presiding_plain', seat: 'meetChief' }];
const note = (key: string, next: string, lines: [string, string][]): Choice[] => lines.map(([id, line]) => ({ id, text: line, verdict: 'discretion', law: ['國法§9Ⅱ'], why: '筆記要寫什麼，由你決定。這三句都是法庭上說過的。', set: [set(key, id), set('t.' + key, line)], next }));
/** 從自己的四句筆記裡挑一句 */
const mine = (key: 'trust' | 'doubt', why: string, next: string): Choice[] => TOPICS.flatMap((k) => NOTES[k].map(([id, line]): Choice => ({ id: `${k}_${id}`, text: line,
  if: key === 'doubt' ? { all: [was(k, id), no(is('trust', k))] } : was(k, id), verdict: 'discretion', law: ['國法§9Ⅰ', '刑訴§154Ⅱ'], why, set: [set(key, k), set('t.' + key, line)], next })));

export const nodes: Node[] = [
  // ── 6/10 第三天 ──
  { id: 'N3.web.010', scene: 'briefing', cam: 'mtChief', light: 'day', step: '第三天', date: '2027-06-10 08:40', stage: table, set: [{ set: ['role', 'juror'] }, { set: ['route', 'citizen'] }, set('t', {}), { run: 'askN' }, ...['E1', 'E2', 'E3', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: [`ev.${e}.investigated`, true] }))],
    who: 'presiding_plain', law: ['國法§35Ⅱ', '國法細則§182③'], text: '3 號的事，我問過雙方的意見，他可以留下來。還有沒有其他人，也查過網路？', next: 'N3.web.020' },
  { id: 'N3.web.020', if: was('web', 'look'), cam: 'mtView', law: ['國法§35Ⅰ⑦', '國法細則§182③'], text: '你昨天看到半夜兩點。沒有人知道。', next: 'N3.web.050',
    choices: [
      { id: 'tell', text: '舉手：「我昨天晚上也查了。」', verdict: 'ok', law: ['國法§35Ⅱ', '國法細則§182③'],
        why: '說出來，法院才能問雙方的意見，決定怎麼處理。你有可能被解任，但是這個判決才經得起檢查。', set: [set('web', 'tell')], next: 'N3.web.030' },
      { id: 'hide', text: '不說話。現在承認，可能就不能坐在這裡了。', verdict: 'flaw', law: ['國法§9Ⅱ', '國法§35Ⅰ⑦'],
        why: '你不說，檢察官和被告就沒有機會表示意見。他們會以為，你只看過法庭上的證據。', set: [set('web', 'hide')], next: 'N3.web.040' },
    ] },
  { id: 'N3.web.030', if: is('web', 'tell'), cam: 'mtChief', who: 'presiding_plain', law: ['國法§35Ⅱ'], text: '……謝謝你說出來。雙方都同意你留下。從現在起，只看法庭上的，做得到嗎？', next: 'N3.fang.010' },
  { id: 'N3.web.040', if: is('web', 'hide'), cam: 'meet3', text: '3 號看著自己的手。你忽然覺得，他比你勇敢。', next: 'N3.web.050' },
  { id: 'N3.web.050', if: no(was('web', 'look')), cam: 'mtView', text: '沒有人舉手。你想起昨天晚上刪掉的那三個字，把背坐直了一點。', next: 'N3.fang.010' },

  { id: 'N3.fang.010', fade: true, scene: 'courtCitizen', cam: 'witness', step: '法醫師', date: '2027-06-10 09:30', stage: day({ put: 'expert_fang', seat: 'witness' }, { write: null }), who: 'expert_fang', text: '死因都是頭部的鈍力傷。羅永峻先生有三處，何素雲女士一處。', next: 'N3.fang.020' },
  { id: 'N3.fang.020', cam: 'c5View', law: ['國法§45③'], text: '「鈍力傷」。你沒有聽過這三個字。左右看了一下，大家都在點頭。',
    choices: [
      { id: 'ask', text: '舉手：「不好意思，什麼是鈍力傷？」', verdict: 'ok', law: ['國法§45③', '國法細則§182⑤'],
        why: '聽不懂就問，是你的權利。你問了以後，會發現不懂的人不只你一個。', set: [set('term', 'ask')], next: 'N3.fang.030' },
      { id: 'fake', text: '跟著點頭。等一下應該會聽懂。', verdict: 'flaw', law: ['國法§45③', '國法§9Ⅱ'],
        why: '後面每一句話都會用到這三個字。沒有聽懂，就等於少了一項證據。', set: [set('term', 'fake')], next: 'N3.fang.040' },
      { id: 'later', text: '先寫下來，中午用手機查。', verdict: 'flaw', law: ['國法細則§182③', '國法§45③'],
        why: '查名詞好像沒關係，但是一搜尋，案子的新聞也會跟著跳出來。解釋的人就在你面前。', set: [set('term', 'later')], next: 'N3.fang.040' },
    ] },
  { id: 'N3.fang.030', if: is('term', 'ask'), cam: 'witness', who: 'expert_fang', text: '就是被硬的東西打到，或是撞到。不是刀子割的那種傷。', next: 'N3.fang.050' },
  { id: 'N3.fang.040', if: no(is('term', 'ask')), cam: 'citizen4', who: 'citizen_4', law: ['國法§45③'], text: '對不起，我聽不懂。可以用平常的話再說一次嗎？', next: 'N3.fang.045' },
  { id: 'N3.fang.045', if: no(is('term', 'ask')), cam: 'witness', who: 'expert_fang', text: '好。就是被硬的東西打到，或是撞到，不是刀子割的。……我也常常忘記要說白話。', next: 'N3.fang.050' },
  { id: 'N3.fang.050', cam: 'witness', who: 'expert_fang', text: '時間大約是晚上九點半到十一點半。再縮小，就不是鑑定能回答的了。', next: 'N3.fang.060' },
  { id: 'N3.fang.060', cam: 'witness', who: 'expert_fang', text: '羅先生左手有擋過的傷。是一個人打的，還是兩個人打的，看不出來。', next: 'N3.fang.070' },
  { id: 'N3.fang.070', cam: 'cVictim', text: '羅以恩用兩隻手摀著耳朵。過了一會兒，他把手放下來，繼續聽。', next: 'N3.fang.080' },
  { id: 'N3.fang.080', cam: 'c5Top', law: ['國法§9Ⅱ'], text: '你想留下哪一句？', choices: note('fang', 'N3.fang.090', [['when', '死亡時間：九點半到十一點半，不能再縮小'], ['hand', '羅先生舉手擋過'], ['who', '看不出是一個人，還是兩個人打的']]) },
  { id: 'N3.fang.090', cam: 'c5Top', stage: [{ write: '{f.n3.t.fang}' }], text: '寫完，你把筆放下，甩了甩手。他說的都是傷，你想到的都是人。', next: 'N3.qiu.010' },

  { id: 'N3.qiu.010', fade: true, cam: 'witness', step: '精神科醫師', date: '2027-06-10 11:00', stage: day({ put: 'expert_qiu', seat: 'witness' }), who: 'expert_qiu', law: ['刑法§19Ⅱ'], text: '他有憂鬱症的病史。不過辨識和控制行為的能力，沒有到顯著減低的程度。', next: 'N3.qiu.020' },
  { id: 'N3.qiu.020', cam: 'citizen4', stage: [{ hold: 'oath', who: 'citizen_4' }], who: 'citizen_4', law: ['國法§73Ⅰ'], text: '我想問醫師：有憂鬱症的人，是不是比較容易打人？', next: 'N3.qiu.030' },
  { id: 'N3.qiu.030', cam: 'witness', stage: [{ hold: null, who: 'citizen_4' }], who: 'expert_qiu', text: '不能這樣說。大部分的患者不會傷害別人，診斷也不能告訴我們那天發生了什麼事。', next: 'N3.shen.010' },

  // ── 訊問被告 ──
  { id: 'N3.shen.010', fade: true, cam: 'cDefendant', step: '被告', date: '2027-06-10 14:00', stage: day(), who: 'defendant', text: '我在車上跟我太太講完電話，才進去。進去的時候，他們已經倒在地上了。', next: 'N3.shen.020' },
  { id: 'N3.shen.020', cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§288Ⅲ'], text: '你離開的時候，手機在口袋裡。為什麼沒有打 119？', next: 'N3.shen.030' },
  { id: 'N3.shen.030', cam: 'cDefendant', anim: { defendant: 'nervous' }, text: '他張開嘴，又閉上。冷氣的聲音變得很大。你在心裡數，數到二十。', next: 'N3.shen.040' },
  { id: 'N3.shen.040', cam: 'cDefendant', who: 'defendant', text: '……我怕。', next: 'N3.shen.050' },
  { id: 'N3.shen.050', cam: 'citizen6', stage: [{ hold: 'oath', who: 'citizen_6' }], who: 'citizen_6', law: ['國法§73Ⅱ'], text: '我想問被告。想那麼久才回答，是不是心虛？', next: 'N3.shen.060' },
  { id: 'N3.shen.060', cam: 'chief', stage: [{ hold: null, who: 'citizen_6' }], who: 'presiding', law: ['刑訴§156Ⅳ', '國法§73Ⅳ'], text: '這一題被告不用回答。不說話是他的權利，不能因為這樣就認為他有罪。', next: 'N3.shen.070' },
  { id: 'N3.shen.070', cam: 'c5View', law: ['國法§73Ⅱ', '國法§73Ⅳ'], text: '審判長看著你們。被告也看著你們。你可以問他一個問題。',
    choices: [
      { id: 'saw', text: '「你進去的時候，後門是開的還是關的？」', verdict: 'ok', law: ['國法§73Ⅱ'],
        why: '你問的是一件具體的事，而且和爭點有關。他怎麼回答，大家都可以拿其他的證據來對。', set: [set('talk', 'saw')], next: 'N3.shen.080' },
      { id: 'swear', text: '「你敢不敢發誓，人不是你殺的？」', verdict: 'flaw', law: ['國法§73Ⅳ', '刑訴§156Ⅳ'],
        why: '敢發誓不能證明他沒有做，不敢也不能證明他有做。這個問題聽起來很重，卻沒有增加任何證據。', set: [set('talk', 'swear')], next: 'N3.shen.090' },
      { id: 'her', text: '「你有沒有想過羅小姐？」', verdict: 'discretion', law: ['國法§73Ⅱ'],
        why: '這個問題和他有沒有做沒有關係，和要判多重可能有關係。要不要問，由你決定。', set: [set('talk', 'her')], next: 'N3.shen.100' },
      { id: 'mute', text: '不問。你怕聲音會發抖。', verdict: 'discretion', law: ['國法§73Ⅱ'],
        why: '發問是權利，不是義務。你也可以寫下來，請審判長幫你問。', set: [set('talk', 'mute')], next: 'N3.shen.110' },
    ] },
  { id: 'N3.shen.080', if: is('talk', 'saw'), cam: 'cDefendant', who: 'defendant', text: '……我沒有注意。那扇門的鎖本來就壞了，大家都知道。', next: 'N3.shen.090' },
  { id: 'N3.shen.090', if: is('talk', 'swear'), cam: 'chief', who: 'presiding', law: ['國法§73Ⅳ', '國法細則§237Ⅳ'], text: '被告不用發誓。我知道你很想確定，但是發誓不是證據。', next: 'N3.shen.100' },
  { id: 'N3.shen.100', if: is('talk', 'her'), cam: 'cDefendant', who: 'defendant', text: '……每天。我不敢看他。', next: 'N3.shen.110' },
  { id: 'N3.shen.110', if: is('talk', 'mute'), cam: 'nineRight', text: '沒有人再舉手。那個問題，你到法警帶他出去的時候才想好要怎麼問。', next: 'N3.shen.120' },
  { id: 'N3.shen.120', cam: 'c5Top', law: ['國法§9Ⅱ'], text: '他說的話，你想留下哪一句？', choices: note('shen', 'N3.shen.130', [['down', '他說進去的時候，他們已經倒在地上'], ['none', '他沒有打 119，拿走了帳冊'], ['fear', '安靜了二十秒，然後說「我怕」']]) },
  { id: 'N3.shen.130', cam: 'c5Top', stage: [{ write: '{f.n3.t.shen}' }], text: '你寫字的時候，感覺到他在看你。你沒有抬頭。', next: 'N3.man.010' },

  // ── 28 號 ──
  { id: 'N3.man.010', fade: true, scene: 'flower', cam: 'flower', step: '花店', date: '2027-06-10 18:20', stage: [{ clear: true }], text: '下班時間，你順路回花店幫忙收拾。才剛把水桶搬進來，門上的鈴鐺響了。', next: 'N3.man.020' },
  { id: 'N3.man.020', cam: 'fsBoss', stage: [{ put: 'candidate_28', seat: 'fsBoss' }], who: 'candidate_28', text: '欸，20 號！我每天都去旁聽，你現在坐前面了。我跟你說，那個人一定是凶手。', next: 'N3.man.030' },
  { id: 'N3.man.030', cam: 'fsBoss', who: 'candidate_28', law: ['國法§41Ⅰ', '國法§41Ⅱ'], text: '我查到很多東西，法庭上都沒有講。你們裡面怎麼說？不會放他走吧？',
    choices: [
      { id: 'stop', text: '「請你不要跟我說這個。我明天會告訴法院。」', verdict: 'ok', law: ['國法§41Ⅰ', '國法細則§182①'],
        why: '想影響審判的人，不能來找國民法官。你不用跟他爭對錯，請他停下來，再告訴法院。', set: [set('man', 'stop'), set('told', 'yes')], next: 'N3.man.040' },
      { id: 'hear', text: '讓他說完。你聽就好，不要回答。', verdict: 'flaw', law: ['國法§41Ⅰ', '國法細則§182③'],
        why: '你沒有答應他什麼，但是他說的話已經進到你的耳朵裡了。辯護人不知道，也沒有機會反駁。', set: [set('man', 'hear')], next: 'N3.man.050' },
      { id: 'tell', text: '「大家都覺得怪怪的，只是還沒有決定。」', verdict: 'flaw', law: ['國法§9Ⅲ', '國法§41Ⅱ'],
        why: '你只說了一句，他就知道裡面的人在想什麼。明天，這句話可能就在網路上。', set: [set('man', 'tell')], next: 'N3.man.060' },
    ] },
  { id: 'N3.man.040', if: is('man', 'stop'), cam: 'fsBoss', who: 'candidate_28', text: '……我是好意耶。好啦好啦，當我沒來過。', next: 'N3.sort.010' },
  { id: 'N3.man.050', if: is('man', 'hear'), cam: 'fsBoss', text: '他說了十分鐘。說完，你分不出哪些是他看到的，哪些是他聽來的。', next: 'N3.sort.010' },
  { id: 'N3.man.060', if: is('man', 'tell'), cam: 'fsBoss', who: 'candidate_28', text: '還沒有決定？所以真的有人不相信？是幾號？', next: 'N3.sort.010' },

  // ── 晚上整理筆記 ──
  { id: 'N3.sort.010', fade: true, scene: 'myRoom', cam: 'myWindow', light: 'night', step: '睡不著', date: '2027-06-10 23:40', stage: [{ clear: true }], text: '明天就要辯論了。筆記本留在法院，可是你寫過的四句話，每一句都還記得。', next: 'N3.sort.020' },
  { id: 'N3.sort.020', cam: 'myWindow', law: ['刑訴§154Ⅱ'], text: '哪一句，你最相信？', choices: mine('trust', '相信哪一項證據，由你自己判斷。重要的是，你說得出為什麼。', 'N3.sort.030') },
  { id: 'N3.sort.030', cam: 'myWindow', law: ['刑訴§154Ⅱ'], text: '那麼，哪一句你最不確定？', choices: mine('doubt', '知道自己不確定什麼，和知道自己相信什麼一樣重要。明天可以拿出來問大家。', 'N3.sort.040') },
  { id: 'N3.sort.040', cam: 'myWindow', text: '對面大樓的燈一盞一盞關掉。你想，其他八個人是不是也還醒著。', next: 'N3.told.010' },

  // ── 6/11 辯論 ──
  { id: 'N3.told.010', fade: true, scene: 'briefing', cam: 'mtView', light: 'day', step: '最後一天', date: '2027-06-11 08:35', stage: table, next: 'N3.told.020' },
  { id: 'N3.told.020', if: is('man', 'stop'), cam: 'mtChief', who: 'presiding_plain', law: ['國法§41Ⅰ', '國法§42'], text: '28 號的事，謝謝你告訴我。我會通知雙方。這幾天，需要有人陪你去坐車嗎？', next: 'N3.told.030' },
  { id: 'N3.told.030', if: no(is('man', 'stop')), cam: 'mtChief', who: 'presiding_plain', law: ['國法§41Ⅰ', '國法§42'], text: '今天是最後一天。這幾天，有沒有人來找你們說案子的事？', next: 'N3.argue.010',
    choices: [
      { id: 'yes', text: '說出昨天 28 號來花店，還有自己說了什麼、聽到什麼。', verdict: 'ok', law: ['國法§41Ⅰ', '國法§42'],
        why: '晚了一個晚上，還來得及。法院可以保護你，也可以讓雙方知道發生過什麼事。', set: [set('told', 'yes')], next: 'N3.told.040' },
      { id: 'no', text: '「沒有。」反正沒有影響到你。', verdict: 'flaw', law: ['國法§9Ⅱ', '國法§41Ⅰ'],
        why: '有沒有影響，自己常常感覺不到。所以才要說出來，讓別人幫忙看。', set: [set('told', 'no')], next: 'N3.told.050' },
    ] },
  { id: 'N3.told.040', if: is('told', 'yes'), cam: 'mtChief', who: 'presiding_plain', law: ['國法§46'], text: '他說的都不是證據，請你放到一邊。我會通知雙方，也會請他不要再去找你。', next: 'N3.argue.010' },
  { id: 'N3.told.050', if: is('told', 'no'), cam: 'mtView', text: '審判長點點頭，在紙上打了一個勾。你盯著那個勾看了很久。', next: 'N3.argue.010' },

  { id: 'N3.argue.010', fade: true, scene: 'courtCitizen', cam: 'cProsecutor', step: '辯論', date: '2027-06-11 09:00', stage: day({ write: '{f.n3.t.trust}' }), who: 'prosecutor', law: ['國法§79Ⅰ'], text: '監視器拍到他的車，帳冊是他拿走的。隔天，他還要證人說沒聽到吵架。', next: 'N3.argue.020' },
  { id: 'N3.argue.020', cam: 'cProsecutor', who: 'prosecutor', law: ['國法細則§188Ⅱ'], text: '請各位閉上眼睛想一想。如果躺在那裡的，是你自己的爸爸媽媽呢？',
    choices: [
      { id: 'open', text: '不閉眼。低頭看筆記本上的那幾句話。', verdict: 'ok', law: ['國法§9Ⅰ', '國法細則§188Ⅱ'],
        why: '難過是真的，但是現在要回答的是「是不是他做的」。這個問題，只有證據能回答。', set: [set('eyes', 'open')], next: 'N3.argue.030' },
      { id: 'close', text: '閉上眼睛。你看到了媽媽的臉。', verdict: 'discretion', law: ['國法細則§188Ⅱ'],
        why: '會這樣想很自然，制止是審判長的工作。之後要記得把這個畫面，和證據分開。', set: [set('eyes', 'close')], next: 'N3.argue.030' },
    ] },
  { id: 'N3.argue.030', cam: 'chief', stage: [{ gavel: 1 }], who: 'presiding', law: ['國法§46', '國法細則§188Ⅱ'], text: '檢察官，請針對證據辯論。各位，請只依照證據來判斷。', next: 'N3.argue.040' },
  { id: 'N3.argue.040', cam: 'cDefender', who: 'defender', law: ['國法§79Ⅰ'], text: '沒有人看到他動手。後門誰都推得開，高啟仁那天晚上也在後巷。', next: 'N3.argue.050' },
  { id: 'N3.argue.050', cam: 'cDefender', who: 'defender', law: ['刑訴§154Ⅱ', '國法細則§255Ⅰ'], text: '我不是請各位相信他。我是請各位想一想，還有沒有合理的懷疑。', next: 'N3.argue.060' },
  { id: 'N3.argue.060', cam: 'c5View', text: '兩邊說完，你都點了頭。你發現自己坐在這裡，不是要選誰說得比較好。', next: 'N3.fam.010' },

  { id: 'N3.fam.010', cam: 'cVictim', step: '羅以恩', stage: [{ hold: 'paper', who: 'daughter' }], who: 'daughter', law: ['國法§79Ⅱ'], text: '我媽媽每天都會幫我留一碗湯。那天晚上，湯還放在電鍋裡。', next: 'N3.fam.020' },
  { id: 'N3.fam.020', cam: 'cVictim', who: 'daughter', text: '我不知道是不是他。我只希望判決寫清楚，那天晚上發生過什麼。', next: 'N3.fam.030' },
  { id: 'N3.fam.030', cam: 'cVictim', who: 'daughter', text: '我爸爸叫羅永峻，我媽媽叫何素雲。請大家記得他們的名字。', next: 'N3.fam.040' },
  { id: 'N3.fam.040', cam: 'nineRight', stage: [{ hold: null, who: 'daughter' }], text: '對面，4 號拿出手帕。6 號看著天花板，一直眨眼睛。', next: 'N3.pen.010' },
  { id: 'N3.pen.010', if: is('ask', 'death'), cam: 'cProsecutor', step: '求刑', who: 'prosecutor', law: ['國法§79Ⅱ', '刑法§271Ⅰ'], text: '兩條生命，早有準備，事後還想掩蓋。檢察官請求判處死刑。', next: 'N3.pen.020' },
  { id: 'N3.pen.020', if: is('ask', 'death'), cam: 'c5View', text: '沒有人動。那兩個字，好像還停在空中。你忽然不知道手要放在哪裡。', next: 'N3.pen.030' },
  { id: 'N3.pen.030', if: is('ask', 'life'), cam: 'cProsecutor', step: '求刑', who: 'prosecutor', law: ['國法§79Ⅱ', '刑法§271Ⅰ'], text: '兩條生命，事後還想掩蓋。檢察官請求判處無期徒刑。', next: 'N3.pen.040' },
  { id: 'N3.pen.040', cam: 'cDefender', who: 'defender', law: ['國法§79Ⅱ'], text: '他沒有殺人，我們請求判無罪。如果各位認為有罪，也請記得他沒有前科。', next: 'N3.last.010' },
  { id: 'N3.last.010', cam: 'chief', step: '最後陳述', who: 'presiding', law: ['刑訴§290'], text: '辯論終結以前，被告還有沒有最後要說的話？', next: 'N3.last.020' },
  { id: 'N3.last.020', cam: 'cDefendant', who: 'defendant', text: '我拿了公司的錢，是我不對。可是，我沒有殺人。……對不起，以恩。', next: 'N3.last.030' },
  { id: 'N3.last.030', cam: 'cVictim', text: '羅以恩沒有看沈柏舟，一直看著你們。', next: 'N3.last.040' },
  { id: 'N3.last.040', cam: 'chief', who: 'presiding', law: ['國法§81'], text: '辯論終結。國民法官法庭退庭評議。', next: 'N3.last.050' },
  { id: 'N3.last.050', cam: 'c5Top', text: '你闔上筆記本，站起來。腿有一點麻。四天前，你還坐在第三排，胸前貼著「20」。', next: 'END' },
];

const ME: Doc['for'] = ['reserve_1'];
const line = (key: string, pre = ''): { if: Cond; text: string } => ({ if: { flag: `f.n3.t.${key}` }, text: `${pre}{f.n3.t.${key}}` });
export const docs: Doc[] = [
  ...before,
  { id: 'n3.notes', title: '你的筆記：第三天', for: ME, if: { flag: 'f.n3.t.fang' }, body: [line('fang'), line('shen'), line('trust', '最相信的：'), line('doubt', '最不確定的：')] },
];
