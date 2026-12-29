# ENGINE：劇本引擎與判定規則

## G1 原則

- 劇本是資料，不是程式。所有對白、選項、後果放在 `src/content/`，引擎只負責播放與記帳。
- 玩家做錯**不會當場被打斷**，案件照真實後果往下走，結束後由上級審檢討。另有「提示模式」開關（預設關），開啟時選項旁會顯示相關條號。
- 四種評價要分清楚：
  - `ok`：合法妥適
  - `flaw`：有瑕疵，通常不影響判決
  - `illegal`：違法，會進入上級審審查
  - `discretion`：法律留給法官裁量，沒有標準答案，只記錄理由。**畫面上不可用「答對／答錯」處理**
- 對白每格不超過 60 字。玩家選項不超過 40 字。

## G2 資料格式

下面這段型別就是 `src/engine/types.ts`。標「P7」的是 P7 新增的，其他和 P6 完成時一樣。後面每一章都照這個格式寫，需要新欄位時先停下來問，不要各章各加各的。
完整範例看 `src/content/demo.ts`（基本）、`src/content/j1.ts`（特殊互動、重做、會變的文件）、`src/content/j2.ts`（兩條路線、證據裁定）、`j3.ts` 和 `j4.ts`（程序選單、詰問、母語傳譯）、`j5.ts`（表決、把計算結果寫進文字、結局）。

```ts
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
```

**`law` 的寫法**：`法規簡稱§條` 後面接項、款，例如 `刑訴§94`、`刑訴§166-2Ⅱ`、`刑訴§95Ⅰ①`、`法組§84Ⅲ`、`國法細則§237Ⅳ`。不是條文的依據只有 `法槌使用要點一`、`憲判8`。
原文放在 `src/rules/law-text.json`（已備妥 399 條，不要改寫，也不要整份讀進來）。它同時是允許清單：檔案裡沒有的條、項、款都不能用。
結構：`laws['刑訴'].name` 是全名，`laws['刑訴'].art['166-1']` 是「項」的陣列，每一項的第 0 個是本文、第 1 個起是各款；不是條文的依據在 `notes`。畫面上用全名，例如「刑事訴訟法第 166 條之 2 第 2 項」；法條面板顯示整條原文，標出引用的那一項或那一款。

**特殊互動**各自一個元件，資料放在 `widget`：
- `objection`：異議處分，附原問句、異議理由、對造意見，限時；設定裡可以關閉倒數
- `warrant`：一張要逐項審的表。上面是文件，下面是這一項的選項；批過的項目用紅字寫出結果（從 `choices` 紀錄查那一格選了什麼）。證據能力的裁定也用它，不另外做元件
- `clock`：二十四小時時間表，每一列是一個開關，標成「不計入」。即時顯示計入多少時間，送出鈕的字跟著變（沒有逾時／已經逾時）
- `cards`：勾選幾張卡，送出後依 `rules` 判定。有 `tags` 時換一種樣子（P5）：每張卡在兩種標記之間切換，用來把事情分成「不爭執」和「爭點」
- `vote`（P7）：評議表決。上面是表決板，列出葉沛琪、莊惟中和玩家的意見；下面是選項，短的排成好幾欄。票數和結果由選項的 `run` 算好寫進狀態，元件不用自己算
- 元件只回傳選了哪個 choice，需要時再附幾個 `Effect`；`clock`、`cards` 把勾選的內容用 `log` 寫一行進紀錄。這一行同時記在 `choices` 的 `note`，檢討頁會用到（P5）。記帳、存檔、跳到哪一格都由引擎做
- 畫面和判定的程式已備妥：`docs/samples/widgets.ts`（P7 多了 `ballot` 和 `endingPage`），樣式在 `docs/samples/ui.html` 最後一段。判定的部分是純函式，放 `src/rules/`，要寫測試

案卷隨時可開，只列 `for` 有玩家角色、`if` 也成立的文件。

## G3 狀態

```
role: 'judge.warrant' | 'judge.presiding' | ...
route: 'ordinary' | 'citizen' | null   // 第二章決定
truth: 'A' | 'B' | 'C'              // 開局隨機，結局才揭曉；法官線全程不得洩漏
seed: number                        // P5：選項打亂用的數字，每次開始一章（重玩也算）都重抽。規則在 G8 第 14 點
detention: 'detained' | 'conditions' | 'released'
ev.E1 … ev.E13: { admitted: true | false | null, investigated: boolean }   // admitted 在第二章全部定案；investigated 從 P6 開始記
notice.lesser: boolean              // 是否已告知可能變更為傷害致死
errors: { code, node, note }[]
choices: { node, choice, verdict, step, date, note? }[]   // step、date 是選的當下畫面上的步驟和日期，檢討頁分組用；note（P5）是 clock、cards 當時勾了什麼
score.guilt: number                 // 有罪心證分數，CASE.md C11
verdict: { luo, he }                // P7：'murder' 殺人 | 'injury' 傷害致死 | 'none' 無罪。評議之前沒有這個欄位
sentence: { luo, he, total }        // P7：'death' | 'life' | 年數；無罪的那一罪沒有，total 是應執行的刑
f.*                                 // 各章自己用的旗標，例：f.demo.sit、f.j2.fixed
view: { scene, cam, step, date, light, seats: { 角色: 位子 }, posture: { 角色: 'sit' | 'stand' }, mood: { 角色: 'nervous' | 'sad' },
        held: { 角色: HeldId }, items: { 位置: ItemId }, screen?: PictureId }          // 這一行是 P7b。舊存檔沒有，讀檔時補成 {}、{}、沒有
```

