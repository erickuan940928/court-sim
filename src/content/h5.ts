// 被告線　第五章（三位法官審理的版本，P16e，CASE C46）。第四章的聲請獲准，或認罪以後改走通常程序，才會走到。2027 年 5 月 11 日、20 日。
// 證人說的話、選項、評價、旗標（f.s5）都沿用 s5.ts，第六章和判決共用同一套規則。這裡只寫不一樣的地方。內容照搬，不要改字。
import type { Chapter, Doc, Node } from '../engine/types';
import { bench, toBench, WIFE_HERE } from './bench.ts';
import { GRANTED } from './f5.ts';
import { docs as s4docs } from './s4.ts';
import { chapter as s5, docs as s5docs, nodes as from } from './s5.ts';

export const chapter: Chapter = {
  ...s5, id: 'H5', title: '第五章　三位法官', route: 'ordinary', start: 'H5.open.010', date: '2027-05-11 08:50', audience: 0,
  brief: '改由三位法官審理，開兩次庭。他們看過整份卷，但是還沒有聽過你自己說。',
  path: { if: GRANTED, note: '這件案子由國民法官一起審判。這一章是三位法官審理的版本，可以改走這條路線，你在前面的其他決定都會保留。', go: '改由三位法官審理，進第五章', set: [{ set: ['route', 'ordinary'] }] },
  init: s5.init!.map((e) => e.set?.[0] === 'route' ? { set: ['route', 'ordinary'] } : e.set?.[0] === 'f.s4' ? { set: ['f.s4', { ...(e.set[1] as object), nine: 'apply', reason: 'news', move: 'yes', hall: undefined, c28: undefined }] } : e),
};
const DATES: [string, string][] = [['2027-06-08 08:50', '2027-05-11 08:50'], ['2027-06-08 09:00', '2027-05-11 09:30'], ['2027-06-09 09:30', '2027-05-11 10:00'], ['2027-06-09 22:00', '2027-05-19 22:00'], ['2027-06-09', '2027-05-11'], ['2027-06-08 10:30', '2027-05-20 09:30'], ['2027-06-08 13:30', '2027-05-20 10:20'], ['2027-06-10 09:30', '2027-05-20 11:00'], ['2027-06-10 11:00', '2027-05-20 11:40'], ['2027-06-10', '2027-05-20']];
const day = (d: string) => { const hit = DATES.find(([a]) => d.startsWith(a)); return hit ? hit[1] + d.slice(hit[0].length) : d; };
const first = from.find((n) => n.id === 'S5.night1.010')!.next!.replace('S5.', 'H5.');

