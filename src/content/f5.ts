// 辯護人線　第五章（三位法官審理的版本，P16c，CASE C44）。第四章的聲請獲准才會走到。2027 年 5 月 11 日、20 日。
// 證人說的話、選項、評價、旗標（f.d5）都沿用 d5.ts，第六章和判決共用同一套規則。這裡只寫不一樣的地方。內容照搬，不要改字。
import type { Chapter, Cond, Doc, Node } from '../engine/types';
import { bench, toBench } from './bench.ts';
import { chapter as d5, docs as d5docs, nodes as from } from './d5.ts';

export const GRANTED = { eq: ['route', 'ordinary'] } satisfies Cond;
export const chapter: Chapter = {
  ...d5, id: 'F5', title: '第五章　三位法官', route: 'ordinary', start: 'F5.open.010', date: '2027-05-11 09:30', audience: 0,
  brief: '法院准了你的聲請，由三位法官審理。他們開庭前就看過全部的卷。你要讓他們只看法庭上的證據。',
  path: { if: GRANTED, note: '你的案子由國民法官一起審判。這一章是三位法官審理的版本，可以改走這條路線，你在前面的其他決定都會保留。', go: '改由三位法官審理，進第五章', set: [{ set: ['route', 'ordinary'] }] },
  init: d5.init!.map((e) => e.set?.[0] === 'route' ? { set: ['route', 'ordinary'] } : e.set?.[0] === 'f.d4' ? { set: ['f.d4', { ...(e.set[1] as object), court: 'apply', why: 'news', fact: 'full', grant: true, look: 'both' }] } : e),
};
const DATES: [string, string][] = [['2027-06-09 09:30', '2027-05-11 10:00'], ['2027-06-09', '2027-05-11'], ['2027-06-08 10:30', '2027-05-20 09:40'], ['2027-06-08 13:30', '2027-05-20 10:20'], ['2027-06-10 08:40', '2027-05-20 09:00'], ['2027-06-10 09:30', '2027-05-20 11:00'], ['2027-06-10 11:00', '2027-05-20 11:40'], ['2027-06-10 14:00', '2027-05-20 14:00']];
const day = (d: string) => { const hit = DATES.find(([a]) => d.startsWith(a)); return hit ? hit[1] + d.slice(hit[0].length) : d; };
const id = (x: string) => from.find((n) => n.id === 'D5.' + x)!.next!.replace('D5.', 'F5.');

