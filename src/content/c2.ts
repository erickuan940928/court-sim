// 書記官線　第二章：法庭上。玩家是書記官鄒雅雯，2027 年 6 月 8 日到 11 日。
// 證人說的話沿用法官線、檢察官線、辯護人線、被告線的證詞，三種真相都說得通。書記官不知道真相；評議的內容他也不會知道。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C36。
//
// 記筆錄的那幾格：選項就是要打進去的字，選了以後寫進 f.c2.t.名稱，下一格用 { write: '{f.c2.t.名稱}' } 顯示在螢幕上。
// 旗標（都在 f.c2，第三章會用）：
//   names 'number' | 'full' | 'none'    國民法官怎麼記          strike 'keep' | 'tail' | 'cut'     不該說的話要不要記
//   favor 'no' | 'soft' | 'cut'         梁書瑜請你拿掉          ruan   'word' | 'threat' | 'row'   「你不要逼我」
//   fix   'both' | 'after' | 'first'    通譯更正                nod    'act' | 'say' | 'none'      搖頭
//   cai   'about' | 'exact' | 'night'   十點出頭                face   'all' | 'cut' | 'him'       沒看到臉
//   obj   'all' | 'last' | 'none'       異議                    gao    'both' | 'last' | 'judge'   前後說法不同
//   term  'ask' | 'guess' | 'skip'      聽不懂的醫學名詞        hush   'quiet' | 'fail' | 'hide'   沉默
//   end   'tell' | 'wait' | 'fake'      漏了最後陳述            last   'word' | 'plead' | 'gist'   最後的話怎麼記
//   juror 'no' | 'hint' | 'guess'       4 號問你的看法
import type { Chapter, Choice, Cond, Doc, Effect, Node, StageCue, Verdict } from '../engine/types';
import { CITIZEN, insert, weave } from './deck.ts';
import { docs as before } from './c1.ts';
import { nine as bench, room } from './people.ts';

