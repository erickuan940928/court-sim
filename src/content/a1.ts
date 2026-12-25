// 檢察官線　第一章：現場與指揮。玩家是偵查檢察官顧衡之。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C17，法律依據見 docs/LAW.md L1～L4。
//
// 旗標（都在 f.a1，後面的章節會用）：
//   shoe  'keep' | 'skip'            鞋印有沒有留下紀錄          dna   'all' | 'one'   扳手和誰比對
//   ruan  'sworn' | 'police'         阮氏秋的話是誰問的          interp 有沒有請通譯
//   phone 'limit' | 'all'、kin 'cut' | 'keep'、car true | false   搜索票聲請書怎麼改
//   how   'warrant' | 'after'        拘票先簽還是事後補          rights 有沒有交代告知權利
//   coat  'warrant' | 'honest' | 'blind' | 'fake'   車上那件外套怎麼來的、筆錄怎麼記
import type { Chapter, Cond, Doc, Effect, Node, WarrantForm } from '../engine/types';

export const chapter: Chapter = {
  id: 'A1', title: '第一章　現場與指揮', order: 1, line: 'prosecutor', me: 'prosecutor_inv',
  brief: '你是偵查檢察官。到現場相驗，指揮警方找人、找證據。每一個決定，之後都要在法庭上說明。',
  start: 'A1.scene.010', date: '2026-10-17 09:50', audience: 0,
  cast: { police_jiang: 'plantLeft' }, titles: { police_jiang: '偵查佐', expert_fang: '法醫師', daughter: '被害人的女兒', witness_ruan: '印刷技術員', interp_vi: '越南語通譯' },
  init: [{ set: ['role', 'prosecutor.inv'] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.a1.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.a1.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const car: Cond = { flag: 'f.a1.car' };

const form: WarrantForm = {
  title: '搜索票聲請書（送你許可）',
  head: [['聲請人', '澄安市政府警察局北岸分局'], ['案由', '殺人'], ['受搜索人', '沈柏舟']],
  rows: [
    { node: 'A1.apply.110', label: '手機', ask: '沈柏舟手機裡的全部資料。', mark: { limit: '限範圍', all: '照寫' } },
    { node: 'A1.apply.120', label: '親友', ask: '沈柏舟所有親友的住處。東西可能藏在別人家。', mark: { cut: '刪除', keep: '照寫' } },
    { node: 'A1.apply.130', label: '遺漏', ask: '還有沒有漏掉的地方？', mark: { car: '補上車子', none: '沒有' } },
  ],
};

export const nodes: Node[] = [
  // ── 現場 ──
  { id: 'A1.scene.010', scene: 'plant', cam: 'plant', light: 'day', step: '到現場', date: '2026-10-17 09:50', text: '星期六上午，澄安市北岸區，永峻印刷廠。你是地檢署的檢察官顧衡之，今天輪值外勤。', next: 'A1.scene.020' },
  { id: 'A1.scene.020', cam: 'plantLeft', who: 'police_jiang', text: '檢座早。七點二十分，員工來開門發現的。老闆羅永峻，還有他太太何素雲，都過世了。', next: 'A1.scene.030' },
  { id: 'A1.scene.030', cam: 'plant', text: '廠房最裡面用白色屏風圍了起來。遺體在屏風後面。', next: 'A1.scene.040' },
  { id: 'A1.scene.040', cam: 'plantLeft', who: 'police_jiang', anim: { police_jiang: 'nervous' }, text: '合夥人沈柏舟的車，昨晚拍到進出巷子，現在人不見了。要不要先去抓他？',
    choices: [
      { id: 'look', text: '先封鎖現場，一處一處看過，記錄下來。', verdict: 'ok', law: ['刑訴§230Ⅲ', '刑訴§212'],
        why: '現場只有一次機會。先封鎖、勘察、記錄，之後才知道要找誰、找什麼。', set: [set('first', 'look')], next: 'A1.scene.060' },
      { id: 'chase', text: '所有人都去找沈柏舟，現場晚點再看。', verdict: 'flaw', law: ['刑訴§230Ⅲ', '刑訴§2Ⅰ'],
        why: '還沒看過現場就認定是他，後面很容易只看到對他不利的東西。', set: [set('first', 'chase')], next: 'A1.scene.050' },
      { id: 'family', text: '先讓家屬進來看看，少了什麼東西。', verdict: 'flaw', law: ['刑訴§230Ⅲ'],
        why: '勘察完成以前讓人進出，腳印、指紋都可能被蓋掉。家屬可以等勘察之後再請教。', set: [set('first', 'family')], next: 'A1.scene.050' },
    ] },
  { id: 'A1.scene.050', if: no(is('first', 'look')), cam: 'plantLeft', who: 'police_jiang', text: '那……鑑識的同事還在採證，要叫他們停嗎？', next: 'A1.scene.055' },
  { id: 'A1.scene.055', if: no(is('first', 'look')), cam: 'plantLeft', who: 'prosecutor_inv', text: '不用停。照你們的程序，先把現場做完。', next: 'A1.scene.060' },
  { id: 'A1.scene.060', cam: 'plantDoor', step: '勘察現場', law: ['刑訴§212', '刑訴§213①'], text: '後門。門鎖鬆脫，掛在門板上。員工說，鎖壞了兩個星期。', next: 'A1.scene.070' },
  { id: 'A1.scene.070', cam: 'plantTop', stage: [{ lay: 'shoe', at: 'work' }], who: 'police_jiang', text: '後巷有一枚鞋印，太模糊了，鑑識說沒辦法比對。這個不用記了吧？',
    choices: [
      { id: 'keep', text: '要記。拍照、測量，寫進勘察報告。', verdict: 'ok', law: ['刑訴§2Ⅰ', '刑訴§42Ⅰ'],
        why: '不能比對，不代表沒有意義。可能有別人從後門出入，這對嫌疑人有利，一樣要留下來。', set: [set('shoe', 'keep')], next: 'A1.scene.090' },
      { id: 'skip', text: '不能比對就不用寫了，報告簡單一點。', verdict: 'flaw', law: ['刑訴§2Ⅰ', '刑訴§42Ⅰ'],
        why: '檢察官對有利、不利的情形都要注意。沒有寫進報告，以後就沒有人知道有這枚鞋印。', set: [set('shoe', 'skip')], next: 'A1.scene.080' },
    ] },
  { id: 'A1.scene.080', cam: 'plantTop', text: '照片被收進一個沒有標籤的信封。', next: 'A1.scene.090' },
  { id: 'A1.scene.090', cam: 'plantSafe', stage: [{ lay: null, at: 'work' }], text: '辦公角落的保險箱開著，一疊一疊的鈔票還在裡面。架上的帳冊，中間空了一格。', next: 'A1.scene.100' },
  { id: 'A1.scene.100', cam: 'plantLeft', who: 'police_jiang', text: '三十八萬現金沒有動，只少了一本帳冊。這不是小偷，一定是自己人。', next: 'A1.scene.110' },
  { id: 'A1.scene.110', cam: 'plantLeft', who: 'prosecutor_inv', text: '先寫看到什麼，不要寫「一定」。後門沒有鎖，誰都進得來。', next: 'A1.scene.120' },
  { id: 'A1.scene.120', cam: 'plantTop', stage: [{ lay: 'wrench', at: 'work' }], who: 'police_jiang', text: '可能是這支扳手。它平常就放在工作檯，廠裡的人都會用。送驗要比對誰？',
    choices: [
      { id: 'all', text: '會用到它的人都採檢體，一起比對。', verdict: 'ok', law: ['刑訴§2Ⅰ'],
        why: '大家都會摸的工具，驗出一個人的 DNA 說明不了什麼。知道還有誰的，才能判斷。', set: [set('dna', 'all')], next: 'A1.fang.010' },
      { id: 'one', text: '先和沈柏舟比對就好，比較快。', verdict: 'flaw', law: ['刑訴§2Ⅰ'],
        why: '只比對一個人，結果只會是「有他」或「沒有他」。別人的 DNA 在不在上面，就看不出來了。', set: [set('dna', 'one')], next: 'A1.fang.010' },
    ] },

  // ── 相驗、解剖 ──
  { id: 'A1.fang.010', fade: true, cam: 'plantLeft', step: '相驗', date: '2026-10-17 10:10', stage: [{ lay: null, at: 'work' }, { remove: 'police_jiang' }, { put: 'expert_fang', seat: 'plantLeft' }], who: 'expert_fang', law: ['刑訴§218Ⅰ', '刑訴§216Ⅱ'],
    text: '檢察官，我是法醫師方靜儀。相驗做完了，兩位都有頭部外傷。', next: 'A1.fang.020' },
  { id: 'A1.fang.020', who: 'expert_fang', text: '是不是死因、什麼時候發生的，從外表我不能確定。', next: 'A1.fang.030' },
  { id: 'A1.fang.030', cam: 'plantLeft', who: 'prosecutor_inv', law: ['刑訴§213④', '刑訴§216Ⅲ'], text: '那就要解剖。請妳排時間，家屬那邊我來說明。', next: 'A1.fang.040' },
  { id: 'A1.fang.040', fade: true, cam: 'plantRight', date: '2026-10-17 10:40', stage: [{ remove: 'expert_fang' }, { put: 'daughter', seat: 'plantRight' }], who: 'daughter', anim: { daughter: 'sad' }, text: '我是羅以恩。他們說……要解剖？我不想讓爸媽再受一次傷。',
    choices: [
      { id: 'explain', text: '說明為什麼需要，也告訴她：解剖時家屬可以在場。', verdict: 'ok', law: ['刑訴§217Ⅱ', '刑訴§213④'],
        why: '解剖不用家屬同意，但是要通知家屬，也要准許他們在場。說清楚原因，是對她的尊重。', set: [set('kinTold', 'explain')], next: 'A1.fang.060' },
      { id: 'rule', text: '這是規定，請在通知書上簽名。', verdict: 'flaw', law: ['刑訴§217Ⅱ'],
        why: '程序沒有錯，可是她不知道為什麼，也不知道自己可以在場。通知不只是簽名。', set: [set('kinTold', 'rule')], next: 'A1.fang.050' },
      { id: 'promise', text: '好，我答應妳，不解剖。', verdict: 'flaw', law: ['刑訴§218Ⅲ', '刑訴§213④'],
        why: '有犯罪嫌疑，就要繼續調查。少了解剖報告，死因和時間都說不清楚，以後對誰都不公平。', set: [set('kinTold', 'promise')], next: 'A1.fang.050' },
    ] },
  { id: 'A1.fang.050', if: is('kinTold', 'rule'), cam: 'plantRight', who: 'daughter', text: '那我……可以陪著他們嗎？沒有人告訴我可不可以。', next: 'A1.fang.055' },
  { id: 'A1.fang.055', if: is('kinTold', 'promise'), cam: 'plantRight', who: 'daughter', text: '可是，法醫師說從外表看不出來。這樣還找得到是誰做的嗎？', next: 'A1.fang.057' },
  { id: 'A1.fang.057', if: no(is('kinTold', 'explain')), cam: 'plantRight', who: 'prosecutor_inv', law: ['刑訴§217Ⅱ'], text: '對不起，我沒有說清楚。要解剖，才知道發生了什麼事。那天妳可以在場。', next: 'A1.fang.060' },
  { id: 'A1.fang.060', cam: 'plantRight', who: 'daughter', text: '……我知道了。拜託你們，查清楚。', next: 'A1.ruan.010' },

  // ── 阮氏秋 ──
  { id: 'A1.ruan.010', fade: true, cam: 'plantRight', step: '第一位證人', date: '2026-10-17 11:20', stage: [{ remove: 'daughter' }, { put: 'police_jiang', seat: 'plantLeft' }, { put: 'witness_ruan', seat: 'plantRight' }], who: 'witness_ruan', text: '我是阮氏秋，印刷技術員。早上是我開的門。', next: 'A1.ruan.020' },
  { id: 'A1.ruan.020', cam: 'plantRight', who: 'witness_ruan', text: '工作的事我可以說國語。這件事……我怕說錯。',
    choices: [
      { id: 'yes', text: '請越南語通譯過來，等到了再問。', verdict: 'ok', law: ['刑訴§99Ⅱ', '刑訴§99Ⅰ'],
        why: '她已經說了怕講錯。用最熟悉的語言，才說得準確，以後也不會為了一個字的意思爭執。', set: [set('interp', true)], next: 'A1.ruan.040' },
      { id: 'no', text: '妳國語說得很好，慢慢說就可以。', verdict: 'flaw', law: ['刑訴§99Ⅱ'],
        why: '聽得懂，和能夠準確作證，是兩件事。她提出來了，就應該請通譯。', set: [set('interp', false)], next: 'A1.ruan.030' },
      { id: 'friend', text: '找一個會越南語的同事來幫忙翻譯。', verdict: 'flaw', law: ['刑訴§99Ⅱ'],
        why: '同事可能也是證人，也不一定翻得準確。要請和案件無關的通譯。', set: [set('interp', false)], next: 'A1.ruan.030' },
    ] },
  { id: 'A1.ruan.030', if: no({ flag: 'f.a1.interp' }), cam: 'plantRight', who: 'witness_ruan', text: '「爭執」和「吵架」一樣嗎？我不確定要用哪一個。', next: 'A1.ruan.035' },
  { id: 'A1.ruan.035', if: no({ flag: 'f.a1.interp' }), cam: 'plantRight', who: 'prosecutor_inv', law: ['刑訴§99Ⅱ'], text: '妳說得對，還是請通譯來。我們等一下。', next: 'A1.ruan.040' },
  { id: 'A1.ruan.040', fade: true, cam: 'plant', date: '2026-10-17 12:15', stage: [{ remove: 'police_jiang' }, { put: 'interp_vi', seat: 'plantLeft' }], text: '通譯黎明珠到了，站在阮氏秋旁邊。', next: 'A1.ruan.050' },
  { id: 'A1.ruan.050', cam: 'plant', text: '她知道的事可能很重要。這份筆錄，要由誰來問？',
    choices: [
      { id: 'sworn', text: '你自己問。先說明偽證的處罰，請她具結。', verdict: 'ok', law: ['刑訴§186Ⅰ', '刑訴§187Ⅰ', '刑訴§159-1Ⅱ'],
        why: '在檢察官面前具結說的話，除了顯然不可信的情況，審判時可以當證據。', set: [set('ruan', 'sworn')], next: 'A1.ruan.060' },
      { id: 'police', text: '交給警方做筆錄，之後需要再傳她。', verdict: 'discretion', law: ['刑訴§196-1Ⅰ', '刑訴§159-2'],
        why: '警方可以先問。不過警詢筆錄在審判時原則上不能直接當證據，以後可能還是要請她出庭。', set: [set('ruan', 'police')], next: 'A1.ruan.070' },
    ] },
  { id: 'A1.ruan.060', if: is('ruan', 'sworn'), cam: 'plantRight', stage: [{ hold: 'paper', who: 'witness_ruan' }], who: 'witness_ruan', law: ['刑訴§189Ⅰ'], text: '今天據實陳述，絕對沒有隱瞞、誇大、修飾、刪減。', next: 'A1.ruan.065' },
  { id: 'A1.ruan.065', if: is('ruan', 'sworn'), cam: 'plantRight', stage: [{ hold: null, who: 'witness_ruan' }], who: 'witness_ruan', text: '昨天下午五點四十分左右，沈先生和老闆在辦公室吵架。沈先生說：「你不要逼我。」', next: 'A1.ruan.080' },
  { id: 'A1.ruan.070', if: is('ruan', 'police'), cam: 'plantRight', who: 'witness_ruan', text: '我跟警察說了。昨天下午五點四十分左右，沈先生和老闆吵架。他說：「你不要逼我。」', next: 'A1.ruan.080' },
  { id: 'A1.ruan.080', cam: 'plantRight', who: 'witness_ruan', anim: { witness_ruan: 'nervous' }, text: '還有，今天早上他傳訊息給我。你看。', next: 'A1.ruan.090' },
  { id: 'A1.ruan.090', cam: 'plantTop', stage: [{ lay: 'hushPhone', at: 'work' }], text: '09:12，沈柏舟：「警察問你就說你沒聽到我們吵架」。',
    choices: [
      { id: 'agree', text: '問她願不願意讓你們翻拍，把同意寫進筆錄。', verdict: 'ok', law: ['刑訴§131-1', '刑訴§42Ⅰ'],
        why: '手機是她的。出於自願的同意，寫進筆錄，這張截圖以後才沒有爭議。', set: [set('message', 'agree')], next: 'A1.ruan.100' },
      { id: 'take', text: '把整支手機收走，回去再慢慢看。', verdict: 'flaw', law: ['刑訴§122Ⅱ', '刑訴§133-1Ⅱ'],
        why: '她是證人，不是嫌疑人。需要的只有這一則訊息，不該把她整支手機拿走。', set: [set('message', 'take')], next: 'A1.ruan.095' },
    ] },
  { id: 'A1.ruan.095', if: is('message', 'take'), cam: 'plantRight', stage: [{ lay: null, at: 'work' }], who: 'witness_ruan', text: '我媽媽每天打這支手機找我……可以只拍那一則嗎？', next: 'A1.ruan.097' },
  { id: 'A1.ruan.097', if: is('message', 'take'), cam: 'plantRight', who: 'prosecutor_inv', law: ['刑訴§131-1'], text: '可以。妳同意的話，我們只翻拍這一則，手機妳帶回去。', next: 'A1.apply.010' },
  { id: 'A1.ruan.100', if: is('message', 'agree'), cam: 'plantRight', stage: [{ lay: null, at: 'work' }], who: 'witness_ruan', text: '可以，我同意。……他平常對我很好。我不知道該不該說。', next: 'A1.apply.010' },

  // ── 審核搜索票聲請書 ──
  { id: 'A1.apply.010', fade: true, scene: 'office', cam: 'deskLeft', step: '搜索票聲請書', date: '2026-10-17 15:30', stage: [{ clear: true }, { put: 'police_jiang', seat: 'deskLeft' }], who: 'police_jiang', law: ['刑訴§128-1Ⅱ'],
    text: '檢座，搜索票聲請書寫好了。要你許可，我們才能送法院。', next: 'A1.apply.110' },
  { id: 'A1.apply.110', cam: 'desk', law: ['刑訴§128Ⅱ③'], text: '第一項：搜索沈柏舟手機裡的全部資料。', widget: { kind: 'warrant', form },
    choices: [
      { id: 'limit', text: '改成案發前後、和本案有關的資料。', verdict: 'ok', law: ['刑訴§128Ⅱ③'],
        why: '搜索票要寫明搜索什麼。範圍寫清楚，法院比較容易准，拿到的資料也站得住。', set: [set('phone', 'limit')], next: 'A1.apply.120' },
      { id: 'all', text: '照寫，手機裡什麼都可能有用。', verdict: 'flaw', law: ['刑訴§128Ⅱ③'],
        why: '不限範圍，等於沒有寫要找什麼。這種寫法不該送出去，讓法院替你把關。', set: [set('phone', 'all')], next: 'A1.apply.120' },
    ] },
  { id: 'A1.apply.120', cam: 'desk', law: ['刑訴§122Ⅱ'], text: '第二項：搜索沈柏舟所有親友的住處。', widget: { kind: 'warrant', form },
    choices: [
      { id: 'cut', text: '刪掉。沒有寫是誰，也沒有理由相信東西在那裡。', verdict: 'ok', law: ['刑訴§122Ⅱ', '刑訴§128Ⅱ③'],
        why: '親友是第三人，要有相當理由才能搜他們的家，還要寫明是哪一家。', set: [set('kin', 'cut')], next: 'A1.apply.130' },
      { id: 'keep', text: '留著，准不准讓法官決定。', verdict: 'flaw', law: ['刑訴§122Ⅱ', '刑訴§128-1Ⅱ'],
        why: '要先經過你許可，就是請你先把關。明知道沒有理由還送出去，等於沒有審核。', set: [set('kin', 'keep')], next: 'A1.apply.130' },
    ] },
  { id: 'A1.apply.130', cam: 'desk', law: ['刑訴§122Ⅰ', '刑訴§128Ⅱ③'], text: '最後看一遍。監視器拍到的是車子，整份聲請書裡，你要不要補什麼？', widget: { kind: 'warrant', form },
    choices: [
      { id: 'car', text: '補上沈柏舟的車。他那天是開車去的。', verdict: 'ok', law: ['刑訴§122Ⅰ', '刑訴§128Ⅱ③'],
        why: '車子進出過現場，裡面可能有東西。現在寫進去，找到的時候就不用爭執能不能搜。', set: [set('car', true)], next: 'A1.apply.200' },
      { id: 'none', text: '沒有要補的，送法院。', verdict: 'flaw', law: ['刑訴§122Ⅰ', '刑訴§128Ⅱ③'],
        why: '他開車進出現場，聲請書卻沒有寫到車子。沒有寫的地方，搜索票就不包括。', set: [set('car', false)], next: 'A1.apply.200' },
    ] },
  { id: 'A1.apply.200', cam: 'deskLeft', who: 'police_jiang', text: '收到，我現在送去法院。', next: 'A1.apply.210' },
  { id: 'A1.apply.210', fade: true, cam: 'deskTop', date: '2026-10-17 17:40', stage: [{ remove: 'police_jiang' }, { lay: 'searchPaper', at: 'desk' }], set: [set('issued', true)], text: '法院核發的搜索票回來了。住處和手機，准許。', next: 'A1.apply.220' },
  { id: 'A1.apply.220', if: is('kin', 'keep'), cam: 'deskTop', law: ['刑訴§122Ⅱ', '刑訴§128-1Ⅲ'], text: '「所有親友的住處」駁回。法官寫：沒有特定處所，也沒有相當理由。', next: 'A1.apply.230' },
  { id: 'A1.apply.230', if: car, cam: 'deskTop', text: '車子也准許搜索，車牌號碼寫得清清楚楚。', next: 'A1.hunt.010' },

  // ── 找到人了 ──
  { id: 'A1.hunt.010', fade: true, cam: 'deskTop', light: 'night', step: '找到人了', date: '2026-10-17 20:15', stage: [{ lay: 'callPhone', at: 'desk' }], text: '晚上八點十五分，桌上的手機亮了。江子睿打來的。', next: 'A1.hunt.020' },
  { id: 'A1.hunt.020', cam: 'deskTop', who: 'police_jiang', voice: true, text: '找到了！他住在市區的旅館，用同事的名字登記。明天早上十點二十分，飛馬尼拉的機票。',
    choices: [
      { id: 'warrant', text: '簽發拘票，理由寫明有逃亡的事實，馬上送過去。', verdict: 'ok', law: ['刑訴§76②', '刑訴§77Ⅰ', '刑訴§77Ⅱ'],
        why: '嫌疑重大，又訂了機票、用別人的名字住宿，可以不先傳喚就拘提。拘票要寫明理由。', set: [set('how', 'warrant')], next: 'A1.hunt.040' },
      { id: 'after', text: '先把人帶回來，拘票之後再補。', verdict: 'flaw', law: ['刑訴§88-1Ⅰ④', '刑訴§88-1Ⅱ'],
        why: '事後補拘票，只限於情況緊急、來不及報告檢察官。他已經報告了，你現在就可以簽。', set: [set('how', 'after')], next: 'A1.hunt.030' },
      { id: 'summon', text: '寄傳票，請他星期一來說明。', verdict: 'flaw', law: ['刑訴§76②'],
        why: '他明天早上就要出國了。有逃亡的事實，可以直接拘提，不必先傳喚。', set: [set('how', 'warrant')], next: 'A1.hunt.035' },
    ] },
  { id: 'A1.hunt.030', if: is('how', 'after'), cam: 'deskTop', who: 'police_jiang', voice: true, text: '檢座，你人就在辦公室，要不要現在就簽？我派人過去拿。', next: 'A1.hunt.040' },
  { id: 'A1.hunt.035', cam: 'deskTop', who: 'police_jiang', voice: true, text: '星期一？檢座，他明天早上就飛了。', next: 'A1.hunt.040' },
  { id: 'A1.hunt.040', cam: 'deskTop', stage: [{ lay: 'arrestPaper', at: 'desk' }], law: ['刑訴§77Ⅱ②', '刑訴§77Ⅱ③'], text: '你在拘票上簽名。案由：殺人。拘提的理由，一條一條寫在下面。', next: 'A1.hunt.050' },
  { id: 'A1.hunt.050', cam: 'deskTop', stage: [{ lay: 'callPhone', at: 'desk' }], who: 'police_jiang', voice: true, text: '拘票收到，我們準備進去。檢座還有什麼要交代的？',
    choices: [
      { id: 'rights', text: '當場告知原因和權利。他要律師，就等律師到了再問。', verdict: 'ok', law: ['刑訴§89Ⅰ', '刑訴§95Ⅰ', '憲判8'],
        why: '拘提時要當場告知。這是可能判死刑的案件，律師到場以前，應該停止詢問。', set: [set('rights', true)], next: 'A1.car.010' },
      { id: 'quick', text: '注意安全就好。', verdict: 'flaw', law: ['刑訴§89Ⅰ', '刑訴§230Ⅰ'],
        why: '安全要緊，但是警察受你指揮。告知權利、等律師這兩件事，沒有交代就可能出錯。', set: [set('rights', false)], next: 'A1.car.010' },
      { id: 'push', text: '趁律師還沒到，先問出東西來。', verdict: 'illegal', err: 'ERR_RIGHTS', law: ['刑訴§95Ⅰ', '刑訴§158-2Ⅱ', '憲判8'],
        why: '這是要警方違反法律。這樣問出來的話，原則上不能當證據，整個案子也會被拖下水。', set: [set('rights', false), set('pushed', true)], next: 'A1.car.010' },
    ] },

  // ── 車上的外套 ──
  { id: 'A1.car.010', fade: true, cam: 'deskTop', step: '車上的外套', date: '2026-10-17 21:00', stage: [{ lay: 'callPhone', at: 'desk' }], text: '九點整，手機又亮了。', next: 'A1.car.020' },
  { id: 'A1.car.020', cam: 'deskTop', who: 'police_jiang', voice: true, text: '人在八點四十五分帶到了，在旅館房間裡，沒有反抗。', branch: [{ if: no(car), to: 'A1.car.040' }], next: 'A1.car.030' },
  { id: 'A1.car.030', if: car, cam: 'deskTop', set: [set('coat', 'warrant')], who: 'police_jiang', voice: true, law: ['刑訴§128Ⅱ③'], text: '停車場那台車，我們照搜索票搜了。後座有一件外套，右邊袖口有血跡。', next: 'A1.car.035' },
  { id: 'A1.car.035', if: car, cam: 'deskTop', who: 'prosecutor_inv', law: ['刑訴§42Ⅰ', '刑訴§42Ⅱ'], text: '從開車門到裝袋，全部寫進搜索筆錄。外套送驗，和兩位被害人比對。', next: 'A1.end.010' },
  { id: 'A1.car.040', if: no(car), cam: 'deskTop', who: 'police_jiang', voice: true, text: '還有，停車場那台車，我們拿他的鑰匙打開看了。後座有一件外套，袖口有血跡！', next: 'A1.car.050' },
  { id: 'A1.car.050', if: no(car), cam: 'deskTop', law: ['刑訴§130'], text: '搜索票上沒有那台車。人在房間裡被帶走，車鎖在六十公尺外的停車場。', next: 'A1.car.060',
    choices: [
      { id: 'honest', text: '照實寫：沒有票、怎麼開的車、誰決定的，全部記下來。', verdict: 'ok', law: ['刑訴§42Ⅰ', '刑訴§158-4', '刑訴§2Ⅰ'],
        why: '這次搜索可能違法。能不能當證據，以後由法院權衡。你能做的，是讓經過清清楚楚。', set: [set('coat', 'honest')], next: 'A1.car.070' },
      { id: 'blind', text: '拘提的時候本來就可以搜車，不用特別寫。', verdict: 'flaw', law: ['刑訴§130', '刑訴§42Ⅰ'],
        why: '附帶搜索要看他當時能不能立即掌控那台車。這一點有爭議，不寫下來，以後會更難說明。', set: [set('coat', 'blind')], next: 'A1.car.060' },
      { id: 'fake', text: '筆錄寫成他同意你們搜車。', verdict: 'illegal', err: 'ERR_FALSE_RECORD', law: ['刑訴§131-1', '刑法§213'],
        why: '同意搜索要出於自願，還要寫進筆錄。他沒有同意卻這樣寫，是公務員登載不實，是犯罪。', set: [set('coat', 'fake')], next: 'A1.car.065' },
    ] },
  { id: 'A1.car.060', if: is('coat', 'blind'), cam: 'deskTop', who: 'police_jiang', voice: true, text: '好，那我寫「附帶搜索」四個字。', next: 'A1.end.010' },
  { id: 'A1.car.065', if: is('coat', 'fake'), cam: 'deskTop', who: 'police_jiang', voice: true, text: '……檢座，他沒有同意。這個我不敢寫。', next: 'A1.car.067' },
  { id: 'A1.car.067', if: is('coat', 'fake'), cam: 'deskTop', text: '電話兩頭都沒有說話。最後，你請他照實寫。可是這句話，他聽到了。', next: 'A1.end.010' },
  { id: 'A1.car.070', if: is('coat', 'honest'), cam: 'deskTop', who: 'police_jiang', voice: true, text: '知道了。鑰匙是從他身上拿的，決定搜車的是我，我會寫清楚。', next: 'A1.end.010' },

  // ── 二十四小時開始 ──
  { id: 'A1.end.010', cam: 'deskTop', step: '二十四小時', who: 'prosecutor_inv', law: ['刑訴§93Ⅱ'], text: '人帶到的時間是八點四十五分。從那一刻開始，我們只有二十四小時。', next: 'A1.end.020' },
  { id: 'A1.end.020', cam: 'deskTop', stage: [{ lay: null, at: 'desk' }, { lay: 'scenePaper', at: 'desk' }], text: '你把現場勘察報告翻開，從第一頁開始看。今天晚上，不會有人回家了。', next: 'END' },
];

const ME = ['prosecutor_inv'] as const;
export const docs: Doc[] = [
  { id: 'a1.scene', title: '現場勘察報告（節本）', for: [...ME], if: { flag: 'f.a1.dna' }, body: ['正門沒有破壞。後門的鎖壞了兩個星期。', '保險箱開著，現金三十八萬元還在，少了一本帳冊。', { if: is('shoe', 'keep'), text: '後巷有一枚鞋印，太模糊，無法比對。已經拍照、測量。' }, '扣押扳手一支，廠內公用。', { if: is('dna', 'all'), text: '送驗：和沈柏舟、羅永峻、阮氏秋比對。' }, { if: is('dna', 'one'), text: '送驗：和沈柏舟比對。' }] },
  { id: 'a1.ruan', title: '阮氏秋的筆錄（節本）', for: [...ME], if: { flag: 'f.a1.message' }, body: [{ if: is('ruan', 'sworn'), text: '檢察官訊問。已經具結，由越南語通譯傳譯。' }, { if: is('ruan', 'police'), text: '警方詢問，沒有具結。由越南語通譯傳譯。' }, '10 月 16 日 17:40 左右，沈柏舟和羅永峻在辦公室吵架，沈柏舟說：「你不要逼我。」', '10 月 17 日 09:12，沈柏舟傳訊息：「警察問你就說你沒聽到我們吵架」。經她同意翻拍。'] },
  { id: 'a1.search', title: '搜索票', for: [...ME], if: { flag: 'f.a1.issued' }, body: ['准許：沈柏舟的住處。', '准許：沈柏舟的手機，限案發前後、和本案有關的資料。', { if: car, text: '准許：沈柏舟的車。' }, { if: is('kin', 'keep'), text: '駁回：所有親友的住處。沒有特定處所，也沒有相當理由。' }] },
  { id: 'a1.arrest', title: '拘提報告', for: [...ME], if: { flag: 'f.a1.coat' }, body: ['20:45　在旅館房間拘提沈柏舟，沒有抵抗。', '用同事的名字登記住宿。訂了 10 月 18 日 10:20 飛往馬尼拉的機票。', { if: is('coat', 'warrant'), text: '依搜索票搜索車輛，扣押外套一件，右袖口有血跡。' }, { if: is('coat', 'honest'), text: '沒有搜索票。偵查佐江子睿決定用沈柏舟的鑰匙打開車子，扣押外套一件，右袖口有血跡。' }, { if: is('coat', 'blind'), text: '附帶搜索車輛，扣押外套一件，右袖口有血跡。' }, { if: is('coat', 'fake'), text: '沒有搜索票，沈柏舟也沒有同意。扣押外套一件，右袖口有血跡。' }] },
];