`view` 由引擎依 `cast`、`stage`、`anim` 算出來，3D 只照著擺。這樣讀檔時才能直接回到同一個畫面。

**存檔**放 localStorage，讀寫都包 try/catch。
- 每進一格自動存：版本號、章、格、狀態、紀錄。設定另外存。
- 每一章開始時多留一份「章節起點」。章節選單列出所有章：玩過的從自己當時的狀態重來；沒玩過的用 `init` 的預設狀態，並註明。
- **第一章每次都是全新的狀態**，`truth` 重新抽；示範（order 0）也一樣。第二章以後才用章節起點，但 `seed` 還是要重抽（P5）。
- 走到 `END` 時，把當時的狀態另外存一份「章節結果」。下一章的起點就是上一章的結果；沒有才用 `init`。
- 存檔另外記看過哪些文件（`seen`），案卷用來標示新文件。
- 版本不合、或存檔指到不存在的格，就提示重新開始，不要讓畫面壞掉。版本是 2。P5 不用改版本：舊存檔沒有 `seed` 就當 0，玩到一半的人可以繼續玩。

## G4 評議算票

**程式已備妥：`src/rules/verdict.ts`，測試在 `tests/verdict.test.ts`（P7）。** 照搬，不要重寫。裡面的票數門檻和三十年上限已經照下面的規則寫好，不用改成引用 `law-constants.ts`。

```
九人有罪：yes ≥ 6 且 yes 含至少 1 名法官與 1 名國民法官 → 有罪；否則無罪或有利被告的認定
九人科刑：由最不利到最有利排序，逐一累加；累加人數 ≥ 5 且含雙方各至少 1 人時，停在該意見
九人死刑：法官 3 人全數同意 且 合計 ≥ 6
三人：過半數（≥ 2）；三說各一票時，同樣由最不利往下累加到 2
三人死刑：3 人全數同意
罪名：兩名被害人分開。先表決殺人；沒過有罪門檻再表決傷害致死，主張殺人的人這一輪一律同意；都沒過 → 無罪
```

必過的測試：
| 投票 | 結果 |
|---|---|
| 有罪：國民法官 6、法官 0 | 未達門檻（缺法官意見） |
| 有罪：國民法官 5、法官 1 | 有罪 |
| 有罪：國民法官 2、法官 3 | 未達門檻（5 票） |
| 科刑：無期 3（含法官 1）、15 年 2（含法官 1）、13 年 2（含法官 1）、12 年 2（法官 0） | 15 年 |
| 科刑：無期 5（全為國民法官）、12 年 4（法官 3、國民法官 1） | 12 年 |
| 死刑：法官 3、國民法官 3 | 可科處 |
| 死刑：法官 2、國民法官 6 | 不得科處 |
| 三人科刑：無期 1、15 年 1、12 年 1 | 15 年 |
| 九人罪名：殺人 5（含法官 1）、傷害致死 1（法官）、無罪 3 | 傷害致死 |
| 三人罪名：殺人 1、傷害致死 1、無罪 1 | 傷害致死 |

## G5 上級審判定

程式是 `verdict.ts` 的 `appeal(state)`，兩條路線共用；依 `errors`、`verdict`、`sentence`、`route` 算出結果。依序檢查，先中先停。**再開辯論補正過的錯誤（`f.j5.cured` 列出的那幾格）不算。** `ground` 是撤銷或維持的理由。

**通常路線**
| 順序 | 條件 | 結果 | `ground` |
|---|---|---|---|
| 1 | 有罪，判決書寫了沒有證據能力的證據：`ERR_INADMISSIBLE_BASIS` | 撤銷，自為判決 | `basis` |
| 2 | 有罪，用緘默推論：`ERR_SILENCE_INFERENCE` | 撤銷，自為判決 | `silence` |
| 3 | 有罪，審理時採用了不能用的證據：`ERR_CONFESSION`、`ERR_HEARSAY`、`ERR_EXPERT_PAPER`、`ERR_NO_OATH`。判決書沒有寫也一樣，因為已經影響心證 | 撤銷，自為判決 | `taint` |
| 4 | 有罪，罪名沒有告知就改判：`ERR_CHARGE_NO_NOTICE` | 撤銷，自為判決 | `charge` |
| 5 | 無罪，外套沒有權衡就排除：`ERR_BALANCING` | 撤銷，改判有罪 | `balancing` |
| 6 | 死刑條件不足：`ERR_DEATH_*` | 撤銷，改判無期徒刑 | `death` |
| 7 | 刑訴 §379 的事由：`ERR_NO_COUNSEL`、`ERR_NO_FINAL_STATEMENT`、`ERR_NO_RENEWAL`、`ERR_NOT_INVESTIGATED`、`ERR_REASON_CONTRADICTION` | 撤銷，自為判決；結局頁說明「第二審也犯同樣的錯，第三審會撤銷發回更審」 | `counsel`、`final`、`renewal`、`evidence`、`reason` |
| 8 | 有罪，外套已經權衡排除，也沒有上面的錯誤 | 第二審是覆審，重新評價證據後認為不足，撤銷，改判無罪 | `thin` |
| 9 | 其他 | 駁回上訴。有過 `flaw` 或 `illegal` 是 `flaw`，完全沒有是 `clean` | `flaw`、`clean` |