export const nodes: Node[] = toBench(from, 'S5', 'H5', {
  // ── 5/11 開庭 ──
  'open.010': { text: '襯衫很好看。走到法庭門口，我會幫你把手銬拿掉，在庭上不用戴。' },
  'open.020': { cam: 'judges', stage: [...bench({ gavel: 1 }), ...WIFE_HERE], text: '三位法官已經坐在法檯上，和三月一樣。審判長的手邊，放著你的整份卷。' },
  'open.060': { choices: { admit: { why: '這一次，他們的女兒坐在你對面。你說出來以後，接下來要決定的，是你該受什麼樣的刑。' }, deny: { why: '你可以改變答辯，但是你做了，也承認過。法官會一直想：哪一次說的才是真的？' } } },
  'open.070': { text: '你張開嘴。三位法官、兩個月、同一個問題。', choices: { deny: { why: '你有權利要檢察官證明。接下來兩次開庭，你會聽到每一個人說，他們看到、聽到了什麼。' } } },
  'open.080': { choices: { deny: { why: '自白要和事實相符才能當證據。你說出為什麼認、為什麼收回，法官才有辦法判斷。' }, admit: { why: '你沒有做。三位法官還願意聽你說，你卻把他們最需要聽到的話留在心裡。' } } },
  'open.090': { text: '你張開嘴。三位法官、兩個月、同一個問題。' },
  'open.110': { cam: 'judges', text: '莊惟中和葉沛琪同時抬頭，看著你，又看著檢察官。' },
  'open.120': { cam: 'judges', who: undefined, stage: [], law: undefined, text: '審判長低頭寫了幾個字。書記官的鍵盤聲停了下來。' },
  'open.130': { cam: 'presiding', who: 'presiding', stage: [], law: ['刑訴§156Ⅱ', '刑訴§288Ⅰ'], text: '被告承認，法院還是要調查其他證據。先請證人。' },
  'open.140': { cam: 'presiding', who: 'presiding', stage: [], law: ['刑訴§161Ⅰ', '刑訴§288Ⅰ'], text: '被告否認殺人。要證明是他做的，是檢察官的責任。開始調查證據，先請證人。', next: first },

  // ── 5/11 證人 ──
  'ruan.060': { choices: { shout: { why: '沒有輪到你說話的時候對證人大聲，法官看到的，就是一個會「逼人」的人。' } } },
  'cai.070': { cam: 'judgeLeft', stage: [], who: undefined, law: ['刑訴§155Ⅱ'], text: '聽到「深色外套」，莊惟中的手停在卷上。他往前翻了幾頁，又翻回來。' },
  'cai.080': { stage: [], law: ['刑訴§155Ⅱ'], text: '沒有證據能力的東西，法院不會拿來判斷。請繼續。' },
  'gao.030': { text: '他滿頭是汗，三位法官都看著他。你知道他說的是真的。' },
  'gao.050': { choices: { saw: { why: '你問的是他看到什麼，沒有指控他。法官會自己判斷他的回答。' } } },
  'gao.080': { text: '異議有理由。被告，請坐下。這句話，法院不會考慮。' },
  'gao.090': { text: '今天就到這裡。下次開庭換你。你有九天可以想。' },
  'night2.010': { step: '開庭前一晚', next: 'H5.ev.010' },

  // ── 5/20 物證、書證，再來是鑑定人和被告 ──
  'ev.010': { scene: 'court', light: 'day', stage: [...bench({ gavel: 1 }), ...WIFE_HERE, { lay: 'wrench', at: 'exhibit' }] },
  'coat.050': { cam: 'judgeRight', text: '葉沛琪低頭翻了一下報告，搖搖頭。' },
  'coat.060': { text: '只看袖口有血，看不出是怎麼沾到的。請法院聽法醫師怎麼說。' },
  'ev.150': { next: 'H5.fang.010' },
  'talk.020': { text: '開庭以前你想過要怎麼做。現在你還是可以改變主意。', choices: { all: { why: '這是他們第一次聽你把話說完。你說的每一句，都會和卷裡的紀錄比對。' }, part: { why: '你可以選擇。法官知道你有權利不說，但是他們還是會想知道。' }, mute: { why: '緘默是權利。辯論結束以前，你還有一次說話的機會。' } } },
  'quiet.010': { law: ['刑訴§156Ⅳ'], text: '可以。被告不說話，法院不會當作他有罪的理由。' },
  'money.010': { cam: 'judgeLeft', text: '你說你怎麼把錢一筆一筆拿走、拿去補了哪裡的洞。莊惟中對著帳目，一筆一筆打勾。' },
  'tell.020': { cam: 'judges' }, 'tell.050': { cam: 'judges' }, 'how.030': { cam: 'judges' }, 'how.040': { cam: 'judges' },
  'how.020': { cam: 'judges', choices: { plan: { why: '這句話對你最不利，也沒有人能證明。你還是說了。法官會知道，你沒有替自己留一半。' } } },
  'how.070': { cam: 'judgeLeft', text: '你答不出來。你說「兩下吧」。莊惟中抬起頭：法醫師早上說的，是三處。' },
  'how.080': { cam: 'judgeRight', text: '葉沛琪放下筆，很久都沒有再拿起來。' },
  'why.010': { choices: { fear: { why: '這是真的，也很難聽。法官看得出來，你沒有挑好聽的說。' } } },
  'juror.010': { cam: 'judgeRight', step: '葉沛琪的問題', stage: [], who: 'judge_b', law: ['刑訴§288Ⅲ'], text: '我想問被告。這七個月，你最常想到的是什麼？' },
  'juror.020': { cam: 'judgeRight', stage: [], text: '葉沛琪點點頭，說謝謝。兩次開庭，他是第一個跟你說謝謝的人。' },
  'end.010': { step: '證據調查完畢', text: '審判長說，休息一下再開始辯論。羅以恩收好東西，沒有馬上離開。他轉過頭，看著你。' },
  'end.040': { text: '等一下就要辯論。最後，審判長會問你還有沒有話要說。那一段話，沒有人能替你寫。' },
}, [[/九個人/g, '三位法官'], [/國民法官/g, '法官'], [/八個月/g, '七個月'], [/請各位/g, '請法院'], [/大家記得的/g, '法官記得的']]).filter((n) => n.id !== 'H5.night1.010').map((n) => n.date ? { ...n, date: day(n.date) } : n);

export const docs: Doc[] = [...s4docs.filter((d) => d.id !== 's4.stand'), ...s5docs.filter((d) => d.id.startsWith('s5.'))].map((d) => d.id === 's5.heard' ? { ...d, title: '開庭的時候，我聽到的' } : d);
