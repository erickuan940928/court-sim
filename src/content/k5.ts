// 國民法官路線　第七章：評議、宣判、寫判決、上級審，走到結局頁。玩家是審判長。接在 K4 後面，是這條路線的最後一章。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C10～C12、C16，法律依據見 docs/LAW.md L12。
// 表決、刑度、宣判、寫判決、上級審沿用 j5.ts（reuse.ts），旗標一樣寫在 f.j5、verdict、sentence。票數由 verdict.ts 算，九個人的意見在 nine()。
//
// 這一章自己的旗標在 f.k5：start 怎麼開始、silent 2 號說「一定有鬼」、quiet 1 號不說話、order 6 號要先談死刑、secret 保密的說明。
// 國民法官的名單看 f.k3.third：是 'out' 時 3 號的位子坐 reserve_2。5 號的位子一定坐 reserve_1。
import type { CamId, Chapter, Cond, Doc, Effect, Ending, Node, RoleId, RuleId } from '../engine/types';
import { happened, silent, vary } from './deck.ts';
import { nodes as j5, docs as j5docs, ending as j5ending } from './j5.ts';
import { chapter as k4, docs as k4docs } from './k4.ts';
import { nine, room } from './people.ts';
import { reuse } from './reuse.ts';

export const chapter: Chapter = {
  id: 'K5', title: '第七章　評議與判決', order: 7, me: 'presiding', route: 'citizen', after: 'K4', ending: true,
  brief: '你是審判長。帶著八個人討論、表決，宣示判決，再看看上級審怎麼說。',
  start: 'K5.open.010', date: '2027-06-11 16:10', audience: 0, cast: {},
  path: { ...k4.path!, go: '改由國民法官一起審判，進第七章' },
  init: [...k4.init!, ...['E2', 'E13'].map((e): Effect => ({ set: ['ev.' + e + '.investigated', true] })), { set: ['notice.lesser', true] },
    { set: ['f.j4', { fangOath: 'expert', o5: 'overrule', o6: 'sustain', asked: true, pen: true, argued: true, family: true, sargued: true, final: true }] },
    { set: ['f.k4', { term: 'expert', ill: 'let', past: 'explain', mind: 'stop', delib: 'now' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.k5.' + path, value] });
const j = (path: string, value: unknown): Effect => ({ set: ['f.j5.' + path, value] });
const run = (id: RuleId): Effect[] => [{ run: id }];
const is = (path: string, value: unknown): Cond => ({ eq: ['f.k5.' + path, value] });
const j5is = (path: string, value: unknown): Cond => ({ eq: ['f.j5.' + path, value] });
const j5has = (path: string): Cond => ({ flag: 'f.j5.' + path });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...conds: Cond[]): Cond => ({ all: conds });
const used = (item: string): Cond => ({ eq: ['ev.' + item + '.investigated', true] });
const out: Cond = { eq: ['f.k3.third', 'out'] };
const gao: Cond = { flag: 'f.j2.gao' };
const guilty = j5has('guilty'), minor = j5has('minor');
const in5 = { citizen_5: null, reserve_1: 'citizen5' } as const, in35 = { ...in5, citizen_3: null, reserve_2: 'citizen3' } as const;
const at5 = { citizen_5: null, reserve_1: 'meet5' } as const, at35 = { ...at5, citizen_3: null, reserve_2: 'meet3' } as const;
const present = { put: 'defendant', seat: 'cDefendant' } as const;

/** 三位法官在辦公室談的，搬到會議室 */
const TABLE: Partial<Record<CamId, CamId>> = { desk: 'meeting', deskLeft: 'meetJudgeA', deskRight: 'meetJudgeB' };
const table = (nodes: Node[]) => nodes.map(n => n.cam && TABLE[n.cam] ? { ...n, cam: TABLE[n.cam]! } : n);

/** 沿用的段落最後要接到別的地方 */
const to = (nodes: Node[], from: string, next: string) => nodes.map(n => ({ ...n, ...(n.next === from && { next }), ...(n.choices && { choices: n.choices.map(c => c.next === from ? { ...c, next } : c) }) }));

export const nodes: Node[] = vary([
  // ── 開始 ──
  { id: 'K5.open.010', scene: 'briefing', cam: 'meeting', light: 'day', step: '評議', date: '2027-06-11 16:10', set: [{ set: ['role', 'judge.presiding'] }, ...run('open')], next: 'K5.open.012' },
  { id: 'K5.open.012', if: out, fade: true, cam: 'meeting', stage: room(at35), next: 'K5.open.014' },
  { id: 'K5.open.014', if: no(out), fade: true, cam: 'meeting', stage: room(at5), next: 'K5.open.020' },
  { id: 'K5.open.020', cam: 'meeting', law: ['國法§82Ⅱ'], text: '四點十分。九個人圍著桌子坐好，沒有人先開口。大家都看著你。',
    choices: [
      { id: 'rules', text: '先說明評議的原則和順序。', verdict: 'ok', law: ['國法§82Ⅲ', '國法細則§243Ⅰ'],
        why: '評議一開始，審判長要說明無罪推定、檢察官的舉證責任，還有評議怎麼進行。', set: [set('start', 'rules')], next: 'K5.open.040' },
      { id: 'me', text: '先說你的結論：我認為他有罪。', verdict: 'illegal', err: 'ERR_DELIB_PRESSURE', law: ['國法§82Ⅵ', '國法細則§242'],
        why: '國民法官先說，法官後說。審判長一開口就下結論，其他人很難再說不一樣的話。', set: [set('start', 'me')], next: 'K5.open.030' },
      { id: 'hands', text: '先舉手表決，看看大家的想法。', verdict: 'flaw', law: ['國法§82Ⅲ', '國法細則§244Ⅱ'],
        why: '還沒有討論就表決，後面的討論會變成在替自己的票找理由。', set: [set('start', 'hands')], next: 'K5.open.030' },
    ] },
  { id: 'K5.open.030', cam: 'meetJudgeA', who: 'judge_a_plain', law: ['國法§82Ⅵ', '國法細則§243Ⅰ'], text: '審判長，先說明原則吧。然後請國民法官先說，我們三個最後說。', next: 'K5.open.040' },
  { id: 'K5.open.040', cam: 'wall', stage: [{ screen: 'flow' }], who: 'presiding', law: ['國法細則§243Ⅰ①', '國法細則§243Ⅰ②'], text: '證明有罪以前，他就是無罪的。要負責證明的是檢察官，不是他。', next: 'K5.open.045' },
  { id: 'K5.open.045', cam: 'wall', who: 'presiding', law: ['國法§82Ⅵ', '國法細則§243Ⅰ④'], text: '先談有沒有罪，再談判多重。每個人都會輪到，由國民法官先說。', next: 'K5.talk.010' },

  // ── 討論證據 ──
  { id: 'K5.talk.010', cam: 'meet2', step: '討論證據', stage: [{ screen: null }], who: 'citizen_2', text: '我開車開了三十幾年。看到人倒在那裡，怎麼會不叫救護車？', next: 'K5.talk.020' },
  { id: 'K5.talk.020', cam: 'meet6', who: 'citizen_6', text: '我做水電的，扳手我最熟。大家都會摸，上面有他的 DNA，不能算什麼。', next: 'K5.talk.030' },
  { id: 'K5.talk.030', if: used('E4'), cam: 'meet4', who: 'citizen_4', text: '外套上的血，他說是扶人沾到的。我照顧病人，衣服也常常沾到。', next: 'K5.talk.040' },
  { id: 'K5.talk.040', cam: 'meet5', who: 'reserve_1', text: '他拿了公司的錢，這個很清楚。可是欠錢的人那麼多，不是每個人都會殺人。', next: 'K5.talk.050' },
  { id: 'K5.talk.050', if: { eq: ['f.j3.o2', 'overrule'] }, cam: 'meet1', who: 'citizen_1', text: '蔡老闆說只看到外套，沒有看到臉。那不就不知道是誰了嗎？', next: 'K5.talk.052' },
  { id: 'K5.talk.052', if: no({ eq: ['f.j3.o2', 'overrule'] }), cam: 'meet1', who: 'citizen_1', text: '蔡老闆說一看就知道是他，說得好肯定。', next: 'K5.talk.060' },
  { id: 'K5.talk.060', if: both(gao, { eq: ['f.j3.o4', 'overrule'] }), cam: 'meet4', who: 'citizen_4', text: '那位高先生也在後巷，還說要讓羅先生怕。這個我一直放不下。', next: 'K5.talk.062' },
  { id: 'K5.talk.062', if: both(gao, no({ eq: ['f.j3.o4', 'overrule'] })), cam: 'meet4', who: 'citizen_4', text: '那位高先生什麼都說忘了。他那天晚上到底在哪裡？', next: 'K5.talk.070' },
  { id: 'K5.talk.070', if: used('E5'), cam: 'meet6', who: 'citizen_6', text: '他自己在警察局都說「後來我有動手」了，這個最清楚吧。', next: 'K5.silent.010' },

  // ── 2 號：「一定有鬼」 ──
  { id: 'K5.silent.010', cam: 'meet2', step: '帶領討論', who: 'citizen_2', text: '還有，問到重要的地方他就不說話。不敢說，一定有鬼。',
    choices: [
      { id: 'gentle', text: '謝謝你說出來。不說話是他的權利，我們看其他的證據。', verdict: 'ok', law: ['刑訴§156Ⅳ', '國法細則§245Ⅱ③', '國法細則§245Ⅲ'],
        why: '誤會法律的時候要導正，但是用寬容的方式。這樣大家才敢繼續說。', set: [set('silent', 'gentle')], next: 'K5.quiet.010' },
      { id: 'harsh', text: '這樣說是錯的，請不要再說這種話。', verdict: 'flaw', law: ['國法細則§245Ⅲ', '國法細則§242'],
        why: '內容沒有錯，說法太重了。被當場糾正過一次，不只是他，其他人也不敢說話了。', set: [set('silent', 'harsh')], next: 'K5.silent.020' },
      { id: 'skip', text: '不回應，請下一位說。', verdict: 'flaw', law: ['刑訴§156Ⅳ', '國法細則§245Ⅱ③'],
        why: '不能用沉默推論有罪。這個誤會不說清楚，可能就變成他投票的理由。', set: [set('silent', 'skip')], next: 'K5.silent.030' },
    ] },
  { id: 'K5.silent.020', if: is('silent', 'harsh'), cam: 'meet2', text: '2 號閉上嘴，把身體往後靠。桌子兩邊都安靜了下來。', next: 'K5.silent.030' },
  { id: 'K5.silent.030', cam: 'meetJudgeB', who: 'judge_b_plain', law: ['刑訴§156Ⅳ'], text: '我第一次聽到也覺得奇怪。不過法律讓他可以不說，所以不能拿來當證據。', next: 'K5.quiet.010' },

  // ── 1 號不說話 ──
  { id: 'K5.quiet.010', cam: 'meet1', who: 'citizen_1', text: '我……沒有意見。你們決定就好。',
    choices: [
      { id: 'slips', text: '發紙條，每個人不寫名字，把想法寫下來。', verdict: 'ok', law: ['國法細則§247Ⅰ④', '國法細則§247Ⅱ'],
        why: '不敢說，不等於沒有想法。用不記名的紙條，是可以採取的作法。', set: [set('quiet', 'slips')], next: 'K5.quiet.040' },
      { id: 'force', text: '請他現在就說，有罪還是無罪。', verdict: 'flaw', law: ['國法細則§247Ⅱ', '國法細則§244Ⅱ'],
        why: '要尊重他的意願，給他時間想。逼出來的答案，不是他真正的判斷。', set: [set('quiet', 'force')], next: 'K5.quiet.020' },
      { id: 'pass', text: '跳過他，其他人說就夠了。', verdict: 'flaw', law: ['國法§82Ⅵ', '國法細則§247Ⅰ①'],
        why: '每一位都要陳述意見。先了解他為什麼不想說，再鼓勵他。', set: [set('quiet', 'pass')], next: 'K5.quiet.020' },
    ] },
  { id: 'K5.quiet.020', cam: 'meetJudgeA', who: 'judge_a_plain', law: ['國法細則§247Ⅰ④'], text: '不急。要不要用寫的？不寫名字，寫什麼都可以。', next: 'K5.quiet.040' },
  { id: 'K5.quiet.040', cam: 'tableTop', stage: [{ lay: 'slips', at: 'table' }], text: '紙條收回來，倒在桌上。你打開第一張：「如果判錯了，怎麼辦？」', next: 'K5.quiet.050' },
  { id: 'K5.quiet.050', cam: 'meetJudgeA', who: 'judge_a_plain', law: ['國法細則§255Ⅰ'], text: '我當法官二十幾年，每一件都這樣問自己。只要還有合理的懷疑，就不能判有罪。', next: 'K5.quiet.060' },
  { id: 'K5.quiet.060', cam: 'meet1', stage: [{ lay: null, at: 'table' }], who: 'citizen_1', text: '那張是我寫的。……好，我也說說我的想法。', next: 'K5.order.010' },

  // ── 6 號：先談死刑 ──
  { id: 'K5.order.010', cam: 'meet6', who: 'citizen_6', text: '兩條人命啊。不如先決定要不要判死刑，其他的再說。',
    choices: [
      { id: 'back', text: '先決定有沒有罪。如果沒有罪，就不用談刑度。', verdict: 'ok', law: ['國法§82Ⅰ', '國法細則§243Ⅰ④'],
        why: '依序討論事實、法律、科刑。順序反過來，會為了想要的刑度去找有罪的理由。', set: [set('order', 'back')], next: 'K5.miss.010' },
      { id: 'yes', text: '好，先看看有幾個人支持死刑。', verdict: 'illegal', err: 'ERR_DELIB_ORDER', law: ['國法§82Ⅰ', '國法細則§274Ⅱ'],
        why: '還沒決定有沒有罪，不能先表決刑度。死刑要在認定有罪之後，單獨表決。', set: [set('order', 'yes')], next: 'K5.order.020' },
      { id: 'mix', text: '有沒有罪和判多重，一起討論比較快。', verdict: 'flaw', law: ['國法§82Ⅰ', '國法細則§245Ⅱ①'],
        why: '兩件事混在一起，很容易因為太生氣，就跳過證據夠不夠的問題。', set: [set('order', 'mix')], next: 'K5.order.020' },
    ] },
  { id: 'K5.order.020', cam: 'meetJudgeB', who: 'judge_b_plain', law: ['國法§82Ⅰ'], text: '等一下。他有沒有做，我們都還沒有決定。先回到這一題。', next: 'K5.miss.010' },

  // ── 審理時漏掉的程序 ──
  { id: 'K5.miss.010', if: j5has('missAny'), cam: 'meetJudgeA', step: '檢查程序', who: 'judge_a_plain', text: '表決以前，我要先提一件事。這幾天的審判程序，有漏。', next: 'K5.miss.020' },
  { id: 'K5.miss.020', if: j5has('miss.calls'), cam: 'meetJudgeA', who: 'judge_a_plain', law: ['刑訴§379⑩'], text: '辯護人聲請的通聯紀錄，已經准許調查了，在法庭上卻沒有讓他說明。', next: 'K5.miss.030' },
  { id: 'K5.miss.030', if: j5has('miss.final'), cam: 'meetJudgeA', who: 'judge_a_plain', law: ['刑訴§290', '刑訴§379⑪'], text: '辯論終結以前，沒有讓被告做最後陳述。', next: 'K5.miss.040' },
  { id: 'K5.miss.040', if: j5has('missAny'), cam: 'meeting', law: ['刑訴§291'], text: '八個人都看著你。這件事要怎麼處理？', next: 'K5.view.010',
    choices: [
      { id: 'again', text: '再開辯論，星期一回到法庭，把漏掉的補完。', verdict: 'ok', law: ['刑訴§291'],
        why: '宣示判決以前，還可以再開辯論。漏掉的程序補完了，判決才站得住。', set: [j('back', 'view')], next: 'K5.again.010' },
      { id: 'leave', text: '不影響結論，繼續評議。', verdict: 'flaw', law: ['刑訴§291', '刑訴§379'],
        why: '這是法律列出來的重大違法，上級審會因此撤銷判決。還來得及補的時候，就應該補。', next: 'K5.miss.050' },
      { id: 'paper', text: '請雙方寄書面意見來補充就好。', verdict: 'flaw', law: ['刑訴§291', '國法§74Ⅰ'],
        why: '證據要在法庭上調查，最後陳述要由被告親口說。寄書面不能代替。', next: 'K5.miss.050' },
    ] },
  { id: 'K5.miss.050', if: both(j5has('missAny'), no(j5has('back'))), cam: 'meetJudgeA', who: 'judge_a_plain', text: '那我把話說在前面。這一點，上級審不會放過。', next: 'K5.view.010' },

  // ── 各自說結論 ──
  { id: 'K5.view.010', cam: 'meeting', step: '有沒有罪', set: run('score'), next: 'K5.view.020' },
  { id: 'K5.view.020', if: j5is('two', 'guilty'), cam: 'meet2', who: 'citizen_2', law: ['國法§82Ⅵ'], text: '我認為是他。分開看都有理由，放在一起就說不通。', next: 'K5.view.022' },
  { id: 'K5.view.022', if: j5is('two', 'not'), cam: 'meet2', who: 'citizen_2', law: ['國法§82Ⅵ'], text: '我還是覺得他怪怪的。可是要我說「已經證明了」，我說不出口。', next: 'K5.view.030' },
  { id: 'K5.view.030', if: j5is('five', 'guilty'), cam: 'meet5', who: 'reserve_1', text: '我一直在找別的可能，找到最後，還是回到他身上。我投有罪。', next: 'K5.view.032' },
  { id: 'K5.view.032', if: j5is('five', 'not'), cam: 'meet5', who: 'reserve_1', text: '後門誰都進得去。我沒有辦法排除別人，我投無罪。', next: 'K5.view.120' },
  ...table(reuse(j5, 'J5.view.020', 'J5.view.032', 'K5', { 'K5.view.032': { next: 'K5.view.170' } })).map(n => ({ ...n, id: n.id.replace('.view.0', '.view.1'), next: n.next!.replace('.view.0', '.view.1') })),
  { id: 'K5.view.170', cam: 'meeting', law: ['國法§83Ⅰ', '國法細則§261'], text: '該表決了。九個人裡要有六票，而且法官和國民法官都要有人同意，才能判有罪。', next: 'K5.vote.luo' },

  // ── 表決 ──
  ...table(reuse(j5, 'J5.vote.luo', 'J5.vote.040', 'K5')).map(n => n.law ? { ...n, law: ['國法§83Ⅰ', ...(n.id.endsWith('.luo') || n.id.endsWith('.he') ? ['國法細則§260', '國法細則§261'] : [])] } : n),
  ...table(reuse(j5, 'J5.vote.050', 'J5.vote.050', 'K5')),
  { id: 'K5.vote.090', cam: 'meeting', branch: [{ if: j5is('kind', 'none'), to: 'K5.none.010' }], next: 'K5.night.010' },

  // ── 再開辯論 ──
  { id: 'K5.again.010', cam: 'meeting', step: '再開辯論', set: run('reopen'), who: 'presiding', law: ['刑訴§291'], text: '請書記官通知大家。星期一早上再開辯論，補完以後，我們再回來評議。', next: 'K5.again.020' },
  { id: 'K5.again.020', if: out, fade: true, scene: 'courtCitizen', cam: 'nine', date: '2027-06-14 09:00', stage: [...nine(in35), present, { gavel: 1 }], law: ['刑訴§291'], text: '星期一早上，每個人又坐回法庭的位子。你敲下法槌，宣示再開辯論。', next: 'K5.again.022' },
  { id: 'K5.again.022', if: no(out), fade: true, scene: 'courtCitizen', cam: 'nine', date: '2027-06-14 09:00', stage: [...nine(in5), present, { gavel: 1 }], law: ['刑訴§291'], text: '星期一早上，每個人又坐回法庭的位子。你敲下法槌，宣示再開辯論。', next: 'K5.again.050' },
  { id: 'K5.again.050', if: j5has('miss.calls'), cam: 'cScreen', stage: [{ screen: 'calls' }], who: 'defender', law: ['國法§74Ⅰ'], text: '這是上次沒有調查的通聯紀錄。晚上十點零二分，高啟仁的機車經過後巷。', next: 'K5.again.055' },
  { id: 'K5.again.055', if: j5has('miss.calls'), cam: 'cDefender', stage: [{ screen: null }], who: 'defender', text: '那個時候，被告還在車上和太太講電話。', next: 'K5.again.060' },
  { id: 'K5.again.060', if: no({ flag: 'notice.lesser' }), cam: 'cDefendant', set: [j('told', true)], who: 'presiding', law: ['刑訴§95Ⅰ①'], text: '本案也可能構成傷害致死罪。請被告和雙方一併辯論。', next: 'K5.again.065' },
  { id: 'K5.again.065', if: j5has('told'), cam: 'cDefender', who: 'defender', text: '被告沒有動手。不管是哪一個罪名，都不成立。', next: 'K5.again.070' },
  { id: 'K5.again.070', cam: 'cDefendant', set: run('cure'), who: 'presiding', law: ['刑訴§290'], text: '辯論終結以前，被告還有沒有最後要說的話？', next: 'K5.again.075' },
  { id: 'K5.again.075', if: j5has('miss.final'), cam: 'cDefendant', who: 'defendant', text: '上次我來不及說。我沒有救他們，轉身就走。這件事，我對不起羅小姐。', next: 'K5.again.080' },
  { id: 'K5.again.080', if: no(j5has('miss.final')), cam: 'cDefendant', who: 'defendant', text: '該說的，我都說了。我沒有殺人。', next: 'K5.again.090' },
  { id: 'K5.again.090', cam: 'nineBench', who: 'presiding', law: ['國法§81'], text: '辯論終結。休庭之後，接著評議。', next: 'K5.again.100' },
  { id: 'K5.again.100', if: out, fade: true, scene: 'briefing', cam: 'meeting', step: '評議', date: '2027-06-14 10:40', stage: room(at35), text: '九個人回到會議室。漏掉的已經補上了，沒有人覺得多走這一趟是浪費時間。', next: 'K5.again.102' },
  { id: 'K5.again.102', if: no(out), fade: true, scene: 'briefing', cam: 'meeting', step: '評議', date: '2027-06-14 10:40', stage: room(at5), text: '九個人回到會議室。漏掉的已經補上了，沒有人覺得多走這一趟是浪費時間。', next: 'K5.again.110' },
  { id: 'K5.again.110', cam: 'meeting', branch: [{ if: j5is('back', 'view'), to: 'K5.view.010' }], next: 'K5.night.010' },

  // ── 判多重：下一個上班日接著評議 ──
  { id: 'K5.night.010', if: out, fade: true, scene: 'briefing', cam: 'meeting', step: '判多重', date: '{f.j5.day} 09:00', stage: room(at35), law: ['國法§84'], text: '當天沒有談完，下一個上班日接著評議。早上九點，九個人都準時到了。', next: 'K5.night.020' },
  { id: 'K5.night.020', if: no(out), fade: true, scene: 'briefing', cam: 'meeting', step: '判多重', date: '{f.j5.day} 09:00', stage: room(at5), law: ['國法§84'], text: '當天沒有談完，下一個上班日接著評議。早上九點，九個人都準時到了。', next: 'K5.night.030' },
  { id: 'K5.night.030', if: j5has('any.murder'), cam: 'wall', stage: [{ screen: 'terms' }], who: 'presiding', law: ['國法細則§263Ⅰ', '刑法§271Ⅰ'], text: '先說明範圍。殺人罪，一罪可以判死刑、無期徒刑，或十年以上有期徒刑。', next: 'K5.night.040' },
  { id: 'K5.night.040', cam: 'meet6', stage: [{ screen: null }], who: 'citizen_6', text: '兩個人就這樣沒了，羅小姐才二十四歲。我覺得要判很重。', next: 'K5.night.050' },
  { id: 'K5.night.050', cam: 'meet4', who: 'citizen_4', text: '我想到他太太。他沒有前科，也不是天生的壞人。我會判輕一點。', next: 'K5.night.060' },
  { id: 'K5.night.060', if: j5is('five', 'not'), cam: 'meet5', who: 'reserve_1', law: ['國法§82Ⅶ'], text: '我上次投的是無罪。這一題，我也要說意見嗎？', next: 'K5.night.062' },
  { id: 'K5.night.062', if: j5is('five', 'not'), cam: 'meet5', who: 'presiding', law: ['國法§82Ⅶ'], text: '要。罪名已經決定了，接下來每個人都要對刑度表示意見。', next: 'K5.pen.010' },
  ...table(reuse(j5, 'J5.pen.010', 'J5.pen.220', 'K5')).map(n => n.widget || n.board ? { ...n, law: ['國法§83Ⅲ', '國法§83Ⅳ'] } : n),
  ...table(reuse(j5, 'J5.death.luo', 'J5.death.120', 'K5', {
    'K5.death.042': { text: '莊惟中很久沒有說話。最後，他點了頭。2 號、4 號和 6 號，也說了同意。' },
    'K5.death.050': { text: '三位法官都同意，加上三位國民法官，一共六票。這一罪，判處死刑。', law: ['國法§83Ⅲ', '憲判8'] },
    'K5.death.055': { text: '沒有到死刑的門檻，不能判死刑。你的這一票，算進次重的意見。', law: ['國法§83Ⅲ', '憲判8'] },
    'K5.death.090': { text: '死刑剛才表決過了，沒有通過。這一票，一樣算進次重的意見。' },
  })),
  ...table(reuse(j5, 'J5.sum.010', 'J5.sum.040', 'K5', { 'K5.sum.040': { next: 'K5.main.010' } })),

  // ── 主文裡還要決定的事：褫奪公權、沒收 ──
  { id: 'K5.main.010', cam: 'meeting', step: '寫主文', set: run('paper'), text: '刑度決定了。主文裡，還有褫奪公權和沒收要一起決定。', next: 'K5.write.210' },
  ...to(table(reuse(j5, 'J5.write.210', 'J5.write.230', 'K5')), 'K5.write.240', 'K5.main.020'),
  { id: 'K5.main.020', branch: [{ if: no(guilty), to: 'K5.none.010' }], next: 'K5.say.001' },

  // ── 無罪：在押的被告怎麼處理 ──
  { id: 'K5.none.010', cam: 'meeting', step: '寫主文', set: [...run('paper')], next: 'K5.none.012' },
  { id: 'K5.none.012', if: no(j5has('back')), set: [j('day', '2027-06-11'), j('hour', '18:40')], next: 'K5.none.014' },
  { id: 'K5.none.014', if: j5is('back', 'view'), set: [j('day', '2027-06-14'), j('hour', '15:00')], next: 'K5.none.020' },
  { id: 'K5.none.020', cam: 'meet1', who: 'citizen_1', text: '所以他沒有罪。那羅小姐怎麼辦？', next: 'K5.none.030' },
  { id: 'K5.none.030', cam: 'meetJudgeB', who: 'judge_b_plain', text: '我們沒有說他沒做，是證據還不夠。這句話，等一下要好好說給羅小姐聽。', next: 'K5.free.020' },
  ...to(table(reuse(j5, 'J5.free.020', 'J5.free.025', 'K5', { 'K5.free.025': { cam: 'meetJudgeB', who: 'judge_b_plain', text: '判了無罪就不能再關他。要不要具保也沒有問過他，當庭釋放吧。' } })), 'K5.free.030', 'K5.say.001'),

  // ── 宣判 ──
  { id: 'K5.say.001', cam: 'meetJudgeA', who: 'judge_a_plain', law: ['國法§86Ⅰ'], text: '評議結束，就要馬上宣判。請書記官通知大家到庭。', next: 'K5.say.005' },
  { id: 'K5.say.005', if: out, fade: true, scene: 'courtCitizen', cam: 'nine', light: 'day', step: '宣判', date: '{f.j5.day} {f.j5.hour}', stage: [...nine(in35), present, { all: 'stand' }], law: ['國法§86Ⅰ', '法組§84Ⅳ'], text: '「起立！」法庭裡的人都站了起來。九個人走上法檯，沒有人說話。', next: 'K5.say.010' },
  { id: 'K5.say.010', if: no(out), fade: true, scene: 'courtCitizen', cam: 'nine', light: 'day', step: '宣判', date: '{f.j5.day} {f.j5.hour}', stage: [...nine(in5), present, { all: 'stand' }], law: ['國法§86Ⅰ', '法組§84Ⅳ'], text: '「起立！」法庭裡的人都站了起來。九個人走上法檯，沒有人說話。', next: 'K5.say.020' },
  ...reuse(j5, 'J5.say.020', 'J5.say.114', 'K5', {
    'K5.say.020': { text: '主文已經寫好，放在你的面前。你要怎麼宣示？', law: ['國法§86Ⅱ'] },
    'K5.say.066': { text: '梁書瑜低聲告訴他，判決書一個月內會寄到。他要的答案，今天沒有人說給他聽。' },
    'K5.say.114': { next: 'K5.bye.010' },
  }),

  // ── 說再見 ──
  { id: 'K5.bye.010', if: out, fade: true, scene: 'briefing', cam: 'meeting', step: '說再見', stage: room(at35), law: ['國法§38①'], text: '最後一次回到會議室。宣判之後，國民法官的職務就結束了。', next: 'K5.bye.020' },
  { id: 'K5.bye.020', if: no(out), fade: true, scene: 'briefing', cam: 'meeting', step: '說再見', stage: room(at5), law: ['國法§38①'], text: '最後一次回到會議室。宣判之後，國民法官的職務就結束了。', next: 'K5.bye.030' },
  { id: 'K5.bye.030', cam: 'meet2', who: 'citizen_2', text: '回去以後，家人一定會問。我可以說什麼？',
    choices: [
      { id: 'feel', text: '可以談心得和法庭上公開的事。誰說了什麼、投了什麼，永遠不能說。', verdict: 'ok', law: ['國法§85Ⅰ', '國法細則§19Ⅳ⑨', '國法§97Ⅰ'],
        why: '評議的經過和每個人的意見要保密，洩漏有刑責。參與的心得、公開法庭上的事，可以說。', set: [set('secret', 'feel')], next: 'K5.bye.050' },
      { id: 'none', text: '什麼都不能說，連當過國民法官都不行。', verdict: 'flaw', law: ['國法細則§19Ⅳ②', '國法細則§19Ⅳ⑨'],
        why: '保密的是評議的經過。心得和公開的事可以說，不用一個人悶著。', set: [set('secret', 'none')], next: 'K5.bye.040' },
      { id: 'later', text: '等判決確定以後，就可以全部說了。', verdict: 'flaw', law: ['國法§85Ⅰ', '國法§97Ⅰ'],
        why: '評議秘密沒有期限。判決確定以後說出去，一樣有刑責。', set: [set('secret', 'later')], next: 'K5.bye.040' },
    ] },
  { id: 'K5.bye.040', cam: 'meetJudgeB', who: 'judge_b_plain', law: ['國法§85Ⅰ', '國法細則§19Ⅳ⑨'], text: '心得可以說。評議的時候誰說了什麼、怎麼投票，永遠都要保密。', next: 'K5.bye.050' },
  { id: 'K5.bye.050', cam: 'meet1', who: 'citizen_1', text: '剛來的時候，我只想趕快回去開店。現在……我很高興我有來。', next: 'K5.bye.060' },
  { id: 'K5.bye.060', cam: 'meeting', text: '他們互相點點頭。這幾天，他們一直用號碼稱呼彼此。', next: 'K5.write.010' },

  // ── 寫判決 ──
  { id: 'K5.write.010', fade: true, scene: 'office', cam: 'deskTop', light: 'night', step: '寫判決', date: '2027-06-28 21:30', stage: [{ clear: true }, { lay: 'draft', at: 'desk' }], set: run('paper'), law: ['國法§86Ⅳ', '國法§87'],
    text: '宣判後三十日內要交出判決書。理由由法官來寫，辦公室只剩下你和草稿。', branch: [{ if: no(guilty), to: 'K5.free.005' }], next: 'K5.write.020' },
  ...to(reuse(j5, 'J5.write.020', 'J5.write.200', 'K5'), 'K5.write.210', 'K5.write.240'),
  ...reuse(j5, 'J5.write.240', 'J5.write.400', 'K5', { 'K5.write.400': { law: ['國法§87', '國法細則§288Ⅱ'], text: '你在最後寫上「本件經國民法官全體參與審判」。三位法官簽名，國民法官不用簽。', next: 'K5.up.010' } }),
  { id: 'K5.free.005', if: minor, cam: 'desk', law: ['國法§87'], text: '你投的是有罪。可是判決是九個人一起決定的，理由要照評議的結果寫。', next: 'K5.free.010' },
  ...reuse(j5, 'J5.free.010', 'J5.free.010', 'K5').map(n => ({ ...n, choices: n.choices!.map(c => ({ ...c, next: 'K5.free.030' })) })),
  { id: 'K5.free.030', cam: 'desk', law: ['國法§87'], text: '這份判決，羅以恩也會看到。你把理由又改了一遍，改到他看得懂。', next: 'K5.up.010' },

  // ── 上級審 ──
  ...reuse(j5, 'J5.up.010', 'J5.up.090', 'K5'),
], [
  ['K5.talk.030', happened.open, '外套驗了兩次，第二次沒有結論。他說是扶人沾到的，我的衣服也常常沾到。'],
  ['K5.talk.052', happened.blur, '蔡老闆說一看就知道是他。可是連哪一天，他都不敢保證。'],
  ['K5.talk.060', silent, '那位高先生那天晚上也在後巷，問他做什麼，他不肯說。這個我一直放不下。'],
  ['K5.talk.062', silent, '那位高先生不肯回答。他那天晚上到底在後巷做什麼？'],
]);

const ALL: RoleId[] = ['presiding', 'judge_a', 'judge_b'];
export const docs: Doc[] = [...k4docs, ...j5docs.filter(d => d.id === 'j5.vote').map(d => ({ ...d, id: 'k5.vote', for: ALL })),
  { id: 'k5.again', title: '審判筆錄：再開辯論（節本）', for: ALL, if: j5has('cured'), body: [{ if: j5has('miss.calls'), text: '調查通聯紀錄：案發當晚 22:02，高啟仁的機車經過後巷。' }, { if: j5has('told'), text: '告知被告可能構成傷害致死罪，雙方一併辯論。' }, '被告做最後陳述。'] },
  { id: 'k5.paper', title: '宣示的主文', for: ALL, if: j5has('how'), body: ['{f.j5.main.all}', { if: guilty, text: '國民法官法庭評議之後，認定被告有罪。' }, { if: no(guilty), text: '不能證明被告犯罪，應該判決無罪。' }] }];
export const ending: Ending = j5ending;