const set = (path: string, value: unknown): Effect => ({ set: ['f.c2.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.c2.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const seed = ['E1', 'E2', 'E3', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'];

export const chapter: Chapter = {
  id: 'C2', title: '第二章　法庭上', order: 2, line: 'clerk', after: 'C1', me: 'clerk',
  brief: '四天的審判，每個人說的話都要經過你的手。照原話記、記重點，還是漏了什麼？',
  start: 'C2.open.010', date: '2027-06-08 08:40', audience: 0, cast: {},
  titles: { daughter: '訴訟參與人', witness_ruan: '證人', witness_cai: '證人', witness_gao: '證人' },
  init: [{ set: ['role', 'clerk'] }, { set: ['route', 'citizen'] },
    { set: ['f.c1', { box: 'report', duty: 'duty', copy: 'both', press: 'refer', yien: 'form', line: 'full', fix: 'note', sent: 'april', call: 'plain', vi: 'court', note: 'early', pick: 'no', rec: 'fix' }] }],
};

/** 玩家自己就是書記官，不放進畫面 */
const nine: StageCue[] = bench().filter((c) => !('put' in c && c.put === 'clerk'));
type Option = [id: string, line: string, verdict: Verdict, law: string[], why: string];
/** 記筆錄的選項：按鈕上是要打進去的字 */
const write = (key: string, who: string, next: string, options: Option[]): Choice[] => options.map(([id, line, verdict, law, why]) => ({ id, text: `「${line}」`, verdict, law, why, set: [set(key, id), set('t.' + key, who + line)], next }));

export const nodes: Node[] = insert(weave([
  // ── 6/8 第一天 ──
  { id: 'C2.open.010', scene: 'courtCitizen', cam: 'recView', light: 'day', step: '開庭以前', date: '2027-06-08 08:40', stage: [{ clear: true }, { write: null }], set: [{ set: ['role', 'clerk'] }, { set: ['route', 'citizen'] }, ...seed.map((e): Effect => ({ set: [`ev.${e}.investigated`, true] }))], text: '開庭前二十分鐘，法庭裡只有你。你打開一份新的筆錄，先打日期。', next: 'C2.open.020' },
  { id: 'C2.open.020', cam: 'recTop', stage: [{ write: '審判筆錄　116 年 6 月 8 日' }], law: ['刑訴§44Ⅰ①', '刑訴§44Ⅰ②', '國法§40Ⅰ'], text: '接著是今天到庭的人。法官、檢察官、你自己。六位國民法官和兩位備位，要怎麼寫？',
    choices: [
      { id: 'number', text: '寫號碼：國民法官 1 號至 6 號，備位 1、2 號。', verdict: 'ok', law: ['國法§40Ⅰ', '選任辦法§72'],
        why: '要看得出來有哪些人參加審判，但是他們的個人資料不能公開。筆錄會給雙方看，寫號碼就好。', set: [set('names', 'number')], next: 'C2.open.030' },
      { id: 'full', text: '寫全名。法官都寫名字，他們也一樣。', verdict: 'flaw', law: ['國法§40Ⅰ'],
        why: '他們的職權和法官差不多，保護的方式不一樣。名字寫進筆錄，拿到影本的人就都知道了。', set: [set('names', 'full')], next: 'C2.open.030' },
      { id: 'none', text: '不寫。他們不是法院的人。', verdict: 'flaw', law: ['刑訴§44Ⅰ②', '國法§67'],
        why: '國民法官缺額就不能審判。筆錄沒有寫，以後沒有辦法證明今天坐滿了六個人。', set: [set('names', 'none')], next: 'C2.open.030' },
    ] },
  { id: 'C2.open.030', cam: 'recTop', stage: [{ write: '國民法官 1 號至 6 號、備位 1、2 號到庭' }], law: ['國法§40Ⅰ'], text: '審判長昨天發了一張注意事項，上面寫：一律用號碼。你對照了一次，存檔。', next: 'C2.open.040' },
  { id: 'C2.open.040', fade: true, cam: 'nine', step: '開庭', date: '2027-06-08 09:00', stage: nine, text: '九點整。法檯在你背後，今天坐了九個人。你看不到他們，只聽得到椅子的聲音。', next: 'C2.open.050' },
  { id: 'C2.open.050', cam: 'cProsecutor', who: 'prosecutor', law: ['國法§70Ⅰ', '刑訴§44Ⅰ⑤'], text: '請各位看三件事：他為什麼去、那天晚上的時間，還有他後來做了什麼。', next: 'C2.open.060' },
  { id: 'C2.open.060', cam: 'cProsecutor', stage: [{ write: '檢察官陳述起訴要旨' }], who: 'prosecutor', text: '其實在警察局的時候，被告已經承認動手了。', next: 'C2.open.070' },
  { id: 'C2.open.070', cam: 'cDefender', who: 'defender', law: ['刑訴§167-1'], text: '異議！那份筆錄已經裁定不能當證據，不能在這裡說。', next: 'C2.open.080' },
  { id: 'C2.open.080', cam: 'chief', who: 'presiding', law: ['國法§46'], text: '異議有理由。檢察官剛才那句話不是證據，請各位國民法官不要拿來判斷。', next: 'C2.open.090' },
  { id: 'C2.open.090', cam: 'recTop', step: '不該說的話', law: ['刑訴§44Ⅰ⑪', '刑訴§47'], text: '你的手停在鍵盤上。那句不該說的話，要不要打進去？',
    choices: [
      { id: 'keep', text: '照記：檢察官說了什麼、異議、審判長怎麼處理。', verdict: 'ok', law: ['刑訴§44Ⅰ⑪', '刑訴§47'],
        why: '不能拿來判斷，不代表沒有發生。以後要檢查國民法官有沒有受影響，只能看筆錄。', set: [set('strike', 'keep'), set('t.strike', '檢察官提及警詢內容。辯護人異議。審判長諭知不得作為判斷依據')], next: 'C2.open.100' },
      { id: 'tail', text: '只記審判長要大家不要拿來判斷。', verdict: 'flaw', law: ['刑訴§44Ⅰ⑪', '刑訴§47'],
        why: '看筆錄的人會問：不要拿什麼來判斷？前面那一句沒有記，後面這一句就沒有意思了。', set: [set('strike', 'tail'), set('t.strike', '審判長諭知不得作為判斷依據')], next: 'C2.open.100' },
      { id: 'cut', text: '都不記。審判長說了，那不是證據。', verdict: 'flaw', law: ['刑訴§44Ⅰ⑪', '刑訴§47'],
        why: '他是請國民法官不要考慮，不是請你刪掉。審判期日發生過什麼，以後只看筆錄。', set: [set('strike', 'cut'), set('t.strike', '檢察官陳述完畢')], next: 'C2.open.100' },
    ] },
  { id: 'C2.open.100', cam: 'recTop', stage: [{ write: '{f.c2.t.strike}' }], text: '後面的人已經開始說話了。你沒有時間回頭看。', next: 'C2.open.110' },
  { id: 'C2.open.110', cam: 'cScreen', stage: [{ screen: 'openD' }], who: 'defender', law: ['國法§70Ⅱ'], text: '他到過工廠，也拿走帳冊，我們不爭執。要證明是他殺的，是檢察官的責任。', next: 'C2.favor.010' },
  { id: 'C2.favor.010', fade: true, cam: 'cProsecutor', step: '休庭十分鐘', date: '2027-06-08 10:20', stage: [{ clear: true }, { put: 'prosecutor', seat: 'cProsecutor' }, { screen: null }], who: 'prosecutor', text: '雅雯，早上我說溜嘴的那一句……筆錄裡可以不要寫嗎？反正審判長說不算了。', next: 'C2.favor.020' },
  { id: 'C2.favor.020', cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§44-1Ⅱ', '刑法§213'], text: '只是一句話。國民法官也都說好，不會去想了。',
    choices: [
      { id: 'no', text: '「我只能照記。您認為有錯，可以聲請核對錄音。」', verdict: 'ok', law: ['刑訴§44-1Ⅱ', '刑訴§47'],
        why: '有錯就依程序更正，沒有錯就不能拿掉。這樣回答，你和他都不用覺得為難。', set: [set('favor', 'no')], next: 'C2.favor.030' },
      { id: 'soft', text: '「那我寫得模糊一點，不要那麼明顯。」', verdict: 'flaw', law: ['刑訴§44Ⅰ⑪', '刑訴§47'],
        why: '寫得讓人看不出來，和沒有寫是一樣的。辯護人剛才就在場，他會看筆錄。', set: [set('favor', 'soft')], next: 'C2.favor.040' },
      { id: 'cut', text: '「好，我把那一段刪掉。」', verdict: 'illegal', err: 'ERR_FALSE_RECORD', law: ['刑法§213', '刑訴§47'],
        why: '明知道發生過，卻讓筆錄看起來沒有發生，可能構成公務員登載不實。錄音裡也都還在。', set: [set('favor', 'cut'), set('strike', 'cut'), set('t.strike', '檢察官陳述完畢')], next: 'C2.favor.050' },
    ] },
  { id: 'C2.favor.030', if: { all: [is('favor', 'no'), is('strike', 'keep')] }, cam: 'cProsecutor', who: 'prosecutor', text: '……也對。是我說的，就該留在那裡。', next: 'C2.favor.035' },
  { id: 'C2.favor.035', if: { all: [is('favor', 'no'), no(is('strike', 'keep'))] }, cam: 'recTop', law: ['刑訴§47'], text: '他點點頭走了。你看著螢幕，才想起來：那一段，你自己早上就沒有完整記下來。', next: 'C2.item.010' },
  { id: 'C2.favor.040', if: is('favor', 'soft'), cam: 'recTop', law: ['刑訴§47'], text: '你改了兩次，怎麼寫都像在藏什麼。最後你把原來的字打回去。', next: 'C2.item.010' },
  { id: 'C2.favor.050', if: is('favor', 'cut'), cam: 'recTop', stage: [{ write: null }, { write: '審判筆錄　116 年 6 月 8 日' }, { write: '國民法官 1 號至 6 號、備位 1、2 號到庭' }, { write: '{f.c2.t.strike}' }], text: '你按住刪除鍵。那幾行字，從後面往前面，一個一個不見了。', next: 'C2.item.010' },
  { id: 'C2.item.010', fade: true, cam: 'exhibit', step: '證物', date: '2027-06-08 10:30', stage: [...nine, { lay: 'wrench', at: 'exhibit' }], who: 'prosecutor', law: ['刑訴§44Ⅰ⑨'], text: '這是工廠裡的扳手。握柄上有被告、羅永峻、阮氏秋三個人的 DNA。', next: 'C2.item.020' },
  { id: 'C2.item.020', cam: 'cDefendant', stage: [{ put: 'defendant', seat: 'cDefendant' }], who: 'defendant', text: '我用過，大家都用過。', next: 'C2.item.030' },
  { id: 'C2.item.030', cam: 'recTop', stage: [{ write: '當庭提示扳手。被告：我用過，大家都用過。' }], law: ['刑訴§44Ⅰ⑨', '刑訴§44Ⅰ⑧'], text: '給被告看過的證物、唸過的文書，一件都不能漏。你記到中午，手腕開始酸了。', next: 'C2.ruan.010' },

  // ── 6/9 第二天 ──
  { id: 'C2.ruan.010', fade: true, cam: 'testimony', step: '阮氏秋', date: '2027-06-09 09:30', stage: [...nine, { put: 'defendant', seat: 'cDefendant' }, { put: 'witness_ruan', seat: 'witness' }, { put: 'interp_vi', seat: 'specialInterpreter' }, { write: null }, { write: '審判筆錄　116 年 6 月 9 日' }], law: ['刑訴§186Ⅰ', '法組§98'], text: '第二天。阮氏秋和通譯黎明珠都具結了。他說一句，黎明珠翻一句，你打一句。', next: 'C2.ruan.020' },
  { id: 'C2.ruan.020', cam: 'testimony', who: 'witness_ruan', native: 'Khoảng 5 giờ 40, anh Thẩm cãi nhau với ông chủ. Anh ấy nói: “Đừng ép tôi.”', text: '大概五點四十分，沈先生和老闆在吵架。他說：「你不要逼我。」', next: 'C2.ruan.030' },
  { id: 'C2.ruan.030', cam: 'recTop', stage: [{ write: '證人阮氏秋：約五點四十分，沈先生和老闆吵架' }], law: ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], text: '最後那一句，要怎麼打？',
    choices: write('ruan', '', 'C2.ruan.040', [
      ['word', '他說：「你不要逼我。」', 'ok', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '這句話可以有很多種意思。照原話記，讓法庭上的人自己判斷。'],
      ['threat', '他出言威脅老闆。', 'flaw', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '他沒有說「威脅」，那是你的解釋。這兩個字進了筆錄，就會變成證人說的。'],
      ['row', '兩人發生口角。', 'flaw', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '吵架記到了，那句話不見了。檢察官和辯護人等一下要爭的，就是那一句。'],
    ]) },
  { id: 'C2.ruan.040', cam: 'recTop', stage: [{ write: '{f.c2.t.ruan}' }], text: '你按下換行的時候，背後有人在翻紙。國民法官也在寫。', next: 'C2.ruan.050' },
  { id: 'C2.ruan.050', cam: 'testimony', step: '通譯更正', who: 'witness_ruan', native: 'Thứ Tư, anh Cao đến đòi tiền, la còn to hơn.', text: '星期三，高先生也來要錢，打得更兇。', next: 'C2.ruan.060' },
  { id: 'C2.ruan.060', cam: 'testimony', who: 'interp_vi', law: ['法組§98'], text: '對不起，我更正。他說的是「罵得更大聲」，不是「打得更兇」。', next: 'C2.ruan.070' },
  { id: 'C2.ruan.070', cam: 'recTop', stage: [{ write: '證人：星期三高先生來要錢，打得更兇' }], law: ['刑訴§44Ⅰ⑦', '刑訴§41Ⅲ'], text: '「打得更兇」你已經打進去了。',
    choices: [
      { id: 'both', text: '留著原來那句，下面記通譯更正為「罵得更大聲」。', verdict: 'ok', law: ['刑訴§41Ⅲ', '刑訴§44Ⅰ⑦'],
        why: '國民法官兩句都聽到了。筆錄寫出先說什麼、後來怎麼更正，和錄音對起來才一樣。', set: [set('fix', 'both'), set('t.fix', '通譯更正：應為「罵得更大聲」')], next: 'C2.ruan.080' },
      { id: 'after', text: '把那句蓋掉，直接改成「罵得更大聲」。', verdict: 'flaw', law: ['刑訴§41Ⅲ', '刑訴§44-1Ⅱ'],
        why: '結果是對的，過程不見了。如果以後有人說通譯翻錯，沒有人知道他當場更正過。', set: [set('fix', 'after'), set('t.fix', '證人：是罵得更大聲')], next: 'C2.ruan.080' },
      { id: 'first', text: '已經打了就不改，反正意思差不多。', verdict: 'flaw', law: ['法組§98', '刑訴§44Ⅰ⑦'],
        why: '罵人和打人差很多。這句話說的是高啟仁，對這件案子可能很重要。', set: [set('fix', 'first'), set('t.fix', '（通譯補充說明）')], next: 'C2.ruan.080' },
    ] },
  { id: 'C2.ruan.080', if: no(is('fix', 'after')), cam: 'recTop', stage: [{ write: '{f.c2.t.fix}' }], text: '黎明珠朝你點點頭，像是在確認你有聽到。', next: 'C2.ruan.085' },
  { id: 'C2.ruan.085', if: is('fix', 'after'), cam: 'recTop', stage: [{ write: '{f.c2.t.fix}', over: true }], text: '「打得更兇」不見了。黎明珠朝你點點頭，他不知道你蓋掉了什麼。', next: 'C2.ruan.090' },
  { id: 'C2.ruan.090', cam: 'cProsecutor', step: '搖頭', who: 'prosecutor', text: '他傳訊息，要你說沒聽到吵架。你有沒有回他？', next: 'C2.ruan.100' },
  { id: 'C2.ruan.100', cam: 'testimony', anim: { witness_ruan: 'nervous' }, text: '阮氏秋看著地上，搖了搖頭。沒有人出聲。錄音機只錄到冷氣的聲音。', next: 'C2.ruan.110' },
  { id: 'C2.ruan.110', cam: 'recTop', stage: [{ write: '檢察官問：你有沒有回他？' }], law: ['刑訴§41Ⅰ①', '刑訴§44-1Ⅰ'], text: '他沒有說話，但是他回答了。',
    choices: [
      { id: 'act', text: '記「（證人搖頭）」，再請審判長請他用說的。', verdict: 'ok', law: ['刑訴§41Ⅰ①', '刑訴§44-1Ⅰ'],
        why: '動作錄不到，要用文字記下來。請他說出來，就不會有人猜他搖頭是什麼意思。', set: [set('nod', 'act'), set('t.nod', '（證人搖頭）')], next: 'C2.ruan.120' },
      { id: 'say', text: '記「證人答：沒有。」', verdict: 'flaw', law: ['刑訴§41Ⅰ①', '刑訴§44-1Ⅱ'],
        why: '他沒有說「沒有」。以後拿錄音來對，這裡只有一段空白，別人會懷疑你其他的地方。', set: [set('nod', 'say'), set('t.nod', '證人答：沒有')], next: 'C2.ruan.120' },
      { id: 'none', text: '沒有聲音，就不用記。', verdict: 'flaw', law: ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'],
        why: '看筆錄的人會以為他不肯回答。他明明回答了，只是沒有出聲。', set: [set('nod', 'none'), set('t.nod', '（證人未答）')], next: 'C2.ruan.120' },
    ] },
  { id: 'C2.ruan.120', cam: 'recTop', stage: [{ write: '{f.c2.t.nod}' }], text: '你抬起頭，和審判長對看了一眼。', next: 'C2.ruan.130' },
  { id: 'C2.ruan.130', if: is('nod', 'act'), cam: 'chief', who: 'presiding', text: '請證人用說的，這樣錄音才聽得到。', next: 'C2.ruan.140' },
  { id: 'C2.ruan.140', if: is('nod', 'act'), cam: 'testimony', stage: [{ write: '證人答：我沒有回。我把手機拿給警察看' }], who: 'witness_ruan', native: 'Tôi không trả lời. Tôi đưa điện thoại cho cảnh sát xem.', text: '我沒有回。我把手機拿給警察看。', next: 'C2.cai.010' },

  { id: 'C2.cai.010', fade: true, cam: 'witness', step: '蔡萬壽', date: '2027-06-09 10:40', stage: [...nine, { put: 'defendant', seat: 'cDefendant' }, { put: 'witness_cai', seat: 'witness' }], who: 'witness_cai', text: '我記得啦。十點出頭，隔壁有人在吵架，還有「鏗」的一聲，像鐵的東西掉到地上。', next: 'C2.cai.020' },
  { id: 'C2.cai.020', cam: 'recTop', stage: [{ write: '證人蔡萬壽答：' }], law: ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], text: '他說話很快，還夾著台語。時間要怎麼打？',
    choices: write('cai', '', 'C2.cai.030', [
      ['about', '十點出頭，隔壁有人吵架，還有「鏗」一聲', 'ok', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '他說「出頭」，就是不確定幾分。這個不確定，本身就是證詞的一部分。'],
      ['exact', '二十二時五分，聽見爭吵聲及金屬碰撞聲', 'flaw', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '看起來很專業，但是他沒有說過五分。差十分鐘，可能就差一個人。'],
      ['night', '當天晚上，隔壁有人吵架，還有「鏗」一聲', 'flaw', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '時間不見了。這件案子要爭的，就是那天晚上誰幾點在哪裡。'],
    ]) },
  { id: 'C2.cai.030', cam: 'recTop', stage: [{ write: '{f.c2.t.cai}' }], text: '你還在打「鏗」這個字，他已經說到後面去了。', next: 'C2.cai.040' },
  { id: 'C2.cai.040', cam: 'witness', who: 'witness_cai', text: '後來十點四十左右，有個穿深色外套的男人快步走出來，上車就開走了。沒看到臉啦。', next: 'C2.cai.050' },
  { id: 'C2.cai.050', cam: 'recTop', law: ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], text: '最後那一句，他說得很小聲，一邊說一邊揮手。',
    choices: write('face', '', 'C2.cai.060', [
      ['all', '十點四十左右，深色外套男子上車離開，沒看到臉', 'ok', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '「沒看到臉」是最重要的四個字。說得很小聲，也是證詞。'],
      ['cut', '十點四十左右，見深色外套男子上車離開', 'flaw', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '少了「沒看到臉」。只看筆錄的人，會以為他認得出那個人是誰。'],
      ['him', '十點四十左右，看到被告走出來，開車離開', 'flaw', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '他沒有說是被告。你把大家心裡想的，寫成了證人說的。'],
    ]) },
  { id: 'C2.cai.060', cam: 'recTop', stage: [{ write: '{f.c2.t.face}' }], text: '你甩了甩手，繼續打。', next: 'C2.cai.070' },
  { id: 'C2.cai.070', cam: 'cProsecutor', step: '異議', who: 'prosecutor', law: ['刑訴§166-7Ⅱ⑦'], text: '你覺得他走得那麼快，是不是因為做了壞事？', next: 'C2.cai.080' },
  { id: 'C2.cai.080', cam: 'cDefender', who: 'defender', law: ['刑訴§167-1', '刑訴§166-7Ⅱ⑦'], text: '異議！這是要證人推測。', next: 'C2.cai.090' },
  { id: 'C2.cai.090', cam: 'chief', who: 'presiding', law: ['刑訴§167-2Ⅱ'], text: '異議有理由。證人不用回答，請檢察官換一個問題。', next: 'C2.cai.100' },
  { id: 'C2.cai.100', cam: 'recTop', law: ['刑訴§44Ⅰ⑪', '刑訴§167-2Ⅱ'], text: '三個人各說了一句，不到十秒鐘。',
    choices: [
      { id: 'all', text: '問題、異議的理由、審判長的處分，三樣都記。', verdict: 'ok', law: ['刑訴§44Ⅰ⑪', '刑訴§167-2Ⅱ'],
        why: '以後要看審判長處理得對不對，就要知道原來問了什麼、為什麼異議。', set: [set('obj', 'all'), set('t.obj', '檢察官問走得快是否因做壞事。辯護人異議：要求推測。審判長：異議有理由')], next: 'C2.cai.110' },
      { id: 'last', text: '只記「異議有理由」。', verdict: 'flaw', law: ['刑訴§44Ⅰ⑪', '刑訴§167-2Ⅱ'],
        why: '沒有寫是哪一個問題、為什麼異議。上級法院看到這一行，不知道發生了什麼。', set: [set('obj', 'last'), set('t.obj', '審判長：異議有理由')], next: 'C2.cai.110' },
      { id: 'none', text: '證人沒有回答，整段都不用記。', verdict: 'flaw', law: ['刑訴§44Ⅰ⑪', '刑訴§47'],
        why: '沒有回答，但是問了、也異議了。國民法官都聽到那個問題，筆錄裡卻找不到。', set: [set('obj', 'none'), set('t.obj', '（檢察官換問題）')], next: 'C2.cai.110' },
    ] },
  { id: 'C2.cai.110', cam: 'recTop', stage: [{ write: '{f.c2.t.obj}' }], text: '蔡萬壽轉過頭問你：「小姐，我講這樣可以嗎？」你對他笑了一下，沒有回答。', next: 'C2.gao.010' },

  { id: 'C2.gao.010', fade: true, cam: 'witness', step: '高啟仁', date: '2027-06-09 13:30', stage: [...nine, { put: 'defendant', seat: 'cDefendant' }, { put: 'witness_gao', seat: 'witness' }], who: 'witness_gao', text: '那天晚上十點左右？到處跑啊，半年多了，誰記得。', next: 'C2.gao.020' },
  { id: 'C2.gao.020', cam: 'cScreen', stage: [{ screen: 'calls' }, { write: '證人高啟仁答：到處跑，不記得了' }], who: 'defender', text: '通聯紀錄和監視器都在這裡。十點零二分，你的機車在工廠後巷。', next: 'C2.gao.030' },
  { id: 'C2.gao.030', cam: 'witness', stage: [{ screen: null }], anim: { witness_gao: 'nervous' }, who: 'witness_gao', text: '……好啦，我有去後巷買菸，沒有進去工廠。那時候不說，是怕麻煩。', next: 'C2.gao.040' },
  { id: 'C2.gao.040', cam: 'recTop', law: ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], text: '他前面才說不記得。兩個說法，你要怎麼記？',
    choices: [
      { id: 'both', text: '前面那句不動，照順序把新的說法記在後面。', verdict: 'ok', law: ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'],
        why: '他先說不記得，看到紀錄才改口。這個順序，可以幫助大家判斷他可不可信。', set: [set('gao', 'both'), set('t.gao', '證人答：有去後巷買菸，沒有進工廠。之前不說是怕麻煩')], next: 'C2.gao.045' },
      { id: 'last', text: '刪掉前面的「不記得」，只留最後的說法。', verdict: 'flaw', law: ['刑訴§41Ⅰ①', '刑訴§47'],
        why: '看筆錄的人會以為他一開始就說了。他改過口這件事，就這樣不見了。', set: [set('gao', 'last'), set('t.gao', '證人答：有去後巷買菸，沒有進工廠')], next: 'C2.gao.045' },
      { id: 'judge', text: '在後面加一句「證人前後說詞反覆，顯有隱瞞」。', verdict: 'flaw', law: ['刑訴§41Ⅰ①', '國法§46'],
        why: '有沒有隱瞞，由法檯上的九個人判斷。你記下他說的話就夠了。', set: [set('gao', 'judge'), set('t.gao', '證人答：有去後巷買菸。前後說詞反覆，顯有隱瞞')], next: 'C2.gao.045' },
    ] },
  { id: 'C2.gao.045', if: is('gao', 'last'), cam: 'recTop', stage: [{ write: '{f.c2.t.gao}', over: true }], text: '「不記得了」不見了。螢幕上的高啟仁，從頭到尾只說過一種說法。', next: 'C2.gao.050' },
  { id: 'C2.gao.050', if: no(is('gao', 'last')), cam: 'recTop', stage: [{ write: '{f.c2.t.gao}' }], text: '高啟仁走下應訊台的時候，看了一眼你的螢幕。他只看得到背面。', next: 'C2.gao.055' },
  { id: 'C2.gao.055', if: is('gao', 'last'), cam: 'witness', text: '高啟仁走下應訊台的時候，看了一眼你的螢幕。他只看得到背面。', next: 'C2.gao.060' },
  { id: 'C2.gao.060', fade: true, scene: 'clerkRoom', cam: 'crTop', light: 'night', step: '第二天晚上', date: '2027-06-09 21:10', stage: [{ clear: true }, { lay: 'minutesBook', at: 'desk' }], law: ['刑訴§45'], text: '晚上九點，辦公室只剩你的燈。兩天的筆錄有一百四十頁，你從第一頁開始看。', next: 'C2.fang.010' },

  // ── 6/10 第三天 ──
  { id: 'C2.fang.010', fade: true, scene: 'courtCitizen', cam: 'witness', light: 'day', step: '法醫師', date: '2027-06-10 09:30', stage: [...nine, { put: 'defendant', seat: 'cDefendant' }, { put: 'expert_fang', seat: 'witness' }, { write: null }, { write: '審判筆錄　116 年 6 月 10 日' }], who: 'expert_fang', text: '羅永峻先生頭部有三處傷，造成顱骨凹陷性骨折。何素雲女士是一處。', next: 'C2.fang.020' },
  { id: 'C2.fang.020', cam: 'recTop', stage: [{ write: '鑑定人方靜儀答：羅永峻頭部三處傷，何素雲一處' }], law: ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], text: '中間那個名詞你沒有聽清楚。「顱骨……陷性骨折」？他已經要講下一句了。',
    choices: [
      { id: 'ask', text: '舉手，請審判長讓他再說一次，把字寫給你看。', verdict: 'ok', law: ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'],
        why: '你聽不懂，國民法官可能也聽不懂。停三秒鐘，比事後猜一個字好。', set: [set('term', 'ask'), set('t.term', '造成顱骨凹陷性骨折')], next: 'C2.fang.030' },
      { id: 'guess', text: '先打「顱骨粉碎性骨折」，應該差不多。', verdict: 'flaw', law: ['刑訴§41Ⅰ①', '刑訴§44-1Ⅱ'],
        why: '這是不一樣的傷。力氣多大、用什麼打的，專家可能會有不同的判斷。', set: [set('term', 'guess'), set('t.term', '造成顱骨粉碎性骨折')], next: 'C2.fang.030' },
      { id: 'skip', text: '先空著，等休庭再查。', verdict: 'discretion', law: ['刑訴§45', '刑訴§44-1Ⅱ'],
        why: '開庭的時候來不及，可以先標記起來，之後對錄音補上。前提是你真的記得回來補。', set: [set('term', 'skip'), set('t.term', '造成顱骨（待查）骨折')], next: 'C2.fang.030' },
    ] },
  { id: 'C2.fang.030', cam: 'recTop', stage: [{ write: '{f.c2.t.term}' }], text: '你把那一行標成黃色。', next: 'C2.fang.040' },
  { id: 'C2.fang.040', if: is('term', 'ask'), cam: 'witness', who: 'expert_fang', text: '凹陷性骨折。骨頭被打的地方，往裡面凹進去。……這樣說，大家比較清楚嗎？', next: 'C2.fang.050' },
  { id: 'C2.fang.050', cam: 'cVictim', law: ['刑訴§44Ⅰ⑦'], text: '羅以恩把耳朵摀起來，又放下。你沒有把這個記下來，沒有人問他，他也沒有說話。', next: 'C2.hush.010' },
  { id: 'C2.hush.010', fade: true, cam: 'cProsecutor', step: '沉默', date: '2027-06-10 14:00', stage: [...nine, { put: 'defendant', seat: 'cDefendant' }], who: 'prosecutor', law: ['刑訴§288Ⅲ'], text: '你離開的時候，手機在口袋裡。為什麼沒有打 119？', next: 'C2.hush.020' },
  { id: 'C2.hush.020', cam: 'cDefendant', anim: { defendant: 'nervous' }, text: '沈柏舟張開嘴，又閉上。你看著螢幕右下角的時間，二十秒過去了。', next: 'C2.hush.030' },
  { id: 'C2.hush.030', cam: 'cDefendant', who: 'defendant', text: '……我怕。', next: 'C2.hush.040' },
  { id: 'C2.hush.040', cam: 'recTop', stage: [{ write: '檢察官問：為什麼沒有打 119？' }], law: ['刑訴§41Ⅰ①', '刑訴§156Ⅳ'], text: '兩個字，前面有二十秒。',
    choices: write('hush', '被告答：', 'C2.hush.050', [
      ['quiet', '（沉默約二十秒）我怕。', 'ok', ['刑訴§41Ⅰ①', '刑訴§44Ⅰ⑦'], '停了多久、說了什麼，都是看得到、聽得到的事。那是什麼意思，不用你來寫。'],
      ['fail', '無法解釋。', 'flaw', ['刑訴§41Ⅰ①', '刑訴§156Ⅳ'], '他回答了，他說他怕。你寫成他說不出理由，看的人會覺得他心虛。'],
      ['hide', '不願正面回答。', 'flaw', ['刑訴§41Ⅰ①', '刑訴§156Ⅳ'], '「不願」是你的猜測。停很久可能有很多原因，也不能因為沉默就認定他有罪。'],
    ]) },
  { id: 'C2.hush.050', cam: 'recTop', stage: [{ write: '{f.c2.t.hush}' }], text: '法庭很安靜。你按鍵盤的聲音，每個人都聽得到。', next: 'C2.juror.010' },
  { id: 'C2.juror.010', fade: true, scene: 'briefing', cam: 'meet4', step: '會議室', date: '2027-06-10 16:30', stage: room(), text: '第三天結束了。你送開水和明天的時間表到會議室。4 號跟著你走到門邊。', next: 'C2.juror.020' },
  { id: 'C2.juror.020', cam: 'meet4', who: 'citizen_4', law: ['國法§9Ⅰ', '國法§41Ⅰ'], text: '書記官，你看過那麼多案子。你覺得，是他做的嗎？',
    choices: [
      { id: 'no', text: '「這要由你們決定。有不清楚的，明天可以問審判長。」', verdict: 'ok', law: ['國法§9Ⅰ', '國法§66Ⅱ'],
        why: '他獨立做決定，不受別人影響。你能幫他的，是告訴他可以問誰。', set: [set('juror', 'no')], next: 'C2.juror.030' },
      { id: 'hint', text: '「我不能說。不過你可以多看看蔡先生的證詞。」', verdict: 'flaw', law: ['國法§9Ⅰ', '國法§41Ⅰ'],
        why: '你替他挑了證據。法檯上的人都要自己看完全部，再決定哪一個重要。', set: [set('juror', 'hint')], next: 'C2.juror.040' },
      { id: 'guess', text: '「我做這行十幾年，看他的樣子就知道了。」', verdict: 'flaw', law: ['國法§9Ⅰ', '國法§41Ⅰ'],
        why: '你在法院工作，他會覺得你的話很有分量。這句話，他明天評議的時候還會記得。', set: [set('juror', 'guess')], next: 'C2.juror.040' },
    ] },
  { id: 'C2.juror.030', if: is('juror', 'no'), cam: 'meet4', who: 'citizen_4', text: '也對。……我只是希望，有人可以告訴我答案。', next: 'C2.end.010' },
  { id: 'C2.juror.040', if: no(is('juror', 'no')), cam: 'meetJudgeB', who: 'judge_b_plain', law: ['國法§9Ⅰ'], text: '雅雯。……4 號，書記官剛才那句話，請你不要放在心上。', next: 'C2.end.010' },

  // ── 6/11 第四天 ──
  { id: 'C2.end.010', fade: true, scene: 'courtCitizen', cam: 'recView', step: '辯論', date: '2027-06-11 09:00', stage: [...nine, { put: 'defendant', seat: 'cDefendant' }, { write: null }, { write: '審判筆錄　116 年 6 月 11 日' }], law: ['國法§79Ⅰ', '刑訴§44Ⅰ⑥'], text: '最後一天。檢察官、被告、辯護人，依序辯論。你記要旨，不用一個字一個字打。', next: 'C2.end.020' },
  { id: 'C2.end.020', cam: 'cVictim', stage: [{ write: '檢察官、被告、辯護人依序辯論，要旨如附件' }], who: 'daughter', law: ['刑訴§455-47'], text: '我只想說，他們兩個人，本來那個週末要跟我一起吃飯。', next: 'C2.end.030' },
  { id: 'C2.end.030', cam: 'chief', step: '最後陳述', who: 'presiding', law: ['刑訴§290'], text: '謝謝各位。那麼，本案辯論終——', next: 'C2.end.040' },
  { id: 'C2.end.040', cam: 'recTop', law: ['刑訴§290', '刑訴§44Ⅰ⑫', '刑訴§379⑪'], text: '你的程序表上還有一格沒有打勾：「被告最後陳述」。審判長忘了問。',
    choices: [
      { id: 'tell', text: '馬上站起來，小聲提醒審判長。', verdict: 'ok', law: ['刑訴§290', '刑訴§379⑪'],
        why: '沒有給被告最後陳述的機會，判決當然違背法令。提醒程序，不是干涉審判。', set: [set('end', 'tell')], next: 'C2.end.050' },
      { id: 'wait', text: '不說話。他怎麼做，你就怎麼記。', verdict: 'flaw', law: ['刑訴§290', '刑訴§379⑪'],
        why: '照實記沒有錯，但是你看到了。四天的審判可能因為這一分鐘要重來。', set: [set('end', 'wait')], next: 'C2.end.060' },
      { id: 'fake', text: '不要打斷他，筆錄先寫「被告稱無最後陳述」。', verdict: 'illegal', err: 'ERR_FALSE_RECORD', law: ['刑法§213', '刑訴§47', '刑訴§290'],
        why: '法庭上沒有發生的事，你寫成發生過。專以筆錄為證，就是因為相信你不會這樣做。', set: [set('end', 'fake')], next: 'C2.end.070' },
    ] },
  { id: 'C2.end.050', if: is('end', 'tell'), cam: 'chief', who: 'presiding', law: ['刑訴§290'], text: '……書記官提醒得對。辯論終結以前，被告還有沒有最後要說的話？', next: 'C2.end.080' },
  { id: 'C2.end.060', if: is('end', 'wait'), cam: 'cDefender', who: 'defender', law: ['刑訴§290'], text: '審判長，還沒有問被告最後陳述。', next: 'C2.end.075' },
  { id: 'C2.end.070', if: is('end', 'fake'), cam: 'recTop', stage: [{ write: '審判長問：有無最後陳述？被告答：無' }], text: '你才剛打完，溫若瑾就站了起來：「審判長，還沒有問被告最後陳述。」', next: 'C2.end.075' },
  { id: 'C2.end.075', if: no(is('end', 'tell')), cam: 'chief', stage: [{ write: '辯護人促請詢問被告最後陳述' }], who: 'presiding', law: ['刑訴§290'], text: '對不起，是我漏了。辯論終結以前，被告還有沒有最後要說的話？', next: 'C2.end.080' },
  { id: 'C2.end.080', cam: 'cDefendant', who: 'defendant', text: '我拿了公司的錢，是我不對。可是，我沒有殺人。……對不起，以恩。', next: 'C2.end.090' },
  { id: 'C2.end.090', cam: 'recTop', law: ['刑訴§44Ⅰ⑫', '刑訴§41Ⅰ①'], text: '這是他在這個法庭上說的最後一句話。',
    choices: write('last', '被告答：', 'C2.end.100', [
      ['word', '我拿了公司的錢，是我不對。我沒有殺人。對不起，以恩', 'ok', ['刑訴§44Ⅰ⑫', '刑訴§41Ⅰ①'], '他承認了什麼、沒有承認什麼、向誰道歉，都在裡面。一個字都不用替他整理。'],
      ['plead', '我知道錯了，向被害人家屬道歉', 'flaw', ['刑訴§44Ⅰ⑫', '刑訴§41Ⅰ①'], '看起來像是認罪了。他說的錯是拿錢，同一句話裡，他說沒有殺人。'],
      ['gist', '如辯護人所述', 'flaw', ['刑訴§44Ⅰ⑫', '刑訴§290'], '最後陳述是留給他自己的。他說了，筆錄裡卻看不到他說什麼。'],
    ]) },
  { id: 'C2.end.100', cam: 'recTop', stage: [{ write: '{f.c2.t.last}' }], text: '你按下存檔。游標在最後一個字後面一閃一閃。', next: 'C2.end.110' },
  { id: 'C2.end.110', cam: 'chief', stage: [{ write: '辯論終結。退庭評議' }], who: 'presiding', law: ['國法§81', '國法§82Ⅰ'], text: '辯論終結。國民法官法庭退庭評議。', next: 'C2.end.120' },
  { id: 'C2.end.120', fade: true, cam: 'recView', date: '2027-06-11 15:50', stage: [{ clear: true }], set: [{ run: 'trialC' }, { run: 'paper' }], law: ['國法§85Ⅰ'], text: '九個人走進會議室，門關上了。你不能進去，裡面說的話，你一個字都不會知道。', next: 'C2.end.130' },
  { id: 'C2.end.130', cam: 'recTop', text: '法庭空了。四天的話，都在你的螢幕裡。', next: 'END' },
], { chapter: 'C2', line: 'clerk', cams: CITIZEN, ruan: ['ruan.010', 'ruan.140', { 'ruan.010': '第二天。阮氏秋在螢幕裡具結，通譯黎明珠在你旁邊。他說一句，黎明珠翻一句，你打一句。', 'ruan.100': '螢幕裡的阮氏秋低下頭，搖了搖頭。沒有人出聲。錄音機只錄到冷氣的聲音。' }], cai: 'cai.060', gao: { after: ['gao.020'], join: 'gao.045' } }), 'C2', 'clerk', CITIZEN, [{ card: 'lane', before: 'gao.060' }]);