export const nodes: Node[] = toBench(from, 'D5', 'F5', {
  // ── 開庭：沒有開審陳述，檢察官說起訴的要旨 ──
  'open.010': { date: '2027-05-11 09:30', stage: bench({ gavel: 1 }), text: '法槌落下。法檯上只有三位法官。旁聽席坐滿了人。' },
  'open.020': { law: ['國法細則§7'], text: '他們都看過我的卷了，對不對？' },
  'open.025': { law: ['刑訴§155Ⅱ'], text: '看過了。可是判決只能靠法庭上調查過的證據。我會一直提醒他們。' },
  'open.030': { cam: 'prosecutor', stage: [], text: '起訴的要旨是：被告在印刷廠殺害羅永峻和何素雲，涉犯兩個殺人罪。' },
  'open.040': { stage: [], text: '審判長轉向你：「辯方怎麼答辯？」', choices: { plan: { text: '說明不爭執什麼、爭執什麼，請法院注意檢察官證明了多少。' }, gao: { text: '說真正的兇手是高啟仁。' },
    paper: { text: '再說一次：警察沒有等律師就問話，筆錄裡那句話是錯的。', why: '那份筆錄已經不使用了。法官本來要放下它，你卻自己把它又拿出來一次。' } } },
  'open.060': { text: '辯護人，那份筆錄檢方已經不使用了。請說明這件案子的答辯。' },
  'open.070': { text: '莊惟中把卷翻到那一頁，看了一眼，又翻回來。' },
  'open.090': { cam: 'defender', stage: [], text: '他到過工廠，也拿走帳冊，我們不爭執。人不是他打死的。請法院一直注意：證據夠不夠？', next: id('ev.160') },

  // ── 5/11 證人 ──
  'ruan.010': { text: '阮氏秋和通譯黎明珠都具結了。檢察官先問。' },
  'cai.035': { cam: 'judges', text: '三位法官都轉過來看你。接下來你問他的每一句話，他們都會多想一下。' },
  'cai.100': { cam: 'judgeLeft', who: 'judge_a', stage: [], text: '我問一下蔡先生。你說十點出頭，是怎麼知道時間的？' },
  'out.010': { cam: 'judges', who: undefined!, stage: [], step: '看過的卷', law: ['國法細則§7', '刑訴§273Ⅱ'], text: '深色外套。三位法官看過卷，知道有一件。它已經被排除了，現在卻沒有人抬頭。' },
  'out.020': { stage: [], text: '他們知道，你也知道。你要說什麼嗎？', choices: {
    judge: { text: '請審判長確認：排除的證據不能拿來判斷，並且記明筆錄。', why: '看過的東西忘不掉，但是可以要求判決不能用。寫進筆錄，以後高等法院也查得到。' },
    law: { text: '說明那件外套上的血，是扶人的時候沾到的。', why: '它已經不是證據了，你卻自己拿出來解釋。法官正要放下，你又提醒了一次。' } } },
  'out.030': { cam: 'judgeLeft', who: 'judge_a', text: '辯護人，那件外套不在今天的證據裡。你確定要說這個嗎？' },
  'out.060': { text: '外套已經排除。法庭上不能提出，判決也不能用。這句話請書記官記下來。' },
  'out.070': { cam: 'defense', text: '沈柏舟小聲問你：「看過的東西，真的能當作沒看過嗎？」你沒有回答。' },
  'gao.150': { cam: 'judges', text: '沈柏舟沒有再問。三位法官都在看高啟仁。' },

  // ── 5/20 開庭之前，再調查物證和書證 ──
  'talk.020': { text: '可是七個月了，我想自己跟他們說一次。' },
  'talk.050': { next: 'F5.talk.060' },
  'talk.060': { next: 'F5.ev.010' },
  'ev.010': { stage: bench({ gavel: 1 }, { lay: 'wrench', at: 'exhibit' }) },
  'ev.040': { cam: 'judgeLeft', who: 'judge_a', stage: [], text: '上面有幾個人的 DNA？看得出是什麼時候碰的嗎？' },
  'ev.070': { text: '三位法官都在看那件外套。你要說什麼？' },
  'ev.090': { cam: 'judgeRight', text: '葉沛琪一直看著那隻袖子。沒有人說過，扶人的時候也會沾到。' },
  'ev.130': { cam: 'judgeLeft', who: 'judge_a', stage: [], text: '電話 10 點 12 分就掛斷了。後面那二十九分鐘呢？' },
  'ev.160': { cam: 'judgeRight', text: '葉沛琪在「機車」兩個字旁邊畫了一條線。', next: 'F5.fang.010' },
  'led.040': { cam: 'judgeLeft', text: '莊惟中把兩個數字寫在一起，算出差了多少。' },
  'fang.010': { stage: [{ lay: null, at: 'exhibit' }, { put: 'expert_fang', seat: 'witness' }, { screen: 'injury' }] },
  'fang.045': { cam: 'judgeRight', who: 'judge_b', stage: [], text: '我問一下。看得出是一個人還是兩個人打的嗎？' },
  'shen.070': { text: '輪到你問他。辯論之前，這是最後一次讓法官聽他回答問題。' },
  'end.010': { step: '證據調查完畢', text: '沒有人說話。葉沛琪看著沈柏舟，看了很久，才低頭寫了一行字。' },
  'end.030': { text: '開了兩次庭，還是沒有人告訴我，那天晚上到底發生了什麼事。' },
  'end.040': { text: '律師，等一下你會怎麼跟他們說？' },
  'end.050': { text: '說他們證明了什麼，還有沒有證明什麼。剩下的，要交給那三位法官。' },
}, [[/請國民法官/g, '請法官'], [/國民法官/g, '法官'], [/九個人/g, '三位法官'], [/3 號會算/g, '法官會算'], [/，請大家不要相信/g, '，請法院不要相信'], [/請大家|請各位/g, '請法院'], [/告訴大家/g, '告訴法官'], [/讓大家/g, '讓法官'], [/大家/g, '法官'], [/「各位看到了。/g, '「法院看到了。'], [/各位，請不要因為他不回答，就推論他做了什麼/g, '不能因為他不回答，就推論他做了什麼'], [/告訴各位/g, '告訴法院'], [/有人低頭寫字，你看不到他們寫了什麼/g, '三位法官都低頭寫字，你看不到他們寫了什麼']]).map((n) => ({ ...n, ...(n.date && { date: day(n.date) }) }));

const day1 = d5docs[0]!, day2 = d5docs[1]!, day3 = d5docs[2]!;
export const docs: Doc[] = [{ ...day2, id: 'f5.day1', title: '五月十一日筆記：證人' }, { ...day1, id: 'f5.day2', title: '五月二十日筆記：物證和書證' }, { ...day3, id: 'f5.day3', title: '五月二十日筆記：鑑定人和被告' }];
