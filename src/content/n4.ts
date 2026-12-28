// 國民法官線　第四章：九分之一。玩家坐 5 號，2027 年 6 月 11 日評議，到判決確定以後。最後一章，走到結局頁。
// 八個人的意見由 verdict.ts 的 nineN 算（CASE C41）。玩家說的話會讓 1、2、4 號改變看法，玩家的一票真的算進去。
// 有罪、無罪、判多重都是裁量，沒有對錯；評價只看有沒有照規則討論、有沒有守住秘密。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C41。
//
// 旗標（f.n4）：
//   slip 'wrong' | 'fit' | 'miss'   紙條寫什麼        say.{two,one,four} 'doubt' | 'sure' | 'gut' | 'web' | 'police' | 'hear'   三次發言
//   sway.{1,2,4} 'doubt' | 'sure'   誰被說動           push 'hold' | 'give' | 'fight'   6 號的壓力
//   my.{luo,he,death,penLuo,penHe,total}  投票         dead、judges、short  死刑表決的結果      look 'shen' | 'yi' | 'down'   宣判時看誰
//   home 'feel' | 'vote' | 'mute'   阿蘭姐問           press 'no' | 'hint' | 'later'   記者問              yi 'wrap' | 'name' | 'sorry'   羅以恩來買花
import type { Chapter, Choice, Cond, Doc, Effect, Ending, Node, StageCue } from '../engine/types';
import { silent } from './deck.ts';
import { ending as j5ending } from './j5.ts';
import { chapter as n3, docs as before, NOTES, type Topic } from './n3.ts';
import { nine, room } from './people.ts';

