// 劇本格式，和 docs/ENGINE.md G2 完全相同。需要新欄位時先問，不要直接加。
export type Verdict = 'ok' | 'flaw' | 'illegal' | 'discretion';
export type RoleId =            // CASE.md C2；presiding 是審判長。citizen_1～6 在通常程序當旁聽人，在國民法官法庭是國民法官
  | 'judge_warrant'             // 第一章的玩家，強制處分庭法官。只有第一人稱，沒有模型，不放進 cast 和 stage
  | 'presiding_plain' | 'florist'      // P15a：審判長的便服模型（會議室用，算法官）、花店老闆阿蘭姐
  | 'neighbor'                   // P16b：後巷住戶許春滿
  | 'fan' | 'su'                 // P17a：第二個案件「一張提款卡」的被告范育誠、被害人蘇玉琴
  | 'jailer' | 'cellmate' | 'wife'   // 看守所管理員、同房的阿國、沈柏舟的太太（P13c）
  | 'defender_plain'            // 溫若瑾的便服模型（P13b），分局、偵查庭用
  | 'clerk_plain'               // 書記官的便服模型，辦公室用。姓名、職稱、名牌都和 clerk 一樣
  | 'judge_a_plain' | 'judge_b_plain'   // P5：莊惟中、葉沛琪的便服模型，辦公室用。姓名、職稱、名牌和 judge_a、judge_b 一樣，也屬於法官
  | 'presiding' | 'judge_a' | 'judge_b' | 'clerk' | 'interpreter' | 'bailiff'
  | 'judge_duty' | 'clerk_inv'  // P10b：值班法官賀文琳、地檢署書記官姜以澄
  | 'prosecutor' | 'prosecutor_inv' | 'defender' | 'defendant' | 'daughter' | 'interp_vi'
  | 'victim_luo' | 'victim_he'   // P13a：羅永峻、何素雲，只在被告線第一章出現
  | 'witness_ruan' | 'witness_cai' | 'witness_gao' | 'police_jiang' | 'expert_fang' | 'expert_qiu'
  | `citizen_${number}` | 'reserve_1' | 'reserve_2'
  | 'candidate_07' | 'candidate_12' | 'candidate_19' | 'candidate_23' | 'candidate_28' | 'candidate_31';   // P8a：候選國民法官，名字顯示「07 號」，職稱「候選國民法官」
export type SceneId = 'court' | 'courtCitizen' | 'office' | 'detentionCourt' | 'deliberation' | 'selection' | 'briefing' | 'plant' | 'inquiry' | 'inquiryWitness' | 'inquiryDefense' | 'station' | 'prison' | 'chamber' | 'jailVisit' | 'shop' | 'works' | 'worksAfter' | 'car' | 'hotel' | 'stationSuspect' | 'inquirySuspect' | 'holding' | 'intake' | 'cell' | 'jailMeet' | 'visitRoom' | 'prisonMeet' | 'clerkRoom' | 'flower' | 'myRoom';   // 最後五個是被告線（P13a），位置在 rooms-life.ts
export type SeatId =            // SCENES.md S1
  | 'presiding' | 'judgeLeft' | 'judgeRight' | 'clerk' | 'interpreter' | 'prosecutor' | 'participant' | 'companion'
  | 'defender' | 'defendant' | 'witness' | 'specialInterpreter' | 'waiting' | 'bailiff'
  // P8a：選任會場（hall1～hall15 是三排座椅）、國民法官法庭（S1 沒有的位子）、會議室。位置都在 rooms-citizen.ts
  | 'hallJudgeA' | 'hallJudgeB' | 'hallClerk' | 'hallProsecutor' | 'hallDefender' | 'asked' | `hall${number}`
  | `citizen${number}` | 'judgeA' | 'chief' | 'judgeB' | 'reserve1' | 'reserve2' | 'cProsecutor' | 'cParticipant' | 'cCompanion' | 'cDefender' | 'cDefendant' | 'cBailiff'
  | `meet${number}` | 'meetJudgeA' | 'meetJudgeB'
  | `guest${number}`                                // P8b：國民法官法庭的旁聽席，guest1～guest6；guest7 是一般法庭的（P16e）
  | 'plantLeft' | 'plantRight' | 'inqClerk' | 'inqDefendant' | 'inqDefender' | 'inqBailiff' | 'inqProsecutor' | 'stDefendant' | 'stPolice' | 'prInmate' | 'prGuard' | 'chInmate' | 'chDoctor' | 'chGuard' | 'chClerk' | 'jvDefendant' | 'jvDoor' | 'jvGuard' | 'shCai' | 'wkLuo' | 'wkHe' | 'wkRuan' | 'hoPolice' | 'ssPolice' | 'ssLawyer' | 'ssDoor' | 'hdBailiff' | 'inGuard' | 'ceMate' | 'ceGuard' | 'jsSeat' | 'vwWife' | 'pmSeat' | 'crVisitor' | 'fsBoss' | 'hallChief' | 'meetChief'   // P10a、P10b：印刷廠、偵查庭，位置在 rooms-inv.ts
  | 'deskLeft' | 'deskRight';                       // 辦公室裡站在書桌對面，左右是玩家看過去的左右