**國民法官路線**（P9。`ERR_SELECTION` 而 `f.k1.used` 是 `'some'` 時不算，因為已經補救）
1. 屬國法 §92Ⅱ 所列 → 二審撤銷，**應發回**原審：`ERR_CITIZEN_SHORTAGE`、`ERR_NO_COUNSEL`（國法 §92Ⅱ②，即刑訴 §379 ①②⑥⑦⑬）；判無罪而有 `ERR_BALANCING`（國法 §92Ⅱ④）；`ERR_SELECTION`（國法 §92Ⅱ⑤，遊戲設定）
2. 其他違法 → 二審撤銷，自為判決：上表第 1～4、6、7 項的錯誤，加上 `ERR_PREJUDICE`、`ERR_EXCLUDED_MENTION`
3. 事實認定雖有爭議但未明顯違背經驗法則、論理法則 → 二審不得只因看法不同就撤銷（國法 §92Ⅰ 但書），駁回上訴。所以上表第 8 項不適用
4. 評議程序不當（`ERR_DELIB_*`）→ 評議內容秘密，上級審看不到；**不影響上訴結果**，只在結局頁的程序檢討指出。通常路線也一樣

**二審自為判決的結果**（遊戲設定）
- 原判有罪，E4 可用，或第一審沒有權衡就排除（二審權衡後採用）→ 仍判有罪，罪名與刑度照原判；原判死刑的改判無期徒刑
- 原判有罪，E4 已經權衡排除 → 剩下的證據不足以排除合理懷疑，改判無罪
- 原判無罪，有 `ERR_BALANCING` → 改判殺人兩罪，各十五年，應執行二十四年（國民法官路線依上面第 1 點發回）
- 原判無罪，其他錯誤 → 仍判無罪

**死刑判決**：依職權上訴 → 二審。沒有上面的錯誤 → 二審維持 → 三審言詞辯論後維持 → 判決確定，停在「等待執行」。結局頁註明「兩位被害人算不算情節最嚴重，實務上還有爭議」。

**檢察官線**（P10f）：走國民法官路線的規則，用 `f.a6` 分辨。第一審判決由 `trial` 算（CASE C22）；`final` 把確定的結果寫進 `f.a6.end`。只有第五、六章的瑕疵算審理的瑕疵；判無罪時，`ERR_EXCLUDED_MENTION` 不會讓判決被撤銷。結局頁的審級用 `epilogueA`。

**辯護人線的三位法官版本**（P16c）：`route` 是 `ordinary` 時走 F5、F6，`routeD` 決定准不准，`trialD` 改由三個人過半數決定，`epilogueD` 多一種「第二審改判無罪」。`F5`、`F6` 用同一組旗標。

**檢察官線的三位法官版本**（P16d）：第四章用 `routeA` 決定辯護人聲不聲請、准不准。`route` 是 `ordinary` 時走 G5、G6，`trial` 改由三個人過半數決定；`epilogueA` 多一種「第二審改判有罪」（`rethink`）。

**被告線的三位法官版本**（P16e）：第四章用 `routeS` 決定由誰來審。`route` 是 `ordinary` 時走 H5、H6，`trialS` 改由三個人過半數決定；`epilogueS` 多兩種改判。第二審改判有罪看這一章的亂數（`state.seed`），結局頁用同一個亂數，所以結果一致。

**第二個案件**（P17a）：`Chapter.case` 是 `card` 的章節屬於「一張提款卡」。首頁、章節選單、結局頁、存檔都照案件分開；沒有 `after` 的第一章不抽命案的變化。規則寫在 `src/rules/card.ts`，由 `run` 的 `dealM` 呼叫。`walkTo` 找這個案件的格會試不同的亂數。

**辯護人線**（P12f）：走國民法官路線的規則，用 `f.d6` 分辨。第一審判決由 `trialD` 算（CASE C28），和 `trial` 共用 `decide`。辯護人的瑕疵不算審理的瑕疵。結局頁的審級用 `epilogueD`。

**書記官的螢幕**（P14a）：stage 的 `{ write: '一行字' }` 在書記官桌上的螢幕多寫一行，`null` 清空。存在 `view.record`，最多六行，一章開始時是空的。可以寫 `{路徑}`；`over: true` 蓋掉最後一行（P14b）；舊存檔沒有這個欄位也能讀。只有 `court`、`courtCitizen` 會畫出來。國民法官線（P15a）桌上有 `notebook` 時，改畫在筆記本上，哪個場景都可以。

