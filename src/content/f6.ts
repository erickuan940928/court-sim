// 辯護人線　第六章（三位法官審理的版本，P16c，CASE C44）。2027 年 5 月 20 日下午辯論，6 月 4 日宣判，走到結局頁。
// 選項、評價、旗標（f.d6）沿用 d6.ts。判決由三位法官過半數決定（verdict.ts 的 trialD 看 route）；第二審可以重新評價證據，有罪可能改判無罪。內容照搬，不要改字。
import type { Chapter, Cond, Doc, Ending, Node } from '../engine/types';
import { swapCond, toBench } from './bench.ts';
import { chapter as d6, docs as d6docs, ending as d6ending, nodes as from } from './d6.ts';
import { chapter as f5 } from './f5.ts';

export const chapter: Chapter = {
  ...d6, id: 'F6', title: '第六章　過半數', route: 'ordinary', after: 'F5', start: 'F6.alt.010', date: '2027-05-20 15:30',
  brief: '最後一次替他說話。法官要等兩個星期才宣判，兩票就能決定他有沒有罪。',
  path: { ...f5.path!, go: '改由三位法官審理，進第六章' },
  init: [...f5.init!, ...d6.init!.filter((e) => /investigated$/.test(e.set?.[0] ?? '') || e.set?.[0] === 'f.d5')],
};
const guilty: Cond = { flag: 'f.j5.guilty' }, turned: Cond = { all: [guilty, { eq: ['f.j5.up.how', 'quash'] }] }, kept: Cond = { all: [guilty, { not: { eq: ['f.j5.up.how', 'quash'] } }] };

const list = toBench(from, 'D6', 'F6', {
  'alt.010': { date: '2027-05-20 15:30', next: 'F6.alt.015' },
  'alt.020': { choices: { secret: { why: '他從頭到尾都說自己沒有動手，他的律師最後卻說「就算是他」。這句話不能讓他在法庭上第一次聽到。' } } },
  'argue.010': { date: '2027-05-20 16:00' },
  'argue.040': { choices: { heart: { text: '請法官想像，今天坐在被告席的是自己的兄弟。', why: '法官只能依照證據判斷。你也不能請他們把自己當成被告的家人。' } } },
  'argue.050': { text: '莊惟中停下筆，往前翻了幾頁。他在找那一段，沒有找到。' },
  'argue.060': { text: '葉沛琪皺起眉頭，在紙上寫了幾個字，後面打了一個問號。' },
  'argue.070': { text: '辯護人，請針對證據辯論。' },
  'gao.010': { choices: { skip: { why: '兩次開庭聽了那麼多，沒有人把它接起來，就只是一件小事。你請他來，就是為了今天這一段。' } } },
  'gao.010x': { choices: { skip: { why: '兩次開庭聽了那麼多，沒有人把它接起來，就只是一件小事。你請他來，就是為了今天這一段。' } } },
  'pen.020': { choices: { sorry: { why: '這等於替他認罪。辯論之前他才說過，不要說「就算」。' } } },
  'gao.020': { text: '辯護人，沒有證據支持這句話。' },
  'blank.020': { text: '有一句話很有力：「檢察官拿不出他身上有血的證據。」你和法官都知道那件外套。你要說嗎？', choices: {
    twist: { text: '說：「開了兩次庭，沒有人提出任何血跡的證據。」', why: '每個字都是真的。可是法檯上的人都看過卷，知道為什麼沒有。他們會記得你這樣說話。' } } },
  'blank.050': { text: '辯護人，請收回那句話。' },
  'kin.010': { date: '2027-05-20 16:50' },
  'pen.010': { text: '如果法院認定他有罪，檢方請求兩罪都判無期徒刑。' },
  'pen.030': { text: '我們主張無罪。就算法院有不同的看法，也請考慮他沒有前科。' },
  'last.030': { cam: 'presiding', law: ['刑訴§311'], who: 'presiding', text: '辯論終結。定六月四日上午十點宣判。' },
  'wait.010': { date: '2027-06-03 19:00', step: '宣判前一天', text: '沈太太打電話來：「律師，他明天會不會回家？」', choices: {
    plain: { text: '「我不知道。我先告訴你，兩種結果，明天各會怎麼樣。」', why: '無罪，羈押視為撤銷；有罪，被告會回看守所。先說清楚，沈太太才知道明天要面對什麼。' },
    swear: { text: '「會，你先把他的房間整理好。」', why: '三位法官怎麼決定，誰都不知道。你想讓他好過一點，可是這句話收不回來。' } } },
  'wait.030': { next: 'F6.say.010' },
  'say.010': { text: '「起立！」你站在沈柏舟旁邊。三位法官走上法檯。' },
  'up.020': { choices: { his: { why: '只有他上訴，原則上不能判得更重。高等法院可以重新看一次證據，結果可能改變，也可能維持。這些都要先讓他知道。' } } },
  'up.050': { choices: { again: { text: '把辯論的內容再抄一遍，請高等法院重新判斷。', why: '高等法院可以重新評價證據，但是上訴書狀要寫出具體理由。只把辯論抄一遍，看不出一審哪裡錯。' } } },
  'back.020': { choices: { rule: { text: '寫答辯狀：一項一項說明，為什麼這些證據還是不夠。', why: '高等法院可以重新評價證據，不會只看一審怎麼說。也要告訴他，還沒有確定，要繼續到庭。' } } },
  'high.040': { branch: [{ if: turned, to: 'F6.turn.010' }, { if: guilty, to: 'F6.high.060' }] },
}, [[/九個人/g, '三位法官'], [/請大家想清楚/g, '請法院想清楚'], [/請大家想像/g, '請法官想像'], [/告訴大家/g, '告訴法官'], [/再請大家/g, '再請法院'], [/，請各位自己衡量/g, '，請法院衡量'], [/大家/g, '法官'], [/請法官記得/g, '請大家記得']]).filter((n) => !['F6.wait.040', 'F6.wait.050'].includes(n.id));