export type CamId =             // SCENES.md S7
  | 'bench' | 'judges' | 'gallery' | 'defense' | 'witness' | 'prosecutor' | 'defender' | 'defendant' | 'victim'
  | 'clerk' | 'interpreter' | 'judgeLeft' | 'judgeRight' | 'presiding' | 'bailiff' | 'testimony' | 'audience'
  | 'desk' | 'deskLeft' | 'deskRight' | 'room'      // 前三個是辦公室，room 是羈押審查庭全景
  | 'exhibit' | 'screen' | 'crowd' | 'benchTop' | 'deskTop'   // P7b：看物件用。證物、法庭螢幕、旁聽席近景、法檯桌面、書桌桌面
  | 'hall' | 'hallTwo' | 'hallTen' | 'asked' | 'askedTop' | 'hallClerk' | 'hallProsecutor' | 'hallDefender' | 'hallJudgeB'    // P8a：選任會場
  | 'nine' | 'nineLeft' | 'nineRight' | 'nineBench' | 'meeting' | 'meet2' | 'meet3' | 'meet5' | 'meetJudgeA' | 'meetJudgeB' | 'wall'   // P8a：國民法官法庭、會議室
  | 'chief' | 'judgeA' | 'judgeB' | 'citizen1' | 'citizen2' | 'citizen3' | 'citizen4' | 'citizen5' | 'citizen6' | 'cProsecutor' | 'cDefender' | 'cDefendant' | 'cDefense' | 'cVictim'
  | 'cScreen' | 'cCrowd' | 'cBenchTop' | 'meet1' | 'meet4' | 'meet6' | 'tableTop'
  | 'plant' | 'plantLeft' | 'plantRight' | 'plantDoor' | 'plantSafe' | 'plantTop' | 'inquiry' | 'inqDefendant' | 'inqDefender' | 'inqClerk' | 'inqWall' | 'inqProsecutor' | 'station' | 'stDefendant' | 'stPolice' | 'stTop' | 'stWall' | 'prison' | 'prInmate' | 'prGuard' | 'prDoor' | 'prTop' | 'prClock' | 'chamber' | 'chInmate' | 'chDoctor' | 'chGuard' | 'chClerk' | 'chMat' | 'chShot' | 'jail' | 'jvDefendant' | 'jvDoor' | 'jvWindow' | 'jvTop'
  | 'shop' | 'shCai' | 'shTop' | 'works' | 'wkLuo' | 'wkHe' | 'wkRuan' | 'wkDoor' | 'wkSafe' | 'wkTop' | 'car' | 'carSeat' | 'hotel' | 'hoPolice' | 'hoDoor' | 'hoTop' | 'hoWindow'
  | 'ssPolice' | 'ssLawyer' | 'ssDoor' | 'isLawyer' | 'holding' | 'hdBailiff' | 'hdBench' | 'intake' | 'inGuard' | 'inTop' | 'inGate'
  | 'cell' | 'ceMate' | 'ceGuard' | 'ceTop' | 'ceWindow' | 'jsSeat' | 'visitRoom' | 'vwWife' | 'vwTop' | 'pmSeat' | 'chLamp'
  | 'clerkRoom' | 'crVisitor' | 'crTop' | 'recView' | 'recTop'
  | 'flower' | 'fsBoss' | 'fsTop' | 'myRoom' | 'myTop' | 'myWindow' | 'hlView' | 'hlChief' | 'mtView' | 'mtChief' | 'rvView' | 'rvTop' | 'c5View' | 'c5Top';   // P8b：國民法官法庭的近景和看物件的鏡位、會議室的 6 號和桌面