**書記官線**（P14c）：用 `f.c2` 分辨。`trialC` 算第一審判決：證據分數固定 4，再加這一章亂數（`state.seed`）決定的 0、2、3，所以三分之一無罪；求刑無期或有期各半，不會有死刑。不看真相，也不看筆錄記得好不好（CASE C37）。和其他線共用 `decide`。結局頁的審級用 `epilogueC`，`Ending.record` 列出「說的」和「寫的」。`playBefore` 遇到書記官線的前一章改用亂數開局，開發頁才跳得到有罪、無罪兩邊。

**國民法官線**（P15d）：用 `f.n4` 分辨，`nine()` 改用 `nineN`：八個 NPC（1～4、6 號、兩位陪席、審判長）加玩家，玩家排最後，表決板寫「你」，算國民法官的票。投票存在 `f.n4.my`，誰被說動存在 `f.n4.sway`。`askN`（第三章開始）存 `f.n3.ask`、`f.n3.mood`；`trialN`（第四章開始）算分數並清空判決；`dayN` 分類、定宣判日；`deathN` 算死刑表決；`sealN` 定褫奪公權、寫主文。其他沿用 `crime.*`、`pen.*`、`range`、`total`、`appeal`。`Ending.recordHead` 換掉對照那一段的標題和標籤。

**每局的變化**（P16a、P16b）：`start()` 開始每條線的第一章時呼叫 `drawDeck(random, line)`（兩張加一張備用 `spare`），存 `f.deck`；亂數是 0 時不抽。`o.last` 是上一局的組合，一樣就重抽。`guiltOf`、`guiltA` 看 `f.card`：`cai` 是 `blur` 時 −1；`gao` 是 `silent` 時，高啟仁那一項最多只扣 1。`Ending.record` 的項目可以寫 `if`。

**被告線**（P13f）：走國民法官路線的規則，用 `f.s6` 分辨。`askS` 決定檢察官求什麼刑，`trialS` 算第一審判決（CASE C34），和其他兩條線共用 `decide`。被告的瑕疵不算審理的瑕疵。結局頁的審級用 `epilogueS`。

### 錯誤代碼對照

