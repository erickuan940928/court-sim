// 檢察官線　第五章：法庭上。玩家是公訴檢察官梁書瑜，2027 年 6 月 8 日到 10 日，國民法官法庭。
// 證人、鑑定人和被告說的話，和法官線的國民法官路線（k2～k4）一致；這次換成玩家在問、在異議。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C21。
//
// 旗標（都在 f.a5，第六章會用）：
//   say    'plan' | 'sure' | 'police'  開審陳述說了什麼      ledger 'gist' | 'full'   帳冊怎麼調查
//   tool   'both' | 'half'  扳手的 DNA 怎麼說明              coat   'fact' | 'jump'   外套的血跡怎麼說明（E4 能用才有）
//   ruan   'open' | 'lead'  主詰問阮氏秋                     o1     'opinion' | 'lead' | 'none'  要不要對「你覺得」異議
//   cai    'open' | 'lead'  主詰問蔡萬壽                     help   'show' | 'push'   他記不清楚的時候（第四章嚇過他才有）
//   ident  'self' | 'leave' 指認的瑕疵有沒有自己先問         o2     'none' | 'lead'   要不要對反詰問的誘導異議
//   gao    'confront' | 'read' | 'skip'  高啟仁前後說法不同  fang   'plain' | 'lead'  詰問法醫師
//   shen   'open' | 'silent' | 'past'    詢問被告
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';
import { CITIZEN, happened, insert, weave } from './deck.ts';
import { nine } from './people.ts';

