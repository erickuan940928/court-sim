// 辯護人線　第五章：法庭上。玩家是律師溫若瑾，2027 年 6 月 8 日到 10 日，國民法官法庭。
// 證人、鑑定人和沈柏舟說的話，和法官線（k2～k4）、檢察官線（a5）一致；這次換成玩家在反詰問、在異議。真相只在結局揭曉。
// 對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C27。
//
// 旗標（都在 f.d5，第六章會用）：
//   say   'plan' | 'gao' | 'paper'     開審陳述              tool  'when' | 'junk' | 'none'    扳手的 DNA 怎麼說
//   blood 'touch' | 'fake' | 'none'    外套的血（E4 能用才有）   calls 'line' | 'never'            通聯紀錄怎麼說明
//   o1    'opinion' | 'bad' | 'none'   對「你覺得」異議        ruan  'other' | 'job' | 'tongue'  反詰問阮氏秋
//   cai   'fine' | 'thin' | 'mud'      反詰問蔡萬壽           time  'stop' | 'ask' | 'jump'     要不要追問時間
//   out   'judge' | 'law' | 'lie'      國民法官問起外套（E4 排除才有）
//   gao   'open' | 'lead' | 'shame'    主詰問高啟仁           old   'confirm' | 'read' | 'skip'  他前後說法不同
//   his   'hear' | 'ban'               沈柏舟想自己問         talk  'his' | 'mute' | 'tale'     要不要接受訊問
//   fang  'who' | 'not' | 'none'       反詰問法醫師           o2    'none' | 'object' | 'whisper' 檢察官問他為什麼不報案
//   last  'regret' | 'kill' | 'none'   最後問他什麼
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';
import { CITIZEN, happened, silent, insert, weave } from './deck.ts';
import { nine } from './people.ts';