| 代碼 | 發生後怎麼處理 |
|---|---|
| `ERR_CLOCK`、`ERR_LATE_NIGHT`、`ERR_NO_PREP`、`ERR_SECRET_EVIDENCE`、`ERR_DETENTION_REASON` | 第一章的錯誤由**抗告**處理：高院撤銷發回，玩家重做該步驟一次；再錯就由高院自己裁定。流程都寫在 `src/content/j1.ts`，引擎不用另外處理；不影響本案判決 |
| `ERR_WARRANT_SCOPE` | 對親友住處的搜索沒有收穫，第三人提起抗告；劇本用一格交代，不影響後面 |
| `ERR_PREJUDGE` | 先看了起訴時送來的卷證。辯護人在準備程序保留聲請迴避的權利；檢討頁說明起訴狀一本的目的；不直接改變上訴結果 |
| `ERR_NO_HEARING`、`ERR_WRONG_GROUND` | 准許「不行國民參與審判」時，裁定被高院撤銷，改走國民法官路線（理由只寫新聞很多，雖然是 `flaw`，結果也一樣）。駁回聲請的裁定不能抗告，沒有聽取意見只在檢討頁列出。流程都寫在 `src/content/j2.ts` |
| `ERR_CONFESSION`、`ERR_HEARSAY`、`ERR_EXPERT_PAPER`、`ERR_NO_OATH` | 該證據本來就不能用。判有罪時二審撤銷（`taint`），不必另外記 `ERR_INADMISSIBLE_BASIS`；判無罪時只列在檢討 |
| `ERR_BALANCING` | 未權衡就排除 E4。判無罪時二審撤銷：通常路線自為判決，國民法官路線發回；判有罪時只列在檢討 |
| `ERR_NOT_INVESTIGATED` | 視同刑訴 §379⑩。第四章漏掉通聯紀錄（`J4.exh.170`）可以用再開辯論補正；第二章駁回傳喚高啟仁不行 |
| `ERR_NO_COUNSEL`、`ERR_NO_FINAL_STATEMENT`、`ERR_NO_RENEWAL` | 可以用再開辯論補正（第五章 `J5.miss.100`） |
| `ERR_CHARGE_NO_NOTICE` | 只會在第五章發生：審理時沒告知過傷害致死罪，評議結果是傷害致死，又選擇不再開辯論 |
| `ERR_SELECTION` | 國法 §89 沒有排除 §15 的情形，得作為上訴理由；遊戲設定為二審撤銷、發回 |
| `ERR_PREJUDICE`、`ERR_EXCLUDED_MENTION` | 國民法官可能受不當影響，二審撤銷，自為判決 |
| `ERR_CITIZEN_SHORTAGE` | 法院組織不合法（§379①），二審撤銷，應發回 |
| `ERR_RIGHTS` | 檢察官線（P10a）。要警方趁律師還沒到先問。這一章只列在檢討，後面的章節再決定警詢筆錄怎麼處理 |
| `ERR_HIDE_EVIDENCE` | 檢察官線（P10b）想把有問題的警詢筆錄抽掉；辯護人線（P12b）請家屬刪掉電腦資料；被告線（P13d）請太太燒掉帳冊。只列在檢討 |
| `ERR_CONTACT` | 檢察官線（P10f）。評議的時候，向國民法官打聽他們的想法。書記官當場擋下來，只列在檢討 |
| `ERR_FALSE_STORY` | 辯護人線（P12a、P12b、P12d～P12f）、被告線（P13b、P13d，說警察打他、栽贓）。教當事人或證人說謊、對法院說謊，或自己編造事實。只列在檢討 |
| `ERR_RESIST` | 被告線（P13a）。警察依法拘提時推開他逃走，妨害公務。只列在檢討 |
| `ERR_TEAR` | 被告線（P13b）。撕掉警察的筆錄（刑法 §138）。電腦還有檔案，會再印一份。只列在檢討 |
| `ERR_OUTSIDE` | 國民法官線（P15a）。審判期間上網查案件（國法 §9Ⅰ、§35Ⅰ⑦）。只列在檢討，第三章會有人問起 |
| `ERR_SMUGGLE` | 被告線（P13c）。禁見期間請同房的人帶紙條，叫證人改口（刑法 §29、§168）。紙條被搜到，延長羈押時檢察官會提出來。只列在檢討 |
| `ERR_PASS_MESSAGE` | 辯護人線（P12a～P12c）。答應替當事人叫證人湮滅證據（當場收回）。只列在檢討 |
| `ERR_COACH` | 檢察官線（P10d）、辯護人線（P12c）。教證人說他沒有看到的事。只列在檢討 |
| `ERR_LEAK` | 檢察官線（P10c）把偵查中的內容告訴記者；辯護人線（P12b、P12c）把卷裡的內容告訴家屬或記者；書記官線（P14a）把起訴書、國民法官的名單告訴記者。只列在檢討 |
| `ERR_COERCION` | 檢察官線（P10b）。疲勞訊問、用釋放換取開口。只列在檢討 |
| `ERR_FALSE_RECORD` | 檢察官線（P10a）。要警方把沒有同意的搜索寫成同意；書記官線（P14a～P14c）把收文日期寫成假的、刪掉發生過的事、寫沒有發生的最後陳述、代蓋審判長的章、偷改簽過名的筆錄。都當場或隨後被發現，只列在檢討 |
| `ERR_DEATH_*` | `INTENT` 故意的種類寫錯或沒寫；`GRAVITY` 沒說明情節最嚴重。`UNANIMOUS`、`NO_EXPERT`、`COUNSEL` 兩條路線都不會發生（條件不足，兩位陪席法官就不會同意） |
| `ERR_DELIB_*` | `ORDER` 發言順序、`MAJORITY` 不照多數意見寫判決，`PRESSURE` 審判長先說結論（P9）。評議秘密，不影響上訴；只在檢討說明 |

## G6 結局頁

有 `ending: true` 的章節走到 `END`，不進檢討頁，改進這一頁。首頁有這種存檔時，第一顆按鈕寫「看結局」。畫面的程式是 `widgets.ts` 的 `endingPage`，樣式在 `ui.html` 最後一段；文字在 `j5.ts` 的 `ending`，審級的結果用 `verdict.ts` 的 `epilogue(state)`。四個區塊，依序是：
1. **判決與上級審**：一條時間線，每個審級寫日期、結果、理由、條號；下面用小字說明還能不能再上訴
2. **真相**：先只有一顆按鈕「看那天晚上發生了什麼事」，按了才顯示。依 `state.truth` 顯示標題和內容，再從 `match` 由上往下找第一個成立的，最後是 `close`
3. **程序檢討**：第一章到最後一章，一章一個可以展開的區塊，標題右邊寫「違法幾件、有瑕疵幾件」。打開後列出每一個 `flaw`、`illegal` 的步驟、日期、當時的選擇、勾選的內容、`why`、條號；再開辯論補正過的加一行「後來再開辯論，已經補正。」裁量題只列選擇，不評對錯。沒有玩過的章寫「這次沒有玩，用的是預設狀態」
4. **再玩一次**：從第一章重新開始、選一章重玩、回首頁。換角色等 P10 以後再加

## G7 內容檢查（`npm test` 要跑）