export type HeldId = 'cuffs' | 'phone' | 'paper' | 'oath' | 'gun' | 'syringe';   // P7b：戴著、拿著的東西。oath（P8a）＝舉右手，手上沒有東西
export type SpotId = 'exhibit' | 'desk' | 'bench' | 'slip' | 'defender' | 'defendant' | 'floor' | 'asked' | 'table' | 'work' | 'interview' | 'seatR' | 'seat5';   // P7b：東西放在哪裡，SCENES S11
export type ItemId = 'wrench' | 'coat' | 'boxes' | 'lunch' | 'badIndictment' | 'statement' | 'list' | 'ruling' | 'oath' | 'ballot' | 'draft' | 'returned'
  | 'judgment' | 'appeal' | 'bail' | 'files' | 'caseFile' | 'noteRefuse' | 'noteAppeal'
  | 'no07' | 'no12' | 'no19' | 'no23' | 'no28' | 'no31' | 'drawBox' | 'drawn3' | 'drawn6' | 'drawn8' | 'lunches' | 'webPost' | 'slips'
  | 'bankCard' | 'mailSlip' | 'cardCharge' | 'bankOut' | 'bankLeft' | 'loanChat'   // P17a：提款卡、寄件單、起訴書、交易明細（領光／還有錢）、和貸款專員的對話
  | 'chatAsk' | 'chatLoan' | 'oldLoan' | 'noLoan' | 'reportSame' | 'reportLate' | 'suPaper' | 'dealPaper' | 'soloVerdict'   // P17b：完整對話（問過／只談貸款）、銀行回函（貸過／沒有）、報案紀錄（當天／四天後）、蘇玉琴的筆錄、調解筆錄、一位法官的判決
  | 'ledgerPage' | 'labPaper'                    // P16b：帳冊第四十三頁、外套第二次鑑定的報告
  | 'shoe' | 'hushPhone' | 'callPhone' | 'searchPaper' | 'arrestPaper' | 'scenePaper' | 'detainPaper' | 'pressPhone' | 'policyPaper' | 'chargePaper' | 'dropPaper' | 'orderPaper' | 'aidPhone' | 'execPaper' | 'stretcher' | 'lying' | 'hooded' | 'recorder' | 'execRecord' | 'wifePhone' | 'flightPaper' | 'threatPaper' | 'appealPaper' | 'letters' | 'requestPaper' | 'visitNote' | 'goods' | 'ledger' | 'talkPhone' | 'dialPhone' | 'ticketPhone' | 'homePhone' | 'carKey' | 'belongings' | 'uniform' | 'custodyPaper' | 'meal' | 'noteSlip' | 'newspaper' | 'pills' | 'handset' | 'deskPhone' | 'twoCharges' | 'servePaper' | 'noticePaper' | 'summonsPaper' | 'minutesBook' | 'verdictCopy' | 'appealForm' | 'petition' | 'audioPlayer' | 'surveyForm' | 'friendPhone' | 'groupPhone' | 'searchPhone' | 'motherPhone' | 'courtPhone' | 'notebook' | 'opinionPaper' | 'deathPaper' | 'newsCourt' | 'newsDeath' | 'lilies';       // P7b：放在桌上的東西
export type PictureId = 'plan' | 'injury' | 'cctv' | 'talk' | 'hush' | 'threat' | 'policy' | 'receipt' | 'calls' | 'statementShen' | 'statementCai' | 'schedule' | 'openP' | 'openD' | 'issues' | 'flow' | 'terms' | 'video';   // P7b：法庭螢幕上的畫面
export type DoorId = 'public' | 'custody';
export type AnimId = 'sit' | 'stand' | 'nod' | 'shake' | 'read' | 'calm' | 'nervous' | 'sad';

// 同一個物件寫了好幾個鍵，就是全部都要成立。路徑用點分隔，例：'ev.E4.admitted'
export interface Cond { all?: Cond[]; any?: Cond[]; not?: Cond; flag?: string; eq?: [string, unknown]; gte?: [string, number] }
export interface Effect { set?: [string, unknown]; add?: [string, number]; log?: string; run?: RuleId }   // log＝寫一行進紀錄；run（P7）＝呼叫 src/rules/verdict.ts 的 run[名稱](state)，再套用它回傳的 Effect
export type RuleId = 'open' | 'score' | 'point' | 'crime.luo' | 'crime.he' | 'kind' | 'pen.luo' | 'pen.he' | 'death' | 'range' | 'total' | 'paper' | 'reopen' | 'cure' | 'appeal' | 'trial' | 'final' | 'trialD' | 'routeD' | 'routeA' | 'routeS' | 'dealM' | 'mainM' | 'appealM' | 'askS' | 'trialS' | 'trialC' | 'askN' | 'trialN' | 'dayN' | 'deathN' | 'sealN';   // P7；trial、final 是檢察官線（P10f），trialD 是辯護人線（P12f）
export type VoteId = 'luo' | 'he' | 'penLuo' | 'penHe' | 'death' | 'total';   // P7：表決的題目