export const chapter: Chapter = {
  id: 'D5', title: '第五章　法庭上', order: 5, line: 'defender', after: 'D4', me: 'defender', route: 'citizen',
  path: { if: { not: { eq: ['route', 'ordinary'] } }, note: '這件案子改由三位法官審理。這一章是國民法官一起審判的版本，可以改走這條路線，你在前面的其他決定都會保留。', go: '改由國民法官一起審判，進第五章', set: [{ set: ['route', 'citizen'] }] },
  brief: '三天的審判。你要向國民法官說明、反詰問證人，也要決定什麼時候站起來異議，什麼時候不要說話。',
  start: 'D5.open.010', date: '2027-06-08 09:00', audience: 0, cast: {},
  titles: { prosecutor: '檢察官', defender: '辯護人', defendant: '你的當事人', witness_cai: '證人', witness_gao: '證人', witness_ruan: '證人', daughter: '訴訟參與人' },
  init: [{ set: ['role', 'defender'] }, { set: ['route', 'citizen'] }, { set: ['detention', 'detained'] },
    ...['E1', 'E2', 'E3', 'E6', 'E8', 'E9', 'E10', 'E11', 'E12', 'E13'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', true] })),
    ...['E4', 'E5', 'E7'].map((e): Effect => ({ set: ['ev.' + e + '.admitted', false] })),
    { set: ['f.d1', { call: 'tell', stop: 'now', paper: 'note', door: 'out', first: 'rights', help: 'yes', ask: 'refuse', talk: 'his', rest: 'ask', mute: 'note', keep: true, sick: 'send', bruise: 'open' }] },
    { set: ['f.d2', { night: 'tomorrow', wife: 'true', bail: true, hour: 'hour', sealed: 'ask', threat: true, ticket: 'face', argue: 'all', other: 'fair', hush: 'own', offer: 'all', ruled: true, ban: 'plain', appeal: 'his', file: 'now', ground: 'why', leak: 'limit' }] },
    { set: ['f.d3', { paper: 'look', letter: 'none', plea: 'his', told: true, how: 'ask', req: 'all', cai: 'plain', psych: 'talk', more: 'less', kin: 'hear', secret: 'keep', say: 'his', times: 'all' }] },
    { set: ['f.d4', { open: 'all', gap: 'ask', court: 'stay', list: 'fine', show: 'give', e5: 'law', coat: 'late', fear: 'plain', ask: 'fair', c28: 'cause', strike: 'keep' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.d5.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.d5.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const seen = (...items: string[]): Effect[] => items.map((e) => ({ set: ['ev.' + e + '.investigated', true] }));
const coat: Cond = { eq: ['ev.E4.admitted', true] }, coached: Cond = { eq: ['f.d3.cai', 'coach'] };
const court = (...more: StageCue[]): StageCue[] => [...nine(), { put: 'defendant', seat: 'cDefendant' }, ...more];

export const nodes: Node[] = insert(weave([
  // ── 第一天：開審陳述 ──
  { id: 'D5.open.010', scene: 'courtCitizen', cam: 'nine', light: 'day', step: '開庭', date: '2027-06-08 09:00', stage: court({ gavel: 1 }), law: ['國法§3Ⅰ', '法槌使用要點一'], text: '法槌落下。法檯上坐著九個人，三位法官，六位國民法官。', next: 'D5.open.020' },
  { id: 'D5.open.020', cam: 'cDefendant', who: 'defendant', anim: { defendant: 'nervous' }, text: '他們一直在看我。我要看哪裡？', next: 'D5.open.025' },
  { id: 'D5.open.025', cam: 'cDefender', who: 'defender', text: '看說話的人就好。我在你旁邊。', next: 'D5.open.030' },
  { id: 'D5.open.030', cam: 'cScreen', stage: [{ screen: 'openP' }], who: 'prosecutor', law: ['國法§70Ⅰ'], text: '檢方要證明，被告殺害了羅永峻和何素雲。請各位注意他為什麼去，還有那天晚上的時間。', next: 'D5.open.040' },
  { id: 'D5.open.040', cam: 'cDefender', stage: [{ screen: null }], anim: { defender: 'stand' }, law: ['國法§70Ⅱ', '國法細則§196'], text: '換你了。九個人都看著你。你要怎麼開始？',
    choices: [
      { id: 'plan', text: '說明不爭執什麼、爭執什麼，請大家注意檢察官證明了多少。', verdict: 'ok', law: ['國法§70Ⅱ', '刑訴§161Ⅰ', '刑訴§154Ⅰ'],
        why: '到過工廠、拿走帳冊，先承認，後面說的話才有人相信。要證明有罪的是檢察官，不是你要證明他無罪。', set: [set('say', 'plan')], next: 'D5.open.090' },
      { id: 'gao', text: '告訴大家，真正的兇手是高啟仁。', verdict: 'flaw', law: ['國法細則§196', '國法細則§188Ⅰ④'],
        why: '還沒有調查證據，你也證明不了。你討厭別人先認定沈柏舟有罪，現在卻對另一個人做一樣的事。', set: [set('say', 'gao')], next: 'D5.open.050' },
      { id: 'paper', text: '告訴大家，警察不等律師就問話，那份筆錄已經被排除了。', verdict: 'flaw', law: ['國法§62Ⅶ', '國法細則§190Ⅰ'],
        why: '你爭取到讓他們聽不到，現在卻自己說出來。他們會一直想：那份筆錄裡，到底寫了什麼？', set: [set('say', 'paper')], next: 'D5.open.060' },
    ] },
  { id: 'D5.open.050', if: is('say', 'gao'), cam: 'chief', who: 'presiding', law: ['國法§46', '國法細則§188Ⅱ'], text: '辯護人，還沒有調查證據。請說明你們爭執什麼就好。', next: 'D5.open.090' },
  { id: 'D5.open.060', if: is('say', 'paper'), cam: 'chief', who: 'presiding', law: ['國法§46', '國法細則§190Ⅱ'], text: '辯護人，請停止。不能用的證據，誰都不能提。請各位不要猜裡面寫了什麼。', next: 'D5.open.070' },
  { id: 'D5.open.070', if: is('say', 'paper'), cam: 'nineLeft', text: '3 號低頭寫字。他寫下來的，正是你最不想讓他知道的那件事。', next: 'D5.open.090' },
  { id: 'D5.open.090', cam: 'cScreen', stage: [{ screen: 'openD' }], who: 'defender', law: ['國法§70Ⅱ'], text: '他到過工廠，也拿走帳冊，我們不爭執。人不是他打死的。請各位一直問自己：證據夠不夠？', next: 'D5.ev.010' },

  // ── 第一天：檢察官的證據 ──
  { id: 'D5.ev.010', fade: true, cam: 'exhibit', step: '調查證據：扳手', date: '2027-06-08 10:30', stage: [{ screen: null }, { lay: 'wrench', at: 'exhibit' }], anim: { defender: 'sit' }, set: seen('E1', 'E3'), who: 'prosecutor', law: ['國法§76Ⅰ'], text: '這是工廠裡的扳手。握柄上驗出被告的 DNA。這是公用的工具，別人平常也會用。', next: 'D5.ev.020' },
  { id: 'D5.ev.020', cam: 'cDefender', law: ['國法§77Ⅰ'], text: '你可以對這項證據表示意見。你要說什麼？',
    choices: [
      { id: 'when', text: '握柄上有三個人的 DNA。它只說得出誰碰過，說不出是什麼時候。', verdict: 'ok', law: ['國法§77Ⅰ', '國法細則§188Ⅰ④'],
        why: '不否認鑑定，只說清楚它能證明到哪裡。大家聽得懂，也查得到根據。', set: [set('tool', 'when')], next: 'D5.ev.050' },
      { id: 'junk', text: 'DNA 鑑定常常出錯，請大家不要相信。', verdict: 'flaw', law: ['國法細則§188Ⅰ④', '國法§77Ⅰ'],
        why: '你沒有任何根據說這一次出錯。沈柏舟自己也說用過那支扳手。', set: [set('tool', 'junk')], next: 'D5.ev.030' },
      { id: 'none', text: '沒有意見。', verdict: 'flaw', law: ['國法§77Ⅰ', '律師法§31'],
        why: '國民法官聽到「有他的 DNA」，很容易就想成「是他打的」。中間差了什麼，要有人說出來。', set: [set('tool', 'none')], next: 'D5.ev.040' },
    ] },
  { id: 'D5.ev.030', if: is('tool', 'junk'), cam: 'cProsecutor', who: 'prosecutor', law: ['國法§77Ⅰ'], text: '鑑定的過程都在報告裡。辯護人認為哪一步錯了，請指出來。', next: 'D5.ev.040' },
  { id: 'D5.ev.040', if: no(is('tool', 'when')), cam: 'citizen1', stage: [{ hold: 'oath', who: 'citizen_1' }], who: 'citizen_1', law: ['國法細則§233Ⅰ'], text: '不好意思，我想問：上面有幾個人的 DNA？看得出是什麼時候碰的嗎？', next: 'D5.ev.045' },
  { id: 'D5.ev.045', if: no(is('tool', 'when')), cam: 'cProsecutor', stage: [{ hold: null, who: 'citizen_1' }], who: 'prosecutor', law: ['刑訴§2Ⅰ'], text: '有三個人：被告、羅永峻，還有阮氏秋。看不出是什麼時候碰的。', next: 'D5.ev.050' },
  { id: 'D5.ev.050', branch: [{ if: coat, to: 'D5.ev.060' }], next: 'D5.ev.100' },
  { id: 'D5.ev.060', if: coat, cam: 'exhibit', step: '調查證據：外套', stage: [{ lay: 'coat', at: 'exhibit' }], set: seen('E4'), who: 'prosecutor', law: ['國法§76Ⅰ'], text: '這是被告車上的外套。右邊袖口的血跡，和羅永峻相符。', next: 'D5.ev.065' },
  { id: 'D5.ev.065', if: coat, cam: 'cDefendant', who: 'defendant', text: '我有去扶他……他沒有反應。', next: 'D5.ev.070' },
  { id: 'D5.ev.070', next: 'D5.ev.100', if: coat, cam: 'cDefender', law: ['國法§77Ⅰ'], text: '九個人都在看那件外套。你要說什麼？',
    choices: [
      { id: 'touch', text: '血是羅永峻的，我們不爭執。打人會沾到，扶人也會。請聽法醫師怎麼說。', verdict: 'ok', law: ['國法§77Ⅰ', '國法細則§188Ⅰ④'],
        why: '承認證據真的說了什麼，再指出它沒有說什麼。結論留給聽過鑑定的人。', set: [set('blood', 'touch')], next: 'D5.ev.100' },
      { id: 'fake', text: '那不是羅永峻的血。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38'],
        why: '你看過鑑定報告，知道那是他的血。這是對法院說謊，沈柏舟剛才也已經說他去扶過人。', set: [set('blood', 'fake')], next: 'D5.ev.080' },
      { id: 'none', text: '不說話，希望大家快點忘記。', verdict: 'flaw', law: ['律師法§31', '國法§77Ⅰ'],
        why: '沒有人會忘記。你不說，留在他們心裡的就只有檢察官的那一句。', set: [set('blood', 'none')], next: 'D5.ev.090' },
    ] },
  { id: 'D5.ev.080', if: is('blood', 'fake'), cam: 'chief', who: 'presiding', law: ['國法§46', '國法細則§188Ⅱ'], text: '鑑定報告寫得很清楚。辯護人有什麼根據？', next: 'D5.ev.085' },
  { id: 'D5.ev.085', if: is('blood', 'fake'), cam: 'cDefender', who: 'defender', text: '……沒有。我收回。血是羅永峻的，我們爭執的是怎麼沾到的。', next: 'D5.ev.100' },
  { id: 'D5.ev.090', if: is('blood', 'none'), cam: 'citizen4', text: '4 號一直看著那隻袖子。沒有人說過，扶人的時候也會沾到。', next: 'D5.ev.100' },
  { id: 'D5.ev.100', fade: true, cam: 'cProsecutor', step: '調查證據：帳冊', date: '2027-06-08 13:30', stage: [{ lay: null, at: 'exhibit' }, { hold: 'paper', who: 'prosecutor' }], set: seen('E8', 'E9', 'E10', 'E11'), who: 'prosecutor', law: ['國法§74Ⅲ'], text: '帳冊的重點只有一個：六百二十萬元經過被告的手，之後就不知道去了哪裡。', next: 'D5.ev.105' },
  { id: 'D5.ev.105', cam: 'cDefender', stage: [{ hold: null, who: 'prosecutor' }], who: 'defender', law: ['國法§77Ⅰ'], text: '帳有問題，不等於他殺了人。請各位把這兩件事分開。', next: 'D5.ev.110' },
  { id: 'D5.ev.110', cam: 'cScreen', step: '調查證據：監視器', stage: [{ screen: 'cctv' }], set: seen('E6'), who: 'prosecutor', law: ['國法§75Ⅱ'], text: '他的車 9 點 52 分進來，10 點 41 分離開。前後四十九分鐘。', next: 'D5.ev.120' },

  // ── 第一天：辯方的證據 ──
  { id: 'D5.ev.120', cam: 'cScreen', step: '辯方的證據', stage: [{ screen: 'calls' }], set: seen('E12'), law: ['國法§74Ⅰ'], text: '輪到辯方的通聯紀錄。這張表是你排的，你要怎麼說明？',
    choices: [
      { id: 'line', text: '照時間說：他講電話到 10 點 12 分；10 點 02 分，後巷有另一個人的機車。', verdict: 'ok', law: ['國法§74Ⅰ', '國法細則§188Ⅰ④'],
        why: '只說紀錄上有的。兩條時間擺在一起，大家自己就會想到問題。', set: [set('calls', 'line')], next: 'D5.ev.150' },
      { id: 'never', text: '他整個晚上都在講電話，根本不可能動手。', verdict: 'flaw', law: ['國法細則§188Ⅰ④', '律師法§38'],
        why: '電話到 10 點 12 分就結束了，他的車 10 點 41 分才離開。說過頭，國民法官連前面那段都會懷疑。', set: [set('calls', 'never')], next: 'D5.ev.130' },
    ] },
  { id: 'D5.ev.130', if: is('calls', 'never'), cam: 'citizen5', stage: [{ hold: 'oath', who: 'citizen_5' }], who: 'citizen_5', law: ['國法細則§233Ⅰ'], text: '可是電話 10 點 12 分就掛斷了。後面那二十九分鐘呢？', next: 'D5.ev.140' },
  { id: 'D5.ev.140', if: is('calls', 'never'), cam: 'cDefender', stage: [{ hold: null, who: 'citizen_5' }], who: 'defender', text: '你說得對，我說得太快了。紀錄只能證明到 10 點 12 分。', next: 'D5.ev.150' },
  { id: 'D5.ev.150', cam: 'cDefender', stage: [{ screen: null }, { hold: 'paper', who: 'defender' }], who: 'defender', law: ['國法§74Ⅰ'], text: '後巷的住戶告訴警察：那天晚上十點多，聽到機車停下來。這是訪查紀錄。', next: 'D5.ev.160' },
  { id: 'D5.ev.160', cam: 'nineRight', stage: [{ hold: null, who: 'defender' }], text: '第一天結束。6 號把「機車」兩個字圈了起來。', next: 'D5.ruan.010' },

  // ── 第二天：阮氏秋 ──
  { id: 'D5.ruan.010', fade: true, cam: 'testimony', step: '證人阮氏秋', date: '2027-06-09 09:30', stage: [{ gavel: 1 }, { put: 'witness_ruan', seat: 'witness' }, { put: 'interp_vi', seat: 'specialInterpreter' }], law: ['刑訴§99Ⅰ', '刑訴§166Ⅱ①'], text: '第二天。阮氏秋和通譯黎明珠都具結了。檢察官先問。', next: 'D5.ruan.020' },
  { id: 'D5.ruan.020', cam: 'testimony', who: 'witness_ruan', native: 'Khoảng 5 giờ 40, anh Thẩm cãi nhau với ông chủ. Anh ấy nói: “Đừng ép tôi.”', text: '大概五點四十分，沈先生和老闆在吵架。他說：「你不要逼我。」', next: 'D5.ruan.030' },
  { id: 'D5.ruan.030', cam: 'cProsecutor', step: '要不要異議', who: 'prosecutor', law: ['刑訴§167-1', '刑訴§167-2Ⅰ'], text: '你認識他這麼久，你覺得，他那時候是不是已經想傷害老闆了？',
    choices: [
      { id: 'opinion', text: '異議！這是要證人猜別人心裡在想什麼。', verdict: 'ok', law: ['刑訴§166-7Ⅱ⑦', '刑訴§167-2Ⅰ'],
        why: '證人只能說自己看到、聽到的。異議要馬上提出，理由一句話就夠。', set: [set('o1', 'opinion')], next: 'D5.ruan.040' },
      { id: 'bad', text: '異議！這個問題對我的當事人很不利。', verdict: 'flaw', law: ['刑訴§167-1', '刑訴§166-7Ⅱ⑦'],
        why: '檢察官的問題本來就會不利。異議要說出違反哪一條規則：這一題是要證人說意見。', set: [set('o1', 'bad')], next: 'D5.ruan.035' },
      { id: 'none', text: '不異議，免得國民法官覺得你在擋。', verdict: 'flaw', law: ['刑訴§166-7Ⅱ⑦', '刑訴§167-2Ⅰ'],
        why: '有些問題忍一下比較好，這一題不行。他一回答，那個猜測就會變成大家的印象。', set: [set('o1', 'none')], next: 'D5.ruan.050' },
    ] },
  { id: 'D5.ruan.035', if: is('o1', 'bad'), cam: 'chief', who: 'presiding', law: ['刑訴§166-7Ⅱ⑦', '刑訴§167-5'], text: '不利不是異議的理由。不過，這一題是在問證人的意見。請檢察官換個問題。', next: 'D5.ruan.060' },
  { id: 'D5.ruan.040', if: is('o1', 'opinion'), cam: 'chief', who: 'presiding', law: ['刑訴§167-5'], text: '異議有理由。請檢察官問證人知道的事。', next: 'D5.ruan.060' },
  { id: 'D5.ruan.050', if: is('o1', 'none'), cam: 'testimony', who: 'witness_ruan', anim: { witness_ruan: 'nervous' }, native: 'Tôi không biết... Nhưng lúc đó trông anh ấy rất giận.', text: '我不知道……不過，他那時候看起來很生氣。', next: 'D5.ruan.060' },
  { id: 'D5.ruan.060', cam: 'testimony', who: 'witness_ruan', anim: { witness_ruan: 'calm' }, native: 'Hơn 9 giờ, anh ấy nhắn: cảnh sát hỏi thì nói là không nghe thấy cãi nhau.', text: '隔天早上九點多，他傳訊息說，警察問的話，就說沒聽到他們吵架。', next: 'D5.ruan.070' },
  { id: 'D5.ruan.070', cam: 'cDefender', step: '反詰問阮氏秋', law: ['刑訴§166Ⅱ②', '刑訴§166-2Ⅰ', '刑訴§166-3Ⅰ'], text: '換你反詰問。你想從他這裡問出什麼？',
    choices: [
      { id: 'other', text: '請審判長許可，問那個星期還有沒有別人來找老闆吵架。', verdict: 'ok', law: ['刑訴§166-3Ⅰ', '刑訴§166-2Ⅰ'],
        why: '他說的都是真話，不用打擊他，請他把看到的說完整。這是新的事項，要先請審判長許可。', set: [set('ruan', 'other')], next: 'D5.ruan.100' },
      { id: 'job', text: '你怕丟了工作，才幫羅家說話，對不對？', verdict: 'flaw', law: ['刑訴§166-7Ⅱ⑤', '國法細則§188Ⅰ④'],
        why: '卷裡沒有任何東西支持這句話。他是唯一會把後門和高啟仁的事告訴大家的人，你卻先得罪他。', set: [set('ruan', 'job')], next: 'D5.ruan.080' },
      { id: 'tongue', text: '你國語不好，是不是聽錯了？', verdict: 'flaw', law: ['刑訴§166-7Ⅱ②', '國法細則§188Ⅰ②'],
        why: '他用越南語作證，是怕說錯，不是聽不懂。拿這個攻擊他，是歧視，國民法官也會替他生氣。', set: [set('ruan', 'tongue')], next: 'D5.ruan.080' },
    ] },
  { id: 'D5.ruan.080', if: no(is('ruan', 'other')), cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§167-1', '刑訴§166-7Ⅱ'], text: '異議！辯護人沒有根據，只是在攻擊證人。', next: 'D5.ruan.085' },
  { id: 'D5.ruan.085', if: no(is('ruan', 'other')), cam: 'chief', who: 'presiding', law: ['刑訴§167-5'], text: '異議有理由。辯護人，請換個問題。', next: 'D5.ruan.090' },
  { id: 'D5.ruan.090', if: no(is('ruan', 'other')), cam: 'cDefender', who: 'defender', law: ['刑訴§166-3Ⅰ'], text: '對不起。我想請問，那個星期，還有別人來找老闆吵架嗎？', next: 'D5.ruan.100' },
  { id: 'D5.ruan.100', cam: 'testimony', who: 'witness_ruan', native: 'Có. Thứ Tư, anh Cao đến đòi tiền, la còn to hơn.', text: '有。星期三，高先生來要錢，罵得更大聲。', next: 'D5.ruan.110' },
  { id: 'D5.ruan.110', cam: 'testimony', who: 'witness_ruan', native: 'Khóa hỏng hai tuần rồi. Ai hay đến cũng biết, đẩy nhẹ là mở.', text: '後門的鎖壞了兩個星期。常來的人都知道，推一下就開。', next: 'D5.cai.010' },

  // ── 第二天：蔡萬壽 ──
  { id: 'D5.cai.010', fade: true, cam: 'witness', step: '證人蔡萬壽', date: '2027-06-09 10:40', stage: [{ remove: 'witness_ruan' }, { remove: 'interp_vi' }, { put: 'witness_cai', seat: 'witness' }], who: 'witness_cai', law: ['刑訴§186Ⅰ', '刑訴§166Ⅱ①'], text: '十點出頭，隔壁有人在吵架，還有「鏗」的一聲。', next: 'D5.cai.020' },
  { id: 'D5.cai.020', cam: 'witness', who: 'witness_cai', text: '十點四十分左右，有個穿深色外套的男人快步走出來，上車就開走了。', next: 'D5.cai.030' },
  { id: 'D5.cai.030', if: coached, cam: 'witness', who: 'witness_cai', anim: { witness_cai: 'nervous' }, text: '我去找過辯護人。他本來叫我說那個人高很多，後來又說照實說就好。', next: 'D5.cai.035' },
  { id: 'D5.cai.035', if: coached, cam: 'nineLeft', text: '國民法官都轉過來看你。接下來你問他的每一句話，他們都會多想一下。', next: 'D5.cai.040' },
  { id: 'D5.cai.040', cam: 'cDefender', step: '反詰問蔡萬壽', law: ['刑訴§166-2Ⅰ', '刑訴§166-2Ⅱ'], text: '他說的是真話，但是他看得清楚嗎？選出你要問的問題。',
    widget: { kind: 'cards', done: '就問這些',
      cards: [
        { id: 'far', text: '從你的店到那個人上車的地方，有多遠？' },
        { id: 'light', text: '路燈壞了一盞，你又沒戴眼鏡，對嗎？' },
        { id: 'photo', text: '警察請你指認，給你看了幾張照片？' },
        { id: 'money', text: '羅家是不是給了你好處？' },
        { id: 'think', text: '你覺得沈柏舟會殺人嗎？' },
      ],
      rules: [{ has: ['money', 'think'], to: 'mud' }, { lacks: ['far', 'light', 'photo'], to: 'thin' }, { to: 'fine' }] },
    choices: [
      { id: 'fine', text: '距離、燈光和眼鏡、照片。', verdict: 'ok', law: ['刑訴§166-2Ⅰ', '刑訴§166-2Ⅱ'],
        why: '三題都問他看得清不清楚，不是說他說謊。反詰問在必要時可以誘導，問題愈短愈好。', set: [set('cai', 'fine')], next: 'D5.cai.070' },
      { id: 'thin', text: '漏掉了重要的問題。', verdict: 'flaw', law: ['刑訴§166-2Ⅰ', '律師法§31'],
        why: '距離、燈光、照片，三件事合起來，大家才會明白他為什麼可能認錯。', set: [set('cai', 'thin')], next: 'D5.cai.050' },
      { id: 'mud', text: '加上沒有根據的指控，或要他說意見。', verdict: 'flaw', law: ['刑訴§166-7Ⅱ⑤', '刑訴§166-7Ⅱ⑦'],
        why: '你沒有證據說他收了好處。問他「你覺得」，答案你也控制不了。', set: [set('cai', 'mud')], next: 'D5.cai.060' },
    ] },
  { id: 'D5.cai.050', if: is('cai', 'thin'), cam: 'cDefender', text: '你看一眼筆記，還有一題沒有問。你把它補上。', next: 'D5.cai.070' },
  { id: 'D5.cai.060', if: is('cai', 'mud'), cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§167-1', '刑訴§166-7Ⅱ'], text: '異議！這個問題沒有根據，不適當。', next: 'D5.cai.065' },
  { id: 'D5.cai.065', if: is('cai', 'mud'), cam: 'chief', who: 'presiding', law: ['刑訴§167-5'], text: '異議有理由。辯護人，請問證人看到了什麼。', next: 'D5.cai.070' },
  { id: 'D5.cai.070', cam: 'witness', who: 'witness_cai', anim: { witness_cai: 'calm' }, text: '五十公尺左右吧。那邊暗暗的，我看到的是外套，沒看到臉。', next: 'D5.cai.080' },
  { id: 'D5.cai.080', cam: 'witness', who: 'witness_cai', text: '照片喔？一張，就是他的。後來檢察官請我看七個人，有兩個很像，我不敢確定。', next: 'D5.cai.090' },
  { id: 'D5.cai.090', cam: 'cDefender', step: '要不要再問', law: ['刑訴§166-2Ⅰ'], text: '他說十點出頭聽到吵架，那時候沈柏舟在講電話。你要不要再追問時間？',
    choices: [
      { id: 'stop', text: '不問了。他說的時間和通聯紀錄對得上，已經夠了。', verdict: 'discretion', law: ['刑訴§166-2Ⅰ'],
        why: '很多律師會在這裡停：不知道答案的問題，不一定要問。不過，別人還是可能會問。', set: [set('time', 'stop')], next: 'D5.cai.100' },
      { id: 'ask', text: '問他是怎麼知道時間的。', verdict: 'discretion', law: ['刑訴§166-2Ⅰ'],
        why: '答案可能讓你的說法更穩，也可能變弱。自己先問，至少不會讓人覺得你在躲。', set: [set('time', 'ask')], next: 'D5.cai.110' },
      { id: 'jump', text: '所以那時候在吵架的，一定不是沈柏舟，對不對？', verdict: 'flaw', law: ['刑訴§166-7Ⅱ⑦', '刑訴§166-7Ⅱ⑨'],
        why: '他沒有看到是誰在吵。這是結論，留到辯論的時候，由你自己來說。', set: [set('time', 'jump')], next: 'D5.cai.105' },
    ] },
  { id: 'D5.cai.105', if: is('time', 'jump'), cam: 'witness', who: 'witness_cai', text: '這我怎麼會知道？我只有聽到聲音。', next: 'D5.cai.100' },
  { id: 'D5.cai.100', if: no(is('time', 'ask')), cam: 'citizen2', stage: [{ hold: 'oath', who: 'citizen_2' }], who: 'citizen_2', law: ['國法§73Ⅰ'], text: '我想問蔡先生：你說十點出頭，是怎麼知道時間的？', next: 'D5.cai.110' },
  { id: 'D5.cai.110', cam: 'witness', stage: [{ hold: null, who: 'citizen_2' }], who: 'witness_cai', text: '我沒有看鐘。電視上十點的節目播了一陣子，我是這樣記的。', next: 'D5.cai.120' },
  { id: 'D5.cai.120', cam: 'cProsecutor', text: '檢察官抬起頭。「一陣子」是多久，可能是五分鐘，也可能是二十分鐘。', branch: [{ if: no(coat), to: 'D5.out.010' }], next: 'D5.gao.010' },

  // ── 國民法官問起外套（被排除才有） ──
  { id: 'D5.out.010', if: no(coat), cam: 'citizen3', step: '那件外套', stage: [{ hold: 'oath', who: 'citizen_3' }], who: 'citizen_3', law: ['國法細則§233Ⅰ'], text: '他說那個人穿深色外套。那警察有沒有找到那件外套？為什麼都沒有人說？', next: 'D5.out.020' },
  { id: 'D5.out.020', next: 'D5.out.060', if: no(coat), cam: 'cDefender', stage: [{ hold: null, who: 'citizen_3' }], law: ['國法§62Ⅶ', '律師法§38', '律師法§36'], text: '外套找到了，上面有血，已經被排除。知道的人都沒有說話。你怎麼做？',
    choices: [
      { id: 'judge', text: '請審判長說明：只能用法庭上調查過的證據判斷。', verdict: 'ok', law: ['國法§46', '國法§62Ⅶ'],
        why: '你不能說有，也不能說沒有。不說出來是守規則，說「沒有找到」就是說謊。這兩件事差很多。', set: [set('out', 'judge')], next: 'D5.out.060' },
      { id: 'law', text: '有找到，但是警察沒有搜索票，所以不能用。', verdict: 'flaw', law: ['國法§62Ⅶ', '國法細則§190Ⅰ'],
        why: '這是事實，但是國民法官不該知道。他們會想：那上面一定有什麼。你替他爭到的，一句話就沒了。', set: [set('out', 'law')], next: 'D5.out.030' },
      { id: 'lie', text: '警察沒有找到什麼外套。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38', '律師法§43Ⅱ'],
        why: '你知道這是假的。排除證據，是不讓它進法庭，不是允許你說它不存在。', set: [set('out', 'lie')], next: 'D5.out.040' },
    ] },
  { id: 'D5.out.030', if: is('out', 'law'), cam: 'cVictim', text: '羅以恩抬起頭。這兩天，他一直忍著沒有說出那件外套。', next: 'D5.out.060' },
  { id: 'D5.out.040', if: is('out', 'lie'), cam: 'cProsecutor', who: 'prosecutor', law: ['國法細則§191Ⅰ', '律師法§38'], text: '審判長，辯護人說的不是事實。請制止。', next: 'D5.out.050' },
  { id: 'D5.out.050', if: is('out', 'lie'), cam: 'cDefender', who: 'defender', text: '……我收回那句話。我不應該那樣說。', next: 'D5.out.060' },
  { id: 'D5.out.060', if: no(coat), cam: 'chief', who: 'presiding', law: ['國法§46', '國法§62Ⅶ'], text: '謝謝你的問題。沒有在法庭上調查的東西，請不要猜，也不要拿來判斷。', next: 'D5.out.070' },
  { id: 'D5.out.070', if: no(coat), cam: 'citizen3', text: '3 號點點頭，沒有再問，低頭寫了幾個字。', next: 'D5.gao.010' },

  // ── 第二天：高啟仁（辯方聲請） ──
  { id: 'D5.gao.010', fade: true, cam: 'witness', step: '證人高啟仁', date: '2027-06-09 13:30', stage: [{ remove: 'witness_cai' }, { put: 'witness_gao', seat: 'witness' }], who: 'witness_gao', law: ['刑訴§181', '刑訴§186Ⅱ'], text: '人家欠我錢，我還要來給你們問。我講了，會不會害到我自己？', next: 'D5.gao.015' },
  { id: 'D5.gao.015', cam: 'chief', who: 'presiding', law: ['刑訴§181', '刑訴§186Ⅱ'], text: '會讓你自己受到追訴的問題，你可以拒絕回答。其他的，要照實說。', next: 'D5.gao.020' },
  { id: 'D5.gao.020', cam: 'cDefender', step: '主詰問高啟仁', law: ['刑訴§166Ⅱ①', '刑訴§166-1Ⅲ'], text: '他是你聲請的證人，由你主詰問。你要怎麼開始？',
    choices: [
      { id: 'open', text: '案發那天晚上十點左右，你在哪裡？', verdict: 'ok', law: ['刑訴§166-1Ⅰ', '刑訴§166-1Ⅲ'],
        why: '主詰問原則上不能誘導。先讓他自己說，說得不對，再拿紀錄出來。', set: [set('gao', 'open')], next: 'D5.gao.040' },
      { id: 'lead', text: '那天晚上，是你從後門進去打死他們的，對不對？', verdict: 'flaw', law: ['刑訴§166-1Ⅲ', '刑訴§166-7Ⅱ⑤'],
        why: '誘導，也沒有證據。他只要說一聲「沒有」，你後面要問的就都失去力量。', set: [set('gao', 'lead')], next: 'D5.gao.030' },
      { id: 'shame', text: '你這種放高利貸的人，說的話可以相信嗎？', verdict: 'flaw', law: ['刑訴§166-7Ⅱ②', '國法細則§188Ⅰ②'],
        why: '這是侮辱，不是問題。你需要的是他的回答，不是讓大家討厭他。', set: [set('gao', 'shame')], next: 'D5.gao.030' },
    ] },
  { id: 'D5.gao.030', if: no(is('gao', 'open')), cam: 'cProsecutor', who: 'prosecutor', law: ['刑訴§167-1', '刑訴§166-7Ⅱ'], text: '異議！這樣的問題不能問。', next: 'D5.gao.033' },
  { id: 'D5.gao.033', if: no(is('gao', 'open')), cam: 'chief', who: 'presiding', law: ['刑訴§167-5'], text: '異議有理由。辯護人，請好好問。', next: 'D5.gao.036' },
  { id: 'D5.gao.036', if: no(is('gao', 'open')), cam: 'cDefender', who: 'defender', text: '我重新問。案發那天晚上十點左右，你在哪裡？', next: 'D5.gao.040' },
  { id: 'D5.gao.040', cam: 'witness', who: 'witness_gao', text: '到處跑啊，半年多了，誰記得。', next: 'D5.gao.050' },
  { id: 'D5.gao.050', cam: 'cDefender', step: '前後說法不同', law: ['刑訴§166-1Ⅲ⑥', '國法細則§215Ⅰ'], text: '他在地檢署說過「去後巷買菸」。現在卻說不記得。',
    choices: [
      { id: 'confirm', text: '先確認他在地檢署說過那句話，再問為什麼現在不一樣。', verdict: 'ok', law: ['國法細則§215Ⅲ', '刑訴§166-1Ⅲ⑥'],
        why: '先確認說過，再請他解釋，這是規定的順序。和以前說的不一樣，主詰問也可以誘導。', set: [set('old', 'confirm')], next: 'D5.gao.080' },
      { id: 'read', text: '直接唸出筆錄，告訴大家他在說謊。', verdict: 'flaw', law: ['國法細則§215Ⅲ', '國法細則§188Ⅰ④'],
        why: '要先問他有沒有說過，也要讓他解釋。有沒有說謊，由九個人判斷。', set: [set('old', 'read')], next: 'D5.gao.060' },
      { id: 'skip', text: '算了，他不會承認的。', verdict: 'flaw', law: ['國法細則§215Ⅰ', '律師法§31'],
        why: '你請他來，就是為了這一句。你不問，國民法官不會知道他換過說法。', set: [set('old', 'skip')], next: 'D5.gao.070' },
    ] },
  { id: 'D5.gao.060', if: is('old', 'read'), cam: 'chief', who: 'presiding', law: ['國法細則§215Ⅲ'], text: '辯護人，請先問證人有沒有說過，也讓他說明。', next: 'D5.gao.080' },
  { id: 'D5.gao.070', if: is('old', 'skip'), cam: 'judgeB', who: 'judge_b', law: ['刑訴§170', '刑訴§2Ⅰ'], text: '我問一下。你在地檢署說過，那天晚上去後巷買菸，有沒有這回事？', next: 'D5.gao.080' },
  { id: 'D5.gao.080', cam: 'witness', who: 'witness_gao', anim: { witness_gao: 'nervous' }, text: '……對，我說過。我去買菸，沒有進去工廠。那時候不說，是怕麻煩。', next: 'D5.gao.090' },
  { id: 'D5.gao.090', cam: 'cDefender', who: 'defender', text: '那十點五十分，你為什麼又打電話給羅永峻？', next: 'D5.gao.100' },
  { id: 'D5.gao.100', cam: 'witness', who: 'witness_gao', text: '問他錢準備好了沒有。他沒接。', next: 'D5.gao.110' },
  { id: 'D5.gao.110', cam: 'cDefendant', step: '他想自己問', who: 'defendant', anim: { defendant: 'nervous' }, law: ['刑訴§163Ⅰ'], text: '律師，我可以自己問他一句話嗎？',
    choices: [
      { id: 'hear', text: '先聽他想問什麼，再請審判長讓他問。', verdict: 'ok', law: ['刑訴§163Ⅰ', '律師法§31'],
        why: '他有權利自己問證人。先知道他要問什麼，也能提醒他不要說出對自己不利的話。', set: [set('his', 'hear')], next: 'D5.gao.130' },
      { id: 'ban', text: '不行，你一開口就完了。', verdict: 'flaw', law: ['刑訴§163Ⅰ'],
        why: '這是他的權利，不是你給的。你可以擔心，但是要說出理由，不能替他決定。', set: [set('his', 'ban')], next: 'D5.gao.120' },
    ] },
  { id: 'D5.gao.120', if: is('his', 'ban'), cam: 'chief', who: 'presiding', law: ['刑訴§163Ⅰ'], text: '被告有話想問證人嗎？你可以自己問。', next: 'D5.gao.130' },
  { id: 'D5.gao.130', cam: 'cDefendant', who: 'defendant', text: '那天晚上……你在後巷，有沒有看到什麼人？', next: 'D5.gao.140' },
  { id: 'D5.gao.140', cam: 'witness', who: 'witness_gao', text: '我誰都沒看到。', next: 'D5.gao.150' },
  { id: 'D5.gao.150', cam: 'nineRight', text: '沈柏舟沒有再問。法檯上的九個人，都在看高啟仁。', next: 'D5.talk.010' },

  // ── 第三天早上：要不要接受訊問 ──
  { id: 'D5.talk.010', fade: true, cam: 'cDefendant', step: '開庭之前', date: '2027-06-10 08:40', stage: [{ clear: true }, { put: 'defender', seat: 'cDefender' }, { put: 'defendant', seat: 'cDefendant' }, { put: 'bailiff', seat: 'cBailiff' }], who: 'defendant', anim: { defendant: 'nervous' }, law: ['刑訴§95Ⅰ②', '刑訴§288Ⅲ'], text: '今天他們會問我話。我要說，還是不要說？',
    choices: [
      { id: 'his', text: '說明回答和不回答各會怎麼樣，由他決定。', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '不說，法律上不能當成有罪的理由，但是大家會想聽他說。這是他自己要承擔的選擇。', set: [set('talk', 'his')], next: 'D5.talk.040' },
      { id: 'mute', text: '一個字都不要說，聽我的。', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '律師法§31'],
        why: '這可能是好建議，但是你沒有說理由，也沒有問他怎麼想。', set: [set('talk', 'mute')], next: 'D5.talk.020' },
      { id: 'tale', text: '你就說你 10 點半才進去，這樣比較安全。', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['律師法§38', '律師法§43Ⅱ'],
        why: '他從來沒有說過這個時間。你教他編一個，檢察官問兩句就會問倒他，連真話也沒有人信了。', set: [set('talk', 'tale')], next: 'D5.talk.030' },
    ] },
  { id: 'D5.talk.020', if: is('talk', 'mute'), cam: 'cDefendant', who: 'defendant', text: '可是八個月了，我想自己跟他們說一次。', next: 'D5.talk.035' },
  { id: 'D5.talk.030', if: is('talk', 'tale'), cam: 'cDefendant', who: 'defendant', text: '……可是我不記得是幾點。我不能這樣說。', next: 'D5.talk.035' },
  { id: 'D5.talk.035', if: no(is('talk', 'his')), cam: 'cDefender', who: 'defender', text: '對不起，你說得對。記得的就說，不記得就說不記得。不想回答，也可以不答。', next: 'D5.talk.040' },
  { id: 'D5.talk.040', cam: 'cDefendant', who: 'defendant', anim: { defendant: 'calm' }, text: '我要說。', next: 'D5.talk.050' },
  { id: 'D5.talk.050', if: no(coat), cam: 'cDefendant', who: 'defendant', law: ['刑訴§95Ⅰ②'], text: '如果有人問起外套呢？', next: 'D5.talk.060' },
  { id: 'D5.talk.060', if: no(coat), cam: 'cDefender', who: 'defender', law: ['國法§62Ⅶ', '刑訴§95Ⅰ②'], text: '他們不能問，我會異議。你可以不回答，但是不要說謊。', next: 'D5.fang.010' },

  // ── 第三天：鑑定人 ──
  { id: 'D5.fang.010', fade: true, cam: 'cScreen', step: '鑑定人方靜儀', date: '2027-06-10 09:30', stage: court({ gavel: 1 }, { put: 'expert_fang', seat: 'witness' }, { screen: 'injury' }), set: seen('E2'), who: 'expert_fang', law: ['刑訴§206Ⅳ'], text: '兩個人都是頭部被硬的東西打到。羅永峻先生有三處，何素雲女士一處。', next: 'D5.fang.020' },
  { id: 'D5.fang.020', cam: 'witness', stage: [{ screen: null }], who: 'expert_fang', text: '死亡的時間，大約是晚上九點半到十一點半。', next: 'D5.fang.030' },
  { id: 'D5.fang.030', cam: 'cDefender', step: '反詰問方靜儀', law: ['刑訴§166Ⅱ②', '刑訴§166-2Ⅰ'], text: '輪到你了。你要問法醫師什麼？',
    choices: [
      { id: 'who', text: '從傷口看得出是誰打的、是幾個人打的嗎？', verdict: 'ok', law: ['刑訴§166-2Ⅰ', '刑訴§161Ⅰ'],
        why: '你已經看過報告，知道答案。讓專家自己說出鑑定的極限，比你說十次有用。', set: [set('fang', 'who')], next: 'D5.fang.050' },
      { id: 'not', text: '所以，不是沈柏舟打的，對不對？', verdict: 'flaw', law: ['刑訴§166-7Ⅱ⑨'],
        why: '法醫師鑑定的是傷口，不是人。不能說是沈柏舟，也不能說不是。', set: [set('fang', 'not')], next: 'D5.fang.040' },
      { id: 'none', text: '沒有問題。', verdict: 'flaw', law: ['律師法§31', '刑訴§166Ⅱ②'],
        why: '他說的都對，但是還少一句：傷口說不出是誰打的。這句話要有人請他說。', set: [set('fang', 'none')], next: 'D5.fang.045' },
    ] },
  { id: 'D5.fang.040', if: is('fang', 'not'), cam: 'witness', who: 'expert_fang', text: '這不是我能回答的。我只能告訴各位，傷口是什麼樣子。', next: 'D5.fang.050' },
  { id: 'D5.fang.045', if: is('fang', 'none'), cam: 'citizen6', stage: [{ hold: 'oath', who: 'citizen_6' }], who: 'citizen_6', law: ['國法§73Ⅰ'], text: '那我想問：看得出是一個人還是兩個人打的嗎？', next: 'D5.fang.050' },
  { id: 'D5.fang.050', cam: 'witness', stage: [{ hold: null, who: 'citizen_6' }], who: 'expert_fang', text: '是誰打的，傷口看不出來。是一個人還是兩個人，也看不出來。', next: 'D5.fang.060' },
  { id: 'D5.fang.060', if: coat, cam: 'cDefender', who: 'defender', law: ['刑訴§166-2Ⅰ'], text: '如果有人去扶受傷的人，袖口會不會沾到血？', next: 'D5.fang.065' },
  { id: 'D5.fang.065', if: coat, cam: 'witness', who: 'expert_fang', text: '有可能。只看袖口有血，不能確定是怎麼沾到的。', next: 'D5.fang.070' },
  { id: 'D5.fang.070', fade: true, cam: 'witness', step: '鑑定人邱彥衡', date: '2027-06-10 11:00', stage: [{ remove: 'expert_fang' }, { put: 'expert_qiu', seat: 'witness' }], set: seen('E13'), who: 'expert_qiu', law: ['刑法§19Ⅱ', '刑訴§206Ⅳ'], text: '他有憂鬱症的病史。不過辨識和控制行為的能力，沒有到顯著減低的程度。', next: 'D5.shen.010' },

  // ── 第三天：訊問被告 ──
  { id: 'D5.shen.010', fade: true, cam: 'chief', step: '訊問被告', date: '2027-06-10 14:00', stage: [{ remove: 'expert_qiu' }], who: 'presiding', law: ['刑訴§288Ⅲ', '刑訴§95Ⅰ②'], text: '你可以不回答。願意說的話，請告訴我們，那天晚上你什麼時候進去的？', next: 'D5.shen.020' },
  { id: 'D5.shen.020', cam: 'cDefendant', who: 'defendant', text: '我在車上跟我太太講完電話，過了一會兒才進去。進去的時候，他們已經倒在地上了。', next: 'D5.shen.030' },
  { id: 'D5.shen.030', cam: 'cProsecutor', step: '要不要異議', who: 'prosecutor', law: ['刑訴§163Ⅰ'], text: '你看到他們倒在地上，為什麼沒有報案，還把帳冊拿走？',
    choices: [
      { id: 'none', text: '不異議，讓他自己回答。', verdict: 'ok', law: ['刑訴§163Ⅰ'],
        why: '這一題很傷，但是問得合法，也是大家心裡的疑問。你一擋，他們只會覺得他答不出來。', set: [set('o2', 'none')], next: 'D5.shen.060' },
      { id: 'object', text: '異議！檢察官在逼迫被告。', verdict: 'flaw', law: ['刑訴§163Ⅰ', '國法細則§191Ⅰ'],
        why: '檢察官只是在問事實。有理由的異議保護被告，沒有理由的異議，會讓人覺得你在怕。', set: [set('o2', 'object')], next: 'D5.shen.040' },
      { id: 'whisper', text: '小聲告訴他要怎麼回答。', verdict: 'flaw', law: ['律師法§43Ⅱ', '刑訴§95Ⅰ②'],
        why: '現在要聽的是他的話，不是你的。九個人都看得到你在跟他說話。', set: [set('o2', 'whisper')], next: 'D5.shen.050' },
    ] },
  { id: 'D5.shen.040', if: is('o2', 'object'), cam: 'chief', who: 'presiding', law: ['刑訴§163Ⅰ'], text: '這個問題可以問。被告可以回答，也可以不回答。', next: 'D5.shen.060' },
  { id: 'D5.shen.050', if: is('o2', 'whisper'), cam: 'chief', who: 'presiding', law: ['國法§46'], text: '辯護人，請讓被告自己回答。', next: 'D5.shen.060' },
  { id: 'D5.shen.060', cam: 'cDefendant', who: 'defendant', anim: { defendant: 'nervous' }, text: '我怕挪用的事被發現。那時候，我腦子一片空白……', next: 'D5.shen.070' },
  { id: 'D5.shen.070', cam: 'cDefender', step: '最後一個問題', law: ['刑訴§163Ⅰ'], text: '輪到你問他。這是國民法官最後一次聽他回答問題。',
    choices: [
      { id: 'regret', text: '那天晚上的事，你最後悔什麼？', verdict: 'discretion', law: ['刑訴§163Ⅰ'],
        why: '你不知道他會說什麼。但是羅以恩想知道，九個人也想知道。', set: [set('last', 'regret')], next: 'D5.shen.080' },
      { id: 'kill', text: '人是不是你打死的？', verdict: 'discretion', law: ['刑訴§163Ⅰ'],
        why: '最直接的問題。有人覺得一定要問，也有人覺得他早就說過了，再說一次不會更可信。', set: [set('last', 'kill')], next: 'D5.shen.090' },
      { id: 'none', text: '不問。該說的，他都說了。', verdict: 'discretion', law: ['刑訴§163Ⅰ', '刑訴§156Ⅳ'],
        why: '多問一題，就多一次說錯的機會。代價是，大家最後聽到的，是「一片空白」。', set: [set('last', 'none')], next: 'D5.end.010' },
    ] },
  { id: 'D5.shen.080', if: is('last', 'regret'), cam: 'cDefendant', who: 'defendant', anim: { defendant: 'sad' }, text: '我沒有叫救護車。我每天都在想，如果那時候打了電話，會不會不一樣。', next: 'D5.end.010' },
  { id: 'D5.shen.090', if: is('last', 'kill'), cam: 'cDefendant', who: 'defendant', text: '不是我。我知道你們不一定相信，可是不是我。', next: 'D5.end.010' },

  // ── 三天結束 ──
  { id: 'D5.end.010', cam: 'nineRight', step: '第三天結束', text: '沒有人說話。4 號看著沈柏舟，看了很久，才低頭寫了一行字。', next: 'D5.end.020' },
  { id: 'D5.end.020', if: is('last', 'regret'), cam: 'cVictim', who: 'daughter', anim: { daughter: 'sad' }, text: '他說他每天都在想。……我也是。', next: 'D5.end.030' },
  { id: 'D5.end.030', if: no(is('last', 'regret')), cam: 'cVictim', who: 'daughter', anim: { daughter: 'sad' }, text: '三天了，還是沒有人告訴我，那天晚上到底發生了什麼事。', next: 'D5.end.040' },
  { id: 'D5.end.040', cam: 'cDefendant', who: 'defendant', text: '律師，明天你會怎麼跟他們說？', next: 'D5.end.050' },
  { id: 'D5.end.050', cam: 'cDefender', who: 'defender', law: ['刑訴§161Ⅰ', '刑訴§154Ⅰ'], text: '說他們證明了什麼，還有沒有證明什麼。剩下的，要交給那九個人。', next: 'END' },
], { chapter: 'D5', line: 'defender', cams: CITIZEN, ruan: ['ruan.010', 'ruan.110', { 'ruan.010': '阮氏秋在螢幕裡具結了，通譯也具結了。檢察官先問。' }], cai: 'cai.020', gao: { after: ['gao.040'], join: 'gao.110' }, alt: { 'gao.140': '……這個我也不回答。' } }), 'D5', 'defender', CITIZEN, [{ card: 'coat', before: 'ev.100' }, { card: 'book', before: 'ev.110' }, { card: 'lane', before: 'talk.010' }]);

const ME: RoleId[] = ['defender'];
export const docs: Doc[] = [
  { id: 'd5.day1', title: '第一天筆記：物證和書證', for: ME, if: { flag: 'f.d5.calls' }, body: ['扳手：三個人的 DNA，看不出是什麼時候碰的。', { if: { all: [coat, { not: happened.open }] }, text: '外套：袖口有羅永峻的血。他說是去扶人的時候沾到的。' }, { if: { all: [coat, happened.open] }, text: '外套：第一次鑑定，袖口的血和羅永峻相符；第二次檢體太少，沒有結論。他說是去扶人的時候沾到的。' }, { if: no(coat), text: '外套：已經排除，誰都不能提。' }, { if: { not: happened.row }, text: '帳冊：六百二十萬元去向不明。' }, { if: happened.row, text: '帳冊：影本是六百二十萬元。原本多一行「四十萬，已還」，剩下五百八十萬元去向不明。' }, '監視器：他的車 21:52 進來，22:41 離開。', '通聯：21:55 到 22:12 在講電話；22:02，高啟仁的機車經過後巷。'] },
  { id: 'd5.day2', title: '第二天筆記：證人', for: ME, if: { flag: 'f.d5.his' }, body: ['阮氏秋：聽到「你不要逼我」。星期三高啟仁也來罵過。後門推一下就開。', '蔡萬壽：十點出頭聽到吵架，但是沒有看鐘。五十公尺外，沒看到臉。', { if: { not: silent }, text: '高啟仁：承認去過後巷，說是買菸，沒有進去工廠。22:50 打過電話給羅永峻。' }, { if: silent, text: '高啟仁：22:02 機車在後巷。問他去做什麼，他拒絕回答。' }] },
  { id: 'd5.day3', title: '第三天筆記：鑑定人和被告', for: ME, if: { flag: 'f.d5.last' }, body: ['方靜儀：晚上九點半到十一點半。看不出是誰、是幾個人打的。', { if: coat, text: '方靜儀：只看袖口有血，不能確定是怎麼沾到的。' }, '邱彥衡：憂鬱症，能力沒有到顯著減低。', '沈柏舟：進去的時候他們已經倒地。沒有報案，是怕挪用公款被發現。'] },
];
