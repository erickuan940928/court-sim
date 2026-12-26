// 檢察官線　第三章：起訴或不起訴。玩家是偵查檢察官顧衡之，2026 年 10 月底到 2027 年 1 月 29 日。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C19。
//
// 旗標（都在 f.a3，後面的章節會用）：
//   line   'redo' | 'same' | 'keep'      蔡萬壽的指認有沒有重做            note   'both' | 'first' | 'fake'  兩次指認怎麼記
//   gao    'call' | 'skip'               有沒有傳喚高啟仁                  told   有沒有主動告知他可以拒絕證言
//   file   'all' | 'drop'                查不清楚的地方有沒有附卷          money  'full' | 'half' | 'omit'    保單怎麼寫
//   psych  'do' | 'no'                   有沒有做精神鑑定                  press  'none' | 'tell' | 'sure'    怎麼回答記者
//   kin    'honest' | 'promise' | 'cold' 怎麼回答羅以恩                    times  'table' | 'omit'            對不上的時間有沒有寫出來
//   decide 'charge' | 'drop'             起訴或不起訴                      ordered 不起訴之後，高檢署命令起訴（order 是你的反應）
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';

export const chapter: Chapter = {
  id: 'A3', title: '第三章　起訴或不起訴', order: 3, line: 'prosecutor', after: 'A2', me: 'prosecutor_inv',
  brief: '你是偵查檢察官。沈柏舟在押，你有兩個月，最多四個月。把疑點查清楚，再決定要不要起訴。',
  start: 'A3.line.010', date: '2026-10-28 10:00', audience: 0,
  cast: { police_jiang: 'deskLeft', clerk_inv: 'deskRight' },
  titles: { police_jiang: '偵查佐', prosecutor_inv: '檢察官', defender: '辯護人', witness_cai: '證人', witness_gao: '證人', daughter: '被害人的女兒' },
  init: [{ set: ['role', 'prosecutor.inv'] }, { set: ['detention', 'detained'] },
    { set: ['f.a1', { first: 'look', shoe: 'keep', dna: 'all', kinTold: 'explain', interp: true, ruan: 'sworn', message: 'agree', phone: 'limit', kin: 'cut', car: true, issued: true, how: 'warrant', rights: true, coat: 'warrant' }] },
    { set: ['f.a2', { e5: 'aside', ask: 'rest', claim: 'note', bruise: 'open', decide: 'detain', cite: 'fine', seal: 'part', night: 'agree', plead: 'facts', ordered: true }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.a3.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.a3.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const shoe: Cond = { eq: ['f.a1.shoe', 'keep'] };

const witness = (who: RoleId): StageCue[] => [{ clear: true }, { put: 'clerk_inv', seat: 'inqClerk' }, { put: who, seat: 'inqDefendant' }, { put: 'bailiff', seat: 'inqBailiff' }];
const office: StageCue[] = [{ clear: true }, { put: 'clerk_inv', seat: 'deskRight' }];
const visit = (who: RoleId): StageCue[] => [...office, { put: who, seat: 'deskLeft' }];
const court: StageCue[] = [{ clear: true }, { put: 'judge_duty', seat: 'presiding' }, { put: 'clerk', seat: 'clerk' }, { put: 'prosecutor_inv', seat: 'prosecutor' }, { put: 'defender', seat: 'defender' }, { put: 'defendant', seat: 'defendant' }, { put: 'bailiff', seat: 'bailiff' }];

export const nodes: Node[] = [
  // ── 重新指認 ──
  { id: 'A3.line.010', scene: 'office', cam: 'deskTop', light: 'day', step: '指認', date: '2026-10-28 10:00', stage: [{ lay: 'files', at: 'desk' }], text: '十月底。你重新翻開偵查卷，先看隔壁五金行老闆蔡萬壽的警詢筆錄。', next: 'A3.line.020' },
  { id: 'A3.line.020', cam: 'deskLeft', who: 'police_jiang', text: '他指認得很乾脆。照片一拿出來，馬上就說是他。', next: 'A3.line.030' },
  { id: 'A3.line.030', cam: 'deskLeft', who: 'prosecutor_inv', text: '你們給他看了幾張照片？', next: 'A3.line.040' },
  { id: 'A3.line.040', cam: 'deskLeft', who: 'police_jiang', anim: { police_jiang: 'nervous' }, law: ['刑訴§2Ⅰ', '刑訴§228Ⅱ'], text: '……一張。就是沈柏舟的。',
    choices: [
      { id: 'redo', text: '請他先說看到的樣子，再從好幾個相似的人裡指認，全程錄影。', verdict: 'ok', law: ['刑訴§2Ⅰ', '刑訴§228Ⅱ'],
        why: '只看一張照片，等於先告訴他答案。重做可以補救一部分，但是第一次的影響還在，兩次的經過都要留在卷裡。', set: [set('line', 'redo')], next: 'A3.line.050' },
      { id: 'same', text: '再拿那張照片，請他確認一次。', verdict: 'flaw', law: ['刑訴§2Ⅰ'],
        why: '問題就出在只有一張照片。同樣的方法再做一次，只會讓他更相信自己沒有認錯。', set: [set('line', 'same')], next: 'A3.line.060' },
      { id: 'keep', text: '他已經指認了，不用再做。', verdict: 'flaw', law: ['刑訴§2Ⅰ'],
        why: '指認的方法有問題，到了法庭一定會被質疑。拖得愈久，他的記憶愈不可靠。', set: [set('line', 'keep')], next: 'A3.line.060' },
    ] },
  { id: 'A3.line.050', if: is('line', 'redo'), cam: 'deskLeft', who: 'police_jiang', text: '好。我找七個人，年紀和身材都差不多。也會告訴他，人不一定在裡面。', next: 'A3.line.060' },
  { id: 'A3.line.060', fade: true, scene: 'inquiryWitness', cam: 'inqDefendant', step: '訊問證人', date: '2026-11-04 14:00', stage: [...witness('witness_cai'), { hold: 'paper', who: 'witness_cai' }], law: ['刑訴§186Ⅰ', '刑訴§158-3', '刑訴§159-1Ⅱ'], text: '一星期後，蔡萬壽來到偵查庭。他朗讀結文，簽了名。', next: 'A3.line.070' },
  { id: 'A3.line.070', cam: 'inqDefendant', stage: [{ hold: null, who: 'witness_cai' }], who: 'witness_cai', text: '十點出頭，隔壁有人在吵架。十點四十分左右，有個穿深色外套的男人走出來。',
    branch: [{ if: is('line', 'redo'), to: 'A3.line.090' }], next: 'A3.line.080' },
  { id: 'A3.line.080', if: no(is('line', 'redo')), cam: 'inqDefendant', who: 'witness_cai', text: '就是沈柏舟啊。照片我都看過了，警察不是也抓到他了？', next: 'A3.gao.005' },
  { id: 'A3.line.090', if: is('line', 'redo'), cam: 'inqDefendant', who: 'witness_cai', text: '臉喔……那邊暗暗的，我看到的是外套。剛才那七個人，有兩個很像，我不敢說是哪一個。', next: 'A3.line.100' },
  { id: 'A3.line.100', if: is('line', 'redo'), cam: 'inqDefendant', who: 'witness_cai', anim: { witness_cai: 'nervous' }, text: '可是我上次說是他。這樣……要怎麼辦？', next: 'A3.gao.005',
    choices: [
      { id: 'both', text: '兩次都照實記：上次只看一張照片，這次不能確定。', verdict: 'ok', law: ['刑訴§2Ⅰ', '刑訴§41Ⅰ'],
        why: '這次的結果對沈柏舟有利，也要留下來。證人改變說法不一定是說謊，法院要知道前後的經過。', set: [set('note', 'both')], next: 'A3.gao.005' },
      { id: 'first', text: '上次說得比較清楚，這次的先不用附卷。', verdict: 'flaw', law: ['刑訴§2Ⅰ', '刑訴§41Ⅰ'],
        why: '重做一次，就是因為上次的方法有問題。結果不如預期就不附卷，等於把有利的證據藏起來。', set: [set('note', 'first')], next: 'A3.line.110' },
      { id: 'fake', text: '你就說是他。筆錄這樣寫，大家都省事。', verdict: 'illegal', err: 'ERR_FALSE_RECORD', law: ['刑法§213', '刑訴§41Ⅰ'],
        why: '他說不能確定，筆錄卻寫確定，就是登載不實。這樣做的檢察官，自己就犯罪了。', set: [set('note', 'fake')], next: 'A3.line.110' },
    ] },
  { id: 'A3.line.110', if: no(is('note', 'both')), cam: 'inqClerk', who: 'clerk_inv', law: ['刑訴§41Ⅰ'], text: '檢察官，指認有錄影，他剛才說的話我也記了。筆錄，我只能照實寫。', next: 'A3.gao.005' },

  // ── 高啟仁 ──
  { id: 'A3.gao.005', fade: true, scene: 'office', cam: 'deskRight', step: '另一個債主', date: '2026-11-09 09:30', stage: [...office, { hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', text: '辯護人又寄書狀來，請求調查高啟仁。羅永峻欠他九百萬，案發前收過他的威脅簡訊。', next: 'A3.gao.010' },
  { id: 'A3.gao.010', cam: 'deskRight', stage: [{ hold: null, who: 'clerk_inv' }], who: 'clerk_inv', law: ['刑訴§2Ⅱ'], text: '檢察官，要查這個人嗎？',
    choices: [
      { id: 'call', text: '傳他來作證，也調他的通聯和附近的監視器。', verdict: 'ok', law: ['刑訴§2Ⅰ', '刑訴§2Ⅱ', '刑訴§175Ⅰ'],
        why: '有利的線索也要查。查清楚了，不論結果怎樣，你的決定都會更站得住。', set: [set('gao', 'call')], next: 'A3.gao.100' },
      { id: 'skip', text: '人已經抓到了，不要節外生枝。', verdict: 'flaw', law: ['刑訴§2Ⅰ', '刑訴§2Ⅱ'],
        why: '檢察官對被告有利的情形也要注意。不查，這個疑點就會一直跟著案子，直到法庭上。', set: [set('gao', 'skip')], next: 'A3.gao.020' },
      { id: 'grab', text: '他很可疑，直接簽拘票把他帶來。', verdict: 'flaw', law: ['刑訴§175Ⅰ', '刑訴§178Ⅰ'],
        why: '證人要先傳喚。合法傳喚之後，沒有正當理由不來，才能拘提。', set: [set('gao', 'call'), set('grab', true)], next: 'A3.gao.030' },
    ] },
  { id: 'A3.gao.020', if: is('gao', 'skip'), cam: 'deskRight', who: 'clerk_inv', text: '那我就回覆辯護人，目前沒有調查的必要。……她應該會再問。', next: 'A3.money.010' },
  { id: 'A3.gao.030', if: { flag: 'f.a3.grab' }, cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§178Ⅰ'], text: '他還沒有被傳喚過，不能直接拘提。我先寄傳票。', next: 'A3.gao.100' },
  { id: 'A3.gao.100', if: is('gao', 'call'), fade: true, scene: 'inquiryWitness', cam: 'inqDefendant', date: '2026-11-12 10:00', stage: witness('witness_gao'), who: 'witness_gao', text: '我只是來討債的，怎麼坐到這裡來了？我說的話，會不會害到我自己？', next: 'A3.money.010',
    choices: [
      { id: 'tell', text: '會讓你自己被追訴的問題，你可以拒絕回答。', verdict: 'ok', law: ['刑訴§181', '刑訴§186Ⅱ'],
        why: '證人可能因為作證被追訴時，要主動告知他可以拒絕證言。你懷疑他，更要說清楚。', set: [set('told', true)], next: 'A3.gao.130' },
      { id: 'calm', text: '你又不是被告，放心說就好。', verdict: 'flaw', law: ['刑訴§181', '刑訴§186Ⅱ'],
        why: '你心裡懷疑他，嘴上卻叫他放心。沒有告知就問出來的話，以後很難拿來用。', next: 'A3.gao.120' },
      { id: 'must', text: '證人一定要回答，不說就罰你。', verdict: 'flaw', law: ['刑訴§181', '刑訴§186Ⅱ'],
        why: '作證是義務，但是會讓自己被追訴的問題可以拒絕。這樣說，剛好說反了。', next: 'A3.gao.120' },
    ] },
  { id: 'A3.gao.120', if: no(is('told', true)), cam: 'inqClerk', who: 'clerk_inv', law: ['刑訴§186Ⅱ'], text: '檢察官，要先告知他可以拒絕證言。這一項要記在筆錄上。', next: 'A3.gao.130' },
  { id: 'A3.gao.130', if: is('gao', 'call'), cam: 'inqDefendant', stage: [{ hold: 'paper', who: 'witness_gao' }], law: ['刑訴§186Ⅰ', '刑訴§186Ⅱ'], text: '你告知清楚之後，高啟仁朗讀結文，簽了名。', next: 'A3.gao.140' },
  { id: 'A3.gao.140', if: is('gao', 'call'), cam: 'inqDefendant', stage: [{ hold: null, who: 'witness_gao' }], who: 'prosecutor_inv', text: '你傳簡訊說「十六號再不還，別怪我」。十六號晚上，你的機車就在工廠後巷。', next: 'A3.gao.150' },
  { id: 'A3.gao.150', if: is('gao', 'call'), cam: 'inqDefendant', who: 'witness_gao', text: '我去便利商店買菸，不行嗎？一包菸而已，誰會留發票。', next: 'A3.gao.160' },
  { id: 'A3.gao.160', if: is('gao', 'call'), cam: 'inqDefendant', who: 'witness_gao', text: '他欠我九百萬。他死了，我找誰要錢？', next: 'A3.gao.170' },
  { id: 'A3.gao.170', if: is('gao', 'call'), fade: true, scene: 'office', cam: 'deskRight', date: '2026-11-18 15:00', stage: [...office, { hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', text: '便利商店裡面的錄影，十月底就蓋掉了。他有沒有進去買菸，現在查不到。',
    branch: [{ if: shoe, to: 'A3.gao.180' }], next: 'A3.gao.190' },
  { id: 'A3.gao.180', if: { all: [is('gao', 'call'), shoe] }, cam: 'deskRight', who: 'clerk_inv', text: '後巷那枚鞋印也比對過了，太模糊。不能說是他，也不能說不是他。', next: 'A3.gao.195' },
  { id: 'A3.gao.190', if: { all: [is('gao', 'call'), no(shoe)] }, cam: 'deskRight', who: 'clerk_inv', text: '後巷的鞋印，當天沒有記下來。現在想比對，也沒有東西可以比了。', next: 'A3.gao.195' },
  { id: 'A3.gao.195', if: is('gao', 'call'), cam: 'deskRight', who: 'clerk_inv', text: '查不出他進去過，也查不出他沒有進去。', next: 'A3.gao.200' },
  { id: 'A3.gao.200', if: is('gao', 'call'), cam: 'deskRight', stage: [{ hold: null, who: 'clerk_inv' }], who: 'clerk_inv', text: '這些資料，要放進卷裡嗎？', next: 'A3.money.010',
    choices: [
      { id: 'all', text: '全部附卷，還沒查清楚的地方也寫明。', verdict: 'ok', law: ['刑訴§2Ⅰ'],
        why: '查不清楚，本身就是重要的資訊。以後看這份卷的人，才知道還有哪些疑點。', set: [set('file', 'all')], next: 'A3.money.010' },
      { id: 'drop', text: '沒有結果，就不用放進卷裡了。', verdict: 'flaw', law: ['刑訴§2Ⅰ'],
        why: '這些疑點對沈柏舟有利。不附卷，辯護人和法院都不會知道你查過什麼。', set: [set('file', 'drop')], next: 'A3.gao.210' },
    ] },
  { id: 'A3.gao.210', if: is('file', 'drop'), cam: 'deskRight', who: 'clerk_inv', text: '……可是函文都編號了。卷裡少了這幾頁，看得出來。', next: 'A3.money.010' },

  // ── 金流和保單 ──
  { id: 'A3.money.010', fade: true, scene: 'office', cam: 'deskLeft', step: '錢的流向', date: '2026-11-24 10:30', stage: [...visit('police_jiang'), { lay: 'policyPaper', at: 'desk' }], who: 'police_jiang', text: '查到了！公司的六百二十萬，經過沈柏舟的手就不見了。還有一張一千五百萬的保單。', next: 'A3.money.020' },
  { id: 'A3.money.020', cam: 'deskLeft', who: 'prosecutor_inv', law: ['刑法§336Ⅱ'], text: '侵占的部分另外分案查。你把保單拿給我看。', next: 'A3.money.030' },
  { id: 'A3.money.030', cam: 'deskTop', text: '合夥人互保的保單。提議的人是羅永峻，受益人是公司。你在報告裡怎麼寫？',
    choices: [
      { id: 'full', text: '寫沈柏舟可能有動機，也寫明是誰提議、受益人是誰。', verdict: 'ok', law: ['刑訴§2Ⅰ'],
        why: '有動機，不等於殺了人。把完整的內容寫出來，別人才能判斷這個動機有多強。', set: [set('money', 'full')], next: 'A3.psych.005' },
      { id: 'half', text: '寫他為了一千五百萬元的保險金殺人。', verdict: 'flaw', law: ['刑訴§2Ⅰ'],
        why: '錢是給公司的，保險也不是他提議的。只寫一半，看的人會以為動機已經很清楚了。', set: [set('money', 'half')], next: 'A3.money.040' },
      { id: 'omit', text: '保單太複雜，不用寫。', verdict: 'flaw', law: ['刑訴§2Ⅰ'],
        why: '不利和有利的地方都在裡面。漏掉它，等於把一件重要的事留給別人去發現。', set: [set('money', 'omit')], next: 'A3.psych.005' },
    ] },
  { id: 'A3.money.040', if: is('money', 'half'), cam: 'deskRight', who: 'clerk_inv', text: '檢察官，受益人那一欄寫的是公司，不是他本人。', next: 'A3.psych.005' },

  // ── 精神鑑定 ──
  { id: 'A3.psych.005', fade: true, cam: 'deskRight', step: '精神鑑定', date: '2026-12-02 09:30', stage: [...office, { hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', text: '辯護人請求做精神鑑定。她說沈柏舟有憂鬱症的病史，看過好幾年醫生。', next: 'A3.psych.010' },
  { id: 'A3.psych.010', cam: 'deskRight', stage: [{ hold: null, who: 'clerk_inv' }], who: 'clerk_inv', law: ['刑訴§198-1Ⅰ', '刑法§19'], text: '要做鑑定嗎？',
    choices: [
      { id: 'do', text: '選任邱彥衡醫師，病歷和相關卷證都交給他。', verdict: 'ok', law: ['刑訴§198Ⅰ', '刑訴§203Ⅱ', '刑訴§198-1Ⅰ'],
        why: '行為時的精神狀態會影響有沒有責任，也會影響判多重。愈早鑑定，資料愈完整。', set: [set('psych', 'do')], next: 'A3.more.010' },
      { id: 'lean', text: '選任邱醫師，請他寫一份「完全正常」的報告。', verdict: 'flaw', law: ['刑訴§198Ⅰ', '刑訴§206Ⅲ'],
        why: '鑑定人要靠自己的專業判斷。先告訴他結論，這份鑑定就沒有價值了。', set: [set('psych', 'do'), set('lean', true)], next: 'A3.psych.020' },
      { id: 'no', text: '他會訂機票、換名字住旅館，腦袋很清楚，不用鑑定。', verdict: 'flaw', law: ['刑訴§2Ⅱ', '刑法§19'],
        why: '事後會逃，不代表行為的時候沒有受到影響。這是專業問題，不能用猜的。', set: [set('psych', 'no')], next: 'A3.more.010' },
    ] },
  { id: 'A3.psych.020', if: is('lean', true), cam: 'deskRight', who: 'clerk_inv', text: '邱醫師回電話了。他說，結論要等他見過人才知道，不能先寫。', next: 'A3.more.010' },

  // ── 延長羈押 ──
  { id: 'A3.more.010', fade: true, cam: 'deskRight', step: '延長羈押', date: '2026-12-10 09:00', stage: office, who: 'clerk_inv', law: ['刑訴§108Ⅰ', '刑訴§108Ⅴ'], text: '沈柏舟的羈押，到十二月十八日期滿。要聲請延長嗎？',
    choices: [
      { id: 'now', text: '今天就聲請。寫清楚還要查什麼、為什麼還有必要。', verdict: 'ok', law: ['刑訴§108Ⅰ', '刑訴§108Ⅴ'],
        why: '最晚要在期滿五日前聲請，還要附具體的理由。偵查中只能延長一次，最多兩個月。', next: 'A3.more.100' },
      { id: 'late', text: '不急，十七日再送就好。', verdict: 'flaw', law: ['刑訴§108Ⅰ', '刑訴§108Ⅶ'],
        why: '法律規定，最晚要在期滿五日前聲請。錯過時間，羈押期滿就要放人。', next: 'A3.more.020' },
      { id: 'copy', text: '把上次的聲請書改個日期，送出去。', verdict: 'flaw', law: ['刑訴§108Ⅰ'],
        why: '延長羈押要有新的具體理由。這兩個月查了什麼、還有什麼沒查完，都要寫出來。', next: 'A3.more.030' },
    ] },
  { id: 'A3.more.020', cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§108Ⅰ'], text: '十七日就來不及了。最晚十三日要送到法院。我今天就幫你準備。', next: 'A3.more.100' },
  { id: 'A3.more.030', cam: 'deskRight', who: 'clerk_inv', text: '法官一定會問，這兩個月你查了什麼。還是重新寫一份吧。', next: 'A3.more.100' },
  { id: 'A3.more.100', fade: true, scene: 'detentionCourt', cam: 'defender', date: '2026-12-15 10:00', stage: court, who: 'defender', law: ['刑訴§108Ⅰ', '刑訴§101-2'], text: '人已經關了兩個月。該查的，檢方都查了嗎？請改用具保。',
    branch: [{ if: is('gao', 'skip'), to: 'A3.more.110' }], next: 'A3.more.120' },
  { id: 'A3.more.110', if: is('gao', 'skip'), cam: 'defender', who: 'defender', law: ['刑訴§2Ⅱ'], text: '我請求調查高啟仁，檢方回覆說沒有必要。', next: 'A3.more.115' },
  { id: 'A3.more.115', if: is('gao', 'skip'), cam: 'presiding', who: 'judge_duty', law: ['刑訴§2Ⅰ'], text: '檢察官，有利的部分也要查。這一點，我會記在筆錄上。', next: 'A3.more.120' },
  { id: 'A3.more.120', cam: 'presiding', who: 'judge_duty', law: ['刑訴§108Ⅰ', '刑訴§108Ⅴ'], text: '逃亡的可能還在。從十二月十九日起延長羈押二月。偵查中，這是最後一次。', next: 'A3.press.010' },

  // ── 記者 ──
  { id: 'A3.press.010', fade: true, scene: 'office', cam: 'deskTop', light: 'night', step: '記者來電', date: '2026-12-16 19:20', stage: [...office, { lay: 'pressPhone', at: 'desk' }], law: ['刑訴§245Ⅰ', '刑訴§245Ⅴ'], text: '手機響了，是認識很久的記者。他問：「聽說沈柏舟已經承認動手了？」',
    choices: [
      { id: 'none', text: '偵查中的內容我不能說。請你問發言人。', verdict: 'ok', law: ['刑訴§245Ⅴ', '偵查不公開作業辦法§10Ⅱ', '偵查不公開作業辦法§9Ⅰ①'],
        why: '偵查不公開。就算可以說明的事，也要由發言人統一發布。被告說了什麼，更是不能公開。', set: [set('press', 'none')], next: 'A3.report.010' },
      { id: 'tell', text: '他在警局說過「後來我有動手」。不要寫是我講的。', verdict: 'illegal', err: 'ERR_LEAK', law: ['刑法§132Ⅰ', '刑訴§245Ⅴ', '偵查不公開作業辦法§9Ⅰ①'],
        why: '這是洩漏偵查秘密，會有刑責。那句話的取得方式還有問題，以後的國民法官卻會先在新聞上看到。', set: [set('press', 'tell')], next: 'A3.press.020' },
      { id: 'sure', text: '細節不能說。不過，我們很有把握就是他。', verdict: 'flaw', law: ['偵查不公開作業辦法§9Ⅳ', '偵查不公開作業辦法§10Ⅲ'],
        why: '沒有說細節，卻已經說他有罪。偵查機關不能發表這種話，大家會以為案子已經定了。', set: [set('press', 'sure')], next: 'A3.press.030' },
    ] },
  { id: 'A3.press.020', if: is('press', 'tell'), fade: true, cam: 'deskLeft', light: 'day', date: '2026-12-17 09:10', stage: visit('defender'), who: 'defender', law: ['刑訴§245Ⅴ'], text: '今天每一家新聞都在寫「他有動手」。這句話，只有你們和我知道。', next: 'A3.report.010' },
  { id: 'A3.press.030', if: is('press', 'sure'), fade: true, cam: 'deskLeft', light: 'day', date: '2026-12-17 09:10', stage: visit('defender'), who: 'defender', law: ['偵查不公開作業辦法§9Ⅳ'], text: '新聞標題寫「檢方有把握」。案子還沒查完，你們就先宣布結果了嗎？', next: 'A3.report.010' },

  // ── 鑑定結果 ──
  { id: 'A3.report.010', if: is('psych', 'do'), fade: true, cam: 'deskLeft', light: 'day', step: '鑑定報告', date: '2027-01-08 14:00', stage: [...visit('expert_qiu'), { hold: 'paper', who: 'expert_qiu' }], who: 'expert_qiu', law: ['刑訴§206Ⅰ', '刑法§19Ⅱ'], text: '他有憂鬱症。不過當時辨識和控制行為的能力，沒有到顯著減低的程度。', next: 'A3.report.020' },
  { id: 'A3.report.020', if: is('psych', 'do'), cam: 'deskLeft', who: 'expert_qiu', text: '這份報告只說明他的精神狀態。人是不是他殺的，我不能回答。', next: 'A3.kin.010' },

  // ── 羅以恩 ──
  { id: 'A3.kin.010', fade: true, cam: 'deskLeft', light: 'day', step: '被害人的女兒', date: '2027-01-15 16:00', stage: visit('daughter'), who: 'daughter', text: '三個月了，我還是只能看新聞。是不是他？你可不可以告訴我？',
    choices: [
      { id: 'honest', text: '現在還不能回答妳。偵查結束，我會讓妳知道結果和理由。', verdict: 'ok', law: ['刑訴§245Ⅰ', '刑訴§233Ⅱ', '刑訴§255Ⅱ'],
        why: '還沒有答案，就老實說沒有。也要告訴她，她可以提出告訴，之後會收到書面的結果。', set: [set('kin', 'honest')], next: 'A3.kin.020' },
      { id: 'promise', text: '妳放心，我一定讓他判死刑。', verdict: 'flaw', law: ['刑訴§2Ⅰ', '憲判8'],
        why: '有沒有罪、判多重，都由法院決定。現在說得愈滿，以後對她的傷害愈大。', set: [set('kin', 'promise')], next: 'A3.kin.020' },
      { id: 'cold', text: '偵查不公開。請妳回去等通知。', verdict: 'flaw', law: ['刑訴§245Ⅰ', '刑訴§233Ⅱ'],
        why: '內容不能說，程序可以說。她能做什麼、什麼時候會有結果，應該讓她知道。', set: [set('kin', 'cold')], next: 'A3.kin.020' },
    ] },
  { id: 'A3.kin.020', cam: 'deskLeft', who: 'daughter', law: ['刑訴§233Ⅱ', '刑訴§255Ⅱ'], text: '我要提出告訴。這樣不管你怎麼決定，都要給我一個理由，對不對？', next: 'A3.kin.030' },
  { id: 'A3.kin.030', cam: 'deskLeft', who: 'prosecutor_inv', text: '對。我會寫清楚。', next: 'A3.last.010' },

  // ── 最後一次訊問 ──
  { id: 'A3.last.010', fade: true, scene: 'inquiry', cam: 'inqDefender', step: '最後一次訊問', date: '2027-01-25 10:00', stage: [{ clear: true }, { put: 'clerk_inv', seat: 'inqClerk' }, { put: 'defendant', seat: 'inqDefendant' }, { put: 'defender', seat: 'inqDefender' }, { put: 'bailiff', seat: 'inqBailiff' }], who: 'defender', law: ['刑訴§95Ⅰ'], text: '檢察官，他想了很久。有些話，他今天要自己說。', next: 'A3.last.020' },
  { id: 'A3.last.020', cam: 'inqDefendant', who: 'defendant', anim: { defendant: 'sad' }, text: '帳冊是我拿走的。錢的事，是我對不起永峻。', next: 'A3.last.030' },
  { id: 'A3.last.030', cam: 'inqDefendant', who: 'defendant', text: '可是我進去的時候，他們已經倒在地上了。人不是我殺的。', next: 'A3.last.040' },
  { id: 'A3.last.040', cam: 'inqDefendant', who: 'prosecutor_inv', text: '那你為什麼不報案？', next: 'A3.last.050' },
  { id: 'A3.last.050', cam: 'inqDefendant', who: 'defendant', text: '……我怕。警察一來，錢的事就瞞不住了。', next: 'A3.last.060' },
  { id: 'A3.last.060', cam: 'inqClerk', who: 'clerk_inv', text: '通聯調到了。他和太太從 21:55 講到 22:12。蔡萬壽聽到吵架，是「十點出頭」。',
    choices: [
      { id: 'table', text: '排成一張時間表，對不上的地方也寫出來。', verdict: 'ok', law: ['刑訴§2Ⅰ'],
        why: '那段時間他可能還在講電話，證人也可能記錯時間。兩種可能都要寫，不要只選方便的那一種。', set: [set('times', 'table')], next: 'A3.decide.010' },
      { id: 'omit', text: '蔡萬壽一定記錯了，這一段不用寫。', verdict: 'flaw', law: ['刑訴§2Ⅰ'],
        why: '他也許記錯，也許沒有。你自己先決定答案，又不寫出來，看卷的人就不知道有這個問題。', set: [set('times', 'omit')], next: 'A3.decide.010' },
    ] },

  // ── 決定 ──
  { id: 'A3.decide.010', fade: true, scene: 'office', cam: 'deskTop', light: 'night', step: '決定', date: '2027-01-27 21:00', stage: [...office, { lay: 'files', at: 'desk' }], text: '晚上九點，桌上只剩這份偵查卷。外套上有羅永峻的血，沈柏舟拿走帳冊，還訂了出國的機票。', next: 'A3.decide.020' },
  { id: 'A3.decide.020', cam: 'deskTop', text: '可是沒有人看到他動手。扳手大家都用過，後門的鎖壞了，時間也對不上。', next: 'A3.decide.030' },
  { id: 'A3.decide.030', cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§251Ⅰ', '刑訴§252⑩'], text: '檢察官，你決定了嗎？',
    choices: [
      { id: 'charge', text: '起訴：殺人罪，兩罪。', verdict: 'discretion', law: ['刑訴§251Ⅰ', '刑法§271Ⅰ'],
        why: '起訴的門檻是「足認有犯罪嫌疑」，不是已經確定有罪。疑點還在，之後要由你們在法庭上證明。', set: [set('decide', 'charge')], next: 'A3.charge.010' },
      { id: 'drop', text: '不起訴：現有的證據，不足以認定是他。', verdict: 'discretion', law: ['刑訴§252⑩', '刑訴§255Ⅰ'],
        why: '嫌疑不足，就應該不起訴。不過血跡和逃亡的事實都要面對，處分書要說明為什麼還是不夠。', set: [set('decide', 'drop')], next: 'A3.drop.010' },
      { id: 'rob', text: '起訴：強盜殺人罪。他殺了人，還拿走帳冊。', verdict: 'flaw', law: ['刑法§332Ⅰ', '刑法§271Ⅰ'],
        why: '強盜殺人要有搶財物的意思。三十八萬元現金還在保險箱裡，帳冊看起來是拿去遮掩侵占的。', set: [set('rob', true)], next: 'A3.decide.040' },
      { id: 'wait', text: '再等一陣子，也許會有新的證據。', if: no({ flag: 'f.a3.wait' }), verdict: 'flaw', law: ['刑訴§108Ⅴ', '刑訴§108Ⅶ'],
        why: '能查的都查過了，羈押也不能再延長。沒有具體要查的事，等下去只是多關他幾天。', set: [set('wait', true)], next: 'A3.decide.050' },
    ] },
  { id: 'A3.decide.040', if: { flag: 'f.a3.rob' }, cam: 'deskRight', set: [set('rob', false)], who: 'clerk_inv', text: '強盜？保險箱開著，裡面的三十八萬，他一張都沒有拿。', next: 'A3.decide.060' },
  { id: 'A3.decide.050', cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§108Ⅶ'], text: '還要等什麼呢？能查的都查了。二月十八日一到，人就要放。', next: 'A3.decide.030' },
  { id: 'A3.decide.060', cam: 'deskRight', set: [set('decide', 'charge')], who: 'prosecutor_inv', law: ['刑法§271Ⅰ'], text: '……你說得對。罪名改成殺人罪，兩罪。', next: 'A3.charge.010' },

  // ── 起訴 ──
  { id: 'A3.charge.010', if: is('decide', 'charge'), fade: true, cam: 'deskTop', light: 'day', step: '起訴', date: '2027-01-29 11:00', stage: [...office, { lay: 'chargePaper', at: 'desk' }], law: ['刑訴§251Ⅰ', '國法§5Ⅰ', '國法§43Ⅰ'], text: '你在起訴書上簽名。這種案件會由國民法官審判，起訴時只能送起訴書，卷證留在檢方。', next: 'A3.charge.020' },
  { id: 'A3.charge.020', cam: 'deskRight', who: 'clerk_inv', text: '接下來交給公訴檢察官梁書瑜。卷很厚，她說要先看三天。', next: 'A3.charge.030' },
  { id: 'A3.charge.030', cam: 'deskRight', who: 'prosecutor_inv', text: '跟她說，沒有查清楚的地方，我都寫在最前面。', next: 'END' },

  // ── 不起訴 ──
  { id: 'A3.drop.010', if: is('decide', 'drop'), fade: true, cam: 'deskTop', light: 'day', step: '不起訴', date: '2027-01-29 11:00', stage: [...office, { lay: 'dropPaper', at: 'desk' }], law: ['刑訴§252⑩', '刑訴§255Ⅰ', '刑訴§259Ⅰ'], text: '你在不起訴處分書上簽名。沈柏舟還關在看守所，怎麼辦？', next: 'A3.drop.030',
    choices: [
      { id: 'free', text: '馬上釋放，並且通知法院。', verdict: 'ok', law: ['刑訴§259Ⅰ'],
        why: '在押的被告受到不起訴處分，就視為撤銷羈押。檢察官要把人放了，並且馬上通知法院。', set: [{ set: ['detention', 'released'] }], next: 'A3.drop.030' },
      { id: 'hold', text: '家屬可能會聲明不服，等期間過了再放。', verdict: 'flaw', law: ['刑訴§259Ⅰ', '刑訴§256Ⅰ'],
        why: '不起訴之後，羈押就沒有依據了。有人不服，也不能當作繼續關他的理由。', next: 'A3.drop.020' },
    ] },
  { id: 'A3.drop.020', cam: 'deskRight', who: 'clerk_inv', set: [{ set: ['detention', 'released'] }], law: ['刑訴§259Ⅰ'], text: '不行，不起訴就視為撤銷羈押。我現在就通知看守所放人。', next: 'A3.drop.030' },
  { id: 'A3.drop.030', if: is('decide', 'drop'), fade: true, cam: 'deskLeft', step: '不服', date: '2027-02-05 10:00', stage: [...visit('daughter'), { hold: 'paper', who: 'daughter' }], who: 'daughter', anim: { daughter: 'sad' }, text: '他的袖子上有我爸的血。你跟我說，證據不夠？', next: 'A3.drop.040',
    choices: [
      { id: 'tell', text: '理由都寫在裡面。妳不服，可以在十日內聲請再議。', verdict: 'ok', law: ['刑訴§256Ⅰ', '刑訴§255Ⅱ'],
        why: '你的決定可能是錯的，所以法律讓上級檢察署再看一次。把這條路清楚告訴她。', next: 'A3.drop.040' },
      { id: 'end', text: '處分已經做了，沒有辦法改變。', verdict: 'flaw', law: ['刑訴§256Ⅰ'],
        why: '告訴人收到處分書之後，十日內可以聲請再議。說沒有辦法，她可能就錯過期間了。', next: 'A3.drop.035' },
    ] },
  { id: 'A3.drop.035', if: is('decide', 'drop'), cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§256Ⅰ'], text: '羅小姐，可以聲請再議。處分書最後一段有寫，要在十日內提出。', next: 'A3.drop.040' },
  { id: 'A3.drop.040', if: is('decide', 'drop'), fade: true, cam: 'deskRight', step: '高檢署的決定', date: '2027-03-02 10:00', stage: [...office, { hold: 'paper', who: 'clerk_inv' }], set: [set('ordered', true)], who: 'clerk_inv', text: '再議有結果了。', next: 'A3.drop.045' },
  { id: 'A3.drop.045', if: is('decide', 'drop'), cam: 'deskRight', who: 'clerk_inv', law: ['刑訴§258②'], text: '高等檢察署撤銷了不起訴，認為該查的都查了，命令我們起訴。', next: 'A3.drop.050' },
  { id: 'A3.drop.050', if: is('decide', 'drop'), cam: 'deskRight', stage: [{ hold: null, who: 'clerk_inv' }], who: 'clerk_inv', law: ['刑訴§258②', '法組§63Ⅲ', '法組§64'], text: '檢察官，你原本認為證據不夠。現在怎麼辦？', next: 'A3.drop.070',
    choices: [
      { id: 'obey', text: '依命令起訴，沒有查清楚的地方照樣寫在卷裡。', verdict: 'ok', law: ['刑訴§258②', '法組§63Ⅲ', '刑訴§2Ⅰ'],
        why: '上級認為偵查已經完備，可以命令起訴。看法不同也要照辦，但是有利的證據還是要交代清楚。', set: [set('order', 'obey')], next: 'A3.drop.070' },
      { id: 'move', text: '我不認同，請檢察長把案件交給別人辦。', verdict: 'discretion', law: ['法組§64', '法組§63Ⅲ'],
        why: '檢察長可以把案件移轉給其他檢察官。你可以說明理由，要不要移轉由檢察長決定。', set: [set('order', 'move')], next: 'A3.drop.060' },
      { id: 'stall', text: '先放著，過一陣子再說。', verdict: 'flaw', law: ['刑訴§258②', '法組§63Ⅲ'],
        why: '命令起訴之後，不能放著不辦。拖下去，對沈柏舟和羅以恩都不公平。', set: [set('order', 'stall')], next: 'A3.drop.065' },
    ] },
  { id: 'A3.drop.060', if: is('order', 'move'), cam: 'deskRight', who: 'clerk_inv', law: ['法組§64'], text: '檢察長說，這份卷你最熟，還是由你起訴。你的疑問，可以全部寫進卷裡。', next: 'A3.drop.070' },
  { id: 'A3.drop.065', if: is('order', 'stall'), cam: 'deskRight', who: 'clerk_inv', text: '羅小姐今天早上又打電話來問了。我們不能裝作沒有收到。', next: 'A3.drop.070' },
  { id: 'A3.drop.070', if: is('decide', 'drop'), fade: true, cam: 'deskTop', step: '命令起訴', date: '2027-03-05 11:00', stage: [...office, { lay: 'chargePaper', at: 'desk' }], law: ['刑訴§258②', '國法§5Ⅰ', '國法§43Ⅰ'], text: '你在起訴書上簽名。之後由國民法官審判，起訴時只能送起訴書，卷證留在檢方。', next: 'A3.charge.020' },
];

const ME: RoleId[] = ['prosecutor_inv'];
export const docs: Doc[] = [
  { id: 'a3.cai', title: '訊問筆錄：證人蔡萬壽（節本）', for: ME, if: { flag: 'f.a3.line' }, body: ['警詢時只看過沈柏舟一張照片，指認是他。', { if: is('line', 'redo'), text: '重新指認：七個人裡有兩個很像，不能確定。全程錄影。' }, { if: is('note', 'both'), text: '兩次指認的方式和結果，都附在卷裡。' }, { if: is('line', 'same'), text: '檢察官再用同一張照片請他確認。' }, { if: is('line', 'keep'), text: '沒有重新指認。' }] },
  { id: 'a3.gao', title: '高啟仁的調查結果（節本）', for: ME, if: { flag: 'f.a3.gao' }, body: [{ if: is('gao', 'skip'), text: '辯護人請求調查。檢察官回覆：目前沒有必要。' }, { if: is('gao', 'call'), text: '證稱：羅永峻欠他九百萬元；案發當晚去後巷的便利商店買菸。' }, { if: is('gao', 'call'), text: '便利商店的錄影已經覆蓋。有沒有進入工廠，查不出來。' }, { if: is('file', 'drop'), text: '檢察官原本不想附卷。' }] },
  { id: 'a3.money', title: '金流和保單（節本）', for: ME, if: { flag: 'f.a3.money' }, body: ['公司 620 萬元經沈柏舟之手，去向不明。侵占的部分另外分案。', { if: is('money', 'full'), text: '合夥人互保保單 1,500 萬元。羅永峻提議，受益人是公司。' }, { if: is('money', 'half'), text: '檢察官記載：為了 1,500 萬元的保險金殺人。' }, { if: is('money', 'omit'), text: '沒有記載保單。' }] },
  { id: 'a3.psych', title: '精神鑑定', for: ME, if: { flag: 'f.a3.psych' }, body: [{ if: is('psych', 'do'), text: '檢察官選任邱彥衡醫師鑑定。' }, { if: is('psych', 'do'), text: '報告完成後的結論：有憂鬱症，辨識和控制能力沒有到顯著減低的程度。', }, { if: is('psych', 'no'), text: '辯護人請求鑑定，檢察官沒有同意。' }] },
  { id: 'a3.times', title: '當晚的時間', for: ME, if: { flag: 'f.a3.times' }, body: ['21:52　沈柏舟的車進入巷口。', '21:55 到 22:12　沈柏舟和太太通話。', '22:02　高啟仁的機車經過後巷。', '22:41　沈柏舟的車離開。', { if: is('times', 'table'), text: '註記：蔡萬壽說「十點出頭」聽到吵架，那時候沈柏舟可能還在講電話。' }, { if: is('times', 'omit'), text: '沒有註記蔡萬壽說的時間。' }] },
  { id: 'a3.end', title: '偵查結果', for: ME, if: { flag: 'f.a3.decide' }, body: [{ if: is('decide', 'charge'), text: '起訴。被告沈柏舟，殺人罪，兩罪。' }, { if: is('decide', 'drop'), text: '不起訴。沈柏舟的犯罪嫌疑不足。' }, { if: { flag: 'f.a3.ordered' }, text: '羅以恩聲請再議。高等檢察署撤銷不起訴處分，命令起訴。' }] },
];