const set = (path: string, value: unknown): Effect => ({ set: ['f.n4.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.n4.' + path, value] });
const f = (path: string, value: unknown): Cond => ({ eq: ['f.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...all: Cond[]): Cond => ({ all });
const any = (...any: Cond[]): Cond => ({ any });
const luo: Cond = { eq: ['verdict.luo', 'murder'] }, he: Cond = { eq: ['verdict.he', 'murder'] };
const found = any(luo, he), dead = is('dead', true);
const T = (t: 'A' | 'B' | 'C'): Cond => ({ eq: ['truth', t] });

export const chapter: Chapter = {
  id: 'N4', title: '第四章　九分之一', order: 4, line: 'juror', after: 'N3', me: 'reserve_1', ending: true,
  brief: '門關上了。九個人要一起決定，他有沒有罪。你有一票。',
  start: 'N4.open.010', date: '2027-06-11 15:50', audience: 0, cast: {},
  titles: { ...n3.titles, daughter: '訴訟參與人' },
  init: [...n3.init!, ...['E1', 'E2', 'E3', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: [`ev.${e}.investigated`, true] })), { set: ['f.n3', { web: 'none', term: 'ask', talk: 'saw', man: 'stop', told: 'yes', eyes: 'open', fang: 'when', shen: 'down', trust: 'gao', doubt: 'car',
    t: { fang: '死亡時間：九點半到十一點半，不能再縮小', shen: '他說進去的時候，他們已經倒在地上', trust: NOTES.gao[0]![1], doubt: NOTES.car[0]![1] } }] }, { run: 'askN' }],
};

const table = (...more: StageCue[]): StageCue[] => [...room({ reserve_1: null, citizen_5: null }), { put: 'presiding_plain', seat: 'meetChief' }, ...more];
const shop: StageCue[] = [{ clear: true }];

// ── 三次發言：拿出自己的筆記，說它讓你更確定，還是更不確定 ──
/** 每一句筆記支持哪一邊。時間那兩句，兩邊都說得通 */
const HELPS: Record<Topic, Record<string, 'doubt' | 'sure' | 'both'>> = {
  car: { time: 'both', money: 'sure', dna: 'doubt' }, ruan: { words: 'sure', hush: 'sure', gao: 'doubt' }, cai: { time: 'both', coat: 'sure', face: 'doubt' }, gao: { turn: 'doubt', bike: 'doubt', out: 'sure', turn2: 'doubt', out2: 'sure' },
};
interface Talk { at: string; key: 'two' | 'one' | 'four'; juror: 1 | 2 | 4; topic: Topic; gut: string; extra?: Choice; next: string }
const helps = ({ topic }: Talk, way: 'doubt' | 'sure'): Cond => any(...Object.entries(HELPS[topic]).filter(([, v]) => v === way || v === 'both').map(([id]) => f(`n2.${topic}`, id)));
function talk(t: Talk): Choice[] {
  const say = (way: 'doubt' | 'sure', tail: string): Choice[] => NOTES[t.topic].map(([id, line]) => ({ id: `${way}_${id}`, if: f(`n2.${t.topic}`, id), text: `唸筆記「${line}」${tail}`, verdict: 'discretion', law: ['國法§82Ⅵ', '國法細則§244Ⅰ'],
    why: '你說的是法庭上聽到的證據，也說了你怎麼看它。別人可以同意，也可以不同意。', set: [set(`say.${t.key}`, way), ...(HELPS[t.topic][id] === way || HELPS[t.topic][id] === 'both' ? [set(`sway.${t.juror}`, way)] : [])], next: `${t.at}.020` }));
  return [...say('doubt', '，所以不確定'), ...say('sure', '，所以是他'),
    { id: 'gut', ...(t.extra && { if: no(t.extra.if!) }), text: t.gut, verdict: 'flaw', law: ['刑訴§154Ⅱ', '國法細則§245Ⅱ④'], why: '這是感覺，不是證據。別人沒有辦法檢查，也沒有辦法反駁。', set: [set(`say.${t.key}`, 'gut')], next: `${t.at}.020` },
    ...(t.extra ? [t.extra] : []),
    { id: 'hear', text: '先聽別人說，這一題你還沒有想好。', verdict: 'discretion', law: ['國法細則§244Ⅱ', '國法§82Ⅵ'], why: '還沒有想好，不用勉強。最後表決以前，你還是要說出自己的意見。', set: [set(`say.${t.key}`, 'hear')], next: `${t.at}.020` }];
}
const TWO: Talk = { at: 'N4.two', key: 'two', juror: 2, topic: 'ruan', gut: '「看他的眼神就知道，他在說謊。」', next: 'N4.one.010',
  extra: { id: 'police', if: f('n2.slip', 'write'), text: '唸出第一頁：「他在警察局承認過。」', verdict: 'flaw', law: ['國法§46', '國法§69Ⅰ'], why: '那句話不能當證據，第一天就說過了。寫下來以後，你記得內容，忘了它不能用。', set: [set('say.two', 'police')], next: 'N4.two.020' } };
const ONE: Talk = { at: 'N4.one', key: 'one', juror: 1, topic: 'cai', gut: '「正常人半夜不會去工廠，一定有問題。」', next: 'N4.four.010' };
const FOUR: Talk = { at: 'N4.four', key: 'four', juror: 4, topic: 'gao', gut: '「高先生看起來就不像好人。」', next: 'N4.push.010',
  extra: { id: 'web', if: f('n2.web', 'look'), text: '「網路上說，被告以前就打過人。」', verdict: 'illegal', err: 'ERR_OUTSIDE', law: ['國法§9Ⅰ', '國法細則§182③'], why: '這句話沒有在法庭上出現過，被告不知道你聽過，也就沒有機會說明。', set: [set('say.four', 'web')], next: 'N4.four.020' } };
/** 說完以後，那個人的反應：被說動、沒有被說動 */
const react = (t: Talk, cam: 'meet1' | 'meet2' | 'meet4', lines: { doubt: string; notDoubt: string; sure: string; notSure: string }): Node[] => {
  const who = `citizen_${t.juror}` as const, way = (w: string) => is(`say.${t.key}`, w), n = (i: number) => `${t.at}.0${i}`;
  return [
    { id: n(20), if: both(way('doubt'), helps(t, 'doubt')), cam, who, text: lines.doubt, next: n(30) }, { id: n(30), if: both(way('doubt'), no(helps(t, 'doubt'))), cam, who, text: lines.notDoubt, next: n(40) },
    { id: n(40), if: both(way('sure'), helps(t, 'sure')), cam, who, text: lines.sure, next: n(50) }, { id: n(50), if: both(way('sure'), no(helps(t, 'sure'))), cam, who, text: lines.notSure, next: n(60) },
  ];
};

const crimes = (id: 'luo' | 'he', next: string): Choice[] => ([['murder', '有罪。證據已經讓你沒有合理的懷疑。'], ['none', '無罪。你還有合理的懷疑。']] as const).map(([c, text]) => ({ id: c, text, verdict: 'discretion', law: ['國法§83Ⅰ', '刑訴§154Ⅱ'],
  why: '有罪或無罪，由你依照證據判斷，沒有標準答案。', set: [set(`my.${id}`, c)], next }));
const pens = ([['life', '無期徒刑'], [15, '有期徒刑十五年'], [12, '有期徒刑十二年'], [10, '有期徒刑十年']] as const).map(([p, text]): Choice => ({ id: `p${p}`, text, verdict: 'discretion', law: ['刑法§57', '國法§83Ⅲ'],
  why: '刑度在法律規定的範圍裡，由每個人依照情節判斷。投無罪的人，這一題也要表示意見。', set: [set('my.penLuo', p), set('my.penHe', p)], next: 'N4.pen.050' }));
const sums = ([[30, '三十年'], [28, '二十八年'], [24, '二十四年'], [20, '二十年']] as const).map(([p, text]): Choice => ({ id: `y${p}`, text, verdict: 'discretion', law: ['刑法§51⑤', '國法§83Ⅲ'], why: '最少十五年，最多三十年。要執行多久，由每個人判斷。', set: [set('my.total', p)], next: 'N4.sum.030' }));

export const nodes: Node[] = [
  // ── 6/11 評議 ──
  { id: 'N4.open.010', scene: 'briefing', cam: 'mtView', light: 'day', step: '評議', date: '2027-06-11 15:50', stage: table({ lay: 'notebook', at: 'table' }, { write: null }), set: [{ set: ['role', 'juror'] }, { run: 'trialN' }], law: ['國法§82Ⅱ', '國法§82Ⅷ'], text: '會議室的門關上了。九個人圍著桌子。備位 2 號坐在旁邊，只能聽，不能說。', next: 'N4.open.020' },
  { id: 'N4.open.020', cam: 'mtChief', who: 'presiding_plain', law: ['國法§82Ⅲ', '國法細則§243Ⅰ'], text: '要證明的是檢察官，不是被告。先談他有沒有做，再談別的。由各位先說，我們三個最後說。', next: 'N4.open.030' },
  { id: 'N4.open.030', cam: 'meet1', who: 'citizen_1', text: '我……沒有意見。你們決定就好。', next: 'N4.open.040' },
  { id: 'N4.open.040', cam: 'mtChief', stage: [{ lay: 'slips', at: 'table' }], who: 'presiding_plain', law: ['國法細則§247Ⅰ④'], text: '不急。一個人一張紙條，不用寫名字。現在心裡想什麼，就寫什麼。', next: 'N4.open.050' },
  { id: 'N4.open.050', cam: 'tableTop', law: ['國法細則§247Ⅰ④', '國法細則§244Ⅰ'], text: '紙條很小，只夠寫一句話。',
    choices: [
      { id: 'wrong', text: '「如果判錯了，怎麼辦？」', verdict: 'discretion', law: ['國法細則§247Ⅰ④'], why: '寫什麼都可以。這是坐在這裡的人，最怕的一件事。', set: [set('slip', 'wrong')], next: 'N4.open.060' },
      { id: 'fit', text: '「我只是賣花的，我有資格決定嗎？」', verdict: 'discretion', law: ['國法細則§247Ⅰ④'], why: '寫什麼都可以。法律找你來，就是因為你不是法官。', set: [set('slip', 'fit')], next: 'N4.open.060' },
      { id: 'miss', text: '「我覺得我們漏了什麼，可是說不出來。」', verdict: 'discretion', law: ['國法細則§247Ⅰ④'], why: '寫什麼都可以。說不出來的地方，正好可以請大家一起找。', set: [set('slip', 'miss')], next: 'N4.open.060' },
    ] },
  { id: 'N4.open.060', if: is('slip', 'wrong'), cam: 'tableTop', text: '審判長打開第一張：「如果判錯了，怎麼辦？」第二張也是。兩張的字跡不一樣。', next: 'N4.open.070' },
  { id: 'N4.open.070', if: no(is('slip', 'wrong')), cam: 'tableTop', text: '審判長打開第一張：「如果判錯了，怎麼辦？」那不是你寫的。可是你也想問。', next: 'N4.open.080' },
  { id: 'N4.open.080', cam: 'meetJudgeA', who: 'judge_a_plain', law: ['國法細則§255Ⅰ'], text: '我當法官二十幾年，每一件都這樣問自己。只要還有合理的懷疑，就不能判有罪。', next: 'N4.open.090' },
  { id: 'N4.open.090', cam: 'meet1', stage: [{ lay: 'notebook', at: 'table' }, ...(['n2.t.car', 'n2.t.ruan', 'n2.t.cai', 'n2.t.gao'].map((k): StageCue => ({ write: `{f.${k}}` })))], who: 'citizen_1', text: '那張是我寫的。……好，我也說說看。', next: 'N4.two.010' },

  // 2 號
  { id: 'N4.two.010', cam: 'meet2', step: '輪流說', who: 'citizen_2', text: '看到人倒在那裡，怎麼會不叫救護車？還叫人家說沒聽到吵架。我想不通。', next: 'N4.two.015' },
  { id: 'N4.two.015', cam: 'tableTop', law: ['國法§82Ⅵ', '國法細則§244Ⅰ'], text: '你翻開筆記本，找到阮氏秋的那一頁。', choices: talk(TWO) },
  ...react(TWO, 'meet2', { doubt: '對喔，高先生也來罵過，門又推一下就開。那我不能只怪他一個。', notDoubt: '可是你寫的，明明就是他在跟人家吵架、叫人家不要說啊。', sure: '對嘛。一件一件湊起來，還是他。', notSure: '你唸的這句，講的是高先生耶。' }),
  { id: 'N4.two.060', if: is('say.two', 'gut'), cam: 'meet3', who: 'citizen_3', law: ['國法細則§245Ⅱ④'], text: '我也想過他的眼神。可是眼神沒有辦法列進表格，我列了三次都列不進去。', next: 'N4.two.070' },
  { id: 'N4.two.070', if: is('say.two', 'police'), cam: 'mtChief', who: 'presiding_plain', law: ['國法§46', '國法§69Ⅰ'], text: '這一句請大家不要用。它不是證據，第一天我們就說好了。……沒關係，請劃掉。', next: 'N4.two.080' },
  { id: 'N4.two.080', if: is('say.two', 'hear'), cam: 'meet2', text: '2 號等了一下，看你沒有要說，自己點了點頭。他的想法沒有變。', next: 'N4.one.010' },

  // 1 號
  { id: 'N4.one.010', cam: 'meet1', who: 'citizen_1', text: '蔡老闆說十點出頭聽到聲音，十點四十看到人走出來。時間都對得上，不是嗎？', next: 'N4.one.015' },
  { id: 'N4.one.015', cam: 'tableTop', law: ['國法§82Ⅵ', '國法細則§244Ⅰ'], text: '你翻到蔡萬壽的那一頁。', choices: talk(ONE) },
  ...react(ONE, 'meet1', { doubt: '嗯……他也沒說看到是誰。那我不敢說一定是他。', notDoubt: '可是有人看到穿那種外套的走出來，不是嗎？我還是覺得對得上。', sure: '對，我也是這樣想。那……應該就是他了。', notSure: '可是你寫的是，他沒有看到臉啊。' }),
  { id: 'N4.one.060', if: is('say.one', 'gut'), cam: 'meet3', who: 'citizen_3', law: ['國法細則§245Ⅱ④'], text: '我半夜也常常在公司啊。這樣說的話，我也有問題了。', next: 'N4.one.070' },
  { id: 'N4.one.070', if: is('say.one', 'hear'), cam: 'meet1', text: '1 號看看你，又看看審判長。沒有人回答他，他小聲說：「那我先這樣想。」', next: 'N4.four.010' },

  // 4 號
  { id: 'N4.four.010', cam: 'meet4', who: 'citizen_4', text: '那位高先生，那天晚上也在後巷。這件事我一直放不下，可是又不知道能說明什麼。', next: 'N4.four.015' },
  { id: 'N4.four.015', cam: 'tableTop', law: ['國法§82Ⅵ', '國法細則§244Ⅰ'], text: '高啟仁。你翻到最後那一句。', choices: talk(FOUR) },
  ...react(FOUR, 'meet4', { doubt: '我也是卡在這裡。沒有人解釋給我聽，我就沒辦法說「確定」。', notDoubt: '可是你寫的是，沒有人看到他進去。這樣是不是我想太多了？', sure: '沒有人看到他進去……好。那我把這件事放下。', notSure: '可是他那樣吞吞吐吐的，我反而更不放心。' }),
  { id: 'N4.four.060', if: is('say.four', 'gut'), cam: 'meet3', who: 'citizen_3', law: ['國法細則§245Ⅱ④'], text: '看起來像不像壞人，這個對被告也不公平。很多人也說被告看起來像。', next: 'N4.four.070' },
  { id: 'N4.four.070', if: is('say.four', 'web'), cam: 'meetJudgeB', who: 'judge_b_plain', law: ['國法§9Ⅰ', '國法細則§182③'], text: '等一下。這句話法庭上沒有人說過。請大家當作沒有聽到，也請你不要再提。', next: 'N4.four.080' },
  { id: 'N4.four.080', if: is('say.four', 'web'), cam: 'mtView', text: '沒有人說話。你知道，沒有人能真的當作沒聽到。', next: 'N4.four.090' },
  { id: 'N4.four.090', if: is('say.four', 'hear'), cam: 'meet4', text: '4 號等了一會兒，把手上的筆放下。', next: 'N4.push.010' },

  // ── 6 號 ──
  { id: 'N4.push.010', fade: true, cam: 'meet6', step: '還沒決定', date: '2027-06-11 17:20', stage: table({ lay: 'notebook', at: 'table' }), who: 'citizen_6', text: '都講一個半小時了，再講也一樣。5 號，你就跟大家投一樣的，我們就可以回家了。', next: 'N4.push.020' },
  { id: 'N4.push.020', cam: 'meet6', law: ['國法§9Ⅰ', '國法細則§244Ⅰ'], text: '他不是在凶你，他只是很累。大家都很累。',
    choices: [
      { id: 'hold', text: '「我還沒有決定。可以再看一次那天晚上的時間嗎？」', verdict: 'ok', law: ['國法細則§251Ⅰ', '國法細則§244Ⅱ'],
        why: '可以請審判長再放一次證據。想清楚再決定，不是在拖時間。', set: [set('push', 'hold')], next: 'N4.push.030' },
      { id: 'give', text: '「好，那我跟大家一樣。」', verdict: 'flaw', law: ['國法§9Ⅰ', '國法細則§244Ⅰ'],
        why: '九個人一起決定，不是一個人決定、八個人跟著。你的一票，要是你自己想出來的。', set: [set('push', 'give')], next: 'N4.push.040' },
      { id: 'fight', text: '「你從第一天就認定是他，根本沒有在聽！」', verdict: 'flaw', law: ['國法細則§246Ⅰ'],
        why: '你說的也許是真的，但是這樣說，他只會更不想聽。要討論的是證據，不是他這個人。', set: [set('push', 'fight')], next: 'N4.push.050' },
    ] },
  { id: 'N4.push.030', if: is('push', 'hold'), cam: 'wall', stage: [{ screen: 'calls' }], law: ['國法細則§251Ⅰ'], text: '審判長把時間表放到牆上。九個人都轉過頭去看，6 號也是。', next: 'N4.push.040' },
  { id: 'N4.push.040', if: is('push', 'give'), cam: 'meetJudgeB', who: 'judge_b_plain', law: ['國法§9Ⅰ'], text: '不用急著跟別人一樣。真的要一樣，就不用找九個人來了。', next: 'N4.push.050' },
  { id: 'N4.push.050', if: is('push', 'fight'), cam: 'mtChief', who: 'presiding_plain', law: ['國法細則§246Ⅰ'], text: '我們談證據，不談人。休息五分鐘，喝點水，再回來。', next: 'N4.push.060' },
  { id: 'N4.push.060', cam: 'meet6', stage: [{ screen: null }], who: 'citizen_6', text: '……對不起，我口氣不好。我只是一直想到那碗湯。', next: 'N4.view.010' },

  // ── 說結論 ──
  { id: 'N4.view.010', cam: 'tableTop', step: '輪到你', law: ['國法§82Ⅵ'], text: '輪到你了。你先說你最相信的：「{f.n3.t.trust}」。', next: 'N4.view.020' },
  { id: 'N4.view.020', cam: 'tableTop', law: ['國法§82Ⅵ'], text: '再說你最不確定的：「{f.n3.t.doubt}」。', next: 'N4.view.030' },
  { id: 'N4.view.030', cam: 'mtView', text: '你的聲音有一點抖。可是每一個人都在聽，沒有人打斷你。', next: 'N4.view.040' },
  { id: 'N4.view.040', cam: 'meetJudgeB', who: 'judge_b_plain', law: ['國法§82Ⅵ'], text: '我認為證據夠了。他在場、他拿走帳冊、他叫證人說謊。分開看有理由，放在一起沒有。', next: 'N4.view.050' },
  { id: 'N4.view.050', if: f('j5.zhuang', 'guilty'), cam: 'meetJudgeA', who: 'judge_a_plain', text: '我想了很久，找不到另一個說得通的故事。我認為有罪。', next: 'N4.view.060' },
  { id: 'N4.view.060', if: f('j5.zhuang', 'not'), cam: 'meetJudgeA', who: 'judge_a_plain', text: '後門開著，後巷有另一個人。這個疑點沒有解開，我認為不能判有罪。', next: 'N4.view.070' },
  { id: 'N4.view.070', if: f('j5.chief', 'guilty'), cam: 'mtChief', who: 'presiding_plain', text: '我最後說。我認為證據足夠。但是我只有一票，和各位一樣。', next: 'N4.view.080' },
  { id: 'N4.view.080', if: f('j5.chief', 'not'), cam: 'mtChief', who: 'presiding_plain', text: '我最後說。我還有懷疑。但是我只有一票，和各位一樣。', next: 'N4.vote.010' },

  // ── 表決 ──
  { id: 'N4.vote.010', cam: 'mtChief', step: '表決', stage: [{ lay: 'opinionPaper', at: 'table' }], who: 'presiding_plain', law: ['國法§83Ⅰ', '國法細則§261'], text: '有罪要六票，法官和國民法官都要有人同意。兩位被害人，分開表決。', next: 'N4.vote.020' },
  { id: 'N4.vote.020', cam: 'tableTop', law: ['國法§83Ⅰ', '國法細則§285Ⅰ'], text: '評議意見單。下面印著「國民法官 5」。羅永峻的部分，你投哪一種？', choices: crimes('luo', 'N4.vote.030') },
  { id: 'N4.vote.030', cam: 'meetJudgeB', who: 'judge_b_plain', text: '何素雲只有一處傷，不過也在頭部。他的部分要另外看。', next: 'N4.vote.040' },
  { id: 'N4.vote.040', cam: 'tableTop', law: ['國法§83Ⅰ', '國法細則§285Ⅰ'], text: '你的筆停在第二格上面。何素雲的部分，你投哪一種？', choices: crimes('he', 'N4.vote.050') },
  { id: 'N4.vote.050', cam: 'mtView', text: '九張單子收回去了。沒有人說話。你聽得到牆上時鐘的聲音。', next: 'N4.vote.060' },
  { id: 'N4.vote.060', cam: 'mtView', set: [{ run: 'crime.luo' }], board: 'luo', law: ['國法§83Ⅰ'], text: '{f.j5.say.luo}', next: 'N4.vote.070' },
  { id: 'N4.vote.070', cam: 'mtView', set: [{ run: 'crime.he' }, { run: 'dayN' }], board: 'he', law: ['國法§83Ⅰ'], text: '{f.j5.say.he}', next: 'N4.vote.080' },
  { id: 'N4.vote.080', if: f('j5.minor', true), cam: 'mtView', law: ['國法§83Ⅰ', '國法§82Ⅶ'], text: '結果和你投的不一樣。你一個字都沒有寫錯，可是決定的是九個人。', next: 'N4.vote.090' },
  { id: 'N4.vote.090', cam: 'mtView', stage: [{ lay: null, at: 'table' }], branch: [{ if: no(found), to: 'N4.free.010' }], next: 'N4.pen.010' },

  // ── 無罪 ──
  { id: 'N4.free.010', cam: 'meet1', step: '無罪', set: [{ run: 'sealN' }], who: 'citizen_1', text: '所以他沒有罪。那羅小姐怎麼辦？', next: 'N4.free.020' },
  { id: 'N4.free.020', cam: 'meetJudgeB', who: 'judge_b_plain', law: ['刑訴§301Ⅰ', '刑訴§154Ⅱ'], text: '我們沒有說他沒做，是證據還不夠。這句話，等一下審判長會好好說給羅小姐聽。', next: 'N4.free.030' },
  { id: 'N4.free.030', cam: 'meet6', text: '6 號把杯子裡的水喝完，沒有說話。過了一會兒，他幫大家把杯子收了起來。', next: 'N4.say.010' },

  // ── 6/14 判多重 ──
  { id: 'N4.pen.010', fade: true, cam: 'mtView', step: '判多重', date: '2027-06-14 09:00', stage: table(), law: ['國法§84', '國法§82Ⅶ'], text: '星期一早上。過了一個週末，每個人看起來都老了一點。今天要決定判多重。', next: 'N4.pen.020' },
  { id: 'N4.pen.020', cam: 'wall', stage: [{ screen: 'terms' }], who: 'presiding_plain', voice: true, law: ['國法細則§263Ⅰ', '刑法§271Ⅰ'], text: '殺人罪，一罪可以判死刑、無期徒刑，或十年以上有期徒刑。', next: 'N4.pen.030' },
  { id: 'N4.pen.030', cam: 'meet6', stage: [{ screen: null }], who: 'citizen_6', text: '兩個人就這樣沒了，羅小姐才二十四歲。我覺得要判很重。', next: 'N4.pen.035' },
  { id: 'N4.pen.035', cam: 'meet4', who: 'citizen_4', text: '我想到他太太。他沒有前科，也不是天生的壞人。', branch: [{ if: f('n3.ask', 'death'), to: 'N4.death.010' }], next: 'N4.pen.040' },
  { id: 'N4.death.010', cam: 'mtChief', step: '死刑', who: 'presiding_plain', law: ['國法細則§274Ⅱ', '憲判8'], text: '檢察官求處死刑，要單獨表決。只有情節最嚴重的犯罪，程序也都做到了，才可以。', next: 'N4.death.020' },
  { id: 'N4.death.020', cam: 'mtChief', who: 'presiding_plain', law: ['國法§83Ⅲ', '憲判8'], text: '三位法官要全部同意，而且一共要六票。判下去，錯了就不能重來。請慢慢想。', next: 'N4.death.030' },
  { id: 'N4.death.030', cam: 'tableTop', stage: [{ lay: 'deathPaper', at: 'table' }], law: ['國法細則§274Ⅰ', '憲判8'], text: '又是一張單子。這一次，你看了自己的代號很久。同不同意判死刑？',
    choices: [
      { id: 'yes', text: '同意。', verdict: 'discretion', law: ['國法§83Ⅲ', '憲判8'], why: '同意或不同意，由你自己判斷，沒有標準答案。', set: [set('my.death', true)], next: 'N4.death.040' },
      { id: 'no', text: '不同意。', verdict: 'discretion', law: ['國法§83Ⅲ', '憲判8'], why: '同意或不同意，由你自己判斷，沒有標準答案。', set: [set('my.death', false)], next: 'N4.death.040' },
    ] },
  { id: 'N4.death.040', cam: 'mtView', set: [{ run: 'deathN' }], board: 'death', law: ['國法§83Ⅲ', '憲判8'], text: '{f.n4.tell}', next: 'N4.death.050' },
  { id: 'N4.death.050', if: dead, cam: 'meet2', text: '2 號把眼鏡拿下來，擦了很久。剛好六票。少了任何一張，結果都不一樣，包括你的。', next: 'N4.death.060' },
  { id: 'N4.death.060', if: is('short', true), cam: 'mtView', text: '五票。只要再多一票，就是死刑。你沒有抬頭，不知道有沒有人在看你。', next: 'N4.death.070' },
  { id: 'N4.death.070', if: is('judges', false), cam: 'meetJudgeA', who: 'judge_a_plain', law: ['憲判8'], text: '有一點懷疑，我就不能同意死刑。這一條線，我一輩子都沒有跨過去。', next: 'N4.death.080' },
  { id: 'N4.death.080', cam: 'mtView', stage: [{ lay: null, at: 'table' }], branch: [{ if: dead, to: 'N4.sum.005' }], next: 'N4.pen.040' },
  { id: 'N4.pen.040', cam: 'mtView', step: '刑度', law: ['國法§83Ⅲ', '刑法§57'], text: '每個人都要說。兩罪分開算，不過大家對兩罪的看法一樣。你主張一罪判多重？', choices: pens },
  { id: 'N4.pen.050', if: luo, cam: 'mtView', set: [{ run: 'pen.luo' }], board: 'penLuo', law: ['國法§83Ⅲ', '國法§83Ⅳ'], text: '{f.j5.say.penLuo}', next: 'N4.pen.060' },
  { id: 'N4.pen.060', if: he, cam: 'mtView', set: [{ run: 'pen.he' }], board: 'penHe', law: ['國法§83Ⅲ', '國法§83Ⅳ'], text: '{f.j5.say.penHe}', next: 'N4.sum.005' },
  { id: 'N4.sum.005', set: [{ run: 'range' }], next: 'N4.sum.010' },
  { id: 'N4.sum.010', if: any(f('j5.sum', 'life'), f('j5.sum', 'death')), cam: 'mtChief', step: '應執行的刑', who: 'presiding_plain', law: ['刑法§51'], text: '兩罪都是最重的這一種，合起來只執行一個。', next: 'N4.sum.020' },
  { id: 'N4.sum.020', if: f('j5.sum', 'years'), cam: 'mtView', step: '應執行的刑', law: ['刑法§51⑤', '國法§83Ⅲ'], text: '兩罪合起來，要在{f.j5.low}年到{f.j5.high}年之間決定。你主張執行多久？', choices: sums, next: 'N4.sum.030' },
  { id: 'N4.sum.030', if: f('j5.sum', 'years'), cam: 'mtView', set: [{ run: 'total' }], board: 'total', law: ['國法§83Ⅲ', '國法§83Ⅳ'], text: '{f.j5.say.total}', next: 'N4.sum.040' },
  { id: 'N4.sum.040', cam: 'mtView', set: [{ run: 'sealN' }], text: '數字決定了。你算了一下，他出來的時候會是幾歲，然後就不敢再算下去。', next: 'N4.say.010' },

  // ── 宣判 ──
  { id: 'N4.say.010', fade: true, scene: 'courtCitizen', cam: 'c5View', step: '宣判', date: '{f.j5.day} {f.j5.hour}', stage: [...nine({ reserve_1: null, citizen_5: null }), { put: 'defendant', seat: 'cDefendant' }, { write: null }, { all: 'stand' }], law: ['國法§86Ⅰ', '國法§86Ⅲ'], text: '「起立！」所有的人都站了起來。只有你們九個人，已經知道答案。', next: 'N4.say.020' },
  { id: 'N4.say.020', cam: 'chief', who: 'presiding', law: ['國法§86Ⅱ'], text: '主文：{f.j5.main.a}', next: 'N4.say.030' },
  { id: 'N4.say.030', if: { flag: 'f.j5.main.b' }, cam: 'chief', who: 'presiding', text: '{f.j5.main.b}', next: 'N4.say.040' },
  { id: 'N4.say.040', cam: 'c5View', law: ['國法§86Ⅱ'], text: '那幾個字落下來的時候，你在看誰？',
    choices: [
      { id: 'shen', text: '看沈柏舟。', verdict: 'discretion', law: ['國法§9Ⅱ'], why: '看誰都可以。這是你決定的事，你想看著它發生。', set: [set('look', 'shen')], next: 'N4.say.050' },
      { id: 'yi', text: '看羅以恩。', verdict: 'discretion', law: ['國法§9Ⅱ'], why: '看誰都可以。他等這一天，等了八個月。', set: [set('look', 'yi')], next: 'N4.say.050' },
      { id: 'down', text: '看自己的手。', verdict: 'discretion', law: ['國法§9Ⅱ'], why: '看誰都可以。你不敢看，是因為你知道這有多重。', set: [set('look', 'down')], next: 'N4.say.050' },
    ] },
  { id: 'N4.say.050', if: both(is('look', 'shen'), found), cam: 'cDefendant', text: '他沒有動，好像沒有聽到。然後他轉過頭，看著你們，一個一個看過去。', next: 'N4.say.055' },
  { id: 'N4.say.055', if: both(is('look', 'shen'), no(found)), cam: 'cDefendant', text: '他抬起頭，像是沒有聽懂那兩個字。溫若瑾按住他的手臂，他開始發抖。', next: 'N4.say.060' },
  { id: 'N4.say.060', if: both(is('look', 'yi'), found), cam: 'cVictim', text: '他沒有哭，也沒有笑。他深深吸了一口氣，好像這八個月都沒有呼吸過。', next: 'N4.say.065' },
  { id: 'N4.say.065', if: both(is('look', 'yi'), no(found)), cam: 'cVictim', who: 'daughter', text: '那……是誰做的？', next: 'N4.say.070' },
  { id: 'N4.say.070', if: is('look', 'down'), cam: 'c5View', text: '指甲縫裡還有一點綠色，是上個星期剪花留下來的。你一直看著它。', next: 'N4.say.080' },
  { id: 'N4.say.080', if: no(found), cam: 'chief', who: 'presiding', law: ['國法§86Ⅱ'], text: '羅小姐，這不是說我們知道他沒有做，是證據還不足以證明。對不起，沒有給你答案。', next: 'N4.say.090' },
  { id: 'N4.say.090', if: both(luo, he), cam: 'chief', who: 'presiding', law: ['國法§86Ⅱ'], text: '意思是：我們認為證據足夠。羅永峻、何素雲的名字，會好好寫在判決書裡。', next: 'N4.say.095' },
  { id: 'N4.say.095', if: both(found, no(both(luo, he))), cam: 'chief', who: 'presiding', law: ['國法§86Ⅱ'], text: '意思是：其中一位被害人的部分，證據足夠；另一位的部分，證據還不夠。', next: 'N4.bye.010' },

  // ── 說再見 ──
  { id: 'N4.bye.010', fade: true, scene: 'briefing', cam: 'mtChief', step: '說再見', stage: table(), who: 'presiding_plain', law: ['國法§38①', '國法§85Ⅰ', '國法§97Ⅰ'], text: '各位的工作結束了。心得可以說，法庭上公開的事可以說。誰說了什麼、怎麼投，永遠不能說。', next: 'N4.bye.020' },
  { id: 'N4.bye.020', cam: 'meet3', who: 'citizen_3', text: '所以，我到最後也不知道你們叫什麼名字。', next: 'N4.bye.030' },
  { id: 'N4.bye.030', cam: 'meet6', who: 'citizen_6', text: '5 號，謝謝你。你家水管壞了，打電話給——喔，我不能說。', next: 'N4.bye.040' },
  { id: 'N4.bye.040', cam: 'mtView', text: '大家都笑了，這是認識以來的第一次。然後一個一個走出去，沒有人說再見。', next: 'N4.home.010' },

  // ── 回到花店 ──
  { id: 'N4.home.010', fade: true, scene: 'flower', cam: 'fsBoss', step: '花店', date: '2027-06-15 10:10', stage: [...shop, { put: 'florist', seat: 'fsBoss' }], who: 'florist', law: ['國法§85Ⅰ', '國法§97Ⅰ'], text: '回來啦！我看到新聞了。所以是你決定的喔？裡面幾個人說有罪、幾個人說沒有？',
    choices: [
      { id: 'feel', text: '「投票的事不能說。不過我可以告訴你，那幾天很不容易。」', verdict: 'ok', law: ['國法細則§19Ⅳ⑨', '國法§85Ⅰ'],
        why: '心得和公開的事可以說，評議的經過不能說。分得清楚，就不用一個人悶著。', set: [set('home', 'feel')], next: 'N4.home.020' },
      { id: 'vote', text: '「你不要跟別人說喔。我投的是……」', verdict: 'illegal', err: 'ERR_LEAK', law: ['國法§85Ⅰ', '國法§97Ⅰ'],
        why: '自己投的票也是評議秘密，說出去有刑責。知道了你的，別人就會開始猜其他八個人的。', set: [set('home', 'vote')], next: 'N4.home.030' },
      { id: 'mute', text: '搖搖頭，去後面換水桶的水。', verdict: 'discretion', law: ['國法細則§19Ⅳ⑨'],
        why: '不想說也可以。想說的時候，心得是可以說的，法院也有人可以聽你說。', set: [set('home', 'mute')], next: 'N4.home.040' },
    ] },
  { id: 'N4.home.020', if: is('home', 'feel'), cam: 'fsBoss', who: 'florist', text: '……看得出來。你剪刺的時候，手都比以前慢了。去坐一下，我幫你泡茶。', next: 'N4.press.010' },
  { id: 'N4.home.030', if: is('home', 'vote'), cam: 'fsBoss', who: 'florist', law: ['國法§97Ⅰ'], text: '停停停！你那張通知書我有看，說出來會有罪的。我沒聽到，你也沒說。', next: 'N4.press.010' },
  { id: 'N4.home.040', if: is('home', 'mute'), cam: 'fsBoss', text: '水很冰。過了一會兒，阿蘭姐走過來，站在你旁邊，什麼都沒問。', next: 'N4.press.010' },
  { id: 'N4.press.010', fade: true, cam: 'fsTop', step: '記者', date: '2027-06-17 15:30', stage: [...shop, { lay: 'pressPhone', at: 'table' }], law: ['國法§41Ⅱ', '國法§85Ⅰ'], text: '不認識的號碼。「您好，我是記者。您匿名就好，只想知道是不是九個人都同意？」',
    choices: [
      { id: 'no', text: '「評議的事不能問，也不能說。再見。」', verdict: 'ok', law: ['國法§41Ⅱ', '國法§85Ⅰ'],
        why: '任何人都不能向國民法官打聽評議的內容。不能說的人是你，不能問的人是他。', set: [set('press', 'no')], next: 'N4.press.020' },
      { id: 'hint', text: '「我只能說，不是每個人想的都一樣。」', verdict: 'illegal', err: 'ERR_LEAK', law: ['國法§85Ⅰ', '國法§97Ⅰ'],
        why: '意見怎麼分布，也是評議秘密。你沒有說出數字，但是他要的就是這一句。', set: [set('press', 'hint')], next: 'N4.press.030' },
      { id: 'later', text: '「等判決確定以後，你再打來。」', verdict: 'flaw', law: ['國法§85Ⅰ', '國法§97Ⅰ'],
        why: '評議秘密沒有期限，判決確定以後也不能說。你這樣講，他真的會再打來。', set: [set('press', 'later')], next: 'N4.press.040' },
    ] },
  { id: 'N4.press.020', if: is('press', 'no'), cam: 'flower', stage: [{ lay: null, at: 'table' }], law: ['國法§40Ⅰ'], text: '掛斷以後，你才開始想：他怎麼會有你的電話？你打給法院的窗口，把事情說了一遍。', next: 'N4.high.010' },
  { id: 'N4.press.030', if: is('press', 'hint'), cam: 'flower', stage: [{ lay: null, at: 'table' }], text: '「謝謝，這樣就夠了。」他掛得很快。你站在那裡，把剛才那句話又聽了一遍。', next: 'N4.high.010' },
  { id: 'N4.press.040', if: is('press', 'later'), cam: 'flower', stage: [{ lay: null, at: 'table' }], text: '「好，我會記在行事曆上。」他聽起來很高興。你覺得哪裡怪怪的。', next: 'N4.high.010' },

  // ── 之後 ──
  { id: 'N4.high.010', fade: true, cam: 'fsTop', step: '十二月', date: '2027-12-18 11:00', stage: [...shop, { lay: 'newsCourt', at: 'table' }], set: [{ run: 'appeal' }], text: '十二月。你攤開一張報紙，正要包花，看到了那幾個字。', next: 'N4.high.020' },
  { id: 'N4.high.020', cam: 'fsTop', law: ['國法§91'], text: '高等法院：{f.j5.up.result}', next: 'N4.high.030' },
  { id: 'N4.high.030', cam: 'flower', text: '你把那一張折起來，放進抽屜，換了另一張。', next: 'N4.dead.010' },
  { id: 'N4.dead.010', if: dead, fade: true, cam: 'fsTop', step: '隔年', date: '2028-11-17 09:10', stage: [...shop, { lay: 'newsDeath', at: 'table' }], text: '隔年十一月。早上的報紙放在工作檯上。阿蘭姐把它翻過來，可是你已經看到了。', next: 'N4.dead.020' },
  { id: 'N4.dead.020', if: dead, cam: 'flower', text: '六票。你把花一枝一枝插進水桶，數到第六枝，停了下來。', next: 'N4.yi.010' },
  { id: 'N4.yi.010', if: dead, fade: true, cam: 'fsBoss', step: '客人', date: '2028-12-02 14:20', stage: [...shop, { put: 'daughter', seat: 'fsBoss' }], who: 'daughter', text: '我要兩束百合。要帶去山上。', next: 'N4.yi.020' },
  { id: 'N4.yi.020', if: no(dead), fade: true, cam: 'fsBoss', step: '客人', date: '2028-05-06 14:20', stage: [...shop, { put: 'daughter', seat: 'fsBoss' }], who: 'daughter', text: '我要兩束百合。要帶去山上。', next: 'N4.yi.030' },
  { id: 'N4.yi.030', cam: 'fsBoss', text: '是羅以恩。頭髮長了一點。他看著你，看了很久，你們都沒有說話。', next: 'N4.yi.040' },
  { id: 'N4.yi.040', cam: 'fsBoss', who: 'daughter', text: '……我記得你。你坐在最旁邊，後來坐到前面。你一直在寫字。', next: 'N4.yi.050' },
  { id: 'N4.yi.050', cam: 'fsTop', stage: [{ lay: 'lilies', at: 'table' }], law: ['國法§85Ⅰ', '國法細則§19Ⅳ②'], text: '你把百合放在檯面上。你想說的話，有一半不能說。',
    choices: [
      { id: 'wrap', text: '什麼都不說，每一束多放一枝。', verdict: 'discretion', law: ['國法§85Ⅰ'], why: '沒有標準答案。有些事，不用說也看得懂。', set: [set('yi', 'wrap')], next: 'N4.yi.060' },
      { id: 'name', text: '「羅永峻，何素雲。我記得他們的名字。」', verdict: 'discretion', law: ['國法細則§19Ⅳ②'], why: '沒有標準答案。這是他在公開的法庭上，拜託每一個人的事。', set: [set('yi', 'name')], next: 'N4.yi.070' },
      { id: 'sorry', text: '「我每天都會想到那件案子。」', verdict: 'discretion', law: ['國法細則§19Ⅳ⑨'], why: '沒有標準答案。這是你的心得，可以告訴他。', set: [set('yi', 'sorry')], next: 'N4.yi.080' },
    ] },
  { id: 'N4.yi.060', if: is('yi', 'wrap'), cam: 'fsBoss', text: '他數了一下，抬起頭。「多了兩枝。」你點點頭。他把花抱緊了一點。', next: 'N4.yi.090' },
  { id: 'N4.yi.070', if: is('yi', 'name'), cam: 'fsBoss', text: '羅以恩的眼睛紅了。「謝謝。大部分的人，只記得沈柏舟。」', next: 'N4.yi.090' },
  { id: 'N4.yi.080', if: is('yi', 'sorry'), cam: 'fsBoss', who: 'daughter', text: '我也是。……原來不是只有我。', next: 'N4.yi.090' },
  { id: 'N4.yi.090', cam: 'fsBoss', who: 'daughter', text: '你不用告訴我你投了什麼。我只想問，你們有好好談過嗎？', next: 'N4.yi.100' },
  { id: 'N4.yi.100', cam: 'fsBoss', law: ['國法細則§19Ⅳ⑨'], text: '你說：「有。」', next: 'N4.yi.110' },
  { id: 'N4.yi.110', cam: 'flower', stage: [{ remove: 'daughter' }, { lay: null, at: 'table' }], text: '門上的鈴鐺響了一聲。外面在下小雨，你看著他撐開傘，走到看不見為止。', next: 'END' },
];

const ME: Doc['for'] = ['reserve_1'];
export const docs: Doc[] = [
  ...before,
  { id: 'n4.secret', title: '國民法官的保密義務', for: ME, if: { flag: 'f.n4.look' }, body: ['可以說：法庭上公開的事、審判的流程、你的心得和感想。', '不能說：評議的時候誰說了什麼、意見怎麼分布、怎麼投票。', '這個義務沒有期限。', '有人來打聽，可以告訴法院。'] },
  { id: 'n4.main', title: '宣示的主文', for: ME, if: { flag: 'f.n4.look' }, body: ['{f.j5.main.a}{f.j5.main.b}{f.j5.main.c}', '本件經國民法官全體參與審判。'] },
];

const voted = (v: 'murder' | 'none'): Cond => is('my.luo', v);
const heard = (k: Topic, quiet = false): string => NOTES[k].filter(([id]) => k !== 'gao' || (quiet ? ['turn2', 'bike', 'out2'] : ['turn', 'bike', 'out']).includes(id)).map(([, t]) => t).join('。') + '。';
const told = (key: string): Cond => any(is(`say.${key}`, 'doubt'), is(`say.${key}`, 'sure'));
export const ending: Ending = {
  truth: j5ending.truth,
  match: [
    { if: both(found, T('C'), dead), text: '動手的不是他。九個人判他死刑，已經執行了。你記得的那幾句話，還是真的，只是不夠。' },
    { if: both(found, T('C'), voted('none')), text: '動手的不是他。你投了無罪，可是九個人的決定不是這樣。這件事，你永遠不能告訴別人。' },
    { if: both(found, T('C')), text: '動手的不是他。你們每一個人都很認真，還是判錯了。所以後面還有上訴，還有再審。' },
    { if: found, text: '動手的是他。不過表決的那一天，你們沒有一個人能確定。你們是在不能確定的時候，做了決定。' },
    { if: T('C'), text: '動手的不是他。你們不知道，可是你們承認自己不知道，所以他可以回家。' },
    { if: {}, text: '動手的是他。證據不夠，你們就不能判他有罪。羅以恩要的答案，還沒有人能給。' },
  ],
  close: '你只有九分之一。但是那九分之一，是你自己想出來的。',
  record: (['car', 'ruan', 'cai', 'gao'] as const).map((k, i) => ({ who: ['第一天', '阮氏秋', '蔡萬壽', '高啟仁'][i]!, said: heard(k), wrote: `{f.n2.t.${k}}`, ...(k === 'gao' && { if: no(silent) }), same: k === 'car' ? any(f('n3.trust', 'car'), f('n3.doubt', 'car')) : told({ ruan: 'two', cai: 'one', gao: 'four' }[k]) })).concat([{ who: '高啟仁', said: heard('gao', true), wrote: '{f.n2.t.gao}', if: silent, same: told('four') }] as never),
  recordHead: { title: '你的筆記', note: '先列那一段時間你聽到的三句話，再列你寫下來的那一句。你只來得及寫一句，評議的時候也只記得那一句。', said: '聽到的', wrote: '寫下的', same: '評議時說了', other: '沒有說' },
};
