// 檢察官線　第六章（三位法官審理的版本，P16d，CASE C45）。2027 年 5 月 20 日下午辯論，6 月 4 日宣判，一直到判決確定、指揮執行。
// 選項、評價、旗標（f.a6）沿用 a6.ts。判決由三位法官過半數決定，死刑要三個人都同意（verdict.ts 的 decideThree）。
// 第二審可以重新評價證據：差一票的無罪，上訴理由寫得具體，可能改判有罪（rethink）。外套排除以後分數不夠，這條線不會判有罪，所以沒有改判無罪的那一段。內容照搬，不要改字。
import type { Chapter, Cond, Doc, Ending, Node } from '../engine/types';
import { chapter as a6, docs as a6docs, ending as a6ending, nodes as from } from './a6.ts';
import { toBench } from './bench.ts';
import { chapter as g5 } from './g5.ts';

export const chapter: Chapter = {
  ...a6, id: 'G6', title: '第六章　兩票', route: 'ordinary', after: 'G5', start: 'G6.argue.010', date: '2027-05-20 15:30',
  brief: '說出你的結論，再等兩個星期的宣判。三位法官，兩票就決定。你也要決定，要不要請高等法院重新看一次證據。',
  path: { ...g5.path!, go: '改由三位法官審理，進第六章' },
  init: [...g5.init!, ...a6.init!.filter((e) => /investigated$/.test(e.set?.[0] ?? '') || e.set?.[0] === 'f.a5')],
};
const ground = (x: string): Cond => ({ eq: ['f.j5.up.ground', x] }), end = (x: string): Cond => ({ eq: ['f.a6.end', x] });
/** 第一審無罪，第二審改判有罪 */
const caught: Cond = ground('rethink');

const list = toBench(from, 'A6', 'G6', {
  'argue.010': { date: '2027-05-20 15:30', text: '五月二十日下午。證據都調查完了，審判長宣布開始辯論，檢察官先說。' },
  'argue.035': { cam: 'judges', text: '三位法官都抬起頭。他們沒有想到，這句話會從你的嘴裡說出來。' },
  'argue.100': { choices: { full: { why: '論告不是證據，是幫法院整理證據。把界線說清楚，法官寫判決的時候，才知道你為什麼這樣主張。' }, feel: { text: '請法官閉上眼睛，想像倒在地上的是自己的爸媽。', why: '法官只能依照證據判斷，不能把自己當成家屬。審判長會制止，你也少了說明證據的時間。' } } },
  'argue.110': { text: '你每說一項，就停一下。莊惟中把卷翻到那一頁，一條一條對。' },
  'argue.120': { text: '檢察官，請針對證據辯論。' },
  'argue.135': { text: '異議有理由。剛才那句話不是證據，法院不會考慮。' },
  'argue.160': { choices: { face: { why: '對被告有利的事，檢察官也要注意。自己先說，法官才會相信你想清楚了。' } } },
  'kin.010': { date: '2027-05-20 16:20' },
  'pen.010': { text: '檢方不具體求刑。如果法院認定他有罪，請依照法律和卷裡的資料來決定。' },
  'pen.040': { text: '檢察官，法院看的是這件案子本身，不是外面的人怎麼想。' },
  'pen.130': { text: '我們主張無罪。就算法院有不同的看法，也請考慮他沒有前科。' },
  'last.030': { cam: 'presiding', law: ['刑訴§311'], who: 'presiding', text: '辯論終結。定六月四日上午十點宣判。' },
  'wait.010': { step: '宣判前一天', date: '2027-06-03 17:10', law: ['法組§103', '法組§106Ⅰ'], text: '明天宣判。剛才在樓下，我遇到莊法官的助理。要不要去打聽一下？', choices: {
    wait: { why: '判決確定以前，評議都不公開，各人的意見也要保密。知道了也不能做什麼，只會讓判決受到懷疑。', law: ['法組§103', '法組§106Ⅰ'] },
    peek: { text: '去問問看，三位法官現在傾向哪一邊。', verdict: 'flaw', err: undefined!, why: '評議的內容要保密，問的人和答的人都不該碰。只是問一句，也會讓人懷疑這個判決是怎麼來的。', law: ['法組§103', '法組§106Ⅰ'] } } },
  'wait.020': { law: ['法組§106Ⅰ'], text: '……對不起，我不該提的。評議要保密，誰都不能去問。' },
  'wait.030': { text: '你把筆記收進抽屜。能說的，辯論的時候都說完了。', next: 'G6.say.010' },
  'say.010': { text: '「起立！」你站起來。三位法官走上法檯，沒有一個人看你。' },
  'tell.010': { choices: { blame: { text: '告訴他，結果不好的話，要怪那三位法官。', why: '你不知道誰怎麼投票，也不該讓他去怪特定的人。不服判決，可以上訴，不是去怪人。', law: ['法組§106Ⅰ', '刑訴§2Ⅰ'] } } },
  'up.030': { text: '三位法官說證據不夠。那你呢？你可不可以上訴？' },
  'up.100': { choices: { rule: { why: '高等法院可以重新評價證據。你指得出一審哪一段推理有問題，他們才知道要從哪裡看起。' }, again: { why: '高等法院可以重新看證據，但是上訴狀要寫出具體理由。只把論告抄一遍，看不出一審哪裡錯。' } } },
  'up.110': { law: ['刑訴§361Ⅱ'], text: '這和五月的論告幾乎一樣。高等法院會問，一審到底錯在哪裡？' },
  'high.030': { next: 'G6.high.040' },
  'high.040': { branch: [{ if: caught, to: 'G6.turn.040' }, { if: end('free'), to: 'G6.high.050' }, { if: end('death'), to: 'G6.high.070' }] },
}, [[/國民法官/g, '法官'], [/九個人/g, '三位法官'], [/請大家記得/g, '請你們記得'], [/，請各位自己衡量/g, '，請法院衡量'], [/要讓大家分心/g, '要讓法官分心'], [/大家/g, '法官'], [/請各位/g, '請法院']]).filter((n) => !['G6.wait.040', 'G6.wait.050', 'G6.high.035'].includes(n.id));