- 每一格都走得到；`start`、`next`、`to`、`late` 指到的都存在；每一格都走得到 `END`。可以有迴圈（例如重做一次），但不能有出不去的迴圈
- 每個選項都有 `law`、`why`；`illegal` 都有 `err`，其他評價都沒有；不論怎麼玩，停在有選項的格時，至少看得到一個選項（P6 改成在隨機玩的時候檢查，因為程序選單的每個選項都有 `if`）
- `law` 的格式正確，而且 `law-text.json` 查得到那一條、那一項、那一款
- 說話的人當時在場（`voice` 除外），而且那個鏡位在直式也看得到他的臉（SCENES S7 的表）；玩家自己說話不檢查，五個看物件的鏡位也不檢查（P7b）
- 鏡位和位子要屬於當時的場景（SCENES S3、S7）；換 `scene` 的那一格要有 `fade`；`clear`、`audience` 只能出現在有 `fade` 的格（P5）
- 特殊互動：`warrant` 找得到這一格的列，每個 choice 都有批的字，那一列的 `if` 和那一格的 `if` 一樣（P5）；`clock` 的時段前後相連，`to` 指到的 choice 都存在；`cards` 的規則指到的卡和 choice 都存在，最後一條沒有條件，每個 choice 都有規則會選到，`fewer` 的數字不超過它列的卡數，`tags` 剛好兩個（P5）
- 案卷文件在任何一條路線都不會變成空白；隨機玩 3,000 次，每一格、每一份文件、每一行有條件的文字、每一個有條件的註記都至少出現過一次（附的劇本已經通過）
- 第二章不論怎麼選，結束時 `route` 一定有值，E1～E13 的 `admitted` 都是 true 或 false，羅以恩已經是訴訟參與人（P5）
- 第三、四章（P6）：`path.if` 不成立的狀態進得去，而且進去之後 `route` 是 ordinary；第三章結束時 `f.j3.next` 一定有值；第四章結束時 `f.j4.sentence` 一定有值，訊問被告、科刑資料、兩次辯論都做過；沒有證據能力的證據 `investigated` 一定是 false，准許的證據除了 E12 一定是 true
- 有 `native` 的格一定有 `who`；`enter`、`exit` 用的門和位子，SCENES S1 的走位表要有（P6）
- 選項打亂：同一個 `seed`、同一格，每次順序都一樣；用 2,000 個 `seed` 試，三個選項排在第一位的機會都在 28%～39%（P5）
- 沒有簡體字；沒有 CLAUDE.md 列的禁用詞；對白每格 60 字內、選項 40 字內。`law-text.json` 是官方原文，不檢查
- 用固定亂數種子隨機玩 300 次，每次都在 2,000 格內走到 `END`
- 物件（P7b）：`hold` 的人在這一格做完 `stage` 之後要在場；`lay` 的位置在這個場景要有（SCENES S11）；`screen` 只能用在有螢幕的 `court`、`detentionCourt`。`cam` 是 `screen` 時一定有畫面；是 `exhibit`、`deskTop`、`benchTop` 時，對應的位置一定有東西；是 `crowd` 時旁聽人數大於 0。隨機玩的時候每一格都檢查
- 國民法官路線（P8a）：`K1` 從第二章結果是國民法官路線的狀態、和直接從章節選單進來，各隨機玩 2,000 次，每一格、每個選項都要出現過。位子和鏡位要屬於當時的場景（`rooms-citizen.ts`）。畫面上的文字不能出現候選人的姓名
- 國民法官路線（P8b）：`K2`、`K3` 從前一章的各種結果、和直接從章節選單進來，各隨機玩 2,000 次，每一格、每個選項都要出現過。`cam` 是 `cScreen` 時一定有畫面，是 `cBenchTop`、`tableTop` 時對應的位置一定有東西。`K3` 結束時 `f.k3.five`、`f.k3.third` 一定有值。沿用的格（`reuse.ts`）換過編號之後不能和別章重複，也不能還指到 `J3.`、`J4.`
- 國民法官路線（P8c）：`K4` 同樣各隨機玩 2,000 次；結束時 `f.k4.delib`、`f.j4.asked`、`pen`、`argued`、`sargued` 一定有值。`f.j4.final` 可能沒有，那時一定有 `ERR_NO_FINAL_STATEMENT`
- 國民法官路線（P9）：`K5` 從第二章一路玩下來 3,000 次，再加 600 次直接從第七章開始；和固定路線合起來，每一格、每個選項都要出現過（`K5.sum.030` 的年數不用全部選到）。第五章（P7）的檢查 `K5` 也要做，只有「表決板都有三列」不一樣：九個人的表決板是一到五列，全部的票加起來要是 9。`K5` 的格不能還指到 `J5.`
- 物件的對照（P7b）：畫面上的文字寫「戴著手銬」「手銬碰到桌面」時被告要戴著，寫「解開手銬」的旁白或審判長的命令，那一格做完就不能戴著；每一格「朗讀結文」的人手上要有 `paper`
- 以後每一章的劇本都照這個原則寫（P7b）：文字說現場有什麼東西，那一格就要用 `hold`、`lay`、`screen` 讓它出現，並且換到看得到的鏡位；沒有現成的物件，就在 `props.ts` 加一個
- 第五章（P7）：顯示出來的文字、文件、表格抬頭裡不能留下 `{`、`undefined`；換好之後每格一樣 60 字內。日期換好之後格式要對。`board` 和 `vote` 都有三列，算完票的表決板剛好有一列標出過半數（`death` 除外）。結束時 `verdict.luo`、`verdict.he` 一定有值；有罪的那一罪一定有刑度，無罪的一定沒有；`changed` 成立時，不是再開辯論補了告知，就是記了 `ERR_CHARGE_NO_NOTICE`
- 第五章隨機玩要從第二章開始一路玩下來 3,000 次，再加 600 次直接從第五章開始；和固定路線合起來，每一格、每個選項都要出現過（變更罪名那幾格很少碰到，次數不夠就換一個亂數種子或多玩幾次）；`J5.sum.030` 的年數不用全部選到
- 用兩組固定選擇（全對、故意違法）自動從第一章跑到結局，斷言上級審結果（P7，寫在 PHASES P7）