const ME: Doc['for'] = ['clerk'];
/** 已經打進去的那幾行 */
const line = (key: string, prefix = ''): { if: Cond; text: string } => ({ if: { flag: `f.c2.t.${key}` }, text: `${prefix}{f.c2.t.${key}}` });
export const docs: Doc[] = [
  ...before,
  { id: 'c2.d1', title: '六月八日審判筆錄（節本）', for: ME, if: { flag: 'f.c2.t.strike' }, body: ['國民法官 1 號至 6 號、備位 1、2 號到庭。', '檢察官陳述起訴要旨。', line('strike')] },
  { id: 'c2.d2', title: '六月九日審判筆錄（節本）', for: ME, if: { flag: 'f.c2.t.ruan' }, body: ['證人阮氏秋：', line('ruan'), line('fix'), line('nod', '檢察官問：你有沒有回他？　'), { if: { flag: 'f.c2.t.cai' }, text: '證人蔡萬壽：' }, line('cai'), line('face'), line('obj'), { if: { flag: 'f.c2.t.gao' }, text: '證人高啟仁：' }, line('gao')] },
  { id: 'c2.d3', title: '六月十日審判筆錄（節本）', for: ME, if: { flag: 'f.c2.t.term' }, body: ['鑑定人方靜儀：羅永峻頭部三處傷，何素雲一處。', line('term'), line('hush', '檢察官問：為什麼沒有打 119？　')] },
  { id: 'c2.d4', title: '六月十一日審判筆錄（節本）', for: ME, if: { flag: 'f.c2.t.last' }, body: ['檢察官、被告、辯護人依序辯論。', '審判長問：有沒有最後要說的話？', line('last'), '辯論終結。'] },
];
