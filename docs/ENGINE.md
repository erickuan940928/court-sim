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

```ts
type Verdict = 'ok' | 'flaw' | 'illegal' | 'discretion';

interface Node {
  id: string;                 // 例：'J1.detention.030'
  scene: SceneId;             // SCENES.md 的場景代號
  cam?: CameraId;             // 鏡位，不填沿用上一格
  who?: RoleId;               // 說話者；不填＝旁白
  text: string;
  anim?: Partial<Record<RoleId, AnimId>>;
  law?: string[];             // 例：['刑訴§287']，顯示在「法條」按鈕
  if?: Cond;                  // 條件不成立就跳過，走 next
  set?: Effect[];
  choices?: Choice[];         // 有選項就停下等玩家
  next?: string;              // 沒有 choices，或有 if 時必填；結局節點用 'END'
  timer?: number;             // 秒；只用在異議處分，逾時視為「未即時處分」
}
interface Choice {
  id: string; text: string;
  if?: Cond;
  verdict: Verdict;
  law: string[];              // 必填，至少一條
  why: string;                // 必填：結束後檢討用，兩句以內說清楚為什麼
  err?: ErrCode;              // verdict 為 illegal 時必填
  set?: Effect[];
  next: string;
}
type Cond = { all?: Cond[]; any?: Cond[]; not?: Cond; flag?: string; eq?: [string, unknown]; gte?: [string, number] };
type Effect = { set?: [string, unknown]; add?: [string, number]; log?: string };
```

特殊互動（各自一個元件，資料仍放 content）：
- `ClockPuzzle`：二十四小時時間軸，玩家勾選哪些時段可以扣除
- `WarrantForm`：搜索票逐項准駁
- `Objection`：異議處分（有理由／駁回），限時，附「看剛才那句問話」；設定裡可以關閉倒數
- `EvidenceRuling`：證據能力裁定，選結論＋理由
- `Vote`：評議表決
- `Dossier`：案卷，隨時可開，只顯示目前角色依法看得到的內容

## G3 狀態

```
role: 'judge.warrant' | 'judge.presiding' | ...
route: 'ordinary' | 'citizen' | null
truth: 'A' | 'B' | 'C'              // 開局隨機，結局才揭曉；法官線全程不得洩漏
detention: 'detained' | 'conditions' | 'released'
ev.E1 … ev.E13: { admitted: true | false | null, investigated: boolean }
notice.lesser: boolean              // 是否已告知可能變更為傷害致死
errors: { code, node, note }[]
choices: { node, choice, verdict }[]
score.guilt: number                 // 有罪心證分數，CASE.md C11
verdict: { luo: Crime, he: Crime }, sentence, reasons[]
```

存檔放 localStorage，讀寫都包 try/catch；存檔有版本號，版本不合就提示重新開始，不要讓畫面壞掉。

## G4 評議算票（寫成純函式並測試）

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

第一審結束後，依 `errors`、`verdict`、`route` 算出結果。依序檢查，先中先停：

**通常路線**
1. 判決依據了無證據能力或未經合法調查的證據（`ERR_INADMISSIBLE_BASIS`、`ERR_SILENCE_INFERENCE`）→ 二審撤銷，自為判決
2. 罪名未經告知就改判（`ERR_CHARGE_NO_NOTICE`）→ 二審撤銷，自為判決
3. 死刑條件不足（`ERR_DEATH_*`）→ 二審撤銷，改判無期徒刑
4. 有刑訴 §379 事由（`ERR_NO_COUNSEL`、`ERR_NO_FINAL_STATEMENT`、`ERR_NO_RENEWAL`、`ERR_NOT_INVESTIGATED`、`ERR_REASON_CONTRADICTION`）→ 二審撤銷，自為判決；檢討頁說明「若二審也犯同樣錯誤，第三審會撤銷發回更審」
5. 量刑超出法定範圍 → 介面本來就不允許，不應發生；發生時視為程式錯誤
6. 只有 `flaw` → 二審駁回上訴，檢討頁列出瑕疵與刑訴 §380
7. 沒有錯誤 → 二審駁回上訴

**國民法官路線**
1. 屬國法 §92Ⅱ 所列 → 二審撤銷，**應發回**原審：`ERR_CITIZEN_SHORTAGE`、`ERR_NO_COUNSEL`（國法 §92Ⅱ②，即刑訴 §379 ①②⑥⑦⑬）；判無罪而有 `ERR_BALANCING`（國法 §92Ⅱ④）；`ERR_SELECTION`（國法 §92Ⅱ⑤，遊戲設定）
2. 其他違法 → 二審撤銷，自為判決：`ERR_INADMISSIBLE_BASIS`、`ERR_SILENCE_INFERENCE`、`ERR_CHARGE_NO_NOTICE`、`ERR_NO_FINAL_STATEMENT`、`ERR_NOT_INVESTIGATED`、`ERR_REASON_CONTRADICTION`、`ERR_PREJUDICE`、`ERR_EXCLUDED_MENTION`、`ERR_DEATH_*`
3. 事實認定雖有爭議但未明顯違背經驗法則、論理法則 → 二審不得只因看法不同就撤銷（國法 §92Ⅰ 但書），駁回上訴
4. 評議程序不當（`ERR_DELIB_*`）→ 評議內容秘密，上級審看不到；**不影響上訴結果**，但在私人檢討頁指出
5. 其他 → 二審駁回上訴，並說明二審應尊重國民參與審判的事實認定