export type StageCue =
  | { enter: RoleId; door: DoorId; seat: SeatId }   // 從門走進來，到位子後坐下或站好
  | { exit: RoleId; door: DoorId }                  // 走出去
  | { put: RoleId; seat: SeatId }                   // 直接出現在位子上，不走路
  | { remove: RoleId }                              // 直接離場
  | { all: 'stand' | 'sit' }                        // 全體起立、坐下；法官不動
  | { clear: true }                                 // P5：請所有人離場，旁聽人也是。換場時放在最前面，後面再 put 這一場的人
  | { audience: number }                            // P5：旁聽人數改成 0～6。clear 和 audience 只能用在有 fade 的格
  | { gavel: 1 | 2 | 3 }                            // 敲法槌幾下
  | { hold: HeldId | null; who: RoleId }            // P7b：戴上、拿起；null＝解開、收起來
  | { lay: ItemId | null; at: SpotId }              // P7b：放到桌上；null＝拿走。同一個地方一次只放一樣，新的蓋掉舊的
  | { write: string | null; over?: true }           // P14a：書記官的螢幕多一行，只留最後六行；null＝清空。可以寫 {路徑}；over（P14b）＝蓋掉最後一行
  | { screen: PictureId | null };                   // P7b：法庭兩側的螢幕；null＝關掉

export interface Chapter {
  id: string; title: string; order: number;         // order 0 是示範，1 起是正式章節。兩條路線的章節可以有一樣的 order（P8a）
  case?: 'card';                                    // P17a：哪一個案件，不寫＝印刷廠命案；card＝一張提款卡。不同案件的章節、進度分開列
  line?: 'prosecutor' | 'defender' | 'defendant' | 'clerk' | 'juror';                 // P10：哪一個角色的故事，不寫＝法官
  after?: string; route?: 'ordinary' | 'citizen';   // P8a：接在哪一章後面；只屬於哪一條路線，不寫＝兩條共用。規則在 G8 第 24 點
  brief: string;                                    // 一句話說明玩家是誰、要做什麼。首頁和章節選單用
  me: RoleId;                                       // 玩家扮演誰
  start: string; date: string;                      // 第一格；日期例：'2027-05-11'，要顯示時刻就寫 '2026-10-17 16:30'
  cast: Partial<Record<RoleId, SeatId>>;            // 開場時誰在哪個位子，沒寫的人不在場
  titles?: Partial<Record<RoleId, string>>;         // 這一章的職稱和平常不同時才寫，例：{ police_jiang: '偵查佐' }
  audience: number;                                 // 旁聽人數，0～6；不公開的程序寫 0
  init?: Effect[];                                  // 沒玩過前面、直接從這一章開始時的預設狀態
  ending?: true;                                    // P7：最後一章。走到 END 之後不進檢討頁，改進結局頁（G6）
  path?: { if: Cond; note: string; go: string; set: Effect[] };   // P6：這一章只給某一條路線。if 不成立時，note＝給玩家看的說明，go＝按鈕的字，set＝硬要進來時先套用的狀態。規則在 G8 第 16 點
}
export interface Node {
  id: string;                                       // 例：'J1.detention.030'
  scene?: SceneId; cam?: CamId; step?: string; date?: string;   // 不寫＝沿用上一格；一章的第一格要寫 scene、cam、step。換 scene 的那一格要有 fade
  light?: 'day' | 'night';                          // 辦公室的光線，不寫＝沿用上一格，一章開始時是 day
  who?: RoleId; voice?: true;                       // 誰在說話，不寫＝旁白；voice＝只聽到聲音，人不在場（電話、門外）
  board?: VoteId;                                   // P7：在文字上面顯示表決板（G8 第 21 點）
  text?: string;                                    // 可以寫 {路徑}，顯示時換成狀態裡的值（P7，G8 第 20 點）。沒有 text 也沒有 choices＝不停留，做完 set、stage、anim、date、branch 就走
  native?: string;                                  // P6：說話的人用的母語原句，顯示在 text 上面。text 是通譯傳譯的國語
  fade?: true;                                      // 先淡出再淡入，約 0.6 秒。跳時間、換場景時用；put、remove 在全黑時完成
  stage?: StageCue[]; anim?: Partial<Record<RoleId, AnimId>>;
  law?: string[];                                   // 寫法見下面，顯示在「法條」按鈕
  if?: Cond;                                        // 不成立就整格跳過（set、stage 都不做），走 next
  set?: Effect[];
  choices?: Choice[];                               // 有選項就停下來等玩家
  widget?: Widget;                                  // 特殊互動，結果一定是 choices 裡的一個。clock、cards 的 choices 不顯示成按鈕
  branch?: { if: Cond; to: string }[];              // 離開這一格時由上往下檢查，第一個成立的就走過去；都不成立走 next
  next?: string;                                    // 沒有 choices，或有 if、branch 時必填；結局用 'END'
}
export interface Choice {
  id: string; text: string;
  if?: Cond; hidden?: true;                         // hidden＝不顯示成按鈕，只有逾時之類的情況會走到
  verdict: Verdict;
  law: string[];                                    // 至少一條
  why: string;                                      // 結束後檢討用，兩句以內說清楚為什麼
  err?: ErrCode;                                    // verdict 是 illegal 時必填，其他不能寫
  set?: Effect[];
  next: string;
}
export type Widget =
  | { kind: 'objection'; ask: { who: RoleId; text: string }; by: RoleId; ground: string; reply?: string; seconds: number; late: string }  // late＝逾時要選的 choice id
  | { kind: 'warrant'; form: WarrantForm }          // 一張表，一格審一項，選項照一般的方式選。第一章是搜索票聲請書，第二章是證據清單
  | { kind: 'clock'; rows: ClockRow[]; done: { ok: string; late: string }; to: { right: string; late: string; over: string; under: string } }   // 二十四小時時間表
  | { kind: 'cards'; cards: { id: string; text: string }[]; done: string; rules: CardRule[]; tags?: [string, string] }   // 勾選幾張卡，再依規則決定是哪個 choice。P5：有 tags 時不畫勾選框，每張卡右邊顯示兩種標記之一，點一下換另一種，例：['不爭執', '爭點']；第二種等於有勾
  | { kind: 'vote'; of: VoteId };                   // P7：上面是表決板，下面是選項；選項短，排成好幾欄，不打亂順序
