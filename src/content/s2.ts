// 被告線　第二章：二十四小時。玩家就是沈柏舟，2026 年 10 月 17 日晚上到 19 日下午，從分局到看守所。
// 時間、警方的作法、筆錄上那一句話、裁定的結果，和法官線（j1）、檢察官線（a1、a2）、辯護人線（d1、d2）對得起來。
// 真相只有旁白和「只有你知道的事」可以說；玩家可以選擇告訴律師。對白、評價、條號都已核對並用引擎跑過，內容照搬，不要改字。設定見 docs/CASE.md C30。
//
// 旗標（都在 f.s2，後面的章節會用）：
//   counsel 'ask' | 'cost' | 'none'     要不要請律師            wait  'point' | 'mute' | 'go'      律師還沒到就開始問
//   coat   'mute' | 'lie' | 'mine'      那件外套                paper 'ask' | 'sign' | 'tear'      警詢筆錄
//   say    'truth' | 'part' | 'none'    跟溫若瑾說了多少        more  'own' | 'hide' | 'wipe'      訊息和機票
//   talk   'mute' | 'some' | 'all'      檢察官問的時候要不要說  sleep 'rest' | 'rush'              半夜要不要訊問
//   hold   'mute' | 'burst'             「別人只會覺得就是你」  dizzy 'say' | 'bear'               頭暈
//   bruise 'mute' | 'bump' | 'police'   手臂的瘀傷              night 'day' | 'now' | 'home'       深夜的羈押庭
//   word   'fine' | 'true' | 'allnight' 請律師跟太太說什麼      ticket 'face' | 'deny' | 'mute'    機票
//   last   'stay' | 'notme' | 'blame'   裁定以前的最後一句話    appeal 'yes' | 'no'               抗告
//   kin    'tell' | 'dont'              看守所代為通知          health 'open' | 'fine'             入所的健康檢查
import type { Chapter, Cond, Doc, Effect, Node, RoleId, StageCue } from '../engine/types';
import { docs as before } from './s1.ts';

export const chapter: Chapter = {
  id: 'S2', title: '第二章　二十四小時', order: 2, line: 'defendant', after: 'S1', me: 'defendant',
  brief: '你是沈柏舟。從分局的詢問室，到看守所的鐵門。每個人都要你說話，你要決定說什麼、對誰說。',
  start: 'S2.room.010', date: '2026-10-17 21:25', audience: 0, cast: {},
  titles: { police_jiang: '偵查佐', defender: '你的律師', defender_plain: '你的律師', prosecutor_inv: '檢察官', judge_duty: '值班法官' },
  init: [{ set: ['role', 'defendant'] }, { set: ['f.s1', { mouth: 'fine', debt: 'own', fight: 'plan', wife: 'true', book: 'keep', law: 'look', door: 'read', ask: 'why', car: 'no', kin: 'tell' }] }],
};

const set = (path: string, value: unknown): Effect => ({ set: ['f.s2.' + path, value] });
const is = (path: string, value: unknown): Cond => ({ eq: ['f.s2.' + path, value] });
const was = (path: string, value: unknown): Cond => ({ eq: ['f.s1.' + path, value] });
const no = (cond: Cond): Cond => ({ not: cond });
const both = (...all: Cond[]): Cond => ({ all });
const T = (t: 'A' | 'B' | 'C'): Cond => ({ eq: ['truth', t] });
const mine = no(T('C')), notMine = T('C');
/** 他有做，而且跟律師說了 */
const confided = both(mine, is('say', 'truth'));
const station: StageCue[] = [{ clear: true }, { put: 'police_jiang', seat: 'ssPolice' }];
const room: StageCue[] = [{ clear: true }, { put: 'prosecutor_inv', seat: 'inqProsecutor' }, { put: 'clerk_inv', seat: 'inqClerk' }, { put: 'defender_plain', seat: 'inqDefender' }, { put: 'bailiff', seat: 'inqBailiff' }];
const court: StageCue[] = [{ clear: true }, { put: 'judge_duty', seat: 'presiding' }, { put: 'clerk', seat: 'clerk' }, { put: 'prosecutor_inv', seat: 'prosecutor' }, { put: 'defender', seat: 'defender' }, { put: 'bailiff', seat: 'bailiff' }];