**二審自為判決的結果**（兩條路線共用，遊戲設定，寫成純函式並測試）
- 原判有罪，E4 可用，或第一審沒有權衡就排除（二審權衡後採用）→ 仍判有罪，罪名與刑度照原判；死刑條件不足的改判無期徒刑
- 原判有罪，E4 已經權衡排除 → 剩下的證據不足以排除合理懷疑，改判無罪
- 原判無罪，有 `ERR_BALANCING` → 通常路線：二審權衡後採用 E4，改判殺人兩罪，各十五年，應執行二十四年（國民法官路線依上面第 1 點發回）
- 原判無罪，其他錯誤 → 仍判無罪

結局頁用兩三句話說明二審為什麼這樣判。

**死刑判決**另外跑一段：依職權上訴 → 二審。條件齊備且「情節最嚴重」理由含動機、手段、結果三方面 → 二審維持 → 三審言詞辯論後維持 → 判決確定，停在「待執行」。理由不足三方面 → 二審撤銷改判無期徒刑。這是遊戲設定，檢討頁要註明「兩名被害人是否屬情節最嚴重，實務見解有爭議」。

### 錯誤代碼對照

| 代碼 | 發生後怎麼處理 |
|---|---|
| `ERR_CLOCK`、`ERR_LATE_NIGHT`、`ERR_NO_PREP`、`ERR_SECRET_EVIDENCE`、`ERR_DETENTION_REASON` | 第一章的錯誤由**抗告**處理：高院撤銷發回，玩家重做該步驟一次；不影響本案判決 |
| `ERR_WARRANT_SCOPE` | 對親友住處的搜索沒有收穫，第三人提出準抗告；只在檢討頁出現 |
| `ERR_PREJUDGE` | 辯護人質疑法官已有預斷；檢討頁說明起訴狀一本的目的；不直接改變上訴結果 |
| `ERR_NO_HEARING`、`ERR_WRONG_GROUND` | 路線裁定被高院撤銷，改走國民法官路線 |
| `ERR_CONFESSION`、`ERR_HEARSAY`、`ERR_EXPERT_PAPER`、`ERR_NO_OATH` | 該證據本來就不能用。被採用而且判有罪時，不論判決書有沒有勾選它，都自動再記 `ERR_INADMISSIBLE_BASIS`（它已經影響心證）；判無罪時只列瑕疵 |
| `ERR_BALANCING` | 未權衡就排除 E4。判無罪時二審撤銷：通常路線自為判決，國民法官路線發回；判有罪時只列瑕疵 |
| `ERR_NOT_INVESTIGATED` | 視同刑訴 §379⑩ |
| `ERR_SELECTION` | 國法 §89 沒有排除 §15 的情形，得作為上訴理由；遊戲設定為二審撤銷、發回 |
| `ERR_PREJUDICE`、`ERR_EXCLUDED_MENTION` | 國民法官可能受不當影響，二審撤銷，自為判決 |
| `ERR_CITIZEN_SHORTAGE` | 法院組織不合法（§379①），二審撤銷，應發回 |
| `ERR_DEATH_*` | `INTENT` 認定未必故意仍判死；`GRAVITY` 沒說明情節最嚴重；`UNANIMOUS` 法官未一致；`NO_EXPERT` 沒調查精神鑑定；`COUNSEL` 判決引用了沒有辯護人在場取得的 E5 |
| `ERR_DELIB_*` | 評議秘密，不影響上訴；只在私人檢討頁說明 |

## G6 結局頁

四個區塊，依序呈現：
1. **判決與上級審結果**：主文、二審結論、理由
2. **程序檢討**：每一個 `flaw`、`illegal` 的時間點、當時的選擇、`why`、條號；裁量題只列「你的選擇與理由」
3. **真相**：依 `truth` 顯示 CASE.md C4 的文字，並說明「法院只能依證據判斷」
4. **再玩一次**：可換路線、換角色、從章節開始

## G7 內容檢查（`npm test` 要跑）

- 每個節點可到達；`next` 都存在；沒有死路；沒有走不完的迴圈
- 每個選項都有 `law`、`why`；`illegal` 都有 `err`；有選項的節點至少一個選項沒有 `if`，避免全部被隱藏而卡住
- `law` 只能出現 LAW.md 或 CASE.md 有的法規與條號（做一份允許清單；寫成「§177～§187」的範圍要展開）
- 沒有簡體字；沒有 CLAUDE.md 列的禁用詞；文字長度不超標
- 用兩組固定選擇（全對、故意違法）自動從頭跑到結局，斷言上級審結果