export interface WarrantForm {
  title: string; head: [string, string][];          // 標題；抬頭欄位，例：['案由', '殺人']
  rows: { node: string; label: string; ask: string; mark: Record<string, string>; if?: Cond }[];   // node＝審這一項的那一格；mark＝選了哪個 choice 就在表上批什麼字；if（P5）＝不成立就不列這一項
}
export interface ClockRow { from: string; to: string; text: string; off: boolean }   // off＝依法不計入。例：'2026-10-17 20:45'
export interface CardRule { if?: Cond; has?: string[]; lacks?: string[]; fewer?: [number, string[]]; to: string }   // 由上往下，第一條成立的就是結果。has＝勾了其中任何一張，lacks＝其中任何一張沒勾，fewer（P5）＝這幾張裡勾到的不到幾張
export interface Doc {                              // 案卷裡的文件
  id: string; title: string; ev?: string;           // ev 例：'E1'
  for: RoleId[];                                    // 依法看得到的角色
  if?: Cond;                                        // 成立才出現在案卷裡
  mark?: string | { if: Cond; text: string }[];     // 文件上方的紅字註記，例：'限制閱覽：辯護人看不到'。寫成清單時（P5），顯示第一個成立的，都不成立就不顯示
  body: (string | { if: Cond; text: string })[];    // 一個元素一段；有 if 的，成立才顯示
}
export interface Ending {                           // P7：結局頁的文字，每個故事只有最後一章有
  truth: Record<'A' | 'B' | 'C', { title: string; body: string[] }>;   // 依 state.truth 顯示
  match: { if: Cond; text: string }[];              // 由上往下，第一個成立的就顯示
  close: string;
  show?: string;                                    // P17b：揭曉真相的按鈕，不寫＝看那天晚上發生了什麼事
  record?: { who: string; said: string; wrote: string; same: Cond; if?: Cond }[];   // P14c：書記官線，法庭上說的和玩家寫的對照；wrote 可以寫 {路徑}，same＝寫得一樣
  recordHead?: { title: string; note: string; said: string; wrote: string; same: string; other: string };   // P15d：對照那一段的標題和標籤，不寫＝書記官線的筆錄
}
export type ErrCode = `ERR_${string}`;              // 名單見 G5
