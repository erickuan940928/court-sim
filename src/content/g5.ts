// 檢察官線　第五章（三位法官審理的版本，P16d，CASE C45）。第四章辯護人的聲請獲准才會走到。2027 年 5 月 11 日、20 日。
// 證人說的話、選項、評價、旗標（f.a5）都沿用 a5.ts，第六章和判決共用同一套規則。這裡只寫不一樣的地方。內容照搬，不要改字。
import type { Chapter, Doc, Node } from '../engine/types';
import { chapter as a5, docs as a5docs, nodes as from } from './a5.ts';
import { bench, toBench } from './bench.ts';
import { GRANTED } from './f5.ts';

export const chapter: Chapter = {
  ...a5, id: 'G5', title: '第五章　三位法官', route: 'ordinary', start: 'G5.open.010', date: '2027-05-11 09:30', audience: 0,
  brief: '改由三位法官審理。他們開庭前就看過整份卷，可是你還是要在法庭上，把證據一項一項提出來。',
  path: { if: GRANTED, note: '這件案子由國民法官一起審判。這一章是三位法官審理的版本，可以改走這條路線，你在前面的其他決定都會保留。', go: '改由三位法官審理，進第五章', set: [{ set: ['route', 'ordinary'] }] },
  init: a5.init!.map((e) => e.set?.[0] === 'route' ? { set: ['route', 'ordinary'] } : e.set?.[0] === 'f.a4' ? { set: ['f.a4', { fixed: true, open: 'all', visit: 'give', list: 'fine', move: 'yes', nine: 'plain', up: 'accept', send: 'all', e5: 'drop', coat: 'legal', gao: 'agree', prep: 'fair' }] } : e),
};
const DATES: [string, string][] = [['2027-06-09 09:30', '2027-05-11 10:00'], ['2027-06-09', '2027-05-11'], ['2027-06-08 10:30', '2027-05-20 09:30'], ['2027-06-08 13:30', '2027-05-20 10:20'], ['2027-06-10 09:30', '2027-05-20 11:00'], ['2027-06-10 11:00', '2027-05-20 11:40'], ['2027-06-10 14:00', '2027-05-20 14:00']];
const day = (d: string) => { const hit = DATES.find(([a]) => d.startsWith(a)); return hit ? hit[1] + d.slice(hit[0].length) : d; };
const first = from.find((n) => n.id === 'A5.ev.240')!.next!.replace('A5.', 'G5.');