## G8 播放規則

1. **引擎是純程式**：`src/engine` 不碰 DOM、不碰 three.js。輸入是「下一格」「選了哪個」「逾時」，輸出是新的狀態和要顯示的內容。介面和 3D 只讀它的輸出，所以 3D 載不到時也能用文字玩完。
2. **進一格的順序**：檢查 `if` → 套用 `set` → 套用 `stage`、`anim`、`cam`、`step`、`date` → 寫進紀錄 → 存檔 → 顯示文字。讀檔回到這一格時只顯示，不重做前面的步驟。
3. **文字**：每秒約 25 字逐字出現。點一下先補完整句，再點才到下一格。補完時要把逐字的計時器停掉，不然文字會縮回去重打一次。減少動態時直接顯示整句，`fade` 也改成直接切換。
4. **說話動作**：時間是字數 × 0.16 秒，最少 1 秒；離開這一格就停。玩家自己的台詞也照做，只是第一人稱鏡位看不到自己。
5. **起立坐下由引擎處理，劇本只寫例外**。**國民法官和備位坐在法檯上說話、舉手都不起立**，和法官一樣（P8b，位子是 `citizen1`～`citizen6`、`reserve1`、`reserve2`）；`{ all: 'stand' }` 時照樣起立。`witness`、`specialInterpreter`、`bailiff`、`deskLeft`、`deskRight` 是站位，沒有椅子，人一直站著。在法庭裡說話的人如果坐著，就先起立，法官除外；連續兩格沒輪到他說話才坐下，這樣一問一答時不會一直起立坐下。`anim` 寫了 `sit` 或 `stand` 就照 `anim`，一直到 `anim` 再改（例：審判長許可被告坐著回答）。
6. **走路不擋劇情**。下一格要拍他、或輪到他說話時還沒走到，就直接放到定位，那一次鏡頭直接切、不緩動；其他情況改用 2.5 倍速走完。
7. **倒數**在打開面板、切到別的分頁時暫停。逾時自動選 `late` 指的選項。
8. **防誤觸**：選項剛出現的 0.4 秒內不接受點擊和按鍵。
9. **淡出淡入**：`fade` 的那一格，全黑時就把人和鏡頭擺好，淡入時鏡頭不再移動。
10. **載入**：進一章之前，先算出這一章會出現的所有人（`cast` 加上所有 `stage`）和場景，一次準備好，還沒用到的先藏起來。讀檔時照 `view` 直接擺好，不重播動作。
11. **換場景**：在全黑時切換房間、光線、人和鏡頭。
12. **玩家不在畫面裡時**（第一章的 `judge_warrant` 沒有模型）：玩家說話，大家看玩家的眼睛；別人說話，說話的人看玩家的眼睛。在辦公室裡沒有人說話時，站在桌前的人也看玩家（P5 加的）。眼睛的位置在 SCENES S3。
13. **離場**：走到門口就消失，不要再轉身。
14. **選項順序**（P5）：劇本習慣把最妥當的寫在第一個，照著顯示等於把答案告訴玩家。顯示前用 `widgets.ts` 的 `mix(options, state.seed, node.id)` 打亂，數字鍵也照打亂後的順序。`seed` 存在狀態裡，重新整理後順序不變；是 0 就照劇本的順序，測試可以用。`objection` 不打亂。勾選卡片的順序照劇本。
15. **清場**（P5）：`clear` 讓所有人（包括旁聽人）離場，`audience` 只改旁聽人數，都照 `stage` 裡的先後順序執行。第 10 點算這一章的人時，`audience` 帶來的 `citizen_1`～`citizen_6` 也要算進去。
16. **只給某條路線的章節**（P6，`path`）：檢討頁的「下一章」＝後面的章節裡，第一個沒有 `path`、或 `path.if` 對這次的結果成立的。都沒有，就拿最近的下一章：先顯示它的 `path.note`，按鈕的字用 `path.go`。開始一章的時候，如果 `path.if` 不成立，先套用 `path.set`，再存成章節起點；從章節選單進去也一樣，沒玩過的章在 `brief` 下面多顯示一行 `path.note`。
17. **母語原句**（P6，`native`）：顯示在國語傳譯的上面，標上 `lang="vi"`，一次顯示完，不逐字出現；職稱後面加「（經通譯）」。說話動作的時間還是照 `text` 的字數算。紀錄和螢幕閱讀器只用 `text`。
18. **程序選單**（P6）就是一般有選項的格，做完一步再回到同一格，引擎不用另外處理。同一格會在 `choices` 紀錄裡出現好幾次，檢討頁照順序全部列出來。同一步「時機對」和「時機不對」的選項文字一樣，**不要在畫面上做任何區別**，也不要顯示「還有幾步沒做」。
19. **計算結果**（P7，`run`）：`set` 清單裡遇到 `run`，就呼叫 `verdict.ts` 的 `run[名稱](目前的狀態)`，把回傳的 Effect 馬上套用，再做清單裡的下一個。所以同一個清單裡，前面 `set` 的值後面的 `run` 讀得到。引擎其他地方不用知道它在算什麼。
20. **把狀態寫進文字**（P7，`{路徑}`）：進一格時，把 `text`、`date` 裡的 `{f.j5.say.luo}` 換成狀態裡那個路徑的值，沒有值就換成空字串；案卷的 `body` 和表格的抬頭 `head` 在顯示時才換。紀錄、逐字顯示、螢幕閱讀器、說話動作的長度都用換好的文字。讀檔回到這一格時一樣要換。
21. **表決板**（P7，`vote`、`board`）：資料用 `verdict.ts` 的 `board(state, id)`，畫面用 `widgets.ts` 的 `ballot`，放在 `.say` 裡、文字的上面。`vote` 的對話框加上 class `vote`，選項不打亂、不顯示數字和條號，數字鍵照樣能用；`board` 的加上 class `tally`。票數一列一列淡入，減少動態時直接顯示。
22. **示範的位置**（P7）：首頁在「參觀法庭」旁邊加一顆「練習：第一次開庭」，章節選單不再列示範。
23. **物件**（P7b，`hold`、`lay`、`screen`）：
    - 都記在 `view` 的 `held`、`items`、`screen`，照 `stage` 的先後順序改，讀檔就能直接擺好。
    - 一個人離場、被 `remove`，或又被 `enter`、`put`，他手上的東西就沒了；所以進門就要戴著手銬時，`hold` 寫在 `enter` 後面。`clear` 和 `audience` 也一樣。
    - **有 `fade` 的格，先把 `items` 清空、`screen` 關掉，再做這一格的 `stage`。** 手上的東西不受影響。
    - 對沒有拿東西的人寫 `hold: null`、對空的位置寫 `lay: null`，都當作沒事。
    - 3D 比對前後兩個 `view` 的差別來增減物件，不要看指令。有 `fade` 時在全黑時換好；沒有時跟著鏡頭馬上換。