export const nodes: Node[] = [
  // ── 10/17 分局 ──
  { id: 'S2.room.010', scene: 'stationSuspect', cam: 'station', light: 'night', step: '分局詢問室', date: '2026-10-17 21:25', stage: station, set: [{ set: ['role', 'defendant'] }], text: '北岸分局，晚上九點二十五分。你面前是一張桌子，牆上的攝影機亮著紅燈。', next: 'S2.room.020' },
  { id: 'S2.room.020', cam: 'ssPolice', who: 'police_jiang', law: ['刑訴§95Ⅰ'], text: '罪名是殺人。你可以不說話，可以請律師，也可以請我們查對你有利的證據。', next: 'S2.room.030' },
  { id: 'S2.room.030', cam: 'ssPolice', who: 'police_jiang', law: ['刑訴§95Ⅰ③', '刑訴§27Ⅰ'], text: '要請律師嗎？',
    choices: [
      { id: 'ask', text: '「要。我要等律師來。」', verdict: 'ok', law: ['刑訴§27Ⅰ', '刑訴§95Ⅱ'],
        why: '請律師是你的權利，不是心虛。說清楚你要等，警方就應該先停下來。', set: [set('counsel', 'ask')], next: 'S2.room.060' },
      { id: 'cost', text: '「請律師要多少錢？我現在沒有錢。」', verdict: 'discretion', law: ['刑訴§95Ⅰ③', '刑訴§27Ⅰ'],
        why: '不懂就問，沒有關係。沒有錢，也可以請求法律扶助。', set: [set('counsel', 'cost')], next: 'S2.room.040' },
      { id: 'none', text: '「不用。我說清楚就可以走了吧？」', verdict: 'flaw', law: ['刑訴§27Ⅰ', '刑訴§95Ⅰ②'],
        why: '罪名是殺人，說清楚也不會馬上讓你走。這個時候最需要有一個人站在你這邊。', set: [set('counsel', 'none')], next: 'S2.room.050' },
    ] },
  { id: 'S2.room.040', if: is('counsel', 'cost'), cam: 'ssPolice', who: 'police_jiang', law: ['刑訴§95Ⅰ③'], text: '可以申請法律扶助，他們會派人來。要不要？', next: 'S2.room.045' },
  { id: 'S2.room.045', if: is('counsel', 'cost'), cam: 'ssPolice', text: '你說要。你說，你想等律師到了再說。', next: 'S2.room.060' },
  { id: 'S2.room.050', if: is('counsel', 'none'), cam: 'ssPolice', who: 'police_jiang', text: '走？沈先生，兩條人命。', next: 'S2.room.055' },
  { id: 'S2.room.055', if: is('counsel', 'none'), cam: 'ssPolice', law: ['刑訴§27Ⅰ'], text: '你的手開始發抖。你改口說：我要律師，我要等律師來。', next: 'S2.room.060' },
  { id: 'S2.room.060', cam: 'stWall', text: '他出去打電話，又回來。時鐘走得很慢。有人說，律師開車過來要一個小時。', date: '2026-10-17 22:20', fade: true, next: 'S2.early.010' },

  // ── 22:40 律師還沒到 ──
  { id: 'S2.early.010', cam: 'stWall', step: '十點四十分', date: '2026-10-17 22:40', text: '十點四十分。門開了，進來的還是同一個人。', next: 'S2.early.020' },
  { id: 'S2.early.020', cam: 'ssPolice', who: 'police_jiang', law: ['刑訴§95Ⅱ', '刑訴§100-3Ⅰ①'], text: '律師來了你就不好講了，先說清楚比較快。',
    choices: [
      { id: 'point', text: '指著牆上的鐘：「律師還沒到。」', verdict: 'ok', law: ['刑訴§95Ⅱ', '刑訴§100-3Ⅰ①'],
        why: '你說過要等律師，他就要停下來。半夜的詢問，原則上也要你明白表示同意。這句話錄影機會錄下來。', set: [set('wait', 'point')], next: 'S2.early.030' },
      { id: 'mute', text: '低著頭，不說話。', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§95Ⅱ'],
        why: '不說話是你的權利。不過，沒有把「我要等律師」再說一次，他就會繼續問下去。', set: [set('wait', 'mute')], next: 'S2.early.030' },
      { id: 'go', text: '「好，我說，我什麼都說。」', verdict: 'flaw', law: ['刑訴§95Ⅱ', '刑訴§100-3Ⅰ①'],
        why: '你一說好，他就會說是你同意的。你一整天沒有睡，也不知道哪一句話會變成筆錄上的一行字。', set: [set('wait', 'go')], next: 'S2.early.040' },
    ] },
  { id: 'S2.early.030', if: no(is('wait', 'go')), cam: 'ssPolice', who: 'police_jiang', text: '聊一下而已，不用緊張。昨天晚上，你去廠裡做什麼？', next: 'S2.early.040' },
  { id: 'S2.early.040', if: is('wait', 'go'), cam: 'ssPolice', text: '你說你去談帳，說你們吵過架。他打字很快，你每說一句，他就問下一句。', next: 'S2.early.050' },
  { id: 'S2.early.050', if: no(was('door', 'read')), cam: 'ssPolice', who: 'police_jiang', text: '沒有做，你剛才在旅館為什麼想跑？', next: 'S2.coat.010' },
  { id: 'S2.coat.010', cam: 'stTop', step: '外套', stage: [{ lay: 'coat', at: 'interview' }], text: '他把一件外套放在桌上，旁邊貼著證物的標籤。那是你的外套。', next: 'S2.coat.020' },
  { id: 'S2.coat.020', if: was('car', 'yes'), cam: 'ssPolice', who: 'police_jiang', law: ['刑訴§131-1'], text: '你自己同意我們看車的。這是後座找到的，袖口有血。', next: 'S2.coat.030' },
  { id: 'S2.coat.030', if: no(was('car', 'yes')), cam: 'ssPolice', who: 'police_jiang', text: '你車上後座找到的，袖口有血。', next: 'S2.coat.040' },
  { id: 'S2.coat.040', cam: 'ssPolice', who: 'police_jiang', law: ['刑訴§95Ⅰ②'], text: '這是誰的血？',
    choices: [
      { id: 'mute', text: '「這個，等律師來我再說。」', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑訴§95Ⅱ'],
        why: '你可以選擇哪些問題不回答。這件外套很重要，先弄清楚自己的處境，再決定怎麼說。', set: [set('coat', 'mute')], next: 'S2.push.010' },
      { id: 'lie', text: '「那件不是我的，我沒看過。」', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '外套上驗得出是誰穿過。不回答，不能當作你有罪的證據；說一句會被拆穿的話，以後沒有人相信你。', set: [set('coat', 'lie')], next: 'S2.coat.050' },
      { id: 'mine', text: '「外套是我的，其他的我不想說。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②'],
        why: '這是實話，你也守住了界線。只是律師還沒到，你還不知道這句話以後會怎麼被使用。', set: [set('coat', 'mine')], next: 'S2.push.010' },
    ] },
  { id: 'S2.coat.050', if: is('coat', 'lie'), cam: 'ssPolice', who: 'police_jiang', text: '它就在你的車上。', next: 'S2.push.010' },
  { id: 'S2.push.010', fade: true, cam: 'stWall', step: '同一個問題', date: '2026-10-17 23:20', stage: [{ lay: null, at: 'interview' }], text: '他一直問，問了十幾次一樣的問題。你從早上到現在都沒有睡。', next: 'S2.push.020' },
  { id: 'S2.push.020', cam: 'ssPolice', who: 'police_jiang', law: ['刑訴§98'], text: '他罵你、推你，你都沒有還手？一下都沒有？', next: 'S2.push.030' },
  { id: 'S2.push.030', cam: 'ssPolice', text: '你聽見自己說：「後來我有動手。」鍵盤的聲音停了一下，又響起來。', next: 'S2.push.040' },
  { id: 'S2.push.040', if: notMine, cam: 'ssPolice', text: '你想到的是你去扶他的時候，手上都是血。可是螢幕上不會寫這些。', next: 'S2.push.050' },
  { id: 'S2.push.050', if: mine, cam: 'ssPolice', text: '那是真的。可是你沒有打算在這裡、用這種方式說出來。', next: 'S2.push.060' },

  // ── 23:25 溫若瑾到了 ──
  { id: 'S2.push.060', fade: true, cam: 'ssDoor', step: '律師', date: '2026-10-17 23:25', stage: [{ put: 'defender_plain', seat: 'ssDoor' }], who: 'defender_plain', law: ['刑訴§95Ⅱ'], text: '我是他的律師。請立刻停止，也請記下現在的時間。', next: 'S2.paper.010' },
  { id: 'S2.paper.010', cam: 'stTop', step: '警詢筆錄', stage: [{ lay: 'statement', at: 'interview' }], text: '印表機停了。一疊紙推到你面前，上面有一行：「後來我有動手。」', next: 'S2.paper.020' },
  { id: 'S2.paper.020', cam: 'ssPolice', who: 'police_jiang', law: ['刑訴§41Ⅱ', '刑訴§41Ⅳ', '刑訴§100-2'], text: '看完沒問題，就在最後面簽名。',
    choices: [
      { id: 'ask', text: '「我先問過律師，再決定簽不簽。」', verdict: 'ok', law: ['刑訴§41Ⅱ', '刑訴§41Ⅳ', '刑訴§100-2'],
        why: '筆錄要讓你看過，問你有沒有寫錯。你可以請求更正，也可以不簽，他們只要把理由寫下來。', set: [set('paper', 'ask')], next: 'S2.paper.050' },
      { id: 'sign', text: '拿起筆就簽。你只想趕快結束。', verdict: 'flaw', law: ['刑訴§41Ⅱ', '刑訴§41Ⅳ'],
        why: '簽名表示你看過，而且沒有意見。你連第一頁都還沒有看完。', set: [set('paper', 'sign')], next: 'S2.paper.030' },
      { id: 'tear', text: '把那一頁撕掉。', verdict: 'illegal', err: 'ERR_TEAR', law: ['刑法§138', '刑訴§41Ⅲ'],
        why: '那是警察職務上的文書，撕掉它本身就是犯罪。電腦裡還有檔案，錄影也還在。寫錯了，要請他們更正。', set: [set('paper', 'tear')], next: 'S2.paper.040' },
    ] },
  { id: 'S2.paper.030', if: is('paper', 'sign'), cam: 'ssDoor', who: 'defender_plain', law: ['刑訴§41Ⅱ'], text: '等一下。筆先放下，我們一頁一頁看。', next: 'S2.paper.050' },
  { id: 'S2.paper.040', if: is('paper', 'tear'), cam: 'ssPolice', who: 'police_jiang', law: ['刑法§138'], text: '你在做什麼？我再印一份就有了。這個，我也會寫進去。', next: 'S2.paper.045' },
  { id: 'S2.paper.045', if: is('paper', 'tear'), cam: 'ssDoor', who: 'defender_plain', text: '沈先生，把手放在桌上。接下來我來處理。', next: 'S2.paper.050' },
  { id: 'S2.paper.050', cam: 'stTop', stage: [{ lay: 'statement', at: 'interview' }], law: ['刑訴§41Ⅲ'], text: '他在後面加了三行字：幾點開始問、你說過要等律師、那時候律師不在場。', next: 'S2.meet.010' },

  // ── 接見 ──
  { id: 'S2.meet.010', fade: true, cam: 'ssLawyer', step: '第一次見面', date: '2026-10-17 23:30', stage: [{ clear: true }, { put: 'defender_plain', seat: 'ssLawyer' }, { hold: 'paper', who: 'defender_plain' }, { lay: null, at: 'interview' }], who: 'defender_plain', law: ['刑訴§34Ⅱ'], text: '警察在門外，聽不到。我叫溫若瑾，我們有一個小時。', next: 'S2.meet.020' },
  { id: 'S2.meet.020', cam: 'ssLawyer', who: 'defender_plain', law: ['律師法§36'], text: '你跟我說的話，我會保密。你可以慢慢來。', next: 'S2.meet.030' },
  { id: 'S2.meet.030', cam: 'ssLawyer', text: '你問他：「如果是我做的，你還會幫我嗎？」', next: 'S2.meet.040' },
  { id: 'S2.meet.040', cam: 'ssLawyer', who: 'defender_plain', law: ['律師法§38', '刑訴§154Ⅰ'], text: '會。但是我不能幫你說謊，也不能幫你藏東西。', next: 'S2.meet.050' },
  { id: 'S2.meet.050', if: mine, cam: 'ssLawyer', law: ['律師法§36', '律師法§38'], text: '他拿著筆記，在等你。你要跟他說多少？', next: 'S2.meet.055',
    choices: [
      { id: 'truth', text: '「是我做的。」', verdict: 'ok', law: ['律師法§36', '律師法§38'],
        why: '他知道事實，才能告訴你真正的處境。他要替你保密，但是也不會替你對法官說謊。', set: [set('say', 'truth')], next: 'S2.meet.060' },
      { id: 'part', text: '「我進去的時候，他們已經倒在地上了。」', verdict: 'flaw', law: ['律師法§36', '律師法§31'],
        why: '你可以不說，但是騙自己的律師，他就會照著假的事實準備。等證據出來，沒有人來得及幫你。', set: [set('say', 'part')], next: 'S2.meet.070' },
      { id: 'none', text: '「那天晚上的事，我現在不想說。」', verdict: 'discretion', law: ['律師法§36', '刑訴§95Ⅰ②'],
        why: '你可以晚一點再說。他會先從卷裡的東西開始準備，只是有些事可能來不及提醒你。', set: [set('say', 'none')], next: 'S2.meet.080' },
    ] },
  { id: 'S2.meet.055', if: notMine, cam: 'ssLawyer', law: ['律師法§36', '律師法§31'], text: '他拿著筆記，在等你。你要跟他說多少？', next: 'S2.meet.090',
    choices: [
      { id: 'truth', text: '「他們已經倒了。我扶過他，也動過扳手。」', verdict: 'ok', law: ['律師法§36', '律師法§31'],
        why: '你說了對自己不利的部分，他才知道血跡和指紋可能怎麼來的，也才知道要請人查什麼。', set: [set('say', 'truth')], next: 'S2.meet.065' },
      { id: 'part', text: '「他們已經倒了。我什麼都沒有碰。」', verdict: 'flaw', law: ['律師法§36', '律師法§31'],
        why: '你怕他不相信，少說了一段。等扳手驗出你的指紋，連你說的真話都會被懷疑。', set: [set('say', 'part')], next: 'S2.meet.075' },
      { id: 'none', text: '「那天晚上的事，我現在不想說。」', verdict: 'discretion', law: ['律師法§36', '刑訴§95Ⅰ②'],
        why: '你可以晚一點再說。只是有些證據會消失，例如附近的監視器，愈早說愈來得及留下來。', set: [set('say', 'none')], next: 'S2.meet.080' },
    ] },
  { id: 'S2.meet.060', if: confided, cam: 'ssLawyer', who: 'defender_plain', law: ['律師法§36', '律師法§38'], text: '……謝謝你告訴我。這句話我不會說出去。但是我也不會跟法官說你沒有做。', next: 'S2.meet.065' },
  { id: 'S2.meet.065', if: both(notMine, is('say', 'truth')), cam: 'ssLawyer', who: 'defender_plain', law: ['刑訴§219-1Ⅰ'], text: '好。後門、扳手、你手上的血，我都記下來。後巷的監視器，明天就請他們調。', next: 'S2.meet.070' },
  { id: 'S2.meet.070', if: both(mine, is('say', 'part')), cam: 'ssLawyer', text: '他低頭看著筆記，沒有抬頭。你不知道他相不相信。', next: 'S2.meet.075' },
  { id: 'S2.meet.075', if: both(notMine, is('say', 'part')), cam: 'ssLawyer', who: 'defender_plain', text: '什麼都沒有碰？……好。你再想想，想到什麼，隨時跟我說。', next: 'S2.meet.080' },
  { id: 'S2.meet.080', if: is('say', 'none'), cam: 'ssLawyer', who: 'defender_plain', text: '可以。等你準備好再說。', next: 'S2.meet.090' },
  { id: 'S2.meet.090', cam: 'ssLawyer', step: '還有什麼', who: 'defender_plain', text: '還有什麼事，是我從別人那裡聽到會嚇一跳的？', next: 'S2.meet.100' },
  { id: 'S2.meet.100', cam: 'ssLawyer', law: ['刑訴§101Ⅰ①', '刑訴§101Ⅰ②'], text: '你想到明天早上的機票，還有你傳給阮氏秋的那則訊息。',
    choices: [
      { id: 'own', text: '兩件事都告訴他。', verdict: 'ok', law: ['刑訴§101Ⅰ', '律師法§36'],
        why: '這兩件事都可能變成羈押你的理由。他先知道，才有時間想怎麼跟法官說明。', set: [set('more', 'own')], next: 'S2.meet.110' },
      { id: 'hide', text: '「沒有了。」', verdict: 'flaw', law: ['刑訴§101Ⅰ①', '律師法§36'],
        why: '警察已經看過你的手機。等到檢察官在法官面前說出來，他才第一次聽到。', set: [set('more', 'hide')], next: 'S2.meet.120' },
      { id: 'wipe', text: '「可以請阮小姐把我的訊息刪掉嗎？」', verdict: 'flaw', law: ['刑訴§101Ⅰ②', '刑法§165'],
        why: '他照做就可能犯罪，你的律師幫忙傳話也一樣。而且「會影響證人」，正是羈押的理由。', set: [set('more', 'wipe')], next: 'S2.meet.130' },
    ] },
  { id: 'S2.meet.110', if: is('more', 'own'), cam: 'ssLawyer', who: 'defender_plain', text: '好，這兩件事他們一定會問。你從現在開始，不要再聯絡他。', next: 'S2.meet.120' },
  { id: 'S2.meet.120', if: is('more', 'hide'), cam: 'ssLawyer', text: '他點點頭，低頭看筆記。你知道，你剛剛漏掉了一次機會。', next: 'S2.meet.130' },
  { id: 'S2.meet.130', if: is('more', 'wipe'), cam: 'ssLawyer', who: 'defender_plain', law: ['律師法§43Ⅱ', '刑法§165'], text: '不行。這會害了他，也會害了你。你也不要再聯絡他。', next: 'S2.meet.140' },
  { id: 'S2.meet.140', cam: 'ssLawyer', step: '要不要說話', who: 'defender_plain', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'], text: '等一下檢察官會再問一次。說和不說，都由你決定。',
    choices: [
      { id: 'mute', text: '「我先不說話，等你看過卷。」', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '你還不知道他們手上有什麼。先不說，以後還可以說；說出去的話，收不回來。', set: [set('talk', 'mute')], next: 'S2.meet.150' },
      { id: 'some', text: '「錢的事我承認，那天晚上的事我不說。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②'],
        why: '你可以只回答一部分。不過錢的事就是他們認為的動機，說之前要想清楚。', set: [set('talk', 'some')], next: 'S2.meet.150' },
      { id: 'all', text: '「我自己跟他解釋，他會懂的。」', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '刑訴§100-1Ⅰ'],
        why: '你一整天沒有睡，也不知道卷裡有什麼。今天說的每一句話，審判的時候都會再拿出來比對。', set: [set('talk', 'all')], next: 'S2.meet.145' },
    ] },
  { id: 'S2.meet.145', if: is('talk', 'all'), cam: 'ssLawyer', who: 'defender_plain', text: '那十幾次一樣的問題，你也解釋過了。結果呢？……先不要說，好嗎？', next: 'S2.meet.150' },
  { id: 'S2.meet.150', if: was('kin', 'dont'), cam: 'ssLawyer', who: 'defender_plain', text: '你太太剛剛打到分局，他是看電視才知道的。他問你冷不冷。', next: 'S2.meet.155' },
  { id: 'S2.meet.155', if: was('kin', 'tell'), cam: 'ssLawyer', who: 'defender_plain', text: '你太太接到通知了。他問你冷不冷。', next: 'S2.meet.160' },
  { id: 'S2.meet.160', cam: 'stWall', date: '2026-10-18 00:20', text: '十二點二十分，有人敲門。', next: 'S2.ask.010' },

  // ── 10/18 檢察官 ──
  { id: 'S2.ask.010', fade: true, scene: 'inquirySuspect', cam: 'inqWall', step: '偵查庭', date: '2026-10-18 00:50', stage: room, text: '地檢署偵查庭，凌晨十二點五十分。坐在上面的人看著你，你看不清楚他的臉。', next: 'S2.ask.020' },
  { id: 'S2.ask.020', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§98'], text: '我是檢察官顧衡之。沈柏舟，你現在可以接受訊問嗎？',
    choices: [
      { id: 'rest', text: '「我很累，想先睡一下。」', verdict: 'ok', law: ['刑訴§98'],
        why: '法律不准疲勞訊問。你的身體怎麼樣，只有你最清楚，要說出來。', set: [set('sleep', 'rest')], next: 'S2.ask.040' },
      { id: 'rush', text: '「可以。趕快問完，我想回家。」', verdict: 'flaw', law: ['刑訴§98', '刑訴§95Ⅰ②'],
        why: '今天晚上問完，也不會讓你回家。眼睛都睜不開的時候，最容易說錯話。', set: [set('sleep', 'rush')], next: 'S2.ask.030' },
    ] },
  { id: 'S2.ask.030', if: is('sleep', 'rush'), cam: 'isLawyer', who: 'defender_plain', law: ['刑訴§98'], text: '檢察官，他昨天早上到現在都沒有睡。請讓他休息之後再問。', next: 'S2.ask.040' },
  { id: 'S2.ask.040', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§98'], text: '好。先讓他睡，早上八點半再開始。', next: 'S2.ask.050' },
  { id: 'S2.ask.050', fade: true, scene: 'holding', cam: 'holding', step: '候審室', date: '2026-10-18 01:10', stage: [{ clear: true }, { put: 'bailiff', seat: 'hdBailiff' }], text: '地下室的候審室，一張長椅，一排鐵條。燈整晚都不關。', next: 'S2.ask.060' },
  { id: 'S2.ask.060', if: T('A'), cam: 'holding', text: '你閉上眼睛，想到那兩個月。每一件事你都想過了，就是沒有想到這裡。', next: 'S2.ask.063' },
  { id: 'S2.ask.063', if: T('B'), cam: 'holding', text: '你閉上眼睛，就聽到何素雲叫你的名字。前幾天，他還幫你裝了一碗湯。', next: 'S2.ask.066' },
  { id: 'S2.ask.066', if: T('C'), cam: 'holding', text: '你閉上眼睛，就看到他們倒在地上。如果你那時候打了電話，現在會不會不一樣？', next: 'S2.ask.070' },
  { id: 'S2.ask.070', fade: true, scene: 'inquirySuspect', cam: 'inqProsecutor', step: '訊問', date: '2026-10-18 08:30', stage: room, who: 'prosecutor_inv', law: ['刑訴§95Ⅰ'], text: '早上八點半。剛才說的四項權利，你都聽懂了嗎？那我開始問。', next: 'S2.ask.080' },
  { id: 'S2.ask.080', if: is('talk', 'some'), cam: 'inqClerk', text: '你說：公司的錢是我拿的。書記官一個字一個字打下來。那天晚上的事，你沒有說。', next: 'S2.ask.085' },
  { id: 'S2.ask.085', if: no(is('talk', 'some')), cam: 'isLawyer', law: ['刑訴§95Ⅰ②'], text: '你看了看溫若瑾，說：「我保持緘默。」', next: 'S2.ask.090' },
  { id: 'S2.ask.090', cam: 'inqProsecutor', who: 'prosecutor_inv', law: ['刑訴§156Ⅳ'], text: '你什麼都不說，別人只會覺得就是你做的。',
    choices: [
      { id: 'mute', text: '「我還是不說。」', verdict: 'ok', law: ['刑訴§156Ⅳ', '刑訴§95Ⅰ②'],
        why: '法律寫得很清楚：不能只因為你不說話，就推斷你有罪。這是你的選擇，不用向任何人解釋。', set: [set('hold', 'mute')], next: 'S2.ask.110' },
      { id: 'burst', text: '「不是我！你們去查別人啊！」', verdict: 'flaw', law: ['刑訴§95Ⅰ②', '刑訴§95Ⅰ④'],
        why: '你可以否認，也可以請求調查。但是被激怒的時候說出來，接下來就會被一直追問。', set: [set('hold', 'burst')], next: 'S2.ask.100' },
    ] },
  { id: 'S2.ask.100', if: is('hold', 'burst'), cam: 'inqProsecutor', who: 'prosecutor_inv', text: '查誰？你知道是誰？', next: 'S2.ask.105' },
  { id: 'S2.ask.105', if: is('hold', 'burst'), cam: 'isLawyer', who: 'defender_plain', text: '你可以不用回答。沈先生，看著我就好。', next: 'S2.ask.110' },
  { id: 'S2.ask.110', if: no(confided), cam: 'isLawyer', who: 'defender_plain', law: ['刑訴§156Ⅳ', '刑訴§95Ⅰ④'], text: '緘默不能當作有罪的理由，請記明筆錄。我也請求調通聯紀錄和後巷的監視器。', next: 'S2.ask.115' },
  { id: 'S2.ask.115', if: confided, cam: 'isLawyer', who: 'defender_plain', law: ['刑訴§156Ⅳ', '律師法§38'], text: '緘默不能當作有罪的理由，請記明筆錄。', next: 'S2.ask.120' },
  { id: 'S2.ask.120', if: confided, cam: 'isLawyer', text: '律師沒有替你說「不是他」。你注意到了，只有你知道為什麼。', next: 'S2.dizzy.010' },

  { id: 'S2.dizzy.010', fade: true, cam: 'inqProsecutor', step: '頭暈', date: '2026-10-18 10:00', law: ['刑訴§98'], text: '十點，檢察官的聲音忽然變得很遠。桌子好像在動。',
    choices: [
      { id: 'say', text: '「我頭很暈，看不清楚。」', verdict: 'ok', law: ['刑訴§98', '刑訴§93-1Ⅰ④'],
        why: '身體不舒服就要說。他們應該停下來，先讓醫生看你。', set: [set('dizzy', 'say')], next: 'S2.dizzy.030' },
      { id: 'bear', text: '抓住桌子，撐著不說。', verdict: 'flaw', law: ['刑訴§98', '刑訴§93-1Ⅰ④'],
        why: '你怕被說是裝的。但是身體的狀況沒有記下來，以後就沒有人知道你是在什麼情形下回答的。', set: [set('dizzy', 'bear')], next: 'S2.dizzy.020' },
    ] },
  { id: 'S2.dizzy.020', if: is('dizzy', 'bear'), cam: 'inqClerk', who: 'clerk_inv', text: '檢察官，他臉色都白了！我先叫救護車。', next: 'S2.dizzy.030' },
  { id: 'S2.dizzy.030', fade: true, cam: 'inqClerk', step: '診斷書', date: '2026-10-18 10:50', stage: [{ hold: 'paper', who: 'clerk_inv' }], who: 'clerk_inv', text: '醫院說是血壓太低。診斷書還寫，右前臂有一塊瘀傷，兩三天內形成的。', next: 'S2.dizzy.040' },
  { id: 'S2.dizzy.040', if: T('C'), cam: 'inqClerk', text: '你想起來了：扶羅永峻的時候，你往後跌，手撞到機台。', next: 'S2.dizzy.050' },
  { id: 'S2.dizzy.050', if: mine, cam: 'inqClerk', text: '你把袖子拉下來。那一塊瘀傷怎麼來的，你記得很清楚。', next: 'S2.dizzy.060' },
  { id: 'S2.dizzy.060', cam: 'inqProsecutor', stage: [{ hold: null, who: 'clerk_inv' }], who: 'prosecutor_inv', law: ['刑訴§95Ⅰ②'], text: '手上的傷，怎麼來的？',
    choices: [
      { id: 'mute', text: '「這個我不回答。」', verdict: 'ok', law: ['刑訴§95Ⅰ②', '刑訴§156Ⅳ'],
        why: '每一個問題都可以分開決定要不要回答。診斷書已經在卷裡，你也可以之後再說明。', set: [set('bruise', 'mute')], next: 'S2.wait.010' },
      { id: 'bump', text: '「撞到機台。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②'],
        why: '說了，就會記在筆錄裡。是真的，早說對你有好處；不是真的，以後每一次都要說一樣的話。', set: [set('bruise', 'bump')], next: 'S2.wait.010' },
      { id: 'police', text: '「昨天晚上警察打的。」', verdict: 'illegal', err: 'ERR_FALSE_STORY', law: ['刑法§169Ⅰ', '刑訴§100-1Ⅰ'],
        why: '沒有人打你。為了讓別人受罰而說謊，可能是誣告。詢問室全程有錄影，以後你真的受委屈，也沒有人相信。', set: [set('bruise', 'police')], next: 'S2.dizzy.070' },
    ] },
  { id: 'S2.dizzy.070', if: is('bruise', 'police'), cam: 'isLawyer', who: 'defender_plain', text: '……我昨天晚上在場。沈先生，這句話請你收回。', next: 'S2.dizzy.080' },
  { id: 'S2.dizzy.080', if: is('bruise', 'police'), cam: 'inqProsecutor', text: '你低著頭說：「沒有。沒有人打我。」檢察官看了你很久。', next: 'S2.wait.010' },

  // ── 等 ──
  { id: 'S2.wait.010', fade: true, scene: 'holding', cam: 'hdBench', step: '等待', date: '2026-10-18 18:10', stage: [{ clear: true }, { put: 'bailiff', seat: 'hdBailiff' }, { lay: 'lunch', at: 'table' }], text: '下午過去了。便當放在長椅上，你打開又蓋起來。', next: 'S2.wait.020' },
  { id: 'S2.wait.020', cam: 'hdBailiff', who: 'bailiff', text: '多少吃一點吧。今天晚上還很長。', next: 'S2.wait.030' },
  { id: 'S2.wait.030', cam: 'holding', date: '2026-10-18 22:55', stage: [{ lay: null, at: 'table' }], fade: true, law: ['刑訴§93Ⅱ', '刑訴§101Ⅰ'], text: '晚上十點五十五分，有人來叫你。檢察官向法院聲請羈押，十一點十分開庭。', next: 'S2.night.010' },

  // ── 10/18 深夜 羈押庭 ──
  { id: 'S2.night.010', fade: true, scene: 'detentionCourt', cam: 'room', step: '羈押庭', date: '2026-10-18 23:10', stage: court, text: '法院的羈押庭很小，沒有旁聽的人。', next: 'S2.night.020' },
  { id: 'S2.night.020', cam: 'presiding', who: 'judge_duty', law: ['刑訴§93Ⅴ', '刑訴§93Ⅵ'], text: '我是值班法官賀文琳。沈先生，你現在的狀況，可以接受訊問嗎？',
    choices: [
      { id: 'day', text: '「我撐不住了，可以改明天白天嗎？」', verdict: 'ok', law: ['刑訴§93Ⅴ', '刑訴§93Ⅵ'],
        why: '晚上十一點到早上八點是深夜。你自己就可以請求改到白天，沒有正當理由，法官不能拒絕。', set: [set('night', 'day')], next: 'S2.night.050' },
      { id: 'now', text: '「可以，我想早點知道結果。」', verdict: 'flaw', law: ['刑訴§93Ⅴ', '刑訴§101Ⅳ'],
        why: '這是決定你能不能回家的一庭。你撐不住，律師也還沒看過卷，現在問對你最不利。', set: [set('night', 'now')], next: 'S2.night.030' },
      { id: 'home', text: '「都超過一天了，應該放我走吧？」', verdict: 'flaw', law: ['刑訴§93-1Ⅰ', '刑訴§93Ⅱ'],
        why: '二十四小時要扣掉解送、等律師、接見和送醫的時間。會想到這個很好，可以先請律師幫你算。', set: [set('night', 'home')], next: 'S2.night.040' },
    ] },
  { id: 'S2.night.030', if: is('night', 'now'), cam: 'defender', who: 'defender', law: ['刑訴§93Ⅴ'], text: '法官，他兩天幾乎沒睡，我也還沒看到卷。請改到明天白天。', next: 'S2.night.050' },
  { id: 'S2.night.040', if: is('night', 'home'), cam: 'presiding', who: 'judge_duty', law: ['刑訴§93-1Ⅰ'], text: '扣掉不計入的時間，是二十二小時四十分，沒有超過。你看起來很累，我們明天再問。', next: 'S2.night.060' },
  { id: 'S2.night.050', if: no(is('night', 'home')), cam: 'presiding', who: 'judge_duty', law: ['刑訴§93Ⅴ'], text: '准許。明天上午九點半，今晚先好好休息。', next: 'S2.night.060' },
  { id: 'S2.night.060', cam: 'defender', step: '給太太的話', who: 'defender', text: '我等一下會打給你太太。要跟他說什麼？',
    choices: [
      { id: 'fine', text: '「說我還好，有吃東西。」', verdict: 'discretion', law: ['刑訴§27Ⅱ'],
        why: '這不全是真的，但是你只是不想讓他擔心。他是你的配偶，也可以自己替你找律師。', set: [set('word', 'fine')], next: 'S2.night.080' },
      { id: 'true', text: '「有人問他，就照實說我們講了多久。」', verdict: 'ok', law: ['刑法§168', '刑訴§180Ⅰ①'],
        why: '他可以拒絕作證；要是作證，就要說實話。你先這樣說，也是在保護他。', set: [set('word', 'true')], next: 'S2.night.080' },
      { id: 'allnight', text: '「請他說，我們整個晚上都在講電話。」', verdict: 'flaw', law: ['刑法§168', '刑訴§101Ⅰ②'],
        why: '通聯紀錄查得到你們講了幾分鐘。他要是在法庭上這樣作證，犯偽證罪的是他，你也可能是教唆的人。', set: [set('word', 'allnight')], next: 'S2.night.070' },
    ] },
  { id: 'S2.night.070', if: is('word', 'allnight'), cam: 'defender', who: 'defender', law: ['律師法§38', '刑法§168'], text: '這個我不會傳。你真的在乎他，就不要讓他說謊。', next: 'S2.night.080' },
  { id: 'S2.night.080', fade: true, scene: 'holding', cam: 'holding', step: '候審室', date: '2026-10-19 00:20', stage: [{ clear: true }, { put: 'bailiff', seat: 'hdBailiff' }], text: '又是一張長椅。這一次你睡著了，沒有做夢。', next: 'S2.court.010' },

  // ── 10/19 羈押庭 ──
  { id: 'S2.court.010', fade: true, scene: 'detentionCourt', cam: 'defender', step: '開庭以前', date: '2026-10-19 10:30', stage: court, text: '九點半，法官給了律師一小時看卷。現在他回到你旁邊，把椅子拉近。', next: 'S2.court.020' },
  { id: 'S2.court.020', if: is('more', 'own'), cam: 'defender', who: 'defender', text: '機票和訊息都在卷裡，和你跟我說的一樣。還好你先說了。', next: 'S2.court.030' },
  { id: 'S2.court.030', if: no(is('more', 'own')), cam: 'defender', who: 'defender', text: '昨天早上那張機票，為什麼沒有告訴我？', next: 'S2.court.040' },
  { id: 'S2.court.040', cam: 'defender', who: 'defender', law: ['刑訴§101Ⅰ①', '律師法§38'], text: '法官一定會問機票。你想怎麼說？',
    choices: [
      { id: 'face', text: '「我有訂。我那時候很怕，想離開。」', verdict: 'ok', law: ['刑訴§101Ⅰ①', '刑訴§101-2'],
        why: '訂位紀錄就在卷裡。承認事實，再說你願意交出護照，法官才會考慮別的辦法。', set: [set('ticket', 'face')], next: 'S2.court.060' },
      { id: 'deny', text: '「就說是公司早就排好的出差。」', verdict: 'flaw', law: ['律師法§38', '刑訴§101Ⅰ①'],
        why: '問一下廠裡的人就知道是假的。你的律師也不能幫你對法官說這種話。', set: [set('ticket', 'deny')], next: 'S2.court.050' },
      { id: 'mute', text: '「這一題我不回答。」', verdict: 'discretion', law: ['刑訴§95Ⅰ②', '刑訴§101Ⅰ①'],
        why: '你可以不回答。不過機票本身就是證據，沒有說明，法官就只聽得到檢察官的說法。', set: [set('ticket', 'mute')], next: 'S2.court.060' },
    ] },
  { id: 'S2.court.050', if: is('ticket', 'deny'), cam: 'defender', who: 'defender', law: ['律師法§38'], text: '不行，沒有這件事。你可以不回答，但是不要說假的。', next: 'S2.court.060' },
  { id: 'S2.court.060', cam: 'presiding', step: '訊問', date: '2026-10-19 10:40', who: 'judge_duty', law: ['刑訴§95Ⅰ②', '刑訴§95Ⅰ④'], text: '開始。沈先生，你可以保持緘默，也可以請求調查有利的證據。', next: 'S2.court.070' },
  { id: 'S2.court.070', cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§101Ⅰ①'], text: '他訂了隔天出國的機票，還用同事的名字住進旅館。這是要逃。', next: 'S2.court.080' },
  { id: 'S2.court.080', if: was('door', 'run'), cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§101Ⅰ①'], text: '警察敲門的時候，他還想從窗戶出去。', next: 'S2.court.085' },
  { id: 'S2.court.085', if: was('door', 'push'), cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§101Ⅰ①', '刑法§135Ⅰ'], text: '警察拿出拘票，他還把警察推開，想衝出去。', next: 'S2.court.090' },
  { id: 'S2.court.090', cam: 'screen', stage: [{ screen: 'hush' }], who: 'prosecutor_inv', law: ['刑訴§101Ⅰ②'], text: '這是他傳給證人阮氏秋的訊息。他在影響證人。', next: 'S2.court.100' },
  { id: 'S2.court.100', cam: 'prosecutor', stage: [{ screen: null }], who: 'prosecutor_inv', law: ['刑訴§101Ⅰ②'], text: '少掉的那本帳冊，到現在也不知道在哪裡。', next: 'S2.court.110' },
  { id: 'S2.court.110', if: was('book', 'burn'), cam: 'prosecutor', text: '你看著自己的手。它已經變成灰了，只有你知道。', next: 'S2.court.115' },
  { id: 'S2.court.115', if: was('book', 'keep'), cam: 'prosecutor', text: '你知道它在哪裡。你沒有說。', next: 'S2.court.120' },
  { id: 'S2.court.120', if: is('ticket', 'face'), cam: 'presiding', text: '你說：「機票是我訂的。我那時候很怕。護照我可以交出來。」法官寫了一行字。', next: 'S2.court.125' },
  { id: 'S2.court.125', if: no(is('ticket', 'face')), cam: 'presiding', law: ['刑訴§95Ⅰ②'], text: '法官問你機票的事。你說：「我保持緘默。」他點點頭，寫了一行字。', next: 'S2.court.130' },
  { id: 'S2.court.130', cam: 'defender', who: 'defender', law: ['刑訴§158-2Ⅱ', '刑訴§101Ⅰ③'], text: '警詢那句話是律師到場以前問的，不能當作依據。罪很重，也不能單獨當作理由。', next: 'S2.court.140' },
  { id: 'S2.court.140', cam: 'defender', who: 'defender', law: ['刑訴§101-2', '刑訴§116-2Ⅰ'], text: '他願意交護照、繳保證金、接受電子監控，也不會接觸證人。', next: 'S2.court.150' },
  { id: 'S2.court.150', cam: 'screen', stage: [{ screen: 'threat' }], text: '螢幕上換成另一則簡訊，是高啟仁傳給羅永峻的。你第一次看到。', next: 'S2.court.160' },
  { id: 'S2.court.160', if: notMine, cam: 'screen', text: '後門、罵人的聲音、「你們試試看」。你心裡有一個名字，可是你沒有看到他。', next: 'S2.court.170' },
  { id: 'S2.court.170', if: mine, cam: 'screen', text: '有人開始懷疑別人了。你知道不是他。你低下頭，沒有說話。', next: 'S2.court.180' },
  { id: 'S2.court.180', cam: 'presiding', step: '最後的話', stage: [{ screen: null }], date: '2026-10-19 11:20', who: 'judge_duty', law: ['刑訴§101Ⅰ', '刑訴§101Ⅲ'], text: '沈先生，裁定以前，你還有什麼要說的？',
    choices: [
      { id: 'stay', text: '「我不會再跑了。我太太還在家裡等我。」', verdict: 'ok', law: ['刑訴§101Ⅰ①', '刑訴§101-2'],
        why: '法官今天要決定的是有沒有必要關你，不是你有沒有罪。你回答的正是這個問題。', set: [set('last', 'stay')], next: 'S2.rule.010' },
      { id: 'notme', text: '「我沒有殺人。」', verdict: 'discretion', law: ['刑訴§101Ⅰ', '刑訴§156Ⅳ'],
        why: '否認是你的權利，不會因此加重。不過今天要決定的，主要是你會不會逃、會不會影響證人。', set: [set('last', 'notme')], next: 'S2.rule.010' },
      { id: 'blame', text: '「阮氏秋本來就對我不滿，他亂說的。」', verdict: 'flaw', law: ['刑訴§101Ⅰ②'],
        why: '他說的是他聽到的。你在法官面前攻擊證人，正好讓人擔心你出去以後會去找他。', set: [set('last', 'blame')], next: 'S2.court.190' },
    ] },
  { id: 'S2.court.190', if: is('last', 'blame'), cam: 'prosecutor', who: 'prosecutor_inv', law: ['刑訴§101Ⅰ②'], text: '法官，這就是檢方擔心的事。', next: 'S2.rule.010' },

  // ── 裁定 ──
  { id: 'S2.rule.010', cam: 'presiding', step: '裁定', date: '2026-10-19 11:30', who: 'judge_duty', law: ['刑訴§101Ⅰ①', '刑訴§101Ⅰ②', '刑訴§101-2'], text: '有逃亡和勾串證人的具體事實。具保和監控，不足以防止。', next: 'S2.rule.020' },
  { id: 'S2.rule.020', cam: 'presiding', set: [set('ruled', true), { set: ['detention', 'detained'] }], who: 'judge_duty', law: ['刑訴§108Ⅰ', '刑訴§105Ⅲ', '刑訴§34Ⅰ'], text: '羈押二月，禁止接見、通信，但辯護人除外。', next: 'S2.rule.030' },
  { id: 'S2.rule.030', cam: 'presiding', text: '你聽到「二月」，心裡算了一下。十二月。家裡的暖爐還沒有拿出來。', next: 'S2.rule.040' },
  { id: 'S2.rule.040', cam: 'defender', who: 'defender', law: ['刑訴§404Ⅰ②', '刑訴§406', '刑訴§419'], text: '你可以抗告，請高等法院再看一次。期限是十天，由你決定。',
    choices: [
      { id: 'yes', text: '「我要抗告。」', verdict: 'ok', law: ['刑訴§404Ⅰ②', '刑訴§406'],
        why: '這是你的權利。不一定會成功，但是會有另外三位法官看過關你的理由。', set: [set('appeal', 'yes')], next: 'S2.rule.050' },
      { id: 'no', text: '「不用了，沒有用的。」', verdict: 'discretion', law: ['刑訴§406', '刑訴§107Ⅱ'],
        why: '不抗告也是你的決定。之後要是情況改變，你和律師還是可以聲請撤銷羈押。', set: [set('appeal', 'no')], next: 'S2.rule.060' },
    ] },
  { id: 'S2.rule.050', if: is('appeal', 'yes'), cam: 'defender', who: 'defender', text: '好，這幾天我就送出去。', next: 'S2.rule.060' },
  { id: 'S2.rule.060', cam: 'bailiff', who: 'bailiff', text: '沈先生，走吧。', next: 'S2.jail.010' },

  // ── 看守所 ──
  { id: 'S2.jail.010', fade: true, scene: 'intake', cam: 'intake', step: '看守所', date: '2026-10-19 14:10', stage: [{ clear: true }, { put: 'jailer', seat: 'inGuard' }], law: ['刑訴§103Ⅰ'], text: '看守所的報到處。櫃檯後面是一格一格的袋子，每一格都有一個號碼。', next: 'S2.jail.020' },
  { id: 'S2.jail.020', cam: 'inTop', stage: [{ lay: 'custodyPaper', at: 'table' }], law: ['刑訴§103Ⅰ', '刑訴§103Ⅱ'], text: '押票放在櫃檯上。管理員核對你的名字，寫下你到的時間。', next: 'S2.jail.030' },
  { id: 'S2.jail.030', cam: 'inTop', stage: [{ lay: 'belongings', at: 'table' }], law: ['羈押法§12Ⅰ'], text: '皮夾、皮帶、手錶。最後是戒指，你轉了很久才拿下來。', next: 'S2.jail.040' },
  { id: 'S2.jail.040', cam: 'inTop', stage: [{ lay: 'uniform', at: 'table' }], law: ['羈押法§12Ⅱ', '羈押法§12Ⅳ'], text: '有人帶你到布簾後面檢查身體、拍照、按指紋。出來的時候，桌上有一疊衣服。', next: 'S2.jail.050' },
  { id: 'S2.jail.050', cam: 'inGuard', step: '健康檢查', stage: [{ lay: null, at: 'table' }], law: ['羈押法§11Ⅰ'], text: '醫生量過血壓。管理員照著表問你：「身體有沒有不舒服？有沒有受傷？」',
    choices: [
      { id: 'open', text: '說出昨天頭暈送醫，手臂有一塊瘀傷。', verdict: 'ok', law: ['羈押法§11Ⅰ', '羈押法§56Ⅰ'],
        why: '入所一定要做健康檢查。把身體的狀況說清楚，以後不舒服，他們才知道要送你去看醫生。', set: [set('health', 'open')], next: 'S2.jail.060' },
      { id: 'fine', text: '「都沒有。」你只想趕快躺下。', verdict: 'flaw', law: ['羈押法§11Ⅰ'],
        why: '診斷書就在卷裡。你現在說沒有，以後身體出問題，或有人問起瘀傷，紀錄就對不起來。', set: [set('health', 'fine')], next: 'S2.jail.060' },
    ] },
  { id: 'S2.jail.060', cam: 'inGuard', step: '通知', law: ['羈押法§13Ⅰ', '羈押法§13Ⅱ'], text: '管理員說：「你禁見，不能自己寫信。我們可以代你通知一個人，要通知誰？」',
    choices: [
      { id: 'tell', text: '「我太太。」', verdict: 'ok', law: ['羈押法§13Ⅰ', '羈押法§13Ⅱ'],
        why: '禁止通信的人，由看守所代為通知。他會知道你在哪裡、為什麼被關，還有他可以替你請律師。', set: [set('kin', 'tell')], next: 'S2.jail.080' },
      { id: 'dont', text: '「不用了。」', verdict: 'discretion', law: ['羈押法§13Ⅰ'],
        why: '這由你決定。他可以從律師那裡知道，只是會晚一點，而且他會想，你為什麼沒有說要通知他。', set: [set('kin', 'dont')], next: 'S2.jail.080' },
    ] },
  { id: 'S2.jail.080', cam: 'inTop', stage: [{ lay: 'uniform', at: 'table' }], text: '「2613。」你過了一下才發現，那是在叫你。', next: 'S2.jail.090' },
  { id: 'S2.jail.090', cam: 'inGate', step: '鐵門', stage: [{ lay: null, at: 'table' }], text: '鐵門後面是一條很長的走廊，兩邊都是門。你抱著衣服走進去。', next: 'S2.jail.100' },
  { id: 'S2.jail.100', if: confided, cam: 'inGate', text: '這個世界上，現在有兩個人知道真相。另一個人答應過你，不會說出去。', next: 'S2.jail.110' },
  { id: 'S2.jail.110', if: both(mine, no(is('say', 'truth'))), cam: 'inGate', text: '從頭到尾，沒有一個人知道你做了什麼。你原本以為，這樣會比較輕鬆。', next: 'S2.jail.120' },
  { id: 'S2.jail.120', if: notMine, cam: 'inGate', text: '那個真正動手的人，今天晚上睡在自己的床上。你要怎麼讓人相信？', next: 'S2.jail.130' },
  { id: 'S2.jail.130', cam: 'inGate', text: '鐵門在你後面關上。聲音很大，走廊裡的每一個人都聽得到。', next: 'END' },
];

const ME: RoleId[] = ['defendant'];
/** 第一章的案卷一直留著（「只有你知道的事」、時間、拘票） */
export const docs: Doc[] = [...before,
  { id: 's2.said', title: '我說過的話', for: ME, if: { flag: 'f.s2.paper' }, body: ['警詢筆錄：「後來我有動手。」那時候律師還沒到。',
    { if: is('coat', 'mute'), text: '外套：我說等律師來再說。' }, { if: is('coat', 'lie'), text: '外套：我說不是我的。它是在我車上找到的。' }, { if: is('coat', 'mine'), text: '外套：我承認是我的，其他沒有說。' },
    { if: is('talk', 'some'), text: '檢察官訊問：我承認拿了公司的錢。' }, { if: is('hold', 'burst'), text: '檢察官訊問：我說「不是我，去查別人」。' },
    { if: is('bruise', 'bump'), text: '瘀傷：我說撞到機台。' }, { if: is('bruise', 'police'), text: '瘀傷：我說是警察打的，後來收回了。' }, { if: is('ticket', 'face'), text: '羈押庭：我承認訂了機票。' }] },
  { id: 's2.lawyer', title: '溫若瑾知道的事', for: ME, if: { flag: 'f.s2.more' }, body: [
    { if: confided, text: '我告訴他，是我做的。他會保密，但是不會替我說謊。' }, { if: both(mine, is('say', 'part')), text: '我跟他說，我進去的時候他們已經倒了。那不是真的。' },
    { if: both(notMine, is('say', 'truth')), text: '我進去的時候他們已經倒了。我扶過他，也動過扳手，都告訴律師了。' }, { if: both(notMine, is('say', 'part')), text: '我沒有告訴律師，我扶過他，也動過扳手。' }, { if: is('say', 'none'), text: '那天晚上的事，我還沒有說。' },
    { if: is('more', 'own'), text: '機票和訊息，我自己先說了。' }, { if: is('more', 'hide'), text: '機票和訊息，我沒有說。' }, { if: is('more', 'wipe'), text: '我請他叫阮氏秋刪訊息，他拒絕了。' }, '這一頁，別人都看不到。'] },
  { id: 's2.order', title: '押票（給你的那一聯）', for: ME, if: { flag: 'f.s2.ruled' }, body: ['案由：殺人。', '羈押的理由：有逃亡之虞；有勾串證人之虞。', '期間：二月。', '禁止接見、通信，但辯護人除外。', '不服的話，可以在十日內抗告。'] },
];