export const nodes: Node[] = toBench(from, 'A5', 'G5', {
  // ── 開庭：沒有開審陳述，檢察官陳述起訴的要旨 ──
  'open.010': { date: '2027-05-11 09:30', stage: bench({ gavel: 1 }), text: '審判長敲下法槌。法檯上只有三位法官，桌上放著你送去的卷。' },
  'open.030': { text: '請檢察官陳述起訴的要旨。' },
  'open.040': { text: '你站起來。三位法官都看過卷了。你要怎麼說？', choices: {
    plan: { why: '起訴的要旨是告訴法院：你要證明什麼、用什麼證據。證據可不可信，留到最後再辯論。' },
    sure: { text: '說他就是兇手，卷裡寫得很清楚，請法院直接看卷。', why: '卷裡有的，不等於證明了。證據要在法庭上調查過，讓對方有機會表示意見，才能拿來判決。' },
    police: { why: '那份警詢筆錄已經不能用了。法官雖然看過，你也不能再拿出來說，判決更不能寫進去。' } } },
  'open.055': { text: '檢察官，請停止。那句話不是證據，法院不會拿來判斷。請書記官記明筆錄。' },
  'open.057': { text: '莊惟中抬頭看了你一眼，把卷翻到別的地方。話說出口，就收不回來了。' },
  'open.060': { text: '檢察官，現在還沒有調查證據。請說明起訴的範圍就好。' },
  'open.075': { cam: 'prosecutor', stage: [], text: '你把起訴書翻到第一頁，唸得很慢。旁聽席沒有一點聲音。' },
  'open.080': { cam: 'prosecutor', stage: [], text: '被告在印刷廠殺害羅永峻和何素雲，涉犯兩個殺人罪。他為什麼去、幾點離開，檢方都會提出證據。' },
  'open.090': { cam: 'defender', stage: [], text: '被告到過工廠，也拿走帳冊，我們不爭執。人不是他打死的。', next: first },

  // ── 5/11 證人 ──
  'ruan.010': { text: '阮氏秋和通譯黎明珠都具結了。這是你聲請的證人，由你先問。' },
  'cai.020': { choices: { open: { why: '讓他照順序說。法官看過筆錄，可是沒有看過他說話的樣子。慢慢說，才聽得出哪裡是他真的記得的。' } } },
  'cai.066': { cam: 'judges', text: '三位法官都抬起頭看你。沒有人寫字。' },
  'gao.080': { cam: 'judgeRight', who: 'judge_b', stage: [], text: '我想問證人：這半年，檢察官有沒有找你問過這件事？' },
  'gao.090': { stage: [] },
  'alley.000': { next: 'G5.ev.010' },
  'alley.100': { next: 'G5.ev.010' },

  // ── 5/20 物證、書證，再來是鑑定人和被告 ──
  'ev.010': { stage: bench({ gavel: 1 }, { lay: 'wrench', at: 'exhibit' }) },
  'ev.020': { cam: 'judgeLeft', who: 'judge_a', stage: [], text: '我想先問清楚：上面驗到了什麼？平常是誰在用？' },
  'ev.030': { stage: [], choices: {
    both: { why: '對你不利的部分也要說。法官就算在卷裡看過，也要在法庭上聽你說清楚，對方才能表示意見。' },
    half: { why: '這句話沒有說謊，卻會誤導人。法官手上就有鑑定報告，馬上會想，你為什麼漏掉另一半。' } } },
  'ev.130': { text: '外套已經被排除，你一個字都不能提。法官知道它在卷裡，你也知道。' },
  'ev.200': { choices: { gist: { why: '書證原則上要宣讀。雙方同意、法院也認為適當，就可以說明要旨。說得清楚，比全部唸完有用。' }, full: { why: '宣讀是法律的原則，沒有錯。可是八十七頁都是數字，法官看過了，唸完也不會更清楚。' } } },
  'ev.210': { cam: 'judgeRight', text: '唸到第三十頁，葉沛琪把筆放下，看了一眼牆上的時鐘。' },
  'ev.240': { next: 'G5.fang.010' },
  'led.040': { cam: 'judgeLeft', text: '莊惟中把兩個數字寫在一起，算出差了多少。' },
  'fang.010': { stage: [{ lay: null, at: 'exhibit' }, { screen: null }, { put: 'expert_fang', seat: 'witness' }], text: '法醫師方靜儀具結之後，轉過來等你發問。' },
  'fang.020': { text: '這不是我能回答的。我只能說明，傷口是什麼樣子。' },
  'shen.020': { choices: { open: { why: '這是所有人心裡的疑問。讓他自己回答，法官才能判斷他說的可不可信。' }, silent: { why: '保持緘默是他的權利，不能拿來推斷有罪。法官不能這樣想，你也不能這樣問。' } } },
  'shen.030': { text: '這個問題不適當。被告可以保持緘默，法院也不會因為這樣就認為他有罪。' },
  'shen.040': { text: '這和本案無關，被告不用回答。這句話，法院不會考慮。' },
  'shen.070': { text: '沒有人說話。葉沛琪看著沈柏舟，看了很久，再轉過來看你。' },
  'end.010': { step: '證據調查完畢', text: '梁檢察官，兩次開庭我都聽完了。你自己覺得，是他嗎？' },
  'end.020': { text: '等一下就要辯論，我會把證據說清楚。說得通的、說不通的，都會說。' },
}, [[/讓國民法官/g, '讓法官'], [/國民法官/g, '法官'], [/九個人/g, '三位法官'], [/，大家每天都在用/g, '，廠裡的人每天都在用'], [/請大家聽完再判斷/g, '請法院調查完再判斷'], [/請各位只聽/g, '法院只看'], [/各位請只聽他親眼看到的事/g, '法院只會採用他親眼看到的事'], [/請大家不要相信/g, '請法院不要相信'], [/辯方請大家看/g, '辯方請法院看'], [/兩份報告都請各位看/g, '兩份報告都請法院看'], [/大家會/g, '法官會'], [/大家聽得/g, '法官聽得'], [/讓大家/g, '讓法官'], [/大家面前/g, '法官面前'], [/不讓大家知道/g, '不讓法官知道'], [/請各位/g, '請法院']]).map((n) => ({ ...n, ...(n.date && { date: day(n.date) }) }));

const day1 = a5docs[0]!, day2 = a5docs[1]!, day3 = a5docs[2]!;
export const docs: Doc[] = [{ ...day2, id: 'g5.day1', title: '五月十一日筆記：證人' }, { ...day1, id: 'g5.day2', title: '五月二十日筆記：物證和書證' }, { ...day3, id: 'g5.day3', title: '五月二十日筆記：鑑定人和被告' }];