24. **兩條路線的章節**（P8a，`after`、`route`）：
    - 「上一章」改成看 `after`，不再用 `order` 減一。帶進來的狀態是 `after` 那一章的結果；找路的測試工具也一樣。
    - 檢討頁的「下一章」：先找 `after` 是這一章、而且沒有 `path` 或 `path.if` 成立的。沒有的話，找**另一條路線**的章：`path.if` 不成立，而且 `after` 是這一章，或 `after` 和這一章的 `after` 相同（不是自己）。先顯示它的 `path.note`，按鈕用 `path.go`。所以選任章玩完，會提議改走第三章「審判：證人」，而且是從第二章的結果開始，不帶選任章的紀錄。都沒有才顯示「後面的章節還在製作」。
    - 章節選單分三組：沒有 `route` 的不加標題；`ordinary` 的標題「由三位法官審理」；`citizen` 的標題「由國民法官一起審判」。
    - 結局頁的程序檢討只列共用的章節和這次走的那條路線。
25. **沿用另一條路線的劇本**（P8b，`src/content/reuse.ts`、`people.ts`）：`reuse()` 在載入時把 `j3.ts` 的一段節點換成新的編號、位子、鏡位，文字和旗標不變。產生出來的就是一般的節點，引擎不用知道。`people.ts` 是每一場的人。`reuse.ts`、`people.ts` 沒有 `chapter`，不要當成一章載入。`k5.ts` 用同樣的方法沿用 `j5.ts`（P9）。
26. **人物要換的位子**（P8b）：遞補之後 `reserve_1` 坐 `citizen5`、`reserve_2` 坐 `citizen3`。名字和職稱照人物表顯示（備位1、備位2），不要改成位子的號碼。
27. **九個人的表決板**（P9）：`route` 是 `citizen` 時，`board(state, id)` 把意見相同的人合成一列，`name` 是意見（殺人、十五年），`text` 是投的人（`1～6 號、葉沛琪`），`sum` 是累計的票數，`hit` 是通過的那一列。欄位和三個人的一樣，`widgets.ts` 的 `ballot` 不用改；左邊的格子要放得下「無期徒刑」「二十八年」，右邊的字多時可以換行。
28. **上級審的函式**（P9）：`epilogue`、`appeal`、`board`、`run` 全部從 `src/rules/verdict.ts` 匯入，專案裡不要另外留一份。
29. **角色的故事線**（P10a，`line`）：章節寫 `line: 'prosecutor'` 就是檢察官線，不寫是法官線。首頁一個角色一顆開始的按鈕，章節選單依角色分組，結局頁的程序檢討只列同一條線的章。兩條線各自從 `order` 1 開始，`after` 不能跨線。
