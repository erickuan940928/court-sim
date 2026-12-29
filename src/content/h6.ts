// 被告線　第六章（三位法官審理的版本，P16e，CASE C46）。2027 年 5 月 20 日下午辯論，6 月 4 日宣判，一直到判決確定、執行，走到結局頁。
// 選項、評價、旗標（f.s6）沿用 s6.ts。判決由三位法官過半數決定，死刑要三個人都同意（verdict.ts 的 trialS 看 route）。
// 第二審可以重新評價證據：外套排除又沒有認罪，有罪改判無罪（thin）；外套能用、差一票的無罪，每局不同，可能改判有罪（rethink）。
// 改判以後把 f.j5.found 換成最後的結果，後面的格子就會照新的結果走。內容照搬，不要改字。
import type { Chapter, Cond, Doc, Ending, Node } from '../engine/types';
import { bench, toBench, WIFE_HERE } from './bench.ts';
import { vary } from './deck.ts';
import { chapter as h5, docs as before } from './h5.ts';
import { chapter as s6, docs as s6docs, ending as s6ending, nodes as from } from './s6.ts';

export const chapter: Chapter = {
  ...s6, id: 'H6', title: '第六章　兩個星期', route: 'ordinary', after: 'H5', start: 'H6.turn.010', date: '2027-05-20 15:10',
  brief: '最後一次說話的機會。辯論結束以後，要等兩個星期才會宣判。三位法官，兩票就決定。',
  path: { ...h5.path!, go: '改由三位法官審理，進第六章' },
  init: [...h5.init!, ...s6.init!.filter((e) => /investigated$/.test(e.set?.[0] ?? '') || e.set?.[0] === 'f.s5')],
};
const ground = (x: string): Cond => ({ eq: ['f.j5.up.ground', x] }), both = (...all: Cond[]): Cond => ({ all }), truth = (t: string): Cond => ({ eq: ['truth', t] });
/** 第二審改判無罪；第二審改判有罪 */
const cleared = ground('thin'), caught = ground('rethink');

const list = toBench(from, 'S6', 'H6', {
  // ── 5/20 辯論以前 ──
  'turn.010': { cam: 'defender', date: '2027-05-20 15:10', step: '辯論以前', stage: [{ clear: true }, { put: 'defender', seat: 'defender' }, { put: 'bailiff', seat: 'bailiff' }], text: '等一下就要辯論。在那之前，你有沒有什麼想改變的？' },
  'turn.020': { text: '你看著空的法檯。再過二十分鐘，那三個人就會回來。', choices: { tell: { why: '很晚了，但是還沒有太晚。他們聽了兩次開庭，等一下會第一次聽到你說實話。' } } },
  'turn.030': { text: '「你剛才說不出打了幾下。」溫若瑾看著你，「沈先生，這是最後一次機會。」', choices: { back: { why: '你的自白和證據對不上，三位法官剛才就聽出來了。你說出為什麼會認，他們才能重新想一次。' } } },
  'turn.040': { text: '你搖搖頭。該說的，你剛才說了。' },
  'argue.010': { date: '2027-05-20 15:30', stage: [...bench({ gavel: 1 }), ...WIFE_HERE] },
  'argue.050': { cam: 'judges', text: '你站起來：「我之前說的是假的。是我做的。」法庭裡靜得聽得到冷氣的聲音。' },
  'argue.055': { cam: 'judges', text: '你站起來：「我剛才說的是假的。我沒有打他們。我太累了，只想讓它結束。」' },
  'argue.060': { cam: 'judges' }, 'argue.070': { cam: 'judges' },
  'argue.090': { text: '他承認了。請法院看清楚他做了什麼，也看清楚他後來做了什麼。' },
  'argue.100': { text: '檢察官證明他去過、他拿了帳冊、他害怕。中間那一段，沒有人證明。請法院只看證據。' },
  'kin.010': { date: '2027-05-20 16:20' },
  'kin.020': { text: '我爸爸叫羅永峻，我媽媽叫何素雲。請你們記得他們的名字。' },
  'pen.020': { text: '如果法院認定他有罪，檢方請求兩罪都判無期徒刑。' },
  'pen.030': { text: '他承認犯行，也開始還公司的錢。檢方請求判處有期徒刑，期間由法院決定。' },
  'pen.050': { text: '死刑只能用在情節最嚴重的案件，每一個條件都要證明。請法院一項一項審查。' },
  'last.030': { cam: 'judges', text: '你轉向三位法官。沒有人可以打斷你。', choices: { blame: { why: '最後一句話，你拿來指控別人，而且沒有證據。三位法官會帶著這句話去評議。' } } },
  'last.040': { text: '這句話沒有證據，法院不會考慮。' },
  'last.050': { cam: 'presiding', who: 'presiding', law: ['刑訴§311'], text: '辯論終結。定六月四日上午十點宣判。' },

  // ── 等 ──
  'wait.010': { scene: 'cell', cam: 'ceWindow', light: 'night', step: '宣判前一天', date: '2027-06-03 21:00', stage: [{ clear: true }], text: '兩個星期，你每天早上都在數。明天十點。沒有人能告訴你，會是哪一種結果。' },
  'wait.020': { fade: true, step: '宣判以前', scene: 'holding', light: 'day', date: '2027-06-04 09:40', stage: [{ clear: true }, { put: 'bailiff', seat: 'hdBailiff' }], next: 'H6.wait.040' },
  'wait.040': { if: undefined, text: '……時間到了。走吧，要宣判了。' },
  'say.010': { cam: 'judges', stage: [...bench(), ...WIFE_HERE, { all: 'stand' }], text: '「起立！」三位法官走上法檯。你想從他們的臉上看出什麼。葉沛琪沒有看你。' },
  'up.010': { choices: { yes: { why: '這是你的權利，不管判決對不對。高等法院可以重新看一次證據，結果可能改變，也可能維持。' } } },
  'cham.020': { text: '你認得他。開庭的時候，他說過羅永峻有三處傷。你問他：「會痛嗎？」' },
  'free.010': { date: '2027-06-04 18:30' }, 'free.030': { date: '2027-06-04 19:40', next: 'H6.free.035' },
}, [[/九個人/g, '三位法官'], [/國民法官/g, '法官']]).filter((n) => n.id !== 'H6.wait.030');

