// 書記官線　第三章：判決以後。玩家是書記官鄒雅雯，2027 年 6 月 11 日宣判前到 2028 年 5 月。最後一章，走到結局頁。
// 第一審的結果由 trialC 決定（CASE C37），第二章結束時已經算好。書記官不知道真相，也不知道評議的內容。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C37。
//
// 旗標（f.c3）：tidy 'now' | 'pile'  整理期限    seal 'zhuang' | 'stamp' | 'hold'  審判長不能簽名    play 'send' | 'closed' | 'sneak'  聲請核對錄音
//   fixed true  核對以後更正過    mend 'show' | 'over'  怎麼更正    give 'form' | 'copy' | 'deny'  羅以恩要錄音
//   typo 'court' | 'self' | 'skip'  判決寫錯日期    post 'all' | 'one' | 'late'  送達    late 'warden' | 'back'  看守所轉來的上訴    why 'take' | 'back'  沒有寫理由的上訴
import type { Chapter, Cond, Doc, Effect, Ending, Node, StageCue } from '../engine/types';
import { silent } from './deck.ts';
import { docs as before, chapter as c2 } from './c2.ts';
import { ending as j5ending } from './j5.ts';
import { nine as bench } from './people.ts';

const set = (path: string, value: unknown): Effect => ({ set: ['f.c3.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.c3.' + path, value] });
const was = (path: string, value: unknown): Cond => ({ eq: ['f.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...all: Cond[]): Cond => ({ all });
const any = (...any: Cond[]): Cond => ({ any });
const found: Cond = { eq: ['verdict.luo', 'murder'] };
const T = (t: 'A' | 'B' | 'C'): Cond => ({ eq: ['truth', t] });

/** 核對錄音時會被找出來的地方 */
const wrong = { strike: no(was('c2.strike', 'keep')), cai: no(was('c2.cai', 'about')), face: no(was('c2.face', 'all')), hush: no(was('c2.hush', 'quiet')), last: no(was('c2.last', 'word')) };
const bad = any(...Object.values(wrong));
const nine: StageCue[] = bench().filter((c) => !('put' in c && c.put === 'clerk'));
const desk: StageCue[] = [{ clear: true }];

export const chapter: Chapter = {
  id: 'C3', title: '第三章　判決以後', order: 3, line: 'clerk', after: 'C2', me: 'clerk', ending: true,
  brief: '法庭空了，你的工作還沒有結束。整理、簽名、送達、上訴。之前寫錯的地方，會有人來問你。',
  start: 'C3.tidy.010', date: '2027-06-11 16:30', audience: 0, cast: {},
  titles: { ...c2.titles, clerk_inv: '地檢署書記官', daughter: '訴訟參與人' },
  init: [...c2.init!, ...['E1', 'E2', 'E3', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: [`ev.${e}.investigated`, true] })),
    { set: ['f.c2', { names: 'number', strike: 'keep', favor: 'no', ruan: 'word', fix: 'both', nod: 'act', cai: 'about', face: 'all', obj: 'all', gao: 'both', term: 'ask', hush: 'quiet', juror: 'no', end: 'tell', last: 'word',
      t: { strike: '檢察官提及警詢內容。辯護人異議。審判長諭知不得作為判斷依據', ruan: '他說：「你不要逼我。」', fix: '通譯更正：應為「罵得更大聲」', nod: '（證人搖頭）', cai: '十點出頭，隔壁有人吵架，還有「鏗」一聲', face: '十點四十左右，深色外套男子上車離開，沒看到臉', obj: '檢察官問走得快是否因做壞事。辯護人異議：要求推測。審判長：異議有理由', gao: '證人答：有去後巷買菸，沒有進工廠。之前不說是怕麻煩', term: '造成顱骨凹陷性骨折', hush: '被告答：（沉默約二十秒）我怕。', last: '被告答：我拿了公司的錢，是我不對。我沒有殺人。對不起，以恩' } }] },
    { run: 'trialC' }, { run: 'paper' }],
};

export const nodes: Node[] = [
  // ── 6/11 評議的時候 ──
  { id: 'C3.tidy.010', scene: 'clerkRoom', cam: 'crTop', light: 'day', step: '三天', date: '2027-06-11 16:30', stage: [...desk, { lay: 'minutesBook', at: 'desk' }], set: [{ set: ['role', 'clerk'] }, { set: ['f.c3', {}] }, { run: 'appeal' }], law: ['刑訴§45'], text: '九個人還在評議。你桌上放著四天的筆錄。六月八日那一份，今天是第三天了。',
    choices: [
      { id: 'now', text: '先整理六月八日的，今天弄完再走。', verdict: 'ok', law: ['刑訴§45'],
        why: '審判筆錄要在每次開庭後三日內整理好。是每一次，不是全部開完才開始算。', set: [set('tidy', 'now')], next: 'C3.tidy.020' },
      { id: 'pile', text: '四天的一起整理比較順，下星期再做。', verdict: 'flaw', law: ['刑訴§45', '刑訴§44-1Ⅱ'],
        why: '期限是一天一天分開算的。過了幾天，你也不會記得黃色那一行是什麼意思。', set: [set('tidy', 'pile')], next: 'C3.tidy.030' },
    ] },
  { id: 'C3.tidy.020', if: is('tidy', 'now'), cam: 'crTop', stage: [{ lay: 'audioPlayer', at: 'desk' }], text: '你戴上耳機，從第一天早上九點開始聽。窗外的天色慢慢變了。', next: 'C3.say.010' },
  { id: 'C3.tidy.030', if: is('tidy', 'pile'), cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], text: '書記官長打電話來：「第一天的筆錄，辯護人在問了。今天是第三天喔。」', next: 'C3.say.010' },

  // ── 宣判 ──
  { id: 'C3.say.010', fade: true, scene: 'courtCitizen', cam: 'recView', step: '宣判', date: '{f.j5.day} {f.j5.hour}', stage: [...nine, { put: 'defendant', seat: 'cDefendant' }, { write: null }, { write: '宣示判決筆錄' }], law: ['國法§86Ⅱ', '刑訴§44Ⅰ⑬'], text: '你坐回同一個位子。背後的椅子響了一陣，九個人都坐下了。', next: 'C3.say.020' },
  { id: 'C3.say.020', cam: 'chief', who: 'presiding', law: ['國法§86Ⅱ'], text: '主文：{f.j5.main.a}', next: 'C3.say.030' },
  { id: 'C3.say.030', if: { flag: 'f.j5.main.b' }, cam: 'chief', who: 'presiding', text: '{f.j5.main.b}', next: 'C3.say.040' },
  { id: 'C3.say.040', cam: 'recTop', stage: [{ write: '主文：{f.j5.main.a}' }], law: ['刑訴§44Ⅰ⑬'], text: '你跟著打。這一次沒有選擇，一個字都不能差。', next: 'C3.say.050' },
  { id: 'C3.say.050', if: found, cam: 'cDefendant', text: '沈柏舟低著頭，沒有動。你的游標停在句點後面，沒有人要你記他的表情。', next: 'C3.say.060' },
  { id: 'C3.say.060', if: no(found), cam: 'cVictim', text: '羅以恩站起來，又坐下去。你的游標停在句點後面，沒有人要你記他的表情。', next: 'C3.say.070' },
  { id: 'C3.say.070', cam: 'nine', text: '這是你第一次轉過頭，好好看他們九個人。有人在哭。你不知道是為了誰。', next: 'C3.seal.010' },

  // ── 6/15 簽名 ──
  { id: 'C3.seal.010', fade: true, scene: 'clerkRoom', cam: 'crTop', step: '簽名', date: '2027-06-15 09:30', stage: [...desk, { lay: 'minutesBook', at: 'desk' }], law: ['刑訴§46'], text: '最後一天的筆錄好了，只差審判長簽名。他昨天半夜住院，這個星期都不能來。',
    choices: [
      { id: 'zhuang', text: '請資深的陪席法官莊惟中簽名，寫明審判長為什麼不能簽。', verdict: 'ok', law: ['刑訴§46'],
        why: '審判長有事故，由資深陪席法官簽名，並且附記事由。看的人就知道為什麼不是他簽的。', set: [set('seal', 'zhuang')], next: 'C3.seal.020' },
      { id: 'stamp', text: '他的章在抽屜裡，先幫他蓋上去。', verdict: 'illegal', err: 'ERR_FALSE_RECORD', law: ['刑訴§46', '刑法§213'],
        why: '簽名代表他看過，也同意這樣記。他沒有看過，這個章就是假的。', set: [set('seal', 'stamp')], next: 'C3.seal.030' },
      { id: 'hold', text: '先放著，等他回來再簽。', verdict: 'flaw', law: ['刑訴§45', '刑訴§46'],
        why: '法律已經想到這種情形了，不用等。雙方也在等著看筆錄，才能決定要不要聲請更正。', set: [set('seal', 'hold')], next: 'C3.seal.040' },
    ] },
  { id: 'C3.seal.020', if: is('seal', 'zhuang'), cam: 'crVisitor', stage: [{ put: 'judge_a_plain', seat: 'crVisitor' }, { hold: 'paper', who: 'judge_a_plain' }], who: 'judge_a_plain', text: '我先看完再簽。……你連蔡先生說「鏗」都記了。', next: 'C3.play.010' },
  { id: 'C3.seal.030', if: is('seal', 'stamp'), cam: 'crVisitor', stage: [{ put: 'judge_a_plain', seat: 'crVisitor' }, { hold: 'paper', who: 'judge_a_plain' }], who: 'judge_a_plain', law: ['刑訴§46'], text: '他人在醫院，這個章是誰蓋的？作廢，重印一份。我來簽，把事由寫清楚。', next: 'C3.play.010' },
  { id: 'C3.seal.040', if: is('seal', 'hold'), cam: 'crVisitor', stage: [{ put: 'judge_a_plain', seat: 'crVisitor' }, { hold: 'paper', who: 'judge_a_plain' }], who: 'judge_a_plain', law: ['刑訴§46'], text: '不用等他。這種時候由我來簽，下面註明他住院就可以了。', next: 'C3.play.010' },

  // ── 6/16 核對錄音 ──
  { id: 'C3.play.010', fade: true, cam: 'crTop', step: '核對錄音', date: '2027-06-16 10:00', stage: [...desk, { lay: 'petition', at: 'desk' }], law: ['刑訴§44-1Ⅱ'], text: '一份聲請狀：請求播放審判期日的錄音，核對筆錄。辯論終結到今天是第五天。', next: 'C3.play.020' },
  { id: 'C3.play.020', if: found, cam: 'crVisitor', stage: [{ put: 'defender_plain', seat: 'crVisitor' }], who: 'defender_plain', law: ['刑訴§44-1Ⅱ'], text: '我不是不相信你。只是當事人的每一句話，我都要對過。', next: 'C3.play.030' },
  { id: 'C3.play.030', if: no(found), cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'prosecutor', voice: true, law: ['刑訴§44-1Ⅱ'], text: '我要準備上訴，得先確定證人到底說了什麼。不是不相信你。', next: 'C3.play.040' },
  { id: 'C3.play.040', cam: 'crTop', stage: [{ lay: 'petition', at: 'desk' }], law: ['刑訴§44-1Ⅱ'], text: '你看著那份聲請狀。',
    choices: [
      { id: 'send', text: '收下來，送給法官，安排時間請雙方一起聽。', verdict: 'ok', law: ['刑訴§44-1Ⅱ'],
        why: '辯論終結後七日內可以聲請。聽錄音、更正，都由法院安排，雙方都看得到。', set: [set('play', 'send')], next: 'C3.play.050' },
      { id: 'closed', text: '「法官已經簽名了，不能再改。」', verdict: 'flaw', law: ['刑訴§44-1Ⅱ', '刑訴§46'],
        why: '簽了名也可能有錯，法律才會留下核對錄音的程序。今天是第五天，還沒有過期。', set: [set('play', 'closed')], next: 'C3.play.060' },
      { id: 'sneak', text: '先收下來，今晚自己把有錯的地方改掉。', verdict: 'illegal', err: 'ERR_FALSE_RECORD', law: ['刑訴§44-1Ⅱ', '刑法§213'],
        why: '你是想改成對的。但是簽過名的筆錄偷偷變了，別人就再也不知道哪一份才是真的。', set: [set('play', 'sneak')], next: 'C3.play.070' },
    ] },
  { id: 'C3.play.050', if: is('play', 'send'), cam: 'clerkRoom', stage: [{ remove: 'defender_plain' }, { lay: null, at: 'desk' }], text: '法官批了「准」。六月十八日上午，大家一起聽。', next: 'C3.hear.010' },
  { id: 'C3.play.060', if: is('play', 'closed'), cam: 'crTop', stage: [{ remove: 'defender_plain' }, { lay: 'deskPhone', at: 'desk' }], text: '莊惟中打電話來：「可以聲請的，還在七天以內。你安排一下，六月十八日聽。」', next: 'C3.hear.010' },
  { id: 'C3.play.070', if: is('play', 'sneak'), cam: 'crTop', stage: [{ remove: 'defender_plain' }, { lay: 'minutesBook', at: 'desk' }], law: ['刑訴§46'], text: '你打開檔案，看到最後一頁莊惟中的簽名。你把檔案關掉，隔天把聲請狀送上去。', next: 'C3.hear.010' },
  { id: 'C3.hear.010', fade: true, scene: 'courtCitizen', cam: 'cDefense', date: '2027-06-18 10:00', stage: [{ clear: true }, { put: 'judge_a', seat: 'judgeA' }, { put: 'prosecutor', seat: 'cProsecutor' }, { put: 'defender', seat: 'cDefender' }, { write: null }], text: '法庭裡只有四個人。你按下播放，把筆錄放在旁邊，一行一行對。', next: 'C3.hear.020' },
  { id: 'C3.hear.020', if: no(was('c1.rec', 'fix')), cam: 'recView', law: ['刑訴§44-1Ⅰ'], text: '喇叭裡都是沙沙聲。那天晚上你聽到的雜音，錄滿了整個第一天。', next: 'C3.hear.030' },
  { id: 'C3.hear.030', if: no(was('c1.rec', 'fix')), cam: 'judgeA', who: 'judge_a', law: ['刑訴§44-1Ⅰ'], text: '聽得到，可是要聽好幾次。……書記官，下次開庭前，請先測試。', next: 'C3.hear.040' },
  { id: 'C3.hear.040', if: wrong.strike, cam: 'cDefender', stage: [{ write: '{f.c2.t.strike}' }], who: 'defender', law: ['刑訴§47', '刑訴§44Ⅰ⑪'], text: '停。檢察官第一天說「被告已經承認動手」，我當場異議。筆錄裡沒有這一段。', next: 'C3.hear.050' },
  { id: 'C3.hear.050', if: wrong.cai, cam: 'recTop', stage: [{ write: '{f.c2.t.cai}' }], law: ['刑訴§44-1Ⅱ'], text: '錄音裡，蔡萬壽說：「十點出頭。」你看著螢幕上那一行，耳朵開始發燙。', next: 'C3.hear.060' },
  { id: 'C3.hear.060', if: wrong.face, cam: 'recTop', stage: [{ write: '{f.c2.t.face}' }], law: ['刑訴§44-1Ⅱ'], text: '錄音很小聲，可是聽得到：「沒看到臉啦。」筆錄裡沒有這幾個字。', next: 'C3.hear.070' },
  { id: 'C3.hear.070', if: wrong.hush, cam: 'recTop', stage: [{ write: '{f.c2.t.hush}' }], law: ['刑訴§44-1Ⅱ'], text: '錄音裡是二十秒的安靜，然後是兩個字：「我怕。」他有回答。', next: 'C3.hear.080' },
  { id: 'C3.hear.080', if: wrong.last, cam: 'cDefender', stage: [{ write: '{f.c2.t.last}' }], who: 'defender', law: ['刑訴§44Ⅰ⑫'], text: '最後陳述，他說的是「我沒有殺人」。這裡寫的，不是這個意思。', next: 'C3.hear.090' },
  { id: 'C3.hear.090', if: bad, cam: 'judgeA', who: 'judge_a', law: ['刑訴§44-1Ⅱ'], text: '應該更正。書記官，請你處理。', next: 'C3.hear.120',
    choices: [
      { id: 'show', text: '原來的字留著，旁邊寫更正的內容、日期和依據。', verdict: 'ok', law: ['刑訴§44-1Ⅱ', '刑訴§46'],
        why: '看得到原來寫錯什麼、什麼時候改的。承認自己寫錯，這份筆錄才值得相信。', set: [set('mend', 'show'), set('fixed', true)], next: 'C3.hear.100' },
      { id: 'over', text: '重印一份正確的，把舊的抽掉。', verdict: 'flaw', law: ['刑訴§44-1Ⅱ', '刑訴§54Ⅰ'],
        why: '改對了，但是大家不知道改過。雙方手上已經有舊的影本，會以為有人動過卷。', set: [set('mend', 'over'), set('fixed', true)], next: 'C3.hear.110' },
    ] },
  { id: 'C3.hear.100', if: is('mend', 'show'), cam: 'recTop', stage: [{ write: '（116 年 6 月 18 日核對錄音後更正）' }], text: '你在自己寫錯的字旁邊，簽上自己的名字。', next: 'C3.hear.130' },
  { id: 'C3.hear.110', if: is('mend', 'over'), cam: 'judgeA', stage: [{ write: '（116 年 6 月 18 日核對錄音後更正）' }], who: 'judge_a', law: ['刑訴§54Ⅰ'], text: '舊的不要抽掉。寫錯沒有關係，讓人看不出來寫錯過，才有關係。', next: 'C3.hear.130' },
  { id: 'C3.hear.120', if: no(bad), cam: 'cDefender', stage: [{ write: '（核對錄音，無須更正）' }], who: 'defender', text: '……每一句都一樣。連他停了二十秒，你都寫了。謝謝你。', next: 'C3.hear.130' },
  { id: 'C3.hear.130', cam: 'recView', text: '你把錄音檔收好。同樣的聲音，你已經聽了三次。', next: 'C3.give.010' },

  // ── 6/24 羅以恩 ──
  { id: 'C3.give.010', fade: true, scene: 'clerkRoom', cam: 'crVisitor', step: '錄音', date: '2027-06-24 14:00', stage: [...desk, { put: 'daughter', seat: 'crVisitor' }], who: 'daughter', text: '他最後說了「對不起，以恩」。那時候我在哭，沒有聽清楚。我可以拿到錄音嗎？',
    choices: [
      { id: 'form', text: '請他填聲請書，告訴他要法院許可，也不能放到網路上。', verdict: 'ok', law: ['法組§90-1Ⅰ', '法組§90-4Ⅰ'],
        why: '可以聲請閱覽卷宗的人，能聲請法庭錄音。拿到以後不能散布，先告訴他，也是在保護他。', set: [set('give', 'form')], next: 'C3.give.020' },
      { id: 'copy', text: '他等了那麼久。直接拷貝一份給他。', verdict: 'flaw', law: ['法組§90-1Ⅰ'],
        why: '要不要給，由法院許可。裡面還有證人和國民法官的聲音，他們也需要保護。', set: [set('give', 'copy')], next: 'C3.give.030' },
      { id: 'deny', text: '「錄音只有被告和律師可以聽。」', verdict: 'flaw', law: ['法組§90-1Ⅰ', '刑訴§455-42Ⅱ'],
        why: '他參與了訴訟，也有權利聲請卷證的影本。不知道的時候，先去查，不要先說不行。', set: [set('give', 'deny')], next: 'C3.give.040' },
    ] },
  { id: 'C3.give.020', if: is('give', 'form'), cam: 'crVisitor', stage: [{ hold: 'paper', who: 'daughter' }], who: 'daughter', text: '我不會放上網路。我只是想知道，他說的時候，聲音是什麼樣子。', next: 'C3.typo.010' },
  { id: 'C3.give.030', if: is('give', 'copy'), cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'judge_a_plain', voice: true, law: ['法組§90-1Ⅰ'], text: '錄音先不要給。請他寫聲請書，我今天就批。', next: 'C3.typo.010' },
  { id: 'C3.give.040', if: is('give', 'deny'), cam: 'crVisitor', law: ['法組§90-1Ⅰ'], text: '他走到門口，你翻到那一條，追了出去：「對不起，我說錯了。您可以聲請。」', next: 'C3.typo.010' },

  // ── 7/5 判決正本 ──
  { id: 'C3.typo.010', fade: true, cam: 'crTop', step: '判決正本', date: '2027-07-05 10:00', stage: [...desk, { lay: 'judgment', at: 'desk' }], law: ['國法§86Ⅳ', '刑訴§52Ⅰ'], text: '判決書的原本送來了，三位法官都簽了名。你一頁一頁校對，準備做正本。', next: 'C3.typo.020' },
  { id: 'C3.typo.020', cam: 'crTop', law: ['刑訴§52Ⅰ', '刑訴§227-1Ⅰ'], text: '第七頁有一行，把「十月十六日晚間」寫成了「十月十八日晚間」。只有這一個地方。',
    choices: [
      { id: 'court', text: '不自己改，拿回去給法官，由法院處理更正。', verdict: 'ok', law: ['刑訴§227-1Ⅰ', '刑訴§52Ⅰ'],
        why: '正本要照原本做，一個字都不能不一樣。顯然寫錯的地方，由法院裁定更正。', set: [set('typo', 'court')], next: 'C3.typo.030' },
      { id: 'self', text: '明顯是打錯字，正本直接打成十六日。', verdict: 'flaw', law: ['刑訴§52Ⅰ', '刑訴§227-1Ⅰ'],
        why: '你要在正本上證明「與原本無異」。改了一個字，這句話就不是真的了。', set: [set('typo', 'self')], next: 'C3.typo.040' },
      { id: 'skip', text: '照抄。法官都簽名了，不關你的事。', verdict: 'flaw', law: ['刑訴§227-1Ⅰ'],
        why: '你看到了就說一聲。送出去以後才更正，要再裁定、再送達一次，每個人都要多等。', set: [set('typo', 'skip')], next: 'C3.typo.040' },
    ] },
  { id: 'C3.typo.030', if: is('typo', 'court'), cam: 'crVisitor', stage: [{ put: 'judge_b_plain', seat: 'crVisitor' }], who: 'judge_b_plain', text: '真的耶。我們三個人各看了兩遍，都沒有看到。謝謝你。', next: 'C3.post.010' },
  { id: 'C3.typo.040', if: no(is('typo', 'court')), cam: 'crVisitor', stage: [{ put: 'judge_b_plain', seat: 'crVisitor' }], who: 'judge_b_plain', law: ['刑訴§227-1Ⅰ'], text: '正本第七頁的日期，是不是和原本對不起來？這個要裁定更正，先不要寄。', next: 'C3.post.010' },
  { id: 'C3.post.010', fade: true, cam: 'crTop', step: '送達', date: '2027-07-07 11:00', stage: [...desk, { lay: 'verdictCopy', at: 'desk' }], law: ['刑訴§227Ⅰ', '刑訴§227Ⅱ'], text: '更正的裁定附好了。正本上蓋了法院的印，還有一行字：「與原本無異」。',
    choices: [
      { id: 'all', text: '今天就分別送給被告、辯護人、檢察官，還有羅以恩。', verdict: 'ok', law: ['刑訴§227Ⅰ', '刑訴§227Ⅱ', '刑訴§349'],
        why: '接到原本以後，七日內要送達。上訴的二十日，從每個人各自收到的那一天開始算。', set: [set('post', 'all')], next: 'C3.post.020' },
      { id: 'one', text: '送給辯護人就好，他會告訴被告。', verdict: 'flaw', law: ['刑訴§227Ⅰ', '刑訴§349'],
        why: '被告自己也有上訴的權利，要從他自己收到的那一天開始算。每個人都要送到。', set: [set('post', 'one')], next: 'C3.post.020' },
      { id: 'late', text: '月底再和其他案件一起寄，省郵資。', verdict: 'flaw', law: ['刑訴§227Ⅱ'],
        why: '至遲不得逾七日。晚一天送到，判決就晚一天確定，有人就要多等一天。', set: [set('post', 'late')], next: 'C3.post.020' },
    ] },
  { id: 'C3.post.020', cam: 'crTop', stage: [{ lay: 'servePaper', at: 'desk' }], law: ['刑訴§349'], text: '七月九日，最後一張送達證書回來了。你在月曆上往後數二十天，畫一個圈：七月二十九日。', next: 'C3.up.010' },

  // ── 上訴 ──
  { id: 'C3.up.010', if: found, fade: true, cam: 'crTop', step: '上訴', date: '2027-07-31 09:20', stage: [...desk, { lay: 'appealForm', at: 'desk' }], law: ['刑訴§351Ⅰ', '刑訴§351Ⅲ'], text: '七月三十一日，看守所轉來沈柏舟的上訴狀。他寫的字很小。圈起來的那一天，已經過了。', next: 'C3.up.040',
    choices: [
      { id: 'warden', text: '先看看守所附記的收件日期。', verdict: 'ok', law: ['刑訴§351Ⅰ', '刑訴§351Ⅲ'],
        why: '關在看守所的被告，在期間內交給監所長官，就算在期間內上訴。上面寫著七月二十八日。', set: [set('late', 'warden')], next: 'C3.up.020' },
      { id: 'back', text: '過期兩天了，寫「逾期」退回去。', verdict: 'flaw', law: ['刑訴§351Ⅰ', '刑訴§362'],
        why: '他出不去，不能自己送來法院，法律才這樣規定。是不是逾期，也要由法院裁定，不是你來退。', set: [set('late', 'back')], next: 'C3.up.030' },
    ] },
  { id: 'C3.up.020', if: is('late', 'warden'), cam: 'crTop', text: '「七月二十八日十五時十分收受。」沒有過期。你蓋上收文章。', next: 'C3.up.040' },
  { id: 'C3.up.030', if: is('late', 'back'), cam: 'crTop', law: ['刑訴§351Ⅰ'], text: '你拿起章，才看到背面有一行鉛筆字：「七月二十八日收受」。你把章放下來。', next: 'C3.up.040' },
  { id: 'C3.up.040', if: no(found), fade: true, cam: 'crTop', step: '上訴', date: '2027-07-28 16:40', stage: [...desk, { lay: 'appealForm', at: 'desk' }], law: ['刑訴§350Ⅰ', '刑訴§361Ⅲ'], text: '檢察官的上訴狀到了，只有一行：「不服原判決，理由後補。」', next: 'C3.up.070',
    choices: [
      { id: 'take', text: '收下來，記下補理由的期限：上訴期間屆滿後二十日。', verdict: 'ok', law: ['刑訴§361Ⅲ', '刑訴§350Ⅰ'],
        why: '可以先上訴、再補理由，期限是上訴期間屆滿後二十日。到時候還沒有補，法院會再定期間要他補。', set: [set('why', 'take')], next: 'C3.up.050' },
      { id: 'back', text: '沒有寫理由，請他寫好再送來。', verdict: 'flaw', law: ['刑訴§361Ⅲ', '刑訴§349'],
        why: '明天就是最後一天。你退回去，他可能就來不及了，而這本來是可以補的。', set: [set('why', 'back')], next: 'C3.up.060' },
    ] },
  { id: 'C3.up.050', if: is('why', 'take'), cam: 'crTop', text: '你在月曆上畫了第二個圈。', next: 'C3.up.070' },
  { id: 'C3.up.060', if: is('why', 'back'), cam: 'crTop', stage: [{ lay: 'deskPhone', at: 'desk' }], who: 'prosecutor', voice: true, law: ['刑訴§361Ⅲ'], text: '理由可以後補的，第三百六十一條。請你先收下來好嗎？', next: 'C3.up.070' },
  { id: 'C3.up.070', fade: true, cam: 'crTop', step: '送卷', date: '2027-08-26 10:00', stage: [...desk, { lay: 'caseFile', at: 'desk' }], law: ['刑訴§363Ⅰ', '刑訴§54Ⅰ'], text: '你把整件案子編成十二本卷，一頁一頁蓋上頁碼，送到高等法院。', next: 'C3.up.080' },
  { id: 'C3.up.080', cam: 'clerkRoom', text: '推車離開以後，你的桌上空出了一塊。半年多來，那裡第一次什麼都沒有。', next: 'C3.high.010' },

  // ── 二審 ──
  { id: 'C3.high.010', fade: true, cam: 'crTop', step: '高等法院', date: '2027-12-20 14:00', stage: [...desk, { lay: 'appeal', at: 'desk' }], text: '高等法院的判決寄來了。你先翻到引用筆錄的那幾頁。', next: 'C3.high.020' },
  { id: 'C3.high.020', if: found, cam: 'crTop', law: ['刑訴§47', '刑訴§290'], text: '「上訴理由雖稱第一審未予被告最後陳述之機會，惟查審判筆錄……」後面引用了你寫的那一行。', next: 'C3.high.025' },
  { id: 'C3.high.025', if: no(found), cam: 'crTop', law: ['刑訴§47', '刑訴§44Ⅰ⑦'], text: '「上訴理由雖稱證人已看到被告離開，惟審判筆錄記載其『沒看到臉』……」引用的是你寫的那一行。', next: 'C3.high.030' },
  { id: 'C3.high.030', if: is('fixed', true), cam: 'crTop', law: ['刑訴§44-1Ⅱ'], text: '再下一頁，引用的是更正以後的內容，連更正的日期都寫上去了。', next: 'C3.high.040' },
  { id: 'C3.high.040', cam: 'crTop', text: '結論是：{f.j5.up.result}', next: 'C3.end.010' },

  // ── 結尾 ──
  { id: 'C3.end.010', fade: true, cam: 'clerkRoom', step: '下一件', date: '2028-05-02 09:20', stage: [...desk, { put: 'clerk_inv', seat: 'crVisitor' }], text: '隔年五月，星期二早上。印刷廠的案子已經確定了。姜以澄又站在櫃檯外面。', next: 'C3.end.020' },
  { id: 'C3.end.020', cam: 'crVisitor', stage: [{ hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', law: ['國法§43Ⅰ'], text: '國民法官的案件。這次只有起訴書，沒有箱子。我記得了。', next: 'C3.end.030' },
  { id: 'C3.end.030', cam: 'crTop', stage: [{ lay: 'chargePaper', at: 'desk' }], text: '你蓋上收文章，寫下日期。這一件，也會有很多人說話。', next: 'END' },
];

export const docs: Doc[] = [
  ...before,
  { id: 'c3.judgment', title: '第一審判決（主文）', for: ['clerk'], if: { flag: 'f.j5.main.a' }, body: ['{f.j5.main.a}{f.j5.main.b}{f.j5.main.c}', '本件經國民法官全體參與審判。'] },
  { id: 'c3.fix', title: '筆錄更正紀錄', for: ['clerk'], if: is('fixed', true), body: ['依刑事訴訟法第四十四條之一第二項，於六月十八日核對錄音後更正：',
    { if: wrong.strike, text: '六月八日：補記檢察官提及警詢內容、辯護人異議，以及審判長的處理。' }, { if: wrong.cai, text: '六月九日，蔡萬壽：更正為「十點出頭」。' }, { if: wrong.face, text: '六月九日，蔡萬壽：補記「沒看到臉」。' },
    { if: wrong.hush, text: '六月十日，被告：更正為「（沉默約二十秒）我怕。」' }, { if: wrong.last, text: '六月十一日，被告最後陳述：更正為「我拿了公司的錢，是我不對。我沒有殺人。對不起，以恩」。' }] },
];

export const ending: Ending = {
  truth: j5ending.truth,
  match: [
    { if: both(found, T('C'), bad), text: '他說的是真話，九個人沒有相信。你的筆錄裡，也有幾句話和他們說的不一樣。' },
    { if: both(found, T('C')), text: '他說的是真話，九個人沒有相信。你把他的每一句話都留下來了，有一天也許會有人再打開來看。' },
    { if: found, text: '法院判對了。能確定程序也對，是因為有人把它一行一行寫下來。' },
    { if: T('C'), text: '他說的是真話，法院放他回家。真正動手的人，你也記過他說的話。' },
    { if: {}, text: '他說謊，但是證據不夠，法院放他回家。筆錄不會告訴你誰說謊，只會告訴你誰說過什麼。' },
  ],
  close: '書記官不決定結果。但是很多年以後，那四天剩下來的，只有你寫的字。',
  record: [
    { who: '檢察官', said: '「在警察局的時候，被告已經承認動手了。」審判長請大家不要拿來判斷。', wrote: '{f.c2.t.strike}', same: was('c2.strike', 'keep') },
    { who: '阮氏秋', said: '他說：「你不要逼我。」', wrote: '{f.c2.t.ruan}', same: was('c2.ruan', 'word') },
    { who: '黎明珠', said: '我更正。他說的是「罵得更大聲」，不是「打得更兇」。', wrote: '{f.c2.t.fix}', same: was('c2.fix', 'both') },
    { who: '蔡萬壽', said: '十點出頭，隔壁有人在吵架，還有「鏗」的一聲。', wrote: '{f.c2.t.cai}', same: was('c2.cai', 'about') },
    { who: '蔡萬壽', said: '有個穿深色外套的男人快步走出來。沒看到臉啦。', wrote: '{f.c2.t.face}', same: was('c2.face', 'all') },
    { who: '高啟仁', said: '誰記得。……好啦，我有去後巷買菸。', wrote: '{f.c2.t.gao}', same: was('c2.gao', 'both'), if: no(silent) },
    { who: '高啟仁', said: '誰記得。……這一題我不回答。講了，會害到我自己。', wrote: '{f.c2.t.gao}', same: was('c2.gao', 'both'), if: silent },
    { who: '沈柏舟', said: '（二十秒沒有說話）……我怕。', wrote: '{f.c2.t.hush}', same: was('c2.hush', 'quiet') },
    { who: '沈柏舟', said: '我拿了公司的錢，是我不對。可是，我沒有殺人。……對不起，以恩。', wrote: '{f.c2.t.last}', same: was('c2.last', 'word') },
  ],
};