const cut = list.findIndex((n) => n.id === 'F6.high.040') + 1, tail = swapCond(list.slice(cut), guilty, kept), free = tail.find((n) => n.id === 'F6.free.010')!;
export const nodes: Node[] = [
  ...list.slice(0, 1), { id: 'F6.alt.015', cam: 'defender', who: 'defender', law: ['刑訴§311'], text: '不會。今天只有辯論，審判長會另外定一天宣判。', next: 'F6.alt.020' },
  ...list.slice(1, cut),
  // ── 第二審改判無罪 ──
  { id: 'F6.turn.010', if: turned, cam: 'desk', step: '改判', law: ['刑訴§316', '刑訴§369Ⅰ'], text: '你看了三遍，才敢打電話給沈太太。羈押視為撤銷，他今天晚上就能回家。', next: 'F6.turn.020' },
  { id: 'F6.turn.020', if: turned, fade: true, cam: 'deskTop', step: '最高法院', date: '2028-04-14 15:00', stage: [{ lay: 'appeal', at: 'desk' }], law: ['刑訴§377'], text: '檢察官上訴了。隔年四月，最高法院駁回，無罪確定。', next: 'F6.turn.030' },
  { ...free, id: 'F6.turn.030', if: turned, date: '2028-04-25 10:00', next: 'F6.free.020' },
  ...tail,
];

const GUILTY = '法官評議之後，過半數認定被告有罪。';
export const docs: Doc[] = d6docs.map((d) => ({ ...d, id: d.id.replace('d6.', 'f6.'), body: d.body.map((b) => b === '國民法官法庭評議之後，認定被告有罪。' ? '三位' + GUILTY : b) }));

const truth = (t: string): Cond => ({ eq: ['truth', t] });
export const ending: Ending = {
  ...d6ending,
  match: [
    { if: { all: [turned, truth('C')] }, text: '他一直說的是真話。第一次判錯了，第二次才改過來。真正動手的人，還沒有被起訴。' },
    { if: turned, text: '他對你說了謊。第一次判他有罪，第二次因為證據不夠，改判無罪。你守住的，是這條規則。' },
    ...d6ending.match,
  ],
};
