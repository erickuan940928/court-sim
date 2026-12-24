// 劇本格式，和 docs/ENGINE.md G2 完全相同。需要新欄位時先問，不要直接加。
export type Verdict = 'ok' | 'flaw' | 'illegal' | 'discretion';
export type RoleId =            // CASE.md C2；presiding 是審判長。citizen_1～6 在通常程序當旁聽人，在國民法官法庭是國民法官
  | 'presiding' | 'judge_a' | 'judge_b' | 'clerk' | 'interpreter' | 'bailiff'
  | 'prosecutor' | 'prosecutor_inv' | 'defender' | 'defendant' | 'daughter' | 'interp_vi'
  | 'witness_ruan' | 'witness_cai' | 'witness_gao' | 'police_jiang' | 'expert_fang' | 'expert_qiu'
  | `citizen_${number}` | 'reserve_1' | 'reserve_2';
export type SceneId = 'court' | 'courtCitizen' | 'office' | 'detentionCourt' | 'deliberation' | 'selection' | 'briefing';
export type SeatId =            // SCENES.md S1
  | 'presiding' | 'judgeLeft' | 'judgeRight' | 'clerk' | 'interpreter' | 'prosecutor' | 'participant' | 'companion'
  | 'defender' | 'defendant' | 'witness' | 'specialInterpreter' | 'waiting' | 'bailiff';
export type CamId =             // SCENES.md S7
  | 'bench' | 'judges' | 'gallery' | 'defense' | 'witness' | 'prosecutor' | 'defender' | 'defendant' | 'victim'
  | 'clerk' | 'interpreter' | 'judgeLeft' | 'judgeRight' | 'presiding' | 'bailiff' | 'testimony' | 'audience';
export type DoorId = 'public' | 'custody';
export type AnimId = 'sit' | 'stand' | 'nod' | 'shake' | 'read' | 'calm' | 'nervous' | 'sad';

// 同一個物件寫了好幾個鍵，就是全部都要成立。路徑用點分隔，例：'ev.E4.admitted'
export interface Cond { all?: Cond[]; any?: Cond[]; not?: Cond; flag?: string; eq?: [string, unknown]; gte?: [string, number] }
export interface Effect { set?: [string, unknown]; add?: [string, number]; log?: string }   // log＝寫一行進紀錄

export type StageCue =
  | { enter: RoleId; door: DoorId; seat: SeatId }   // 從門走進來，到位子後坐下或站好
  | { exit: RoleId; door: DoorId }                  // 走出去
  | { put: RoleId; seat: SeatId }                   // 直接出現在位子上，不走路
  | { remove: RoleId }                              // 直接離場
  | { all: 'stand' | 'sit' }                        // 全體起立、坐下；法官不動
  | { gavel: 1 | 2 | 3 };                           // 敲法槌幾下

export interface Chapter {
  id: string; title: string; order: number;
  me: RoleId;                                       // 玩家扮演誰
  start: string; date: string;                      // 第一格；日期例：'2027-05-11'
  cast: Partial<Record<RoleId, SeatId>>;            // 開場時誰在哪個位子，沒寫的人不在場
  audience: number;                                 // 旁聽人數，0～6；不公開的程序寫 0
  init?: Effect[];                                  // 沒玩過前面、直接從這一章開始時的預設狀態
}
export interface Node {
  id: string;                                       // 例：'J1.detention.030'
  scene?: SceneId; cam?: CamId; step?: string; date?: string;   // 不寫＝沿用上一格；一章的第一格要寫 scene、cam、step
  who?: RoleId; voice?: true;                       // 誰在說話，不寫＝旁白；voice＝只聽到聲音，人不在場（電話、門外）
  text?: string;                                    // 沒有 text 也沒有 choices＝不停留，做完 set、stage、branch 就走
  fade?: true;                                      // 先淡出再淡入，約 0.6 秒。跳時間、換場景時用；put、remove 在全黑時完成
  stage?: StageCue[]; anim?: Partial<Record<RoleId, AnimId>>;
  law?: string[];                                   // 寫法見下面，顯示在「法條」按鈕
  if?: Cond;                                        // 不成立就整格跳過（set、stage 都不做），走 next
  set?: Effect[];
  choices?: Choice[];                               // 有選項就停下來等玩家
  widget?: Widget;                                  // 特殊互動，結果一定是 choices 裡的一個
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
  | { kind: 'warrant' | 'clock' | 'evidence' | 'cards' | 'vote'; data: unknown };   // P4 以後做到哪個再定 data
export interface Doc {                              // 案卷裡的文件
  id: string; title: string; ev?: string;           // ev 例：'E1'
  for: RoleId[];                                    // 依法看得到的角色
  if?: Cond;                                        // 成立才出現在案卷裡
  body: string[];                                   // 一個元素一段
}
export type ErrCode = `ERR_${string}`;              // 名單見 G5