export const chapter: Chapter = {
  id: 'A5', title: '第五章　法庭上', order: 5, line: 'prosecutor', after: 'A4', me: 'prosecutor', route: 'citizen',
  path: { if: { not: { eq: ['route', 'ordinary'] } }, note: '這件案子改由三位法官審理。這一章是國民法官一起審判的版本，可以改走這條路線，你在前面的其他決定都會保留。', go: '改由國民法官一起審判，進第五章', set: [{ set: ['route', 'citizen'] }] },
  brief: '你是公訴檢察官梁書瑜。三天的審判，換你向國民法官說明、詰問證人，也要決定什麼時候提出異議。',
  start: 'A5.open.010', date: '2027-06-08 09:00', audience: 0, cast: {},
  titles: { prosecutor: '檢察官', defender: '辯護人', witness_cai: '證人', witness_gao: '證人', witness_ruan: '證人', daughter: '訴訟參與人' },
  init: [{ set: ['role', 'prosecutor.trial'] }, { set: ['route', 'citizen'] }, { set: ['detention', 'detained'] },
    ...['E1', 'E2', 'E3', 'E4', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', true] })),
    ...['E5', 'E7'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', false] })),
    { set: ['f.a1', { first: 'look', shoe: 'keep', dna: 'all', kinTold: 'explain', interp: true, ruan: 'sworn', message: 'agree', phone: 'limit', kin: 'cut', car: true, issued: true, how: 'warrant', rights: true, coat: 'warrant' }] },
    { set: ['f.a2', { e5: 'aside', ask: 'rest', claim: 'note', bruise: 'open', decide: 'detain', cite: 'fine', seal: 'part', night: 'agree', plead: 'facts', ordered: true }] },
    { set: ['f.a3', { line: 'redo', note: 'both', gao: 'call', told: true, file: 'all', money: 'full', psych: 'do', press: 'none', kin: 'honest', times: 'table', decide: 'charge' }] },
    { set: ['f.a4', { fixed: true, open: 'all', visit: 'give', list: 'fine', e5: 'drop', coat: 'legal', gao: 'agree', prep: 'fair', ask: 'evidence', c28: 'out', strike: 'keep' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.a5.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.a5.' + path, value] });
const a = (path: string, value: unknown): Cond => ({ eq: ['f.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const seen = (...items: string[]): Effect[] => items.map((e) => ({ set: ['ev.' + e + '.investigated', true] }));
const coat: Cond = { eq: ['ev.E4.admitted', true] };
const free: Cond = { eq: ['detention', 'released'] };
const scared = a('a4.prep', 'scare'), coached = a('a4.prep', 'coach'), asked = a('a3.gao', 'call');
const court = (...more: StageCue[]): StageCue[] => [...nine(), { put: 'defendant', seat: 'cDefendant' }, ...more];

export const nodes: Node[] = insert(weave([
  // ── 第一天：開審陳述 ──
  { id: 'A5.open.010', scene: 'courtCitizen', cam: 'nine', light: 'day', step: '開庭', date: '2027-06-08 09:00', stage: court({ gavel: 1 }), set: [{ set: ['role', 'prosecutor.trial'] }], law: ['國法§3Ⅰ', '法槌使用要點一'], text: '審判長敲下法槌。法檯上坐著九個人，其中六個，昨天才認識這件案子。', next: 'A5.open.020' },
  { id: 'A5.open.020', cam: 'cDefense', text: '沈柏舟坐在溫若瑾旁邊，兩隻手放在桌上，一直沒有抬頭。', branch: [{ if: free, to: 'A5.open.025' }], next: 'A5.open.030' },
  { id: 'A5.open.025', if: free, cam: 'cDefense', text: '他沒有被羈押。早上他在門口遇到羅以恩，兩個人都沒有說話。', next: 'A5.open.030' },
  { id: 'A5.open.030', cam: 'chief', who: 'presiding', law: ['國法§70Ⅰ'], text: '請檢察官進行開審陳述。請用大家聽得懂的話。', next: 'A5.open.040' },
  { id: 'A5.open.040', cam: 'cProsecutor', anim: { prosecutor: 'stand' }, law: ['國法§70Ⅰ', '國法細則§196'], text: '你站起來。九個人都看著你。你要怎麼開始？',
    choices: [
      { id: 'plan', text: '說明要證明什麼、會用哪些證據，也說出雙方爭執的地方。', verdict: 'ok', law: ['國法§70Ⅰ', '國法細則§196'],
        why: '開審陳述是給大家一張地圖：要證明什麼、用什麼證據。證據可不可信，留到最後再辯論。', set: [set('say', 'plan')], next: 'A5.open.075' },
      { id: 'sure', text: '說他就是兇手，等一下看到證據，大家就會相信。', verdict: 'flaw', law: ['國法細則§196', '國法細則§188Ⅰ①'],
        why: '還沒有調查證據，就先要大家相信結論。這會造成預斷，審判長會制止。', set: [set('say', 'sure')], next: 'A5.open.060' },
      { id: 'police', text: '說他在警察局，已經承認自己動手了。', verdict: 'illegal', err: 'ERR_EXCLUDED_MENTION', law: ['國法§62Ⅶ', '國法細則§190Ⅰ'],
        why: '那份警詢筆錄已經不能用了。故意說出來，國民法官聽過就很難忘記，判決也可能因此被撤銷。', set: [set('say', 'police')], next: 'A5.open.050' },
    ] },
  { id: 'A5.open.050', if: is('say', 'police'), cam: 'cDefender', who: 'defender', law: ['國法細則§190Ⅰ', '國法細則§191Ⅰ'], text: '審判長！那份筆錄沒有證據能力，檢察官不能提。', next: 'A5.open.055' },
  { id: 'A5.open.055', if: is('say', 'police'), cam: 'chief', who: 'presiding', law: ['國法§46', '國法細則§190Ⅱ'], text: '檢察官，請停止。剛才那句話不是證據，請各位不要拿來判斷。', next: 'A5.open.057' },
  { id: 'A5.open.057', if: is('say', 'police'), cam: 'nineLeft', text: '3 號看了你一眼，低頭寫字。話說出口，就收不回來了。', next: 'A5.open.075' },
  { id: 'A5.open.060', if: is('say', 'sure'), cam: 'chief', who: 'presiding', law: ['國法§46', '國法細則§188Ⅱ'], text: '檢察官，現在還沒有調查證據。請說明你要證明什麼就好。', next: 'A5.open.075' },
  { id: 'A5.open.075', cam: 'cScreen', stage: [{ screen: 'openP' }], text: '你按下遙控器，螢幕亮了。', next: 'A5.open.080' },
  { id: 'A5.open.080', cam: 'cScreen', stage: [{ screen: 'openP' }], who: 'prosecutor', law: ['國法§70Ⅰ', '國法細則§197Ⅰ'], text: '檢方要證明，被告殺害了羅永峻和何素雲。請各位注意他為什麼去，還有那天晚上的時間。', next: 'A5.open.090' },
  { id: 'A5.open.090', cam: 'cScreen', stage: [{ screen: 'openD' }], who: 'defender', law: ['國法§70Ⅱ'], text: '被告到過工廠，也拿走帳冊，我們不爭執。人不是他打死的。', next: 'A5.ev.010' },

  // ── 第一天：物證和書證 ──
  { id: 'A5.ev.010', fade: true, cam: 'exhibit', step: '調查證據：扳手', date: '2027-06-08 10:30', stage: [{ lay: 'wrench', at: 'exhibit' }], anim: { prosecutor: 'sit' }, set: seen('E1', 'E3'), who: 'prosecutor', law: ['國法§76Ⅰ'], text: '這是在工廠裡扣到的扳手。', next: 'A5.ev.020' },
  { id: 'A5.ev.020', cam: 'citizen1', stage: [{ hold: 'oath', who: 'citizen_1' }], who: 'citizen_1', law: ['國法細則§233Ⅰ'], text: '不好意思，我想問：上面驗到了什麼？平常是誰在用？', next: 'A5.ev.030' },
  { id: 'A5.ev.030', cam: 'cProsecutor', stage: [{ hold: null, who: 'citizen_1' }], law: ['國法§45③', '刑訴§2Ⅰ'], text: '審判長請你說明。你要怎麼回答？',
    choices: [
      { id: 'both', text: '握柄上有沈柏舟的 DNA。這是公用的工具，別人平常也會用。', verdict: 'ok', law: ['國法§45③', '刑訴§2Ⅰ', '國法細則§188Ⅰ④'],
        why: '對你不利的部分也要說。國民法官沒有看過卷，你漏掉的話，等於讓他們誤會。', set: [set('tool', 'both')], next: 'A5.ev.040' },
      { id: 'half', text: '上面驗到沈柏舟的 DNA，其他的不用多說。', verdict: 'flaw', law: ['國法細則§188Ⅰ④', '刑訴§2Ⅰ'],
        why: '這句話沒有說謊，卻會誤導人。辯護人馬上就會補充，國民法官也會想，你還漏了什麼。', set: [set('tool', 'half')], next: 'A5.ev.035' },
    ] },
  { id: 'A5.ev.035', if: is('tool', 'half'), cam: 'cDefender', who: 'defender', law: ['國法§77Ⅰ'], text: '辯方補充：這是工廠公用的扳手，大家每天都在用。檢察官剛才沒有說。', next: 'A5.ev.040' },
  { id: 'A5.ev.040', if: a('a1.dna', 'one'), cam: 'cDefender', who: 'defender', law: ['國法§77Ⅰ'], text: '還有，警方一開始只和被告比對。其他用過扳手的人，為什麼沒有先查？', next: 'A5.ev.100' },
  { id: 'A5.ev.100', branch: [{ if: coat, to: 'A5.ev.105' }], next: 'A5.ev.130' },
  { id: 'A5.ev.105', if: coat, cam: 'exhibit', step: '調查證據：外套', stage: [{ lay: 'coat', at: 'exhibit' }], text: '下一件證物：外套。', next: 'A5.ev.110' },
  { id: 'A5.ev.110', if: coat, cam: 'exhibit', step: '調查證據：外套', stage: [{ lay: 'coat', at: 'exhibit' }], set: seen('E4'), law: ['國法§76Ⅰ'], text: '沈柏舟的外套放在證物桌上。右邊袖口的血跡，和羅永峻相符。你怎麼說明？', next: 'A5.ev.120',
    choices: [
      { id: 'fact', text: '說明血跡是誰的、在哪個位置。怎麼沾到的，請大家聽完再判斷。', verdict: 'ok', law: ['國法§76Ⅰ', '國法細則§188Ⅰ④'],
        why: '調查證據的時候，先說證據本身。它代表什麼，等辯論的時候再說。', set: [set('coat', 'fact')], next: 'A5.ev.120' },
      { id: 'jump', text: '有血，就表示是他打的，不用再多說。', verdict: 'flaw', law: ['國法細則§188Ⅰ④', '國法§46'],
        why: '血跡可以證明他碰過羅永峻，不能直接證明他動手。跳過中間的說明，反而讓人懷疑。', set: [set('coat', 'jump')], next: 'A5.ev.115' },
    ] },
  { id: 'A5.ev.115', if: is('coat', 'jump'), cam: 'chief', who: 'presiding', law: ['國法§46', '國法細則§188Ⅱ'], text: '檢察官，請說明證據的內容就好。評價留到辯論的時候。', next: 'A5.ev.120' },
  { id: 'A5.ev.120', if: coat, cam: 'cDefendant', who: 'defendant', text: '我有去扶他……他沒有反應。', next: 'A5.ev.200' },
  { id: 'A5.ev.130', if: no(coat), cam: 'cProsecutor', step: '調查證據', stage: [{ lay: null, at: 'exhibit' }], law: ['國法§62Ⅶ'], text: '外套已經被排除，你一個字都不能提。接下來，只能靠帳冊、訊息和監視器。', next: 'A5.ev.200' },
  { id: 'A5.ev.200', fade: true, cam: 'cProsecutor', step: '調查證據：帳冊', date: '2027-06-08 13:30', stage: [{ hold: 'paper', who: 'prosecutor' }], law: ['國法§74Ⅰ', '國法§74Ⅲ'], text: '下午一點半。你手上是帳冊影本，八十七頁，全部都是數字。',
    choices: [
      { id: 'gist', text: '先問辯護人同不同意，同意的話，只說明重點。', verdict: 'ok', law: ['國法§74Ⅲ', '國法細則§206', '國法§45②'],
        why: '書證原則上要宣讀。雙方同意、法院也認為適當，就可以說明要旨。大家聽得懂才有用。', set: [set('ledger', 'gist')], next: 'A5.ev.220' },
      { id: 'full', text: '從第一頁開始，一頁一頁唸完。', verdict: 'discretion', law: ['國法§74Ⅰ', '國法§45②'],
        why: '宣讀是法律的原則，沒有錯。可是用聽的很難記住八十七頁數字，你可能會失去大家的注意力。', set: [set('ledger', 'full')], next: 'A5.ev.210' },
    ] },
  { id: 'A5.ev.210', if: is('ledger', 'full'), cam: 'nineRight', text: '唸到第三十頁，6 號的頭點了一下，又馬上抬起來。', next: 'A5.ev.220' },
  { id: 'A5.ev.220', cam: 'cProsecutor', set: seen('E8', 'E9', 'E10', 'E11'), who: 'prosecutor', law: ['國法§74Ⅲ'], text: '重點只有一個：六百二十萬元經過被告的手，之後就不知道去了哪裡。', next: 'A5.ev.225' },
  { id: 'A5.ev.225', cam: 'cScreen', stage: [{ hold: null, who: 'prosecutor' }, { screen: 'cctv' }], text: '螢幕換成巷口的監視器。', next: 'A5.ev.230' },
  { id: 'A5.ev.230', cam: 'cScreen', stage: [{ hold: null, who: 'prosecutor' }, { screen: 'cctv' }], set: seen('E6'), who: 'prosecutor', law: ['國法§75Ⅱ'], text: '巷口的監視器。他的車 9 點 52 分進來，10 點 41 分離開。', next: 'A5.ev.235' },
  { id: 'A5.ev.235', cam: 'cScreen', stage: [{ screen: 'calls' }], who: 'defender', text: '辯方請大家看通聯紀錄。', next: 'A5.ev.240' },
  { id: 'A5.ev.240', cam: 'cScreen', stage: [{ screen: 'calls' }], set: seen('E12'), who: 'defender', law: ['國法§74Ⅰ'], text: '可是 9 點 55 分到 10 點 12 分，他在和太太講電話。那段時間，後巷有另一個人的機車。', next: 'A5.ruan.010' },

  // ── 第二天：阮氏秋 ──
  { id: 'A5.ruan.010', fade: true, cam: 'testimony', step: '證人阮氏秋', date: '2027-06-09 09:30', stage: [{ gavel: 1 }, { put: 'witness_ruan', seat: 'witness' }, { put: 'interp_vi', seat: 'specialInterpreter' }], law: ['刑訴§99Ⅰ', '刑訴§166Ⅱ①'], text: '第二天。阮氏秋和通譯黎明珠都具結了。這是你聲請的證人，由你先問。',
    choices: [
      { id: 'open', text: '案發那天傍晚，你在工廠裡聽到什麼？', verdict: 'ok', law: ['刑訴§166-1Ⅰ', '刑訴§166-1Ⅲ'],
        why: '主詰問要讓證人自己說。問題裡沒有答案，他說出來的話才有分量。', set: [set('ruan', 'open')], next: 'A5.ruan.030' },
      { id: 'lead', text: '你聽到沈柏舟在威脅老闆，對不對？', verdict: 'flaw', law: ['刑訴§166-1Ⅲ', '刑訴§166-7Ⅱ④'],
        why: '答案已經放在問題裡，這是誘導。主詰問原則上不可以，辯護人會異議。', set: [set('ruan', 'lead')], next: 'A5.ruan.020' },
    ] },
  { id: 'A5.ruan.020', if: is('ruan', 'lead'), cam: 'cDefender', who: 'defender', law: ['刑訴§167-1', '刑訴§166-1Ⅲ'], text: '異議！主詰問不能誘導。', next: 'A5.ruan.025' },
  { id: 'A5.ruan.025', if: is('ruan', 'lead'), cam: 'chief', who: 'presiding', law: ['刑訴§167-5'], text: '異議有理由。檢察官，請換個方式問。', next: 'A5.ruan.030' },
  { id: 'A5.ruan.030', cam: 'testimony', who: 'witness_ruan', native: 'Khoảng 5 giờ 40, anh Thẩm cãi nhau với ông chủ. Anh ấy nói: “Đừng ép tôi.”', text: '大概五點四十分，沈先生和老闆在吵架。他說：「你不要逼我。」', next: 'A5.ruan.040' },
  { id: 'A5.ruan.040', cam: 'testimony', who: 'witness_ruan', native: 'Hơn 9 giờ, anh ấy nhắn: cảnh sát hỏi thì nói là không nghe thấy cãi nhau.', text: '九點多，他傳訊息說，警察問的話，就說沒聽到他們吵架。', next: 'A5.ruan.050' },
  { id: 'A5.ruan.050', cam: 'cDefender', who: 'defender', law: ['刑訴§166Ⅱ②', '刑訴§167-1'], text: '高啟仁也來罵過老闆。你覺得，他是不是比沈柏舟更可疑？',
    choices: [
      { id: 'opinion', text: '異議！這是要證人說個人的意見。', verdict: 'ok', law: ['刑訴§166-7Ⅱ⑦', '刑訴§167-1'],
        why: '證人說的是自己看到、聽到的事。誰比較可疑，要由法院判斷，不能請證人猜。', set: [set('o1', 'opinion')], next: 'A5.ruan.060' },
      { id: 'lead', text: '異議！這是誘導。', verdict: 'flaw', law: ['刑訴§166-2Ⅱ', '刑訴§166-7Ⅱ⑦'],
        why: '這個問題確實不能問，但是理由錯了。反詰問在必要時可以誘導，真正的問題是要證人說意見。', set: [set('o1', 'lead')], next: 'A5.ruan.055' },
      { id: 'none', text: '不異議，讓他回答。', verdict: 'flaw', law: ['刑訴§166-7Ⅱ⑦', '刑訴§167-1'],
        why: '證人的猜測會留在國民法官心裡。該異議的時候沒有說，機會就過去了。', set: [set('o1', 'none')], next: 'A5.ruan.070' },
    ] },
  { id: 'A5.ruan.055', if: is('o1', 'lead'), cam: 'chief', who: 'presiding', law: ['刑訴§166-2Ⅱ', '刑訴§166-7Ⅱ⑦'], text: '反詰問可以誘導。不過，這一題是在問證人的意見，請辯護人換個問題。', next: 'A5.ruan.080' },
  { id: 'A5.ruan.060', if: is('o1', 'opinion'), cam: 'chief', who: 'presiding', law: ['刑訴§167-5'], text: '異議有理由。請辯護人問證人知道的事。', next: 'A5.ruan.080' },
  { id: 'A5.ruan.070', if: is('o1', 'none'), cam: 'testimony', who: 'witness_ruan', anim: { witness_ruan: 'nervous' }, native: 'Tôi không biết... Nhưng anh Cao đáng sợ hơn.', text: '我不知道……不過，高先生比較可怕。', next: 'A5.ruan.080' },
  { id: 'A5.ruan.080', cam: 'testimony', who: 'witness_ruan', anim: { witness_ruan: 'calm' }, native: 'Khóa hỏng hai tuần rồi. Ai hay đến cũng biết, đẩy nhẹ là mở.', text: '後門的鎖壞了兩個星期。常來的人都知道，推一下就開。', next: 'A5.cai.010' },

  // ── 第二天：蔡萬壽 ──
  { id: 'A5.cai.010', fade: true, cam: 'witness', step: '證人蔡萬壽', date: '2027-06-09 10:40', stage: [{ remove: 'witness_ruan' }, { remove: 'interp_vi' }, { put: 'witness_cai', seat: 'witness' }, { hold: 'paper', who: 'witness_cai' }], law: ['刑訴§186Ⅰ', '刑訴§189Ⅰ'], text: '蔡萬壽朗讀結文，簽了名。他找了一下你坐在哪裡。', next: 'A5.cai.020' },
  { id: 'A5.cai.020', cam: 'witness', stage: [{ hold: null, who: 'witness_cai' }], law: ['刑訴§166-1Ⅰ', '刑訴§166-1Ⅲ'], text: '你要怎麼開始問他？',
    choices: [
      { id: 'open', text: '那天晚上，你在店裡聽到什麼、看到什麼？', verdict: 'ok', law: ['刑訴§166-1Ⅰ'],
        why: '讓他照順序說。九個人都是第一次聽，要給他們時間想像那個晚上。', set: [set('cai', 'open')], next: 'A5.cai.030' },
      { id: 'lead', text: '你看到沈柏舟從印刷廠跑出來，對不對？', verdict: 'flaw', law: ['刑訴§166-1Ⅲ', '刑訴§166-7Ⅱ④'],
        why: '他看到的是穿深色外套的男人。你把名字放進問題裡，就是替他回答。', set: [set('cai', 'lead')], next: 'A5.cai.025' },
    ] },
  { id: 'A5.cai.025', if: is('cai', 'lead'), cam: 'cDefender', who: 'defender', law: ['刑訴§167-1', '刑訴§166-1Ⅲ'], text: '異議！證人從來沒有說看到是誰，這是誘導。', next: 'A5.cai.027' },
  { id: 'A5.cai.027', if: is('cai', 'lead'), cam: 'chief', who: 'presiding', law: ['刑訴§167-5'], text: '異議有理由。請讓證人自己說。', next: 'A5.cai.030' },
  { id: 'A5.cai.030', branch: [{ if: scared, to: 'A5.cai.040' }], next: 'A5.cai.050' },
  { id: 'A5.cai.040', if: scared, cam: 'witness', who: 'witness_cai', anim: { witness_cai: 'nervous' }, law: ['刑訴§166-1Ⅲ③'], text: '我……我很緊張。時間我記不起來了。', next: 'A5.cai.045',
    choices: [
      { id: 'show', text: '提示他在偵查中說過的話，幫他回想。', verdict: 'ok', law: ['刑訴§166-1Ⅲ③', '國法細則§215Ⅱ'],
        why: '證人記不清楚的時候，為了喚起記憶，主詰問也可以誘導。慢慢來，不要給他壓力。', set: [set('help', 'show')], next: 'A5.cai.050' },
      { id: 'push', text: '你上次說得很清楚，現在是想改口嗎？', verdict: 'flaw', law: ['刑訴§166-7Ⅱ②', '刑訴§166-1Ⅲ③'],
        why: '他只是緊張，你卻在嚇他。國民法官看到的，會是一個欺負證人的檢察官。', set: [set('help', 'push')], next: 'A5.cai.045' },
    ] },
  { id: 'A5.cai.045', if: is('help', 'push'), cam: 'chief', who: 'presiding', law: ['刑訴§166-7Ⅱ②'], text: '檢察官，請不要這樣問。蔡先生，慢慢想，記得多少說多少。', next: 'A5.cai.050' },
  { id: 'A5.cai.050', cam: 'witness', who: 'witness_cai', anim: { witness_cai: 'calm' }, text: '十點出頭，隔壁有人在吵架，還有「鏗」的一聲。', next: 'A5.cai.055' },
  { id: 'A5.cai.055', cam: 'witness', who: 'witness_cai', text: '十點四十分左右，有個穿深色外套的男人快步走出來，上車就開走了。', next: 'A5.cai.060' },
  { id: 'A5.cai.060', if: coached, cam: 'witness', who: 'witness_cai', anim: { witness_cai: 'nervous' }, text: '檢察官叫我說，有看到他的臉……可是我真的沒有看到。', next: 'A5.cai.063' },
  { id: 'A5.cai.063', if: coached, cam: 'chief', who: 'presiding', law: ['國法細則§138Ⅱ'], text: '檢察官跟證人說過什麼，請書記官記明筆錄。各位請只聽他親眼看到的事。', next: 'A5.cai.066' },
  { id: 'A5.cai.066', if: coached, cam: 'nineLeft', text: '法檯上的人都轉過來看你。沒有人寫字。', next: 'A5.cai.070' },
  { id: 'A5.cai.070', cam: 'cProsecutor', law: ['刑訴§2Ⅰ', '刑訴§166-1Ⅱ'], text: '警察當時只給他看一張照片，就請他指認。這件事，你要自己先問嗎？',
    choices: [
      { id: 'self', text: '自己問，讓國民法官知道完整的經過。', verdict: 'ok', law: ['刑訴§2Ⅰ', '刑訴§166-1Ⅱ'],
        why: '弱點由你自己說出來，大家會覺得你沒有隱瞞。等對方揭穿，傷害會更大。', set: [set('ident', 'self')], next: 'A5.cai.080' },
      { id: 'leave', text: '不提，看辯護人會不會問。', verdict: 'flaw', law: ['刑訴§2Ⅰ', '國法細則§188Ⅰ④'],
        why: '他手上有完整的卷，一定會問。到時候國民法官會想：檢察官為什麼不說？', set: [set('ident', 'leave')], next: 'A5.cai.075' },
    ] },
  { id: 'A5.cai.075', if: is('ident', 'leave'), cam: 'cDefender', who: 'defender', law: ['刑訴§166Ⅱ②'], text: '有一件事，檢察官沒有問。警察請你指認的時候，給你看了幾張照片？', next: 'A5.cai.080' },
  { id: 'A5.cai.080', cam: 'witness', who: 'witness_cai', text: '一張，就是他的。', branch: [{ if: a('a3.line', 'redo'), to: 'A5.cai.085' }], next: 'A5.cai.090' },
  { id: 'A5.cai.085', if: a('a3.line', 'redo'), cam: 'witness', who: 'witness_cai', text: '後來檢察官又請我看了七個人，有兩個很像，我不敢確定。', next: 'A5.cai.090' },
  { id: 'A5.cai.090', cam: 'cDefender', who: 'defender', law: ['刑訴§166Ⅱ②', '刑訴§166-2Ⅱ'], text: '巷子的路燈壞了一盞，你又沒戴眼鏡，對嗎？',
    choices: [
      { id: 'none', text: '不異議，讓他回答。', verdict: 'ok', law: ['刑訴§166-2Ⅱ'],
        why: '反詰問在必要時可以誘導。這一題是在確認他看不看得清楚，本來就可以問。', set: [set('o2', 'none')], next: 'A5.cai.100' },
      { id: 'lead', text: '異議！辯護人誘導。', verdict: 'flaw', law: ['刑訴§166-2Ⅱ', '刑訴§167-4'],
        why: '主詰問原則上不能誘導，反詰問在必要時可以。站不住的異議，只會讓人覺得你怕他回答。', set: [set('o2', 'lead')], next: 'A5.cai.095' },
    ] },
  { id: 'A5.cai.095', if: is('o2', 'lead'), cam: 'chief', who: 'presiding', law: ['刑訴§166-2Ⅱ', '刑訴§167-4'], text: '異議駁回，這是反詰問。證人請回答。', next: 'A5.cai.100' },
  { id: 'A5.cai.100', cam: 'witness', who: 'witness_cai', text: '對……那邊暗暗的。我看到的是外套，沒看到臉。', next: 'A5.gao.010' },

  // ── 第二天：高啟仁（辯方聲請） ──
  { id: 'A5.gao.010', fade: true, cam: 'cDefender', step: '證人高啟仁', date: '2027-06-09 13:30', stage: [{ remove: 'witness_cai' }, { put: 'witness_gao', seat: 'witness' }], who: 'defender', law: ['刑訴§166Ⅱ①'], text: '高先生，案發那天晚上，你在哪裡？', next: 'A5.gao.020' },
  { id: 'A5.gao.020', cam: 'witness', who: 'witness_gao', text: '到處跑啊，半年多了，誰記得。', branch: [{ if: asked, to: 'A5.gao.030' }], next: 'A5.gao.060' },
  { id: 'A5.gao.030', if: asked, cam: 'cProsecutor', law: ['刑訴§166Ⅱ②', '國法細則§215Ⅰ'], text: '輪到你反詰問。他在偵查中說「去後巷買菸」，和現在不一樣。', next: 'A5.gao.050',
    choices: [
      { id: 'confront', text: '先確認他說過那句話，再問為什麼現在不一樣。', verdict: 'ok', law: ['國法細則§215Ⅰ', '國法細則§215Ⅲ', '刑訴§2Ⅰ'],
        why: '證人前後說法不同，可以用以前的陳述質疑他。這個疑點對沈柏舟有利，你也應該問清楚。', set: [set('gao', 'confront')], next: 'A5.gao.050' },
      { id: 'read', text: '直接唸出筆錄，請大家不要相信他現在說的話。', verdict: 'flaw', law: ['國法細則§215Ⅲ', '國法細則§188Ⅰ④'],
        why: '要先向證人確認有沒有說過，也要讓他解釋。可不可信，由國民法官判斷，不是你來宣布。', set: [set('gao', 'read')], next: 'A5.gao.040' },
      { id: 'skip', text: '不問。他說得愈模糊，對檢方愈有利。', verdict: 'flaw', law: ['刑訴§2Ⅰ', '刑訴§166-2Ⅰ'],
        why: '你知道他說過別的版本，卻不讓大家知道。檢察官對被告有利的事也要注意。', set: [set('gao', 'skip')], next: 'A5.gao.045' },
    ] },
  { id: 'A5.gao.040', if: is('gao', 'read'), cam: 'chief', who: 'presiding', law: ['國法細則§215Ⅲ'], text: '檢察官，請先問證人有沒有說過，也讓他說明。', next: 'A5.gao.050' },
  { id: 'A5.gao.045', if: is('gao', 'skip'), cam: 'cDefender', who: 'defender', law: ['國法細則§215Ⅰ'], text: '那由我來問。你在地檢署說過，那天晚上去後巷買菸，對不對？', next: 'A5.gao.050' },
  { id: 'A5.gao.050', if: asked, cam: 'witness', who: 'witness_gao', anim: { witness_gao: 'nervous' }, text: '……對，我說過。我去買菸，沒有進去工廠。那時候不說，是怕麻煩。', next: 'A5.fang.010' },
  { id: 'A5.gao.060', if: no(asked), cam: 'cScreen', stage: [{ screen: 'calls' }], who: 'prosecutor', law: ['刑訴§166Ⅱ②'], text: '那天晚上十點零二分，你的機車經過工廠後巷。你去做什麼？', next: 'A5.gao.070' },
  { id: 'A5.gao.070', if: no(asked), cam: 'witness', stage: [{ screen: null }], who: 'witness_gao', text: '買菸。那邊有便利商店，不行嗎？', next: 'A5.gao.080' },
  { id: 'A5.gao.080', if: no(asked), cam: 'citizen5', stage: [{ hold: 'oath', who: 'citizen_5' }], who: 'citizen_5', law: ['國法§73Ⅰ'], text: '我想問證人：這半年，檢察官有沒有找你問過這件事？', next: 'A5.gao.090' },
  { id: 'A5.gao.090', if: no(asked), cam: 'witness', stage: [{ hold: null, who: 'citizen_5' }], who: 'witness_gao', text: '沒有。今天是第一次。', next: 'A5.fang.010' },

  // ── 第三天：方靜儀、邱彥衡 ──
  { id: 'A5.fang.010', fade: true, cam: 'witness', step: '鑑定人方靜儀', date: '2027-06-10 09:30', stage: [{ gavel: 1 }, { remove: 'witness_gao' }, { put: 'expert_fang', seat: 'witness' }], set: seen('E2'), law: ['刑訴§206Ⅳ', '刑訴§166Ⅱ①'], text: '第三天。法醫師方靜儀具結之後，轉過來等你發問。',
    choices: [
      { id: 'plain', text: '兩位被害人是怎麼死的？請用平常的話說明。', verdict: 'ok', law: ['刑訴§166-1Ⅰ', '國法§45②'],
        why: '讓專家說他鑑定過的事，也讓第一次聽的人聽得懂。', set: [set('fang', 'plain')], next: 'A5.fang.025' },
      { id: 'lead', text: '傷口就是沈柏舟拿那支扳手打的，對不對？', verdict: 'flaw', law: ['刑訴§166-7Ⅱ④', '刑訴§166-7Ⅱ⑨'],
        why: '他鑑定的是傷，不是誰動手。這一題既誘導，又超出他鑑定的範圍。', set: [set('fang', 'lead')], next: 'A5.fang.020' },
    ] },
  { id: 'A5.fang.020', if: is('fang', 'lead'), cam: 'witness', who: 'expert_fang', text: '這不是我能回答的。我只能告訴各位，傷口是什麼樣子。', next: 'A5.fang.025' },
  { id: 'A5.fang.025', cam: 'cScreen', stage: [{ screen: 'injury' }], text: '螢幕上標出受傷的位置。', next: 'A5.fang.030' },
  { id: 'A5.fang.030', cam: 'cScreen', stage: [{ screen: 'injury' }], who: 'expert_fang', law: ['刑訴§206Ⅳ'], text: '兩個人都是頭部被硬的東西打到。羅永峻先生有三處，何素雲女士一處。', next: 'A5.fang.040' },
  { id: 'A5.fang.040', cam: 'witness', stage: [{ screen: null }], who: 'expert_fang', text: '時間大約是晚上九點半到十一點半。是一個人還是兩個人打的，看不出來。', next: 'A5.fang.050' },
  { id: 'A5.fang.050', fade: true, cam: 'witness', step: '鑑定人邱彥衡', date: '2027-06-10 11:00', stage: [{ remove: 'expert_fang' }, { put: 'expert_qiu', seat: 'witness' }], set: seen('E13'), who: 'expert_qiu', law: ['刑法§19Ⅱ', '刑訴§206Ⅳ'], text: '他有憂鬱症的病史。不過辨識和控制行為的能力，沒有到顯著減低的程度。', next: 'A5.shen.010' },

  // ── 第三天：詢問被告 ──
  { id: 'A5.shen.010', fade: true, cam: 'cDefendant', step: '訊問被告', date: '2027-06-10 14:00', stage: [{ remove: 'expert_qiu' }], who: 'defendant', law: ['刑訴§288Ⅲ'], text: '我在車上跟我太太講完電話，過了一會兒才進去。進去的時候，他們已經倒在地上了。', next: 'A5.shen.020' },
  { id: 'A5.shen.020', cam: 'cProsecutor', law: ['刑訴§163Ⅰ', '刑訴§156Ⅳ'], text: '審判長問完了，換你詢問沈柏舟。你要問什麼？',
    choices: [
      { id: 'open', text: '你看到他們倒在地上，為什麼沒有報案？', verdict: 'ok', law: ['刑訴§163Ⅰ'],
        why: '這是所有人心裡的疑問。讓他自己回答，國民法官才能判斷他說的可不可信。', set: [set('shen', 'open')], next: 'A5.shen.060' },
      { id: 'silent', text: '你在偵查中什麼都不說，不就是心虛嗎？', verdict: 'flaw', law: ['刑訴§156Ⅳ', '刑訴§95Ⅰ②'],
        why: '保持緘默是他的權利，不能拿來推斷有罪。這樣問，會誤導國民法官。', set: [set('shen', 'silent')], next: 'A5.shen.030' },
      { id: 'past', text: '你以前不是也打過人嗎？', verdict: 'flaw', law: ['國法細則§121', '國法細則§188Ⅰ⑤'],
        why: '以前的事不能證明這次是他做的。起訴書刪掉的那句話，你又把它帶回法庭了。', set: [set('shen', 'past')], next: 'A5.shen.040' },
    ] },
  { id: 'A5.shen.030', if: is('shen', 'silent'), cam: 'chief', who: 'presiding', law: ['刑訴§156Ⅳ', '國法§46'], text: '這個問題不適當。被告可以保持緘默，請各位不要因為這樣就認為他有罪。', next: 'A5.shen.050' },
  { id: 'A5.shen.040', if: is('shen', 'past'), cam: 'chief', who: 'presiding', law: ['國法細則§121', '國法§46'], text: '這和本案無關，被告不用回答。請各位不要把這句話放進判斷裡。', next: 'A5.shen.050' },
  { id: 'A5.shen.050', if: no(is('shen', 'open')), cam: 'cProsecutor', who: 'prosecutor', text: '……我換個問題。你看到他們倒在地上，為什麼沒有報案？', next: 'A5.shen.060' },
  { id: 'A5.shen.060', cam: 'cDefendant', who: 'defendant', anim: { defendant: 'nervous' }, text: '我怕挪用的事被發現。那時候，我腦子一片空白……', next: 'A5.shen.070' },
  { id: 'A5.shen.070', cam: 'nineRight', text: '沒有人說話。4 號看著沈柏舟，看了很久，再轉過來看你。', next: 'A5.end.010' },

  // ── 三天結束 ──
  { id: 'A5.end.010', cam: 'cVictim', step: '第三天結束', who: 'daughter', text: '梁檢察官，三天我都聽完了。你自己覺得，是他嗎？', next: 'A5.end.020' },
  { id: 'A5.end.020', cam: 'cProsecutor', who: 'prosecutor', text: '明天辯論，我會把證據說清楚。說得通的、說不通的，都會說。', next: 'END' },
], { chapter: 'A5', line: 'prosecutor', cams: CITIZEN, ruan: ['ruan.010', 'ruan.080', { 'ruan.010': '阮氏秋在螢幕裡具結了，通譯也具結了。這是你聲請的證人，由你先問。' }], cai: 'cai.055', gao: { after: ['gao.020'], join: 'fang.010' } }), 'A5', 'prosecutor', CITIZEN, [{ card: 'coat', before: 'ev.200' }, { card: 'book', before: 'ev.225' }, { card: 'lane', before: 'fang.010' }]);

const ME: RoleId[] = ['prosecutor'];
export const docs: Doc[] = [
  { id: 'a5.day1', title: '第一天筆記：物證和書證', for: ME, if: { flag: 'f.a5.ledger' }, body: ['扳手：公用的工具，上面有沈柏舟的 DNA，別人平常也會用。', { if: { all: [coat, { not: happened.open }] }, text: '外套：袖口有羅永峻的血跡。他說是去扶人的時候沾到的。' }, { if: { all: [coat, happened.open] }, text: '外套：第一次鑑定，袖口的血和羅永峻相符；第二次檢體太少，沒有結論。他說是去扶人的時候沾到的。' }, { if: no(coat), text: '外套：已經排除，不能提。' }, { if: { not: happened.row }, text: '帳冊：六百二十萬元去向不明。' }, { if: happened.row, text: '帳冊：影本是六百二十萬元。原本多一行「四十萬，已還」，剩下五百八十萬元去向不明。' }, '監視器：他的車 21:52 進來，22:41 離開。', '通聯：21:55 到 22:12，他在和太太講電話。'] },
  { id: 'a5.day2', title: '第二天筆記：證人', for: ME, if: { flag: 'f.a5.o2' }, body: ['阮氏秋：聽到「你不要逼我」。後門的鎖壞了，推一下就開。', '蔡萬壽：十點出頭聽到吵架；十點四十分左右看到穿深色外套的男人。沒看到臉。', { if: coached, text: '他當庭說，是檢察官教他說看到臉。已經記明筆錄。' }] },
  { id: 'a5.day3', title: '第三天筆記：鑑定人和被告', for: ME, if: { flag: 'f.a5.shen' }, body: ['方靜儀：頭部鈍力傷，晚上九點半到十一點半。看不出是誰、是幾個人。', '邱彥衡：憂鬱症，能力沒有到顯著減低。', '沈柏舟：進去的時候他們已經倒地。沒有報案，是怕挪用公款被發現。'] },
];