const cut = list.findIndex((n) => n.id === 'G6.high.040') + 1, clean = (n: Node): Node => n.choices ? { ...n, choices: n.choices.map((c) => { const { err, ...rest } = c; return err ? c : rest; }) } : n;
const all: Node[] = [
  ...list.slice(0, cut),
  // ── 第二審改判有罪 ──
  { id: 'G6.turn.040', if: caught, cam: 'deskRight', step: '改判', set: [{ set: ['detention', 'released'] }], who: 'clerk_inv', law: ['刑訴§369Ⅰ', '刑訴§376Ⅰ'], text: '第一審無罪，現在改判有罪。沈柏舟還可以上訴最高法院，他現在在家裡等。', next: 'G6.turn.050' },
  { id: 'G6.turn.050', if: caught, cam: 'desk', text: '你贏了。可是同樣的證據，今年六月的三位法官，覺得還不夠。', next: 'G6.high.060' },
  ...list.slice(cut),
];
export const nodes: Node[] = all.map(clean);

export const docs: Doc[] = a6docs.map((d) => ({ ...d, id: d.id.replace('a6.', 'g6.'), body: d.body.map((b) => typeof b === 'object' && b.text.startsWith('國民法官法庭評議之後') ? { ...b, text: '三位法官評議之後，過半數認定被告有罪。' } : b) }));

const both = (...all: Cond[]): Cond => ({ all }), truth = (t: string): Cond => ({ eq: ['truth', t] });
export const ending: Ending = {
  ...a6ending,
  match: [
    { if: both(caught, truth('C')), text: '第一次判他無罪，你上訴以後改判有罪。證據看起來都指向他，動手的卻是別人。' },
    { if: caught, text: '第一次判他無罪，你上訴以後改判有罪，和事實相符。不過在法庭上，沒有人能確定這件事。' },
    ...a6ending.match,
  ],
};