const cut = (id: string) => list.findIndex((n) => n.id === id) + 1, up = cut('H6.up.020'), dead = cut('H6.dead.010'), free = cut('H6.free.030');
const mid = (id: string): Node[] => [{ id, cam: 'jsSeat', branch: [{ if: cleared, to: 'H6.turn2.010' }], next: '' }];
const link = (part: Node[], from: string, extra: Node): Node[] => part.map((n) => n.id === from ? { ...n, next: extra.id } : n);
const nextOf = (id: string) => list.find((n) => n.id === id)!.next!;
const a: Node = { ...mid('H6.up.025')[0]!, next: nextOf('H6.up.020') }, b: Node = { ...mid('H6.dead.015')[0]!, next: nextOf('H6.dead.010') };
const joined = [
  ...link(list.slice(0, up), 'H6.up.020', a), a, ...link(list.slice(up, dead), 'H6.dead.010', b), b, ...list.slice(dead, free),
  // ── 無罪，檢察官上訴：高等法院重新看一次證據 ──
  { id: 'H6.free.035', if: { not: { flag: 'f.j5.found' } }, set: [{ run: 'appeal' }], branch: [{ if: caught, to: 'H6.turn2.040' }], next: 'H6.free.040' },
  ...list.slice(free),
  // ── 第二審改判無罪 ──
  { id: 'H6.turn2.010', if: cleared, cam: 'jsSeat', step: '改判', set: [{ set: ['f.j5.found', false] }, { set: ['detention', 'released'] }], who: 'defender_plain', law: ['刑訴§316', '刑訴§369Ⅰ'], text: '無罪。……你沒有聽錯。羈押視為撤銷，你今天晚上就可以回家。', next: 'H6.turn2.020' },
  { id: 'H6.turn2.020', if: cleared, fade: true, scene: 'intake', cam: 'inTop', light: 'night', step: '回家', date: '2027-12-20 19:30', stage: [{ clear: true }, { put: 'jailer', seat: 'inGuard' }, { lay: 'belongings', at: 'table' }], law: ['刑訴§316'], text: '皮夾、皮帶、手錶、戒指。你把手錶戴上。它停在去年的某一天。', next: 'H6.turn2.030' },
  { id: 'H6.turn2.030', if: cleared, fade: true, scene: 'office', cam: 'deskRight', light: 'day', step: '最高法院', date: '2028-04-17 10:00', stage: [{ clear: true }, { put: 'defender_plain', seat: 'deskRight' }, { put: 'wife', seat: 'deskLeft' }], who: 'defender_plain', law: ['刑訴§377'], text: '檢察官上訴，最高法院駁回了。無罪確定。', branch: [{ if: cleared, to: 'H6.free.050' }], next: 'H6.turn2.040' },
  // ── 第二審改判有罪 ──
  { id: 'H6.turn2.040', if: caught, fade: true, scene: 'office', cam: 'deskRight', light: 'day', step: '改判', date: '2027-12-20 14:00', stage: [{ clear: true }, { put: 'defender_plain', seat: 'deskRight' }, { put: 'wife', seat: 'deskLeft' }], set: [{ set: ['f.j5.found', true] }, { set: ['f.j5.heavy', 'years'] }], who: 'defender_plain', law: ['刑訴§369Ⅰ', '刑訴§376Ⅰ'], text: '檢察官上訴，高等法院改判有罪，應執行二十四年。我們還可以上訴最高法院。', next: 'H6.turn2.050' },
  { id: 'H6.turn2.050', if: caught, cam: 'deskLeft', text: '太太沒有說話。你回家半年了，他昨天才說，今年過年想去看海。', next: 'H6.turn2.060' },
  { id: 'H6.turn2.060', if: caught, fade: true, cam: 'deskRight', step: '最高法院', date: '2028-04-17 10:00', stage: [{ put: 'defender_plain', seat: 'deskRight' }, { put: 'wife', seat: 'deskLeft' }], who: 'defender_plain', law: ['刑訴§377', '刑訴§469Ⅰ'], text: '最高法院駁回上訴，判決確定了。檢察官會寄傳票來，通知你哪一天去報到。', next: 'H6.turn2.070' },
  { id: 'H6.turn2.070', if: caught, fade: true, scene: 'intake', cam: 'inTop', step: '報到', date: '2028-05-08 09:30', stage: [{ clear: true }, { put: 'jailer', seat: 'inGuard' }, { lay: 'belongings', at: 'table' }], set: [{ set: ['detention', 'detained'] }], law: ['刑訴§469Ⅰ'], text: '皮夾、皮帶、手錶、戒指。上一次是一樣一樣拿回來，這一次，是一樣一樣交出去。', next: 'H6.turn2.080' },
  { id: 'H6.turn2.080', if: caught, fade: true, scene: 'cell', cam: 'ceWindow', light: 'day', date: '2028-05-08 15:00', stage: [{ clear: true }], text: '監獄的窗戶朝西。你在外面的時候，已經忘了這種光是什麼樣子。', branch: [{ if: caught, to: 'H6.meet.010' }], next: 'END' },
] as Node[];
export const nodes: Node[] = vary(joined, [
  ['H6.free.060', cleared, joined.find((n) => n.id === 'H6.free.060')!.text!, { date: '2028-05-12 15:00' }],
  ['H6.years.010', caught, '五個月了。……我算過，你出來的時候，我們都七十幾歲了。'],
  ['H6.free.100', cleared, '……我等這句話，等了五百七十三天。你知道我會去跟檢察官說吧？'],
]);

export const docs: Doc[] = [...before, ...s6docs.filter((d) => d.id.startsWith('s6.'))];

export const ending: Ending = {
  ...s6ending,
  match: [
    { if: both(cleared, truth('C')), text: '你一直說的是真話。第一次判錯了，第二次才改過來。真正動手的人，還沒有找到。' },
    { if: cleared, text: '你做了。第一次判你有罪，第二次因為證據不夠，改判無罪。只有你知道，哪一次和事實相符。' },
    { if: both(caught, truth('C')), text: '第一次判你無罪，第二次改判有罪。你說的一直是真話，可是證據看起來都指向你。' },
    { if: caught, text: '第一次判你無罪，第二次改判有罪，和事實相符。你一直都知道，只是沒有說。' },
    ...s6ending.match.map((m) => ({ ...m, text: m.text.replace(/九個人/g, '三位法官') })),
  ],
};
